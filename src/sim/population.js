/**
 * @file Cell populations on the GPU: per-kind instance data, the vertex
 * chunk that moves them, and the CPU mirror of that chunk (owner:
 * hemodynamics-sim-engineer; S1 G.2, G.3, E.1-E.4).
 *
 * API for src/bio (geometry and materials are theirs):
 *
 *   const pop = createFlowPopulation({ tier: 'p100', scene: 1, seed });
 *   for (const group of pop.groups) {
 *     // group.kind 'red' | 'platelet' | 'white'; group.level 'full' |
 *     // 'medium' | 'low' | 'detailed' | 'simple' | <white type>;
 *     // group.name e.g. 'Cell_Red_Full'; group.count instances
 *     const geometry = buildFlowGeometry(myGeometryFor(group), group);
 *     const material = myMaterialFor(group);
 *     applyFlowMotion(material, { kind: group.kind });
 *     scene.add(createFlowMesh(geometry, material, group));
 *   }
 *   each frame: updateFlowUniforms({ G: clock.state.G, head });
 *
 * Geometry convention: a cell's own frame with its axis of symmetry on
 * +Y, centred on the origin, at its DEFAULT size in scene metres (red
 * cell 15.6 cm across, platelet 7.2 x 2 cm, white cell its type's
 * diameter); the chunk scales it by the identity's size factor, turns it
 * with half the local shear rate, puts it on its lane and lifts it over
 * the hull. Every level of one kind evaluates the same function of (lane,
 * slot index, G), so the hand-over between levels is exact (S1 G.2).
 *
 * Per-instance data: two vec4 attributes, 32 bytes (S1 G.3):
 *   flowLane = (y0 wall distance, a0 arc, phase, lane id)
 *   flowSlot = (k slot rank, L slot length, e grid offset, offset span)
 * No instance buffer is written after the build (S1 A-16).
 */
import * as THREE from 'three';

import {
	BEND_SHARE,
	CREASE_SHEAR_HALF,
	CREASE_SHEAR_START,
	DEFAULT_SEED,
	DEFAULT_TIER,
	FLAT_LANE_Y,
	HULL,
	K_DEFAULT,
	LANE_CLASSES,
	LUMEN_D,
	LUMEN_R,
	MAGNIFICATION,
	MODEL_END_FADE_FLOOR,
	NEAR_FADE_END,
	NEAR_FADE_START,
	PLATELET_SIZE_SPREAD,
	RED_DIAMETER_UM,
	SEED_MASK,
	SHEAR_DIASTOLE,
	SHEAR_SYSTOLE,
	SWEEP_RADIUS,
	SYSTOLE_FRACTION,
	WHITE_TYPES,
} from './params.js';
import { FLOW_DIR, hullHeight, smooth01 } from './flow.js';
import { HASH_GLSL, cellIdentity, unit } from './hash.js';
import { KIND, buildLanes } from './lanes.js';
import { RELIEF, depositHeight } from './plaque.js';
import {
	UI_KEEPOUT_GLSL,
	uiKeepoutScale,
	uiKeepoutUniformValues,
} from './ui-keepout.js';

const LEVELS = ['full', 'medium', 'low'];

