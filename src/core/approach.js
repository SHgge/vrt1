/**
 * @file The APPROACH of route V: one eased, continuous world motion of the
 * body world between the body levels L0 (life size), L1 (2.5x) and L2 (5x)
 * (owner: xr-interaction-engineer; D-047 (1), (4); UI_RULES UI-169..UI-172).
 *
 * The student's head frame never moves: `Player`, `Cockpit_Root` and every
 * `UI_*` object stay still; only the body world (`Body_Root` and, from L0,
 * the room set: floor, plinth, logo) is scaled and translated, through the
 * `apply(factor, x, y, z)` callback the room gives (one writer: this module
 * while a glide runs; the level controller's covered swap otherwise).
 *
 * Path (no roll, no yaw turn of the view: only the WORLD's scale and
 * position change, the heart's direction from E drifts by the levels' own
 * <= 4 degrees): the heart centre's seat position is interpolated in
 * (yaw, elevation, log horizontal distance), the factor in log space, so the
 * "equivalent distance" D / factor changes at ONE log rate: the expansion
 * rate r = d ln(D / f) / dt is the cruise value, the same in every part of
 * the view. A world point at angle theta from the heart's direction then
 * moves across the view at about r sin(theta) cos(theta) (a fronto-parallel
 * surface; <= r / 2 at 45 degrees): r 0.20 per s -> <= 5.7 deg/s anywhere,
 * <= 2.9 deg/s inside the central 30 degrees (COMPUTED; the measured peak of
 * the sample points is reported by `status()`).
 *
 * Profile (the ride's shape, UI-143): smoothstep ramp up, steady cruise,
 * smoothstep ramp down; the duration follows from the log distance and the
 * cruise rate (`planApproach`), clamped to APPROACH.secondsBand.
 *
 * Calm view (or the headset taken off) during a glide: from the same frame
 * the rate falls to 0 by a smoothstep over APPROACH.calmStopS (1.0 s, the
 * calm glass is opaque after 0.3 s, so at most 22 % of the slow-down is
 * seen); the run resolves `{ ended: 'calm' }` and the CALLER swaps to the
 * destination under the complete glass. `hurry()` ("Skip step", a second
 * request) eases down over APPROACH.hurryS and resolves `{ ended:
 * 'hurried' }`; the caller then fades to the destination (UI-10).
 *
 * Render (PERF_BUDGET D.8 AP-1..AP-6): each glide is one motion window
 * (`approach-in` / `approach-out`, src/render/motion-window.js); during it
 * only matrices change (no material, program, upload or rebuild).
 *
 * Per frame: no allocation (scratch vectors, one Float32Array of samples).
 */
import * as THREE from 'three';

import { beginMotionWindow, endMotionWindow } from '../render/motion-window.js';
import { EYE_Y } from './layout.js';
import { getSessionState } from './session-state.js';

const DEG = Math.PI / 180;

/** UI-170..UI-171 numbers (the audits read these). */
export const APPROACH = Object.freeze({
	/** Cruise expansion rate d ln(D / f) / dt (per s): planning 0.20, limit 0.25 (as v / d of UI-142). */
	ratePlan: 0.2,
	rateMax: 0.25,
	/** Smoothstep ramps (s); peak rate change 1.5 r / ramp <= 0.15 per s^2 (as a / d of UI-143). */
	rampS: 2.5,
	relAccelMax: 0.15,
	/** Duration band of one glide (s). */
	secondsBand: Object.freeze([5, 10]),
	/** Calm: speed 0 within this (UI-146's 1.0 s). */
	calmStopS: 1.0,
	/** Skip / a second request: eased stop, then the caller's fade. */
	hurryS: 1.0,
	/** Approach motion per lesson (s; reported, UI-172). */
	maxMotionS: 30,
	/** The sample points are judged inside this cone of seat-forward (the
	 *  default view) and inside the central cone (RC-05). */
	viewHalfDeg: 50,
	centralHalfDeg: 15,
});

