/**
 * @file The wall close-up of route V's W4 (D-052; owner: cell-lookdev-
 * artist; ART_BIBLE V.13, V.14): one more magnification step into the inner
 * wall at the plaque site, so the single layer of lining cells, the space
 * under it and the inner elastic sheet fill the view while cholesterol-
 * carrying particles cross the unbroken lining (F-070, F-071).
 *
 * What it draws (ONE mesh, ONE draw, the shared `Bio_TreatmentModel` program
 * in mode 2: 0 new programs, 0 textures): a slab cut lengthwise through the
 * wall at the section's plaque site, seen from the student's side:
 *   - code 40 the lining from above: long cells lined up with the flow
 *     (F-035) and, at the branch site's patch, rounder cobblestone cells
 *     (a second layer over the lined-up one, so the lining stays whole);
 *     V4 step 1 (`setLining`) brings up only small model marks on them;
 *     junction furrow, raised oval nucleus, glycocalyx sheen in the fragment;
 *   - code 41 the lining's cut edge on the front face: the sheet DRAWN 4 um
 *     (true about 1 um, V.note.21) and every nucleus the cut crosses;
 *   - code 42 the cut face under it: the inner layer (matrix, a few spindle
 *     smooth-muscle cells, lipid gathering with age), the inner elastic
 *     sheet, the top of the media; growth is a uniform (`uWall`): the sheet
 *     moves down inside a fixed window as the inner layer thickens;
 *   - code 43 the channel behind the lining (blood side): plain, no blood
 *     cells (F-217 (7)), fading into the backdrop.
 * `createCloseupWhiteCell(cu)` adds the V4 step 3 white cell (codes 44-46,
 * the same material, one more draw while it is shown).
 *
 * Frame (drawn metres, `group` scale 1): origin on the lining's surface at
 * the middle of the front edge; x along the flow (left to right from E),
 * y up into the channel, z towards the student; the cut face is z = 0.
 * Every size is a true size times WALL_MAGNIFICATION (FACTS F-035, F-033 /
 * F-034 through the section's own inner-layer thickness at `siteX`), except
 * the lining's sheet drawn 4 um (V.note.21) and the art estimates named in
 * V.13 (nucleus rise, elastic sheet 2.5 um).
 *
 *   const cu = createWallCloseUp({ age: 15 });
 *   cu.setAge(age);                 // uniforms only
 *   cu.setLining(s, hint)           // step 1: the patch's model marks 0..1
 *   cu.anchors.particles            // the sim's parent (same frame)
 *   cu.zones, cu.layers(age, out)   // where cells pass and particles go
 */
import * as THREE from 'three';

import { CUTAWAY, STATES, cutawaySection } from './cutaway.js';
import { ROOM_SHARED } from './lighting.js';
import { createModelMaterial } from './model-material.js';
import { seededRandom } from './noise.js';

/** The close-up's scale relative to the 40x model (the ONE constant; M =
 *  40 x 75 = 3,000; SECTION_SCALE's sibling; the strip shows «{M}×» only,
 *  F-217 (1)). The largest M whose window (the inner layer at 25, the
 *  elastic sheet, a sliver of muscle) plus the lining seen from above fits
 *  about 27 degrees of height at 1.30 m (V.13). */
export const WALL_SCALE = 75;
export const WALL_MAGNIFICATION = CUTAWAY.magnification * WALL_SCALE;

/**
 * Design values in micrometres of the real wall (V.13, V.14):
 *   siteX     x of the section's model (40x metres) the close-up magnifies:
 *             the deposit's upstream shoulder, inner layer 100 -> 138 um at
 *             15 -> 25 (cutawaySection; F-213: 112 +/- 55 um at 27)
 *   widthUm / depthUm / windowUm / channelUm   slab length along the flow,
 *             lining depth seen from above, cut-face window under the
 *             lining's surface, channel strip above it
 *   cellUm    spacing (x, z) of the lined-up cells (F-035: 30-50 x 10-30
 *             um; drawn about 42-55 um tip to tip, 16 um wide); `lined` the
 *             anisotropy that makes them long (x counts 1 / lined)
 *   patch     the branch site on the lining (centre z, half-lengths, a
 *             rounded box): rounder cobblestone cells there (the lined-up
 *             seeds pushed to an even spacing, about 28 um, F-035, F-212),
 *             from the start; the front row (z > frontUm) keeps its seeds,
 *             so the cut edge is the lined-up one
 *   liningUm  the cell sheet as DRAWN: 4 um, 4 times its true 1 um (F-212),
 *             so a 0.3-degree particle is under 0.6 of it where it crosses
 *             (F-217 (2), (3)): needs V.note.21 in the turns
 *   nucleusUm semi-axes, lined-up and cobblestone (12 x 7 um seen from
 *             above, F-212; longer in a long cell)
 *   riseUm    the nucleus' rise over the sheet (art estimate, F-212; the
 *             bulge 1.6 times the drawn sheet, F-217 (2): at most 3)
 *   ielUm     the elastic sheet (art estimate, F-214: no number found)
 *   gather    ages over which the held fat appears deep in the inner layer
 *             (F-072, F-216)
 */
export const WALL_CLOSEUP = Object.freeze({
	siteX: -0.175,
	widthUm: 466,
	depthUm: 110,
	windowUm: 156,
	channelUm: 20,
	cellUm: Object.freeze([42, 16]),
	lined: 3,
	patch: Object.freeze({ cz: -50, rx: 135, rz: 58, frontUm: -20 }),
	liningUm: 4,
	nucleusUm: Object.freeze([7, 3.2, 5.6, 4.2]),
	riseUm: 2.5,
	ielUm: 2.5,
	gather: Object.freeze([13, 25]),
});

