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
	BODY_FLOW,
	CAL,
	CORO_FLOW,
	DOCK,
	DRIFT,
	DUB_OFFSET,
	DUCK,
	EFFORT,
	FAR,
	FAR_SWELL_ATTACK,
	FAR_SWELL_START,
	FAR_SWELL_TAU,
	FINISH,
	FIRST_BEAT_DELAY,
	GAP,
	HEART_STATES,
	LAPSE,
	LIFE_CHEST,
	LOG_PAD,
	LOOKAHEAD,
	MDL_PAD,
	MODEL_FLOW,
	PAD,
	POD_STAGE,
	REAL_FULL_SECONDS,
	REF,
	REPLAY,
	RETURN,
	RIDE,
	ROOM_DB,
	ROOM_LP,
	ROOM_U01,
	SCENE5_BED_FADE,
	SINE_PEAK_FOR_RMS,
	TICKERS,
	TOOL,
	VOLUME,
	V_ROOM_LP,
	bandPassRms,
	dbToGain,
	dubForRate,
	lowPassRms,
	pinkBandRms,
} from './mix.js';
import {
	CUES,
	CUE_IDS,
	CUE_KIND,
	CUE_SLACK,
	HOLD_NUDGE,
	MAX_EVENTS_PER_HIT,
	RANDOM,
	holdParam,
	noteEnd,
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
const LUB_AMP = dbToGain(BEAT_RECIPE.lub.db);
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
/** Update 01: the window air on the far chain (I.4), the cutaway's flow
 *  on the tool chain (I.3), the model-return pad (two sines, half each). */
const AIR_RMS = bandPassRms(ROOM_U01.airHz, ROOM_U01.airQ) / dbToGain(CAL.airDb);
const MDL_RMS = lowPassRms(MODEL_FLOW.lp) / dbToGain(CAL.modelFlowDb);
const MDL_PAD_AMP = REF * dbToGain(MDL_PAD.db + CAL.mdlPadDb) * SINE_PEAK_FOR_RMS * 0.5;
/** Update 02: the body's flow on the far chain (V.2). */
const BODY_RMS = lowPassRms(BODY_FLOW.hz) / dbToGain(CAL.bodyFlowDb);
/** The ride's breakpoints: motion start, `segments` points of the ease-in,
 *  the start of the ease-out, `segments` points of it (V.3.2). */
const RIDE_POINTS = 2 * (RIDE.segments + 1);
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
		// ── Update 01 (SOUND_LIST part I) ──
		// Rate and period of the last SCHEDULED beat (the beat ring holds
		// each beat's own period and second-sound offset).
		rate: EFFORT.restRate,
		period: BEAT_PERIOD,
		// SND-HRT-EFFORT: 'rest' | 'up' | 'hold' | 'down'; a smooth step
		// over effN beats from effFrom to effTo (per minute).
		effort: 'rest',
		effFrom: EFFORT.restRate,
		effTo: EFFORT.restRate,
		effK: 0,
		effN: 1,
		effHoldS: Infinity,
		effHoldUntil: Infinity,
		// The model room (I.4): the student is in the room, not inside.
		room: false,
		// SND-ROOM-AIR on the far chain: on, drift factor, next drift.
		air: false,
		airDrift: 1,
		airNext: Infinity,
		airYield: false,
		// SND-HRT-STAND place: the selected heart ('healthy' | 'patient');
		// place codes 0 = monitor, 1 = healthy stand, 2 = patient stand.
		standSel: 'patient',
		placeNow: 0,
		standComp: 1,
		// SND-MDL-FLOW: whole-model flow 0-1; the lens (I.6) multiplies it by
		// its spot's flow and may brighten it by its speed (1-2, FN-U-S1).
		mdlFlow: 1,
		lensOpen: false,
		lensFlow: 1,
		lensSpeed: 1,
		lensMoveAt: -Infinity,
		mdlBlockFrom: 0,
		mdlBlockUntil: -Infinity,
		mdlReturnUntil: -Infinity,
		// The pad chain: what it plays ('warm' S4-06, 'mdl' SND-MDL-RETURN,
		// 'log' SND-S5-LOG) and whether the once-per-lesson warm pad has
		// finished (I.3, I.8).
		padKind: null,
		warmDone: false,
		// The arrival mark of a dock / undock fade, due at markAt.
		markId: null,
		markAt: Infinity,
		// A filter-type change of the tool chain, due when its noise is 0.
		toolTypePending: null,
		toolTypeAt: Infinity,
		// ── Update 02 (SOUND_LIST part V) ──
		// The route-V room with the see-through body (no window air; the far
		// chain carries SND-BODY-FLOW) and its zoom level: -1 = not on route
		// V; 0 body, 1 chest, 2 the LAD on the heart (the bright room, the
		// beat at the model's heart), 3 the cutaway (the room, the beat at
		// the pod's monitor), 4 inside the LAD in the pod (ART_BIBLE V.9.4.1).
		u2: false,
		level: -1,
		// The cutaway is in view (Update 01: always, in the room).
		mdlShown: true,
		// The far chain's filter is set for the body's flow; beats written
		// with the body's swell since it came on (the three-beat fade-in).
		bodyFilter: false,
		bodyK: 0,
		// The ride (V.3): motion start / end of ease-in / start of ease-out
		// / end (clock times); the curve or the profile's own fraction(t);
		// the stop cue is due at rideStopAt (Infinity = no ride running).
		rideT0: 0,
		rideT1: 0,
		rideT2: 0,
		rideT3: 0,
		rideCurve: 'smoothstep',
		rideFn: null,
		rideProfile: null,
		rideStopAt: Infinity,
		// How the last ride ended: 'none' | 'done' | 'cancelled' (calm,
		// hide) | 'skipped' (stopRide) | 'left' (the level or scene changed).
		rideEnd: 'none',
		// T-009: next speed drift of the two noise players (DRIFT); when the
		// far chain, quiet again, goes back to its band-pass.
		driftAt: 0,
		farTypeAt: Infinity,
	};

	// Beat ring for the monitor: clock time and index of each beat.
	const ringTime = new Float64Array(RING);
	const ringIndex = new Int32Array(RING);
	// Update 01: each beat's own period (to the next first sound) and the
	// offset of its second sound (SND-HRT-EFFORT changes both per beat).
	const ringPeriod = new Float32Array(RING).fill(BEAT_PERIOD);
	const ringDub = new Float32Array(RING).fill(DUB_OFFSET);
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
			// T-011: clock time the cue starts at (0 = at once).
			at: 0,
		});
	let rnd = 0;
	// Per-cue rate limits and counts of THIS core (C.2, C.5, B.8).
	// CUE_SLACK spare slots: cues added later (addCues, T-010).
	const nCues = CUE_IDS.length + CUE_SLACK;
	const cueStart = new Float64Array(nCues).fill(-Infinity);
	const cueEnd = new Float64Array(nCues).fill(-Infinity);
	const cuePlayed = new Int32Array(nCues);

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
		// Update 01 read-outs (QA-SND-7).
		switches: 0,
		switchMarginMinMs: null,
		switchLastSinceMs: null,
		padPlays: 0,
		padSkippedOnce: 0,
		effortRuns: 0,
		minPeriod: BEAT_PERIOD,
		// Update 02 read-outs (QA-SND-8).
		levelChanges: 0,
		bodySwells: 0,
		rideStarts: 0,
		rideStops: 0,
		rideCancels: 0,
		rideSkips: 0,
		rideEventsLast: 0,
		rideEventsMax: 0,
		bedWritesInRide: 0,
	};

	const now = () => clock + offset;
	const ctxAt = (clockTime) => clockTime + offset;

	// Every chain parameter the core ramps starts with a record of its
	// build value, so its FIRST ramp also starts where it is written
	// (holdParam / noteEnd in cues.js; a first ramp with no event before
	// it would otherwise start at the time of the call or at 0).
	{
		const tr = [
			g.master.appVolume.gain,
			g.master.trim.gain,
			g.stage.gain.gain,
			g.stage.lp.frequency,
			g.buses.bed.gain,
			g.buses.heart.gain,
			g.buses.world.gain,
			g.buses.ui.gain,
			g.room.gain.gain,
			g.room.lp.frequency,
			g.bed.lp.frequency,
			g.bed.hp.frequency,
			g.bed.gain.gain,
			g.heart.level.gain,
			g.heart.chest.frequency,
			g.tool.bp.frequency,
			g.tool.bp.Q,
			g.tool.noiseGain.gain,
			g.tool.osc1.frequency,
			g.tool.osc2.frequency,
			g.tool.gain1.gain,
			g.tool.gain2.gain,
		];
		if (g.far) tr.push(g.far.bp.frequency, g.far.bp.Q, g.far.gain.gain);
		if (g.pad) tr.push(g.pad.gain.gain);
		for (const m of g.bed.mods) tr.push(m.depth.gain);
		for (const p of tr) if (p && typeof p === 'object') noteEnd(p, 0, p.value);
	}

	/** Ramp a parameter from its current value to `value` (>= 1 event). */
	function rampTo(param, value, dur, t = now()) {
		if (!canWrite) return;
		events += holdParam(param, t) + 1;
		if (dur <= 0) param.setValueAtTime(value, t + HOLD_NUDGE);
		else param.linearRampToValueAtTime(value, t + dur);
		noteEnd(param, t + Math.max(HOLD_NUDGE, dur), value);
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
		// At a stand: the level compensates the stand's distance (I.2).
		const comp = s.placeNow !== 0 ? s.standComp : 1;
		return REF * dbToGain(db) * SINE_PEAK_FOR_RMS * comp;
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
		if (s.space === 'room') return s.u2 ? ROOM_DB.bodyRoom : ROOM_DB.rooms;
		if (s.flow > 0) return ROOM_DB.underBed;
		return ROOM_DB.rooms;
	}

	function roomLp() {
		if (s.density) return 200;
		if (s.heartEff === 'LIFE') return (ROOM_LP * heartChest()) / 400;
		// I.4: the model room's colour, a larger, airier room (420 Hz).
		if (s.room) return s.u2 ? V_ROOM_LP : ROOM_U01.lp;
		return ROOM_LP;
	}

	// ── Writers of steady state ─────────────────────────────────
	function writeRoom(dur) {
		// T-009: inside the LAD (route V, L4) the stage is dark and liquid.
		rampTo(g.stage.lp.frequency, s.u2 && s.level > 3 ? POD_STAGE.hz : POD_STAGE.open, dur);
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
		if (rideRunning()) {
			// V.3: a ride's bed is scheduled from its profile; a change of
			// the bed's base (flow, level, a resume) re-writes the rest of
			// the schedule from now instead of cancelling it.
			stats.bedWritesInRide++;
			rampTo(g.bed.hp.frequency, bedHp(), d);
			writeRideRamps(now(), d);
			return;
		}
		rampTo(g.bed.lp.frequency, lp, d);
		rampTo(g.bed.hp.frequency, bedHp(), d);
		rampTo(g.bed.gain.gain, bedGainValue(), d);
		for (const m of g.bed.mods) rampTo(m.depth.gain, lp * BED.modDepth * 0.5, d);
	}

	/** The tool chain's filter (type changes at once: only while quiet).
	 *  `delay` > 0: the chain's noise is fading out; the type changes
	 *  once that time has passed (pump), the ramps start then. */
	function setToolFilter(type, hz, q, delay = 0) {
		if (delay > 0) {
			s.toolTypePending = g.tool.bp.type !== type ? type : null;
			s.toolTypeAt = clock + delay;
		} else {
			s.toolTypePending = null;
			if (canWrite && g.tool.bp.type !== type) g.tool.bp.type = type;
		}
		rampTo(g.tool.bp.frequency, hz, 0.02, now() + delay);
		rampTo(g.tool.bp.Q, q, 0.02, now() + delay);
	}

	function writeFarSteady(dur) {
		if (!g.far) return;
		// The model room: the far chain carries SND-ROOM-AIR (I.1).
		if (s.air) {
			writeAir(dur);
			return;
		}
		// Route V: the body's flow floor (its swells come with the beats).
		if (bodyFlowOn()) {
			rampTo(g.far.gain.gain, bodyLevel(pulseP().floorDb) * bodyFade(s.bodyK), dur);
			return;
		}
		const [floor] = farLevels();
		rampTo(g.far.gain.gain, floor, dur);
	}

	// ── Update 02: the body's flow on the far chain (SOUND_LIST V.2) ──
	/** SND-BODY-FLOW sounds: the body (L0-L2) is in view and the heartbeat
	 *  is not OFF (calm states, rests and a hidden session silence it). */
	function bodyFlowOn() {
		return !!g.far && s.u2 && s.level >= 0 && s.level <= 2 && !s.finished && s.heartEff !== 'OFF';
	}
	/** T-009: the pulse layer's recipe at this level: the body's arteries
	 *  (systolic, L0-L1), the LAD on the heart (diastolic, L2). None in the
	 *  pod (bio 2026-12-09, 2.5: no beat-synced surge in a slowed view). */
	function pulseP() {
		return s.level < 2 ? BODY_FLOW : CORO_FLOW;
	}
	function bodyLevel(db) {
		return (REF * dbToGain(db)) / BODY_RMS;
	}
	/** The three-beat fade-in: k beats written since the flow came on. */
	function bodyFade(k) {
		return Math.min(1, k / BODY_FLOW.fadeBeats);
	}
	/** The far chain's band-pass for the body's flow (only while quiet). */
	function bodyFilterOn() {
		if (!g.far || s.bodyFilter) return;
		s.bodyFilter = true;
		s.bodyK = 0;
		// T-009: a low-pass while it carries the body (a band-pass's 6 dB
		// skirts let a hiss through); set while the far chain is quiet.
		s.farTypeAt = Infinity;
		if (canWrite) g.far.bp.type = 'lowpass';
		rampTo(g.far.bp.frequency, pulseP().hz, 0.05);
		rampTo(g.far.bp.Q, BODY_FLOW.q, 0.05);
	}
	/** The body's flow out over `dur` s; the far chain's own filter after. */
	function bodyFlowOff(dur) {
		if (!g.far || !s.bodyFilter) return;
		s.bodyFilter = false;
		s.bodyK = 0;
		rampTo(g.far.gain.gain, 0, dur);
		rampTo(g.far.bp.frequency, FAR.hz, 0.05, now() + dur);
		rampTo(g.far.bp.Q, FAR.q, 0.05, now() + dur);
		s.farTypeAt = clock + dur;
	}

	// ── Update 02: the ride (SOUND_LIST V.3) ──
	/** A ride's bed schedule is running (from the press to its stop). */
	function rideRunning() {
		return s.rideStopAt !== Infinity;
	}
	/** Speed / cruise speed of the ride at clock time t (0..1). */
	function rideAt(t) {
		if (t <= s.rideT0 || t >= s.rideT3) return 0;
		if (t >= s.rideT1 && t <= s.rideT2) return 1;
		if (s.rideFn) {
			const v = +s.rideFn(t - s.rideT0, s.rideProfile);
			return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0;
		}
		const x = t < s.rideT1 ? (t - s.rideT0) / (s.rideT1 - s.rideT0) : (s.rideT3 - t) / (s.rideT3 - s.rideT2);
		return s.rideCurve === 'smootherstep' ? x * x * x * (x * (x * 6 - 15) + 10) : x * x * (3 - 2 * x);
	}
	/** The bed's values at ride r (V.3): the cut-off closes by lpFactor
	 *  (not below lpMin), the gain falls by gainDb. */
	function rideLp(r) {
		const lp = bedCutoff();
		return Math.max(Math.min(lp, RIDE.lpMin), lp * (1 - (1 - RIDE.lpFactor) * r));
	}
	function rideGain(r) {
		return bedGainValue() * dbToGain(RIDE.gainDb * r);
	}
	const ridePts = new Float64Array(RIDE_POINTS);
	/**
	 * Writes the ride's bed from audio time t to its end: one hold per
	 * parameter, then linear segments through the profile's breakpoints
	 * (RIDE.segments per ease; none during the cruise or before the motion,
	 * where the values stand still). `lead` > 0: a first point at t + lead
	 * (a change of the base reaches its value there, not at the next
	 * breakpoint). About 32 events, written once at the start.
	 */
	function writeRideRamps(t, lead = 0) {
		if (!canWrite) return;
		const before = events;
		const n = RIDE.segments;
		const e0 = s.rideT1 - s.rideT0;
		const e1 = s.rideT3 - s.rideT2;
		for (let k = 0; k <= n; k++) {
			ridePts[k] = s.rideT0 + (e0 * k) / n;
			ridePts[n + 1 + k] = s.rideT2 + (e1 * k) / n;
		}
		const lp = g.bed.lp.frequency;
		const gn = g.bed.gain.gain;
		events += holdParam(lp, t) + holdParam(gn, t);
		for (const m of g.bed.mods) events += holdParam(m.depth.gain, t);
		const tc = t - offset;
		if (lead > 0 && tc + lead < s.rideT3) {
			const r = rideAt(tc + lead);
			lp.linearRampToValueAtTime(rideLp(r), t + lead);
			gn.linearRampToValueAtTime(rideGain(r), t + lead);
			events += 2;
		}
		for (let i = 0; i < RIDE_POINTS; i++) {
			const tb = ridePts[i];
			if (tb <= tc + lead) continue;
			const r = rideAt(tb);
			lp.linearRampToValueAtTime(rideLp(r), ctxAt(tb));
			gn.linearRampToValueAtTime(rideGain(r), ctxAt(tb));
			events += 2;
			// The two slow modulators follow the cut-off at the ends of the
			// eases only (+/- 8 % of the cut-off at most, V.3.1 rule 5).
			const edge = i === 0 || i === n || i === n + 1 || i === 2 * n + 1;
			if (edge)
				for (const m of g.bed.mods) {
					m.depth.gain.linearRampToValueAtTime(rideLp(r) * BED.modDepth * 0.5, ctxAt(tb));
					events++;
				}
		}
		const end = ctxAt(s.rideT3);
		noteEnd(lp, end, rideLp(0));
		noteEnd(gn, end, rideGain(0));
		for (const m of g.bed.mods) noteEnd(m.depth.gain, end, rideLp(0) * BED.modDepth * 0.5);
		stats.rideEventsLast = events - before;
		if (stats.rideEventsLast > stats.rideEventsMax) stats.rideEventsMax = stats.rideEventsLast;
	}

	/**
	 * Ends a running ride without its stop cue: the bed is held where it is
	 * and goes back to its waiting state (ride 0) over `dur` s from `delay`
	 * s on (calm / hide: under the closing glass; skip: with the fade).
	 */
	function rideCut(end, delay, dur) {
		if (!rideRunning()) return false;
		s.rideStopAt = Infinity;
		s.rideEnd = end;
		if (end === 'cancelled') stats.rideCancels++;
		else if (end === 'skipped') stats.rideSkips++;
		if (s.bedPlace !== 'head') return true;
		// The schedule runs on to t + delay (under the closing glass, where
		// the stage takes it to silence) and is cut and held there.
		const t = now();
		rampTo(g.bed.lp.frequency, bedCutoff(), dur, t + delay);
		rampTo(g.bed.gain.gain, bedGainValue(), dur, t + delay);
		for (const m of g.bed.mods) rampTo(m.depth.gain, bedCutoff() * BED.modDepth * 0.5, dur, t + delay);
		return true;
	}

	/** Normalises a ride profile (V.3.1 rule 1): the sim's
	 *  createRideProfile() ({ seconds, rampSeconds, cruiseSeconds }), xr's
	 *  computeRideProfile() ({ cueS, rampS, cruiseS, lengthS, shape }) or
	 *  RIDE_PLAN's own names; see RIDE_PLAN in mix.js. `fn(tau, profile)`:
	 *  the speed factor 0..1 (e.g. the sim's rideSpeedFactor). */
	function readProfile(p, fn) {
		const o = p || {};
		const num = (...keys) => {
			for (const k of keys) if (Number.isFinite(o[k]) && o[k] >= 0) return +o[k];
			return null;
		};
		const delay = num('delay', 'cueS', 'cueSeconds', 'pressToMotion', 'startDelay');
		const easeIn = num('easeIn', 'rampIn', 'rampS', 'rampSeconds', 'ramp');
		const easeOut = num('easeOut', 'rampOut', 'rampS', 'rampSeconds', 'ramp');
		let cruise = num('cruise', 'cruiseS', 'cruiseSeconds');
		const total = num('total', 'lengthS', 'seconds', 'duration');
		const ei = easeIn === null ? 3 : Math.max(0.1, easeIn);
		const eo = easeOut === null ? 3 : Math.max(0.1, easeOut);
		if (cruise === null) cruise = total === null ? 12 : Math.max(0, total - ei - eo);
		const curve = o.curve || o.shape;
		const own = typeof o.fraction === 'function' ? o.fraction : typeof o.speedFraction === 'function' ? o.speedFraction : null;
		return {
			delay: delay === null ? 1.2 : delay,
			easeIn: ei,
			cruise,
			easeOut: eo,
			curve: curve === 'smootherstep' ? 'smootherstep' : 'smoothstep',
			fn: typeof fn === 'function' ? fn : own,
		};
	}

	/**
	 * The press that starts a ride (V.3): SND-RIDE-START now; the bed's
	 * `ride` 0 -> 1 -> 0 scheduled once along the profile from the motion's
	 * start (press + delay); SND-RIDE-STOP when the ease-out has ended.
	 * Only in the pod (level 4), not in a calm state, not while a ride runs.
	 */
	function startRide(profile, fn) {
		if (sessionMuted() || s.finished || s.level !== 4 || rideRunning()) return false;
		const p = readProfile(profile, fn);
		s.rideT0 = clock + p.delay;
		s.rideT1 = s.rideT0 + p.easeIn;
		s.rideT2 = s.rideT1 + p.cruise;
		s.rideT3 = s.rideT2 + p.easeOut;
		s.rideCurve = p.curve;
		s.rideFn = p.fn;
		s.rideProfile = profile || null;
		s.rideStopAt = s.rideT3;
		s.rideEnd = 'none';
		stats.rideStarts++;
		trigger('SND-RIDE-START', null, 0, 1, 1);
		if (s.bedPlace === 'head') writeRideRamps(now());
		return true;
	}

	const rideOut = {
		phase: 'idle',
		ride: 0,
		motionIn: 0,
		stopIn: 0,
		end: 'none',
		easeIn: 0,
		cruise: 0,
		easeOut: 0,
	};
	/** { phase: 'idle' | 'waiting' (press, before the motion) | 'easeIn' |
	 *  'cruise' | 'easeOut', ride (0..1 now), motionIn, stopIn (s), end
	 *  (how the last ride ended), easeIn, cruise, easeOut (s) }. */
	function rideStatus(out = rideOut) {
		const run = rideRunning();
		out.end = s.rideEnd;
		out.easeIn = s.rideT1 - s.rideT0;
		out.cruise = s.rideT2 - s.rideT1;
		out.easeOut = s.rideT3 - s.rideT2;
		if (!run) {
			out.phase = 'idle';
			out.ride = 0;
			out.motionIn = 0;
			out.stopIn = 0;
			return out;
		}
		const c = clock;
		out.phase = c < s.rideT0 ? 'waiting' : c < s.rideT1 ? 'easeIn' : c < s.rideT2 ? 'cruise' : 'easeOut';
		out.ride = rideAt(c);
		out.motionIn = Math.max(0, s.rideT0 - c);
		out.stopIn = Math.max(0, s.rideT3 - c);
		return out;
	}

	/**
	 * Route V levels (ART_BIBLE V.9.4.1; SOUND_LIST V.2): 0 body, 1 chest, 2
	 * the LAD on the heart = the bright room, the beat at the model's heart
	 * (BODY), SND-BODY-FLOW; 3 the cutaway = the room, the beat at the pod's
	 * monitor (ROOM), the cutaway's flow; 4 inside the LAD in the pod = the
	 * beat at the monitor (GAUGE), the muffled bed (SND-RIDE-BED at ride 0),
	 * the room tone at -20 in the cockpit colour. o: { fade (s, default 0.5:
	 * every ramp and the SND-MAG-STEP dip), cue (false: no MAG-STEP pair),
	 * heart (true: start the beat; false: heartbeat off; default: kept on
	 * or off), flow (level 4: the bed's flow, default 1), sub (1..4: a step
	 * between a level and its sub-level inside the same audio level, D-052
	 * L3 <-> L3W, the wall close-up: the mix stays, one MAG-STEP pair `sub`
	 * plays as for any zoom fade) }.
	 */
	function setLevel(n, o) {
		const lv = Math.max(0, Math.min(4, n | 0));
		const from = s.level;
		const fade = o.fade > 0 ? o.fade : 0.5;
		if (rideRunning()) rideCut('left', 0, 0.05);
		const heartWanted = o.heart === true || (o.heart !== false && s.heartStep !== 'OFF');
		if (lv <= 3) {
			if (!s.room || !s.u2) {
				// Into the route-V room from anywhere (session start, the pod,
				// Update 01's room): inside sounds and loops out.
				stopTool();
				stopLapse(true);
				stopTicker(null, 0.1);
				s.replay = 'idle';
				s.replayFallen = false;
				s.quietT0 = Infinity;
				s.returnSettleAt = Infinity;
				const wasFinished = s.finished;
				s.finished = false;
				s.room = true;
				s.u2 = true;
				s.space = 'room';
				s.bedLevelDb = 0;
				s.muffle = 0;
				s.timeMode = 'none';
				s.pulse = 0;
				s.bedPlace = 'head';
				if (wasFinished || !sessionMuted()) rampTo(g.stage.gain.gain, stageTarget(), 0.4);
				api.setBed({ flow: 0 }, Math.max(0.4, fade));
				// No window on route V: the far chain is the body's (V.4).
				stopAir(fade);
				s.lensOpen = false;
			}
			s.level = lv;
			s.mdlShown = lv === 3;
			if (lv <= 2) bodyFilterOn();
			else bodyFlowOff(fade);
			const heart = !heartWanted ? 'OFF' : lv <= 2 ? 'BODY' : 'ROOM';
			// (The body's flow needs no write here: its swells come with the
			// beats, from the floor, fading in over three beats.)
			if (heart !== s.heartStep) api.setHeart(heart);
			writeModel(Math.max(MODEL_FLOW.minRamp, fade));
		} else {
			// Inside the LAD, in the pod: out of the room, one steady rate
			// (F-164), the bed heard through the pod's wall.
			if (s.room) {
				s.room = false;
				s.lensOpen = false;
				stopAir(fade);
				writeModel(fade);
			}
			bodyFlowOff(fade);
			if (s.effort !== 'rest') resetEffort();
			if (s.padKind === 'mdl' && padSounding()) cutPad();
			stopTool();
			stopLapse(true);
			stopTicker(null, 0.1);
			s.replay = 'idle';
			s.replayFallen = false;
			s.quietT0 = Infinity;
			s.returnSettleAt = Infinity;
			const wasFinished = s.finished;
			s.finished = false;
			s.u2 = true;
			s.level = 4;
			s.mdlShown = false;
			s.space = 'artery';
			s.timeMode = 'slow';
			s.pulse = 0;
			s.bedPlace = 'head';
			if (wasFinished || !sessionMuted()) rampTo(g.stage.gain.gain, stageTarget(), 0.4);
			const heart = heartWanted ? 'GAUGE' : 'OFF';
			if (heart !== s.heartStep) api.setHeart(heart);
			const flow = Number.isFinite(o.flow) ? o.flow : 1;
			api.setBed({ flow, lumen: 1, muffle: 1, levelDb: RIDE.podDb }, Math.max(0.4, fade));
		}
		writeRoom(fade);
		stats.levelChanges++;
		// SND-MAG-STEP: one pair per zoom fade (L0-L1 pair 1 ... L3-L4 pair
		// 4; the same pairs on the way back). None in a calm state (a fade
		// is not started while calm) and none on entering route V.
		// D-052: L3 <-> L3W (its wall close-up) is one world fade inside
		// audio level 3: the same treatment, the pair `o.sub`.
		if (o.cue !== false && from >= 0 && !sessionMuted()) {
			if (from !== lv) api.magStep(Math.max(from, lv), Math.min(0.5, fade));
			else if (o.sub > 0) api.magStep(o.sub, Math.min(0.5, fade));
		}
		return true;
	}

	// ── Update 01: window air, cutaway flow, pad (SOUND_LIST I.3, I.4) ──
	function padSounding() {
		return clock < s.padUntil;
	}

	function airGain() {
		if (!s.air || padSounding()) return 0;
		return ((REF * dbToGain(ROOM_U01.airDb)) / AIR_RMS) * s.airDrift;
	}

	function writeAir(dur) {
		if (!g.far) return;
		rampTo(g.far.gain.gain, airGain(), dur);
	}

	function startAir(dur) {
		if (!g.far || s.finished) return;
		if (!s.air) {
			s.air = true;
			s.airDrift = 1;
			rampTo(g.far.bp.frequency, ROOM_U01.airHz, 0.05);
			rampTo(g.far.bp.Q, ROOM_U01.airQ, 0.05);
			s.airNext = clock + ROOM_U01.driftMin + 2 * rand01();
		}
		s.airYield = padSounding();
		writeAir(dur);
	}

	function stopAir(dur) {
		if (!g.far || !s.air) return;
		s.air = false;
		s.airYield = false;
		s.airNext = Infinity;
		rampTo(g.far.gain.gain, 0, dur);
		// The far chain's own filter (SND-BED-FAR) once the air is out.
		rampTo(g.far.bp.frequency, FAR.hz, 0.05, now() + dur);
		rampTo(g.far.bp.Q, FAR.q, 0.05, now() + dur);
	}

	function rand01() {
		return 0.5 + 0.5 * RANDOM[rnd++ & 63];
	}

	/** Flow and speed the cutaway's sound follows now (I.3, I.6). */
	function mdlEffFlow() {
		const f = s.mdlFlow * (s.lensOpen ? s.lensFlow : 1);
		return Math.max(0, Math.min(1, f));
	}
	function mdlSpeed() {
		// FN-U-S1: the whole model's sound never changes with the narrowing;
		// only inside the lens may it follow the speed of the drawn cells.
		if (!s.lensOpen) return 1;
		return Math.max(1, Math.min(MODEL_FLOW.speedMax, s.lensSpeed));
	}
	function mdlCutoff(flow) {
		const M = MODEL_FLOW;
		return (M.blockLp + (M.lp - M.blockLp) * flow) * Math.sqrt(mdlSpeed());
	}
	function mdlGain(flow) {
		let gn = (REF * Math.pow(flow, 1.5) * dbToGain(MODEL_FLOW.db)) / MDL_RMS;
		gn *= Math.pow(mdlSpeed(), -0.25);
		if (s.readingDuck) gn *= dbToGain(DUCK.readingDb);
		return gn;
	}

	/**
	 * SND-MDL-FLOW onto the tool chain (low-pass mode). Only in the room,
	 * and only while no lapse wash or tool owns the chain (I.1). `delay`:
	 * the chain's noise is still fading from its previous use.
	 */
	function writeModel(dur, delay = 0) {
		const d = Math.max(dur, 0.05);
		// Route V: the cutaway is in view only at level 3 (mdlShown).
		if (!s.room || !s.mdlShown) {
			if (s.tool === 'model') {
				rampTo(g.tool.noiseGain.gain, 0, d);
				s.tool = 'off';
			}
			return;
		}
		if (s.tool !== 'off' && s.tool !== 'model') return;
		const f = mdlEffFlow();
		if (s.tool !== 'model') {
			setToolFilter('lowpass', mdlCutoff(f), MODEL_FLOW.q, delay);
			rampTo(g.tool.gain1.gain, 0, 0.05);
			rampTo(g.tool.gain2.gain, 0, 0.05);
			s.tool = 'model';
		}
		rampTo(g.tool.bp.frequency, mdlCutoff(f), d, now() + delay);
		rampTo(g.tool.noiseGain.gain, mdlGain(f), d, now() + delay);
	}

	/** Hands the tool chain from the model's flow to a lapse or a tool:
	 *  the flow fades in 0.1 s; returns the delay before the new use. */
	function releaseModelChain() {
		if (s.tool !== 'model') return 0;
		rampTo(g.tool.noiseGain.gain, 0, 0.1);
		s.tool = 'off';
		return 0.12;
	}

	function startPad(kind, P, amp) {
		if (!g.pad) return false;
		const t = now();
		s.padKind = kind;
		s.padUntil = clock + P.attack + P.hold + P.release;
		stats.padPlays++;
		if (canWrite) {
			g.pad.oscs[0].frequency.setValueAtTime(P.f1, t);
			g.pad.oscs[1].type = 'sine';
			g.pad.oscs[1].frequency.setValueAtTime(P.f2, t);
			const gn = g.pad.gain.gain;
			holdParam(gn, t);
			gn.linearRampToValueAtTime(amp, t + P.attack);
			gn.setValueAtTime(amp, t + P.attack + P.hold);
			gn.linearRampToValueAtTime(0, t + P.attack + P.hold + P.release);
			noteEnd(gn, t + P.attack + P.hold + P.release, 0);
			events += 6;
		}
		// I.1: while the pad sounds the window air yields to 0.
		if (s.air) {
			s.airYield = true;
			writeAir(0.5);
		}
		return true;
	}

	// ── Update 01: the heart's place and the beat clock's rate (I.2) ──
	/** The place the heartbeat should have: 0 monitor, 1 / 2 stands. */
	function placeWanted() {
		const st = HEART_STATES[s.heartStep];
		if (st && st.place === 'stand') return s.standSel === 'healthy' ? 1 : 2;
		// Route V (V.2): the model's heart in the body (place 3).
		if (st && st.place === 'body') return 3;
		return 0;
	}

	/** The current beat (the latest ring entry at or before the clock):
	 *  fills cur[] = [index, time, period, dub]; false if none. */
	const cur = [0, 0, 0, 0];
	function currentBeat(at) {
		let best = -1;
		for (let k = 0; k < ringLen; k++) {
			const i = (ringHead + k) % RING;
			if (ringTime[i] <= at && ringIndex[i] > best) {
				best = ringIndex[i];
				cur[0] = best;
				cur[1] = ringTime[i];
				cur[2] = ringPeriod[i];
				cur[3] = ringDub[i];
			}
		}
		return best >= 0;
	}

	/**
	 * SND-HRT-SWITCH: moves the heartbeat to the wanted place, but only in
	 * the silent gap of a beat (the envelopes are 0 there: nothing clicks,
	 * nothing glides). Called once per frame by the engine before it
	 * writes the panner. Returns true when the place changed this frame.
	 */
	function updatePlace() {
		const want = placeWanted();
		if (want === s.placeNow) return false;
		if (clockRuns()) {
			if (currentBeat(clock)) {
				const since = clock - cur[1];
				if (since < cur[3] + GAP.afterDub || since > cur[2] - GAP.beforeLub) return false;
				const margin = Math.min(since - cur[3] - GAP.envEnd, cur[2] - since) * 1000;
				stats.switchLastSinceMs = Math.round(since * 1000);
				if (stats.switchMarginMinMs === null || margin < stats.switchMarginMinMs)
					stats.switchMarginMinMs = Math.round(margin);
			} else if (s.nextBeat - clock < GAP.beforeLub) return false;
		}
		s.placeNow = want;
		stats.switches++;
		return true;
	}

	/** Rate of the next beat to schedule, without committing it. */
	function effortPeek() {
		if (s.effort !== 'up' && s.effort !== 'down') return s.rate;
		const x = Math.min(1, (s.effK + 1) / s.effN);
		const sm = x * x * (3 - 2 * x);
		return s.effFrom + (s.effTo - s.effFrom) * sm;
	}

	/** Commits the rate of the beat just scheduled. */
	function effortCommit(rate) {
		s.rate = rate;
		s.period = 60 / rate;
		if (s.period < stats.minPeriod) stats.minPeriod = s.period;
		if (s.effort !== 'up' && s.effort !== 'down') return;
		s.effK++;
		if (s.effK >= s.effN) {
			s.rate = s.effTo;
			s.period = 60 / s.effTo;
			if (s.effTo > EFFORT.restRate + 0.01) {
				s.effort = 'hold';
				s.effHoldUntil = clock + s.effHoldS;
			} else s.effort = 'rest';
		}
	}

	/** A smooth step of the rate from the current one to `to` over n
	 *  beats (a turn on the way back starts from the current rate). */
	function startEffort(to, n) {
		if (Math.abs(to - s.rate) < 0.01) {
			s.effort = to > EFFORT.restRate + 0.01 ? 'hold' : 'rest';
			if (s.effort === 'hold') s.effHoldUntil = clock + s.effHoldS;
			return;
		}
		s.effFrom = s.rate;
		s.effTo = to;
		s.effK = 0;
		s.effN = Math.max(1, n);
		s.effort = to > s.rate ? 'up' : 'down';
		if (s.effort === 'up') stats.effortRuns++;
	}

	/** The rest rate at once (calm, a rest, leaving the room for the
	 *  inside: F-164, one steady rate inside the artery). */
	function resetEffort() {
		s.effort = 'rest';
		s.rate = EFFORT.restRate;
		s.period = BEAT_PERIOD;
		s.effHoldUntil = Infinity;
	}

	// ── Update 01: the room and its fades (I.4) ──
	function enterRoom(o) {
		const fade = o.fade > 0 ? o.fade : 0.4;
		// The Update 01 room (not route V): the cutaway always in view.
		if (rideRunning()) rideCut('left', 0, 0.05);
		bodyFlowOff(fade);
		s.u2 = false;
		s.level = -1;
		s.mdlShown = true;
		stopTool();
		stopLapse(true);
		stopTicker(null, 0.1);
		s.replay = 'idle';
		s.replayFallen = false;
		s.quietT0 = Infinity;
		s.returnSettleAt = Infinity;
		const wasFinished = s.finished;
		s.finished = false;
		s.room = true;
		s.space = 'room';
		s.bedLevelDb = 0;
		s.muffle = 0;
		s.timeMode = 'none';
		s.pulse = 0;
		s.bedPlace = 'head';
		if (wasFinished || !sessionMuted()) rampTo(g.stage.gain.gain, stageTarget(), 0.4);
		// The inside bed is out: the student is outside the stream (I.1).
		api.setBed({ flow: 0 }, Math.max(0.4, fade));
		if (o.modelFlow !== undefined && Number.isFinite(o.modelFlow))
			s.mdlFlow = Math.max(0, Math.min(1, o.modelFlow));
		s.lensOpen = false;
		s.mdlBlockUntil = -Infinity;
		s.mdlReturnUntil = -Infinity;
		const heartOn = o.heart === true || (o.heart !== false && s.heartStep !== 'OFF');
		if (heartOn && s.heartStep !== 'STAND') api.setHeart('STAND');
		else if (o.heart === false && s.heartStep !== 'OFF') api.setHeart('OFF');
		writeRoom(Math.max(0.4, fade));
		startAir(o.airIn > 0 ? o.airIn : ROOM_U01.airIn);
		writeModel(Math.max(MODEL_FLOW.minRamp, fade));
		return true;
	}

	function leaveRoom(fade) {
		if (!s.room) return false;
		s.room = false;
		s.lensOpen = false;
		stopAir(fade);
		bodyFlowOff(fade);
		writeModel(fade);
		writeRoom(fade);
		if (s.heartStep === 'STAND' || s.heartStep === 'BODY') {
			s.heartStep = 'ROOM';
			applyHeart(0.5);
		}
		// A climb ends as it would by itself: back over 12 beats.
		if (s.effort === 'up' || s.effort === 'hold') startEffort(EFFORT.restRate, EFFORT.downBeats);
		if (s.padKind === 'mdl' && padSounding()) cutPad();
		return true;
	}

	function cutPad() {
		if (!g.pad) return;
		rampTo(g.pad.gain.gain, 0, 0.3);
		s.padUntil = clock;
		s.padKind = null;
	}

	/** SND-ROOM-DOCK: into the docked capsule inside the world fade. */
	function dock(o) {
		const fade = o.fade > 0 ? o.fade : DOCK.fade;
		leaveRoom(fade);
		if (o.heart && o.heart in HEART_STATES) api.setHeart(o.heart);
		s.markId = 'SND-ROOM-DOCK';
		s.markAt = clock + fade;
		return true;
	}

	/** SND-ROOM-UNDOCK: back into the room inside the world fade. */
	function undock(o) {
		const fade = o.fade > 0 ? o.fade : DOCK.fade;
		enterRoom({ ...o, fade, airIn: ROOM_U01.airInUndock });
		s.markId = 'SND-ROOM-UNDOCK';
		s.markAt = clock + fade;
		return true;
	}

	/** SND-MDL-BLOCK: the flow to 0 over 3 s, the low-pass closing to
	 *  120 Hz while the level falls, the last second a fade to nothing. */
	function modelBlock(o) {
		if (!s.room) return false;
		const fall = o.seconds > 0 ? o.seconds : MODEL_FLOW.block;
		const f0 = mdlEffFlow();
		s.mdlBlockFrom = s.mdlFlow;
		s.mdlBlockUntil = clock + fall;
		s.mdlReturnUntil = -Infinity;
		s.mdlFlow = 0;
		if (s.tool !== 'model') {
			writeModel(fall);
			return true;
		}
		rampTo(g.tool.bp.frequency, MODEL_FLOW.blockLp * Math.sqrt(mdlSpeed()), fall);
		if (!canWrite) return true;
		const ng = g.tool.noiseGain.gain;
		const t = now();
		const last = Math.min(MODEL_FLOW.lastFade, fall * 0.5);
		const body = fall - last;
		holdParam(ng, t);
		for (let k = 1; k <= 3; k++) {
			const tk = (body * k) / 3;
			ng.linearRampToValueAtTime(mdlGain(f0 * (1 - tk / fall)), t + tk);
		}
		ng.linearRampToValueAtTime(0, t + fall);
		noteEnd(ng, t + fall, 0);
		events += 6;
		return true;
	}

	/** SND-MDL-RETURN: the flow back over 3 s; the warm pad once per lesson
	 *  (not if SND-S4-RETURN's pad has played; `pad: false` never). */
	function modelReturn(o) {
		if (!s.room) return false;
		const rise = o.seconds > 0 ? o.seconds : MODEL_FLOW.rise;
		s.mdlBlockUntil = -Infinity;
		s.mdlReturnUntil = clock + rise;
		s.mdlFlow = o.flow >= 0 ? Math.min(1, o.flow) : 1;
		writeModel(rise);
		if (o.pad !== false && g.pad && !padSounding()) {
			if (s.warmDone) stats.padSkippedOnce++;
			else startPad('mdl', MDL_PAD, MDL_PAD_AMP);
		}
		return true;
	}

	/** The lens opens / moves / closes: the flow dips in 60 ms, its place
	 *  changes at the bottom of the dip (engine), and it rises in 0.4 s with
	 *  the new spot's values. Positions are written once per move. */
	function lensChange(open, flow, speed) {
		const M = MODEL_FLOW;
		const sounding = s.tool === 'model' && mdlEffFlow() > 0.001;
		s.lensOpen = open;
		if (open) {
			if (flow !== undefined && Number.isFinite(flow)) s.lensFlow = Math.max(0, Math.min(1, flow));
			if (speed !== undefined && Number.isFinite(speed)) s.lensSpeed = speed;
		} else {
			s.lensFlow = 1;
			s.lensSpeed = 1;
		}
		s.lensMoveAt = clock + M.lensMove;
		if (!sounding || !canWrite) {
			writeModel(M.lensRise, sounding ? M.lensMove + 0.01 : 0);
			return;
		}
		const ng = g.tool.noiseGain.gain;
		const t = now();
		holdParam(ng, t);
		ng.linearRampToValueAtTime(0, t + M.lensDip);
		events += 2;
		const f = mdlEffFlow();
		const tr = t + M.lensMove + 0.01;
		holdParam(g.tool.bp.frequency, tr);
		g.tool.bp.frequency.linearRampToValueAtTime(mdlCutoff(f), tr + M.lensRise);
		noteEnd(g.tool.bp.frequency, tr + M.lensRise, mdlCutoff(f));
		ng.setValueAtTime(0, tr);
		ng.linearRampToValueAtTime(mdlGain(f), tr + M.lensRise);
		noteEnd(ng, tr + M.lensRise, mdlGain(f));
		events += 4;
	}

	function writeBuses(dur) {
		rampTo(
			g.buses.bed.gain,
			s.readingDuck ? dbToGain(DUCK.readingDb) : 1,
			dur,
		);
		if (s.tool === 'bed') rampTo(g.tool.noiseGain.gain, modelBedGain(), dur);
		else if (s.tool === 'model') rampTo(g.tool.noiseGain.gain, mdlGain(mdlEffFlow()), dur);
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
		if (s.air && g.far) {
			rampTo(g.far.bp.frequency, ROOM_U01.airHz, 0.05);
			rampTo(g.far.bp.Q, ROOM_U01.airQ, 0.05);
		}
		writeFarSteady(d);
		writeModel(d);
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
			// The body's flow fades in again over three beats (V.5).
			s.bodyK = 0;
			syncBeatClock();
			writeFarSteady(0.3);
			s.realSince = Infinity;
			return prev !== next;
		}
		// From silence the heartbeat takes its place at once (no beat sounds).
		if (prev === 'OFF') s.placeNow = placeWanted();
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
					lvl.linearRampToValueAtTime(target, ctxAt(s.nextBeat + s.period));
					noteEnd(lvl, ctxAt(s.nextBeat + s.period), target);
				} else {
					lvl.linearRampToValueAtTime(0, now() + 0.05);
					lvl.linearRampToValueAtTime(target, ctxAt(s.nextBeat + 2 * s.period));
					noteEnd(lvl, ctxAt(s.nextBeat + 2 * s.period), target);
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
				g.heart.chest.frequency.setValueAtTime(st.chestFrom, now() + HOLD_NUDGE);
				g.heart.chest.frequency.linearRampToValueAtTime(
					st.chest,
					now() + st.chestRamp,
				);
				noteEnd(g.heart.chest.frequency, now() + st.chestRamp, st.chest);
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
			// The beat stops (calm, a rest, PAUSED): a climb ends; the beat
			// comes back at the rest rate (I.8).
			resetEffort();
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

	/** Writes the ~25 parameter events of one beat at clock time tb, its
	 *  second sound `dub` s after the first (per beat: SND-HRT-EFFORT). */
	function writeBeat(tb, dub) {
		const before = events;
		const t = ctxAt(tb);
		const h = g.heart;
		const R = BEAT_RECIPE;
		const parts = [R.lub, R.dub];
		for (let i = 0; i < 2; i++) {
			const p = parts[i];
			const ts = i === 0 ? t : t + dub;
			const amp = i === 0 ? LUB_AMP : DUB_AMP;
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
			const fs = t + FAR_SWELL_START + (dub - DUB_OFFSET);
			fg.setValueAtTime(floor, fs);
			fg.linearRampToValueAtTime(peak, fs + FAR_SWELL_ATTACK);
			fg.setTargetAtTime(floor, fs + FAR_SWELL_ATTACK, FAR_SWELL_TAU);
			noteEnd(fg, Infinity, floor);
			events += 3;
		}
		// Route V, SND-BODY-FLOW (V.2): one swell per beat, starting shortly
		// after the first sound, back near the floor about 100 ms after the
		// second; the floor never falls to silence. The swell starts from
		// the floor the last one settled to, so the three-beat fade-in has
		// no step.
		if (bodyFlowOn()) {
			// T-009: a whoosh on the REAL-speed beat clock (the same beat as
			// the heartbeat, never the ride's slowed time): gain and band
			// rise together, then ebb; target ramps only, so each swell
			// starts from wherever the last one had got to (no step).
			const B = pulseP();
			const fg = g.far.gain.gain;
			const ff = g.far.bp.frequency;
			const k1 = bodyFade(s.bodyK + 1);
			const fs = t + B.start + B.dub * dub;
			const up = B.attack / 3;
			fg.setTargetAtTime(bodyLevel(B.peakDb) * k1, fs, up);
			fg.setTargetAtTime(bodyLevel(B.floorDb) * k1, fs + B.attack, B.tau);
			ff.setTargetAtTime(B.hzPeak, fs, up);
			ff.setTargetAtTime(B.hz, fs + B.attack, B.tau);
			noteEnd(fg, Infinity, 0);
			noteEnd(ff, Infinity, 0);
			events += 4;
			s.bodyK++;
			stats.bodySwells++;
		}
		stats.beatsWritten++;
		stats.eventsLastBeat = events - before;
	}

	function pushRing(tb, index, period, dub) {
		const i = (ringHead + ringLen) % RING;
		ringTime[i] = tb;
		ringIndex[i] = index;
		ringPeriod[i] = period;
		ringDub[i] = dub;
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
		// T-011: a cue written ahead, on the beat clock (SND-HAND-BEAT).
		if (trig.at > 0) start = Math.max(start, ctxAt(trig.at));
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
	 * on itself, or not allowed in the current state. `at` (T-011): the
	 * clock time its first hit sounds at, inside the look-ahead (a beat of
	 * the ring: the cue is then sample-locked to that beat); default now.
	 */
	function trigger(id, variant, pan, count, amp, pans, nPans, duration, at) {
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
			(cue.bus === 'world' ||
				cue.noCalm ||
				id === 'SND-UI-HINT1' ||
				id === 'SND-UI-HINT2')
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
		tr.at = at > 0 ? at : 0;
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
		// Update 01 (SOUND_LIST part I).
		if (id === 'SND-MDL-BLOCK') return modelBlock({ seconds: duration });
		if (id === 'SND-MDL-RETURN') return modelReturn({ seconds: duration });
		if (id === 'SND-ROOM-DOCK') return dock({});
		if (id === 'SND-ROOM-UNDOCK') return undock({});
		if (id === 'SND-HRT-EFFORT') return api.setStairs(variant !== 'off', duration);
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
		if (s.tool !== 'off' && s.tool !== 'bed' && s.tool !== 'model') stopTool();
		// The model room: the cutaway's flow is off during a run (its blood
		// is hidden and frozen) and the chain carries the wash (I.1).
		const d0 = releaseModelChain();
		if (s.tool === 'off') {
			s.tool = 'lapse';
			setToolFilter('bandpass', LAPSE.washHz, LAPSE.washQ, d0);
			rampTo(g.tool.gain1.gain, 0, 0.05);
			rampTo(g.tool.gain2.gain, 0, 0.05);
			if (canWrite) {
				const amp = toolNoiseAmp(P.washDb + CAL.washDb, LAPSE.washHz, LAPSE.washQ);
				const ng = g.tool.noiseGain.gain;
				const t0 = now() + d0;
				holdParam(ng, t0);
				ng.linearRampToValueAtTime(amp, t0 + LAPSE.fadeIn);
				ng.setValueAtTime(amp, now() + dur - LAPSE.fadeOut);
				ng.linearRampToValueAtTime(0, now() + dur);
				noteEnd(ng, now() + dur, 0);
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
			// The cutaway's flow comes back once the wash has gone.
			if (s.room) writeModel(1.0, early ? 0.16 : 0);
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
		noteEnd(bg, t + fall, 0);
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
		// On the cutaway in the room: the model's flow is 0 while a tool runs.
		const d0 = releaseModelChain();
		const t = g.tool;
		s.tool = kind;
		if (kind === 'wire') {
			const W = TOOL.wire;
			setToolFilter('bandpass', W.hz, W.q, d0);
			rampTo(t.noiseGain.gain, toolNoiseAmp(W.db + CAL.wireDb, W.hz, W.q), W.attack, now() + d0);
			rampTo(t.gain1.gain, 0, 0.05);
			rampTo(t.gain2.gain, 0, 0.05);
			return true;
		}
		const P = TOOL.press;
		const off = kind === 'stent' ? TOOL.stentDb - P.bandSumDb : 0;
		setToolFilter('bandpass', P.noiseHz, P.noiseQ, d0);
		rampTo(
			t.noiseGain.gain,
			toolNoiseAmp(P.noiseDb + off, P.noiseHz, P.noiseQ),
			P.attack,
			now() + d0,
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
		const off = s.tool === 'stent' ? TOOL.stentDb - P.bandSumDb : 0;
		rampTo(t.osc1.frequency, f, dur);
		rampTo(t.osc2.frequency, f * 1.5, dur);
		rampTo(t.gain1.gain, toolSineAmp((s.toolInBand ? P.bandDb : P.db) + off), dur);
		rampTo(t.gain2.gain, s.toolInBand ? toolSineAmp(P.fifthDb + off) : 0, dur);
	}

	/** Released: the wire stops within 80 ms; the balloon's pitch falls
	 *  back with the needle in 0.3 s. T-009: also every use of the chain
	 *  taken by `claim` (route V, src/audio/u02-sound.js), so calm states,
	 *  levels and scenes end those too; `rel` (s): a release of that length
	 *  that keeps the pitch (the hold lever: what was reached stays). */
	function stopTool(rel) {
		const kind = s.tool;
		if (kind === 'off' || kind === 'bed' || kind === 'model' || kind === 'lapse') return false;
		const t = g.tool;
		const r = rel > 0 ? rel : kind === 'wire' ? TOOL.wire.release : TOOL.press.release;
		stopTicker('SND-S4-STENT', 0.05);
		if (!(rel > 0) && (kind === 'inflate' || kind === 'stent')) {
			rampTo(t.osc1.frequency, TOOL.press.lo, r);
			rampTo(t.osc2.frequency, TOOL.press.lo * 1.5, r);
		}
		if (kind !== 'wire') {
			rampTo(t.gain1.gain, 0, r);
			rampTo(t.gain2.gain, 0, r);
		}
		rampTo(t.noiseGain.gain, 0, r);
		s.tool = 'off';
		s.toolInBand = false;
		if (s.room) writeModel(1.0, r + 0.01);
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
		noteEnd(gn, t + L.attack + L.hold + L.release, 0);
		events += 6;
		s.padUntil = clock + L.attack + L.hold + L.release;
		s.padKind = 'log';
		if (s.air) {
			s.airYield = true;
			writeAir(0.5);
		}
		return true;
	}

	/** B.10: the room tone from its level to silence over FINISH.roomFade
	 *  s from t, even in dB (exponential to roomFloorDb under it), then a
	 *  linear roomTail s to 0. */
	function roomToSilence(t) {
		const F = FINISH;
		const rg = g.room.gain.gain;
		const v = (REF * dbToGain(roomDb())) / ROOM_RMS;
		if (!canWrite || !(v > 1e-6)) {
			rampTo(rg, 0, F.roomFade, t);
			return;
		}
		const tf = t + F.roomFade - F.roomTail;
		// holdParam pins the level the tone holds at t (its steady level:
		// writeRoom is inert once finished); the ramp starts there.
		events += holdParam(rg, t) + 2;
		rg.exponentialRampToValueAtTime(v * dbToGain(F.roomFloorDb), tf);
		rg.linearRampToValueAtTime(0, t + F.roomFade);
		noteEnd(rg, t + F.roomFade, 0);
	}

	function finish() {
		trigger('SND-UI-DONE', null, 0, 1, 1);
		if (s.finished) return true;
		if (rideRunning()) rideCut('left', 0, 0.05);
		bodyFlowOff(FINISH.fade);
		stopTool();
		stopLapse(true);
		stopTicker(null, 0.3);
		s.finished = true;
		stopAir(FINISH.fade);
		rampTo(g.stage.gain.gain, 0, FINISH.fade);
		s.heartStep = 'OFF';
		applyHeart(0, FINISH.fade);
		if (s.sessionStarted) roomToSilence(now() + FINISH.fade);
		return true;
	}

	/** A calm state (not "blurred") cuts every running authored sound:
	 *  the lesson plays it again from its start after the 1.0 s still
	 *  first frame (UI-22). A hold ends as a release (UI-67). */
	function cutForCalm() {
		// Update 01 (I.8): a climb ends as a release (UI-67); the cutaway's
		// block or return and the model pad are cut and play again from
		// their start when the lesson replays them after the still frame.
		if (s.effort !== 'rest') resetEffort();
		if (s.padKind === 'mdl' && padSounding()) cutPad();
		if (clock < s.mdlBlockUntil) {
			s.mdlFlow = s.mdlBlockFrom;
			s.mdlBlockUntil = -Infinity;
			writeModel(0.3);
		} else if (clock < s.mdlReturnUntil) {
			s.mdlFlow = 0;
			s.mdlReturnUntil = -Infinity;
			writeModel(0.3);
		}
		s.markAt = Infinity;
		s.markId = null;
		// Update 02 (V.5): a ride stops with the picture under the closing
		// glass; the bed goes back to its waiting state (ride 0) while the
		// stage is closed; no SND-RIDE-STOP. Only a new press starts it.
		rideCut('cancelled', DUCK.calmIn, RIDE.cancelRamp);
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
		// Inside the artery: out of the room, one steady rate (F-164).
		if (rideRunning()) rideCut('left', 0, 0.05);
		leaveRoom(0.4);
		bodyFlowOff(0.4);
		s.level = -1;
		if (s.effort !== 'rest') resetEffort();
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

		// 0. A filter-type change of the tool chain, now that it is quiet.
		if (s.toolTypePending && clock >= s.toolTypeAt) {
			if (canWrite) g.tool.bp.type = s.toolTypePending;
			s.toolTypePending = null;
		}
		// The climb's hold has run out: back over 12 beats (I.2).
		if (s.effort === 'hold' && clock >= s.effHoldUntil)
			startEffort(EFFORT.restRate, EFFORT.downBeats);

		// 1. The beat. Each beat takes its own period and second-sound
		// offset from the rate of SND-HRT-EFFORT (70 at rest), so a change
		// of rate loses or doubles no beat (QA-SND-7).
		while (s.nextBeat - clock < LOOKAHEAD) {
			const rate = effortPeek();
			const dub = dubForRate(rate);
			// The sound only while the heartbeat state is not OFF; the
			// monitor's beats run whenever the clock does.
			if (canWrite && s.heartEff !== 'OFF') {
				if (events + 30 > budget) {
					deferred = true;
					break;
				}
				writeBeat(s.nextBeat, dub);
			}
			effortCommit(rate);
			s.beatIndex++;
			pushRing(s.nextBeat, s.beatIndex, 60 / rate, dub);
			s.nextBeat += 60 / rate;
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
		// Update 01: the pad has finished (the once-per-lesson warm pad
		// counts as played only now, I.8); the window air returns over 2 s;
		// its slow drift; the arrival mark of a dock / undock fade.
		if (s.padKind && clock >= s.padUntil) {
			if (s.padKind === 'warm' || s.padKind === 'mdl') s.warmDone = true;
			s.padKind = null;
		}
		if (s.air) {
			if (s.airYield && !padSounding()) {
				s.airYield = false;
				writeAir(ROOM_U01.afterPad);
			} else if (clock >= s.airNext) {
				const span = ROOM_U01.driftMin + (ROOM_U01.driftMax - ROOM_U01.driftMin) * rand01();
				s.airDrift = dbToGain(ROOM_U01.driftDb * RANDOM[rnd++ & 63]);
				s.airNext = clock + span;
				if (!s.airYield) writeAir(span);
			}
		}
		if (clock >= s.markAt) {
			const id = s.markId;
			s.markAt = Infinity;
			s.markId = null;
			// A calm state entered during the fade: no arrival mark (I.8).
			if (id && !sessionMuted()) trigger(id, 'mark', 0, 1, 1);
		}
		if (clock >= s.farTypeAt) {
			s.farTypeAt = Infinity;
			if (canWrite) g.far.bp.type = 'bandpass';
		}
		// T-009: the noise players' slow speed drift (no exact 4 s loop).
		if (clock >= s.driftAt && canWrite) {
			s.driftAt = clock + DRIFT.every;
			for (let i = 0; i < 2; i++) {
				g.players[i].playbackRate.setTargetAtTime(DRIFT.rates[i] * (1 + DRIFT.depth * RANDOM[rnd++ & 63]), now(), DRIFT.tau);
				events++;
			}
		}
		// Update 02 (V.3): the pod is at rest at the end of the ease-out.
		if (clock >= s.rideStopAt) {
			s.rideStopAt = Infinity;
			s.rideEnd = 'done';
			stats.rideStops++;
			if (!sessionMuted()) trigger('SND-RIDE-STOP', null, 0, 1, 1);
		}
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
				noteEnd(gn, now() + 1.8, (REF * dbToGain(roomDb())) / ROOM_RMS);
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
				s.padKind = 'warm';
				stats.padPlays++;
				if (s.air) s.airYield = true;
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
					noteEnd(gn, s.padUntil + offset, 0);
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
				noteEnd(rg, now() + 2 * f, rv);
				events += 3;
				if (s.heartEff !== 'OFF') {
					const hl = g.heart.level.gain;
					const hv = heartLevel();
					holdParam(hl, now());
					hl.linearRampToValueAtTime(hv * dip, now() + f);
					hl.linearRampToValueAtTime(hv, now() + 2 * f);
					noteEnd(hl, now() + 2 * f, hv);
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
			else if (s.tool === 'model')
				rampTo(
					g.tool.noiseGain.gain,
					mdlGain(mdlEffFlow()),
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
		/**
		 * T-009 hook of the route-V sounds (src/audio/u02-sound.js, in the
		 * boot-u02 chunk): the tool chain for `kind`. Whatever held it is
		 * released (the model's flow fades in 0.1 s), the filter is set
		 * (`type`, `hz`, `q`) once quiet, both sines are silenced; stopTool
		 * then ends `kind` like a tool. Returns the delay (s) before the
		 * chain is free, or -1 when muted.
		 */
		claim(kind, type, hz, q) {
			if (sessionMuted()) return -1;
			if (s.tool === 'lapse') stopLapse(true);
			let d = stopTool(0.1) ? 0.12 : 0;
			d = Math.max(d, releaseModelChain());
			s.tool = kind;
			setToolFilter(type, hz, q, d);
			rampTo(g.tool.gain1.gain, 0, 0.05);
			rampTo(g.tool.gain2.gain, 0, 0.05);
			return d;
		},
		/** Linear segments on `param` from `delay` s on: value vs[i] at
		 *  ts[i] s after that, n points (one write, n + 1 or 2 events,
		 *  counted in the frame's budget). */
		curve(param, delay, ts, vs, n) {
			if (!canWrite) return;
			const t = now() + delay;
			events += holdParam(param, t) + n;
			for (let i = 0; i < n; i++) param.linearRampToValueAtTime(vs[i], t + ts[i]);
			noteEnd(param, t + ts[n - 1], vs[n - 1]);
		},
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

		// ── Update 01 (SOUND_LIST part I) ──────────────────────────
		/** The model room (I.4): room colour, window air, the cutaway's
		 *  flow, the heartbeat at the selected stand. o: { heart, modelFlow,
		 *  fade, airIn }. */
		enterRoom(o) {
			return enterRoom(o || {});
		},
		dock(o) {
			return dock(o || {});
		},
		undock(o) {
			return undock(o || {});
		},
		/** Update 02: the compensation of the body's heart, stored without a
		 *  write (the next heart write uses it; engine.presetBodyComp). */
		presetStandComp(c) {
			s.standComp = Number.isFinite(c) && c > 0 ? c : 1;
		},
		/** 'healthy' | 'patient' | null (= the patient's heart). */
		setSelectedHeart(which) {
			s.standSel = which === 'healthy' ? 'healthy' : 'patient';
			return true;
		},
		updatePlace,
		/** The stand's distance compensation (engine, at a switch). */
		setStandComp(c, force) {
			const v = Number.isFinite(c) && c > 0 ? c : 1;
			if (!force && Math.abs(v - s.standComp) < 1e-4) return;
			s.standComp = v;
			if (s.heartEff !== 'OFF') rampTo(g.heart.level.gain, heartLevel(), 0.02);
		},
		/**
		 * SND-HRT-EFFORT. on: up to 100 per minute over 8 beats, held for
		 * `holdS` s (default: until setStairs(false)), back over 12 beats.
		 * Model room only, and only while the beat clock runs.
		 */
		setStairs(on, holdS) {
			if (on) {
				if (!s.room || !clockRuns()) return false;
				s.effHoldS = holdS > 0 ? holdS : Infinity;
				if (s.effort === 'hold') {
					s.effHoldUntil = clock + s.effHoldS;
					return true;
				}
				if (s.effort === 'up') return true;
				startEffort(EFFORT.rate, EFFORT.upBeats);
				return true;
			}
			if (s.effort === 'up' || s.effort === 'hold') startEffort(EFFORT.restRate, EFFORT.downBeats);
			return true;
		},
		/** Model flow (I.3): `flow` whole model; `speed` the lens spot's
		 *  (used only while the lens is open, FN-U-S1). Ramp >= 0.4 s. */
		setModelFlow(p, ramp) {
			const dur = Math.max(MODEL_FLOW.minRamp, ramp || 0);
			if (p.flow !== undefined && Number.isFinite(p.flow)) s.mdlFlow = Math.max(0, Math.min(1, p.flow));
			if (p.speed !== undefined && Number.isFinite(p.speed)) s.lensSpeed = p.speed;
			if (p.lensFlow !== undefined && Number.isFinite(p.lensFlow))
				s.lensFlow = Math.max(0, Math.min(1, p.lensFlow));
			s.mdlBlockUntil = -Infinity;
			writeModel(dur);
			return true;
		},
		modelBlock(o) {
			return modelBlock(o || {});
		},
		modelReturn(o) {
			return modelReturn(o || {});
		},
		lensChange,
		padSounding,
		mdlEffFlow,
		mdlSpeed,

		// ── Update 02 (SOUND_LIST part V) ──────────────────────────
		/** Route V level 0..4 (see setLevel above). */
		setLevel(n, o) {
			return setLevel(n, o || {});
		},
		startRide,
		/** Ends a running ride without its stop cue ("Skip step": the bed
		 *  back to its waiting state with the fade). */
		stopRide(fade) {
			return rideCut('skipped', 0, fade > 0 ? fade : RIDE.skipFade);
		},
		rideStatus,
		rideRunning,
		bodyFlowOn,

		/**
		 * Takes over the lesson state and the beat ring of another core
		 * (the silent core that ran before the context existed). Call
		 * `resync()` afterwards.
		 */
		adopt(other) {
			Object.assign(s, other.state);
			// The silent core had no tool chain: rebuild the bed's place (and
			// the cutaway's flow, Update 01).
			if (s.tool === 'bed' || s.tool === 'model') s.tool = 'off';
			ringTime.set(other.ringTime);
			ringIndex.set(other.ringIndex);
			ringPeriod.set(other.ringPeriod);
			ringDub.set(other.ringDub);
			ringHead = other.ringHead();
			ringLen = other.ringLen();
		},

		// ── Reading for the monitor and the engine ──────────────────
		heartEffective: () => s.heartEff,
		isLive: clockRuns,
		placeBlend,
		ringTime,
		ringIndex,
		ringPeriod,
		ringDub,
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
