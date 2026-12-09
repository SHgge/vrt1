/**
 * @file The generalised treatment-model program `Bio_TreatmentModel`
 * (owner: cell-lookdev-artist). ART_BIBLE K.2 (Update 01), D.13 (Scene 4);
 * render review U01 condition C1 (docs/reviews/render-2026-12-05-U01-budget.md).
 *
 * ONE hand-written source for every lengthwise-cut artery model:
 *   - mode 0 (legacy, Scene 4 at 100x, treatment.js): two baked position
 *     sets blended by `uOpen`, band code per vertex (`aBand`), as before;
 *   - mode 1 (the cutaway LAD at 40x, cutaway.js): every position is
 *     computed in the vertex shader from STATE UNIFORMS (burden profile,
 *     remodelling, cap, core, crack, clot fill, block, healed step, stent
 *     open, true-blood view) and per-vertex attributes only (`aCutA` =
 *     x, t, code, mode; `aCutB` = anchor A, anchor B, angle, extra). A
 *     state change is a uniform change: nothing rebuilt, nothing uploaded.
 * The mode is a UNIFORM (`uMode`), so both users share one program key
 * (same source, no define). The fog chunks are in (fog: true, the world
 * fade and the calm glass reach every instance; `uFogAmount` 1).
 *
 * Light: lamp-and-fill with wrap, as the Scene 4 model had; the uniforms
 * are per material by default (Scene 4 keeps its dim room values) and the
 * cutaway passes the room's shared daylight objects (lighting.js
 * ROOM_SHARED). The lumen surface carries a broad wet sheen from the
 * analytic two-colour reflection (K.2.3); cut faces are matte specimen
 * faces with a thin bright bevel at their outer edges.
 *
 * The section maths below (GLSL `section()`) has a JS twin in cutaway.js
 * (`cutawaySection`): the two must stay identical (the sim clips its lanes
 * with the JS twin, audits check both).
 */
import * as THREE from 'three';

import { addFogUniforms } from '../render/fog.js';

/** Band codes of mode 1 (fragment colour and pattern). */
export const CUT_CODE = Object.freeze({
	lumen: 0,
	intima: 1, // inner layer / plaque on the cut face; depth from the lumen
	media: 2,
	adventitia: 3,
	adventitiaEdge: 4, // top outer layer: bevel at the outer edge
	fat: 5,
	muscleEdge: 6, // muscle sliver: bevel at the bottom edge
	clot: 7,
	fluid: 8, // «Бодит цус» face in the cut plane
	outer: 9,
	slabFat: 10,
	slabMuscle: 11,
	ringLumen: 12,
	ringDash: 13,
});

/**
 * The cap at the crack-prone upstream shoulder (K.2.5 row 6; bio B3, F-185
 * round 5 (i)): the cap's thickness `uPlq.y` is reduced by `thin` within
 * `near` of the crack x and back to full over `far` (model metres). Today
 * (cap 4 mm of model = 100 um) the shoulder carries 4 x 0.58 = 2.32 mm =
 * 58 um, the value the lens shows in section at the cap station (which
 * lies 3.2 cm upstream of the crack, inside `near`). ONE set of numbers
 * for the model's shader and the lens (src/bio/lens.js LENS_SECTION).
 */
export const CAP_SHOULDER = Object.freeze({ thin: 0.42, near: 0.035, far: 0.07 });

/** Geometry modes of mode 1 (aCutA.w). */
export const CUT_MODE = Object.freeze({
	column: 0, // cut face at z = 0 (or a small offset), between two anchors
	lumen: 1, // far-half lumen surface, angle in aCutB.z (pi..2 pi)
	outer: 2, // outer surface of the far half, angle 0..pi
	slabBottom: 3, // bottom of the fat / muscle slab, t along -z
	slabBack: 4, // back face of the slab, t between two anchors
	slabShelf: 5, // fat shelf beside the artery at the axis height
	ring: 6, // the ring section on its arm (full circle, curves A -> B)
	end: 7, // end faces of the model (half circle), x = aCutB.w
	ringDash: 8, // dashed age-15 outline on the ring (radius aCutB.w)
});

/** Colour slots of `uCol` (sRGB hex, lit side). */
export const MODEL_COLOR_SLOTS = Object.freeze([
	0xede6da, // 0 Wall Milk (lining, lumen surface)
	0xe4dac6, // 1 Cap Ivory (inner layer, cap)
	0xd0ad52, // 2 Core Paste
	0xe0ae38, // 3 Lipid Yellow
	0xe9cc78, // 4 Foam Butter
	0x8e6f6a, // 5 Elastic Model (inner elastic sheet)
	0xc98c86, // 6 Media Rose
	0xd6cbb6, // 7 Adventitia Linen
	0xe6cf96, // 8 Groove Fat
	0x8e3a2f, // 9 Myocardium
	0xc6c1b6, // 10 Thrombus Pale
	0x64140f, // 11 Thrombus Dark
	0xa8201a, // 12 Blood Scarlet
	0xc6c9cb, // 13 Stent Alloy
	0x9aa1a8, // 14 Satin Steel (cut-mark line)
	0xe8ecea, // 15 crystal glass
	0xf3efe4, // 16 calcium chalk
	0xe3c894, // 17 Plasma Amber
	0xd2c6b0, // 18 outer surface (adventitia, satin)
	0xe8d6a8, // 19 legacy: plaque seen from the lumen
	0xd9ccb2, // 20 legacy: plaque base (fibrous)
	0x3a2e2e, // 21 legacy: elastic line
	0xcbbfa8, // 22 legacy: outer surface
	0x5a4a46, // 23 dashed outline on the ring
]);

