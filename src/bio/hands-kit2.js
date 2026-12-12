/**
 * @file The hands kit, part 2: what the hands work ON in beats H5-H7 (T-012,
 * D-060; owner: cell-lookdev-artist; ART_BIBLE V.16). Loaded ONLY with
 * `hands=1`, from the lazy `hands` chunk, like src/bio/hands-kit.js.
 *
 *   createWallBlock()            H5: a tray block of artery wall in section
 *   createHandWhiteCell(block)   H5: the white cell the hand moves in it
 *   createDroplets(n, block)     H5: up to 24 cholesterol droplets, one draw
 *   createMeasureMarks(o)        H6: two bracket marks, a link, a digits plate
 *   createTimeWheel()            H6: a dial with a crank knob, ten ticks a turn
 *   createPlateletChip()         H7: a platelet at hand scale, resting -> active
 *
 * Two looks, no new program, no texture:
 *   TISSUE (the block, the cell, the droplets): the wall close-up's program
 *   (`Bio_TreatmentModel` mode 2, model-material.js codes 40-46; ART_BIBLE
 *   V.13, V.14) on ONE material instance of the block's own: the tray block
 *   is the far close-up's tissue at another scale (`uWall`). Three draws.
 *   INSTRUMENT (marks, wheel, chip, the calling mark): `Kit_HandsWorld` on
 *   the kit's atlas swatches; digits are the inflator's pen strokes, written
 *   into preallocated quads (no canvas, no allocation after the build).
 *
 * Every setter is quantised: an unchanged step costs nothing, a changed one
 * rewrites a few kB of vertex data. No per-frame allocation.
 *
 * Exaggerations (`userData.exaggeration`, `userData.enlarged`): the block is
 * a MODEL at the far close-up's 3,000 (the inner layer is drawn at under
 * half its depth, the lining sheet 4 times its true thickness; the white
 * cell is at its true size there), the droplets carry the particles'
 * enlargement, the platelet is drawn about 8,300 times.
 */
import * as THREE from 'three';

import { handsKitMaterials, kitParts } from './hands-kit.js';
import { ROOM_SHARED } from './lighting.js';
import { createModelMaterial } from './model-material.js';

const { createBuilder, lathe, squircle, anchor, part, tris, stroke, swatchUV, DIGIT_STROKES, DIAL_N } = kitParts;

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const clamp01 = (v) => (v > 0 ? (v < 1 ? v : 1) : 0);
const smooth = (a, b, x) => {
	const t = clamp01((x - a) / (b - a));
	return t * t * (3 - 2 * t);
};
/** A fixed hash 0..1 of an index (sizes that differ a little, no Math.random). */
const hash = (i) => {
	const s = Math.sin(i * 127.1 + 3.7) * 43758.5453;
	return s - Math.floor(s);
};

/* ------------------------------------------------------------------ */
/* 1. The wall block (H5)                                               */
/* ------------------------------------------------------------------ */

/**
 * The block (metres drawn unless named; `Um` = micrometres of the real wall
 * at `magnification`):
 *   magnification  3,000: the far close-up's own (WALL_MAGNIFICATION of
 *                  wall-closeup.js; the sim's block scale 0.003): 1 um is
 *                  3 mm, so the white cell at its TRUE size is 24 mm (bio
 *                  phase-2 ruling 1.2)
 *   width          0.30 m = 100 um: a piece cut OUT OF the branch site's
 *                  patch (270 um long in the close-up): four of its rounder
 *                  cobblestone cells, 24-26 um (F-035), three junctions.
 *                  The lined-up long cells lie outside the patch, where the
 *                  white cell never rolls (F-062), and outside this block
 *   liningY        the lining's surface above the tray
 *   liningUm       the cell sheet as DRAWN: 4 um, 4 times its true 1 um
 *                  (F-212; the close-up's V.note.21)
 *   dipUm, dipWidthUm  how far the sheet's surface dips at a junction and
 *                  over what distance: a cell is thickest over its nucleus
 *                  and thins to its edges (F-035), so the row reads as
 *                  separate cells; a soft furrow, the cells still meet edge
 *                  to edge: never a gap or a notch
 *   innerUm        lining surface to the elastic sheet as DRAWN: 40 um.
 *                  The real inner layer here is 100-138 um (V.13.1): the
 *                  block shows it at under half its depth (`model`)
 *   seamsUm        the junctions on the cut edge (the sim's default seams)
 *   seamBendUm     each junction's x offset at mid depth and at the back
 *   nucleusUm      semi-axes of a cobblestone cell's nucleus (as V.13)
 *   game           the block as `createWhiteGame` takes it (src/sim/white-
 *                  game.js `scale` and `block`): depths are um UNDER the
 *                  lining's surface; `depthUm` the elastic sheet's highest
 *                  crest, `bandUm` where droplets may appear
 */
export const WALL_BLOCK = Object.freeze({
	magnification: 3000,
	width: 0.3,
	height: 0.18,
	depth: 0.04,
	liningY: 0.147,
	liningUm: 4,
	dipUm: 1.5,
	dipWidthUm: 9,
	innerUm: 40,
	ielUm: 2.5,
	riseUm: 2.5,
	seamsUm: Object.freeze([-24, 0, 24]),
	seamBendUm: Object.freeze([Object.freeze([2.5, -1]), Object.freeze([-2, 1.5]), Object.freeze([2, -1.5])]),
	nucleusUm: Object.freeze([5.6, 4.2]),
	/** resting things keep this far under the lining's underside (um) */
	restUm: 1.5,
	/** the deep band's height above the elastic sheet (um; F-216) */
	deepUm: 16,
	/** exposure lift of the block's material (the far close-up has 0.4) */
	lift: 0,
	/** the mesh's own x origin in the tissue pattern (um): which stretch of
	 *  the shader's inner layer the block shows */
	patternUm: 0,
	game: Object.freeze({ scale: 0.003, block: Object.freeze({ widthUm: 100, cellUm: 24, liningUm: 4, depthUm: 38.5, bandUm: Object.freeze([10, 36.5]), seamsUm: Object.freeze([-24, 0, 24]), startUm: -36 }) }),
});

/** Drawn metres per micrometre in the block. */
const BK = WALL_BLOCK.magnification * 1e-6;

function segDist(px, pz, ax, az, bx, bz) {
	const dx = bx - ax;
	const dz = bz - az;
	const t = clamp01(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1));
	return Math.hypot(px - ax - t * dx, pz - az - t * dz);
}

