/**
 * @file Prescribed flow field, cockpit hull ridge and the travel clock
 * (owner: hemodynamics-sim-engineer; S1 parts C, E.7, G.4).
 *
 * Kinematic, not CFD: the axial speed is the parabola of F-049 written
 * from the wall, u(y) = g_w y (1 - y / D); every cell position follows
 * from ONE scalar G (accumulated wall shear strain in shown time):
 *   dG / dtau = g_w x w x q x c / K,    s = s0 + y0 (1 - y0 / D) G
 * Near the seat the flow is steady (w = 1 for every K above 1, S1 C.5):
 * the heartbeat drives the gauge and the sound, never the cells.
 *
 * Artery frame used by the whole module (scene metres):
 *   s  along the axis, positive downstream, 0 at the cockpit
 *   y  distance from the wall (0 at the wall, R on the axis)
 *   a  arc length along the wall across the stream, 0 at the cockpit,
 *      positive towards seat-forward
 * Seat frame (the frame of the meshes): +Y up out of the wall, -Z
 * seat-forward, X along the axis; the flow runs towards +X * FLOW_DIR.
 */
import {
	HULL,
	K_DEFAULT,
	K_RAMP_SECONDS,
	LUMEN_D,
	LUMEN_R,
	MAX_STEP_SECONDS,
	WALL_SHEAR_RATE,
} from './params.js';

/** Direction of the stream in the seat frame: +1 = towards +X (left to
 *  right for a student facing -Z). One sign for every artery scene
 *  (UI_RULES UI-15). Design choice. */
export const FLOW_DIR = 1;

/** Smoothstep of S1 C.5: 0 below 0, 3x^2 - 2x^3, 1 above 1. */
export function smooth01(x) {
	if (x <= 0) return 0;
	if (x >= 1) return 1;
	return x * x * (3 - 2 * x);
}

/** Profile shape y (1 - y / D): speed per unit G of a lane at wall
 *  distance y0 (S1 C.2). */
export function laneTravel(y0) {
	return y0 * (1 - y0 / LUMEN_D);
}

/** Axial speed at wall distance y, m/s of scene, for a factor K and a
 *  local near-wall factor c (1 in the healthy artery; S1 C.7). */
export function profileSpeed(y, K, c = 1) {
	return (WALL_SHEAR_RATE * c * laneTravel(y)) / K;
}

/** Local shear rate du/dy at wall distance y, per second of shown time. */
export function localShear(y, K, c = 1) {
	return (WALL_SHEAR_RATE * c * (1 - (2 * y) / LUMEN_D)) / K;
}

/** Height of the cockpit hull ridge over the wall at (s, a) (S1 E.7). */
export function hullHeight(s, a) {
	const as = Math.abs(s);
	if (as >= HULL.ls) return 0;
	const along = (1 + Math.cos((Math.PI * s) / HULL.ls)) / 2;
	const a1 =
		HULL.flatHalfWidth + HULL.flatWiden * smooth01(as / HULL.widenLength);
	const across = 1 - smooth01((Math.abs(a) - a1) / HULL.flankWidth);
	return HULL.h0 * along * across;
}

/**
 * Seat-frame position of a point at axial s, unlifted wall distance y0,
 * arc a, with the hull lift H(s, a) when `hull` is on. Writes out[0..2].
 */
export function arteryToSeat(s, y0, a, hull, out) {
	const y = hull ? y0 + hullHeight(s, a) : y0;
	const r = LUMEN_R - y;
	const th = a / LUMEN_R;
	out[0] = FLOW_DIR * s;
	out[1] = LUMEN_R - r * Math.cos(th);
	out[2] = -r * Math.sin(th);
	return out;
}

/**
 * The travel clock: G and the slow-motion factor K with its 1 s ramp.
 * `update(dt)` is the only per-frame call; it allocates nothing.
 */
export function createFlowClock(options = {}) {
	const state = {
		G: 0,
		K: options.K || K_DEFAULT,
		targetK: options.K || K_DEFAULT,
		/** Local near-wall factor c (S1 C.7; UI-16): 1 healthy, 1.37 shoulder. */
		c: options.c || 1,
		/** Flow as a fraction of resting flow (S1 C.7): 1 healthy, 0 occluded. */
		q: 1,
		running: true,
		/** dG / dtau now, per second of shown time. */
		rate: 0,
	};
	// Ramp in 1 / K (proportional to the speed), so the speed changes
	// linearly over the ramp.
	let rampFrom = 1 / state.K;
	let rampT = K_RAMP_SECONDS;

	function setK(K, immediate = false) {
		if (!(K > 0)) return;
		if (immediate) {
			state.K = state.targetK = K;
			rampT = K_RAMP_SECONDS;
			return;
		}
		rampFrom = 1 / state.K;
		state.targetK = K;
		rampT = 0;
	}

	function update(dt) {
		if (!(dt > 0)) return state.G;
		const step = dt > MAX_STEP_SECONDS ? MAX_STEP_SECONDS : dt;
		if (rampT < K_RAMP_SECONDS) {
			rampT = Math.min(K_RAMP_SECONDS, rampT + step);
			const f = rampT / K_RAMP_SECONDS;
			state.K = 1 / (rampFrom + (1 / state.targetK - rampFrom) * f);
		} else state.K = state.targetK;
		// Steady flow near the seat: w = 1 for every K above 1 (S1 C.5);
		// the model has no surge parameter (ruling C-06).
		state.rate = state.running
			? (WALL_SHEAR_RATE * state.q * state.c) / state.K
			: 0;
		state.G += state.rate * step;
		return state.G;
	}

	return {
		state,
		update,
		setK,
		setRunning(on) {
			state.running = !!on;
		},
		setShoulder(c) {
			state.c = c > 0 ? c : 1;
		},
		/** Audits, screenshots, skip: set G directly (S1 G.4 setClocks). */
		setG(G) {
			state.G = G;
		},
	};
}
