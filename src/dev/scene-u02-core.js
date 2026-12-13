/**
 * @file `?dev=u02-core`: the Update 02 controls of src/core on their own
 * (owner: xr-interaction-engineer; dev-only, inert without the URL
 * parameter; contract in src/dev/scene-blank.js; task T-008 Wave B).
 *
 * In the stand-in body room of src/core/u02-room.js (right names, sizes
 * and places; the art's body, cove, pod and ride wall replace them):
 *   - the room layout: `Body_Root` at D 2.0 on the 0.06 m `Room_Plinth`,
 *     the far-wall `Room_Logo`, the pod badge `Cockpit_Badge` on
 *     `Cockpit_Root`, the level targets (`Body_Heart`, `Model_Heart_LAD`);
 *   - the LEVEL controller L0 -> L1 -> L2 -> L3 -> L4 and back (one press,
 *     one world fade; directions measured; magnification exposed);
 *   - the RIDE controller in the stand-in `Ride_Root` (a matte floor wall
 *     at d below the eye): press, countdown, motion, arrival, calm
 *     mid-ride, skip, rideAsFade, the `ride=fade` preset;
 *   - the ECG trace on `Cockpit_Monitor` (sweep, states, calm, uploads).
 *
 * Options (URL, any key passes through tools/shot.sh with dev=):
 *   only=demo   scripted run with both hands (XR) or the mouse (desktop);
 *               about 120 s: frames=9000 --timeout 300000
 *   only=l1 | l2 | l3 | ride | calm   end states for captures (else L0)
 *   look=ecg    desktop camera on the monitor (close-up)
 *   motion=0    the ride as the lesson ships it before DC-UI-30 (fades)
 *   side=left   writing hand left
 *
 * Report (`devScene`): demo results, the layout rows (heart, proxies,
 * logo, badge), the level log, the ride status and measured flow, the ECG
 * status, haptic counts.
 */
import * as THREE from 'three';

import { BADGE, CUTAWAY_SPOT, ECG, LOGO, ZOOM, dirOf, rideMagnification, u02Point } from '../core/u02-layout.js';
import { EYE_Y, ZONES, angularRect, placeOnShell, rectInZone, spanMetres, zoneCentre } from '../core/layout.js';
import { LEVEL_ENVIRONMENT, applyEnvironment, getEnvironment } from '../render/environment.js';
import { RIDE_LIMITS, applyRidePreset, computeRideProfile, createRideController, getRideLedger, getRideSettings, resetRideSettings, setRideAsCell } from '../core/ride.js';
import { WORLD_MIX_UNIFORMS, addWorldMixSink, getFadeLog, startWorldFade } from '../core/fade.js';
import { createBarLabelDrawer, createCaption, createLabelStrip } from '../ui/layouts.js';
import { createMonitorEcg, simEcgTemplate } from '../core/ecg-trace.js';
import { createSceneFog, setCalmMix, setWorldMix } from '../render/fog.js';
import { createRide as createSimRide, rideProfileInputs } from '../sim/ride.js';
import { getSessionState, leaveCalm } from '../core/session-state.js';
import { startCore, updateCore } from '../core/core.js';
import { STRINGS } from '../lesson/strings.js';
import { barLabelQuad } from '../core/control-bar.js';
import { createControlBar } from '../core/control-bar.js';
import { createCountdownMark } from '../core/countdown-mark.js';
import { createLevelController } from '../core/levels.js';
import { createMonitor } from '../core/monitor.js';
import { createTargetPlate } from '../core/target-plate.js';
import { createU02Room } from '../core/u02-room.js';
import { getHapticCounts } from '../core/haptics.js';
import { getPlacement } from '../core/placement.js';
import { hitPlane } from '../core/room-marks.js';
import { setViewCovered } from '../render/cover.js';

const DEG = Math.PI / 180;
const round = (n, k = 1000) => Math.round(n * k) / k;

function parseOptions(query) {
	const only = String(query.only || '')
		.split(',')
		.map((s) => s.trim());
	return {
		demo: only.includes('demo'),
		end: ['l1', 'l2', 'l3', 'ride', 'calm'].find((k) => only.includes(k)) || 'l0',
		look: query.look || 'seat',
		motion: query.motion !== '0',
		side: query.side === 'left' ? -1 : 1,
	};
}

// ── Demo driver (pattern of src/dev/scene-u01-core.js) ──────────────────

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
		await seconds(0.03);
	}
	return true;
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
				Object.defineProperty(gp, 'hapticActuators', { value: [{ pulse: () => (pulses[hand]++, Promise.resolve(true)) }], configurable: true });
			} catch {
				/* not stubbable */
			}
		}
	}
	async function aim(hand, point) {
		const device = window.xrdevice.controllers[hand];
		const from = new THREE.Vector3(hand === 'left' ? -0.16 : 0.16, EYE_Y - 0.25, -0.32);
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
		const init = { bubbles: true, clientX: rect.left + ((ndc.x + 1) / 2) * rect.width, clientY: rect.top + ((1 - ndc.y) / 2) * rect.height, button: 0, pointerType: 'mouse' };
		el.dispatchEvent(type.indexOf('pointer') === 0 ? new PointerEvent(type, init) : new MouseEvent(type, init));
	}
	async function press(hand, point) {
		if (xr()) {
			await aim(hand, point);
			const device = window.xrdevice.controllers[hand];
			device.updateButtonValue('trigger', 1);
			await frames(3);
			device.updateButtonValue('trigger', 0);
			await frames(3);
			return;
		}
		fire('pointermove', point);
		await seconds(0.05);
		fire('pointerdown', point);
		await seconds(0.05);
		fire('pointerup', point);
		fire('click', point);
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
	async function rest() {
		if (!xr()) {
			fire('pointermove', new THREE.Vector3(0, -5, -1));
			return;
		}
		for (const hand of ['left', 'right']) {
			const device = window.xrdevice.controllers[hand];
			device.position.set(hand === 'left' ? -0.16 : 0.16, EYE_Y - 0.25, -0.32);
			device.quaternion.set(-0.7071, 0, 0, 0.7071);
		}
		await frames(3);
	}
	return { pulses, stubActuators, press, calmPress, rest, xr };
}

