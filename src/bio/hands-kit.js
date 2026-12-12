/**
 * @file The hands kit: what the drawn hands are and hold (T-011, D-056;
 * owner: cell-lookdev-artist; ART_BIBLE V.15). Loaded ONLY with `hands=1`:
 * import this file from the hands layer's lazy chunk (src/core/hands.js is
 * itself a dynamic `import()`), never from a module of the start bundle.
 *
 *   createGlove(side)        the drawn hand on a controller's grip space
 *   createWireHandle(o)      guide-wire torquer on a rail with a sheath
 *   createInflator(o)        balloon pump with a round pressure gauge
 *   createHabitToken(name)   a chip with one pictogram of v4-pictures.js
 *   createHandHeart(heart)   life-size copy of the in-body heart (its own
 *                            uniforms: the body's heart shows no pinch)
 *   seatIn(item, anchor)     put an item's `grip` anchor on a glove anchor
 *   handsKitMaterials()      the two shared materials and the one texture
 *   kitParts                 the builder helpers, for src/bio/hands-kit2.js
 *                            (T-012: wall block, hand white cell, droplets,
 *                            measure marks, time wheel, platelet chip)
 *
 * Everything is procedural and drawn by TWO stock materials on ONE texture:
 * the V4 icon atlas (`createV4IconAtlas`, 768 x 384) with the card colour
 * laid behind the pictograms and the colour swatches (24 px each, room for
 * 48, thirteen used) painted into its
 * three free cells. A part's colour is a swatch (every vertex of the part
 * has the same uv, so the base level is read and nothing bleeds). `rest`
 * (`fog: false`, the pod lip's program key: the gloves, never mixed away by
 * the world fade or the calm glass, like the controller models they
 * replace) and `world` (`fog: true`: tools and tokens, covered like the
 * world). No new shader, no per-frame canvas, no texture upload after boot.
 *
 * Frames (metres). Glove: `group` goes on the grip space at IDENTITY; inside
 * it `pose` holds the hand frame (the target ray's axes: -Z along the ray =
 * to the fingertips, +Y to the thumb side, +X = the back of the RIGHT hand
 * and the palm of the LEFT one). The left glove is a mirrored geometry, not
 * a negative scale, so anchors are proper frames and children are never
 * mirrored. Tools and tokens: -Z forward, +Y up, origin and `grip` anchor
 * as each factory says.
 *
 * Exaggerations: the guide wire is drawn 5 x thicker than a real 0.36 mm
 * wire (`enlarged`), tools are simplified models (`model`); the hooks are on
 * each group's `userData.exaggeration`. The gauge carries digits only; ONLY
 * its default dial (0-20 in fives, green zone 10-16: bio, D-058 (2)) may
 * reach a lesson step (`userData.dial.ruled`).
 */
import * as THREE from 'three';

import { HABIT_ICONS, RISK_ICONS, createV4IconAtlas } from './v4-pictures.js';
import { createHeartMaterial } from './heart-model.js';

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const clamp01 = (v) => (v > 0 ? (v < 1 ? v : 1) : 0);

/* ------------------------------------------------------------------ */
/* Colours, the one texture, the two materials                          */
/* ------------------------------------------------------------------ */

/** Kit colours (sRGB): V4 Lagoon (V4-DESIGN-SPEC 4.3) and three instrument
 *  rows of ART_BIBLE K.6. No red, yellow / orange or plum (tissue hues).
 *  `platelet` (T-012) is Platelet Grey of palette.js: ONLY the platelet chip
 *  of hands-kit2.js, a model of a cell fragment, never an instrument part. */
export const KIT_COLORS = Object.freeze({
	glove: '#ECE7DE',
	lagoon: '#5FCFE0',
	accent: '#0E6E7A',
	ink: '#1B2530',
	card: '#E4E0D8',
	raised: '#EFECE5',
	slate: '#6E8796',
	steel: '#9AA1A8',
	alloy: '#C6C9CB',
	mint: '#57C79B',
	mintDeep: '#1F7A5C',
	film: '#C4D0D6',
	platelet: '#BDB9B0',
});
const SWATCHES = Object.keys(KIT_COLORS);
/** Atlas cell (px) and the swatch block: the three free cells 29-31, in
 *  24 px swatches (12 x 4; a part reads its swatch's middle at the base
 *  level, so 24 px bleed no more than 48 did). */
const CELL = 96;
const SW = Object.freeze({ x: 5 * CELL, y: 3 * CELL, s: CELL / 4, cols: 12, w: 8 * CELL, h: 4 * CELL });

function swatchUV(name) {
	const i = SWATCHES.indexOf(name);
	return [(SW.x + SW.s * ((i % SW.cols) + 0.5)) / SW.w, 1 - (SW.y + SW.s * (Math.floor(i / SW.cols) + 0.5)) / SW.h];
}

let shared = null;

/**
 * The kit's texture and materials (made once): `{ texture, atlas, rest,
 * world }`. `rest`: fog off (rest frame); `world`: fog on.
 */
export function handsKitMaterials() {
	if (shared) return shared;
	const atlas = createV4IconAtlas(CELL);
	const ctx = atlas.canvas.getContext('2d');
	ctx.globalCompositeOperation = 'destination-over';
	ctx.fillStyle = KIT_COLORS.card;
	ctx.fillRect(0, 0, SW.w, SW.h);
	ctx.globalCompositeOperation = 'source-over';
	SWATCHES.forEach((name, i) => {
		ctx.fillStyle = KIT_COLORS[name];
		ctx.fillRect(SW.x + SW.s * (i % SW.cols), SW.y + SW.s * Math.floor(i / SW.cols), SW.s, SW.s);
	});
	const texture = new THREE.CanvasTexture(atlas.canvas);
	texture.name = 'Kit_Hands_Atlas';
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.anisotropy = 4;
	const rest = new THREE.MeshStandardMaterial({ name: 'Kit_HandsRest', map: texture, roughness: 0.82, metalness: 0, fog: false });
	const world = new THREE.MeshStandardMaterial({ name: 'Kit_HandsWorld', map: texture, roughness: 0.58, metalness: 0, fog: true });
	shared = { texture, atlas, rest, world };
	return shared;
}

/* ------------------------------------------------------------------ */
/* A small mesh builder                                                 */
/* ------------------------------------------------------------------ */

