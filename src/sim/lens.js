/**
 * @file The cells inside the magnifier lens (owner: hemodynamics-sim-
 * engineer; T-007 Wave B1; U-3; F-185 (g), F-186, F-011, F-015, F-053,
 * F-056, F-060; D-020 (2), D-021 (2), D-025 (2), D-026; ART_BIBLE K.4).
 *
 * A small true-scale set of cells at the lens's OWN computed
 * magnification (drawn red cell / 7.8 um, about 3,000x), its OWN slow
 * motion (computed so the fastest healthy cell stays at LENS.maxDegS at
 * the rim's distance) and its OWN thinning 1/N (true cells in the
 * barrel's volume over the drawn ones). The picture is the blood next to
 * the wall of the pressed station (the wall = the back patch at
 * z = -depth, src/bio's), flowing along +x like the model; near-wall
 * distributions of Scene 1 at this scale (red cells a little scarcer near
 * the wall, platelets a little denser, no white cell within 15 um: F-053,
 * F-056, F-060). The speed at a station follows the model's lumen there
 * (near-wall shear x (R0 / R_L)^3 x q, S1 C.7), drawn at most
 * LENS.speedRatioMax times the healthy lens speed; the rest goes into
 * that station's K (the strip reads it). Just after the throat a few
 * cells drift back and turn (F-186, "turns back"): ONLY here (D-020 (2)),
 * with NOTE.note.3 on the strip while shown.
 *
 *   const lens = createLensFlow({ cutaway: model, ruffle });
 *   lensNode.add(lens.group);           // origin = rim centre, +z to E
 *   lens.open('throat');  lens.close();  lens.update(delta);
 *   lens.labels (magnification, K, N, scale bar), lens.getSound(out)
 */
import * as THREE from 'three';

import {
	DEFAULT_SEED,
	LENS,
	LOWEST_LANE_Y,
	MAGNIFICATION,
	MAX_STEP_SECONDS,
	MODEL_LUMEN_R,
	MODEL_STATIONS,
	RED_DIAMETER_UM,
	RED_PER_M3,
	RED_PER_WHITE,
	SEED_MASK,
	SWEEP_RADIUS,
	WALL_SHEAR_RATE,
	WHITE_MIN_Y,
	WHITE_TYPES,
} from './params.js';
import { KIND, kindDensity, twoFigures } from './lanes.js';
import {
	LEUKO_SIZE,
	createLeukoGeometry,
	createLeukoRuffleTexture,
	createPlateletGeometry,
} from '../bio/small-cells.js';
import { PALETTE, linearColor } from '../bio/palette.js';
import {
	applyFlowMotion,
	buildFlowGeometry,
	createFlowMesh,
	createFlowUniformSet,
} from './population.js';
import { upTwoFigures, xOfXi } from './cutaway.js';
import { createCellMaterial } from '../bio/cell-material.js';
import { createRbcGeometry } from '../bio/rbc-geometry.js';
import { createRng } from './hash.js';

const DEG = Math.PI / 180;
/** Redden by distance from the head over the barrel's depth, [start, end,
 *  amount] (render note T-007-api-render 4.2 item 9). */
const LENS_REDDEN = Object.freeze([1.42, 1.52, 0.5]);
/** Lens magnification: drawn red cell over true (F-185 (g), bio C-3). */
export const LENS_MAGNIFICATION = LENS.redDrawnM / (RED_DIAMETER_UM.mode * 1e-6);
/** Lens metres per Scene-1 metre (for the near-wall rules of Scene 1). */
const EQ = MAGNIFICATION / LENS_MAGNIFICATION;
const SIZE = LENS_MAGNIFICATION / MAGNIFICATION;

function rcOf(kind, type) {
	const t = kind === 'white' ? LEUKO_SIZE[WHITE_TYPES[type || 0].type] || 1 : 1;
	return SWEEP_RADIUS[kind] * SIZE * t;
}