/** Drawn metres per micrometre of the real wall. */
export const WALL_K = WALL_MAGNIFICATION * 1e-6;
const K = WALL_K;

/** Inner-layer thickness (lining surface to the elastic sheet, um) and the
 *  lipid gathered 0..1 at an age (the section's JS twin at siteX). */
const ageParams = { ...STATES.healthy15 };
const sectionOut = {};
export function wallCloseUpAge(age, out = {}) {
	const C = WALL_CLOSEUP;
	ageParams.age = age;
	out.T = cutawaySection(C.siteX, ageParams, sectionOut).T * CUTAWAY.mmPerMetre * 1000;
	out.gather = Math.min(1, Math.max(0, (age - C.gather[0]) / (C.gather[1] - C.gather[0])));
	return out;
}

/** The close-up's visual centre (front face's window bottom .. channel top)
 *  in the frame's y, drawn metres: xr's pivot offset (as faceCentreLocalY). */
export const WALL_CENTRE_Y = ((WALL_CLOSEUP.channelUm - WALL_CLOSEUP.windowUm) / 2) * K;

const smooth = (a, b, x) => {
	const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};

/** Rounded-box distance of a lining point (um) to the patch: < 1 inside. */
function patchR(x, z) {
	const P = WALL_CLOSEUP.patch;
	return Math.sqrt(Math.hypot((x / P.rx) ** 2, ((z - P.cz) / P.rz) ** 2));
}

/** Clips a convex polygon to n . p <= c. */
function clip(poly, nx, nz, c) {
	const out = [];
	for (let i = 0; i < poly.length; i++) {
		const a = poly[i];
		const b = poly[(i + 1) % poly.length];
		const da = nx * a[0] + nz * a[1] - c;
		const db = nx * b[0] + nz * b[1] - c;
		if (da <= 0) out.push(a);
		if (da <= 0 !== db <= 0) {
			const t = da / (da - db);
			out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
		}
	}
	return out;
}

/** Cells of `seeds` in the lining's rectangle (CCW polygons, um); the
 *  bisector of a pair in the metric a(i, j) (x counted 1 / a). */
function tiles(seeds, metric, X0, X1, D) {
	return seeds.map((s, i) => {
		let poly = [[X0, -D], [X1, -D], [X1, 0], [X0, 0]];
		for (let j = 0; j < seeds.length && poly.length > 2; j++) {
			const dx = seeds[j][0] - s[0];
			const dz = seeds[j][1] - s[1];
			if (j === i || Math.abs(dx) > 160 || Math.abs(dz) > 70) continue;
			const n = dx / metric(i, j) ** 2;
			poly = clip(poly, n, dz, n * (s[0] + dx / 2) + dz * (s[1] + dz / 2));
		}
		return poly;
	});
}

/** Centroid, principal axis, edges (inward normals, border flags) and the
 *  oval nucleus kept 1.5 um inside the cell's junctions. */
function describe(poly, nuc, rnd, X0, X1, D) {
	let ar = 0;
	let gx = 0;
	let gz = 0;
	for (let i = 0; i < poly.length; i++) {
		const [ax, az] = poly[i];
		const [bx, bz] = poly[(i + 1) % poly.length];
		const c = ax * bz - bx * az;
		ar += c;
		gx += (ax + bx) * c;
		gz += (az + bz) * c;
	}
	if (poly.length < 3 || Math.abs(ar) < 1) return null;
	gx /= 3 * ar;
	gz /= 3 * ar;
	let sxx = 0;
	let szz = 0;
	let sxz = 0;
	for (const [px, pz] of poly) {
		sxx += (px - gx) ** 2;
		szz += (pz - gz) ** 2;
		sxz += (px - gx) * (pz - gz);
	}
	const th = 0.5 * Math.atan2(2 * sxz, sxx - szz) + (rnd() - 0.5) * 0.3;
	const ux = Math.cos(th);
	const uz = Math.sin(th);
	const onB = (x, z) => x === X0 || x === X1 || z === 0 || z === -D;
	const edges = poly.map(([ax, az], i) => {
		const [bx, bz] = poly[(i + 1) % poly.length];
		const L = Math.hypot(bx - ax, bz - az) || 1;
		return { ax, az, bx, bz, nx: -(bz - az) / L, nz: (bx - ax) / L, border: onB(ax, az) && onB(bx, bz) && (ax === bx || az === bz), front: az === 0 && bz === 0 };
	});
	const front = edges.some((e) => e.front);
	let a = nuc[0] * (0.9 + 0.2 * rnd());
	let b = nuc[1] * (0.9 + 0.2 * rnd());
	let nx = gx + (rnd() - 0.5) * 0.3 * a;
	let nz = gz + (rnd() - 0.5) * 0.3 * b;
	// about half of the front row's nuclei are crossed by the cut
	if (front && rnd() < 0.55) nz = -Math.hypot(a * uz, b * ux) * (0.15 + 0.55 * rnd());
	for (let t = 0; t < 8; t++) {
		let ok = true;
		for (let q = 0; q < 16 && ok; q++) {
			const w = (q / 16) * 2 * Math.PI;
			const px = nx + a * Math.cos(w) * ux - b * Math.sin(w) * uz;
			const pz = nz + a * Math.cos(w) * uz + b * Math.sin(w) * ux;
			for (const e of edges) if (!e.front && (px - e.ax) * e.nx + (pz - e.az) * e.nz < 1.5) ok = false;
		}
		if (ok) break;
		a *= 0.9;
		b *= 0.9;
		nx += (gx - nx) * 0.2;
		nz += (gz - nz) * 0.2;
	}
	return { gx, gz, edges, nx, nz, a, b, ux, uz };
}

