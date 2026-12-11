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
import { addWorldMixSink, getFadeLog } from '../core/fade.js';
import { createSceneFog, setCalmMix, setWorldMix } from '../render/fog.js';
import { getSessionState, leaveCalm } from '../core/session-state.js';
import { startCore, updateCore } from '../core/core.js';
import { createGlove } from '../bio/hands-kit.js';
import { createTargetPlate } from '../core/target-plate.js';
import { getHapticCounts } from '../core/haptics.js';
import { getPlacement } from '../core/placement.js';
import { handsAuditRows } from './audit-run.js';

const round = (n, k = 1000) => Math.round(n * k) / k;
const BEAT_S = 60 / 70;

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

export function startDevScene(globals, frameHooks, options) {
	const { scene, camera, renderer, player, controllers } = globals;
	const params = options.params || {};
	const query = params.query || {};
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
	const pulses = { left: [], right: [] };
	const Q_LEVEL = new THREE.Quaternion();
	const V = (x, y, z) => new THREE.Vector3(x, y, z);
	const device = (hand) => window.xrdevice.controllers[hand];
	const raySpace = (hand) => controllers[hand] && controllers[hand].raySpace;
	const pointer = (hand) => interactions.getPointer(raySpace(hand));
	const posOf = (obj) => obj.getWorldPosition(new THREE.Vector3());
	const quatOf = (obj) => obj.getWorldQuaternion(new THREE.Quaternion());
	const gr = (id) => hands.getGrabbable(id);
	const st = () => hands.status();

	function stubActuators() {
		for (const hand of ['left', 'right']) {
			const src = raySpace(hand) && raySpace(hand).userData.xrInputSource;
			const gp = src && src.gamepad;
			if (!gp) continue;
			try {
				Object.defineProperty(gp, 'hapticActuators', { value: [{ pulse: (v, ms) => (pulses[hand].push([round(v, 100), ms]), Promise.resolve(true)) }], configurable: true });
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
		if (!opts.shot) return;
		await frames(2);
		console.log(`[SHOT_TAKE] ${name}`);
		await until(() => Array.isArray(window.__shotTaken) && window.__shotTaken.includes(name), 8);
	}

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
		check('haptics: pulse(hand) and heartbeat(hand, strength) reach that hand (lub now, dub later, scaled)', okPulse && okBeat && pulses.right.length === nr + 1 && pulses.left[nl][0] === 0.45 && pulses.left[nl + 1][0] === 0.28, { right: pulses.right.slice(nr), left: pulses.left.slice(nl) });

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
