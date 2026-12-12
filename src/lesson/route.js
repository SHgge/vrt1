/**
 * @file Route presets of the lesson link (owner: lesson-designer; SCENES
 * part B and the step tiers of "Conventions").
 *
 * A route is a PRESET of the link, never a menu item (UI-91):
 *   route=main   (default) the 40-minute lesson: SHORT, MAIN and DEEPEN
 *                steps; EXTRA only when the student is at least 30 s ahead
 *                of the scene budget; DEEPEN dropped when the student is
 *                more than 90 s behind at a scene boundary (pace keeper)
 *   route=short  station rotation: SHORT steps only (B.2), plus the steps
 *                that name the route in `routes` (the bridge S2-90)
 *   route=demo   the jury demo, 6 minutes (B.4): its own step list
 *   route=demo5  the 5-minute form: the demo WITHOUT the Scene 4 block
 *   route=hands  route V5 only (`preview=1&u02=1&hands=1`, T-011): the
 *                short hands-on route, about 6 minutes (the first minute
 *                with the hands, the heart in the hand, the ride, the
 *                rescue by hand, the twin experiment, the end); its steps
 *                name the route themselves (src/lesson/plan-u02.js). On any
 *                other link the name stands for `demo`
 * This is student-path code (a preset), not a dev parameter.
 *
 * Scene 3 presets (UI-93; SCENES S3-90, S3-91; F.2): `s3=diagram` (the
 * per-headset preset: Scene 3 as the four still drawings of S3-91) and
 * `s3=skip` (the class preset: the bridge S3-90 instead of Scene 3). They
 * are presets of the link (and later of the teacher page); the choice is
 * not on the state line and not in the log (UI-93).
 */

export const ROUTES = Object.freeze(['main', 'short', 'demo', 'demo5', 'hands']);

/** The jury demo's steps (SCENES B.4, fourth revision): Scenes 0-5. */
const DEMO_STEPS = new Set([
	'S0-01',
	'S0-06',
	'S1-01',
	'S1-03',
	'S1-07',
	'S2-02',
	'S2-04',
	'S2-05',
	'S3-01',
	'S3-02',
	'S3-03',
	'S3-05',
	// The diagram version of S3-02..S3-05 (UI-93 preset or the calm
	// panel's "as a diagram"): it replaces demo steps, so it is a demo step.
	'S3-91',
	'S3-06',
	'S4-04',
	'S4-06',
	'S5-04',
]);
/** The 5-minute form leaves out the Scene 4 block (B.4: Scene 4 is the
 *  extension content LO6, H.2 item 5). */
const DEMO5_DROPPED = new Set(['S4-04', 'S4-06']);

/** Pace keeper thresholds (SCENES "Conventions"). */
export const EXTRA_AHEAD_S = 30;
export const DEEPEN_BEHIND_S = 90;

function param(search, key) {
	try {
		return new URLSearchParams(search).get(key);
	} catch {
		return null;
	}
}

const DEFAULT_SEARCH = () => (typeof location !== 'undefined' ? location.search : '');

/** The route of this visit, from the link (`route=`); 'main' otherwise.
 *  `hands` only on route V with the hands layer asked for, else `demo`. */
export function routeFromLocation(search = DEFAULT_SEARCH()) {
	const r = param(search, 'route');
	if (r === 'hands') return u02FromLocation(search) && param(search, 'hands') === '1' ? r : 'demo';
	return ROUTES.includes(r) ? r : 'main';
}

export const SCENE3_PRESETS = Object.freeze(['play', 'diagram', 'skip']);

/** The Scene 3 preset of this visit (`s3=`); 'play' otherwise (UI-93). */
export function scene3PresetFromLocation(search = DEFAULT_SEARCH()) {
	const p = param(search, 's3');
	return SCENE3_PRESETS.includes(p) ? p : 'play';
}

/**
 * Whether a step is offered on a route, before the pace keeper.
 * A step may name its routes itself (`routes: ['short']`, the bridge
 * S2-90); otherwise the demo routes use their lists and the short route
 * takes the SHORT tier.
 * @param {{ id: string, tier: string, routes?: string[] }} step
 * @param {string} route
 */
