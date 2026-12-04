/**
 * @file Mix constants of the sound list (owner: sound-designer).
 *
 * Every number here is a design starting value from
 * docs/audio/SOUND_LIST.md (cited by part), unmeasured and tuned by ear on
 * the headset (SOUND_LIST H.1). Two numbers come from FACTS: the beat
 * period (F-040: 70 per minute, one beat 0.857 s) and the place of the
 * second heart sound inside the beat (F-162 as corrected by R10: 320 ms).
 */

/** F-040: lesson heart rate 70 per minute. One fixed rate (F-164). */
export const BEAT_RATE_PER_MIN = 70;
export const BEAT_PERIOD = 60 / BEAT_RATE_PER_MIN;
/** F-162 after R10: the second sound starts 320 ms into the beat. */
export const DUB_OFFSET = 0.32;
/** SND-BED-FAR: the swell starts when the second thump has ended. */
export const FAR_SWELL_START = 0.39;
export const FAR_SWELL_ATTACK = 0.12;
/** Time constant of the far swell's fall back to its floor. */
export const FAR_SWELL_TAU = 0.1;
/** D.3: first lub this long after a press or a return from a calm state. */
export const FIRST_BEAT_DELAY = 0.25;
/** D.3: look-ahead of the scheduler (seconds of audio time). */
export const LOOKAHEAD = 0.25;
/** PERF_BUDGET E.7 condition 1: parameter events per frame. */
export const EVENT_BUDGET = 64;
/** B.4 SND-TIME-START: the loudest state of Scene 1 lasts at most 3 s. */
export const REAL_FULL_SECONDS = 3;

/** C.2: REF = the Scene 1 bed at flow 1, about -33 dBFS RMS. */
export const REF_DBFS = -33;

/** @param {number} db @returns {number} linear gain */
export function dbToGain(db) {
	return Math.pow(10, db / 20);
}

/** @param {number} g linear gain @returns {number} dB (-Infinity at 0) */
export function gainToDb(g) {
	return g > 0 ? 20 * Math.log10(g) : -Infinity;
}

export const REF = dbToGain(REF_DBFS);
/** RMS of a sine with peak 1: a one-shot's "loudest moment" is taken as
 *  the RMS of its sine at the envelope peak (C.2: no one-shot above REF). */
export const SINE_PEAK_FOR_RMS = Math.SQRT2;

/**
 * Calibration of the noise layers, MEASURED by the offline render of
 * `?dev=audio` (2026-12-03, headless Chrome, 48 kHz): the pink-band
 * estimate below put the bed 6.0 dB, the room tone 4.1 dB and the far layer 2 dB above their
 * targets. Re-measure after any change of a filter or of the noise table.
 */
export const CAL = {
	bedDb: -1.4,
	roomDb: 0.5,
	farDb: 2.6,
	// Phase 3: the bed on the tool chain (Scene 4, placed on the model),
	// the tool chain's noise (wire, lapse wash, pressure) and the log pad.
	// MEASURED 2026-12-04 (?dev=audio offline): model bed at flow 1 -0.5 dB
	// rel. REF, log pad +1.1 dB above its 0 dB; tool noise on target.
	modelBedDb: 0.5,
	toolNoiseDb: 0,
	logPadDb: -1,
};

/** RMS of the shared noise table (src/audio/noise.js normalises to it). */
export const NOISE_RMS = 0.2;
/** Pink noise: equal power per octave between these limits. */
const PINK_LO = 20;
const PINK_HI = 24000;
const PINK_SPAN = Math.log(PINK_HI / PINK_LO);

/**
 * Approximate RMS of the pink noise table after a filter that passes the
 * band [lo, hi] (equal power per octave). Used to turn a level in dB
 * relative to REF into a gain for a noise-based sound. An estimate; the
 * offline render of `?dev=audio` measures the real values (QA-SND-1).
 */
export function pinkBandRms(lo, hi) {
	const a = Math.max(PINK_LO, lo);
	const b = Math.min(PINK_HI, hi);
	if (b <= a) return NOISE_RMS * 0.05;
	return NOISE_RMS * Math.sqrt(Math.log(b / a) / PINK_SPAN);
}

