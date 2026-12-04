/**
 * @file The deposit over decades: age clock, plaque state, outward
 * remodelling, lumen over age, the station of Scenes 2-3 and the deposit
 * relief that the lanes glide over (owner: hemodynamics-sim-engineer;
 * S1 B.4, C.7, E.7, F.2, F.2a; UI_RULES UI-16, UI-17).
 *
 * Kind 2 of S1 A.1 (authored animation of a sourced behaviour): the order
 * and direction have rows (F-077, F-078, F-079, F-080, F-085, F-086,
 * F-088, F-159); the curves between the marks are authored. Everything is
 * a pure function of (age, cards); the age clock is the only state.
 * Real lengths in mm, scene lengths in m at MAGNIFICATION.
 *
 *   plaqueAt(age, cards?, out?)   the whole state at one age (no alloc with out)
 *   createAgeClock()              the age dial: runs of 6.0 / 6.0 / 6.0 / 4.2 s
 *   depositHeight(s, a, T)        relief height ahead of the seat (src/bio's
 *                                 of DEPOSIT_GLSL in population.js)
 *   crossSection(b)               lumen / inner elastic sheet for a burden
 *   burdenAlong(xMm, bMax)        the plaque along the vessel (for the map)
 */
import * as depositShape from '../bio/deposit-shape.js';
import {
	AGE_MARKS,
	AGE_RUN_SECONDS,
	BURDEN_AT_MARKS,
	BURDEN_JUMPS,
	CAP_FORM_AGES,
	CAP_THICKNESS_UM,
	CARD_FACTOR,
	CORE_SHARE_AT_MARKS,
	CRYSTAL_SHARE_AT_MARKS,
	DEPOSIT,
	FOAM_CELLS_AT_MARKS,
	JUMP_YEARS,
	LOCKED_CARDS,
	LUMEN_R,
	LUMEN_R0_MM,
	MAX_STEP_SECONDS,
	PLAQUE_CORE_MM,
	PLAQUE_SHOULDER_MM,
	REMODEL_LIMIT,
	SECONDS_PER_YEAR,
	SECOND_PATH_CAP_UM,
	STAGE_AT_MARKS,
	STATION_BURDEN,
} from './params.js';
import { smooth01 } from './flow.js';

const FIRST = AGE_MARKS[0];
const LAST = AGE_MARKS[AGE_MARKS.length - 1];

/** Index i of the mark interval [m_i, m_i+1] holding `age`. */
function interval(age) {
	for (let i = 0; i < AGE_MARKS.length - 2; i++)
		if (age < AGE_MARKS[i + 1]) return i;
	return AGE_MARKS.length - 2;
}

/** Linear interpolation of a table given at the marks. */
function atMarks(table, age) {
	if (age <= FIRST) return table[0];
	if (age >= LAST) return table[table.length - 1];
	const i = interval(age);
	const f = (age - AGE_MARKS[i]) / (AGE_MARKS[i + 1] - AGE_MARKS[i]);
	return table[i] + (table[i + 1] - table[i]) * f;
}

/** Share of a jump done at `age` (a smooth ramp of JUMP_YEARS round it). */
function jumpDone(jump, age) {
	return smooth01((age - jump.age) / JUMP_YEARS + 0.5);
}

/**
 * Plaque burden b = plaque area / area inside the inner elastic sheet on
 * his path (S1 F.2): piecewise linear between the marks, with the two
 * jumps of F-088 inside, exact at every mark.
 */
export function burdenAtAge(age) {
	if (age <= FIRST) return BURDEN_AT_MARKS[0];
	if (age >= LAST) return BURDEN_AT_MARKS[BURDEN_AT_MARKS.length - 1];
	const i = interval(age);
	const a0 = AGE_MARKS[i];
	const a1 = AGE_MARKS[i + 1];
	let jumps = 0;
	let done = 0;
	for (const j of BURDEN_JUMPS)
		if (j.age > a0 && j.age < a1) {
			jumps += j.db;
			done += j.db * jumpDone(j, age);
		}
	const lin = BURDEN_AT_MARKS[i + 1] - BURDEN_AT_MARKS[i] - jumps;
	return BURDEN_AT_MARKS[i] + (lin * (age - a0)) / (a1 - a0) + done;
}

