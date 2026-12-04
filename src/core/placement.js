/**
 * @file Seat placement and recentre (owner: xr-interaction-engineer).
 *
 * UI_RULES UI-01 (ONE writer of the `Player` transform, only under the
 * complete full fade), UI-02 (the student's eyes at E, seat-forward = the
 * head's forward flattened to the floor; eye height 1.10-1.80 m accepted,
 * outside it the floor is distrusted and drawn 1.20 m below E), UI-09
 * (full fade), UI-108 (opening under the veil, wait at most 5 s for a
 * steady pose), UI-109 (recentre: the reference space's `reset` puts the
 * veil up in the same frame; the menu's "recentre" does the same).
 *
 * Placement moves the `Player` rig (camera and controllers), never the
 * cockpit, the UI shell or the world: their coordinates stay the seat
 * frame of src/core/layout.js. It also sets the cockpit floor on the
 * tracked floor (src/core/cockpit.js `setFloorHeight`), in the same call.
 *
 * Opening time (UI-108; checked in T-005 step 3): the veil is up in the
 * first session frame; the pose is taken once the head has been steady for
 * 0.5 s (UI-02) AND the session warm-up of PERF_BUDGET E.3 step 7 is done
 * (src/render/warmup.js: "only then may the fade open"; 3 frames, so it
 * never adds time on the headset), at the latest after 5 s; then the veil
 * ramps out in 0.4 s (UI-09: 0.25-0.5 s). On the headset that is about
 * 0.9-1.0 s from the first session frame (0.5 s steady + 0.4 s ramp + a
 * frame or two) at any frame rate, because both clocks are in seconds.
 * In the emulator the fade ramps are clamped to 1/30 s per frame (UI-113),
 * so a slow headless frame rate stretches the same ramp over more frames:
 * the frame count there is not the headset's. `getPlacement().open` gives
 * the measured frames and milliseconds of the last opening.
 *
 * API:
 *   startPlacement({ renderer, player, cockpit, camera })
 *   updatePlacement(deltaSeconds)          once per frame
 *   recentre(cause) -> Promise<void>       menu item, teacher page
 *   getPlacement() -> { placed, eyeHeight, floorTrusted, count, phase, log,
 *                       open: { frames, ms, placedFrames, placedMs, warmWaitMs, cause } | null }
 */
import * as THREE from 'three';

import { createVeil, rampVeil, setVeil, veilAmount } from './fade.js';
import { EYE_Y } from './layout.js';
import { isSessionWarm } from '../render/warmup.js';
import { setFloorHeight } from './cockpit.js';

const EYE_MIN = 1.1;
const EYE_MAX = 1.8;
/** UI-02: head steady = below 30 deg/s for 0.5 s; UI-108: wait <= 5 s. */
const STEADY_DEG_S = 30;
const STEADY_S = 0.5;
const WAIT_MAX_S = 5;
const VEIL_OUT_S = 0.35;
const VEIL_IN_S = 0.4;

let ctx = null;
let phase = 'idle'; // idle | veiling | waiting | revealing
let waitT = 0;
let steadyT = 0;
let pending = null;
/** Opening measurement: frames and ms since `begin`, warm-up wait. */
let openFrames = 0;
let openT0 = 0;
let warmWaitT = 0;
let placedFrames = 0;
let placedMs = 0;
const prevFwd = new THREE.Vector3();
let havePrev = false;
const info = {
	placed: false,
	eyeHeight: null,
	floorTrusted: null,
	count: 0,
	log: [],
	open: null,
};

const _pos = new THREE.Vector3();
const _fwd = new THREE.Vector3();

/**
 * Head position and forward in the TRACKED space (Player's local frame).
 * While presenting, three.js writes the head pose relative to the camera's
 * parent (`Player`) into `camera.position` / `camera.quaternion` on every
 * render (WebXRManager updateUserCamera), so the local pose is read as is.
 */
function readHead(outPos, outFwd) {
	const { camera } = ctx;
	outPos.copy(camera.position);
	outFwd.set(0, 0, -1).applyQuaternion(camera.quaternion);
	return outPos;
}