function createBuilder() {
	const P = [];
	const N = [];
	const U = [];
	const I = [];
	const out = [0, 0, 0];
	let uv = swatchUV('glove');
	let v0 = 0;
	let i0 = 0;
	const bd = {
		P,
		N,
		U,
		I,
		count: () => P.length / 3,
		/** The next vertices are painted in this swatch (or a [u, v]). */
		paint(c) {
			uv = typeof c === 'string' ? swatchUV(c) : c;
			return bd;
		},
		vert(x, y, z, u, v) {
			P.push(x, y, z);
			N.push(0, 0, 0);
			U.push(u === undefined ? uv[0] : u, v === undefined ? uv[1] : v);
			return P.length / 3 - 1;
		},
		/** (nu x nv) quads; f(u, v, out, i, j) writes a point. */
		grid(nu, nv, closed, f) {
			const base = P.length / 3;
			const cu = closed ? nu : nu + 1;
			for (let j = 0; j <= nv; j++)
				for (let i = 0; i < cu; i++) {
					f(i / nu, j / nv, out, i, j);
					bd.vert(out[0], out[1], out[2]);
				}
			for (let j = 0; j < nv; j++)
				for (let i = 0; i < nu; i++) {
					const a = base + j * cu + i;
					const b = base + j * cu + ((i + 1) % cu);
					I.push(a, a + cu, b, b, a + cu, b + cu);
				}
			return bd;
		},
		/** Close the open part: smooth normals, turned away from `c` (the
		 *  part's own centroid by default). */
		smooth(c) {
			const n = P.length / 3;
			for (let t = i0; t < I.length; t += 3) {
				const a = I[t] * 3;
				const b = I[t + 1] * 3;
				const d = I[t + 2] * 3;
				const ux = P[b] - P[a];
				const uy = P[b + 1] - P[a + 1];
				const uz = P[b + 2] - P[a + 2];
				const vx = P[d] - P[a];
				const vy = P[d + 1] - P[a + 1];
				const vz = P[d + 2] - P[a + 2];
				const nx = uy * vz - uz * vy;
				const ny = uz * vx - ux * vz;
				const nz = ux * vy - uy * vx;
				for (const k of [a, b, d]) {
					N[k] += nx;
					N[k + 1] += ny;
					N[k + 2] += nz;
				}
			}
			let cx = 0;
			let cy = 0;
			let cz = 0;
			if (c) [cx, cy, cz] = c;
			else {
				for (let i = v0; i < n; i++) {
					cx += P[i * 3];
					cy += P[i * 3 + 1];
					cz += P[i * 3 + 2];
				}
				cx /= n - v0;
				cy /= n - v0;
				cz /= n - v0;
			}
			let s = 0;
			for (let i = v0 * 3; i < n * 3; i += 3) {
				const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1;
				N[i] /= l;
				N[i + 1] /= l;
				N[i + 2] /= l;
				s += N[i] * (P[i] - cx) + N[i + 1] * (P[i + 1] - cy) + N[i + 2] * (P[i + 2] - cz);
			}
			if (s < 0) {
				for (let i = v0 * 3; i < n * 3; i++) N[i] = -N[i];
				for (let t = i0; t < I.length; t += 3) {
					const k = I[t + 1];
					I[t + 1] = I[t + 2];
					I[t + 2] = k;
				}
			}
			v0 = n;
			i0 = I.length;
			return bd;
		},
		/** A flat convex polygon facing (nx, ny, nz); `uvs` optional. */
		flat(pts, nx, ny, nz, uvs) {
			const base = P.length / 3;
			pts.forEach((p, k) => {
				bd.vert(p[0], p[1], p[2], uvs && uvs[k][0], uvs && uvs[k][1]);
				N.splice(N.length - 3, 3, nx, ny, nz);
			});
			const [a, b, c] = pts;
			const fx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]);
			const fy = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
			const fz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
			const flip = fx * nx + fy * ny + fz * nz < 0;
			for (let k = 1; k < pts.length - 1; k++) I.push(base, base + (flip ? k + 1 : k), base + (flip ? k : k + 1));
			v0 = P.length / 3;
			i0 = I.length;
			return bd;
		},
		/** Turn and move every vertex from `from` on (a Matrix4 without scale). */
		move(from, m) {
			const e = m.elements;
			for (let i = from * 3; i < P.length; i += 3) {
				const x = P[i];
				const y = P[i + 1];
				const z = P[i + 2];
				P[i] = e[0] * x + e[4] * y + e[8] * z + e[12];
				P[i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
				P[i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
				const a = N[i];
				const b = N[i + 1];
				const c = N[i + 2];
				N[i] = e[0] * a + e[4] * b + e[8] * c;
				N[i + 1] = e[1] * a + e[5] * b + e[9] * c;
				N[i + 2] = e[2] * a + e[6] * b + e[10] * c;
			}
			return bd;
		},
		geometry(name) {
			const g = new THREE.BufferGeometry();
			g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
			g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
			g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
			g.setIndex(I);
			g.computeBoundingSphere();
			g.name = name;
			return g;
		},
	};
	return bd;
}

/** Radius factor of a rounded-square ("squircle") cross-section. */
const squircle = (a) => Math.pow(Math.pow(Math.abs(Math.cos(a)), 4) + Math.pow(Math.abs(Math.sin(a)), 4), -0.25);

/**
 * A surface of revolution round the axis through `o` ('x' | 'y' | 'z'):
 * rows [t, r] or [t, ra, rb] (ellipse: 'z' ra along X, rb along Y; 'y' ra
 * along Z, rb along X; 'x' ra along Y, rb along Z). `shape(a, j)` scales the
 * radius at angle a. The part stays open: close it with `smooth()`.
 */
function lathe(bd, o, axis, rows, sides, shape) {
	return bd.grid(sides, rows.length - 1, true, (u, _v, out, _i, j) => {
		const row = rows[j];
		const a = u * TAU;
		const k = shape ? shape(a, j) : 1;
		const ca = Math.cos(a) * row[1] * k;
		const sa = Math.sin(a) * (row[2] === undefined ? row[1] : row[2]) * k;
		const p = axis === 'z' ? [ca, sa, row[0]] : axis === 'y' ? [sa, row[0], ca] : [row[0], ca, sa];
		out[0] = o[0] + p[0];
		out[1] = o[1] + p[1];
		out[2] = o[2] + p[2];
	});
}

/** A tube along [x, y, z] points lying in a plane x = const: radius r (a
 *  number or f(t)), `flat` squashes it across the path's plane normal. */
function tubeYZ(bd, pts, r, sides, flat = 1) {
	const n = pts.length - 1;
	return bd.grid(sides, n, true, (u, _v, out, _i, j) => {
		const p = pts[j];
		const q0 = pts[Math.max(0, j - 1)];
		const q1 = pts[Math.min(n, j + 1)];
		const ty = q1[1] - q0[1];
		const tz = q1[2] - q0[2];
		const l = Math.hypot(ty, tz) || 1;
		const a = u * TAU;
		const rr = typeof r === 'function' ? r(j / n) : r;
		out[0] = p[0] + Math.cos(a) * rr;
		out[1] = p[1] + (Math.sin(a) * rr * flat * tz) / l;
		out[2] = p[2] - (Math.sin(a) * rr * flat * ty) / l;
	});
}

/** Put `item` (anything of this kit with `group` and `grip`) under a parent
 *  so that its `grip` anchor coincides with the parent's frame: a tool in a
 *  glove's `hold`, a token in its `pinch`, the heart on its `palm`. */
export function seatIn(item, parent) {
	const g = item.group;
	parent.add(g);
	g.quaternion.copy(item.grip.quaternion).invert();
	g.position.copy(item.grip.position).multiply(g.scale).applyQuaternion(g.quaternion).negate();
	return item;
}

function anchor(name, parent, x = 0, y = 0, z = 0) {
	const a = new THREE.Object3D();
	a.name = name;
	a.position.set(x, y, z);
	parent.add(a);
	return a;
}

function part(name, geometry, material, parent) {
	const m = new THREE.Mesh(geometry, material);
	m.name = name;
	parent.add(m);
	return m;
}

const tris = (g) => g.index.count / 3;

/* ------------------------------------------------------------------ */
/* 1. The glove                                                         */
/* ------------------------------------------------------------------ */

/**
 * Where the hand frame sits in the grip space (Touch Plus; the grip-to-ray
 * values IWER ships, read from a Quest 3: the ray's axes are the grip's
 * turned by Ry(-7 deg) Rx(45 deg) on the right hand, mirrored on the left).
 * `palmAt`: the palm's centre from the grip origin, in the ray's axes, for
 * the RIGHT hand (x mirrors): the pointing index finger then lies on the
 * ray, its tip 45 mm in front of the ray origin (where the hands layer's
 * stand-in had it). Device check (proposed): the drawn hand against the
 * felt hand.
 */
export const GLOVE_POSE = Object.freeze({ pitchDeg: -45, yawDeg: 7, palmAt: Object.freeze([-0.0005, -0.0165, 0.018]) });

const FINGER_SIDES = 8;
/** Half length of the bend at the knuckle and at a finger joint (m). */
const H0 = 0.009;
const HJ = 0.0065;
/** Pose steps: a setter that does not change the step changes nothing. */
const POSE_STEPS = 48;

/**
 * Digits of the RIGHT hand in the hand frame: knuckle `at`, radius, length,
 * joints (shares of the length), splay (degrees towards the thumb), bend
 * (degrees at the knuckle and the two joints) at rest, with the grip closed
 * and with the pinch closed. The thumb turns as a whole: `dir` = where it
 * points and where its pad faces, at rest / grip (it lies forward, as on a
 * controller's top) / pinch (pressed down on the index).
 */
const DIGITS = [
	{ at: [0.0005, 0.0275, -0.043], r: 0.0096, len: 0.07, j: [0.45, 0.73], splay: 4, rest: [3, 6, 4], grip: [1, 3, 2], pinch: [35, 55, 30], tip: true },
	{ at: [0.0015, 0.0065, -0.047], r: 0.0099, len: 0.077, j: [0.45, 0.73], splay: 0, rest: [10, 14, 9], grip: [74, 96, 56] },
	{ at: [0.0005, -0.0135, -0.044], r: 0.0093, len: 0.071, j: [0.45, 0.73], splay: -4, rest: [14, 18, 11], grip: [76, 98, 56] },
	{ at: [-0.001, -0.032, -0.037], r: 0.0083, len: 0.056, j: [0.45, 0.73], splay: -9, rest: [18, 22, 13], grip: [78, 98, 54] },
	// the thumb's pinch row is SOLVED (its ball 3 mm over the bent index's
	// first bone: a key pinch, the pose of a finger on a trigger)
	{
		at: [-0.008, 0.03, 0],
		r: 0.0108,
		len: 0.078,
		j: [0.42, 0.72],
		rest: [0, 8, 8],
		grip: [4, 20, 20],
		pinch: [6.4, 25.5, 22.3],
		dir: [
			[-0.2, 0.62, -0.76, -0.75, -0.62, -0.2],
			[-0.12, 0.5, -0.86, -0.35, -0.82, -0.45],
			[-0.006, 0.648, -0.761, -0.217, -0.744, -0.632],
		],
	},
];

