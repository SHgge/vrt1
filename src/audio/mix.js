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
	// Update 01 (SOUND_LIST part I): the cutaway's flow on the tool chain,
	// the window air on the far chain, the model-return pad. MEASURED
	// 2026-12-05 (?dev=u01-audio offline, headless Chrome, 48 kHz): flow at
	// 1 -8.4 (target -8), air -25.9 (target -22; the wide band-pass
	// estimate is high), pad alone -11.6 (target -10).
	modelFlowDb: 0.4,
	airDb: 3.9,
	mdlPadDb: 1.6,
	// Wave C fix round (QA M-6, D-033 item 6). MEASURED 2026-12-05 with
	// the holdParam ramp fix in place (offline, headless Chrome, 48 kHz,
	// each chain alone): the SND-LAPSE wash (band-pass 600 Hz, Q 0.5)
	// -12.9 for its -9 (the wide band-pass estimate is high, as for the
	// air); the wire (500 Hz, Q 2) -7.5 for its -8.
	washDb: 3.9,
	wireDb: -0.5,
	// Update 02 (SOUND_LIST part V): the body's flow on the far chain
	// (band-pass 300 Hz, Q 0.6). MEASURED 2026-12-08 (?dev=u02-audio
	// offline, headless Chrome, 48 kHz) with the air's +3.9: floor -17.8,
	// swell peak -13.9 for -20 / -16 (the swell 3.9 dB, design 4).
	// T-009: the body's flow is a LOW-pass at 220 Hz (Q 0.9) now; MEASURED
	// 2026-12-09 (offline, headless Chrome, 48 kHz, T-009 evidence) with
	// 1.7: 20 ms peaks -5.9, floor -20 for -9 / -19; trimmed by 2 dB so the
	// body's whole mix stays at its old loudness (-7.9 rel. REF before).
	bodyFlowDb: -0.3,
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
	// SOUND_LIST I.2 SND-HRT-STAND: the beat at the stand of the selected
	// heart in the model room (the values of ROOM, chest 300 Hz). The same
	// recipe for both hearts and in every patient state (FN-U-S3).
	STAND: { level: -8, chest: 300, place: 'stand' },
	// SOUND_LIST V.2 SND-HRT-BODY: the beat at the model's heart inside the
	// see-through body (levels L0-L2), the values of STAND and ROOM so the
	// Update 01 and Update 02 routes sound alike. One identical sound in
	// every state of the heart (FN-U-S3, R-13 FN-V-S1).
	BODY: { level: -8, chest: 300, place: 'body' },
};
/** B.2 LIFE: the chest low-pass closes one step per dial mark of S0-06. */
export const LIFE_CHEST = [400, 340, 290, 250];

/** B.2 recipe of one beat. Times in seconds, dB relative to the lub tone.
 *  T-009 (D-046): a soft low thud, felt more than heard - lower glide
 *  (lub 100 -> 52 Hz; its octave carries it on the headset's speakers),
 *  slower attack, longer body, the skin click 6 dB softer and lower. `db`
 *  trims each part so a beat's RMS stays where the old 140 Hz recipe put
 *  it (MEASURED offline 2026-12-09, T-009 evidence): every heartbeat level
 *  of C.2 is unchanged. The dub's envelope still ends inside GAP.afterDub. */
export const BEAT_RECIPE = {
	lub: { f0: 100, f1: 52, glide: 0.13, a: 0.02, d: 0.1, db: -2.6, skinHz: 170 },
	dub: { f0: 124, f1: 70, glide: 0.09, a: 0.014, d: 0.045, db: -5.8, skinHz: 210 },
	octaveDb: -6,
	skinDb: -14,
	skinQ: 1.2,
};