function cap(s) {
	return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Slot ranks k of a window [w0, w1) for slot length L and grid e. */
function windowRanks(w, L, e) {
	const k0 = Math.round((w[0] - e) / L);
	const k1 = Math.round((w[1] - e) / L);
	const out = [];
	for (let k = k0; k < k1; k++) out.push(k);
	return out;
}

function makeGroup(kind, level, name, instances, lanes) {
	const n = instances.length;
	const laneData = new Float32Array(4 * n);
	const slotData = new Float32Array(4 * n);
	const laneIndex = new Int32Array(n);
	for (let i = 0; i < n; i++) {
		const [lane, k] = instances[i];
		laneData[4 * i] = lane.y0;
		laneData[4 * i + 1] = lane.a0;
		laneData[4 * i + 2] = lane.phase;
		laneData[4 * i + 3] = lane.id;
		slotData[4 * i] = k;
		slotData[4 * i + 1] = lane.slot;
		slotData[4 * i + 2] = lane.grid;
		slotData[4 * i + 3] = lane.span;
		laneIndex[i] = lane.id;
	}
	return {
		kind,
		kindCode: KIND[kind],
		level,
		name,
		count: n,
		laneData,
		slotData,
		laneIndex,
		lanes,
	};
}

/**
 * Builds the lane table and the instance groups of one scene and tier.
 * @param {{ tier?: string, scene?: number, seed?: number, hull?: boolean,
 *   yEye?: number }} [options]
 */
export function createFlowPopulation(options = {}) {
	const t0 = performance.now();
	const table = buildLanes({
		tier: options.tier || DEFAULT_TIER,
		scene: options.scene || 1,
		seed:
			(options.seed === undefined ? DEFAULT_SEED : options.seed) & SEED_MASK,
		hull: options.hull,
		yEye: options.yEye,
	});
	const lanes = table.lanes;
	const groups = [];
	const red = lanes.filter((l) => l.kind === 'red');
	for (const level of LEVELS) {
		const inst = [];
		for (const lane of red) {
			const cls = LANE_CLASSES[lane.cls];
			for (const w of cls.windows[level])
				for (const k of windowRanks(w, lane.slot, lane.grid))
					inst.push([lane, k]);
		}
		groups.push(makeGroup('red', level, `Cell_Red_${cap(level)}`, inst, lanes));
	}
	const platelets = lanes.filter((l) => l.kind === 'platelet');
	groups.push(
		makeGroup(
			'platelet',
			'detailed',
			'Cell_Platelet_Detailed',
			platelets.filter((l) => l.cls === 0).map((l) => [l, 0]),
			lanes,
		),
		makeGroup(
			'platelet',
			'simple',
			'Cell_Platelet_Simple',
			platelets.filter((l) => l.cls !== 0).map((l) => [l, 0]),
			lanes,
		),
	);
	const whites = lanes.filter((l) => l.kind === 'white');
	WHITE_TYPES.forEach((t, ti) => {
		const own = whites.filter((l) => l.whiteType === ti);
		if (own.length)
			groups.push(
				makeGroup(
					'white',
					t.type,
					`Cell_White_${cap(t.type)}`,
					own.map((l) => [l, 0]),
					lanes,
				),
			);
	});
	const byName = {};
	for (const g of groups) byName[g.name] = g;
	// The white cell of the search assist (S1 D.5): its group and index.
	let assist = null;
	const al = table.assistLane;
	if (al)
		for (const g of groups) {
			if (g.kind !== 'white') continue;
			const index = g.laneIndex.indexOf(al.id);
			if (index >= 0) assist = { laneId: al.id, lane: al, group: g, index };
		}
	const redFull = byName.Cell_Red_Full.count;
	return {
		table,
		lanes,
		groups,
		byName,
		assist,
		seed: table.seed,
		hull: table.hull,
		buildMs: performance.now() - t0,
		/** Numbers for the label strip (S1 G.6); formatted by the UI. */
		labels: {
			magnification: MAGNIFICATION,
			N: table.N,
			Nlabel: table.Nlabel,
			fullDetailRed: redFull,
			classAArea: table.classAArea,
			tier: table.tier,
			scene: table.scene,
		},
	};
}

/* ------------------------------------------------------------------ */
/* Shared uniforms: one object for every flow material (one update).   */
/* ------------------------------------------------------------------ */

/** The uniforms every flow material shares (same objects, S1 G.3). */
export const flowUniforms = {
	/** Travel G (S1 C.2), the only per-frame input of the populations. */
	flowG: { value: 0 },
	/** H0, L_s, hull on (1/0), flat half-width a_1 at s = 0. */
	flowHull: {
		value: new THREE.Vector4(HULL.h0, HULL.ls, 1, HULL.flatHalfWidth),
	},
	/** Widening of the flat top, its length, flank width, local factor c. */
	flowHull2: {
		value: new THREE.Vector4(
			HULL.flatWiden,
			HULL.widenLength,
			HULL.flankWidth,
			1,
		),
	},
	/** R, D, flow direction, seed. */
	flowLumen: {
		value: new THREE.Vector4(LUMEN_R, LUMEN_D, FLOW_DIR, DEFAULT_SEED),
	},
	/** Live head in the population's own frame; w = 1 near dissolve on. */
	flowHead: { value: new THREE.Vector4(0, 1.2, 0, 1) },
	/** Hidden (0) or shown (1): calm view and fades set 0 by count, this
	 *  only scales (kept for the scan copy). */
	flowShow: { value: 1 },
	/** UI keep-out cone (ui-keepout.js): sines of its bounds, on (1/0). */
	flowUi: { value: new THREE.Vector4() },
	/** UI keep-out radii (hidden, full), sine margin, design eye height. */
	flowUi2: { value: new THREE.Vector4() },
	/** Search assist of S1 D.5 (white materials only): x = lane number of
	 *  the steered white cell (-1 = none), y = its phase shift in metres
	 *  along the lane, in [0, 40). Written by src/sim/white-assist.js only
	 *  while that cell is hidden; one uniform, no buffer write (A-16). */
	flowAssist: { value: new THREE.Vector2(-1, 0) },
	/** Deposit relief of Scenes 2-3 (S1 E.7, F.2a form (c); plaque.js
	 *  depositHeight): x plateau T (0 = none), y lateral margin, z slope,
	 *  w knee. Changed only when the plaque state changes (under a fade or
	 *  while the flow is hidden), never per frame. */
	flowDep: {
		value: new THREE.Vector4(0, RELIEF.margin, RELIEF.slope, RELIEF.toe),
	},
	/** Margin wave amplitude and plateau rounding of the shared relief. */
	flowDep2: { value: new THREE.Vector2(RELIEF.marginWave, RELIEF.crestRound) },
	/** Update 01 (render review C3): the mode of the shared chunk. x = 0
	 *  the artery of Scenes 1-3 (every value below unused), 1 the cutaway
	 *  model, 2 the magnifier lens; the rest per mode (cutaway.js, lens.js).
	 *  A uniform-gated branch, never a define: no new program. */
	flowModel: { value: new THREE.Vector4(0, 0, 0, 0) },
	flowModel2: { value: new THREE.Vector4(0, 0, 0, 0) },
	flowModel3: { value: new THREE.Vector4(0, 0, 0, 0) },
	flowModel4: { value: new THREE.Vector4(0, 0, 0, 0) },
	/** Cutaway geometry tables, 64 floats each as vec4[16] (PERF_BUDGET
	 *  condition (1)): volume coordinate of the anchor geometry, of the
	 *  current geometry, lumen radius / R0 of the current geometry. */
	flowTabA: { value: new Float32Array(64) },
	flowTabB: { value: new Float32Array(64) },
	flowTabR: { value: new Float32Array(64) },
};

/**
 * A separate uniform set with the same keys as `flowUniforms` (fresh
 * values, Scene 1 defaults), for materials that must not share the
 * artery's travel, hull or keep-out (the cutaway, the lens; render review
 * C3). Pass it as `applyFlowMotion(material, { uniforms })`: the program
 * key is unchanged, so no program is added.
 */
export function createFlowUniformSet() {
	const out = {};
	for (const key of Object.keys(flowUniforms)) {
		const v = flowUniforms[key].value;
		out[key] = {
			value:
				v && typeof v.clone === 'function'
					? v.clone()
					: v instanceof Float32Array
						? new Float32Array(v)
						: v,
		};
	}
	return out;
}
/** CPU copies of the two UI keep-out uniforms (cellAt, audits). */
const uiA = [0, 0, 0, 0];
const uiB = [0, 0, 0, 0];
{
	const ui = uiKeepoutUniformValues();
	for (let k = 0; k < 4; k++) {
		uiA[k] = ui.a[k];
		uiB[k] = ui.b[k];
	}
	flowUniforms.flowUi.value.fromArray(uiA);
	flowUniforms.flowUi2.value.fromArray(uiB);
}

/**
 * Per-frame update: no allocation. `head` is the live head position in the
 * population's frame (a Vector3 or null to keep the last one).
 */
export function updateFlowUniforms(G, head) {
	flowUniforms.flowG.value = G;
	if (head) {
		const h = flowUniforms.flowHead.value;
		h.x = head.x;
		h.y = head.y;
		h.z = head.z;
	}
}

/** Deposit relief plateau T (scene m; 0 = healthy wall): set when the
 *  plaque state changes, never per frame (S1 E.7, H.5). */
export function setDepositRelief(T) {
	flowUniforms.flowDep.value.x = T > 0 ? T : 0;
}

/** Build-time settings that every flow material reads from the uniforms. */
export function configureFlow({
	seed,
	hull,
	nearFade,
	shoulder,
	uiKeepout,
} = {}) {
	if (uiKeepout !== undefined) {
		uiA[3] = uiKeepout ? 1 : 0;
		flowUniforms.flowUi.value.w = uiA[3];
	}
	if (seed !== undefined) flowUniforms.flowLumen.value.w = seed & SEED_MASK;
	if (hull !== undefined) flowUniforms.flowHull.value.z = hull ? 1 : 0;
	if (nearFade !== undefined) flowUniforms.flowHead.value.w = nearFade ? 1 : 0;
	if (shoulder !== undefined) flowUniforms.flowHull2.value.w = shoulder;
}

const KIND_DEFINES = ['FLOW_KIND_RED', 'FLOW_KIND_PLATELET', 'FLOW_KIND_WHITE'];

/** The vertex chunk (S1 G.3). Inserted at the top of main(); defines
 *  flowRot, flowPos, flowScale, flowBend, flowCreased for later chunks. */
export const FLOW_VERTEX_PARS = /* glsl */ `
uniform float flowG;
uniform vec4 flowHull;
uniform vec4 flowHull2;
uniform vec4 flowLumen;
uniform vec4 flowHead;
uniform float flowShow;
uniform vec4 flowUi;
uniform vec4 flowUi2;
// Extra size of one group (a lymphocyte drawn with a neutrophil geometry):
// a per-material UNIFORM, so groups that differ only by it share ONE
// program (PERF_BUDGET E.3).
uniform float flowSizeFactor;
#ifdef FLOW_KIND_WHITE
uniform vec2 flowAssist;
#endif
attribute vec4 flowLane;
attribute vec4 flowSlot;
${HASH_GLSL}
float flowSmooth( float x ) { x = clamp( x, 0.0, 1.0 ); return x * x * ( 3.0 - 2.0 * x ); }
float flowRidge( float s, float a ) {
	float absS = abs( s );
	if ( flowHull.z < 0.5 || absS >= flowHull.y ) return 0.0;
	float along = 0.5 + 0.5 * cos( 3.14159265 * s / flowHull.y );
	float a1 = flowHull.w + flowHull2.x * flowSmooth( absS / flowHull2.y );
	return flowHull.x * along * ( 1.0 - flowSmooth( ( abs( a ) - a1 ) / flowHull2.z ) );
}
${UI_KEEPOUT_GLSL}
uniform vec4 flowDep;
uniform vec2 flowDep2;
// Twin of src/bio/deposit-shape.js depositHeight (review M-1: one relief).
float flowDeposit( float s, float a ) {
	float T = flowDep.x;
	if ( T <= 0.0 ) return 0.0;
	float m = flowDep.y + flowDep2.x * ( 0.6 * sin( s * 0.31 + 0.7 ) + 0.4 * sin( s * 0.83 + 2.1 ) );
	float d = a - m;
	if ( d <= 0.0 ) return 0.0;
	float w = flowDep.w;
	float lin = d < 2.0 * w ? flowDep.z * d * d / ( 4.0 * w ) : flowDep.z * ( d - w );
	float k = flowDep2.y;
	float h = max( k - abs( lin - T ), 0.0 ) / k;
	return min( lin, T ) - h * h * k * 0.25;
}
uniform vec4 flowModel;
uniform vec4 flowModel2;
uniform vec4 flowModel3;
uniform vec4 flowModel4;
uniform vec4 flowTabA[ 16 ];
uniform vec4 flowTabB[ 16 ];
uniform vec4 flowTabR[ 16 ];
// Entry i (0..63) of table w (0 anchor volume, 1 current volume, 2 radius).
float flowTabGet( int w, int i ) {
	vec4 v = w == 0 ? flowTabA[ i >> 2 ] : ( w == 1 ? flowTabB[ i >> 2 ] : flowTabR[ i >> 2 ] );
	int c = i & 3;
	return c == 0 ? v.x : ( c == 1 ? v.y : ( c == 2 ? v.z : v.w ) );
}
// Linear read of table w at the continuous index u.
float flowTabAt( int w, float u ) {
	u = clamp( u, 0.0, 63.0 );
	int i = int( floor( u ) );
	int j = min( i + 1, 63 );
	return mix( flowTabGet( w, i ), flowTabGet( w, j ), u - float( i ) );
}
// Continuous index where the volume table w (increasing) reaches ph.
float flowTabInv( int w, float ph ) {
	int lo = 0;
	int hi = 63;
	for ( int k = 0; k < 6; k++ ) {
		int mid = ( lo + hi ) >> 1;
		if ( flowTabGet( w, mid ) <= ph ) lo = mid; else hi = mid;
	}
	float a = flowTabGet( w, lo );
	float b = flowTabGet( w, hi );
	float f = b - a > 1e-7 ? clamp( ( ph - a ) / ( b - a ), 0.0, 1.0 ) : 0.5;
	return float( lo ) + f;
}
float flowCreaseShare( float g ) {
	return 0.5 * clamp( ( g - ${CREASE_SHEAR_START.toFixed(1)} ) / ${(CREASE_SHEAR_HALF - CREASE_SHEAR_START).toFixed(1)}, 0.0, 1.0 );
}
`;

export const FLOW_VERTEX_MAIN = /* glsl */ `
	mat3 flowRot;
	vec3 flowPos;
	float flowScale;
	float flowBend = 0.0;
	float flowCreased = 0.0;
	float flowUiFade = 1.0;
	uint flowId;
	{
		float R = flowLumen.x;
		float D = flowLumen.y;
		float y0 = flowLane.x;
		// Set by every mode: the cell's basis (vorticity axis w, normal n,
		// flow f), its spin about w, the wall distance compared with the
		// lie-flat limit (Scene 1 metres), the normalised shear for the
		// red-cell shape, and a shrink (model ends, lens rim, no room).
		vec3 bw;
		vec3 bn;
		vec3 bf;
		float phi;
		float flatTest;
		float gw;
		float flowShrink = 1.0;
		uint id;
		#if defined( FLOW_KIND_RED )
		float flowSweep = ${SWEEP_RADIUS.red.toFixed(4)};
		#elif defined( FLOW_KIND_PLATELET )
		float flowSweep = ${SWEEP_RADIUS.platelet.toFixed(4)};
		#else
		float flowSweep = ${SWEEP_RADIUS.white.toFixed(4)};
		#endif
		if ( flowModel.x < 0.5 ) {
			// The artery of Scenes 1-3 (S1 G.3).
			float th = flowLane.y / R;
			float L = flowSlot.y;
			float e = flowSlot.z;
			// Slot of this instance (S1 G.2): x0 in [e, e + L), running index j.
			float ph = flowLane.z;
			#ifdef FLOW_KIND_WHITE
			// The search assist moves ONE white cell along its own lane (D.5).
			if ( abs( flowLane.w - flowAssist.x ) < 0.5 ) ph += flowAssist.y;
			#endif
			float t = ph + y0 * ( 1.0 - y0 / D ) * flowG - e;
			float m = floor( t / L );
			float xs = t - m * L + e + flowSlot.x * L;
			int j = int( flowSlot.x - m );
			id = flowCellIdentity( uint( int( flowLane.w ) ), uint( j ), uint( flowLumen.w ) );
			float s = xs + ( 2.0 * flowUnit( id, 0u ) - 1.0 ) * flowSlot.w;
			// Lift over the hull ridge (S1 E.7); speed and rotation follow y0.
			float yl = y0 + flowRidge( s, flowLane.y ) + flowDeposit( s, flowLane.y );
			float r = R - yl;
			float ct = cos( th );
			float st = sin( th );
			flowPos = vec3( flowLumen.z * s, R - r * ct, -r * st );
			bw = flowLumen.z * vec3( 0.0, st, -ct );
			bn = vec3( 0.0, ct, st );
			bf = vec3( flowLumen.z, 0.0, 0.0 );
			phi = 0.5 * ( 1.0 - 2.0 * y0 / D ) * flowG;
			flatTest = y0;
			gw = 1.0 - 2.0 * y0 / D;
		} else if ( flowModel.x < 1.5 ) {
			// The cutaway model (T-007; S1 C.7 continuity): lane (rho, psi)
			// in the open half, volume coordinate chi advancing at the
			// healthy lane speed; anchor geometry A at travel Gref, current
			// geometry B (cutaway.js keeps the cells in place when the
			// lumen changes while the flow stands).
			float R0 = flowModel2.x;
			float rc = flowSweep * flowSizeFactor;
			float rho = y0;
			float psi = flowLane.y;
			float Ra0 = max( R0 - rc, rc );
			float rh = sqrt( rc * rc + rho * rho * max( Ra0 * Ra0 - rc * rc, 0.0 ) );
			float rt = rh / R0;
			float v = 1.0 - rt * rt;
			// Lane period = the volume of the geometry (no hidden return
			// path: every instance in the count is drawn) times the lane's
			// multiplier (1; the one white lane longer, F-015 average).
			float PA = flowModel2.y * flowSlot.y;
			float PB = flowModel2.z * flowSlot.y;
			float tA = flowLane.z * PA + v * flowModel.y;
			float m = floor( tA / PA );
			float chiA = tA - m * PA;
			id = flowCellIdentity( uint( int( flowLane.w ) ), uint( int( -m ) ), uint( flowLumen.w ) );
			float chiB;
			float uA = chiA < flowModel2.y ? flowTabInv( 0, chiA ) : -1.0;
			if ( uA >= 0.0 ) chiB = flowTabAt( 1, uA );
			else chiB = flowModel2.z + ( chiA - flowModel2.y ) * flowModel2.z / max( flowModel2.y, 1e-6 );
			float chi = chiB + v * ( flowG - flowModel.y );
			chi -= floor( chi / PB ) * PB;
			// While the flow has not moved since the anchor, every cell keeps
			// its x exactly, also where a live change left no room (those are
			// counted out by cutaway.js: no zero-scale instance in count).
			bool keep = uA >= 0.0 && flowG == flowModel.y;
			float s;
			float RL;
			if ( keep || chi < flowModel2.z ) {
				float u = keep ? uA : flowTabInv( 1, chi );
				s = flowModel.z + u * flowModel.w;
				RL = R0 * flowTabAt( 2, u );
			} else {
				s = flowModel4.y + ( chi - flowModel2.z );
				RL = R0;
				flowShrink = 0.0;
			}
			float Ra = max( RL - rc, rc );
			float r = sqrt( rc * rc + rho * rho * max( Ra * Ra - rc * rc, 0.0 ) );
			// Tools (Scene 4 on the model): the wire on the axis pushes the
			// cells back from the cut plane near and behind its tip; the
			// balloon keeps them outside its radius; no room = squeezed out.
			float wire = flowModel3.y > 0.0 ? 1.0 - flowSmooth( ( s - flowModel3.x ) / ( 2.0 * rc ) + 0.5 ) : 0.0;
			float depthMin = rc + flowModel3.y * wire;
			float inBalloon = flowModel4.x > 0.0 ? step( flowModel3.z, s ) * step( s, flowModel3.w ) : 0.0;
			r = max( r, max( depthMin, inBalloon * ( flowModel4.x + rc ) ) );
			flowShrink *= clamp( ( RL - r ) / rc, 0.0, 1.0 );
			float ang = asin( clamp( depthMin / max( r, 1e-6 ), 0.0, 1.0 ) );
			float fi = ang + psi * ( 3.14159265 - 2.0 * ang );
			float cf = cos( fi );
			float sf = sin( fi );
			flowPos = vec3( s, R0 - RL + r * cf, -r * sf );
			bn = vec3( 0.0, cf, -sf );
			bf = vec3( 1.0, 0.0, 0.0 );
			bw = vec3( 0.0, -sf, -cf );
			phi = rh / ( R0 * R0 ) * flowG;
			flatTest = 1e3;
			gw = rt;
			// End fade, never to zero (QA m-2: no zero-scale instance in count).
			flowShrink *= max( ${MODEL_END_FADE_FLOOR.toFixed(3)}, flowSmooth( ( s - flowModel.z ) / flowModel2.w ) * flowSmooth( ( flowModel4.y - s ) / flowModel2.w ) );
		} else {
			// The magnifier lens (T-007; ART_BIBLE K.4): near-wall blood in
			// a barrel, the wall (back patch) at z = -depth, flow along +x;
			// a few lanes turn back on slow ellipses just after the throat.
			float rc = flowSweep * flowSizeFactor;
			float d = y0;
			float yl = flowLane.y;
			float x;
			if ( flowSlot.w < 0.0 && flowModel2.x > 0.5 ) {
				float th = flowLane.z - flowModel2.y;
				x = flowSlot.z + flowModel2.z * cos( th );
				d += flowModel2.w * sin( th );
				id = flowCellIdentity( uint( int( flowLane.w ) ), 0u, uint( flowLumen.w ) );
			} else {
				float L = flowSlot.y;
				float t = flowLane.z + ( d - flowModel3.x ) * flowG;
				float m = floor( t / L );
				x = t - m * L - 0.5 * L;
				id = flowCellIdentity( uint( int( flowLane.w ) ), uint( int( -m ) ), uint( flowLumen.w ) );
			}
			if ( flowModel3.y > 0.5 ) {
				// Section view (the cap station; bio B3, F-185 (i)): the cap's
				// lumen surface is a floor at y = flowModel3.z, d = height
				// above it, the lane's y = depth z (behind the section plane).
				float ys = flowModel3.z + d;
				flowShrink = clamp( ( flowModel.y - length( vec2( x, ys ) ) ) / rc, 0.0, 1.0 );
				flowPos = vec3( x, ys, yl );
				bw = vec3( 0.0, 0.0, -1.0 );
				bn = vec3( 0.0, 1.0, 0.0 );
			} else {
				// Inside the barrel: centre distance from its axis + drawn
				// radius at most the opening radius.
				flowShrink = clamp( ( flowModel.y - length( vec2( x, yl ) ) ) / rc, 0.0, 1.0 );
				flowPos = vec3( x, yl, d - flowModel.z );
				bw = vec3( 0.0, 1.0, 0.0 );
				bn = vec3( 0.0, 0.0, 1.0 );
			}
			bf = vec3( 1.0, 0.0, 0.0 );
			phi = 0.5 * flowG;
			flatTest = d * flowModel.w;
			gw = 1.0;
		}
		flowId = id;
		mat3 basis = mat3( bw, bn, bf );
		mat3 body;
		#if defined( FLOW_KIND_RED )
		float flatY = ${FLAT_LANE_Y.red.toFixed(4)};
		#elif defined( FLOW_KIND_PLATELET )
		float flatY = ${FLAT_LANE_Y.platelet.toFixed(4)};
		#else
		float flatY = ${FLAT_LANE_Y.white.toFixed(4)};
		#endif
		if ( flatTest < flatY ) {
			// Lies flat on the wall and slides (S1 E.2): axis on the normal.
			float psi = 6.2831853 * flowUnit( id, 1u );
			float cp = cos( psi );
			float sp = sin( psi );
			body = mat3( cp, 0.0, -sp, 0.0, 1.0, 0.0, sp, 0.0, cp );
		} else {
			// Uniform random orientation (unit quaternion from the identity)
			// turned about w by half the local shear (S1 E.2).
			float u1 = flowUnit( id, 1u );
			float u2 = 6.2831853 * flowUnit( id, 2u );
			float u3 = 6.2831853 * flowUnit( id, 3u );
			float q1 = sqrt( 1.0 - u1 );
			float q2 = sqrt( u1 );
			vec4 q = vec4( q1 * sin( u2 ), q1 * cos( u2 ), q2 * sin( u3 ), q2 * cos( u3 ) );
			float xx = q.x * q.x; float yy = q.y * q.y; float zz = q.z * q.z;
			float xy = q.x * q.y; float xz = q.x * q.z; float yz = q.y * q.z;
			float wx = q.w * q.x; float wy = q.w * q.y; float wz = q.w * q.z;
			mat3 qm = mat3(
				1.0 - 2.0 * ( yy + zz ), 2.0 * ( xy + wz ), 2.0 * ( xz - wy ),
				2.0 * ( xy - wz ), 1.0 - 2.0 * ( xx + zz ), 2.0 * ( yz + wx ),
				2.0 * ( xz + wy ), 2.0 * ( yz - wx ), 1.0 - 2.0 * ( xx + yy ) );
			float cf = cos( phi );
			float sf = sin( phi );
			mat3 spin = mat3( 1.0, 0.0, 0.0, 0.0, cf, sf, 0.0, -sf, cf );
			body = spin * qm;
		}
		flowRot = basis * body;
		// Size from the identity (S1 D.6).
		float u4 = flowUnit( id, 4u );
		#if defined( FLOW_KIND_RED )
		float dmin = ${RED_DIAMETER_UM.min.toFixed(2)};
		float dmode = ${RED_DIAMETER_UM.mode.toFixed(2)};
		float dmax = ${RED_DIAMETER_UM.max.toFixed(2)};
		float fc = ( dmode - dmin ) / ( dmax - dmin );
		float dia = u4 < fc ? dmin + sqrt( u4 * ( dmax - dmin ) * ( dmode - dmin ) )
			: dmax - sqrt( ( 1.0 - u4 ) * ( dmax - dmin ) * ( dmax - dmode ) );
		flowScale = dia / dmode;
		// Bend and crease (S1 E.2): shape is a property of REAL time.
		float c = flowHull2.w;
		float gDia = ${SHEAR_DIASTOLE.toFixed(1)} * gw * c;
		float gSys = ${SHEAR_SYSTOLE.toFixed(1)} * gw * c;
		flowBend = flowUnit( id, 5u ) * min( 1.0, gDia / ${CREASE_SHEAR_START.toFixed(1)} ) * ${BEND_SHARE.toFixed(3)};
		float share = ${SYSTOLE_FRACTION.toFixed(3)} * flowCreaseShare( gSys ) + ${(1 - SYSTOLE_FRACTION).toFixed(3)} * flowCreaseShare( gDia );
		flowCreased = flowUnit( id, 6u ) < share ? 1.0 : 0.0;
		#elif defined( FLOW_KIND_PLATELET )
		flowScale = 1.0 + ${PLATELET_SIZE_SPREAD.toFixed(3)} * ( 2.0 * u4 - 1.0 );
		#else
		flowScale = 1.0;
		#endif
		flowScale *= flowSizeFactor;
		// Near dissolve from the LIVE head (UI-07, fallback form: shrink).
		// Off where the material dissolves by alpha-to-coverage itself.
		#ifndef FLOW_NO_SHRINK
		if ( flowHead.w > 0.5 ) {
			float dh = distance( flowPos, flowHead.xyz );
			flowScale *= flowSmooth( ( dh - ${NEAR_FADE_END.toFixed(3)} ) / ${(NEAR_FADE_START - NEAR_FADE_END).toFixed(3)} );
		}
		#endif
		// No cell in front of or through the UI plates (J.10 ruling 7).
		flowUiFade = flowUiScale( flowPos, flowUi2.w );
		flowScale *= flowUiFade * flowShow * flowShrink;
	}
`;

/** Default deformation (placeholder discs): a shallow cup and a fold. */
const FLOW_DEFORM_STOCK = /* glsl */ `
	#if defined( FLOW_KIND_RED ) && defined( FLOW_DEFORM )
	{
		float rr = length( transformed.xz ) / 0.078;
		transformed.y += flowBend * 0.156 * ( rr * rr - 0.5 );
		transformed.y += flowCreased * 0.03 * ( abs( transformed.x ) / 0.078 - 0.5 );
	}
	#endif
`;

/** The hook for src/bio materials (contract: src/bio/motion-hook.js). */
const FLOW_BIO_MAIN = /* glsl */ `
	bioInstance = mat4( vec4( flowRot[ 0 ], 0.0 ), vec4( flowRot[ 1 ], 0.0 ),
		vec4( flowRot[ 2 ], 0.0 ), vec4( flowPos, 1.0 ) );
	bioVar = vec4( max( flowScale, 1e-4 ), 1.0, 2.0 * flowUnit( flowId, 7u ) - 1.0, flowUnit( flowId, 8u ) );
	#if defined( FLOW_KIND_RED ) && defined( FLOW_DEFORM )
	{
		float rr = length( bioPos.xz ) / 0.078;
		bioPos.y += flowBend * 0.156 * ( rr * rr - 0.5 );
		bioPos.y += flowCreased * 0.03 * ( abs( bioPos.x ) / 0.078 - 0.5 );
	}
	#endif
`;

const BIO_PARS_INCLUDE = '#include <bio_motion_pars_vertex>';
const BIO_MAIN_INCLUDE = '#include <bio_motion_vertex>';

/**
 * Makes a material move its instances on the lanes. Works on two kinds:
 *   - a src/bio material with the two include points of
 *     src/bio/motion-hook.js: the chunk fills them and writes bioInstance
 *     (rotation + lane position) and bioVar (x size from the identity,
 *     y 1, z colour jitter and w seed from the identity, so a cell looks
 *     the same in every level). The near dissolve is the material's own
 *     (alpha-to-coverage, BIO_NEAR_FADE): no shrink here.
 *   - any stock three.js material: the chunk goes to the top of main(),
 *     turns objectNormal and places `transformed`; the near dissolve is
 *     the UI-07 fallback (shrink), driven by flowUniforms.flowHead.
 * Chains an existing onBeforeCompile; extends the program cache key.
 * Options: kind 'red' | 'platelet' | 'white'; size = extra size factor
 * (e.g. a lymphocyte drawn with a neutrophil geometry); deform = apply the
 * placeholder bend and crease (src/bio may instead read flowBend and
 * flowCreased, both set before its hook returns); uniforms = a set from
 * createFlowUniformSet() (Update 01: the cutaway and the lens have their
 * own travel and mode; same program key, render review C3). Default: the
 * shared `flowUniforms` of the artery scenes.
 */
export function applyFlowMotion(
	material,
	{ kind = 'red', size = 1, deform = false, uniforms = null } = {},
) {
	const set = uniforms || flowUniforms;
	const code = KIND[kind];
	if (code === undefined)
		throw new Error(`applyFlowMotion: unknown kind "${kind}"`);
	material.defines = Object.assign({}, material.defines, {
		[KIND_DEFINES[code]]: '',
	});
	if (deform) material.defines.FLOW_DEFORM = '';
	// Per material (onBeforeCompile runs per material even when the
	// program is shared; the size is NOT part of the program key).
	const sizeUniform = { value: size };
	const previous = material.onBeforeCompile;
	material.onBeforeCompile = function onBeforeCompile(shader, renderer) {
		if (previous) previous.call(this, shader, renderer);
		for (const key of Object.keys(flowUniforms))
			shader.uniforms[key] = set[key] || flowUniforms[key];
		shader.uniforms.flowSizeFactor = sizeUniform;
		let vs = shader.vertexShader;
		if (vs.includes(BIO_MAIN_INCLUDE) && vs.includes(BIO_PARS_INCLUDE)) {
			vs = vs.replace(
				BIO_PARS_INCLUDE,
				`#define FLOW_NO_SHRINK\n${FLOW_VERTEX_PARS}\n${BIO_PARS_INCLUDE}`,
			);
			vs = vs.replace(
				BIO_MAIN_INCLUDE,
				`${FLOW_VERTEX_MAIN}\n${FLOW_BIO_MAIN}\n${BIO_MAIN_INCLUDE}`,
			);
		} else {
			vs = vs.replace(
				'void main() {',
				`${FLOW_VERTEX_PARS}\nvoid main() {\n${FLOW_VERTEX_MAIN}`,
			);
			vs = vs.replace(
				'#include <beginnormal_vertex>',
				'#include <beginnormal_vertex>\n\tobjectNormal = flowRot * objectNormal;',
			);
			vs = vs.replace(
				'#include <begin_vertex>',
				`#include <begin_vertex>\n${FLOW_DEFORM_STOCK}\n\ttransformed = flowRot * ( transformed * flowScale ) + flowPos;`,
			);
		}
		shader.vertexShader = vs;
	};
	const previousKey = material.customProgramCacheKey;
	material.customProgramCacheKey = function customProgramCacheKey() {
		return `${previousKey ? previousKey.call(this) : ''}|flow-${kind}-${deform ? 1 : 0}`;
	};
	material.userData.flow = { kind, size, deform, uniforms: set, sizeUniform };
	material.needsUpdate = true;
	return material;
}

/**
 * Instanced geometry of one group from a base geometry (its own frame,
 * default size). The base attributes are shared, not copied.
 */
export function buildFlowGeometry(base, group) {
	const g = new THREE.InstancedBufferGeometry();
	g.index = base.index;
	for (const name of Object.keys(base.attributes))
		g.setAttribute(name, base.attributes[name]);
	g.setAttribute(
		'flowLane',
		new THREE.InstancedBufferAttribute(group.laneData, 4),
	);
	g.setAttribute(
		'flowSlot',
		new THREE.InstancedBufferAttribute(group.slotData, 4),
	);
	g.instanceCount = group.count;
	g.name = `${group.name}_Geometry`;
	return g;
}

/** A named mesh for one group (no frustum culling: the shader places it). */
export function createFlowMesh(geometry, material, group) {
	const mesh = new THREE.Mesh(geometry, material);
	mesh.name = group.name;
	mesh.frustumCulled = false;
	mesh.matrixAutoUpdate = false;
	mesh.userData.flow = {
		kind: group.kind,
		level: group.level,
		count: group.count,
	};
	return mesh;
}

/* ------------------------------------------------------------------ */
/* CPU mirror of the chunk (picking, audits). Same formulas, float64.  */
/* ------------------------------------------------------------------ */

/**
 * Centre of instance `i` of `group` at travel G, in the population frame.
 * out: { pos: [x, y, z], s, y0, a0, id, j, lane, scale(head) } reused.
 * `head` (array of 3 or null) applies the near dissolve like the shader.
 */
export function cellAt(group, i, G, settings, out, head) {
	const ld = group.laneData;
	const sd = group.slotData;
	const y0 = ld[4 * i];
	const a0 = ld[4 * i + 1];
	const L = sd[4 * i + 1];
	const e = sd[4 * i + 2];
	let ph = ld[4 * i + 2];
	if (group.kindCode === KIND.white) {
		const as = flowUniforms.flowAssist.value;
		if (Math.abs(ld[4 * i + 3] - as.x) < 0.5) ph += as.y;
	}
	const t = ph + y0 * (1 - y0 / LUMEN_D) * G - e;
	const m = Math.floor(t / L);
	const xs = t - m * L + e + sd[4 * i] * L;
	const j = sd[4 * i] - m;
	const id = cellIdentity(ld[4 * i + 3], j | 0, settings.seed);
	const s = xs + (2 * unit(id, 0) - 1) * sd[4 * i + 3];
	const y =
		(settings.hull ? y0 + hullHeight(s, a0) : y0) +
		depositHeight(s, a0, flowUniforms.flowDep.value.x);
	const r = LUMEN_R - y;
	const th = a0 / LUMEN_R;
	const pos = out.pos;
	pos[0] = FLOW_DIR * s;
	pos[1] = LUMEN_R - r * Math.cos(th);
	pos[2] = -r * Math.sin(th);
	out.s = s;
	out.y0 = y0;
	out.a0 = a0;
	out.id = id;
	out.j = j;
	out.lane = ld[4 * i + 3];
	out.ui = uiKeepoutScale(pos[0], pos[1], pos[2], uiB[3], uiA, uiB);
	out.scale = 1;
	if (head) {
		const dx = pos[0] - head[0];
		const dy = pos[1] - head[1];
		const dz = pos[2] - head[2];
		const dh = Math.sqrt(dx * dx + dy * dy + dz * dz);
		out.scale = smooth01(
			(dh - NEAR_FADE_END) / (NEAR_FADE_START - NEAR_FADE_END),
		);
	}
	out.scale *= out.ui;
	return out;
}

/** A reusable output record for cellAt. */
export function createCellRecord() {
	return {
		pos: [0, 0, 0],
		s: 0,
		y0: 0,
		a0: 0,
		id: 0,
		j: 0,
		lane: 0,
		scale: 1,
		ui: 1,
	};
}

/** Labels that depend on the clock (S1 G.6). */
export function clockLabels(K) {
	return {
		K,
		heartbeatSeconds: 0.857 * K,
		kDefault: K_DEFAULT,
	};
}

/** Checksum of the lane table and instance data (S1 A-12, determinism). */
export function laneChecksum(pop) {
	let h = 0x811c9dc5;
	for (const g of pop.groups) {
		const arrays = [g.laneData, g.slotData];
		for (const a of arrays) {
			const u = new Uint32Array(a.buffer, a.byteOffset, a.length);
			for (let i = 0; i < u.length; i++)
				h = Math.imul(h ^ u[i], 0x01000193) >>> 0;
		}
	}
	return h.toString(16).padStart(8, '0');
}