/** Product of the card factors (S2-07): favourable cards slow the growth;
 *  locked cards (heredity, F-132) have no factor. `cards` maps a card
 *  name to true when it is switched to the favourable side. */
export function cardFactor(cards) {
	if (!cards) return 1;
	let f = 1;
	for (const name of Object.keys(cards))
		if (cards[name] && !LOCKED_CARDS.includes(name)) f *= CARD_FACTOR;
	return f;
}

/** Progress age P of S1 F.2 (dP / dA = factor; P = A on his path). */
export function progressAge(age, cards) {
	if (age <= FIRST) return age;
	return FIRST + (age - FIRST) * cardFactor(cards);
}

/**
 * Cross-section for a burden b (S1 F.2 geometry rule, F-085): while
 * b <= 0.40 the lumen keeps its area and the sheet grows outward; beyond,
 * the outward growth stops and the lumen takes the loss.
 */
export function crossSection(b, out = {}) {
	const R0 = LUMEN_R0_MM;
	let ielArea; // share of the healthy lumen area A_0
	let lumen;
	if (b <= REMODEL_LIMIT) {
		ielArea = 1 / (1 - b);
		lumen = 1;
	} else {
		ielArea = 1 / (1 - REMODEL_LIMIT);
		lumen = (1 - b) / (1 - REMODEL_LIMIT);
	}
	out.burden = b;
	out.lumenShare = lumen;
	out.ielShare = ielArea;
	out.plaqueShare = ielArea - lumen;
	out.lumenRmm = R0 * Math.sqrt(lumen);
	out.ielRmm = R0 * Math.sqrt(ielArea);
	out.narrowing = 1 - Math.sqrt(lumen);
	/** Near-wall speed factor (R_0 / R_L)^3 (S1 C.7) and mean-speed factor. */
	out.shearFactor = Math.pow(1 / Math.sqrt(lumen), 3);
	out.speedFactor = 1 / lumen;
	return out;
}

/** Shape of the plaque along the vessel, 0..1, x in mm from its upstream
 *  start: shoulder of 2 mm, core of 9 mm, shoulder of 2 mm (S1 F.2). */
export function plaqueShape(xMm) {
	const sh = PLAQUE_SHOULDER_MM;
	if (xMm <= 0 || xMm >= 2 * sh + PLAQUE_CORE_MM) return 0;
	if (xMm < sh) return smooth01(xMm / sh);
	if (xMm > sh + PLAQUE_CORE_MM) return smooth01((2 * sh + PLAQUE_CORE_MM - xMm) / sh);
	return 1;
}

/** Burden at x mm along the plaque when its core has burden bMax. */
export function burdenAlong(xMm, bMax) {
	return bMax * plaqueShape(xMm);
}

/** Position of the station (mm from the plaque's upstream start) where the
 *  burden at age 52 is STATION_BURDEN (UI-16): on the upstream shoulder. */
export const STATION_SHAPE = STATION_BURDEN / BURDEN_AT_MARKS[BURDEN_AT_MARKS.length - 1];
export const STATION_X_MM = (() => {
	let lo = 0;
	let hi = 1;
	for (let k = 0; k < 60; k++) {
		const mid = (lo + hi) / 2;
		if (smooth01(mid) < STATION_SHAPE) lo = mid;
		else hi = mid;
	}
	return ((lo + hi) / 2) * PLAQUE_SHOULDER_MM;
})();

/**
 * Plateau height T (scene m) of the deposit relief for a lumen share at
 * the station: the area between the healthy arc and the relief equals the
 * lumen area lost, thin-layer, over the deposit arc with two faces of
 * slope g: T x L - T^2 / g = A_lost (S1 F.2a form (c); design choice).
 */
