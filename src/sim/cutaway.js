/**
 * @file The blood in the cutaway LAD model of the room (owner:
 * hemodynamics-sim-engineer; T-007 Wave B1; U-3, U-5; F-185, F-186,
 * F-190, F-191, F-123; S1 C.7; ART_BIBLE K.2; render review C3).
 *
 * Kinematic, not CFD. The lumen radius along the model comes from the
 * burden profile (age-u01.js) with the clot, the healed step and the
 * stent; the flow keeps its volume (S1 C.7 continuity): every cell rides
 * a fixed lane (rho, psi) of the open half and its volume coordinate chi
 * advances at the lane's healthy speed, so cells speed up through the
 * narrowing and slow and spread after it. NO back-eddy on the model
 * (D-020 (2): the lens only). Beyond a full block q = 0 and every cell
 * stands (S1 C.7, F-186). The cells are the existing cell programs moved
 * by the shared flow chunk in mode 1 (no new program); the enlargement N
 * is computed (F-185 (a)).
 *
 *   const model = createCutawayFlow({ seed, k, ruffle });
 *   cutawayModelNode.add(model.group);   // the model frame (MODEL_FRAME)
 *   model.seek('today');                  // any state, deterministic
 *   per frame: model.update(delta);
 *   model.setState({ stent: 0.5 }, { live: true })   // Scene 4, in place
 *   model.flowReturn();  model.setTrueBlood(on);  model.setCalm(on)
 *   model.labels (N, K, M ...), model.getSound(out), model.profile (art)
 *   const frag = model.fragment;  frag.start(); frag.state.pos / quat
 *
 * Model frame (MODEL_FRAME): x along the vessel = flow direction, 0 at
 * the middle of the cut face, y up, z towards the student; lumen axis in
 * the cut plane z = 0; the top of the lumen fixed at y = +R0, the plaque
 * on the lower band. Nothing here allocates per frame.
 */
import * as THREE from 'three';

import {
	DEFAULT_SEED,
	K_DEFAULT,
	MAX_STEP_SECONDS,
	MODEL_COUNTS,
	MODEL_DRAWN_RED_M,
	MODEL_ELEVATION_DEG,
	MODEL_END_FADE,
	MODEL_END_FADE_FLOOR,
	MODEL_ENLARGEMENT,
	MODEL_FRAME,
	MODEL_K,
	MODEL_LESION,
	MODEL_LUMEN_R,
	MODEL_MAGNIFICATION,
	MODEL_MAX_DEG_S,
	MODEL_MEAN_SPEED,
	MODEL_M_PER_MM,
	MODEL_PLAQUE_X0,
	MODEL_ROOM_MIN,
	MODEL_STATIONS,
	MODEL_TABLE_SIZE,
	MODEL_VIEW_DISTANCE,
	RED_DIAMETER_UM,
	RED_PER_PLATELET,
	RED_PER_WHITE,
	SEED_MASK,
	SWEEP_RADIUS,
	TREATMENT,
	WHITE_TYPES,
} from './params.js';
import { KIND, twoFigures } from './lanes.js';
import {
	LEUKO_SIZE,
	createLeukoGeometry,
	createLeukoRuffleTexture,
	createPlateletGeometry,
} from '../bio/small-cells.js';
import { ageLabelsU01, burdenAlongU01, sectionU01 } from './age-u01.js';
import {
	applyFlowMotion,
	buildFlowGeometry,
	createFlowMesh,
	createFlowUniformSet,
} from './population.js';
import { cellIdentity, createRng } from './hash.js';
import { createCellMaterial } from '../bio/cell-material.js';
import { createRbcGeometry } from '../bio/rbc-geometry.js';
import { smooth01 } from './flow.js';

const NT = MODEL_TABLE_SIZE;
const X0 = MODEL_FRAME.xStart;
const X1 = MODEL_FRAME.xEnd;
/** Ends of the model's flow (the tables run x0..x1 in NT steps): the
 *  whole model (U01), or a shorter piece (route V: SECTION_PIECE of
 *  src/bio/cutaway.js, D-051) given as `ends` to createCutawayFlow. */
function flowFrame(ends) {
	const x0 = ends ? ends[0] : X0;
	const x1 = ends ? ends[1] : X1;
	return Object.freeze({ x0, x1, dx: (x1 - x0) / (NT - 1) });
}
const FRAME_FULL = flowFrame(null);
const R0 = MODEL_LUMEN_R;
/** The balloon's segment, model x (the chunk's flowModel3.z / .w). */
const BALLOON_X0 = MODEL_PLAQUE_X0;
const BALLOON_X1 = MODEL_PLAQUE_X0 + MODEL_FRAME.plaqueMm * MODEL_M_PER_MM;
/** Size factor of the cells against the default geometry (Scene 1 size:
 *  red cell 7.8 um x 20,000 = 0.156 m). */
const DEFAULT_RED_M = RED_DIAMETER_UM.mode * 1e-6 * 20000;
export const MODEL_SIZE_FACTOR = MODEL_DRAWN_RED_M / DEFAULT_RED_M;
/** Sweep radius of a drawn red cell on the model (the largest kind laid
 *  on the shared volume coordinate; the white lane is counted 0/1). */
const RC_RED = SWEEP_RADIUS.red * MODEL_SIZE_FACTOR;
const DEG = Math.PI / 180;

/** Plaque coordinate xi (mm from the upstream shoulder) of a model x. */
export function xiOfX(x) {
	return (x - MODEL_PLAQUE_X0) / MODEL_M_PER_MM;
}
/** Model x of a plaque coordinate xi (mm). */
export function xOfXi(xi) {
	return MODEL_PLAQUE_X0 + xi * MODEL_M_PER_MM;
}

/** The clot along the plaque, 0..1 (pale head at the crack, red part
 *  downstream over the throat; ART_BIBLE K.2.5 states 8-10; authored). */
export function clotShape(xi) {
	const L = MODEL_LESION;
	if (xi <= L.clotXi0 || xi >= L.clotXi1) return 0;
	if (xi < L.clotCoreXi[0]) return smooth01((xi - L.clotXi0) / (L.clotCoreXi[0] - L.clotXi0));
	if (xi > L.clotCoreXi[1]) return smooth01((L.clotXi1 - xi) / (L.clotXi1 - L.clotCoreXi[1]));
	return 1;
}

/** Share of the stent over xi (0 outside, 1 inside, 0.5 mm feather). */
function stentShape(xi) {
	const [a, b] = MODEL_LESION.stentXi;
	return smooth01((xi - a) / 0.5 + 0.5) * smooth01((b - xi) / 0.5 + 0.5);
}

/** Flow under S1 C.7 for a diameter narrowing sg (F-065 plateau to 80 %,
 *  authored fall to 0 at closure, M-08). */
export function flowOfNarrowing(sg) {
	if (sg <= 0.8) return 1;
	return 1 - smooth01((sg - 0.8) / 0.2);
}

const secTmp = {};
/** Clot parameters of the art's section passed through (V3.1 live clot). */
const ART_CLOT_KEYS = ['crack', 'pale', 'red', 'block'];
/** Share of the art's stent opening that the FULL balloon presses open
 *  (design; the art's STATES.balloon stentOpen 0.85, src/bio/cutaway.js;
 *  F-123). The pressed channel stays at least this open once the balloon
 *  has opened it: balloon -> stent never narrows again (T-009). */
export const BALLOON_PRESS = 0.85;

