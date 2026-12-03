/**
 * @file Placement of the true-density shell of S1-07 (owner: cell-lookdev-artist).
 *
 * ART_BIBLE E.3, S1 D.7, FACTS F-146 / F-147 / F-148 / F-013: a half shell
 * on the forward (lumen) side of the design eye E, from the keep-out radius
 * 0.75 m to 1.11 m (three sight paths, 95% of sight lines end on a cell),
 * at TRUE density: 625 red cells per cubic metre -> 1,238 red cells, 62
 * platelets (1 per 20, F-015), 2 white cells.
 *
 * At 45% of the volume rigid discs cannot all be placed without touching.
 * Rule of E.3: the FRONT layer (centres nearer than FRONT_LIMIT) is placed
 * without overlap; cells behind it may intersect only a little, where the
 * front layer hides them; the tolerance grows only as a placement fails.
 * Collision proxies are sphere sets that follow the biconcave rim.
 *
 * This file is pure JavaScript (no three.js) so that the placement can be
 * computed OFFLINE from a seed (render review 5: nothing is solved in the
 * headset) and shipped as `shell-table.json` (1,302 rows of 7 numbers:
 * position relative to E, then a quaternion). `cellSize(index)` is shared by
 * the generator and the runtime so both use the same per-cell size.
 */

import { hash01, seededRandom } from './noise.js';

export const SHELL = Object.freeze({
	inner: 0.75,
	outer: 1.11,
	/** Centres nearer than this form the front layer: no overlap there. */
	frontLimit: 0.84,
	/** Red cells per cubic metre at true density (F-146). */
	density: 625,
	seed: 20261203,
});

/** Counts: half-shell volume x density; platelets 1 per 20; white cells. */
export function shellCounts() {
	const volume = ((2 * Math.PI) / 3) * (SHELL.outer ** 3 - SHELL.inner ** 3);
	const rbc = Math.round(volume * SHELL.density);
	return { volume, rbc, platelet: Math.round(rbc / 20), leuko: 2 };
}

/**
 * Size factor of a red cell (diameter / 7.8 um): triangular distribution on
 * 7.5-8.7 um with its peak at 7.8 (S1 D.6), from an integer hash.
 */
export function cellSize(index) {
	const u = hash01(index * 2654435761 + 17);
	const a = 7.5;
	const b = 8.7;
	const c = 7.8;
	const fc = (c - a) / (b - a);
	const d =
		u < fc
			? a + Math.sqrt(u * (b - a) * (c - a))
			: b - Math.sqrt((1 - u) * (b - a) * (b - c));
	return d / 7.8;
}

// Proxy spheres in the cell's own frame (axis +Y), metres, nominal size.
const RBC_PROXY = (() => {
	const out = [[0, 0, 0, 0.0145]];
	for (let i = 0; i < 6; i++) {
		const a = (Math.PI / 3) * i;
		out.push([0.031 * Math.cos(a), 0, 0.031 * Math.sin(a), 0.018]);
	}
	for (let i = 0; i < 10; i++) {
		const a = (Math.PI / 5) * i;
		out.push([0.053 * Math.cos(a), 0, 0.053 * Math.sin(a), 0.025]);
	}
	return out;
})();
const PLATELET_PROXY = (() => {
	const out = [[0, 0, 0, 0.0105]];
	for (let i = 0; i < 6; i++) {
		const a = (Math.PI / 3) * i;
		out.push([0.026 * Math.cos(a), 0, 0.026 * Math.sin(a), 0.0105]);
	}
	return out;
})();
const LEUKO_RADII = [0.083, 0.065]; // neutrophil, lymphocyte (S1 D.6)

function rotate(q, v) {
	const [x, y, z, w] = q;
	const [vx, vy, vz] = v;
	const tx = 2 * (y * vz - z * vy);
	const ty = 2 * (z * vx - x * vz);
	const tz = 2 * (x * vy - y * vx);
	return [
		vx + w * tx + (y * tz - z * ty),
		vy + w * ty + (z * tx - x * tz),
		vz + w * tz + (x * ty - y * tx),
	];
}

