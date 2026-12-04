/**
 * @file The clock of an AUTHORED ANIMATION (owner: xr-interaction-engineer).
 *
 * UI_RULES UI-22 (settles `[CONFLICT UI-22]`): an authored animation that
 * was running when the glass went opaque (a time-lapse run of the age dial,
 * a replay stage, the tracer, the wire sliding back, the quiet of S3-05)
 * does NOT go on from its middle. Under the opaque glass the scene is put
 * back to the first frame of the animation; when the glass has cleared,
 * that still first frame is held for >= 1.0 s (session state
 * `animationsHeld`), then the animation plays from its start. Nothing the
 * student did is undone and no step restarts.
 *
 * A run clock does exactly that, so no scene has to:
 *   - it advances only while `getSessionState().animationsHeld` is false
 *     (paused, hidden, or inside the 1.0 s resume hold: no time passes);
 *   - when the session pauses with the run past its first frame, the run
 *     is put back to t = 0 (`onRestart`, then `onFrame(0, 0)`) in the
 *     first frame in which the world cannot be seen: the calm glass is
 *     complete (UI-10, the same condition as a swap) or the session is not
 *     visible. A pause that ends before the glass is complete cannot
 *     happen (the calm panel's targets are inert for 0.5 s, the glass needs
 *     0.3 s), and if it did, the run would simply continue: nothing jumps
 *     in view;
 *   - the frame step is clamped to 1/30 s (a stall never skips a stage).
 *
 * Every run clock is stepped by `updateRunClocks(delta)`, which
 * src/core/core.js calls once per frame after the fades; a scene never
 * ticks one itself. Nothing allocates per frame.
 *
 * API:
 *   createRunClock({ seconds, name, onFrame, onRestart, onDone })
 *     -> clock
 *   clock.start(seconds?) -> Promise<boolean>   (re)starts at t = 0; resolves
 *                                               true at the end, false if
 *                                               cancelled or restarted by a
 *                                               new `start`
 *   clock.cancel()                              stops without `onDone`
 *   clock.finish()                              jumps to the end: `onFrame(
 *                                               seconds, 0)` then `onDone`
 *                                               (the skip path; call it
 *                                               under a fade if the world
 *                                               must not jump in view)
 *   clock.running, clock.t, clock.seconds, clock.restarts, clock.log
 *   updateRunClocks(delta)                      core only
 *   getRunClockReport()                         dev: every clock's state
 */
import { WORLD_MIX_UNIFORMS } from './fade.js';
import { getSessionState } from './session-state.js';

const MAX_STEP_S = 1 / 30;
const clocks = [];

function stamp() {
	return Math.round(performance.now()) / 1000;
}

/**
 * @param {{ seconds?: number, name?: string,
 *   onFrame?: (t: number, dt: number) => void,
 *   onRestart?: () => void,
 *   onDone?: () => void }} options
 */
export function createRunClock({ seconds = 1, name = 'run', onFrame = null, onRestart = null, onDone = null } = {}) {
	let length = seconds;
	let t = 0;
	let running = false;
	let resolveRun = null;
	let restarts = 0;
	const log = [];

	function settle(value) {
		const r = resolveRun;
		resolveRun = null;
		if (r) r(value);
	}

	function push(event) {
		log.push({ t: stamp(), event, at: Math.round(t * 1000) / 1000 });
		if (log.length > 60) log.shift();
	}

	const clock = {
		name,
		log,
		get running() {
			return running;
		},
		get t() {
			return t;
		},
		get seconds() {
			return length;
		},
		get restarts() {
			return restarts;
		},
		start(s) {
			if (Number.isFinite(s) && s >= 0) length = s;
			settle(false);
			t = 0;
			running = true;
			push('start');
			if (onFrame) onFrame(0, 0);
			if (length <= 0) {
				running = false;
				push('done');
				if (onDone) onDone();
				return Promise.resolve(true);
			}
			return new Promise((resolve) => {
				resolveRun = resolve;
			});
		},
		cancel() {
			if (!running) return;
			running = false;
			push('cancel');
			settle(false);
		},
		finish() {
			if (!running) return;
			t = length;
			running = false;
			push('finish');
			if (onFrame) onFrame(length, 0);
			if (onDone) onDone();
			settle(true);
		},
		/** core only (through updateRunClocks). */
		_step(delta, state, glassComplete) {
			if (!running) return;
			if (state.paused) {
				if (t > 0 && (glassComplete || state.visibility !== 'visible')) {
					t = 0;
					restarts++;
					push('restart');
					if (onRestart) onRestart();
					if (onFrame) onFrame(0, 0);
				}
				return;
			}
			if (state.animationsHeld) return;
			const dt = Math.min(Math.max(delta, 0), MAX_STEP_S);
			t = Math.min(length, t + dt);
			if (onFrame) onFrame(t, dt);
			if (t >= length) {
				running = false;
				push('done');
				if (onDone) onDone();
				settle(true);
			}
		},
	};
	clocks.push(clock);
	return clock;
}

/** Once per frame (src/core/core.js, after the fades). */
export function updateRunClocks(delta) {
	if (!clocks.length) return;
	const state = getSessionState();
	const glassComplete = WORLD_MIX_UNIFORMS.uCalmGlass.value >= 0.999;
	for (let i = 0; i < clocks.length; i++) clocks[i]._step(delta, state, glassComplete);
}

/** Dev and audits: the state of every run clock. */
export function getRunClockReport() {
	return clocks.map((c) => ({
		name: c.name,
		running: c.running,
		t: Math.round(c.t * 1000) / 1000,
		seconds: c.seconds,
		restarts: c.restarts,
		log: c.log.slice(-12),
	}));
}
