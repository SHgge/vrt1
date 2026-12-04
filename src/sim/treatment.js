/**
 * @file Scene 4: tube, balloon, mesh tube - the treatment state and the
 * return of the flow (owner: hemodynamics-sim-engineer; S1 F.4; F-042,
 * F-114, F-115, F-123, F-125, F-127, F-155, F-161).
 *
 *   BLOCKED -> WIRE_ADVANCING -> WIRE_ACROSS -> BALLOON_UP -> BALLOON_DOWN
 *   -> STENT_UP -> STENT_IN -> CONTRAST -> DONE
 *
 * No blood moves in the 100x model (S1 F.4: it would cross the 1.8 m model
 * in 0.13 s). q drives only the gauge, the flow sound and the contrast
 * front on the life-size screen. Scene 4 is never "real time": the clock
 * label is 'stepsShortened' throughout (review FM-03, A-15). The flow
 * indicator holds a third value besides numbers, 'notMeasured', from the
 * first deflation until the contrast run (review FM-07).
 *
 *   const t = createTreatment({ ending: 'call' });
 *   t.holdAdvance(dt) / t.forkResolved(ok)   wire (lesson owns the forks)
 *   t.setGauge(g)  (0..1 needle, from src/core) during BALLOON_UP / STENT_UP
 *   t.inflate() / t.deflate() / t.loadStent() / t.withdraw() / t.contrast()
 *   t.update(dt); read t.state
 */
import {
	LESION_LUMEN_SHARE,
	LUMEN_R0_MM,
	MAX_STEP_SECONDS,
	REMODEL_LIMIT,
	REOPEN_MINUTES,
	TREATMENT,
} from './params.js';
import { muscleLoss } from './clot.js';
import { smooth01 } from './flow.js';

export const TREATMENT_STATES = Object.freeze([
	'BLOCKED',
	'WIRE_ADVANCING',
	'WIRE_ACROSS',
	'BALLOON_UP',
	'BALLOON_DOWN',
	'STENT_UP',
	'STENT_IN',
	'CONTRAST',
	'DONE',
]);

/** Plaque area at age 52 as a share of the healthy lumen area: 0.7 / 0.6
 *  (S1 F.4), kept when the stent pushes the wall out (F-123). */
export const PLAQUE_AREA_SHARE = 0.7 / (1 - REMODEL_LIMIT);

/** Flow grade of F-127 for a flow q while the contrast runs (authored). */
export function flowGrade(q) {
	const g = TREATMENT.gradeAt;
	if (q < g[0]) return 0;
	if (q < g[1]) return 1;
	if (q < g[2]) return 2;
	return 3;
}

/**
 * @param {{ ending?: 'call' | 'wait' }} [options] the S3-06 choice: sets
 *   the authored time of reopening for the muscle-loss picture (FACTS
 *   rulings item 3: two sizes, both survive, no number shown)
 */
