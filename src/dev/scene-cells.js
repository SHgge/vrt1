/**
 * @file `?dev=cells` - look-dev scene of src/bio (owner: cell-lookdev-artist).
 *
 * Dev only (contract: src/dev/scene-blank.js). Options from the URL
 * (`params.query`; tools/shot.sh accepts the keys `view` and `k`):
 *   view=lineup   (default) a still line-up of each Scene 1 structure at
 *                 TRUE relative size, all 0.85 m from the eye, with its LODs
 *                 and the reference description of ART_BIBLE D.1-D.3; the
 *                 wall and the haze behind
 *   view=wall     the wall round the seat with the haze and a STATIC
 *                 stand-in population at the tier's counts (Picture 1 of
 *                 ART A.2 without motion; the real lanes are src/sim's)
 *   view=shell    the full true-density shell of S1-07 (wall and flow not
 *                 submitted)
 *   view=picture  the working view with the picture form of S1-07 on a
 *                 40 x 14.9 degree page at 1.25 m (its foot is src/ui's)
 *   view=marks    view=wall with the S1-06 platelet highlight on (rim and
 *                 find-marks, bio/marks.js)
 *   view=flow     the wall with the REAL Scene 1 lanes of src/sim (time
 *                 stopped), marks on if `marks=1`; the student-path look
 *   look=<view>   the same as view= (shot.sh also gives `view` to the
 *                 desktop camera presets, which then report an error)
 *   near=1        report `nearCells`: near red cells of the real lanes by
 *                 distance band from E, ridge on and off
 *   tier=p100|p50|p25, or k=1|0.5|0.25   population tier (default p100)
 * The cockpit placeholder and the launch panel are hidden in this scene.
 * Every view is built and compiled before `ready`; switching costs nothing.
 * `report()` gives triangles, draws and textures per view (per eye and per
 * frame, SUBMITTED, computed from the meshes), the profile assertion, the
 * shell's packing and sight-line statistics and the picture's foot.
 */
import * as THREE from 'three';

import { BIO_SHARED, lampDirection } from '../bio/lighting.js';
import { PALETTE, SIZES } from '../bio/palette.js';
import {
	SCENE1_TIERS,
	createCellMesh,
	createCellTextures,
	createScene1Populations,
} from '../bio/cells.js';
import { cellAt, createCellRecord, createFlowPopulation } from '../sim/population.js';
import { createCellMaterial, setCellHighlight } from '../bio/cell-material.js';
import { createHazeFog, installHazeChunks } from '../bio/haze.js';
import {
	createTrueDensityShell,
	renderShellPicture,
	shellSightLines,
} from '../bio/shell.js';
import { RBC_PROFILE } from '../bio/rbc-geometry.js';
import { ZONES } from '../core/layout.js';
import { createCellMarks } from '../bio/marks.js';
import { createScene1Flow } from '../sim/scene1-flow.js';
import { createWall } from '../bio/wall.js';
import { seededRandom } from '../bio/noise.js';
import { setFloorHeight } from '../core/cockpit.js';

const VIEWS = ['lineup', 'wall', 'shell', 'picture', 'marks', 'flow'];
const TIER_BY_K = { 1: 'p100', 0.5: 'p50', 0.25: 'p25' };
const LINEUP_DISTANCE = 0.85;
const PAGE_RADIUS = 1.25;
/** World window W of UI_RULES (yaw, elevation in degrees). */
const WINDOW_BAND = { yaw: 21, pitchMin: -3, pitchMax: 17 };

function deg(d) {
	return (d * Math.PI) / 180;
}

/** Direction from the eye for yaw (right +) and elevation (up +). */
function dirFrom(yawDeg, elevDeg, target = new THREE.Vector3()) {
	const y = deg(yawDeg);
	const e = deg(elevDeg);
	return target.set(
		Math.sin(y) * Math.cos(e),
		Math.sin(e),
		-Math.cos(y) * Math.cos(e),
	);
}