const _b = new Float32Array(6);
const _ang = [0, 0, 0];
const _m4 = new THREE.Matrix4();
const _x = new THREE.Vector3();
const _y = new THREE.Vector3();
const _z = new THREE.Vector3();

/** Geometry and pose function of one glove (sx +1 right, -1 left). */
function createGloveRig(sx) {
	const bd = createBuilder();
	const f = (t, e) => Math.sign(t) * Math.pow(Math.abs(t), e);
	// palm: a rounded slab, narrower at the wrist, rounder on the back
	bd.paint('glove').grid(14, 8, true, (u, v, out) => {
		const a = u * TAU;
		const phi = (v - 0.5) * Math.PI;
		const k = Math.pow(Math.cos(phi), 0.72);
		const z = 0.0465 * f(Math.sin(phi), 0.8);
		const x = f(Math.cos(a), 0.8);
		out[0] = 0.0152 * k * x * (x > 0 ? 1.12 : 0.9);
		out[1] = 0.0405 * k * f(Math.sin(a), 0.72) * (1 - 0.15 * Math.max(0, z / 0.0465)) - 0.002;
		out[2] = z;
	});
	bd.smooth();
	// the ball of the thumb
	bd.grid(8, 5, true, (u, v, out) => {
		const a = u * TAU;
		const phi = (v - 0.5) * Math.PI;
		out[0] = -0.007 + 0.0148 * Math.cos(phi) * Math.cos(a);
		out[1] = 0.022 + 0.0182 * Math.cos(phi) * Math.sin(a);
		out[2] = 0.009 + 0.027 * Math.sin(phi);
	});
	bd.smooth();
	// cuff: sleeve, Lagoon band, a thin Accent Deep line, a closed round end
	const cuff = [0, 0, 0];
	lathe(bd, cuff, 'z', [[0.03, 0.0125, 0.03], [0.044, 0.016, 0.034], [0.052, 0.0185, 0.0365]], 12);
	bd.smooth();
	lathe(bd.paint('lagoon'), cuff, 'z', [[0.052, 0.019, 0.0372], [0.066, 0.0205, 0.0388]], 12);
	bd.smooth();
	lathe(bd.paint('accent'), cuff, 'z', [[0.066, 0.0211, 0.0395], [0.0685, 0.0211, 0.0395]], 12);
	bd.smooth([0, 0, 0.067]);
	lathe(bd.paint('glove'), cuff, 'z', [[0.0685, 0.0205, 0.0388], [0.074, 0.0185, 0.0362], [0.079, 0.0125, 0.0275], [0.0815, 0, 0]], 12);
	bd.smooth([0, 0, 0.04]);
	const nStatic = bd.count();

	// digits: rings of vertices that the pose function places
	const ringS = [];
	const ringBase = [];
	const skin = [];
	const digitRings = [];
	const capRing = [];
	const iDigits = bd.I.length;
	DIGITS.forEach((d) => {
		const L = d.len;
		const rt = d.r * 0.9;
		const s1 = d.j[0] * L;
		const s2 = d.j[1] * L;
		const rows = [-H0, 0, H0, s1 - HJ, s1, s1 + HJ, s2 - HJ, s2, s2 + HJ, L - rt].map((s) => [s, d.r + ((rt - d.r) * Math.max(0, s)) / (L - rt), 0]);
		for (const lat of [40, 70]) rows.push([L - rt + rt * Math.sin(lat * DEG), rt * Math.cos(lat * DEG), Math.sin(lat * DEG)]);
		rows.push([L, 0, 1]);
		bd.paint('glove');
		const first = ringS.length;
		rows.forEach((row, k) => {
			// the index's Lagoon tip starts at its last joint (a doubled ring)
			const seam = d.tip && k === 8;
			for (let c = 0; c < (seam ? 2 : 1); c++) {
				if (c) bd.paint('lagoon');
				const base = bd.count();
				const nr = Math.sqrt(1 - row[2] * row[2]);
				const n = row[1] > 0 ? FINGER_SIDES : 1;
				for (let i = 0; i < n; i++) {
					const a = (i / FINGER_SIDES) * TAU;
					skin.push(ringS.length, Math.cos(a) * row[1], Math.sin(a) * row[1], Math.cos(a) * nr, Math.sin(a) * nr, row[2]);
					bd.vert(0, 0, 0);
				}
				if (k && !c) {
					const prev = ringBase[ringBase.length - 1];
					for (let i = 0; i < FINGER_SIDES; i++) {
						const i1 = (i + 1) % FINGER_SIDES;
						if (n === 1) bd.I.push(prev + i, base, prev + i1);
						else bd.I.push(prev + i, base + i, prev + i1, prev + i1, base + i, base + i1);
					}
				}
				ringS.push(row[0]);
				ringBase.push(base);
			}
		});
		digitRings.push([first, ringS.length]);
		capRing.push(first + 9 + (d.tip ? 1 : 0));
	});
	const count = bd.count();
	const position = new Float32Array(bd.P);
	const normal = new Float32Array(bd.N);
	const index = Uint16Array.from(bd.I);
	const S = Float32Array.from(skin);
	const nRings = ringS.length;
	const rc = new Float32Array(nRings * 4); // per ring: centre x, centre z, cos, sin
	const rb = new Float32Array(nRings * 12); // per ring: its digit's origin and base (hand frame)
	const tipOut = { p: new THREE.Vector3(), d: new THREE.Vector3(), y: new THREE.Vector3() };

	/** Place every digit for grip g and pinch p (0..1). No allocation. */
	function pose(g, p) {
		for (let di = 0; di < DIGITS.length; di++) {
			const d = DIGITS[di];
			for (let k = 0; k < 3; k++) {
				let a = d.rest[k] + (d.grip[k] - d.rest[k]) * g;
				if (d.pinch) a += (d.pinch[k] - a) * p;
				_ang[k] = a * DEG;
			}
			// base of the digit: columns = where its own X, Y, Z point
			if (d.dir) {
				for (let k = 0; k < 6; k++) {
					const v = d.dir[0][k] + (d.dir[1][k] - d.dir[0][k]) * g;
					_b[k] = v + (d.dir[2][k] - v) * p;
				}
				_z.set(-_b[0], -_b[1], -_b[2]).normalize();
				_x.set(-_b[3], -_b[4], -_b[5]);
				_x.addScaledVector(_z, -_x.dot(_z)).normalize();
				_y.crossVectors(_z, _x);
			} else {
				const c = Math.cos(d.splay * DEG);
				const s = Math.sin(d.splay * DEG);
				_x.set(1, 0, 0);
				_y.set(0, c, s);
				_z.set(0, -s, c);
			}
			const s1 = d.j[0] * d.len;
			const s2 = d.j[1] * d.len;
			let A0 = 0;
			let cx = 0;
			let cz = H0;
			let sPrev = -H0;
			let cosP = 1;
			let sinP = 0;
			for (let r = digitRings[di][0]; r < digitRings[di][1]; r++) {
				const s = ringS[r];
				const A = _ang[0] * clamp01((s + H0) / (2 * H0)) + _ang[1] * clamp01((s - s1 + HJ) / (2 * HJ)) + _ang[2] * clamp01((s - s2 + HJ) / (2 * HJ));
				const cosA = Math.cos(A);
				const sinA = Math.sin(A);
				const ds = s - sPrev;
				if (ds > 0) {
					const dA = A - A0;
					if (Math.abs(dA) < 1e-5) {
						cx -= sinA * ds;
						cz -= cosA * ds;
					} else {
						cx += ((cosA - cosP) * ds) / dA;
						cz -= ((sinA - sinP) * ds) / dA;
					}
				}
				A0 = A;
				sPrev = s;
				cosP = cosA;
				sinP = sinA;
				rc[r * 4] = cx;
				rc[r * 4 + 1] = cz;
				rc[r * 4 + 2] = cosA;
				rc[r * 4 + 3] = sinA;
				const o = r * 12;
				rb[o] = d.at[0];
				rb[o + 1] = d.at[1];
				rb[o + 2] = d.at[2];
				rb[o + 3] = _x.x;
				rb[o + 4] = _x.y;
				rb[o + 5] = _x.z;
				rb[o + 6] = _y.x;
				rb[o + 7] = _y.y;
				rb[o + 8] = _y.z;
				rb[o + 9] = _z.x;
				rb[o + 10] = _z.y;
				rb[o + 11] = _z.z;
			}
		}
		for (let v = nStatic, k = 0; v < count; v++, k += 6) {
			const r = S[k];
			const cosA = rc[r * 4 + 2];
			const sinA = rc[r * 4 + 3];
			const lx = rc[r * 4] + S[k + 1] * cosA;
			const ly = S[k + 2];
			const lz = rc[r * 4 + 1] - S[k + 1] * sinA;
			const nx = S[k + 3] * cosA - S[k + 5] * sinA;
			const ny = S[k + 4];
			const nz = -S[k + 3] * sinA - S[k + 5] * cosA;
			const o = r * 12;
			position[v * 3] = sx * (rb[o] + rb[o + 3] * lx + rb[o + 6] * ly + rb[o + 9] * lz);
			position[v * 3 + 1] = rb[o + 1] + rb[o + 4] * lx + rb[o + 7] * ly + rb[o + 10] * lz;
			position[v * 3 + 2] = rb[o + 2] + rb[o + 5] * lx + rb[o + 8] * ly + rb[o + 11] * lz;
			normal[v * 3] = sx * (rb[o + 3] * nx + rb[o + 6] * ny + rb[o + 9] * nz);
			normal[v * 3 + 1] = rb[o + 4] * nx + rb[o + 7] * ny + rb[o + 10] * nz;
			normal[v * 3 + 2] = rb[o + 5] * nx + rb[o + 8] * ny + rb[o + 11] * nz;
		}
		// the index fingertip: the last vertex of digit 0 (its pole)
		// (its normal is the finger's direction there)
		const t = ringBase[digitRings[0][1] - 1] * 3;
		const o = (digitRings[0][1] - 1) * 12;
		tipOut.p.set(position[t], position[t + 1], position[t + 2]);
		tipOut.d.set(normal[t], normal[t + 1], normal[t + 2]);
		tipOut.y.set(sx * rb[o + 6], rb[o + 7], rb[o + 8]);
	}
	/** Centre of a digit's fingertip ball in the hand frame (after a pose). */
	function ball(di, out) {
		const r = capRing[di];
		const o = r * 12;
		const lx = rc[r * 4];
		const lz = rc[r * 4 + 1];
		return out.set(sx * (rb[o] + rb[o + 3] * lx + rb[o + 9] * lz), rb[o + 1] + rb[o + 4] * lx + rb[o + 10] * lz, rb[o + 2] + rb[o + 5] * lx + rb[o + 11] * lz);
	}

	// mirror the still part, place the digits at rest, turn every triangle
	// to face along its vertex normals (and so the mirrored ones too)
	for (let v = 0; v < nStatic; v++) {
		position[v * 3] *= sx;
		normal[v * 3] *= sx;
	}
	pose(0, 0);
	for (let t = sx > 0 ? iDigits : 0; t < index.length; t += 3) {
		const [a, b, c] = [index[t] * 3, index[t + 1] * 3, index[t + 2] * 3];
		const ux = position[b] - position[a];
		const uy = position[b + 1] - position[a + 1];
		const uz = position[b + 2] - position[a + 2];
		const vx = position[c] - position[a];
		const vy = position[c + 1] - position[a + 1];
		const vz = position[c + 2] - position[a + 2];
		const d = (uy * vz - uz * vy) * (normal[a] + normal[b] + normal[c]) + (uz * vx - ux * vz) * (normal[a + 1] + normal[b + 1] + normal[c + 1]) + (ux * vy - uy * vx) * (normal[a + 2] + normal[b + 2] + normal[c + 2]);
		if (d < 0) {
			index[t + 1] = c / 3;
			index[t + 2] = b / 3;
		}
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
	geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
	geometry.setAttribute('uv', new THREE.Float32BufferAttribute(bd.U, 2));
	geometry.setIndex(new THREE.BufferAttribute(index, 1));
	// fixed bounds: every pose stays inside (no recompute per pose)
	geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -0.02), 0.13);
	geometry.name = `Hand_Glove_Geometry_${sx > 0 ? 'Right' : 'Left'}`;
	return { geometry, pose, ball, tipOut, nStatic, count };
}