function buildBlockGeometry() {
	const C = WALL_BLOCK;
	const X1 = C.width / 2 / BK;
	const X0 = -X1;
	const D = C.depth / BK;
	const L = C.liningUm;
	const H = C.liningY / BK;
	const CH = (C.height - C.liningY) / BK;
	const off = C.patternUm;
	const P = [];
	const N = [];
	const A = [];
	const B = [];
	const idx = [];
	let n = 0;
	const FW = [0, 0, 1];
	const vert = (x, y, z, nrm, a, b) => {
		P.push((x + off) * BK, y * BK, z * BK);
		N.push(...nrm);
		A.push(...a);
		B.push(...b);
		return n++;
	};
	const quad = (a, b, c, d) => idx.push(a, b, c, a, c, d);
	// boundaries of the ONE row of cells: the block's ends and the junctions,
	// each a path of three points (front edge, mid depth, back)
	const bounds = [[X0, X0, X0], ...C.seamsUm.map((s, i) => [s, s + C.seamBendUm[i][0], s + C.seamBendUm[i][1]]), [X1, X1, X1]];
	const isSeam = (b) => b > 0 && b < bounds.length - 1;
	const ZS = [0, -D / 2, -D];
	const tone = [0.15, 0.95, 0.3, 0.8];
	/** column offsets from a junction (um) and the sheet's dip at a distance */
	const PILLOW = [0, 1.5, 3, 5, 7, C.dipWidthUm];
	const dipAt = (d) => C.dipUm * (1 - smooth(0, C.dipWidthUm, d));
	const cells = [];
	for (let c = 0; c < bounds.length - 1; c++) {
		const lp = bounds[c];
		const rp = bounds[c + 1];
		const a = C.nucleusUm[0] * (0.95 + 0.1 * hash(c));
		const b = C.nucleusUm[1] * (0.95 + 0.1 * hash(c + 9));
		// the cut crosses every nucleus of the row (its bulge shows in section)
		const cell = { x0: lp[0], x1: rp[0], h: tone[c % 4], rise: C.riseUm * (0.9 + 0.2 * hash(c + 4)), nx: (lp[0] + rp[0]) / 2 + (hash(c + 2) - 0.5) * 3, nz: -b * (0.3 + 0.3 * hash(c + 5)), a, b };
		cells.push(cell);
		// distance to this cell's junctions (um, capped)
		const dist = (x, z) => {
			let d = 20;
			for (const [p, s] of [[lp, isSeam(c)], [rp, isSeam(c + 1)]]) if (s) for (let k = 0; k < 2; k++) d = Math.min(d, segDist(x, z, p[k], ZS[k], p[k + 1], ZS[k + 1]));
			return d;
		};
		// the surface: columns that follow the two boundaries; towards a
		// junction the sheet thins (a soft furrow), its normal leaning with it
		const cols = [];
		for (const o of isSeam(c) ? PILLOW : [0]) cols.push([lp, o, -1]);
		for (const o of isSeam(c + 1) ? PILLOW.slice().reverse() : [0]) cols.push([rp, -o, 1]);
		let before = null;
		for (const [path, o, side] of cols) {
			const now = ZS.map((z, k) => {
				const x = path[k] + o;
				const d = dist(x, z);
				const t = Math.min(d, C.dipWidthUm) / C.dipWidthUm;
				const slope = (side * C.dipUm * 6 * t * (1 - t)) / C.dipWidthUm;
				const nl = Math.hypot(slope, 1);
				return vert(x, -dipAt(d), z, [slope / nl, 1 / nl, 0], [40, d * BK, cell.h, -z / D], [(x - cell.nx) / a, (z - cell.nz) / b, 0, 0]);
			});
			if (before) for (let k = 0; k < 2; k++) quad(before[k], now[k], now[k + 1], before[k + 1]);
			before = now;
		}
		// the nucleus: a low dome of its own on the surface, cut off at the
		// face (real geometry: shaded as a dome it read as a pit from above)
		const dome = (u, v) => {
			const x = cell.nx + u * a;
			const z = Math.min(0, cell.nz + v * b);
			const vv = (z - cell.nz) / b;
			const nr = [(2 * cell.rise * u) / a, 1, (2 * cell.rise * vv) / b];
			const nl = Math.hypot(...nr);
			return vert(x, cell.rise * Math.max(0, 1 - u * u - vv * vv) + 0.06, z, nr.map((k) => k / nl), [40, dist(x, z) * BK, cell.h, -z / D], [u, vv, 0, 0]);
		};
		const NA = 14;
		const apex = dome(0, 0);
		let last = null;
		for (const rho of [0.45, 0.8, 1]) {
			const now = [];
			for (let k = 0; k < NA; k++) now.push(dome(rho * Math.cos((k / NA) * TAU), rho * Math.sin((k / NA) * TAU)));
			for (let k = 0; k < NA; k++) {
				const k1 = (k + 1) % NA;
				if (last) quad(last[k], last[k1], now[k1], now[k]);
				else idx.push(apex, now[k], now[k1]);
			}
			last = now;
		}
	}
	// the lining's cut edge (z = 0): a column every micrometre and one ON
	// every junction; the nucleus' cut profile bulges, the junction dips
	const xs = [];
	for (let x = X0; x <= X1 + 1e-6; x += 1) xs.push(x);
	xs.push(...C.seamsUm);
	xs.sort((p, q) => p - q);
	let prev = -1;
	for (const x of xs) {
		const cell = cells.find((c) => x <= c.x1) || cells[cells.length - 1];
		const jd = Math.min(20, ...C.seamsUm.map((s) => Math.abs(s - x)));
		const u = (x - cell.nx) / cell.a;
		const v = -cell.nz / cell.b;
		const dome = Math.max(0, 1 - u * u - v * v);
		const top = cell.rise * dome - dipAt(jd);
		const a = [41, Math.sqrt(dome), cell.h, jd * BK];
		const i0 = vert(x, -L, 0, FW, a, [0, top, 0, 0]);
		vert(x, top, 0, FW, a, [1, top, 0, 0]);
		if (prev >= 0) quad(prev, i0, i0 + 1, prev + 1);
		prev = i0;
	}
	// the cut face under the lining, the two ends, the back, the channel strip
	const fc = [42, 0, 0, 0];
	const z4 = [0, 0, 0, 0];
	quad(vert(X0, -H, 0, FW, fc, z4), vert(X1, -H, 0, FW, fc, z4), vert(X1, -L, 0, FW, fc, z4), vert(X0, -L, 0, FW, fc, z4));
	quad(vert(X1, -H, -D, [0, 0, -1], fc, z4), vert(X0, -H, -D, [0, 0, -1], fc, z4), vert(X0, 0, -D, [0, 0, -1], fc, z4), vert(X1, 0, -D, [0, 0, -1], fc, z4));
	for (const [x, s] of [[X0, -1], [X1, 1]]) {
		const e = [1, 0, 0, 0];
		const nrm = [s, 0, 0];
		quad(vert(x, -H, 0, nrm, fc, e), vert(x, -H, -D, nrm, fc, e), vert(x, 0, -D, nrm, fc, e), vert(x, 0, 0, nrm, fc, e));
	}
	// the channel: plain (no blood cells, F-217 (7)); its top keeps most of
	// the plasma tone (the far close-up's strip fades out fully)
	// (it starts at the furrows' depth: no opening behind a junction)
	quad(vert(X0, -C.dipUm, -D, FW, [43, 0, 0, 0], z4), vert(X1, -C.dipUm, -D, FW, [43, 1, 0, 0], z4), vert(X1, CH, -D, FW, [43, 1, 0.62, 0], z4), vert(X0, CH, -D, FW, [43, 0, 0.62, 0], z4));
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
	g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
	g.setAttribute('aCutA', new THREE.Float32BufferAttribute(A, 4));
	g.setAttribute('aCutB', new THREE.Float32BufferAttribute(B, 4));
	g.setIndex(idx);
	g.computeBoundingSphere();
	g.name = 'Hand_WallBlock_Geometry';
	/** The lining's surface on the cut edge at x (um over the plain surface):
	 *  up over a nucleus, down in a junction's furrow. */
	const surface = (x) => {
		const cell = cells.find((c) => x <= c.x1) || cells[cells.length - 1];
		const u = (x - cell.nx) / cell.a;
		const v = -cell.nz / cell.b;
		let jd = 20;
		for (const s of C.seamsUm) jd = Math.min(jd, Math.abs(s - x));
		return cell.rise * Math.max(0, 1 - u * u - v * v) - dipAt(jd);
	};
	return { geometry: g, surface };
}

/**
 * The block of artery wall on the tray (H5): ONE mesh, one draw, the wall
 * close-up's program at the block's own scale. Seen in section from the
 * student's side: a plain strip of channel, ONE row of lining cells (four
 * rounder cobblestone cells of the branch site's patch, F-035) with a
 * nucleus each and a soft furrow at every junction, the solid inner layer,
 * the elastic sheet, the top of the muscle layer.
 *
 * Frame (`group`, metres): origin on the tray under the middle of the cut
 * face's lower edge; x along the flow (left to right), y up, z towards the
 * student; the cut face is z = 0, the block reaches 0.04 m behind it. 0.30 m
 * wide, 0.18 m tall.
 *
 * @returns {{ group, mesh, material, frame, seams, cells, anchors, game, stats, dispose }}
 *   group    `Hand_WallBlock` (hooks `model`, `enlarged`)
 *   frame    { x0, x1, liningY, restY0, deepY, sheetY } and, beside them,
 *            { liningBottomY, channelTopY, z, cellRadius, scale }: the block's ends;
 *            the lining's surface; the highest y a thing inside the wall
 *            may have its TOP at (just under the lining); the top of the
 *            deep band over the elastic sheet where held fat gathers
 *            (F-216); the sheet's highest crest (nothing goes below it:
 *            keep a thing's lowest point above); the lining's underside;
 *            the top of the channel strip; the plane things are drawn in;
 *            the white cell's radius at fill 0; metres per micrometre.
 *            A depth d under the lining's surface (the sim's y) is
 *            y = liningY - d
 *   game     { scale, block }: spread into `createWhiteGame` so that the
 *            sim plays on this block (WALL_BLOCK.game)
 *   surfaceY(x)  the lining's real surface at x (over a nucleus, in a
 *            furrow): the hand white cell rides on it by itself
 *   seams    x of the three junctions on the cut edge (metres): the white
 *            cell passes the lining ONLY there, between two cells (F-158)
 *   cells    Object3D `cells` (= anchors.cells), the block's own frame: the
 *            parent of the hand white cell and the droplets
 */
export function createWallBlock() {
	const C = WALL_BLOCK;
	const { geometry, surface } = buildBlockGeometry();
	const material = createModelMaterial({ mode: 2, light: ROOM_SHARED, wrap: 0.45 });
	const u = material.uniforms;
	// as the far close-up: the look pass, relief in drawn metres; no stage
	// lift (0.4 there, at 1.3 m on the slate: at 0.4 m it burnt the matrix out)
	u.uShow.value.set(0, C.lift, 0, 1);
	u.uSect.value.set(1, 0, 0, 0);
	u.uWall.value.set(C.innerUm, 0, C.liningY / BK, BK);
	const group = new THREE.Group();
	group.name = 'Hand_WallBlock';
	group.userData.exaggeration = ['model', 'enlarged'];
	group.userData.enlarged = { lining: C.liningUm, droplets: 'with the particles (NOTE.note.5, NOTE.note.14)', innerLayerShown: +(C.innerUm / 100).toFixed(2) };
	group.userData.magnification = C.magnification;
	const mesh = new THREE.Mesh(geometry, material);
	mesh.name = 'Hand_WallBlock_Slab';
	mesh.position.set(-C.patternUm * BK, C.liningY, 0);
	group.add(mesh);
	const cells = anchor('cells', group);
	const liningBottomY = C.liningY - C.liningUm * BK;
	const sheetY = C.liningY - (C.innerUm - 1.5) * BK;
	const frame = Object.freeze({
		x0: -C.width / 2,
		x1: C.width / 2,
		liningY: C.liningY,
		restY0: liningBottomY - C.restUm * BK,
		deepY: sheetY + C.deepUm * BK,
		sheetY,
		liningBottomY,
		channelTopY: C.height,
		z: 0,
		cellRadius: handCellRadius(0),
		scale: BK,
	});
	const seams = Object.freeze(C.seamsUm.map((s) => s * BK));
	return {
		group,
		mesh,
		material,
		frame,
		seams,
		cells,
		anchors: { cells },
		game: C.game,
		/** The lining's surface on the cut edge at x (block metres): a little
		 *  over `frame.liningY` on a nucleus, under it in a junction. */
		surfaceY: (x) => C.liningY + surface(x / BK) * BK,
		stats: () => ({ triangles: tris(geometry), draws: 1, magnification: C.magnification, seams: seams.length, liningCells: seams.length + 1 }),
		dispose() {
			group.removeFromParent();
			geometry.dispose();
			material.dispose();
		},
	};
}