/** Quaternion that turns +Y onto unit vector n, then spins by `spin`. */
function quatFromAxis(n, spin) {
	const [nx, ny, nz] = n;
	let q;
	if (ny < -0.999999) q = [1, 0, 0, 0];
	else {
		// from (0,1,0) to n: axis = (0,1,0) x n = (nz, 0, -nx)
		const w = 1 + ny;
		const l = Math.hypot(nz, 0, -nx, w);
		q = [nz / l, 0, -nx / l, w / l];
	}
	// spin about the local +Y: q * (0, sin, 0, cos)
	const s = Math.sin(spin / 2);
	const c = Math.cos(spin / 2);
	const [x, y, z, w] = q;
	return [x * c - z * s, y * c + w * s, z * c + x * s, w * c - y * s];
}

/**
 * Collision proxy of one placed cell: world-space spheres [x, y, z, r].
 * `index` is the generator index (table field `index`), which fixes the
 * red cell's size and the white cell's type.
 */
export function proxySpheres(kind, index, p, q) {
	let proxy;
	let scale = 1;
	if (kind === 'rbc') {
		proxy = RBC_PROXY;
		scale = cellSize(index);
	} else if (kind === 'platelet') proxy = PLATELET_PROXY;
	else return [[p[0], p[1], p[2], LEUKO_RADII[index % 2]]];
	const rs = kind === 'rbc' ? Math.min(scale, 1.05) : 1;
	return proxy.map(([x, y, z, r]) => {
		const w = rotate(q, [x * scale, y, z * scale]);
		return [p[0] + w[0], p[1] + w[1], p[2] + w[2], r * rs];
	});
}

/** Bounding radius of a placed cell (metres). */
export function proxyReach(kind, index) {
	if (kind === 'leuko') return LEUKO_RADII[index % 2];
	if (kind === 'rbc') return 0.078 * cellSize(index);
	return 0.037;
}

/**
 * Computes the placement. Deterministic for a seed. Returns rows of
 * [x, y, z, qx, qy, qz, qw] (relative to E; the shell faces -Z), the counts
 * and statistics of the packing.
 */
