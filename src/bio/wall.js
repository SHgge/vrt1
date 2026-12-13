/**
 * @file The healthy arterial wall round the seat: endothelial paving,
 * geometry rings and the wall material (owner: cell-lookdev-artist).
 *
 * ART_BIBLE D.5 and A.3. The wall is the floor the cockpit stands on: a
 * surface of radius 30 m (F-145) whose lowest line lies 1.20 m under the
 * design eye, curving up ahead and behind and running straight along the
 * stream (the tube axis is world X; seat forward is -Z, across the stream).
 *
 * Paving: one tiling pattern generated at load (cells grown from seeds on a
 * staggered lattice stretched along the flow, tiles 0.6-1.0 m long and
 * 0.2-0.6 m wide with pointed ends; F-035, F-144), repeating every 4 m (256
 * texels per metre, L-5). Four channels: surface slope (two), height (a
 * slightly raised seam and one low elongated dome per cell, the nucleus;
 * height an art estimate, X-12) and a seam / per-cell brightness channel.
 * A 256 x 256 grain with another repeat breaks the tile up. The relief near
 * the seat is BAKED into the vertices once (render review 13); nothing on
 * the wall moves, scrolls or pulses (UI-03, F-152).
 *
 * Rings (D.5 item 5): near patch 8 x 8 m on a 10 cm grid (12.8 k
 * triangles), middle ring to 12 m (6.4 k), far ring to the haze limit with
 * the closing dome merged into it (about 4.8 k), plus skirts that close the
 * T-junction cracks between rings: 3 draws, one program.
 *
 * Not built yet: the disordered pattern and the `bald` mask over the plaque
 * (Scenes 2-3), the contact patches under hero cells.
 */
import * as THREE from 'three';

import { BIO_LIGHT_PARS, BIO_RIDE_HAZE, BIO_SHARED } from './lighting.js';
import {
	BIO_MOTION_MAIN,
	BIO_MOTION_PARS,
	registerBioChunks,
} from './motion-hook.js';
import { PALETTE, SIZES, litAlbedo } from './palette.js';
import { createPeriodicNoise, seededRandom } from './noise.js';
import { HAZE } from './haze.js';

/** Metres covered by one repeat of the paving texture (L-5 starting value). */
export const PAVE_REPEAT_M = 4;
/** Largest slope the texture encodes (metres per metre). */
const SLOPE_MAX = 0.3;
/** Height encoded as 1.0 in the blue channel (metres). */
const HEIGHT_MAX = 0.02;
/** Repeat of the grain texture (metres), not a divisor of the paving's. */
const GRAIN_REPEAT_M = 2.93;

/**
 * Generates the aligned paving (ART D.5 item 2). Returns the texture and
 * the height field in metres (for baking the near relief).
 */
