/**
 * @file `?dev=hands-platelets`: beat H7, "be the platelets", on its own
 * (owner: xr-interaction-engineer; T-012, D-060; UI_RULES J.23, RC-15; bio
 * review 2026-12-12 hands-phase2 part 3; dev-only, inert without the URL
 * parameter; contract in src/dev/scene-blank.js).
 *
 * The module src/scenes/hands-platelets.js with the hands layer, the art's
 * gloves and platelet chips, and the REAL lengthwise section of route V at
 * its L3 place (the art's model, the sim's flow and the section story) at
 * 65 years with the cap whole. The `section` adapter below is the one the
 * world needs: it plays the announced tear to the sim's `tearBefore`, then
 * takes the sim's tear and clot values (the story's own platelets and clot),
 * so the selftest proves the wiring that src/scenes/u02-world.js gets. The
 * heart copy is a STAND-IN on the copy's stand (a grey body and a supply
 * overlay patch, no text): the real copy (src/core/hands-heart.js) has no
 * "blocked" mode yet; the world adapter is named in the hand-back.
 *
 * Options:
 *   (none)           free play: the page for the headset. After the beat is
 *                    done it starts again by itself
 *   glove=standin    the layer's own stand-in hand instead of the art's
 *   only=selftest    the scripted proof in the emulated XR frame (IWER: two
 *                    controllers, stubbed haptic actuators), with captures in
 *                    shot mode: run A with the RIGHT hand (aimed by the ray,
 *                    once by the eye, one carried on), run B with the LEFT
 *                    hand alone, then Calm, skip and leave. About 80 s:
 *                      bash tools/shot.sh --timeout 280000 xr dev=hands-platelets only=selftest
 *   part=first       with only=selftest: the FIRST-TIMER block alone (T-013:
 *                    the gestures of the owner's first try, and the way
 *                    on's ring); the full selftest runs it after Calm:
 *                      bash tools/shot.sh --timeout 180000 xr dev=hands-platelets only=selftest part=first
 *
 * Report (`devScene`): the selftest's checks, the beat's status, the reach
 * rows (E and E - 0.10), the section's numbers, the stand-in copy, haptic
 * counts, the event log.
 */
import * as THREE from 'three';
import * as kit from '../bio/hands-kit.js';
import * as kit2 from '../bio/hands-kit2.js';
import * as kit3 from '../bio/hands-kit3.js';

import { CUTAWAY, CUTAWAY_LAYOUT, STATES as CUT_STATES, SECTION_PIECE, createCutawayCellMaterials, createCutawayModel, cutawaySection } from '../bio/cutaway.js';
import { LEVEL_ENVIRONMENT, applyEnvironment } from '../render/environment.js';
import { PLATELETS_SLICE, PLATELETS_THREADS, createHandsPlatelets } from '../scenes/hands-platelets.js';
import { PLATELET_CREW, auditPlateletCrew, auditPlateletThreads, tearForPlaced, threadWidthMm } from '../sim/platelet-crew.js';
import { applyRoomStockLights, setBioLightPreset, setRoomMood } from '../bio/lighting.js';
import { createSceneFog, setCalmMix, setWorldMix } from '../render/fog.js';
import { getSessionState, leaveCalm, subscribeSessionState } from '../core/session-state.js';
import { reachCheck, standDock, startHands } from '../core/hands.js';
import { startCore, updateCore } from '../core/core.js';
import { EYE_Y } from '../core/layout.js';
import { SECTION_SCALE } from '../sim/params-v31.js';
import { addWorldMixSink } from '../core/fade.js';
import { createCutawayFlow } from '../sim/cutaway.js';
import { createLeukoRuffleTexture } from '../bio/small-cells.js';
import { createSectionStory } from '../sim/section-v31.js';
import { getHapticCounts } from '../core/haptics.js';
import { getPlacement } from '../core/placement.js';

const round = (n, k = 1000) => Math.round(n * k) / k;
/** D-048: the slate clear and fog colour of route V at L0-L3. */
const SLATE = 0x1d2733;
/** The announced tear's play time on the far model (the lesson's ~3 s). */
const TEAR_PLAY_S = 2;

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
	async function palmTo(hand, target, quat = Q_LEVEL) {
		const now0 = hands.palm(hand, new THREE.Vector3());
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
	/** INSPECTION ONLY (a capture, never a comfort claim): the emulated head
	 *  moved to `at` (player frame) looking at world point `target`; null
	 *  puts it back. */
	const head0 = { p: null };
	function peek(at, target) {
		const d = window.xrdevice;
		if (!head0.p) head0.p = [d.position.x, d.position.y, d.position.z];
		if (!at) {
			d.position.set(head0.p[0], head0.p[1], head0.p[2]);
			look(0);
			return;
		}
		d.position.set(at.x, at.y, at.z);
		const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(player.localToWorld(at.clone()), target, V(0, 1, 0)));
		const ql = quatOf(player).invert().multiply(q);
		d.quaternion.set(ql.x, ql.y, ql.z, ql.w);
	}
	async function take(name) {
		if (!shot) return;
		await frames(2);
		console.log(`[SHOT_TAKE] ${name}`);
		await until(() => Array.isArray(window.__shotTaken) && window.__shotTaken.includes(name), 8);
	}
	return { pulses, V, device, posOf, quatOf, stubActuators, setDevice, palmTo, aimAt, setButton, press, rest, look, peek, take };
}

/**
 * Route V's lengthwise section at its L3 place and the `section` adapter
 * of the beat (the world's wiring, the sim's file head).
 */
function buildSection(root) {
	const model = createCutawayModel({ layout: 'v31', scale: SECTION_SCALE, ring: false });
	root.add(model.group);
	model.setState('today');
	const ruffle = createLeukoRuffleTexture();
	const flow = createCutawayFlow({ scale: SECTION_SCALE, ruffle, cellMaterials: createCutawayCellMaterials({ ruffle }), art: { section: cutawaySection, states: CUT_STATES }, ends: [SECTION_PIECE.xMin, SECTION_PIECE.xMax] });
	model.anchors.frame.add(flow.group);
	flow.group.position.y = -CUTAWAY_LAYOUT.faceCentreLocalY;
	flow.seek('today', { t: 20 });
	// The art's LIVE numbers (H7+: the clot's drawn cut face comes from its
	// JS twin at these; ART_BIBLE V.17.2).
	const live = Object.assign({}, CUT_STATES.today);
	const storyMaterials = createCutawayCellMaterials({ ruffle });
	const story = createSectionStory(flow, {
		materials: storyMaterials,
		onArt: (p) => {
			Object.assign(live, p);
			model.setParams(p);
		},
	});
	const calls = { prepare: 0, tear: 0, apply: 0, tearV: 0, clot: 0, live: 0, keys: { fast: 0, model: 0, still: 0 }, clock: [] };
	let clockKey = null;
	/** The announced tear: plays to `target` (the sim's tearBefore). */
	const tear = { on: false, t: 0, target: tearForPlaced(0), done: false };
	const sec = {};
	const local = new THREE.Vector3();
	const section = {
		crackX: CUTAWAY.crackX,
		ends: [SECTION_PIECE.xMin, SECTION_PIECE.xMax],
		/** H7+ (threads): the frame of the drawn section's numbers (the flow
		 *  frame: x along the vessel, y up, z = 0 the cut face, +Z to the
		 *  viewer), the section there as DRAWN now, a red-cell material of
		 *  the story's recipe WITHOUT the flow hook (the story's own carries
		 *  applyFlowMotion: its lane attributes would place nothing). */
		frame: flow.group,
		cutAt: (x, out) => cutawaySection(x, live, out),
		redCellMaterial: createCutawayCellMaterials({ ruffle }).rbc,
		/** On the lining at the cut plane (the floor of the channel there). */
		pointAt(x, out) {
			cutawaySection(x, CUT_STATES.today, sec);
			local.set(x, sec.lumenBottom + 0.003, 0);
			model.group.updateWorldMatrix(true, false);
			return out.copy(local).applyMatrix4(model.group.matrixWorld);
		},
		lumenAt(x, out) {
			cutawaySection(x, CUT_STATES.today, sec);
			local.set(x, sec.yl, 0);
			model.group.updateWorldMatrix(true, false);
			return out.copy(local).applyMatrix4(model.group.matrixWorld);
		},
		prepare() {
			calls.prepare++;
			tear.on = tear.done = false;
			tear.t = 0;
			story.setClot(0, { live: false });
			story.setTear(0);
			flow.seek('today', { t: 20 });
		},
		tear() {
			calls.tear++;
			tear.on = true;
			tear.t = 0;
		},
		cracked() {
			return tear.done;
		},
		apply(o) {
			calls.apply++;
			if (o.tearVChanged) {
				calls.tearV++;
				tear.on = false;
				tear.done = true;
				story.setTear(o.tearV);
			}
			if (o.clotFillChanged) {
				calls.clot++;
				tear.on = false;
				tear.done = true;
				story.clotHold.hold.seek(o.clotFill);
				story.setClot(o.clotFill, { live: o.clotLive });
				if (o.clotLive) {
					calls.live++;
					flow.setClock('clotLapse', o.R, true);
				}
			}
		},
		setStripClock(key) {
			clockKey = key;
			if (key in calls.keys) calls.keys[key]++;
			calls.clock.push(key);
			if (calls.clock.length > 12) calls.clock.shift();
		},
	};
	/** Per frame (the world's story clock): the announced tear plays. */
	function update(dt, calm) {
		if (!tear.on || calm) return;
		tear.t = Math.min(TEAR_PLAY_S, tear.t + dt);
		story.setTear((tear.t / TEAR_PLAY_S) * tear.target);
		if (tear.t >= TEAR_PLAY_S) {
			tear.on = false;
			tear.done = true;
		}
	}
	return { model, flow, story, section, calls, tear, update, clockKey: () => clockKey };
}

