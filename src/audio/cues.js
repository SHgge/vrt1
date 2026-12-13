/**
 * @file Cue table and the voice player (owner: sound-designer).
 *
 * Every one-shot of SOUND_LIST part B (Scenes 0-5 and the global
 * interface), as DATA: a cue is a list of hits, and a hit is one
 * envelope on the oscillator and / or one on the filtered noise of a pool
 * voice (the synthesis programs of B.0: tick, blip, two-note, noise sweep,
 * thump, partial tone, grain cluster). No node is created to play a cue:
 * the hits are written as parameter automation onto a free voice of a
 * pool that was built once (src/audio/graph.js).
 *
 * Levels are dB relative to REF (C.2), at the loudest moment of the cue.
 * Cue ids are the stable ids of SOUND_LIST; the transitions of B.4
 * (SND-TIME-STOP / START / SLOW), the bed transitions SND-S3-OCCLUDE and
 * SND-S4-RETURN, the closing SND-S5-LOG / SND-S5-FINISH and the loops of
 * the tool chain (SND-LAPSE wash, SND-S4-WIRE / -INFLATE / -STENT) are
 * state changes of src/audio/core.js; their one-shot parts (ticks, marks)
 * are variants here. `CUE_KIND` says which is which.
 */
import {
	BUILD_STEPS,
	PLATELET_MAX,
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
	'SND-SYS-30MIN': {
		bus: 'ui',
		level: -2,
		prio: P_SCENE,
		// SND-CALM-IN, then three soft falling notes, once (B.11).
		hits: [
			at(0, noiseHit('lowpass', 300, 0.7, 0.05, 0.35, { db: -4 })),
			at(0.45, tone(494, 0.01, 0.18)),
			at(0.68, tone(440, 0.01, 0.18)),
			at(0.91, tone(392, 0.01, 0.26)),
		],
	},

	// ── B.7 Scene 2 - the white-cell task ─────────────────────────
	'SND-S2-ADHERE': {
		bus: 'world',
		level: -6,
		prio: P_SCENE,
		// Soft "tack": sine 300 Hz, A 10 ms, D 60 ms, with a noise tick.
		hits: [
			at(
				0,
				both(
					tone(300, 0.01, 0.06),
					noiseHit('bandpass', 1200, 1.5, 0.008, 0.02, { db: -8 }),
				),
			),
		],
	},
	'SND-S2-ENTER': {
		bus: 'world',
		level: -3,
		prio: P_SCENE,
		// The short low swell inside the world fade of "go in"; the bed's
		// muffle is the state change (core.setInsideWall). The reverse has
		// no swell.
		hits: [at(0, noiseHit('bandpass', 200, 1, 0.2, 0.3))],
	},
	'SND-S2-ENGULF': {
		bus: 'world',
		level: -2,
		prio: P_SCENE,
		// Variant = how many new droplets arrive (0-6): the swallow, the
		// SAME at every swallow (F-074, SH-04), then one soft tick per
		// arriving droplet, each placed at its droplet (option `positions`).
		variants: engulfVariants(),
		hits: null,
	},
	'SND-S2-STUCK': {
		bus: 'world',
		level: -4,
		prio: P_SCENE,
		// A low settling tone, 150 Hz with its octave, A 200 ms, held 0.3 s,
		// D 0.5 s, one steady pitch ("it stays", never "trapped").
		hits: [at(0, tone(150, 0.2, 0.5, { wave: 'octave', h: 0.3 }))],
	},

	// ── B.8 Scene 3 - from crack to clot ──────────────────────────
	'SND-S3-CUE': {
		bus: 'world',
		level: -6,
		prio: P_SCENE,
		// 392 Hz with the fifth above at -10 dB (wave `fifth` at 196 Hz),
		// A 300 ms, held, D 600 ms: 2 s, steady, no vibrato.
		hits: [at(0, tone(196, 0.3, 0.6, { wave: 'fifth', h: 1.1 }))],
	},
	'SND-S3-CRACK': {
		bus: 'world',
		level: -2,
		prio: P_SCENE,
		// Dry sparse grains, density 2 -> 12 -> 2 per second over 1.5 s,
		// band-pass 1-2.5 kHz; the cluster rises over 200 ms. No tone, no
		// thump, no pitch drop.
		hits: crackGrains(),
	},
	'SND-S3-PLATELET': {
		bus: 'world',
		level: -9,
		prio: P_SCENE,
		minGap: 0.25,
		maxCount: PLATELET_MAX,
		jitter: 0.06,
		// Sine 1.3 kHz with a noise tick, A 8 ms, D 30 ms; pitch +/- 6 %.
		hits: [
			at(
				0,
				both(
					tone(1300, 0.008, 0.03),
					noiseHit('bandpass', 2000, 2, 0.008, 0.01, { db: -8 }),
				),
			),
		],
	},
	'SND-S3-FIBRIN': {
		bus: 'world',
		level: -8,
		prio: P_SCENE,
		// A loop (ticker): soft "thread" strokes 2 per second, band-pass
		// gliding 800 -> 1200 Hz in 300 ms, alternating two close centres.
		ticker: { rate: 2 },
		hits: [
			at(0, noiseHit('bandpass', 800, 3, 0.06, 0.24, { f1: 1200, sweep: 0.3 })),
			at(0, noiseHit('bandpass', 860, 3, 0.06, 0.24, { f1: 1290, sweep: 0.3 })),
		],
	},
	'SND-S3-CLOCK': {
		bus: 'world',
		level: -6,
		prio: P_SCENE,
		// Variant = upper partials left (3, 2, 1, 0): where the diagram is
		// unchanged the note is unchanged; at each later mark one partial
		// fewer (FN-33 decides the marks: the lesson passes the variant).
		variants: {
			3: [at(0, tone(196, 0.02, 0.45, { wave: 'clock3' }))],
			2: [at(0, tone(196, 0.02, 0.45, { wave: 'clock2' }))],
			1: [at(0, tone(196, 0.02, 0.45, { wave: 'clock1' }))],
			0: [at(0, tone(196, 0.02, 0.45))],
		},
		hits: null,
	},
	'SND-S3-CALL': {
		bus: 'world',
		// 0 in B.8; -1 here: the dyad wave measured +1.1 dB (offline, C.2).
		level: -1,
		prio: P_SCENE,
		// Two soft rising dyads of sines (330 + 412 Hz, then 392 + 490 Hz),
		// 200 ms each, 60 ms apart, A 15 ms. Generic: no telephone tone.
		hits: [
			at(0, tone(82.5, 0.015, 0.12, { wave: 'third', h: 0.07 })),
			at(0.26, tone(98, 0.015, 0.16, { wave: 'third', h: 0.07 })),
		],
	},

	// ── B.9 Scene 4 - wire, balloon, mesh tube ────────────────────
	// The loops themselves run on the tool chain (core.startTool); these
	// entries hold their one-shot parts as variants.
	'SND-S4-WIRE': {
		bus: 'world',
		level: -12,
		prio: P_SCENE,
		// `mark`: the soft tick at each route mark passed.
		variants: { mark: [at(0, tone(700, 0.008, 0.025))] },
		hits: null,
	},
	'SND-S4-SLIDEBACK': {
		bus: 'world',
		level: -6,
		prio: P_SCENE,
		// The wire's band-pass gliding down a third over 0.5 s.
		hits: [at(0, noiseHit('bandpass', 500, 2, 0.05, 0.35, { f1: 400, sweep: 0.5 }))],
	},
	'SND-S4-CONTACT': {
		bus: 'world',
		level: -4,
		prio: P_SCENE,
		// Soft thump at 180 Hz, D 80 ms (the lesson plays SND-UI-DONE).
		hits: [at(0, tone(180, 0.01, 0.08, { f1: 160, glide: 0.08 }))],
	},
	'SND-S4-INFLATE': {
		bus: 'world',
		level: -6,
		prio: P_SCENE,
		// `tick`: one soft tick with each of the three drawn count ticks.
		variants: { tick: [at(0, tone(880, 0.008, 0.035))] },
		hits: null,
	},
	'SND-S4-DEFLATE': {
		bus: 'world',
		level: -5,
		prio: P_SCENE,
		// The balloon's tone gliding back to rest in 0.6 s, with a soft
		// noise release below 3 kHz.
		hits: [
			at(
				0,
				both(
					tone(300, 0.02, 0.3, { f1: 220, glide: 0.6, h: 0.3 }),
					noiseHit('lowpass', 1500, 0.7, 0.05, 0.4, { f1: 400, sweep: 0.6, db: -8 }),
				),
			),
		],
	},
	'SND-S4-STENT': {
		bus: 'world',
		level: -5,
		prio: P_SCENE,
		// `grain`: the fine ticks while the mesh opens (a ticker at 6 per
		// second, run by core.startTool('stent')); `seated`: the soft
		// two-note mark at stent_open. No clang, ring or scrape.
		variants: {
			grain: [at(0, tone(1500, 0.008, 0.015, { db: -9 }))],
			seated: [at(0, tone(330, 0.01, 0.1)), at(0.12, tone(440, 0.01, 0.18))],
		},
		hits: null,
	},
	'SND-S4-WITHDRAW': {
		bus: 'world',
		level: -8,
		prio: P_SCENE,
		// The texture of SND-S4-WIRE for 0.6 s, fading.
		hits: [at(0, noiseHit('bandpass', 500, 2, 0.05, 0.4, { h: 0.1 }))],
	},

	// ── B.4 SND-LAPSE: its ticks (the wash is on the tool chain) ─────
	'SND-LAPSE': {
		bus: 'world',
		level: -8,
		prio: P_SCENE,
		variants: { tick: [at(0, noiseHit('bandpass', 1200, 2, 0.008, 0.02))] },
		hits: null,
	},

	// ── B.10 the debrief ──────────────────────────────────────────
	'SND-S5-ORDER': {
		bus: 'ui',
		level: -4,
		prio: P_UI,
		// One step higher per place: "first, second, third, fourth".
		// Superseded by SND-BUILD-PLACE when S5-01 becomes the build game
		// (SOUND_LIST I.5); kept, retired, by B.0's rule.
		variants: {
			1: [at(0, tone(330, 0.01, 0.07))],
			2: [at(0, tone(370, 0.01, 0.07))],
			3: [at(0, tone(415, 0.01, 0.07))],
			4: [at(0, tone(494, 0.01, 0.07))],
		},
		hits: null,
	},

	// ── Update 01 (SOUND_LIST part I) ─────────────────────────────
	// The transitions SND-ROOM-DOCK / -UNDOCK are states of core.js (the
	// room <-> capsule fade); their arrival marks are the `mark` variants
	// here, played by the core when the dark part of the fade has passed.
	// `noCalm`: the cue does not fire in a calm state (I.8), whatever its
	// bus. `legato`: the second note starts from the first one's envelope
	// value (one voice, no reset to 0 mid-sound: no click).
	'SND-ROOM-DOCK': {
		bus: 'world',
		level: -6,
		prio: P_SCENE,
		// A low settle (noise, low-pass 260 Hz, A 60 ms, D 300 ms) under two
		// soft sines 294 then 220 Hz, 50 ms apart, A 15 ms, D 200 ms.
		variants: {
			mark: [
				at(
					0,
					both(
						tone(294, 0.015, 0.2),
						// -8: the low-pass noise estimate reads about 4 dB
						// high (CAL), so the settle sits about 4 dB under.
						noiseHit('lowpass', 260, 0.7, 0.06, 0.3, { db: -8 }),
					),
				),
				at(0.05, tone(220, 0.015, 0.2, { legato: true })),
			],
		},
		hits: null,
	},
	'SND-ROOM-UNDOCK': {
		bus: 'world',
		level: -6,
		prio: P_SCENE,
		// The reverse without the settle: 220 then 294 Hz, 50 ms apart.
		variants: {
			mark: [
				at(0, tone(220, 0.015, 0.2)),
				at(0.05, tone(294, 0.015, 0.2, { legato: true })),
			],
		},
		hits: null,
	},
	'SND-BUILD-PLACE': {
		bus: 'world',
		// -4 in I.5; +1 for the bell wave's normalisation (MEASURED offline
		// 2026-12-05: 1.1 dB under the design next to SND-UI-RETRY).
		level: -3,
		prio: P_SCENE,
		noCalm: true,
		// Variant = the placement in story order (1-7). Part 1 "set down":
		// 200 Hz, A 8 ms, D 70 ms (-6) with a dry noise puff 10 dB below
		// (low-pass 600 Hz, A 8, D 60); part 2, 80 ms later: the bell blip
		// (A 10, D 120) one step higher per placement. One voice: the cue's
		// wave is `bell`, so part 1 carries the bell's soft second harmonic
		// (-12 dB) too.
		variants: buildVariants(),
		hits: null,
	},
	'SND-BUILD-NOTYET': {
		bus: 'ui',
		level: -5,
		prio: P_UI,
		noCalm: true,
		// The recipe of SND-UI-RETRY on purpose: ONE "not this one" sound.
		hits: [at(0, tone(392, 0.015, 0.06)), at(0.06, tone(349, 0.015, 0.12))],
	},
	'SND-LENS-OPEN': {
		bus: 'ui',
		level: -9,
		prio: P_UI,
		noCalm: true,
		// One soft glass-like note (bell 784 Hz, A 10, D 220) with a noise
		// tick (band-pass 1.5 kHz, D 15 ms) 12 dB below. No sweep, no glide.
		hits: [
			at(
				0,
				both(
					tone(784, 0.01, 0.22, { wave: 'bell' }),
					noiseHit('bandpass', 1500, 2, 0.008, 0.015, { db: -12 }),
				),
			),
		],
	},
	'SND-LENS-CLOSE': {
		bus: 'ui',
		// -11 in I.6; +1 for the bell wave (MEASURED 1.2 dB under, 2026-12-05).
		level: -10,
		prio: P_UI,
		noCalm: true,
		// The same note a fourth lower (587 Hz), D 140 ms.
		hits: [at(0, tone(587, 0.01, 0.14, { wave: 'bell' }))],
	},
	// ── Update 02 (SOUND_LIST part V.3) ───────────────────────────
	// The ride's start and stop: a soft release and a soft arrival, never
	// a launch, a thud or a brake. ONE bell note each (no rising line, no
	// sweep, no glide) over a low settle about 10 dB under it (noise,
	// low-pass 280 Hz). The settle's -15: the low-pass noise estimate reads
	// about 4 dB high (CAL, SND-ROOM-DOCK), so it sits about 10 dB under the
	// bell. Levels = V.3's design (-8, -9) with NO bell offset: MEASURED
	// 2026-12-08 with +1 (offline, loudest 100 ms) they read 0.1 / 0.4 dB
	// next to SND-UI-RETRY, about 3 dB over their design offsets (a long
	// bell holds more of its peak in 100 ms than RETRY's blips); without it
	// they stay at their design level and clearly under SND-UI-DONE. Played
	// by core.startRide() at the press and by the core when the profile's
	// ease-out has ended; never in a calm state.
	'SND-RIDE-START': {
		bus: 'ui',
		level: -8,
		prio: P_UI,
		noCalm: true,
		hits: [
			at(
				0,
				both(
					tone(294, 0.015, 0.35, { wave: 'bell' }),
					noiseHit('lowpass', 280, 0.7, 0.04, 0.3, { db: -15 }),
				),
			),
		],
	},
	'SND-RIDE-STOP': {
		bus: 'ui',
		level: -9,
		prio: P_UI,
		noCalm: true,
		hits: [
			at(
				0,
				both(
					tone(220, 0.015, 0.4, { wave: 'bell' }),
					noiseHit('lowpass', 280, 0.7, 0.04, 0.3, { db: -15 }),
				),
			),
		],
	},
};

