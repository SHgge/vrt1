/**
 * @file The ECG-like trace of the monitor on route V (owner: hemodynamics-
 * sim-engineer; T-008 Wave B; D-040 (3); FACTS F-210 rulings 1-10, F-162,
 * F-164; ART_BIBLE V.9.6). A drawn MODEL on the lesson's one cycle driver
 * (cardiac.js), never a measurement: one generic lead, regular, at a
 * CONSTANT sweep in seconds (complexes stand closer at 100 per minute, the
 * QRS keeps its width; F-210 (10)); the ST segment raised 10-25 % of R
 * only in the blocked state (c) (F-210 (4)), never on the stairs (3);
 * frozen in the calm view (F-210 (7)). The recorder behaves like a paper
 * monitor: the head writes the present, the trace behind it is what was
 * written (nothing already drawn ever changes), an erase gap runs ahead.
 *
 *   const ecg = createEcg({ cardiac });     // the shared driver
 *   per frame: ecg.update(delta)            // after cardiac.update
 *   ecg.state.x / .y   head position 0..1 of the sweep, value (R = 1)
 *   ecg.sample(x)      the drawn value at sweep position x (null in the gap)
 *   ecg.fill(array)    the whole sweep into a Float32Array (n samples)
 *   GPU form (0 uploads): ecg.uniforms + ECG_TRACE_GLSL (ecgTraceAt(x))
 *   static form (art V.9.6): buildEcgTrace({ rate, st }) and
 *     ecg.state.traceIndex (0 rest, 1 fast, 2 ST raised), switched at a wrap
 *   ecg.setSt(level 0..1 of ECG.stRaised) / ecg.setFrozen(on)
 */
import * as THREE from 'three';

import { CARDIAC, ECG } from './params.js';
import { dubOf } from './cardiac.js';

function bump(t, a, b) {
	// sin^2 bump on [a, b] (0 outside), peak 1 at the middle.
	if (t <= a || t >= b) return 0;
	const s = Math.sin((Math.PI * (t - a)) / (b - a));
	return s * s;
}

function narrow(t, at, half) {
	const u = (t - at) / half;
	return u <= -1 || u >= 1 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * u);
}

/**
 * The model complex of one beat at tau seconds from its first heart sound
 * (S1), for that beat's S1 -> S2 gap `dub` and ST level `st` (share of R).
 * Baseline 0, R peak 1. P, flat PR, q-R-s, J, ST (baseline or raised,
 * running into the T wave), T ending at S2 (F-210 (10)).
 */
export function ecgComplex(tau, dub, st) {
	if (tau < ECG.p.start - 0.01 || tau > dub + 0.01) return 0;
	let v = ECG.p.amp * bump(tau, ECG.p.start, ECG.p.end);
	v += ECG.q.amp * narrow(tau, ECG.q.at, ECG.q.half);
	v += ECG.r.amp * narrow(tau, ECG.r.at, ECG.r.half);
	v += ECG.s.amp * narrow(tau, ECG.s.at, ECG.s.half);
	const tStart = dub - ECG.t.startBeforeS2;
	const tPeak = dub - ECG.t.peakBeforeS2;
	// T: sin^2 rise to the peak, faster fall to S2.
	if (tau > tStart && tau < dub) {
		const half = tau < tPeak ? (tau - tStart) / (tPeak - tStart) : 1 + (tau - tPeak) / (dub - tPeak);
		const s = Math.sin((Math.PI / 2) * half);
		v += ECG.t.amp * s * s;
	}
	if (st > 0 && tau > ECG.j && tau < dub) {
		// Raised ST: up from the J point, flat, merging into the T and
		// down with it to S2 (a simplified "tombstone-free" elevation).
		const rise = Math.min(1, (tau - ECG.j) / ECG.stRiseSeconds);
		const fall = tau < tPeak ? 1 : 1 - (tau - tPeak) / (dub - tPeak);
		v += st * rise * fall;
	}
	return v;
}

