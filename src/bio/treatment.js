/**
 * @file Scene 4 (tube, balloon, mesh tube): the cut-open artery model at
 * 100x, the guide wire, the guide catheter's tip, the balloons, the stent
 * and the angiogram picture (owner: cell-lookdev-artist). ART_BIBLE D.13,
 * F (Scene 4), G; S1 F.4; FACTS F-123 to F-125, F-155, F-177.
 *
 * Nothing here reads input or owns a clock: the catheter controls of
 * src/core/catheter.js own the values (wire.s, balloon.pressure / open /
 * phase, stent.open / phase / withdrawT) and the scene calls
 * `world.update(dt, catheter)` once per frame; every change is a uniform
 * (no rebuild, no allocation per frame). Skip paths use `setModel(stage)`.
 *
 * Scale: 100x (F-155): lumen 30 cm wide, wall 7.5 cm, guide wire 3.6 cm,
 * stent 30 cm x 1.8 m, struts 6-8 mm (60-81 um, F-124). The plaque state
 * is S1 F.2 at age 52 (burden 0.70 over the core, shoulders of 0.2 m);
 * after the stent the plaque area is kept and the wall moves outward (S1
 * F.4: inner elastic sheet 1.94 -> 2.21 mm): "pressed flat, still there"
 * (F-123). The clot is pressed into a thin layer, not removed.
 *
 * Names: Device_Scene4 (group), Artery_Model (the cut model: one mesh,
 * all layers), Device_Wire, Device_Catheter, Device_Balloon (first
 * balloon), Device_StentBalloon, Device_Stent (instanced struts),
 * Device_AngioScreen (the picture). Exaggeration hooks: Artery_Model
 * 'cutaway' + 'clarity-tint' (layers tinted, X-09) and the scene's
 * 'other-magnification' (X-10, 100x); the angiogram picture
 * 'other-magnification' with its own computed factor (`screenPmag`).
 */
import * as THREE from 'three';

import { PALETTE, linearColor, litAlbedo } from './palette.js';
import { TISSUE_PALETTE } from './tissue-material.js';
import { seededRandom } from './noise.js';

/** Model geometry at 100x (metres of the model; 1 m here = 1 cm real). */
export const MODEL = Object.freeze({
	magnification: 100,
	length: 2.4,
	lumenR: 0.15, // 3.0 mm lumen (F-123, F-155)
	media: 0.027, // shares of the 0.75 mm wall (F-031, F-033), outer layers
	adventitia: 0.03,
	burden: 0.7, // S1 F.2 at age 52
	coreHalf: 0.45, // flat burden over the 9 mm core (F-080)
	shoulder: 0.2, // 2 mm shoulders (S1 F.2)
	capT: 0.0055, // 55 um cap (F-086)
	coreShare: 0.3,
	clot: Object.freeze({ x0: -0.25, x1: 0.4, pale: 0.08 }),
	clotPressed: 0.012,
	wireR: 0.018, // 0.36 mm (F-125)
	catheterR: 0.09, // no number on screen (OPEN-4, F-126)
	strut: Object.freeze({ thick: 0.007, width: 0.009 }), // 70 / 90 um (F-124)
	stentLength: 1.8, // 18 mm
});

/** Scene 4 room fill for the hand-written materials (a dim neutral
 *  room, ART F Scene 4); the lamp direction is the shared one. */
const ROOM = {
	up: linearColor(0x6a7078).multiplyScalar(0.55),
	down: linearColor(0x2b3138).multiplyScalar(0.45),
	lamp: linearColor(PALETTE.lampWhite).multiplyScalar(1.05),
	lampDir: new THREE.Vector3(0.28, Math.sin((25 * Math.PI) / 180), 0.9).normalize(),
};

const smooth = (t) => {
	const x = Math.min(1, Math.max(0, t));
	return x * x * (3 - 2 * x);
};

/** Burden along the model (S1 F.2: flat over the core, 2 mm shoulders). */
export function burdenAt(x) {
	const d = Math.abs(x) - MODEL.coreHalf;
	return MODEL.burden * (d <= 0 ? 1 : 1 - smooth(d / MODEL.shoulder));
}

/**
 * Radii of one cross-section in a state (open 0 = blocked as Scene 3 left
 * it, 1 = stented): inner elastic sheet R, lumen r and its centre height
 * yl (the plaque is on the -Y side), the clot's inner radius rc.
 */
export function sectionAt(x, open, out = {}) {
	const R0 = MODEL.lumenR;
	const b = burdenAt(x);
	let R;
	let r;
	if (b <= 0.4) {
		R = R0 / Math.sqrt(1 - b);
		r = R0;
	} else {
		R = R0 / Math.sqrt(0.6);
		r = R0 * Math.sqrt((1 - b) / 0.6);
	}
	const plaqueArea = R * R - r * r; // over pi
	const yl0 = R - r;
	// Stented: the lumen is the stent (3.0 mm) where the stent is; the
	// plaque's area is kept, so the sheet moves outward (S1 F.4).
	const inStent = 1 - smooth((Math.abs(x) - MODEL.stentLength / 2 + 0.05) / 0.12);
	const rs = r + (R0 - r) * inStent;
	const Rs = Math.sqrt(rs * rs + plaqueArea);
	const yls = (Rs - rs) * 0.45;
	out.R = R + (Rs - R) * open;
	out.r = r + (rs - r) * open;
	out.yl = yl0 + (yls - yl0) * open;
	// Clot: fills the lumen at the block, pressed to a thin layer after.
	const c = MODEL.clot;
	const inClot = smooth((x - c.x0) / 0.12) * (1 - smooth((x - c.x1) / 0.12));
	const fill = inClot * (1 - smooth((Math.abs(x - 0.05) - 0.12) / 0.2));
	const rcBlocked = out.r * (1 - Math.max(fill, inClot * 0.35));
	const rcOpen = out.r - MODEL.clotPressed * inClot;
	out.rc = rcBlocked + (rcOpen - rcBlocked) * open;
	out.clot = inClot;
	out.burden = b;
	return out;
}

/* ------------------------------------------------------------------ */
/* The cut model: one mesh, positions for both states, band per vertex */
/* ------------------------------------------------------------------ */

// Band codes (fragment colour): 0 lining, 1 plaque surface (cap seen from
// the lumen), 2 clot, 3 cap (cut), 4 core (cut), 5 plaque base (cut),
// 6 elastic line, 7 media, 8 adventitia, 9 outer surface, 10 clot (cut)
const MODEL_VERTEX = /* glsl */ `
#include <common>
attribute vec3 aOpen;
attribute vec3 aOpenNormal;
attribute vec2 aBand;
uniform float uOpen;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec2 vBand;
varying vec3 vLocal;
void main() {
	vec3 p = mix( position, aOpen, uOpen );
	vec3 n = normalize( mix( normal, aOpenNormal, uOpen ) );
	vec4 w = modelMatrix * vec4( p, 1.0 );
	vWorldPos = w.xyz;
	vWorldNormal = normalize( mat3( modelMatrix ) * n );
	vBand = aBand;
	vLocal = p;
	gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const MODEL_FRAGMENT = /* glsl */ `
