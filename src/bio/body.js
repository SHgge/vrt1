/**
 * @file The transparent standing body of Update 02 (T-008 Wave B; owner:
 * cell-lookdev-artist). ART_BIBLE V.2, V.9 (D-036, D-039, D-040); render V02
 * addendum B.3 (Bio_GlassShell key, draw ranges, renderOrder 105); FACTS
 * F-198 to F-201, F-204, F-210, F-211; bio round 2 R-10..R-12 and the D-040
 * re-ruling.
 *
 * `createBody()` resolves to ONE group `Body_Root` in the body frame of
 * body-u02.glb (metres, Y up, +Z the body's front = towards the student,
 * +X the body's LEFT = the student's right, soles at y 0):
 *   Body_Skin     the one blended mesh (lungs, kidneys, rib arcs 1-10 and the
 *                 breastbone outline, skin; index order = draw order),
 *                 `Bio_GlassShell`, renderOrder 105, draw range per level
 *   Body_Vessels  the swept tree (vessel-tree.js), `Bio_HeartModel` band 7
 *   Body_Heart    the E-003 heart at true size in its F-201 place, its
 *                 great-vessel stubs and coronary arteries showing their
 *                 blood (`uVesselBlood` 1), the LAD's blood column states
 * xr places / scales `Body_Root` per level (UI-151, UI-153); nothing here
 * moves it. Levels (`setLevel`, ONLY in a covered frame):
 *   'L0' body: everything; 'L1' chest: everything, far parts faded out round
 *   the chest, rib arcs softened over the heart (F-211 (4)); 'L2' LAD: the
 *   lungs only (skin, kidneys and ribs drawn away, X-34), the tree faded out
 *   beyond the heart's surroundings, the LAD's column drawn 1.8 x wide round
 *   the plaque place with the plaque as a pale sleeve round the narrowed red
 *   column (`Body_Heart_Model` exaggeration + 'enlarged'; bio to confirm);
 *   'hidden' (cutaway, rides, calm): the skin is not drawn (render V-R3), the
 *   tree and heart stay for the caller to hide.
 */
import * as THREE from 'three';

import { HEART_E003_URL, createHeartModelsGLB, loadHeartGeometryGLB } from './heart-glb.js';
import { setBioLightPreset, setRoomMood } from './lighting.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VESSEL_TABLE_META } from './vessel-table.js';
import { createGlassShellMaterial } from './glass-shell.js';
import { createVesselTree } from './vessel-tree.js';

const DEG = Math.PI / 180;

/** Served path of the body (webpack copies src/assets). */
export const BODY_GLB_URL = 'assets/models/body-u02.glb';

/** Per-level look values (design; xr owns every distance and factor). */
export const BODY_LEVELS = Object.freeze({
	L0: { range: 'all', focus: 0, ribsOverHeart: false, floorDeg: 0.15, ladWiden: 1 },
	L1: { range: 'all', focus: 0.42, ribsOverHeart: true, floorDeg: 0.15, ladWiden: 1 },
	// L2: the LAD's column drawn 1.8 x wide round the plaque place, the
	// plaque a pale sleeve round the narrowed red column (the narrowing reads
	// from the seat; 'enlarged' on Body_Heart_Model). ladSleeve 0 = the
	// column itself narrows (Wave B)
	L2: { range: 'lungs', focus: 0.24, ribsOverHeart: false, floorDeg: 0.15, ladWiden: 1.8, ladSleeve: 1 },
	hidden: { range: null, focus: 0, ribsOverHeart: false, floorDeg: 0.15, ladWiden: 1 },
});

/** Dev / sheet values of the LAD column (V.9.7, bio A-1): narrowing = the diameter share lost at the throat; the lesson drives the sim's createLadStory() instead (bindLad). */
export const LAD_STATES = Object.freeze({
	healthy: { narrowing: 0, plug: 0 },
	age45: { narrowing: 0.15, plug: 0 },
	today: { narrowing: 0.75, plug: 0 },
	blocked: { narrowing: 0.75, plug: 1 },
});

function fetchGLB(url) {
	return fetch(url)
		.then((r) => {
			if (!r.ok) throw new Error(`body: ${url} HTTP ${r.status}`);
			return r.arrayBuffer();
		})
		.then((buf) => new GLTFLoader().parseAsync(buf, '').then((gltf) => ({ gltf, bytes: buf.byteLength })));
}

/** The GLB mesh -> a geometry in the body frame (positions dequantised once,
 *  the int8 normals and the `_region` bytes kept compact). */