/* ------------------------------------------------------------------ */
/* 2. The hand white cell and the droplets (H5)                         */
/* ------------------------------------------------------------------ */

/**
 * The white cell in the block, in micrometres of the real cell; DRAWN at
 * the block's 3,000 like everything along the lining (bio phase-2 ruling
 * 1.2: "drawn = um x the block's M"): 24 mm fresh, 70 mm full.
 *   diameterUm  by load L = 0..5: a monocyte of 8 um (F-020, F-021) up to
 *               23.4 um = three red-cell widths (F-084, F-075: art estimate,
 *               no number on screen); `setFill(f)` reads L = 5 f
 *   neckUm      the waist's radius between two lining cells at squeeze 0
 *               and 1 (the far close-up: 2)
 *   drops       droplets it can show inside; `dropR` their radius in radii
 *               of the cell
 */
export const HAND_CELL = Object.freeze({ diameterUm: Object.freeze([8, 11, 14, 17, 20, 23.4]), neckUm: Object.freeze([2, 1.3]), drops: 12, dropR: 0.185 });

/** The cell's drawn radius (m) for a fill 0..1 (bio's table, straight lines
 *  between its rows). */
export function handCellRadius(fill) {
	const D = HAND_CELL.diameterUm;
	const l = clamp01(fill) * (D.length - 1);
	const i = Math.min(D.length - 2, Math.floor(l));
	return ((D[i] + (D[i + 1] - D[i]) * (l - i)) / 2) * BK;
}

/** Droplet states of `setDroplet`. */
export const DROPLET = Object.freeze({ hidden: 0, free: 1, swallowed: 2 });
/** A droplet's drawn radius (m): 3.75 um across (bio ruling 1.2, as S2-04:
 *  an art estimate; real droplets are 30-400 nm, F-216: enlarged with the
 *  particles, NOTE.note.5 / NOTE.note.14). */
export const DROPLET_RADIUS = (3.75 / 2) * BK;

/** Where the inner droplets lie in the cell (shares of its radius), in the
 *  order they appear: away from the nucleus first. */
const INNER = [-0.3, -0.66, 0.14, -0.7, 0.54, -0.52, -0.7, -0.3, 0.7, -0.14, -0.28, -0.24, 0.16, -0.28, -0.74, 0.14, -0.5, 0.56, -0.34, 0.2, -0.1, 0.7, 0.1, 0.24];

/**
 * The white cell the hand moves in the block (H5; the look of the far
 * close-up's `createCloseupWhiteCell`, V.14.2, at the same magnification):
 * in the channel it is whole (pearl, folded, no nucleus seen); through the
 * lining it goes ONLY at a junction, as two lobes joined by a waist between
 * two lining cells; inside the wall it is cut by the face like the tissue
 * round it: pale cytoplasm with a ruffled outline, the kidney nucleus, and
 * the droplets it has taken up.
 *
 *   const wc = createHandWhiteCell(block);   // added to block.cells
 *   wc.setPose({ x, y, squeeze, roll, flat });   // any subset; block metres
 *     x, y      the cell's CENTRE (y up from the tray; a depth d under the
 *               lining's surface is y = frame.liningY - d). The shape
 *               follows from y: free in the channel from `passY().above`
 *               (centre one radius over the lining) upwards, free in the
 *               wall from `.below` (one radius under the lining's
 *               underside) downwards; between the two it is ON its way
 *               through: the share that is through = (above - y) / (above
 *               - below), the sim's `through`. While passing, the waist is
 *               drawn at the NEAREST junction whatever x is: the art never
 *               shows a cell going through a lining cell
 *     squeeze   0..1 how hard it squeezes (the sim's `seamOpen`): while
 *               passing, the waist is thinner and the lobes longer; pressed
 *               on the lining at a junction it pushes a small foot through.
 *               No effect on a free cell
 *     roll      radians (optional): the folds turn as it rolls
 *     flat      1 round .. 0.8 flattened on the lining before the passage
 *               (optional; the sim's `flat`)
 *   wc.setFill(0..1, radius)  what it holds: inside the wall its section
 *               fills with pale yellow droplets (12 at 1) while the nucleus
 *               is pushed to one side, and it GROWS: radius by bio's table
 *               (`handCellRadius`), or the sim's own radius in metres when
 *               given. Size and content change, never a colour alone
 *   wc.setCalling(v)  bio ruling 1.4: ONE soft outline ring spreading from
 *               the cell: v 0..1 = how far it has spread (it thins out to
 *               nothing at 1; the caller runs it once over about 1.5 s);
 *               true = a still ring; false / 0 = none. A model mark, no
 *               glow, no flash
 *   wc.passY(out)   { above, below } at the present size
 *   wc.radius()     its present radius (m)
 *
 * One mesh `Cell_White_Hand` on the block's material (1 draw, 0 programs),
 * posed on the CPU only when the SHAPE changes (a move of a free cell is a
 * position change); the ring is one more draw of `Kit_HandsWorld` while it
 * shows. A called cell is one more of these (bio: three, drawn to L = 2).
 */