export function createPavingTexture(size = 1024, seed = 5) {
	const t0 = performance.now();
	const random = seededRandom(seed);
	const tile = PAVE_REPEAT_M;
	// Columns along the flow, rows across it; odd columns shifted by half a
	// row, so that every cell has long sides along the flow and POINTED ends
	// (a hexagonal lattice in the stretched metric: spindles, not cobbles).
	const NX = 6; // 0.67 m column spacing -> cells about 0.9 m long
	const NY = 16; // 0.25 m rows -> cells about 0.25 m wide
	const seeds = [];
	for (let j = 0; j < NY; j++)
		for (let i = 0; i < NX; i++) {
			const stagger = i % 2 ? 0.5 : 0;
			seeds.push({
				x: ((i + 0.5 + (random() - 0.5) * 0.7) / NX) * tile,
				y: ((j + 0.5 + stagger + (random() - 0.5) * 0.6) / NY) * tile,
				// nucleus: near the middle, slightly off-centre
				nx: (random() - 0.5) * 0.14,
				ny: (random() - 0.5) * 0.04,
				dome: 0.7 + random() * 0.3,
				len: 0.1 + random() * 0.05,
				jitter: random(),
			});
		}
	// Wavy borders: the lookup position is warped by a little tiling noise.
	const warpA = createPeriodicNoise(8, seed + 21);
	const warpB = createPeriodicNoise(8, seed + 22);
	// Metric along the flow: a regular hexagon in the metric becomes a long
	// cell with tapered ends (aspect about 3.5, end taper about 30 degrees).
	const stretch = 0.325;
	const height = new Float32Array(size * size);
	const aChan = new Float32Array(size * size);
	const texel = tile / size;
	for (let py = 0; py < size; py++) {
		const yt = (py + 0.5) * texel;
		for (let px = 0; px < size; px++) {
			const xt = (px + 0.5) * texel;
			const x = xt + 0.08 * (warpA((xt / tile) * 8, (yt / tile) * 8) - 0.5);
			const y = yt + 0.035 * (warpB((xt / tile) * 8, (yt / tile) * 8) - 0.5);
			const i0 = Math.floor((x / tile) * NX);
			const j0 = Math.floor((y / tile) * NY);
			let d1 = Infinity;
			let d2 = Infinity;
			let s1 = null;
			let s1dx = 0;
			let s1dy = 0;
			let s2dx = 0;
			let s2dy = 0;
			for (let dj = -3; dj <= 3; dj++) {
				const jj = j0 + dj;
				const wy = Math.floor(jj / NY);
				const j = jj - wy * NY;
				for (let di = -2; di <= 2; di++) {
					const ii = i0 + di;
					const wx = Math.floor(ii / NX);
					const i = ii - wx * NX;
					const s = seeds[j * NX + i];
					const dx = (s.x + wx * tile - x) * stretch;
					const dy = s.y + wy * tile - y;
					const d = dx * dx + dy * dy;
					if (d < d1) {
						d2 = d1;
						s2dx = s1dx;
						s2dy = s1dy;
						d1 = d;
						s1 = s;
						s1dx = dx;
						s1dy = dy;
					} else if (d < d2) {
						d2 = d;
						s2dx = dx;
						s2dy = dy;
					}
				}
			}
			// Distance to the border between the two nearest seeds (metric).
			const sep = Math.hypot(s2dx - s1dx, s2dy - s1dy) || 1;
			const edge = (d2 - d1) / (2 * sep);
			const ndx = -s1dx / stretch - s1.nx;
			const ndy = -s1dy - s1.ny;
			const dome =
				0.012 * s1.dome * Math.exp(-((ndx / s1.len) ** 2 + (ndy / 0.06) ** 2));
			// A pillow, not a tile: the cell rises gently from its border over
			// its whole width (very flat at the edges, F-035), so the border
			// reads as a soft furrow with a fine raised seam in it, not grout.
			const e = Math.min(1, edge / 0.11);
			const body = 0.0065 * e * e * (3 - 2 * e);
			const seamMask = Math.exp(-((edge / 0.0045) ** 2));
			const ridge = 0.0011 * seamMask;
			const k = py * size + px;
			height[k] = dome + body + ridge;
			aChan[k] = s1.jitter * 0.75 * (1 - seamMask) + seamMask;
		}
	}
	const data = new Uint8Array(size * size * 4);
	const h = (x, y) => height[((y + size) % size) * size + ((x + size) % size)];
	const enc = (v) => Math.max(0, Math.min(255, Math.round(v * 127.5 + 127.5)));
	for (let y = 0; y < size; y++)
		for (let x = 0; x < size; x++) {
			const k = y * size + x;
			const sx = (h(x + 1, y) - h(x - 1, y)) / (2 * texel);
			const sy = (h(x, y + 1) - h(x, y - 1)) / (2 * texel);
			data[k * 4] = enc(sx / SLOPE_MAX);
			data[k * 4 + 1] = enc(sy / SLOPE_MAX);
			data[k * 4 + 2] = Math.round(Math.min(1, height[k] / HEIGHT_MAX) * 255);
			data[k * 4 + 3] = Math.round(aChan[k] * 255);
		}
	const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
	texture.name = 'Tex_WallPaving';
	texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
	texture.magFilter = THREE.LinearFilter;
	texture.minFilter = THREE.LinearMipmapLinearFilter;
	texture.generateMipmaps = true;
	texture.anisotropy = 4;
	texture.colorSpace = THREE.NoColorSpace;
	texture.needsUpdate = true;
	texture.userData.bytes = Math.round(size * size * 4 * (4 / 3));
	return {
		texture,
		height,
		size,
		sampleHeight(xm, ym) {
			const u = ((((xm / tile) % 1) + 1) % 1) * size - 0.5;
			const v = ((((ym / tile) % 1) + 1) % 1) * size - 0.5;
			const x0 = Math.floor(u);
			const y0 = Math.floor(v);
			const fx = u - x0;
			const fy = v - y0;
			const a = h(x0, y0);
			const b = h(x0 + 1, y0);
			const c = h(x0, y0 + 1);
			const d = h(x0 + 1, y0 + 1);
			return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
		},
		ms: Math.round(performance.now() - t0),
	};
}

