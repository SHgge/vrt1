/**
 * @file Route presets of the lesson link (owner: lesson-designer; SCENES
 * part B and the step tiers of "Conventions").
 *
 * A route is a PRESET of the link, never a menu item (UI-91):
 *   route=main   (default) the 40-minute lesson: SHORT, MAIN and DEEPEN
 *                steps; EXTRA only when the student is at least 30 s ahead
 *                of the scene budget; DEEPEN dropped when the student is
 *                more than 90 s behind at a scene boundary (pace keeper)
 *   route=short  station rotation: SHORT steps only (B.2)
 *   route=demo   the jury demo, 6 minutes (B.4): its own step list
 *   route=demo5  the 5-minute form (same steps in Scenes 0-1)
 * This is student-path code (a preset), not a dev parameter.
 */

export const ROUTES = Object.freeze(['main', 'short', 'demo', 'demo5']);

/** The jury demo's steps in Scenes 0-1 (SCENES B.4). */
const DEMO_STEPS = new Set(['S0-01', 'S0-06', 'S1-01', 'S1-03', 'S1-07']);

/** Pace keeper thresholds (SCENES "Conventions"). */
export const EXTRA_AHEAD_S = 30;
export const DEEPEN_BEHIND_S = 90;

/** The route of this visit, from the link (`route=`); 'main' otherwise. */
export function routeFromLocation(search = typeof location !== 'undefined' ? location.search : '') {
	let r = null;
	try {
		r = new URLSearchParams(search).get('route');
	} catch {
		r = null;
	}
	return ROUTES.includes(r) ? r : 'main';
}

/**
 * Whether a step is offered on a route, before the pace keeper.
 * @param {{ id: string, tier: string }} step
 * @param {string} route
 */
export function onRoute(step, route) {
	if (route === 'demo' || route === 'demo5') return DEMO_STEPS.has(step.id);
	if (route === 'short') return step.tier === 'SHORT';
	return true;
}

/** True on the two demo routes (variants of some steps). */
export function isDemo(route) {
	return route === 'demo' || route === 'demo5';
}
