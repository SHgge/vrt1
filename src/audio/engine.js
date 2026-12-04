/**
 * @file Web Audio engine of the lesson, Scenes 0-5 (owner: sound-designer).
 *
 * Implements docs/audio/SOUND_LIST.md parts B (cues of Scenes 0-1 and the
 * global interface), C (buses, ducking, calm states, volume, limiter) and
 * D (graph built once, beat clock, scheduling, life cycle, cut order).
 * Everything is synthesised in code: no audio file exists.
 *
 * Life cycle (D.5):
 *   page load     nothing touches Web Audio (`prepareAudio()` may fill the
 *                 noise table early; otherwise the unlock does it)
 *   gesture       `unlockAudio()` creates the context, resumes it and builds
 *                 the whole graph (88 nodes at cut 0), in the same turn as
 *                 the click; `installAudioUnlock()` hooks it to the first
 *                 click / key / touch of the page. Nothing here creates a
 *                 context as a side effect of playing a sound.
 *   session       `startAudioSession()`: room tone and SND-SYS-START
 *   every frame   `updateAudio()`: the beat, ramps, queued cues (<= 64
 *                 parameter events), listener and panner positions,
 *                 monitor beat events
 *   session state `bindSessionState(source)`: the ONE state of src/core
 *                 (UI-96); until it exists the engine runs on a stub.
 *
 * The beat clock is owned here (D.3, SQ-11). Before the context exists,
 * while the sound is "off" and if Web Audio is missing, the clock runs on
 * the frame time, so the monitor beats on with no sound (B.2: "monitor
 * only" and volume "off" keep the monitor LIVE).
 */
import {
	BEAT_PERIOD,
	DUB_OFFSET,
	EVENT_BUDGET,
	FAR_SWELL_ATTACK,
	FAR_SWELL_START,
	FAR_SWELL_TAU,
	gainToDb,
} from './mix.js';
import {
	createSessionStub,
	liveOf,
	normalizeSession,
	readSource,
	restOf,
	subscribeSource,
} from './session.js';
import { CUE_IDS } from './cues.js';
import { buildGraph } from './graph.js';
import { createAudioCore } from './core.js';
import { prepareNoise } from './noise.js';

export { BEAT_PERIOD, CUE_IDS, DUB_OFFSET };

// ── Configuration (a boot choice: D.6 "never at run time") ──────────
const config = { cut: 0, hrtf: false };

// ── Context, graph, core ───────────────────────────────────────────
let ctx = null;
let graph = null;
let unlockFailed = false;
let audioGraphMs = null;
let unlockedAtMs = null;
let sessionStartedAtMs = null;

/** A graph without audio: the core runs on it before the gesture. */
function createSilentGraph() {
	const param = { value: 0 };
	const node = { gain: param, frequency: param, Q: param };
	return {
		ctx: null,
		cut: 0,
		counts: { nodes: 0, panner: 0, stereo: 0, total: 0 },
		master: { appVolume: node, trim: node, hp: node, limiter: null },
		stage: { gain: node, lp: node },
		buses: { bed: node, heart: node, world: node, ui: node, voice: node },
		room: { gain: node, lp: node },
		bed: { lp: node, hp: node, gain: node, mods: [] },
		far: null,
		pad: null,
		heart: { level: node, chest: node },
		tool: {
			bp: { type: 'bandpass', frequency: param, Q: param },
			noiseGain: node,
			osc1: node,
			gain1: node,
			osc2: node,
			gain2: node,
			out: node,
			place: null,
		},
		pools: { world: [], ui: [] },
		waves: {},
	};
}
let core = createAudioCore(createSilentGraph());

// ── The one clock (D.3) ────────────────────────────────────────────
let clock = 0;
let offset = 0;
let lastNowMs = -1;
let wasRunning = false;
let lastCtxTime = -1;
let lastCtxPerfMs = 0;
let latency = 0;
let lastSlowReadMs = -Infinity;
let lastPumpMs = -Infinity;
let suspendTimer = 0;

function isRunning() {
	return !!(ctx && graph && ctx.state === 'running');
}

function advanceClock(nowMs) {
	const running = isRunning();
	const dt =
		lastNowMs < 0 ? 0 : Math.min(0.1, Math.max(0, (nowMs - lastNowMs) / 1000));
	lastNowMs = nowMs;
	if (running) {
		const ct = ctx.currentTime;
		if (ct !== lastCtxTime) {
			lastCtxTime = ct;
			lastCtxPerfMs = nowMs;
		}
		// Extrapolated between the render-quantum steps of currentTime,
		// never more than one quantum ahead, never backwards (E.7 cond. 5).
		const quantum = 128 / ctx.sampleRate;
		const ext = lastCtxTime + Math.min((nowMs - lastCtxPerfMs) / 1000, quantum);
		if (!wasRunning) {
			offset = ext - clock;
			wasRunning = true;
			core.setClock(clock, offset, true);
			core.resync();
		}
		const c = ext - offset;
		if (c > clock) clock = c;
		core.setClock(clock, offset, true);
		return;
	}
	wasRunning = false;
	clock += dt;
	const pending = isWritable();
	// While a resume is pending, audio time stands at currentTime.
	if (pending) offset = ctx.currentTime - clock;
	core.setClock(clock, offset, pending);
}

