/**
 * @file Route V's sounds of the lesson's own motions and holds (owner:
 * sound-designer; T-009, D-046 / D-047; SOUND_LIST V.13). Loaded with the
 * route-V lesson only (the boot-u02 chunk): the student main chunk carries
 * just the core's `claim` / `curve` hook and `withAudioCore`.
 *
 *   SND-APPROACH   the eased world approach body <-> heart (W2, W8): a dark
 *                  air swell on the tool chain (low-pass noise) whose level
 *                  follows the glide's own speed profile (zero at rest, flat
 *                  in the cruise: no peak), its cut-off opening 170 -> 400 Hz
 *                  on the way in (nearer), closing on the way out
 *   SND-TIME-HOLD  the hold lever, `time` (W4, the decades; in the wall
 *                  close-up L3W, D-052, on the close-up's own timeline,
 *                  `world.cut.closeUp.timeline`): a dark warm
 *                  wash (low-pass 380 Hz, Q 1.2, the section flow's own filter
 *                  type) rising 3 dB over the stretch, a quiet low tone rising
 *                  a minor third (165 -> 196 Hz) and its fifth growing in
 *                  while held; the heartbeat ducked 9 dB, never cut; the
 *                  section's flow (SND-MDL-FLOW) gives the chain to the wash
 *                  and comes back at the stop or the release
 *                  `clot` (W5): no wash; SND-S3-FIBRIN's strokes (-6 dB) while
 *                  held and the section's flow thinning with the clot (to
 *                  0.4 of its level by the block; SND-MDL-BLOCK, the world's,
 *                  takes it to silence at the block)
 *   tools          `wire` / `balloon` / `stent` (W7): the Scene 4 loops on the
 *                  lever (SND-S4-WIRE, SND-S4-INFLATE with its pitch on the
 *                  balloon's opening, SND-S4-STENT with its grains); a
 *                  release keeps the pitch (what was reached stays) and fades
 *                  in 0.4 s; after the stent SND-S4-DEFLATE and
 *                  SND-S4-WITHDRAW with the balloon's own deflate / withdraw
 *
 *   V4 cues        (T-010, D-053 / D-054; SOUND_LIST T.1) played by id with
 *                  the engine's playCue: SND-STATE (variants mark, stop),
 *                  SND-COMPARE, SND-QUIZ-RIGHT, SND-QUIZ-OTHER, SND-SORT,
 *                  SND-HABIT, SND-SCORE, SND-PAUSE, SND-RESUME; data only,
 *                  added to the cue table when this chunk loads (addCues).
 *                  bio 1.3 item 4: the cues of REWARD_CUES never in a step
 *                  of disease (W4-01..W6-02); the engine's getCueLog() lets
 *                  the driver check it
 *   SND-END-MUSIC  the END room's bed (W9-W12): a slow pentatonic loop on
 *                  one world voice (a ticker), `snd.music(true | false)`;
 *                  stopped by every calm state, back when it ends
 *
 * Calm view, a hidden headset, a level or scene change: the core's
 * cutForCalm / setLevel end every one of these (stopTool, the tickers); the
 * heartbeat bus is written back by the session change itself.
 *
 *   const snd = createU02Sound({ world, lever, story, anchor, deflateS });
 *   snd.onEvent(e)      every stage event (approach start)
 *   snd.update(dt)      per frame, BEFORE world.update (lever.running is
 *                       true only before the lever's own update)
 *   snd.music(on)       the END room's music on / off (W9-W12)
 *
 * The functions over a core (`approachSound`, `timeHoldStart`, ...) are
 * exported for the offline renders (docs/research/evidence/T-009/sound2).
 * No allocation per frame: module scratch, named functions for the core.
 *
 * Never a filter cut-off re-written while its own ramp still runs: Chrome's
 * cancelAndHoldAtTime on a BiquadFilter frequency mid-ramp can blow the
 * filter up (+15 dB rel. REF for about 60 ms, offline-measured; README of
 * sound2). So the wash keeps its cut-off fixed, the clot's flow writes
 * (0.4 s ramps) come 0.45 s apart and stop 0.5 s before the stop.
 */
