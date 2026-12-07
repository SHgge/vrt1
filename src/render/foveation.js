/**
 * @file Fixed foveation by scene kind (owner: quest-render-engineer).
 *
 * docs/agent/PERF_BUDGET.md part C row 4 and UI_RULES UI-45:
 *   - 0.5 in the artery scenes (1, 2, 3);
 *   - 0 in the still, text-heavy scenes (0, 4, 5) and in EVERY calm state
 *     (calm view, calm pauses, the menu, the teacher page, system panels);
 *   - changed ONLY in a frame in which a world fade or the calm glass is
 *     complete (src/render/cover.js); a request made while the view is
 *     visible waits for the next covered moment;
 *   - 'ride' (Update 02, T-008; render review V02 2.2 and addendum B):
 *     the cell ride, 0.5 like the artery scenes (the ride streams Scene 1's
 *     wall and cells). DC-V02-R2 compares 0.5 with 0 in a moving periphery;
 *     until it reports, the URL parameter `ridefov=0` (also 0.25 / 0.5)
 *     sets the ride's value for that check, read ONCE at load (inert
 *     without it, like `governor=off`). If DC-V02-R2 sees a crawling band
 *     at 0.5, `RIDE_DEFAULT` becomes 0 here; nothing else changes;
 *   - never above 0.5 without a pass of DC-UI-02 at the higher value: the
 *     governor's ladder step 1 (0.5 -> 0.75 -> 1.0) is OFF until
 *     `allowFoveationAbove(value)` is called with a device result.
 *
 * Before a session, three.js stores the value and gives it to the layer
 * at session start (r165 `WebXRManager.setFoveation`), so a request made
 * before the session takes effect at once.
 */
import { isViewCovered, onViewCovered } from './cover.js';

/** The ride's value until DC-V02-R2 reports (see above). */
const RIDE_DEFAULT = 0.5;
const RIDE_URL_VALUES = [0, 0.25, 0.5];

function rideFromUrl() {
	try {
		const raw = new URLSearchParams(location.search).get('ridefov');
		if (raw === null) return RIDE_DEFAULT;
		const v = Number(raw);
		if (RIDE_URL_VALUES.indexOf(v) !== -1) return v;
		console.error(`[render] ridefov=${raw}: use 0, 0.25 or 0.5`);
	} catch {
		// no location (worker, tests): the default
	}
	return RIDE_DEFAULT;
}

/** Values by scene kind (part C row 4; 'ride' Update 02). */
export const FOVEATION = Object.freeze({
	artery: 0.5,
	still: 0,
	calm: 0,
	ride: rideFromUrl(),
});

/** Governor steps above the artery value (F step 1). */
const LADDER = [0.5, 0.75, 1.0];

let renderer = null;
let base = FOVEATION.still;
let extra = 0;
let pending = -1;
let applied = -1;
/** Highest value DC-UI-02 has passed at (0.5 = no step allowed). */
let allowedMax = 0.5;

function target() {
	if (base <= 0) return 0;
	// A value off the ladder (ridefov=0.25) is used as it is: no step up.
	if (LADDER.indexOf(base) < 0) return Math.min(allowedMax, base);
	const i = Math.min(LADDER.length - 1, LADDER.indexOf(base) + extra);
	return Math.min(allowedMax, i < 0 ? base : LADDER[i]);
}

function apply(value) {
	if (!renderer || value === applied) return;
	if (typeof renderer.xr.setFoveation === 'function')
		renderer.xr.setFoveation(value);
	applied = value;
}

function flush() {
	if (pending < 0) return;
	apply(pending);
	pending = -1;
}

/** Called once by src/render/renderer.js. */
export function initFoveation(r, initialKind = 'still') {
	renderer = r;
	base = FOVEATION[initialKind];
	apply(target());
	onViewCovered(flush);
}

/**
 * Asks for the foveation of a scene kind. Applied now if no session runs
 * or the view is covered, else at the next covered moment.
 *
 * @param {'artery'|'still'|'calm'|'ride'} kind
 */
export function requestFoveation(kind) {
	const value = FOVEATION[kind];
	if (value === undefined) throw new Error(`unknown foveation kind "${kind}"`);
	base = value;
	pending = target();
	if (!renderer || !renderer.xr.isPresenting || isViewCovered()) flush();
}

/** The value in force on the layer (as last set by this module). */
export function getFoveation() {
	return applied;
}

/** DC-UI-02 passed at `value` (0.75 or 1.0): ladder step 1 may go there. */
export function allowFoveationAbove(value) {
	allowedMax = Math.max(0.5, Math.min(1, value));
}

/**
 * Governor ladder step 1 (only under a cover; the caller checks).
 * @returns {boolean} whether a higher value was taken
 */
export function stepFoveationUp() {
	if (base <= 0) return false;
	const before = target();
	extra++;
	const after = target();
	if (after === before) {
		extra--;
		return false;
	}
	pending = after;
	flush();
	return true;
}
