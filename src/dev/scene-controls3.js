/**
 * @file `?dev=controls3`: the Phase 3 controls of src/core on their own
 * (owner: xr-interaction-engineer; dev-only, inert without the URL
 * parameter; contract in src/dev/scene-blank.js; task T-006 step 1).
 *
 * Shows, in a stand-in artery (the lumen as a 30 m cylinder, the wall as
 * floor, UI-15):
 *   - the AGE DIAL of Scene 2 (control slot) with the patient monitor
 *     (zone M) and a stand-in caption at the UPPER (wall-work) place, the
 *     wall target zone marked on the wall 4.2-6.1 m ahead (UI-17);
 *   - the REPLAY DIAL and the CLOCK DIAL of Scene 3;
 *   - the calm panel (src/ui system layout) with its second button
 *     "continue as a diagram" (UI-24) and the closed glass of S3-91;
 *   - the monitor's story flow (to the story zero and back);
 *   - the CATHETER CONTROLS of Scene 4 (control slot), the pressure gauge
 *     (read-out slot) and a stand-in artery-picture screen on the second
 *     shell (1.75 m) with its branch targets;
 *   - the TAP TAB of J.12 ruling 2 (zone ST, above the control slot): the
 *     offer at hint 2, a press turns the session option on, the catheter
 *     then runs press-to-start / press-to-stop, a second press on the tab
 *     turns it off;
 *   - the SLOPE STAGE of J.12 ruling 1 (report `slopeStage`): the tear,
 *     the caught platelets, the fibrin point and the cue ring of Scene 3
 *     from E against SLOPE_STAGE, for the art's current tear place and for
 *     the ruled one (3.8 m), with the caption at its standard place.
 *
 * Options (URL; `only=` is the key tools/shot.sh accepts):
 *   only=demo           scripted run of every control: desktop = mouse
 *                       events, XR = the emulated controllers (both hands);
 *                       about 110 s: use frames=9000 and --timeout 300000
 *   only=core           the Scene 2/3 part of the demo only (age dial,
 *                       replay and clock dials, calm panel, diagram glass,
 *                       layout, monitor story): about 60 s
 *   only=s3             start with the Scene 3 instruments shown
 *   only=s4             start with the Scene 4 instruments shown
 *   only=gauge          Scene 4 at the balloon: needle in the band, 2 ticks
 *   only=tap            Scene 4 at hint 2 of the wire: the hold control and
 *                       the offered tap tab pulsing (J.12 ruling 2)
 *   only=calm           end in the calm view with both calm buttons
 *   only=diagram        end in the closed glass of the diagram version
 *   side=left           writing hand left (control slot on the left)
 *   Several: only=demo,calm
 *
 * Report (`devScene`): demo results, dial / run-clock / catheter states,
 * session transitions, monitor status, the layout and stage checks, the
 * zones of every instrument, screen-target sizes, haptic counts, the tap
 * tab, the slope stage.
 */
import * as THREE from 'three';

import {
	CALM_BUTTON,
	getCalmPanelSpec,
	getSessionState,
	getTransitionLog,
	pressCalmButton,
	setCalmOffer,
	setGlassClosed,
	setMode,
} from '../core/session-state.js';
import { CRACK, DEPOSIT, TEAR_FLOOR_DEPTH, TEAR_PATCH, depositSurface } from '../bio/deposit-shape.js';
import {
	EYE_Y,
	NEARER_FORMS,
	SHELL_RADIUS_FAR,
	SLOPE_STAGE,
	TASK_LAYOUT,
	ZONES,
	angleOf,
	angularRect,
	checkWallWorkLayout,
	getTaskLayoutLog,
	placeCaption,
	placeExhibit,
	placeOnShell,
	rectInZone,
	setTaskLayout,
	slopeStageCheck,
	spanMetres,
	stageCheck,
	wallDistance,
	wallHeightAt,
	wallTargetBand,
} from '../core/layout.js';
import { WORLD_MIX_UNIFORMS, applyWorldMix } from '../core/fade.js';
import { createAgeDial, createClockDial, createReplayDial } from '../core/time-dials.js';
import { createCatheterControls, createScreenTargets } from '../core/catheter.js';
import { createTapTab, getTapMode, getTapModeLog, setTapMode } from '../core/tap-tab.js';
import { startCore, updateCore } from '../core/core.js';
import { STRINGS } from '../lesson/strings.js';
import { createCaption } from '../ui/layouts.js';
import { createMonitor } from '../core/monitor.js';
import { createSystemPanel } from '../ui/read-layouts.js';
import { getHapticCounts } from '../core/haptics.js';
import { getPlacement } from '../core/placement.js';
import { getRunClockReport } from '../core/run-clock.js';

function parseOptions(query) {
	const only = String(query.only || '')
		.split(',')
		.map((s) => s.trim());
	return {
		demo: only.includes('demo') || only.includes('core'),
		coreOnly: only.includes('core'),
		s3: only.includes('s3'),
		s4: only.includes('s4') || only.includes('gauge') || only.includes('tap'),
		gauge: only.includes('gauge'),
		tap: only.includes('tap'),
		endCalm: only.includes('calm'),
		endDiagram: only.includes('diagram'),
		side: query.side === 'left' ? -1 : 1,
	};
}

const round = (n, k = 1000) => Math.round(n * k) / k;

// ── Stand-in world (dev only; src/bio builds the real one) ──────────────