/** Stand-in wall under the sim's Ride_Root: a matte floor wall at the sim's
 *  lane (`wallY`, d below the eye), streaks ALONG the axis only (UI-147). */
function createRideStandIn(root, wallY) {
	const W = 80;
	const L = 120;
	const geo = new THREE.PlaneGeometry(W, L, 40, 1);
	geo.rotateX(-Math.PI / 2);
	geo.translate(0, wallY, -L / 2 + 30);
	const colors = new Float32Array(geo.attributes.position.count * 3);
	for (let i = 0; i < geo.attributes.position.count; i++) {
		const x = geo.attributes.position.getX(i);
		const k = 0.9 + 0.1 * Math.sin(x * 0.9); // Michelson <= 0.1, along the axis
		colors.set([0.72 * k, 0.36 * k, 0.33 * k], i * 3);
	}
	geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
	const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
	mat.name = 'Ride_WallStandInMaterial';
	const wall = new THREE.Mesh(geo, mat);
	wall.name = 'Ride_Wall_StandIn';
	wall.userData.placeholder = true;
	root.add(wall);
	// Flow sample points on the wall (Ride_Root local): x -30..30, z -80..30.
	const pts = [];
	for (let x = -30; x <= 30; x += 2) for (let z = -88; z <= 30; z += 2) pts.push(x, wallY, z);
	root.visible = false;
	return { root, wallY, samples: new Float32Array(pts) };
}

