/**
 * @file Load-time textures of the plaque and the clot (owner:
 * cell-lookdev-artist). CPU only, once per session, SHARED: every caller of
 * `getTissueTextures()` gets the same four textures (reference-counted like
 * the white-cell ruffle, small-cells.js). No noise is evaluated per pixel
 * on the GPU; every pattern is baked here (agent rule; PB E.4).
 *
 * All four are linear data (NoColorSpace), RGBA8, tiling, with mipmaps:
 *
 *   Tex_CapFibre    256 x 256 (0.33 MiB)  ART D.9 item 3, D.6: fibrous cap
 *                   and inner-layer matrix. R, G = slope of wavy lamellae
 *                   that run along U (parallel to the lining); B = fibre
 *                   density (brightness); A = regions of the droplet
 *                   GATHERINGS of S2-01 (discs 9-14 cm across at the
 *                   sparse repeat of 1.67 m), value = the gathering's rank
 *                   in (0, 1], revealed by a threshold uniform as the age
 *                   dial runs; the droplets inside a region are the round
 *                   drops of Tex_Bubbles. Repeat 0.5 m for the fibres.
 *   Tex_CorePaste   512 x 512 (1.33 MiB)  D.9: necrotic core paste. R, G =
 *                   slope of a lumpy paste; B = mottle (Core Paste towards
 *                   Lipid Yellow); A = thin crystal slits and plates (the
 *                   small glints; the large crystals are instances).
 *   Tex_Bubbles     256 x 256 (0.33 MiB)  D.8: packed bubbles of the foam
 *                   cell. R, G = slope of packed domes; B = round pale
 *                   droplets under the surface; A = cavity between bubbles.
 *                   Also the lumps of the pale platelet mound (D.11) at a
 *                   coarser repeat (fused lumpy masses, OPEN-2).
 *   Tex_PackedCells 256 x 256 (0.33 MiB)  D.11 (d): the dark red mass,
 *                   "a pattern of packed cells": discs pressed together,
 *                   each with a shallow dimple. R, G slope; B cavity.
 *
 * Total 2.33 MiB (ART F: plaque 2.67 MiB and clot 1.33 MiB were allowed).
 */
import * as THREE from 'three';

import { createPeriodicNoise, seededRandom } from './noise.js';

let shared = null;
let users = 0;

/** The four tissue textures, shared; `release()` when done with them. */
export function getTissueTextures() {
	if (!shared) {
		const t0 = performance.now();
		shared = {
			capFibre: buildCapFibre(),
			corePaste: buildCorePaste(),
			bubbles: buildBubbles(),
			packedCells: buildPackedCells(),
		};
		shared.ms = Math.round(performance.now() - t0);
	}
	users++;
	return shared;
}

/** Releases one user of the shared textures (GPU copies freed at 0). */
export function releaseTissueTextures() {
	users = Math.max(0, users - 1);
	if (users === 0 && shared) {
		for (const key of ['capFibre', 'corePaste', 'bubbles', 'packedCells'])
			shared[key].dispose();
		shared = null;
	}
}

/** List of { name, size, mib } for reports. */
export function tissueTextureList(set) {
	return ['capFibre', 'corePaste', 'bubbles', 'packedCells'].map((k) => ({
		name: set[k].name,
		size: [set[k].image.width, set[k].image.height],
		mib: +(set[k].userData.bytes / 1048576).toFixed(2),
	}));
}

function makeTexture(data, size, name) {
	const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
	texture.name = name;
	texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
	texture.magFilter = THREE.LinearFilter;
	texture.minFilter = THREE.LinearMipmapLinearFilter;
	texture.generateMipmaps = true;
	texture.anisotropy = 4;
	texture.colorSpace = THREE.NoColorSpace;
	texture.needsUpdate = true;
	texture.userData.bytes = Math.round(size * size * 4 * (4 / 3));
	return texture;
}

const enc = (v) => Math.max(0, Math.min(255, Math.round(v * 127.5 + 127.5)));
const byte = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));

/** Writes slopes of a periodic height field into R, G (scale k = 1 slope). */
function writeSlopes(height, size, data, k) {
	const h = (x, y) => height[((y + size) % size) * size + ((x + size) % size)];
	for (let y = 0; y < size; y++)
		for (let x = 0; x < size; x++) {
			const i = (y * size + x) * 4;
			data[i] = enc((h(x + 1, y) - h(x - 1, y)) * 0.5 * k);
			data[i + 1] = enc((h(x, y + 1) - h(x, y - 1)) * 0.5 * k);
		}
}

/** Fractal periodic value noise in [0, 1]. */
function fractal(seed, octaves, base) {
	const layers = [];
	for (let o = 0; o < octaves; o++)
		layers.push(createPeriodicNoise(base << o, seed + o * 17));
	return (u, v) => {
		let s = 0;
		let a = 1;
		let n = 0;
		for (let o = 0; o < octaves; o++) {
			s += a * layers[o](u * (base << o), v * (base << o));
			n += a;
			a *= 0.5;
		}
		return s / n;
	};
}