/** The age dial's lapse for the strip (computed once; F-153). */
const AGE_LAPSE = (() => {
	const a = ageLabelsU01();
	const runs = [];
	for (let i = 0; i < a.runSeconds.length; i++) runs.push(Object.freeze({ years: a.marks[i + 1] - a.marks[i], seconds: a.runSeconds[i] }));
	return Object.freeze({
		runs: Object.freeze(runs),
		monthsPerSecond: a.monthsPerSecond,
		secondsPerYear: 12 / a.monthsPerSecond,
		yearsPerSecond: a.monthsPerSecond / 12,
		speedUp: a.ageFactor,
	});
})();

/**
 * The geometry of one model state into `out` (tables of MODEL_TABLE_SIZE
 * entries over x = X0..X1): lumen radius / R0, inner elastic sheet / R0,
 * burden, the volume coordinate chi (metres of healthy lumen length).
 * st: { age, heal, clot, stent, balloon } (balloon = radius / R0 opened).
 */
export function buildModelGeometry(st, out, art = null, rc = RC_RED, F = FRAME_FULL) {
	if (art && art.section) return buildFromArtSection(st, out, art, rc, F);
	if (!out.tabR) {
		out.tabR = new Float32Array(NT);
		out.tabIel = new Float32Array(NT);
		out.tabBurden = new Float32Array(NT);
		out.tabPh = new Float32Array(NT);
	}
	let minR = 1;
	for (let k = 0; k < NT; k++) {
		const xi = xiOfX(F.x0 + k * F.dx);
		const b = burdenAlongU01(xi, st.age, st.heal);
		sectionU01(b, secTmp);
		let r = secTmp.lumenR;
		if (st.clot > 0) r *= 1 - st.clot * clotShape(xi);
		if (st.balloon > 0 && xi >= 0 && xi <= MODEL_FRAME.plaqueMm) r = Math.max(r, st.balloon);
		if (st.stent > 0) r += (1 - r) * st.stent * stentShape(xi);
		r = Math.max(r, 0);
		out.tabR[k] = r;
		out.tabIel[k] = secTmp.ielR;
		out.tabBurden[k] = b;
		if (r < minR) minR = r;
	}
	out.minR = minR;
	out.narrowing = 1 - minR;
	out.qGeom = flowOfNarrowing(out.narrowing);
	return volumeWithRoom(out, st, rc, F);
}

/** Smallest centre distance from the lumen's centre line a drawn cell of
 *  sweep radius rc may have at x (the chunk's rules: the wall's own rc,
 *  the wire on the axis near and behind its tip, the balloon's radius). */
function innerLimit(x, st, rc) {
	let r = rc;
	if (st.wire !== null && st.wire !== undefined) {
		const wireR = (TREATMENT.wireDiameterMm * MODEL_M_PER_MM) / 2;
		const w = 1 - smooth01((x - st.wire) / (2 * rc) + 0.5);
		r = Math.max(r, rc + wireR * w);
	}
	if (st.balloon > 0 && x >= BALLOON_X0 && x <= BALLOON_X1) r = Math.max(r, st.balloon * R0 + rc);
	return r;
}

const ROOM_SAMPLES = 9;

/**
 * The volume coordinate chi over the tables (QA m-2; render C3). While
 * blood flows: the lumen area, except where a red cell has no room to be
 * drawn at MODEL_ROOM_MIN of its size anywhere within one table step (the
 * narrowest part of a near-closing clot): there the area counts 0, so the
 * flowing cells pass it at once and none is drawn at zero size (those
 * spots are a few millimetres of a tiny channel: the density elsewhere
 * does not change visibly). The flow's continuity is unchanged wherever
 * cells can be (S1 C.7). While the flow stands (a full block, the wire in
 * it, the balloon, the held stent): the plain lumen volume, so the drawn
 * density stays that of the open channel; the cells left without room
 * (inside the balloon, in the block) stand at size 0 and are counted out
 * of the mesh (syncDrawn). out.roomless = table entries without room.
 */
function volumeWithRoom(out, st, rc, F) {
	const X0 = F.x0;
	const X1 = F.x1;
	const DX = F.dx;
	const need = MODEL_ROOM_MIN * rc;
	const standing = st.hold > 0 || st.balloon > 0 || !(out.qGeom > 0);
	let ph = 0;
	let prev = 0;
	let roomless = 0;
	for (let k = 0; k < NT; k++) {
		const xk = X0 + k * DX;
		let ok = true;
		for (let j = 0; j < ROOM_SAMPLES + 2 && ok; j++) {
			let x;
			if (j < ROOM_SAMPLES) x = xk - DX + (2 * DX * j) / (ROOM_SAMPLES - 1);
			else {
				// The balloon's ends (steps) when they fall inside the window.
				x = j === ROOM_SAMPLES ? BALLOON_X0 : BALLOON_X1;
				if (x < xk - DX || x > xk + DX) continue;
			}
			if (x < X0 || x > X1) continue;
			const RL = R0 * tabAt(out.tabR, (x - X0) / DX);
			if (RL - innerLimit(x, st, rc) < need) ok = false;
		}
		const r = out.tabR[k];
		const a = ok || standing ? r * r : 0;
		if (!ok) roomless++;
		if (k > 0) ph += 0.5 * (a + prev) * DX;
		out.tabPh[k] = ph;
		prev = a;
	}
	if (!(ph > 1e-9)) {
		// No room anywhere (never in a named state): the plain volume.
		ph = 0;
		for (let k = 0; k < NT; k++) {
			const a = out.tabR[k] * out.tabR[k];
			if (k > 0) ph += 0.5 * (a + prev) * DX;
			out.tabPh[k] = ph;
			prev = a;
		}
	}
	out.phTotal = ph;
	out.roomless = roomless;
	out.roomApplied = !standing && roomless > 0;
	return out;
}

/**
 * Sim state -> the art's model parameters (src/bio/cutaway.js STATES; the
 * names of MODEL_STATES map one to one). Live values: age, stent, balloon.
 */
export const ART_STATE_NAMES = Object.freeze({
	age15: 'healthy15',
	age25: 'mark25',
	age35: 'mark35',
	age45: 'mark45',
	age55: 'mark55',
	today: 'today',
	crack: 'crack',
	paleClot: 'paleClot',
	redClot: 'redClot',
	blocked: 'blocked',
	fragment: 'fragment',
	healed: 'healed',
	wire: 'wire',
	balloon: 'balloon',
	stent: 'stent',
	restored: 'restored',
	build: 'build',
});

const artTmp = {};

/** Geometry from the art's section (the lumen the student SEES): the open
 *  channel between the clot top and the lumen top, as a circle hanging
 *  from the fixed top (S1 F.2 convention, the art's too); q from its
 *  narrowest point (S1 C.7). Same tables as buildModelGeometry. */
function buildFromArtSection(st, out, art, rc, F) {
	const X0 = F.x0;
	const DX = F.dx;
	if (!out.tabR) {
		out.tabR = new Float32Array(NT);
		out.tabIel = new Float32Array(NT);
		out.tabBurden = new Float32Array(NT);
		out.tabPh = new Float32Array(NT);
	}
	const p = art.params;
	let minR = 1;
	for (let k = 0; k < NT; k++) {
		art.section(X0 + k * DX, p, artTmp);
		const open = Math.max(0, artTmp.lumenTop - artTmp.clotTop);
		const r = open / 2 / R0;
		out.tabR[k] = r;
		out.tabIel[k] = artTmp.R / R0;
		out.tabBurden[k] = artTmp.R > 0 ? 1 - (artTmp.r * artTmp.r) / (artTmp.R * artTmp.R) : 0;
		if (r < minR) minR = r;
	}
	out.minR = minR;
	out.narrowing = 1 - minR;
	out.qGeom = flowOfNarrowing(out.narrowing);
	return volumeWithRoom(out, st, rc, F);
}