export function computeShellLayout(seed = SHELL.seed) {
	const t0 = Date.now();
	const random = seededRandom(seed);
	const counts = shellCounts();
	const kinds = [];
	for (let i = 0; i < counts.rbc; i++) kinds.push('rbc');
	for (let i = 0; i < counts.platelet; i++) kinds.push('platelet');
	for (let i = 0; i < counts.leuko; i++) kinds.push('leuko');
	// Big cells first, then the rest in random order.
	const order = kinds.map((_k, i) => i);
	for (let i = order.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[order[i], order[j]] = [order[j], order[i]];
	}
	order.sort((a, b) => (kinds[b] === 'leuko') - (kinds[a] === 'leuko'));

	// A smooth direction field: neighbours are partly aligned (E.3).
	const waves = [0, 1, 2].map(() => ({
		k: [random() * 14 - 7, random() * 14 - 7, random() * 14 - 7],
		p: random() * 6.283,
	}));
	const field = (p) => {
		const v = waves.map((w) =>
			Math.sin(w.k[0] * p[0] + w.k[1] * p[1] + w.k[2] * p[2] + w.p),
		);
		const l = Math.hypot(v[0], v[1], v[2]) || 1;
		return [v[0] / l, v[1] / l, v[2] / l];
	};

	const cellGrid = 0.17;
	const grid = new Map();
	const key = (x, y, z) =>
		`${Math.floor(x / cellGrid)},${Math.floor(y / cellGrid)},${Math.floor(z / cellGrid)}`;
	const placed = []; // { p, spheres, reach }

	const spheresOf = proxySpheres;
	const penetration = (spheres, p, reach, limit) => {
		let worst = 0;
		const gx = Math.floor(p[0] / cellGrid);
		const gy = Math.floor(p[1] / cellGrid);
		const gz = Math.floor(p[2] / cellGrid);
		for (let dx = -1; dx <= 1; dx++)
			for (let dy = -1; dy <= 1; dy++)
				for (let dz = -1; dz <= 1; dz++) {
					const list = grid.get(`${gx + dx},${gy + dy},${gz + dz}`);
					if (!list) continue;
					for (const other of list) {
						const d0 = Math.hypot(
							p[0] - other.p[0],
							p[1] - other.p[1],
							p[2] - other.p[2],
						);
						if (d0 > reach + other.reach) continue;
						for (const a of spheres)
							for (const b of other.spheres) {
								const pen =
									a[3] +
									b[3] -
									Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
								if (pen > worst) {
									worst = pen;
									if (worst > limit) return worst;
								}
							}
					}
				}
		return worst;
	};

	const rows = new Array(kinds.length);
	const stats = {
		attempts: 0,
		forced: 0,
		maxPenetrationFront: 0,
		maxPenetrationBack: 0,
	};
	const r3a = SHELL.inner ** 3;
	const r3b = SHELL.outer ** 3;
	const ATTEMPTS = 600;
	for (const index of order) {
		const kind = kinds[index];
		const reach = proxyReach(kind, index);
		let best = null;
		for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
			stats.attempts++;
			const r = Math.cbrt(r3a + random() * (r3b - r3a));
			let z = -random(); // forward hemisphere
			const t = random() * Math.PI * 2;
			const s = Math.sqrt(1 - z * z);
			const dir = [s * Math.cos(t), s * Math.sin(t), z];
			const p = [dir[0] * r, dir[1] * r, dir[2] * r];
			const f = field(p);
			const sign = random() < 0.5 ? -1 : 1;
			let n = [
				random() * 2 - 1 + sign * f[0] * 0.9,
				random() * 2 - 1 + sign * f[1] * 0.9,
				random() * 2 - 1 + sign * f[2] * 0.9,
			];
			const nl = Math.hypot(n[0], n[1], n[2]) || 1;
			n = [n[0] / nl, n[1] / nl, n[2] / nl];
			const q = quatFromAxis(n, random() * Math.PI * 2);
			const front = r < SHELL.frontLimit;
			const allowed = front
				? 0.0005
				: 0.0005 + 0.03 * (attempt / ATTEMPTS) ** 2;
			const spheres = spheresOf(kind, index, p, q);
			const pen = penetration(spheres, p, reach, allowed);
			if (pen <= allowed) {
				best = { p, q, spheres, pen, front };
				break;
			}
			if (!front && (!best || pen < best.pen))
				best = { p, q, spheres, pen, front, forced: true };
		}
		if (!best) {
			// Every attempt fell in the front layer: should not happen.
			throw new Error('shell layout: no place found');
		}
		if (best.forced) stats.forced++;
		if (best.front)
			stats.maxPenetrationFront = Math.max(stats.maxPenetrationFront, best.pen);
		else
			stats.maxPenetrationBack = Math.max(stats.maxPenetrationBack, best.pen);
		const entry = { p: best.p, spheres: best.spheres, reach };
		const k = key(best.p[0], best.p[1], best.p[2]);
		if (!grid.has(k)) grid.set(k, []);
		grid.get(k).push(entry);
		placed.push(entry);
		rows[index] = [...best.p, ...best.q];
	}
	// Order: red cells near to far, then platelets, then white cells.
	const byKind = (kind) =>
		rows
			.map((row, i) => ({ row, i }))
			.filter((e) => kinds[e.i] === kind)
			.sort(
				(a, b) =>
					Math.hypot(a.row[0], a.row[1], a.row[2]) -
					Math.hypot(b.row[0], b.row[1], b.row[2]),
			);
	const sorted = [...byKind('rbc'), ...byKind('platelet'), ...byKind('leuko')];
	// Radial profile of red cells (count per 3 cm shell) for the report.
	const profile = new Array(12).fill(0);
	for (const e of sorted)
		if (kinds[e.i] === 'rbc') {
			const r = Math.hypot(e.row[0], e.row[1], e.row[2]);
			profile[Math.min(11, Math.floor((r - SHELL.inner) / 0.03))]++;
		}
	return {
		version: 1,
		seed,
		inner: SHELL.inner,
		outer: SHELL.outer,
		frontLimit: SHELL.frontLimit,
		counts: { rbc: counts.rbc, platelet: counts.platelet, leuko: counts.leuko },
		volume: +counts.volume.toFixed(4),
		leukoTypes: ['neutrophil', 'lymphocyte'],
		// Each row keeps its index in the generator (for cellSize / types).
		index: sorted.map((e) => e.i),
		rows: sorted.map((e) => e.row.map((v) => +v.toFixed(5))),
		stats: {
			...stats,
			maxPenetrationFront: +stats.maxPenetrationFront.toFixed(4),
			maxPenetrationBack: +stats.maxPenetrationBack.toFixed(4),
			radialProfile3cm: profile,
			ms: Date.now() - t0,
		},
	};
}
