/**
 * @file "The scout ride": the sim's part of beat H2-01 (owner:
 * hemodynamics-sim-engineer; T-013 step 2, D-063; design
 * docs/lesson/V6-OWNER-TRY-1.md section 2; bio review
 * docs/reviews/bio-2026-12-13-owner-try-1.md Part 1 (1.3 "sim
 * constraint"), Part 4 defect 2 and the answers BQ-A1..A3; FACTS F-249,
 * F-049, F-015, F-020, F-056, F-060, F-208). Event time only: every
 * function here runs once at a covered frame or at the still arrival,
 * never per frame (except `whiteCellAt`, which allocates nothing).
 *
 * The live ride (src/sim/ride.js) is NOT changed. This file reads its
 * lanes and plans three things:
 *
 * (1) THE SCOUT PLATELET (bio 1.3, a truth constraint): at least one
 *     platelet passes within about 8 m of the eye during the cruise, and
 *     (design A3) stands in view at the arrival. It is one of the ride's
 *     own DRAWN platelets (its height stays its draw from F-056's near-wall
 *     density; the 16 : 240 ratio is untouched): only where it is along the
 *     axis (its phase, uniform in the ride anyway) is chosen, and - when no
 *     drawn platelet's lane passes near enough - its lateral place is drawn
 *     again inside the reachable band. Never a band on the wall.
 *     `applyRidePlan(ride, plan)` writes the one lane into the ride's lane
 *     data at the still START pose (a data write, no code change: the HOOK
 *     named in the hand-back).
 * (2) THE ONE ADDED WHITE CELL (option B, bio 1.2 O3 / 1.3, RIDE.note.1
 *     «Цагаан эсийг нэмж зурсан.» from its first frame in view to the
 *     answer): 2.3 m across (1.9-2.5 m, F-208 (21); about a red cell's
 *     width when flowing, F-020), carried at its OWN height's speed like
 *     every neighbour (the lane formula of ride.js mode 2: the shear drift,
 *     spin half the shear), its centre never nearer the lining than F-060's
 *     15 um (no rolling, F-060), clear of the pod, the eye line and every
 *     lane; it is out of the view until at least 10 s into the cruise and
 *     stands in view at the arrival. Being farther from the wall than the
 *     pod it GETS AHEAD of the pod - the speed item's own example (F-049,
 *     RIDE.cap.3). Drawn by the art from `whiteCellAt(plan, G)`; hidden in
 *     the true-density moment (`plan.white.hideInTrueDensity`).
 * (3) THE STILL-MOMENT PICK LIST (UI-150: pointing only while the world is
 *     still): which cells are still and aimable at the arrival - in the
 *     pod's window, at least 1.0 m from the eye, at least 3 degrees across,
 *     not hidden behind a nearer cell - and a point on the lining.
 *
 * And the pure bits of the card: `profileArrows(n, out)` (F-049's
 * parabola over the half-channel, BQ-A1) and a tiny log state
 * `createRideLog()` (the prediction, the ticks, the arrival lines).
 *
 *   const plan = planRideScout(ride, { seconds: 20 });   // u02-world's ride
 *   applyRidePlan(ride, plan);                           // at the START pose
 *   per frame while the white cell is drawn: whiteCellAt(plan, ride.state.G, rec)
 *   at the arrival: const picks = ridePickList(ride, plan);
 */
import { MAGNIFICATION, RIDE, WHITE_MIN_Y } from './params.js';
import { RIDE_DENSITY, RIDE_V31 } from './params-v31.js';
import { RIDE_MAGNIFICATION, createRide, createRideProfile, rideTravelFactor } from './ride.js';
import { RIDE_TIER, tierCount } from '../render/tier.js';
import { createRng } from './hash.js';

const DEG = Math.PI / 180;
/** Scene-1 metres per ride metre (ride.js EQ). */
const EQ = MAGNIFICATION / RIDE_MAGNIFICATION;
const D = RIDE.eyeWallM;
const L = RIDE.box.lengthM;
const W_AHEAD = RIDE.box.windowAheadM;
/** The pod in the cross-section (ride.js POD_*; clearance only). */
const POD_CY = D - RIDE.eyeAboveFloorM + RIDE.podHeightM / 2;
const POD_A = RIDE.podDiameterM / 2;
const POD_B = RIDE.podHeightM / 2;

/**
 * Every constant. "bio" = owner-try review Part 1 (copied); "design" = a
 * feel value that claims nothing.
 */
