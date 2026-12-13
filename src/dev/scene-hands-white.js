/**
 * @file `?dev=hands-white`: beat H5, "be the white cell" (src/scenes/
 * hands-white.js) on its own (owner: xr-interaction-engineer; T-012, D-060;
 * UI_RULES J.23; dev-only, inert without the URL parameter; contract in
 * src/dev/scene-blank.js).
 *
 * The route's L3 room without the route: the dusk backdrop and the room
 * rig, the hands layer with the art's glove, the wall block on its tray
 * inside the reach box. The far wall close-up is the lesson's and is not
 * here.
 *
 * Options:
 *   (none)           free play: the page for the headset. A round that has
 *                    ended starts again after 10 s with the other supply
 *                    (typical, low, typical ...)
 *   supply=typical | low   the first round's supply (and, given, every
 *                    round's)
 *   seed=<n>         where the droplets gather (default 20261213 in the
 *                    selftest and in captures; free play draws its own)
 *   state=full | left      the end state of `skip()` for the typical / the
 *                    low supply (desktop captures):
 *                      bash tools/shot.sh seat dev=hands-white state=full
 *   ts=<n>           play time runs n times as fast (whole number; 1)
 *   glove=standin    the layer's stand-in hand
 *   only=selftest    the scripted proof in the emulated XR frame (IWER; one
 *                    controller at a time, analog trigger and grip, stubbed
 *                    haptic actuators). The waits of the model (the idle
 *                    hand, the called cells, the hand-on) run 3 to 10 times
 *                    as fast: `update` is called that often per frame, the
 *                    sim's own step is untouched. About 80 s (boot.js waits
 *                    120 s at most):
 *                      bash tools/shot.sh --timeout 280000 xr dev=hands-white only=selftest
 *                    Mid-run captures: w1-lit, w2-taken, w3-seam, w4-wall,
 *                    w5-full, w6-exit.
 *   part=first       with only=selftest: the FIRST-TIMER block alone (T-013:
 *                    the gestures of the owner's first try, and the way
 *                    on's ring); the full selftest runs it at its end:
 *                      bash tools/shot.sh --timeout 180000 xr dev=hands-white only=selftest part=first
 *
 * Report (`devScene`): the selftest's checks and numbers, the module's
 * status, its reach rows (E and E - 0.10), its cost, the programs in use,
 * haptic counts, the event log.
 */
import * as THREE from 'three';
import * as kit from '../bio/hands-kit.js';
import * as kit2 from '../bio/hands-kit2.js';

