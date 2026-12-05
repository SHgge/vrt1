/**
 * @file `?dev=u01-bio` - look-dev scene of the Update 01 parts of src/bio
 * (owner: cell-lookdev-artist; T-007 Wave B1): the model room, the cutaway
 * LAD at 40x with its ring, the two hearts and the barrel lens frame,
 * built as the lesson will build them. Dev only (contract:
 * src/dev/scene-blank.js); inert without the URL parameter.
 *
 * Options (`params.query`; any key passes through tools/shot.sh with dev=):
 *   look=     seat (default: from E, the forward view) | wide (behind the
 *             seat) | model | modelclose | throat | ring | hearts | heartL |
 *             heartR | heartclose | heartback | heartleft | poster | window |
 *             lens
 *   state=    cutaway state (STATES of src/bio/cutaway.js), default today
 *   age=      15..65 (overrides the state's age; the age dial)
 *   true=1    «Бодит цус» view (fluid face; stand-in cells hidden)
 *   frag=     fragment progress 0..1 (state fragment)
 *   cells=0   no stand-in model cells (default 1: a STATIC stand-in at
 *             N and the coverage count; the moving cells are src/sim's)
 *   heart=    rest | stairs | blocked | blockedLate | reopened | monthsLater
 *             (the grandfather's heart; the healthy heart stays at rest)
 *   both=1    the heart state on both hearts
 *   overlay=  0 | 1 | 2 | 3   supply overlay level 1 in that mode (0 off)
 *   spots=1   S3-12 fragment spots on the grandfather's heart
 *   locator=1 the dashed locator ring on the grandfather's heart
 *   cut=      healthy | patient   that heart in its cross-cut form
 *   phase=    0..1 ventricular squeeze held still (default 0: rest pose)
 *   beat=1    beat at 70 per minute (bpm= to change)
 *   lens=     0..4 or a station key (upstream, cap, throat, clot, after,
 *             downstream): open the lens over that station; its picture
 *             follows the state (lensPatchFor); static stand-in lens cells
 *             inside the published cell zone (lensCellZone; the moving
 *             cells are src/sim's); lenscells=0 none; patch= forces a kind
 *   kit=1     the build kit: six bins at src/core's places (the hearts
 *             hidden, as on the bench); step=0..4 with pt=0..1 freezes the
 *             placement of that step at that run fraction (the piece and
 *             the model's state; earlier steps done)
 *   progcheck=1  also draws the lesson's resident twins (scan plates, the
 *             100x wire) so `programs.list` shows the borrowed programs
 *             shared (no extra names)
 *   tools=    blocked | wire | balloon | stent | restored: Scene 4's 40x
 *             tools on the cutaway (state set to match); infl=0..1 the
 *             balloon / stent opening (driven model), wire=0..1 the wire
 * `report()` gives names, per-part triangles and draws, the counted
 * draws / triangles of the last frame and the programs of the renderer.
 */
import * as THREE from 'three';

import { BIO_SHARED, applyRoomStockLights, setBioLightPreset } from '../bio/lighting.js';
import { BUILD_PLAN, KIT_PIECES, createBuildKitArt } from '../bio/build-kit-art.js';
import { CUTAWAY, CUTAWAY_CELLS, CUTAWAY_LAYOUT, STATES, createCutawayCellMaterials, createCutawayModel } from '../bio/cutaway.js';
import { HEART_LAYOUT, HEART_PHASE, HEART_STATES, createHeartModels, heartBeatAmounts } from '../bio/heart-model.js';
import { KIT, roomPoint } from '../core/room-layout.js';
import { LENS, LENS_SECTION, createBarrelLens, createLensCellMaterials } from '../bio/lens.js';
import { createCellMesh, createScanPlateMeshes } from '../bio/cells.js';
import { DEFAULT_BINS } from '../core/build-kit.js';
import { createCutawayTools } from '../bio/cutaway-tools.js';
import { createLeukoRuffleTexture } from '../bio/small-cells.js';
import { createModelRoom } from '../bio/room.js';
import { createTreatmentWorld } from '../bio/treatment.js';
import { seededRandom } from '../bio/noise.js';