/** Dev-only English text plate (canvas). */
function makeLabel(lines, widthM, heightM, options = {}) {
	const pxPerM = options.pxPerM || 1400;
	const canvas = document.createElement('canvas');
	canvas.width = Math.round(widthM * pxPerM);
	canvas.height = Math.round(heightM * pxPerM);
	const g = canvas.getContext('2d');
	g.fillStyle = '#141a21';
	g.fillRect(0, 0, canvas.width, canvas.height);
	const size = Math.floor(canvas.height / (lines.length + 0.4));
	g.font = `${Math.round(size * 0.78)}px sans-serif`;
	g.textBaseline = 'middle';
	g.textAlign = options.align || 'center';
	lines.forEach((line, i) => {
		g.fillStyle =
			i === 0 && options.titleColor ? options.titleColor : '#f2efe6';
		const x = g.textAlign === 'left' ? size * 0.3 : canvas.width / 2;
		g.fillText(line, x, (i + 0.7) * size, canvas.width - size * 0.4);
	});
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.anisotropy = 4;
	const material = new THREE.MeshBasicMaterial({
		map: texture,
		toneMapped: false,
		fog: false,
	});
	const mesh = new THREE.Mesh(
		new THREE.PlaneGeometry(widthM, heightM),
		material,
	);
	mesh.name = 'Dev_CellsLabel';
	mesh.userData.devTextureBytes = canvas.width * canvas.height * 4;
	return mesh;
}

/** A plate that faces the eye at (yaw, elevation, distance). */
function placeFacing(object, eye, yawDeg, elevDeg, distance) {
	const d = dirFrom(yawDeg, elevDeg);
	object.position.copy(eye).addScaledVector(d, distance);
	object.lookAt(eye);
}

/** Uniform random rotation (Shoemake). */
function randomQuaternion(random, q) {
	const u1 = random();
	const u2 = random() * Math.PI * 2;
	const u3 = random() * Math.PI * 2;
	const a = Math.sqrt(1 - u1);
	const b = Math.sqrt(u1);
	return q.set(
		a * Math.sin(u2),
		a * Math.cos(u2),
		b * Math.sin(u3),
		b * Math.cos(u3),
	);
}

/**
 * STATIC stand-in placement of the Scene 1 populations (look-dev only; the
 * flowing lanes, windows and thinning profile are src/sim's, S1). Regions
 * follow ART D.1-D.3 item 5 roughly: full mesh within 3 m of the eye line
 * and 3 m along it; medium to 8 m; low to 20 m. Inside the 30 m tube, out of
 * the ridge hull and the keep-out, ordered near to far.
 */
function placeStaticPopulation(pops, eye, wallY) {
	const random = seededRandom(424242);
	const axisY = wallY + SIZES.lumenRadius;
	const p = new THREE.Vector3();
	const q = new THREE.Quaternion();
	const one = new THREE.Vector3(1, 1, 1);
	const m = new THREE.Matrix4();
	const valid = (v, wallGap) => {
		const dy = v.y - axisY;
		if (dy * dy + v.z * v.z > (SIZES.lumenRadius - wallGap) ** 2) return false;
		if (v.distanceTo(eye) < 0.9) return false;
		const hullTop = 1.95 - 0.5 * Math.max(0, Math.abs(v.x - eye.x) - 0.6);
		if (Math.abs(v.z - eye.z) < 1.0 && v.y - wallY < hullTop) return false;
		return true;
	};
	const lineDist = (v) => Math.hypot(v.y - eye.y, v.z - eye.z);
	const sample = (region, wallGap) => {
		for (let i = 0; i < 10000; i++) {
			if (region.box) {
				p.set(
					eye.x + (random() * 2 - 1) * region.box,
					eye.y + (random() * 2 - 1) * region.radius,
					eye.z + (random() * 2 - 1) * region.radius,
				);
				if (lineDist(p) > region.radius) continue;
			} else {
				const r = Math.cbrt(
					region.r0 ** 3 + random() * (region.r1 ** 3 - region.r0 ** 3),
				);
				dirFrom(
					random() * 360,
					Math.asin(random() * 2 - 1) * (180 / Math.PI),
					p,
				);
				p.multiplyScalar(r).add(eye);
				if (region.lineMin !== undefined && lineDist(p) < region.lineMin)
					continue;
				if (region.lineMax !== undefined && lineDist(p) > region.lineMax)
					continue;
				if (region.exclude && region.exclude(p)) continue;
			}
			if (valid(p, wallGap)) return p.clone();
		}
		return null;
	};
	const inFull = (v) => Math.abs(v.x - eye.x) <= 3 && lineDist(v) <= 3;
	const regions = {
		rbcFull: { box: 3, radius: 3 },
		rbcMedium: { r0: 0.9, r1: 8, exclude: inFull },
		rbcLow: { r0: 8, r1: 20 },
		plateletDetailed: { r0: 0.9, r1: 20, lineMax: 3 },
		plateletSimple: { r0: 0.9, r1: 20, lineMin: 3 },
		leukoDetailed: { r0: 1.5, r1: 20, lineMax: 5 },
		leukoSimple: { r0: 1.5, r1: 20, lineMin: 5 },
	};
	for (const [key, mesh] of Object.entries(pops.meshes)) {
		const gap = key.startsWith('leuko') ? 0.4 : 0.1;
		const points = [];
		for (let i = 0; i < mesh.instanceMatrix.count; i++) {
			const v = sample(regions[key], gap);
			if (v) points.push(v);
		}
		points.sort((a, b) => a.distanceTo(eye) - b.distanceTo(eye));
		points.forEach((v, i) => {
			m.compose(v, randomQuaternion(random, q), one);
			mesh.setMatrixAt(i, m);
		});
		mesh.instanceMatrix.needsUpdate = true;
	}
}