/**
 * The drawn hand of one controller.
 * @param {'left' | 'right'} side
 * @param {{ material?: THREE.Material }} [o]
 * @returns {{ group, pose, mesh, palm, tip, anchors, setGrip, setPinch, setPose, stats }}
 *   group    `Hand_Left` / `Hand_Right`: add it to the controller's GRIP
 *            space at identity (position 0, rotation 0, scale 1)
 *   palm     Object3D `palm`: the cupped palm's centre; +Z out of the palm,
 *            +Y to the fingertips (+X to the thumb on the right hand, to
 *            the little finger on the left)
 *   tip      Object3D `tip`: the END of the index finger, -Z along it (the
 *            poke direction), +Y to the thumb side; follows the pose;
 *            `userData.radius` = the fingertip's radius
 *   anchors  { palm, tip, hold, pinch }: `hold` = the middle of the closed
 *            fist, the hand frame's axes (a tool's handle stands along its
 *            Y, its front looks along the ray); `pinch` = where the thumb's pad
 *            comes down on the index at pinch 1 (+Z up to the thumb side,
 *            +Y forward: a chip held there lies face up for the student)
 *   setGrip(0..1)   curls the middle, ring and little finger round the
 *            handle (the index stays forward: 1 = a pointing hand)
 *   setPinch(0..1)  brings the index and the thumb together: the index
 *            bends as on a trigger, the thumb's pad comes down on it
 *   setPose(grip, pinch)  both at once (one pass)
 */
export function createGlove(side, o = {}) {
	const left = side === 'left';
	const sx = left ? -1 : 1;
	const rig = createGloveRig(sx);
	const group = new THREE.Group();
	group.name = `Hand_${left ? 'Left' : 'Right'}`;
	group.userData.exaggeration = ['model'];
	const pose = new THREE.Group();
	pose.name = `${group.name}_Pose`;
	pose.rotation.set(GLOVE_POSE.pitchDeg * DEG, sx * GLOVE_POSE.yawDeg * DEG, 0, 'XYZ');
	pose.position.set(sx * GLOVE_POSE.palmAt[0], GLOVE_POSE.palmAt[1], GLOVE_POSE.palmAt[2]).applyEuler(pose.rotation);
	group.add(pose);
	const mesh = part(`${group.name}_Glove`, rig.geometry, o.material || handsKitMaterials().rest, pose);
	const palm = anchor('palm', pose, sx * -0.026, -0.004, -0.024);
	palm.quaternion.setFromRotationMatrix(_m4.makeBasis(_x.set(0, sx, 0), _y.set(0, 0, -1), _z.set(-sx, 0, 0)));
	const tip = anchor('tip', pose);
	tip.userData.radius = DIGITS[0].r * 0.9;
	const hold = anchor('hold', pose, sx * -0.029, -0.006, -0.032);
	// where the thumb's pad comes down on the index at pinch 1; a chip held
	// there lies face up, its top away from the student, 20 degrees raised
	rig.pose(0, 1);
	rig.ball(4, _x);
	const pinch = anchor('pinch', pose, _x.x, _x.y - 0.9 * DIGITS[4].r - 0.0015, _x.z);
	_z.set(0, Math.cos(20 * DEG), Math.sin(20 * DEG));
	_y.set(-0.57 * sx, 0, -0.82).addScaledVector(_z, 0.82 * _z.z).normalize();
	pinch.quaternion.setFromRotationMatrix(_m4.makeBasis(_x.crossVectors(_y, _z), _y, _z));
	const P = rig.geometry.attributes.position;
	const Nm = rig.geometry.attributes.normal;
	let grip = -1;
	let pin = -1;
	function apply(g, p) {
		const gq = Math.round(clamp01(g) * POSE_STEPS);
		const pq = Math.round(clamp01(p) * POSE_STEPS);
		if (gq === grip && pq === pin) return;
		grip = gq;
		pin = pq;
		rig.pose(gq / POSE_STEPS, pq / POSE_STEPS);
		// only the digits' part of the two buffers is uploaded
		if (!P.updateRanges.length) P.addUpdateRange(rig.nStatic * 3, (rig.count - rig.nStatic) * 3);
		if (!Nm.updateRanges.length) Nm.addUpdateRange(rig.nStatic * 3, (rig.count - rig.nStatic) * 3);
		P.needsUpdate = true;
		Nm.needsUpdate = true;
		const t = rig.tipOut;
		tip.position.copy(t.p);
		_z.copy(t.d).negate();
		_x.crossVectors(t.y, _z);
		tip.quaternion.setFromRotationMatrix(_m4.makeBasis(_x, t.y, _z));
	}
	apply(0, 0);
	return {
		group,
		pose,
		mesh,
		side: left ? 'left' : 'right',
		palm,
		tip,
		anchors: { palm, tip, hold, pinch },
		setGrip(v) {
			apply(v, pin / POSE_STEPS);
		},
		setPinch(v) {
			apply(grip / POSE_STEPS, v);
		},
		setPose: apply,
		stats: () => ({ triangles: tris(rig.geometry), vertices: rig.count, posedVertices: rig.count - rig.nStatic, bytesPerPose: (rig.count - rig.nStatic) * 24, draws: 1 }),
	};
}