/** UI-169: flipped only after the adult approach check DC-UI-43 (and the
 *  student release). Route V is preview-only; the preview shows the motion
 *  now (D-047 (4)); see `approachMotionAllowed`. */
export const APPROACH_MOTION_APPROVED = false;

/** `approach=fade` (or `ride=fade`) in the link -> 'fade'. */
export function parseApproachPreset(search = '') {
	const q = new URLSearchParams(search);
	return q.get('approach') === 'fade' || q.get('ride') === 'fade' ? 'fade' : null;
}

function smooth(x) {
	const t = x <= 0 ? 0 : x >= 1 ? 1 : x;
	return t * t * (3 - 2 * t);
}

/** Heart (yaw deg, elev deg, horizontal D) of a level transform. */
function heartPolar(t, c) {
	const x = t.position[0] + t.factor * c[0];
	const y = t.position[1] + t.factor * c[1];
	const z = t.position[2] + t.factor * c[2];
	const D = Math.hypot(x, z);
	return { yaw: Math.atan2(x, -z) / DEG, elev: Math.atan2(y - EYE_Y, D) / DEG, D };
}

/**
 * The plan of one glide between two level transforms ({ factor, position }).
 * @param {{ seconds?: number, rate?: number, rampS?: number }} [o]
 */
export function planApproach(fromT, toT, heartCentre, o = {}) {
	const a = heartPolar(fromT, heartCentre);
	const b = heartPolar(toT, heartCentre);
	const lnF0 = Math.log(fromT.factor);
	const lnF1 = Math.log(toT.factor);
	const lnD0 = Math.log(a.D);
	const lnD1 = Math.log(b.D);
	// ln of the equivalent distance D / f: the size of the whole move.
	const span = Math.abs(lnD1 - lnF1 - (lnD0 - lnF0));
	const rampS = o.rampS || APPROACH.rampS;
	const rate = Math.min(o.rate || APPROACH.ratePlan, APPROACH.rateMax);
	let seconds = o.seconds || span / rate + rampS;
	seconds = Math.min(APPROACH.secondsBand[1], Math.max(APPROACH.secondsBand[0], seconds, 2 * rampS));
	const travelS = seconds - rampS; // integral of the speed factor
	const cruiseRate = span / travelS;
	const violations = [];
	if (cruiseRate > APPROACH.rateMax + 1e-9) violations.push(`rate ${cruiseRate.toFixed(3)} > ${APPROACH.rateMax}`);
	const peakRelAccel = (1.5 * cruiseRate) / rampS;
	if (peakRelAccel > APPROACH.relAccelMax + 1e-9) violations.push(`rate change ${peakRelAccel.toFixed(3)} > ${APPROACH.relAccelMax}`);
	return Object.freeze({
		seconds,
		rampS,
		cruiseS: seconds - 2 * rampS,
		span,
		cruiseRate,
		peakRelAccel,
		/** COMPUTED flow bounds of a fronto-parallel world at the cruise rate (deg/s). */
		flowDegS: Object.freeze({ at45: (cruiseRate / 2) / DEG, central15: (cruiseRate * Math.sin(15 * DEG) * Math.cos(15 * DEG)) / DEG }),
		yaw0: a.yaw,
		yaw1: b.yaw,
		elev0: a.elev,
		elev1: b.elev,
		lnD0,
		lnD1,
		lnF0,
		lnF1,
		dirDeg: Math.hypot(b.yaw - a.yaw, b.elev - a.elev),
		ok: violations.length === 0,
		violations,
	});
}

/**
 * @param {{
 *   apply: (factor: number, x: number, y: number, z: number) => void, // body-world transform (seat frame)
 *   heartCentre: number[],             // body-frame heart centre
 *   samples?: Float32Array,            // body-frame points (x, y, z, ...) for the flow measure
 *   getHead?: () => THREE.Vector3,     // live head (seat frame); default E
 *   onEvent?: (e: object) => void,
 * }} o
 */