function buildVariants() {
	const out = {};
	for (let i = 0; i < BUILD_STEPS.length; i++)
		out[i + 1] = [
			at(
				0,
				both(
					tone(200, 0.008, 0.07, { db: -2 }),
					noiseHit('lowpass', 600, 0.7, 0.008, 0.06, { db: -12 }),
				),
			),
			at(0.08, tone(BUILD_STEPS[i], 0.01, 0.12, { wave: 'bell', legato: true })),
		];
	return out;
}

/**
 * How each id of SOUND_LIST parts B, I and V is played (63 + 13 + 5 ids). `cue` = a voice
 * cue of TABLE (with variants); `ticker` = a loop of one voice written per
 * frame; `lapse`, `tool` = a loop on the tool chain plus ticks; `state` =
 * a change of the mix (core.js); `layer` = a persistent layer; `none` =
 * not built (SND-VO-LINE: no narration in the first build, part E).
 */
export const CUE_KIND = {
	'SND-AMB-ROOM': 'layer',
	'SND-HRT-BEAT': 'layer',
	'SND-BED-NEAR': 'layer',
	'SND-BED-FAR': 'layer',
	'SND-TIME-STOP': 'state',
	'SND-TIME-START': 'state',
	'SND-TIME-SLOW': 'state',
	'SND-LAPSE': 'lapse',
	'SND-S3-FIBRIN': 'ticker',
	'SND-S3-OCCLUDE': 'state',
	'SND-S4-WIRE': 'tool',
	'SND-S4-INFLATE': 'tool',
	'SND-S4-STENT': 'tool',
	'SND-S4-RETURN': 'state',
	'SND-S5-LOG': 'state',
	'SND-S5-FINISH': 'state',
	'SND-SYS-OFF': 'state',
	'SND-SYS-RESUME': 'state',
	'SND-VO-LINE': 'none',
	// Update 01 (SOUND_LIST part I, 13 ids).
	'SND-HRT-STAND': 'layer',
	'SND-HRT-SWITCH': 'state',
	'SND-HRT-EFFORT': 'state',
	'SND-MDL-FLOW': 'layer',
	'SND-MDL-BLOCK': 'state',
	'SND-MDL-RETURN': 'state',
	'SND-ROOM-AIR': 'layer',
	'SND-ROOM-DOCK': 'state',
	'SND-ROOM-UNDOCK': 'state',
	// Update 02 (SOUND_LIST part V, 5 ids; SND-RIDE-START / -STOP are voice
	// cues of the table above).
	'SND-HRT-BODY': 'layer',
	'SND-BODY-FLOW': 'layer',
	'SND-RIDE-BED': 'layer',
};

