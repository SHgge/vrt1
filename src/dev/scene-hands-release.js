/**
 * @file `?dev=hands-release`: beat H4, "the release test", on its own
 * (owner: xr-interaction-engineer; T-013 step 2, D-063; design
 * docs/lesson/V6-OWNER-TRY-1.md 3.1; bio review
 * docs/reviews/bio-2026-12-13-owner-try-1.md 2.1; dev-only, inert without
 * the URL parameter; contract in src/dev/scene-blank.js).
 *
 * The module src/scenes/hands-release.js with the hands layer, the art's
 * gloves (kit 1), wheel (kit 2), puffer, rings and dots (kit 3) and the
 * REAL wall close-up of route V at its L3W place (WALL_CU: the art's
 * createWallCloseUp with the sim's own particles, createWallCloseUpLdl, the
 * lining state at the patch 1). The `view` adapter below is the one the
 * world needs (`setAge` drives the close-up and its own arrivals), so the
 * selftest proves the wiring src/core/hands-world.js gets.
 *
 * Options:
 *   (none)           free play: the page for the headset. The dial opens
 *                    4 s after both places have played (the lesson's line
 *                    stands in for it); a while after the end the beat
 *                    starts again by itself
 *   glove=standin    the layer's own stand-in hand instead of the art's
 *   demo=guess|play|fates|25   desktop evidence (no selftest): the beat at
 *                    the start / 2.3 s into a release at the patch / both
 *                    played / skipped to 25; the camera on the close-up
 *                    (`cam=tray` for the tray). The mouse works on the
 *                    close-up (one invisible target per place: a guess, then
 *                    a release, as the world's mouse path)
 *   only=selftest    the scripted proof in the emulated XR frame (IWER: two
 *                    controllers, analog trigger and grip, stubbed haptic
 *                    actuators) with captures in shot mode: A the right
 *                    hand (trigger; every rule), B the left hand alone
 *                    (grip only), the FIRST-TIMER block, Calm / skip /
 *                    leave. About 90 s:
 *                      bash tools/shot.sh --timeout 200000 xr dev=hands-release only=selftest audit=1
 *                    `part=a|b|first|calm` runs one block after the set-up.
 *
 * Report (`devScene`): the selftest's checks, the beat's status, the reach
 * rows (E and E - 0.10), the close-up's numbers, the view's calls, haptic
 * counts, the event log; `auditRows()` gives one row for `audit=1`.
 */
import * as THREE from 'three';
import * as gloveKit from '../bio/hands-kit.js';
import * as kit2 from '../bio/hands-kit2.js';
import * as kit3 from '../bio/hands-kit3.js';

import { LDL_FATE, LDL_RELEASE, auditLdlRelease } from '../sim/ldl-release.js';
import { LEVEL_ENVIRONMENT, applyEnvironment } from '../render/environment.js';
import { RELEASE_BEAT, createHandsRelease } from '../scenes/hands-release.js';
import { WALL_CENTRE_Y, createWallCloseUp } from '../bio/wall-closeup.js';
import { applyRoomStockLights, setBioLightPreset, setRoomMood } from '../bio/lighting.js';
import { createSceneFog, setCalmMix, setWorldMix } from '../render/fog.js';
import { getSessionState, leaveCalm, subscribeSessionState } from '../core/session-state.js';
import { reachCheck, startHands } from '../core/hands.js';
import { startCore, updateCore } from '../core/core.js';
import { EYE_Y } from '../core/layout.js';
import { WALL_CU } from '../core/u02-layout.js';
import { addWorldMixSink } from '../core/fade.js';
import { createWallCloseUpLdl } from '../sim/wall-ldl.js';
import { getHapticCounts } from '../core/haptics.js';
import { getPlacement } from '../core/placement.js';

const round = (n, k = 1000) => Math.round(n * k) / k;
const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
/** D-048: the slate clear and fog colour of route V at L0-L3. */
const SLATE = 0x1d2733;
/** The L3 UI stands above this elevation (H6's dev scene): what rests on
 *  the tray must stay below it. */
const UI_FLOOR_DEG = -24.75;

// ── Driver helpers (pattern of src/dev/scene-hands-platelets.js) ────────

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
		setDevice(hand, V(hand === 'left' ? -0.3 : 0.3, 0.7, -0.1));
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

/**
 * Route V's wall close-up at its L3W place (u02-world's set-up) and the
 * `view` adapter of the beat (the world's wiring).
 */
function buildCloseUp(root) {
	const wallRoot = new THREE.Group();
	wallRoot.name = 'Dev_WallCloseUpWorld';
	root.add(wallRoot);
	const cu = createWallCloseUp({ age: 15 });
	const pivot = new THREE.Group();
	pivot.name = 'Dev_WallCloseUpPivot';
	pivot.add(cu.group);
	wallRoot.add(pivot);
	const P = WALL_CU;
	pivot.position.set(0, EYE_Y + P.R * Math.sin(P.elev * DEG), -P.R * Math.cos(P.elev * DEG));
	pivot.rotation.set((P.elev + P.tilt) * DEG, 0, 0);
	cu.group.position.set(0, -WALL_CENTRE_Y, 0);
	wallRoot.rotation.y = -P.yaw * DEG;
	const ldl = createWallCloseUpLdl(cu, { distance: WALL_CU.R });
	// The patch holds more (route hands: EFRT.fbr.3 stands at P2; main: W4-01's press).
	ldl.setLiningState(1);
	ldl.update(15, true);
	const calls = { setAge: [], clock: [], near: [] };
	let clockKey = null;
	let near = null;
	const view = {
		closeUp: cu,
		setAge(age) {
			cu.setAge(age);
			ldl.update(age);
			calls.setAge.push(round(age, 100));
			if (calls.setAge.length > 400) calls.setAge.shift();
		},
		setStripClock(key, lapse) {
			clockKey = key;
			calls.clock.push(lapse ? `${key}:${lapse.unit}:${lapse.value}` : String(key));
			if (calls.clock.length > 24) calls.clock.shift();
		},
		setNear(on) {
			near = on;
			calls.near.push(on);
			if (calls.near.length > 24) calls.near.shift();
		},
	};
	return { cu, ldl, view, calls, clockKey: () => clockKey, near: () => near, lastAge: () => calls.setAge[calls.setAge.length - 1] };
}

