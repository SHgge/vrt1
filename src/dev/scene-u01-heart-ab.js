/**
 * @file `?dev=u01-heart-ab` - experiments E-001 .. E-003 (T-007, D-028,
 * D-032; owner: cell-lookdev-artist): the procedural heart
 * (src/bio/heart-model.js) on the LEFT stand and the CURRENT baked Blender
 * heart (HEART_GLB_URL, today E-003: tools/blender/heart_bake.py ->
 * assets/models/heart-e003.glb + maps, src/bio/heart-glb.js) on the RIGHT
 * stand, in
 * the model room, under the same lights, with the same program, the same
 * state and the same phase. Dev only (contract: src/dev/scene-blank.js);
 * inert without the URL parameter.
 *
 * Options (`params.query`; any key passes through tools/shot.sh with dev=):
 *   look=     seat (default: the forward view from E) | pair (both hearts,
 *             fov 44) | L | R (one heart, fov 16 from E) | closeL | closeR
 *             (from half way) | back (from behind the table)
 *   turn=     degrees: both hearts turned about the vertical on their
 *             stands (90 = the patient's left side to E, 180 = the back)
 *   swap=1    Blender heart left, procedural right
 *   cutaway=0 no cutaway model on the table (default 1, as in the lesson)
 *   heart=    rest | stairs | blocked | blockedLate | reopened | monthsLater
 *             (both hearts)
 *   overlay=  0 | 1 | 2 | 3   supply overlay level 1 in that mode
 *   spots=1   S3-12 fragment spots      locator=1 the locator ring
 *   cut=1     both hearts in the cross-cut form
 *   phase=    0..1 ventricular squeeze held still    beat=1 beat at 70/min
 *   dissolve= 0..1 the dithered dissolve
 *   look=sheet  a side-by-side sheet in ONE frame (in front of the far wall,
 *             same room light, same program; columns alternate procedural /
 *             Blender):
 *             sheet=1 (default) row 1: front, front, left, left; row 2:
 *             back, back, blocked + overlay + locator (x2)
 *             sheet=2 row 1: spots (x2), monthsLater + stipple (x2); row 2:
 *             cut at rest (x2), cut monthsLater (x2)
 * `report()`: per-heart triangles, draws, programs, GLB bytes, sizes.
 */
import * as THREE from 'three';

import { HEART_LAYOUT, HEART_PHASE, HEART_STATES, createHeartMaterial, createHeartModels, heartBeatAmounts } from '../bio/heart-model.js';
import { applyRoomStockLights, setBioLightPreset } from '../bio/lighting.js';
import { createCutawayModel } from '../bio/cutaway.js';
import { createHeartModelsGLB } from '../bio/heart-glb.js';
import { createModelRoom } from '../bio/room.js';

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
	return state;
}

const SHEET = Object.freeze({ centre: new THREE.Vector3(0, 1.86, -2.95), dx: 0.5, dy: 0.56, eye: new THREE.Vector3(0, 1.86, -1.2) });

/** One extra posed instance of a heart (same geometry, own material
 *  instance of `Bio_HeartModel`, uniforms copied from `src`). */
function sheetHeart(src, name, pos, opts) {
	const material = createHeartMaterial();
	const u = material.uniforms;
	const su = src.material.uniforms;
	u.uLocator.value.copy(su.uLocator.value);
	u.uLocatorN.value.copy(su.uLocatorN.value);
	su.uSpots.value.forEach((v, i) => u.uSpots.value[i].copy(v));
	const group = new THREE.Group();
	group.name = name;
	group.position.copy(pos);
	const pose = new THREE.Group();
	pose.rotation.set(0, -HEART_LAYOUT.showLeftBorder * DEG, HEART_LAYOUT.tilt * DEG, 'YXZ');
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

function buildSheet(which, proc, glb) {
	const g = new THREE.Group();
	g.name = 'Dev_HeartSheet';
	const rows =
		which === '2'
			? [
					[{ spots: true }, { spots: true }, { state: 'monthsLater', overlay: 1, mode: 3 }, { state: 'monthsLater', overlay: 1, mode: 3 }],
					[{ cut: true }, { cut: true }, { cut: true, state: 'monthsLater' }, { cut: true, state: 'monthsLater' }],
				]
			: [
					[{}, {}, { turn: -90 }, { turn: -90 }],
					[{ turn: 180 }, { turn: 180 }, { state: 'blocked', overlay: 1, locator: true }, { state: 'blocked', overlay: 1, locator: true }],
				];
	rows.forEach((row, r) =>
		row.forEach((opts, c) => {
			const pos = SHEET.centre.clone().add(new THREE.Vector3((c - 1.5) * SHEET.dx, (0.5 - r) * SHEET.dy, 0));
			const src = c % 2 === 0 ? proc : glb;
			g.add(sheetHeart(src, `Dev_Sheet_${c % 2 === 0 ? 'P' : 'B'}${r}${c}`, pos, opts));
		}),
	);
	return g;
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
	if (query.cutaway !== '0' && look !== 'sheet') {
		const cutaway = createCutawayModel();
		cutaway.setState('today');
		root.add(cutaway.group);
	}

	const proc = createHeartModels();
	const swap = query.swap === '1';
	let blender = null;
	let pick = null;

	const phase = Number(query.phase);
	HEART_PHASE.value.set(Number.isFinite(phase) ? phase : 0, 0);
	const beat = query.beat === '1';
	let t = 0;
	frameHooks.push((delta) => {
		if (!beat) return;
		t += delta;
		heartBeatAmounts(t, 60 / 70, HEART_PHASE.value);
	});

	const ready = Promise.all([room.ready, createHeartModelsGLB()])
		.then(([, glb]) => {
			blender = glb;
			// procedural on the left stand, Blender on the right (or swapped)
			const procHeart = swap ? proc.patient : proc.healthy;
			const glbHeart = swap ? glb.healthy : glb.patient;
			(swap ? proc.healthy : proc.patient).group.visible = false;
			(swap ? glb.patient : glb.healthy).group.visible = false;
			root.add(proc.group, glb.group);
			pick = { procedural: procHeart, blender: glbHeart };
			const state = applyState(procHeart, query);
			applyState(glbHeart, query);
			const turn = Number(query.turn);
			if (Number.isFinite(turn) && turn !== 0)
				for (const h of [procHeart, glbHeart]) h.pose.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), turn * DEG);
			if (query.heart && !HEART_STATES[query.heart]) notes.push(`unknown heart state "${query.heart}"`);
			if (look === 'sheet') {
				root.add(buildSheet(query.sheet, proc.healthy, glb.healthy));
				proc.group.visible = false;
				glb.group.visible = false;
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
		const lp = (swap ? proc.patient : proc.healthy).group.position;
		const rp = blender ? (swap ? blender.healthy : blender.patient).group.position : lp;
		const L = swap ? rp : lp;
		const R = swap ? lp : rp;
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
				name: 'u01-heart-ab',
				look,
				left: swap ? 'blender' : 'procedural',
				heart: pick ? pick.procedural.state : null,
				procedural: { ...per(pick && pick.procedural), stats: proc.stats() },
				blender: blender ? { ...per(pick.blender), stats: blender.stats() } : null,
				all: countVisible(root),
				lastFrame: { calls: info.render.calls, triangles: info.render.triangles },
				programs: { total: programs.length, heart: programs.filter((n) => n === 'Bio_HeartModel').length, list: programs },
				buildMs: Math.round(performance.now() - started),
				notes,
			};
		},
	};
}