export function createHandWhiteCell(block, o = {}) {
	const F = block.frame;
	const HC = HAND_CELL;
	const U = BK;
	const R0 = (HC.diameterUm[0] / 2) * U;
	const RMAX = (HC.diameterUm[HC.diameterUm.length - 1] / 2) * U;
	const yT = F.liningY;
	const yB = F.liningBottomY;
	const NU = 24;
	const NV = 22;
	const NR = 26;
	const ND = 16;
	const NDROP = HC.drops;
	const nBody = (NV + 1) * (NU + 1);
	const nSec = 2 * (NR + 1);
	const nVerts = nBody + nSec + NDROP * (ND + 1);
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
	for (let d = 0; d < NDROP; d++) {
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
	// fixed bounds round the centre: every shape stays inside
	g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2.4 * RMAX + (yT - yB));
	g.name = 'Cell_White_Hand_Geometry';
	const group = new THREE.Group();
	group.name = 'Hand_WhiteCell';
	group.userData.exaggeration = ['model', 'enlarged-droplets'];
	const mesh = new THREE.Mesh(g, block.material);
	mesh.name = 'Cell_White_Hand';
	group.add(mesh);
	block.cells.add(group);

	// the call: one soft ring (bio 1.4), instrument slate, rewritten as it spreads
	const RING = 40;
	const rb = createBuilder();
	rb.paint('slate');
	for (let k = 0; k < RING; k++) {
		const b = rb.count();
		for (let q = 0; q < 4; q++) {
			rb.vert(0, 0, 0);
			rb.N.splice(rb.N.length - 3, 3, ...DIAL_N);
		}
		rb.I.push(b, b + 1, b + 2, b, b + 2, b + 3);
	}
	const mark = part('Hand_WhiteCell_Calling', rb.geometry('Hand_WhiteCell_Calling_Geometry'), handsKitMaterials().world, group);
	mark.geometry.boundingSphere.set(new THREE.Vector3(), 2.2 * RMAX);
	mark.position.z = 0.0022;
	mark.visible = false;
	mark.userData.exaggeration = ['model-marks'];
	const ringP = mark.geometry.attributes.position;
	let call = 0;
	let ringKey = -1;
	function writeRing(R) {
		const key = Math.round(call * 90) + 128 * Math.round(R / (0.1 * U));
		if (key === ringKey) return;
		ringKey = key;
		const r = R * (1.08 + 0.75 * call);
		const w = 0.0011 * Math.pow(1 - call, 0.7);
		for (let k = 0; k < RING; k++) {
			const a0 = (k / RING) * TAU;
			const a1 = ((k + 1) / RING) * TAU;
			ringP.setXY(4 * k, Math.cos(a0) * (r - w), Math.sin(a0) * (r - w));
			ringP.setXY(4 * k + 1, Math.cos(a0) * (r + w), Math.sin(a0) * (r + w));
			ringP.setXY(4 * k + 2, Math.cos(a1) * (r + w), Math.sin(a1) * (r + w));
			ringP.setXY(4 * k + 3, Math.cos(a1) * (r - w), Math.sin(a1) * (r - w));
		}
		ringP.needsUpdate = true;
	}

	const pose = { x: 0, y: yT + R0, squeeze: 0, roll: 0, flat: 1 };
	let fill = 0;
	let given = 0;
	const up = { c: 0, rx: 0, ry: 0 };
	const lo = { c: 0, rx: 0, ry: 0 };
	const S = { R: R0, A: 0, B: 0, pe: 0, rn: 0, top: 0, bot: 0, nuc: 0, Rl: R0, xa: 0, yc: 0, ys: yT };
	const EPS = 0.05 * U;
	const lobe = (b, y) => (b.ry > EPS ? b.rx * Math.sqrt(Math.max(0, 1 - ((y - b.c) / b.ry) ** 2)) : 0);
	const smax = (a, b, k) => {
		const h = Math.max(k - Math.abs(a - b), 0) / k;
		return Math.max(a, b) + h * h * k * 0.25;
	};
	/** The lathe radius at height y (block metres). */
	function base(y) {
		const r = smax(lobe(up, y), lobe(lo, y), 0.9 * U);
		return S.rn > EPS && y > yB - 0.8 * U && y < yT + 0.6 * U ? smax(r, S.rn, 0.6 * U) : r;
	}
	const CS = new Float32Array(2 * (NU + 1));
	for (let i = 0; i <= NU; i++) {
		CS[2 * i] = Math.cos((i / NU) * TAU);
		CS[2 * i + 1] = Math.sin((i / NU) * TAU);
	}
	function nearestSeam(x) {
		let best = block.seams[0];
		for (let i = 1; i < block.seams.length; i++) if (Math.abs(block.seams[i] - x) < Math.abs(best - x)) best = block.seams[i];
		return best;
	}
	/** The shape for the pose and the fill (scalars only). */
	function shape() {
		const R = given > 0 ? given : handCellRadius(fill);
		const A = yT + R;
		const B = yB - R;
		const y = pose.y;
		const s = pose.squeeze;
		const pl = clamp01((A - y) / (A - B));
		const nearT = pl <= 0 ? 1 - smooth(0, 0.15 * R, y - A) : 1;
		const nearB = pl >= 1 ? 1 - smooth(0, 0.15 * R, B - y) : 1;
		const seam = nearestSeam(pose.x);
		// pressed on a junction: a small foot through it, of a RADIUS that
		// follows the squeeze (so it comes and goes without a jump)
		const footR = 1.2 * U * s * (1 - smooth(2 * U, 5 * U, Math.abs(pose.x - seam)));
		const p = smooth(0.04, 0.96, pl);
		const pe = pl < 0.5 ? Math.max(p, ((footR * nearT) / R) ** 3) : Math.min(p, 1 - ((footR * nearB) / R) ** 3);
		const mid = Math.sqrt(Math.sin(Math.PI * pe));
		const fl = Math.max(clamp01((1 - pose.flat) * 5), s, smooth(0, 0.2, pl)) * (pl <= 0 ? nearT : 1) * (1 - pe);
		const Ru = R * Math.cbrt(1 - pe);
		const Rl = R * Math.cbrt(pe);
		// squeezing while passing: the lobes longer and narrower
		const lx = 1 - 0.1 * s * mid;
		const ly = 1 + 0.14 * s * mid;
		up.rx = Ru * (1 + 0.12 * fl) * lx;
		up.ry = Ru * (1 - 0.24 * fl) * ly;
		lo.rx = Rl * lx;
		lo.ry = Rl * ly;
		// on the blood side it rides on the lining's REAL surface (over a
		// nucleus, down in a junction's furrow): the pose's y is for a flat one
		S.xa = pose.x + (seam - pose.x) * smooth(0, 0.12, Math.min(pe, 1 - pe));
		S.ys = block.surfaceY(S.xa);
		S.yc = pl <= 0 ? y + (S.ys - yT) * (1 - smooth(0, 0.6 * R, y - A)) : y;
		// a lobe at the lining rests ON it; a free one is where the pose says
		up.c = pl <= 0 ? S.yc + (S.ys + up.ry - S.yc) * nearT * Math.min(1, 6 * fl + 15 * pe) : S.ys + up.ry;
		lo.c = pl >= 1 ? y + (yB - lo.ry - y) * nearB * Math.min(1, 15 * (1 - pe)) : yB - lo.ry;
		S.R = R;
		S.A = A;
		S.B = B;
		S.pe = pe;
		S.rn = (HC.neckUm[0] + (HC.neckUm[1] - HC.neckUm[0]) * s) * U * mid;
		S.top = Math.max(Ru > EPS ? up.c + up.ry : -1e9, S.rn > EPS ? yT + 0.6 * U : -1e9, Rl > EPS ? lo.c + lo.ry : -1e9);
		S.bot = Math.min(Rl > EPS ? lo.c - lo.ry : 1e9, S.rn > EPS ? yB - 0.8 * U : 1e9, Ru > EPS ? up.c - up.ry : 1e9);
		S.Rl = Math.max(Rl, EPS);
		S.nuc = smooth(0.45, 0.9, pe);
	}
	// what the written shape depended on (quantised): rewritten on a change
	const KEY = new Int32Array(8).fill(-99999);
	const NOW = new Int32Array(8);
	const Q = 1 / (0.06 * U);
	const FOLD = 1 / U;
	const ZCUT = -0.0006;
	const ZSEC = 0.0005;
	const ZDROP = 0.001;
	const ATTRS = [g.attributes.position, g.attributes.normal, g.attributes.aCutB];
	let baked = 0;
	function write() {
		const yc = S.yc;
		const cr = Math.cos(baked);
		const sr = Math.sin(baked);
		const mid = (S.top + S.bot) / 2;
		const dy = (S.top - S.bot) / NV / 2;
		for (let j = 0; j <= NV; j++) {
			const y = S.bot + ((S.top - S.bot) * (1 - Math.cos((Math.PI * j) / NV))) / 2;
			const yA = Math.min(S.top, y + dy);
			const yBb = Math.max(S.bot, y - dy);
			const r = base(y);
			const dr = base(yA) - base(yBb);
			for (let i = 0; i <= NU; i++) {
				const v = j * (NU + 1) + i;
				const c = CS[2 * i];
				const sn = CS[2 * i + 1];
				let nx = (yA - yBb) * c;
				let ny = -dr;
				let nz = (yA - yBb) * sn;
				if (j === 0 || j === NV) {
					nx = nz = 0;
					ny = j ? 1 : -1;
				}
				const nl = Math.hypot(nx, ny, nz) || 1;
				nrm[3 * v] = nx / nl;
				nrm[3 * v + 1] = ny / nl;
				nrm[3 * v + 2] = nz / nl;
				// under the lining's surface nothing stands in front of the cut:
				// pushed just behind the face (the section below is drawn instead)
				const lx = r * c;
				const lz = r * sn;
				pos[3 * v] = lx;
				pos[3 * v + 1] = y - yc;
				pos[3 * v + 2] = y < S.ys && lz > ZCUT ? ZCUT : lz;
				// the fold pattern's own coordinates: turned with the roll, then
				// by a fixed turn and shift, so that no line of the noise's
				// lattice lies on the cell's axis or level with the lining
				const px = (cr * lx + sr * (y - mid)) * FOLD;
				const py = (-sr * lx + cr * (y - mid)) * FOLD;
				const pz = lz * FOLD;
				cB[4 * v] = 0.844 * px - 0.293 * py + 0.449 * pz + 0.37;
				cB[4 * v + 1] = 0.449 * px + 0.844 * py - 0.293 * pz + 0.21;
				cB[4 * v + 2] = -0.293 * px + 0.449 * py + 0.844 * pz + 0.53;
			}
		}
		// the cut section on the face, from the cell's foot up to the lining;
		// its outline stays a little ruffled (bio 1.2), the nucleus is pushed
		// aside as the cell fills
		const y1 = Math.min(S.top, S.ys);
		const shown = y1 > S.bot;
		const push = smooth(0, 0.5, fill);
		const ns = Math.max(S.nuc, 0.01) * R0 * (S.Rl / S.R);
		const away = Math.max(0, S.Rl - 0.6 * ns - 0.5 * U) * push;
		const nux = 0.82 * away;
		const nuy = lo.c + 0.3 * S.Rl * (1 - push) + 0.57 * away;
		for (let j = 0; j <= NR; j++) {
			const y = S.bot + ((y1 - S.bot) * j) / NR;
			const b = shown ? base(y) : 0;
			for (let s = 0; s < 2; s++) {
				const v = nBody + 2 * j + s;
				const x = (s ? b : -b) * (1 + 0.022 * Math.sin(0.95 * j + 2.4 * s) * Math.min(1, b / (2 * U)));
				pos[3 * v] = x;
				pos[3 * v + 1] = (shown ? y : S.top) - yc;
				pos[3 * v + 2] = shown ? ZSEC : ZCUT;
				nrm[3 * v + 2] = 1;
				cB[4 * v] = (x - nux) / ns;
				cB[4 * v + 1] = (y - nuy) / ns;
				cB[4 * v + 2] = 0.4;
				cB[4 * v + 3] = s ? 1 : -1;
			}
		}
		// the droplets inside: one more with every twelfth of the fill
		const through = smooth(0.55, 1, S.pe);
		for (let d = 0; d < NDROP; d++) {
			const c = nBody + nSec + d * (ND + 1);
			const k = through * smooth(d / NDROP, (d + 1) / NDROP, fill);
			const rd = HC.dropR * S.Rl * k * (0.85 + 0.3 * hash(d));
			const cx = INNER[2 * d] * lo.rx;
			const cy = lo.c + INNER[2 * d + 1] * lo.ry;
			for (let q = 0; q <= ND; q++) {
				const v = c + q;
				const a = ((q - 1) / ND) * TAU;
				const f = q ? 1 : 0;
				pos[3 * v] = cx + f * rd * Math.cos(a);
				pos[3 * v + 1] = Math.min(cy + f * rd * Math.sin(a), yB - 0.3 * U) - yc;
				pos[3 * v + 2] = k > 0 ? ZDROP : ZCUT;
				nrm[3 * v + 2] = 1;
				cB[4 * v] = f * Math.cos(a);
				cB[4 * v + 1] = f * Math.sin(a);
			}
		}
		for (let i = 0; i < 3; i++) ATTRS[i].needsUpdate = true;
	}
	let writes = 0;
	function apply() {
		shape();
		group.position.set(S.xa, S.yc, 0);
		if (call > 0) writeRing(S.R);
		// centres relative to the cell's own (a free cell keeps its shape)
		NOW[0] = Math.round(S.pe * 400);
		NOW[1] = up.ry > EPS ? Math.round((up.c - S.yc) * Q) : 0;
		NOW[2] = lo.ry > EPS ? Math.round((lo.c - S.yc) * Q) : 0;
		NOW[3] = Math.round(up.ry * Q) + 4096 * Math.round(lo.ry * Q);
		NOW[4] = Math.round(S.rn * Q) + 4096 * Math.round(S.R * Q);
		NOW[5] = Math.round(fill * 60);
		// a free ball in the channel is TURNED as an object (rolling costs no
		// upload); any other shape has its roll written into the fold pattern
		const spin = S.pe <= 0 && up.rx === up.ry;
		mesh.rotation.z = spin ? pose.roll : 0;
		baked = spin ? 0 : pose.roll;
		NOW[6] = spin ? -1 : Math.round((((pose.roll % TAU) + TAU) % TAU) * (96 / TAU));
		// a free cell's shape does not depend on where it is; one at the
		// lining is cut where the lining is
		NOW[7] = S.pe > 0 && S.pe < 1 ? Math.round((S.yc - S.ys) * Q) : S.pe;
		let same = true;
		for (let i = 0; i < 8; i++) {
			if (NOW[i] !== KEY[i]) same = false;
			KEY[i] = NOW[i];
		}
		if (same) return;
		write();
		writes++;
	}
	const passOut = { above: 0, below: 0 };
	const api = {
		group,
		mesh,
		mark,
		/** Pose (any subset; block metres). No allocation. */
		setPose(p) {
			if (p.x !== undefined) pose.x = p.x;
			if (p.y !== undefined) pose.y = p.y;
			if (p.squeeze !== undefined) pose.squeeze = Math.round(clamp01(p.squeeze) * 32) / 32;
			if (p.roll !== undefined) pose.roll = p.roll;
			if (p.flat !== undefined) pose.flat = p.flat;
			apply();
		},
		setFill(v, r) {
			const f = Math.round(clamp01(v) * 60) / 60;
			const rr = r > 0 ? r : 0;
			if (f === fill && rr === given) return;
			fill = f;
			given = rr;
			apply();
		},
		setCalling(v) {
			call = v === true ? 0.4 : clamp01(Number(v) || 0);
			mark.visible = call > 0 && call < 1;
			if (mark.visible) writeRing(S.R);
		},
		setVisible(v) {
			group.visible = !!v;
		},
		passY(out = passOut) {
			out.above = S.A;
			out.below = S.B;
			return out;
		},
		radius: () => S.R,
		stats: () => ({ triangles: idx.length / 3, draws: group.visible ? 1 + (mark.visible ? 1 : 0) : 0, vertices: nVerts, bodyVertices: nBody, rings: NV + 1, bytesPerWrite: nVerts * 40, markTriangles: tris(mark.geometry), radius: +S.R.toFixed(4), through: +S.pe.toFixed(3), fill, calling: call, writes, ...pose }),
		dispose() {
			group.removeFromParent();
			g.dispose();
			mark.geometry.dispose();
		},
	};
	api.setPose(o.pose || {});
	return api;
}