function engulfVariants() {
	const out = {};
	// Arrival tick pitches: 1.0 kHz +/- 6 %, fixed per slot (no rising
	// pitch: not a score).
	const detune = [0, 0.05, -0.04, 0.03, -0.06, 0.02];
	for (let n = 0; n <= 6; n++) {
		const hits = [
			at(
				0,
				both(
					tone(420, 0.012, 0.12, { f1: 315, glide: 0.12 }),
					noiseHit('lowpass', 500, 0.7, 0.012, 0.1, { db: -10 }),
				),
			),
		];
		for (let i = 0; i < n; i++) {
			const h = at(
				0.3 + (0.4 * i) / Math.max(1, n),
				tone(1000 * (1 + detune[i]), 0.008, 0.02, { db: -7 }),
				// Default spread when the caller gives no positions.
				n > 1 ? -0.4 + (0.8 * i) / (n - 1) : 0,
			);
			h.slot = i;
			hits.push(h);
		}
		out[n] = hits;
	}
	return out;
}

function crackGrains() {
	// Density 2 -> 12 -> 2 per second over 1.5 s: rate(t) = 2 + 10 sin(pi t
	// / 1.5); grain k sits where the integral of the rate reaches k + 0.5.
	const hits = [];
	const span = 1.5;
	const centres = [1500, 2100, 1200, 1800, 2400, 1350, 1950, 1100, 2250, 1650, 1250, 2000, 1450];
	let acc = 0;
	let k = 0;
	const dt = 0.002;
	for (let t = 0; t < span && k < 13; t += dt) {
		acc += (2 + 10 * Math.sin((Math.PI * t) / span)) * dt;
		if (acc >= k + 0.5) {
			// The cluster as a whole rises over 200 ms.
			const rise = Math.min(1, (t + 0.04) / 0.2);
			const db = 20 * Math.log10(rise) - (k % 3 === 1 ? 3 : 0);
			hits.push(
				at(
					t,
					noiseHit('bandpass', centres[k], 1.6, 0.008, 0.01, { db }),
					((k * 7) % 5) * 0.06 - 0.12,
				),
			);
			k++;
		}
	}
	return hits;
}

