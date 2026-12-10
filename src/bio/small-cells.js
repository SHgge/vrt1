/**
 * @file Platelet and white-cell geometry, and the white-cell ruffle texture
 * (owner: cell-lookdev-artist).
 *
 * Platelet (ART_BIBLE D.2, resting): a lathe of an oblate spheroid, 7.2 x
 * 2 cm in the scene (F-017, F-144), no pits, no bumps. LODs: scan 120
 * (lathe 12 x 7), detailed 48 (8 x 5), simple 8 (a flattened octahedron
 * with the spheroid's normals). Axis +Y. The activated platelet of Scene 3
 * is not built yet.
 *
 * White cell (D.3, unstained): a subdivided icosahedron with a very small
 * lumpiness baked into the vertices at load; the folds and short
 * projections (6 mm at this scale, F-023) are a tiling slope texture made
 * at load, applied triplanar in the cell material (no geometry). LODs: scan
 * 1,280 (three.js detail 7), detailed 320 (detail 3), simple 80 (detail 1). Two size
 * classes, larger (neutrophil 8.3 um, monocyte 8 um) and smaller
 * (lymphocyte 6.5 um) (F-020; S1 D.6): the geometry is built at the
 * neutrophil size, the class is the per-instance size (bioVar.x).
 */
import * as THREE from 'three';

import { createPeriodicNoise, seededRandom } from './noise.js';
import { SIZES } from './palette.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const PLATELET_LODS = Object.freeze({
	scan: { around: 12, profile: 7, triangles: 120 },
	detailed: { around: 8, profile: 5, triangles: 48 },
	// T-009 (bio 2026-12-10 ride density): the ride's platelet is seen at
	// 1.1 m and more from a few metres: 8 sides read as a polygon; 24 x 9 is
	// a smooth pale lens (F-017). Same program (geometry only); about 13
	// platelets in the ride's 240-cell view (+4.4 k triangles)
	ride: { around: 24, profile: 9, triangles: 336 },
	simple: { triangles: 8 },
});

export const LEUKO_LODS = Object.freeze({
	scan: { detail: 7, triangles: 1280 },
	detailed: { detail: 3, triangles: 320 },
	simple: { detail: 1, triangles: 80 },
});

/** Per-instance size factor of each white-cell type against the geometry. */
export const LEUKO_SIZE = Object.freeze({
	neutrophil: 1,
	monocyte: SIZES.monocyte / SIZES.neutrophil,
	lymphocyte: SIZES.lymphocyte / SIZES.neutrophil,
});

function spheroidLathe(a, b, around, profile) {
	const positions = [];
	const normals = [];
	const index = [];
	const segments = profile - 1;
	const push = (phi, ang) => {
		const s = Math.sin(phi);
		const c = Math.cos(phi);
		const ca = Math.cos(ang);
		const sa = Math.sin(ang);
		positions.push(a * s * ca, b * c, a * s * sa);
		const nx = (s / a) * ca;
		const ny = c / b;
		const nz = (s / a) * sa;
		const l = Math.hypot(nx, ny, nz);
		normals.push(nx / l, ny / l, nz / l);
	};
	push(0, 0);
	for (let j = 1; j < segments; j++)
		for (let i = 0; i < around; i++)
			push((Math.PI * j) / segments, (2 * Math.PI * i) / around);
	push(Math.PI, 0);
	const bottom = 1 + (segments - 1) * around;
	const ring = (j, i) => 1 + (j - 1) * around + (i % around);
	for (let i = 0; i < around; i++) index.push(0, ring(1, i + 1), ring(1, i));
	for (let j = 1; j < segments - 1; j++)
		for (let i = 0; i < around; i++) {
			const p = ring(j, i);
			const q = ring(j, i + 1);
			const r = ring(j + 1, i);
			const t = ring(j + 1, i + 1);
			index.push(p, q, r, q, t, r);
		}
	for (let i = 0; i < around; i++)
		index.push(bottom, ring(segments - 1, i), ring(segments - 1, i + 1));
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute(
		'position',
		new THREE.Float32BufferAttribute(positions, 3),
	);
	geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
	geometry.setIndex(index);
	return geometry;
}

function flatOctahedron(a, b) {
	const positions = [a, 0, 0, -a, 0, 0, 0, b, 0, 0, -b, 0, 0, 0, a, 0, 0, -a];
	const normals = [];
	for (let i = 0; i < 6; i++) {
		const x = positions[i * 3] / (a * a);
		const y = positions[i * 3 + 1] / (b * b);
		const z = positions[i * 3 + 2] / (a * a);
		const l = Math.hypot(x, y, z);
		normals.push(x / l, y / l, z / l);
	}
	// +X 0, -X 1, +Y 2, -Y 3, +Z 4, -Z 5; outward winding.
	const index = [
		2, 4, 0, 2, 1, 4, 2, 5, 1, 2, 0, 5, 3, 0, 4, 3, 4, 1, 3, 1, 5, 3, 5, 0,
	];
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute(
		'position',
		new THREE.Float32BufferAttribute(positions, 3),
	);
	geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
	geometry.setIndex(index);
	return geometry;
}