export const RIDE_LOG = Object.freeze({
	/** The pod's window as seen from the eye (ride.js rideWallFlow's): yaw
	 *  each side of seat-forward, elevation below / above the eye line. */
	window: Object.freeze({ yawDeg: 44, elevLowDeg: -27.8, elevHighDeg: 25 }),
	/** Margins kept inside the window at the arrival (design). */
	marginDeg: 4,
	platelet: Object.freeze({
		/** Within about 8 m of the eye during the cruise (bio 1.3). */
		nearM: 8,
		/** ...for at least this long (design). */
		nearSeconds: 2,
		/** At the arrival: this far from the eye (design; >= 1.0 m, A3). */
		arrivalM: Object.freeze([2.5, 8]),
		/** Lateral places tried when no drawn lane passes near enough
		 *  (design; seeded). */
		redraws: 400,
	}),
	white: Object.freeze({
		/** Drawn diameter (bio 1.3: 1.9-2.5 m; F-208 (21); F-020) and the
		 *  clearance radius (the range's top). */
		diameterM: 2.3,
		rangeM: Object.freeze([1.9, 2.5]),
		/** Its centre never nearer the lining than F-060's 15 um (the
		 *  sampler's WHITE_MIN_Y at 20,000x, here at the ride's M). */
		minHeightM: WHITE_MIN_Y / EQ,
		/** Not in view before this far into the cruise (bio 1.3: about 10 s). */
		enterAfterCruiseS: 10,
		/** At the arrival: this far from the eye (design). */
		arrivalM: Object.freeze([3, 9]),
		/** "In view" reaches this far (the populated box's haze edge). */
		viewM: RIDE.box.wrapClearM,
	}),
	pick: Object.freeze({
		/** A still target: at least this far from the eye (A3) and at least
		 *  this many degrees across (XQ-A3's hit area), at most this far
		 *  (design: inside the shells of RIDE_DENSITY, well before the haze
		 *  edge; the thinned red cells are sparse - at some arrivals the
		 *  nearest stands 11 m away). */
		minM: 1.0,
		minDeg: 3,
		maxM: RIDE_DENSITY.shellsM[1],
		/** The point on the lining offered for the log: on the axis at this
		 *  elevation below the eye line (inside the window; design). */
		liningElevDeg: -22,
	}),
	/** The tray card's arrows (design A4: five; BQ-A1: zero at the wall,
	 *  longest at the middle line, rising steadily between). */
	arrows: 5,
	/** The log board: three of the four ticked complete A3 (design). */
	log: Object.freeze({ items: Object.freeze(['red', 'platelet', 'white', 'lining']), need: 3 }),
});

const RL = RIDE_LOG;
const RC_WHITE = RL.white.rangeM[1] / 2;

/**
 * F-049's profile over the half-channel for the tray card (BQ-A1): `n`
 * arrows at heights h = i / (n - 1) from the wall (0) to the middle line
 * (1), each u(h) / u(middle) = h (2 - h) of the parabola. Writes `out`
 * (an array or a Float32Array of n) and returns it; `heights` likewise.
 */
export function profileArrows(n = RL.arrows, out = new Float32Array(n), heights = null) {
	for (let i = 0; i < n; i++) {
		const h = n > 1 ? i / (n - 1) : 1;
		out[i] = h * (2 - h);
		if (heights) heights[i] = h;
	}
	return out;
}

/** The travel scalar G at tau seconds after the first motion. */
function travelG(p, tau) {
	return p.shear * rideTravelFactor(tau, p);
}

/** Lens x of a lane (phase, Y) at travel G (ride.js mode 2, wrapped). */
function laneX(phase, Y, G) {
	const t = phase + Y * G;
	return t - Math.floor(t / L) * L - 0.5 * L;
}

/** Where a lens point is from the eye: ahead, lateral, up; distance, yaw,
 *  elevation (degrees). Writes `o`. */
function seen(x, X, Y, G, o) {
	o.ahead = x + W_AHEAD - D * G;
	o.lateral = X;
	o.up = Y - D;
	const horiz = Math.hypot(o.ahead, o.lateral);
	o.dist = Math.hypot(horiz, o.up);
	o.yaw = Math.atan2(Math.abs(o.lateral), o.ahead) / DEG;
	o.elev = Math.atan2(o.up, horiz) / DEG;
	return o;
}

function inWindow(o, margin = 0) {
	const w = RL.window;
	return o.ahead > 0 && o.yaw <= w.yawDeg - margin && o.elev >= w.elevLowDeg + margin && o.elev <= w.elevHighDeg - margin;
}

/** May a lane of clearance radius rc run at (X, Y)? (ride.js laneAllowed
 *  for a tumbling cell: inside the box, its sweep above the lining, clear
 *  of the eye line and the pod.) */
function laneFits(X, Y, rc) {
	if (Y < rc || Y > RIDE.box.topM || Math.abs(X) > RIDE.box.halfWidthM) return false;
	if (Math.hypot(X, Y - D) - rc < RIDE.clearanceM) return false;
	const ux = X / (POD_A + rc + RIDE.podClearanceM);
	const uy = (Y - POD_CY) / (POD_B + rc + RIDE.podClearanceM);
	return ux * ux + uy * uy >= 1;
}

/** ride.js lanesClash: do two moving lanes come closer than their sweep
 *  spheres for some G in [0, gMax]? (exact; the gap is linear in G, mod L) */
