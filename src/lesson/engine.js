/**
 * @file The step engine of the lesson (owner: lesson-designer; SCENES
 * "Conventions" rules 1-3 and the pace keeper; UI_RULES UI-56, UI-77,
 * UI-86).
 *
 * A scene is { id, budget, steps, enter(ctx), exit(ctx) }; a step is
 * { id, tier, target, run(ctx), skip?(ctx), routes?, offered?(), private? }
 * (`routes`: the routes that offer it, route.js; `offered`: its own
 * condition, on every route; `private`: never written to the log, UI-93). `run` is an async script
 * that shows pages and AWAITS the student's actions:
 *
 *   ctx.page({ type, lines, hint })  a new page: the hint ladder restarts
 *                                    (`hints: false`: none, for a watched run)
 *   ctx.again()                      an accepted action without a new page
 *                                    (a dial mark): the waits run again
 *                                    without the reading allowance
 *   ctx.wait(predicate)              the next event that matches; events
 *                                    come from the stage (`engine.emit`)
 *   ctx.waitPress(...ids)            a press on one of the named targets
 *   ctx.sleep(seconds)               lesson time (frozen in calm states)
 *
 * Rule 1 (UI-77): a step completes ONLY when its script returns after an
 * awaited event that carries `action: true` (a press, a choice, a hold, a
 * scan, a dial step). The engine counts the actions that resolved a wait
 * of the step; a step that returns without one is recorded `noAction`
 * (the playthrough driver fails on it). Nothing completes on a timer.
 *
 * Rule 2 (UI-86): the hint ladder runs PER PAGE. R = 2 s + 1 s per 12
 * characters of everything new on the page (a "watch" page starts its
 * timers when the action becomes possible: R = 0). PRESS and PREDICT pages:
 * hints at R + 6, R + 16, R + 30 s; FIND pages: R + 12, R + 26, R + 45 s.
 * Hint 1 and 2 are drawn by the page's own `hint(level)`; hint 3 outlines
 * "Skip step" once (in a prediction it repeats the line of hint 1 and the
 * skip is never outlined). Timers run only while the session runs.
 *
 * Rule 3 (UI-56): "Skip step" (two presses on the bar, src/core) aborts the
 * step's script; the step's `skip(ctx)` puts the scene into the state the
 * step would have produced and may show its takeaway on a page with a
 * press. The step is logged `skipped`.
 *
 * Pace keeper: on route main, EXTRA steps are offered only when the
 * student is >= 30 s ahead of the planned seconds of the scene so far;
 * DEEPEN steps are dropped for a scene when the student is > 90 s behind
 * at its start. What was not offered is logged "not offered".
 */
import { DEEPEN_BEHIND_S, EXTRA_AHEAD_S, onRoute } from './route.js';
import { getSessionState } from '../core/session-state.js';

/** UI-86 hint times after R, per page type. */
export const HINT_TIMES = Object.freeze({
	press: [6, 16, 30],
	predict: [6, 16, 30],
	find: [12, 26, 45],
	watch: [6, 16, 30],
});

/** UI-86 reading allowance: 2 s + 1 s per 12 characters. */
export function readingAllowance(chars) {
	return 2 + chars / 12;
}

/** SCENES' "s" column model: 15 characters per second, 1.5 s per press. */
export const READ_CHARS_PER_S = 15;
export const SECONDS_PER_PRESS = 1.5;

class Abort extends Error {
	constructor(reason) {
		super(`step aborted: ${reason}`);
		this.reason = reason;
	}
}

function countChars(lines) {
	let n = 0;
	for (const l of lines || []) if (typeof l === 'string') n += l.length;
	return n;
}

/**
 * @param {{
 *   scenes: object[],
 *   route: string,
 *   log: ReturnType<import('./log.js').createLog>,
 *   hooks?: {
 *     skipHint?: (on: boolean) => void,      // hint 3: outline "Skip step"
 *     hintCue?: (level: number) => void,     // sound of hint 1 / 2
 *     onStep?: (record: object) => void,     // a step started
 *     onRecord?: (record: object) => void,   // a step ended
 *     onEnd?: () => void,
 *   },
 *   deepenBehindS?: number,  // pace keeper threshold (route V: 60, SCENES V.9 item 4)
 * }} options
 */