/* ------------------------------------------------------------------ */
/* 2. The guide-wire handle                                             */
/* ------------------------------------------------------------------ */

/** Sizes of the wire handle (m; tool frame: the rail runs along -Z, +Y up,
 *  origin on the table under the rail's near end). */
export const WIRE_HANDLE = Object.freeze({
	travel: 0.1,
	axisY: 0.032,
	/** the pin vise: its ends from the carriage's origin, its largest radius */
	torquer: Object.freeze({ back: 0.053, front: 0.058, radius: 0.0122 }),
	wireRadius: 0.0009,
	/** a real coronary guide wire is 0.36 mm across: drawn 5 x */
	wireEnlarged: 5,
});

/**
 * The guide-wire grip on its rail: a pin vise (torque device), blunt at
 * both ends, with the wire running through it.
 * @param {{ travel?: number, material?: THREE.Material }} [o] travel = the
 *   torquer's stroke on the rail (m)
 * @returns {{ group, grip, anchors, carriage, torquer, wire, travel, setAdvance, setSlide, setTwist, stats }}
 *   group       `Tool_WireHandle`
 *   grip        Object3D `grip` in the torquer's middle on the wire's axis
 *               (-Z along the rail to the sheath, +Y up); it slides with
 *               the torquer and does not turn with it
 *   setAdvance(0..1)  the wire slides into the sheath by 0..travel and the
 *               torquer rides with it
 *   setSlide(0..1 | null)  only for short repeated strokes: the torquer's
 *               own place on the rail while the wire keeps its advance;
 *               null = it rides with the wire again
 *   setTwist(rad)  the torquer turned about the wire (the wrist's roll
 *               that steers the tip); the fluted barrel shows it
 */
export function createWireHandle(o = {}) {
	const W = WIRE_HANDLE;
	const T = o.travel > 0 ? o.travel : W.travel;
	const mat = o.material || handsKitMaterials().world;
	const y = W.axisY;
	const z0 = -(W.torquer.back + 0.006); // the torquer's middle at advance 0
	const zHub = z0 - T - W.torquer.front - 0.006; // the sheath hub's mouth
	const zEnd = zHub - 0.07;
	const group = new THREE.Group();
	group.name = 'Tool_WireHandle';
	group.userData.exaggeration = ['model', 'enlarged'];
	group.userData.enlarged = { wire: W.wireEnlarged };

	// rail, its two stops, the sheath hub, the sheath and the entry pad
	const bd = createBuilder();
	const rail = [0, 0.004, 0];
	lathe(bd.paint('slate'), rail, 'z', [[0.012, 0, 0], [0.012, 0.013, 0.004], [zEnd, 0.013, 0.004], [zEnd, 0, 0]], 12, squircle);
	bd.smooth();
	lathe(bd.paint('steel'), [0, 0, 0.006], 'y', [[0, 0, 0], [0, 0.007, 0.016], [0.012, 0.007, 0.016], [0.016, 0.005, 0.014], [0.016, 0, 0]], 12, squircle);
	bd.smooth([0, 0, 0.006]);
	lathe(bd, [0, 0, zHub - 0.02], 'y', [[0, 0, 0], [0, 0.008, 0.016], [y - 0.012, 0.007, 0.012], [y - 0.005, 0.006, 0.009]], 12, squircle);
	bd.smooth();
	const axis = [0, y, 0];
	lathe(bd.paint('accent'), axis, 'z', [[zHub + 0.0008, 0.0014], [zHub, 0.0098], [zHub - 0.006, 0.0104], [zHub - 0.007, 0.0088]], 12);
	bd.smooth([0, y, zHub - 0.01]);
	lathe(bd.paint('raised'), axis, 'z', [[zHub - 0.007, 0.0092], [zHub - 0.026, 0.0092], [zHub - 0.034, 0.0042], [zHub - 0.04, 0.0034]], 12);
	bd.smooth();
	const sheath = [];
	for (let k = 0; k <= 6; k++) {
		const t = k / 6;
		sheath.push([0, y - 0.026 * t * t, zHub - 0.04 - 0.046 * t]);
	}
	tubeYZ(bd.paint('film'), sheath, 0.0031, 6);
	bd.smooth();
	lathe(bd.paint('steel'), [0, 0, zHub - 0.088], 'y', [[0, 0], [0, 0.024], [0.004, 0.024], [0.009, 0.019], [0.011, 0.01], [0.0115, 0]], 14);
	bd.smooth([0, 0, zHub - 0.088]);
	part('Tool_WireHandle_Base', bd.geometry('Tool_WireHandle_Base_Geometry'), mat, group);

	// the torquer: a PIN VISE (bio build review 10: never a syringe with a
	// needle): opaque, ridged, the same blunt chuck at both ends (a six-sided
	// nut and a short flat-faced jaw), the wire running through it; the
	// Lagoon band in the middle is where the fingers hold. Eight lengthwise
	// grip ridges with flat tops (four vertices to a ridge: with two, the
	// averaged normals shade it as a smooth barrel), so a twist shows
	const tq = createBuilder();
	const R = W.torquer.radius;
	const RIDGE_SIDES = 32;
	const ridge = (a) => 1 + (Math.round((a / TAU) * RIDGE_SIDES) % 4 < 2 ? 0.065 : -0.065);
	const zm = (W.torquer.back - W.torquer.front) / 2;
	for (const e of [1, -1]) {
		const end = e > 0 ? W.torquer.back : -W.torquer.front;
		lathe(tq.paint('steel'), [0, 0, 0], 'z', [[end, 0.0013], [end, 0.0042], [end - e * 0.0006, 0.0048], [end - e * 0.008, 0.0048]], 8);
		tq.smooth([0, 0, end - e * 0.004]);
		lathe(tq, [0, 0, 0], 'z', [[end - e * 0.008, R * 0.8], [end - e * 0.0095, R * 1.02], [end - e * 0.0205, R * 1.02], [end - e * 0.022, R * 0.8]], 6);
		tq.smooth([0, 0, end - e * 0.015]);
		lathe(tq.paint('accent'), [0, 0, 0], 'z', [[end - e * 0.022, R * 0.84], [end - e * 0.0235, R * 0.9], [zm + e * 0.0155, R * 0.9], [zm + e * 0.0145, R * 0.84]], RIDGE_SIDES, ridge);
		tq.smooth([0, 0, zm + e * 0.025]);
	}
	lathe(tq.paint('lagoon'), [0, 0, 0], 'z', [[zm + 0.0145, R * 0.86], [zm + 0.013, R * 0.93], [zm - 0.013, R * 0.93], [zm - 0.0145, R * 0.86]], RIDGE_SIDES, ridge);
	tq.smooth([0, 0, zm]);
	// it slides in a carriage whose saddle rides the rail and turns inside it
	const carriage = new THREE.Group();
	carriage.name = 'Tool_WireHandle_Carriage';
	group.add(carriage);
	const torquer = part('Tool_WireHandle_Torquer', tq.geometry('Tool_WireHandle_Torquer_Geometry'), mat, carriage);
	const sd = createBuilder();
	lathe(sd.paint('slate'), [0, -y + 0.008, 0.004], 'y', [[0, 0, 0], [0, 0.016, 0.017], [0.006, 0.016, 0.017], [y - 0.02, 0.012, 0.007]], 12, squircle);
	sd.smooth();
	const saddle = part('Tool_WireHandle_Saddle', sd.geometry('Tool_WireHandle_Saddle_Geometry'), mat, carriage);
	const grip = anchor('grip', carriage);

	// the wire: from its tail end to the hub. The mesh's origin stays 45 mm
	// behind the rail's near end at advance 0 (`wire.position.z`, as before);
	// the wire itself reaches `tail` further back, so that it comes out of the
	// pin vise's back jaw (30 mm or more) wherever the vise stands on its rail,
	// also slid fully back over a fully advanced wire: it runs THROUGH the
	// vise, it never ends in it. Its front ring (6 vertices) is rewritten when
	// the advance changes; nothing is scaled
	const WIRE_SIDES = 6;
	const tail = Math.max(0, T - 0.02);
	const wr = createBuilder();
	lathe(wr.paint('alloy'), [0, 0, 0], 'z', [[tail + 0.0012, 0], [tail, W.wireRadius], [-1, W.wireRadius]], WIRE_SIDES);
	wr.smooth([0, 0, -0.5]);
	const wire = part('Tool_WireHandle_Wire', wr.geometry('Tool_WireHandle_Wire_Geometry'), mat, group);
	wire.position.y = y;
	const wirePos = wire.geometry.attributes.position;
	const zTail = 0.045;
	let advance = 0;
	let slide = null;
	let frontZ = NaN;
	function update() {
		wire.position.z = zTail - advance * T;
		const f = zHub - 0.004 - wire.position.z;
		if (f !== frontZ) {
			frontZ = f;
			for (let i = 0; i < WIRE_SIDES; i++) wirePos.setZ(2 * WIRE_SIDES + i, f);
			wirePos.needsUpdate = true;
		}
		carriage.position.set(0, y, z0 - (slide === null ? advance : slide) * T);
	}
	update();
	return {
		group,
		grip,
		anchors: { grip },
		carriage,
		torquer,
		wire,
		travel: T,
		setAdvance(v) {
			advance = clamp01(v);
			update();
		},
		setSlide(v) {
			slide = v === null || v === undefined ? null : clamp01(v);
			update();
		},
		setTwist(rad) {
			torquer.rotation.z = rad;
		},
		stats: () => ({ triangles: tris(torquer.geometry) + tris(saddle.geometry) + tris(wire.geometry) + tris(group.children[0].geometry), draws: 4, lengthM: +(0.013 - zHub + 0.112).toFixed(3), travelM: T, wireBehindViseM: { riding: +(zTail + tail - z0 - W.torquer.back).toFixed(3), least: +(zTail + tail - T - z0 - W.torquer.back).toFixed(3) } }),
	};
}

