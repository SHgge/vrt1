/**
 * @file The ONE plaque relief function of Scenes 2-3 and the artery-frame
 * helpers (owner: cell-lookdev-artist; pure arithmetic, no three.js, so
 * src/sim can import it without pulling in a renderer).
 *
 * S1 E.7 and F.2a, ART_BIBLE A.4 (c): over the side slope of the deposit
 * the lanes are lifted by H_dep( s, a ), "taken from the same plaque state
 * that the drawn wall uses (one function)". This file IS that function:
 * the drawn slope (plaque.js createDepositSlope, the hero cap of the tear,
 * the clot) is built from `depositHeight` and nothing else, and src/sim
 * builds its 16 x 16 uniform grid from the same call (`sampleDepositGrid`).
 * If src/sim prefers to own the formula, it passes its own `heightAt` to
 * the builders and this one is not used: never two functions at once.
 *
 * Seat frame (src/core/layout.js, bio/wall.js): wall plane y = 0 at the
 * seat, design eye E = ( 0, 1.20, 0 ), tube axis = world X (flow +X), seat
 * forward = -Z. S1's coordinates: s = x along the axis, a = arc length
 * along the wall across the stream, POSITIVE FORWARD (a = 0 under the seat,
 * a > 0 ahead), h = height above the healthy wall towards the axis.
 *
 * The relief across the stream (S1 F.2a form c; numbers are S1's):
 *   - healthy arc round the seat; the deposit's lateral margin a_m about
 *     2.5 m ahead (a small authored wave along the stream, +/- 0.12 m, so
 *     the edge is not ruler-straight);
 *   - a rounded toe 2w wide (w = 0.25 m), then the side slope 1.45 (S1
 *     allows 1.46 for the whole gradient, 55 degrees): h = 1.45 ( d - w )
 *     with d = a - a_m; about 0.4 m high 3.0 m out, 1.6 m at 3.6 m, 2.2 m
 *     at 4.0 m
 *     ("at most 0.7 m at 3 m and 2.2 m at 4 m", S1 F.2a);
 *   - a plateau at H_c = 5.74 m: the height into the CHANNEL, area-matched
 *     to the lumen lost at the station (b = 0.51, lumen 0.817 A0: 518 m^2
 *     over half the circumference; FACTS F-085 ruling; the sim's
 *     `depositPlateau`). The 17-23 m of S1 F.2a is the deposit's THICKNESS
 *     from the inner elastic sheet, most of it the outward bulge (review
 *     bio-2026-12-04-T-006-visuals M-1). Rounded by a polynomial smooth
 *     minimum of width 1.5 m, so the tear's place keeps its height;
 *   - along the stream the section is the station's (no rise inside the
 *     slab, M-1).
 * The largest slope anywhere is 1.46 (checked by `depositSelfCheck`).
 */

/** Lumen radius of the lesson artery at 20,000x (F-145). */
export const R_LUMEN = 30;

/** Parameters of the form (c) relief (S1 F.2a; authored where marked). */
export const DEPOSIT = Object.freeze({
	/** Lateral margin of the deposit, metres ahead of the seat (S1 F.2a). */
	margin: 2.5,
	/** Authored wave of the margin along the stream (amplitude, m). */
	marginWave: 0.12,
	/** Half-width of the rounded toe (m). */
	toe: 0.25,
	/** Slope of the face across the stream. S1 E.7 allows at most 1.46 for
	 *  the whole gradient; 1.45 leaves room for the margin wave (gradient
	 *  about 1.453, checked by depositSelfCheck). */
	slope: 1.45,
	/** Plateau height above the healthy wall (m): area-matched to the lumen
	 *  lost at the station (F-085 ruling; sim depositPlateau). */
	crest: 5.74,
	/** Width of the smooth minimum that rounds the plateau edge (m). */
	crestRound: 1.5,
	/** Rise of the plateau per metre downstream: none inside the slab. */
	crestRise: 0,
	/** The tear's place on the face: x along the stream, a across (m). */
	tear: Object.freeze({ x: 0, a: 3.8 }), // UI_RULES J.12: 0.2 m up the face (caption)
	/**
	 * Where the cap is thin over the extended core (S1 F.2a form c: "the
	 * core and its cap EXTENDED along the vessel to the seat's station";
	 * the tear on the cap's lateral shoulder): a band of the face, in a.
	 */
	thinBand: Object.freeze({ a0: 3.0, a1: 5.6, soft: 0.8 }),
});

