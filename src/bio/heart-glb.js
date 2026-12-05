/**
 * @file The baked Blender heart (experiments E-001 .. E-003, T-007, D-028,
 * D-029, D-032; owner: cell-lookdev-artist): built by headless Blender
 * scripts (`tools/blender/heart_bake.py` on `tools/blender/heart.py`),
 * loaded from `assets/models/heart-e003.glb` (default) and drawn by the SAME
 * program as the procedural hearts (`Bio_HeartModel`, src/bio/heart-model.js).
 * The E-001 file (heart-u01.glb, no maps) was removed under D-032; its
 * attribute layout (`_ABAND`, stored normals) is still decoded for files
 * written by heart.py alone.
 *
 * `createHeartModelsGLB(url?)` resolves to the same API as
 * `createHeartModels()` (two hearts, one shared geometry, two material
 * instances, the same states, overlay, scar, spots, locator, cut and
 * dissolve). Only the geometry differs; it is in the heart frame of
 * heart-model.js (apex at the origin, long axis +Y, +X the patient's left,
 * +Z front; metres at 3x) with the same attribute layout:
 *   color  vec4 territory weights (R LAD beyond the plaque, G circumflex,
 *          B right coronary, A atria)
 *   aBand  vec4 (band code, occlusion, fat share, scar surface weight)
 * The GLB stores them quantized (KHR_mesh_quantization: SHORT positions
 * and normals, UNSIGNED_BYTE colour and band); this file dequantizes the
 * positions into the rest-pose heart frame the vertex shader expects and
 * decodes the band attribute once at load (no per-frame work).
 *
 * Loader: the bundled three/addons GLTFLoader (already in the main chunk
 * through src/render/warmup.js); no Draco or meshopt decoder.
 *
 * Experiment E-002 (D-029, D-030): `tools/blender/heart_bake.py` writes
 * `assets/models/heart-e002.glb` WITHOUT stored normals (computed here,
 * welded by quantized position and area weighted: the algorithm the bake
 * used, so the baked maps match) and with TEXCOORD_0, plus two maps named in
 * the scene extras (`maps.a` albedo + occlusion, `maps.n` object-space
 * normal). `createHeartModelsGLB(url)` loads them and switches the shared
 * program's uniform gate (`uMapOn`); no new program.
 *
 * Experiment E-003 (D-032, bio E-002 review H1-H7): the same contract; the
 * scene extras add `avoid` (the visible vein centrelines and D1-D3, radius
 * per line) so the fragment spots keep clear of them (bio H3 b), and `pose`
 * (the upright presentation the owner asked for: the heart frame turned by
 * the stand tilt, then pitched apex-forward). D-034 follow-up: the continued
 * great vessels end in clean cut ends (wall ring + matte cap, as an
 * anatomical model), no longer in a dithered fade; the program's fade path
 * (COLOR_0.r on the vessel band, heart-model.js) stays for `--vend fade`
 * bakes and reads 0 on the shipped file.
 */
import * as THREE from 'three';

import { HEART, HEART_LAYOUT, HEART_PHASE, HEART_STATES, createHeartMaterial, seedHeartSpots } from './heart-model.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const DEG = Math.PI / 180;
/** Exaggeration hooks of the baked hearts (X-27, X-31; X-28 only painted). */
const HOOKS_NATURAL = Object.freeze(['other-magnification', 'model-animation']);
const HOOKS_PAINTED = Object.freeze(['other-magnification', 'clarity-tint', 'model-animation']);

/** E-003: the current baked heart (GLB + two maps beside it). */
export const HEART_E003_URL = 'assets/models/heart-e003.glb';
/** Served path of the current baked heart (webpack copies src/assets). */
export const HEART_GLB_URL = HEART_E003_URL;
/** E-003, stand version (pitch 0, capped vessel stubs) for the stand-vs-
 *  upright sheet; dev only (DEV_ONLY_ASSETS). */