function magPair(i) {
	const [a, b] = MAG_STEP_PAIRS[i];
	return [at(0, tone(a, 0.01, 0.12)), at(0.04, tone(b, 0.01, 0.16))];
}

/** Compiles amplitudes and lengths once (no work at play time); ids
 *  already in `out` are kept. */
function compile(table, out) {
	for (const id of Object.keys(table)) {
		if (out[id]) continue;
		const def = table[id];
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
			// Update 01 (I.8): never fires in a calm state, whatever the bus.
			noCalm: !!def.noCalm,
			// At most this many plays until resetCueCounts() (0 = no limit).
			maxCount: def.maxCount || 0,
			played: 0,
			// Pitch spread per play, +/- (a random table, no allocation).
			jitter: def.jitter || 0,
			// A loop of one voice written per frame (core.startTicker).
			ticker: def.ticker || null,
			variants,
			defaultVariant: firstKey,
			// Index into each core's own rate-limit arrays (core.js): the
			// realtime core and the offline renders must not share them.
			index: Object.keys(out).length,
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
	// The last oscillator hit (for `legato`: the envelope value it has
	// reached when the next note starts).
	let prevOsc = null;
	let prevT = 0;
	for (const h of list) {
		const hit = {
			t: h.t,
			pan: h.pan || 0,
			// Index into the per-play pans of the caller (`positions`), or -1.
			slot: Number.isInteger(h.slot) ? h.slot : -1,
			osc: null,
			noise: null,
		};
		if (h.osc) {
			usesOsc = true;
			wave = h.osc.wave || 'sine';
			hit.osc = {
				f0: h.osc.f0,
				f1: h.osc.f1 || 0,
				glide: h.osc.glide || 0,
				a: Math.max(0.008, h.osc.a),
				h: h.osc.h || 0,
				d: h.osc.d,
				amp: REF * dbToGain(level + (h.osc.db || 0)) * SINE_PEAK_FOR_RMS,
				// `legato`: start from the previous note's envelope value at
				// this hit's time instead of from 0 (0 = from silence).
				from: 0,
			};
			if (h.osc.legato && prevOsc) {
				const dt = h.t - prevT;
				const p = prevOsc;
				let v;
				if (dt <= p.a) v = (p.amp * dt) / p.a;
				else if (dt <= p.a + p.h) v = p.amp;
				else v = p.amp * Math.exp(-(dt - p.a - p.h) / (p.d / 3));
				hit.osc.from = Math.max(1e-6, v);
			}
			prevOsc = hit.osc;
			prevT = h.t;
			length = Math.max(
				length,
				h.t + hit.osc.a + hit.osc.h + 1.5 * hit.osc.d,
			);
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
				h: h.noise.h || 0,
				d: h.noise.d,
				amp: (REF * dbToGain(level + (h.noise.db || 0))) / rms,
			};
			length = Math.max(
				length,
				h.t + hit.noise.a + hit.noise.h + 1.5 * hit.noise.d,
			);
		}
		hits.push(hit);
	}
	return { hits, length, wave, usesOsc, usesNoise, noiseType };
}

