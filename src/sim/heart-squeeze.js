/**
 * @file "Pinch a coronary artery on the heart in your hand": the logic of
 * slice A (owner: hemodynamics-sim-engineer; T-011 step 3c; D-056 (4) A,
 * D-057 (3), D-058 (1); candidate mechanic M-03; bio review 2026-12-12
 * part A.1; FACTS F-224, F-065, F-187, F-189, F-164, F-186, F-241). Pure
 * arithmetic: no three.js, no clock of its own, nothing allocated per
 * frame; the scene drives it from the student's hand.
 *
 * A labelled model of "too little blood", never of "a heart attack"
 * (F-113, F-187), played in REAL time (F-224: the real event lasts
 * seconds, so nothing is shortened). The hand shuts one coronary artery of
 * the hand-held heart MODEL (a copy: the body keeps its own heart):
 *   - the artery under the fingers narrows with the squeeze;
 *   - the flow at rest stays FLAT until the artery is about four fifths
 *     shut (F-065, F-187), then falls to nothing at the shut (authored
 *     fall, the rule of clot.js `flowOfNarrowing`);
 *   - the supply overlay of the area this artery feeds comes on AT ONCE
 *     at the shut (a diagram of supply: F-186, F-189);
 *   - that area's contraction falls between 10 and 30 s after the shut to
 *     a floor of 0.1: it never stops and never bulges (F-224, F-189);
 *   - after 60 s the model opens by itself (F-224: "as long as 1 minute");
 *   - after a release the overlay clears within 1-2 s, the contraction
 *     starts to return 17 s later and is back 60 s after the release;
 *   - the beat felt in the hand weakens to about two thirds for the main
 *     LAD and never stops, stumbles or changes its rate (F-189, F-164; the
 *     beat CLOCK is src/sim/cardiac.js's, 70 a minute, never this file's).
 * NO colour of the muscle is an output, here or anywhere (F-241, F-190
 * round 2 (1); bio defect 4): the overlay and the motion are the picture.
 *
 * The muscle is ONE number, `debt`: its seconds without blood. It grows
 * by one second a second while the artery is shut (to 30), holds for 17 s
 * after a release and is then paid back so that the contraction of a full
 * debt is whole 60 s after the release; what is left then is dropped. The
 * contraction is a function of the debt alone, so it never jumps whatever
 * the hand does: a release before 10 s shows nothing, a flutter of short
 * releases cannot dodge the fall, a second pinch inside the wait goes on
 * where the first one left the muscle, and a pinch after the contraction
 * is back takes its 10 s again. (Between the review's times the curve is
 * authored: a smooth step down, and the same one back.)
 *
 *   const pinch = createHeartSqueeze();          // { main: false }: a side branch
 *   per frame: const o = pinch.update(dt, squeeze, calm);
 *     o.narrowing, o.flow         the artery under the fingers
 *     o.overlay, o.overlayLevel   supply overlay of the fed area (0 / 1; ramp)
 *     o.motion                    contraction factor of the fed area
 *     o.beat                      strength factor of the haptic beat
 *     o.done                      shut and released once
 *     o.events                    SQUEEZE_EVENT bits of this frame
 *   pinch.reset(); pinch.skip(); pinch.status()
 *
 * The finger: `squeeze` is the analog trigger 0..1. The scene may latch it
 * at 1 once `o.shut` is true (UI-67: no finger has to hold for 20 s); it
 * lets the latch go at SQUEEZE_EVENT.autoOpen. Calm view: pass calm = true
 * and nothing here moves or counts; the hand's release is seen when the
 * calm ends.
 */
import { CARDIAC, FLOW_PLATEAU_NARROWING, MAX_STEP_SECONDS } from './params.js';
import { flowOfNarrowing } from './clot.js';
import { smooth01 } from './flow.js';

/**
 * Every constant of the pinch (bio review 2026-12-12 part A.1, "copy these";
 * D-058 (1)). Seconds are real seconds at timeScale 1. (x) = one of the FIVE
 * times that the one shortening factor scales.
 */