export const HEART_E003S_URL = 'assets/models/heart-e003s.glb';
/** E-002: the previous baked heart, kept for the A/B sheets; dev only
 *  (DEV_ONLY_ASSETS in webpack.config.cjs: not in the production build). */
export const HEART_E002_URL = 'assets/models/heart-e002.glb';

/**
 * Vertex normals welded by IDENTICAL quantized position, area weighted (the
 * sum of unnormalized face normals): the same algorithm as
 * tools/blender/heart_bake.py runtime_normals(), so the baked maps fit.
 */
function weldedNormals(qpos, pos, index) {
	const n = pos.count;
	const group = new Int32Array(n);
	const keyOf = new Map();
	for (let i = 0; i < n; i++) {
		const k = (Math.round(qpos.getX(i) * 32767) + 32768) * 4294967296 + (Math.round(qpos.getY(i) * 32767) + 32768) * 65536 + (Math.round(qpos.getZ(i) * 32767) + 32768);
		let g = keyOf.get(k);
		if (g === undefined) {
			g = keyOf.size;
			keyOf.set(k, g);
		}
		group[i] = g;
	}
	const acc = new Float64Array(keyOf.size * 3);
	const p = pos.array;
	const idx = index.array;
	for (let t = 0; t < idx.length; t += 3) {
		const a = idx[t] * 3;
		const b = idx[t + 1] * 3;
		const c = idx[t + 2] * 3;
		// (c - b) x (a - b), as three.js computeVertexNormals
		const cbx = p[c] - p[b];
		const cby = p[c + 1] - p[b + 1];
		const cbz = p[c + 2] - p[b + 2];
		const abx = p[a] - p[b];
		const aby = p[a + 1] - p[b + 1];
		const abz = p[a + 2] - p[b + 2];
		const nx = cby * abz - cbz * aby;
		const ny = cbz * abx - cbx * abz;
		const nz = cbx * aby - cby * abx;
		for (let k = 0; k < 3; k++) {
			const g = group[idx[t + k]] * 3;
			acc[g] += nx;
			acc[g + 1] += ny;
			acc[g + 2] += nz;
		}
	}
	const out = new Float32Array(n * 3);
	for (let i = 0; i < n; i++) {
		const g = group[i] * 3;
		const l = Math.hypot(acc[g], acc[g + 1], acc[g + 2]) || 1;
		out[i * 3] = acc[g] / l;
		out[i * 3 + 1] = acc[g + 1] / l;
		out[i * 3 + 2] = acc[g + 2] / l;
	}
	return new THREE.BufferAttribute(out, 3);
}

/** Plain Float32 attribute from a (possibly normalized, interleaved) one. */
function toFloat(attr, map) {
	const n = attr.count;
	const out = new Float32Array(n * 3);
	for (let i = 0; i < n; i++) {
		out[i * 3] = map(attr.getX(i), 0);
		out[i * 3 + 1] = map(attr.getY(i), 1);
		out[i * 3 + 2] = map(attr.getZ(i), 2);
	}
	return new THREE.BufferAttribute(out, 3);
}