export function depositPlateau(lumenShare) {
	const lost = Math.max(0, 1 - lumenShare) * Math.PI * LUMEN_R * LUMEN_R;
	if (lost <= 0) return 0;
	const g = DEPOSIT.slope;
	const L = DEPOSIT.arc;
	const disc = g * g * L * L - 4 * g * lost;
	return disc > 0 ? (g * L - Math.sqrt(disc)) / 2 : (g * L) / 2;
}

/** The ONE relief function (review M-1): src/bio/deposit-shape.js
 *  `depositHeight(s, a, p)` with its own margin wave, toe, slope 1.45 and
 *  rounded plateau; the sim only sets the plateau height T for the age
 *  (`depositPlateau`, area-matched; 5.74 m at the station at age 52). */
const reliefParams = Object.assign({}, depositShape.DEPOSIT);

/**
 * Height of the deposit surface above the healthy wall at (s along the
 * stream, a ahead of the seat) for the plateau T (S1 E.7: H_dep). The
 * GLSL twin is `flowDeposit` in population.js; keep both the same.
 */
export function depositHeight(s, a, T) {
	if (!(T > 0)) return 0;
	reliefParams.crest = T;
	return depositShape.depositHeight(s, a, reliefParams);
}

/** Largest slope of the relief at (s, a) (finite differences; audits). */
export function depositSlope(s, a, T) {
	const e = 1e-3;
	const ga = (depositHeight(s, a + e, T) - depositHeight(s, a - e, T)) / (2 * e);
	const gs = (depositHeight(s + e, a, T) - depositHeight(s - e, a, T)) / (2 * e);
	return Math.sqrt(ga * ga + gs * gs);
}

/** Parameters of the shared relief for the GLSL twin (population.js). */
export const RELIEF = depositShape.DEPOSIT;

const tmp = {};

/**
 * The whole plaque state at one age (S1 F.2 table), for his path or for
 * the second path of S2-07 (`cards`). Writes into `out` (reused).
 */
export function plaqueAt(age, cards, out = {}) {
	const P = progressAge(age, cards);
	const second = cardFactor(cards) < 1;
	const b = burdenAtAge(P);
	crossSection(b, tmp);
	out.age = age;
	out.progressAge = P;
	out.secondPath = second;
	out.burden = b;
	out.lumenShare = tmp.lumenShare;
	out.lumenRmm = tmp.lumenRmm;
	out.ielRmm = tmp.ielRmm;
	out.narrowing = tmp.narrowing;
	out.plaqueShare = tmp.plaqueShare;
	// Stage: the stage of the last mark reached.
	let si = 0;
	for (let i = 0; i < AGE_MARKS.length; i++) if (P >= AGE_MARKS[i] - 1e-9) si = i;
	out.stage = STAGE_AT_MARKS[si];
	out.coreShare = atMarks(CORE_SHARE_AT_MARKS, P);
	out.foamCells = Math.round(atMarks(FOAM_CELLS_AT_MARKS, P));
	out.crystalShare = atMarks(CRYSTAL_SHARE_AT_MARKS, P);
	// The cap spreads over the core; its thickness is one value (F-079).
	out.capCover = smooth01((P - CAP_FORM_AGES[0]) / (CAP_FORM_AGES[1] - CAP_FORM_AGES[0]));
	out.capExists = out.capCover > 0;
	out.capUm = out.capExists ? (second ? SECOND_PATH_CAP_UM : CAP_THICKNESS_UM) : 0;
	// The station (upstream shoulder): burden, lumen and near-wall factor.
	const bs = b * STATION_SHAPE;
	crossSection(bs, tmp);
	out.stationBurden = bs;
	out.stationLumenShare = tmp.lumenShare;
	out.stationLumenRmm = tmp.lumenRmm;
	out.stationFactor = tmp.shearFactor;
	out.depositT = depositPlateau(tmp.lumenShare);
	return out;
}

/** Number of seconds of the run that ends at mark `i + 1`, and its factor. */
export function ageRunFactor(i) {
	const years = AGE_MARKS[i + 1] - AGE_MARKS[i];
	return (years * SECONDS_PER_YEAR) / AGE_RUN_SECONDS[i];
}

