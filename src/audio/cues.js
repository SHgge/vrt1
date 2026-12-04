/**
 * @file Cue table and the voice player (owner: sound-designer).
 *
 * Every one-shot of SOUND_LIST part B that Scenes 0-1 and the global
 * interface need, as DATA: a cue is a list of hits, and a hit is one
 * envelope on the oscillator and / or one on the filtered noise of a pool
 * voice (the synthesis programs of B.0: tick, blip, two-note, noise sweep,
 * thump, partial tone, grain cluster). No node is created to play a cue:
 * the hits are written as parameter automation onto a free voice of a
 * pool that was built once (src/audio/graph.js).
 *
 * Levels are dB relative to REF (C.2), at the loudest moment of the cue.
 * Cue ids are the stable ids of SOUND_LIST; the transitions of B.4
 * (SND-TIME-STOP / START / SLOW, SND-MAG-STEP) are state changes of
 * src/audio/core.js, not cues here.
 */
import {
	REF,
	SINE_PEAK_FOR_RMS,
	bandPassRms,
	dbToGain,
	lowPassRms,
} from './mix.js';

/** Priority (C.5): stingers and scene cues > DONE / RETRY > hints >
 *  hover, aim, cell pass. Narration (5) does not exist in this build. */
const P_SCENE = 4;
const P_UI = 3;
const P_HINT = 2;
const P_LOW = 1;

/** Shorthands that build hit specs. dB are relative to the cue level. */
function tone(f0, a, d, extra = {}) {
	return { osc: { wave: 'sine', f0, a, d, db: 0, ...extra } };
}
function noiseHit(type, f0, q, a, d, extra = {}) {
	return { noise: { type, f0, q, a, d, db: 0, ...extra } };
}
function at(t, hit, pan = 0) {
	return { t, pan, ...hit };
}
function both(oscHit, noise) {
	return { ...oscHit, ...noise };
}

/** The dial voices of SND-DIAL-DETENT (B.4). */
const DIAL_HZ = { mag: 330, time: 392, age: 294, clock: 262 };
/** SND-MAG-STEP arrival pairs per mark (B.4). */
export const MAG_STEP_PAIRS = [
	[392, 330],
	[349, 294],
	[311, 262],
	[277, 233],
];
/** SND-SCAN-ID registers: smaller = higher; only the ORDER is used. */
const SCAN_ID_HZ = { platelet: 660, red: 440, white: 294 };

function detent(hz) {
	return [
		at(
			0,
			both(
				tone(hz, 0.008, 0.03),
				noiseHit('bandpass', 900, 3, 0.008, 0.035, { db: -2 }),
			),
		),
	];
}

function scanId(kind) {
	if (kind === 'fibrin')
		return [at(0, tone(1320, 0.01, 0.09, { wave: 'sine', db: -4 }))];
	const activated = kind === 'activated';
	const f = SCAN_ID_HZ[activated ? 'platelet' : kind] || SCAN_ID_HZ.red;
	const wave = activated ? 'bright' : 'partials';
	return [
		at(0, tone(f, 0.01, 0.08, { wave })),
		at(0.1, tone(f * 1.5, 0.01, 0.08, { wave })),
	];
}

function platelets() {
	// 8 ticks over 0.6 s, left to right unless the caller gives pans.
	const hits = [];
	for (let i = 0; i < 8; i++) {
		const f = 1100 + ((i * 53) % 400);
		hits.push(at(i * 0.075, tone(f, 0.008, 0.02), -0.6 + (1.2 * i) / 7));
	}
	return hits;
}

/**
 * The table. `len` = the cue's length (a second trigger inside it is
 * dropped: C.2 "never stacked on itself"); `minGap` = rate limit in s.
 */
