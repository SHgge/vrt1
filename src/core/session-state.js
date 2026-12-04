/**
 * @file The ONE session state of the lesson (owner: xr-interaction-engineer).
 *
 * docs/agent/UI_RULES.md part B (calm states), UI-21 / UI-22 / UI-23,
 * UI-44 (`monitorLive`), UI-96 (visibility, watchdog, pagehide, desktop),
 * UI-111 (blurred). Audio (src/audio), UI (src/ui), the simulation
 * (src/sim), the lesson and the monitor READ this; none keeps its own
 * timer or copy of it.
 *
 * Two independent parts make up the state:
 *   visibility  'visible' | 'blurred' | 'hidden' | 'ended'
 *               from the XR session's `visibilitychange`, its `end`, the
 *               document's `visibilitychange` and `pagehide`, and the
 *               watchdog (no XR frame for 0.5 s while thought visible =
 *               hidden). Desktop (no XR session): the document alone.
 *   mode        'running'  the lesson runs
 *               'calm'     the calm view (UI-20; also forced, UI-23, and
 *                          the "welcome back" panel after hidden, UI-96)
 *               'pause'    a calm pause (UI-25)
 *               'menu'     the student's menu (UI-51)
 *               'teacher'  the teacher page (UI-92)
 *               'system'   any other system panel (UI-87: wrap-up, limit)
 *   Every mode except 'running' is a CALM STATE (part B).
 *
 * Derived flags, all in the snapshot:
 *   calm           mode is a calm state: glass opaque, nothing moves,
 *                  step and hint timers frozen, heartbeat silent
 *   paused         calm, or the session is not 'visible'
 *   simRunning     !paused: the simulation clock and step timers advance
 *   animationsHeld an authored animation shows its still first frame:
 *                  true while paused and from leaving a calm state until
 *                  the glass has cleared + 1.0 s (UI-22)
 *   monitorLive    the heartbeat state is not OFF (UI-44): false in every
 *                  calm state, while not visible, and while any rest
 *                  reason is set (`setHeartbeatRest`: time stopped, an
 *                  age-dial run, the S1-07 hold). It does NOT depend on
 *                  volume, mute, `sound=off` or `beat=monitor`
 *   glass          0..1 target of the calm glass: 1 in a calm state, and
 *                  1 while the glass is CLOSED for a reason that is not a
 *                  calm state (`setGlassClosed`: the diagram version of
 *                  Scene 3, SCENES S3-91, "glass closed throughout")
 *   glassClosed    the glass is closed outside a calm state (S3-91): NOT
 *                  calm, timers and hints run, the heartbeat plays and the
 *                  monitor stays LIVE (UI_RULES part B, ruling on SQ-21)
 *   glassReasons   the reasons it is closed for (e.g. ['diagram'])
 *   calmOffer      what the calm panel offers besides "continue" (UI-24):
 *                  { diagram: the second button "continue as a diagram"
 *                    (Scene 3 only; shown in the calm VIEW, not in a calm
 *                    pause), monitorLines: the two lines "the monitor is
 *                    paused; his heart goes on beating" (S3-05 to the end
 *                    of S4-06 and the calm pause C2-01) }
 *   cause          what caused the last change (for logs and the panel)
 *
 * Input rules (UI-21): `requestCalm` (any face button, Space, the bar
 * target when not calm) only ever ENTERS the calm view; in a calm state it
 * does nothing. `leaveCalm` (the aimed "continue", or the bar target while
 * calm) is the only way back from 'calm' and 'pause'.
 *
 * API (stable; other owners build against it):
 *   startSessionState({ renderer })   once, at boot (idempotent)
 *   updateSessionState(nowSeconds?)   once per rendered frame
 *   getSessionState()                 the current snapshot (do not mutate)
 *   subscribeSessionState(fn)         fn(snapshot, previous); returns unsubscribe
 *   requestCalm(cause) -> boolean     enter the calm view (no-op if calm)
 *   leaveCalm(cause)   -> boolean     back to running from calm / pause
 *   setMode(mode, cause)              lesson / UI: 'pause', 'menu',
 *                                     'teacher', 'system', 'running'
 *   setHeartbeatRest(reason, on)      lesson: heartbeat OFF for a reason
 *   setGlassClosed(reason, on)        lesson: glass closed outside a calm
 *                                     state (S3-91); not a calm state
 *   setCalmOffer({ diagram, monitorLines })  lesson: what the calm panel
 *                                     offers (UI-24); merged, published
 *   getCalmPanelSpec()                the calm panel's buttons and extra
 *                                     lines for src/ui / src/scenes:
 *                                     { buttons: ['calm-continue'
 *                                     (, 'calm-diagram')], row: [{ id,
 *                                     side: 'right' | 'left' }] (continue
 *                                     right, diagram left: drawButtonRow
 *                                     needs the side), monitorLines }
 *   pressCalmButton(id, cause?)       the calm panel's buttons: 'calm-
 *                                     continue' = leaveCalm; 'calm-diagram'
 *                                     = chooseDiagramVersion
 *   chooseDiagramVersion(cause?)      from the calm VIEW with the diagram
 *                                     offered: closes the glass for
 *                                     'diagram' (it stays opaque, no ramp
 *                                     out and in) and goes back to running
 *                                     with cause 'calm-diagram': the lesson
 *                                     listens for that cause and opens
 *                                     S3-91 (SCENES; UI-24; RC-16)
 *   CALM_BUTTON                       { continue: 'calm-continue',
 *                                       diagram: 'calm-diagram' }
 *   isCalmMode(mode)
 *   getTransitionLog()                last 200 changes (dev and the log)
 *   noteVisibility(source, value)     the listeners' entry; drivers use it
 *   CALM_GLASS_IN_S, CALM_GLASS_OUT_S, RESUME_HOLD_S
 */

