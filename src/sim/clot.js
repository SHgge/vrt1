/**
 * @file From crack to clot: the tear, the six captures, the replay clock,
 * the clot curves, the flow fall and the muscle-loss function (owner:
 * hemodynamics-sim-engineer; S1 C.7, F.3; UI_RULES RC-15; F-099, F-101,
 * F-103, F-106, F-107, F-109, F-114, F-115, F-154).
 *
 * Three clocks, never two at once (F-154): slow motion (the flow and the
 * captures), no clock (the authored tear), the replay (clot time T in
 * minutes of the laboratory model). Every clot variable is a function of
 * T; the stage machine only decides when T may run. Deterministic: the
 * student decides only when a stage starts (S1 F.5).
 *
 *   clotCurves(T, out)      open diameter d, closed share o, narrowing,
 *                           flow q, mound scale, red share
 *   createClotStages(o)     the stage machine of S3-02 .. S3-05;
 *                           .reset() back to READY at T = 0 (replay)
 *   muscleLoss(minutes)     F-114 / F-115 curve (S3-06, S4-06)
 *   buildClotSchedule(o)    birth times and places of the clot instances
 */
import {
	CAPTURE,
	CLOT_COUNTS,
	CLOT_D_SIZEABLE,
	CLOT_MOUND,
	CLOT_STRETCHES,
	CLOT_T,
	FIBRIN_DRAWN_M,
	FIBRIN_TRUE_UM,
	FLOW_PLATEAU_NARROWING,
	K_DEFAULT,
	LESION_LUMEN_SHARE,
	MAX_STEP_SECONDS,
	MUSCLE_LOSS,
	SCENE_M_PER_UM,
	SHOULDER_SHEAR_FACTOR,
	TEAR,
} from './params.js';
import { createRng } from './hash.js';
import { smooth01 } from './flow.js';

/* ------------------------------------------------------------------ */
/* Curves of the clot time T (minutes of the laboratory model)         */
/* ------------------------------------------------------------------ */

/** Open diameter of the channel the plaque left, 1 = untouched (S1 F.3:
 *  constant rate in each stage, anchors of F-103; authored between). */
export function openDiameter(T) {
	if (T <= CLOT_T.firstBuild) return 1;
	if (T <= CLOT_T.sizeable)
		return (
			1 -
			((1 - CLOT_D_SIZEABLE) * (T - CLOT_T.firstBuild)) /
				(CLOT_T.sizeable - CLOT_T.firstBuild)
		);
	if (T >= CLOT_T.closed) return 0;
	return CLOT_D_SIZEABLE * (1 - (T - CLOT_T.sizeable) / (CLOT_T.closed - CLOT_T.sizeable));
}

/** Flow as a fraction of resting flow for a diameter narrowing sg of the
 *  whole lumen (S1 C.7: plateau of F-065, authored fall M-08). */
export function flowOfNarrowing(sg) {
	return 1 - smooth01((sg - FLOW_PLATEAU_NARROWING) / (1 - FLOW_PLATEAU_NARROWING));
}

/** Clot time at which the flow starts to fall (13.8 min; S1 F.3). */
export const CLOT_T_FLOW_FALL = (() => {
	const dFall = (1 - FLOW_PLATEAU_NARROWING) / Math.sqrt(LESION_LUMEN_SHARE);
	return (
		CLOT_T.sizeable +
		(CLOT_T.closed - CLOT_T.sizeable) * (1 - dFall / CLOT_D_SIZEABLE)
	);
})();

/**
 * Every clot variable at clot time T (writes `out`, no allocation).
 *   d, o        open diameter and closed share (o = 1 - d^2) of the channel
 *   narrowing   diameter narrowing of the whole lumen (plaque and clot)
 *   q           flow (gauge, sound, the stop of the stream)
 *   scale       size of the clot mound in the world, 0..1 (cube root of o)
 *   red         share of the red stage drawn (colour, trapped cells)
 *   pale        1 while the mound is pale (F-107)
 */
export function clotCurves(T, out = {}) {
	const d = openDiameter(T);
	const o = 1 - d * d;
	const sg = 1 - Math.sqrt(LESION_LUMEN_SHARE) * d;
	out.T = T;
	out.d = d;
	out.o = o;
	out.narrowing = sg;
	out.q = flowOfNarrowing(sg);
	out.scale = moundScale(T, o);
	out.red = smooth01((T - CLOT_T.pocketRed) / (CLOT_T.closed - CLOT_T.pocketRed));
	out.pale = T < CLOT_T.sizeable ? 1 : 1 - out.red;
	out.fibrin = T >= CLOT_T.fibrin;
	return out;
}