/** B.1 SND-AMB-ROOM levels (dB rel. REF). */
export const ROOM_DB = {
	rooms: -10,
	// T-009: route V's room outside the body: calmer and darker (with
	// V_ROOM_LP), so the body's pulse is heard over it, not under it.
	bodyRoom: -13,
	underBed: -20,
	timeStopped: -14,
	calm: -10,
};
export const ROOM_LP = 350;
/** T-009: the room tone's low-pass on route V (L0-L3; Update 01: 420). */
export const V_ROOM_LP = 300;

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
	// `washDb` per preset (B.4, ruled in the Wave C fix round, QA M-6):
	// in an age-dial run the bed and the heartbeat are off and the wash
	// with its ticks IS the cue's level, -4 (wash -4.1 + ticks = -4.0);
	// where the bed stays (S2-07 map, S3-04 / S3-05 replay) the wash sits
	// under it at -13, so the bed's fall in S3-05 is heard through it.
	// -13 is what map and replay have always played in real time; the
	// age run was 7.6 dB under -4 until this round (the old offline -4.1
	// was an artefact of the old ramps, SOUND_LIST change log, C.2).
	presets: {
		decades: { rate: 8, bedOff: true, washDb: -4.1 },
		map: { rate: 8, bedOff: false, washDb: -13 },
		replay: { rate: 4, bedOff: false, washDb: -13 },
	},
	washHz: 600,
	washQ: 0.5,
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
		// The sine inside the band: -3.8 so that the band's sum (this
		// sine, the fifth at -14, the pressure noise at -16) is B.9's -3
		// (MEASURED -2.3 with the sine at -3; Wave C fix round, QA M-6).
		bandDb: -3.8,
		bandSumDb: -3,
		fifthDb: -14,
		noiseHz: 380,
		noiseQ: 1,
		noiseDb: -16,
		attack: 0.15,
		release: 0.3,
		follow: 0.1,
	},
	// B.9 SND-S4-STENT -5: the whole balloon recipe of the mesh tube
	// plays stentDb - press.bandSumDb = 2 dB under the balloon's, so the
	// band reads -5 (it read -1.3 with the old offset stentDb - press.db
	// = +1 dB; QA M-6). The grains are 24 dB under it.
	stentDb: -5,
	stentGrainRate: 6,
};

/** B.9 SND-S4-RETURN: flow 0 -> 1 over 3 s to +3 dB, settles at 0 in 2 s. */
export const RETURN = { rise: 3, peakDb: 3, settle: 2 };

/** B.10 SND-S5-LOG: three sines (196, 245, 294 Hz), A 0.6, held 1.5, D 1.5. */
export const LOG_PAD = { f1: 196, upperBase: 49, db: 0, attack: 0.6, hold: 1.5, release: 1.5 };

/** B.10 SND-S5-FINISH: everything to the room tone over 4 s, the room
 *  tone to silence over 2 s more. The room tone's 2 s fall is even in dB
 *  (an exponential ramp to `roomFloorDb` under its level), then a linear
 *  `roomTail` s to 0: a linear-gain fade sounded nearly level until its
 *  last half second (5.6 s after the press -27.6 rel. REF; with this
 *  curve -39, as designed in Phase 3: QA M-6). */
export const FINISH = { fade: 4, roomFade: 2, roomFloorDb: -32, roomTail: 0.1 };

/** B.3: bed of Scene 5 fades out over 3 s on entering. */
export const SCENE5_BED_FADE = 3;

/** B.8 SND-S3-PLATELET: at most 4 per second and 20 in all. */
export const PLATELET_MAX = 20;

/** Tickers (long even sequences on one world voice, written per frame). */
export const TICKERS = 3;
/** Queued hits per voice (sequences longer than the look-ahead). */
export const VOICE_QUEUE = 16;

// ── Update 01 (T-007 Wave B1; SOUND_LIST part I) ────────────────────

/**
 * I.2 SND-HRT-EFFORT, ruled by FN-U-S2 (docs/reviews/bio-2026-12-05-U01-
 * round2.md; D-025 item 4): "stairs" takes both hearts and the monitor
 * from 70 to 100 per minute over about 8 beats and back over 12, on the
 * one beat clock; the only rate change of the lesson, model room only.
 * The second sound follows the F-162 rule (the gap shrinks much less than
 * the pause): 320 ms at 70, 0.5 % shorter per beat per minute faster,
 * 272 ms at 100 (FN-U-S2: 260-290 ms, 272 accepted).
 */
export const EFFORT = {
	restRate: BEAT_RATE_PER_MIN,
	rate: 100,
	upBeats: 8,
	downBeats: 12,
	dubPerBpm: 0.0016,
};

/** The second sound's offset at `rate` beats per minute (seconds). */
export function dubForRate(rate) {
	return DUB_OFFSET - (rate - BEAT_RATE_PER_MIN) * EFFORT.dubPerBpm;
}