function smin(a, b, k) {
	const h = Math.max(k - Math.abs(a - b), 0) / k;
	return Math.min(a, b) - (h * h * k) / 4;
}

/**
 * The crack of the tear on the cap's lateral shoulder (clot.js draws it):
 * across the stream at x, from a0 to a1; its edges part along the stream
 * (-0.12 / +0.20 m at the middle when fully open).
 */
export const CRACK = Object.freeze({ x: 0, a0: 3.5, a1: 4.1 });

/**
 * THE tear patch: ONE definition, read by src/bio (capture places, the
 * clot) and src/sim (TEAR_SITE, the captures) - never two (review
 * bio-2026-12-04-T-006-visuals B-1). x along the stream, a across (arc
 * ahead of the seat), length along the stream, width across, in scene m.
 * The six anchors of the caught platelets lie inside the drawn opening:
 * on the exposed core paste or at the torn rim, never on the flap's top
 * (F-101: platelets stick to the wound). Depth of the paste floor below
 * the face: TEAR_FLOOR_DEPTH.
 */
export const TEAR_PATCH = Object.freeze({
	x: CRACK.x,
	a: 3.8,
	length: 0.3,
	width: 0.6,
	anchors: Object.freeze(
		[0, 1, 2, 3, 4, 5].map((i) =>
			Object.freeze({ x: CRACK.x + (i - 2.5) * 0.04, a: 3.62 + 0.072 * i }),
		),
	),
});
/** Depth of the exposed paste below the face at the tear (flap 0.5 m). */
export const TEAR_FLOOR_DEPTH = 0.51;

/** Lateral margin at position x along the stream (m ahead of the seat). */
export function depositMargin(x, p = DEPOSIT) {
	return (
		p.margin +
		p.marginWave * (0.6 * Math.sin(x * 0.31 + 0.7) + 0.4 * Math.sin(x * 0.83 + 2.1))
	);
}

/**
 * Height of the deposit surface above the healthy wall, H_dep( s, a ), in
 * scene metres; 0 on the healthy arc (a <= margin). `s` = x along the
 * stream, `a` = arc length ahead of the seat.
 */
export function depositHeight(s, a, p = DEPOSIT) {
	const d = a - depositMargin(s, p);
	if (d <= 0) return 0;
	const w = p.toe;
	const lin = d < 2 * w ? (p.slope * d * d) / (4 * w) : p.slope * (d - w);
	const crest = p.crest * (1 + p.crestRise * s);
	return smin(lin, crest, p.crestRound);
}

/**
 * How thin the cap is under a point of the face, 0 (thick fibrous tissue,
 * or no core under it) to 1 (the thinnest cap: the place that tears). An
 * ART value (D.9 item 3: "where it is thin the base colour moves toward
 * Lipid Yellow"): it only tints, it is never stated (F-095).
 */
export function capThinness(s, a, p = DEPOSIT) {
	const b = p.thinBand;
	const inBand =
		smooth01((a - b.a0) / b.soft) * (1 - smooth01((a - b.a1) / b.soft));
	// Thinnest near the tear, thinning out along the stream.
	const along = Math.exp(-(((s - p.tear.x) / 9) ** 2));
	const near = Math.exp(-(((s - p.tear.x) / 1.4) ** 2 + ((a - p.tear.a) / 0.9) ** 2));
	return Math.min(1, inBand * (0.35 + 0.4 * along) + 0.45 * near);
}

/** Cubic smoothstep on [0, 1] (the S of S1 C.5). */
export function smooth01(x) {
	const t = Math.min(1, Math.max(0, x));
	return t * t * (3 - 2 * t);
}

/**
 * A point of the artery in the seat frame: arc `a` ahead (s in wall.js
 * terms), `x` along the stream, `h` metres above the healthy wall towards
 * the axis. Writes [x, y, z] into `out` (an array or Float32Array at `o`).
 */
export function wallPoint(x, a, h, out, o = 0) {
	const th = a / R_LUMEN;
	const c = Math.cos(th);
	const sn = Math.sin(th);
	out[o] = x;
	out[o + 1] = R_LUMEN * (1 - c) + c * h;
	out[o + 2] = -R_LUMEN * sn + sn * h;
	return out;
}