#include <common>
#include <dithering_pars_fragment>
uniform vec3 uCol[ 11 ];
uniform vec3 uRoomUp;
uniform vec3 uRoomDown;
uniform vec3 uLamp;
uniform vec3 uLampDir;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec2 vBand;
varying vec3 vLocal;
void main() {
	int band = int( vBand.x + 0.5 );
	vec3 albedo = uCol[ 0 ];
	for ( int i = 1; i < 11; i++ ) if ( i == band ) albedo = uCol[ i ];
	// Drawing conventions of the map (D.6): media stripes round the vessel
	// (seen across in a lengthwise cut), a loose weave in the adventitia,
	// the clot pale where platelets dominate (vBand.y).
	if ( band == 7 ) albedo *= 0.9 + 0.1 * step( 0.5, fract( vLocal.x * 160.0 ) );
	if ( band == 8 ) albedo *= 0.92 + 0.08 * sin( vLocal.x * 90.0 ) * sin( vLocal.y * 90.0 );
	if ( band == 2 || band == 10 ) albedo = mix( albedo, vec3( 0.52, 0.50, 0.46 ) * ( 0.85 + 0.15 * sin( vLocal.x * 120.0 ) * sin( vLocal.y * 140.0 ) ), vBand.y );
	if ( band == 4 ) albedo *= 0.94 + 0.1 * sin( vLocal.x * 70.0 + vLocal.y * 40.0 );
	vec3 N = normalize( vWorldNormal );
	vec3 V = normalize( cameraPosition - vWorldPos );
	if ( dot( N, V ) < 0.0 ) N = -N;
	float ndl = max( ( dot( N, uLampDir ) + 0.5 ) / 1.5, 0.0 );
	vec3 fill = mix( uRoomDown, uRoomUp, 0.5 + 0.5 * N.y );
	vec3 colour = albedo * ( uLamp * ndl + fill );
	gl_FragColor = vec4( colour, 1.0 );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <dithering_fragment>
}
`;

function modelMaterial() {
	const P = TISSUE_PALETTE;
	const cols = [
		P.wallMilk, // 0 lining
		0xe8d6a8, // 1 plaque seen from the lumen: ivory with yellow through
		P.thrombusDark, // 2 clot surface
		P.capIvory, // 3 cap
		P.corePaste, // 4 core
		0xd9ccb2, // 5 plaque base (fibrous)
		0x3a2e2e, // 6 elastic line (drawing convention, X-09)
		0xc98c86, // 7 media rose (tint)
		0xd6cbb6, // 8 adventitia linen (tint)
		0xcbbfa8, // 9 outer surface
		P.thrombusDark, // 10 clot cut
	].map((h) => litAlbedo(h));
	const material = new THREE.ShaderMaterial({
		name: 'Bio_TreatmentModel',
		uniforms: {
			uCol: { value: cols },
			uOpen: { value: 0 },
			uRoomUp: { value: ROOM.up },
			uRoomDown: { value: ROOM.down },
			uLamp: { value: ROOM.lamp },
			uLampDir: { value: ROOM.lampDir },
		},
		vertexShader: MODEL_VERTEX,
		fragmentShader: MODEL_FRAGMENT,
		side: THREE.DoubleSide,
		dithering: true,
	});
	material.userData.bio = { kind: 'treatment-model', lod: 'all' };
	return material;
}

/**
 * The cut-open artery model (far half, z <= 0; the cut faces at z = 0
 * look towards +Z). One mesh: lumen surface, both cut strips with every
 * layer as its own band, the outer surface.
 */
function buildArteryModel() {
	const nx = 96;
	const nphi = 28;
	const L = MODEL.length;
	const pos = [];
	const nor = [];
	const opn = [];
	const onr = [];
	const band = [];
	const idx = [];
	const s0 = {};
	const s1 = {};
	const xAt = (i) => -L / 2 + (L * i) / nx;
	const push = (p, n, p1, n1, b, b2 = 0) => {
		pos.push(...p);
		nor.push(...n);
		opn.push(...p1);
		onr.push(...n1);
		band.push(b, b2);
		return pos.length / 3 - 1;
	};
	const strip = (rows, f) => {
		// rows of (nx + 1) vertices from f(i, row) -> [p, n, p1, n1, band, b2]
		const base = pos.length / 3;
		for (let row = 0; row < rows; row++)
			for (let i = 0; i <= nx; i++) push(...f(i, row));
		for (let row = 0; row < rows - 1; row++)
			for (let i = 0; i < nx; i++) {
				const a = base + row * (nx + 1) + i;
				idx.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1);
			}
	};
	const pale = (x) => 1 - smooth((Math.abs(x - 0.05) - MODEL.clot.pale) / 0.15);
	// Lumen (or clot) surface of the far half: phi from pi (bottom) to 2 pi (top).
	strip(nphi + 1, (i, j) => {
		const x = xAt(i);
		const phi = Math.PI + (Math.PI * j) / nphi;
		sectionAt(x, 0, s0);
		sectionAt(x, 1, s1);
		const c = Math.cos(phi);
		const s = Math.sin(phi);
		const p = [x, s0.yl + s0.rc * c, s0.rc * s];
		const p1 = [x, s1.yl + s1.rc * c, s1.rc * s];
		const inward = [0, -c, -s];
		const onPlaque = s0.burden > 0.05 && c < 0.2;
		const b = s0.clot > 0.3 ? 2 : onPlaque ? 1 : 0;
		return [p, inward, p1, inward, b, b === 2 ? pale(x) : 0];
	});
	// Cut strips at z = 0. Each band is a strip of 2 rows; y boundaries per
	// state. Bottom (plaque side) then top.
	const cutN = [0, 0, 1];
	const bandStrip = (code, f0, f1, paleFn) =>
		strip(2, (i, row) => {
			const x = xAt(i);
			sectionAt(x, 0, s0);
			sectionAt(x, 1, s1);
			const y0 = (row === 0 ? f0 : f1)(s0, x);
			const y1 = (row === 0 ? f0 : f1)(s1, x);
			return [[x, y0, 0], cutN, [x, y1, 0], cutN, code, paleFn ? paleFn(x) : 0];
		});
	const capB = (s) => s.yl - s.r - Math.min(MODEL.capT, (s.yl - s.r + s.R) * 0.5);
	const coreTop = (s) => capB(s);
	const plaqueT = (s) => s.yl - s.r + s.R; // plaque thickness at the bottom
	const coreBot = (s, x) => {
		const share = burdenAt(x) > 0.3 ? MODEL.coreShare * smooth((burdenAt(x) - 0.3) / 0.3) : 0;
		return capB(s) - plaqueT(s) * share * 1.6;
	};
	const iel = (s) => -s.R;
	// bottom: clot (cut), cap, core, plaque base, elastic line, media, adventitia
	bandStrip(10, (s) => s.yl - s.rc, (s) => s.yl - s.r, pale);
	bandStrip(3, (s) => s.yl - s.r, capB);
	bandStrip(4, coreTop, coreBot);
	bandStrip(5, coreBot, (s) => iel(s) + 0.003);
	bandStrip(6, (s) => iel(s) + 0.003, iel);
	bandStrip(7, iel, (s) => iel(s) - MODEL.media);
	bandStrip(8, (s) => iel(s) - MODEL.media, (s) => iel(s) - MODEL.media - MODEL.adventitia);
	// top: clot, thin inner layer, elastic line, media, adventitia
	bandStrip(10, (s) => s.yl + s.rc, (s) => s.yl + s.r, pale);
	bandStrip(5, (s) => s.yl + s.r, (s) => s.R - 0.003);
	bandStrip(6, (s) => s.R - 0.003, (s) => s.R);
	bandStrip(7, (s) => s.R, (s) => s.R + MODEL.media);
	bandStrip(8, (s) => s.R + MODEL.media, (s) => s.R + MODEL.media + MODEL.adventitia);
	// Outer surface of the far half (coarse).
	strip(13, (i, j) => {
		const x = xAt(i);
		const phi = Math.PI + (Math.PI * j) / 12;
		sectionAt(x, 0, s0);
		sectionAt(x, 1, s1);
		const ro0 = s0.R + MODEL.media + MODEL.adventitia;
		const ro1 = s1.R + MODEL.media + MODEL.adventitia;
		const n = [0, Math.cos(phi), Math.sin(phi)];
		return [[x, ro0 * n[1], ro0 * n[2]], n, [x, ro1 * n[1], ro1 * n[2]], n, 9, 0];
	});
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
	g.setAttribute('aOpen', new THREE.Float32BufferAttribute(opn, 3));
	g.setAttribute('aOpenNormal', new THREE.Float32BufferAttribute(onr, 3));
	g.setAttribute('aBand', new THREE.Float32BufferAttribute(band, 2));
	g.setIndex(idx);
	g.computeBoundingSphere();
	return g;
}

/* ------------------------------------------------------------------ */
/* Tools: one satin material (analytic two-colour reflection, D.13)    */
/* ------------------------------------------------------------------ */

const TOOL_VERTEX = /* glsl */ `
#include <common>
uniform float uOpen;
uniform float uTip;
uniform float uInflate;
uniform float uSlide;
uniform float uPath[ 33 ];
uniform float uPathOpen[ 33 ];
#ifdef TOOL_STENT
	attribute vec4 aSeg;
	attribute float aRing;
	uniform float uStentOpen;
	uniform vec2 uStentR;
	uniform float uStentRings;
	uniform float uStrutLen;
	uniform float uRingPitch;
	uniform vec2 uStrut;