function createStandInWorld() {
	const root = new THREE.Group();
	root.name = 'Dev_Controls3_World';
	// The lumen: a cylinder of radius 30 m, axis along X at y = 30 (UI-15).
	const c = document.createElement('canvas');
	c.width = 512;
	c.height = 512;
	const ctx = c.getContext('2d');
	ctx.fillStyle = '#6b2420';
	ctx.fillRect(0, 0, 512, 512);
	ctx.strokeStyle = '#8a3a33';
	ctx.lineWidth = 4;
	for (let i = 0; i <= 512; i += 64) {
		ctx.beginPath();
		ctx.moveTo(i, 0);
		ctx.lineTo(i, 512);
		ctx.moveTo(0, i);
		ctx.lineTo(512, i);
		ctx.stroke();
	}
	const tex = new THREE.CanvasTexture(c);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
	tex.repeat.set(40, 24);
	const wallMat = applyWorldMix(new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide }));
	const lumen = new THREE.Mesh(new THREE.CylinderGeometry(30, 30, 160, 96, 1, true), wallMat);
	lumen.name = 'Artery_Wall_StandIn';
	lumen.rotation.z = Math.PI / 2;
	lumen.position.y = 30;
	root.add(lumen);
	// The wall target zone, marked on the wall: yaw -21..21, 4.2..6.1 m.
	const band = wallTargetBand();
	const zoneMat = applyWorldMix(new THREE.MeshBasicMaterial({ color: 0xd8b25a, side: THREE.DoubleSide }));
	const pts = [];
	const p = new THREE.Vector3();
	for (const [yaw, elev] of [
		[-21, ZONES.WT.elev[0]],
		[21, ZONES.WT.elev[0]],
		[21, ZONES.WT.elev[1]],
		[-21, ZONES.WT.elev[1]],
	]) {
		wallDistance(yaw, elev, p);
		pts.push(p.clone());
	}
	const g = new THREE.BufferGeometry().setFromPoints([pts[0], pts[1], pts[2], pts[0], pts[2], pts[3]]);
	const marker = new THREE.Mesh(g, zoneMat);
	marker.name = 'Dev_WallTargetZone';
	marker.position.y = 0.01;
	marker.material.transparent = true;
	marker.material.opacity = 0.35;
	root.add(marker);
	// A lifted exhibit (nearer form b): the cell block, front 3 m away.
	const blockMat = applyWorldMix(new THREE.MeshBasicMaterial({ color: 0xc98a6a }));
	const block = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.8, 0.6), blockMat);
	block.geometry.translate(0, 0.4, -0.3);
	block.name = 'Artery_CellBlock_StandIn';
	block.visible = false;
	root.add(block);
	const blockCheck = placeExhibit(block, { frontM: 3.0 });
	return { root, band, block, blockCheck };
}

/** The artery-picture screen stand-in (second shell, 1.75 m, UI-41). */
function createScreenStandIn() {
	const sizeDeg = 26;
	const w = spanMetres(sizeDeg, SHELL_RADIUS_FAR);
	const c = document.createElement('canvas');
	c.width = c.height = 512;
	const ctx = c.getContext('2d');
	ctx.fillStyle = '#9a9a9a';
	ctx.fillRect(0, 0, 512, 512);
	ctx.strokeStyle = '#2a2a2a';
	ctx.lineCap = 'round';
	ctx.lineWidth = 14;
	// Trunk, fork 1 (left / right), fork 2 on the left (front / side).
	const path = (pts) => {
		ctx.beginPath();
		ctx.moveTo(pts[0][0], pts[0][1]);
		for (const q of pts.slice(1)) ctx.lineTo(q[0], q[1]);
		ctx.stroke();
	};
	path([[256, 500], [256, 330]]);
	path([[256, 330], [150, 230]]);
	path([[256, 330], [380, 210]]);
	path([[150, 230], [80, 90]]);
	path([[150, 230], [220, 80]]);
	const tex = new THREE.CanvasTexture(c);
	tex.colorSpace = THREE.SRGBColorSpace;
	const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
	mesh.name = 'UI_AngioScreen_StandIn';
	placeOnShell(mesh, 0, 4, SHELL_RADIUS_FAR);
	const px = (x, y) => ({ x: (x / 512 - 0.5) * w, y: (0.5 - y / 512) * w });
	// Branch openings just past each fork; 0.11 m = 3.6 degrees at 1.75 m.
	const s = 0.11;
	const rects = {
		left: { ...px(185, 262), w: s, h: s },
		right: { ...px(320, 268), w: s, h: s },
		front: { ...px(118, 168), w: s, h: s },
		side: { ...px(186, 158), w: s, h: s },
	};
	// The wire tip (dev picture only): a dot along the path.
	const tip = new THREE.Mesh(new THREE.CircleGeometry(0.012, 16), new THREE.MeshBasicMaterial({ color: 0x62d6e8, toneMapped: false }));
	tip.name = 'UI_AngioScreen_WireTip';
	tip.position.z = 0.004;
	mesh.add(tip);
	const paths = [
		[[256, 500], [256, 330]],
		[[256, 330], [150, 230]],
		[[150, 230], [80, 90]],
	];
	const wrongPaths = [{ right: [[256, 330], [380, 210]] }, { side: [[150, 230], [220, 80]] }];
	function setWire(wire) {
		let a;
		let b;
		let k;
		if (wire.phase === 'wrong' && wire.wrongBranch) {
			[a, b] = wrongPaths[wire.fork][wire.wrongBranch];
			k = wire.wrongDepth * 0.35;
		} else {
			[a, b] = paths[wire.stretch];
			k = wire.local;
		}
		const q = px(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k);
		tip.position.set(q.x, q.y, 0.004);
	}
	return { mesh, rects, setWire, sizeDeg };
}

// ── Slope stage of Scene 3 (J.12 ruling 1) ─────────────────────────────

/**
 * The Scene 3 points seen from E for a tear `tearA` metres up the face
 * (src/bio deposit-shape.js; the whole tear moved along the face by
 * tearA - DEPOSIT.tear.a): the six caught platelets on the paste floor
 * (clot.js capturePlaces: TEAR_FLOOR_DEPTH less half a platelet's
 * thickness and 4 mm), the fibrin point (tear + 0.3 m along the normal,
 * world3.js), the crack's two ends, and the cue ring of the ruling
 * (centred on the tear, outer radius 0.42 m, facing E).
 */
function slopeStagePoints(tearA) {
	const da = tearA - DEPOSIT.tear.a;
	const P = [0, 0, 0];
	const N = [0, 0, 0];
	const at = (x, a, off = 0) => {
		depositSurface(x, a, P, N);
		return new THREE.Vector3(P[0] + N[0] * off, P[1] + N[1] * off, P[2] + N[2] * off);
	};
	const a0 = CRACK.a0 + da;
	const a1 = CRACK.a1 + da;
	const depth = TEAR_FLOOR_DEPTH - 0.005 - 0.004;
	const targets = TEAR_PATCH.anchors.map((an, i) => {
		const a = an.a + da;
		const w = a > a0 && a < a1 ? Math.pow(Math.sin((Math.PI * (a - a0)) / (a1 - a0)), 0.7) : 0;
		const x = Math.min(CRACK.x + 0.2 * w - 0.03, Math.max(CRACK.x - 0.12 * w + 0.03, an.x));
		return { id: `captured-${i}`, point: at(x, a, -depth) };
	});
	targets.push({ id: 'fibrin-point', point: at(0, tearA, 0.3) });
	const centre = at(CRACK.x, tearA, 0.03);
	const eye = new THREE.Vector3(0, EYE_Y, 0);
	const dir = centre.clone().sub(eye).normalize();
	const up = new THREE.Vector3(0, 1, 0).addScaledVector(dir, -dir.y).normalize();
	const right = new THREE.Vector3().crossVectors(dir, up).normalize();
	const r = 0.42;
	const parts = [
		{ id: 'crack-low', point: at(CRACK.x, a0) },
		{ id: 'crack-high', point: at(CRACK.x, a1) },
		{ id: 'tear', point: at(CRACK.x, tearA) },
		{ id: 'cue-ring-low', point: centre.clone().addScaledVector(up, -r) },
		{ id: 'cue-ring-high', point: centre.clone().addScaledVector(up, r) },
		{ id: 'cue-ring-left', point: centre.clone().addScaledVector(right, -r) },
		{ id: 'cue-ring-right', point: centre.clone().addScaledVector(right, r) },
	];
	return { targets, parts };
}