/** The line-up of ART D.1-D.3 at true relative size. */
function buildLineup(eye, textures) {
	const group = new THREE.Group();
	group.name = 'Dev_CellsLineup';
	const toEye = new THREE.Vector3();
	const up = new THREE.Vector3(0, 1, 0);
	const tiltAxis = new THREE.Vector3();
	const pose = (item, mode) => {
		toEye.copy(eye).sub(item.position).normalize();
		if (mode === 'edge') return item.quaternion.identity();
		const q = new THREE.Quaternion().setFromUnitVectors(up, toEye);
		if (mode === 'three-quarter') {
			tiltAxis.crossVectors(toEye, up).normalize();
			q.premultiply(
				new THREE.Quaternion().setFromAxisAngle(tiltAxis, deg(-50)),
			);
		}
		item.quaternion.copy(q);
	};
	const meshes = [];
	const add = (kind, lod, mode, yaw, elev, label, types) => {
		const material = createCellMaterial({
			kind,
			lod: lod === 'low' ? 'low' : 'lineup',
			ruffle: textures.ruffle,
		});
		if (lod === 'low') material.name = 'Bio_Cell_rbc_low_lineup';
		const mesh = createCellMesh({
			kind,
			lod,
			capacity: 1,
			material,
			name: `Dev_Lineup_${kind}_${lod}_${mode}`,
			types,
		});
		const holder = new THREE.Object3D();
		holder.position
			.copy(eye)
			.addScaledVector(dirFrom(yaw, elev), LINEUP_DISTANCE);
		pose(holder, mode);
		holder.updateMatrix();
		mesh.setMatrixAt(0, holder.matrix);
		mesh.instanceMatrix.needsUpdate = true;
		if (kind === 'rbc')
			mesh.geometry.attributes.aBioVar.setXYZW(0, 1, 1, 0, 0.5);
		if (kind === 'platelet')
			mesh.geometry.attributes.aBioVar.setXYZW(0, 1, 1, 0, 0.5);
		group.add(mesh);
		meshes.push(mesh);
		const plate = makeLabel([label], 0.15, 0.024);
		placeFacing(plate, eye, yaw, elev - 7.2, LINEUP_DISTANCE);
		group.add(plate);
	};
	const rowA = 5;
	const rowB = -10.5;
	const aYaw = (i) => -33 + i * 11;
	add('rbc', 'full', 'face', aYaw(0), rowA, 'Red cell, face-on');
	add('rbc', 'full', 'three-quarter', aYaw(1), rowA, 'Red cell, 3/4');
	add('rbc', 'full', 'edge', aYaw(2), rowA, 'Red cell, edge-on');
	add('platelet', 'detailed', 'three-quarter', aYaw(3), rowA, 'Platelet, 3/4');
	add('platelet', 'detailed', 'edge', aYaw(4), rowA, 'Platelet, edge-on');
	add('leuko', 'detailed', 'face', aYaw(5), rowA, 'White cell 8.3 um', [
		'neutrophil',
	]);
	add('leuko', 'detailed', 'face', aYaw(6), rowA, 'White cell 6.5 um', [
		'lymphocyte',
	]);
	const bYaw = (i) => -38.5 + i * 11;
	add('rbc', 'scan', 'three-quarter', bYaw(0), rowB, 'RBC scan 960 tri');
	add('rbc', 'full', 'three-quarter', bYaw(1), rowB, 'RBC full 288 tri');
	add('rbc', 'medium', 'three-quarter', bYaw(2), rowB, 'RBC medium 80 tri');
	add('rbc', 'low', 'three-quarter', bYaw(3), rowB, 'RBC low 12 tri');
	add('platelet', 'scan', 'three-quarter', bYaw(4), rowB, 'Platelet 120 / 48');
	add(
		'platelet',
		'simple',
		'three-quarter',
		bYaw(5),
		rowB,
		'Platelet simple 8',
	);
	add('leuko', 'scan', 'face', bYaw(6), rowB, 'White scan 1280', [
		'neutrophil',
	]);
	add('leuko', 'simple', 'face', bYaw(7), rowB, 'White simple 80', [
		'neutrophil',
	]);
	const header = makeLabel(
		[
			'Look-dev line-up: all at 0.85 m, true relative size (20,000x: 1 m = 50 um). Dev text, not student text.',
			'RED CELL (ART D.1): biconcave, no nucleus; 7.8 um = 15.6 cm, rim 2.5 um, centre / rim 0.55 (F-002, F-003).',
			'  Matte, smooth; pale peach with a lighter dimple, deeper rim (model colour, F-008). Board R1 A-02 (SEM), A-01, A-04.',
			'PLATELET (D.2): smooth lens 3.6 x 1.0 um = 7.2 x 2 cm, half a red-cell width (F-017); pale grey. Board A-02, A-13.',
			'WHITE CELL (D.3): rough folded sphere about as wide as a red cell (F-020): 8.3 / 6.5 um; no nucleus seen; pearl.',
		],
		1.3,
		0.2,
		{ align: 'left', pxPerM: 1500 },
	);
	placeFacing(header, eye, 0, 19, 1.7);
	group.add(header);
	return { group, meshes };
}

