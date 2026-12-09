/**
 * @file The tissue material family of Scenes 2-4: plaque, cap, core,
 * crystals, calcium, lipid droplets, the pale mound, the dark red mass and
 * fibrin (owner: cell-lookdev-artist).
 *
 * ONE hand-written opaque shader source, variants by define (programs:
 * PB E.3, ART F.7 item 6). It evaluates the declared rig of lighting.js
 * (lamp + hemisphere fill, no loop over lights), a baked-texture normal
 * (tissue-textures.js; no noise per pixel), the shared fog chunk with the
 * haze strength, and dithering. Matte by default: only crystals, the wet
 * core and the thin cap carry a broad highlight (B.2 rules; part G "no wet
 * highlight on anything red"). No emissive term on anything living (L-3).
 *
 * Kinds (option `kind`, one define each):
 *   section  wall window, lifted blocks, the side slope and the hero cap of
 *            the tear (TISSUE_SECTION). Per vertex `aSection` = (x along
 *            the stream in m, depth below the lining in m, face code,
 *            distance to the bevelled cut edge in m); face code 0 cut face,
 *            1 lining on top, 2 broken lower edge, 3 torn edge of the flap,
 *            4 floor of exposed core. The layer of a cut face is chosen by
 *            depth against uniforms (uLayers), so growth under the age dial
 *            is a uniform change, never a rebuild. `aThin` (0-1): how thin
 *            the cap is under a lining point (yellow shows through, D.9).
 *   mineral  cholesterol crystals and calcium specks in ONE instanced mesh
 *            (render review 8); per instance `aKind` 0 crystal, 1 calcium.
 *   lipid    plain Lipid Yellow droplets (the swallows of S2-04, D.8).
 *   foam     still foam cells of the plaque interior (Foam Butter, packed
 *            bubbles, paler droplets under the surface, high wrap; D.8).
 *   mound    pale platelet mass (Thrombus Pale, lumpy, D.11 b).
 *   dark     red thrombus mass (Thrombus Dark, packed-cell pattern, D.11 d).
 *   fibrin   fibrin threads (Fibrin Thread, nearly unlit to hold contrast).
 *
 * Instance colour: a mesh with `instanceColor` (three.js defines
 * USE_INSTANCING_COLOR) multiplies the albedo by it (scan-net.js depth
 * tint); every other mesh compiles as before.
 *
 * Vertex options (defines):
 *   TISSUE_GROW_MESH  a mesh that grows from its footprint: attributes
 *                     aBase, aBaseNormal (collapsed shape), aOrder (0-1:
 *                     when this vertex rises); uniform uGrow 0-1
 *   TISSUE_MORPH2     two morph targets as vertex attributes (aMorphA / B
 *                     positions, aMorphNA / NB normal deltas), weights in
 *                     the uniform uMorph (ART D.10: split, flap lift)
 *   TISSUE_BIRTH      per-instance `aBirth` = (birth time, growth span) on
 *                     the clock uClock; an instance grows in over its span
 *   TISSUE_GROW_LENGTH  with TISSUE_BIRTH: grow along +Y only (a thread
 *                     grows out from its start)
 * The motion hook of motion-hook.js is honoured (bioPos, bioNormal, bioVar,
 * bioInstance), so src/sim may drive any of these.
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

/** Palette of ART_BIBLE C.1 used by the tissue family (sRGB, lit side). */
export const TISSUE_PALETTE = Object.freeze({
	wallMilk: 0xede6da,
	wallShade: 0xa99c8e,
	lipidYellow: 0xe0ae38,
	foamButter: 0xe9cc78,
	corePaste: 0xd0ad52,
	capIvory: 0xe4dac6,
	crystalGlass: 0xe8ecea,
	calciumChalk: 0xf3efe4,
	thrombusPale: 0xc6c1b6,
	thrombusDark: 0x64140f,
	fibrinThread: 0xeee8dc,
	ldlGold: 0xf4cb4e,
});

const VERTEX = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
#ifdef TISSUE_SECTION
	attribute vec4 aSection;
	attribute float aThin;
	varying vec4 vSection;
	varying float vThin;
#endif
#ifdef TISSUE_GROW_MESH
	attribute vec3 aBase;
	attribute vec3 aBaseNormal;
	attribute float aOrder;
	uniform float uGrow;
