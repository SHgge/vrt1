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
	BUILD_STEPS,
	DUB_OFFSET,
	EFFORT,
	EVENT_BUDGET,
	FAR_SWELL_ATTACK,
	FAR_SWELL_START,
	FAR_SWELL_TAU,
	PANNER,
	RIDE_PLAN,
	dubForRate,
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

export { BEAT_PERIOD, CUE_IDS, DUB_OFFSET, EFFORT, RIDE_PLAN, dubForRate };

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

// ── Update 01: the two heart stands and the cutaway (SOUND_LIST I.2, I.3)
let standHealthy = null;
let standPatient = null;
/** Fallback places of the stands (left / right of the seat, SCENES S0-07:
 *  about 1.8 m away) and of the cutaway. */
const STAND_FALLBACK = [null, { x: -0.8, y: 1.15, z: -1.6 }, { x: 0.8, y: 1.15, z: -1.6 }];
let modelAnchor = null;
const MODEL_FALLBACK = { x: 0, y: 1.0, z: -1.5 };
/** The lens spot (written once per lens move) and the place before the
 *  last move (used until the bottom of the flow's dip, core.lensChange). */
const lensPos = { x: 0, y: 1.0, z: -1.5 };
const lensPrev = { x: 0, y: 1.0, z: -1.5 };
let lensPrevOpen = false;

/** `Model_Heart_Healthy` / `Model_Heart_Patient` (or their stands): where
 *  SND-HRT-STAND sounds for each heart. */
export function setHeartStands(stands) {
	const o = stands || EMPTY;
	if (o.healthy !== undefined) standHealthy = o.healthy || null;
	if (o.patient !== undefined) standPatient = o.patient || null;
}

/** `Model_Cutaway` (centre of the open half): where SND-MDL-FLOW sounds
 *  while the lens is closed. */
export function setModelAnchor(object3D) {
	modelAnchor = object3D || null;
}

function anchorXYZ(anchor, fallback, out) {
	if (anchor && anchor.matrixWorld) {
		const m = anchor.matrixWorld.elements;
		out.x = m[12];
		out.y = m[13];
		out.z = m[14];
	} else if (anchor && Number.isFinite(anchor.x)) {
		out.x = anchor.x;
		out.y = anchor.y;
		out.z = anchor.z;
	} else {
		out.x = fallback.x;
		out.y = fallback.y;
		out.z = fallback.z;
	}
	return out;
}
const placeTmp = { x: 0, y: 0, z: 0 };

// ── Update 02: the model's heart in the body (SOUND_LIST V.2) ───────
let bodyAnchor = null;
/** Fallback place of the body's heart: about 2.1 m ahead, just above the
 *  seated eye (UI-151: heart centre +3.9 degrees). */
const BODY_FALLBACK = { x: 0, y: 1.39, z: -2.1 };

/** `Body_Heart` (the E-003 heart inside the body): where SND-HRT-BODY
 *  sounds at levels 0-2. It is a child of the body, so its world place
 *  follows each zoom level by itself (D-040: the heart stays in the body). */
export function setBodyAnchor(object3D) {
	bodyAnchor = object3D || null;
}

/** The heartbeat's place now: monitor (0), a stand (1, 2), the body (3). */
function heartPlaceXYZ(out) {
	const pc = core.state.placeNow;
	if (pc === 1) return anchorXYZ(standHealthy, STAND_FALLBACK[1], out);
	if (pc === 2) return anchorXYZ(standPatient, STAND_FALLBACK[2], out);
	if (pc === 3) return anchorXYZ(bodyAnchor, BODY_FALLBACK, out);
	return anchorXYZ(monitorAnchor, MONITOR_FALLBACK, out);
}

/** I.2: the stand's level compensates its distance from the seat, so the
 *  seat hears -8 at either stand (3D panners only: inverse distance). */
function standComp() {
	if (core.state.placeNow === 0) return 1;
	return compAt(heartPlaceXYZ(placeTmp));
}