function buildGeometry(seed) {
	const C = WALL_CLOSEUP;
	const PC = C.patch;
	const rnd = seededRandom(seed);
	const X1 = C.widthUm / 2;
	const X0 = -X1;
	const D = C.depthUm;
	const [cx, cz] = C.cellUm;
	const P = [];
	const N = [];
	const A = [];
	const B = [];
	const idx = [];
	let n = 0;
	// n: the vertex normal (UP the lining's surface, FW the cut and the channel)
	const UP = [0, 1, 0];
	const FW = [0, 0, 1];
	const vert = (x, y, z, nrm, a, b) => {
		P.push(x * K, y * K, z * K);
		N.push(...nrm);
		A.push(...a);
		B.push(...b);
		return n++;
	};
	const quad = (a, b, c, d) => idx.push(a, b, c, a, c, d);
	// seeds of the lined-up lining: staggered columns, jittered; long cells
	// with tapered ends interlocking along the flow (F-035), one beyond the slab
	const seeds = [];
	for (let i = -1; X0 + i * cx < X1 + cx; i++)
		for (let j = -1; j * cz < D + cz; j++) seeds.push([X0 + (i + 0.5 + 0.35 * (rnd() - 0.5)) * cx, -(j + 0.5 * (i & 1) + 0.3 * (rnd() - 0.5)) * cz]);
	// the patch: its seeds spread (pushed apart to an even spacing at the same
	// number) into rounded cobblestone cells; the front row stays
	const w = seeds.map(([x, z]) => (z > PC.frontUm ? 0 : 1 - smooth(0.55, 1, patchR(x, z))));
	const seedsB = seeds.map((s) => s.slice());
	const d0 = Math.sqrt((cx * cz * 2) / Math.sqrt(3));
	const f = seeds.map(() => [0, 0]);
	for (let it = 0; it < 48; it++) {
		for (let i = 0; i < seeds.length; i++) {
			f[i][0] = f[i][1] = 0;
			if (w[i] < 0.02) continue;
			for (let j = 0; j < seeds.length; j++) {
				const dx = seedsB[i][0] - seedsB[j][0];
				const dz = seedsB[i][1] - seedsB[j][1];
				const d = Math.hypot(dx, dz);
				if (j === i || d >= d0 || d < 1e-6) continue;
				f[i][0] += ((d0 - d) / d) * dx;
				f[i][1] += ((d0 - d) / d) * dz;
			}
		}
		for (let i = 0; i < seeds.length; i++) {
			seedsB[i][0] += 0.18 * w[i] * f[i][0];
			// a moved cell never reaches the cut edge (the front row's)
			if (w[i] > 0) seedsB[i][1] = Math.min(seedsB[i][1] + 0.18 * w[i] * f[i][1], -24);
		}
	}
	// ONE tiling: lined-up cells (metric L) and the patch's rounder cells
	// (metric 1), the metric of a pair from its two seeds' weights; where
	// three cells of different metrics meet, a sliver may stay unclaimed: a
	// plain lining underlay just under the cells fills it (the lining is
	// always whole). Cells sit 0-0.2 um apart in height (no z-fight).
	const L = C.lined;
	const NU = C.nucleusUm;
	const cells = [];
	const patch = [];
	const uvOf = (c, px, pz) => [((px - c.nx) * c.ux + (pz - c.nz) * c.uz) / c.a, (-(px - c.nx) * c.uz + (pz - c.nz) * c.ux) / c.b];
	tiles(seedsB, (i, j) => L + (1 - L) * 0.5 * (w[i] + w[j]), X0, X1, D).forEach((poly, s) => {
		const c = describe(poly, [0, 1].map((k) => NU[k] + (NU[k + 2] - NU[k]) * w[s]), rnd, X0, X1, D);
		const h = rnd();
		const rise = C.riseUm * (0.85 + 0.3 * rnd());
		if (!c) return;
		cells.push({ ...c, h, rise, x: seedsB[s][0], z: seedsB[s][1] });
		// the patch's cells carry step 1's model marks (setLining)
		const m = 1 - smooth(0.55, 1, patchR(c.gx, c.gz));
		const at = n;
		const y = (cells.length % 3) * 0.1;
		for (const e of c.edges) {
			const dc = (c.gx - e.ax) * e.nx + (c.gz - e.az) * e.nz;
			const de = e.border ? dc : 0;
			for (const [px, pz, d] of [[c.gx, c.gz, dc], [e.ax, e.az, de], [e.bx, e.bz, de]]) idx.push(vert(px, y, pz, UP, [40, d * K, h, -pz / D], [...uvOf(c, px, pz), rise, 0]));
		}
		if (m > 0.05) patch.push({ m, delay: Math.min(1, patchR(c.gx, c.gz)), at, n: n - at });
	});
	const ul = [40, 6 * K, 0.5, 0];
	const ub = [9, 9, 0, 0];
	quad(vert(X0, -0.4, -D, UP, ul, ub), vert(X0, -0.4, 0, UP, ul, ub), vert(X1, -0.4, 0, UP, ul, ub), vert(X1, -0.4, -D, UP, ul, ub));
	// the cut edge of the lining (z = 0): owner cell by the nearest seed in
	// the lined-up metric (the front row never moves), nucleus profile
	// (bulge riseUm over the drawn sheet), distance to the nearest junction
	const front = cells.filter((c) => c.z > -2 * cz);
	const cols = [];
	for (let xs = X0; xs <= X1 + 1e-6; xs += 1) {
		let best = front[0];
		let bd = Infinity;
		for (const c of front) {
			const d = ((c.x - xs) / L) ** 2 + c.z ** 2;
			if (d < bd) [bd, best] = [d, c];
		}
		const u = ((xs - best.nx) * best.ux - best.nz * best.uz) / best.a;
		const v = (-(xs - best.nx) * best.uz - best.nz * best.ux) / best.b;
		// the nucleus' cut profile and its dome (parabolic: a gentle bulge, as
		// the shader's dome on the surface)
		cols.push({ xs, c: best, dome: Math.max(0, 1 - u * u - v * v) });
	}
	const joins = [];
	for (let i = 1; i < cols.length; i++) if (cols[i].c !== cols[i - 1].c) joins.push(cols[i].xs - 0.5);
	// a white cell needs a seam with room round it (no sliver cell beside it)
	const seams = joins.filter((x, i) => (i === 0 || x - joins[i - 1] > 8) && (i === joins.length - 1 || joins[i + 1] - x > 8));
	let prev = -1;
	for (const col of cols) {
		// distance to the nearest junction (um, capped at 20)
		col.jd = Math.min(20, ...joins.map((j) => Math.abs(j - col.xs)));
		const a = [41, Math.sqrt(col.dome), col.c.h, col.jd * K];
		const top = col.c.rise * col.dome;
		const i0 = vert(col.xs, -C.liningUm, 0, FW, a, [0, top, 0, 0]);
		vert(col.xs, top, 0, FW, a, [1, top, 0, 0]);
		if (prev >= 0) quad(prev, i0, i0 + 1, prev + 1);
		prev = i0;
	}
	// the cut face, the two end faces, the channel behind
	const H = C.windowUm;
	const fc = [42, 0, 0, 0];
	const z4 = [0, 0, 0, 0];
	quad(vert(X0, -H, 0, FW, fc, z4), vert(X1, -H, 0, FW, fc, z4), vert(X1, -C.liningUm, 0, FW, fc, z4), vert(X0, -C.liningUm, 0, FW, fc, z4));
	for (const [x, s] of [[X0, -1], [X1, 1]]) {
		const e = [1, 0, 0, 0];
		const nrm = [s, 0, 0];
		const v = [vert(x, -H, 0, nrm, fc, e), vert(x, -H, -D, nrm, fc, e), vert(x, 0, -D, nrm, fc, e), vert(x, 0, 0, nrm, fc, e)];
		if (s > 0) quad(...v);
		else quad(v[3], v[2], v[1], v[0]);
	}
	const W = 1.06 * X1;
	quad(vert(-W, 0, -D, FW, [43, 0, 0, 0], z4), vert(W, 0, -D, FW, [43, 1, 0, 0], z4), vert(W, C.channelUm, -D, FW, [43, 1, 1, 0], z4), vert(-W, C.channelUm, -D, FW, [43, 0, 1, 0], z4));
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
	g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
	g.setAttribute('aCutA', new THREE.Float32BufferAttribute(A, 4));
	g.setAttribute('aCutB', new THREE.Float32BufferAttribute(B, 4));
	g.setIndex(idx);
	g.computeBoundingSphere();
	g.name = 'WallCU_Geometry';
	// spots on the front edge in a cell's thin part (no nucleus, >= 4 um from
	// a junction): where a particle crossing THROUGH a cell shows in the cut
	const crossings = [];
	for (let i = 0; i < cols.length; i += 9) {
		const col = cols[i];
		if (!col.dome && col.jd >= 4 && (!crossings.length || col.xs * K - crossings[crossings.length - 1].x > 40 * K)) crossings.push({ x: col.xs * K, z: 0 });
	}
	return { geometry: g, cells: cells.length, crossings, seams: seams.map((x) => x * K), patch };
}

