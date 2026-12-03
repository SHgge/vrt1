/**
 * @file The cell material family (owner: cell-lookdev-artist).
 *
 * ART_BIBLE D.0 item 1: ONE hand-written opaque shader source for
 * everything living in the blood. It evaluates the declared rig of
 * lighting.js (lamp + hemisphere fill) once, with four single-pass
 * through-light terms (wrap diffuse, thickness tint, back-light, soft rim;
 * R3 rec 4, CL-21, CL-22), a rim-colour uniform for highlights (D.0 item
 * 7a: UI Cyan at the silhouette, 0 extra draws), a depth-reddening term and
 * the shared fog chunk. Variants differ only by defines (program count:
 * PB E.3). No emissive term: with the lamp off nothing is visible (L-3).
 * Matte: no specular term on any cell.
 *
 * Defines:
 *   BIO_RBC        thickness tint from the vertex attribute aThick
 *   BIO_LOW_DISC   12-triangle hexagon disc; the dimple is shaded in the
 *                  fragment from the analytic profile (rbc-geometry.js)
 *   BIO_LEUKO      ruffled surface from a tiling slope texture, triplanar in
 *                  object space (so it turns with the cell)
 *   BIO_NEAR_FADE  dissolve near the live head with alpha-to-coverage
 *                  (UI-07: 1.0 -> 0.75 m for flowing cells, 0.5 m for the
 *                  still shell); the material sets alphaToCoverage
 *
 * The motion hook contract of src/sim is in motion-hook.js.
 */
import * as THREE from 'three';

import { BIO_LIGHT_PARS, BIO_SHARED } from './lighting.js';
import {
	BIO_MOTION_MAIN,
	BIO_MOTION_PARS,
	registerBioChunks,
} from './motion-hook.js';
import { PALETTE, linearColor, litAlbedo } from './palette.js';
import { HAZE } from './haze.js';
import { RBC_PROFILE } from './rbc-geometry.js';

const VERTEX = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
attribute vec4 aBioVar;
#ifdef BIO_RBC
	attribute float aThick;
#endif
uniform vec3 uHeadPos;
uniform vec2 uNearFade;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying float vThick;
varying float vJitter;
varying float vFade;
#ifdef BIO_LOW_DISC
	varying vec2 vDiscLocal;
	varying vec3 vDiscRadial;
#endif
#ifdef BIO_LEUKO
	varying vec3 vObjPos;
	varying vec3 vObjNormal;
	varying vec3 vObjToWorld0;
	varying vec3 vObjToWorld1;
	varying vec3 vObjToWorld2;
#endif
#include <${BIO_MOTION_PARS}>