/**
 * Up to 24 cholesterol droplets in the block's inner layer (H5): pale
 * yellow, cut by the face like the tissue (the look of the droplets the far
 * close-up's white cell takes up, V.14.2: never golden, never glowing). ONE
 * mesh `Cell_Droplets_Hand` on the block's material: 1 draw, 0 programs.
 * (A batch, not an InstancedMesh: the block's program has no instancing
 * path and an instanced copy would be one more program; the cost is the
 * same one draw and 204 bytes a changed droplet.)
 *
 *   const dr = createDroplets(24, block);        // added to block.cells
 *   dr.setDroplet(i, x, y, state, level);        // block metres
 *     state  DROPLET.hidden | .free | .swallowed (or the three words)
 *            free       in the wall (appearing, waiting)
 *            swallowed  IN FRONT of the white cell's section: for the moment
 *                       it is taken in (the sim moves it to the cell); the
 *                       cell's own `setFill` then shows what it holds, so
 *                       hide it when it has arrived
 *     level  0..1 its size (default 1): the sim's `level` (growing in as it
 *            appears, shrinking as it is swallowed); about 0.5 for the small
 *            pale dot the cell hands on (bio 1.2). A droplet shown ON its
 *            way through a lining cell must stay at or under 0.6 (F-217 (3))
 *   dr.radiusOf(i)   the droplet's drawn radius at level 1 (m; within a
 *            tenth of DROPLET_RADIUS)
 */
export function createDroplets(n, block) {
	const count = Math.max(1, Math.min(24, n | 0 || 24));
	const ND = 16;
	const per = ND + 1;
	const pos = new Float32Array(3 * per * count);
	const nrm = new Float32Array(3 * per * count);
	const cA = new Float32Array(4 * per * count);
	const cB = new Float32Array(4 * per * count);
	const idx = [];
	for (let d = 0; d < count; d++) {
		const c = d * per;
		for (let k = 0; k < ND; k++) idx.push(c, c + 1 + k, c + 1 + ((k + 1) % ND));
		for (let q = 0; q < per; q++) {
			const v = c + q;
			const a = ((q - 1) / ND) * TAU;
			nrm[3 * v + 2] = 1;
			cA[4 * v] = 46;
			cB[4 * v] = q ? Math.cos(a) : 0;
			cB[4 * v + 1] = q ? Math.sin(a) : 0;
			pos[3 * v + 2] = -0.001;
		}
	}
	const g = new THREE.BufferGeometry();
	const P = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage);
	g.setAttribute('position', P);
	g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
	g.setAttribute('aCutA', new THREE.BufferAttribute(cA, 4));
	g.setAttribute('aCutB', new THREE.BufferAttribute(cB, 4));
	g.setIndex(idx);
	const F = block.frame;
	g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, (F.sheetY + F.liningY) / 2, 0), Math.hypot(F.x1, (F.liningY - F.sheetY) / 2) + 0.02);
	g.name = 'Cell_Droplets_Hand_Geometry';
	const mesh = new THREE.Mesh(g, block.material);
	mesh.name = 'Cell_Droplets_Hand';
	mesh.userData.exaggeration = ['enlarged-droplets'];
	block.cells.add(mesh);
	const state = new Uint8Array(count);
	const last = new Float64Array(3 * count).fill(NaN);
	const radius = new Float32Array(count);
	for (let i = 0; i < count; i++) radius[i] = DROPLET_RADIUS * (0.92 + 0.16 * hash(i + 31));
	const range = { start: 0, count: 0 };
	let lo = Infinity;
	let hi = -1;
	// one upload a frame however many droplets moved: the range is closed
	// when the renderer has taken it
	mesh.onBeforeRender = () => {
		lo = Infinity;
		hi = -1;
	};
	return {
		mesh,
		count,
		setDroplet(i, x, y, st, level = 1) {
			if (i < 0 || i >= count) return;
			const s = typeof st === 'string' ? DROPLET[st] || 0 : st | 0;
			const r = s === 0 ? 0 : radius[i] * clamp01(level);
			// unchanged (or still hidden): nothing is written or uploaded
			if (state[i] === s && (s === 0 || (last[3 * i] === x && last[3 * i + 1] === y && last[3 * i + 2] === r))) return;
			state[i] = s;
			last[3 * i] = x;
			last[3 * i + 1] = y;
			last[3 * i + 2] = r;
			const z = s === 0 ? -0.001 : s === 2 ? 0.0016 : 0.0007;
			const c = i * per;
			for (let q = 0; q < per; q++) {
				const v = 3 * (c + q);
				pos[v] = x + r * cB[4 * (c + q)];
				pos[v + 1] = y + r * cB[4 * (c + q) + 1];
				pos[v + 2] = z;
			}
			lo = Math.min(lo, c);
			hi = Math.max(hi, c + per);
			range.start = lo * 3;
			range.count = (hi - lo) * 3;
			P.updateRanges.length = 0;
			P.updateRanges.push(range);
			P.needsUpdate = true;
		},
		radiusOf: (i) => radius[i],
		stateOf: (i) => state[i],
		stats: () => ({ triangles: idx.length / 3, draws: 1, count, shown: state.reduce((a, s) => a + (s ? 1 : 0), 0) }),
		dispose() {
			mesh.removeFromParent();
			g.dispose();
		},
	};
}

/* ------------------------------------------------------------------ */
/* Drawn digits (the inflator's pen strokes), rewritten in place        */
/* ------------------------------------------------------------------ */

/** Pen strokes of a glyph as [ax, ay, bx, by] on the 4 x 6 grid. */
const GLYPHS = (() => {
	const out = {};
	DIGIT_STROKES.forEach((s, d) => {
		const segs = [];
		for (const run of s.split(' ')) for (let q = 2; q < run.length; q += 2) segs.push(Number(run[q - 2]), Number(run[q - 1]), Number(run[q]), Number(run[q + 1]));
		out[String(d)] = segs;
	});
	out['.'] = [2, 0, 2, 0.6];
	out[','] = [2.3, 0.6, 1.7, -0.9];
	out['-'] = [0.7, 3, 3.3, 3];
	out[' '] = [];
	return out;
})();
const GLYPH_QUADS = 15;

/** Adds `glyphs` x 15 empty ink quads to a builder (plane z, facing +Z,
 *  shaded like the inflator's dial); returns the first vertex. */
