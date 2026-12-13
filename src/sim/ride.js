/**
 * @file The cell ride of Update 02 (owner: hemodynamics-sim-engineer;
 * T-008 Wave B; D-036, D-037; UI_RULES V.1, UI-140..UI-150; FACTS F-208
 * rulings (1)-(18), F-207, F-148, F-014, F-015, F-048, F-053, F-056,
 * F-060; bio plan V-3..V-12; render review V-C2, V-R5..V-R7).
 *
 * The pod (xr's cockpit, never moved) is carried with the blood in the
 * near-wall lane of the LAD. Nothing is a force: ONE travel scalar G (wall
 * shear rate x shown seconds, per K) drives everything, on the GPU:
 *   - `Ride_Root` (the vessel: the art's wall stretch, the cells) slides
 *     past the still pod along seat-forward by travel = d x G (d = the
 *     eye's height above the lining, v = g d / K): ONE matrix per frame,
 *     computed from the XR frame time, never accumulated (render 2.1);
 *   - the neighbours ride the shared flow chunk in its lens mode (mode 2,
 *     no new program): in the vessel frame a cell at height y moves y x G,
 *     so against the pod it drifts by (y - d) x G: the TRUE shear drift,
 *     ahead above the lane, back below it, still in the lane (F-208 (2),
 *     UI-148); along the axis only; spin = half the shear / K (F-208 (4));
 *   - the S-curve: the speed factor f(t) ramps 0 -> 1 by smoothstep, holds,
 *     ramps back (UI-143), so the travel is an exact integral of time.
 * The neighbours never cut each other or the pod and never come within
 * RIDE.clearanceM of the eye line over any ride (layout checked for every
 * G up to RIDE.gMaxCheck); the populated box wraps beyond 22 m ahead and
 * behind, in complete haze (render V-C2).
 *
 *   const ride = createRide({ seed });  // tier RIDE_TIER (V-R7)
 *   (built ONCE at boot; population tierCount(n, RIDE_TIER) of
 *   src/render/tier.js: P50 until DC-V02-R1, V-R7)
 *   seatFrame.add(ride.root);                     // 'Ride_Root'
 *   artWallStretch -> ride.root.add(...)          // at y = ride.wallY
 *   ride.prepare(1);                              // the still START pose
 *   on the press:  ride.start(timeSeconds);       // cue 1.2 s, then motion
 *   per frame:     ride.update(timeSeconds, headWorld);
 *   calm press:    ride.calm(timeSeconds);        // speed 0 within 1.0 s
 *   under the complete glass, once ride.state.stopped: ride.reset();
 *   fade form / skip: ride.seekEnd();  true-density moment: setTrueDensity
 */
import * as THREE from 'three';

import {
	DEFAULT_SEED,
	FLAT_LANE_Y,
	LOWEST_LANE_Y,
	MAGNIFICATION,
	PLATELET_SIZE_SPREAD,
	RED_DIAMETER_UM,
	RED_PER_M3,
	RIDE,
	SEED_MASK,
	SWEEP_RADIUS,
	WALL_SHEAR_RATE,
} from './params.js';
import { JEFFERY, RIDE_DENSITY, RIDE_V31 } from './params-v31.js';
import { KIND, kindDensity, twoFigures } from './lanes.js';
import { RIDE_TIER, TIER_K, tierCount } from '../render/tier.js';
import {
	applyFlowMotion,
	buildFlowGeometry,
	createFlowMesh,
	createFlowUniformSet,
} from './population.js';
import { cellIdentity, createRng, unit } from './hash.js';
import { createCellMaterial } from '../bio/cell-material.js';
import { createPlateletGeometry } from '../bio/small-cells.js';
import { createRbcGeometry } from '../bio/rbc-geometry.js';
import { smooth01 } from './flow.js';
import { upTwoFigures } from './cutaway.js';

const DEG = Math.PI / 180;

/** Ride magnification: the pod's red-cell outline over a true red cell
 *  (F-208 (1), (13); 2.4 m -> 307,692, shown as 310,000). */
export const RIDE_MAGNIFICATION = RIDE.podDiameterM / (RED_DIAMETER_UM.mode * 1e-6);
/** Scene-1 metres per ride metre (the near-wall rules of S1 D.4 at this
 *  scale) and the cells' size factor against the Scene-1 geometry. */
const EQ = MAGNIFICATION / RIDE_MAGNIFICATION;
const SIZE = RIDE_MAGNIFICATION / MAGNIFICATION;
/** True red cells per cubic metre of ride scene (F-014: 625 per m^3 at
 *  20,000x, scaled; about 0.17: centres about 1.8 m apart, F-208). */
export const RIDE_RED_PER_M3 = RED_PER_M3 * EQ * EQ * EQ;
const D = RIDE.eyeWallM;
const G_WALL = WALL_SHEAR_RATE;
/** The window is long: a lane holds one cell; no lane wraps in sight. */
const L_RIDE = RIDE.box.lengthM;
/** True-density lanes never wrap. */
const L_STILL = 4096;
/** Cell sizes at this scale (S1 E.6 sweep radii; F-002, F-017). */
const RC = Object.freeze({ red: SWEEP_RADIUS.red * SIZE, platelet: SWEEP_RADIUS.platelet * SIZE });
/** Half the rim thickness of the largest red cell (F-002: 2.6 um) and
 *  half a platelet's 1.0 um (F-017), +10 % size: a flat cell's height. */
const FLAT_HALF = Object.freeze({
	red: 0.5 * 2.6e-6 * RIDE_MAGNIFICATION * (RED_DIAMETER_UM.max / RED_DIAMETER_UM.mode),
	platelet: 0.5 * 1.0e-6 * RIDE_MAGNIFICATION * (1 + PLATELET_SIZE_SPREAD),
});
/** Lowest lane (S1 D.4: a red cell lying flat on the lining, no cell-free
 *  band, F-055), at this scale. */
const Y_LOW = LOWEST_LANE_Y / EQ;
/** The pod in the cross-section (lens y lateral, z height above the
 *  lining): an ellipse round its centre (clearance only; xr/art own it). */
const POD_CY = D - RIDE.eyeAboveFloorM + RIDE.podHeightM / 2;
const POD_A = RIDE.podDiameterM / 2;
const POD_B = RIDE.podHeightM / 2;
/** Jeffery orbit (JEFFERY; bio V3 2.2): aspect a, turn phase per unit G
 *  a / (1 + a^2), tilt limit (rad). The chunk reads them from flowModel4. */
const JA = JEFFERY.aspect;
const JRATE = JA / (1 + JA * JA);
const JTILT = JEFFERY.tiltDeg * DEG;

/** Turning of a ride red cell (deg/s) at scene shear s: lying along the
 *  flow, the peak of a flip, one full turn (s); JEFFERY's orbit. */
export function rideSpin(shear) {
	return {
		minDegS: (shear * JRATE * JA) / DEG,
		maxDegS: (shear * JRATE) / JA / DEG,
		meanDegS: (shear * JRATE) / DEG,
		turnSeconds: (2 * Math.PI) / (shear * JRATE),
	};
}

/* ------------------------------------------------------------------ */
/* K and the motion profile (UI-142, UI-143, UI-144; shared with xr    */
/* and the sound).                                                     */
/* ------------------------------------------------------------------ */

/** K for a target v/d and v: in the near-wall lane v/d = g / K and
 *  v = g d / K (UI_RULES V.1), so K = max(g / (v/d), g d / v), rounded UP
 *  to two figures (the label never claims slower than drawn). */
export function rideK({ vd = RIDE.vdPlanning, v = RIDE.vPlanning } = {}) {
	return upTwoFigures(Math.max(G_WALL / vd, (G_WALL * D) / v));
}

/** The default K of the lesson's rides (planning values: v/d <= 0.20 and
 *  v <= 0.6 m/s): 2,200 at d 3.5 m. */
export const RIDE_K = rideK();
/** Travel G of the packed view shown while moving (RIDE_V31.trueMoveSeconds
 *  at the cruise of RIDE_K): its layout is checked over this much drift. */
const TRUE_MOVE_G = (G_WALL / RIDE_K) * RIDE_V31.trueMoveSeconds;