export function onRoute(step, route) {
	if (step.routes) return step.routes.includes(route);
	if (route === 'demo') return DEMO_STEPS.has(step.id);
	if (route === 'demo5') return DEMO_STEPS.has(step.id) && !DEMO5_DROPPED.has(step.id);
	if (route === 'short') return step.tier === 'SHORT';
	return true;
}

/** True on the two demo routes (variants of some steps). */
export function isDemo(route) {
	return route === 'demo' || route === 'demo5';
}


/** Calm pause lengths of the link preset `pause=` (SCENES F.2: 60, 45 or 0;
 *  default 60). A value outside the list is ignored, never raised. */
export const PAUSE_LENGTHS = Object.freeze([60, 45, 0]);
/** Of a pause's length, the last 15 s are its page's reading time after
 *  "continue" appears (SCENES C1-01 / C2-01: budget 60, "continue" after
 *  45 s); a length of 0 shows "continue" at once. */
const PAUSE_READ_S = 15;

/** The calm pauses' length of this visit (`pause=`), 60 otherwise. */
export function pauseLengthFromLocation(search = DEFAULT_SEARCH()) {
	const n = Number(param(search, 'pause'));
	return param(search, 'pause') !== null && PAUSE_LENGTHS.includes(n) ? n : 60;
}

/** Seconds before a calm pause offers "continue" for a pause length. */
export function pauseWaitSeconds(length) {
	return Math.max(0, length - PAUSE_READ_S);
}

/**
 * The PREVIEW gate of the next scenes (T-006, owner's preview of 2026-12-04):
 * `preview=1` on the link adds calm pause 1, Scene 2 and Scene 3 (and later
 * Scenes 4-5) after Scene 1. Without it the lesson is exactly the published
 * Scenes 0-1 (src/scenes/lesson-app.js keeps its scene list and does not
 * fetch the preview chunks). A preset of the link, like `route=`; not a
 * dev parameter and not a menu item.
 */
export function previewFromLocation(search = DEFAULT_SEARCH()) {
	return param(search, 'preview') === '1';
}

/**
 * The Update 02 gate (T-008; SCENES part V): `u02=1` together with the
 * preview (`preview=1`). It wins over `u01=1`. The route V plan, scripts
 * and strings are fetched only then (boot chunk `boot-u02`).
 */
export function u02FromLocation(search = DEFAULT_SEARCH()) {
	return previewFromLocation(search) && param(search, 'u02') === '1';
}

/**
 * Route V4 (T-010, D-053; V4-TEACHER-PLAN 2.6): where the five questions
 * are answered. `quiz=vr` in the headset (W11), `paper` on the worksheet
 * (Part 0), `off` not at all. Defaults: main `vr`, short `paper`, the demo
 * routes `off`. A preset of the link, like `route=`.
 */
export const QUIZ_PRESETS = Object.freeze(['vr', 'paper', 'off']);
export function quizFromLocation(search = DEFAULT_SEARCH(), route = routeFromLocation(search)) {
	const p = param(search, 'quiz');
	if (QUIZ_PRESETS.includes(p)) return p;
	return route === 'main' ? 'vr' : route === 'short' ? 'paper' : 'off';
}

/**
 * Route V4 wrap-up and stop (V4-TEACHER-PLAN 2.6): minutes of headset
 * time. From `last` the lesson jumps to the five questions (W11) when the
 * quiz is in VR, else to the end (W12); a student already in W11 or later
 * goes on. At `stop` the running step is left and only the end (W12, the
 * call) is offered. The teacher may lower them; 28 / 30 stay the maxima.
 */
export const V4_PRESETS = Object.freeze({ last: 19, stop: 22, lastMax: 28, stopMax: 30 });
export function v4PresetsFromLocation(search = DEFAULT_SEARCH()) {
	const read = (k, def, max) => {
		const v = param(search, k);
		const n = Number(v);
		return v !== null && Number.isFinite(n) && n > 0 ? Math.min(n, max) : def;
	};
	const last = read('last', V4_PRESETS.last, V4_PRESETS.lastMax);
	const stop = Math.max(last, read('stop', V4_PRESETS.stop, V4_PRESETS.stopMax));
	return { last, stop };
}