export function startDevScene(globals, frameHooks, options) {
	const { scene, camera, renderer, player, controllers, controls } = globals;
	const params = options.params || {};
	const query = params.query || {};
	const only = String(query.only || '').split(',');
	const selftest = only.includes('selftest');
	const part = typeof query.part === 'string' ? query.part : 'all';
	const demo = typeof query.demo === 'string' ? query.demo : null;
	const opts = { selftest, part, demo, shot: !!params.shot, glove: query.glove === 'standin' ? 'standin' : 'art' };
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
	applyRoomStockLights(scene.getObjectByName('Light_Key'), scene.getObjectByName('Light_Hemisphere'));
	setBioLightPreset('room');
	setRoomMood('v4');
	applyEnvironment(scene, LEVEL_ENVIRONMENT.L3);
	scene.background = new THREE.Color(SLATE);
	scene.fog.color.setHex(SLATE);

	const root = new THREE.Group();
	root.name = 'Dev_HandsRelease';
	scene.add(root);
	const far = buildCloseUp(root);
	const { cu, ldl } = far;

	const events = [];
	const layerEvents = [];
	const hands = startHands({
		renderer,
		scene,
		camera,
		interactions,
		core,
		createGlove: opts.glove === 'art' ? gloveKit.createGlove : undefined,
		onEvent: (e) => {
			layerEvents.push(`${e.type}:${e.id || ''}:${e.hand || ''}${e.how ? `:${e.how}` : ''}${e.why ? `:${e.why}` : ''}`);
			if (layerEvents.length > 60) layerEvents.shift();
		},
	});
	const dialAfter = selftest || demo ? null : 4;
	const rel = createHandsRelease({
		hands,
		renderer,
		camera,
		kit: kit2,
		kit3,
		view: far.view,
		dialAfterS: dialAfter,
		onEvent: (e) => {
			events.push({ ...e, at: performance.now() });
			if (events.length > 200) events.shift();
		},
	});
	root.add(rel.group);
	if (!selftest) rel.enter({});

	// The mouse path (the world's wiring for a desktop): one invisible target
	// per place on the close-up's cut face; a press guesses, then releases.
	const mouseTargets = [];
	{
		const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
		for (let k = 0; k < 2; k++) {
			const pl = rel.parts.place[k];
			const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2 * pl.rx, 0.2), mat);
			mesh.name = `Dev_Release_MouseTarget_P${k + 1}`;
			mesh.position.set(pl.cx, -0.07, 0.004);
			cu.anchors.particles.add(mesh);
			mouseTargets.push(mesh);
			interactions.registerTarget({
				id: `Dev_Release_Place_${k}`,
				mesh,
				rect: { x: 0, y: 0, w: 2 * pl.rx, h: 0.2 },
				// A desktop only: in a session the controllers act through the
				// module's own aim (a controller press here would do it twice).
				enabled: () => !renderer.xr.isPresenting && rel.active && (rel.step === 'guess' || rel.step === 'release' || rel.step === 'read'),
				// Controllers act through the module's own aim; only the mouse here.
				onPress: (src) => {
					if (src && src.kind === 'mouse') {
						if (rel.step === 'guess') rel.guessAt(k);
						else rel.releaseAt(k, 'call');
					}
				},
			});
		}
	}

	subscribeSessionState((s, prev) => {
		if (s.calm === prev.calm) return;
		ldl.setCalm(s.calm);
	});

	// ── The per-frame monitor (selftest): what is drawn, every frame ─────
	const mon = { frames: 0, outside: 0, simOutside: 0, worst: null, glideFrames: 0, glideBack: 0, glideWorst: null, glideLast: new Float64Array(2 * LDL_RELEASE.dots), simLast: new Float64Array(2 * LDL_RELEASE.dots), glideStart: new Float64Array(2 * LDL_RELEASE.dots), seen: new Uint8Array(2 * LDL_RELEASE.dots), eye0: [new THREE.Vector3(), new THREE.Vector3()], eyeMoveMax: 0, wasGliding: [false, false], onLining: 0, touch: new Float64Array(2 * LDL_RELEASE.dots), lastClock: 0 };
	const W = cu.zones.window;
	const CH = cu.zones.channel;
	const _p = new THREE.Vector3();
	const _q = new THREE.Vector3();
	const _e = new THREE.Vector3();
	function monitor() {
		if (!rel.active) return;
		mon.frames++;
		const st = rel.status();
		const o = rel.out.dots;
		for (let i = 0; i < o.count; i++) if (o.level[i] > 0 && (o.x[i] < W.x0 - 1e-6 || o.x[i] > W.x1 + 1e-6)) mon.simOutside++;
		const eye = renderer.xr.isPresenting ? renderer.xr.getCamera().getWorldPosition(_e) : camera.getWorldPosition(_e);
		for (let p = 0; p < 2; p++) {
			if (!st.gliding[p]) {
				if (mon.wasGliding[p]) mon.seen.fill(0, p * LDL_RELEASE.dots, (p + 1) * LDL_RELEASE.dots);
				mon.wasGliding[p] = false;
				continue;
			}
			mon.glideFrames++;
			// The eye where it was when this glide began (the viewer's own head
			// motion is not the content's motion).
			if (!mon.wasGliding[p]) mon.eye0[p].copy(eye);
			const e0 = mon.eye0[p];
			// Per dot (a dot that leaves the piece mid-glide is hidden; a middle
			// of the shown ones would jump): the drawn dot and its sim dot (where
			// its glide is headed; the far display's own drift moves that one at
			// 1.3 m). RC-15: the glide itself never brings a dot nearer the eye:
			// a drawn dot never gets nearer by more than its sim dot does in that
			// frame (+1 mm), and never nearer than it was at the nozzle.
			for (const d of st.dots) {
				if (d.place !== p) continue;
				_p.set(d.x, d.y, d.z);
				_q.set(o.x[d.i], o.y[d.i], o.z[d.i]);
				cu.anchors.particles.localToWorld(_p);
				cu.anchors.particles.localToWorld(_q);
				const dist = _p.distanceTo(e0);
				const simDist = _q.distanceTo(e0);
				const i = d.i;
				if (mon.wasGliding[p] && mon.seen[i]) {
					const nearer = mon.glideLast[i] - dist;
					const simNearer = mon.simLast[i] - simDist;
					mon.eyeMoveMax = Math.max(mon.eyeMoveMax, eye.distanceTo(e0));
					if (nearer > Math.max(0, simNearer) + 0.001 || dist < mon.glideStart[i] - 0.001) {
						mon.glideBack++;
						if (!mon.glideWorst) mon.glideWorst = { i, dist, last: mon.glideLast[i], simDist, simLast: mon.simLast[i], start: mon.glideStart[i], eyeMovedM: eye.distanceTo(e0), drawn: _p.toArray().map((v) => +v.toFixed(4)), sim: _q.toArray().map((v) => +v.toFixed(4)), eye: e0.toArray().map((v) => +v.toFixed(4)), local: [d.x, d.y, d.z], simLocal: [o.x[d.i], o.y[d.i], o.z[d.i]] };
					}
				} else mon.glideStart[i] = dist;
				mon.seen[i] = 1;
				mon.glideLast[i] = dist;
				mon.simLast[i] = simDist;
			}
			mon.wasGliding[p] = true;
		}
		for (const d of st.dots) {
			if (st.gliding[d.place]) continue;
			const bad = d.x < W.x0 - 1e-6 || d.x > W.x1 + 1e-6 || d.y < W.y0 - 1e-6 || d.y > CH.y1 + 1e-6 || d.z < CH.z0 - 1e-6 || d.z > 0.02;
			if (bad) {
				mon.outside++;
				if (!mon.worst) mon.worst = d;
			}
		}
		// No dot lies on the lining (bio 2.1): none stays within 0.3 um of its
		// surface longer than 0.15 s of the beat's clock.
		const g = rel.sim.geometry;
		for (let i = 0; i < o.count; i++) {
			if (o.level[i] > 0 && Math.abs(o.y[i] - g.top) < 0.3 * g.units) mon.touch[i] += st.clock - mon.lastClock;
			else mon.touch[i] = 0;
			if (mon.touch[i] > 0.15) mon.onLining++;
		}
		mon.lastClock = st.clock;
	}

	const monSummary = () => ({ frames: mon.frames, outside: mon.outside, simOutside: mon.simOutside, worst: mon.worst, glideFrames: mon.glideFrames, glideBack: mon.glideBack, glideWorst: mon.glideWorst, eyeMoveMax: mon.eyeMoveMax, onLining: mon.onLining, lastClock: mon.lastClock });

	let simRate = 1;
	let again = 0;
	frameHooks.push((delta) => {
		updateCore(delta);
		const calm = getSessionState().calm;
		rel.update(delta * simRate, calm);
		if (selftest) monitor();
		if (!selftest && !demo && rel.done && !calm) {
			again += delta;
			if (again > 15) {
				again = 0;
				rel.enter({});
			}
		}
		const run = waiters.splice(0, waiters.length);
		for (let i = 0; i < run.length; i++) run[i]();
	});

	// ── Selftest (emulated XR) ───────────────────────────────────────────
	const results = [];
	let status = selftest ? 'waiting' : 'off';
	const check = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
	const D = createDriver({ player, controllers, hands, shot: opts.shot });
	const { pulses, V, device, posOf, stubActuators, setDevice, palmTo, tipTo, aimAt, setButton, press, rest, look, take } = D;
	const P = rel.parts;
	const st = () => rel.status();
	const since = (E0) => events.slice(E0);
	const countSince = (E0, what) => since(E0).filter((e) => e.what === what).length;
	const reachActs = [];
	const noteReach = (what, hand) => {
		const p = hands.palm(hand, new THREE.Vector3());
		if (p) reachActs.push({ what, hand, ...reachCheck(p) });
	};
	const thumb = (hand) => (hand === 'left' ? 'x-button' : 'a-button');
	const placeAt = (k) => rel.anchors.places[k].getWorldPosition(new THREE.Vector3());
	/** Where a hand aims from: the work point, a little up (inside the box). */
	const aimFrom = (hand) => P.tray.getWorldPosition(new THREE.Vector3()).add(V(hand === 'left' ? -0.12 : 0.12, 0.12, 0.04));
	const sky = (hand) => aimFrom(hand).add(V(0, 1, -0.3));
	const gripAt = () => posOf(P.puffer.grip);
	/** The controller pointing down at the tray (a hand that takes a pen): its ray never meets the far close-up. */
	const Q_DOWN = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -70 * DEG);
	/** Waits until the beat's own clock has run `s` more seconds. */
	async function beatSeconds(s, timeoutS = 12) {
		const c0 = st().clock;
		return until(() => st().clock >= c0 + s, timeoutS);
	}
	/** The fates of a place's last puff (the sim's), and what is drawn there. */
	function fatesOf(k) {
		const o = rel.out.dots;
		const f = { cross: 0, leaves: 0, stays: 0, which: [] };
		for (let j = 0; j < LDL_RELEASE.dots; j++) {
			const i = k * LDL_RELEASE.dots + j;
			if (o.fate[i] !== LDL_FATE.pass) f.cross++;
			if (o.fate[i] === LDL_FATE.leaves) f.leaves++;
			if (o.fate[i] === LDL_FATE.stays) {
				f.stays++;
				f.which.push(j);
			}
		}
		return f;
	}
	function drawnAt(k) {
		const ds = st().dots.filter((d) => d.place === k);
		return { all: ds.length, stayed: ds.filter((d) => d.state === kit3.RELEASE_DOT.stayed).length, other: ds.filter((d) => d.state !== kit3.RELEASE_DOT.stayed).length };
	}
	const fixed = (k, f) => f.cross === LDL_RELEASE.fates[k].cross && f.leaves === LDL_RELEASE.fates[k].leaves && f.stays === LDL_RELEASE.fates[k].stays;
	const ticksOf = (hand, row) => pulses[hand].filter((p) => p[0] === row[0] && p[1] === row[1]).length;

	async function takePuffer(hand, button = 'trigger') {
		await until(() => st().puffer.full && st().puffer.visible && (st().puffer.state === 'idle' || st().puffer.state === null), 4);
		await palmTo(hand, gripAt().add(V(0, 0.015, 0)), Q_DOWN);
		noteReach('take the puffer', hand);
		await press(hand, button);
		await frames(10);
		return hands.heldBy(hand) === RELEASE_BEAT.ids.puffer;
	}
	/** The held puffer's ray at place k, then a squeeze of `button`. */
	async function squeezeAt(hand, k, button = 'trigger') {
		await aimAt(hand, aimFrom(hand), k >= 0 ? placeAt(k) : sky(hand), 5);
		const ring = k >= 0 ? st().rings[k] : null;
		await press(hand, button);
		await frames(2);
		return ring;
	}
	const besideKnob = () => {
		const k = P.tray.worldToLocal(posOf(P.wheel.grip));
		const r = Math.hypot(k.x, k.z) || 1;
		return P.tray.localToWorld(V(k.x * (1 + 0.02 / r), k.y + 0.015, k.z * (1 + 0.02 / r)));
	};
	async function takeKnob(hand, button = 'trigger') {
		await palmTo(hand, besideKnob());
		noteReach('take the knob', hand);
		await press(hand, button);
		await frames(3);
	}
	/** The palm goes round the wheel's axis: `turns` (negative = backward), `perTurn` frames each. */
	async function crank(hand, turns, perTurn = 36, each = null) {
		const palm = hands.palm(hand, new THREE.Vector3());
		if (!palm) return;
		const off = posOf(D.raySpace(hand)).sub(palm);
		const local = P.tray.worldToLocal(palm.clone());
		const th = Math.atan2(local.x, -local.z);
		const r = Math.max(0.03, Math.hypot(local.x, local.z));
		const n = Math.round(Math.abs(turns) * perTurn);
		for (let i = 1; i <= n; i++) {
			const a = th + Math.sign(turns) * (i / perTurn) * TAU;
			setDevice(hand, P.tray.localToWorld(V(Math.sin(a) * r, local.y, -Math.cos(a) * r)).add(off));
			await frames(1);
			if (each) each(i, n);
		}
		noteReach('turn the wheel', hand);
	}
	async function whenPlayed(k, timeoutS = 9) {
		return until(() => st().played[k] && !st().playing[k] && !st().gliding[k], timeoutS);
	}

	async function connectBoth() {
		device('left').connected = true;
		device('right').connected = true;
		await until(() => hands.status().hands.left.tracked && hands.status().hands.right.tracked, 4);
		await rest('left');
		await rest('right');
	}

	/** A: the whole beat with the RIGHT hand (trigger), every rule checked. */
	async function runA() {
		const hand = 'right';
		simRate = 1;
		await connectBoth();
		look(15);
		const E0 = events.length;
		const p0 = pulses[hand].length;
		rel.enter({ seed: 7 });
		await frames(4);
		const s0 = st();
		const G = rel.sim.geometry;
		const Z = cu.zones;
		check('A enter: the close-up at 15 (view.setAge), both place rings idle, no pin, no dot, the puffer full on the tray, no wheel, no NEXT; strip «Зогссон», RELS.note.2 on (dots on the tray); ask "guess"', s0.step === 'guess' && far.lastAge() === 15 && cu.stats().age === 15 && s0.rings.join() === 'idle,idle' && s0.pin === -1 && s0.dots.length === 0 && s0.puffer.visible && s0.puffer.full && !s0.wheel.visible && s0.next && !s0.next.visible && far.clockKey() === 'still' && far.near() === true && rel.ask === 'guess', { s0: { step: s0.step, rings: s0.rings, pin: s0.pin, puffer: s0.puffer, wheel: s0.wheel, next: s0.next }, age: far.lastAge(), clock: far.clockKey() });
		check('A places: P1 over lined-up cells upstream of the patch (all its crossing spots before patch.x0), P2 over the patch (all spots inside it), each place with enough crossing spots (2 / 5); the aim windows do not overlap; both rings on the lining inside the piece', G.places[0].spots.every((s) => s.x < Z.patch.x0) && G.places[1].spots.every((s) => s.x >= Z.patch.x0 && s.x <= Z.patch.x1) && G.places[0].spots.length >= 2 && G.places[1].spots.length >= 5 && s0.places[0].window[1] <= s0.places[1].window[0] && s0.places.every((p) => p.cx - p.rx >= Z.window.x0 && p.cx + p.rx <= Z.window.x1 && p.cz - RELEASE_BEAT.rings.rzM >= Z.channel.z0), { places: s0.places, patch: Z.patch, spots: G.places.map((p) => p.spots.map((s) => round(s.x))) });
		const rows = rel.reachRows();
		check('A reach: the puffer\'s grip, the knob all round the hub and the NEXT plate inside the UI-70 box for the eye at E and at E - 0.10', rows.length === 6 && rows.every((r) => r.ok), rows);
		// The tray under the L3 UI band from E.
		const tp = P.tray.getWorldPosition(new THREE.Vector3());
		const trayDeg = Math.atan2(tp.y + 0.06 - EYE_Y, Math.hypot(tp.x, tp.z)) / DEG;
		check(`A tray: its top (+0.06 m for the puffer and wheel) under the L3 UI band (${UI_FLOOR_DEG} deg) from E`, trayDeg < UI_FLOOR_DEG, { trayDeg: round(trayDeg, 10) });

		// Nothing takeable in the guess step; a press aimed at nothing guesses nothing.
		await palmTo(hand, gripAt().add(V(0, 0.015, 0)), Q_DOWN);
		await press(hand);
		await frames(4);
		const heldEarly = hands.heldBy(hand);
		await aimAt(hand, aimFrom(hand), sky(hand), 4);
		await press(hand);
		await frames(3);
		check('A guess step: a press at the puffer takes nothing (the guess comes first); a press aimed at nothing guesses nothing', heldEarly === null && st().pin === -1 && countSince(E0, 'guessed') === 0, { heldEarly, pin: st().pin });

		// The guess: aimed at P2, the ring shows the solid inner ring; a press pins it.
		await aimAt(hand, aimFrom(hand), placeAt(1), 5);
		const aimedRing = st().rings.slice();
		await take('r0-guess-aim');
		await press(hand);
		await frames(3);
		const g1 = since(E0).find((e) => e.what === 'guessed');
		check('A guess: aimed at P2 its ring is "aimed" (a shape added), the other idle; a press pins P2 (the sim\'s guess), "guessed"* { place: patch }; the step goes on to the release; no dot moves (no answer cue)', aimedRing.join() === 'idle,aimed' && st().pin === 1 && rel.out.guess === 1 && g1 && g1.action && g1.place === 'patch' && st().step === 'release' && st().dots.length === 0, { aimedRing, pin: st().pin, g1, step: st().step });
		await frames(8);
		await press(hand);
		await frames(3);
		check('A guess once: a second press does not move the pin and releases nothing within the assist\'s lock-out', countSince(E0, 'guessed') === 1 && st().pin === 1 && countSince(E0, 'released') === 0, { pin: st().pin, released: countSince(E0, 'released') });

		// Take the puffer (sticky keep).
		await rest(hand);
		const took = await takePuffer(hand);
		await frames(10);
		check('A take: a press beside the puffer takes it ("puffer-taken"*); it stays on the open hand (sticky \'keep\'); the press that took it released nothing', took && hands.heldBy(hand) === RELEASE_BEAT.ids.puffer && countSince(E0, 'puffer-taken') === 1 && countSince(E0, 'released') === 0 && rel.ask === 'aim', { held: hands.heldBy(hand), ask: rel.ask });
		// A squeeze aimed at nothing: nothing leaves the puffer.
		await squeezeAt(hand, -1);
		await frames(4);
		check('A not aimed: a squeeze aimed at nothing releases nothing ("not-aimed"*, no tick, no "wrong"); the puffer stays full in the hand', countSince(E0, 'not-aimed') === 1 && countSince(E0, 'released') === 0 && st().puffer.full && hands.heldBy(hand) === RELEASE_BEAT.ids.puffer && ticksOf(hand, RELEASE_BEAT.tick) === 0, { log: st().log.slice(-4) });
		// Release 1 at P1.
		await aimAt(hand, aimFrom(hand), placeAt(0), 5);
		const ringP1 = st().rings.slice();
		await take('r1-aim-p1');
		await press(hand);
		await frames(2);
		const r1 = since(E0).find((e) => e.what === 'released');
		const glidingNow = st().gliding[0];
		const clock1 = far.clockKey();
		check('A release 1: aimed at P1 its ring is "aimed"; the squeeze lets ONE puff go ("released"* { place: beside, how: hand }), it glides out from the nozzle, the strip says «Загвар»; ONE neutral tick of the fixed strength; the puffer leaves the hand empty (RELS.note.2 off) and goes home', ringP1.join() === 'aimed,idle' && r1 && r1.action && r1.place === 'beside' && r1.how === 'hand' && glidingNow && clock1 === 'model' && ticksOf(hand, RELEASE_BEAT.tick) === 1 && hands.heldBy(hand) === null && !st().puffer.full && far.near() === false, { ringP1, r1, glidingNow, clock1, ticks: ticksOf(hand, RELEASE_BEAT.tick) });
		await beatSeconds(1.2);
		await take('r1-play');
		const played1 = await whenPlayed(0);
		const f1 = fatesOf(0);
		const d1 = drawnAt(0);
		check('A play 1 (beside): the sim\'s fixed fates 2 cross / 1 leaves / 1 stays; after the play ONE dot is drawn at P1, staying in the wall (its ring); "release-played" { beside }', played1 && fixed(0, f1) && d1.all === 1 && d1.stayed === 1 && since(E0).some((e) => e.what === 'release-played' && e.place === 'beside'), { f1, d1 });
		const home1 = await until(() => st().puffer.full && st().puffer.state === 'idle', 4);
		check('A home: the puffer is back on its tray place, full again (RELS.note.2 on)', home1 && far.near() === true, { puffer: st().puffer, near: far.near() });

		// Release 2 at P2.
		await rest(hand);
		await takePuffer(hand);
		await squeezeAt(hand, 1);
		const r2ok = countSince(E0, 'released') === 2;
		await beatSeconds(2.3);
		await take('r2-cross');
		const crossNow = st().dots.filter((d) => d.place === 1 && d.state === kit3.RELEASE_DOT.crossing).length;
		const fatesShown = await until(() => since(E0).some((e) => e.what === 'fates-shown'), 9);
		await whenPlayed(1);
		const f2 = fatesOf(1);
		const d2 = drawnAt(1);
		look(-5);
		await frames(4);
		await take('r3-fates');
		check('A play 2 (patch): released at P2; mid-play dots are crossing THROUGH lining cells; fixed fates 5 / 1 / 4; after the play FOUR stay at P2 and ONE at P1; "fates-shown" once (both places played); the step is "read"', r2ok && crossNow >= 1 && fatesShown && fixed(1, f2) && d2.all === 4 && d2.stayed === 4 && drawnAt(0).stayed === 1 && countSince(E0, 'fates-shown') === 1 && st().step === 'read' && rel.ask === 'read', { crossNow, f2, d2, d1: drawnAt(0), step: st().step });

		// Repeats change nothing (fixed counts; only which dots is drawn anew).
		simRate = 4;
		const which = { 0: [f1.which.join()], 1: [f2.which.join()] };
		let repeatsOk = true;
		await rest(hand);
		await takePuffer(hand);
		await squeezeAt(hand, 1);
		await whenPlayed(1);
		let f = fatesOf(1);
		which[1].push(f.which.join());
		repeatsOk = repeatsOk && fixed(1, f) && drawnAt(1).stayed === 4 && drawnAt(1).all === 4 && drawnAt(0).stayed === 1;
		// The ray assist: no puffer in the hand, aimed at P1, a press.
		await rest(hand);
		await until(() => st().puffer.full, 4);
		const tickA = ticksOf(hand, RELEASE_BEAT.tick);
		await aimAt(hand, aimFrom(hand), placeAt(0), 5);
		await press(hand);
		await frames(2);
		const rRay = since(E0).filter((e) => e.what === 'released').pop();
		await whenPlayed(0);
		f = fatesOf(0);
		which[0].push(f.which.join());
		repeatsOk = repeatsOk && fixed(0, f) && drawnAt(0).stayed === 1 && drawnAt(0).all === 1 && drawnAt(1).stayed === 4;
		check('A repeats: a second puff at P2 by hand and a puff at P1 by the RAY ASSIST (free hand aimed, a press: from the puffer on the tray) give the SAME counts (5/1/4, 2/1/1; drawn 4 and 1); only which dots is drawn anew; the assist ticks once too', repeatsOk && rRay && rRay.how === 'ray' && rRay.place === 'beside' && ticksOf(hand, RELEASE_BEAT.tick) === tickA + 1 && st().result.releases.join() === '2,2', { which, rRay, releases: st().result.releases });
		check('A piece: no drawn dot ever outside the close-up\'s piece (x in the window, y from the cut face\'s bottom to the channel strip\'s top), no sim dot outside its bounds, no blood dot ever resting on the lining; the glides never come nearer the eye (RC-15: never nearer than at the nozzle, and never nearer by more than the far display\'s own sideways drift)', mon.frames > 200 && mon.outside === 0 && mon.simOutside === 0 && mon.onLining === 0 && mon.glideFrames > 10 && mon.glideBack === 0, monSummary());

		// The dial.
		simRate = 1;
		await rest(hand);
		const opened = rel.openDial();
		await frames(4);
		check('A dial: openDial() after the reading: "dial-opened"; the puffer leaves the tray (not takeable), the wheel stands in its place at 15; the rings go (the pin stays); RELS.note.2 off; ask "take-knob"', opened && countSince(E0, 'dial-opened') === 1 && !st().puffer.visible && st().wheel.visible && st().wheel.shownYear === 15 && st().rings.join() === 'hidden,hidden' && st().pin === 1 && far.near() === false && rel.ask === 'take-knob', { puffer: st().puffer, wheel: st().wheel, rings: st().rings });
		await takeKnob(hand);
		const knobHeld = hands.heldBy(hand) === RELEASE_BEAT.ids.knob && countSince(E0, 'wheel-taken') === 1;
		await setButton(hand, 'trigger', 0, 4);
		await crank(hand, -0.3);
		await frames(10);
		const backAge = rel.out.age;
		check('A backward: the knob taken ("wheel-taken"*, sticky \'keep\': it stays with the hand after the button opens); turned backward the age does not move', knobHeld && hands.heldBy(hand) === RELEASE_BEAT.ids.knob && backAge === 15, { knobHeld, backAge });
		const t0 = performance.now();
		const a0 = rel.out.age;
		let maxRate = 0;
		let lastA = a0;
		let lastT = rel.status().clock;
		const sampler = () => {
			const s = rel.out.age;
			const t = rel.status().clock;
			if (t - lastT >= 0.25) {
				maxRate = Math.max(maxRate, (s - lastA) / (t - lastT));
				lastA = s;
				lastT = t;
			}
		};
		await crank(hand, 1.2, 30, sampler);
		const done = await until(() => {
			sampler();
			return rel.done;
		}, 20);
		const wallS = (performance.now() - t0) / 1000;
		const L25 = cu.layers(25);
		const deepOk = st().dots.every((d) => d.y <= L25.deepY0 + 1e-4 && d.y >= L25.restY1 - 1e-4);
		check(`A turn: 1.2 turns in about 1.2 s run the age 15 -> 25 at no more than the sim's ${LDL_RELEASE.dial.followYearsPerSecond} years a second (max ${round(maxRate, 100)} over 0.25 s windows; ${round(wallS, 10)} s on the wall clock): a faster hand is not followed faster; the close-up and its own particles were driven at every change (view.setAge ends at 25)`, done && maxRate <= LDL_RELEASE.dial.followYearsPerSecond * 1.05 && far.lastAge() === 25 && cu.stats().age === 25 && far.calls.setAge.length > 20, { maxRate: round(maxRate), wallS: round(wallS, 10), last: far.lastAge(), n: far.calls.setAge.length });
		const ages = since(E0).filter((e) => e.what === 'age').map((e) => e.age);
		const yearTicks = ticksOf(hand, RELEASE_BEAT.wheel.tick);
		check('A at 25: "age" at 20 and 25, "release-done" { skipped: false }; one gear tick per year in the turning hand (fixed strength); the held dots deep in the inner layer (the close-up\'s band at 25): ONE beside, FOUR at the patch; strip «Зогссон» with the computed lapse', ages.join() === '20,25' && since(E0).some((e) => e.what === 'release-done' && !e.skipped) && yearTicks === 10 && drawnAt(0).stayed === 1 && drawnAt(1).stayed === 4 && deepOk && far.clockKey() === 'still' && st().lapse && st().lapse.unit === 'months' && st().lapse.value === 9, { ages, yearTicks, d0: drawnAt(0), d1: drawnAt(1), deepOk, lapse: st().lapse, clock: far.clockKey() });
		await rest(hand);
		look(35);
		await frames(4);
		await take('r5-at25-tray');
		look(-5);
		await frames(4);
		await take('r5-at25-far');
		// NEXT: the ready frame; a poke.
		const nx = st().next;
		look(35);
		const pokeAt = posOf(P.nextPlate.poke);
		const nrm = new THREE.Vector3(0, 0, 1).applyQuaternion(P.nextPlate.group.getWorldQuaternion(new THREE.Quaternion()));
		await tipTo(hand, pokeAt.clone().addScaledVector(nrm, 0.08));
		await frames(3);
		await tipTo(hand, pokeAt.clone().addScaledVector(nrm, 0.005));
		await frames(4);
		noteReach('poke NEXT', hand);
		check('A NEXT: at 25 the NEXT plate stands with its ready frame (ask "next" until pressed); a poke sends "next"* { how: poke } once; NEXT is never needed for "release-done"', nx && nx.visible && countSince(E0, 'next') === 1 && since(E0).find((e) => e.what === 'next').how === 'poke' && st().result.nextPressed, { nx, next: since(E0).filter((e) => e.what === 'next'), ask: rel.ask });
		await rest(hand);
		look(15);
		const want = ['guessed', 'puffer-taken', 'not-aimed', 'released', 'release-played', 'fates-shown', 'dial-opened', 'wheel-taken', 'age', 'release-done', 'next'];
		const got = since(E0).map((e) => e.what);
		check('A events: every event of the beat reached the lesson\'s side, in order (guessed before released, fates-shown before dial-opened before release-done)', want.every((w) => got.includes(w)) && got.indexOf('guessed') < got.indexOf('released') && got.indexOf('fates-shown') < got.indexOf('dial-opened') && got.indexOf('dial-opened') < got.indexOf('release-done'), want.filter((w) => !got.includes(w)));
		// No reward: every pulse in the hand is a fixed row (the layer's own,
		// the release tick, the gear tick); nothing extra at the end.
		const allowed = [RELEASE_BEAT.tick, RELEASE_BEAT.wheel.tick, [0.6, 35], [0.15, 12], [0.5, 25], [0.2, 15]];
		const mine = pulses[hand].slice(p0);
		const stray = mine.filter((p) => !allowed.some((a) => a[0] === p[0] && a[1] === p[1]));
		const keys = Object.keys(rel.result).concat(Object.keys(since(E0).reduce((a, e) => Object.assign(a, e), {})));
		check('A no reward: every pulse in the working hand is a fixed row (the release tick, the gear tick, the layer\'s grab / near / touch / hover rows), the same for the first and the last; no event or result field of a score, a ratio or a right / wrong', stray.length === 0 && ticksOf(hand, RELEASE_BEAT.tick) === 4 && !keys.some((k) => /score|star|point|reward|wrong|right|correct|ratio|percent/i.test(k)), { stray, keys });
		rel.leave();
		await frames(3);
	}

	/** B: the LEFT hand alone, the GRIP only (the right controller away). */
	async function runB() {
		const hand = 'left';
		simRate = 4;
		device('right').connected = false;
		device('left').connected = true;
		await until(() => hands.status().hands.left.tracked && !hands.status().hands.right.tracked, 4);
		await rest(hand);
		look(15);
		const E0 = events.length;
		rel.enter({ seed: 3 });
		await frames(3);
		await aimAt(hand, aimFrom(hand), placeAt(0), 5);
		await press(hand, 'squeeze');
		await frames(3);
		await takePuffer(hand, 'squeeze');
		await squeezeAt(hand, 1, 'squeeze');
		await whenPlayed(1);
		await takePuffer(hand, 'squeeze');
		await squeezeAt(hand, 0, 'squeeze');
		await whenPlayed(0);
		const shown = await until(() => since(E0).some((e) => e.what === 'fates-shown'), 4);
		rel.openDial();
		await frames(3);
		await takeKnob(hand, 'squeeze');
		await crank(hand, 1.1, 30);
		const done = await until(() => rel.done, 8);
		const rel2 = since(E0).filter((e) => e.what === 'released');
		check('B one hand: the whole beat with the LEFT hand alone and the GRIP only (right controller away): guess P1, take, release at P2 and P1, the fates, the dial to 25, done; fixed counts drawn (1 beside, 4 at the patch)', shown && done && st().pin === 0 && rel2.length === 2 && rel2.every((e) => e.hand === 'left' && e.how === 'hand') && drawnAt(0).stayed === 1 && drawnAt(1).stayed === 4 && !hands.status().hands.right.tracked && countSince(E0, 'wheel-taken') === 1, { pin: st().pin, released: rel2.map((e) => `${e.place}:${e.hand}`), d0: drawnAt(0), d1: drawnAt(1), log: st().log.slice(-10) });
		rel.leave();
		await rest(hand);
		device('right').connected = true;
		await until(() => hands.status().hands.right.tracked, 4);
		await rest('right');
	}

	/** The first-timer's gestures (T-013, the owner's try). */
	async function firstTimer() {
		const hand = 'right';
		simRate = 4;
		await connectBoth();
		look(15);
		const E0 = events.length;
		rel.enter({ seed: 11 });
		await frames(3);
		// F0 a finger RESTING on the trigger (0.25) never guesses; a full press from there does.
		await aimAt(hand, aimFrom(hand), placeAt(0), 5);
		await setButton(hand, 'trigger', 0.25, 20);
		const restGuess = countSince(E0, 'guessed');
		await setButton(hand, 'trigger', 1, 3);
		await setButton(hand, 'trigger', 0.25, 3);
		const g = since(E0).filter((e) => e.what === 'guessed');
		check('first-timer 0: a finger resting on the trigger at 0.25 while aiming guesses nothing; a full press from that rest guesses once', restGuess === 0 && g.length === 1 && g[0].place === 'beside', { restGuess, g: g.length });
		await setButton(hand, 'trigger', 0, 2);
		await frames(Math.round(RELEASE_BEAT.assistAfterGuessS * 60));
		// F1 the WHOLE hand: grip and trigger in the same frame take the puffer;
		// that press releases nothing; held on, aimed: nothing; open, then both
		// again in one frame: ONE release.
		await palmTo(hand, gripAt().add(V(0, 0.015, 0)), Q_DOWN);
		device(hand).updateButtonValue('trigger', 1);
		device(hand).updateButtonValue('squeeze', 1);
		await frames(2);
		const tookBoth = await until(() => hands.heldBy(hand) === RELEASE_BEAT.ids.puffer, 1.5);
		await aimAt(hand, aimFrom(hand), placeAt(1), 8);
		const heldOnNoPuff = countSince(E0, 'released') === 0;
		device(hand).updateButtonValue('trigger', 0);
		device(hand).updateButtonValue('squeeze', 0);
		await frames(6);
		const stillHeld = hands.heldBy(hand) === RELEASE_BEAT.ids.puffer;
		device(hand).updateButtonValue('trigger', 1);
		device(hand).updateButtonValue('squeeze', 1);
		await frames(4);
		device(hand).updateButtonValue('trigger', 0);
		device(hand).updateButtonValue('squeeze', 0);
		await frames(3);
		const f1n = countSince(E0, 'released');
		check('first-timer 1: the WHOLE hand (grip and trigger in one frame) takes the puffer and that press releases nothing, nor does holding on while aimed; opened, the puffer stays on the glove (\'keep\'); both again in one frame aimed at P2: exactly ONE puff', tookBoth && heldOnNoPuff && stillHeld && f1n === 1 && since(E0).filter((e) => e.what === 'released')[0].place === 'patch' && countSince(E0, 'puffer-taken') === 1, { tookBoth, heldOnNoPuff, stillHeld, f1n });
		await whenPlayed(1);
		// F2 the GRIP alone takes and is held down all along: the grip squeezes
		// nothing; the TRIGGER releases.
		await rest(hand);
		await until(() => st().puffer.full && st().puffer.state === 'idle', 4);
		await palmTo(hand, gripAt().add(V(0, 0.015, 0)), Q_DOWN);
		await setButton(hand, 'squeeze', 1, 2);
		// A near take seats the puffer in the glove first (the layer's pull, 0.12 s).
		const tookGrip = await until(() => hands.heldBy(hand) === RELEASE_BEAT.ids.puffer, 1.5);
		await aimAt(hand, aimFrom(hand), placeAt(0), 8);
		const gripHeldNoPuff = countSince(E0, 'released') === 1;
		await press(hand, 'trigger');
		await frames(2);
		const f2 = since(E0).filter((e) => e.what === 'released');
		check('first-timer 2: the GRIP alone takes the puffer; held down all along it squeezes nothing; the TRIGGER (open since) releases at the aimed place', tookGrip && gripHeldNoPuff && f2.length === 2 && f2[1].place === 'beside', { tookGrip, gripHeldNoPuff, n: f2.length });
		await setButton(hand, 'squeeze', 0, 2);
		await whenPlayed(0);
		// F3 a finger RESTING on the trigger of the held puffer releases nothing.
		await rest(hand);
		await takePuffer(hand, 'squeeze');
		await aimAt(hand, aimFrom(hand), placeAt(1), 5);
		await setButton(hand, 'trigger', 0.25, 25);
		const restNoPuff = countSince(E0, 'released') === 2 && hands.heldBy(hand) === RELEASE_BEAT.ids.puffer;
		await setButton(hand, 'trigger', 1, 3);
		await setButton(hand, 'trigger', 0, 2);
		check('first-timer 3: a finger resting on the trigger (0.25) of the held, aimed puffer releases nothing; a full press from that rest releases once', restNoPuff && countSince(E0, 'released') === 3, { restNoPuff, n: countSince(E0, 'released') });
		await whenPlayed(1);
		// The way on: an ask and an anchor at every step.
		await rest(hand);
		const asks = [];
		const t1 = rel.target();
		asks.push(rel.ask);
		check('first-timer 4 (the way on): ask and target() name the next act with a world anchor (here "take" at the puffer), "read" once both have played; the anchors exist for every ask (guess, the places, the puffer, the knob, NEXT)', (rel.ask === 'read' || (t1 && t1.object)) && rel.anchors.guess && rel.anchors.places.length === 2 && rel.anchors.puffer && rel.anchors.knob && rel.anchors.next, { asks, t1: t1 ? { what: t1.what, radius: t1.radius } : null });
		rel.leave();
		await frames(3);
	}

	/** Calm, the go-on without a guess, the mouse path, skip and leave. */
	async function runCalm() {
		const hand = 'right';
		simRate = 1;
		await connectBoth();
		look(15);
		const E0 = events.length;
		rel.enter({ seed: 5 });
		await frames(3);
		// The go-on: no guess (hint 2 + 6 s).
		const ng = rel.noGuess();
		check('go-on: noGuess() ends the guess step without a pin (the lesson\'s hint 2 + 6 s)', ng && st().step === 'release' && st().pin === -1 && countSince(E0, 'guessed') === 0, { step: st().step });
		await frames(Math.round(RELEASE_BEAT.assistAfterGuessS * 60) + 5);
		// A held puffer in Calm is let go; a squeeze in Calm releases nothing.
		await takePuffer(hand);
		await setButton(hand, thumb(hand), 1);
		await setButton(hand, thumb(hand), 0);
		const calm1 = await until(() => getSessionState().calm, 2);
		await aimAt(hand, aimFrom(hand), placeAt(0), 4);
		await press(hand);
		await frames(4);
		check('Calm: the puffer leaves the hand (nothing in a hand in a pause); a squeeze aimed at a place releases nothing', calm1 && hands.heldBy(hand) === null && st().puffer.hand === null && countSince(E0, 'released') === 0, { calm1, puffer: st().puffer });
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		await frames(10);
		// Mid-play Calm: everything stands.
		await rest(hand);
		await takePuffer(hand);
		await squeezeAt(hand, 1);
		await beatSeconds(2.0);
		await setButton(hand, thumb(hand), 1);
		await setButton(hand, thumb(hand), 0);
		await until(() => getSessionState().calm, 2);
		const a = JSON.stringify(st().dots);
		const c0 = st().clock;
		await frames(45);
		const b = JSON.stringify(st().dots);
		const c1 = st().clock;
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		await frames(20);
		const moved = JSON.stringify(st().dots) !== b;
		check('Calm (a puff playing): every dot stands where it is and the beat\'s clock stands; after Calm the play goes on', a === b && c0 === c1 && moved, { c0, c1, moved });
		await whenPlayed(1);
		// The mouse path (the world's desktop target): a release by call.
		const byCall = rel.releaseAt(0, 'call');
		await whenPlayed(0, 9);
		const both = await until(() => since(E0).some((e) => e.what === 'fates-shown'), 3);
		check('mouse path: releaseAt(place) (the world\'s mouse target) releases from the tray puffer ("released"* { how: call }) with the same fixed counts', byCall && both && since(E0).filter((e) => e.what === 'released').pop().how === 'call' && fixed(0, fatesOf(0)) && drawnAt(0).stayed === 1, { byCall, both });
		// Dial-run Calm.
		rel.openDial();
		await frames(3);
		await takeKnob(hand);
		await crank(hand, 1.1, 30);
		await beatSeconds(0.6);
		await setButton(hand, thumb(hand), 1);
		await setButton(hand, thumb(hand), 0);
		await until(() => getSessionState().calm, 2);
		const age0 = rel.out.age;
		const set0 = far.calls.setAge.length;
		await frames(45);
		const age1 = rel.out.age;
		const knobFree = hands.heldBy(hand) === null;
		check('Calm (the age running): the age and the close-up stand (no setAge), the knob leaves the hand, no turn is saved up', age0 === age1 && far.calls.setAge.length === set0 && knobFree && age0 > 15 && age0 < 25, { age0, age1, knobFree });
		// Skip from the pause panel (in Calm): the end state at once.
		const sk = rel.skip();
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		await frames(4);
		check('skip (from Calm, mid-dial): 25 at once (the close-up too), "release-done" { skipped }, the held dots 1 beside / 4 at the patch, no puffer, strip «Зогссон»', sk && rel.done && rel.out.age === 25 && far.lastAge() === 25 && since(E0).some((e) => e.what === 'release-done' && e.skipped) && rel.result.skipped && drawnAt(0).stayed === 1 && drawnAt(1).stayed === 4 && !st().puffer.visible && far.clockKey() === 'still', { age: rel.out.age, d0: drawnAt(0), d1: drawnAt(1) });
		rel.leave();
		await frames(3);
		// Skip at once from the guess step.
		const E1 = events.length;
		rel.enter({ seed: 9 });
		await frames(3);
		rel.skip();
		await frames(3);
		check('skip (at once, before any act): both places\' end states, 25, done; 1 and 4 held and drawn; nothing takeable', rel.done && rel.out.age === 25 && drawnAt(0).stayed === 1 && drawnAt(1).stayed === 4 && countSince(E1, 'release-done') === 1 && hands.status().grabbables.filter((g) => g.id === RELEASE_BEAT.ids.puffer && g.state === 'held').length === 0, { d0: drawnAt(0), d1: drawnAt(1) });
		rel.leave();
		await frames(3);
		const hs = hands.status();
		check('leave: nothing of the beat is left to take or poke, no ring or dot on the close-up, the strip clock and RELS.note.2 given back', !rel.active && !rel.group.visible && !hs.grabbables.some((g) => /^Release_/.test(g.id)) && !(hs.touchables || []).some((t) => /^Release_/.test(t.id || '')) && !P.ringSets.some((s) => s.group.visible) && !P.dots.group.visible && far.clockKey() === null && far.near() === false, { grabbables: hs.grabbables.map((g) => g.id), clock: far.clockKey(), near: far.near() });
	}

	async function run() {
		status = 'running';
		await until(() => controllers.left && controllers.right && getPlacement().placed && getPlacement().phase === 'idle', 10);
		await frames(10);
		stubActuators();
		const audit = auditLdlRelease();
		check('sim: the release test\'s own audit rows hold (fates, paths, dial, bounds)', audit.pass, audit.numbers.rows);
		if (part === 'all' || part === 'a') await runA();
		if (part === 'all' || part === 'b') await runB();
		if (part === 'all' || part === 'first') await firstTimer();
		if (part === 'all' || part === 'calm') await runCalm();
		check('reach: at every take and poke the PALM was inside the UI-70 box for the eye at E and at E - 0.10', reachActs.length >= 4 && reachActs.every((r) => r.ok), reachActs.filter((r) => !r.ok));
		// The end frame for the capture: the tray as the student finds it, the puffer in the hand aimed at P2.
		simRate = 1;
		await connectBoth();
		rel.enter({ seed: 2 });
		rel.noGuess();
		look(15);
		await frames(70);
		await takePuffer('right');
		await aimAt('right', aimFrom('right'), placeAt(1), 6);
		await take('r6-aim-p2');
	}

	let finish = null;
	const doneP = new Promise((resolve) => (finish = resolve));
	function end(state) {
		status = state;
		const failed = results.filter((r) => !r.pass);
		hands.setSelftest({ status, pass: status === 'done' && results.length > 0 && failed.length === 0, failed, results }, 'release');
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

	// ── Desktop evidence (`demo=`): the camera on the close-up ───────────
	async function runDemo() {
		const target = cu.anchors.particles.localToWorld(new THREE.Vector3(rel.parts.place[0].cx * 0.4 + rel.parts.place[1].cx * 0.6, -0.12, 0));
		const onTray = query.cam === 'tray';
		const tgt = onTray ? P.tray.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0.03, 0.02, -0.02)) : target;
		camera.position.set(0, EYE_Y, 0);
		camera.fov = Number(query.fov) || (onTray ? 50 : 62);
		camera.updateProjectionMatrix();
		camera.lookAt(tgt);
		if (controls && controls.target) {
			controls.target.copy(tgt);
			controls.update();
		}
		await frames(3);
		if (demo === 'guess') {
			rel.guessAt(1);
			await frames(5);
		} else if (demo === 'play') {
			rel.guessAt(1);
			rel.releaseAt(0, 'call');
			rel.releaseAt(1, 'call');
			await until(() => rel.status().clock >= 2.3, 8);
		} else if (demo === 'fates') {
			rel.guessAt(1);
			rel.releaseAt(0, 'call');
			rel.releaseAt(1, 'call');
			await until(() => rel.step === 'read' && !rel.status().gliding[1] && !rel.out.playing[1], 12);
			await frames(5);
		} else if (demo === '25') {
			rel.guessAt(1);
			rel.skip();
			await frames(5);
		}
		return true;
	}

	const ready = (async () => {
		try {
			await renderer.compileAsync(scene, camera);
		} catch {
			renderer.compile(scene, camera);
		}
		if (demo && !selftest) await runDemo();
		return true;
	})();

	const report = { name: 'hands-release', options: opts };
	Object.defineProperties(report, {
		sinceStartMs: { enumerable: true, get: () => Math.round(performance.now() - started) },
		selftest: { enumerable: true, get: () => ({ status, pass: status === 'done' && results.length > 0 && results.every((r) => r.pass), failed: results.filter((r) => !r.pass), checks: results.length, results }) },
		release: { enumerable: true, get: () => rel.status() },
		reach: { enumerable: true, get: () => ({ places: rel.active ? rel.reachRows() : [], acts: reachActs, eyeY: EYE_Y }) },
		cost: { enumerable: true, get: () => rel.stats() },
		closeUp: { enumerable: true, get: () => ({ stats: cu.stats(), ldl: ldl.status ? { inView: ldl.labels.inView, K: ldl.labels.Klabel } : null, view: { setAge: far.calls.setAge.slice(-12), clock: far.calls.clock.slice(), near: far.calls.near.slice() } }) },
		monitor: { enumerable: true, get: () => monSummary() },
		haptics: { enumerable: true, get: () => ({ requested: getHapticCounts(), received: { left: pulses.left.length, right: pulses.right.length } }) },
		events: { enumerable: true, get: () => events.slice(-60).map((e) => `${e.what}${e.action ? '*' : ''}${e.hand ? `:${e.hand}` : ''}${e.place ? `:${e.place}` : ''}${e.how ? `:${e.how}` : ''}${e.age ? `:${e.age}` : ''}`) },
		layer: { enumerable: true, get: () => layerEvents.slice(-30) },
		mouse: { enumerable: true, get: () => mouseTargets.map((m) => m.name) },
	});
	// One row for `audit=1` (the `[AUDIT]` line): the selftest as a whole.
	const auditRows = () => {
		const failed = results.filter((r) => !r.pass);
		return [{ id: 'hands-release', pass: status === 'done' && results.length > 0 && failed.length === 0, detail: status === 'done' ? `${results.length - failed.length} of ${results.length} checks${failed.length ? `; first failure: ${failed[0].name}` : ''}` : `selftest ${status} (run with xr=1 only=selftest)` }];
	};
	return { ready, done: doneP, report: () => report, auditRows };
}