function digitSlots(bd, glyphs, z) {
	const from = bd.count();
	bd.paint('ink');
	for (let q = 0; q < glyphs * GLYPH_QUADS; q++) {
		const b = bd.count();
		for (let k = 0; k < 4; k++) {
			bd.vert(0, 0, z);
			bd.N.splice(bd.N.length - 3, 3, ...DIAL_N);
		}
		bd.I.push(b, b + 1, b + 2, b, b + 2, b + 3);
	}
	return from;
}

/** A writer of the slots: `set(text)` centres the text at (cx, cy); glyph
 *  height h, pen half width w. Digits, '.', ',', '-' and a space. */
function digitWriter(geometry, from, glyphs, h, w, cx, cy) {
	const P = geometry.attributes.position;
	const a = P.array;
	const u = h / 6;
	const z = a[3 * from + 2];
	let shown = '';
	return (value) => {
		const text = String(value).slice(0, glyphs);
		if (text === shown) return;
		shown = text;
		const width = text.length * 5.4 - 1.4;
		let v = 3 * from;
		for (let i = 0; i < glyphs; i++) {
			const segs = i < text.length ? GLYPHS[text[i]] || GLYPHS[' '] : GLYPHS[' '];
			const x0 = cx + (i * 5.4 - width / 2) * u;
			const y0 = cy - 3 * u;
			for (let q = 0; q < GLYPH_QUADS; q++, v += 12) {
				if (4 * q >= segs.length) {
					for (let k = 0; k < 12; k += 3) a[v + k] = a[v + k + 1] = 0;
					continue;
				}
				const ax = x0 + segs[4 * q] * u;
				const ay = y0 + segs[4 * q + 1] * u;
				const bx = x0 + segs[4 * q + 2] * u;
				const by = y0 + segs[4 * q + 3] * u;
				const l = Math.hypot(bx - ax, by - ay) || 1;
				const ex = ((bx - ax) / l) * w * 0.6;
				const ey = ((by - ay) / l) * w * 0.6;
				const nx = (-(by - ay) / l) * w;
				const ny = ((bx - ax) / l) * w;
				// counter-clockwise seen from +Z
				a[v] = ax - ex - nx;
				a[v + 1] = ay - ey - ny;
				a[v + 3] = bx + ex - nx;
				a[v + 4] = by + ey - ny;
				a[v + 6] = bx + ex + nx;
				a[v + 7] = by + ey + ny;
				a[v + 9] = ax - ex + nx;
				a[v + 10] = ay - ey + ny;
				a[v + 2] = a[v + 5] = a[v + 8] = a[v + 11] = z;
			}
		}
		P.needsUpdate = true;
	};
}

/** A rounded rectangle's outline (w x h, corner r) in the plane z. */
function roundRect(w, h, r, z) {
	const pts = [];
	for (let c = 0; c < 4; c++)
		for (let k = 0; k <= 4; k++) {
			const a = (c + k / 4) * (Math.PI / 2);
			const sx = c === 0 || c === 3 ? 1 : -1;
			const sy = c < 2 ? 1 : -1;
			pts.push([sx * (w / 2 - r) + Math.cos(a) * r, sy * (h / 2 - r) + Math.sin(a) * r, z]);
		}
	return pts;
}

/** A read-out plate (face +Z, centred): an Accent Deep edge, a Card face and
 *  the digit slots. Returns the first slot vertex. */
function plateFace(bd, w, h, glyphs) {
	const r = Math.min(w, h) * 0.22;
	bd.paint('accent').flat(roundRect(w, h, r, 0), ...DIAL_N);
	bd.paint('card').flat(roundRect(w - 0.12 * h, h * 0.88, r * 0.8, 0.0004), ...DIAL_N);
	return digitSlots(bd, glyphs, 0.0008);
}

/* ------------------------------------------------------------------ */
/* 3. The measure marks (H6)                                            */
/* ------------------------------------------------------------------ */

/**
 * Two bracket END MARKS, the thin link between them and a digits plate
 * (H6: the student measures the far section's channel by pointing at its
 * two edges; no caliper is held). Instrument look, digits only, no word,
 * no unit. All flat, in the group's XY plane, facing +Z.
 *
 * @param {{ size?: number, digit?: number, glyphs?: number }} [o]
 *   size    a bracket's width (m; default 0.05: its 5 mm line is 0.22
 *           degree at 1.3 m). Scale by `size`, or scale the group
 *   digit   the digits' height (default 0.6 x size: 1.3 degree at 1.3 m)
 *   glyphs  the most characters of a value (default 4)
 * @returns {{ group, markA, markB, link, plate, anchors, size, setSpan, setValue, stats }}
 *   group    `Tool_MeasureMarks`: add it to the far section's frame (its XY
 *            plane on the cut face, a little in front of it)
 *   markA, markB  meshes `markA` / `markB`: the mark's origin is ON the
 *            measured edge (the bar's inner side). MOVE them (position
 *            only; before a span is set A stands above B, each opening to
 *            the other), never rotate them: a mark is turned by `setSpan`,
 *            which rewrites its twelve vertices, so its tone stays the same
 *   setSpan(ax, ay, bx, by)  puts A and B at the two ends (group metres),
 *            turns them to face each other, stretches the link between
 *            them and stands the plate beside the middle (move the plate
 *            afterwards if it should stand elsewhere)
 *   plate    Object3D `plate` (a child of the group; may be re-parented,
 *            e.g. to the tray)
 *   setValue(text)  digits, '.', ',' and '-' (a space clears a place); the
 *            value and its wording are the lesson's (bio)
 */
export function createMeasureMarks(o = {}) {
	const size = o.size > 0 ? o.size : 0.05;
	const glyphs = o.glyphs > 0 ? Math.min(6, o.glyphs | 0) : 4;
	const dh = o.digit > 0 ? o.digit : 0.6 * size;
	const mat = handsKitMaterials().world;
	const group = new THREE.Group();
	group.name = 'Tool_MeasureMarks';
	group.userData.exaggeration = ['model'];
	const t = 0.1 * size;
	// a bracket in its own frame: the bar OUTSIDE the span (its inner side is
	// the measured edge), two serifs into the span (+Y)
	const SHAPE = [
		[-size / 2, -t, size / 2, -t, size / 2, 0, -size / 2, 0],
		[-size / 2, 0, -size / 2 + t, 0, -size / 2 + t, 0.3 * size, -size / 2, 0.3 * size],
		[size / 2 - t, 0, size / 2, 0, size / 2, 0.3 * size, size / 2 - t, 0.3 * size],
	];
	const lw = 0.035 * size;
	/** A mesh of quads that is TURNED by rewriting its few vertices (never
	 *  as an object: its shading normal, the dial's, must stay where it is). */
	function turned(name, quads) {
		const bd = createBuilder();
		bd.paint('lagoon');
		for (const q of quads) bd.flat([[q[0], q[1], 0], [q[2], q[3], 0], [q[4], q[5], 0], [q[6], q[7], 0]], ...DIAL_N);
		const mesh = part(name, bd.geometry(`Tool_MeasureMarks_${name}_Geometry`), mat, group);
		const P = mesh.geometry.attributes.position;
		mesh.geometry.boundingSphere.radius = Math.max(mesh.geometry.boundingSphere.radius, 0.8 * size);
		mesh.userData.turn = (angle, stretch = 1) => {
			const c = Math.cos(angle);
			const sn = Math.sin(angle);
			quads.forEach((q, i) => {
				for (let k = 0; k < 4; k++) P.setXY(4 * i + k, c * q[2 * k] - sn * q[2 * k + 1] * stretch, sn * q[2 * k] + c * q[2 * k + 1] * stretch);
			});
			P.needsUpdate = true;
			mesh.geometry.boundingSphere.center.set(0, 0, 0);
			if (stretch !== 1) mesh.geometry.boundingSphere.radius = stretch + size;
		};
		return mesh;
	}
	const markA = turned('markA', SHAPE);
	const markB = turned('markB', SHAPE);
	const link = turned('Link', [[-lw, 0, lw, 0, lw, 1, -lw, 1]]);
	link.name = 'Tool_MeasureMarks_Link';
	link.visible = false;
	// until a span is set: A above B, facing each other
	markA.position.y = size;
	markA.userData.turn(Math.PI);
	markB.position.y = -size;
	const pw = (glyphs * 5.4 + 1.6) * (dh / 6);
	const ph = dh * 1.7;
	const pb = createBuilder();
	const from = plateFace(pb, pw, ph, glyphs);
	const plate = part('plate', pb.geometry('Tool_MeasureMarks_Plate_Geometry'), mat, group);
	plate.position.set(size * 0.5 + pw * 0.62, 0, 0.001);
	const write = digitWriter(plate.geometry, from, glyphs, dh, dh * 0.085, 0, 0);
	const span = { length: 0 };
	const api = {
		group,
		markA,
		markB,
		link,
		plate,
		anchors: { markA, markB, plate },
		size,
		setSpan(ax, ay, bx, by) {
			const l = Math.hypot(bx - ax, by - ay);
			const a = Math.atan2(by - ay, bx - ax) - Math.PI / 2;
			markA.position.set(ax, ay, 0);
			markA.userData.turn(a);
			markB.position.set(bx, by, 0);
			markB.userData.turn(a + Math.PI);
			link.position.set(ax, ay, 0);
			link.userData.turn(a, Math.max(l, 1e-6));
			link.visible = true;
			// the plate on the side of the span that lies to the right
			const sx = (by - ay) / (l || 1);
			const sy = -(bx - ax) / (l || 1);
			const k = (sx < 0 ? -1 : 1) * (size * 0.5 + pw * 0.62);
			plate.position.set((ax + bx) / 2 + sx * k, (ay + by) / 2 + sy * k, 0.001);
			span.length = l;
		},
		setValue(text) {
			write(text);
		},
		stats: () => ({ triangles: 2 * tris(markA.geometry) + tris(link.geometry) + tris(plate.geometry), draws: 3 + (link.visible ? 1 : 0), size, digitM: dh, plateM: [+pw.toFixed(4), +ph.toFixed(4)], span: +span.length.toFixed(4) }),
	};
	api.setValue('');
	return api;
}

