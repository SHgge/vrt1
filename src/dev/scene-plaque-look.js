/**
 * @file `?dev=plaque-look` - look-dev scene of the Scene 2-3 structures of
 * src/bio (owner: cell-lookdev-artist). Dev only (contract:
 * src/dev/scene-blank.js); inert without the URL parameter.
 *
 * Options (`params.query`; any key is accepted by tools/shot.sh with dev=):
 *   look=block     (default) the WINDOW BLOCK of ART A.4 (b) at its pose,
 *                  seen from E (S2-05 / S2-06), age state `age=` (45, 52)
 *   look=blockclose  the same block from 1.6 m (sheet view)
 *   look=cellblock the CELL BLOCK of S2-04 at 3 m, tilted 30 degrees
 *   look=window    the shallow WT wall window, open (S2-01), age `age=`
 *   look=slope     Scene 3 form (c): the side slope with the intact cap
 *   look=tear      the tear open (`open=0..1`, default 1)
 *   look=clot      the clot at clot time `t=` minutes (default 17)
 *   look=clotclose the clot from 1.5 m (sheet view), `t=`
 *   look=platelets the captured platelet morph lens -> spiky ball and the
 *                  mound-surface activated platelet at 0.6 m
 *   look=angiowire wrong=0|1  the wire in the wrong branch at fork 0 / 1
 *   look=angio* targets=1     outline the picture's press targets
 *   yaw=, pitch=   turn the desktop camera from the look's default
 * The wall, the haze and the lamp of Scene 1 stay; flow is not submitted
 * (Scene 2 blocks are shown with the flow hidden: A.4 (b)).
 * `report()` gives triangles, draws, instances and textures per look.
 */
import * as THREE from 'three';

import { BIO_SHARED, lampDirection } from '../bio/lighting.js';
import { DEPOSIT_CUTOUT, createClot, createDepositSlope } from '../bio/clot.js';
import {
	WALL_WINDOW_RECT,
	createDisorderedPavingTexture,
	createLiftedBlock,
	createMacrophageHero,
	createWallWindow,
	placeLiftedBlock,
} from '../bio/plaque.js';
import { createHazeFog, installHazeChunks } from '../bio/haze.js';
import { createMuscleDiagram, createSectionMap } from '../bio/diagrams.js';
import { getTissueTextures, tissueTextureList } from '../bio/tissue-textures.js';
import { PALETTE } from '../bio/palette.js';
import { createLdlBeads } from '../bio/ldl.js';
import { createLeukoRuffleTexture } from '../bio/small-cells.js';
import { createTreatmentWorld } from '../bio/treatment.js';
import { createWall } from '../bio/wall.js';
import { depositSelfCheck } from '../bio/deposit-shape.js';

/** Look-dev plaque states after S1 F.2 (src/sim owns the real ones). */
export const LOOK_STATES = {
	15: { capThicknessM: 0, coreTopM: Infinity, dots: 0.35, streak: 0.0, disorder: 0.15, foam: 0, crystals: 0 },
	25: { capThicknessM: 0, coreTopM: Infinity, dots: 0.8, streak: 0.7, disorder: 0.35, foam: 0.3, crystals: 0 },
	45: { capThicknessM: 1.1, coreTopM: 1.25, coreTilt: -0.08, dots: 1, streak: 0.3, disorder: 0.6, foam: 0.75, crystals: 0.5 },
	52: { capThicknessM: 1.1, coreTopM: 1.12, coreTilt: -0.06, dots: 1, streak: 0.3, disorder: 0.8, foam: 1, crystals: 1 },
};

const LOOKS2 = ['block', 'blockclose', 'cellblock', 'window', 'ldl', 'macro'];
const LOOKS3 = ['slope', 'tear', 'clot', 'clotclose', 'platelets'];
const LOOKS4 = ['model', 'balloon', 'stentmid', 'stent', 'tools', 'angio', 'angiowire', 'angiofill'];
const LOOKS5 = ['musclerisk', 'muscle', 'muscle4', 'map', 'map15'];
const LOOKS = [...LOOKS2, ...LOOKS3, ...LOOKS4, ...LOOKS5];

function deg(d) {
	return (d * Math.PI) / 180;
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
		meshes.push({ name: o.name, instances: n, triangles: tris * n });
	});
	return { triangles, draws, meshes };
}

