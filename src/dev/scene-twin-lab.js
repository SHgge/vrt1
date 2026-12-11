/**
 * @file `?dev=twin-lab`: SLICE C, "the twin experiment" (src/scenes/
 * twin-lab.js) on its own (owner: xr-interaction-engineer; T-011, D-056 (4)
 * C, D-058 (3); UI_RULES J.26; dev-only, inert without the URL parameter;
 * contract in src/dev/scene-blank.js).
 *
 * The route's L3 world without the route: the dusk backdrop and the room
 * rig, the hands layer with the art's glove, the lab's tray inside the
 * reach box and its display 1.30 m away. Dashed outlines (`Dev_UiBand_*`)
 * stand where route V's L3 UI stands (the card and strip columns, the pause
 * handle), so a capture shows what the lab must stay clear of.
 *
 * Options:
 *   only=selftest    the scripted proof in the emulated XR frame (IWER: the
 *                    RIGHT controller alone for the whole main run, then a
 *                    short run with the LEFT one alone; stubbed haptic
 *                    actuators). About 35 s:
 *                      bash tools/shot.sh --timeout 180000 xr dev=twin-lab only=selftest
 *                    Mid-run captures: t1-tray, t1b-aim, t2-pull, t3-result,
 *                    t4-calm, t5-rerun, t6-skip.
 *   state=result     the finished run of `lab.skip()` (desktop captures):
 *                      bash tools/shot.sh seat dev=twin-lab state=result
 *                      bash tools/shot.sh dev=twin-lab state=result part=Twin_Tray az=0 el=58
 *   state=chips      three chips laid out, nothing pulled
 *   pull=0           the handle held back (the lesson's `setPullAllowed(false)`)
 *   seed=<n>         the first run's seed (default 20261212 in the selftest and
 *                    in captures; free play draws its own)
 *   band=0           without the outlines of the route's UI
 *   glove=standin    the layer's stand-in hand
 *   (none)           free play: the page for the headset (device check
 *                    proposed in UI_RULES J.26)
 *
 * Report (`devScene`): the selftest's checks, the lab's status, its layout
 * (degrees from E and from E - 0.10, the reach rows), its cost, the
 * programs in use, haptic counts.
 */
import * as THREE from 'three';
import * as kit from '../bio/hands-kit.js';

import { CUTAWAY, cutawaySection } from '../bio/cutaway.js';
import { EYE_Y, placeOnShell, spanMetres } from '../core/layout.js';
import { LEVEL_ENVIRONMENT, ROOM_MIST, applyEnvironment } from '../render/environment.js';
import { MARK_COLORS, markMaterial, markMesh, outlineGeometry, ringGeometry } from '../core/room-marks.js';
import { TWIN_LAB, createTwinLab } from '../scenes/twin-lab.js';
import { TWIN_MODEL, drawTwinGroup, twinEffectiveAge } from '../sim/twin-model.js';
import { WORLD_MIX_UNIFORMS, addWorldMixSink, getFadeLog, startWorldFade, whenWorldFadeIdle } from '../core/fade.js';
import { applyRoomStockLights, setBioLightPreset, setRoomMood } from '../bio/lighting.js';
import { createSceneFog, setCalmMix, setWorldMix } from '../render/fog.js';
import { getSessionState, leaveCalm } from '../core/session-state.js';
import { startCore, updateCore } from '../core/core.js';
import { createTargetPlate } from '../core/target-plate.js';
import { getHapticCounts } from '../core/haptics.js';
import { getPlacement } from '../core/placement.js';
import { startHands } from '../core/hands.js';

const round = (n, k = 1000) => Math.round(n * k) / k;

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
	/** Moves the hand so that its palm stands at a world point. */
	async function palmTo(hand, target, quat = Q_LEVEL) {
		setDevice(hand, target, quat);
		await frames(3);
		for (let i = 0; i < 2; i++) {
			const now = hands.palm(hand, new THREE.Vector3());
			if (!now) return false;
			setDevice(hand, posOf(raySpace(hand)).add(target).sub(now), quat);
			await frames(3);
		}
		return true;
	}
	async function moveBy(hand, delta, quat = Q_LEVEL) {
		setDevice(hand, posOf(raySpace(hand)).add(delta), quat);
		await frames(3);
	}
	async function setButton(hand, id, value, n = 3) {
		device(hand).updateButtonValue(id, value);
		await frames(n);
	}
	async function rest(hand) {
		device(hand).updateButtonValue('trigger', 0);
		device(hand).updateButtonValue('squeeze', 0);
		// Beside the body and low: clear of everything on the tray.
		setDevice(hand, V(hand === 'left' ? -0.42 : 0.42, 0.62, -0.05));
		await frames(3);
	}
	/** Head pitch: positive looks down. */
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
	return { pulses, V, device, posOf, stubActuators, setDevice, palmTo, moveBy, setButton, rest, lookDown, take };
}