/** The distance compensation for a source at point p (3D panners only). */
function compAt(p) {
	if (!graph || graph.heart.place.kind !== '3d' || !listenerObject) return 1;
	const e = listenerObject.matrixWorld.elements;
	const dx = p.x - e[12];
	const dy = p.y - e[13];
	const dz = p.z - e[14];
	const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
	return d > PANNER.refDistance ? Math.min(2, d / PANNER.refDistance) : 1;
}

/** Route V: the compensation of the body's heart, taken BEFORE its beat
 *  starts, so the three-beat fade-in rises to the right level. */
function presetBodyComp() {
	core.presetStandComp(compAt(anchorXYZ(bodyAnchor, BODY_FALLBACK, placeTmp)));
}

/** Update 01 (I.2): the same for the selected heart's stand. A beat that
 *  starts from OFF takes its place at once (no gap switch), so without this
 *  the stand's compensation stayed 1 until the first heart selection. */
function presetStandComp() {
	const healthy = core.state.standSel === 'healthy';
	const p = healthy ? anchorXYZ(standHealthy, STAND_FALLBACK[1], placeTmp) : anchorXYZ(standPatient, STAND_FALLBACK[2], placeTmp);
	core.presetStandComp(compAt(p));
}

function writePlaces() {
	// SND-HRT-SWITCH: the place changes only in a beat's silent gap (the
	// level is written there too, also when the compensation was preset).
	if (core.updatePlace()) core.setStandComp(standComp(), true);
	else if (core.state.placeNow === 3 && core.state.heartEff !== 'OFF') {
		// The body's heart moves with the zoom level (and the head moves):
		// the distance compensation follows, written only when it changes
		// by more than about 0.5 dB (no event per frame).
		const c = standComp();
		const was = core.state.standComp;
		if (Math.abs(c - was) > 0.06 * was) core.setStandComp(c);
	}
	if (!graph || !listenerObject || !isRunning()) return;
	const heartOn = core.heartEffective() !== 'OFF';
	const tool = core.state.tool;
	if (!heartOn && tool === 'off') return;
	const e = listenerObject.matrixWorld.elements;
	if (tool === 'model') writeToolXYZ(e, modelPlaceXYZ(placeTmp));
	else if (tool !== 'off') writeToolPlace(e, tool === 'bed' ? bedAnchor : toolAnchor);
	if (!heartOn) return;
	const hx = e[12];
	const hy = e[13];
	const hz = e[14];
	heartPlaceXYZ(placeTmp);
	const mx = placeTmp.x;
	const my = placeTmp.y;
	const mz = placeTmp.z;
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

/** The cutaway's flow: the model, or the lens spot while the lens is open
 *  (the new place from the bottom of the flow's dip on). */
function modelPlaceXYZ(out) {
	const st = core.state;
	const useNew = clock >= st.lensMoveAt;
	const open = useNew ? st.lensOpen : lensPrevOpen;
	if (open) {
		const p = useNew ? lensPos : lensPrev;
		out.x = p.x;
		out.y = p.y;
		out.z = p.z;
		return out;
	}
	return anchorXYZ(modelAnchor || bedAnchor, MODEL_FALLBACK, out);
}

function writeToolXYZ(e, p) {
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
			place.node.positionX.value = p.x;
			place.node.positionY.value = p.y;
			place.node.positionZ.value = p.z;
		}
	} else place.node.pan.value = panTowards(e, p.x, p.y, p.z);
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
 * minus the output latency): part 0 = first sound, 1 = second (320 ms at
 * rest, 272 ms at the stairs' 100 per minute: each beat's own offset).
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
		if (idx > lastDubIndex && tb + core.ringDub[i] <= draw) {
			lastDubIndex = idx;
			for (let j = 0; j < beatListeners.length; j++) beatListeners[j](idx, 1);
		}
	}
}