import { CAL, REF, SINE_PEAK_FOR_RMS, dbToGain, lowPassRms } from './mix.js';
import { playCue, setModelFlow, setToolAnchor, setToolGauge, stopCue, withAudioCore } from './engine.js';
import { addCues } from './cues.js';

/** A note on the voice's oscillator (bell wave unless `o.wave`). */
const note = (t, f0, a, d, o) => ({ t, osc: { wave: 'bell', f0, a, d, ...o } });
/** The same hit with a noise envelope (`type` low- or band-pass). */
const air = (hit, type, f0, q, a, d, o) => ({ ...hit, noise: { type, f0, q, a, d, ...o } });

/** SND-END-MUSIC: F major pentatonic, one note per MUSIC_STEP s; '-' = a
 *  rest (the ring fades in 0.3 s at the last pitch). */
const TUNE = 'ACDCAGF-GACAGFG-CDCAGAC-AGFGF---';
const HZ = { F: 349.2, G: 392, A: 440, C: 523.3, D: 587.3 };
export const MUSIC_STEP = 0.9;
export const MUSIC = 'SND-END-MUSIC';
function tune() {
	let f = 440;
	return [...TUNE].map((x, i) => {
		const on = x in HZ;
		if (on) f = HZ[x];
		const h = note(i * MUSIC_STEP, f, on ? 0.04 : 0.3, on ? 1 : 0.3, { legato: true, db: on ? 0 : -40 });
		// A soft low air under the first note of each half (decayed by the next).
		return i % 16 ? h : air(h, 'lowpass', 450, 0.7, 0.6, 2.4, { db: -10 });
	});
}
/** A cue of the UI bus. */
const ui = (level, hits, prio = 3) => ({ bus: 'ui', level, prio, hits });

/**
 * The V4 cues (T-010; SOUND_LIST T.1). Levels dB rel. REF at the loudest
 * moment; every positive cue starts with an attack of 20 ms or more. Neutral:
 * SND-STATE, SND-COMPARE, SND-QUIZ-OTHER, SND-SORT, SND-PAUSE, SND-RESUME.
 * Positive (REWARD_CUES): SND-QUIZ-RIGHT, SND-HABIT, SND-SCORE, the music.
 */
const V4 = {
	// A soft low mallet (B3 with its octave), one pitch, never a rise.
	'SND-STATE': {
		bus: 'world',
		level: -9,
		prio: 3,
		variants: {
			mark: [air(note(0, 247, 0.02, 0.4, { wave: 'octave' }), 'lowpass', 300, 0.7, 0.04, 0.3, { db: -10 })],
			stop: [note(0, 247, 0.02, 0.15, { wave: 'octave', db: -3 })],
		},
	},
	// There and back: a band-pass air up, then down.
	'SND-COMPARE': ui(-9, [
		air({ t: 0 }, 'bandpass', 600, 1, 0.03, 0.12, { f1: 1000, sweep: 0.15 }),
		air({ t: 0.17 }, 'bandpass', 1000, 1, 0.03, 0.15, { f1: 600, sweep: 0.15, db: -2 }),
	]),
	// A4 -> C#5, warm (the bell wave), not quick.
	'SND-QUIZ-RIGHT': ui(-5, [note(0, 440, 0.02, 0.25), note(0.14, 554.4, 0.02, 0.45, { legato: true })]),
	// One plain soft note: neither a fall nor a buzz.
	'SND-QUIZ-OTHER': ui(-9, [note(0, 370, 0.03, 0.3, { wave: 'sine' })]),
	// A card lands: a light swish, then a soft low tap.
	'SND-SORT': ui(-8, [
		air({ t: 0 }, 'bandpass', 1600, 0.8, 0.01, 0.05, { db: -6 }),
		air(note(0.06, 196, 0.01, 0.08, { wave: 'sine', f1: 165, glide: 0.06, db: -4 }), 'bandpass', 350, 0.7, 0.01, 0.1),
	]),
	// G5 -> D6, short and light.
	'SND-HABIT': ui(-7, [note(0, 784, 0.02, 0.12), note(0.07, 1175, 0.02, 0.25, { legato: true, db: -4 })]),
	// G4 B4 D5 over a soft low air; the same for every score.
	'SND-SCORE': ui(
		-5,
		[
			air(note(0, 392, 0.03, 0.3), 'lowpass', 450, 0.7, 0.3, 0.8, { h: 0.3, db: -14 }),
			note(0.18, 494, 0.02, 0.3, { legato: true }),
			note(0.36, 587.3, 0.02, 0.8, { legato: true }),
		],
		4,
	),
	// The pause handle's own press (the core's SND-CALM-IN / SND-UI-MENU
	// follows from the session state); RESUME a shade brighter.
	'SND-PAUSE': ui(-10, [air(note(0, 330, 0.01, 0.05, { wave: 'sine', db: -6 }), 'lowpass', 900, 0.7, 0.01, 0.06)]),
	'SND-RESUME': ui(-10, [air(note(0, 392, 0.01, 0.05, { wave: 'sine', db: -6 }), 'lowpass', 1200, 0.7, 0.01, 0.05)]),
	[MUSIC]: { bus: 'world', level: -15, prio: 1, ticker: { rate: 1 / MUSIC_STEP }, hits: tune() },
};
addCues(V4, { [MUSIC]: 'ticker' });