/** A resume() is on its way: events may be written onto the suspended
 *  context (they sound once it runs), so the first press is not lost. */
let resumePending = false;

function requestResume() {
	if (!ctx || ctx.state !== 'suspended') return;
	resumePending = true;
	ctx
		.resume()
		.catch(() => {})
		.then(() => {
			resumePending = false;
		});
}

/** Events can be written now (running, or a resume is pending). */
function isWritable() {
	return (
		isRunning() || !!(graph && resumePending && ctx.state === 'suspended')
	);
}

/** Brings the clock to now before a state change made outside a frame. */
function touch() {
	advanceClock(performance.now());
}

// ── Listener and the monitor anchor (D.4) ──────────────────────────
let listenerObject = null;
let monitorAnchor = null;
/** Fallback place of the monitor (zone M, right of centre). */
const MONITOR_FALLBACK = { x: 0.45, y: 1.22, z: -1.0 };

/** The camera (its matrixWorld follows the head in XR). */
export function setListener(object3D) {
	listenerObject = object3D || null;
}

/** `Cockpit_Monitor` (or its stand-in): where the heartbeat sounds. */
export function setMonitorAnchor(object3D) {
	monitorAnchor = object3D || null;
}

function writePlaces() {
	if (!graph || !listenerObject || !isRunning()) return;
	const heartOn = core.heartEffective() !== 'OFF';
	const tool = core.state.tool;
	if (!heartOn && tool === 'off') return;
	const e = listenerObject.matrixWorld.elements;
	if (tool !== 'off') writeToolPlace(e, tool === 'bed' ? bedAnchor : toolAnchor);
	if (!heartOn) return;
	const hx = e[12];
	const hy = e[13];
	const hz = e[14];
	let mx = MONITOR_FALLBACK.x;
	let my = MONITOR_FALLBACK.y;
	let mz = MONITOR_FALLBACK.z;
	if (monitorAnchor) {
		const m = monitorAnchor.matrixWorld.elements;
		mx = m[12];
		my = m[13];
		mz = m[14];
	}
	// Blend towards the head for REAL (HL), 5 cm in front of the eyes.
	const b = core.placeBlend();
	const fx = hx - e[8] * 0.05;
	const fy = hy - e[9] * 0.05;
	const fz = hz - e[10] * 0.05;
	const sx = mx + (fx - mx) * b;
	const sy = my + (fy - my) * b;
	const sz = mz + (fz - mz) * b;
	const place = graph.heart.place;
	if (place.kind === '3d') {
		const l = ctx.listener;
		if (l.positionX) {
			l.positionX.value = hx;
			l.positionY.value = hy;
			l.positionZ.value = hz;
			l.forwardX.value = -e[8];
			l.forwardY.value = -e[9];
			l.forwardZ.value = -e[10];
			l.upX.value = e[4];
			l.upY.value = e[5];
			l.upZ.value = e[6];
			place.node.positionX.value = sx;
			place.node.positionY.value = sy;
			place.node.positionZ.value = sz;
		}
	} else {
		place.node.pan.value = panTowards(e, sx, sy, sz);
	}
}

/** The tool chain's place: the lapse dial, the tool's screen or model,
 *  the model in Scene 4 for the bed (D.2). */
let toolAnchor = null;
let bedAnchor = null;
const TOOL_FALLBACK = { x: 0, y: 1.05, z: -1.1 };

/** Where SND-LAPSE's wash and the Scene 4 tool loops sound (an Object3D:
 *  the dial pressed, `UI_Angio_Screen`, `Artery_Model_S4`). playCue's
 *  `object` option of a loop sets it too. */
export function setToolAnchor(object3D) {
	toolAnchor = object3D || null;
}

/** Where the bed sounds in Scene 4 (`Artery_Model_S4`, B.1). */
export function setBedAnchor(object3D) {
	bedAnchor = object3D || null;
}

