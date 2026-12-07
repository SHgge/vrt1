/**
 * @file Frame-time governor (owner: quest-render-engineer).
 *
 * docs/agent/PERF_BUDGET.md B.4 and part F. A warmer, older or casting
 * headset degrades in a way the student does not notice and the label
 * does not lie about.
 *
 *   Input    XR frame intervals, judged in windows of 3 s. A missed frame
 *            is an interval longer than 1.5 periods (the read-out's rule).
 *   Trigger  missed / frames > 0.02 in two consecutive windows, or > 0.10
 *            in one window.
 *   Action   one step down the run-time steps of the ladder (part F):
 *              1 foveation up (only if DC-UI-02 allowed it: foveation.js)
 *              2 far-tier trim inside the haze  (handler 'far-trim')
 *              3 near-tier radius 3 m -> 2 m    (handler 'near-radius')
 *              4 population tier P100 -> P50    (tier.js; floor TIER_MIN)
 *              6 frame rate 90 -> 72, once per session, last
 *            Steps 2 and 3 exist only when their owner (src/sim, src/bio)
 *            registers a handler with `registerLadderHandler`.
 *   When     under a cover (src/render/cover.js): any step. While the
 *            scene is visible: ONLY step 2 (the removed instances are
 *            already in the haze), at most one per window. Everything else
 *            waits. If missed / frames > 0.25 for two windows the governor
 *            asks the fade owner for a covered moment (requestCover), at
 *            most once per 30 s.
 *   Never    a step up inside a scene: `notifySceneStart()` (called under
 *            the scene-change cover) steps the tier up one step after 60 s
 *            without a trigger.
 *   Hold     inside a motion window (the Update 02 ride, src/render/
 *            motion-window.js, D.7 rule V-R5): NO step of any kind, not
 *            even step 2; a trigger stays pending until the next covered
 *            moment after the window has closed.
 *   Off      for measurement runs (`governor=off` in the URL, and every
 *            dev read-out: src/index.js passes `enabled: false`), so that a
 *            report describes the scene and not its rescue.
 *
 * No allocation per frame: counters only; the state object for read-outs
 * is preallocated and updated in place.
 */
import { RATE_FLOOR, periodOf, requestFrameRate } from './rate.js';
import { isViewCovered, onViewCovered, requestCover } from './cover.js';
import { stepTierDown, stepTierUp } from './tier.js';

import { isMotionWindowActive } from './motion-window.js';
import { stepFoveationUp } from './foveation.js';

const WINDOW_MS = 3000;
const MISSED_FACTOR = 1.5;
const TRIGGER_TWO_WINDOWS = 0.02;
const TRIGGER_ONE_WINDOW = 0.1;
const FORCE_COVER_RATIO = 0.25;
const FORCE_COVER_MIN_GAP_MS = 30000;
const STEP_UP_QUIET_MS = 60000;
/** Intervals longer than this are a pause (tab hidden, system menu), not
 *  a missed frame: the window is restarted. */
const PAUSE_MS = 500;

/** Steps that owners may implement. fn() returns true if it reduced. */
const handlers = { 'far-trim': null, 'near-radius': null };

const state = {
	enabled: false,
	periodMs: 1000 / 90,
	windows: 0,
	lastRatio: 0,
	pending: 0,
	stepsTaken: 0,
	lastStep: 'none',
	lastStepAt: -1,
	lastTriggerAt: -1,
	forcedCovers: 0,
	rateStepTaken: false,
	exhausted: false,
};

let session = null;
let lastTime = -1;
let windowStart = -1;
let frames = 0;
let missed = 0;
let overTwo = 0;
let overForce = 0;
let visibleStepThisWindow = false;
let lastForcedCoverAt = -Infinity;

function resetWindow(now) {
	windowStart = now;
	frames = 0;
	missed = 0;
	visibleStepThisWindow = false;
}

/** Registers a ladder step implemented by another owner. */
export function registerLadderHandler(id, fn) {
	if (!(id in handlers)) throw new Error(`unknown ladder step "${id}"`);
	handlers[id] = typeof fn === 'function' ? fn : null;
}

function record(step, now) {
	state.stepsTaken++;
	state.lastStep = step;
	state.lastStepAt = now;
	state.pending = Math.max(0, state.pending - 1);
}

