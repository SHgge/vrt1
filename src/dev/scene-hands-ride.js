/**
 * @file `?dev=hands-ride`: beat H2, "the scout ride" (src/scenes/hands-ride.js)
 * on its own (owner: xr-interaction-engineer; T-013 step 2, D-063; dev-only,
 * inert without the URL parameter; contract in src/dev/scene-blank.js).
 *
 * Route V's L4 without the route: the panorama pod, the sim's ride (seed 1,
 * the world's) with the art's wall, the ride controller (motion allowed, as
 * the preview), the hands layer with the art's glove, the beat's tray in the
 * reach box. Two dev stand-ins for what the lesson owns: the «Явах» plate
 * (`Dev_RideGo`, a ray / mouse target; the caption's button on the route)
 * and the log card (`Dev_LogCard`: the four pictograms with a tick each; the
 * caption card on the route draws them with the words).
 *
 * Options:
 *   (none)              free play: the page for the headset. A finished ride
 *                       starts again 15 s after NEXT
 *   state=log | answer  desktop captures: the fade-form ride to the arrival
 *                       with the platelet ticked and the way ring on the next
 *                       name | Skip's end state (the answer on the card)
 *                         bash tools/shot.sh seat dev=hands-ride state=answer el=-42
 *   length=<s>          the ride's length (20 = route=hands, default; 30 = main)
 *   white=0             option A (no added white cell)
 *   motion=0            the ride as one fade (the `ride=fade` preset)
 *   glove=standin       the layer's stand-in hand
 *   only=selftest       the scripted proof in the emulated XR frame (IWER: the
 *                       RIGHT controller alone for the main run, then the LEFT
 *                       one alone; stubbed haptic actuators):
 *                         bash tools/shot.sh --timeout 200000 xr dev=hands-ride only=selftest audit=1
 *                       Mid-run captures: r1-card, r2-ride, r3-arrival,
 *                       r4-log, r5-answer.
 *
 * Report (`devScene`): the selftest's checks and numbers, the beat's status,
 * its layout (reach rows, degrees), its cost, haptic counts, events, the
 * per-frame monitor of the ride (live targets, pulses, distances).
 */
import * as THREE from 'three';
import * as kit from '../bio/hands-kit.js';
import * as kit3 from '../bio/hands-kit3.js';

import { EYE_Y, placeOnShell } from '../core/layout.js';
import { HAPTICS, getHapticCounts } from '../core/haptics.js';
import { LEVEL_ENVIRONMENT, applyEnvironment } from '../render/environment.js';
import { RIDE_BEAT, createHandsRide } from '../scenes/hands-ride.js';
import { RIDE_LIMITS, applyRidePreset, computeRideProfile, createRideController, getRideSettings, resetRideSettings } from '../core/ride.js';
import { WORLD_MIX_UNIFORMS, addWorldMixSink } from '../core/fade.js';
import { applyRoomStockLights, setBioLightPreset } from '../bio/lighting.js';
import { createRide, createRideCellRecord, rideCellAt, rideProfileInputs } from '../sim/ride.js';
import { createSceneFog, setCalmMix, setWorldMix } from '../render/fog.js';
import { getSessionState, leaveCalm } from '../core/session-state.js';
import { startCore, updateCore } from '../core/core.js';
import { createPlateletGeometry } from '../bio/small-cells.js';
import { createPodHull } from '../bio/pod.js';
import { createRideWall } from '../bio/wall.js';
import { createTargetPlate } from '../core/target-plate.js';
import { getPlacement } from '../core/placement.js';
import { podCockpitParts } from '../core/cockpit.js';
import { rideInstanceOf } from '../sim/ride-log.js';
import { startHands } from '../core/hands.js';

const DEG = Math.PI / 180;
const round = (n, k = 1000) => Math.round(n * k) / k;
const ITEM_ICON = Object.freeze({ red: 'redCell', platelet: 'platelet', white: 'whiteCell', lining: 'lining' });

// ── Driver helpers (pattern of src/dev/scene-hands-release.js) ──────────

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
async function until(fn, timeoutS = 6) {
	const t0 = performance.now();
	while (!fn()) {
		if (performance.now() - t0 > timeoutS * 1000) return false;
		await frames(1);
	}
	return true;
}

/** The emulated student (IWER): controllers moved and squeezed by script. */
function createDriver({ player, controllers, hands, shot }) {
	const pulses = { left: [], right: [] };
	const Q_LEVEL = new THREE.Quaternion();
	const V = (x, y, z) => new THREE.Vector3(x, y, z);
	const device = (hand) => window.xrdevice.controllers[hand];
	const raySpace = (hand) => controllers[hand] && controllers[hand].raySpace;
	const posOf = (obj) => obj.getWorldPosition(new THREE.Vector3());
	const quatOf = (obj) => obj.getWorldQuaternion(new THREE.Quaternion());
	function stubActuators() {
		for (const hand of ['left', 'right']) {
			const src = raySpace(hand) && raySpace(hand).userData.xrInputSource;
			const gp = src && src.gamepad;
			if (!gp) continue;
			try {
				Object.defineProperty(gp, 'hapticActuators', { value: [{ pulse: (v, ms) => (pulses[hand].push([round(v, 100), ms, performance.now()]), Promise.resolve(true)) }], configurable: true });
			} catch {
				/* not stubbable */
			}
		}
	}
	function setDevice(hand, world, quat = Q_LEVEL) {
		const d = device(hand);
		const p = player.worldToLocal(world.clone());
		d.position.set(p.x, p.y, p.z);
		const q = quatOf(player).invert().multiply(quat);
		d.quaternion.set(q.x, q.y, q.z, q.w);
	}
	/** Moves the controller so that a hand point (`palm` or `tip`) is at `target`. */
	async function pointTo(which, hand, target, quat = Q_LEVEL) {
		const read = (out) => (which === 'tip' ? hands.tip(hand, out) : hands.palm(hand, out));
		const now0 = read(new THREE.Vector3());
		setDevice(hand, now0 ? posOf(raySpace(hand)).add(target).sub(now0) : target, quat);
		await frames(3);
		for (let i = 0; i < 2; i++) {
			const now = read(new THREE.Vector3());
			if (!now) return false;
			setDevice(hand, posOf(raySpace(hand)).add(target).sub(now), quat);
			await frames(2);
		}
		return true;
	}
	const palmTo = (hand, target, quat) => pointTo('palm', hand, target, quat);
	const tipTo = (hand, target, quat) => pointTo('tip', hand, target, quat);
	/** The controller at `from`, its ray along the line to `target`. */
	async function aimAt(hand, from, target, n = 4) {
		const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(from, target, V(0, 1, 0)));
		setDevice(hand, from, q);
		await frames(n);
		return q;
	}
	async function setButton(hand, id, value, n = 3) {
		device(hand).updateButtonValue(id, value);
		await frames(n);
	}
	async function press(hand, id = 'trigger') {
		await setButton(hand, id, 1);
		await setButton(hand, id, 0);
	}
	async function rest(hand) {
		device(hand).updateButtonValue('trigger', 0);
		device(hand).updateButtonValue('squeeze', 0);
		setDevice(hand, V(hand === 'left' ? -0.42 : 0.42, 0.62, 0.12));
		await frames(3);
	}
	function look(deg) {
		const a = (-deg * Math.PI) / 360;
		window.xrdevice.quaternion.set(Math.sin(a), 0, 0, Math.cos(a));
	}
	async function take(name) {
		if (!shot) return;
		await frames(2);
		console.log(`[SHOT_TAKE] ${name}`);
		await until(() => Array.isArray(window.__shotTaken) && window.__shotTaken.includes(name), 8);
	}
	return { pulses, V, device, raySpace, posOf, stubActuators, setDevice, palmTo, tipTo, aimAt, setButton, press, rest, look, take };
}