/** A loaded GLB mesh -> a BufferGeometry in the heart frame. */
function heartGeometry(mesh, name) {
	const src = mesh.geometry;
	const t = mesh.position;
	const s = mesh.scale;
	const g = new THREE.BufferGeometry();
	g.setAttribute(
		'position',
		toFloat(src.attributes.position, (v, k) => v * s.getComponent(k) + t.getComponent(k)),
	);
	g.setIndex(new THREE.BufferAttribute(src.index.array.slice(), 1));
	if (src.attributes.normal) g.setAttribute('normal', toFloat(src.attributes.normal, (v) => v));
	else g.setAttribute('normal', weldedNormals(src.attributes.position, g.attributes.position, g.index));
	if (src.attributes.uv) {
		const uv = src.attributes.uv;
		const a = new Uint16Array(uv.count * 2);
		for (let i = 0; i < uv.count; i++) {
			a[i * 2] = Math.round(uv.getX(i) * 65535);
			a[i * 2 + 1] = Math.round(uv.getY(i) * 65535);
		}
		g.setAttribute('uv', new THREE.BufferAttribute(a, 2, true));
	}
	// territory weights: keep the compact normalized bytes (vec4)
	const col = src.attributes.color;
	g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(col.array), 4, true));
	// band (code, occlusion, fat share, scar weight). E-001: `_ABAND` bytes
	// (x code as is, y z w / 255). E-002: `_BAND16`, one unsigned short in
	// the position's padding: bits 0-2 code, 3-8 occlusion ((v / 63) * 0.7
	// + 0.3), 9-15 scar / 127; the fat share lives in the albedo map
	const band = new Float32Array(src.attributes.position.count * 4);
	const w16 = src.attributes._band16;
	const b = src.attributes._aband;
	for (let i = 0; i < band.length / 4; i++) {
		if (w16) {
			const v = w16.getX(i);
			band[i * 4] = v & 7;
			band[i * 4 + 1] = ((v >> 3) & 63) / 63 * 0.7 + 0.3;
			band[i * 4 + 2] = 0;
			band[i * 4 + 3] = (v >> 9) / 127;
		} else {
			band[i * 4] = b.getX(i);
			band[i * 4 + 1] = b.getY(i) / 255;
			band[i * 4 + 2] = b.getZ(i) / 255;
			band[i * 4 + 3] = b.getW(i) / 255;
		}
	}
	g.setAttribute('aBand', new THREE.BufferAttribute(band, 4));
	g.computeBoundingBox();
	g.computeBoundingSphere();
	// room for the beat (base descent, twist), as heart-model.js
	g.boundingSphere.radius += 0.04;
	g.name = name;
	src.dispose();
	return g;
}

const cache = new Map();

/** The LAD centreline (heart frame) for the fragment-spot rule: from the
 *  scene extras (E-002) or, for older files, the locator point only. */
function ladFrom(extras) {
	const out = [];
	const a = extras.lad;
	if (a && a.length >= 3) for (let i = 0; i + 2 < a.length; i += 3) out.push(new THREE.Vector3(a[i], a[i + 1], a[i + 2]));
	else if (extras.plaque) out.push(new THREE.Vector3().fromArray(extras.plaque));
	return out;
}

/** E-003: the vessels the spots keep clear of ([{ name, r, points }], heart frame). */
function avoidFrom(extras) {
	return (extras.avoid || []).map((a) => {
		const points = [];
		for (let i = 0; i + 2 < a.p.length; i += 3) points.push(new THREE.Vector3(a.p[i], a.p[i + 1], a.p[i + 2]));
		return { name: a.n, r: a.r, points };
	});
}

/** The two E-002 maps (albedo with the fine cavity, sRGB; object-space normal, linear);
 *  never flipped (glTF UVs), mipmapped, uploaded before the session. */
function loadMaps(url, maps) {
	const base = url.slice(0, url.lastIndexOf('/') + 1);
	const loader = new THREE.TextureLoader();
	const one = (file, srgb) =>
		loader.loadAsync(base + file).then((t) => {
			t.flipY = false;
			t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
			t.generateMipmaps = true;
			t.minFilter = THREE.LinearMipmapLinearFilter;
			t.magFilter = THREE.LinearFilter;
			t.name = `Heart_Map_${srgb ? 'A' : 'N'}`;
			t.needsUpdate = true;
			return t;
		});
	return Promise.all([one(maps.a, true), one(maps.n, false)]);
}

/**
 * Fetch and decode the GLB once per session and URL. Resolves to `{
 * geometry, slice, plaque, plaqueN, centre, size, spots, bytes, extras,
 * maps }` (maps: [albedo, normal] textures, or null without maps).
 */
