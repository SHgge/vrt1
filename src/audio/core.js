/**
 * @file Audio core: mix states, the beat clock and the scheduler
 * (owner: sound-designer).
 *
 * Works on a graph from src/audio/graph.js and on ONE clock that the
 * caller passes in (`clock`, seconds). Audio time = clock + offset. The
 * realtime engine (src/audio/engine.js) drives it once per rendered frame
 * with the audio context's own time; the dev scene drives a second copy
 * on an OfflineAudioContext to measure levels (QA-SND-1).
 *
 * Rules kept here (SOUND_LIST D.3; PERF_BUDGET E.7):
 * - no node is created; every sound is parameter automation;
 * - at most `budget` parameter events per pump (64 per frame): the beat
 *   first, then state ramps, then new cues, then queued hits of running
 *   sequences; what does not fit waits for the next frame, still inside
 *   the 0.25 s look-ahead;
 * - no timer carries sound timing; nothing is allocated per pump.
 *
 * The heartbeat STATE (B.2) decides the monitor: LIVE whenever the
 * effective state is not OFF, whatever the volume, mute or "monitor
 * only" (D.3, UI-44). Calm states and a hidden session force OFF.
 */
import {
	BEAT_PERIOD,
	BEAT_RECIPE,
	BED,
	CAL,
	DUB_OFFSET,
	DUCK,
	FAR,
	FAR_SWELL_ATTACK,
	FAR_SWELL_START,
	FAR_SWELL_TAU,
	FINISH,
	FIRST_BEAT_DELAY,
	HEART_STATES,
	LAPSE,
	LIFE_CHEST,
	LOG_PAD,
	LOOKAHEAD,
	PAD,
	REAL_FULL_SECONDS,
	REF,
	REPLAY,
	RETURN,
	ROOM_DB,
	ROOM_LP,
	SCENE5_BED_FADE,
	SINE_PEAK_FOR_RMS,
	TICKERS,
	TOOL,
	VOLUME,
	bandPassRms,
	dbToGain,
	lowPassRms,
	pinkBandRms,
} from './mix.js';
import {
	CUES,
	CUE_IDS,
	CUE_KIND,
	MAX_EVENTS_PER_HIT,
	RANDOM,
	holdParam,
	writeHit,
} from './cues.js';

/** Session kinds (src/audio/session.js) in which the lesson is paused. */
const CALM_KINDS = {
	calm: 'calm',
	pause: 'calm',
	menu: 'menu',
	teacher: 'menu',
	system: 'system',
	welcome: 'welcome',
	blurred: 'blurred',
	hidden: 'hidden',
	ended: 'hidden',
};

/** Normalisation of the noise layers (estimates; the dev scene measures). */
const BED_RMS = pinkBandRms(BED.hpAtLumen1, BED.lpAtFlow1) / dbToGain(CAL.bedDb);
const FAR_RMS = bandPassRms(FAR.hz, FAR.q) / dbToGain(CAL.farDb);
const ROOM_RMS = lowPassRms(ROOM_LP) / dbToGain(CAL.roomDb);
/** Skin noise of the heartbeat: 8 dB below the tone's RMS (B.2). */
const SKIN_AMP =
	((1 / SINE_PEAK_FOR_RMS) * dbToGain(BEAT_RECIPE.skinDb)) /
	bandPassRms(240, BEAT_RECIPE.skinQ);
const DUB_AMP = dbToGain(BEAT_RECIPE.dub.db);
/** Pad: two sines, each at half the level. */
const PAD_AMP = REF * dbToGain(PAD.db) * SINE_PEAK_FOR_RMS * 0.5;
/** SND-S5-LOG on the pad chain: one sine plus a two-harmonic wave (each
 *  harmonic about half the sine's amplitude after the wave's own
 *  normalisation): RMS = G x 0.707 x sqrt(1.5). */
const LOG_AMP =
	(REF * dbToGain(LOG_PAD.db + CAL.logPadDb)) / (0.7071 * Math.sqrt(1.5));
/** Tool chain noise: a level in dB rel. REF -> the noise gain. */
const toolNoiseAmp = (db, hz, q) =>
	(REF * dbToGain(db + CAL.toolNoiseDb)) / bandPassRms(hz, q);
/** Tool chain sines (gain1 / gain2): a level in dB rel. REF -> amplitude. */
const toolSineAmp = (db) => REF * dbToGain(db) * SINE_PEAK_FOR_RMS;
/** Scenes with their defaults (enterScene). */
const SCENE_SPACE = ['auto', 'auto', 'artery', 'artery', 'room', 'room'];

const TRIGGER_QUEUE = 16;
const TOOL_OF = {
	'SND-S4-WIRE': 'wire',
	'SND-S4-INFLATE': 'inflate',
	'SND-S4-STENT': 'stent',
};
const RING = 8;

/**
 * @param {ReturnType<import('./graph.js').buildGraph>} graph
 */
