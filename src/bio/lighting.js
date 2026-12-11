/**
 * @file The declared light of the artery scenes (owner: cell-lookdev-artist).
 *
 * ART_BIBLE B.1 / B.2: one lamp carried by the cockpit (a directional
 * light from above and behind the student's right shoulder, pointing
 * forward and about 25 degrees down), one hemisphere fill (ground = the
 * pale wall, sky = the dim red stream), no shadows, no environment map.
 * The hand-written bio materials evaluate this rig themselves (no loop over
 * scene lights, R3 Q5 route 2), from the SHARED uniform objects below: one
 * object per uniform, referenced by every bio material, so a value set
 * here reaches every program without a recompile.
 *
 * The stock materials (cockpit) use the scene's one DirectionalLight and
 * one HemisphereLight (PB C row 16), owned by src/render; `lampDirection()`
 * gives the same direction for them.
 */
import * as THREE from 'three';

import { PALETTE, linearColor } from './palette.js';

/** Direction the lamp light TRAVELS in the seat frame (seat forward = -Z,
 *  right = +X): forward, about 25 degrees down, a little to the left
 *  because it comes from over the right shoulder (ART B.2; hyp.). */
const LAMP_TRAVEL = new THREE.Vector3(
	-0.28,
	-Math.sin((25 * Math.PI) / 180),
	-0.9,
).normalize();

/** Look-dev intensities (hyp.; L-3, L-12 decide). */
const LAMP_INTENSITY = 1.1;
const GROUND_FILL = 0.34;
const SKY_FILL = 0.3;

/**
 * Uniforms shared by reference between every bio material.
 * uLampDir      unit vector TOWARDS the lamp, world space
 * uLampColor    Lamp White x intensity, linear
 * uGroundColor  wall bounce (Wall Milk), linear, already scaled
 * uSkyColor     stream glow (Blood Haze), linear, already scaled
 * uUpDir        wall normal at the seat (the hemisphere's "up")
 * uHeadPos      live head position, world (near dissolve, UI-07); the
 *               owner of the frame loop sets it once per frame
 */
export const BIO_SHARED = {
	uLampDir: { value: LAMP_TRAVEL.clone().negate() },
	uLampColor: {
		value: linearColor(PALETTE.lampWhite).multiplyScalar(LAMP_INTENSITY),
	},
	uGroundColor: {
		value: linearColor(PALETTE.wallMilk).multiplyScalar(GROUND_FILL),
	},
	uSkyColor: {
		value: linearColor(PALETTE.bloodHaze).multiplyScalar(SKY_FILL),
	},
	uUpDir: { value: new THREE.Vector3(0, 1, 0) },
	/** T-009: the lit plasma round a cell shining through its thin centre
	 *  (cell-material.js back term; 0 except in the ride preset). */
	uHazeBack: { value: 0 },
	/** T-009 ride haze (BIO_RIDE_HAZE): x glow fall-off power round seat
	 *  forward, y sine of the glow centre's elevation, z haze factor
	 *  overhead, w glow strength (0 = off: every other world) */
	uRideSky: { value: new THREE.Vector4(1, 1, 1, 0) },
	/** the glow colour, in the fog colour's on-screen values (raw sRGB) */
	uRideGlow: { value: new THREE.Color() },
	uHeadPos: { value: new THREE.Vector3(0, 1.2, 0) },
};

/** The direction the lamp light travels (for a stock DirectionalLight:
 *  place it at `-lampDirection() * d` looking at the origin). */
export function lampDirection(target = new THREE.Vector3()) {
	return target.copy(LAMP_TRAVEL);
}

/** GLSL declarations of the shared rig (every bio fragment shader). */
export const BIO_LIGHT_PARS = /* glsl */ `
uniform vec3 uLampDir;
uniform vec3 uLampColor;
uniform vec3 uGroundColor;
uniform vec3 uSkyColor;
uniform vec3 uUpDir;
uniform float uHazeBack;
`;

/* ------------------------------------------------------------------ */
/* The model room (Update 01, ART_BIBLE K.1.3): the SAME two lights,    */
/* daylight values. Declared once here for the stock room materials,    */
/* the hand-written exhibit programs and the bio cell rig.              */
/* ------------------------------------------------------------------ */

