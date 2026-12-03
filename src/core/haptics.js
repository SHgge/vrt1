/**
 * @file Controller haptics (owner: xr-interaction-engineer).
 *
 * Reads the input source that src/core/xr.js stores on the controller
 * object. Whether a pulse is actually felt can only be checked on the
 * headset (docs/agent/DEVICE_CHECKS.md) - never assume it.
 */

/**
 * @param {object|null} controllerObject a ray or grip space from
 *   `renderer.xr.getController(i)` / `getControllerGrip(i)`
 * @param {number} [strength] 0..1
 * @param {number} [durationMs]
 * @returns {boolean} true when a pulse was requested from an actuator
 */
export function pulse(controllerObject, strength = 0.5, durationMs = 40) {
	const source = controllerObject && controllerObject.userData.xrInputSource;
	const gamepad = source && source.gamepad;
	const actuator =
		gamepad && gamepad.hapticActuators && gamepad.hapticActuators[0];
	if (!actuator || typeof actuator.pulse !== 'function') return false;
	const result = actuator.pulse(strength, durationMs);
	if (result && typeof result.catch === 'function') result.catch(() => {});
	return true;
}
