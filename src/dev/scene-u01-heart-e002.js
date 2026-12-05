/**
 * @file `?dev=u01-heart-e002` - experiments E-002 / E-003 (T-007, D-029,
 * D-030, D-032; owner: cell-lookdev-artist): the procedural heart
 * (src/bio/heart-model.js), the E-002 baked heart (assets/models/heart-e002
 * .glb + two maps; dev only, DEV_ONLY_ASSETS) and the E-003 baked heart
 * (tools/blender/heart_bake.py -> assets/models/heart-e003.glb + two maps)
 * in the model room, same lights, same program `Bio_HeartModel`, same state
 * and phase. The E-001 GLB was removed (D-032). Dev only (contract:
 * src/dev/scene-blank.js); inert without the URL parameter.
 *
 * Options (`params.query`; any key passes through tools/shot.sh with dev=):
 *   left= / right=  proc | e002 | e003 | e003s   the hearts on the two
 *             stands (default left e002, right e003; e003 = upright
 *             presentation with fading vessels, e003s = the stand version)
 *   look=     seat (default) | pair | L | R | closeL | closeR | back | sheet
 *   sheet=    1 front, left | 2 back, blocked + overlay + locator |
 *             3 spots, monthsLater + stipple | 4 cut at rest, cut monthsLater
 *             (columns: procedural, E-002, E-003; `cols=` a comma list of
 *             set keys instead, e.g. cols=e003s,e003 for stand vs upright)
 *   turn=, heart=, overlay=, spots=1, locator=1, cut=1, phase=, beat=1,
 *   dissolve=, paint= (0..1 Coronary Paint on the E-002 arteries), cutaway=0,
 *   room=0 (room hidden: nothing in front of the heart), hd=<m> (hearts moved
 *   along their line from the eye; the mounts follow by room.setHeartMounts)
 * `report()`: per-heart triangles, vertices, maps, programs, draws.
 */
import * as THREE from 'three';

import { HEART_E002_URL, HEART_E003S_URL, HEART_E003_URL, createHeartModelsGLB } from '../bio/heart-glb.js';
import { HEART_LAYOUT, HEART_PHASE, HEART_STATES, createHeartMaterial, createHeartModels, heartBeatAmounts } from '../bio/heart-model.js';
import { HEART_MOUNT, createModelRoom } from '../bio/room.js';
import { applyRoomStockLights, setBioLightPreset } from '../bio/lighting.js';
import { createCutawayModel } from '../bio/cutaway.js';

const DEG = Math.PI / 180;
const E = new THREE.Vector3(0, 1.2, 0);

function countVisible(root) {
	let triangles = 0;
	let draws = 0;
	const meshes = [];
	root.traverseVisible((o) => {
		if (!o.isMesh) return;
		const g = o.geometry;
		const tris = (g.index ? g.index.count : g.attributes.position.count) / 3;
		triangles += tris;
		draws += 1;
		meshes.push({ name: o.name, material: o.material.name, triangles: tris });
	});
	return { triangles, draws, meshes };
}

/** Apply one set of query options to one heart API. */
function applyState(h, query) {
	const state = HEART_STATES[query.heart] ? query.heart : 'rest';
	h.setState(state);
	const ov = Number(query.overlay);
	if (ov >= 1 && ov <= 3) h.setOverlay(1, ov);
	else h.setOverlay(0);
	h.setSpots(query.spots === '1');
	h.setLocator(query.locator === '1');
	if (query.cut === '1') h.setCut(true);
	const dis = Number(query.dissolve);
	h.setDissolve(Number.isFinite(dis) ? dis : 0);
	const paint = Number(query.paint);
	if (Number.isFinite(paint)) h.material.uniforms.uArteryPaint.value = paint;
	return state;
}

const SHEET = Object.freeze({ centre: new THREE.Vector3(0, 1.86, -2.95), dx: 0.62, dy: 0.62, eye: new THREE.Vector3(0, 1.86, -1.2) });

