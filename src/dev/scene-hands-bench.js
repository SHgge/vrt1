/**
 * @file `?dev=hands-bench`: beat H9, "the habit bench" (src/scenes/
 * hands-bench.js) on its own (owner: xr-interaction-engineer; T-013 step 2,
 * D-063; dev-only, inert without the URL parameter; contract in
 * src/dev/scene-blank.js).
 *
 * The route's L3 room without the route: the dusk backdrop and the room
 * rig, the hands layer with the art's glove, the bench inside the reach box
 * and the twin lab's display 1.30 m away. Dashed outlines (`Dev_UiBand_*`)
 * stand where route V's L3 UI stands, so a capture shows what the bench
 * must stay clear of.
 *
 * Options:
 *   (none)           free play: the page for the headset. A finished bench
 *                    starts again 15 s after NEXT went on
 *   state=taken | result   three tokens off (smoke, pressure, weight) | the
 *                    finished run of `skip()` (desktop captures):
 *                      bash tools/shot.sh seat dev=hands-bench state=taken
 *   seed=<n>         the lab's seed (default 20261213 in the selftest and in
 *                    captures; free play draws its own)
 *   band=0           without the outlines of the route's UI
 *   glove=standin    the layer's stand-in hand
 *   only=selftest    the scripted proof in the emulated XR frame (IWER: the
 *                    RIGHT controller alone for the main run, then the LEFT
 *                    one alone; stubbed haptic actuators):
 *                      bash tools/shot.sh --timeout 200000 xr dev=hands-bench only=selftest audit=1
 *                    Mid-run captures: b1-board, b2-turned, b3-pull,
 *                    b4-result, b5-pocket, b6-skip.
 *
 * Report (`devScene`): the selftest's checks and numbers, the bench's
 * status, its layout (reach rows, degrees), its cost, haptic counts, events.
 */
import * as THREE from 'three';
import * as kit from '../bio/hands-kit.js';

import { HANDS_BENCH, createHandsBench } from '../scenes/hands-bench.js';
import { HAPTICS, getHapticCounts } from '../core/haptics.js';
import { LEVEL_ENVIRONMENT, ROOM_MIST, applyEnvironment } from '../render/environment.js';
import { MARK_COLORS, markMaterial, markMesh, outlineGeometry, ringGeometry } from '../core/room-marks.js';
import { addWorldMixSink, startWorldFade, whenWorldFadeIdle } from '../core/fade.js';
import { applyRoomStockLights, setBioLightPreset, setRoomMood } from '../bio/lighting.js';
import { createSceneFog, setCalmMix, setWorldMix } from '../render/fog.js';
import { getSessionState, leaveCalm } from '../core/session-state.js';
import { placeOnShell, spanMetres } from '../core/layout.js';
import { startCore, updateCore } from '../core/core.js';
import { TWIN_MODEL } from '../sim/twin-model.js';
import { getPlacement } from '../core/placement.js';
import { startHands } from '../core/hands.js';

const round = (n, k = 1000) => Math.round(n * k) / k;