/* CPU twins of the chunk's table reads (same formulas). */
function tabGet(t, i) {
	return t[i];
}
export function tabAt(t, u) {
	const uu = u < 0 ? 0 : u > NT - 1 ? NT - 1 : u;
	const i = Math.floor(uu);
	const j = Math.min(i + 1, NT - 1);
	const a = tabGet(t, i);
	return a + (tabGet(t, j) - a) * (uu - i);
}
export function tabInv(t, ph) {
	let lo = 0;
	let hi = NT - 1;
	for (let k = 0; k < 6; k++) {
		const mid = (lo + hi) >> 1;
		if (tabGet(t, mid) <= ph) lo = mid;
		else hi = mid;
	}
	const a = tabGet(t, lo);
	const b = tabGet(t, hi);
	const f = b - a > 1e-7 ? Math.min(1, Math.max(0, (ph - a) / (b - a))) : 0.5;
	return lo + f;
}

/**
 * Named states of ART_BIBLE K.2.5 (every one seekable): age = the age
 * dial (U01 schedule), heal = the healed step (F-191), clot = fill
 * (1 = blocked), stent / balloon opened 0..1, wire = tip x (model m) or
 * null, hold = flow held at 0 (balloon in place, until flowReturn).
 */
export const MODEL_STATES = Object.freeze({
	age15: { age: 15 },
	age25: { age: 25 },
	age35: { age: 35 },
	age45: { age: 45 },
	age55: { age: 55 },
	today: { age: 65 },
	crack: { age: 65, crack: 1 },
	paleClot: { age: 65, crack: 1, clot: 0.45 },
	redClot: { age: 65, crack: 1, clot: 0.8 },
	blocked: { age: 65, crack: 1, clot: 1 },
	fragment: { age: 65, crack: 1, clot: MODEL_LESION.partialFill },
	healed: { age: 65, heal: 1 },
	wire: { age: 65, crack: 1, clot: 1, wire: xOfXi(MODEL_FRAME.plaqueMm + 1) },
	balloon: { age: 65, crack: 1, clot: 1, wire: xOfXi(MODEL_FRAME.plaqueMm + 1), balloon: 1, hold: 1 },
	stent: { age: 65, crack: 1, clot: 1, stent: 1, hold: 1 },
	restored: { age: 65, crack: 1, clot: 1, stent: 1 },
	build: { age: 15, hidden: 1 },
});

const BLANK = Object.freeze({
	age: 65,
	heal: 0,
	crack: 0,
	clot: 0,
	stent: 0,
	balloon: 0,
	wire: null,
	hold: 0,
	hidden: 0,
	pressed: 0,
});

/** Swap the 4-float records i and j of a lane array (event time). */
function swap4(a, i, j) {
	for (let c = 0; c < 4; c++) {
		const t = a[4 * i + c];
		a[4 * i + c] = a[4 * j + c];
		a[4 * j + c] = t;
	}
}

/** Low-discrepancy point i of base b (radical inverse). */
function radical(i, b) {
	let f = 1;
	let r = 0;
	let n = i;
	while (n > 0) {
		f /= b;
		r += f * (n % b);
		n = Math.floor(n / b);
	}
	return r;
}

/** Lanes of the model (build time): red and platelets spread by area over
 *  the open half and evenly in chi (Halton 2-3-5 with a seeded shift); the
 *  one white lane with a longer period (F-015 average). */
export function buildModelLanes({ seed = DEFAULT_SEED, k = 1 } = {}) {
	const rng = createRng(((seed & SEED_MASK) ^ 0x5a17) >>> 0);
	// Phases are shares of the lane period (the volume of the geometry in
	// force, a uniform): every red cell and platelet is always in view.
	const P = 1;
	const red = Math.max(8, Math.round(k * MODEL_COUNTS.redVisible));
	const platelets = Math.max(1, Math.round(red / RED_PER_PLATELET));
	const shift = [rng(), rng(), rng()];
	const lanes = [];
	let id = 0;
	const push = (kind, i, n) => {
		const u1 = (radical(i + 1, 2) + shift[0]) % 1;
		const u2 = (radical(i + 1, 3) + shift[1]) % 1;
		const u3 = (i + shift[2]) / n;
		lanes.push({ kind, id: id++, rho: Math.sqrt(u1), psi: u2, phase: u3, period: P });
	};
	for (let i = 0; i < red; i++) push('red', i, red);
	// Platelets on their own sequence (offset so they do not repeat the
	// red cells' places).
	for (let i = 0; i < platelets; i++) {
		const u1 = (radical(i + 101, 2) + shift[1]) % 1;
		const u2 = (radical(i + 101, 3) + shift[2]) % 1;
		lanes.push({ kind: 'platelet', id: id++, rho: Math.sqrt(u1), psi: u2, phase: (i + 0.5) / platelets, period: P });
	}
	// One white lane: in view on average red / 714 of the time (F-015),
	// mid-channel (never on the wall: F-060), the commonest type (F-016);
	// its period is a multiple of the red one, and its mesh count is 0
	// while it is on its hidden return path (no zero-scale instance).
	const Pw = Math.max(1.05, RED_PER_WHITE / red);
	lanes.push({ kind: 'white', id: id++, rho: 0.45 + 0.2 * rng(), psi: 0.3 + 0.4 * rng(), phase: 0.5 / Pw, period: Pw, whiteType: 0 });
	// Shuffle chi phases of the red lanes (deterministic): stratified in
	// chi but not ordered by rho.
	const redLanes = lanes.filter((l) => l.kind === 'red');
	for (let i = redLanes.length - 1; i > 0; i--) {
		const j = Math.floor(rng() * (i + 1));
		const t = redLanes[i].phase;
		redLanes[i].phase = redLanes[j].phase;
		redLanes[j].phase = t;
	}
	return { lanes, P, red, platelets, whites: 1 };
}

function makeGroup(kind, name, lanes) {
	const n = lanes.length;
	const laneData = new Float32Array(4 * n);
	const slotData = new Float32Array(4 * n);
	const laneIndex = new Int32Array(n);
	for (let i = 0; i < n; i++) {
		const l = lanes[i];
		laneData[4 * i] = l.rho;
		laneData[4 * i + 1] = l.psi;
		laneData[4 * i + 2] = l.phase;
		laneData[4 * i + 3] = l.id;
		slotData[4 * i] = 0;
		slotData[4 * i + 1] = l.period;
		slotData[4 * i + 2] = 0;
		slotData[4 * i + 3] = 0;
		laneIndex[i] = l.id;
	}
	// drawn = instances in the mesh's count (the first `drawn` of the
	// arrays): all, except while the flow stands after a live change that
	// left cells without room (cutaway.js syncDrawn).
	return { kind, kindCode: KIND[kind], level: 'model', name, count: n, drawn: n, laneData, slotData, laneIndex };
}

/** Speed share of a lane (1 - rho_true^2, S1 C.1) and its healthy radius. */
function laneSpeed(rho, rc, out) {
	const Ra0 = Math.max(R0 - rc, rc);
	const rh = Math.sqrt(rc * rc + rho * rho * Math.max(Ra0 * Ra0 - rc * rc, 0));
	out.rh = rh;
	out.v = 1 - (rh / R0) * (rh / R0);
	return out;
}

