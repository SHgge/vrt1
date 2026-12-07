/**
 * @file Population tier (owner: quest-render-engineer).
 *
 * docs/agent/PERF_BUDGET.md D.1, D.3, D.5, F step 4. ONE multiplier k
 * scales EVERY cell population and the clot together (red cells,
 * platelets, white cells, activated platelets, fibrin, trapped cells), so
 * the count ratios FACTS promises never change with the tier.
 *
 *   P100  k 1.0   the DEFAULT since DC-020 (rule B.3 at 90 Hz)
 *   P50   k 0.5   first fallback (ladder step 4); tier_min until ART L-2
 *   P25   k 0.25  floor: built and labelled, never reached by the governor
 *                 while tier_min is P50
 *
 * How owners use it (no owner keeps its own copy of these numbers):
 *   - Build every instance buffer for P100 (`POPULATION_P100`), ordered
 *     near to far, and draw `tierCount(n)` of it (`InstancedMesh.count`).
 *   - `onTierChange(fn)`: fn(tierId, k, reason) runs when the tier changes;
 *     lower `count` there and recompute the label's N from the counts
 *     actually submitted (F step 4: the label never states a wrong N).
 *     A change happens only while the view is covered (src/render/cover.js),
 *     so it never pops in a visible scene.
 *   - `getStateBudget(stateId)`: the limits of D.5 for a scene state at the
 *     tier in force (audits, perf presets).
 *
 * Module state, no per-frame work, no allocation after a change.
 */
import { BUDGET } from './budget.js';

/** Ladder order, highest first (PERF_BUDGET F step 4). */
export const TIER_LADDER = Object.freeze(['p100', 'p50', 'p25']);

export const TIER_K = Object.freeze({ p100: 1, p50: 0.5, p25: 0.25 });

/** Lowest tier the governor may step down to. P50 until ART experiment
 *  L-2 accepts a lower picture (rule B.3 point 4; open point 1). */
export const TIER_MIN = 'p50';

/** Default tier (D.5 `default_tier`). */
export const TIER_DEFAULT = BUDGET.default_tier;

/**
 * The cell ride's population tier (Update 02, D.7 rule V-R7): the ride
 * builds its populations ONCE at boot at this tier, whatever the lesson's
 * tier, and the governor never changes it inside a ride (V-R5). P50 until
 * DC-V02-R1 holds V-R6 at P100; for that run the URL parameter
 * `ridetier=p100` builds the ride at P100 (read once at load; inert
 * without it). Owners: `tierCount(base, RIDE_TIER)` when building
 * `Ride_Root`'s populations.
 */
export const RIDE_TIER = (() => {
	try {
		const raw = new URLSearchParams(location.search).get('ridetier');
		if (raw === 'p100' || raw === 'p50' || raw === 'p25') return raw;
		if (raw !== null) console.error(`[render] ridetier=${raw}: use p100, p50 or p25`);
	} catch {
		// no location: the default
	}
	return 'p50';
})();

/**
 * Instance ceilings at P100 (D.1, D.2, D.3; per class). The sim and bio
 * owners build their buffers to these sizes; `tierCount` gives what is
 * drawn at the tier in force. Platelets: one per 20 red cells (F-015,
 * BIO AB-01); S1's lane layout realises slightly fewer (268 / 165), which
 * is allowed: these are ceilings.
 */
export const POPULATION_P100 = Object.freeze({
	scene1: Object.freeze({
		redNear: 250,
		redMid: 1200,
		redFar: 4000,
		platelets: 272,
		white: 8,
	}),
	scenes23: Object.freeze({
		redNear: 150,
		redMid: 700,
		redFar: 2500,
		platelets: 168,
		white: 4,
	}),
	clot: Object.freeze({
		activatedPlatelets: 600,
		fibrinSegments: 3000,
		trappedCells: 400,
		passingPlatelets: 250,
	}),
	/** True-density shell of S1-07 (not scaled by k; D.2): drawn in full
	 *  at P100 and P50, the picture form at P25. */
	densityShell: Object.freeze({ red: 1238, platelets: 62, white: 2 }),
});

/** Instances moved by the CPU per frame, per scene (D.3; not scaled). */
export const CPU_MOVED_MAX = Object.freeze({ S1: 50, S2: 100, S3: 300 });