/**
 * A ride's motion profile, every limit of UI-142..UI-144 enforced (a ramp
 * too short for the acceleration limits is lengthened, a K too small for
 * the speed limits is raised; both reported in `warnings`).
 * @param {{ seconds?: number, rampSeconds?: number, K?: number,
 *   vd?: number, v?: number, ride?: number }} [o] `ride` 1..3 = the
 *   lesson's ride lengths; `vd` (and optional `v`) = a DC-UI-30 row.
 */
export function createRideProfile(o = {}) {
	const warnings = [];
	let seconds = o.seconds || (o.ride ? RIDE.rides[o.ride - 1] : RIDE.rides[0]);
	// Route V3.1 (D-047 (4)): `band` RIDE_V31.lengthBand for its 30 s ride.
	const band = o.band || RIDE.lengthBand;
	let K = o.K || (o.vd ? upTwoFigures(G_WALL / o.vd) : RIDE_K);
	const kMin = Math.max(G_WALL / RIDE.vdLimit, (G_WALL * D) / RIDE.vLimit);
	if (K < kMin) {
		warnings.push(`K ${K} below the UI-142 limit; raised to ${upTwoFigures(kMin)}`);
		K = upTwoFigures(kMin);
	}
	const shear = G_WALL / K;
	const v = shear * D;
	let ramp = o.rampSeconds || o.ramp || RIDE.rampSeconds;
	// Smoothstep: peak acceleration 1.5 v / T (UI-143).
	const rampMin = Math.max((1.5 * v) / RIDE.accelLimit, (1.5 * shear) / RIDE.aOverDLimit);
	if (ramp < rampMin) {
		warnings.push(`ramp ${ramp} s too short for UI-143 at v ${v.toFixed(3)} m/s; lengthened to ${(Math.ceil(rampMin * 100) / 100).toFixed(2)} s`);
		ramp = Math.ceil(rampMin * 100) / 100;
	}
	if (ramp < RIDE.rampBand[0] || ramp > RIDE.rampBand[1]) warnings.push(`ramp ${ramp} s outside 2-4 s (UI-143)`);
	if (seconds < band[0] || seconds > band[1]) warnings.push(`length ${seconds} s outside ${band[0]}-${band[1]} s (UI-144)`);
	if (seconds < 2 * ramp) seconds = 2 * ramp;
	const cruise = seconds - 2 * ramp;
	if (cruise / seconds < RIDE.cruiseShareMin) warnings.push(`cruise ${(cruise / seconds).toFixed(2)} of the ride < 0.5 (UI-144)`);
	const travelFactor = seconds - ramp;
	return Object.freeze({
		seconds,
		rampSeconds: ramp,
		cruiseSeconds: cruise,
		K,
		/** Scene shear rate g / K (per s) = v / d. */
		shear,
		vd: shear,
		v,
		d: D,
		peakAccel: (1.5 * v) / ramp,
		peakAOverD: (1.5 * shear) / ramp,
		/** Shown (real-time) seconds of flow in the whole ride. */
		shownSeconds: travelFactor / K,
		/** G and travel (m) at the stop. */
		Gend: shear * travelFactor,
		travelEnd: v * travelFactor,
		/** Real distance the lane's blood moves in the ride, micrometres
		 *  (F-208: micrometres, never "through the body"). */
		realMicrometres: ((v * travelFactor) / RIDE_MAGNIFICATION) * 1e6,
		warnings: Object.freeze(warnings),
	});
}

/**
 * The sim's constants in the form of xr's computeRideProfile (src/core/
 * ride.js): the same d, M, shear and K (v/d = g / RIDE_K exactly), for
 * ride n (1..3) or a DC-UI-30 row { vd, ramp, seconds }.
 */
export function rideProfileInputs(n = 1) {
	const p = typeof n === 'object' ? createRideProfile(n) : createRideProfile({ ride: n });
	return {
		wallDistanceM: D,
		podDiameterM: RIDE.podDiameterM,
		shearRate: G_WALL,
		vd: p.vd,
		vCap: RIDE.vLimit,
		rampS: p.rampSeconds,
		cruiseS: p.cruiseSeconds,
		cueS: RIDE.cueSeconds,
		shape: 'smoothstep',
	};
}

/** Route V3.1 ride n (1: the journey, 30 s; 2 or 3: flow back, 18 s) as
 *  createRideProfile / rideProfileInputs options (prepare(n) takes it). */
export function rideV31(n = 1) {
	return { seconds: RIDE_V31.rides[n > 1 ? 1 : 0], band: RIDE_V31.lengthBand };
}

/** Speed factor 0..1 at tau seconds after the first motion (smoothstep up,
 *  cruise, smoothstep down; 0 outside). Shared: xr, the sound. */
export function rideSpeedFactor(tau, p) {
	if (tau <= 0 || tau >= p.seconds) return 0;
	const r = p.rampSeconds;
	if (tau < r) return smooth01(tau / r);
	if (tau > p.seconds - r) return smooth01((p.seconds - tau) / r);
	return 1;
}

/** Integral of the speed factor (seconds of cruise-equivalent motion):
 *  travel = v x this; G = (g / K) x this. Exact, not accumulated. */
export function rideTravelFactor(tau, p) {
	const r = p.rampSeconds;
	if (tau <= 0) return 0;
	if (tau >= p.seconds) return p.seconds - r;
	if (tau < r) {
		const u = tau / r;
		return r * (u * u * u - 0.5 * u * u * u * u);
	}
	if (tau <= p.seconds - r) return 0.5 * r + (tau - r);
	const u = (tau - (p.seconds - r)) / r;
	return 0.5 * r + p.cruiseSeconds + r * (u - u * u * u + 0.5 * u * u * u * u);
}

/** The calm stop (UI-146): from speed factor f0, smoothstep down to 0 over
 *  RIDE.calmStopSeconds. Factor and its integral at s seconds after the
 *  press. */
function calmFactor(s, f0) {
	const T = RIDE.calmStopSeconds;
	if (s <= 0) return f0;
	if (s >= T) return 0;
	return f0 * (1 - smooth01(s / T));
}
function calmTravel(s, f0) {
	const T = RIDE.calmStopSeconds;
	const u = Math.max(0, Math.min(1, s / T));
	return f0 * T * (u - u * u * u + 0.5 * u * u * u * u);
}

/* ------------------------------------------------------------------ */
/* The lanes: neighbours of the moving ride, and the still true-density */
/* layout. Cross-section: X lateral (lens y), Y height over the lining  */
/* (lens z); x along the axis (lens x, +x = the flow = seat-forward).   */
/* ------------------------------------------------------------------ */

function flatOf(kind, Y) {
	return Y * EQ < FLAT_LANE_Y[kind];
}

/** Cross-section extent of a cell centred at height Y: [lateral, vertical]. */
function extentOf(kind, Y) {
	return flatOf(kind, Y) ? [RC[kind], FLAT_HALF[kind]] : [RC[kind], RC[kind]];
}

/** May a moving-ride cell's centre line pass at (X, Y)? Clear of the eye
 *  line, the pod, the lining, inside the box. */
function laneAllowed(kind, X, Y) {
	if (Y < Y_LOW || Y > RIDE.box.topM || Math.abs(X) > RIDE.box.halfWidthM) return false;
	const flat = flatOf(kind, Y);
	const [ex, ey] = extentOf(kind, Y);
	// A tumbling cell needs its sweep radius above the lining (S1 E.2).
	if (!flat && Y < RC[kind]) return false;
	const dx = Math.max(0, Math.abs(X) - ex);
	const dy = Math.max(0, Math.abs(Y - D) - ey);
	if (flat ? Math.hypot(dx, dy) < RIDE.clearanceM : Math.hypot(X, Y - D) - ex < RIDE.clearanceM) return false;
	const ax = POD_A + ex + RIDE.podClearanceM;
	const ay = POD_B + ey + RIDE.podClearanceM;
	const ux = X / ax;
	const uy = (Y - POD_CY) / ay;
	return ux * ux + uy * uy >= 1;
}

/** Do two moving lanes ever come closer than their sweep spheres over G
 *  in [0, gMax]? (exact: the along-axis gap is linear in G, modulo L) */
