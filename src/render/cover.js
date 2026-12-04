/**
 * @file Covered moments (owner: quest-render-engineer).
 *
 * docs/agent/PERF_BUDGET.md B.4 and part C rows 4 and 15: foveation, the
 * population tier and the frame rate change ONLY while the view is
 * covered - a world or full fade at its complete point, the opaque glass
 * of a calm state, a scene change. This module is the one flag that says
 * so; the render module waits on it.
 *
 * Who calls what:
 *   - The owner of the fades (world fade UI-08, full fade UI-09, calm glass
 *     UI-13; src/core or src/ui) calls `setViewCovered(true)` in the frame
 *     in which the fade is complete, and `setViewCovered(false)` before it
 *     starts to open. The pending render changes are applied inside the
 *     `true` call, i.e. in that covered frame.
 *   - The same owner registers `setCoverRequester(fn)`: the governor calls
 *     fn() (at most once per 30 s) when it needs a covered moment and none
 *     comes (B.4 point 3: one world fade, 0.3 s out, 0.3 s in).
 *   - Until a fade owner exists nothing is ever covered: pending changes
 *     wait. The in-session warm-up (src/render/warmup.js) does not cover
 *     the view itself; the full-fade owner opens the fade only after
 *     `whenSessionWarm()` resolves.
 */

let covered = false;
const listeners = [];
let requester = null;

/** @returns {boolean} the view is covered now */
export function isViewCovered() {
	return covered;
}

/**
 * @param {boolean} value true in the frame a fade completes; false before
 *   it opens
 */
export function setViewCovered(value) {
	const next = !!value;
	if (next === covered) return;
	covered = next;
	if (!covered) return;
	for (let i = 0; i < listeners.length; i++) {
		try {
			listeners[i]();
		} catch (err) {
			console.error('[render] covered-moment listener failed:', err);
		}
	}
}

/** fn() runs in every frame in which the view becomes covered. */
export function onViewCovered(fn) {
	listeners.push(fn);
}

/** @param {(() => void) | null} fn starts one world fade (UI-08) */
export function setCoverRequester(fn) {
	requester = typeof fn === 'function' ? fn : null;
}

/** @returns {boolean} whether a requester exists and was called */
export function requestCover() {
	if (!requester) return false;
	try {
		requester();
		return true;
	} catch (err) {
		console.error('[render] cover request failed:', err);
		return false;
	}
}
