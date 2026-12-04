/**
 * @file Haze constants and the proposed fog-chunk patch (owner of the
 * constants: cell-lookdev-artist; owner of the installed patch: src/render).
 *
 * ART_BIBLE B.2 / D.4: linear fog on the RADIAL distance from the eye,
 * computed per fragment; it starts about 5 m out (hyp., L-4 tries 3 / 5 /
 * 8 m) and is complete at 20 m (shared with S1 B.3: cells are born and
 * removed there). The tint depends on that distance only: thin Plasma
 * Amber near, Blood Haze far. Never on the distance from the wall (AB-04).
 * One `length`, one `smoothstep`, two `mix` per fragment.
 *
 * PERF_BUDGET C row 15 makes src/render the owner of the ONE THREE.Fog and
 * of the one patch of the fog chunks (it also adds the world-fade mix
 * `uFade` there). `installHazeChunks()` is this module's proposal of that
 * patch, used by the look-dev scene until src/render installs its own; it
 * does nothing if a patch is already in place. Whatever patch is in force
 * must keep two things the bio materials rely on:
 *   - the fog distance is `length( mvPosition.xyz )` (radial), and
 *   - a material that defines BIO_HAZE has a float uniform `uHazeStrength`
 *     (1 = plain fog; > 1 = the "cells redden a little faster" of B.2):
 *     fogFactor = 1 - pow( 1 - fogFactor, uHazeStrength ).
 */
import * as THREE from 'three';

import { PALETTE, linearColor } from './palette.js';

export const HAZE = Object.freeze({
	/** Fog starts (hyp.; L-4). */
	near: 3,
	/** Fog complete; shared with S1 B.3 (birth and removal of cells). */
	far: 20,
	/** Thin near tint. */
	nearColor: PALETTE.plasmaAmber,
	/** Far tint (THREE.Fog colour). */
	farColor: PALETTE.bloodHaze,
	/** The tint is fully Blood Haze at this share of the fog range (hyp.). */
	tintReach: 0.75,
	/** Reddening strength per material family (B.2; hyp., L-4). */
	strength: { rbc: 1.6, platelet: 1.4, leuko: 1.4, wall: 1.0 },
});

/** The scene's one fog object, with the art constants. */
export function createHazeFog() {
	return new THREE.Fog(HAZE.farColor, HAZE.near, HAZE.far);
}

const PATCH_MARK = '/* bio-haze-patch */';

/** Is a radial two-colour patch of the fog chunks installed? */
export function hazeChunksInstalled() {
	return THREE.ShaderChunk.fog_fragment.includes(PATCH_MARK);
}

/**
 * Installs the proposed patch (see the file comment). Call before the first
 * material compiles; never at run time (the chunk text is part of every
 * program). Returns false if a patch was already in place.
 */
export function installHazeChunks() {
	if (hazeChunksInstalled()) return false;
	const near = linearColor(HAZE.nearColor);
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
#endif
`;
	return true;
}