export function startDevScene(globals, frameHooks, options) {
	const started = performance.now();
	const { scene, camera, renderer, controls } = globals;
	const query = (options.params && options.params.query) || {};
	const look = LOOKS.includes(query.look) ? query.look : 'block';
	const age = LOOK_STATES[query.age] ? Number(query.age) : 52;
	const notes = [];
	if (query.look && !LOOKS.includes(query.look))
		notes.push(`unknown look "${query.look}" (known: ${LOOKS.join(', ')})`);

	installHazeChunks();
	scene.fog = createHazeFog();
	scene.background = new THREE.Color(PALETTE.bloodHaze);
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;
	const key = scene.getObjectByName('Light_Key');
	if (key) key.position.copy(lampDirection()).multiplyScalar(-3);

	const eye = new THREE.Vector3(0, 1.2, 0);
	const root = new THREE.Group();
	root.name = 'Dev_PlaqueLook';
	scene.add(root);

	if (LOOKS5.includes(look)) return startDiagramLook(globals, { look, notes, started, root, eye });
	if (LOOKS4.includes(look)) return startScene4Look(globals, frameHooks, { look, query, notes, started, root, eye });
	const scene3 = LOOKS3.includes(look);
	const wall = createWall({ cutouts: [scene3 ? DEPOSIT_CUTOUT : WALL_WINDOW_RECT] });
	root.add(wall.group);
	const textures = getTissueTextures();
	const pavingD = createDisorderedPavingTexture();
	const paving = wall.textures[0];
	const parts = { wall: wall.group };
	const stats = {};
	let VIEW;
	let clot = null;
	let deposit = null;
	if (!scene3) {
		const windowBlock = createLiftedBlock({ kind: 'window', textures, paving, pavingDisordered: pavingD });
		windowBlock.setState(LOOK_STATES[age >= 45 ? age : 52]);
		placeLiftedBlock(windowBlock);
		root.add(windowBlock.group);
		const cellBlock = createLiftedBlock({ kind: 'cell', textures, paving, pavingDisordered: pavingD });
		cellBlock.setState(LOOK_STATES[25]);
		placeLiftedBlock(cellBlock);
		root.add(cellBlock.group);
		const wallWindow = createWallWindow({ textures, paving, pavingDisordered: pavingD, wallMaterial: wall.material });
		wallWindow.setState(LOOK_STATES[age <= 25 ? age : 15]);
		wallWindow.setOpen(look === 'window');
		root.add(wallWindow.group);
		// LDL beads, STATIC stand-in placement (the lanes are src/sim's): a
		// layer over the window's footprint, some sunk into the lining and
		// changed (bioVar.z) under it.
		const ldl = createLdlBeads();
		{
			const rnd = (() => { let a = 7; return () => ((a = (a * 16807) % 2147483647) / 2147483647); })();
			const m = new THREE.Matrix4();
			const pNear = [];
			const pFar = [];
			for (let i = 0; i < 1500; i++) {
				const x = (rnd() - 0.5) * 10;
				const z = -(2.2 + rnd() * 8);
				const y = 0.05 + rnd() * 3.5;
				const v = new THREE.Vector3(x, y, z);
				(v.distanceTo(eye) < 4 ? pNear : pFar).push(v);
			}
			const fill = (mesh, list) => {
				const bv = mesh.geometry.attributes.aBioVar;
				list.slice(0, mesh.instanceMatrix.count).forEach((v, i) => {
					mesh.setMatrixAt(i, m.makeTranslation(v.x, v.y, v.z));
					bv.setZ(i, v.y < 0.4 ? Math.min(1, (0.4 - v.y) * 3) : 0);
				});
				mesh.count = Math.min(list.length, mesh.instanceMatrix.count);
				mesh.instanceMatrix.needsUpdate = true;
				bv.needsUpdate = true;
			};
			fill(ldl.near, pNear);
			fill(ldl.far, pFar);
		}
		root.add(ldl.group);
		stats.ldl = ldl.stats();
		// S2-04 hero line-up at 1.4 m: monocyte, macrophage with droplets,
		// half foam, foam cell (static stand-in states).
		const macro = new THREE.Group();
		macro.name = 'Dev_MacroLineup';
		const ruffle = createLeukoRuffleTexture();
		[[0, 0, 0.0], [0.25, 1, 0.0], [0.6, 1, 0.0], [1, 1, 0.3]].forEach(([foam, lobes, squeeze], i) => {
			const h = createMacrophageHero({ textures, ruffle });
			h.setState({ foam, lobes, squeeze, droplets: i === 1 ? 4 : 0 });
			const yaw = deg(-27 + i * 18);
			h.mesh.position.set(Math.sin(yaw) * 1.4, 1.1, -Math.cos(yaw) * 1.4);
			h.droplets.position.copy(h.mesh.position);
			for (let k = 0; k < 4; k++) h.setDroplet(k, [Math.cos(k * 1.6) * 0.17, 0.12 + 0.03 * k, Math.sin(k * 1.6) * 0.1]);
			macro.add(h.mesh, h.droplets);
			if (i === 3) stats.macrophage = h.stats();
		});
		root.add(macro);
		Object.assign(parts, { windowBlock: windowBlock.group, cellBlock: cellBlock.group, wallWindow: wallWindow.group, ldl: ldl.group, macro });
		stats.blocks = { window: windowBlock.stats(), cell: cellBlock.stats() };
		stats.wallWindow = wallWindow.stats();
		VIEW = {
			block: { parts: ['wall', 'wallWindow', 'windowBlock'], target: [0, 1.85, -4.5], fov: 60 },
			blockclose: { parts: ['wall', 'wallWindow', 'windowBlock'], pos: [0.6, 2.1, -2.4], target: [0, 1.75, -4.5], fov: 55 },
			cellblock: { parts: ['wall', 'wallWindow', 'cellBlock'], target: [0, 1.0, -3.0], fov: 60 },
			window: { parts: ['wall', 'wallWindow'], target: [0, 0.2, -5.2], fov: 60 },
			ldl: { parts: ['wall', 'wallWindow', 'ldl'], target: [0, 0.6, -4.5], fov: 60 },
			macro: { parts: ['wall', 'wallWindow', 'macro'], target: [0, 1.1, -1.4], fov: 60 },
		};
	} else {
		deposit = createDepositSlope({ textures, paving, pavingDisordered: pavingD });
		root.add(deposit.group);
		clot = createClot({ textures, tier: query.tier || 'p100' });
		root.add(clot.group);
		const T = Number.isFinite(Number(query.t)) && query.t !== undefined ? Number(query.t) : 17;
		const openT = query.open !== undefined ? Number(query.open) : 1;
		deposit.setTearOpen(look === 'slope' ? 0 : openT);
		clot.setTime(look === 'clot' || look === 'clotclose' ? T : look === 'platelets' ? 1 : 0);
		parts.deposit = deposit.group;
		parts.clot = clot.group;
		const tear = clot.capturePlaces[2].p;
		VIEW = {
			slope: { parts: ['wall', 'deposit'], target: [0, 1.35, -3.5], fov: 60 },
			tear: { parts: ['wall', 'deposit', 'clot'], target: [0, 1.4, -3.4], fov: 40 },
			clot: { parts: ['wall', 'deposit', 'clot'], target: [0, 1.5, -3.4], fov: 60 },
			clotclose: { parts: ['wall', 'deposit', 'clot'], pos: [0.3, 1.9, -1.8], target: [0, 1.4, -3.3], fov: 50 },
			platelets: { parts: ['wall', 'deposit', 'clot'], pos: [tear[0] + 0.05, tear[1] + 0.35, tear[2] + 0.45], target: tear, fov: 40 },
		};
		if (look === 'tear' || look === 'platelets') clot.setTime(look === 'platelets' ? Number(query.t ?? 1) : 0);
		if (look === 'tear') {
			clot.mound.visible = false;
		}
		stats.deposit = deposit.stats();
		stats.depositCheck = depositSelfCheck();
	}
	const view = VIEW[look];
	for (const obj of Object.values(parts)) obj.visible = true;
	renderer.compile(scene, camera);
	const perLook = {};
	for (const [name, v] of Object.entries(VIEW)) {
		for (const [p, obj] of Object.entries(parts)) obj.visible = v.parts.includes(p);
		const c = countVisible(root);
		perLook[name] = { perEye: { triangles: c.triangles, draws: c.draws }, perFrame: { triangles: 2 * c.triangles, draws: 2 * c.draws }, meshes: c.meshes };
	}
	for (const [p, obj] of Object.entries(parts)) obj.visible = view.parts.includes(p);
	if (clot) stats.clot = clot.stats();

	// Desktop camera: the student's eye (or the sheet position), aimed.
	const pos = new THREE.Vector3().fromArray(view.pos || eye.toArray());
	const target = new THREE.Vector3().fromArray(view.target);
	const yaw = Number(query.yaw) || 0;
	const pitch = Number(query.pitch) || 0;
	if (yaw || pitch) {
		const d = target.clone().sub(pos);
		d.applyAxisAngle(new THREE.Vector3(0, 1, 0), deg(-yaw));
		const right = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 1, 0)).normalize();
		d.applyAxisAngle(right, deg(pitch));
		target.copy(pos).add(d);
	}
	camera.position.copy(pos);
	camera.fov = view.fov;
	camera.near = 0.02;
	camera.updateProjectionMatrix();
	camera.lookAt(target);
	if (controls && controls.target) {
		controls.target.copy(target);
		controls.update();
	}

	const head = BIO_SHARED.uHeadPos.value;
	frameHooks.push(() => {
		camera.getWorldPosition(head);
	});

	const texList = [
		...tissueTextureList(textures),
		{ name: pavingD.name, size: [512, 512], mib: +(pavingD.userData.bytes / 1048576).toFixed(2) },
		...wall.textures.map((t) => ({ name: t.name, size: [t.image.width, t.image.height], mib: +((t.userData.bytes || 0) / 1048576).toFixed(2) })),
	];
	return {
		ready: Promise.resolve(true),
		report: () => ({
			name: 'plaque-look',
			look,
			age,
			looks: perLook,
			...stats,
			textures: texList,
			texturesMiB: +texList.reduce((a, t) => a + t.mib, 0).toFixed(2),
			tissueTexturesMs: textures.ms,
			buildMs: Math.round(performance.now() - started),
			notes,
		}),
	};
}

