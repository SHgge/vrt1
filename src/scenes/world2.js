/**
 * @file The world of Scene 2 (and its devices) as the step script of
 * src/scenes/scene2.js sees it (owner: lesson-designer for composition;
 * geometry, materials and motion are src/bio's and src/sim's; the dials are
 * src/core's). T-006 Wave 3B, PREVIEW (`?preview=1`): built only in the
 * `boot-preview` chunk, never on the published route.
 *
 * Parts:
 *   src/bio  createWall with the window cut-out, createWallWindow (the pit
 *            of S2-01, X-09), createLiftedBlock('window') (S2-05 / S2-06)
 *   src/sim  createScene2Flow (with src/bio's meshes and the world's
 *            textures, `look`): the flow population, the LDL beads, the age
 *            clock, the deposit relief (src/bio's slope from age 52; the
 *            window cut shows the streak), the monocyte task of S2-04 with
 *            its cell block (tilted 30 degrees, src/sim) and droplets
 *   src/core createAgeDial (the clock master: the sim's age follows the
 *            dial's run frame by frame, so a calm state freezes both)
 *
 * S2-04 roll: the flow is HIDDEN while the white cell rolls (S1 B.4; free
 * cells would cross the view at hundreds of m/s at real speed, F-149):
 * the sim's monocyte state hides it (SCENES S2-04 Comfort, bio review B-3).
 */
import * as THREE from 'three';
import { AGE_MARKS, AGE_SCHEDULE_U01 } from '../sim/params.js';
import { AGE_RUN_SECONDS, createAgeDial } from '../core/time-dials.js';
import { SYMBOLS, createSymbolButton } from './instruments.js';
import { WALL_WINDOW_RECT, createLiftedBlock, createWallWindow, placeLiftedBlock } from '../bio/plaque.js';
import { configureFlow, setDepositRelief } from '../sim/population.js';
import { enterAudioScene, playCue, setInsideWall, startLapse } from '../audio/engine.js';
import { mapPicture, mapScale } from '../ui/story-pictures.js';
import { shareWallTextures, sharedDisorderedPaving } from './shared-textures.js';
import { startWorldFade, whenWorldFadeIdle } from '../core/fade.js';
import { LDL } from '../bio/ldl.js';
import { createCallout } from '../ui/callout.js';
import { createPictureSlot } from './picture-slot.js';
import { createPointScan } from './point-scan.js';
import { createScene2Flow } from '../sim/scene23-flow.js';
import { createWall } from '../bio/wall.js';
import { getTissueTextures } from '../bio/tissue-textures.js';
import { lines } from '../lesson/strings.js';
import { plaqueAt } from '../sim/plaque.js';
import { wallHeightAt } from '../core/layout.js';

/** Block / window section states per dial mark (src/bio look-dev values of
 *  ART_BIBLE J.4 after S1 F.2; 35 between 25 and 45). Design values until
 *  the sim's plaque state is mapped onto the section (Wave 3C). */
const SECTION_STATES = [
	{ capThicknessM: 0, coreTopM: Infinity, dots: 0.35, streak: 0.0, disorder: 0.15, foam: 0, crystals: 0 },
	{ capThicknessM: 0, coreTopM: Infinity, dots: 0.8, streak: 0.7, disorder: 0.35, foam: 0.3, crystals: 0 },
	{ capThicknessM: 0, coreTopM: Infinity, dots: 0.9, streak: 0.5, disorder: 0.5, foam: 0.55, crystals: 0 },
	{ capThicknessM: 1.1, coreTopM: 1.25, coreTilt: -0.08, dots: 1, streak: 0.3, disorder: 0.6, foam: 0.75, crystals: 0.5 },
	{ capThicknessM: 1.1, coreTopM: 1.12, coreTilt: -0.06, dots: 1, streak: 0.3, disorder: 0.8, foam: 1, crystals: 1 },
];

/** One world fade around a swap; the swap runs at once if a fade is refused. */
export async function fadeSwap(fn) {
	await whenWorldFadeIdle();
	let done = false;
	const ok = await startWorldFade({
		onSwap: () => {
			done = true;
			fn();
		},
	});
	if (!ok && !done) fn();
}