const DEG = Math.PI / 180;
const E = new THREE.Vector3(0, 1.2, 0);

function dir(yaw, elev, d) {
	return new THREE.Vector3(Math.sin(yaw * DEG) * Math.cos(elev * DEG) * d, E.y + Math.sin(elev * DEG) * d, -Math.cos(yaw * DEG) * Math.cos(elev * DEG) * d);
}

/** A STATIC stand-in of the model cells (the sim owns the moving ones):
 *  the coverage count at N, inside the open channel only (K.2.4). */
function standInCells(cutaway, ruffle) {
	const mats = createCutawayCellMaterials({ ruffle });
	const C = CUTAWAY_CELLS;
	const rbc = createCellMesh({ kind: 'rbc', lod: 'low', capacity: C.counts.red, material: mats.rbc, name: 'Dev_ModelCells_Red', salt: 3 });
	const plt = createCellMesh({ kind: 'platelet', lod: 'detailed', capacity: C.counts.platelet, material: mats.platelet, name: 'Dev_ModelCells_Platelet', salt: 5 });
	const wbc = createCellMesh({ kind: 'leuko', lod: 'detailed', capacity: 1, material: mats.leuko, name: 'Dev_ModelCells_White', salt: 7, types: ['neutrophil'] });
	const rnd = seededRandom(43);
	const m = new THREE.Matrix4();
	const q = new THREE.Quaternion();
	const e = new THREE.Euler();
	const p = new THREE.Vector3();
	const s = new THREE.Vector3();
	const ch = {};
	const place = (mesh, n, scale) => {
		let k = 0;
		for (let tries = 0; k < n && tries < n * 30; tries++) {
			const x = CUTAWAY.xMin + 0.02 + rnd() * (CUTAWAY.length - 0.04);
			cutaway.openChannelAt(x, ch);
			if (ch.blocked) continue;
			// a point in the open half (z <= 0) of the open channel's disc
			const a = Math.PI + rnd() * Math.PI;
			const rr = Math.sqrt(rnd()) * Math.max(0, ch.radius - 0.006);
			p.set(x, ch.centreY + Math.cos(a) * rr, Math.sin(a) * rr * 0.98 - 0.004);
			e.set(rnd() * 6.28, rnd() * 6.28, rnd() * 6.28);
			q.setFromEuler(e);
			s.setScalar(scale);
			m.compose(p, q, s);
			mesh.setMatrixAt(k++, m);
		}
		mesh.count = k;
		mesh.instanceMatrix.needsUpdate = true;
	};
	place(rbc, C.counts.red, C.scale);
	place(plt, C.counts.platelet, C.scale);
	place(wbc, 1, C.scale);
	const g = new THREE.Group();
	g.name = 'Dev_ModelCells';
	g.add(rbc, plt, wbc);
	return g;
}

const STATION_KEYS = ['upstream', 'cap', 'throat', 'clot', 'after', 'downstream'];

/** STATIC stand-in lens cells inside the art's published cell zone (the
 *  sim owns the moving ones): section = one row of red cells lying ON the
 *  lining, a few more above, a platelet; face = cells through the barrel. */