export function loadHeartGeometryGLB(url = HEART_GLB_URL) {
	if (cache.has(url)) return cache.get(url);
	const shared = fetch(url)
		.then((res) => {
			if (!res.ok) throw new Error(`heart-glb: ${url} HTTP ${res.status}`);
			return res.arrayBuffer();
		})
		.then((buffer) =>
			new GLTFLoader().parseAsync(buffer, '').then((gltf) => {
				let body = null;
				let cut = null;
				gltf.scene.traverse((o) => {
					if (!o.isMesh) return;
					if (o.name === 'Heart_Geometry') body = o;
					if (o.name === 'Heart_Slice_Geometry') cut = o;
				});
				if (!body || !cut) throw new Error('heart-glb: meshes Heart_Geometry / Heart_Slice_Geometry missing');
				const extras = gltf.scene.userData || {};
				const geometry = heartGeometry(body, 'Heart_Geometry');
				const slice = heartGeometry(cut, 'Heart_Slice_Geometry');
				for (const o of [body, cut]) if (o.material && o.material.dispose) o.material.dispose();
				const box = geometry.boundingBox;
				const maps = extras.maps ? loadMaps(url, extras.maps) : Promise.resolve(null);
				return maps.then((textures) => ({
					geometry,
					slice,
					plaque: new THREE.Vector3().fromArray(extras.plaque || [0, 0, 0]),
					plaqueN: new THREE.Vector3().fromArray(extras.plaqueN || [0, 0, 1]).normalize(),
					centre: box.getCenter(new THREE.Vector3()),
					size: box.getSize(new THREE.Vector3()),
					spots: seedHeartSpots(geometry, ladFrom(extras), avoidFrom(extras)),
					bytes: buffer.byteLength,
					extras,
					maps: textures,
				}));
			}),
		);
	cache.set(url, shared);
	return shared;
}

/**
 * One heart on its stand pose: the same code as heart-model.js
 * createHeart() (side -1 healthy, student's left; +1 the grandfather's).
 */