/** Cues that praise or cheer (bio 1.3 item 4: never during W4-01..W6-02,
 *  checked on getCueLog() of src/audio/engine.js). SND-UI-DONE is a rising
 *  fifth: on a step of disease the lesson plays SND-STATE `stop` instead. */
export const REWARD_CUES = Object.freeze(['SND-QUIZ-RIGHT', 'SND-HABIT', 'SND-SCORE', MUSIC, 'SND-UI-DONE', 'SND-S5-FINISH']);
const MUSIC_PLAY = { duration: Infinity };

/** SND-APPROACH: level (dB rel. REF at the middle cut-off), filter. */
export const APPROACH_SND = Object.freeze({ db: -15, q: 0.7, farHz: 170, nearHz: 400, release: 0.5 });

/** SND-TIME-HOLD (time): wash and tone (dB rel. REF), the heartbeat duck. */
export const TIME_HOLD = Object.freeze({
	db: -12,
	hz: 380,
	q: 1.2,
	rise: 3,
	toneDb: -22,
	tone0: 165,
	tone1: 196,
	fifthDb: -30,
	attack: 0.5,
	release: 0.6,
	heartDb: -9,
	heartIn: 0.8,
	heartOut: 1.0,
});

/** SND-TIME-HOLD (clot): the flow left at the block (before SND-MDL-BLOCK);
 *  the strokes 6 dB under SND-S3-FIBRIN's -8 (offline: at -8 their 100 ms
 *  peaks stood 5 dB over the section's flow; threads, not scratches). */
export const CLOT_SND = Object.freeze({ floor: 0.4, every: 0.45, ramp: 0.4, lastBefore: 0.5, tail: 0.3, strokesDb: -6 });

/** The tools on the lever: release, gauge writes, the fifth's band. */
export const TOOL_HOLD = Object.freeze({ release: 0.4, every: 0.12, band: 0.9, deflateAt: 0.25 });

const TOOL_KIND = { wire: 'wire', balloon: 'inflate', stent: 'stent' };

const TS = new Float32Array(8);
const VS = new Float32Array(8);
/** smoothstep at 1/3 and 2/3. */
const S1 = 7 / 27;
const S2 = 20 / 27;

/** One linear ramp to `value` over `dur` s, from `delay` s on (core.curve). */
function ramp(c, param, value, dur, delay = 0) {
	TS[0] = dur;
	VS[0] = value;
	c.curve(param, delay, TS, VS, 1);
}

/**
 * SND-APPROACH on core `c`: one write for the whole glide (`seconds`, ramps
 * of `rampS`, smoothstep). dirIn: toward the heart. Returns the seconds the
 * schedule lasts (0: not played).
 */