const VERTEX = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
uniform float uMode;
${/* legacy (mode 0) */ ''}
attribute vec3 aOpen;
attribute vec3 aOpenNormal;
attribute vec2 aBand;
uniform float uOpen;
${/* cutaway (mode 1) */ ''}
attribute vec4 aCutA; ${/* x, t, code, geometry mode */ ''}
attribute vec4 aCutB; ${/* anchor A, anchor B, angle, extra */ ''}
uniform vec4 uAge; ${/* peak severity, throat lumen radius, inner-layer thickness, streak */ ''}
uniform vec4 uPlq; ${/* core share, cap thickness, foam, crystals */ ''}
uniform vec4 uClot; ${/* pale, red, block, x of the crack */ ''}
uniform vec4 uHeal; ${/* healed 0-1, x of the healed crack, step severity, crack open 0-1 */ ''}
uniform vec4 uStent; ${/* open 0-1, struts shown 0-1, x0, x1 */ ''}
uniform vec4 uView; ${/* true blood 0/1, ring x, plasma tint, line width */ ''}
uniform vec4 uGeo; ${/* healthy lumen radius, max inner-sheet radius, media, adventitia */ ''}
uniform vec4 uProf; ${/* plaque start, throat, plaque end, fat thickness on the ring */ ''}
uniform vec4 uCoreX; ${/* core start, core end, fat bottom, muscle bottom */ ''}
uniform vec4 uRing; ${/* ring origin x offset, y, z, muscle thickness on the ring */ ''}
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec4 vA; ${/* x, depth from anchor A, strip height, code */ ''}
varying vec4 vB; ${/* section y, angle, clot flag, aux (clot top / plaque under) */ ''}
varying vec4 vC; ${/* plaque thickness under (lumen), cap, core mask, in-stent */ ''}

struct Sec { float r; float yl; float R; float yc; float hc; float o; float T; };

float plaqueProfile( float x ) {
	return x < uProf.y ? smoothstep( uProf.x, uProf.y, x ) : 1.0 - smoothstep( uProf.y, uProf.z, x );
}

Sec section( float x ) {
	Sec S;
	${/* healed crack (F-191): the whole deposit a step thicker, so the throat
	   and the ring narrow by the step; the new layer is drawn at uHeal.y */ ''}
	float s = ( uAge.x + uHeal.z * uHeal.x ) * plaqueProfile( x );
	float tI = uAge.z;
	float r0 = uGeo.x;
	float R0 = r0 + tI;
	float Rm = max( uGeo.y, R0 );
	float R = R0 + ( Rm - R0 ) * min( s, 0.4 ) / 0.4;
	float r = s <= 0.4 ? r0 : max( r0 - ( r0 - uAge.y ) * ( s - 0.4 ) / 0.6, 0.006 );
	${/* balloon / stent: the lumen opens to the healthy radius (S1 C.7), 65 % of
	   the plaque area stays
	   (pressed, still there, F-123; hyp.) */ ''}
	float inS = smoothstep( uStent.z - 0.02, uStent.z + 0.02, x ) * ( 1.0 - smoothstep( uStent.w - 0.02, uStent.w + 0.02, x ) );
	float o = uStent.x * inS;
	float A = R * R - r * r;
	float rs = mix( r, max( r, r0 ), o );
	R = sqrt( rs * rs + A * ( 1.0 - 0.35 * o ) );
	r = rs;
	S.r = r;
	S.R = R;
	S.yl = r0 - r;
	S.yc = r0 + tI - R;
	S.o = o;
	S.T = ( S.yl - r ) - ( S.yc - R );
	${/* clot: fraction of the lumen diameter filled from the plaque surface */ ''}
	float xc = uClot.w;
	float bp = 1.0 - smoothstep( 0.015, 0.05, abs( x - xc - 0.01 ) );
	float ext = 0.13 * uClot.y;
	float br = smoothstep( xc - 0.01, xc + 0.03, x ) * ( 1.0 - smoothstep( xc + 0.05 + ext, xc + 0.1 + ext, x ) );
	float bb = smoothstep( xc - 0.03, xc + 0.01, x ) * ( 1.0 - smoothstep( xc + 0.1, xc + 0.15, x ) );
	float fill = max( max( uClot.x * 0.45 * bp, uClot.y * 0.72 * br ), uClot.z * bb );
	float hc = 2.0 * r * min( fill, 1.0 );
	S.hc = mix( hc, min( hc, 0.004 ), o );
	return S;
}