function writeToolPlace(e, anchor) {
	let x = TOOL_FALLBACK.x;
	let y = TOOL_FALLBACK.y;
	let z = TOOL_FALLBACK.z;
	if (anchor) {
		const m = anchor.matrixWorld.elements;
		x = m[12];
		y = m[13];
		z = m[14];
	}
	const place = graph.tool.place;
	if (place.kind === '3d') {
		const l = ctx.listener;
		if (l.positionX) {
			l.positionX.value = e[12];
			l.positionY.value = e[13];
			l.positionZ.value = e[14];
			l.forwardX.value = -e[8];
			l.forwardY.value = -e[9];
			l.forwardZ.value = -e[10];
			l.upX.value = e[4];
			l.upY.value = e[5];
			l.upZ.value = e[6];
			place.node.positionX.value = x;
			place.node.positionY.value = y;
			place.node.positionZ.value = z;
		}
	} else place.node.pan.value = panTowards(e, x, y, z);
}

/** Left-right pan of a world point seen from the head (-1..1). */
function panTowards(e, x, y, z) {
	const dx = x - e[12];
	const dy = y - e[13];
	const dz = z - e[14];
	const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
	if (d < 0.08) return 0;
	const r = (dx * e[0] + dy * e[1] + dz * e[2]) / d;
	return Math.max(-1, Math.min(1, r));
}

// ── Monitor: beat events, LIVE flag, reading (D.3, UI-44) ──────────
/** LIVE (true) or PAUSED (false). UI_RULES J.10 ruling 8: the session
 *  state OWNS `monitorLive`; this export MIRRORS it (same value, so the
 *  monitor can read either), and the beat clock and beat events run
 *  exactly while it is true. Only with a source that publishes no flag
 *  (the stub) does it fall back to "the heartbeat state is not OFF".
 *  Never depends on volume, mute or "monitor only". The engine's own time
 *  modes and heartbeat states decide the SOUND only. */
export let monitorLive = false;
const liveListeners = [];
const beatListeners = [];
let lastLubIndex = -1;
let lastDubIndex = -1;

function afterChange() {
	const live = core.isLive();
	if (live === monitorLive) return;
	monitorLive = live;
	if (live) {
		// No beat is "owed": only beats from now on are announced.
		lastLubIndex = core.state.beatIndex;
		lastDubIndex = core.state.beatIndex;
	}
	for (let i = 0; i < liveListeners.length; i++) liveListeners[i](live);
}

/** fn(live: boolean) on every LIVE / PAUSED change. Returns unsubscribe. */
export function subscribeMonitorLive(fn) {
	liveListeners.push(fn);
	return () => {
		const i = liveListeners.indexOf(fn);
		if (i >= 0) liveListeners.splice(i, 1);
	};
}

/**
 * fn(beatIndex, part) when a heart sound LEAVES THE SPEAKER (clock time
 * minus the output latency): part 0 = first sound, 1 = second (320 ms).
 * Called from `updateAudio`, inside the frame. Returns unsubscribe.
 */
export function subscribeBeat(fn) {
	beatListeners.push(fn);
	return () => {
		const i = beatListeners.indexOf(fn);
		if (i >= 0) beatListeners.splice(i, 1);
	};
}

function emitBeats() {
	if (!monitorLive || beatListeners.length === 0) return;
	const draw = clock - latency;
	const head = core.ringHead();
	const len = core.ringLen();
	for (let k = 0; k < len; k++) {
		const i = (head + k) % core.ringTime.length;
		const idx = core.ringIndex[i];
		const tb = core.ringTime[i];
		if (idx > lastLubIndex && tb <= draw) {
			lastLubIndex = idx;
			for (let j = 0; j < beatListeners.length; j++) beatListeners[j](idx, 0);
		}
		if (idx > lastDubIndex && tb + DUB_OFFSET <= draw) {
			lastDubIndex = idx;
			for (let j = 0; j < beatListeners.length; j++) beatListeners[j](idx, 1);
		}
	}
}

/** One drawn needle excursion per beat, two parts at 0 and 320 ms (B.2).
 *  @param {number} t seconds since the first sound @returns {number} 0..1 */
export function heartNeedle(t) {
	return bump(t, 0, 0.11, 1) + bump(t, DUB_OFFSET, 0.07, 0.7);
}

function bump(t, start, len, peak) {
	const x = t - start;
	if (x <= 0 || x >= len) return 0;
	return peak * Math.sin((Math.PI * x) / len);
}

/** Swell of the flow bar after each beat at real speed, 0..1 (B.1, B.2). */
export function flowSwell(t) {
	if (t < FAR_SWELL_START) return 0;
	const x = t - FAR_SWELL_START;
	if (x < FAR_SWELL_ATTACK) return x / FAR_SWELL_ATTACK;
	return Math.exp(-(x - FAR_SWELL_ATTACK) / FAR_SWELL_TAU);
}

const reading = {
	live: false,
	beatIndex: -1,
	sinceBeat: 0,
	phase: 0,
	period: BEAT_PERIOD,
	needle: 0,
	flow: 0,
	swell: 0,
	latency: 0,
};

/**
 * What the patient monitor draws this frame (no allocation: fills `out`,
 * or one shared object). PAUSED freezes every reading where it was
 * (UI-44: never a flat line, never a bar at a zero the story did not
 * put there).
 */