/** Closed share at the end of the first pale stretch (3 min). */
const O_FIBRIN = 1 - Math.pow(openDiameter(CLOT_T.fibrin), 2);
const S_FIBRIN = Math.cbrt(O_FIBRIN);

/** Size of the mound in the world, 0..1 of its full size: the cube root
 *  of the closed share (volume follows o), but linear in T over the first
 *  pale stretch (1-3 min), where the cube root would start infinitely
 *  fast (RC-11: a growing surface at most 5 deg/s). Authored. */
export function moundScale(T, o) {
	if (T <= CLOT_T.firstBuild) return 0;
	if (T < CLOT_T.fibrin)
		return (S_FIBRIN * (T - CLOT_T.firstBuild)) / (CLOT_T.fibrin - CLOT_T.firstBuild);
	return Math.cbrt(o);
}

/** Total lab seconds and shown seconds of the replay, and the ONE factor
 *  (S1 F.3; F-154 formula), computed from the authored stretches. */
export const REPLAY = (() => {
	let lab = 0;
	let shown = 0;
	const factors = [];
	for (const s of CLOT_STRETCHES) {
		lab += (s.to - s.from) * 60;
		shown += s.seconds;
		factors.push(((s.to - s.from) * 60) / s.seconds);
	}
	return Object.freeze({
		labSeconds: lab,
		shownSeconds: shown,
		factor: lab / shown,
		stretchFactors: Object.freeze(factors),
	});
})();

/** Muscle loss in the outlined region, 0..1, `minutes` after occlusion
 *  (F-114: none for 20 min; F-115 points joined in log t; authored). */
export function muscleLoss(minutes) {
	const P = MUSCLE_LOSS;
	if (!(minutes > P[0][0])) return 0;
	if (minutes >= P[P.length - 1][0]) return P[P.length - 1][1];
	for (let i = 0; i < P.length - 1; i++) {
		const [t0, l0] = P[i];
		const [t1, l1] = P[i + 1];
		if (minutes <= t1) {
			const f = Math.log(minutes / t0) / Math.log(t1 / t0);
			return l0 + (l1 - l0) * f;
		}
	}
	return P[P.length - 1][1];
}

/** Slow-motion factor of Scene 3 for a station near-wall factor (UI-16):
 *  5,000 while the factor is at most 1.37, raised by it above. */
export function stationK(factor, K = K_DEFAULT) {
	return factor <= SHOULDER_SHEAR_FACTOR + 1e-9 ? K : K * factor;
}

/** Drawing factor of the fibrin threads (F-109 label), computed. */
export function fibrinDrawFactor(drawn = FIBRIN_DRAWN_M) {
	const trueM = ((FIBRIN_TRUE_UM.min + FIBRIN_TRUE_UM.max) / 2) * SCENE_M_PER_UM;
	return drawn / trueM;
}

/* ------------------------------------------------------------------ */
/* Stage machine                                                       */
/* ------------------------------------------------------------------ */

/** Stage names in their order (A-14). */
export const CLOT_STAGES = Object.freeze([
	'READY',
	'CUE',
	'TEAR',
	'CAPTURE',
	'ACTIVATE',
	'PLUG',
	'FIBRIN',
	'RED',
	'OCCLUDED',
]);

/** Clock-label key per stage (S1 F.3, G.6; one key at a time, A-14). */
const LABEL_OF = {
	READY: 'slowMotion',
	CUE: 'slowMotion',
	TEAR: 'modelAnimation',
	CAPTURE: 'slowMotionWaitsCut',
	ACTIVATE: 'replay',
	PLUG: 'replay',
	FIBRIN: 'replay',
	RED: 'replay',
	OCCLUDED: 'replay',
};

/** The quiet after the red stage before "next" (S1 F.3; SCENES S3-05). */
export const QUIET_SECONDS = 4;