export function createTreatment(options = {}) {
	const ending = options.ending === 'wait' ? 'wait' : 'call';
	const state = {
		state: 'BLOCKED',
		stateT: 0,
		/** Wire tip: stretch index 0..2 and progress 0..1 in it. */
		wireStretch: 0,
		wireProgress: 0,
		wireAtFork: false,
		/** Gauge 0..1 (needle) and the balloon / stent radius, mm. */
		gauge: 0,
		balloonRmm: 0,
		stentRmm: 0,
		stentOpen: false,
		/** Lumen at the lesion, mm, and the inner elastic sheet, mm. */
		lumenRmm: 0,
		ielRmm: LUMEN_R0_MM * Math.sqrt(1 / (1 - REMODEL_LIMIT)),
		plaqueAreaShare: PLAQUE_AREA_SHARE,
		/** Flow q (0..1) or null while 'notMeasured'; indicator key. */
		q: 0,
		indicator: 'grade0',
		grade: 0,
		/** Contrast front beyond the block, mm (life size). */
		frontMm: 0,
		labelKey: 'stepsShortened',
		magnification: TREATMENT.magnification,
		ending,
		/** Muscle saved / dead in the outlined region (S4-06 diagram). */
		muscleDead: muscleLoss(REOPEN_MINUTES[ending]),
		log: [],
		time: 0,
	};
	let acc = 0;
	const fullR = TREATMENT.stentDiameterMm / 2;
	function enter(name) {
		state.state = name;
		state.stateT = 0;
		state.log.push({ state: name, t: state.time });
	}
	function tick(h) {
		state.time += h;
		state.stateT += h;
		switch (state.state) {
			case 'BALLOON_UP':
				state.balloonRmm = fullR * Math.min(1, state.gauge);
				state.q = 0; // "for these seconds the artery is completely closed"
				state.indicator = 'grade0';
				break;
			case 'STENT_UP':
				state.stentRmm = Math.max(state.stentRmm, fullR * Math.min(1, state.gauge));
				state.stentOpen = state.stentRmm >= fullR * 0.98;
				break;
			case 'CONTRAST': {
				const f = smooth01(state.stateT / TREATMENT.flowReturnSeconds);
				state.q = f;
				state.grade = flowGrade(f);
				state.indicator = `grade${state.grade}`;
				state.frontMm = Math.min(
					TREATMENT.contrastFillMm,
					state.frontMm + TREATMENT.meanVelocityMmS * f * h,
				);
				if (f >= 1 && state.frontMm >= TREATMENT.contrastFillMm) enter('DONE');
				break;
			}
			default:
				break;
		}
	}
	const t = {
		state,
		/** Hold "advance": the wire moves at one fixed speed (S4-03). */
		holdAdvance(dt) {
			if (state.state === 'BLOCKED') enter('WIRE_ADVANCING');
			if (state.state !== 'WIRE_ADVANCING' || state.wireAtFork) return;
			state.wireProgress = Math.min(1, state.wireProgress + dt / TREATMENT.wireStretchSeconds);
			if (state.wireProgress >= 1) {
				if (state.wireStretch >= TREATMENT.wireStretches - 1) {
					state.lumenRmm = 0.18; // the wire is through the clot (F-125)
					enter('WIRE_ACROSS');
				} else state.wireAtFork = true;
			}
		},
		/** The fork choice: right goes on, wrong slides back to the fork. */
		forkResolved(correct) {
			if (!state.wireAtFork) return;
			if (correct) {
				state.wireAtFork = false;
				state.wireStretch++;
				state.wireProgress = 0;
			} else state.wireProgress = 0.85;
		},
		setGauge(g) {
			state.gauge = Math.max(0, Math.min(1, g));
		},
		inflate() {
			if (state.state === 'WIRE_ACROSS' || state.state === 'BALLOON_DOWN') enter('BALLOON_UP');
			else if (state.state === 'STENT_IN') return;
		},
		deflate() {
			if (state.state !== 'BALLOON_UP') return;
			// A channel is open; its flow is not computed (M-18): 'notMeasured'.
			state.lumenRmm = Math.max(state.lumenRmm, state.balloonRmm * 0.7);
			state.balloonRmm = 0;
			state.q = null;
			state.indicator = 'notMeasured';
			enter('BALLOON_DOWN');
		},
		loadStent() {
			if (state.state === 'BALLOON_DOWN') enter('STENT_UP');
		},
		withdraw() {
			if (state.state !== 'STENT_UP') return;
			state.lumenRmm = state.stentRmm;
			// The plaque area is kept; the wall moves outward (F-123).
			const lumenShare = Math.pow(state.lumenRmm / LUMEN_R0_MM, 2);
			state.ielRmm = LUMEN_R0_MM * Math.sqrt(lumenShare + PLAQUE_AREA_SHARE);
			enter('STENT_IN');
		},
		contrast() {
			if (state.state !== 'STENT_IN') return;
			state.frontMm = 0;
			enter('CONTRAST');
		},
		update(dt) {
			if (!(dt > 0)) return;
			acc += dt > MAX_STEP_SECONDS ? MAX_STEP_SECONDS : dt;
			const h = 1 / 90;
			let n = 0;
			while (acc >= h && n < 9) {
				tick(h);
				acc -= h;
				n++;
			}
		},
	};
	state.lumenRmm = 0;
	state.lesionLumenShareBefore = LESION_LUMEN_SHARE;
	return t;
}

/** A-15 on a fresh machine: q = 0 while the balloon is up; 'notMeasured'
 *  from the first deflation to the contrast run; plaque area kept; lumen
 *  healthy within 2 %; ends at grade 3; never "real time". */
export function auditTreatment() {
	const t = createTreatment();
	const H = 1 / 90;
	let ok = true;
	const fails = [];
	for (let i = 0; i < 90 * 20 && t.state.state !== 'WIRE_ACROSS'; i++) {
		t.holdAdvance(H);
		if (t.state.wireAtFork) t.forkResolved(true);
	}
	t.inflate();
	t.setGauge(1);
	for (let i = 0; i < 270; i++) {
		t.update(H);
		if (t.state.q !== 0) ok = false;
	}
	if (!ok) fails.push('q not 0 while balloon up');
	t.deflate();
	t.loadStent();
	for (let i = 0; i < 360; i++) {
		t.update(H);
		if (t.state.indicator !== 'notMeasured') fails.push('indicator');
	}
	t.withdraw();
	const lumenShare = Math.pow(t.state.lumenRmm / LUMEN_R0_MM, 2);
	const plaqueAfter = Math.pow(t.state.ielRmm / LUMEN_R0_MM, 2) - lumenShare;
	if (Math.abs(plaqueAfter / PLAQUE_AREA_SHARE - 1) > 0.01) fails.push('plaque area');
	if (Math.abs(lumenShare - 1) > 0.02) fails.push('lumen');
	t.contrast();
	let fillS = null;
	for (let i = 0; i < 90 * 10 && t.state.state !== 'DONE'; i++) {
		t.update(H);
		if (fillS === null && t.state.frontMm >= 80) fillS = t.state.stateT;
	}
	if (t.state.grade !== 3) fails.push('grade');
	if (t.state.labelKey !== 'stepsShortened') fails.push('label');
	return {
		pass: fails.length === 0,
		fails,
		order: t.state.log.map((l) => l.state),
		ielRmmAfter: Math.round(t.state.ielRmm * 1000) / 1000,
		contrastFillSeconds: fillS,
		muscleDead: { call: muscleLoss(REOPEN_MINUTES.call), wait: muscleLoss(REOPEN_MINUTES.wait) },
	};
}

/** Scene 4 helper: the treatment state with its labels (no meshes: the
 *  100x model, the screen and the tools are src/bio and src/core). */
export function createScene4Flow(options = {}) {
	const treatment = createTreatment(options);
	return {
		treatment,
		labels: {
			magnification: TREATMENT.magnification,
			clockKey: 'stepsShortened',
			balloonHoldSeconds: TREATMENT.balloonHoldSeconds,
			flowReturnSeconds: TREATMENT.flowReturnSeconds,
		},
		update(dt) {
			treatment.update(dt);
		},
		dispose() {},
	};
}
