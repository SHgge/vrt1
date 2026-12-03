/**
 * @file The white-cell search assist of S1-04 (owner:
 * hemodynamics-sim-engineer; S1 D.5, ruling C-02; FACTS simplification 30,
 * labelled by SCRIPT S1-04.fbr.2 and LOG.simp.9).
 *
 * At the true ratio (F-015) the drawn slab holds 8 white cells at P100;
 * none may pass in front of the seat for minutes. The assist changes WHEN
 * one passes, never how many there are or how they move:
 *   1. Build (src/sim/lanes.js): one white lane of the scan zone, a
 *      neutrophil, is placed 2.2 m in front of E, 7 degrees above eye
 *      level (WHITE_ASSIST.lane); it crosses the forward view.
 *   2. Run, only while armed (the lesson arms it for the search of S1-04):
 *      twice a second, if no white cell is on offer (inside the student's
 *      field of view, 1.5-9 m) and the assisted cell is neither coming nor
 *      passing (between the nominal hidden start and the end of the
 *      forward view), the assisted cell is moved ALONG ITS OWN LANE to the
 *      nearest point upstream of the forward view that the student cannot
 *      see. The move happens only if its old place is hidden as well
 *      (15 degrees outside the field of view, or in complete fog), and
 *      never while another white cell is inside the scan window. It then
 *      rides its lane at field speed into view. Nothing else changes.
 *   3. The move is one uniform (`flowAssist`): no instance buffer is
 *      written (A-16) and `cellAt` mirrors it exactly.
 *
 *   const assist = createWhiteAssist(population, clock);
 *   assist.arm(true);                   // S1-04 search starts
 *   each frame: assist.update(dt, head, gaze);   // population frame
 *   assist.arm(false);                  // white cell scanned / step left
 *   assist.state.hops                   // > 0: the assist has moved it
 *
 * No allocation in update.
 */
import {
	FOG_END,
	LUMEN_D,
	SCAN_WINDOW_LENGTH,
	WALL_SHEAR_RATE,
	WHITE_ASSIST,
} from './params.js';
import { cellAt, createCellRecord, flowUniforms } from './population.js';
import { arteryToSeat } from './flow.js';

const DEG = Math.PI / 180;
const S_MIN = -20;
const S_STEP = 0.1;
const S_COUNT = 400;
const SLOT = 40;

const TAN_SIDE = Math.tan(WHITE_ASSIST.fov.sideDeg * DEG);
const TAN_UP = Math.tan(WHITE_ASSIST.fov.upDeg * DEG);
const TAN_DOWN = Math.tan(WHITE_ASSIST.fov.downDeg * DEG);
const M = WHITE_ASSIST.hideMarginDeg;
const TAN_SIDE_H = Math.tan((WHITE_ASSIST.fov.sideDeg + M) * DEG);
const TAN_UP_H = Math.tan((WHITE_ASSIST.fov.upDeg + M) * DEG);
const TAN_DOWN_H = Math.tan((WHITE_ASSIST.fov.downDeg + M) * DEG);

/** Scratch copies of the head position and the gaze (no allocation). */
const headV = new Float64Array(3);
const gazeV = new Float64Array(3);

/**
 * Where a point lies against the field of view of a head at `h` looking
 * along `g` (no roll): 2 = hidden (at least the margin outside, or in
 * complete fog), 1 = inside the field of view, 0 = between.
 */
export function viewClass(px, py, pz, h, g) {
	const dx = px - h[0];
	const dy = py - h[1];
	const dz = pz - h[2];
	const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
	if (dist >= FOG_END) return 2;
	let fx = g[0];
	let fy = g[1];
	let fz = g[2];
	const fl = Math.sqrt(fx * fx + fy * fy + fz * fz) || 1;
	fx /= fl;
	fy /= fl;
	fz /= fl;
	// right = f x worldUp = (-fz, 0, fx); up = right x f.
	let rx = -fz;
	let rz = fx;
	const rl = Math.sqrt(rx * rx + rz * rz);
	if (rl < 1e-6) {
		rx = 1;
		rz = 0;
	} else {
		rx /= rl;
		rz /= rl;
	}
	const ux = -rz * fy;
	const uy = rz * fx - rx * fz;
	const uz = rx * fy;
	const z = dx * fx + dy * fy + dz * fz;
	if (z <= 0) return 2;
	const x = Math.abs(dx * rx + dz * rz) / z;
	const y = (dx * ux + dy * uy + dz * uz) / z;
	if (x >= TAN_SIDE_H || y >= TAN_UP_H || y <= -TAN_DOWN_H) return 2;
	if (x <= TAN_SIDE && y <= TAN_UP && y >= -TAN_DOWN) return 1;
	return 0;
}