export function getMonitorReading(out = reading) {
	out.live = monitorLive;
	out.period = BEAT_PERIOD;
	out.latency = latency;
	if (!monitorLive) return out;
	const draw = clock - latency;
	let best = -1;
	let bestT = 0;
	const head = core.ringHead();
	const len = core.ringLen();
	for (let k = 0; k < len; k++) {
		const i = (head + k) % core.ringTime.length;
		if (core.ringTime[i] <= draw && core.ringIndex[i] > best) {
			best = core.ringIndex[i];
			bestT = core.ringTime[i];
		}
	}
	out.flow = core.flowValue();
	if (best < 0) {
		out.needle = 0;
		out.swell = 0;
		return out;
	}
	const since = draw - bestT;
	out.beatIndex = best;
	out.sinceBeat = since;
	out.phase = Math.min(1, since / BEAT_PERIOD);
	out.needle = heartNeedle(since);
	out.swell = core.pulseDepth() * flowSwell(since);
	return out;
}

// ── Session state (UI-96; adapter in src/audio/session.js) ─────────
const sessionStub = createSessionStub('running');
let sessionSource = null;
let sessionUnsub = null;
let sessionKind = 'running';

/** The stand-in session state, until src/core/session-state.js exists. */
export function getSessionStub() {
	return sessionStub;
}

/**
 * Reads the one session state of src/core. `source`: `subscribe(fn)`
 * plus `get()` / `getState()` / `state` (src/audio/session.js).
 */
export function bindSessionState(source) {
	if (sessionUnsub) sessionUnsub();
	sessionSource = source || sessionStub;
	sessionUnsub = subscribeSource(sessionSource, onSession);
	onSession();
}

function onSession(value) {
	let raw = readSource(sessionSource);
	if (raw === undefined) raw = value;
	let kind = normalizeSession(raw);
	// "Welcome back" stays itself until it is left, whatever the cause
	// of a later publish inside it.
	if (sessionKind === 'welcome' && kind === 'calm') kind = 'welcome';
	const rest = restOf(raw);
	const live = liveOf(raw);
	if (
		kind === sessionKind &&
		rest === core.state.rest &&
		live === core.state.liveExt
	)
		return;
	const prev = sessionKind;
	sessionKind = kind;
	touch();
	core.setLiveExt(live);
	if (rest !== core.state.rest) core.setRest(rest);
	core.setSession(kind);
	afterChange();
	pumpIfIdle();
	const hidden = kind === 'hidden' || kind === 'ended';
	if (hidden) scheduleSuspend(120);
	else if (prev === 'hidden' || prev === 'ended') tryResume();
}

bindSessionState(sessionStub);

// ── Suspend / resume (C.8 "off", D.5 hidden) ───────────────────────
function wantsSilence() {
	return sessionKind === 'hidden' || sessionKind === 'ended' || core.isSilent();
}

function scheduleSuspend(ms) {
	if (!ctx) return;
	clearTimeout(suspendTimer);
	// Lifecycle only (after the 80-100 ms fade); no sound timing on a timer.
	suspendTimer = setTimeout(() => {
		if (ctx && wantsSilence() && ctx.state === 'running')
			ctx.suspend().catch(() => {});
	}, ms);
}

function tryResume() {
	if (!ctx || wantsSilence()) return;
	clearTimeout(suspendTimer);
	requestResume();
}

// ── Unlock (D.5) ───────────────────────────────────────────────────
/**
 * Sets the build options. Only before the unlock: the cut steps of
 * SOUND_LIST D.6 are boot choices. Returns false once the graph exists.
 * @param {{ cut?: number, hrtf?: boolean }} options
 */
export function configureAudio(options = {}) {
	if (graph) return false;
	if (Number.isFinite(options.cut))
		config.cut = Math.max(0, Math.min(6, Math.floor(options.cut)));
	if (options.hrtf !== undefined) config.hrtf = !!options.hrtf;
	return true;
}

/** Fills the noise table early (page load; a few ms). Optional. */
export function prepareAudio() {
	prepareNoise();
}

/**
 * Creates the context and builds the graph. Call it ONLY from a user
 * gesture handler (the VR-button click; D.5). Idempotent.
 * @returns {boolean} the engine has a graph
 */
