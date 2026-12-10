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
 *   BIO_TRAP       red cell caught in the clot: the vertex variable bioTrap
 *                  (0-1, set by a hook) pulls it towards Thrombus Dark
 *   BIO_NEAR_FADE  dissolve near the live head with alpha-to-coverage
 *                  (UI-07: 1.0 -> 0.75 m for flowing cells, 0.5 m for the
 *                  still shell); the material sets alphaToCoverage
 *
 * The motion hook contract of src/sim is in motion-hook.js.
 */
import * as THREE from 'three';

import { BIO_LIGHT_PARS, BIO_RIDE_HAZE, BIO_SHARED } from './lighting.js';
import {
	BIO_MOTION_MAIN,
	BIO_MOTION_PARS,
	registerBioChunks,
} from './motion-hook.js';
import { PALETTE, linearColor, litAlbedo } from './palette.js';
import { HAZE } from './haze.js';
import { RBC_PROFILE } from './rbc-geometry.js';
import { setFogAmount } from '../render/fog.js';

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
#ifdef BIO_TRAP
	varying float vTrap;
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
	${/* 0-1: how far a trapped red cell has turned towards Thrombus Dark
	   (a hook may set it; BIO_TRAP reads it). */ ''}
	float bioTrap = 0.0;
	#ifdef BIO_LOW_DISC
		vDiscLocal = position.xz / ${(RBC_PROFILE.diameter / 2).toFixed(6)};
	#endif

	#include <${BIO_MOTION_MAIN}>
	#ifdef BIO_TRAP
		vTrap = bioTrap;
	#endif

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
${BIO_RIDE_HAZE}
uniform vec3 uThin;
uniform vec3 uThick;
uniform float uThickK;
uniform vec3 uWrap;
uniform float uSat;
uniform vec3 uDeepTint;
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
#ifdef BIO_TRAP
	uniform vec3 uTrapColor;
	varying float vTrap;
#endif
#ifdef BIO_LEUKO
	uniform sampler2D uRuffle;
	uniform float uRuffleScale;
	uniform float uRuffleDepth;
	uniform float uCavity;
	varying vec3 vObjPos;
	varying vec3 vObjNormal;
	varying vec3 vObjToWorld0;
	varying vec3 vObjToWorld1;
	varying vec3 vObjToWorld2;
#endif