/** UI-13: ramp in >= 0.25 s (<= 0.5), back to the bright scene >= 0.4 s. */
export const CALM_GLASS_IN_S = 0.3;
export const CALM_GLASS_OUT_S = 0.45;
/** UI-22: the still first frame is held >= 1.0 s after the glass cleared. */
export const RESUME_HOLD_S = 1.0;
/** UI-96: watchdog period 0.25 s (4 Hz); no XR frame for 0.5 s = hidden. */
const WATCHDOG_MS = 250;
const FRAME_GAP_HIDDEN_S = 0.5;
/** UI-23: no controller for 10 s, or no head pose for 1 s: calm view. */
const NO_CONTROLLER_S = 10;
const NO_HEAD_POSE_S = 1;

const CALM_MODES = new Set(['calm', 'pause', 'menu', 'teacher', 'system']);
const MODES = new Set(['running', ...CALM_MODES]);
const LOG_LIMIT = 200;

let started = false;
let rendererRef = null;
let xrSession = null;
let watchdog = 0;
let nowS = 0;
let lastXrFrameS = -1;
let hiddenByWatchdog = false;
let noControllerS = 0;
let noPoseS = 0;
/** Visibility from each source; the effective one is the worst of them. */
const sources = { xr: 'visible', document: 'visible', watchdog: 'visible' };
const rests = new Set();
const glassReasons = new Set();
let calmOffer = Object.freeze({ diagram: false, monitorLines: false });
const listeners = new Set();
const log = [];
let leftCalmAtS = -Infinity;

let state = freeze({
	mode: 'running',
	visibility: 'visible',
	cause: 'boot',
	since: 0,
});

function clockNow() {
	return performance.now() / 1000;
}

export function isCalmMode(mode) {
	return CALM_MODES.has(mode);
}

function freeze(base) {
	const calm = isCalmMode(base.mode);
	const paused = calm || base.visibility !== 'visible';
	const holdUntil = leftCalmAtS + CALM_GLASS_OUT_S + RESUME_HOLD_S;
	return Object.freeze({
		mode: base.mode,
		visibility: base.visibility,
		cause: base.cause,
		since: base.since,
		calm,
		paused,
		simRunning: !paused,
		animationsHeld: paused || nowS < holdUntil,
		monitorLive: !paused && rests.size === 0,
		glass: calm || glassReasons.size > 0 ? 1 : 0,
		glassClosed: glassReasons.size > 0,
		glassReasons: [...glassReasons],
		calmOffer,
		heartbeatRests: [...rests],
	});
}