/**
 * @param {{ age?: number, seed?: number }} [o]
 * @returns the close-up API (see the file header)
 */
export function createWallCloseUp(o = {}) {
	const C = WALL_CLOSEUP;
	const { geometry, cells, crossings, seams, patch } = buildGeometry(o.seed === undefined ? 52 : o.seed);
	const material = createModelMaterial({ mode: 2, light: ROOM_SHARED, wrap: 0.45 });
	const u = material.uniforms;
	// as the route V section: the slate stage's lift, the look pass on, the
	// relief already in drawn metres
	u.uShow.value.set(0, 0.4, 0, 1);
	u.uSect.value.set(1, 0, 0, 0);
	const group = new THREE.Group();
	group.name = 'WallCU_Root';
	const mesh = new THREE.Mesh(geometry, material);
	mesh.name = 'WallCU_Slab';
	// the drawn sheet (V.note.21) and step 1's surface marks (a model, «Загвар»)
	mesh.userData.exaggeration = ['art-estimate', 'model-marks'];
	group.add(mesh);
	const particles = new THREE.Group();
	particles.name = 'WallCU_Particles';
	group.add(particles);
	const anchors = { particles };
	const X = (C.widthUm / 2) * K;
	const PC = C.patch;
	/** Where the sim may draw (drawn metres, the close-up frame). channel:
	 *  where particles arrive with the flow over the lining (no blood cells,
	 *  F-217 (7)); lining: its surface y 0, its underside and the tallest
	 *  nucleus; crossings: front-edge spots in a cell's thin part, >= 4 um
	 *  from a junction (F-215, F-217 (4): THROUGH the cell, never between
	 *  cells); seams: the front edge's junctions inside the patch (where the
	 *  white cell, which rolls only along the patch, passes between two
	 *  cells, F-158, D.8); patch: the branch site (x0..x1 along the
	 *  front edge, the rounded box cx, cz, rx, rz on the lining; xr's target
	 *  `Closeup_Lining_Site`); maxParticleM: the largest drawn particle
	 *  diameter there (0.6 of the drawn sheet, F-217 (3)); window: the cut face. */
	const zones = Object.freeze({
		channel: Object.freeze({ x0: -X, x1: X, y0: (C.riseUm + 1) * K, y1: C.channelUm * K, z0: -C.depthUm * K, z1: 0 }),
		maxParticleM: 0.6 * C.liningUm * K,
		lining: Object.freeze({ y: 0, bottomY: -C.liningUm * K, nucleusTopY: C.riseUm * 1.15 * K }),
		crossings: Object.freeze(crossings),
		seams: Object.freeze(seams.filter((x) => Math.abs(x) <= 0.75 * PC.rx * K)),
		patch: Object.freeze({ x0: -0.75 * PC.rx * K, x1: 0.75 * PC.rx * K, cx: 0, cz: PC.cz * K, rx: PC.rx * K, rz: PC.rz * K }),
		window: Object.freeze({ x0: -X, x1: X, y0: -C.windowUm * K, y1: 0, z: 0 }),
	});
	const state = { age: -1, T: 0, lining: -1, hint: -1 };
	const scratch = {};
	const cutB = geometry.attributes.aCutB;
	const range = { start: 0, count: 0 };
	/** Writes the patch cells' mark channel (aCutB.w; no allocation): > 0 the
	 *  model marks (from the patch's middle outward over the run), < 0 the
	 *  hint's lift before the press. */
	function writeLining(s, hint) {
		const b = cutB.array;
		let lo = Infinity;
		let hi = -1;
		for (let ci = 0; ci < patch.length; ci++) {
			const c = patch[ci];
			const w = smooth(0, 1, (s - 0.45 * c.delay) / 0.55);
			const tag = s > 0 ? c.m * w : -c.m * hint;
			if (tag === c.tag) continue;
			c.tag = tag;
			lo = Math.min(lo, c.at);
			hi = Math.max(hi, c.at + c.n);
			for (let v = c.at; v < c.at + c.n; v++) b[4 * v + 3] = tag;
		}
		if (hi < 0) return;
		range.start = lo * 4;
		range.count = (hi - lo) * 4;
		cutB.updateRanges.length = 0;
		cutB.updateRanges.push(range);
		cutB.needsUpdate = true;
	}
	const api = {
		group,
		mesh,
		material,
		anchors,
		zones,
		labels: { magnification: WALL_MAGNIFICATION, mmPerMetre: 1000 / WALL_MAGNIFICATION },
		/** Layers at an age (drawn metres, y in the close-up frame): the
		 *  elastic sheet's top (mean; it waves +-1.5 um) and its underside;
		 *  the held particles may rest anywhere from restY0 (under the
		 *  lining) to restY1 (above the sheet), gathering preferably in the
		 *  deep band deepY0 .. restY1 (F-216), never below the sheet. */
		layers(age, out = {}) {
			wallCloseUpAge(age, scratch);
			out.T = scratch.T * K;
			out.ielY = -scratch.T * K;
			out.ielBottomY = -(scratch.T + C.ielUm) * K;
			out.restY0 = -(C.liningUm + 3) * K;
			out.restY1 = -(scratch.T - 5) * K;
			out.deepY0 = -(scratch.T - 32) * K;
			out.gather = scratch.gather;
			return out;
		},
		setAge(age) {
			if (age === state.age) return;
			wallCloseUpAge(age, scratch);
			state.age = age;
			state.T = scratch.T;
			u.uWall.value.set(scratch.T, scratch.gather, C.windowUm, K);
		},
		/** { age, gather } (gather overrides the age's own, 0..1). */
		setParams(p) {
			if (p.age !== undefined) api.setAge(p.age);
			if (p.gather !== undefined) u.uWall.value.y = p.gather;
		},
		/**
		 * V4 step 1 (F-218, F-073; bio 2026-12-11 v4-script ruling): the press
		 * does NOT reshape cells. The rounder cobblestone patch at the branch
		 * site (F-035) is part of the base look from the first frame; `s` 0..1
		 * brings up only the small surface marks on the patch's cells (a
		 * model of the "sticky" lining, labelled «Загвар»), from the patch's
		 * middle outward; the sim's held share at the patch follows its own
		 * setLiningState. `hint` 0..1 lifts the patch's cells before the press
		 * (W4-01.h1.1 «Тодруулсан эсүүд»; s must be 0). The caller eases s
		 * over about 1.5 s (Calm view: stop driving it; skip: setLining(1)).
		 * Uploads only the changed cells' mark channel (under 30 kB), no
		 * allocation; nothing when s and hint are unchanged.
		 */
		setLining(s, hint = 0) {
			s = Math.min(1, Math.max(0, s));
			if (s === state.lining && hint === state.hint) return;
			state.lining = s;
			state.hint = hint;
			writeLining(s, hint);
		},
		stats() {
			return { triangles: geometry.index.count / 3, draws: 1, cells, patchCells: patch.length, lining: state.lining, age: state.age, intimaUm: +state.T.toFixed(1), gather: +u.uWall.value.y.toFixed(2), crossings: crossings.length, seams: zones.seams.length };
		},
		dispose() {
			group.removeFromParent();
			geometry.dispose();
			material.dispose();
		},
	};
	api.setAge(o.age === undefined ? 15 : o.age);
	api.setLining(0);
	return api;
}

