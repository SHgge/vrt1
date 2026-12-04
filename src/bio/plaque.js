/**
 * @file Scene 2 structures: the wall window at true depth, the lifted
 * blocks (window block, cell block), still foam cells, cholesterol
 * crystals with calcium, and the disordered lining pattern (owner:
 * cell-lookdev-artist). ART_BIBLE A.4 (b), D.5, D.6, D.8, D.9; S1 F.2.
 *
 * Every structure takes the PLAQUE STATE as an object (src/sim owns the
 * numbers, S1 F.2 table): growth under the age dial is a uniform change
 * and a `count` change, never a geometry rebuild (PB E.5 rule 3).
 *
 *   state = {
 *     capThicknessM   cap in scene m (55 um = 1.1 m; 0 before the cap)
 *     coreTopM        depth of the core's top below the lining at the
 *                     middle of the face (Infinity = no core in view)
 *     coreTilt        rise of the core's top per m along the face
 *     dots            share of droplet gatherings shown (0-1; S2-01)
 *     streak          fatty-streak wash (0-1)
 *     disorder        lining disorder on the block top (0-1; D.5)
 *     foam            share of the block's foam cells shown (0-1)
 *     crystals        share of crystals and calcium shown (0-1)
 *   }
 *
 * Names: Artery_WindowBlock (+ _Faces, _Foam, _Minerals), Artery_CellBlock
 * (+ _Faces), Artery_WallWindow (+ _Cut, _Lid). Exaggeration hooks: the
 * blocks carry 'lifted' (X-23) and 'cutaway' / 'clarity-tint' are NOT set:
 * the window shows real colours (D.6 item 3: "no tint is needed here");
 * the window carries 'cutaway' (X-09).
 */
import * as THREE from 'three';

import { R_LUMEN, wallNormal, wallPoint } from './deposit-shape.js';
import { createTissueMaterial, setSectionState } from './tissue-material.js';
import { hash01, seededRandom } from './noise.js';
import { SIZES } from './palette.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

/** Red-cell width: the tick spacing of the ladder (D.6). */
const TICK = SIZES.rbcDiameter;

/** The S2-01 / S2-04 wall window in the floor wall inside WT (A.4, D.6):
 *  x along the stream, s = arc ahead; edges on the wall's 0.4 m grid. */
export const WALL_WINDOW_RECT = Object.freeze({ x0: -1.2, x1: 1.2, s0: 4.4, s1: 6.0 });
/** True depth a WT sight line can see (A.4 item 2). */
export const WALL_WINDOW_DEPTH = 0.77;

/**
 * Disordered lining pattern (D.5 item 2, `disorder` = 1): cells grown
 * from jittered seeds with NO stretch, so they come out as polygons with
 * no preferred direction; same four channels as the aligned paving of
 * wall.js (slope x2 at 0.3 per unit, height at 0.02 m, seam / jitter).
 * 512 x 512, repeat 2 m (256 texels per metre, as the aligned pattern),
 * 1.33 MiB with mipmaps.
 */