export function unlockAudio() {
	if (graph) {
		tryResume();
		return true;
	}
	if (unlockFailed) return false;
	const Ctor = window.AudioContext || window.webkitAudioContext;
	if (!Ctor) {
		unlockFailed = true;
		return false;
	}
	try {
		ctx = new Ctor({ latencyHint: 'interactive' });
	} catch {
		ctx = null;
		unlockFailed = true;
		return false;
	}
	if (!wantsSilence()) requestResume();
	const t0 = performance.now();
	try {
		graph = buildGraph(ctx, config);
	} catch (err) {
		console.error('[PAGE_ERROR] audio graph build failed:', err);
		graph = null;
		unlockFailed = true;
		ctx.close().catch(() => {});
		ctx = null;
		return false;
	}
	const real = createAudioCore(graph);
	real.adopt(core);
	core = real;
	audioGraphMs = performance.now() - t0;
	unlockedAtMs = t0;
	wasRunning = false;
	// Running already: touch() anchors the clock and resyncs once. A resume
	// still pending: write the steady state onto the suspended context.
	touch();
	if (!isRunning() && isWritable()) core.resync();
	if (wantsSilence()) scheduleSuspend(150);
	return true;
}

/**
 * Unlocks on the first click, key or touch of the page (bubble phase, so
 * a VR button's own handler - the session request - runs first, D.5).
 * Returns a function that removes the listeners.
 */
export function installAudioUnlock(target = document) {
	const events = ['click', 'pointerup', 'touchend', 'keydown'];
	const handler = () => {
		if (unlockAudio()) remove();
	};
	function remove() {
		for (const ev of events) target.removeEventListener(ev, handler);
	}
	for (const ev of events) target.addEventListener(ev, handler);
	return remove;
}

export function isAudioUnlocked() {
	return !!graph;
}

/** Room tone fades in after 0.3 s, SND-SYS-START plays (B.11). Call when
 *  the session starts (sessionstart, or the desktop route's first click). */
export function startAudioSession() {
	touch();
	if (sessionStartedAtMs === null) sessionStartedAtMs = performance.now();
	core.startSession();
	pumpIfIdle();
}

// ── Lesson-facing state (B.2, B.3, B.4) ────────────────────────────
/** Heartbeat state of the step: 'OFF' 'LIFE' 'REAL' 'GAUGE' 'ALONE'
 *  'ROOM' 'BACK' 'END'; `mark` 0..3 for LIFE (S0-06). */
export function setHeart(state, mark) {
	touch();
	core.setHeart(state, mark);
	afterChange();
}

/** The bed: { flow 0-1, lumen 1-0.3, muffle 0/1, warm 0/1 }, ramp >= 0.4 s. */
export function setBed(params, ramp = 0.4) {
	touch();
	core.setBed(params || {}, ramp);
}

/** 'stopped' | 'real' | 'slow' (SND-TIME-STOP / -START / -SLOW). */
export function setTimeMode(mode) {
	touch();
	core.setTimeMode(mode);
	afterChange();
	pumpIfIdle();
}

/** SND-MAG-STEP for dial mark 1..4 of S0-06; `fade` = half the world fade. */
export function magStep(mark, fade = 0.5) {
	touch();
	core.magStep(mark, fade);
	pumpIfIdle();
}

/** S1-07 "real blood" held (fill) / released (clear). */
export function setDensityHold(on) {
	touch();
	core.setDensityHold(on);
	pumpIfIdle();
}

/** Reading duck (C.6): a prediction or recap panel is up. */
export function setReadingDuck(on) {
	touch();
	core.setReadingDuck(on);
}

/** C.8 "sound": 'normal' | 'quiet' | 'off' ("off" suspends the context). */
export function setSoundPreset(preset) {
	touch();
	core.setVolume(preset);
	if (core.isSilent()) scheduleSuspend(150);
	else tryResume();
}

/** C.8 "heartbeat": 'sound' | 'monitor' (HEART bus 0; monitor stays LIVE). */
export function setBeatPreset(preset) {
	touch();
	core.setMonitorOnly(preset === 'monitor');
}

/** Global mute (as "off", but returns to the preset when unmuted). */
export function setMuted(muted) {
	touch();
	core.setVolume(undefined, !!muted);
	if (core.isSilent()) scheduleSuspend(150);
	else tryResume();
}

const PANS = new Float32Array(8);

/**
 * Plays a cue by its SOUND_LIST id (Scenes 0-5). options:
 *   variant   'mag' | 'time' ... (SND-DIAL-DETENT), 'on' | 'off' | 'locked'
 *             (SND-UI-TOGGLE), 'red' | 'platelet' | 'white' | 'activated' |
 *             'fibrin' (SND-SCAN-ID), 'fill' | 'clear', 'on' | 'off' (STAIN)
 *   pan       -1..1, or
 *   position  {x, y, z} world point / object  an Object3D: the pan is taken
 *             once, when the cue starts (B.0)
 *   count     SND-UI-HINT2: pulses 1..3, one per second
 *   positions array of up to 6 Object3D / {x,y,z}: one pan per arriving
 *             droplet tick (SND-S2-ENGULF, variant = their number)
 *   duration  seconds of a loop: SND-LAPSE (variant 'decades' | 'map' |
 *             'replay'), SND-S3-FIBRIN
 * Loops and states by the same call (CUE_KIND in cues.js): SND-LAPSE,
 * SND-S3-FIBRIN, SND-S4-WIRE / -INFLATE / -STENT without a variant (the
 * hold loop; stopCue ends it), SND-S3-OCCLUDE, SND-S4-RETURN, SND-S5-LOG,
 * SND-S5-FINISH. Returns false if the cue was not played (unknown,
 * rate-limited, count used up, calm, no context yet). Never creates a
 * context.
 */