function sizeOf(kind, type, f = 1) {
	if (kind === 'white') return f * MODEL_SIZE_FACTOR * (LEUKO_SIZE[WHITE_TYPES[type || 0].type] || 1);
	return f * MODEL_SIZE_FACTOR;
}

/** Sweep radius of a drawn kind on the model, m (f: the cells' factor of a
 *  scaled section, 1 / SECTION_SCALE: the same drawn size in the room). */
export function modelCellRadius(kind, type, f = 1) {
	return SWEEP_RADIUS[kind] * sizeOf(kind, type, f);
}

/** Round a factor UP to two significant figures (labels never claim a
 *  slower motion than drawn). */
export function upTwoFigures(n) {
	if (!(n > 0)) return 0;
	const p = Math.pow(10, Math.floor(Math.log10(n)) - 1);
	return Math.ceil(n / p - 1e-9) * p;
}

/**
 * @param {{ seed?: number, k?: number, ruffle?: THREE.Texture,
 *   state?: string, materials?: boolean }} [options]
 *   k = count scale of the tier (1 at P100); materials false = lanes and
 *   clocks only (audits, no GPU objects).
 */
export function createCutawayFlow(options = {}) {
	const seed = (options.seed === undefined ? DEFAULT_SEED : options.seed) & SEED_MASK;
	// V3.1 (F-185 round 8 (l)): the art scales the model's frame by
	// `scale` (SECTION_SCALE); the cells keep their drawn size in the room
	// (N from the one M), K and the speed limit act on room speeds.
	const scale = options.scale > 0 ? options.scale : 1;
	const cf = 1 / scale;
	// D-051: route V draws a shorter piece of the model (`ends`, model m):
	// the cells run and fade at ITS faces; U01 keeps the whole model.
	const F = flowFrame(Array.isArray(options.ends) ? options.ends : null);
	const X0 = F.x0;
	const X1 = F.x1;
	const DX = F.dx;
	const rcRed = RC_RED * cf;
	const mag = MODEL_MAGNIFICATION * scale;
	const built = buildModelLanes({ seed, k: options.k || 1 });
	const uniforms = createFlowUniformSet();
	uniforms.flowHull.value.z = 0;
	uniforms.flowUi.value.w = 0;
	uniforms.flowHead.value.w = 0;
	uniforms.flowHull2.value.w = 1;
	uniforms.flowDep.value.x = 0;
	uniforms.flowAssist.value.set(-1, 0);
	uniforms.flowLumen.value.set(R0, 2 * R0, 1, seed);
	uniforms.flowModel.value.set(1, 0, X0, DX);
	uniforms.flowModel2.value.set(R0, 0, 0, MODEL_END_FADE);
	uniforms.flowModel3.value.set(0, 0, 0, 0);
	uniforms.flowModel4.value.set(0, X1, 0, 0);

	const groups = [
		makeGroup('red', 'Model_Cell_Red', built.lanes.filter((l) => l.kind === 'red')),
		makeGroup('platelet', 'Model_Cell_Platelet', built.lanes.filter((l) => l.kind === 'platelet')),
		makeGroup('white', 'Model_Cell_White', built.lanes.filter((l) => l.kind === 'white')),
	];
	const group = new THREE.Group();
	group.name = 'Model_Cutaway_Flow';
	group.userData.exaggeration = 'enlarged'; // NOTE.note.30 / .35 must stand
	const meshes = [];
	const owned = [];
	if (options.materials !== false) {
		let ruffle = options.ruffle;
		if (!ruffle) {
			ruffle = createLeukoRuffleTexture();
			owned.push(ruffle);
		}
		for (const g of groups) {
			const kind = g.kind === 'red' ? 'rbc' : g.kind === 'white' ? 'leuko' : 'platelet';
			const lod = g.kind === 'red' ? 'low' : 'detailed';
			// The art's materials when given (createCutawayCellMaterials of
			// src/bio/cutaway.js); else the same: the programs of Scene 1
			// (same defines and key), near fade inert by its range, depth
			// reddening off (a room, not blood).
			const given = options.cellMaterials && options.cellMaterials[kind === 'rbc' ? 'rbc' : kind];
			const material = given || createCellMaterial({ kind, lod, nearFade: true, nearFadeRange: [-1, -2], redden: [0, 1, 0], ruffle });
			applyFlowMotion(material, { kind: g.kind, size: sizeOf(g.kind, 0, cf), uniforms });
			const base =
				g.kind === 'red'
					? createRbcGeometry('low')
					: g.kind === 'platelet'
						? createPlateletGeometry('detailed')
						: createLeukoGeometry('detailed');
			const geometry = buildFlowGeometry(base, g);
			const mesh = createFlowMesh(geometry, material, g);
			mesh.renderOrder = g.kind === 'red' ? 40 : 30;
			group.add(mesh);
			meshes.push(mesh);
			owned.push(geometry, base);
			if (!given) owned.push(material);
		}
	}

	// Geometry: current (B) and anchor (A) and the scratch for a change.
	// Geometry source: the sim's U01 profile, or the art's section when the
	// lesson passes it (`art: { section: cutawaySection, states: STATES }`
	// of src/bio/cutaway.js): then the cells follow the drawn lumen exactly.
	const artCfg =
		options.art && typeof options.art.section === 'function'
			? { section: options.art.section, states: options.art.states || {}, params: {} }
			: null;
	let geoB = buildModelGeometry(BLANK, {}, null, rcRed, F);
	let geoA = buildModelGeometry(BLANK, {}, null, rcRed, F);
	let geoN = buildModelGeometry(BLANK, {}, null, rcRed, F);
	let dirty = false;
	const params = Object.assign({}, BLANK);
	const state = {
		name: 'today',
		G: 0,
		Gref: 0,
		anchored: false,
		/** Layouts that moved visible cells (a live change after the flow
		 *  had run on an anchor); 0 on every route the API note gives. */
		jumps: 0,
		/** The white cell is in the model now (its mesh count is 1). */
		whiteInView: false,
		q: 1,
		qGeom: 1,
		hold: 0,
		holdRamp: 1,
		returnT: -1,
		K: MODEL_K,
		running: true,
		calm: false,
		trueBlood: false,
		flowHidden: false,
		/** An age run plays (setAgeRun): the strip shows the time-lapse. */
		ageRun: false,
		lapse: false,
		/** Strip time key: 'slowMotion' (blood steady at K), 'still' (q 0),
		 *  'ageLapse' (an age run plays: decades in seconds, F-153),
		 *  'flowHidden' (blood hidden otherwise), 'fragmentLapse' (S3-12
		 *  fragment run: still slow motion, at the lapse K). */
		labelKey: 'slowMotion',
		/** Clock override of the V3.1 story (section-v31.js): null, or
		 *  'clotLapse' (a clot hold: «{R}× хурдан», cells hidden) or
		 *  'modelAnimation' (the tear: «Загвар», no clock). R = its factor. */
		clock: null,
		R: 0,
		minR: 1,
		narrowing: 0,
	};

	function upload() {
		uniforms.flowTabA.value.set(geoA.tabPh);
		uniforms.flowTabB.value.set(geoB.tabPh);
		uniforms.flowTabR.value.set(geoB.tabR);
		uniforms.flowModel.value.y = state.Gref;
		uniforms.flowModel2.value.y = geoA.phTotal;
		uniforms.flowModel2.value.z = geoB.phTotal;
		const w = params.wire;
		uniforms.flowModel3.value.x = w === null || w === undefined ? -10 : w;
		uniforms.flowModel3.value.y = w === null || w === undefined ? 0 : (TREATMENT.wireDiameterMm * MODEL_M_PER_MM) / 2;
		uniforms.flowModel3.value.z = xOfXi(0);
		uniforms.flowModel3.value.w = xOfXi(MODEL_FRAME.plaqueMm);
		uniforms.flowModel4.value.x = params.balloon > 0 ? params.balloon * R0 : 0;
	}

	/** K of a state: K_M, raised so the fastest drawn cell stays under
	 *  MODEL_MAX_DEG_S (UI-19 (b)); two figures, rounded up. */
	function stateK(q, minR) {
		const vmax = (2 * MODEL_MEAN_SPEED * q * scale) / Math.max(minR * minR, 1e-6);
		const need = vmax / (MODEL_VIEW_DISTANCE * MODEL_MAX_DEG_S * DEG);
		const base = MODEL_K * scale;
		return need > base ? upTwoFigures(need) : base;
	}

	function cellsHidden() {
		return state.trueBlood || state.flowHidden || !!params.hidden;
	}

	function applyVisibility() {
		const hidden = cellsHidden();
		for (const m of meshes) m.visible = !hidden;
	}

	function refreshFlow() {
		state.qGeom = geoB.qGeom;
		state.minR = geoB.minR;
		state.narrowing = geoB.narrowing;
		state.hold = params.hold ? 1 : 0;
		const held = state.hold ? 0 : state.holdRamp;
		state.q = (params.balloon > 0 ? 0 : state.qGeom) * held;
		// K follows the state, not the ramp (the label does not flicker).
		state.K = stateK(state.qGeom, state.minR);
		state.labelKey = state.clock
			? state.clock
			: state.lapse
			? 'fragmentLapse'
			: state.ageRun
				? 'ageLapse'
				: state.flowHidden
					? 'flowHidden'
					: state.q > 1e-4
						? 'slowMotion'
						: 'still';
	}

	/** Re-lay the cells for the current geometry (they may move): only
	 *  under a fade, while hidden, or at a seek. */
	function relayout() {
		const t = geoA;
		geoA = geoN;
		geoN = t;
		// A := B (copy the tables).
		geoA.tabPh.set(geoB.tabPh);
		geoA.tabR.set(geoB.tabR);
		geoA.phTotal = geoB.phTotal;
		state.Gref = state.G;
		state.anchored = false;
		upload();
	}

	/**
	 * Change the state. `live` = the cells are in view and must not jump:
	 * the first change anchors the cells where they are (exact while the
	 * flow stands: Scene 4 block -> balloon -> stent -> flowReturn); any
	 * other live change after the flow has run re-lays them (counted in
	 * state.jumps). Not live: re-laid (under a fade, seeks, hidden runs).
	 */
	function setState(patch, { live = false } = {}) {
		Object.assign(params, patch);
		// The widest the balloon has opened since the last seek: the channel
		// it pressed stays open through its deflation and the stent's hold.
		if (params.balloon > params.pressed) params.pressed = params.balloon;
		if (artCfg) {
			const a = artCfg.params;
			if (patch.age !== undefined) a.age = patch.age;
			if (patch.heal !== undefined) a.heal = patch.heal;
			for (const k of ART_CLOT_KEYS) if (patch[k] !== undefined) a[k] = patch[k];
			if (patch.stent !== undefined || patch.balloon !== undefined) {
				// Monotone balloon -> stent (T-009): never narrower than pressed.
				a.stentOpen = Math.max(params.stent > 0 ? params.stent : 0, BALLOON_PRESS * params.pressed);
				a.struts = params.stent > 0 ? 1 : 0;
			}
		}
		if (patch.hold === 0 || patch.hold === false) state.holdRamp = 1;
		// Hidden blood (age and clot holds): the geometry waits for the
		// moment the cells are shown again (rebuild), no per-frame cost.
		if (!live && cellsHidden()) {
			dirty = true;
			return;
		}
		buildModelGeometry(params, geoN, artCfg, rcRed, F);
		const changed = geoN.phTotal !== geoB.phTotal || geoN.minR !== geoB.minR || tablesDiffer(geoN, geoB);
		if (changed) {
			if (!live || cellsHidden()) {
				swapB();
				relayout();
			} else if (!state.anchored) {
				// A := old B, B := new, Gref := G.
				const t = geoA;
				geoA = geoB;
				geoB = geoN;
				geoN = t;
				state.Gref = state.G;
				state.anchored = true;
				upload();
			} else if (state.G === state.Gref) {
				swapB();
				upload();
			} else {
				state.jumps++;
				swapB();
				relayout();
			}
		} else upload();
		refreshFlow();
		applyVisibility();
		if (api) syncDrawn();
	}

	/** Shown again after hidden changes: the geometry now, cells re-laid. */
	function rebuild() {
		if (!dirty) return;
		dirty = false;
		buildModelGeometry(params, geoN, artCfg, rcRed, F);
		swapB();
		relayout();
		refreshFlow();
	}

	function swapB() {
		const t = geoB;
		geoB = geoN;
		geoN = t;
	}

	function tablesDiffer(a, b) {
		for (let i = 0; i < NT; i++) if (a.tabR[i] !== b.tabR[i]) return true;
		return false;
	}

	/** Seek a named state (MODEL_STATES) or a parameter object; t = seconds
	 *  of shown model time since the layout (deterministic for shots and
	 *  audits: the same name, t and seed give the same picture). */
	function seek(name, { t = 0, age } = {}) {
		const preset = typeof name === 'string' ? MODEL_STATES[name] : name;
		if (!preset) throw new Error(`cutaway.seek: unknown state "${name}"`);
		Object.assign(params, BLANK, preset);
		params.pressed = params.balloon > 0 ? params.balloon : 0;
		if (age !== undefined) params.age = age;
		if (artCfg) {
			const artName = typeof name === 'string' ? ART_STATE_NAMES[name] : null;
			for (const key of Object.keys(artCfg.params)) delete artCfg.params[key];
			Object.assign(artCfg.params, (artName && artCfg.states[artName]) || preset.art || { age: params.age });
			if (age !== undefined) artCfg.params.age = age;
		}
		state.name = typeof name === 'string' ? name : 'custom';
		state.holdRamp = 1;
		state.returnT = -1;
		state.lapse = false;
		dirty = false;
		buildModelGeometry(params, geoN, artCfg, rcRed, F);
		swapB();
		state.G = 0;
		relayout();
		refreshFlow();
		state.G = (2 * MODEL_MEAN_SPEED * state.q * Math.max(0, t)) / state.K;
		state.Gref = state.G;
		uniforms.flowModel.value.y = state.G;
		uniforms.flowG.value = state.G;
		fragment.reset();
		applyVisibility();
		if (api) {
			updateWhiteCount();
			syncDrawn();
		}
		return state;
	}

	/** Per frame: advance the travel (no allocation). */
	function update(delta) {
		if (!(delta > 0)) return state.G;
		const dt = delta > MAX_STEP_SECONDS ? MAX_STEP_SECONDS : delta;
		if (!state.calm && state.running) {
			if (state.returnT >= 0) {
				state.returnT += dt;
				state.holdRamp = smooth01(state.returnT / MODEL_LESION.flowReturnSeconds);
				if (state.returnT >= MODEL_LESION.flowReturnSeconds) state.returnT = -1;
				refreshFlow();
			}
			const K = state.lapse ? fragment.state.lapseK : state.K;
			state.G += (2 * MODEL_MEAN_SPEED * state.q * dt) / K;
			fragment.step(dt, K);
		}
		uniforms.flowG.value = state.G;
		updateWhiteCount();
		if (state.q > 0 && (groups[0].drawn !== groups[0].count || groups[1].drawn !== groups[1].count)) syncDrawn();
		return state.G;
	}

	// The white lane's mesh holds 1 instance only while it is in the model
	// (render C3 / PERF_BUDGET condition (2): no zero-scale instance in
	// `count`). One CPU twin call per frame, no allocation.
	const whiteRec = createModelCellRecord();
	const drawnRec = createModelCellRecord();
	const meshOf = groups.map((g) => meshes.find((m) => m.name === g.name) || null);
	/**
	 * Red cells and platelets inside `count` are all drawn (QA m-2, render
	 * C3). While the flow stands (q 0) after a live change (Scene 4 on the
	 * model: the wire, the balloon filling its segment), a cell left with
	 * no room keeps its place at size 0: it is swapped behind the count
	 * (event time, one small buffer upload); every instance is counted
	 * again as soon as the flow moves or a seek / re-lay happens.
	 */
	function syncDrawn() {
		const still = state.q === 0 && !cellsHidden();
		for (let gi = 0; gi < 2; gi++) {
			const g = groups[gi];
			let k = g.count;
			let swapped = false;
			if (still) {
				k = 0;
				for (let i = 0; i < g.count; i++) {
					if (modelCellAt(api, g, i, drawnRec).scale > 1e-3) {
						if (i !== k) {
							swap4(g.laneData, i, k);
							swap4(g.slotData, i, k);
							const t = g.laneIndex[i];
							g.laneIndex[i] = g.laneIndex[k];
							g.laneIndex[k] = t;
							swapped = true;
						}
						k++;
					}
				}
			}
			g.drawn = k;
			const m = meshOf[gi];
			if (m) {
				m.geometry.instanceCount = k;
				if (swapped) {
					m.geometry.attributes.flowLane.needsUpdate = true;
					m.geometry.attributes.flowSlot.needsUpdate = true;
				}
			}
		}
	}
	function updateWhiteCount() {
		const g = groups[2];
		if (!g || !g.count) return;
		const shown = modelCellAt(api, g, 0, whiteRec).scale > 0;
		state.whiteInView = shown;
		if (whiteMesh) whiteMesh.geometry.instanceCount = shown ? 1 : 0;
	}

	/* ---------------- the fragment of S3-12 (F-190) ---------------- */
	const fragLaneTmp = {};
	const fragment = {
		state: {
			/** 'idle' | 'breaking' | 'carried' | 'gone' */
			phase: 'idle',
			t: 0,
			chi: 0,
			chi0: 0,
			s: 0,
			pos: new Float64Array(3),
			quat: new Float64Array([0, 0, 0, 1]),
			scale: 0,
			radius: MODEL_LESION.fragmentDrawnM / 2,
			lapseK: MODEL_K,
			realSeconds: 0,
			lapse: false,
		},
		/** Seconds the trip takes at the model's own K (the state now). */
		tripSeconds(K) {
			const st = fragment.state;
			laneSpeed(MODEL_LESION.fragmentLane.rho, st.radius, fragLaneTmp);
			const chi0 = tabAt(geoB.tabPh, (xOfXi(MODEL_LESION.clotXi1) - X0) / DX);
			const dist = Math.max(0, geoB.phTotal - chi0);
			const speed = (2 * MODEL_MEAN_SPEED * Math.max(state.q, 1e-6) * fragLaneTmp.v) / (K || state.K);
			return dist / speed + MODEL_LESION.fragmentBreakSeconds;
		},
		/**
		 * Start: from a PARTIAL clot only (never from a full block, F-190
		 * round 2; nothing flows beyond a block, F-186). `lapse` true (or
		 * 'auto' when the trip at K would exceed fragmentMaxRealSeconds):
		 * the trip takes `seconds`, the model blood is hidden meanwhile and
		 * the strip key is 'fragmentLapse' with fragment.state.lapseK.
		 * Returns false if the state allows no fragment.
		 */
		start({ lapse = 'auto', seconds = MODEL_LESION.fragmentLapseSeconds } = {}) {
			const st = fragment.state;
			if (params.clot <= 0 || params.clot >= 1 || state.q < 0.05) return false;
			st.realSeconds = fragment.tripSeconds(state.K);
			const useLapse = lapse === true || (lapse === 'auto' && st.realSeconds > MODEL_LESION.fragmentMaxRealSeconds);
			st.lapse = useLapse;
			st.lapseK = useLapse
				? Math.max(1, (state.K * (seconds - MODEL_LESION.fragmentBreakSeconds)) / Math.max(st.realSeconds - MODEL_LESION.fragmentBreakSeconds, 1e-3))
				: state.K;
			state.lapse = useLapse;
			if (useLapse) state.flowHidden = true;
			st.phase = 'breaking';
			st.t = 0;
			st.chi0 = tabAt(geoB.tabPh, (xOfXi(MODEL_LESION.clotXi1) - X0) / DX);
			st.chi = st.chi0;
			place(st.chi, 0);
			refreshFlow();
			applyVisibility();
			return true;
		},
		/** Back to 'idle' (no fragment drawn). */
		reset() {
			const st = fragment.state;
			const wasLapse = st.lapse;
			st.phase = 'idle';
			st.t = 0;
			st.scale = 0;
			st.lapse = false;
			if (wasLapse || state.lapse) {
				state.lapse = false;
				state.flowHidden = false;
				refreshFlow();
				applyVisibility();
			}
		},
		/** Deterministic: the state `seconds` after start(). */
		seek(seconds) {
			fragment.reset();
			if (!fragment.start()) return false;
			const K = state.lapse ? fragment.state.lapseK : state.K;
			for (let t = 0; t < seconds; t += 1 / 90) fragment.step(Math.min(1 / 90, seconds - t), K);
			return true;
		},
		step(dt, K) {
			const st = fragment.state;
			if (st.phase === 'idle' || st.phase === 'gone') return;
			st.t += dt;
			if (st.phase === 'breaking') {
				// Comes loose at the clot's downstream end: it grows out of
				// the clot's flank and drifts a little before the stream
				// takes it (authored 0.8 s; no sound, no flash).
				const f = smooth01(st.t / MODEL_LESION.fragmentBreakSeconds);
				st.chi = st.chi0 + 0.004 * f;
				place(st.chi, f);
				if (st.t >= MODEL_LESION.fragmentBreakSeconds) st.phase = 'carried';
				return;
			}
			laneSpeed(MODEL_LESION.fragmentLane.rho, st.radius, fragLaneTmp);
			st.chi += (2 * MODEL_MEAN_SPEED * state.q * fragLaneTmp.v * dt) / K;
			place(st.chi, 1);
			if (st.chi >= geoB.phTotal) {
				st.phase = 'gone';
				st.scale = 0;
				if (st.lapse) {
					st.lapse = false;
					state.lapse = false;
					state.flowHidden = false;
					refreshFlow();
					applyVisibility();
				}
			}
		},
	};

	/** Fragment place for chi; `grow` 0..1 while it comes loose. */
	function place(chi, grow) {
		const st = fragment.state;
		const rc = st.radius;
		laneSpeed(MODEL_LESION.fragmentLane.rho, rc, fragLaneTmp);
		const u = tabInv(geoB.tabPh, Math.min(chi, geoB.phTotal));
		const s = X0 + u * DX;
		const RL = R0 * tabAt(geoB.tabR, u);
		const Ra = Math.max(RL - rc, rc);
		const rho = MODEL_LESION.fragmentLane.rho;
		const r = Math.max(rc, Math.sqrt(rc * rc + rho * rho * Math.max(Ra * Ra - rc * rc, 0)));
		const ang = Math.asin(Math.min(1, rc / r));
		const fi = ang + MODEL_LESION.fragmentLane.psi * (Math.PI - 2 * ang);
		st.s = s;
		st.pos[0] = s;
		st.pos[1] = R0 - RL + r * Math.cos(fi);
		st.pos[2] = -r * Math.sin(fi);
		// Tumbles slowly: half the local shear (S1 E.2), about the axis
		// across the stream (model z); travel G = chi / v on its lane.
		const phi = ((fragLaneTmp.rh / (R0 * R0)) * (chi - st.chi0)) / Math.max(fragLaneTmp.v, 1e-3);
		st.quat[0] = 0;
		st.quat[1] = 0;
		st.quat[2] = Math.sin(-phi / 2);
		st.quat[3] = Math.cos(phi / 2);
		const fade = smooth01((X1 - s) / MODEL_END_FADE);
		st.scale = fade * (0.5 + 0.5 * grow);
	}

	/** Labels for the strip (numbers; SCRIPT formats them). */
	const labels = {
		magnification: mag,
		mmPerMetre: 1000 / mag,
		/** Enlargement against the model, exact and as shown ({CN}). */
		N: MODEL_ENLARGEMENT / scale,
		CN: twoFigures(MODEL_ENLARGEMENT / scale),
		drawnRedMm: MODEL_DRAWN_RED_M * 1000,
		trueRedAtModelMm: RED_DIAMETER_UM.mode * 1e-3 * mag,
		/** The model's slow motion (time "about {K} times slower"). */
		get K() {
			return state.lapse ? fragment.state.lapseK : state.K;
		},
		get Klabel() {
			return twoFigures(state.lapse ? fragment.state.lapseK : state.K);
		},
		/** One heartbeat at K in minutes (F-185: 14 min at 1,000): the
		 *  model's blood cannot pulse with the hearts. */
		get beatMinutesAtK() {
			return (0.857 * state.K) / 60;
		},
		get key() {
			return state.labelKey;
		},
		/**
		 * The strip's time value in force (QA M-8, bio B2; F-153, F-185):
		 *   'slow'      «{K}× удаан» with Klabel (steady flow; also the
		 *               S3-12 fragment run, whose Klabel is the lapse K,
		 *               about 190: still slower than real);
		 *   'still'     the flow stands (STRIP.fld.time.1);
		 *   'ageLapse'  an age run plays: decades in seconds - the value is
		 *               lapseValue(ageClock(labels.ageLapse.runs)) of
		 *               src/scenes/strip-values.js («Секундэд 20 сар»);
		 *   'hidden'    the blood is hidden for another reason (no speed
		 *               of the model's blood is shown);
		 *   'fast'      a V3.1 clot hold: «{R}× хурдан» with Rlabel;
		 *   'model'     the V3.1 tear: «Загвар», no clock.
		 */
		get timeMode() {
			const k = state.labelKey;
			if (k === 'clotLapse') return 'fast';
			if (k === 'modelAnimation') return 'model';
			return k === 'slowMotion' || k === 'fragmentLapse' ? 'slow' : k === 'still' ? 'still' : k === 'ageLapse' ? 'ageLapse' : 'hidden';
		},
		/** The age dial's time-lapse (F-153, AGE_SCHEDULE_U01): runs
		 *  [{ years, seconds }] for ageClock(), months per second (20),
		 *  seconds per year (0.6), the speed-up factor (about 5.3e7, real
		 *  time / shown time: FASTER, never "slower"). */
		ageLapse: AGE_LAPSE,
		/** NOTE.note.30 / .35 stand while this is true (cells drawn). */
		get cellsDrawn() {
			return meshes.length > 0 && !cellsHidden();
		},
	};

	/** The flow sound of the whole model (SOUND_LIST I.3; F-165 FN-U-S1:
	 *  `speed` 1 and `swirl` 0 whatever the narrowing; `flow` = q). */
	function getSound(out = {}) {
		out.flow = state.q;
		out.speed = 1;
		out.swirl = 0;
		return out;
	}

	/** Model-frame point of a magnifier station on the far half's lower
	 *  lumen surface (at 120 degrees from the top): x, y, z, and its lumen. */
	function stationPoint(name, out = {}) {
		const xi = MODEL_STATIONS[name];
		const x = xOfXi(xi === undefined ? 0 : xi);
		const u = (x - X0) / DX;
		const RL = R0 * tabAt(geoB.tabR, u);
		const fi = (120 * Math.PI) / 180;
		out.name = name;
		out.x = x;
		out.y = R0 - RL + RL * Math.cos(fi);
		out.z = -RL * Math.sin(fi);
		out.lumenR = RL;
		out.lumenShare = (RL / R0) * (RL / R0);
		return out;
	}

	/** The geometry for the art's model shader (same numbers as the flow):
	 *  tables of NT entries over x = xStart..xEnd, refreshed in place. */
	const profile = {
		get tabR() {
			return geoB.tabR;
		},
		get tabIel() {
			return geoB.tabIel;
		},
		get tabBurden() {
			return geoB.tabBurden;
		},
		xStart: X0,
		xStep: DX,
		size: NT,
		R0,
		get narrowing() {
			return geoB.narrowing;
		},
		get params() {
			return params;
		},
		/** The art's parameter set in force (when `art` was given). */
		get artParams() {
			return artCfg ? artCfg.params : null;
		},
	};

	const api = {
		group,
		meshes,
		groups,
		uniforms,
		lanes: built,
		state,
		params,
		/** V3.1: the art's frame scale and the cells' size factor (1 / it). */
		sectionScale: scale,
		/** Ends of the flow, model m (D-051: the route V piece). */
		ends: Object.freeze([X0, X1]),
		cellFactor: cf,
		/** The art's section function when given (section-v31.js). */
		artSection: artCfg ? artCfg.section : null,
		labels,
		profile,
		fragment,
		seek,
		setState,
		update,
		getSound,
		stationPoint,
		/** Geometry at x (CPU, current): lumen radius, centre y. */
		lumenAt(x) {
			const u = (x - X0) / DX;
			return R0 * tabAt(geoB.tabR, u);
		},
		get geometry() {
			return geoB;
		},
		get anchorGeometry() {
			return geoA;
		},
		/** The age dial on the model (U01 schedule); during a run the
		 *  model's blood is hidden (RC-11, SCENES S2-11): call
		 *  setFlowHidden(true) at the run start, setAge per frame, and
		 *  setFlowHidden(false) at the end (re-lays the cells). */
		setAge(age) {
			setState({ age }, { live: false });
		},
		setFlowHidden(on) {
			state.flowHidden = !!on;
			if (!on) state.ageRun = false;
			if (!on && dirty && !cellsHidden()) rebuild();
			else if (!on && !state.lapse) {
				// Shown again: lay the cells for the geometry now.
				relayout();
			}
			refreshFlow();
			applyVisibility();
			syncDrawn();
		},
		/** An age run on the model (S2-11, S2-90, S5-03): the blood hidden
		 *  as setFlowHidden, and the strip key 'ageLapse' (timeMode) while
		 *  it plays. setAgeRun(false) at the end shows the cells again. */
		setAgeRun(on) {
			state.ageRun = !!on;
			api.setFlowHidden(!!on);
		},
		/** «Бодит цус» (S1-07.btn.1 reused; ART K.2.6): the enlarged cells go
		 *  (a visibility swap); the clock runs on. */
		setTrueBlood(on) {
			state.trueBlood = !!on;
			if (!on && dirty && !cellsHidden()) rebuild();
			else if (!on) relayout();
			refreshFlow();
			applyVisibility();
			syncDrawn();
		},
		/** V3.1 story clock (section-v31.js): key null | 'clotLapse' |
		 *  'modelAnimation', R the clot hold's factor; `run` false stops the
		 *  model's travel (the tear: no clock, the cells stand). */
		setClock(key, R = 0, run = true) {
			state.clock = key || null;
			state.R = R;
			state.running = !!run;
			refreshFlow();
		},
		/** Calm view: the model's time stops (ART K.2.5); the glass covers it. */
		setCalm(on) {
			state.calm = !!on;
		},
		/** Scene 4: the flow back after the stent, a 3 s ramp (S1 C.7). */
		flowReturn() {
			// Live: the cells keep their places; the volume coordinate of a
			// flowing state from now on (volumeWithRoom).
			setState({ hold: 0 }, { live: true });
			state.holdRamp = 0;
			state.returnT = 0;
			refreshFlow();
		},
		/** Scene 4: wire tip x (model m) or null; balloon 0..1 opened; the
		 *  stent 0..1 opened. Live changes keep the cells in place. */
		setWire(x) {
			// The wire takes room in a narrow channel (volumeWithRoom): a live
			// change, cells elsewhere keep their place.
			setState({ wire: x }, { live: true });
		},
		setBalloon(open) {
			setState({ balloon: open, hold: open > 0 || params.stent > 0 ? 1 : params.hold }, { live: true });
		},
		setStent(open) {
			setState({ stent: open, hold: 1 }, { live: true });
		},
		/** Bring the model's own frame onto the room: the cut face centre at
		 *  `distance` from E, yaw 0, elevation +3 (xr layout; dev and the
		 *  lesson-designer's fallback until Model_Cutaway exists). */
		placeInRoom(eye, distance = MODEL_VIEW_DISTANCE, elevationDeg = MODEL_ELEVATION_DEG) {
			const el = elevationDeg * DEG;
			group.position.set(eye.x, eye.y + distance * Math.sin(el), eye.z - distance * Math.cos(el));
			group.rotation.set(-el, 0, 0);
			group.updateMatrixWorld(true);
		},
		/** Seconds of shown time per metre of travel: G advance per second. */
		get travelRate() {
			return (2 * MODEL_MEAN_SPEED * state.q) / state.K;
		},
		dispose() {
			group.removeFromParent();
			for (const o of owned) o.dispose();
		},
	};
	const whiteMesh = meshes.find((m) => m.name === 'Model_Cell_White') || null;
	seek(options.state || 'today');
	return api;
}