/** ONE factor for the four runs (S1 B.4): their mean; the audit checks
 *  that every run is within 2 % of it (A-11). */
export const AGE_FACTOR = (() => {
	let years = 0;
	let secs = 0;
	for (let i = 0; i < AGE_RUN_SECONDS.length; i++) {
		years += AGE_MARKS[i + 1] - AGE_MARKS[i];
		secs += AGE_RUN_SECONDS[i];
	}
	return (years * SECONDS_PER_YEAR) / secs;
})();

/** Months of age per shown second at AGE_FACTOR ("1 second = 20 months"). */
export const AGE_MONTHS_PER_SECOND = (AGE_FACTOR / SECONDS_PER_YEAR) * 12;

/**
 * The age dial (S2-01 to S2-06): the age clock runs only while a dial
 * step plays (RC-11: the flow is hidden meanwhile). `step()` starts the
 * run to the next mark; `update(dt)` advances it (clamped step, no
 * allocation); `setMark(i)` jumps (under a fade, Skip, audits).
 * Events: `onRunStart(i)`, `onRunEnd(i)` (assignable callbacks).
 */
export function createAgeClock(options = {}) {
	const state = {
		age: AGE_MARKS[options.mark || 0],
		mark: options.mark || 0,
		running: false,
		run: -1,
		runT: 0,
		/** Clock-label key while a run plays (S1 G.6): 'ageLapse' or null. */
		labelKey: null,
		/** The flow must be hidden (counts 0, dG = 0) while true (RC-11). */
		flowHidden: false,
	};
	const clock = {
		state,
		onRunStart: null,
		onRunEnd: null,
		/** Start the run to the next mark; false if at the last mark. */
		step() {
			if (state.running || state.mark >= AGE_MARKS.length - 1) return false;
			state.running = true;
			state.run = state.mark;
			state.runT = 0;
			state.labelKey = 'ageLapse';
			state.flowHidden = true;
			if (clock.onRunStart) clock.onRunStart(state.run);
			return true;
		},
		update(dt) {
			if (!state.running || !(dt > 0)) return state.age;
			const step = dt > MAX_STEP_SECONDS ? MAX_STEP_SECONDS : dt;
			const i = state.run;
			const len = AGE_RUN_SECONDS[i];
			state.runT = Math.min(len, state.runT + step);
			const f = state.runT / len;
			state.age = AGE_MARKS[i] + (AGE_MARKS[i + 1] - AGE_MARKS[i]) * f;
			if (state.runT >= len) {
				state.age = AGE_MARKS[i + 1];
				state.mark = i + 1;
				state.running = false;
				state.labelKey = null;
				state.flowHidden = false;
				if (clock.onRunEnd) clock.onRunEnd(i);
			}
			return state.age;
		},
		/** Jump to a mark (no run; for Skip, a fade, audits, screenshots). */
		setMark(i) {
			const m = Math.max(0, Math.min(AGE_MARKS.length - 1, i | 0));
			state.mark = m;
			state.age = AGE_MARKS[m];
			state.running = false;
			state.run = -1;
			state.runT = 0;
			state.labelKey = null;
			state.flowHidden = false;
		},
		/** Set any age directly (screenshots, audits; S1 G.4 setClocks). */
		setAge(age) {
			state.age = Math.max(FIRST, Math.min(LAST, age));
			let m = 0;
			for (let i = 0; i < AGE_MARKS.length; i++) if (state.age >= AGE_MARKS[i]) m = i;
			state.mark = m;
		},
	};
	return clock;
}

/** Labels of Scene 2 (S1 G.6): numbers, formatted by the strip. */
export function ageLabels() {
	return {
		ageFactor: AGE_FACTOR,
		monthsPerSecond: AGE_MONTHS_PER_SECOND,
		marks: AGE_MARKS,
		runSeconds: AGE_RUN_SECONDS,
	};
}
