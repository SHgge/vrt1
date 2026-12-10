/**
 * @file Target plates: one flat quad with up to four press / hold targets
 * drawn by one shader (owner: xr-interaction-engineer).
 *
 * UI_RULES UI-80 (six target states, each with a SHAPE cue that survives
 * greyscale; every state line >= 0.15 degree, a thick one >= 0.3, the
 * dimmed dash and gap >= 0.5 degree), UI-39 (hover, press, chosen and
 * progress are uniforms, never a canvas redraw or a texture upload),
 * UI-14 (plates never move). Words and icons come from a label texture
 * drawn ONCE by src/ui (Panel Text on a transparent canvas); this shader
 * fills each target, composites the label and draws the state marks:
 *
 *   idle     plate in Panel Ink, no outline
 *   hover    thin UI Cyan outline, plate in Panel Raised
 *   pressed  plate darkened and an inset line inside the edge
 *   chosen   thick UI Cyan outline and a filled square mark (top right)
 *   dimmed   thin dashed outline in Panel Text Dim, label at 45 %
 *   hinted   thin outline pulsing at 0.5 Hz (UI-84: <= 1 Hz)
 *   armed    double outline and a filled round mark (UI-56)
 *   progress a hold's progress: a bar along the bottom edge, or a ring on
 *            a square target (the teacher mark, UI-55)
 *
 * Fragments outside every target are discarded, so the gaps between the
 * targets show what is behind the plate.
 */
import * as THREE from 'three';

import { SHELL_RADIUS, spanMetres } from './layout.js';

export const TARGET_STATE = {
	idle: 0,
	chosen: 1,
	dimmed: 2,
	hinted: 3,
	armed: 4,
};

/** UI-80 at the shell distance: thin 0.16 deg, thick 0.32, dash 0.55. */
export function lineMetres(deg, distance = SHELL_RADIUS) {
	return spanMetres(deg, distance);
}

const MAX_TARGETS = 4;

const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
	vUv = uv;
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`;

const FRAGMENT = /* glsl */ `
varying vec2 vUv;
uniform sampler2D map;
uniform float uHasMap;
uniform vec4 uUv;
uniform vec2 uSize;
uniform vec4 uRect[ ${MAX_TARGETS} ];
uniform vec4 uFlags[ ${MAX_TARGETS} ];
uniform int uCount;
uniform float uLine;
uniform float uDash;
uniform float uTime;
uniform vec3 cInk;
uniform vec3 cRaised;
uniform vec3 cDim;
uniform vec3 cCyan;
uniform float uRadius;

float band( float e, float a, float b ) {
	float w = max( fwidth( e ), 1e-5 );
	return smoothstep( a - w, a + w, e ) * ( 1.0 - smoothstep( b - w, b + w, e ) );
}