/** Direction TOWARDS the window key in the seat frame: from the window on
 *  the student's left (the window spans yaw -40..-75 from E; seen from the
 *  exhibits at D 1.55-1.80 it lies almost straight to their left), about
 *  32 degrees above horizontal (K.1.3; hyp. until the sheet and DC-UI-28). */
const ROOM_KEY_TOWARDS = new THREE.Vector3(-0.8, 0.56, -0.12).normalize();

/**
 * Room light table (K.1.3, K.1.5). `key` / `fill` are the values the
 * hand-written programs use directly (lit = albedo x (key x n.l + fill));
 * `stock` holds the intensities for three.js's physically based stock
 * lights (r165: irradiance x albedo / pi, so x pi gives the same level).
 */
export const ROOM_LIGHT = Object.freeze({
	keyTowards: ROOM_KEY_TOWARDS,
	keyColor: 0xfff6ea, // Daylight
	key: 0.78,
	sky: 0xe8e6e1, // Ceiling Bounce
	ground: 0x8c857b, // Floor Bounce
	fill: 0.52,
	stock: Object.freeze({ key: 0.78 * Math.PI, hemi: 0.52 * Math.PI }),
	// Fog, fade colour and background of the room (near 60, far 120,
	// Glass Calm #2C2A2E; K.1.3) are applied by src/render/environment.js
	// (ENVIRONMENTS.room): one source, not repeated here.
});

/**
 * Uniforms shared by reference between the room's hand-written programs
 * (cutaway `Bio_TreatmentModel` instances, `Bio_HeartModel`): daylight,
 * fixed. They never switch: these programs are drawn only in the room.
 *   uKeyDir      unit vector TOWARDS the key (world = seat frame)
 *   uKeyColor    Daylight x key, linear
 *   uSkyColor    Ceiling Bounce x fill, linear (hemisphere up)
 *   uGroundColor Floor Bounce x fill, linear (hemisphere down)
 */
export const ROOM_SHARED = {
	uKeyDir: { value: ROOM_KEY_TOWARDS.clone() },
	uKeyColor: { value: linearColor(ROOM_LIGHT.keyColor).multiplyScalar(ROOM_LIGHT.key) },
	uSkyColor: { value: linearColor(ROOM_LIGHT.sky).multiplyScalar(ROOM_LIGHT.fill) },
	uGroundColor: { value: linearColor(ROOM_LIGHT.ground).multiplyScalar(ROOM_LIGHT.fill) },
};

/** The inside values of BIO_SHARED, kept to switch back (no allocation). */
const INSIDE = {
	lampDir: BIO_SHARED.uLampDir.value.clone(),
	lamp: BIO_SHARED.uLampColor.value.clone(),
	ground: BIO_SHARED.uGroundColor.value.clone(),
	sky: BIO_SHARED.uSkyColor.value.clone(),
};
const ROOM_FOR_CELLS = {
	lamp: linearColor(ROOM_LIGHT.keyColor).multiplyScalar(ROOM_LIGHT.key * 1.1),
	ground: linearColor(ROOM_LIGHT.ground).multiplyScalar(ROOM_LIGHT.fill),
	sky: linearColor(ROOM_LIGHT.sky).multiplyScalar(ROOM_LIGHT.fill),
};

/**
 * Room moods (D-054 (4), V4-DESIGN-SPEC 4.4; ART_BIBLE V.14.5). 'day' is the
 * Update 01 daylight above (every route but V); 'v4' route V only: a warmer
 * key ("Warm Day" #FFEEDB, +10 %), a cool sky fill (#DCE6F0, evening sky)
 * and a warm floor bounce (#8F8273). The palette's lit values stay defined
 * against the daylight (model-material litReference): the tissue's colour
 * difference under 'v4' is <= 1.4 dE2000 (section and close-up, measured).
 */
export const ROOM_MOODS = Object.freeze({
	day: Object.freeze({ keyColor: ROOM_LIGHT.keyColor, key: ROOM_LIGHT.key, sky: ROOM_LIGHT.sky, ground: ROOM_LIGHT.ground }),
	v4: Object.freeze({ keyColor: 0xffeedb, key: ROOM_LIGHT.key * 1.1, sky: 0xdce6f0, ground: 0x8f8273 }),
});
let mood = ROOM_MOODS.day;
let preset = '';
const stock = { key: null, hemi: null };