function clash(a, b, gMax) {
	const c = Math.hypot(a.X - b.X, a.Y - b.Y);
	const s = a.rc + b.rc + 0.05;
	if (c >= s) return false;
	const need = Math.sqrt(s * s - c * c);
	const d0 = b.x0 - a.x0;
	const d1 = d0 + (b.Y - a.Y) * gMax;
	const lo = Math.min(d0, d1) - need;
	const hi = Math.max(d0, d1) + need;
	return Math.floor(hi / L) >= Math.ceil(lo / L);
}

function clashesAny(cand, lanes, skip, gMax) {
	for (const o of lanes) if (o !== skip && clash(o, cand, gMax)) return true;
	return false;
}

/** Is a target seen at `e` hidden behind one of `cells` ({ s, radius })
 *  nearer the eye (a sphere cutting the line of sight)? */
function hiddenAt(e, cells, self) {
	for (const b of cells) {
		if (b === self || b.s.dist >= e.dist) continue;
		const t = (b.s.ahead * e.ahead + b.s.lateral * e.lateral + b.s.up * e.up) / (e.dist * e.dist);
		if (t <= 0 || t >= 1) continue;
		if (Math.hypot(b.s.ahead - t * e.ahead, b.s.lateral - t * e.lateral, b.s.up - t * e.up) < b.radius) return true;
	}
	return false;
}

/** The DRAWN lanes (the tier's share of each kind) as seen at travel G:
 *  [{ kind, lane, s, radius }]; `skip` left out. Event time. */
function drawnSeen(ride, tier, G, skip) {
	const nRed = tierCount(ride.lanes.red, tier);
	const nPlt = tierCount(ride.lanes.platelets, tier);
	const list = [];
	let r = 0;
	let q = 0;
	for (const l of ride.lanes.lanes) {
		const drawn = l.kind === 'red' ? r++ < nRed : q++ < nPlt;
		if (!drawn || l === skip) continue;
		list.push({ kind: l.kind, lane: l, s: seen(laneX(l.phase, l.Y, G), l.X, l.Y, G, {}), radius: l.rc });
	}
	return list;
}

/** The phase that puts a lane at `ahead` metres before the eye at the
 *  arrival (Gend). */
function phaseFor(ahead, Y, Gend) {
	const x = ahead - W_AHEAD + D * Gend;
	if (x < -0.5 * L || x >= 0.5 * L) return NaN;
	const t = x + 0.5 * L - Y * Gend;
	return t - Math.floor(t / L) * L;
}

/** Targets in [a, b] (step 0.25 m), nearest to `prefer` first. */
function targets(a, b, prefer) {
	const list = [];
	for (let v = a; v <= b + 1e-9; v += 0.25) list.push(Math.round(v * 100) / 100);
	return list.sort((p, q) => Math.abs(p - prefer) - Math.abs(q - prefer) || p - q);
}

/**
 * Plan the scout platelet and the one white cell for a ride. Event time
 * (a few ms; allocates). `ride`: createRide's object (or { lanes:
 * buildRideLanes(...) }); options: seconds (the lesson's ride length:
 * u02's U02_RIDES - 30 main, 20 demo / route=hands) or a `profile`; tier
 * (default RIDE_TIER); white false = option A (none added); panorama true =
 * the pod shows all around, so the white cell must stay beyond the haze edge
 * (viewM) in EVERY direction until the cruise's 10th second.
 * Returns { ok, profile, tier, platelet, white, problems }.
 */