export function createAudioCore(graph) {
	const g = graph;
	const T = BEAT_PERIOD;
	/** The master trim at rest: it cancels the compressor's make-up gain. */
	const trimBase = g.master.trimBase || 1;

	// ── Clock and frame bookkeeping ──────────────────────────────
	let clock = 0;
	let offset = 0;
	let canWrite = true;
	let budget = Infinity;
	let events = 0;
	/** Events counted at the end of the last pump; what is written
	 *  between two pumps (state changes from input) counts for the next. */
	let pumpEndEvents = 0;

	// ── State ─────────────────────────────────────────────────────
	const s = {
		sessionStarted: false,
		session: 'running',
		heartStep: 'OFF',
		heartEff: 'OFF',
		lifeMark: 0,
		nextBeat: Infinity,
		beatIndex: -1,
		realSince: Infinity,
		realDropped: false,
		flow: 0,
		lumen: 1,
		muffle: 0,
		warm: 0,
		pulse: 0,
		// 'none' (no time dial yet: Scene 0), 'stopped', 'real', 'slow'.
		timeMode: 'none',
		density: false,
		readingDuck: false,
		monitorOnly: false,
		volume: 'normal',
		muted: false,
		// Flow bar value over time (the monitor reads it).
		flowFrom: 0,
		flowTo: 0,
		flowT0: 0,
		flowT1: 0,
		// Heartbeat place: 0 = at the monitor, 1 = at the head (REAL).
		placeFrom: 0,
		placeTo: 0,
		placeT0: 0,
		placeT1: 0,
		padUntil: -Infinity,
		// A heartbeat rest published by the session state (UI-44).
		rest: false,
		// `monitorLive` of the session state (UI_RULES J.10 ruling 8: the
		// session state owns it); null = no such source, use the sound.
		liveExt: null,
		// ── Phase 3 (Scenes 2-5) ──
		// Room tone rule: 'auto' (the Scene 0-1 rule: -20 under a bed that
		// flows, -10 otherwise), 'artery' (-20 at any flow: inside the
		// artery the quiet after the blockage stays quiet), 'room' (-10).
		space: 'auto',
		// Where the bed sounds: 'head' (bed chain, HL: Scenes 1-3) or
		// 'model' (tool chain, WA Artery_Model_S4: Scene 4).
		bedPlace: 'head',
		// Extra bed level in dB (SND-S4-RETURN +3, S4-07 on -6).
		bedLevelDb: 0,
		// What the tool chain carries: 'off' | 'lapse' | 'wire' |
		// 'inflate' | 'stent' | 'bed'.
		tool: 'off',
		toolGauge: 0,
		toolInBand: false,
		// SND-LAPSE run.
		lapseEnd: Infinity,
		lapseBedOff: false,
		lapseFlowSave: 1,
		// S3-05 replay stage: 'idle' | 'stage' | 'quiet' | 'done' |
		// 'interrupted' (a calm state cut the stage: play it again).
		replay: 'idle',
		replayT0: 0,
		replayStage: REPLAY.stage,
		replayFall: REPLAY.fall,
		replayQuiet: REPLAY.quiet,
		replayFrom: REPLAY.from,
		replayFallen: false,
		replayLapse: true,
		quietT0: Infinity,
		// SND-S4-RETURN: settle the +3 dB at this clock time.
		returnSettleAt: Infinity,
		// After SND-S5-FINISH: everything silent until a scene is entered.
		finished: false,
	};

	// Beat ring for the monitor: clock time and index of each beat.
	const ringTime = new Float64Array(RING);
	const ringIndex = new Int32Array(RING);
	let ringHead = 0;
	let ringLen = 0;

	// Triggers queued from input events (written at the next pump).
	const triggers = [];
	for (let i = 0; i < TRIGGER_QUEUE; i++)
		triggers.push({
			cue: null,
			variant: null,
			pan: 0,
			count: 1,
			amp: 1,
			pitch: 1,
			// Per-play pans of the hits with a slot (SND-S2-ENGULF arrivals).
			pans: new Float32Array(8),
			nPans: 0,
		});
	let rnd = 0;
	// Per-cue rate limits and counts of THIS core (C.2, C.5, B.8).
	const cueStart = new Float64Array(CUE_IDS.length).fill(-Infinity);
	const cueEnd = new Float64Array(CUE_IDS.length).fill(-Infinity);
	const cuePlayed = new Int32Array(CUE_IDS.length);

	// Tickers: an even sequence of hits on one world voice, written per
	// frame inside the look-ahead (SND-LAPSE ticks, SND-S3-FIBRIN, the
	// mesh-tube grains). Built once.
	const tickers = [];
	for (let i = 0; i < TICKERS; i++)
		tickers.push({
			active: false,
			cue: null,
			hits: null,
			idx: 0,
			voice: null,
			period: 0,
			next: 0,
			end: 0,
			amp: 1,
			pan: 0,
			jitter: 0,
		});
	let trigHead = 0;
	let trigLen = 0;

	const stats = {
		eventsLastPump: 0,
		eventsMaxPump: 0,
		eventsLastBeat: 0,
		beatsWritten: 0,
		deferredPumps: 0,
		cuesPlayed: 0,
		cuesDropped: 0,
		cuesUnknown: 0,
		voicesStolen: 0,
	};

	const now = () => clock + offset;
	const ctxAt = (clockTime) => clockTime + offset;

	/** Ramp a parameter from its current value to `value` (>= 1 event). */
	function rampTo(param, value, dur, t = now()) {
		if (!canWrite) return;
		holdParam(param, t);
		if (dur <= 0) param.setValueAtTime(value, t);
		else param.linearRampToValueAtTime(value, t + dur);
		events += 2;
	}

	// ── Derived targets ──────────────────────────────────────────
	function sessionMuted() {
		return s.session !== 'running';
	}

	function heartLevel() {
		const st = HEART_STATES[s.heartEff];
		if (!st) return 0;
		let db = st.level;
		if (s.heartEff === 'REAL' && s.realDropped) db -= 6;
		return REF * dbToGain(db) * SINE_PEAK_FOR_RMS;
	}

	function heartChest() {
		const st = HEART_STATES[s.heartEff];
		if (!st) return 300;
		if (s.heartEff === 'LIFE')
			return LIFE_CHEST[Math.min(LIFE_CHEST.length - 1, s.lifeMark)];
		return st.chest;
	}

	function bedCutoff() {
		if (s.timeMode === 'stopped') return BED.lpStopped;
		let lp = BED.lpAtFlow0 + (BED.lpAtFlow1 - BED.lpAtFlow0) * s.flow;
		if (s.timeMode === 'real') lp *= BED.lpReal / BED.lpAtFlow1;
		if (s.muffle) lp *= BED.muffleLp;
		return lp;
	}

	function bedGainValue(flow = s.flow) {
		const f = Math.max(0, Math.min(1, flow));
		let gn = (REF * Math.pow(f, 1.5) * dbToGain(s.bedLevelDb)) / BED_RMS;
		if (s.muffle) gn *= dbToGain(BED.muffleDb);
		return gn;
	}

	/** The bed placed on the model (tool chain, WORLD bus): the reading
	 *  duck of the BED bus does not reach it, so it is applied here. */
	function modelBedGain() {
		let gn = bedGainValue() * dbToGain(CAL.modelBedDb);
		if (s.readingDuck) gn *= dbToGain(DUCK.readingDb);
		return gn;
	}

	function stageTarget() {
		return s.finished || sessionMuted() ? 0 : 1;
	}

	function bedHp() {
		const l = Math.max(BED.lumenMin, Math.min(1, s.lumen));
		const x = (1 - l) / (1 - BED.lumenMin);
		return BED.hpAtLumen1 + (BED.hpAtLumenMin - BED.hpAtLumen1) * x;
	}

	function farLevels() {
		// [floor, peak] gains of the far layer at REAL (B.1).
		if (!g.far || s.pulse <= 0 || s.heartEff !== 'REAL') return [0, 0];
		const k = (REF * s.pulse * (s.realDropped ? dbToGain(FAR.afterDb) : 1)) / FAR_RMS;
		return [k * dbToGain(FAR.floorDb), k * dbToGain(FAR.peakDb)];
	}

	function roomDb() {
		if (sessionMuted()) return ROOM_DB.calm;
		if (s.timeMode === 'stopped') return ROOM_DB.timeStopped;
		if (s.space === 'artery') return ROOM_DB.underBed;
		if (s.space === 'room') return ROOM_DB.rooms;
		if (s.flow > 0) return ROOM_DB.underBed;
		return ROOM_DB.rooms;
	}

	function roomLp() {
		if (s.density) return 200;
		if (s.heartEff === 'LIFE') return (ROOM_LP * heartChest()) / 400;
		return ROOM_LP;
	}

	// ── Writers of steady state ─────────────────────────────────
	function writeRoom(dur) {
		if (!s.sessionStarted || s.finished) return;
		rampTo(g.room.gain.gain, (REF * dbToGain(roomDb())) / ROOM_RMS, dur);
		rampTo(g.room.lp.frequency, roomLp(), dur);
	}

	function writeBed(dur) {
		const d = Math.max(dur, 0.05);
		const lp = bedCutoff();
		if (s.bedPlace === 'model') {
			// Scene 4: the bed sounds at the model, through the tool chain
			// (D.2); the head-locked bed chain is silent.
			rampTo(g.bed.gain.gain, 0, d);
			if (s.tool === 'off' || s.tool === 'bed') {
				if (s.tool !== 'bed') {
					setToolFilter('lowpass', lp, BED.q);
					rampTo(g.tool.gain1.gain, 0, 0.05);
					rampTo(g.tool.gain2.gain, 0, 0.05);
					s.tool = 'bed';
				}
				rampTo(g.tool.bp.frequency, lp, d);
				rampTo(g.tool.noiseGain.gain, modelBedGain(), d);
			}
			return;
		}
		if (s.tool === 'bed') {
			rampTo(g.tool.noiseGain.gain, 0, d);
			s.tool = 'off';
		}
		rampTo(g.bed.lp.frequency, lp, d);
		rampTo(g.bed.hp.frequency, bedHp(), d);
		rampTo(g.bed.gain.gain, bedGainValue(), d);
		for (const m of g.bed.mods) rampTo(m.depth.gain, lp * BED.modDepth * 0.5, d);
	}

	/** The tool chain's filter (type changes at once: only while quiet). */
	function setToolFilter(type, hz, q) {
		if (canWrite && g.tool.bp.type !== type) g.tool.bp.type = type;
		rampTo(g.tool.bp.frequency, hz, 0.02);
		rampTo(g.tool.bp.Q, q, 0.02);
	}

	function writeFarSteady(dur) {
		if (!g.far) return;
		const [floor] = farLevels();
		rampTo(g.far.gain.gain, floor, dur);
	}

	function writeBuses(dur) {
		rampTo(
			g.buses.bed.gain,
			s.readingDuck ? dbToGain(DUCK.readingDb) : 1,
			dur,
		);
		if (s.tool === 'bed') rampTo(g.tool.noiseGain.gain, modelBedGain(), dur);
		rampTo(g.buses.heart.gain, s.monitorOnly ? 0 : 1, dur);
		let ui = 1;
		if (s.session === 'blurred') ui = 0;
		else if (sessionMuted()) ui = dbToGain(DUCK.calmUiDb);
		rampTo(g.buses.ui.gain, ui, dur);
	}

	function writeVolume(dur) {
		const v = s.muted ? 0 : VOLUME[s.volume] === undefined ? 1 : VOLUME[s.volume];
		rampTo(g.master.appVolume.gain, v, dur);
	}

	/** Everything steady, again (after the context was resumed). */
	function resync() {
		// C.2: sound after silence enters with a ramp of at least 0.4 s.
		const d = 0.4;
		writeVolume(d);
		rampTo(g.master.trim.gain, CALM_KINDS[s.session] === 'hidden' ? 0 : trimBase, d);
		rampTo(g.stage.gain.gain, stageTarget(), d);
		writeBuses(d);
		writeRoom(d);
		writeBed(d);
		writeFarSteady(d);
		rampTo(g.heart.level.gain, heartLevel(), d);
		rampTo(g.heart.chest.frequency, heartChest(), d);
		if (clockRuns() && s.nextBeat !== Infinity && s.nextBeat < clock)
			s.nextBeat = clock + FIRST_BEAT_DELAY;
	}

	// ── The heartbeat ────────────────────────────────────────────
	/**
	 * Applies a change of the effective heart state. `how`:
	 *   'fade3'  from silence, fade in over three beats (C.9, B.1)
	 *   'half'   SND-TIME-START: first beat at half level, full on the next
	 *   number   ramp time between two audible states
	 */
	function applyHeart(how, offRamp = 0.3) {
		const prev = s.heartEff;
		const next = sessionMuted() || s.rest ? 'OFF' : s.heartStep;
		s.heartEff = next;
		const lvl = g.heart.level.gain;
		if (next === 'OFF') {
			if (prev !== 'OFF') rampTo(lvl, 0, offRamp);
			syncBeatClock();
			writeFarSteady(0.3);
			s.realSince = Infinity;
			return prev !== next;
		}
		const target = heartLevel();
		const st = HEART_STATES[next];
		// The beat clock (re)starts: first lub 0.25 s from now (D.3); a
		// clock that already runs for the monitor is kept, except at
		// SND-TIME-START.
		if (how === 'half' || s.nextBeat === Infinity)
			s.nextBeat = clock + FIRST_BEAT_DELAY;
		if (prev === 'OFF' || how === 'half') {
			if (canWrite) {
				holdParam(lvl, now());
				if (how === 'half') {
					lvl.linearRampToValueAtTime(target * 0.5, ctxAt(s.nextBeat));
					lvl.linearRampToValueAtTime(target, ctxAt(s.nextBeat + T));
				} else {
					lvl.linearRampToValueAtTime(0, now() + 0.05);
					lvl.linearRampToValueAtTime(target, ctxAt(s.nextBeat + 2 * T));
				}
				events += 3;
			}
		} else {
			rampTo(lvl, target, typeof how === 'number' ? how : 0.5);
		}
		// Chest low-pass.
		if (st.chestFrom && prev !== next) {
			if (canWrite) {
				holdParam(g.heart.chest.frequency, now());
				g.heart.chest.frequency.setValueAtTime(st.chestFrom, now());
				g.heart.chest.frequency.linearRampToValueAtTime(
					st.chest,
					now() + st.chestRamp,
				);
				events += 3;
			}
		} else rampTo(g.heart.chest.frequency, heartChest(), 0.3);
		// Place: head for REAL, monitor otherwise.
		const toHead = st.place === 'head' ? 1 : 0;
		const glide = typeof how === 'number' ? how : 0;
		setPlace(toHead, prev === 'OFF' ? 0 : glide);
		if (next === 'REAL' && prev !== 'REAL') {
			s.realSince = s.nextBeat;
			s.realDropped = false;
		}
		if (next !== 'REAL') s.realSince = Infinity;
		syncBeatClock();
		return prev !== next;
	}

	/** The beat clock runs while the monitor is LIVE: the session state's
	 *  `monitorLive` when it publishes one, else the heartbeat sound. */
	function clockRuns() {
		return s.liveExt === null ? s.heartEff !== 'OFF' : s.liveExt;
	}

	function syncBeatClock() {
		if (!clockRuns()) {
			s.nextBeat = Infinity;
			ringLen = 0;
		} else if (s.nextBeat === Infinity) s.nextBeat = clock + FIRST_BEAT_DELAY;
	}

	function setPlace(to, dur) {
		const cur = placeBlend();
		s.placeFrom = dur > 0 ? cur : to;
		s.placeTo = to;
		s.placeT0 = clock;
		s.placeT1 = clock + Math.max(0, dur);
	}

	function placeBlend() {
		if (clock >= s.placeT1) return s.placeTo;
		const x = (clock - s.placeT0) / Math.max(1e-6, s.placeT1 - s.placeT0);
		return s.placeFrom + (s.placeTo - s.placeFrom) * x;
	}

	/** Writes the ~25 parameter events of one beat at clock time tb. */
	function writeBeat(tb) {
		const before = events;
		const t = ctxAt(tb);
		const h = g.heart;
		const R = BEAT_RECIPE;
		const parts = [R.lub, R.dub];
		for (let i = 0; i < 2; i++) {
			const p = parts[i];
			const ts = i === 0 ? t : t + DUB_OFFSET;
			const amp = i === 0 ? 1 : DUB_AMP;
			h.tone.frequency.setValueAtTime(p.f0, ts);
			h.tone.frequency.exponentialRampToValueAtTime(p.f1, ts + p.glide);
			h.octave.frequency.setValueAtTime(p.f0 * 2, ts);
			h.octave.frequency.exponentialRampToValueAtTime(p.f1 * 2, ts + p.glide);
			h.env.gain.setValueAtTime(0, ts);
			h.env.gain.linearRampToValueAtTime(amp, ts + p.a);
			h.env.gain.setTargetAtTime(0, ts + p.a, p.d / 3);
			h.skinBp.frequency.setValueAtTime(p.skinHz, ts);
			h.skinEnv.gain.setValueAtTime(0, ts);
			h.skinEnv.gain.linearRampToValueAtTime(SKIN_AMP * amp, ts + p.a);
			h.skinEnv.gain.setTargetAtTime(0, ts + p.a, p.d / 3);
			events += 11;
		}
		// The far swell after the second sound (B.1 SND-BED-FAR).
		const [floor, peak] = farLevels();
		if (peak > 0) {
			const fg = g.far.gain.gain;
			const fs = t + FAR_SWELL_START;
			fg.setValueAtTime(floor, fs);
			fg.linearRampToValueAtTime(peak, fs + FAR_SWELL_ATTACK);
			fg.setTargetAtTime(floor, fs + FAR_SWELL_ATTACK, FAR_SWELL_TAU);
			events += 3;
		}
		stats.beatsWritten++;
		stats.eventsLastBeat = events - before;
	}

	function pushRing(tb, index) {
		const i = (ringHead + ringLen) % RING;
		ringTime[i] = tb;
		ringIndex[i] = index;
		if (ringLen < RING) ringLen++;
		else ringHead = (ringHead + 1) % RING;
	}

	// ── Cues ─────────────────────────────────────────────────────
	/** Set by pickVoice: the returned voice must be stolen first. */
	let pickSteal = false;

	/** A free voice, or the oldest of no higher priority (C.5), or null. */
	function pickVoice(pool, prio, t) {
		let oldest = null;
		for (let i = 0; i < pool.length; i++) {
			const v = pool[i];
			if (v.busyUntil <= t) {
				pickSteal = false;
				return v;
			}
			if (v.priority <= prio && (!oldest || v.startedAt < oldest.startedAt))
				oldest = v;
		}
		pickSteal = true;
		return oldest;
	}

	function startCue(trig) {
		const cue = trig.cue;
		const compiled = cue.variants[trig.variant] || cue.variants[cue.defaultVariant];
		const t = now() + 0.005;
		const pool = cue.bus === 'world' ? g.pools.world : g.pools.ui;
		const v = pickVoice(pool, cue.prio, t);
		if (!v) {
			stats.cuesDropped++;
			return;
		}
		let start = t;
		if (pickSteal) {
			// Fade the oldest voice in 20 ms and reuse it (C.5).
			holdParam(v.oscEnv.gain, t);
			v.oscEnv.gain.linearRampToValueAtTime(0, t + 0.02);
			holdParam(v.noiseEnv.gain, t);
			v.noiseEnv.gain.linearRampToValueAtTime(0, t + 0.02);
			events += 4;
			start = t + 0.02;
			v.qLen = 0;
			stats.voicesStolen++;
		}
		if (compiled.usesOsc) {
			if (compiled.wave === 'sine') v.osc.type = 'sine';
			else v.osc.setPeriodicWave(g.waves[compiled.wave]);
		}
		if (compiled.usesNoise) v.filter.type = compiled.noiseType;
		v.out.gain.setValueAtTime(1, start);
		events++;
		const reps = Math.max(1, Math.min(3, trig.count));
		const gap = cue.repeatGap || 0;
		let end = start;
		v.qLen = 0;
		for (let r = 0; r < reps; r++) {
			const base = start + r * gap;
			for (let i = 0; i < compiled.hits.length; i++) {
				const hit = compiled.hits[i];
				const th = base + hit.t;
				const pan =
					hit.slot >= 0 && hit.slot < trig.nPans
						? trig.pans[hit.slot]
						: trig.pan + hit.pan;
				if (
					v.qLen === 0 &&
					th - now() < LOOKAHEAD &&
					events + MAX_EVENTS_PER_HIT <= budget
				)
					events += writeHit(v, hit, th, trig.amp, trig.pitch, pan);
				else if (v.qLen < v.queue.length) {
					const q = v.queue[v.qLen++];
					q.hit = hit;
					q.t = th;
					q.amp = trig.amp;
					q.pitch = trig.pitch;
					q.pan = pan;
				}
			}
			end = base + compiled.length;
		}
		v.busyUntil = end;
		v.startedAt = start;
		v.cueId = cue.id;
		v.priority = cue.prio;
		cueStart[cue.index] = clock;
		cueEnd[cue.index] = clock + (end - t);
		stats.cuesPlayed++;
	}

	function drainVoiceQueues(pool) {
		for (let i = 0; i < pool.length; i++) {
			const v = pool[i];
			let k = 0;
			while (k < v.qLen) {
				const q = v.queue[k];
				if (q.t - now() >= LOOKAHEAD) break;
				if (events + MAX_EVENTS_PER_HIT > budget) return false;
				events += writeHit(v, q.hit, q.t, q.amp, q.pitch, q.pan);
				k++;
			}
			if (k > 0) {
				// Shift the rest down (no allocation).
				for (let j = k; j < v.qLen; j++) {
					const a = v.queue[j - k];
					const b = v.queue[j];
					a.hit = b.hit;
					a.t = b.t;
					a.amp = b.amp;
					a.pitch = b.pitch;
					a.pan = b.pan;
				}
				v.qLen -= k;
			}
		}
		return true;
	}

	/**
	 * Queues a cue. Returns false if it is unknown, rate-limited, stacked
	 * on itself, or not allowed in the current state.
	 */
	function trigger(id, variant, pan, count, amp, pans, nPans, duration) {
		const kind = CUE_KIND[id];
		const v = variant === undefined || variant === null ? null : String(variant);
		if (kind && !(v && CUES[id] && CUES[id].variants[v])) {
			const r = triggerState(id, kind, v, pan || 0, duration, amp);
			if (r === false) stats.cuesDropped++;
			return r;
		}
		const cue = CUES[id];
		if (!cue) {
			stats.cuesUnknown++;
			return false;
		}
		if (cue.maxCount && cuePlayed[cue.index] >= cue.maxCount) {
			stats.cuesDropped++;
			return false;
		}
		// C.9: in a calm state no world cue sounds and the hint sounds wait
		// (their timers are frozen); SND-CALM-READY belongs to the pauses.
		if (
			sessionMuted() &&
			(cue.bus === 'world' || id === 'SND-UI-HINT1' || id === 'SND-UI-HINT2')
		) {
			stats.cuesDropped++;
			return false;
		}
		// C.2: the same cue is never stacked on itself.
		if (clock < cueEnd[cue.index]) {
			stats.cuesDropped++;
			return false;
		}
		if (cue.minGap && clock - cueStart[cue.index] < cue.minGap) {
			stats.cuesDropped++;
			return false;
		}
		if (trigLen >= TRIGGER_QUEUE) {
			stats.cuesDropped++;
			return false;
		}
		const tr = triggers[(trigHead + trigLen) % TRIGGER_QUEUE];
		tr.cue = cue;
		tr.variant = v;
		tr.pan = pan || 0;
		tr.count = count || 1;
		tr.amp = amp === undefined ? 1 : amp;
		tr.pitch = cue.jitter ? 1 + cue.jitter * RANDOM[rnd++ & 63] : 1;
		tr.nPans = 0;
		if (pans && nPans > 0) {
			tr.nPans = Math.min(tr.pans.length, nPans);
			for (let i = 0; i < tr.nPans; i++) tr.pans[i] = pans[i];
		}
		trigLen++;
		cueStart[cue.index] = clock;
		cueEnd[cue.index] = clock + 0.05;
		cuePlayed[cue.index]++;
		// A new replay of S3-03 starts the platelet ticks again (B.8: 20 in
		// all per replay).
		if (id === 'SND-S3-CUE') cuePlayed[CUES['SND-S3-PLATELET'].index] = 0;
		return true;
	}

	/** Ids that are loops or mix states (CUE_KIND), played by playCue. */
	function triggerState(id, kind, variant, pan, duration, amp) {
		if (kind === 'lapse') return startLapse(variant || 'decades', duration, pan);
		if (kind === 'ticker') {
			const cue = CUES[id];
			if (sessionMuted()) return false;
			return startTicker(
				cue,
				null,
				1 / cue.ticker.rate,
				duration > 0 ? duration : 6,
				pan,
				amp === undefined ? 1 : amp,
				0.02,
			);
		}
		if (kind === 'tool') return startTool(TOOL_OF[id], pan);
		if (id === 'SND-S3-OCCLUDE')
			return startReplayStage({ stage: REPLAY.fall, fall: REPLAY.fall, lapse: false });
		if (id === 'SND-S4-RETURN') return flowReturn({});
		if (id === 'SND-S5-LOG') return playLogPad();
		if (id === 'SND-S5-FINISH') return finish();
		return false;
	}

	// ── Tickers ──────────────────────────────────────────────────
	function startTicker(cue, variant, period, seconds, pan, amp, delay) {
		stopTicker(cue.id, 0.02);
		let tk = null;
		for (let i = 0; i < tickers.length; i++)
			if (!tickers[i].active) {
				tk = tickers[i];
				break;
			}
		if (!tk) return false;
		const compiled = cue.variants[variant] || cue.variants[cue.defaultVariant];
		const t = now() + delay;
		const v = pickVoice(g.pools.world, 5, t);
		if (!v) return false;
		let start = t;
		if (canWrite) {
			if (pickSteal) {
				holdParam(v.oscEnv.gain, t);
				v.oscEnv.gain.linearRampToValueAtTime(0, t + 0.02);
				holdParam(v.noiseEnv.gain, t);
				v.noiseEnv.gain.linearRampToValueAtTime(0, t + 0.02);
				events += 4;
				start = t + 0.02;
				stats.voicesStolen++;
			}
			if (compiled.usesOsc) {
				if (compiled.wave === 'sine') v.osc.type = 'sine';
				else v.osc.setPeriodicWave(g.waves[compiled.wave]);
			}
			if (compiled.usesNoise) v.filter.type = compiled.noiseType;
			v.out.gain.setValueAtTime(1, start);
			events++;
		}
		v.qLen = 0;
		v.busyUntil = Infinity;
		v.priority = 5;
		v.cueId = cue.id;
		v.startedAt = start;
		tk.active = true;
		tk.cue = cue;
		tk.hits = compiled.hits;
		tk.idx = 0;
		tk.voice = v;
		tk.period = period;
		tk.next = clock + (start - now());
		tk.end = seconds === Infinity ? Infinity : tk.next + seconds;
		tk.amp = amp;
		tk.pan = pan;
		tk.jitter = cue.jitter;
		stats.cuesPlayed++;
		return true;
	}

	function releaseTicker(tk, at, fade) {
		tk.active = false;
		const v = tk.voice;
		if (!v) return;
		if (canWrite && fade > 0) {
			holdParam(v.oscEnv.gain, at);
			v.oscEnv.gain.linearRampToValueAtTime(0, at + fade);
			holdParam(v.noiseEnv.gain, at);
			v.noiseEnv.gain.linearRampToValueAtTime(0, at + fade);
			events += 4;
		}
		v.busyUntil = at + Math.max(fade, 0.15);
		v.priority = 0;
		tk.voice = null;
	}

	/** Stops the ticker of cue `id` (null = all) within `fade` seconds. */
	function stopTicker(id, fade = 0.05) {
		for (let i = 0; i < tickers.length; i++) {
			const tk = tickers[i];
			if (tk.active && (id === null || tk.cue.id === id))
				releaseTicker(tk, now(), fade);
		}
	}

	function tickerActive(id) {
		for (let i = 0; i < tickers.length; i++)
			if (tickers[i].active && tickers[i].cue.id === id) return true;
		return false;
	}

	function pumpTickers() {
		for (let i = 0; i < tickers.length; i++) {
			const tk = tickers[i];
			if (!tk.active) continue;
			while (tk.next - clock < LOOKAHEAD) {
				if (tk.next >= tk.end) {
					releaseTicker(tk, ctxAt(tk.end), 0);
					break;
				}
				if (canWrite) {
					if (events + MAX_EVENTS_PER_HIT > budget) return false;
					const hit = tk.hits[tk.idx];
					const pitch = tk.jitter ? 1 + tk.jitter * RANDOM[rnd++ & 63] : 1;
					events += writeHit(
						tk.voice,
						hit,
						ctxAt(tk.next),
						tk.amp,
						pitch,
						tk.pan + hit.pan,
					);
				}
				tk.idx = (tk.idx + 1) % tk.hits.length;
				tk.next += tk.period;
			}
		}
		return true;
	}

	// ── SND-LAPSE: wash on the tool chain, ticks on a ticker (B.4) ────
	/**
	 * A time-lapse or replay run of `seconds`. preset 'decades' (8 ticks
	 * per second; the bed follows the flow bar to 0 and back), 'map' (8,
	 * bed stays), 'replay' (4, bed stays). The heartbeat rest of an age
	 * dial run is the session state's (setHeartbeatRest), not set here.
	 */
	function startLapse(preset, seconds, pan, bedOff) {
		const P = LAPSE.presets[preset] || LAPSE.presets.decades;
		if (sessionMuted()) return false;
		stopLapse(true);
		const dur = Math.max(0.6, seconds > 0 ? seconds : 6);
		s.lapseBedOff = bedOff === undefined ? P.bedOff : !!bedOff;
		if (s.lapseBedOff) {
			s.lapseFlowSave = s.flow;
			api.setBed({ flow: 0 }, LAPSE.bedRamp);
		}
		if (s.tool !== 'off' && s.tool !== 'bed') stopTool();
		if (s.tool === 'off') {
			s.tool = 'lapse';
			setToolFilter('bandpass', LAPSE.washHz, LAPSE.washQ);
			rampTo(g.tool.gain1.gain, 0, 0.05);
			rampTo(g.tool.gain2.gain, 0, 0.05);
			if (canWrite) {
				const amp = toolNoiseAmp(LAPSE.washDb, LAPSE.washHz, LAPSE.washQ);
				const ng = g.tool.noiseGain.gain;
				holdParam(ng, now());
				ng.linearRampToValueAtTime(amp, now() + LAPSE.fadeIn);
				ng.setValueAtTime(amp, now() + dur - LAPSE.fadeOut);
				ng.linearRampToValueAtTime(0, now() + dur);
				events += 4;
			}
		}
		startTicker(CUES['SND-LAPSE'], 'tick', 1 / P.rate, dur - 0.15, pan, 1, 0.1);
		s.lapseEnd = clock + dur;
		return true;
	}

	/** Ends the run: at its end (early = false) or cut by a calm state. */
	function stopLapse(early) {
		if (s.lapseEnd === Infinity && s.tool !== 'lapse') return;
		s.lapseEnd = Infinity;
		stopTicker('SND-LAPSE', early ? 0.1 : 0.02);
		if (s.tool === 'lapse') {
			if (early) rampTo(g.tool.noiseGain.gain, 0, 0.15);
			s.tool = 'off';
		}
		if (s.lapseBedOff) {
			s.lapseBedOff = false;
			api.setBed({ flow: s.lapseFlowSave }, LAPSE.bedRamp);
		}
	}

	// ── S3-05: the red stage, the flow fall, the quiet (B.3, B.8) ─────
	/**
	 * Starts the red stage: SND-LAPSE (replay preset) for `stage` s, the
	 * bed held at `from` and taken to 0 over the last `fall` s
	 * (SND-S3-OCCLUDE), then the heartbeat ALONE and a quiet of `quiet` s.
	 * Options: stage 12, fall 4, quiet 4 (demo: 3), from 0.7, demo,
	 * lapse (false: no ticks), pan.
	 */
	function startReplayStage(o) {
		if (sessionMuted()) return false;
		stopReplay();
		s.replayStage = o.stage > 0 ? o.stage : REPLAY.stage;
		s.replayFall = Math.min(s.replayStage, o.fall > 0 ? o.fall : REPLAY.fall);
		s.replayQuiet = Number.isFinite(o.quiet) && o.quiet >= 0 ? o.quiet : o.demo ? REPLAY.quietDemo : REPLAY.quiet;
		s.replayFrom = Number.isFinite(o.from) ? Math.max(0, Math.min(1, o.from)) : REPLAY.from;
		s.replayLapse = o.lapse !== false;
		// Inside the artery the room tone stays at -20 through the quiet.
		s.space = 'artery';
		if (Math.abs(s.flow - s.replayFrom) > 0.005) api.setBed({ flow: s.replayFrom }, 0.4);
		if (s.heartStep === 'ALONE') {
			s.heartStep = 'GAUGE';
			applyHeart(0.5);
		}
		if (s.replayLapse) startLapse('replay', s.replayStage, o.pan || 0, false);
		s.replay = 'stage';
		s.replayT0 = clock;
		s.replayFallen = false;
		s.quietT0 = Infinity;
		return true;
	}

	function stopReplay() {
		if (s.replay === 'stage' && s.replayLapse) stopLapse(true);
		s.replay = 'idle';
		s.replayFallen = false;
		s.quietT0 = Infinity;
	}

	/** SND-S3-OCCLUDE: the flow bar and the bed from their value to 0 over
	 *  `fall` s; the low-pass closes while the level falls (thinner and
	 *  farther, not just quieter); the last second is a fade to nothing. */
	function occlude(fall) {
		const f0 = flowValue();
		s.flowFrom = f0;
		s.flowTo = 0;
		s.flowT0 = clock;
		s.flowT1 = clock + fall;
		s.flow = 0;
		if (s.bedPlace === 'model') {
			writeBed(fall);
			return;
		}
		const lp0 = BED.lpAtFlow0 * (s.muffle ? BED.muffleLp : 1);
		rampTo(g.bed.lp.frequency, lp0, fall);
		for (const m of g.bed.mods) rampTo(m.depth.gain, lp0 * BED.modDepth * 0.5, fall);
		if (!canWrite) return;
		const bg = g.bed.gain.gain;
		const t = now();
		const last = Math.min(REPLAY.lastFade, fall * 0.5);
		const body = fall - last;
		holdParam(bg, t);
		for (let k = 1; k <= 3; k++) {
			const tk = (body * k) / 3;
			bg.linearRampToValueAtTime(bedGainValue(f0 * (1 - tk / fall)), t + tk);
		}
		bg.linearRampToValueAtTime(0, t + fall);
		events += 6;
	}

	// ── S2-04: inside the wall (B.7 SND-S2-ENTER) ─────────────────────
	function setInsideWall(on) {
		api.setBed({ muffle: on ? 1 : 0 }, 0.5);
		if (on) trigger('SND-S2-ENTER', null, 0, 1, 1);
	}

	// ── Scene 4: the tool chain's three tools (B.9) ───────────────────
	function startTool(kind, pan) {
		if (!kind || sessionMuted()) return false;
		if (s.tool === 'lapse') stopLapse(true);
		stopTicker('SND-S4-STENT', 0.02);
		const t = g.tool;
		s.tool = kind;
		if (kind === 'wire') {
			const W = TOOL.wire;
			setToolFilter('bandpass', W.hz, W.q);
			rampTo(t.noiseGain.gain, toolNoiseAmp(W.db, W.hz, W.q), W.attack);
			rampTo(t.gain1.gain, 0, 0.05);
			rampTo(t.gain2.gain, 0, 0.05);
			return true;
		}
		const P = TOOL.press;
		const off = kind === 'stent' ? TOOL.stentDb - P.db : 0;
		setToolFilter('bandpass', P.noiseHz, P.noiseQ);
		rampTo(
			t.noiseGain.gain,
			toolNoiseAmp(P.noiseDb + off, P.noiseHz, P.noiseQ),
			P.attack,
		);
		writePress(P.attack);
		if (kind === 'stent')
			startTicker(
				CUES['SND-S4-STENT'],
				'grain',
				1 / TOOL.stentGrainRate,
				Infinity,
				pan || 0,
				1,
				0.05,
			);
		return true;
	}

	function writePress(dur) {
		const P = TOOL.press;
		const t = g.tool;
		const x = Math.max(0, Math.min(1, s.toolGauge));
		const f = P.lo * Math.pow(P.hi / P.lo, x);
		const off = s.tool === 'stent' ? TOOL.stentDb - P.db : 0;
		rampTo(t.osc1.frequency, f, dur);
		rampTo(t.osc2.frequency, f * 1.5, dur);
		rampTo(t.gain1.gain, toolSineAmp((s.toolInBand ? P.bandDb : P.db) + off), dur);
		rampTo(t.gain2.gain, s.toolInBand ? toolSineAmp(P.fifthDb + off) : 0, dur);
	}

	/** Released: the wire stops within 80 ms; the balloon's pitch falls
	 *  back with the needle in 0.3 s. */
	function stopTool() {
		const kind = s.tool;
		if (kind !== 'wire' && kind !== 'inflate' && kind !== 'stent') return false;
		const t = g.tool;
		stopTicker('SND-S4-STENT', 0.05);
		if (kind === 'wire') rampTo(t.noiseGain.gain, 0, TOOL.wire.release);
		else {
			const P = TOOL.press;
			rampTo(t.osc1.frequency, P.lo, P.release);
			rampTo(t.osc2.frequency, P.lo * 1.5, P.release);
			rampTo(t.gain1.gain, 0, P.release);
			rampTo(t.gain2.gain, 0, P.release);
			rampTo(t.noiseGain.gain, 0, P.release);
		}
		s.tool = 'off';
		s.toolInBand = false;
		return true;
	}

	// ── S4-06 SND-S4-RETURN, S5-04 SND-S5-LOG / -FINISH ───────────────
	function flowReturn(o) {
		const rise = o.seconds > 0 ? o.seconds : RETURN.rise;
		s.bedLevelDb = RETURN.peakDb;
		api.setBed({ flow: 1, warm: o.warm !== false }, rise);
		s.returnSettleAt = clock + rise;
		if (o.heart !== false) {
			s.heartStep = 'BACK';
			applyHeart(0.5);
		}
		return true;
	}

	function playLogPad() {
		if (!g.pad) return trigger('SND-UI-DONE', null, 0, 1, 1);
		if (sessionMuted()) return false;
		if (!canWrite) return true;
		const p = g.pad;
		const t = now();
		const L = LOG_PAD;
		p.oscs[0].frequency.setValueAtTime(L.f1, t);
		p.oscs[1].setPeriodicWave(g.waves.triadUpper);
		p.oscs[1].frequency.setValueAtTime(L.upperBase, t);
		const gn = p.gain.gain;
		holdParam(gn, t);
		gn.linearRampToValueAtTime(LOG_AMP, t + L.attack);
		gn.setValueAtTime(LOG_AMP, t + L.attack + L.hold);
		gn.linearRampToValueAtTime(0, t + L.attack + L.hold + L.release);
		events += 6;
		s.padUntil = clock + L.attack + L.hold + L.release;
		return true;
	}

	function finish() {
		trigger('SND-UI-DONE', null, 0, 1, 1);
		if (s.finished) return true;
		stopTool();
		stopLapse(true);
		stopTicker(null, 0.3);
		s.finished = true;
		rampTo(g.stage.gain.gain, 0, FINISH.fade);
		s.heartStep = 'OFF';
		applyHeart(0, FINISH.fade);
		if (s.sessionStarted)
			rampTo(g.room.gain.gain, 0, FINISH.roomFade, now() + FINISH.fade);
		return true;
	}

	/** A calm state (not "blurred") cuts every running authored sound:
	 *  the lesson plays it again from its start after the 1.0 s still
	 *  first frame (UI-22). A hold ends as a release (UI-67). */
	function cutForCalm() {
		stopTool();
		if (s.lapseEnd !== Infinity || s.tool === 'lapse') stopLapse(true);
		stopTicker(null, 0.1);
		if (s.replay === 'stage') {
			s.replay = 'interrupted';
			s.replayFallen = false;
			// The bed comes back at the stage's starting flow with the glass.
			api.setBed({ flow: s.replayFrom }, 0.4);
		} else if (s.replay === 'quiet') s.quietT0 = Infinity;
	}

	/** Scene defaults (B.3): call once on entering scene n (0-5). */
	function enterScene(n, o) {
		const k = Math.max(0, Math.min(5, n | 0));
		stopTool();
		stopLapse(true);
		stopTicker(null, 0.1);
		s.replay = 'idle';
		s.replayFallen = false;
		s.quietT0 = Infinity;
		s.returnSettleAt = Infinity;
		cuePlayed.fill(0);
		const wasFinished = s.finished;
		s.finished = false;
		s.space = SCENE_SPACE[k];
		s.bedLevelDb = 0;
		s.muffle = 0;
		if (k === 2 || k === 3) {
			s.timeMode = 'slow';
			s.pulse = 0;
		} else if (k >= 4) {
			s.timeMode = 'none';
			s.pulse = 0;
		}
		s.bedPlace = k >= 4 ? 'model' : 'head';
		if (wasFinished || !sessionMuted()) rampTo(g.stage.gain.gain, stageTarget(), 0.4);
		const heart =
			o && o.heart === false ? null : ['', '', 'GAUGE', 'GAUGE', 'ROOM', 'END'][k];
		if (k === 2) api.setBed({ flow: 1, lumen: 1 }, 0.4);
		else if (k === 3) api.setBed({ flow: o && o.flow >= 0 ? o.flow : 1 }, 0.4);
		else if (k === 4) api.setBed({ flow: 0 }, 0.4);
		else if (k === 5) api.setBed({ flow: 0 }, SCENE5_BED_FADE);
		else writeBed(0.4);
		if (heart) api.setHeart(heart);
		writeRoom(0.5);
		return true;
	}


	// ── The pump (once per frame) ────────────────────────────────
	/**
	 * @param {number} clockNow   the one clock, seconds
	 * @param {number} offsetNow  audio time minus clock
	 * @param {boolean} writable  the context runs: write audio events
	 * @param {number} maxEvents  frame budget (Infinity offline)
	 * @returns {number} events written
	 */
	function pump(clockNow, offsetNow, writable, maxEvents) {
		clock = clockNow;
		offset = offsetNow;
		canWrite = writable;
		budget = maxEvents;
		events -= pumpEndEvents;
		let deferred = false;

		// 1. The beat.
		while (s.nextBeat - clock < LOOKAHEAD) {
			// The sound only while the heartbeat state is not OFF; the
			// monitor's beats run whenever the clock does.
			if (canWrite && s.heartEff !== 'OFF') {
				if (events + 30 > budget) {
					deferred = true;
					break;
				}
				writeBeat(s.nextBeat);
			}
			s.beatIndex++;
			pushRing(s.nextBeat, s.beatIndex);
			s.nextBeat += T;
		}

		// 2. Timed state: REAL lasts 3 s at full level, then 6 dB lower.
		if (
			s.heartEff === 'REAL' &&
			!s.realDropped &&
			clock - s.realSince >= REAL_FULL_SECONDS
		) {
			s.realDropped = true;
			rampTo(g.heart.level.gain, heartLevel(), 1);
			writeFarSteady(1);
		}
		if (s.warm && clock > s.padUntil) s.warm = 0;
		if (s.lapseEnd <= clock) stopLapse(false);
		if (s.replay === 'stage') {
			const t = clock - s.replayT0;
			if (!s.replayFallen && t >= s.replayStage - s.replayFall) {
				s.replayFallen = true;
				occlude(Math.max(0.4, s.replayT0 + s.replayStage - clock));
			}
			if (t >= s.replayStage) {
				// The flow bar reads zero: the heartbeat goes on ALONE.
				s.replay = 'quiet';
				s.quietT0 = clock;
				s.heartStep = 'ALONE';
				applyHeart(0.5);
			}
		}
		if (s.replay === 'quiet' && clock >= s.quietT0 + s.replayQuiet) s.replay = 'done';
		if (s.returnSettleAt <= clock) {
			s.returnSettleAt = Infinity;
			s.bedLevelDb = 0;
			writeBed(RETURN.settle);
		}

		// 3. New cues.
		while (trigLen > 0 && canWrite) {
			if (events + MAX_EVENTS_PER_HIT + 6 > budget) {
				deferred = true;
				break;
			}
			const tr = triggers[trigHead];
			trigHead = (trigHead + 1) % TRIGGER_QUEUE;
			trigLen--;
			startCue(tr);
		}
		if (!canWrite) trigLen = 0;

		// 4. Running sequences, then the tickers.
		if (canWrite) {
			if (!drainVoiceQueues(g.pools.world)) deferred = true;
			else if (!drainVoiceQueues(g.pools.ui)) deferred = true;
		}
		if (!deferred && !pumpTickers()) deferred = true;

		if (deferred) stats.deferredPumps++;
		stats.eventsLastPump = events;
		if (events > stats.eventsMaxPump) stats.eventsMaxPump = events;
		pumpEndEvents = events;
		return events;
	}

	// ── Public state changes (all take effect at the current clock) ──
	const api = {
		graph: g,
		stats,
		state: s,
		pump,
		resync,
		/** Clock time setters for changes made between pumps. */
		setClock(c, o, writable) {
			clock = c;
			offset = o;
			canWrite = writable;
		},

		/** Room tone in after 0.3 s over 1.5 s, and SND-SYS-START (B.11). */
		startSession() {
			if (s.sessionStarted) return;
			s.sessionStarted = true;
			if (canWrite) {
				const gn = g.room.gain.gain;
				holdParam(gn, now());
				gn.setValueAtTime(0, now() + 0.3);
				gn.linearRampToValueAtTime(
					(REF * dbToGain(roomDb())) / ROOM_RMS,
					now() + 1.8,
				);
				events += 3;
			}
			trigger('SND-SYS-START', null, 0, 1, 1);
		},

		/**
		 * Heartbeat state of the step (B.2): OFF LIFE REAL GAUGE ALONE ROOM
		 * BACK END. `mark` = LIFE mark 0..3. Returns true if the effective
		 * state changed.
		 */
		setHeart(state, mark) {
			if (!(state in HEART_STATES)) return false;
			if (Number.isFinite(mark)) s.lifeMark = Math.max(0, Math.min(3, mark));
			const was = s.heartEff;
			s.heartStep = state;
			const changed = applyHeart(was === 'OFF' ? 'fade3' : 0.5);
			if (!changed && state === 'LIFE')
				rampTo(g.heart.chest.frequency, heartChest(), 0.3);
			writeRoom(0.5);
			return changed;
		},

		/** Bed parameters (B.1): flow 0-1, lumen 1-0.3, muffle 0/1, warm 0/1. */
		setBed(p, ramp) {
			const dur = Math.max(BED.minRamp, ramp || 0);
			if (p.flow !== undefined) {
				const f = Math.max(0, Math.min(1, p.flow));
				s.flowFrom = flowValue();
				s.flowTo = f;
				s.flowT0 = clock;
				s.flowT1 = clock + dur;
				s.flow = f;
			}
			if (p.lumen !== undefined) s.lumen = p.lumen;
			if (p.muffle !== undefined) s.muffle = p.muffle ? 1 : 0;
			if (Number.isFinite(p.levelDb)) s.bedLevelDb = p.levelDb;
			if (p.space === 'auto' || p.space === 'artery' || p.space === 'room')
				s.space = p.space;
			if (p.place === 'head' || p.place === 'model') s.bedPlace = p.place;
			writeBed(dur);
			writeRoom(dur);
			if (p.warm && g.pad && !s.warm) {
				s.warm = 1;
				s.padUntil = clock + PAD.attack + PAD.hold + PAD.release;
				if (canWrite) {
					g.pad.oscs[0].frequency.setValueAtTime(PAD.f1, now());
					g.pad.oscs[1].type = 'sine';
					g.pad.oscs[1].frequency.setValueAtTime(PAD.f2, now());
					const gn = g.pad.gain.gain;
					holdParam(gn, now());
					gn.linearRampToValueAtTime(PAD_AMP, now() + PAD.attack);
					gn.setValueAtTime(PAD_AMP, now() + PAD.attack + PAD.hold);
					gn.linearRampToValueAtTime(0, s.padUntil + offset);
					events += 4;
				}
			}
		},

		/**
		 * Time mode of the picture (B.4): 'stopped' (SND-TIME-STOP),
		 * 'real' (SND-TIME-START), 'slow' (SND-TIME-SLOW).
		 */
		setTimeMode(mode) {
			const prev = s.timeMode;
			if (mode === prev) return;
			s.timeMode = mode;
			if (mode === 'stopped') {
				s.pulse = 0;
				api.setBed({ flow: 0 }, 0.3);
				rampTo(g.bed.lp.frequency, BED.lpStopped, 0.3);
				s.heartStep = 'OFF';
				applyHeart(0.3);
				writeRoom(0.3);
			} else if (mode === 'real') {
				s.pulse = 1;
				if (g.far) rampTo(g.far.bp.frequency, FAR.hz, 0.05);
				s.heartStep = 'REAL';
				applyHeart('half');
				api.setBed({ flow: 1 }, 0.4);
				writeFarSteady(0.4);
			} else if (mode === 'slow') {
				// The flow is slowed, the heartbeat is not: it goes back to
				// the monitor at the unchanged rate (A.3).
				const fromReal = prev === 'real';
				s.pulse = 0;
				if (g.far && fromReal) {
					rampTo(g.far.bp.frequency, FAR.hz / 2, 1.5);
					rampTo(g.far.gain.gain, 0, 1.5);
				}
				s.heartStep = 'GAUGE';
				applyHeart(fromReal ? 1.5 : 'fade3');
				api.setBed({ flow: s.flow > 0 ? s.flow : 1 }, fromReal ? 1.5 : 0.4);
			}
		},

		/** SND-MAG-STEP (B.4): dip by 6 dB through the fade, arrival notes,
		 *  one step more muffled (LIFE). mark 1..4. */
		magStep(mark, fade = 0.5) {
			const m = Math.max(1, Math.min(4, mark | 0));
			const f = Math.max(0.1, Math.min(0.5, fade));
			if (canWrite && s.sessionStarted) {
				const dip = dbToGain(-6);
				const rg = g.room.gain.gain;
				const rv = (REF * dbToGain(roomDb())) / ROOM_RMS;
				holdParam(rg, now());
				rg.linearRampToValueAtTime(rv * dip, now() + f);
				rg.linearRampToValueAtTime(rv, now() + 2 * f);
				events += 3;
				if (s.heartEff !== 'OFF') {
					const hl = g.heart.level.gain;
					const hv = heartLevel();
					holdParam(hl, now());
					hl.linearRampToValueAtTime(hv * dip, now() + f);
					hl.linearRampToValueAtTime(hv, now() + 2 * f);
					events += 3;
				}
			}
			s.lifeMark = Math.min(3, m);
			if (s.heartEff === 'LIFE')
				rampTo(g.heart.chest.frequency, heartChest(), f, now() + f);
			rampTo(g.room.lp.frequency, roomLp(), f, now() + f);
			trigger('SND-MAG-STEP', m, 0, 1, 1);
		},

		/** The session state's `monitorLive` (true / false), or null when the
		 *  source publishes none. Drives the beat clock and the LIVE flag. */
		setLiveExt(v) {
			const next = v === true || v === false ? v : null;
			if (next === s.liveExt) return false;
			s.liveExt = next;
			syncBeatClock();
			return true;
		},

		/** A heartbeat rest of the session state (UI-44): heart OFF, monitor
		 *  PAUSED, nothing else changes (no calm mix). */
		setRest(on) {
			if (s.rest === !!on) return false;
			s.rest = !!on;
			return applyHeart(on ? 0.3 : 'fade3');
		},

		/** S1-07: the room tone's low-pass drops to 200 Hz while held. */
		setDensityHold(on) {
			s.density = !!on;
			rampTo(g.room.lp.frequency, roomLp(), on ? 0.8 : 0.6);
			trigger('SND-S1-DENSITY', on ? 'fill' : 'clear', 0, 1, 1);
		},

		setReadingDuck(on) {
			s.readingDuck = !!on;
			if (s.tool === 'bed')
				rampTo(
					g.tool.noiseGain.gain,
					modelBedGain(),
					on ? DUCK.readingIn : DUCK.readingOut,
				);
			rampTo(
				g.buses.bed.gain,
				on ? dbToGain(DUCK.readingDb) : 1,
				on ? DUCK.readingIn : DUCK.readingOut,
			);
		},

		setMonitorOnly(on) {
			s.monitorOnly = !!on;
			rampTo(g.buses.heart.gain, on ? 0 : 1, VOLUME.ramp);
		},

		setVolume(preset, muted) {
			if (preset !== undefined && preset in VOLUME) s.volume = preset;
			if (muted !== undefined) s.muted = !!muted;
			writeVolume(VOLUME.ramp);
		},

		/** True when the app volume is "off" or muted (the context may sleep). */
		isSilent() {
			return s.muted || s.volume === 'off';
		},

		/**
		 * The session state (UI-96, UI-111, C.9). `kind` is a normalised
		 * kind of src/audio/session.js. Plays SND-CALM-IN / -OUT /
		 * SND-UI-MENU as the transition asks; returns the effective-heart
		 * change flag.
		 */
		setSession(kind) {
			const prev = s.session;
			if (kind === prev) return false;
			const prevClass = CALM_KINDS[prev] || 'running';
			const nextClass = CALM_KINDS[kind] || 'running';
			s.session = kind;
			const wasMuted = prevClass !== 'running';
			const isMuted = nextClass !== 'running';
			let changed = false;
			if (isMuted && !wasMuted && nextClass !== 'blurred') cutForCalm();
			if (nextClass === 'hidden') {
				// SND-SYS-OFF: master to silence in 80 ms (the engine suspends).
				rampTo(g.master.trim.gain, 0, DUCK.sysOff);
				rampTo(g.stage.gain.gain, 0, DUCK.sysOff);
				changed = applyHeart(DUCK.sysOff);
				writeBuses(DUCK.sysOff);
				writeRoom(DUCK.sysOff);
				return changed;
			}
			if (prevClass === 'hidden')
				rampTo(g.master.trim.gain, trimBase, DUCK.resumeOut);
			if (isMuted && !wasMuted) {
				rampTo(g.stage.gain.gain, 0, DUCK.calmIn);
				changed = applyHeart(DUCK.calmIn);
				if (nextClass === 'calm') trigger('SND-CALM-IN', null, 0, 1, 1);
				else if (kind === 'menu') trigger('SND-UI-MENU', null, 0, 1, 1);
			} else if (!isMuted && wasMuted) {
				const back =
					prevClass === 'welcome' || prevClass === 'hidden'
						? DUCK.resumeOut
						: DUCK.calmOut;
				rampTo(g.stage.gain.gain, stageTarget(), back);
				changed = applyHeart('fade3');
				// S3-05: a calm view during the quiet holds the FULL quiet
				// again once the glass has cleared (B.3 default, SCENES).
				if (s.replay === 'quiet') s.quietT0 = clock + back;
				if (prevClass === 'calm' || prevClass === 'menu' || prevClass === 'system')
					trigger('SND-CALM-OUT', null, 0, 1, 1);
			}
			writeBuses(isMuted ? DUCK.calmIn : DUCK.calmOut);
			writeRoom(isMuted ? DUCK.calmIn : DUCK.calmOut);
			return changed;
		},

		trigger,
		startLapse(preset, seconds, pan, bedOff) {
			return startLapse(preset, seconds, pan || 0, bedOff);
		},
		stopLapse() {
			stopLapse(true);
		},
		startReplayStage(o) {
			return startReplayStage(o || {});
		},
		stopReplay,
		/** S3-05 status for the lesson ("next" waits for `nextLive`). */
		replayStatus(out) {
			out.phase = s.replay;
			out.elapsed =
				s.replay === 'stage' || s.replay === 'quiet' ? clock - s.replayT0 : 0;
			out.falling = s.replay === 'stage' && s.replayFallen;
			out.quietLeft =
				s.replay !== 'quiet'
					? 0
					: s.quietT0 === Infinity
						? s.replayQuiet
						: Math.max(0, Math.min(s.replayQuiet, s.quietT0 + s.replayQuiet - clock));
			out.nextLive = s.replay === 'done';
			return out;
		},
		setInsideWall,
		startTool(kind, pan) {
			return startTool(kind, pan);
		},
		stopTool,
		setToolGauge(x, inBand) {
			s.toolGauge = x;
			s.toolInBand = !!inBand;
			if (s.tool === 'inflate' || s.tool === 'stent') writePress(TOOL.press.follow);
		},
		stopCue(id) {
			const kind = CUE_KIND[id];
			if (kind === 'lapse') stopLapse(true);
			else if (kind === 'tool') stopTool();
			else stopTicker(id, 0.1);
		},
		tickerActive,
		flowReturn(o) {
			return flowReturn(o || {});
		},
		finish,
		enterScene(n, o) {
			return enterScene(n, o);
		},
		resetCueCounts() {
			cuePlayed.fill(0);
		},

		/**
		 * Takes over the lesson state and the beat ring of another core
		 * (the silent core that ran before the context existed). Call
		 * `resync()` afterwards.
		 */
		adopt(other) {
			Object.assign(s, other.state);
			// The silent core had no tool chain: rebuild the bed's place.
			if (s.tool === 'bed') s.tool = 'off';
			ringTime.set(other.ringTime);
			ringIndex.set(other.ringIndex);
			ringHead = other.ringHead();
			ringLen = other.ringLen();
		},

		// ── Reading for the monitor and the engine ──────────────────
		heartEffective: () => s.heartEff,
		isLive: clockRuns,
		placeBlend,
		ringTime,
		ringIndex,
		ringHead: () => ringHead,
		ringLen: () => ringLen,
		flowValue,
		/** 0..1 swell of the flow bar after each beat at REAL (B.2). */
		pulseDepth: () => (s.heartEff === 'REAL' ? s.pulse : 0),
		eventsNow: () => events,
	};

	function flowValue() {
		if (clock >= s.flowT1) return s.flowTo;
		const x = (clock - s.flowT0) / Math.max(1e-6, s.flowT1 - s.flowT0);
		return s.flowFrom + (s.flowTo - s.flowFrom) * x;
	}

	return api;
}
