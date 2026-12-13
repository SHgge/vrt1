/**
 * @file Two drawn diagrams (owner: cell-lookdev-artist): the heart-muscle
 * wedge with its four states and the scar (ART_BIBLE D.12, G), and the
 * cross-section MAP of the artery at its own magnification (D.6 b, A.2
 * Picture 2). Both are ONE plane each with an analytic fragment shader:
 * shapes and patterns are computed from uniforms, so a state change is a
 * uniform change - no canvas redraw, no texture (PB E.5 rule 3). Unlit,
 * not fogged, `toneMapped: false` (they are pictures on figure pages and
 * screens, src/ui places them). Words (legend entries, digits) are NOT
 * drawn here: they are src/ui's (Mongolian strings from SCRIPT); each
 * diagram exposes the places where its words go (`userData.slots`, in
 * the plane's local metres).
 *
 * createMuscleDiagram({ widthM, heightM })   Diagram_Muscle
 *   A band of heart wall drawn as an arc (inner layer towards the chamber
 *   at the bottom, outer layer at the top), the WEDGE in its middle marked
 *   by a bracket as ONE PART of the wall, the rest running on to both
 *   sides unhatched; above it a schematic artery on the outer surface with
 *   the blocked place. States by PATTERN (and colour): gets blood (none,
 *   Muscle Rose); gets no oxygen - can still recover (single hatching,
 *   Muscle Dusk); dead muscle (cross-hatching, Muscle Dead); scar, later
 *   (stipple, Scar Grey). Never flesh, never a coloured territory of a
 *   heart (OPEN-10), never a number.
 *   setState({ dead, atRisk, scar, legend, blocked })
 *     dead    share of the wall thickness lost, from the INNER layer out
 *             (S1 F.3 muscle-loss L, 0-1), moved only by the student's dial
 *     atRisk  1 = the rest of the wedge is single-hatched (artery closed)
 *     scar    1 = the dead part is drawn as scar (stipple; S4-06 page 2
 *             ONLY, "Later")
 *     legend  3 or 4 swatches (page 1 of S4-06 has no scar swatch)
 *     blocked 1 = the artery's blocked place drawn closed; 0 = reopened
 *
 * createSectionMap({ widthM, fieldMM })      Diagram_SectionMap
 *   The whole artery cut across (D.6 b): adventitia (linen, loose weave,
 *   small vessel dots), media (rose, fine stripes running ROUND the
 *   vessel), the wavy elastic line, the plaque (cap ivory, the core in
 *   Core Paste), the channel (Blood Scarlet); the wall pushed OUTWARD
 *   while the channel keeps its size (F-085), the outlines of age 15 for
 *   comparison, and a cyan locator (dot and arrowhead) where the wall
 *   window looks.
 *   Colours are TINTS ("layers tinted", X-09); magnification is computed:
 *   `map.magnification` = widthM / field (X-10, UI-31 foot).
 *   setState({ burden, coreShare, capUm, age15, frame })  (S1 F.2)
 */
import * as THREE from 'three';

import { linearColor } from './palette.js';

const DIAGRAM_VERTEX = /* glsl */ `
varying vec2 vP;
uniform vec2 uSize;
void main() {
	vP = ( uv - 0.5 ) * uSize;
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`;

const COMMON = /* glsl */ `
float aa( float d ) {
	float w = fwidth( d );
	return 1.0 - smoothstep( -w, w, d );
}
float hatch( vec2 p, vec2 dir, float period, float width ) {
	float t = abs( fract( dot( p, dir ) / period ) - 0.5 ) * period;
	float w = fwidth( dot( p, dir ) );
	return 1.0 - smoothstep( width * 0.5 - w, width * 0.5 + w, t );
}
float hash2( vec2 c ) {
	return fract( sin( dot( c, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
}
float stipple( vec2 p, float period, float radius ) {
	vec2 c = floor( p / period );
	vec2 o = vec2( hash2( c ), hash2( c + 7.1 ) ) * 0.5 + 0.25;
	float d = length( p / period - c - o ) * period;
	return aa( d - radius );
}
`;

