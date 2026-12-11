/**
 * @file The wall close-up of route V's W4 (D-052; owner: cell-lookdev-
 * artist; ART_BIBLE V.13): one more magnification step into the inner wall
 * at the plaque site, so the single layer of lining cells, the space under
 * it and the inner elastic sheet fill the view while cholesterol-carrying
 * particles cross the unbroken lining (F-070, F-071).
 *
 * What it draws (ONE mesh, ONE draw, the shared `Bio_TreatmentModel` program
 * in mode 2: 0 new programs, 0 textures): a slab cut lengthwise through the
 * wall at the section's plaque site, seen from the student's side:
 *   - code 40 the lining from above: polygonal cells (the plaque-prone site:
 *     not aligned, F-035), each a fan whose vertices carry the distance to
 *     its junction and the nucleus' own coordinates (junction furrow,
 *     raised oval nucleus, glycocalyx sheen in the fragment, no noise loop);
 *   - code 41 the lining's cut edge on the front face: the sheet DRAWN 4 um
 *     (true about 1 um, V.note.21) and every nucleus the cut crosses;
 *   - code 42 the cut face under it: the inner layer (matrix, a few spindle
 *     smooth-muscle cells, lipid gathering with age), the inner elastic
 *     sheet, the top of the media; growth is a uniform (`uWall`): the sheet
 *     moves down inside a fixed window as the inner layer thickens;
 *   - code 43 the channel behind the lining (blood side): plain, no blood
 *     cells (F-217 (7)), fading into the backdrop.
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
 * Design values in micrometres of the real wall (V.13):
 *   siteX     x of the section's model (40x metres) the close-up magnifies:
 *             the deposit's upstream shoulder, inner layer 100 -> 138 um at
 *             15 -> 25 (cutawaySection; F-213: 112 +/- 55 um at 27)
 *   widthUm / depthUm / windowUm / channelUm   slab length along the flow,
 *             lining depth seen from above, cut-face window under the
 *             lining's surface, channel strip above it
 *   cellUm    cell spacing (x, z) of the polygonal lining (F-035)
 *   liningUm  the cell sheet as DRAWN: 4 um, 4 times its true 1 um (F-212),
 *             so a 0.3-degree particle is under 0.6 of it where it crosses
 *             (F-217 (2), (3)): needs V.note.21 in the turns
 *   nucleusUm semi-axes (12 x 7 um; F-212, ART D.5)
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
	cellUm: Object.freeze([28, 24]),
	liningUm: 4,
	nucleusUm: Object.freeze([6, 3.5]),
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

function buildGeometry(seed) {
	const C = WALL_CLOSEUP;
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
	// seeds: staggered rows, jittered (polygons, no alignment), one cell beyond the slab
	const seeds = [];
	for (let j = -1; j * cz < D + cz; j++)
		for (let i = -1; X0 + i * cx < X1 + cx; i++)
			seeds.push([X0 + (i + 0.5 + (j & 1) * 0.5 + 0.45 * (rnd() - 0.5)) * cx, -(j + 0.5 + 0.45 * (rnd() - 0.5)) * cz]);
	const cells = [];
	for (const s of seeds) {
		let poly = [[X0, -D], [X1, -D], [X1, 0], [X0, 0]];
		for (const o of seeds) {
			const dx = o[0] - s[0];
			const dz = o[1] - s[1];
			if (o === s || Math.abs(dx) > 3 * cx || Math.abs(dz) > 3 * cz) continue;
			poly = clip(poly, dx, dz, dx * (s[0] + dx / 2) + dz * (s[1] + dz / 2));
			if (poly.length < 3) break;
		}
		if (poly.length < 3) continue;
		// centroid and principal axis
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
		if (Math.abs(ar) < 1) continue;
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
		const th = 0.5 * Math.atan2(2 * sxz, sxx - szz) + (rnd() - 0.5) * 0.5;
		const ux = Math.cos(th);
		const uz = Math.sin(th);
		const edge = (i) => {
			const [ax, az] = poly[i];
			const [bx, bz] = poly[(i + 1) % poly.length];
			const L = Math.hypot(bx - ax, bz - az) || 1;
			// inward unit normal and the border flag (the slab's own cut)
			return { ax, az, nx: -(bz - az) / L, nz: (bx - ax) / L, border: (ax === bx && (ax === X0 || ax === X1)) || (az === bz && (az === 0 || az === -D)) };
		};
		const edges = poly.map((_, i) => edge(i));
		const front = edges.some((e) => e.border && e.az === 0);
		let a = C.nucleusUm[0] * (0.9 + 0.2 * rnd());
		let b = C.nucleusUm[1] * (0.9 + 0.2 * rnd());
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
				for (const e of edges) if (!(e.border && e.az === 0) && (px - e.ax) * e.nx + (pz - e.az) * e.nz < 1.5) ok = false;
			}
			if (ok) break;
			a *= 0.9;
			b *= 0.9;
			nx += (gx - nx) * 0.2;
			nz += (gz - nz) * 0.2;
		}
		const cell = { gx, gz, nx, nz, a, b, ux, uz, h: rnd(), rise: C.riseUm * (0.85 + 0.3 * rnd()), x: s[0], z: s[1] };
		cells.push(cell);
		const uv = (px, pz) => [((px - nx) * ux + (pz - nz) * uz) / a, (-(px - nx) * uz + (pz - nz) * ux) / b, cell.rise, 0];
		for (let i = 0; i < edges.length; i++) {
			const e = edges[i];
			const [bx, bz] = poly[(i + 1) % poly.length];
			const dc = (gx - e.ax) * e.nx + (gz - e.az) * e.nz;
			const de = e.border ? dc : 0;
			for (const [px, pz, d] of [[gx, gz, dc], [e.ax, e.az, de], [bx, bz, de]]) idx.push(vert(px, 0, pz, UP, [40, d * K, cell.h, -pz / D], uv(px, pz)));
		}
	}
	// the cut edge of the lining (z = 0): owner cell by nearest seed, nucleus
	// profile (bulge riseUm over the drawn sheet), distance to the nearest junction
	const front = cells.filter((c) => c.z > -2 * cz);
	const cols = [];
	for (let xs = X0; xs <= X1 + 1e-6; xs += 1) {
		let best = front[0];
		let bd = Infinity;
		for (const c of front) {
			const d = (c.x - xs) ** 2 + c.z ** 2;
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
	const f = [42, 0, 0, 0];
	const z4 = [0, 0, 0, 0];
	quad(vert(X0, -H, 0, FW, f, z4), vert(X1, -H, 0, FW, f, z4), vert(X1, -C.liningUm, 0, FW, f, z4), vert(X0, -C.liningUm, 0, FW, f, z4));
	for (const [x, s] of [[X0, -1], [X1, 1]]) {
		const e = [1, 0, 0, 0];
		const nrm = [s, 0, 0];
		const v = [vert(x, -H, 0, nrm, f, e), vert(x, -H, -D, nrm, f, e), vert(x, 0, -D, nrm, f, e), vert(x, 0, 0, nrm, f, e)];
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
	return { geometry: g, cells: cells.length, crossings };
}

/**
 * @param {{ age?: number, seed?: number }} [o]
 * @returns the close-up API (see the file header)
 */