function standInLensCells(zone, ruffle) {
	const mats = createLensCellMaterials({ ruffle });
	const S = LENS.cellScale;
	const rbc = createCellMesh({ kind: 'rbc', lod: 'full', capacity: 40, material: mats.rbcFull, name: 'Dev_LensCells_Red', salt: 9 });
	const plt = createCellMesh({ kind: 'platelet', lod: 'detailed', capacity: 4, material: mats.platelet, name: 'Dev_LensCells_Platelet', salt: 11 });
	const rnd = seededRandom(77);
	const m = new THREE.Matrix4();
	const q = new THREE.Quaternion();
	const e = new THREE.Euler();
	const p = new THREE.Vector3();
	const sc = new THREE.Vector3(S, S, S);
	const R = zone.radius;
	// red cell half sizes in the lens: diameter 23.4 mm, rim 7.5 mm
	const half = 0.0117;
	const halfT = 0.00375;
	let n = 0;
	const put = (mesh, k) => {
		q.setFromEuler(e);
		m.compose(p, q, sc);
		mesh.setMatrixAt(k, m);
	};
	if (zone.mode === 'section') {
		// the row ON the lining (edge-on discs lying flat), no gap
		const y0 = LENS_SECTION.redRowY(halfT);
		const hw = Math.sqrt(R * R - y0 * y0) - half;
		for (let x = -hw; x <= hw && n < 40; x += 2 * half + 0.001 + rnd() * 0.004) {
			p.set(x, y0, -0.026 + (rnd() - 0.5) * 0.004);
			e.set((rnd() - 0.5) * 0.12, rnd() * 6.28, (rnd() - 0.5) * 0.12);
			put(rbc, n++);
		}
		// a looser layer above
		for (let i = 0; i < 6 && n < 40; i++) {
			const y = y0 + 0.016 + rnd() * 0.03;
			const lim = Math.sqrt(Math.max(R * R - (y + half) * (y + half), 0)) - half;
			if (lim <= 0) continue;
			p.set((rnd() * 2 - 1) * lim, y, -0.022 - rnd() * 0.01);
			e.set(rnd() * 6.28, rnd() * 6.28, rnd() * 6.28);
			put(rbc, n++);
		}
		p.set(0.05, y0 + 0.02, -0.02);
		e.set(1.2, 0.3, 0.4);
		put(plt, 0);
		plt.count = 1;
	} else {
		for (let i = 0; i < 26; i++) {
			const a = rnd() * 6.28;
			const r = Math.sqrt(rnd()) * (R - half);
			p.set(Math.cos(a) * r, Math.sin(a) * r, zone.zMin + half + rnd() * (zone.zMax - zone.zMin - 2 * half));
			e.set(rnd() * 6.28, rnd() * 6.28, rnd() * 6.28);
			put(rbc, n++);
		}
		for (let i = 0; i < 2; i++) {
			p.set((rnd() - 0.5) * 0.15, (rnd() - 0.5) * 0.15, -0.03 - rnd() * 0.05);
			e.set(rnd() * 6.28, rnd() * 6.28, 0);
			put(plt, i);
		}
		plt.count = 2;
	}
	rbc.count = n;
	rbc.instanceMatrix.needsUpdate = true;
	plt.instanceMatrix.needsUpdate = true;
	const g = new THREE.Group();
	g.name = 'Dev_LensCells';
	g.add(rbc, plt);
	return g;
}

function countVisible(root) {
	let triangles = 0;
	let draws = 0;
	const meshes = [];
	root.traverseVisible((o) => {
		if (!o.isMesh) return;
		const g = o.geometry;
		const tris = (g.index ? g.index.count : g.attributes.position.count) / 3;
		const n = o.isInstancedMesh ? o.count : 1;
		if (n <= 0) return;
		triangles += tris * n;
		draws += 1;
		meshes.push({ name: o.name, material: o.material.name, instances: n, triangles: tris * n });
	});
	return { triangles, draws, meshes };
}