/* ------------------------------------------------------------------ */
/* 4. The time wheel (H6)                                               */
/* ------------------------------------------------------------------ */

/** The wheel (m; tool frame: it lies on the tray, the axis is +Y, the age
 *  plate stands on the student's side, +Z). One turn = `yearsPerTurn`. */
export const TIME_WHEEL = Object.freeze({ base: 0.07, disc: 0.0485, knobAt: 0.03, knob: 0.013, yearsPerTurn: 10, ticks: 10 });

/**
 * A dial with a crank knob that the hand turns to move time (H6): a low
 * round base with ten ticks (one a year), a fluted disc with ONE pointer
 * and, opposite the pointer, a round knob standing up; in front of it a
 * small tilted plate with the age in drawn digits. A dial on a table, not
 * a wheel of a vehicle: a solid disc, no rim, no spokes, no column.
 *
 * @returns {{ group, wheel, grip, anchors, setAngle, setAge, angleOfAge, stats }}
 *   group     `Tool_TimeWheel`; origin on the tray under the axis; 0.14 m
 *             across, 0.061 m tall, with the plate 0.19 m deep
 *   grip      Object3D `grip`: the knob's middle; it turns WITH the wheel
 *             (read its world position for the glove)
 *   anchors   { grip, hub }: `hub` on the axis at the disc's top (the
 *             centre the hand's angle is taken about)
 *   setAngle(rad)  the wheel's turn; positive = clockwise seen from above
 *             = forward in time; 2 pi = ten years. At 0 the knob is on the
 *             student's side and the pointer on the long tick
 *   setAge(n) the read-out (whole years, up to three digits)
 *   angleOfAge(age, from)  the angle for an age when `from` is the age at
 *             angle 0
 */
export function createTimeWheel() {
	const W = TIME_WHEEL;
	const mat = handsKitMaterials().world;
	const group = new THREE.Group();
	group.name = 'Tool_TimeWheel';
	group.userData.exaggeration = ['model'];
	// marks are drawn in a dial plane (XY, facing +Z) and laid flat: the
	// dial's 12 o'clock is away from the student
	const lay = new THREE.Matrix4().makeRotationX(-90 * DEG);
	const at = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
	const bd = createBuilder();
	lathe(bd.paint('slate'), [0, 0, 0], 'y', [[0, 0], [0, W.base], [0.008, W.base], [0.012, W.base - 0.004]], 40);
	bd.smooth([0, 0.004, 0]);
	lathe(bd.paint('card'), [0, 0, 0], 'y', [[0.012, W.base - 0.004], [0.012, W.disc - 0.002]], 40);
	bd.smooth([0, -1, 0]);
	// the pad the age plate stands on
	lathe(bd.paint('slate'), [0, 0, W.base + 0.022], 'y', [[0, 0, 0], [0, 0.03, 0.034], [0.006, 0.03, 0.034], [0.009, 0.026, 0.03], [0.009, 0, 0]], 16, squircle);
	bd.smooth([0, 0.002, W.base + 0.022]);
	// the easel the age plate lies on (the plate is its own small mesh)
	const tilt = 52 * DEG;
	const pc = [0.0175, W.base + 0.024];
	const hw = 0.0262;
	const sl = (s, back) => [pc[0] + s * 0.0142 * Math.cos(tilt) - back * Math.sin(tilt), pc[1] - s * 0.0142 * Math.sin(tilt) - back * Math.cos(tilt)];
	const [ty, tz] = sl(1, 0.0006);
	const [by, bz] = sl(-1, 0.0006);
	bd.flat([[-hw, by, bz], [hw, by, bz], [hw, ty, tz], [-hw, ty, tz]], 0, Math.sin(tilt), Math.cos(tilt));
	bd.flat([[hw, 0.009, tz], [-hw, 0.009, tz], [-hw, ty, tz], [hw, ty, tz]], 0, 0, -1);
	for (const s of [-1, 1]) bd.flat([[s * hw, by, bz], [s * hw, ty, tz], [s * hw, 0.009, tz]], s, 0, 0);
	const marks = bd.count();
	bd.paint('ink');
	for (let k = 0; k < W.ticks; k++) {
		const a = (k / W.ticks) * TAU;
		const [ax, ay] = at(a, k ? 0.0535 : 0.0515);
		const [bx, by] = at(a, 0.0625);
		stroke(bd, ax, ay, bx, by, k ? 0.0008 : 0.0013, 0.0124);
	}
	bd.move(marks, lay);
	const base = part('Tool_TimeWheel_Base', bd.geometry('Tool_TimeWheel_Base_Geometry'), mat, group);

	const wheel = new THREE.Group();
	wheel.name = 'Tool_TimeWheel_Wheel';
	group.add(wheel);
	const wd = createBuilder();
	// a fluted edge: it reads as a thing that turns, and the turn shows
	const FLUTES = 96;
	const flute = (a) => 1 + (Math.round((a / TAU) * FLUTES) % 4 < 2 ? 0.022 : -0.022);
	lathe(wd.paint('accent'), [0, 0, 0], 'y', [[0.0128, W.disc - 0.003], [0.0142, W.disc], [0.0248, W.disc], [0.0265, W.disc - 0.003]], FLUTES, flute);
	wd.smooth([0, 0.02, 0]);
	lathe(wd.paint('raised'), [0, 0, 0], 'y', [[0.0265, W.disc - 0.0025], [0.0268, 0]], 36);
	wd.smooth([0, -1, 0]);
	lathe(wd.paint('accent'), [0, 0, 0], 'y', [[0.0268, 0.0095], [0.03, 0.008], [0.0318, 0.004], [0.0322, 0]], 16);
	wd.smooth([0, 0.02, 0]);
	// the pointer, opposite the knob (the hand on the knob never covers it)
	const pf = wd.count();
	wd.paint('ink').flat([[-0.0052, 0.03, 0.0271], [0.0052, 0.03, 0.0271], [0, 0.0445, 0.0271]], ...DIAL_N);
	wd.move(pf, lay);
	// the knob: a short stem and a round head, where the hand holds
	const ko = [0, 0.0268, W.knobAt];
	lathe(wd.paint('steel'), ko, 'y', [[0, 0.0062], [0.012, 0.0048]], 12);
	wd.smooth([0, 0.03, W.knobAt]);
	lathe(wd.paint('lagoon'), ko, 'y', [[0.0095, 0.0048], [0.012, 0.0098], [0.017, 0.0125], [0.0215, W.knob], [0.027, 0.0122], [0.0315, 0.0088], [0.034, 0.0045], [0.0345, 0]], 16);
	wd.smooth([0, 0.0268 + 0.021, W.knobAt]);
	const disc = part('Tool_TimeWheel_Disc', wd.geometry('Tool_TimeWheel_Disc_Geometry'), mat, wheel);
	const grip = anchor('grip', wheel, 0, 0.0268 + 0.0215, W.knobAt);
	const hub = anchor('hub', group, 0, 0.0322, 0);

	const ab = createBuilder();
	const from = plateFace(ab, 0.05, 0.027, 3);
	const age = part('Tool_TimeWheel_Age', ab.geometry('Tool_TimeWheel_Age_Geometry'), mat, group);
	age.position.set(0, pc[0], pc[1]);
	age.rotation.x = -tilt;
	const write = digitWriter(age.geometry, from, 3, 0.015, 0.0012, 0, 0);
	let angle = 0;
	let shownAge = '';
	const api = {
		group,
		wheel,
		grip,
		anchors: { grip, hub },
		setAngle(rad) {
			angle = rad;
			wheel.rotation.y = -rad;
		},
		setAge(n) {
			shownAge = Number.isFinite(n) ? String(Math.max(0, Math.min(999, Math.round(n)))) : '';
			write(shownAge);
		},
		angleOfAge: (a, from0 = 0) => ((a - from0) / W.yearsPerTurn) * TAU,
		stats: () => ({ triangles: tris(base.geometry) + tris(disc.geometry) + tris(age.geometry), draws: 3, angle, age: shownAge, acrossM: 2 * W.base }),
	};
	api.setAge(NaN);
	return api;
}

/* ------------------------------------------------------------------ */
/* 5. The platelet chip (H7)                                            */
/* ------------------------------------------------------------------ */

/**
 * The platelet in the hand (m): a resting lens 30 x 8.4 mm (the lesson's
 * 3.6 x 1.0 um, F-017: about 8,300 times), `ball` the rounded body of the
 * activated form (the lens' own volume, as S3-03's in clot.js), `arms`
 * short arms of `armLength` (shares of the ball's radius; S3-03's spikes
 * are about as long as the ball is wide: art estimate, X-12).
 */
export const PLATELET_CHIP = Object.freeze({ a: 0.015, b: 0.0042, ball: 0.0098, arms: 8, armLength: Object.freeze([1.1, 1.7]), armRadius: 0.0019, lump: 0.16, enlarged: Math.round(0.03 / 3.6e-6) });

/** Arm directions (chip frame: the disc's axis is Z): five round the rim,
 *  three out of its plane; none at the lower edge, where the fingers hold. */
