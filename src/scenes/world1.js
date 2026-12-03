/**
 * @file The world of Scene 1: the artery wall, the flowing blood, the
 * true-density view of S1-07, the scanner's aim cone and the tracer of
 * S1-08 (owner: lesson-designer for composition; geometry, materials and
 * motion are src/bio's and src/sim's).
 *
 * src/sim is imported module by module, never through its barrel
 * (src/sim/index.js): the barrel also carries the audits of the dev chunk,
 * which would then stay in the student's main chunk.
 *
 * Seat frame = world frame: the wall surface is y = 0 under the design eye
 * E (0, 1.20, 0), the flow runs along X (UI-15). The wall comes from
 * src/bio `createWall` (with its hole under the cockpit), the cells from
 * src/sim `createScene1Flow` (lanes, the vertex chunk, src/bio geometry
 * and materials, the UI keep-out). Nothing is created per frame.
 *
 *   setTime('stopped'|'real'|'slow')  the travel clock (S1-01)
 *   setCalm(on)                       RC-12: cells hidden, clock stopped
 *   setDensity(on, form)              S1-07: 'shell' = the still true
 *                                     density shell round E, wall and flow
 *                                     not submitted; 'picture' = nothing in
 *                                     the world changes (the figure page
 *                                     shows the boot picture)
 *   scanCandidate(origin, dir)        the cell the aim cone offers (UI-63)
 *   findCell(kind)                    a scannable cell (driver, hints)
 */
import * as THREE from 'three';

import { cellAt, createCellRecord } from '../sim/population.js';
import { createCellTextures, createScanPlateMeshes } from '../bio/cells.js';
import { createTrueDensityShell, renderShellPicture } from '../bio/shell.js';
import { EYE_Y } from '../core/layout.js';
import { K_DEFAULT } from '../sim/params.js';
import { createScene1Flow } from '../sim/scene1-flow.js';
import { createWall } from '../bio/wall.js';
import { kindDensity } from '../sim/lanes.js';
import { setCellHighlight } from '../bio/cell-material.js';

const DEG = Math.PI / 180;
/** UI-63: aim cone half-angle, offered distances, angular speed limit. */
const CONE_DEG = 3;
const SCAN_MIN_M = 0.75;
const SCAN_MAX_M = 10;
const SCAN_MAX_DEG_S = 20;
/** S1-08: tracer line 6 m ahead, from near the wall upwards. */
const TRACER_Z = -6;
const TRACER_POINTS = 48;
const TRACER_TOP = 9;

/**
 * @param {{ renderer: THREE.WebGLRenderer, scene: THREE.Scene, tier: string }} o
 */