#endif
#ifdef TISSUE_MORPH2
	attribute vec3 aMorphA;
	attribute vec3 aMorphB;
	attribute vec3 aMorphNA;
	attribute vec3 aMorphNB;
	uniform vec2 uMorph;
#endif
#ifdef TISSUE_BIRTH
	attribute vec2 aBirth;
	uniform float uClock;
#endif
#ifdef TISSUE_KIND
	attribute float aKind;
	varying float vKind;
#endif
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vObjPos;
varying vec3 vObjNormal;
#ifdef USE_INSTANCING_COLOR
	varying vec3 vInstTint;
#endif
#include <${BIO_MOTION_PARS}>

void main() {
	vec3 bioPos = position;
	vec3 bioNormal = normal;
	vec4 bioVar = vec4( 1.0, 1.0, 0.0, 0.0 );
	#ifdef USE_INSTANCING
		mat4 bioInstance = instanceMatrix;
	#else
		mat4 bioInstance = mat4( 1.0 );
	#endif
	vObjPos = position;
	vObjNormal = normal;
	#ifdef TISSUE_GROW_MESH
		float g = smoothstep( aOrder, aOrder + 0.35, uGrow * 1.35 );
		bioPos = mix( aBase, position, g );
		bioNormal = normalize( mix( aBaseNormal, normal, g ) );
	#endif
	#ifdef TISSUE_MORPH2
		bioPos += aMorphA * uMorph.x + aMorphB * uMorph.y;
		bioNormal = normalize( bioNormal + aMorphNA * uMorph.x + aMorphNB * uMorph.y );
	#endif

	#include <${BIO_MOTION_MAIN}>

	#ifdef TISSUE_BIRTH
		float born = clamp( ( uClock - aBirth.x ) / max( aBirth.y, 1e-3 ), 0.0, 1.0 );
		born = born * born * ( 3.0 - 2.0 * born );
		#ifdef TISSUE_GROW_LENGTH
			bioPos.y *= born;
			bioPos.xz *= step( 1e-4, born );
		#else
			bioPos *= born;
		#endif
	#endif
	float bioSize = bioVar.x > 0.0 ? bioVar.x : 1.0;
	float bioFlat = bioVar.y > 0.0 ? bioVar.y : 1.0;
	vec3 bioScale = vec3( bioSize, bioSize * bioFlat, bioSize );
	bioPos *= bioScale;
	bioNormal = normalize( bioNormal / bioScale );

	mat4 toWorld = modelMatrix * bioInstance;
	vec4 worldPos = toWorld * vec4( bioPos, 1.0 );
	vWorldPos = worldPos.xyz;
	vWorldNormal = normalize( mat3( toWorld ) * bioNormal );
	#ifdef TISSUE_SECTION
		vSection = aSection;
		vThin = aThin;
	#endif
	#ifdef TISSUE_KIND
		vKind = aKind;
	#endif
	#ifdef USE_INSTANCING_COLOR
		vInstTint = instanceColor;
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
uniform vec3 uColA;
uniform vec3 uColB;
uniform vec3 uColC;
uniform vec3 uColD;
uniform vec3 uColE;
uniform float uWrap;
uniform float uSpec;
uniform float uGloss;
uniform float uFlat;
uniform float uBump;
uniform float uTexScale;
uniform float uGain;
uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform sampler2D uTexC;
uniform float uFoamMix;
uniform vec3 uBloodVeil; ${/* start, end (m from the eye), amount */ ''}
uniform vec3 uBloodVeilColor;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vObjPos;
varying vec3 vObjNormal;
#ifdef TISSUE_SECTION
	uniform sampler2D uPave;
	uniform sampler2D uPaveD;
	uniform vec4 uLayers; ${/* lining, cap bottom, core top, core tilt (per m along) */ ''}
	uniform vec4 uLook; ${/* dots threshold, streak amount, top disorder, thin tint */ ''}
	uniform vec4 uTicks; ${/* x of the ladder, its width, first depth, spacing */ ''}
	varying vec4 vSection;
	varying float vThin;
#endif
#ifdef TISSUE_KIND
	varying float vKind;
#endif
#ifdef USE_INSTANCING_COLOR
	varying vec3 vInstTint;
#endif

${/* Perturbs N by a slope (d h / d u, d h / d v) given in texture units,
   with a cotangent frame from screen derivatives (no tangent attribute). */ ''}
vec3 bumpNormal( vec3 N, vec3 p, vec2 uv, vec2 slope ) {
	vec3 q0 = dFdx( p );
	vec3 q1 = dFdy( p );
	vec2 st0 = dFdx( uv );
	vec2 st1 = dFdy( uv );
	vec3 q1perp = cross( q1, N );
	vec3 q0perp = cross( N, q0 );
	vec3 T = q1perp * st0.x + q0perp * st1.x;
	vec3 B = q1perp * st0.y + q0perp * st1.y;
	float det = max( dot( T, T ), dot( B, B ) );
	float scale = det == 0.0 ? 0.0 : inversesqrt( det );
	return normalize( N - ( slope.x * T + slope.y * B ) * scale );
}

${/* Triplanar sample of a slope texture in object space; returns
   (perturbed object normal) and the blended B / A channels in 'extra'. */ ''}
vec3 triplanar( sampler2D tex, vec3 p, vec3 n, float k, out vec2 extra ) {
	vec3 w = abs( n );
	w = w * w * w;
	w /= ( w.x + w.y + w.z );
	vec4 tx = texture2D( tex, p.yz * k );
	vec4 ty = texture2D( tex, p.zx * k );
	vec4 tz = texture2D( tex, p.xy * k );
	vec2 gx = tx.rg * 2.0 - 1.0;
	vec2 gy = ty.rg * 2.0 - 1.0;
	vec2 gz = tz.rg * 2.0 - 1.0;
	extra = w.x * tx.ba + w.y * ty.ba + w.z * tz.ba;
	vec3 grad = w.x * vec3( 0.0, gx.x, gx.y ) + w.y * vec3( gy.y, 0.0, gy.x ) + w.z * vec3( gz.x, gz.y, 0.0 );
	return normalize( n + uBump * grad );
}

vec3 lightIt( vec3 albedo, vec3 N, vec3 V, float spec ) {
	float ndl = dot( N, uLampDir );
	float wrap = max( ( ndl + uWrap ) / ( 1.0 + uWrap ), 0.0 );
	float up = dot( N, uUpDir );
	vec3 fill = mix( uSkyColor, uGroundColor, 0.5 - 0.5 * up );
	vec3 H = normalize( uLampDir + V );
	float s = spec * pow( max( dot( N, H ), 0.0 ), uGloss ) * step( 0.0, ndl );
	vec3 lit = albedo * ( uLampColor * wrap + fill ) + uLampColor * s;
	${/* Specimen lighting (cut faces, D.6 item 3): partly flat. */ ''}
	return mix( lit, albedo * ( uLampColor * 0.62 + fill ) + uLampColor * s, uFlat );
}

void main() {
	vec3 N = normalize( vWorldNormal );
	vec3 V = normalize( cameraPosition - vWorldPos );
	if ( dot( N, V ) < 0.0 ) N = -N;
	vec3 albedo = uColA;
	float spec = uSpec;
	float alpha = 1.0;

	#ifdef TISSUE_SECTION
		float along = vSection.x;
		float depth = vSection.y;
		float face = floor( vSection.z + 0.5 );
		vec2 uvCap = vec2( along, depth ) * 2.0; ${/* 0.5 m per repeat */ ''}
		if ( face == 1.0 ) {
			${/* The lining on top: the aligned paving, disordered over a plaque
			   (D.5), yellow showing through where the cap is thin (D.9). */ ''}
			vec2 uvP = vec2( along, depth ) / 4.0;
			vec4 pa = texture2D( uPave, uvP );
			vec4 pd = texture2D( uPaveD, uvP * 2.0 );
			vec4 t = mix( pa, pd, uLook.z );
			vec2 sl = ( t.rg * 2.0 - 1.0 ) * 0.3 * 2.2;
			float h = t.b;
			float furrow = 1.0 - smoothstep( 0.05, 0.3, h );
			albedo = mix( uColA, uColB, furrow * 0.18 );
			float thin = vThin * uLook.w;
			${/* Yellow through the thin cap, mottled so it reads as depth, not paint. */ ''}
			float mott = texture2D( uTexB, uvP * 0.7 ).b;
			albedo = mix( albedo, uColC, thin * ( 0.35 + 0.45 * mott ) );
			N = bumpNormal( N, vWorldPos, uvP * 4.0, sl * 0.35 );
			spec = uSpec * ( 0.6 + 0.8 * thin ) * ( 0.55 + 0.45 * smoothstep( 0.2, 0.8, h ) );
		} else if ( face == 4.0 ) {
			${/* Exposed core at the tear: pale yellow paste, glints (D.10). */ ''}
			vec4 c = texture2D( uTexB, vec2( along, depth + vSection.w ) * 1.2 );
			albedo = mix( uColE, uColC, c.b * 0.6 );
			N = bumpNormal( N, vWorldPos, vec2( along, vSection.w ) * 1.2, ( c.rg * 2.0 - 1.0 ) * 0.5 );
			spec = 0.1 + 0.3 * c.a;
		} else {
			${/* Cut faces: the layer by depth (uLayers), lit like a specimen. */ ''}
			float coreTop = uLayers.z + uLayers.w * along;
			vec4 f = texture2D( uTexA, uvCap );
			float fb = f.b * 0.8;
			vec2 sl = ( f.rg * 2.0 - 1.0 ) * 0.35;
			if ( depth < uLayers.x ) {
				albedo = uColA;
				spec = 0.0;
			} else if ( depth < uLayers.y ) {
				${/* Fibrous cap: Cap Ivory with lamellae. */ ''}
				albedo = uColD * ( 0.76 + 0.47 * fb );
				spec = 0.04;
			} else if ( depth >= coreTop ) {
				vec4 c = texture2D( uTexB, vec2( along, depth ) * 1.2 );
				albedo = mix( uColE, uColC, c.b * 0.65 ) * ( 0.94 + 0.12 * c.a );
				sl = ( c.rg * 2.0 - 1.0 ) * 0.5;
				spec = 0.1 + 0.35 * c.a;
				${/* The ragged top of the core, not a ruler line. */ ''}
				float edge = smoothstep( 0.0, 0.05, depth - coreTop - 0.02 * ( c.b - 0.5 ) );
				albedo = mix( uColD * 0.92, albedo, edge );
			} else {
				${/* Inner-layer matrix: paler ivory; droplet gatherings appear by
				   rank as the dial runs (uLook.x); a yellow streak wash (uLook.y). */ ''}
				albedo = uColD * ( 0.92 + 0.17 * fb );
				${/* Gatherings are sparse: their own repeat of 1.67 m. */ ''}
				vec4 fd = texture2D( uTexA, vec2( along, depth ) * 0.6 + 0.37 );
				float drops = smoothstep( 0.3, 0.6, texture2D( uTexC, vec2( along, depth ) * 11.0 ).b );
				float drop = drops * step( 0.02, fd.a ) * step( fd.a, uLook.x );
				float streak = uLook.y * smoothstep( uLayers.x, uLayers.x + 0.06, depth ) * ( 1.0 - smoothstep( 0.3, 0.75, depth ) );
				albedo = mix( albedo, uColC, clamp( streak * ( 0.35 + 0.4 * fb ), 0.0, 1.0 ) );
				albedo = mix( albedo, uColC, drop * 0.95 );
				spec = 0.04 + 0.25 * drop;
			}
			${/* Depth gradient: a cut face darkens a little with depth (no AO pass). */ ''}
			albedo *= 1.0 - 0.12 * smoothstep( 0.2, 1.6, depth );
			if ( face == 2.0 ) albedo *= 0.9; ${/* broken lower edge: in shade */ ''}
			if ( face == 3.0 ) {
				${/* Torn edge of the flap: frayed fibres by shading only (a cut by
				   coverage would show the open space under the flap; open, J.4). */ ''}
				albedo *= 0.9 + 0.1 * smoothstep( 0.0, 0.04, vSection.w - 0.03 * f.b );
			}
			N = bumpNormal( N, vWorldPos, uvCap, sl );
			${/* Bevel: a thin bright edge marks the cut as deliberate (D.6). */ ''}
			float bevel = 1.0 - smoothstep( 0.006, 0.014, vSection.w );
			if ( face < 2.5 ) albedo = mix( albedo, vec3( 1.0 ) * 0.95, bevel * 0.6 * step( face, 0.5 ) );
			${/* Tick ladder: drawn marks one red-cell width apart (D.6), no text. */ ''}
			float inLadder = step( uTicks.x, along ) * step( along, uTicks.x + uTicks.y ) * step( uTicks.z, depth );
			float tk = fract( ( depth - uTicks.z ) / uTicks.w );
			${/* a tick 6 % of the spacing high at the middle of each step */ ''}
			float tick = inLadder * step( abs( tk - 0.5 ), 0.03 );
			albedo = mix( albedo, vec3( 0.03, 0.035, 0.04 ), tick );
		}
	#endif

	#ifdef TISSUE_MINERAL
		vec2 ex;
		vec3 nObj = triplanar( uTexB, vObjPos, normalize( vObjNormal ), uTexScale, ex );
		if ( vKind < 0.5 ) {
			${/* Cholesterol crystal: glassy, the only sharp highlight (D.9).
			   Colourless glass: a light body that takes the paste's colour a
			   little, and the highlight. */ ''}
			albedo = uColA * ( 0.62 + 0.2 * ex.x );
			spec = uSpec;
		} else {
			${/* Calcium: chalky, grainy, matte (F-082; OPEN-3). */ ''}
			albedo = uColB * ( 0.88 + 0.2 * ex.x );
			spec = 0.0;
			N = normalize( N + 0.35 * ( nObj - normalize( vObjNormal ) ) );
		}
	#endif

	#ifdef TISSUE_TRIPLANAR
		${/* Mound, dark mass, lipid: lumps from a baked texture (object space). */ ''}
		vec2 ex;
		vec3 nObj = triplanar( uTexA, vObjPos, normalize( vObjNormal ), uTexScale, ex );
		N = normalize( N + ( nObj - normalize( vObjNormal ) ) );
		float cavity = ex.y;
		albedo = mix( uColA, uColB, clamp( cavity * 0.9 + ex.x * 0.2, 0.0, 1.0 ) );
		#ifdef TISSUE_FOAM
			${/* Paler round droplets under the surface (D.8): butter full of
			   bubbles. Lipid droplets share this program with uFoamMix 0
			   (plain lumps), foam cells use 1 (T-006 program pass). */ ''}
			vec3 foamAlbedo = mix( mix( uColA, uColB, cavity * 0.7 ), uColC, ex.x * 0.55 );
			albedo = mix( albedo, foamAlbedo, uFoamMix );
		#endif
		#ifdef TISSUE_MACRO
			${/* One hero from monocyte to foam cell (D.8): the white cell's
			   folded surface and pearl colour fade into bubbles and butter
			   as uFoamMix rises (a breath of yellow for the macrophage). */ ''}
			vec2 exR;
			vec3 nR = triplanar( uTexB, vObjPos, normalize( vObjNormal ), uTexScale * 1.6, exR );
			vec3 foamA = mix( mix( uColA, uColB, cavity * 0.7 ), uColC, ex.x * 0.55 );
			vec3 pearl = uColD * ( 1.0 - 0.4 * exR.x );
			albedo = mix( pearl, foamA, uFoamMix );
			N = normalize( normalize( vWorldNormal ) + mix( nR - normalize( vObjNormal ), nObj - normalize( vObjNormal ), uFoamMix ) );
			if ( dot( N, V ) < 0.0 ) N = -N;
		#endif
	#endif

	#ifdef TISSUE_FIBRIN
		albedo = uColA;
	#endif
	#ifdef USE_INSTANCING_COLOR
		${/* Per-instance tint (only meshes that set instanceColor compile
		   this: the scan-plate net's depth tint, scan-net.js). */ ''}
		albedo *= vInstTint;
	#endif

	vec3 colour = lightIt( albedo * uGain, N, V, spec );
	${/* Blood veil (preview review M-1): a tissue face seen through metres of
	   blood reads red, never through the beige near tint of the haze alone
	   - at 20,000x a few metres are hundreds of micrometres of blood
	   (F-008, F-011). Like the cells' depth reddening: one distance, one
	   smoothstep, one mix. */ ''}
	float veil = uBloodVeil.z * smoothstep( uBloodVeil.x, uBloodVeil.y, distance( vWorldPos, cameraPosition ) );
	colour = mix( colour, uBloodVeilColor, veil );
	gl_FragColor = vec4( colour, alpha );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <dithering_fragment>
}
`;

const P = TISSUE_PALETTE;

/** Blood veil (start m, end m, amount from the eye; preview review M-1):
 *  OFF by default (lifted blocks, the wall window and the sections are
 *  read through still haze, their layers must stay true in colour); ON
 *  (`bloodVeil: LUMEN_VEIL`) for tissue that stands IN the flowing blood
 *  in front of the seat - the deposit's face, the hero cap, the clot - so
 *  that metres of blood between the eye and the face read red (F-008,
 *  F-011), even where the face hides the far haze. */
export const BLOOD_VEIL_OFF = Object.freeze([0, 1, 0]);
export const LUMEN_VEIL = Object.freeze([2, 7.5, 0.8]);

/** Look-dev values per kind (hyp.; desktop captures, then the headset). */
const LOOK = {
	section: {
		a: P.wallMilk, // lining
		b: P.wallShade, // furrows of the lining
		c: P.lipidYellow, // fat (dots, streak, thin cap)
		d: P.capIvory, // cap and inner-layer matrix
		e: P.corePaste, // core
		wrap: 0.6,
		spec: 0.18,
		gloss: 16,
		flat: 0.5,
		bump: 1,
		gain: 1.08,
	},
	mineral: {
		a: P.crystalGlass,
		b: P.calciumChalk,
		wrap: 0.5,
		spec: 1.1,
		gloss: 70,
		flat: 0.2,
		bump: 1,
		texScale: 6,
		gain: 1.0,
	},
	lipid: {
		a: P.lipidYellow,
		b: P.lipidYellow,
		wrap: 0.8,
		spec: 0.22,
		gloss: 12,
		flat: 0.0,
		bump: 0.25,
		texScale: 4,
		gain: 1.0,
	},
	mound: {
		a: P.thrombusPale,
		b: 0xa9a399,
		wrap: 0.7,
		spec: 0.0,
		gloss: 8,
		flat: 0.0,
		bump: 1.4,
		texScale: 2.2,
		gain: 1.02,
	},
	dark: {
		a: P.thrombusDark,
		b: 0x3c0c09,
		wrap: 0.5,
		spec: 0.0,
		gloss: 8,
		flat: 0.0,
		bump: 1.2,
		texScale: 3.2,
		gain: 1.25,
	},
	foam: {
		a: P.foamButter,
		b: 0xb99a4c,
		c: 0xf5e6b8,
		wrap: 0.9,
		spec: 0.06,
		gloss: 10,
		flat: 0.15,
		bump: 1.1,
		texScale: 1.3,
		gain: 1.0,
	},
	macrophage: {
		a: P.foamButter,
		b: 0xb99a4c,
		c: 0xf5e6b8,
		d: 0xdad9d2, // Leuko Pearl (monocyte)
		wrap: 0.85,
		spec: 0.04,
		gloss: 10,
		flat: 0.1,
		bump: 1.0,
		texScale: 3.5,
		gain: 1.0,
	},
	fibrin: {
		a: P.fibrinThread,
		b: P.fibrinThread,
		wrap: 1.0,
		spec: 0.0,
		gloss: 8,
		flat: 0.3,
		bump: 0,
		gain: 1.0,
	},
};

/**
 * @param {object} o
 * @param {'section'|'mineral'|'lipid'|'foam'|'mound'|'dark'|'fibrin'} o.kind
 * @param {object} o.textures  getTissueTextures()
 * @param {THREE.Texture} [o.paving]  aligned wall paving (section)
 * @param {THREE.Texture} [o.pavingDisordered]  disordered paving (section)
 * @param {object} [o.defines]  extra vertex options (TISSUE_GROW_MESH ...)
 * @param {boolean} [o.alphaToCoverage]  frayed edges (hero cap)
 * @param {string} [o.name]
 * @param {number[]} [o.bloodVeil]  [start, end, amount] (LUMEN_VEIL)
 */
export function createTissueMaterial(o) {
	registerBioChunks();
	const look = LOOK[o.kind];
	if (!look) throw new Error(`createTissueMaterial: unknown kind "${o.kind}"`);
	const tex = o.textures;
	const defines = Object.assign({ BIO_HAZE: '' }, o.defines || {});
	if (o.kind === 'section') defines.TISSUE_SECTION = '';
	if (o.kind === 'mineral') {
		defines.TISSUE_MINERAL = '';
		defines.TISSUE_KIND = '';
	}
	if (['lipid', 'mound', 'dark', 'foam'].includes(o.kind))
		defines.TISSUE_TRIPLANAR = '';
	// lipid and foam: one program, the look by uFoamMix (0 lipid, 1 foam)
	if (o.kind === 'foam' || o.kind === 'lipid') defines.TISSUE_FOAM = '';
	if (o.kind === 'macrophage') {
		defines.TISSUE_TRIPLANAR = '';
		defines.TISSUE_MACRO = '';
	}
	if (o.kind === 'fibrin') defines.TISSUE_FIBRIN = '';
	const texA = {
		section: tex.capFibre,
		mineral: tex.corePaste,
		lipid: tex.bubbles,
		mound: tex.bubbles,
		foam: tex.bubbles,
		macrophage: tex.bubbles,
		dark: tex.packedCells,
		fibrin: tex.capFibre,
	}[o.kind];
	const uniforms = THREE.UniformsUtils.merge([
		THREE.UniformsLib.fog,
		{
			uColA: { value: litAlbedo(look.a) },
			uColB: { value: litAlbedo(look.b || look.a) },
			uColC: { value: litAlbedo(look.c || look.a) },
			uColD: { value: litAlbedo(look.d || look.a) },
			uColE: { value: litAlbedo(look.e || look.a) },
			uWrap: { value: look.wrap },
			uSpec: { value: look.spec },
			uGloss: { value: look.gloss },
			uFlat: { value: look.flat },
			uBump: { value: look.bump },
			uTexScale: { value: look.texScale || 1 },
			uGain: { value: look.gain },
			uHazeStrength: { value: HAZE.strength.wall },
			uGrow: { value: 1 },
			uMorph: { value: new THREE.Vector2(0, 0) },
			uClock: { value: 0 },
			uFoamMix: { value: o.kind === 'foam' ? 1 : 0 },
			uBloodVeil: { value: new THREE.Vector3(...(o.bloodVeil || BLOOD_VEIL_OFF)) },
			uBloodVeilColor: { value: linearColor(PALETTE.bloodHaze) },
			// section: lining 1.5 cm, no cap, no core; nothing revealed
			uLayers: { value: new THREE.Vector4(0.015, 0.015, 99, 0) },
			uLook: { value: new THREE.Vector4(0, 0, 0, 0.6) },
			uTicks: { value: new THREE.Vector4(-99, 0, 0, 0.156) },
		},
	]);
	Object.assign(uniforms, BIO_SHARED);
	uniforms.uTexA = { value: texA };
	uniforms.uTexB = { value: o.kind === 'macrophage' ? o.ruffle || tex.bubbles : tex.corePaste };
	uniforms.uTexC = { value: tex.bubbles };
	uniforms.uPave = { value: o.paving || tex.capFibre };
	uniforms.uPaveD = { value: o.pavingDisordered || o.paving || tex.capFibre };
	const material = new THREE.ShaderMaterial({
		name: o.name || `Bio_Tissue_${o.kind}`,
		defines,
		uniforms,
		vertexShader: VERTEX,
		fragmentShader: FRAGMENT,
		fog: true,
		dithering: true,
		side: o.doubleSide ? THREE.DoubleSide : THREE.FrontSide,
	});
	material.alphaToCoverage = !!o.alphaToCoverage;
	material.userData.bio = { kind: `tissue-${o.kind}`, lod: 'all' };
	return material;
}

/**
 * Sets the layers of a section material from a plaque state (S1 F.2
 * variables; the state object is src/sim's):
 *   capThicknessM  cap thickness in scene m (0 = no cap)
 *   coreTopM       depth of the core's top below the lining (Infinity = none)
 *   coreTilt       rise of the core top per m along the face (lens edge)
 *   dots           share of droplet gatherings shown (0-1; S2-01)
 *   streak         yellow wash of a fatty streak (0-1)
 *   disorder       lining disorder on top faces (0 aligned, 1 polygons)
 *   thinTint       strength of yellow through a thin cap (0-1)
 */
export function setSectionState(material, s) {
	const u = material.uniforms;
	const lining = 0.015;
	const cap = s.capThicknessM || 0;
	u.uLayers.value.set(
		lining,
		lining + cap,
		Number.isFinite(s.coreTopM) ? s.coreTopM : 99,
		s.coreTilt || 0,
	);
	u.uLook.value.set(
		s.dots || 0,
		s.streak || 0,
		s.disorder || 0,
		s.thinTint === undefined ? 0.6 : s.thinTint,
	);
}
