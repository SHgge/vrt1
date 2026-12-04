/**
 * @file The motion hook of every material in src/bio (owner: cell-lookdev-artist).
 *
 * src/sim moves the populations on the GPU (ART_BIBLE D.0 item 2, S1 G.3):
 * its `applyFlowMotion(material)` adds a vertex chunk, uniforms and
 * per-instance attributes. Every vertex shader in src/bio is written with
 * two empty include points that such a hook fills by string replacement
 * in `onBeforeCompile` (the includes are resolved AFTER onBeforeCompile,
 * so replacing the include line itself is the contract):
 *
 *   #include <bio_motion_pars_vertex>   global scope, after the bio
 *                                       declarations: attributes, uniforms,
 *                                       functions of the hook
 *   #include <bio_motion_vertex>        inside main(), after the variables
 *                                       below are declared and before any
 *                                       of them is used
 *
 * Variables the hook may read and write at <bio_motion_vertex>:
 *   vec3 bioPos       object-space position of the NOMINAL shape in metres
 *                     (centre at the origin; a disc's axis is +Y, its
 *                     diameter lies in XZ), BEFORE the per-instance size
 *   vec3 bioNormal    object-space normal of the same vertex (unit length)
 *   vec4 bioVar       per-instance variation, default = attribute aBioVar:
 *                     x size scale (1 = nominal), y thickness scale (the
 *                     "small flattening", 1 = none), z colour jitter -1..1,
 *                     w seed 0..1. Overwrite it with the S1 D.6 hash of
 *                     (lane, index) so that JS and GPU agree.
 *   mat4 bioInstance  object -> mesh transform of this instance (rotation
 *                     and translation, NO scale), default = instanceMatrix.
 *                     Set it from lane radius / angle / phase / spin.
 *   float bioTrap     (cell material only) 0-1, how far a trapped red cell
 *                     is pulled towards Thrombus Dark (read with BIO_TRAP;
 *                     clot.js sets it from the capture time)
 * Set pieces of tissue-material.js (plaque, clot, fibrin) and the clot's
 * cell meshes honour the same include points; their per-instance birth
 * times are read in clot.js's own hooks (`aBirth`, uniform `uClock`).
 * After the hook the material applies bioVar (size, flattening) to bioPos /
 * bioNormal, then bioInstance, then modelMatrix: a bend or crease written
 * in the hook works on the nominal shape. Do not touch `aThick` (the local
 * thickness the colour depends on). There is no texture read in any bio
 * vertex shader and the hook must not add one (ART_BIBLE D.0 item 2).
 *
 * Varyings the material derives AFTER the hook (so they follow the motion):
 * world position and normal, the instance centre (near dissolve of UI-07)
 * and `mvPosition` (the fog chunk reads it).
 *
 * `material.userData.bio = { kind, lod }` says what a material draws
 * (kind 'rbc' | 'platelet' | 'leuko' | 'wall' | 'backdrop'; lod 'scan' |
 * 'full' | 'medium' | 'low' | 'detailed' | 'simple' | 'shell').
 */
import * as THREE from 'three';

export const BIO_MOTION_PARS = 'bio_motion_pars_vertex';
export const BIO_MOTION_MAIN = 'bio_motion_vertex';

/** Registers the two include points as empty chunks (idempotent). Must run
 *  before any bio material compiles; every bio material factory calls it. */
export function registerBioChunks() {
	if (THREE.ShaderChunk[BIO_MOTION_PARS] === undefined)
		THREE.ShaderChunk[BIO_MOTION_PARS] = '';
	if (THREE.ShaderChunk[BIO_MOTION_MAIN] === undefined)
		THREE.ShaderChunk[BIO_MOTION_MAIN] = '';
}

/**
 * Adds a vertex hook to a material without losing one that is already
 * there (onBeforeCompile is chained, the cache key is extended).
 *
 * @param {THREE.Material} material
 * @param {string} key  stable name of the hook (part of the program key)
 * @param {{ pars?: string, main?: string, uniforms?: object }} hook
 */
export function addBioVertexHook(material, key, hook) {
	const previous = material.onBeforeCompile;
	const previousKey = material.customProgramCacheKey;
	material.onBeforeCompile = function onBeforeCompile(shader, renderer) {
		if (previous) previous.call(this, shader, renderer);
		if (hook.uniforms) Object.assign(shader.uniforms, hook.uniforms);
		if (hook.pars)
			shader.vertexShader = shader.vertexShader.replace(
				`#include <${BIO_MOTION_PARS}>`,
				`${hook.pars}\n#include <${BIO_MOTION_PARS}>`,
			);
		if (hook.main)
			shader.vertexShader = shader.vertexShader.replace(
				`#include <${BIO_MOTION_MAIN}>`,
				`${hook.main}\n#include <${BIO_MOTION_MAIN}>`,
			);
	};
	material.customProgramCacheKey = function customProgramCacheKey() {
		return `${previousKey.call(this)}|${key}`;
	};
	material.needsUpdate = true;
	return material;
}