/** One drawn needle excursion per beat, two parts at 0 and 320 ms (B.2).
 *  @param {number} t seconds since the first sound
 *  @param {number} [dub] the beat's second-sound offset (the reading's
 *  `dub`; 320 ms at rest) @returns {number} 0..1 */
export function heartNeedle(t, dub = DUB_OFFSET) {
	return bump(t, 0, 0.11, 1) + bump(t, dub, 0.07, 0.7);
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
	dub: DUB_OFFSET,
	rate: EFFORT.restRate,
	needle: 0,
	flow: 0,
	swell: 0,
	latency: 0,
};

/**
 * What the patient monitor and the hearts' cycle driver draw this frame
 * (no allocation: fills `out`, or one shared object). PAUSED freezes every
 * reading where it was (UI-44: never a flat line, never a bar at a zero
 * the story did not put there).
 *
 * Fields: live; beatIndex (consecutive, never skipped or repeated, also
 * through a stairs ramp); sinceBeat (s since the CURRENT beat's first
 * sound, as drawn: output latency taken off); phase = sinceBeat / period
 * (0..1); period = THIS beat's period (s to the next first sound: it
 * changes per beat on the stairs, never assume a constant); dub = THIS
 * beat's second-sound offset (s); rate = 60 / period (per minute); needle;
 * flow; swell; latency.
 */