export const CUES = compile(TABLE, {});
/** Every playable cue id (for the dev panel and the tests). */
export const CUE_IDS = Object.keys(CUES);

/** Spare rate-limit slots of a core (core.js) for cues added later. */
export const CUE_SLACK = 24;

/**
 * T-010: the cues of a later chunk (route V's V4 set, src/audio/u02-sound.js,
 * boot-u02) join the table and CUE_KIND; a core built before (the engine's,
 * at load) plays them in its CUE_SLACK spare slots.
 */
export function addCues(table, kinds) {
	compile(table, CUES);
	Object.assign(CUE_KIND, kinds);
	for (const id in CUES) if (!CUE_IDS.includes(id)) CUE_IDS.push(id);
}

/**
 * End time and value of the last tracked sequence written on a parameter
 * (`noteEnd`). Needed because `cancelAndHoldAtTime(t)` inserts NO event
 * when the parameter's last event has already finished before t (Web
 * Audio spec, cancelAndHoldAtTime steps 4-5): a linear ramp written next
 * would then start at that old event's time, so after an idle stretch a
 * "ramp of 0.4 s" was in effect a step (found in the Update 01 offline
 * render of SND-MDL-RETURN, 2026-12-05).
 */
const ENDS = new WeakMap();

/**
 * The hold that cuts a RUNNING sequence is placed this much after t (a
 * quarter sample at 48 kHz). T-009 (SOUND_LIST V.13, evidence
 * docs/research/evidence/T-009/sound2): Chrome's cancelAndHoldAtTime at the
 * current render time, cutting a BiquadFilter's frequency ramp, can blow the
 * filter up (+9 to +15 dB rel. REF for about 60 ms; 4 of 24 offline trials,
 * 0 of 24 with the hold a quarter sample later). A value SET at t right
 * after a hold is written at t + HOLD_NUDGE (after the hold, never under it).
 */