/** The heart copy's STAND-IN on the copy's stand: a grey body and a supply
 *  overlay patch (no colour change of the body, no text). */
function buildHeartStandIn(parent) {
	const group = new THREE.Group();
	group.name = 'Dev_HeartStandIn';
	const dock = standDock(0.55, -20, 0, false);
	group.position.copy(dock.position);
	parent.add(group);
	const body = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), new THREE.MeshLambertMaterial({ color: 0xc9c2b8 }));
	body.scale.set(1, 1.25, 0.85);
	body.name = 'Dev_HeartStandIn_Body';
	group.add(body);
	const overlay = new THREE.Mesh(new THREE.SphereGeometry(0.0515, 20, 14, 0, Math.PI, 0.9, 1.2), new THREE.MeshBasicMaterial({ color: 0x8fa6b8, transparent: true, opacity: 0.6, depthWrite: false }));
	overlay.scale.copy(body.scale);
	overlay.name = 'Dev_HeartStandIn_Supply';
	overlay.visible = false;
	group.add(overlay);
	const state = { shown: 0, updates: 0, level: 0, motion: 1, beat: 1, levels: [], hidden: 0 };
	return {
		object: group,
		radius: 0.07,
		showBlocked(h) {
			state.shown++;
			overlay.visible = true;
			overlay.material.opacity = 0.6 * h.overlayLevel;
		},
		update(h) {
			state.updates++;
			state.level = h.overlayLevel;
			state.motion = h.motion;
			state.beat = h.beat;
			overlay.material.opacity = 0.6 * h.overlayLevel;
			body.scale.set(1, 1.25, 0.85 * (0.97 + 0.03 * h.motion));
		},
		hide() {
			state.hidden++;
			overlay.visible = false;
		},
		reset() {
			overlay.visible = false;
			state.shown = state.updates = state.hidden = 0;
			state.level = 0;
		},
		state,
	};
}

