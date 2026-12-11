/**
 * @file `?dev=hands`: the HANDS LAYER of src/core/hands.js on its own
 * (owner: xr-interaction-engineer; D-056, T-011, UI_RULES J.23; dev-only,
 * inert without the URL parameter; contract in src/dev/scene-blank.js).
 *
 * A small bench inside the seated reach box of UI-70 and one far object:
 *   Onboard_Ball / Onboard_Ring  the first-minute pair: take the glowing
 *                    ball, put it in the ring (a snap zone); the first grab
 *                    is recorded as the student's reach
 *   Grab_Token       a cube without a dock: let go, it stays where it is
 *   Grab_Heart       STICKY, with a dock: one press takes it, it stays in
 *                    the hand with the button open, the next press lets it
 *                    go and it eases home; while held the hand feels a
 *                    lub-dub at 70 per minute and the ball swells with it
 *   Grab_Far         1.6 m away: aim, press, it flies to the hand; let go
 *                    and it eases to a STAND 0.55 m from the eyes, where a
 *                    press turns it in place (looking closely)
 *   Touch_Button     poke it with the fingertip: Grab_Far goes home / back
 *                    to the stand
 *   UI_DevPress      a ray button at 1.25 m: the ray and the press of the
 *                    present UI keep working
 *   Dev_Squeeze_*    four bars: the analog trigger and grip of each hand
 *
 * Options:
 *   slice=heart      SLICE A, "the heart in your hands" (src/core/
 *                    hands-heart.js; UI_RULES J.24): the real body with its
 *                    beating heart at L2, the life-size copy on its stand.
 *                    Free play runs in REAL time (the headset page, DC-093);
 *                    with only=selftest the scripted proof runs with the
 *                    sim's one shortening factor (ts=0.25 by default; ts=1
 *                    for real time, about 4 minutes) and stores the audit
 *                    row `hands-heart`:
 *                      bash tools/shot.sh --timeout 240000 xr dev=hands slice=heart only=selftest
 *   slice=world      SLICES B AND C ON THE REAL ROUTE V WORLD (the stage
 *                    and `createU02World` with `hands=1`, no lesson): with
 *                    only=selftest one run enters the rescue at the section
 *                    (L3), finishes it with ONE emulated controller (poke
 *                    1-0-3, push the wire, squeeze the balloon into the band,
 *                    let go), replays it with skip(), then enters, skips
 *                    and leaves the twin lab; the world's own state must
 *                    follow (flow back, the strip, the `section` event).
 *                    Stores the audit rows `hands-rescue` and `hands-twin`.
 *                    About 70 s:
 *                      bash tools/shot.sh --timeout 240000 xr dev=hands slice=world only=selftest audit=1
 *                    `hint=<what>:<level>` (free play): a wordless hint on
 *                    from the start (src/core/hands-hint.js): take, pinch,
 *                    open, or onboard (the first-minute pair with its hint)
 *   only=selftest    the scripted proof of every verb in the emulated XR
 *                    frame (IWER: two controllers, analog trigger and grip,
 *                    stubbed haptic actuators). Captures at the key moments
 *                    in shot mode. About 25 s:
 *                      bash tools/shot.sh --timeout 120000 xr dev=hands only=selftest
 *                      bash tools/audit.sh xr=1 dev=hands only=selftest
 *                    (the `[AUDIT]` line then carries the row `hands-layer`)
 *   (none)           free play: the page for the headset (DC-092)
 *   glove=standin    the layer's own stand-in hand instead of the art's
 *                    glove (src/bio/hands-kit.js `createGlove`)
 *
 * Report (`devScene`): the selftest's checks, the layer's status, the reach
 * rows of every near object for the eye at E and E - 0.10, haptic counts.
 */
import * as THREE from 'three';

import { EYE_Y, placeOnShell, spanMetres } from '../core/layout.js';
import { HANDS, createOnboardingPair, reachCheck, reachPoint, standDock, startHands } from '../core/hands.js';
import { LEVEL_ENVIRONMENT, applyEnvironment } from '../render/environment.js';
import { addWorldMixSink, getFadeLog } from '../core/fade.js';
import { applyRoomStockLights, setBioLightPreset } from '../bio/lighting.js';
import { createSceneFog, setCalmMix, setWorldMix } from '../render/fog.js';
import { getSessionState, leaveCalm, subscribeSessionState } from '../core/session-state.js';
import { magValue, scaleValue } from '../scenes/strip-values.js';
import { startCore, updateCore } from '../core/core.js';
import { HAND_HINT } from '../core/hands-hint.js';
import { HEART_PHASE } from '../bio/heart-model.js';
import { HEART_SLICE } from '../core/hands-heart.js';
import { HEART_SQUEEZE } from '../sim/heart-squeeze.js';
import { STRINGS } from '../lesson/strings.js';
import { createBody } from '../bio/body.js';
import { createCardiacDriver } from '../sim/cardiac.js';
import { createGlove } from '../bio/hands-kit.js';
import { createLadStory } from '../sim/body-u02.js';
import { createStage } from '../scenes/stage.js';
import { createTargetPlate } from '../core/target-plate.js';
import { createU02Room } from '../core/u02-room.js';
import { createU02World } from '../scenes/u02-world.js';
import { createWorldHands } from '../core/hands-world.js';
import { getHapticCounts } from '../core/haptics.js';
import { getPlacement } from '../core/placement.js';
import { handsAuditRows } from './audit-run.js';
import { u02StageOptions } from '../scenes/u02-lesson.js';

const round = (n, k = 1000) => Math.round(n * k) / k;
const BEAT_S = 60 / 70;
const DEG = Math.PI / 180;

// ── Driver helpers (pattern of src/dev/scene-u02-core.js) ───────────────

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

const lambert = (color, name, extra = {}) => {
	const m = new THREE.MeshLambertMaterial({ color, ...extra });
	m.name = name;
	return m;
};

/**
 * The emulated student (IWER): two controllers moved and squeezed by
 * script, stubbed haptic actuators that record every pulse, mid-run
 * captures. Shared by the two slices of this scene.
 */
function createDriver({ player, controllers, interactions, hands, shot }) {
	/** Per hand: [strength (2 decimals), ms, time in ms]. */
	const pulses = { left: [], right: [] };
	const Q_LEVEL = new THREE.Quaternion();
	const V = (x, y, z) => new THREE.Vector3(x, y, z);
	const device = (hand) => window.xrdevice.controllers[hand];
	const raySpace = (hand) => controllers[hand] && controllers[hand].raySpace;
	const pointer = (hand) => interactions.getPointer(raySpace(hand));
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
	/** Emulated controller: ray origin at a world point, with a world rotation. */
	function setDevice(hand, world, quat = Q_LEVEL) {
		const d = device(hand);
		const p = player.worldToLocal(world.clone());
		d.position.set(p.x, p.y, p.z);
		const q = quatOf(player).invert().multiply(quat);
		d.quaternion.set(q.x, q.y, q.z, q.w);
	}
	/** Moves the hand so that its palm (or fingertip) stands at a world point. */
	async function anchorTo(hand, which, target, quat = Q_LEVEL) {
		setDevice(hand, target, quat);
		await frames(3);
		for (let i = 0; i < 2; i++) {
			const now = hands[which](hand, new THREE.Vector3());
			if (!now) return false;
			setDevice(hand, posOf(raySpace(hand)).add(target).sub(now), quat);
			await frames(3);
		}
		return true;
	}
	const palmTo = (hand, target, quat) => anchorTo(hand, 'palm', target, quat);
	const tipTo = (hand, target, quat) => anchorTo(hand, 'tip', target, quat);
	async function moveBy(hand, delta, quat = Q_LEVEL) {
		setDevice(hand, posOf(raySpace(hand)).add(delta), quat);
		await frames(3);
	}
	async function aimAt(hand, from, target) {
		const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(from, target, V(0, 1, 0)));
		setDevice(hand, from, q);
		await frames(4);
		return q;
	}
	async function setButton(hand, id, value, n = 3) {
		device(hand).updateButtonValue(id, value);
		await frames(n);
	}
	async function rest(hand) {
		device(hand).updateButtonValue('trigger', 0);
		device(hand).updateButtonValue('squeeze', 0);
		setDevice(hand, V(hand === 'left' ? -0.28 : 0.28, 0.72, -0.12));
		await frames(3);
	}
	function lookDown(deg) {
		const a = (-deg * Math.PI) / 360;
		window.xrdevice.quaternion.set(Math.sin(a), 0, 0, Math.cos(a));
	}
	async function take(name) {
		if (!shot) return;
		await frames(2);
		console.log(`[SHOT_TAKE] ${name}`);
		await until(() => Array.isArray(window.__shotTaken) && window.__shotTaken.includes(name), 8);
	}
	return { pulses, Q_LEVEL, V, device, raySpace, pointer, posOf, quatOf, stubActuators, setDevice, palmTo, tipTo, moveBy, aimAt, setButton, rest, lookDown, take };
}