export const HOLD_NUDGE = 0.25 / 48000;

/**
 * Holds a parameter at its current automated value from time t. When the
 * last tracked sequence has ended by t, the value is also pinned at t, so
 * the ramp written next starts at t. The record is then spent: a caller
 * that does not call noteEnd() afterwards leaves the old behaviour.
 * @returns {number} events written
 */
export function holdParam(param, t) {
	if (param.cancelAndHoldAtTime) {
		const e = ENDS.get(param);
		if (e && e.t <= t) {
			// Idle at t (the tracked sequences are the only writers of a
			// tracked parameter): nothing to cancel, pin the value.
			param.setValueAtTime(e.v, t);
			e.t = Infinity;
			return 1;
		}
		param.cancelAndHoldAtTime(t + HOLD_NUDGE);
		if (e) e.t = Infinity;
		return 1;
	}
	param.cancelScheduledValues(t);
	param.setValueAtTime(param.value, t);
	return 2;
}

/** Records that the sequence just written on `param` ends at audio time t
 *  at value v (holdParam pins it there). t = Infinity forgets it (a write
 *  whose end value is not known, e.g. a setTarget decay). */
export function noteEnd(param, t, v) {
	let e = ENDS.get(param);
	if (!e) {
		e = { t, v };
		ENDS.set(param, e);
	} else {
		e.t = t;
		e.v = v;
	}
}

