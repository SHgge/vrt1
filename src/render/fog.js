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
 *
 * FOG AMOUNT (per material; T-006 R-1, D-016). `uFogAmount` (float,
 * default 1) scales the fog factor AND both mixes of every fogged
 * ShaderMaterial:
 *     fogFactor *= uFogAmount;
 *     colour = mix( colour, uWorldMix.rgb, uWorldMix.a * uFogAmount );
 *     colour = mix( colour, uCalmMix.rgb,  uCalmMix.a  * uFogAmount );
 * At 0 the colour is exactly the unfogged colour (mix( c, x, 0.0 ) = c),
 * so a rest-frame object (scan plate copy, cockpit exhibit) can keep
 * `fog: true` and the program of its fogged world twin instead of the
 * separate `fog: false` program. The amount is a UNIFORM, not a define:
 * it is not in the program key, changing it never compiles anything and
 * it may be written every frame (no allocation).
 *   API:
 *     setFogAmount(material, amount)  0-1; ShaderMaterial with `fog: true`
 *                                     built with `UniformsLib.fog` (cloned
 *                                     by UniformsUtils.merge: per material)
 *     getFogAmount(material)          the EFFECTIVE amount: 0 when
 *                                     `material.fog !== true`, else the
 *                                     uniform (1 when absent / stock)
 *     ensureFogAmount(material)       gives a fogged ShaderMaterial its own
 *                                     uFogAmount = 1 if it has none
 *   How a material opts out of fog without a new program:
 *     const m = createCellMaterial(...);  // fog: true, UniformsLib.fog
 *     setFogAmount(m, 0);                 // NOT `m.fog = false`
 *   Stock materials (MeshBasic / MeshStandard ...) get their uniforms
 *   cloned inside the renderer at compile: their amount is always 1 and
 *   cannot be set; a stock rest-frame material keeps `fog: false`.
 *   Warm-up (src/render/warmup.js warmPass): the amount is outside the
 *   program key, so a fogged material compiled at any amount covers every
 *   amount; the pass calls `ensureFogAmount` on every material (and every
 *   `userData.warmMaterials` entry) before it compiles, because a
 *   ShaderMaterial built without the uniform would read GL's default 0
 *   (unfogged and never faded): such materials get 1 and are counted in
 *   the warm report (`fogAmountAdded`). Never toggle `material.fog` after
 *   the warm-up (USE_FOG is in the key: a compile in the session).
 *   Audits: `getFogAmount(m) === 0` is "not mixed" (rest frame); a value
 *   between 0 and 1 is a partial mix and counts as mixed.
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

/** The library's fog amount: 1, frozen. UniformsUtils.merge / clone give
 *  every material its OWN copy; nothing ever writes this object. */
const LIB_FOG_AMOUNT = Object.freeze({ value: 1 });

/** Uniform entries, added once to UniformsLib.fog and the ShaderLib. */
const MIX_UNIFORMS = {
	uWorldMix: { value: WORLD_MIX },
	uCalmMix: { value: CALM_MIX },
	uFogAmount: LIB_FOG_AMOUNT,
};

/**
 * Gives a fogged ShaderMaterial its own `uFogAmount` (value 1) when it has
 * none, or when it holds the library's object by reference (a spread of
 * `UniformsLib.fog` instead of a merge). Stock materials: nothing to do.
 * @returns {boolean} whether a uniform was added or replaced
 */
export function ensureFogAmount(material) {
	if (!material || material.fog !== true || !material.uniforms) return false;
	const u = material.uniforms.uFogAmount;
	if (u && u !== LIB_FOG_AMOUNT) return false;
	material.uniforms.uFogAmount = { value: 1 };
	return true;
}

/**
 * Per-material fog amount (see the file header). 1 = fogged and mixed as
 * the world, 0 = exactly as unfogged (rest frame). No compile, no
 * allocation after the first call on a material.
 * @param {THREE.ShaderMaterial} material with `fog: true`, built with
 *   `UniformsLib.fog`
 * @param {number} amount 0-1
 * @returns {boolean} false when the material cannot carry an amount (stock
 *   material, or `fog` not true: it is unfogged anyway)
 */
export function setFogAmount(material, amount) {
	if (!material || !material.uniforms || material.fog !== true) return false;
	ensureFogAmount(material);
	material.uniforms.uFogAmount.value = amount < 0 ? 0 : amount > 1 ? 1 : amount;
	return true;
}

/**
 * Effective fog amount of a material: 0 when `fog` is not true; else its
 * `uFogAmount` (1 when it has none: stock materials, or a ShaderMaterial
 * the warm-up repairs to 1).
 */
export function getFogAmount(material) {
	if (!material || material.fog !== true) return 0;
	const u = material.uniforms && material.uniforms.uFogAmount;
	return u && typeof u.value === 'number' ? u.value : 1;
}

/**
 * Fog for a HAND-WRITTEN ShaderMaterial (T-007 C4 / C1, the Update 01
 * exhibits: the generalised `Bio_TreatmentModel`, the tools, the angio
 * picture, `Bio_HeartModel`). Adds the fog uniforms (cloned from
 * `UniformsLib.fog`: own `fogColor` / near / far / `uFogAmount` = 1, the
 * two mix arrays shared by reference) to an EXISTING uniforms object, so
 * uniforms the caller shares between materials stay shared (a
 * `UniformsUtils.merge` would copy them). Build the material with
 * `fog: true` and these four lines in its shaders:
 *   vertex   pars:      #include <fog_pars_vertex>
 *   vertex   end:       FOG_VERTEX_FROM_WORLD (when the shader has a world
 *                       position `vec4 w`) or `#include <fog_vertex>`
 *                       (when it has `vec4 mvPosition`)
 *   fragment pars:      #include <fog_pars_fragment>
 *   fragment after <colorspace_fragment>:   #include <fog_fragment>
 * Must be done when the material is built, before the warm-up: `fog` and
 * USE_FOG are in the program key (never toggled later).
 * @param {Object<string, {value: *}>} uniforms the material's uniforms
 * @returns {Object<string, {value: *}>} the same object
 */
export function addFogUniforms(uniforms) {
	if (!installed)
		console.error(
			'[render] addFogUniforms before installFogChunks: the world-fade mix uniforms are missing (build materials after createRenderer)',
		);
	return Object.assign(
		uniforms,
		THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
	);
}

/** Vertex-shader line for shaders that compute a world position `w`
 *  (`vec4 w = modelMatrix * vec4( p, 1.0 )`): the fog distance is the
 *  view-space length, as `fog_vertex` gives from `mvPosition`. */
export const FOG_VERTEX_FROM_WORLD = /* glsl */ `
#ifdef USE_FOG
	vFogPosition = ( viewMatrix * w ).xyz;
#endif
`;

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
	uniform float uFogAmount;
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
	fogFactor *= uFogAmount;
	vec3 hazeNear = linearToOutputTexel( vec4( ${v(near.r)}, ${v(near.g)}, ${v(near.b)}, 1.0 ) ).rgb;
	gl_FragColor.rgb = mix( gl_FragColor.rgb, mix( hazeNear, fogColor, fogTint ), fogFactor );
	gl_FragColor.rgb = mix( gl_FragColor.rgb, uWorldMix.rgb, uWorldMix.a * uFogAmount );
	gl_FragColor.rgb = mix( gl_FragColor.rgb, uCalmMix.rgb, uCalmMix.a * uFogAmount );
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