function publish(next, cause) {
	const prev = state;
	const t = nowS || clockNow();
	state = freeze({
		mode: next.mode,
		visibility: next.visibility,
		cause,
		since: next.mode !== prev.mode || next.visibility !== prev.visibility ? t : prev.since,
	});
	if (
		prev.mode === state.mode &&
		prev.visibility === state.visibility &&
		prev.monitorLive === state.monitorLive &&
		prev.animationsHeld === state.animationsHeld &&
		prev.glassClosed === state.glassClosed &&
		prev.calmOffer === state.calmOffer
	)
		return;
	log.push({
		t: Math.round(t * 1000) / 1000,
		from: `${prev.mode}/${prev.visibility}`,
		to: `${state.mode}/${state.visibility}`,
		cause,
		monitorLive: state.monitorLive,
		animationsHeld: state.animationsHeld,
		glassClosed: state.glassClosed,
	});
	if (log.length > LOG_LIMIT) log.shift();
	for (const fn of listeners) {
		try {
			fn(state, prev);
		} catch (err) {
			console.error('[PAGE_ERROR] session-state listener failed:', err);
		}
	}
}

function effectiveVisibility() {
	const order = ['ended', 'hidden', 'blurred', 'visible'];
	let worst = 3;
	const list = rendererRef && rendererRef.xr.isPresenting
		? [sources.xr, sources.document, sources.watchdog]
		: [sources.document];
	if (sources.xr === 'ended') list.push('ended');
	for (const v of list) worst = Math.min(worst, order.indexOf(v));
	return order[worst];
}

/**
 * Entry point of every visibility input. source: 'xr' | 'document' |
 * 'watchdog'; value: 'visible' | 'visible-blurred' | 'blurred' | 'hidden'
 * | 'ended'.
 */
export function noteVisibility(source, value) {
	const v = value === 'visible-blurred' ? 'blurred' : value;
	if (!(source in sources)) return;
	sources[source] = v;
	const before = state.visibility;
	const after = effectiveVisibility();
	if (after === before) return;
	let mode = state.mode;
	// Back from hidden: a calm state with the "welcome back" panel (UI-96).
	// Back from blurred: resume in place (UI-111).
	if (after === 'visible' && before === 'hidden' && mode === 'running') mode = 'calm';
	const cause =
		after === 'visible' && before === 'hidden'
			? 'welcome-back'
			: `${source}:${v}`;
	publish({ mode, visibility: after }, cause);
}

function onXrVisibility() {
	if (xrSession) noteVisibility('xr', xrSession.visibilityState || 'visible');
}

function onXrEnd() {
	noteVisibility('xr', 'ended');
	if (xrSession) {
		xrSession.removeEventListener('visibilitychange', onXrVisibility);
		xrSession.removeEventListener('end', onXrEnd);
	}
	xrSession = null;
	hiddenByWatchdog = false;
	sources.watchdog = 'visible';
}

function onSessionStart() {
	xrSession = rendererRef.xr.getSession();
	if (!xrSession) return;
	xrSession.addEventListener('visibilitychange', onXrVisibility);
	xrSession.addEventListener('end', onXrEnd);
	lastXrFrameS = clockNow();
	noControllerS = 0;
	noPoseS = 0;
	sources.xr = xrSession.visibilityState === 'visible-blurred' ? 'blurred' : (xrSession.visibilityState || 'visible');
	sources.watchdog = 'visible';
	publish({ mode: state.mode, visibility: effectiveVisibility() }, 'xr:start');
}

function onDocumentVisibility() {
	noteVisibility('document', document.visibilityState === 'hidden' ? 'hidden' : 'visible');
}

function onPageHide() {
	noteVisibility('document', 'hidden');
}

function onPageShow() {
	noteVisibility('document', document.visibilityState === 'hidden' ? 'hidden' : 'visible');
}

function watchdogTick() {
	if (!rendererRef || !rendererRef.xr.isPresenting) return;
	const gap = clockNow() - lastXrFrameS;
	if (!hiddenByWatchdog && gap > FRAME_GAP_HIDDEN_S && state.visibility === 'visible') {
		hiddenByWatchdog = true;
		noteVisibility('watchdog', 'hidden');
	}
}