let current = TIER_DEFAULT;
const listeners = [];
/** Last changes, for the read-outs (at most HISTORY_MAX entries). */
const history = [];
const HISTORY_MAX = 16;

/** @returns {'p100'|'p50'|'p25'} the tier in force */
export function getTier() {
	return current;
}

/** @returns {number} k of the tier in force */
export function getTierK() {
	return TIER_K[current];
}

/**
 * Instances to draw of a P100 buffer of `base` at the tier in force (or
 * the given tier). Rounded half up, as the D.1 table is (250 x 0.25 = 63).
 */
export function tierCount(base, tierId = current) {
	return Math.round(base * TIER_K[tierId]);
}

/** S1-07's form at a tier (D.2 decided table): 'shell' or 'picture'. */
export function densityForm(tierId = current) {
	return tierId === 'p25' ? 'picture' : 'shell';
}

/**
 * Sets the tier. Callers: the governor (under a cover), the boot choice,
 * dev scenes. Listeners run synchronously in the same frame, so counts and
 * the label change together.
 *
 * @param {'p100'|'p50'|'p25'} tierId
 * @param {string} [reason]
 * @returns {boolean} true if the tier changed
 */
export function setTier(tierId, reason = 'set') {
	if (TIER_K[tierId] === undefined)
		throw new Error(`unknown tier "${tierId}" (p100, p50, p25)`);
	if (tierId === current) return false;
	const from = current;
	current = tierId;
	if (history.length >= HISTORY_MAX) history.shift();
	history.push({
		at: Math.round(performance.now()),
		from,
		to: tierId,
		reason,
	});
	for (let i = 0; i < listeners.length; i++) {
		try {
			listeners[i](current, TIER_K[current], reason);
		} catch (err) {
			console.error('[render] tier listener failed:', err);
		}
	}
	return true;
}

/** One ladder step down, never below `floor` (default TIER_MIN). */
export function stepTierDown(reason = 'governor', floor = TIER_MIN) {
	const i = TIER_LADDER.indexOf(current);
	if (i >= TIER_LADDER.indexOf(floor)) return false;
	return setTier(TIER_LADDER[i + 1], reason);
}

/** One ladder step up, never above the default tier. */
export function stepTierUp(reason = 'governor') {
	const i = TIER_LADDER.indexOf(current);
	if (i <= TIER_LADDER.indexOf(TIER_DEFAULT)) return false;
	return setTier(TIER_LADDER[i - 1], reason);
}

/**
 * @param {(tierId: string, k: number, reason: string) => void} fn
 * @returns {() => void} removes the listener
 */
export function onTierChange(fn) {
	listeners.push(fn);
	return () => {
		const i = listeners.indexOf(fn);
		if (i !== -1) listeners.splice(i, 1);
	};
}

/** @returns {object[]} a copy of the recent tier changes (read-outs) */
export function tierHistory() {
	return history.slice();
}

/**
 * The limits of one scene state (D.5 row) at a tier. Triangles: the row's
 * `triangles_<tier>` where it exists (p100, p50), else the tier ceiling
 * (p25 has no per-state row: PERF_BUDGET G.6).
 *
 * @param {string} stateId one of STATE_IDS (src/render/budget.js)
 * @param {'p100'|'p50'|'p25'} [tierId]
 */
export function getStateBudget(stateId, tierId = current) {
	const row = BUDGET.state[stateId];
	if (!row) throw new Error(`unknown budget state "${stateId}"`);
	const own = row[`triangles_${tierId}`];
	return {
		state: stateId,
		tier: tierId,
		triangles: own !== undefined ? own : BUDGET.tier_ceiling_triangles[tierId],
		trianglesFrom: own !== undefined ? `state ${stateId}` : `tier ceiling`,
		tierCeilingTriangles: BUDGET.tier_ceiling_triangles[tierId],
		draws: row.draws,
		drawsTarget: BUDGET.draws_target,
		drawsHard: BUDGET.draws_hard,
		programs: row.programs,
		programsTotal: BUDGET.programs_total,
		textureMib: row.texture_mib,
		geometryMib: row.geometry_mib,
		cpuInstances: row.cpu_instances,
	};
}