export const HEART_SQUEEZE = Object.freeze({
	/** 1 = REAL time, strip «Бодит хурд» with HAND.note.2 (F-224; bio:
	 *  "real time is recommended: the 20 s of waiting is the lesson"). A
	 *  build that must shorten passes ONE factor to createHeartSqueeze, never
	 *  under `minTimeScale` (bio A.1): the five (x) times are multiplied by
	 *  it and the strip reads «Товчилсон» (key 'shortened'). */
	timeScale: 1,
	minTimeScale: 0.25,
	/** The artery counts as closed at an analog squeeze of about 0.9
	 *  (authored, bio A.1). */
	shutAt: 0.9,
	/** It opens again under this (design: a band against a trembling
	 *  finger; claims nothing). */
	openBelow: 0.8,
	/** After the model has opened by itself the fingers must let go to
	 *  under this before a new pinch counts (design; claims nothing).
	 *  T-013: 0.35, the hands layer's own "open" value (was 0.2: a finger
	 *  that rests on a real trigger may never read under 0.2), so the band
	 *  0.35 .. 0.9 is the hysteresis between a let-go and a shut. */
	rearmBelow: 0.35,
	/** Resting flow unchanged up to this diameter narrowing (F-065, F-187:
	 *  the same from 17 % to 87 %; the lesson's plateau value). */
	flatTo: FLOW_PLATEAU_NARROWING,
	/** Supply overlay fully on this long after the shut (bio A.1: 0-1 s;
	 *  the heart overlays' own ramp, ART K.3.6: never pulsing). */
	overlayOnSeconds: CARDIAC.overlayRampSeconds,
	/** Overlay off this long after a release (bio A.1: 1-2 s; authored: the
	 *  flow is back at once). */
	overlayOffSeconds: 1.5,
	/** (x) The contraction starts to fall this long after the shut
	 *  (F-224: wall motion abnormal 19 +/- 8 s after the block). */
	fallFrom: 10,
	/** (x) ... and is at its floor here (F-224; centre about 20 s). */
	fallTo: 30,
	/** The floor of the contraction factor: 0.1 (0-0.2), never 0 and never
	 *  negative, no outward bulge (F-224, F-189 round 2; the same value as
	 *  the blocked LAD territory of the two hearts). */
	floor: CARDIAC.ladBlocked,
	/** (x) The longest pinch; then the model opens by itself (F-224: the
	 *  balloon blocked "for periods as long as 1 minute"). A longer block is
	 *  told, never played. */
	maxShut: 60,
	/** (x) The contraction starts to return this long after a release
	 *  (F-224: 17 +/- 8 s after reperfusion). */
	returnFrom: 17,
	/** (x) ... and is fully back here (F-224: "within minutes"; bio A.1:
	 *  60 s, up to 120 allowed). */
	returnTo: 60,
	/** Strength of the beat in the hand while the main LAD's area is at its
	 *  floor: the lesson's "blood pushed per beat" ratio, 47 of 70 ml =
	 *  0.67 (authored from F-189; bio A.1 allows 0.67-0.8). */
	beatMain: CARDIAC.gaugeMl.blocked / CARDIAC.gaugeMl.rest,
	/** A side branch: the beat in the hand does not change (bio A.1). */
	beatSide: 1,
});

/** What happened in a frame (`out.events`, bits; several may be set). */
export const SQUEEZE_EVENT = Object.freeze({
	/** The artery has just been shut. */
	shut: 1,
	/** The fed area's contraction has reached its floor (HAND.fbr.1). */
	down: 2,
	/** The hand has let go (HAND.cap.7, then HAND.fbr.4 - required). */
	open: 4,
	/** The model has opened by itself after the longest pinch. */
	autoOpen: 8,
	/** The contraction has started to return (HAND.fbr.3). */
	returning: 16,
	/** The contraction is fully back. */
	back: 32,
});

/** Contraction factor of the fed area for a debt in seconds (pure; F-224):
 *  1 up to `fallFrom`, the floor from `fallTo`, smooth between. */
export function squeezeMotion(debt) {
	const T = HEART_SQUEEZE;
	return 1 - (1 - T.floor) * smooth01((debt - T.fallFrom) / (T.fallTo - T.fallFrom));
}

/**
 * @param {{ main?: boolean, timeScale?: number }} [options]
 *   main: false = a side branch (the beat in the hand stays whole; default
 *   the main LAD); timeScale: the ONE shortening factor on the five times
 *   (default 1 = real time; held inside minTimeScale .. 1).
 */
