/**
 * @file The level controller of route V: L0 body -> L1 chest -> L2 the LAD
 * on the in-body heart -> L3 cutaway -> L4 ride, and back (owner:
 * xr-interaction-engineer; UI_RULES UI-153, UI-158, J.17 rulings 3-4;
 * ART_BIBLE V.9.4; bio D-040 re-ruling 4).
 *
 * T-009 (D-047): on route V the body levels L0 <-> L1 <-> L2 are reached
 * by the APPROACH (src/core/approach.js, driven by src/scenes/u02-world.js):
 * the body world glides to the new level's transform, then this
 * controller's ordinary fade swaps the level's look (UI-10); a glide
 * stopped by the calm view swaps under the complete glass (`swapCovered`).
 *
 * Every change of level is ONE deliberate press and ONE world fade with the
 * pod (cockpit) still: the old level is left and the new one entered in the
 * swap frame under the complete fade (UI-10), never a visible zoom, never a
 * flight. One level per press (inward or outward); a call while a fade runs
 * or during the lock-out is refused (returns false): the next press is live
 * only `ZOOM.lockoutS` (1.0 s) after the fade has come back in (UI-11).
 *
 * The object zoomed into keeps its direction from E (UI-153): L0 <-> L1 the
 * heart centre, L1 <-> L2 the heart centre and the plaque spot (within
 * ZOOM.maxDirDeg, 4 degrees); L2 <-> L3 the spot -> the cutaway's ringed
 * station (within ZOOM.maxDirDegCutaway, J.17 ruling 4); L3 <-> L4 is
 * "into the artery" (UI-18), no direction rule. The controller MEASURES the
 * anchors the levels give (before the swap on the old level, after it on
 * the new one) and logs every change; it does not move anything itself.
 *
 * The magnification of the level in view is exposed for the strip and the
 * value caption (bio ruling 4: «Өсгөлт {M}×» at the first caption after
 * every change, in and out): `controller.mag` (number), event `level`.
 *
 *   const levels = createLevelController({
 *     levels: {
 *       L0: { enter(ctx) {}, exit(ctx) {}, anchors: () => ({ heart, spot }), mag: 1 },
 *       L1: { ..., mag: 2.5 }, L2: { ..., mag: 5 }, L3: { ..., mag: 40 },
 *       L4: { ..., mag: () => rideMagnification() },
 *     },
 *     initial: 'L0', onEvent: (e) => {},
 *     fadeColor: (from, to) => hex,   // optional; default render's fadeColorBetween
 *     scene,                          // render's applyEnvironment(scene, LEVEL_ENVIRONMENT[to]) in the swap
 *   });
 *   levels.inward(source) / levels.outward(source) / levels.goTo('L2', source)
 *   levels.level; levels.mag; levels.ready (press may change level); levels.status()
 *
 * Events: `level-start {from, to, source}`, `level-swap {from, to}`,
 * `level {from, to, mag, dir: {kind, deg, limit, ok} | null}` (after the
 * fade-in), `level-ready {level}` (lock-out over), `level-refused {to,
 * why}`. `enter(ctx)` / `exit(ctx)` get `{ from, to, cause }` and run in the
 * swap frame; `anchors()` returns seat-frame (world) points or null.
 */
import * as THREE from 'three';

import { LEVEL_ENVIRONMENT, applyEnvironment, fadeColorBetween } from '../render/environment.js';
import { ZOOM, dirDelta, dirOf } from './u02-layout.js';
import { isWorldFadeRunning, startWorldFade } from './fade.js';
import { getSessionState } from './session-state.js';

export const LEVEL_ORDER = Object.freeze(['L0', 'L1', 'L2', 'L3', 'L4']);
/** Render's fade colour between two levels (Room Mist among the bright
 *  levels, Glass Calm into / out of the ride; null = fade.js's default). */
function defaultFadeColor(from, to) {
	return fadeColorBetween(LEVEL_ENVIRONMENT[from], LEVEL_ENVIRONMENT[to]);
}

/** Which anchor carries the direction rule across a change (UI-153, J.17). */
function dirRule(from, to) {
	const pair = [from, to].sort().join('-');
	if (pair === 'L0-L1') return { kinds: ['heart'], limit: ZOOM.maxDirDeg };
	if (pair === 'L1-L2') return { kinds: ['heart', 'spot'], limit: ZOOM.maxDirDeg };
	if (pair === 'L2-L3') return { kinds: ['spot'], limit: ZOOM.maxDirDegCutaway };
	return null;
}