const TABLE = {
	// ── B.11 interface ────────────────────────────────────────────
	'SND-UI-HOVER': {
		bus: 'ui',
		level: -14,
		prio: P_LOW,
		minGap: 1 / 6,
		hits: [at(0, tone(880, 0.008, 0.018))],
	},
	'SND-UI-PRESS': {
		bus: 'ui',
		level: -6,
		prio: P_UI,
		hits: [
			at(
				0,
				both(
					tone(520, 0.008, 0.04),
					noiseHit('bandpass', 1400, 1.5, 0.008, 0.02, { db: -4 }),
				),
			),
		],
	},
	'SND-UI-DONE': {
		bus: 'ui',
		level: -2,
		prio: P_UI,
		hits: [at(0, tone(520, 0.008, 0.05)), at(0.06, tone(780, 0.008, 0.06))],
	},
	'SND-UI-RETRY': {
		bus: 'ui',
		level: -5,
		prio: P_UI,
		hits: [at(0, tone(392, 0.015, 0.06)), at(0.06, tone(349, 0.015, 0.12))],
	},
	'SND-UI-HINT1': {
		bus: 'ui',
		level: -5,
		prio: P_HINT,
		hits: [at(0, tone(660, 0.01, 0.4, { wave: 'bell' }))],
	},
	'SND-UI-HINT2': {
		bus: 'ui',
		level: -7,
		prio: P_HINT,
		repeatGap: 1.0,
		hits: [at(0, tone(440, 0.02, 0.2))],
	},
	'SND-UI-SKIP': {
		bus: 'ui',
		level: -6,
		prio: P_UI,
		// SND-UI-PRESS followed by SND-UI-PAGE.
		hits: [
			at(
				0,
				both(
					tone(520, 0.008, 0.04),
					noiseHit('bandpass', 1400, 1.5, 0.008, 0.02, { db: -4 }),
				),
			),
			at(0.07, noiseHit('bandpass', 1000, 1, 0.015, 0.07, { db: -3 })),
		],
	},
	'SND-UI-MENU': {
		bus: 'ui',
		level: -5,
		prio: P_UI,
		hits: [at(0, tone(523, 0.01, 0.07)), at(0.09, tone(392, 0.01, 0.1))],
	},
	'SND-UI-PAGE': {
		bus: 'ui',
		level: -9,
		prio: P_UI,
		hits: [at(0, noiseHit('bandpass', 1000, 1, 0.015, 0.07))],
	},
	'SND-UI-TOGGLE': {
		bus: 'ui',
		level: -6,
		prio: P_UI,
		variants: {
			on: [at(0, tone(392, 0.008, 0.025)), at(0.03, tone(494, 0.008, 0.03))],
			off: [at(0, tone(494, 0.008, 0.025)), at(0.03, tone(392, 0.008, 0.03))],
			locked: [at(0, noiseHit('lowpass', 600, 0.7, 0.008, 0.04))],
		},
		hits: null,
	},
	'SND-UI-REVEAL': {
		bus: 'ui',
		level: -5,
		prio: P_UI,
		hits: [at(0, noiseHit('bandpass', 400, 1, 0.03, 0.17, { f1: 900, sweep: 0.2 }))],
	},
	'SND-CALM-IN': {
		bus: 'ui',
		level: -6,
		prio: P_SCENE,
		hits: [at(0, noiseHit('lowpass', 300, 0.7, 0.05, 0.35))],
	},
	'SND-CALM-OUT': {
		bus: 'ui',
		level: -6,
		prio: P_SCENE,
		hits: [at(0, noiseHit('lowpass', 300, 0.7, 0.3, 0.3))],
	},
	'SND-CALM-READY': {
		bus: 'ui',
		level: -6,
		prio: P_HINT,
		hits: [at(0, tone(528, 0.01, 0.4, { wave: 'bell' }))],
	},
	'SND-SYS-START': {
		bus: 'ui',
		level: -4,
		prio: P_SCENE,
		hits: [at(0, tone(392, 0.02, 0.18)), at(0.16, tone(494, 0.02, 0.3))],
	},
	'SND-SYS-28MIN': {
		bus: 'ui',
		level: -3,
		prio: P_SCENE,
		hits: [
			at(0, tone(660, 0.01, 0.25, { wave: 'bell' })),
			at(0.28, tone(528, 0.01, 0.3, { wave: 'bell' })),
		],
	},
	// ── B.4 dials ─────────────────────────────────────────────────
	'SND-DIAL-DETENT': {
		bus: 'world',
		level: -3,
		prio: P_SCENE,
		variants: {
			mag: detent(DIAL_HZ.mag),
			time: detent(DIAL_HZ.time),
			age: detent(DIAL_HZ.age),
			clock: detent(DIAL_HZ.clock),
		},
		hits: null,
	},
	'SND-MAG-STEP': {
		bus: 'ui',
		level: -4,
		prio: P_SCENE,
		variants: {
			1: magPair(0),
			2: magPair(1),
			3: magPair(2),
			4: magPair(3),
		},
		hits: null,
	},
	// ── B.10 predictions and the log ──────────────────────────────
	'SND-PRED-COMMIT': {
		bus: 'ui',
		level: -3,
		prio: P_UI,
		hits: [
			at(
				0,
				both(
					tone(440, 0.008, 0.06),
					noiseHit('bandpass', 1200, 2, 0.008, 0.015, { db: -4 }),
				),
			),
		],
	},
	'SND-PRED-REVEAL': {
		bus: 'ui',
		level: -3,
		prio: P_UI,
		// Two EQUAL notes, the first from the left half of the panel.
		hits: [
			at(0, tone(440, 0.01, 0.11), -0.35),
			at(0.15, tone(440, 0.01, 0.11), 0.35),
		],
	},
	'SND-LOG-SAVE': {
		bus: 'ui',
		level: -1,
		prio: P_UI,
		hits: [
			at(0, tone(220, 0.008, 0.06)),
			at(0.1, tone(392, 0.01, 0.07)),
			at(0.18, tone(523, 0.01, 0.1)),
		],
	},
	// ── B.5 scanner ───────────────────────────────────────────────
	'SND-SCAN-AIM': {
		bus: 'world',
		level: -12,
		prio: P_LOW,
		minGap: 1 / 3,
		hits: [at(0, tone(660, 0.008, 0.025))],
	},
	'SND-SCAN-LOCK': {
		bus: 'world',
		level: -3,
		prio: P_SCENE,
		hits: [
			at(0, tone(520, 0.01, 0.04)),
			at(0.08, tone(440, 0.015, 0.14, { f1: 587, glide: 0.15 })),
		],
	},
	'SND-SCAN-ID': {
		bus: 'ui',
		level: 0,
		prio: P_SCENE,
		variants: {
			platelet: scanId('platelet'),
			red: scanId('red'),
			white: scanId('white'),
			activated: scanId('activated'),
			fibrin: scanId('fibrin'),
		},
		hits: null,
	},
	'SND-SCAN-STAIN': {
		bus: 'ui',
		level: -4,
		prio: P_UI,
		variants: {
			on: [at(0, noiseHit('bandpass', 500, 2, 0.02, 0.23, { f1: 1500, sweep: 0.25 }))],
			off: [at(0, noiseHit('bandpass', 1500, 2, 0.02, 0.23, { f1: 500, sweep: 0.25 }))],
		},
		hits: null,
	},
	// ── B.6 Scene 1 ───────────────────────────────────────────────
	'SND-S1-PLATELETS': {
		bus: 'world',
		level: -6,
		prio: P_SCENE,
		hits: platelets(),
	},
	'SND-S1-DENSITY': {
		bus: 'world',
		level: -4,
		prio: P_SCENE,
		variants: {
			fill: [
				at(0, noiseHit('lowpass', 400, 0.7, 0.3, 0.5, { f1: 150, sweep: 0.8 })),
			],
			clear: [
				at(0, noiseHit('lowpass', 150, 0.7, 0.25, 0.35, { f1: 400, sweep: 0.6 })),
			],
		},
		hits: null,
	},
	'SND-S1-TRACER': {
		bus: 'world',
		level: -6,
		prio: P_SCENE,
		hits: [at(0, noiseHit('bandpass', 700, 1, 0.02, 0.18))],
	},
	'SND-CELL-PASS': {
		bus: 'world',
		level: -10,
		prio: P_LOW,
		minGap: 5,
		hits: [at(0, noiseHit('bandpass', 250, 1, 0.25, 0.4))],
	},
};