/** Periodic value noise with separate periods along u and v (lattice
 *  units); samples (u * pu, v * pv) for u, v in [0, 1) tile seamlessly. */
function anisoNoise(pu, pv, seed) {
	const random = seededRandom(seed);
	const values = new Float32Array(pu * pv);
	for (let i = 0; i < values.length; i++) values[i] = random();
	const at = (x, y) => values[(((y % pv) + pv) % pv) * pu + (((x % pu) + pu) % pu)];
	return (u, v) => {
		const x = u * pu;
		const y = v * pv;
		const x0 = Math.floor(x);
		const y0 = Math.floor(y);
		const fx = x - x0;
		const fy = y - y0;
		const sx = fx * fx * (3 - 2 * fx);
		const sy = fy * fy * (3 - 2 * fy);
		const a = at(x0, y0);
		const b = at(x0 + 1, y0);
		const c = at(x0, y0 + 1);
		const d = at(x0 + 1, y0 + 1);
		return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
	};
}

function buildCapFibre(size = 256, seed = 31) {
	const random = seededRandom(seed);
	const height = new Float32Array(size * size);
	const bright = new Float32Array(size * size);
	const warp = fractal(seed + 1, 3, 4);
	// Fibres: noise stretched 8x along U (periodic in both directions).
	const streak = anisoNoise(4, 32, seed + 2);
	const fine = anisoNoise(8, 64, seed + 3);
	const vary = anisoNoise(2, 8, seed + 4);
	// Lamellae: wavy bands along U, about 2-3 cm apart at 0.5 m per repeat.
	const bands = 22;
	for (let y = 0; y < size; y++)
		for (let x = 0; x < size; x++) {
			const u = x / size;
			const v = y / size;
			const w = (warp(u, v) - 0.5) * 0.16 + 0.006 * Math.sin((u * 3 + v * 2) * Math.PI * 2);
			const phase = (v + w) * bands;
			// Lamellae of varying strength (no ruler-regular waves).
			const strength = 0.4 + 0.6 * vary(u, v);
			const lam = strength * Math.pow(0.5 + 0.5 * Math.cos(phase * Math.PI * 2), 4);
			const f = streak(u, v);
			const g = fine(u, v);
			const k = y * size + x;
			height[k] = 0.3 * lam + 0.45 * f + 0.25 * g;
			bright[k] = 0.4 + 0.2 * lam + 0.4 * f;
		}
	const data = new Uint8Array(size * size * 4);
	writeSlopes(height, size, data, 2.2);
	// Droplet gatherings (S2-01): A = the cluster's rank over a disc 7-10 cm
	// across; the droplets inside it are the round drops of Tex_Bubbles (B),
	// read by the shader at about 1 cm per drop.
	const alpha = new Float32Array(size * size);
	const put = (px, py) => (((py % size) + size) % size) * size + (((px % size) + size) % size);
	const clusters = 12;
	for (let c = 0; c < clusters; c++) {
		const rank = (c + 1) / clusters;
		const cx = random() * size;
		const cy = random() * size;
		const halo = Math.ceil(7 + random() * 4); // texels at 0.6 repeats per m: 4.5-7 cm
		for (let dy = -halo; dy <= halo; dy++)
			for (let dx = -halo; dx <= halo; dx++)
				if (dx * dx + dy * dy <= halo * halo) {
					const k = put(Math.floor(cx) + dx, Math.floor(cy) + dy);
					alpha[k] = alpha[k] ? Math.min(alpha[k], rank) : rank;
				}
	}
	for (let k = 0; k < size * size; k++) {
		data[k * 4 + 2] = byte(bright[k]);
		data[k * 4 + 3] = byte(alpha[k]);
	}
	return makeTexture(data, size, 'Tex_CapFibre');
}

function buildCorePaste(size = 512, seed = 41) {
	const random = seededRandom(seed);
	const lump = fractal(seed + 1, 4, 4);
	const mottle = fractal(seed + 2, 3, 3);
	const height = new Float32Array(size * size);
	const data = new Uint8Array(size * size * 4);
	for (let y = 0; y < size; y++)
		for (let x = 0; x < size; x++) {
			const u = x / size;
			const v = y / size;
			const l = lump(u, v);
			// Paste: soft rounded lumps (ridged a little), never liquid-smooth.
			height[y * size + x] = l * l * 1.4;
			const m = mottle(u, v);
			data[(y * size + x) * 4 + 2] = byte(Math.min(1, Math.max(0, (m - 0.35) * 2.2)));
		}
	writeSlopes(height, size, data, 7);
	// Crystal slits and small plates: thin straight strokes at random angles.
	const glint = new Float32Array(size * size);
	for (let n = 0; n < 260; n++) {
		const cx = random() * size;
		const cy = random() * size;
		const ang = random() * Math.PI;
		const ca = Math.cos(ang);
		const sa = Math.sin(ang);
		const plate = random() < 0.3;
		const len = plate ? 3 + random() * 6 : 5 + random() * 18;
		const wid = plate ? 2 + random() * 4 : 0.6 + random() * 0.7;
		const reach = Math.ceil(len + wid + 1);
		for (let dy = -reach; dy <= reach; dy++)
			for (let dx = -reach; dx <= reach; dx++) {
				const px = Math.floor(cx) + dx;
				const py = Math.floor(cy) + dy;
				const rx = px - cx;
				const ry = py - cy;
				const along = Math.abs(rx * ca + ry * sa);
				const across = Math.abs(-rx * sa + ry * ca);
				if (along > len || across > wid) continue;
				const k = (((py % size) + size) % size) * size + (((px % size) + size) % size);
				glint[k] = Math.max(glint[k], 0.6 + 0.4 * (1 - along / len));
			}
	}
	for (let k = 0; k < size * size; k++) data[k * 4 + 3] = byte(glint[k]);
	return makeTexture(data, size, 'Tex_CorePaste');
}

