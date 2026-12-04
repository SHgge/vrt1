/**
 * @file The cockpit's dimensions and the space it occupies, seen from the
 * design eye E (owner: xr-interaction-engineer). Pure JavaScript, no
 * three.js: src/bio's offline shell generator can import it too.
 *
 * One source for the numbers src/core/cockpit.js builds from, and the
 * predicate other modules use so that nothing is drawn INSIDE the cockpit:
 *
 *   hiddenByCockpit(dx, dy, dz, radius) -> false | 'tub' | 'well' | 'rim'
 *
 * (dx, dy, dz) is a point RELATIVE TO E in the seat frame (-Z forward, +X
 * right, +Y up), `radius` the object's bounding radius. A non-false answer
 * means: drop the object, because it lies
 *   'tub'   below the sill line: inside the cockpit tub (between the student
 *           and the sill, over the floor) or behind the sill where E cannot
 *           see it anyway;
 *   'well'  beside the seat from yaw 32, below the cheek line and not clear
 *           of the cheeks: in the deck well between sill and cheek, or
 *           touching a cheek;
 *   'rim'   near the sill line and so near E that it would touch the rim
 *           or the top of the sill's outer side.
 * Used by the S1-07 true-density shell (src/bio/shell.js), whose half shell
 * 0.75-1.11 m round E reaches below the sill line and into the wells.
 */

const DEG = 180 / Math.PI;

export const COCKPIT_DIMENSIONS = Object.freeze({
	eyeY: 1.2,
	/** Hull walls reach this far below the wall plane (UI-15 skirt). */
	skirtBottom: -0.6,
	sillInnerR: 0.61,
	sillRimR: 0.635,
	sillRimTube: 0.025,
	sillRimY: 0.84,
	sillOuterFootR: 0.95,
	cheekInnerR: 1.1,
	cheekOuterR: 1.15,
	cheekYawStart: 32,
	cheekTop: 0.99,
	floorRadius: 1.15,
});

const D = COCKPIT_DIMENSIONS;
/** Elevation from E of the rim's top (the sill line): about -27.8 deg. */
export const SILL_LINE_ELEV = Math.atan2(D.sillRimY + D.sillRimTube - D.eyeY, D.sillRimR) * DEG;
/** Distance from E to the rim's top. */
export const SILL_RIM_DIST = Math.hypot(D.sillRimR, D.sillRimY + D.sillRimTube - D.eyeY);
/** Distance from E to the rim's outer side (where a cell would touch it). */
export const SILL_RIM_OUTER_DIST = Math.hypot(D.sillRimR + D.sillRimTube, D.sillRimY - D.eyeY);
/** Elevation from E of the cheek top's inner edge: about -10.8 deg. */
export const CHEEK_LINE_ELEV = Math.atan2(D.cheekTop - D.eyeY, D.cheekInnerR) * DEG;

/**
 * @param {number} dx @param {number} dy @param {number} dz  relative to E
 * @param {number} [radius] bounding radius of the object, metres
 * @returns {false | 'tub' | 'well' | 'rim'}
 */
export function hiddenByCockpit(dx, dy, dz, radius = 0) {
	const h = Math.hypot(dx, dz);
	const dist = Math.hypot(h, dy);
	if (dist < 1e-6) return 'tub';
	const elev = Math.atan2(dy, h) * DEG;
	const ar = Math.asin(Math.min(1, radius / dist)) * DEG;
	if (elev + ar < SILL_LINE_ELEV) return 'tub';
	// Touching the rim or the top of the sill's outer side (1 cm margin).
	if (elev - ar < SILL_LINE_ELEV + 1 && dist - radius < SILL_RIM_OUTER_DIST + 0.01) return 'rim';
	const yaw = Math.abs(Math.atan2(dx, -dz) * DEG);
	// Any part in the deck well or against a cheek (its front end at yaw
	// 32 included): beyond the cheek line in yaw, below its top, and not
	// clear of its outer face.
	if (yaw + ar >= D.cheekYawStart && elev - ar < CHEEK_LINE_ELEV && h - radius < D.cheekOuterR + 0.01) return 'well';
	return false;
}