function lanesClash(a, b, gMax) {
	const c = Math.hypot(a.X - b.X, a.Y - b.Y);
	const s = a.rc + b.rc + 0.05;
	if (c >= s) return false;
	const need = Math.sqrt(s * s - c * c);
	const d0 = b.x0 - a.x0;
	const d1 = d0 + (b.Y - a.Y) * gMax;
	const lo = Math.min(d0, d1) - need;
	const hi = Math.max(d0, d1) + need;
	const n0 = Math.ceil(lo / L_RIDE);
	const n1 = Math.floor(hi / L_RIDE);
	// Some multiple of L inside (lo, hi): the gap passes through 0 +- need.
	return n1 >= n0;
}

/** True red cells whose centre may lie in the moving ride's box (allowed
 *  cross-section x density x length): the thinning's numerator (F-148). */
function rideTrueRed() {
	const step = 0.1;
	let sum = 0;
	for (let Y = step / 2; Y < RIDE.box.topM; Y += step)
		for (let X = -RIDE.box.halfWidthM + step / 2; X < RIDE.box.halfWidthM; X += step)
			if (laneAllowed('red', X, Y)) sum += kindDensity('red', Y * EQ) * step * step;
	return sum * L_RIDE * RIDE_RED_PER_M3;
}

/**
 * Rings of lane distance from the eye line (RIDE_DENSITY.binM wide) with
 * the true red-cell weight of each (allowed area x near-wall density) x
 * the grade (drawn per true cell falls with distance, never rises):
 * cumulative shares for buildRideLanes. Event time, once.
 */
let binsMemo = null;
function redBins() {
	if (binsMemo) return binsMemo;
	const step = 0.1;
	const w = [];
	for (let Y = step / 2; Y < RIDE.box.topM; Y += step)
		for (let X = -RIDE.box.halfWidthM + step / 2; X < RIDE.box.halfWidthM; X += step) {
			if (!laneAllowed('red', X, Y)) continue;
			const rho = Math.hypot(X, Y - D);
			const b = Math.floor(rho / RIDE_DENSITY.binM);
			while (w.length <= b) w.push(0);
			w[b] += kindDensity('red', Y * EQ) * Math.max(0.05, 1 - RIDE_DENSITY.grade * rho);
		}
	const total = w.reduce((a, v) => a + v, 0);
	let c = 0;
	binsMemo = { cdf: w.map((v) => (c += v / total)) };
	return binsMemo;
}

/** Half chord of a lane at cross-section distance rho from the eye line
 *  inside a sphere of radius r round the eye. */
function halfChord(rho, r) {
	return r > rho ? Math.sqrt(r * r - rho * rho) : 0;
}

/**
 * True red cells in the shell r0..r1 (m) round the eye (F-148 method on
 * the ride: allowed lanes x the near-wall density x the chord in the
 * shell); `ahead` = the forward half only. Event time (a 0.1 m grid).
 */
export function rideTrueRedIn(r0, r1, ahead = false) {
	const step = 0.1;
	let sum = 0;
	for (let Y = Math.max(0, D - r1) + step / 2; Y < Math.min(RIDE.box.topM, D + r1); Y += step)
		for (let X = -r1 + step / 2; X < r1; X += step) {
			const rho = Math.hypot(X, Y - D);
			if (rho >= r1 || !laneAllowed('red', X, Y)) continue;
			sum += kindDensity('red', Y * EQ) * step * step * (halfChord(rho, r1) - halfChord(rho, r0));
		}
	return sum * (ahead ? 1 : 2) * RIDE_RED_PER_M3;
}

/**
 * Drawn red cells in the same shell: every drawn lane (rank within the
 * red cells below `limit`) counts the share of its period L it spends
 * there (its cell cycles the whole period; the shells used lie inside the
 * populated window at every ride travel). Event time.
 */
export function rideDrawnRedIn(lanes, limit, r0, r1, ahead = false) {
	let sum = 0;
	let rank = 0;
	for (const l of lanes) {
		if (l.kind !== 'red') continue;
		if (rank++ >= limit) continue;
		const rho = Math.hypot(l.X, l.Y - D);
		sum += (halfChord(rho, r1) - halfChord(rho, r0)) / l.L;
	}
	return sum * (ahead ? 1 : 2);
}

/** Sample a lane height with the near-wall densities of S1 D.4 (red a
 *  little scarcer, platelets a little denser near the wall: F-053, F-056;
 *  no white cell within 15 um: F-060 - none is drawn, see below). */
function sampleY(kind, rng) {
	const top = RIDE.box.topM;
	const max = kind === 'platelet' ? kindDensity('platelet', 0) : 1;
	for (let n = 0; n < 1000; n++) {
		const Y = Y_LOW + rng() * (top - Y_LOW);
		if (rng() * max <= kindDensity(kind, Y * EQ)) return Y;
	}
	return top / 2;
}

/**
 * The neighbours of the moving ride at full population (k = 1), in the
 * order they were placed (a uniform random subsample = the first share:
 * the half population is the first half, no rebuild at a tier change).
 * White cells: none. With F-015's 1 per 714 red cells, 240 drawn red
 * cells hold 0.34 of one; thinned by the same share (F-148) none is drawn,
 * so no label is needed (art V.4.4's optional white cell would need one).
 * Red lanes by rings of distance from the eye line (RIDE_DENSITY): the
 * drawn density never rises with distance at any tier (bio R-1).
 */
export function buildRideLanes({ seed = DEFAULT_SEED } = {}) {
	const rng = createRng((seed ^ 0x52494445) >>> 0);
	const nRed = RIDE.red;
	const nPlt = Math.round(nRed * RIDE.plateletShare * kindDensity('platelet', 0.5 * RIDE.box.topM * EQ));
	const kinds = [];
	for (let i = 0; i < nRed; i++) kinds.push('red');
	// Platelets interleaved so every prefix keeps 1 : 20 (F-015).
	for (let j = 0; j < nPlt; j++) kinds.splice(Math.min(kinds.length, Math.round(((j + 0.5) * (nRed + nPlt)) / nPlt)), 0, 'platelet');
	const lanes = [];
	let rejected = 0;
	const bins = redBins();
	let iRed = 0;
	for (const kind of kinds) {
		let placed = null;
		// Red: the ring of lane distance from the eye line by a prefix-
		// stratified sequence (radical inverse) over the graded weights, so
		// every tier's share keeps a drawn density that never rises with
		// distance (F-148 round 2026-12-10); within the ring by area and
		// the near-wall density. Platelets as before (by height).
		let r0 = 0;
		let r1 = 0;
		if (kind === 'red') {
			let u = 0;
			for (let f = 0.5, n = ++iRed; n > 0; f /= 2, n >>= 1) u += f * (n & 1);
			let b = 0;
			while (b < bins.cdf.length - 1 && bins.cdf[b] <= u) b++;
			r0 = b * RIDE_DENSITY.binM;
			r1 = r0 + RIDE_DENSITY.binM;
		}
		for (let attempt = 0; attempt < 4000 && !placed; attempt++) {
			let Y;
			let X;
			if (kind === 'red') {
				const r = Math.sqrt(r0 * r0 + rng() * (r1 * r1 - r0 * r0));
				const a = 2 * Math.PI * rng();
				X = r * Math.cos(a);
				Y = D + r * Math.sin(a);
				if (rng() > kindDensity('red', Y * EQ)) continue;
			} else {
				Y = sampleY(kind, rng);
				X = (2 * rng() - 1) * RIDE.box.halfWidthM;
			}
			const x0 = (rng() - 0.5) * L_RIDE;
			if (!laneAllowed(kind, X, Y)) continue;
			const flat = flatOf(kind, Y);
			if (kind === 'red' && !flat && Y < RC.red) continue;
			const cand = { kind, X, Y, x0, rc: RC[kind], flat };
			let clash = false;
			for (const o of lanes)
				if (lanesClash(o, cand, RIDE.gMaxCheck)) {
					clash = true;
					break;
				}
			if (clash) {
				rejected++;
				continue;
			}
			placed = cand;
		}
		if (!placed) continue;
		placed.id = lanes.length;
		placed.rank = lanes.length;
		placed.near = Math.hypot(placed.X, placed.Y - D) < RIDE.nearLodM;
		placed.L = L_RIDE;
		// Mode 2: x = t - floor(t / L) L - L / 2 with t = phase + y G.
		placed.phase = placed.x0 + 0.5 * L_RIDE;
		lanes.push(placed);
	}
	const trueRed = rideTrueRed();
	return {
		lanes,
		red: lanes.filter((l) => l.kind === 'red').length,
		platelets: lanes.filter((l) => l.kind === 'platelet').length,
		whites: 0,
		trueRed,
		rejected,
	};
}