float anchorY( float id, Sec S ) {
	float tM = uGeo.z;
	float tA = uGeo.w;
	if ( id < 0.5 ) return S.yc + S.R + tM + tA;
	if ( id < 1.5 ) return S.yc + S.R + tM;
	if ( id < 2.5 ) return S.yc + S.R;
	if ( id < 3.5 ) return S.yl + S.r;
	if ( id < 4.5 ) return S.yl - S.r + S.hc;
	if ( id < 5.5 ) return S.yl - S.r;
	if ( id < 6.5 ) return S.yc - S.R;
	if ( id < 7.5 ) return S.yc - S.R - tM;
	if ( id < 8.5 ) return S.yc - S.R - tM - tA;
	if ( id < 9.5 ) return uCoreX.z;
	return uCoreX.w;
}

${/* A closed curve of the section at angle a (y up, z towards the student):
   0 lumen, 2 inner sheet, 3 media outside, 4 outer, 5 fat, 6 muscle,
   7 lumen centre, 8 / 9 inside / outside a fixed circle of radius rad
   round the healthy axis (the dashed age-15 outline). */ ''}
vec2 curve( float id, float a, Sec S, float rad ) {
	vec2 u = vec2( cos( a ), sin( a ) );
	float tM = uGeo.z;
	float tA = uGeo.w;
	if ( id < 0.5 ) return vec2( S.yl, 0.0 ) + S.r * u;
	if ( id < 2.5 ) return vec2( S.yc, 0.0 ) + S.R * u;
	if ( id < 3.5 ) return vec2( S.yc, 0.0 ) + ( S.R + tM ) * u;
	float ro = S.R + tM + tA;
	if ( id < 4.5 ) return vec2( S.yc, 0.0 ) + ro * u;
	float fat = uProf.w * smoothstep( 0.35, -0.5, u.x );
	if ( id < 5.5 ) return vec2( S.yc, 0.0 ) + ( ro + fat ) * u;
	float mus = uRing.w * smoothstep( -0.55, -0.85, u.x );
	if ( id < 6.5 ) return vec2( S.yc, 0.0 ) + ( ro + fat + mus ) * u;
	if ( id < 7.5 ) return vec2( S.yl, 0.0 );
	if ( id < 8.5 ) return ( rad - 0.0012 ) * u;
	return ( rad + 0.0012 ) * u;
}

