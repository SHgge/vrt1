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
 *   slice=world      THE SLICES ON THE REAL ROUTE V WORLD (the stage and
 *                    `createU02World` with `hands=1`, no lesson): with
 *                    only=selftest one run, ONE emulated controller. Part
 *                    `heart`: slice A at L0 - the room's legend plate with
 *                    the pinch's overlay, its clearances from E and E -
 *                    0.10, the body's own heart untouched, the plate's two
 *                    owners at L2. Part `rescue`: enters the rescue at the
 *                    section (L3), finishes it (poke 1-0-3, push the wire,
 *                    squeeze the balloon into the band, let go), replays it
 *                    with skip(). Part `twin`: enters the twin lab, skips,
 *                    then two real pulls (a quick one with a rest and a
 *                    pause, a slow steady one) for the strip's clock, and
 *                    leaves; the world's own state must follow (flow back,
 *                    the strip, the `section` event). Stores the audit
 *                    rows `hands-heart`, `hands-rescue` and `hands-twin`.
 *                    T-012, between `heart` and `rescue`: parts `white`
 *                    (H5 entered in the covered frame into L3W, the
 *                    close-up's own cell held, one slice at a time, the
 *                    take by one hand, Calm, skip), `time` (H6 entered in
 *                    the frame back to L3, the one writer of the age, a
 *                    measure by aiming, skip, put away by a level change)
 *                    and `platelets` (H7 entered in a covered frame, Calm
 *                    holds the tear, skip, the callback on slice A's copy
 *                    with the room's legend, a press that changes
 *                    nothing, put away): rows `hands-white`, `hands-time`,
 *                    `hands-platelets`. T-013, before them: parts
 *                    `release` (H4 entered in the covered frame into
 *                    L3W: the close-up's targets off, H4's clock and
 *                    RELS.note.2 on the strip, one slice at a time, the
 *                    hint passthrough, the call path, the lever away,
 *                    skip to 25 with the world following), `bench` (H9
 *                    in the section's place: the lab's strip, slice C
 *                    refused, the hint, skip, next) and `ride` (H2 by
 *                    `want()` with the fade into L4: option A by the
 *                    panorama plan, the layer on only while still and
 *                    off in every moving frame, Skip to the answer, put
 *                    away). About 100 s:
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

import { AGE_LABEL_TOLERANCE, magValue, scaleValue, twoFigures } from '../scenes/strip-values.js';
import { EYE_Y, placeOnShell, spanMetres } from '../core/layout.js';
import { HANDS, createOnboardingPair, reachCheck, reachPoint, standDock, startHands } from '../core/hands.js';
import { LEVEL_ENVIRONMENT, applyEnvironment } from '../render/environment.js';
import { STRINGS, fill } from '../lesson/strings.js';
import { addWorldMixSink, getFadeLog } from '../core/fade.js';
import { applyRoomStockLights, setBioLightPreset } from '../bio/lighting.js';
import { createSceneFog, setCalmMix, setWorldMix } from '../render/fog.js';
import { getSessionState, leaveCalm, subscribeSessionState } from '../core/session-state.js';
import { startCore, updateCore } from '../core/core.js';
import { BODY_UI } from '../core/u02-layout.js';
import { HAND_HINT } from '../core/hands-hint.js';
import { HEART_PHASE } from '../bio/heart-model.js';
import { HEART_SLICE } from '../core/hands-heart.js';
import { HEART_SQUEEZE } from '../sim/heart-squeeze.js';
import { TWIN_LAB } from '../scenes/twin-lab.js';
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

/** The angular box [yaw0, yaw1, elev0, elev1] (degrees) of every vertex of
 *  the visible meshes under the given objects, from the seat eye `drop`
 *  metres under E (event time: allocates). */
function angularBox(objects, drop = 0) {
	const v = new THREE.Vector3();
	const box = [180, -180, 90, -90];
	for (const object of objects) {
		object.updateWorldMatrix(true, true);
		object.traverseVisible((m) => {
			if (!m.isMesh || !m.geometry.attributes.position) return;
			const pos = m.geometry.attributes.position;
			for (let i = 0; i < pos.count; i++) {
				v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
				const yaw = Math.atan2(v.x, -v.z) / DEG;
				const elev = Math.atan2(v.y - (EYE_Y - drop), Math.hypot(v.x, v.z)) / DEG;
				box[0] = Math.min(box[0], yaw);
				box[1] = Math.max(box[1], yaw);
				box[2] = Math.min(box[2], elev);
				box[3] = Math.max(box[3], elev);
			}
		});
	}
	return box.map((n) => round(n, 10));
}
/** The clear gap (degrees) between two angular boxes: the larger of the
 *  yaw gap and the elevation gap; negative = they overlap. */