export function playCue(id, options) {
	const o = options || EMPTY;
	touch();
	let pan = o.pan || 0;
	if (listenerObject && (o.position || o.object)) {
		const e = listenerObject.matrixWorld.elements;
		pan = o.object ? panOfObject(e, o.object) : panOfPoint(e, o.position);
	}
	if (o.object && LOOP_KINDS[id]) toolAnchor = o.object;
	let n = 0;
	if (o.positions && listenerObject) {
		const e = listenerObject.matrixWorld.elements;
		n = Math.min(PANS.length, o.positions.length);
		for (let i = 0; i < n; i++) {
			const p = o.positions[i];
			PANS[i] = p && p.matrixWorld ? panOfObject(e, p) : p ? panOfPoint(e, p) : pan;
		}
	}
	if (!graph) return false;
	const ok = core.trigger(id, o.variant, pan, o.count, o.amp, PANS, n, o.duration);
	afterChange();
	pumpIfIdle();
	return ok;
}
const LOOP_KINDS = {
	'SND-LAPSE': 1,
	'SND-S3-FIBRIN': 1,
	'SND-S4-WIRE': 1,
	'SND-S4-INFLATE': 1,
	'SND-S4-STENT': 1,
};

function panOfObject(e, obj) {
	const m = obj.matrixWorld.elements;
	return panTowards(e, m[12], m[13], m[14]);
}
function panOfPoint(e, p) {
	return panTowards(e, p.x, p.y, p.z);
}

/** Stops a loop early: SND-LAPSE, SND-S3-FIBRIN, the Scene 4 tools
 *  (release of the hold). */
export function stopCue(id) {
	touch();
	core.stopCue(id);
	pumpIfIdle();
}

// ── Scenes 2-5 (SOUND_LIST B.3 - B.10) ─────────────────────────────
/**
 * Scene defaults on entering scene n (0-5), B.3: 2 and 3 = bed flow 1
 * (Scene 2 also lumen 1), heartbeat GAUGE, room tone kept at -20 inside
 * the artery; 4 = bed placed on the model at flow 0, heartbeat ROOM; 5 =
 * bed out over 3 s, heartbeat END. Stops every loop, resets the replay
 * and the per-replay cue counts. `opts.heart === false` keeps the
 * heartbeat state; `opts.flow` (Scene 3) the starting flow.
 */
export function enterAudioScene(n, opts) {
	touch();
	core.enterScene(n, opts);
	afterChange();
	pumpIfIdle();
}

/**
 * An age-dial / map / replay run with SND-LAPSE (B.4): preset 'decades'
 * (age dial: the bed follows the flow bar to 0 for the run and back),
 * 'map' (S2-07 at the panel), 'replay' (S3-04). `object` = the dial or
 * panel. The heartbeat rest of an age-dial run is set by the lesson on
 * the session state (setHeartbeatRest). Ends by itself after `seconds`.
 */
export function startLapse(preset, seconds, opts) {
	const o = opts || EMPTY;
	touch();
	let pan = o.pan || 0;
	if (o.object) {
		toolAnchor = o.object;
		if (listenerObject) pan = panOfObject(listenerObject.matrixWorld.elements, o.object);
	}
	if (!graph) return false;
	const ok = core.startLapse(preset, seconds, pan, o.bedOff);
	pumpIfIdle();
	return ok;
}

/**
 * S3-05: the red stage (B.3, B.8). Plays SND-LAPSE (replay preset) for
 * `stage` s at the dial, holds the bed at `from`, takes the bed and the
 * flow bar to 0 over the last `fall` s (SND-S3-OCCLUDE), then the
 * heartbeat goes on ALONE through a quiet of `quiet` s. Defaults 12 / 4
 * / 4 / 0.7; `demo: true` = 3 s of quiet. `getReplayStatus().nextLive`
 * turns true when the quiet has passed ("next" and the hint timers wait
 * for it). A calm state during the stage cuts it (phase 'interrupted':
 * call again after the 1.0 s still first frame); a calm state during the
 * quiet holds the full quiet again after the glass has cleared.
 */