export function startDevScene(globals, frameHooks, options) {
	const { scene, camera, renderer, player, controllers } = globals;
	const params = options.params || {};
	const query = params.query || {};
	if (query.slice === 'heart') return startHeartSlice(globals, frameHooks, options);
	if (query.slice === 'world') return startWorldSlice(globals, frameHooks, options);
	const only = String(query.only || '')
		.split(',')
		.map((s) => s.trim());
	const opts = { selftest: only.includes('selftest'), shot: !!params.shot, glove: query.glove === 'standin' ? 'standin' : 'art' };
	const started = performance.now();
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;

	const cockpit = scene.getObjectByName('Cockpit_Root');
	const core = startCore({ renderer, scene, camera, player, cockpit });
	const interactions = core.interactions;
	if (!scene.fog) scene.fog = createSceneFog();
	addWorldMixSink((wf, wc, cg, cc) => {
		setWorldMix(wf, wc);
		setCalmMix(cg, cc);
	});
	const light = new THREE.HemisphereLight(0xffffff, 0x8a8f96, 2.4);
	light.name = 'Dev_Hands_Light';
	scene.add(light);

	const events = [];
	const hands = startHands({
		renderer,
		scene,
		camera,
		interactions,
		core,
		// The art's glove; without this line the layer draws its stand-in.
		createGlove: opts.glove === 'art' ? createGlove : undefined,
		onEvent: (e) => {
			events.push(`${e.type}:${e.id || ''}:${e.hand || ''}${e.how ? `:${e.how}` : ''}${e.why ? `:${e.why}` : ''}${e.zone ? `:${e.zone}${e.on === false ? ':off' : ''}` : ''}`);
			if (events.length > 80) events.shift();
		},
	});

	// ── The bench (seat frame: scene coordinates) ─────────────────────────
	const bench = new THREE.Group();
	bench.name = 'Bench_Root';
	scene.add(bench);
	const tray = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.012, 0.26), lambert(0x4b5a6b, 'Bench_TrayMaterial'));
	tray.name = 'Bench_Tray';
	reachPoint(0.33, 0, 0.445, tray.position);
	bench.add(tray);

	const pair = createOnboardingPair(hands, { parent: bench, onDone: () => events.push('onboard:done') });

	const token = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), lambert(0x3c8f9c, 'Grab_TokenMaterial'));
	token.name = 'Grab_Token';
	reachPoint(0.31, 0.14, 0.38, token.position);
	bench.add(token);
	hands.addGrabbable({ id: 'Grab_Token', object: token, radius: 0.045 });

	// The heart is a group (the layer owns its scale); the ball inside swells with the beat.
	const heart = new THREE.Group();
	heart.name = 'Grab_Heart';
	reachPoint(0.33, -0.13, 0.36, heart.position);
	const heartBall = new THREE.Mesh(new THREE.IcosahedronGeometry(0.055, 2), lambert(0xb5443c, 'Grab_HeartMaterial'));
	heartBall.name = 'Grab_Heart_Ball';
	heart.add(heartBall);
	bench.add(heart);
	hands.addGrabbable({ id: 'Grab_Heart', object: heart, radius: 0.06, sticky: true, dock: true });

	const far = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 14), lambert(0xd9a441, 'Grab_FarMaterial', { flatShading: true }));
	far.name = 'Grab_Far';
	far.position.set(0.35, 1.3, -1.6);
	bench.add(far);
	const farHome = { position: far.position.clone(), quaternion: far.quaternion.clone(), space: 'parent' };
	const farStand = standDock(0.55, -10, 14, true);
	let farAtStand = true;
	hands.addGrabbable({ id: 'Grab_Far', object: far, radius: 0.075, dock: farStand, dockDelayS: 0.3 });

	const pokeButton = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), lambert(0xe7d36a, 'Touch_ButtonMaterial'));
	pokeButton.name = 'Touch_Button';
	reachPoint(0.34, 0.21, 0.27, pokeButton.position);
	bench.add(pokeButton);
	let touches = 0;
	hands.addTouchable({
		id: 'Touch_Button',
		object: pokeButton,
		radius: 0.03,
		onTouch: () => {
			touches++;
			farAtStand = !farAtStand;
			hands.setDock('Grab_Far', farAtStand ? farStand : farHome);
			pokeButton.material.color.setHex(farAtStand ? 0xe7d36a : 0x9fd66a);
		},
	});

	// Squeeze bars: trigger and grip of each hand, far enough to read at a glance.
	const bars = {};
	const barRoot = new THREE.Group();
	barRoot.name = 'Dev_Squeeze';
	barRoot.position.set(0, EYE_Y + 0.02, -1.25);
	scene.add(barRoot);
	[
		['left', 'trigger', -0.2, 0x5fcfe0],
		['left', 'grip', -0.15, 0x0e6e7a],
		['right', 'grip', 0.15, 0x0e6e7a],
		['right', 'trigger', 0.2, 0x5fcfe0],
	].forEach(([side, key, x, color]) => {
		const geo = new THREE.BoxGeometry(0.03, 0.2, 0.01);
		geo.translate(0, 0.1, 0);
		const mat = new THREE.MeshBasicMaterial({ color, fog: false, toneMapped: false });
		mat.name = `Dev_Squeeze_${side}_${key}_Material`;
		const bar = new THREE.Mesh(geo, mat);
		bar.name = `Dev_Squeeze_${side}_${key}`;
		bar.position.x = x;
		bar.scale.y = 0.04;
		barRoot.add(bar);
		bars[`${side}.${key}`] = bar;
	});

	// A ray button of the present UI.
	const pw = spanMetres(8, 1.25);
	const ph = spanMetres(5, 1.25);
	const plate = createTargetPlate({ name: 'UI_DevPress', width: pw, height: ph, targets: [{ id: 'UI_DevPress', x: 0, y: 0, w: pw, h: ph }] });
	placeOnShell(plate.mesh, -20, -4, 1.25);
	plate.mesh.userData.uiShell = true;
	(cockpit || scene).add(plate.mesh);
	let uiPresses = 0;
	interactions.registerTarget({
		id: 'UI_DevPress',
		mesh: plate.mesh,
		rect: { x: 0, y: 0, w: pw, h: ph },
		kind: 'press',
		view: { setHover: (on) => plate.setHover('UI_DevPress', on), setPressed: (on) => plate.setPressed('UI_DevPress', on), setProgress: () => {} },
		onPress: () => {
			uiPresses++;
			plate.setState('UI_DevPress', uiPresses % 2 ? 'chosen' : 'idle');
		},
	});

	// ── Per frame ────────────────────────────────────────────────────────
	let beatT = BEAT_S * 0.5;
	let swell = 0;
	frameHooks.push((delta) => {
		updateCore(delta);
		for (const side of ['left', 'right']) {
			const sq = hands.squeeze(side);
			bars[`${side}.trigger`].scale.y = 0.04 + sq.trigger;
			bars[`${side}.grip`].scale.y = 0.04 + sq.grip;
		}
		// The heartbeat in the hand that holds the heart, with its seen twin (UI-72).
		const holder = hands.holderOf('Grab_Heart');
		if (holder && !getSessionState().calm) {
			beatT += delta;
			if (beatT >= BEAT_S) {
				beatT -= BEAT_S;
				hands.heartbeat(holder, 1);
				swell = 1;
			}
		} else beatT = BEAT_S * 0.5;
		swell = Math.max(0, swell - delta * 4);
		heartBall.scale.setScalar(1 + 0.07 * swell);
		const run = waiters.splice(0, waiters.length);
		for (let i = 0; i < run.length; i++) run[i]();
	});

	// ── Reach rows (UI-70, for E and E - 0.10) ────────────────────────────
	function reachRows() {
		const rows = [];
		const add = (id, object, radius) => {
			const p = object.getWorldPosition(new THREE.Vector3());
			rows.push({ id, ...reachCheck(p), withSlack: reachCheck(p, radius + HANDS.nearM).ok });
		};
		add('Onboard_Ball', pair.ball, 0.04);
		add('Onboard_Ring', pair.ring, 0.075);
		add('Grab_Token', token, 0.045);
		add('Grab_Heart', heart, 0.06);
		add('Touch_Button', pokeButton, 0.03);
		return rows;
	}
	const reachAtStart = reachRows();

	// ── Selftest (emulated XR) ───────────────────────────────────────────
	const results = [];
	let status = opts.selftest ? 'waiting' : 'off';
	const check = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
	const D = createDriver({ player, controllers, interactions, hands, shot: opts.shot });
	const { pulses, V, device, raySpace, pointer, posOf, quatOf, stubActuators, setDevice, palmTo, tipTo, moveBy, aimAt, setButton, rest, lookDown, take } = D;
	const gr = (id) => hands.getGrabbable(id);
	const st = () => hands.status();

	async function run() {
		status = 'running';
		await until(() => controllers.left && controllers.right && getPlacement().placed && getPlacement().phase === 'idle', 10);
		await frames(10);
		stubActuators();
		lookDown(38);
		await rest('left');
		await rest('right');
		await frames(4);

		// 0 The layer is on: hands tracked by handedness, gloves on, controller models hidden.
		const s0 = st();
		const gloveOn = (hand) => {
			const grip = controllers[hand].gripSpace;
			return grip.children.some((c) => /^Hand_/.test(c.name) && c.visible) && grip.children.every((c) => c.motionController === undefined || !c.visible);
		};
		check('layer: both hands tracked by handedness, gloves on the grip spaces, controller models hidden', s0.hands.left.tracked && s0.hands.right.tracked && gloveOn('left') && gloveOn('right'), s0.hands);
		check('reach: every near object inside the UI-70 box for the eye at E and at E - 0.10', reachAtStart.every((r) => r.ok), reachAtStart);

		// 1 Onboarding: take the glowing ball (GRIP, right hand), put it in the ring (a snap zone).
		const ball = posOf(pair.ball);
		await palmTo('right', ball.clone().add(V(0.02, 0, 0.065)));
		const p1 = pointer('right');
		check('near: the ball lights up beside the palm; that hand has no ray (pointer suppressed)', st().hands.right.lit === 'Onboard_Ball' && st().hands.right.litHow === 'near' && p1.suppressed === 1 && !p1.ray.visible, { hand: st().hands.right, suppressed: p1.suppressed });
		await take('1-near');
		await setButton('right', 'squeeze', 1);
		check('grab (grip): the ball is held by the right hand', hands.holderOf('Onboard_Ball') === 'right' && hands.heldBy('right') === 'Onboard_Ball', st().grabbables);
		const r1 = hands.reach();
		check('reach: the first near grab is recorded against the head', r1.n === 1 && r1.first.hand === 'right' && r1.first.front > 0.05 && r1.first.front < 0.45 && r1.first.below > 0.1 && r1.first.below < 0.6, st().reach);
		const off0 = posOf(pair.ball).sub(hands.palm('right', V(0, 0, 0)));
		await moveBy('right', V(-0.06, 0.05, -0.02));
		const off1 = posOf(pair.ball).sub(hands.palm('right', V(0, 0, 0)));
		check('grab: the object follows the hand and keeps its grab offset', off0.distanceTo(off1) < 0.001, `offset changed by ${round(off0.distanceTo(off1) * 1000, 100)} mm`);
		await palmTo('right', posOf(pair.ring).add(off0.clone().negate()));
		check('zone: the carried ball lights the ring', st().hands.right.zone === 'Onboard_Ring', st().hands.right);
		await take('2-carry');
		await setButton('right', 'squeeze', 0, 2);
		await until(() => gr('Onboard_Ball').state === 'idle', 3);
		check('zone: let go, it snaps into the ring (no precise placement) and the pair is done', pair.done && gr('Onboard_Ball').zone && posOf(pair.ball).distanceTo(posOf(pair.ring)) < 0.002, { done: pair.done, mm: round(posOf(pair.ball).distanceTo(posOf(pair.ring)) * 1000, 10) });
		await rest('right');

		// 2 A plain grabbable: let go, it STAYS where it was left.
		await palmTo('right', posOf(token).add(V(0, 0, 0.07)));
		await setButton('right', 'squeeze', 1);
		await moveBy('right', V(-0.05, 0.07, 0.0));
		const q30 = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 6);
		const qa = quatOf(token);
		await moveBy('right', V(0, 0, 0), q30);
		check('grab: the object turns with the hand', Math.abs(qa.angleTo(quatOf(token)) - Math.PI / 6) < 0.02, `turned ${round((qa.angleTo(quatOf(token)) * 180) / Math.PI, 10)} deg`);
		await take('3-held');
		await setButton('right', 'squeeze', 0);
		const left = posOf(token);
		await rest('right');
		await frames(45);
		check('release: no dock, it stays floating where it was left', gr('Grab_Token').state === 'float' && posOf(token).distanceTo(left) < 0.0005 && hands.holderOf('Grab_Token') === null, { state: gr('Grab_Token').state, mm: round(posOf(token).distanceTo(left) * 1000, 100) });

		// 3 STICKY with a dock (TRIGGER, left hand): stays in the hand with the button open, the next press lets go, it eases home.
		const home = posOf(heart);
		const presses0 = uiPresses;
		await palmTo('left', home.clone().add(V(0, 0, 0.085)));
		await setButton('left', 'trigger', 1);
		check('grab (trigger): the heart is held by the left hand; the trigger pressed nothing of the UI', hands.holderOf('Grab_Heart') === 'left' && uiPresses === presses0 && interactions.getStats().missed === 0, { holder: hands.holderOf('Grab_Heart'), missed: interactions.getStats().missed });
		await setButton('left', 'trigger', 0);
		await moveBy('left', V(0.05, 0.06, 0.02));
		check('sticky: it stays in the hand with the button open', hands.holderOf('Grab_Heart') === 'left' && posOf(heart).distanceTo(home) > 0.05, st().hands.left);
		await until(() => pulses.left.filter((p) => p[0] === 0.9).length >= 2, 5);
		const beat = pulses.left.map((p) => p[0]);
		const lubDub = beat.findIndex((v, i) => v === 0.9 && beat[i + 1] === 0.55 && beat[i + 2] === 0.9) >= 0;
		check('haptics: a lub-dub in the hand that holds the heart (0.9 then 0.55, again 0.9), none in the other hand', lubDub && pulses.right.every((p) => p[0] !== 0.9), { left: pulses.left.slice(-6), right: pulses.right.slice(-3) });
		await take('4-sticky');
		await setButton('left', 'trigger', 1);
		check('sticky: the next press lets it go', hands.holderOf('Grab_Heart') === null && gr('Grab_Heart').state === 'float', gr('Grab_Heart').state);
		await setButton('left', 'trigger', 0);
		await rest('left');
		const docked = await until(() => gr('Grab_Heart').state === 'idle', 4);
		check('dock: it eases back to its dock', docked && posOf(heart).distanceTo(home) < 0.001, { mm: round(posOf(heart).distanceTo(home) * 1000, 100) });

		// 4 PULL: aim, it lights, a press makes it fly to the hand; let go: it eases to the stand; there a press TURNS it.
		lookDown(14);
		const farHomeWorld = posOf(far);
		const hand0 = V(0.3, 0.86, -0.2); // beside the bench: clear of the token and the poke button
		await aimAt('right', hand0, farHomeWorld);
		const p4 = pointer('right');
		check('pull: the far object lights up in the cone; the ray stays, the trigger is withheld', st().hands.right.lit === 'Grab_Far' && st().hands.right.litHow === 'pull' && p4.suppressed === 2 && p4.ray.visible, { hand: st().hands.right, suppressed: p4.suppressed });
		await take('5-aim');
		const t0 = performance.now();
		device('right').updateButtonValue('trigger', 1);
		await until(() => gr('Grab_Far').state === 'pull', 2);
		await frames(5);
		const mid = posOf(far);
		await take('6-flight');
		const arrived = await until(() => hands.holderOf('Grab_Far') === 'right', 4);
		const palm4 = hands.palm('right', V(0, 0, 0));
		check('pull: it flies to the hand and is held there', arrived && posOf(far).distanceTo(palm4) < 0.075 + HANDS.holdGapM + 0.03 && mid.distanceTo(farHomeWorld) > 0.02, { ms: Math.round(performance.now() - t0), toPalmMm: round(posOf(far).distanceTo(palm4) * 1000, 10) });
		await take('7-arrived');
		await setButton('right', 'trigger', 0);
		const stood = await until(() => gr('Grab_Far').state === 'idle' && gr('Grab_Far').atDock, 4);
		const eye = V(0, EYE_Y, 0);
		check('stand: let go, it eases to the stand 0.5-0.6 m from the eye (looking closely)', stood && posOf(far).distanceTo(eye) > 0.5 && posOf(far).distanceTo(eye) < 0.6, { m: round(posOf(far).distanceTo(eye)) });
		await aimAt('right', hand0, posOf(far));
		check('turn: on the stand the object lights as "turn"', st().hands.right.lit === 'Grab_Far' && st().hands.right.litHow === 'turn', st().hands.right);
		const qf = quatOf(far);
		const pf = posOf(far);
		const aimQ = quatOf(raySpace('right'));
		await setButton('right', 'squeeze', 1);
		const q40 = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), (40 * Math.PI) / 180).multiply(aimQ);
		setDevice('right', hand0, q40);
		await frames(4);
		check('turn: it turns in place with the hand (40 deg), it does not come to the hand', gr('Grab_Far').state === 'turn' && Math.abs(qf.angleTo(quatOf(far)) - (40 * Math.PI) / 180) < 0.03 && posOf(far).distanceTo(pf) < 0.0005, { deg: round((qf.angleTo(quatOf(far)) * 180) / Math.PI, 10), movedMm: round(posOf(far).distanceTo(pf) * 1000, 100) });
		await take('8-turn');
		await setButton('right', 'squeeze', 0);
		check('turn: let go, it rests on the stand', gr('Grab_Far').state === 'idle' && gr('Grab_Far').atDock, gr('Grab_Far').state);
		await rest('right');

		// 5 SQUEEZE: analog values, below the closing threshold nothing is taken.
		await setButton('left', 'trigger', 0.3);
		await setButton('left', 'squeeze', 0.25);
		await setButton('right', 'trigger', 0.8);
		const sl = hands.squeeze('left');
		const sr = hands.squeeze('right');
		check('squeeze: the analog trigger and grip values are read every frame', Math.abs(sl.trigger - 0.3) < 0.01 && Math.abs(sl.grip - 0.25) < 0.01 && Math.abs(sr.trigger - 0.8) < 0.01 && Math.abs(sr.max - 0.8) < 0.01 && sl.tracked && !hands.heldBy('left') && !hands.heldBy('right'), { left: { ...sl }, right: { ...sr } });
		await rest('left');
		await rest('right');

		// 6 POKE: the fingertip enters the button once; it must leave before it can fire again; a curled finger does not poke.
		lookDown(38);
		const b = posOf(pokeButton);
		const before = touches;
		await tipTo('right', b.clone().add(V(0, 0, 0.1)));
		await tipTo('right', b.clone().add(V(0, 0, 0.02)));
		const once = touches - before;
		await frames(20);
		const stay = touches - before;
		await take('9-poke');
		await tipTo('right', b.clone().add(V(0, 0, 0.1)));
		const wentHome = await until(() => gr('Grab_Far').state === 'idle' && posOf(far).distanceTo(farHomeWorld) < 0.002, 5);
		await frames(Math.ceil(HANDS.touchDebounceS * 60) + 6);
		await tipTo('right', b.clone().add(V(0, 0, 0.02)));
		const twice = touches - before;
		await tipTo('right', b.clone().add(V(0, 0, 0.1)));
		await frames(Math.ceil(HANDS.touchDebounceS * 60) + 6);
		await setButton('right', 'trigger', 0.9);
		await tipTo('right', b.clone().add(V(0, 0, 0.02)));
		const curled = touches - before;
		await setButton('right', 'trigger', 0, 6);
		const uncurled = touches - before;
		await tipTo('right', b.clone().add(V(0, 0, 0.1)));
		check('poke: fires once on entering, not while inside, again after leaving; not with the trigger pulled, nor when it opens inside', once === 1 && stay === 1 && twice === 2 && curled === 2 && uncurled === 2, { once, stay, twice, curled, uncurled });
		const backOnStand = await until(() => gr('Grab_Far').state === 'idle' && gr('Grab_Far').atDock && posOf(far).distanceTo(eye) < 0.6, 5);
		check('setDock: the first poke sent the far object home (its size back), the second back to the stand', wentHome && backOnStand && farAtStand, { wentHome, backOnStand, farAtStand, state: gr('Grab_Far').state });
		await rest('right');

		// 7 Haptics by call.
		const nr = pulses.right.length;
		const okPulse = hands.pulse('right', 0.5, 40);
		const nl = pulses.left.length;
		const okBeat = hands.heartbeat('left', 0.5);
		await until(() => pulses.left.length >= nl + 2, 2);
		const dubGapS = pulses.left.length >= nl + 2 ? (pulses.left[nl + 1][2] - pulses.left[nl][2]) / 1000 : null;
		check(`haptics: pulse(hand) and heartbeat(hand, strength) reach that hand (lub now, dub ${HANDS.beatGapS} s later as the heard beat's, scaled)`, okPulse && okBeat && pulses.right.length === nr + 1 && pulses.left[nl][0] === 0.45 && pulses.left[nl + 1][0] === 0.28 && dubGapS !== null && Math.abs(dubGapS - HANDS.beatGapS) < 0.08, { right: pulses.right.slice(nr), left: pulses.left.slice(nl), dubGapS: dubGapS === null ? null : round(dubGapS, 100) });

		// 8 CALM: nothing can be grabbed; a held object is let go and stays where it is; the thumb still pauses.
		await palmTo('right', posOf(token).add(V(0, 0, 0.07)));
		await setButton('right', 'squeeze', 1);
		await moveBy('right', V(0.02, 0.03, 0));
		const held8 = hands.holderOf('Grab_Token') === 'right';
		await setButton('right', 'a-button', 1);
		await setButton('right', 'a-button', 0);
		const calm = await until(() => getSessionState().calm, 2);
		const at8 = posOf(token);
		await moveBy('right', V(-0.08, 0.05, 0));
		await frames(10);
		check('calm: the thumb button of a hand that holds something still enters the calm view', held8 && calm, getSessionState().mode);
		check('calm: the held object is let go and stays where it is', hands.holderOf('Grab_Token') === null && posOf(token).distanceTo(at8) < 0.0005 && gr('Grab_Token').state === 'float', { state: gr('Grab_Token').state, mm: round(posOf(token).distanceTo(at8) * 1000, 100) });
		await setButton('right', 'squeeze', 0);
		await palmTo('left', posOf(heart).add(V(0, 0, 0.085)));
		await setButton('left', 'trigger', 1);
		const p8 = pointer('left');
		check('calm: nothing lights, nothing can be grabbed, no pulse; the ray is back for the calm panel', hands.holderOf('Grab_Heart') === null && !st().hands.left.lit && hands.pulse('left', 0.5, 40) === false && p8.suppressed === 0, { hand: st().hands.left, suppressed: p8.suppressed });
		await take('10-calm');
		await setButton('left', 'trigger', 0);
		const rowCalm = handsAuditRows();
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		await frames(6);
		await setButton('left', 'trigger', 1);
		check('calm: after "continue" a grab works again', hands.holderOf('Grab_Heart') === 'left', st().hands.left);
		await setButton('left', 'trigger', 0);
		await setButton('left', 'trigger', 1);
		await setButton('left', 'trigger', 0);
		await rest('left');
		await rest('right');

		// 9 ONE HAND is enough.
		device('left').connected = false;
		await until(() => !st().hands.left.tracked, 3);
		await palmTo('right', posOf(token).add(V(0, 0, 0.07)));
		await setButton('right', 'trigger', 1);
		const alone = hands.holderOf('Grab_Token') === 'right' && !st().hands.left.tracked;
		await setButton('right', 'trigger', 0);
		device('left').connected = true;
		const back = await until(() => st().hands.left.tracked, 4);
		check('one hand: with the left controller gone the right hand alone grabs; the left comes back', alone && back, st().hands);
		await rest('right');
		await rest('left');

		// 10 The ray UI still works beside the layer.
		const plateAt = posOf(plate.mesh);
		const u0 = uiPresses;
		// From beside the body: a hand that rests beside a grabbable has no ray (near wins).
		await aimAt('left', V(-0.3, 0.8, -0.1), plateAt);
		const p10 = pointer('left');
		const hover = p10.hover && p10.hover.id === 'UI_DevPress' && p10.suppressed === 0 && p10.ray.visible;
		await setButton('left', 'trigger', 1);
		await setButton('left', 'trigger', 0);
		check('ray UI: a far target is aimed at and pressed with the trigger as before', hover && uiPresses === u0 + 1, { hover: !!hover, presses: uiPresses - u0 });
		await rest('left');

		// 10b A zone is free again when its object is taken back DURING the
		// snap (the layer's `lift`; found with slice C's chips).
		const chip = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), lambert(0x5fcfe0, 'Dev_ChipMaterial'));
		chip.name = 'Dev_Chip';
		reachPoint(0.3, 0.1, 0.34, chip.position);
		const slot = new THREE.Object3D();
		slot.name = 'Dev_Slot';
		reachPoint(0.3, -0.04, 0.3, slot.position);
		scene.add(chip, slot);
		// (The bench's own things stand aside meanwhile: nothing else is in reach.)
		bench.position.y -= 1;
		hands.addGrabbable({ id: 'Dev_Chip', object: chip, radius: 0.035 });
		hands.addZone({ id: 'Dev_Slot', object: slot, radius: 0.06, accepts: ['Dev_Chip'] });
		const holds = () => st().zones.find((z) => z.id === 'Dev_Slot').holds;
		await rest('right');
		await palmTo('right', posOf(chip).add(V(0.02, 0, 0.06)));
		await setButton('right', 'squeeze', 1);
		const chipOff = posOf(chip).sub(hands.palm('right', V(0, 0, 0)));
		await palmTo('right', posOf(slot).sub(chipOff).add(V(0.03, 0, 0)));
		const overSlot = st().hands.right.zone === 'Dev_Slot';
		device('right').updateButtonValue('squeeze', 0);
		await frames(3);
		const snapping = gr('Dev_Chip').state === 'dock' && holds() === 'Dev_Chip';
		device('right').updateButtonValue('squeeze', 1);
		await frames(4);
		const backInHand = hands.holderOf('Dev_Chip') === 'right';
		const freed = holds() === null;
		await setButton('right', 'squeeze', 0, 2);
		await until(() => gr('Dev_Chip').state === 'idle', 3);
		check('zone: an object taken back DURING its snap frees the zone, which then accepts it again', overSlot && snapping && backInHand && freed && !!gr('Dev_Chip').zone && holds() === 'Dev_Chip', { overSlot, snapping, backInHand, freed, zone: gr('Dev_Chip').zone ? gr('Dev_Chip').zone.id : null, holds: holds() });
		hands.removeGrabbable('Dev_Chip');
		hands.removeZone('Dev_Slot');
		scene.remove(chip, slot);
		await rest('right');
		bench.position.y += 1;
		await frames(3);

		// 11 The audit rows.
		const counts = st().counts;
		check('counts: grabs, a pull, a turn, a drop, docks, touches and pulses all happened', counts.grabs >= 5 && counts.pulls >= 1 && counts.turns >= 1 && counts.drops >= 1 && counts.docks >= 2 && counts.touches >= 2 && counts.pulses > 0, counts);
		const noLayer = handsAuditRows(null);
		check('audit: without a layer the row is `no-grab` and it passes (nothing hit-testable nearer than 0.5 m)', noLayer[0].id === 'no-grab' && noLayer[0].pass, noLayer[0].detail);
		check('audit: in the calm state the live look of `hands-layer` found nothing held or lit', rowCalm[0].id === 'hands-layer' && !/still holds/.test(rowCalm[0].detail), rowCalm[0].detail);
		lookDown(38);
		await frames(6);
	}

	let finish = null;
	const done = new Promise((resolve) => (finish = resolve));
	function end(state) {
		status = state;
		const failed = results.filter((r) => !r.pass);
		hands.setSelftest({ status, pass: status === 'done' && results.length > 0 && failed.length === 0, failed, results });
		finish(true);
	}
	if (opts.selftest) {
		const wantXr = new URLSearchParams(location.search).has('xr');
		if (!wantXr) {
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
	} else finish(true);

	const ready = (async () => {
		try {
			await renderer.compileAsync(scene, camera);
		} catch {
			renderer.compile(scene, camera);
		}
		return true;
	})();

	const report = { name: 'hands', options: opts };
	Object.defineProperties(report, {
		sinceStartMs: { enumerable: true, get: () => Math.round(performance.now() - started) },
		selftest: { enumerable: true, get: () => ({ status, pass: status === 'done' && results.length > 0 && results.every((r) => r.pass), failed: results.filter((r) => !r.pass), checks: results.length, results }) },
		hands: { enumerable: true, get: () => hands.status() },
		reach: { enumerable: true, get: () => ({ box: reachAtStart, measured: hands.status().reach }) },
		haptics: { enumerable: true, get: () => ({ requested: getHapticCounts(), received: { left: pulses.left.length, right: pulses.right.length } }) },
		ui: { enumerable: true, get: () => ({ presses: uiPresses, touches, interactions: interactions.getStats(), fades: getFadeLog().slice(-4) }) },
		events: { enumerable: true, get: () => events.slice(-40) },
	});
	return { ready, done, report: () => report, auditRows: () => handsAuditRows() };
}