void main() {
	vec3 p;
	vec3 n;
	if ( uMode < 0.5 ) {
		p = mix( position, aOpen, uOpen );
		n = normalize( mix( normal, aOpenNormal, uOpen ) );
		vA = vec4( p.x, p.y, aBand.y, aBand.x + 20.0 );
		vB = vec4( p.y, 0.0, 0.0, 0.0 );
		vC = vec4( 0.0 );
	} else {
		float x = aCutA.x;
		float t = aCutA.y;
		float code = aCutA.z;
		float gm = aCutA.w;
		float ringX = uView.y;
		bool sectional = gm > 5.5;
		float sx = sectional && gm < 6.5 || gm > 7.5 ? ringX : x;
		Sec S = section( sx );
		float depth = 0.0;
		float H = 0.0;
		float clotFlag = 0.0;
		float aux = S.yl - S.r + S.hc;
		float ang = aCutB.z;
		if ( gm < 0.5 ) {
			float ya = anchorY( aCutB.x, S );
			float yb = anchorY( aCutB.y, S );
			${/* the fluid face exists only in the true-blood view */ ''}
			if ( code > 7.5 && code < 8.5 && uView.x < 0.5 ) yb = ya;
			p = vec3( x, mix( ya, yb, t ), aCutB.w );
			n = vec3( 0.0, 0.0, 1.0 );
			H = abs( yb - ya );
			depth = t * H;
		} else if ( gm < 1.5 ) {
			float c = cos( ang );
			float s = sin( ang );
			float y = S.yl + S.r * c;
			n = vec3( 0.0, -c, -s );
			if ( y < aux ) { y = aux; n = vec3( 0.0, 1.0, 0.0 ); clotFlag = 1.0; }
			p = vec3( x, y, S.r * s );
			H = S.T * smoothstep( 0.2, -0.85, c );
		} else if ( gm < 2.5 ) {
			float ro = S.R + uGeo.z + uGeo.w;
			n = vec3( 0.0, cos( ang ), -sin( ang ) );
			p = vec3( x, S.yc + ro * n.y, ro * n.z );
		} else if ( gm < 3.5 ) {
			p = vec3( x, anchorY( aCutB.x, S ), -t * aCutB.w );
			n = vec3( 0.0, -1.0, 0.0 );
		} else if ( gm < 4.5 ) {
			float ya = anchorY( aCutB.x, S );
			float yb = aCutB.y < -0.5 ? S.yc : anchorY( aCutB.y, S );
			p = vec3( x, mix( ya, yb, t ), -aCutB.w );
			n = vec3( 0.0, 0.0, -1.0 );
		} else if ( gm < 5.5 ) {
			float ro = S.R + uGeo.z + uGeo.w;
			p = vec3( x, S.yc, mix( -ro * 0.98, -aCutB.w, t ) );
			n = vec3( 0.0, 1.0, 0.0 );
		} else {
			${/* sections: the ring on its arm (6, 8) and the two end faces (7) */ ''}
			vec2 pa = curve( aCutB.x, ang, S, aCutB.w );
			vec2 pb = curve( aCutB.y, ang, S, aCutB.w );
			vec2 q = mix( pa, pb, t );
			H = length( pb - pa );
			depth = t * H;
			if ( gm < 7.5 && gm > 6.5 ) {
				float side = sign( aCutB.w );
				p = vec3( aCutB.w, q.x, q.y );
				n = vec3( side, 0.0, 0.0 );
			} else {
				p = vec3( ringX + uRing.x + q.y, uRing.y + q.x, uRing.z + ( gm > 7.5 ? 0.0015 : 0.0 ) );
				n = vec3( 0.0, 0.0, 1.0 );
			}
			vB.x = q.x;
		}
		float coreMask = smoothstep( uCoreX.x - 0.02, uCoreX.x + 0.03, sx ) * ( 1.0 - smoothstep( uCoreX.y - 0.03, uCoreX.y + 0.02, sx ) );
		float capT = uPlq.y * ( 1.0 - ${CAP_SHOULDER.thin.toFixed(3)} * ( 1.0 - smoothstep( ${CAP_SHOULDER.near.toFixed(3)}, ${CAP_SHOULDER.far.toFixed(3)}, abs( sx - uClot.w ) ) ) );
		vA = vec4( sx, depth, H, code );
		if ( !( gm > 5.5 ) ) vB.x = p.y;
		vB.y = ang;
		vB.z = clotFlag;
		vB.w = aux;
		vC = vec4( gm > 0.5 && gm < 1.5 ? H : S.T, capT, coreMask, S.o );
	}
	vec4 w = modelMatrix * vec4( p, 1.0 );
	vWorldPos = w.xyz;
	vWorldNormal = normalize( mat3( modelMatrix ) * n );
	vec4 mvPosition = viewMatrix * w;
	gl_Position = projectionMatrix * mvPosition;
	#include <fog_vertex>
}
`;

const FRAGMENT = /* glsl */ `
#include <common>
#include <fog_pars_fragment>
#include <dithering_pars_fragment>
uniform float uMode;
uniform vec3 uCol[ 24 ];
uniform vec3 uKeyDir;
uniform vec3 uKeyColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform float uWrap;
uniform float uWet;
uniform vec4 uAge;
uniform vec4 uPlq;
uniform vec4 uClot;
uniform vec4 uHeal;
uniform vec4 uStent;
uniform vec4 uView;
uniform vec4 uCoreX;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec4 vA;
varying vec4 vB;
varying vec4 vC;