export function getMonitorReading(out = reading) {
	out.live = monitorLive;
	out.latency = latency;
	if (!monitorLive) {
		if (!(out.period > 0)) {
			out.period = core.state.period;
			out.dub = dubForRate(60 / core.state.period);
			out.rate = 60 / core.state.period;
		}
		return out;
	}
	const draw = clock - latency;
	let best = -1;
	let bestT = 0;
	let bestP = core.state.period;
	let bestD = dubForRate(60 / bestP);
	const head = core.ringHead();
	const len = core.ringLen();
	for (let k = 0; k < len; k++) {
		const i = (head + k) % core.ringTime.length;
		if (core.ringTime[i] <= draw && core.ringIndex[i] > best) {
			best = core.ringIndex[i];
			bestT = core.ringTime[i];
			bestP = core.ringPeriod[i];
			bestD = core.ringDub[i];
		}
	}
	out.flow = core.flowValue();
	out.period = bestP;
	out.dub = bestD;
	out.rate = 60 / bestP;
	if (best < 0) {
		out.needle = 0;
		out.swell = 0;
		return out;
	}
	const since = draw - bestT;
	out.beatIndex = best;
	out.sinceBeat = since;
	out.phase = Math.min(1, since / bestP);
	out.needle = heartNeedle(since, bestD);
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
	if (state === 'BODY') presetBodyComp();
	else if (state === 'STAND') presetStandComp();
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

// ── Update 01: the model room (SOUND_LIST part I) ──────────────────
/**
 * The model room (I.4): leaves any inside scene's state (loops stopped,
 * inside bed out), room tone in its room colour (low-pass 420 Hz, -10),
 * SND-ROOM-AIR in over 1.5 s, the cutaway's flow (SND-MDL-FLOW) at the
 * model, and the heartbeat at the selected stand (SND-HRT-STAND) if the
 * heartbeat was on. Use it at session start in the room and to set the
 * room up without a fade; inside a fade use undockAudio().
 * opts: { heart: true (start the stand beat) | false (heartbeat off),
 *         modelFlow: 0..1 (the cutaway's state; default: kept, initially 1),
 *         fade: s (ramps, default 0.4) }
 */
export function enterAudioRoom(opts) {
	touch();
	presetStandComp();
	const ok = core.enterRoom(opts || EMPTY);
	afterChange();
	pumpIfIdle();
	return ok;
}

/**
 * SND-ROOM-DOCK: call when the world fade from the room into the docked
 * capsule STARTS. Over `fade` s (default 0.5, the fade-out): the window
 * air goes, the room colour returns to the cockpit's 350 Hz, the cutaway's
 * flow fades, the heartbeat moves from the stand to `Cockpit_Monitor` in a
 * beat gap (state STAND -> ROOM; `heart` sets another state), a climb on
 * the stairs comes back over 12 beats. The soft "in" mark plays when
 * `fade` has passed (not in a calm state). Then call enterAudioScene(n).
 * opts: { fade, heart }
 */
export function dockAudio(opts) {
	touch();
	const ok = core.dock(opts || EMPTY);
	afterChange();
	pumpIfIdle();
	return ok;
}

/**
 * SND-ROOM-UNDOCK: call when the world fade back to the room STARTS.
 * enterAudioRoom() over `fade` s (window air back over 1.0 s), the
 * heartbeat to the last selected stand in a beat gap, the cutaway's flow
 * at its current state, and the "back" mark (220 then 294 Hz) when `fade`
 * has passed. opts: as enterAudioRoom, plus fade (default 0.5).
 */
export function undockAudio(opts) {
	touch();
	presetStandComp();
	const ok = core.undock(opts || EMPTY);
	afterChange();
	pumpIfIdle();
	return ok;
}

/**
 * SND-HRT-SWITCH: which heart's stand the beat comes from: 'healthy',
 * 'patient', or null (no selection = the patient's heart). The beat moves
 * in the next silent gap (at most one beat later); the lesson plays
 * SND-UI-PRESS for the press itself (I.7).
 */
export function setSelectedHeart(which) {
	touch();
	return core.setSelectedHeart(which);
}

/**
 * SND-HRT-EFFORT, "stairs" (FN-U-S2): on = both hearts and the monitor to
 * 100 per minute over 8 beats on the one beat clock, held for opts.hold s
 * (default: until setStairs(false)), back to 70 over 12 beats; a press on
 * the way back turns round from the current rate. Model room only, and
 * only while the monitor is LIVE: returns false otherwise. A calm state,
 * a heartbeat rest or entering a scene ends it at once (rest rate); a dock
 * brings it back over 12 beats. The lesson plays SND-UI-TOGGLE itself.
 */
export function setStairs(on, opts) {
	touch();
	return core.setStairs(!!on, opts && opts.hold);
}

const stairsOut = { phase: 'rest', rate: EFFORT.restRate, scheduledRate: EFFORT.restRate };
/** { phase: 'rest'|'up'|'hold'|'down', rate (of the beat heard now, per
 *  minute), scheduledRate (of the last beat scheduled, <= 0.25 s ahead) }.
 *  Fills `out` (no allocation). */
export function getStairs(out = stairsOut) {
	out.phase = core.state.effort;
	out.scheduledRate = core.state.rate;
	out.rate = getMonitorReading(scratchReading).rate;
	return out;
}
const scratchReading = { ...reading };

/**
 * SND-MDL-FLOW (I.3): p.flow = the whole model's flow 0..1 (healthy,
 * fatty streak, narrowed: 1; crack and platelet clot: about 0.7 with the
 * flow bar; blocked: 0 - use blockModelFlow for the closing). The whole
 * model's sound never changes with the narrowing (FN-U-S1). p.speed = the
 * lens spot's speed 1..2 (used only while the lens is open: at most half an
 * octave brighter, never louder); p.lensFlow = the lens spot's own flow
 * factor. ramp >= 0.4 s. In the room only (stored otherwise).
 */
export function setModelFlow(p, ramp = 0.4) {
	touch();
	return core.setModelFlow(p || EMPTY, ramp);
}

/** SND-MDL-BLOCK: the cutaway's flow to silence over 3 s (opts.seconds),
 *  thinner and farther. The heartbeat and the room tone remain. */
export function blockModelFlow(opts) {
	touch();
	const ok = core.modelBlock(opts || EMPTY);
	pumpIfIdle();
	return ok;
}

/** SND-MDL-RETURN: the cutaway's flow back over 3 s with the warm pad
 *  once per lesson (not if SND-S4-RETURN's pad has played; opts.pad false
 *  = never). Replay it after a calm state's still frame (I.8). */
export function returnModelFlow(opts) {
	touch();
	const ok = core.modelReturn(opts || EMPTY);
	pumpIfIdle();
	return ok;
}

function setLensPoint(o) {
	lensPrev.x = lensPos.x;
	lensPrev.y = lensPos.y;
	lensPrev.z = lensPos.z;
	lensPrevOpen = core.state.lensOpen;
	if (o.object || o.position) anchorXYZ(o.object || o.position, lensPos, lensPos);
}

/**
 * SND-LENS-OPEN (I.6): opts { object | position (the lens spot), flow (the
 * spot's flow factor 0..1: 0 beyond a blockage), speed (1..2, the drawn
 * cells' speed at the spot) }. The cutaway's flow moves to the spot (a 60
 * ms dip, no glide) and takes its values. No cue in a calm state.
 */
export function openLens(opts) {
	const o = opts || EMPTY;
	touch();
	const wasOpen = core.state.lensOpen;
	setLensPoint(o);
	core.lensChange(true, o.flow, o.speed);
	if (!wasOpen) playCue('SND-LENS-OPEN', { position: lensPos });
	pumpIfIdle();
	return true;
}

/** Moves an open lens to another spot (the lesson plays SND-UI-PRESS):
 *  the flow source moves with it, without a glide. Same opts as openLens. */
export function moveLens(opts) {
	const o = opts || EMPTY;
	touch();
	setLensPoint(o);
	core.lensChange(true, o.flow, o.speed);
	pumpIfIdle();
	return true;
}

/** SND-LENS-CLOSE: the flow returns to the whole model with its values. */
export function closeLens() {
	touch();
	if (!core.state.lensOpen) return false;
	setLensPoint(EMPTY);
	core.lensChange(false);
	playCue('SND-LENS-CLOSE', { position: lensPos });
	pumpIfIdle();
	return true;
}

const notYet = new Int8Array(32);
/** SND-BUILD-PLACE: placement `step` 1..7 in story order (one step higher
 *  each), at opts.object (the slot). The last placement: also play
 *  SND-UI-DONE. Does not fire in a calm state. */
export function buildPlace(step, opts) {
	const o = opts || EMPTY;
	const v = Math.max(1, Math.min(BUILD_STEPS.length, step | 0));
	return playCue('SND-BUILD-PLACE', { variant: v, object: o.object, position: o.position, pan: o.pan });
}

/** SND-BUILD-NOTYET at slot `slot` (0..31): plays at most twice per slot
 *  (then hint 2 takes over, UI-86) until resetBuild(). */
export function buildNotYet(slot, opts) {
	const i = (slot | 0) & 31;
	if (notYet[i] >= 2) return false;
	const o = opts || EMPTY;
	const ok = playCue('SND-BUILD-NOTYET', { object: o.object, position: o.position, pan: o.pan });
	if (ok) notYet[i]++;
	return ok;
}

/** A new build game: the not-yet counts start again. */
export function resetBuild() {
	notYet.fill(0);
}

// ── Update 02: the body, the zoom levels, the ride (SOUND_LIST part V)
/** 'L0'..'L4' or 0..4 -> 0..4 (NaN for anything else). */
function levelOf(n) {
	const v = typeof n === 'string' ? parseInt(n.replace(/^L/i, ''), 10) : n;
	return Number.isFinite(v) && v >= 0 && v <= 4 ? Math.floor(v) : NaN;
}

/**
 * The route-V room with the see-through body (V.2, V.4), set up without a
 * fade cue: inside sounds and loops out, the room tone in its bright-room
 * colour (low-pass 420 Hz, -10), NO window air (the far chain is the
 * body's), the cutaway silent (not in view). opts: { level (0..4 or
 * 'L0'..'L4', default 0), heart (true: the beat LIVE at the model's heart
 * with SND-BODY-FLOW; false: heartbeat off - the fit check and the calm
 * rehearsal before the body appears; default: kept), fade (s, default 0.5) }.
 * Use it at session start; then setLevel() for each zoom fade.
 */
export function enterAudioBody(opts) {
	const o = opts || EMPTY;
	const lv = o.level === undefined ? 0 : levelOf(o.level);
	if (!Number.isFinite(lv)) return false;
	touch();
	if (lv <= 2) presetBodyComp();
	const ok = core.setLevel(lv, { fade: o.fade, heart: o.heart, flow: o.flow, cue: false });
	afterChange();
	pumpIfIdle();
	return ok;
}

/**
 * A zoom fade of route V (ART_BIBLE V.9.4.1): call when the world fade
 * STARTS, with fade = its fade-out (default 0.5 s); every change of the mix
 * happens inside it and the heartbeat moves to its new place in a beat's
 * silent gap (SND-HRT-SWITCH). Plays the SND-MAG-STEP pair of the step
 * (L0-L1 pair 1, L1-L2 pair 2, L2-L3 pair 3, L3-L4 pair 4; the same pair on
 * the way back; one pair, the deeper step's, when a fade skips levels).
 *   0 body, 1 chest, 2 the LAD on the heart: the bright room, SND-HRT-BODY
 *     at the model's heart (setBodyAnchor; -8, 300 Hz), SND-BODY-FLOW;
 *   3 the cutaway: the room, the beat at the pod's monitor (ROOM, -8), the
 *     cutaway's flow (SND-MDL-FLOW, its state kept: setModelFlow);
 *   4 inside the LAD in the pod: the beat at the pod's monitor (GAUGE, -4,
 *     real speed), the bed through the pod's wall (SND-RIDE-BED waiting,
 *     -2), the room tone at -20; startRide() from here.
 * opts: { fade, cue (false: no pair), heart (true / false / kept), flow
 * (level 4: the bed's flow, default 1) }. A running ride ends without its
 * stop cue. Returns false for an unknown level.
 */
export function setLevel(level, opts) {
	const o = opts || EMPTY;
	const lv = levelOf(level);
	if (!Number.isFinite(lv)) return false;
	touch();
	if (lv <= 2) presetBodyComp();
	const ok = core.setLevel(lv, { fade: o.fade, heart: o.heart, flow: o.flow, cue: o.cue });
	afterChange();
	pumpIfIdle();
	return ok;
}

/**
 * The press on the ride's start target (V.3, UI-145): plays SND-RIDE-START
 * at once and schedules, ONCE, the bed's `ride` 0 -> 1 -> 0 along the
 * ride's motion profile from the motion's start (press + the profile's
 * cue / delay), and SND-RIDE-STOP at the end of its ease-out. Pass the
 * SAME profile object that moves `Ride_Root` (xr's computeRideProfile()
 * or the sim's createRideProfile(); omitted: RIDE_PLAN, the UI_RULES
 * planning profile 1.2 + 3 + 12 + 3 s; fields in mix.js) and, optionally,
 * the speed-factor function that moves it (`speedFactor(tau, profile)`,
 * e.g. the sim's rideSpeedFactor): the bed then follows THAT curve. The
 * lesson does not play SND-UI-PRESS for this press. Returns false (nothing
 * plays) outside level 4, in a calm state, or while a ride runs. Every
 * session state but running (calm view, menu, system menu, hidden)
 * cancels the ride: no stop cue, the bed back to waiting under the glass;
 * only a new press starts it again, from its ease-in.
 */
export function startRide(profile, speedFactor) {
	touch();
	const ok = core.startRide(profile || RIDE_PLAN, speedFactor);
	pumpIfIdle();
	return ok;
}

/**
 * Ends a running ride WITHOUT SND-RIDE-STOP: "Skip step" (the world fade
 * to the arrival) or the lesson leaving the step. The bed goes back to its
 * waiting state over opts.fade s (default 0.5). The lesson plays
 * SND-UI-SKIP itself. Returns false if no ride runs.
 */
export function stopRide(opts) {
	const o = opts || EMPTY;
	touch();
	const ok = core.stopRide(o.fade);
	pumpIfIdle();
	return ok;
}

const rideScratch = { phase: 'idle', ride: 0, motionIn: 0, stopIn: 0, end: 'none', easeIn: 0, cruise: 0, easeOut: 0 };
const rideOut = { ...rideScratch };
/** { phase: 'idle' | 'waiting' | 'easeIn' | 'cruise' | 'easeOut', ride
 *  (0..1 now: speed / cruise speed as the sound has it), motionIn, stopIn
 *  (s), end ('none' | 'done' | 'cancelled' | 'skipped' | 'left': how the
 *  last ride ended), easeIn, cruise, easeOut (s) }. Fills `out`. */
export function getRideStatus(out = rideOut) {
	return core.rideStatus(out);
}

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
	if (!muted && (s.pulse > 0 || (s.air && !core.padSounding()) || core.bodyFlowOn()) && graph.far) n++;
	if (core.heartEffective() !== 'OFF') n++;
	if (graph.pad && core.padSounding()) n++;
	if (s.tool === 'model' ? !muted && core.mdlEffFlow() > 0 : s.tool !== 'off' && s.tool !== 'bed') n++;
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
		beatPeriodS: round3(core.state.period),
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
		// Update 01 (SOUND_LIST part I).
		room: {
			inRoom: core.state.room,
			air: core.state.air,
			place: ['monitor', 'healthy', 'patient', 'body'][core.state.placeNow],
			selected: core.state.standSel,
			standComp: round3(core.state.standComp),
			stairs: core.state.effort,
			rate: round3(core.state.rate),
			modelFlow: round3(core.state.mdlFlow),
			modelFlowNow: round3(core.mdlEffFlow()),
			modelSpeed: round3(core.mdlSpeed()),
			lensOpen: core.state.lensOpen,
			padKind: core.state.padKind,
			padSounding: core.padSounding(),
			warmDone: core.state.warmDone,
			padPlays: st.padPlays,
			padSkippedOnce: st.padSkippedOnce,
			switches: st.switches,
			switchMarginMinMs: st.switchMarginMinMs,
			switchLastSinceMs: st.switchLastSinceMs,
			effortRuns: st.effortRuns,
			minPeriodS: round3(st.minPeriod),
		},
		// Update 02 (SOUND_LIST part V).
		body: {
			u2: core.state.u2,
			level: core.state.level,
			bodyFlow: core.bodyFlowOn(),
			bodyFilter: core.state.bodyFilter,
			bodyBeats: core.state.bodyK,
			cutawayShown: core.state.mdlShown,
			levelChanges: st.levelChanges,
			swells: st.bodySwells,
		},
		ride: {
			...core.rideStatus(rideScratch),
			starts: st.rideStarts,
			stops: st.rideStops,
			cancels: st.rideCancels,
			skips: st.rideSkips,
			eventsLast: st.rideEventsLast,
			eventsMax: st.rideEventsMax,
			bedWritesInRide: st.bedWritesInRide,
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
					bedModDepth: graph.bed.mods.length ? round3(graph.bed.mods[0].depth.gain.value) : null,
					farQ: graph.far ? round3(graph.far.bp.Q.value) : null,
					toolNoise: round4(graph.tool.noiseGain.gain.value),
					toolSine: round4(graph.tool.gain1.gain.value),
					toolLp: Math.round(graph.tool.bp.frequency.value),
					toolType: graph.tool.bp.type,
					far: graph.far ? round4(graph.far.gain.gain.value) : null,
					farHz: graph.far ? Math.round(graph.far.bp.frequency.value) : null,
					roomLp: Math.round(graph.room.lp.frequency.value),
					pad: graph.pad ? round4(graph.pad.gain.gain.value) : null,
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