/** A 256 x 256 one-channel grain (tiling value noise). */
export function createGrainTexture(size = 256, seed = 9) {
	const n1 = createPeriodicNoise(8, seed);
	const n2 = createPeriodicNoise(32, seed + 1);
	const data = new Uint8Array(size * size);
	for (let y = 0; y < size; y++)
		for (let x = 0; x < size; x++) {
			const u = x / size;
			const v = y / size;
			const g = 0.6 * n1(u * 8, v * 8) + 0.4 * n2(u * 32, v * 32);
			data[y * size + x] = Math.round(g * 255);
		}
	const texture = new THREE.DataTexture(data, size, size, THREE.RedFormat);
	texture.name = 'Tex_WallGrain';
	texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
	texture.magFilter = THREE.LinearFilter;
	texture.minFilter = THREE.LinearMipmapLinearFilter;
	texture.generateMipmaps = true;
	texture.colorSpace = THREE.NoColorSpace;
	texture.needsUpdate = true;
	texture.userData.bytes = Math.round(size * size * (4 / 3));
	return texture;
}

const WALL_VERTEX = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
attribute vec2 aWall;
uniform float uPaveRepeat;
uniform float uGrainRepeat;
varying vec2 vUv;
varying vec2 vGrainUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vSkyDir;
varying float vSky;
uniform vec4 uRideSky;
#include <${BIO_MOTION_PARS}>
void main() {
	vec3 bioPos = position;
	vec3 bioNormal = normal;
	vec4 bioVar = vec4( 1.0, 1.0, 0.0, 0.0 );
	mat4 bioInstance = mat4( 1.0 );
	#include <${BIO_MOTION_MAIN}>
	vUv = aWall / uPaveRepeat;
	${/* The grain is turned a little so its rows never line up with the paving. */ ''}
	vGrainUv = mat2( 0.96, 0.28, -0.28, 0.96 ) * aWall / uGrainRepeat;
	vec4 worldPos = modelMatrix * bioInstance * vec4( bioPos, 1.0 );
	vWorldPos = worldPos.xyz;
	vWorldNormal = normalize( mat3( modelMatrix ) * mat3( bioInstance ) * bioNormal );
	vec4 mvPosition = viewMatrix * worldPos;
	gl_Position = projectionMatrix * mvPosition;
	${/* The ride's sky (T-009): vertices marked aWall.x >= 1e5 are directions
	   only, drawn at the far plane (never moved by the ride's travel, never
	   in front of anything) and never hazed (fog distance 0: the world fade
	   and the calm glass still reach it) */ ''}
	${/* The ride (uRideSky.w > 0): lining vertices beyond 16 m go behind the
	   sky's depth, so the sky (drawn after the lining) replaces the far
	   lining where the haze is near complete: it ends in the lit haze, never
	   in a flat band of fog colour (lighting.js BIO_RIDE_HAZE). Triangles
	   across 16 m (2 m grid) show the lining to about 18 m, where the haze's
	   pre-compensation still holds (f about 0.9). */ ''}
	if ( uRideSky.w > 0.0 && length( mvPosition.xyz ) > 16.0 ) gl_Position.z = gl_Position.w * 0.9999995;
	vSky = step( 1.0e5, aWall.x );
	vSkyDir = mat3( modelMatrix ) * position;
	if ( vSky > 0.5 ) {
		vec3 d = mat3( viewMatrix ) * normalize( mat3( modelMatrix ) * position );
		gl_Position = projectionMatrix * vec4( d, 1.0 );
		gl_Position.z = gl_Position.w * 0.99999;
		mvPosition = vec4( 0.0 );
	}
	#include <fog_vertex>
}
`;

const WALL_FRAGMENT = /* glsl */ `
#include <common>
#include <fog_pars_fragment>
#include <dithering_pars_fragment>
${BIO_LIGHT_PARS}
${BIO_RIDE_HAZE}
uniform sampler2D uPave;
uniform sampler2D uGrain;
uniform vec3 uMilk;
uniform vec3 uShade;
uniform vec3 uFlowDir;
uniform float uRelief;
uniform float uWrap;
uniform float uSpec;
uniform float uGloss;
uniform float uGain;
uniform float uSheen;
uniform float uPaveMinLod;
varying vec2 vUv;
varying vec2 vGrainUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vSkyDir;
varying float vSky;
void main() {
	vec3 colour = vec3( 0.0 );
	if ( vSky < 0.5 ) {
	${/* uPaveMinLod (ride only): at 310,000x one paving texel is about 6 cm
	   and the 1-texel seam ridge magnifies into a stitched staircase; the
	   ride samples no finer than this mip (a soft furrow). 0 = the stock
	   anisotropic lookup of every other wall. */ ''}
	vec4 t;
	if ( uPaveMinLod > 0.0 ) {
		vec2 tx = vUv * 1024.0;
		float lod = log2( max( max( length( dFdx( tx ) ), length( dFdy( tx ) ) ), 1e-6 ) );
		t = textureLod( uPave, vUv, max( lod, uPaveMinLod ) );
	} else {
		t = texture2D( uPave, vUv );
	}
	float grain = texture2D( uGrain, vGrainUv ).r;
	vec2 slope = ( t.rg * 2.0 - 1.0 ) * ${SLOPE_MAX.toFixed(3)} * uRelief;
	float h = t.b;
	float seam = clamp( ( t.a - 0.75 ) * 4.0, 0.0, 1.0 );
	float cellJitter = min( t.a, 0.75 ) / 0.75;

	vec3 Ng = normalize( vWorldNormal );
	vec3 T = normalize( uFlowDir - Ng * dot( uFlowDir, Ng ) );
	vec3 B = cross( Ng, T );
	vec3 N = normalize( Ng - slope.x * T - slope.y * B );
	vec3 V = normalize( cameraPosition - vWorldPos );

	${/* Wall Milk on the cells; a little Wall Shade low in the furrows at the
	   borders (a soft shading, not a dark grout line); the raised seam in
	   the furrow catches light by its own normal. */ ''}
	float furrow = 1.0 - smoothstep( 0.05, 0.3, h );
	vec3 albedo = mix( uMilk, uShade, clamp( furrow * 0.18 + seam * 0.05, 0.0, 1.0 ) );
	albedo *= uGain * ( 1.0 + ( cellJitter - 0.5 ) * 0.1 + ( grain - 0.5 ) * 0.06 );

	float ndl = dot( N, uLampDir );
	float wrap = max( ( ndl + uWrap ) / ( 1.0 + uWrap ), 0.0 );
	float up = dot( N, uUpDir );
	vec3 fill = mix( uSkyColor, uGroundColor, 0.5 - 0.5 * up );
	${/* Wet, broad highlight broken up by the relief (never plastic). */ ''}
	vec3 H = normalize( uLampDir + V );
	float wet = ( 0.55 + 0.45 * smoothstep( 0.2, 0.8, h ) ) * ( 0.75 + 0.5 * grain );
	float spec = pow( max( dot( N, H ), 0.0 ), uGloss ) * uSpec * wet * step( 0.0, ndl );

	${/* Wet sheen: a thin film of plasma over the cells reflects the lit
	   stream at grazing angles; the relief breaks it into glints on the
	   cell domes, flat in the furrows (Schlick, water F0 0.02). */ ''}
	float ndv = clamp( dot( N, V ), 0.0, 1.0 );
	float fres = 0.02 + 0.98 * pow( 1.0 - ndv, 5.0 );
	float sheen = uSheen * fres * wet * smoothstep( 0.1, 0.6, h );
	colour = albedo * ( uLampColor * wrap + fill ) + uLampColor * spec + ( uLampColor * 0.35 + fill ) * sheen;
	}
	gl_FragColor = vec4( colour, 1.0 );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	gl_FragColor.rgb = vSky > 0.5 ? bioRideSky( normalize( vSkyDir ) ) : bioRideHaze( gl_FragColor.rgb, vWorldPos );
	#include <fog_fragment>
	#include <dithering_fragment>
}
`;

/** The wall material (one program for all rings and the closing dome). */
export function createWallMaterial(paving, grain) {
	registerBioChunks();
	const uniforms = THREE.UniformsUtils.merge([
		THREE.UniformsLib.fog,
		{
			uMilk: { value: litAlbedo(PALETTE.wallMilk) },
			uShade: { value: litAlbedo(PALETTE.wallShade) },
			uFlowDir: { value: new THREE.Vector3(1, 0, 0) },
			uRelief: { value: 2.2 },
			uWrap: { value: 0.35 },
			uSpec: { value: 0.35 },
			uGloss: { value: 14 },
			uSheen: { value: 0.55 },
			// The lamp grazes the floor wall: a wall-only gain back-solves its
			// lit side to Wall Milk (ART B.3; L-5, L-12 decide the level).
			uGain: { value: 1.24 },
			uPaveRepeat: { value: PAVE_REPEAT_M },
			uGrainRepeat: { value: GRAIN_REPEAT_M },
			uHazeStrength: { value: HAZE.strength.wall },
			uPaveMinLod: { value: 0 },
		},
	]);
	Object.assign(uniforms, BIO_SHARED);
	uniforms.uPave = { value: paving };
	uniforms.uGrain = { value: grain };
	const material = new THREE.ShaderMaterial({
		name: 'Bio_Wall',
		defines: { BIO_HAZE: '' },
		uniforms,
		vertexShader: WALL_VERTEX,
		fragmentShader: WALL_FRAGMENT,
		fog: true,
		dithering: true,
	});
	material.userData.bio = { kind: 'wall', lod: 'all' };
	return material;
}

/**
 * One ring of the wall: a grid in (x along the axis, s = arc length across)
 * with an optional hole, quads beyond `maxDist` from the eye dropped,
 * optional baked relief and optional skirts on the hole's edge.
 */
function buildRing(spec) {
	const R = spec.R || SIZES.lumenRadius;
	const { x0, x1, s0, s1, step, hole, maxDist, relief, eye, seatHole } = spec;
	const cutouts = spec.cutouts || [];
	const nx = Math.round((x1 - x0) / step);
	const ns = Math.round((s1 - s0) / step);
	const positions = [];
	const normals = [];
	const walls = [];
	const index = [];
	const put = (x, s, h, down = 0) => {
		const th = s / R;
		const c = Math.cos(th);
		const sn = Math.sin(th);
		const k = h - down;
		positions.push(x, R * (1 - c) + c * k, -R * sn + sn * k);
		normals.push(0, c, sn);
		walls.push(x, s);
		return positions.length / 3 - 1;
	};
	const ids = new Int32Array((nx + 1) * (ns + 1));
	for (let j = 0; j <= ns; j++)
		for (let i = 0; i <= nx; i++) {
			const x = x0 + i * step;
			const s = s0 + j * step;
			ids[j * (nx + 1) + i] = put(x, s, relief ? relief(x, s) : 0);
		}
	const inHole = (x, s) =>
		hole &&
		x > -hole + 1e-6 &&
		x < hole - 1e-6 &&
		s > -hole + 1e-6 &&
		s < hole - 1e-6;
	// Horizontal distance of a wall point from the eye's vertical axis.
	const axisDist = (x, s) =>
		Math.hypot(x - eye.x, -R * Math.sin(s / R) - eye.z);
	let seatHoleTriangles = 0;
	const eyeDist = (x, s) => {
		const th = s / R;
		return Math.hypot(x, R * (1 - Math.cos(th)) - eye.y, -R * Math.sin(th));
	};
	for (let j = 0; j < ns; j++)
		for (let i = 0; i < nx; i++) {
			const xa = x0 + i * step;
			const sa = s0 + j * step;
			if (inHole(xa + step / 2, sa + step / 2)) continue;
			// Worked wall (Scenes 2-3): a plaque patch or a window REPLACES the
			// wall over its area, with no coplanar faces (PB D.2).
			if (
				cutouts.some(
					(c) =>
						xa + step / 2 > c.x0 &&
						xa + step / 2 < c.x1 &&
						sa + step / 2 > c.s0 &&
						sa + step / 2 < c.s1,
				)
			)
				continue;
			if (
				seatHole &&
				Math.max(
					axisDist(xa, sa),
					axisDist(xa + step, sa),
					axisDist(xa, sa + step),
					axisDist(xa + step, sa + step),
				) < seatHole
			) {
				seatHoleTriangles += 2;
				continue;
			}
			if (
				maxDist &&
				Math.min(
					eyeDist(xa, sa),
					eyeDist(xa + step, sa),
					eyeDist(xa, sa + step),
					eyeDist(xa + step, sa + step),
				) > maxDist
			)
				continue;
			const a = ids[j * (nx + 1) + i];
			const b = ids[j * (nx + 1) + i + 1];
			const c = ids[(j + 1) * (nx + 1) + i];
			const d = ids[(j + 1) * (nx + 1) + i + 1];
			// Seen from inside the tube (from the axis side).
			index.push(a, b, c, b, d, c);
		}
	let skirtTriangles = 0;
	if (hole) {
		// Skirts hanging 3 cm below the hole's edge, both windings.
		const edges = [];
		for (let t = -hole; t < hole - 1e-6; t += step) {
			edges.push([t, -hole, t + step, -hole]);
			edges.push([t, hole, t + step, hole]);
			edges.push([-hole, t, -hole, t + step]);
			edges.push([hole, t, hole, t + step]);
		}
		for (const [xa, sa, xb, sb] of edges) {
			const p = put(xa, sa, 0);
			const q = put(xb, sb, 0);
			const r = put(xa, sa, 0, 0.03);
			const u = put(xb, sb, 0, 0.03);
			index.push(p, q, r, q, u, r, p, r, q, q, r, u);
			skirtTriangles += 4;
		}
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute(
		'position',
		new THREE.Float32BufferAttribute(positions, 3),
	);
	geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
	geometry.setAttribute('aWall', new THREE.Float32BufferAttribute(walls, 2));
	geometry.setIndex(index);
	geometry.userData.skirtTriangles = skirtTriangles;
	geometry.userData.seatHoleTriangles = seatHoleTriangles;
	return geometry;
}

/**
 * Radius of the hole left in the wall under the cockpit (metres, horizontal
 * distance from the eye's vertical axis). The wall plane is y = 0 of the
 * seat frame, but the cockpit floor stands on the TRACKED floor (UI-15):
 * for a student whose eye height is above 1.20 m the floor lies below the
 * wall plane, and the wall would cut through the cockpit above the floor.
 * Every quad lying wholly inside this radius is left out (so the hole is
 * clear out to at least radius - 0.14 m, more than the sill's inner face at
 * 0.61 m), and the edge lies under the hull: the sill's outer slope crosses
 * the wall plane at about 0.83 m, the cheeks' outer face is 1.15 m out
 * (src/core/cockpit.js), and no cell passes under the ridge of S1 E.7
 * (src/sim hullHeight is 1.95 m over the seat), so nothing is ever seen
 * through it. Seen from E moved 0.15 m, over the sill rim (0.84 m high at
 * 0.66 m), the first wall point is about 1.5 m out: any radius under about
 * 1.5 m stays hidden. Checked in `?dev=cells` (report `seatHole`).
 */
export const SEAT_HOLE_RADIUS = 1.15;

/** Appends a sphere round the eye (the closing dome) to a ring geometry. */
function mergeDome(geometry, eye, radius) {
	const dome = new THREE.SphereGeometry(radius, 24, 12);
	dome.translate(eye.x, eye.y, eye.z);
	const base = geometry.attributes.position.count;
	const pos = Array.from(geometry.attributes.position.array);
	const nor = Array.from(geometry.attributes.normal.array);
	const wal = Array.from(geometry.attributes.aWall.array);
	const idx = Array.from(geometry.index.array);
	const dp = dome.attributes.position;
	for (let i = 0; i < dp.count; i++) {
		pos.push(dp.getX(i), dp.getY(i), dp.getZ(i));
		// Facing the eye; the dome is always complete haze.
		nor.push(
			-dome.attributes.normal.getX(i),
			-dome.attributes.normal.getY(i),
			-dome.attributes.normal.getZ(i),
		);
		wal.push(0, 0);
	}
	const di = dome.index.array;
	for (let i = 0; i < di.length; i += 3)
		idx.push(base + di[i], base + di[i + 2], base + di[i + 1]);
	const merged = new THREE.BufferGeometry();
	merged.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	merged.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
	merged.setAttribute('aWall', new THREE.Float32BufferAttribute(wal, 2));
	merged.setIndex(idx);
	merged.userData.domeTriangles = di.length / 3;
	dome.dispose();
	return merged;
}

/** The wall's paving and grain, built by the first createWall (D-016). */
let pavingCache = null;
let grainCache = null;

/**
 * The wall round the seat: group `Artery_Wall` with `Artery_Wall_Near`,
 * `Artery_Wall_Middle`, `Artery_Wall_Far` (the far ring carries the closing
 * dome). Built in the seat frame: the lowest wall line is y = 0 of the
 * group; place the group at (eye.x, eye.y - 1.20, eye.z).
 *
 * @param {object} [options]
 * @param {number} [options.relief]  scale of the baked near relief (1 = as generated)
 * @param {number} [options.seatHole]  radius of the hole under the cockpit
 *   (default SEAT_HOLE_RADIUS; 0 = none)
 * @param {{x0: number, x1: number, s0: number, s1: number}[]} [options.cutouts]
 *   rectangles (x along the stream, s = arc ahead) where the wall is left
 *   out because a worked-wall piece replaces it (Scenes 2-3: the wall
 *   window of plaque.js, the deposit slope of clot.js). Edges should lie on
 *   the 0.4 m grid of the middle ring and the 0.8 m grid of the far ring
 *   (plaque.js WALL_WINDOW_RECT, DEPOSIT_CUTOUT do)
 * @returns {{ group: THREE.Group, material: THREE.ShaderMaterial, textures: THREE.Texture[], stats: object }}
 */
export function createWall(options = {}) {
	const t0 = performance.now();
	// Same seeds every call: one paving and one grain for every wall
	// (D-016; worlds 1-3 held three identical 5.33 MiB copies). Later walls
	// share them, so never dispose `textures` of one wall while another
	// still draws.
	pavingCache ||= createPavingTexture();
	grainCache ||= createGrainTexture();
	const paving = pavingCache;
	const grain = grainCache;
	const material = createWallMaterial(paving.texture, grain);
	const eye = new THREE.Vector3(0, SIZES.eyeAboveWall, 0);
	const reliefScale = options.relief === undefined ? 1 : options.relief;
	const seatHole =
		options.seatHole === undefined ? SEAT_HOLE_RADIUS : options.seatHole;
	// Baked relief, faded to 0 at the patch edge so the rings meet flush.
	const relief = (x, s) => {
		const edge = Math.max(Math.abs(x), Math.abs(s));
		const w = 1 - Math.min(1, Math.max(0, (edge - 3.2) / 0.7));
		return w * reliefScale * paving.sampleHeight(x, s);
	};
	const near = buildRing({
		x0: -4,
		x1: 4,
		s0: -4,
		s1: 4,
		step: 0.1,
		relief,
		eye,
		seatHole,
		cutouts: options.cutouts,
	});
	const middle = buildRing({
		x0: -12,
		x1: 12,
		s0: -12,
		s1: 12,
		step: 0.4,
		hole: 4,
		eye,
		cutouts: options.cutouts,
	});
	let far = buildRing({
		x0: -21.6,
		x1: 21.6,
		s0: -24,
		s1: 24,
		step: 0.8,
		hole: 12,
		maxDist: 21.2,
		eye,
		cutouts: options.cutouts,
	});
	const farSkirts = far.userData.skirtTriangles;
	far = mergeDome(far, eye, 20.6);
	const group = new THREE.Group();
	group.name = 'Artery_Wall';
	group.userData.exaggeration = 'art-estimate'; // nuclear bump height, X-12
	const meshes = [];
	for (const [name, geometry, order] of [
		['Artery_Wall_Near', near, 50],
		['Artery_Wall_Middle', middle, 51],
		['Artery_Wall_Far', far, 60],
	]) {
		geometry.computeBoundingSphere();
		const mesh = new THREE.Mesh(geometry, material);
		mesh.name = name;
		mesh.renderOrder = order;
		mesh.matrixAutoUpdate = false;
		group.add(mesh);
		meshes.push(mesh);
	}
	const triangles = meshes.map((m) => m.geometry.index.count / 3);
	return {
		group,
		material,
		textures: [paving.texture, grain],
		stats: {
			triangles: {
				near: triangles[0],
				middle: triangles[1],
				far: triangles[2],
				total: triangles.reduce((a, b) => a + b, 0),
				skirts: middle.userData.skirtTriangles + farSkirts,
				dome: far.userData.domeTriangles,
				seatHoleRemoved: near.userData.seatHoleTriangles,
			},
			draws: meshes.length,
			seatHoleRadius: seatHole,
			pavingMs: paving.ms,
			buildMs: Math.round(performance.now() - t0),
		},
	};
}

/**
 * The ride's wall (T-008 Update 02, ART_BIBLE V.4.3; UI_RULES UI-141,
 * UI-147; render V02 2.2 option B, V-C2): the SAME lining at the ride's
 * magnification (about 310,000x: lining cells 9-15 m long), a plain under
 * the pod (the 3 mm LAD's curvature is invisible at this scale), built once
 * as a FINITE stretch that `Ride_Root` (sim / xr) slides past the still pod:
 * the lane band 44 x 8 m on a 0.25 m grid (no baked relief: the bulges read
 * by broad shading only) and a far plane on a 2 m grid to the haze, flush
 * with it. Look levers for low vection (UI-147): matte (no highlight that
 * slides), a faint grazing sheen only, low contrast (cell-to-cell albedo
 * about 5 %, seams at most about 5 %, relief shading halved), the paving at
 * 62 m and the fine grain at 47 m per repeat (no repeat divides the other),
 * features stretched ALONG the axis (the aligned lining, F-035). Its own
 * `Bio_Wall` instance (0 programs; resident textures).
 *
 * Group `Ride_Wall` in the RIDE frame: local +X (the flow) is turned to seat
 * forward (-Z), the plane `depth` metres under the eye (art 3-4 m, bio R-9);
 * x from -8 m (behind) to +36 m (ahead) on the lane, the far plane from -20
 * to +50 m: a ride of up to 16 m keeps every edge beyond the 20 m haze.
 * Options: depth (3.5), magnification (310,000), lane (8 m wide).
 */
/** The ride's sky (T-009, D-046 (3); ART_BIBLE V.11): a sphere of
 *  directions at the far plane in the wall's own program (0 programs, 1 draw,
 *  960 triangles, no texture; it fills only the pixels nothing else
 *  covers), drawing lighting.js BIO_RIDE_HAZE's bioRideSky (the haze's
 *  glow ahead; steady, never a shaft). Never moved by the ride's travel. */
export const RIDE_WALL = Object.freeze({
	depth: 3.5,
	magnification: 310000,
	relief: 1.15, // T-009 pass 2: was 0.9 (the lining cells' soft bulges read)
	spec: 0,
	sheen: 0.4, // T-009: was 0.15; pass 2 0.32 -> 0.4 (moist, still broad)
	gloss: 6,
	wrap: 0.45,
	// T-008 polish: the wall less pale under the pod's lamp (a lower gain and
	// a rosier milk) and reddening a little more with the haze; the fog share
	// at the sill's slant (7.5 m) stays about 29 % (UI-147: <= 60 %)
	haze: 1.1,
	gain: 0.88,
	tint: [1.0, 0.8, 0.78],
	// T-009: the seams no sharper than paving mip 2 (about 25 cm: a soft
	// furrow, not a stitched line) and a moist, broad grazing sheen
	// (glycocalyx sheen only, bio part 2.4; nothing sharp that slides)
	paveMinLod: 2,
	// T-009 pass 2: the lining curves with the artery's TRUE radius at the
	// ride's scale (3.0 mm lumen, F-029: 1.5 mm x 310,000 = 465 m), so the
	// far band rises about 1 m at 30 m to the side instead of lying flat
	lumenR: 465,
});

/** A sphere of directions for the ride's sky (inward winding; aWall marks
 *  every vertex as sky, see WALL_VERTEX). */
function buildSky() {
	const g = new THREE.SphereGeometry(1, 32, 16);
	const n = g.attributes.position.count;
	const marks = new Float32Array(n * 2);
	for (let i = 0; i < n; i++) marks[i * 2] = 1e6;
	g.setAttribute('aWall', new THREE.BufferAttribute(marks, 2));
	g.deleteAttribute('uv');
	const idx = g.index.array;
	for (let i = 0; i < idx.length; i += 3) {
		const t = idx[i + 1];
		idx[i + 1] = idx[i + 2];
		idx[i + 2] = t;
	}
	g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
	return g;
}

export function createRideWall(options = {}) {
	const t0 = performance.now();
	pavingCache ||= createPavingTexture();
	grainCache ||= createGrainTexture();
	const material = createWallMaterial(pavingCache.texture, grainCache);
	const u = material.uniforms;
	const scale = (options.magnification || RIDE_WALL.magnification) / 20000;
	u.uPaveRepeat.value = PAVE_REPEAT_M * scale;
	u.uGrainRepeat.value = GRAIN_REPEAT_M * scale;
	u.uRelief.value = RIDE_WALL.relief;
	u.uSpec.value = RIDE_WALL.spec;
	u.uSheen.value = RIDE_WALL.sheen;
	u.uPaveMinLod.value = RIDE_WALL.paveMinLod;
	u.uGloss.value = RIDE_WALL.gloss;
	u.uWrap.value = RIDE_WALL.wrap;
	// the wall stays the visible still reference through the haze (UI-147:
	// fog share at d <= 60 %): the wall reddens slower than the cells
	u.uHazeStrength.value = RIDE_WALL.haze;
	u.uGain.value = RIDE_WALL.gain;
	u.uMilk.value.multiply(new THREE.Color(...RIDE_WALL.tint));
	u.uShade.value.multiply(new THREE.Color(...RIDE_WALL.tint));
	// local +X (the flow) is seat forward after the group's turn
	u.uFlowDir.value.set(0, 0, -1);
	material.name = 'Bio_Wall';
	const R = RIDE_WALL.lumenR;
	const eye = new THREE.Vector3(0, 1e3, 0);
	const lane = (options.lane || 8) / 2;
	const near = buildRing({ R, x0: -8, x1: 36, s0: -lane, s1: lane, step: 0.25, eye });
	const far = buildRing({ R, x0: -20, x1: 50, s0: -30, s1: 30, step: 2, eye, cutouts: [{ x0: -8, x1: 36, s0: -lane, s1: lane }] });
	const sky = buildSky();
	const group = new THREE.Group();
	group.name = 'Ride_Wall';
	group.rotation.y = Math.PI / 2;
	group.position.y = SIZES.eyeAboveWall - (options.depth || RIDE_WALL.depth);
	group.userData.exaggeration = 'art-estimate';
	const meshes = [];
	for (const [name, geometry, order] of [
		['Ride_Wall_Near', near, 50],
		['Ride_Wall_Far', far, 60],
		['Ride_Sky', sky, 70],
	]) {
		if (!geometry.boundingSphere) geometry.computeBoundingSphere();
		const mesh = new THREE.Mesh(geometry, material);
		mesh.name = name;
		mesh.renderOrder = order;
		group.add(mesh);
		meshes.push(mesh);
	}
	meshes[2].frustumCulled = false;
	return {
		group,
		material,
		stats: {
			triangles: meshes.reduce((a, m) => a + m.geometry.index.count / 3, 0),
			draws: meshes.length,
			paveRepeatM: u.uPaveRepeat.value,
			grainRepeatM: u.uGrainRepeat.value,
			buildMs: Math.round(performance.now() - t0),
		},
	};
}