/* ------------------------------------------------------------------ */
/* 3. The inflator                                                      */
/* ------------------------------------------------------------------ */

/** Gauge: the needle sweeps 240 degrees, 120 either side of straight up
 *  (the convention of src/core/gauge.js). Radii in metres on the dial. */
export const INFLATOR = Object.freeze({
	sweepDeg: 120,
	dial: 0.0338,
	/** D-058 (2): 10-16 atm on the 0-20 scale (the brief's first default was 0.55-0.8) */
	zone: Object.freeze([0.5, 0.8]),
	band: Object.freeze([0.0262, 0.0322]),
	/** Scale 0..max (atmospheres, D-058 (2): 0-20; PROV like its SCRIPT
	 *  rows): a digit label every `major`, a short tick every `minor`. */
	scale: Object.freeze({ max: 20, major: 5, minor: 1 }),
	leverDeg: Object.freeze([18, 3]),
});

/** Gauge angle in degrees, clockwise from straight up, of a pressure 0..1. */
export function inflatorAngle(p) {
	return (2 * clamp01(p) - 1) * INFLATOR.sweepDeg;
}

/** Digits 0-9 as pen strokes on a 4 x 6 grid (pairs "xy"; a space lifts
 *  the pen): drawn marks, never a font and never a word. */
const DIGIT_STROKES = ['103041453616050110', '152620', '05163645440040', '0516364544334241301001 3323', '30360242', '460603334241301001', '36160501103041423303', '064620', '13040516364544331302011030414233', '10304145361605041343'];
const ZONE_SEGMENTS = 24;

/** The dial is READ, and the room's key comes from the student's left: its
 *  marks and face are shaded with this normal (dial frame: turned 35 degrees
 *  from the face's own towards the upper left), so the face a student looks
 *  at is lit like the card it is, not left in the shade side's grey. */
const DIAL_N = Object.freeze([-0.45, 0.35, 0.82]);

/** A stroke from a to b on the dial plane z, half width w (round-ish ends). */
function stroke(bd, ax, ay, bx, by, w, z) {
	const dx = bx - ax;
	const dy = by - ay;
	const l = Math.hypot(dx, dy) || 1;
	const ex = (dx / l) * w * 0.6;
	const ey = (dy / l) * w * 0.6;
	const nx = (-dy / l) * w;
	const ny = (dx / l) * w;
	bd.flat(
		[
			[ax - ex + nx, ay - ey + ny, z],
			[bx + ex + nx, by + ey + ny, z],
			[bx + ex - nx, by + ey - ny, z],
			[ax - ex - nx, ay - ey - ny, z],
		],
		...DIAL_N,
	);
}

/**
 * The balloon pump with its gauge (digits and marks only, no word). The
 * options `max`, `major`, `minor`, `zone` exist for a FUTURE ruled dial;
 * today only the defaults ship (`group.userData.dial.ruled` is true).
 * @param {{ max?: number, major?: number, minor?: number, zone?: number[], material?: THREE.Material }} [o]
 * @returns {{ group, grip, anchors, needle, lever, setPressure, setZone, setSqueeze, stats }}
 *   group       `Tool_Inflator` (tool frame: the handle stands along +Y, the
 *               barrel points along -Z, the gauge faces back and up)
 *   grip        Object3D `grip` in the handle's middle (tool axes)
 *   setPressure(0..1)  turns the needle over the scale
 *   setZone(lo, hi)    the green arc, shares 0..1 of the scale (default
 *               0.5-0.8 = 10-16 of 20, the only ruled band); a few
 *               vertices rewritten, no texture
 *   setSqueeze(0..1)   the squeeze lever's travel (the trigger's value)
 */
