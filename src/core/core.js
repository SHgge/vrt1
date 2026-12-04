/**
 * @file One entry point for the comfort and input layer (owner:
 * xr-interaction-engineer). src/index.js (main session, wave 2B) and the
 * dev scenes start it once and call `updateCore` once per frame, BEFORE
 * the lesson, the simulation and the audio read the session state, and
 * before `renderer.render`.
 *
 *   const core = startCore({ renderer, scene, camera, player, cockpit,
 *     container: renderer.domElement });
 *   // frame loop:
 *   updateCore(delta);
 *
 * Order inside a frame: input (rays, presses, face buttons) -> session
 * state (watchdog feed, forced calm, resume hold) -> placement -> fades
 * (world fade, calm glass, veil) -> run clocks of authored animations
 * (src/core/run-clock.js, UI-22) -> registered updaters (control bar,
 * dials, catheter controls).
 */
import { InteractionSystem, getInteractionSystem } from './interactions.js';
import { startPlacement, updatePlacement } from './placement.js';
import { startSessionState, updateSessionState } from './session-state.js';
import { updateFades } from './fade.js';
import { updateRunClocks } from './run-clock.js';

let core = null;
const updaters = [];

/**
 * @param {{ renderer: object, scene: object, camera: object, player: object,
 *   cockpit?: object, container?: HTMLElement }} options
 * @returns {{ interactions: InteractionSystem, addUpdater: (fn: (delta: number, now: number) => void) => void }}
 */
export function startCore({ renderer, scene, camera, player, cockpit = null, container = null }) {
	if (core) return core;
	startSessionState({ renderer });
	startPlacement({ renderer, player, cockpit, camera });
	const interactions =
		getInteractionSystem() ||
		new InteractionSystem({
			renderer,
			camera,
			scene,
			container: container || renderer.domElement,
		});
	core = {
		interactions,
		addUpdater(fn) {
			updaters.push(fn);
		},
	};
	return core;
}

/** Once per frame. `delta` in seconds; long frames are clamped inside. */
export function updateCore(delta) {
	if (!core) return;
	const now = performance.now() / 1000;
	const input = core.interactions;
	input.update();
	updateSessionState(now, { controllers: input.trackedControllerCount() });
	updatePlacement(delta);
	updateFades(delta);
	updateRunClocks(delta);
	for (let i = 0; i < updaters.length; i++) updaters[i](delta, now);
}
