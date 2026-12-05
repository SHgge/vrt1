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
 *   scanCandidate(origin, dir)        the cell the aim cone offers (UI-63);
 *                                     the `pick` of src/core's scan
 *   findCell(kind)                    a scannable cell (driver, hints)
 *   anchor / setAnchorRing(on)        the red cell of the last dial mark
 *                                     (S0-06, bio review M-4): above the
 *                                     panels in zone W, ringed from
 *                                     S0-06.cap.5 to S0-06.fbr.2
 *   labels.Nlabel                     the thinning of what is DRAWN now:
 *                                     the sim's N while the flow cells are
 *                                     drawn, 1 in the true-density shell
 *                                     (SCRIPT STRIP.fld.thin.1), 0 while
 *                                     no cells are drawn (real speed: the
 *                                     cells are hidden, bio review m-8)
 */
import * as THREE from 'three';

import { cellAt, createCellRecord } from '../sim/population.js';
import { createCellTextures, createScanPlateMeshes } from '../bio/cells.js';
import { createTrueDensityShell, renderShellPicture } from '../bio/shell.js';
import { EYE_Y } from '../core/layout.js';
import { K_DEFAULT } from '../sim/params.js';
import { createCellMarks } from '../bio/marks.js';
import { createScene1Flow } from '../sim/scene1-flow.js';
import { createWall } from '../bio/wall.js';
import { kindDensity } from '../sim/lanes.js';
import { setCellHighlight } from '../bio/cell-material.js';
import { shareWallTextures } from './shared-textures.js';

const DEG = Math.PI / 180;
/** UI-63: aim cone half-angle, offered distances, angular speed limit. */
const CONE_DEG = 3;
const SCAN_MIN_M = 0.75;
const SCAN_MAX_M = 10;
const SCAN_MAX_DEG_S = 20;
/** S1-08: tracer 6 m ahead, from near the wall upwards: a ribbon of
 *  0.3 degree (a few cm of scene; bio review M-10, UI-80 >= 0.15). */
const TRACER_Z = -6;
const TRACER_POINTS = 48;
const TRACER_TOP = 9;
const TRACER_HALF_W = Math.abs(TRACER_Z) * Math.tan(0.15 * DEG);
/** M-4: the anchor cell of the last dial mark: above the full panel (top
 *  +9.5) inside zone W (up to +17), near the middle, 1.8-5 m away. */
const ANCHOR = { elev: [11, 16], yaw: 12, dist: [1.8, 3.6] };

/**
 * @param {{ renderer: THREE.WebGLRenderer, scene: THREE.Scene, tier: string }} o
 */
