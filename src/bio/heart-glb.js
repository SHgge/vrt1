/**
 * @file Experiment E-001 (T-007, D-028; owner: cell-lookdev-artist): the
 * heart modelled by a headless Blender script (`tools/blender/heart.py`),
 * loaded from `assets/models/heart-u01.glb` and drawn by the SAME program
 * as the procedural hearts (`Bio_HeartModel`, src/bio/heart-model.js).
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
 */
import * as THREE from 'three';

import { HEART, HEART_LAYOUT, HEART_PHASE, HEART_STATES, createHeartMaterial } from './heart-model.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { seededRandom } from './noise.js';

const DEG = Math.PI / 180;

/** Served path of the generated model (webpack copies src/assets). */
export const HEART_GLB_URL = 'assets/models/heart-u01.glb';

/** Same values as heart-model.js (band code of the muscle, hatch spacing). */
const BAND_MUSCLE = 0;
const HATCH_SPACING = 0.028;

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
	g.setAttribute('normal', toFloat(src.attributes.normal, (v) => v));
	// territory weights: keep the compact normalized bytes (vec4)
	const col = src.attributes.color;
	g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(col.array), 4, true));
	// band: x code as is, y z w bytes / 255
	const b = src.attributes._aband;
	const band = new Float32Array(b.count * 4);
	for (let i = 0; i < b.count; i++) {
		band[i * 4] = b.getX(i);
		band[i * 4 + 1] = b.getY(i) / 255;
		band[i * 4 + 2] = b.getZ(i) / 255;
		band[i * 4 + 3] = b.getW(i) / 255;
	}
	g.setAttribute('aBand', new THREE.BufferAttribute(band, 4));
	g.setIndex(new THREE.BufferAttribute(src.index.array.slice(), 1));
	g.computeBoundingBox();
	g.computeBoundingSphere();
	// room for the beat (base descent, twist), as heart-model.js
	g.boundingSphere.radius += 0.04;
	g.name = name;
	src.dispose();
	return g;
}

/** The fragment spots: the algorithm of heart-model.js seedSpots(). */
function seedSpots(g) {
	const pos = g.attributes.position;
	const col = g.attributes.color;
	const band = g.attributes.aBand;
	const dir = new THREE.Vector3(0.71, 0.71, 0).normalize();
	const cand = [];
	const v = new THREE.Vector3();
	for (let i = 0; i < pos.count; i++) {
		if (band.getX(i) !== BAND_MUSCLE || col.getX(i) < 0.85) continue;
		v.fromBufferAttribute(pos, i);
		if (v.z < 0.03 || v.y < 0.04) continue;
		const d = dir.dot(v) / HATCH_SPACING;
		if (Math.abs(d - Math.round(d)) * HATCH_SPACING > 0.0012) continue;
		cand.push(v.clone());
	}
	const rnd = seededRandom(1907);
	const out = [];
	for (let tries = 0; tries < 400 && out.length < 3 && cand.length; tries++) {
		const c = cand[Math.floor(rnd() * cand.length)];
		if (out.every((o) => o.distanceTo(c) > 0.055)) out.push(c);
	}
	return out.map((c) => new THREE.Vector4(c.x, c.y, c.z, 0.011));
}

let shared = null;

/**
 * Fetch and decode the GLB once per session. Resolves to `{ geometry,
 * slice, plaque, plaqueN, centre, size, spots, bytes, extras }`.
 */
export function loadHeartGeometryGLB(url = HEART_GLB_URL) {
	if (shared) return shared;
	shared = fetch(url)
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
				return {
					geometry,
					slice,
					plaque: new THREE.Vector3().fromArray(extras.plaque || [0, 0, 0]),
					plaqueN: new THREE.Vector3().fromArray(extras.plaqueN || [0, 0, 1]).normalize(),
					centre: box.getCenter(new THREE.Vector3()),
					size: box.getSize(new THREE.Vector3()),
					spots: seedSpots(geometry),
					bytes: buffer.byteLength,
					extras,
				};
			}),
		);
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
	pose.rotation.set(0, -yaw - L.showLeftBorder * DEG, L.tilt * DEG, 'YXZ');
	group.add(pose);
	const material = createHeartMaterial();
	const mesh = new THREE.Mesh(geo.geometry, material);
	mesh.name = `${name}_Model`;
	mesh.position.copy(geo.centre).negate();
	mesh.userData.exaggeration = ['other-magnification', 'clarity-tint', 'omitted', 'model-animation'];
	mesh.userData.magnification = HEART.magnification;
	mesh.userData.source = 'tools/blender/heart.py (E-001)';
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
			source: 'tools/blender/heart.py',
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
				};
			},
		};
	});
}