void main() {
	vec3 bioPos = position;
	vec3 bioNormal = normal;
	vec4 bioVar = aBioVar;
	#ifdef USE_INSTANCING
		mat4 bioInstance = instanceMatrix;
	#else
		mat4 bioInstance = mat4( 1.0 );
	#endif
	#ifdef BIO_LOW_DISC
		vDiscLocal = position.xz / ${(RBC_PROFILE.diameter / 2).toFixed(6)};
	#endif

	#include <${BIO_MOTION_MAIN}>

	float bioSize = bioVar.x > 0.0 ? bioVar.x : 1.0;
	float bioFlat = bioVar.y > 0.0 ? bioVar.y : 1.0;
	vec3 bioScale = vec3( bioSize, bioSize * bioFlat, bioSize );
	bioPos *= bioScale;
	bioNormal = normalize( bioNormal / bioScale );

	mat4 bioToWorld = modelMatrix * bioInstance;
	vec4 worldPos = bioToWorld * vec4( bioPos, 1.0 );
	mat3 bioRot = mat3( bioToWorld );
	vWorldPos = worldPos.xyz;
	vWorldNormal = normalize( bioRot * bioNormal );
	#ifdef BIO_RBC
		vThick = aThick * bioFlat;
	#else
		vThick = 0.0;
	#endif
	vJitter = bioVar.z;
	#ifdef BIO_LOW_DISC
		vDiscRadial = bioRot * vec3( position.x, 0.0, position.z );
	#endif
	#ifdef BIO_LEUKO
		vObjPos = position;
		vObjNormal = normal;
		vObjToWorld0 = normalize( bioRot[ 0 ] );
		vObjToWorld1 = normalize( bioRot[ 1 ] );
		vObjToWorld2 = normalize( bioRot[ 2 ] );
	#endif
	#ifdef BIO_NEAR_FADE
		vec3 centre = ( bioToWorld * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz;
		vFade = smoothstep( uNearFade.y, uNearFade.x, distance( centre, uHeadPos ) );
	#else
		vFade = 1.0;
	#endif

	vec4 mvPosition = viewMatrix * worldPos;
	gl_Position = projectionMatrix * mvPosition;
	#include <fog_vertex>
}
`;

const FRAGMENT = /* glsl */ `
#include <common>
#include <fog_pars_fragment>
#include <dithering_pars_fragment>
${BIO_LIGHT_PARS}
uniform vec3 uThin;
uniform vec3 uThick;
uniform float uThickK;
uniform float uWrap;
uniform float uBack;
uniform float uRim;
uniform vec3 uRimColor;
uniform float uJitterAmount;
uniform vec3 uReddenColor;
uniform vec3 uRedden;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying float vThick;
varying float vJitter;
varying float vFade;
#ifdef BIO_LOW_DISC
	varying vec2 vDiscLocal;
	varying vec3 vDiscRadial;
#endif
#ifdef BIO_LEUKO
	uniform sampler2D uRuffle;
	uniform float uRuffleScale;
	uniform float uRuffleDepth;
	varying vec3 vObjPos;
	varying vec3 vObjNormal;
	varying vec3 vObjToWorld0;
	varying vec3 vObjToWorld1;
	varying vec3 vObjToWorld2;
#endif

#ifdef BIO_LOW_DISC
// Half-thickness of the red-cell profile over the rim's, at rho = r / R
// (the same Evans-Fung polynomial as rbc-geometry.js), and its slope.
float discHalf( float rho ) {
	float q = rho * rho;
	float s = sqrt( max( 1.0 - q, 0.0 ) );
	float p = ${RBC_PROFILE.glsl.a0} + ${RBC_PROFILE.glsl.a1} * q * 0.25 + ${RBC_PROFILE.glsl.a2} * q * q * 0.0625;
	return ${RBC_PROFILE.glsl.scale} * s * p;
}
#endif

void main() {
	vec3 N = normalize( vWorldNormal );
	float thick = vThick;

	#ifdef BIO_LOW_DISC
		// The hexagon is flat: give it the dimple and the rim by shading.
		float rho = clamp( length( vDiscLocal ), 0.0, 0.999 );
		thick = 2.0 * discHalf( rho );
		float slope = ( discHalf( min( rho + 0.02, 0.999 ) ) - discHalf( max( rho - 0.02, 0.0 ) ) ) / 0.04;
		vec3 axis = N; // +axis on the top fan, -axis on the bottom fan
		vec3 radial = length( vDiscRadial ) > 1e-6 ? normalize( vDiscRadial ) : vec3( 0.0 );
		N = normalize( axis - radial * slope * ${RBC_PROFILE.glsl.slopeScale} );
	#endif

	#ifdef BIO_LEUKO
		// Triplanar ruffles in object space (they turn with the cell).
		vec3 w = abs( normalize( vObjNormal ) );
		w = w * w * w;
		w /= ( w.x + w.y + w.z );
		vec3 p = vObjPos * uRuffleScale;
		vec2 gx = texture2D( uRuffle, p.yz ).rg * 2.0 - 1.0;
		vec2 gy = texture2D( uRuffle, p.zx ).rg * 2.0 - 1.0;
		vec2 gz = texture2D( uRuffle, p.xy ).rg * 2.0 - 1.0;
		vec3 grad = w.x * vec3( 0.0, gx.x, gx.y ) + w.y * vec3( gy.y, 0.0, gy.x ) + w.z * vec3( gz.x, gz.y, 0.0 );
		// Sign chosen on the line-up capture: projections read raised.
		vec3 nObj = normalize( normalize( vObjNormal ) + uRuffleDepth * grad );
		N = normalize( mat3( vObjToWorld0, vObjToWorld1, vObjToWorld2 ) * nObj );
	#endif

	vec3 V = normalize( cameraPosition - vWorldPos );
	float ndv = dot( N, V );
	#ifndef BIO_LOW_DISC
		if ( ndv < 0.0 ) { N = -N; ndv = -ndv; } // thin edge seen from behind
	#endif
	ndv = abs( ndv );

	// Thickness tint (R3 CL-21): the light path through the cell sets the
	// colour, from RBC Thin (short path: the dimple) to RBC Thick (rim,
	// edge-on). A model colour (C.1 note 1), not a painted gradient.
	float path = thick * mix( 1.0, 1.8, 1.0 - ndv );
	float tr = clamp( exp( - uThickK * ( path - 0.55 ) ), 0.0, 1.0 );
	vec3 albedo = mix( uThick, uThin, tr );
	albedo *= 1.0 + uJitterAmount * vJitter;

	// Lamp with wrap diffuse; hemisphere fill (ground = wall, sky = stream).
	float ndl = dot( N, uLampDir );
	float wrap = max( ( ndl + uWrap ) / ( 1.0 + uWrap ), 0.0 );
	float up = dot( N, uUpDir );
	vec3 fill = mix( uSkyColor, uGroundColor, 0.5 - 0.5 * up );
	// Back-light: thin parts let light through (lamp from behind; the pale
	// wall below shining through the lower face).
	float thin = 1.0 - smoothstep( 0.45, 1.1, path );
	vec3 back = uBack * thin * ( uLampColor * max( - ndl, 0.0 ) * 0.7 + uGroundColor * 2.0 * max( up, 0.0 ) );
	// Soft narrow rim from the fill; the highlight rim colour on top.
	float fres = 1.0 - ndv;
	float rim = fres * fres * fres;

	vec3 colour = albedo * ( uLampColor * wrap + fill + back ) + uRim * rim * ( fill + 0.25 * uLampColor ) * albedo;
	colour += uRimColor * fres * fres;

	// Depth reddening (B.2 / E.3): cells move towards a red with distance
	// from the eye faster than the haze; steep in the true-density shell.
	float dist = distance( vWorldPos, cameraPosition );
	colour = mix( colour, uReddenColor, uRedden.z * smoothstep( uRedden.x, uRedden.y, dist ) );

	gl_FragColor = vec4( colour, vFade );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <dithering_fragment>
}
`;

/** Look-dev values per kind (hyp.; L-1, L-3, L-13 decide). */
const LOOK = {
	rbc: {
		thin: PALETTE.rbcThin,
		thick: PALETTE.rbcThick,
		thickK: 1.3,
		wrap: 0.5,
		back: 0.45,
		rim: 0.35,
		jitter: 0.05,
	},
	platelet: {
		thin: PALETTE.plateletGrey,
		thick: PALETTE.plateletGrey,
		thickK: 0.0,
		wrap: 0.45,
		back: 0.0,
		rim: 0.4,
		jitter: 0.05,
	},
	leuko: {
		thin: PALETTE.leukoPearl,
		thick: PALETTE.leukoPearl,
		gain: 0.88,
		thickK: 0.0,
		wrap: 0.5,
		back: 0.0,
		rim: 0.3,
		jitter: 0.03,
	},
};

/** Default depth reddening of the working view (start, end, amount). */
const REDDEN_WORKING = [4, 16, 0.45];

/**
 * @param {object} options
 * @param {'rbc'|'platelet'|'leuko'} options.kind
 * @param {string} options.lod   'scan' | 'full' | 'medium' | 'low' | 'detailed' | 'simple' | 'shell'
 * @param {boolean} [options.nearFade]   dissolve near the live head (UI-07)
 * @param {[number, number]} [options.nearFadeRange]  [start, end] in metres
 * @param {[number, number, number]} [options.redden] [start, end, amount]
 * @param {THREE.Texture} [options.ruffle]  slope texture (leuko)
 * @returns {THREE.ShaderMaterial}
 */
export function createCellMaterial(options) {
	registerBioChunks();
	const { kind, lod } = options;
	const look = LOOK[kind];
	if (!look) throw new Error(`createCellMaterial: unknown kind "${kind}"`);
	const defines = {};
	if (kind === 'rbc') defines.BIO_RBC = '';
	if (kind === 'rbc' && lod === 'low') defines.BIO_LOW_DISC = '';
	if (kind === 'leuko') defines.BIO_LEUKO = '';
	if (options.nearFade) defines.BIO_NEAR_FADE = '';
	defines.BIO_HAZE = '';
	const fade = options.nearFadeRange || [1.0, 0.75];
	const redden = options.redden || REDDEN_WORKING;
	const uniforms = THREE.UniformsUtils.merge([
		THREE.UniformsLib.fog,
		{
			uThin: { value: litAlbedo(look.thin).multiplyScalar(look.gain || 1) },
			uThick: { value: litAlbedo(look.thick).multiplyScalar(look.gain || 1) },
			uThickK: { value: look.thickK },
			uWrap: { value: look.wrap },
			uBack: { value: look.back },
			uRim: { value: look.rim },
			uRimColor: { value: new THREE.Color(0, 0, 0) },
			uJitterAmount: { value: look.jitter },
			uReddenColor: { value: linearColor(PALETTE.bloodScarlet) },
			uRedden: { value: new THREE.Vector3(...redden) },
			uNearFade: { value: new THREE.Vector2(fade[0], fade[1]) },
			uHazeStrength: { value: HAZE.strength[kind] },
			uRuffleScale: { value: 6.5 },
			uRuffleDepth: { value: 1.3 },
		},
	]);
	// Shared rig and head position: by reference, not cloned.
	Object.assign(uniforms, BIO_SHARED);
	if (kind === 'leuko') uniforms.uRuffle = { value: options.ruffle || null };
	const material = new THREE.ShaderMaterial({
		name: `Bio_Cell_${kind}_${lod}`,
		defines,
		uniforms,
		vertexShader: VERTEX,
		fragmentShader: FRAGMENT,
		fog: true,
		dithering: false,
		side: THREE.FrontSide,
	});
	material.alphaToCoverage = !!options.nearFade;
	material.userData.bio = { kind, lod };
	return material;
}

/**
 * Highlight a whole population (ART D.0 item 7a): the silhouette brightens
 * in UI Cyan; 0 extra draws, no recompile. `amount` 0 switches it off.
 */
export function setCellHighlight(material, amount) {
	material.uniforms.uRimColor.value
		.copy(linearColor(PALETTE.uiCyan))
		.multiplyScalar(amount);
}