function skinGeometry(mesh) {
	const src = mesh.geometry;
	const pos = src.attributes.position;
	const out = new Float32Array(pos.count * 3);
	const s = mesh.scale;
	const t = mesh.position;
	for (let i = 0; i < pos.count; i++) {
		out[i * 3] = pos.getX(i) * s.x + t.x;
		out[i * 3 + 1] = pos.getY(i) * s.y + t.y;
		out[i * 3 + 2] = pos.getZ(i) * s.z + t.z;
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.BufferAttribute(out, 3));
	const n = src.attributes.normal;
	const nb = new Int8Array(n.count * 3);
	for (let i = 0; i < n.count; i++) {
		nb[i * 3] = Math.round(n.getX(i) * 127);
		nb[i * 3 + 1] = Math.round(n.getY(i) * 127);
		nb[i * 3 + 2] = Math.round(n.getZ(i) * 127);
	}
	g.setAttribute('normal', new THREE.BufferAttribute(nb, 3, true));
	const r = src.attributes._region;
	const rb = new Uint8Array(pos.count);
	if (r) for (let i = 0; i < pos.count; i++) rb[i] = r.getX(i);
	g.setAttribute('_region', new THREE.BufferAttribute(rb, 1));
	g.setIndex(new THREE.BufferAttribute(src.index.array.slice(), 1));
	g.computeBoundingBox();
	g.computeBoundingSphere();
	g.name = 'Body_Skin_Geometry';
	src.dispose();
	return g;
}

/**
 * Oxygen class of the heart's great-vessel vertices (bands 4, 5) into
 * aBand.z (1 oxygen-rich, 2 oxygen-poor) from the E-003 centrelines in the
 * body GLB's extras (heart.py's own lines), and the LAD's s (true metres
 * from the aortic root) into aBand.z of the LAD's coronary vertices
 * (band 3). Writes the shared heart geometry ONCE at load; inert on the
 * Update 01 route (uVesselBlood 0, LAD path off).
 */
function tagHeartGeometry(geo, lines, ladPolyline) {
	const g = geo.geometry;
	const pos = g.attributes.position;
	const band = g.attributes.aBand;
	const v = new THREE.Vector3();
	const L = lines.map((l) => {
		const pts = [];
		for (let i = 0; i + 2 < l.p.length; i += 3) pts.push(new THREE.Vector3(l.p[i], l.p[i + 1], l.p[i + 2]));
		return { cls: l.k === 'r' ? 1 : 2, pts, r: l.r };
	});
	const seg = new THREE.Line3();
	const q = new THREE.Vector3();
	const distTo = (pts, p) => {
		let best = Infinity;
		let at = 0;
		let acc = 0;
		for (let i = 1; i < pts.length; i++) {
			seg.set(pts[i - 1], pts[i]);
			const t = seg.closestPointToPointParameter(p, true);
			seg.at(t, q);
			const d = q.distanceTo(p);
			const l = pts[i].distanceTo(pts[i - 1]);
			if (d < best) {
				best = d;
				at = acc + t * l;
			}
			acc += l;
		}
		return [best, at];
	};
	let tagged = 0;
	let ladN = 0;
	for (let i = 0; i < pos.count; i++) {
		const b = band.getX(i);
		if (b !== 4 && b !== 5 && b !== 3) continue;
		v.fromBufferAttribute(pos, i);
		if (b === 3) {
			if (!ladPolyline.length) continue;
			const [d, at] = distTo(ladPolyline, v);
			if (d < 0.013) {
				band.setZ(i, 0.001 + at / 3);
				ladN++;
			}
			continue;
		}
		let best = Infinity;
		let cls = 0;
		for (const l of L) {
			const [d] = distTo(l.pts, v);
			const dn = d - l.r;
			if (dn < best) {
				best = dn;
				cls = l.cls;
			}
		}
		band.setZ(i, cls);
		tagged++;
	}
	band.needsUpdate = true;
	return { tagged, ladVertices: ladN };
}

/**
 * Load and build the body. Options: `heartUrl` (E-003), `twigs` (true).
 * @returns {Promise<object>} the body API (see the file comment)
 */