/**
 * Sets the room mood: the room programs (ROOM_SHARED: section, close-up,
 * heart model), the bio cell rig's room values and the two stock lights
 * (if applyRoomStockLights has run). Route V calls it ONCE at boot
 * (src/bio/body.js createBody: 'v4'); never in a swap frame (render R-L).
 * No allocation after the first call per mood. @param {'day'|'v4'} id
 */
export function setRoomMood(id) {
	mood = ROOM_MOODS[id] || ROOM_MOODS.day;
	const c = (hex, k, out) => out.setHex(hex, THREE.SRGBColorSpace).multiplyScalar(k);
	c(mood.keyColor, mood.key, ROOM_SHARED.uKeyColor.value);
	c(mood.sky, ROOM_LIGHT.fill, ROOM_SHARED.uSkyColor.value);
	c(mood.ground, ROOM_LIGHT.fill, ROOM_SHARED.uGroundColor.value);
	c(mood.keyColor, mood.key * 1.1, ROOM_FOR_CELLS.lamp);
	c(mood.sky, ROOM_LIGHT.fill, ROOM_FOR_CELLS.sky);
	c(mood.ground, ROOM_LIGHT.fill, ROOM_FOR_CELLS.ground);
	if (preset === 'room') setBioLightPreset('room');
	if (stock.key || stock.hemi) applyRoomStockLights(stock.key, stock.hemi);
}

/**
 * The ride's haze by direction (T-009, D-046 (3); ART_BIBLE V.11). Included
 * by the cell and wall fragments AFTER `fog_pars_fragment`; with the ride
 * rig only (uRideSky.w > 0). The pod lamp's light scattered in the plasma
 * ahead: a soft, broad glow round the vanishing point (the far lining fades
 * into it, so the far end is hidden in lit haze), Blood Haze (the fog colour)
 * away from it, a little darker overhead - a gradient, never
 * a shaft, ray or beam (bio 2026-12-09 part 2.4), steady (no pulse, part
 * 2.1). `bioRideSky(d)` is the haze seen along the world direction d (seat
 * forward -Z, up +Y): the ride's sky (wall.js) draws it. `bioRideHaze(c, p)`
 * pre-compensates a fragment at world point p before the fog chunk so that
 * the fog's mix ends exactly at bioRideSky instead of the flat fog colour
 * (mix(c', F, f) = mix(c, S, f) for c' = c + f / (1 - f) (S - F)): far cells
 * and the far lining dissolve INTO the glow, never stand in it as flat dark
 * cut-outs; `bioRideFog()` lets the cells (alpha-to-coverage) fade out in
 * the last of the haze, where no pre-compensation can reach. Same distance, strength and amount as the fog chunk
 * (src/render/fog.js); the world fade and the calm glass after it stay exact.
 */
export const BIO_RIDE_HAZE = /* glsl */ `
#if defined( USE_FOG ) && defined( BIO_HAZE ) && ! defined( FOG_EXP2 )
uniform vec4 uRideSky;
uniform vec3 uRideGlow;
vec3 bioRideSky( vec3 d ) {
	float a = max( - d.z, 0.0 );
	float g = pow( a, uRideSky.x ) * exp( -8.0 * ( d.y - uRideSky.y ) * ( d.y - uRideSky.y ) );
	vec3 s = fogColor * mix( 1.0, uRideSky.z, smoothstep( 0.05, 0.95, d.y ) * ( 1.0 - 0.5 * a ) );
	return mix( s, uRideGlow, clamp( g * uRideSky.w, 0.0, 1.0 ) );
}
float bioRideFog() {
	float f = smoothstep( fogNear, fogFar, length( vFogPosition ) );
	return uRideSky.w > 0.0 ? ( 1.0 - pow( 1.0 - f, uHazeStrength ) ) * uFogAmount : 0.0;
}
vec3 bioRideHaze( vec3 c, vec3 p ) {
	float f = bioRideFog();
	return c + min( f / max( 1.0 - f, 1e-3 ), 40.0 ) * ( bioRideSky( normalize( p - cameraPosition ) ) - fogColor );
}
#else
vec3 bioRideSky( vec3 d ) { return vec3( 0.0 ); }
float bioRideFog() { return 0.0; }
vec3 bioRideHaze( vec3 c, vec3 p ) { return c; }
#endif
`;

