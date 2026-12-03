/**
 * @file Keep-out of flowing cells in front of the UI shell (owner:
 * hemodynamics-sim-engineer; UI_RULES J.10 ruling 7).
 *
 * Cells pass at eye level from 1.0 m outwards (S1 E.7), but the panels,
 * label strip, control bar and instrument slots stand on the UI shell
 * 1.16-1.34 m from E (flat quads; their corners are farther than their
 * centres). A cell must never cut a plate or stand between the eye and it.
 *
 * Rule (design choice): inside the sight cone of the UI zones (the union
 * of the zone rectangles of src/core/layout.js, without the world window W
 * and the wall target WT, widened by MARGIN_DEG), a cell whose centre is
 * nearer to E than R_HIDDEN is not drawn, and it grows back to full size
 * by R_FULL. Across the cone's edges it grows over MARGIN_DEG. The
 * mechanism is the shrink of UI-07 (a change of size, not of distance, so
 * nothing approaches; never a pop). Measured from the DESIGN eye E, not
 * the live head: the plates are fixed in the seat frame.
 *
 * Lanes are NOT cut: a lane through the cone carries cells everywhere
 * else along the slab, so no cell-free corridor appears (S1 B.3). The
 * class areas and N do not change; the hidden volume is under 0.5 m^3 of
 * the 125 m^3 scan window (0.4 %), inside the rounding of the label.
 */
import { Y_EYE } from './params.js';
import { ZONES } from '../core/layout.js';

/** Centre of a cell this near to E inside the cone: not drawn. Plates
 *  reach 1.34 m (a 42-degree quad at 1.25 m); plus a red cell's radius. */
export const UI_R_HIDDEN = 1.45;
/** Full size from here. */
export const UI_R_FULL = 1.65;
/** Width of the soft edge of the cone, degrees. */
export const UI_MARGIN_DEG = 4;

const DEG = Math.PI / 180;

/** Union rectangle (yaw half-width, elevation range) of the UI zones. */
export function uiConeFromZones(zones = ZONES) {
	let yawMax = 0;
	let elevMin = Infinity;
	let elevMax = -Infinity;
	for (const [key, z] of Object.entries(zones)) {
		if (key === 'W' || key === 'WT') continue;
		yawMax = Math.max(yawMax, Math.abs(z.yaw[0]), Math.abs(z.yaw[1]));
		elevMin = Math.min(elevMin, z.elev[0]);
		elevMax = Math.max(elevMax, z.elev[1]);
	}
	return { yawMax, elevMin, elevMax };
}

/**
 * Uniform values for the vertex chunk: [sin yaw max, sin elev min, sin
 * elev max, on] and [R_HIDDEN, R_FULL, sin margin, design eye height]. The cone in sines
 * (cheap per vertex; the margin is taken in sine units at the edge).
 */
export function uiKeepoutUniformValues(cone = uiConeFromZones()) {
	const m = UI_MARGIN_DEG;
	return {
		a: [
			Math.sin((cone.yawMax + 1) * DEG),
			Math.sin((cone.elevMin - 1) * DEG),
			Math.sin((cone.elevMax + 1) * DEG),
			1,
		],
		b: [UI_R_HIDDEN, UI_R_FULL, Math.sin(m * DEG), Y_EYE],
	};
}

function smooth01(x) {
	if (x <= 0) return 0;
	if (x >= 1) return 1;
	return x * x * (3 - 2 * x);
}

/**
 * Scale factor (0..1) of a cell centred at (x, y, z) in the population
 * frame, E at (0, eyeY, 0); a = uniform a, b = uniform b. The same
 * arithmetic as the GLSL below.
 */
export function uiKeepoutScale(x, y, z, eyeY, a, b) {
	if (!(a[3] > 0.5)) return 1;
	const dy = y - eyeY;
	const h = Math.sqrt(x * x + z * z);
	const d = Math.sqrt(h * h + dy * dy);
	if (d >= b[1] || h < 1e-6) return 1;
	const sYaw = Math.abs(x) / h;
	const sEl = dy / Math.max(d, 1e-6);
	const fwd = smooth01((-z / h + 0.1) / 0.2);
	const inYaw = 1 - smooth01((sYaw - a[0]) / b[2]);
	const inEl =
		(1 - smooth01((a[1] - sEl) / b[2])) * (1 - smooth01((sEl - a[2]) / b[2]));
	const cone = fwd * inYaw * inEl;
	const near = 1 - smooth01((d - b[0]) / (b[1] - b[0]));
	return 1 - cone * near;
}

/** GLSL of uiKeepoutScale (uses flowSmooth of the flow chunk). */
export const UI_KEEPOUT_GLSL = /* glsl */ `
float flowUiScale( vec3 p, float eyeY ) {
	if ( flowUi.w < 0.5 ) return 1.0;
	float dy = p.y - eyeY;
	float h = length( p.xz );
	float d = length( vec2( h, dy ) );
	if ( d >= flowUi2.y || h < 1e-6 ) return 1.0;
	float sYaw = abs( p.x ) / h;
	float sEl = dy / max( d, 1e-6 );
	float fwd = flowSmooth( ( -p.z / h + 0.1 ) / 0.2 );
	float inYaw = 1.0 - flowSmooth( ( sYaw - flowUi.x ) / flowUi2.z );
	float inEl = ( 1.0 - flowSmooth( ( flowUi.y - sEl ) / flowUi2.z ) ) * ( 1.0 - flowSmooth( ( sEl - flowUi.z ) / flowUi2.z ) );
	float near = 1.0 - flowSmooth( ( d - flowUi2.x ) / ( flowUi2.y - flowUi2.x ) );
	return 1.0 - fwd * inYaw * inEl * near;
}
`;