function buildBubbles(size = 256, seed = 51) {
	const random = seededRandom(seed);
	// Packed circles by dart throwing with shrinking radius.
	const circles = [];
	const fits = (x, y, r) => {
		for (const c of circles) {
			let dx = Math.abs(c.x - x);
			let dy = Math.abs(c.y - y);
			dx = Math.min(dx, size - dx);
			dy = Math.min(dy, size - dy);
			if (Math.hypot(dx, dy) < c.r + r - 0.5) return false;
		}
		return true;
	};
	for (let pass = 0; pass < 4; pass++) {
		const rMax = [26, 17, 11, 7][pass];
		const rMin = [17, 11, 7, 4][pass];
		for (let t = 0; t < 2500; t++) {
			const r = rMin + random() * (rMax - rMin);
			const x = random() * size;
			const y = random() * size;
			if (fits(x, y, r)) circles.push({ x, y, r, d: random() });
		}
	}
	const height = new Float32Array(size * size);
	const drop = new Float32Array(size * size);
	for (const c of circles) {
		const reach = Math.ceil(c.r + 1);
		for (let dy = -reach; dy <= reach; dy++)
			for (let dx = -reach; dx <= reach; dx++) {
				const px = Math.floor(c.x) + dx;
				const py = Math.floor(c.y) + dy;
				const q = Math.hypot(px - c.x, py - c.y) / c.r;
				if (q >= 1) continue;
				const k = (((py % size) + size) % size) * size + (((px % size) + size) % size);
				const dome = Math.sqrt(1 - q * q);
				if (dome * c.r * 0.06 > height[k]) {
					height[k] = dome * c.r * 0.06;
					// A pale round droplet shows under about half the bubbles.
					drop[k] = c.d < 0.55 ? Math.pow(dome, 0.6) : 0.15 * dome;
				}
			}
	}
	const data = new Uint8Array(size * size * 4);
	writeSlopes(height, size, data, 0.9);
	for (let k = 0; k < size * size; k++) {
		data[k * 4 + 2] = byte(drop[k]);
		data[k * 4 + 3] = byte(Math.max(0, 1 - height[k] / 0.5));
	}
	return makeTexture(data, size, 'Tex_Bubbles');
}

function buildPackedCells(size = 256, seed = 61) {
	const random = seededRandom(seed);
	// Jittered grid of discs, squeezed against each other.
	const cells = [];
	const n = 9;
	for (let j = 0; j < n; j++)
		for (let i = 0; i < n; i++)
			cells.push({
				x: ((i + 0.5 + (random() - 0.5) * 0.6) / n) * size,
				y: ((j + 0.5 + (j % 2 ? 0.5 : 0) + (random() - 0.5) * 0.6) / n) * size,
				s: 0.85 + random() * 0.3,
			});
	const height = new Float32Array(size * size);
	const cav = new Float32Array(size * size);
	for (let y = 0; y < size; y++)
		for (let x = 0; x < size; x++) {
			let d1 = Infinity;
			let d2 = Infinity;
			let c1 = null;
			for (const c of cells) {
				let dx = Math.abs(c.x - x);
				let dy = Math.abs(c.y - y);
				dx = Math.min(dx, size - dx);
				dy = Math.min(dy, size - dy);
				const d = Math.hypot(dx, dy) / c.s;
				if (d < d1) {
					d2 = d1;
					d1 = d;
					c1 = c;
				} else if (d < d2) d2 = d;
			}
			const edge = (d2 - d1) * 0.5;
			const rad = (size / n) * 0.5 * c1.s;
			const q = Math.min(1, d1 / rad);
			// Rim higher than the centre: a red cell squeezed, still dimpled.
			const disc = 0.8 + 0.35 * Math.sin(q * Math.PI * 0.9) - 0.25 * (1 - q) * (1 - q);
			const crease = Math.min(1, edge / 3);
			height[y * size + x] = disc * crease;
			cav[y * size + x] = 1 - crease;
		}
	const data = new Uint8Array(size * size * 4);
	writeSlopes(height, size, data, 6);
	for (let k = 0; k < size * size; k++) {
		data[k * 4 + 2] = byte(cav[k]);
		data[k * 4 + 3] = 255;
	}
	return makeTexture(data, size, 'Tex_PackedCells');
}
