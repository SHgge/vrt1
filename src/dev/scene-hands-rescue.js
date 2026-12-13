/**
 * @file `?dev=hands-rescue`: SLICE B, "you are the doctor", on its own
 * (owner: xr-interaction-engineer; T-011 step 3f; D-056 (4) B, D-058 (2);
 * UI_RULES J.23, J.25; dev-only, inert without the URL parameter; contract
 * in src/dev/scene-blank.js).
 *
 * The module src/scenes/hands-rescue.js with the hands layer, the art's
 * gloves and tools, and the REAL lengthwise section of route V at its L3
 * place (the art's model, the sim's flow and the section story), blocked.
 * The `section` adapter below is the one the world needs: it draws the
 * tools by the story's timeline (the sim's way 2), so the selftest proves
 * the wiring that src/scenes/u02-world.js gets.
 *
 * Options:
 *   (none)           free play: the page for the headset (DC-095). After
 *                    the flow is back the rescue starts again by itself
 *   wait=<minutes>   how long the model's people waited before the call
 *                    (0; the lesson's replay values: 45, 120, 360)
 *   real=1           the real 20 s in the band instead of the shortened 5
 *   start=wire | balloon   begin with the wire handle, or with the wire in
 *                    place (the short routes)
 *   gain=<n>         model metres of wire per metre of hand (1)
 *   glove=standin    the layer's own stand-in hand instead of the art's
 *   only=selftest    the scripted proof in the emulated XR frame (IWER: two
 *                    controllers, analog trigger, stubbed haptic actuators),
 *                    with captures at the key moments in shot mode: two
 *                    whole rescues, each with ONE controller (A: called at
 *                    once, the right hand, quick and clean; B: the replay on
 *                    the same section after a two-hour wait, the left hand,
 *                    slow and clumsy), then skip and leave. About 75 s
 *                    (boot.js waits 120 s at most); `only=selftest,a` or
 *                    `only=selftest,b` does one of the two:
 *                      bash tools/shot.sh --timeout 220000 xr dev=hands-rescue only=selftest
 *   part=first       with only=selftest: the FIRST-TIMER block alone (T-013:
 *                    the gestures of the owner's first try on the inflator);
 *                    the full selftest runs it after the two rescues:
 *                      bash tools/shot.sh --timeout 180000 xr dev=hands-rescue only=selftest part=first
 *
 * Report (`devScene`): the selftest's checks, the slice's status, the reach
 * rows of every place a hand must come to (E and E - 0.10), the angular
 * top of what rests on the tray against the L3 UI band, the section's own
 * numbers, haptic counts, the event log.
 */
import * as THREE from 'three';
import * as kit from '../bio/hands-kit.js';

import { CUTAWAY_LAYOUT, STATES as CUT_STATES, SECTION_PIECE, createCutawayCellMaterials, createCutawayModel, cutawaySection } from '../bio/cutaway.js';
import { LEVEL_ENVIRONMENT, applyEnvironment } from '../render/environment.js';
import { RESCUE_EVENT, RESCUE_V5, auditRescueV5 } from '../sim/rescue-v5.js';
import { RESCUE_SLICE, createHandsRescue } from '../scenes/hands-rescue.js';
import { WORLD_MIX_UNIFORMS, addWorldMixSink } from '../core/fade.js';
import { applyRoomStockLights, setBioLightPreset, setRoomMood } from '../bio/lighting.js';
import { createSceneFog, setCalmMix, setWorldMix } from '../render/fog.js';
import { getSessionState, leaveCalm, subscribeSessionState } from '../core/session-state.js';
import { reachCheck, startHands } from '../core/hands.js';
import { startCore, updateCore } from '../core/core.js';
import { EYE_Y } from '../core/layout.js';
import { SECTION_SCALE } from '../sim/params-v31.js';
import { createCutawayFlow } from '../sim/cutaway.js';
import { createLeukoRuffleTexture } from '../bio/small-cells.js';
import { createSectionStory } from '../sim/section-v31.js';
import { emergencyValues } from '../lesson/emergency.js';
import { getHapticCounts } from '../core/haptics.js';
import { getPlacement } from '../core/placement.js';

const round = (n, k = 1000) => Math.round(n * k) / k;
const DEG = Math.PI / 180;
/** D-048: the slate clear and fog colour of route V at L0-L3. */
const SLATE = 0x1d2733;
/** The L3 UI stands above this elevation (the pause handle's disc ends at
 *  -23.75, the card band at -18.25: src/core/u02-layout.js, handle.js);
 *  what rests on the tray must stay below it, 1 degree clear. */
const UI_FLOOR_DEG = -24.75;

// ── Driver helpers (pattern of src/dev/scene-hands.js) ──────────────────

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

/** The emulated student (IWER): controllers moved and squeezed by script,
 *  stubbed haptic actuators that record every pulse, mid-run captures. */
function createDriver({ player, controllers, hands, shot }) {
	/** Per hand: [strength (2 decimals), ms, time in ms]. */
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
		const now0 = hands[which](hand, new THREE.Vector3());
		// From where it is (no jump through other things), else from the target.
		setDevice(hand, now0 ? posOf(raySpace(hand)).add(target).sub(now0) : target, quat);
		await frames(3);
		for (let i = 0; i < 2; i++) {
			const now = hands[which](hand, new THREE.Vector3());
			if (!now) return false;
			setDevice(hand, posOf(raySpace(hand)).add(target).sub(now), quat);
			await frames(2);
		}
		return true;
	}
	const palmTo = (hand, target, quat) => anchorTo(hand, 'palm', target, quat);
	const tipTo = (hand, target, quat) => anchorTo(hand, 'tip', target, quat);
	/** The hand moves by `delta` in `steps` frames (a stroke, not a jump). */
	async function moveBy(hand, delta, steps = 4, quat = Q_LEVEL) {
		const from = posOf(raySpace(hand));
		for (let i = 1; i <= steps; i++) {
			setDevice(hand, from.clone().addScaledVector(delta, i / steps), quat);
			await frames(1);
		}
		await frames(2);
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
		setDevice(hand, V(hand === 'left' ? -0.3 : 0.3, 0.7, -0.1));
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
	return { pulses, Q_LEVEL, V, device, raySpace, posOf, quatOf, stubActuators, setDevice, palmTo, tipTo, moveBy, aimAt, setButton, rest, lookDown, take };
}

/**
 * Route V's lengthwise section at its L3 place, driven the way route V
 * drives it (the sim's section story pushes the art's numbers), and the
 * `section` object the rescue needs.
 */
