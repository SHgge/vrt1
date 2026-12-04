/**
 * @file The world of Scene 3 (and its devices) as the step script of
 * src/scenes/scene3.js sees it (owner: lesson-designer for composition;
 * geometry and materials are src/bio's, motion and the clot clock
 * src/sim's, the dials src/core's). T-006 Wave 3B, PREVIEW (`?preview=1`):
 * built only in the `boot-preview` chunk.
 *
 * Parts:
 *   src/bio  createWall with the deposit cut-out, createDepositSlope (the
 *            side slope with the cap and its tear, form (c) of UI-17),
 *            createClot (mound, dark mass, activated platelets, fibrin,
 *            trapped red cells, the six captured platelets) on the sim's
 *            clot time
 *   src/sim  createScene3Flow without its placeholders: the flow, the
 *            clot stages (press: cue 2 s, tear 3 s, captures, activation;
 *            next(): the stretches 1-3, 3-7.6, 7.6-17 min), flow q
 *   src/core createReplayDial / createClockDial; monitor flow story;
 *            session calm offer and closed glass
 *
 * P-5 (bio preflight), choice (a): the catching protein is drawn in the
 * world (src/bio tethers on the caught platelets) and NOTE.note.20 takes
 * turns on the strip while they are in view (scene3.js); the scan plate
 * shows no tether.
 */
import * as THREE from 'three';

import { DEPOSIT, depositSurface } from '../bio/deposit-shape.js';
import { DEPOSIT_CUTOUT, FIBRIN, createClot, createDepositSlope } from '../bio/clot.js';
import { configureFlow, setDepositRelief } from '../sim/population.js';
import { createClockDial, createReplayDial } from '../core/time-dials.js';
import { enterAudioScene, playCue, setBed, startLapse, startReplayStage } from '../audio/engine.js';
import { setCalmOffer, setGlassClosed } from '../core/session-state.js';
import { createCellMaterial } from '../bio/cell-material.js';
import { createDisorderedPavingTexture } from '../bio/plaque.js';
import { createPictureSlot } from './picture-slot.js';
import { createPointScan } from './point-scan.js';
import { createScanPlate } from './instruments.js';
import { createScene3Flow } from '../sim/scene23-flow.js';
import { createSpikyPlateletGeometry } from '../sim/lesion-meshes.js';
import { createWall } from '../bio/wall.js';
import { fadeSwap } from './world2.js';
import { getTissueTextures } from '../bio/tissue-textures.js';
import { heartWallPicture } from '../ui/story-pictures.js';

/** Clot time (laboratory minutes) after replay-dial stage i (skip paths). */
const STAGE_T = [0, 3, 7.6, 17];
/** S3-05: the flow bar falls during the LAST 4 s of the 12 s red stage. */
const RED_S = 12;
const FALL_S = 4;

/**
 * @param {{ stage: object, interactions: object, world1: object,
 *   tier: string, route: string }} o
 */