/* CPU twin of the chunk's orientation and size in mode 2 (no wrap here:
 * the true-density lanes are still and never wrap). */
function bodyAxes(kind, id, Y, G, out) {
	// Body matrix columns c0, c1, c2 (body = spin * qm, or the flat turn).
	const flat = Y * EQ < FLAT_LANE_Y[kind];
	let c0x, c0y, c0z, c1x, c1y, c1z, c2x, c2y, c2z;
	if (flat) {
		const psi = 2 * Math.PI * unit(id, 1);
		const cp = Math.cos(psi);
		const sp = Math.sin(psi);
		c0x = cp; c0y = 0; c0z = -sp;
		c1x = 0; c1y = 1; c1z = 0;
		c2x = sp; c2y = 0; c2z = cp;
	} else {
		const u1 = unit(id, 1);
		const u2 = 2 * Math.PI * unit(id, 2);
		const u3 = 2 * Math.PI * unit(id, 3);
		// Jeffery form (the chunk's mode-2 branch with flowModel4.x > 0).
		const th = JRATE * G + u2;
		const tl = JTILT * (2 * u1 - 1);
		const [c1, s1, c3, s3] = [Math.cos(tl), Math.sin(tl), Math.cos(u3), Math.sin(u3)];
		const jm = [c3 * c1, c3 * s1, -s3, -s1, c1, 0, s3 * c1, s3 * s1, c3];
		const q1 = Math.sqrt(1 - u1);
		const q2 = Math.sqrt(u1);
		const x = q1 * Math.sin(u2);
		const y = q1 * Math.cos(u2);
		const z = q2 * Math.sin(u3);
		const w = q2 * Math.cos(u3);
		const xx = x * x, yy = y * y, zz = z * z, xy = x * y, xz = x * z, yz = y * z, wx = w * x, wy = w * y, wz = w * z;
		// qm columns.
		const m = JA > 0 ? jm : [
			1 - 2 * (yy + zz), 2 * (xy + wz), 2 * (xz - wy),
			2 * (xy - wz), 1 - 2 * (xx + zz), 2 * (yz + wx),
			2 * (xz + wy), 2 * (yz - wx), 1 - 2 * (xx + yy),
		];
		const phi = JA > 0 ? Math.atan2(JA * Math.sin(th), Math.cos(th)) : 0.5 * G;
		const cf = Math.cos(phi);
		const sf = Math.sin(phi);
		// spin columns (1,0,0), (0,cf,sf), (0,-sf,cf): spin * v = (v0, cf v1 - sf v2, sf v1 + cf v2).
		const sp = (i) => [m[i], cf * m[i + 1] - sf * m[i + 2], sf * m[i + 1] + cf * m[i + 2]];
		[c0x, c0y, c0z] = sp(0);
		[c1x, c1y, c1z] = sp(3);
		[c2x, c2y, c2z] = sp(6);
	}
	// flowRot = basis * body, basis * v = (v.z, v.x, v.y) (bw = +y, bn = +z, bf = +x).
	out.c0 = [c0z, c0x, c0y];
	out.c1 = [c1z, c1x, c1y];
	out.c2 = [c2z, c2x, c2y];
	out.flat = flat;
	return out;
}

/** Drawn diameter and thickness half (ride metres) of a cell identity. */
function sizeOf(kind, id) {
	const u4 = unit(id, 4);
	if (kind === 'red') {
		const { min, mode, max } = RED_DIAMETER_UM;
		const fc = (mode - min) / (max - min);
		const dia = u4 < fc ? min + Math.sqrt(u4 * (max - min) * (mode - min)) : max - Math.sqrt((1 - u4) * (max - min) * (max - mode));
		const s = dia / mode;
		return { a: 0.5 * dia * 1e-6 * RIDE_MAGNIFICATION, c: 0.5 * 2.6e-6 * RIDE_MAGNIFICATION * s, scale: s };
	}
	const s = 1 + PLATELET_SIZE_SPREAD * (2 * u4 - 1);
	return { a: 0.5 * 3.6e-6 * RIDE_MAGNIFICATION * s, c: 0.5 * 1.0e-6 * RIDE_MAGNIFICATION * s, scale: s };
}

/** Surface sample points of a cell (oblate disc: rim ring, two inner
 *  rings, the two faces) in lens coordinates. */
function samplePoints(cell) {
	const pts = [];
	const { a, c } = cell.size;
	const ax = cell.axes;
	const push = (px, py, pz) => {
		pts.push([
			cell.pos[0] + ax.c0[0] * px + ax.c1[0] * py + ax.c2[0] * pz,
			cell.pos[1] + ax.c0[1] * px + ax.c1[1] * py + ax.c2[1] * pz,
			cell.pos[2] + ax.c0[2] * px + ax.c1[2] * py + ax.c2[2] * pz,
		]);
	};
	for (let i = 0; i < 16; i++) {
		const t = (2 * Math.PI * i) / 16;
		push(a * Math.cos(t), 0, a * Math.sin(t));
		if (i % 2 === 0) {
			push(0.7 * a * Math.cos(t), 0.8 * c, 0.7 * a * Math.sin(t));
			push(0.7 * a * Math.cos(t), -0.8 * c, 0.7 * a * Math.sin(t));
		}
	}
	push(0, 0.5 * c, 0);
	push(0, -0.5 * c, 0);
	return pts;
}

/** Is a lens-frame point inside the cell's oblate spheroid (+ margin)? */
function insideCell(cell, p, margin) {
	const dx = p[0] - cell.pos[0];
	const dy = p[1] - cell.pos[1];
	const dz = p[2] - cell.pos[2];
	const ax = cell.axes;
	const lx = dx * ax.c0[0] + dy * ax.c0[1] + dz * ax.c0[2];
	const ly = dx * ax.c1[0] + dy * ax.c1[1] + dz * ax.c1[2];
	const lz = dx * ax.c2[0] + dy * ax.c2[1] + dz * ax.c2[2];
	const a = cell.size.a + margin;
	const c = cell.size.c + margin;
	return (lx * lx + lz * lz) / (a * a) + (ly * ly) / (c * c) < 1;
}

/**
 * The still true-density moment (F-208 (5)/(15), bio V-8, SCENES V3-03):
 * red cells at TRUE density (F-014, F-053's near-wall share) and platelets
 * (F-015, F-056) round the stopped pod, placed by random sequential
 * placement with an exact-orientation overlap test (the identity the
 * shader draws): oriented discs that touch but never cut each other or
 * the pod. Coordinates relative to the pod (x ahead). Random placement
 * jams below the true volume share; `share` reports what was reached and
 * the art's packed-cell backdrop closes the rest (F-148 condition 2).
 */