function callHandler(id) {
	const fn = handlers[id];
	if (!fn) return false;
	try {
		return !!fn();
	} catch (err) {
		console.error(`[render] ladder step ${id} failed:`, err);
		return false;
	}
}

/** One step under a cover, in ladder order. */
function stepCovered(now) {
	if (stepFoveationUp()) return record('foveation', now);
	if (callHandler('far-trim')) return record('far-trim', now);
	if (callHandler('near-radius')) return record('near-radius', now);
	if (stepTierDown('governor')) return record('tier', now);
	if (!state.rateStepTaken && session) {
		state.rateStepTaken = true;
		requestFrameRate(session, RATE_FLOOR);
		return record('rate-72', now);
	}
	state.exhausted = true;
	state.pending = 0;
}

function onCovered() {
	if (!state.enabled || state.pending <= 0 || isMotionWindowActive()) return;
	stepCovered(performance.now());
	// One covered moment, one step: what is left waits for the next one.
}

/**
 * @param {{ enabled?: boolean }} [options]
 */
export function startGovernor(options = {}) {
	state.enabled = options.enabled !== false;
	onViewCovered(onCovered);
}

/** Called by src/render/renderer.js at session start and end. */
export function governorSession(newSession) {
	session = newSession;
	lastTime = -1;
	windowStart = -1;
	overTwo = 0;
	overForce = 0;
	state.pending = 0;
	state.rateStepTaken = false;
	state.exhausted = false;
	if (session) state.periodMs = periodOf(session);
}

function endWindow(now) {
	const ratio = frames > 0 ? missed / frames : 0;
	state.windows++;
	state.lastRatio = ratio;
	state.periodMs = periodOf(session);
	overTwo = ratio > TRIGGER_TWO_WINDOWS ? overTwo + 1 : 0;
	overForce = ratio > FORCE_COVER_RATIO ? overForce + 1 : 0;
	const trigger = ratio > TRIGGER_ONE_WINDOW || overTwo >= 2;
	if (trigger && !state.exhausted) {
		state.lastTriggerAt = now;
		overTwo = 0;
		if (state.pending === 0) state.pending = 1;
	}
	if (
		state.pending > 0 &&
		overForce >= 2 &&
		now - lastForcedCoverAt >= FORCE_COVER_MIN_GAP_MS
	) {
		lastForcedCoverAt = now;
		overForce = 0;
		if (requestCover()) state.forcedCovers++;
	}
	resetWindow(now);
}

/**
 * Once per XR frame, BEFORE renderer.render (src/render/renderer.js
 * `updateRenderFrame`). `time` is the XR frame time in ms.
 */
export function updateGovernor(time) {
	if (!state.enabled || !session) return;
	if (lastTime < 0 || windowStart < 0) {
		lastTime = time;
		resetWindow(time);
		return;
	}
	const interval = time - lastTime;
	lastTime = time;
	if (interval > PAUSE_MS || interval <= 0) {
		resetWindow(time);
		return;
	}
	frames++;
	if (interval > MISSED_FACTOR * state.periodMs) missed++;
	if (time - windowStart >= WINDOW_MS) endWindow(time);

	if (state.pending <= 0 || isMotionWindowActive()) return;
	if (isViewCovered()) {
		stepCovered(time);
	} else if (!visibleStepThisWindow && callHandler('far-trim')) {
		// B.4 point 2: the one step allowed in a visible scene.
		visibleStepThisWindow = true;
		record('far-trim (visible)', time);
	}
}

/**
 * Called by the scene owner when a scene starts, under its cover: one tier
 * step back up if nothing triggered for 60 s.
 */
export function notifySceneStart() {
	if (!state.enabled) return;
	const now = performance.now();
	if (state.lastTriggerAt >= 0 && now - state.lastTriggerAt < STEP_UP_QUIET_MS)
		return;
	if (stepTierUp('governor: 60 s without a trigger')) {
		state.lastStep = 'tier up';
		state.lastStepAt = now;
		state.exhausted = false;
	}
}

/** The live state (read only; one object, updated in place). */
export function getGovernorState() {
	return state;
}

/** `governor=off` in the page URL (B.4 last line). */
export function governorOffByUrl() {
	try {
		return new URLSearchParams(location.search).get('governor') === 'off';
	} catch {
		return false;
	}
}
