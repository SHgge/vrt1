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
 * The ruffle texture: a 512 x 512 two-channel SLOPE map (dh/du, dh/dv),
 * tiling, of short finger-like projections and soft folds. Linear data,
 * mipmapped; about 0.67 MiB resident (ART F, "white-cell normal").
 */
export function createLeukoRuffleTexture(size = 512, seed = 11) {
	const height = new Float32Array(size * size);
	const random = seededRandom(seed);
	// Folds: ridged periodic noise.
	const n1 = createPeriodicNoise(6, seed + 1);
	const n2 = createPeriodicNoise(12, seed + 2);
	for (let y = 0; y < size; y++)
		for (let x = 0; x < size; x++) {
			const u = x / size;
			const v = y / size;
			const f = 0.65 * n1(u * 6, v * 6) + 0.35 * n2(u * 12, v * 12);
			const ridge = 1 - Math.abs(2 * f - 1);
			height[y * size + x] = 0.9 * ridge * ridge * ridge;
		}
	// Projections: many small round bumps, splatted with wrap-around.
	const bumps = Math.round((size * size) / 650);
	for (let b = 0; b < bumps; b++) {
		const cx = random() * size;
		const cy = random() * size;
		const r = 4 + random() * 5;
		const amp = 0.3 + random() * 0.4;
		const reach = Math.ceil(r * 2.2);
		for (let dy = -reach; dy <= reach; dy++)
			for (let dx = -reach; dx <= reach; dx++) {
				const px = Math.floor(cx) + dx;
				const py = Math.floor(cy) + dy;
				const ddx = px - cx;
				const ddy = py - cy;
				const g = Math.exp(-(ddx * ddx + ddy * ddy) / (r * r));
				if (g < 0.01) continue;
				const ix = ((px % size) + size) % size;
				const iy = ((py % size) + size) % size;
				height[iy * size + ix] += amp * g;
			}
	}
	const data = new Uint8Array(size * size * 2);
	const at = (x, y) => height[((y + size) % size) * size + ((x + size) % size)];
	const k = 0.22;
	for (let y = 0; y < size; y++)
		for (let x = 0; x < size; x++) {
			const sx = (at(x + 1, y) - at(x - 1, y)) * 0.5;
			const sy = (at(x, y + 1) - at(x, y - 1)) * 0.5;
			const i = (y * size + x) * 2;
			data[i] = Math.max(
				0,
				Math.min(255, Math.round((sx / k) * 127.5 + 127.5)),
			);
			data[i + 1] = Math.max(
				0,
				Math.min(255, Math.round((sy / k) * 127.5 + 127.5)),
			);
		}
	const texture = new THREE.DataTexture(data, size, size, THREE.RGFormat);
	texture.name = 'Tex_LeukoRuffle';
	texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
	texture.magFilter = THREE.LinearFilter;
	texture.minFilter = THREE.LinearMipmapLinearFilter;
	texture.generateMipmaps = true;
	texture.colorSpace = THREE.NoColorSpace;
	texture.needsUpdate = true;
	texture.userData.bytes = Math.round(size * size * 2 * (4 / 3));
	return texture;
}