/** A NEW platelet geometry (resting lens) for one LOD. */
export function createPlateletGeometry(lod) {
	const a = SIZES.plateletWidth / 2;
	const b = SIZES.plateletThickness / 2;
	const spec = PLATELET_LODS[lod];
	if (!spec) throw new Error(`createPlateletGeometry: unknown lod "${lod}"`);
	const geometry =
		lod === 'simple'
			? flatOctahedron(a, b)
			: spheroidLathe(a, b, spec.around, spec.profile);
	geometry.name = `Geo_Platelet_${lod}`;
	geometry.computeBoundingSphere();
	return geometry;
}

/** Smooth low-frequency lumps on the unit sphere (direction -> factor). */
function lumpField(seed) {
	const random = seededRandom(seed);
	const waves = [];
	for (let i = 0; i < 7; i++) {
		const z = random() * 2 - 1;
		const t = random() * Math.PI * 2;
		const r = Math.sqrt(1 - z * z);
		waves.push({
			d: [r * Math.cos(t), r * Math.sin(t), z],
			f: 2 + random() * 3,
			p: random() * Math.PI * 2,
		});
	}
	return (x, y, z) => {
		let s = 0;
		for (const w of waves)
			s += Math.sin(w.f * (w.d[0] * x + w.d[1] * y + w.d[2] * z) + w.p);
		return s / waves.length;
	};
}

/** A NEW white-cell geometry (neutrophil size) for one LOD. */
export function createLeukoGeometry(lod, seed = 7) {
	const spec = LEUKO_LODS[lod];
	if (!spec) throw new Error(`createLeukoGeometry: unknown lod "${lod}"`);
	const radius = SIZES.neutrophil / 2;
	let geometry = new THREE.IcosahedronGeometry(radius, spec.detail);
	geometry.deleteAttribute('uv');
	geometry = mergeVertices(geometry);
	const lump = lumpField(seed);
	const pos = geometry.attributes.position;
	const v = new THREE.Vector3();
	for (let i = 0; i < pos.count; i++) {
		v.fromBufferAttribute(pos, i).normalize();
		const k = 1 + 0.05 * lump(v.x, v.y, v.z);
		pos.setXYZ(i, v.x * radius * k, v.y * radius * k, v.z * radius * k);
	}
	geometry.computeVertexNormals();
	geometry.name = `Geo_Leuko_${lod}`;
	geometry.computeBoundingSphere();
	return geometry;
}

/**
 * The ruffle texture of the white cell: 512 x 512, tiling, linear data.
 * R, G = surface slope (dh/du, dh/dv); B = cavity (0 on a crest, 1 deep in
 * a fold); A unused. About 1.33 MiB resident with mipmaps (ART F,
 * "white-cell normal").
 *
 * What it draws (D.3, F-023; boards R1 A-02, A-15, A-16): a FOLDED
 * membrane, not a dimpled ball. Short, slightly curved ridges at every
 * angle laid over each other (ruffles), a soft undulating base, and small
 * raised knobs (microvilli, about 6 mm at 20,000x) mostly on the crests.
 * The first pass (round splats on thin ridges) read as a golf ball; a
 * ridged lattice noise read as a maze.
 */
/** The one shared ruffle texture and its user count (see below). */
let sharedRuffle = null;
let sharedRuffleUsers = 0;

/**
 * The white-cell ruffle texture, SHARED: every caller gets the same
 * texture (PERF_BUDGET E.4 measured two 1.33 MiB copies, one per caller:
 * src/sim scene1-flow and the scan / shell meshes). `dispose()` of the
 * returned texture only releases this caller's use; the GPU copy is freed
 * when the last user has disposed it. Same arguments only (the default).
 */
export function createLeukoRuffleTexture() {
	if (!sharedRuffle) {
		const texture = buildLeukoRuffleTexture();
		const release = texture.dispose.bind(texture);
		texture.dispose = () => {
			sharedRuffleUsers = Math.max(0, sharedRuffleUsers - 1);
			if (sharedRuffleUsers === 0) {
				release();
				sharedRuffle = null;
			}
		};
		sharedRuffle = texture;
	}
	sharedRuffleUsers++;
	return sharedRuffle;
}