export function buildTrueDensityLanes({ seed = DEFAULT_SEED, moveG = TRUE_MOVE_G, moveSteps = 4 } = {}) {
	const rng = createRng((seed ^ 0x54525545) >>> 0);
	const B = RIDE.trueBox;
	const len = B.behindM + B.aheadM;
	// True count in the box (pod excluded approximately by its volume).
	let trueRed = 0;
	const step = 0.1;
	for (let Y = Y_LOW; Y < B.topM; Y += step) trueRed += kindDensity('red', Y * EQ) * step;
	trueRed *= 2 * B.halfWidthM * len * RIDE_RED_PER_M3;
	trueRed -= ((4 / 3) * Math.PI * POD_A * POD_A * POD_B) * RIDE_RED_PER_M3;
	const target = Math.min(RIDE.trueMax, Math.round(trueRed));
	const targetPlt = Math.round(target * RIDE.plateletShare * kindDensity('platelet', 0));
	const cells = [];
	const grid = new Map();
	const cellKey = (x, y, z) => `${Math.floor(x / 3)},${Math.floor(y / 3)},${Math.floor(z / 3)}`;
	const neighbours = (p) => {
		const out = [];
		const gx = Math.floor(p[0] / 3);
		const gy = Math.floor(p[1] / 3);
		const gz = Math.floor(p[2] / 3);
		for (let i = -1; i <= 1; i++)
			for (let j = -1; j <= 1; j++)
				for (let k = -1; k <= 1; k++) {
					const list = grid.get(`${gx + i},${gy + j},${gz + k}`);
					if (list) for (const c of list) out.push(c);
				}
		return out;
	};
	const eye = [0, 0, D];
	let attempts = 0;
	const want = [];
	for (let i = 0; i < target; i++) want.push('red');
	for (let j = 0; j < targetPlt; j++) want.splice(Math.round(((j + 0.5) * (target + targetPlt)) / Math.max(targetPlt, 1)), 0, 'platelet');
	let laneId = 0;
	for (const kind of want) {
		let done = false;
		for (let n = 0; n < 200 && !done && attempts < B.attempts; n++) {
			attempts++;
			const x = -B.behindM + rng() * len;
			const X = (2 * rng() - 1) * B.halfWidthM;
			const Y = Y_LOW + rng() * (B.topM - Y_LOW);
			if (rng() > kindDensity(kind, Y * EQ) / (kind === 'platelet' ? kindDensity('platelet', 0) : 1)) continue;
			const id = cellIdentity(laneId, 0, seed & SEED_MASK);
			const size = sizeOf(kind, id);
			const axes = bodyAxes(kind, id, Y, 0, {});
			const cell = { kind, laneId, id, x, X, Y, pos: [x, X, Y], size, axes };
			// Above the lining: the lowest point of the disc.
			const n1 = axes.c1;
			const reach = size.a * Math.sqrt(Math.max(0, 1 - n1[2] * n1[2])) + size.c * Math.abs(n1[2]);
			if (Y - reach < 0.02) continue;
			// Clear of the pod (an oblate ellipsoid round its centre) and of
			// the head by the still moment's 0.5 m (UI-148).
			const r = Math.max(size.a, size.c);
			const ex = (x * x + X * X) / ((POD_A + r + 0.1) * (POD_A + r + 0.1));
			const ey = ((Y - POD_CY) * (Y - POD_CY)) / ((POD_B + r + 0.1) * (POD_B + r + 0.1));
			if (ex + ey < 1) continue;
			if (Math.hypot(x - eye[0], X - eye[1], Y - eye[2]) - r < RIDE.trueKeepOutM + RIDE.headMoveM) continue;
			// Shown while moving (V3.1): the same three rules along the drift
			// (pod-relative x + (Y - d) g) and the turning.
			let off = false;
			for (let k = 1; k <= moveSteps && moveG > 0 && !off; k++) {
				const g = (moveG * k) / moveSteps;
				const xr = x + (Y - D) * g;
				const c1 = bodyAxes(kind, id, Y, g, {}).c1;
				const low = size.a * Math.sqrt(Math.max(0, 1 - c1[2] * c1[2])) + size.c * Math.abs(c1[2]);
				const e = (xr * xr + X * X) / ((POD_A + r + 0.1) * (POD_A + r + 0.1)) + ey;
				off = Y - low < 0.02 || e < 1 || Math.hypot(xr - eye[0], X - eye[1], Y - eye[2]) - r < RIDE.trueKeepOutM + RIDE.headMoveM;
			}
			if (off) continue;
			const pts = samplePoints(cell);
			let clash = false;
			if (moveG > 0) {
				// V3.1: shown while moving, the cells drift (x + Y g) and turn;
				// no pair may cut over g in [0, moveG] (sampled, exact shapes).
				// Shapes along the drift, made only when a neighbour is near.
				const atOf = (c) => {
					if (c.at) return c.at;
					c.at = [];
					for (let k = 0; k <= moveSteps; k++) {
						const g = (moveG * k) / moveSteps;
						const m = { size: c.size, pos: [c.x + c.Y * g, c.X, c.Y], axes: k ? bodyAxes(c.kind, c.ident, c.Y, g, {}) : c.axes };
						m.pts = k ? samplePoints(m) : c.pts || samplePoints(m);
						c.at.push(m);
					}
					return c.at;
				};
				cell.ident = id;
				cell.pts = pts;
				const reach = size.a + 0.05;
				for (const o of cells) {
					const r2 = reach + o.size.a;
					if (Math.abs(o.X - X) > r2 || Math.abs(o.Y - Y) > r2) continue;
					const x0 = x - o.x;
					const x1 = x0 + (Y - o.Y) * moveG;
					if (Math.min(x0, x1) > r2 || Math.max(x0, x1) < -r2) continue;
					for (let k = 0; k <= moveSteps && !clash; k++) {
						const g = (moveG * k) / moveSteps;
						if (Math.hypot(x0 + (Y - o.Y) * g, X - o.X, Y - o.Y) > r2) continue;
						const a = atOf(cell)[k];
						const b = atOf(o)[k];
						for (const p of a.pts) if (insideCell(b, p, 0.02)) { clash = true; break; }
						if (!clash) for (const p of b.pts) if (insideCell(a, p, 0.02)) { clash = true; break; }
					}
					if (clash) break;
				}
			} else
				for (const o of neighbours(cell.pos)) {
					if (Math.hypot(o.pos[0] - x, o.pos[1] - X, o.pos[2] - Y) > o.size.a + size.a + 0.05) continue;
					const opts = o.pts;
					for (const p of pts) if (insideCell(o, p, 0.02)) { clash = true; break; }
					if (!clash) for (const p of opts) if (insideCell(cell, p, 0.02)) { clash = true; break; }
					if (clash) break;
				}
			if (clash) continue;
			cell.pts = pts;
			cell.rc = RC[kind];
			cell.L = L_STILL;
			cell.phase = x + 0.5 * L_STILL;
			cell.x0 = x;
			cell.near = Math.hypot(x, X, Y - D) < 6;
			cell.rank = cells.length;
			cell.id = laneId;
			cell.flat = axes.flat;
			cells.push(cell);
			const key = cellKey(x, X, Y);
			if (!grid.has(key)) grid.set(key, []);
			grid.get(key).push(cell);
			laneId++;
			done = true;
		}
	}
	const red = cells.filter((c) => c.kind === 'red').length;
	return {
		lanes: cells,
		red,
		platelets: cells.length - red,
		trueRed,
		share: red / Math.max(trueRed, 1),
		attempts,
	};
}

/** Shape tests of the packed layout (the V3.1 audit, audits-v31.js). */
export const RIDE_SHAPES = { bodyAxes, samplePoints, insideCell };

/** The ride's turning (JEFFERY, bio V3 2.2): the shared chunk's random
 *  orientation and half-shear spin become a Jeffery orbit about the lateral
 *  axis, phase u2, tilt u1, roll u3 (CPU twin: bodyAxes). Patched into the
 *  ride's own materials only (route V; the chunk in the main bundle is
 *  unchanged), its own program key. */
const JEFFERY_GLSL = /* glsl */ `{float th=flowModel4.y*flowG+u2;phi=atan(flowModel4.x*sin(th),cos(th));float tl=flowModel4.z*(2.0*u1-1.0);qm=mat3(cos(tl),sin(tl),0.0,-sin(tl),cos(tl),0.0,0.0,0.0,1.0)*mat3(cos(u3),0.0,-sin(u3),0.0,1.0,0.0,sin(u3),0.0,cos(u3));}`;
const JEFFERY_AT = 'float cf = cos( phi );';
function addJeffery(material) {
	const previous = material.onBeforeCompile;
	material.onBeforeCompile = function onBeforeCompile(shader, renderer) {
		previous.call(this, shader, renderer);
		shader.vertexShader = shader.vertexShader.replace(JEFFERY_AT, JEFFERY_GLSL + JEFFERY_AT);
	};
	const previousKey = material.customProgramCacheKey;
	material.customProgramCacheKey = function customProgramCacheKey() {
		return `${previousKey.call(this)}|jeffery`;
	};
	material.needsUpdate = true;
}

/** Instance data of a lane set for one mesh (mode 2 layout). */
function dropMotionSamples(still) {
	for (const c of still.lanes) {
		delete c.at;
		delete c.ident;
	}
	return still;
}