export function startDevScene(globals, frameHooks, options) {
	const { scene, camera, renderer, player, controllers } = globals;
	const params = options.params || {};
	const query = params.query || {};
	const only = String(query.only || '')
		.split(',')
		.map((s) => s.trim());
	const opts = { selftest: only.includes('selftest'), shot: !!params.shot, state: query.state || '', seed: Number(query.seed) > 0 ? Number(query.seed) >>> 0 : 20261212, band: query.band !== '0', glove: query.glove === 'standin' ? 'standin' : 'art' };
	const started = performance.now();
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;
	const cockpit = scene.getObjectByName('Cockpit_Root');
	// Route V at L3: the student sits in the room (no console ring, no frame).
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

	const events = [];
	const hands = startHands({ renderer, scene, camera, interactions, core, createGlove: opts.glove === 'art' ? kit.createGlove : undefined });
	const programsBefore = renderer.info.programs ? renderer.info.programs.length : 0;
	const lab = createTwinLab({
		hands,
		kit,
		// The route's own cover: one world fade in the level's colour.
		cover: (swap) => whenWorldFadeIdle().then(() => startWorldFade({ onSwap: swap, color: ROOM_MIST })),
		onEvent: (e) => {
			const { type, what, ...more } = e;
			events.push(`${what}:${JSON.stringify(more)}${type === 'hands' ? '' : ' (wrong type)'}`);
			if (events.length > 120) events.shift();
		},
	});
	scene.add(lab.group);
	// A fixed seed for the proof and the captures; free play draws its own (other people on every visit).
	const firstSeed = opts.selftest || opts.shot || query.seed ? opts.seed : undefined;
	lab.enter({ seed: firstSeed, chips: opts.state === 'chips' ? { A: ['move'], B: ['move', 'fruit'] } : null, pull: query.pull !== '0' });
	if (opts.state === 'result') lab.skip();

	// Where route V's L3 UI stands (src/core/u02-layout.js BODY_UI, SECTION_UI): outlines only.
	if (opts.band) {
		const dim = markMaterial(MARK_COLORS.dim);
		dim.name = 'Dev_UiBandMaterial';
		const R = 1.7;
		for (const s of [-1, 1]) {
			const m = markMesh(outlineGeometry(spanMetres(21, R), spanMetres(14, R), spanMetres(0.15, R), spanMetres(0.6, R)), dim, `Dev_UiBand_${s < 0 ? 'Left' : 'Right'}`);
			placeOnShell(m, s * 21.4, -11.25, R);
			scene.add(m);
		}
		const ring = markMesh(ringGeometry(4.5, 0.3, R), dim, 'Dev_UiBand_Handle');
		placeOnShell(ring, -14, -21.5, R);
		scene.add(ring);
	}

	// One ray button of the present UI, where the route's reading card stands
	// at L3 (left column): the ray and the press keep working beside the tray.
	const pw = spanMetres(8, 1.25);
	const ph = spanMetres(5, 1.25);
	const plate = createTargetPlate({ name: 'UI_DevPress', width: pw, height: ph, targets: [{ id: 'UI_DevPress', x: 0, y: 0, w: pw, h: ph }] });
	placeOnShell(plate.mesh, -22, -9, 1.25);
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

	let calmS = 0;
	frameHooks.push((delta) => {
		updateCore(delta);
		// AFTER the hands layer (it runs inside updateCore).
		lab.update(delta, getSessionState().calm);
		// Free play has no calm panel to press "continue" on: the pause ends by itself.
		calmS = getSessionState().calm ? calmS + delta : 0;
		if (!opts.selftest && calmS > 4) leaveCalm('dev');
		const run = waiters.splice(0, waiters.length);
		for (let i = 0; i < run.length; i++) run[i]();
	});

	// ── Selftest (emulated XR) ───────────────────────────────────────────
	const results = [];
	let status = opts.selftest ? 'waiting' : 'off';
	const check = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
	const D = createDriver({ player, controllers, hands, shot: opts.shot });
	const { pulses, V, device, posOf, stubActuators, setDevice, palmTo, moveBy, setButton, rest, lookDown, take } = D;
	const T = TWIN_LAB.tray;
	const st = () => lab.status();
	const obj = (name) => lab.tray.getObjectByName(name);
	const chipState = (i) => st().chips[i];
	const seen = (what, from = 0) => events.slice(from).some((e) => e.indexOf(`${what}:`) === 0);
	const lastOf = (what) => {
		for (let i = events.length - 1; i >= 0; i--) if (events[i].indexOf(`${what}:`) === 0) return JSON.parse(events[i].slice(what.length + 1).replace(/ \(wrong type\)$/, ''));
		return null;
	};
	/** The tray's normal (out of the board) in the world. */
	const normal = () => V(0, 0, 1).applyQuaternion(lab.tray.getWorldQuaternion(new THREE.Quaternion()));
	const sameSet = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
	/** A recorded pulse [strength, ms, time] of one haptic row [strength, ms]. */
	const isRow = (row) => (p) => p[0] === row[0] && p[1] === row[1];
	/** What the sim draws for a seed: the truth the display is checked against. */
	function simDraw(h, seed, twin) {
		const marked = new Uint8Array(100);
		const k = drawTwinGroup(h, seed, marked, twin);
		const list = [];
		for (let i = 0; i < 100; i++) if (marked[i]) list.push(i);
		return { k, list };
	}
	/** Every finished run this proof looked at: chip numbers, counts, how it came about (bio R-1). */
	const shownRuns = [];
	const noteRun = (how) => {
		const s = lab.status();
		shownRuns.push({ how, hA: s.shown[0].h, hB: s.shown[1].h, kA: s.kA, kB: s.kB, digits: [shownCount(s.drawn.digits, 0), shownCount(s.drawn.digits, 3)], twinsDiffer: !sameSet(s.marked.A, s.marked.B) });
	};
	/** The count a three-slot digit box shows (tens, units, single), or null. */
	const shownCount = (digits, base) => (digits[base + 2] >= 0 ? digits[base + 2] : digits[base] >= 0 ? digits[base] * 10 + digits[base + 1] : null);

	/** The hand that acts in the helpers below (the main run: the right one alone). */
	let H = 'right';
	/** Takes a chip from where it lies and returns the palm's offset to it. */
	async function grabChip(i, button = 'squeeze') {
		const chip = obj(`Twin_Chip_${i}`);
		await palmTo(H, posOf(chip).add(normal().multiplyScalar(0.06)));
		const lit = hands.status().hands[H].lit;
		await setButton(H, button, 1);
		const palm = hands.palm(H, V(0, 0, 0));
		return { lit, held: hands.holderOf(`Twin_Chip_${i}`) === H, offset: palm ? posOf(chip).sub(palm) : V(0, 0, 0) };
	}
	/** Carries the held chip to a slot and lets go there. */
	async function dropAt(slotId, offset, button = 'squeeze') {
		await palmTo(H, posOf(obj(slotId)).sub(offset));
		const zone = hands.status().hands[H].zone;
		await setButton(H, button, 0, 2);
		return zone;
	}
	async function place(i, slotId, quat = undefined) {
		const g = await grabChip(i);
		let offset = g.offset;
		if (quat) {
			// The wrist turns with the chip in the hand: the chip turns with it.
			await moveBy(H, V(0, 0.06, 0), quat);
			offset = posOf(obj(`Twin_Chip_${i}`)).sub(hands.palm(H, V(0, 0, 0)));
		}
		await palmTo(H, posOf(obj(slotId)).sub(offset), quat);
		const zone = hands.status().hands[H].zone;
		const turnedDeg = (obj(`Twin_Chip_${i}`).quaternion.angleTo(new THREE.Quaternion()) * 180) / Math.PI;
		await setButton(H, 'squeeze', 0, 2);
		const ok = await until(() => chipState(i).slot === slotId && chipState(i).state === 'idle', 3);
		return { ...g, zone, ok, turnedDeg, flatDeg: (obj(`Twin_Chip_${i}`).quaternion.angleTo(new THREE.Quaternion()) * 180) / Math.PI };
	}
	/** The palm at the handle, the trigger closed. */
	async function grabHandle() {
		const knob = obj('Twin_Handle');
		await palmTo(H, posOf(knob).add(normal().multiplyScalar(T.rail.grabAboveM + 0.07)));
		const lit = hands.status().hands[H].lit;
		await setButton(H, 'trigger', 1);
		return { lit, held: lab.held === H };
	}
	/** Moves the holding hand along the rail and waits until the age has followed. */
	async function pullBy(metres) {
		await moveBy(H, V(metres, 0, 0));
		let last = -1;
		await until(() => {
			const now = st().t;
			const still = now === last;
			last = now;
			return still;
		}, 5);
	}
	/** The two sections as they are drawn now: the lever's age, each twin's
	 *  effective age, the art's own age parameter and its open channel at the throat. */
	function sample() {
		const s = st();
		return {
			age: s.age,
			twins: s.shown.map((x, i) => ({ h: x.h, effective: x.effectiveAge, section: x.sectionAge, want: round(twinEffectiveAge(x.h, s.age)), throatR: round(cutawaySection(CUTAWAY.throat, lab.sections[i].params, {}).r, 10000) })),
		};
	}

	async function run() {
		status = 'running';
		await until(() => controllers.left && controllers.right && getPlacement().placed && getPlacement().phase === 'idle', 10);
		await frames(10);
		stubActuators();
		// ONE HAND: the left controller is away for the whole run.
		device('left').connected = false;
		await until(() => !hands.status().hands.left.tracked, 3);
		await rest('right');
		lookDown(50);
		await frames(6);

		// 0 The start: tray and display at 15, nothing marked, no count; layout and reach.
		const s0 = st();
		const lay = lab.layoutReport();
		check('start: phase setup, age 15 on both sections, six chips in the pool, no mark, no count, the age digits read 15', s0.phase === 'setup' && s0.shown.every((x) => x.sectionAge === 15) && s0.chips.every((c) => c.slot === null && c.state === 'idle') && s0.drawn.tiles === 0 && s0.drawn.inkedFigures === 0 && sameSet(s0.drawn.digits, [-1, -1, -1, -1, -1, -1, 1, 5]) && !lab.marks.visible, { phase: s0.phase, digits: s0.drawn.digits, shown: s0.shown });
		check('reach: every chip place, every slot and both ends of the rail inside the PALM box of UI-70 for the eye at E and at E - 0.10 (no slack used)', lay.reachOk && lay.reach.length === 14, lay.reach.filter((r) => !r.ok));
		const low = (row) => Math.min(row.fromE.elev[0], row.fromLow.elev[0]);
		// Route V at L3: the card band's top is -4.25. Its bottom row (the pause
		// handle, its label, the Skip chip: |yaw| <= 26.5) has its lowest edge
		// at -23.75 from E and at -20.6 from E - 0.10 (COMPUTED at 1.70 m).
		const under = lay.rows.trayFarEdge.filter((p) => Math.abs(p.yaw) <= 26.5);
		const edgeE = Math.max(...under.map((p) => p.fromE));
		const edgeLow = Math.max(...under.map((p) => p.fromLow));
		check('layout: the display stands wholly above the route\'s L3 UI band (its lowest point at least 1 degree above -4.25); the tray\'s far edge stays at least 2 degrees under the route\'s bottom row of controls, from E and from E - 0.10', low(lay.rows.sectionA) >= -3.25 && low(lay.rows.sectionB) >= -3.25 && low(lay.rows.gridA) > 0 && under.length >= 8 && edgeE <= -25.75 && edgeLow <= -22.6, { sectionA: lay.rows.sectionA, gridA: lay.rows.gridA, trayFarEdge: { fromE: edgeE, fromLow: edgeLow }, tray: lay.rows.tray });

		// 1 Chips into slots by hand: move -> B, fruit -> B, move -> A.
		const e1 = events.length;
		const p1 = await place(0, 'Twin_Slot_B0');
		check('chip: the hand beside a pool chip lights it, the grip takes it, the carried chip lights the slot, let go: it snaps in', p1.lit === 'Twin_Chip_0' && p1.held && p1.zone === 'Twin_Slot_B0' && p1.ok && posOf(obj('Twin_Chip_0')).distanceTo(posOf(obj('Twin_Slot_B0'))) < 0.002, { lit: p1.lit, zone: p1.zone, mm: round(posOf(obj('Twin_Chip_0')).distanceTo(posOf(obj('Twin_Slot_B0'))) * 1000, 10) });
		const p2 = await place(4, 'Twin_Slot_B1', new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 5));
		check('chip: carried with a turned wrist (36 degrees) it turns with the hand; in the slot it lies flat and upright again', p2.ok && p2.turnedDeg > 30 && p2.flatDeg < 0.5, { turnedDeg: round(p2.turnedDeg, 10), flatDeg: round(p2.flatDeg, 100) });
		const p3 = await place(1, 'Twin_Slot_A0');
		const s1 = st();
		check('chips: three placed (twin A: move; twin B: move, fruit), events chip-placed with the twin and both counts; the arteries do not change before the pull', p2.ok && p3.ok && s1.hA === 1 && s1.hB === 2 && lab.placed === 3 && events.slice(e1).filter((e) => e.indexOf('chip-placed:') === 0).length === 3 && lastOf('chip-placed').twin === 'A' && lastOf('chip-placed').hA === 1 && lastOf('chip-placed').action === true && s1.shown.every((x) => x.sectionAge === 15), { hA: s1.hA, hB: s1.hB, last: lastOf('chip-placed') });
		const hapticPlaced = pulses.right.filter(isRow(TWIN_LAB.haptics.placed)).length;
		check('haptics: one tick per chip in its slot, in the hand that placed it', hapticPlaced === 3, { ticks: hapticPlaced });
		await rest('right');
		await take('t1-tray');

		// 2 A second chip of a habit the twin has: the slot does not light, the chip goes home.
		const g2 = await grabChip(5);
		const z2 = await dropAt('Twin_Slot_B2', g2.offset);
		const homed2 = await until(() => chipState(5).slot === null && chipState(5).state === 'idle', 4);
		check('one of each: twin B has fruit; a second fruit chip lights no slot, is refused and eases back to its pool place', g2.held && z2 === null && homed2 && seen('chip-refused', e1) && lastOf('chip-refused').twin === 'B' && st().hB === 2, { zone: z2, refused: lastOf('chip-refused') });

		// 3 Take one back: out of twin A's slot, let go beside the tray: it eases home.
		const e3 = events.length;
		const g3 = await grabChip(1);
		const removedAtGrab = st().hA === 0 && seen('chip-removed', e3);
		// Towards the student, clear of every slot as seen from the eye: no mark, so it goes home.
		await moveBy('right', V(0.03, 0.03, 0.15));
		const mark3 = obj('Twin_SlotMark_right').visible;
		await setButton('right', 'squeeze', 0, 2);
		const homed3 = await until(() => chipState(1).slot === null && chipState(1).state === 'idle', 4);
		const home3 = posOf(obj('Twin_Chip_1')).distanceTo(lab.tray.localToWorld(V(T.poolX[1], T.rowY.pool, 0.0053)));
		check('take back: a chip taken out of its slot is removed at once (event, twin A back to no habit); carried away from the slots (no corner mark) and let go, it eases to its pool place', g3.held && removedAtGrab && !mark3 && homed3 && home3 < 0.002 && st().slots[0].chip === null, { hA: st().hA, mark: mark3, mm: round(home3 * 1000, 10) });

		// 3b AIMED LET-GO: no stretch to the far row. The chip is held 14 cm in
		// front of a slot, on the line from the seat eye to it; let go, it glides in.
		const e3b = events.length;
		const g3b = await grabChip(1);
		const slotA1 = posOf(obj('Twin_Slot_A1'));
		const over = slotA1.clone().add(V(0, EYE_Y, 0).sub(slotA1).normalize().multiplyScalar(0.14));
		await palmTo('right', over.clone().sub(g3b.offset));
		await frames(4);
		const aim3b = st().aimed.right;
		const zone3b = hands.status().hands.right.zone;
		const mark3b = obj('Twin_SlotMark_right').visible;
		await take('t1b-aim');
		await setButton('right', 'squeeze', 0, 2);
		const glided = await until(() => chipState(1).slot === 'Twin_Slot_A1' && chipState(1).state === 'idle', 3);
		const gap3b = posOf(obj('Twin_Chip_1')).distanceTo(slotA1);
		check('aimed let-go: a chip held 14 cm in front of a slot, covering it as seen from the seat eye, marks that slot (no zone of the layer is lit); let go, it glides in and counts', g3b.held && aim3b === 'Twin_Slot_A1' && zone3b === null && mark3b && glided && gap3b < 0.002 && st().hA === 1 && seen('chip-placed', e3b) && !obj('Twin_SlotMark_right').visible, { aim: aim3b, zone: zone3b, mark: mark3b, glided, mm: round(gap3b * 1000, 10) });
		// ... and taken out again by POINTING at it from beside the body: it comes to the hand.
		const e3c = events.length;
		await rest('right');
		const from3c = V(0.28, 1.02, 0.02);
		setDevice('right', from3c, new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(from3c, posOf(obj('Twin_Chip_1')), V(0, 1, 0))));
		await frames(5);
		const lit3c = hands.status().hands.right;
		device('right').updateButtonValue('trigger', 1);
		const flying = await until(() => chipState(1).state === 'pull', 2);
		await frames(2);
		const removedAtPull = st().hA === 0 && seen('chip-removed', e3c);
		const arrived3c = await until(() => hands.holderOf('Twin_Chip_1') === 'right', 3);
		await setButton('right', 'trigger', 0, 2);
		const homed3c = await until(() => chipState(1).slot === null && chipState(1).state === 'idle', 4);
		const home3c = posOf(obj('Twin_Chip_1')).distanceTo(lab.tray.localToWorld(V(T.poolX[1], T.rowY.pool, 0.0053)));
		check('pointing: a chip in a slot lights from afar, a press brings it to the hand and it is removed as it leaves; let go clear of the slots it eases to its POOL place (the slot was its place only while it lay there)', lit3c.lit === 'Twin_Chip_1' && lit3c.litHow === 'pull' && flying && removedAtPull && arrived3c && homed3c && home3c < 0.002 && st().hA === 0 && st().slots[1].chip === null, { lit: lit3c.lit, how: lit3c.litHow, removedAtPull, mm: round(home3c * 1000, 10), hA: st().hA });

		// 3d A QUICK RE-GRAB while a chip still snaps into its slot (0.2 s) must not cost the slot.
		const g3d = await grabChip(3);
		await palmTo('right', posOf(obj('Twin_Slot_A2')).sub(g3d.offset));
		device('right').updateButtonValue('squeeze', 0);
		await frames(2);
		const easing = chipState(3).state;
		device('right').updateButtonValue('squeeze', 1);
		await frames(3);
		const again = hands.holderOf('Twin_Chip_3') === 'right';
		await setButton('right', 'squeeze', 0, 2);
		const in3d = await until(() => chipState(3).slot === 'Twin_Slot_A2' && chipState(3).state === 'idle', 3);
		const zone3d = hands.status().zones.find((z) => z.id === 'Twin_Slot_A2');
		check('quick re-grab: a chip taken again while it still snaps into a slot, and let go there once more, lies in that slot and counts (the tray keeps its own record of the slots)', g3d.held && easing === 'dock' && again && in3d && st().hA === 1 && st().slots[2].chip === 'Twin_Chip_3', { easing, again, in3d, layerZoneHolds: zone3d ? zone3d.holds : null });
		// Out again, towards the student: twin A is empty for the next steps.
		await grabChip(3);
		await moveBy('right', V(0.03, 0.03, 0.15));
		await setButton('right', 'squeeze', 0, 2);
		const out3d = await until(() => chipState(3).slot === null && chipState(3).state === 'idle', 4);
		// ... and the same slot still takes a chip afterwards.
		const p3d = await place(3, 'Twin_Slot_A2');
		await grabChip(3);
		await moveBy('right', V(0.03, 0.03, 0.15));
		await setButton('right', 'squeeze', 0, 2);
		const out3e = await until(() => chipState(3).slot === null && chipState(3).state === 'idle', 4);
		check('quick re-grab: afterwards the same slot gives its chip back and takes one again', out3d && p3d.ok && out3e && st().hA === 0, { out3d, placed: p3d.ok, zone: p3d.zone, out3e });

		// 4 The clamped chips cannot be taken.
		const e4 = events.length;
		const family = lab.tray.localToWorld(V(T.header.familyX, T.rowY.header, 0.006));
		await palmTo('right', family.clone().add(normal().multiplyScalar(0.045)));
		const lit4 = hands.status().hands.right.lit;
		await setButton('right', 'squeeze', 1);
		const held4 = hands.heldBy('right');
		const marked4 = lab.tray.getObjectByName('Twin_LockMark').visible;
		await moveBy('right', V(0.04, 0.05, 0));
		await setButton('right', 'squeeze', 0);
		check('clamped: a hand that closes at the family chip takes nothing (it is no grabbable, nothing lights); the try is marked and reported', lit4 === null && held4 === null && marked4 && seen('locked-try', e4) && lastOf('locked-try').chip === 'family' && lastOf('locked-try').twin === 'A' && st().counts.lockedTries === 1, { lit: lit4, held: held4, event: lastOf('locked-try') });

		// 5 THE PULL: the lesson may hold the handle back; a short stretch starts nothing; then it drives both arteries.
		const e5 = events.length;
		lab.setPullAllowed(false);
		await palmTo('right', posOf(obj('Twin_Handle')).add(normal().multiplyScalar(T.rail.grabAboveM + 0.07)));
		const litBack = hands.status().hands.right.lit;
		await setButton('right', 'trigger', 1);
		const heldBack = lab.held === null && obj('Twin_HandleLock').visible;
		await setButton('right', 'trigger', 0);
		lab.setPullAllowed(true);
		check('lesson lock: while setPullAllowed(false) the handle lights for nobody and cannot be taken (a block stands on the rail); allowed again, the block is gone', litBack === null && heldBack && !obj('Twin_HandleLock').visible && lab.pullAllowed, { lit: litBack, heldBack });
		const h5 = await grabHandle();
		const before5 = st();
		// A short stretch (1.5 cm) and let go: nothing has started.
		await moveBy('right', V(0.015, 0, 0));
		await frames(10);
		const moved5 = st().knobT > 0.02 && st().phase === 'setup';
		await setButton('right', 'trigger', 0);
		const back5 = await until(() => st().knobT === 0, 2);
		check('handle: the hand beside the handle lights it, the trigger takes it; a short stretch of travel and letting go start nothing (the handle is home again, the chips free, age 15)', h5.lit === 'Twin_Handle' && h5.held && before5.phase === 'setup' && moved5 && back5 && st().phase === 'setup' && st().age === 15 && !seen('pull-start', e5), { lit: h5.lit, moved5, back5, phase: st().phase });
		await grabHandle();
		lookDown(-6);
		const samples = [sample()];
		await pullBy(0.06);
		samples.push(sample());
		const started5 = st().phase === 'pull' && seen('pull-start', e5) && lastOf('pull-start').action === true;
		await pullBy(0.06);
		samples.push(sample());
		// Forward only: the hand goes back 5 cm, nothing runs back.
		const ageBeforeBack = st().age;
		await moveBy('right', V(-0.05, 0, 0));
		await frames(12);
		const ageAfterBack = st().age;
		await moveBy('right', V(0.05, 0, 0));
		await take('t2-pull');
		check('pull: a deliberate stretch of travel along the rail starts the pull (event pull-start, the student\'s act)', started5, { phase: st().phase, start: lastOf('pull-start') });
		check('pull: forward only - the hand moved 5 cm back and the age stayed', ageAfterBack === ageBeforeBack && ageBeforeBack > 30, { before: ageBeforeBack, after: ageAfterBack });
		const mid5 = st();
		check('pull: no count and no mark before the end (the count digits dark, no tile, no dark figure)', mid5.kA === null && mid5.kB === null && mid5.drawn.tiles === 0 && mid5.drawn.inkedFigures === 0 && mid5.drawn.digits.slice(0, 6).every((d) => d === -1) && mid5.drawn.digits[6] >= 1, mid5.drawn);

		// 6 CALM in the middle of the pull: everything freezes, the handle is let go and keeps its progress.
		await setButton('right', 'a-button', 1);
		await setButton('right', 'a-button', 0);
		const calm6 = await until(() => getSessionState().calm, 2);
		const age6 = st().age;
		await moveBy('right', V(0.08, 0, 0));
		await frames(20);
		const s6 = st();
		check('calm: the thumb button pauses; the handle is let go, the age is frozen though the hand moved on, nothing can be taken', calm6 && s6.held === null && s6.age === age6 && s6.frozen && s6.phase === 'pull' && hands.status().hands.right.lit === null, { age: s6.age, held: s6.held });
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		await setButton('right', 'trigger', 0);
		await frames(6);
		check('calm: after "continue" the run is where it was (UI-22: a pause, not a reset)', st().age === age6 && st().phase === 'pull', { age: st().age });
		// The chips are locked while a run is on its way (the handle is free now: the same hand tries).
		await palmTo('right', posOf(obj('Twin_Chip_5')).add(normal().multiplyScalar(0.06)));
		const lit6 = hands.status().hands.right.lit;
		await setButton('right', 'squeeze', 1);
		const held6 = hands.heldBy('right');
		await setButton('right', 'squeeze', 0);
		check('pull: once the pull has started the chips are locked until the result (none lights, none can be taken)', lit6 === null && held6 === null && st().phase === 'pull' && st().hB === 2, { lit: lit6, held: held6 });

		// 7 Take the handle again and go on to the end; the sections follow the sim at every sample.
		await grabHandle();
		for (let i = 0; i < 3; i++) {
			await pullBy(0.06);
			samples.push(sample());
		}
		await pullBy(0.08);
		samples.push(sample());
		const okAges = samples.every((s) => s.twins.every((x) => Math.abs(x.section - x.want) < 0.002 && Math.abs(x.effective - x.want) < 0.002));
		// Twin B has two chips, twin A none: B's wall is the younger one at every age after 15, its channel never narrower.
		const younger = samples.every((s, i) => (i === 0 ? s.twins[0].section === 15 && s.twins[1].section === 15 : s.twins[1].section < s.twins[0].section) && s.twins[1].throatR >= s.twins[0].throatR);
		const rising = samples.every((s, i) => i === 0 || (s.age >= samples[i - 1].age && s.twins[0].section >= samples[i - 1].twins[0].section));
		check('pull: both sections are driven by twinEffectiveAge(h, age) as the handle moves (the art\'s own age parameter at every sample)', okAges && rising && samples.length === 7, samples.map((s) => [s.age, s.twins[0].section, s.twins[1].section]));
		check('pull: the twin with more chips (B, 2) shows the younger wall at every age after 15 and never the narrower channel; at 65 the channels differ (direction)', younger && samples[samples.length - 1].twins[1].throatR > samples[samples.length - 1].twins[0].throatR, samples.map((s) => [s.twins[0].throatR, s.twins[1].throatR]));
		const done7 = await until(() => st().phase === 'result', 4);
		const s7 = st();
		const want7 = [simDraw(0, s7.seed, 0), simDraw(2, s7.seed, 1)];
		const tens = pulses.right.filter(isRow(TWIN_LAB.haptics.decade)).length;
		const stops = pulses.right.filter(isRow(TWIN_LAB.haptics.stop)).length;
		check('end: at 65 the handle is let go, pull-done then result follow; the hand felt a tick at 25, 35, 45, 55 and the stop', done7 && s7.age === 65 && s7.held === null && seen('pull-done', e5) && seen('result', e5) && events.findIndex((e) => e.indexOf('pull-done:') === 0) < events.findIndex((e) => e.indexOf('result:') === 0) && tens === 4 && stops === 1, { age: s7.age, tens, stops, done: lastOf('pull-done') });
		check('result: the counts appear only now and equal the sim\'s draw for the run\'s seed (k and WHO), for h = 0 and h = 2', s7.kA === want7[0].k && s7.kB === want7[1].k && sameSet(s7.marked.A, want7[0].list) && sameSet(s7.marked.B, want7[1].list) && lab.result.kA === s7.kA && lab.result.kB === s7.kB && lab.result.hA === 0 && lab.result.hB === 2 && lab.result.runs === 1, { seed: s7.seed, kA: s7.kA, kB: s7.kB, sim: [want7[0].k, want7[1].k] });
		check('result: drawn digits show the two counts; each marked person has a tile (shape) and a dark figure (tone); one legend figure beside each count', shownCount(s7.drawn.digits, 0) === s7.kA && shownCount(s7.drawn.digits, 3) === s7.kB && s7.drawn.tiles === s7.kA + s7.kB + 2 && s7.drawn.inkedFigures === s7.kA + s7.kB && s7.drawn.digits[6] === 6 && s7.drawn.digits[7] === 5, s7.drawn);
		check('result: compare is the sim\'s (twin B against twin A: fewer, smaller), authored not published (0 against 2 habits); the run\'s speed is reported', lab.result.compare.events === 'fewer' && lab.result.compare.deposit === 'smaller' && lab.result.compare.published === false && lab.result.seconds >= TWIN_LAB.pull.minS - 0.2 && lab.result.yearsPerSecond <= 50 / TWIN_LAB.pull.minS + 2, { ...lab.result });
		lookDown(-9);
		const home7 = await until(() => st().knobT === 0, 3);
		check('result: the handle eases home by itself; the display keeps the result', home7 && st().phase === 'result' && st().shown[0].sectionAge === 65, { knobT: st().knobT });
		await rest('right');
		await take('t3-result');
		noteRun('pull');

		// 7b The result names WHICH chips each twin had (the lesson tells identical chips from the same number of other chips).
		const r7 = lab.result;
		const ev7 = lastOf('result');
		check('result: the result object and the `result` event carry the chip SETS of both twins beside hA / hB (habit names in the sim\'s order, and as masks); here: not identical, not a rerun', sameSet(r7.chipsA, []) && sameSet(r7.chipsB, ['move', 'fruit']) && r7.maskA === 0 && r7.maskB === 5 && r7.sameChips === false && r7.unchanged === false && !!ev7 && sameSet(ev7.chipsA, []) && sameSet(ev7.chipsB, ['move', 'fruit']) && ev7.maskA === 0 && ev7.maskB === 5 && ev7.hA === 0 && ev7.hB === 2 && ev7.sameChips === false && ev7.unchanged === false, { result: { chipsA: r7.chipsA, chipsB: r7.chipsB, maskA: r7.maskA, maskB: r7.maskB, sameChips: r7.sameChips, unchanged: r7.unchanged }, event: ev7 });

		// 7c THE MARKS STAND STILL (bio R-1, F-242): only the student's next run redraws them.
		const resultEvents = () => events.filter((e) => e.indexOf('result:') === 0).length;
		const n7 = resultEvents();
		const sameRun = (s) => sameSet(s.marked.A, s7.marked.A) && sameSet(s.marked.B, s7.marked.B) && s.seed === s7.seed && s.runs === s7.runs && s.kA === s7.kA && s.kB === s7.kB && s.phase === 'result' && s.drawn.tiles === s7.drawn.tiles && shownCount(s.drawn.digits, 0) === s7.kA && shownCount(s.drawn.digits, 3) === s7.kB;
		await frames(90);
		const idle7 = sameRun(st());
		const keptPlain = lab.skip();
		const keptKeep = lab.skip({ keep: true });
		await frames(3);
		check('still: the marks never re-shuffle by themselves - not while the result stands (90 idle frames, the handle eased home), not by skip() or skip({ keep }) over a shown result: the same people, the same seed, the same run, no second `result` event, the result still the student\'s own', idle7 && keptPlain === true && keptKeep === true && sameRun(st()) && resultEvents() === n7 && lab.result.skipped === false && lab.result.runs === 1, { idle: idle7, afterSkip: sameRun(st()), resultEvents: [n7, resultEvents()], seed: [s7.seed, st().seed] });

		// 8 CALM with a chip in the hand: let go, and back on its pool place under the complete glass.
		lookDown(50);
		const g8 = await grabChip(3);
		await moveBy('right', V(0.02, 0.1, 0.03));
		await setButton('right', 'a-button', 1);
		await setButton('right', 'a-button', 0);
		await until(() => getSessionState().calm, 2);
		const glass = await until(() => WORLD_MIX_UNIFORMS.uCalmGlass.value >= 1, 3);
		await frames(4);
		const home8 = posOf(obj('Twin_Chip_3')).distanceTo(lab.tray.localToWorld(V(T.poolX[3], T.rowY.pool, 0.0053)));
		check('calm: a held chip is let go and, under the complete glass, lies on its pool place again', g8.held && glass && hands.holderOf('Twin_Chip_3') === null && home8 < 0.002 && chipState(3).state === 'idle' && st().phase === 'result', { mm: round(home8 * 1000, 10), state: chipState(3).state });
		await take('t4-calm');
		const inCalm8 = sameRun(st());
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		await setButton('right', 'squeeze', 0);
		await frames(8);
		check('still: a pause and its end redraw nothing (the same people marked in the calm state and after "continue")', inCalm8 && sameRun(st()) && resultEvents() === n7, { inCalm: inCalm8, after: sameRun(st()) });

		// 9 AGAIN by the handle: taking it changes nothing; a deliberate stretch resets under ONE cover and the pull goes on.
		const e9 = events.length;
		const fades9 = getFadeLog().filter((f) => f.event === 'swap').length;
		await grabHandle();
		await frames(6);
		const stillResult = st().phase === 'result' && st().drawn.tiles > 0 && st().shown[0].sectionAge === 65;
		lookDown(-9);
		await moveBy('right', V(0.04, 0, 0));
		// Between the covered swap and the end of the fade: everything is at its start.
		const swapped9 = await until(() => st().phase === 'reset' && st().shown.every((x) => x.sectionAge === 15) && st().drawn.tiles === 0, 3);
		const s9 = st();
		const started9 = await until(() => st().phase === 'pull', 4);
		check('again: taking the handle after a result changes nothing; a deliberate stretch of travel resets under ONE covered swap (the arteries 15 again, marks and counts gone, the chips stay) and the same pull goes on', stillResult && swapped9 && started9 && seen('rerun', e9) && lastOf('rerun').by === 'handle' && getFadeLog().filter((f) => f.event === 'swap').length === fades9 + 1 && s9.drawn.inkedFigures === 0 && s9.kA === null && s9.hA === 0 && s9.hB === 2 && s9.drawn.digits[6] === 1 && s9.drawn.digits[7] === 5, { stillResult, swapped9, started9, rerun: lastOf('rerun'), drawn: s9.drawn });
		for (let i = 0; i < 5; i++) await pullBy(0.065);
		const done9 = await until(() => st().phase === 'result', 5);
		const s10 = st();
		const want9 = [simDraw(0, s10.seed, 0), simDraw(2, s10.seed, 1)];
		check('again: the second run has a NEW seed and marks other people; its counts equal the sim\'s draw for that seed; the result says that the chips were unchanged', done9 && s10.seed !== s7.seed && s10.runs === 2 && s10.kA === want9[0].k && s10.kB === want9[1].k && sameSet(s10.marked.A, want9[0].list) && sameSet(s10.marked.B, want9[1].list) && !(sameSet(s10.marked.A, s7.marked.A) && sameSet(s10.marked.B, s7.marked.B)) && lab.result.unchanged === true && lastOf('result').unchanged === true && lab.result.maskA === 0 && lab.result.maskB === 5 && resultEvents() === n7 + 1, { seeds: [s7.seed, s10.seed], first: [s7.kA, s7.kB], second: [s10.kA, s10.kB], unchanged: lab.result.unchanged });
		noteRun('rerun, same chips');
		await setButton('right', 'trigger', 0);
		await rest('right');
		await take('t5-rerun');

		// 10 AGAIN by changing a chip: the result no longer matches the tray.
		lookDown(50);
		await until(() => st().knobT === 0, 3);
		const e10 = events.length;
		const p10 = await place(2, 'Twin_Slot_A0');
		const reset10 = await until(() => st().phase === 'setup', 4);
		check('again: a chip changed after a result starts the next run by itself (cover, reset), with the new chip counted', p10.ok && reset10 && lastOf('rerun').by === 'chip' && seen('rerun', e10) && st().hA === 1 && st().shown[0].h === 1 && st().shown.every((x) => x.sectionAge === 15), { rerun: lastOf('rerun'), hA: st().hA });

		// 10b The ray UI beside the tray: a hand away from the tray aims at a far button and presses it.
		const u0 = uiPresses;
		const from = V(0.36, 0.72, -0.05);
		setDevice('right', from, new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(from, posOf(plate.mesh), V(0, 1, 0))));
		await frames(5);
		const ptr = interactions.getPointer(controllers.right.raySpace);
		const hover10 = !!ptr.hover && ptr.hover.id === 'UI_DevPress' && ptr.suppressed === 0;
		await setButton('right', 'trigger', 1);
		await setButton('right', 'trigger', 0);
		check('ray UI: with the lab up, a hand beside the body still aims at a far button and presses it (nothing of the lab took the trigger)', hover10 && uiPresses === u0 + 1 && st().phase === 'setup' && hands.heldBy('right') === null, { hover: hover10, presses: uiPresses - u0, lit: hands.status().hands.right.lit });

		// 11 ONE HAND did all of it.
		check('one hand: everything above was done with the right hand alone (the left controller was away)', !hands.status().hands.left.tracked && st().runs === 2, hands.status().hands.left);

		// 12 SKIP: a finished run at once. No result stands (the chip change reset the run): with the chips as they lie.
		const kept = lab.skip({ keep: true });
		await frames(3);
		const s11 = st();
		check('skip({ keep }): no result stood, so a finished run with the chips that lie in the slots (twin A noSmoke; twin B move, fruit), counts from the sim for a new seed; the chip sets say so', kept && s11.phase === 'result' && s11.hA === 1 && s11.hB === 2 && s11.kA === simDraw(1, s11.seed, 0).k && s11.kB === simDraw(2, s11.seed, 1).k && s11.runs === 3 && s11.shown[0].sectionAge === 60 && s11.shown[1].sectionAge === 55 && sameSet(lab.result.chipsA, ['noSmoke']) && sameSet(lab.result.chipsB, ['move', 'fruit']) && lab.result.unchanged === false && lab.result.skipped === true, { hA: s11.hA, hB: s11.hB, k: [s11.kA, s11.kB], ages: s11.shown.map((x) => x.sectionAge), chipsA: lab.result.chipsA });
		noteRun('skip, kept chips');
		// A plain skip() over that result keeps it; `fresh` asks for a new run with the default chips.
		const again12 = lab.skip();
		await frames(2);
		const kept12 = again12 === true && st().seed === s11.seed && st().hA === 1 && sameSet(st().marked.A, s11.marked.A);
		const skipped = lab.skip({ fresh: true });
		await frames(4);
		const s12 = st();
		const want12 = [simDraw(0, s12.seed, 0), simDraw(3, s12.seed, 1)];
		check('skip: over a shown result a plain skip() keeps it; skip({ fresh }) gives a finished run with the default chips (twin A none, twin B all three: the published contrast), counts from the sim, the handle home', kept12 && skipped && s12.phase === 'result' && s12.hA === 0 && s12.hB === 3 && s12.kA === want12[0].k && s12.kB === want12[1].k && s12.seed !== s11.seed && lab.result.compare.published === true && lab.result.skipped === true && lab.result.maskA === 0 && lab.result.maskB === 7 && s12.shown[0].sectionAge === 65 && s12.shown[1].sectionAge === 50 && s12.knobT === 0 && s12.chips.filter((c) => c.slot).length === 3 && lab.done, { kept12, hB: s12.hB, k: [s12.kA, s12.kB], ages: s12.shown.map((x) => x.sectionAge) });
		noteRun('skip, default chips');
		lookDown(-9);
		await frames(6);
		await take('t6-skip');

		// 13 LEAVE and ENTER again.
		lab.leave();
		await frames(3);
		const gone = !lab.group.visible && !lab.active && !hands.getGrabbable('Twin_Handle') && !hands.getGrabbable('Twin_Chip_0') && hands.status().zones.length === 0;
		lab.enter({ seed: opts.seed, keep: true });
		await frames(3);
		const back = st();
		check('leave / enter: leave() hides everything and registers nothing with the layer; enter({ keep }) brings the tray back with its chips, at 15', gone && back.phase === 'setup' && back.hB === 3 && back.runs === 4 && back.shown.every((x) => x.sectionAge === 15) && hands.status().zones.length === 6, { gone, phase: back.phase, hB: back.hB });

		// 13b The SAME NUMBER of chips is not the same chips: the result tells the two apart (TWIN.fbr.5 / TWIN.fbr.6).
		lab.leave();
		lab.enter({ seed: opts.seed + 7, chips: { A: ['move'], B: ['fruit'] } });
		lab.skip({ keep: true });
		await frames(3);
		const other = { ...lab.result, event: lastOf('result') };
		noteRun('one chip each, different');
		lab.leave();
		lab.enter({ seed: opts.seed + 8, chips: { A: ['move'], B: ['move'] } });
		lab.skip({ keep: true });
		await frames(3);
		const ident = { ...lab.result, event: lastOf('result') };
		const identMarks = st().marked;
		noteRun('one chip each, identical');
		check('chip sets: one chip each but different ones (move against fruit) is hA = hB with sameChips false; identical chips (move, move) is sameChips true, with OTHER people marked in the two groups', other.hA === 1 && other.hB === 1 && other.sameChips === false && other.maskA === 1 && other.maskB === 4 && sameSet(other.chipsA, ['move']) && sameSet(other.chipsB, ['fruit']) && other.event.sameChips === false && ident.hA === 1 && ident.hB === 1 && ident.sameChips === true && ident.maskA === 1 && ident.maskB === 1 && ident.event.sameChips === true && sameSet(ident.event.chipsA, ['move']) && sameSet(ident.event.chipsB, ['move']) && !sameSet(identMarks.A, identMarks.B), { other: { chipsA: other.chipsA, chipsB: other.chipsB, sameChips: other.sameChips, k: [other.kA, other.kB] }, identical: { chipsA: ident.chipsA, chipsB: ident.chipsB, sameChips: ident.sameChips, k: [ident.kA, ident.kB] } });
		// skip() without a result on the display lays the DEFAULT chips, whatever lies in the slots.
		lab.leave();
		lab.enter({ seed: opts.seed + 9, chips: { A: ['move'], B: ['fruit'] } });
		lab.skip();
		await frames(3);
		check('skip(): with no result on the display it shows the default chips (twin A none, twin B all three), whatever lay in the slots', st().phase === 'result' && lab.result.maskA === 0 && lab.result.maskB === 7 && lab.result.skipped === true && st().chips.filter((c) => c.slot).length === 3, { maskA: lab.result.maskA, maskB: lab.result.maskB });
		noteRun('skip from the start');
		device('left').connected = true;
		await until(() => hands.status().hands.left.tracked, 4);
		await rest('left');
		await rest('right');

		// 14 THE LEFT HAND ALONE: a fresh tray, one chip into twin B (across the body), one whole pull.
		device('right').connected = false;
		await until(() => !hands.status().hands.right.tracked, 3);
		H = 'left';
		lab.leave();
		lab.enter({ seed: opts.seed + 1 });
		lookDown(50);
		await frames(4);
		const eL = events.length;
		const pL = await place(4, 'Twin_Slot_B0');
		const hL = await grabHandle();
		lookDown(-6);
		for (let i = 0; i < 5; i++) await pullBy(0.065);
		const doneL = await until(() => st().phase === 'result', 5);
		const sL = st();
		await setButton('left', 'trigger', 0);
		check('left hand alone: with the right controller away the left hand places a chip into twin B (across the body), takes the handle and pulls to the result (left to right, as for the right hand)', pL.ok && pL.lit === 'Twin_Chip_4' && hL.lit === 'Twin_Handle' && hL.held && doneL && sL.hA === 0 && sL.hB === 1 && sL.kA === simDraw(0, sL.seed, 0).k && sL.kB === simDraw(1, sL.seed, 1).k && lastOf('pull-done').hand === 'left' && seen('result', eL) && !hands.status().hands.right.tracked, { placed: pL.ok, handle: hL, phase: sL.phase, k: [sL.kA, sL.kB], pullDone: lastOf('pull-done') });
		noteRun('pull, left hand');
		device('right').connected = true;
		await until(() => hands.status().hands.right.tracked, 4);
		H = 'right';
		await rest('left');
		await rest('right');

		// 15 R-1 (D-059): what this proof SHOWED. The counts are the sim's fixed
		// ones; a reversed or tied picture of unequal chips cannot stand.
		const fixed = Array.isArray(TWIN_MODEL.counts) ? TWIN_MODEL.counts : null;
		const wrong = shownRuns.filter((r) => !fixed || r.kA !== fixed[r.hA] || r.kB !== fixed[r.hB] || r.digits[0] !== r.kA || r.digits[1] !== r.kB);
		const reversed = shownRuns.filter((r) => Math.sign(r.kA - r.kB) !== Math.sign(r.hB - r.hA) || !r.twinsDiffer);
		check('R-1 (D-059): every count this proof showed is the sim\'s FIXED count for the number of chips (TWIN_MODEL.counts, 11 / 9 / 7 / 5), as drawn digits; the twin with more chips never showed the same or a higher count, equal numbers showed equal counts over other people', !!fixed && wrong.length === 0 && reversed.length === 0 && shownRuns.length === 8, fixed ? { counts: fixed, shown: shownRuns.map((r) => `${r.how}: ${r.hA}/${r.hB} chips -> ${r.kA}/${r.kB}`), wrong, reversed } : { blocker: 'src/sim/twin-model.js has no TWIN_MODEL.counts yet: the binomial draw is still in force (bio B-1). Re-run this proof and re-capture the result frames when the sim change has landed', shown: shownRuns.map((r) => `${r.how}: ${r.hA}/${r.hB} chips -> ${r.kA}/${r.kB}`) });

		// The end frame for the capture: the published contrast on the display, seen from the seat.
		lab.skip({ fresh: true });
		lookDown(-9);
		await frames(6);
	}

	let finish = null;
	const done = new Promise((resolve) => (finish = resolve));
	function end(state) {
		status = state;
		const failed = results.filter((r) => !r.pass);
		hands.setSelftest({ status, pass: status === 'done' && results.length > 0 && failed.length === 0, failed, results }, 'twin');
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
	} else finish(true);

	const ready = (async () => {
		try {
			await renderer.compileAsync(scene, camera);
		} catch {
			renderer.compile(scene, camera);
		}
		return true;
	})();

	const report = { name: 'twin-lab', options: opts };
	Object.defineProperties(report, {
		sinceStartMs: { enumerable: true, get: () => Math.round(performance.now() - started) },
		selftest: { enumerable: true, get: () => ({ status, pass: status === 'done' && results.length > 0 && results.every((r) => r.pass), failed: results.filter((r) => !r.pass), checks: results.length, results }) },
		lab: { enumerable: true, get: () => lab.status() },
		layout: { enumerable: true, get: () => lab.layoutReport() },
		cost: { enumerable: true, get: () => lab.stats() },
		programs: {
			enumerable: true,
			get: () => {
				const list = renderer.info.programs || [];
				const byName = {};
				for (const p of list) byName[p.name || p.type || '?'] = (byName[p.name || p.type || '?'] || 0) + 1;
				return { beforeLab: programsBefore, now: list.length, byName };
			},
		},
		haptics: { enumerable: true, get: () => ({ requested: getHapticCounts(), received: { left: pulses.left.length, right: pulses.right.length } }) },
		eye: { enumerable: true, get: () => EYE_Y },
		events: { enumerable: true, get: () => events.slice(-60) },
	});
	// One row for `audit=1` (the `[AUDIT]` line): the selftest as a whole.
	const auditRows = () => {
		const failed = results.filter((r) => !r.pass);
		return [{ id: 'hands-twin', pass: status === 'done' && results.length > 0 && failed.length === 0, detail: status === 'done' ? `${results.length - failed.length} of ${results.length} checks${failed.length ? `; first failure: ${failed[0].name}` : ''}; reach ${lab.layoutReport().reachOk ? 'inside' : 'OUTSIDE'} the UI-70 box` : `selftest ${status} (run with xr=1 only=selftest)` }];
	};
	return { ready, done, report: () => report, auditRows };
}