/**
 * The Scene 3 stage machine. Fixed sub-steps of 1/90 s from an
 * accumulator (S1 G.4: the order of events never depends on the frame
 * rate). Inputs from the lesson: `press()` (the dial step to "replay":
 * cue, tear, captures, shape change; the replay then holds at 1 min for
 * the scan), `next()` (play the next stretch: 1-3 min, 3-7.6 min, 7.6-17
 * min), `setCalm(on)`, `reset()` (the Scene 3 replay: back to READY at
 * clot time 0, tear closed, no catches, empty log; callable in any stage,
 * idempotent, no allocation; keeps `calm`, which is the caller's input).
 * Read: `state`.
 *
 * @param {{ K?: number, calmResume?: 'restart' | 'resume',
 *   onReset?: () => void }} [options]
 *   calmResume: what a calm view during a stretch does on return -
 *   'restart' plays the stretch again from its start after 1.0 s of still
 *   first frame (SCENES S3-05, rule 4; the default) or 'resume' (S1 G.4).
 *   onReset: called at the end of every `reset()` (the owner of the
 *   capture lanes clears them there).
 */
export function createClotStages(options = {}) {
	const K = options.K || K_DEFAULT;
	const calmResume = options.calmResume || 'restart';
	const onReset = typeof options.onReset === 'function' ? options.onReset : null;
	const curves = {};
	const state = {
		stage: 'READY',
		/** Time in the current stage, shown seconds. */
		stageT: 0,
		/** Clot time, minutes of the laboratory model. */
		T: 0,
		/** Index of the stretch playing (-1 none) and whether it holds. */
		stretch: -1,
		holding: false,
		/** Tear opening 0..1 (authored, 3 s) and cue 0..1. */
		cue: 0,
		tear: 0,
		/** Capture: seconds since the captures began; catches done. */
		captureT: 0,
		caught: 0,
		/** Shape change of the caught platelets 0..1 (F-018). */
		activation: 0,
		/** Clock-label key (S1 G.6). */
		labelKey: 'slowMotion',
		/** The flow must be hidden (dG = 0, still haze): the replay. */
		flowHidden: false,
		/** Flow q for the gauge and the sound; 'q' of the stream. */
		q: 1,
		/** Quiet after the red stage; "next" live when 0 after occlusion. */
		quiet: 0,
		nextLive: false,
		calm: false,
		/** Seconds of still first frame after a calm view (SCENES rule 4). */
		stillHold: 0,
		/** Log of stage entries [{ stage, t }] for audits (A-14). */
		log: [],
		time: 0,
		curves,
	};
	const stopShown = CAPTURE.stopRealSeconds * K;
	let acc = 0;
	let stretchStartT = 0;
	let stretchShown = 0;

	function enter(stage) {
		state.stage = stage;
		state.stageT = 0;
		state.labelKey = LABEL_OF[stage];
		state.log.push({ stage, t: state.time, T: state.T });
	}

	/** Catch time of capture i, seconds after the captures begin. */
	function catchTime(i) {
		return (CAPTURE.spreadSeconds * i) / Math.max(1, CAPTURE.count - 1);
	}

	function startStretch(k) {
		state.stretch = k;
		state.holding = false;
		stretchStartT = CLOT_STRETCHES[k].from;
		stretchShown = 0;
		state.T = stretchStartT;
	}

	function stageForT(T) {
		if (T >= CLOT_T.closed) return 'OCCLUDED';
		if (T > CLOT_T.sizeable) return 'RED';
		if (T > CLOT_T.fibrin) return 'FIBRIN';
		if (T > CLOT_T.firstBuild) return 'PLUG';
		return 'ACTIVATE';
	}

	function tick(h) {
		state.time += h;
		state.stageT += h;
		switch (state.stage) {
			case 'CUE':
				state.cue = Math.min(1, state.stageT / TEAR.cueSeconds);
				if (state.stageT >= TEAR.cueSeconds) enter('TEAR');
				break;
			case 'TEAR':
				state.tear = smooth01(state.stageT / TEAR.openSeconds);
				if (state.stageT >= TEAR.openSeconds) {
					state.tear = 1;
					state.captureT = 0;
					enter('CAPTURE');
				}
				break;
			case 'CAPTURE': {
				state.captureT += h;
				let c = 0;
				for (let i = 0; i < CAPTURE.count; i++)
					if (state.captureT >= catchTime(i)) c++;
				state.caught = c;
				// All stopped: the replay clock starts, the label first.
				if (state.captureT >= catchTime(CAPTURE.count - 1) + stopShown) {
					startStretch(0);
					state.flowHidden = true;
					enter('ACTIVATE');
				}
				break;
			}
			default:
				break;
		}
		if (state.stretch >= 0 && !state.holding) {
			if (state.stillHold > 0) {
				state.stillHold = Math.max(0, state.stillHold - h);
			} else {
				const s = CLOT_STRETCHES[state.stretch];
				stretchShown = Math.min(s.seconds, stretchShown + h);
				state.T = s.from + ((s.to - s.from) * stretchShown) / s.seconds;
				if (stretchShown >= s.seconds) {
					state.T = s.to;
					state.holding = true;
				}
				const st = stageForT(state.T);
				if (st !== state.stage && CLOT_STAGES.indexOf(st) > CLOT_STAGES.indexOf(state.stage))
					enter(st);
			}
		}
		// Shape change: over about 1 s shown, starting 0.2 s after the
		// replay label appeared (the label changes BEFORE the shape, A-14).
		if (state.stretch === 0)
			state.activation = smooth01(
				(stretchShown - 0.2) / CAPTURE.activateSeconds,
			);
		else if (state.stretch > 0) state.activation = 1;
		if (state.stage === 'OCCLUDED') {
			if (state.quiet > 0) {
				state.quiet = Math.max(0, state.quiet - h);
				if (state.quiet === 0) state.nextLive = true;
			}
		}
		clotCurves(state.T, curves);
		state.q = state.stretch >= 0 ? curves.q : 1;
	}

	const machine = {
		state,
		/** Capture stop time in shown seconds (1 ms real x K, F-101). */
		stopShown,
		catchTime,
		/** The dial step to "replay" (S3-03): cue, tear, captures. */
		press() {
			if (state.stage !== 'READY') return false;
			enter('CUE');
			return true;
		},
		/** Play the next stretch (after the scan; S3-04; S3-05). */
		next() {
			if (state.stretch < 0 || !state.holding) return false;
			if (state.stretch >= CLOT_STRETCHES.length - 1) return false;
			const k = state.stretch + 1;
			state.holding = false;
			state.stretch = k;
			stretchStartT = CLOT_STRETCHES[k].from;
			stretchShown = 0;
			if (k === CLOT_STRETCHES.length - 1) state.quiet = QUIET_SECONDS;
			return true;
		},
		/** Is a stretch waiting for `next()`? */
		get waiting() {
			return state.stretch >= 0 && state.holding && state.stretch < CLOT_STRETCHES.length - 1;
		},
		update(dt) {
			if (state.calm || !(dt > 0)) return;
			acc += dt > MAX_STEP_SECONDS ? MAX_STEP_SECONDS : dt;
			const h = 1 / 90;
			let n = 0;
			while (acc >= h && n < 9) {
				tick(h);
				acc -= h;
				n++;
			}
		},
		/** Calm view (RC-12): freezes every clock; on return a running
		 *  stretch restarts (or resumes) and the quiet is held in full. */
		setCalm(on) {
			on = !!on;
			if (on === state.calm) return;
			state.calm = on;
			if (on) return;
			if (state.stretch >= 0 && !state.holding && calmResume === 'restart') {
				stretchShown = 0;
				state.T = CLOT_STRETCHES[state.stretch].from;
				state.stillHold = 1.0;
			}
			if (state.stage === 'OCCLUDED' && !state.nextLive) state.quiet = QUIET_SECONDS;
		},
		/** Back to the built state (READY, T = 0, tear closed, no catches,
		 *  no stretch, quiet 0, empty log, clock 0): the replay of Scene 3.
		 *  Any stage, idempotent, no allocation; `calm` is kept. */
		reset() {
			state.stage = 'READY';
			state.stageT = 0;
			state.T = 0;
			state.stretch = -1;
			state.holding = false;
			state.cue = 0;
			state.tear = 0;
			state.captureT = 0;
			state.caught = 0;
			state.activation = 0;
			state.labelKey = LABEL_OF.READY;
			state.flowHidden = false;
			state.q = 1;
			state.quiet = 0;
			state.nextLive = false;
			state.stillHold = 0;
			state.log.length = 0;
			state.time = 0;
			acc = 0;
			stretchStartT = 0;
			stretchShown = 0;
			clotCurves(0, curves);
			if (onReset) onReset();
		},
		/** Set the clot time directly (screenshots, audits, Skip; G.4). The
		 *  stage follows T; the tear is open, captures done. */
		setT(T) {
			state.T = Math.max(0, Math.min(CLOT_T.closed, T));
			state.tear = 1;
			state.cue = 1;
			state.caught = CAPTURE.count;
			state.captureT = catchTime(CAPTURE.count - 1) + stopShown;
			state.stretch = 0;
			for (let k = 0; k < CLOT_STRETCHES.length; k++)
				if (state.T > CLOT_STRETCHES[k].from) state.stretch = k;
			state.holding = true;
			state.flowHidden = true;
			state.activation = 1;
			const st = stageForT(state.T);
			state.stage = st;
			state.labelKey = LABEL_OF[st];
			state.nextLive = st === 'OCCLUDED';
			clotCurves(state.T, curves);
			state.q = curves.q;
		},
	};
	clotCurves(0, curves);
	return machine;
}