export function createWallCloseUp(o = {}) {
	const C = WALL_CLOSEUP;
	const { geometry, cells, crossings } = buildGeometry(o.seed === undefined ? 52 : o.seed);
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
	mesh.userData.exaggeration = 'art-estimate';
	group.add(mesh);
	const particles = new THREE.Group();
	particles.name = 'WallCU_Particles';
	group.add(particles);
	const anchors = { particles };
	const X = (C.widthUm / 2) * K;
	/** Where the sim may draw (drawn metres, the close-up frame). channel:
	 *  where particles arrive with the flow over the lining (no blood cells,
	 *  F-217 (7)); lining: its surface y 0, its underside and the tallest
	 *  nucleus; crossings: front-edge spots in a cell's thin part, >= 4 um
	 *  from a junction (F-215, F-217 (4): THROUGH the cell, never between
	 *  cells); maxParticleM: the largest drawn particle diameter there (0.6
	 *  of the drawn sheet, F-217 (3)); window: the cut face. */
	const zones = Object.freeze({
		channel: Object.freeze({ x0: -X, x1: X, y0: (C.riseUm + 1) * K, y1: C.channelUm * K, z0: -C.depthUm * K, z1: 0 }),
		maxParticleM: 0.6 * C.liningUm * K,
		lining: Object.freeze({ y: 0, bottomY: -C.liningUm * K, nucleusTopY: C.riseUm * 1.15 * K }),
		crossings: Object.freeze(crossings),
		window: Object.freeze({ x0: -X, x1: X, y0: -C.windowUm * K, y1: 0, z: 0 }),
	});
	const state = { age: -1, T: 0 };
	const scratch = {};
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
		stats() {
			return { triangles: geometry.index.count / 3, draws: 1, cells, age: state.age, intimaUm: +state.T.toFixed(1), gather: +u.uWall.value.y.toFixed(2), crossings: crossings.length };
		},
		dispose() {
			group.removeFromParent();
			geometry.dispose();
			material.dispose();
		},
	};
	api.setAge(o.age === undefined ? 15 : o.age);
	return api;
}