const boxGap = (a, b) => round(Math.max(a[0] - b[1], b[0] - a[1], a[2] - b[3], b[2] - a[3]), 10);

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

	/** Calm on by the thumb button (the pause handle's own path), as a student does. */
	async function calmOn() {
		await setButton('right', 'a-button', 1);
		await setButton('right', 'a-button', 0);
		return until(() => getSessionState().calm, 2);
	}
	async function calmOff() {
		leaveCalm('dev');
		return until(() => !getSessionState().calm, 3);
	}
	const lastHands = (what, from = 0) => {
		for (let i = events.length - 1; i >= from; i--) if (events[i].type === 'hands' && events[i].what === what) return events[i];
		return null;
	};

	/**
	 * T-012: H5 at the wall close-up, H6 and H7 at the section, each entered
	 * in the covered frame of a level change (the lesson's way), proven with
	 * one emulated controller where it is cheap (the take of the white cell,
	 * a measure by aiming, a press on the heart copy), finished by skip(),
	 * and put away by the world's next level change. Ends at L2.
	 */
	async function runPhase2({ A, legendPlate, bodyHand }) {
		const W = world.hands.white;
		const TM = world.hands.time;
		const PL = world.hands.platelets;
		const R = world.hands.rescue;
		const T = world.hands.twin;
		const cu = world.cut.closeUp;
		const story = world.cut.story;
		const lever = world.cut.lever;
		const STOPPED = STRINGS['STRIP.fld.time.1'];
		const busyRefused = (except) =>
			[
				['white', W, () => W.enter({ supply: 'typical' })],
				['time', TM, () => TM.enter({ fromAge: 25 })],
				['platelets', PL, () => PL.enter({})],
				['rescue', R, () => R.enter({ waitMinutes: 0 })],
				['twin', T, () => T.enter({ pull: false })],
				['heart', A, () => A.enter()],
			]
				.filter(([k]) => k !== except)
				.map(([k, s, enter]) => [k, enter() === false && !s.active]);

		// ── H5: the white cell at L3W ──
		part = 'white';
		await world.goTo('L3');
		await until(() => world.place === 'L3' && cutRoot.visible, 8);
		await frames(10);
		const refusedW = W.enter({ supply: 'typical' });
		check('white: enter() is refused away from the wall close-up (at the section, L3)', refusedW === false && !W.active, { place: world.place });
		if (!cu.wanted()) world.cut.setAge(cu.plan.from);
		const eW = events.length;
		let inW = null;
		await world.goTo('L3W', { cause: 'lesson', onSwap: () => (inW = W.enter({ supply: 'typical' })) });
		await frames(8);
		const whiteRoot = scene.getObjectByName('White_Root');
		const s1 = strip();
		check('white: enter() inside the covered frame of the level change into the close-up is at once (true): the tray stands at L3W, the close-up\'s own white cell is not drawn; the strip is the close-up\'s (no scale value) with the hand\'s cell\'s clock «Бодит хурд» while it rolls and V.note.4 on it', inW === true && W.active && world.place === 'L3W' && !!whiteRoot && whiteRoot.visible && cu.white.status().drawn === false && s1[1] === '' && s1[2] === STRINGS['STRIP.fld.time.2'] && stage.stripContent.note === STRINGS['V.note.4'] && W.labelKey === 'realSpeed', { inW, place: world.place, strip: s1, note: stage.stripContent.note, closeupWhite: cu.white.status().drawn });
		// The lesson's own W4-03 started while H5 is on: held and hidden, its target off.
		cu.white.start();
		await frames(30);
		const cuS = cu.white.status();
		const cuT = cu.status().targets.Cell_White_Closeup;
		check('white: the close-up\'s own white cell started while H5 is on stays hidden and held (no step of its sim, no ring, its ray target not usable): ONE cell under the hand (bio 1.2)', cuS.drawn === false && cuS.pose.t === 0 && cuT.ring === false, { state: cuS.state, drawn: cuS.drawn, pose: cuS.pose, target: cuT });
		const oneW = busyRefused('white');
		check('white: one slice at a time: every other slice\'s enter() is refused while H5 is on', oneW.every(([, ok]) => ok), oneW);
		// The take with one emulated controller: the palm over the cell once it waits on its seam.
		const ready = await until(() => seen('hands', 'cell-ready', eW), 14);
		const cellG = hands.getGrabbable('White_Cell');
		const facing = V(0, 0, 1).applyQuaternion(quatOf(W.module.block.cells));
		await palmTo('right', posOf(cellG.object).addScaledVector(facing, 0.04));
		await frames(4);
		await setButton('right', 'trigger', 1, 4);
		const tookW = await until(() => hands.holderOf('White_Cell') === 'right', 2);
		await setButton('right', 'trigger', 0, 6);
		const takenEv = lastHands('cell-taken', eW);
		const s2 = strip();
		check('white: one hand takes the cell on the world (it waits on its seam, the palm over it, the trigger): `cell-taken` through stage.emit as the student\'s act; the strip clock «Товчилсон» from the take on', ready && tookW && !!takenEv && takenEv.action === true && takenEv.hand === 'right' && s2[2] === STRINGS['STRIP.fld.time.7'], { ready, tookW, event: takenEv, strip: s2 });
		await take('w6-white');
		const calmW = await calmOn();
		await frames(6);
		const letGo = hands.holderOf('White_Cell') === null && !!lastHands('cell-let-go', eW);
		await calmOff();
		check('white: Calm passes through: the glove lets the cell go where it is (`cell-let-go`); the beat goes on after it', calmW && letGo && W.active, { calmW, letGo, why: lastHands('cell-let-go', eW) });
		await rest('right');
		const skW = W.skip();
		await frames(8);
		const doneW = lastHands('white-done', eW);
		check('white: skip() gives the round\'s end state (typical supply: FULL, load 5, three called), `done`, one `white-done { skipped }` through stage.emit', skW && W.done && W.result.ending === 'full' && W.result.load === 5 && !!doneW && doneW.skipped === true && doneW.ending === 'full', { result: { ending: W.result.ending, load: W.result.load, called: W.result.called }, done: doneW });

		// ── H6: turn time, measure, wipe at L3 (entered in the same covered frame that leaves L3W) ──
		part = 'time';
		let inT = null;
		const eT = events.length;
		await world.goTo('L3', { cause: 'lesson', onSwap: () => (inT = TM.enter({ fromAge: 25 })) });
		await frames(8);
		const timeRoot = scene.getObjectByName('Time_Root');
		part = 'white';
		check('white: the level change back to the section puts H5 away by itself (tray off, the close-up\'s own cell drawn again as its sim stands)', !W.active && !whiteRoot.visible && cu.white.status().drawn === cu.white.status().pose.visible, { active: W.active, root: whiteRoot.visible, drawn: cu.white.status().drawn });
		part = 'time';
		check('time: enter({ fromAge: 25 }) inside the covered frame of the level change to the section is at once (true): the section seeks 25 (story, no lever), the channel drawn empty (NOTE.note.7 on the strip)', inT === true && TM.active && world.place === 'L3' && !!timeRoot && timeRoot.visible && Math.abs(story.age.value - 25) < 1e-6 && stage.stripContent.note === STRINGS['NOTE.note.7'], { inT, age: story.age.value, note: stage.stripContent.note, step: TM.step });
		lever.show(true);
		world.cut.ageDial.show(true);
		await frames(3);
		const cmp = await world.cut.compareTo(15);
		check('time: the beat is the one writer of the age: the lever and the age dial shown by anyone are away again within a frame; the compare is refused', !lever.status().visible && !world.cut.ageDial.group.visible && cmp === null, { lever: lever.status().visible, dial: world.cut.ageDial.group.visible, compare: cmp });
		const oneT = busyRefused('time');
		check('time: one slice at a time: every other slice\'s enter() is refused while H6 is on', oneT.every(([, ok]) => ok), oneT);
		// The "before" by aiming at the far section with one hand and pressing.
		const top = V(0, 0, 0);
		const bot = V(0, 0, 0);
		const edgesOk = TM.section.edges('B', top, bot);
		const mid = top.clone().add(bot).multiplyScalar(0.5);
		await D.aimAt('right', V(0.12, 1.02, -0.22), mid);
		await frames(12);
		await setButton('right', 'trigger', 1, 6);
		await setButton('right', 'trigger', 0, 4);
		const measured = lastHands('measured', eT);
		check('time: one hand aims at the far section and presses: `measured` through stage.emit as the student\'s act, the model\'s «3,0» at 25 (the world\'s `edges` adapter and the ray guard let it read)', edgesOk && !!measured && measured.action === true && measured.text === '3,0' && TM.result.widths[25] === 3, { measured, widths: { ...TM.result.widths }, mid: mid.toArray().map((v) => round(v)) });
		await take('w7-time');
		await rest('right');
		const skT = TM.skip();
		await frames(8);
		const doneT = lastHands('time-done', eT);
		const rep = world.report();
		check('time: skip() puts the section at 65 at once and the world follows (story 65, state "today", the heart\'s age 65 by atStop), the three readings 3 / 3 / 0,75, `done`, one `time-done { skipped }`; the strip clock is not «Хурдасгасан»', skT && TM.done && Math.abs(story.age.value - 65) < 1e-6 && world.cut.state === 'today' && rep.lad.age === 65 && TM.result.widths[25] === 3 && TM.result.widths[45] === 3 && TM.result.widths[65] === 0.75 && !!doneT && doneT.skipped === true && strip()[2] !== STRINGS['STRIP.fld.time.6'], { age: story.age.value, state: world.cut.state, lad: rep.lad.age, widths: { ...TM.result.widths }, strip: strip() });

		// ── H7: the platelets at L3 inside the "what if" (entered in a covered frame) ──
		await world.goTo('L2');
		await frames(6);
		check('time: leaving the section puts H6 away by itself (tray off, the channel drawn again: no NOTE.note.7 pinned)', !TM.active && !timeRoot.visible, { active: TM.active });
		part = 'platelets';
		let inP = null;
		const eP = events.length;
		await world.goTo('L3', { cause: 'lesson', onSwap: () => (inP = PL.enter({ tearAfterS: 2.5 })) });
		const calmP = await calmOn();
		const plateRoot = scene.getObjectByName('Plate_Root');
		check('platelets: enter() inside the covered frame of the level change is at once (true): the section as the "what if" finds it (65, "today", no tear, no clot), the tray of chips stands', inP === true && PL.active && !!plateRoot && plateRoot.visible && story.tear === 0 && story.fill === 0 && Math.abs(story.age.value - 65) < 1e-6, { inP, phase: PL.phase, tear: story.tear, fill: story.fill, state: world.cut.state });
		await until(() => false, 3.5);
		const noTear = !seen('hands', 'tear', eP) && story.tear === 0;
		await calmOff();
		const tore = await until(() => seen('hands', 'tear', eP), 4);
		const tearBefore = PL.module.crew.geometry.tearBefore;
		const cracked = (await until(() => PL.status().tearPlay.done, 4)) && Math.abs(story.tear - tearBefore) < 0.02;
		check('platelets: Calm passes through (the announced tear\'s clock stands: no tear in 3.5 s of Calm); after it the tear comes and plays on the far section to the sim\'s tearBefore; the state "crack"', calmP && noTear && tore && cracked && world.cut.state === 'crack', { calmP, noTear, tore, tear: round(story.tear), want: round(tearBefore), state: world.cut.state });
		const oneP = busyRefused('platelets');
		check('platelets: one slice at a time: every other slice\'s enter() is refused while H7 is on', oneP.every(([, ok]) => ok), oneP);
		const skP = PL.skip();
		const shown = await until(() => seen('hands', 'callback', eP) && A.status().blocked, 8);
		await frames(10);
		const hs = A.status();
		const lg = world.report().legend;
		const doneP = lastHands('platelets-done', eP);
		check('platelets: skip() blocks the section at once and the world follows (fill 1, state "blocked", the strip clock «Зогссон»), the callback shows slice A\'s copy on its stand in its blocked view with the ROOM\'S legend plate; the body\'s own heart shows nothing; one `platelets-done { skipped }`', skP && shown && PL.done && story.fill >= 1 && world.cut.state === 'blocked' && strip()[2] === STOPPED && hs.blocked && !hs.active && A.root.visible && legendPlate.visible && lg.want.pinch && bodyHand.lengthSq() === 0 && !!doneP && doneP.skipped === true, { fill: story.fill, state: world.cut.state, strip: strip(), heart: { blocked: hs.blocked, uHand: hs.uHand, bodyHand: hs.bodyHand }, legend: lg, done: doneP });
		// A press on the copy changes nothing.
		const copyAt = posOf(A.copy.group);
		await D.aimAt('right', V(0.24, 0.9, -0.2), copyAt);
		await frames(6);
		await setButton('right', 'trigger', 1, 4);
		await setButton('right', 'trigger', 0, 4);
		const cannot = await until(() => seen('hands', 'cannot-open', eP), 3);
		await frames(6);
		const cEv = lastHands('cannot-open', eP);
		check('platelets: one hand aims at the copy and presses: `cannot-open` (the student\'s act) once, the section stays blocked, the copy stays shut on its stand', cannot && cEv.action === true && story.fill >= 1 && world.cut.state === 'blocked' && A.status().blocked && PL.result.presses >= 1, { event: cEv, presses: PL.result.presses, state: world.cut.state });
		await take('w8-platelets');
		await rest('right');
		await world.goTo('L2');
		await frames(8);
		const hs2 = A.status();
		check('platelets: leaving the section puts H7 away by itself: the tray off, the copy hidden (blocked view off), the legend plate\'s pinch owner gone, the strip the body\'s', !PL.active && !plateRoot.visible && !hs2.blocked && !A.root.visible && !world.report().legend.want.pinch && strip()[2] !== STOPPED && bodyHand.lengthSq() === 0, { active: PL.active, blocked: hs2.blocked, legend: world.report().legend.want, strip: strip() });
		await rest('right');
	}

	/**
	 * T-013: H4 at the wall close-up, H9 at the section, H2 at L4, each
	 * entered in the covered frame of a level change (the lesson's way: H2
	 * by `want()` before the fade), proven on the world's side (the strip,
	 * the notes, the targets, the one-slice rule, the hint passthrough, the
	 * layer off while the ride moves), finished by skip(), and put away by
	 * the next level change. Starts and ends at L2, before the tear.
	 */
	async function runPhase3() {
		const REL = world.hands.release;
		const BEN = world.hands.bench;
		const RD = world.hands.ride;
		const W = world.hands.white;
		const T = world.hands.twin;
		const cu = world.cut.closeUp;
		const lever = world.cut.lever;
		const STOPPED = STRINGS['STRIP.fld.time.1'];
		const MODEL = STRINGS['STRIP.fld.time.8'];
		const notesNow = () => world.report().notes || [];

		// ── H4: the release test at L3W ──
		part = 'release';
		check('release: world.hands.release, .bench and .ride exist with hands=1 (H9 on slice C\'s part)', !!REL && !!BEN && !!RD, { release: !!REL, bench: !!BEN, ride: !!RD });
		await world.goTo('L3');
		await until(() => world.place === 'L3' && cutRoot.visible, 8);
		await frames(10);
		const refusedR = REL.enter({});
		check('release: enter() is refused away from the wall close-up (at the section, L3)', refusedR === false && !REL.active, { place: world.place });
		if (!cu.wanted()) world.cut.setAge(cu.plan.from);
		const eR = events.length;
		let inR = null;
		await world.goTo('L3W', { cause: 'lesson', onSwap: () => (inR = REL.enter({})) });
		await frames(10);
		const relRoot = scene.getObjectByName('Release_Root');
		const cs = cu.status();
		const s1 = strip();
		check('release: enter() inside the covered frame of the level change into the close-up is at once (true): the tray stands, step "guess", way "release-guess"; the close-up at 15 (its timeline too); the close-up\'s own V4 targets are not offered; the strip is the close-up\'s (no scale value) with H4\'s clock «Зогссон» and RELS.note.2 among its notes (the dots on the tray)', inR === true && REL.active && REL.step === 'guess' && REL.ask === 'guess' && REL.way === 'release-guess' && !!relRoot && relRoot.visible && cs.age === 15 && cs.targets.Closeup_Lining_Site.offered === false && cs.targets.Cell_White_Closeup.offered === false && s1[1] === '' && s1[2] === STOPPED && notesNow().includes(STRINGS['RELS.note.2']), { inR, step: REL.step, way: REL.way, age: cs.age, targets: cs.targets, strip: s1, notes: notesNow() });
		const oneR = [
			['white', W.enter({ supply: 'typical' }) === false && !W.active],
			['bench', BEN.enter({}) === false && !BEN.active],
			['twin', T.enter({ pull: false }) === false && !T.active],
		];
		check('release: one slice at a time: H5, H9 and slice C are refused while H4 is on', oneR.every(([, ok]) => ok), oneR);
		const mouseP1 = scene.getObjectByName('Release_MouseTarget_P1');
		check('release: the mouse\'s two place targets stand on the close-up (a desktop path; they draw nothing)', !!mouseP1 && !!scene.getObjectByName('Release_MouseTarget_P2') && mouseP1.material.visible === false, { p1: !!mouseP1 });
		// The hint passthrough: the world's own name reaches the beat's way ring.
		const hOk = world.hands.hint('release-guess', 1);
		await frames(30);
		const wayOn = REL.status().way;
		world.hands.hint('release-take', 1);
		await frames(10);
		const wayOther = REL.status().way;
		world.hands.hint(null, 0);
		await frames(2);
		check('release hint: world.hands.hint(\'release-guess\', 1) reaches H4 (the ring at the two places while the ask is "guess"; the hands-hint layer draws nothing); a name that is not the ask now shows nothing; off with level 0', hOk === true && wayOn.shown && wayOn.what === 'release-guess' && hintNow().what === null && !wayOther.shown && !REL.status().way.shown, { wayOn, wayOther, layerHint: hintNow().what });
		await take('w9-release');
		// The guess and both puffs by the call path (the mouse's); the strip's «Загвар» while a puff plays.
		const guessed = REL.guessAt(1);
		await frames(4);
		const askTake = REL.ask === 'take' && REL.way === 'release-take';
		// One puff at a time: the second place as soon as the puffer takes it (refilled).
		let sawModel = false;
		const watchModel = () => {
			if (strip()[2] === MODEL) sawModel = true;
		};
		const r0 = REL.releaseAt(0, 'call');
		const r1 = await until(() => {
			watchModel();
			return REL.releaseAt(1, 'call');
		}, 10);
		const fates = await until(() => {
			watchModel();
			return seen('hands', 'fates-shown', eR);
		}, 14);
		check('release: the guess and both releases (the call path) go through; while a puff plays the strip reads «Загвар»; `fates-shown` through stage.emit', guessed && askTake && r0 && r1 && fates && sawModel && seen('hands', 'guessed', eR) && seen('hands', 'released', eR), { guessed, askTake, r0, r1, fates, sawModel, step: REL.step });
		lever.show(true);
		await frames(3);
		check('release: the close-up\'s lever shown by anyone while H4 is on is away again within a frame (the wheel is the one writer of the age)', !lever.status().visible, lever.status().visible);
		const skR = REL.skip();
		await frames(8);
		const cs2 = cu.status();
		const doneR = lastHands('release-done', eR);
		check('release: skip() gives the end state (age 25) and the WORLD follows: the close-up and its timeline at 25, `release-done { skipped }` through stage.emit', skR && REL.done && cs2.age === 25 && cs2.slab.age === 25 && !!doneR && doneR.skipped === true, { age: cs2.age, slab: cs2.slab.age, done: doneR });

		// ── H9: the habit bench at L3 (entered in the covered frame that leaves L3W) ──
		part = 'bench';
		let inB = null;
		const eB = events.length;
		await world.goTo('L3', { cause: 'lesson', onSwap: () => (inB = BEN.enter({})) });
		await frames(10);
		part = 'release';
		check('release: the level change back to the section puts H4 away by itself (inactive, its tray off, no H4 clock or note on the strip)', !REL.active && !relRoot.visible && !notesNow().includes(STRINGS['RELS.note.2']), { active: REL.active, root: relRoot.visible });
		part = 'bench';
		const benchRoot = scene.getObjectByName('Bench_Root');
		const sB = strip();
		check('bench: enter() inside the covered frame of the level change to the section is at once (true): at L3 with the bench in the section\'s place (the section hidden), phase "board", ask "token", way "bench-token"; the strip is the lab\'s own (magnification, scale, «Зогссон») with no note of the hidden section', inB === true && BEN.active && BEN.phase === 'board' && BEN.ask === 'token' && BEN.way === 'bench-token' && !!benchRoot && benchRoot.visible && !cutRoot.visible && world.place === 'L3' && sB.join() === BEN.strip().join() && sB[2] === STOPPED && stage.stripContent.note === '', { inB, phase: BEN.phase, ask: BEN.ask, strip: sB, lab: BEN.strip(), note: stage.stripContent.note });
		const handleOwner = hands.getGrabbable('Twin_Handle');
		const oneB = [
			['twin', T.enter({ pull: false }) === false && !T.active],
			['white', W.enter({ supply: 'typical' }) === false],
			['release', REL.enter({}) === false],
		];
		check('bench: one slice at a time: slice C\'s lab (the other owner of `Twin_Handle`) and the others are refused while H9 is on; one `Twin_Handle` is registered', oneB.every(([, ok]) => ok) && !!handleOwner, { oneB, handle: !!handleOwner });
		const hB = world.hands.hint('bench-token', 1);
		await frames(30);
		const wB = BEN.status().way;
		world.hands.hint(null, 0);
		await frames(2);
		check('bench hint: world.hands.hint(\'bench-token\', 1) reaches H9 (its ring at a token on the board); off with level 0', hB === true && wB.shown && !BEN.status().way.shown, { wB });
		await take('w10-bench');
		const skB = BEN.skip();
		const pulled = await until(() => BEN.done && seen('hands', 'pulled', eB), 10);
		await frames(6);
		const nx = BEN.next('caption');
		check('bench: skip() gives the finished run (phase "result", `pulled` through stage.emit, a count for each twin); next(\'caption\') goes on ("next"); the strip stays the lab\'s', skB && pulled && BEN.phase === 'result' && BEN.result.kA > 0 && BEN.result.kB > 0 && nx === 'next' && strip()[0] === BEN.strip()[0], { skB, pulled, phase: BEN.phase, kA: BEN.result.kA, kB: BEN.result.kB, next: nx });
		await world.goTo('L2');
		await frames(8);
		check('bench: leaving the section puts H9 away by itself (inactive, its root hidden)', !BEN.active && !benchRoot.visible, { active: BEN.active });

		// ── H2: the scout ride at L4 (asked for before the fade: `want`) ──
		part = 'ride';
		const refusedRide = RD.enter({});
		check('ride: enter() is refused away from L4', refusedRide === false && !RD.active, { place: world.place });
		world.ride.setNumber(1);
		RD.want({ lengthS: 20 });
		const eD = events.length;
		await world.goTo('L4', { cause: 'lesson', motion: 'fade' });
		await frames(6);
		const st0 = RD.status();
		check('ride: want() before the fade into L4 brings H2 in its covered frame (the world\'s `arrive`): phase "card", ask "take", way "ride-token"; the panorama plan gives option A (no white cell, no RIDE.note.1 on the strip), the decided form', RD.active && RD.phase === 'card' && RD.ask === 'take' && RD.way === 'ride-token' && RD.option === 'A' && st0.probe && st0.probe.option === 'A' && !RD.wanted && RD.labelKey === null && !notesNow().includes(STRINGS['RIDE.note.1']), { phase: RD.phase, ask: RD.ask, option: RD.option, probe: st0.probe, notes: notesNow() });
		const still = await until(() => RD.handsOn && world.hands.status().enabled, 6);
		const hR = world.hands.hint('ride-token', 1);
		await frames(30);
		const wR = RD.status().way;
		world.hands.hint(null, 0);
		check('ride: at the still start pose the hands layer is on at L4 (handsOn); world.hands.hint(\'ride-token\', 1) reaches H2\'s ring', still && hR === true && !!wR.what && wR.shown, { still, way: wR, enabled: world.hands.status().enabled });
		const placed = RD.placeToken('middle', 'call');
		await frames(4);
		const went = RD.go(null);
		const riding = await until(() => RD.phase === 'riding' && world.ride.state === 'motion', 8);
		let layerOn = 0;
		let handsOnRiding = 0;
		for (let i = 0; i < 60; i++) {
			await frames(1);
			if (world.hands.status().enabled) layerOn++;
			if (RD.handsOn) handsOnRiding++;
		}
		check('ride: the prediction placed, «Явах» by go(): while the ride MOVES the hands layer is off at L4 in every frame (UI-150 as amended, J.33) and H2 is not handsOn', placed && went && riding && layerOn === 0 && handsOnRiding === 0 && seen('hands', 'predicted', eD) && seen('hands', 'ride-start', eD), { placed, went, riding, layerOn, handsOnRiding, state: world.ride.state });
		await take('w11-ride');
		RD.skip();
		const arrived = await until(() => RD.phase !== 'riding' && RD.phase !== 'card', 14);
		await frames(10);
		RD.skip();
		const answered = await until(() => RD.done && seen('hands', 'answer-shown', eD), 10);
		const ans = lastHands('answer-shown', eD);
		check('ride: Skip in the motion takes the ride to the still arrival; Skip there gives the answer at once (`answer-shown` with RIDE.fbr.9 first, done)', arrived && answered && !!ans && Array.isArray(ans.lines) && ans.lines[0] === 'RIDE.fbr.9', { arrived, answered, phase: RD.phase, lines: ans ? ans.lines : null });
		await world.goTo('L2');
		await frames(8);
		check('ride: leaving L4 puts H2 away by itself (inactive); the hands layer is on again at L2', !RD.active && world.hands.status().enabled, { active: RD.active, enabled: world.hands.status().enabled });
		await rest('right');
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

		// A Slice A on the real world: the legend plate with the overlay, the body's heart untouched.
		part = 'heart';
		await world.showBody();
		await until(() => world.place === 'L0', 6);
		await frames(20);
		const A = world.hands.heart;
		const legendPlate = scene.getObjectByName('UI_RoomLegend');
		const bodyHand = world.body.heart.material.uniforms.uHand.value;
		const inA = A.enter();
		await frames(6);
		const copyAt = posOf(A.copy.group);
		// The copy on its stand (with its ring), before it is taken: for the legend's clearance.
		const standBox = [0, 0.1].map((drop) => angularBox([A.copy.group, A.ring], drop));
		await D.aimAt('right', V(0.24, 0.9, -0.2), copyAt);
		device('right').updateButtonValue('squeeze', 1);
		const tookA = await until(() => A.held === 'right', 4);
		await setButton('right', 'squeeze', 0, 6);
		setDevice('right', V(0.1, 1.0, -0.36));
		await frames(6);
		const legendBefore = legendPlate.visible;
		device('right').updateButtonValue('trigger', 1);
		const shutA = await until(() => A.shutNow, 2);
		await frames(30);
		const legendNow = world.report().legend;
		check('slice A on the world: at the shut the ROOM\'S OWN legend plate stands (both rows, ROOM.call.1-2) while the overlay is on the copy; the body\'s own heart shows nothing of the pinch (its `uHand` 0 0 0 0, another material than the copy\'s)', inA && tookA && shutA && !legendBefore && legendPlate.visible && legendNow.rows.join() === 'enough,short' && legendNow.want.pinch && !legendNow.want.state && A.status().uHand[1] > 0.99 && bodyHand.lengthSq() === 0 && A.copy.mesh.material !== world.body.heart.mesh.material, { legendBefore, legend: legendNow, uHand: A.status().uHand, bodyHand: bodyHand.toArray() });
		// Defect 5: where the plate stands, from E and from E - 0.10 (every
		// drawn vertex), against the copy on its stand, the reading card, the
		// strip, the pause handle's row, the monitor and the body's heart.
		const side = stage.controlSide;
		const span = (yaw, s) => (s > 0 ? [yaw[0], yaw[1]] : [-yaw[1], -yaw[0]]);
		const B = BODY_UI.bar;
		const fixed = {
			card: [...span(BODY_UI.card.yaw, side), BODY_UI.card.bottom, BODY_UI.card.topMax],
			strip: [...span(BODY_UI.strip.yaw, -side), BODY_UI.strip.bottom, BODY_UI.strip.top],
			pauseHandle: [B.disc.yaw - B.disc.deg / 2, B.disc.yaw + B.disc.deg / 2, B.disc.elev - B.disc.deg / 2, B.disc.elev + B.disc.deg / 2],
			pauseLabel: [B.label.yaw[0], B.label.yaw[1], B.label.elev - B.label.deg / 2, B.label.elev + B.label.deg / 2],
			skipChip: [B.chip.yaw[0], B.chip.yaw[1], B.chip.elev - B.chip.deg / 2, B.chip.elev + B.chip.deg / 2],
		};
		const layout = [0, 0.1].map((drop, i) => {
			const plate = angularBox([legendPlate], drop);
			const others = { copyOnStand: standBox[i], ...fixed, bodyHeart: angularBox([world.body.heart.mesh], drop) };
			if (stage.monitor && stage.monitor.group && stage.monitor.group.visible) others.monitor = angularBox([stage.monitor.group], drop);
			const gaps = {};
			for (const key of Object.keys(others)) gaps[key] = boxGap(plate, others[key]);
			return { eye: drop ? 'E-0.10' : 'E', plate, gaps, min: Math.min(...Object.values(gaps)) };
		});
		check('slice A on the world: the legend plate stands clear (>= 1 degree: RU-11) of the copy on its stand, the reading card, the strip, the pause handle with its label, the Skip chip, the ECG monitor and the body\'s own heart, from the eye at E and at E - 0.10 (every drawn vertex of the plate; the card, the strip and the handle row by the layout\'s own rectangles)', layout.every((l) => l.min >= 1) && layout[0].plate[3] <= 20.5, layout);
		lookDown(-4);
		await frames(4);
		await take('w0-heart-legend');
		lookDown(34);
		await setButton('right', 'trigger', 0, 4);
		device('right').updateButtonValue('trigger', 1);
		await until(() => !A.shutNow, 2);
		await setButton('right', 'trigger', 0, 3);
		const stillThere = legendPlate.visible && A.status().pinch.overlayLevel > 0;
		const legendGone = await until(() => !legendPlate.visible, 4);
		const clearedAt = A.status().pinch.overlayLevel;
		// The heart state's own legend (L2, "what if": blocked) and the pinch's
		// do not take each other's plate away.
		await world.goTo('L2', { motion: 'fade' });
		await frames(10);
		world.setHeart('blocked');
		await frames(4);
		const stateOn = legendPlate.visible && world.report().legend.want.state;
		const heldAtL2 = A.held;
		device('right').updateButtonValue('trigger', 1);
		const shut2 = await until(() => A.shutNow, 2);
		await frames(4);
		const both = world.report().legend.want;
		await setButton('right', 'trigger', 0, 4);
		device('right').updateButtonValue('trigger', 1);
		await until(() => !A.shutNow, 2);
		await setButton('right', 'trigger', 0, 3);
		const pinchOff = await until(() => !world.report().legend.want.pinch, 4);
		const keptByState = legendPlate.visible && world.report().legend.want.state;
		const bodyClean2 = bodyHand.lengthSq() === 0;
		A.leave();
		world.setHeart('rest');
		await frames(4);
		check('slice A on the world: the legend stands until the overlay has cleared (still there while it ramps off, gone at level 0); with the heart state\'s own overlay on at L2 the plate stands for both and STAYS when the pinch\'s overlay has cleared; after leave() nothing of the slice is left (the body\'s heart never got a hand value)', stillThere && legendGone && clearedAt === 0 && stateOn && shut2 && both.pinch && both.state && pinchOff && keptByState && bodyClean2 && !A.active && !legendPlate.visible && bodyHand.lengthSq() === 0, { stillThere, legendGone, clearedAt, stateOn, heldAtL2, shut2, both, pinchOff, keptByState, legend: legendPlate.visible });
		await rest('right');

		// ── T-013: H4, H9, H2 on the real world (before the tear) ──
		await runPhase3();

		// ── T-012: H5, H6, H7 on the real world (before the tear: H5, H6; then H7) ──
		await runPhase2({ A, legendPlate, bodyHand });

		// 0 The place: only at the section.
		part = 'rescue';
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
		const STOPPED = STRINGS['STRIP.fld.time.1'];
		const SPED = STRINGS['STRIP.fld.time.6'];
		check('twin: setPullAllowed(true) frees the handle; skip() gives a finished run (a count for each twin, never 0 or 100), `done`, the `result` event through stage.emit; over a SKIPPED result the strip clock reads «Зогссон» (nothing ran: there is no rate to show)', allowed && T.done && r.kA > 0 && r.kA < 100 && r.kB > 0 && r.kB < 100 && seen('hands', 'result', e2) && strip()[2] === STOPPED && T.module.clock === 'stopped', { kA: r.kA, kB: r.kB, hA: r.hA, hB: r.hB, strip: strip() });

		// The strip's clock through two real pulls (bio build review 2.5, defect 15).
		const tray = scene.getObjectByName('Twin_Tray');
		const knob = scene.getObjectByName('Twin_Handle');
		const along = V(1, 0, 0).applyQuaternion(quatOf(tray));
		const above = V(0, 0, 1).applyQuaternion(quatOf(tray));
		const RAIL = TWIN_LAB.tray.rail;
		/** The rule of the row itself (SCRIPT {Y}, QA 3.3): whole years only within 5 %. */
		const rateOf = (y) => {
			const whole = Math.round(y);
			return whole >= 1 && Math.abs(whole - y) / y <= AGE_LABEL_TOLERANCE ? fill('STRIP.fld.time.9', { Y: whole })[0] : fill('STRIP.fld.time.4', { MO: Math.max(1, twoFigures(12 * y)) })[0];
		};
		async function grabHandle() {
			await palmTo('right', posOf(knob).addScaledVector(above, RAIL.grabAboveM + 0.07));
			await setButton('right', 'trigger', 1);
			return T.module.held === 'right';
		}
		/** The holding hand `metres` along the rail in `steps` frames; the clock values seen on the way. */
		async function stroke(metres, steps) {
			const from = posOf(raySpace('right'));
			const clocks = new Set();
			for (let i = 1; i <= steps; i++) {
				setDevice('right', from.clone().addScaledVector(along, (metres * i) / steps));
				await frames(1);
				clocks.add(strip()[2]);
			}
			return [...clocks];
		}
		T.rerun();
		const fresh = await until(() => T.phase === 'setup', 4);
		await frames(6);
		const atSetup = strip()[2];
		const took1 = await grabHandle();
		await frames(6);
		const heldStill = strip()[2];
		const run1 = await stroke(0.12, 30);
		// The hand holds the handle still half way: once the age has caught up, nothing runs.
		const restHeld = await until(() => strip()[2] === STOPPED, 4);
		const midAge = T.status().age;
		await setButton('right', 'trigger', 0, 20);
		const restFree = strip()[2] === STOPPED && T.phase === 'pull' && T.module.held === null && midAge > 20 && midAge < 60;
		const took2 = await grabHandle();
		const run2 = await stroke(0.05, 12);
		await setButton('right', 'a-button', 1);
		await setButton('right', 'a-button', 0);
		const calmOn = await until(() => getSessionState().calm, 2);
		await frames(8);
		const calmClock = strip()[2];
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		await setButton('right', 'trigger', 0, 6);
		const took3 = await grabHandle();
		const run3 = await stroke(0.2, 40);
		const res1 = await until(() => T.phase === 'result', 6);
		await frames(6);
		const p1 = T.status().pull;
		const y1 = T.result.yearsPerSecond;
		const clock1 = strip()[2];
		check('twin strip: «Зогссон» at the set-up and with the handle in the hand before it moves; «Хурдасгасан» only while the handle is in a hand and the age is running; «Зогссон» again with the handle held still half way, let go half way, and in Calm (the pull goes on afterwards)', fresh && atSetup === STOPPED && took1 && heldStill === STOPPED && run1.includes(SPED) && restHeld && restFree && took2 && run2.includes(SPED) && calmOn && calmClock === STOPPED && took3 && run3.includes(SPED) && res1, { atSetup, heldStill, run1, restHeld, restFree, midAge, run2, calmClock, run3 });
		check('twin strip: once the result stands the clock is the rate of the pull just shown: 50 years / the seconds in which the age actually ran (the rests and the pause are not in them), in whole years because those are within 5 % of it', res1 && Math.abs(y1 - 50 / T.result.seconds) < 0.01 && p1.wallSeconds > T.result.seconds + 1 && clock1 === rateOf(y1) && clock1 === fill('STRIP.fld.time.9', { Y: Math.round(y1) })[0] && T.module.clock === 'result', { clock: clock1, yearsPerSecond: y1, movingS: T.result.seconds, wallS: p1.wallSeconds });
		await rest('right');
		// A slow, steady pull (about 6.5 years a second): not within 5 % of a whole year, so months.
		T.rerun();
		const fresh2 = await until(() => T.phase === 'setup', 4);
		await frames(6);
		const atSetup2 = strip()[2];
		const took4 = await grabHandle();
		const g4 = posOf(raySpace('right'));
		const slowFor = 7.9;
		const slowClocks = new Set();
		const tSlow = performance.now();
		while (T.phase !== 'settle' && T.phase !== 'result' && performance.now() - tSlow < 16000) {
			// The hand keeps just ahead of the lab's own moving seconds: a steady pull whatever the frame rate.
			setDevice('right', g4.clone().addScaledVector(along, RAIL.travelM * Math.min(1.02, (T.status().pull.seconds + 0.03) / slowFor)));
			await frames(1);
			slowClocks.add(strip()[2]);
		}
		const res2 = await until(() => T.phase === 'result', 4);
		await frames(6);
		const y2 = T.result.yearsPerSecond;
		const clock2 = strip()[2];
		const months = fill('STRIP.fld.time.4', { MO: twoFigures(12 * y2) })[0];
		check('twin strip: a slow pull whose rate is NOT within 5 % of a whole year is shown in months, to two significant figures («Секундэд {MO} сар»), never rounded up to a year too many; «Зогссон» after the covered reset, «Хурдасгасан» during the pull', fresh2 && atSetup2 === STOPPED && took4 && slowClocks.has(SPED) && res2 && Math.abs(Math.round(y2) - y2) / y2 > AGE_LABEL_TOLERANCE && clock2 === months && clock2 === rateOf(y2) && clock2 !== fill('STRIP.fld.time.9', { Y: Math.round(y2) })[0], { clock: clock2, yearsPerSecond: y2, movingS: T.result.seconds, wholeYearsWouldBe: Math.round(y2), offBy: round(Math.abs(Math.round(y2) - y2) / y2, 1000) });
		await rest('right');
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
			for (const key of ['heart', 'release', 'bench', 'ride', 'white', 'time', 'platelets', 'rescue', 'twin']) {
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
	/** The legend's on / off calls (the world shows the room's plate). */
	const legendLog = [];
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
				onHeartOverlay: (on) => legendLog.push(on),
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
	const { pulses, V, device, posOf, stubActuators, setDevice, aimAt, setButton, rest, lookDown, take, tipTo, pointer } = D;
	const ID = HEART_SLICE.id;
	/** `part=first`: only the first-timer block (T-013), after the set-up. */
	const onlyFirst = query.part === 'first';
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
		// The copy's OWN hand values; the body's heart must never get any.
		const U = feature.copy.material.uniforms.uHand.value;
		const BU = body.heart.material.uniforms;
		const bodyClean = () => BU.uHand.value.lengthSq() === 0 && BU.uLocatorOn.value === bodyMark0;
		const bodyMark0 = BU.uLocatorOn.value;
		/** The body heart's own uniform values (the beat's shared phase apart). */
		const bodySnap = () => JSON.stringify(Object.keys(BU).filter((k) => k !== 'uPhase' && k.indexOf('fog') !== 0 && BU[k] !== feature.copy.material.uniforms[k]).map((k) => [k, BU[k].value && BU[k].value.isTexture ? BU[k].value.uuid : BU[k].value]));
		const body0 = bodySnap();
		const programs0 = renderer.info.programs.length;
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

		/**
		 * FIRST-TIMER (T-013, D-063 (3)): the gestures of the owner's first try
		 * on the live route, each on a held copy with the artery open: the
		 * take by the TRIGGER with the finger then RESTING on it (never back to
		 * 0); the WHOLE hand squeezing (grip and trigger together); the GRIP
		 * alone; the OTHER hand's finger at the marked artery; and nothing at
		 * all (the on-hand demonstration). Written against the fixed slice: on
		 * the slice of 5a17ab3 checks 1-4 fail (the cause, in the hand-back).
		 */
		async function firstTimer() {
			// (The slice's own demonstration values; the fallback lets the block run on an older slice.)
			const DEMO = HEART_SLICE.demo || { afterS: 6, periodS: 2, curl: 0.8, markGrow: 0.35, ticks: 3, tick: { strength: 0.15, ms: 12 } };
			if (feature.active) feature.leave();
			feature.enter();
			await frames(4);
			device('left').connected = true;
			await until(() => hands.status().hands.left.tracked, 4);
			await rest('left');
			await rest('right');
			await frames(6);
			const copyHome = posOf(feature.copy.group);
			const hand0 = V(0.24, 0.9, -0.2);
			const held = () => hands.holderOf(ID) === 'right';
			const releases = () => hands.status().counts.releases;
			const ticksOf = (n) => pulses.right.slice(n).filter((p) => p[0] === DEMO.tick.strength && p[1] === DEMO.tick.ms).length;
			/** Takes the copy with the right hand by a pull with `btn`, then lets that button go to `restAt`. */
			async function takeBy(btn, restAt = 0) {
				await aimAt('right', hand0, copyHome);
				device('right').updateButtonValue(btn, 1);
				const ok = await until(held, 4);
				await setButton('right', btn, restAt, 10);
				setDevice('right', V(0.1, 1.0, -0.36));
				await frames(6);
				return ok;
			}
			/** Every button open, the artery open (a fresh press if it is shut), the copy in the right hand. */
			async function clean() {
				for (const hand of ['left', 'right']) for (const b of ['trigger', 'squeeze']) device(hand).updateButtonValue(b, 0);
				await frames(10);
				if (feature.shutNow) {
					await setButton('right', 'trigger', 1, 8);
					await until(() => !feature.shutNow, 2);
					await setButton('right', 'trigger', 0, 10);
				}
				await rest('left');
				if (!held()) await takeBy('squeeze');
			}
			const fingers = () => (st().fingers || []).map((f) => `${f.who}.${f.btn}:${f.on ? 1 : 0}${f.armed ? 'a' : ''}`).join(' ');

			// F1 taken by the TRIGGER; the finger then RESTS on it at 0.25 (a
			// real finger rarely reads 0); a full press.
			const took = await takeBy('trigger', 0.25);
			await setButton('right', 'trigger', 1, 6);
			const f1 = await until(() => feature.shutNow, 1.5);
			check('first-timer 1: taken by a TRIGGER pull, the finger then resting on the trigger at 0.25 (never back to 0), a full press shuts the artery; the copy stays in the hand', took && f1 && held(), { took, shut: f1, latch: st().latch, fingers: fingers() });
			await clean();

			// F2 the WHOLE HAND squeezes, as one squeezes a thing one holds.
			const r2 = releases();
			device('right').updateButtonValue('squeeze', 1);
			device('right').updateButtonValue('trigger', 1);
			await frames(6);
			const f2 = await until(() => feature.shutNow, 1.5);
			check('first-timer 2: the WHOLE hand squeezes (grip and trigger together): the artery shuts and the copy stays on the palm (nothing puts it back)', f2 && held() && releases() === r2, { shut: f2, held: hands.holderOf(ID), releases: releases() - r2, state: g().state });
			await clean();

			// F3 the GRIP alone (the middle finger closes on the thing held).
			const r3 = releases();
			await setButton('right', 'squeeze', 1, 6);
			const f3 = await until(() => feature.shutNow, 1.5);
			await setButton('right', 'squeeze', 0, 10);
			const latched3 = feature.shutNow && held();
			await setButton('right', 'squeeze', 1, 6);
			const open3 = await until(() => !feature.shutNow, 1.5);
			check('first-timer 3: the GRIP alone squeezes too: a full press shuts the artery, it latches when the grip opens, the next grip press opens it; the copy stays in the hand throughout', f3 && latched3 && open3 && held() && releases() === r3, { shut: f3, latched3, open3, releases: releases() - r3 });
			await clean();

			// F4 the OTHER hand's index finger at the marked artery, its trigger.
			const markAt = posOf(feature.copy.mark);
			await tipTo('left', markAt);
			await frames(4);
			const claimed = hands.status().hands.left.claimed === true && pointer('left').suppressed === 1;
			const tipGap = (hands.tip('left', V(0, 0, 0)) || V(9, 9, 9)).distanceTo(markAt);
			await setButton('left', 'trigger', 1, 6);
			const f4 = await until(() => feature.shutNow, 1.5);
			await setButton('left', 'trigger', 0, 10);
			const latched4 = feature.shutNow;
			await setButton('left', 'trigger', 1, 6);
			const open4 = await until(() => !feature.shutNow, 1.5);
			await setButton('left', 'trigger', 0, 6);
			await rest('left');
			await frames(4);
			const freed = hands.status().hands.left.claimed === false && pointer('left').suppressed === 0;
			check('first-timer 4: with the copy in one hand, the OTHER hand\'s finger at the marked artery and its trigger shut it (latched when let go; the next press there opens it); that hand has no ray while it works there, and gets its ray back when it leaves; the copy stays in the holding hand', f4 && latched4 && open4 && held() && claimed && freed, { claimed, shut: f4, latched4, open4, freed, tipToMarkMm: round(tipGap * 1000, 10) });
			await clean();

			// F5 NOTHING: the on-hand demonstration after the take.
			feature.leave();
			feature.enter();
			await frames(4);
			const tk = await takeBy('squeeze');
			const tTake = performance.now();
			const n5 = pulses.right.length;
			const baseW = body.heart.material.uniforms.uLocator.value.w;
			const copyW = () => feature.copy.material.uniforms.uLocator.value.w;
			const rows = [];
			let firstAt = null;
			await until(() => {
				const p = hands.status().hands.right.pinchShown;
				const s = (performance.now() - tTake) / 1000;
				rows.push([s, p, copyW() / baseW, st().uHand[1], st().uHand[2]]);
				if (p > 0.02 && firstAt === null) firstAt = s;
				return s >= DEMO.afterS + 3.3 * DEMO.periodS;
			}, DEMO.afterS + 3 * DEMO.periodS + 3);
			const during = rows.filter((r) => firstAt !== null && r[0] >= firstAt);
			const curlMax = Math.max(0, ...during.map((r) => r[1]));
			const growMax = Math.max(1, ...during.map((r) => r[2]));
			// (The read-out rounds the curl to 0.01: the frames just before the first one it shows are left out.)
			const before = rows.filter((r) => firstAt === null || r[0] < firstAt - 0.15);
			// Its rhythm: the times the curl rises through 90 % of its depth.
			const peaks = [];
			for (let i = 1; i < during.length; i++) if (during[i - 1][1] < curlMax * 0.9 && during[i][1] >= curlMax * 0.9) peaks.push(during[i][0]);
			const periodS = peaks.length >= 2 ? (peaks[peaks.length - 1] - peaks[0]) / (peaks.length - 1) : null;
			const noColour = during.every((r) => r[3] === 0 && r[4] === 0) && st().uHand[0] === 0;
			const demo5 = st().demo || {};
			check(`first-timer 5: the copy taken and NOTHING pressed: about ${DEMO.afterS} s after the take the holding glove's index finger curls slowly (<= 1 Hz) and the LAD's mark ring pulses (radius, never a tissue colour: no narrowing, overlay or motion value moves); three soft ticks with the first curls; nothing before`, tk && firstAt !== null && Math.abs(firstAt - DEMO.afterS) < 0.6 && curlMax >= DEMO.curl - 0.05 && growMax >= 1 + DEMO.markGrow - 0.05 && before.every((r) => r[1] === 0 && Math.abs(r[2] - 1) < 1e-6) && periodS !== null && periodS >= 1 && noColour && ticksOf(n5) === DEMO.ticks && demo5.form === 'pinch' && !feature.shutNow, { firstAtS: firstAt === null ? null : round(firstAt, 100), curlMax: round(curlMax, 100), markGrow: round(growMax, 100), periodS: periodS === null ? null : round(periodS, 100), ticks: ticksOf(n5), noColour, demo: demo5, before: before.filter((r) => r[1] !== 0 || Math.abs(r[2] - 1) >= 1e-6).slice(0, 4) });
			lookDown(30);
			await until(() => hands.status().hands.right.pinchShown > DEMO.curl * 0.8, 3);
			await take('h9-demo');
			lookDown(8);
			// The student acts: the demonstration stops at once (the real finger takes over).
			await setButton('right', 'trigger', 0.5, 8);
			const stopped = hands.status().hands.right.pinchShown === 0 && Math.abs(copyW() / baseW - 1) < 1e-6 && !(st().demo || {}).on;
			await setButton('right', 'trigger', 1, 6);
			const shut5 = await until(() => feature.shutNow, 1.5);
			await setButton('right', 'trigger', 0, 10);
			check('first-timer 5b: a squeeze stops the demonstration at once (the glove shows the real finger, the mark ring its own size) and shuts the artery', stopped && shut5, { stopped, shut: shut5, demo: st().demo });

			// F6 shut and latched at the floor, nothing pressed: the same
			// demonstration asks for the press that opens it.
			const floored = await until(() => feature.floored, (T.fallTo * ts) + 4);
			const tFloor = performance.now();
			const n6 = pulses.right.length;
			const opened6 = await until(() => hands.status().hands.right.pinchShown > 0.02, DEMO.afterS + 2);
			const at6 = secondsSince(tFloor);
			const demo6 = st().demo || {};
			check(`first-timer 6: shut, latched and at the floor with nothing pressed: about ${DEMO.afterS} s later the same demonstration asks for the press that opens it (form 'open'); still shut`, floored && opened6 && Math.abs(at6 - DEMO.afterS) < 0.8 && demo6.form === 'open' && feature.shutNow && ticksOf(n6) <= DEMO.ticks, { floored, atS: round(at6, 100), demo: demo6 });
			await setButton('right', 'trigger', 1, 6);
			const open6 = await until(() => !feature.shutNow, 1.5);
			await setButton('right', 'trigger', 0, 6);
			check('first-timer 6b: the press opens it and the demonstration is off', open6 && hands.status().hands.right.pinchShown === 0 && !(st().demo || {}).on, { open6, demo: st().demo });

			// F7 the GRIP held down all along since the take (holding the thing
			// "for real"): it never pinches, never blocks the demonstration, and
			// never blocks the trigger.
			feature.leave();
			feature.enter();
			await frames(4);
			const tk7 = await takeBy('squeeze', 1);
			const tTake7 = performance.now();
			const demo7 = await until(() => hands.status().hands.right.pinchShown > 0.02, DEMO.afterS + 2);
			const at7 = secondsSince(tTake7);
			const notShut7 = !feature.shutNow;
			await setButton('right', 'trigger', 1, 6);
			const shut7 = await until(() => feature.shutNow, 1.5);
			await setButton('right', 'trigger', 0, 6);
			check('first-timer 7: taken by the grip and the grip held down all along: it does not pinch, the demonstration still comes about 6 s after the take, and the trigger still shuts the artery', tk7 && notShut7 && demo7 && Math.abs(at7 - DEMO.afterS) < 0.8 && shut7 && held(), { atS: round(at7, 100), notShut7, shut7, fingers: fingers() });
			await setButton('right', 'squeeze', 0, 6);
			feature.leave();
			await rest('right');
			await rest('left');
		}
		if (onlyFirst) {
			await firstTimer();
			return;
		}

		// ONE HAND: the left controller is away for the whole main run.
		device('left').connected = false;
		await until(() => !hands.status().hands.left.tracked, 3);
		await rest('right');

		// 0 enter
		const entered = feature.enter();
		await frames(4);
		const copyAt = posOf(feature.copy.group);
		check('enter: the life-size copy on its stand 0.5-0.6 m from E, coronary arteries lit and the LAD marked ON THE COPY ONLY (its own material; the body\'s heart as it was), the ECG switched off, the strip key', entered && feature.active && feature.root.visible && copyAt.distanceTo(eye) > 0.5 && copyAt.distanceTo(eye) < 0.6 && U.w === 1 && ecgHidden && feature.labelKey === (ts === 1 ? 'realSpeed' : 'shortened') && !st().linked && bodyClean(), { m: round(copyAt.distanceTo(eye)), uHand: st().uHand, labelKey: feature.labelKey, linked: st().linked, sizeM: feature.copy.stats().sizeM });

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
		check('shut: at the end of the travel the artery is shut and the supply overlay is on the copy within 1 s', shut && full && overlayS <= 1.2 && U.x === 1 && seen('artery-shut'), { overlayS: round(overlayS, 100), uHand: st().uHand });
		check('own material: the copy draws with its own instance of the heart\'s program (no program added); the BODY\'S OWN heart gets nothing of the pinch (its `uHand` 0 0 0 0, its mark and every other value of its material as before the slice)', !st().linked && body.heart.mesh.material !== feature.copy.mesh.material && feature.copy.mesh.material.type === body.heart.mesh.material.type && renderer.info.programs.length === programs0 && bodyClean() && bodySnap() === body0, { linked: st().linked, programs: [programs0, renderer.info.programs.length], bodyHand: st().bodyHand, same: bodySnap() === body0 });
		check('legend: the overlay\'s legend is asked for in the frame of the shut (the world shows the room\'s plate, ROOM.call.1-2)', legendLog.length === 1 && legendLog[0] === true && st().overlayOn, legendLog);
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
		// Defect 4: the picture is on the copy alone, and the two hearts beat on the one clock.
		const CU = feature.copy.material.uniforms;
		check('copy only: at the floor the copy shows the narrowing (1), the supply overlay (1) and the fallen motion (0.9 lost) on its OWN `uHand`; the body\'s heart has none of them and beats whole; both read the ONE beat clock (the same phase uniform object) and the same flow and light objects', U.x === 1 && U.y >= 0.999 && Math.abs(U.z - (1 - T.floor)) < 0.02 && U !== BU.uHand.value && bodyClean() && CU.uPhase === BU.uPhase && CU.uFlowX === BU.uFlowX && CU.uPulse === BU.uPulse && bodySnap() === body0, { copy: st().uHand, body: st().bodyHand, onePhase: CU.uPhase === BU.uPhase, phase: BU.uPhase.value.toArray().map((v) => round(v, 100)) });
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
		await frames(3);
		check('legend: it stands until the overlay has cleared, then it is taken away (one on, one off)', legendLog.length === 2 && legendLog[1] === false && !st().overlayOn && bodyClean(), legendLog);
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

		// 8 NO PUT BACK BY A PRESS (T-013): the grip squeezes the artery like
		// the trigger; the copy stays in the hand (it goes back at leave, Skip, Calm).
		const releases8 = hands.status().counts.releases;
		// (After the open by itself every button must be open once before it squeezes: it is.)
		await setButton('right', 'squeeze', 0, 6);
		await setButton('right', 'squeeze', 1, 6);
		const gripShut = await until(() => feature.shutNow, 2);
		const at8 = { latch: st().latch, fingers: st().fingers, input: st().input, press: st().press, grip: hands.status().hands.right.grip, pinch: st().pinch };
		await setButton('right', 'squeeze', 0, 6);
		await setButton('right', 'squeeze', 1, 6);
		const gripOpen = await until(() => !feature.shutNow, 2);
		await setButton('right', 'squeeze', 0, 6);
		check('grip: a grip press squeezes the artery like the trigger (shut, latched, the next grip press opens it); no press puts the copy back: it stays in the hand', gripShut && gripOpen && hands.holderOf(ID) === 'right' && hands.status().counts.releases === releases8 && !seen('heart-back:{"why":"put"}'), { gripShut, gripOpen, held: hands.holderOf(ID), releases: hands.status().counts.releases - releases8, at8 });
		check('one hand: the whole slice was done with the right hand alone (the left controller was away)', feature.done && !hands.status().hands.left.tracked, hands.status().hands.left);

		// 9 Two hands tracked: the beat is felt only in the hand that holds.
		device('left').connected = true;
		await until(() => hands.status().hands.left.tracked, 4);
		await rest('left');
		await frames(6);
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
		check('leave: every value back (uHand 0 0 0 0), the copy hidden, the ECG back, the legend off, nothing to take; the body\'s heart was never touched in the whole run', U.x === 0 && U.y === 0 && U.z === 0 && U.w === 0 && !feature.root.visible && !ecgHidden && legendLog[legendLog.length - 1] === false && !hands.getGrabbable(ID) && !feature.active && bodyClean() && bodySnap() === body0 && renderer.info.programs.length === programs0, { uHand: st().uHand, legend: legendLog, programs: [programs0, renderer.info.programs.length] });
		check('events: taken, shut, fell (midpoint), floor, open (by hand and by itself), returning, back, back on the stand (calm, skip)', ['heart-taken', 'artery-shut', 'motion-fell', 'motion-floor', 'artery-open', 'motion-returning', 'motion-back', 'heart-back:{"why":"calm"}', 'heart-back:{"why":"skip"}'].every(seen), events.slice(-12));
		const acts = (what) => events.some((e) => e.indexOf(what) === 0 && !/\(no act\)$/.test(e));
		const noActs = (what) => events.some((e) => e.indexOf(what) === 0 && /\(no act\)$/.test(e));
		check('events: the student\'s own acts carry the action mark (taken, shut, opened by hand); what follows from them does not (fell, floor, opened by itself, returning, back)', ['heart-taken', 'artery-shut', 'artery-open:{"auto":false}'].every(acts) && ['motion-fell', 'motion-floor', 'artery-open:{"auto":true}', 'motion-returning', 'motion-back'].every(noActs), events.slice(0, 10));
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
		// 12 The first-timer's gestures (T-013).
		await firstTimer();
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
