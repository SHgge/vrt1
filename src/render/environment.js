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
 * T-008 (Update 02, D-036, D-040; ART_BIBLE V.1.3, V.3.2, V.4.5, V.9.4;
 * UI_RULES UI-147; render review V02 addendum B): one world per LEVEL of
 * the u02 route, all in the same scene and the same one fog:
 *   - 'body' (L0, the bright room with the standing body), 'chest' (L1,
 *     studio cove), 'lad' (L2, studio cove), 'cutaway' (L3, studio cove):
 *     the room fog (near 60, far 120: nothing hazed; fog amount 1 so the
 *     world fade reaches every world material), clear and fog colour Dusk
 *     Blue #2A3B4E (D-054, T-010; was the deep slate #1D2733 of D-048, and
 *     Room Mist #DAD6CE before that), foveation 0 (still, text-bearing
 *     stages). The 'bright' flag names the
 *     room-LIT levels (the stock room rig), no longer a light backdrop.
 *     Separate ids with equal values today so a level can be tuned
 *     without an API change.
 *   - 'ride' (L4): the artery haze of src/bio/haze.js (3 -> 20 m, Blood
 *     Haze; UI-147: complete fog never nearer than 20 m, ART V.4.5), and
 *     foveation 'ride' (0.5 until DC-V02-R2; src/render/foveation.js).
 *   - Fade colours by PAIR (`fadeColorBetween`): between two bright levels
 *     Room Mist (ART V.3.2, V.9.4.4: no bright-dark-bright pumping); bright
 *     <-> ride (or <-> 'inside', the built 20,000x wall stations) Dusk Calm
 *     (D-054; route U keeps Glass Calm); ride <-> 'inside' null = fade.js's
 *     own Blood Haze.
 *   - Calm-glass colour by WORLD (`calmColor`, D-054): the route V worlds
 *     (L0-L4) write Dusk Calm into the one shared calm-glass colour
 *     (src/core/fade.js `WORLD_MIX_UNIFORMS.uCalmGlassColor`, mirrored into
 *     src/render/fog.js CALM_MIX); 'room' / 'inside' (route U, the live
 *     scenes) write Glass Calm, the colour it boots with, so their look is
 *     unchanged. Written in the same covered frame as the fog, no allocation.
 *   - Exposure and the two stock lights are NOT per level (rule R-L): the
 *     u02 route sets them ONCE at boot, before the warm-up.
 *
 * Nothing here allocates after load; `applyEnvironment` may run in the
 * covered frame of a fade.
 */
import { CALM_MIX, setCalmMix } from './fog.js';
import { isViewCovered, onViewCovered } from './cover.js';
import { HAZE } from '../bio/haze.js';
import { WORLD_MIX_UNIFORMS } from '../core/fade.js';
import { requestFoveation } from './foveation.js';

/** Glass Calm (ART C.3): the neutral dark of the calm glass and the fade
 *  colour of every room <-> inside change (ART K.1.3). */
export const GLASS_CALM = 0x2c2a2e;

/** Room fog (ART K.1.3, render plan section 3): hazes nothing in the room. */
export const ROOM_FOG = Object.freeze({ near: 60, far: 120 });

/** Route V backdrop, "Dusk Blue" (D-054, V4-DESIGN-SPEC 4.2; was the deep
 *  slate #1D2733 of D-048): the clear AND fog colour of the room-lit levels
 *  L0-L3 of the u02 route. L* about 24 (B.2: never black), lighter and
 *  calmer than the slate while the glass body's light rim (L* about 60)
 *  still stands at about 3.6:1 against it (WCAG 1.4.11 floor 3:1; the
 *  slate gave 4.8:1). The far tree at L1 / L2 fades into it through the
 *  fog; src/core/u02-room.js reads it for the floor pool's rim. Route U /
 *  Update 01 ('room', 'inside') does not read it. The name is kept (xr
 *  imports it). */
export const ROUTE_V_SLATE = 0x2a3b4e;

/** Room Mist (ART V.1.4, V.3.2, V.11.1): the fade colour between two
 *  room-lit levels of the u02 route (L0 <-> L1 <-> L2 <-> L3). D-054: the
 *  measured mean of the dusk views, about #2F4053 (was #222C38 on the
 *  slate, D-048; #DAD6CE in the light room, D-038), the same brightness as
 *  Dusk Calm (bright level <-> ride), so no fade pumps. One constant,
 *  changed here only. */