/* ------------------------------------------------------------------ */
/* V4 step 3: the white cell at M 3,000 (createCloseupWhiteCell)       */
/* ------------------------------------------------------------------ */

/** A monocyte in the close-up (um): 8 um across in flowing blood (F-020:
 *  6-8 um, S1 D.6 model value 8.0; NOT the 12-17 um of a stained smear,
 *  F-022), against lining cells 30-50 um (F-035): one fifth of a cell's
 *  length. `neckUm` the waist where it squeezes between two lining cells
 *  (F-158, D.8), `dropUm` the two droplets it takes up (drawn as the held
 *  droplets, 3-8 um: ENLARGED with the particles, NOTE.note.5 / 14). */
export const WHITE_CELL = Object.freeze({ diameterUm: 8, neckUm: 2, dropUm: 3.4 });

/**
 * The white cell of V4 step 3 (W4-03; F-073, F-158, F-062; ART_BIBLE D.8,
 * V.14): rolls on the lining, stops at the patch, squeezes in BETWEEN two
 * lining cells at a seam (`cu.zones.seams`; the seam closes behind it, the
 * lining never torn) and takes up two droplets in the inner layer. Above
 * the lining it is whole (Leuko Pearl, folded surface, no nucleus seen:
 * D.3); below the lining it is CUT by the face like the tissue round it:
 * pale cytoplasm, the indented (kidney) nucleus, the droplets. One mesh
 * `Cell_White_Closeup` on the close-up's own material (0 programs, 1 draw
 * while visible; 1,568 triangles), posed on the CPU (about 30 kB a changed
 * pose, no allocation). xr's press target may be the mesh itself.
 *
 *   const wc = createCloseupWhiteCell(cu);      // added to cu.group, hidden
 *   wc.setPose({ x, z, t, engulf, roll, y });   // drawn metres, close-up frame
 *     x, z    the crossing point on the lining (a seam at the front edge: z 0)
 *     t       0 on the lining (rolling, stopped) .. 1 through it (squeeze)
 *     engulf  0..1 the two droplets taken up (0-0.5 the first, 0.5-1 the second)
 *     roll    radians: the surface turns as it rolls (x speed / radius)
 *     y       extra depth once inside (<= 0; the sim keeps it above the sheet)
 *   wc.dropletsAt(out)  -> the two droplets' centres (close-up frame) now
 */