/* ------------------------------------------------------------------ */
/* Clot instances: birth times and places, built once (S1 G.3)         */
/* ------------------------------------------------------------------ */

function sortByBirth(n, births, ...arrays) {
	const order = Array.from({ length: n }, (_, i) => i).sort(
		(x, y) => births[x] - births[y] || x - y,
	);
	const permute = (a, w) => {
		const c = a.slice();
		for (let i = 0; i < n; i++)
			for (let k = 0; k < w; k++) a[i * w + k] = c[order[i] * w + k];
	};
	permute(births, 1);
	for (const [a, w] of arrays) permute(a, w);
}

/** Clot time at which the mound scale reaches s (inverse of clotCurves). */
function timeOfScale(s) {
	if (s <= 0) return CLOT_T.firstBuild;
	if (s < S_FIBRIN)
		return CLOT_T.firstBuild + (s / S_FIBRIN) * (CLOT_T.fibrin - CLOT_T.firstBuild);
	return timeOfClosedShare(s * s * s);
}

/** Clot time at which the closed share reaches o (inverse of d(T)). */
function timeOfClosedShare(o) {
	const d = Math.sqrt(Math.max(0, 1 - Math.min(1, o)));
	if (d >= CLOT_D_SIZEABLE)
		return (
			CLOT_T.firstBuild +
			((1 - d) / (1 - CLOT_D_SIZEABLE)) * (CLOT_T.sizeable - CLOT_T.firstBuild)
		);
	return CLOT_T.sizeable + (1 - d / CLOT_D_SIZEABLE) * (CLOT_T.closed - CLOT_T.sizeable);
}