const MUSCLE_FRAGMENT = /* glsl */ `
${COMMON}
uniform vec2 uSize;
uniform vec3 uInk;
uniform vec3 uLine;
uniform vec3 uRose;
uniform vec3 uDusk;
uniform vec3 uDead;
uniform vec3 uScar;
uniform vec3 uArtery;
uniform vec3 uPlug;
uniform vec4 uState; ${/* dead, atRisk, scar, blocked */ ''}
uniform float uLegend;
uniform vec4 uArc; ${/* centre y, inner radius, outer radius, wedge half angle (rad) */ ''}
varying vec2 vP;

${/* Fill of a state: 0 rose (blood), 1 dusk + single hatch, 2 dead +
   cross-hatch, 3 scar + stipple. */ ''}
vec3 stateFill( float s, vec2 p ) {
	float h = 0.007;
	float lw = 0.0022;
	if ( s < 0.5 ) return uRose;
	if ( s < 1.5 ) return mix( uDusk, uLine, hatch( p, normalize( vec2( 1.0, 1.0 ) ), h, lw ) );
	if ( s < 2.5 ) {
		float x = max( hatch( p, normalize( vec2( 1.0, 1.0 ) ), h, lw ), hatch( p, normalize( vec2( 1.0, -1.0 ) ), h, lw ) );
		return mix( uDead, uLine, x );
	}
	return mix( uScar, uLine, stipple( p, 0.008, 0.0017 ) );
}

void main() {
	vec3 col = uInk;
	vec2 c = vec2( 0.0, uArc.x );
	vec2 d = vP - c;
	float r = length( d );
	float ang = atan( d.x, d.y ); ${/* 0 straight up */ ''}
	float inner = uArc.y;
	float outer = uArc.z;
	float halfW = uArc.w;
	${/* The band of wall across the picture (both sides run on, unhatched). */ ''}
	float inBand = aa( inner - r ) * aa( r - outer );
	float rho = ( r - inner ) / ( outer - inner ); ${/* 0 inner layer, 1 outer */ ''}
	float inWedge = step( abs( ang ), halfW );
	if ( inBand > 0.0 ) {
		float s = 0.0;
		if ( inWedge > 0.5 ) {
			if ( rho < uState.x ) s = uState.z > 0.5 ? 3.0 : 2.0;
			else if ( uState.y > 0.5 ) s = 1.0;
		}
		col = mix( col, stateFill( s, vP ), inBand );
		${/* wedge edges: thin lines */ ''}
		float edge = abs( abs( ang ) - halfW ) * r;
		col = mix( col, uLine, aa( edge - 0.0015 ) * inBand );
	}
	${/* Outline of the band. */ ''}
	col = mix( col, uLine, aa( abs( r - inner ) - 0.0012 ) + aa( abs( r - outer ) - 0.0012 ) );
	${/* Bracket below the inner layer: "this ONE PART of the wall". */ ''}
	float rb = inner - 0.018;
	float onArc = aa( abs( r - rb ) - 0.0016 ) * step( abs( ang ), halfW );
	float tick = aa( abs( abs( ang ) - halfW ) * r - 0.0016 ) * step( rb, r ) * step( r, inner - 0.006 );
	col = mix( col, uLine, max( onArc, tick ) );
	${/* Schematic artery on the outer surface, the blocked place upstream of
	   the wedge (left), its branch into the wedge. */ ''}
	float ra = outer + 0.03;
	${/* The artery ends over the wedge's far edge: the wedge is its
	   territory (review B-2). While blocked, the part beyond the plug is
	   an EMPTY vessel (background inside, outline kept); reopened, the
	   whole tube is artery colour again. */ ''}
	float plugA = -halfW - 0.12;
	float inRange = step( -1.3, ang ) * step( ang, halfW + 0.03 );
	float inTube = aa( abs( r - ra ) - 0.011 ) * inRange;
	vec3 tubeCol = ( uState.w > 0.5 && ang > plugA ) ? uInk : uArtery;
	col = mix( col, tubeCol, inTube );
	float wall = aa( abs( abs( r - ra ) - 0.011 ) - 0.0012 ) * inRange;
	float endCap = aa( abs( ( ang - halfW - 0.03 ) * r ) - 0.0012 ) * aa( abs( r - ra ) - 0.0122 );
	col = mix( col, uLine, max( wall, endCap ) );
	float plug = aa( abs( ang - plugA ) * r - 0.012 ) * aa( abs( r - ra ) - 0.011 ) * uState.w;
	col = mix( col, uPlug, plug );
	${/* Legend swatches (words: src/ui), top right, 3 or 4. */ ''}
	for ( int i = 0; i < 4; i++ ) {
		if ( float( i ) >= uLegend ) break;
		vec2 o = vec2( uSize.x * 0.5 - 0.05, uSize.y * 0.5 - 0.035 - float( i ) * 0.042 );
		vec2 q = abs( vP - o ) - vec2( 0.018, 0.013 );
		float box = aa( max( q.x, q.y ) );
		col = mix( col, stateFill( float( i ), vP ), box );
		col = mix( col, uLine, aa( abs( max( q.x, q.y ) ) - 0.0011 ) );
	}
	gl_FragColor = vec4( col, 1.0 );
	#include <colorspace_fragment>
}
`;