function slopeStageReport() {
	const current = slopeStageCheck(slopeStagePoints(DEPOSIT.tear.a));
	const ruled = slopeStageCheck(slopeStagePoints(SLOPE_STAGE.tearA));
	return {
		band: SLOPE_STAGE,
		current: { tearA: DEPOSIT.tear.a, ...current },
		ruled: { tearA: SLOPE_STAGE.tearA, ...ruled },
		artPending: Math.abs(DEPOSIT.tear.a - SLOPE_STAGE.tearA) > 1e-6,
	};
}

// ── Demo driver ─────────────────────────────────────────────────────────

const waiters = [];
function frames(n) {
	return new Promise((resolve) => {
		let left = n;
		const tick = () => {
			if (--left <= 0) resolve();
			else waiters.push(tick);
		};
		waiters.push(tick);
	});
}
const seconds = (s) => new Promise((resolve) => setTimeout(resolve, s * 1000));
async function until(fn, timeoutS = 10) {
	const t0 = performance.now();
	while (!fn()) {
		if (performance.now() - t0 > timeoutS * 1000) return false;
		await seconds(0.05);
	}
	return true;
}

function buttonWorldPoint(panel, id) {
	const button = panel.buttons.find((b) => b.id === id);
	if (!button) return null;
	const u = (button.x + button.w / 2) / panel.canvasW;
	const v = 1 - (button.y + button.h / 2) / panel.canvasH;
	const { width, height } = panel.mesh.geometry.parameters;
	return panel.mesh.localToWorld(new THREE.Vector3((u - 0.5) * width, (v - 0.5) * height, 0));
}

function makeInput({ renderer, camera, player, controllers }) {
	const xr = () => renderer.xr.isPresenting;
	const pulses = { left: 0, right: 0 };
	function stubActuators() {
		for (const hand of ['left', 'right']) {
			const c = controllers[hand];
			const src = c && c.raySpace.userData.xrInputSource;
			const gp = src && src.gamepad;
			if (!gp) continue;
			try {
				Object.defineProperty(gp, 'hapticActuators', {
					value: [{ pulse: () => (pulses[hand]++, Promise.resolve(true)) }],
					configurable: true,
				});
			} catch {
				/* not stubbable */
			}
		}
	}
	async function aim(hand, point) {
		const device = window.xrdevice.controllers[hand];
		const from = new THREE.Vector3(hand === 'left' ? -0.16 : 0.16, 0.95, -0.32);
		const local = player.worldToLocal(point.clone());
		const m = new THREE.Matrix4().lookAt(from, local, new THREE.Vector3(0, 1, 0));
		const q = new THREE.Quaternion().setFromRotationMatrix(m);
		device.position.set(from.x, from.y, from.z);
		device.quaternion.set(q.x, q.y, q.z, q.w);
		await frames(4);
	}
	const el = renderer.domElement;
	function fire(type, point) {
		const rect = el.getBoundingClientRect();
		const ndc = point.clone().project(camera);
		const init = {
			bubbles: true,
			clientX: rect.left + ((ndc.x + 1) / 2) * rect.width,
			clientY: rect.top + ((1 - ndc.y) / 2) * rect.height,
			button: 0,
			pointerType: 'mouse',
		};
		el.dispatchEvent(type.indexOf('pointer') === 0 ? new PointerEvent(type, init) : new MouseEvent(type, init));
	}
	/** Press (or hold for `holdS`) at a world point with `hand`. */
	async function press(hand, point, holdS = 0) {
		if (xr()) {
			await aim(hand, point);
			const device = window.xrdevice.controllers[hand];
			device.updateButtonValue('trigger', 1);
			if (holdS > 0) await seconds(holdS);
			else await frames(3);
			device.updateButtonValue('trigger', 0);
			await frames(3);
			return;
		}
		fire('pointermove', point);
		await seconds(0.05);
		fire('pointerdown', point);
		await seconds(holdS > 0 ? holdS : 0.05);
		fire('pointerup', point);
		if (!(holdS > 0)) fire('click', point);
		await seconds(0.1);
	}
	async function calmPress(hand) {
		if (xr()) {
			const device = window.xrdevice.controllers[hand];
			const id = hand === 'left' ? 'x-button' : 'a-button';
			device.updateButtonValue(id, 1);
			await frames(3);
			device.updateButtonValue(id, 0);
			await frames(3);
		} else {
			window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ' }));
			await seconds(0.1);
		}
	}
	return { pulses, stubActuators, press, calmPress, xr };
}

// ── Entry ───────────────────────────────────────────────────────────────