export function createDisorderedPavingTexture(size = 512, seed = 77) {
	const random = seededRandom(seed);
	const tile = 2;
	const n = 7;
	const seeds = [];
	for (let j = 0; j < n; j++)
		for (let i = 0; i < n; i++)
			seeds.push({
				x: ((i + 0.5 + (random() - 0.5) * 0.85) / n) * tile,
				y: ((j + 0.5 + (random() - 0.5) * 0.85) / n) * tile,
				dome: 0.6 + random() * 0.4,
				ox: (random() - 0.5) * 0.06,
				oy: (random() - 0.5) * 0.06,
				jitter: random(),
			});
	const texel = tile / size;
	const height = new Float32Array(size * size);
	const aChan = new Float32Array(size * size);
	for (let py = 0; py < size; py++)
		for (let px = 0; px < size; px++) {
			const x = (px + 0.5) * texel;
			const y = (py + 0.5) * texel;
			let d1 = Infinity;
			let d2 = Infinity;
			let s1 = null;
			let v1x = 0;
			let v1y = 0;
			let v2x = 0;
			let v2y = 0;
			for (const s of seeds)
				for (let wy = -1; wy <= 1; wy++)
					for (let wx = -1; wx <= 1; wx++) {
						const dx = s.x + wx * tile - x;
						const dy = s.y + wy * tile - y;
						const d = dx * dx + dy * dy;
						if (d < d1) {
							d2 = d1;
							v2x = v1x;
							v2y = v1y;
							d1 = d;
							s1 = s;
							v1x = dx;
							v1y = dy;
						} else if (d < d2) {
							d2 = d;
							v2x = dx;
							v2y = dy;
						}
					}
			const sep = Math.hypot(v2x - v1x, v2y - v1y) || 1;
			const edge = (d2 - d1) / (2 * sep);
			const e = Math.min(1, edge / 0.08);
			const body = 0.0075 * e * e * (3 - 2 * e);
			const nx = -v1x - s1.ox;
			const ny = -v1y - s1.oy;
			const dome = 0.011 * s1.dome * Math.exp(-(nx * nx + ny * ny) / 0.0036);
			const seam = Math.exp(-((edge / 0.0045) ** 2));
			const k = py * size + px;
			height[k] = body + dome + 0.0011 * seam;
			aChan[k] = s1.jitter * 0.75 * (1 - seam) + seam;
		}
	const data = new Uint8Array(size * size * 4);
	const h = (x, y) => height[((y + size) % size) * size + ((x + size) % size)];
	const enc = (v) => Math.max(0, Math.min(255, Math.round(v * 127.5 + 127.5)));
	for (let y = 0; y < size; y++)
		for (let x = 0; x < size; x++) {
			const k = y * size + x;
			data[k * 4] = enc((h(x + 1, y) - h(x - 1, y)) / (2 * texel) / 0.3);
			data[k * 4 + 1] = enc((h(x, y + 1) - h(x, y - 1)) / (2 * texel) / 0.3);
			data[k * 4 + 2] = Math.round(Math.min(1, height[k] / 0.02) * 255);
			data[k * 4 + 3] = Math.round(aChan[k] * 255);
		}
	const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
	texture.name = 'Tex_WallPavingDisordered';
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

/** Collects quads into position / normal / aSection / aThin arrays. */
function createSink() {
	const pos = [];
	const nor = [];
	const sec = [];
	const thin = [];
	const idx = [];
	return {
		pos,
		nor,
		sec,
		thin,
		idx,
		vertex(p, n, s, t = 0) {
			pos.push(p[0], p[1], p[2]);
			nor.push(n[0], n[1], n[2]);
			sec.push(s[0], s[1], s[2], s[3]);
			thin.push(t);
			return pos.length / 3 - 1;
		},
		/** A grid of (cols + 1) x (rows + 1) vertices from f(i, j) -> [p, n, s, t]. */
		grid(cols, rows, f, flip = false) {
			const base = pos.length / 3;
			for (let j = 0; j <= rows; j++)
				for (let i = 0; i <= cols; i++) {
					const [p, n, s, t] = f(i, j);
					this.vertex(p, n, s, t);
				}
			for (let j = 0; j < rows; j++)
				for (let i = 0; i < cols; i++) {
					const a = base + j * (cols + 1) + i;
					const b = a + 1;
					const c = a + cols + 1;
					const d = c + 1;
					if (flip) idx.push(a, c, b, b, c, d);
					else idx.push(a, b, c, b, d, c);
				}
		},
		build() {
			const g = new THREE.BufferGeometry();
			g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
			g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
			g.setAttribute('aSection', new THREE.Float32BufferAttribute(sec, 4));
			g.setAttribute('aThin', new THREE.Float32BufferAttribute(thin, 1));
			g.setIndex(idx);
			g.computeBoundingSphere();
			return g;
		},
	};
}

/**
 * Faces of a lifted block in its own frame: X along the stream (centred),
 * Y up with the lining at y = 0 and the broken lower edge at about
 * -depth, Z towards the viewer (cut face at z = +thick / 2). One merged
 * mesh (render review 8): front cut face, top lining, two side cuts, the
 * broken lower edge. The lower edge is jagged (D.6: "a broken line").
 */
function buildBlockGeometry({ width, depth, thick, seed, step = 0.08 }) {
	const sink = createSink();
	const random = seededRandom(seed);
	const cols = Math.max(4, Math.round(width / step));
	const rows = Math.max(4, Math.round(depth / step));
	const deep = Math.max(2, Math.round(thick / step));
	const hw = width / 2;
	const hz = thick / 2;
	// Jagged lower edge, the same along the front and the sides.
	const jagF = [];
	for (let i = 0; i <= cols; i++) jagF.push((random() - 0.5) * 0.12);
	const jagS = [[], []];
	for (let k = 0; k <= deep; k++) {
		jagS[0].push(k === deep ? jagF[0] : (random() - 0.5) * 0.12);
		jagS[1].push(k === deep ? jagF[cols] : (random() - 0.5) * 0.12);
	}
	jagS[0][deep] = jagF[0];
	jagS[1][deep] = jagF[cols];
	const bottom = (jag) => -depth + jag;
	// Front cut face (face 0), normal +Z.
	sink.grid(cols, rows, (i, j) => {
		const x = -hw + (width * i) / cols;
		const t = j / rows;
		const y = t * bottom(jagF[i]);
		const d = -y;
		const bevel = Math.min(d, hw - Math.abs(x));
		return [[x, y, hz], [0, 0, 1], [x, d, 0, bevel]];
	});
	// Top lining (face 1), normal +Y; aSection = (x, across) for the paving.
	sink.grid(cols, deep, (i, k) => {
		const x = -hw + (width * i) / cols;
		const z = hz - (thick * k) / deep;
		return [[x, 0, z], [0, 1, 0], [x, -z, 1, 1]];
	}, true);
	// Side cuts (face 0), normals -X and +X; along = z for the texture.
	for (const side of [0, 1]) {
		const x = side ? hw : -hw;
		sink.grid(deep, rows, (k, j) => {
			const z = hz - (thick * k) / deep;
			const y = (j / rows) * bottom(jagS[side][deep - k] ?? 0);
			const d = -y;
			const bevel = Math.min(d, hz - z);
			return [[x, y, z], [side ? 1 : -1, 0, 0], [z * 1.3, d, 0, bevel]];
		}, side === 0);
	}
	// Broken lower edge (face 2): front bottom row to a back row, normal -Y.
	sink.grid(cols, deep, (i, k) => {
		const x = -hw + (width * i) / cols;
		const z = hz - (thick * k) / deep;
		let j = k === 0 ? jagF[i] : (hash01(i * 977 + k * 31 + seed) - 0.5) * 0.12;
		if (i === 0) j = jagS[0][deep - k];
		if (i === cols) j = jagS[1][deep - k];
		return [[x, bottom(j), z], [0, -1, 0], [x, depth, 2, 1]];
	});
	return sink.build();
}

function instancedOn(geometry, material, capacity, name) {
	const mesh = new THREE.InstancedMesh(geometry, material, capacity);
	mesh.name = name;
	mesh.frustumCulled = false;
	return mesh;
}

/** A foam cell (D.8): a lumpy ball, 320 triangles, radius 1. */
function foamGeometry(seed = 5) {
	const ico = new THREE.IcosahedronGeometry(1, 3);
	ico.deleteAttribute('uv');
	ico.deleteAttribute('normal');
	// indexed: smooth lumps, the contact faces flat by their own geometry
	const g = mergeVertices(ico);
	ico.dispose();
	const pos = g.attributes.position;
	const v = new THREE.Vector3();
	// Packed, irregular outlines (review m-3, F-075): broad lumps plus
	// flat contact faces where the neighbours press (a foam cell in a
	// plaque is crowded, never a free sphere).
	const contacts = [
		[0.9, 0.2, 0.38, 0.8],
		[-0.5, 0.7, -0.5, 0.84],
		[-0.3, -0.85, 0.42, 0.76],
		[0.2, -0.1, -0.97, 0.86],
		[-0.95, -0.25, 0.2, 0.9],
	].map(([x, y, z, d]) => [new THREE.Vector3(x, y, z).normalize(), d]);
	for (let i = 0; i < pos.count; i++) {
		v.fromBufferAttribute(pos, i).normalize();
		let k =
			1 +
			0.1 * Math.sin(3.1 * v.x + seed) * Math.cos(2.7 * v.y + 1.3) +
			0.06 * Math.sin(5.3 * v.z + 2 * seed) +
			0.04 * Math.sin(7.7 * v.y + 3.1 * v.x + seed);
		for (const [n, d] of contacts) {
			const c = v.dot(n);
			if (c > 0.2) k = Math.min(k, d / c);
		}
		pos.setXYZ(i, v.x * k, v.y * k, v.z * k);
	}
	g.computeVertexNormals();
	return g;
}

/** Crystal plate / needle and calcium speck (D.9): one geometry, a box
 *  of 12 triangles scaled per instance (plates and needles by scale). */
function mineralGeometry() {
	const g = new THREE.BoxGeometry(1, 1, 1);
	g.deleteAttribute('uv');
	return g.toNonIndexed();
}

/**
 * The window block of A.4 (b) (S2-05, S2-06; the DEFAULT) or the cell
 * block (S2-04, the four swallows). Built in its own frame (see
 * buildBlockGeometry); place it with the pose in `userData.suggestedPose`
 * (seat frame), which follows A.4 (b): window block 4.0-5.0 m from E in
 * the world window, cut face nearly square to the line of sight; cell
 * block 2.8-3.2 m, tilted 30 degrees towards E.
 *
 * @param {object} o
 * @param {'window'|'cell'} o.kind
 * @param {object} o.textures   getTissueTextures()
 * @param {THREE.Texture} o.paving  aligned paving (wall.js)
 * @param {THREE.Texture} o.pavingDisordered  createDisorderedPavingTexture()
 * @param {object} [o.state]  plaque state (file comment)
 */
export function createLiftedBlock(o) {
	const isWindow = o.kind !== 'cell';
	const dims = isWindow
		? { width: 2.5, depth: 1.5, thick: 1.0 }
		: { width: 1.5, depth: 1.0, thick: 0.8 };
	const group = new THREE.Group();
	group.name = isWindow ? 'Artery_WindowBlock' : 'Artery_CellBlock';
	group.userData.exaggeration = 'lifted'; // X-23
	const material = createTissueMaterial({
		kind: 'section',
		textures: o.textures,
		paving: o.paving,
		pavingDisordered: o.pavingDisordered,
		name: `Bio_Tissue_section_${o.kind}`,
		doubleSide: true,
	});
	// Tick ladder on the left of the cut face, from the cap's foot down.
	material.uniforms.uTicks.value.set(-dims.width / 2 + 0.035, 0.07, 0.3, TICK);
	const faces = new THREE.Mesh(
		buildBlockGeometry({ ...dims, seed: isWindow ? 3 : 4 }),
		material,
	);
	faces.name = `${group.name}_Faces`;
	group.add(faces);

	// Foam cells (window block only: the cell block's foam cell is the
	// player's hero): at the shoulder end and under the cap, protruding a
	// third of their size from the cut face. Ordered by appearance.
	let foam = null;
	let minerals = null;
	const capacityFoam = 18;
	const capacityMin = 90;
	if (isWindow) {
		const foamMat = createTissueMaterial({ kind: 'foam', textures: o.textures });
		foam = instancedOn(foamGeometry(), foamMat, capacityFoam, `${group.name}_Foam`);
		const mineralMat = createTissueMaterial({ kind: 'mineral', textures: o.textures });
		const mg = mineralGeometry();
		const kinds = new Float32Array(capacityMin);
		mg.setAttribute('aKind', new THREE.InstancedBufferAttribute(kinds, 1));
		minerals = instancedOn(mg, mineralMat, capacityMin, `${group.name}_Minerals`);
		minerals.userData.exaggeration = 'art-estimate'; // crystal size and number, X-12
		foam.userData.exaggeration = 'art-estimate'; // foam-cell size, X-12
		group.add(foam, minerals);
	}
	const block = {
		group,
		faces,
		foam,
		minerals,
		material,
		dims,
		/** Applies a plaque state (uniforms and counts only). */
		setState(state) {
			setSectionState(material, state);
			if (foam) foam.count = Math.round(capacityFoam * (state.foam ?? 1));
			if (minerals)
				minerals.count = Math.round(capacityMin * (state.crystals ?? 1));
			placeContents(state);
		},
		stats() {
			const t = (m) =>
				m ? (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3 : 0;
			return {
				faces: t(faces),
				foam: foam ? foam.count * t(foam) : 0,
				minerals: minerals ? minerals.count * t(minerals) : 0,
				draws: 1 + (foam && foam.count ? 1 : 0) + (minerals && minerals.count ? 1 : 0),
			};
		},
	};
	let placedFor = null;
	// Contents are placed once per DISTINCT layer state (core top, cap):
	// that happens under a world fade (the block appears only so), never
	// per frame.
	function placeContents(state) {
		if (!isWindow) return;
		const key = `${state.capThicknessM}|${state.coreTopM}|${state.coreTilt}`;
		if (key === placedFor) return;
		placedFor = key;
		const random = seededRandom(91);
		const m = new THREE.Matrix4();
		const q = new THREE.Quaternion();
		const e = new THREE.Euler();
		const p = new THREE.Vector3();
		const s = new THREE.Vector3();
		const hw = dims.width / 2;
		const zf = dims.thick / 2;
		const capBottom = 0.015 + (state.capThicknessM || 0);
		const coreTop = (x) =>
			(Number.isFinite(state.coreTopM) ? state.coreTopM : 9) + (state.coreTilt || 0) * x;
		// Foam cells: 2-4 red-cell widths (art estimate, F-084), under the cap
		// and gathered towards the shoulder end (+X) of the face.
		for (let i = 0; i < capacityFoam; i++) {
			const r = (0.5 + random()) * SIZES.rbcDiameter * 1.4 * 0.5; // radius
			const x = hw - 0.25 - Math.pow(random(), 1.6) * (dims.width - 0.5);
			// Towards the shoulder (+X) foam cells reach up into the cap's foot.
			// Never above the lining (preview review m-4: a foam cell stays
			// inside the wall, under the lining, whatever the cap).
			const top = Math.max(0.015 + r * 1.1, capBottom + r * 0.6 - Math.max(0, x) * 0.35);
			const bot = Math.min(coreTop(x) + r * 0.3, dims.depth - 0.1);
			const d = top + random() * Math.max(0.05, bot - top);
			p.set(x, -d, zf - r * 0.35);
			e.set(random() * 6.28, random() * 6.28, random() * 6.28);
			q.setFromEuler(e);
			s.set(r * (0.9 + 0.25 * random()), r * (0.8 + 0.2 * random()), r);
			foam.setMatrixAt(i, m.compose(p, q, s));
		}
		foam.instanceMatrix.needsUpdate = true;
		// Crystals (plates and needles, a spread of sizes from below one
		// red-cell width to several, never uniform, none through the cap)
		// and a few calcium specks (1-30 cm), inside the core only.
		const kinds = minerals.geometry.attributes.aKind;
		for (let i = 0; i < capacityMin; i++) {
			const calcium = i % 9 === 4;
			kinds.setX(i, calcium ? 1 : 0);
			const x = -hw + 0.12 + random() * (dims.width - 0.24);
			const ct = coreTop(x);
			const room = dims.depth - 0.08 - ct;
			const d = ct + 0.06 + random() * Math.max(0.02, room - 0.06);
			const size = SIZES.rbcDiameter * (0.3 + 2.2 * Math.pow(random(), 2.5));
			if (calcium) {
				const c = 0.02 + random() * 0.08;
				s.set(c, c * (0.6 + random() * 0.5), c * (0.7 + random() * 0.4));
			} else if (random() < 0.45) s.set(size, size * 0.04, size * (0.5 + random() * 0.4)); // plate
			else s.set(size * 1.2, size * 0.05, size * 0.06); // needle
			// Mostly inside the paste: a crystal shows where the cut meets it.
			p.set(x, -d, zf - size * (0.25 + 0.3 * random()));
			e.set(random() * 6.28, random() * 6.28, random() * 6.28);
			q.setFromEuler(e);
			minerals.setMatrixAt(i, m.compose(p, q, s));
		}
		kinds.needsUpdate = true;
		minerals.instanceMatrix.needsUpdate = true;
	}
	block.setState(
		o.state ||
			(isWindow
				? { capThicknessM: 1.1, coreTopM: 1.12, coreTilt: -0.05, disorder: 0.6, foam: 1, crystals: 1, dots: 1 }
				: { capThicknessM: 0, coreTopM: Infinity, streak: 0.8, dots: 0.7, disorder: 0.4 }),
	);
	// Suggested pose in the seat frame (E = 0, 1.2, 0): A.4 (b).
	group.userData.suggestedPose = isWindow
		? { position: [0, 2.55, -4.5], rotationX: 0, note: 'A.4 (b) window block: lining 4.5 m ahead at +17 degrees, cut face square to E, lower edge near -2 degrees (it fills the height of the world window)' }
		: { position: [0, 1.05, -3.0], rotationX: (30 * Math.PI) / 180, note: 'A.4 (b) cell block: 3.0 m ahead, its lining tilted 30 degrees towards E so lining and cut face are both seen' };
	return block;
}

/** Applies a block's suggested pose (seat frame) to its group. */
export function placeLiftedBlock(block, origin = new THREE.Vector3()) {
	const pose = block.group.userData.suggestedPose;
	block.group.position.fromArray(pose.position).add(origin);
	block.group.rotation.set(pose.rotationX, 0, 0);
	block.group.updateMatrixWorld(true);
}

/**
 * The shallow wall window cut into the floor wall inside WT (S2-01,
 * S2-04; A.4 table, D.6 a): TRUE depth 0.77 m (no WT sight line sees
 * deeper), x along the stream -1.2..1.2, arc 4.4..6.0 m ahead. Two
 * children, never both visible: `_Cut` (the pit: far face, two side faces,
 * floor; the section material) and `_Lid` (the lining over it, drawn with
 * the WALL's own material, so the closed state is the wall itself).
 * Opening is a still swap under a world fade (D.6 item 3). Requires the
 * wall built with `cutouts: [WALL_WINDOW_RECT]`.
 *
 * @param {object} o
 * @param {object} o.textures
 * @param {THREE.Texture} o.paving
 * @param {THREE.Texture} o.pavingDisordered
 * @param {THREE.Material} o.wallMaterial   createWall().material
 * @param {object} [o.state]
 */
export function createWallWindow(o) {
	const r = WALL_WINDOW_RECT;
	const depth = WALL_WINDOW_DEPTH;
	const group = new THREE.Group();
	group.name = 'Artery_WallWindow';
	group.userData.exaggeration = 'cutaway'; // X-09 "cut open"
	const material = createTissueMaterial({
		kind: 'section',
		textures: o.textures,
		paving: o.paving,
		pavingDisordered: o.pavingDisordered,
		name: 'Bio_Tissue_section_wallWindow',
		doubleSide: true,
	});
	material.uniforms.uTicks.value.set(r.x0 + 0.04, 0.07, 0.25, TICK);
	const sink = createSink();
	const P = [0, 0, 0];
	const N = [0, 0, 0];
	const at = (x, s, h) => wallPoint(x, s, h, [0, 0, 0]);
	const cols = 30;
	const rows = 10;
	const span = r.x1 - r.x0;
	// Far face at s1, facing back towards the seat (-forward = +Z-ish).
	sink.grid(cols, rows, (i, j) => {
		const x = r.x0 + (span * i) / cols;
		const d = (depth * j) / rows;
		const p = at(x, r.s1, -d);
		wallNormal(r.s1, N);
		// forward tangent at s1 is (0, sin, -cos); the face looks back: +(0, -sin, cos)
		const th = r.s1 / R_LUMEN;
		return [p, [0, -Math.sin(th), Math.cos(th)], [x, d, 0, Math.min(d, x - r.x0, r.x1 - x)]];
	}, true);
	// Floor of the pit (face 0 at full depth, seen from above: the layer
	// colour of that depth).
	const fr = 8;
	sink.grid(cols, fr, (i, k) => {
		const x = r.x0 + (span * i) / cols;
		const s = r.s0 + ((r.s1 - r.s0) * k) / fr;
		const p = at(x, s, -depth);
		wallNormal(s, N);
		return [p, [N[0], N[1], N[2]], [x, depth, 0, 1]];
	});
	// Side faces at x0 (normal +X) and x1 (normal -X).
	for (const [x, nx] of [[r.x0, 1], [r.x1, -1]]) {
		sink.grid(fr, rows, (k, j) => {
			const s = r.s0 + ((r.s1 - r.s0) * k) / fr;
			const d = (depth * j) / rows;
			return [at(x, s, -d), [nx, 0, 0], [s, d, 0, Math.min(d, r.s1 - s)]];
		}, nx < 0);
	}
	const cut = new THREE.Mesh(sink.build(), material);
	cut.name = 'Artery_WallWindow_Cut';
	group.add(cut);
	// Lid: the wall surface over the rect, with the wall's attributes.
	const lidPos = [];
	const lidNor = [];
	const lidWall = [];
	const lidIdx = [];
	const lc = 6;
	const lr = 4;
	for (let k = 0; k <= lr; k++)
		for (let i = 0; i <= lc; i++) {
			const x = r.x0 + (span * i) / lc;
			const s = r.s0 + ((r.s1 - r.s0) * k) / lr;
			wallPoint(x, s, 0, P);
			wallNormal(s, N);
			lidPos.push(P[0], P[1], P[2]);
			lidNor.push(N[0], N[1], N[2]);
			lidWall.push(x, s);
		}
	for (let k = 0; k < lr; k++)
		for (let i = 0; i < lc; i++) {
			const a = k * (lc + 1) + i;
			lidIdx.push(a, a + 1, a + lc + 1, a + 1, a + lc + 2, a + lc + 1);
		}
	const lidGeo = new THREE.BufferGeometry();
	lidGeo.setAttribute('position', new THREE.Float32BufferAttribute(lidPos, 3));
	lidGeo.setAttribute('normal', new THREE.Float32BufferAttribute(lidNor, 3));
	lidGeo.setAttribute('aWall', new THREE.Float32BufferAttribute(lidWall, 2));
	lidGeo.setIndex(lidIdx);
	const lid = new THREE.Mesh(lidGeo, o.wallMaterial);
	lid.name = 'Artery_WallWindow_Lid';
	group.add(lid);
	const win = {
		group,
		cut,
		lid,
		material,
		/** Still swap (under a world fade): open shows the cut. */
		setOpen(open) {
			cut.visible = !!open;
			lid.visible = !open;
		},
		setState(state) {
			setSectionState(material, state);
		},
		stats() {
			return {
				cut: cut.geometry.index.count / 3,
				lid: lid.geometry.index.count / 3,
				draws: 1,
			};
		},
	};
	win.setState(o.state || { dots: 0.4, streak: 0, disorder: 0.3 });
	win.setOpen(false);
	return win;
}

/**
 * The player's white cell of S2-04, ONE CPU-moved hero from monocyte to
 * foam cell (ART D.8; S1 F.2 "Monocyte to foam cell"), and its lipid
 * droplets. Names: `Cell_Macrophage_Hero` (the cell, 1,280 triangles) and
 * `Cell_Macrophage_Droplets` (16 instanced Lipid Yellow balls, 80
 * triangles each; 4 for the swallows aimed at by the student, 12 for the
 * followers). The scene / sim moves `hero.mesh` (position, rotation) and
 * the droplets (`setDroplet`); this module only shapes and colours.
 *
 * `setState({ foam, lobes, squeeze, droplets })`:
 *   foam     0 monocyte (8 um, Leuko Pearl, folded) -> 1 foam cell (about
 *            3 red-cell widths, art estimate F-084; Foam Butter, bubbles);
 *            the player's cell grows by a step per droplet (0.25 each)
 *   lobes    0-1: three or four slow broad lobes (macrophage)
 *   squeeze  0-1: flattened against the lining / squeezing at a seam
 * The hero material is `tissue-material.js` kind 'macrophage' (no glow, no
 * dye colour; D.8 wrong-if list).
 */
export function createMacrophageHero(o) {
	const geometry = new THREE.IcosahedronGeometry(1, 7); // 1,280 triangles (D.8 item 5)
	geometry.deleteAttribute('uv');
	const material = createTissueMaterial({ kind: 'macrophage', textures: o.textures, ruffle: o.ruffle });
	const uniforms = {
		uFoam: { value: 0 },
		uLobes: { value: 0 },
		uSqueeze: { value: 0 },
	};
	const r0 = SIZES.monocyte / 2;
	const r1 = (3 * SIZES.rbcDiameter) / 2;
	material.onBeforeCompile = (shader) => {
		Object.assign(shader.uniforms, uniforms);
		shader.vertexShader = shader.vertexShader
			.replace(
				'#include <bio_motion_pars_vertex>',
				'uniform float uFoam;\nuniform float uLobes;\nuniform float uSqueeze;\n#include <bio_motion_pars_vertex>',
			)
			.replace(
				'#include <bio_motion_vertex>',
				`{
		vec3 d = normalize( position );
		float lobe = 0.55 * sin( 2.1 * d.x + 0.4 ) * cos( 1.7 * d.z ) + 0.45 * sin( 3.0 * d.y + 1.3 * d.x );
		float r = mix( ${r0.toFixed(4)}, ${r1.toFixed(4)}, uFoam ) * ( 1.0 + 0.14 * uLobes * lobe );
		bioPos = d * r;
		bioNormal = d; // the lobes are broad: the sphere normal is close enough
		bioVar.y = 1.0 - 0.45 * uSqueeze;
	}
#include <bio_motion_vertex>`,
			);
	};
	material.customProgramCacheKey = () => 'bio-macrophage-hero';
	const mesh = new THREE.Mesh(geometry, material);
	mesh.name = 'Cell_Macrophage_Hero';
	mesh.userData.exaggeration = 'art-estimate'; // foam-cell size, X-12
	const dropMat = createTissueMaterial({ kind: 'lipid', textures: o.textures });
	const dropGeo = new THREE.IcosahedronGeometry(1, 1);
	dropGeo.deleteAttribute('uv');
	const droplets = new THREE.InstancedMesh(dropGeo, dropMat, 16);
	droplets.name = 'Cell_Macrophage_Droplets';
	droplets.frustumCulled = false;
	droplets.count = 0;
	const m = new THREE.Matrix4();
	const q = new THREE.Quaternion();
	const v = new THREE.Vector3();
	const s = new THREE.Vector3();
	return {
		mesh,
		droplets,
		material,
		uniforms,
		setState(st) {
			uniforms.uFoam.value = st.foam ?? uniforms.uFoam.value;
			uniforms.uLobes.value = st.lobes ?? uniforms.uLobes.value;
			uniforms.uSqueeze.value = st.squeeze ?? uniforms.uSqueeze.value;
			material.uniforms.uFoamMix.value = Math.min(1, (st.foam ?? uniforms.uFoam.value) * 1.15);
			if (st.droplets !== undefined) droplets.count = st.droplets;
		},
		/** Droplet i at a position (array, mesh space) with diameter d
		 *  (7-8 cm for the swallows: large enough to aim at, RU-11). No
		 *  allocation. */
		setDroplet(i, p, d = 0.075) {
			v.set(p[0], p[1], p[2]);
			s.set(d / 2, d / 2, d / 2);
			droplets.setMatrixAt(i, m.compose(v, q, s));
			droplets.instanceMatrix.needsUpdate = true;
		},
		stats() {
			return { hero: geometry.attributes.position.count / 3, droplets: droplets.count * 80, draws: 1 + (droplets.count ? 1 : 0) };
		},
	};
}
