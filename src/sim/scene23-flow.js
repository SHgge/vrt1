/**
 * @file The simulated content of Scenes 2 and 3, ready to add (owner:
 * hemodynamics-sim-engineer; T-006 Wave 3A; S1 F.2, F.2a, F.3).
 *
 *   const s2 = createScene2Flow({ tier });   artery.add(s2.group);
 *   each frame: s2.update(delta, headInGroupFrame, gazeInGroupFrame);
 *   age dial:   s2.age.step()  (runs of 6.0 / 6.0 / 6.0 / 4.2 s; the flow is
 *               hidden while it runs, RC-11); s2.age.setMark(i) under a fade
 *   relief:     s2.commitRelief() under a world fade (the deposit relief and
 *               the near-wall factor follow the age; done automatically
 *               when the flow is shown again)
 *   S2-04:      s2.monocyte.start() / goIn() / swallow(i) / leave() / skip();
 *               s2.monocyteMeshes.blockFrame = the lifted cell block (move it)
 *   labels:     s2.labels (numbers; clockKey = which time label is true now:
 *               'ageLapse' | 'realSpeed' | 'shortened' | 'slowMotion' |
 *               'still' = nothing moves, strip «Зогссон», STRIP.fld.time.1)
 *
 *   const s3 = createScene3Flow({ tier });   artery.add(s3.group);
 *   each frame: s3.update(delta, head, gaze);
 *   S3-03:      s3.stages.press()  cue 2 s, tear 3 s, six captures, shape
 *               change; the replay then holds at 1 min for the scan
 *   S3-03 scan, S3-04, S3-05: s3.stages.next() plays the next stretch
 *   read:       s3.stages.state (stage, T, q, labelKey, nextLive, ...);
 *               s3.labels.clockKey = labelKey, or 'still' while no flow is
 *               drawn and no clock runs (replay held, flow hidden at READY)
 *   replay:     s3.stages.reset() (also clears the six capture lanes)
 *
 * Both: setCalm(on), setFlowHidden(on) (lesson-forced hide: fades, block),
 * setStillExhibit(on) (clockKey 'still' while no run plays; never for
 * Scene 0), (Scene 2: setCalm(on, { keepBlock: true }) leaves the cell
 * block shown),
 * dispose(). Frame: the flow group of Scene 1 (seat frame, wall at y = 0
 * under E). The wall itself is src/bio's (createWall). Every drawn part is
 * src/bio's (lesion-meshes.js): LDL beads, macrophage hero, cell block,
 * droplets, the deposit slope (s2.deposit / s3.deposit; `placeholders:
 * false` leaves the slope out, for a world that draws its own). Pass
 * `look: { textures, paving, pavingDisordered }` (getTissueTextures(),
 * the wall's paving, createDisorderedPavingTexture()) to share the world's
 * textures; without it the flow makes its own (one 512 x 512 texture).
 * Scene 3's clot instances still carry DEV placeholders (lesion-meshes.js).
 */
import * as THREE from 'three';

import {
	AGE_MARKS,
	CAPTURE,
	CLOT_MOUND,
	DEFAULT_SEED,
	DEFAULT_TIER,
	K_DEFAULT,
	LDL_COUNTS,
	LDL_DRAWN_M,
	LDL_TRUE_NM,
	MAGNIFICATION,
	TEAR_SITE,
} from './params.js';
import { CRACK, TEAR_FLOOR_DEPTH, TEAR_PATCH } from '../bio/deposit-shape.js';
import {
	LEUKO_SIZE,
	createLeukoGeometry,
	createLeukoRuffleTexture,
	createPlateletGeometry,
} from '../bio/small-cells.js';
import {
	ageLabels,
	createAgeClock,
	depositHeight,
	plaqueAt,
} from './plaque.js';
import {
	applyFlowMotion,
	buildFlowGeometry,
	configureFlow,
	createFlowMesh,
	createFlowPopulation,
	setDepositRelief,
	updateFlowUniforms,
} from './population.js';
import {
	arteryToSeat,
	createFlowClock,
	laneTravel,
} from './flow.js';
import {
	buildClotSchedule,
	clotLabels,
	createClotStages,
	stationK,
} from './clot.js';
import {
	buildLdlSchedule,
	createMonocyteTask,
} from './monocyte.js';
import {
	createCaptureHeroes,
	createClotMeshes,
	createDepositRelief,
	createLdlMeshes,
	createMonocyteMeshes,
	createSpikyPlateletGeometry,
	surfaceFrame,
} from './lesion-meshes.js';
import { getTissueTextures, releaseTissueTextures } from '../bio/tissue-textures.js';
import { createCellMaterial } from '../bio/cell-material.js';
import { createDisorderedPavingTexture } from '../bio/plaque.js';
import { createRbcGeometry } from '../bio/rbc-geometry.js';

