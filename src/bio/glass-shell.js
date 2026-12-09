/**
 * @file `Bio_GlassShell`: the ONE blended world program of Update 02 (T-008
 * Wave B; owner: cell-lookdev-artist; key: quest-render-engineer, D-037 (1),
 * render V02 addendum B.3 ruling 4). ART_BIBLE V.2.2 (frosted skin), V.9.2
 * (rib arcs as glass rods), V.9.3 (lungs, kidneys); FACTS F-211 (4): the
 * ribs fade softly where they cross the heart.
 *
 * One alpha-blended front-face layer, no depth write, drawn after every
 * opaque object (`renderOrder` 105). Alpha by a Fresnel term per region,
 * colour Body Frost / Lung Frost with a soft key term and one broad weak
 * highlight; no refraction, no environment, no noise (crawl). The region
 * comes from the mesh's `_region` attribute (0 skin, 1 lung, 2 kidney, 3 rib
 * arc, 4 rib cartilage); the rib rods' end fade rides in the normal's length
 * (body.py), so a rod never ends in a cut.
 *
 * Every user is an instance of `createGlassShellMaterial()`; the parameters
 * below are the program key of the render ruling and never change after the
 * warm-up (rule R-K).
 *
 * Uniforms (per instance unless noted):
 *   uRegCol[5]    lit-target colours per region (Body Frost, Lung Frost x2,
 *                 Body Frost x2)
 *   uRegA[5]      x alpha facing the eye, y alpha at grazing, z Fresnel power,
 *                 w highlight strength
 *   uHeart        xyz heart centre (object frame), w radius: rib arcs fade to
 *                 a quarter inside it (0 = off; L1 on, F-211 (4))
 *   uFocus        xyz centre (object frame), w radius: everything fades out
 *                 beyond it (the L1 world enlarged: the far body parts fade,
 *                 never cut; 0 = off)
 *   uAlphaScale   0..1 whole-layer alpha (dev / sheet aid; 1 in the product)
 *   uShareProbe   0 in the product; 1 = write vec4(1 / 64) for qa's share
 *                 probe (render B.3 ruling 2)
 *   uKeyDir, uKeyColor, uSkyColor, uGroundColor   shared ROOM_SHARED (the bio
 *                 room rig), never three's lights
 *   fog uniforms  addFogUniforms (world fade and calm glass reach it)
 */
import * as THREE from 'three';

import { ROOM_SHARED } from './lighting.js';
import { addFogUniforms } from '../render/fog.js';

/** Region codes of `_region` (render B.3 ruling 1; tools/blender/body_inner.py). */
export const GLASS_REGION = Object.freeze({ skin: 0, lung: 1, kidney: 2, rib: 3, cartilage: 4 });

/** Look values (ART_BIBLE V.2.2, V.9.2, V.9.3; design, hyp.): colour hex,
 *  alpha facing, alpha at grazing, Fresnel power, highlight. */
export const GLASS_LOOK = Object.freeze({
	// T-008 polish (V.10.1): a stronger, wider Fresnel rim on the skin and
	// the lungs (they read as glass forms, not as a haze); ribs stay faint.
	// Alpha does not change the blended share (same pixels, same draw range)
	// Owner, 2026-12-09 (D-044): body 1.2 x more visible - facing and edge
	// alphas x 1.2 (was skin 0.06 / 0.7, lung 0.08 / 0.6, kidney 0.09 / 0.38,
	// rib 0 / 0.18, cartilage 0 / 0.1).
	skin: [0xf4f1ec, 0.072, 0.84, 2.2, 0.2],
	lung: [0xf2d8d3, 0.096, 0.72, 1.6, 0.14],
	kidney: [0xf0d8d3, 0.108, 0.456, 2.0, 0.08],
	rib: [0xf2efea, 0.0, 0.216, 1.6, 0.0],
	cartilage: [0xf2efea, 0.0, 0.12, 1.6, 0.0],
});