/**
 * The seat hole of the wall (bio/wall.js SEAT_HOLE_RADIUS) against the real
 * cockpit: rays from E and from E moved 0.15 m (six directions) down into
 * the cockpit and over the sill (elevation -25 to -85, all yaws), with the
 * cockpit floor at the tracked floor of eye heights 1.10 and 1.35 m. A ray
 * is a GAP if it hits nothing; it SEES THE WALL INSIDE if its first hit is
 * the wall nearer than the sill's inner face (0.61 m). Both must be 0.
 */
function checkSeatHole(cockpit, wallGroup, eye) {
	const near = wallGroup.getObjectByName('Artery_Wall_Near');
	const targets = [cockpit, near];
	const raycaster = new THREE.Raycaster();
	raycaster.far = 10;
	const origin = new THREE.Vector3();
	const dir = new THREE.Vector3();
	const offsets = [
		[0, 0, 0],
		[0.15, 0, 0],
		[-0.15, 0, 0],
		[0, 0.15, 0],
		[0, -0.15, 0],
		[0, 0, 0.15],
		[0, 0, -0.15],
	];
	const floor = cockpit.getObjectByName('Cockpit_Floor');
	const floorBefore = floor ? floor.position.y : 0;
	const out = {
		rays: 0,
		gaps: 0,
		wallInsideCockpit: 0,
		hitCockpit: 0,
		hitWall: 0,
		eyeHeights: [1.1, 1.35],
		gapRays: [],
		edgeRetests: 0,
	};
	for (const eyeHeight of out.eyeHeights) {
		setFloorHeight(cockpit, SIZES.eyeAboveWall - eyeHeight);
		cockpit.updateMatrixWorld(true);
		for (const o of offsets)
			for (let e = -25; e >= -85; e -= 10)
				for (let yaw = 0; yaw < 360; yaw += 15) {
					origin.set(eye.x + o[0], eye.y + o[1], eye.z + o[2]);
					dirFrom(yaw, e, dir);
					raycaster.set(origin, dir);
					let hit = raycaster.intersectObjects(targets, true)[0];
					if (!hit) {
						// A ray exactly along a shared triangle edge can slip
						// through the ray test: retest it turned by 0.01 degree.
						out.edgeRetests++;
						dirFrom(yaw + 0.01, e - 0.01, dir);
						raycaster.set(origin, dir);
						hit = raycaster.intersectObjects(targets, true)[0];
					}
					out.rays++;
					if (!hit) {
						out.gaps++;
						if (out.gapRays.length < 6)
							out.gapRays.push({ eyeHeight, offset: o, yaw, elevation: e });
					} else if (hit.object === near) {
						out.hitWall++;
						if (Math.hypot(hit.point.x - eye.x, hit.point.z - eye.z) < 0.61)
							out.wallInsideCockpit++;
					} else out.hitCockpit++;
				}
	}
	setFloorHeight(cockpit, floorBefore);
	return out;
}

