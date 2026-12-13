/**
 * @file Room <-> capsule: the world fades between the model room and the
 * inside of the artery (Update 01; owner: xr-interaction-engineer).
 *
 * UI_RULES UI-18 (D-020 (1)): the student sits in the docked capsule from
 * the first frame; the model room is simply the WORLD outside the glass.
 * Going inside and coming back are ONE ordinary world fade each (UI-08,
 * src/core/fade.js): the room (or the inside) ramps to the fade colour, in
 * the frame the fade is complete the roots are swapped, the room is
 * restored, the environment is set (UI-10), and the new world ramps in.
 * The cockpit, the reading panel, the strip, the flank, the monitor, the
 * slots and the control bar are NOT touched: they are rest-frame objects
 * (not fogged) and stay visible and still throughout. No full fade, no
 * new placement, no camera or rig change.
 *
 * On every arrival in the room:
 *   - the room is restored UNDER the complete fade in the scene's RESULT
 *     state (`room.restore(state)`, the lesson's / art's hook);
 *   - every registered reset runs first (`onRoomRestore`): the lens closed,
 *     the heart selection and the pad's toggles reset, the kit cleared
 *     (each checkpoint starts clean);
 *   - nothing in the room may start an authored animation until 1.0 s
 *     after the fade has come back in: `roomReady()` is false from the
 *     fade start until then, and the room controllers use it as their
 *     `isReady` (their targets are inert meanwhile).
 * Fade starts are kept >= 1.5 s apart (UI-84): a call inside that window
 * waits for the rest of it; a call while another world fade runs waits
 * for it to end.
 *
 * API (lesson-designer; docs/agent/tasks/T-007-api-core.md):
 *   createRoomTransit({ scene, room, insides, onEnvironment, onEvent, initial })
 *     scene      the THREE.Scene with the one fog: in the swap frame the
 *                transit calls src/render/environment.js
 *                `applyEnvironment(scene, 'room' | 'inside')` (fog colour /
 *                near / far, clear colour, foveation; held by render until
 *                the view is covered)
 *     room       { root, restore?(state) }      the room world
 *     insides    { [scene]: { root, enter?(opts) } }  inside worlds by scene
 *     onEnvironment(where, info)  optional, in the same swap frame after
 *                applyEnvironment: src/bio's BIO_SHARED light preset. NEVER
 *                the stock lights or the exposure (render rule R-L)
 *   Fade colour: Glass Calm for every transit (ENVIRONMENTS.*.fadeColor).
 *     onEvent(e) { type: 'transit-start' | 'swap' | 'arrived' | 'settled',
 *                to, from, state? }
 *   transit.fadeToRoom(state = {}, { holdS }) -> Promise<boolean>
 *   transit.fadeToInside(scene, opts = {}, { holdS }) -> Promise<boolean>
 *   transit.onRoomRestore(fn) -> unsubscribe   fn(state) under the fade
 *   transit.roomReady()       room shown, no fade, the 1.0 s hold over
 *   transit.whenRoomSettled() Promise, resolves when roomReady() is true
 *   transit.where             'room' | scene number
 *   transit.busy              a transit is queued or running
 *   transit.status(), transit.log
 */
import { ENVIRONMENTS, applyEnvironment } from '../render/environment.js';
import { getFadeLog, isWorldFadeRunning, startWorldFade, whenWorldFadeIdle } from './fade.js';

/** UI-18: still hold after a return to the room. */
export const ROOM_HOLD_S = 1.0;
/** UI-84: fade starts at least 1.5 s apart. */
export const FADE_START_GAP_S = 1.5;

const now = () => performance.now() / 1000;
const wait = (s) => new Promise((resolve) => setTimeout(resolve, Math.max(0, s) * 1000));

/** The render environment id of a place: the room, or the inside (Scenes 1-3). */
export function environmentOf(where) {
	return where === 'room' ? 'room' : 'inside';
}

/**
 * @param {{ room: { root: object, restore?: (state: object) => void },
 *   insides?: Object<string, { root: object, enter?: (opts: object) => void }>,
 *   onEnvironment?: (where: 'room' | number, info: object) => void,
 *   onEvent?: (e: object) => void,
 *   initial?: 'room' | number }} o
 */