/** The lens's own slow motion in a healthy spot (F-185 (g)): the fastest
 *  lens cell (front of the barrel) at LENS.maxDegS seen from the rim's
 *  distance; two figures, rounded up. */
export const LENS_K = (() => {
	const dMax = LENS.depth - rcOf('red');
	const v = WALL_SHEAR_RATE * dMax; // m/s of lens at K = 1
	return upTwoFigures(v / (LENS.distance * LENS.maxDegS * DEG));
})();

/** Lanes of the lens (build time). */
export function buildLensLanes({ seed = DEFAULT_SEED, k = 1 } = {}) {
	const rng = createRng(((seed & SEED_MASK) ^ 0x1e45) >>> 0);
	const R = LENS.openingR;
	const lanes = [];
	let id = 0;
	// Half-length of a lane inside the barrel: the cell grows out of the
	// barrel's wall at one end and shrinks into it at the other, so no
	// instance in `count` is hidden (render review C3).
	function chord(y) {
		return Math.sqrt(Math.max(R * R - y * y, 0));
	}
	function place(kind, n, type) {
		const rc = rcOf(kind, type);
		const dMin = kind === 'white' ? WHITE_MIN_Y / EQ : LOWEST_LANE_Y / EQ;
		const dMax = LENS.depth - rc;
		const yMax = R - rc;
		let tries = 0;
		let placed = 0;
		while (placed < n && tries < 20000) {
			tries++;
			const d = dMin + rng() * (dMax - dMin);
			const y = (2 * rng() - 1) * yMax;
			// Scene 1's near-wall densities at the same real distance.
			const w = kindDensity(kind, d * EQ) / (kind === 'platelet' ? 1.35 : 1);
			if (rng() > w) continue;
			let ok = true;
			for (const l of lanes) {
				const dy = l.y - y;
				const dd = l.d - d;
				const min = 0.75 * (rc + l.rc);
				if (dy * dy + dd * dd < min * min) {
					ok = false;
					break;
				}
			}
			if (!ok) continue;
			const L = 2 * chord(y);
			lanes.push({ kind, id: id++, d, y, rc, L, phase: rng() * L, eddy: false, xc: 0, type });
			placed++;
		}
	}
	// The eddy lanes first (red, near the wall, middle of the opening).
	const E = LENS.eddy;
	for (let i = 0; i < E.lanes; i++) {
		const rc = rcOf('red');
		const y = -0.05 + (0.1 * i) / Math.max(1, E.lanes - 1);
		const d = Math.max(LOWEST_LANE_Y / EQ, rc) + E.b + 0.002 * (i % 2);
		const L = 2 * chord(y);
		lanes.push({ kind: 'red', id: id++, d, y, rc, L, phase: ((i + 0.5) / E.lanes) * 2 * Math.PI, eddy: true, xc: (i % 3) * 0.03 - 0.03, type: 0 });
	}
	const red = Math.max(4, Math.round(k * LENS.red)) - E.lanes;
	place('red', red);
	// Platelets: 1 per 16 red, inside F-015's range of 11-36 (rounded up
	// so the lens shows some).
	place('platelet', Math.max(1, Math.ceil((red + E.lanes) * LENS.plateletShare)));
	// White cells: 48 red cells hold 48 / 714 = 0.07 of one (F-015), so the
	// lens draws none (no long hidden lane; render review C3).
	return { lanes, red: red + E.lanes, whitesExpected: (red + E.lanes) / RED_PER_WHITE };
}

function makeGroup(kind, name, lanes) {
	const n = lanes.length;
	const laneData = new Float32Array(4 * n);
	const slotData = new Float32Array(4 * n);
	const laneIndex = new Int32Array(n);
	for (let i = 0; i < n; i++) {
		const l = lanes[i];
		laneData[4 * i] = l.d;
		laneData[4 * i + 1] = l.y;
		laneData[4 * i + 2] = l.phase;
		laneData[4 * i + 3] = l.id;
		slotData[4 * i] = 0;
		slotData[4 * i + 1] = l.L;
		slotData[4 * i + 2] = l.xc;
		slotData[4 * i + 3] = l.eddy ? -1 : 0;
		laneIndex[i] = l.id;
	}
	return { kind, kindCode: KIND[kind], level: 'lens', name, count: n, laneData, slotData, laneIndex };
}