/**
 * Near red cells of the REAL Scene 1 lanes (src/sim, P100), seen from E:
 * how many lie in each distance band, how many of them above +30 degrees,
 * and their angular size, with the hull ridge on and off. Sampled at
 * `samples` values of the travel G. For the "large cells overhead" look
 * question (T-005 step 3): the dissolve of UI-07 covers 0.75-1.0 m only.
 */
function probeNearCells(samples = 24) {
	const eye = [0, SIZES.eyeAboveWall, 0];
	const bands = [0.75, 1.0, 1.25, 1.5, 2.0, 3.0];
	const run = (hull) => {
		const pop = createFlowPopulation({ tier: 'p100', scene: 1, hull });
		const settings = { seed: pop.seed, hull: pop.hull };
		const rec = createCellRecord();
		const counts = bands.slice(1).map(() => ({ all: 0, overhead: 0 }));
		let inside = 0;
		for (let k = 0; k < samples; k++) {
			const G = k * 37.3;
			for (const g of pop.groups) {
				if (g.kind !== 'red') continue;
				for (let i = 0; i < g.count; i++) {
					cellAt(g, i, G, settings, rec, null);
					if (rec.ui <= 0.01) continue;
					const dx = rec.pos[0] - eye[0];
					const dy = rec.pos[1] - eye[1];
					const dz = rec.pos[2] - eye[2];
					const d = Math.hypot(dx, dy, dz);
					if (d < bands[0]) {
						inside++;
						continue;
					}
					const b = bands.findIndex((v, n) => n > 0 && d < v) - 1;
					if (b < 0) continue;
					counts[b].all++;
					if (Math.asin(dy / d) > deg(30)) counts[b].overhead++;
				}
			}
		}
		return {
			hull: pop.hull,
			insideKeepOut: +(inside / samples).toFixed(2),
			perFrame: counts.map((c, n) => ({
				band: `${bands[n]}-${bands[n + 1]} m`,
				cells: +(c.all / samples).toFixed(2),
				above30deg: +(c.overhead / samples).toFixed(2),
				angularDiameterDeg: +(
					2 *
					Math.atan(SIZES.rbcDiameter / 2 / bands[n]) *
					(180 / Math.PI)
				).toFixed(1),
			})),
		};
	};
	return { samples, ridgeOn: run(true), ridgeOff: run(false) };
}

/**
 * Dev overlay of the view `shell`: the outlines of the UI zones the shell
 * keeps free (bio/shell.js, bio review B-4), drawn on the UI shell (1.25 m
 * round E) as cyan lines, both sides for the mirrored zones.
 */
