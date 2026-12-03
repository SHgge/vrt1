/**
 * @file Lane table: where every drawn cell travels (owner:
 * hemodynamics-sim-engineer; S1 B.3, D.2-D.4, E.6, G.2, H.3).
 *
 * A lane is a straight line parallel to the axis at a fixed point of the
 * cross-section (unlifted wall distance y0, arc a0). Cells never leave
 * their lane; no force, no drift, no collision test. Lanes are drawn once
 * per scene and tier from the seed:
 *   - counts per class from the tier ceilings of PERF_BUDGET D.1 (S1 H.3);
 *   - wall distances stratified through the inverse of the cumulative
 *     density of S1 D.4 (red-cell deficit, platelet excess, no white cell
 *     near the wall), so zone densities hit their targets within one cell;
 *   - arcs placed with a minimum distance between lane points of
 *     (sweep radius i + sweep radius j) / LIFT_MIN_STRETCH (S1 E.6), so no
 *     two cells can overlap even where the hull lift shears the layout.
 * Build time only; nothing here runs per frame.
 */
import {
	FOG_END,
	LANE_CLASSES,
	LIFT_MIN_STRETCH,
	LOWEST_LANE_Y,
	LUMEN_R,
	NO_HULL_CUT_RADIUS,
	PLATELET_WALL_EXCESS,
	RED_IN_SLAB_PER_LANE,
	RED_PER_M3,
	RED_PER_PLATELET,
	RED_PER_WHITE,
	RED_WALL_DEFICIT,
	SCAN_WINDOW_LENGTH,
	SINGLE_SLOT,
	SWEEP_RADIUS,
	TIERS,
	WALL_RAMP_START,
	WALL_RAMP_WIDTH,
	WHITE_ASSIST,
	WHITE_MIN_Y,
	WHITE_TYPES,
	Y_EYE,
} from './params.js';
import { createRng } from './hash.js';
import { smooth01 } from './flow.js';

/** Kind codes shared with the shader (FLOW_KIND define). */
export const KIND = Object.freeze({ red: 0, platelet: 1, white: 2 });

const Y_STEP = 0.002;

/** Relative sampling density of a kind at wall distance y (S1 D.4). */
export function kindDensity(kind, y) {
	const ramp = 1 - smooth01((y - WALL_RAMP_START) / WALL_RAMP_WIDTH);
	if (kind === 'red') return 1 - RED_WALL_DEFICIT * ramp;
	if (kind === 'platelet') return 1 + (PLATELET_WALL_EXCESS - 1) * ramp;
	return y < WHITE_MIN_Y ? 0 : 1;
}

/** Half-angle (radians) of the arc of radius r inside distance p of the
 *  eye point, which lies ec from the lumen centre on the theta = 0 ray. */
function halfAngle(r, p, ec) {
	if (p <= 0) return 0;
	const c = (r * r + ec * ec - p * p) / (2 * r * ec);
	if (c >= 1) return 0;
	if (c <= -1) return Math.PI;
	return Math.acos(c);
}

/** Cross-section area of a band pMin < p <= pMax of the lumen, m^2 (S1 B.3,
 *  two-circle lens by integration; class A 20.90 m^2 at 1.20 m). */
export function bandArea(pMin, pMax, yEye = Y_EYE, yMin = 0, yCap = Infinity) {
	const ec = LUMEN_R - yEye;
	let sum = 0;
	const yMax = Math.min(2 * LUMEN_R, yEye + pMax, yCap);
	for (let y = yMin + Y_STEP / 2; y < yMax; y += Y_STEP) {
		const r = LUMEN_R - y;
		const w = halfAngle(r, pMax, ec) - halfAngle(r, pMin, ec);
		if (w > 0) sum += 2 * r * w * Y_STEP;
	}
	return sum;
}

