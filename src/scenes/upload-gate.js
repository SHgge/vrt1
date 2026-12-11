/**
 * @file One texture upload per frame for every canvas the lesson redraws
 * (owner: lesson-designer; UI_RULES UI-39, PERF_BUDGET E.5; QA m-1, m-2).
 *
 * The rule: at most ONE canvas upload per frame, and none in the frame in
 * which a world fade starts. The reading panels and the label strip go
 * through the stage's queue (src/scenes/stage.js); the drawn pictures of
 * the read-out slot (src/scenes/picture-slot.js) through `deferUpload`.
 * Both take their one upload from this gate, so a page turn, a strip value
 * and a slot picture that change together are spread over three frames.
 *
 * Every redraw is DEFERRED to the lesson's part of a frame: the scripts run
 * in promise jobs between frames, and a fade a script starts after a redraw
 * in the same job would otherwise share the redraw's frame. `drainUploads`
 * (stage.update, inside the frame) sees the fade that the jobs started and
 * holds every upload of that frame.
 *
 *   takeUpload()          true if this frame's upload is free (and spends it)
 *   deferUpload(key, fn)  fn() runs (redraw + upload) in a frame with a free
 *                         upload; a second call with the same key before it
 *                         ran replaces the first (only the last state draws)
 *   drainDeferred()       stage.update: runs the waiting jobs it may
 *   endUploadFrame()      lesson-app, end of the lesson's frame
 */
import { isWorldFadeRunning } from '../core/fade.js';

let budget = 1;
/** Whether a world fade was running at the end of the previous frame: a
 *  fade running now that was not running then started in this frame. */
let fadeAtEnd = false;
const jobs = new Map(); // key -> fn, in insertion order

function fadeStartFrame() {
	return isWorldFadeRunning() && !fadeAtEnd;
}

/** Spends this frame's upload if it is free. */
export function takeUpload() {
	if (budget <= 0 || fadeStartFrame()) return false;
	budget--;
	return true;
}

/** Whether an upload could go now (without spending it). */
export function uploadFree() {
	return budget > 0 && !fadeStartFrame();
}

export function deferUpload(key, fn) {
	jobs.delete(key);
	jobs.set(key, fn);
}

/** Whether a deferred redraw is still waiting for its frame. */
export function deferredPending() {
	return jobs.size > 0;
}

/** Runs waiting jobs while this frame's upload is free (one at most). */
export function drainDeferred() {
	if (!jobs.size) return;
	for (const [key, fn] of jobs) {
		if (!takeUpload()) return;
		jobs.delete(key);
		fn();
	}
}

export function endUploadFrame() {
	budget = 1;
	fadeAtEnd = isWorldFadeRunning();
}