/**
 * I.2 SND-HRT-SWITCH: the heartbeat's place changes only inside the
 * silent gap of a beat, from `afterDub` s after the second sound starts
 * (its envelope has ended: A 12 ms + 5 time constants of 10 ms, plus
 * 30 ms) to `beforeLub` s before the next first sound (30 ms plus one
 * render quantum and a frame of margin). `envEnd` is where the second
 * sound's envelope is taken as 0 for the margin read-out.
 */
export const GAP = { afterDub: 0.09, beforeLub: 0.04, envEnd: 0.06 };

/** I.4 SND-AMB-ROOM model-room colour and SND-ROOM-AIR (far chain). */
export const ROOM_U01 = {
	lp: 420,
	airHz: 650,
	airQ: 0.5,
	airDb: -22,
	airIn: 1.5,
	airInUndock: 1.0,
	airOut: 0.3,
	driftDb: 1,
	driftMin: 8,
	driftMax: 12,
	afterPad: 2,
};

/**
 * I.3 SND-MDL-FLOW / -BLOCK / -RETURN on the tool chain (low-pass mode).
 * `lp` plain cut-off; `blockLp` the cut-off at flow 0 (the low-pass closes
 * with the flow, as the inside bed); `speed` (lens only, FN-U-S1) brightens
 * the cut-off by speed^0.5 (at most half an octave) and lowers the gain by
 * speed^-0.25, so the brighter sound is never louder. Swirl is 0
 * everywhere (FN-U-S1) and is not built.
 */
export const MODEL_FLOW = {
	lp: 300,
	q: 0.7,
	db: -8,
	blockLp: 120,
	speedMax: 2,
	minRamp: 0.4,
	block: 3,
	lastFade: 1,
	rise: 3,
	lensDip: 0.06,
	lensMove: 0.07,
	lensRise: 0.4,
};

/** I.3 the `warm` pad of SND-MDL-RETURN: 200 + 250 Hz, -10, A 2 s, hold
 *  5 s, D 2 s; once per lesson (with SND-S4-RETURN's pad). */
export const MDL_PAD = { f1: 200, f2: 250, db: -10, attack: 2, hold: 5, release: 2 };

/** I.4 SND-ROOM-DOCK / -UNDOCK: the dark part of the world fade (UI-08:
 *  out 0.25-0.5 s); the arrival mark plays when it has passed. */
export const DOCK = { fade: 0.5 };

/** I.5 SND-BUILD-PLACE part 2: one step higher per placement. */
export const BUILD_STEPS = [294, 330, 370, 415, 466, 523, 587];

// ── Update 02 (T-008 Wave B; SOUND_LIST part V) ─────────────────────

/**
 * V.2 SND-BODY-FLOW on the far chain: noise -> band-pass 300 Hz, Q 0.6 ->
 * gain. A floor that never falls to silence (the flow between beats) and
 * one soft swell per beat, written with the beat (3 events): it starts
 * `start` s after the first sound (bio R-13 FN-V-S2: after the brief
 * contraction with closed valves), rises over `attack` s and falls back
 * to the floor with time constant `tau` (near the floor about 100 ms after
 * the second sound). `fadeBeats`: the three-beat fade-in of the heartbeat.
 */
export const BODY_FLOW = {
	// T-009: a LOW-pass now (the far chain switches type while quiet), its
	// corner swept from `hz` to `hzPeak` by each swell; Q 0.9 gives the
	// corner a little body. Nothing of note above about 500 Hz.
	hz: 220,
	q: 0.9,
	floorDb: -19,
	peakDb: -9,
	start: 0.04,
	attack: 0.14,
	tau: 0.12,
	fadeBeats: 3,
	// T-009 (D-046): the pulse layer is a whoosh, not a level step: each
	// swell also opens the low-pass from `hz` to `hzPeak` and closes it
	// with the same time constants (two target ramps per parameter, no
	// value jump, so no click wherever the last swell had got to).
	hzPeak: 420,
	dub: 0,
}