function makeGroup(kind, name, lanes, level) {
	const n = lanes.length;
	const laneData = new Float32Array(4 * n);
	const slotData = new Float32Array(4 * n);
	const laneIndex = new Int32Array(n);
	const ranks = new Int32Array(n);
	for (let i = 0; i < n; i++) {
		const l = lanes[i];
		laneData[4 * i] = l.Y;
		laneData[4 * i + 1] = l.X;
		laneData[4 * i + 2] = l.phase;
		laneData[4 * i + 3] = l.id;
		slotData[4 * i] = 0;
		slotData[4 * i + 1] = l.L;
		slotData[4 * i + 2] = 0;
		slotData[4 * i + 3] = 0;
		laneIndex[i] = l.id;
		ranks[i] = l.rank;
	}
	return { kind, kindCode: KIND[kind], name, level, count: n, laneData, slotData, laneIndex, ranks, lanes };
}

/* ------------------------------------------------------------------ */
/* The ride.                                                           */
/* ------------------------------------------------------------------ */

/**
 * @param {{ seed?: number, k?: number, root?: THREE.Object3D,
 *   eye?: THREE.Vector3, forward?: THREE.Vector3, materials?: boolean,
 *   cellMaterials?: { rbc?: THREE.Material, platelet?: THREE.Material },
 *   geometries?: { rbcNear?: THREE.BufferGeometry, rbcFar?: THREE.BufferGeometry,
 *     platelet?: THREE.BufferGeometry } }} [options]
 *   root: an existing `Ride_Root` (else made here); eye: the design eye in
 *   the root's PARENT frame (the seat frame; default 0, 1.2, 0); forward:
 *   seat-forward in that frame (default -z); tier: population tier id
 *   (default RIDE_TIER of src/render/tier.js, p50; render V-R7);
 *   materials false = lanes and clocks only.
 */
