/**
 * @file The one fog, its chunk patch, and the world-fade / calm-glass mix
 * (owner: quest-render-engineer; haze constants: cell-lookdev-artist,
 * src/bio/haze.js; fade timing: xr-interaction-engineer, src/core/fade.js).
 *
 * docs/agent/PERF_BUDGET.md part C row 15:
 *   - ONE `THREE.Fog` (linear) from boot to exit (`createSceneFog`); its
 *     colour, near and far change only per scene or by ladder step 2, at
 *     covered moments. The fog type is in the program key: never switch it.
 *   - ONE patch of the fog chunks, installed before the first material
 *     compiles (`installFogChunks`, called by createRenderer): the
 *     distance is `length` of the view-space position per fragment
 *     (radial, never the wall distance: AB-04), the two-colour tint of
 *     ART B.2 / D.4 (Plasma Amber near, Blood Haze far), and the
 *     `BIO_HAZE` reddening contract of src/bio/haze.js (`uHazeStrength`).
 *     It carries the same marker as the bio proposal, so
 *     `installHazeChunks()` there becomes a no-op.
 *   - The world fade (UI-08) and the calm glass (UI-13) are made INSIDE the
 *     same fog code, as its last two lines:
 *         colour = mix( colour, uWorldMix.rgb, uWorldMix.a );
 *         colour = mix( colour, uCalmMix.rgb, uCalmMix.a );
 *     the SAME amount for every fragment at every distance, so at 1 every
 *     world pixel has exactly the fade colour. No new program, no blended
 *     layer. Only FOGGED materials take it: cockpit and UI materials set
 *     `fog: false` and stay visible (part C row 15).
 *
 * How the mix reaches every program without per-material code: the two
 * vec4 uniforms hold ONE shared Float32Array each. three.js's uniform
 * cloning copies a typed array by reference (r165 `cloneUniforms`), so the
 * arrays added here to `UniformsLib.fog` and to every `ShaderLib` entry
 * with fog uniforms are the very arrays every fogged stock material and
 * every ShaderMaterial built with `UniformsLib.fog` uploads (once per
 * material per frame, as three.js does for fog). Write them with
 * `setWorldMix` / `setCalmMix` (the fade owner, every frame of a fade).
 */
import * as THREE from 'three';

import { HAZE } from '../bio/haze.js';

/** Same marker as src/bio/haze.js `installHazeChunks` checks. */
const PATCH_MARK = '/* bio-haze-patch */';

/** rgb = fade colour (output space, sRGB), a = amount 0-1. Shared. */
export const WORLD_MIX = new Float32Array(4);
/** rgb = calm-glass colour (sRGB), a = amount 0-1. Shared. */
export const CALM_MIX = new Float32Array(4);

const scratch = new THREE.Color();

function writeMix(target, amount, color) {
	if (color !== undefined && color !== null) {
		if (color.isColor) scratch.copy(color);
		else scratch.setHex(color);
		scratch.getRGB(scratch, THREE.SRGBColorSpace);
		target[0] = scratch.r;
		target[1] = scratch.g;
		target[2] = scratch.b;
	}
	target[3] = amount < 0 ? 0 : amount > 1 ? 1 : amount;
}

/**
 * World fade amount (and colour, optional) for every fogged material.
 * No allocation; call every frame of a fade.
 * @param {number} amount 0-1
 * @param {THREE.Color|number} [color] linear-working Color or a hex (sRGB)
 */
export function setWorldMix(amount, color) {
	writeMix(WORLD_MIX, amount, color);
}

/** Calm-glass amount (and colour, optional); as setWorldMix. */
export function setCalmMix(amount, color) {
	writeMix(CALM_MIX, amount, color);
}

/** Uniform entries, added once to UniformsLib.fog and the ShaderLib. */
const MIX_UNIFORMS = {
	uWorldMix: { value: WORLD_MIX },
	uCalmMix: { value: CALM_MIX },
};

let installed = false;

/** @returns {boolean} whether this module's patch is in place */
export function fogChunksInstalled() {
	return installed;
}

/**
 * Installs the patch. Idempotent; must run before the first material
 * compiles (src/render/renderer.js createRenderer does it).
 */
export function installFogChunks() {
	if (installed) return false;
	if (THREE.ShaderChunk.fog_fragment.includes(PATCH_MARK)) {
		console.error(
			'[render] a fog patch was installed before src/render/fog.js: the world mix is missing from it',
		);
		return false;
	}
	installed = true;
	const near = new THREE.Color().setHex(HAZE.nearColor, THREE.SRGBColorSpace);
	const v = (n) => n.toFixed(5);

	THREE.ShaderChunk.fog_pars_vertex = /* glsl */ `
#ifdef USE_FOG
	varying vec3 vFogPosition;
#endif
`;
	THREE.ShaderChunk.fog_vertex = /* glsl */ `
#ifdef USE_FOG
	vFogPosition = mvPosition.xyz;
#endif
`;
	THREE.ShaderChunk.fog_pars_fragment = /* glsl */ `
#ifdef USE_FOG
	uniform vec3 fogColor;
	uniform vec4 uWorldMix;
	uniform vec4 uCalmMix;
	varying vec3 vFogPosition;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
	#ifdef BIO_HAZE
		uniform float uHazeStrength;
	#endif
#endif
`;
	THREE.ShaderChunk.fog_fragment = /* glsl */ `${PATCH_MARK}
#ifdef USE_FOG
	float fogDist = length( vFogPosition );
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * fogDist * fogDist );
		float fogTint = fogFactor;
	#else
		float fogFactor = smoothstep( fogNear, fogFar, fogDist );
		float fogTint = smoothstep( fogNear, fogNear + ${v(HAZE.tintReach)} * ( fogFar - fogNear ), fogDist );
	#endif
	#ifdef BIO_HAZE
		fogFactor = 1.0 - pow( 1.0 - fogFactor, uHazeStrength );
	#endif
	vec3 hazeNear = linearToOutputTexel( vec4( ${v(near.r)}, ${v(near.g)}, ${v(near.b)}, 1.0 ) ).rgb;
	gl_FragColor.rgb = mix( gl_FragColor.rgb, mix( hazeNear, fogColor, fogTint ), fogFactor );
	gl_FragColor.rgb = mix( gl_FragColor.rgb, uWorldMix.rgb, uWorldMix.a );
	gl_FragColor.rgb = mix( gl_FragColor.rgb, uCalmMix.rgb, uCalmMix.a );
#endif
`;
	Object.assign(THREE.UniformsLib.fog, MIX_UNIFORMS);
	for (const name in THREE.ShaderLib) {
		const uniforms = THREE.ShaderLib[name].uniforms;
		if (uniforms && uniforms.fogColor) Object.assign(uniforms, MIX_UNIFORMS);
	}
	return true;
}

/**
 * The scene's one fog, with the art constants of src/bio/haze.js. Create
 * it once at boot and keep it (`scene.fog = createSceneFog()`); change its
 * colour / near / far only at covered moments.
 */
export function createSceneFog() {
	const fog = new THREE.Fog(HAZE.farColor, HAZE.near, HAZE.far);
	fog.name = 'Render_Fog';
	return fog;
}