const MAP_FRAGMENT = /* glsl */ `
${COMMON}
uniform vec2 uSize;
uniform float uScale; ${/* map metres per real mm */ ''}
uniform vec3 uInk;
uniform vec3 uLine;
uniform vec3 uIvory;
uniform vec3 uCore;
uniform vec3 uRose;
uniform vec3 uLinen;
uniform vec3 uChannel;
uniform vec3 uElastic;
uniform vec3 uCyan;
uniform vec3 uDim;
uniform vec4 uGeo; ${/* R (elastic sheet), r (lumen), lumen centre y, cap (all mm) */ ''}
uniform vec4 uCoreGeo; ${/* core inner offset, core thickness, core half angle, unused */ ''}
uniform vec4 uRing15; ${/* R and r at age 15, lumen centre y at 15, show (0/1) */ ''}
uniform vec4 uFrame; ${/* locator x, y (mm), arrow length (mm; <= 0 = none), unused */ ''}
varying vec2 vP;
void main() {
	vec2 p = vP / uScale; ${/* millimetres */ ''}
	float R = uGeo.x;
	float r = uGeo.y;
	vec2 lc = vec2( 0.0, uGeo.z );
	float media = 0.27;
	float adv = 0.30;
	float d = length( p );
	float th = atan( p.x, p.y );
	vec3 col = uInk;
	${/* adventitia: loose weave and small vessel dots */ ''}
	if ( d < R + media + adv ) {
		col = uLinen * ( 0.94 + 0.06 * sin( p.x * 40.0 ) * sin( p.y * 40.0 ) );
		col = mix( col, uLine * 1.6, stipple( p, 0.32, 0.03 ) * step( R + media + 0.05, d ) );
	}
	${/* media: fine stripes running ROUND the vessel */ ''}
	if ( d < R + media ) col = uRose * ( 0.9 + 0.1 * step( 0.5, fract( d * 30.0 ) ) );
	${/* inside the elastic sheet: intima / plaque (ivory), core, channel */ ''}
	if ( d < R ) {
		col = uIvory;
		vec2 q = p - lc;
		float dl = length( q );
		${/* core: inside the plaque, under the cap, over the core's angle */ ''}
		float phi = atan( p.x, -p.y ); ${/* 0 = straight down (plaque side) */ ''}
		float coreIn = dl - ( r + uGeo.w );
		float coreBand = step( 0.0, coreIn ) * step( coreIn, uCoreGeo.y ) * step( abs( phi ), uCoreGeo.z );
		col = mix( col, uCore, coreBand * step( d, R - 0.04 ) );
		col = mix( col, uChannel, aa( dl - r ) );
		col = mix( col, uLine, aa( abs( dl - r ) - 0.012 ) );
	}
	${/* the elastic line, wavy (a drawing convention) */ ''}
	float wav = R + 0.018 * sin( th * 46.0 );
	col = mix( col, uElastic, aa( abs( d - wav ) - 0.014 ) );
	col = mix( col, uLine, aa( abs( d - ( R + media + adv ) ) - 0.01 ) );
	${/* age 15 outlines for comparison (dashed) */ ''}
	if ( uRing15.w > 0.5 ) {
		float dash = step( 0.5, fract( th * 18.0 ) );
		col = mix( col, uDim, aa( abs( d - uRing15.x ) - 0.016 ) * dash );
		col = mix( col, uDim, aa( abs( length( p - vec2( 0.0, uRing15.z ) ) - uRing15.y ) - 0.016 ) * dash );
	}
	${/* the locator of the wall window (review m-6: a mark, not a box - the
	   window's true extent, 0.075 x 0.125 mm, would be a speck): a dot on
	   the lining and an arrowhead in the channel pointing at it */ ''}
	if ( uFrame.z > 0.0 ) {
		vec2 v = p - uFrame.xy;
		float s = uFrame.z;
		float tri = max( abs( v.x ) - ( v.y - 0.05 ) * 0.5, max( 0.05 - v.y, v.y - 0.05 - s ) );
		col = mix( col, uCyan, aa( tri ) );
		col = mix( col, uCyan, aa( length( v ) - 0.028 ) );
	}
	gl_FragColor = vec4( col, 1.0 );
	#include <colorspace_fragment>
}
`;