/**
 * CPU twin of the chunk in mode 1 (audits, picking): centre of instance i
 * of `group` with the model's uniforms. out: { pos[3], s, RL, v, scale,
 * id, rt } reused; no allocation.
 */
export function modelCellAt(model, group, i, out) {
	const U = model.uniforms;
	const ld = group.laneData;
	const sd = group.slotData;
	const kind = group.kind;
	const rc = modelCellRadius(kind, 0, model.cellFactor || 1);
	const rho = ld[4 * i];
	const psi = ld[4 * i + 1];
	const Ra0 = Math.max(R0 - rc, rc);
	const rh = Math.sqrt(rc * rc + rho * rho * Math.max(Ra0 * Ra0 - rc * rc, 0));
	const rt = rh / R0;
	const v = 1 - rt * rt;
	const M = U.flowModel.value;
	const M2 = U.flowModel2.value;
	const M3 = U.flowModel3.value;
	const M4 = U.flowModel4.value;
	const G = U.flowG.value;
	const PA = M2.y * sd[4 * i + 1];
	const PB = M2.z * sd[4 * i + 1];
	const tA = ld[4 * i + 2] * PA + v * M.y;
	const m = Math.floor(tA / PA);
	const chiA = tA - m * PA;
	out.id = cellIdentity(ld[4 * i + 3], -m | 0, U.flowLumen.value.w);
	let chiB;
	const uA = chiA < M2.y ? tabInv(U.flowTabA.value, chiA) : -1;
	if (uA >= 0) chiB = tabAt(U.flowTabB.value, uA);
	else chiB = M2.z + ((chiA - M2.y) * M2.z) / Math.max(M2.y, 1e-6);
	let chi = chiB + v * (G - M.y);
	chi -= Math.floor(chi / PB) * PB;
	// The chunk compares the float32 uniforms: so do we.
	const keep = uA >= 0 && Math.fround(G) === Math.fround(M.y);
	let s;
	let RL;
	let shrink = 1;
	if (keep || chi < M2.z) {
		const u = keep ? uA : tabInv(U.flowTabB.value, chi);
		s = M.z + u * M.w;
		RL = R0 * tabAt(U.flowTabR.value, u);
	} else {
		s = M4.y + (chi - M2.z);
		RL = R0;
		shrink = 0;
	}
	const Ra = Math.max(RL - rc, rc);
	let r = Math.sqrt(rc * rc + rho * rho * Math.max(Ra * Ra - rc * rc, 0));
	const wire = M3.y > 0 ? 1 - smooth01((s - M3.x) / (2 * rc) + 0.5) : 0;
	const depthMin = rc + M3.y * wire;
	const inBalloon = M4.x > 0 && s >= M3.z && s <= M3.w ? 1 : 0;
	r = Math.max(r, Math.max(depthMin, inBalloon * (M4.x + rc)));
	shrink *= Math.min(1, Math.max(0, (RL - r) / rc));
	const ang = Math.asin(Math.min(1, Math.max(0, depthMin / Math.max(r, 1e-6))));
	const fi = ang + psi * (Math.PI - 2 * ang);
	out.pos[0] = s;
	out.pos[1] = R0 - RL + r * Math.cos(fi);
	out.pos[2] = -r * Math.sin(fi);
	shrink *= Math.max(MODEL_END_FADE_FLOOR, smooth01((s - M.z) / M2.w) * smooth01((M4.y - s) / M2.w));
	out.s = s;
	out.RL = RL;
	out.r = r;
	out.fi = fi;
	out.v = v;
	out.rt = rt;
	out.rc = rc;
	out.scale = shrink;
	return out;
}