export function createCloseupWhiteCell(cu, o = {}) {
	const R = WHITE_CELL.diameterUm / 2;
	const L = WALL_CLOSEUP.liningUm;
	const rd = WHITE_CELL.dropUm / 2;
	const NU = 32;
	const NV = 24;
	const NR = 20;
	const ND = 14;
	const nBody = (NV + 1) * (NU + 1);
	const nSec = 2 * (NR + 1);
	const nVerts = nBody + nSec + 2 * (ND + 1);
	const pos = new Float32Array(3 * nVerts);
	const nrm = new Float32Array(3 * nVerts);
	const cA = new Float32Array(4 * nVerts);
	const cB = new Float32Array(4 * nVerts);
	const idx = [];
	for (let j = 0; j < NV; j++)
		for (let i = 0; i < NU; i++) {
			const a = j * (NU + 1) + i;
			idx.push(a, a + 1, a + NU + 1, a + 1, a + NU + 2, a + NU + 1);
		}
	for (let j = 0; j < NR; j++) {
		const a = nBody + 2 * j;
		idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
	}
	for (let d = 0; d < 2; d++) {
		const c = nBody + nSec + d * (ND + 1);
		for (let k = 0; k < ND; k++) idx.push(c, c + 1 + k, c + 1 + ((k + 1) % ND));
	}
	for (let v = 0; v < nVerts; v++) cA[4 * v] = v < nBody ? 44 : v < nBody + nSec ? 45 : 46;
	const g = new THREE.BufferGeometry();
	const attr = (a, n) => new THREE.BufferAttribute(a, n).setUsage(THREE.DynamicDrawUsage);
	g.setAttribute('position', attr(pos, 3));
	g.setAttribute('normal', attr(nrm, 3));
	g.setAttribute('aCutA', new THREE.BufferAttribute(cA, 4));
	g.setAttribute('aCutB', attr(cB, 4));
	g.setIndex(idx);
	g.boundingSphere = new THREE.Sphere();
	g.name = 'Cell_White_Closeup_Geometry';
	const mesh = new THREE.Mesh(g, cu.material);
	mesh.name = 'Cell_White_Closeup';
	mesh.visible = false;
	// the droplets are drawn enlarged with the particles (NOTE.note.5 / 14)
	mesh.userData.exaggeration = ['enlarged-droplets', 'art-estimate'];
	cu.group.add(mesh);

	// the pose's shape (um, relative to the crossing point)
	const S = { up: null, lo: null, rn: 0, top: 0, bot: 0, d: [[0, 0], [0, 0]], arm: [0, 0], ay: [0, 0], nuc: 0, Rl: R };
	const up = { c: 0, rx: 0, ry: 0 };
	const lo = { c: 0, rx: 0, ry: 0 };
	const lobe = (b, y) => (b.ry > 0.05 ? b.rx * Math.sqrt(Math.max(0, 1 - ((y - b.c) / b.ry) ** 2)) : 0);
	const smax = (a, b, k) => {
		const h = Math.max(k - Math.abs(a - b), 0) / k;
		return Math.max(a, b) + h * h * k * 0.25;
	};
	// per column: cos, sin and the two arms' angular weights (toward +x, -x)
	const CS = new Float32Array(2 * (NU + 1));
	const GW = new Float32Array(2 * (NU + 1));
	for (let i = 0; i <= NU; i++) {
		const phi = (i / NU) * 2 * Math.PI;
		CS[2 * i] = Math.cos(phi);
		CS[2 * i + 1] = Math.sin(phi);
		const d0 = Math.atan2(Math.sin(phi), Math.cos(phi));
		const d1 = Math.atan2(Math.sin(phi - Math.PI), Math.cos(phi - Math.PI));
		GW[2 * i] = Math.exp(-((d0 / 0.55) ** 2));
		GW[2 * i + 1] = Math.exp(-((d1 / 0.55) ** 2));
	}
	/** The lathe radius without the arms at height y (um). */
	function base(y) {
		const r = smax(lobe(up, y), lobe(lo, y), 0.9);
		return S.rn > 0.01 && y > -L - 0.8 && y < 0.6 ? smax(r, S.rn, 0.6) : r;
	}
	/** The arms' heights at y: out[0] toward +x, out[1] toward -x. */
	const armY = (y, out) => {
		for (let i = 0; i < 2; i++) out[i] = S.arm[i] > 0 ? S.arm[i] * Math.exp(-(((y - S.ay[i]) / (1.3 * rd)) ** 2)) : 0;
		return out;
	};
	const pose = { x: 0, z: 0, y: 0, t: 0, engulf: 0, roll: 0 };
	const dropOut = [new THREE.Vector3(), new THREE.Vector3()];
	const E = [0, 0];
	// droplets beside the cell in the inner layer (x, y from the lobe's
	// centre, um) and inside it once taken up
	const D0 = [0, -0.3 * R, 0, 0.1 * R];
	const D1 = [0.45 * R, -0.4 * R, -0.45 * R, -0.38 * R];
	function shape() {
		const p = smooth(0.08, 0.92, pose.t);
		const flat = smooth(0, 0.25, pose.t) * (1 - p);
		E[0] = Math.min(1, pose.engulf * 2);
		E[1] = Math.min(1, Math.max(0, pose.engulf * 2 - 1));
		const grow = 1 + 0.04 * (smooth(0.45, 1, E[0]) + smooth(0.45, 1, E[1]));
		const Ru = R * Math.cbrt(1 - p);
		const Rl = R * Math.cbrt(p) * grow;
		up.rx = Ru * (1.04 + 0.16 * flat);
		up.ry = Ru * (0.92 - 0.22 * flat);
		up.c = up.ry;
		lo.rx = Rl * 1.03;
		lo.ry = Rl * 0.95;
		lo.c = -L - lo.ry * 0.92 + Math.min(0, pose.y / K) * smooth(0.85, 1, pose.t);
		S.rn = WHITE_CELL.neckUm * Math.sin(Math.PI * p);
		S.top = Math.max(Ru > 0.05 ? up.c + up.ry : -1e9, S.rn > 0.01 ? 0.6 : -1e9, Rl > 0.05 ? lo.c + lo.ry : -1e9);
		S.bot = Math.min(Rl > 0.05 ? lo.c - lo.ry : 1e9, S.rn > 0.01 ? -L - 0.8 : 1e9, Ru > 0.05 ? up.c - up.ry : 1e9);
		S.Rl = Math.max(Rl, 0.05);
		S.nuc = smooth(0.45, 0.9, p);
		const cIn = -L - 0.95 * 0.92 * R * grow + Math.min(0, pose.y / K) * smooth(0.85, 1, pose.t);
		D0[0] = 1.03 * R + 0.9 + rd;
		D0[2] = -(1.03 * R + 1.2 + rd);
		for (let i = 0; i < 2; i++) {
			const k = smooth(0.45, 1, E[i]);
			S.d[i][0] = D0[2 * i] + (D1[2 * i] - D0[2 * i]) * k;
			// beside the lobe's place once inside (they lie in the wall from the start)
			S.d[i][1] = cIn + D0[2 * i + 1] + (D1[2 * i + 1] - D0[2 * i + 1]) * k;
			S.ay[i] = S.d[i][1];
			// the arm reaches round the droplet and draws back with it
			S.arm[i] = pose.t >= 1 ? smooth(0, 0.45, E[i]) * Math.max(0, Math.abs(S.d[i][0]) + 0.7 * rd - smax(lobe(up, S.ay[i]), lobe(lo, S.ay[i]), 0.9)) : 0;
		}
	}
	const a0 = [0, 0];
	const a1 = [0, 0];
	const a2 = [0, 0];
	const ATTRS = [g.attributes.position, g.attributes.normal, g.attributes.aCutB];
	function write() {
		shape();
		const X = pose.x / K;
		const Z = pose.z / K;
		const zCut = -0.3;
		const cr = Math.cos(pose.roll);
		const sr = Math.sin(pose.roll);
		const mid = (up.c + lo.c) / 2;
		const dy = (S.top - S.bot) / NV / 2;
		for (let j = 0; j <= NV; j++) {
			const y = S.bot + ((S.top - S.bot) * (1 - Math.cos((Math.PI * j) / NV))) / 2;
			const yA = Math.min(S.top, y + dy);
			const yB = Math.max(S.bot, y - dy);
			const b0 = base(y);
			const bA = base(yA);
			const bB = base(yB);
			armY(y, a0);
			armY(yA, a1);
			armY(yB, a2);
			for (let i = 0; i <= NU; i++) {
				const v = j * (NU + 1) + i;
				const c = CS[2 * i];
				const sn = CS[2 * i + 1];
				const gw0 = GW[2 * i];
				const gw1 = GW[2 * i + 1];
				const r = b0 + a0[0] * gw0 + a0[1] * gw1;
				const dr = bA + a1[0] * gw0 + a1[1] * gw1 - (bB + a2[0] * gw0 + a2[1] * gw1);
				// normal: (d/dy) x (d/dphi), the phi tangent ~ (-sin, 0, cos)
				let nx = (yA - yB) * c;
				let ny = -dr;
				let nz = (yA - yB) * sn;
				if (j === 0 || j === NV) {
					nx = nz = 0;
					ny = j ? 1 : -1;
				}
				const nl = Math.hypot(nx, ny, nz) || 1;
				nrm[3 * v] = nx / nl;
				nrm[3 * v + 1] = ny / nl;
				nrm[3 * v + 2] = nz / nl;
				// below the lining nothing stands in front of the cut: pushed just
				// behind the face (the cut section below is drawn instead)
				const lx = r * c;
				const lz = r * sn;
				let wz = Z + lz;
				if (y < 0 && wz > zCut) wz = zCut;
				pos[3 * v] = (X + lx) * K;
				pos[3 * v + 1] = y * K;
				pos[3 * v + 2] = wz * K;
				// body-local coordinates turned by the roll (about z): the folds turn
				cB[4 * v] = cr * lx + sr * (y - mid);
				cB[4 * v + 1] = -sr * lx + cr * (y - mid);
				cB[4 * v + 2] = lz;
			}
		}
		// the cut section on the face (z = 0) under the lining: a strip
		const y1 = Math.min(S.top, 0);
		const ns = Math.max(S.nuc, 0.01) * S.Rl;
		for (let j = 0; j <= NR; j++) {
			const y = S.bot + ((y1 - S.bot) * j) / NR;
			const b = base(y);
			armY(y, a0);
			for (let s = 0; s < 2; s++) {
				const v = nBody + 2 * j + s;
				const r = Math.sqrt(Math.max(0, (b + a0[s ? 0 : 1]) ** 2 - Z * Z));
				const x = s ? r : -r;
				pos[3 * v] = (X + x) * K;
				pos[3 * v + 1] = (y1 > S.bot ? y : 1) * K;
				pos[3 * v + 2] = 0.25 * K;
				nrm[3 * v + 2] = 1;
				cB[4 * v] = x / ns;
				cB[4 * v + 1] = (y - lo.c - 0.3 * S.Rl) / ns;
				cB[4 * v + 2] = 0.4;
				cB[4 * v + 3] = s ? 1 : -1;
			}
		}
		for (let d = 0; d < 2; d++) {
			const c = nBody + nSec + d * (ND + 1);
			for (let k = 0; k <= ND; k++) {
				const v = c + k;
				const a = ((k - 1) / ND) * 2 * Math.PI;
				const f = k ? 1 : 0;
				pos[3 * v] = (X + S.d[d][0] + f * rd * Math.cos(a)) * K;
				pos[3 * v + 1] = Math.min(S.d[d][1] + f * rd * Math.sin(a), -L - 0.3) * K;
				pos[3 * v + 2] = 0.5 * K;
				nrm[3 * v + 2] = 1;
				cB[4 * v] = f * Math.cos(a);
				cB[4 * v + 1] = f * Math.sin(a);
			}
			dropOut[d].set((X + S.d[d][0]) * K, S.d[d][1] * K, 0);
		}
		for (let i = 0; i < 3; i++) ATTRS[i].needsUpdate = true;
		const half = (S.top - S.bot) / 2;
		g.boundingSphere.center.set(pose.x, ((S.top + S.bot) / 2) * K, pose.z);
		g.boundingSphere.radius = (Math.hypot(half, 2.2 * R) + rd) * K;
	}
	const api = {
		mesh,
		/** Pose (any subset; drawn metres in the close-up frame). No allocation. */
		setPose(p) {
			for (const k in pose) if (p[k] !== undefined) pose[k] = p[k];
			pose.t = Math.min(1, Math.max(0, pose.t));
			pose.engulf = Math.min(1, Math.max(0, pose.engulf));
			write();
		},
		setVisible(v) {
			mesh.visible = !!v;
		},
		/** The two droplets' centres now (close-up frame, drawn metres). */
		dropletsAt(out = dropOut) {
			if (out !== dropOut) for (let i = 0; i < 2; i++) out[i].copy(dropOut[i]);
			return out;
		},
		stats() {
			return { triangles: idx.length / 3, draws: mesh.visible ? 1 : 0, diameterUm: WHITE_CELL.diameterUm, ...pose };
		},
		dispose() {
			mesh.removeFromParent();
			g.dispose();
		},
	};
	api.setPose(o.pose || {});
	return api;
}