/** The ST height drawn for a level 0..1 (F-210 (4): 10-25 % of R). */
export function ecgStHeight(level) {
	return ECG.stRaised * Math.max(0, Math.min(1, level));
}

/**
 * A static sweep for the art's static-trace fallback (V.9.6): `rate` per
 * minute, st level 0..1; beats from x = 0 with the first S1 at `s1First`
 * seconds (default: one P lead-in). Returns Float32Array(samples).
 */
export function buildEcgTrace({ rate = CARDIAC.restRate, st = 0, samples = 512, s1First = 0.2 } = {}) {
	const out = new Float32Array(samples);
	const period = 60 / rate;
	const dub = dubOf(period);
	const S = ECG.sweepSeconds;
	const h = ecgStHeight(st);
	for (let i = 0; i < samples; i++) {
		const t = (i / samples) * S;
		let v = 0;
		for (let s1 = s1First - period; s1 < S + period; s1 += period) v += ecgComplex(t - s1, dub, h);
		out[i] = v;
	}
	return out;
}

/** GLSL twin of ecgComplex and the recorder's beat ring (art's trace
 *  material may use it with `ecg.uniforms`; 0 uploads, uniforms only). */
export const ECG_TRACE_GLSL = /* glsl */ `
uniform vec4 uEcgSweep;          // x head 0..1, y sweep s, z gap share, w frozen
uniform vec4 uEcgBeats[ ${ECG.ringBeats} ]; // x S1 - now (s), y dub, z ST height, w drawn-from - now
float ecgBump( float t, float a, float b ) {
	if ( t <= a || t >= b ) return 0.0;
	float s = sin( 3.14159265 * ( t - a ) / ( b - a ) );
	return s * s;
}
float ecgNarrow( float t, float at, float h ) {
	float u = ( t - at ) / h;
	return ( u <= -1.0 || u >= 1.0 ) ? 0.0 : 0.5 + 0.5 * cos( 3.14159265 * u );
}
float ecgComplex( float tau, float dub, float st ) {
	if ( tau < ${(ECG.p.start - 0.01).toFixed(4)} || tau > dub + 0.01 ) return 0.0;
	float v = ${ECG.p.amp.toFixed(4)} * ecgBump( tau, ${ECG.p.start.toFixed(4)}, ${ECG.p.end.toFixed(4)} );
	v += ${ECG.q.amp.toFixed(4)} * ecgNarrow( tau, ${ECG.q.at.toFixed(4)}, ${ECG.q.half.toFixed(4)} );
	v += ${ECG.r.amp.toFixed(4)} * ecgNarrow( tau, ${ECG.r.at.toFixed(4)}, ${ECG.r.half.toFixed(4)} );
	v += ${ECG.s.amp.toFixed(4)} * ecgNarrow( tau, ${ECG.s.at.toFixed(4)}, ${ECG.s.half.toFixed(4)} );
	float tS = dub - ${ECG.t.startBeforeS2.toFixed(4)};
	float tP = dub - ${ECG.t.peakBeforeS2.toFixed(4)};
	if ( tau > tS && tau < dub ) {
		float hf = tau < tP ? ( tau - tS ) / ( tP - tS ) : 1.0 + ( tau - tP ) / ( dub - tP );
		float s = sin( 1.5707963 * hf );
		v += ${ECG.t.amp.toFixed(4)} * s * s;
	}
	if ( st > 0.0 && tau > ${ECG.j.toFixed(4)} && tau < dub ) {
		float rise = min( 1.0, ( tau - ${ECG.j.toFixed(4)} ) / ${ECG.stRiseSeconds.toFixed(4)} );
		float fall = tau < tP ? 1.0 : 1.0 - ( tau - tP ) / ( dub - tP );
		v += st * rise * fall;
	}
	return v;
}
// Value drawn at sweep position x (0..1); -1e3 inside the erase gap.
float ecgTraceAt( float x ) {
	float back = uEcgSweep.x - x;
	back -= floor( back );
	if ( back > 1.0 - uEcgSweep.z ) return -1e3;
	float t = -back * uEcgSweep.y;
	float v = 0.0;
	for ( int i = 0; i < ${ECG.ringBeats}; i++ ) {
		vec4 b = uEcgBeats[ i ];
		if ( b.y > 0.0 && t >= b.w ) v += ecgComplex( t - b.x, b.y, b.z );
	}
	return v;
}
`;