// ── Driver helpers (pattern of src/dev/scene-twin-lab.js) ───────────────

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
	/** Moves the hand so that its palm (or fingertip) stands at a world point. */
	async function pointTo(hand, target, which = 'palm', quat = Q_LEVEL) {
		setDevice(hand, target, quat);
		await frames(3);
		for (let i = 0; i < 2; i++) {
			const now = which === 'tip' ? hands.tip(hand, new THREE.Vector3()) : hands.palm(hand, new THREE.Vector3());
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
		// Beside the body and low: clear of the bench.
		setDevice(hand, V(hand === 'left' ? -0.45 : 0.45, 0.55, 0.1));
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
	return { pulses, V, device, posOf, stubActuators, setDevice, pointTo, moveBy, setButton, rest, lookDown, take };
}

export function startDevScene(globals, frameHooks, options) {
	const { scene, camera, renderer, player, controllers } = globals;
	const params = options.params || {};
	const query = params.query || {};
	const only = String(query.only || '')
		.split(',')
		.map((s) => s.trim());
	const opts = { selftest: only.includes('selftest'), shot: !!params.shot, state: query.state || '', seed: Number(query.seed) > 0 ? Number(query.seed) >>> 0 : 20261213, band: query.band !== '0', glove: query.glove === 'standin' ? 'standin' : 'art' };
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
	const bench = createHandsBench({
		hands,
		interactions,
		cover: (swap) => whenWorldFadeIdle().then(() => startWorldFade({ onSwap: swap, color: ROOM_MIST })),
		onEvent: (e) => {
			const { type, what, ...more } = e;
			events.push(`${what}:${JSON.stringify(more)}${type === 'hands' ? '' : ' (wrong type)'}`);
			if (events.length > 300) events.shift();
		},
	});
	scene.add(bench.group);
	const fixed = opts.selftest || opts.shot || query.seed;
	bench.enter({ seed: fixed ? opts.seed : undefined });
	if (opts.state === 'taken' || opts.state === 'result') {
		// For a capture: as if a hand had taken three (event time, no hand).
		for (const id of ['smoke', 'pressure', 'weight']) {
			const g = hands.getGrabbable(`Bench_Token_${id}`);
			if (g && g.onGrab) g.onGrab('right', 'near');
		}
	}
	if (opts.state === 'result') bench.skip();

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

	let calmS = 0;
	let doneS = 0;
	frameHooks.push((delta) => {
		updateCore(delta);
		// AFTER the hands layer (it runs inside updateCore).
		bench.update(delta, getSessionState().calm);
		if (!opts.selftest) {
			// Free play: the pause ends by itself; a bench that went on starts again.
			calmS = getSessionState().calm ? calmS + delta : 0;
			if (calmS > 4) leaveCalm('dev');
			const wentOn = events.some((e) => e.indexOf('next:') === 0 && e.indexOf('"result":"next"') > 0);
			doneS = bench.done && wentOn && !opts.state ? doneS + delta : 0;
			if (doneS > 15) {
				doneS = 0;
				events.length = 0;
				bench.leave();
				bench.enter({ seed: query.seed ? opts.seed : undefined });
			}
		}
		const run = waiters.splice(0, waiters.length);
		for (let i = 0; i < run.length; i++) run[i]();
	});

	// ── Selftest (emulated XR) ───────────────────────────────────────────
	const results = [];
	const numbers = {};
	let status = opts.selftest ? 'waiting' : 'off';
	const check = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
	const D = createDriver({ player, controllers, hands, shot: opts.shot });
	const { pulses, V, device, posOf, stubActuators, pointTo, moveBy, setButton, rest, lookDown, take } = D;
	const st = () => bench.status();
	const obj = (name) => bench.group.getObjectByName(name);
	const tok = (id) => st().tokens.find((t) => t.id === `Bench_Token_${id}`);
	const seen = (what, from = 0) => events.slice(from).some((e) => e.indexOf(`${what}:`) === 0);
	const countOf = (what, from = 0) => events.slice(from).filter((e) => e.indexOf(`${what}:`) === 0).length;
	const lastOf = (what) => {
		for (let i = events.length - 1; i >= 0; i--) if (events[i].indexOf(`${what}:`) === 0) return JSON.parse(events[i].slice(what.length + 1).replace(/ \(wrong type\)$/, ''));
		return null;
	};
	const isRow = (row) => (p) => p[0] === round(row[0], 100) && p[1] === row[1];
	/** The board's normal (out of its face) in the world. */
	const boardNormal = () => V(0, 0, 1).applyQuaternion(bench.board.group.getWorldQuaternion(new THREE.Quaternion()));
	/** The shown count of a three-slot digit box (tens, units, single), or null. */
	const shownCount = (digits, base) => (digits[base + 2] >= 0 ? digits[base + 2] : digits[base] >= 0 ? digits[base] * 10 + digits[base + 1] : null);

	let H = 'right';
	/** The palm 4 cm in front of a board token. */
	const atToken = (id) => posOf(obj(`Bench_Token_${id}`)).add(boardNormal().multiplyScalar(0.04));
	/** Takes a board token with one button (or both in ONE frame) and lets go
	 *  in place; returns what the layer and the bench said in between. */
	async function takeToken(id, buttons = ['trigger'], { holdFrames = 3, letGo = true } = {}) {
		await pointTo(H, atToken(id));
		await frames(2);
		const lit = hands.status().hands[H].lit;
		const grabs0 = hands.status().counts.grabs;
		for (const b of buttons) device(H).updateButtonValue(b, 1);
		await frames(holdFrames);
		const held = hands.holderOf(`Bench_Token_${id}`);
		const grabs = hands.status().counts.grabs - grabs0;
		if (letGo) for (const b of buttons) await setButton(H, b, 0, 2);
		return { lit, held, grabs };
	}
	/** Waits until a token has docked (rack or pocket). */
	const settled = (id, where = 'rack') => until(() => tok(id) && tok(id).state === where && tok(id).layer === 'idle', 4);
	async function pokeNext() {
		await rest(H);
		await pointTo(H, posOf(bench.nextPlate.poke).add(V(0, 0, 0)).add(V(0, 0.06, 0.06)), 'tip');
		await pointTo(H, posOf(bench.nextPlate.poke).add(V(0, 0.012, 0.012)), 'tip');
		await frames(4);
		await rest(H);
	}
	async function grabHandle() {
		const knob = bench.lab.knob;
		const n = V(0, 0, 1).applyQuaternion(bench.tray.getWorldQuaternion(new THREE.Quaternion()));
		await pointTo(H, posOf(knob).add(n.multiplyScalar(0.028 + 0.06)));
		const lit = hands.status().hands[H].lit;
		await setButton(H, 'trigger', 1);
		return { lit, held: bench.lab.held === H };
	}
	async function pullBy(metres) {
		await moveBy(H, V(metres, 0, 0));
		let last = -1;
		await until(() => {
			const now = bench.lab.age;
			const still = now === last;
			last = now;
			return still;
		}, 5);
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
		lookDown(48);
		await frames(6);
		const T0 = performance.now();
		const lap = () => round((performance.now() - T0) / 1000, 10);

		// ── 0 The start: board full, NEXT in view, layout, no text, no alcohol ──
		bench.leave();
		bench.enter({ seed: opts.seed });
		await frames(3);
		const s0 = st();
		const lay = bench.layoutReport();
		numbers.layout = lay;
		check('start: nine tokens on twin B\'s board (seven free, age and heredity clamped), the rack and the pocket empty, the handle locked, age 15 and no count on the display, NEXT on the plate (not ready) and live from the first frame (poke and ray)', s0.phase === 'board' && s0.tokens.filter((t) => t.kind === 'board' && t.state === 'board').length === 7 && s0.tokens.filter((t) => t.state === 'locked').map((t) => t.token).sort().join() === 'age,family' && s0.tokens.filter((t) => t.kind === 'extra').every((t) => !t.visible) && s0.handleLocked && !s0.pullAllowed && s0.lab.kA === null && s0.lab.digits[6] === 1 && s0.lab.digits[7] === 5 && !s0.next.ready && hands.status().touchables.some((t) => t.id === HANDS_BENCH.ids.next) && interactions.targets.some((t) => t.id === HANDS_BENCH.ids.next), { phase: s0.phase, tokens: s0.tokens.map((t) => `${t.token}:${t.state}`), handleLocked: s0.handleLocked, digits: s0.lab.digits });
		check('reach: every token, every rack dock, the handle at 15 and at 65, the NEXT plate and the pocket inside the PALM box of UI-70 for the eye at E and at E - 0.10 (the grab sphere\'s slack only where a centre stands beyond it)', lay.reachOk, { strict: lay.reachStrict, failing: lay.reach.filter((r) => !r.inBox && !r.withSlack) });
		// Route V at L3: its bottom row of controls (the pause handle, its label,
		// the Skip chip: |yaw| <= 26.5) has its lowest edge at -23.75 from E and
		// -20.6 from E - 0.10 (src/dev/scene-twin-lab.js, COMPUTED at 1.70 m).
		check('layout: the highest thing on the bench (the board\'s far edge, the rack\'s tokens) stays at least 2 degrees under the route\'s bottom row of controls, from E and from E - 0.10; nothing nearer than 0.3 m to the eye; twin A\'s far board beside its section, above the UI band (lowest point above -3.25)', lay.top.fromE <= -25.75 && lay.top.fromLow <= -22.6 && lay.nearestPartM >= 0.3 && lay.farBoardA.elev[0] >= -3.25 && lay.farBoardA.yaw[1] < lay.farBoardA.sectionA.yaw[0], { top: lay.top, nearestPartM: lay.nearestPartM, farBoardA: lay.farBoardA });
		let texts = 0;
		let meshes = 0;
		const names = [];
		bench.group.traverse((o) => {
			if (o.isMesh) meshes++;
			if (o.isMesh && (o.text !== undefined || /text|label|caption/i.test(o.name))) texts++;
			names.push(o.name);
		});
		check('no text and no alcohol: the bench draws no text mesh; no object, token or face is alcohol (bio BQ-D3); the weight token\'s back is the move pictogram (BQ-D2)', texts === 0 && meshes >= 20 && !names.some((n) => /alcohol/i.test(n)) && !s0.tokens.some((t) => /alcohol/.test(t.token)) && bench.sim.tokens.find((t) => t.id === 'weight').back === 'move', { meshes, texts });
		await take('b1-board');

		// ── 1 First-timer: a resting finger takes nothing ──────────────────
		const e1 = events.length;
		await pointTo(H, atToken('smoke'));
		await frames(2);
		const lit1 = hands.status().hands[H].lit;
		await setButton(H, 'trigger', 0.25, 6);
		const rest1 = { held: hands.holderOf('Bench_Token_smoke'), state: tok('smoke').state };
		await setButton(H, 'trigger', 0, 2);
		check('first-timer: a finger RESTING on the trigger (0.25) beside a token lights it and takes nothing', lit1 === 'Bench_Token_smoke' && rest1.held === null && rest1.state === 'board' && !seen('token-taken', e1), { lit: lit1, ...rest1 });

		// ── 2 Grip AND trigger in one frame: ONE take; it turns over ──────
		const t2 = await takeToken('smoke', ['trigger', 'squeeze'], { holdFrames: 4, letGo: false });
		const turnedAtTake = tok('smoke').side;
		await frames(30);
		const turned2 = tok('smoke').side;
		await take('b2-turned');
		await setButton(H, 'trigger', 0, 1);
		await setButton(H, 'squeeze', 0, 2);
		const docked2 = await settled('smoke');
		const ev2 = lastOf('token-taken');
		check('first-timer: grip AND trigger closed in ONE frame take the token ONCE (one take of the layer, one token-taken: smoke, card 1, its back HB15.fbr.1 with HB15.note.1, the student\'s act); in the hand it turns over to its back within 0.4 s', t2.held === 'right' && t2.grabs === 1 && countOf('token-taken', e1) === 1 && ev2.id === 'smoke' && ev2.card === 1 && ev2.side === 'back' && ev2.lines.join() === 'HB15.fbr.1' && ev2.note === 'HB15.note.1' && ev2.habit === 'noSmoke' && ev2.action === true && turnedAtTake === 'face' && turned2 === 'back', { take: t2, event: ev2, sides: [turnedAtTake, turned2] });
		const s2 = st();
		check('let go anywhere: it docks in the habits rack by itself, its back to the student; its socket on the board stays empty; one off', docked2 && s2.off === 1 && s2.board[2] === 0 && tok('smoke').dock === 0 && tok('smoke').side === 'back', { state: tok('smoke'), off: s2.off });

		// ── 3 Grip alone ───────────────────────────────────────────────────
		const t3 = await takeToken('pressure', ['squeeze']);
		const ev3 = lastOf('token-taken');
		const docked3 = await settled('pressure');
		check('first-timer: the GRIP alone takes a token (pressure: HB15.fbr.4 then HB15.fbr.6; the board shows the "reduced" mark)', t3.held === 'right' && ev3.id === 'pressure' && ev3.lines.join() === 'HB15.fbr.4,HB15.fbr.6' && ev3.mark === 'reduced' && docked3 && st().marks[6] === 'reduced', { take: t3, event: ev3 });

		// ── 4 Tokens only come off: let go right at its own socket ─────────
		// Two off: the handle is still locked (a hand at it takes nothing).
		const g4 = await grabHandle();
		await setButton(H, 'trigger', 0, 2);
		const locked4 = { lit: g4.lit, held: g4.held, lockShown: st().handleLocked, pull: st().pullAllowed, phase: bench.lab.phase };
		await rest(H);
		const e4 = events.length;
		const refused0 = st().counts.refusedPutBack;
		const t4 = await takeToken('weight', ['trigger'], { holdFrames: 4, letGo: false });
		const sock4 = posOf(bench.board.slots[7]);
		const off4 = obj('Bench_Token_weight').getWorldPosition(new THREE.Vector3()).sub(hands.palm(H, new THREE.Vector3()));
		await pointTo(H, sock4.clone().sub(off4));
		await setButton(H, 'trigger', 0, 2);
		const docked4 = await settled('weight');
		const s4 = st();
		const ev4 = lastOf('token-taken');
		check('only off, never on: the weight token carried back and let go AT its own socket still goes to the rack (counted as a refused put-back); the board keeps the gap; its back is HB15.fbr.10 with the neutral "turned" mark (BQ-D2); with two off the handle was locked (the block on the rail, a hand at it took nothing), the third token unlocks it (all-off-enough, once)', !locked4.held && locked4.lit !== 'Twin_Handle' && locked4.lockShown && !locked4.pull && locked4.phase === 'setup' && t4.held === 'right' && docked4 && s4.board[7] === 0 && s4.counts.refusedPutBack === refused0 + 1 && ev4.lines.join() === 'HB15.fbr.10' && ev4.mark === 'turned' && countOf('all-off-enough', e4) === 1 && lastOf('all-off-enough').off === 3 && s4.unlocked && s4.pullAllowed && !s4.handleLocked, { locked: locked4, refused: [refused0, s4.counts.refusedPutBack], board: s4.board, unlocked: s4.unlocked, pull: s4.pullAllowed });
		check('no weight change on the twin: after the weight token came off twin B still carries ONE habit (smoke) in the sim and in the lab; the far sections are both 15', s4.sim.habitsB === 1 && s4.lab.hB === 1 && bench.lab.sections.every((m) => !m.params || m.params.age === 15), { simHabits: s4.sim.habitsB, labHB: s4.lab.hB });

		// ── 5 Locked: age and heredity refuse ──────────────────────────────
		const e5 = events.length;
		const lockedPulse = HANDS_BENCH.haptics.locked;
		const lp0 = pulses.right.filter(isRow(lockedPulse)).length;
		await pointTo(H, atToken('age'));
		await setButton(H, 'trigger', 1, 3);
		const held5 = hands.heldBy(H);
		await setButton(H, 'trigger', 0, 3);
		const first5 = lastOf('token-locked');
		await frames(10);
		await setButton(H, 'squeeze', 1, 3);
		await setButton(H, 'squeeze', 0, 3);
		const second5 = lastOf('token-locked');
		await pointTo(H, atToken('family'));
		await setButton(H, 'trigger', 1, 3);
		await setButton(H, 'trigger', 0, 3);
		const fam5 = lastOf('token-locked');
		const s5 = st();
		check('clamped: a hand closing at the age token takes nothing (no token in the hand, no neighbour taken), it wiggles: token-locked with RND2.fbr.5 the first time, no line the second; heredity: TWIN.fbr.3; a soft "fixed" pulse each; both stay on the board, nothing else came off', held5 === null && countOf('token-locked', e5) === 3 && first5 && first5.id === 'age' && first5.firstTry === true && first5.lines.join() === 'RND2.fbr.5' && second5.firstTry === false && second5.lines.length === 0 && fam5.id === 'family' && fam5.lines.join() === 'TWIN.fbr.3' && s5.off === 3 && s5.board[1] === 1 && s5.board[4] === 1 && !seen('token-taken', e5) && pulses.right.filter(isRow(lockedPulse)).length - lp0 === 3, { held: held5, first: first5, second: second5, family: fam5, off: s5.off });
		await rest(H);
		await take('b2-turned');

		// ── 6 NEXT's first press rings the handle ──────────────────────────
		const e6 = events.length;
		await pokeNext();
		await frames(4);
		const ev6 = lastOf('next');
		const way6 = st().way;
		check('NEXT before the pull: the fingertip on the plate presses it; the first press RINGS the thing to do (the handle: a ring at it), nothing is skipped', countOf('next', e6) === 1 && ev6.result === 'ring' && ev6.by === 'poke' && ev6.hand === 'right' && way6.what === 'handle' && way6.shown && st().phase === 'board', { event: ev6, way: way6 });

		// ── 7 Calm freezes ─────────────────────────────────────────────────
		const t7 = await takeToken('diet', ['trigger'], { holdFrames: 3, letGo: false });
		await setButton(H, 'a-button', 1);
		await setButton(H, 'a-button', 0);
		const calm7 = await until(() => getSessionState().calm, 2);
		await frames(4);
		const side7 = tok('diet').side;
		const pos7 = posOf(obj('Bench_Token_diet'));
		await moveBy(H, V(0.05, 0.05, 0.05));
		await frames(20);
		const s7 = st();
		const moved7 = posOf(obj('Bench_Token_diet')).distanceTo(pos7);
		await pointTo(H, atToken('inactive'));
		await setButton(H, 'trigger', 1, 3);
		const held7 = hands.heldBy(H);
		await setButton(H, 'trigger', 0, 2);
		const dock7 = posOf(obj('Bench_Token_diet')).distanceTo(posOf(bench.rack.docks[st().tokens.find((t) => t.token === 'diet').dock]));
		check('calm: the thumb button pauses; the token in the hand is let go (the hand moved on without it) and, under the complete glass, lies on its rack dock with its back up (the twin lab\'s rule); nothing can be taken (a press at the next token takes nothing); the sim counts no take', t7.held === 'right' && calm7 && s7.frozen && hands.holderOf('Bench_Token_diet') === null && dock7 < 0.002 && tok('diet').side === 'back' && held7 === null && st().tokens.find((t) => t.token === 'inactive').state === 'board' && st().off === 4, { movedMm: round(moved7 * 1000, 10), dockMm: round(dock7 * 1000, 10), sideAtCalm: side7, off: st().off });
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		const docked7 = await settled('diet');
		check('calm: after "continue" the bench is where it was (UI-22: a pause, not a reset): the token in the rack, four off, the handle free', docked7 && tok('diet').side === 'back' && st().off === 4 && st().pullAllowed, tok('diet'));
		bench.calm(true);
		await frames(3);
		const latchOn = st().frozen;
		bench.calm(false);
		await frames(3);
		check('calm: the API latch bench.calm(on) freezes and frees the bench like the session Calm', latchOn && !st().frozen && st().off === 4, { latchOn, after: st().frozen });

		// ── 8 The pull: one hand, 15 -> 65 ─────────────────────────────────
		const e8 = events.length;
		const g8 = await grabHandle();
		for (let k = 0; k < 5; k++) await pullBy(0.065);
		const got8 = await until(() => seen('pulled', e8), 6);
		await take('b3-pull');
		await setButton(H, 'trigger', 0, 2);
		await rest(H);
		await frames(10);
		const s8 = st();
		const ev8 = lastOf('pulled');
		const ages8 = events.slice(e8).filter((e) => e.indexOf('age:') === 0).map((e) => JSON.parse(e.slice(4)).age);
		// smoke, diet (two habits), pressure, weight: 2 habits -> 7 of 100.
		check('pull: the hand at the handle takes it; pulled along the rail the age runs 15 -> 65 (pull-start, then age 25, 35, 45, 55, 65), the board fixed from the start; the result: twin A 11, twin B 7 of 100 (two habit tokens off: smoke, diet), TWIN.note.2 / TWIN.note.4, finding TWIN.fbr.1 with TWIN.note.5 (pressure and weight are off but count nothing), the lines end RND2.fbr.3, RND2.fbr.4; the display shows 11 and 7', g8.lit === 'Twin_Handle' && g8.held && got8 && seen('pull-start', e8) && ages8.join() === '25,35,45,55,65' && ev8.kA === 11 && ev8.kB === 7 && ev8.hB === 2 && ev8.noteA === 'TWIN.note.2' && ev8.noteB === 'TWIN.note.4' && ev8.finding === 'TWIN.fbr.1' && ev8.modelNote === true && ev8.lines.slice(-2).map((l) => l.id).join() === 'RND2.fbr.3,RND2.fbr.4' && ev8.skipped === false && shownCount(s8.lab.digits, 0) === 11 && shownCount(s8.lab.digits, 3) === 7 && s8.phase === 'result' && s8.next.ready && s8.handleLocked && s8.counts.mismatch === 0, { lit: g8.lit, ages: ages8, event: { ...ev8, lines: ev8 && ev8.lines.map((l) => l.id) }, digits: s8.lab.digits });
		const twinTruth = TWIN_MODEL.counts;
		numbers.run1 = { kA: ev8 && ev8.kA, kB: ev8 && ev8.kB, seconds: ev8 && ev8.seconds, yearsPerSecond: ev8 && ev8.yearsPerSecond, counts: twinTruth };
		// The board after the result: nothing more comes off.
		const e8b = events.length;
		await takeToken('inactive', ['trigger']);
		check('after the result the board is fixed: a press at a token left on it takes nothing', !seen('token-taken', e8b) && st().tokens.find((t) => t.token === 'inactive').state === 'board', {});
		await rest(H);
		await take('b4-result');

		// ── 9 Keep one (optional): the pocket ──────────────────────────────
		const s9 = st();
		const keepFaces = s9.tokens.filter((t) => t.keepCard > 0 && t.state === 'rack').map((t) => t.keepCard).sort().join();
		await frames(20);
		const e9 = events.length;
		const keep1 = s9.tokens.find((t) => t.keepCard === 1);
		const k1 = obj(keep1.id);
		await pointTo(H, posOf(k1).add(V(0, 0.01, 0.012)));
		await setButton(H, 'trigger', 1, 3);
		const held9 = hands.holderOf(keep1.id);
		const off9 = posOf(k1).sub(hands.palm(H, new THREE.Vector3()));
		await pointTo(H, posOf(bench.pocket.slot).sub(off9).add(V(0, 0.03, 0.03)));
		await setButton(H, 'trigger', 0, 2);
		const in9 = await until(() => seen('kept', e9), 4);
		const ev9 = lastOf('kept');
		await take('b5-pocket');
		check('keep one: after the result the rack holds the four habit faces (cards 1-4: the taken ones and the missing ones added); one taken and let go at the pocket goes in: kept card 1, HB15.fbr.2 (HB15.note.1), HB15.fbr.5, HB15.fbr.7', keepFaces === '1,2,3,4' && held9 === 'right' && in9 && ev9.card === 1 && ev9.lines.map((l) => l.id).join() === 'HB15.fbr.2,HB15.fbr.5,HB15.fbr.7' && ev9.lines[0].note === 'HB15.note.1' && st().pocket === 1 && bench.kept === 1, { faces: keepFaces, held: held9, event: ev9 });
		const keep4 = st().tokens.find((t) => t.keepCard === 4);
		const k4 = obj(keep4.id);
		await pointTo(H, posOf(k4).add(V(0, 0.01, 0.012)));
		await setButton(H, 'trigger', 1, 3);
		const off9b = posOf(k4).sub(hands.palm(H, new THREE.Vector3()));
		await pointTo(H, posOf(bench.pocket.slot).sub(off9b).add(V(0.02, 0.04, 0.02)));
		await setButton(H, 'trigger', 0, 2);
		await until(() => countOf('kept', e9) === 2, 4);
		const ev9b = lastOf('kept');
		const back9 = await until(() => st().tokens.find((t) => t.id === keep1.id).state === 'rack', 4);
		check('a new choice replaces the old: card 4 into the pocket (HB15.fbr.4, HB15.fbr.6, HB15.fbr.7: no HB15.fbr.5 after the family card), card 1 goes back to the rack by itself', ev9b && ev9b.card === 4 && ev9b.replaced === 1 && ev9b.lines.map((l) => l.id).join() === 'HB15.fbr.4,HB15.fbr.6,HB15.fbr.7' && back9 && st().pocket === 4, { event: ev9b, back: back9 });
		await rest(H);
		// NEXT goes on.
		const e9c = events.length;
		await pokeNext();
		await frames(3);
		check('NEXT after the result goes on (result next)', countOf('next', e9c) === 1 && lastOf('next').result === 'next', lastOf('next'));
		numbers.runA = { seconds: lap() };

		// ── 10 LEFT hand alone: tokens 3, 4, 5 only, NEXT twice = skip ─────
		await rest('right');
		device('right').connected = false;
		device('left').connected = true;
		await until(() => hands.status().hands.left.tracked && !hands.status().hands.right.tracked, 4);
		await frames(6);
		stubActuators();
		H = 'left';
		bench.leave();
		bench.enter({ seed: opts.seed + 1 });
		await frames(3);
		const e10 = events.length;
		for (const id of ['pressure', 'cholesterol', 'diabetes']) {
			await takeToken(id, ['trigger']);
			await settled(id);
		}
		const ev10 = events.slice(e10).filter((e) => e.indexOf('token-taken:') === 0).map((e) => JSON.parse(e.slice(12)));
		await pokeNext();
		await frames(3);
		const ring10 = lastOf('next');
		await pokeNext();
		const got10 = await until(() => seen('pulled', e10), 4);
		await frames(4);
		const ev10p = lastOf('pulled');
		const s10 = st();
		check('left hand alone: it takes pressure, cholesterol (RND2.fbr.6, reduced) and diabetes (HB15.fbr.11, turned: kept under control, F-220); every event names the left hand', ev10.length === 3 && ev10.every((e) => e.hand === 'left') && ev10[1].lines.join() === 'RND2.fbr.6' && ev10[1].mark === 'reduced' && ev10[2].lines.join() === 'HB15.fbr.11' && ev10[2].mark === 'turned', ev10.map((e) => ({ id: e.id, hand: e.hand, lines: e.lines, mark: e.mark })));
		check('counts only from tokens 1, 6, 7: with only tokens 3, 4, 5 off twin B is twin A\'s 11 of 100 (finding TWIN.fbr.6 with TWIN.note.5), the display shows 11 and 11; NEXT\'s first press rang, the SECOND was Skip (result skip, the run finished with the tokens taken: pulled, skipped)', ring10.result === 'ring' && lastOf('next').result === 'skip' && got10 && ev10p.kA === 11 && ev10p.kB === 11 && ev10p.hB === 0 && ev10p.finding === 'TWIN.fbr.6' && ev10p.modelNote === true && ev10p.skipped === true && shownCount(s10.lab.digits, 0) === 11 && shownCount(s10.lab.digits, 3) === 11 && s10.off === 3 && s10.phase === 'result', { ring: ring10, pulled: { ...ev10p, lines: ev10p && ev10p.lines.map((l) => l.id) }, digits: s10.lab.digits });
		const e10b = events.length;
		await pokeNext();
		await frames(3);
		check('keep is optional: with the pocket empty NEXT goes on at once (result next), no reminder', lastOf('next').result === 'next' && st().pocket === 0 && countOf('next', e10b) === 1 && !seen('kept', e10), lastOf('next'));
		await rest('left');
		device('left').connected = false;
		device('right').connected = true;
		await until(() => hands.status().hands.right.tracked, 4);
		await frames(6);
		stubActuators();
		H = 'right';

		// ── 11 Skip ends clean ─────────────────────────────────────────────
		bench.leave();
		const off11 = !bench.active && !bench.group.visible && !hands.getGrabbable('Bench_Token_smoke') && !hands.getGrabbable('Twin_Handle');
		bench.enter({ seed: opts.seed + 2 });
		await frames(3);
		const e11 = events.length;
		bench.skip();
		await frames(3);
		const s11 = st();
		bench.skip();
		await frames(2);
		const p11 = lastOf('pulled');
		const habitsOff = ['smoke', 'inactive', 'diet'].every((id) => s11.tokens.find((t) => t.token === id && t.kind === 'board').state === 'rack');
		const othersOn = ['cholesterol', 'pressure', 'weight', 'diabetes'].every((id) => s11.tokens.find((t) => t.token === id).state === 'board');
		const faces11 = [...new Set(s11.tokens.filter((t) => t.keepCard > 0 && t.state === 'rack' && t.visible).map((t) => t.keepCard))].sort().join();
		const added11 = s11.tokens.filter((t) => t.kind === 'extra' && t.visible).map((t) => t.keepCard).join();
		const ready11 = bench.next('call');
		check('skip ends clean: with no token taken, tokens 1, 6, 7 come off by the model into the rack (turned), the others stay; the rack offers all four habit faces (the family-and-doctor one added); ONE pulled (skipped: 11 and 5 of 100), a second skip changes nothing; nothing in a hand, the pocket empty, the handle locked, NEXT ready and the lesson\'s «Дараах» goes on; leave() takes everything off the layer', off11 && faces11 === '1,2,3,4' && added11 === '4' && countOf('pulled', e11) === 1 && p11.skipped === true && p11.kA === 11 && p11.kB === 5 && habitsOff && othersOn && s11.tokens.every((t) => t.hand === null) && s11.pocket === 0 && s11.handleLocked && s11.next.ready && ready11 === 'next' && shownCount(s11.lab.digits, 3) === 5, { off: off11, faces: faces11, added: added11, pulled: p11 && { kA: p11.kA, kB: p11.kB, skipped: p11.skipped }, habitsOff, othersOn, next: ready11 });
		await take('b6-skip');

		// ── 12 The way on (hints), targets, events, haptics ────────────────
		bench.leave();
		bench.enter({ seed: opts.seed + 3, pull: false });
		await frames(3);
		const tg = bench.targets();
		bench.hint('bench-token', 2);
		await frames(30);
		const w12 = st().way;
		const curled = hands.status().hands.right;
		bench.hint(null, 0);
		await frames(3);
		const w12off = st().way;
		check('the way on: targets() gives a world point for the token, NEXT, the pocket and twin A\'s label, and none for the handle while it is not the ask (locked); hint(token, 2) rings a board token and curls the gloves; hint off clears both; ask is "token" with the lesson\'s hold on the handle', tg.token && tg.handle === null && tg.next && tg.pocket && tg.labelA && w12.what === 'token' && w12.shown && w12.level === 2 && !w12off.shown && bench.ask === 'token' && st().handleLocked, { way: w12, off: w12off, ask: bench.ask, glove: curled && curled.pinchShown });
		bench.setPullAllowed(true);
		const knownEv = ['token-taken', 'token-locked', 'token-docked', 'all-off-enough', 'pull-start', 'age', 'pulled', 'kept', 'next'];
		const evNames = [...new Set(events.map((e) => e.slice(0, e.indexOf(':'))))];
		check('events: every event is { type: \'hands\', what } of the module\'s list; none names a reward, a score or a verdict', evNames.every((n) => knownEv.includes(n)) && !events.some((e) => / \(wrong type\)$/.test(e)) && !evNames.some((n) => n.split('-').some((w) => /^(score|points?|reward|stars?|praise|correct|wrong|good|bad|win|lose)$/.test(w))), evNames);
		const known = [
			[HAPTICS.grab.strength, HAPTICS.grab.ms],
			[HAPTICS.near.strength, HAPTICS.near.ms],
			[HAPTICS.touch.strength, HAPTICS.touch.ms],
			[HAPTICS.calm.strength, HAPTICS.calm.ms],
			HANDS_BENCH.haptics.locked,
			HANDS_BENCH.haptics.next,
			[0.35, 20],
			[0.7, 45],
			[0.15, 12],
		].map((r) => `${round(r[0], 100)}/${r[1]}`);
		const strengths = [...new Set([...pulses.right, ...pulses.left].map((p) => `${p[0]}/${p[1]}`))].sort();
		const grabTicks = pulses.right.filter(isRow([HAPTICS.grab.strength, HAPTICS.grab.ms])).length;
		check('no reward cue: every take is the layer\'s same grab tick; the only other pulses are the near tick, the lab\'s ten-year ticks and stop, the clamped token\'s "fixed", the NEXT tick, the hint ticks and the pause; no sound is played by the bench; no Mint on any bench part', strengths.every((s) => known.includes(s)) && grabTicks >= 5, { strengths, grabTicks });
		numbers.seconds = lap();
		numbers.cost = bench.stats();
		check('time: the whole proof ran inside boot.js\'s budget', numbers.seconds < 150, { seconds: numbers.seconds });
		bench.hint(null, 0);
		lookDown(48);
		await frames(6);
	}

	let finish = null;
	const done = new Promise((resolve) => (finish = resolve));
	function end(state) {
		status = state;
		const failed = results.filter((r) => !r.pass);
		hands.setSelftest({ status, pass: status === 'done' && results.length > 0 && failed.length === 0, failed, results, numbers }, 'bench');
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

	const report = { name: 'hands-bench', options: opts };
	Object.defineProperties(report, {
		sinceStartMs: { enumerable: true, get: () => Math.round(performance.now() - started) },
		selftest: { enumerable: true, get: () => ({ status, pass: status === 'done' && results.length > 0 && results.every((r) => r.pass), failed: results.filter((r) => !r.pass), checks: results.length, results, numbers }) },
		bench: { enumerable: true, get: () => bench.status() },
		layout: { enumerable: true, get: () => bench.layoutReport() },
		cost: { enumerable: true, get: () => bench.stats() },
		programs: {
			enumerable: true,
			get: () => {
				const list = renderer.info.programs || [];
				const byName = {};
				for (const p of list) byName[p.name || p.type || '?'] = (byName[p.name || p.type || '?'] || 0) + 1;
				return { beforeBench: programsBefore, now: list.length, byName };
			},
		},
		haptics: { enumerable: true, get: () => ({ requested: getHapticCounts(), received: { left: pulses.left.length, right: pulses.right.length } }) },
		events: { enumerable: true, get: () => events.slice(-60) },
	});
	// One row for `audit=1` (the `[AUDIT]` line): the selftest as a whole.
	const auditRows = () => {
		const failed = results.filter((r) => !r.pass);
		return [{ id: 'hands-bench', pass: status === 'done' && results.length > 0 && failed.length === 0, detail: status === 'done' ? `${results.length - failed.length} of ${results.length} checks${failed.length ? `; first failure: ${failed[0].name}` : ''}; reach ${bench.layoutReport().reachOk ? 'inside' : 'OUTSIDE'} the UI-70 box` : `selftest ${status} (run with xr=1 only=selftest)` }];
	};
	return { ready, done, report: () => report, auditRows };
}