export function planRideScout(ride, options = {}) {
	const lanes = ride.lanes.lanes;
	const p = options.profile || createRideProfile({ seconds: options.seconds || RIDE_V31.rides[0], band: RIDE_V31.lengthBand });
	const tier = options.tier || (ride.state && ride.state.tier) || RIDE_TIER;
	const Gend = p.Gend;
	const gMax = Math.max(RIDE.gMaxCheck, Gend);
	const cruise0 = p.rampSeconds;
	const cruise1 = p.seconds - p.rampSeconds;
	const problems = [];
	const o = {};
	const plts = lanes.filter((l) => l.kind === 'platelet');
	const drawn = tierCount(plts.length, tier);
	const dt = 0.05;

	/** Seconds of the cruise the lane spends within nearM; its arrival view. */
	function judgePlatelet(X, Y, phase) {
		let near = 0;
		let min = Infinity;
		for (let tau = cruise0; tau <= cruise1 + 1e-9; tau += dt) {
			const G = travelG(p, tau);
			seen(laneX(phase, Y, G), X, Y, G, o);
			if (o.dist <= RL.platelet.nearM) near += dt;
			if (o.dist < min) min = o.dist;
		}
		const end = seen(laneX(phase, Y, Gend), X, Y, Gend, {});
		return { near, min, end };
	}

	function tryPlatelet(lane, X) {
		if (!laneFits(X, lane.Y, lane.rc)) return null;
		const others = drawnSeen(ride, tier, Gend, lane);
		for (const ahead of targets(RL.platelet.arrivalM[0], RL.platelet.arrivalM[1], 5)) {
			const phase = phaseFor(ahead, lane.Y, Gend);
			if (!Number.isFinite(phase)) continue;
			const j = judgePlatelet(X, lane.Y, phase);
			const e = j.end;
			if (!inWindow(e, RL.marginDeg) || e.dist < RL.platelet.arrivalM[0] || e.dist > RL.platelet.arrivalM[1]) continue;
			if (j.near < RL.platelet.nearSeconds || hiddenAt(e, others, null)) continue;
			const cand = { kind: 'platelet', X, Y: lane.Y, x0: phase - 0.5 * L, rc: lane.rc };
			if (clashesAny(cand, lanes, lane, gMax)) continue;
			return { lane, rank: plts.indexOf(lane), X, Y: lane.Y, phase, oldX: lane.X, oldPhase: lane.phase, moved: X === lane.X ? 'along' : 'alongAndLateral', nearSeconds: Math.round(j.near * 100) / 100, minDistM: Math.round(j.min * 100) / 100, arrival: e };
		}
		return null;
	}

	// (1) The scout platelet: a drawn one, in rank order, its lane kept;
	// else the first that fits with its lateral place drawn again.
	let platelet = null;
	for (let r = 0; r < drawn && !platelet; r++) platelet = tryPlatelet(plts[r], plts[r].X);
	if (!platelet) {
		const rng = createRng(((options.seed === undefined ? 0x51c0 : options.seed) ^ 0x504c54) >>> 0);
		for (let n = 0; n < RL.platelet.redraws && !platelet; n++) {
			const r = n % drawn;
			const X = (2 * rng() - 1) * RIDE.box.halfWidthM;
			platelet = tryPlatelet(plts[r], X);
		}
	}
	if (!platelet) problems.push('no drawn platelet can pass within 8 m and stand in view at the arrival');

	// (2) The one added white cell (option B).
	let white = null;
	// panorama: the pod shows all around, so 'in view' is only 'within the haze edge'.
	const panorama = options.panorama === true;
	if (options.white !== false) {
		const W = RL.white;
		const enterTau = cruise0 + W.enterAfterCruiseS;
		const placed = platelet ? lanes.map((l) => (l === platelet.lane ? { X: platelet.X, Y: platelet.Y, x0: platelet.phase - 0.5 * L, rc: l.rc } : l)) : lanes;
		const others = drawnSeen(ride, tier, Gend, platelet ? platelet.lane : null);
		const scout = platelet ? { s: platelet.arrival, radius: platelet.lane.rc } : null;
		if (scout) others.push(scout);
		const Ys = [];
		for (let Y = W.minHeightM; Y <= D + 5; Y += 0.25) Ys.push(Y);
		const Xs = [];
		Xs.push(0);
		for (let a = 0.25; a <= 10; a += 0.25) Xs.push(a, -a);
		search: for (const Y of Ys)
			for (const X of Xs) {
				if (!laneFits(X, Y, RC_WHITE)) continue;
				for (const ahead of targets(W.arrivalM[0], W.arrivalM[1], 5)) {
					const phase = phaseFor(ahead, Y, Gend);
					if (!Number.isFinite(phase)) continue;
					const e = seen(laneX(phase, Y, Gend), X, Y, Gend, {});
					if (!inWindow(e, RL.marginDeg) || e.dist < W.arrivalM[0] || e.dist > W.arrivalM[1] || hiddenAt(e, others, null)) continue;
					if (scout && hiddenAt(scout.s, [{ s: e, radius: RC_WHITE }], null)) continue;
					// Out of the view from the start pose until enterTau.
					let first = -1;
					for (let tau = 0; tau <= p.seconds + 1e-9; tau += dt) {
						const G = travelG(p, tau);
						seen(laneX(phase, Y, G), X, Y, G, o);
						if ((panorama || inWindow(o)) && o.dist <= W.viewM) {
							first = tau;
							break;
						}
					}
					if (first < enterTau) continue;
					const cand = { X, Y, x0: phase - 0.5 * L, rc: RC_WHITE };
					if (clashesAny(cand, placed, null, gMax)) continue;
					white = { X, Y, phase, diameterM: W.diameterM, clearanceM: RC_WHITE, firstInViewS: Math.round(first * 100) / 100, arrival: e, laneData: new Float32Array([Y, X, phase, 4093]), hideInTrueDensity: true, panorama, note: 'RIDE.note.1' };
					break search;
				}
			}
		if (!white) problems.push('no place for the added white cell: use option A (RIDE.fbr.5)');
	}
	return { ok: problems.length === 0, profile: p, tier, platelet, white, option: white ? 'B' : 'A', problems };
}

/**
 * Write the scout platelet's lane into the ride (the HOOK: a data write at
 * the still START pose, before the start press; no change to ride.js's
 * code). Its phase (and, if drawn again, its lateral place) go into the
 * platelet group's lane data and the instanced attribute is flagged; the
 * lane object follows. False if the ride is not at rest outside the
 * true-density view, or the plan has no platelet.
 */