/**
 * Writes one hit onto a voice at audio time t. `pan` is the final pan of
 * this hit (the caller adds the hit's own offset, or takes a per-play
 * slot pan). Returns the number of parameter events written (PERF_BUDGET
 * E.7 condition 1 counts them).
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
		e.setValueAtTime(o.from * amp, t);
		e.linearRampToValueAtTime(o.amp * amp, t + o.a);
		if (o.h > 0) {
			e.setValueAtTime(o.amp * amp, t + o.a + o.h);
			n++;
		}
		e.setTargetAtTime(0, t + o.a + o.h, o.d / 3);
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
		if (z.h > 0) {
			e.setValueAtTime(z.amp * amp, t + z.a + z.h);
			n++;
		}
		e.setTargetAtTime(0, t + z.a + z.h, z.d / 3);
		n += 3;
	}
	voice.pan.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), t);
	return n + 1;
}

/** Upper bound of the events of one hit (for the frame budget). */
export const MAX_EVENTS_PER_HIT = 15;

/** A small table of random values in [-1, 1] (pitch jitter; no allocation
 *  and no Math.random per play). Deterministic. */
export const RANDOM = new Float32Array(64);
{
	let x = 12345;
	for (let i = 0; i < RANDOM.length; i++) {
		x = (x * 1103515245 + 12345) & 0x7fffffff;
		RANDOM[i] = (x / 0x7fffffff) * 2 - 1;
	}
}