export function approachSound(c, dirIn, seconds, rampS) {
	const A = APPROACH_SND;
	const f0 = dirIn ? A.farHz : A.nearHz;
	const f1 = dirIn ? A.nearHz : A.farHz;
	const d = c.claim('approach', 'lowpass', f0, A.q);
	if (d < 0) return 0;
	const T = Math.max(1, seconds);
	const r = Math.max(0.3, Math.min(rampS, T / 2));
	const fm = Math.sqrt(f0 * f1);
	const amp = (REF * dbToGain(A.db + CAL.modelFlowDb)) / lowPassRms(fm);
	const tool = c.graph.tool;
	TS[0] = r / 3;
	VS[0] = S1 * amp;
	TS[1] = (2 * r) / 3;
	VS[1] = S2 * amp;
	TS[2] = r;
	VS[2] = amp;
	TS[3] = T - r;
	VS[3] = amp;
	TS[4] = T - (2 * r) / 3;
	VS[4] = S2 * amp;
	TS[5] = T - r / 3;
	VS[5] = S1 * amp;
	TS[6] = T;
	VS[6] = 0;
	c.curve(tool.noiseGain.gain, d, TS, VS, 7);
	// The cut-off: two linear halves through the geometric middle (about
	// even in pitch), after setToolFilter's own 20 ms settle.
	TS[0] = T / 2;
	VS[0] = fm;
	TS[1] = T;
	VS[1] = f1;
	c.curve(tool.bp.frequency, d + 0.03, TS, VS, 2);
	return d + T;
}

/** Ends SND-APPROACH early (a hurried or calm glide) or frees the chain. */
export function approachStop(c, rel) {
	if (c.state.tool === 'approach') c.stopTool(rel);
}

/**
 * SND-TIME-HOLD (time) on core `c`: `p` = progress in the stretch (0..1),
 * `remainS` = held seconds to its stop. Ducks the heartbeat. The filter is
 * set once (never ramped while held: see the file comment).
 */
export function timeHoldStart(c, p, remainS) {
	const H = TIME_HOLD;
	const k = Math.max(0, Math.min(1, p));
	const d = c.claim('time', 'lowpass', H.hz, H.q);
	if (d < 0) return false;
	const tool = c.graph.tool;
	const rem = Math.max(H.attack + 0.1, remainS);
	const amp = (REF * dbToGain(H.db + CAL.modelFlowDb)) / lowPassRms(H.hz);
	const sine = REF * SINE_PEAK_FOR_RMS;
	// The bed rises over the stretch (from where the stretch stands).
	TS[0] = H.attack;
	VS[0] = amp * dbToGain(-H.rise * (1 - k));
	TS[1] = rem;
	VS[1] = amp;
	c.curve(tool.noiseGain.gain, d, TS, VS, 2);
	// The tone a minor third up over the stretch; its fifth grows in.
	const f = H.tone0 * Math.pow(H.tone1 / H.tone0, k);
	ramp(c, tool.osc1.frequency, f, 0.02, d);
	ramp(c, tool.osc2.frequency, f * 1.5, 0.02, d);
	ramp(c, tool.osc1.frequency, H.tone1, rem, d + 0.03);
	ramp(c, tool.osc2.frequency, H.tone1 * 1.5, rem, d + 0.03);
	ramp(c, tool.gain1.gain, sine * dbToGain(H.toneDb), H.attack, d + 0.05);
	TS[0] = rem;
	VS[0] = sine * dbToGain(H.fifthDb);
	c.curve(tool.gain2.gain, d + 0.05, TS, VS, 1);
	heartDuck(c, true);
	return true;
}

export function timeHoldStop(c) {
	if (c.state.tool === 'time') c.stopTool(TIME_HOLD.release);
	heartDuck(c, false);
}

/** The heartbeat under SND-TIME-HOLD: down 9 dB, back over 1 s. */
export function heartDuck(c, on) {
	const H = TIME_HOLD;
	const base = c.state.monitorOnly ? 0 : 1;
	ramp(c, c.graph.buses.heart.gain, on ? base * dbToGain(H.heartDb) : base, on ? H.heartIn : H.heartOut);
}

/** SND-TIME-HOLD (clot): the strokes for `remainS` (+ a tail). */
export function clotHoldStart(c, remainS) {
	return c.trigger('SND-S3-FIBRIN', null, 0, 1, dbToGain(CLOT_SND.strokesDb), null, 0, Math.max(0.5, remainS + CLOT_SND.tail));
}

