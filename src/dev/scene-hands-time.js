/**
 * @file `?dev=hands-time`: BEAT H6, "turn time, measure, try to wipe", on
 * its own (owner: xr-interaction-engineer; T-012; D-060; UI_RULES J.23;
 * bio review 2026-12-12 hands-phase2 Part 2; dev-only, inert without the
 * URL parameter; contract in src/dev/scene-blank.js).
 *
 * The module src/scenes/hands-time.js with the hands layer, the art's
 * gloves, wheel and marks, and the REAL lengthwise section of route V at
 * its L3 place (the art's model, the sim's flow and the section story) at
 * 25. The `section` adapter below is the one the world needs: the age is a
 * SEEK of the section story (never its hold lever), the marks' edges and
 * the wipe's strip are read from the art's drawn section, so the selftest
 * proves the wiring that src/core/hands-world.js gets.
 *
 * Options:
 *   (none)           free play: the page for the headset. A while after
 *                    the wipe the beat starts again by itself at 25
 *   from=<age>       the age the section stands at (15 .. below 45; 25)
 *   glove=standin    the layer's own stand-in hand instead of the art's
 *   only=selftest    the scripted proof in the emulated XR frame (IWER: two
 *                    controllers, analog trigger, stubbed haptic actuators),
 *                    with captures at the key moments in shot mode: the
 *                    whole beat twice, each with ONE controller (A: the
 *                    right hand, every rule checked; B: the left hand
 *                    alone, the grip instead of the trigger), then skip,
 *                    another entering age and leave. About 70 s (boot.js
 *                    waits 120 s at most); `only=selftest,a` or
 *                    `only=selftest,b` does one of the two:
 *                      bash tools/shot.sh --timeout 280000 xr dev=hands-time only=selftest
 *   part=first       with only=selftest: the FIRST-TIMER block alone (T-013:
 *                    the gestures of the owner's first try, and the way
 *                    on's ring); the full selftest runs it at its end:
 *                      bash tools/shot.sh --timeout 180000 xr dev=hands-time only=selftest part=first
 *
 * Report (`devScene`): the selftest's checks, the beat's status, the reach
 * rows of the knob all round the hub (E and E - 0.10) and of the palm at
 * every act, the angular top of the tray against the L3 UI band, the
 * section's own numbers, haptic counts, the event log.
 */
import * as THREE from 'three';
import * as gloveKit from '../bio/hands-kit.js';
import * as kit from '../bio/hands-kit2.js';

import { CHANNEL_MEASURE, auditChannelMeasure, formatMm, measureChannel, stationX } from '../sim/channel-measure.js';
import { CUTAWAY, CUTAWAY_LAYOUT, STATES as CUT_STATES, SECTION_PIECE, createCutawayCellMaterials, createCutawayModel, cutawaySection } from '../bio/cutaway.js';
import { LEVEL_ENVIRONMENT, applyEnvironment } from '../render/environment.js';
import { SECTION_MAGNIFICATION, SECTION_SCALE } from '../sim/params-v31.js';
import { TIME_BEAT, createHandsTime } from '../scenes/hands-time.js';
import { applyRoomStockLights, setBioLightPreset, setRoomMood } from '../bio/lighting.js';
import { createSceneFog, setCalmMix, setWorldMix } from '../render/fog.js';
import { getSessionState, leaveCalm, subscribeSessionState } from '../core/session-state.js';
import { reachCheck, startHands } from '../core/hands.js';
import { startCore, updateCore } from '../core/core.js';
import { EYE_Y } from '../core/layout.js';
import { addWorldMixSink } from '../core/fade.js';
import { createCutawayFlow } from '../sim/cutaway.js';
import { createLeukoRuffleTexture } from '../bio/small-cells.js';
import { createSectionStory } from '../sim/section-v31.js';
import { getHapticCounts } from '../core/haptics.js';
import { getPlacement } from '../core/placement.js';

const round = (n, k = 1000) => Math.round(n * k) / k;
const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
/** D-048: the slate clear and fog colour of route V at L0-L3. */
const SLATE = 0x1d2733;
/** The L3 UI stands above this elevation (the pause handle's disc ends at
 *  -23.75, the card band at -18.25: src/core/u02-layout.js, handle.js);
 *  what rests on the tray must stay below it, 1 degree clear. */
const UI_FLOOR_DEG = -24.75;

// ── Driver helpers (pattern of src/dev/scene-hands-rescue.js) ───────────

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
	/** Moves the hand so that its palm stands at a world point. */
	async function palmTo(hand, target, quat = Q_LEVEL) {
		const now0 = hands.palm(hand, new THREE.Vector3());
		// From where it is (no jump through other things), else from the target.
		setDevice(hand, now0 ? posOf(raySpace(hand)).add(target).sub(now0) : target, quat);
		await frames(3);
		for (let i = 0; i < 2; i++) {
			const now = hands.palm(hand, new THREE.Vector3());
			if (!now) return false;
			setDevice(hand, posOf(raySpace(hand)).add(target).sub(now), quat);
			await frames(2);
		}
		return true;
	}
	/** The hand's ray from `from` through `target`, now (no wait). */
	function aimNow(hand, from, target) {
		setDevice(hand, from, new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(from, target, V(0, 1, 0))));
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
	return { pulses, Q_LEVEL, V, device, raySpace, posOf, quatOf, stubActuators, setDevice, palmTo, aimNow, setButton, rest, lookDown, take };
}

/**
 * Route V's lengthwise section at its L3 place at 25, driven the way route
 * V drives it (the sim's section story pushes the art's numbers), and the
 * `section` object the beat needs.
 */