function buildLeukoRuffleTexture(size = 512, seed = 11) {
	const height = new Float32Array(size * size);
	const random = seededRandom(seed);
	// A soft undulating base.
	const n1 = createPeriodicNoise(6, seed + 1);
	for (let y = 0; y < size; y++)
		for (let x = 0; x < size; x++)
			height[y * size + x] = 0.18 * n1((x / size) * 6, (y / size) * 6);
	const put = (px, py, v) => {
		const ix = ((px % size) + size) % size;
		const iy = ((py % size) + size) % size;
		const k = iy * size + ix;
		if (v > height[k]) height[k] = v;
	};
	// Ruffles: short, slightly curved, randomly turned ridges, laid over
	// each other by MAX (a crumpled membrane, not a sum of mounds).
	const ridges = Math.round((size * size) / 190);
	for (let n = 0; n < ridges; n++) {
		const cx = random() * size;
		const cy = random() * size;
		const ang = random() * Math.PI;
		const ca = Math.cos(ang);
		const sa = Math.sin(ang);
		const len = 5 + random() * 11;
		const wid = 1.3 + random() * 1.4;
		const bend = (random() - 0.5) * 0.09;
		const amp = 0.45 + random() * 0.45;
		const reach = Math.ceil(len + 3 * wid);
		for (let dy = -reach; dy <= reach; dy++)
			for (let dx = -reach; dx <= reach; dx++) {
				const px = Math.floor(cx) + dx;
				const py = Math.floor(cy) + dy;
				const rx = px - cx;
				const ry = py - cy;
				const along = rx * ca + ry * sa;
				if (along <= -len || along >= len) continue;
				const across = -rx * sa + ry * ca - bend * along * along;
				const t = along / len;
				const end = (1 - t * t) * (1 - t * t);
				const g = amp * end * Math.exp(-((across / wid) ** 2));
				if (g > 0.02) put(px, py, base(g, px, py));
			}
	}
	function base(g, px, py) {
		return g + height[(((py % size) + size) % size) * size + (((px % size) + size) % size)] * 0.35;
	}
	// Microvilli: small raised knobs, more on the ruffle crests.
	const crest = height.slice();
	const knobs = Math.round((size * size) / 300);
	for (let b = 0; b < knobs; b++) {
		const cx = random() * size;
		const cy = random() * size;
		const c = crest[(Math.floor(cy) % size) * size + (Math.floor(cx) % size)];
		if (random() > 0.3 + c) continue;
		const r = 1.2 + random() * 1.2;
		const amp = 0.1 + random() * 0.12;
		const reach = Math.ceil(r * 2.2);
		for (let dy = -reach; dy <= reach; dy++)
			for (let dx = -reach; dx <= reach; dx++) {
				const px = Math.floor(cx) + dx;
				const py = Math.floor(cy) + dy;
				const g = Math.exp(-((px - cx) ** 2 + (py - cy) ** 2) / (r * r));
				if (g < 0.01) continue;
				const ix = ((px % size) + size) % size;
				const iy = ((py % size) + size) % size;
				height[iy * size + ix] += amp * g;
			}
	}
	// Cavity: how far a point lies below the local mean of a wide blur.
	const blur = new Float32Array(size * size);
	const tmp = new Float32Array(size * size);
	const R = 10;
	for (let y = 0; y < size; y++) {
		let acc = 0;
		for (let k = -R; k <= R; k++) acc += height[y * size + ((k + size) % size)];
		for (let x = 0; x < size; x++) {
			tmp[y * size + x] = acc / (2 * R + 1);
			acc +=
				height[y * size + ((x + R + 1) % size)] -
				height[y * size + ((x - R + size) % size)];
		}
	}
	for (let x = 0; x < size; x++) {
		let acc = 0;
		for (let k = -R; k <= R; k++) acc += tmp[((k + size) % size) * size + x];
		for (let y = 0; y < size; y++) {
			blur[y * size + x] = acc / (2 * R + 1);
			acc +=
				tmp[((y + R + 1) % size) * size + x] -
				tmp[((y - R + size) % size) * size + x];
		}
	}
	const data = new Uint8Array(size * size * 4);
	const at = (x, y) => height[((y + size) % size) * size + ((x + size) % size)];
	const k = 0.2;
	const enc = (v) => Math.max(0, Math.min(255, Math.round(v * 127.5 + 127.5)));
	for (let y = 0; y < size; y++)
		for (let x = 0; x < size; x++) {
			const sx = (at(x + 1, y) - at(x - 1, y)) * 0.5;
			const sy = (at(x, y + 1) - at(x, y - 1)) * 0.5;
			const i = (y * size + x) * 4;
			const c = Math.max(0, Math.min(1, (blur[y * size + x] - height[y * size + x]) * 2.2 + 0.15));
			data[i] = enc(sx / k);
			data[i + 1] = enc(sy / k);
			data[i + 2] = Math.round(c * 255);
			data[i + 3] = 255;
		}
	const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
	texture.name = 'Tex_LeukoRuffle';
	texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
	texture.magFilter = THREE.LinearFilter;
	texture.minFilter = THREE.LinearMipmapLinearFilter;
	texture.generateMipmaps = true;
	texture.colorSpace = THREE.NoColorSpace;
	texture.needsUpdate = true;
	texture.userData.bytes = Math.round(size * size * 4 * (4 / 3));
	return texture;
}