export function applyRidePlan(ride, plan) {
	if (!plan || !plan.platelet || ride.state.phase !== 'ready' || ride.state.trueDensity) return false;
	const P = plan.platelet;
	for (let g = 0; g < ride.rideGroups.length; g++) {
		const group = ride.rideGroups[g];
		const i = group.lanes.indexOf(P.lane);
		if (i < 0) continue;
		group.laneData[4 * i + 1] = P.X;
		group.laneData[4 * i + 2] = P.phase;
		P.lane.X = P.X;
		P.lane.phase = P.phase;
		P.lane.x0 = P.phase - 0.5 * L;
		const mesh = ride.meshes && ride.meshes[g];
		const attr = mesh && mesh.geometry && mesh.geometry.getAttribute && mesh.geometry.getAttribute('flowLane');
		if (attr) attr.needsUpdate = true;
		return true;
	}
	return false;
}

/**
 * The added white cell at travel G (no allocation): `out.pos` in the cells'
 * lens frame (x ahead along the flow, y lateral, z height over the lining:
 * the frame of `ride.cells`), `out.rel` from the eye (ahead, lateral, up),
 * `out.spin` the turn about the lateral axis (half the shear: 0.5 G rad,
 * F-208 (4)), `out.inView` (the pod's window, within the haze edge).
 */
export function whiteCellAt(plan, G, out) {
	const w = plan.white;
	const x = laneX(w.phase, w.Y, G);
	out.pos[0] = x;
	out.pos[1] = w.X;
	out.pos[2] = w.Y;
	const s = seen(x, w.X, w.Y, G, out.view || (out.view = {}));
	out.rel[0] = s.ahead;
	out.rel[1] = s.lateral;
	out.rel[2] = s.up;
	out.spin = 0.5 * G;
	out.inView = (w.panorama || inWindow(s)) && s.dist <= RL.white.viewM;
	return out;
}

/** A reusable record for whiteCellAt. */
export function createWhiteCellRecord() {
	return { pos: [0, 0, 0], rel: [0, 0, 0], spin: 0, inView: false, view: {} };
}

/**
 * The still-moment pick list at the arrival (UI-150: the world stands): the
 * DRAWN cells (the tier's share) and the white cell that are in the pod's
 * window, at least 1.0 m away and 3 degrees across, within the near reach,
 * and not hidden behind a nearer cell; nearest first. Plus one point on the
 * lining. Event time (allocates). G: the arrival's travel (default the
 * plan's profile end).
 * Entries: { kind: 'red' | 'platelet' | 'white' | 'lining', lane, rel:
 * [ahead, lateral, up], dist, yawDeg, elevDeg, angleDeg }.
 */
export function ridePickList(ride, plan, G = plan.profile.Gend) {
	const cells = drawnSeen(ride, plan.tier, G, null);
	if (plan.white) cells.push({ kind: 'white', lane: null, s: seen(laneX(plan.white.phase, plan.white.Y, G), plan.white.X, plan.white.Y, G, {}), radius: plan.white.diameterM / 2 });
	const P = RL.pick;
	const out = [];
	for (const c of cells) {
		const s = c.s;
		const angle = (2 * Math.atan(c.radius / s.dist)) / DEG;
		if (!inWindow(s) || s.dist < P.minM || s.dist > P.maxM || angle < P.minDeg || hiddenAt(s, cells, c)) continue;
		out.push({ kind: c.kind, lane: c.lane, rel: [s.ahead, s.lateral, s.up], dist: s.dist, yawDeg: s.yaw, elevDeg: s.elev, angleDeg: angle });
	}
	out.sort((a, b) => a.dist - b.dist);
	const e = P.liningElevDeg * DEG;
	const ahead = D / Math.tan(-e);
	out.push({ kind: 'lining', lane: null, rel: [ahead, 0, -D], dist: Math.hypot(ahead, D), yawDeg: 0, elevDeg: P.liningElevDeg, angleDeg: 90 });
	return out;
}

/** The instance of a lane in the ride's groups (for rideCellAt and the
 *  ray pick): { group, index } or null. */
export function rideInstanceOf(ride, lane) {
	for (let g = 0; g < ride.rideGroups.length; g++) {
		const i = ride.rideGroups[g].lanes.indexOf(lane);
		if (i >= 0) return { group: g, index: i };
	}
	return null;
}

/**
 * The log of H2-01 (never shown as a score): the prediction on the card
 * (unscored, movable until the start press), the ticked names at the still
 * arrival, and the arrival's lines.
 *   predict('wall' | 'middle' | 'same'); go(); tick(kind) -> bool (new);
 *   complete (3 of 4); skip(picks) ticks the nearest names; lines(option)
 */