/**
 * T-009 (D-046): the coronary pulse layer, the far chain's swell at L2
 * (the LAD on the heart, real time). Coronary inflow is mainly while the
 * heart relaxes (F-044: 0.30 ml/s mean in systole, 1.38 in diastole; F-045,
 * F-204 (13)), so the swell starts `start` s after the SECOND sound (`dub`
 * 1), the shape of the sim's diastole wave (src/sim/body-u02.js streakWave:
 * rises after S2, falls through diastole), and ebbs to its floor before the
 * next first sound. Bio ruling 2026-12-09 (docs/reviews/bio-2026-12-09-
 * experience-v3.md 2.5): the beat-locked swell belongs to the real-time
 * levels L0-L2 only; in the pod and the ride (L4, slowed 2,200x) there is
 * NO beat-synced surge - the near bed stays steady (only the ride's own
 * S-curve) and only the heartbeat keeps the real-speed beat. Every swell
 * is written on the beat clock (BEAT_RATE_PER_MIN, real speed), never on a
 * slowed time factor.
 */
export const CORO_FLOW = {
	...BODY_FLOW,
	start: 0.05,
	attack: 0.17,
	tau: 0.17,
	dub: 1,
	hz: 200,
	hzPeak: 380,
};
/** T-009: the scene stage's low-pass in the pod (L4): a second pole pair
 *  over every stage sound, with a little lift at its corner (warmth), so
 *  the inside is dark and liquid, not hiss; 18 kHz (open) elsewhere. */
export const POD_STAGE = { hz: 460, q: 1.1, open: 18000 };
/** T-009: the two noise players drift in speed (+/- `depth`, a new target
 *  every `every` s, time constant `tau`), so the 4 s table never repeats
 *  sample-exactly (MEASURED before: 0.96-1.00 correlation at 4.0 s). */
export const DRIFT = { every: 1.3, depth: 0.04, tau: 0.8, rates: [1, 0.917] };

/**
 * V.3 SND-RIDE-BED: the bed near in the pod (`muffle` 1: heard through the
 * pod's wall) with the parameter `ride` 0..1 (how far the pod has matched
 * the stream). At `ride` 1 the cut-off closes by `lpFactor` (never below
 * `lpMin`) and the gain falls by `gainDb`: carried with the blood, the
 * stream sounds closer to still, never faster. `podDb`: the bed's level
 * offset in the pod, so the waiting bed (ride 0) reads V.3's -2 rel. REF
 * (the muffle alone takes it to about -7). `segments`: linear segments per
 * ease (V.3.2). `cancelRamp`: the bed's return to ride 0 under a closed
 * glass (calm, hide) or with a skip's fade.
 * Built deviation from V.3 (recorded there): the floor is 200 Hz, not 240:
 * the muffled bed at flow 1 sits at 252 Hz, so a 240 Hz floor would leave
 * the factor 0.8 almost nothing to do.
 */
export const RIDE = {
	lpFactor: 0.8,
	lpMin: 200,
	gainDb: -4,
	// T-009: 4.4 (was 5): the pod's stage low-pass (POD_STAGE) adds 0.6 dB.
	podDb: 4.4,
	segments: 4,
	cancelRamp: 0.3,
	skipFade: 0.5,
};

/**
 * THE PLANNING PROFILE of one ride (UI_RULES V, UI-143 to UI-145): press ->
 * motion `delay` s (1.0-1.5), an S-curve ease-in of `easeIn` s, a cruise of
 * `cruise` s, an S-curve ease-out of `easeOut` s; 18 s of motion. HOOK: the
 * ride's profile is shared constants of src/sim (createRideProfile:
 * seconds, rampSeconds, cruiseSeconds; rideSpeedFactor(tau, p)) and of xr
 * (src/core computeRideProfile: cueS, rampS, cruiseS, lengthS, shape); the
 * lesson passes THAT object (and optionally the speed-factor function) to
 * startRide(); this constant is only the fallback. Accepted fields, first
 * match wins: delay | cueS | cueSeconds | pressToMotion | startDelay;
 * easeIn | rampIn | rampS | rampSeconds | ramp; easeOut | rampOut | rampS |
 * rampSeconds | ramp; cruise | cruiseS | cruiseSeconds; total | lengthS |
 * seconds | duration (the motion's length; cruise = total - the ramps);
 * curve | shape ('smoothstep' | 'smootherstep'); an optional `fraction(t)`
 * on the profile, or startRide's second argument `speedFactor(tau,
 * profile)`: speed / cruise speed (0..1) at tau s after the motion's start;
 * when given the engine samples THAT function at its breakpoints (one
 * source for picture and sound, V.3.1 rule 1).
 */
export const RIDE_PLAN = { delay: 1.2, easeIn: 3, cruise: 12, easeOut: 3, curve: 'smoothstep' };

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