/** The flow uniforms are shared by every population: back to Scene 1's
 *  values after the preview worlds were built (their builders set theirs). */
export function restoreScene1Flow(world1) {
	configureFlow({ seed: world1.pop.seed, hull: world1.pop.hull, shoulder: 1 });
	setDepositRelief(0);
}

/**
 * @param {{ scene: THREE.Scene, stage: object, interactions: object,
 *   world1: object, tier: string }} o
 */
export function createWorld2({ stage, interactions, world1, tier, room = null }) {
	const root = new THREE.Group();
	root.name = 'Artery_Root2';
	root.visible = false;

	const wall = shareWallTextures(createWall({ cutouts: [WALL_WINDOW_RECT] }));
	root.add(wall.group);
	const textures = getTissueTextures();
	const paving = wall.textures[0];
	const pavingDisordered = sharedDisorderedPaving();
	const wallWindow = createWallWindow({ textures, paving, pavingDisordered, wallMaterial: wall.material });
	wallWindow.setOpen(false);
	wallWindow.setState(SECTION_STATES[0]);
	root.add(wallWindow.group);
	const windowBlock = createLiftedBlock({ kind: 'window', textures, paving, pavingDisordered });
	placeLiftedBlock(windowBlock);
	windowBlock.setState(SECTION_STATES[0]);
	windowBlock.group.visible = false;
	root.add(windowBlock.group);

	// The sim's population with src/bio's meshes (deposit slope, cell block,
	// droplets), sharing the world's tissue textures.
	const s2 = createScene2Flow({ tier, look: { textures, paving, pavingDisordered } });
	root.add(s2.group);
	const mono = s2.monocyte;
	// The lifted cell block stands ABOVE the caption of the standard layout
	// (its top 3.4 m ahead at about +17 degrees, its foot near the eye
	// level), where the panels never cover it (UI-17 form (b)).
	s2.monocyteMeshes.blockFrame.position.set(0, 2.25, -3.4);

	// The marked wall zone of S2-01: an outline on the wall round the
	// window (shape cue: a closed frame) and its press target (a flat quad
	// lying on the wall; the target is drawn by the outline only).
	const r = WALL_WINDOW_RECT;
	const zx = (r.x0 + r.x1) / 2;
	const zs = (r.s0 + r.s1) / 2;
	const zw = r.x1 - r.x0;
	const zh = r.s1 - r.s0;
	const zone = new THREE.Group();
	zone.name = 'Artery_Wall_ScanZone';
	zone.position.set(zx, wallHeightAt(-zs) + 0.03, -zs);
	zone.rotation.x = -Math.PI / 2 + Math.atan2(wallHeightAt(-r.s1) - wallHeightAt(-r.s0), zh);
	const outlineMat = new THREE.MeshBasicMaterial({ color: 0x62d6e8, toneMapped: false, fog: false, transparent: true, depthTest: false });
	outlineMat.name = 'Artery_ScanZoneOutline';
	const bar = (w, h, x, y) => {
		const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), outlineMat);
		m.position.set(x, y, 0);
		m.renderOrder = 55;
		return m;
	};
	const t = 0.05;
	const outline = new THREE.Group();
	outline.name = 'Artery_Wall_ScanZone_Outline';
	outline.add(bar(zw, t, 0, zh / 2), bar(zw, t, 0, -zh / 2), bar(t, zh, -zw / 2, 0), bar(t, zh, zw / 2, 0));
	outline.visible = false;
	zone.add(outline);
	// Writes nothing; fog off so its program is Cockpit_LampMaterial's (a
	// hidden or colourless material still gets a program; render review L-4).
	const zoneMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, fog: false });
	zoneMat.name = 'Artery_ScanZoneTarget';
	const zoneMesh = new THREE.Mesh(new THREE.PlaneGeometry(zw, zh), zoneMat);
	zoneMesh.name = 'Artery_Wall_ScanZone_Target';
	zoneMesh.visible = false;
	zone.add(zoneMesh);
	root.add(zone);
	let zoneOn = false;
	const zoneTarget = {
		id: 'wall-zone',
		mesh: zoneMesh,
		rect: { x: 0, y: 0, w: zw, h: zh },
		enabled: () => zoneOn && root.visible,
		view: { setHover: (on) => (outlineMat.opacity = on ? 1 : 0.75) },
		onPress: () => {
			playCue('SND-UI-PRESS');
			stage.emit({ type: 'press', id: 'wall-zone', action: true });
		},
	};
	interactions.registerTarget(zoneTarget);

	// X-09: the open window says it is cut open and coloured (NOTE.call.1),
	// a callout above the window's right end (clear of the caption and the dial).
	const windowCallout = createCallout({ name: 'UI_Callout_WallWindow', lines: lines('NOTE.call.1'), at: new THREE.Vector3(1.6, 2.05, -5.0) });
	root.add(windowCallout.mesh);
	let windowOpen = false;

	// The aim cone over the stuck cell and the droplets (S2-04).
	const DROP_MAX = 12;
	let scanMode = null; // 'cell' | 'droplet'
	let dropletsWanted = 0;
	let taken = 0;
	let swallowWait = null;
	const scan = createPointScan({
		interactions,
		id: 'scan2',
		parent: root,
		onPress: (c) => {
			playCue('SND-SCAN-LOCK');
			if (c.kind === 'cell') {
				stage.emit({ type: 'cell-select', action: true });
				return;
			}
			if (c.kind === 'droplet' && mono.swallow(c.index)) {
				taken++;
				playCue('SND-S2-ENGULF', { variant: Math.min(6, taken - 1) });
				stage.emit({ type: 'droplet', n: taken, action: true });
			}
		},
	});

	// The age dial (src/core): the clock master of the time-lapse. Update 01
	// (T-007 B2, D-023): 15 -> 65 in five 10-year runs of 6 s
	// (AGE_SCHEDULE_U01); the T-006 marks otherwise. The inside world's
	// sim clock keeps its own schedule (it clamps beyond 52); the cutaway
	// follows the dial through `ageDial.onAge` (S2-11 runs in the room).
	const ages = room ? AGE_SCHEDULE_U01.marks : AGE_MARKS;
	const runSeconds = room ? AGE_SCHEDULE_U01.runSeconds : AGE_RUN_SECONDS;
	const insideMark = (i) => Math.min(i, AGE_MARKS.length - 1);
	const dial = createAgeDial({
		interactions,
		side: stage.controlSide,
		ages,
		runSeconds,
		onRunStart: (i) => {
			playCue('SND-DIAL-DETENT', { variant: 'age' });
			startLapse('decades', runSeconds[i - 1] || 6, { object: dial.group });
			s2.setFlowHidden(true);
			stage.emit({ type: 'agedial', index: i, action: true });
		},
		onRunFrame: (i, t, seconds) => {
			const f = seconds > 0 ? Math.min(1, t / seconds) : 1;
			const age = ages[i - 1] + (ages[i] - ages[i - 1]) * f;
			s2.age.setAge(age);
			if (ageDial.onAge) ageDial.onAge(age, true);
		},
		onRunEnd: (i, { skipped }) => {
			s2.age.setMark(insideMark(i));
			if (ageDial.onAge) ageDial.onAge(ages[i], false);
			setSection(insideMark(i));
			if (!skipped) {
				s2.setFlowHidden(blockOn);
				stage.emit({ type: 'agerun-end', index: i });
			}
		},
	});
	dial.group.visible = false;
	stage.cockpit.add(dial.group);
	stage.addSlotObject(dial, 'control');
	const ageDial = {
		set: (i) => {
			// No press beyond the mark until the script raises the limit.
			dial.setLimit(i);
			dial.set(i);
			s2.age.setMark(insideMark(i));
			setSection(insideMark(i));
			if (ageDial.onAge) ageDial.onAge(ages[i], false);
		},
		ages,
		/** (age, running) on every run frame and mark (U01: the cutaway). */
		onAge: null,
		setLimit: (n) => dial.setLimit(n),
		skipTo: (i) => fadeSwap(() => {}).then(() => dial.skipTo(i)),
		show: (on) => dial.show(on),
		setHinted: (on) => dial.setHinted(on),
		get index() {
			return dial.index;
		},
		dial,
	};

	// S2-09 tracer button.
	const tracerBtn = createSymbolButton({
		name: 'Cockpit_TracerButton2',
		symbol: SYMBOLS.tracer,
		interactions,
		onPress: () => stage.emit({ type: 'press', id: 'tracer', action: true }),
	});
	stage.cockpit.add(tracerBtn.mesh);
	stage.addSlotObject(tracerBtn, 'control');

	// The small cross-section map in the read-out slot (no words, UI-43).
	const mapSlotObj = createPictureSlot({ name: 'Cockpit_MapSlot' });
	stage.cockpit.add(mapSlotObj.mesh);
	stage.addSlotObject(mapSlotObj, 'readout');
	const MAP_RECT = { x: 0, y: 0, w: 464, h: 464 };
	const mapSlot = {
		setState: (state) => mapSlotObj.setPicture(mapPicture({ state, pxPerMm: mapScale(MAP_RECT, 0) })),
		setOutlined: (on) => mapSlotObj.setOutlined(on),
		show: (on) => mapSlotObj.show(on),
	};

	function setSection(i) {
		const st = SECTION_STATES[Math.max(0, Math.min(SECTION_STATES.length - 1, i))];
		wallWindow.setState(st);
		windowBlock.setState(st);
	}

	let calm = false;
	let particlesOn = false;
	let blockOn = false;
	let cellBlock = false;
	let stuckSent = false;
	let finishResolve = null;
	let followersWait = null;
	let showOn = false;

	let lastN = -1;
	let nListener = null;
	let lastKey = '';
	let keyListener = null;
	const world2 = {
		/** fn(N) when the thinning value of what is drawn changes. */
		onNlabel(fn) {
			nListener = fn;
		},
		/** fn(key) when the clock label key changes (the strip's one source). */
		onClockKey(fn) {
			keyListener = fn;
		},
		/** The clock label in force: the age clock while the dial runs, else
		 *  the sim's key (S1 G.6). */
		clockKey: () => (dial.running ? 'ageLapse' : s2.labels.clockKey),
		root,
		/** Cockpit objects of Scene 2 (the warm-up registry). */
		deviceObjects: [dial.group, tracerBtn.mesh, mapSlotObj.mesh],
		s2,
		zoneTarget,
		scan,
		show(on) {
			if (!!on === showOn) return;
			showOn = !!on;
			if (!on) {
				root.visible = false;
				return;
			}
			enterAudioScene(2);
			return fadeSwap(() => {
				world1.show(false);
				if (room) room.leave();
				root.visible = true;
				// The flow uniforms are shared: Scene 2's relief and shoulder.
				configureFlow({ seed: s2.population.seed, hull: s2.population.hull, shoulder: s2.plaque.stationFactor });
				s2.commitRelief();
			});
		},
		setCalm(c) {
			calm = !!c;
			s2.setCalm(calm);
		},
		markWallZone(on) {
			outline.visible = !!on;
		},
		wallZoneTarget(on) {
			zoneOn = !!on;
			zoneMesh.visible = zoneOn;
			if (zoneOn) interactions.makeInert(zoneTarget, 0.5);
		},
		openWindow() {
			return fadeSwap(() => {
				wallWindow.setOpen(true);
				windowOpen = true;
			});
		},
		setMark(i) {
			s2.age.setMark(i);
			setSection(i);
		},
		/** null: the map draws S1 F.2 as designed (PLAQUE_STATES_S1). */
		plaqueState: () => null,
		setParticles(on) {
			particlesOn = !!on;
			s2.ldl.wall.visible = particlesOn && !calm;
		},
		/** The enlargement of the LDL dots as src/bio draws them (P-7: 2 cm
		 *  for 20.5 nm at 20 000x = 49), for the strip and the S2-03 figure. */
		particleK: () => LDL.factor,
		liftBlock(kind, on) {
			if (kind === 'window') {
				if (blockOn === !!on) return Promise.resolve();
				blockOn = !!on;
				return fadeSwap(() => {
					windowBlock.group.visible = blockOn;
					s2.setFlowHidden(blockOn);
					// The lifted block is a still exhibit between the runs: the
					// sim's clock key says 'still' -> «Зогссон» (bio fix-1 item 6).
					s2.setStillExhibit(blockOn);
					// The relief follows the age only under a fade (RC-11).
					if (!blockOn) {
						s2.commitRelief();
						// From age 52 the deposit (src/bio's slope, lining intact
						// over it) stands where the window was cut: the cut is
						// closed under the same fade and its callout goes; the
						// lifted block of S2-05 / S2-06 showed the inside.
						if (s2.deposit && s2.deposit.group.visible) {
							wallWindow.setOpen(false);
							windowOpen = false;
						}
					}
				});
			}
			if (on) {
				if (cellBlock) return Promise.resolve();
				cellBlock = true;
				setInsideWall(true);
				return fadeSwap(() => mono.goIn());
			}
			// QA M-8: the task ends under the fade whether or not the script
			// lifted the block (a skip may have started the task by itself);
			// src/sim's finish() is safe from any state.
			cellBlock = false;
			setInsideWall(false);
			if (mono.state.state === 'DONE') return Promise.resolve();
			// The block leaves under a world fade: the task ends.
			return fadeSwap(() => mono.finish());
		},
		startRoll() {
			stuckSent = false;
			mono.start();
		},
		cellTarget(on) {
			scanMode = on ? 'cell' : null;
			scan.arm(on ? 'cell' : null, on ? 1 : 0);
		},
		/** Resolves when `n` droplets are inside and the last engulfing has
		 *  ended (the cell yellowed as far as it goes; preview review m-3). */
		whenSwallowed(n) {
			if (mono.state.swallowed >= n && mono.state.state !== 'ENGULFING') return Promise.resolve();
			return new Promise((resolve) => {
				swallowWait = { n, resolve };
			});
		},
		armDroplets(n) {
			dropletsWanted = n;
			taken = 0;
			scanMode = n > 0 ? 'droplet' : null;
			scan.arm(n > 0 ? 'droplet' : null, n > 0 ? DROP_MAX : 0);
		},
		finishWhiteCell() {
			if (mono.state.state === 'DONE' || mono.state.state === 'STUCK') return Promise.resolve();
			scan.arm(null);
			scanMode = null;
			const done = new Promise((resolve) => {
				finishResolve = resolve;
			});
			if (cellBlock) {
				mono.skip();
				return done;
			}
			// Skipped before "go in": the cell block comes in under ONE world
			// fade (UI-10, QA M-8 / M-2); the skipped sequence plays in it.
			cellBlock = true;
			setInsideWall(true);
			return fadeSwap(() => mono.skip()).then(() => done);
		},
		/** After "leave the wall" (QA m-10): the cell stays and the
		 *  followers arrive in the block (about 5.5 s; src/sim); resolves
		 *  when they have, so the block leaves only after it was seen. */
		showFollowers() {
			if (mono.state.state === 'STUCK_WAIT') mono.leave();
			if (mono.state.state !== 'STUCK' || mono.followersDone()) return Promise.resolve();
			return new Promise((resolve) => {
				followersWait = resolve;
			});
		},
		/** "Start this scene again" (UI-51, QA M-5): the world of S2-01 under
		 *  ONE world fade - both blocks down, the window closed, age 0 and
		 *  its relief, a fresh white-cell task, nothing armed. */
		resetWorld() {
			outline.visible = false;
			zoneOn = false;
			zoneMesh.visible = false;
			scan.arm(null);
			scanMode = null;
			dropletsWanted = 0;
			taken = 0;
			swallowWait = null;
			finishResolve = null;
			followersWait = null;
			stuckSent = false;
			// A run cut by the restart ends without its end event.
			if (dial.running) dial.runClock.cancel();
			return fadeSwap(() => {
				blockOn = false;
				cellBlock = false;
				windowBlock.group.visible = false;
				s2.setStillExhibit(false);
				wallWindow.setOpen(false);
				windowOpen = false;
				particlesOn = false;
				s2.ldl.wall.visible = false;
				s2.ldl.blood.visible = false;
				mono.reset();
				s2.setFlowHidden(false);
				dial.setLimit(0);
				dial.set(0);
				s2.age.setMark(0);
				setSection(0);
				plaqueAt(AGE_MARKS[0], null, s2.plaque);
				s2.commitRelief();
				setInsideWall(false);
				// The bed and heartbeat of the scene's start (lumen 1).
				enterAudioScene(2);
			});
		},
		/** 0 («—») while no flowing cells are drawn (runs, blocks, roll);
		 *  from the dial press on, not from the frame the flow meshes hide
		 *  (QA m-17: the age clock never stands beside «1/520»). */
		Nlabel: () => (!dial.running && s2.meshes[0] && s2.meshes[0].visible && !mono.state.flowHidden ? s2.labels.Nlabel : 0),
		/** Where the scannable things are (the dev driver aims at them). */
		scanPoints() {
			const out = [];
			for (let i = 0; i < scan.count; i++) if (scan.isLive(i)) out.push({ kind: scan.kind, index: i, pos: scan.point(i).clone() });
			return out;
		},
		get state() {
			return { mono: mono.state.state, swallowed: mono.state.swallowed, age: s2.age.state.age, mark: s2.age.state.mark, blockOn, cellBlock, scanMode, dropletsWanted };
		},
		update(delta, camera) {
			// The age dial runs (and unlocks) wherever it is shown: U01's
			// S2-11 plays it in the room with this world hidden.
			dial.update(delta);
			if (!root.visible) return;
			camera.getWorldPosition(head);
			// Calm view (RC-12): nothing moves - the sim's clocks, the
			// white-cell task with them, get no time; the block stays as is.
			s2.update(calm ? 0 : delta, head);
			// The thinning field follows what is drawn (preview review m-1):
			// «1/N» while thinned red cells are drawn, «—» while none are.
			const nNow = this.Nlabel();
			const kNow = this.clockKey();
			if (nNow !== lastN || kNow !== lastKey) {
				const nChanged = nNow !== lastN;
				lastN = nNow;
				lastKey = kNow;
				if (nChanged && nListener) nListener(nNow);
				else if (keyListener) keyListener(kNow);
			}
			// The LDL beads (drawn K times too large, X-07) are in view only
			// while their notes are on the strip (S2-03; review P-0).
			if (!particlesOn) {
				s2.ldl.blood.visible = false;
				s2.ldl.wall.visible = false;
			}
			windowCallout.show(windowOpen && !blockOn && !cellBlock && !calm);
			const st = mono.state.state;
			if (swallowWait && mono.state.swallowed >= swallowWait.n && st !== 'ENGULFING') {
				const w = swallowWait;
				swallowWait = null;
				w.resolve();
			}
			if (!stuckSent && st === 'ARRESTED') {
				stuckSent = true;
				stage.emit({ type: 'cell-stuck' });
			}
			if (followersWait && (st !== 'STUCK' || mono.followersDone())) {
				const f = followersWait;
				followersWait = null;
				f();
			}
			if (finishResolve && (st === 'STUCK' || st === 'DONE' || st === 'STUCK_WAIT')) {
				if (st === 'STUCK_WAIT') mono.leave();
				else {
					const f = finishResolve;
					finishResolve = null;
					f();
				}
			}
			if (scanMode === 'cell') {
				s2.monocyteMeshes.world.getMatrixAt(0, m4);
				scan.point(0).setFromMatrixPosition(m4);
				s2.group.localToWorld(scan.point(0));
				scan.setLive(0, st === 'ARRESTED');
			} else if (scanMode === 'droplet') {
				const frame = s2.monocyteMeshes.blockFrame;
				frame.updateMatrixWorld();
				for (let i = 0; i < DROP_MAX; i++) {
					mono.dropletAt(i, dp);
					scan.point(i).set(dp[0], dp[1], dp[2]);
					frame.localToWorld(scan.point(i));
					scan.setLive(i, st === 'MACROPHAGE' && dp[3] > 0 && taken < dropletsWanted);
				}
			}
			scan.update(camera);
		},
	};
	const head = new THREE.Vector3();
	const m4 = new THREE.Matrix4();
	const dp = [0, 0, 0, 0];

	const devices2 = {
		ageDial,
		mapSlot,
		tracer: tracerBtn,
	};
	return { world2, devices2, ageRuns: null };
}