import { CALLED, WHITE_GAME, supplyFills, whiteMobility } from '../sim/white-game.js';
import { HANDS_WHITE, createHandsWhite } from '../scenes/hands-white.js';
import { LEVEL_ENVIRONMENT, applyEnvironment } from '../render/environment.js';
import { applyRoomStockLights, setBioLightPreset, setRoomMood } from '../bio/lighting.js';
import { createSceneFog, setCalmMix, setWorldMix } from '../render/fog.js';
import { getSessionState, leaveCalm } from '../core/session-state.js';
import { startCore, updateCore } from '../core/core.js';
import { EYE_Y } from '../core/layout.js';
import { addWorldMixSink } from '../core/fade.js';
import { getHapticCounts } from '../core/haptics.js';
import { getPlacement } from '../core/placement.js';
import { handsSound } from '../audio/hands-sound.js';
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
function createDriver({ player, controllers, hands, shot, leadPoint }) {
	const pulses = { left: [], right: [] };
	const Q_LEVEL = new THREE.Quaternion();
	const V = (x, y, z) => new THREE.Vector3(x, y, z);
	const device = (hand) => window.xrdevice.controllers[hand];
	const raySpace = (hand) => controllers[hand] && controllers[hand].raySpace;
	const posOf = (obj) => obj.getWorldPosition(new THREE.Vector3());
	const quatOf = (obj) => obj.getWorldQuaternion(new THREE.Quaternion());
	/** Controller origin minus the hand's point, once measured (level wrist):
	 *  `palm` = the layer's palm, `tip` = the point that leads the cell. */
	const lead = { palm: { left: null, right: null }, tip: { left: null, right: null } };
	const pointOf = (hand, which) => (which === 'tip' && leadPoint ? leadPoint(hand) : hands.palm(hand, new THREE.Vector3()));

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
	/** Moves the hand so that its palm (or its leading fingertip) stands at a world point. */
	async function pointTo(hand, target, which = 'palm') {
		const known = lead[which][hand];
		if (known) {
			setDevice(hand, target.clone().add(known));
			await frames(2);
			return true;
		}
		setDevice(hand, target);
		await frames(3);
		for (let i = 0; i < 2; i++) {
			const now = pointOf(hand, which);
			if (!now) return false;
			setDevice(hand, posOf(raySpace(hand)).add(target).sub(now));
			await frames(3);
		}
		const at = pointOf(hand, which);
		if (at) lead[which][hand] = posOf(raySpace(hand)).sub(at);
		return true;
	}
	const palmTo = (hand, target) => pointTo(hand, target, 'palm');
	const tipTo = (hand, target) => pointTo(hand, target, 'tip');
	async function setButton(hand, id, value, n = 2) {
		device(hand).updateButtonValue(id, value);
		await frames(n);
	}
	async function rest(hand) {
		device(hand).updateButtonValue('trigger', 0);
		device(hand).updateButtonValue('squeeze', 0);
		// Beside the body and low: clear of the tray.
		setDevice(hand, V(hand === 'left' ? -0.45 : 0.45, 0.55, 0.05));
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
	return { pulses, V, device, posOf, stubActuators, setDevice, palmTo, tipTo, setButton, rest, lookDown, take };
}

export function startDevScene(globals, frameHooks, options) {
	const { scene, camera, renderer, player, controllers } = globals;
	const params = options.params || {};
	const query = params.query || {};
	const only = String(query.only || '')
		.split(',')
		.map((s) => s.trim());
	const opts = {
		selftest: only.includes('selftest'),
		shot: !!params.shot,
		state: query.state || '',
		supply: query.supply === 'low' ? 'low' : query.supply === 'typical' ? 'typical' : '',
		seed: Number(query.seed) > 0 ? Number(query.seed) >>> 0 : 20261213,
		ts: Number(query.ts) >= 1 ? Math.min(20, Math.floor(Number(query.ts))) : 1,
		glove: query.glove === 'standin' ? 'standin' : 'art',
	};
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
	/** What stood in the block when the cell was full (one row per round). */
	const atFull = [];
	const hands = startHands({
		renderer,
		scene,
		camera,
		interactions,
		core,
		createGlove: opts.glove === 'art' ? kit.createGlove : undefined,
		// As src/core/hands-world.js: every grabbable's own soft sounds.
		onEvent: (e) => {
			const g = e.id && hands.getGrabbable(e.id);
			if (!g) return;
			if (e.type === 'grab') handsSound.take(g.object);
			else if (e.type === 'highlight') handsSound.near(g.object);
		},
	});
	const programsBefore = renderer.info.programs ? renderer.info.programs.length : 0;
	let white = null;
	white = createHandsWhite({
		hands,
		kit: kit2,
		onEvent: (e) => {
			const { type, what, ...more } = e;
			events.push(`${what}:${JSON.stringify(more)}${type === 'hands' ? '' : ' (wrong type)'}`);
			if (events.length > 400) events.shift();
			if (what === 'cell-full' && white) atFull.push({ waiting: white.game.out.waiting, seconds: round(white.game.out.facts.seconds), wallSeconds: round(white.game.out.facts.wallSeconds) });
		},
	});
	scene.add(white.group);
	const fixed = opts.selftest || opts.shot || query.seed;
	let roundSupply = opts.state === 'left' ? 'low' : opts.supply || 'typical';
	white.enter({ supply: roundSupply, seed: fixed ? opts.seed : undefined });
	if (opts.state === 'full' || opts.state === 'left') white.skip();

	/** Play time: `update` runs this often per frame (the selftest's waits). */
	let ts = opts.ts;
	let calmS = 0;
	let doneS = 0;
	/** Read every frame of the selftest, straight from the sim's outputs. */
	const watch = { on: false, offSeam: 0, calledOffSeam: 0, backRuns: 0, inLining: 0, maxLoad: 0, calledRise: 0, lastThrough: 0, lastState: '' };
	function watchFrame() {
		const o = white.game.out;
		const g = white.game.geometry;
		const passing = o.state === 'ENTERING' || o.state === 'LEAVING';
		if (passing && Math.abs(o.x - g.seams[o.seam]) > 1e-7) watch.offSeam++;
		if (o.state === watch.lastState && ((o.state === 'ENTERING' && o.through < watch.lastThrough - 1e-9) || (o.state === 'LEAVING' && o.through > watch.lastThrough + 1e-9))) watch.backRuns++;
		// Its middle inside the cell sheet anywhere but on a passage.
		if (!passing && o.y > -o.radius + 1e-6 && o.y < g.liningY + o.radius - 1e-6) watch.inLining++;
		if (o.load > watch.maxLoad) watch.maxLoad = o.load;
		const c = o.calls;
		for (let i = 0; i < c.count; i++) {
			if (c.state[i] === CALLED.passing && Math.abs(c.x[i] - g.seams[c.seam[i]]) > 1e-6) watch.calledOffSeam++;
			if (c.state[i] >= CALLED.inWall && c.y[i] < g.liningY + c.radius[i] - 1e-6) watch.calledRise++;
		}
		watch.lastThrough = o.through;
		watch.lastState = o.state;
	}
	frameHooks.push((delta) => {
		updateCore(delta);
		// AFTER the hands layer (it runs inside updateCore).
		const calm = getSessionState().calm;
		for (let k = 0; k < ts; k++) {
			white.update(delta, calm);
			if (watch.on) watchFrame();
		}
		if (!opts.selftest) {
			// Free play has no calm panel to press "continue" on: the pause ends by itself.
			calmS = calm ? calmS + delta : 0;
			if (calmS > 4) leaveCalm('dev');
			// ... and no lesson to go on with: the next round comes by itself.
			doneS = white.done && !opts.state ? doneS + delta : 0;
			if (doneS > 10) {
				doneS = 0;
				roundSupply = opts.supply || (roundSupply === 'typical' ? 'low' : 'typical');
				white.enter({ supply: roundSupply, seed: query.seed ? opts.seed : undefined });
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
	const D = createDriver({ player, controllers, hands, shot: opts.shot, leadPoint: (hand) => white.controlPoint(hand) });
	const { pulses, V, device, stubActuators, palmTo, tipTo, setButton, rest, lookDown, take } = D;
	const W = HANDS_WHITE;
	const F = white.block.frame;
	const G = white.game.geometry;
	const st = () => white.status();
	const sim = () => white.game.out;
	const seconds = () => white.game.out.facts.seconds;
	const seen = (what, from = 0) => events.slice(from).some((e) => e.indexOf(`${what}:`) === 0);
	const countOf = (what, from = 0) => events.slice(from).filter((e) => e.indexOf(`${what}:`) === 0).length;
	const lastOf = (what) => {
		for (let i = events.length - 1; i >= 0; i--) if (events[i].indexOf(`${what}:`) === 0) return JSON.parse(events[i].slice(what.length + 1).replace(/ \(wrong type\)$/, ''));
		return null;
	};
	const isRow = (row) => (p) => p[0] === round(row[0], 100) && p[1] === row[1];
	/** World point of a place in the block's face, `front` metres in front of it. */
	const face = (x, y, front = 0) => white.block.cells.localToWorld(V(x, y, front));
	const cellAt = () => ({ x: sim().x, y: F.liningY - sim().y });
	/** The cell's top place inside the wall (its middle one radius under the lining's underside). */
	const topY = () => F.liningBottomY - sim().radius;

	/** The hand that acts (one controller at a time). */
	let H = 'right';
	/** The fingertip AT the cell (just on the student's side of its middle, 12 mm in front of the face). */
	async function tipAtCell() {
		const c = cellAt();
		return tipTo(H, face(c.x, c.y - 0.012, 0.012));
	}
	/** The palm OVER the cell, 4 cm in front of the face. */
	async function palmOverCell() {
		const c = cellAt();
		return palmTo(H, face(c.x, c.y, 0.04));
	}
	/** Moves the hand so that the place it asks for is (x, y) of the block's face. */
	async function want(x, y) {
		const s = st();
		return tipTo(H, face(x - s.offset.x, y - s.offset.y, 0.02));
	}
	/** Plays on until the model's clock has run `s` more seconds. */
	async function play(s) {
		const t0 = seconds();
		return until(() => seconds() >= t0 + s, 4 + s);
	}
	async function arrive(x, y, timeoutS = 6) {
		await want(x, y);
		return until(() => Math.hypot(sim().x - x, F.liningY - sim().y - y) < 0.0015, timeoutS);
	}
	/** Waits (faster) for the cell to stop on the lining, then takes it:
	 *  with the fingertip at it, or (`over`) with the palm over it. */
	async function takeCell(button = 'trigger', over = false, shotName = '') {
		ts = 3;
		await until(() => white.state === 'ON_LINING', 6);
		ts = 1;
		if (over) await palmOverCell();
		else await tipAtCell();
		await frames(2);
		const lit = hands.status().hands[H].lit;
		if (shotName) await take(shotName);
		await setButton(H, button, 1, 3);
		const out = { lit, held: white.held, layer: hands.holderOf(W.ids.cell), taken: sim().taken };
		await setButton(H, button, 0, 3);
		out.sticky = white.held === H && hands.holderOf(W.ids.cell) === H;
		// A still hand leaves the cell where it was taken.
		await play(0.4);
		out.x = sim().x;
		out.offset = st().offset;
		return out;
	}
	/** A squeeze held at the seam the cell stands over, until it is in the wall. */
	async function passIn(button = 'trigger', speed = 3) {
		await setButton(H, button, 1, 2);
		ts = speed;
		const ok = await until(() => white.state === 'IN_WALL', 6);
		ts = 1;
		await setButton(H, button, 0, 2);
		return ok;
	}
	/** The waiting droplet nearest to the cell: its place in the block's face, or null. */
	function nearestDroplet() {
		const o = sim();
		let best = null;
		let bestD = Infinity;
		for (let i = 0; i < o.drops.count; i++) {
			if (o.drops.state[i] !== 2) continue;
			const d = Math.hypot(o.drops.x[i] - o.x, o.drops.y[i] - o.y);
			if (d < bestD) {
				bestD = d;
				best = { x: o.drops.x[i], y: F.liningY - o.drops.y[i] };
			}
		}
		return best;
	}
	/** A QUICK hand: the finger closed, straight to the nearest droplet, on to
	 *  the next while the cell still swallows; the finger opens when the last
	 *  wanted swallow has begun. Until `n` more swallows are complete, the
	 *  cell is full, or (a small supply) the exit is offered. */
	async function feed(n, timeoutS = 30) {
		const begunNow = () => sim().facts.byHand + sim().facts.byItself;
		const over = () => white.state === 'FILLED' || white.state === 'KEEPING_UP';
		const want0 = sim().facts.swallowed + n;
		// (A swallow that is under way is one of the n.)
		const begun0 = begunNow() + n - (sim().engulf > 0 ? 1 : 0);
		const t0 = performance.now();
		await setButton(H, 'trigger', 1, 2);
		while (begunNow() < begun0 && !over() && performance.now() - t0 < timeoutS * 1000) {
			const d = nearestDroplet();
			const begun = begunNow();
			if (d) await want(d.x, d.y);
			await until(() => sim().engulf === 0 || over(), 5);
			if (d) await until(() => begunNow() > begun || over(), 4);
			else await frames(2);
		}
		await setButton(H, 'trigger', 0, 2);
		await until(() => sim().facts.swallowed >= want0 || over(), 6);
		return sim().facts.swallowed >= want0 || white.state === 'FILLED';
	}
	/** The lag after a standard move: the finger open, no swallow under way,
	 *  the asked place jumps 0.10 m along the block; the lag is read half a
	 *  second of play after the jump, the speed over the last 0.4 s of it. */
	async function lagProbe() {
		await until(() => sim().engulf === 0, 5);
		const c = cellAt();
		const dir = c.x > 0 ? -1 : 1;
		const y = Math.min(c.y, topY());
		const shown = sim().fill * WHITE_GAME.cell.capacity;
		const t0 = seconds();
		await want(c.x + dir * 0.1, y);
		const a = cellAt();
		const ta = seconds();
		await until(() => seconds() >= t0 + 0.5, 3);
		const s = st();
		const b = cellAt();
		return { load: sim().load, shown: round(shown, 100), lagMm: round(s.lagM * 1000, 10), tetherMm: round(s.tetherM * 1000, 10), tether: s.tetherShown, speed: round(Math.hypot(b.x - a.x, b.y - a.y) / (seconds() - ta)), expect: round(G.speed * whiteMobility(shown)) };
	}
	const pulsesOf = (row) => pulses[H].filter(isRow(row)).length;
	/** `part=first`: only the first-timer block (T-013), after the set-up. */
	const onlyFirst = query.part === 'first';

	/**
	 * FIRST-TIMER (T-013, D-063 (3); the pattern of the heart's block in
	 * src/dev/scene-hands.js): the gestures of the owner's first try, each on
	 * a fresh round with the cell taken where it stopped (on a seam), the
	 * RIGHT hand alone: taken by the TRIGGER, the finger then RESTING on it at
	 * 0.25 (a real finger rarely reads 0), a full press; the WHOLE hand (grip
	 * and trigger in the same frame) to take and to squeeze; the GRIP alone;
	 * the GRIP held down all along since the take and the TRIGGER squeezing.
	 * Each must take the cell in through its seam and keep it on the glove
	 * with no let-go in the layer (no second take, with its tick and sound, in
	 * the middle of the work). Then the way on's ring (V5_WAY). Written
	 * against the fixed module: on the module of 1a1c22f checks 1-5 fail (the
	 * numbers are in the hand-back).
	 */
	async function firstTimer() {
		H = 'right';
		device('left').connected = false;
		await until(() => !hands.status().hands.left.tracked, 3);
		await rest('right');
		lookDown(52);
		const layer = () => hands.status().counts;
		async function gesture(k, takeBy, restAt, squeezeBy) {
			white.leave();
			white.enter({ supply: 'typical', seed: opts.seed + 20 + k });
			ts = 3;
			await until(() => white.state === 'ON_LINING', 6);
			ts = 1;
			await tipAtCell();
			await frames(2);
			for (const b of takeBy) device(H).updateButtonValue(b, 1);
			await frames(4);
			const took = white.held === H;
			for (const b of takeBy) device(H).updateButtonValue(b, restAt[b] || 0);
			await frames(8);
			const c0 = { ...layer() };
			for (const b of squeezeBy) device(H).updateButtonValue(b, 1);
			ts = 3;
			const inWall = await until(() => white.state === 'IN_WALL', 6);
			ts = 1;
			const c1 = layer();
			const row = { took, inWall, state: white.state, held: white.held, layer: hands.holderOf(W.ids.cell), releases: c1.releases - c0.releases, grabs: c1.grabs - c0.grabs, armed: st().armed, through: round(sim().through), seamGapMm: round(st().seamGapM * 1000, 10) };
			row.ok = took && inWall && row.held === H && row.layer === H && row.releases === 0 && row.grabs === 0;
			for (const b of ['trigger', 'squeeze']) device(H).updateButtonValue(b, 0);
			await frames(4);
			return row;
		}
		const f1 = await gesture(1, ['trigger'], { trigger: 0.25 }, ['trigger']);
		check('first-timer 1: taken by a TRIGGER pull, the finger then resting on the trigger at 0.25 (never back to 0), a full press takes the cell in through its seam; it stays on the glove', f1.ok, f1);
		const f2 = await gesture(2, ['trigger', 'squeeze'], {}, ['trigger', 'squeeze']);
		check('first-timer 2: the WHOLE hand (grip and trigger in the same frame) takes the cell and, after opening, squeezes it in through its seam; the layer never lets it go (no second take, tick or sound, in the middle of the work)', f2.ok, f2);
		const f3 = await gesture(3, ['squeeze'], {}, ['squeeze']);
		check('first-timer 3: the GRIP alone takes the cell and squeezes it in; the layer never lets it go', f3.ok, f3);
		const f4 = await gesture(4, ['squeeze'], { squeeze: 1 }, ['trigger']);
		check('first-timer 4: taken by the GRIP and the grip held down all along (holding it "for real"): the grip squeezes nothing, the TRIGGER takes the cell in; the layer never lets it go', f4.ok, f4);
		device(H).updateButtonValue('squeeze', 0);
		await frames(4);

		// 5 THE WAY ON (V5_WAY): the ring at the thing the lesson's hint names.
		white.leave();
		white.enter({ supply: 'typical', seed: opts.seed + 25 });
		ts = 3;
		await until(() => white.state === 'ON_LINING', 6);
		ts = 1;
		await rest('right');
		const way = () => (st().way || {});
		const ringAt = () => {
			const r = white.group.getObjectByName('White_WayRing');
			return r && r.visible ? r.getWorldPosition(V(0, 0, 0)) : null;
		};
		const cellWorld = () => face(sim().x, F.liningY - sim().y, 0);
		const has = typeof white.hint === 'function';
		if (has) white.hint('white-take', 1);
		const t5 = performance.now();
		await until(() => (way().counts || {}).ticks >= 3 || performance.now() - t5 > 5000, 6);
		const atCell = ringAt();
		const take5 = { shown: !!atCell, gapMm: atCell ? round(atCell.distanceTo(cellWorld()) * 1000, 10) : null, ticks: (way().counts || {}).ticks };
		await tipAtCell();
		await setButton(H, 'trigger', 1, 4);
		await setButton(H, 'trigger', 0, 6);
		const offAfterTake = !ringAt();
		if (has) white.hint('white-in', 1);
		await frames(10);
		const atSeam = ringAt();
		const seamRow = { form: way().form, gapMm: atSeam ? round(atSeam.distanceTo(face(G.seams[1], F.liningY, 0)) * 1000, 10) : null };
		await setButton('right', 'a-button', 1);
		await setButton('right', 'a-button', 0);
		await until(() => getSessionState().calm, 2);
		await frames(6);
		const offInCalm = !ringAt();
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		await frames(4);
		if (has) white.hint(null, 0);
		await frames(3);
		const offAtZero = !ringAt();
		check('first-timer 5 (the way on): the lesson\'s hint draws a slow ring round the cell while it can be taken (three soft ticks), none once a hand has it; \'white-in\' rings the seam the held cell stands on; nothing in a calm state; level 0 takes it away', has && take5.shown && take5.gapMm < 2 && take5.ticks === 3 && offAfterTake && seamRow.form === 'seam1' && seamRow.gapMm < 2 && offInCalm && offAtZero, { take: take5, offAfterTake, seam: seamRow, offInCalm, offAtZero });
		white.leave();
		await rest('right');
		device('left').connected = true;
		await until(() => hands.status().hands.left.tracked, 4);
		await rest('left');
	}

	async function run() {
		status = 'running';
		await until(() => controllers.left && controllers.right && getPlacement().placed && getPlacement().phase === 'idle', 10);
		await frames(10);
		stubActuators();
		watch.on = true;
		// ONE HAND: the left controller is away for runs A to C.
		device('left').connected = false;
		await until(() => !hands.status().hands.left.tracked, 3);
		await rest('right');
		lookDown(52);
		await frames(4);
		const T0 = performance.now();
		const lap = () => round((performance.now() - T0) / 1000, 10);
		if (onlyFirst) {
			await firstTimer();
			return;
		}

		// ── 0 Layout: the reach box, no text, the cost ──────────────────────
		const lay = white.layoutReport();
		check('reach: for every place the cell can be asked to be (the take, the three seams, the ends of the lining, the corners of the inner layer) the PALM of a hand whose fingertip is there lies inside the box of UI-70, for a wrist level, 25 and 45 degrees down, for the eye at E and at E - 0.10 (no slack used); so does the palm that takes the cell from over it; the cell\'s middle is within the layer\'s slack', lay.reachOk && lay.reach.length === 11, { failing: lay.reach.filter((r) => !r.ok), work: lay.work, face: lay.face, assumed: lay.assumed });
		numbers.layout = { work: lay.work, tray: lay.tray, face: lay.face, top: lay.top, take: lay.reach[0] };
		// Route V at L3 / L3W: the bottom row of controls (the pause handle, its
		// label, the Skip chip) has its lowest edge at -23.75 from E and at
		// -20.6 from E - 0.10 (COMPUTED at 1.70 m; src/dev/scene-twin-lab.js).
		check('layout: the highest thing on the tray (the channel strip, the take ring) stays at least 2 degrees under the route\'s bottom row of controls, from E and from E - 0.10', lay.top.fromE <= -25.75 && lay.top.fromLow <= -22.6, lay.top);
		let texts = 0;
		let meshes = 0;
		white.group.traverse((o) => {
			if (o.isMesh) meshes++;
			if (o.isMesh && (o.text !== undefined || /text|label|caption/i.test(o.name))) texts++;
		});
		check('no text: the module draws no text mesh', texts === 0 && meshes >= 5, { meshes, texts });

		// ── A: the typical supply, the RIGHT hand alone, a quick hand ────────
		// 1 While it rolls it cannot be taken (a fresh round: the first one stopped long ago).
		white.leave();
		white.enter({ supply: 'typical', seed: opts.seed });
		await tipAtCell();
		await frames(2);
		const lit0 = hands.status().hands.right.lit;
		await setButton('right', 'trigger', 1, 3);
		const held0 = white.held;
		const state0 = white.state;
		await setButton('right', 'trigger', 0, 2);
		check('rolling: while the cell rolls on the lining by itself nothing lights beside it and a press takes nothing', state0 === 'ROLLING' && lit0 === null && held0 === null && white.labelKey === 'realSpeed', { state: state0, lit: lit0, held: held0 });

		// 2 Take.
		const eA = events.length;
		const tk = await takeCell('trigger', false, 'w1-lit');
		const s2 = st();
		const palm2 = hands.palm('right', V(0, 0, 0));
		numbers.glove = { tipLeadMm: palm2 ? round(white.controlPoint('right').distanceTo(palm2) * 1000, 10) : null, assumedMm: W.reach.tipLeadM * 1000 };
		check('take: stopped at a seam of the patch the cell lights when the FINGERTIP is at it; the trigger takes it (event cell-taken, the student\'s act); with the trigger open again it is still on the glove (sticky); a still hand leaves it on its seam; the palm is no further behind the fingertip than the reach rows assume', seen('cell-ready', eA) && tk.lit === W.ids.cell && tk.held === 'right' && tk.layer === 'right' && tk.taken && tk.sticky && lastOf('cell-taken').hand === 'right' && lastOf('cell-taken').action === true && white.labelKey === 'shortened' && Math.abs(tk.x - G.seams[1]) < 1e-6 && tk.offset.y >= 0 && numbers.glove.tipLeadMm <= numbers.glove.assumedMm + 1, { ...tk, x: s2.cell.x, event: lastOf('cell-taken'), glove: numbers.glove });
		await take('w2-taken');

		// 3 On the lining it follows along the surface only; a squeeze over a lining cell does nothing.
		const lineY = F.liningY + G.radius;
		await want(0.036, lineY + 0.06);
		const there3 = await until(() => Math.abs(sim().x - 0.036) < 1e-6, 4);
		const s3 = st();
		check('lining: the cell follows the glove along the surface of the patch only (the hand went 6 cm up into the channel: the cell stayed on the lining)', there3 && Math.abs(s3.cell.y - lineY) < 1e-6 && white.state === 'ON_LINING', { x: s3.cell.x, y: s3.cell.y, liningY: round(lineY, 10000) });
		const e3 = events.length;
		await setButton('right', 'trigger', 1, 2);
		await play(0.7);
		const s3b = st();
		await setButton('right', 'trigger', 0, 2);
		check('seam only: over the body of a lining cell (36 mm from both seams) a squeeze of 0.7 s passes nothing: the cell stays on the lining where it is; event seam-miss', white.state === 'ON_LINING' && s3b.sim.through === 0 && Math.abs(s3b.cell.x - s3.cell.x) < 1e-6 && countOf('seam-miss', e3) === 1 && s3b.seamGapM > s3b.seamZoneM, { state: s3b.sim.state, through: s3b.sim.through, gapMm: round(s3b.seamGapM * 1000, 10), zoneMm: round(s3b.seamZoneM * 1000, 10) });

		// 4 Over a seam: it is drawn onto the seam and passes between two cells; pauses; 3 s in all.
		await want(0.06, lineY);
		await until(() => Math.abs(sim().x - 0.06) < 1e-6, 4);
		const resist0 = pulsesOf(W.haptics.resist);
		const tick0 = pulsesOf(W.haptics.tick);
		let pressed = 0;
		await setButton('right', 'trigger', 1, 2);
		const entering = await until(() => white.state === 'ENTERING', 3);
		const x4 = sim().x;
		const seam4 = sim().seam;
		let tA = seconds();
		await until(() => sim().through >= 0.4, 4);
		await setButton('right', 'trigger', 0, 2);
		pressed += seconds() - tA;
		const through4 = sim().through;
		await play(0.5);
		const paused4 = sim().through;
		const open4 = sim().seamOpen;
		await take('w3-seam');
		tA = seconds();
		await setButton('right', 'trigger', 1, 2);
		const in4 = await until(() => white.state === 'IN_WALL', 5);
		pressed += seconds() - tA;
		await setButton('right', 'trigger', 0, 2);
		const s4 = st();
		numbers.passage = { pressedSeconds: round(pressed, 100), pausedAt: round(paused4), resistPulses: pulsesOf(W.haptics.resist) - resist0 };
		check('seam: 12 mm beside a seam a squeeze draws the cell onto the seam and the passage begins there, between two lining cells', entering && watch.offSeam === 0 && seam4 === 2 && Math.abs(x4 - G.seams[2]) < 1e-9 && s4.sim.seam === 2, { seam: seam4, x: round(x4, 100000), offSeamFrames: watch.offSeam });
		check('seam: the passage pauses when the finger opens (0.5 s: not a step further, the seam stays as open as it was) and never runs back; about 3 s of squeeze in all', through4 >= 0.4 && Math.abs(paused4 - through4) < 0.02 && open4 > 0.5 && watch.backRuns === 0 && pressed > 2.6 && pressed < 3.4, { through: round(through4), afterPause: round(paused4), seamOpen: round(open4), pressedSeconds: round(pressed, 100) });
		check('seam: through - event cell-in with the seam (the student\'s act), the lining closed behind it, ONE tick, soft resistance pulses on the way', in4 && lastOf('cell-in').seam === 2 && lastOf('cell-in').action === true && lastOf('cell-in').hand === 'right' && s4.sim.seamsOpen.every((v) => v === 0) && pulsesOf(W.haptics.tick) - tick0 === 1 && numbers.passage.resistPulses >= 8, { event: lastOf('cell-in'), ticks: pulsesOf(W.haptics.tick) - tick0, resist: numbers.passage.resistPulses });

		// 5 The lag grows with the load (three probes: empty, after two, after four swallows).
		const probes = [await lagProbe()];
		await feed(2);
		probes.push(await lagProbe());
		await take('w4-wall');
		// 6 CALM in the middle of the work.
		await feed(1);
		await setButton('right', 'a-button', 1);
		await setButton('right', 'a-button', 0);
		const calm6 = await until(() => getSessionState().calm, 2);
		const t6 = seconds();
		const c6 = cellAt();
		const load6 = sim().load;
		const waiting6 = sim().waiting;
		await tipTo('right', face(c6.x + 0.08, c6.y, 0.02));
		await frames(20);
		const s6 = st();
		check('calm: the thumb button pauses; the glove lets go, the model\'s clock stands, the cell and the droplets stay though the hand moved on, nothing lights, no tether', calm6 && s6.frozen && s6.held === null && s6.layerHeld === null && seconds() === t6 && Math.abs(s6.cell.x - round(c6.x, 10000)) < 1e-6 && sim().load === load6 && sim().waiting === waiting6 && hands.status().hands.right.lit === null && !s6.tetherShown, { seconds: [round(t6), round(seconds())], held: s6.held, lit: hands.status().hands.right.lit });
		leaveCalm('dev');
		await until(() => !getSessionState().calm, 3);
		await frames(4);
		const e6 = events.length;
		await tipAtCell();
		await frames(2);
		const lit6 = hands.status().hands.right.lit;
		await setButton('right', 'trigger', 1, 3);
		const s6b = st();
		const begun6 = sim().facts.byHand;
		await play(0.3);
		const noSqueeze6 = sim().facts.byHand === begun6 && !st().armed.trigger;
		await setButton('right', 'trigger', 0, 3);
		check('calm: after "continue" the round is where it was (UI-22) and the cell is taken again by a press beside it; the press that takes it squeezes nothing (the trigger squeezes once it has opened)', white.state === 'IN_WALL' && lit6 === W.ids.cell && s6b.held === 'right' && seen('cell-retaken', e6) && noSqueeze6 && st().armed.trigger, { lit: lit6, held: s6b.held, load: [load6, sim().load], armedAfterOpen: st().armed });
		// On to four loads, the third probe, then full.
		await until(() => sim().engulf === 0, 4);
		if (sim().load < 4) await feed(4 - sim().load);
		probes.push(await lagProbe());
		numbers.lag = probes;
		const mono = probes.every((p, i) => i === 0 || (p.shown > probes[i - 1].shown && p.lagMm > probes[i - 1].lagMm + 5 && p.speed < probes[i - 1].speed)) && probes[2].tetherMm > probes[0].tetherMm;
		const near = probes.every((p) => Math.abs(p.speed - p.expect) <= 0.2 * p.expect + 0.004);
		check('lag: after the same 10 cm move the cell is further behind the glove the more it holds (three probes at rising loads: lag and tether longer, speed lower, each speed = comfort speed x the sim\'s mobility); the tether is drawn', mono && near && probes.every((p) => p.tether) && probes[0].shown === 0 && probes[2].shown >= 3, probes);
		await feed(5, 40);
		const full7 = await until(() => seen('cell-full', eA), 6);
		const s7 = st();
		const fA = { ...sim().facts };
		check('typical supply, a quick hand: the cell is FULL (event cell-full, load 5); at that moment at least 6 droplets wait; no exit was offered', full7 && lastOf('cell-full').load === 5 && atFull.length === 1 && atFull[0].waiting >= 6 && !seen('exit-offered', eA) && !seen('cell-left', eA) && watch.maxLoad === 5, { atFull: atFull[0], byHand: fA.byHand, byItself: fA.byItself, handedOn: fA.handedOn, state: s7.sim.state });
		// 7 It rests and leaves the glove; three cells are called; the end state.
		ts = 8;
		const rest7 = await until(() => seen('cell-rest', eA), 6);
		ts = 1;
		const held7 = white.held;
		await tipAtCell();
		await frames(3);
		const lit7 = hands.status().hands.right.lit;
		await setButton('right', 'trigger', 1, 3);
		const taken7 = white.held;
		await setButton('right', 'trigger', 0, 2);
		check('full: after 3 s the cell rests where it is and leaves the glove (no hand holds it, no tether); it cannot be taken again', rest7 && held7 === null && lit7 === null && taken7 === null && !st().tetherShown && white.state === 'FILLED', { held: held7, lit: lit7 });
		await rest('right');
		ts = 8;
		const doneA = await until(() => white.done, 12);
		ts = 1;
		await frames(3);
		const sA = st();
		const calledN = events.slice(eA).filter((e) => e.indexOf('called:') === 0).map((e) => JSON.parse(e.slice(7)).n);
		check('called: three more white cells come as the sim reports (events called 1, 2, 3; each from the blood, through its own seam, settling downward); then white-done, ending full', doneA && calledN.join() === '1,2,3' && sA.sim.calledIn === 3 && watch.calledOffSeam === 0 && watch.calledRise === 0 && white.called.every((k) => k.group.visible) && lastOf('white-done').ending === 'full' && lastOf('white-done').skipped === false && white.result.ending === 'full' && white.result.swallowed >= 5 && white.result.filledAt > 0, { called: calledN, done: lastOf('white-done'), result: { swallowed: white.result.swallowed, byHand: white.result.byHand, filledAt: round(white.result.filledAt), doneAt: round(white.result.doneAt) } });
		const ticksA = pulsesOf(W.haptics.tick);
		const strengths = [...new Set(pulses.right.map((p) => `${p[0]}/${p[1]}`))].sort();
		check('feedback is not reward: every tick of the round has the same strength (the take, the take after the pause, the passage, each swallow the HAND began: nothing for a swallow the cell did by itself, for FULL, for a called cell); the only other pulses are the passage\'s soft resistance, the layer\'s own near tick and the pause\'s (0.4 for 60 ms)', ticksA === hands.status().counts.grabs + sA.counts.ticks && sA.counts.ticks === 1 + fA.byHand && strengths.every((s) => ['0.6/35', '0.2/20', '0.15/12', '0.4/60'].includes(s)), { ticks: ticksA, layerGrabs: hands.status().counts.grabs, moduleTicks: sA.counts.ticks, byHand: fA.byHand, byItself: fA.byItself, strengths });
		check('the lining: in the whole round the cell\'s middle was inside the cell sheet only on a passage at a seam', watch.inLining === 0 && watch.offSeam === 0, { inLiningFrames: watch.inLining, offSeamFrames: watch.offSeam });
		await take('w5-full');
		{
			const o = sim();
			const gaps = [];
			for (let c = 0; c < o.calls.count; c++) gaps.push(round((Math.hypot(o.calls.x[c] - o.x, o.calls.y[c] - o.y) - o.calls.radius[c] - o.radius) * 1000, 10));
			numbers.calledGapMm = gaps;
		}
		numbers.runA = { seconds: lap(), wallSecondsToFull: atFull[0] ? atFull[0].wallSeconds : null, facts: fA, cost: white.stats() };

		// ── B: the typical supply again, a SLOW hand that takes and squeezes with the GRIP ──
		white.leave();
		white.enter({ supply: 'typical', seed: opts.seed + 1 });
		const eB = events.length;
		const tkB = await takeCell('squeeze', true);
		// The grip squeezes; no press lets go in the layer (sticky 'keep', T-013).
		const inB = await passIn('squeeze', 3);
		const sB0 = st();
		await frames(3);
		const litB = hands.status().hands.right.lit;
		check('either finger: with the PALM over the cell the GRIP takes it (a still hand leaves it on its seam) and the GRIP squeezes it through that seam; no press lets it go in the layer (the hand holds the cell there: no ray, no UI press)', tkB.lit === W.ids.cell && tkB.held === 'right' && Math.abs(tkB.x - G.seams[1]) < 1e-6 && tkB.offset.y >= 0 && inB && sB0.held === 'right' && lastOf('cell-in').seam === 1 && hands.heldBy('right') === W.ids.cell, { take: tkB, held: sB0.held, layerHolds: hands.heldBy('right'), lit: litB });
		// From here the hand does nothing at all: the slowest possible player.
		ts = 10;
		const fullB = await until(() => countOf('cell-full', eB) === 1, 15);
		const doneB = await until(() => white.done, 12);
		ts = 1;
		await frames(2);
		const fB = { ...sim().facts };
		const calledB = countOf('called', eB);
		check('typical supply, an idle hand: the cell is FULL all the same (every swallow by itself, none by the hand); at least 6 droplets wait at that moment; three cells are called; white-done', fullB && doneB && fB.byHand === 0 && fB.byItself >= 5 && atFull.length === 2 && atFull[1].waiting >= 6 && calledB === 3 && lastOf('white-done').ending === 'full' && fB.filledAt - fB.enteredAt <= 62, { atFull: atFull[1], byItself: fB.byItself, handedOn: fB.handedOn, wallSecondsToFull: round(fB.filledAt - fB.enteredAt), called: calledB });
		check('the supply decides, not the hand: the quick hand and the idle hand both end FULL; only the seconds differ (never shown, never scored)', atFull.length === 2 && atFull[0].wallSeconds < atFull[1].wallSeconds && supplyFills('typical') && !supplyFills('low'), { quickSeconds: atFull[0] && atFull[0].wallSeconds, idleSeconds: atFull[1] && atFull[1].wallSeconds });
		numbers.runB = { seconds: lap(), facts: fB };

		// ── C: the LOW supply: never full; the exit ────────────────────────
		await rest('right');
		white.leave();
		white.enter({ supply: 'low', seed: opts.seed });
		const eC = events.length;
		watch.maxLoad = 0;
		const tkC = await takeCell('trigger');
		const inC = await passIn('trigger', 3);
		ts = 2;
		await feed(3, 25);
		ts = 8;
		const offered = await until(() => seen('exit-offered', eC), 12);
		ts = 1;
		const sC = st();
		check('low supply, a quick hand: all 3 droplets are swallowed and the cell never fills (highest load under 5, no cell-full, nothing called); with no droplet left and a load of 2 or less the exit is offered', tkC.held === 'right' && inC && offered && sC.sim.facts.swallowed === 3 && watch.maxLoad < 5 && watch.maxLoad <= 3 && !seen('cell-full', eC) && !seen('called', eC) && sC.sim.state === 'KEEPING_UP' && sC.sim.canLeave && sC.sim.load <= 2 && sC.sim.waiting === 0, { swallowed: sC.sim.facts.swallowed, maxLoad: watch.maxLoad, load: sC.sim.load, state: sC.sim.state, handedOn: sC.sim.facts.handedOn });
		// Under the body of a lining cell a squeeze takes it nowhere ...
		ts = 3;
		const under1 = await arrive(-0.036, topY(), 8);
		ts = 1;
		await setButton('right', 'trigger', 1, 2);
		await play(0.5);
		const stayC = white.state;
		await setButton('right', 'trigger', 0, 2);
		// ... under a seam it goes back out between the two cells.
		ts = 3;
		await arrive(-0.062, topY(), 6);
		ts = 1;
		const tickC = pulsesOf(W.haptics.tick);
		await setButton('right', 'trigger', 1, 2);
		const leaving = await until(() => white.state === 'LEAVING', 4);
		await until(() => sim().through <= 0.55, 4);
		await setButton('right', 'trigger', 0, 2);
		await take('w6-exit');
		await setButton('right', 'trigger', 1, 2);
		ts = 2;
		const leftC = await until(() => white.state === 'LEFT', 6);
		ts = 1;
		await setButton('right', 'trigger', 0, 2);
		await frames(3);
		const sC2 = st();
		check('exit: under the body of a lining cell a squeeze does nothing; under a seam the cell goes back out between the two cells (event cell-left with the seam, the student\'s act, one tick), sits on the lining again and leaves the glove; white-done, ending left', under1 && stayC === 'KEEPING_UP' && leaving && leftC && watch.offSeam === 0 && watch.inLining === 0 && lastOf('cell-left').seam === 0 && lastOf('cell-left').action === true && Math.abs(sC2.cell.x - G.seams[0]) < 1e-6 && Math.abs(sC2.cell.y - (F.liningY + sC2.cell.radius)) < 2e-4 && sC2.held === null && sC2.sim.seamsOpen.every((v) => v === 0) && white.done && lastOf('white-done').ending === 'left' && white.result.ending === 'left' && white.result.leftAt > 0 && pulsesOf(W.haptics.tick) - tickC === 1, { stay: stayC, left: lastOf('cell-left'), done: lastOf('white-done'), cell: sC2.cell });
		numbers.runC = { seconds: lap(), facts: { ...sim().facts } };

		// ── D: the LEFT hand alone completes the round ──────────────────────
		await rest('right');
		device('right').connected = false;
		device('left').connected = true;
		await until(() => hands.status().hands.left.tracked && !hands.status().hands.right.tracked, 4);
		await frames(6);
		stubActuators();
		H = 'left';
		white.leave();
		white.enter({ supply: 'typical', seed: opts.seed + 2 });
		const eD = events.length;
		const tkD = await takeCell('trigger');
		const inD = await passIn('trigger', 3);
		ts = 2;
		const fedD = await feed(2, 15);
		ts = 10;
		const doneD = await until(() => white.done, 20);
		ts = 1;
		await frames(2);
		const handsD = events.slice(eD).filter((e) => /"hand":"right"/.test(e)).length;
		check('left hand alone: with the right controller away the left hand takes the cell, squeezes it through, swallows two droplets and the round ends FULL (white-done); every event of a hand names the left one', tkD.lit === W.ids.cell && tkD.held === 'left' && inD && fedD && doneD && sim().facts.byHand >= 2 && lastOf('white-done').ending === 'full' && lastOf('cell-taken').hand === 'left' && handsD === 0 && !hands.status().hands.right.tracked, { take: tkD, byHand: sim().facts.byHand, done: lastOf('white-done') });
		device('right').connected = true;
		await until(() => hands.status().hands.right.tracked, 4);
		H = 'right';
		await rest('left');
		await rest('right');
		numbers.runD = { seconds: lap() };

		// ── E: skip, for both supplies; leave ──────────────────────────────
		white.leave();
		const offE = !white.active && !white.group.visible && !hands.getGrabbable(W.ids.cell);
		white.enter({ supply: 'low', seed: opts.seed });
		const eE = events.length;
		white.skip();
		await frames(3);
		const sE1 = st();
		const lowSkip = sE1.done && sE1.sim.state === 'LEFT' && sE1.sim.waiting === 0 && sE1.sim.called === 0 && sE1.sim.facts.skipped && Math.abs(sE1.cell.y - (F.liningY + sE1.cell.radius)) < 2e-4 && lastOf('white-done').skipped === true && lastOf('white-done').ending === 'left';
		white.leave();
		white.enter({ supply: 'typical', seed: opts.seed });
		white.skip();
		white.skip();
		await frames(3);
		const sE2 = st();
		const typSkip = sE2.done && sE2.sim.state === 'FILLED' && sE2.sim.load === 5 && sE2.sim.calledIn === 3 && sE2.sim.waiting >= 6 && sE2.sim.facts.skipped && sE2.held === null && lastOf('white-done').skipped === true && lastOf('white-done').ending === 'full' && white.called.every((k) => k.group.visible);
		await tipAtCell();
		await frames(3);
		const litE = hands.status().hands.right.lit;
		await rest('right');
		check('skip: at once the ending of the given supply - low: the cell on the lining again, no droplet, nothing called; typical: the cell full and at rest, three called cells settled, at least 6 droplets waiting; one white-done each (skipped), a second skip changes nothing, nothing can be taken; leave() takes everything off the layer', offE && lowSkip && typSkip && countOf('white-done', eE) === 2 && litE === null, { off: offE, low: { state: sE1.sim.state, waiting: sE1.sim.waiting }, typical: { state: sE2.sim.state, load: sE2.sim.load, calledIn: sE2.sim.calledIn, waiting: sE2.sim.waiting }, dones: countOf('white-done', eE), lit: litE });

		// The first-timer's gestures and the way on (T-013).
		await firstTimer();
		const known = ['cell-ready', 'cell-taken', 'cell-retaken', 'cell-in', 'swallow', 'handed-on', 'cell-full', 'cell-rest', 'called', 'exit-offered', 'cell-left', 'cell-let-go', 'seam-miss', 'white-done'];
		const names = [...new Set(events.map((e) => e.slice(0, e.indexOf(':'))))];
		check('events: every event is { type: \'hands\', what } of the module\'s list; none is a reward', names.every((n) => known.includes(n)) && !events.some((e) => / \(wrong type\)$/.test(e)), names);
		numbers.seconds = lap();
		numbers.sound = typeof handsSound.report === 'function' ? handsSound.report() : null;
		check('time: the whole proof ran inside boot.js\'s 120 s', numbers.seconds < 112, { seconds: numbers.seconds, runs: [numbers.runA.seconds, numbers.runB.seconds, numbers.runC.seconds, numbers.runD.seconds] });
		// The end frame for the capture: the typical round's end state, seen from the seat.
		watch.on = false;
		lookDown(52);
		await frames(6);
	}

	let finish = null;
	const done = new Promise((resolve) => (finish = resolve));
	function end(state) {
		status = state;
		ts = 1;
		const failed = results.filter((r) => !r.pass);
		hands.setSelftest({ status, pass: status === 'done' && results.length > 0 && failed.length === 0, failed, results, numbers }, 'white');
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

	const report = { name: 'hands-white', options: opts };
	Object.defineProperties(report, {
		sinceStartMs: { enumerable: true, get: () => Math.round(performance.now() - started) },
		selftest: { enumerable: true, get: () => ({ status, pass: status === 'done' && results.length > 0 && results.every((r) => r.pass), failed: results.filter((r) => !r.pass), checks: results.length, results, numbers }) },
		white: {
			enumerable: true,
			get: () => {
				const s = white.status();
				// (The sim's typed arrays are long in a JSON line: the counts are enough here.)
				return { ...s, sim: { state: s.sim.state, supply: s.sim.supply, load: s.sim.load, fill: round(s.sim.fill), waiting: s.sim.waiting, called: s.sim.called, calledIn: s.sim.calledIn, canLeave: s.sim.canLeave, done: s.sim.done, facts: s.sim.facts } };
			},
		},
		layout: { enumerable: true, get: () => white.layoutReport() },
		cost: { enumerable: true, get: () => white.stats() },
		programs: {
			enumerable: true,
			get: () => {
				const list = renderer.info.programs || [];
				const byName = {};
				for (const p of list) byName[p.name || p.type || '?'] = (byName[p.name || p.type || '?'] || 0) + 1;
				return { beforeWhite: programsBefore, now: list.length, byName };
			},
		},
		haptics: { enumerable: true, get: () => ({ requested: getHapticCounts(), received: { left: pulses.left.length, right: pulses.right.length } }) },
		eye: { enumerable: true, get: () => EYE_Y },
		events: { enumerable: true, get: () => events.slice(-60) },
	});
	// One row for `audit=1` (the `[AUDIT]` line): the selftest as a whole.
	const auditRows = () => {
		const failed = results.filter((r) => !r.pass);
		return [{ id: 'hands-white', pass: status === 'done' && results.length > 0 && failed.length === 0, detail: status === 'done' ? `${results.length - failed.length} of ${results.length} checks${failed.length ? `; first failure: ${failed[0].name}` : ''}; reach ${white.layoutReport().reachOk ? 'inside' : 'OUTSIDE'} the UI-70 box` : `selftest ${status} (run with xr=1 only=selftest)` }];
	};
	return { ready, done, report: () => report, auditRows };
}