/** Scene 4 looks: the 100x model and the angiogram picture (no wall, no
 *  haze: the treatment room is dim and neutral, ART F Scene 4). */
function startScene4Look(globals, frameHooks, { look, query, notes, started, root, eye }) {
	const { scene, camera, controls } = globals;
	scene.fog = null;
	scene.background = new THREE.Color(0x1e2226);
	const world = createTreatmentWorld();
	world.group.position.fromArray(world.group.userData.suggestedPose.position);
	root.add(world.group);
	const screen = world.angio.mesh;
	screen.position.set(0, 1.25, -1.75);
	screen.lookAt(eye);
	root.add(screen);
	// Catheter values as src/core/catheter.js holds them (stand-ins).
	const cath = {
		wire: { s: 0, fork: -1, wrongBranch: null, wrongDepth: 0 },
		balloon: { pressure: 0, open: 0, phase: 'empty' },
		stent: { open: 0, phase: 'folded', withdrawT: 0 },
	};
	const q = Number(query.v);
	if (look === 'model') world.setModel('blocked');
	if (look === 'balloon') {
		world.setModel('balloon');
		cath.wire.s = 1;
		cath.balloon.open = Number.isFinite(q) ? q : 1;
		cath.balloon.phase = 'full';
	}
	if (look === 'stentmid' || look === 'stent' || look === 'tools') {
		world.setModel('wire');
		world.setModel('stent');
		cath.wire.s = 1;
		cath.stent.open = look === 'stentmid' ? (Number.isFinite(q) ? q : 0.45) : 1;
		cath.stent.phase = look === 'stentmid' ? 'opening' : 'withdrawn';
		cath.stent.withdrawT = look === 'stentmid' ? 0 : 1;
	}
	if (look === 'angio') world.showBlocked();
	if (look === 'angiowire') {
		world.setModel('wire');
		world.showBlocked();
		cath.wire.s = Number.isFinite(q) ? q : 0.8;
		// wrong=0 / 1: the wire gone into the wrong branch at fork 0 / 1
		const wrong = Number(query.wrong);
		if (wrong === 0 || wrong === 1) {
			cath.wire.s = (wrong + 1) / 3;
			cath.wire.fork = wrong;
			cath.wire.wrongBranch = wrong === 0 ? 'right' : 'side';
			cath.wire.wrongDepth = 0.9;
		}
	}
	// targets=1: outline every press target of the picture (look-dev only)
	if (look.startsWith('angio') && query.targets === '1') {
		const t = world.angio.targets;
		const all = [t.block, ...t.forks.flat()];
		for (const box of all) {
			const geo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(box.w, box.h));
			const line = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: box.correct === false ? 0xff6040 : 0x40e0ff }));
			line.position.set(box.x, box.y, 0.002);
			screen.add(line);
		}
	}
	let filling = null;
	if (look === 'angiofill') {
		world.setModel('stent');
		filling = world.fillContrast(1.5);
	}
	world.update(0, cath);
	if (look === 'angiofill') world.update(Number.isFinite(q) ? q * 1.5 : 0.75, null);
	const views = {
		model: { pos: [0, 1.2, 0], target: [0, 1.15, -3.1], fov: 60 },
		balloon: { pos: [0, 1.2, 0], target: [0, 1.15, -3.1], fov: 60 },
		stentmid: { pos: [0.2, 1.3, -1.6], target: [0, 1.15, -3.1], fov: 50 },
		stent: { pos: [0, 1.2, 0], target: [0, 1.15, -3.1], fov: 60 },
		tools: { pos: [0.5, 1.45, -1.9], target: [-0.2, 1.15, -3.1], fov: 40 },
		angio: { pos: [0, 1.2, 0], target: [0, 1.25, -1.75], fov: 40 },
		angiowire: { pos: [0, 1.2, 0], target: [0, 1.25, -1.75], fov: 40 },
		angiofill: { pos: [0, 1.2, 0], target: [0, 1.25, -1.75], fov: 40 },
	};
	const v = views[look];
	world.group.visible = !look.startsWith('angio');
	screen.visible = look.startsWith('angio');
	camera.position.fromArray(v.pos);
	camera.fov = v.fov;
	camera.near = 0.02;
	camera.updateProjectionMatrix();
	const target = new THREE.Vector3().fromArray(v.target);
	camera.lookAt(target);
	if (controls && controls.target) {
		controls.target.copy(target);
		controls.update();
	}
	frameHooks.push(() => {});
	const c = countVisible(root);
	return {
		ready: Promise.resolve(true),
		report: () => ({
			name: 'plaque-look',
			look,
			perEye: { triangles: c.triangles, draws: c.draws },
			perFrame: { triangles: 2 * c.triangles, draws: 2 * c.draws },
			meshes: c.meshes,
			treatment: world.stats(),
			targets: world.angio.targets,
			filling: !!filling,
			buildMs: Math.round(performance.now() - started),
			notes,
		}),
	};
}