void main() {
	vec2 p = ( vUv - 0.5 ) * uSize;
	int hit = -1;
	vec4 r = vec4( 0.0 );
	vec4 f = vec4( 0.0 );
	for ( int i = 0; i < ${MAX_TARGETS}; i ++ ) {
		if ( i >= uCount ) break;
		vec2 d = abs( p - uRect[ i ].xy ) - uRect[ i ].zw * 0.5;
		if ( d.x <= 0.0 && d.y <= 0.0 ) { hit = i; r = uRect[ i ]; f = uFlags[ i ]; }
	}
	if ( hit < 0 ) discard;
	vec2 q = p - r.xy;
	vec2 d = abs( q ) - r.zw * 0.5;
	// Rounded corners (route V calm bar, UI_RULES V.6; 0 = square as before).
	if ( uRadius > 0.0 ) {
		vec2 k = max( abs( q ) - ( r.zw * 0.5 - uRadius ), 0.0 );
		if ( length( k ) > uRadius ) discard;
	}
	float e = min( - d.x, - d.y ); // distance to the nearest edge, inside
	float state = f.x;
	float hover = f.y;
	float pressed = f.z;
	float progress = f.w;

	vec3 col = mix( cInk, cRaised, hover );
	col = mix( col, cInk * 0.55, pressed );
	if ( uHasMap > 0.5 ) {
		vec4 t = texture2D( map, uUv.xy + vUv * uUv.zw );
		float a = t.a * ( abs( state - 2.0 ) < 0.5 ? 0.45 : 1.0 );
		col = mix( col, t.rgb, a );
	}
	float L = uLine;
	float line = 0.0;
	vec3 lineCol = cCyan;
	if ( abs( state - 1.0 ) < 0.5 ) {
		line = band( e, 0.0, 2.0 * L );
		// Chosen mark: a filled square near the top-right corner.
		vec2 c = vec2( r.z * 0.5 - 3.5 * L, r.w * 0.5 - 3.5 * L );
		vec2 m = abs( q - c );
		line = max( line, step( max( m.x, m.y ), 1.2 * L ) );
	} else if ( abs( state - 2.0 ) < 0.5 ) {
		float along = ( abs( d.x ) < abs( d.y ) ) ? q.y : q.x;
		float dash = step( 0.5, fract( along / ( 2.0 * uDash ) ) );
		line = band( e, 0.0, L ) * dash;
		lineCol = cDim;
	} else if ( abs( state - 3.0 ) < 0.5 ) {
		line = band( e, 0.0, L ) * ( 0.55 + 0.45 * cos( 3.14159265 * uTime ) );
	} else if ( abs( state - 4.0 ) < 0.5 ) {
		line = max( band( e, 0.0, L ), band( e, 2.0 * L, 3.0 * L ) );
		vec2 c = vec2( r.z * 0.5 - 5.0 * L, r.w * 0.5 - 5.0 * L );
		line = max( line, 1.0 - smoothstep( 1.4 * L - fwidth( q.x ), 1.4 * L + fwidth( q.x ), length( q - c ) ) );
	}
	if ( uRadius > 0.0 ) {
		// Edge distance of the rounded rectangle, so the outlines follow the corners.
		vec2 k = max( abs( q ) - ( r.zw * 0.5 - uRadius ), 0.0 );
		if ( k.x > 0.0 && k.y > 0.0 ) e = uRadius - length( k );
	}
	if ( hover > 0.5 && state < 0.5 ) line = max( line, band( e, 0.0, L ) );
	if ( pressed > 0.5 ) line = max( line, band( e, 2.0 * L, 3.0 * L ) );
	if ( progress > 0.0 ) {
		float squareish = step( r.z / r.w, 1.5 );
		float ring = 0.0;
		{
			float rad = 0.32 * min( r.z, r.w );
			float ang = atan( q.x, q.y ) / 6.2831853 + 0.5;
			ring = band( length( q ), rad - L, rad + L ) * step( 1.0 - progress, ang );
		}
		float bar = step( q.x + r.z * 0.5, progress * r.z ) * step( e, 2.0 * L ) * step( q.y, 0.0 );
		line = max( line, mix( bar, ring, squareish ) );
		lineCol = cCyan;
	}
	col = mix( col, lineCol, clamp( line, 0.0, 1.0 ) );
	gl_FragColor = vec4( col, 1.0 );
	#include <colorspace_fragment>
}
`;

/**
 * @param {{
 *   name: string,
 *   width: number, height: number,          // quad size in metres
 *   targets: Array<{ id: string, x: number, y: number, w: number, h: number }>,
 *   map?: THREE.Texture | null,              // label texture
 *   uv?: [number, number, number, number],   // map region: offset u, v, scale u, v
 *   distance?: number,                       // viewing distance for line widths
 *   palette?: { ink, raised, dim, cyan },    // colours (default: the dark panel palette)
 *   radiusDeg?: number,                      // corner radius (route V calm bar; default 0)
 * }} options  target x / y are the CENTRE in quad-local metres
 */
export const PLATE_DARK = Object.freeze({ ink: 0x141a21, raised: 0x232b34, dim: 0xb9c1c9, cyan: 0x62d6e8 });
/** Route V light plates (UI_RULES V.6): warm-white plate, hover a shade
 *  darker, outlines in the deep-teal accent (src/ui/text.js LIGHT). */
/** Route V plates (UI-166; T-009 D-048: dimmed to the card's L* 85 for the deep slate room). */
export const PLATE_LIGHT = Object.freeze({ ink: 0xd9d4cb, raised: 0xcbc4b8, dim: 0x5c6670, cyan: 0x06434d });

export function createTargetPlate({ name, width, height, targets, map = null, uv = [0, 0, 1, 1], distance = SHELL_RADIUS, palette = PLATE_DARK, radiusDeg = 0 }) {
	if (targets.length > MAX_TARGETS) throw new Error(`${name}: at most ${MAX_TARGETS} targets`);
	const rects = [];
	const flags = [];
	for (let i = 0; i < MAX_TARGETS; i++) {
		const t = targets[i];
		rects.push(t ? new THREE.Vector4(t.x, t.y, t.w, t.h) : new THREE.Vector4(0, 0, 0, 0));
		flags.push(new THREE.Vector4(0, 0, 0, 0)); // Vector4() has w = 1
	}
	const material = new THREE.ShaderMaterial({
		name: `${name}_Material`,
		vertexShader: VERTEX,
		fragmentShader: FRAGMENT,
		uniforms: {
			map: { value: map },
			uHasMap: { value: map ? 1 : 0 },
			uUv: { value: new THREE.Vector4(uv[0], uv[1], uv[2], uv[3]) },
			uSize: { value: new THREE.Vector2(width, height) },
			uRect: { value: rects },
			uFlags: { value: flags },
			uCount: { value: targets.length },
			uLine: { value: lineMetres(0.16, distance) },
			uDash: { value: lineMetres(0.55, distance) },
			uTime: { value: 0 },
			cInk: { value: new THREE.Color(palette.ink) },
			cRaised: { value: new THREE.Color(palette.raised) },
			cDim: { value: new THREE.Color(palette.dim) },
			cCyan: { value: new THREE.Color(palette.cyan) },
			uRadius: { value: radiusDeg > 0 ? lineMetres(radiusDeg, distance) : 0 },
		},
		toneMapped: false,
	});
	const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
	mesh.name = name;
	const index = new Map(targets.map((t, i) => [t.id, i]));
	const byId = new Map(targets.map((t) => [t.id, t]));

	function slot(id) {
		const i = index.get(id);
		return i === undefined ? null : flags[i];
	}
	return {
		mesh,
		material,
		targets: byId,
		setState(id, state) {
			const f = slot(id);
			if (f) f.x = typeof state === 'number' ? state : TARGET_STATE[state] || 0;
		},
		getState(id) {
			const f = slot(id);
			return f ? f.x : null;
		},
		setHover(id, on) {
			const f = slot(id);
			if (f) f.y = on ? 1 : 0;
		},
		setPressed(id, on) {
			const f = slot(id);
			if (f) f.z = on ? 1 : 0;
		},
		setProgress(id, p) {
			const f = slot(id);
			if (f) f.w = Math.min(1, Math.max(0, p));
		},
		/** Only needed while a target is hinted (its outline pulses). */
		setTime(seconds) {
			material.uniforms.uTime.value = seconds;
		},
		setMap(texture) {
			material.uniforms.map.value = texture;
			material.uniforms.uHasMap.value = texture ? 1 : 0;
		},
	};
}