export function createInflator(o = {}) {
	const G = INFLATOR;
	const mat = o.material || handsKitMaterials().world;
	const sc = { max: o.max > 0 ? o.max : G.scale.max, major: o.major > 0 ? o.major : G.scale.major, minor: o.minor > 0 ? o.minor : G.scale.minor };
	const group = new THREE.Group();
	group.name = 'Tool_Inflator';
	group.userData.exaggeration = ['model'];
	// ONLY the default dial is ruled (0-20, band 10-16: D-058 (2), bio build
	// review 13); any other scale or band is a parameter of this factory and
	// must not reach a lesson step: `userData.dial.ruled` says which it is
	const ruled = () => sc.max === G.scale.max && sc.major === G.scale.major && Math.abs(zone[0] - G.zone[0]) + Math.abs(zone[1] - G.zone[1]) < 1e-6;
	group.userData.dial = { max: sc.max, major: sc.major, ruled: false };
	const bd = createBuilder();
	// handle with its pommel
	const h0 = [0, 0, 0];
	lathe(bd.paint('accent'), h0, 'y', [[-0.062, 0, 0], [-0.061, 0.01, 0.008], [-0.055, 0.0168, 0.0132], [-0.048, 0.0178, 0.014]], 12);
	bd.smooth();
	lathe(bd.paint('glove'), h0, 'y', [[-0.048, 0.0172, 0.0136], [-0.02, 0.0156, 0.0126], [0.008, 0.0166, 0.0132], [0.032, 0.019, 0.0148]], 12);
	bd.smooth();
	// barrel, plunger knob, three marks, nozzle, hose
	const b0 = [0, 0.046, 0];
	lathe(bd.paint('accent'), b0, 'z', [[0.062, 0], [0.061, 0.0118], [0.053, 0.0136], [0.047, 0.0118], [0.046, 0.0052], [0.034, 0.0052]], 12);
	bd.smooth();
	lathe(bd.paint('card'), b0, 'z', [[0.037, 0], [0.037, 0.0128], [0.033, 0.0162], [-0.07, 0.0162], [-0.079, 0.0124], [-0.083, 0.0062]], 12);
	bd.smooth();
	for (const z of [-0.014, -0.034, -0.054]) {
		lathe(bd.paint('accent'), b0, 'z', [[z + 0.0011, 0.0167], [z - 0.0011, 0.0167]], 12);
		bd.smooth([0, 0.046, z]);
	}
	lathe(bd.paint('steel'), b0, 'z', [[-0.083, 0.0064], [-0.087, 0.0046], [-0.1, 0.0038], [-0.101, 0]], 8);
	bd.smooth();
	tubeYZ(bd.paint('slate'), [[0, 0.046, -0.098], [0, 0.044, -0.112], [0, 0.036, -0.124], [0, 0.022, -0.132], [0, 0.006, -0.135], [0, 0.004, -0.135]], (t) => (t > 0.95 ? 0 : 0.003), 6);
	bd.smooth();
	// the gauge's neck, then the gauge in its own frame (face +Z), tilted
	lathe(bd.paint('slate'), [0, 0, 0.024], 'y', [[0.056, 0.008], [0.082, 0.0065]], 8);
	bd.smooth();
	const gaugeFrom = bd.count();
	const R = G.dial;
	lathe(bd.paint('slate'), h0, 'z', [[-0.017, 0], [-0.017, 0.029], [-0.011, 0.0372], [0.0016, 0.0384], [0.004, 0.037], [0.0036, R]], 24);
	bd.smooth([0, 0, -0.006]);
	const disc = [];
	for (let k = 0; k < 24; k++) disc.push([Math.cos((k / 24) * TAU) * R, Math.sin((k / 24) * TAU) * R, 0.0014]);
	bd.paint('card').flat(disc, ...DIAL_N);
	// the green zone: a strip of ZONE_SEGMENTS quads, rewritten by setZone
	const zoneFrom = bd.count();
	bd.paint('mint');
	for (let k = 0; k <= ZONE_SEGMENTS; k++) {
		bd.vert(0, 0, 0);
		bd.vert(0, 0, 0);
		if (k) bd.I.push(zoneFrom + 2 * k - 2, zoneFrom + 2 * k, zoneFrom + 2 * k - 1, zoneFrom + 2 * k, zoneFrom + 2 * k + 1, zoneFrom + 2 * k - 1);
	}
	// ticks and digit labels (ink), a hair above the zone
	bd.paint('ink');
	const at = (v, r) => {
		const a = inflatorAngle(v / sc.max) * DEG;
		return [Math.sin(a) * r, Math.cos(a) * r];
	};
	const steps = Math.round(sc.max / sc.minor);
	for (let k = 0; k <= steps; k++) {
		const v = k * sc.minor;
		const big = Math.abs(v / sc.major - Math.round(v / sc.major)) < 1e-6;
		const [ax, ay] = at(v, big ? 0.0258 : 0.0284);
		const [bx, by] = at(v, 0.0318);
		stroke(bd, ax, ay, bx, by, big ? 0.0008 : 0.00056, 0.0019);
		if (!big) continue;
		const text = String(Math.round(v));
		const u = 0.0062 / 6;
		const [cx, cy] = at(v, 0.0178);
		const width = text.length * 5.4 - 1.4;
		[...text].forEach((ch, i) => {
			const x0 = cx + (i * 5.4 - width / 2) * u;
			const y0 = cy - 3 * u;
			for (const run of DIGIT_STROKES[Number(ch)].split(' '))
				for (let q = 2; q < run.length; q += 2) stroke(bd, x0 + Number(run[q - 2]) * u, y0 + Number(run[q - 1]) * u, x0 + Number(run[q]) * u, y0 + Number(run[q + 1]) * u, 0.00052, 0.0019);
		});
	}
	const tilt = new THREE.Matrix4().makeRotationX(-20 * DEG).setPosition(0, 0.112, 0.03);
	bd.move(gaugeFrom, tilt);
	const body = part('Tool_Inflator_Body', bd.geometry('Tool_Inflator_Body_Geometry'), mat, group);
	const P = body.geometry.attributes.position;
	const Nm = body.geometry.attributes.normal;

	// needle (ink) with its hub (Accent Deep), turning in the gauge's frame
	const dial = new THREE.Group();
	dial.name = 'Tool_Inflator_Dial';
	dial.applyMatrix4(tilt);
	group.add(dial);
	const nd = createBuilder();
	nd.paint('ink').flat([[-0.0015, -0.008, 0.003], [0.0015, -0.008, 0.003], [0.00045, 0.0292, 0.003], [-0.00045, 0.0292, 0.003]], ...DIAL_N);
	const hub = [];
	for (let k = 0; k < 10; k++) hub.push([Math.cos((k / 10) * TAU) * 0.0042, Math.sin((k / 10) * TAU) * 0.0042, 0.0036]);
	nd.paint('accent').flat(hub, ...DIAL_N);
	const needle = part('Tool_Inflator_Needle', nd.geometry('Tool_Inflator_Needle_Geometry'), mat, dial);

	// the squeeze lever (Lagoon), hinged in front of the handle's top
	const lv = createBuilder();
	const bar = [];
	for (let k = 0; k <= 6; k++) {
		const t = k / 6;
		bar.push([0, -0.082 * t, -0.012 * Math.sin(Math.PI * t) - 0.004 * t]);
	}
	tubeYZ(lv.paint('lagoon'), bar, (t) => (t === 0 || t === 1 ? 0 : 0.0062), 8, 0.6);
	lv.smooth();
	const lever = part('Tool_Inflator_Lever', lv.geometry('Tool_Inflator_Lever_Geometry'), mat, group);
	lever.position.set(0, 0.028, -0.021);

	const grip = anchor('grip', group, 0, -0.01, 0);
	const zone = [0, 0];
	const e = tilt.elements;
	const zn = new THREE.Vector3(...DIAL_N).transformDirection(tilt);
	function setZone(lo, hi) {
		zone[0] = clamp01(Math.min(lo, hi));
		zone[1] = clamp01(Math.max(lo, hi));
		for (let k = 0; k <= ZONE_SEGMENTS; k++) {
			const a = inflatorAngle(zone[0] + ((zone[1] - zone[0]) * k) / ZONE_SEGMENTS) * DEG;
			for (let s = 0; s < 2; s++) {
				const x = Math.sin(a) * G.band[s];
				const y = Math.cos(a) * G.band[s];
				const i = zoneFrom + 2 * k + s;
				P.setXYZ(i, e[0] * x + e[4] * y + e[8] * 0.0016 + e[12], e[1] * x + e[5] * y + e[9] * 0.0016 + e[13], e[2] * x + e[6] * y + e[10] * 0.0016 + e[14]);
				Nm.setXYZ(i, zn.x, zn.y, zn.z);
			}
		}
		P.needsUpdate = true;
		Nm.needsUpdate = true;
		group.userData.dial.ruled = ruled();
	}
	setZone(...(o.zone || G.zone));
	const api = {
		group,
		grip,
		anchors: { grip },
		needle,
		lever,
		scale: sc,
		zone,
		setPressure(v) {
			needle.rotation.z = -inflatorAngle(v) * DEG;
		},
		setZone,
		setSqueeze(v) {
			lever.rotation.x = (G.leverDeg[0] + (G.leverDeg[1] - G.leverDeg[0]) * clamp01(v)) * DEG;
		},
		stats: () => ({ triangles: tris(body.geometry) + tris(needle.geometry) + tris(lever.geometry), draws: 3, scale: sc, zone: zone.slice() }),
	};
	api.setPressure(0);
	api.setSqueeze(0);
	return api;
}

/* ------------------------------------------------------------------ */
/* 4. Habit and risk tokens                                             */
/* ------------------------------------------------------------------ */

/** The chip (m): a rounded square with a raised Accent Deep rim. */
export const TOKEN = Object.freeze({ size: 0.068, corner: 0.013, rim: 0.004, thick: 0.009, face: 0.0032 });
/** Every pictogram a token can carry (v4-pictures.js). */
export const TOKEN_ICONS = Object.freeze([...RISK_ICONS, ...HABIT_ICONS]);

let tokenBase = null;

/** Positions, normals and index every token copies; `faceUV` lists the
 *  vertices of the two faces with their place in the icon's cell (0..1). */
function tokenGeometryBase() {
	if (tokenBase) return tokenBase;
	const K = TOKEN;
	const h = K.size / 2;
	const bd = createBuilder();
	const outline = (inset, z) => {
		const pts = [];
		const rc = Math.max(0.002, K.corner - inset);
		for (let c = 0; c < 4; c++)
			for (let k = 0; k <= 4; k++) {
				const a = (c + k / 4) * (Math.PI / 2);
				const sx = c === 0 || c === 3 ? 1 : -1;
				const sy = c < 2 ? 1 : -1;
				pts.push([sx * (h - inset - rc) + Math.cos(a) * rc, sy * (h - inset - rc) + Math.sin(a) * rc, z]);
			}
		return pts;
	};
	// rim: from the front face's edge over the crest and the side to the back
	const zs = [K.face, K.thick / 2, K.thick / 2 - 0.0012, -(K.thick / 2 - 0.0012), -K.thick / 2, -K.face];
	const ins = [K.rim, K.rim * 0.45, 0.0002, 0.0002, K.rim * 0.45, K.rim];
	const rings = zs.map((z, k) => outline(ins[k], z));
	bd.paint('accent').grid(20, 5, true, (_u, _v, out, i, j) => {
		const p = rings[j][i];
		out[0] = p[0];
		out[1] = p[1];
		out[2] = p[2];
	});
	bd.smooth([0, 0, 0]);
	const faceUV = [];
	for (const s of [1, -1]) {
		const pts = outline(K.rim, s * K.face);
		const from = bd.count();
		bd.flat(pts, 0, 0, s);
		// the back shows the same pictogram unmirrored
		pts.forEach((p, k) => faceUV.push([from + k, 0.5 + (s * p[0]) / (2 * (h - K.rim)), 0.5 + p[1] / (2 * (h - K.rim))]));
	}
	const g = bd.geometry('Token_Geometry');
	tokenBase = { g, faceUV, uv: Float32Array.from(bd.U) };
	return tokenBase;
}

/**
 * A chip with one pictogram (RISK_ICONS or HABIT_ICONS of v4-pictures.js).
 * @param {string} name e.g. 'smoke', 'fruit'
 * @param {{ material?: THREE.Material }} [o]
 * @returns {{ group, mesh, grip, anchors, name, kind, stats }}
 *   group  `Token_<name>` (the face looks along +Z, the pictogram's top is
 *          +Y; the same pictogram on the back, readable)
 *   grip   Object3D `grip` on the lower edge, where two fingers hold it
 */