function geometryFor(group) {
	if (group.kind === 'red') return createRbcGeometry(group.level);
	if (group.kind === 'platelet') return createPlateletGeometry(group.level);
	return createLeukoGeometry('detailed');
}

/** The flowing population of Scenes 2-3 with src/bio's cells (as Scene 1). */
function buildFlow(options, ruffle, owned) {
	const population = createFlowPopulation({
		tier: options.tier || DEFAULT_TIER,
		scene: 2,
		seed: options.seed === undefined ? DEFAULT_SEED : options.seed,
		hull: options.hull,
	});
	const meshes = [];
	for (const g of population.groups) {
		const kind = g.kind === 'red' ? 'rbc' : g.kind === 'white' ? 'leuko' : 'platelet';
		const lod = g.kind === 'white' ? 'detailed' : g.level;
		const material = createCellMaterial({ kind, lod, nearFade: true, ruffle });
		applyFlowMotion(material, {
			kind: g.kind,
			size: g.kind === 'white' ? LEUKO_SIZE[g.level] || 1 : 1,
		});
		const base = geometryFor(g);
		const geometry = buildFlowGeometry(base, g);
		meshes.push(createFlowMesh(geometry, material, g));
		owned.push(material, geometry, base);
	}
	return { population, meshes };
}

/** The textures of bio's tissue parts: the world's (options.look) or own. */
function resolveLook(options, owned) {
	const l = options.look;
	if (l && l.textures && l.paving) return l;
	const textures = getTissueTextures();
	owned.push({ dispose: releaseTissueTextures });
	const pavingDisordered = (l && l.pavingDisordered) || createDisorderedPavingTexture();
	if (!(l && l.pavingDisordered)) owned.push(pavingDisordered);
	return { textures, paving: pavingDisordered, pavingDisordered };
}

/** LDL drawing factor (F-071 label "drawn N times too large"), computed. */
export function ldlDrawFactor(drawn = LDL_DRAWN_M) {
	const trueM = ((LDL_TRUE_NM.min + LDL_TRUE_NM.max) / 2) * 1e-9 * MAGNIFICATION;
	return drawn / trueM;
}

/* ------------------------------------------------------------------ */
/* Scene 2                                                             */
/* ------------------------------------------------------------------ */

/**
 * @param {{ tier?: string, seed?: number, hull?: boolean, K?: number,
 *   mark?: number, placeholders?: boolean, ldlSeeThrough?: boolean,
 *   uiKeepout?: boolean, look?: { textures: object, paving: THREE.Texture,
 *   pavingDisordered: THREE.Texture } }} [options]
 */