export function createWorld1({ renderer, scene, tier }) {
	const root = new THREE.Group();
	root.name = 'Artery_Root';
	root.visible = false;
	const wall = shareWallTextures(createWall());
	root.add(wall.group);
	const flow = createScene1Flow({ tier, K: K_DEFAULT });
	root.add(flow.group);
	const pop = flow.population;
	const settings = { seed: pop.seed, hull: pop.hull };
	// S1-06: the find-marks of the platelets (src/bio/marks.js), in the
	// graph before the warm-up; setCellHighlight drives rim and rings.
	const plateletMarks = createCellMarks(flow.meshes.filter((m) => m.userData.flow && m.userData.flow.kind === 'platelet'));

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

	// Tracer of S1-08: a ribbon across the stream (two vertices per point,
	// offset sideways from the line in the plane facing E), moved on the
	// CPU into preallocated arrays.
	const tracerPos = new Float32Array(TRACER_POINTS * 2 * 3);
	const tracerGeo = new THREE.BufferGeometry();
	tracerGeo.setAttribute('position', new THREE.BufferAttribute(tracerPos, 3));
	const tracerIndex = [];
	for (let i = 0; i < TRACER_POINTS - 1; i++) {
		const a = 2 * i;
		tracerIndex.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
	}
	tracerGeo.setIndex(tracerIndex);
	const tracerMat = new THREE.MeshBasicMaterial({ color: 0x62d6e8, toneMapped: false, side: THREE.DoubleSide });
	tracerMat.name = 'Artery_TracerMaterial';
	const tracerX = new Float32Array(TRACER_POINTS);
	const tracerY = new Float32Array(TRACER_POINTS);
	const tracer = new THREE.Mesh(tracerGeo, tracerMat);
	tracer.name = 'Artery_Tracer';
	tracer.visible = false;
	tracer.frustumCulled = false;
	tracer.userData.cpuDriven = true;
	root.add(tracer);
	let tracerG0 = 0;

	let timeMode = 'stopped';
	let calm = false;
	let density = false;
	let anchorOn = false;
	flow.clock.setRunning(false);

	function applyRunning() {
		// Real speed is never drawn in the world (UI-05): the cells are
		// hidden and the small screen of the read-out slot shows it.
		flow.clock.setRunning(timeMode === 'slow' && !calm && !density);
		const show = !calm && timeMode !== 'real' && !(density && densityForm === 'shell');
		for (const m of flow.meshes) m.visible = show;
		wall.group.visible = !(density && densityForm === 'shell');
		anchorRing.visible = anchorOn && !calm && show;
	}
	let densityForm = 'shell';

	/** The thinning of what is drawn now (see the file header). */
	const labels = {
		get N() {
			return flow.labels.N;
		},
		get Nlabel() {
			if (density && densityForm === 'shell') return 1;
			if (timeMode === 'real') return 0;
			return flow.labels.Nlabel;
		},
		/** The sim's own value, whatever is drawn. */
		get simNlabel() {
			return flow.labels.Nlabel;
		},
		get tier() {
			return flow.labels.tier;
		},
	};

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
		// S1-04: the cell the search assist steers comes first when it is
		// in reach (src/sim white-assist, S1 D.5).
		if (kind === 'white' && pop.assist) {
			const a = pop.assist;
			if (!whiteTypes || whiteTypes.includes(a.group.level)) {
				const c = { group: a.group, index: a.index, kind: 'white', level: a.group.level, dist: 0 };
				cellAt(a.group, a.index, flow.clock.state.G, settings, rec, head);
				const d = Math.hypot(rec.pos[0], rec.pos[1] - EYE_Y, rec.pos[2]);
				const yaw = Math.atan2(rec.pos[0], -rec.pos[2]) / DEG;
				const elev = Math.atan2(rec.pos[1] - EYE_Y, Math.hypot(rec.pos[0], rec.pos[2])) / DEG;
				if (rec.scale >= 0.6 && d >= 1.5 && d <= 8 && Math.abs(yaw) <= 25 && elev >= -12 && elev <= 15) {
					c.dist = d;
					return c;
				}
			}
		}
		return findCellIn(kind, whiteTypes, true) || findCellIn(kind, whiteTypes, false);
	}

	/** M-4: a red cell in zone W above the panels (see ANCHOR), the one
	 *  nearest to (yaw 0, elevation 13), at the clock of boot (time is
	 *  stopped until S1-01, so it hangs there through S0-06). */
	function findAnchor() {
		let best = null;
		let score = Infinity;
		eachCell(
			(g, i, r) => {
				const dx = r.pos[0];
				const dy = r.pos[1] - EYE_Y;
				const dz = r.pos[2];
				const dist = Math.hypot(dx, dy, dz);
				if (dist < ANCHOR.dist[0] || dist > ANCHOR.dist[1]) return;
				const yaw = Math.atan2(dx, -dz) / DEG;
				const elev = Math.atan2(dy, Math.hypot(dx, dz)) / DEG;
				if (Math.abs(yaw) > ANCHOR.yaw || elev < ANCHOR.elev[0] || elev > ANCHOR.elev[1]) return;
				// Near enough to compare with the outline beside it.
				const s = Math.abs(yaw) + Math.abs(elev - 13) + 4 * dist;
				if (s < score) {
					score = s;
					best = { group: g, index: i, kind: g.kind, level: g.level, dist };
				}
			},
			['red'],
		);
		return best || findCell('red');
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
	const camDir = new THREE.Vector3();
	const camQuat = new THREE.Quaternion();
	const tracerSide = new THREE.Vector3();

	// M-4: the anchor cell and its ring (the 1000x ring style: cyan, stroke
	// 0.25 degree, 0.5 degree clear of the cell's edge). Built once here:
	// the cell does not move while time is stopped.
	const anchor = findAnchor();
	const anchorPos = new THREE.Vector3();
	let anchorRing;
	{
		if (anchor) positionOf(anchor, anchorPos);
		else anchorPos.set(0, EYE_Y + 0.6, -3);
		const d = anchorPos.distanceTo(eye);
		const cellDeg = Math.atan(0.078 / d) / DEG;
		const rIn = d * Math.tan((cellDeg + 0.5) * DEG);
		const rOut = d * Math.tan((cellDeg + 0.75) * DEG);
		anchorRing = new THREE.Mesh(new THREE.RingGeometry(rIn, rOut, 48), ringMat);
		anchorRing.name = 'Artery_AnchorRing';
		anchorRing.position.copy(anchorPos);
		anchorRing.lookAt(eye);
		anchorRing.visible = false;
		root.add(anchorRing);
	}

	return {
		root,
		wall,
		flow,
		pop,
		shell,
		scanMeshes,
		labels,
		plateletMarks,
		anchor,
		anchorPos,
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
		/** The aim cone itself is src/core's scan (scene1.js); this only
		 *  clears the candidate ring when scanning stops. */
		setScanning(on) {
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
		/** M-4: the ring round the anchor cell (S0-06.cap.5 to .fbr.2). */
		setAnchorRing(on) {
			anchorOn = !!on;
			applyRunning();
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
			camera.getWorldQuaternion(camQuat);
			camDir.set(0, 0, -1).applyQuaternion(camQuat);
			head[0] = camPos.x;
			head[1] = camPos.y;
			head[2] = camPos.z;
			// The flow group is the seat frame (root and group untransformed),
			// so head and gaze go in as world vectors (sim 25c3252).
			flow.update(delta, camPos, camDir);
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
					tracerX[i] = -1.5 + y * (1 - y / 60) * dG;
					tracerY[i] = y;
				}
				for (let i = 0; i < TRACER_POINTS; i++) {
					// Sideways in the plane z = TRACER_Z: the line's normal.
					const a = i > 0 ? i - 1 : i;
					const b = i < TRACER_POINTS - 1 ? i + 1 : i;
					tracerSide.set(tracerY[b] - tracerY[a], -(tracerX[b] - tracerX[a]), 0).normalize();
					const k = 6 * i;
					tracerPos[k] = tracerX[i] - tracerSide.x * TRACER_HALF_W;
					tracerPos[k + 1] = tracerY[i] - tracerSide.y * TRACER_HALF_W;
					tracerPos[k + 2] = TRACER_Z;
					tracerPos[k + 3] = tracerX[i] + tracerSide.x * TRACER_HALF_W;
					tracerPos[k + 4] = tracerY[i] + tracerSide.y * TRACER_HALF_W;
					tracerPos[k + 5] = TRACER_Z;
				}
				tracerGeo.attributes.position.needsUpdate = true;
			}
		},
	};
}