#ifdef BIO_LOW_DISC
${/* Half-thickness of the red-cell profile over the rim's, at rho = r / R
   (the same Evans-Fung polynomial as rbc-geometry.js), and its slope. */ ''}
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
		${/* The hexagon is flat: give it the dimple and the rim by shading. */ ''}
		float rho = clamp( length( vDiscLocal ), 0.0, 0.999 );
		thick = 2.0 * discHalf( rho );
		float slope = ( discHalf( min( rho + 0.02, 0.999 ) ) - discHalf( max( rho - 0.02, 0.0 ) ) ) / 0.04;
		vec3 axis = N; ${/* +axis on the top fan, -axis on the bottom fan */ ''}
		vec3 radial = length( vDiscRadial ) > 1e-6 ? normalize( vDiscRadial ) : vec3( 0.0 );
		N = normalize( axis - radial * slope * ${RBC_PROFILE.glsl.slopeScale} );
	#endif

	#ifdef BIO_LEUKO
		${/* Triplanar ruffles in object space (they turn with the cell). */ ''}
		vec3 w = abs( normalize( vObjNormal ) );
		w = w * w * w;
		w /= ( w.x + w.y + w.z );
		vec3 p = vObjPos * uRuffleScale;
		vec3 tx = texture2D( uRuffle, p.yz ).rgb;
		vec3 ty = texture2D( uRuffle, p.zx ).rgb;
		vec3 tz = texture2D( uRuffle, p.xy ).rgb;
		vec2 gx = tx.rg * 2.0 - 1.0;
		vec2 gy = ty.rg * 2.0 - 1.0;
		vec2 gz = tz.rg * 2.0 - 1.0;
		${/* Blue: how deep this point lies in a fold (baked cavity, 0-1). */ ''}
		float cavity = w.x * tx.b + w.y * ty.b + w.z * tz.b;
		vec3 grad = w.x * vec3( 0.0, gx.x, gx.y ) + w.y * vec3( gy.y, 0.0, gy.x ) + w.z * vec3( gz.x, gz.y, 0.0 );
		${/* Sign chosen on the line-up capture: projections read raised. */ ''}
		vec3 nObj = normalize( normalize( vObjNormal ) + uRuffleDepth * grad );
		N = normalize( mat3( vObjToWorld0, vObjToWorld1, vObjToWorld2 ) * nObj );
	#endif

	vec3 V = normalize( cameraPosition - vWorldPos );
	float ndv = dot( N, V );
	#ifndef BIO_LOW_DISC
		if ( ndv < 0.0 ) { N = -N; ndv = -ndv; } ${/* thin edge seen from behind */ ''}
	#endif
	ndv = abs( ndv );

	${/* Thickness tint (R3 CL-21): the light path through the cell sets the
	   colour, from RBC Thin (short path: the dimple) to RBC Thick (rim,
	   edge-on). A model colour (C.1 note 1), not a painted gradient. */ ''}
	float path = thick * mix( 1.0, 1.8, 1.0 - ndv );
	float tr = clamp( exp( - uThickK * ( path - 0.55 ) ), 0.0, 1.0 );
	vec3 albedo = mix( uThick, uThin, tr );
	albedo *= 1.0 + uJitterAmount * vJitter;
	#ifdef BIO_TRAP
		${/* Packed cells are red by overlap (F-008): a trapped disc is pulled
		   towards Thrombus Dark as its capture ages (ART D.11 item 3). */ ''}
		albedo = mix( albedo, uTrapColor, vTrap );
	#endif
	float occl = 1.0;
	#ifdef BIO_LEUKO
		${/* Folds: deeper is darker and sees less of the fill. */ ''}
		albedo *= 1.0 - uCavity * cavity;
		occl = 1.0 - 0.6 * cavity;
	#endif

	${/* Lamp with wrap diffuse, wider in red than in blue: light that enters
	   a cell comes out redder on its shadow side (the cheap stand-in for
	   scattering under the surface, R3 CL-22). Hemisphere fill (ground =
	   wall, sky = stream). */ ''}
	float ndl = dot( N, uLampDir );
	vec3 wrap = max( ( vec3( ndl ) + uWrap ) / ( 1.0 + uWrap ), 0.0 );
	float up = dot( N, uUpDir );
	vec3 fill = mix( uSkyColor, uGroundColor, 0.5 - 0.5 * up );
	${/* Back-light: thin parts let light through (lamp from behind; the pale
	   wall below shining through the lower face). */ ''}
	float thin = 1.0 - smoothstep( 0.45, 1.1, path );
	vec3 back = uBack * thin * ( uLampColor * max( - ndl, 0.0 ) * 0.7 + uGroundColor * 2.0 * max( up, 0.0 ) );
	${/* T-009 (the ride rig only; uHazeBack 0 elsewhere): the lit plasma all
	   round shines through the thin centre from behind - the translucent
	   read of a red cell (centre paler, rim deeper), never a glow of its own */ ''}
	back += uBack * uHazeBack * thin * thin * uSkyColor;
	${/* Soft narrow rim from the fill; the highlight rim colour on top. */ ''}
	float fres = 1.0 - ndv;
	float rim = fres * fres * fres;

	${/* Light that only reaches the eye after scattering inside the cell
	   (fill, back-light) has crossed more of it and is deeper in colour
	   than the lit surface: a red cell's shadow side reads rose, never
	   grey-brown (uDeepTint, per kind). */ ''}
	vec3 deep = albedo * mix( vec3( 1.0 ), uDeepTint, uSat );
	vec3 colour = albedo * uLampColor * wrap + deep * ( fill * occl + back ) + uRim * rim * ( fill + 0.25 * uLampColor ) * deep;
	colour += uRimColor * fres * fres;
	${/* T-009 pass 2 (the ride rig only; uHazeBack 0 elsewhere): the lit
	   plasma behind a cell wraps round its silhouette - a soft, broad rim in
	   the colour of the haze right behind it (bioRideSky along the view ray;
	   0 outside the ride). Clamped (bio 2026-12-10 defect 6): the rim only
	   lifts a cell TOWARD the haze behind it and never past it, so no cell
	   glows; the edge-on waist and the paler face-on centre stay readable */ ''}
	vec3 behind = pow( bioRideSky( -V ), vec3( 2.2 ) ); ${/* the haze is in display values; the cell's colour is linear */ ''}
	colour = mix( colour, max( colour, behind ), clamp( uHazeBack * 0.5 * pow( fres, 1.5 ) * ( 0.6 + 0.4 * thin ), 0.0, 1.0 ) );

	${/* Depth reddening (B.2 / E.3): cells move towards a red with distance
	   from the eye faster than the haze; steep in the true-density shell. */ ''}
	float dist = distance( vWorldPos, cameraPosition );
	colour = mix( colour, uReddenColor, uRedden.z * smoothstep( uRedden.x, uRedden.y, dist ) );

	gl_FragColor = vec4( colour, vFade );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	gl_FragColor.rgb = bioRideHaze( gl_FragColor.rgb, vWorldPos );
	gl_FragColor.a *= 1.0 - smoothstep( 0.88, 0.98, bioRideFog() );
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
		wrap: [0.75, 0.5, 0.4],
		deep: [0.95, 0.42, 0.4],
		sat: 0.8,
		back: 0.6,
		rim: 0.35,
		jitter: 0.05,
	},
	platelet: {
		thin: PALETTE.plateletGrey,
		thick: PALETTE.plateletGrey,
		thickK: 0.0,
		wrap: [0.5, 0.45, 0.42],
		deep: [0.85, 0.84, 0.82],
		sat: 0.3,
		back: 0.0,
		rim: 0.4,
		jitter: 0.05,
	},
	leuko: {
		thin: PALETTE.leukoPearl,
		thick: PALETTE.leukoPearl,
		gain: 0.84,
		thickK: 0.0,
		wrap: [0.6, 0.55, 0.5],
		deep: [0.9, 0.87, 0.83],
		sat: 0.35,
		cavity: 0.4,
		back: 0.0,
		rim: 0.45,
		jitter: 0.03,
	},
};