export function startDevScene(globals, frameHooks, options) {
	const { scene, camera, renderer, player, controllers } = globals;
	const params = options.params || {};
	const query = params.query || {};
	const only = String(query.only || '').split(',');
	const selftest = only.includes('selftest');
	const opts = { selftest, shot: !!params.shot, glove: query.glove === 'standin' ? 'standin' : 'art', threads: query.threads === '1' || query.threads === 'true' };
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
	root.name = 'Dev_HandsPlatelets';
	scene.add(root);
	const sec = buildSection(root);
	const { story, flow } = sec;
	const heart = buildHeartStandIn(root);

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
	const plate = createHandsPlatelets({
		hands,
		kit: kit2,
		section: sec.section,
		heart,
		renderer,
		camera,
		onEvent: (e) => {
			events.push({ ...e, at: performance.now() });
			if (events.length > 160) events.shift();
		},
	});
	root.add(plate.group);
	// H7+ (T-013): the SAME beat with `threads: true` (its own instance: the
	// one above stays the beat as built). Never active with the other.
	const plateT = createHandsPlatelets({
		hands,
		kit: kit2,
		kit3,
		threads: true,
		section: sec.section,
		heart,
		renderer,
		camera,
		onEvent: (e) => {
			// The width the sim shows at a stage's end (dev capture only).
			if (e.what === 'stage' || e.what === 'plugged') e.widthShown = plateT.crew.out.width.shown;
			events.push({ ...e, at: performance.now(), threads: true });
			if (events.length > 160) events.shift();
		},
	});
	root.add(plateT.group);
	/** Free play: the beat in use (`threads=1`: H7+; the cue for the threads
	 *  by itself 6 s after the clump, or 1.5 s after the plug's reading). */
	const freeBeat = opts.threads ? plateT : plate;
	const freeEnter = () => freeBeat.enter(opts.threads ? { threadsAfterS: 6 } : {});
	if (!selftest) freeEnter();

	subscribeSessionState((s, prev) => {
		if (s.calm === prev.calm) return;
		flow.setCalm(s.calm);
		story.setCalm(s.calm);
	});
	let again = 0;
	let ffT = 1;
	frameHooks.push((delta) => {
		updateCore(delta);
		const calm = getSessionState().calm;
		// The world's order: the hands (layer inside updateCore, then the
		// beat), then the section's flow and the story's own clock.
		plate.update(delta, calm);
		// ffT: the idle run's fast-forward (the beat's own clock only; the
		// module still caps a step at 0.1 s).
		plateT.update(delta * ffT, calm);
		sec.update(delta, calm);
		flow.update(Math.min(delta, 0.05));
		story.update(delta);
		if (!selftest && freeBeat.done && !calm) {
			again += delta;
			if (again > 12) {
				again = 0;
				heart.reset();
				freeEnter();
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
	const { pulses, V, device, posOf, stubActuators, palmTo, aimAt, press, rest, look, peek, take, setButton } = D;
	const P = plate.parts;
	const st = () => plate.status();
	const since = (E0) => events.slice(E0);
	const countSince = (E0, what) => since(E0).filter((e) => e.what === what).length;
	const reachRows = [];
	const noteReach = (what, hand) => {
		const p = hands.palm(hand, new THREE.Vector3());
		if (p) reachRows.push({ what, hand, ...reachCheck(p) });
	};
	const thumb = (hand) => (hand === 'left' ? 'x-button' : 'a-button');
	const patchMid = () => sec.section.pointAt((plate.crew.geometry.patch[0] + plate.crew.geometry.patch[1]) / 2, new THREE.Vector3());
	/** A tray chip resting on a place, or null. */
	const trayChip = (p) => P.chips.find((c) => c.place === p && c.state === 'tray') || null;
	/** Where the hand aims from: the work point, a little up (inside the box). */
	const aimFrom = (hand) => {
		const t = P.tray.getWorldPosition(new THREE.Vector3());
		return t.add(V(hand === 'left' ? -0.08 : 0.08, 0.06, 0.02));
	};

	async function takeChip(hand, p, note = true) {
		const c = trayChip(p);
		if (!c) return null;
		await palmTo(hand, posOf(c.group).add(V(0, 0.01, 0.025)));
		if (note) noteReach(`take chip ${p}`, hand);
		await press(hand);
		await frames(2);
		return hands.heldBy(hand) === c.id ? c : null;
	}
	/** Aim the hand's ray at a world point and let go (the next press). */
	async function letGoAimed(hand, target) {
		await aimAt(hand, aimFrom(hand), target, 4);
		const aimed = st().aimed[hand];
		const ring = st().aimed.ring;
		await press(hand);
		await frames(2);
		return { aimed, ring };
	}

	async function runA() {
		const hand = 'right';
		device('left').connected = true;
		device('right').connected = true;
		await until(() => hands.status().hands.left.tracked && hands.status().hands.right.tracked, 4);
		await rest('left');
		await rest('right');
		look(30);
		heart.reset();
		const E0 = events.length;
		plate.enter({});
		await frames(3);
		const rows = plate.reachRows();
		check('A enter: five resting chips on the tray (smooth discs), the section prepared (no tear, no clot), nothing asked of the section yet', st().chips.filter((s) => /:tray@/.test(s)).length === 5 && P.chips.every((c) => c.state !== 'tray' || c.active === 0) && sec.calls.tear === 0 && story.status().tear === 0 && story.status().fill === 0, { chips: st().chips, story: { tear: story.status().tear, fill: story.status().fill } });
		check('A reach: every tray place inside the UI-70 box for the eye at E and at E - 0.10', rows.length === 5 && rows.every((r) => r.ok), rows);
		// Nothing placeable before the tear.
		const c0 = trayChip(2);
		await palmTo(hand, posOf(c0.group).add(V(0, 0.01, 0.025)));
		await press(hand);
		await frames(2);
		check('A before the tear: a closed hand at a chip takes nothing (nothing placeable before the crack)', hands.heldBy(hand) === null && st().simPhase === 'WAIT' && countSince(E0, 'platelet-taken') === 0, { held: hands.heldBy(hand), phase: st().simPhase });
		await rest(hand);
		look(0);
		const tore = await until(() => events.slice(E0).some((e) => e.what === 'tear'), 5);
		const tearAt = performance.now();
		const enterAt = events[E0] ? events[E0].at : tearAt;
		await take('a1-tear');
		const cracked = await until(() => st().simPhase === 'PLACE', 5);
		check(`A tear: announced (the module asks the section ${PLATELETS_SLICE.tearAfterS} s after enter), played far on the model to the sim's tearBefore; then the chips may be taken`, tore && cracked && sec.calls.tear === 1 && Math.abs(story.status().tear - plate.crew.geometry.tearBefore) < 0.02, { tear: story.status().tear, want: round(plate.crew.geometry.tearBefore), sinceEnterMs: Math.round(tearAt - enterAt) });

		// 1: aimed by the ray.
		look(20);
		let c = await takeChip(hand, 0);
		check('A take: a press beside a chip takes it; it stays in the open hand (sticky)', !!c && countSince(E0, 'platelet-taken') === 1, st().chips);
		await take('a2-held');
		let r = await letGoAimed(hand, patchMid());
		const held1 = await until(() => c.state === 'onPatch', 3);
		check('A hold 1: let go with the hand pointing at the tear: the ring stood round the patch while aimed; the chip glides onto the patch, turns spiked and holds; the far story shows its platelets two by two', r.aimed && r.ring && held1 && c.active === 1 && st().placed === 1 && since(E0).some((e) => e.what === 'platelet-held' && e.n === 1 && e.action) && sec.calls.tearV > 0, { r, chip: c.state, active: c.active, placed: st().placed, tearV: st().tearV });
		const ticks = pulses[hand].filter((p) => p[0] === PLATELETS_SLICE.tick[0] && p[1] === PLATELETS_SLICE.tick[1]).length;
		const refilled = await until(() => P.chips.filter((x) => x.state === 'tray').length === 5, 2);
		check('A hold 1: ONE neutral tick in the hand that let go; the tray place is refilled by a new resting chip', ticks === 1 && refilled, { ticks, chips: st().chips });

		// Carried on: the hand points at the far downstream end of the piece.
		c = await takeChip(hand, 1);
		const tickRow = (h) => pulses[h].filter((x) => x[0] === PLATELETS_SLICE.tick[0] && x[1] === PLATELETS_SLICE.tick[1]).length;
		const tickN = tickRow(hand);
		r = await letGoAimed(hand, sec.section.lumenAt(0.25, new THREE.Vector3()));
		const carriedNow = c && c.state === 'carried';
		await take('a3-carried');
		const gone = await until(() => c.state === 'gone', 4);
		check('A elsewhere: let go pointing away from the tear: not aimed, the chip is carried on along the channel and disappears inside the piece; "carried-on", no tick, nothing placed', !r.aimed && carriedNow && gone && countSince(E0, 'carried-on') === 1 && st().placed === 1 && tickRow(hand) === tickN && st().facts.carried === 1, { r, carriedNow, gone, placed: st().placed, facts: st().facts, log: st().log.slice(-4) });

		// 2: aimed by the EYE (the chip lifted into the line of sight; the ray
		// points at the floor).
		c = await takeChip(hand, 2);
		const eyeAt = renderer.xr.getCamera().getWorldPosition(new THREE.Vector3());
		const onLine = eyeAt.clone().lerp(patchMid(), 0.28);
		const qDown = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(onLine, onLine.clone().add(V(0.3, -1, 0.2)), V(0, 1, 0)));
		await palmTo(hand, onLine, qDown);
		await frames(2);
		// The CHIP on the line (it keeps the offset it had at the take).
		await palmTo(hand, onLine.clone().add(hands.palm(hand, new THREE.Vector3())).sub(posOf(c.group)), qDown);
		await frames(3);
		const eyeAim = st().aimTest.right;
		await press(hand);
		await frames(2);
		const held2 = await until(() => c.state === 'onPatch', 3);
		check('A hold 2: a chip that COVERS the tear as seen from the live eye (the ray elsewhere) glides onto it and holds', eyeAim.eye && !eyeAim.ray && held2 && st().placed === 2, { eyeAim, placed: st().placed });

		// 3: the third starts the plug.
		c = await takeChip(hand, 3);
		// The other hand takes a chip meanwhile: it is put back at the third.
		const other = trayChip(4);
		await palmTo('left', posOf(other.group).add(V(0, 0.01, 0.025)));
		await press('left');
		const otherHeld = hands.heldBy('left') === other.id;
		r = await letGoAimed(hand, patchMid());
		const plugOn = await until(() => st().simPhase === 'PLUG', 2);
		const plugAt = performance.now();
		const plugSim = plate.crew.out.facts.seconds - plate.crew.out.plugSeconds;
		await frames(20);
		check('A hold 3: the third starts the plug ("plug-start"); the chip in the other hand is let go and goes back to its tray place; the chips on the tray are no longer takeable', r.aimed && plugOn && st().placed === 3 && countSince(E0, 'plug-start') === 1 && otherHeld && hands.heldBy('left') === null && sec.clockKey() === 'fast', { r, placed: st().placed, otherHeld, clock: sec.clockKey(), log: st().log.slice(-6) });
		await rest('left');
		const t4 = trayChip(4) || trayChip(0);
		await palmTo(hand, posOf(t4.group).add(V(0, 0.01, 0.025)));
		await press(hand);
		check('A plug: a press at a tray chip takes nothing now', hands.heldBy(hand) === null, hands.status().hands[hand]);
		await rest(hand);
		look(0);
		await frames(150);
		await take('a4-plug');
		const blocked = await until(() => events.slice(E0).some((e) => e.what === 'blocked'), 16);
		const plugS = (performance.now() - plugAt) / 1000;
		const simS = plate.crew.out.facts.shutAt - plugSim;
		const ord = since(E0).map((e) => e.what);
		check(`A blocked: the clot forms by itself and shuts the channel in the sim's ${plateletShut()} s (sim ${round(simS, 100)} s, wall ${round(plugS, 10)} s), the story's clot full, the strip clock "still"`, blocked && Math.abs(simS - plateletShut()) < 0.1 && st().blocked && story.status().fill === 1 && sec.clockKey() === 'still' && ord.indexOf('plug-start') < ord.indexOf('blocked'), { simS: round(simS, 1000), plugS: round(plugS, 100), fill: story.status().fill, clock: sec.clockKey(), clocks: sec.calls.clock });
		const cb = await until(() => events.slice(E0).some((e) => e.what === 'callback'), PLATELETS_SLICE.callbackAfterS + 2);
		await frames(70);
		check('A callback: the copy shows the block once (heart.showBlocked), "callback" once, its overlay ramps on', cb && heart.state.shown === 1 && countSince(E0, 'callback') === 1 && heart.state.level > 0.9, { shown: heart.state.shown, level: round(heart.state.level) });
		// A press on the copy changes nothing.
		const before = { ...st().heart };
		const cp = posOf(heart.object);
		await aimAt(hand, aimFrom(hand), cp, 4);
		const litCopy = hands.status().hands[hand].lit;
		await press(hand);
		await frames(8);
		await aimAt(hand, aimFrom(hand), cp, 4);
		await press(hand);
		await frames(8);
		const after = st().heart;
		check('A press: aimed at the copy and pressed twice: "cannot-open" ONCE, both presses counted by the sim, the copy still shut and its picture unchanged (no reopening), never "platelets-done" twice', litCopy === PLATELETS_SLICE.ids.press && countSince(E0, 'cannot-open') === 1 && st().facts.presses === 2 && after.shown && st().blocked && after.overlayLevel >= before.overlayLevel && heart.state.shown === 1 && countSince(E0, 'platelets-done') === 1, { litCopy, presses: st().facts.presses, before, after });
		await take('a5-callback');
		const events0 = since(E0).map((e) => e.what);
		const want = ['tear', 'platelet-taken', 'platelet-held', 'carried-on', 'plug-start', 'blocked', 'callback', 'cannot-open', 'platelets-done'];
		check('A events: every event of the beat reached the lesson\'s side', want.every((w) => events0.includes(w)), want.filter((w) => !events0.includes(w)));
		const r0 = plate.result;
		check('A result: the sim\'s facts (3 placed, 1 carried on, 2 presses, not skipped); no score field', r0.placed === 3 && r0.carried === 1 && r0.presses === 2 && !r0.skipped && !Object.keys(r0).some((k) => /score|star|points|wrong/i.test(k)), { ...r0 });
		check('A no reward: the only haptics in the placing hand are the three neutral ticks (plus the layer\'s own take / light rows); nothing at the shut', pulses[hand].filter((p) => p[0] === PLATELETS_SLICE.tick[0] && p[1] === PLATELETS_SLICE.tick[1]).length === 3, pulses[hand].slice(-12));
		await rest(hand);
		plate.leave();
		await frames(3);
	}
	const plateletShut = () => plate.crew.geometry.shutSeconds;

	async function runB() {
		// The LEFT hand alone; the right controller away.
		const hand = 'left';
		device('right').connected = false;
		device('left').connected = true;
		await until(() => hands.status().hands.left.tracked && !hands.status().hands.right.tracked, 4);
		await rest(hand);
		heart.reset();
		const E0 = events.length;
		plate.enter({ tearAfterS: 0.3, callbackAfterS: 0.5 });
		await until(() => st().simPhase === 'PLACE', 5);
		look(20);
		// Put back: let go right over its own place: nothing happens.
		let c = await takeChip(hand, 4);
		const putBack0 = st().counts.putBack;
		await palmTo(hand, posOf(c.group).add(V(0, 0, 0.01)));
		await press(hand);
		await until(() => c.state === 'tray', 2);
		check('B put back: a chip let go right over its own tray place is put back; nothing placed, nothing carried', st().counts.putBack === putBack0 + 1 && st().placed === 0 && st().facts.carried === 0, st().counts);
		for (let i = 0; i < 3; i++) {
			c = await takeChip(hand, i);
			await letGoAimed(hand, patchMid());
			await until(() => c && c.state === 'onPatch', 3);
		}
		const plug = await until(() => st().simPhase === 'PLUG', 2);
		await rest(hand);
		const doneB = await until(() => plate.done, plateletShut() + 4);
		check('B one hand: the whole beat with the LEFT hand alone (right controller away): three held, the plug, blocked, the callback, done', plug && doneB && st().placed === 3 && countSince(E0, 'platelet-held') === 3 && heart.state.shown === 1 && !hands.status().hands.right.tracked, { placed: st().placed, done: plate.done, shown: heart.state.shown, log: st().log.slice(-8) });
		plate.leave();
		device('right').connected = true;
		await until(() => hands.status().hands.right.tracked, 4);
		await rest('right');
	}

	async function runCalm() {
		const hand = 'right';
		heart.reset();
		const E0 = events.length;
		plate.enter({ tearAfterS: 0.3 });
		await until(() => st().simPhase === 'PLACE', 5);
		look(20);
		const c = await takeChip(hand, 0);
		const place = c ? c.place : -1;
		await setButton(hand, thumb(hand), 1);
		await setButton(hand, thumb(hand), 0);
		const calm = await until(() => getSessionState().calm, 2);
		await frames(20);
		const homed = await until(() => c && c.state === 'tray' && !c.pendingHome, 4);
		const atPlace = c && c.group.position.distanceTo(P.places[place].dock.position) < 0.01;
		// In Calm nothing can be taken and nothing counts.
		await aimAt(hand, aimFrom(hand), patchMid(), 4);
		await press(hand);
		check('Calm: the held chip is let go and put back on its tray place (under the complete glass); nothing can be taken in Calm; nothing placed', calm && homed && atPlace && hands.heldBy(hand) === null && st().placed === 0, { calm, homed, atPlace, chip: c && c.state, glass: getSessionState().calm });
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		await frames(10);
		// Place three, then Calm in the plug: the clock stands.
		for (let i = 0; i < 3; i++) {
			const k = await takeChip(hand, i);
			await letGoAimed(hand, patchMid());
			await until(() => k && k.state === 'onPatch', 3);
		}
		await until(() => st().plugSeconds > 2, 4);
		await setButton(hand, thumb(hand), 1);
		await setButton(hand, thumb(hand), 0);
		await until(() => getSessionState().calm, 2);
		const s0 = st().plugSeconds;
		await frames(90);
		const s1 = st().plugSeconds;
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		await frames(30);
		check('Calm (plug): the clot\'s clock stands in Calm and goes on after it', s0 === s1 && st().plugSeconds > s1 && st().simPhase === 'PLUG', { s0, s1, after: st().plugSeconds });
		// Skip from the pause panel (in Calm): blocked at once, the callback
		// shown when the view is live.
		await setButton(hand, thumb(hand), 1);
		await setButton(hand, thumb(hand), 0);
		await until(() => getSessionState().calm, 2);
		const skipped = plate.skip();
		const inCalm = { blocked: st().blocked, fill: story.status().fill, clock: sec.clockKey() };
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		const cb = await until(() => heart.state.shown === 1, 3);
		check('skip (from Calm): the section blocked at once (clot full, strip "still"), "platelets-done" { skipped }; the callback is shown once the view is live', skipped && inCalm.blocked && inCalm.fill === 1 && inCalm.clock === 'still' && cb && plate.done && since(E0).some((e) => e.what === 'platelets-done' && e.skipped) && plate.result.skipped, { inCalm, shown: heart.state.shown });
		plate.leave();
		await frames(3);
		// Skip from the start (no tear yet).
		heart.reset();
		plate.enter({});
		await frames(3);
		plate.skip();
		await frames(4);
		check('skip (at once): blocked with the callback shown, done; nothing takeable', st().blocked && heart.state.shown === 1 && plate.done && story.status().fill === 1, { phase: st().phase, shown: heart.state.shown });
		plate.leave();
		await frames(3);
		const hs = hands.status();
		check('leave: nothing of the beat is left to take; the tray is gone; the strip clock is given back; the copy hidden', !plate.active && !plate.group.visible && !hs.grabbables.some((g) => /^Plate_/.test(g.id)) && sec.clockKey() === null && heart.state.hidden > 0, { grabbables: hs.grabbables.map((g) => g.id), clock: sec.clockKey() });
	}

	/**
	 * FIRST-TIMER (T-013, D-063 (3); the pattern of the heart's block in
	 * src/dev/scene-hands.js): the RIGHT hand alone (the left controller
	 * away) places three platelets the way a first-timer's hand does it:
	 * taken by the TRIGGER, the finger then RESTING on it at 0.25, a full
	 * press while aimed; taken by the WHOLE hand (grip and trigger in the
	 * same frame), opened, the whole hand again while aimed; taken by the
	 * GRIP and the grip held down all along ("holding it for real"), the
	 * TRIGGER while aimed. Each must let the chip go onto the patch. First
	 * the way on's ring (a chip on the tray, then the patch while one is
	 * carried and not aimed). Written against the fixed module: on the
	 * module of 1a1c22f checks 3 and 4 fail (the numbers are in the
	 * hand-back).
	 */
	async function firstTimer() {
		const hand = 'right';
		device('left').connected = false;
		await until(() => !hands.status().hands.left.tracked, 3);
		await rest(hand);
		heart.reset();
		const E0 = events.length;
		plate.enter({ tearAfterS: 0 });
		look(20);
		await until(() => st().simPhase === 'PLACE', 6);
		const has = typeof plate.hint === 'function';
		const ringAt = () => {
			const r = plate.group.getObjectByName('Plate_WayRing');
			return r && r.visible ? posOf(r) : null;
		};
		const way = () => st().way || {};
		// 4 THE WAY ON: a chip on the tray (the middle one), with three soft ticks.
		if (has) plate.hint('platelet', 1);
		const t4 = performance.now();
		await until(() => (way().counts || {}).ticks >= 3 || performance.now() - t4 > 5000, 6);
		const atChip = ringAt();
		const mid = trayChip(2);
		const way4 = { shown: !!atChip, gapMm: atChip && mid ? round(atChip.distanceTo(posOf(mid.group)) * 1000, 10) : null, ticks: (way().counts || {}).ticks };

		/** Takes the chip at place `p` with `by`, leaves those buttons at `restAt`, then aims and presses `letBy`. */
		async function gesture(p, by, restAt, letBy) {
			const c = trayChip(p);
			if (!c) return { ok: false, why: 'no chip' };
			await palmTo(hand, posOf(c.group).add(V(0, 0.01, 0.025)));
			for (const b of by) device(hand).updateButtonValue(b, 1);
			await frames(4);
			const took = hands.heldBy(hand) === c.id;
			for (const b of by) device(hand).updateButtonValue(b, restAt[b] || 0);
			await frames(6);
			// Carried, not yet aimed: the way's ring stands at the patch.
			await aimAt(hand, aimFrom(hand), aimFrom(hand).add(V(0, -0.3, 0.1)), 4);
			const ringPatch = ringAt();
			const atPatch = ringPatch ? round(ringPatch.distanceTo(patchMid()) * 1000, 10) : null;
			const n0 = st().placed;
			await aimAt(hand, aimFrom(hand), patchMid(), 4);
			const aimed = st().aimed[hand];
			const ringWhileAimed = !!ringAt();
			for (const b of letBy) device(hand).updateButtonValue(b, 1);
			await frames(4);
			const onPatch = await until(() => c.state === 'onPatch' || c.state === 'toPatch', 2);
			const row = { took, aimed, onPatch, placed: st().placed - n0, held: hands.heldBy(hand), chip: c.state, buttons: (st().buttons || {})[hand], wayAtPatchMm: atPatch, ringWhileAimed };
			for (const b of ['trigger', 'squeeze']) device(hand).updateButtonValue(b, 0);
			await frames(4);
			await rest(hand);
			row.ok = took && aimed && onPatch && row.placed === 1;
			return row;
		}
		const f1 = await gesture(2, ['trigger'], { trigger: 0.25 }, ['trigger']);
		check('first-timer 1: a chip taken by a TRIGGER pull, the finger then resting on the trigger at 0.25 (never back to 0), a full press while aimed at the tear: it glides onto the patch', f1.ok, f1);
		const f2 = await gesture(1, ['trigger', 'squeeze'], {}, ['trigger', 'squeeze']);
		check('first-timer 2: a chip taken by the WHOLE hand (grip and trigger in the same frame), the hand opened, the whole hand again while aimed: it glides onto the patch', f2.ok, f2);
		const f3 = await gesture(3, ['squeeze'], { squeeze: 1 }, ['trigger']);
		check('first-timer 3: a chip taken by the GRIP and the grip held down all along ("holding it for real"): the TRIGGER while aimed lets it go onto the patch (a grip held closed never blocks the let-go)', f3.ok, f3);
		check('first-timer 4 (the way on): the lesson\'s hint draws a slow ring round a chip on the tray while no hand carries one (three soft ticks), round the far patch while one is carried and not aimed, none while it is aimed (the aim ring then)', has && way4.shown && way4.gapMm < 2 && way4.ticks === 3 && f1.wayAtPatchMm !== null && f1.wayAtPatchMm < 2 && !f1.ringWhileAimed, { tray: way4, patch: f1.wayAtPatchMm, ringWhileAimed: f1.ringWhileAimed });
		// 5 nothing in Calm; level 0 takes it away.
		await until(() => st().simPhase === 'PLACE' || st().simPhase === 'PLUG', 2);
		plate.leave();
		heart.reset();
		plate.enter({ tearAfterS: 0 });
		await until(() => st().simPhase === 'PLACE', 6);
		if (has) plate.hint('platelet', 1);
		await frames(6);
		const shown5 = !!ringAt();
		await setButton(hand, thumb(hand), 1);
		await setButton(hand, thumb(hand), 0);
		await until(() => getSessionState().calm, 2);
		await frames(6);
		const offInCalm = !ringAt();
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		await frames(6);
		if (has) plate.hint(null, 0);
		await frames(3);
		const offAtZero = !ringAt();
		check('first-timer 5 (the way on): nothing in a calm state; level 0 takes it away', has && shown5 && offInCalm && offAtZero, { shown5, offInCalm, offAtZero, events: since(E0).length });
		plate.leave();
		await rest(hand);
		device('left').connected = true;
		await until(() => hands.status().hands.left.tracked, 4);
		await rest('left');
	}

	// ── H7+ (threads: true; T-013, D-063; bio owner-try 2.2) ────────────────
	const PT = plateT.parts;
	const stT = () => plateT.status();
	const thr = () => stT().threads;
	const trayChipT = (p) => PT.chips.find((c) => c.place === p && c.state === 'tray') || null;
	const aimFromT = (hand) => PT.tray.getWorldPosition(new THREE.Vector3()).add(V(hand === 'left' ? -0.08 : 0.08, 0.06, 0.02));
	const tickT = (h) => pulses[h].filter((x) => x[0] === PLATELETS_THREADS.tick[0] && x[1] === PLATELETS_THREADS.tick[1]).length;
	const evT = (E0, what) => since(E0).filter((e) => e.threads && e.what === what);
	const wayRingT = () => {
		const r = plateT.group.getObjectByName('Plate_WayRing');
		return r && r.visible ? posOf(r) : null;
	};
	const throatW = () => PT.clot.throat.world.clone();
	/** An INSPECTION capture 0.45 m in front of the clot (the head moved;
	 *  the XR frame's 1-2 px threads are owed to a device check). */
	async function peekShot(name) {
		// Inspection only: in the part=threads run (the full run must end
		// inside the harness's 120 s).
		if (!opts.shot || query.part !== 'threads') return;
		const c = PT.clot.worldA[3].clone();
		const n = V(0, 0, 1).transformDirection(flow.group.matrixWorld);
		peek(player.worldToLocal(c.clone().addScaledVector(n, 0.45)), c);
		await frames(4);
		await take(name);
		peek(null);
		await frames(2);
	}
	const anchorW = (i) => PT.clot.worldA[i].clone();
	/** The three platelets held by `hand` (ray-aimed), the plug begun. */
	async function placeThreeT(hand) {
		for (let i = 0; i < 3; i++) {
			const c = trayChipT(i);
			if (!c) return false;
			await palmTo(hand, posOf(c.group).add(V(0, 0.01, 0.025)));
			await press(hand);
			await frames(2);
			if (hands.heldBy(hand) !== c.id) return false;
			await aimAt(hand, aimFromT(hand), patchMid(), 4);
			await press(hand);
			await until(() => c.state === 'onPatch' || c.state === 'toPatch', 3);
		}
		await rest(hand);
		return until(() => stT().simPhase === 'PLUG', 2);
	}
	/** Aim at the throat from the tray and press `by` (a reading). */
	async function measureT(hand, by = 'trigger') {
		await aimAt(hand, aimFromT(hand), throatW(), 4);
		const aimed = thr().pointer.aimThroat[hand];
		const opened = thr().marks.shown;
		await setButton(hand, by, 1, 4);
		await setButton(hand, by, 0, 3);
		return { aimed, opened, marks: thr().marks };
	}
	/**
	 * THE THREAD GESTURE: aim the ray at the anchor the way on names (or
	 * `a`), press `by`, sweep to the anchor it names while the drag runs (or
	 * `b`) in `steps`, let go to `restAt`. World points; returns what was seen.
	 */
	async function dragT(hand, { by = ['trigger'], restAt = {}, a = null, b = null, steps = 4, midShot = null } = {}) {
		const from = aimFromT(hand);
		const t0 = plateT.target('thread');
		const aW = a || (t0 ? t0.position.clone() : null);
		if (!aW) return { ok: false, why: 'no start' };
		await aimAt(hand, from, aW, 4);
		const clsStart = thr().pointer[hand];
		const n0 = thr().formed;
		const ticks0 = tickT(hand);
		for (const k of by) device(hand).updateButtonValue(k, 1);
		await frames(3);
		const started = thr().drag.hand === hand;
		const fromId = thr().drag.from;
		const t1 = plateT.target('thread');
		const bW = b || (t1 ? t1.position.clone() : aW.clone().add(V(0.03, 0, 0)));
		const wayEnd = wayRingT();
		let traced = 0;
		for (let k = 1; k <= steps; k++) {
			await aimAt(hand, from, aW.clone().lerp(bW, k / steps), 2);
			traced = Math.max(traced, thr().trace);
			if (midShot && k === steps - 1) await peekShot(midShot);
		}
		const clsEnd = thr().pointer[hand];
		for (const k of by) device(hand).updateButtonValue(k, restAt[k] || 0);
		await frames(4);
		await frames(4);
		return { started, clsStart, fromId, clsEnd, traced, formed: thr().formed - n0, ticks: tickT(hand) - ticks0, drag: thr().drag, wayEndMm: wayEnd && t1 ? round(wayEnd.distanceTo(t1.position) * 1000, 10) : null };
	}

	/**
	 * H7+ BUSY: the three, the clump (0.3, «0,6»), the reading at the plug,
	 * then six threads by hand - the first-timer's gestures (T-013) - with
	 * two drags off the clot between, the stages, the widths, the shut by
	 * itself and the reading at the shut (no digits).
	 */
	async function runThreads() {
		const hand = 'right';
		device('left').connected = true;
		device('right').connected = true;
		await until(() => hands.status().hands.left.tracked && hands.status().hands.right.tracked, 4);
		await rest('left');
		await rest('right');
		heart.reset();
		const E0 = events.length;
		const keys0 = { ...sec.calls.keys };
		const live0 = sec.calls.live;
		const p0 = { left: pulses.left.length, right: pulses.right.length };
		const tk0 = tickT(hand);
		plateT.enter({ tearAfterS: 0, callbackAfterS: null });
		look(20);
		await until(() => stT().simPhase === 'PLACE', 6);
		const placed = await placeThreeT(hand);
		check('T enter: H7+ is the same beat up to the third platelet (three held by the hand, the plug begun); no anchor, thread or red cell yet', placed && stT().placed === 3 && thr().formed === 0 && thr().redShown === 0 && thr().anchors.every((x) => /hidden/.test(x)), { placed, threads: thr() });
		// The clump covers the crack by itself (bio's pale window; the beat's
		// clock 4x for the wait only).
		ffT = 4;
		const plugged = await until(() => evT(E0, 'plugged').length === 1, 9);
		ffT = 1;
		look(0);
		await frames(10);
		const pe = evT(E0, 'plugged')[0] || {};
		check('T clump: by itself the clump covers the crack ("plugged"): drawn closed share 0.3, the read-out «0,6» computed (0.75 mm x sqrt(0.7)); then it WAITS (no assist, no thread) until the lesson\'s cue', plugged && thr().closed === 0.3 && pe.widthShown === '0,6' && thr().width.shown === '0,6' && Math.abs(thr().width.mm - threadWidthMm(0.3)) < 1e-3 && thr().formed === 0 && !thr().open, { pe: { closed: pe.closed, text: pe.text, widthShown: pe.widthShown }, t: thr() });
		// C1: the way on at the throat, then the reading.
		plateT.hint('clot-measure', 1);
		await frames(8);
		const ringT = wayRingT();
		const wayThroatMm = ringT ? round(ringT.distanceTo(throatW()) * 1000, 10) : null;
		plateT.hint(null, 0);
		const m1 = await measureT(hand);
		await frames(20);
		const r1 = evT(E0, 'measured')[0] || {};
		await take('t1-plug-measured');
		await peekShot('t1-plug-peek');
		check('T measure C1: the way ring at the throat; aimed at it the marks stand open; the press closes them on the edges with «0,6» on the plate (the sim\'s, never typed); "measured" { moment: plug }; no tick for a reading', wayThroatMm !== null && wayThroatMm < 2 && m1.aimed && m1.opened && r1.action && r1.moment === 'plug' && r1.text === '0,6' && thr().marks.mode === 2 && thr().marks.plate && thr().marks.text === '0,6' && tickT(hand) - tk0 === 3, { wayThroatMm, m1, r1: { moment: r1.moment, text: r1.text, mm: r1.mm }, marks: thr().marks, ticks: tickT(hand) - tk0 });
		// The cue (the lesson's, after FIBR.cap.1 / FIBR.cap.2).
		const opened = plateT.openThreads();
		await frames(6);
		const shownA = thr().anchors.filter((x) => !/hidden/.test(x)).length;
		check('T open: the lesson\'s cue opens the threads: the reading\'s marks go, the anchor marks stand ON THE CLOT (three platelets, the mass, the two torn rims: 6), all on the cut face inside the clot\'s drawn span', opened && thr().open && !thr().marks.shown && shownA === 6 && evT(E0, 'threads-open').length === 1, { anchors: thr().anchors, map: thr().map });
		// A drag that STARTS off the clot (whole lining upstream) and one that
		// ENDS in mid-stream: nothing forms, the trace fades, no tick, no "wrong".
		const lining = sec.section.pointAt(-0.2, new THREE.Vector3());
		const mid = sec.section.lumenAt(0.15, new THREE.Vector3());
		const t0 = tickT(hand);
		const off1 = await dragT(hand, { a: lining, b: anchorW(3) });
		const off2 = await dragT(hand, { a: anchorW(3), b: mid });
		await frames(30);
		check('T refused: a drag from the whole lining upstream to the mass, and one from the mass into mid-stream: NO thread, "thread-refused" each (FIBR.fbr.4, the lesson once), no tick, the trace fades; never a "wrong"', off1.started && off1.fromId === -1 && off1.formed === 0 && off2.fromId === 3 && off2.clsEnd === -1 && off2.formed === 0 && evT(E0, 'thread-refused').length === 2 && tickT(hand) === t0 && thr().trace === 0 && thr().facts.refused === 2 && !since(E0).some((e) => /wrong|error|fail/i.test(e.what)), { off1, off2, refused: thr().facts.refused, trace: thr().trace });
		// The first-timer's thread gestures (right hand), the way on first.
		plateT.hint('thread', 1);
		await frames(6);
		const wayStart = wayRingT();
		const tg = plateT.target('thread');
		const wayStartMm = wayStart && tg ? round(wayStart.distanceTo(tg.position) * 1000, 10) : null;
		const g1 = await dragT(hand, { by: ['trigger'], midShot: 't2a-drag-peek' });
		plateT.hint(null, 0);
		await take('t2-first-thread');
		check('first-timer thread 1 (the way on): the ring at the anchor to start at, then at the one to end at while the drag runs; TRIGGER pressed at it, swept to the neighbour, let go: the thread forms along the drag, ONE neutral tick in that hand, "thread-formed"* { hand }', wayStartMm !== null && wayStartMm < 2 && g1.wayEndMm !== null && g1.wayEndMm < 2 && g1.started && g1.clsStart >= 0 && g1.formed === 1 && g1.ticks === 1 && g1.traced > 0, { wayStartMm, g1 });
		const g2 = await dragT(hand, { by: ['trigger'], restAt: { trigger: 0.25 } });
		check('first-timer thread 2: the finger let go only to REST on the trigger at 0.25 (never back to 0): the thread forms; one tick', g2.started && g2.formed === 1 && g2.ticks === 1, g2);
		// (No wait for the stage here: 4 s with no thread started and one
		// forms by itself - the idle run below shows the stages.)
		const g3pre = async () => {
			await aimAt(hand, aimFromT(hand), aimFromT(hand).add(V(0, -0.3, 0.1)), 3);
			await setButton(hand, 'squeeze', 1, 3);
		};
		await g3pre();
		const g3 = await dragT(hand, { by: ['trigger'], restAt: { trigger: 0 } });
		const g3drag = thr().drag.hand;
		await setButton(hand, 'squeeze', 0, 3);
		check('first-timer thread 3: the GRIP held down all along ("holding it for real"), from a press of the trigger (the resting 0.25 re-armed it): the thread forms when the trigger lets go, the held grip never keeps the drag', g3.started && g3.formed === 1 && g3.ticks === 1 && g3drag === null, { g3, g3drag });
		const g4 = await dragT(hand, { by: ['trigger', 'squeeze'] });
		check('first-timer thread 4: the WHOLE hand (grip and trigger in one frame), swept, opened: the thread forms; one tick', g4.started && g4.formed === 1 && g4.ticks === 1, g4);
		// The LEFT hand alone (the right controller away).
		device('right').connected = false;
		await until(() => !hands.status().hands.right.tracked, 3);
		await rest('left');
		const g5 = await dragT('left', { by: ['trigger'] });
		const g6 = await dragT('left', { by: ['squeeze'] });
		check('first-timer threads 5-6: the LEFT hand alone (the right away), by the trigger, then by the GRIP alone: both form, one tick each in the left hand', g5.formed === 1 && g6.formed === 1 && g5.ticks === 1 && g6.ticks === 1, { g5, g6 });
		device('right').connected = true;
		await until(() => hands.status().hands.right.tracked, 4);
		await rest('right');
		await rest('left');
		// The third stage plays (4x), the shut is then timed at 1x.
		ffT = 4;
		await until(() => thr().stagesPlayed >= 3, 8);
		ffT = 1;
		look(0);
		await frames(4);
		await take('t5-stage3');
		await peekShot('t5-stage3-peek');
		const stages = evT(E0, 'stage').map((e) => ({ n: e.n, closed: round(e.closed), text: e.widthShown, said: e.text }));
		const want = [
			[1, 0.5, '0,5'],
			[2, 0.7, '0,4'],
			[3, 0.85, '0,3'],
		];
		check('T stages: three, each after its pair, with the model\'s net and the red cells the FLOW brings (3, 5, 8 in all; the hand never placed one), the channel narrower each time: closed 0.5 / 0.7 / 0.85 with the read-out «0,5» / «0,4» / «0,3» COMPUTED (0.75 mm x sqrt(1 - share))', stages.length === 3 && want.every((w, k) => stages[k].n === w[0] && Math.abs(stages[k].closed - w[1]) < 1e-3 && stages[k].text === w[2] && stages[k].said === w[2]) && thr().caught === 8 && thr().redShown === 8 && thr().web.stagesWoven === 3, { stages, caught: thr().caught, red: thr().red, web: thr().web });
		// The shut by itself, about 4 s after the last stage.
		const st3 = (evT(E0, 'stage')[2] || {}).at || performance.now();
		const shut = await until(() => stT().blocked, 8);
		const shutS = (performance.now() - st3) / 1000;
		await frames(10);
		check(`T shut: by itself (no hand) after the last stage (wall ${round(shutS, 10)} s, the sim's 4 s), "blocked"; the flow stands; the strip clock 'still'`, shut && shutS > 3 && shutS < 7 && stT().flow === 0 && sec.clockKey() === 'still' && countSince(E0, 'blocked') === 1, { shutS: round(shutS, 100), flow: stT().flow, clock: sec.clockKey() });
		// C6: the marks meet, no digits.
		const m6 = await measureT(hand);
		await frames(20);
		const r6 = evT(E0, 'measured')[1] || {};
		await take('t6-shut-measured');
		await peekShot('t6-shut-peek');
		check('T measure C6 at the shut: the marks close and MEET, NO digits on a plate (BQ-C2); "measured" { moment: shut, text: null }', m6.aimed && r6.moment === 'shut' && r6.text === null && thr().marks.mode === 2 && !thr().marks.plate && thr().marks.shown && Math.abs(thr().throat.top - thr().throat.bottom) < 0.003, { m6, r6: { moment: r6.moment, text: r6.text }, marks: thr().marks, throat: thr().throat });
		// Time: «Загвар» all through the hand phase, never «{R}× хурдан» over
		// the moving cells; the clot never live.
		const keys = { fast: sec.calls.keys.fast - keys0.fast, model: sec.calls.keys.model - keys0.model, still: sec.calls.keys.still - keys0.still };
		check('T time: the strip clock is the model\'s («Загвар», key "model") for the whole hand phase and "still" («Зогссон») from the shut - never "fast" («{R}× хурдан») and the story\'s clot never live (no clotLapse) while the cells move (F-154 (11))', keys.fast === 0 && keys.model === 1 && keys.still === 1 && sec.calls.live === live0, { keys, live: sec.calls.live - live0 });
		// No reward: the only ticks are the three platelets' and one per hand thread.
		const rightT = pulses.right.slice(p0.right).filter((x) => x[0] === PLATELETS_THREADS.tick[0] && x[1] === PLATELETS_THREADS.tick[1]).length;
		const leftT = pulses.left.slice(p0.left).filter((x) => x[0] === PLATELETS_THREADS.tick[0] && x[1] === PLATELETS_THREADS.tick[1]).length;
		const evKeys = since(E0).flatMap((e) => Object.keys(e));
		check('T no reward: haptics are 3 platelet ticks + 4 thread ticks (right) and 2 (left) of the ONE fixed strength, nothing at a stage, at a red cell or at the shut; no event or fact is a score, star, count shown or "built / blocked by you"', rightT === 7 && leftT === 2 && !evKeys.some((k) => /score|star|points|reward|praise|wrong/i.test(k)) && !Object.keys(plateT.result).some((k) => /score|star|points/i.test(k)) && thr().facts.threadsHand === 6 && thr().facts.threadsAssist === 0, { rightT, leftT, facts: thr().facts });
		check('T widths: the sim kept the two readings (C1 0.627 mm, C6 0), each computed, never typed', thr().facts.widths.length === 2 && Math.abs(thr().facts.widths[0] - threadWidthMm(0.3)) < 1e-3 && thr().facts.widths[1] === 0, thr().facts.widths);
		busyEnd = endState();
		plateT.showCopy();
		await until(() => plateT.done, 6);
		plateT.leave();
		await frames(3);
		check('T leave: the web, the red cells and the marks are gone from the section; nothing of the beat is left to take', !PT.clot.web.group.visible && !PT.clot.held.group.visible && !PT.clot.marks.group.visible && !hands.status().grabbables.some((g) => /^Plate_/.test(g.id)), {});
	}
	/** What the student finally sees (for "idle ends the same"). */
	let busyEnd = null;
	function endState() {
		const t = thr();
		const o = plateT.crew.out;
		return { blocked: stT().blocked, closed: t.closed, flow: stT().flow, fill: round(story.status().fill), formed: t.formed, net: t.net.join(), caught: t.caught, redShown: t.redShown, caughtX: Array.from(o.caught.x, (v) => round(v, 1e5)).join(), woven: t.web.stagesWoven, netStrands: t.web.netStrands, threads: t.web.threads };
	}

	/**
	 * H7+ IDLE: after the cue the hand does nothing (Calm once mid-drag):
	 * every thread forms by itself, 4 s after the last; the ending is the
	 * SAME as the busy hand's.
	 */
	async function runThreadsIdle() {
		const hand = 'right';
		heart.reset();
		const E0 = events.length;
		const p0 = pulses.right.length;
		plateT.enter({ tearAfterS: 0, callbackAfterS: null });
		look(20);
		ffT = 4;
		await until(() => stT().simPhase === 'PLACE', 6);
		await placeThreeT(hand);
		await until(() => evT(E0, 'plugged').length === 1, 9);
		ffT = 1;
		plateT.openThreads();
		await frames(4);
		// CALM mid-drag: the drag ends with no thread, the assist's clock stands.
		const tg = plateT.target('thread');
		await aimAt(hand, aimFromT(hand), tg.position.clone(), 4);
		await setButton(hand, 'trigger', 1, 3);
		const dragging = thr().drag.hand === hand;
		await setButton('left', thumb('left'), 1);
		await setButton('left', thumb('left'), 0);
		const calm = await until(() => getSessionState().calm, 2);
		await frames(4);
		const inCalm = { drag: thr().drag.hand, trace: thr().trace, formed: thr().formed };
		// From here the beat's clock runs 4x (a frozen clock stays frozen:
		// 150 frames are >= 6 s of the beat's time, past the 4 s assist).
		ffT = 4;
		await frames(150);
		const after = { formed: thr().formed, closed: thr().closed };
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		await setButton(hand, 'trigger', 0, 3);
		await rest(hand);
		check('T Calm: mid-drag the drag ends at once with NO thread (the trace gone); through Calm (150 frames at the 4x test clock) nothing forms by itself and the channel stands', dragging && calm && inCalm.drag === null && inCalm.trace === 0 && inCalm.formed === 0 && after.formed === 0 && after.closed === 0.3, { dragging, inCalm, after });
		look(0);
		// The stages as they play (the captures of the threads, the net, the
		// red cells and the narrowing).
		for (const k of [1, 2]) {
			await until(() => thr().stagesPlayed >= k, 20);
			await take(`t${k + 2}-stage${k}`);
			await peekShot(`t${k + 2}-stage${k}-peek`);
		}
		const shut = await until(() => stT().blocked, 45);
		await frames(10);
		const idleEnd = endState();
		const same = busyEnd && JSON.stringify(idleEnd) === JSON.stringify(busyEnd);
		const assists = evT(E0, 'thread-formed').filter((e) => e.assisted && !e.action).length;
		ffT = 1;
		check('T idle ends the same: the hand never draws - every thread forms by itself (6 "thread-formed" { assisted }, not the student\'s act), no tick; the shut by itself; the end the student sees is the SAME as the busy hand\'s (threads, net, the eight red cells at the same places, closed 1, flow 0)', shut && same && assists === 6 && thr().facts.threadsAssist === 6 && thr().facts.threadsHand === 0 && pulses.right.slice(p0).filter((x) => x[0] === PLATELETS_THREADS.tick[0] && x[1] === PLATELETS_THREADS.tick[1]).length === 3, { idleEnd, busyEnd, assists });
		plateT.leave();
		await frames(3);
	}

	/** H7+ SKIP mid-threads: the end state, no width, no reading. */
	async function runThreadsSkip() {
		const hand = 'right';
		heart.reset();
		const E0 = events.length;
		plateT.enter({ tearAfterS: 0 });
		look(20);
		ffT = 4;
		await until(() => stT().simPhase === 'PLACE', 6);
		await placeThreeT(hand);
		await until(() => evT(E0, 'plugged').length === 1, 9);
		ffT = 1;
		plateT.openThreads();
		await frames(4);
		const g = await dragT(hand, { by: ['trigger'] });
		const skipped = plateT.skip();
		look(0);
		await frames(30);
		await take('t7-skip');
		const m = await measureT(hand);
		await frames(10);
		const t = thr();
		check('T skip (mid-threads): the shut channel at once with the six threads, the net and the eight red cells drawn; NO width (none in the sim, no reading: aimed at the throat and pressed, no marks, no "measured"); "platelets-done" { skipped }; the copy shown', g.formed === 1 && skipped && stT().blocked && t.formed === 6 && t.web.threads === 6 && t.web.stagesWoven === 3 && t.redShown === 8 && !t.width.available && t.width.shown === null && !m.opened && !t.marks.shown && evT(E0, 'measured').length === 0 && since(E0).some((e) => e.what === 'platelets-done' && e.skipped) && heart.state.shown === 1, { g, t: { formed: t.formed, web: t.web, red: t.redShown, width: t.width, marks: t.marks }, m });
		plateT.leave();
		await frames(3);
	}

	async function runThreadsAll() {
		await runThreads();
		await runThreadsIdle();
		await runThreadsSkip();
		check('T beat as built: the H7 module without `threads` drew nothing of H7+ (no web, no red cells, no marks in its parts; its sim has no anchors on)', !plate.threads && plate.parts.clot === null && !plate.crew.out.anchors.on.some((v) => v) && plate.crew.out.timeMode !== 'model', { threads: plate.threads });
		check('T constants: the sim\'s H7+ numbers are the ones the beat drew (stages 3 x 2, closed 0.3 / 0.5 / 0.7 / 0.85, red 3 / 5 / 8)', PLATELET_CREW.threads.stages === 3 && PLATELET_CREW.threads.perStage === 2 && PLATELET_CREW.threads.closed.join() === '0.3,0.5,0.7,0.85' && PLATELET_CREW.threads.caught.join() === '3,5,8', PLATELET_CREW.threads);
	}

	async function run() {
		status = 'running';
		await until(() => controllers.left && controllers.right && getPlacement().placed && getPlacement().phase === 'idle', 10);
		await frames(10);
		stubActuators();
		if (query.part === 'first') {
			await firstTimer();
			return;
		}
		if (query.part === 'threads') {
			await runThreadsAll();
			return;
		}
		await runA();
		await runB();
		await runCalm();
		// The first-timer's gestures and the way on (T-013).
		await firstTimer();
		// H7+ (T-013): the threads, the stages, the shut; idle; Calm; skip.
		await runThreadsAll();
		const audit = auditPlateletCrew();
		check('sim: the platelet logic\'s own audit rows hold (patch, plug, copy, bounds)', audit.pass, audit.numbers.rows);
		const threads = auditPlateletThreads();
		check('sim: H7+ (threads: true, T-013) audit rows hold (order, anchor, idle, bounds); the beat above runs without threads', threads.pass, threads.numbers.rows);
		check('reach: at every take the PALM was inside the UI-70 box for the eye at E and at E - 0.10', reachRows.length >= 8 && reachRows.every((r) => r.ok), reachRows.filter((r) => !r.ok));
		// The end frame for the capture: the tray as the student finds it, the tear open.
		heart.reset();
		plate.enter({ tearAfterS: 0 });
		look(18);
		await until(() => st().simPhase === 'PLACE', 5);
		const c = trayChip(1);
		if (c) {
			// (After the reach check: the capture's take is not a reach row.)
			await takeChip('right', 1, false);
			await aimAt('right', aimFrom('right'), patchMid(), 6);
			await take('a0-aim-ring');
		}
	}

	let finish = null;
	const done = new Promise((resolve) => (finish = resolve));
	function end(state) {
		status = state;
		const failed = results.filter((r) => !r.pass);
		hands.setSelftest({ status, pass: status === 'done' && results.length > 0 && failed.length === 0, failed, results }, 'platelets');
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

	const report = { name: 'hands-platelets', options: opts };
	Object.defineProperties(report, {
		sinceStartMs: { enumerable: true, get: () => Math.round(performance.now() - started) },
		selftest: { enumerable: true, get: () => ({ status, pass: status === 'done' && results.length > 0 && results.every((r) => r.pass), failed: results.filter((r) => !r.pass), checks: results.length, results }) },
		platelets: { enumerable: true, get: () => plate.status() },
		reach: { enumerable: true, get: () => ({ places: plate.active ? plate.reachRows() : [], acts: reachRows, eyeY: EYE_Y }) },
		section: { enumerable: true, get: () => ({ story: story.status(), calls: { ...sec.calls, clock: sec.calls.clock.slice() }, clock: sec.clockKey() }) },
		heart: { enumerable: true, get: () => ({ ...heart.state }) },
		haptics: { enumerable: true, get: () => ({ requested: getHapticCounts(), received: { left: pulses.left.length, right: pulses.right.length } }) },
		events: { enumerable: true, get: () => events.slice(-40).map((e) => `${e.what}${e.action ? '*' : ''}${e.hand ? `:${e.hand}` : ''}${e.n ? `:${e.n}` : ''}`) },
		layer: { enumerable: true, get: () => layerEvents.slice(-30) },
	});
	return { ready, done, report: () => report };
}