export function createApproach({ apply, heartCentre, samples = new Float32Array(0), getHead = null, onEvent = () => {} }) {
	const c = heartCentre;
	let plan = null;
	let state = 'idle'; // idle | glide | stopping | done
	let u = 0; // 0..1 along the path
	let t = 0;
	let speed = 0; // speed factor 0..1 (cruise = 1)
	let stopFrom = 0;
	let stopT = 0;
	let stopS = 1;
	let stopWhy = '';
	let resolveRun = null;
	let motionS = 0;
	let runs = 0;
	const n = Math.floor(samples.length / 3);
	const prevDir = new Float32Array(n * 3);
	let havePrev = false;
	let peakView = 0;
	let peakCentral = 0;
	let peakAny = 0;
	const head = new THREE.Vector3(0, EYE_Y, 0);
	const log = [];

	function travelFactor(tau) {
		const r = plan.rampS;
		const T = plan.seconds;
		if (tau <= 0) return 0;
		if (tau >= T) return T - r;
		if (tau < r) {
			const x = tau / r;
			return r * (x * x * x - 0.5 * x * x * x * x);
		}
		if (tau <= T - r) return 0.5 * r + (tau - r);
		const x = (tau - (T - r)) / r;
		return 0.5 * r + plan.cruiseS + r * (x - x * x * x + 0.5 * x * x * x * x);
	}
	function speedFactor(tau) {
		const r = plan.rampS;
		const T = plan.seconds;
		if (tau <= 0 || tau >= T) return 0;
		if (tau < r) return smooth(tau / r);
		if (tau > T - r) return smooth((T - tau) / r);
		return 1;
	}

	let curF = 1;
	const curP = new THREE.Vector3();
	function place(uu) {
		const p = plan;
		const f = Math.exp(p.lnF0 + (p.lnF1 - p.lnF0) * uu);
		const D = Math.exp(p.lnD0 + (p.lnD1 - p.lnD0) * uu);
		const yaw = (p.yaw0 + (p.yaw1 - p.yaw0) * uu) * DEG;
		const el = (p.elev0 + (p.elev1 - p.elev0) * uu) * DEG;
		const hx = D * Math.sin(yaw);
		const hy = EYE_Y + D * Math.tan(el);
		const hz = -D * Math.cos(yaw);
		curF = f;
		curP.set(hx - f * c[0], hy - f * c[1], hz - f * c[2]);
		apply(f, curP.x, curP.y, curP.z);
	}

	/** Angular speed of the sample points from the head (deg/s), in view and central. */
	function measure(dt) {
		if (!n) return;
		const h = getHead ? getHead() : head;
		for (let i = 0; i < n; i++) {
			const x = curP.x + curF * samples[3 * i] - h.x;
			const y = curP.y + curF * samples[3 * i + 1] - h.y;
			const z = curP.z + curF * samples[3 * i + 2] - h.z;
			const L = Math.hypot(x, y, z) || 1;
			const dx = x / L;
			const dy = y / L;
			const dz = z / L;
			if (havePrev && dt > 0) {
				const dot = Math.min(1, Math.max(-1, dx * prevDir[3 * i] + dy * prevDir[3 * i + 1] + dz * prevDir[3 * i + 2]));
				const w = Math.acos(dot) / DEG / dt;
				// angle from seat-forward (-Z)
				const off = Math.acos(Math.min(1, Math.max(-1, -dz))) / DEG;
				if (w > peakAny) peakAny = w;
				if (off <= APPROACH.viewHalfDeg && w > peakView) peakView = w;
				if (off <= APPROACH.centralHalfDeg && w > peakCentral) peakCentral = w;
			}
			prevDir[3 * i] = dx;
			prevDir[3 * i + 1] = dy;
			prevDir[3 * i + 2] = dz;
		}
		havePrev = true;
	}

	let windowId = null;
	function finish(ended) {
		state = 'done';
		// PERF_BUDGET D.8 AP-3: every glide is one render motion window.
		if (windowId) endMotionWindow(windowId);
		windowId = null;
		speed = 0;
		const r = resolveRun;
		resolveRun = null;
		const e = { type: 'approach-end', ended, u: Math.round(u * 1000) / 1000, t: Math.round(t * 100) / 100, peakDegS: { view: round2(peakView), central: round2(peakCentral), any: round2(peakAny) } };
		log.push(e);
		if (log.length > 12) log.shift();
		onEvent(e);
		if (r) r({ ok: ended === 'arrived', ended, u });
	}

	const api = {
		/** One glide between two level transforms. Resolves { ok, ended: 'arrived' | 'calm' | 'hurried' }. */
		run(fromT, toT, o = {}) {
			if (state === 'glide' || state === 'stopping') return Promise.resolve({ ok: false, ended: 'busy' });
			plan = planApproach(fromT, toT, c, o);
			u = 0;
			t = 0;
			speed = 0;
			havePrev = false;
			peakView = peakCentral = peakAny = 0;
			runs++;
			state = 'glide';
			windowId = toT.factor >= fromT.factor ? 'approach-in' : 'approach-out';
			beginMotionWindow(windowId);
			place(0);
			const e = { type: 'approach-start', seconds: round2(plan.seconds), rate: Math.round(plan.cruiseRate * 1000) / 1000, flowDegS: { at45: round2(plan.flowDegS.at45), central15: round2(plan.flowDegS.central15) }, ok: plan.ok };
			log.push(e);
			onEvent(e);
			return new Promise((resolve) => {
				resolveRun = resolve;
			});
		},
		/** Eased stop now (skip, a second request); the caller fades to the end. */
		hurry() {
			if (state !== 'glide') return false;
			stopFrom = speed;
			stopT = 0;
			stopS = APPROACH.hurryS;
			stopWhy = 'hurried';
			state = 'stopping';
			return true;
		},
		get moving() {
			return state === 'glide' || state === 'stopping';
		},
		get state() {
			return state;
		},
		get plan() {
			return plan;
		},
		get progress() {
			return u;
		},
		/** Once per frame (after the session state is current). */
		update(delta) {
			if (state !== 'glide' && state !== 'stopping') return;
			const dt = Math.min(Math.max(delta, 0), 1 / 30);
			const st = getSessionState();
			if (state === 'glide' && (st.calm || st.paused)) {
				stopFrom = speed;
				stopT = 0;
				stopS = APPROACH.calmStopS;
				stopWhy = 'calm';
				state = 'stopping';
			}
			const travelS = plan.seconds - plan.rampS;
			if (state === 'glide') {
				t += dt;
				speed = speedFactor(t);
				u = Math.min(1, travelFactor(t) / travelS);
			} else {
				stopT += dt;
				speed = stopFrom * (1 - smooth(stopT / stopS));
				u = Math.min(1, u + (speed * dt) / travelS);
			}
			motionS += dt;
			place(u);
			measure(dt);
			if (state === 'glide' && t >= plan.seconds) {
				u = 1;
				place(1);
				finish('arrived');
			} else if (state === 'stopping' && stopT >= stopS) finish(stopWhy);
		},
		status() {
			return {
				state,
				u: Math.round(u * 1000) / 1000,
				t: round2(t),
				speed: round2(speed),
				runs,
				motionS: round2(motionS),
				plan: plan ? { seconds: round2(plan.seconds), rampS: plan.rampS, cruiseS: round2(plan.cruiseS), rate: Math.round(plan.cruiseRate * 1000) / 1000, peakRelAccel: Math.round(plan.peakRelAccel * 1000) / 1000, flowDegS: { at45: round2(plan.flowDegS.at45), central15: round2(plan.flowDegS.central15) }, dirDeg: round2(plan.dirDeg), ok: plan.ok, violations: plan.violations } : null,
				peakDegS: { view: round2(peakView), central: round2(peakCentral), any: round2(peakAny) },
				samples: n,
				log: log.slice(-6),
			};
		},
	};
	return api;
}

function round2(x) {
	return Math.round(x * 100) / 100;
}