export function createHeartSqueeze(options = {}) {
	const T = HEART_SQUEEZE;
	const E = SQUEEZE_EVENT;
	const want = Number.isFinite(options.timeScale) ? options.timeScale : T.timeScale;
	const k = want < T.minTimeScale ? T.minTimeScale : want > 1 ? 1 : want;
	const beatFloor = options.main === false ? T.beatSide : T.beatMain;
	/** Debt paid back per second once the return has begun. */
	const payBack = (T.fallTo - T.fallFrom) / (T.returnTo - T.returnFrom);
	const s = { shut: false, armed: true, shutT: 0, openT: -1, debt: 0, level: 0, sq: 0, done: false, low: false, short: false, paying: false, fell: false, recovered: false, pinches: 0, autoOpens: 0 };
	const out = {
		/** Diameter narrowing of the artery under the fingers, 1 = shut. */
		narrowing: 0,
		/** Flow through it as a share of the resting flow (flat to four fifths). */
		flow: 1,
		shut: false,
		/** Supply overlay of the fed area: 1 from the frame of the shut until
		 *  `overlayOffSeconds` after the release; `overlayLevel` its ramp. */
		overlay: 0,
		overlayLevel: 0,
		/** Contraction factor of the fed area, floor .. 1. */
		motion: 1,
		/** Strength factor of the haptic beat, 0.67 .. 1 (never 0). */
		beat: 1,
		/** The muscle's seconds without blood (unshortened seconds). */
		debt: 0,
		/** Real seconds of the pinch in force; real seconds since the last
		 *  release (-1 before the first and while shut). */
		shutSeconds: 0,
		sinceOpen: -1,
		/** The artery has been shut and released once. */
		done: false,
		/** The contraction has reached its floor at least once; it has come
		 *  back to normal after a fall at least once. */
		fell: false,
		recovered: false,
		pinches: 0,
		autoOpens: 0,
		events: 0,
		calm: false,
		/** Strip time key: 'realSpeed' («Бодит хурд») or 'shortened'. */
		labelKey: k === 1 ? 'realSpeed' : 'shortened',
		timeScale: k,
	};

	function write() {
		out.shut = s.shut;
		// Shut = 1; after the model has opened by itself it stays open until
		// the fingers have let go; else it follows the finger.
		out.narrowing = s.shut ? 1 : s.armed ? Math.min(1, s.sq / T.shutAt) : 0;
		out.flow = s.shut ? 0 : flowOfNarrowing(out.narrowing);
		out.overlay = s.shut || s.level > 0 ? 1 : 0;
		out.overlayLevel = s.level;
		out.motion = squeezeMotion(s.debt);
		out.beat = 1 - ((1 - beatFloor) * (1 - out.motion)) / (1 - T.floor);
		out.debt = s.debt;
		out.shutSeconds = s.shut ? s.shutT * k : 0;
		out.sinceOpen = s.openT < 0 ? -1 : s.openT * k;
		out.done = s.done;
		out.fell = s.fell;
		out.recovered = s.recovered;
		out.pinches = s.pinches;
		out.autoOpens = s.autoOpens;
	}

	/**
	 * Per frame. `squeeze` 0..1 (anything else counts as 0 or 1), `dt` in
	 * seconds (clamped after a hitch), `calm` true = nothing moves or counts.
	 * Returns `out` (the same object every frame).
	 */
	function update(dt, squeeze, calm) {
		out.events = 0;
		out.calm = !!calm;
		if (calm || !(dt > 0)) return out;
		const h = dt > MAX_STEP_SECONDS ? MAX_STEP_SECONDS : dt;
		const sq = squeeze > 0 ? (squeeze < 1 ? squeeze : 1) : 0;
		s.sq = sq;
		let ev = 0;
		// The artery: shut at the end of the finger's travel, open well below.
		if (s.shut) {
			if (sq < T.openBelow) {
				s.shut = false;
				s.openT = 0;
				s.paying = false;
				s.done = true;
				ev |= E.open;
			}
		} else {
			if (!s.armed && sq < T.rearmBelow) s.armed = true;
			if (s.armed && sq >= T.shutAt) {
				s.shut = true;
				s.shutT = 0;
				s.openT = -1;
				s.pinches++;
				ev |= E.shut;
			}
		}
		// The overlay's ramp runs in real seconds (never shortened).
		s.level = s.shut ? Math.min(1, s.level + h / T.overlayOnSeconds) : Math.max(0, s.level - h / T.overlayOffSeconds);
		// The muscle's clock, in seconds of the unshortened event.
		let m = h / k;
		if (s.shut) {
			const left = T.maxShut - s.shutT;
			const use = m < left ? m : left;
			s.shutT += use;
			s.debt = Math.min(T.fallTo, s.debt + use);
			if (s.debt > T.fallFrom) s.short = true;
			if (!s.low && s.debt >= T.fallTo) {
				s.low = true;
				s.fell = true;
				ev |= E.down;
			}
			if (use < m || left <= 0) {
				// The longest pinch: the model opens by itself; what is left
				// of the frame is open time.
				s.shut = false;
				s.armed = false;
				s.openT = 0;
				s.paying = false;
				s.done = true;
				s.autoOpens++;
				ev |= E.autoOpen;
			}
			m -= use;
		}
		if (!s.shut && s.openT >= 0 && m > 0) {
			s.openT += m;
			// Nothing returns for the first `returnFrom` seconds; then the debt
			// is paid back at one rate (the part of this frame after the mark).
			const past = s.openT - T.returnFrom;
			const pay = past < m ? past : m;
			if (pay > 0 && s.debt > 0) {
				if (!s.paying) {
					s.paying = true;
					if (s.short) ev |= E.returning;
				}
				s.debt -= payBack * pay;
				if (s.debt < T.fallTo) s.low = false;
				if (s.debt <= T.fallFrom) {
					// The contraction is whole again (or never fell): the rest of
					// the debt is dropped, so the next pinch again takes its 10 s
					// (F-224 reports the delay for every balloon inflation).
					s.debt = 0;
					if (s.short) {
						s.short = false;
						s.recovered = true;
						ev |= E.back;
					}
				}
			}
		}
		out.events = ev;
		write();
		return out;
	}

	function reset() {
		s.shut = false;
		s.armed = true;
		s.shutT = 0;
		s.openT = -1;
		s.debt = 0;
		s.level = 0;
		s.sq = 0;
		s.done = s.low = s.short = s.paying = s.fell = s.recovered = false;
		s.pinches = s.autoOpens = 0;
		out.events = 0;
		out.calm = false;
		write();
	}

	write();
	return {
		out,
		update,
		reset,
		/** "Skip step": the artery open, the muscle as before, `done` set. */
		skip() {
			reset();
			s.done = true;
			write();
		},
		/** A copy of the outputs (audits, dev read-outs; allocates). */
		status() {
			return Object.assign({}, out);
		},
	};
}