export function startReplayStage(opts) {
	touch();
	const o = opts || EMPTY;
	if (o.object) toolAnchor = o.object;
	let pan = o.pan || 0;
	if (listenerObject && o.object) pan = panOfObject(listenerObject.matrixWorld.elements, o.object);
	const ok = core.startReplayStage({ ...o, pan });
	afterChange();
	pumpIfIdle();
	return ok;
}

/** Ends the replay state (idle). */
export function stopReplay() {
	touch();
	core.stopReplay();
}

const replayOut = { phase: 'idle', elapsed: 0, falling: false, quietLeft: 0, nextLive: false };
/** { phase: 'idle'|'stage'|'quiet'|'done'|'interrupted', elapsed,
 *  falling, quietLeft, nextLive }. Fills `out` (no allocation). */
export function getReplayStatus(out = replayOut) {
	return core.replayStatus(out);
}

/** S2-04 "go in" (on: SND-S2-ENTER and the bed heard through the wall,
 *  `muffle` 1 and -6) / "leave" (off: the reverse, no swell). */
export function setInsideWall(on) {
	touch();
	core.setInsideWall(!!on);
	pumpIfIdle();
}

/** Scene 4 hold loops: 'wire' | 'inflate' | 'stent' (SND-S4-WIRE /
 *  -INFLATE / -STENT). `object` = where it sounds. stopTool() on release. */
export function startTool(kind, opts) {
	const id = { wire: 'SND-S4-WIRE', inflate: 'SND-S4-INFLATE', stent: 'SND-S4-STENT' }[kind];
	return id ? playCue(id, opts) : false;
}

export function stopTool() {
	touch();
	core.stopTool();
	pumpIfIdle();
}

/** The balloon / mesh-tube gauge: needle 0..1 (pitch 220 -> 330 Hz) and
 *  whether it is inside the band (the fifth joins, -3 dB). */
export function setToolGauge(needle, inBand) {
	touch();
	core.setToolGauge(needle, inBand);
}

/** S4-06 SND-S4-RETURN: flow 0 -> 1 over 3 s at the model with the warm
 *  pad, +3 dB at the top settling to 0, heartbeat ROOM -> BACK. */
export function flowReturn(opts) {
	touch();
	const ok = core.flowReturn(opts || {});
	afterChange();
	pumpIfIdle();
	return ok;
}

/** S5-04 SND-S5-FINISH: SND-UI-DONE, all to the room tone over 4 s, the
 *  room tone to silence over 2 s more. enterAudioScene() undoes it. */
export function finishAudio() {
	touch();
	core.finish();
	afterChange();
	pumpIfIdle();
}
const EMPTY = {};

/** Kept for src/index.js: the launch press. It is a press handler, so it
 *  may unlock (D.8); then SND-UI-DONE (the shell's confirm, softened). */
export function playUiConfirm() {
	unlockAudio();
	playCue('SND-UI-DONE');
}

/** When no frame loop drives the engine (the shell), write at once. */
function pumpIfIdle() {
	if (performance.now() - lastPumpMs < 100) return;
	core.pump(clock, offset, isWritable(), EVENT_BUDGET);
}

// ── Per frame ──────────────────────────────────────────────────────
const SPAN_WINDOW = 600;
const spans = new Float32Array(SPAN_WINDOW);
let spanCount = 0;
let spanSum = 0;
let spanTotal = 0;
let spanTotalFrames = 0;
let voicesMax = 0;
let voicesNow = 0;
let limiterMinDb = 0;

/**
 * Once per rendered frame (a frame hook). Writes the beat and everything
 * queued, inside the 64-event budget; moves listener and heartbeat place;
 * announces beats to the monitor. Allocates nothing.
 */
export function updateAudio(nowMs = performance.now()) {
	const t0 = performance.now();
	advanceClock(nowMs);
	const running = isRunning();
	if (running && t0 - lastSlowReadMs > 1000) {
		lastSlowReadMs = t0;
		// D.4: outputLatency once per second at most (E.7 condition 4).
		const ol = ctx.outputLatency;
		latency = ol > 0 ? ol : ctx.baseLatency || 0;
		const lim = graph.master.limiter;
		if (lim && typeof lim.reduction === 'number' && lim.reduction < limiterMinDb)
			limiterMinDb = lim.reduction;
	} else if (!running) latency = 0;
	core.pump(clock, offset, isWritable(), EVENT_BUDGET);
	lastPumpMs = t0;
	writePlaces();
	emitBeats();
	if (running) countVoices();
	const span = performance.now() - t0;
	const slot = spanTotalFrames % SPAN_WINDOW;
	if (spanCount === SPAN_WINDOW) spanSum -= spans[slot];
	else spanCount++;
	spans[slot] = span;
	spanSum += span;
	spanTotal += span;
	spanTotalFrames++;
}