export const ROOM_MIST = 0x2f4053;

/** Dusk Calm (D-054, V4-DESIGN-SPEC 4.2): route V's calm glass and its
 *  bright level <-> ride fade colour, the same brightness as Room Mist.
 *  Route V ONLY: 'room' / 'inside' (route U, the live scenes) keep
 *  `GLASS_CALM`. */
export const DUSK_CALM = 0x313e4c;

/** Room-lit levels of the u02 route: one entry, four ids. */
const BRIGHT_LEVEL = Object.freeze({
	fogColor: ROUTE_V_SLATE,
	fogNear: ROOM_FOG.near,
	fogFar: ROOM_FOG.far,
	background: ROUTE_V_SLATE,
	foveation: 'still',
	fadeColor: DUSK_CALM,
	calmColor: DUSK_CALM,
	bright: true,
});

/**
 * One entry per world. `fogColor` / `background` are sRGB hex values;
 * `foveation` a kind of src/render/foveation.js; `fadeColor` the colour of
 * a world fade that CROSSES into this world from the other one (UI-08; ART
 * K.1.3: Glass Calm both ways; src/core/fade.js sets the colour);
 * `calmColor` the calm-glass colour while this world is shown (header). Fades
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
		calmColor: GLASS_CALM,
	}),
	inside: Object.freeze({
		fogColor: HAZE.farColor,
		fogNear: HAZE.near,
		fogFar: HAZE.far,
		background: HAZE.farColor,
		foveation: 'artery',
		fadeColor: GLASS_CALM,
		calmColor: GLASS_CALM,
	}),
	// Update 02 levels (header): L0-L3 bright, L4 the ride.
	body: BRIGHT_LEVEL,
	chest: BRIGHT_LEVEL,
	lad: BRIGHT_LEVEL,
	cutaway: BRIGHT_LEVEL,
	ride: Object.freeze({
		fogColor: HAZE.farColor,
		fogNear: HAZE.near,
		fogFar: HAZE.far,
		background: HAZE.farColor,
		foveation: 'ride',
		fadeColor: DUSK_CALM,
		calmColor: DUSK_CALM,
	}),
});

/** Update 02 level -> environment id (ART_BIBLE V.9.4.1 numbering). */
export const LEVEL_ENVIRONMENT = Object.freeze({
	L0: 'body',
	L1: 'chest',
	L2: 'lad',
	L3: 'cutaway',
	L4: 'ride',
});

/**
 * Colour of a world fade from one environment to another (sRGB hex), or
 * null for fade.js's default (Blood Haze, a fade that stays inside the
 * blood). For src/core/fade.js callers; no allocation.
 *   both bright (L0-L3)            -> Room Mist
 *   'inside' <-> 'ride', 'inside' <-> 'inside'      -> null (Blood Haze)
 *   a bright level <-> 'inside' / 'ride'             -> Dusk Calm (route V)
 *   anything with 'room' (Update 01) and the rest   -> Glass Calm
 *
 * @param {string} fromId
 * @param {string} toId
 * @returns {number|null}
 */
export function fadeColorBetween(fromId, toId) {
	const a = ENVIRONMENTS[fromId];
	const b = ENVIRONMENTS[toId];
	if (!a || !b) return GLASS_CALM;
	if (a.bright && b.bright) return ROOM_MIST;
	if (
		(fromId === 'inside' || fromId === 'ride') &&
		(toId === 'inside' || toId === 'ride')
	)
		return null;
	if ((a.bright || b.bright) && fromId !== 'room' && toId !== 'room')
		return DUSK_CALM;
	return GLASS_CALM;
}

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
	// Calm-glass colour (header, D-054): the shared uniform and the fog
	// chunk's mirror, amount untouched. Unchanged hex -> no write at all.
	const calm = WORLD_MIX_UNIFORMS.uCalmGlassColor.value;
	if (calm.getHex() !== env.calmColor) {
		calm.setHex(env.calmColor);
		setCalmMix(CALM_MIX[3], calm);
	}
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
 * @param {'room'|'inside'|'body'|'chest'|'lad'|'cutaway'|'ride'} id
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