export function startDevScene(globals, frameHooks, options) {
	const started = performance.now();
	const { scene, camera, renderer, controls } = globals;
	const query = (options.params && options.params.query) || {};
	const notes = [];
	const look = query.look || 'seat';

	// the room's environment (render owns it in the lesson: src/render/
	// environment.js; here the art values are applied directly)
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
	root.name = 'Dev_U01Bio';
	scene.add(root);
	const room = createModelRoom();
	root.add(room.group);
	const cutaway = createCutawayModel();
	root.add(cutaway.group);
	const hearts = createHeartModels();
	root.add(hearts.group);
	const lens = createBarrelLens();
	root.add(lens.group);
	const ruffle = createLeukoRuffleTexture();

	// cutaway state
	const stateName = STATES[query.state] ? query.state : 'today';
	if (query.state && !STATES[query.state]) notes.push(`unknown state "${query.state}" (known: ${Object.keys(STATES).join(', ')})`);
	cutaway.setState(stateName);
	if (query.age !== undefined && Number.isFinite(Number(query.age))) cutaway.setAge(Number(query.age));
	if (query.true === '1') cutaway.setTrueBlood(true);
	if (stateName === 'fragment') cutaway.setFragment(query.frag !== undefined ? Number(query.frag) : 0.3);
	let cells = null;
	if (query.cells !== '0' && STATES[stateName].flow !== 'none') {
		cells = standInCells(cutaway, ruffle);
		cells.visible = query.true !== '1';
		cutaway.group.add(cells);
	}

	// hearts
	const heartState = HEART_STATES[query.heart] ? query.heart : 'rest';
	if (query.heart && !HEART_STATES[query.heart]) notes.push(`unknown heart state "${query.heart}"`);
	hearts.patient.setState(heartState);
	hearts.healthy.setState(query.both === '1' ? heartState : 'rest');
	const ov = Number(query.overlay);
	if (ov >= 1 && ov <= 3) {
		hearts.patient.setOverlay(1, ov);
		if (query.both === '1') hearts.healthy.setOverlay(1, ov);
	} else if (query.overlay === '0') {
		hearts.patient.setOverlay(0);
		hearts.healthy.setOverlay(0);
	} else hearts.healthy.setOverlay(0);
	if (query.spots === '1') hearts.patient.setSpots(true);
	if (query.locator === '1') hearts.patient.setLocator(true);
	if (query.cut === 'healthy') hearts.healthy.setCut(true);
	if (query.cut === 'patient') hearts.patient.setCut(true);
	const phase = Number(query.phase);
	HEART_PHASE.value.set(Number.isFinite(phase) ? phase : 0, 0);
	const beat = query.beat === '1';
	const bpm = Number(query.bpm) > 0 ? Number(query.bpm) : 70;
	let t = 0;
	frameHooks.push((delta) => {
		if (!beat) return;
		t += delta;
		heartBeatAmounts(t, 60 / bpm, HEART_PHASE.value);
	});

	// lens
	const st = Number(query.lens);
	const lensKey = query.lens !== undefined && !(st >= 0 && st <= 4) && STATION_KEYS.includes(query.lens) ? query.lens : null;
	if (query.lens !== undefined && ((st >= 0 && st <= 4) || lensKey)) {
		lens.setContent(null, cutaway.params);
		lens.setStation(lensKey || st);
		if (query.patch) lens.setContent(null, cutaway.params, query.patch);
		lens.setOpen(true);
		if (query.lenscells !== '0') lens.content.add(standInLensCells(lens.zone, ruffle));
	}

	// build kit (S5-05)
	let kitArt = null;
	if (query.kit === '1') {
		cutaway.setState('build');
		if (cells) cells.visible = false;
		hearts.group.visible = false;
		kitArt = createBuildKitArt({ cutaway, ruffle });
		root.add(kitArt.group);
		const rowElev = (row) => KIT.elev[1] - KIT.hDeg / 2 - row * (KIT.hDeg + KIT.gapDeg);
		kitArt.placeBins((key) => {
			const b = DEFAULT_BINS.find((x) => x.key === key);
			return b ? roomPoint(b.rack * KIT.rackYaw, rowElev(b.row), KIT.D) : null;
		});
		kitArt.show(true);
		kitArt.hooks.resetPieces();
		const step = Number(query.step);
		if (step >= 0 && step < KIT_PIECES.length) {
			for (let i = 0; i < step; i++) {
				kitArt.hooks.showPiece(KIT_PIECES[i], 1);
				kitArt.endStep(i);
			}
			const pt = Number.isFinite(Number(query.pt)) ? Number(query.pt) : 0.3;
			kitArt.hooks.showPiece(KIT_PIECES[step], 1);
			kitArt.hooks.playStep(step, KIT_PIECES[step], pt * KIT.runS, KIT.runS);
			notes.push(`step ${step} ${BUILD_PLAN[step].key} at ${pt}: model ${cutaway.params.state}`);
		}
	}

	// Program check (progcheck=1): the lesson's resident twins of what the
	// kit, the lens and the tools borrow (scan plates, the 100x wire), so
	// the program list shows whether they share (no new names appear)
	let tw = null;
	if (query.progcheck === '1') {
		const scan = createScanPlateMeshes({ ruffle });
		for (const m of Object.values(scan)) {
			m.position.set(0, -5, 0);
			root.add(m);
		}
		tw = createTreatmentWorld();
		tw.wire.position.set(0, -5, 0);
		root.add(tw.wire);
	}

	// Scene 4 tools at 40x
	let tools = null;
	if (query.tools) {
		tw = tw || createTreatmentWorld();
		const toolsStage = query.tools;
		const drive = query.infl !== undefined;
		tools = createCutawayTools({ cutaway, toolMaterial: tw.wire.material, driveModel: drive });
		const cutOf = { blocked: 'blocked', wire: 'wire', balloon: 'balloon', stent: 'stent', restored: 'restored' };
		cutaway.setState(cutOf[toolsStage] || 'blocked');
		tools.setStage(toolsStage);
		if (cells) cells.visible = false;
		const infl = Number(query.infl);
		const cath = {
			wire: { s: query.wire !== undefined ? Number(query.wire) : 1 },
			balloon: { open: Number.isFinite(infl) ? infl : 0, phase: infl >= 1 ? 'full' : 'rising' },
			stent: { open: Number.isFinite(infl) ? infl : 1, phase: 'opening', withdrawT: 0 },
		};
		tools.update(cath);
		notes.push(`tools ${toolsStage}: model stentOpen ${cutaway.params.stentOpen.toFixed(2)} struts ${cutaway.params.struts}`);
	}

	// desktop views
	const hp = (side) => hearts[side < 0 ? 'healthy' : 'patient'].group.position;
	const P = room.group.getObjectByName('Room_Poster').position;
	const views = {
		seat: { pos: E, target: dir(0, 2, 2), fov: 75 },
		wide: { pos: new THREE.Vector3(0.0, 2.1, 1.3), target: new THREE.Vector3(0, 1.1, -1.9), fov: 70 },
		model: { pos: E, target: new THREE.Vector3(0, CUTAWAY_LAYOUT.faceCentreY + 0.08, -1.55), fov: 26 },
		modelclose: { pos: new THREE.Vector3(-0.05, 1.3, -0.95), target: new THREE.Vector3(-0.05, 1.28, -1.55), fov: 40 },
		throat: { pos: new THREE.Vector3(-0.02, 1.31, -1.25), target: new THREE.Vector3(-0.02, 1.29, -1.55), fov: 34 },
		ring: { pos: E, target: new THREE.Vector3(CUTAWAY.throat, CUTAWAY_LAYOUT.ringCentreY, -1.55), fov: 14 },
		hearts: { pos: E, target: dir(0, 4, 1.8), fov: 52 },
		heartL: { pos: E, target: hp(-1), fov: 16 },
		heartR: { pos: E, target: hp(1), fov: 16 },
		heartclose: { pos: hp(1).clone().lerp(E, 0.55), target: hp(1), fov: 40 },
		heartback: { pos: hp(1).clone().add(new THREE.Vector3(0.25, 0.05, -0.75)), target: hp(1), fov: 34 },
		heartleft: { pos: hp(1).clone().add(new THREE.Vector3(0.8, 0.05, 0.1)), target: hp(1), fov: 34 },
		poster: { pos: E, target: P, fov: 24 },
		window: { pos: E, target: dir(-57, 10, 3), fov: 55 },
		lens: { pos: E, target: lens.group.position, fov: 18 },
		lensclose: { pos: E, target: lens.group.position, fov: 11 },
		kit: { pos: E, target: dir(0, 4, 1.8), fov: 62 },
		kitL: { pos: E, target: dir(-16.5, 4, 1.8), fov: 16 },
		kitR: { pos: E, target: dir(16.5, 4, 1.8), fov: 16 },
		piece: { pos: E, target: new THREE.Vector3(-0.05, CUTAWAY_LAYOUT.faceCentreY - 0.04, -1.55), fov: 12 },
		tools: { pos: E, target: new THREE.Vector3(0, CUTAWAY_LAYOUT.faceCentreY + 0.02, -1.55), fov: 26 },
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

	const ready = room.ready.then((logo) => {
		if (!logo) notes.push('logo not drawn (asset missing?)');
		return true;
	});

	return {
		ready,
		report: () => {
			const c = countVisible(root);
			const info = renderer.info;
			const programs = (info.programs || []).map((p) => p.name);
			const mine = ['Bio_TreatmentModel', 'Bio_HeartModel', 'MeshStandardMaterial', 'MeshBasicMaterial', 'Bio_Tissue_mound', 'Bio_Cell_rbc_low', 'Bio_Cell_platelet_detailed', 'Bio_Cell_leuko_detailed'];
			const angle = (obj) => {
				const w = obj.getWorldPosition(new THREE.Vector3()).sub(E);
				return { yaw: +(Math.atan2(w.x, -w.z) / DEG).toFixed(2), elev: +(Math.atan2(w.y, Math.hypot(w.x, w.z)) / DEG).toFixed(2), d: +Math.hypot(w.x, w.z).toFixed(3) };
			};
			const box = new THREE.Box3();
			const extent = (obj) => {
				box.setFromObject(obj);
				const s = box.getSize(new THREE.Vector3());
				return s.toArray().map((x) => +x.toFixed(3));
			};
			return {
				name: 'u01-bio',
				look,
				state: stateName,
				age: cutaway.params.age,
				heart: heartState,
				perEye: { triangles: c.triangles, draws: c.draws },
				perFrame: { triangles: 2 * c.triangles, draws: 2 * c.draws },
				lastFrame: { calls: info.render.calls, triangles: info.render.triangles },
				programs: { total: programs.length, list: programs, u01: programs.filter((n) => mine.includes(n)) },
				parts: { room: room.stats(), cutaway: cutaway.stats(), hearts: hearts.stats(), lens: lens.stats(), kit: kitArt ? kitArt.stats() : null, tools: tools ? tools.stats() : null },
				lensZone: { ...lens.zone },
				lensSection: { capUm: LENS_SECTION.capUm, capM: LENS_SECTION.capM, capTop: LENS_SECTION.capTop, coreTop: LENS_SECTION.coreTop },
				kitZones: kitArt ? kitArt.zones : null,
				N: CUTAWAY_CELLS.N,
				drawnRedCellMm: +(CUTAWAY_CELLS.drawnRedCellM * 1000).toFixed(1),
				lensMagnification: LENS.magnification,
				places: {
					Model_Root: angle(cutaway.group),
					Model_Ring: angle(cutaway.anchors.ring),
					Model_Throat: angle(cutaway.anchors.throat),
					stations: cutaway.anchors.stations.map(angle),
					Heart_Healthy: { ...angle(hearts.healthy.group), extentM: extent(hearts.healthy.mesh) },
					Heart_Patient: { ...angle(hearts.patient.group), extentM: extent(hearts.patient.mesh) },
					Room_Poster: angle(room.group.getObjectByName('Room_Poster')),
					Lens_Root: angle(lens.group),
				},
				heartLayout: HEART_LAYOUT,
				spots: hearts.spots.map((s) => s.toArray().map((x) => +x.toFixed(4))),
				bioShared: { lampDir: BIO_SHARED.uLampDir.value.toArray().map((x) => +x.toFixed(3)) },
				meshes: c.meshes,
				buildMs: Math.round(performance.now() - started),
				notes,
			};
		},
	};
}