export function createLevelController({ levels, initial = 'L0', onEvent = () => {}, fadeColor = defaultFadeColor, scene = null }) {
	for (const id of LEVEL_ORDER) if (!levels[id]) throw new Error(`createLevelController: level ${id} missing`);
	let level = initial;
	let busy = false;
	let readyAt = 0; // performance.now() seconds after which a press may change level
	const log = [];
	const before = {};
	const scratch = new THREE.Vector3();

	const now = () => performance.now() / 1000;
	const magOf = (id) => {
		const m = levels[id].mag;
		return typeof m === 'function' ? m() : m;
	};
	function anchorsOf(id) {
		const a = levels[id].anchors ? levels[id].anchors() : null;
		const out = {};
		if (a) for (const k of ['heart', 'spot']) if (a[k]) out[k] = (a[k].isVector3 ? scratch.copy(a[k]) : a[k].getWorldPosition(scratch)).clone();
		return out;
	}

	const controller = {
		get level() {
			return level;
		},
		get mag() {
			return magOf(level);
		},
		/** A press may change the level now (no fade running, lock-out over, not calm). */
		get ready() {
			return !busy && !isWorldFadeRunning() && now() >= readyAt && !getSessionState().calm;
		},
		inward(source = null) {
			const i = LEVEL_ORDER.indexOf(level);
			return i < LEVEL_ORDER.length - 1 ? controller.goTo(LEVEL_ORDER[i + 1], source) : Promise.resolve(false);
		},
		outward(source = null) {
			const i = LEVEL_ORDER.indexOf(level);
			return i > 0 ? controller.goTo(LEVEL_ORDER[i - 1], source) : Promise.resolve(false);
		},
		/**
		 * One press -> one world fade -> the adjacent level. `cause` 'skip'
		 * or 'lesson' may jump more than one level (still ONE fade; no
		 * direction rule is then claimed).
		 * @returns {Promise<boolean>} true when the fade came back in on `to`
		 */
		goTo(to, source = null, { cause = 'press' } = {}) {
			const from = level;
			const di = Math.abs(LEVEL_ORDER.indexOf(to) - LEVEL_ORDER.indexOf(from));
			const refuse = (why) => {
				onEvent({ type: 'level-refused', to, why });
				return Promise.resolve(false);
			};
			if (!levels[to] || to === from) return refuse('same or unknown level');
			if (di !== 1 && cause === 'press') return refuse('one level per press');
			if (!controller.ready && cause === 'press') return refuse('fade or lock-out');
			busy = true;
			onEvent({ type: 'level-start', from, to, source });
			Object.assign(before, anchorsOf(from));
			let dir = null;
			const p = startWorldFade({
				color: fadeColor(from, to),
				onSwap: () => {
					const ctx = { from, to, cause };
					// render: the level's environment in the covered swap frame
					if (scene) applyEnvironment(scene, LEVEL_ENVIRONMENT[to]);
					if (levels[from].exit) levels[from].exit(ctx);
					const r = levels[to].enter ? levels[to].enter(ctx) : null;
					level = to;
					onEvent({ type: 'level-swap', from, to });
					const measure = () => {
						const rule = di === 1 ? dirRule(from, to) : null;
						if (!rule) return;
						const after = anchorsOf(to);
						let worst = 0;
						let kind = null;
						for (const k of rule.kinds) {
							// L2 <-> L3: the spot on the heart against the cutaway's ringed station (its 'spot').
							if (!before[k] || !after[k]) continue;
							const d = dirDelta(before[k], after[k]);
							if (d >= worst) {
								worst = d;
								kind = k;
							}
						}
						// The two directions from E (yaw, elevation; reports and layout
						// studies, D-051): once per level change, not per frame.
						const at = (p) => {
							const a = dirOf(p);
							return [Math.round(a.yaw * 100) / 100, Math.round(a.elev * 100) / 100];
						};
						dir = kind ? { kind, deg: Math.round(worst * 100) / 100, limit: rule.limit, ok: worst <= rule.limit + 1e-6, from: at(before[kind]), to: at(after[kind]) } : null;
					};
					if (r && typeof r.then === 'function') return r.then(measure);
					measure();
					return null;
				},
			});
			return p.then((ok) => {
				for (const k of Object.keys(before)) delete before[k];
				busy = false;
				if (!ok) {
					onEvent({ type: 'level-refused', to, why: 'world fade refused' });
					return false;
				}
				readyAt = now() + ZOOM.lockoutS;
				const e = { type: 'level', from, to, mag: magOf(to), dir, cause, t: Math.round(now() * 1000) / 1000 };
				log.push(e);
				if (log.length > 40) log.shift();
				onEvent(e);
				setTimeout(() => onEvent({ type: 'level-ready', level }), ZOOM.lockoutS * 1000 + 10);
				return true;
			});
		},
		/**
		 * The swap of `goTo` WITHOUT a world fade of its own, for a view that
		 * is already covered: the complete calm glass after a glide was
		 * stopped by the calm view (D-047 (4), UI-171). Same events as a
		 * fade's swap and arrival (`level-start`, `level-swap`, `level`).
		 * @returns {boolean} false if the view is not covered or busy
		 */
		swapCovered(to, { cause = 'calm', covered = () => true } = {}) {
			const from = level;
			if (!levels[to] || to === from || busy || !covered()) return false;
			onEvent({ type: 'level-start', from, to, source: null });
			if (scene) applyEnvironment(scene, LEVEL_ENVIRONMENT[to]);
			if (levels[from].exit) levels[from].exit({ from, to, cause });
			if (levels[to].enter) levels[to].enter({ from, to, cause });
			level = to;
			onEvent({ type: 'level-swap', from, to });
			readyAt = now() + ZOOM.lockoutS;
			const e = { type: 'level', from, to, mag: magOf(to), dir: null, cause, t: Math.round(now() * 1000) / 1000 };
			log.push(e);
			if (log.length > 40) log.shift();
			onEvent(e);
			setTimeout(() => onEvent({ type: 'level-ready', level }), ZOOM.lockoutS * 1000 + 10);
			return true;
		},
		/** Sets the level without a fade (boot, or under a full fade / closed glass only). */
		setInitial(id) {
			if (!levels[id]) return;
			if (scene) applyEnvironment(scene, LEVEL_ENVIRONMENT[id]);
			if (levels[level].exit) levels[level].exit({ from: level, to: id, cause: 'initial' });
			if (levels[id].enter) levels[id].enter({ from: level, to: id, cause: 'initial' });
			level = id;
		},
		status() {
			return { level, mag: magOf(level), ready: controller.ready, busy, log: log.slice(-12) };
		},
	};
	return controller;
}