// ── Slices B and C on the real route V world ────────────────────────────

function startWorldSlice(globals, frameHooks, options) {
	const { scene, camera, renderer, player, controllers } = globals;
	const params = options.params || {};
	const query = params.query || {};
	const selftest = String(query.only || '').split(',').includes('selftest');
	const started = performance.now();
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;
	const cockpit = scene.getObjectByName('Cockpit_Root');
	for (const n of ['Cockpit_Frame', 'Cockpit_Console', 'Cockpit_Lamp']) {
		const o = cockpit && cockpit.getObjectByName(n);
		if (o) o.visible = false;
	}
	const core = startCore({ renderer, scene, camera, player, cockpit });
	const interactions = core.interactions;
	if (!scene.fog) scene.fog = createSceneFog();
	addWorldMixSink((wf, wc, cg, cc) => {
		setWorldMix(wf, wc);
		setCalmMix(cg, cc);
	});
	// The stage and the world exactly as src/scenes/lesson-app.js and
	// u02-lesson.js build them for `?preview=1&u02=1&hands=1`; no lesson.
	const stage = createStage({ scene, interactions, cockpit, ...u02StageOptions() });
	const events = [];
	stage.setEmitter((e) => {
		events.push(e);
		if (events.length > 300) events.shift();
		return false;
	});
	let world = null;
	let hands = null;
	let cutRoot = null;
	/** Frames in which the section itself was drawn at L3 while watched. */
	let watch = false;
	let sectionSeen = 0;
	frameHooks.push((delta) => {
		updateCore(delta);
		stage.update(delta, performance.now() / 1000);
		if (world) world.update(delta);
		stage.endFrame();
		if (watch && world.place === 'L3' && cutRoot.visible) sectionSeen++;
		const run = waiters.splice(0, waiters.length);
		for (let i = 0; i < run.length; i++) run[i]();
	});
	const ready = createU02World({ scene, stage, interactions, cockpit, camera, renderer, route: 'main', search: '?preview=1&u02=1&hands=1' })
		.then((w) => {
			world = w;
			hands = w.hands.layer;
			cutRoot = scene.getObjectByName('U02_CutawayWorld');
			return renderer.compileAsync ? renderer.compileAsync(scene, camera).then(() => true) : true;
		})
		.catch((err) => {
			console.error('[PAGE_ERROR] dev=hands slice=world: the world could not be built:', err);
			return false;
		});

	const results = [];
	let part = 'rescue';
	let status = selftest ? 'waiting' : 'off';
	const check = (name, pass, detail = '') => results.push({ part, name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
	const D = createDriver({ player, controllers, interactions, hands: { palm: (h, out) => hands.palm(h, out), tip: (h, out) => hands.tip(h, out) }, shot: !!params.shot });
	const { V, device, raySpace, posOf, quatOf, stubActuators, setDevice, palmTo, tipTo, setButton, rest, lookDown, take } = D;
	const strip = () => (stage.stripContent ? stage.stripContent.values : null);
	const seen = (type, what, from = 0) => events.slice(from).some((e) => e.type === type && e.what === what);
	const hintNow = () => world.hands.status().hint;
	/** The hand moved by `delta` in `steps` frames (a stroke, not a jump). */
	async function slide(hand, delta, steps = 10) {
		const from = posOf(raySpace(hand));
		for (let i = 1; i <= steps; i++) {
			setDevice(hand, from.clone().addScaledVector(delta, i / steps));
			await frames(1);
		}
		await frames(2);
	}

	async function run() {
		status = 'running';
		await until(() => world && controllers.left && controllers.right && getPlacement().placed && getPlacement().phase === 'idle', 40);
		await frames(10);
		stubActuators();
		lookDown(34);
		const R = world.hands.rescue;
		const T = world.hands.twin;
		const lever = world.cut.lever;
		const story = world.cut.story;
		const SHORT = STRINGS['STRIP.fld.time.7'];
		// ONE HAND: the left controller is away for the whole run.
		device('left').connected = false;
		await until(() => !hands.status().hands.left.tracked, 3);
		await rest('right');

		// 0 The place: only at the section.
		await world.showBody();
		const refused = R.enter({ waitMinutes: 0 });
		check('rescue: enter() is refused away from the section (L3)', refused === false && !R.active, { place: world.place });
		await world.goTo('L3');
		await until(() => world.place === 'L3' && cutRoot.visible, 8);
		await frames(20);
		// The lesson's W7 lever stands there (hands=0 path); the rescue takes its place.
		world.cut.holdTool('wire');
		lever.show(true);
		await frames(4);
		const leverShown = lever.status().visible;
		const e0 = events.length;
		const entered = R.enter({ waitMinutes: 0 });
		await frames(6);
		check('rescue: enter() at L3 makes the world\'s section blocked by itself (tear, clot, no tool, state "blocked"), the strip clock «Товчилсон», the W7 lever away, saved 50 from the first frame', entered && R.active && R.step === 'call' && world.cut.state === 'blocked' && story.tear >= 1 && story.fill >= 1 && story.tools.hold.value === 0 && !world.cut.flowBack && strip()[2] === SHORT && leverShown && !lever.status().visible && R.result.saved === 50, { state: world.cut.state, tear: story.tear, fill: story.fill, strip: strip(), lever: lever.status().visible, saved: R.result.saved });
		lever.show(true);
		await frames(3);
		check('rescue: a lever shown while the slice is active is away again within a frame (the W7 lever never beside the tools)', !lever.status().visible, lever.status().visible);

		// 1 THE CALL: the hint names the next key; 1-0-3 with the fingertip.
		world.hands.hint('call', 2);
		await frames(40);
		const h1 = hintNow();
		check('hint call: the ring at the next key, a pointing ghost hand on it', h1.form === 'r-poke' && !!h1.ring && !!h1.ghost && h1.ghost.where === 'r-poke', h1);
		await take('w1-call-hint');
		world.hands.hint('call', 0);
		for (let i = 0; i < 6 && R.step === 'call'; i++) {
			const a = R.target();
			if (!a) break;
			const c = posOf(a.object);
			const n = V(0, 0, 1).applyQuaternion(quatOf(a.object));
			await tipTo('right', c.clone().addScaledVector(n, 0.1));
			await tipTo('right', c.clone().addScaledVector(n, 0.004));
			await frames(4);
			await tipTo('right', c.clone().addScaledVector(n, 0.1));
			await frames(24);
		}
		const toWire = await until(() => R.step === 'wire', 4);
		check('call: the keys poked in the number\'s order make the call (events through stage.emit, flag `called`), then the wire handle stands on the tray', toWire && R.called && !R.across && seen('hands', 'call-key', e0) && seen('hands', 'called', e0), { step: R.step, called: R.called });

		// 2 THE WIRE: take the torquer, push it in strokes.
		const P = R.module.parts;
		await palmTo('right', posOf(P.handle.grip).add(V(0, 0.03, 0.03)));
		world.hands.hint('wire', 2);
		await frames(30);
		const h2a = hintNow().form;
		await setButton('right', 'trigger', 1);
		await setButton('right', 'trigger', 0);
		world.hands.hint('push', 2);
		await frames(30);
		const h2b = hintNow();
		check('hint wire / push: "take" at the handle, then "push" (a fist that slides along the rail) once it is in the hand', h2a === 'r-take' && h2b.form === 'r-push' && !!h2b.ghost, { before: h2a, after: h2b.form, ghost: h2b.ghost });
		await take('w2-wire-hint');
		world.hands.hint('push', 0);
		const w0 = R.status().wire;
		const railM = w0.strokesNeeded > 0 ? w0.acrossM / w0.strokesNeeded : 0.2;
		for (let i = 0; i < 14 && R.step === 'wire'; i++) {
			await slide('right', V(railM, 0, 0));
			if (R.step !== 'wire') break;
			await slide('right', V(-railM, 0, 0));
		}
		const toBalloon = await until(() => R.step === 'balloon', 8);
		check('wire: pushed in strokes the wire crosses the clot on the world\'s section (the story\'s tools >= 1), flag `across`, then the inflator stands on the tray', toBalloon && R.across && !R.stent && story.tools.hold.value >= 1 && seen('hands', 'wire-across', e0), { step: R.step, toolsV: story.tools.hold.value, strokes: R.status().wire.strokes });

		// 3 THE BALLOON: take it, squeeze the needle into the band, let go.
		world.hands.hint('pump', 1);
		await frames(20);
		const h3p = hintNow().form;
		await palmTo('right', posOf(P.inflator.grip).add(V(0, 0.01, 0.05)));
		await setButton('right', 'squeeze', 1);
		await until(() => hands.holderOf('Rescue_Inflator') === 'right', 3);
		await setButton('right', 'squeeze', 0, 6);
		world.hands.hint('squeeze', 2);
		await frames(30);
		const h3a = hintNow();
		await take('w3-balloon-hint');
		await setButton('right', 'trigger', 0.72, 4);
		const opened = await until(() => R.stent, 14);
		world.hands.hint('release', 1);
		await frames(10);
		const h3b = hintNow().form;
		world.hands.hint('balloon', 1);
		await frames(4);
		const h3c = hintNow().form;
		world.hands.hint('balloon', 0);
		check('hint pump / squeeze / release (and "balloon" for all three): "take" at the inflator, "squeeze" beside the holding hand, "let go" once the stent is open', h3p === 'r-take' && h3a.form === 'r-squeeze' && !!h3a.ghost && h3a.ghost.where === 'hand' && h3b === 'r-open' && h3c === 'r-open', { pump: h3p, squeeze: h3a.form, ghost: h3a.ghost, release: h3b, balloon: h3c });
		check('balloon: the needle in the band for the hold opens the stent (the story\'s tools at 3, flag `stent`); the flow is not back while the hand squeezes; the strip still «Товчилсон»', opened && story.tools.hold.value >= 2.99 && !world.cut.flowBack && strip()[2] === SHORT && seen('hands', 'stent-open', e0), { toolsV: story.tools.hold.value, strip: strip() });
		await setButton('right', 'trigger', 0, 4);
		const back = await until(() => world.cut.flowBack, 14);
		const finished = await until(() => R.done, 8);
		await frames(10);
		check('flow back: the hand lets go, the story brings the flow back and the WORLD follows: `cut.flowBack`, state "restored", its `section` flow-back event, the strip clock no longer «Товчилсон»; the slice is done with the call\'s result', back && finished && world.cut.state === 'restored' && seen('section', 'flow-back', e0) && seen('hands', 'flow-back', e0) && seen('hands', 'rescue-done', e0) && strip()[2] !== SHORT && R.result.saved === 50 && R.called && R.across && R.stent, { state: world.cut.state, strip: strip(), result: { saved: R.result.saved, savedClass: R.result.savedClass } });
		check('one hand: the whole rescue was done with the right hand alone', !hands.status().hands.left.tracked, hands.status().hands.left);
		lookDown(8);
		await frames(4);
		await take('w4-flow-back');
		lookDown(34);

		// 4 The replay after a two-hour wait, and "Skip step".
		await rest('right');
		R.leave();
		const e1 = events.length;
		const again = R.enter({ waitMinutes: 120 });
		await frames(6);
		check('replay: enter() again takes the tools out and blocks the same section (the world\'s `flowBack` false again, state "blocked", «Товчилсон»); the result is the call\'s (saved 15 after 120 min)', again && R.step === 'call' && !R.called && !world.cut.flowBack && world.cut.state === 'blocked' && story.tools.hold.value === 0 && story.fill >= 1 && strip()[2] === SHORT && R.result.saved === 15, { state: world.cut.state, flowBack: world.cut.flowBack, saved: R.result.saved, strip: strip() });
		const skipped = R.skip();
		const backAgain = await until(() => world.cut.flowBack && world.cut.state === 'restored', 4);
		check('skip: the section is reopened at once and the world follows (flow back, "restored", its `section` event, the strip); done, every flag set, the call\'s result stands', skipped && backAgain && R.done && R.called && R.across && R.stent && seen('section', 'flow-back', e1) && seen('hands', 'rescue-done', e1) && strip()[2] !== SHORT && R.result.saved === 15, { state: world.cut.state, strip: strip() });
		R.leave();
		const idleSkip = R.skip();
		await until(() => world.cut.flowBack, 4);
		check('skip without enter(): it enters by itself at the section, reopens it and is done', idleSkip && R.done && world.cut.flowBack, { active: R.active });
		R.enter({ waitMinutes: 0 });
		await frames(4);
		await world.goTo('L2');
		await frames(6);
		check('leaving the section puts the slice away by itself', !R.active && world.place === 'L2', { active: R.active, place: world.place });

		// ── Slice C: the twin lab in the section's place ──
		part = 'twin';
		const e2 = events.length;
		sectionSeen = 0;
		watch = true;
		// The lesson's way: enter() inside the covered frame of its own level change.
		let inLab = null;
		await world.goTo('L3', { onSwap: () => (inLab = T.enter({ pull: false })) });
		watch = false;
		await frames(8);
		const lab = scene.getObjectByName('Twin_Root');
		check('twin: enter() inside the covered frame of a level change is at once (true, no fade of its own): at L3 with the lab in the section\'s place, the section never drawn, the handle held back, the lever and the dials away', inLab === true && T.active && T.phase === 'setup' && world.place === 'L3' && !cutRoot.visible && sectionSeen === 0 && !!lab && lab.visible && !lever.status().visible && T.status().pullAllowed === false, { inLab, place: world.place, sectionSeen, phase: T.phase });
		world.hands.hint('chip', 2);
		await frames(30);
		const hChip = hintNow();
		world.hands.hint('pull', 1);
		await frames(6);
		const hHeld = hintNow().form;
		check('twin: the strip is the lab\'s own (its magnification and scale, the clock «Зогссон»), no note of the hidden section; the rescue cannot be entered there', strip()[0] === magValue(50) && strip()[1] === scaleValue(50) && strip()[2] === STRINGS['STRIP.fld.time.1'] && stage.stripContent.note === '' && R.enter({}) === false, { strip: strip(), note: stage.stripContent.note });
		T.setPullAllowed(true);
		const allowed = T.status().pullAllowed === true;
		await frames(6);
		const hPull = hintNow();
		world.hands.hint('pull', 0);
		check('hint chip / pull: a chip in the pool is marked with a ghost hand closing on it; the handle is marked only once the lesson has freed it', hChip.form === 'r-take' && !!hChip.ghost && hHeld === null && hPull.form === 'r-take' && !!hPull.ring, { chip: hChip.form, held: hHeld, pull: hPull.form });
		T.skip();
		await frames(12);
		const r = T.result;
		check('twin: setPullAllowed(true) frees the handle; skip() gives a finished run (a count for each twin, never 0 or 100), `done`, the `result` event through stage.emit; the strip clock is no longer «Зогссон»', allowed && T.done && r.kA > 0 && r.kA < 100 && r.kB > 0 && r.kB < 100 && seen('hands', 'result', e2) && strip()[2] !== STRINGS['STRIP.fld.time.1'], { kA: r.kA, kB: r.kB, hA: r.hA, hB: r.hB, strip: strip() });
		lookDown(8);
		await frames(4);
		await take('w5-twin');
		lookDown(34);
		const leaving = T.leave();
		const out = await leaving;
		await frames(8);
		check('twin: leave() in view is ONE fade of its own back to the section (a promise; lab off, section drawn, the section\'s own strip)', typeof leaving.then === 'function' && out === true && !T.active && cutRoot.visible && !lab.visible && strip()[0] !== magValue(50), { strip: strip() });
		const entering = T.enter();
		const inAgain = await entering;
		await frames(6);
		let left = null;
		await world.goTo('L0', { onSwap: () => (left = T.leave()) });
		await frames(6);
		check('twin: enter() in view is ONE fade of its own (a promise); a level change away puts the lab away by itself, and leave() inside that covered frame is a plain true', typeof entering.then === 'function' && inAgain === true && left === true && !T.active && !lab.visible && world.place === 'L0', { inAgain, left, active: T.active, place: world.place });
		await rest('right');
		device('left').connected = true;
		await frames(6);
	}

	let finish = null;
	const done = new Promise((resolve) => (finish = resolve));
	function end(state) {
		status = state;
		if (hands)
			for (const key of ['rescue', 'twin']) {
				const mine = results.filter((x) => x.part === key);
				const failed = mine.filter((x) => !x.pass);
				hands.setSelftest({ status, pass: status === 'done' && mine.length > 0 && failed.length === 0, failed, results: mine, world: true }, `${key}-world`);
			}
		finish(true);
	}
	if (selftest) {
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
	} else finish(true);

	const report = { name: 'hands', options: { slice: 'world', selftest } };
	Object.defineProperties(report, {
		sinceStartMs: { enumerable: true, get: () => Math.round(performance.now() - started) },
		selftest: { enumerable: true, get: () => ({ status, pass: status === 'done' && results.length > 0 && results.every((x) => x.pass), failed: results.filter((x) => !x.pass), checks: results.length, results }) },
		place: { enumerable: true, get: () => (world ? world.place : null) },
		hands: { enumerable: true, get: () => (world ? world.hands.status() : null) },
		events: { enumerable: true, get: () => events.slice(-40).map((e) => `${e.type}:${e.what || e.level || e.id || ''}`) },
		fades: { enumerable: true, get: () => getFadeLog().slice(-12) },
	});
	return { ready, done, report: () => report, auditRows: () => handsAuditRows() };
}

// ── Slice A: the heart in your hands ────────────────────────────────────

function startHeartSlice(globals, frameHooks, options) {
	const { scene, camera, renderer, player, controllers } = globals;
	const params = options.params || {};
	const query = params.query || {};
	const selftest = String(query.only || '').split(',').includes('selftest');
	const ts = Number(query.ts) > 0 ? Number(query.ts) : selftest ? 0.25 : 1;
	const opts = { slice: 'heart', selftest, shot: !!params.shot, timeScale: ts };
	const started = performance.now();
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;
	const cockpit = scene.getObjectByName('Cockpit_Root');
	// Route V at L2: the student stands in the room (no console ring, no frame).
	for (const n of ['Cockpit_Frame', 'Cockpit_Console', 'Cockpit_Lamp']) {
		const o = cockpit && cockpit.getObjectByName(n);
		if (o) o.visible = false;
	}
	const core = startCore({ renderer, scene, camera, player, cockpit });
	const interactions = core.interactions;
	if (!scene.fog) scene.fog = createSceneFog();
	addWorldMixSink((wf, wc, cg, cc) => {
		setWorldMix(wf, wc);
		setCalmMix(cg, cc);
	});
	applyRoomStockLights(scene.getObjectByName('Light_Key'), scene.getObjectByName('Light_Hemisphere'));
	setBioLightPreset('room');
	applyEnvironment(scene, LEVEL_ENVIRONMENT.L2);

	const events = [];
	// Built through the SAME factory route V uses (src/core/hands-world.js):
	// the layer with the art's glove, slice A, the onboarding pair.
	let wh = null;
	let hands = null;
	// One plate of the present UI beside the slice (the shell audits look for a `UI_*` panel).
	const pw = spanMetres(8, 1.25);
	const ph = spanMetres(5, 1.25);
	const plate = createTargetPlate({ name: 'UI_DevPress', width: pw, height: ph, targets: [{ id: 'UI_DevPress', x: 0, y: 0, w: pw, h: ph }] });
	placeOnShell(plate.mesh, -24, -6, 1.25);
	plate.mesh.userData.uiShell = true;
	(cockpit || scene).add(plate.mesh);
	const driver = createCardiacDriver({ ownClock: true });
	const lad = createLadStory({ age: 15 });
	const root = new THREE.Group();
	root.name = 'Dev_HandsHeart';
	scene.add(root);
	let body = null;
	let feature = null;
	let ecgHidden = false;
	const waitersBuilt = [];
	let built = false;

	subscribeSessionState((s, prev) => {
		if (s.calm === prev.calm) return;
		driver.setFrozen(s.calm);
		lad.setFrozen(s.calm);
	});
	frameHooks.push((delta) => {
		updateCore(delta);
		if (body) {
			driver.update(delta, null);
			HEART_PHASE.value.copy(driver.uniforms.uHeartPhase.value);
			lad.update(delta);
			body.syncLad();
		}
		if (wh) wh.update(delta, true);
		const run = waiters.splice(0, waiters.length);
		for (let i = 0; i < run.length; i++) run[i]();
	});

	const ready = createBody()
		.then((b) => {
			body = b;
			b.bindLad(lad);
			// The body room of src/core at L2 (the body world 5 x round the still student).
			const room = createU02Room({ interactions: { registerTarget() {}, unregisterTarget() {} }, cockpit: null, body: b.group, heart: b.heartNumbers() });
			root.add(room.root);
			room.setLevel('L2');
			b.setLevel('L2');
			wh = createWorldHands({
				renderer,
				scene,
				camera,
				interactions,
				parent: root,
				heart: b.heart,
				beatIndex: () => driver.state.beatIndex,
				timeScale: ts,
				emit: (what, extra, action) => {
					events.push((extra ? `${what}:${JSON.stringify(extra)}` : what) + (action ? '' : ' (no act)'));
					if (events.length > 80) events.shift();
				},
				onHeartActive: (on) => (ecgHidden = on),
			});
			hands = wh.layer;
			feature = wh.heart;
			if (!selftest) {
				feature.enter();
				// Free play with a hint on (device checks): `hint=pinch:2`, `hint=open:2`,
				// `hint=onboard:2` (the first-minute pair with its hint).
				const [what, level] = String(query.hint || '').split(':');
				if (what === 'onboard') wh.onboard();
				if (what) wh.hint(what, Number(level) || 1);
			}
			built = true;
			for (const fn of waitersBuilt.splice(0)) fn();
			return renderer.compileAsync ? renderer.compileAsync(scene, camera).then(() => true) : true;
		})
		.catch((err) => {
			console.error('[PAGE_ERROR] dev=hands slice=heart: the body could not be built:', err);
			return false;
		});

	// ── Selftest ─────────────────────────────────────────────────────────
	const results = [];
	let status = selftest ? 'waiting' : 'off';
	const check = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
	// (`hands` exists once the body is built: the driver reads it through this object.)
	const D = createDriver({ player, controllers, interactions, hands: { palm: (h, out) => hands.palm(h, out), tip: (h, out) => hands.tip(h, out) }, shot: opts.shot });
	const { pulses, V, device, posOf, stubActuators, setDevice, aimAt, setButton, rest, lookDown, take } = D;
	const ID = HEART_SLICE.id;
	const T = HEART_SQUEEZE;
	const secondsSince = (t) => (performance.now() - t) / 1000;
	const seen = (what) => events.some((e) => e.indexOf(what) === 0);
	/** Lub pulses (the first of the two: strength 0.9 x beat) of a hand since index n. */
	const lubs = (hand, n, value) => pulses[hand].slice(n).filter((p) => p[0] === value);

	async function run() {
		status = 'running';
		await until(() => built && controllers.left && controllers.right && getPlacement().placed && getPlacement().phase === 'idle', 20);
		await frames(10);
		stubActuators();
		lookDown(8);
		const U = body.heart.material.uniforms.uHand.value;
		const eye = V(0, EYE_Y, 0);
		const g = () => hands.getGrabbable(ID);
		const st = () => feature.status();
		// The hint's own objects (src/core/hands-hint.js).
		const hintRing = scene.getObjectByName('Hands_Hint_Ring');
		const hintBeam = scene.getObjectByName('Hands_Hint_Beam');
		const ghostR = scene.getObjectByName('Hands_Hint_Ghost_Right_Holder');
		const ghostL = scene.getObjectByName('Hands_Hint_Ghost_Left_Holder');
		const eyeNow = () => (renderer.xr.isPresenting ? renderer.xr.getCamera() : camera).getWorldPosition(new THREE.Vector3());
		const softTicks = (n) => pulses.right.slice(n).filter((p) => p[0] === HAND_HINT.tick.strength && p[1] === HAND_HINT.tick.ms).length;
		/** The ring's scale, opacity and time, every frame for `seconds`. */
		async function watchRing(seconds) {
			const rows = [];
			const t0 = performance.now();
			await until(() => {
				rows.push([(performance.now() - t0) / 1000, hintRing.visible ? hintRing.scale.x : 0, hintRing.material.opacity]);
				return (performance.now() - t0) / 1000 >= seconds;
			}, seconds + 3);
			const scales = rows.map((r) => r[1]).filter((v) => v > 0);
			// A wrap: the scale jumps by more than a third of its run in one frame.
			const jump = (Math.min(...scales) * (HAND_HINT.ringFar - 1)) / 3;
			const wraps = [];
			for (let i = 1; i < rows.length; i++) if (rows[i][1] > 0 && rows[i - 1][1] > 0 && Math.abs(rows[i][1] - rows[i - 1][1]) > jump) wraps.push(i);
			return {
				rows,
				wraps: wraps.map((i) => rows[i][0]),
				periodS: wraps.length >= 2 ? (rows[wraps[wraps.length - 1]][0] - rows[wraps[0]][0]) / (wraps.length - 1) : null,
				min: Math.min(...scales),
				max: Math.max(...scales),
				maxOpacity: Math.max(...rows.map((r) => r[2])),
				opacityAtWrap: wraps.length ? Math.max(...wraps.map((i) => rows[i - 1][2])) : null,
				// +1 = the scale grows between wraps (OUT), -1 = it shrinks (IN).
				sense: Math.sign(rows.reduce((a, r, i) => (i && wraps.indexOf(i) < 0 ? a + (r[1] - rows[i - 1][1]) : a), 0)),
			};
		}

		// ONE HAND: the left controller is away for the whole main run.
		device('left').connected = false;
		await until(() => !hands.status().hands.left.tracked, 3);
		await rest('right');

		// 0 enter
		const entered = feature.enter();
		await frames(4);
		const copyAt = posOf(feature.copy.group);
		check('enter: the life-size copy on its stand 0.5-0.6 m from E, coronary arteries lit, the LAD marked, the ECG switched off, the strip key', entered && feature.active && feature.root.visible && copyAt.distanceTo(eye) > 0.5 && copyAt.distanceTo(eye) < 0.6 && U.w === 1 && ecgHidden && feature.labelKey === (ts === 1 ? 'realSpeed' : 'shortened') && st().linked, { m: round(copyAt.distanceTo(eye)), uHand: st().uHand, labelKey: feature.labelKey, linked: st().linked, sizeM: feature.copy.stats().sizeM });

		// 0b HINT 'take' (no word): level 1 = a slow ring round the copy and
		// three soft ticks; level 2 = also a ghost hand that points at it and closes.
		const ticks0 = pulses.right.length;
		const known = wh.hint('take', 1);
		await frames(3);
		const ringAt = posOf(hintRing);
		const w1 = await watchRing(4.7);
		const ringR = HEART_SLICE.radiusM + HANDS.haloGapM;
		check('hint take 1: a thin ring runs IN onto the copy on its stand, slowly (<= 1 Hz), fading in and out (no flash), never inside the copy; three soft ticks in the hand, then none; no ghost hand', known && hintRing.visible && ringAt.distanceTo(copyAt) < 0.01 && w1.periodS !== null && Math.abs(w1.periodS - HAND_HINT.ringPeriodS) < 0.15 && w1.periodS >= 1 && w1.sense < 0 && w1.min >= ringR - 0.001 && w1.max <= ringR * HAND_HINT.ringFar + 0.001 && w1.maxOpacity <= HAND_HINT.ringOpacity + 0.001 && w1.opacityAtWrap < 0.25 && softTicks(ticks0) === HAND_HINT.ticks && !ghostR.visible && !ghostL.visible && !hintBeam.visible, { periodS: w1.periodS === null ? null : round(w1.periodS, 100), minM: round(w1.min), maxM: round(w1.max), maxOpacity: round(w1.maxOpacity, 100), opacityAtWrap: w1.opacityAtWrap === null ? null : round(w1.opacityAtWrap, 100), ticks: softTicks(ticks0), mmFromCopy: round(ringAt.distanceTo(copyAt) * 1000, 10) });
		wh.hint('take', 2);
		const tipOf = (holder) => posOf(holder.getObjectByName('tip'));
		const tips = [];
		await until(() => {
			if (ghostR.visible) tips.push(ghostR.worldToLocal(tipOf(ghostR)));
			return tips.length > 240;
		}, HAND_HINT.gesturePeriodS + 0.6);
		const tipTravel = tips.reduce((a, v) => Math.max(a, v.distanceTo(tips[0])), 0);
		const ghostAt = posOf(ghostR);
		const ghostSeat = root.worldToLocal(ghostAt.clone());
		const pointing = V(0, 0, -1).applyQuaternion(ghostR.getWorldQuaternion(new THREE.Quaternion())).angleTo(copyAt.clone().sub(ghostAt)) / DEG;
		const inBox = reachCheck(ghostSeat);
		check('hint take 2: a ghost hand of the tracked side stands at the student\'s working point (inside the reach box, nothing asks for a lean), points at the copy along a drawn line and closes its fingers', ghostR.visible && !ghostL.visible && ghostR.parent === scene && hintBeam.visible && pointing < 2 && inBox.ok && tipTravel > 0.02 && hintRing.visible, { pointingDeg: round(pointing, 100), tipTravelMm: round(tipTravel * 1000, 10), reach: { front: round(inBox.front), side: round(inBox.side), below: round(inBox.below), ok: inBox.ok }, opacity: round(ghostR.getObjectByName('Hands_Hint_Ghost_Right_Glove').material.opacity, 100) });
		await until(() => ghostR.visible && (wh.status().hint.ghost || {}).opacity >= HAND_HINT.ghostOpacity - 0.01, 2);
		// (The capture looks down at the working point; the checks above did not.)
		lookDown(34);
		await frames(4);
		await take('h1b-hint-take');
		lookDown(8);
		const unknown = wh.hint('nonsense', 2);
		await frames(3);
		check('hint off: an unknown name (and level 0) shows nothing', unknown === false && !hintRing.visible && !ghostR.visible && !hintBeam.visible && wh.status().hint.what === null, wh.status().hint);

		// 1 TAKE: aim, it lights, a press (grip) brings it onto the palm; sticky.
		const hand0 = V(0.24, 0.9, -0.2);
		await aimAt('right', hand0, copyAt);
		const lit = hands.status().hands.right;
		check('take: the copy on its stand lights up when the hand points at it', lit.lit === ID && lit.litHow === 'pull', lit);
		await take('h1-stand');
		device('right').updateButtonValue('squeeze', 1);
		const arrived = await until(() => hands.holderOf(ID) === 'right', 4);
		await setButton('right', 'squeeze', 0, 6);
		const palm = hands.palm('right', V(0, 0, 0));
		const seatGap = palm ? posOf(feature.copy.grip).distanceTo(palm) : 9;
		check('take: it comes to the hand, sits on the palm and stays there with the hand open (sticky)', arrived && hands.holderOf(ID) === 'right' && feature.taken && seatGap < 0.003 && seen('heart-taken'), { seatGapMm: round(seatGap * 1000, 10), state: g().state });
		setDevice('right', V(0.1, 1.0, -0.36));
		await frames(6);
		await take('h2-held');

		// 2 FEEL: one lub-dub per beat, 70 a minute, in the holding hand.
		const n0 = pulses.right.length;
		await until(() => lubs('right', n0, 0.9).length >= 3, 5);
		const lub = lubs('right', n0, 0.9);
		const gaps = lub.slice(1).map((p, i) => (p[2] - lub[i][2]) / 1000);
		const dubList = lubs('right', n0, 0.55);
		const dubs = dubList.length;
		const dubAfter = lub.length ? dubList.find((p) => p[2] > lub[0][2]) : null;
		const dubGap = dubAfter ? (dubAfter[2] - lub[0][2]) / 1000 : null;
		check(`feel: one lub-dub per beat of the body's clock (70 a minute) in the holding hand, the dub ${HANDS.beatGapS} s after the lub (the heard beat's own offset)`, lub.length >= 3 && dubs >= 2 && gaps.every((s) => Math.abs(s - 60 / 70) < 0.2) && dubGap !== null && Math.abs(dubGap - HANDS.beatGapS) < 0.08, { gapsS: gaps.map((s) => round(s, 100)), dubs, dubGapS: dubGap === null ? null : round(dubGap, 100) });

		// 2b HINT 'pinch' while it is held: the ring at the artery's mark, the
		// ghost hand beside the holding hand (on its back, clear of the copy).
		wh.hint('pinch', 2);
		await frames(30);
		const lad = feature.copy.mesh.localToWorld(V(0, 0, 0).copy(feature.copy.material.uniforms.uLocator.value));
		const markGap = posOf(feature.copy.mark).distanceTo(lad);
		const ringGap = posOf(hintRing).distanceTo(lad);
		const palmR = hands.palm('right', V(0, 0, 0));
		const ghostPalm = posOf(ghostR.getObjectByName('palm'));
		const gripName = ghostR.parent ? ghostR.parent.name : null;
		// The ring floats on the line of sight to the mark, in front of the heart's surface.
		const sight = lad.clone().sub(eyeNow()).normalize();
		const offLine = posOf(hintRing).sub(lad).cross(sight).length();
		const ringNearer = lad.distanceTo(eyeNow()) - posOf(hintRing).distanceTo(eyeNow());
		check('hint pinch 2: the ring runs IN at the marked artery of the held copy, on the line of sight to it and in front of the heart; the ghost hand rides on the holding hand\'s grip, beside it on its back, clear of the copy, and presses its index finger', hintRing.visible && offLine < 0.002 && ringNearer >= HAND_HINT.markLiftM - 0.001 && ringNearer < 0.2 && wh.status().hint.form === 'pinch' && wh.status().hint.ring.mode === 'in' && ghostR.visible && /^Controller_Grip_/.test(gripName || '') && Math.abs(ghostPalm.distanceTo(palmR) - HAND_HINT.besideM) < 0.01 && ghostPalm.distanceTo(g().point) > palmR.distanceTo(g().point) + 0.04 && !hintBeam.visible, { ringGapMm: round(ringGap * 1000, 10), offSightLineMm: round(offLine * 1000, 10), ringNearerMm: round(ringNearer * 1000, 10), artMarkVsShaderMm: round(markGap * 1000, 10), ghostParent: gripName, ghostFromPalmMm: round(ghostPalm.distanceTo(palmR) * 1000, 10), ghostFromCopyMm: round(ghostPalm.distanceTo(g().point) * 1000, 10), palmFromCopyMm: round(palmR.distanceTo(g().point) * 1000, 10) });
		await until(() => (wh.status().hint.ghost || {}).opacity >= HAND_HINT.ghostOpacity - 0.01, 2);
		await take('h2b-hint-pinch');
		wh.hint('pinch', 0);

		// 3 SQUEEZE half way: the artery narrows, nothing else changes.
		await setButton('right', 'trigger', 0.5, 6);
		await frames(50);
		check('squeeze 0.5: the artery narrows under the finger (0.56); no overlay, the motion whole, not shut', Math.abs(U.x - 0.5 / T.shutAt) < 0.02 && U.y === 0 && U.z === 0 && !feature.shut && hands.holderOf(ID) === 'right', st().uHand);
		await take('h3-half');

		// 4 SHUT: the overlay on both hearts within 1 s; the latch.
		const tShut = performance.now();
		device('right').updateButtonValue('trigger', 1);
		const shut = await until(() => feature.shutNow, 2);
		const full = await until(() => U.y >= 0.999, 2);
		const overlayS = secondsSince(tShut);
		check('shut: at the end of the travel the artery is shut and the supply overlay is on the copy AND on the body\'s heart within 1 s (one linked material)', shut && full && overlayS <= 1.2 && U.x === 1 && st().linked && body.heart.mesh.material === feature.copy.mesh.material && seen('artery-shut'), { overlayS: round(overlayS, 100), uHand: st().uHand });
		await setButton('right', 'trigger', 0, 8);
		check('latch: the finger lets go, the artery stays shut and the heart stays in the hand', feature.shutNow && st().latch === 'latched' && hands.holderOf(ID) === 'right' && U.z === 0, st().latch);
		await take('h4-shut');
		// 4b HINT while it is shut: 'pinch' has nothing left to ask; 'open'
		// runs the ring OUT from the mark.
		wh.hint('pinch', 1);
		await frames(4);
		const pinchDone = !hintRing.visible;
		wh.hint('open', 1);
		await frames(3);
		const w2 = await watchRing(1.7);
		check('hint open 1: with the artery shut the pinch hint shows nothing; the open hint runs the ring OUT from the mark', pinchDone && hintRing.visible && w2.sense > 0 && wh.status().hint.form === 'open' && Math.abs(w2.min - HAND_HINT.markRadiusM) < 0.003 && !ghostR.visible, { sense: w2.sense, minM: round(w2.min), maxM: round(w2.max) });
		wh.hint('open', 0);

		// 5 The fed area's contraction falls (10 s to 30 s, times the factor):
		// the fall counts as SEEN at its midpoint (about 20 s shut, the "about
		// 20 seconds" of HAND.cap.6); the floor follows as its own event.
		const midS = (T.fallFrom + T.fallTo) / 2;
		const fell = await until(() => feature.fell, midS * ts + 5);
		const fellS = secondsSince(tShut);
		const fellZ = U.z;
		check(`fell: 'motion-fell' when the area's contraction is half-way down (factor ${HEART_SLICE.fellAt}), about ${midS} s after the shut (x ${ts}), before the floor`, fell && Math.abs(fellZ - (1 - HEART_SLICE.fellAt)) < 0.04 && Math.abs(fellS - midS * ts) < 1.2 && seen('motion-fell') && !seen('motion-floor') && !feature.floored && feature.shutNow, { fellS: round(fellS, 100), unshortenedS: round(fellS / ts, 10), motionLost: round(fellZ, 1000) });
		const floored = await until(() => feature.floored, (T.fallTo - midS) * ts + 5);
		const floorS = secondsSince(tShut);
		check(`floor: the contraction reaches its floor 0.1 at ${T.fallTo} s (x ${ts}), its own event 'motion-floor', and 'motion-fell' was said once; no colour is touched`, floored && Math.abs(U.z - (1 - T.floor)) < 0.01 && Math.abs(floorS - T.fallTo * ts) < 1.5 && seen('motion-floor') && st().counts.falls === 1, { floorS: round(floorS, 100), unshortenedS: round(floorS / ts, 10), falls: st().counts.falls, uHand: st().uHand });
		const weak = round(0.9 * T.beatMain, 100);
		const n1 = pulses.right.length;
		await until(() => lubs('right', n1, weak).length >= 2, 4);
		const wl = lubs('right', n1, weak);
		check('feel: the beat in the hand is weaker (two thirds) while the area is down, at the same rate, never stopped', wl.length >= 2 && Math.abs((wl[1][2] - wl[0][2]) / 1000 - 60 / 70) < 0.2, { strength: weak, gapS: wl.length >= 2 ? round((wl[1][2] - wl[0][2]) / 1000, 100) : null });
		await take('h5-fell');

		// 6 RELEASE: the second press opens it; overlay off within 2 s; the motion returns.
		const tOpen = performance.now();
		device('right').updateButtonValue('trigger', 1);
		const opened = await until(() => !feature.shutNow, 2);
		await setButton('right', 'trigger', 0, 3);
		const off = await until(() => U.y <= 0.001, 3);
		const offS = secondsSince(tOpen);
		check('release: the second press opens the artery; the overlay is off within 2 s; the heart is still in the hand', opened && off && offS <= 2.2 && feature.released && feature.done && hands.holderOf(ID) === 'right' && seen('artery-open:{"auto":false}'), { offS: round(offS, 100) });
		await take('h6-open');
		const back = await until(() => st().pinch.recovered, T.returnTo * ts + 5);
		const backS = secondsSince(tOpen);
		check(`return: the contraction starts back ${T.returnFrom} s after the release and is whole at ${T.returnTo} s (x ${ts})`, back && U.z < 0.01 && Math.abs(backS - T.returnTo * ts) < 1.5 && seen('motion-returning') && seen('motion-back'), { backS: round(backS, 100) });

		// 7 The longest pinch: it opens by itself.
		device('right').updateButtonValue('trigger', 1);
		await until(() => feature.shutNow, 2);
		const tAuto = performance.now();
		await setButton('right', 'trigger', 0, 3);
		const auto = await until(() => !feature.shutNow, T.maxShut * ts + 5);
		const autoS = secondsSince(tAuto);
		check(`auto-open: after ${T.maxShut} s (x ${ts}) the model opens by itself`, auto && st().pinch.autoOpens === 1 && Math.abs(autoS - T.maxShut * ts) < 1.5 && seen('artery-open:{"auto":true}'), { autoS: round(autoS, 100) });

		// 8 PUT BACK: a grip press; it eases back to its stand.
		await setButton('right', 'squeeze', 1, 3);
		await setButton('right', 'squeeze', 0, 3);
		const put = await until(() => g().state === 'idle' && g().atDock, 4);
		check('put back: a grip press lets it go and it eases back to its stand', put && hands.holderOf(ID) === null && posOf(feature.copy.group).distanceTo(copyAt) < 0.002 && seen('heart-back:{"why":"put"}'), { mm: round(posOf(feature.copy.group).distanceTo(copyAt) * 1000, 10) });
		check('one hand: the whole slice was done with the right hand alone (the left controller was away)', feature.done && !hands.status().hands.left.tracked, hands.status().hands.left);

		// 9 Two hands tracked: the beat is felt only in the hand that holds.
		device('left').connected = true;
		await until(() => hands.status().hands.left.tracked, 4);
		await rest('left');
		await aimAt('right', hand0, copyAt);
		await setButton('right', 'squeeze', 1, 3);
		await until(() => hands.holderOf(ID) === 'right', 4);
		await setButton('right', 'squeeze', 0, 6);
		const l0 = pulses.left.length;
		const r0 = pulses.right.length;
		// (The muscle may still be on its way back from the last pinch: any strength counts.)
		await until(() => pulses.right.length >= r0 + 4, 4);
		check('feel: with both controllers tracked the other hand gets no beat', pulses.right.length >= r0 + 4 && pulses.left.length === l0, { left: pulses.left.length - l0, right: pulses.right.length - r0 });

		// 10 CALM: let go where it is, back on the stand under the complete glass, the pinch frozen.
		device('right').updateButtonValue('trigger', 1);
		await until(() => feature.shutNow, 2);
		await setButton('right', 'trigger', 0, 3);
		setDevice('right', V(0.1, 1.0, -0.36));
		await frames(6);
		wh.hint('open', 2);
		await frames(6);
		const hintWasOn = hintRing.visible && ghostR.visible;
		await setButton('right', 'a-button', 1);
		await setButton('right', 'a-button', 0);
		const calm = await until(() => getSessionState().calm, 2);
		const hintInCalm = hintRing.visible || ghostR.visible || ghostL.visible || hintBeam.visible;
		const homed = await until(() => g().state === 'idle' && g().atDock, 3);
		const shutSeconds = st().pinch.shutSeconds;
		await frames(40);
		check('calm: the copy is let go and, under the complete glass, stands on its stand again; the pinch is frozen (still shut, its clock stopped)', calm && homed && hands.holderOf(ID) === null && posOf(feature.copy.group).distanceTo(copyAt) < 0.002 && feature.shutNow && st().pinch.shutSeconds === shutSeconds && seen('heart-back:{"why":"calm"}'), { shutSeconds, glass: getFadeLog().slice(-2) });
		await take('h7-calm');
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		const reopened = await until(() => !feature.shutNow, 2);
		check('calm: when the view is live again the artery is open (no hand holds it)', reopened, st().latch);
		const hintBack = await until(() => hintRing.visible && wh.status().hint.form === 'take', 3);
		check('hint in calm: nothing of it is drawn in a calm state; live again, with the copy back on its stand, the same hint marks the copy to take', hintWasOn && !hintInCalm && hintBack, { hintWasOn, hintInCalm, form: wh.status().hint.form });
		wh.hint(null, 0);

		// 11 SKIP and LEAVE.
		await rest('right');
		await aimAt('right', hand0, copyAt);
		await setButton('right', 'squeeze', 1, 3);
		await until(() => hands.holderOf(ID) === 'right', 4);
		await setButton('right', 'squeeze', 0, 3);
		const skipped = feature.skip();
		await frames(4);
		check('skip: the artery open, the copy on its stand at once, done', skipped && feature.done && hands.holderOf(ID) === null && g().atDock && !feature.shutNow, st().state);
		feature.leave();
		await frames(4);
		check('leave: every value back (uHand 0 0 0 0), the copy hidden, the ECG back, nothing to take', U.x === 0 && U.y === 0 && U.z === 0 && U.w === 0 && !feature.root.visible && !ecgHidden && !hands.getGrabbable(ID) && !feature.active, st().uHand);
		check('events: taken, shut, fell (midpoint), floor, open (by hand and by itself), returning, back, put back, calm', ['heart-taken', 'artery-shut', 'motion-fell', 'motion-floor', 'artery-open', 'motion-returning', 'motion-back', 'heart-back'].every(seen), events.slice(-12));
		const acts = (what) => events.some((e) => e.indexOf(what) === 0 && !/\(no act\)$/.test(e));
		const noActs = (what) => events.some((e) => e.indexOf(what) === 0 && /\(no act\)$/.test(e));
		check('events: the student\'s own acts carry the action mark (taken, shut, opened by hand, put back); what follows from them does not (fell, floor, opened by itself, returning, back)', ['heart-taken', 'artery-shut', 'artery-open:{"auto":false}', 'heart-back:{"why":"put"}'].every(acts) && ['motion-fell', 'motion-floor', 'artery-open:{"auto":true}', 'motion-returning', 'motion-back'].every(noActs), events.slice(0, 10));
		// The world's own factory also offers the first-minute pair.
		let onboardDone = false;
		wh.onboard().then(() => (onboardDone = true));
		await frames(3);
		const pairThere = !!hands.getGrabbable('Onboard_Ball');
		wh.hint('onboard', 2);
		await frames(8);
		const ballAt = posOf(scene.getObjectByName('Onboard_Ball'));
		const ghostOn = wh.status().hint.ghost;
		const ghostHolder = ghostOn && ghostOn.side === 'left' ? ghostL : ghostR;
		const palmGap = posOf(ghostHolder.getObjectByName('palm')).distanceTo(ballAt);
		check('hint onboard 2: the ring runs IN onto the ball and a ghost hand has its palm on the ball (it closes round it)', hintRing.visible && posOf(hintRing).distanceTo(ballAt) < 0.005 && !!ghostOn && ghostOn.where === 'ball' && ghostHolder.visible && palmGap < 0.005, { ghost: ghostOn, palmGapMm: round(palmGap * 1000, 10) });
		await until(() => (wh.status().hint.ghost || {}).opacity >= HAND_HINT.ghostOpacity - 0.01, 2);
		lookDown(40);
		await frames(4);
		await take('h8b-hint-onboard');
		lookDown(8);
		wh.clearOnboard();
		await frames(3);
		const hintGone = !hintRing.visible && !ghostHolder.visible;
		wh.hint('onboard', 0);
		check('onboard: world.hands.onboard() puts the ball and the ring in place (the bench selftest proves the pair itself); clearOnboard() removes them and their hint', pairThere && !hands.getGrabbable('Onboard_Ball') && !scene.getObjectByName('Onboard_Root').visible && hintGone && !onboardDone && !wh.onboarded, { pairThere, hintGone });
		await rest('right');
		// The end frame for the capture: the slice as the student finds it.
		feature.enter();
		await frames(6);
	}

	let finish = null;
	const done = new Promise((resolve) => (finish = resolve));
	function end(state) {
		status = state;
		const failed = results.filter((r) => !r.pass);
		if (hands) hands.setSelftest({ status, pass: status === 'done' && results.length > 0 && failed.length === 0, failed, results, timeScale: ts }, 'heart');
		finish(true);
	}
	if (selftest) {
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
	} else finish(true);

	const report = { name: 'hands', options: opts };
	Object.defineProperties(report, {
		sinceStartMs: { enumerable: true, get: () => Math.round(performance.now() - started) },
		selftest: { enumerable: true, get: () => ({ status, pass: status === 'done' && results.length > 0 && results.every((r) => r.pass), failed: results.filter((r) => !r.pass), checks: results.length, results }) },
		heart: { enumerable: true, get: () => (feature ? feature.status() : null) },
		hands: { enumerable: true, get: () => (hands ? hands.status() : null) },
		haptics: { enumerable: true, get: () => ({ requested: getHapticCounts(), received: { left: pulses.left.length, right: pulses.right.length } }) },
		events: { enumerable: true, get: () => events.slice(-40) },
	});
	return { ready, done, report: () => report, auditRows: () => handsAuditRows() };
}