export function createWorld1({ renderer, scene, tier }) {
	const root = new THREE.Group();
	root.name = 'Artery_Root';
	root.visible = false;
	const wall = createWall();
	root.add(wall.group);
	const flow = createScene1Flow({ tier, K: K_DEFAULT });
	root.add(flow.group);
	const pop = flow.population;
	const settings = { seed: pop.seed, hull: pop.hull };

	// Scan copies and the true-density shell (src/bio).
	const textures = createCellTextures();
	const scanMeshes = createScanPlateMeshes(textures);
	const shell = createTrueDensityShell({ textures });
	const eye = new THREE.Vector3(0, EYE_Y, 0);
	shell.group.position.copy(eye);
	shell.group.visible = false;
	root.add(shell.group);

	// Aim-cone outline (a ring that faces E) and the hint-2 ring.
	const ringMat = new THREE.MeshBasicMaterial({ color: 0x62d6e8, toneMapped: false, fog: false, transparent: true });
	ringMat.name = 'Artery_ScanRingMaterial';
	const ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40), ringMat);
	ring.name = 'Artery_ScanCandidate';
	ring.visible = false;
	ring.userData.cpuDriven = true;
	root.add(ring);
	const hintRing = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 40), ringMat);
	hintRing.name = 'Artery_ScanHint';
	hintRing.visible = false;
	hintRing.userData.cpuDriven = true;
	root.add(hintRing);

	// Tracer of S1-08: a thin line across the stream, moved on the CPU.
	const tracerPos = new Float32Array(TRACER_POINTS * 3);
	const tracerGeo = new THREE.BufferGeometry();
	tracerGeo.setAttribute('position', new THREE.BufferAttribute(tracerPos, 3));
	const tracerMat = new THREE.LineBasicMaterial({ color: 0x62d6e8 });
	tracerMat.name = 'Artery_TracerMaterial';
	const tracer = new THREE.Line(tracerGeo, tracerMat);
	tracer.name = 'Artery_Tracer';
	tracer.visible = false;
	tracer.frustumCulled = false;
	tracer.userData.cpuDriven = true;
	root.add(tracer);
	let tracerG0 = 0;

	// The invisible catch of the scanner: a press in ANY direction the
	// student turns to (a white cell may hang beside or above the seat;
	// the interaction system hits flat targets only, so the catch is an
	// open hexagonal drum of six walls at 3.2 m and a lid). The cell is
	// chosen by the aim cone, not by these plates. Panels and the bar are
	// nearer, so they still take a ray that crosses them.
	const catchMeshes = [];
	const catchGroup = new THREE.Group();
	catchGroup.name = 'Artery_ScanCatch';
	catchGroup.visible = false;
	const catchMat = new THREE.MeshBasicMaterial({ visible: false });
	const CATCH_R = 3.2;
	const wallW = 2 * CATCH_R * Math.tan(Math.PI / 6) + 0.05;
	for (let i = 0; i < 6; i++) {
		const a = (i * Math.PI) / 3;
		const plate = new THREE.Mesh(new THREE.PlaneGeometry(wallW, 12), catchMat);
		plate.name = `Artery_ScanCatch_${i}`;
		plate.position.set(-Math.sin(a) * CATCH_R, EYE_Y + 4, -Math.cos(a) * CATCH_R);
		plate.rotation.y = a;
		catchGroup.add(plate);
		catchMeshes.push(plate);
	}
	const lid = new THREE.Mesh(new THREE.PlaneGeometry(2 * CATCH_R + 0.2, 2 * CATCH_R + 0.2), catchMat);
	lid.name = 'Artery_ScanCatch_Lid';
	lid.position.set(0, EYE_Y + 6, 0);
	lid.rotation.x = Math.PI / 2;
	catchGroup.add(lid);
	catchMeshes.push(lid);
	scene.add(catchGroup);

	let timeMode = 'stopped';
	let calm = false;
	let density = false;
	flow.clock.setRunning(false);

	function applyRunning() {
		// Real speed is never drawn in the world (UI-05): the cells are
		// hidden and the small screen of the read-out slot shows it.
		flow.clock.setRunning(timeMode === 'slow' && !calm && !density);
		const show = !calm && timeMode !== 'real' && !(density && densityForm === 'shell');
		for (const m of flow.meshes) m.visible = show;
		wall.group.visible = !(density && densityForm === 'shell');
	}
	let densityForm = 'shell';

	const rec = createCellRecord();
	const tmp = new THREE.Vector3();
	const head = [0, EYE_Y, 0];

	/** Kind of a flow group: 'red' | 'platelet' | 'white'. */
	function eachCell(fn, kinds = null) {
		const G = flow.clock.state.G;
		for (const g of pop.groups) {
			if (kinds && !kinds.includes(g.kind)) continue;
			for (let i = 0; i < g.count; i++) {
				cellAt(g, i, G, settings, rec, head);
				if (rec.scale < 0.6) continue;
				if (fn(g, i, rec) === false) return;
			}
		}
	}

	function angularSpeedDeg(y0, dist) {
		const speed = y0 * (1 - y0 / 60) * flow.clock.state.rate;
		return (speed / Math.max(0.1, dist)) / DEG;
	}

	/** Best cell inside the aim cone along (origin, dir); null if none. */
	function scanCandidate(origin, dir, kinds = null) {
		let best = null;
		let bestAngle = CONE_DEG * DEG;
		eachCell((g, i, r) => {
			tmp.set(r.pos[0] - origin.x, r.pos[1] - origin.y, r.pos[2] - origin.z);
			const dist = tmp.length();
			if (dist < SCAN_MIN_M || dist > SCAN_MAX_M) return;
			const c = tmp.dot(dir) / dist;
			if (c <= 0) return;
			const a = Math.acos(Math.min(1, c));
			if (a >= bestAngle) return;
			if (angularSpeedDeg(r.y0, dist) > SCAN_MAX_DEG_S) return;
			bestAngle = a;
			best = { group: g, index: i, kind: g.kind, level: g.level, dist };
		}, kinds);
		return best;
	}

	function positionOf(c, out) {
		cellAt(c.group, c.index, flow.clock.state.G, settings, rec, head);
		return out.set(rec.pos[0], rec.pos[1], rec.pos[2]);
	}

	/**
	 * A scannable cell of `kind` in the forward view (yaw within 25,
	 * elevation -12 to +15, 1.5-8 m), nearest to straight ahead; white
	 * cells of `whiteTypes` only if given.
	 */
	function findCell(kind, whiteTypes = null) {
		return findCellIn(kind, whiteTypes, true) || findCellIn(kind, whiteTypes, false);
	}

	/** `ahead`: the forward view only; else any direction the student can
	 *  turn to (1.5-9 m, elevation -12 to +70 degrees), nearest to ahead. */
	function findCellIn(kind, whiteTypes, ahead) {
		let best = null;
		let score = Infinity;
		eachCell(
			(g, i, r) => {
				if (whiteTypes && g.kind === 'white' && !whiteTypes.includes(g.level)) return;
				const dx = r.pos[0];
				const dy = r.pos[1] - EYE_Y;
				const dz = r.pos[2];
				const dist = Math.hypot(dx, dy, dz);
				if (dist < 1.5 || dist > (ahead ? 8 : 9)) return;
				const yaw = Math.atan2(dx, -dz) / DEG;
				const elev = Math.atan2(dy, Math.hypot(dx, dz)) / DEG;
				if (ahead && (Math.abs(yaw) > 25 || elev < -12 || elev > 15)) return;
				if (!ahead && (elev < -12 || elev > 70)) return;
				if (angularSpeedDeg(r.y0, dist) > SCAN_MAX_DEG_S * 0.5) return;
				const s = Math.abs(yaw) + Math.abs(elev - 2) + dist;
				if (s < score) {
					score = s;
					best = { group: g, index: i, kind: g.kind, level: g.level, dist };
				}
			},
			[kind],
		);
		return best;
	}

	let candidate = null;
	let hintCell = null;
	const camPos = new THREE.Vector3();

	return {
		root,
		wall,
		flow,
		pop,
		shell,
		scanMeshes,
		catchMeshes,
		labels: flow.labels,
		picture: null,
		/** The picture form of S1-07, rendered once at boot (S1 D.7). */
		renderPicture() {
			const wasVisible = root.visible;
			root.visible = true;
			this.picture = renderShellPicture(renderer, shell, eye, { fog: scene.fog });
			root.visible = wasVisible;
			return this.picture;
		},
		show(on) {
			root.visible = !!on;
		},
		get timeMode() {
			return timeMode;
		},
		get K() {
			return flow.clock.state.K;
		},
		setTime(mode, K = K_DEFAULT) {
			timeMode = mode;
			if (mode === 'slow') flow.clock.setK(K, true);
			applyRunning();
		},
		setCalm(on) {
			calm = !!on;
			applyRunning();
		},
		setDensity(on, form = 'shell') {
			density = !!on;
			densityForm = form;
			shell.group.visible = density && form === 'shell';
			applyRunning();
		},
		setPlateletHighlight(amount) {
			for (const m of flow.meshes) if (m.userData.flow && m.userData.flow.kind === 'platelet') setCellHighlight(m.material, amount);
		},
		/** Relative platelet density near the wall and further in (S1-06). */
		plateletShares() {
			return { nearWall: kindDensity('platelet', 0.15), inner: kindDensity('platelet', 3) };
		},
		setScanning(on) {
			catchGroup.visible = !!on;
			if (!on) {
				ring.visible = false;
				candidate = null;
			}
		},
		scanCandidate,
		findCell,
		positionOf,
		setCandidate(c) {
			candidate = c;
			ring.visible = !!c;
		},
		get candidate() {
			return candidate;
		},
		setHintCell(c) {
			hintCell = c;
			hintRing.visible = !!c;
		},
		startTracer() {
			tracerG0 = flow.clock.state.G;
			tracer.visible = true;
		},
		hideTracer() {
			tracer.visible = false;
		},
		/** Per frame: clock, uniforms, rings, tracer. No allocation. */
		update(delta, camera) {
			camera.getWorldPosition(camPos);
			head[0] = camPos.x;
			head[1] = camPos.y;
			head[2] = camPos.z;
			flow.update(delta, camPos);
			if (ring.visible && candidate) {
				positionOf(candidate, ring.position);
				const d = ring.position.distanceTo(camPos);
				ring.scale.setScalar(Math.max(0.05, d * Math.tan(1.4 * DEG)));
				ring.lookAt(camPos);
			}
			if (hintRing.visible && hintCell) {
				positionOf(hintCell, hintRing.position);
				const d = hintRing.position.distanceTo(camPos);
				const pulse = 1 + 0.25 * Math.sin((performance.now() / 1000) * Math.PI);
				hintRing.scale.setScalar(Math.max(0.05, d * Math.tan(1.8 * DEG) * pulse));
				hintRing.lookAt(camPos);
			}
			if (tracer.visible) {
				const dG = flow.clock.state.G - tracerG0;
				for (let i = 0; i < TRACER_POINTS; i++) {
					const y = 0.08 + ((TRACER_TOP - 0.08) * i) / (TRACER_POINTS - 1);
					tracerPos[3 * i] = -1.5 + y * (1 - y / 60) * dG;
					tracerPos[3 * i + 1] = y;
					tracerPos[3 * i + 2] = TRACER_Z;
				}
				tracerGeo.attributes.position.needsUpdate = true;
			}
		},
	};
}