function buildZoneOutlines(eye) {
	const group = new THREE.Group();
	group.name = 'Dev_ShellUiZones';
	const material = new THREE.LineBasicMaterial({
		color: PALETTE.uiCyan,
		toneMapped: false,
		fog: false,
		depthTest: false,
	});
	for (const key of ['P_CAPTION', 'S', 'M', 'L', 'F', 'C', 'C_TEACHER']) {
		const z = ZONES[key];
		const sides = z.mirror ? [1, -1] : [1];
		for (const side of sides) {
			const y0 = side > 0 ? z.yaw[0] : -z.yaw[1];
			const y1 = side > 0 ? z.yaw[1] : -z.yaw[0];
			const pts = [];
			const n = 24;
			for (let i = 0; i <= n; i++) pts.push([y0 + ((y1 - y0) * i) / n, z.elev[0]]);
			for (let i = 0; i <= n; i++) pts.push([y1, z.elev[0] + ((z.elev[1] - z.elev[0]) * i) / n]);
			for (let i = 0; i <= n; i++) pts.push([y1 - ((y1 - y0) * i) / n, z.elev[1]]);
			for (let i = 0; i <= n; i++) pts.push([y0, z.elev[1] - ((z.elev[1] - z.elev[0]) * i) / n]);
			const geometry = new THREE.BufferGeometry().setFromPoints(
				pts.map(([yw, el]) => dirFrom(yw, el).multiplyScalar(1.25).add(eye)),
			);
			const line = new THREE.Line(geometry, material);
			line.renderOrder = 999;
			group.add(line);
		}
	}
	return group;
}

/** Triangles and draws of the visible meshes under `root` (per eye). */
function countVisible(root) {
	let triangles = 0;
	let draws = 0;
	const meshes = [];
	root.traverseVisible((o) => {
		if (!o.isMesh) return;
		const g = o.geometry;
		const tris = (g.index ? g.index.count : g.attributes.position.count) / 3;
		const instances = o.isInstancedMesh ? o.count : 1;
		if (instances <= 0) return;
		triangles += tris * instances;
		draws += 1;
		meshes.push({ name: o.name, instances, triangles: tris * instances });
	});
	return { triangles, draws, meshes };
}