/** A reusable record for modelCellAt. */
export function createModelCellRecord() {
	return { pos: [0, 0, 0], s: 0, RL: 0, r: 0, fi: 0, v: 0, rt: 0, rc: 0, scale: 0, id: 0 };
}

/** Speeds the model shows in a state (numbers for the report and the
 *  audit; F-185 (f)): mean and centre in the healthy part and the throat,
 *  m/s of model, and degrees per second at the viewing distance. */
export function modelSpeeds(model) {
	const st = model.state;
	const g = model.geometry;
	// Room metres per second (the section's frame is scaled by sectionScale).
	const mean = (MODEL_MEAN_SPEED * st.q * (model.sectionScale || 1)) / st.K;
	const throat = mean / Math.max(g.minR * g.minR, 1e-6);
	const toDeg = (v) => (v / MODEL_VIEW_DISTANCE) / DEG;
	return {
		K: st.K,
		q: st.q,
		narrowing: g.narrowing,
		healthyMeanMmS: mean * 1000,
		healthyCentreMmS: 2 * mean * 1000,
		throatMeanMmS: throat * 1000,
		throatCentreMmS: 2 * throat * 1000,
		throatRatio: 1 / Math.max(g.minR * g.minR, 1e-6),
		healthyCentreDegS: toDeg(2 * mean),
		throatCentreDegS: toDeg(2 * throat),
		K_DEFAULT,
	};
}