export function createWorld3({ stage, interactions, world1, tier, demo }) {
	const root = new THREE.Group();
	root.name = 'Artery_Root3';
	root.visible = false;

	const wall = createWall({ cutouts: [DEPOSIT_CUTOUT] });
	root.add(wall.group);
	const textures = getTissueTextures();
	const deposit = createDepositSlope({ textures, paving: wall.textures[0], pavingDisordered: createDisorderedPavingTexture() });
	root.add(deposit.group);
	const clot = createClot({ textures, tier: tier === 'p50' || tier === 'p25' ? tier : 'p100' });
	root.add(clot.group);
	clot.setTime(0);
	clot.tether.visible = false;
	clot.captured.visible = false;
	deposit.setTearOpen(0);

	// One anchor source for the caught platelets: src/bio's places on the
	// tear patch (review B-1).
	const s3 = createScene3Flow({ tier, placeholders: false, captureAnchors: clot.capturePlaces.map((c) => c.anchor) });
	// src/bio draws the clot and the captured platelets: the sim's stand-in
	// instances stay out of the graph (their clocks still run).
	for (const m of [...s3.clot.meshes, ...s3.heroes.meshes]) m.removeFromParent();
	root.add(s3.group);
	const st = s3.stages.state;

	// Aim cone over the captured platelets (S3-03) and the clot (S3-04).
	const scan = createPointScan({
		interactions,
		id: 'scan3',
		parent: root,
		onPress: (c) => {
			playCue('SND-SCAN-LOCK');
			stage.emit({ type: 'scan', kind: c.kind, action: true });
		},
	});
	const tmpP = [0, 0, 0];
	const tmpN = [0, 0, 0];
	const clotTop = new THREE.Vector3();
	depositSurface(DEPOSIT.tear.x, DEPOSIT.tear.a, tmpP, tmpN);
	clotTop.set(tmpP[0] + tmpN[0] * 0.3, tmpP[1] + tmpN[1] * 0.3, tmpP[2] + tmpN[2] * 0.3);

	// RC-15: the 2 s cue before the tear - a cyan ring round the place on
	// the cap where it will tear (shape cue, UI-33; SND-S3-CUE with it).
	const cueMat = new THREE.MeshBasicMaterial({ color: 0x62d6e8, toneMapped: false, fog: false, transparent: true, depthTest: false });
	cueMat.name = 'Artery_TearCueMaterial';
	const cueRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 48), cueMat);
	cueRing.name = 'Artery_TearCue';
	cueRing.renderOrder = 56;
	cueRing.visible = false;
	cueRing.position.copy(clotTop);
	cueRing.lookAt(0, 1.2, 0);
	root.add(cueRing);

	// Replay dial: the sim's clot stages follow its presses and tails.
	let pendingNext = 0;
	let redRun = false;
	const dial = createReplayDial({
		interactions,
		side: stage.controlSide,
		onRunStart: (i) => {
			if (i === 1) s3.stages.press();
			else pendingNext++;
			if (i === 2) {
				startLapse('replay', 5.9, { object: dial.group });
				setBed({ flow: 0.7 }, 5.9);
			}
			if (i === 3) {
				redRun = true;
				startReplayStage({ object: dial.group, demo });
			}
			stage.emit({ type: 'replaydial', index: i, action: true });
		},
		onRunEnd: (i, { skipped }) => {
			if (i === 3) redRun = false;
			if (!skipped) stage.emit({ type: 'replay-end', index: i });
		},
	});
	dial.group.visible = false;
	stage.cockpit.add(dial.group);
	stage.addSlotObject(dial, 'control');
	const replayDial = {
		set: (i) => dial.set(i),
		setLimit: (n) => dial.setLimit(n),
		show: (on) => dial.show(on),
		setHinted: (on) => dial.setHinted(on),
		runTail(seconds) {
			pendingNext++;
			return dial.runTail(seconds);
		},
		skipTo: (i) => dial.skipTo(i),
		dial,
	};

	const clock = createClockDial({
		interactions,
		side: stage.controlSide,
		onRunStart: (i) => stage.emit({ type: 'clockdial', index: i, action: true }),
	});
	clock.group.visible = false;
	stage.cockpit.add(clock.group);
	stage.addSlotObject(clock, 'control');

	// Scan plate: the activated platelet (spiky ball, src/sim's stand-in
	// geometry with src/bio's platelet material). The net copy is not there
	// yet (`net` shows the empty plate).
	const spikyGeo = createSpikyPlateletGeometry();
	const spiky = new THREE.InstancedMesh(spikyGeo, createCellMaterial({ kind: 'platelet', lod: 'detailed' }), 1);
	spiky.name = 'Cockpit_ScanPlate3_Active';
	const emptyMat = new THREE.MeshBasicMaterial();
	const empty = () => new THREE.InstancedMesh(new THREE.BoxGeometry(0.001, 0.001, 0.001), emptyMat, 1);
	const plate = createScanPlate({ meshes: { rbc: empty(), platelet: spiky, leuko: empty() } });
	plate.group.name = 'Cockpit_ScanPlate3';
	stage.cockpit.add(plate.group);
	stage.addSlotObject(plate, 'readout');
	const scanPlate = {
		show: (on) => plate.show(on),
		setHinted() {},
		setCell: (kind) => plate.setCell(kind === 'platelet-active' ? 'platelet' : null),
		group: plate.group,
	};

	// Monitor: S3-05's fall comes in the last 4 s of the red stage.
	const monitor = {
		setFlowStory(value, seconds, opts) {
			if (value === 0 && seconds === FALL_S && redRun) {
				return new Promise((resolve) => {
					fallWait = () => {
						stage.monitor.setFlowStoryZero(true);
						stage.monitor.setFlowStory(0, FALL_S, opts).then(resolve);
					};
				});
			}
			if (value === 0) stage.monitor.setFlowStoryZero(true);
			return stage.monitor.setFlowStory(value, seconds, opts);
		},
	};
	let fallWait = null;

	const session = { setCalmOffer, setGlassClosed };

	// The heart-wall diagram of S3-06 in the read-out slot (no words).
	const wallSlotObj = createPictureSlot({ name: 'Cockpit_HeartWallSlot' });
	stage.cockpit.add(wallSlotObj.mesh);
	stage.addSlotObject(wallSlotObj, 'readout');
	const wallSlot = {
		setMark: (m) => wallSlotObj.setPicture(heartWallPicture({ state: m })),
		show: (on) => wallSlotObj.show(on),
	};

	let showOn = false;
	let calm = false;
	let lastT = -1;
	let lastTear = -1;
	let tearSent = false;
	let wasTear = false;
	const head = new THREE.Vector3();

	const world3 = {
		root,
		/** Cockpit objects of Scene 3 (the warm-up registry). */
		deviceObjects: [dial.group, clock.group, plate.group, wallSlotObj.mesh],
		s3,
		clot,
		deposit,
		scan,
		show(on) {
			if (!!on === showOn) return;
			showOn = !!on;
			if (!on) {
				root.visible = false;
				return;
			}
			enterAudioScene(3);
			fadeSwap(() => {
				world1.show(false);
				const r2 = stage.scene.getObjectByName('Artery_Root2');
				if (r2) r2.visible = false;
				root.visible = true;
				configureFlow({ seed: s3.population.seed, hull: s3.population.hull, shoulder: s3.plaque.stationFactor });
				setDepositRelief(s3.plaque.depositT);
			});
		},
		setCalm(c) {
			calm = !!c;
			s3.setCalm(calm);
		},
		/** RC-15: the 2 s cue runs in the sim (stage CUE) after the dial press;
		 *  the world emits 'tear-end' when the tear has opened. */
		cueCap() {},
		scanTarget(kind) {
			if (kind === 'platelet-active') {
				scan.arm(kind, clot.capturePlaces.length);
				clot.capturePlaces.forEach((c, i) => scan.point(i).set(c.p[0], c.p[1], c.p[2]));
			} else if (kind === 'fibrin') {
				scan.arm(kind, 1);
				scan.point(0).copy(clotTop);
			} else scan.arm(null);
		},
		setStage(i) {
			s3.setClotTime(STAGE_T[Math.max(0, Math.min(3, i))]);
			pendingNext = 0;
		},
		closeChannel() {},
		/** 0 («—») while no flowing cells are drawn (the replay). */
		Nlabel: () => (st.flowHidden || calm ? 0 : s3.labels.Nlabel),
		KF: () => FIBRIN.factor,
		scanPoints() {
			const out = [];
			for (let i = 0; i < scan.count; i++) if (scan.isLive(i)) out.push({ kind: scan.kind, index: i, pos: scan.point(i).clone() });
			return out;
		},
		get state() {
			return { stage: st.stage, T: st.T, q: st.q, tear: st.tear, pendingNext, nextLive: st.nextLive };
		},
		update(delta, camera) {
			if (!root.visible) return;
			camera.getWorldPosition(head);
			if (pendingNext > 0 && s3.stages.waiting) {
				s3.stages.next();
				pendingNext--;
			}
			s3.update(delta, head);
			if (st.T !== lastT) {
				lastT = st.T;
				clot.setTime(st.T);
			}
			if (st.tear !== lastTear) {
				lastTear = st.tear;
				deposit.setTearOpen(st.tear);
			}
			cueRing.visible = st.stage === 'CUE' && !calm;
			clot.tether.visible = clot.captured.visible = st.stage !== 'READY' && st.stage !== 'CUE' && st.stage !== 'TEAR' && !calm;
			const inTear = st.stage === 'TEAR' || st.stage === 'CUE';
			if (wasTear && !inTear && !tearSent) {
				tearSent = true;
				stage.emit({ type: 'tear-end' });
			}
			wasTear = inTear;
			if (fallWait && redRun && dial.runT >= RED_S - FALL_S) {
				const f = fallWait;
				fallWait = null;
				f();
			} else if (fallWait && !redRun) {
				const f = fallWait;
				fallWait = null;
				f();
			}
			// The caught platelets are offered to the scanner only once the
			// replay holds at 1 min (the shape change has happened, F-018):
			// the strip's replay label then matches the world.
			if (scan.kind === 'platelet-active') {
				const ready = st.stretch > 0 || s3.stages.waiting;
				for (let i = 0; i < scan.count; i++) scan.setLive(i, ready);
			}
			scan.update(camera);
			dial.update(delta);
			clock.update(delta);
		},
	};

	const devices3 = { replayDial, clockDial: clock, scanPlate, wallSlot, session, monitor };
	return { world3, devices3 };
}
