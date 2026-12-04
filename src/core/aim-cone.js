/**
 * @file The aim cone of UI_RULES UI-63 (owner: xr-interaction-engineer):
 * the numbers and an allocation-free test that a scene's `pick(origin,
 * dir)` (src/core/interactions.js `registerScan`) can use for each of its
 * objects. The scene keeps its own loop over its objects (it knows where
 * its cells are and how fast they cross the view); this file only says
 * whether one point is inside the cone and how far off the ray axis.
 *
 *   AIM_CONE                      half-angle 3 degrees, 0.75-10 m, 20 deg/s,
 *                                 candidate kept 0.3 s
 *   coneTest(origin, dir, x, y, z, out, cone?) -> boolean
 *       true if the point (x, y, z) lies inside the cone round the ray
 *       (origin, unit dir) and between cone.minM and cone.maxM from the
 *       origin; writes out.angle (radians off the axis) and out.dist.
 *
 * Typical pick (nearest to the ray axis wins, as UI-63 states):
 *
 *   const hit = { angle: 0, dist: 0 };
 *   function pick(origin, dir) {
 *     let best = null, bestAngle = Infinity;
 *     for (const cell of cells) {
 *       if (!coneTest(origin, dir, cell.x, cell.y, cell.z, hit)) continue;
 *       if (angularSpeed(cell, hit.dist) > AIM_CONE.maxDegPerS) continue;
 *       if (hit.angle < bestAngle) { bestAngle = hit.angle; best = cell; }
 *     }
 *     return best;
 *   }
 */

const DEG = Math.PI / 180;

export const AIM_CONE = Object.freeze({
	halfAngleDeg: 3,
	minM: 0.75,
	maxM: 10,
	maxDegPerS: 20,
	keepS: 0.3,
});

/**
 * @param {{x:number,y:number,z:number}} origin
 * @param {{x:number,y:number,z:number}} dir   unit vector
 * @param {number} x @param {number} y @param {number} z  the object's centre
 * @param {{ angle: number, dist: number }} out
 * @param {{ halfAngleDeg: number, minM: number, maxM: number }} [cone]
 * @returns {boolean}
 */
export function coneTest(origin, dir, x, y, z, out, cone = AIM_CONE) {
	const dx = x - origin.x;
	const dy = y - origin.y;
	const dz = z - origin.z;
	const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
	if (dist < cone.minM || dist > cone.maxM) return false;
	const c = (dx * dir.x + dy * dir.y + dz * dir.z) / dist;
	if (c <= 0) return false;
	const angle = Math.acos(Math.min(1, c));
	if (angle >= cone.halfAngleDeg * DEG) return false;
	out.angle = angle;
	out.dist = dist;
	return true;
}