/** Band of a band-pass of centre f and quality q (-3 dB points, approx.). */
export function bandPassRms(f, q) {
	const bw = f / Math.max(0.3, q);
	return pinkBandRms(Math.max(PINK_LO, f - bw / 2), f + bw / 2);
}

/** A low-pass at fc (12 dB per octave), approx. */
export function lowPassRms(fc) {
	return pinkBandRms(PINK_LO, fc);
}

/**
 * B.2: heartbeat states. level = dB relative to REF; chest = chest
 * low-pass in Hz; place = 'monitor' (CK Cockpit_Monitor) or 'head' (HL).
 * OFF = silent, monitor PAUSED (UI-44).
 */
export const HEART_STATES = {
	OFF: null,
	LIFE: { level: -6, chest: 400, place: 'monitor' },
	REAL: { level: 2, chest: 400, place: 'head' },
	GAUGE: { level: -4, chest: 300, place: 'monitor' },
	ALONE: { level: -4, chest: 260, place: 'monitor' },
	ROOM: { level: -8, chest: 280, place: 'monitor' },
	BACK: { level: -6, chest: 400, chestFrom: 280, chestRamp: 3, place: 'monitor' },
	END: { level: -12, chest: 300, place: 'monitor' },
};
/** B.2 LIFE: the chest low-pass closes one step per dial mark of S0-06. */
export const LIFE_CHEST = [400, 340, 290, 250];

/** B.2 recipe of one beat. Times in seconds, dB relative to the lub tone. */
export const BEAT_RECIPE = {
	lub: { f0: 140, f1: 75, glide: 0.11, a: 0.015, d: 0.045, db: 0, skinHz: 240 },
	dub: { f0: 170, f1: 110, glide: 0.07, a: 0.012, d: 0.03, db: -4, skinHz: 320 },
	octaveDb: -6,
	skinDb: -8,
	skinQ: 1.2,
};

/** B.1 SND-AMB-ROOM levels (dB rel. REF). */
export const ROOM_DB = {
	rooms: -10,
	underBed: -20,
	timeStopped: -14,
	calm: -10,
};
export const ROOM_LP = 350;

/** B.1 SND-BED-NEAR. */
export const BED = {
	lpAtFlow0: 140,
	lpAtFlow1: 420,
	lpReal: 590,
	lpStopped: 120,
	q: 0.7,
	hpAtLumen1: 40,
	hpAtLumenMin: 120,
	lumenMin: 0.3,
	mod1Hz: 0.11,
	mod2Hz: 0.27,
	modDepth: 0.08,
	muffleLp: 0.6,
	muffleDb: -6,
	minRamp: 0.4,
};

/** B.1 SND-BED-FAR (dB rel. REF at REAL). */
export const FAR = { hz: 450, q: 0.8, peakDb: 4, floorDb: -6, afterDb: -6 };

/** B.1 `warm` pad: two sines a major third apart, 2 s attack, held 8 s. */
export const PAD = { f1: 200, f2: 250, lp: 600, db: -6, attack: 2, hold: 8, release: 3 };

/** C.6 ducking and C.9 calm levels. */
export const DUCK = {
	readingDb: -6,
	readingIn: 0.5,
	readingOut: 1.0,
	calmUiDb: -3,
	calmIn: 0.3,
	calmOut: 1.0,
	resumeOut: 1.5,
	sysOff: 0.08,
};

/** C.8 app volume. */
export const VOLUME = { normal: 1, quiet: dbToGain(-8), off: 0, ramp: 0.1 };

/** C.7 limiter. */
export const LIMITER = {
	threshold: -8,
	knee: 0,
	ratio: 20,
	attack: 0.003,
	release: 0.25,
	// C.7: Chromium's compressor adds a make-up gain of its own,
	// 0.6 x (the gain it would take off a 0 dBFS input) = 0.6 x 7.6 dB.
	// MEASURED by `?dev=audio` (2026-12-03): cut 0 (compressor) was 4.6 dB
	// louder than cut 6 (soft clip) on every layer. The trim removes it.
	makeupDb: 4.56,
};
/** C.3: master high-pass. */
export const MASTER_HP = 60;