/** One extra posed instance of a heart (same geometry, own material
 *  instance of `Bio_HeartModel`, uniforms copied from `src`). */
function sheetHeart(src, name, pos, opts) {
	const material = createHeartMaterial();
	const u = material.uniforms;
	const su = src.material.uniforms;
	u.uLocator.value.copy(su.uLocator.value);
	u.uMapA.value = su.uMapA.value;
	u.uMapN.value = su.uMapN.value;
	u.uMapOn.value = su.uMapOn.value;
	u.uArteryPaint.value = su.uArteryPaint.value;
	u.uLocatorN.value.copy(su.uLocatorN.value);
	su.uSpots.value.forEach((v, i) => u.uSpots.value[i].copy(v));
	const group = new THREE.Group();
	group.name = name;
	group.position.copy(pos);
	const pose = new THREE.Group();
	pose.rotation.set(-(src.pitch || 0) * DEG, -HEART_LAYOUT.showLeftBorder * DEG, HEART_LAYOUT.tilt * DEG, 'YXZ');
	group.add(pose);
	const mesh = new THREE.Mesh(src.mesh.geometry, material);
	mesh.name = `${name}_Model`;
	mesh.position.copy(src.mesh.position);
	pose.add(mesh);
	const slice = new THREE.Mesh(src.slice.geometry, material);
	slice.name = `${name}_Slice`;
	slice.position.copy(src.mesh.position);
	slice.visible = false;
	pose.add(slice);
	const st = HEART_STATES[opts.state || 'rest'];
	u.uContract.value.fromArray(st.contract);
	u.uScar.value = st.scar;
	u.uOverlay.value.set(opts.overlay || 0, opts.mode || st.overlayMode);
	u.uLocatorOn.value = opts.locator ? 1 : 0;
	u.uSpotsOn.value = opts.spots ? 1 : 0;
	if (opts.turn) pose.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), opts.turn * DEG);
	if (opts.cut) {
		u.uCut.value.x = 1;
		slice.visible = true;
		const toEye = SHEET.eye.clone().sub(pos).normalize();
		pose.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), toEye);
	}
	return group;
}

function buildSheet(which, srcs) {
	const g = new THREE.Group();
	g.name = 'Dev_HeartSheet';
	const pairs = {
		1: [{}, { turn: -90 }],
		2: [{ turn: 180 }, { state: 'blocked', overlay: 1, locator: true }],
		3: [{ spots: true }, { state: 'monthsLater', overlay: 1, mode: 3 }],
		4: [{ cut: true }, { cut: true, state: 'monthsLater' }],
	};
	const rows = pairs[which] || pairs[1];
	rows.forEach((opts, r) =>
		srcs.forEach((src, c) => {
			const pos = SHEET.centre.clone().add(new THREE.Vector3((c - (srcs.length - 1) / 2) * SHEET.dx, (0.5 - r) * SHEET.dy, 0));
			g.add(sheetHeart(src, `Dev_Sheet_${'PABCD'[c]}${r}${c}`, pos, opts));
		}),
	);
	return g;
}

/**
 * D-034 mount check: for each shown heart, where its mount post (room.js
 * HEART_MOUNT) enters the heart (first hit going up the post), whether the
 * post top lies inside the mesh (odd hit count above it) and how far the
 * heart's lowest point is above the table.
 */