function createHeart(name, side, geo) {
	const L = HEART_LAYOUT;
	const group = new THREE.Group();
	group.name = name;
	const yaw = side * L.yaw * DEG;
	const d = L.distance;
	group.position.set(Math.sin(yaw) * d, L.eye[1] + Math.tan(L.elevation * DEG) * d, -Math.cos(yaw) * d);
	const pose = new THREE.Group();
	pose.name = `${name}_Pose`;
	// E-003 upright presentation: the GLB names the pose its great vessels
	// were authored for (extras.pose: tilt about z, then pitch apex-forward
	// about x); the stand files have pitch 0
	const pitch = (geo.extras.pose && geo.extras.pose.pitchDeg) || 0;
	pose.rotation.set(-pitch * DEG, -yaw - L.showLeftBorder * DEG, L.tilt * DEG, 'YXZ');
	group.add(pose);
	const material = createHeartMaterial();
	const mesh = new THREE.Mesh(geo.geometry, material);
	mesh.name = `${name}_Model`;
	mesh.position.copy(geo.centre).negate();
	// ART_BIBLE X-28 (bio E-002 H10, D-034): the baked arteries are their
	// natural pale red and the veins are drawn (dark red-plum), so nothing is
	// tinted or omitted at rest; `clarity-tint` joins only while Coronary
	// Paint is on (setArteryPaint > 0), and the step must show its label
	mesh.userData.exaggeration = HOOKS_NATURAL;
	mesh.userData.magnification = HEART.magnification;
	mesh.userData.source = geo.maps ? `tools/blender/heart_bake.py (${(geo.extras.source || '').includes('E-003') ? 'E-003' : 'E-002'})` : 'tools/blender/heart.py';
	pose.add(mesh);
	const slice = new THREE.Mesh(geo.slice, material);
	slice.name = `${name}_Slice`;
	slice.position.copy(mesh.position);
	slice.visible = false;
	pose.add(slice);
	const locator = new THREE.Object3D();
	locator.name = `${name}_Locator`;
	locator.position.copy(geo.plaque).add(mesh.position);
	pose.add(locator);
	const u = material.uniforms;
	if (geo.maps) {
		u.uMapA.value = geo.maps[0];
		u.uMapN.value = geo.maps[1];
		u.uMapOn.value = 1;
	}
	u.uLocator.value.set(geo.plaque.x, geo.plaque.y, geo.plaque.z, 0.02);
	u.uLocatorN.value.copy(geo.plaqueN);
	geo.spots.forEach((s, i) => u.uSpots.value[i].copy(s));
	if (geo.spots.length < 3) for (let i = geo.spots.length; i < 3; i++) u.uSpots.value[i].set(0, -9, 0, 0);
	const restRotation = pose.quaternion.clone();
	const cutQuaternion = (() => {
		const toEye = new THREE.Vector3(...L.eye).sub(group.position).normalize();
		return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), toEye);
	})();
	const api = {
		group,
		pose,
		mesh,
		slice,
		material,
		locator,
		/** apex-forward pitch of this file's presentation (degrees) */
		pitch,
		state: 'rest',
		setState(state) {
			const s = HEART_STATES[state];
			if (!s) throw new Error(`heart: unknown state "${state}"`);
			u.uContract.value.fromArray(s.contract);
			u.uScar.value = s.scar;
			u.uOverlay.value.y = s.overlayMode;
			api.state = state;
		},
		setOverlay(level, mode) {
			u.uOverlay.value.x = level;
			if (mode) u.uOverlay.value.y = mode;
		},
		setContract(r, g = 1, b = 1, a = 1) {
			u.uContract.value.set(r, g, b, a);
		},
		setScar(v) {
			u.uScar.value = v;
		},
		setSpots(on) {
			u.uSpotsOn.value = on ? 1 : 0;
		},
		setLocator(on) {
			u.uLocatorOn.value = on ? 1 : 0;
		},
		setCut(on, posed = true) {
			u.uCut.value.x = on ? 1 : 0;
			slice.visible = !!on;
			pose.quaternion.copy(on && posed ? cutQuaternion : restRotation);
		},
		setDissolve(v) {
			u.uDissolve.value = v;
		},
		/** E-002 maps only: 0 natural artery colour .. 1 Coronary Paint
		 *  (X-28 TINT) for steps that ask the student to find the arteries;
		 *  ONLY with a visible label (bio E-002 H10): the hook reads
		 *  `clarity-tint` while it is above 0 (no allocation). */
		setArteryPaint(v) {
			u.uArteryPaint.value = v;
			mesh.userData.exaggeration = v > 0 ? HOOKS_PAINTED : HOOKS_NATURAL;
		},
	};
	return api;
}

/**
 * The two hearts from the Blender GLB: resolves to the API of
 * heart-model.js createHeartModels() plus `bytes` (GLB size) and `source`.
 * Both read HEART_PHASE (written once per frame by the cycle driver).
 */
export function createHeartModelsGLB(url = HEART_GLB_URL) {
	return loadHeartGeometryGLB(url).then((geo) => {
		const healthy = createHeart('Heart_Healthy', -1, geo);
		const patient = createHeart('Heart_Patient', 1, geo);
		const group = new THREE.Group();
		group.name = 'Heart_Root';
		group.add(healthy.group, patient.group);
		return {
			group,
			healthy,
			patient,
			geometry: geo.geometry,
			sliceGeometry: geo.slice,
			phase: HEART_PHASE,
			spots: geo.spots,
			size: geo.size.clone(),
			bytes: geo.bytes,
			source: geo.maps ? 'tools/blender/heart_bake.py' : 'tools/blender/heart.py',
			stats() {
				return {
					triangles: geo.geometry.index.count / 3,
					sliceTriangles: geo.slice.index.count / 3,
					vertices: geo.geometry.attributes.position.count,
					draws: 2 + (healthy.slice.visible ? 1 : 0) + (patient.slice.visible ? 1 : 0),
					programs: ['Bio_HeartModel'],
					spots: geo.spots.length,
					sizeM: geo.size.toArray().map((x) => +x.toFixed(3)),
					glbBytes: geo.bytes,
					maps: geo.maps ? geo.maps.map((t) => `${t.image.width}x${t.image.height}`) : null,
				};
			},
		};
	});
}
