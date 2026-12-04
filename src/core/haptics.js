/**
 * @file Controller haptics (owner: xr-interaction-engineer).
 *
 * Reads the input source that src/core/xr.js stores on the controller
 * object (the ONE central `connected` handler). Whether a pulse is
 * actually felt can only be checked on the headset (docs/agent/
 * DEVICE_CHECKS.md, DC-UI-09) - never assume it. UI_RULES UI-72: a pulse
 * is never the only cue; the lesson is complete without haptics.
 *
 * API:
 *   pulse(controller, strength, durationMs) -> boolean   (unchanged)
 *   haptic(event, controller, progress?)    -> boolean   one row of HAPTICS
 *   hapticAll(event, controllers)           -> number    every tracked one
 *   getHapticCounts()                       requested pulses per event (dev)
 */

/**
 * The haptic table of UI_RULES (UI-72). Strength 0-1, length ms. `hold` is
 * pulsed every 100 ms from 0.2 to 0.6 with the progress; `double` sends a
 * second pulse 120 ms later.
 */
export const HAPTICS = {
	hover: { strength: 0.2, ms: 15 },
	press: { strength: 0.6, ms: 50 },
	detent: { strength: 0.8, ms: 40 },
	hold: { strength: 0.2, strengthEnd: 0.6, ms: 30, everyMs: 100 },
	complete: { strength: 0.6, ms: 40, double: 120 },
	calm: { strength: 0.4, ms: 60 },
	continueReady: { strength: 0.4, ms: 60 },
};

/** UI-66: at most 4 hover pulses per second per hand. */
const HOVER_MIN_GAP_MS = 250;
/** UI-72: no single pulse longer than 100 ms. */
const MAX_PULSE_MS = 100;

const counts = {};
const lastHover = new WeakMap();
const lastHold = new WeakMap();

function actuatorOf(controllerObject) {
	const source = controllerObject && controllerObject.userData.xrInputSource;
	const gamepad = source && source.gamepad;
	const actuator =
		gamepad && gamepad.hapticActuators && gamepad.hapticActuators[0];
	return actuator && typeof actuator.pulse === 'function' ? actuator : null;
}

/**
 * @param {object|null} controllerObject a ray or grip space from
 *   `renderer.xr.getController(i)` / `getControllerGrip(i)`
 * @param {number} [strength] 0..1
 * @param {number} [durationMs]
 * @returns {boolean} true when a pulse was requested from an actuator
 */
export function pulse(controllerObject, strength = 0.5, durationMs = 40) {
	const actuator = actuatorOf(controllerObject);
	if (!actuator) return false;
	const result = actuator.pulse(
		Math.min(1, Math.max(0, strength)),
		Math.min(MAX_PULSE_MS, durationMs),
	);
	if (result && typeof result.catch === 'function') result.catch(() => {});
	return true;
}

/**
 * One row of the table for one controller (null = mouse: nothing).
 * @param {keyof HAPTICS} event
 * @param {object|null} controllerObject
 * @param {number} [progress] 0..1 for `hold`
 */
export function haptic(event, controllerObject, progress = 0) {
	const row = HAPTICS[event];
	if (!row || !controllerObject) return false;
	const now = performance.now();
	if (event === 'hover') {
		const last = lastHover.get(controllerObject) || -Infinity;
		if (now - last < HOVER_MIN_GAP_MS) return false;
		lastHover.set(controllerObject, now);
	}
	let strength = row.strength;
	if (event === 'hold') {
		const last = lastHold.get(controllerObject) || -Infinity;
		if (now - last < row.everyMs) return false;
		lastHold.set(controllerObject, now);
		strength = row.strength + (row.strengthEnd - row.strength) * Math.min(1, Math.max(0, progress));
	}
	const sent = pulse(controllerObject, strength, row.ms);
	if (sent) {
		counts[event] = (counts[event] || 0) + 1;
		if (row.double)
			setTimeout(() => {
				if (pulse(controllerObject, strength, row.ms))
					counts[event] = (counts[event] || 0) + 1;
			}, row.double);
	}
	return sent;
}

/** One row for every tracked controller (e.g. "continue" ready, UI-25). */
export function hapticAll(event, controllerObjects) {
	let n = 0;
	for (const c of controllerObjects) if (c && c.visible && haptic(event, c)) n++;
	return n;
}

export function getHapticCounts() {
	return { ...counts };
}