/** Inward wall normal (towards the axis) at arc `a`: [0, cos, sin]. */
export function wallNormal(a, out, o = 0) {
	const th = a / R_LUMEN;
	out[o] = 0;
	out[o + 1] = Math.cos(th);
	out[o + 2] = Math.sin(th);
	return out;
}

/**
 * A point ON the deposit surface (h = depositHeight) and its normal, by
 * central differences of the one function. `heightAt` defaults to
 * depositHeight. Writes position into `pos`, unit normal into `nor`.
 */
export function depositSurface(x, a, pos, nor, heightAt = depositHeight) {
	const e = 0.01;
	const h = heightAt(x, a);
	wallPoint(x, a, h, pos);
	if (nor) {
		const px = [0, 0, 0];
		const mx = [0, 0, 0];
		const pa = [0, 0, 0];
		const ma = [0, 0, 0];
		wallPoint(x + e, a, heightAt(x + e, a), px);
		wallPoint(x - e, a, heightAt(x - e, a), mx);
		wallPoint(x, a + e, heightAt(x, a + e), pa);
		wallPoint(x, a - e, heightAt(x, a - e), ma);
		const tx = [px[0] - mx[0], px[1] - mx[1], px[2] - mx[2]];
		const ta = [pa[0] - ma[0], pa[1] - ma[1], pa[2] - ma[2]];
		// Inward (towards the axis) = tx x ta for a = forward (-Z), x = +X.
		let nx = tx[1] * ta[2] - tx[2] * ta[1];
		let ny = tx[2] * ta[0] - tx[0] * ta[2];
		let nz = tx[0] * ta[1] - tx[1] * ta[0];
		const l = Math.hypot(nx, ny, nz) || 1;
		nx /= l;
		ny /= l;
		nz /= l;
		// Orientation check against the plain wall normal.
		const wn = wallNormal(a, [0, 0, 0]);
		const sgn = nx * wn[0] + ny * wn[1] + nz * wn[2] < 0 ? -1 : 1;
		nor[0] = nx * sgn;
		nor[1] = ny * sgn;
		nor[2] = nz * sgn;
	}
	return pos;
}

/**
 * The relief as S1 E.7 asks it for the shader: an n x n grid of heights
 * over [s0, s1] x [a0, a1] (row-major, s fastest), bilinear in between;
 * rebuilt only when the plaque state changes.
 */
export function sampleDepositGrid(s0, s1, a0, a1, n = 16, heightAt = depositHeight) {
	const out = new Float32Array(n * n);
	for (let j = 0; j < n; j++)
		for (let i = 0; i < n; i++)
			out[j * n + i] = heightAt(
				s0 + ((s1 - s0) * i) / (n - 1),
				a0 + ((a1 - a0) * j) / (n - 1),
			);
	return out;
}

/**
 * Self-check (for the dev scene report and an audit): largest slope of the
 * relief over the slab (must be <= 1.46 + numerical slack), heights at
 * 3.0 / 3.6 / 4.0 m ahead (S1 F.2a), and the tear's height and distance
 * from E.
 */
export function depositSelfCheck(heightAt = depositHeight, p = DEPOSIT) {
	let maxSlope = 0;
	const e = 0.02;
	for (let x = -20; x <= 20; x += 0.5)
		for (let a = 0; a <= 25; a += 0.05) {
			const ga = (heightAt(x, a + e) - heightAt(x, a - e)) / (2 * e);
			const gx = (heightAt(x + e, a) - heightAt(x - e, a)) / (2 * e);
			maxSlope = Math.max(maxSlope, Math.hypot(ga, gx));
		}
	const t = wallPoint(p.tear.x, p.tear.a, heightAt(p.tear.x, p.tear.a), [0, 0, 0]);
	const dy = t[1] - 1.2;
	const dist = Math.hypot(t[0], dy, t[2]);
	return {
		maxSlope: +maxSlope.toFixed(3),
		slopeLimit: 1.46,
		heightAt3m: +heightAt(0, 3.0).toFixed(3),
		heightAt3_6m: +heightAt(0, 3.6).toFixed(3),
		heightAt4m: +heightAt(0, 4.0).toFixed(3),
		tear: {
			x: p.tear.x,
			a: p.tear.a,
			height: +heightAt(p.tear.x, p.tear.a).toFixed(3),
			distanceFromE: +dist.toFixed(2),
			elevationDeg: +((Math.asin(dy / dist) * 180) / Math.PI).toFixed(1),
		},
	};
}