/** Point on the unit upper half-sphere (y >= 0) from two numbers. */
function hemi(u, v, out, k) {
	const y = u; // uniform in height = uniform area on a sphere
	const r = Math.sqrt(Math.max(0, 1 - y * y));
	const t = 2 * Math.PI * v;
	out[k] = r * Math.cos(t);
	out[k + 1] = y;
	out[k + 2] = r * Math.sin(t);
}

/**
 * Birth times (minutes) and places (clot frame, metres: x along the
 * stream, y out of the surface, z across) of every clot instance, sorted
 * by birth so that `count` = number born at T (S1 G.3; PERF_BUDGET D.3
 * condition 2: nothing hidden is submitted).
 *   platelets  activated platelets laid on the growing mound (F-107: pale
 *              first; fewer, layered, in the red stage)
 *   red        trapped red cells: a few in the sheltered pocket behind the
 *              mass from 12 min, the bulk when the flow collapses (F-107)
 *   fibrin     segments of a net with mostly three-way junctions, born
 *              from 3 min where the clot meets the wall first, then
 *              through and round the mass (F-106, F-109)
 * @param {{ tier?: string, seed?: number }} [options]
 */
export function buildClotSchedule(options = {}) {
	const counts = CLOT_COUNTS[options.tier || 'p100'] || CLOT_COUNTS.p100;
	const rng = createRng(((options.seed || 0) ^ 0x51c07) >>> 0);
	const M = CLOT_MOUND;
	const tmp = new Float64Array(3);

	// Activated platelets.
	const np = counts.platelets;
	const pBirth = new Float64Array(np);
	const pPos = new Float32Array(3 * np);
	const pRot = new Float32Array(4 * np);
	const paleShare = 0.85; // authored
	for (let i = 0; i < np; i++) {
		const u = (i + rng()) / np;
		const o0 = 1 - CLOT_D_SIZEABLE * CLOT_D_SIZEABLE;
		const o =
			u < paleShare
				? (u / paleShare) * o0
				: o0 + ((u - paleShare) / (1 - paleShare)) * (1 - o0);
		const Tb = Math.max(CLOT_T.firstBuild + 1e-3, timeOfClosedShare(o));
		const s = moundScale(Tb, 1 - Math.pow(openDiameter(Tb), 2));
		pBirth[i] = Tb;
		hemi(rng(), rng(), tmp, 0);
		const r = s * (0.92 + 0.08 * rng());
		pPos[3 * i] = tmp[0] * M.along * r;
		pPos[3 * i + 1] = tmp[1] * M.out * r;
		pPos[3 * i + 2] = tmp[2] * M.across * r;
		quat(rng(), rng(), rng(), pRot, 4 * i);
	}
	sortByBirth(np, pBirth, [pPos, 3], [pRot, 4]);

	// Trapped red cells.
	const nr = counts.red;
	const rBirth = new Float64Array(nr);
	const rPos = new Float32Array(3 * nr);
	const rRot = new Float32Array(4 * nr);
	const pocket = Math.round(nr * 0.1); // authored: "a few"
	for (let i = 0; i < nr; i++) {
		if (i < pocket) {
			// Sheltered pocket behind the mass: downstream, low.
			rBirth[i] = CLOT_T.pocketRed + (CLOT_T_FLOW_FALL - CLOT_T.pocketRed) * rng();
			const s = Math.cbrt(1 - Math.pow(openDiameter(rBirth[i]), 2));
			rPos[3 * i] = M.along * s * (0.7 + 0.5 * rng());
			rPos[3 * i + 1] = M.out * s * 0.25 * rng();
			rPos[3 * i + 2] = M.across * s * (rng() * 1.2 - 0.6);
		} else {
			rBirth[i] = CLOT_T_FLOW_FALL + (CLOT_T.closed - CLOT_T_FLOW_FALL) * rng();
			const s = Math.cbrt(1 - Math.pow(openDiameter(rBirth[i]), 2));
			hemi(rng(), rng(), tmp, 0);
			// The red part grows farther up- and downstream (F-107).
			const r = s * (0.95 + 0.1 * rng());
			rPos[3 * i] = tmp[0] * M.along * M.redAlong * r;
			rPos[3 * i + 1] = tmp[1] * M.out * r;
			rPos[3 * i + 2] = tmp[2] * M.across * r;
		}
		quat(rng(), rng(), rng(), rRot, 4 * i);
	}
	sortByBirth(nr, rBirth, [rPos, 3], [rRot, 4]);

	// Fibrin net: nodes inside the full-size mound, each joined to its
	// nearest neighbours up to three links (most junctions three-way).
	const nf = counts.fibrin;
	const nodes = nf + 8;
	const nPos = new Float64Array(3 * nodes);
	for (let i = 0; i < nodes; i++) {
		hemi(rng(), rng(), tmp, 0);
		const r = Math.cbrt(rng()) * 1.05; // uniform in the volume, a little round it
		nPos[3 * i] = tmp[0] * M.along * r;
		nPos[3 * i + 1] = tmp[1] * M.out * r;
		nPos[3 * i + 2] = tmp[2] * M.across * r;
	}
	const degree = new Uint8Array(nodes);
	const edges = [];
	const cell = 0.25;
	const grid = new Map();
	const key = (x, y, z) =>
		`${Math.floor(x / cell)},${Math.floor(y / cell)},${Math.floor(z / cell)}`;
	for (let i = 0; i < nodes; i++) {
		const k = key(nPos[3 * i], nPos[3 * i + 1], nPos[3 * i + 2]);
		let l = grid.get(k);
		if (!l) grid.set(k, (l = []));
		l.push(i);
	}
	const near = [];
	for (let i = 0; i < nodes && edges.length < 2 * nf; i++) {
		if (degree[i] >= 3) continue;
		near.length = 0;
		const cx = Math.floor(nPos[3 * i] / cell);
		const cy = Math.floor(nPos[3 * i + 1] / cell);
		const cz = Math.floor(nPos[3 * i + 2] / cell);
		for (let dx = -1; dx <= 1; dx++)
			for (let dy = -1; dy <= 1; dy++)
				for (let dz = -1; dz <= 1; dz++) {
					const l = grid.get(`${cx + dx},${cy + dy},${cz + dz}`);
					if (!l) continue;
					for (const j of l) {
						if (j <= i || degree[j] >= 3) continue;
						const ex = nPos[3 * j] - nPos[3 * i];
						const ey = nPos[3 * j + 1] - nPos[3 * i + 1];
						const ez = nPos[3 * j + 2] - nPos[3 * i + 2];
						near.push([ex * ex + ey * ey + ez * ez, j]);
					}
				}
		near.sort((a, b) => a[0] - b[0]);
		for (const [, j] of near) {
			if (degree[i] >= 3 || edges.length >= 2 * nf) break;
			if (degree[j] >= 3) continue;
			edges.push(i, j);
			degree[i]++;
			degree[j]++;
		}
	}
	const ne = edges.length / 2;
	const fBirth = new Float64Array(ne);
	const fA = new Float32Array(3 * ne);
	const fB = new Float32Array(3 * ne);
	let junctions = 0;
	let three = 0;
	for (let i = 0; i < nodes; i++)
		if (degree[i] >= 2) {
			junctions++;
			if (degree[i] === 3) three++;
		}
	for (let e = 0; e < ne; e++) {
		const i = edges[2 * e];
		const j = edges[2 * e + 1];
		for (let k = 0; k < 3; k++) {
			fA[3 * e + k] = nPos[3 * i + k];
			fB[3 * e + k] = nPos[3 * j + k];
		}
		// Normalised place: radius in the mound and height out of the wall.
		const mx = (fA[3 * e] + fB[3 * e]) / 2 / M.along;
		const my = (fA[3 * e + 1] + fB[3 * e + 1]) / 2 / M.out;
		const mz = (fA[3 * e + 2] + fB[3 * e + 2]) / 2 / M.across;
		const rho = Math.sqrt(mx * mx + my * my + mz * mz);
		// Wall first, then through and round the mass (F-106): an authored
		// wave from 3 min up to 17 min by height, never before the mound
		// has reached the segment.
		const wave = CLOT_T.fibrin + (CLOT_T.closed - 0.5 - CLOT_T.fibrin) * Math.min(1, my * 0.85 + 0.1 * rng());
		fBirth[e] = Math.min(CLOT_T.closed - 0.05, Math.max(wave, timeOfScale(Math.min(1, rho))));
	}
	sortByBirth(ne, fBirth, [fA, 3], [fB, 3]);

	return {
		counts: { platelets: np, red: nr, fibrin: ne },
		platelets: { birth: pBirth, pos: pPos, rot: pRot },
		red: { birth: rBirth, pos: rPos, rot: rRot },
		fibrin: {
			birth: fBirth,
			a: fA,
			b: fB,
			junctions,
			threeWayShare: junctions ? three / junctions : 0,
		},
		/** Number born at clot time T in a sorted birth array. */
		born(births, T) {
			let lo = 0;
			let hi = births.length;
			while (lo < hi) {
				const mid = (lo + hi) >> 1;
				if (births[mid] <= T) lo = mid + 1;
				else hi = mid;
			}
			return lo;
		},
	};
}

/** Uniform random unit quaternion from three numbers. */
function quat(u1, u2, u3, out, k) {
	const a = Math.sqrt(1 - u1);
	const b = Math.sqrt(u1);
	out[k] = a * Math.sin(2 * Math.PI * u2);
	out[k + 1] = a * Math.cos(2 * Math.PI * u2);
	out[k + 2] = b * Math.sin(2 * Math.PI * u3);
	out[k + 3] = b * Math.cos(2 * Math.PI * u3);
}

/** Labels of Scene 3 (S1 G.6): numbers, formatted by the strip. */
export function clotLabels(K = K_DEFAULT) {
	return {
		replayFactor: REPLAY.factor,
		replayFactorLabel: Math.round(REPLAY.factor),
		stretchFactors: REPLAY.stretchFactors,
		labMinutes: CLOT_T.closed,
		K,
		captureStopShownSeconds: CAPTURE.stopRealSeconds * K,
		fibrinDrawFactor: fibrinDrawFactor(),
		flowFallShownSeconds:
			((CLOT_T.closed - CLOT_T_FLOW_FALL) * 60) /
			REPLAY.stretchFactors[REPLAY.stretchFactors.length - 1],
	};
}