/**
 * Starts the listeners and the watchdog. Safe to call more than once.
 * @param {{ renderer: import('three').WebGLRenderer }} options
 */
export function startSessionState({ renderer }) {
	if (started) return;
	started = true;
	rendererRef = renderer;
	renderer.xr.addEventListener('sessionstart', onSessionStart);
	document.addEventListener('visibilitychange', onDocumentVisibility);
	window.addEventListener('pagehide', onPageHide);
	window.addEventListener('pageshow', onPageShow);
	watchdog = window.setInterval(watchdogTick, WATCHDOG_MS);
	nowS = clockNow();
	if (document.visibilityState === 'hidden') noteVisibility('document', 'hidden');
	if (renderer.xr.isPresenting) onSessionStart();
}

export function stopSessionState() {
	if (!started) return;
	started = false;
	rendererRef.xr.removeEventListener('sessionstart', onSessionStart);
	document.removeEventListener('visibilitychange', onDocumentVisibility);
	window.removeEventListener('pagehide', onPageHide);
	window.removeEventListener('pageshow', onPageShow);
	window.clearInterval(watchdog);
	rendererRef = null;
}

/**
 * Once per rendered frame (XR or desktop). Feeds the watchdog, the forced
 * calm view of UI-23 and the end of the resume hold of UI-22.
 * @param {number} [now] seconds (performance clock); default: now
 * @param {{ controllers?: number, headPose?: boolean }} [input] tracked
 *   controller count and whether a real head pose exists this frame
 *   (src/core/interactions.js passes both); omitted = not checked
 */
export function updateSessionState(now, input) {
	nowS = Number.isFinite(now) ? now : clockNow();
	const presenting = !!(rendererRef && rendererRef.xr.isPresenting);
	if (presenting) {
		const dt = lastXrFrameS > 0 ? Math.min(nowS - lastXrFrameS, 1) : 0;
		lastXrFrameS = nowS;
		if (hiddenByWatchdog) {
			hiddenByWatchdog = false;
			noteVisibility('watchdog', 'visible');
		}
		if (input && state.visibility === 'visible') {
			noControllerS = input.controllers > 0 ? 0 : noControllerS + dt;
			noPoseS = input.headPose === false ? noPoseS + dt : 0;
			if (noControllerS >= NO_CONTROLLER_S) {
				noControllerS = 0;
				requestCalm('no-controller');
			}
			if (noPoseS >= NO_HEAD_POSE_S) {
				noPoseS = 0;
				requestCalm('tracking-lost');
			}
		}
	}
	// The resume hold ends by time alone: publish the change once.
	if (state.animationsHeld && !state.paused) {
		const holdUntil = leftCalmAtS + CALM_GLASS_OUT_S + RESUME_HOLD_S;
		if (nowS >= holdUntil) publish(state, 'resume-hold-over');
	}
}

export function getSessionState() {
	return state;
}

/** @returns {() => void} unsubscribe */
export function subscribeSessionState(fn) {
	listeners.add(fn);
	return () => listeners.delete(fn);
}

/**
 * Enter the calm view (UI-21 controls (a), (b), (c); UI-23 forced). In a
 * state that is already calm it changes nothing and returns false.
 */
export function requestCalm(cause = 'press') {
	if (state.calm) return false;
	publish({ mode: 'calm', visibility: state.visibility }, cause);
	return true;
}

/**
 * Leave the calm view or a calm pause (the aimed "continue" or the bar
 * target). Menu, teacher page and system panels close through `setMode`.
 */
export function leaveCalm(cause = 'continue') {
	if (state.mode !== 'calm' && state.mode !== 'pause') return false;
	leftCalmAtS = nowS || clockNow();
	publish({ mode: 'running', visibility: state.visibility }, cause);
	return true;
}

/** Lesson and UI: open or close a calm state other than the calm view. */
export function setMode(mode, cause = 'lesson') {
	if (!MODES.has(mode) || mode === state.mode) return false;
	if (isCalmMode(state.mode) && mode === 'running') leftCalmAtS = nowS || clockNow();
	publish({ mode, visibility: state.visibility }, cause);
	return true;
}