export function createRideLog() {
	const s = { predicted: null, locked: false, ticks: new Set() };
	const api = {
		get predicted() {
			return s.predicted;
		},
		/** A slot of the card (A1): the arrow token snapped there. */
		predict(slot) {
			if (s.locked || !['wall', 'middle', 'same'].includes(slot)) return false;
			s.predicted = slot;
			return true;
		},
		/** «Явах»: the prediction stands from here (it may be empty). */
		go() {
			s.locked = true;
		},
		/** A ticked name (A3): red, platelet, white, lining. True if new. */
		tick(kind) {
			if (!RL.log.items.includes(kind) || s.ticks.has(kind)) return false;
			s.ticks.add(kind);
			return true;
		},
		get ticked() {
			return RL.log.items.filter((k) => s.ticks.has(k));
		},
		get complete() {
			return s.ticks.size >= RL.log.need;
		},
		/** Skip (A3): the nearest names of the pick list are ticked until
		 *  three are. */
		skip(picks) {
			// Only names whose cells exist in the plan (the pick list holds
			// the drawn kinds): no white cell in option A, so never 'white'.
			const have = new Set(['lining']);
			for (const p of picks || []) have.add(p.kind);
			for (const p of picks || []) {
				if (s.ticks.size >= RL.log.need) break;
				s.ticks.add(p.kind);
			}
			for (const k of RL.log.items) if (s.ticks.size < RL.log.need && have.has(k)) s.ticks.add(k);
		},
		/** The arrival's lines in order (A4; bio 1.2-1.4, BQ-A3): the
		 *  answer RIDE.fbr.9 with the card; red, platelet and white cell -
		 *  each said whether ticked or not (a missed item is answered anyway);
		 *  option B adds RIDE.fbr.4, option A starts the white cell with
		 *  RIDE.fbr.5; the lining's line only if it was ticked; the listen
		 *  line last. */
		lines(option = 'B') {
			const L = ['RIDE.fbr.9', 'RIDE.fbr.1', 'RIDE.fbr.2'];
			if (option === 'A') L.push('RIDE.fbr.5');
			L.push('RIDE.fbr.3');
			if (option !== 'A') L.push('RIDE.fbr.4');
			if (s.ticks.has('lining')) L.push('RIDE.fbr.8');
			L.push('RIDE.fbr.10');
			return L;
		},
		/** For the lesson log `v4.h2` (never shown). */
		status() {
			return { predicted: s.predicted, logged: api.ticked, complete: api.complete };
		},
	};
	return api;
}

/**
 * Self-test of the ride's scout plan, the pick list and the card (event
 * time, allocates; needs the ride's lanes - createRide({ materials: false
 * }) - so it runs under node and in `?dev=t013-sim`).
 * @param {(o: object) => object} [makeRide]  createRide (default: src/sim/ride.js's)
 * @returns {{ pass: boolean, rows: Record<string, { key: string, pass:
 *   boolean, value: object, line: string }>, numbers: object }}
 */
