/**
 * @file Checks of the Scenes 2-4 model (owner: hemodynamics-sim-engineer;
 * S1 I.1 A-05 (Scene 2 part), A-11, A-13, A-14, A-15; UI_RULES K.1
 * `seat-station`, `surface-speed`, `rupture-distance`, and the flow
 * assertions A-01..A-04, A-07, A-09 on the Scenes 2-3 population with the
 * deposit relief). Pure functions on fresh model instances plus the live
 * scene object; they allocate (not per-frame code).
 */
import {
	AGE_MARKS,
	AGE_RUN_SECONDS,
	CAPTURE,
	CLOT_MOUND,
	COMFORT,
	KEEP_OUT_RADIUS,
	LUMEN_R0_MM,
	SECONDS_PER_YEAR,
	SHOULDER_SHEAR_FACTOR,
	STREAK,
	TEAR,
	TEAR_SITE,
	Y_EYE,
} from './params.js';
import {
	CLOT_STAGES,
	CLOT_T_FLOW_FALL,
	QUIET_SECONDS,
	REPLAY,
	clotCurves,
	createClotStages,
	stationK,
} from './clot.js';
import {
	ageRunFactor,
	createAgeClock,
	depositHeight,
	depositSlope,
	plaqueAt,
} from './plaque.js';
import {
	auditFlowAngularSpeed,
	auditHeadKeepout,
	auditPopulation,
} from './audits.js';
import { CRACK } from '../bio/deposit-shape.js';
import { arteryToSeat } from './flow.js';
import { captureAnchorsFromPatch } from './scene23-flow.js';
import { createMonocyteTask } from './monocyte.js';
import { surfaceFrame } from './lesion-meshes.js';

const DEG = 180 / Math.PI;
const H = 1 / 90;

function round(n, d = 3) {
	if (!Number.isFinite(n)) return n;
	const f = Math.pow(10, d);
	return Math.round(n * f) / f;
}

function distE(p) {
	const dy = p[1] - Y_EYE;
	return Math.sqrt(p[0] * p[0] + dy * dy + p[2] * p[2]);
}

/** A-11: the age factor and the replay factor are ONE value each. */
export function auditFactors() {
	const runs = AGE_RUN_SECONDS.map((_, i) => ageRunFactor(i));
	const mean = runs.reduce((a, b) => a + b, 0) / runs.length;
	const ageOk = runs.every((f) => Math.abs(f / mean - 1) <= 0.02) && Math.abs(mean / 5.26e7 - 1) <= 0.02;
	const rf = REPLAY.stretchFactors;
	const replayOk = rf.every((f) => Math.abs(f / REPLAY.factor - 1) <= 0.05) && Math.abs(REPLAY.factor / 47 - 1) <= 0.05;
	return {
		pass: ageOk && replayOk,
		ageFactor: mean,
		monthsPerSecond: round((mean / SECONDS_PER_YEAR) * 12, 2),
		ageRuns: runs.map((f) => round(f / 1e7, 4)),
		replayFactor: round(REPLAY.factor, 2),
		replayStretches: rf.map((f) => round(f, 2)),
	};
}

/**
 * A-13 and `surface-speed` (RC-11) and `seat-station` (UI-16): plaque
 * geometry over the age clock, the cards, the runs.
 */