export function startDevScene(globals, frameHooks, options) {
	const { scene, camera, renderer, player, controllers } = globals;
	const opts = parseOptions((options.params && options.params.query) || {});
	const started = performance.now();
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;
	resetRideSettings();

	const cockpit = scene.getObjectByName('Cockpit_Root');
	const core = startCore({ renderer, scene, camera, player, cockpit });
	const interactions = core.interactions;
	const side = opts.side;

	if (!scene.fog) scene.fog = createSceneFog();
	applyEnvironment(scene, LEVEL_ENVIRONMENT.L0);
	addWorldMixSink((wf, wc, cg, cc) => {
		setWorldMix(wf, wc);
		setCalmMix(cg, cc);
		setViewCovered(wf >= 1 || cg >= 1);
	});
	const light = new THREE.HemisphereLight(0xffffff, 0xb8b0a8, 2.2);
	light.name = 'Dev_U02_Light';
	scene.add(light);

	// ── Rest frame UI ───────────────────────────────────────────────────
	const caption = createCaption({ scene, name: 'UI_Caption' });
	caption.setContent({ lines: [STRINGS['V.menu.1'] || 'Капсулаар аялах'] });
	interactions.registerPanel(caption);
	const strip = createLabelStrip({ scene });
	strip.setContent({ values: ['1×', '', '', ''], note: '' });
	const drawer = createBarLabelDrawer({ menu: STRINGS['BAR.btn.1'], calm: STRINGS['BAR.btn.2'], skip: STRINGS['BAR.btn.3'] }, barLabelQuad());
	const barEvents = [];
	let ride = null;
	const bar = createControlBar({
		interactions,
		drawLabels: (ctx, layout) => drawer(ctx, layout),
		onSkip: () => {
			barEvents.push('skip');
			if (levels.level === 'L4' && ride) ride.skip();
		},
		onMenu: () => barEvents.push('menu'),
	});
	scene.add(bar.group);

	// ECG on the read-out side; a dev beat clock so the rate can change (70 -> 100).
	const beat = { live: true, beatIndex: 0, sinceBeat: 0, period: 60 / 70, nextPeriod: 60 / 70 };
	const monitor = createMonitor({
		side: -side,
		readout: 'ecg',
		createEcg: createMonitorEcg,
		ecgSource: (out) => {
			out.live = beat.live;
			out.beatIndex = beat.beatIndex;
			out.sinceBeat = beat.sinceBeat;
			out.period = beat.period;
			return out;
		},
	});
	cockpit.add(monitor.group);

	// ── Room, cutaway stand-in, ride stand-in ─────────────────────────────
	const roomEvents = [];
	let levels = null;
	const room = createU02Room({
		interactions,
		cockpit,
		isReady: () => levels && levels.ready,
		onEvent: (e) => {
			if (e.type === 'target-hover') return;
			roomEvents.push(`${e.type}:${e.id || ''}:${e.level || ''}`);
			if (e.type === 'select' && levels) levels.inward(e.source);
		},
	});
	scene.add(room.root);

	const cut = new THREE.Group();
	cut.name = 'Model_Cutaway_StandIn';
	const cutMat = new THREE.MeshLambertMaterial({ color: 0xc98a7c });
	cutMat.name = 'Model_CutawayStandInMaterial';
	const cutBox = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.27, 0.2), cutMat);
	cutBox.position.copy(u02Point(CUTAWAY_SPOT.yaw, CUTAWAY_SPOT.elev, CUTAWAY_SPOT.D)).add(new THREE.Vector3(0, 0, -0.1));
	cut.add(cutBox);
	const cutHit = hitPlane(spanMetres(4, 1.55), spanMetres(4, 1.55), 'Model_Cutaway_Into_Hit');
	cutHit.position.copy(u02Point(CUTAWAY_SPOT.yaw, CUTAWAY_SPOT.elev, CUTAWAY_SPOT.D - 0.02));
	cut.add(cutHit);
	cut.visible = false;
	scene.add(cut);
	const cutTarget = { id: 'Model_Cutaway_Into', mesh: cutHit, kind: 'press', throughPanels: true, enabled: () => cut.visible && levels.ready, onPress: (s) => levels.inward(s) };
	interactions.registerTarget(cutTarget);

	// The sim's ride (D-042): its Ride_Root, neighbours and constants; this controller writes the root.
	const simRide = createSimRide({ seed: 1 });
	const profileFor = (n) => computeRideProfile(rideProfileInputs(n));
	const profile = profileFor(1);
	const rideWorld = createRideStandIn(simRide.root, simRide.wallY);
	scene.add(rideWorld.root);
	const headWorld = new THREE.Vector3();
	const rideEvents = [];
	ride = createRideController({
		root: rideWorld.root,
		profileFor,
		simRide,
		getHead: () => (renderer.xr.isPresenting ? renderer.xr.getCamera() : camera).getWorldPosition(headWorld),
		allowUnapprovedMotion: opts.motion,
		spacingS: opts.demo ? 0 : RIDE_LIMITS.gapS,
		onEvent: (e) => rideEvents.push(e.type + (e.form ? `:${e.form}` : '') + (e.during ? `:${e.during}` : '')),
		name: 'ride-1',
	});

	// Ride start target in the control slot (zone S, the writing-hand side) and the countdown above it.
	const sc = zoneCentre(ZONES.S, side);
	const sw = spanMetres(7.5, 1.25);
	const sh = spanMetres(4, 1.25);
	const startPlate = createTargetPlate({ name: 'UI_RideStart', width: sw, height: sh, targets: [{ id: 'UI_RideStart', x: 0, y: 0, w: sw, h: sh }] });
	placeOnShell(startPlate.mesh, sc.yaw, sc.elev - 2, 1.25);
	startPlate.mesh.userData.uiShell = true;
	startPlate.mesh.visible = false;
	cockpit.add(startPlate.mesh);
	const startTarget = {
		id: 'UI_RideStart',
		mesh: startPlate.mesh,
		rect: { x: 0, y: 0, w: sw, h: sh },
		kind: 'press',
		enabled: () => startPlate.mesh.visible && ride.canStart,
		view: { setHover: (on) => startPlate.setHover('UI_RideStart', on), setPressed: (on) => startPlate.setPressed('UI_RideStart', on), setProgress: () => {} },
		onPress: (s) => ride.start(s),
	};
	interactions.registerTarget(startTarget);
	const countdown = createCountdownMark();
	placeOnShell(countdown.group, sc.yaw, sc.elev + 2.2, 1.25);
	cockpit.add(countdown.group);

	// ── Levels ───────────────────────────────────────────────────────────
	const levelEvents = [];
	let rideCount = 0;
	const bodyLevel = (id, offer) => ({
		enter: () => {
			room.setLevel(id);
			room.offer(offer);
			monitor.setEcgVisible(true);
		},
		exit: () => {},
		anchors: () => room.anchors(id),
		mag: { L0: 1, L1: 2.5, L2: 5 }[id],
	});
	levels = createLevelController({
		scene,
		levels: {
			L0: bodyLevel('L0', ['Body_Heart']),
			L1: bodyLevel('L1', ['Model_Heart_LAD']),
			L2: bodyLevel('L2', ['Model_Heart_LAD']),
			L3: {
				enter: () => {
					room.setLevel('L3');
					cut.visible = true;
					monitor.setEcgVisible(false);
				},
				exit: () => {
					cut.visible = false;
				},
				anchors: () => ({ spot: u02Point(CUTAWAY_SPOT.yaw, CUTAWAY_SPOT.elev, CUTAWAY_SPOT.D) }),
				mag: 40,
			},
			L4: {
				enter: () => {
					room.setLevel('L4');
					rideWorld.root.visible = true;
					startPlate.mesh.visible = true;
					monitor.setEcgVisible(false);
					if (simRide.setVisible) simRide.setVisible(true);
					rideCount = Math.min(3, rideCount + 1);
					ride.enter(rideCount);
				},
				exit: () => {
					ride.leave();
					rideWorld.root.visible = false;
					startPlate.mesh.visible = false;
				},
				mag: () => rideMagnification(),
			},
		},
		onEvent: (e) => {
			levelEvents.push(e);
			if (levelEvents.length > 60) levelEvents.shift();
		},
	});
	levels.setInitial('L0');

	if (globals.controls && !renderer.xr.isPresenting) {
		camera.position.set(0, EYE_Y, 0);
		if (opts.look === 'ecg') {
			const m = monitor.group.getWorldPosition(new THREE.Vector3());
			camera.fov = 30;
			camera.updateProjectionMatrix();
			globals.controls.target.copy(m);
			camera.position.set(0, EYE_Y, 0).lerp(m, 0.55);
		} else globals.controls.target.set(0, EYE_Y + 0.05, -1.5);
		globals.controls.update();
	}

	// ── Per-frame: beat clock, flow measurement, rest frame ───────────────
	const flow = { frames: 0, maxAny: 0, maxEdge: 0, maxCentral: 0, vd: 0, d: profile.d, cruiseFrames: 0 };
	const pw = new THREE.Vector3();
	function measureFlow() {
		const v = ride.speed;
		if (!(v > 0) || !rideWorld.root.visible) return;
		flow.frames++;
		const oz = rideWorld.root.position.z;
		const s = rideWorld.samples;
		const cruise = Math.abs(v - profile.v) < 1e-6;
		if (cruise) flow.cruiseFrames++;
		for (let i = 0; i < s.length; i += 3) {
			pw.set(s[i], s[i + 1], s[i + 2] + oz);
			const rx = pw.x;
			const ry = pw.y - EYE_Y;
			const rz = pw.z;
			const yaw = Math.atan2(rx, -rz) / DEG;
			const elev = Math.atan2(ry, Math.hypot(rx, rz)) / DEG;
			if (Math.abs(yaw) > 44 || elev < -27.8 || elev > 25) continue;
			const r2 = rx * rx + ry * ry + rz * rz;
			// |r x v| / |r|^2 with v = (0, 0, speed)
			const w = (Math.hypot(ry * v, rx * v) / r2) / DEG;
			if (w > flow.maxAny) flow.maxAny = w;
			if (Math.abs(yaw) >= 40) flow.maxEdge = Math.max(flow.maxEdge, w);
			const ang = Math.acos(-rz / Math.sqrt(r2)) / DEG;
			if (ang <= 15) flow.maxCentral = Math.max(flow.maxCentral, w);
		}
		flow.vd = Math.max(flow.vd, v / (EYE_Y - rideWorld.wallY));
	}
	scene.updateMatrixWorld(true);
	const rigBase = { player: player.matrixWorld.clone(), cockpit: cockpit.matrixWorld.clone(), rideQ: rideWorld.root.quaternion.clone(), rideS: rideWorld.root.scale.clone() };
	const rig = { moved: [], frames: 0, xyDrift: 0 };
	/** Re-armed after placement (UI-02 places `Player` once at session start, under the full fade). */
	function armRig() {
		scene.updateMatrixWorld(true);
		rigBase.player.copy(player.matrixWorld);
		rigBase.cockpit.copy(cockpit.matrixWorld);
		rig.moved.length = 0;
		rig.frames = 0;
	}
	function sampleRig() {
		rig.frames++;
		if (!player.matrixWorld.equals(rigBase.player) && !rig.moved.includes('Player')) rig.moved.push('Player');
		if (!cockpit.matrixWorld.equals(rigBase.cockpit) && !rig.moved.includes('Cockpit_Root')) rig.moved.push('Cockpit_Root');
		if (!rideWorld.root.quaternion.equals(rigBase.rideQ) || !rideWorld.root.scale.equals(rigBase.rideS)) if (!rig.moved.includes('Ride_Root rot/scale')) rig.moved.push('Ride_Root rot/scale');
		rig.xyDrift = Math.max(rig.xyDrift, Math.abs(rideWorld.root.position.x), Math.abs(rideWorld.root.position.y));
	}
	let renderFrames = 0;
	core.addUpdater((delta, now) => {
		renderFrames++;
		if (beat.live && getSessionState().monitorLive) {
			beat.sinceBeat += Math.min(delta, 1 / 30);
			if (beat.sinceBeat >= beat.period) {
				beat.sinceBeat -= beat.period;
				beat.beatIndex++;
				beat.period = beat.nextPeriod;
			}
		}
		ride.update(delta);
		room.update(delta);
		countdown.set(ride.cueProgress, levels.level === 'L4' && ride.state !== 'idle' && ride.form === 'motion');
		startPlate.setState('UI_RideStart', ride.canStart ? 'idle' : 'dimmed');
		bar.update(now);
		monitor.update(delta);
		measureFlow();
		sampleRig();
		for (let i = waiters.length; i > 0; i--) waiters.shift()();
	});
	frameHooks.push((delta) => updateCore(delta));

	// ── Layout rows ──────────────────────────────────────────────────────
	function layoutRows() {
		scene.updateMatrixWorld(true);
		const a = { yaw: 0, elev: 0 };
		const rows = room.solved.rows;
		const targets = room.targets().map((t) => {
			const r = angularRect(t.mesh);
			const inBand = r.yaw[0] >= ZOOM.targetBand.yaw[0] - 0.05 && r.yaw[1] <= ZOOM.targetBand.yaw[1] + 0.05 && r.elev[0] >= ZOOM.targetBand.elev[0] - 0.05 && r.elev[1] <= ZOOM.targetBand.elev[1] + 0.05;
			const D = Math.hypot(t.mesh.getWorldPosition(pw).x, pw.z);
			return { id: t.id, level: t.level, yaw: r.yaw.map((v) => round(v, 100)), elev: r.elev.map((v) => round(v, 100)), D: round(D, 100), inBand, bigEnough: r.yaw[1] - r.yaw[0] >= 2.95 && r.elev[1] - r.elev[0] >= 2.95, distOk: D >= 0.99 && D <= 2.01 };
		});
		const lp = room.logo.getWorldPosition(new THREE.Vector3());
		dirOf(lp, EYE_Y, a);
		const lr = angularRect(room.logo.getObjectByName('Room_Logo_Picture'));
		// angular width = yaw span x cos(elevation) (yaw is an azimuth)
		const logo = { yaw: round(a.yaw, 100), elev: round(a.elev, 100), sizeDeg: [round((lr.yaw[1] - lr.yaw[0]) * Math.cos(a.elev * DEG), 100), round(lr.elev[1] - lr.elev[0], 100)], D: round(Math.hypot(lp.x, lp.z), 100), fog: room.logo.getObjectByName('Room_Logo_Picture').material.fog };
		const bp = room.badge.getWorldPosition(new THREE.Vector3());
		dirOf(bp, EYE_Y, a);
		const br = angularRect(room.badge);
		const chain = [];
		for (let o = room.badge; o; o = o.parent) chain.push(o.name || o.type);
		const badge = { yaw: round(a.yaw, 100), elev: round(a.elev, 100), sizeDeg: [round((br.yaw[1] - br.yaw[0]) * Math.cos(a.elev * DEG), 100), round(br.elev[1] - br.elev[0], 100)], chain, onCamera: chain.includes(camera.name) || chain.some((n) => n === 'PerspectiveCamera'), fog: room.badge.material.fog, registered: interactions.targets ? interactions.targets.some((t) => t.mesh === room.badge) : false };
		const mon = angularRect(monitor.group.getObjectByName('Cockpit_Monitor_Face'));
		return { rows, targets, logo, badge, monitorRect: { yaw: mon.yaw.map((v) => round(v, 100)), elev: mon.elev.map((v) => round(v, 100)), inZoneM: rectInZone(mon, ZONES.M, -side) } };
	}

	// ── Demo ─────────────────────────────────────────────────────────────
	const results = [];
	let status = opts.demo ? 'waiting' : 'off';
	const check = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail: String(detail) });
	const input = makeInput({ renderer, camera, player, controllers });
	const centre = (obj) => obj.getWorldPosition(new THREE.Vector3());
	const H = { a: 'right', b: 'left' };
	const targetPoint = (id, level) => centre(scene.getObjectByName(`${id}_${level}_Proxy`));
	const startPoint = () => centre(startPlate.mesh);
	const lastLevel = () => levelEvents.filter((e) => e.type === 'level').slice(-1)[0];
	const fadeSwaps = () => getFadeLog().filter((e) => e.event === 'swap').length;

	async function runLayout() {
		const L = layoutRows();
		const r0 = L.rows.L0;
		check('body: heart centre +3..+5 from E (UI-151; J.17 ruling 2: plinth 0.06 m)', r0.heartElev >= 3 && r0.heartElev <= 5 && r0.inBand, JSON.stringify(r0));
		check('body: lowest heart point >= 1 degree above the caption top from E (-3.5) and slouched (+1.1)', r0.heartBox[0] >= -2.5 && r0.heartBoxSlouched[0] >= 2.1, JSON.stringify([r0.heartBox, r0.heartBoxSlouched]));
		const t0 = L.targets.filter((t) => t.level === 'L0' || t.level === 'L1' || t.level === 'L2');
		check('targets: every level target in the route-V band (yaw +-21, elevation -2.5..+12), >= 3 x 3 degrees, 1.0-2.0 m', t0.every((t) => t.inBand && t.bigEnough && t.distOk), JSON.stringify(t0));
		check('logo: far wall yaw +36, elevation +15, 10 degrees, D >= 4.0, fogged (takes the fade)', Math.abs(L.logo.yaw - LOGO.yaw) < 0.2 && Math.abs(L.logo.elev - LOGO.elev) < 0.2 && Math.abs(L.logo.sizeDeg[0] - 10) < 0.3 && L.logo.D >= 4 && L.logo.fog, JSON.stringify(L.logo));
		check('badge: Cockpit_Badge on Cockpit_Root (not the camera), yaw +33, elevation -21.5, 3.5 degrees, fog off, not a target', L.badge.chain.includes('Cockpit_Root') && !L.badge.onCamera && Math.abs(L.badge.yaw - BADGE.yaw) < 0.2 && Math.abs(L.badge.elev - BADGE.elev) < 0.2 && Math.abs(L.badge.sizeDeg[0] - 3.5) < 0.2 && !L.badge.fog && !L.badge.registered, JSON.stringify(L.badge));
		check('monitor: in zone M on the read-out side', L.monitorRect.inZoneM, JSON.stringify(L.monitorRect));
	}

	async function runEcg() {
		await seconds(0.3);
		const s0 = monitor.status().ecg;
		check('ECG: shown at L0, no needle (route V readout)', s0 && s0.visible && !scene.getObjectByName('Cockpit_HeartGauge_Needle'), JSON.stringify(s0));
		check('ECG: never flat on show (both buffers drawn: old sweep and new sweep)', s0.drawn[0] + s0.drawn[1] > s0.samples * 0.7, JSON.stringify(s0.drawn));
		const u0 = monitor.ecg.uploads;
		const f0 = renderFrames;
		const h0 = monitor.status().ecg;
		await seconds(2.0);
		const h1 = monitor.status().ecg;
		const frames2 = renderFrames - f0;
		const ups = monitor.ecg.uploads - u0;
		check('ECG: buffer writes only at beats (<= 2 per beat), never per frame', ups <= 2 * Math.ceil(2.0 / beat.period + 1) && frames2 > ups * 3, `${ups} uploads in ${frames2} frames`);
		const dt = h1.t - h0.t;
		const degPerS = ((h1.head - h0.head + (h1.sweep - h0.sweep)) * ECG.widthDeg) / dt;
		check('ECG: constant sweep in seconds (7.2 degrees in 2.571 s = 2.80 deg/s)', Math.abs(degPerS - ECG.widthDeg / ECG.sweepS) < 0.05, round(degPerS, 100));
		beat.nextPeriod = 0.6;
		await seconds(2.5);
		const h2 = monitor.status().ecg;
		await seconds(1.0);
		const h3 = monitor.status().ecg;
		const deg2 = ((h3.head - h2.head + (h3.sweep - h2.sweep)) * ECG.widthDeg) / (h3.t - h2.t);
		check('ECG: fast (100 per minute) = shorter period, SAME sweep speed (bio A-2)', Math.abs(h3.periodS - 0.6) < 0.01 && Math.abs(deg2 - ECG.widthDeg / ECG.sweepS) < 0.05, `${h3.periodS} s, ${round(deg2, 100)} deg/s`);
		beat.nextPeriod = 60 / 70;
		monitor.setEcgState('raisedST', { immediate: true });
		check('ECG: raised ST in the blocked state (18 % of R at +0.1 s; normal 0)', monitor.status().ecg.state === 'raisedST' && Math.abs(simEcgTemplate(0.1, 0.18, 60 / 70) - 0.18) < 0.01 && Math.abs(simEcgTemplate(0.1, 0, 60 / 70)) < 0.01, `${simEcgTemplate(0.1, 0.18, 60 / 70)}`);
		monitor.setEcgState('normal', { immediate: true });
		await input.calmPress(H.a);
		await seconds(0.5);
		const c0 = monitor.status();
		await seconds(0.6);
		const c1 = monitor.status();
		check('ECG: calm = PAUSED, frozen and dimmed under the pause mark, still drawn (never flat)', c0.drawing === 'PAUSED' && c1.ecg.t === c0.ecg.t && c1.pauseMark && c1.ecg.drawn[0] + c1.ecg.drawn[1] > 0, JSON.stringify({ t0: c0.ecg.t, t1: c1.ecg.t, ramp: c1.ramp }));
		leaveCalm('dev');
		await seconds(1.6);
	}

	async function runLevels() {
		await input.rest();
		await until(() => levels.ready, 5);
		let swaps = fadeSwaps();
		await input.press(H.a, targetPoint('Body_Heart', 'L0'));
		await until(() => levels.level === 'L1' && lastLevel() && lastLevel().to === 'L1', 4);
		let e = lastLevel();
		check('levels: a press on the body heart -> L1 by ONE world fade (2.5x)', levels.level === 'L1' && fadeSwaps() - swaps === 1 && e.mag === 2.5, JSON.stringify(e));
		check('levels: the heart keeps its direction within 4 degrees (L0 -> L1)', e.dir && e.dir.ok && e.dir.deg <= ZOOM.maxDirDeg, JSON.stringify(e.dir));
		check('levels: render environment of L1 applied in the swap', getEnvironment() === LEVEL_ENVIRONMENT.L1, getEnvironment());
		const early = await levels.inward({ kind: 'dev' });
		check('levels: no level change in the 1.0 s lock-out after the fade-in (UI-11)', !early && levels.level === 'L1');
		await until(() => levels.ready, 3);
		swaps = fadeSwaps();
		await input.press(H.b, targetPoint('Model_Heart_LAD', 'L1'));
		await until(() => levels.level === 'L2' && lastLevel().to === 'L2', 4);
		e = lastLevel();
		check('levels: a press on the LAD place (other hand) -> L2 (5x), one fade, heart and spot within 4 degrees', levels.level === 'L2' && fadeSwaps() - swaps === 1 && e.mag === 5 && e.dir && e.dir.ok, JSON.stringify(e));
		await until(() => levels.ready, 3);
		await input.press(H.a, targetPoint('Model_Heart_LAD', 'L2'));
		await until(() => levels.level === 'L3' && lastLevel().to === 'L3', 4);
		e = lastLevel();
		check('levels: L2 -> L3 cutaway (40x); the ringed spot -> the cutaway within 10 degrees (J.17 ruling 4); ECG absent', levels.level === 'L3' && e.mag === 40 && e.dir && e.dir.ok && !monitor.status().ecg.visible, JSON.stringify(e));
		await until(() => levels.ready, 3);
		await input.press(H.b, centre(cutHit));
		await until(() => levels.level === 'L4' && lastLevel().to === 'L4', 4);
		e = lastLevel();
		check('levels: L3 -> L4 ride level (M = 2.4 m / 7.8 um, about 310,000x)', levels.level === 'L4' && Math.abs(e.mag - 307692) < 1, round(e.mag, 1));
	}

	async function rideOnce(hand, label) {
		await until(() => ride.state === 'ready' || ride.state === 'arming', 3);
		const refusedEarly = !ride.canStart;
		await until(() => ride.canStart, 4);
		const tReady = performance.now();
		await input.press(hand, startPoint());
		check(`${label}: start target live only after >= 1.0 s still; a press starts the cue`, refusedEarly && ride.state === 'cue', `${ride.state} ${round((performance.now() - tReady) / 1000)}`);
		return true;
	}

	async function runRide() {
		await input.rest();
		check('ride: motion form (dev allowUnapprovedMotion; the lesson ships fades until DC-UI-30)', ride.form === 'motion', ride.status().formWhy);
		check('ride: sim profile inside UI-142..UI-144 (d 3.5 m, K 2,200, v 0.589 m/s, 3 s ramps, 18 s)', profile.ok && Math.abs(profile.K - 2200) < 1 && profile.v <= 0.6 && profile.lengthS === 18, JSON.stringify({ v: profile.v, d: profile.d, vd: profile.vd, K: profile.K, M: profile.M, peakA: profile.peakA, violations: profile.violations }));
		const selectsBefore = roomEvents.filter((x) => x.startsWith('select')).length;
		await rideOnce(H.a, 'ride 1');
		await until(() => countdown.filled >= 1, 1);
		check('ride 1: drawn countdown marks fill during the cue (no digits)', countdown.filled >= 1 && countdown.group.visible);
		await until(() => ride.state === 'motion', 3);
		const st = ride.status();
		check('ride 1: motion begins 1.0-1.5 s after the press', st.pressToMotionS >= 1.0 && st.pressToMotionS <= 1.5, st.pressToMotionS);
		await seconds(4);
		const refused = await startWorldFade({ onSwap: () => {} });
		check('ride 1: no world fade while Ride_Root moves (UI-145)', refused === false && getFadeLog().some((x) => x.event === 'refused'));
		check('ride 1: no world target offered while moving (UI-150)', room.targets().every((t) => !t.shown) && !cut.visible);
		await until(() => ride.state === 'arrived', 25);
		const s1 = ride.status();
		check('ride 1: one rise, cruise, one fall; length 18 s; peak v = cruise v; peak a <= 0.5 m/s^2', Math.abs(s1.lengthS - 18) < 0.4 && Math.abs(s1.peakV - profile.v) < 0.001 && s1.peakA <= RIDE_LIMITS.aMax, JSON.stringify({ lengthS: s1.lengthS, peakV: s1.peakV, peakA: s1.peakA }));
		check('ride 1: arrival completes nothing (still L4, no select event), arrival pose reached', levels.level === 'L4' && Math.abs(ride.position - s1.arrival) < 2e-3 && roomEvents.filter((x) => x.startsWith('select')).length === selectsBefore && ride.state === 'arrived', JSON.stringify(roomEvents.slice(-4)));
		check('ride 1: Player and Cockpit_Root never moved; Ride_Root no rotation / scale / cross-axis drift', rig.moved.length === 0 && rig.xyDrift === 0, JSON.stringify(rig));
		check('ride 1: measured flow (window): v/d <= 0.25; window edge <= 6.9 deg/s; central 30 deg <= 1.0; anywhere <= 14.3', flow.vd <= 0.25 && flow.maxEdge <= 6.9 && flow.maxCentral <= 1.0 && flow.maxAny <= 14.3, JSON.stringify(flowReport()));

		// Ride 2: calm mid-cruise, reset under the glass, restart, skip.
		await levels.goTo('L3', null, { cause: 'lesson' });
		await until(() => levels.ready, 3);
		await levels.goTo('L4', null, { cause: 'lesson' });
		await rideOnce(H.b, 'ride 2');
		await until(() => ride.state === 'motion', 3);
		await seconds(5);
		const v0 = ride.speed;
		const t0 = performance.now();
		await input.calmPress(H.b);
		const samples = [];
		while (performance.now() - t0 < 1300) {
			samples.push([(performance.now() - t0) / 1000, ride.speed, WORLD_MIX_UNIFORMS.uCalmGlass.value]);
			await frames(1);
		}
		const at = (s) => samples.find((x) => x[0] >= s) || samples[samples.length - 1];
		const glassFull = samples.find((x) => x[2] >= 1);
		const zero = samples.find((x) => x[1] === 0);
		check('ride 2 calm: glass opaque by about 0.3 s', glassFull && glassFull[0] <= 0.45, glassFull && round(glassFull[0]));
		check('ride 2 calm: speed falls (<= 22 % by 0.3 s) and reaches 0 within 1.0 s of the press', at(0.3)[1] >= 0.75 * v0 && zero && zero[0] <= 1.1, JSON.stringify({ v0, at03: at(0.3)[1], zeroAt: zero && round(zero[0]) }));
		await until(() => ride.state === 'held', 2);
		check('ride 2 calm: reset to the START under the complete glass; rideAsFade set', ride.position === 0 && getRideSettings().rideAsFade, JSON.stringify(ride.status().events.slice(-4)));
		leaveCalm('dev');
		await seconds(2.0);
		check('ride 2 calm: "continue" shows the still start; nothing moves without a new press', ride.position === 0 && ride.speed === 0 && ride.state === 'ready', ride.state);
		await input.press(H.a, startPoint());
		await until(() => ride.state === 'motion', 3);
		check('ride 2: the interrupted ride starts again only by a new press (motion)', ride.state === 'motion' && ride.form === 'motion');
		await seconds(3);
		// "Skip step" is two presses 0.5-5 s apart (UI-56): arm, then confirm.
		await input.press(H.b, centre(scene.getObjectByName('UI_ControlBar_Skip')));
		await seconds(0.7);
		check('ride 2: the first skip press only arms (still moving)', ride.state === 'motion', ride.state);
		await input.press(H.b, centre(scene.getObjectByName('UI_ControlBar_Skip')));
		const skipT = performance.now();
		await until(() => ride.state === 'fading', 5);
		const skipStop = (performance.now() - skipT) / 1000;
		await until(() => ride.state === 'arrived', 4);
		check('ride 2: "Skip step" in motion = eased stop over the 3 s ramp (UI-143; peak a <= 0.5), then ONE world fade to the arrival', skipStop >= ride.profile.rampS - 0.15 && ride.status().peakA <= RIDE_LIMITS.aMax && Math.abs(ride.position - ride.status().arrival) < 2e-3, `${round(skipStop)} s`);

		// Ride 3: a later ride after a calm view in a ride -> fade.
		await levels.goTo('L3', null, { cause: 'lesson' });
		await until(() => levels.ready, 3);
		await levels.goTo('L4', null, { cause: 'lesson' });
		await until(() => ride.canStart, 4);
		const sw0 = fadeSwaps();
		await input.press(H.a, startPoint());
		await until(() => ride.state === 'arrived', 4);
		check('ride 3: rideAsFade -> ONE world fade start -> arrival, no motion', ride.form === 'fade' && fadeSwaps() - sw0 === 1 && Math.abs(ride.position - ride.status().arrival) < 2e-3, ride.status().formWhy);
		// Presets and the menu switch.
		setRideAsCell(true);
		applyRidePreset('fade');
		await levels.goTo('L3', null, { cause: 'lesson' });
		await until(() => levels.ready, 3);
		await levels.goTo('L4', null, { cause: 'lesson' });
		check('ride: preset ride=fade -> fade form; menu switch off', ride.form === 'fade' && !getRideSettings().asCell, ride.status().formWhy);
		resetRideSettings();
		check('ride ledger: motion seconds counted (UI-144 caps)', getRideLedger().motionS > 18, JSON.stringify(getRideLedger()));
	}

	async function runBack() {
		await until(() => levels.ready, 3);
		for (const to of ['L3', 'L2', 'L1', 'L0']) {
			await levels.outward({ kind: 'dev' });
			await until(() => levels.ready, 4);
			const e = lastLevel();
			check(`levels back: -> ${to} by one fade${e.dir ? ` (${e.dir.kind} ${e.dir.deg} deg)` : ''}`, levels.level === to && e.to === to && (!e.dir || e.dir.ok), JSON.stringify(e));
		}
		check('levels back: ECG shown again at L0', monitor.status().ecg.visible);
	}

	function flowReport() {
		return { vdMeasured: round(flow.vd, 1000), maxEdgeDegS: round(flow.maxEdge, 100), maxCentralDegS: round(flow.maxCentral, 100), maxAnyDegS: round(flow.maxAny, 100), frames: flow.frames, cruiseFrames: flow.cruiseFrames, wallBelowEyeM: round(EYE_Y - rideWorld.wallY, 100) };
	}

	async function run() {
		status = 'running';
		if (input.xr()) {
			input.stubActuators();
			await until(() => getPlacement().placed && getPlacement().phase === 'idle', 8);
		} else H.a = H.b = 'mouse';
		await seconds(0.5);
		armRig();
		await runLayout();
		await runEcg();
		await runLevels();
		await runRide();
		await runBack();
		if (input.xr()) check('haptics: press ticks reached both hands (stubbed actuators)', input.pulses.left > 0 && input.pulses.right > 0, JSON.stringify(input.pulses));
		status = 'done';
	}

	async function staticState() {
		const go = async (id) => {
			await until(() => levels.ready, 4);
			await levels.goTo(id, null, { cause: 'lesson' });
		};
		if (opts.end === 'l0') room.offer(['Body_Heart']);
		if (opts.end === 'l1' || opts.end === 'l2' || opts.end === 'l3' || opts.end === 'ride') await go('L1');
		if (opts.end === 'l2' || opts.end === 'l3' || opts.end === 'ride') await go('L2');
		if (opts.end === 'l3' || opts.end === 'ride') await go('L3');
		if (opts.end === 'ride') await go('L4');
		if (opts.end === 'calm') {
			await seconds(0.5);
			await input.calmPress('right');
		}
	}

	if (opts.demo) {
		const startWhenReady = () => {
			const ready = renderer.xr.isPresenting ? controllers.left && controllers.right : !new URLSearchParams(location.search).has('xr');
			if (ready && status === 'waiting') run().catch((e) => check('demo crashed', false, e && e.stack));
			else if (status === 'waiting') setTimeout(startWhenReady, 200);
		};
		renderer.xr.addEventListener('sessionstart', () => setTimeout(startWhenReady, 300));
		if (!new URLSearchParams(location.search).has('xr')) setTimeout(startWhenReady, 500);
	} else {
		const go = () => staticState().catch((e) => console.error('[PAGE_ERROR] u02-core static state failed:', e));
		if (new URLSearchParams(location.search).has('xr')) renderer.xr.addEventListener('sessionstart', () => setTimeout(go, 1500));
		else setTimeout(go, 300);
	}

	const ready = (async () => {
		try {
			await renderer.compileAsync(scene, camera);
		} catch {
			renderer.compile(scene, camera);
		}
		return true;
	})();

	const report = { name: 'u02-core', options: opts, profile };
	Object.defineProperties(report, {
		sinceStartMs: { enumerable: true, get: () => Math.round(performance.now() - started) },
		state: { enumerable: true, get: () => getSessionState() },
		layout: { enumerable: true, get: () => layoutRows() },
		room: { enumerable: true, get: () => room.status() },
		levels: { enumerable: true, get: () => ({ ...levels.status(), env: getEnvironment(), events: levelEvents.slice(-12).map((e) => `${e.type}:${e.from || ''}>${e.to || e.level || ''}${e.dir ? `:${e.dir.kind}=${e.dir.deg}` : ''}${e.why ? `:${e.why}` : ''}`) }) },
		ride: { enumerable: true, get: () => ({ ...ride.status(), flow: flowReport(), rig, log: rideEvents.slice(-30) }) },
		ecg: { enumerable: true, get: () => monitor.status() },
		fades: { enumerable: true, get: () => getFadeLog().slice(-16) },
		haptics: { enumerable: true, get: () => ({ requested: getHapticCounts(), received: input.pulses }) },
		bar: { enumerable: true, get: () => barEvents.slice(-10) },
		demo: { enumerable: true, get: () => ({ status, pass: results.length > 0 && results.every((r) => r.pass), failed: results.filter((r) => !r.pass), results }) },
	});
	return { ready, report: () => report };
}