/**
 * Self-test of the pinch (event time, allocates; no GPU, no three.js: runs
 * in the browser inside selftestV31 as V-24..V-27 and under node).
 * @returns {{ pass: boolean, rows: Record<string, { key: string, pass:
 *   boolean, value: object, line: string }>, numbers: object }}
 */
export function auditHeartSqueeze() {
	const T = HEART_SQUEEZE;
	const E = SQUEEZE_EVENT;
	const eps = 1e-9;
	const r3 = (v) => Math.round(v * 1000) / 1000;
	const rows = {};
	const add = (key, pass, value, line) => (rows[key] = { key, pass: !!pass, value, line });
	/** `seconds` of frames at `hz`; sq(t) is the squeeze of the frame that
	 *  ends at t; each(o, t) after every frame. Returns the end time. */
	const run = (m, sq, seconds, hz, each, t0 = 0) => {
		const n = Math.round(seconds * hz);
		for (let i = 1; i <= n; i++) {
			const t = t0 + i / hz;
			const o = m.update(1 / hz, sq(t), false);
			if (each) each(o, t);
		}
		return t0 + n / hz;
	};
	const at = (t, target, hz) => Math.abs(t - target) < 0.5 / hz;
	const names = (bits) => Object.keys(E).filter((n) => bits & E[n]);

	/* ---- bounds; the flat flow; nothing jumps ---- */
	{
		const bad = { narrowingOrder: 0, flowOrder: 0, notFlat: 0, flowAtShut: 0, range: 0, notFinite: 0, jump: 0, colourKey: 0 };
		// The artery as a function of the finger (a fresh model per value).
		let lastN = -1;
		let lastF = 2;
		let flatTo = 0;
		for (let i = 0; i <= 1000; i++) {
			const sq = i / 1000;
			const o = createHeartSqueeze().update(1 / 90, sq, false);
			if (o.narrowing < lastN - eps) bad.narrowingOrder++;
			if (o.flow > lastF + eps) bad.flowOrder++;
			lastN = o.narrowing;
			lastF = o.flow;
			if (o.narrowing <= T.flatTo + eps) {
				if (o.flow !== 1) bad.notFlat++;
				flatTo = sq;
			}
			if ((o.flow === 0) !== o.shut || (o.narrowing === 1) !== o.shut || o.shut !== sq >= T.shutAt) bad.flowAtShut++;
		}
		// A restless hand for 400 s (seeded): every output in range, finite,
		// and the muscle's motion without a jump.
		let seed = 20261212;
		const rnd = () => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296);
		let hold = 0;
		let level = 0;
		const walk = () => {
			if (hold-- <= 0) {
				hold = Math.floor(rnd() * 1800);
				level = rnd() < 0.55 ? 1 : rnd();
			}
			return level;
		};
		const maxStep = ((1 - T.floor) * 1.5) / (T.fallTo - T.fallFrom) / 90 + 1e-6;
		const seen = { minMotion: 1, minBeat: 1, shuts: 0, autoOpens: 0, frames: 0 };
		for (const main of [true, false]) {
			const m = createHeartSqueeze({ main });
			const floorBeat = main ? T.beatMain : T.beatSide;
			let prev = 1;
			run(m, walk, 400, 90, (o) => {
				seen.frames++;
				for (const key of Object.keys(o)) if (typeof o[key] === 'number' && !Number.isFinite(o[key])) bad.notFinite++;
				if (o.narrowing < 0 || o.narrowing > 1 || o.flow < 0 || o.flow > 1 || (o.overlay !== 0 && o.overlay !== 1) || o.overlayLevel < 0 || o.overlayLevel > 1) bad.range++;
				if (o.motion < T.floor - eps || o.motion > 1 || o.beat < floorBeat - eps || o.beat > 1 || o.debt < 0 || o.debt > T.fallTo) bad.range++;
				if (Math.abs(o.motion - prev) > maxStep) bad.jump++;
				prev = o.motion;
				seen.minMotion = Math.min(seen.minMotion, o.motion);
				if (main) seen.minBeat = Math.min(seen.minBeat, o.beat);
			});
			seen.shuts += m.out.pinches;
			seen.autoOpens += m.out.autoOpens;
		}
		// No colour is an output (bio defect 4, F-241).
		for (const key of Object.keys(createHeartSqueeze().out)) if (/colou?r|pale|tint|hue/i.test(key)) bad.colourKey++;
		const value = { bad, flatToSqueeze: flatTo, flatToNarrowing: T.flatTo, shutAt: T.shutAt, restless: { minMotion: r3(seen.minMotion), minBeat: r3(seen.minBeat), shuts: seen.shuts, autoOpens: seen.autoOpens, frames: seen.frames } };
		add('bounds', Object.values(bad).every((v) => v === 0) && Math.abs(flatTo - T.flatTo * T.shutAt) < 0.002 && seen.shuts > 4 && seen.minMotion <= T.floor + 1e-6 && seen.minBeat >= T.beatMain - eps && seen.minBeat > 0.66, value, 'pinch: the narrowing follows the finger and is 1 from the shut (squeeze 0.9); the resting flow is FLAT up to four fifths narrowing (F-065, F-187), falls only beyond it and is 0 only when shut; a restless hand for 400 s keeps every output in range and finite, the contraction between its floor 0.1 and 1 (never 0), the beat between 0.67 and 1, and the motion without a jump; no colour output exists (F-241, bio defect 4)');
	}

	/* ---- the times of F-224 in real time ---- */
	{
		const HZ = 90;
		const release = 40;
		const sq = (t) => (t <= release + eps ? 1 : 0);
		const m = createHeartSqueeze();
		const log = [];
		const sample = {};
		const marks = { m10: 10, m20: 20, m30: 30, m40: 40, r17: release + T.returnFrom, rMid: release + (T.returnFrom + T.returnTo) / 2, r60: release + T.returnTo };
		let overlayFirst = -1;
		let levelFull = -1;
		let overlayOff = -1;
		let doneAt = -1;
		let minMotion = 1;
		let beatAtFloor = 1;
		run(m, sq, 110, HZ, (o, t) => {
			if (o.events) log.push({ t: r3(t), events: names(o.events) });
			for (const key of Object.keys(marks)) if (at(t, marks[key], HZ)) sample[key] = o.motion;
			if (overlayFirst < 0 && o.overlay === 1) overlayFirst = t;
			if (levelFull < 0 && o.overlayLevel >= 1) levelFull = t;
			if (overlayOff < 0 && t > release && o.overlay === 0) overlayOff = t - release;
			if (doneAt < 0 && o.done) doneAt = t;
			if (o.motion < minMotion) {
				minMotion = o.motion;
				beatAtFloor = o.beat;
			}
		});
		// A side branch: the same motion, the beat in the hand whole.
		const side = createHeartSqueeze({ main: false });
		let sideMinBeat = 1;
		let sideMinMotion = 1;
		run(side, sq, 60, HZ, (o) => {
			sideMinBeat = Math.min(sideMinBeat, o.beat);
			sideMinMotion = Math.min(sideMinMotion, o.motion);
		});
		const mid = squeezeMotion((T.fallFrom + T.fallTo) / 2);
		const order = log.map((l) => l.events.join('+'));
		const tOf = (name) => {
			const l = log.find((x) => x.events.includes(name));
			return l ? l.t : -1;
		};
		// The table IS bio's table A.1 (typed here once more, on purpose).
		const table = T.timeScale === 1 && T.minTimeScale === 0.25 && T.shutAt === 0.9 && T.flatTo === 0.8 && T.fallFrom === 10 && T.fallTo === 30 && T.floor === 0.1 && T.maxShut === 60 && T.returnFrom === 17 && T.returnTo === 60 && T.overlayOnSeconds > 0 && T.overlayOnSeconds <= 1 && T.overlayOffSeconds >= 1 && T.overlayOffSeconds <= 2 && T.beatMain >= 0.665 && T.beatMain <= 0.8 && T.beatSide === 1;
		const value = {
			table,
			events: log,
			motion: Object.fromEntries(Object.keys(sample).map((key) => [key, r3(sample[key])])),
			overlay: { onAtS: r3(overlayFirst), fullAtS: r3(levelFull), offAfterReleaseS: r3(overlayOff) },
			doneAtS: r3(doneAt),
			minMotion: r3(minMotion),
			beat: { main: r3(beatAtFloor), side: r3(sideMinBeat) },
			label: m.out.labelKey,
		};
		const frame = 1 / HZ + 1e-6;
		const ok =
			table &&
			order.join(',') === 'shut,down,open,returning,back' &&
			tOf('shut') <= frame && Math.abs(tOf('down') - T.fallTo) <= frame && Math.abs(tOf('open') - release) <= frame + 0.001 && Math.abs(tOf('returning') - (release + T.returnFrom)) <= 2 * frame + 0.001 && Math.abs(tOf('back') - (release + T.returnTo)) <= 2 * frame + 0.001 &&
			overlayFirst <= frame && levelFull <= 1 && overlayOff >= 1 && overlayOff <= 2 &&
			sample.m10 >= 1 - 1e-9 && Math.abs(sample.m20 - mid) < 1e-6 && Math.abs(sample.m30 - T.floor) < 1e-9 && Math.abs(sample.m40 - T.floor) < 1e-9 &&
			Math.abs(sample.r17 - T.floor) < 1e-6 && Math.abs(sample.rMid - mid) < 1e-3 && sample.r60 >= 1 - 1e-6 &&
			Math.abs(minMotion - T.floor) < 1e-9 && minMotion > 0 && doneAt > release && doneAt <= release + frame + 0.001 &&
			beatAtFloor >= 0.67 - 0.005 && beatAtFloor <= 0.8 && Math.abs(beatAtFloor - T.beatMain) < 1e-9 && sideMinBeat === 1 && Math.abs(sideMinMotion - T.floor) < 1e-9 && m.out.labelKey === 'realSpeed' && m.out.fell && m.out.recovered;
		add('timing', ok, value, 'pinch in real time (F-224, bio A.1; the table holds the review\'s numbers): overlay on at once and full within 1 s of the shut; the contraction unchanged at 10 s, half way at 20 s, at its floor 0.1 from 30 s (never 0, no bulge); after the release the overlay is off within 1-2 s, the contraction waits 17 s and is back at 60 s; events shut, down, open, returning, back in this order; `done` only after the release; the beat in the hand 0.67 of normal at the floor for the main LAD, whole for a side branch (F-189); strip key realSpeed');
	}

	/* ---- the longest pinch; early release; flutter; a second pinch; a partial squeeze ---- */
	{
		const HZ = 90;
		const frame = 1 / HZ + 1e-6;
		const bad = { autoOpenTime: 0, reshutWhileHeld: 0, flowAfterAuto: 0, noRearm: 0, earlySeen: 0, earlyDebt: 0, flutterDodged: 0, secondJump: 0, heldLost: 0, partial: 0, repeat: 0 };
		// (a) held for 75 s: opens by itself at 60 s and stays open while held.
		const a = createHeartSqueeze();
		let autoAt = -1;
		let shutsAfter = 0;
		let t = run(a, () => 1, 75, HZ, (o, tt) => {
			if (o.events & E.autoOpen) autoAt = tt;
			if (autoAt >= 0 && tt > autoAt && (o.shut || o.events & E.shut)) shutsAfter++;
			if (autoAt >= 0 && tt > autoAt && (o.flow !== 1 || o.narrowing !== 0)) bad.flowAfterAuto++;
		});
		if (Math.abs(autoAt - T.maxShut) > frame + 0.001 || !a.out.done) bad.autoOpenTime++;
		bad.reshutWhileHeld = shutsAfter;
		// ... a half-way let-go does not re-arm it; a full one does.
		t = run(a, () => 0.5, 1, HZ, null, t);
		t = run(a, () => 1, 1, HZ, null, t);
		if (a.out.shut) bad.noRearm++;
		t = run(a, () => 0, 1, HZ, null, t);
		run(a, () => 1, 1, HZ, null, t);
		if (!a.out.shut || a.out.pinches !== 2) bad.noRearm++;
		// (b) let go after 8 s: nothing to see, and the debt is paid back.
		const b = createHeartSqueeze();
		let bMin = 1;
		let bOverlay = 0;
		run(b, (tt) => (tt <= 8 + eps ? 1 : 0), 60, HZ, (o) => {
			bMin = Math.min(bMin, o.motion);
			bOverlay = Math.max(bOverlay, o.overlay);
		});
		if (bMin < 1 - eps || !b.out.done || b.out.fell || bOverlay !== 1) bad.earlySeen++;
		if (b.out.debt > 1e-6) bad.earlyDebt++;
		// (c) flutter: 9 s shut, 0.2 s open, again and again.
		const c = createHeartSqueeze();
		let cMin = 1;
		run(c, (tt) => (tt % 9.2 < 9 ? 1 : 0), 60, HZ, (o) => (cMin = Math.min(cMin, o.motion)));
		if (cMin > T.floor + 1e-6) bad.flutterDodged++;
		// (d) 20 s shut, 5 s open, shut again: the muscle goes on from where it was.
		const d = createHeartSqueeze();
		let dPrev = 1;
		let dJump = 0;
		let dHeld = [1, 0];
		run(d, (tt) => (tt <= 20 + eps || tt > 25 + eps ? 1 : 0), 40, HZ, (o, tt) => {
			dJump = Math.max(dJump, Math.abs(o.motion - dPrev));
			dPrev = o.motion;
			if (tt > 20 + frame && tt <= 25) dHeld = [Math.min(dHeld[0], o.motion), Math.max(dHeld[1], o.motion)];
		});
		const mid = squeezeMotion(20);
		if (dJump > 0.001) bad.secondJump++;
		if (Math.abs(dHeld[0] - mid) > 1e-6 || Math.abs(dHeld[1] - mid) > 1e-6 || Math.abs(d.out.motion - T.floor) > 1e-9) bad.heldLost++;
		// (e) a partial squeeze (narrowing under four fifths) for two minutes.
		const e = createHeartSqueeze();
		run(e, () => 0.7, 120, HZ, (o) => {
			if (o.flow !== 1 || o.motion !== 1 || o.overlay !== 0 || o.beat !== 1 || o.done || o.shut) bad.partial++;
		});
		// (f) a pinch after the contraction is back takes its 10 s again.
		const f = createHeartSqueeze();
		const again = 35 + T.returnTo + 1;
		const fAt = [0, 0];
		run(f, (tt) => (tt <= 35 + eps || tt > again + eps ? 1 : 0), again + T.fallTo + 1, HZ, (o, tt) => {
			if (at(tt, again + T.fallFrom - 0.1, HZ)) fAt[0] = o.motion;
			if (at(tt, again + T.fallTo + 0.1, HZ)) fAt[1] = o.motion;
		});
		if (fAt[0] < 1 - eps || Math.abs(fAt[1] - T.floor) > 1e-9 || f.out.pinches !== 2) bad.repeat++;
		const value = { bad, autoOpenAtS: r3(autoAt), earlyRelease: { minMotion: r3(bMin), debtAfter60s: r3(b.out.debt) }, flutterMinMotion: r3(cMin), secondPinch: { heldAt: [r3(dHeld[0]), r3(dHeld[1])], maxStep: r3(dJump * 1000) / 1000, endMotion: r3(d.out.motion) }, partialNarrowing: r3(e.out.narrowing), pinchAfterBack: { at9_9s: r3(fAt[0]), at30_1s: r3(fAt[1]) } };
		add('limits', Object.values(bad).every((v) => v === 0), value, 'pinch limits: the model opens by itself after 60 s (F-224), the flow is back although the fingers stay shut, and a new pinch needs the fingers to let go first; a release before 10 s shows the overlay but no change of the contraction and counts as done; a flutter of short releases cannot dodge the fall; a second pinch inside the wait goes on from where the first left the muscle (no jump); a pinch after the contraction is back takes its 10 s again; a partial squeeze under four fifths changes nothing at rest for two minutes (F-065)');
	}

	/* ---- Calm view; the same twice; any frame rate; the one shortening factor ---- */
	{
		const bad = { calmMoved: 0, calmEvents: 0, afterCalm: 0, hitch: 0, notSame: 0, rate: 0, scale: 0, label: 0, overlayScaled: 0 };
		// A hitch: one frame of 5 s counts as the longest step, no more.
		const hit = createHeartSqueeze();
		run(hit, () => 1, 1, 90);
		hit.update(5, 1, false);
		if (Math.abs(hit.out.shutSeconds - (1 + MAX_STEP_SECONDS)) > 1e-6) bad.hitch++;
		// Calm 20 s into a pinch: 600 frames of anything change nothing.
		const m = createHeartSqueeze();
		run(m, () => 1, 20, 90);
		const before = JSON.stringify(m.status());
		for (let i = 0; i < 600; i++) {
			const o = m.update(i % 7 ? 1 / 90 : 1, i % 3 ? 0 : 1, true);
			if (o.events || !o.calm) bad.calmEvents++;
		}
		const frozen = m.status();
		frozen.calm = false;
		if (JSON.stringify(frozen) !== before) bad.calmMoved++;
		// ... and the pinch goes on afterwards: the floor after 10 s more.
		run(m, () => 1, 10, 90, null, 20);
		if (Math.abs(m.out.motion - T.floor) > 1e-9 || m.out.calm) bad.afterCalm++;
		// The same hand twice; 72 and 90 frames a second.
		const script = (tt) => (tt <= 40 + eps ? 1 : 0);
		const marks = [10, 20, 30, 57, 78.5, 100];
		const trace = (hz, options) => {
			const p = createHeartSqueeze(options);
			const got = [];
			run(p, script, 101, hz, (o, tt) => {
				for (const mark of marks) if (at(tt, mark, hz)) got.push(o.motion, o.overlayLevel, o.beat, o.flow);
			});
			return got;
		};
		const a90 = trace(90);
		const b90 = trace(90);
		const a72 = trace(72);
		if (a90.length !== 4 * marks.length || a90.some((v, i) => v !== b90[i])) bad.notSame++;
		let rateErr = 0;
		for (let i = 0; i < a90.length; i++) rateErr = Math.max(rateErr, Math.abs(a90[i] - a72[i]));
		if (a72.length !== a90.length || rateErr > 1e-6) bad.rate++;
		// The one factor: 0.5 halves the five times, the overlay's ramp stays.
		const scaled = {};
		for (const want of [1, 0.5, 0.25, 0.1]) {
			const k = Math.max(T.minTimeScale, want);
			const p = createHeartSqueeze({ timeScale: want });
			const rec = { k: p.out.timeScale, label: p.out.labelKey, down: -1, auto: -1, returning: -1, back: -1, overlayFull: -1 };
			run(p, () => 1, T.maxShut * k + T.returnTo * k + 2, 360, (o, tt) => {
				if (o.events & E.down) rec.down = tt;
				if (o.events & E.autoOpen) rec.auto = tt;
				if (o.events & E.returning) rec.returning = tt - rec.auto;
				if (o.events & E.back) rec.back = tt - rec.auto;
				if (rec.overlayFull < 0 && o.overlayLevel >= 1) rec.overlayFull = tt;
			});
			const tol = 2 / 360 + 0.002;
			if (p.out.timeScale !== k || Math.abs(rec.down - T.fallTo * k) > tol || Math.abs(rec.auto - T.maxShut * k) > tol || Math.abs(rec.returning - T.returnFrom * k) > tol || Math.abs(rec.back - T.returnTo * k) > tol) bad.scale++;
			if (rec.label !== (k === 1 ? 'realSpeed' : 'shortened')) bad.label++;
			if (Math.abs(rec.overlayFull - T.overlayOnSeconds) > tol) bad.overlayScaled++;
			scaled[want] = Object.fromEntries(Object.keys(rec).map((key) => [key, typeof rec[key] === 'number' ? r3(rec[key]) : rec[key]]));
		}
		add('calm', Object.values(bad).every((v) => v === 0), { bad, rateErr, scaled }, 'pinch: Calm view freezes the artery, the overlay, the debt and every clock (600 frames of any input change nothing; no event) and the pinch goes on afterwards; a hitch counts as one longest step; the same hand gives the same numbers twice; 72 and 90 frames a second agree; ONE shortening factor (held at 0.25 or more) scales the five times of F-224 together, leaves the overlay ramp alone and turns the strip key to shortened');
	}

	const list = Object.values(rows);
	return { pass: list.every((r) => r.pass), rows, numbers: { table: HEART_SQUEEZE, rows: list.map((r) => ({ key: r.key, pass: r.pass })) } };
}