/** The dev stand-in of the lesson's log card (caption): four pictograms and their ticks. */
function createLogCard(parent) {
	const canvas = document.createElement('canvas');
	canvas.width = 512;
	canvas.height = 140;
	const ctx = canvas.getContext('2d');
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	const mat = new THREE.MeshBasicMaterial({ map: tex, fog: false, toneMapped: false, transparent: true });
	mat.name = 'Dev_LogCardMaterial';
	const R = 1.25;
	const w = 2 * R * Math.tan((14 * DEG) / 2);
	const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, (w * 140) / 512), mat);
	mesh.name = 'Dev_LogCard';
	placeOnShell(mesh, -24, -17, R);
	parent.add(mesh);
	function draw(items, ticked, open) {
		ctx.clearRect(0, 0, 512, 140);
		ctx.fillStyle = open ? 'rgba(236,232,224,0.95)' : 'rgba(236,232,224,0.45)';
		ctx.beginPath();
		ctx.roundRect(2, 2, 508, 136, 18);
		ctx.fill();
		const n = items.length;
		for (let i = 0; i < n; i++) {
			const x = 14 + i * (484 / n);
			kit3.drawLogIcon(ctx, ITEM_ICON[items[i]], x, 14, 84);
			ctx.lineWidth = 5;
			ctx.strokeStyle = '#1B2530';
			ctx.strokeRect(x + 86, 44, 26, 26);
			if (ticked.includes(items[i])) {
				ctx.strokeStyle = '#0E6E7A';
				ctx.lineWidth = 7;
				ctx.beginPath();
				ctx.moveTo(x + 89, 57);
				ctx.lineTo(x + 98, 67);
				ctx.lineTo(x + 116, 38);
				ctx.stroke();
			}
		}
		tex.needsUpdate = true;
	}
	draw(['red', 'platelet', 'white', 'lining'], [], false);
	return { mesh, draw };
}