export function startDevScene(globals, frameHooks, options) {
	const { scene, camera, renderer, player, controllers } = globals;
	const opts = parseOptions((options.params && options.params.query) || {});
	const started = performance.now();
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;

	const cockpit = scene.getObjectByName('Cockpit_Root');
	const core = startCore({ renderer, scene, camera, player, cockpit });
	const interactions = core.interactions;
	const side = opts.side;

	const world = createStandInWorld();
	scene.add(world.root);

	// Monitor (zone M, read-out side), LIVE from the start (S0-04 on).
	const monitor = createMonitor({ side: -side });
	cockpit.add(monitor.group);

	// Caption stand-in (src/ui caption with a SCRIPT line), wall-work place.
	const caption = createCaption({ scene, name: 'UI_Caption' });
	caption.setContent({ lines: [STRINGS['S2-05.cap.1'] || 'S2-05.cap.1'] });
	const captionMesh = caption.panel.mesh;

	// Calm panel (src/ui system layout) with the buttons of getCalmPanelSpec.
	const calmPanel = createSystemPanel({
		scene,
		name: 'UI_CalmPanel',
		onPress: (id) => pressCalmButton(id),
	});
	interactions.registerPanel(calmPanel);
	const calmLabels = { [CALM_BUTTON.continue]: STRINGS['NAV.btn.3'], [CALM_BUTTON.diagram]: STRINGS['CALM.btn.1'] };
	function calmContent() {
		const spec = getCalmPanelSpec();
		const body = [STRINGS['CALM.pan.1/1'], STRINGS['CALM.pan.1/2']];
		if (spec.monitorLines) body.push(STRINGS['CALM.pan.3/1'], STRINGS['CALM.pan.3/2']);
		return { title: STRINGS['CALM.ttl.1'], pause: true, body, buttons: spec.row.map((b) => ({ id: b.id, side: b.side, label: calmLabels[b.id] })) };
	}
	const runEvents = [];
	let lastMode = getSessionState().mode;
	let lastOffer = getSessionState().calmOffer;
	function syncPanels(s) {
		calmPanel.setContent(s.calm ? calmContent() : null);
		captionMesh.visible = !s.calm && !s.glassClosed && captionShown;
	}
	let captionShown = true;

	// ── Scene 2: age dial ────────────────────────────────────────────────
	const ageDial = createAgeDial({
		interactions,
		side,
		onRunStart: (i, src) => runEvents.push(`age:start:${i}:${src.kind}`),
		onRunRestart: (i) => runEvents.push(`age:restart:${i}`),
		onRunEnd: (i, e) => runEvents.push(`age:end:${i}${e.skipped ? ':skipped' : ''}`),
		onSettled: (i) => runEvents.push(`age:settled:${i}`),
	});
	cockpit.add(ageDial.group);

	// ── Scene 3: replay and clock dials ──────────────────────────────────
	const replayDial = createReplayDial({
		interactions,
		side,
		onRunStart: (i) => runEvents.push(`replay:start:${i}`),
		onRunRestart: (i) => runEvents.push(`replay:restart:${i}`),
		onRunEnd: (i, e) => runEvents.push(`replay:end:${i}${e.skipped ? ':skipped' : ''}`),
	});
	cockpit.add(replayDial.group);
	const clockDial = createClockDial({
		interactions,
		side,
		onRunEnd: (i) => runEvents.push(`clock:end:${i}`),
	});
	cockpit.add(clockDial.group);

	// ── Scene 4: catheter controls, gauge, screen ────────────────────────
	const screen = createScreenStandIn();
	scene.add(screen.mesh);
	const catheterEvents = [];
	const catheter = createCatheterControls({
		interactions,
		side,
		onEvent: (e) => catheterEvents.push(e.type + (e.id ? `:${e.id}:${e.correct ? 'ok' : 'wrong'}` : '') + (e.skipped ? ':skipped' : '')),
	});
	cockpit.add(catheter.button.mesh);
	cockpit.add(catheter.gauge.group);
	const screenTargets = createScreenTargets({
		interactions,
		mesh: screen.mesh,
		distance: SHELL_RADIUS_FAR,
		targets: Object.entries(screen.rects).map(([id, r]) => ({ id, ...r })),
		onPress: (id, source) => catheter.wire.choose(id, source),
	});
	// The tap tab (J.12 ruling 2): above the control slot, control side.
	const tapEvents = [];
	const tapTab = createTapTab({
		interactions,
		side,
		onChange: (on, source) => tapEvents.push(`${on ? 'on' : 'off'}:${source && source.hand ? source.hand : source && source.kind}`),
	});
	cockpit.add(tapTab.mesh);

	function showScene(n) {
		ageDial.show(n === 2);
		replayDial.show(n === 3);
		clockDial.show(false);
		catheter.setMode(n === 4 ? 'advance' : null);
		tapTab.show(n === 4);
		screen.mesh.visible = n === 4;
		world.root.visible = n !== 4;
		setTaskLayout(n === 4 ? TASK_LAYOUT.standard : TASK_LAYOUT.wallWork, `dev:scene${n}`);
	}
	// The caption follows the layout, moved only while hidden (UI-14).
	setTaskLayout(TASK_LAYOUT.wallWork, 'dev:start');
	captionMesh.visible = false;
	placeCaption(captionMesh, TASK_LAYOUT.wallWork);
	captionMesh.visible = true;
	showScene(opts.s4 ? 4 : opts.s3 ? 3 : 2);
	// only=gauge: the balloon step as it looks with two ticks earned.
	if (opts.gauge) {
		catheter.setMode('inflate');
		catheter.balloon.pressure = 0.7;
		catheter.balloon.ticks = 2;
		catheter.balloon.phase = 'full'; // preview only: holds the needle still
	}
	// only=tap: hint 2 of a hold step (the offer).
	if (opts.tap) {
		tapTab.setHinted(true);
		catheter.button.setHinted(true);
	}

	// Desktop: look ahead, a little down (instruments and caption in view).
	if (globals.controls && !renderer.xr.isPresenting) {
		camera.position.set(0, EYE_Y, 0);
		globals.controls.target.set(0, EYE_Y - 0.12, -1.25);
		globals.controls.update();
	}

	core.addUpdater((delta, now) => {
		const s = getSessionState();
		if (s.mode !== lastMode || s.calmOffer !== lastOffer) {
			lastMode = s.mode;
			lastOffer = s.calmOffer;
			syncPanels(s);
		}
		ageDial.update(delta);
		replayDial.update(delta);
		clockDial.update(delta);
		catheter.update(delta);
		screen.setWire(catheter.wire);
		screenTargets.tick(now);
		monitor.update(delta);
		for (let i = waiters.length; i > 0; i--) waiters.shift()();
	});
	frameHooks.push((delta) => updateCore(delta));

	// ── Demo ─────────────────────────────────────────────────────────────
	const results = [];
	let status = opts.demo ? 'waiting' : 'off';
	const check = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail: String(detail) });
	const input = makeInput({ renderer, camera, player, controllers });
	const centre = (obj) => obj.getWorldPosition(new THREE.Vector3());
	const H = { a: 'right', b: 'left' }; // XR: two hands; desktop: the mouse

	async function leaveCalmByContinue(hand) {
		await seconds(0.6);
		const pt = buttonWorldPoint(calmPanel.panel, CALM_BUTTON.continue);
		await input.press(hand, pt);
	}

	async function runScene2() {
		showScene(2);
		await seconds(0.4);
		const dialPt = centre(ageDial.plate.mesh);
		check('age: time-lapse label from the dial (one for all runs)', ageDial.timeLapse.sameForAll && Math.abs(ageDial.timeLapse.monthsPerSecond - 20) < 0.05, round(ageDial.timeLapse.monthsPerSecond, 100));
		ageDial.setLimit(2);
		const t0 = performance.now();
		await input.press(H.a, dialPt);
		await frames(3);
		check('age: press steps to mark 1 and starts a run', ageDial.index === 1 && ageDial.running, runEvents.join(','));
		check('age: the heartbeat rests during the run (monitor PAUSED)', getSessionState().monitorLive === false);
		await seconds(0.8);
		check('age: monitor drawn PAUSED during the run', monitor.status().drawing === 'PAUSED' && monitor.status().pauseMark);
		await input.press(H.a, dialPt);
		check('age: a press during the run is refused', ageDial.index === 1);
		await until(() => !ageDial.running, 9);
		const runS = (performance.now() - t0) / 1000;
		check('age: the first run lasts 6.0 s (+-0.4 incl. the press)', Math.abs(runS - 6.15) < 0.45, round(runS, 100));
		await frames(3);
		check('age: heartbeat back after the run (monitor LIVE)', getSessionState().monitorLive === true);
		check('age: still locked just after the run (1.2 s)', ageDial.locked);
		await until(() => !ageDial.locked, 3);
		await input.press(H.b, dialPt);
		await frames(3);
		check('age: second press (other hand) steps to mark 2', ageDial.index === 2 && ageDial.running);
		// Calm in the middle of the run: back to the first frame, held, replayed.
		await seconds(2.0);
		await input.calmPress(H.b);
		check('calm: a thumb press enters the calm view during a run', getSessionState().mode === 'calm');
		await seconds(0.6);
		const rc = ageDial.runClock;
		check('calm: under the opaque glass the run is put back to its first frame', rc.t === 0 && rc.restarts >= 1, `t ${round(rc.t)} restarts ${rc.restarts}`);
		const tFrozen = rc.t;
		await seconds(0.5);
		check('calm: nothing advances in the calm view', rc.t === tFrozen && monitor.status().drawing === 'PAUSED');
		await leaveCalmByContinue(H.a);
		check('calm: the aimed "continue" leaves the calm view', getSessionState().mode === 'running');
		await seconds(1.0);
		check('calm: still first frame held >= 1.0 s after the glass cleared', rc.t === 0, round(rc.t));
		await until(() => rc.t > 0, 2);
		const playedFrom = rc.t;
		check('calm: the run plays again from its start', playedFrom > 0 && playedFrom < 0.5, round(playedFrom));
		await until(() => !ageDial.running && !ageDial.locked, 9);
		check('age: lock-out (limit 2): the ring is hidden and a press is refused', ageDial.limit === 2 && !ageDial.group.getObjectByName('Cockpit_AgeDial_NextMark').visible);
		await input.press(H.a, dialPt);
		check('age: no step past the limit', ageDial.index === 2 && !ageDial.running);
		ageDial.setLimit(4);
		await ageDial.skipTo(4);
		check('age: skipTo(4) ends at mark 4 with both marks reported as skipped', ageDial.index === 4 && runEvents.includes('age:end:3:skipped') && runEvents.includes('age:end:4:skipped'), runEvents.slice(-4).join(','));
		check('age: heartbeat not left resting after the skip', getSessionState().monitorLive === true);

		// Wall-work layout (UI-17) and the nearer forms.
		const band = wallTargetBand();
		check('layout: wall target zone is the floor wall 4.2-6.1 m away (UI-17)', Math.abs(band.nearM - 4.2) < 0.15 && Math.abs(band.farM - 6.1) < 0.2, `${round(band.nearM, 100)}-${round(band.farM, 100)} m`);
		check('layout: eye line meets the wall at 8.4 m', Math.abs(wallDistance(0, 0) - 8.4) < 0.1, round(wallDistance(0, 0), 100));
		const items = uiRects();
		const ww = checkWallWorkLayout(items);
		check('layout: wall-work caption at the upper place, nothing in the wall target zone', ww.pass, JSON.stringify(ww));
		check('layout: the cell block (form b) stands 3 m ahead on the wall', world.blockCheck.fits.includes('cellBlock') && world.blockCheck.pass, JSON.stringify(world.blockCheck));
		captionShown = false;
		captionMesh.visible = false;
		setTaskLayout(TASK_LAYOUT.standard, 'dev:standard');
		check('layout: the caption is moved only while hidden (UI-14)', placeCaption(captionMesh) === true);
		captionShown = true;
		captionMesh.visible = true;
		const capR = angularRect(captionMesh);
		const capC = angleOf(captionMesh.getWorldPosition(new THREE.Vector3()));
		check('layout: standard caption back at its place (centre elevation -8)', Math.abs(capC.elev + 8) < 0.05 && Math.abs(capC.yaw) < 0.05, JSON.stringify({ centre: capC, rect: capR }));
		captionMesh.visible = true;
		check('layout: a visible caption is not moved', placeCaption(captionMesh, TASK_LAYOUT.wallWork) === false);
	}

	async function runScene3() {
		showScene(3);
		// The slope stage (J.12 ruling 1): standard caption place, the tear
		// and its targets above it.
		captionShown = false;
		captionMesh.visible = false;
		setTaskLayout(TASK_LAYOUT.slopeStage, 'dev:slope-stage');
		check('slope stage: the caption is placed at the standard place (hidden while moved)', placeCaption(captionMesh) === true);
		captionShown = true;
		captionMesh.visible = true;
		const capC3 = angleOf(captionMesh.getWorldPosition(new THREE.Vector3()));
		const capR3 = angularRect(captionMesh);
		// A flat quad below the eye line: its top corners stand 0.2 degree
		// higher than its top edge at yaw 0 (-3.4); the stage band starts at -2.5.
		check('slope stage: caption centre at elevation -8, top edge (corners included) under the stage band', Math.abs(capC3.elev + 8) < 0.05 && capR3.elev[1] < SLOPE_STAGE.targets.elev[0] - 0.5, JSON.stringify({ centre: capC3, top: round(capR3.elev[1], 100) }));
		const ss = slopeStageReport();
		check('slope stage: with the tear at 3.8 m every target and tear part lies above the caption, <= +10 / +17, >= 3 m', ss.ruled.pass, JSON.stringify(ss.ruled.failed));
		check('slope stage: the lowest target clears the caption top by >= 1 degree', Math.min(...ss.ruled.rows.filter((r) => r.kind === 'target').map((r) => r.elev)) >= -2.5, JSON.stringify(ss.ruled.rows.filter((r) => r.kind === 'target').map((r) => r.elev)));
		await seconds(0.4);
		const dialPt = centre(replayDial.plate.mesh);
		await input.press(H.a, dialPt);
		await frames(3);
		check('replay: press = mark 1, the stage runs (cue + tear + capture 6.3 s)', replayDial.index === 1 && replayDial.running && Math.abs(replayDial.runClock.seconds - 6.3) < 1e-6);
		check('replay: the heartbeat stays on during the replay (SQ-04)', getSessionState().monitorLive === true);
		replayDial.runClock.finish();
		await frames(2);
		const tail = replayDial.runTail(2.6);
		check('replay: runTail plays the 2.6 s after the scan', replayDial.running && Math.abs(replayDial.runClock.seconds - 2.6) < 1e-6);
		await tail;
		await until(() => !replayDial.locked, 3);
		check('replay: dial unlocked after its stage', !replayDial.locked);

		// Monitor: story flow to zero (S3-05: the last 4 s of the red stage).
		const ramp = monitor.setFlowStory(0, 4);
		await seconds(2.0);
		const mid = monitor.status().flow;
		check('monitor: the flow bar falls with the story', mid > 0.15 && mid < 0.7, mid);
		await input.calmPress(H.a);
		await seconds(0.6);
		const frozen = monitor.status().flow;
		await seconds(0.5);
		check('monitor: PAUSED freezes the falling bar where it was', monitor.status().flow === frozen && monitor.status().drawing === 'PAUSED', frozen);
		await leaveCalmByContinue(H.b);
		const ok = await ramp;
		check('monitor: the ramp finishes after the pause at the story zero', ok === true && monitor.status().flow === 0);
		await seconds(0.3);
		check('monitor: needle beats on over the zero bar', monitor.status().drawing === 'LIVE' && monitor.status().flow === 0);

		// Calm panel with the second button; the diagram version.
		setCalmOffer({ diagram: true, monitorLines: true });
		await input.calmPress(H.b);
		await seconds(0.3);
		const spec = getCalmPanelSpec();
		check('calm panel: two buttons in Scene 3, four body lines after the blockage', spec.buttons.join(',') === 'calm-continue,calm-diagram' && spec.monitorLines && calmPanel.panel.buttons.length === 2, JSON.stringify(spec));
		check('calm panel: the paused monitor keeps the story zero', monitor.status().flow === 0 && monitor.status().drawing === 'PAUSED');
		await seconds(0.4);
		let minGlass = 1;
		const watch = setInterval(() => (minGlass = Math.min(minGlass, WORLD_MIX_UNIFORMS.uCalmGlass.value)), 16);
		const diagPt = buttonWorldPoint(calmPanel.panel, CALM_BUTTON.diagram);
		await input.press(H.a, diagPt);
		await seconds(0.8);
		clearInterval(watch);
		const s = getSessionState();
		check('diagram: "continue as a diagram" leaves the calm view into the closed glass', s.mode === 'running' && s.glassClosed && !s.calm && s.cause !== 'continue', JSON.stringify({ mode: s.mode, glassClosed: s.glassClosed, cause: getTransitionLog().slice(-3) }));
		check('diagram: the glass never opened on the way (no flash)', minGlass > 0.99, round(minGlass));
		check('diagram: NOT a calm state - heartbeat on, monitor LIVE', s.monitorLive === true && monitor.status().drawing === 'LIVE');
		// Page 4 of S3-91: the flow bar falls while the needle beats on.
		monitor.setFlowStory(0.8, 0);
		await seconds(0.2);
		const fall = monitor.setFlowStory(0, 1.5);
		check('diagram: page 4 fall resolves (hint timers start after it)', (await fall) === true && monitor.status().flow === 0);
		if (!opts.endDiagram) {
			setGlassClosed('diagram', false);
			await seconds(0.7);
			check('diagram: the glass opens again by its ramp', WORLD_MIX_UNIFORMS.uCalmGlass.value === 0);
		}
		// A calm pause never offers the diagram (C2-01).
		setMode('pause', 'dev:pause');
		await seconds(0.2);
		check('calm pause: no diagram button', getCalmPanelSpec().buttons.join(',') === 'calm-continue');
		await leaveCalmByContinue(H.b);
		setCalmOffer({ diagram: false });

		// Clock dial of S3-06: three steps, no run, lock 1.2 s.
		replayDial.show(false);
		clockDial.show(true);
		await seconds(0.6);
		const cPt = centre(clockDial.plate.mesh);
		await input.press(H.a, cPt);
		await input.press(H.a, cPt);
		check('clock: one step per press, the second inside the lock-out is refused', clockDial.index === 1 && runEvents.includes('clock:end:1'));
		for (let i = 0; i < 2; i++) {
			await until(() => !clockDial.locked, 3);
			await input.press(i ? H.a : H.b, cPt);
		}
		check('clock: three marks reached, no further step', clockDial.index === 3);
		monitor.setFlowStory(null);
	}

	async function runScene4() {
		showScene(4);
		await seconds(0.6);
		const btn = () => centre(catheter.button.mesh);
		const branchPt = (id) => screen.mesh.localToWorld(new THREE.Vector3(screen.rects[id].x, screen.rects[id].y, 0));
		// Wire: a 2 s hold, release: kept.
		await input.press(H.a, btn(), 2.0);
		await seconds(0.5);
		const kept = catheter.wire.local;
		check('wire: advances while held, stays where it is when released', kept > 0.35 && kept < 0.6, round(kept));
		await seconds(0.5);
		check('wire: nothing moves after the release', catheter.wire.local === kept);
		await input.press(H.b, btn(), 2.6);
		check('wire: reaches fork 1 and the hold ends by itself', catheter.wire.phase === 'choose' && catheter.wire.fork === 0, JSON.stringify(catheter.status().wire));
		await input.press(H.a, branchPt('right'));
		await frames(3);
		check('wire: a wrong branch slides in and back (authored, 2.4 s)', catheter.wire.phase === 'wrong' && catheter.wire.wrongCount === 1);
		await until(() => catheter.wire.phase === 'choose', 4);
		check('wire: back at the fork, choose again', catheter.wire.phase === 'choose' && catheter.wire.wrongDepth === 0);
		await input.press(H.a, branchPt('left'));
		check('wire: the right branch opens the next stretch', catheter.wire.phase === 'advance' && catheter.wire.stretch === 1);
		await input.press(H.b, btn(), 3.3);
		check('wire: second stretch to fork 2', catheter.wire.phase === 'choose' && catheter.wire.fork === 1);
		await input.press(H.b, branchPt('front'));
		// Tap instead of hold for the last stretch, through the TAP TAB.
		check('tap tab: hidden in a hold step before hint 2 (option off)', !tapTab.visible && !getTapMode(), JSON.stringify(tapTab.status()));
		tapTab.setHinted(true);
		catheter.button.setHinted(true);
		await seconds(0.6);
		check('tap tab: hint 2 offers it (shown, pulsing with the hold control)', tapTab.visible && tapTab.status().hinted, JSON.stringify(tapTab.status()));
		const tabPt = centre(tapTab.mesh);
		await input.press(H.b, tabPt);
		await frames(3);
		check('tap tab: one press turns the session option on; the catheter follows', getTapMode() && catheter.tapMode && catheter.button.target.kind === 'press', JSON.stringify({ tab: tapTab.status(), log: getTapModeLog() }));
		check('tap tab: chosen state drawn, the pulse stopped', tapTab.plate.getState('Cockpit_TapTab') === 1 && !tapTab.status().hinted);
		catheter.button.setHinted(false);
		await input.press(H.a, btn());
		await seconds(1.0);
		check('tap mode: a press starts the run', catheter.status().tapRunning && catheter.wire.local > 0.15);
		await input.press(H.a, btn());
		const stopped = catheter.wire.local;
		await seconds(0.4);
		check('tap mode: a second press stops it', !catheter.status().tapRunning && catheter.wire.local === stopped, round(stopped));
		await input.press(H.a, btn());
		await until(() => catheter.wire.phase === 'arrived', 5);
		check('wire: at the block (tap mode)', catheter.wire.phase === 'arrived' && catheter.wire.s === 1);
		await input.press(H.a, tabPt);
		await frames(3);
		check('tap tab: a second press turns the option off; holds are holds again', !getTapMode() && !catheter.tapMode && tapEvents.length === 2, tapEvents.join(','));
		tapTab.show(false);
		tapTab.show(true);
		check('tap tab: the next hold step starts without it (option off, no offer)', !tapTab.visible);
		setTapMode(true, 'dev:preset');
		check('tap tab: with the option on (menu or preset) it shows in the chosen state from the step start', tapTab.visible && tapTab.plate.getState('Cockpit_TapTab') === 1 && catheter.tapMode);
		setTapMode(false, 'dev:preset');
		catheter.setTapMode(false);

		// Balloon: release early, then the full hold.
		catheter.setMode('inflate');
		await seconds(0.6);
		await input.press(H.b, btn(), 1.0);
		const p1 = catheter.balloon.pressure;
		await seconds(1.0);
		check('balloon: released before the band, the needle falls back, no tick', p1 > 0.2 && catheter.balloon.pressure < p1 && catheter.balloon.ticks === 0, `${round(p1)} -> ${round(catheter.balloon.pressure)}`);
		await until(() => catheter.balloon.pressure === 0, 2);
		const t0 = performance.now();
		await input.press(H.a, btn(), 5.4);
		check('balloon: band within 2 s, 3 ticks, full; the hold ends by itself (<= 5 s)', catheter.balloon.phase === 'full' && catheter.balloon.ticks === 3 && catheter.gauge.status().inBand, `${round((performance.now() - t0) / 1000, 100)} s ${JSON.stringify(catheter.status().balloon)}`);
		check('balloon: the needle never passed the top of the band', catheter.gauge.status().pressure <= catheter.gauge.status().band[1]);
		catheter.setMode('deflate');
		await seconds(0.6);
		await input.press(H.b, btn());
		await until(() => catheter.balloon.phase === 'empty', 3);
		check('balloon: deflate empties it', catheter.balloon.phase === 'empty' && catheter.balloon.pressure === 0);

		// Stent: 2 s, release (kept), the rest; then withdraw.
		catheter.setMode('stent');
		await seconds(0.6);
		await input.press(H.a, btn(), 2.0);
		await seconds(0.4);
		const o1 = catheter.stent.open;
		check('stent: released early it stays as far open as it is', o1 > 0.35 && o1 < 0.6 && catheter.stent.phase === 'opening', round(o1));
		await input.press(H.b, btn(), 2.6);
		check('stent: open after <= 4 s of holding', catheter.stent.phase === 'open' && catheter.stent.open === 1);
		catheter.setMode('withdraw');
		await seconds(0.6);
		await input.press(H.a, btn());
		await until(() => catheter.stent.phase === 'withdrawn', 3);
		check('stent: withdraw (step 2 of the deploy) - the tube stays', catheter.stent.phase === 'withdrawn' && catheter.stent.open === 1);
		catheter.setMode('contrast');
		await seconds(0.6);
		await input.press(H.b, btn());
		check('contrast: one press, one event', catheterEvents.filter((e) => e === 'contrast').length === 1);
		monitor.setFlowNoReading(false);
		const back = monitor.setFlowStory(0.8, 3, { from: 0 });
		check('monitor: the flow returns over 3 s (S4-06)', (await back) === true && Math.abs(monitor.status().flow - 0.8) < 0.01);
		monitor.setFlowStory(null);
		check('screen targets: every branch target >= 3 degrees (RU-11)', screenTargets.report().every((r) => r.minOk), JSON.stringify(screenTargets.report()));
	}

	async function run() {
		status = 'running';
		if (input.xr()) {
			input.stubActuators();
			await until(() => getPlacement().placed && getPlacement().phase === 'idle', 8);
		} else {
			H.a = H.b = 'mouse';
		}
		await runScene2();
		await runScene3();
		if (!opts.coreOnly) await runScene4();
		if (input.xr()) {
			check('haptics: pulses reached both hands (stubbed actuators)', input.pulses.left > 0 && input.pulses.right > 0, JSON.stringify(input.pulses));
			if (!opts.coreOnly)
				check('haptics: hold-complete double pulses requested', (getHapticCounts().complete || 0) >= 2, JSON.stringify(getHapticCounts()));
		}
		if (opts.endCalm) {
			showScene(3);
			setCalmOffer({ diagram: true, monitorLines: true });
			await input.calmPress(H.a);
		}
		if (opts.endDiagram) {
			showScene(3);
			setGlassClosed('diagram', true);
		}
		status = 'done';
	}

	function uiRects() {
		const out = [{ id: 'UI_Caption', rect: angularRect(captionMesh) }];
		for (const [id, mesh] of [
			['Cockpit_AgeDial', ageDial.plate.mesh],
			['Cockpit_Monitor', monitor.group.getObjectByName('Cockpit_Monitor_Face')],
		])
			out.push({ id, rect: angularRect(mesh) });
		return out;
	}

	if (opts.demo) {
		const startWhenReady = () => {
			const ready = renderer.xr.isPresenting ? controllers.left && controllers.right : !new URLSearchParams(location.search).has('xr');
			if (ready && status === 'waiting') run().catch((e) => check('demo crashed', false, e && e.stack));
			else if (status === 'waiting') setTimeout(startWhenReady, 200);
		};
		renderer.xr.addEventListener('sessionstart', () => setTimeout(startWhenReady, 300));
		if (!new URLSearchParams(location.search).has('xr')) setTimeout(startWhenReady, 500);
	} else if (opts.endCalm || opts.endDiagram) {
		setTimeout(() => {
			setCalmOffer({ diagram: true, monitorLines: true });
			if (opts.endDiagram) setGlassClosed('diagram', true);
			else setMode('calm', 'dev:calm');
		}, 1500);
	}

	// Static zone report (instruments in their zones).
	scene.updateMatrixWorld(true);
	const zones = [];
	const zoneRow = (id, mesh, zone, zside) => {
		const r = angularRect(mesh);
		zones.push({ id, rect: { yaw: r.yaw.map((v) => round(v, 10)), elev: r.elev.map((v) => round(v, 10)) }, inside: rectInZone(r, zone, zside) });
	};
	zoneRow('Cockpit_AgeDial', ageDial.plate.mesh, ZONES.S, side);
	zoneRow('Cockpit_TimeDial', replayDial.plate.mesh, ZONES.S, side);
	zoneRow('Cockpit_ClockDial', clockDial.plate.mesh, ZONES.S, side);
	zoneRow('Cockpit_CatheterButton', catheter.button.mesh, ZONES.S, side);
	zoneRow('Cockpit_TapTab', tapTab.mesh, ZONES.ST, side);
	zoneRow('Cockpit_PressureGauge', catheter.gauge.mesh, ZONES.S, -side);
	zoneRow('Cockpit_Monitor', monitor.group.getObjectByName('Cockpit_Monitor_Face'), ZONES.M, -side);
	zoneRow('UI_Caption(wall-work)', captionMesh, ZONES.P_UPPER, 1);
	const stage = {
		wallTargetBand: wallTargetBand(),
		cellBlock: world.blockCheck,
		formBands: NEARER_FORMS,
		samples: [4.2, 5, 6.1].map((d) => stageCheck(new THREE.Vector3(0, wallHeightAt(-d), -d))),
	};

	const ready = (async () => {
		try {
			await renderer.compileAsync(scene, camera);
		} catch {
			renderer.compile(scene, camera);
		}
		return true;
	})();

	// Tap tab against its neighbour (RU-11: >= 3 x 3, gap >= 1 degree) and
	// UI-43 (a required target within yaw 30 and elevation +10).
	const tabR = angularRect(tapTab.mesh);
	const btnR = angularRect(catheter.button.mesh);
	const tapTabGeometry = {
		sizeDeg: { yaw: round(tabR.yaw[1] - tabR.yaw[0], 100), elev: round(tabR.elev[1] - tabR.elev[0], 100) },
		gapToHoldControlDeg: round(tabR.elev[0] - btnR.elev[1], 100),
		maxYaw: round(Math.max(Math.abs(tabR.yaw[0]), Math.abs(tabR.yaw[1])), 100),
		maxElev: round(tabR.elev[1], 100),
		monitorOtherSide: Math.sign(angleOf(monitor.group.getWorldPosition(new THREE.Vector3())).yaw) !== Math.sign(angleOf(tapTab.mesh.getWorldPosition(new THREE.Vector3())).yaw),
	};
	tapTabGeometry.pass =
		tapTabGeometry.sizeDeg.yaw >= 3 && tapTabGeometry.sizeDeg.elev >= 3 && tapTabGeometry.gapToHoldControlDeg >= 1 && tapTabGeometry.maxYaw <= 30 && tapTabGeometry.maxElev <= 10 && tapTabGeometry.monitorOtherSide;
	const slopeStage = slopeStageReport();
	const report = { name: 'controls3', options: opts, zones: { pass: zones.every((z) => z.inside), list: zones }, stage, tapTabGeometry, slopeStage };
	Object.defineProperties(report, {
		sinceStartMs: { enumerable: true, get: () => Math.round(performance.now() - started) },
		state: { enumerable: true, get: () => getSessionState() },
		calmPanel: { enumerable: true, get: () => ({ spec: getCalmPanelSpec(), buttons: calmPanel.panel.buttons.map((b) => b.id) }) },
		transitions: { enumerable: true, get: () => getTransitionLog().slice(-40) },
		layoutLog: { enumerable: true, get: () => getTaskLayoutLog() },
		dials: {
			enumerable: true,
			get: () => ({
				age: { index: ageDial.index, limit: ageDial.limit, locked: ageDial.locked, timeLapse: ageDial.timeLapse, log: ageDial.log.slice(-16) },
				replay: { index: replayDial.index, locked: replayDial.locked },
				clock: { index: clockDial.index, locked: clockDial.locked },
				events: runEvents.slice(-40),
			}),
		},
		runClocks: { enumerable: true, get: () => getRunClockReport() },
		monitor: { enumerable: true, get: () => monitor.status() },
		catheter: { enumerable: true, get: () => ({ ...catheter.status(), events: catheterEvents.slice(-60), log: catheter.log.slice(-20).map((e) => e.type || e.event) }) },
		screenTargets: { enumerable: true, get: () => screenTargets.report() },
		tapTab: { enumerable: true, get: () => ({ ...tapTab.status(), events: tapEvents.slice(), log: getTapModeLog() }) },
		input: { enumerable: true, get: () => ({ ...interactions.getStats(), tracked: interactions.trackedControllerCount() }) },
		haptics: { enumerable: true, get: () => ({ requested: getHapticCounts(), received: input.pulses }) },
		demo: {
			enumerable: true,
			get: () => ({ status, pass: results.length > 0 && results.every((r) => r.pass), failed: results.filter((r) => !r.pass), results }),
		},
	});
	return { ready, report: () => report };
}