export function startDevScene(globals, frameHooks, options) {
	const started = performance.now();
	const { scene, camera, renderer } = globals;
	const params = options.params || {};
	const query = Object.assign({}, params.query || {});
	// `look=` is an alias of `view=`: tools/shot.sh also gives `view` to the
	// desktop camera presets (debug-views.js), which then report an error.
	if (query.look && !query.view) query.view = query.look;
	const view = VIEWS.includes(query.view) ? query.view : 'lineup';
	let tierName = 'p100';
	if (query.tier && SCENE1_TIERS[query.tier]) tierName = query.tier;
	else if (Number.isFinite(params.k) && TIER_BY_K[params.k])
		tierName = TIER_BY_K[params.k];
	const notes = [];
	if (query.view && !VIEWS.includes(query.view))
		notes.push(`unknown view "${query.view}" (known: ${VIEWS.join(', ')})`);

	// The haze patch (src/render owns the installed one; see bio/haze.js).
	const installedHaze = installHazeChunks();
	scene.fog = createHazeFog();
	scene.background = new THREE.Color(PALETTE.bloodHaze);
	const launchPanel = scene.getObjectByName('UI_LaunchPanel');
	if (launchPanel) launchPanel.visible = false;
	// The cockpit stays (src/core); its floor is put where a TALL student's
	// tracked floor lies (eye height 1.35 m: 0.15 m under the wall plane),
	// the case the wall's seat hole is for.
	const cockpit = scene.getObjectByName('Cockpit_Root');
	if (cockpit) setFloorHeight(cockpit, SIZES.eyeAboveWall - 1.35);
	// The controller rays cross the line-up: their drawn children are
	// hidden every frame below (they are added when a controller connects).
	const raySpaces = ['Controller_Ray_0', 'Controller_Ray_1']
		.map((n) => scene.getObjectByName(n))
		.filter(Boolean);
	// Stock lights: point the key along the lamp (only the stock materials use it).
	const key = scene.getObjectByName('Light_Key');
	if (key) key.position.copy(lampDirection()).multiplyScalar(-3);

	// The seat frame of src/core/layout.js: wall plane y = 0, E 1.20 m above
	// it (placement moves the player rig, never the world).
	const eye = new THREE.Vector3(0, SIZES.eyeAboveWall, 0);
	const wallY = 0;
	const root = new THREE.Group();
	root.name = 'Dev_Cells';
	scene.add(root);

	const wall = createWall();
	wall.group.position.set(eye.x, wallY, eye.z);
	root.add(wall.group);

	const textures = createCellTextures();
	const pops = createScene1Populations({ tier: tierName, textures });
	placeStaticPopulation(pops, eye, wallY);
	root.add(pops.group);

	const marks = createCellMarks([
		pops.meshes.plateletDetailed,
		pops.meshes.plateletSimple,
	]);

	// The real lanes (src/sim) with their own marks, time stopped.
	const flow = createScene1Flow({ tier: tierName });
	flow.clock.setRunning(false);
	const flowPlatelets = flow.meshes.filter(
		(m) => m.userData.flow && m.userData.flow.kind === 'platelet',
	);
	const flowMarks = createCellMarks(flowPlatelets);
	root.add(flow.group);

	const lineup = buildLineup(eye, textures);
	root.add(lineup.group);

	const shell = createTrueDensityShell({ textures });
	shell.group.position.copy(eye);
	root.add(shell.group);
	root.updateMatrixWorld(true);

	let picture = null;
	let pictureError = null;
	try {
		picture = renderShellPicture(renderer, shell, eye, { fog: scene.fog });
	} catch (err) {
		pictureError = String(err && err.message ? err.message : err);
		notes.push(`picture: ${pictureError}`);
	}
	const pictureGroup = new THREE.Group();
	pictureGroup.name = 'Dev_ShellPicture';
	if (picture) {
		const w = 2 * PAGE_RADIUS * Math.tan(deg(20));
		const h = 2 * PAGE_RADIUS * Math.tan(deg(14.9 / 2));
		const texture = new THREE.CanvasTexture(picture.canvas);
		texture.colorSpace = THREE.SRGBColorSpace;
		texture.anisotropy = 4;
		const quad = new THREE.Mesh(
			new THREE.PlaneGeometry(w, h),
			new THREE.MeshBasicMaterial({
				map: texture,
				toneMapped: false,
				fog: false,
			}),
		);
		quad.name = 'Dev_ShellPicture_Image';
		placeFacing(quad, eye, 0, -1.5, PAGE_RADIUS);
		const frame = new THREE.Mesh(
			new THREE.PlaneGeometry(w + 0.04, h + 0.09),
			new THREE.MeshBasicMaterial({
				color: new THREE.Color(0x141a21),
				toneMapped: false,
				fog: false,
			}),
		);
		frame.name = 'Dev_ShellPicture_Page';
		placeFacing(frame, eye, 0, -1.5, PAGE_RADIUS + 0.005);
		frame.position.y -= 0.02;
		const foot = makeLabel(
			[
				`[foot is src/ui's] about ${picture.foot.magnification.toLocaleString('en-US')}x drawn/real at the centre; 10 um bar = ${(picture.foot.scaleBar10umM * 100).toFixed(1)} cm (${picture.foot.scaleBar10umDeg} deg)`,
			],
			w,
			0.03,
			{ pxPerM: 1400 },
		);
		placeFacing(foot, eye, 0, -1.5 - 14.9 / 2 - 1.0, PAGE_RADIUS - 0.002);
		pictureGroup.add(frame, quad, foot);
	}
	root.add(pictureGroup);

	const parts = {
		wall: wall.group,
		populations: pops.group,
		lineup: lineup.group,
		shell: shell.group,
		picture: pictureGroup,
		flow: flow.group,
		zones: buildZoneOutlines(eye),
	};
	root.add(parts.zones);
	const VIEW_PARTS = {
		lineup: ['wall', 'lineup'],
		wall: ['wall', 'populations'],
		shell: ['shell', 'zones'],
		picture: ['wall', 'populations', 'picture'],
		marks: ['wall', 'populations'],
		flow: ['wall', 'flow'],
	};
	const highlight = (amount, list) => {
		for (const m of list) setCellHighlight(m.material, amount);
	};
	const showView = (name) => {
		for (const [part, object] of Object.entries(parts))
			object.visible = VIEW_PARTS[name].includes(part);
		highlight(name === 'marks' ? 1 : 0, [
			pops.meshes.plateletDetailed,
			pops.meshes.plateletSimple,
		]);
		highlight(name === 'flow' && query.marks ? 1 : 0, flowPlatelets);
	};

	// Compile every view now: nothing compiles in the session.
	for (const object of Object.values(parts)) object.visible = true;
	marks.setAmount(1);
	flowMarks.setAmount(1);
	renderer.compile(scene, camera);
	marks.setAmount(0);
	flowMarks.setAmount(0);
	const perView = {};
	for (const name of VIEWS) {
		showView(name);
		const c = countVisible(root);
		perView[name] = {
			perEye: { triangles: c.triangles, draws: c.draws },
			perFrame: { triangles: 2 * c.triangles, draws: 2 * c.draws },
			meshes: c.meshes,
		};
	}
	showView(view);

	// Per frame: only the head position for the near dissolve (UI-07).
	const head = BIO_SHARED.uHeadPos.value;
	frameHooks.push((delta) => {
		camera.getWorldPosition(head);
		if (flow.group.visible) flow.update(delta || 0, head);
		for (let r = 0; r < raySpaces.length; r++) {
			const children = raySpaces[r].children;
			for (let i = 0; i < children.length; i++) children[i].visible = false;
		}
	});

	const seatHole = cockpit ? checkSeatHole(cockpit, wall.group, eye) : null;
	if (seatHole && (seatHole.gaps || seatHole.wallInsideCockpit))
		notes.push(
			`seat hole: ${seatHole.gaps} gap rays, ${seatHole.wallInsideCockpit} rays see the wall inside the cockpit`,
		);
	const sight = {
		// A-17 in the world window (yaw +/-21, elevation -3 to +17), on the
		// rows drawn in the world (outside the cockpit), from E and from E
		// moved 0.15 m in six directions.
		window: Object.fromEntries(
			[
				['E', [0, 0, 0]],
				['right15', [0.15, 0, 0]],
				['left15', [-0.15, 0, 0]],
				['up15', [0, 0.15, 0]],
				['down15', [0, -0.15, 0]],
				['forward15', [0, 0, -0.15]],
				['back15', [0, 0, 0.15]],
			].map(([k, o]) => [
				k,
				shellSightLines(shell.drawnRows, o, WINDOW_BAND, [42, 20]),
			]),
		),
		// The picture's band (140 x 52), all rows (the picture has no cockpit).
		pictureBandAllRows: shellSightLines(shell.rows),
	};
	const textureList = [
		...wall.textures,
		textures.ruffle,
		...shell.textures,
	].map((t) => ({
		name: t.name,
		size: t.image ? [t.image.width, t.image.height] : null,
		mib: +((t.userData.bytes || 0) / 1048576).toFixed(2),
	}));
	if (picture)
		textureList.push({
			name: 'S1-07 picture (canvas for src/ui; resident as a texture)',
			size: [picture.width, picture.height],
			mib: +(picture.bytesResidentIfTexture / 1048576).toFixed(2),
		});
	const fullCount = pops.meshes.rbcFull.count;
	const nearCells = query.near ? probeNearCells() : null;
	const buildMs = Math.round(performance.now() - started);
	return {
		ready: Promise.resolve(true),
		report: () => ({
			name: 'cells',
			view,
			tier: tierName,
			views: perView,
			counts: Object.fromEntries(
				Object.entries(pops.meshes).map(([k, m]) => [k, m.count]),
			),
			thinningN: fullCount ? Math.round(78375 / fullCount) : null,
			rbcProfile: RBC_PROFILE.assertion,
			wall: wall.stats,
			seatHole,
			shell: { ...shell.stats, sightLines: sight },
			picture: picture
				? {
						size: [picture.width, picture.height],
						fieldDeg: picture.fieldDeg,
						projection: picture.projection,
						foot: picture.foot,
						ms: picture.ms,
					}
				: { error: pictureError },
			textures: textureList,
			texturesMiB: +textureList.reduce((a, t) => a + t.mib, 0).toFixed(2),
			hazePatch: installedHaze
				? 'installed by this scene (bio/haze.js proposal)'
				: 'already installed',
			nearCells,
			marks: { static: marks.stats, flow: flowMarks.stats },
			buildMs,
			notes,
		}),
	};
}
