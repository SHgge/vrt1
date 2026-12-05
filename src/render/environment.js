/**
 * @file World environments: the fog values, clear colour, foveation kind and
 * fade colour of each WORLD the student can be in (owner:
 * quest-render-engineer; colours: ART_BIBLE K.1.3, C.3 and B.2,
 * cell-lookdev-artist).
 *
 * T-007 (Update 01, D-018, D-024 (3)): the model room is Scene 0, the place
 * the student returns to, and the room of Scene 4. PERF_BUDGET part C rows 4,
 * 15 and 16; render plan U01 section 3 and its addendum:
 *   - ONE `THREE.Fog` (src/render/fog.js createSceneFog); a world change
 *     writes only its colour, near and far (the fog TYPE is in the program
 *     key). Room: near 60 m, far 120 m (ART K.1.3): no room fragment is
 *     hazed, while every room material keeps `fog: true` and fog amount 1,
 *     so the world fade and the calm glass reach it.
 *   - Written ONLY at a covered moment (src/render/cover.js: the world or
 *     full fade complete): in a running session `applyEnvironment` holds a
 *     change until the view is covered. Foveation goes through
 *     src/render/foveation.js, which applies it in that same covered frame.
 *   - Lights are NOT switched here. The two stock lights (hemisphere + key,
 *     part C row 16) are ONE rig for the whole lesson, set ONCE at boot
 *     before the warm-up (the art's room values, src/bio/lighting.js), never
 *     at a world swap: they light the cockpit too, and the cockpit must not
 *     change at a swap (ART K.1.8, UI-08). The bio programs read their own
 *     rig `BIO_SHARED`, which src/bio switches between the inside lamp and
 *     the room daylight in the same covered frame as `applyEnvironment`
 *     (docs/agent/tasks/T-007-api-render.md). Exposure
 *     (`toneMappingExposure`) never changes at run time, for the same
 *     reason.
 *
 * Nothing here allocates after load; `applyEnvironment` may run in the
 * covered frame of a fade.
 */
import { isViewCovered, onViewCovered } from './cover.js';
import { HAZE } from '../bio/haze.js';
import { requestFoveation } from './foveation.js';

/** Glass Calm (ART C.3): the neutral dark of the calm glass and the fade
 *  colour of every room <-> inside change (ART K.1.3). */
export const GLASS_CALM = 0x2c2a2e;

/** Room fog (ART K.1.3, render plan section 3): hazes nothing in the room. */
export const ROOM_FOG = Object.freeze({ near: 60, far: 120 });

/**
 * One entry per world. `fogColor` / `background` are sRGB hex values;
 * `foveation` a kind of src/render/foveation.js; `fadeColor` the colour of
 * a world fade that CROSSES into this world from the other one (UI-08; ART
 * K.1.3: Glass Calm both ways; src/core/fade.js sets the colour). Fades
 * that stay inside (Scene 1 -> 2 -> 3) keep Blood Haze, fade.js's default.
 * - room: the model room (Scenes 0 and 5, Scene 4 on the cutaway, every
 *   return from inside). Closed (part C row 14), so the clear colour is
 *   never seen; Glass Calm keeps a gap from flashing.
 * - inside: the artery (Scenes 1-3), the haze of src/bio/haze.js. Scenes
 *   that change near / far inside (dial marks) still do so at covered
 *   moments.
 */
export const ENVIRONMENTS = Object.freeze({
	room: Object.freeze({
		fogColor: GLASS_CALM,
		fogNear: ROOM_FOG.near,
		fogFar: ROOM_FOG.far,
		background: GLASS_CALM,
		foveation: 'still',
		fadeColor: GLASS_CALM,
	}),
	inside: Object.freeze({
		fogColor: HAZE.farColor,
		fogNear: HAZE.near,
		fogFar: HAZE.far,
		background: HAZE.farColor,
		foveation: 'artery',
		fadeColor: GLASS_CALM,
	}),
});

let current = null;
let pendingScene = null;
let pendingId = null;
let presenting = () => false;

/**
 * Lets `applyEnvironment` know whether a session runs. Called once by
 * src/render/renderer.js createRenderer.
 * @param {import('three').WebGLRenderer} renderer
 */
export function bindEnvironmentRenderer(renderer) {
	presenting = () => !!(renderer && renderer.xr && renderer.xr.isPresenting);
}

function write(scene, id) {
	const env = ENVIRONMENTS[id];
	if (scene.fog) {
		scene.fog.color.setHex(env.fogColor);
		scene.fog.near = env.fogNear;
		scene.fog.far = env.fogFar;
	}
	if (scene.background && scene.background.isColor)
		scene.background.setHex(env.background);
	requestFoveation(env.foveation);
	current = id;
}

function flush() {
	if (pendingId === null) return;
	const scene = pendingScene;
	const id = pendingId;
	pendingScene = null;
	pendingId = null;
	write(scene, id);
}
onViewCovered(flush);

/**
 * Sets a world's fog colour / near / far and clear colour, and asks for its
 * foveation. Applied at once before a session or while the view is
 * covered; in a running session with the view not (yet) covered it is HELD
 * and written in the frame the view becomes covered (src/render/cover.js
 * `onViewCovered`, before that frame renders). So it may be called from a
 * world fade's swap callback (src/core/fade.js runs the swap in the first
 * complete frame, just BEFORE its sinks mark the view covered). A later call
 * replaces a held one. No allocation.
 *
 * @param {import('three').Scene} scene with the one `THREE.Fog`
 * @param {'room'|'inside'} id
 * @returns {'applied'|'held'|null} null when the id is unknown
 */
export function applyEnvironment(scene, id) {
	if (!ENVIRONMENTS[id] || !scene) {
		console.error(
			`[render] applyEnvironment: unknown environment "${id}" or no scene`,
		);
		return null;
	}
	if (presenting() && !isViewCovered()) {
		pendingScene = scene;
		pendingId = id;
		return 'held';
	}
	pendingScene = null;
	pendingId = null;
	write(scene, id);
	return 'applied';
}

/** @returns {string|null} the environment last written */
export function getEnvironment() {
	return current;
}

/** @returns {string|null} an environment held for the next covered frame */
export function getPendingEnvironment() {
	return pendingId;
}