function plane(name, widthM, heightM, fragment, uniforms) {
	const material = new THREE.ShaderMaterial({
		name: `Bio_${name}`,
		uniforms: Object.assign({ uSize: { value: new THREE.Vector2(widthM, heightM) } }, uniforms),
		vertexShader: DIAGRAM_VERTEX,
		fragmentShader: fragment,
		toneMapped: false,
		fog: false,
	});
	material.extensions = { derivatives: true };
	const mesh = new THREE.Mesh(new THREE.PlaneGeometry(widthM, heightM), material);
	mesh.name = name;
	return mesh;
}

/** The heart-muscle wedge (D.12). Default 0.6 x 0.36 m. */
export function createMuscleDiagram({ widthM = 0.6, heightM = 0.36 } = {}) {
	const c = (h) => linearColor(h);
	const mesh = plane('Diagram_Muscle', widthM, heightM, MUSCLE_FRAGMENT, {
		uInk: { value: c(0x232b34) },
		uLine: { value: c(0x141a21) },
		uRose: { value: c(0xb4564c) },
		uDusk: { value: c(0x6e5560) },
		uDead: { value: c(0x4a4650) },
		uScar: { value: c(0xb8b3ab) },
		uArtery: { value: c(0xb4564c).multiplyScalar(0.8) },
		uPlug: { value: c(0x2b1513) },
		uState: { value: new THREE.Vector4(0, 0, 0, 1) },
		uLegend: { value: 3 },
		uArc: { value: new THREE.Vector4(-heightM * 1.55, heightM * 1.25, heightM * 1.25 + heightM * 0.28, 0.17) },
	});
	mesh.userData.exaggeration = 'diagram'; // X-11
	const u = mesh.material.uniforms;
	mesh.userData.slots = {
		legend: [0, 1, 2, 3].map((i) => ({ x: widthM / 2 - 0.05 - 0.035, y: heightM / 2 - 0.035 - i * 0.042, align: 'right-of-swatch-left' })),
		note: { x: 0, y: -heightM / 2 + 0.02 },
	};
	return {
		mesh,
		/** dead 0-1 from the inner layer; atRisk, scar, blocked 0/1; legend 3|4. */
		setState({ dead, atRisk, scar, legend, blocked } = {}) {
			const s = u.uState.value;
			if (dead !== undefined) s.x = Math.min(1, Math.max(0, dead));
			if (atRisk !== undefined) s.y = atRisk ? 1 : 0;
			if (scar !== undefined) s.z = scar ? 1 : 0;
			if (blocked !== undefined) s.w = blocked ? 1 : 0;
			if (legend !== undefined) u.uLegend.value = legend === 4 ? 4 : 3;
		},
		stats: () => ({ triangles: 2, draws: 1, textures: 0 }),
	};
}