function mountCheck(hs, at) {
	const ray = new THREE.Raycaster();
	const up = new THREE.Vector3(0, 1, 0);
	const box = new THREE.Box3();
	return at.map((m, i) => {
		const h = hs[i];
		if (!h) return null;
		h.group.updateMatrixWorld(true);
		const mesh = h.mesh;
		const side = mesh.material.side;
		mesh.material.side = THREE.DoubleSide;
		ray.set(new THREE.Vector3(m.x, m.footY + HEART_MOUNT.footH + 0.001, m.z), up);
		const hits = ray.intersectObject(mesh, false);
		ray.set(new THREE.Vector3(m.x, m.top, m.z), up);
		const above = ray.intersectObject(mesh, false).length;
		mesh.material.side = side;
		box.setFromObject(mesh);
		return {
			side: m.side,
			post: [+m.x.toFixed(3), +m.z.toFixed(3)],
			top: +m.top.toFixed(3),
			entryY: hits.length ? +hits[0].point.y.toFixed(3) : null,
			embeddedM: hits.length ? +(m.top - hits[0].point.y).toFixed(3) : null,
			topInside: above % 2 === 1,
			heartMinY: +box.min.y.toFixed(3),
			visibleM: hits.length ? +(hits[0].point.y - m.footY).toFixed(3) : null,
		};
	});
}