#endif
#ifdef TOOL_PLAIN
	uniform float uToolKind; // 0 wire, 1 guide tube, 2 balloon (one program)
	uniform vec3 uBalloon; // centre x, half length, taper length
	uniform vec2 uBalloonR; // folded, full radius
#endif
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying float vRim;

float pathY( float x ) {
	float t = clamp( ( x + ${(MODEL.length / 2 + 0.6).toFixed(3)} ) / ${(MODEL.length + 1.2).toFixed(3)}, 0.0, 1.0 ) * 32.0;
	int i = int( floor( min( t, 31.999 ) ) );
	float f = t - float( i );
	float a = 0.0; float b = 0.0; float ao = 0.0; float bo = 0.0;
	for ( int k = 0; k < 32; k++ ) {
		if ( k == i ) { a = uPath[ k ]; b = uPath[ k + 1 ]; ao = uPathOpen[ k ]; bo = uPathOpen[ k + 1 ]; }
	}
	return mix( mix( a, b, f ), mix( ao, bo, f ), uOpen );
}

void main() {
	vec3 p = position;
	vec3 n = normal;
	vRim = 0.0;
	#ifdef TOOL_PLAIN
	if ( uToolKind < 0.5 ) {
		// The wire runs along the lumen centre; vertices beyond the tip
		// gather at the tip; the last 12 cm are the soft coiled tip.
		float x = min( p.x, uTip );
		float toTip = uTip - p.x;
		float coil = toTip > 0.0 && toTip < 0.12 ? 0.18 * sin( p.x * 260.0 + atan( p.z, p.y ) ) : 0.0;
		vec2 ring = p.yz * ( 1.0 + coil ) * step( 0.0, toTip );
		float bend = 0.035 * smoothstep( 0.12, 0.0, toTip ) * step( 0.0, toTip );
		p = vec3( x, pathY( x ) + ring.x + bend, ring.y );
	} else if ( uToolKind < 1.5 ) {
		p.y += pathY( p.x );
	} else {
		// Lathe along +X (position.x in -1..1, angle in normal.yz): folded
		// in three wings (a pleated fold) when empty, a cylinder with
		// tapered ends when full (one uniform, D.13).
		float ang = atan( normal.z, normal.y );
		float folded = uBalloonR.x * ( 0.75 + 0.35 * abs( cos( 1.5 * ang ) ) );
		float xx = p.x * ( uBalloon.y + uBalloon.z );
		// opens along its whole length within moments, the ends a little
		// ahead (review m-4: never ring by ring from the middle)
		float infl = clamp( ( uInflate - 0.1 * ( 1.0 - min( 1.0, abs( xx ) / uBalloon.y ) ) ) / 0.9, 0.0, 1.0 );
		infl = uBalloon.y > 0.6 ? infl * infl * ( 3.0 - 2.0 * infl ) : uInflate;
		float r = mix( folded, uBalloonR.y, infl );
		float taper = 1.0 - smoothstep( uBalloon.y, uBalloon.y + uBalloon.z, abs( xx ) );
		r = mix( ${(MODEL.wireR * 1.2).toFixed(4)}, r, taper );
		float cx = uBalloon.x + xx + uSlide;
		p = vec3( cx, pathY( cx ) + cos( ang ) * r, sin( ang ) * r );
		n = normalize( vec3( -0.6 * ( 1.0 - taper ) * sign( xx ), cos( ang ), sin( ang ) ) );
		vRim = 1.0;
	}
	#endif
	#ifdef TOOL_STENT
		// One strut segment between two pattern points (u round, w along
		// within the ring). A balloon-expandable stent opens along its whole
		// length within seconds; the end rings lead a little (review m-4,
		// F-123; was ring by ring from the middle).
		float halfN = 0.5 * ( uStentRings - 1.0 );
		float d = abs( aRing - halfN ) / max( halfN, 1.0 );
		float e = clamp( ( uStentOpen - 0.1 * ( 1.0 - d ) ) / 0.9, 0.0, 1.0 );
		e = e * e * ( 3.0 - 2.0 * e );
		float r = mix( uStentR.x, uStentR.y, e );
		float arc = 6.2831853 * r / 16.0;
		float A = sqrt( max( uStrutLen * uStrutLen - arc * arc, 1e-6 ) ) * 0.5;
		float xc = ( aRing - halfN ) * uRingPitch + uSlide;
		vec3 c0 = vec3( xc + aSeg.y * A, 0.0, 0.0 );
		vec3 c1 = vec3( aSeg.w > 5.0 ? xc + uRingPitch - A : xc + aSeg.w * A, 0.0, 0.0 );
		float a0 = aSeg.x * 6.2831853;
		float a1 = aSeg.z * 6.2831853;
		vec3 p0 = vec3( c0.x, pathY( c0.x ) + cos( a0 ) * r, sin( a0 ) * r );
		vec3 p1 = vec3( c1.x, pathY( c1.x ) + cos( a1 ) * r, sin( a1 ) * r );
		vec3 t = p1 - p0;
		float len = length( t );
		t /= max( len, 1e-5 );
		float am = 0.5 * ( a0 + a1 );
		vec3 radial = normalize( vec3( 0.0, cos( am ), sin( am ) ) );
		vec3 b = normalize( cross( t, radial ) );
		radial = cross( b, t );
		p = p0 + t * ( position.y * len ) + b * ( position.x * uStrut.y ) + radial * ( position.z * uStrut.x );
		n = normalize( b * normal.x + t * normal.y + radial * normal.z );
	#endif
	vec4 w = modelMatrix * vec4( p, 1.0 );
	vWorldPos = w.xyz;
	vWorldNormal = normalize( mat3( modelMatrix ) * n );
	gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const TOOL_FRAGMENT = /* glsl */ `
#include <common>
#include <dithering_pars_fragment>
uniform vec3 uBase;
uniform vec3 uRoomUp;
uniform vec3 uRoomDown;
uniform vec3 uLamp;
uniform vec3 uLampDir;
uniform float uMetal;
uniform float uGloss;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying float vRim;
void main() {
	vec3 N = normalize( vWorldNormal );
	vec3 V = normalize( cameraPosition - vWorldPos );
	if ( dot( N, V ) < 0.0 ) N = -N;
	float ndl = max( dot( N, uLampDir ), 0.0 );
	vec3 H = normalize( uLampDir + V );
	float spec = pow( max( dot( N, H ), 0.0 ), uGloss );
	// Analytic two-colour reflection: the room's floor and ceiling looked
	// up along the reflected ray (render review 15: no environment map).
	vec3 R = reflect( -V, N );
	vec3 env = mix( uRoomDown, uRoomUp * 1.6, smoothstep( -0.4, 0.6, R.y ) );
	float fres = pow( 1.0 - max( dot( N, V ), 0.0 ), 4.0 );
	vec3 diffuse = uBase * ( uLamp * ( 0.35 + 0.65 * ndl ) * ( 1.0 - uMetal * 0.7 ) + mix( uRoomDown, uRoomUp, 0.5 + 0.5 * N.y ) );
	vec3 metal = uBase * env * 2.2 + uLamp * spec * ( 0.25 + 0.75 * uMetal );
	vec3 colour = mix( diffuse, metal, uMetal );
	// Balloon: drawn opaque with a soft rim (D.13), never transparent.
	colour += vRim * fres * 0.25 * uLamp;
	gl_FragColor = vec4( colour, 1.0 );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <dithering_fragment>
}
`;

/** Guide-tube tip upstream of the model's cut end (scene m; 30 mm). */
const CATH_TIP_GAP = 3.0;

const TOOL_KIND = { TOOL_WIRE: 0, TOOL_CATHETER: 1, TOOL_BALLOON: 2 };

/** The satin tool material. Wire, guide tube and balloons are ONE program
 *  (define TOOL_PLAIN, the shape by the uniform uToolKind); the stent's
 *  instanced struts are the second (TOOL_STENT). PB E.3 "satin tools". */
function toolMaterial(name, define, base, metal, gloss, shared) {
	const plain = define in TOOL_KIND;
	const uniforms = {
		uToolKind: { value: plain ? TOOL_KIND[define] : 0 },
		uBase: { value: litAlbedo(base) },
		uMetal: { value: metal },
		uGloss: { value: gloss },
		uRoomUp: { value: ROOM.up },
		uRoomDown: { value: ROOM.down },
		uLamp: { value: ROOM.lamp },
		uLampDir: { value: ROOM.lampDir },
		uOpen: shared.uOpen,
		uPath: shared.uPath,
		uPathOpen: shared.uPathOpen,
		uTip: { value: -2 },
		uInflate: { value: 0 },
		uSlide: { value: 0 },
		uStentOpen: { value: 0 },
		uStentR: { value: new THREE.Vector2(0.042, MODEL.lumenR + MODEL.strut.thick * 0.5) },
		uStentRings: { value: 15 },
		uStrutLen: { value: 0.085 },
		uRingPitch: { value: MODEL.stentLength / 15 },
		uStrut: { value: new THREE.Vector2(MODEL.strut.thick, MODEL.strut.width) },
		uBalloon: { value: new THREE.Vector3(0, 0.45, 0.07) },
		uBalloonR: { value: new THREE.Vector2(0.03, MODEL.lumenR - 0.004) },
	};
	const material = new THREE.ShaderMaterial({
		name,
		defines: { [plain ? 'TOOL_PLAIN' : define]: '' },
		uniforms,
		vertexShader: TOOL_VERTEX,
		fragmentShader: TOOL_FRAGMENT,
		dithering: true,
	});
	material.userData.bio = { kind: 'tool', lod: define };
	return material;
}

/** A tube along +X from x0 to x1, `around` sides, `along` segments. */
function tubeGeometry(x0, x1, r, around, along) {
	const pos = [];
	const nor = [];
	const idx = [];
	for (let i = 0; i <= along; i++) {
		const x = x0 + ((x1 - x0) * i) / along;
		for (let k = 0; k < around; k++) {
			const a = (k / around) * Math.PI * 2;
			pos.push(x, Math.cos(a) * r, Math.sin(a) * r);
			nor.push(0, Math.cos(a), Math.sin(a));
		}
	}
	for (let i = 0; i < along; i++)
		for (let k = 0; k < around; k++) {
			const a = i * around + k;
			const b = i * around + ((k + 1) % around);
			idx.push(a, b, a + around, b, b + around, a + around);
		}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
	g.setIndex(idx);
	return g;
}

/** A unit box segment: x, z in -0.5..0.5, y 0..1; four long sides (8 triangles). */
function strutGeometry() {
	const pos = [];
	const nor = [];
	const idx = [];
	const sides = [
		[[1, 0, 0], [0.5, -0.5], [0.5, 0.5]],
		[[0, 0, 1], [0.5, 0.5], [-0.5, 0.5]],
		[[-1, 0, 0], [-0.5, 0.5], [-0.5, -0.5]],
		[[0, 0, -1], [-0.5, -0.5], [0.5, -0.5]],
	];
	for (const [n, a, b] of sides) {
		const base = pos.length / 3;
		for (const y of [0, 1]) {
			pos.push(a[0], y, a[1], b[0], y, b[1]);
			nor.push(...n, ...n);
		}
		idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
	g.setIndex(idx);
	return g;
}

/** Stent pattern: 15 rings of 8 crowns (16 struts, 2 segments each) and
 *  3 links between neighbouring rings (a sparse lattice of crowns and
 *  links; the class of modern designs, no product copied: OPEN-4). */
function stentGeometry(rings = 15) {
	const segs = [];
	const ringOf = [];
	const per = 16;
	for (let i = 0; i < rings; i++) {
		for (let k = 0; k < per; k++) {
			const u0 = k / per;
			const u1 = (k + 1) / per;
			const w0 = k % 2 ? 1 : -1;
			const w1 = -w0;
			const um = (u0 + u1) / 2;
			segs.push([u0, w0, um, 0], [um, 0, u1, w1]);
			ringOf.push(i, i);
		}
	}
	// Links: crown (w = +1) of ring i to crown (w = -1) of ring i+1, same u.
	for (let i = 0; i < rings - 1; i++)
		for (let l = 0; l < 3; l++) {
			// from a crown of ring i facing ring i + 1 (odd k, w = +1) to the
			// next ring's crown facing back (w = -1 at the next even k): a
			// short diagonal link; w1 = 9 flags "the next ring" (shader)
			const k = (2 * ((l * 3 + (i % 2)) % 8) + 1) % per;
			segs.push([k / per, 1, (k + 1) / per, 9]);
			ringOf.push(i);
		}
	const g = strutGeometry();
	const ig = new THREE.InstancedBufferGeometry();
	ig.index = g.index;
	ig.setAttribute('position', g.attributes.position);
	ig.setAttribute('normal', g.attributes.normal);
	ig.setAttribute('aSeg', new THREE.InstancedBufferAttribute(new Float32Array(segs.flat()), 4));
	ig.setAttribute('aRing', new THREE.InstancedBufferAttribute(new Float32Array(ringOf), 1));
	ig.instanceCount = segs.length;
	return ig;
}

/* ------------------------------------------------------------------ */
/* The angiogram picture (S4-01, S4-03, S4-06)                          */
/* ------------------------------------------------------------------ */

/**
 * The tree in picture units (-0.5..0.5, +y up; 1 unit = fieldM = 16 cm),
 * radius as a share of the picture; arcs are filled in below. A frontal
 * view: the patient's left is the picture's right. The guide tube comes
 * down to the root of the aorta, where the two coronary arteries leave
 * (F-160, review M-2):
 *   fork 0 (at the root): the LEFT opening (left main, correct) or the
 *     RIGHT coronary artery (`rca`, its own opening; wrong: S4-03.fbw.1);
 *   fork 1 (end of the left main, about 1 cm long): the front branch (LAD,
 *     correct, the block) or the side branch (circumflex, `lcx`; wrong:
 *     S4-03.fbw.2).
 * The diagonals, septals, the marginal and the right coronary artery's
 * branches are side twigs, never a choice. Anatomy: a placeholder after
 * textbook pictures until FN-37 (NOTE.call.8 "simplified drawing").
 */
const TREE = [
	{ id: 'cath', pts: [[-0.3, 0.5], [-0.16, 0.44], [-0.06, 0.36], [-0.01, 0.27]], r: [0.011, 0.011], cath: true },
	{ id: 'lm', from: 'cath', pts: [[-0.005, 0.255], [0.03, 0.247], [0.062, 0.235]], r: [0.013, 0.012] },
	{ id: 'lad', from: 'lm', pts: [[0.062, 0.235], [0.085, 0.16], [0.1, 0.08], [0.115, 0.0]], r: [0.011, 0.009] },
	{ id: 'lad2', from: 'lad', pts: [[0.115, 0.0], [0.135, -0.09], [0.16, -0.18], [0.19, -0.27], [0.22, -0.36], [0.25, -0.42]], r: [0.009, 0.005] },
	{ id: 'lcx', from: 'lm', pts: [[0.062, 0.235], [0.14, 0.24], [0.22, 0.21], [0.29, 0.15], [0.33, 0.07], [0.35, -0.02]], r: [0.01, 0.005] },
	{ id: 'rca', from: 'cath', pts: [[-0.02, 0.25], [-0.07, 0.235], [-0.14, 0.2], [-0.21, 0.12], [-0.26, 0.02], [-0.28, -0.08], [-0.26, -0.19], [-0.2, -0.27], [-0.12, -0.32], [-0.04, -0.35]], r: [0.011, 0.005] },
	{ id: 'pda', from: 'rca', pts: [[-0.06, -0.345], [0.0, -0.38], [0.07, -0.41], [0.13, -0.43]], r: [0.005, 0.0028] },
	{ id: 'diag', from: 'lad', pts: [[0.115, 0.0], [0.2, -0.02], [0.28, -0.07], [0.35, -0.14]], r: [0.007, 0.004] },
	{ id: 'om1', from: 'lcx', pts: [[0.27, 0.17], [0.27, 0.07], [0.25, -0.03]], r: [0.006, 0.0035] },
	{ id: 'sep1', from: 'lad', pts: [[0.093, 0.12], [0.06, 0.06], [0.05, 0.0]], r: [0.004, 0.0025] },
	{ id: 'sep2', from: 'lad2', pts: [[0.15, -0.14], [0.11, -0.2], [0.1, -0.26]], r: [0.004, 0.0025] },
	{ id: 'diag2', from: 'lad2', pts: [[0.18, -0.24], [0.26, -0.29], [0.32, -0.35]], r: [0.005, 0.003] },
];
/** The block (S4-01): on the LAD just after the first diagonal (a stump). */
const BLOCK = { seg: 'lad2', t: 0.16 };
/** Share of the arc channel before the block (S4-06: the 80 mm beyond the
 *  block fill in the last 0.4 of the run, about 0.6 s of 1.5 s). */
const G_SPLIT = 0.6;
/** Wire-path codes in the B channel: main path, wrong at fork 0 (right
 *  coronary artery), wrong at fork 1 (circumflex). */
const WIRE_CODE = { cath: 1, lm: 1, lad: 1, lad2: 1, rca: 0.6, lcx: 0.35 };

function polyLength(pts) {
	let L = 0;
	for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
	return L;
}

/** Point and arc at share t of a polyline. */
function polyAt(seg, t) {
	const total = polyLength(seg.pts);
	let want = t * total;
	for (let i = 1; i < seg.pts.length; i++) {
		const [a, b] = [seg.pts[i - 1], seg.pts[i]];
		const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
		if (want <= l || i === seg.pts.length - 1) {
			const f = Math.min(1, want / l);
			return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
		}
		want -= l;
	}
	return seg.pts[seg.pts.length - 1];
}

/**
 * Rasterises the tree into one RGBA texture (1,024 x 1,024, 5.33 MiB with
 * mipmaps: ART D.13 "X-ray canvas"), drawn ONCE at boot:
 *   R  vessel coverage (contrast can fill it)
 *   G  arc along the tree from the catheter entry, split at the block:
 *      0-G_SPLIT before it (every branch but the LAD beyond the block),
 *      above G_SPLIT beyond it
 *   B  wire path, a band 4 px wide: 1 main path (catheter, left main,
 *      LAD, through the block), 0.6 right coronary artery (wrong branch
 *      at fork 0), 0.35 circumflex (wrong branch at fork 1); 0 elsewhere
 *   A  background grey (soft heart shadow, ribs, grain) with the guide
 *      catheter darker
 */
function chaikin(pts, n = 2) {
	let out = pts;
	for (let k = 0; k < n; k++) {
		const next = [out[0]];
		for (let i = 0; i < out.length - 1; i++) {
			const [a, b] = [out[i], out[i + 1]];
			next.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
			next.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
		}
		next.push(out[out.length - 1]);
		out = next;
	}
	return out;
}

/** The authored tree, smoothed, with small side branches added (seeded):
 *  angiograms show many tapering twigs; none is a target. */
function treeWithTwigs() {
	const random = seededRandom(23);
	const out = TREE.map((s) => ({ ...s, pts: s.cath ? s.pts : chaikin(s.pts) }));
	for (const s of out.slice()) {
		if (s.cath || s.r[0] < 0.005) continue;
		const n = Math.floor(polyLength(s.pts) / 0.06);
		for (let k = 1; k < n; k++) {
			const t = k / n + (random() - 0.5) * 0.05;
			const p = polyAt(s, t);
			const q = polyAt(s, Math.min(1, t + 0.02));
			const dir = Math.atan2(q[1] - p[1], q[0] - p[0]) + (random() < 0.5 ? 1 : -1) * (0.5 + random() * 0.6);
			const len = 0.035 + random() * 0.07;
			const bend = (random() - 0.5) * 0.6;
			const pts = [p];
			for (let j = 1; j <= 3; j++) {
				const a = dir + bend * (j / 3);
				const prev = pts[j - 1];
				pts.push([prev[0] + Math.cos(a) * (len / 3), prev[1] + Math.sin(a) * (len / 3)]);
			}
			const r0 = Math.min(0.0042, s.r[1] * 0.6);
			out.push({ id: `${s.id}_t${k}`, from: s.id, pts, r: [r0, r0 * 0.45] });
		}
	}
	return out;
}

function buildAngioTexture(size = 1024) {
	const TREE_ALL = treeWithTwigs();
	const byId = Object.fromEntries(TREE_ALL.map((s) => [s.id, s]));
	// Arc starts: a child starts at the arc of its parent's nearest point.
	for (const s of TREE_ALL) {
		s.len = polyLength(s.pts);
		if (!s.from) s.arc0 = 0;
		else {
			const parent = byId[s.from];
			let best = 0;
			let bd = Infinity;
			for (let k = 0; k <= 40; k++) {
				const q = polyAt(parent, k / 40);
				const d = Math.hypot(q[0] - s.pts[0][0], q[1] - s.pts[0][1]);
				if (d < bd) {
					bd = d;
					best = k / 40;
				}
			}
			s.arc0 = parent.arc0 + best * parent.len;
		}
	}
	// Beyond the block: the LAD after it and every branch leaving the LAD
	// after it. Everything else (the right coronary artery, the
	// circumflex, the LAD before the block and its branches) fills in the
	// blocked picture of S4-01. The arc channel G is split: [0, G_SPLIT]
	// for the part before the block (by arc), (G_SPLIT, 1] beyond it, so
	// one threshold (uLimit = arcs.block) stops the contrast at the block
	// whatever the length of the other branches.
	const blockArc = byId[BLOCK.seg].arc0 + BLOCK.t * byId[BLOCK.seg].len;
	for (const s of TREE_ALL) {
		let c = s;
		while (c.from && c.from !== BLOCK.seg) c = byId[c.from];
		s.beyond = s.id === BLOCK.seg ? 'split' : c.from === BLOCK.seg && c.arc0 > blockArc;
	}
	let maxNB = blockArc;
	let maxB = blockArc + 1e-6;
	for (const s of TREE_ALL) {
		if (s.beyond === true || s.beyond === 'split') maxB = Math.max(maxB, s.arc0 + s.len);
		if (s.beyond === false) maxNB = Math.max(maxNB, s.arc0 + s.len);
	}
	const gOf = (seg, arcAbs) => {
		const beyond = seg.beyond === 'split' ? arcAbs > blockArc : seg.beyond;
		return beyond ? G_SPLIT + 0.012 + (1 - G_SPLIT - 0.012) * ((arcAbs - blockArc) / (maxB - blockArc)) : G_SPLIT * Math.min(1, arcAbs / maxNB);
	};
	const R = new Float32Array(size * size);
	const G = new Float32Array(size * size).fill(1);
	const B = new Float32Array(size * size);
	const A = new Float32Array(size * size);
	const random = seededRandom(17);
	const toPx = (v) => (v + 0.5) * size;
	// Background: grey, a soft heart shadow, faint ribs, grain (greyscale
	// only: an X-ray picture has no colour, OPEN-3).
	for (let y = 0; y < size; y++)
		for (let x = 0; x < size; x++) {
			const u = x / size - 0.5;
			const v = 0.5 - y / size;
			const heart = Math.exp(-(((u - 0.04) / 0.38) ** 2 + ((v + 0.04) / 0.32) ** 2) * 1.6);
			const rib = 0.03 * Math.max(0, Math.sin((v * 1.2 + u * 0.35) * 26));
			A[y * size + x] = 0.66 - 0.12 * heart + rib + (random() - 0.5) * 0.035;
		}
	for (const s of TREE_ALL) {
		let arc = s.arc0;
		for (let i = 1; i < s.pts.length; i++) {
			const a = s.pts[i - 1];
			const b = s.pts[i];
			const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
			const t0 = (arc - s.arc0) / s.len;
			const t1 = (arc + l - s.arc0) / s.len;
			const r0 = (s.r[0] + (s.r[1] - s.r[0]) * t0) * size;
			const r1 = (s.r[0] + (s.r[1] - s.r[0]) * t1) * size;
			const ax = toPx(a[0]);
			const ay = (0.5 - a[1]) * size;
			const bx = toPx(b[0]);
			const by = (0.5 - b[1]) * size;
			const reach = Math.max(r0, r1) + 2;
			const minX = Math.max(0, Math.floor(Math.min(ax, bx) - reach));
			const maxX = Math.min(size - 1, Math.ceil(Math.max(ax, bx) + reach));
			const minY = Math.max(0, Math.floor(Math.min(ay, by) - reach));
			const maxY = Math.min(size - 1, Math.ceil(Math.max(ay, by) + reach));
			const dx = bx - ax;
			const dy = by - ay;
			const ll = dx * dx + dy * dy || 1;
			const code = WIRE_CODE[s.id] || 0;
			for (let y = minY; y <= maxY; y++)
				for (let x = minX; x <= maxX; x++) {
					const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / ll));
					const d = Math.hypot(x - ax - dx * t, y - ay - dy * t);
					const r = r0 + (r1 - r0) * t;
					const cov = Math.max(0, Math.min(1, r - d + 0.5));
					const k = y * size + x;
					const gHere = gOf(s, arc + l * t);
					if (s.cath) {
						if (cov > 0) A[k] = Math.min(A[k], 0.66 - 0.3 * cov * (d < r * 0.5 ? 0.6 : 1));
					} else if (cov > R[k]) R[k] = cov;
					if (cov > 0 && gHere < G[k]) G[k] = gHere;
					// the wire: a band on the centre of its path holding the
					// path code (survives the minification on the screen)
					if (code && d < 2.2 && code >= B[k]) B[k] = code;
				}
			arc += l;
		}
	}
	const data = new Uint8Array(size * size * 4);
	for (let k = 0; k < size * size; k++) {
		data[k * 4] = Math.round(R[k] * 255);
		data[k * 4 + 1] = Math.round(Math.min(1, G[k]) * 255);
		data[k * 4 + 2] = Math.round(B[k] * 255);
		data[k * 4 + 3] = Math.round(Math.max(0, Math.min(1, A[k])) * 255);
	}
	const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
	texture.name = 'Tex_AngioPicture';
	texture.magFilter = THREE.LinearFilter;
	texture.minFilter = THREE.LinearMipmapLinearFilter;
	texture.generateMipmaps = true;
	texture.anisotropy = 4;
	texture.colorSpace = THREE.NoColorSpace;
	texture.flipY = false;
	texture.needsUpdate = true;
	texture.userData.bytes = Math.round(size * size * 4 * (4 / 3));
	// Arcs (G values) the shader and the wire need.
	const arcOf = (id, t) => gOf(byId[id], byId[id].arc0 + t * byId[id].len);
	const lm = byId.lm;
	return {
		texture,
		arcs: {
			// fork 0 = the root of the aorta (both openings), fork 1 = the
			// end of the left main
			ostium: arcOf('lm', 0),
			fork0: arcOf('lm', 0),
			fork1: arcOf('lad', 0),
			block: G_SPLIT + 0.004,
			end: arcOf('lad2', 0.85),
			rcaEnd: arcOf('rca', 0.45),
			lcxEnd: arcOf('lcx', 0.55),
		},
		points: {
			block: polyAt(byId[BLOCK.seg], BLOCK.t),
			fork0: { left: polyAt(lm, 0.6), right: polyAt(byId.rca, 0.25) },
			fork1: { lad: polyAt(byId.lad, 0.5), lcx: polyAt(byId.lcx, 0.45) },
		},
		anatomy: {
			leftMainCm: +(polyLength(lm.pts) * 16).toFixed(2),
			ladCm: +((byId.lad.len + byId.lad2.len) * 16).toFixed(1),
		},
	};
}