export function startDevScene(globals, frameHooks, options) {
	const { scene, camera, renderer, player, controllers } = globals;
	const params = options.params || {};
	const query = params.query || {};
	const only = String(query.only || '')
		.split(',')
		.map((s) => s.trim());
	const opts = { selftest: only.includes('selftest'), shot: !!params.shot, state: query.state || '', lengthS: Number(query.length) >= 12 && Number(query.length) <= 30 ? Number(query.length) : 20, white: query.white !== '0', motion: query.motion !== '0', glove: query.glove === 'standin' ? 'standin' : 'art' };
	const started = performance.now();
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;
	const cockpit = scene.getObjectByName('Cockpit_Root');
	// Route V at L4: the panorama pod (its own sill; console ring and lamp hidden).
	const frameObj = cockpit && cockpit.getObjectByName('Cockpit_Frame');
	if (frameObj) frameObj.visible = false;
	const pod = createPodHull({ podForm: 'panorama' });
	if (cockpit) {
		cockpit.add(pod.group);
		const want = podCockpitParts(cockpit, 'panorama');
		for (const n of ['Cockpit_Console', 'Cockpit_Lamp']) {
			const o = cockpit.getObjectByName(n);
			if (o) o.visible = want.includes(o);
		}
	}
	const core = startCore({ renderer, scene, camera, player, cockpit });
	const interactions = core.interactions;
	if (!scene.fog) scene.fog = createSceneFog();
	addWorldMixSink((wf, wc, cg, cc) => {
		setWorldMix(wf, wc);
		setCalmMix(cg, cc);
	});
	applyRoomStockLights(scene.getObjectByName('Light_Key'), scene.getObjectByName('Light_Hemisphere'));
	setBioLightPreset('ride');
	applyEnvironment(scene, LEVEL_ENVIRONMENT.L4);
	resetRideSettings();
	if (!opts.motion) applyRidePreset('fade');

	// ── The ride (u02-world's set-up: seed 1, the ride's platelet lens) ───
	const root = new THREE.Group();
	root.name = 'Dev_RideWorld';
	scene.add(root);
	const simRide = createRide({ seed: 1, geometries: { platelet: createPlateletGeometry('ride') } });
	root.add(simRide.root);
	const rideWall = createRideWall({ depth: simRide.labels.d });
	simRide.root.add(rideWall.group);
	simRide.setVisible(true);
	const headWorld = new THREE.Vector3();
	const rideEvents = [];
	const controller = createRideController({
		root: simRide.root,
		simRide,
		profileFor: (_n, o = {}) => computeRideProfile(rideProfileInputs({ seconds: (o && o.lengthS) || opts.lengthS })),
		getHead: () => (renderer.xr.isPresenting ? renderer.xr.getCamera() : camera).getWorldPosition(headWorld),
		allowUnapprovedMotion: opts.motion,
		spacingS: 0,
		onEvent: (e) => {
			rideEvents.push(`${e.type}${e.form ? `:${e.form}` : ''}${e.why ? `(${e.why})` : ''}`);
			if (rideEvents.length > 60) rideEvents.shift();
		},
		name: 'ride-dev',
	});
	const rideAdapter = {
		controller,
		sim: simRide,
		start: (source, o = {}) => controller.start(source, { lengthS: o.lengthS || opts.lengthS }),
		skip: () => controller.skip(),
	};

	const events = [];
	const hands = startHands({ renderer, scene, camera, interactions, core, createGlove: opts.glove === 'art' ? kit.createGlove : undefined });
	const programsBefore = renderer.info.programs ? renderer.info.programs.length : 0;
	const logCard = createLogCard(cockpit || scene);
	const beat = createHandsRide({
		hands,
		kit3,
		ride: rideAdapter,
		interactions,
		renderer,
		camera,
		lengthS: opts.lengthS,
		white: opts.white,
		onEvent: (e) => {
			const { type, what, ...more } = e;
			events.push(`${what}:${JSON.stringify(more)}${type === 'hands' ? '' : ' (wrong type)'}`);
			if (events.length > 400) events.shift();
			if (what === 'log-open' || what === 'ticked' || what === 'answer-shown') logCard.draw(beat.option === 'B' ? ['red', 'platelet', 'white', 'lining'] : ['red', 'platelet', 'lining'], beat.ticked, true);
		},
	});
	scene.add(beat.group);

	// The dev stand-in of the lesson's «Явах» (the caption's button on the route).
	const goW = 2 * 1.25 * Math.tan((7.5 * DEG) / 2);
	const goH = 2 * 1.25 * Math.tan((4 * DEG) / 2);
	const goPlate = createTargetPlate({ name: 'Dev_RideGo', width: goW, height: goH, targets: [{ id: 'Dev_RideGo', x: 0, y: 0, w: goW, h: goH }] });
	placeOnShell(goPlate.mesh, 24, -15, 1.25);
	goPlate.mesh.userData.uiShell = true;
	(cockpit || scene).add(goPlate.mesh);
	const goTarget = {
		id: 'Dev_RideGo',
		mesh: goPlate.mesh,
		rect: { x: 0, y: 0, w: goW, h: goH },
		kind: 'press',
		enabled: () => beat.phase === 'card' && controller.canStart,
		view: { setHover: (on) => goPlate.setHover('Dev_RideGo', on), setPressed: (on) => goPlate.setPressed('Dev_RideGo', on), setProgress: () => {} },
		onPress: (s) => beat.go(s),
	};
	interactions.registerTarget(goTarget);

	function freshRide(enterOptions = {}) {
		// The route does this under the fade into L4 (covered): not a visible move.
		mon.last.clear();
		beat.leave();
		controller.enter(1);
		simRide.setVisible(true);
		beat.enter({ lengthS: opts.lengthS, white: opts.white, ...enterOptions });
		logCard.draw(beat.option === 'B' ? ['red', 'platelet', 'white', 'lining'] : ['red', 'platelet', 'lining'], [], false);
	}
	controller.enter(1);
	beat.enter({ lengthS: opts.lengthS, white: opts.white });

	// ── The per-frame monitor (the selftest's evidence) ─────────────────
	const mon = {
		on: false,
		riding: false,
		frames: 0,
		ridingFrames: 0,
		liveTargets: 0,
		liveWhere: [],
		pulseWindows: [],
		handsOnWhileRiding: 0,
		hapticReq0: null,
		whiteMinM: Infinity,
		whiteLat: null,
		whiteUp: null,
		whiteOffAxis: 0,
		plateletMinM: Infinity,
		approach: { maxMs: 0, minNearM: Infinity, what: null, at: null },
		last: new Map(),
	};
	const eyeNow = new THREE.Vector3();
	const tmp = new THREE.Vector3();
	const cellRec = createRideCellRecord();
	const isOn = (e) => (typeof e === 'function' ? !!e() : e !== false);
	/** Everything of the page that a hand, a ray or the mouse could act on now. */
	function liveTargets(list) {
		let n = 0;
		for (const t of interactions.targets) {
			if (!isOn(t.enabled)) continue;
			// UI-150: the cockpit-locked controls (the bar, the caption's button)
			// stay targets in a ride; only WORLD targets count.
			let vis = true;
			let locked = false;
			for (let o = t.mesh; o; o = o.parent) {
				if (!o.visible) vis = false;
				if (o === cockpit || o.userData.uiShell) locked = true;
			}
			if (!vis || (locked && t.id !== 'Dev_RideGo')) continue;
			n++;
			if (list) list.push(t.id);
		}
		for (const s of interactions.scans) if (isOn(s.enabled)) (n++, list && list.push(s.id));
		if (hands.enabled) {
			const g = hands.getGrabbable(RIDE_BEAT.ids.token);
			if (g && isOn(g.enabled)) (n++, list && list.push(g.id));
			if (isOn(beat.parts.touchable.enabled)) (n++, list && list.push('touch:next'));
		}
		return n;
	}
	function watch(delta) {
		if (!mon.on) return;
		mon.frames++;
		(renderer.xr.isPresenting ? renderer.xr.getCamera() : camera).getWorldPosition(eyeNow);
		const st = controller.state;
		const riding = beat.phase === 'riding';
		if (riding) {
			mon.ridingFrames++;
			const list = [];
			const n = liveTargets(list);
			if (n > 0) {
				mon.liveTargets += n;
				if (mon.liveWhere.length < 8) mon.liveWhere.push(`${st}:${list.join('+')}`);
			}
			if (beat.handsOn || hands.enabled) mon.handsOnWhileRiding++;
		}
		// The scout platelet's instance during the motion.
		const plan = beat.plan;
		if (plan && plan.platelet && st === 'motion') {
			const at = rideInstanceOf(simRide, plan.platelet.lane);
			if (at) {
				rideCellAt(simRide, simRide.rideGroups[at.group], at.index, simRide.state.G, cellRec);
				tmp.set(cellRec.pos[0], cellRec.pos[1], cellRec.pos[2]);
				simRide.cells.localToWorld(tmp);
				mon.plateletMinM = Math.min(mon.plateletMinM, tmp.distanceTo(eyeNow));
			}
		}
		// The white cell: never nearer than 1.0 m, moving along the axis only.
		if (beat.whiteMesh.visible) {
			beat.whiteMesh.getWorldPosition(tmp);
			const d = tmp.distanceTo(eyeNow);
			mon.whiteMinM = Math.min(mon.whiteMinM, d);
			if (mon.whiteLat === null) {
				mon.whiteLat = tmp.x;
				mon.whiteUp = tmp.y;
			}
			mon.whiteOffAxis = Math.max(mon.whiteOffAxis, Math.abs(tmp.x - mon.whiteLat), Math.abs(tmp.y - mon.whiteUp));
		}
		// Nothing of the beat comes towards the face (RC-15): the approach
		// speed of every part the beat moves (not one in the student's hand).
		const parts = [['token', beat.token.group], ['card', beat.card.group], ['next', beat.nextPlate.group], ['white', beat.whiteMesh]];
		for (const [name, o] of parts) {
			if (!o.visible || !o.parent) continue;
			const g = name === 'token' ? hands.getGrabbable(RIDE_BEAT.ids.token) : null;
			const free = !g || (g.state !== 'held' && g.state !== 'pull');
			o.getWorldPosition(tmp);
			const d = tmp.distanceTo(eyeNow);
			const prev = mon.last.get(name);
			mon.last.set(name, d);
			// Not a part a hand holds; not a swap under the complete calm glass
			// (unseen, UI-10); the nearest-part rule for the beat's own parts
			// (a released token starts where the student's hand left it).
			if (!free || prev === undefined || delta <= 0 || WORLD_MIX_UNIFORMS.uCalmGlass.value >= 1) continue;
			if (name !== 'token') mon.approach.minNearM = Math.min(mon.approach.minNearM, d);
			const v = (prev - d) / delta;
			if (d < 1.0 && v > mon.approach.maxMs) {
				mon.approach.maxMs = v;
				mon.approach.what = name;
				mon.approach.at = { d: round(d), prev: round(prev), state: g ? g.state : null, phase: beat.phase, ride: controller.state, t: round(performance.now() / 1000, 10) };
			}
		}
	}

	let calmS = 0;
	let doneS = 0;
	frameHooks.push((delta) => {
		// The world's switch (u02-world patch): the layer on at L4 only while the ride is still.
		hands.setEnabled(beat.handsOn);
		// The stand-in «Явах» shows only at the start pose (on the route the
		// caption's button goes with the step).
		goPlate.mesh.visible = beat.phase === 'card';
		updateCore(delta);
		// AFTER the hands layer (it runs inside updateCore), before the ride.
		beat.update(delta, getSessionState().calm);
		controller.update(delta);
		watch(delta);
		if (!opts.selftest) {
			calmS = getSessionState().calm ? calmS + delta : 0;
			if (calmS > 4) leaveCalm('dev');
			doneS = beat.result.nextPressed && !opts.state ? doneS + delta : 0;
			if (doneS > 15) {
				doneS = 0;
				events.length = 0;
				freshRide();
			}
		}
		const run = waiters.splice(0, waiters.length);
		for (let i = 0; i < run.length; i++) run[i]();
	});

	// Desktop end states for captures.
	let statePromise = Promise.resolve(true);
	if (!opts.selftest && (opts.state === 'log' || opts.state === 'answer')) {
		statePromise = (async () => {
			await until(() => controller.canStart, 10);
			if (opts.state === 'answer') {
				beat.placeToken('middle');
				await frames(40);
				beat.skip();
			} else {
				beat.placeToken('middle');
				await frames(30);
				// the fade form: the press -> one fade -> the still arrival
				applyRidePreset('fade');
				beat.go({ kind: 'call' });
			}
			await until(() => beat.phase === 'log' || beat.phase === 'answer', 40);
			if (opts.state === 'log') {
				beat.tick('platelet');
				beat.hint('cell', 1);
			}
			// The fade done, the way ring at its full size (a capture moment).
			await frames(50);
			return true;
		})();
	}

	// ── Selftest (emulated XR) ───────────────────────────────────────────
	const results = [];
	const numbers = {};
	let status = opts.selftest ? 'waiting' : 'off';
	const check = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
	const D = createDriver({ player, controllers, hands, shot: opts.shot });
	const { pulses, V, device, posOf, stubActuators, palmTo, tipTo, aimAt, setButton, press, rest, look, take } = D;
	const st = () => beat.status();
	const seen = (what, from = 0) => events.slice(from).some((e) => e.indexOf(`${what}:`) === 0);
	const countOf = (what, from = 0) => events.slice(from).filter((e) => e.indexOf(`${what}:`) === 0).length;
	const lastOf = (what) => {
		for (let i = events.length - 1; i >= 0; i--) if (events[i].indexOf(`${what}:`) === 0) return JSON.parse(events[i].slice(what.length + 1).replace(/ \(wrong type\)$/, ''));
		return null;
	};
	const pulsesIn = (t0, t1) => [...pulses.left, ...pulses.right].filter((p) => p[2] > t0 && p[2] < t1);
	const SPEED = ['RIDE.cap.3', 'RIDE.fbr.7', 'RIDE.fbr.9'];
	/** RIDE.fbr.6 stands before every speed line of a run (bio blocker). */
	const fbr6First = (lines) => {
		const i6 = lines.indexOf('RIDE.fbr.6');
		const firstSpeed = lines.findIndex((l) => SPEED.includes(l));
		return firstSpeed < 0 || (i6 >= 0 && i6 < firstSpeed);
	};
	const tokenPos = () => posOf(beat.token.group);
	const slotPos = (k) => posOf(beat.card.slots[k]);
	const pick = (kind) => beat.picks.find((p) => p.kind === kind) || null;
	/** Where a hand holds the controller to point: far things from the lap,
	 *  near things (the slots) from a raised hand above the tray. */
	const aimFrom = (hand) => V(hand === 'left' ? -0.18 : 0.18, EYE_Y - 0.28, -0.28);
	const aimNear = (hand) => V(hand === 'left' ? -0.1 : 0.1, EYE_Y - 0.1, -0.12);
	let H = 'right';
	/** Takes the token with the given buttons (one frame); returns lit / held / grabs. */
	async function takeToken(buttons = ['trigger'], hold = 3) {
		await palmTo(H, tokenPos().add(V(0, 0.035, 0.01)));
		await frames(2);
		const lit = hands.status().hands[H].lit;
		const grabs0 = hands.status().counts.grabs;
		for (const b of buttons) device(H).updateButtonValue(b, 1);
		await frames(hold);
		return { lit, held: hands.holderOf(RIDE_BEAT.ids.token), grabs: hands.status().counts.grabs - grabs0 };
	}
	/** The held token's centre onto a world point (the hand keeps its offset). */
	async function carryTo(point) {
		const off = tokenPos().sub(hands.palm(H, new THREE.Vector3()));
		await palmTo(H, point.clone().sub(off));
		await frames(3);
	}
	async function aimPress(hand, target, n = 6, from = null) {
		await aimAt(hand, from || aimFrom(hand), target, n);
		// UI-63 keeps a scan candidate 0.3 s after the ray leaves it: a press
		// comes after the aim has rested (as a student's would).
		const t = performance.now();
		await until(() => performance.now() - t > 450, 2);
		await press(hand);
		await frames(3);
	}
	async function pokeNext(hand) {
		await rest(hand);
		const p = posOf(beat.nextPlate.poke);
		const nrm = V(0, 0, 1).applyQuaternion(beat.nextPlate.group.getWorldQuaternion(new THREE.Quaternion()));
		await tipTo(hand, p.clone().add(nrm.clone().multiplyScalar(0.06)));
		await tipTo(hand, p.clone().add(nrm.clone().multiplyScalar(0.004)));
		await frames(4);
		await rest(hand);
	}
	/** Waits through a ride, sampling; returns the window [t0, t1] (ms). */
	async function rideThrough(maxS = 40) {
		const t0 = performance.now();
		const ok = await until(() => beat.phase !== 'riding', maxS);
		return { ok, t0, t1: performance.now() };
	}

	async function run() {
		status = 'running';
		await until(() => controllers.left && controllers.right && getPlacement().placed && getPlacement().phase === 'idle', 10);
		await frames(10);
		stubActuators();
		// ONE HAND: the left controller is away for the main run.
		device('left').connected = false;
		await until(() => !hands.status().hands.left.tracked, 3);
		await rest('right');
		look(45);
		mon.on = true;
		const T0 = performance.now();
		const lap = () => round((performance.now() - T0) / 1000, 10);

		// ── 0 The start pose ─────────────────────────────────────────────
		freshRide();
		await frames(2);
		const s0a = st();
		const ready0 = await until(() => controller.state === 'ready', 4);
		await frames(2);
		const s0 = st();
		const lay = beat.layoutReport();
		numbers.layout = lay;
		check('start: the card phase at the still start pose; the token on its tray place (ask take), no prediction, NEXT hidden, no ring; option B with the scout plan ok; the hands layer stays off in the controller\'s first still second and is on from "ready"', s0a.phase === 'card' && !s0a.handsOn && ready0 && s0.handsOn && hands.enabled && s0.ask === 'take' && s0.token.at === 'rest' && s0.predicted === null && !s0.next.visible && s0.rings.length === 0 && s0.option === 'B' && s0.plan.ok, { before: { ride: s0a.ride, handsOn: s0a.handsOn }, after: { ride: s0.ride, handsOn: s0.handsOn, ask: s0.ask }, plan: s0.plan });
		check('reach (XQ-A2): the token\'s place, the three slots and NEXT inside the PALM box of UI-70 for the eye at E and at E - 0.10 (the grab sphere\'s slack only where a centre stands beyond it)', lay.reachOk, { strict: lay.reachStrict, rows: lay.reach });
		check('layout (XQ-A2, the bench\'s rule): the highest corner of the tray, the card, the token and NEXT stays at least 2 degrees under the route\'s bottom row of controls (-23.75 from E, -20.6 from E - 0.10); nothing nearer than 0.3 m to the eye; the card\'s face within 25 degrees of the line to E', lay.top.fromE <= -25.75 && lay.top.fromLow <= -22.6 && lay.nearestPartM >= 0.3 && lay.cardOffFaceDeg <= 25, { top: lay.top, nearestPartM: lay.nearestPartM, work: lay.work, cardOffFaceDeg: lay.cardOffFaceDeg, cardDistM: lay.cardDistM });
		let texts = 0;
		let meshes = 0;
		beat.group.traverse((o) => {
			if (o.isMesh) meshes++;
			if (o.isMesh && (o.text !== undefined || /text|label|caption/i.test(o.name))) texts++;
		});
		check('no text: the beat draws no text mesh (the card\'s label plate is blank; words stay in the UI layer)', texts === 0 && meshes >= 8, { meshes, texts });
		await take('r1-card');

		// ── 1 First-timer: a resting finger takes nothing ────────────────
		const e1 = events.length;
		await palmTo(H, tokenPos().add(V(0, 0.035, 0.01)));
		await frames(2);
		const lit1 = hands.status().hands[H].lit;
		await setButton(H, 'trigger', 0.25, 6);
		const held1 = hands.holderOf(RIDE_BEAT.ids.token);
		await setButton(H, 'trigger', 0, 2);
		check('first-timer: a finger RESTING on the trigger (0.25) beside the token lights it and takes nothing', lit1 === RIDE_BEAT.ids.token && held1 === null && !seen('token-taken', e1), { lit: lit1, held: held1 });

		// ── 2 Grip AND trigger in one frame: one take; opened over a slot ─
		const t2 = await takeToken(['trigger', 'squeeze'], 4);
		await carryTo(slotPos('wall'));
		const zoneLit2 = hands.status().hands[H].zone;
		await setButton(H, 'trigger', 0, 1);
		await setButton(H, 'squeeze', 0, 2);
		const in2 = await until(() => st().predicted === 'wall' && st().token.layer === 'idle', 3);
		const ev2 = lastOf('predicted');
		check('first-timer: grip AND trigger closed in ONE frame take the token ONCE (one layer take, one token-taken); carried over the wall slot its zone lights; the hand opened there puts it IN (predicted wall, the student\'s act, by the right hand)', t2.held === 'right' && t2.grabs === 1 && countOf('token-taken', e1) === 1 && zoneLit2 === 'Ride_Zone_wall' && in2 && ev2.slot === 'wall' && ev2.hand === 'right' && countOf('predicted', e1) === 1, { take: t2, zone: zoneLit2, event: ev2 });

		// ── 3 Sticky: opened away from the slots it stays; a press sends it home ─
		const e3 = events.length;
		await takeToken(['trigger'], 3);
		await carryTo(posOf(beat.card.group).add(V(-0.02, 0.09, 0.08)));
		await setButton(H, 'trigger', 0, 4);
		const stay3 = hands.holderOf(RIDE_BEAT.ids.token);
		await setButton(H, 'trigger', 1, 3);
		await setButton(H, 'trigger', 0, 2);
		const home3 = await until(() => st().token.at === 'rest' && st().token.layer === 'idle', 3);
		check('sticky: taken out of its slot and opened away from every slot the token STAYS in the hand (no throw-back); the next press away from the slots sends it home to the tray and the prediction is taken back (none stands)', stay3 === 'right' && home3 && st().predicted === null && st().ask === 'take' && !seen('predicted', e3), { stayed: stay3, home: home3, token: st().token });

		// ── 4 Grip alone, a fresh press over a slot ──────────────────────
		const e4 = events.length;
		const t4 = await takeToken(['squeeze'], 3);
		await carryTo(slotPos('middle'));
		await setButton(H, 'trigger', 1, 3);
		const in4 = await until(() => st().predicted === 'middle', 3);
		await setButton(H, 'trigger', 0, 2);
		await setButton(H, 'squeeze', 0, 2);
		check('first-timer: the GRIP alone takes it; held by the grip all along, a TRIGGER press over the middle slot puts it in (predicted middle)', t4.held === 'right' && in4 && lastOf('predicted').slot === 'middle' && countOf('predicted', e4) === 1, { take: t4, predicted: st().predicted });
		await rest(H);

		// ── 5 The ray path: a press on a slot moves the token there ──────
		const e5 = events.length;
		await aimPress(H, slotPos('same'), 6, aimNear(H));
		const s5a = await until(() => st().predicted === 'same' && st().token.layer === 'idle', 3);
		const p5a = tokenPos().distanceTo(slotPos('same'));
		await aimPress(H, slotPos('middle'), 6, aimNear(H));
		const s5b = await until(() => st().predicted === 'middle' && st().token.layer === 'idle', 3);
		const p5b = tokenPos().distanceTo(slotPos('middle'));
		check('the assist path: a RAY press on a slot puts the token there (same), another moves it on (middle); it eases in and lies on the slot (< 2 mm)', s5a && s5b && p5a < 0.002 && p5b < 0.002 && countOf('predicted', e5) === 2 && lastOf('predicted').how === 'ray', { same: round(p5a * 1000, 10), middle: round(p5b * 1000, 10), events: countOf('predicted', e5) });
		await rest(H);

		// ── 6 Calm at the start pose with the token in the hand ─────────
		await takeToken(['trigger'], 3);
		await carryTo(posOf(beat.card.group).add(V(0.0, 0.1, 0.1)));
		await setButton(H, 'trigger', 0, 2);
		await setButton(H, 'a-button', 1);
		await setButton(H, 'a-button', 0);
		const calm6 = await until(() => getSessionState().calm, 2);
		await until(() => WORLD_MIX_UNIFORMS.uCalmGlass.value >= 1, 3);
		await frames(6);
		const s6 = st();
		await palmTo(H, tokenPos().add(V(0, 0.03, 0.02)));
		await setButton(H, 'trigger', 1, 3);
		const held6 = hands.holderOf(RIDE_BEAT.ids.token);
		await setButton(H, 'trigger', 0, 2);
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		await until(() => controller.state === 'ready', 4);
		check('calm: the thumb button pauses; the token in the hand is let go and, under the complete glass, lies in its slot (middle: a pause, not a reset); nothing can be taken in the calm view; "continue" leaves the start pose as it was', calm6 && s6.frozen && s6.token.slot === 'middle' && tokenPos().distanceTo(slotPos('middle')) < 0.002 && held6 === null && st().predicted === 'middle' && st().ask === 'go', { frozen: s6.frozen, token: s6.token, held: held6 });
		await rest(H);

		// ── 7 «Явах» and the ride: nothing live, nothing pulses ─────────
		look(0);
		const e7 = events.length;
		const hap0 = getHapticCounts();
		await aimAt(H, aimFrom(H), posOf(goPlate.mesh), 6);
		const goWhy = { phase: beat.phase, canStart: controller.canStart, ride: controller.state, held: hands.heldBy(H), token: st().token, pointer: interactions.pointers ? interactions.pointers.map((p) => (p.hover && p.hover.id) || null) : null };
		await setButton(H, 'trigger', 1, 3);
		await setButton(H, 'trigger', 0, 1);
		const started7 = await until(() => beat.phase === 'riding', 2);
		const ev7 = lastOf('ride-start');
		// Inside the ride: a hand at the token and a ray at a cell do nothing.
		await frames(30);
		await palmTo(H, tokenPos().add(V(0, 0.03, 0.02)));
		await setButton(H, 'trigger', 1, 3);
		const held7 = hands.holderOf(RIDE_BEAT.ids.token);
		await setButton(H, 'trigger', 0, 3);
		const plan = beat.plan;
		const at7 = rideInstanceOf(simRide, plan.platelet.lane);
		rideCellAt(simRide, simRide.rideGroups[at7.group], at7.index, simRide.state.G, cellRec);
		const plt7 = simRide.cells.localToWorld(V(cellRec.pos[0], cellRec.pos[1], cellRec.pos[2]));
		await aimPress(H, plt7);
		const ticks7 = st().ticked.length;
		await rest(H);
		const tMid = performance.now();
		await until(() => performance.now() - tMid > 7000, 10);
		await take('r2-ride');
		const w7 = await rideThrough(40);
		const hap1 = getHapticCounts();
		const pulses7 = pulsesIn(w7.t0, w7.t1);
		const s7 = st();
		numbers.ride1 = { seconds: round((w7.t1 - w7.t0) / 1000, 10), ridingFrames: mon.ridingFrames, liveTargets: mon.liveTargets, liveWhere: mon.liveWhere, handsOnWhileRiding: mon.handsOnWhileRiding, pulses: pulses7.length, hapticRequests: Object.fromEntries(Object.keys(hap1).map((k) => [k, hap1[k] - (hap0[k] || 0)]).filter((r) => r[1])), plateletMinM: round(mon.plateletMinM, 100), whiteMinM: round(mon.whiteMinM, 100), labelSinceS: s7.labelSinceS };
		check('the start press: the ray on the «Явах» stand-in starts the ride (ride-start, the student\'s act, form motion, prediction middle locked); its lines are RIDE.fbr.6 FIRST, then RIDE.cap.3 (bio blocker: the wall line before any speed line)', started7 && ev7 && ev7.action === true && ev7.form === 'motion' && ev7.predicted === 'middle' && ev7.lines.join() === 'RIDE.fbr.6,RIDE.cap.3' && st().locked !== false, { event: ev7, before: goWhy });
		check('UI-150 (amended, J.33): from the press to the arrival ZERO aimable targets (no ray target, no scan, no grabbable, no touchable live on the page) and the hands layer OFF in every riding frame; a hand closing at the token takes nothing; a ray press at the moving scout platelet ticks nothing', w7.ok && mon.ridingFrames > 100 && mon.liveTargets === 0 && mon.handsOnWhileRiding === 0 && held7 === null && ticks7 === 0, numbers.ride1);
		check('UI-150: ZERO haptic pulses in the riding window (the stubbed actuators of both hands; the press tick of the start press comes before it)', pulses7.length === 0, { pulses: pulses7, window: [round(w7.t0), round(w7.t1)] });
		check('the ride\'s lines: ride-near-stop carries RIDE.fbr.7 at the ease-out; ride-end at the still arrival; RIDE.fbr.6 stood before every speed line of the run', seen('ride-near-stop', e7) && lastOf('ride-near-stop').lines.join() === 'RIDE.fbr.7' && seen('ride-end', e7) && fbr6First(s7.linesSaid), { lines: s7.linesSaid });
		check('the scout platelet (bio 1.3): the planned, DRAWN platelet passed within 8 m of the eye in the motion (its own instance measured each frame)', mon.plateletMinM <= 8, { minM: round(mon.plateletMinM, 100), plan: s7.plan.platelet });
		check('the added white cell (option B, bio 1.3, defect 2): never nearer than 1.0 m, moving along the axis only (its lateral and height places unchanged), RIDE.note.1 standing from its first frame in view (the panorama pod: within the haze edge in any direction)', mon.whiteMinM >= 1.0 && mon.whiteOffAxis < 1e-3 && s7.label === 'RIDE.note.1' && s7.labelSinceS !== null && s7.counts.whiteFrames > 0, { minM: round(mon.whiteMinM, 100), offAxisM: mon.whiteOffAxis, labelSinceS: s7.labelSinceS, firstInWindowS: s7.plan.white && s7.plan.white.firstInViewS });

		// ── 8 The still arrival: the log opens ───────────────────────────
		const log8 = await until(() => beat.phase === 'log', 3);
		await frames(4);
		const s8 = st();
		const pl = pick('platelet');
		const wh = pick('white');
		const rd = pick('red');
		if (!pl || !wh || !rd) throw new Error(`no still picks at the arrival (${JSON.stringify(s8.picks)}; ride ${controller.state}, phase ${beat.phase})`);
		check('the arrival: ride-end, then the log opens by itself (log-open with RIDE.cap.1, items red / platelet / white / lining, option B); the hands layer is on again; the pick list holds the scout platelet within 8 m, the white cell and red cells, all still, at least 1.0 m away and 3 degrees across', log8 && s8.handsOn && hands.enabled && lastOf('log-open').lines.join() === 'RIDE.cap.1' && lastOf('log-open').items.join() === 'red,platelet,white,lining' && pl && pl.simDist <= 8 && wh && rd && beat.picks.every((p) => p.simDist >= 1.0 && (2 * Math.atan(p.radius / p.simDist)) / DEG >= 3), { picks: s8.picks, controller: controller.state });
		await take('r3-arrival');

		// ── 9 Look and log (right hand, the ray) ─────────────────────────
		await aimAt(H, aimFrom(H), pl.point, 10);
		const cand9 = st().candidate;
		await take('r4-log');
		await press(H);
		await frames(3);
		const ev9 = lastOf('ticked');
		await aimPress(H, pl.point);
		const again9 = lastOf('pointed');
		await aimPress(H, posOf(beat.card.group).add(V(0, 6, -2)));
		const miss9 = lastOf('pointed');
		await aimPress(H, rd.point);
		const red9 = lastOf('ticked');
		check('look and log: the ray on the still scout platelet makes it the candidate (the cyan ring); the press ticks its NAME (ticked platelet, by the right hand, by the ray: the student\'s act) and its thin ring stands; pointing at it again ticks nothing new (pointed again); a press at the empty haze says nothing is there (pointed null, never "wrong"); a red cell ticks red', cand9 === 'platelet' && ev9 && ev9.name === 'platelet' && ev9.hand === 'right' && ev9.how === 'ray' && ev9.action === true && again9 && again9.name === 'platelet' && again9.again === true && miss9 && miss9.name === null && red9.name === 'red' && st().rings.join() === 'red,platelet', { candidate: cand9, ticked: ev9, again: again9, miss: miss9, red: red9 });
		// Calm: nothing is ticked.
		await setButton(H, 'a-button', 1);
		await setButton(H, 'a-button', 0);
		await until(() => getSessionState().calm, 2);
		await aimPress(H, wh.point);
		const calmTick = st().ticked.includes('white');
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		await frames(6);
		check('calm in the log: a ray press at the white cell ticks nothing (the scan is off in the calm view)', !calmTick && st().ticked.join() === 'red,platelet', st().ticked);
		// The lining: on its plane, inside the window.
		const lining = beat.targets().lining;
		const e9b = events.length;
		await aimPress(H, lining);
		const lin9 = lastOf('ticked');
		const done9 = seen('log-done', e9b);
		const eyeL = (renderer.xr.isPresenting ? renderer.xr.getCamera() : camera).getWorldPosition(new THREE.Vector3());
		const geo = (p) => {
			const v = p.clone().sub(eyeL);
			return { m: round(v.length(), 100), yaw: round(Math.atan2(v.x, -v.z) / DEG, 10), el: round(Math.asin(v.y / v.length()) / DEG, 10) };
		};
		check('the lining: the ray on the lining\'s plane (below the window\'s middle) ticks it; three names complete the log (log-done, not skipped)', lin9 && lin9.name === 'lining' && lin9.complete === true && done9 && lastOf('log-done').skipped === false, { lining: lin9, done: done9, aimAt: geo(lining), picks: beat.picks.map((p) => ({ kind: p.kind, ...geo(p.point), rDeg: round(Math.atan(p.radius / p.point.distanceTo(eyeL)) / DEG, 10) })) });

		// ── 10 The answer: the arrows grow slowly; calm freezes them ─────
		look(45);
		const ans = await until(() => beat.phase === 'answer', 3);
		await frames(20);
		await setButton(H, 'a-button', 1);
		await setButton(H, 'a-button', 0);
		await until(() => getSessionState().calm, 2);
		await frames(4);
		const g0 = st().grow;
		await frames(30);
		const g1 = st().grow;
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		const tg0 = performance.now();
		let maxRate = 0;
		let lastG = st().grow;
		let lastT = tg0;
		const angleTotal = Math.atan(kit3.FLOW_CARD.maxL / (posOf(beat.card.group).distanceTo(eyeNow) - 0.1)) / DEG;
		while (!st().answerShown && performance.now() - tg0 < 8000) {
			await frames(6);
			const now = performance.now();
			const g = st().grow;
			if (now > lastT) maxRate = Math.max(maxRate, ((g - lastG) * angleTotal) / ((now - lastT) / 1000));
			lastG = g;
			lastT = now;
		}
		const s10 = st();
		const shown = lastOf('answer-shown');
		numbers.answer = { growS: s10.growS, maxDegS: round(maxRate, 100), angleTotalDeg: round(angleTotal, 100), calmGrow: [g0, g1] };
		check('the answer (A4): after the log the card rings the token\'s slot (middle) and its arrows grow to F-049\'s profile LINEARLY over >= 3 s, never faster than 5 deg/s at the eye (RC-11); a calm view freezes the growth', ans && s10.answerShown && s10.growS >= 3 && maxRate <= 5 && g0 === g1 && g0 > 0 && g0 < 1 && beat.card.stats().ringed === 'middle' && beat.card.stats().grow === 1, numbers.answer);
		check('answer-shown: the arrival\'s lines in order - RIDE.fbr.9 first, red, platelet, the white cell\'s RIDE.fbr.3 and RIDE.fbr.4 (option B), RIDE.fbr.8 (the lining was ticked), RIDE.fbr.10 last; NEXT stands on the tray and is live', shown && shown.lines.join() === 'RIDE.fbr.9,RIDE.fbr.1,RIDE.fbr.2,RIDE.fbr.3,RIDE.fbr.4,RIDE.fbr.8,RIDE.fbr.10' && s10.next.visible && st().ask === 'next', { lines: shown && shown.lines, ask: st().ask });
		await take('r5-answer');
		look(0);
		await aimPress(H, wh.point);
		const w10 = lastOf('ticked');
		check('the fourth name stays open until NEXT: the white cell ticks after the answer (four of four)', w10 && w10.name === 'white' && w10.count === 4, w10);
		look(45);
		const e10 = events.length;
		await pokeNext(H);
		await frames(3);
		const n10 = lastOf('next');
		check('NEXT: the fingertip on the plate presses it (next, result next, by poke, the right hand); the beat is done', countOf('next', e10) === 1 && n10.result === 'next' && n10.how === 'poke' && n10.hand === 'right' && beat.done, n10);
		numbers.runA = { seconds: lap() };

		// ── 11 LEFT hand alone: predict, ride, calm in the motion, Skip ──
		await rest('right');
		device('right').connected = false;
		device('left').connected = true;
		await until(() => hands.status().hands.left.tracked && !hands.status().hands.right.tracked, 4);
		await frames(6);
		stubActuators();
		H = 'left';
		freshRide();
		await until(() => controller.state === 'ready', 4);
		const e11 = events.length;
		look(45);
		const t11 = await takeToken(['trigger'], 3);
		await carryTo(slotPos('wall'));
		await setButton(H, 'trigger', 0, 3);
		const p11 = await until(() => st().predicted === 'wall', 3);
		await rest(H);
		look(0);
		await aimAt(H, aimFrom(H), posOf(goPlate.mesh), 6);
		await press(H);
		const rode11 = await until(() => controller.state === 'motion', 3);
		await until(() => controller.status().speed > 0.3, 6);
		await setButton(H, 'x-button', 1);
		await setButton(H, 'x-button', 0);
		const back11 = await until(() => beat.phase === 'card' && seen('ride-calm', e11), 6);
		await frames(4);
		const s11 = st();
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		const t11w = performance.now();
		await until(() => performance.now() - t11w > 3000, 5);
		const noRestart = controller.state === 'ready' && beat.phase === 'card';
		check('left hand alone: it takes the token and puts it in the wall slot (predicted wall); its ray starts the ride; a calm view in the motion stops it and brings the start pose back under the glass (ride-calm, the beat back in the card phase, the prediction kept and locked, the token in its slot); after "continue" nothing moves by itself for 3 s', t11.held === 'left' && p11 && lastOf('predicted').hand === 'left' && rode11 && back11 && s11.predicted === 'wall' && s11.locked && s11.token.slot === 'wall' && noRestart, { take: t11, calm: s11.ride, noRestart, controller: controller.state });
		const e11b = events.length;
		beat.skip();
		const sk11 = await until(() => beat.done, 12);
		const s11b = st();
		const shown11 = lastOf('answer-shown');
		check('Skip ends clean (from the start pose after the calm): the controller\'s ONE fade to the arrival, three names ticked by the skip (log-done skipped), the answer at once (grow 1, the wall slot ringed), NEXT ready, nothing in a hand; the wall line had stood (ride-start), so the lines begin RIDE.fbr.9', sk11 && seen('skipped', e11b) && lastOf('log-done').skipped === true && s11b.ticked.length >= 3 && s11b.grow === 1 && beat.card.stats().ringed === 'wall' && s11b.next.visible && !hands.heldBy('left') && !hands.heldBy('right') && shown11.lines[0] === 'RIDE.fbr.9' && fbr6First(s11b.linesSaid), { ticked: s11b.ticked, lines: shown11 && shown11.lines, said: s11b.linesSaid });
		const open11 = ['red', 'platelet', 'white', 'lining'].find((k) => !s11b.ticked.includes(k));
		let left4 = null;
		if (open11) {
			const tgt = open11 === 'lining' ? lining : pick(open11) && pick(open11).point;
			if (tgt) {
				await aimPress(H, tgt);
				left4 = lastOf('ticked');
			}
		}
		check('left hand alone in the log: its ray ticks the name the skip left open', !open11 || (left4 && left4.name === open11 && left4.hand === 'left'), { open: open11, ticked: left4 });
		look(45);
		const e11c = events.length;
		await pokeNext(H);
		check('left hand alone: NEXT by its fingertip', countOf('next', e11c) === 1 && lastOf('next').hand === 'left' && lastOf('next').result === 'next', lastOf('next'));
		await rest('left');
		device('left').connected = false;
		device('right').connected = true;
		await until(() => hands.status().hands.right.tracked, 4);
		await frames(6);
		stubActuators();
		H = 'right';

		// ── 12 Skip before anything; option A ────────────────────────────
		freshRide();
		await until(() => controller.state === 'ready', 4);
		const e12 = events.length;
		beat.next('call');
		const ring12 = lastOf('next');
		beat.skip();
		const sk12 = await until(() => beat.done, 12);
		const s12 = st();
		const shown12 = lastOf('answer-shown');
		check('Skip at once (no prediction, no ride): NEXT before the answer only rings the thing to do (ring); then Skip: one fade to the arrival, no ride-start, three names, the answer with NO slot ringed; the lines begin RIDE.fbr.6 (never said) THEN RIDE.fbr.9 (bio blocker kept under Skip)', ring12 && ring12.result === 'ring' && sk12 && !seen('ride-start', e12) && s12.predicted === null && beat.card.stats().ringed === null && shown12.lines[0] === 'RIDE.fbr.6' && shown12.lines[1] === 'RIDE.fbr.9' && fbr6First(s12.linesSaid) && s12.ticked.length >= 3 && s12.next.visible, { lines: shown12 && shown12.lines, ticked: s12.ticked });
		freshRide({ white: false });
		await until(() => controller.state === 'ready', 4);
		const sA = st();
		const visA = beat.whiteMesh.visible || !!beat.whiteMesh.parent;
		beat.skip();
		await until(() => beat.done, 12);
		const shownA = lastOf('answer-shown');
		check('option A (white=false): no white cell drawn or added, no RIDE.note.1, the log without the white cell; the answer says RIDE.fbr.5 and not RIDE.fbr.4', sA.option === 'A' && !visA && sA.label === null && lastOf('log-open').items.join() === 'red,platelet,lining' && shownA.lines.includes('RIDE.fbr.5') && !shownA.lines.includes('RIDE.fbr.4') && !st().ticked.includes('white'), { option: sA.option, lines: shownA && shownA.lines, ticked: st().ticked });

		// ── 13 Targets, the way on, events, haptics, the face ────────────
		freshRide();
		await until(() => controller.state === 'ready', 4);
		const tg = beat.targets();
		beat.hint('ride-token', 2);
		await frames(30);
		const w13 = st().way;
		const curl13 = hands.status().hands.right.pinchShown;
		beat.hint(null, 0);
		await frames(3);
		check('the way on: targets() gives world points for the token, the slots and none far before the log; hint(token, 2) rings the token and curls the glove; hint off clears both', tg.token && tg.slot && tg.slots.middle && tg.cell === null && tg.next === null && w13.what === 'token' && w13.shown && w13.level === 2 && curl13 > 0 && !st().way.shown && hands.status().hands.right.pinchShown === 0, { way: w13, curl: curl13 });
		beat.hint('cell', 1);
		await frames(10);
		const wayRiding = [];
		beat.placeToken('middle');
		await frames(30);
		applyRidePreset('fade');
		beat.go({ kind: 'call' });
		for (let i = 0; i < 20; i++) {
			await frames(3);
			if (beat.phase === 'riding') wayRiding.push(st().way.shown);
		}
		check('no hint while the ride is not still: a way ring asked for stays hidden from the press on (UI-150)', wayRiding.length > 0 && wayRiding.every((v) => !v), { frames: wayRiding.length });
		await until(() => beat.phase === 'log', 40);
		const tl = beat.targets();
		check('in the log targets() names the far things to point at: platelet, white, red, lining, the next open name (cell)', tl.platelet && tl.white && tl.red && tl.lining && tl.cell, Object.keys(tl).filter((k) => tl[k]));
		beat.hint(null, 0);
		beat.skip();
		await until(() => beat.done, 6);
		resetRideSettings();
		const known = ['token-taken', 'predicted', 'ride-start', 'ride-calm', 'ride-near-stop', 'ride-end', 'log-open', 'ticked', 'pointed', 'log-done', 'answer-start', 'answer-shown', 'label', 'next', 'skipped'];
		const evNames = [...new Set(events.map((e) => e.slice(0, e.indexOf(':'))))];
		check('events: every event is { type: \'hands\', what } of the module\'s list; none names a reward, a score or a verdict', evNames.every((n) => known.includes(n)) && !events.some((e) => / \(wrong type\)$/.test(e)) && !evNames.some((n) => n.split('-').some((w) => /^(score|points?|reward|stars?|praise|correct|wrong|good|bad|win|lose)$/.test(w))), evNames);
		const knownRows = [[HAPTICS.grab.strength, HAPTICS.grab.ms], [HAPTICS.near.strength, HAPTICS.near.ms], [HAPTICS.touch.strength, HAPTICS.touch.ms], [HAPTICS.calm.strength, HAPTICS.calm.ms], [HAPTICS.hover.strength, HAPTICS.hover.ms], [HAPTICS.press.strength, HAPTICS.press.ms], RIDE_BEAT.haptics.next, RIDE_BEAT.way.tick].map((r) => `${round(r[0], 100)}/${r[1]}`);
		const strengths = [...new Set([...pulses.right, ...pulses.left].map((p) => `${p[0]}/${p[1]}`))].sort();
		check('no reward cue: the only pulses are the layer\'s take and near ticks, the interaction system\'s hover and press, the pause, the NEXT tick and the hint ticks', strengths.every((s) => knownRows.includes(s)), { strengths, known: knownRows });
		numbers.face = { maxApproachMs: round(mon.approach.maxMs, 1000), what: mon.approach.what, at: mon.approach.at, minNearM: round(mon.approach.minNearM, 1000), whiteMinM: round(mon.whiteMinM, 100) };
		check('nothing comes toward the face (RC-15): no part the beat moves (token not in a hand, card, NEXT, the white cell) approaches the eye faster than 0.5 m/s within 1.0 m, none of its own parts (card, NEXT, the white cell) nearer than 0.3 m; the white cell never nearer than 1.0 m', mon.approach.maxMs <= 0.5 && mon.approach.minNearM >= 0.3 && mon.whiteMinM >= 1.0, numbers.face);
		numbers.seconds = lap();
		numbers.cost = beat.stats();
		numbers.rideSettings = getRideSettings();
		check('time: the whole proof ran inside boot.js\'s budget (120 s)', numbers.seconds < 115, { seconds: numbers.seconds });
		mon.on = false;
		// Both controllers back for the page's own audit rows.
		device('left').connected = true;
		await until(() => hands.status().hands.left.tracked, 4);
		look(45);
		await frames(6);
	}

	let finish = null;
	const done = new Promise((resolve) => (finish = resolve));
	function end(state) {
		status = state;
		const failed = results.filter((r) => !r.pass);
		hands.setSelftest({ status, pass: status === 'done' && results.length > 0 && failed.length === 0, failed, results, numbers }, 'ride');
		finish(true);
	}
	if (opts.selftest) {
		if (!new URLSearchParams(location.search).has('xr')) {
			check('selftest: needs the emulated XR frame (add xr=1)', false);
			end('skipped');
		} else
			renderer.xr.addEventListener('sessionstart', () =>
				setTimeout(() => {
					if (status !== 'waiting') return;
					run()
						.then(() => end('done'))
						.catch((e) => {
							check('selftest crashed', false, String(e && e.stack ? e.stack : e));
							end('crashed');
						});
				}, 300),
			);
	} else statePromise.then(() => finish(true));

	const ready = (async () => {
		try {
			await renderer.compileAsync(scene, camera);
		} catch {
			renderer.compile(scene, camera);
		}
		return true;
	})();

	const report = { name: 'hands-ride', options: opts };
	Object.defineProperties(report, {
		sinceStartMs: { enumerable: true, get: () => Math.round(performance.now() - started) },
		selftest: { enumerable: true, get: () => ({ status, pass: status === 'done' && results.length > 0 && results.every((r) => r.pass), failed: results.filter((r) => !r.pass), checks: results.length, results, numbers }) },
		beat: { enumerable: true, get: () => beat.status() },
		layout: { enumerable: true, get: () => beat.layoutReport() },
		cost: { enumerable: true, get: () => beat.stats() },
		ride: { enumerable: true, get: () => ({ ...controller.status(), events: rideEvents.slice(-16), limits: { lengthS: RIDE_LIMITS.lengthS } }) },
		programs: {
			enumerable: true,
			get: () => {
				const list = renderer.info.programs || [];
				const byName = {};
				for (const p of list) byName[p.name || p.type || '?'] = (byName[p.name || p.type || '?'] || 0) + 1;
				return { beforeBeat: programsBefore, now: list.length, byName };
			},
		},
		haptics: { enumerable: true, get: () => ({ requested: getHapticCounts(), received: { left: pulses.left.length, right: pulses.right.length } }) },
		events: { enumerable: true, get: () => events.slice(-80) },
	});
	// One row for `audit=1` (the `[AUDIT]` line): the selftest as a whole, and
	// the UI-150 row of the ride on its own.
	const auditRows = () => {
		const failed = results.filter((r) => !r.pass);
		const still = results.find((r) => r.name.indexOf('UI-150 (amended') === 0);
		const hap = results.find((r) => r.name.indexOf('UI-150: ZERO haptic') === 0);
		return [
			{ id: 'hands-ride', pass: status === 'done' && results.length > 0 && failed.length === 0, detail: status === 'done' ? `${results.length - failed.length} of ${results.length} checks${failed.length ? `; first failure: ${failed[0].name}` : ''}` : `selftest ${status} (run with xr=1 only=selftest)` },
			{ id: 'ride-hands-still', pass: !!(still && still.pass && hap && hap.pass), detail: still ? `targets ${still.pass ? '0' : 'LIVE'} and pulses ${hap && hap.pass ? '0' : 'SENT'} while riding (${numbers.ride1 ? numbers.ride1.ridingFrames : 0} frames)` : 'not run' },
		];
	};
	return { ready, done, report: () => report, auditRows };
}