/** LODs that may draw a cell within 1 m of the head (PB E.3 alpha-to-
 *  coverage list): they always compile with BIO_NEAR_FADE. */
const NEAR_LODS = ['full', 'detailed', 'shell'];
/** uNearFade that never dissolves: smoothstep( -2, -1, d ) = 1 for d >= 0. */
const NEAR_FADE_OFF = [-1, -2];

/** Default depth reddening of the working view (start, end, amount). */
const REDDEN_WORKING = [4, 16, 0.45];

/**
 * @param {object} options
 * @param {'rbc'|'platelet'|'leuko'} options.kind
 * @param {string} options.lod   'scan' | 'full' | 'medium' | 'low' | 'detailed' | 'simple' | 'shell'
 * @param {boolean} [options.nearFade]   dissolve near the live head (UI-07)
 * @param {[number, number]} [options.nearFadeRange]  [start, end] in metres
 * @param {[number, number, number]} [options.redden] [start, end, amount]
 * @param {boolean} [options.trap]  BIO_TRAP (trapped red cells, D.11 d)
 * @param {boolean} [options.restFrame]  a rest-frame copy (scan plate,
 *   cockpit exhibit): the SAME program as the near / shell cells
 *   (BIO_NEAR_FADE + alpha-to-coverage, with the near fade made inert by
 *   NEAR_FADE_OFF) and fog amount 0 (src/render/fog.js setFogAmount): never
 *   hazed, faded or calmed, without the separate `fog: false` program
 *   (T-006 R-1, D-016). Never set `material.fog = false` on it.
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
	// Near LODs always carry the dissolve (define + alpha-to-coverage, both
	// part of the program key); without `nearFade` its range is made inert
	// by the uniform, so a hero or a CPU-moved copy shares the program of
	// the fading population instead of adding one (PB E.3: one program per
	// object type; T-006 program pass).
	const nearProgram =
		!!options.nearFade || !!options.restFrame || NEAR_LODS.includes(lod);
	if (nearProgram) defines.BIO_NEAR_FADE = '';
	if (options.trap) defines.BIO_TRAP = '';
	defines.BIO_HAZE = '';
	const fade = options.nearFade
		? options.nearFadeRange || [1.0, 0.75]
		: NEAR_FADE_OFF;
	const redden = options.redden || REDDEN_WORKING;
	const uniforms = THREE.UniformsUtils.merge([
		THREE.UniformsLib.fog,
		{
			uThin: { value: litAlbedo(look.thin).multiplyScalar(look.gain || 1) },
			uThick: { value: litAlbedo(look.thick).multiplyScalar(look.gain || 1) },
			uThickK: { value: look.thickK },
			uWrap: { value: new THREE.Vector3(...look.wrap) },
			uSat: { value: look.sat },
			uDeepTint: { value: new THREE.Vector3(...look.deep) },
			uBack: { value: look.back },
			uRim: { value: look.rim },
			uRimColor: { value: new THREE.Color(0, 0, 0) },
			uJitterAmount: { value: look.jitter },
			uReddenColor: { value: linearColor(PALETTE.bloodScarlet) },
			uRedden: { value: new THREE.Vector3(...redden) },
			uNearFade: { value: new THREE.Vector2(fade[0], fade[1]) },
			uHazeStrength: { value: HAZE.strength[kind] },
			uRuffleScale: { value: 5.0 },
			uRuffleDepth: { value: 1.0 },
			uCavity: { value: look.cavity || 0 },
			uTrapColor: { value: litAlbedo(0x64140f) },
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
	material.alphaToCoverage = nearProgram;
	material.userData.bio = { kind, lod };
	if (options.restFrame) setFogAmount(material, 0);
	return material;
}

/**
 * Highlight a whole population (ART D.0 item 7a): the silhouette brightens
 * in UI Cyan; 0 extra draws, no recompile. `amount` 0 switches it off.
 * Where `createCellMarks` (marks.js) gave the mesh its find-marks, they
 * follow the same amount (D.0 item 7b; S1-06).
 */
export function setCellHighlight(material, amount) {
	material.uniforms.uRimColor.value
		.copy(linearColor(PALETTE.uiCyan))
		.multiplyScalar(amount);
	// The find-marks of marks.js, if this material's mesh has them.
	const marks = material.userData.bioMarkAmount;
	if (marks) {
		marks.value = amount;
		if (marks.onChange) marks.onChange(amount);
	}
}