function countVoices() {
	const s = core.state;
	const ct = ctx.currentTime;
	let n = 0;
	const muted = sessionKind !== 'running';
	if (s.sessionStarted && sessionKind !== 'hidden') n++;
	if (!muted && s.flow > 0) n++;
	if (!muted && s.pulse > 0 && graph.far) n++;
	if (core.heartEffective() !== 'OFF') n++;
	if (s.warm && graph.pad) n++;
	if (s.tool !== 'off' && s.tool !== 'bed') n++;
	const w = graph.pools.world;
	const u = graph.pools.ui;
	for (let i = 0; i < w.length; i++) if (w[i].busyUntil > ct) n++;
	for (let i = 0; i < u.length; i++) if (u[i].busyUntil > ct) n++;
	voicesNow = n;
	if (n > voicesMax) voicesMax = n;
}

// ── Read-out (dev, device reports) ────────────────────────────────
/** A snapshot for read-outs (allocates: do not call per frame). */
export function getAudioStats() {
	const st = core.stats;
	return {
		state: ctx ? ctx.state : unlockFailed ? 'unavailable' : 'locked',
		sampleRate: ctx ? ctx.sampleRate : null,
		baseLatency: ctx && Number.isFinite(ctx.baseLatency) ? ctx.baseLatency : null,
		outputLatency:
			ctx && Number.isFinite(ctx.outputLatency) ? ctx.outputLatency : null,
		audioGraphMs: audioGraphMs === null ? null : round3(audioGraphMs),
		clickToSessionStartMs:
			unlockedAtMs !== null && sessionStartedAtMs !== null
				? Math.round(sessionStartedAtMs - unlockedAtMs)
				: null,
		cut: graph ? graph.cut : config.cut,
		hrtf: graph ? graph.hrtf : config.hrtf,
		nodes: graph ? graph.counts : null,
		session: sessionKind,
		sessionSource: sessionSource && sessionSource.isStub ? 'stub' : 'bound',
		heart: core.heartEffective(),
		heartStep: core.state.heartStep,
		timeMode: core.state.timeMode,
		flow: round3(core.flowValue()),
		monitorLive,
		beatIndex: core.state.beatIndex,
		beatPeriodS: round3(BEAT_PERIOD),
		span: {
			meanMs: spanCount ? round4(spanSum / spanCount) : null,
			windowFrames: spanCount,
			totalMeanMs: spanTotalFrames ? round4(spanTotal / spanTotalFrames) : null,
			totalFrames: spanTotalFrames,
		},
		events: {
			lastFrame: st.eventsLastPump,
			maxFrame: st.eventsMaxPump,
			perBeat: st.eventsLastBeat,
			budget: EVENT_BUDGET,
			deferredFrames: st.deferredPumps,
		},
		beatsWritten: st.beatsWritten,
		cues: {
			played: st.cuesPlayed,
			dropped: st.cuesDropped,
			unknown: st.cuesUnknown,
			stolen: st.voicesStolen,
		},
		voices: { now: voicesNow, max: voicesMax },
		// Scenes 2-5 state (SOUND_LIST B.3 - B.10).
		scene: {
			tool: core.state.tool,
			replay: core.state.replay,
			lapse: core.state.lapseEnd !== Infinity,
			muffle: core.state.muffle,
			lumen: core.state.lumen,
			space: core.state.space,
			bedPlace: core.state.bedPlace,
			bedLevelDb: core.state.bedLevelDb,
			flowTarget: core.state.flow,
			finished: core.state.finished,
			fibrin: core.tickerActive('SND-S3-FIBRIN'),
		},
		limiterReductionMinDb: round3(limiterMinDb),
		masterDb: graph ? round3(gainToDb(graph.master.appVolume.gain.value)) : null,
		// Current values of the gains the calm and session rules move
		// (UI-20: the scene stage carries bed, heartbeat and world cues).
		gains: graph
			? {
					stage: round3(graph.stage.gain.gain.value),
					heartBus: round3(graph.buses.heart.gain.value),
					heartLevel: round4(graph.heart.level.gain.value),
					ui: round3(graph.buses.ui.gain.value),
					trim: round3(graph.master.trim.gain.value),
					appVolume: round3(graph.master.appVolume.gain.value),
					room: round4(graph.room.gain.gain.value),
					bed: round4(graph.bed.gain.gain.value),
					bedLp: Math.round(graph.bed.lp.frequency.value),
					toolNoise: round4(graph.tool.noiseGain.gain.value),
					toolSine: round4(graph.tool.gain1.gain.value),
				}
			: null,
	};
}

function round3(x) {
	return Math.round(x * 1000) / 1000;
}
function round4(x) {
	return Math.round(x * 10000) / 10000;
}

/** The context, or null. Never creates one (D.8). */
export function getAudioContext() {
	return ctx;
}

/** The app-volume node (every bus ends here), or null before the unlock. */
export function getMasterGain() {
	return graph ? graph.master.appVolume : null;
}