export function createRide(options = {}) {
	const seed = (options.seed === undefined ? DEFAULT_SEED : options.seed) & SEED_MASK;
	const built = buildRideLanes({ seed });
	const still = dropMotionSamples(buildTrueDensityLanes({ seed }));
	const eye = (options.eye || new THREE.Vector3(0, RIDE.eyeAboveFloorM, 0)).clone();
	const fwd = (options.forward || new THREE.Vector3(0, 0, -1)).clone().normalize();
	const up = new THREE.Vector3(0, 1, 0);
	const lat = new THREE.Vector3().crossVectors(up, fwd);
	/** Wall (lining) plane height in the seat frame: the art's stretch. */
	const wallY = eye.y - D;

	const root = options.root || new THREE.Group();
	if (!options.root) root.name = 'Ride_Root';
	const cells = new THREE.Group();
	cells.name = 'Ride_Cells';
	// Lens frame -> seat frame: x -> forward, y -> lateral, z -> up.
	cells.matrixAutoUpdate = true;
	cells.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(fwd, lat, up));
	const groupOffset = new THREE.Vector3();
	function placeCells(alongM) {
		groupOffset.set(eye.x, wallY, eye.z).addScaledVector(fwd, alongM);
		cells.position.copy(groupOffset);
	}
	placeCells(RIDE.box.windowAheadM);
	root.add(cells);

	const uniforms = createFlowUniformSet();
	uniforms.flowHull.value.z = 0;
	uniforms.flowUi.value.w = 0;
	uniforms.flowHead.value.set(0, 0, D, 1);
	uniforms.flowHull2.value.w = 1;
	uniforms.flowDep.value.x = 0;
	uniforms.flowAssist.value.set(-1, 0);
	uniforms.flowLumen.value.set(1, 2, 1, seed);
	// Mode 2 (lens chunk): no barrel (radius far beyond the box), the wall
	// at z = 0 of the cells' frame, lie-flat test in Scene-1 metres (EQ).
	uniforms.flowModel.value.set(2, 1e6, 0, EQ);
	uniforms.flowModel2.value.set(0, 0, 0, 0);
	// x: reference lane 0 = the vessel frame (the root carries the pod's
	// own travel); y: en face.
	uniforms.flowModel3.value.set(0, 0, 0, 0);
	// Red cells turn on a Jeffery orbit about the lateral axis (JEFFERY).
	uniforms.flowModel4.value.set(JA, JRATE, JTILT, 0);

	const rideGroups = [
		makeGroup('red', 'Ride_Cell_Red_Near', built.lanes.filter((l) => l.kind === 'red' && l.near), 'near'),
		makeGroup('red', 'Ride_Cell_Red_Far', built.lanes.filter((l) => l.kind === 'red' && !l.near), 'far'),
		makeGroup('platelet', 'Ride_Cell_Platelet', built.lanes.filter((l) => l.kind === 'platelet'), 'detailed'),
	];
	const stillGroups = [
		makeGroup('red', 'Ride_Cell_Red_Near', still.lanes.filter((l) => l.kind === 'red' && l.near), 'near'),
		makeGroup('red', 'Ride_Cell_Red_Far', still.lanes.filter((l) => l.kind === 'red' && !l.near), 'far'),
		makeGroup('platelet', 'Ride_Cell_Platelet', still.lanes.filter((l) => l.kind === 'platelet'), 'detailed'),
	];

	const meshes = [];
	const geos = [];
	const owned = [];
	if (options.materials !== false) {
		const given = options.cellMaterials || {};
		const gg = options.geometries || {};
		let rbcMat = given.rbc;
		if (!rbcMat) {
			// The near red-cell program of Scene 1 (A2C near dissolve from
			// 1.0 m, UI-07); depth reddening stretched to the ride's haze
			// (design; the art may pass its own material).
			rbcMat = createCellMaterial({ kind: 'rbc', lod: 'full', nearFade: true, nearFadeRange: [RIDE.keepOutM, 0.75], redden: [6, 22, 0.4] });
			owned.push(rbcMat);
		}
		let pltMat = given.platelet;
		if (!pltMat) {
			pltMat = createCellMaterial({ kind: 'platelet', lod: 'detailed', nearFade: true, nearFadeRange: [RIDE.keepOutM, 0.75], redden: [6, 22, 0.4] });
			owned.push(pltMat);
		}
		applyFlowMotion(rbcMat, { kind: 'red', size: SIZE, uniforms });
		applyFlowMotion(pltMat, { kind: 'platelet', size: SIZE, uniforms });
		addJeffery(rbcMat);
		addJeffery(pltMat);
		const bases = {
			near: gg.rbcNear || createRbcGeometry('scan'),
			far: gg.rbcFar || createRbcGeometry('full'),
			detailed: gg.platelet || createPlateletGeometry('detailed'),
		};
		for (const [key, g] of Object.entries(bases)) if (!gg[key === 'detailed' ? 'platelet' : key === 'near' ? 'rbcNear' : 'rbcFar']) owned.push(g);
		for (let i = 0; i < rideGroups.length; i++) {
			const g = rideGroups[i];
			const s = stillGroups[i];
			const base = bases[g.level];
			const rideGeo = buildFlowGeometry(base, g);
			const stillGeo = buildFlowGeometry(base, s);
			const mesh = createFlowMesh(rideGeo, g.kind === 'red' ? rbcMat : pltMat, g);
			// The packed layout is a geometry swap inside the ride window
			// (setTrueDensity): warmed at boot (src/render/warmup.js), so its
			// buffers and vertex-array object exist before the swap (V-R5;
			// docs/reviews/render-2026-12-10-ride-hitch.md).
			mesh.userData.warmGeometries = [stillGeo];
			cells.add(mesh);
			meshes.push(mesh);
			geos.push({ ride: rideGeo, still: stillGeo });
			owned.push(rideGeo, stillGeo);
		}
	}

	const state = {
		/** 'ready' (still START pose), 'cue' (press -> motion), 'moving',
		 *  'stopping' (calm), 'calmStopped', 'arrived', 'trueDensity'. */
		phase: 'ready',
		ride: 1,
		profile: createRideProfile({ ride: 1 }),
		/** Population tier of the ride (render: RIDE_TIER, p50 until
		 *  DC-V02-R1; built once, never changed inside a ride, V-R5). */
		tier: TIER_K[options.tier] ? options.tier : RIDE_TIER,
		tPress: 0,
		tMotion: 0,
		tCalm: 0,
		calmF0: 0,
		calmF0Travel: 0,
		/** Seconds since the first motion (motion clock). */
		tau: 0,
		/** Speed factor 0..1, speed m/s, acceleration m/s^2. */
		f: 0,
		speed: 0,
		accel: 0,
		/** Travel scalar and the root's travel (m). */
		G: 0,
		travel: 0,
		/** True once the ride stands still after a calm press (reset may run
		 *  under the complete glass). */
		stopped: true,
		visible: true,
		trueDensity: false,
		/** Travel G when the true density was shown (V3.1: it may be shown
		 *  while moving; the packed cells then drift and turn from there). */
		trueG0: 0,
		calm: false,
		/** Session flag of UI-146: set by a calm entered during a ride. */
		rideAsFade: false,
	};

	// Near-window thinning per tier (event time, memoised: the strip reads it).
	const nearMemo = {};
	let trueNear = 0;
	function nearN(tier) {
		if (nearMemo[tier] === undefined) {
			if (!trueNear) trueNear = rideTrueRedIn(0, RIDE_DENSITY.nearM);
			nearMemo[tier] = trueNear / Math.max(1e-6, rideDrawnRedIn(built.lanes, tierCount(built.red, tier), 0, RIDE_DENSITY.nearM));
		}
		return nearMemo[tier];
	}

	function counts() {
		const out = [];
		for (let i = 0; i < rideGroups.length; i++) {
			const g = rideGroups[i];
			const total = g.kind === 'red' ? built.red : built.platelets;
			const limit = tierCount(total, state.tier);
			let n = 0;
			// Instances are in placement order: the share is the first ones.
			while (n < g.count && rankWithinKind(g, n) < limit) n++;
			out.push(n);
		}
		return out;
	}
	// Rank of instance i of group g among the lanes of its kind.
	const kindRank = new Map();
	{
		let r = 0;
		let p = 0;
		for (const l of built.lanes) kindRank.set(l, l.kind === 'red' ? r++ : p++);
	}
	function rankWithinKind(g, i) {
		return kindRank.get(g.lanes[i]);
	}

	function applyCounts() {
		if (!meshes.length) return;
		const c = counts();
		for (let i = 0; i < meshes.length; i++) {
			const useStill = state.trueDensity;
			const geo = useStill ? geos[i].still : geos[i].ride;
			if (meshes[i].geometry !== geo) meshes[i].geometry = geo;
			geo.instanceCount = !state.visible ? 0 : useStill ? stillGroups[i].count : c[i];
			meshes[i].visible = geo.instanceCount > 0;
		}
	}

	function setTravel(F) {
		const p = state.profile;
		state.G = p.shear * F;
		state.travel = p.v * F;
		uniforms.flowG.value = state.trueDensity ? state.G - state.trueG0 : state.G;
		root.position.set(0, 0, 0).addScaledVector(fwd, -state.travel);
	}

	const headLocal = new THREE.Vector3();
	function updateHead(head) {
		if (!head) return;
		// Head in the cells' frame (root translation + the group's rotation).
		headLocal.copy(head).sub(root.position).sub(cells.position);
		const h = uniforms.flowHead.value;
		h.x = headLocal.dot(fwd);
		h.y = headLocal.dot(lat);
		h.z = headLocal.dot(up);
	}

	/** Seconds-based state at time t (exact; no accumulation). */
	function evaluate(t) {
		const p = state.profile;
		if (state.phase === 'cue' && t >= state.tMotion) state.phase = 'moving';
		if (state.phase === 'moving') {
			const tau = t - state.tMotion;
			state.tau = tau;
			const f = rideSpeedFactor(tau, p);
			const F = rideTravelFactor(tau, p);
			state.accel = accelAt(tau, p);
			state.f = f;
			setTravel(F);
			if (tau >= p.seconds) {
				state.phase = 'arrived';
				state.f = 0;
				state.accel = 0;
				state.stopped = true;
			}
		} else if (state.phase === 'stopping') {
			const s = t - state.tCalm;
			state.f = calmFactor(s, state.calmF0);
			state.accel = s < RIDE.calmStopSeconds ? -(state.calmF0 * p.v * 6 * (s / RIDE.calmStopSeconds) * (1 - s / RIDE.calmStopSeconds)) / RIDE.calmStopSeconds : 0;
			setTravel(state.calmF0Travel + calmTravel(s, state.calmF0));
			if (s >= RIDE.calmStopSeconds) {
				state.phase = 'calmStopped';
				state.f = 0;
				state.accel = 0;
				state.stopped = true;
			}
		} else {
			state.f = 0;
			state.accel = 0;
		}
		state.speed = state.f * p.v;
	}

	function accelAt(tau, p) {
		const r = p.rampSeconds;
		if (tau <= 0 || tau >= p.seconds) return 0;
		let u;
		let sign = 1;
		if (tau < r) u = tau / r;
		else if (tau > p.seconds - r) {
			u = (p.seconds - tau) / r;
			sign = -1;
		} else return 0;
		return (sign * p.v * 6 * u * (1 - u)) / r;
	}

	const api = {
		root,
		cells,
		meshes,
		uniforms,
		lanes: built,
		stillLanes: still,
		rideGroups,
		stillGroups,
		state,
		/** The lining's height in the seat frame (the art's wall stretch). */
		wallY,
		eye,
		forward: fwd,
		lateral: lat,
		/** The lane groups in force (audits iterate these with rideCellAt). */
		get groups() {
			return state.trueDensity ? stillGroups : rideGroups;
		},
		/** The still START pose of ride n (1..3) or of a profile option
		 *  object (DC-UI-30 rows: { vd, ramp, seconds }). Only while still. */
		prepare(n = 1) {
			if (state.phase === 'moving' || state.phase === 'stopping' || state.phase === 'cue') return false;
			state.profile = typeof n === 'object' ? createRideProfile(n) : createRideProfile({ ride: n });
			state.ride = typeof n === 'number' ? n : 0;
			state.phase = 'ready';
			state.stopped = true;
			state.calm = false;
			if (state.trueDensity) api.setTrueDensity(false);
			setTravel(0);
			evaluate(0);
			applyCounts();
			return true;
		},
		/** The start press (UI-145): motion begins after the cue (default
		 *  RIDE.cueSeconds; pass { cue: 0 } at the first motion). The profile
		 *  is fixed from here (UI-140). */
		start(t, { cue = RIDE.cueSeconds } = {}) {
			if (state.phase !== 'ready') return false;
			state.tPress = t;
			state.tMotion = t + cue;
			state.phase = cue > 0 ? 'cue' : 'moving';
			state.stopped = false;
			state.calm = false;
			evaluate(t);
			return true;
		},
		/** Per frame: t = the XR frame time in seconds (render 2.1: travel
		 *  from time, not accumulated); head = the live head in the seat
		 *  frame (re-expressed for the stock-material shrink fallback). */
		update(t, head) {
			evaluate(t);
			updateHead(head);
		},
		/** The other way round (xr's ride controller is the one writer of
		 *  Ride_Root.position, src/core/ride.js): read the root's travel
		 *  along seat-forward and drive the cells from it. Exact for any
		 *  profile: the drift (y - d) x travel / d and the spin depend on the
		 *  travel only; K is the strip's (use rideProfileInputs() so xr's K
		 *  is this one). No allocation. */
		followRoot(head) {
			const travel = -root.position.dot(fwd);
			state.travel = travel;
			state.G = travel / D;
			uniforms.flowG.value = state.trueDensity ? state.G - state.trueG0 : state.G;
			updateHead(head);
		},
		/** Calm view (UI-146): from this frame the speed falls to 0 by a
		 *  smoothstep within RIDE.calmStopSeconds; a cue is cancelled.
		 *  Sets the session flag `rideAsFade` when the ride was under way. */
		calm(t) {
			state.calm = true;
			if (state.phase === 'cue') {
				state.phase = 'calmStopped';
				state.stopped = true;
				state.rideAsFade = true;
				evaluate(t);
				return;
			}
			if (state.phase !== 'moving') return;
			const tau = t - state.tMotion;
			state.calmF0 = rideSpeedFactor(tau, state.profile);
			state.calmF0Travel = rideTravelFactor(tau, state.profile);
			state.tCalm = t;
			state.phase = 'stopping';
			state.rideAsFade = true;
			evaluate(t);
		},
		/** Back to the still START pose (call under the complete glass once
		 *  `state.stopped`; also "continue" from the calm view). Nothing
		 *  moves again until a new start press (UI-146). */
		reset() {
			if (state.phase === 'moving' || state.phase === 'stopping') return false;
			if (state.trueDensity) api.setTrueDensity(false);
			state.phase = 'ready';
			state.stopped = true;
			setTravel(0);
			evaluate(0);
			return true;
		},
		/** Deterministic picture: tau seconds after the first motion (shots,
		 *  audits, the fade form). */
		seek(tau) {
			if (state.trueDensity) api.setTrueDensity(false);
			state.tMotion = 0;
			state.phase = 'moving';
			state.stopped = false;
			evaluate(Math.max(0, tau));
			if (tau <= 0) {
				state.phase = 'ready';
				state.stopped = true;
			}
		},
		/** The arrival pose (the fade form of UI-140, "Skip step"). */
		seekEnd() {
			api.seek(state.profile.seconds);
		},
		/** The true-density moment at the current pose (F-208 (15), V3-03;
		 *  V3.1 W3: also while the pod moves - the packed cells are laid
		 *  round the pod and from then drift with the shear and turn like
		 *  the thinned ones, one clock; checked for overlap over
		 *  RIDE_V31.trueMoveSeconds of travel by the V3.1 audit). The same
		 *  meshes draw the packed layout (geometry swap, no new draw). */
		setTrueDensity(on) {
			if (!!on === state.trueDensity) return true;
			state.trueDensity = !!on;
			if (on) {
				// Pod-relative layout: cancel the root's travel in the group.
				placeCells(state.travel);
				state.trueG0 = state.G;
				uniforms.flowG.value = 0;
			} else {
				placeCells(RIDE.box.windowAheadM);
				uniforms.flowG.value = state.G;
			}
			applyCounts();
			return true;
		},
		/** Population tier ('p100' | 'p50' | 'p25') at a covered frame
		 *  only, never inside a ride (V-R5; render: the ride is built once at
		 *  RIDE_TIER; this is for dev and the DC-V02-R1 second pass). */
		setTier(tier) {
			if (!TIER_K[tier] || state.phase === 'moving' || state.phase === 'stopping' || state.phase === 'cue') return false;
			state.tier = tier;
			applyCounts();
			return true;
		},
		setVisible(on) {
			state.visible = !!on;
			applyCounts();
		},
		/** Strip values (F-208 (16), V.5): magnification, slow motion,
		 *  thinning; all computed. */
		labels: {
			magnification: RIDE_MAGNIFICATION,
			magnificationLabel: twoFigures(RIDE_MAGNIFICATION),
			get K() {
				return state.profile.K;
			},
			get Klabel() {
				return twoFigures(state.profile.K);
			},
			/** Thinning 1/N of the moving ride's red cells at the tier in
			 *  force: the NEAR value only (F-148 round 2026-12-10, bio R-1):
			 *  true red cells within RIDE_DENSITY.nearM of the eye / drawn
			 *  there; never the whole volume, never a far value. */
			get N() {
				return state.trueDensity ? 1 : nearN(state.tier);
			},
			get Nlabel() {
				return state.trueDensity ? 1 : twoFigures(api.labels.N);
			},
			/** Time value: 'slow' while the ride moves («{K}× удаан» with
			 *  NOTE.note.23 at the start), 'still' otherwise. */
			get timeMode() {
				const ph = state.phase;
				return ph === 'cue' || ph === 'moving' || ph === 'stopping' ? 'slow' : 'still';
			},
			get v() {
				return state.profile.v;
			},
			get vd() {
				return state.profile.vd;
			},
			d: D,
			/** The lane's height over the lining, micrometres (F-208 (14)). */
			laneUm: (D / RIDE_MAGNIFICATION) * 1e6,
			/** Real speed of the lane's blood, mm/s (g x height; F-208). */
			realMmPerS: G_WALL * (D / RIDE_MAGNIFICATION) * 1e3,
			get realMicrometres() {
				return state.profile.realMicrometres;
			},
			/** One heartbeat at this K, minutes (F-208 (6): the ride cannot
			 *  pulse; Simplification 3). */
			get heartbeatMinutes() {
				return (0.857 * state.profile.K) / 60;
			},
			trueDensityShare: still.share,
			get trueDensity() {
				return state.trueDensity;
			},
		},
		/** The ride bed (SOUND_LIST FN-V-S3, UI-150): follows the speed
		 *  profile, silent in the calm view. */
		getSound(out = {}) {
			out.speed = state.f;
			out.moving = state.f > 1e-4;
			out.calm = state.calm;
			out.phase = state.phase;
			return out;
		},
		dispose() {
			root.remove(cells);
			for (const o of owned) o.dispose();
		},
	};
	applyCounts();
	setTravel(0);
	return api;
}