/** THE one writer of the Player transform (UI-01). Runs only under the veil. */
function placeSeat(cause) {
	if (veilAmount() < 1) {
		console.error('[PAGE_ERROR] placement refused: the full fade is not complete');
		return false;
	}
	const { player, cockpit } = ctx;
	readHead(_pos, _fwd);
	const eyeHeight = _pos.y;
	const yaw = Math.atan2(_fwd.x, -_fwd.z);
	// Rotate the rig by `yaw` so that the head's flattened forward is -Z,
	// then translate so that the head is at E.
	player.rotation.set(0, yaw, 0);
	const c = Math.cos(yaw);
	const s = Math.sin(yaw);
	const hx = _pos.x * c + _pos.z * s;
	const hz = -_pos.x * s + _pos.z * c;
	player.position.set(-hx, EYE_Y - eyeHeight, -hz);
	player.updateMatrixWorld(true);
	const trusted = eyeHeight >= EYE_MIN && eyeHeight <= EYE_MAX;
	if (cockpit) setFloorHeight(cockpit, trusted ? EYE_Y - eyeHeight : 0);
	info.placed = true;
	info.eyeHeight = Math.round(eyeHeight * 1000) / 1000;
	info.floorTrusted = trusted;
	info.count++;
	info.log.push({
		t: Math.round(performance.now()) / 1000,
		cause,
		eyeHeight: info.eyeHeight,
		floorTrusted: trusted,
		yawDeg: Math.round((yaw * 1800) / Math.PI) / 10,
	});
	if (info.log.length > 20) info.log.shift();
	return true;
}

function begin(cause, instant) {
	if (!ctx || !ctx.renderer.xr.isPresenting) return Promise.resolve();
	if (pending) return pending.promise;
	let resolve;
	const promise = new Promise((r) => (resolve = r));
	pending = { cause, resolve, promise };
	havePrev = false;
	steadyT = 0;
	waitT = 0;
	warmWaitT = 0;
	openFrames = 0;
	openT0 = performance.now();
	if (instant) {
		setVeil(1);
		phase = 'waiting';
	} else {
		phase = 'veiling';
		rampVeil(1, VEIL_OUT_S).then(() => {
			if (phase === 'veiling') phase = 'waiting';
		});
	}
	return promise;
}

function onSessionStart() {
	// UI-108: the session begins under the veil.
	begin('session-start', true);
	const space = ctx.renderer.xr.getReferenceSpace();
	if (space && space.addEventListener) space.addEventListener('reset', onReset);
}

function onReset() {
	// UI-109: veil up in the same frame, then place again.
	pending = null;
	begin('reset', true);
}

function onSessionEnd() {
	const { player } = ctx;
	phase = 'idle';
	if (pending) pending.resolve();
	pending = null;
	setVeil(0);
	// Desktop again: the rig back at the origin (outside any session, so
	// nothing is seen moving).
	player.position.set(0, 0, 0);
	player.rotation.set(0, 0, 0);
	player.updateMatrixWorld(true);
}

/**
 * @param {{ renderer: THREE.WebGLRenderer, player: THREE.Object3D,
 *   cockpit?: THREE.Object3D, camera: THREE.Camera }} options
 */
export function startPlacement({ renderer, player, cockpit = null, camera }) {
	if (ctx) return;
	ctx = { renderer, player, cockpit, camera };
	createVeil(camera);
	renderer.xr.addEventListener('sessionstart', onSessionStart);
	renderer.xr.addEventListener('sessionend', onSessionEnd);
	if (renderer.xr.isPresenting) onSessionStart();
}

/** Menu item "recentre" and the teacher page (UI-109). */
export function recentre(cause = 'recentre') {
	return begin(cause, false);
}

export function getPlacement() {
	return { ...info, phase, log: info.log.slice(), open: info.open ? { ...info.open } : null };
}

export function updatePlacement(delta) {
	if (!ctx || phase === 'idle') return;
	openFrames++;
	if (phase === 'veiling' || phase === 'revealing') return;
	const dt = Math.min(Math.max(delta, 0), 0.1);
	if (!ctx.renderer.xr.isPresenting) return;
	waitT += dt;
	readHead(_pos, _fwd);
	if (havePrev && dt > 0) {
		const degPerS = (prevFwd.angleTo(_fwd) * 180) / Math.PI / dt;
		steadyT = degPerS < STEADY_DEG_S ? steadyT + dt : 0;
	}
	prevFwd.copy(_fwd);
	havePrev = true;
	if (steadyT >= STEADY_S || waitT >= WAIT_MAX_S) {
		// PERF_BUDGET E.3 step 7: the veil opens only after the session
		// warm-up (bounded by the same 5 s as the pose, UI-108).
		if (!isSessionWarm() && waitT < WAIT_MAX_S) {
			warmWaitT += dt;
			return;
		}
		const p = pending;
		placeSeat(p ? p.cause : 'place');
		placedFrames = openFrames;
		placedMs = Math.round(performance.now() - openT0);
		phase = 'revealing';
		rampVeil(0, VEIL_IN_S).then(() => {
			phase = 'idle';
			pending = null;
			info.open = {
				cause: p ? p.cause : 'place',
				frames: openFrames,
				ms: Math.round(performance.now() - openT0),
				placedFrames,
				placedMs,
				warmWaitMs: Math.round(warmWaitT * 1000),
			};
			if (p) p.resolve();
		});
	}
}