const GLASS_VERTEX = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
attribute float _region;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vObj;
varying float vRegion;
varying float vFade;
void main() {
	vec4 wp = modelMatrix * vec4( position, 1.0 );
	vWorldPos = wp.xyz;
	vWorldNormal = mat3( modelMatrix ) * normal;
	vObj = position;
	vRegion = _region;
	vFade = clamp( ( length( normal ) - 0.3 ) / 0.7, 0.0, 1.0 );
	vec4 mvPosition = viewMatrix * wp;
	gl_Position = projectionMatrix * mvPosition;
	#include <fog_vertex>
}
`;

const GLASS_FRAGMENT = /* glsl */ `
#include <common>
#include <fog_pars_fragment>
uniform vec3 uRegCol[ 5 ];
uniform vec4 uRegA[ 5 ];
uniform vec4 uHeart;
uniform vec4 uFocus;
uniform float uAlphaScale;
uniform float uShareProbe;
uniform vec3 uKeyDir;
uniform vec3 uKeyColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vObj;
varying float vRegion;
varying float vFade;
void main() {
	int r = int( vRegion + 0.5 );
	vec4 a = uRegA[ r ];
	vec3 N = normalize( vWorldNormal );
	vec3 V = normalize( cameraPosition - vWorldPos );
	float ndv = abs( dot( N, V ) );
	float alpha = mix( a.x, a.y, pow( 1.0 - ndv, a.z ) );
	if ( r >= 3 ) {
		alpha *= vFade;
		${/* F-211 (4): the arcs soften where they cross the heart (never a window) */ ''}
		if ( uHeart.w > 0.0 ) alpha *= mix( 0.25, 1.0, smoothstep( uHeart.w * 0.55, uHeart.w, distance( vObj, uHeart.xyz ) ) );
	}
	if ( uFocus.w > 0.0 ) alpha *= 1.0 - smoothstep( uFocus.w * 0.75, uFocus.w, distance( vObj, uFocus.xyz ) );
	alpha *= uAlphaScale;
	${/* frosted colour: the key lifts the upper surfaces a little, the fill
	   keeps the shadow side open; one broad weak highlight */ ''}
	float key = max( dot( N, uKeyDir ), 0.0 );
	vec3 fill = mix( uGroundColor, uSkyColor, 0.5 + 0.5 * N.y );
	vec3 lit = uRegCol[ r ] * ( 0.82 + 0.1 * key + 0.12 * ( fill.g / max( uSkyColor.g, 1e-3 ) ) );
	float spec = a.w * pow( max( dot( reflect( -V, N ), uKeyDir ), 0.0 ), 10.0 );
	gl_FragColor = vec4( lit + spec * uKeyColor, alpha );
	if ( uShareProbe > 0.5 ) gl_FragColor = vec4( 1.0 / 64.0 );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}
`;

function linear(hex) {
	return new THREE.Color().setHex(hex, THREE.SRGBColorSpace);
}

/**
 * A `Bio_GlassShell` instance (the exact key of render B.3 ruling 4).
 * @returns {THREE.ShaderMaterial}
 */
export function createGlassShellMaterial() {
	const order = ['skin', 'lung', 'kidney', 'rib', 'cartilage'];
	const uniforms = addFogUniforms({
		uRegCol: { value: order.map((k) => linear(GLASS_LOOK[k][0])) },
		uRegA: { value: order.map((k) => new THREE.Vector4(GLASS_LOOK[k][1], GLASS_LOOK[k][2], GLASS_LOOK[k][3], GLASS_LOOK[k][4])) },
		uHeart: { value: new THREE.Vector4(0, 0, 0, 0) },
		uFocus: { value: new THREE.Vector4(0, 0, 0, 0) },
		uAlphaScale: { value: 1 },
		uShareProbe: { value: 0 },
	});
	Object.assign(uniforms, ROOM_SHARED);
	const material = new THREE.ShaderMaterial({
		name: 'Bio_GlassShell',
		uniforms,
		vertexShader: GLASS_VERTEX,
		fragmentShader: GLASS_FRAGMENT,
		transparent: true,
		blending: THREE.NormalBlending,
		premultipliedAlpha: false,
		depthTest: true,
		depthWrite: false,
		side: THREE.FrontSide,
		fog: true,
		toneMapped: true,
		dithering: false,
		vertexColors: false,
		alphaToCoverage: false,
		lights: false,
		clipping: false,
	});
	material.userData.bio = { kind: 'glass-shell', lod: 'all' };
	return material;
}