function buildSection(root) {
	const model = createCutawayModel({ layout: 'v31', scale: SECTION_SCALE, ring: false });
	root.add(model.group);
	model.setState('today');
	const ruffle = createLeukoRuffleTexture();
	const flow = createCutawayFlow({ scale: SECTION_SCALE, ruffle, cellMaterials: createCutawayCellMaterials({ ruffle }), art: { section: cutawaySection, states: CUT_STATES }, ends: [SECTION_PIECE.xMin, SECTION_PIECE.xMax] });
	model.anchors.frame.add(flow.group);
	flow.group.position.y = -CUTAWAY_LAYOUT.faceCentreLocalY;
	flow.seek('blocked', { t: 20 });
	const story = createSectionStory(flow, { materials: createCutawayCellMaterials({ ruffle }), onArt: (p) => model.setParams(p) });
	const calls = { prepare: 0, apply: 0, flowReturn: 0, reopen: 0, clock: [] };
	let clockKey = null;
	const tools = story.tools;
	const section = {
		x0: flow.ends[0],
		/** Blocked, no tool in it: also after a finished run (the replay). */
		prepareBlocked() {
			calls.prepare++;
			flow.seek('blocked', { t: 20 });
			tools.hold.seek(0);
			tools.afterT = -1;
			tools.flowBack = false;
			tools.state.withdraw = 0;
			story.setTear(1);
			story.setClot(1, { live: false });
			tools.set(0);
		},
		/** The sim's way 2: the story's own timeline 0..3. */
		apply(o) {
			calls.apply++;
			if (!o.toolsVChanged) return;
			tools.hold.seek(o.toolsV);
			tools.set(o.toolsV);
		},
		/** Way 2: the story's update plays the emptying and brings the flow back. */
		flowReturn() {
			calls.flowReturn++;
		},
		reopen() {
			calls.reopen++;
			tools.hold.seek(3);
			tools.set(3);
			for (let i = 0; i < 80 && !tools.flowBack; i++) story.update(0.1);
		},
		setStripClock(key) {
			clockKey = key;
			calls.clock.push(key);
			if (calls.clock.length > 12) calls.clock.shift();
		},
	};
	return { model, flow, story, section, calls, clockKey: () => clockKey };
}