function buildSection(root) {
	const model = createCutawayModel({ layout: 'v31', scale: SECTION_SCALE, ring: false });
	root.add(model.group);
	model.setState('mark25');
	const ruffle = createLeukoRuffleTexture();
	const flow = createCutawayFlow({ scale: SECTION_SCALE, ruffle, cellMaterials: createCutawayCellMaterials({ ruffle }), art: { section: cutawaySection, states: CUT_STATES }, ends: [SECTION_PIECE.xMin, SECTION_PIECE.xMax] });
	model.anchors.frame.add(flow.group);
	flow.group.position.y = -CUTAWAY_LAYOUT.faceCentreLocalY;
	flow.seek('age25');
	const story = createSectionStory(flow, { materials: createCutawayCellMaterials({ ruffle }), onArt: (p) => model.setParams(p) });
	story.age.seek(25);
	const calls = { setAge: 0, edges: 0, lining: 0, atStop: [], empty: [], clock: [] };
	let clockKey = null;
	let clockLapse = null;
	const scratch = {};
	const section = {
		/** The read-out is the DRAWN section's width (the art's JS twin). */
		art: { section: cutawaySection },
		/** A seek of the section story, without its hold lever. */
		setAge(age) {
			calls.setAge++;
			story.age.seek(age);
		},
		/** The lining's two points on the cut face at a station (the model's
		 *  frame: x along the flow, y up, the cut plane z = 0). */
		edges(station, top, bottom) {
			calls.edges++;
			const x = stationX(station);
			const s = model.sectionAt(x, scratch);
			model.group.updateWorldMatrix(true, false);
			model.group.localToWorld(top.set(x, s.lumenTop, 0));
			model.group.localToWorld(bottom.set(x, s.lumenBottom, 0));
			return true;
		},
		/** The lining over the plaque, shoulder to shoulder. */
		lining(u, out) {
			calls.lining++;
			const x = CUTAWAY.plaqueStart + u * (CUTAWAY.plaqueEnd - CUTAWAY.plaqueStart);
			const s = model.sectionAt(x, scratch);
			model.group.updateWorldMatrix(true, false);
			return model.group.localToWorld(out.set(x, s.lumenBottom, 0));
		},
		setStripClock(key, lapse) {
			clockKey = key;
			clockLapse = lapse ? { unit: lapse.unit, value: lapse.value, years: lapse.years, seconds: round(lapse.seconds) } : null;
			calls.clock.push(lapse ? `${key}:${lapse.value} ${lapse.unit}` : String(key));
			if (calls.clock.length > 40) calls.clock.shift();
		},
		/** The channel drawn empty for the whole beat (bio 2.3, 2.4). */
		setChannelEmpty(on) {
			calls.empty.push(!!on);
			if (calls.empty.length > 12) calls.empty.shift();
			flow.setFlowHidden(on);
		},
		/** Route V: `lad.setAge(age)` and the state name. */
		atStop(age) {
			calls.atStop.push(age);
			if (calls.atStop.length > 12) calls.atStop.shift();
		},
	};
	return { model, flow, story, section, calls, clockKey: () => clockKey, clockLapse: () => clockLapse };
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
		fromAge: Number(query.from) >= 15 ? Number(query.from) : 25,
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
	root.name = 'Dev_HandsTime';
	scene.add(root);
	const sec = buildSection(root);
	const { story, flow, model } = sec;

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
	/** The world's guard: a hand whose pointer is on the UI does not aim at
	 *  the section. The dev scene has no UI in front of it; the selftest
	 *  sets the flag by hand. */
	const onUi = { left: false, right: false };
	const time = createHandsTime({
		hands,
		kit,
		section: sec.section,
		aimFree: (hand) => !onUi[hand],
		onEvent: (e) => {
			events.push(e);
			if (events.length > 200) events.shift();
		},
	});
	root.add(time.group);
	if (!selftest) time.enter({ fromAge: opts.fromAge });

	subscribeSessionState((s, prev) => {
		if (s.calm === prev.calm) return;
		flow.setCalm(s.calm);
		story.setCalm(s.calm);
	});
	/** Free play: the beat starts again a while after its end. */
	let again = 0;
	frameHooks.push((delta) => {
		updateCore(delta);
		const calm = getSessionState().calm;
		// The world's order: the hands (the layer inside updateCore, then the
		// beat), then the section's flow and the story's own timeline.
		time.update(delta, calm);
		flow.update(Math.min(delta, 0.05));
		story.update(delta);
		if (!selftest && time.done && !calm) {
			again += delta;
			if (again > 12) {
				again = 0;
				time.enter({ fromAge: opts.fromAge });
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
		const rows = { plate: angular(time.parts.plate), wheel: angular(time.parts.wheel.group) };
		let top = -90;
		for (const r of Object.values(rows)) top = Math.max(top, r.atE.topDeg, r.slouched.topDeg);
		return { uiFloorDeg: UI_FLOOR_DEG, topDeg: top, clear: top < UI_FLOOR_DEG, rows };
	}
	/** Everything of the section a wipe could change (event time). */
	const sectionParams = () => JSON.stringify({ art: model.params, sim: flow.params, story: story.status() });
	const sectionNow = () => ({ age: round(story.status().age), artAge: round(model.params.age), simAge: round(flow.params.age), flowHidden: !!flow.state.flowHidden, clock: sec.clockKey(), lapse: sec.clockLapse(), calls: { ...sec.calls, atStop: sec.calls.atStop.slice(), empty: sec.calls.empty.slice(), clock: sec.calls.clock.slice(-12) } });

	// ── Selftest (emulated XR) ───────────────────────────────────────────
	const results = [];
	let status = selftest ? 'waiting' : 'off';
	const check = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
	const D = createDriver({ player, controllers, hands, shot: opts.shot });
	const { pulses, V, device, raySpace, posOf, quatOf, stubActuators, setDevice, palmTo, aimNow, setButton, rest, lookDown, take } = D;
	const P = time.parts;
	const IDS = TIME_BEAT.ids;
	const ART = sec.section.art;
	const st = () => time.status();
	const count = (what, from = 0) => events.slice(from).filter((e) => e.what === what).length;
	const last = (what) => events.filter((e) => e.what === what).pop() || null;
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
	/** The sim's value for an age, as the plate must show it. */
	const simValue = (age) => {
		const m = measureChannel(age, {}, ART);
		return { mm: round(m.channelMm), text: formatMm(m.channelMm) };
	};

	/** Where a hand that aims at the far section holds its controller: low,
	 *  in front of the chest, inside the reach box. */
	const aimFrom = (hand) => V(hand === 'left' ? -0.1 : 0.1, EYE_Y - 0.33, -0.2);
	const stationMid = (station) => {
		const top = V(0, 0, 0);
		const bottom = V(0, 0, 0);
		sec.section.edges(station, top, bottom);
		return top.add(bottom).multiplyScalar(0.5);
	};
	const liningAt = (u) => sec.section.lining(u, V(0, 0, 0));
	/** How far the two marks stand from the section's lumen edges NOW (in
	 *  the cut face's plane), their lift off the face and their distance. */
	function markFit(station) {
		const top = V(0, 0, 0);
		const bottom = V(0, 0, 0);
		sec.section.edges(station, top, bottom);
		P.far.updateWorldMatrix(true, true);
		const a = posOf(P.marks.markA);
		const b = posOf(P.marks.markB);
		const n = V(0, 0, 1).applyQuaternion(quatOf(P.far));
		const flat = (p, e) => {
			const d = p.clone().sub(e);
			return d.addScaledVector(n, -d.dot(n)).length();
		};
		const spanM = a.distanceTo(b);
		return { a: round(flat(a, top), 10000), b: round(flat(b, bottom), 10000), liftM: round(a.clone().sub(top).dot(n)), spanM: round(spanM, 10000), drawnM: round(top.distanceTo(bottom), 10000), mmByM: round((spanM * 1000) / SECTION_MAGNIFICATION) };
	}
	/** Aims at a station with an open hand, then presses and lets go. */
	async function measure(hand, station, button = 'trigger') {
		aimNow(hand, aimFrom(hand), stationMid(station));
		await frames(5);
		noteReach(`aim at ${station} and squeeze`, hand);
		await setButton(hand, button, 1, 4);
		await setButton(hand, button, 0, 3);
	}
	/** The palm beside the knob, on its outer side. */
	const besideKnob = () => {
		const k = P.tray.worldToLocal(posOf(P.wheel.grip));
		const r = Math.hypot(k.x, k.z) || 1;
		return P.tray.localToWorld(V(k.x * (1 + 0.02 / r), k.y + 0.015, k.z * (1 + 0.02 / r)));
	};
	async function takeKnob(hand, button = 'trigger') {
		await palmTo(hand, besideKnob());
		noteReach('take the knob', hand);
		await setButton(hand, button, 1);
		await setButton(hand, button, 0);
	}
	/** The palm goes round the wheel's axis: `turns` whole turns (negative =
	 *  backward), `perTurn` frames each; `each` is called every frame. */
	async function crank(hand, turns, perTurn = 36, each = null) {
		const palm = hands.palm(hand, new THREE.Vector3());
		const off = posOf(raySpace(hand)).sub(palm);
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
	/** The aim goes along the lining over the plaque, u0 -> u1. */
	async function drag(hand, u0, u1, n, each = null) {
		for (let i = 0; i <= n; i++) {
			aimNow(hand, aimFrom(hand), liningAt(u0 + ((u1 - u0) * i) / n));
			await frames(1);
			if (each) await each(i, n);
		}
	}

	/** A: the whole beat with the right hand, every rule checked. */
	async function runA() {
		const hand = 'right';
		await rest('left');
		await rest(hand);
		lookDown(42);
		const E0 = events.length;
		const p0 = pulses[hand].length;
		const entered = time.enter({ fromAge: 25 });
		await frames(4);
		const s0 = st();
		/** What `target()` named at each step (the wordless hint's source). */
		const aims = [];
		const noteAim = () => {
			const t = time.target();
			aims.push(t ? `${t.what}:${t.object.name}${t.hand ? `:${t.hand}` : ''}` : 'none');
		};
		noteAim();
		const anchorOff = posOf(P.stationAnchor).distanceTo(stationMid('B'));
		check('a enter: the section at 25 (a seek of the story), the wheel reads 25, the channel drawn empty, the strip key "still", no marks, the step waits for the "before"', entered && s0.step === 'before' && sectionNow().age === 25 && sectionNow().artAge === 25 && s0.wheel.shownYear === 25 && sectionNow().flowHidden && sec.clockKey() === 'still' && s0.marks.mode === 'hidden' && P.wheel.group.visible && time.group.visible, { step: s0.step, section: sectionNow(), far: s0.far });

		// The wheel is locked until the "before" is measured.
		await palmTo(hand, besideKnob());
		await setButton(hand, 'trigger', 1);
		await crank(hand, 0.5, 20);
		await setButton(hand, 'trigger', 0);
		check('a lock: before the first reading the wheel does not light, cannot be taken and does not turn', hands.status().hands[hand].lit === null && st().wheel.hand === null && st().age === 25 && count('wheel-taken', E0) === 0, { lit: hands.status().hands[hand].lit, age: st().age });

		// THE MEASURE at 25.
		lookDown(-8);
		// A hand whose pointer is on the UI does not aim at the section.
		onUi[hand] = true;
		aimNow(hand, aimFrom(hand), stationMid('B'));
		await frames(5);
		await setButton(hand, 'trigger', 1, 4);
		const ui = { marks: st().marks.mode, aim: st().aim.hand, readings: st().counts.readings, step: time.step };
		await setButton(hand, 'trigger', 0, 3);
		onUi[hand] = false;
		check('a measure: a hand whose pointer is on the UI (`aimFree` false) does not aim at the section: no marks, no ring, and its press reads nothing (one press never does two things)', ui.marks === 'hidden' && ui.aim === null && ui.readings === 0 && ui.step === 'before', ui);
		aimNow(hand, aimFrom(hand), stationMid('A'));
		await frames(5);
		const openA = { ...st().marks, fit: markFit('A') };
		aimNow(hand, aimFrom(hand), stationMid('B'));
		await frames(5);
		const gap = TIME_BEAT.marks.gapK * st().far.widthM;
		const openB = { ...st().marks, fit: markFit('B') };
		noteAim();
		check('a measure: a free hand aims at the far section: the two marks appear at the NEAREST station (A beside the plaque, then B at the throat), open, each a quarter of the channel outside its edge; no reading yet', openA.mode === 'open' && openA.station === 'A' && openB.mode === 'open' && openB.station === 'B' && near(openB.fit.a, gap, 0.002) && near(openB.fit.b, gap, 0.002) && st().aim.hand === hand && st().aim.ring && count('measured', E0) === 0, { openA, openB, gapM: round(gap) });
		await setButton(hand, 'trigger', 0.3, 4);
		const half = { closed: st().marks.closed, fit: markFit('B'), mode: st().marks.mode };
		await take('a1-marks-open');
		check('a measure: the marks close with the finger (trigger 0.3 of the closing 0.55: about half way) and nothing is read below the press', half.mode === 'open' && near(half.closed, 0.3 / 0.55, 0.05) && half.fit.a < gap * 0.6 && half.fit.a > gap * 0.3 && count('measured', E0) === 0, half);
		noteReach('aim at B and squeeze', hand);
		await setButton(hand, 'trigger', 1, 4);
		const want25 = simValue(25);
		const m25 = last('measured');
		const fit25 = markFit('B');
		check(`a measure at 25 (the "before"): the press takes the reading: the marks sit ON the section's lumen edges (within 1 mm on the display), the plate shows the sim's value «${want25.text}», the event carries it, and the marks' own distance / M 145 is the same width within 2 %`, st().marks.mode === 'closed' && fit25.a < 0.001 && fit25.b < 0.001 && st().marks.text === want25.text && want25.text === '3,0' && m25 && m25.action && m25.age === 25 && m25.station === 'B' && m25.mm === want25.mm && m25.text === want25.text && time.result.widths[25] === want25.mm && near(fit25.mmByM, want25.mm, 0.02 * want25.mm) && st().step === 'turn', { event: m25, fit: fit25, sim: want25, plateVisible: P.marks.plate.visible, linkVisible: P.marks.link.visible });
		await take('a2-read-25');
		await setButton(hand, 'trigger', 0, 3);

		// THE WHEEL: take, one turn forward.
		lookDown(42);
		noteAim();
		await palmTo(hand, besideKnob());
		const lit = hands.status().hands[hand].lit;
		noteReach('take the knob', hand);
		await setButton(hand, 'trigger', 1);
		await setButton(hand, 'trigger', 0);
		check('a wheel: after the "before" the knob lights beside the palm; one press takes it, and it stays with the hand when the finger opens (sticky)', lit === IDS.knob && st().wheel.hand === hand && hands.holderOf(IDS.knob) === hand && count('wheel-taken', E0) === 1 && last('wheel-taken').action, { lit, wheel: st().wheel });
		noteAim();
		const samples = [];
		const sample = () => samples.push([time.result.seconds, time.out.age]);
		const clock0 = sec.calls.clock.length;
		const t0 = performance.now();
		await crank(hand, 1, 36, sample);
		const turnedS = (performance.now() - t0) / 1000;
		await take('a3-wheel-turning');
		await until(() => {
			sample();
			return !time.out.running && time.out.age >= time.out.wantedAge - 1e-6;
		}, 6);
		const followedS = (performance.now() - t0) / 1000;
		let maxRate = 0;
		for (let i = 1; i < samples.length; i++) {
			const ds = samples[i][0] - samples[i - 1][0];
			if (ds > 1e-4) maxRate = Math.max(maxRate, (samples[i][1] - samples[i - 1][1]) / ds);
		}
		const sTurn = st();
		check('a wheel: ONE whole turn of the hand round the hub is TEN years: 25 -> 35, the wheel one turn on, the plate reads 35', near(sTurn.age, 35, 0.02) && near(sTurn.wheel.angle, TAU, 0.02) && sTurn.wheel.shownYear === 35 && near(sTurn.wheel.turns, 1, 0.005) && sectionNow().age === sTurn.age && sectionNow().artAge === sTurn.age, { age: sTurn.age, wheel: sTurn.wheel, section: sectionNow().age });
		check(`a wheel: the age follows at no more than ${CHANNEL_MEASURE.dial.followYearsPerSecond} years a second: the hand's turn took ${round(turnedS, 100)} s, the ten years ${round(followedS, 100)} s (2 s at least), the fastest step ${round(maxRate, 100)} years a second of model time`, maxRate <= CHANNEL_MEASURE.dial.followYearsPerSecond + 0.01 && maxRate > 4 && followedS >= 1.95 && turnedS < followedS, { maxRate: round(maxRate), turnedS: round(turnedS), followedS: round(followedS) });
		const ticks = pulsesOf(hand, TIME_BEAT.wheel.tick, p0);
		const ages = events.slice(E0).filter((e) => e.what === 'age').map((e) => e.age);
		const clockRun = sec.calls.clock.slice(clock0);
		check('a wheel: one haptic tick per year in the turning hand (10 for the ten years), "age" at each whole 5 years (30, 35), the strip key "ageLapse" while the age runs and "still" when it stands', ticks.length === 10 && ages.join() === '30,35' && clockRun.join() === 'ageLapse,still' && sec.clockKey() === 'still', { ticks: ticks.length, ages, clock: clockRun });

		// Backward: nothing.
		const back0 = { age: st().age, angle: st().wheel.angle, turns: st().wheel.turns, ticks: pulsesOf(hand, TIME_BEAT.wheel.tick, p0).length, calls: sec.calls.setAge };
		await crank(hand, -0.75, 36);
		await frames(20);
		const back1 = st();
		check('a wheel: a backward turn (three quarters) does nothing: the age, the wheel, the counted turns and the section stand, no tick, no call to the section', back1.age === back0.age && back1.wheel.angle === back0.angle && back1.wheel.turns === back0.turns && pulsesOf(hand, TIME_BEAT.wheel.tick, p0).length === back0.ticks && sec.calls.setAge === back0.calls && near(back1.wheel.handTurns, 0.25, 0.01) && time.out.facts.backTurns === 1, { before: back0, after: { age: back1.age, angle: back1.wheel.angle, handTurns: back1.wheel.handTurns } });

		// Two fast turns: the stop at 45 holds.
		const stops0 = pulsesOf(hand, TIME_BEAT.wheel.stop, p0).length;
		await crank(hand, 2, 20);
		const held45 = await until(() => time.step === 'stop', 6);
		await frames(6);
		const s45 = st();
		const stop45 = last('stop');
		noteAim();
		check('a stop at 45: two more fast turns (20 years asked) are followed only to 45: the age holds there, "stop" { age: 45 }, one neutral stop tick, the knob has left the hand, the section is told (atStop 45), the strip stands with the played stretch', held45 && s45.age === 45 && s45.waiting && stop45 && stop45.age === 45 && stop45.hand === hand && !stop45.action && pulsesOf(hand, TIME_BEAT.wheel.stop, p0).length === stops0 + 1 && s45.wheel.hand === null && hands.holderOf(IDS.knob) === null && sec.calls.atStop.join() === '45' && sec.clockKey() === 'still' && sec.clockLapse() && sec.clockLapse().years === 20 && near(s45.wheel.turns, 2, 0.06), { age: s45.age, wheel: s45.wheel, lapse: sec.clockLapse(), atStop: sec.calls.atStop });
		await palmTo(hand, besideKnob());
		const litAtStop = hands.status().hands[hand].lit;
		await setButton(hand, 'trigger', 1);
		await crank(hand, 1, 20);
		await setButton(hand, 'trigger', 0);
		await frames(30);
		check('a stop at 45: the wheel is locked until the measure: it does not light, cannot be taken, a turn of the hand moves nothing and is not saved up', litAtStop === null && st().wheel.hand === null && st().age === 45 && st().wantedAge === 45 && time.step === 'stop', { lit: litAtStop, age: st().age });

		// A reading at A is free and does not release the stop; B does.
		lookDown(-8);
		await measure(hand, 'A');
		const mA = last('measured');
		const fitA = markFit('A');
		check('a stop at 45: a reading at station A is free («3,0», the marks on A\'s edges) and does not release the stop', mA && mA.station === 'A' && mA.age === 45 && mA.text === '3,0' && fitA.a < 0.001 && fitA.b < 0.001 && time.step === 'stop' && time.result.widths[45] === null && st().waiting, { event: mA, fit: fitA });
		await measure(hand, 'B');
		const want45 = simValue(45);
		const m45 = last('measured');
		const fit45 = markFit('B');
		check(`a measure at 45: at the throat the plate shows the sim's «${want45.text}» (as before), the marks on the lumen edges of the section as it is drawn at 45, their distance / 145 within 2 %; the stop is released`, m45 && m45.station === 'B' && m45.age === 45 && m45.text === want45.text && want45.text === '3,0' && m45.mm === want45.mm && st().marks.text === want45.text && fit45.a < 0.001 && fit45.b < 0.001 && near(fit45.mmByM, want45.mm, 0.02 * want45.mm) && time.result.widths[45] === want45.mm && time.step === 'turn' && !st().waiting, { event: m45, fit: fit45, sim: want45 });
		await take('a4-read-45');

		// CALM: freezes, the knob is let go, a turn in a pause is not saved up.
		lookDown(42);
		await takeKnob(hand);
		const tookAgain = st().wheel.hand === hand;
		await crank(hand, 0.5, 20);
		await setButton(hand, thumb(hand), 1);
		await setButton(hand, thumb(hand), 0);
		const calm = await until(() => getSessionState().calm, 2);
		await frames(4);
		const c0 = { age: time.out.age, readings: st().counts.readings, holder: hands.holderOf(IDS.knob), wheelHand: st().wheel.hand, marks: st().marks.mode, seconds: time.result.seconds };
		await crank(hand, 1, 20);
		aimNow(hand, aimFrom(hand), stationMid('B'));
		await frames(4);
		await setButton(hand, 'trigger', 1, 4);
		await setButton(hand, 'trigger', 0, 3);
		await frames(20);
		const c1 = { age: time.out.age, readings: st().counts.readings, ring: st().aim.ring, seconds: time.result.seconds };
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		await until(() => !time.out.running && time.out.age >= time.out.wantedAge - 1e-6, 4);
		await frames(6);
		const c2 = st();
		check('a calm: the thumb button freezes the beat: the knob is let go, the age stands while the hand turns a whole turn and squeezes at the section (no reading, no aim ring, the beat\'s seconds stand); after "continue" only the half turn made BEFORE the pause is followed (to 50): a turn in a pause is not saved up, and the wheel is in no hand', tookAgain && calm && c0.holder === null && c0.wheelHand === null && c1.age === c0.age && c1.readings === c0.readings && !c1.ring && c1.seconds === c0.seconds && near(c2.age, 50, 0.1) && c2.wheel.hand === null && c2.step === 'turn', { atPause: c0, inPause: c1, after: { age: c2.age, wheel: c2.wheel } });

		// To 65.
		await takeKnob(hand);
		await crank(hand, 2, 24);
		const held65 = await until(() => time.step === 'stop', 8);
		await frames(6);
		const stop65 = last('stop');
		const ages65 = events.slice(E0).filter((e) => e.what === 'age').map((e) => e.age);
		check('a stop at 65: the wheel holds at 65 ("stop" { age: 65 }, atStop 65), the knob has left the hand; "age" was sent at 30, 35, 40, 45, 50, 55, 60 and 65, once each', held65 && st().age === 65 && stop65 && stop65.age === 65 && st().wheel.hand === null && sec.calls.atStop.join() === '45,65' && ages65.join() === '30,35,40,45,50,55,60,65' && sectionNow().age === 65 && sectionNow().artAge === 65, { age: st().age, ages: ages65, atStop: sec.calls.atStop, section: sectionNow().age });
		lookDown(-8);
		aimNow(hand, aimFrom(hand), stationMid('B'));
		await frames(5);
		noteReach('aim at B and squeeze', hand);
		await setButton(hand, 'trigger', 1, 4);
		const want65 = simValue(65);
		const m65 = last('measured');
		const fit65 = markFit('B');
		check(`a measure at 65: the plate shows the sim's «${want65.text}» (0.75 mm, rounded half up), the marks on the edges of the narrowed channel, their distance / 145 within 5 %; the wheel is done and the wipe begins`, m65 && m65.station === 'B' && m65.age === 65 && m65.text === want65.text && want65.text === '0,8' && near(m65.mm, 0.75, 0.0375) && m65.mm === want65.mm && fit65.a < 0.001 && fit65.b < 0.001 && near(fit65.mmByM, want65.mm, 0.05 * want65.mm) && time.result.widths[65] === want65.mm && time.step === 'wipe' && time.out.done, { event: m65, fit: fit65, sim: want65 });
		await take('a5-read-65');

		// THE WIPE: nothing ever changes.
		noteAim();
		const before = sectionParams();
		const callsBefore = sec.calls.setAge;
		const touch0 = pulsesOf(hand, TIME_BEAT.wipe.touch, p0).length;
		// (1) the finger that took the reading is still down: it wipes nothing
		await drag(hand, 0.2, 0.5, 14);
		const w1 = st().wipe;
		await setButton(hand, 'trigger', 0, 3);
		// (2) an open finger rides along the lining: a ring, no stroke
		await drag(hand, 0.5, 0.2, 14);
		const w2 = { ...st().wipe, aim: st().aim };
		// (3) the finger lands and holds still: the disc, one tick, no stroke
		await setButton(hand, 'trigger', 1, 3);
		await frames(30);
		const w3 = { ...st().wipe, aim: st().aim, touches: pulsesOf(hand, TIME_BEAT.wipe.touch, p0).length - touch0, starts: count('wipe-start', E0) };
		check('a wipe: a finger that is still down from the reading wipes nothing; an open finger rides along the lining as a ring; a fresh press lands the finger (the disc, one soft tick, "wipe-start") and a finger that holds still adds no stroke', w1.stroke === 0 && !w1.started && w2.stroke === 0 && w2.aim.ring && !w2.aim.dot && w3.on && w3.aim.dot && !w3.aim.ring && w3.stroke === 0 && w3.touches === 1 && w3.starts === 1 && last('wipe-start').action, { heldFromReading: w1, open: { stroke: w2.stroke, aim: w2.aim }, landed: { stroke: w3.stroke, touches: w3.touches, aim: w3.aim } });
		// (4) the drag: the sim adds the stroke; done after its length
		let doneAt = -1;
		await drag(hand, 0.2, 0.9, 60, async (i) => {
			if (i === 30) {
				noteReach('wipe along the lining', hand);
				await take('a6-wipe');
			}
			if (doneAt < 0 && time.done) doneAt = i;
		});
		await setButton(hand, 'trigger', 0, 3);
		await frames(6);
		const w4 = st();
		const tail = events.slice(E0).map((e) => e.what);
		check(`a wipe: the drag along the lining over the plaque is added up by the sim (${w4.wipe.stroke} m on the display, the stroke that counts ${w4.wipe.need} m = half the plaque); then "wipe-done" and "time-done", once each, in that order; what came off: ${w4.wipe.removed}`, w4.done && doneAt > 0 && w4.wipe.stroke >= w4.wipe.need && w4.wipe.removed === 0 && w4.wipe.done && count('wipe-done', E0) === 1 && count('time-done', E0) === 1 && tail.indexOf('wipe-done') < tail.indexOf('time-done') && last('time-done').skipped === false && near(w4.wipe.need, 0.725, 0.01), { wipe: w4.wipe, doneAtStep: doneAt });
		const after = sectionParams();
		const fitAfter = markFit('B');
		check('a wipe: NOTHING in the section changed: its art parameters, its sim parameters and the story\'s numbers are identical before and after, no call was made to the section, the marks left at the throat still sit on its edges and still read the same, and the sim reads the same width', after === before && sec.calls.setAge === callsBefore && st().marks.mode === 'closed' && st().marks.text === want65.text && fitAfter.a < 0.001 && fitAfter.b < 0.001 && simValue(65).mm === want65.mm && near(fitAfter.spanM, fit65.spanM, 1e-6), { identical: after === before, setAgeCalls: [callsBefore, sec.calls.setAge], fit: fitAfter, bytes: before.length });
		const r = time.result;
		check('a result: widths { 25: 3, 45: 3, 65: 0.75 } in real mm, the forward turns that counted (4, with the slack of the turn back), live seconds, the stroke on the display', r.widths[25] === 3 && r.widths[45] === 3 && near(r.widths[65], 0.75, 0.0375) && near(r.turns, 4, 0.12) && r.seconds > 10 && r.wipeMetres >= w4.wipe.need, { widths: { ...r.widths }, turns: round(r.turns), seconds: round(r.seconds, 10), wipeMetres: round(r.wipeMetres) });
		const rows = [TIME_BEAT.wheel.tick, TIME_BEAT.wheel.stop, TIME_BEAT.marks.read, TIME_BEAT.wipe.touch];
		const own = pulses[hand].slice(p0).filter((p) => rows.some((row) => row[0] === p[0] && row[1] === p[1]));
		const longest = pulses[hand].slice(p0).reduce((m, p) => Math.max(m, p[1]), 0);
		check(`a haptics: neutral ticks only: ${pulsesOf(hand, TIME_BEAT.wheel.tick, p0).length} year ticks (40 years, less the few that ran with no hand on the wheel after the pause), 2 stops, ${pulsesOf(hand, TIME_BEAT.marks.read, p0).length} readings, the finger landing; no pulse longer than 100 ms`, pulsesOf(hand, TIME_BEAT.wheel.tick, p0).length >= 35 && pulsesOf(hand, TIME_BEAT.wheel.tick, p0).length <= 40 && pulsesOf(hand, TIME_BEAT.wheel.stop, p0).length === 2 && pulsesOf(hand, TIME_BEAT.marks.read, p0).length === 4 && own.length > 0 && longest <= 100, { own: own.length, all: pulses[hand].length - p0, longestMs: longest });
		noteAim();
		const wantAims = ['measure:Time_Station', `squeeze:Time_Station:${hand}`, 'take:Time_Knob_Hold', `turn:Time_Knob_Hold:${hand}`, 'measure:Time_Station', 'wipe:Time_Lining', 'none'];
		check('a target(): the act each step waits for is named for a wordless hint (measure at the throat, squeeze, take the knob, turn it, measure, wipe the lining, then nothing); the station\'s anchor stands at the throat', aims.join() === wantAims.join() && anchorOff < 0.03, { aims, anchorOffM: round(anchorOff) });
		lookDown(42);
		await rest(hand);
	}

	/**
	 * FIRST-TIMER (T-013, D-063 (3); the pattern of the heart's block in
	 * src/dev/scene-hands.js): the beat with the RIGHT hand alone (the left
	 * controller away) the way a first-timer's hand does it: the "before"
	 * read with the finger RESTING on the trigger at 0.25 first; the knob
	 * taken by the WHOLE hand (grip and trigger in the same frame) and
	 * squeezed again while turning; the fist kept closed when the stop takes
	 * the knob out of the hand, the TRIGGER reading at 45; the reading at 65
	 * by the whole hand, the grip still closed, the TRIGGER wiping. Then the
	 * way on's ring. Written against the fixed module: on the module of
	 * 1a1c22f checks 2, 3, 4 and 5 fail (the numbers are in the hand-back).
	 */
	async function firstTimer() {
		const hand = 'right';
		device('left').connected = false;
		await until(() => !hands.status().hands.left.tracked, 3);
		await rest(hand);
		lookDown(42);
		const E0 = events.length;
		time.enter({ fromAge: 25 });
		await frames(4);
		const layer = () => hands.status().counts;
		const way = () => st().way || {};
		const has = typeof time.hint === 'function';
		const ringAt = () => {
			const r = time.group.getObjectByName('Time_WayRing');
			return r && r.visible ? posOf(r) : null;
		};
		// 5a THE WAY ON before the "before": the ring at the station.
		lookDown(-8);
		if (has) time.hint('measure', 1);
		const t5 = performance.now();
		await until(() => (way().counts || {}).ticks >= 3 || performance.now() - t5 > 5000, 6);
		const atStation = ringAt();
		const way5a = { shown: !!atStation, gapMm: atStation ? round(atStation.distanceTo(posOf(P.stationAnchor)) * 1000, 10) : null, ticks: (way().counts || {}).ticks };

		// 1 The "before" with the finger RESTING on the trigger at 0.25.
		aimNow(hand, aimFrom(hand), stationMid('B'));
		await setButton(hand, 'trigger', 0.25, 6);
		await setButton(hand, 'trigger', 1, 4);
		const f1 = { read: time.result.widths[25] !== null, step: time.step, fist: (st().fists || {})[hand] };
		await setButton(hand, 'trigger', 0, 4);
		check('first-timer 1: the finger RESTING on the trigger at 0.25 while the hand aims at the throat, then a full press: the "before" is read', f1.read && f1.step === 'turn', f1);
		const offAfterRead = !ringAt();

		// 2 The knob by the WHOLE hand, squeezed again while it turns.
		lookDown(42);
		if (has) time.hint('turn', 1);
		await frames(6);
		const atKnob = ringAt();
		const way5b = { shown: !!atKnob, gapMm: atKnob ? round(atKnob.distanceTo(posOf(P.knobHold)) * 1000, 10) : null };
		await palmTo(hand, besideKnob());
		const c0 = { ...layer() };
		device(hand).updateButtonValue('trigger', 1);
		device(hand).updateButtonValue('squeeze', 1);
		await frames(4);
		const took = st().wheel.hand === hand;
		const ringWhileTurning = !!ringAt();
		await setButton(hand, 'trigger', 0, 2);
		await setButton(hand, 'squeeze', 0, 4);
		const a0 = time.out.age;
		await crank(hand, 0.4, 24);
		device(hand).updateButtonValue('trigger', 1);
		device(hand).updateButtonValue('squeeze', 1);
		await frames(3);
		await crank(hand, 0.4, 24);
		await setButton(hand, 'trigger', 0, 2);
		await setButton(hand, 'squeeze', 0, 2);
		await crank(hand, 0.3, 24);
		await until(() => !time.out.running, 4);
		const c1 = layer();
		const f2 = { took, wheel: st().wheel.hand, layer: hands.holderOf(IDS.knob), releases: c1.releases - c0.releases, grabs: c1.grabs - c0.grabs, takes: count('wheel-taken', E0), years: round(time.out.age - a0, 100) };
		check('first-timer 2: the knob taken by the WHOLE hand (grip and trigger in the same frame) and squeezed again in the middle of the turn: the wheel stays with the hand and turns on; the layer never lets it go (no second take, tick or sound)', f2.took && f2.wheel === hand && f2.layer === hand && f2.releases === 0 && f2.grabs === 1 && f2.takes === 1 && f2.years > 9, f2);

		// 3 The fist kept closed through the stop at 45; the TRIGGER reads there.
		device(hand).updateButtonValue('squeeze', 1);
		await frames(3);
		await crank(hand, 1.4, 24);
		const at45 = await until(() => time.step === 'stop', 6);
		await frames(4);
		lookDown(-8);
		aimNow(hand, aimFrom(hand), stationMid('B'));
		await frames(6);
		await setButton(hand, 'trigger', 1, 4);
		const f3 = { at45, read: time.result.widths[45] !== null, step: time.step, grip: hands.squeeze(hand).grip, fist: (st().fists || {})[hand] };
		await setButton(hand, 'trigger', 0, 3);
		await setButton(hand, 'squeeze', 0, 3);
		// (A module that failed 3 is read here with an open hand, so that 4 tests its own case.)
		if (time.step === 'stop') await measure(hand, 'B');
		check('first-timer 3: the fist kept closed (the grip) when the stop at 45 takes the knob out of the hand; the hand aims at the throat and the TRIGGER reads there (a grip held closed never blocks it)', f3.at45 && f3.read && f3.step === 'turn' && f3.grip === 1, f3);

		// 4 The reading at 65 by the whole hand; the grip stays closed; the TRIGGER wipes.
		lookDown(42);
		await takeKnob(hand);
		await crank(hand, 2.2, 24);
		const at65 = await until(() => time.step === 'stop', 8);
		lookDown(-8);
		aimNow(hand, aimFrom(hand), stationMid('B'));
		await frames(6);
		device(hand).updateButtonValue('trigger', 1);
		device(hand).updateButtonValue('squeeze', 1);
		await frames(4);
		const wiping = time.step === 'wipe';
		await setButton(hand, 'trigger', 0, 4);
		await drag(hand, 0.2, 0.1, 4);
		await setButton(hand, 'trigger', 1, 3);
		await drag(hand, 0.1, 0.95, 60);
		const f4 = { at65, wiping, started: count('wipe-start', E0), stroke: st().wipe.stroke, done: time.done, grip: hands.squeeze(hand).grip };
		await setButton(hand, 'trigger', 0, 3);
		await setButton(hand, 'squeeze', 0, 3);
		check('first-timer 4: the reading at 65 by the whole hand, the grip then kept closed: the TRIGGER, opened and pressed again on the lining, wipes (wipe-start, the stroke counted, the beat done)', f4.at65 && f4.wiping && f4.started === 1 && f4.stroke > 0 && f4.done && f4.grip === 1, f4);

		// 5 The way on: the ring at the station before the reading, none after it,
		// at the knob while no hand turns it, none in a pause, none at level 0.
		time.leave();
		time.enter({ fromAge: 25 });
		await frames(4);
		if (has) time.hint('measure', 1);
		await frames(10);
		const shownAgain = !!ringAt();
		await setButton(hand, thumb(hand), 1);
		await setButton(hand, thumb(hand), 0);
		await until(() => getSessionState().calm, 2);
		await frames(6);
		const offInCalm = !ringAt();
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		await frames(6);
		const backAfter = !!ringAt();
		if (has) time.hint(null, 0);
		await frames(3);
		const offAtZero = !ringAt();
		check('first-timer 5 (the way on): the lesson\'s hint draws a slow ring at the throat before the "before" (three soft ticks), none once it is read; at the knob while no hand turns it, none while one does; nothing in a pause, back after it; level 0 takes it away', has && way5a.shown && way5a.gapMm < 2 && way5a.ticks === 3 && offAfterRead && way5b.shown && way5b.gapMm < 2 && !ringWhileTurning && shownAgain && offInCalm && backAfter && offAtZero, { station: way5a, offAfterRead, knob: way5b, ringWhileTurning, shownAgain, offInCalm, backAfter, offAtZero });
		time.leave();
		lookDown(42);
		await rest(hand);
		device('left').connected = true;
		await until(() => hands.status().hands.left.tracked, 4);
		await rest('left');
	}

	/** B: the whole beat with the LEFT hand alone (the right controller is
	 *  away), the grip instead of the trigger. */
	async function runB() {
		const hand = 'left';
		device('right').connected = false;
		device(hand).connected = true;
		await until(() => hands.status().hands[hand].tracked && !hands.status().hands.right.tracked, 4);
		await rest(hand);
		lookDown(42);
		const E0 = events.length;
		time.enter({ fromAge: 25 });
		await frames(4);
		await measure(hand, 'A', 'squeeze');
		const before = last('measured');
		await takeKnob(hand, 'squeeze');
		await crank(hand, 2.2, 40);
		const at45 = await until(() => time.step === 'stop', 8);
		await measure(hand, 'B', 'squeeze');
		await takeKnob(hand, 'squeeze');
		await crank(hand, 2.2, 40);
		const at65 = await until(() => time.step === 'stop', 8);
		await measure(hand, 'B', 'squeeze');
		const wiping = time.step === 'wipe';
		await setButton(hand, 'squeeze', 1, 3);
		await drag(hand, 0.85, 0.1, 70);
		await setButton(hand, 'squeeze', 0, 3);
		await frames(6);
		const r = time.result;
		const order = events.slice(E0).map((e) => e.what).filter((w) => w !== 'age');
		check('b one hand: the LEFT hand alone, with the GRIP for every press, completes the beat: the "before" at station A (3,0), the wheel to 45, the throat (3,0), the wheel to 65, the throat (0,8), the wipe; the right controller was away', before && before.station === 'A' && before.text === '3,0' && at45 && at65 && wiping && time.done && r.widths[25] === 3 && r.widths[45] === 3 && near(r.widths[65], 0.75, 0.0375) && !hands.status().hands.right.tracked && order.join() === 'measured,wheel-taken,stop,measured,wheel-taken,stop,measured,wipe-start,wipe-done,time-done', { order, widths: { ...r.widths }, turns: round(r.turns), wipeMetres: round(r.wipeMetres) });
		await rest(hand);
	}

	async function run() {
		status = 'running';
		await until(() => controllers.left && controllers.right && getPlacement().placed && getPlacement().phase === 'idle', 10);
		await frames(10);
		stubActuators();
		lookDown(42);

		// The tray against the reach box and the L3 UI band.
		time.enter({ fromAge: 25 });
		await frames(3);
		const rows = time.reachRows();
		check('reach: the knob stands inside the UI-70 box for the eye at E and at E - 0.10 all the way round the hub (near, left, far, right)', rows.length === 4 && rows.every((r) => r.ok), rows);
		const clear = clearance();
		check(`layout: the tray and the wheel stay under the L3 UI band from E and from E - 0.10 (top ${clear.topDeg} deg, the band's floor ${UI_FLOOR_DEG})`, clear.clear, clear.rows);
		time.leave();
		if (query.part === 'first') {
			await firstTimer();
			return;
		}

		if (opts.run !== 'b') await runA();
		if (opts.run !== 'a') await runB();

		// Skip; another entering age; leave.
		device('left').connected = true;
		device('right').connected = true;
		await until(() => hands.status().hands.left.tracked && hands.status().hands.right.tracked, 4);
		await rest('left');
		await rest('right');
		time.enter({ fromAge: 25 });
		await frames(3);
		await measure('right', 'B');
		await takeKnob('right');
		await crank('right', 0.5, 30);
		const n0 = count('time-done');
		const skippedOk = time.skip();
		await frames(6);
		const sSkip = st();
		const fitSkip = markFit('B');
		const sim = { 25: simValue(25).mm, 45: simValue(45).mm, 65: simValue(65) };
		check('skip: the section is at 65 at once (the story, the art and the sim), the three readings are the sim\'s (3 / 3 / 0.75), the marks stand on the throat\'s edges with «0,8», the knob is out of the hand, done, "time-done" { skipped: true } once', skippedOk && time.done && sSkip.step === 'done' && sSkip.skipped && sectionNow().age === 65 && sectionNow().artAge === 65 && sectionNow().simAge === 65 && time.result.widths[25] === sim[25] && time.result.widths[45] === sim[45] && time.result.widths[65] === sim[65].mm && sSkip.marks.mode === 'closed' && sSkip.marks.text === sim[65].text && fitSkip.a < 0.001 && fitSkip.b < 0.001 && sSkip.wheel.hand === null && hands.holderOf(IDS.knob) === null && sSkip.wheel.shownYear === 65 && count('time-done') === n0 + 1 && last('time-done').skipped === true && sec.calls.atStop.slice(-1)[0] === 65, { section: sectionNow(), widths: { ...time.result.widths }, marks: sSkip.marks, fit: fitSkip });
		await rest('right');
		time.leave();
		await frames(3);
		const hs = hands.status();
		check('leave: nothing of the beat is left to take; the tray and the marks are gone; the strip key is cleared and the channel is filled again', !time.active && !time.group.visible && !hs.grabbables.some((g) => /^Time_/.test(g.id)) && sec.clockKey() === null && sec.calls.empty.slice(-1)[0] === false && !sectionNow().flowHidden, { grabbables: hs.grabbables.map((g) => g.id), clock: sec.clockKey(), empty: sec.calls.empty });
		time.enter({ fromAge: 35 });
		await frames(3);
		const s35 = st();
		check('enter { fromAge: 35 }: the section and the wheel start at 35, the stops stay 45 and 65, the first reading is the "before"', s35.from === 35 && s35.age === 35 && sectionNow().age === 35 && s35.wheel.shownYear === 35 && s35.nextStop === 45 && s35.step === 'before', { from: s35.from, age: s35.age, nextStop: s35.nextStop });
		time.leave();
		check('reach: at every act of the runs (taking the knob, turning it, aiming and squeezing, wiping) the PALM was inside the UI-70 box for the eye at E and at E - 0.10', reachRows.length >= 6 && reachRows.every((r) => r.ok), reachRows.filter((r) => !r.ok).concat(reachRows.slice(0, 3)));
		// The first-timer's gestures and the way on (T-013).
		await firstTimer();
		const need = ['wheel-taken', 'age', 'stop', 'measured', 'wipe-start', 'wipe-done', 'time-done'];
		check('events: wheel-taken, age, stop, measured, wipe-start, wipe-done and time-done all reached the lesson\'s side', need.every((w) => count(w) > 0), need.filter((w) => !count(w)));

		// The end frame for the capture: the beat as the student finds it.
		time.enter({ fromAge: 25 });
		lookDown(20);
		await frames(6);
	}

	let finish = null;
	const done = new Promise((resolve) => (finish = resolve));
	function end(state) {
		status = state;
		const failed = results.filter((r) => !r.pass);
		hands.setSelftest({ status, pass: status === 'done' && results.length > 0 && failed.length === 0, failed, results }, 'time');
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

	/** The sim's own audit of the dial, the measure and the wipe (reported,
	 *  not a check of this scene: the sim's owner runs it as V-51..V-55). */
	let simAudit = null;
	const report = { name: 'hands-time', options: opts };
	Object.defineProperties(report, {
		sinceStartMs: { enumerable: true, get: () => Math.round(performance.now() - started) },
		selftest: { enumerable: true, get: () => ({ status, pass: status === 'done' && results.length > 0 && results.every((r) => r.pass), failed: results.filter((r) => !r.pass), checks: results.length, results }) },
		time: { enumerable: true, get: () => time.status() },
		reach: { enumerable: true, get: () => ({ places: time.active ? time.reachRows() : [], acts: reachRows }) },
		stats: { enumerable: true, get: () => time.stats() },
		clearance: { enumerable: true, get: () => clearance() },
		section: { enumerable: true, get: () => sectionNow() },
		simAudit: {
			enumerable: true,
			get: () => {
				if (!simAudit) {
					try {
						const a = auditChannelMeasure();
						simAudit = { pass: a.pass, failed: Object.values(a.rows || {}).filter((r) => !r.pass).map((r) => r.key) };
					} catch (e) {
						simAudit = { pass: false, error: String(e) };
					}
				}
				return simAudit;
			},
		},
		haptics: { enumerable: true, get: () => ({ requested: getHapticCounts(), received: { left: pulses.left.length, right: pulses.right.length } }) },
		events: { enumerable: true, get: () => events.slice(-40).map((e) => `${e.what}${e.action ? '*' : ''}${e.hand ? `:${e.hand}` : ''}${e.age ? `:${e.age}` : ''}`) },
		layer: { enumerable: true, get: () => layerEvents.slice(-30) },
	});
	return { ready, done, report: () => report };
}