export function auditRideLog(makeRide = createRide) {
	const rows = {};
	const add = (key, pass, value, line) => (rows[key] = { key, pass: !!pass, value, line });
	const r2 = (v) => Math.round(v * 100) / 100;

	/* ---- the card: F-049's profile ---- */
	{
		const a = profileArrows(5, [], []);
		const b = profileArrows(9);
		let mono = true;
		for (let i = 1; i < b.length; i++) if (!(b[i] > b[i - 1])) mono = false;
		add('ride-answer', a[0] === 0 && a[4] === 1 && mono && Math.abs(a[2] - 0.75) < 1e-9, { arrows5: Array.from(a, r2) }, 'H2 card (BQ-A1, F-049): the arrows follow the parabola over the half-channel - 0 at the wall, 1 at the middle line, rising steadily between (five arrows: 0, 0.44, 0.75, 0.94, 1)');
	}

	/* ---- the scout platelet and the white cell, for the lesson's rides and many seeds ---- */
	const plans = [];
	{
		const bad = { platelet: 0, near: 0, view: 0, ratio: 0, height: 0, white: 0, whiteEarly: 0, whiteWall: 0, whiteSize: 0, clash: 0, apply: 0 };
		const cases = [];
		for (const seed of [1, 2, 3, 7, 11, 61203]) for (const seconds of [30, 20]) for (const tier of ['p50', 'p25']) cases.push({ seed, seconds, tier });
		for (const c of cases) {
			const ride = makeRide({ seed: c.seed, materials: false });
			const before = { red: ride.lanes.red, platelets: ride.lanes.platelets, Y: ride.lanes.lanes.map((l) => l.Y) };
			const plan = planRideScout(ride, { seconds: c.seconds, tier: c.tier });
			plans.push({ ...c, ok: plan.ok, moved: plan.platelet && plan.platelet.moved, rank: plan.platelet && plan.platelet.rank, nearS: plan.platelet && plan.platelet.nearSeconds, whiteFirstS: plan.white && plan.white.firstInViewS });
			if (!plan.platelet) {
				bad.platelet++;
				continue;
			}
			const P = plan.platelet;
			if (P.rank >= tierCount(ride.lanes.platelets, c.tier)) bad.platelet++;
			if (!(P.nearSeconds >= RIDE_LOG.platelet.nearSeconds) || !(P.minDistM <= RIDE_LOG.platelet.nearM)) bad.near++;
			if (!applyRidePlan(ride, plan)) bad.apply++;
			// After the write the ride itself (its own CPU twin) agrees.
			const gi = rideInstanceOf(ride, P.lane);
			const G = plan.profile.Gend;
			const ld = ride.rideGroups[gi.group].laneData;
			const t = ld[4 * gi.index + 2] + ld[4 * gi.index] * G;
			const x = t - Math.floor(t / L) * L - 0.5 * L;
			const rel = [x + W_AHEAD - D * G, ld[4 * gi.index + 1], ld[4 * gi.index] - D];
			const dist = Math.hypot(...rel);
			if (Math.abs(dist - P.arrival.dist) > 1e-3 || dist > RIDE_LOG.platelet.arrivalM[1] + 1e-6) bad.view++;
			const picks = ridePickList(ride, plan);
			if (!picks.some((p) => p.lane === P.lane)) bad.view++;
			// The ratio and every height unchanged.
			if (ride.lanes.red !== before.red || ride.lanes.platelets !== before.platelets) bad.ratio++;
			if (ride.lanes.lanes.some((l, i) => l.Y !== before.Y[i])) bad.height++;
			// The white cell (option B).
			const w = plan.white;
			if (!w) {
				bad.white++;
				continue;
			}
			if (w.Y < RIDE_LOG.white.minHeightM - 1e-9 || w.Y - RC_WHITE < 0) bad.whiteWall++;
			if (w.diameterM < 1.9 || w.diameterM > 2.5) bad.whiteSize++;
			const rec = createWhiteCellRecord();
			let first = -1;
			let laneSpeedOk = true;
			for (let tau = 0; tau <= plan.profile.seconds + 1e-9; tau += 0.05) {
				const g = plan.profile.shear * rideTravelFactor(tau, plan.profile);
				whiteCellAt(plan, g, rec);
				if (first < 0 && rec.inView) first = tau;
				// Carried at its own height: the lens x moves Y per unit G, no more.
				const x0 = rec.pos[0];
				whiteCellAt(plan, g + 1e-3, rec);
				const v = (rec.pos[0] - x0) / 1e-3;
				if (Math.abs(v - w.Y) > 1e-2 && Math.abs(v - w.Y + L / 1e-3) > 1) laneSpeedOk = false;
			}
			whiteCellAt(plan, G, rec);
			if (first < plan.profile.rampSeconds + RIDE_LOG.white.enterAfterCruiseS - 1e-9 || !rec.inView || !laneSpeedOk) bad.whiteEarly++;
			if (!picks.some((p) => p.kind === 'white')) bad.view++;
			// Clear of every lane over the whole ride (and the moved platelet).
			const cand = { X: w.X, Y: w.Y, x0: w.phase - 0.5 * L, rc: RC_WHITE };
			if (clashesAny(cand, ride.lanes.lanes, null, Math.max(RIDE.gMaxCheck, G))) bad.clash++;
			const pc = { X: P.X, Y: P.Y, x0: P.phase - 0.5 * L, rc: P.lane.rc };
			if (clashesAny(pc, ride.lanes.lanes, P.lane, Math.max(RIDE.gMaxCheck, G))) bad.clash++;
		}
		add('ride-scout', Object.values(bad).every((v) => v === 0), { bad, cases: plans }, 'H2 ride (bio 1.3, F-249, F-056, F-060, F-020): for the lesson\'s rides (30 s and 20 s), six seeds (the live one: 1) and the tiers P50 and P25, one of the ride\'s own DRAWN platelets passes within 8 m of the eye for at least 2 s of the cruise and stands in the window at the arrival (2.5-8 m) - its height unchanged (F-056\'s draw), the red-cell and platelet counts unchanged (the ratio), only its place along the axis (and, when no drawn lane passes near enough, its lateral place) chosen; written into the ride it is where the ride itself draws it, and it is on the still pick list; the ONE added white cell is 2.3 m across (1.9-2.5), its centre at least 15 um from the lining (never rolling, F-060), carried at its own height\'s speed (the shear drift, getting ahead of the pod), out of view until at least 10 s into the cruise, in view and pickable at the arrival; neither cuts any lane over the whole ride');
	}

	/* ---- panorama pod: the white cell out of view in every direction until 10 s ---- */
	{
		const bad = { early: 0, arrival: 0, ratio: 0 };
		const cases = [];
		for (const seed of [1, 2, 3, 7, 11, 61203]) for (const seconds of [30, 20]) for (const tier of ['p50', 'p25']) {
			const ride = makeRide({ seed, materials: false });
			const before = [ride.lanes.red, ride.lanes.platelets];
			const plan = planRideScout(ride, { seconds, tier, panorama: true });
			if (ride.lanes.red !== before[0] || ride.lanes.platelets !== before[1]) bad.ratio++;
			if (!plan.white) {
				cases.push({ seed, seconds, tier, option: plan.option, fallback: 'RIDE.fbr.5' });
				if (plan.option !== 'A') bad.early++;
				continue;
			}
			const rec = createWhiteCellRecord();
			let first = -1;
			for (let tau = 0; tau <= plan.profile.seconds + 1e-9; tau += 0.05) {
				whiteCellAt(plan, plan.profile.shear * rideTravelFactor(tau, plan.profile), rec);
				if (first < 0 && rec.inView) first = tau;
			}
			if (first < plan.profile.rampSeconds + RIDE_LOG.white.enterAfterCruiseS - 0.06) bad.early++;
			whiteCellAt(plan, plan.profile.Gend, rec);
			if (!rec.inView) bad.arrival++;
			cases.push({ seed, seconds, tier, option: plan.option, firstS: first });
		}
		add('ride-white-panorama', Object.values(bad).every((v) => v === 0), { bad, optionA: cases.filter((c) => c.option === 'A').map((c) => `${c.seed}/${c.seconds}/${c.tier}`), cases }, 'H2 ride, panorama pod: with options.panorama the added white cell stays beyond the haze edge in every direction (no window) until at least 10 s into the cruise (bio 1.3), and is in view at the arrival; a seed with no place falls back to option A (RIDE.fbr.5); the red-cell and platelet counts are unchanged');
	}

	/* ---- the pick list: still, aimable, not hidden ---- */
	{
		const bad = { list: 0, angle: 0, near: 0, lining: 0, kinds: 0 };
		const ride = makeRide({ seed: 1, materials: false });
		const plan = planRideScout(ride, { seconds: 30 });
		applyRidePlan(ride, plan);
		const picks = ridePickList(ride, plan);
		const kinds = new Set(picks.map((p) => p.kind));
		for (const p of picks) {
			if (p.kind === 'lining') continue;
			if (p.dist < RIDE_LOG.pick.minM || p.angleDeg < RIDE_LOG.pick.minDeg || p.dist > RIDE_LOG.pick.maxM) bad.angle++;
			if (!(p.rel[0] > 0) || p.yawDeg > RIDE_LOG.window.yawDeg) bad.list++;
		}
		for (let i = 1; i < picks.length - 1; i++) if (picks[i].dist < picks[i - 1].dist) bad.list++;
		if (picks[picks.length - 1].kind !== 'lining' || Math.abs(picks[picks.length - 1].rel[2] + D) > 1e-9) bad.lining++;
		if (!kinds.has('red') || !kinds.has('platelet') || !kinds.has('white') || !kinds.has('lining')) bad.kinds++;
		// The log: three of four, the prediction locked at the start press.
		const log = createRideLog();
		log.predict('wall');
		log.go();
		const locked = !log.predict('middle') && log.predicted === 'wall';
		log.tick('red');
		log.tick('red');
		log.tick('white');
		const two = !log.complete;
		log.tick('lining');
		const lines = log.lines('B');
		const skipLog = createRideLog();
		skipLog.skip(picks);
		// Option A (no white cell in the plan): skip never ticks 'white'.
		const picksA = picks.filter((p) => p.kind !== 'white');
		const skipA = createRideLog();
		skipA.skip(picksA);
		const skipANoWhite = skipA.complete && !skipA.ticked.includes('white');
		const skipEmptyA = createRideLog();
		skipEmptyA.skip([{ kind: 'red' }]);
		const skipNoWhite2 = !skipEmptyA.ticked.includes('white');
		const okLog = locked && two && log.complete && lines[0] === 'RIDE.fbr.9' && lines.includes('RIDE.fbr.8') && lines.includes('RIDE.fbr.2') && lines[lines.length - 1] === 'RIDE.fbr.10' && !createRideLog().lines('A').includes('RIDE.fbr.4') && createRideLog().lines('A').includes('RIDE.fbr.5') && skipLog.complete && skipANoWhite && skipNoWhite2;
		add('ride-picks', Object.values(bad).every((v) => v === 0) && okLog, { bad, picks: picks.slice(0, 8).map((p) => `${p.kind} ${r2(p.dist)} m ${r2(p.angleDeg)} deg`), count: picks.length, log: log.status() }, 'H2 still pick list at the arrival (UI-150, A3): every entry is a DRAWN cell or the added white cell in the pod\'s window, ahead, 1.0-16 m from the eye, at least 3 degrees across and not hidden behind a nearer cell, nearest first, with red cells, the scout platelet and the white cell among them, and one point on the lining last; the log ticks names only, completes with three of the four, keeps the prediction from the start press, answers every item on arrival (the lining\'s line only if ticked; option A without RIDE.fbr.4, with RIDE.fbr.5), and its skip ticks three, never the white cell in option A (no white cell drawn)');
	}

	const list = Object.values(rows);
	return { pass: list.every((r) => r.pass), rows, numbers: { table: RIDE_LOG, plans, rows: list.map((r) => ({ key: r.key, pass: r.pass })) } };
}
