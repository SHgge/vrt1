/**
 * @file Adapter to the ONE session state of `src/core` (owner:
 * sound-designer).
 *
 * UI-96 / SOUND_LIST D.5: the session state (visible, blurred, hidden,
 * ended) and the calm states of UI_RULES part B are published by ONE
 * source in `src/core` (xr-interaction-engineer: `src/core/session-state.js`,
 * being built in parallel). The audio engine subscribes to it and keeps
 * no watchdog, timer or visibility listener of its own.
 *
 * Until that module exists the engine runs on the stub below. The adapter
 * accepts what a session-state source is likely to publish and folds it
 * into one KIND:
 *
 *   running   lesson running, session visible
 *   calm      calm view (student- or app-entered)      -> SND-CALM-IN / OUT
 *   pause     calm pause C1-01 / C2-01                 -> SND-CALM-IN / OUT
 *   menu      the student's menu                       -> SND-UI-MENU / CALM-OUT
 *   teacher   the teacher page                         -> no cue / CALM-OUT
 *   system    wrap-up notice, 30-minute stop, panels    -> no cue / CALM-OUT
 *   welcome   "welcome back" panel after hidden        -> no cue / SND-SYS-RESUME
 *   blurred   system menu over the scene (UI-111)      -> no cue either way
 *   hidden    session hidden, or no XR frame for 0.5 s -> SND-SYS-OFF + suspend
 *   ended     session ended                            -> as hidden
 *
 * Accepted source shapes: the module namespace of
 * `src/core/session-state.js` (`getSessionState()`,
 * `subscribeSessionState(fn)`), or any object with `subscribe(fn)`
 * (returning an unsubscribe function) and one of `get()`, `getState()` or
 * `state`. The published value may be a kind string, or a snapshot with
 * `visibility` ('visible' | 'visible-blurred' | 'blurred' | 'hidden' |
 * 'ended'), `mode` (a kind) or `calm` (boolean), `cause` ('welcome-back'
 * marks the "welcome back" calm state) and `heartbeatRests` / `monitorLive`
 * (UI-44 rests: time stopped, an age-dial run, the S1-07 hold).
 *
 * Usage in src/index.js (integration):
 *   import * as sessionState from './core/session-state.js';
 *   bindSessionState(sessionState);
 */

const KINDS = [
	'running',
	'calm',
	'pause',
	'menu',
	'teacher',
	'system',
	'welcome',
	'blurred',
	'hidden',
	'ended',
];

const ALIASES = {
	visible: 'running',
	run: 'running',
	lesson: 'running',
	step: 'running',
	'visible-blurred': 'blurred',
	calmview: 'calm',
	'calm-view': 'calm',
	calmpause: 'pause',
	'calm-pause': 'pause',
	welcomeback: 'welcome',
	'welcome-back': 'welcome',
	wrapup: 'system',
	stop: 'system',
};

/** @returns {string} one of KINDS ('running' if unknown) */
export function normalizeSession(raw) {
	if (raw === null || raw === undefined) return 'running';
	if (typeof raw === 'string') return kindOf(raw);
	if (typeof raw !== 'object') return 'running';
	const vis = raw.visibility || raw.session || raw.xr || 'visible';
	const v = kindOf(String(vis));
	if (v === 'hidden' || v === 'ended' || v === 'blurred') return v;
	const mode = raw.mode || raw.state || raw.kind;
	if (typeof mode === 'string') {
		const k = kindOf(mode);
		if (k === 'calm' && raw.cause === 'welcome-back') return 'welcome';
		return k;
	}
	if (raw.calm === true) return 'calm';
	return 'running';
}

/**
 * A heartbeat rest of UI-44 that is not a calm state (time stopped, an
 * age-dial run, the S1-07 hold), published by the session state.
 */
export function restOf(raw) {
	if (!raw || typeof raw !== 'object') return false;
	if (Array.isArray(raw.heartbeatRests)) return raw.heartbeatRests.length > 0;
	return raw.monitorLive === false && normalizeSession(raw) === 'running';
}

/**
 * The session state's own `monitorLive` (UI_RULES J.10 ruling 8: the
 * session state owns the flag), or null if the source publishes none.
 */
export function liveOf(raw) {
	if (!raw || typeof raw !== 'object') return null;
	return typeof raw.monitorLive === 'boolean' ? raw.monitorLive : null;
}

function kindOf(name) {
	const n = name.toLowerCase();
	if (KINDS.includes(n)) return n;
	return ALIASES[n] || 'running';
}

/** Reads the current value of a source, whatever its shape. */
export function readSource(source) {
	if (!source) return 'running';
	if (typeof source.getSessionState === 'function')
		return source.getSessionState();
	if (typeof source.get === 'function') return source.get();
	if (typeof source.getState === 'function') return source.getState();
	return source.state;
}

/** Subscribes to a source of any accepted shape; returns unsubscribe. */
export function subscribeSource(source, fn) {
	let unsub = null;
	if (typeof source.subscribeSessionState === 'function')
		unsub = source.subscribeSessionState(fn);
	else if (typeof source.subscribe === 'function') unsub = source.subscribe(fn);
	return typeof unsub === 'function' ? unsub : null;
}

/**
 * A stand-in session state with the same shape, for the dev scene and
 * for the time before `src/core/session-state.js` exists.
 */
export function createSessionStub(initial = 'running') {
	let value = initial;
	const listeners = [];
	return {
		get: () => value,
		set(next) {
			if (next === value) return;
			value = next;
			for (let i = 0; i < listeners.length; i++) listeners[i](value);
		},
		subscribe(fn) {
			listeners.push(fn);
			return () => {
				const i = listeners.indexOf(fn);
				if (i >= 0) listeners.splice(i, 1);
			};
		},
		isStub: true,
	};
}