export function createEngine({ scenes, route, log, hooks = {}, deepenBehindS = DEEPEN_BEHIND_S }) {
	const records = [];
	let waiters = [];
	let sleepers = [];
	let token = null;
	let current = null; // { scene, step, record }
	let page = null;
	let running = false;
	let ended = false;
	let lessonActive = 0;
	let sceneActive = 0;
	let scenePlanned = 0;
	/** Planned seconds of the scenes before the current one. */
	let plannedBeforeScene = 0;
	let headsetSeconds = 0;
	let restartRequested = false;
	let divertTo = null;
	const listeners = [];

	function newToken() {
		token = { aborted: false, reason: null };
		return token;
	}

	function abort(reason) {
		if (!token || token.aborted) return false;
		token.aborted = true;
		token.reason = reason;
		const err = new Abort(reason);
		const w = waiters;
		waiters = [];
		for (const x of w) if (x.token === token) x.reject(err);
		else waiters.push(x);
		const s = sleepers;
		sleepers = [];
		for (const x of s) if (x.token === token) x.reject(err);
		else sleepers.push(x);
		return true;
	}

	/** Lesson sleeps tick while the simulation runs; rest sleeps (a calm
	 *  pause's own wait) only in the pause. */
	function tickSleepers(dt, inPause) {
		const running = getSessionState().simRunning;
		let any = false;
		for (const x of sleepers) {
			if (x.rest ? !inPause : !running) continue;
			x.left -= dt;
			if (x.left <= 0) any = true;
		}
		if (!any) return;
		const done = sleepers.filter((x) => x.left <= 0);
		sleepers = sleepers.filter((x) => x.left > 0);
		for (const x of done) x.resolve();
	}

	function setHintLevel(level) {
		if (!page) return;
		const prev = page.level;
		page.level = level;
		if (current) current.record.hints = Math.max(current.record.hints, level);
		if (level === 0) {
			if (prev > 0 && page.hint) page.hint(0);
			if (prev >= 3 && hooks.skipHint) hooks.skipHint(false);
			return;
		}
		if (level === 3) {
			if (page.type === 'predict') {
				if (page.hint) page.hint(3);
			} else if (hooks.skipHint) hooks.skipHint(true);
		} else if (page.hint) page.hint(level);
		if (hooks.hintCue && level < 3) hooks.hintCue(level);
	}

	function clearPage() {
		if (page && page.level > 0) setHintLevel(0);
		page = null;
	}

	/** Context handed to scripts; bound to the step's token. */
	function makeCtx(scene, step, own) {
		const ctx = {
			route,
			log,
			scene,
			step,
			/** @param {{ type?: string, lines?: string[], chars?: number,
			 *   hint?: (level: number) => void }} spec */
			page(spec = {}) {
				if (own.aborted) throw new Abort(own.reason);
				clearPage();
				const type = spec.type || 'press';
				const chars = spec.chars !== undefined ? spec.chars : countChars(spec.lines);
				page = {
					type,
					// `hints: false`: no ladder (a watched run that ends by
					// itself and turns to a page with a press).
					noHints: spec.hints === false,
					hint: spec.hint || null,
					R: type === 'watch' ? 0 : readingAllowance(chars),
					t: 0,
					level: 0,
				};
				if (current) {
					current.record.pages++;
					current.record.chars += chars;
				}
			},
			/** Waits run again without R (an accepted action, no new page). */
			again() {
				if (!page) return;
				if (page.level > 0) setHintLevel(0);
				page.t = page.R;
			},
			/** Next event matching `pred` (an event bus of the stage). */
			wait(pred) {
				if (own.aborted) return Promise.reject(new Abort(own.reason));
				return new Promise((resolve, reject) => {
					waiters.push({ pred, resolve, reject, token: own });
				});
			},
			waitPress(...ids) {
				return ctx.wait((e) => e.type === 'press' && ids.includes(e.id));
			},
			/** Lesson seconds (they stand still in a calm state). */
			sleep(seconds) {
				if (own.aborted) return Promise.reject(new Abort(own.reason));
				return new Promise((resolve, reject) => {
					sleepers.push({ left: seconds, resolve, reject, token: own, rest: false });
				});
			},
			/**
			 * Seconds of a calm PAUSE (UI-25, src/scenes/calm-pause.js): they
			 * run only while the session is visible and in mode 'pause' (the
			 * pause's own calm state), never in the calm view, the menu or
			 * while hidden. The pause counts as lesson time.
			 */
			restSleep(seconds) {
				if (own.aborted) return Promise.reject(new Abort(own.reason));
				return new Promise((resolve, reject) => {
					sleepers.push({ left: seconds, resolve, reject, token: own, rest: true });
				});
			},
			/** Whether the step is aborted (scripts may check in loops). */
			get aborted() {
				return own.aborted;
			},
			/**
			 * Seconds ahead (+) or behind (-) of the LESSON plan, counting
			 * the current step's own target as planned (QA m-4: on the
			 * scene's plan alone the first step of a scene is always
			 * behind, so S1-01.cap.4 could never be offered).
			 */
			ahead() {
				return plannedBeforeScene + scenePlanned + (step ? step.target || 0 : 0) - lessonActive;
			},
		};
		return ctx;
	}

	function newRecord(scene, step, status = 'running') {
		return {
			id: step.id,
			scene: scene.id,
			tier: step.tier,
			target: step.target,
			status,
			startedAt: performance.now() / 1000,
			active: 0,
			wall: 0,
			pages: 0,
			chars: 0,
			presses: 0,
			actions: 0,
			hints: 0,
			noAction: false,
			private: !!step.private,
		};
	}

	function finish(record, status) {
		clearPage();
		if (hooks.skipHint) hooks.skipHint(false);
		record.status = status;
		record.wall = performance.now() / 1000 - record.startedAt;
		record.active = Math.round(record.active * 100) / 100;
		record.wall = Math.round(record.wall * 100) / 100;
		// SCENES' model of a student: reading at 15 characters per second
		// and 1.5 s per press, on top of the seconds the build itself takes
		// (fades, lock-outs, holds, watched runs).
		record.modelS = Math.round((record.active + record.chars / READ_CHARS_PER_S + record.presses * SECONDS_PER_PRESS) * 10) / 10;
		if (status === 'done' && record.actions === 0) record.noAction = true;
		records.push(record);
		// UI-93: how Scene 3 was seen (played, as a diagram, skipped by the
		// teacher) is not in the log: `private` steps stay out of it (the
		// engine's records keep them for the dev driver only).
		if (record.private) {
			if (hooks.onRecord) hooks.onRecord(record);
			for (const fn of listeners) fn(record);
			return;
		}
		log.step({
			id: record.id,
			status,
			seconds: Math.round(record.active),
			hints: record.hints,
			presses: record.presses,
		});
		if (hooks.onRecord) hooks.onRecord(record);
		for (const fn of listeners) fn(record);
	}

	async function runStep(scene, step) {
		const record = newRecord(scene, step);
		current = { scene, step, record };
		if (hooks.onStep) hooks.onStep(record);
		const own = newToken();
		const ctx = makeCtx(scene, step, own);
		try {
			await step.run(ctx);
			finish(record, 'done');
		} catch (err) {
			if (!(err instanceof Abort)) {
				console.error(`[lesson] step ${step.id} failed:`, err);
				finish(record, 'failed');
				return;
			}
			if (err.reason !== 'skip') throw err;
			// The skip press is the action of a skipped step (two presses
			// on the bar in the SCENES model).
			record.actions++;
			record.presses += 2;
			clearPage();
			const after = newToken();
			if (step.skip) {
				try {
					await step.skip(makeCtx(scene, step, after));
				} catch (e) {
					if (!(e instanceof Abort)) console.error(`[lesson] skip of ${step.id} failed:`, e);
					else if (e.reason !== 'skip') throw e;
				}
			}
			finish(record, 'skipped');
		} finally {
			scenePlanned += step.target || 0;
		}
	}

	function offered(step, dropDeepen) {
		if (!onRoute(step, route)) return false;
		// A step's own condition holds on every route (Scene 3's version:
		// played, diagram or teacher skip, UI-93; S1-05's white-cell type).
		if (step.offered && !step.offered()) return false;
		if (route !== 'main') return true;
		if (step.tier === 'DEEPEN' && dropDeepen) return false;
		if (step.tier === 'EXTRA') return scenePlanned - sceneActive >= EXTRA_AHEAD_S;
		return true;
	}

	/** QA m-13: a restart asked for between two steps (no step waits). */
	function checkRestart() {
		if (restartRequested) throw new Abort('restart');
	}

	async function runScene(scene, plannedBefore) {
		plannedBeforeScene = plannedBefore;
		for (;;) {
			sceneActive = 0;
			scenePlanned = 0;
			const behind = lessonActive - plannedBefore;
			const dropDeepen = route === 'main' && behind > deepenBehindS;
			newToken();
			if (scene.enter) await scene.enter(makeCtx(scene, null, token));
			try {
				for (let i = 0; i < scene.steps.length; i++) {
					const step = scene.steps[i];
					checkRestart();
					if (!offered(step, dropDeepen)) {
						if (onRoute(step, route) || route === 'main') {
							const r = newRecord(scene, step, 'not offered');
							r.startedAt = performance.now() / 1000;
							finish(r, 'not offered');
						}
						continue;
					}
					try {
						await runStep(scene, step);
					} catch (err) {
						// A divert (Scene 3's calm panel "as a diagram", UI-24):
						// the running step ends 'diverted' and the scene goes
						// on at the named step of the same scene.
						if (!(err instanceof Abort) || err.reason !== 'divert') throw err;
						if (current && current.record.status === 'running') finish(current.record, 'diverted');
						const k = scene.steps.findIndex((x) => x.id === divertTo);
						divertTo = null;
						if (k >= 0) i = k - 1;
						continue;
					}
					checkRestart();
				}
				if (scene.exit) await scene.exit();
				return;
			} catch (err) {
				if (err instanceof Abort && err.reason === 'restart') {
					restartRequested = false;
					if (current && current.record.status === 'running') finish(current.record, 'restarted');
					if (scene.restart) await scene.restart();
					continue;
				}
				throw err;
			}
		}
	}

	async function start() {
		if (running) return;
		running = true;
		let planned = 0;
		for (const scene of scenes) {
			await runScene(scene, planned);
			planned += scene.budget || 0;
		}
		current = null;
		ended = true;
		log.save();
		if (hooks.onEnd) hooks.onEnd();
	}

	return {
		start,
		/** Once per frame: lesson clock, hint ladder, sleeps. */
		update(delta) {
			const s = getSessionState();
			const dt = Math.min(Math.max(delta, 0), 0.1);
			if (s.visibility === 'visible') headsetSeconds += dt;
			if (!running || ended) return;
			// A calm pause is planned lesson time: its clock (restSleep) and
			// the lesson's run while the student rests in it.
			const inPause = s.mode === 'pause' && s.visibility === 'visible';
			if (inPause) {
				lessonActive += dt;
				sceneActive += dt;
				if (current && current.record.status === 'running') current.record.active += dt;
			}
			if (sleepers.length) tickSleepers(dt, inPause);
			if (!s.simRunning) return;
			lessonActive += dt;
			sceneActive += dt;
			if (current && current.record.status === 'running') current.record.active += dt;
			if (page && !page.noHints) {
				page.t += dt;
				const times = HINT_TIMES[page.type] || HINT_TIMES.press;
				const since = page.t - page.R;
				let level = 0;
				for (let i = 0; i < 3; i++) if (since >= times[i]) level = i + 1;
				if (level > page.level) setHintLevel(level);
			}
		},
		/** An event from the stage: { type, id?, action?, ... }. */
		emit(event) {
			const matched = [];
			const rest = [];
			for (const w of waiters) {
				let ok = false;
				try {
					ok = !!w.pred(event);
				} catch {
					ok = false;
				}
				(ok ? matched : rest).push(w);
			}
			// Every deliberate action is a press of the SCENES model (dial
			// steps, scans, holds and button presses, also wrong ones); a
			// calm-view press that no step waits for is not (QA m-14).
			if (current && event.action && (matched.length || event.type !== 'mode')) current.record.presses++;
			if (!matched.length) return false;
			waiters = rest;
			if (current && event.action) current.record.actions++;
			for (const w of matched) w.resolve(event);
			return true;
		},
		/** "Skip step" (after its two presses on the bar). */
		skip() {
			if (!current || current.record.status !== 'running') return false;
			return abort('skip');
		},
		/** Leave the running step for step `stepId` of the same scene
		 *  (Scene 3: the calm panel's "as a diagram" opens S3-91). */
		divert(stepId) {
			if (!current || current.record.status !== 'running') return false;
			if (!current.scene.steps.some((x) => x.id === stepId)) return false;
			divertTo = stepId;
			return abort('divert');
		},
		/** Menu "start this scene again" (UI-51). */
		restartScene() {
			if (!current || ended) return false;
			restartRequested = true;
			// Between two steps no script waits on the token: the scene
			// loop picks the request up before the next step (QA m-13).
			abort('restart');
			return true;
		},
		onRecord(fn) {
			listeners.push(fn);
		},
		get records() {
			return records;
		},
		get current() {
			return current ? { scene: current.scene.id, step: current.step.id, record: current.record } : null;
		},
		get page() {
			return page ? { type: page.type, R: page.R, t: page.t, level: page.level } : null;
		},
		state() {
			return {
				route,
				running,
				ended,
				restartRequested,
				lessonActive: Math.round(lessonActive * 10) / 10,
				headsetSeconds: Math.round(headsetSeconds * 10) / 10,
				step: current ? current.step.id : null,
				page: this.page,
			};
		},
	};
}