export function createScene2Flow(options = {}) {
	const owned = [];
	const ruffle = createLeukoRuffleTexture();
	owned.push(ruffle);
	const { population, meshes } = buildFlow(options, ruffle, owned);
	const age = createAgeClock({ mark: options.mark || 0 });
	const plaque = plaqueAt(age.state.age, null, {});
	configureFlow({
		seed: population.seed,
		hull: population.hull,
		nearFade: true,
		shoulder: plaque.stationFactor,
		uiKeepout: options.uiKeepout !== false,
	});
	setDepositRelief(plaque.depositT);
	const clock = createFlowClock({ K: options.K || K_DEFAULT, c: plaque.stationFactor });
	const group = new THREE.Group();
	group.name = 'Flow_Scene2';
	for (const m of meshes) group.add(m);

	const ldlSchedule = buildLdlSchedule({
		seed: population.seed,
		wall: LDL_COUNTS.wall,
		blood: LDL_COUNTS.blood,
	});
	const ldl = createLdlMeshes(ldlSchedule, { seeThrough: !!options.ldlSeeThrough });
	group.add(ldl.group);
	owned.push(ldl);

	const look = resolveLook(options, owned);
	const monocyte = createMonocyteTask();
	const monocyteMeshes = createMonocyteMeshes(Object.assign({ ruffle }, look));
	group.add(monocyteMeshes.world, monocyteMeshes.blockFrame);
	owned.push(monocyteMeshes);

	// The deposit (src/bio's slope) exists only at the last mark in the
	// lesson (plateau 0 before; S1 F.2a): built once for it, rebuilt only
	// for another plateau (dev ages), under the fade of commitRelief.
	const drawRelief = options.placeholders !== false;
	let deposit = null;
	function setDeposit(T) {
		if (!drawRelief) return;
		if (T > 0 && (!deposit || Math.abs(deposit.T - T) > 1e-3)) {
			if (deposit) {
				deposit.group.removeFromParent();
				deposit.dispose();
			}
			deposit = createDepositRelief(look, T);
			group.add(deposit.group);
		}
		if (deposit) deposit.group.visible = T > 0;
	}
	setDeposit(plaqueAt(AGE_MARKS[AGE_MARKS.length - 1], null, {}).depositT);
	let committedT = -1;
	function commitRelief() {
		const T = plaque.depositT;
		setDepositRelief(T);
		configureFlow({ shoulder: plaque.stationFactor });
		clock.setShoulder(plaque.stationFactor);
		if (T !== committedT) setDeposit(T);
		committedT = T;
	}
	commitRelief();

	let calm = false;
	let forcedHidden = false;
	let stillExhibit = false;
	let flowShown = true;
	const labels = Object.assign({}, population.labels, ageLabels(), {
		ldlDrawFactor: ldlDrawFactor(),
		clockKey: 'slowMotion',
		K: clock.state.K,
	});
	function setShown(on) {
		if (on && !flowShown && committedT !== plaque.depositT) commitRelief();
		flowShown = on;
		clock.setRunning(on);
		for (const m of meshes) m.visible = on;
		ldl.blood.visible = on;
	}
	return {
		group,
		meshes,
		population,
		clock,
		age,
		plaque,
		ldl,
		ldlSchedule,
		monocyte,
		monocyteMeshes,
		labels,
		/** src/bio's deposit slope (null while the plateau is 0 or with
		 *  placeholders: false). */
		get deposit() {
			return deposit;
		},
		/** No placeholder is drawn any more (kept for old callers). */
		placeholders: { deposit: null, streak: null },
		commitRelief,
		update(delta, head) {
			age.update(delta);
			plaqueAt(age.state.age, null, plaque);
			ldl.setAge(age.state.age);
			monocyte.update(delta);
			monocyteMeshes.update(monocyte);
			const hide = calm || forcedHidden || age.state.flowHidden || monocyte.state.flowHidden;
			if (hide === flowShown) setShown(!hide);
			const G = clock.update(delta);
			updateFlowUniforms(G, head || null);
			labels.K = clock.state.K;
			// STILL (bio fix1 m-4): no run playing and no flowing cell drawn
			// (or the lesson marks a still exhibit): the strip says «Зогссон».
			labels.clockKey = age.state.labelKey || monocyte.state.labelKey || (flowShown && !stillExhibit ? 'slowMotion' : 'still');
			return G;
		},
		setK(K) {
			clock.setK(K);
		},
		setFlowHidden(on) {
			forcedHidden = !!on;
		},
		/** The lesson marks the world a still exhibit (e.g. the window block
		 *  between and after the age runs): clockKey 'still' while no run
		 *  plays, even if the flow is drawn. */
		setStillExhibit(on) {
			stillExhibit = !!on;
		},
		/** Calm view. The lifted cell block is hidden while calm (it stays
		 *  hidden through update()); `{ keepBlock: true }` leaves it shown. */
		setCalm(on, opts) {
			calm = !!on;
			ldl.wall.visible = !calm;
			monocyteMeshes.setCalm(calm && !(opts && opts.keepBlock));
		},
		dispose() {
			group.removeFromParent();
			setDepositRelief(0);
			if (deposit) deposit.dispose();
			for (const o of owned) o.dispose();
		},
	};
}