/**
 * @param {{ cardiac: object }} options the shared cardiac driver
 *   (createCardiacDriver); its update runs first each frame.
 */
export function createEcg({ cardiac }) {
	const S = ECG.sweepSeconds;
	const n = ECG.ringBeats;
	// Ring of beats in ECG time: S1, dub, ST height, drawn-from.
	const ring = new Float64Array(4 * n);
	let head = 0;
	let count = 0;
	const beatsU = new Float32Array(4 * n);
	const uniforms = {
		uEcgSweep: { value: new THREE.Vector4(0, S, ECG.gapShare, 0) },
		uEcgBeats: { value: beatsU },
	};
	const state = {
		/** ECG time (s): advances only while not frozen. */
		t: 0,
		x: 0,
		y: 0,
		sweepSeconds: S,
		rate: CARDIAC.restRate,
		stLevel: 0,
		stHeight: 0,
		frozen: false,
		/** Static-trace fallback: 0 rest (70), 1 fast (100), 2 ST raised. */
		traceIndex: 0,
		wraps: 0,
		lastBeat: -1,
		/** Delay of the trace behind the heart after a calm resume (s),
		 *  worked off by ECG.resyncPerBeat per beat. */
		lag: 0,
	};

	function push(s1, dub, st, from) {
		const o = 4 * head;
		ring[o] = s1;
		ring[o + 1] = dub;
		ring[o + 2] = st;
		ring[o + 3] = from;
		head = (head + 1) % n;
		if (count < n) count++;
	}
	/** The predicted next beat (P before its S1 is drawn ahead of time). */
	const next = { s1: 0, dub: 0, st: 0, from: 0, on: false };

	function valueAt(t) {
		let v = 0;
		for (let i = 0; i < count; i++) {
			const o = 4 * i;
			if (t >= ring[o + 3]) v += ecgComplex(t - ring[o], ring[o + 1], ring[o + 2]);
		}
		if (next.on && t >= next.from) v += ecgComplex(t - next.s1, next.dub, next.st);
		return v;
	}

	function syncBeats() {
		const cs = cardiac.state;
		if (cs.beatIndex !== state.lastBeat) {
			// A new beat began (sinceBeat ago, in the driver's clock).
			let s1 = state.t - cs.sinceBeat + state.lag;
			// Never re-draw the past: the beat's P lies after what is drawn.
			const drawnTo = state.t;
			const pStart = s1 + ECG.p.start;
			if (next.on && Math.abs(next.s1 - s1) < 0.05) s1 = next.s1;
			else if (pStart < drawnTo && state.lastBeat >= 0) {
				// Unexpected beat (calm resume): delay the trace, never cut a
				// complex (F-210 (7): no dropped or irregular beat).
				state.lag += drawnTo - pStart;
				s1 += drawnTo - pStart;
			}
			push(s1, cs.dub, state.stHeight, next.on && Math.abs(next.s1 - s1) < 1e-6 ? next.from : Math.min(s1 + ECG.p.start, drawnTo));
			state.lastBeat = cs.beatIndex;
			const dec = Math.min(state.lag, ECG.resyncPerBeat);
			state.lag -= dec;
			// Its successor, from this beat's period (exact on the own clock;
			// the audio reading gives the current beat's period).
			const period = cs.period;
			const nextPeriod = cardiac.periodOfBeat ? cardiac.periodOfBeat(cs.beatIndex + 1) : period;
			next.s1 = s1 + period - dec;
			next.dub = dubOf(nextPeriod);
			next.st = state.stHeight;
			next.from = state.t;
			next.on = true;
		}
	}

	function writeUniforms() {
		const now = state.t;
		uniforms.uEcgSweep.value.set(state.x, S, ECG.gapShare, state.frozen ? 1 : 0);
		let k = 0;
		for (let i = 0; i < count && k < n; i++, k++) {
			const o = 4 * i;
			beatsU[4 * k] = ring[o] - now;
			beatsU[4 * k + 1] = ring[o + 1];
			beatsU[4 * k + 2] = ring[o + 2];
			beatsU[4 * k + 3] = ring[o + 3] - now;
		}
		// The predicted beat replaces the oldest slot when the ring is full.
		if (next.on) {
			const slot = k < n ? k++ : (head + 0) % n;
			beatsU[4 * slot] = next.s1 - now;
			beatsU[4 * slot + 1] = next.dub;
			beatsU[4 * slot + 2] = next.st;
			beatsU[4 * slot + 3] = next.from - now;
		}
		for (; k < n; k++) beatsU[4 * k + 1] = 0;
	}

	function chooseTrace() {
		state.traceIndex = state.stHeight > 0.5 * ECG.stRaised ? 2 : state.rate >= ECG.fastTraceRate ? 1 : 0;
	}

	const api = {
		state,
		uniforms,
		/** Per frame, after cardiac.update (no allocation). */
		update(delta) {
			const cs = cardiac.state;
			state.rate = cs.rate;
			if (!state.frozen && delta > 0) {
				const before = Math.floor(state.t / S);
				state.t += Math.min(delta, 0.1);
				if (Math.floor(state.t / S) !== before) {
					state.wraps++;
					chooseTrace();
				}
			}
			if (!state.frozen) syncBeats();
			state.x = (state.t / S) % 1;
			state.y = valueAt(state.t);
			writeUniforms();
			return state;
		},
		/** ST level 0..1 of ECG.stRaised (blocked state: 1; ramp it with the
		 *  LAD sequence; each newly drawn complex takes the level in force). */
		setSt(level) {
			state.stLevel = Math.max(0, Math.min(1, level));
			state.stHeight = ecgStHeight(state.stLevel);
			if (next.on && next.from >= state.t - 1e-9) next.st = state.stHeight;
		},
		/** Calm view: the head stops where it is; the trace stays (never flat). */
		setFrozen(on) {
			state.frozen = !!on;
		},
		/** Clear the record (under a fade: a new view starts a new sweep). The
		 *  first sweep then shows only what has been written. */
		clear() {
			count = 0;
			head = 0;
			next.on = false;
			state.lastBeat = -1;
			state.lag = 0;
		},
		/** Drawn value at sweep position x (0..1); null inside the erase
		 *  gap ahead of the head. */
		sample(x) {
			let back = state.x - x;
			back -= Math.floor(back);
			if (back > 1 - ECG.gapShare) return null;
			return valueAt(state.t - back * S);
		},
		/** The sweep into `array` (n samples over x 0..1; gap = NaN). */
		fill(array) {
			const m = array.length;
			for (let i = 0; i < m; i++) {
				const v = api.sample(i / m);
				array[i] = v === null ? NaN : v;
			}
			return array;
		},
		/** Time (ECG clock) of a drawn position x (audits). */
		timeAt(x) {
			let back = state.x - x;
			back -= Math.floor(back);
			return state.t - back * S;
		},
		valueAt,
	};
	return api;
}

/** Whether the trace panel may show in a heart state (F-210 (5), (6)):
 *  absent in (c) reopened and (d); in rides, at 20,000x, on the cutaway
 *  and in the replay the lesson does not show it. */
export function ecgAllowed(heartState) {
	return heartState !== 'cr' && heartState !== 'd';
}