export function createBody(options = {}) {
	const t0 = performance.now();
	const heartUrl = options.heartUrl || HEART_E003_URL;
	// route V's room mood (D-054 (4); lighting.js ROOM_MOODS): this body is
	// route V's only, so the warmer key / cool fill never reach another route
	setRoomMood(options.mood || 'v4');
	return Promise.all([fetchGLB(options.url || BODY_GLB_URL), createHeartModelsGLB(heartUrl), loadHeartGeometryGLB(heartUrl)]).then(([{ gltf, bytes }, hearts, heartGeo]) => {
		let src = null;
		gltf.scene.traverse((o) => {
			if (o.isMesh && (o.name === 'Body_Skin' || o.name === 'Body_Shell')) src = o;
		});
		if (!src) throw new Error('body: mesh Body_Skin missing in the GLB');
		const extras = gltf.scene.userData || {};
		const ranges = extras.drawRanges || { all: [0, src.geometry.index.count] };
		const root = new THREE.Group();
		root.name = 'Body_Root';
		root.userData.exaggeration = ['see-through', 'omitted', 'model'];
		// skin (one blended layer, after every opaque object)
		const skinMat = createGlassShellMaterial();
		const skin = new THREE.Mesh(skinGeometry(src), skinMat);
		skin.name = 'Body_Skin';
		skin.renderOrder = 105;
		skin.userData.exaggeration = ['see-through', 'omitted'];
		skin.userData.source = 'tools/blender/body.py (E-004, MakeHuman hm08 CC0; T-008 inner parts)';
		skin.userData.drawRanges = ranges;
		root.add(skin);
		// vessel tree
		const tree = createVesselTree({ twigs: options.twigs !== false });
		root.add(tree.mesh);
		// heart in its place (E-004 fit; the same numbers the table assumes)
		const place = extras.heart || VESSEL_TABLE_META.heart;
		const heart = hearts.healthy;
		hearts.group.remove(hearts.patient.group);
		const hg = heart.group;
		hg.removeFromParent();
		hg.name = 'Body_Heart';
		hg.position.fromArray(place.position);
		hg.scale.setScalar(place.scale);
		heart.pose.rotation.set(-place.pitchDeg * DEG, 0, place.tiltDeg * DEG, 'YXZ');
		heart.mesh.name = 'Body_Heart_Model';
		heart.mesh.userData.exaggeration = ['model-animation'];
		heart.mesh.userData.magnification = 1;
		root.add(hg);
		const hu = heart.material.uniforms;
		hu.uVesselBlood.value = 1;
		const ladLine = [];
		const ext = heartGeo.extras || {};
		if (ext.lad) for (let i = 0; i + 2 < ext.lad.length; i += 3) ladLine.push(new THREE.Vector3(ext.lad[i], ext.lad[i + 1], ext.lad[i + 2]));
		const tags = tagHeartGeometry({ geometry: heart.mesh.geometry }, place.vessels || [], ladLine);
		// LAD throat: the plaque point on the LAD (heart frame) -> s (true m)
		const throat = ext.plaque ? nearestS(ladLine, new THREE.Vector3().fromArray(ext.plaque)) / 3 + 0.001 : 0.03;
		hu.uLadGeo.value.set(throat, 0.01, 0.0055, 1);
		let ladStory = null;
		root.updateMatrixWorld(true);
		const heartCentreBody = new THREE.Vector3();
		new THREE.Box3().setFromObject(heart.mesh, true).getCenter(heartCentreBody);
		root.worldToLocal(heartCentreBody);
		skinMat.uniforms.uHeart.value.set(heartCentreBody.x, heartCentreBody.y, heartCentreBody.z, 0.085);
		let level = 'L0';
		const api = {
			group: root,
			skin,
			tree,
			heart,
			extras,
			heartCentre: heartCentreBody,
			level: () => level,
			/** 'L0' | 'L1' | 'L2' | 'hidden'; ONLY in a covered frame. */
			setLevel(name) {
				const lv = BODY_LEVELS[name];
				if (!lv) throw new Error(`body: unknown level "${name}"`);
				level = name;
				const r = lv.range ? ranges[lv.range] || ranges.all : null;
				skin.visible = !!r;
				if (r) skin.geometry.setDrawRange(r[0], r[1]);
				const c = heartCentreBody;
				skinMat.uniforms.uFocus.value.set(c.x, c.y, c.z, lv.focus);
				skinMat.uniforms.uHeart.value.w = lv.ribsOverHeart ? 0.085 : 0;
				tree.setFocus(lv.focus ? c : null, lv.focus);
				tree.setWall(lv.range === 'lungs' ? 1 : 0);
				tree.setFloor(lv.floorDeg);
				hu.uLadWiden.value = lv.ladWiden || 1;
				hu.uLadSleeve.value = lv.ladSleeve || 0;
				heart.mesh.userData.exaggeration = lv.ladWiden > 1 ? ['model-animation', 'enlarged'] : ['model-animation'];
			},
			/**
			 * Bind the sim's LAD story (src/sim/body-u02.js createLadStory()):
			 * its `uLadColumn` and `uLadFlow` objects are SHARED by reference
			 * with the in-body heart's material, its `uContract` / `uSupply`
			 * too; `syncLad()` (per frame, no allocation) copies the overlay
			 * (uLadOverlay: outline, hatch, code, shown) and the scar value.
			 */
			bindLad(lad) {
				ladStory = lad;
				hu.uLadColumn = lad.uniforms.uLadColumn;
				hu.uLadFlow = lad.uniforms.uLadFlow;
				if (lad.heart && lad.heart.uniforms) {
					hu.uContract = lad.heart.uniforms.uContract;
					hu.uSupply = lad.heart.uniforms.uSupply;
				}
				api.syncLad();
			},
			/** Per frame after `lad.update(delta)` (a few float copies). */
			syncLad() {
				if (!ladStory) return;
				const o = ladStory.uniforms.uLadOverlay.value;
				hu.uOverlay.value.set(o.y * o.w, o.z > 0 ? o.z : hu.uOverlay.value.y);
				hu.uOverlayEdge.value = o.w > 0 ? o.x : 0;
				hu.uLadGeo.value.y = hu.uLadColumn.value.y / 1000;
				const sc = ladStory.heart && ladStory.heart.uniforms.uScar;
				if (sc) hu.uScar.value = sc.value.x !== undefined ? sc.value.x : sc.value;
			},
			/** Dev / sheet aid without the sim: the column's values directly
			 *  (narrowing = diameter share at the throat, plug, streaks beyond). */
			setLad({ narrowing, plug, beyond } = {}) {
				const c = hu.uLadColumn.value;
				if (narrowing !== undefined) c.x = Math.min(0.85, Math.max(0, narrowing));
				if (plug !== undefined) c.z = Math.min(1, Math.max(0, plug));
				if (beyond !== undefined) {
					hu.uLadFlow.value.y = beyond;
					hu.uLadFlow.value.z = beyond;
				}
				hu.uLadGeo.value.y = c.y / 1000;
			},
			/** The in-body heart in the BODY frame for xr's level solver
			 *  (src/core/u02-layout.js solveBodyLevels): centre, box and the
			 *  plaque spot on the LAD (the locator). */
			heartNumbers() {
				root.updateMatrixWorld(true);
				const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
				const box = new THREE.Box3().setFromObject(heart.mesh, true).applyMatrix4(inv);
				const spot = heart.locator.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv);
				const r = (v) => v.toArray().map((x) => +x.toFixed(4));
				return { centre: r(box.getCenter(new THREE.Vector3())), min: r(box.min), max: r(box.max), spot: r(spot) };
			},
			/** 1 in the body (default); 0 = the E-003 wall colours. */
			setVesselBlood(v) {
				hu.uVesselBlood.value = v;
			},
			stats() {
				const g = skin.geometry;
				const ts = tree.stats();
				return {
					skin: { triangles: g.index.count / 3, vertices: g.attributes.position.count, bytes, ranges, parts: extras.stats && extras.stats.parts },
					tree: ts,
					heart: { triangles: heart.mesh.geometry.index.count / 3, tags },
					table: VESSEL_TABLE_META,
					buildMs: Math.round(performance.now() - t0),
				};
			},
		};
		// xr's room calls `Body_Root.userData.setLevel('L0'|'L1'|'L2'|'L3'|'L4'|'calm')`
		// in the level fade's covered frame. T-009: the bio rig follows the
		// level in that same frame: the ride's light at L4 (lighting.js
		// 'ride', ART V.11), the room daylight at L0-L3 (the cutaway); 'calm'
		// keeps whatever is in force.
		root.userData.setLevel = (id) => {
			if (/^L[0-4]$/.test(id)) setBioLightPreset(id === 'L4' ? 'ride' : 'room');
			api.setLevel(id === 'L0' || id === 'L1' || id === 'L2' ? id : 'hidden');
		};
		root.userData.heartNumbers = () => api.heartNumbers();
		api.setLevel('L0');
		return api;
	});
}

function nearestS(line, p) {
	let best = Infinity;
	let at = 0;
	let acc = 0;
	const seg = new THREE.Line3();
	const q = new THREE.Vector3();
	for (let i = 1; i < line.length; i++) {
		seg.set(line[i - 1], line[i]);
		const t = seg.closestPointToPointParameter(p, true);
		seg.at(t, q);
		const l = line[i].distanceTo(line[i - 1]);
		const d = q.distanceTo(p);
		if (d < best) {
			best = d;
			at = acc + t * l;
		}
		acc += l;
	}
	return at;
}