float h21( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
vec2 h22( vec2 p ) { return fract( sin( vec2( dot( p, vec2( 127.1, 311.7 ) ), dot( p, vec2( 269.5, 183.3 ) ) ) ) * 43758.5453 ); }

${/* distance to the nearest septum of a lobule pattern (cells of size c) */ ''}
float lobules( vec2 p, float c ) {
	vec2 q = p / c;
	vec2 i = floor( q );
	vec2 f = fract( q );
	float d1 = 8.0;
	float d2 = 8.0;
	for ( int j = -1; j <= 1; j++ ) {
		for ( int k = -1; k <= 1; k++ ) {
			vec2 g = vec2( float( k ), float( j ) );
			vec2 r = g + 0.15 + 0.7 * h22( i + g ) - f;
			float dd = dot( r, r );
			if ( dd < d1 ) { d2 = d1; d1 = dd; } else if ( dd < d2 ) { d2 = dd; }
		}
	}
	return ( sqrt( d2 ) - sqrt( d1 ) ) * c;
}

${/* bubbles: 0 in a bubble's middle, 1 at its rim (cells of size c) */ ''}
float bubbles( vec2 p, float c ) {
	vec2 q = p / c;
	vec2 i = floor( q );
	vec2 o = 0.25 + 0.5 * h22( i );
	return clamp( length( fract( q ) - o ) / ( 0.32 + 0.12 * h21( i + 3.1 ) ), 0.0, 1.5 );
}

vec3 clotColour( float x, vec2 p ) {
	float pale = 1.0 - smoothstep( uClot.w + 0.015, uClot.w + 0.06, x );
	float lump = 0.86 + 0.14 * sin( p.x * 610.0 + sin( p.y * 380.0 ) * 2.0 ) * sin( p.y * 520.0 );
	vec3 dark = uCol[ 11 ] * ( 0.9 + 0.2 * smoothstep( 0.6, 1.0, sin( p.x * 260.0 + p.y * 900.0 ) ) );
	${/* pale threads crossing the dark part (fibrin) */ ''}
	float thread = smoothstep( 0.955, 1.0, abs( sin( p.x * 140.0 - p.y * 420.0 + 3.0 * sin( p.x * 37.0 + p.y * 55.0 ) ) ) );
	dark = mix( dark, uCol[ 10 ] * 0.8, thread * 0.55 );
	return mix( dark, uCol[ 10 ] * lump, pale );
}

void main() {
	int code = int( vA.w + 0.5 );
	float x = vA.x;
	float d = vA.y;
	float T = vA.z;
	vec2 cp = vec2( x, vB.x );
	vec3 albedo = uCol[ 0 ];
	float wet = 0.0;
	float bevel = 0.0;
	bool unlit = false;
	float lw = uView.w;
	if ( code >= 20 ) {
		${/* legacy Scene 4 bands (as before; vA.xy = local x, y; vA.z = pale) */ ''}
		int band = code - 20;
		int slot = band == 0 ? 0 : band == 1 ? 19 : band == 2 ? 11 : band == 3 ? 1 : band == 4 ? 2 : band == 5 ? 20 : band == 6 ? 21 : band == 7 ? 6 : band == 8 ? 7 : band == 9 ? 22 : 11;
		albedo = uCol[ slot ];
		if ( band == 7 ) albedo *= 0.9 + 0.1 * step( 0.5, fract( vA.x * 160.0 ) );
		if ( band == 8 ) albedo *= 0.92 + 0.08 * sin( vA.x * 90.0 ) * sin( vA.y * 90.0 );
		if ( band == 2 || band == 10 ) albedo = mix( albedo, vec3( 0.52, 0.50, 0.46 ) * ( 0.85 + 0.15 * sin( vA.x * 120.0 ) * sin( vA.y * 140.0 ) ), vA.z );
		if ( band == 4 ) albedo *= 0.94 + 0.1 * sin( vA.x * 70.0 + vA.y * 40.0 );
	} else if ( code == 0 ) {
		${/* lumen surface of the far half: wet lining over the wall, seen
		   through pale plasma; the deposit shows faintly yellow through a
		   thin cap; crack, clot and stent struts in place */ ''}
		float under = vC.x;
		float thin = uPlq.y > 0.0 ? 1.0 - smoothstep( 0.002, 0.007, vC.y ) : 0.0;
		float yellow = vC.z * uPlq.x * smoothstep( 0.01, 0.04, under ) * ( 0.08 + 0.3 * thin );
		yellow += uAge.w * 0.12 * smoothstep( 0.002, 0.0035, under ) * step( x, 0.1 ) * step( -0.14, x );
		albedo = mix( uCol[ 0 ], uCol[ 3 ], clamp( yellow, 0.0, 0.45 ) );
		albedo = mix( albedo, uCol[ 17 ], uView.z );
		${/* faint paving grain (an endothelial cell is about 2 mm here) */ ''}
		albedo *= 0.97 + 0.03 * h21( floor( cp * vec2( 450.0, 900.0 ) ) );
		wet = 1.0;
		${/* crack: a slit with a soft dark edge at the plaque's bottom */ ''}
		float crack = uHeal.w * ( 1.0 - smoothstep( 0.004, 0.012, abs( x - uClot.w ) ) ) * smoothstep( 0.02, 0.05, under );
		if ( crack > 0.01 ) {
			float slit = 1.0 - smoothstep( 0.0, 0.004, abs( x - uClot.w ) );
			albedo = mix( albedo, uCol[ 2 ] * 0.85, slit * uHeal.w );
			albedo *= 1.0 - 0.45 * crack * ( 1.0 - slit );
		}
		if ( vB.z > 0.01 ) {
			albedo = mix( albedo, clotColour( x, vec2( x, vB.y * 0.02 ) ), vB.z );
			wet *= 1.0 - vB.z;
		}
		${/* stent struts pressed into the surface: 8 crowns round the tube,
		   rings of zig-zags 4.8 cm apart (K.2.8) */ ''}
		if ( uStent.y > 0.01 && vC.w > 0.01 ) {
			float ring = ( x - uStent.z ) / 0.048;
			float crowns = vB.y / 6.2831853 * 8.0;
			float zig = abs( fract( crowns ) - 0.5 ) * 2.0;
			float dz = abs( fract( ring ) - 0.5 - ( zig - 0.5 ) * 0.7 );
			float strut = 1.0 - smoothstep( 0.025, 0.045, dz );
			albedo = mix( albedo, uCol[ 13 ], strut * uStent.y * smoothstep( 0.5, 0.9, vC.w ) );
		}
	} else if ( code == 1 ) {
		${/* inner layer / plaque on the cut face. d = depth below the lumen
		   surface, T = thickness to the inner elastic sheet. */ ''}
		albedo = uCol[ 1 ] * ( 0.96 + 0.04 * sin( vB.x * 2400.0 + sin( x * 90.0 ) ) );
		float capT = vC.y;
		float core = vC.z * uPlq.x * smoothstep( 0.02, 0.04, T );
		${/* the core lies DEEP in the thickened inner layer under a fibrous
		   cap; the cap is thinnest at the crack-prone shoulder (K.2.5 row 6) */ ''}
		float nearCrack = 1.0 - smoothstep( 0.0, 0.05, abs( x - uClot.w ) );
		float deep = smoothstep( 0.012, 0.025, T );
		float coreTop = max( capT, 0.2 * T * ( 1.0 - 0.85 * nearCrack ) );
		float coreBot = coreTop + core * T * 0.75 * smoothstep( 0.02, 0.06, T );
		if ( uPlq.y <= 0.0 ) { coreTop = T * 0.45; coreBot = coreTop + core * T * 0.6; }
		bool inCore = core > 0.02 && deep > 0.01 && d > coreTop && d < coreBot;
		${/* healed crack: a new ivory layer over the small clot, a faint step */ ''}
		float heal = uHeal.x * ( 1.0 - smoothstep( 0.03, 0.06, abs( x - uHeal.y ) ) );
		float healT = 0.0045 * heal;
		if ( inCore ) {
			albedo = uCol[ 2 ] * ( 0.93 + 0.1 * sin( x * 70.0 + vB.x * 40.0 ) );
			${/* cholesterol needles and chalky calcium specks */ ''}
			vec2 g = cp / 0.003;
			vec2 gi = floor( g );
			float hh = h21( gi );
			if ( hh > 1.0 - 0.22 * uPlq.w ) {
				float a = 6.2831853 * h21( gi + 7.0 );
				vec2 f = fract( g ) - 0.5;
				float along = dot( f, vec2( cos( a ), sin( a ) ) );
				float across = dot( f, vec2( -sin( a ), cos( a ) ) );
				float needle = ( 1.0 - smoothstep( 0.05, 0.09, abs( across ) ) ) * ( 1.0 - smoothstep( 0.3, 0.42, abs( along ) ) );
				albedo = mix( albedo, uCol[ 15 ], needle * 0.85 );
			} else if ( hh < 0.05 * uPlq.w && d > ( coreTop + coreBot ) * 0.5 ) {
				float spot = 1.0 - smoothstep( 0.18, 0.3, length( fract( g ) - 0.5 ) );
				albedo = mix( albedo, uCol[ 16 ], spot );
			}
		} else if ( core > 0.02 && deep > 0.01 && d > capT && d < coreBot + 0.01 ) {
			${/* foam cells at the core's shoulders and along its edges (D.9),
			   never in the cap */ ''}
			float sh = max( 1.0 - smoothstep( 0.0, 0.05, abs( x - uCoreX.x ) ), 1.0 - smoothstep( 0.0, 0.05, abs( x - uCoreX.y ) ) );
			float rim = max( 1.0 - smoothstep( 0.0, 0.007, abs( d - coreBot ) ), 1.0 - smoothstep( 0.0, 0.005, abs( d - coreTop ) ) );
			float f = uPlq.z * max( sh * step( coreTop * 0.8, d ), 0.6 * rim ) * smoothstep( 0.025, 0.045, T );
			if ( f > 0.05 ) {
				float b = bubbles( cp, 0.0032 );
				vec3 foam = mix( uCol[ 4 ] * 1.04, uCol[ 4 ] * 0.78, smoothstep( 0.75, 1.0, b ) );
				albedo = mix( albedo, foam, smoothstep( 0.05, 0.4, f ) );
			}
		}
		${/* fatty streak (age 15-25): yellow gatherings just under the lining */ ''}
		if ( uAge.w > 0.01 && d < 0.0045 && d > lw * 0.6 && x > -0.14 && x < 0.1 ) {
			float dots = 1.0 - smoothstep( 0.22, 0.36, length( fract( cp / 0.0022 ) - 0.5 ) );
			dots *= step( 0.45, h21( floor( cp / 0.0022 ) ) );
			albedo = mix( albedo, uCol[ 3 ], dots * uAge.w );
			${/* white cells and foam cells gathering (S2-03, S2-04 at model scale) */ ''}
			float b = bubbles( cp + 0.13, 0.0028 );
			float gather = uPlq.z * ( 1.0 - uPlq.x ) * step( 0.6, h21( floor( ( cp + 0.13 ) / 0.0028 ) ) );
			albedo = mix( albedo, mix( uCol[ 4 ], uCol[ 4 ] * 0.8, smoothstep( 0.75, 1.0, b ) ), gather * ( 1.0 - smoothstep( 0.8, 1.0, b ) ) );
		}
		if ( heal > 0.01 && d < healT ) albedo = mix( albedo, vec3( 0.80, 0.76, 0.68 ), 0.6 );
		if ( heal > 0.01 ) albedo *= 1.0 - 0.18 * heal * ( 1.0 - smoothstep( 0.0, 0.0007, abs( d - healT ) ) );
		${/* the crack: the cap line breaks, pale paste shows (nothing red) */ ''}
		float crack = uHeal.w * ( 1.0 - smoothstep( 0.006, 0.01, abs( x - uClot.w ) ) );
		if ( crack > 0.01 && d < coreBot && deep > 0.01 ) albedo = mix( albedo, uCol[ 2 ] * 0.92, crack );
		${/* lining: a fine bright line at the top of the inner layer */ ''}
		float lining = 1.0 - smoothstep( lw * 0.45, lw * 0.6, d );
		if ( crack > 0.5 ) lining *= 0.0;
		albedo = mix( albedo, uCol[ 0 ] * 1.06, lining );
		${/* inner elastic sheet: a thin wavy line at the bottom */ ''}
		float wave = 0.0009 * sin( x * 900.0 );
		albedo = mix( albedo, uCol[ 5 ], 1.0 - smoothstep( lw * 0.32, lw * 0.5, abs( T - d - lw * 0.4 + wave ) ) );
		${/* stent strut sections: small squares at the channel edge */ ''}
		if ( uStent.y > 0.01 && vC.w > 0.5 ) {
			float sq = step( abs( fract( ( x - uStent.z ) / 0.048 + 0.5 ) - 0.5 ) * 0.048, 0.0014 ) * step( d, 0.0028 );
			albedo = mix( albedo, uCol[ 13 ], sq * uStent.y );
		}
	} else if ( code == 2 ) {
		${/* middle layer: fine stripes round the vessel (ticks across the band) */ ''}
		albedo = uCol[ 6 ] * ( 0.9 + 0.1 * step( 0.5, fract( x / 0.0036 + 0.3 * sin( vB.x * 300.0 ) ) ) );
	} else if ( code == 3 || code == 4 ) {
		${/* outer layer: loose weave, a few tiny vessel dots */ ''}
		albedo = uCol[ 7 ] * ( 0.93 + 0.07 * sin( x * 700.0 ) * sin( vB.x * 650.0 ) );
		vec2 g = cp / 0.006;
		float dot1 = step( 0.86, h21( floor( g ) ) ) * ( 1.0 - smoothstep( 0.1, 0.18, length( fract( g ) - 0.5 ) ) );
		albedo = mix( albedo, uCol[ 6 ] * 0.7, dot1 * 0.7 );
		if ( code == 4 ) bevel = 1.0 - smoothstep( 0.0, 0.003, T - d );
	} else if ( code == 5 || code == 10 ) {
		${/* groove fat: lobules 3-8 mm with thin pale septa, soft sheen */ ''}
		float s = lobules( code == 5 ? cp : vec2( x, vWorldPos.z ), 0.0055 );
		albedo = mix( uCol[ 8 ] * 1.06, uCol[ 8 ] * 0.82, 1.0 - smoothstep( 0.0002, 0.0009, s ) );
		albedo = mix( albedo, uCol[ 7 ] * 1.05, ( 1.0 - smoothstep( 0.0, 0.00035, s ) ) * 0.6 );
		wet = 0.35;
	} else if ( code == 6 || code == 11 ) {
		${/* heart muscle sliver: fibres in the cut */ ''}
		albedo = uCol[ 9 ] * ( 0.9 + 0.1 * sin( x * 900.0 + vB.x * 1400.0 ) );
		if ( code == 6 ) bevel = 1.0 - smoothstep( 0.0, 0.003, T - d );
	} else if ( code == 7 ) {
		albedo = clotColour( x, cp );
	} else if ( code == 8 ) {
		${/* «Бодит цус»: uniform opaque red, flat like a specimen (K.2.6) */ ''}
		albedo = uCol[ 12 ];
		unlit = true;
	} else if ( code == 9 ) {
		albedo = uCol[ 18 ] * ( 0.95 + 0.05 * sin( x * 500.0 ) );
		${/* the cut-mark line where the ring is taken */ ''}
		albedo = mix( albedo, uCol[ 14 ], 1.0 - smoothstep( 0.0012, 0.002, abs( x - uView.y ) ) );
		wet = 0.25;
	} else if ( code == 12 ) {
		${/* ring channel: the inner-surface colour, or the true-blood red; clot
		   below its top */ ''}
		albedo = mix( uCol[ 0 ], uCol[ 17 ], uView.z + 0.15 );
		if ( uView.x > 0.5 ) { albedo = uCol[ 12 ]; unlit = true; }
		if ( vB.x < vB.w - 0.0005 ) { albedo = clotColour( x, cp ); unlit = false; }
	} else if ( code == 13 ) {
		albedo = uCol[ 23 ];
	}
	if ( code == 4 || code == 6 ) {
		${/* the cut mark where the ring is taken: short steel ticks at the
		   top and bottom edges of the face (the line runs round the model) */ ''}
		float tick = ( 1.0 - smoothstep( 0.0012, 0.002, abs( x - uView.y ) ) ) * ( 1.0 - smoothstep( 0.006, 0.008, T - d ) );
		albedo = mix( albedo, uCol[ 14 ], tick );
	}
	vec3 N = normalize( vWorldNormal );
	vec3 V = normalize( cameraPosition - vWorldPos );
	if ( dot( N, V ) < 0.0 ) N = -N;
	vec3 colour;
	if ( unlit ) {
		colour = albedo;
	} else {
		float ndl = dot( N, uKeyDir );
		float wrap = max( ( ndl + uWrap ) / ( 1.0 + uWrap ), 0.0 );
		vec3 fill = mix( uGroundColor, uSkyColor, 0.5 + 0.5 * N.y );
		colour = albedo * ( uKeyColor * wrap + fill ) * ( 1.0 + 0.16 * bevel );
		if ( wet > 0.0 && uWet > 0.0 ) {
			${/* broad wet sheen: Schlick (F0 about 0.02) on the analytic
			   two-colour room reflection plus a soft window lobe */ ''}
			float ndv = clamp( dot( N, V ), 0.0, 1.0 );
			float F = 0.02 + 0.98 * pow( 1.0 - ndv, 5.0 );
			vec3 R = reflect( -V, N );
			vec3 env = mix( uGroundColor, uSkyColor, smoothstep( -0.25, 0.6, R.y ) ) * 1.4;
			float lobe = pow( max( dot( R, uKeyDir ), 0.0 ), 18.0 );
			colour += wet * uWet * ( F * env + ( 0.04 + 0.5 * F ) * lobe * uKeyColor );
		}
	}
	gl_FragColor = vec4( colour, 1.0 );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <dithering_fragment>
}
`;

/** Linear colour from a lit palette value against the room's daylight. */
function litFrom(hex, light) {
	const c = new THREE.Color().setHex(hex, THREE.SRGBColorSpace);
	return c.setRGB(c.r / light.r, c.g / light.g, c.b / light.b);
}

/**
 * One instance of the generalised model program.
 * @param {object} o
 * @param {0|1} o.mode  0 legacy Scene 4 (baked), 1 cutaway (state uniforms)
 * @param {object} [o.light]  uniform objects { uKeyDir, uKeyColor, uSkyColor,
 *   uGroundColor } (shared by reference, e.g. ROOM_SHARED); default: own
 * @param {number[]} [o.colors]  24 sRGB hex values (default MODEL_COLOR_SLOTS)
 * @param {THREE.Color} [o.litReference]  the light the palette's lit values
 *   are divided by (default the room daylight, linear)
 * @param {number} [o.wrap]  wrap of the key (0.5 = the Scene 4 model)
 * @returns {THREE.ShaderMaterial} name `Bio_TreatmentModel`
 */
export function createModelMaterial(o = {}) {
	const ref = o.litReference || new THREE.Color().setHex(0xfff6ea, THREE.SRGBColorSpace);
	const cols = (o.colors || MODEL_COLOR_SLOTS).map((h) => litFrom(h, ref));
	const light = o.light || {
		uKeyDir: { value: new THREE.Vector3(0.3, 0.5, 0.8).normalize() },
		uKeyColor: { value: new THREE.Color(1, 1, 1) },
		uSkyColor: { value: new THREE.Color(0.3, 0.3, 0.3) },
		uGroundColor: { value: new THREE.Color(0.2, 0.2, 0.2) },
	};
	const uniforms = addFogUniforms({
			uMode: { value: o.mode === 1 ? 1 : 0 },
			uOpen: { value: 0 },
			uWrap: { value: o.wrap === undefined ? 0.5 : o.wrap },
			uWet: { value: o.mode === 1 ? 1 : 0 },
			uAge: { value: new THREE.Vector4(0, 0.015, 0.0078, 0) },
			uPlq: { value: new THREE.Vector4(0, 0, 0, 0) },
			uClot: { value: new THREE.Vector4(0, 0, 0, 0) },
			uHeal: { value: new THREE.Vector4(0, 0, 0, 0) },
			uStent: { value: new THREE.Vector4(0, 0, -1, -1) },
			uView: { value: new THREE.Vector4(0, 0, 0.12, 0.0025) },
			uGeo: { value: new THREE.Vector4(0.06, 0.08, 0.0105, 0.0117) },
			uProf: { value: new THREE.Vector4(-0.18, -0.02, 0.22, 0.03) },
			uCoreX: { value: new THREE.Vector4(-0.14, 0.16, -0.13, -0.145) },
			uRing: { value: new THREE.Vector4(0, 0.26, 0, 0.015) },
	});
	uniforms.uCol = { value: cols };
	// light: by reference (not cloned by merge)
	uniforms.uKeyDir = light.uKeyDir;
	uniforms.uKeyColor = light.uKeyColor;
	uniforms.uSkyColor = light.uSkyColor;
	uniforms.uGroundColor = light.uGroundColor;
	const material = new THREE.ShaderMaterial({
		name: 'Bio_TreatmentModel',
		uniforms,
		vertexShader: VERTEX,
		fragmentShader: FRAGMENT,
		side: THREE.DoubleSide,
		fog: true,
		dithering: true,
	});
	material.userData.bio = { kind: 'treatment-model', lod: 'all', mode: o.mode === 1 ? 'cutaway' : 'legacy' };
	return material;
}