/** True red cells in the barrel at the near-wall densities (F-014, F-053),
 *  and the mean drawn count in view -> N (two figures on the strip). */
function lensThinning(lanes) {
	const R = LENS.openingR;
	const steps = 200;
	let sum = 0;
	for (let i = 0; i < steps; i++) {
		const d = ((i + 0.5) / steps) * LENS.depth;
		sum += kindDensity('red', d * EQ) * (LENS.depth / steps);
	}
	// Scene units of Scene 1 per lens metre: volume scales by EQ^3.
	const volume = Math.PI * R * R * sum * EQ * EQ * EQ;
	const trueRed = RED_PER_M3 * volume;
	let shown = 0;
	// A cell counts as shown while at least half its size (|x| < cl - rc/2).
	for (const l of lanes) if (l.kind === 'red') shown += l.eddy ? 1 : Math.max(0, l.L / 2 - l.rc / 2) / (l.L / 2);
	return { trueRed, shown, N: trueRed / Math.max(shown, 1e-6) };
}

/**
 * @param {{ cutaway: object, seed?: number, k?: number,
 *   ruffle?: THREE.Texture, materials?: boolean }} options
 */
export function createLensFlow(options) {
	const model = options.cutaway;
	const seed = (options.seed === undefined ? DEFAULT_SEED : options.seed) & SEED_MASK;
	const built = buildLensLanes({ seed, k: options.k || 1 });
	const uniforms = createFlowUniformSet();
	uniforms.flowHull.value.z = 0;
	uniforms.flowUi.value.w = 0;
	uniforms.flowHead.value.w = 0;
	uniforms.flowHull2.value.w = 1;
	uniforms.flowDep.value.x = 0;
	uniforms.flowAssist.value.set(-1, 0);
	uniforms.flowLumen.value.set(1, 2, 1, seed);
	uniforms.flowModel.value.set(2, LENS.openingR, LENS.depth, EQ);
	uniforms.flowModel2.value.set(0, 0, LENS.eddy.a, LENS.eddy.b);
	uniforms.flowModel3.value.set(0, 0, 0, 0);
	const groups = [
		makeGroup('red', 'Model_Lens_Cell_Red', built.lanes.filter((l) => l.kind === 'red')),
		makeGroup('platelet', 'Model_Lens_Cell_Platelet', built.lanes.filter((l) => l.kind === 'platelet')),
		makeGroup('white', 'Model_Lens_Cell_White', built.lanes.filter((l) => l.kind === 'white')),
	];
	const group = new THREE.Group();
	group.name = 'Model_Lens_Flow';
	group.visible = false;
	const meshes = [];
	const owned = [];
	if (options.materials !== false) {
		let ruffle = options.ruffle;
		if (!ruffle) {
			ruffle = createLeukoRuffleTexture();
			owned.push(ruffle);
		}
		for (const g of groups) {
			if (!g.count) continue;
			const kind = g.kind === 'red' ? 'rbc' : g.kind === 'white' ? 'leuko' : 'platelet';
			const lod = g.kind === 'red' ? 'full' : 'detailed';
			// Depth tint of the barrel (ART K.4.2 item 2) through the existing
			// redden uniforms (render note 4.2 item 9): 0 programs, no clone.
			// The art's lens materials when given (createLensCellMaterials of
			// src/bio/lens.js: rbcFull, platelet, leuko); else the same.
			const given = options.cellMaterials && options.cellMaterials[kind === 'rbc' ? 'rbcFull' : kind];
			const material = given || createCellMaterial({ kind, lod, nearFade: true, nearFadeRange: [-1, -2], redden: LENS_REDDEN, ruffle });
			if (!given) material.uniforms.uReddenColor.value.copy(linearColor(PALETTE.bloodHaze));
			const size = g.kind === 'white' ? SIZE * (LEUKO_SIZE[WHITE_TYPES[0].type] || 1) : SIZE;
			applyFlowMotion(material, { kind: g.kind, size, uniforms });
			// Red cells on the 80-triangle mesh under the rbc_full key
			// (render review: the lens's miniature cells).
			const base =
				g.kind === 'red'
					? createRbcGeometry('medium')
					: g.kind === 'platelet'
						? createPlateletGeometry('detailed')
						: createLeukoGeometry('detailed');
			const geometry = buildFlowGeometry(base, g);
			const mesh = createFlowMesh(geometry, material, g);
			group.add(mesh);
			meshes.push(mesh);
			owned.push(geometry, base);
			if (!given) owned.push(material);
		}
	}
	const counts = meshes.map((m) => m.geometry.instanceCount);
	for (const m of meshes) m.geometry.instanceCount = 0;
	const thin = lensThinning(built.lanes);
	const state = {
		open: false,
		station: null,
		/** True shear factor of the spot (x the healthy wall shear). */
		cTrue: 1,
		/** Drawn speed / healthy lens speed (the sound's `speed`). */
		ratio: 1,
		K: LENS_K,
		eddy: false,
		G: 0,
		eddyAngle: 0,
		calm: false,
		q: 1,
		labelKey: 'slowMotion',
	};
	const pt = {};

	/** Read the spot from the model (cheap; every frame while open). */
	function readSpot() {
		const name = state.station;
		if (!name) return;
		const ms = model.state;
		const x = xOfXi(MODEL_STATIONS[name]);
		const RL = model.lumenAt(x);
		const q = ms.q;
		state.q = q;
		const share = RL / MODEL_LUMEN_R;
		const eddy =
			name === 'after' && model.geometry.narrowing >= LENS.eddy.minNarrowing && q > 0.05 && ms.K > 0;
		state.eddy = eddy;
		// Separated zone: slow, the outer layer moves on at half the
		// healthy near-wall speed (authored), the inner layer drifts back.
		const c = eddy ? 0.5 * q : (q / Math.max(share * share * share, 1e-6));
		state.cTrue = c;
		state.ratio = c >= 1 ? Math.min(c, LENS.speedRatioMax) : c;
		state.K = c > LENS.speedRatioMax ? upTwoFigures((LENS_K * c) / LENS.speedRatioMax) : LENS_K;
		state.labelKey = q > 1e-4 ? 'slowMotion' : 'still';
		uniforms.flowHull2.value.w = eddy ? 1 : c;
		uniforms.flowModel2.value.x = eddy ? 1 : 0;
		uniforms.flowModel3.value.x = eddy ? LENS.eddy.sepDepth : 0;
	}

	return {
		group,
		meshes,
		groups,
		uniforms,
		lanes: built,
		state,
		/** Open the lens on a station of MODEL_STATIONS (cells shown). */
		open(name) {
			if (MODEL_STATIONS[name] === undefined) throw new Error(`lens.open: unknown station "${name}"`);
			state.open = true;
			state.station = name;
			readSpot();
			for (let i = 0; i < meshes.length; i++) meshes[i].geometry.instanceCount = counts[i];
			group.visible = true;
			return state;
		},
		/** Closed: every lens mesh count 0 (render review C3). */
		close() {
			state.open = false;
			for (const m of meshes) m.geometry.instanceCount = 0;
			group.visible = false;
		},
		/** Deterministic picture: travel to `seconds` after opening. */
		seek(seconds = 0) {
			readSpot();
			state.G = (WALL_SHEAR_RATE * state.ratio * Math.max(0, seconds)) / LENS_K;
			state.eddyAngle = state.eddy ? ((2 * Math.PI) / LENS.eddy.seconds) * seconds : 0;
			uniforms.flowG.value = state.G;
			uniforms.flowModel2.value.y = state.eddyAngle;
		},
		update(delta) {
			if (!state.open || !(delta > 0)) return;
			const dt = delta > MAX_STEP_SECONDS ? MAX_STEP_SECONDS : delta;
			readSpot();
			if (!state.calm && model.state.running && !model.state.calm) {
				// Displayed: drawn speed = healthy lens speed x ratio.
				state.G += (WALL_SHEAR_RATE * state.ratio * dt) / LENS_K;
				if (state.eddy) state.eddyAngle += ((2 * Math.PI) / LENS.eddy.seconds) * dt * Math.min(1, state.q);
			}
			uniforms.flowG.value = state.G;
			uniforms.flowModel2.value.y = state.eddyAngle;
		},
		setCalm(on) {
			state.calm = !!on;
		},
		/** Strip values while the lens is open (Simplification 41). */
		labels: {
			magnification: LENS_MAGNIFICATION,
			magnificationLabel: twoFigures(LENS_MAGNIFICATION),
			get K() {
				return state.K;
			},
			get Klabel() {
				return twoFigures(state.K);
			},
			N: thin.N,
			Nlabel: twoFigures(thin.N),
			trueRedInLens: thin.trueRed,
			drawnRedInView: thin.shown,
			scaleBarUm: LENS.scaleBarUm,
			scaleBarM: LENS.scaleBarUm * 1e-6 * LENS_MAGNIFICATION,
			/** NOTE.note.3 (model tubes) while the back-eddy is shown. */
			get eddyShown() {
				return state.open && state.eddy;
			},
			get key() {
				return state.labelKey;
			},
		},
		/** The lens's flow sound (SOUND_LIST I.3 / I.6, F-165 FN-U-S1):
		 *  `speed` follows the drawn speed (1..2; below 1 in a slow spot),
		 *  `swirl` 0 everywhere; `flow` = the model's q. Anchor: the
		 *  station point in the model frame. */
		getSound(out = {}) {
			out.flow = state.q;
			out.speed = Math.max(0.5, Math.min(LENS.speedRatioMax, state.ratio));
			out.swirl = 0;
			if (state.station) {
				model.stationPoint(state.station, pt);
				out.x = pt.x;
				out.y = pt.y;
				out.z = pt.z;
			}
			return out;
		},
		dispose() {
			group.removeFromParent();
			for (const o of owned) o.dispose();
		},
	};
}