/** Plaque geometry of S1 F.2 at a burden b (mm): R sheet, r lumen. */
export function sectionGeometry(b) {
	const R0 = 1.5;
	if (b <= 0.4) return { R: R0 / Math.sqrt(1 - b), r: R0 };
	return { R: R0 / Math.sqrt(0.6), r: R0 * Math.sqrt((1 - b) / 0.6) };
}

/** The cross-section map (D.6 b). `fieldMM` = real width shown. */
export function createSectionMap({ widthM = 0.56, fieldMM = 5.6 } = {}) {
	const c = (h) => linearColor(h);
	const scale = widthM / fieldMM; // map metres per mm
	const mesh = plane('Diagram_SectionMap', widthM, widthM, MAP_FRAGMENT, {
		uScale: { value: scale },
		uInk: { value: c(0x141a21) },
		uLine: { value: c(0x2b2424) },
		uIvory: { value: c(0xe4dac6) },
		uCore: { value: c(0xd0ad52) },
		uRose: { value: c(0xc98c86) },
		uLinen: { value: c(0xd6cbb6) },
		uChannel: { value: c(0xa8201a) },
		uElastic: { value: c(0x3a2e2e) },
		uCyan: { value: c(0x62d6e8) },
		uDim: { value: c(0xb9c1c9) },
		uGeo: { value: new THREE.Vector4(1.5, 1.5, 0, 0.055) },
		uCoreGeo: { value: new THREE.Vector4(0, 0, 0, 0) },
		uRing15: { value: new THREE.Vector4(0, 0, 0, 0) },
		uFrame: { value: new THREE.Vector4(0, 0, 0, 0) },
	});
	mesh.userData.exaggeration = ['clarity-tint', 'other-magnification']; // X-09, X-10
	const magnification = Math.round((widthM * 1000) / fieldMM);
	mesh.userData.magnification = magnification;
	const u = mesh.material.uniforms;
	const map = {
		mesh,
		magnification,
		/** S1 F.2 state: burden b, core share of the plaque area, cap in um;
		 *  age15 = draw the age-15 outlines; frame = the wall window's cyan locator. */
		setState({ burden = 0.12, coreShare = 0, capUm = 0, age15 = true, frame = true } = {}) {
			const g = sectionGeometry(burden);
			const yl = g.R - g.r - 0.05; // lumen touches the healthy side (intima 0.05 mm)
			const cap = capUm / 1000;
			u.uGeo.value.set(g.R, g.r, Math.max(0, yl), cap);
			// core: a band over > 120 degrees (F-080) whose area share of the
			// plaque is about coreShare (arithmetic on the band, not exact)
			const plaqueT = g.R - (g.r - Math.max(0, yl)) - cap;
			const coreT = coreShare > 0 ? Math.min(plaqueT * 0.75, plaqueT * coreShare * 2.2) : 0;
			u.uCoreGeo.value.set(0, coreT, coreShare > 0 ? (75 * Math.PI) / 180 : 0, 0);
			const g15 = sectionGeometry(0.12);
			u.uRing15.value.set(g15.R, g15.r, g15.R - g15.r - 0.05, age15 && burden > 0.12 ? 1 : 0);
			// The window block shows 1.5 m of 20,000x depth = 0.075 mm, 2.5 m
			// along = 0.125 mm: a speck at the map's scale, so the map marks
			// WHERE it looks (a locator on the lining at the channel's lower
			// edge, arrowhead 0.22 mm in the channel), never its extent.
			const fy = Math.max(0, yl) - g.r;
			u.uFrame.value.set(0, fy, frame ? 0.22 : 0, 0);
		},
		stats: () => ({ triangles: 2, draws: 1, textures: 0, magnification }),
	};
	map.setState();
	return map;
}