export function startDevScene(globals, frameHooks, options) {
	const started = performance.now();
	const { scene, camera, renderer, controls } = globals;
	const query = (options.params && options.params.query) || {};
	const notes = [];
	const look = query.look || 'seat';

	if (scene.fog) {
		scene.fog.near = 60;
		scene.fog.far = 120;
		scene.fog.color.setHex(0x2c2a2e);
	}
	scene.background = new THREE.Color(0x2c2a2e);
	applyRoomStockLights(scene.getObjectByName('Light_Key'), scene.getObjectByName('Light_Hemisphere'));
	setBioLightPreset('room');
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;

	const root = new THREE.Group();
	root.name = 'Dev_U01HeartAB';
	scene.add(root);
	const room = createModelRoom();
	root.add(room.group);
	// room=0: the room hidden (a front close-up with nothing in the way, bio E3-6)
	if (query.room === '0') room.group.visible = false;
	if (query.cutaway !== '0' && look !== 'sheet') {
		const cutaway = createCutawayModel();
		cutaway.setState('today');
		root.add(cutaway.group);
	}

	const proc = createHeartModels();
	const sets = { proc, e002: null, e003: null, e003s: null };
	const leftKey = query.left || 'e002';
	const rightKey = query.right || 'e003';
	let pick = null;
	let mountAt = null;

	const phase = Number(query.phase);
	HEART_PHASE.value.set(Number.isFinite(phase) ? phase : 0, 0);
	const beat = query.beat === '1';
	let t = 0;
	frameHooks.push((delta) => {
		if (!beat) return;
		t += delta;
		heartBeatAmounts(t, 60 / 70, HEART_PHASE.value);
	});

	const ready = Promise.all([room.ready, createHeartModelsGLB(HEART_E002_URL), createHeartModelsGLB(HEART_E003_URL), createHeartModelsGLB(HEART_E003S_URL)])
		.then(([, a, b, c]) => {
			sets.e002 = a;
			sets.e003 = b;
			sets.e003s = c;
			for (const k of ['proc', 'e002', 'e003', 'e003s']) {
				sets[k].healthy.group.visible = false;
				sets[k].patient.group.visible = false;
				root.add(sets[k].group);
			}
			if (!sets[leftKey] || !sets[rightKey]) notes.push(`unknown heart set (known: proc, e002, e003, e003s)`);
			const L = (sets[leftKey] || sets.e002).healthy;
			const R = (sets[rightKey] || sets.e003).patient;
			L.group.visible = true;
			R.group.visible = true;
			pick = { left: L, right: R };
			const state = applyState(L, query);
			applyState(R, query);
			// hd=<m>: both shown hearts moved that far along their line from the
			// eye, then room.setHeartMounts() follows them (D-034 mount API test)
			const hd = Number(query.hd);
			if (Number.isFinite(hd) && hd !== 0) {
				for (const h of [L, R]) {
					const p = h.group.position;
					const dir = new THREE.Vector3(p.x - E.x, 0, p.z - E.z).normalize();
					p.addScaledVector(dir, hd);
				}
			}
			// the mounts follow this scene's hearts (HEART_LAYOUT yaws +-16.5;
			// the lesson's are xr's fitted group yaws)
			mountAt = room.setHeartMounts([L.group.position, R.group.position]);
			const turn = Number(query.turn);
			if (Number.isFinite(turn) && turn !== 0) for (const h of [L, R]) h.pose.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), turn * DEG);
			if (query.heart && !HEART_STATES[query.heart]) notes.push(`unknown heart state "${query.heart}"`);
			if (look === 'sheet') {
				const keys = query.cols ? query.cols.split(',').filter((k) => sets[k]) : ['proc', 'e002', 'e003'];
				const srcs = keys.map((k) => sets[k].healthy);
				const paint = Number(query.paint);
				if (Number.isFinite(paint)) srcs[2].material.uniforms.uArteryPaint.value = paint;
				root.add(buildSheet(query.sheet, srcs));
				L.group.visible = false;
				R.group.visible = false;
			}
			setView();
			return state !== null;
		})
		.catch((err) => {
			notes.push(`GLB failed: ${err.message}`);
			console.error(err);
			return false;
		});

	function setView() {
		const L = proc.healthy.group.position;
		const R = proc.patient.group.position;
		const mid = L.clone().lerp(R, 0.5);
		const views = {
			seat: { pos: E, target: new THREE.Vector3(0, E.y + Math.tan(2 * DEG) * 2, -2), fov: 75 },
			pair: { pos: E, target: mid, fov: 30 },
			L: { pos: E, target: L, fov: 16 },
			R: { pos: E, target: R, fov: 16 },
			closeL: { pos: L.clone().lerp(E, 0.55), target: L, fov: 40 },
			closeR: { pos: R.clone().lerp(E, 0.55), target: R, fov: 40 },
			back: { pos: new THREE.Vector3(0, 1.32, -3.25), target: mid, fov: 34 },
			sheet: { pos: SHEET.eye, target: SHEET.centre, fov: 40 },
		};
		if (!views[look]) notes.push(`unknown look "${look}" (known: ${Object.keys(views).join(', ')})`);
		const v = views[look] || views.seat;
		camera.position.copy(v.pos);
		camera.fov = v.fov;
		camera.near = 0.02;
		camera.updateProjectionMatrix();
		camera.lookAt(v.target);
		if (controls && controls.target) {
			controls.target.copy(v.target);
			controls.update();
		}
	}
	setView();

	return {
		ready,
		report: () => {
			const info = renderer.info;
			const programs = (info.programs || []).map((p) => p.name);
			const box = new THREE.Box3();
			const extent = (obj) => box.setFromObject(obj).getSize(new THREE.Vector3()).toArray().map((x) => +x.toFixed(3));
			const per = (h) => (h ? { name: h.mesh.name, triangles: h.mesh.geometry.index.count / 3, vertices: h.mesh.geometry.attributes.position.count, extentM: extent(h.mesh) } : null);
			return {
				name: 'u01-heart-e002',
				look,
				left: leftKey,
				right: rightKey,
				heart: pick ? pick.left.state : null,
				leftHeart: pick ? per(pick.left) : null,
				rightHeart: pick ? per(pick.right) : null,
				stats: { proc: proc.stats(), e002: sets.e002 ? sets.e002.stats() : null, e003: sets.e003 ? sets.e003.stats() : null, e003s: sets.e003s ? sets.e003s.stats() : null },
				all: countVisible(root),
				lastFrame: { calls: info.render.calls, triangles: info.render.triangles, textures: info.memory.textures },
				programs: { total: programs.length, heart: programs.filter((n) => n === 'Bio_HeartModel').length, list: programs },
				mounts: pick && mountAt ? mountCheck([pick.left, pick.right], mountAt) : null,
				buildMs: Math.round(performance.now() - started),
				notes,
			};
		},
	};
}