/** The ride's light (T-009, D-046 (3); ART_BIBLE V.11; bio 2026-12-09
 *  part 2.4: the pod lamp only, no shafts): the SAME pod lamp (direction of
 *  B.2, a little softer and warmer), a brighter warm fill from the lamp-lit
 *  plasma above (uSkyColor, the colour of RIDE_SKY's haze in wall.js) and
 *  the rose lining below, and `uHazeBack`: that lit plasma shining through
 *  every cell's thin centre from behind, so a red cell reads translucent
 *  (centre paler, rim deeper) and round instead of flat under a headlamp. */
const RIDE = {
	lamp: linearColor(0xffe6cf).multiplyScalar(0.95),
	ground: linearColor(0xe9c3b4).multiplyScalar(0.36),
	sky: linearColor(0xc8553a).multiplyScalar(0.42),
	hazeBack: 1.6,
	// BIO_RIDE_HAZE: glow colour (sRGB), fall-off power round seat forward,
	// sine of the glow centre's elevation (a band about +-20 degrees high
	// round the vanishing point: the far lining dissolves into it), overhead
	// factor, strength
	glow: 0xc8553a,
	skyShape: [2.2, 0.04, 0.5, 0.75],
};

/**
 * Writes the bio cell rig (BIO_SHARED, used by every cell and tissue
 * program) for the room or back for the inside. Call ONLY in the covered
 * frame of a world fade (K.1.3), together with the stock lights
 * (`applyRoomStockLights`). No allocation, no compile.
 * @param {'room'|'inside'|'ride'} id
 */
export function setBioLightPreset(id) {
	preset = id;
	const u = BIO_SHARED;
	u.uHazeBack.value = id === 'ride' ? RIDE.hazeBack : 0;
	// raw sRGB values: the fog chunk mixes after the output conversion, and
	// the fog colour shows on screen as its hex (measured), so the glow is
	// given in the same values
	u.uRideGlow.value.setHex(RIDE.glow, THREE.LinearSRGBColorSpace);
	u.uRideSky.value.fromArray(RIDE.skyShape);
	if (id !== 'ride') u.uRideSky.value.w = 0;
	if (id === 'ride') {
		u.uLampDir.value.copy(INSIDE.lampDir);
		u.uLampColor.value.copy(RIDE.lamp);
		u.uGroundColor.value.copy(RIDE.ground);
		u.uSkyColor.value.copy(RIDE.sky);
	} else if (id === 'room') {
		u.uLampDir.value.copy(ROOM_KEY_TOWARDS);
		u.uLampColor.value.copy(ROOM_FOR_CELLS.lamp);
		u.uGroundColor.value.copy(ROOM_FOR_CELLS.ground);
		u.uSkyColor.value.copy(ROOM_FOR_CELLS.sky);
	} else {
		u.uLampDir.value.copy(INSIDE.lampDir);
		u.uLampColor.value.copy(INSIDE.lamp);
		u.uGroundColor.value.copy(INSIDE.ground);
		u.uSkyColor.value.copy(INSIDE.sky);
	}
}

/**
 * Sets the scene's one DirectionalLight and one HemisphereLight to the
 * room values (render owns the lights; this is the art table applied).
 * Call ONCE at boot (render rule R-L): never in a swap frame - the stock
 * lights also light the cockpit. The light count never changes (program
 * key). No allocation.
 * @param {THREE.DirectionalLight} key
 * @param {THREE.HemisphereLight} hemi
 */
export function applyRoomStockLights(key, hemi) {
	stock.key = key;
	stock.hemi = hemi;
	if (key) {
		key.color.setHex(mood.keyColor);
		key.intensity = mood.key * Math.PI;
		key.position.copy(ROOM_KEY_TOWARDS).multiplyScalar(5);
		if (key.target) {
			key.target.position.set(0, 0, 0);
			key.target.updateMatrixWorld();
		}
	}
	if (hemi) {
		hemi.color.setHex(mood.sky);
		hemi.groundColor.setHex(mood.ground);
		hemi.intensity = ROOM_LIGHT.stock.hemi;
		hemi.position.set(0, 1, 0);
	}
}