export function startDevScene(globals, frameHooks, options) {
	const { scene, camera, renderer, player, controllers } = globals;
	const params = options.params || {};
	const query = params.query || {};
	const only = String(query.only || '').split(',');
	const selftest = only.includes('selftest');
	const opts = {
		selftest,
		shot: !!params.shot,
		run: only.includes('a') ? 'a' : only.includes('b') ? 'b' : 'ab',
		waitMinutes: Number(query.wait) > 0 ? Number(query.wait) : 0,
		realHold: query.real === '1',
		start: query.start === 'wire' || query.start === 'balloon' ? query.start : 'call',
		wireGain: Number(query.gain) > 0 ? Number(query.gain) : undefined,
		glove: query.glove === 'standin' ? 'standin' : 'art',
	};
	const started = performance.now();
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;
	const cockpit = scene.getObjectByName('Cockpit_Root');
	// Route V at L3: the student stands in the room (no console ring, no frame).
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
	root.name = 'Dev_HandsRescue';
	scene.add(root);
	const sec = buildSection(root);
	const { story, flow } = sec;

	const events = [];
	const layerEvents = [];
	const hands = startHands({
		renderer,
		scene,
		camera,
		interactions,
		core,
		createGlove: opts.glove === 'art' ? kit.createGlove : undefined,
		onEvent: (e) => {
			layerEvents.push(`${e.type}:${e.id || ''}:${e.hand || ''}${e.how ? `:${e.how}` : ''}${e.why ? `:${e.why}` : ''}`);
			if (layerEvents.length > 60) layerEvents.shift();
		},
	});
	const rescue = createHandsRescue({
		hands,
		kit,
		section: sec.section,
		strings: emergencyValues(),
		onEvent: (e) => {
			events.push(e);
			if (events.length > 120) events.shift();
		},
	});
	root.add(rescue.group);
	const enterOptions = { waitMinutes: opts.waitMinutes, realHold: opts.realHold, start: opts.start, wireGain: opts.wireGain };
	if (!selftest) rescue.enter(enterOptions);

	subscribeSessionState((s, prev) => {
		if (s.calm === prev.calm) return;
		flow.setCalm(s.calm);
		story.setCalm(s.calm);
	});
	/** Free play: the rescue starts again a little after its end. */
	let again = 0;
	frameHooks.push((delta) => {
		updateCore(delta);
		const calm = getSessionState().calm;
		// The world's order: the hands (the layer inside updateCore, then the
		// slice), then the section's flow and the story's own timeline.
		rescue.update(delta, calm);
		flow.update(Math.min(delta, 0.05));
		story.update(delta);
		if (!selftest && rescue.done && !calm) {
			again += delta;
			if (again > 6) {
				again = 0;
				rescue.enter(enterOptions);
			}
		}
		const run = waiters.splice(0, waiters.length);
		for (let i = 0; i < run.length; i++) run[i]();
	});

	// ── Numbers for the report ────────────────────────────────────────────
	/** Top elevation and yaw span of objects (every drawn vertex) from the
	 *  eye at E and at E - 0.10 (event time: allocates). */
	function angular(...objects) {
		const out = { atE: { topDeg: -90, yawDeg: [180, -180] }, slouched: { topDeg: -90, yawDeg: [180, -180] } };
		const v = new THREE.Vector3();
		for (const object of objects) {
			object.updateWorldMatrix(true, true);
			object.traverse((m) => {
				if (!m.isMesh) return;
				const pos = m.geometry.attributes.position;
				for (let i = 0; i < pos.count; i++) {
					v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
					const yaw = Math.atan2(v.x, -v.z) / DEG;
					for (const [key, eyeY] of [
						['atE', EYE_Y],
						['slouched', EYE_Y - 0.1],
					]) {
						const o = out[key];
						o.topDeg = Math.max(o.topDeg, Math.atan2(v.y - eyeY, Math.hypot(v.x, v.z)) / DEG);
						o.yawDeg[0] = Math.min(o.yawDeg[0], yaw);
						o.yawDeg[1] = Math.max(o.yawDeg[1], yaw);
					}
				}
			});
		}
		for (const o of Object.values(out)) {
			o.topDeg = round(o.topDeg, 10);
			o.yawDeg = o.yawDeg.map((a) => round(a, 10));
		}
		return out;
	}
	function clearance() {
		const P = rescue.parts;
		const rows = { plate: angular(P.plate), pad: angular(P.pad, P.foot), wireHandle: angular(P.handle.group), inflator: angular(P.pump) };
		let top = -90;
		for (const r of Object.values(rows)) top = Math.max(top, r.atE.topDeg, r.slouched.topDeg);
		return { uiFloorDeg: UI_FLOOR_DEG, topDeg: top, clear: top < UI_FLOOR_DEG, rows };
	}
	const sectionNow = () => {
		const s = story.status();
		return { fill: round(s.fill), tear: s.tear, flowBack: story.tools.flowBack, toolsV: round(story.tools.hold.value), tools: { wireX: round(s.tools.wireX), balloonArrive: round(s.tools.balloonArrive), balloonOpen: round(s.tools.balloonOpen), stentOpen: round(s.tools.stentOpen), withdraw: round(s.tools.withdraw || 0) }, clock: sec.clockKey(), calls: { ...sec.calls, clock: sec.calls.clock.slice() } };
	};

	// ── Selftest (emulated XR) ───────────────────────────────────────────
	const results = [];
	let status = selftest ? 'waiting' : 'off';
	const check = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
	const D = createDriver({ player, controllers, hands, shot: opts.shot });
	const { pulses, V, device, posOf, stubActuators, setDevice, palmTo, tipTo, moveBy, aimAt, setButton, rest, lookDown, take } = D;
	const P = rescue.parts;
	const IDS = RESCUE_SLICE.ids;
	const T = P.handle.travel;
	const st = () => rescue.status();
	const seen = (what) => events.some((e) => e.what === what);
	const count = (what) => events.filter((e) => e.what === what).length;
	const near = (a, b, tol) => Math.abs(a - b) <= tol;
	const reachRows = [];
	/** The palm's place at an act, against the reach box (E and E - 0.10). */
	const noteReach = (what, hand) => {
		const p = hands.palm(hand, new THREE.Vector3());
		if (p) reachRows.push({ what, hand, ...reachCheck(p) });
	};
	/** Pulses of one row [strength, ms] in a hand since index `from`. */
	const pulsesOf = (hand, row, from = 0) => pulses[hand].slice(from).filter((p) => p[0] === row[0] && p[1] === row[1]);
	/** The thumb button that enters the calm view (IWER: A on the right, X on the left). */
	const thumb = (hand) => (hand === 'left' ? 'x-button' : 'a-button');

	/** Pokes key `i` with the fingertip of `hand`: down onto the cap along
	 *  its own normal, and away again. */
	async function pokeKey(hand, i, slow = 0) {
		const k = P.keys[i];
		const c = posOf(k.face);
		const n = V(0, 0, 1).applyQuaternion(D.quatOf(k.face));
		await tipTo(hand, c.clone().addScaledVector(n, 0.1));
		if (slow) await frames(slow);
		await tipTo(hand, c.clone().addScaledVector(n, 0.004));
		noteReach(`poke key ${k.digit}`, hand);
		await frames(4 + slow);
		await tipTo(hand, c.clone().addScaledVector(n, 0.1));
		await frames(Math.ceil(0.36 * 60) + slow);
	}
	/** The palm beside the torquer (above and a little nearer). */
	const besideTorquer = () => posOf(P.handle.grip).add(V(0, 0.03, 0.03));
	const torquerX = () => P.tray.worldToLocal(posOf(P.handle.grip)).x;
	const wireTailZ = () => P.handle.wire.position.z;

	/**
	 * One whole rescue with ONE hand (the other controller is away).
	 * `clumsy`: wrong keys, slow and partial strokes, a let-go, the needle
	 * under, over and out of the band, long rests.
	 */
	async function mission(tag, hand, { waitMinutes, clumsy, takeBy, pause = false }) {
		const other = hand === 'left' ? 'right' : 'left';
		device(other).connected = false;
		device(hand).connected = true;
		await until(() => hands.status().hands[hand].tracked && !hands.status().hands[other].tracked, 4);
		await rest(hand);
		lookDown(42);
		const E0 = events.length;
		const savedSeen = new Set();
		const sample = () => savedSeen.add(rescue.result.saved);

		// 0 enter
		const entered = rescue.enter({ waitMinutes });
		await frames(4);
		const want = RESCUE_V5.result.saved[[0, 45, 120, 360].indexOf(waitMinutes)];
		const s0 = st();
		const rows = rescue.reachRows();
		/** What `target()` named at each step (the wordless hint's source). */
		const aims = [];
		const noteAim = () => {
			const t = rescue.target();
			aims.push(t ? `${t.what}:${t.object.name}${t.hand ? `:${t.hand}` : ''}` : 'none');
		};
		noteAim();
		check(`${tag} enter: the pad alone on the tray, the section blocked with no tool in it, the strip key "shortened", saved ${want} from the first frame`, entered && s0.step === 'call' && P.pad.visible && !P.handle.group.visible && !P.pump.visible && rescue.result.saved === want && sectionNow().fill === 1 && sectionNow().toolsV === 0 && !sectionNow().flowBack && sec.clockKey() === 'shortened', { saved: rescue.result.saved, section: sectionNow(), tray: s0.tray });
		check(`${tag} reach: every key, both ends of the stroke and the inflator stand inside the UI-70 box for the eye at E and at E - 0.10`, rows.every((r) => r.ok), rows);
		sample();

		// 1 THE CALL
		const order = clumsy ? [2, 1, 1, 0, 0, 2, 1, 0, 2] : [1, 2, 0, 2, 0, 1, 2];
		const expectLit = clumsy ? [0, 0, 0, 1, 1, 1, 2, 2, 3] : [0, 0, 1, 1, 1, 2, 3];
		const lit = [];
		for (let i = 0; i < order.length; i++) {
			await pokeKey(hand, order[i], clumsy ? 6 : 0);
			lit.push(st().dialled);
			if (!clumsy && i === 2) await take(`${tag}1-pad`);
		}
		const digits = rescue.digits;
		check(`${tag} call: keys poked ${order.map((i) => digits[i]).join(' ')}: only the next digit of ${digits} takes; any other key does nothing`, lit.join() === expectLit.join() && st().called && st().counts.wrongKeys === order.length - digits.length && count('call-key') - events.slice(0, E0).filter((e) => e.what === 'call-key').length === digits.length && events.slice(E0).some((e) => e.what === 'called'), { lit, wrongKeys: st().counts.wrongKeys });
		sample();
		const toWire = await until(() => rescue.step === 'wire', 3);
		check(`${tag} call: after the third key the lit pad stands for a moment, then the wire handle stands in its place`, toWire && !P.pad.visible && P.handle.group.visible && !P.pump.visible, st().step);

		// 2 THE WIRE
		await palmTo(hand, besideTorquer());
		noteAim();
		const x0 = torquerX();
		await moveBy(hand, V(0.05, 0, 0));
		check(`${tag} wire: a hand beside the torquer that has not taken it moves nothing`, st().wire.share === 0 && near(torquerX(), x0, 0.0005) && hands.status().hands[hand].lit === IDS.wire, { share: st().wire.share, lit: hands.status().hands[hand].lit });
		await palmTo(hand, besideTorquer());
		noteReach('take the torquer', hand);
		await setButton(hand, 'trigger', 1);
		await setButton(hand, 'trigger', 0);
		noteAim();
		check(`${tag} wire: a press takes the torquer and it stays in the hand with the finger open (sticky)`, hands.holderOf(IDS.wire) === hand && st().wire.hand === hand && events.slice(E0).some((e) => e.what === 'wire-taken'), hands.status().hands[hand]);
		const perStroke = T / (rescue.out ? 0.55 : 1);
		const strokeSteps = clumsy ? 14 : 4;
		const shares = [];
		// stroke 1: the whole rail
		const ticks0 = pulses[hand].length;
		await moveBy(hand, V(T, 0, 0), strokeSteps);
		const s1 = st().wire.share;
		const xEnd = torquerX();
		const tail1 = wireTailZ();
		noteReach('end of a stroke', hand);
		await moveBy(hand, V(-T, 0, 0), strokeSteps);
		const sBack = st().wire.share;
		const xBack = torquerX();
		check(`${tag} wire: one stroke of the rail (${T} m of hand) is ${T} m of the model's wire (gain 1); the torquer rides with the hand, the handle's wire follows out.wire`, near(s1, perStroke, 0.004) && near(xEnd - x0, T, 0.002) && near(tail1, 0.045 - s1 * T, 0.0005), { share: s1, want: round(perStroke), torquerM: round(xEnd - x0), tailZ: round(tail1, 10000) });
		check(`${tag} wire: coming back is free: the torquer slides back over the wire, which stays`, sBack === s1 && near(xBack, x0, 0.002), { share: sBack, torquerM: round(xBack - x0) });
		// a trembling hand feeds nothing
		for (let i = 0; i < 6; i++) {
			await moveBy(hand, V(0.004, 0, 0), 1);
			await moveBy(hand, V(-0.004, 0, 0), 1);
		}
		const sJit = st().wire.share;
		check(`${tag} wire: a hand that trembles (6 x 4 mm) does not feed the wire`, near(sJit - sBack, 0.004 / 0.55, 0.002), { fed: round(sJit - sBack, 10000), oneWay: round(0.004 / 0.55, 10000) });
		await palmTo(hand, besideTorquer());
		// stroke 2: past the rail's end
		const sA = st().wire.share;
		// The trembling left the bite point 4 mm up the rail: the wire is fed
		// only beyond it (what the hand fed once it does not feed twice).
		const bite = st().wire.biteM;
		await moveBy(hand, V(T + 0.04, 0, 0), strokeSteps);
		const sB = st().wire.share;
		const xB = torquerX();
		await moveBy(hand, V(-(T + 0.04), 0, 0), strokeSteps);
		check(`${tag} wire: a hand that runs 4 cm past the rail's end feeds only what the torquer travels to the end, from the bite point on (gain 1, nothing fed twice)`, near(sB - sA, (T - bite) / 0.55, 0.003) && near(xB, T / 2, 0.002), { fed: round(sB - sA), want: round((T - bite) / 0.55), biteM: bite, torquerAt: round(xB) });
		shares.push(s1, sB);
		sample();
		if (clumsy) {
			// "pumping" with the GRIP at every stroke: the layer's sticky hold
			// goes off and on with the presses, the work goes on
			const sP = st().wire.share;
			const layerHeld = [];
			for (let i = 0; i < 2; i++) {
				await setButton(hand, 'squeeze', 1);
				layerHeld.push(hands.holderOf(IDS.wire));
				await moveBy(hand, V(0.05, 0, 0), 8);
				await setButton(hand, 'squeeze', 0);
				await moveBy(hand, V(-0.05, 0, 0), 8);
			}
			check(`${tag} wire: a student who presses the GRIP at every stroke loses none: the torquer stays with the hand that took it whatever the buttons do (the layer's own hold stays too: sticky 'keep', T-013)`, near(st().wire.share - sP, (2 * 0.05) / 0.55, 0.004) && st().wire.hand === hand && layerHeld.every((h) => h === hand), { fed: round(st().wire.share - sP), want: round(0.1 / 0.55), layerHeld });
			// the hand goes away from the tool: that lets go
			await moveBy(hand, V(0, 0.3, 0), 6);
			const gone = st().wire.hand === null && hands.holderOf(IDS.wire) === null;
			const sGone = st().wire.share;
			await moveBy(hand, V(0, -0.3, 0), 6);
			await moveBy(hand, V(0.05, 0, 0), 6);
			await moveBy(hand, V(-0.05, 0, 0), 6);
			const still = st().wire.share === sGone && st().wire.hand === null;
			await palmTo(hand, besideTorquer());
			await setButton(hand, 'squeeze', 1);
			await setButton(hand, 'squeeze', 0);
			check(`${tag} wire: a hand that moves 0.3 m away has let the torquer go (the wire keeps its place; back beside it the hand moves nothing), a press takes it again`, gone && still && st().wire.hand === hand, { gone, still, share: sGone });
			// half strokes with long rests
			for (let i = 0; i < 3; i++) {
				await moveBy(hand, V(0.05, 0, 0), 8);
				await frames(90);
				await moveBy(hand, V(-0.05, 0, 0), 8);
				sample();
			}
		} else {
			// CALM in the middle of the wire
			await moveBy(hand, V(T, 0, 0), strokeSteps);
			await setButton(hand, thumb(hand), 1);
			await setButton(hand, thumb(hand), 0);
			const calm = await until(() => getSessionState().calm, 2);
			const sCalm = st().wire.share;
			const xCalm = torquerX();
			await moveBy(hand, V(-0.08, 0, 0), 4);
			await moveBy(hand, V(0.08, 0, 0), 4);
			await frames(20);
			check(`${tag} calm (wire): the torquer is let go and stays on its rail, the wire and the model stand still whatever the hand does`, calm && hands.holderOf(IDS.wire) === null && st().wire.share === sCalm && near(torquerX(), xCalm, 0.0005) && !hands.status().hands[hand].lit, { share: sCalm, hand: hands.status().hands[hand] });
			leaveCalm('dev');
			await until(() => !getSessionState().calm, 3);
			await frames(6);
			await palmTo(hand, besideTorquer());
			await setButton(hand, 'squeeze', 1);
			await setButton(hand, 'squeeze', 0);
			check(`${tag} calm (wire): after "continue" the torquer is taken again (with the grip) and the wire goes on from where it was`, hands.holderOf(IDS.wire) === hand && st().wire.share === sCalm, st().wire);
			await moveBy(hand, V(-T, 0, 0), strokeSteps);
		}
		// strokes until it is across
		lookDown(42);
		await take(`${tag}2-wire`);
		lookDown(0);
		await take(`${tag}2-wire-far`);
		lookDown(42);
		let guard = 0;
		let xStop = 0;
		let overrun = 0;
		const p0 = pulses[hand].length;
		while (rescue.step === 'wire' && guard++ < 14) {
			await palmTo(hand, besideTorquer());
			const xs = torquerX();
			const before = st().wire.share;
			await moveBy(hand, V(T, 0, 0), strokeSteps);
			if (rescue.step !== 'wire') {
				// The wire went across in this stroke: the torquer stopped under the hand.
				xStop = torquerX();
				overrun = T - (xStop - xs);
				shares.push(before);
			} else await moveBy(hand, V(-T, 0, 0), strokeSteps);
			sample();
		}
		const sw = st();
		const acrossShare = rescue.out.wire;
		/** Hand metres the wire still needed before the last stroke, to "across" and to its own end. */
		const lastFed = (0.9709 - shares[shares.length - 1]) * 0.55;
		const toEnd = (1 - shares[shares.length - 1]) * 0.55;
		check(`${tag} wire: the strokes bring the wire across (${sw.wire.strokes} strokes for ${sw.wire.acrossM} m); the handle shows the model's wire (out.wire 1)`, rescue.step === 'ride' && acrossShare === 1 && near(wireTailZ(), 0.045 - T, 0.0005) && events.slice(E0).some((e) => e.what === 'wire-across' && e.hand === hand && e.action), { strokes: sw.wire.strokes, needed: sw.wire.strokesNeeded, step: rescue.step });
		check(`${tag} wire: a stopped wire stops the handle: across in the middle of a stroke, the torquer stands where the wire stopped (between "across" and the wire's own end, one frame of the hand at most) while the hand runs on, and is out of the hand`, overrun > 0.01 && T - overrun >= lastFed - 0.002 && T - overrun <= Math.min(toEnd, lastFed + T / strokeSteps) + 0.002 && hands.holderOf(IDS.wire) === null && st().wire.hand === null, { torquerWentM: round(T - overrun), acrossAtM: round(lastFed), wireEndAtM: round(toEnd), handWentM: T });
		const ticks = pulsesOf(hand, RESCUE_SLICE.wire.tick, ticks0).length;
		const stops = pulsesOf(hand, RESCUE_SLICE.wire.stop, p0).length;
		check(`${tag} haptics (wire): one tick per stroke and one neutral stop when the wire is across`, ticks === sw.wire.strokes && sw.counts.ticks === ticks && stops === 1, { ticks, strokes: sw.wire.strokes, stops });

		// 3 THE BALLOON
		const rideIn = await until(() => rescue.step === 'balloon', 4);
		check(`${tag} balloon: the balloon rides in over the wire by itself, then the inflator stands on the tray in the handle's place`, rideIn && P.pump.visible && !P.handle.group.visible && sectionNow().tools.balloonArrive === 1 && events.slice(E0).some((e) => e.what === 'balloon-in'), sectionNow().tools);
		lookDown(42);
		// a slow student looks at the section for a while before the next act
		if (clumsy) await frames(240);
		const gripAt = posOf(P.inflator.grip);
		let how = 'near';
		if (takeBy === 'pull') {
			// aim at it from the lap and press: it comes to the hand
			const from = V(hand === 'left' ? -0.14 : 0.14, gripAt.y + 0.02, gripAt.z + 0.26);
			await aimAt(hand, from, gripAt);
			how = hands.status().hands[hand].litHow;
			device(hand).updateButtonValue('trigger', 1);
			await until(() => hands.holderOf(IDS.inflator) === hand, 3);
		} else {
			await palmTo(hand, gripAt.clone().add(V(0, 0.01, 0.05)));
			noteReach('take the inflator', hand);
			await setButton(hand, 'squeeze', 1);
		}
		await frames(12);
		const heldInput = st().balloon.input;
		const holdAnchor = scene.getObjectByName(hand === 'left' ? 'Hand_Left' : 'Hand_Right').getObjectByName('hold');
		const seatGap = holdAnchor ? posOf(P.inflator.grip).distanceTo(posOf(holdAnchor)) : -1;
		await setButton(hand, takeBy === 'pull' ? 'trigger' : 'squeeze', 0, 6);
		check(`${tag} balloon: the inflator is taken (${takeBy === 'pull' ? `aimed at and pulled: "${how}"` : 'beside the palm, with the grip'}), sits in the fist and stays there with the hand open; the press that took it squeezes nothing`, hands.holderOf(IDS.inflator) === hand && (opts.glove !== 'art' || (seatGap >= 0 && seatGap < 0.003)) && heldInput === 0 && rescue.out.pressure === 0 && events.slice(E0).some((e) => e.what === 'balloon-taken'), { seatGapMm: round(seatGap * 1000, 10), input: heldInput, how });
		// where a student looks at the gauge
		setDevice(hand, V(hand === 'left' ? -0.08 : 0.08, 0.93, -0.3));
		await frames(6);
		noteAim();
		// under the band: the needle moves, nothing opens
		await setButton(hand, 'trigger', 0.3, 4);
		await frames(70);
		const under = rescue.out.pressure;
		const needle = P.inflator.needle.rotation.z;
		check(`${tag} balloon: the squeeze moves the needle (trigger 0.3 -> 0.27 of the scale: under the band, nothing opens)`, near(under, 0.27, 0.01) && near(needle, -kit.inflatorAngle(under) * DEG, 0.002) && rescue.out.zoneState === -1 && rescue.out.held === 0 && sectionNow().tools.balloonOpen === 0, { pressure: round(under), needleDeg: round(needle / DEG, 10), held: rescue.out.held });
		sample();
		const r0 = pulses[hand].length;
		if (clumsy) {
			// over the band, in, out, in again
			await setButton(hand, 'trigger', 1, 4);
			await frames(80);
			const over = { pressure: rescue.out.pressure, tooHigh: rescue.out.tooHigh, held: rescue.out.held };
			check(`${tag} balloon: a full squeeze stops at 18 above the band: only the neutral flag, nothing more opens`, near(over.pressure, 0.9, 0.01) && over.tooHigh && over.held < 0.6, over);
			await setButton(hand, 'trigger', 0.72, 4);
			await until(() => rescue.out.held > 1.6, 6);
			await setButton(hand, 'trigger', 0.3, 4);
			await frames(60);
			const out1 = rescue.out.held;
			await frames(200);
			check(`${tag} balloon: out of the band the hold waits (its seconds are kept, in total)`, rescue.out.held === out1 && rescue.out.zoneState === -1 && events.slice(E0).some((e) => e.what === 'band-out'), { held: round(out1) });
			await setButton(hand, 'trigger', 0.72, 4);
			await until(() => rescue.out.held > out1 + 0.8, 6);
			sample();
			lookDown(34);
			await take(`${tag}3-band`);
			// CALM in the middle of the hold
			const tool = P.pump;
			const outsBefore = events.slice(E0).filter((e) => e.what === 'band-out').length;
			const factsBefore = { ...rescue.result.facts };
			await setButton(hand, thumb(hand), 1);
			await setButton(hand, thumb(hand), 0);
			const calm = await until(() => getSessionState().calm, 2);
			const frozen = { held: rescue.out.held, pressure: rescue.out.pressure, stent: sectionNow().tools.stentOpen, balloon: sectionNow().tools.balloonOpen };
			const n0 = pulses[hand].length;
			// Let go where it is; put back only when the glass is complete.
			const letGoAt = posOf(tool);
			let movedInView = false;
			let glassAtHome = -1;
			const homed = await until(() => {
				const g = hands.getGrabbable(IDS.inflator);
				const glass = WORLD_MIX_UNIFORMS.uCalmGlass.value;
				const at = g.atDock && g.state === 'idle';
				if (at && glassAtHome < 0) glassAtHome = glass;
				if (!at && glass < 1 && posOf(tool).distanceTo(letGoAt) > 0.0005) movedInView = true;
				return at;
			}, 3);
			await frames(50);
			const after = { held: rescue.out.held, pressure: rescue.out.pressure, stent: sectionNow().tools.stentOpen, balloon: sectionNow().tools.balloonOpen };
			const upright = tool.quaternion.angleTo(new THREE.Quaternion()) < 1e-6 && P.inflator.group.position.length() < 1e-6 && near(tool.position.y, RESCUE_SLICE.inflator.restY, 1e-6);
			check(`${tag} calm (balloon): the model is frozen with the trigger still squeezed (needle, in-band seconds, balloon), no pulse is sent`, calm && JSON.stringify(frozen) === JSON.stringify(after) && pulses[hand].length === n0 && rescue.out.calm, { frozen, after });
			check(`${tag} calm (balloon): the inflator is let go where it is and stays there while the glass closes; under the COMPLETE glass (a covered swap) it stands upright on the tray again`, homed && hands.holderOf(IDS.inflator) === null && upright && glassAtHome >= 1 && !movedInView, { homed, upright, glassAtHome, movedInView });
			await take(`${tag}4-calm`);
			await setButton(hand, 'trigger', 0, 4);
			leaveCalm('dev');
			await until(() => !getSessionState().calm, 3);
			await frames(10);
			const kept = rescue.out.held >= frozen.held;
			// Nobody holds the trigger now: the needle falls out of the band. That
			// fall is the pause's (bio build review 9): no event, no count.
			const fell = await until(() => rescue.out.zoneState === -1, 4);
			await frames(6);
			const outsAfter = events.slice(E0).filter((e) => e.what === 'band-out').length;
			check(`${tag} calm (balloon): the needle's fall after the pause is NOT a band leave: no 'band-out' is sent and the result's leaves and tries stand as before the pause (the sim itself counted one more leave)`, fell && outsAfter === outsBefore && rescue.result.facts.bandLeaves === factsBefore.bandLeaves && rescue.result.facts.balloonTries === factsBefore.balloonTries && rescue.out.facts.bandLeaves === factsBefore.bandLeaves + 1 && st().balloon.pause.leaves === 1, { bandOuts: [outsBefore, outsAfter], result: { leaves: rescue.result.facts.bandLeaves, tries: rescue.result.facts.balloonTries }, sim: { leaves: rescue.out.facts.bandLeaves, tries: rescue.out.facts.balloonTries }, pause: st().balloon.pause });
			await palmTo(hand, posOf(P.inflator.grip).add(V(0, 0.01, 0.05)));
			await setButton(hand, 'trigger', 1, 8);
			const takenBy = hands.holderOf(IDS.inflator);
			const noSqueeze = st().balloon.input === 0;
			await setButton(hand, 'trigger', 0, 6);
			check(`${tag} calm (balloon): after "continue" the in-band seconds are kept; taken again with the TRIGGER, the press that takes it squeezes nothing until the finger has opened`, kept && takenBy === hand && noSqueeze, { held: round(rescue.out.held), noSqueeze });
			setDevice(hand, V(hand === 'left' ? -0.08 : 0.08, 0.93, -0.3));
			await frames(6);
		}
		await setButton(hand, 'trigger', 0.72, 4);
		const inBand = await until(() => rescue.out.zoneState === 0, 3);
		await frames(40);
		const bandPressure = rescue.out.pressure;
		const strength = round(0.1 + (0.6 * bandPressure) / 0.9, 100);
		check(`${tag} balloon: trigger 0.72 holds the needle in the green band (0.65 of the scale = 13)`, inBand && near(bandPressure, 0.648, 0.02) && events.slice(E0).some((e) => e.what === 'band-in'), { pressure: round(bandPressure) });
		if (!clumsy) {
			await until(() => rescue.out.held > 2, 6);
			lookDown(34);
			await take(`${tag}3-band`);
			if (pause) {
				// A PAUSE in the middle of a clean hold costs nothing (bio build
				// review 9): Calm with the needle in the band, continue, the needle
				// falls with nobody on the trigger, the hand takes the pump again.
				const outs0 = events.slice(E0).filter((e) => e.what === 'band-out').length;
				await setButton(hand, thumb(hand), 1);
				await setButton(hand, thumb(hand), 0);
				const calm = await until(() => getSessionState().calm, 2);
				const heldAt = rescue.out.held;
				await until(() => hands.getGrabbable(IDS.inflator).atDock && hands.getGrabbable(IDS.inflator).state === 'idle', 3);
				await setButton(hand, 'trigger', 0, 4);
				leaveCalm('dev');
				await until(() => !getSessionState().calm, 3);
				const fell = await until(() => rescue.out.zoneState === -1, 4);
				await frames(6);
				const mid = { leaves: rescue.result.facts.bandLeaves, tries: rescue.result.facts.balloonTries, kept: rescue.result.skill.needleKept, simLeaves: rescue.out.facts.bandLeaves, bandOuts: events.slice(E0).filter((e) => e.what === 'band-out').length - outs0, heldKept: rescue.out.held >= heldAt };
				await palmTo(hand, posOf(P.inflator.grip).add(V(0, 0.01, 0.05)));
				await setButton(hand, 'squeeze', 1);
				await until(() => hands.holderOf(IDS.inflator) === hand, 3);
				await setButton(hand, 'squeeze', 0, 6);
				setDevice(hand, V(hand === 'left' ? -0.08 : 0.08, 0.93, -0.3));
				await frames(6);
				await setButton(hand, 'trigger', 0.72, 4);
				const again = await until(() => rescue.out.zoneState === 0, 3);
				await frames(10);
				check(`${tag} calm in a clean hold: a pause costs nothing, not even a flag - the needle falls when the view is live again (nobody holds the trigger), no 'band-out' is sent, the result counts no leave and no second try (the sim counted one of each), the in-band seconds stand, and the hold goes on with the pump taken again`, calm && fell && again && mid.leaves === 0 && mid.tries === 1 && mid.simLeaves === 1 && mid.bandOuts === 0 && mid.heldKept && rescue.result.facts.bandLeaves === 0 && rescue.result.facts.balloonTries === 1 && rescue.out.facts.balloonTries === 2, { ...mid, after: { leaves: rescue.result.facts.bandLeaves, tries: rescue.result.facts.balloonTries, simTries: rescue.out.facts.balloonTries }, pause: st().balloon.pause });
			}
		}
		const opened = await until(() => rescue.out.phase === 'STENT', 12);
		const sOpen = sectionNow();
		const resist = pulses[hand].slice(r0).filter((p) => p[1] === RESCUE_SLICE.inflator.resist.ms);
		check(`${tag} balloon: the needle in the band for the hold (${rescue.status().balloon.holdS} s in total) opens the stent on the full balloon; nothing ends while the hand squeezes`, opened && sOpen.tools.stentOpen > 0.999 && sOpen.tools.balloonOpen === 1 && !sOpen.flowBack && events.slice(E0).some((e) => e.what === 'stent-open' && e.action), sOpen.tools);
		const gaps = resist.slice(-12).map((p, i, a) => (i ? (p[2] - a[i - 1][2]) / 1000 : 0)).slice(1);
		// UI-72: no haptic activity longer than 5 s without a gap.
		let runFrom = resist.length ? resist[0][2] : 0;
		let longest = 0;
		let rests = 0;
		for (let i = 1; i < resist.length; i++)
			if (resist[i][2] - resist[i - 1][2] >= 250) {
				longest = Math.max(longest, resist[i - 1][2] - runFrom);
				runFrom = resist[i][2];
				rests++;
			}
		if (resist.length) longest = Math.max(longest, resist[resist.length - 1][2] - runFrom);
		// (A run with a pause in its hold has no 5 s of resistance in one piece: the pause is its gap.)
		check(`${tag} haptics (balloon): the resistance rests after 5 s of it (the slice counted ${st().counts.rests}${pause ? '; the pause in this hold was the gap' : ''}); no run on the wall clock is longer (${round(longest / 1000, 10)} s; a capture's stall also reads as a gap)`, longest <= 6500 && (pause || st().counts.rests >= 1), { longestS: round(longest / 1000, 100), gapsSeen: rests, restsByTheSlice: st().counts.rests });
		check(`${tag} haptics (balloon): the model's resistance in the squeezing hand, pulsed (${RESCUE_SLICE.inflator.resist.ms} ms about every 0.1 s, strength by the pressure: ${strength} in the band), and one stop when the stent is open`, resist.length > 20 && resist.slice(-5).every((p) => near(p[0], strength, 0.02)) && gaps.every((g) => g > 0.06 && g < 0.45) && pulsesOf(hand, RESCUE_SLICE.inflator.open, r0).length === 1, { pulses: resist.length, last: resist.slice(-3).map((p) => p[0]), gapsS: gaps.slice(-4).map((g) => round(g, 100)) });
		await frames(60);
		noteAim();
		check(`${tag} balloon: with the stent open nothing ends until the hand lets go`, rescue.out.phase === 'STENT' && !rescue.done && !sectionNow().flowBack, rescue.out.phase);
		lookDown(0);
		await take(`${tag}5-stent-far`);
		sample();
		// let go: the balloon comes down and leaves, the stent stays, the flow returns
		await setButton(hand, 'trigger', 0, 4);
		const down = await until(() => events.slice(E0).some((e) => e.what === 'let-down'), 3);
		const back = await until(() => events.slice(E0).some((e) => e.what === 'flow-back'), 6);
		const sBackNow = sectionNow();
		const finished = await until(() => rescue.done, 4);
		await frames(10);
		const sEnd = sectionNow();
		check(`${tag} let-down: the finger lets go, the balloon empties and leaves, the stent stays, the flow returns on the section (the story's own timeline); the strip key ends with the returned flow`, down && back && sBackNow.flowBack && sEnd.tools.stentOpen === 1 && sEnd.tools.balloonOpen === 0 && sEnd.tools.withdraw === 1 && sec.clockKey() === null, sEnd);
		const homed = await until(() => hands.getGrabbable(IDS.inflator).atDock, 3);
		check(`${tag} done: "rescue-done" after the flow is back; the inflator leaves the hand and eases back to the tray`, finished && homed && hands.holderOf(IDS.inflator) === null && events.slice(E0).some((e) => e.what === 'rescue-done' && !e.skipped && e.saved === want), st().step);
		sample();
		lookDown(0);
		await take(`${tag}6-flow-far`);
		const r = rescue.result;
		check(`${tag} result: saved ${want} of the endangered muscle (class ${r.savedClass}), the same number at every sample from enter() to the end: decided by the call (waited ${waitMinutes} min), not by the hands`, r.saved === want && savedSeen.size === 1 && r.facts.calledAfterMinutes === waitMinutes && r.facts.reopenedAtMinutes === waitMinutes + 75, { saved: r.saved, savedClass: r.savedClass, samples: [...savedSeen], facts: { ...r.facts }, skill: { ...r.skill } });
		noteAim();
		const wantAims = [`poke:Rescue_Key_0`, 'take:Rescue_Wire_Hold', `push:Rescue_Wire_Hold:${hand}`, `squeeze:Rescue_Inflator_Hold:${hand}`, `open:Rescue_Inflator_Hold:${hand}`, 'none'];
		check(`${tag} target(): the act each step waits for is named for a wordless hint (poke the first key, take, push, squeeze, open, then nothing)`, aims.join() === wantAims.join(), aims);
		check(`${tag} one hand: the whole rescue was done with the ${hand} hand alone (the ${other} controller was away)`, rescue.done && !hands.status().hands[other].tracked, hands.status().hands[other]);
		await rest(hand);
		return { saved: r.saved, seconds: r.facts.seconds, facts: { ...r.facts }, skill: { ...r.skill }, strokes: sw.wire.strokes, bandOuts: events.slice(E0).filter((e) => e.what === 'band-out').length };
	}

	/**
	 * FIRST-TIMER (T-013, D-063 (3); the pattern of the heart's block in
	 * src/dev/scene-hands.js): the inflator with the RIGHT hand alone (the
	 * left controller away), on a rescue that starts at the balloon, the way
	 * a first-timer's hand does it: taken by a TRIGGER pull, the finger then
	 * RESTING on it at 0.25, the trigger to the band; taken by the WHOLE hand
	 * (grip and trigger in the same frame), opened, the whole hand to the
	 * band and held there until the stent opens, then opened: the rescue
	 * ends; the GRIP alone to the band; the GRIP held down all along since
	 * the take and the TRIGGER to the band. Each time the pump stays in the
	 * hand (no press puts it down) and the needle reaches the band. Written
	 * against the fixed module: on the module of 1a1c22f checks 1, 2 and 3
	 * fail (the numbers are in the hand-back).
	 */
	async function firstTimer() {
		const hand = 'right';
		// (after run b the right controller is away: bring it back first)
		device(hand).connected = true;
		device('left').connected = false;
		await until(() => hands.status().hands[hand].tracked && !hands.status().hands.left.tracked, 4);
		await rest(hand);
		lookDown(42);
		const layer = () => hands.status().counts;
		async function gesture(by, restAt, squeezeBy, { pull = false, toEnd = false } = {}) {
			rescue.leave();
			rescue.enter({ waitMinutes: 0, start: 'balloon' });
			const ready = await until(() => rescue.step === 'balloon' && P.pump.visible, 6);
			const gripAt = posOf(P.inflator.grip);
			if (pull) await aimAt(hand, V(0.14, gripAt.y + 0.02, gripAt.z + 0.26), gripAt);
			else await palmTo(hand, gripAt.clone().add(V(0, 0.01, 0.05)));
			for (const b of by) device(hand).updateButtonValue(b, 1);
			const took = await until(() => hands.holderOf(IDS.inflator) === hand, 3);
			await frames(6);
			for (const b of by) device(hand).updateButtonValue(b, restAt[b] || 0);
			await frames(8);
			setDevice(hand, V(0.08, 0.93, -0.3));
			await frames(6);
			const c0 = { ...layer() };
			const atRest = rescue.out.pressure;
			for (const b of squeezeBy) device(hand).updateButtonValue(b, 0.72);
			const inBand = await until(() => rescue.out.zoneState === 0, 4);
			const row = { ready, took, atRest: round(atRest), inBand, pressure: round(rescue.out.pressure), held: hands.holderOf(IDS.inflator), releases: layer().releases - c0.releases, armed: st().balloon.armed };
			if (toEnd) {
				row.stent = await until(() => rescue.out.phase === 'STENT', 12);
				for (const b of squeezeBy) device(hand).updateButtonValue(b, 0);
				row.done = await until(() => rescue.done, 8);
				row.homed = await until(() => hands.holderOf(IDS.inflator) === null && hands.getGrabbable(IDS.inflator).atDock, 4);
			}
			for (const b of ['trigger', 'squeeze']) device(hand).updateButtonValue(b, 0);
			await frames(4);
			row.ok = ready && took && atRest < 0.5 && rescue.out.facts.balloonTries <= 2 && inBand && row.held === hand && row.releases === 0 && (!toEnd || (row.stent && row.done && row.homed));
			return row;
		}
		const f1 = await gesture(['trigger'], { trigger: 0.25 }, ['trigger'], { pull: true });
		check('first-timer 1: the inflator taken by a TRIGGER pull, the finger then resting on the trigger at 0.25 (never back to 0): the press that took it squeezes nothing (the resting finger only a little: the needle under the band), the trigger then brings the needle into the band; the pump stays in the hand', f1.ok, f1);
		const f2 = await gesture(['trigger', 'squeeze'], {}, ['trigger', 'squeeze'], { toEnd: true });
		check('first-timer 2: the inflator taken by the WHOLE hand (grip and trigger in the same frame), opened, then the whole hand squeezes the needle into the band and holds it there: the stent opens with the pump still in the hand (no press puts it down); the hand opens, the rescue ends and the pump goes back to the tray', f2.ok, f2);
		const f3 = await gesture(['squeeze'], {}, ['squeeze']);
		check('first-timer 3: the GRIP alone takes the inflator and squeezes the needle into the band; the pump stays in the hand', f3.ok, f3);
		const f4 = await gesture(['squeeze'], { squeeze: 1 }, ['trigger']);
		check('first-timer 4: taken by the GRIP and the grip held down all along ("holding it for real"): the held grip squeezes nothing, the TRIGGER brings the needle into the band; the pump stays in the hand', f4.ok, f4);
		rescue.leave();
		await rest(hand);
		device('left').connected = true;
		await until(() => hands.status().hands.left.tracked, 4);
		await rest('left');
	}

	async function run() {
		status = 'running';
		await until(() => controllers.left && controllers.right && getPlacement().placed && getPlacement().phase === 'idle', 10);
		await frames(10);
		stubActuators();
		lookDown(42);
		if (query.part === 'first') {
			await firstTimer();
			return;
		}

		// The tray against the L3 UI band (the pause handle, the card band).
		rescue.enter({});
		await frames(3);
		const clear = clearance();
		check(`layout: what rests on the tray stays under the L3 UI band from E and from E - 0.10 (top ${clear.topDeg} deg, the band's floor ${UI_FLOOR_DEG})`, clear.clear, clear.rows);
		rescue.leave();

		let a = null;
		let b = null;
		if (opts.run !== 'b') {
			// A: called at once; the RIGHT hand alone, quick and clean.
			a = await mission('a', 'right', { waitMinutes: 0, clumsy: false, takeBy: 'near', pause: true });
			check('a skill: a clean run WITH A PAUSE in its hold is reported clean (the wire never forced, the needle kept in the band, one try, no leave; no fork in this piece: null), and no \'band-out\' reached the lesson in the whole run', a.skill.wireNeverForced === true && a.skill.needleKept === true && a.skill.rightBranch === null && a.facts.balloonTries === 1 && a.facts.bandLeaves === 0 && a.bandOuts === 0, { skill: a.skill, facts: a.facts, bandOuts: a.bandOuts });
		}
		if (opts.run !== 'a') {
			// B: the same section again (the replay), the model's people waited
			// two hours; the LEFT hand alone, slow and clumsy.
			b = await mission('b', 'left', { waitMinutes: 120, clumsy: true, takeBy: 'pull' });
			check('b facts: the clumsy hand is reported in the facts (more than one try at the band, its OWN leaves only - the pause in its hold added none - and seconds above it) and costs a skill flag, never muscle', b.facts.balloonTries >= 2 && b.facts.bandLeaves >= 1 && b.facts.bandLeaves === b.bandOuts && b.facts.overSeconds > 0.8 && b.skill.needleKept === false && b.saved === 15, { facts: b.facts, skill: b.skill, bandOuts: b.bandOuts });
		}
		// The first-timer's gestures (T-013).
		await firstTimer();
		if (a && b) check('speed: the slow run took more than twice the hands\' seconds of the quick one; 50 and 15 follow the call alone', b.seconds > 2 * a.seconds && a.saved === 50 && b.saved === 15, { quickS: round(a.seconds, 10), slowS: round(b.seconds, 10), saved: [a.saved, b.saved] });

		// The other two calls, at once (no run); skip; leave.
		device('left').connected = true;
		device('right').connected = true;
		await until(() => hands.status().hands.left.tracked && hands.status().hands.right.tracked, 4);
		await rest('left');
		await rest('right');
		const calls = {};
		for (const w of [0, 45, 120, 360]) {
			rescue.enter({ waitMinutes: w });
			calls[w] = rescue.result.saved;
		}
		check('result: saved is 50 / 20 / 15 / 10 for a call at once / after 45 min / 2 h / 6 h, known at enter()', calls[0] === 50 && calls[45] === 20 && calls[120] === 15 && calls[360] === 10, calls);
		const audit = auditRescueV5();
		check('sim: the rescue logic\'s own audit rows hold (gates, bounds, result by the call alone, skill facts, calm)', audit.pass, audit.numbers.rows);
		check('events: the sim\'s bits are the ones this slice listens to', [RESCUE_EVENT.wireAcross, RESCUE_EVENT.balloonIn, RESCUE_EVENT.stentOpen, RESCUE_EVENT.letDown, RESCUE_EVENT.flowBack, RESCUE_EVENT.bandIn, RESCUE_EVENT.bandOut].every((bit) => bit > 0), '');

		// start: 'balloon' (a route with the wire in place), then skip.
		rescue.enter({ waitMinutes: 45, start: 'balloon' });
		const placed = await until(() => rescue.step === 'balloon', 4);
		check('start "balloon": no pad and no strokes; the wire is across at once (reported as placed, not as the student\'s act) and the inflator comes when the balloon is in', placed && !P.pad.visible && P.pump.visible && events.some((e) => e.what === 'wire-across' && e.placed && !e.action), st().step);
		await palmTo('right', posOf(P.inflator.grip).add(V(0, 0.01, 0.05)));
		await setButton('right', 'squeeze', 1);
		await setButton('right', 'squeeze', 0);
		const n0 = count('rescue-done');
		const skippedOk = rescue.skip();
		await frames(4);
		const sSkip = sectionNow();
		check('skip: the section is left reopened at once (stent in, balloon gone, flow back), the held inflator is out of the hand, done, no skill claimed, the call\'s result stands', skippedOk && rescue.done && sSkip.flowBack && sSkip.tools.stentOpen === 1 && sSkip.tools.balloonOpen === 0 && hands.holderOf(IDS.inflator) === null && rescue.result.facts.skipped && rescue.result.skill.needleKept === null && rescue.result.saved === 20 && count('rescue-done') === n0 + 1 && sec.clockKey() === null, { section: sSkip, result: { saved: rescue.result.saved, skill: { ...rescue.result.skill } } });
		await rest('right');
		rescue.leave();
		await frames(3);
		const hs = hands.status();
		check('leave: nothing of the slice is left to take or to poke; the tray is gone', !rescue.active && !rescue.group.visible && !hs.grabbables.some((g) => /^Rescue_/.test(g.id)) && !hs.touchables.some((t) => /^Rescue_/.test(t.id)), { grabbables: hs.grabbables.map((g) => g.id), touchables: hs.touchables.map((t) => t.id) });
		check('reach: at every act of the two runs the PALM was inside the UI-70 box for the eye at E and at E - 0.10', reachRows.length >= 4 && reachRows.every((r) => r.ok), reachRows);
		const order = ['call-key', 'called', 'wire-taken', 'wire-across', 'balloon-in', 'balloon-taken', 'band-in', 'stent-open', 'let-down', 'flow-back', 'rescue-done'];
		check('events: call-key, called, wire-taken, wire-across, balloon-in, balloon-taken, band-in, stent-open, let-down, flow-back, rescue-done all reached the lesson\'s side', order.every(seen), order.filter((w) => !seen(w)));

		// The end frame for the capture: the slice as the student finds it.
		rescue.enter({});
		lookDown(42);
		await frames(6);
	}

	let finish = null;
	const done = new Promise((resolve) => (finish = resolve));
	function end(state) {
		status = state;
		const failed = results.filter((r) => !r.pass);
		hands.setSelftest({ status, pass: status === 'done' && results.length > 0 && failed.length === 0, failed, results }, 'rescue');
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

	const ready = (async () => {
		try {
			await renderer.compileAsync(scene, camera);
		} catch {
			renderer.compile(scene, camera);
		}
		return true;
	})();

	const report = { name: 'hands-rescue', options: opts };
	Object.defineProperties(report, {
		sinceStartMs: { enumerable: true, get: () => Math.round(performance.now() - started) },
		selftest: { enumerable: true, get: () => ({ status, pass: status === 'done' && results.length > 0 && results.every((r) => r.pass), failed: results.filter((r) => !r.pass), checks: results.length, results }) },
		rescue: { enumerable: true, get: () => rescue.status() },
		reach: { enumerable: true, get: () => ({ places: rescue.active ? rescue.reachRows() : [], acts: reachRows }) },
		clearance: { enumerable: true, get: () => clearance() },
		section: { enumerable: true, get: () => sectionNow() },
		haptics: { enumerable: true, get: () => ({ requested: getHapticCounts(), received: { left: pulses.left.length, right: pulses.right.length } }) },
		events: { enumerable: true, get: () => events.slice(-40).map((e) => `${e.what}${e.action ? '*' : ''}${e.hand ? `:${e.hand}` : ''}`) },
		layer: { enumerable: true, get: () => layerEvents.slice(-30) },
	});
	return { ready, done, report: () => report };
}