/** Lane counts of a tier (S1 G.2 / H.3 arithmetic). */
export function laneCounts(tier, scene) {
	const t = TIERS[tier];
	if (!t) throw new Error(`unknown tier "${tier}" (p100, p50, p25)`);
	const c = t[scene >= 2 ? 2 : 1];
	const A = Math.floor(c.full / 3);
	const B = Math.floor((c.medium - 5 * A) / 4);
	const C = c.low - 13 * A - 6 * B;
	const redInSlab =
		A * RED_IN_SLAB_PER_LANE.A +
		B * RED_IN_SLAB_PER_LANE.B +
		C * RED_IN_SLAB_PER_LANE.C;
	const perClass = [
		A * RED_IN_SLAB_PER_LANE.A,
		B * RED_IN_SLAB_PER_LANE.B,
		C * RED_IN_SLAB_PER_LANE.C,
	];
	const platelets = largestRemainder(
		perClass.map((n) => n / RED_PER_PLATELET),
		Math.round(redInSlab / RED_PER_PLATELET),
	);
	const whites = largestRemainder(
		perClass.map((n) => n / RED_PER_WHITE),
		Math.round(redInSlab / RED_PER_WHITE),
	);
	return {
		ceilings: c,
		red: [A, B, C],
		redInSlab,
		platelets,
		whites,
		submitted: { full: 3 * A, medium: 5 * A + 4 * B, low: 13 * A + 6 * B + C },
	};
}

/** Integer split of `total` in proportion to `shares` (largest remainder). */
export function largestRemainder(shares, total) {
	const sum = shares.reduce((a, b) => a + b, 0);
	const exact = shares.map((s) => (sum > 0 ? (s * total) / sum : 0));
	const out = exact.map(Math.floor);
	let left = total - out.reduce((a, b) => a + b, 0);
	const order = exact
		.map((e, i) => [e - Math.floor(e), i])
		.sort((x, y) => y[0] - x[0] || x[1] - y[1]);
	for (let i = 0; left > 0 && i < order.length; i++, left--) out[order[i][1]]++;
	return out;
}

/** Thinning N = true red cells in the scan window / full-detail red
 *  instances (S1 G.6, F-148): 625 x area(A) x 6 / count. */
export function thinningN(classAArea, fullCount) {
	return (RED_PER_M3 * classAArea * SCAN_WINDOW_LENGTH) / fullCount;
}

/** Two significant figures, as the label shows N (S1 ruling C-01). */
export function twoFigures(n) {
	if (!(n > 0)) return 0;
	const p = Math.pow(10, Math.floor(Math.log10(n)) - 1);
	return Math.round(n / p) * p;
}

/** Spatial grid of placed lane points (cross-section, seat frame Y-Z). */
function createGrid(cell) {
	const map = new Map();
	const key = (i, j) => i * 100003 + j;
	return {
		add(pt) {
			const k = key(Math.floor(pt.Y / cell), Math.floor(pt.Z / cell));
			let list = map.get(k);
			if (!list) map.set(k, (list = []));
			list.push(pt);
		},
		/** True if no placed point is nearer than its pair distance. */
		free(Y, Z, radius, stretch) {
			const i0 = Math.floor(Y / cell);
			const j0 = Math.floor(Z / cell);
			for (let di = -1; di <= 1; di++)
				for (let dj = -1; dj <= 1; dj++) {
					const list = map.get(key(i0 + di, j0 + dj));
					if (!list) continue;
					for (const q of list) {
						const d = (radius + q.radius) / stretch;
						const dy = q.Y - Y;
						const dz = q.Z - Z;
						if (dy * dy + dz * dz < d * d) return false;
					}
				}
			return true;
		},
	};
}

/** Cumulative sampling weight of one kind over one class band, by y. */
function bandCdf(kind, pMin, pMax, ec, yLow, yHigh) {
	const ys = [];
	const cum = [];
	let sum = 0;
	for (let y = yLow; y < yHigh; y += Y_STEP) {
		const ym = y + Y_STEP / 2;
		const r = LUMEN_R - ym;
		const w = halfAngle(r, pMax, ec) - halfAngle(r, pMin, ec);
		ys.push(y);
		cum.push(sum);
		if (w > 0) sum += kindDensity(kind, ym) * 2 * r * w * Y_STEP;
	}
	ys.push(yHigh);
	cum.push(sum);
	return { ys, cum, total: sum };
}

function invertCdf(cdf, u) {
	const target = u * cdf.total;
	let lo = 0;
	let hi = cdf.cum.length - 1;
	while (hi - lo > 1) {
		const mid = (lo + hi) >> 1;
		if (cdf.cum[mid] <= target) lo = mid;
		else hi = mid;
	}
	const c0 = cdf.cum[lo];
	const c1 = cdf.cum[hi];
	const f = c1 > c0 ? (target - c0) / (c1 - c0) : 0.5;
	return cdf.ys[lo] + f * (cdf.ys[hi] - cdf.ys[lo]);
}