/** D.4: equal-power panners, inverse distance. The reference distance is
 *  set so that the monitor (about 1.25 m from the eye) is at gain 1, which
 *  makes the 3D panner and its cut-step-1 stereo replacement equally loud. */
export const PANNER = { refDistance: 1.3, rolloff: 1, maxDistance: 20 };

/** C.5 pools (cut step 2 shrinks them to 3 + 2). */
export const POOLS = { world: 4, ui: 3, worldCut: 3, uiCut: 2 };

// ── Scenes 2-5 (Phase 3, T-006) ─────────────────────────────────────

/**
 * B.4 SND-LAPSE: soft even ticks at a constant rate over a quiet noise
 * wash; constant rate and pitch, no acceleration. The wash runs on the
 * tool chain (one 3D place: CK the dial that was pressed), the ticks on
 * one world voice. Presets: decades (age dial, S2-03 / S2-05 / S2-06),
 * map (S2-07 redraw at the panel), replay (S3-04, S3-05).
 * `bedOff`: the bed follows the flow bar to 0 during the run (age dial).
 */
export const LAPSE = {
	presets: {
		decades: { rate: 8, bedOff: true },
		map: { rate: 8, bedOff: false },
		replay: { rate: 4, bedOff: false },
	},
	washHz: 600,
	washQ: 0.5,
	washDb: -9,
	tickDb: -8,
	fadeIn: 0.3,
	fadeOut: 0.3,
	bedRamp: 0.4,
};

/**
 * S3-05 (SCENES S3-05; S1 O-09; SOUND_LIST B.3 / B.8 SND-S3-OCCLUDE): the
 * red stage of 12.0 s at the replay factor, `flow` held at 0.7 and taken
 * to 0 over its last 4 s (the last second a fade to nothing), then a quiet
 * of 4 s (3 s on the jury demo) with only the heartbeat (ALONE) and the
 * room tone at -20.
 */
export const REPLAY = { stage: 12, fall: 4, quiet: 4, quietDemo: 3, from: 0.7, lastFade: 1 };

/** B.9 tools on the tool chain (dB rel. REF). */
export const TOOL = {
	wire: { hz: 500, q: 2, db: -8, attack: 0.06, release: 0.06 },
	// Balloon and mesh tube: a sine whose pitch follows the gauge needle
	// (220 Hz at rest, 330 Hz at the top of the band: a fifth), a second
	// sine a fifth above inside the band, a soft "pressure" noise.
	press: {
		lo: 220,
		hi: 330,
		db: -6,
		bandDb: -3,
		fifthDb: -14,
		noiseHz: 380,
		noiseQ: 1,
		noiseDb: -16,
		attack: 0.15,
		release: 0.3,
		follow: 0.1,
	},
	stentDb: -5,
	stentGrainRate: 6,
};

/** B.9 SND-S4-RETURN: flow 0 -> 1 over 3 s to +3 dB, settles at 0 in 2 s. */
export const RETURN = { rise: 3, peakDb: 3, settle: 2 };

/** B.10 SND-S5-LOG: three sines (196, 245, 294 Hz), A 0.6, held 1.5, D 1.5. */
export const LOG_PAD = { f1: 196, upperBase: 49, db: 0, attack: 0.6, hold: 1.5, release: 1.5 };

/** B.10 SND-S5-FINISH: everything to the room tone over 4 s, the room
 *  tone to silence over 2 s more. */
export const FINISH = { fade: 4, roomFade: 2 };

/** B.3: bed of Scene 5 fades out over 3 s on entering. */
export const SCENE5_BED_FADE = 3;

/** B.8 SND-S3-PLATELET: at most 4 per second and 20 in all. */
export const PLATELET_MAX = 20;

/** Tickers (long even sequences on one world voice, written per frame). */
export const TICKERS = 3;
/** Queued hits per voice (sequences longer than the look-ahead). */
export const VOICE_QUEUE = 16;

/** D.6: the binding cut order, step N applies steps 1..N. */
export const CUT_STEPS = [
	'none',
	'panners-to-stereo',
	'pools-3+2',
	'limiter-to-softclip',
	'bed-modulators-off',
	'pad-off',
	'far-bed-off',
];