/**
 * Heartbeat OFF for a reason other than a calm state (UI-44: time stopped,
 * an age-dial run, the S1-07 hold). `monitorLive` is false while any is set.
 */
export function setHeartbeatRest(reason, on) {
	const had = rests.has(reason);
	if (on && !had) rests.add(reason);
	else if (!on && had) rests.delete(reason);
	else return;
	publish(state, `heartbeat-rest:${reason}:${on ? 'on' : 'off'}`);
}

/** The calm panel's button ids (src/ui draws the words from SCRIPT). */
export const CALM_BUTTON = Object.freeze({ continue: 'calm-continue', diagram: 'calm-diagram' });

/**
 * The glass is closed outside a calm state (SCENES S3-91, "glass closed
 * throughout"). Not a calm state: `calm`, `paused` and `monitorLive` do
 * not change; only `glass` (the calm glass uniform) goes to 1.
 */
export function setGlassClosed(reason, on) {
	const had = glassReasons.has(reason);
	if (on && !had) glassReasons.add(reason);
	else if (!on && had) glassReasons.delete(reason);
	else return;
	publish(state, `glass-closed:${reason}:${on ? 'on' : 'off'}`);
}

/**
 * What the calm panel offers (UI-24), merged into the current offer:
 * `diagram` (Scene 3: the second button) and `monitorLines` (from the
 * blockage to the end of S4-06, and the calm pause C2-01).
 */
export function setCalmOffer({ diagram, monitorLines } = {}) {
	const next = Object.freeze({
		diagram: diagram === undefined ? calmOffer.diagram : !!diagram,
		monitorLines: monitorLines === undefined ? calmOffer.monitorLines : !!monitorLines,
	});
	if (next.diagram === calmOffer.diagram && next.monitorLines === calmOffer.monitorLines) return;
	calmOffer = next;
	publish(state, `calm-offer:${next.diagram ? 'diagram' : '-'}:${next.monitorLines ? 'monitor' : '-'}`);
}

/**
 * The calm panel's buttons and extra lines for the state now. "Continue"
 * in the calm view and in a calm pause; "continue as a diagram" only in
 * the calm VIEW (not a calm pause, not the menu) and only while offered.
 * The lesson's pause timer decides when "continue" of a pause appears
 * (UI-25); the 60 s line of UI-24 is the lesson's too.
 */
export function getCalmPanelSpec() {
	const s = state;
	const buttons = [];
	if (s.mode === 'calm' || s.mode === 'pause') buttons.push(CALM_BUTTON.continue);
	if (s.mode === 'calm' && calmOffer.diagram) buttons.push(CALM_BUTTON.diagram);
	// The button row (C.2a system layout): "continue" keeps its place at
	// the right end; the diagram button stands at the left end.
	const row = buttons.map((id) => ({ id, side: id === CALM_BUTTON.diagram ? 'left' : 'right' }));
	return { buttons, row, monitorLines: calmOffer.monitorLines && s.calm };
}

/**
 * Leave the calm VIEW into the diagram version of Scene 3: the glass stays
 * closed (reason 'diagram'), the mode goes back to running with cause
 * 'calm-diagram'. Only while the diagram is offered and the mode is
 * 'calm'. The lesson opens S3-91 on that cause and later calls
 * `setGlassClosed('diagram', false)`.
 */
export function chooseDiagramVersion(cause = 'calm-diagram') {
	if (state.mode !== 'calm' || !calmOffer.diagram) return false;
	glassReasons.add('diagram');
	leftCalmAtS = nowS || clockNow();
	publish({ mode: 'running', visibility: state.visibility }, cause);
	return true;
}

/** The calm panel's buttons (ids of CALM_BUTTON). */
export function pressCalmButton(id, cause) {
	if (id === CALM_BUTTON.continue) return leaveCalm(cause || 'continue');
	if (id === CALM_BUTTON.diagram) return chooseDiagramVersion(cause || 'calm-diagram');
	return false;
}

export function getTransitionLog() {
	return log.slice();
}