/** Diagram looks: the muscle wedge (S3-06, S4-06 pages 1 and 2) and the
 *  cross-section map (S2-05 / S2-06) on a page 1.25 m from E. */
function startDiagramLook(globals, { look, notes, started, root, eye }) {
	const { scene, camera, controls } = globals;
	scene.fog = null;
	scene.background = new THREE.Color(0x1e2226);
	let d;
	if (look.startsWith('muscle')) {
		d = createMuscleDiagram();
		if (look === 'musclerisk') d.setState({ dead: 0.3, atRisk: 1, scar: 0, legend: 3, blocked: 1 });
		if (look === 'muscle') d.setState({ dead: 0.4, atRisk: 0, scar: 0, legend: 3, blocked: 0 });
		if (look === 'muscle4') d.setState({ dead: 0.4, atRisk: 0, scar: 1, legend: 4, blocked: 0 });
	} else {
		d = createSectionMap();
		d.setState(look === 'map15' ? { burden: 0.12, coreShare: 0, capUm: 0, age15: false } : { burden: 0.7, coreShare: 0.3, capUm: 55 });
	}
	d.mesh.position.set(0, 1.2, -1.25);
	d.mesh.lookAt(eye);
	root.add(d.mesh);
	camera.position.copy(eye);
	camera.fov = 30;
	camera.updateProjectionMatrix();
	camera.lookAt(d.mesh.position);
	if (controls && controls.target) {
		controls.target.copy(d.mesh.position);
		controls.update();
	}
	return {
		ready: Promise.resolve(true),
		report: () => ({ name: 'plaque-look', look, diagram: d.stats(), slots: d.mesh.userData.slots || null, buildMs: Math.round(performance.now() - started), notes }),
	};
}