function magPair(i) {
	const [a, b] = MAG_STEP_PAIRS[i];
	return [at(0, tone(a, 0.01, 0.12)), at(0.04, tone(b, 0.01, 0.16))];
}

/** Compiles amplitudes and lengths once (no work at play time). */
function compile() {
	const out = {};
	for (const id of Object.keys(TABLE)) {
		const def = TABLE[id];
		const lists = def.variants ? def.variants : { default: def.hits };
		const variants = {};
		let firstKey = null;
		for (const key of Object.keys(lists)) {
			if (firstKey === null) firstKey = key;
			variants[key] = compileHits(lists[key], def.level);
		}
		out[id] = {
			id,
			bus: def.bus,
			level: def.level,
			prio: def.prio,
			minGap: def.minGap || 0,
			repeatGap: def.repeatGap || 0,
			variants,
			defaultVariant: firstKey,
			lastStart: -Infinity,
			lastEnd: -Infinity,
		};
	}
	return out;
}

function compileHits(list, level) {
	const hits = [];
	let length = 0;
	let wave = 'sine';
	let usesOsc = false;
	let usesNoise = false;
	let noiseType = 'bandpass';
	for (const h of list) {
		const hit = { t: h.t, pan: h.pan || 0, osc: null, noise: null };
		if (h.osc) {
			usesOsc = true;
			wave = h.osc.wave || 'sine';
			hit.osc = {
				f0: h.osc.f0,
				f1: h.osc.f1 || 0,
				glide: h.osc.glide || 0,
				a: Math.max(0.008, h.osc.a),
				d: h.osc.d,
				amp: REF * dbToGain(level + (h.osc.db || 0)) * SINE_PEAK_FOR_RMS,
			};
			length = Math.max(length, h.t + hit.osc.a + 1.5 * hit.osc.d);
		}
		if (h.noise) {
			usesNoise = true;
			noiseType = h.noise.type;
			const rms =
				h.noise.type === 'lowpass'
					? lowPassRms(Math.max(h.noise.f0, h.noise.f1 || 0))
					: bandPassRms(h.noise.f0, h.noise.q);
			hit.noise = {
				type: h.noise.type,
				f0: h.noise.f0,
				f1: h.noise.f1 || 0,
				sweep: h.noise.sweep || 0,
				q: h.noise.q,
				a: Math.max(0.008, h.noise.a),
				d: h.noise.d,
				amp: (REF * dbToGain(level + (h.noise.db || 0))) / rms,
			};
			length = Math.max(length, h.t + hit.noise.a + 1.5 * hit.noise.d);
		}
		hits.push(hit);
	}
	return { hits, length, wave, usesOsc, usesNoise, noiseType };
}