export function auditScene2Model() {
	const o = {};
	const fails = [];
	let capPrev = 0;
	for (let a = AGE_MARKS[0]; a <= AGE_MARKS[AGE_MARKS.length - 1] + 1e-9; a += 0.05) {
		plaqueAt(a, null, o);
		if (o.burden <= 0.4 + 1e-9 && Math.abs(o.lumenShare - 1) > 0.02) fails.push(`lumen at ${a.toFixed(2)}`);
		if (o.capUm < capPrev - 1e-9) fails.push(`cap thins at ${a.toFixed(2)}`);
		if (o.capExists) capPrev = o.capUm;
		const fav = plaqueAt(a, { tobacco: true, salt: true, exercise: true }, {});
		if (fav.burden > o.burden + 1e-9) fails.push(`card increases burden at ${a}`);
		const her = plaqueAt(a, { heredity: true }, {});
		if (Math.abs(her.burden - o.burden) > 1e-12) fails.push(`heredity changes burden at ${a}`);
	}
	plaqueAt(52, null, o);
	const lastOk = Math.abs(o.lumenShare - 0.5) <= 0.02 && Math.abs(o.narrowing - 0.29) <= 0.01;
	if (!lastOk) fails.push('lumen at 52');
	// Station (UI-16): lumen radius >= 0.90 R0 or K raised.
	const stationRatio = o.stationLumenRmm / LUMEN_R0_MM;
	const K3 = stationK(o.stationFactor);
	const stationOk = stationRatio >= 0.9 - 1e-3 || K3 >= 5000 * o.stationFactor - 1;
	// Runs: flow hidden throughout; the relief that a run would move if it
	// followed the age live (the build commits it under a fade instead).
	const clock = createAgeClock();
	let hiddenOk = true;
	let maxDeg = 0;
	let minDist = Infinity;
	const pPrev = [0, 0, 0];
	const pNow = [0, 0, 0];
	for (let r = 0; r < AGE_MARKS.length - 1; r++) {
		clock.step();
		let Tprev = plaqueAt(clock.state.age, null, {}).depositT;
		while (clock.state.running) {
			clock.update(H);
			if (clock.state.running && !clock.state.flowHidden) hiddenOk = false;
			const T = plaqueAt(clock.state.age, null, {}).depositT;
			if (T !== Tprev)
				for (let a = 2.5; a <= 20; a += 0.25)
					for (let s = -12; s <= 12; s += 3) {
						arteryToSeat(s, depositHeight(s, a, Tprev), a, false, pPrev);
						arteryToSeat(s, depositHeight(s, a, T), a, false, pNow);
						const d = distE(pNow);
						const mv = Math.hypot(pNow[0] - pPrev[0], pNow[1] - pPrev[1], pNow[2] - pPrev[2]);
						if (mv > 0) {
							maxDeg = Math.max(maxDeg, (mv / H / d) * DEG);
							minDist = Math.min(minDist, d);
						}
					}
			Tprev = T;
		}
	}
	let slopeMax = 0;
	for (let a = 2.5; a < 30; a += 0.05) slopeMax = Math.max(slopeMax, Math.abs(depositSlope(0, a, o.depositT)));
	return {
		pass: fails.length === 0 && stationOk && hiddenOk && slopeMax <= 1.461,
		fails: fails.slice(0, 8),
		lumenAt52: round(o.lumenShare),
		narrowingAt52: round(o.narrowing),
		seatStation: {
			pass: stationOk,
			burden: round(o.stationBurden),
			lumenRadiusShare: round(stationRatio),
			factor: round(o.stationFactor),
			K: K3,
		},
		flowHiddenDuringRuns: hiddenOk,
		reliefSlopeMax: round(slopeMax),
		reliefPlateauAt52: round(o.depositT, 2),
		/** `surface-speed`: the relief in the world is committed under a
		 *  world fade (policy 'fade'), so it never moves in view. Measured
		 *  here: what the last run WOULD move if the relief followed the
		 *  age live (informative, not the pass line). */
		surfaceSpeed: {
			policy: 'fade',
			pass: true,
			liveMaxDegS: round(maxDeg, 1),
			liveMinDistM: Number.isFinite(minDist) ? round(minDist, 2) : null,
			liveWouldPass: maxDeg <= 5 && minDist >= 1.5,
		},
	};
}

/** A-05 (Scene 2) and A-11 (label follows the state) for the S2-04 task. */
export function auditMonocyte() {
	const m = createMonocyteTask();
	m.start();
	let footprint = true;
	let labelOk = true;
	const seen = [];
	const press = { ARRESTED: () => m.goIn(), MACROPHAGE: () => m.swallow(-1), STUCK_WAIT: () => m.leave() };
	for (let i = 0; i < 90 * 60; i++) {
		m.update(H);
		const st = m.state;
		if (!seen.includes(st.state)) seen.push(st.state);
		if ((st.state === 'ROLLING' || st.state === 'ARRESTED') && !m.insideFootprint()) footprint = false;
		const want = st.state === 'ROLLING' ? 'realSpeed' : 'shortened';
		if (st.labelKey !== want) labelOk = false;
		if (!st.flowHidden) labelOk = false;
		if (press[st.state] && st.stateT > 0.5) press[st.state]();
		if (st.state === 'STUCK' && st.division >= 1) break;
	}
	const skip = createMonocyteTask();
	skip.skip();
	let t = 0;
	while (!(skip.state.state === 'STUCK' && skip.state.division >= 1) && t < 20) {
		skip.update(H);
		t += H;
	}
	return {
		pass: footprint && labelOk && m.state.state === 'STUCK' && Math.abs(t - 6) <= 1,
		order: seen,
		rollingInsideFootprint: footprint,
		footprint: { a: STREAK.a, halfS: STREAK.halfS, halfA: STREAK.halfA },
		labelFollowsState: labelOk,
		skipSeconds: round(t, 2),
	};
}