/* ------------------------------------------------------------------ */
/* Scene 3                                                             */
/* ------------------------------------------------------------------ */

/**
 * The six capture anchors on THE tear patch, as src/bio/clot.js places
 * its `capturePlaces[i].anchor` (TEAR_PATCH anchors moved inside the
 * opening at full split; review B-1). A MIRROR of that formula until
 * src/bio exports it as a pure function; pass `captureAnchors` (bio's
 * capturePlaces.map((c) => c.anchor)) to createScene3Flow to use bio's own.
 */
export function captureAnchorsFromPatch() {
	return TEAR_PATCH.anchors.map((an) => {
		const w =
			an.a > CRACK.a0 && an.a < CRACK.a1
				? Math.pow(Math.sin((Math.PI * (an.a - CRACK.a0)) / (CRACK.a1 - CRACK.a0)), 0.7)
				: 0;
		const x = Math.min(CRACK.x + 0.2 * w - 0.03, Math.max(CRACK.x - 0.12 * w + 0.03, an.x));
		return { x, a: an.a };
	});
}

/** Smoothstep integral: distance share covered while stopping (F(1) = 0.5). */
function stopIntegral(x) {
	return x - x * x * x + (x * x * x * x) / 2;
}

/**
 * @param {{ tier?: string, seed?: number, hull?: boolean, K?: number,
 *   placeholders?: boolean, uiKeepout?: boolean,
 *   calmResume?: 'restart' | 'resume' }} [options]
 */
