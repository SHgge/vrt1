/**
 * @file The Update 01 lesson plan as data (owner: lesson-designer; T-007
 * Wave B1 part 1; SCENES part U, D-018, D-024, D-025). Pure functions, no
 * Three.js: the scene scripts declare their steps, this module orders them,
 * sets the Update 01 tiers and the route lists, and drops what the plan
 * retires.
 *
 * Gate: the plan is used ONLY with `preview=1&u01=1` on the link
 * (u01FromLocation). Without it the step lists are exactly those of the
 * T-006 preview (and, without `preview=1`, the published Scenes 0-1): a
 * step marked `u01: 'only'` is dropped, a step marked `u01: 'never'` kept.
 * The gate goes when Wave B2 has wired the exhibits and the playthrough
 * driver knows the new steps (src/dev/scene-play.js, qa-verifier).
 *
 * Step marks read here (set by the scene scripts):
 *   u01: 'only'    a step of the Update 01 plan (new: S0-07, S0-09, S2-11,
 *                  S3-11, S3-12, S4-10, S5-05; S5-03 in its merged form)
 *   u01: 'never'   a step the plan replaces (S2-05, S2-06 -> S2-11; the
 *                  T-006 form of S5-03)
 *   completes      the completion condition of SCENES U.5 (documentation
 *                  for the audit hooks of N-11; the script implements it)
 */

/**
 * Per scene (engine scene id): the order of the plan (SCENES U.8; steps
 * off the main route stay in place: EXTRA, the short-route bridge, the
 * Scene 3 versions), the tiers and design seconds that change (U.6) and
 * the retired ids (U.7).
 */
export const U01_SCENES = Object.freeze({
	0: {
		order: ['S0-01', 'S0-02', 'S0-03', 'S0-04', 'S0-07', 'S0-09', 'S0-05', 'S0-06'],
		tiers: { 'S0-05': 'EXTRA' },
		targets: { 'S0-06': 35 },
	},
	1: {
		order: ['S1-01', 'S1-02', 'S1-03', 'S1-04', 'S1-05', 'S1-06', 'S1-07', 'S1-08', 'S1-09'],
		tiers: { 'S1-05': 'EXTRA' },
	},
	C1: { order: ['C1-01'] },
	2: {
		// S2-02 moves before S2-01 (asked at the model); S2-11 replaces
		// S2-05 and S2-06; S2-07 is retired as a Scene 2 step.
		order: ['S2-02', 'S2-01', 'S2-03', 'S2-04', 'S2-11', 'S2-08', 'S2-09', 'S2-90'],
		retired: ['S2-05', 'S2-06', 'S2-07'],
		targets: { 'S2-02': 25 },
	},
	3: {
		order: ['S3-01', 'S3-91', 'S3-02', 'S3-03', 'S3-04', 'S3-05', 'S3-06', 'S3-11', 'S3-12', 'S3-07', 'S3-08', 'S3-90'],
	},
	C2: { order: ['C2-01'] },
	4: {
		order: ['S4-01', 'S4-02', 'S4-03', 'S4-04', 'S4-05', 'S4-06', 'S4-10', 'S4-07', 'S4-08', 'S4-09'],
		tiers: { 'S4-02': 'EXTRA', 'S4-03': 'DEEPEN' },
		targets: { 'S4-03': 40, 'S4-06': 45 },
	},
	5: {
		// S5-05 replaces S5-01 (retired); S5-03 is "Bat's advice".
		order: ['S5-05', 'S5-02', 'S5-03', 'S5-04'],
		retired: ['S5-01'],
		targets: { 'S5-04': 30 },
	},
});

/** The jury demo of the plan (SCENES B.4, sixth revision); demo5 without
 *  the Scene 4 block. D-033 (2) trim to <= 7:30: S1-07 leaves the demo (the
 *  true-size view stays offered on the cutaway's stand, «Бодит цус», a
 *  free tool the presenter can show at S0-09). */
export const U01_DEMO_STEPS = Object.freeze([
	'S0-01',
	'S0-07',
	'S0-09',
	'S0-06',
	'S1-01',
	'S1-03',
	'S2-02',
	'S2-04',
	'S2-11',
	'S3-01',
	'S3-02',
	'S3-03',
	'S3-05',
	'S3-91',
	'S3-06',
	'S4-04',
	'S4-06',
	'S5-04',
]);
const DEMO5_DROPPED = new Set(['S4-04', 'S4-06']);

/** Design seconds of the plan per scene (SCENES U.9 "Design s now"). */
export const U01_SCENE_BUDGETS = Object.freeze({ 0: 260, 1: 215, C1: 60, 2: 250, 3: 285, C2: 60, 4: 230, 5: 160 });

/** The `u01=1` gate: only together with the preview (`preview=1`). */
export function u01FromLocation(search = typeof location !== 'undefined' ? location.search : '') {
	try {
		const q = new URLSearchParams(search);
		return q.get('preview') === '1' && q.get('u01') === '1';
	} catch {
		return false;
	}
}

/**
 * The routes that offer a step under the plan (route.js onRoute reads
 * `routes` first): main always; short for the SHORT tier; demo / demo5 by
 * the plan's list. A step that names its own routes keeps them (S2-90
 * short only, the calm pauses main only, S3-11 / S3-12 main only).
 */
function planRoutes(step, tier) {
	if (step.routes) return step.routes;
	const r = ['main'];
	if (tier === 'SHORT') r.push('short');
	if (U01_DEMO_STEPS.includes(step.id)) {
		r.push('demo');
		if (!DEMO5_DROPPED.has(step.id)) r.push('demo5');
	}
	return r;
}

/**
 * The steps of one scene under a plan. Without the plan: the T-006 list
 * (steps marked `u01: 'only'` removed). With it: retired and `never` steps
 * removed, the rest in the plan's order with the plan's tier and routes.
 * Throws when the plan names a step the scene does not have, or the scene
 * has a step the plan does not place (a silent drop would hide a step).
 * @param {{ id: number|string, steps: object[] }} scene
 * @param {boolean} on
 * @returns {object[]}
 */
export function planSteps(scene, on) {
	if (!on) return scene.steps.filter((s) => s.u01 !== 'only');
	const plan = U01_SCENES[scene.id];
	if (!plan) return scene.steps.filter((s) => s.u01 !== 'only');
	const retired = new Set(plan.retired || []);
	const kept = scene.steps.filter((s) => s.u01 !== 'never' && !retired.has(s.id));
	const byId = new Map(kept.map((s) => [s.id, s]));
	const out = [];
	for (const id of plan.order) {
		const s = byId.get(id);
		if (!s) throw new Error(`plan-u01: scene ${scene.id} has no step ${id}`);
		const tier = (plan.tiers && plan.tiers[id]) || s.tier;
		const target = (plan.targets && plan.targets[id]) || s.target;
		out.push({ ...s, tier, target, routes: planRoutes(s, tier) });
		byId.delete(id);
	}
	if (byId.size) throw new Error(`plan-u01: scene ${scene.id} steps not placed: ${[...byId.keys()].join(', ')}`);
	return out;
}