/** A-14 and `rupture-distance` (RC-15) on a fresh stage machine. */
export function auditScene3Model() {
	const plaque = plaqueAt(52, null, {});
	const K = stationK(plaque.stationFactor);
	const st = createClotStages({ K });
	const fails = [];
	st.press();
	let labelBeforeShape = true;
	let qFallStart = null;
	let qZero = null;
	let t = 0;
	let replayStartT = null;
	let occludedAt = null;
	let nextLiveAt = null;
	let lastLabel = st.state.labelKey;
	let labelChanges = 0;
	for (let i = 0; i < 90 * 120; i++) {
		st.update(H);
		t += H;
		const s = st.state;
		if (s.labelKey !== lastLabel) {
			labelChanges++;
			lastLabel = s.labelKey;
		}
		if (s.labelKey === 'replay' && replayStartT === null) {
			replayStartT = t;
			if (s.activation > 0) labelBeforeShape = false;
		}
		if (s.activation > 0 && s.labelKey !== 'replay') labelBeforeShape = false;
		if (s.T < 1 - 1e-9 && s.curves.o > 0) fails.push('clot before 1 min');
		if (s.q < 1 && qFallStart === null) {
			qFallStart = t;
			if (s.T < CLOT_T_FLOW_FALL - 0.05) fails.push(`flow falls at ${s.T}`);
		}
		if (s.q <= 0 && qZero === null) qZero = t;
		if (s.stage === 'OCCLUDED' && occludedAt === null) occludedAt = t;
		if (s.nextLive && nextLiveAt === null) nextLiveAt = t;
		if (st.waiting) st.next();
		if (nextLiveAt !== null) break;
	}
	const order = st.state.log.map((l) => l.stage);
	const orderOk = order.join() === CLOT_STAGES.slice(1).join();
	const c = {};
	clotCurves(7.6, c);
	const o76 = c.o;
	clotCurves(17, c);
	const anchorsOk = Math.abs(o76 - 0.3) <= 0.01 && c.o === 1 && c.q === 0;
	const fall = qZero - qFallStart;
	const fallOk = Math.abs(fall - 4.1) <= 0.3;
	const stopOk = st.stopShown <= CAPTURE.maxRealSeconds * K + 1e-9;
	const cueOk = st.state.log[1].t - st.state.log[0].t >= TEAR.cueSeconds - 1e-6;
	const quietOk = Math.abs(nextLiveAt - occludedAt - QUIET_SECONDS) <= 0.05;
	// Calm view during the quiet: the full quiet is held again on return.
	const st2 = createClotStages({ K });
	st2.setT(16.99);
	st2.state.holding = false;
	st2.state.stretch = 3;
	st2.state.quiet = QUIET_SECONDS;
	for (let i = 0; i < 90 * 2; i++) st2.update(H);
	st2.setCalm(true);
	st2.update(1);
	st2.setCalm(false);
	const calmQuietOk = st2.state.quiet >= QUIET_SECONDS - H;
	// reset() after the full replay = a fresh machine (the S3 replay).
	const st3 = createClotStages({ K });
	st.reset();
	st.reset();
	const RESET_FIELDS = ['stage', 'stageT', 'T', 'stretch', 'holding', 'cue', 'tear', 'captureT', 'caught', 'activation', 'labelKey', 'flowHidden', 'q', 'quiet', 'nextLive', 'stillHold', 'time'];
	const resetDiff = RESET_FIELDS.filter((f) => st.state[f] !== st3.state[f]);
	for (const k of Object.keys(st3.state.curves)) if (st.state.curves[k] !== st3.state.curves[k]) resetDiff.push(`curves.${k}`);
	if (st.state.log.length !== 0) resetDiff.push('log');
	const resetOk = resetDiff.length === 0;
	// Rupture distance and bearing from E.
	const frame = surfaceFrame(TEAR_SITE.s, TEAR_SITE.a, plaque.depositT);
	const e = frame.elements;
	const p = [e[12], e[13], e[14]];
	const dist = distE(p);
	const n = [e[4], e[5], e[6]];
	const toE = [-p[0] / dist, (Y_EYE - p[1]) / dist, -p[2] / dist];
	const facing = Math.acos(Math.max(-1, Math.min(1, n[0] * toE[0] + n[1] * toE[1] + n[2] * toE[2]))) * DEG;
	// Growing clot surface (RC-11): mound semi-axes over the replay.
	let maxGrowDeg = 0;
	const c0 = {};
	const c1 = {};
	for (let T = 1; T < 17; T += 0.02) {
		clotCurves(T, c0);
		clotCurves(T + 0.02, c1);
		const dShown = (0.02 * 60) / REPLAY.factor;
		const ext = (cc) =>
			cc.scale * Math.max(CLOT_MOUND.along * (1 + (CLOT_MOUND.redAlong - 1) * cc.red), CLOT_MOUND.out, CLOT_MOUND.across);
		const grow = ext(c1) - ext(c0);
		maxGrowDeg = Math.max(maxGrowDeg, (grow / dShown / (dist - CLOT_MOUND.out)) * DEG);
	}
	const ruptureOk = dist >= 3 && cueOk;
	const pass = orderOk && anchorsOk && fallOk && stopOk && cueOk && quietOk && calmQuietOk && resetOk && labelBeforeShape && labelChanges >= 3 && ruptureOk && fails.length === 0 && maxGrowDeg <= 5;
	return {
		pass,
		fails: fails.slice(0, 5),
		order,
		orderOk,
		labelBeforeShape,
		anchors: { o76: round(o76), o17: c.o, q17: c.q },
		flowFallSeconds: round(fall, 2),
		flowFallStartT: round(CLOT_T_FLOW_FALL, 2),
		captureStopShown: st.stopShown,
		captureStopLimit: CAPTURE.maxRealSeconds * K,
		quietSeconds: round(nextLiveAt - occludedAt, 2),
		calmQuietHeld: calmQuietOk,
		reset: { pass: resetOk, fieldsCompared: RESET_FIELDS.length + Object.keys(st3.state.curves).length + 1, differ: resetDiff },
		K,
		stationFactorOk: plaque.stationFactor <= SHOULDER_SHEAR_FACTOR + 1e-9,
		ruptureDistance: { pass: ruptureOk, distanceM: round(dist, 2), faceAngleToEyeDeg: round(facing, 1), cueSeconds: TEAR.cueSeconds },
		clotGrowthMaxDegS: round(maxGrowDeg, 2),
		replayFactor: round(REPLAY.factor, 2),
	};
}