/** True if the seat point lies in the forward search cone from E. */
function inCone(p, eyeY) {
	const c = WHITE_ASSIST.cone;
	const dy = p[1] - eyeY;
	const hz = Math.sqrt(p[0] * p[0] + p[2] * p[2]);
	const dist = Math.sqrt(hz * hz + dy * dy);
	if (dist < c.minDist || dist > c.maxDist || p[2] >= 0) return false;
	const yaw = Math.atan2(Math.abs(p[0]), -p[2]) / DEG;
	const el = Math.atan2(dy, hz) / DEG;
	return yaw <= c.yawDeg && el >= c.elevMinDeg && el <= c.elevMaxDeg;
}

/**
 * @param {object} population  from createFlowPopulation (has `assist`)
 * @param {{ state: { G: number, rate: number } }} clock  the travel clock
 */
export function createWhiteAssist(population, clock) {
	const info = population.assist;
	const settings = { seed: population.seed, hull: population.hull };
	const eyeY = population.table.yEye;
	const uniform = flowUniforms.flowAssist.value;
	uniform.set(info ? info.laneId : -1, 0);
	const rec = createCellRecord();
	const otherS = new Float64Array(16);
	const otherU = new Float64Array(16);
	const forward = [0, 0, -1];
	const eye = [0, eyeY, 0];

	// The assisted lane at 0.1 m steps of s (with the hull lift).
	const path = new Float64Array(3 * S_COUNT);
	let iIn = -1;
	let iOut = -1;
	let iNominal = -1;
	if (info) {
		const p = [0, 0, 0];
		for (let i = 0; i < S_COUNT; i++) {
			arteryToSeat(
				S_MIN + (i + 0.5) * S_STEP,
				info.lane.y0,
				info.lane.a0,
				settings.hull,
				p,
			);
			path[3 * i] = p[0];
			path[3 * i + 1] = p[1];
			path[3 * i + 2] = p[2];
			if (inCone(p, eyeY)) {
				if (iIn < 0) iIn = i;
				iOut = i;
			}
		}
		// Nominal start: the nearest hidden point upstream of the cone for a
		// student looking straight ahead from E.
		for (let i = iIn; i >= 0; i--)
			if (
				viewClass(
					path[3 * i],
					path[3 * i + 1],
					path[3 * i + 2],
					eye,
					forward,
				) === 2
			) {
				iNominal = i;
				break;
			}
	}
	const sOf = (i) => S_MIN + (i + 0.5) * S_STEP;

	const state = {
		available: !!info && iIn >= 0 && iNominal >= 0,
		armed: false,
		/** Moves made since the scene was built. */
		hops: 0,
		/** Checks that wanted a move but waited (old or new place visible). */
		waits: 0,
		/** Checks skipped because no gaze was given. */
		noGaze: 0,
		/** Last check: 'offer' | 'coming' | 'window' | 'hop' | 'wait' | 'idle'. */
		last: 'idle',
		lastHopG: null,
		/** The forward view on the assisted lane, metres along the axis. */
		sIn: iIn >= 0 ? sOf(iIn) : null,
		sOut: iOut >= 0 ? sOf(iOut) : null,
		sNominal: iNominal >= 0 ? sOf(iNominal) : null,
		laneId: info ? info.laneId : -1,
		y0: info ? info.lane.y0 : null,
	};
	let acc = 0;

	function shiftBy(ds) {
		let v = (uniform.y + ds) % SLOT;
		if (v < 0) v += SLOT;
		uniform.y = v;
	}

	/** One check (S1 D.5 rule 2). `h`, `g`: arrays or vectors (x, y, z). */
	function check(h, g) {
		const G = clock.state.G;
		let offer = false;
		let others = 0;
		let s = 0;
		let ownClass = 2;
		for (const grp of population.groups) {
			if (grp.kind !== 'white') continue;
			for (let i = 0; i < grp.count; i++) {
				cellAt(grp, i, G, settings, rec, h);
				const own = grp === info.group && i === info.index;
				const vc = viewClass(rec.pos[0], rec.pos[1], rec.pos[2], h, g);
				if (own) {
					s = rec.s;
					ownClass = vc;
				} else if (population.lanes[rec.lane].cls === 0) {
					// Other white cells of the scan zone: where they are and
					// how far they travel per unit of G (rule 3 below).
					otherS[others] = rec.s;
					otherU[others] = rec.y0 * (1 - rec.y0 / LUMEN_D);
					others++;
				}
				if (vc !== 1 || rec.scale < 0.6) continue;
				const dx = rec.pos[0] - h[0];
				const dy = rec.pos[1] - h[1];
				const dz = rec.pos[2] - h[2];
				const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
				if (d >= WHITE_ASSIST.offerMinDist && d <= WHITE_ASSIST.offerMaxDist)
					offer = true;
			}
		}
		if (offer) return 'offer';
		const sNominal = sOf(iNominal);
		const sOut = sOf(iOut);
		if (s >= sNominal && s <= sOut) return 'coming';
		// Nearest hidden point upstream of the forward view, for this gaze.
		let target = -1;
		for (let i = iIn; i >= 0; i--)
			if (
				viewClass(path[3 * i], path[3 * i + 1], path[3 * i + 2], h, g) === 2
			) {
				target = i;
				break;
			}
		if (target < 0) return 'wait';
		let sT = sOf(target);
		if (s < sNominal && sT <= s) return 'wait';
		// Rule 3: never two white cells in the scan window. If another white
		// cell of the scan zone is there, or due there, while the moved cell
		// would pass, the move goes farther upstream so that the two pass one
		// after the other (dG: travel from now, per unit of G).
		const half = SCAN_WINDOW_LENGTH / 2;
		const ua = info.lane.y0 * (1 - info.lane.y0 / LUMEN_D);
		let entry = Math.max(0, (-half - sT) / ua);
		let clash = true;
		for (let it = 0; it < 6 && clash; it++) {
			clash = false;
			const exit = entry + (2 * half) / ua;
			for (let k = 0; k < others; k++)
				for (let n = 0; n <= 2; n++) {
					// Unwrapped position so + uo dG inside [-half, half] + SLOT n.
					const e0 = (-half + SLOT * n - otherS[k]) / otherU[k];
					const e1 = (half + SLOT * n - otherS[k]) / otherU[k];
					if (e1 >= entry && e0 <= exit) {
						entry = e1 + 1e-3;
						clash = true;
					}
				}
		}
		if (clash) return 'window';
		if (entry > 0 && -half - ua * entry < sT) {
			sT = -half - ua * entry;
			if (sT < S_MIN + 0.5) return 'window';
			const j = Math.min(
				S_COUNT - 1,
				Math.max(0, Math.floor((sT - S_MIN) / S_STEP)),
			);
			if (viewClass(path[3 * j], path[3 * j + 1], path[3 * j + 2], h, g) !== 2)
				return 'window';
		}
		// Already on its way from at least as far upstream: nothing to gain.
		if (s < sNominal && sT <= s + S_STEP) return 'coming';
		if (ownClass !== 2) return 'wait';
		shiftBy(sT - s);
		state.hops++;
		state.lastHopG = G;
		return 'hop';
	}

	return {
		state,
		/** Lesson: on at the start of the white-cell search, off after it. */
		arm(on) {
			state.armed = !!on && state.available;
			acc = WHITE_ASSIST.checkSeconds;
		},
		/**
		 * Per frame. `head` and `gaze` in the population frame (arrays or
		 * Vector3: x, y, z). Without a gaze the assist never moves a cell.
		 */
		update(dt, head, gaze) {
			if (!state.armed || !(clock.state.rate > 0)) return;
			acc += dt > 0.1 ? 0.1 : dt;
			if (acc < WHITE_ASSIST.checkSeconds) return;
			acc = 0;
			if (!gaze || !head) {
				state.noGaze++;
				return;
			}
			headV[0] = head.x === undefined ? head[0] : head.x;
			headV[1] = head.y === undefined ? head[1] : head.y;
			headV[2] = head.z === undefined ? head[2] : head.z;
			gazeV[0] = gaze.x === undefined ? gaze[0] : gaze.x;
			gazeV[1] = gaze.y === undefined ? gaze[1] : gaze.y;
			gazeV[2] = gaze.z === undefined ? gaze[2] : gaze.z;
			state.last = check(headV, gazeV);
			if (state.last === 'wait') state.waits++;
		},
		/**
		 * Seconds of shown time at slow-motion factor K (S1 D.5 numbers):
		 * from the nominal hidden start into the forward view and through
		 * it, and the cycle when the assist runs continuously with the
		 * student looking ahead.
		 */
		timetable(K) {
			if (!state.available) return null;
			const v =
				(WALL_SHEAR_RATE * info.lane.y0 * (1 - info.lane.y0 / LUMEN_D)) / K;
			const r = (x) => Math.round(x * 10) / 10;
			// Leaves the field of view downstream and becomes hidden.
			let iHide = iOut;
			while (
				iHide < S_COUNT - 1 &&
				viewClass(
					path[3 * iHide],
					path[3 * iHide + 1],
					path[3 * iHide + 2],
					eye,
					forward,
				) !== 2
			)
				iHide++;
			let iSeen = iNominal;
			while (
				iSeen < iIn &&
				viewClass(
					path[3 * iSeen],
					path[3 * iSeen + 1],
					path[3 * iSeen + 2],
					eye,
					forward,
				) !== 1
			)
				iSeen++;
			return {
				K,
				speed: r(v * 1000) / 1000,
				toFieldOfView: r((sOf(iSeen) - sOf(iNominal)) / v),
				toCone: r((sOf(iIn) - sOf(iNominal)) / v),
				inCone: r((sOf(iOut) - sOf(iIn)) / v),
				cycle: r((sOf(iHide) - sOf(iNominal)) / v),
			};
		},
		/** Scene reset under a fade: the assisted cell back on its phase. */
		reset() {
			uniform.y = 0;
			state.armed = false;
		},
		dispose() {
			uniform.set(-1, 0);
		},
	};
}