/**
 * CPU twin of the chunk for a ride group (audits): the centre of instance
 * i at travel G in the cells' (lens) frame and relative to the pod.
 * out: { pos [x, y, z] lens, rel [ahead, lateral, height - d] pod frame,
 * x, X, Y, id, spinRate (rad per unit G) }.
 */
export function rideCellAt(ride, group, i, G, out) {
	const ld = group.laneData;
	const sd = group.slotData;
	const Y = ld[4 * i];
	const X = ld[4 * i + 1];
	const L = sd[4 * i + 1];
	const td = ride.state.trueDensity;
	const g = td ? G - ride.state.trueG0 : G;
	const t = ld[4 * i + 2] + Y * g;
	const m = Math.floor(t / L);
	const x = t - m * L - 0.5 * L;
	out.pos[0] = x;
	out.pos[1] = X;
	out.pos[2] = Y;
	const travel = D * g;
	const offset = td ? 0 : RIDE.box.windowAheadM;
	out.rel[0] = x + offset - travel;
	out.rel[1] = X;
	out.rel[2] = Y - D;
	out.x = x;
	out.X = X;
	out.Y = Y;
	out.id = cellIdentity(ld[4 * i + 3], (-m) | 0, ride.uniforms.flowLumen.value.w);
	return out;
}

/** A reusable record for rideCellAt. */
export function createRideCellRecord() {
	return { pos: [0, 0, 0], rel: [0, 0, 0], x: 0, X: 0, Y: 0, id: 0 };
}

/**
 * Wall optic flow in the window (UI_RULES V.1, UI-142): the lining is a
 * plane d below E moving back at v. Angular speed of a wall point seen in
 * direction (yaw, elevation) = |P x V| / |P|^2. Returns the maxima (deg/s)
 * anywhere in the window, at its side edges (yaw +-44) and inside the
 * central 30 degrees (within 15 of the travel direction).
 */
export function rideWallFlow(profile, window = { yaw: 44, elevLow: -27.8, elevHigh: 25 }) {
	const v = profile.v;
	let any = 0;
	let edge = 0;
	let centre = 0;
	for (let yaw = -window.yaw; yaw <= window.yaw + 1e-9; yaw += 0.5)
		for (let el = window.elevLow; el < 0; el += 0.25) {
			const cy = Math.cos(el * DEG);
			const dir = [cy * Math.sin(yaw * DEG), Math.sin(el * DEG), -cy * Math.cos(yaw * DEG)];
			const r = D / -dir[1];
			const P = [dir[0] * r, -D, dir[2] * r];
			// V = (0, 0, +v): |P x V| = v sqrt(Px^2 + Py^2).
			const w = (v * Math.hypot(P[0], P[1])) / (r * r) / DEG;
			if (w > any) any = w;
			if (Math.abs(Math.abs(yaw) - window.yaw) < 1e-6 && w > edge) edge = w;
			const theta = Math.acos(-dir[2]) / DEG;
			if (theta <= 15 && w > centre) centre = w;
		}
	return { anyDegS: any, edgeDegS: edge, centreDegS: centre, tunnelLimitDegS: (profile.vd / DEG) };
}
