/**
 * @file The cardiac cycle driver of the two hearts (owner: hemodynamics-
 * sim-engineer; T-007 Wave B1; U-4; F-040, F-162, F-164, F-184, F-187,
 * F-188, F-189, F-190, F-192, F-194; Simplifications 26, 42, 46, 47;
 * SOUND_LIST I.2; ART_BIBLE K.3.5, K.3.6; render review: one shared phase
 * uniform object).
 *
 * ONE clock for both hearts, the monitor and the heartbeat sound. When the
 * audio engine's reading is live (`getMonitorReading()` of src/audio:
 * beat index, time since the first sound, the CURRENT beat's period and
 * dub offset, already delayed by the output latency) the driver follows
 * it exactly; otherwise it runs its own clock with the same per-beat
 * schedule (so the dev scenes, the audits and a muted headset agree).
 *
 *   const heart = createCardiacDriver();
 *   per frame: heart.update(delta, getMonitorReading());
 *   heart.uniforms.uHeartPhase   Vector2 (ventricular squeeze 0..1,
 *                                atrial squeeze 0..1), both hearts
 *   heart.hearts.healthy / .patient: uniforms.uContract (Vector4 region
 *     weights: LAD beyond the block, circumflex, right coronary, atria),
 *     uScar (Vector2: on 0/1, threshold on the territory weight),
 *     uSupply (Vector4 overlay level per region, ramped), overlay code,
 *     gauge (ml, share of the healthy rest value)
 *   heart.setStairs(on); heart.setHeartState('a'|'c'|'cr'|'d');
 *   heart.setSpots(on); heart.setFrozen(on) (calm: stops at the end of
 *   relaxation); heart.periodOfBeat(k) / heart.dubOf(period) (the
 *   schedule the sound's beat ring uses)
 */
import * as THREE from 'three';

import { CARDIAC } from './params.js';
import { smooth01 } from './flow.js';

const T_REST = 60 / CARDIAC.restRate;
const T_STAIRS = 60 / CARDIAC.stairsRate;

/** First -> second sound for a period (F-162: 320 ms at 70; the gap
 *  shortens far less than the pause, about 0.5 % per beat per minute;
 *  272 ms at 100, FN-U-S2). */
export function dubOf(period) {
	const rate = 60 / period;
	return CARDIAC.dubAt70 * (1 - CARDIAC.dubPerBpm * (rate - CARDIAC.restRate));
}

/** Ventricular squeeze 0..1 at t seconds after the first sound: cosine
 *  rise to the second sound, return over relaxSeconds, then rest
 *  (F-194 (4), ART K.3.5). */
export function ventricularSqueeze(t, dub) {
	if (t <= 0) return 0;
	if (t < dub) return 0.5 - 0.5 * Math.cos((Math.PI * t) / dub);
	const x = t - dub;
	if (x < CARDIAC.relaxSeconds) return 0.5 + 0.5 * Math.cos((Math.PI * x) / CARDIAC.relaxSeconds);
	return 0;
}

/** Atrial squeeze 0..1: a bump over the last atrialLead seconds before
 *  the next first sound (F-162, F-194 (4)). */
export function atrialSqueeze(t, period) {
	const x = t - (period - CARDIAC.atrialLead);
	if (x <= 0 || x >= CARDIAC.atrialLead) return 0;
	return Math.sin((Math.PI * x) / CARDIAC.atrialLead);
}

/** Overlay codes (ART_BIBLE K.3.6 / D.12): 0 none (enough blood), 1
 *  single hatching (too little, can recover), 2 cross-hatching (dead),
 *  3 stipple (scar, later). */
export const OVERLAY = Object.freeze({ none: 0, short: 1, dead: 2, scar: 3 });

/** Heart states of U-4: (a) rest, (c) after the blockage (in the model),
 *  (c') reopened = 'cr', (d) months later = 'd'. (b) is (a) + stairs. */
const STATES = ['a', 'c', 'cr', 'd'];

function createHeart(name) {
	return {
		name,
		uniforms: {
			uContract: { value: new THREE.Vector4(1, 1, 1, 1) },
			uScar: { value: new THREE.Vector2(0, CARDIAC.scarThreshold) },
			uSupply: { value: new THREE.Vector4(0, 0, 0, 0) },
		},
		/** Overlay code per region (OVERLAY), and the S3-12 spots. */
		overlay: { lad: 0, lcx: 0, rca: 0, atria: 0, spots: 0, spotCount: 0 },
		/** "Blood pushed per beat" (F-188, F-189; authored model values;
		 *  only the healthy heart's rest value may show a number). */
		gauge: { ml: CARDIAC.gaugeMl.rest, share: 1, target: CARDIAC.gaugeMl.rest },
		ladTarget: 1,
		ladFrom: 1,
		ladT: 1,
		supplyTarget: new THREE.Vector4(0, 0, 0, 0),
	};
}

/**
 * @param {{ ownClock?: boolean }} [options] ownClock true = never read the
 *   audio reading (dev, audits).
 */