const ARM_DIRS = [
	[0.93, 0.34, 0.1],
	[-0.09, 0.98, -0.16],
	[-0.92, 0.33, 0.2],
	[-0.77, -0.63, -0.08],
	[0.74, -0.66, 0.12],
	[0.42, 0.3, 0.86],
	[-0.4, -0.2, -0.9],
	[-0.3, 0.5, 0.81],
];

/**
 * A platelet at hand scale (H7): resting, a smooth lens-shaped disc; active,
 * a rounded lumpy body with eight short arms. `setActive` changes the SHAPE
 * only: the colour (Platelet Grey) never changes.
 *
 * @returns {{ group, mesh, grip, anchors, setActive, stats }}
 *   group   `Cell_PlateletChip` (the disc's face looks along +Z, like a
 *           token; hooks `model`, `enlarged`)
 *   grip    Object3D `grip` on the lower edge: `seatIn(chip, glove.anchors.pinch)`
 *   setActive(0..1)  0 the resting disc .. 1 the activated form (the body
 *           rounds up first, the arms grow from 0.3 on); 40 steps
 */
export function createPlateletChip() {
	const K = PLATELET_CHIP;
	const NU = 28;
	const NV = 10;
	const SIDES = 6;
	const RINGS = 5;
	const nBody = (NV + 1) * NU;
	const perArm = RINGS * SIDES + 1;
	const nVerts = nBody + K.arms * perArm;
	const pos = new Float32Array(3 * nVerts);
	const nrm = new Float32Array(3 * nVerts);
	const uv = new Float32Array(2 * nVerts);
	const [su, sv] = swatchUV('platelet');
	for (let v = 0; v < nVerts; v++) {
		uv[2 * v] = su;
		uv[2 * v + 1] = sv;
	}
	const idx = [];
	for (let j = 0; j < NV; j++)
		for (let i = 0; i < NU; i++) {
			const a = j * NU + i;
			const b = j * NU + ((i + 1) % NU);
			idx.push(a, a + NU, b, b, a + NU, b + NU);
		}
	for (let m = 0; m < K.arms; m++) {
		const c = nBody + m * perArm;
		for (let r = 0; r < RINGS - 1; r++)
			for (let i = 0; i < SIDES; i++) {
				const a = c + r * SIDES + i;
				const b = c + r * SIDES + ((i + 1) % SIDES);
				idx.push(a, b, a + SIDES, b, b + SIDES, a + SIDES);
			}
		for (let i = 0; i < SIDES; i++) idx.push(c + (RINGS - 1) * SIDES + i, c + (RINGS - 1) * SIDES + ((i + 1) % SIDES), c + RINGS * SIDES);
	}
	// unit directions of the body's vertices and a low lumpiness per vertex
	const dir = new Float32Array(3 * nBody);
	const lump = new Float32Array(nBody);
	for (let j = 0; j <= NV; j++)
		for (let i = 0; i < NU; i++) {
			const v = j * NU + i;
			const phi = (Math.PI * j) / NV;
			const a = (i / NU) * TAU;
			const x = Math.sin(phi) * Math.cos(a);
			const y = Math.sin(phi) * Math.sin(a);
			const z = Math.cos(phi);
			dir[3 * v] = x;
			dir[3 * v + 1] = y;
			dir[3 * v + 2] = z;
			lump[v] = 0.5 * Math.sin(3.1 * x + 1.7 * y + 0.4) + 0.3 * Math.sin(4.3 * y - 2.9 * z + 1.9) + 0.2 * Math.sin(5.2 * z + 3.7 * x);
		}
	const arms = ARM_DIRS.slice(0, K.arms).map((d, m) => {
		const l = Math.hypot(...d);
		const ax = [d[0] / l, d[1] / l, d[2] / l];
		const ref = Math.abs(ax[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
		const e1 = [ax[1] * ref[2] - ax[2] * ref[1], ax[2] * ref[0] - ax[0] * ref[2], ax[0] * ref[1] - ax[1] * ref[0]];
		const l1 = Math.hypot(...e1);
		for (let k = 0; k < 3; k++) e1[k] /= l1;
		const e2 = [ax[1] * e1[2] - ax[2] * e1[1], ax[2] * e1[0] - ax[0] * e1[2], ax[0] * e1[1] - ax[1] * e1[0]];
		const lm = 0.5 * Math.sin(3.1 * ax[0] + 1.7 * ax[1] + 0.4) + 0.3 * Math.sin(4.3 * ax[1] - 2.9 * ax[2] + 1.9) + 0.2 * Math.sin(5.2 * ax[2] + 3.7 * ax[0]);
		return { ax, e1, e2, lm, len: K.ball * (K.armLength[0] + (K.armLength[1] - K.armLength[0]) * hash(m + 3)) };
	});
	const g = new THREE.BufferGeometry();
	const P = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage);
	const Nm = new THREE.BufferAttribute(nrm, 3).setUsage(THREE.DynamicDrawUsage);
	g.setAttribute('position', P);
	g.setAttribute('normal', Nm);
	g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
	g.setIndex(idx);
	g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), K.ball * (1.2 + K.armLength[1]) + 0.002);
	g.name = 'Cell_PlateletChip_Geometry';
	const group = new THREE.Group();
	group.name = 'Cell_PlateletChip';
	group.userData.exaggeration = ['model', 'enlarged'];
	group.userData.enlarged = { platelet: K.enlarged };
	const mesh = part('Cell_PlateletChip_Body', g, handsKitMaterials().world, group);
	const grip = anchor('grip', group, 0, -K.a + 0.004, 0);
	// a finger, not a thorn: nearly as thick at its rounded end as at its root
	const T = [0, 0.3, 0.62, 0.9, 0.975];
	const TR = [1.25, 0.82, 0.7, 0.66, 0.42];
	const out = [0, 0, 0];
	/** A body point for a unit direction at round-up w (0 lens .. 1 ball). */
	function bodyAt(x, y, z, lm, w) {
		const rb = K.ball * (1 + K.lump * lm);
		out[0] = K.a * x + (rb * x - K.a * x) * w;
		out[1] = K.a * y + (rb * y - K.a * y) * w;
		out[2] = K.b * z + (rb * 0.86 * z - K.b * z) * w;
	}
	let step = -1;
	function write(active) {
		const w = smooth(0, 0.7, active);
		const grow = smooth(0.3, 1, active);
		const thick = smooth(0.25, 0.6, active);
		const k2 = K.b / K.a;
		for (let v = 0; v < nBody; v++) {
			const x = dir[3 * v];
			const y = dir[3 * v + 1];
			const z = dir[3 * v + 2];
			bodyAt(x, y, z, lump[v], w);
			pos[3 * v] = out[0];
			pos[3 * v + 1] = out[1];
			pos[3 * v + 2] = out[2];
			// the lens' own normal turning into the ball's
			const lx = x * k2;
			const ly = y * k2;
			const ll = Math.hypot(lx, ly, z) || 1;
			const nx = lx / ll + (x - lx / ll) * w;
			const ny = ly / ll + (y - ly / ll) * w;
			const nz = z / ll + (z - z / ll) * w;
			const nl = Math.hypot(nx, ny, nz) || 1;
			nrm[3 * v] = nx / nl;
			nrm[3 * v + 1] = ny / nl;
			nrm[3 * v + 2] = nz / nl;
		}
		arms.forEach((arm, m) => {
			const c = nBody + m * perArm;
			const [ax, ay, az] = arm.ax;
			bodyAt(ax, ay, az, arm.lm, w);
			const bx = out[0];
			const by = out[1];
			const bz = out[2];
			const L = arm.len * grow;
			for (let r = 0; r <= RINGS; r++) {
				const t = r < RINGS ? T[r] : 1;
				// the root sits a little inside the body (no gap as it rounds up)
				const s = t * L - 0.0016 * thick;
				const rad = r < RINGS ? K.armRadius * thick * TR[r] : 0;
				for (let i = 0; i < (r < RINGS ? SIDES : 1); i++) {
					const v = c + r * SIDES + i;
					const a = (i / SIDES) * TAU;
					const ca = Math.cos(a);
					const sa = Math.sin(a);
					const rx = ca * arm.e1[0] + sa * arm.e2[0];
					const ry = ca * arm.e1[1] + sa * arm.e2[1];
					const rz = ca * arm.e1[2] + sa * arm.e2[2];
					pos[3 * v] = bx + ax * s + rx * rad;
					pos[3 * v + 1] = by + ay * s + ry * rad;
					pos[3 * v + 2] = bz + az * s + rz * rad;
					const q = r < RINGS - 1 ? 0.12 : r < RINGS ? 0.8 : 1;
					const k = r < RINGS ? 1 : 0;
					const nl = Math.hypot(k * rx + q * ax, k * ry + q * ay, k * rz + q * az) || 1;
					nrm[3 * v] = (k * rx + q * ax) / nl;
					nrm[3 * v + 1] = (k * ry + q * ay) / nl;
					nrm[3 * v + 2] = (k * rz + q * az) / nl;
				}
			}
		});
		P.needsUpdate = true;
		Nm.needsUpdate = true;
	}
	const api = {
		group,
		mesh,
		grip,
		anchors: { grip },
		setActive(v) {
			const s = Math.round(clamp01(v) * 40);
			if (s === step) return;
			step = s;
			group.userData.platelet = { active: s / 40 };
			write(s / 40);
		},
		stats: () => ({ triangles: idx.length / 3, draws: 1, vertices: nVerts, bytesPerStep: nVerts * 24, active: step / 40, acrossM: 2 * K.a }),
	};
	api.setActive(0);
	return api;
}