export const CUES = compile();
/** Every playable cue id (for the dev panel and the tests). */
export const CUE_IDS = Object.keys(CUES);

/** Holds a parameter at its current automated value from time t. */
export function holdParam(param, t) {
	if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(t);
	else {
		param.cancelScheduledValues(t);
		param.setValueAtTime(param.value, t);
	}
}

/**
 * Writes one hit onto a voice at audio time t. Returns the number of
 * parameter events written (PERF_BUDGET E.7 condition 1 counts them).
 */
export function writeHit(voice, hit, t, amp, pitch, pan) {
	let n = 0;
	const o = hit.osc;
	if (o) {
		const f = voice.osc.frequency;
		f.setValueAtTime(o.f0 * pitch, t);
		n++;
		if (o.f1) {
			f.exponentialRampToValueAtTime(o.f1 * pitch, t + o.glide);
			n++;
		}
		const e = voice.oscEnv.gain;
		e.setValueAtTime(0, t);
		e.linearRampToValueAtTime(o.amp * amp, t + o.a);
		e.setTargetAtTime(0, t + o.a, o.d / 3);
		n += 3;
	}
	const z = hit.noise;
	if (z) {
		const f = voice.filter.frequency;
		f.setValueAtTime(z.f0, t);
		voice.filter.Q.setValueAtTime(z.q, t);
		n += 2;
		if (z.f1) {
			f.exponentialRampToValueAtTime(z.f1, t + z.sweep);
			n++;
		}
		const e = voice.noiseEnv.gain;
		e.setValueAtTime(0, t);
		e.linearRampToValueAtTime(z.amp * amp, t + z.a);
		e.setTargetAtTime(0, t + z.a, z.d / 3);
		n += 3;
	}
	voice.pan.pan.setValueAtTime(Math.max(-1, Math.min(1, pan + hit.pan)), t);
	return n + 1;
}

/** Upper bound of the events of one hit (for the frame budget). */
export const MAX_EVENTS_PER_HIT = 13;