/** A tool's loop on the lever: kind 'wire' | 'inflate' | 'stent'. */
export function toolHoldStart(c, kind, gauge, inBand) {
	c.setToolGauge(gauge, inBand);
	return c.startTool(kind, 0);
}

export function toolHoldStop(c, kind) {
	if (c.state.tool === kind) c.stopTool(TOOL_HOLD.release);
}

/**
 * The lesson's controller (see the file comment). `world.approach` gives
 * `moving` and `status().plan`, `world.cut.closeUp.timeline` the wall
 * close-up's hold (optional); `lever` the hold lever (running, symbol,
 * mesh); `story` the section story (age / clotHold / tools holds, the
 * tools' state and after-stent timeline); `anchor` where the section's
 * sounds come from (Model_Cutaway).
 */
export function createU02Sound({ world, lever, story, anchor = null, deflateS = 1.5 }) {
	let hold = null;
	let since = 0;
	let lastGauge = -1;
	let approachPending = false;
	let approachLeft = 0;
	let deflated = false;
	let withdrawn = false;
	const counts = { approach: 0, time: 0, timeWall: 0, clot: 0, wire: 0, balloon: 0, stent: 0, deflate: 0, withdraw: 0, music: 0 };
	// SND-END-MUSIC: wanted, and the seconds to the next look (once a second).
	let musicOn = false;
	let musicLook = 0;
	const flow = { flow: 1 };
	const at = { object: anchor };
	// Scratch read by the named core functions below.
	let dirIn = true;
	let seconds = 8;
	let rampS = 2.5;
	let progress = 0;
	let remain = 0;
	let overall = 0;
	let kind = 'wire';
	let gauge = 0;
	let inBand = false;

	const fApproach = (c) => approachSound(c, dirIn, seconds, rampS);
	const fApproachEarly = (c) => approachStop(c, APPROACH_SND.release);
	const fApproachFree = (c) => approachStop(c, 0.05);
	const fTimeStart = (c) => timeHoldStart(c, progress, remain);
	const fTimeStop = (c) => timeHoldStop(c);
	const fClotStart = (c) => clotHoldStart(c, remain);
	const fToolStart = (c) => toolHoldStart(c, kind, gauge, inBand);
	const fToolStop = (c) => toolHoldStop(c, kind);
	// 1: start the music, -1: stop it, 0: as it is.
	const fMusic = (c) => {
		const play = musicOn && c.state.session === 'running' && !c.state.finished && !c.isSilent();
		const on = c.tickerActive(MUSIC);
		return play === on ? 0 : play ? 1 : -1;
	};

	/** The hold the lever runs: `time` in the wall close-up (D-052, L3W)
	 *  is the close-up's own age timeline (`world.cut.closeUp.timeline`,
	 *  null off L3W), else the section's (story.age.hold). */
	function timeline(sym) {
		if (sym === 'time') {
			const cu = world.cut && world.cut.closeUp;
			const wall = cu ? cu.timeline : null;
			return wall || story.age.hold;
		}
		return sym === 'clot' ? story.clotHold.hold : story.tools.hold;
	}
	/** progress / remain / overall of the stretch in force; false when done. */
	function measure(h) {
		const n = h.stops.length;
		const i = h.stretch;
		if (i >= n) return false;
		const a = i ? h.stops[i - 1] : h.from;
		const b = h.stops[i];
		progress = b > a ? (h.value - a) / (b - a) : 1;
		const rate = (b - a) / h.seconds[i];
		remain = rate > 0 ? (b - h.value) / rate : 0;
		overall = (h.value - h.from) / (h.stops[n - 1] - h.from || 1);
		return true;
	}
	function toolGauge(sym) {
		if (sym === 'balloon') gauge = story.tools.state.balloonOpen;
		else if (sym === 'stent') gauge = progress * progress * (3 - 2 * progress);
		else gauge = 0;
		inBand = sym !== 'wire' && gauge >= TOOL_HOLD.band;
	}
	/** The clot's flow (after measure): not within lastBefore s of the stop,
	 *  so the world's block never cuts one of these ramps. */
	function thin() {
		if (remain < CLOT_SND.lastBefore) return;
		flow.flow = 1 - (1 - CLOT_SND.floor) * Math.max(0, Math.min(1, overall));
		setModelFlow(flow, CLOT_SND.ramp);
	}

	function startHold(sym) {
		const h = timeline(sym);
		if (!measure(h)) return;
		if (anchor) setToolAnchor(anchor);
		if (sym === 'time') withAudioCore(fTimeStart);
		else if (sym === 'clot') {
			withAudioCore(fClotStart);
			thin();
		} else {
			kind = TOOL_KIND[sym];
			if (!kind) return;
			toolGauge(sym);
			lastGauge = gauge;
			withAudioCore(fToolStart);
		}
		counts[sym === 'time' ? 'time' : sym]++;
		if (sym === 'time' && h !== story.age.hold) counts.timeWall++;
	}
	function stopHold(sym) {
		if (sym === 'time') withAudioCore(fTimeStop);
		else if (sym === 'clot') stopCue('SND-S3-FIBRIN');
		else if (TOOL_KIND[sym]) {
			kind = TOOL_KIND[sym];
			withAudioCore(fToolStop);
		}
	}
	function follow(sym) {
		if (sym === 'clot') {
			if (measure(story.clotHold.hold)) thin();
		} else if (sym === 'balloon' || sym === 'stent') {
			if (!measure(story.tools.hold)) return;
			toolGauge(sym);
			if (Math.abs(gauge - lastGauge) > 0.01) {
				lastGauge = gauge;
				setToolGauge(gauge, inBand);
			}
		}
	}

	return {
		counts,
		onEvent(e) {
			if (!e || e.type !== 'approach' || e.what !== 'start') return;
			const st = world.approach.status();
			const plan = st && st.plan;
			seconds = plan && plan.seconds > 0 ? plan.seconds : 8;
			rampS = plan && plan.rampS > 0 ? plan.rampS : 2.5;
			dirIn = String(e.to) > String(e.from);
			// Written next frame: the level's own change (setLevel, one
			// MAG-STEP pair) goes in this frame's event budget.
			approachPending = true;
		},
		music(on) {
			musicOn = !!on;
			musicLook = 0;
		},
		update(dt) {
			const d = dt > 0 ? Math.min(dt, 0.1) : 0;
			musicLook -= d;
			if (musicLook <= 0) {
				musicLook = 1;
				const r = withAudioCore(fMusic);
				if (r === 1 && playCue(MUSIC, MUSIC_PLAY)) counts.music++;
				else if (r === -1) stopCue(MUSIC);
			}
			if (approachPending) {
				approachPending = false;
				setToolAnchor(null);
				approachLeft = withAudioCore(fApproach) || 0;
				if (approachLeft > 0) counts.approach++;
			} else if (approachLeft > 0) {
				approachLeft -= d;
				if (!world.approach.moving || approachLeft <= 0) {
					withAudioCore(approachLeft > 0.25 ? fApproachEarly : fApproachFree);
					approachLeft = 0;
				}
			}
			const sym = lever.mesh.visible && lever.running ? lever.symbol : null;
			if (sym !== hold) {
				if (hold) stopHold(hold);
				hold = sym;
				since = 0;
				if (sym) startHold(sym);
			} else if (sym) {
				since += d;
				if (since >= (sym === 'clot' ? CLOT_SND.every : TOOL_HOLD.every)) {
					since = 0;
					follow(sym);
				}
			}
			// After the stent: the balloon's deflate and withdraw (the story's
			// own timeline; it waits in a calm view, so do these).
			const t = story.tools;
			if (t.hold.value < t.hold.stops[t.hold.stops.length - 1]) deflated = withdrawn = false;
			else if (t.afterT >= TOOL_HOLD.deflateAt && !deflated) {
				deflated = true;
				counts.deflate++;
				playCue('SND-S4-DEFLATE', at);
			} else if (t.afterT >= deflateS && !withdrawn) {
				withdrawn = true;
				counts.withdraw++;
				playCue('SND-S4-WITHDRAW', at);
			}
		},
		report() {
			return { hold, approachLeft: Math.round(approachLeft * 100) / 100, deflated, withdrawn, musicOn, counts: { ...counts } };
		},
	};
}