export function createRoomTransit({ scene = null, room, insides = {}, onEnvironment = null, onEvent = () => {}, initial = 'room' }) {
	/**
	 * In the swap frame (the fade complete): the render environment (fog
	 * colour / near / far, clear colour, foveation; src/render/environment.js
	 * holds it until the view is covered, render B1), then the caller's hook
	 * (BIO_SHARED light preset, ...). Lights and exposure never change here
	 * (render rule R-L).
	 */
	const environment = (where, info) => {
		if (scene) applyEnvironment(scene, environmentOf(where));
		if (onEnvironment) onEnvironment(where, info);
	};
	let where = initial;
	let heldUntil = 0;
	let queue = Promise.resolve();
	let pending = 0;
	let lastStart = -Infinity;
	let settleWaiters = [];
	const restoreHooks = new Set();
	const log = [];

	function push(entry) {
		log.push({ t: Math.round(now() * 1000) / 1000, ...entry });
		if (log.length > 80) log.shift();
	}

	function emit(e) {
		push(e);
		try {
			onEvent(e);
		} catch (err) {
			console.error('[PAGE_ERROR] room transit listener failed:', err);
		}
	}

	function showOnly(target) {
		if (room.root) room.root.visible = target === 'room';
		for (const key of Object.keys(insides)) {
			const w = insides[key];
			if (w && w.root) w.root.visible = String(key) === String(target);
		}
	}
	showOnly(where);

	function lastFadeStart() {
		const fl = getFadeLog();
		for (let i = fl.length - 1; i >= 0; i--) if (fl[i].event === 'fade-out') return Math.max(lastStart, fl[i].t);
		return lastStart;
	}

	function roomReady() {
		return where === 'room' && !isWorldFadeRunning() && pending === 0 && now() >= heldUntil;
	}

	function checkSettled() {
		if (!settleWaiters.length || !roomReady()) return;
		const ws = settleWaiters;
		settleWaiters = [];
		for (const w of ws) w();
	}

	/** One transit (queued so two calls never overlap). */
	function run(to, swap, holdS) {
		pending++;
		const job = queue.then(async () => {
			await whenWorldFadeIdle();
			const gap = FADE_START_GAP_S - (now() - lastFadeStart());
			if (gap > 0) await wait(gap);
			await whenWorldFadeIdle();
			const from = where;
			emit({ type: 'transit-start', from, to });
			lastStart = now();
			let swapped = false;
			// One colour per fade: Glass Calm for every room <-> inside
			// change (ART K.1.3, ENVIRONMENTS.*.fadeColor).
			const color = ENVIRONMENTS[environmentOf(to)].fadeColor;
			let ok = await startWorldFade({
				holdS,
				color,
				onSwap: () => {
					swapped = true;
					swap(from);
				},
			});
			if (!ok && !swapped) {
				// Another fade won the race: wait and try once more.
				await whenWorldFadeIdle();
				lastStart = now();
				ok = await startWorldFade({
					holdS,
					color,
					onSwap: () => {
						swapped = true;
						swap(from);
					},
				});
			}
			if (!swapped) {
				// Never leave the student without a world: swap at once
				// (only reachable if fades are refused twice).
				swap(from);
			}
			if (to === 'room') heldUntil = now() + ROOM_HOLD_S;
			emit({ type: 'arrived', from, to });
			if (to === 'room')
				setTimeout(() => {
					if (where === 'room') {
						emit({ type: 'settled', to: 'room' });
						checkSettled();
					}
				}, ROOM_HOLD_S * 1000 + 20);
			return ok;
		});
		queue = job.then(
			() => {
				pending--;
				checkSettled();
			},
			() => {
				pending--;
			},
		);
		return job;
	}

	const transit = {
		log,
		get where() {
			return where;
		},
		get busy() {
			return pending > 0;
		},
		/**
		 * Back to the room in a scene's RESULT state (UI-18). `state` goes
		 * to every restore hook and to `room.restore`; the controllers'
		 * resets run first. Also used in the room for a bench change under
		 * a fade (Scene 5's build bench).
		 */
		fadeToRoom(state = {}, { holdS = 0.1 } = {}) {
			return run(
				'room',
				(from) => {
					showOnly('room');
					for (const fn of restoreHooks) {
						try {
							fn(state);
						} catch (err) {
							console.error('[PAGE_ERROR] room restore hook failed:', err);
						}
					}
					try {
						if (room.restore) room.restore(state);
					} catch (err) {
						console.error('[PAGE_ERROR] room restore failed:', err);
					}
					where = 'room';
					try {
						environment('room', { from, state });
					} catch (err) {
						console.error('[PAGE_ERROR] room environment failed:', err);
					}
					emit({ type: 'swap', from, to: 'room', state });
				},
				holdS,
			);
		},
		/** Into the inside world of `scene` (its root shown, `enter(opts)`). */
		fadeToInside(scene, opts = {}, { holdS = 0.1 } = {}) {
			if (!insides[scene]) return Promise.reject(new Error(`room transit: no inside world for scene ${scene}`));
			return run(
				scene,
				(from) => {
					// The room's resets also run on the way out: nothing of the
					// room (lens, selection, a running stairs ramp) survives
					// unseen behind the inside.
					for (const fn of restoreHooks) {
						try {
							fn(null);
						} catch (err) {
							console.error('[PAGE_ERROR] room restore hook failed:', err);
						}
					}
					showOnly(scene);
					where = scene;
					try {
						if (insides[scene].enter) insides[scene].enter(opts);
					} catch (err) {
						console.error('[PAGE_ERROR] inside enter failed:', err);
					}
					try {
						environment(scene, { from, opts });
					} catch (err) {
						console.error('[PAGE_ERROR] inside environment failed:', err);
					}
					emit({ type: 'swap', from, to: scene });
				},
				holdS,
			);
		},
		/** fn(state) under the complete fade before `room.restore` (state null on the way out). */
		onRoomRestore(fn) {
			restoreHooks.add(fn);
			return () => restoreHooks.delete(fn);
		},
		roomReady,
		whenRoomSettled() {
			if (roomReady()) return Promise.resolve();
			return new Promise((resolve) => settleWaiters.push(resolve));
		},
		status() {
			return {
				where,
				busy: pending > 0,
				roomReady: roomReady(),
				heldForS: Math.max(0, Math.round((heldUntil - now()) * 1000) / 1000),
				restoreHooks: restoreHooks.size,
				log: log.slice(-20),
			};
		},
	};
	return transit;
}