export function createScene3Flow(options = {}) {
	const owned = [];
	const ruffle = createLeukoRuffleTexture();
	owned.push(ruffle);
	const { population, meshes } = buildFlow(options, ruffle, owned);
	// Plaque of age 52 at the station (UI-16: diameter down 10 %).
	const plaque = plaqueAt(52, null, {});
	const T = plaque.depositT;
	const K = stationK(plaque.stationFactor, options.K || K_DEFAULT);
	configureFlow({
		seed: population.seed,
		hull: population.hull,
		nearFade: true,
		shoulder: plaque.stationFactor,
		uiKeepout: options.uiKeepout !== false,
	});
	setDepositRelief(T);
	const clock = createFlowClock({ K, c: plaque.stationFactor });
	// reset() (the replay) also clears the six capture lanes below.
	const stages = createClotStages({ K, calmResume: options.calmResume, onReset: resetLanes });
	const group = new THREE.Group();
	group.name = 'Flow_Scene3';
	for (const m of meshes) group.add(m);

	// The tear site on the face of the deposit (form (c) of UI-17).
	const frame = surfaceFrame(TEAR_SITE.s, TEAR_SITE.a, T);
	// The deposit slope with the tear (src/bio), unless the world draws its
	// own (world3.js: placeholders: false). Over an uncut wall: lifted.
	let deposit = null;
	if (options.placeholders !== false) {
		deposit = createDepositRelief(resolveLook(options, owned), T);
		group.add(deposit.group);
		owned.push(deposit);
	}

	// Clot instances (src/bio cell materials and activated platelet).
	const schedule = buildClotSchedule({ tier: population.table.tier, seed: population.seed });
	const activeGeo = createSpikyPlateletGeometry();
	const activeMat = createCellMaterial({ kind: 'platelet', lod: 'detailed' });
	const redGeo = createRbcGeometry('medium');
	const redMat = createCellMaterial({ kind: 'rbc', lod: 'medium' });
	const clot = createClotMeshes(schedule, frame, {
		plateletGeometry: activeGeo,
		plateletMaterial: activeMat,
		redGeometry: redGeo,
		redMaterial: redMat,
	});
	for (const m of clot.meshes) group.add(m);
	owned.push(activeGeo, activeMat, redGeo, redMat, clot);

	// Six capture heroes on lanes touching the patch (S1 F.3 CAPTURE).
	const lensGeo = createPlateletGeometry('detailed');
	const lensMat = createCellMaterial({ kind: 'platelet', lod: 'detailed', nearFade: true });
	const heroes = createCaptureHeroes({
		lensGeometry: lensGeo,
		lensMaterial: lensMat,
		activeGeometry: activeGeo,
		activeMaterial: activeMat,
	});
	for (const m of heroes.meshes) group.add(m);
	owned.push(lensGeo, lensMat);
	const n = CAPTURE.count;
	const anchors = options.captureAnchors || captureAnchorsFromPatch();
	const U = laneTravel(CAPTURE.laneY);
	const tau = stages.stopShown;
	// Nominal stop distance at the station (1 ms real, F-101; ~1 cm).
	const dStop = U * clock.state.rate * tau * 0.5 || U * ((370 * plaque.stationFactor) / K) * tau * 0.5;
	const CREEP = 0.02;
	const lane = [];
	for (let i = 0; i < n; i++)
		lane.push({ a: anchors[i].a, x: anchors[i].x, sCatch: 0, caught: false, s: 0, sink: 0 });
	function resetLanes() {
		for (const L of lane) {
			L.caught = false;
			L.sCatch = 0;
			L.s = 0;
			L.sink = 0;
		}
	}
	const G0 = 0;
	const m4 = new THREE.Matrix4();
	const rot = new THREE.Matrix4();
	const qv = new THREE.Quaternion();
	const pv = new THREE.Vector3();
	const sv = new THREE.Vector3();
	const anchor = new THREE.Vector3();
	const nrm = new THREE.Vector3();
	const up = new THREE.Vector3(0, 1, 0);
	const pa = [0, 0, 0];
	/** Depth of the paste floor below the face, less a lens half-thickness. */
	const FLOOR = TEAR_FLOOR_DEPTH - 0.014;

	function updateHeroes(G) {
		const st = stages.state;
		const showLens = st.activation < 0.5;
		heroes.lens.count = showLens ? n : 0;
		heroes.active.count = showLens ? 0 : n;
		let tethers = 0;
		for (let i = 0; i < n; i++) {
			const L = lane[i];
			if (!L.caught) {
				// On its lane, creeping at the field speed towards the crack;
				// it stays at the crack's edge if the student waits long.
				L.s = L.x - dStop - CREEP + Math.min(U * (G - G0), CREEP);
				if (st.stage !== 'READY' && st.stage !== 'CUE' && st.stage !== 'TEAR' && st.captureT >= stages.catchTime(i)) {
					L.caught = true;
					L.sCatch = L.s;
				}
				L.sink = 0;
			} else {
				// Stops within 1 ms real (tau shown) AT its anchor on the paste.
				const x = Math.max(0, Math.min(1, (st.captureT - stages.catchTime(i)) / tau));
				const f = stopIntegral(x) / 0.5;
				L.s = L.sCatch + (L.x - L.sCatch) * f;
				L.sink = f;
			}
			surfaceFrame(L.s, L.a, T, rot);
			nrm.setFromMatrixColumn(rot, 1);
			arteryToSeat(L.s, depositHeight(L.s, L.a, T) + CAPTURE.laneY, L.a, false, pa);
			pv.set(pa[0], pa[1], pa[2]).addScaledVector(nrm, -(FLOOR + CAPTURE.laneY) * L.sink * st.tear);
			qv.setFromRotationMatrix(rot);
			const k = showLens ? 1 - 0.3 * Math.min(1, st.activation * 2) : 0.7 + 0.3 * Math.min(1, (st.activation - 0.5) * 2);
			m4.compose(pv, qv, sv.set(k, k, k));
			(showLens ? heroes.lens : heroes.active).setMatrixAt(i, m4);
			if (L.caught) {
				// The catching protein drawn as a thread (label X-18, FM-11),
				// from the paste floor a little upstream.
				arteryToSeat(L.x - 0.07, depositHeight(L.x - 0.07, L.a, T), L.a, false, pa);
				anchor.set(pa[0], pa[1], pa[2]).addScaledVector(nrm, -FLOOR - 0.008);
				sv.subVectors(pv, anchor);
				const len = Math.max(1e-4, sv.length());
				qv.setFromUnitVectors(up, sv.normalize());
				m4.compose(anchor, qv, sv.set(0.004, len, 0.004));
				heroes.tether.setMatrixAt(tethers++, m4);
			}
		}
		heroes.tether.count = tethers;
		heroes.lens.instanceMatrix.needsUpdate = true;
		heroes.active.instanceMatrix.needsUpdate = true;
		heroes.tether.instanceMatrix.needsUpdate = true;
	}

	let calm = false;
	let forcedHidden = false;
	let stillExhibit = false;
	let flowShown = true;
	const labels = Object.assign({}, population.labels, clotLabels(K), {
		K,
		stationFactor: plaque.stationFactor,
		stationLumenShare: plaque.stationLumenShare,
		clockKey: 'slowMotion',
	});
	function setShown(on) {
		flowShown = on;
		clock.setRunning(on);
		for (const m of meshes) m.visible = on;
	}
	const curves = stages.state.curves;
	return {
		group,
		meshes,
		population,
		clock,
		stages,
		plaque,
		schedule,
		clot,
		heroes,
		frame,
		labels,
		/** Capture lanes (anchor x, a; current s; caught) for audits. */
		captureLanes: lane,
		captureAnchors: anchors,
		/** src/bio's deposit slope (null with placeholders: false). */
		deposit,
		placeholders: { deposit: null, tear: null },
		update(delta, head) {
			stages.update(delta);
			const st = stages.state;
			const hide = calm || forcedHidden || st.flowHidden;
			if (hide === flowShown) setShown(!hide);
			clock.state.q = st.q;
			const G = clock.update(delta);
			updateFlowUniforms(G, head || null);
			updateHeroes(G);
			clot.update(curves, CLOT_MOUND.along, CLOT_MOUND.out, CLOT_MOUND.across, CLOT_MOUND.redAlong);
			if (deposit) deposit.setTearOpen(st.tear);
			// STILL (bio fix1 m-4): no flowing cell drawn and no clock running
			// - before the tear with the flow hidden, a replay stretch held
			// (the scan at 1 min, between stretches, after the occlusion,
			// setClotTime for the diagram / skip routes) - or the lesson
			// marks a still exhibit. stages.state.labelKey is unchanged (A-14).
			const running = st.stretch >= 0 ? !st.holding : st.stage !== 'READY';
			labels.clockKey = stillExhibit || (!flowShown && !running) ? 'still' : st.labelKey;
			return G;
		},
		setFlowHidden(on) {
			forcedHidden = !!on;
		},
		/** The lesson marks the world a still exhibit (S3-06 after the
		 *  diagram route, S3-07 after the clock dial): clockKey 'still'. */
		setStillExhibit(on) {
			stillExhibit = !!on;
		},
		setCalm(on) {
			calm = !!on;
			stages.setCalm(calm);
			for (const m of heroes.meshes) m.visible = !calm;
		},
		/** Screenshots, audits, Skip: put the clot at clot time T (min). */
		setClotTime(Tmin) {
			stages.setT(Tmin);
			for (const L of lane)
				if (!L.caught) {
					L.caught = true;
					L.sCatch = L.x;
				}
		},
		dispose() {
			group.removeFromParent();
			setDepositRelief(0);
			for (const o of owned) o.dispose();
		},
	};
}