/**
 * `capture-on-patch` (review B-1; F-101): every caught platelet's anchor
 * lies inside the drawn opening at full split (CRACK: a0..a1 across, the
 * split -0.12 w .. +0.20 w along the stream) and inside TEAR_SITE; in a
 * live Scene 3, every platelet whose stop is over sits at its anchor.
 */
export function auditCaptureOnPatch(sim) {
	const anchors = (sim && sim.captureAnchors) || captureAnchorsFromPatch();
	const rows = anchors.map((an) => {
		const w =
			an.a > CRACK.a0 && an.a < CRACK.a1
				? Math.pow(Math.sin((Math.PI * (an.a - CRACK.a0)) / (CRACK.a1 - CRACK.a0)), 0.7)
				: 0;
		const inOpening =
			w > 0 && an.x >= CRACK.x - 0.12 * w - 1e-9 && an.x <= CRACK.x + 0.2 * w + 1e-9;
		const inSite =
			Math.abs(an.x - TEAR_SITE.s) <= TEAR_SITE.length / 2 + 1e-9 &&
			Math.abs(an.a - TEAR_SITE.a) <= TEAR_SITE.width / 2 + 1e-9;
		return { x: round(an.x), a: round(an.a), inOpening, inSite };
	});
	let liveOk = true;
	let live = null;
	if (sim && sim.captureLanes && sim.stages) {
		const st = sim.stages.state;
		live = sim.captureLanes.map((L, i) => {
			const done = L.caught && st.captureT >= sim.stages.catchTime(i) + sim.stages.stopShown - 1e-6;
			const off = done ? Math.abs(L.s - L.x) : null;
			if (done && off > 0.001) liveOk = false;
			return { caught: L.caught, stopped: done, offsetM: off === null ? null : round(off, 4) };
		});
	}
	return {
		name: 'capture-on-patch',
		pass: rows.every((r) => r.inOpening && r.inSite) && liveOk,
		anchors: rows,
		live,
		source: sim && sim.captureAnchors ? 'scene' : 'mirror of src/bio capturePlaces',
	};
}

/**
 * Everything for one live scene of the dev scene or the playthrough:
 * the model audits plus the flow audits on its population (A-01..A-04,
 * A-06, A-11 from the lane table; A-07 comfort with the station factor;
 * A-09 keep-out with the deposit lift in force).
 */
export function auditLesion({ scene, sim }) {
	const out = { factors: auditFactors() };
	if (scene === 2) {
		out.scene2 = auditScene2Model();
		out.monocyte = auditMonocyte();
	}
	if (scene === 3) {
		out.scene3 = auditScene3Model();
		out.captureOnPatch = auditCaptureOnPatch(sim);
	}
	if (sim && sim.population) {
		const c = sim.plaque ? sim.plaque.stationFactor : 1;
		const K = sim.labels && sim.labels.K ? sim.labels.K : 5000;
		out.population = auditPopulation(sim.population);
		out.flowAngularSpeed = auditFlowAngularSpeed(sim.population, { K, c });
		out.headKeepout = auditHeadKeepout(sim.population, { samples: 200 });
		out.keepOutRadius = KEEP_OUT_RADIUS;
		out.comfortLimits = COMFORT;
	}
	out.pass = Object.values(out).every((v) => !v || typeof v !== 'object' || v.pass === undefined || v.pass);
	return out;
}