/** CPU twin of the chunk in mode 2 (audits): centre of instance i. */
export function lensCellAt(lens, group, i, out) {
	const U = lens.uniforms;
	const ld = group.laneData;
	const sd = group.slotData;
	const rc = rcOf(group.kind, 0);
	let d = ld[4 * i];
	const y = ld[4 * i + 1];
	const R = U.flowModel.value.y;
	const cl = Math.sqrt(Math.max(R * R - y * y, 0));
	let x;
	if (sd[4 * i + 3] < 0 && U.flowModel2.value.x > 0.5) {
		const th = ld[4 * i + 2] - U.flowModel2.value.y;
		x = sd[4 * i + 2] + U.flowModel2.value.z * Math.cos(th);
		d += U.flowModel2.value.w * Math.sin(th);
	} else {
		const L = sd[4 * i + 1];
		const t = ld[4 * i + 2] + (d - U.flowModel3.value.x) * U.flowG.value;
		const m = Math.floor(t / L);
		x = t - m * L - 0.5 * L;
	}
	out.pos[0] = x;
	out.pos[1] = y;
	out.pos[2] = d - U.flowModel.value.z;
	out.d = d;
	out.rc = rc;
	out.scale = Math.min(1, Math.max(0, (R - Math.hypot(x, y)) / rc));
	out.cl = cl;
	return out;
}