/**
 * Builds the lane table of one scene and tier.
 * @param {{ tier?: string, scene?: number, seed: number, hull?: boolean,
 *   yEye?: number }} options
 */
export function buildLanes(options) {
	const tier = options.tier || 'p100';
	const scene = options.scene || 1;
	const hull = options.hull !== false;
	const yEye = options.yEye || Y_EYE;
	const seed = options.seed >>> 0;
	const rng = createRng(seed);
	const ec = LUMEN_R - yEye;
	const counts = laneCounts(tier, scene);
	// Hull off (S1 E.7 fallback): lanes cut round the eye line.
	const cut = hull ? 0 : NO_HULL_CUT_RADIUS;
	const bands = LANE_CLASSES.map((c, i) => ({
		cls: c,
		index: i,
		pMin: i === 0 ? cut : c.pMin,
		pMax: Math.min(c.pMax, FOG_END),
	}));
	const grid = createGrid(0.5);
	const lanes = [];
	const stats = { relaxed: 0, failed: 0, tries: 0 };

	function place(kind, band, n, whiteTypes) {
		if (n <= 0) return;
		const yMin = kind === 'white' ? WHITE_MIN_Y : LOWEST_LANE_Y;
		const yMax = Math.min(2 * LUMEN_R - LOWEST_LANE_Y, yEye + band.pMax);
		const cdf = bandCdf(kind, band.pMin, band.pMax, ec, yMin, yMax);
		const radius = SWEEP_RADIUS[kind];
		let v = rng();
		for (let i = 0; i < n; i++) {
			let placed = null;
			// Stretch 1: the ridge rule; then the round-hill value 0.78
			// (S1 E.6) for a point that does not fit; then 0.6.
			for (const stretch of [LIFT_MIN_STRETCH, 0.78, 0.6]) {
				for (let attempt = 0; attempt < 12 && !placed; attempt++) {
					const y = invertCdf(
						cdf,
						(i + (attempt === 0 ? 0.5 : 0.3 + 0.4 * rng())) / n,
					);
					const r = LUMEN_R - y;
					const t0 = halfAngle(r, band.pMin, ec);
					const t1 = halfAngle(r, band.pMax, ec);
					if (t1 <= t0) continue;
					for (let t = 0; t < 48; t++) {
						stats.tries++;
						v = (v + 0.6180339887498949) % 1;
						const side = v < 0.5 ? 1 : -1;
						const f = v < 0.5 ? v * 2 : (v - 0.5) * 2;
						const th = side * (t0 + f * (t1 - t0));
						const Y = LUMEN_R - r * Math.cos(th);
						const Z = -r * Math.sin(th);
						if (!grid.free(Y, Z, radius, stretch)) continue;
						const dy = Y - yEye;
						placed = {
							kind,
							cls: band.index,
							y0: y,
							a0: th * LUMEN_R,
							Y,
							Z,
							p: Math.sqrt(dy * dy + Z * Z),
							radius,
							stretch,
						};
						break;
					}
				}
				if (placed) break;
			}
			if (!placed) {
				stats.failed++;
				continue;
			}
			if (placed.stretch !== LIFT_MIN_STRETCH) stats.relaxed++;
			if (whiteTypes) placed.whiteType = whiteTypes[i];
			grid.add(placed);
			lanes.push(placed);
		}
	}

	// White-cell types, interleaved over the lanes, commonest first.
	const whiteTotal = counts.whites.reduce((a, b) => a + b, 0);
	const typeCounts = largestRemainder(
		WHITE_TYPES.map((t) => t.share),
		whiteTotal,
	);
	const typeList = [];
	const left = typeCounts.slice();
	while (typeList.length < whiteTotal) {
		for (let t = 0; t < left.length; t++)
			if (left[t] > 0) {
				typeList.push(t);
				left[t]--;
			}
	}
	// The search assist's lane (S1 D.5) comes first: ONE white lane of the
	// scan zone (class A; class B if the tier leaves A without a white
	// cell) is put in front of the seat, crossing the world window, before
	// the red lanes fill the cross-section round it. It is a neutrophil
	// (D.5, F-016) and spends no rng draw, so every other lane is drawn by
	// the same sequence as without it; the rest of its class is stratified
	// as usual.
	const assistBand = counts.whites[0] > 0 ? 0 : counts.whites[1] > 0 ? 1 : -1;
	let assistLane = null;
	let assistAt = -1;
	if (assistBand >= 0) {
		assistAt = assistBand === 0 ? 0 : counts.whites[0];
		const first = typeList.indexOf(0, assistAt);
		if (first > assistAt) {
			typeList[first] = typeList[assistAt];
			typeList[assistAt] = 0;
		}
		assistLane = placeAssist(bands[assistBand], typeList[assistAt]);
	}

	// Red cells (largest), then white cells, then platelets.
	for (const band of bands) place('red', band, counts.red[band.index]);
	let wi = 0;
	for (const band of bands) {
		let n = counts.whites[band.index];
		if (assistLane && band.index === assistBand) {
			// The assist lane holds the first type of this class.
			wi++;
			n--;
		}
		place('white', band, n, typeList.slice(wi, wi + n));
		wi += n;
	}

	function placeAssist(band, whiteType) {
		const d = WHITE_ASSIST.distance[band.index === 0 ? 'A' : 'B'];
		const Y0 = yEye + d * Math.tan((WHITE_ASSIST.elevDeg * Math.PI) / 180);
		const Z0 = -d;
		const radius = SWEEP_RADIUS.white;
		// Spiral search round the target for a point free of the red lanes.
		const step = 0.03;
		for (let k = 0; k * step <= WHITE_ASSIST.searchRadius; k++) {
			const ring = k === 0 ? 1 : Math.ceil((2 * Math.PI * k) / 1.5);
			for (let q = 0; q < ring; q++) {
				const ang = (2 * Math.PI * q) / ring;
				const Y = Y0 + k * step * Math.sin(ang);
				const Z = Z0 + k * step * Math.cos(ang);
				const dy = Y - yEye;
				const p = Math.sqrt(dy * dy + Z * Z);
				if (p <= band.pMin || p > band.pMax) continue;
				const r = Math.sqrt((LUMEN_R - Y) * (LUMEN_R - Y) + Z * Z);
				const y = LUMEN_R - r;
				if (y < WHITE_MIN_Y) continue;
				if (!grid.free(Y, Z, radius, LIFT_MIN_STRETCH)) continue;
				const th = Math.atan2(-Z, LUMEN_R - Y);
				const placed = {
					kind: 'white',
					cls: band.index,
					y0: y,
					a0: th * LUMEN_R,
					Y,
					Z,
					p,
					radius,
					stretch: LIFT_MIN_STRETCH,
					whiteType,
					assist: true,
				};
				grid.add(placed);
				lanes.push(placed);
				return placed;
			}
		}
		stats.failed++;
		return null;
	}
	for (const band of bands)
		place('platelet', band, counts.platelets[band.index]);

	// Order: by kind, then by distance from the eye line, so that lowering
	// a mesh's count removes the outermost, most hazed lanes (S1 G.2).
	const kindOrder = { red: 0, platelet: 1, white: 2 };
	lanes.sort((x, y) => kindOrder[x.kind] - kindOrder[y.kind] || x.p - y.p);
	for (let i = 0; i < lanes.length; i++) {
		const lane = lanes[i];
		lane.id = i;
		const cls = LANE_CLASSES[lane.cls];
		const single = lane.kind !== 'red';
		lane.slot = single ? SINGLE_SLOT.slot : cls.slot;
		lane.grid = single ? SINGLE_SLOT.grid : cls.grid;
		lane.span = single ? SINGLE_SLOT.span : cls.offsetSpan;
		lane.phase = rng() * lane.slot;
	}

	const classAArea = bandArea(bands[0].pMin, bands[0].pMax, yEye);
	const N = thinningN(classAArea, counts.submitted.full);
	return {
		tier,
		scene,
		seed,
		hull,
		yEye,
		counts,
		lanes,
		classAreas: bands.map((b) => bandArea(b.pMin, b.pMax, yEye)),
		classAArea,
		N,
		Nlabel: twoFigures(N),
		whiteTypeCounts: typeCounts,
		/** The lane of the search assist (S1 D.5) or null. */
		assistLane,
		stats,
	};
}