export function createHabitToken(name, o = {}) {
	const kit = handsKitMaterials();
	const cell = kit.atlas.cellOf(name);
	if (!cell || !TOKEN_ICONS.includes(name)) throw new Error(`hands-kit: unknown token "${name}"`);
	const base = tokenGeometryBase();
	const g = new THREE.BufferGeometry();
	// own small buffers (a shared attribute would be lost to every token
	// when one token's geometry is disposed)
	g.setAttribute('position', base.g.attributes.position.clone());
	g.setAttribute('normal', base.g.attributes.normal.clone());
	g.setIndex(base.g.index.clone());
	const uv = base.uv.slice();
	for (const [i, u, v] of base.faceUV) {
		uv[i * 2] = cell.u0 + (cell.u1 - cell.u0) * u;
		uv[i * 2 + 1] = cell.v0 + (cell.v1 - cell.v0) * v;
	}
	g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
	g.boundingSphere = base.g.boundingSphere;
	g.name = `Token_${name}_Geometry`;
	const group = new THREE.Group();
	group.name = `Token_${name}`;
	const kind = HABIT_ICONS.includes(name) ? 'habit' : 'risk';
	group.userData.token = { icon: name, kind };
	const mesh = part(`Token_${name}_Chip`, g, o.material || kit.world, group);
	const grip = anchor('grip', group, 0, -TOKEN.size / 2 + 0.006, 0);
	return { group, mesh, grip, anchors: { grip }, name, kind, stats: () => ({ triangles: tris(g), draws: 1 }) };
}

/* ------------------------------------------------------------------ */
/* 5. The heart in the hand                                             */
/* ------------------------------------------------------------------ */

/**
 * The heart's own size in the heart frame (no great-vessel stubs: bands 0-3,
 * muscle, atria, fat and coronary arteries), in the geometry's units: length
 * from the apex to the top of the atria along the long axis, width and depth
 * across it. Life size = these times the body heart's scale (F-177: about
 * 12 x 8 x 6 cm).
 */
function heartOwnSize(geo) {
	const pos = geo.attributes.position;
	const band = geo.attributes.aBand;
	const lo = [Infinity, Infinity, Infinity];
	const hi = [-Infinity, -Infinity, -Infinity];
	for (let i = 0; i < pos.count; i++) {
		if (band.getX(i) > 3.5) continue;
		for (let k = 0; k < 3; k++) {
			const v = pos.getComponent(i, k);
			if (v < lo[k]) lo[k] = v;
			if (v > hi[k]) hi[k] = v;
		}
	}
	return { length: hi[1] - lo[1], width: hi[0] - lo[0], depth: hi[2] - lo[2] };
}

/**
 * A life-size copy of the in-body heart for the hand (D-040: the heart
 * itself stays in the body). `heart` is the body's heart (`createBody()`
 * `.heart`: mesh, material, pose, locator, group at true scale).
 *
 * UNLINKED (default; bio build review 4, D-058 (1)): the copy is one more
 * mesh on the body heart's geometry with its OWN material instance of the
 * same program (+1 draw; no program, texture or buffer), so the pinch shows
 * on the copy ONLY: the body's own heart shows nothing of it and beats
 * whole. Both read the one beat clock (HEART_PHASE), so they beat together.
 * `linked: true` (sheets and tests only, never a lesson step) puts the copy
 * on the body heart's own material instead.
 *
 * The four setters write ONE uniform, `uHand` (heart-model.js); it only
 * ADDS to what a LAD story draws on the same material (the larger of the
 * two shows). No muscle colour ever changes (bio F-224; F-241: "pales" is
 * not built).
 *
 * @param {object} heart the body's heart
 * @param {{ linked?: boolean }} [o]
 * @returns {{ group, mesh, material, grip, mark, anchors, linked, setNarrowing, setSupply, setMotion, setCoronaryGlow, setMarked, stats }}
 *   group   `Hand_Heart`, origin at the heart's centre, at the body
 *           heart's own scale (life size, 1/3 of the 3 x model) and in its
 *           attitude in the body (front +Z, base up)
 *   grip    Object3D `grip` under the back of the heart (+Z to its front,
 *           +Y to its base): `seatIn(handHeart, glove.palm)`
 *   mark    Object3D `mark` on the LAD at the narrowest point (the place
 *           the fingers pinch; the dashed ring of setMarked)
 *   setNarrowing(0..1)   the LAD's blood column narrows at the mark (1 =
 *           shut: drawn at one tenth of its width, never inside out); from
 *           0.75 on the flow flecks and the pulse light beyond it fade out
 *   setSupply(on | 0..1) the supply overlay of the area the LAD feeds
 *           beyond the mark (dashed outline, single hatch: today's blocked
 *           look, F-189); a level may be ramped. With its legend in view
 *           (K.3.6, bio build review 5): never the dusk base alone
 *   setMotion(1..0.3)    how much of its normal squeeze that area keeps
 *           while the rest beats on (never below 0: no bulge)
 *   setCoronaryGlow(0..1, body = false) the coronary arteries lifted to
 *           Coronary Paint with a steady self-lit share (hook
 *           `clarity-tint` while > 0); `body` true = on the body's own
 *           heart too (it shows where these arteries are in the body: the
 *           one thing the two may share)
 *   setMarked(on)        the dashed ring round the mark
 *   stats().heartM       the heart's own size in metres at this scale
 *           (length apex to the top of the atria, width, depth)
 */
export function createHandHeart(heart, o = {}) {
	const linked = o.linked === true;
	const src = heart.material;
	let material = src;
	if (!linked) {
		material = createHeartMaterial();
		const u = material.uniforms;
		for (const k of ['uMapA', 'uMapN', 'uMapOn', 'uVesselBlood', 'uArteryPaint', 'uLadWiden', 'uLadSleeve']) u[k].value = src.uniforms[k].value;
		for (const k of ['uLocator', 'uLocatorN', 'uLadGeo', 'uLadColumn', 'uLadFlow']) u[k].value.copy(src.uniforms[k].value);
		src.uniforms.uSpots.value.forEach((s, i) => u.uSpots.value[i].copy(s));
	}
	const group = new THREE.Group();
	group.name = 'Hand_Heart';
	group.scale.copy(heart.group.scale);
	const pose = new THREE.Group();
	pose.name = 'Hand_Heart_Pose';
	pose.quaternion.copy(heart.pose.quaternion);
	group.add(pose);
	const geo = heart.mesh.geometry;
	const centre = geo.boundingBox.getCenter(new THREE.Vector3());
	const mesh = part('Hand_Heart_Model', geo, material, pose);
	mesh.position.copy(centre).negate();
	const hooks = [['model', 'model-animation', 'copy'], ['model', 'model-animation', 'copy', 'clarity-tint']];
	mesh.userData.exaggeration = hooks[0];
	mesh.userData.magnification = 1;
	const size = geo.boundingBox.getSize(new THREE.Vector3());
	const own = heartOwnSize(geo);
	const grip = anchor('grip', group, 0, 0, -0.42 * size.z);
	const mark = anchor('mark', pose);
	mark.position.copy(heart.locator.position);
	const u = material.uniforms;
	const hand = u.uHand.value;
	const k3 = (v) => +(v * group.scale.x).toFixed(3);
	let bodyGlow = false;
	return {
		group,
		mesh,
		material,
		grip,
		mark,
		anchors: { grip, mark },
		linked,
		setNarrowing(k) {
			hand.x = clamp01(k);
		},
		setSupply(on) {
			hand.y = on === true ? 1 : clamp01(Number(on) || 0);
		},
		setMotion(f) {
			hand.z = 1 - clamp01(f);
		},
		setCoronaryGlow(k, body = false) {
			hand.w = clamp01(k);
			mesh.userData.exaggeration = hooks[hand.w > 0 ? 1 : 0];
			// the body's heart is touched only when asked, and put back by the same copy
			if (!linked && (body || bodyGlow)) {
				src.uniforms.uHand.value.w = body ? hand.w : 0;
				bodyGlow = body && hand.w > 0;
			}
		},
		setMarked(on) {
			u.uLocatorOn.value = on ? 1 : 0;
		},
		stats: () => ({ triangles: tris(geo), draws: 1, linked, sizeM: size.toArray().map(k3), heartM: { length: k3(own.length), width: k3(own.width), depth: k3(own.depth) }, hand: hand.toArray() }),
	};
}

/* ------------------------------------------------------------------ */
/* Shared with src/bio/hands-kit2.js                                    */
/* ------------------------------------------------------------------ */

/** The kit's builder helpers (one material, one atlas, the same pen-stroke
 *  digits) for the second kit file; not an API for scenes. */
export const kitParts = Object.freeze({ createBuilder, lathe, tubeYZ, squircle, anchor, part, tris, stroke, swatchUV, DIGIT_STROKES, DIAL_N });