export function createCardiacDriver(options = {}) {
	const healthy = createHeart('healthy');
	const patient = createHeart('patient');
	const uniforms = { uHeartPhase: { value: new THREE.Vector2(0, 0) } };
	const state = {
		/** true while the source (reading or own clock) runs (UI-44). */
		live: true,
		synced: false,
		frozen: false,
		/** Frozen and settled at the end of relaxation (RC-12). */
		still: false,
		beatIndex: 0,
		sinceBeat: 0,
		period: T_REST,
		dub: dubOf(T_REST),
		rate: CARDIAC.restRate,
		/** 0 at rest .. 1 at the stairs rate (overlay of state b). */
		effort: 0,
		phase: 0,
		ventricular: 0,
		atrial: 0,
		stairs: false,
		heartState: 'a',
		spots: false,
		beats: 0,
	};
	// Per-beat period ramp: from periodFrom at rampBeat over n beats.
	const ramp = { from: T_REST, to: T_REST, start: 0, n: 1 };

	/** Period of beat k under the current ramp (smooth step in period over
	 *  the ramp's beats; SOUND_LIST SND-HRT-EFFORT). */
	function periodOfBeat(k) {
		const i = k - ramp.start;
		if (i <= 0) return ramp.from;
		if (i >= ramp.n) return ramp.to;
		return ramp.from + (ramp.to - ramp.from) * smooth01(i / ramp.n);
	}

	/** Stairs on / off: the ramp starts at the NEXT beat from the current
	 *  period (a press on the way back turns it round, never a jump). */
	function setStairs(on) {
		const now = state.synced ? state.period : periodOfBeat(state.beatIndex);
		state.stairs = !!on;
		ramp.from = now;
		ramp.to = on ? T_STAIRS : T_REST;
		ramp.start = state.beatIndex;
		ramp.n = on ? CARDIAC.upBeats : CARDIAC.downBeats;
		applyState();
	}

	/** The heart states of U-4 (F-187, F-189, F-192): weights eased over
	 *  CARDIAC.easeBeats beats, overlays ramped (K.3.6: never pulsing). */
	function setHeartState(s) {
		if (!STATES.includes(s)) throw new Error(`cardiac: unknown heart state "${s}"`);
		state.heartState = s;
		applyState();
	}

	function setLad(h, w) {
		if (h.ladTarget === w) return;
		h.ladFrom = h.uniforms.uContract.value.x;
		h.ladTarget = w;
		h.ladT = 0;
	}

	function applyState() {
		const s = state.heartState;
		// Healthy heart: always the full beat and enough blood.
		setLad(healthy, 1);
		healthy.supplyTarget.set(0, 0, 0, 0);
		healthy.overlay.lad = OVERLAY.none;
		healthy.gauge.target = state.stairs ? CARDIAC.gaugeMl.stairs : CARDIAC.gaugeMl.rest;
		// The grandfather's heart.
		const p = patient;
		p.uniforms.uScar.value.set(0, CARDIAC.scarThreshold);
		if (s === 'a') {
			setLad(p, 1);
			// (b) stairs: the LAD territory short of blood (F-187); the level
			// follows the effort (ramped by the rate itself).
			p.overlay.lad = state.stairs ? OVERLAY.short : OVERLAY.none;
			p.supplyTarget.set(state.stairs ? 1 : 0, 0, 0, 0);
			p.gauge.target = state.stairs ? CARDIAC.gaugeMl.stairs : CARDIAC.gaugeMl.rest;
		} else if (s === 'c') {
			setLad(p, CARDIAC.ladBlocked);
			p.overlay.lad = OVERLAY.short;
			p.supplyTarget.set(1, 0, 0, 0);
			p.gauge.target = CARDIAC.gaugeMl.blocked;
		} else if (s === 'cr') {
			// Reopened (S4-06 page 1, bio S-2): wall motion as (c); only the
			// overlay shows the blood reaching the territory again.
			setLad(p, CARDIAC.ladBlocked);
			p.overlay.lad = OVERLAY.none;
			p.supplyTarget.set(0, 0, 0, 0);
			p.gauge.target = CARDIAC.gaugeMl.blocked;
		} else {
			// (d) months later: the saved muscle contracts (weight 1), the
			// scar (territory weight above the threshold) does not (F-192).
			setLad(p, 1);
			p.uniforms.uScar.value.set(1, CARDIAC.scarThreshold);
			p.overlay.lad = OVERLAY.scar;
			p.supplyTarget.set(1, 0, 0, 0);
			p.gauge.target = CARDIAC.gaugeMl.monthsLater;
		}
		p.overlay.spots = state.spots ? OVERLAY.short : OVERLAY.none;
		p.overlay.spotCount = state.spots ? CARDIAC.fragmentSpots : 0;
	}

	/** S3-12 mark 1: 2-4 small spots in the overlay code (F-190 round 2);
	 *  the muscle colour does not change; the art seeds their places. */
	function setSpots(on) {
		state.spots = !!on;
		applyState();
	}

	/** Calm view / monitor paused (UI-44, RC-12): the beat finishes its
	 *  relaxation, then both hearts hold at rest. */
	function setFrozen(on) {
		state.frozen = !!on;
		if (!on) state.still = false;
	}

	function setPhaseOutputs() {
		const v = state.still ? 0 : ventricularSqueeze(state.sinceBeat, state.dub);
		const a = state.still ? 0 : atrialSqueeze(state.sinceBeat, state.period);
		state.ventricular = v;
		state.atrial = a;
		state.phase = Math.min(1, state.sinceBeat / state.period);
		uniforms.uHeartPhase.value.set(v, a);
		state.rate = 60 / state.period;
		state.effort = Math.min(1, Math.max(0, (T_REST - state.period) / (T_REST - T_STAIRS)));
	}

	function easeHearts(dt) {
		for (const h of [healthy, patient]) {
			const c = h.uniforms.uContract.value;
			if (h.ladT < 1) {
				h.ladT = Math.min(1, h.ladT + dt / (CARDIAC.easeBeats * state.period));
				c.x = h.ladFrom + (h.ladTarget - h.ladFrom) * smooth01(h.ladT);
			} else c.x = h.ladTarget;
			// Overlay levels: ramps of at least 0.25 s (K.3.6); the stairs
			// shortfall follows the effort.
			const sup = h.uniforms.uSupply.value;
			const k = Math.min(1, dt / CARDIAC.overlayRampSeconds);
			const tx = h === patient && state.heartState === 'a' ? state.effort * h.supplyTarget.x : h.supplyTarget.x;
			sup.x += (tx - sup.x) * k;
			sup.y += (h.supplyTarget.y - sup.y) * k;
			sup.z += (h.supplyTarget.z - sup.z) * k;
			sup.w += (h.supplyTarget.w - sup.w) * k;
			h.gauge.ml += (h.gauge.target - h.gauge.ml) * k;
			h.gauge.share = h.gauge.ml / CARDIAC.gaugeMl.rest;
		}
	}

	/**
	 * Per frame (no allocation). `reading`: the audio engine's monitor
	 * reading or null. Uses: live, beatIndex, sinceBeat, period, and dub
	 * (or dubOffset) when the engine gives the current beat's; otherwise
	 * the driver's own schedule.
	 */
	function update(delta, reading) {
		const dt = delta > 0 ? Math.min(delta, 0.1) : 0;
		const useReading =
			!options.ownClock && reading && reading.live && reading.beatIndex >= 0 && reading.period > 0;
		state.synced = !!useReading;
		if (useReading) {
			if (reading.beatIndex !== state.beatIndex) state.beats++;
			state.beatIndex = reading.beatIndex;
			state.sinceBeat = reading.sinceBeat;
			state.period = reading.period;
			const d = reading.dub > 0 ? reading.dub : reading.dubOffset > 0 ? reading.dubOffset : dubOf(reading.period);
			state.dub = d;
			state.live = true;
			state.still = false;
		} else {
			const paused = reading && reading.live === false && !options.ownClock;
			const hold = state.frozen || paused;
			state.live = !paused;
			if (hold) {
				// Finish the squeeze and the relaxation, then hold.
				if (!state.still) {
					state.sinceBeat += dt;
					if (state.sinceBeat >= state.dub + CARDIAC.relaxSeconds) state.still = true;
				}
			} else {
				if (state.still) {
					// Resume with a new beat (never mid-squeeze).
					state.still = false;
					state.sinceBeat = state.period;
				}
				state.sinceBeat += dt;
				while (state.sinceBeat >= state.period) {
					state.sinceBeat -= state.period;
					state.beatIndex++;
					state.beats++;
					state.period = periodOfBeat(state.beatIndex);
					state.dub = dubOf(state.period);
				}
			}
		}
		setPhaseOutputs();
		easeHearts(dt);
		return state;
	}

	/** Deterministic: jump to beat k, t seconds after its first sound
	 *  (shots, audits). The ramp is kept. */
	function seekBeat(k, t = 0) {
		state.beatIndex = k;
		state.period = periodOfBeat(k);
		state.dub = dubOf(state.period);
		state.sinceBeat = Math.max(0, Math.min(t, state.period - 1e-6));
		state.still = false;
		setPhaseOutputs();
		// Settle the eases and ramps at once.
		for (const h of [healthy, patient]) {
			h.ladT = 1;
			h.uniforms.uContract.value.x = h.ladTarget;
			const tx = h === patient && state.heartState === 'a' ? state.effort * h.supplyTarget.x : h.supplyTarget.x;
			h.uniforms.uSupply.value.set(tx, h.supplyTarget.y, h.supplyTarget.z, h.supplyTarget.w);
			h.gauge.ml = h.gauge.target;
			h.gauge.share = h.gauge.ml / CARDIAC.gaugeMl.rest;
		}
	}

	applyState();
	seekBeat(0, 0);

	return {
		state,
		uniforms,
		hearts: { healthy, patient },
		update,
		seekBeat,
		setStairs,
		setHeartState,
		setSpots,
		setFrozen,
		periodOfBeat,
		dubOf,
		/** Beats from a stairs press until the rate is within 1 % of the
		 *  target (report; 8 up / 12 down by design). */
		rampBeats() {
			return ramp.n;
		},
	};
}