const ANGIO_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
	vUv = uv;
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`;

const ANGIO_FRAGMENT = /* glsl */ `
uniform sampler2D uMap;
uniform float uFill;      // contrast reached this arc
uniform float uLimit;     // the block (before reopening) or 1
uniform float uWire;      // the wire's tip arc on the main path
uniform vec2 uWrong;      // (branch code 0.66 / 0.33, tip arc), 0 = none
uniform float uFade;      // contrast washing out after a run (0 = present)
varying vec2 vUv;
void main() {
	vec4 t = texture2D( uMap, vec2( vUv.x, 1.0 - vUv.y ) );
	float grey = t.a;
	float filled = t.r * step( t.g, min( uFill, uLimit ) ) * ( 1.0 - uFade );
	grey = mix( grey, 0.2, filled * 0.92 );
	float main = step( 0.82, t.b ) * step( t.g, uWire );
	float wrong = step( 0.05, uWrong.x ) * step( abs( t.b - uWrong.x ), 0.07 ) * step( t.g, uWrong.y );
	grey = mix( grey, 0.02, max( main, wrong ) );
	// grey levels are display values: undo the output transform's curve
	gl_FragColor = vec4( vec3( pow( grey, 2.2 ) ), 1.0 );
	#include <colorspace_fragment>
}
`;

/**
 * The angiogram picture: a still grey picture of the heart's arteries,
 * contrast-filled up to the block, with the wire drawn as it advances and
 * the fill run of S4-06. `widthM` = drawn width on the screen; `fieldM` =
 * the real width the picture covers (default 16 cm: the 12 cm heart of
 * F-177 with a margin). The picture's OWN magnification is computed:
 * `pmag = widthM / fieldM` (P-1; UI-31 foot; F-155: never "life size"
 * unless pmag is 1).
 */
export function createAngioPicture({ widthM = 0.8, fieldM = 0.16 } = {}) {
	const built = buildAngioTexture();
	const material = new THREE.ShaderMaterial({
		name: 'Bio_AngioPicture',
		uniforms: {
			uMap: { value: built.texture },
			uFill: { value: 1 },
			uLimit: { value: built.arcs.block },
			uWire: { value: 0 },
			uWrong: { value: new THREE.Vector2(0, 0) },
			uFade: { value: 0 },
		},
		vertexShader: ANGIO_VERTEX,
		fragmentShader: ANGIO_FRAGMENT,
		toneMapped: false,
		fog: false,
	});
	const mesh = new THREE.Mesh(new THREE.PlaneGeometry(widthM, widthM), material);
	mesh.name = 'Device_AngioScreen';
	mesh.userData.exaggeration = 'other-magnification'; // X-10
	const pmag = widthM / fieldM;
	mesh.userData.magnification = pmag;
	const toLocal = (q) => [q[0] * widthM, q[1] * widthM];
	const box = (q, id, extra = {}) => {
		const [x, y] = toLocal(q);
		// at least 3 degrees at the second shell (1.75 m, UI-41; RU-11)
		const s = Math.max(0.1, 2 * 1.75 * Math.tan((1.6 * Math.PI) / 180));
		return { id, x, y, w: s, h: s, ...extra };
	};
	// Target ids (core WIRE_FORKS ids in `choice`; the scene's wrong-branch
	// line by `branch`: 'rca' -> S4-03.fbw.1, 'lcx' -> S4-03.fbw.2).
	const targets = {
		block: box(built.points.block, 'angio-block'),
		forks: [
			[
				box(built.points.fork0.left, 'branch-left', { correct: true, choice: 'left', branch: 'left' }),
				box(built.points.fork0.right, 'branch-rca', { correct: false, choice: 'right', branch: 'rca' }),
			],
			[
				box(built.points.fork1.lad, 'branch-lad', { correct: true, choice: 'front', branch: 'lad' }),
				box(built.points.fork1.lcx, 'branch-lcx', { correct: false, choice: 'side', branch: 'lcx' }),
			],
		],
	};
	// No two targets offered together may overlap (each fork's pair).
	targets.overlapFree = targets.forks.every(([a, b]) => Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2);
	return { mesh, material, arcs: built.arcs, targets, pmag, texture: built.texture, widthM, fieldM, anatomy: built.anatomy };
}

/* ------------------------------------------------------------------ */
/* The Scene 4 world parts and the lesson hooks                        */
/* ------------------------------------------------------------------ */

const STAGES = ['blocked', 'wire', 'balloon', 'stent'];

/**
 * Builds the Scene 4 parts. Place `group` (the model, in its own frame:
 * X along the artery, cut face towards +Z) with `userData.suggestedPose`;
 * the angiogram mesh `angio.mesh` belongs on the second shell (UI-41),
 * placed by the scene.
 *
 * Hooks for src/scenes/scene4.js (world4):
 *   screenPmag()              the picture's own magnification (number)
 *   setModel(stage)           'blocked' | 'wire' | 'balloon' | 'stent'
 *   fillContrast() -> Promise the contrast fills the reopened artery
 *   update(dt, catheter)      per frame: reads catheter.wire / balloon /
 *                             stent (src/core/catheter.js) within the stage
 *   setCalm(on)               the fill run holds still in a calm state
 */
export function createTreatmentWorld(options = {}) {
	const group = new THREE.Group();
	group.name = 'Device_Scene4';
	const shared = {
		uOpen: { value: 0 },
		uPath: { value: new Array(33).fill(0) },
		uPathOpen: { value: new Array(33).fill(0) },
	};
	// Lumen centre along the model (the wire's path), closed and open.
	const s = {};
	for (let i = 0; i <= 32; i++) {
		const x = -(MODEL.length / 2 + 0.6) + ((MODEL.length + 1.2) * i) / 32;
		shared.uPath.value[i] = sectionAt(x, 0, s).yl;
		shared.uPathOpen.value[i] = sectionAt(x, 1, s).yl;
	}

	const modelMat = modelMaterial();
	modelMat.uniforms.uOpen = shared.uOpen;
	const model = new THREE.Mesh(buildArteryModel(), modelMat);
	model.name = 'Artery_Model';
	model.userData.exaggeration = ['cutaway', 'clarity-tint', 'other-magnification'];
	model.userData.magnification = MODEL.magnification;

	const wireMat = toolMaterial('Bio_Tool_Wire', 'TOOL_WIRE', 0xaeb4b8, 0.85, 40, shared);
	// The guide tube sits at the coronary opening, centimetres upstream of
	// the deposit = metres at 100x (review m-5, F-126): its tip is 3 m (30
	// mm) before the model, outside the model's frame, and only the wire
	// comes in through the cut end.
	const wire = new THREE.Mesh(tubeGeometry(-MODEL.length / 2 - CATH_TIP_GAP, MODEL.length / 2 + 0.1, MODEL.wireR, 8, 300), wireMat);
	wire.name = 'Device_Wire';
	const cathMat = toolMaterial('Bio_Tool_Catheter', 'TOOL_CATHETER', 0x6c7780, 0.15, 20, shared);
	const catheter = new THREE.Mesh(tubeGeometry(-MODEL.length / 2 - CATH_TIP_GAP - 1.5, -MODEL.length / 2 - CATH_TIP_GAP, MODEL.catheterR, 18, 6), cathMat);
	catheter.name = 'Device_Catheter';
	const balloonGeo = () => {
		// lathe parameter: position.x in -1..1, the ring angle in normal.yz
		const g = tubeGeometry(-1, 1, 1, 30, 40);
		return g;
	};
	const balMat = toolMaterial('Bio_Tool_Balloon', 'TOOL_BALLOON', 0xd4dcdd, 0.0, 30, shared);
	balMat.uniforms.uBalloon.value.set(0.02, 0.45, 0.08);
	const balloon = new THREE.Mesh(balloonGeo(), balMat);
	balloon.name = 'Device_Balloon';
	const sbalMat = toolMaterial('Bio_Tool_Balloon', 'TOOL_BALLOON', 0xd4dcdd, 0.0, 30, shared);
	sbalMat.uniforms.uBalloon.value.set(0, MODEL.stentLength / 2 + 0.03, 0.08);
	sbalMat.uniforms.uBalloonR.value.set(0.026, MODEL.lumenR - 0.002);
	const stentBalloon = new THREE.Mesh(balloonGeo(), sbalMat);
	stentBalloon.name = 'Device_StentBalloon';
	const stentMat = toolMaterial('Bio_Tool_Stent', 'TOOL_STENT', 0xc6c9cb, 0.9, 55, shared);
	stentMat.uniforms.uStentR.value.set(0.026 + MODEL.strut.thick, MODEL.lumenR + MODEL.strut.thick * 0.5);
	const stent = new THREE.Mesh(stentGeometry(15), stentMat);
	stent.name = 'Device_Stent';
	// The balloons share one program (same define); tools are not fogged.
	for (const m of [model, wire, catheter, balloon, stentBalloon, stent]) {
		m.frustumCulled = false;
		group.add(m);
	}
	group.userData.suggestedPose = {
		position: [0, 1.15, -3.1],
		note: 'beyond the UI shell, in the world window: 2.4 m model at 3.1 m spans about 42 degrees; cut face towards E',
	};

	const angio = createAngioPicture(options.angio);
	const st = {
		stage: 'blocked',
		openBase: 0,
		wireS: 0,
		fill: null,
		calm: false,
	};
	const A = angio.arcs;
	const wireArc = (sv) => {
		// wire.s: thirds of the route (to the heart, to the second fork, to
		// and through the block, core catheter.js)
		if (sv <= 1 / 3) return A.ostium * (sv * 3);
		if (sv <= 2 / 3) return A.ostium + (A.fork1 - A.ostium) * (sv * 3 - 1);
		return A.fork1 + (A.end - A.fork1) * Math.min(1, sv * 3 - 2);
	};
	const tipX = (sv) => -MODEL.length / 2 - 0.4 + (MODEL.length / 2 + 0.4 + 0.75) * smooth((sv - 2 / 3) * 3);

	function apply(values) {
		const v = values;
		shared.uOpen.value = v.open;
		wireMat.uniforms.uTip.value = v.tip;
		wire.visible = v.tip > -MODEL.length / 2 - 0.65;
		balMat.uniforms.uInflate.value = v.balloon;
		balloon.visible = v.balloonOn;
		sbalMat.uniforms.uInflate.value = v.stentBalloon;
		sbalMat.uniforms.uSlide.value = v.slide;
		stentBalloon.visible = v.stentOn && v.slide > -2.5;
		stentMat.uniforms.uStentOpen.value = v.stent;
		stent.visible = v.stentOn;
		angio.material.uniforms.uWire.value = v.wireArc;
		angio.material.uniforms.uWrong.value.set(v.wrongCode, v.wrongArc);
	}
	const values = { open: 0, tip: -9, balloon: 0, balloonOn: false, stentBalloon: 0, slide: 0, stentOn: false, stent: 0, wireArc: 0, wrongCode: 0, wrongArc: 0 };

	function setModel(stage) {
		if (!STAGES.includes(stage)) throw new Error(`setModel: unknown stage ${stage}`);
		st.stage = stage;
		const after = STAGES.indexOf(stage);
		values.tip = after >= 1 ? tipX(1) : -9;
		values.wireArc = after >= 1 ? A.end : 0;
		values.balloonOn = stage === 'balloon';
		values.balloon = 0;
		st.openBase = after >= 3 ? 1 : after >= 2 ? st.openBase : 0;
		values.stentOn = stage === 'stent';
		values.stent = stage === 'stent' ? 1 : 0;
		values.stentBalloon = 0;
		values.slide = stage === 'stent' ? -3 : 0;
		values.open = st.openBase;
		values.wrongCode = 0;
		apply(values);
	}

	/** Per frame: catheter values within the stage (no allocation). */
	function update(dt, cath) {
		if (st.fill) {
			if (!st.calm) st.fill.t += dt;
			const f = Math.min(1, st.fill.t / st.fill.seconds);
			angio.material.uniforms.uFill.value = f;
			if (f >= 1) {
				const done = st.fill.resolve;
				st.fill = null;
				done();
			}
		}
		if (!cath) return;
		const w = cath.wire;
		const b = cath.balloon;
		const sn = cath.stent;
		if (w && st.stage !== 'blocked') {
			values.tip = tipX(w.s);
			values.wireArc = wireArc(w.s);
			if (w.wrongBranch) {
				values.wrongCode = w.fork === 0 ? 0.6 : 0.35;
				const from = w.fork === 0 ? A.fork0 : A.fork1;
				const to = w.fork === 0 ? A.rcaEnd : A.lcxEnd;
				values.wrongArc = from + (to - from) * (w.wrongDepth || 0);
			} else values.wrongCode = 0;
		}
		if (b && st.stage === 'balloon') {
			const open = Math.min(1, b.open !== undefined ? b.open : b.pressure || 0);
			values.balloon = Math.min(1, open);
			if (b.phase === 'full') st.openBase = Math.max(st.openBase, 0.7);
			values.open = Math.max(st.openBase, 0.8 * values.balloon);
		}
		if (sn && st.stage === 'stent') {
			const o = sn.phase === 'withdrawing' || sn.phase === 'withdrawn' ? 1 : sn.open;
			values.stent = o;
			values.stentBalloon = sn.phase === 'withdrawing' || sn.phase === 'withdrawn' ? Math.max(0, 1 - (sn.withdrawT || 0) * 2) : o;
			values.slide = -3 * smooth(((sn.withdrawT || 0) - 0.3) / 0.7);
			values.open = Math.max(st.openBase, o);
			if (sn.phase === 'withdrawn') values.slide = -3;
		}
		apply(values);
	}

	setModel('blocked');
	return {
		group,
		model,
		wire,
		catheter,
		balloon,
		stentBalloon,
		stent,
		angio,
		setModel,
		update,
		screenPmag: () => Math.round(angio.pmag * 10) / 10,
		/** S4-06: contrast fills the reopened artery (about 1.5 s; the front
		 *  runs at the mean velocity, S1 F.4: the 80 mm beyond the block in
		 *  about 0.6 s at life size). Resolves when full; holds in calm. */
		fillContrast(seconds = 1.5) {
			angio.material.uniforms.uLimit.value = 1;
			angio.material.uniforms.uFill.value = 0;
			return new Promise((resolve) => {
				st.fill = { t: 0, seconds, resolve };
			});
		},
		/** Before S4-06 the picture shows the block (contrast stops there). */
		showBlocked() {
			angio.material.uniforms.uLimit.value = A.block;
			angio.material.uniforms.uFill.value = 1;
		},
		setCalm(on) {
			st.calm = !!on;
		},
		stats() {
			const t = (m) => (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3;
			const segs = stent.geometry.instanceCount;
			return {
				model: t(model),
				wire: t(wire),
				catheter: t(catheter),
				balloon: t(balloon),
				stentBalloon: t(stentBalloon),
				stentSegments: segs,
				stent: segs * 8,
				draws: 6,
				programs: ['Bio_TreatmentModel', 'TOOL_PLAIN (wire, guide tube, balloons)', 'TOOL_STENT', 'Bio_AngioPicture'],
				angioTextureMiB: +(angio.texture.userData.bytes / 1048576).toFixed(2),
				screenPmag: Math.round(angio.pmag * 10) / 10,
			};
		},
	};
}
