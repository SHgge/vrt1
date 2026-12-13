/**
 * @file The hands kit, part 3: the pieces of the owner's first try (T-013,
 * D-063; owner: cell-lookdev-artist; ART_BIBLE V.17). Loaded ONLY with
 * `hands=1`, from the lazy `hands` chunk, like src/bio/hands-kit.js and
 * src/bio/hands-kit2.js: never import it from a module of the start bundle.
 * Design: docs/lesson/V6-OWNER-TRY-1.md (sections 2, 3.1, 3.2, 4, 7);
 * science: docs/reviews/bio-2026-12-13-owner-try-1.md.
 *
 * H9 "the habit bench"
 *   createBenchToken(face, back)  a two-sided token: the factor's pictogram
 *                                 on the face, the habit / help on the back;
 *                                 it turns over in the hand (`setTurn`)
 *   createBenchBoard(o)           twin B's 3 x 3 board, two clamps, a mark
 *                                 per emptied socket ('reduced' / 'turned')
 *   createHabitRack(o)            where a turned token docks (7 docks)
 *   createPocket()                the chest pocket for the ONE kept habit
 *   createNextPlate(o)            the large still NEXT plate (arrow only)
 *   createAgeHandle(o)            a rail with a knob (15 -> 65), lockable
 * H7+ "the clot, built in stages"
 *   createFibrinWeb(o)            anchor marks, hand threads formed along a
 *                                 drag, the finer net (three-way junctions,
 *                                 no free ends), the hand's fading trace:
 *                                 ONE draw, vertices rewritten by value
 *   createHeldRedCells(o)         red cells the flow brings into the net
 *                                 (the section's own red-cell look)
 * H4 "the release test"
 *   createPuffer()                the researcher's puffer: ten gold dots
 *   createPlaceRings(o)           P1 / P2 rings on the lining and the guess pin
 *   createReleaseDots(o)          the puff's dots in the far close-up:
 *                                 travelling, crossing, staying (a ring),
 *                                 leaving
 * H2 "the scout ride"
 *   createFlowCard(o)             the prediction card: half the channel,
 *                                 three slots, five arrows growing to the
 *                                 F-049 profile, a slot for «Загвар»
 *   createArrowToken()            the prediction's token
 *   drawLogIcon(ctx, name, x, y, s)  pictograms for the log ticks and the
 *                                 progress row (red cell, platelet, white
 *                                 cell, lining, predict, next): canvas, for
 *                                 the lesson's caption card
 *
 * Looks (no new texture):
 *   INSTRUMENT: `Kit_HandsWorld` on the kit atlas swatches (V.15.1). No red,
 *   yellow / orange or plum; Mint never on an H9 part (bio 1.3: no reward
 *   look; the habit pictograms keep their approved V4 Mint).
 *   FIBRIN: the same material, swatch Glove `#ECE7DE` (Fibrin Thread
 *   `#EEE8DC`, C.1: dE under 1).
 *   RED CELLS: the cell family's red cell (`Bio_Cell_rbc_low`, the low disc
 *   with the shaded dimple, as the section's own clot cells).
 *   GOLD DOTS: the close-up particles' program (`Sim_LDL_Entry`,
 *   src/sim/ldl-entry.js: one source, one program).
 * Programs on route V: Kit_HandsWorld, Sim_LDL_Entry and the rbc low disc
 * exist there already; the held red cells without the flow hook and the
 * puffer's instanced dots may compile one variant each (render to count).
 *
 * Every setter is quantised or compares before it writes; no allocation
 * after the build; dynamic meshes upload only the changed range.
 *
 * Exaggerations (`userData.exaggeration`): the threads `enlarged` with
 * `userData.factorAt(M)` (NOTE.note.6's KF is COMPUTED from the drawn
 * width: never typed); the gold dots `enlarged`, `many-per-dot`
 * (NOTE.note.5, NOTE.note.14); the card `model` (its label «Загвар»); the
 * held red cells `enlarged` (the section's model cells).
 */
import * as THREE from 'three';

import { HABIT_ICONS, RISK_ICONS } from './v4-pictures.js';
import { TOKEN, createHabitToken, handsKitMaterials, kitParts } from './hands-kit.js';
import { SIZES } from './palette.js';
import { createCellMaterial } from './cell-material.js';
import { createCellMesh } from './cells.js';
import { createParticleMaterial } from '../sim/ldl-entry.js';

const { createBuilder, lathe, anchor, part, tris, stroke, swatchUV, DIAL_N } = kitParts;

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const clamp01 = (v) => (v > 0 ? (v < 1 ? v : 1) : 0);
/** A fixed hash 0..1 of an index (no Math.random). */
const hash = (i) => {
	const s = Math.sin(i * 127.1 + 3.7) * 43758.5453;
	return s - Math.floor(s);
};

/* ------------------------------------------------------------------ */
/* Builder helpers                                                      */
/* ------------------------------------------------------------------ */

/** A rounded rectangle's outline (w x h, corner r, centre cx, cy) at z. */
function rr(w, h, r, z, cx = 0, cy = 0) {
	const pts = [];
	for (let c = 0; c < 4; c++)
		for (let k = 0; k <= 4; k++) {
			const a = (c + k / 4) * (Math.PI / 2);
			const sx = c === 0 || c === 3 ? 1 : -1;
			const sy = c < 2 ? 1 : -1;
			pts.push([cx + sx * (w / 2 - r) + Math.cos(a) * r, cy + sy * (h / 2 - r) + Math.sin(a) * r, z]);
		}
	return pts;
}

/** A rounded plate from z0 to z1 (its top read-lit like the dials). */
function slab(bd, w, h, r, z0, z1, col, cx = 0, cy = 0) {
	const top = rr(w, h, r, z1, cx, cy);
	const bot = rr(w, h, r, z0, cx, cy);
	bd.paint(col).grid(top.length, 1, true, (_u, _v, out, i, j) => {
		const p = (j ? bot : top)[i];
		out[0] = p[0];
		out[1] = p[1];
		out[2] = p[2];
	});
	bd.smooth([cx, cy, (z0 + z1) / 2]);
	bd.flat(top, ...DIAL_N);
	bd.flat(bot.slice().reverse(), 0, 0, -1);
}

/** A flat annulus between two rounded outlines (the same point count). */
function band(bd, outer, inner, col, n = DIAL_N) {
	const base = bd.count();
	bd.paint(col);
	for (let i = 0; i < outer.length; i++) {
		bd.vert(...outer[i]);
		bd.N.splice(bd.N.length - 3, 3, ...n);
		bd.vert(...inner[i]);
		bd.N.splice(bd.N.length - 3, 3, ...n);
	}
	const m = outer.length;
	for (let i = 0; i < m; i++) {
		const o0 = base + 2 * i;
		const o1 = base + 2 * ((i + 1) % m);
		bd.I.push(o0, o1, o1 + 1, o0, o1 + 1, o0 + 1);
	}
}

/** An axis-aligned box. */
function box(bd, x0, y0, z0, x1, y1, z1, col) {
	bd.paint(col);
	bd.flat([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], 0, 0, 1);
	bd.flat([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], 0, 0, -1);
	bd.flat([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], 0, 1, 0);
	bd.flat([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], 0, -1, 0);
	bd.flat([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], 1, 0, 0);
	bd.flat([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], -1, 0, 0);
}

/** A filled disc (n-gon) at z, facing +Z read-lit. */
function disc(bd, cx, cy, r, z, n, col) {
	const pts = [];
	for (let k = 0; k < n; k++) pts.push([cx + Math.cos((k / n) * TAU) * r, cy + Math.sin((k / n) * TAU) * r, z]);
	bd.paint(col).flat(pts, ...DIAL_N);
}

/** An arc of strokes (centre, radius, degrees a0..a1, half width w). */
function arc(bd, cx, cy, r, a0, a1, w, z, n = 10) {
	for (let k = 0; k < n; k++) {
		const p = (a0 + ((a1 - a0) * k) / n) * DEG;
		const q = (a0 + ((a1 - a0) * (k + 1)) / n) * DEG;
		stroke(bd, cx + Math.cos(p) * r, cy + Math.sin(p) * r, cx + Math.cos(q) * r, cy + Math.sin(q) * r, w, z);
	}
}

/** A straight rod along z at (x, y) (open ends hidden in collars). */
function rod(bd, x, y, z0, z1, r, sides, col) {
	bd.paint(col).grid(sides, 1, true, (u, v, out) => {
		out[0] = x + Math.cos(u * TAU) * r;
		out[1] = y + Math.sin(u * TAU) * r;
		out[2] = z0 + (z1 - z0) * v;
	});
	bd.smooth([x, y, (z0 + z1) / 2]);
}

/**
 * Collapsible vertex ranges of a built mesh: `set(key, on)` puts a range
 * back to its built place or folds it onto its first vertex (no area:
 * nothing drawn). Ranges are [from, to) vertex indices. `touch`: the mesh's
 * range writer when another writer shares the position attribute.
 */
function folds(mesh, ranges, touch) {
	const P = mesh.geometry.attributes.position;
	const a = P.array;
	const orig = a.slice();
	const shown = {};
	const mark = touch || rangeWriter(mesh, [P]);
	function set(key, on) {
		const r = ranges[key];
		if (!r || shown[key] === !!on) return;
		shown[key] = !!on;
		for (let v = r[0]; v < r[1]; v++)
			for (let k = 0; k < 3; k++) a[3 * v + k] = on ? orig[3 * v + k] : orig[3 * r[0] + k];
		mark(r[0], r[1]);
	}
	for (const key of Object.keys(ranges)) set(key, false);
	return set;
}

/**
 * One merged upload range a frame for vertex attributes (no allocation:
 * the range objects are reused; the renderer empties the list after the
 * upload, which happens before `onBeforeRender`, where the frame's range
 * closes). Returns touch(fromVertex, toVertex).
 */
function rangeWriter(mesh, attrs) {
	const ranges = attrs.map(() => ({ start: 0, count: 0 }));
	let lo = Infinity;
	let hi = -1;
	const prev = mesh.onBeforeRender;
	mesh.onBeforeRender = function onBeforeRender(...args) {
		lo = Infinity;
		hi = -1;
		prev.apply(this, args);
	};
	return (a, b) => {
		if (a < lo) lo = a;
		if (b > hi) hi = b;
		for (let i = 0; i < attrs.length; i++) {
			const A = attrs[i];
			const r = ranges[i];
			r.start = A.itemSize * lo;
			r.count = A.itemSize * (hi - lo);
			A.updateRanges.length = 0;
			A.updateRanges.push(r);
			A.needsUpdate = true;
		}
	};
}

/* ------------------------------------------------------------------ */
/* H9. The two-sided token                                              */
/* ------------------------------------------------------------------ */

/** The bench's token pairs (V6 section 4, bio's final backs: BQ-D2, BQ-D4).
 *  Face = the RISK.card pictogram; back = the habit or the help. No alcohol
 *  (bio 3.1, BQ-D3); the weight token's back is the move pictogram ONLY
 *  (BQ-D2); age and heredity are clamped and never turn (3.2). `chip`: the
 *  back is one of the twin model's three habit chips. */
export const BENCH_TOKENS = Object.freeze([
	Object.freeze({ id: 1, face: 'smoke', back: 'noSmoke', chip: true }),
	Object.freeze({ id: 6, face: 'inactive', back: 'move', chip: true }),
	Object.freeze({ id: 7, face: 'diet', back: 'fruit', chip: true }),
	Object.freeze({ id: 3, face: 'pressure', back: 'share', chip: false }),
	Object.freeze({ id: 4, face: 'cholesterol', back: 'share', chip: false }),
	Object.freeze({ id: 5, face: 'diabetes', back: 'share', chip: false }),
	Object.freeze({ id: 8, face: 'weight', back: 'move', chip: false, mark: 'turned' }),
	Object.freeze({ id: 9, face: 'age', back: 'age', chip: false, clamped: true }),
	Object.freeze({ id: 10, face: 'family', back: 'family', chip: false, clamped: true }),
]);

/**
 * A two-sided token (H9): the first kit's chip (68 mm, Accent Deep rim, Card
 * faces) with one pictogram on its face and ANOTHER on its back.
 * @param {string} face a RISK_ICONS name (not 'alcohol')
 * @param {string} [back] a HABIT_ICONS or RISK_ICONS name (default = face)
 * @returns {{ group, turn, mesh, grip, anchors, face, back, setTurn, setWiggle, side, stats }}
 *   group   `Hands_Token_<face>`: the face looks along +Z at turn 0
 *   turn    Object3D `turn` (the chip inside it): `setTurn(0..1)` turns it
 *           about its own vertical axis, 1 = the back towards +Z (a 0.4 s
 *           turn is the scene's: it calls setTurn each frame of it)
 *   grip    Object3D `grip` on the lower edge, ON the turning axis (the
 *           turn never moves the token out of the fingers)
 *   anchors.label  Object3D `label` 12 mm under the lower edge, facing +Z:
 *           where ONE short line could stand if the lesson ever puts one
 *           there (V6 1.1: words stay in the UI layer at 1.0 m or more; the
 *           kit draws no text); `userData.widthM` the room for it
 *   setWiggle(rad)  a turn about the face's normal (a clamped token's
 *           "no": the scene runs it, 3 swings in 0.5 s is enough)
 *   side()  'face' | 'back': which side looks along +Z now
 */
export function createBenchToken(face, back = face, o = {}) {
	if (face === 'alcohol' || back === 'alcohol') throw new Error('hands-kit3: alcohol is not on the bench (bio 3.1, BQ-D3)');
	if (!RISK_ICONS.includes(face)) throw new Error(`hands-kit3: unknown factor "${face}"`);
	if (!RISK_ICONS.includes(back) && !HABIT_ICONS.includes(back)) throw new Error(`hands-kit3: unknown back "${back}"`);
	const kit = handsKitMaterials();
	const token = createHabitToken(face, o);
	const g = token.mesh.geometry;
	// the back's vertices (flat, facing -Z on the back plane) get the back's cell
	const P = g.attributes.position;
	const N = g.attributes.normal;
	const UV = g.attributes.uv;
	const cell = kit.atlas.cellOf(back);
	const h = TOKEN.size / 2 - TOKEN.rim;
	for (let i = 0; i < P.count; i++) {
		if (N.getZ(i) > -0.9999 || Math.abs(P.getZ(i) + TOKEN.face) > 1e-7) continue;
		const u = 0.5 - P.getX(i) / (2 * h);
		const v = 0.5 + P.getY(i) / (2 * h);
		UV.setXY(i, cell.u0 + (cell.u1 - cell.u0) * u, cell.v0 + (cell.v1 - cell.v0) * v);
	}
	UV.needsUpdate = true;
	g.name = `Hands_Token_${face}_${back}_Geometry`;
	const group = new THREE.Group();
	group.name = `Hands_Token_${face}`;
	group.userData.token = { face, back, kind: 'bench' };
	const turn = new THREE.Group();
	turn.name = 'turn';
	group.add(turn);
	token.mesh.name = `Hands_Token_${face}_Chip`;
	turn.add(token.mesh);
	const grip = anchor('grip', group, 0, -TOKEN.size / 2 + 0.006, 0);
	const label = anchor('label', group, 0, -TOKEN.size / 2 - 0.012, 0);
	label.userData.widthM = 0.12;
	let k = 0;
	return {
		group,
		turn,
		mesh: token.mesh,
		grip,
		anchors: { grip, label },
		face,
		back,
		setTurn(v) {
			k = clamp01(v);
			turn.rotation.y = Math.PI * k;
		},
		setWiggle(rad) {
			turn.rotation.z = rad || 0;
		},
		side: () => (k < 0.5 ? 'face' : 'back'),
		stats: () => ({ triangles: tris(g), draws: 1, sizeM: TOKEN.size, turn: k }),
	};
}

/* ------------------------------------------------------------------ */
/* H9. Board, rack, pocket, NEXT plate, age handle                       */
/* ------------------------------------------------------------------ */

/** The bench (m). Board: 3 x 3 sockets at `pitch` (0.25 m wide: V6 8);
 *  `clamped` the sockets of age and heredity (bio 3.2). Rack: `docks` in
 *  rows of `rackCols`, tokens leaning back `rackLean` degrees. */
export const BENCH = Object.freeze({ pitch: 0.078, plate: 0.008, socket: 0.072, clamped: Object.freeze([7, 8]), rackCols: 4, rackDocks: 7, rackPitch: 0.076, rackLean: 18 });

/**
 * Twin B's board (H9): a Slate plate with nine Ink sockets in 3 x 3 and a
 * steel clamp (a bar on two posts: a shape, never a colour) over the
 * clamped sockets. The tokens are their own objects (createBenchToken),
 * seated by the scene on the `slot<i>` anchors. An emptied socket can carry
 * ONE mark in Raised (no colour meaning, no glow, no tick, no star):
 *   'empty'    nothing: the dark socket (a habit token, 1 / 6 / 7, is off)
 *   'reduced'  a down arrow: a factor lowered with help (3 / 4 / 5)
 *   'turned'   a small turning arrow: met, not counted (8, BQ-D2)
 * @param {{ clamped?: number[] }} [o]
 * @returns {{ group, mesh, slots, anchors, setSlotMark, stats }}
 *   group  `Hands_Bench_Board`: face +Z, +Y up the board, origin in the
 *          middle of its back; 0.254 m square, 8 mm thick
 *   slots  Object3D `slot0..8` (row by row from the top left), at a seated
 *          token's centre: the token's own frame goes there unturned
 */
export function createBenchBoard(o = {}) {
	const B = BENCH;
	const clamped = o.clamped || B.clamped;
	const mat = handsKitMaterials().world;
	const w = 3 * B.pitch + 0.02;
	const bd = createBuilder();
	slab(bd, w, w, 0.014, 0, B.plate, 'slate');
	const at = (i) => [(-1 + (i % 3)) * B.pitch, (1 - Math.floor(i / 3)) * B.pitch];
	const zt = B.plate + 0.0003;
	for (let i = 0; i < 9; i++) {
		const [x, y] = at(i);
		bd.paint('ink').flat(rr(B.socket, B.socket, 0.012, zt, x, y), ...DIAL_N);
	}
	// the clamps: a steel bar across the token's top edge on two posts
	const zc = B.plate + TOKEN.thick;
	for (const i of clamped) {
		const [x, y] = at(i);
		box(bd, x - 0.039, y + 0.024, zc + 0.0005, x + 0.039, y + 0.032, zc + 0.0045, 'steel');
		for (const s of [-1, 1]) box(bd, x + s * 0.035 - 0.002, y + 0.024, B.plate, x + s * 0.035 + 0.002, y + 0.032, zc + 0.0005, 'steel');
	}
	// the marks, built in place and folded away until asked for
	const ranges = {};
	const zm = zt + 0.0003;
	for (let i = 0; i < 9; i++) {
		if (clamped.includes(i)) continue;
		const [x, y] = at(i);
		let from = bd.count();
		bd.paint('raised');
		stroke(bd, x, y + 0.017, x, y - 0.011, 0.0021, zm);
		stroke(bd, x - 0.012, y - 0.001, x, y - 0.014, 0.0021, zm);
		stroke(bd, x + 0.012, y - 0.001, x, y - 0.014, 0.0021, zm);
		ranges[`reduced${i}`] = [from, bd.count()];
		from = bd.count();
		bd.paint('raised');
		arc(bd, x, y, 0.0135, 120, 400, 0.0019, zm, 12);
		const ex = x + Math.cos(40 * DEG) * 0.0135;
		const ey = y + Math.sin(40 * DEG) * 0.0135;
		stroke(bd, ex, ey, ex - 0.0085, ey + 0.0005, 0.0019, zm);
		stroke(bd, ex, ey, ex + 0.0015, ey + 0.0085, 0.0019, zm);
		ranges[`turned${i}`] = [from, bd.count()];
	}
	const group = new THREE.Group();
	group.name = 'Hands_Bench_Board';
	const mesh = part('Hands_Bench_Board_Plate', bd.geometry('Hands_Bench_Board_Geometry'), mat, group);
	const fold = folds(mesh, ranges);
	const slots = [];
	for (let i = 0; i < 9; i++) {
		const [x, y] = at(i);
		const s = anchor(`slot${i}`, group, x, y, B.plate + TOKEN.thick / 2);
		s.userData.clamped = clamped.includes(i);
		slots.push(s);
	}
	const marks = new Array(9).fill('none');
	return {
		group,
		mesh,
		slots,
		anchors: Object.fromEntries(slots.map((s) => [s.name, s])),
		clamped: clamped.slice(),
		/** @param {number} i @param {'none'|'empty'|'reduced'|'turned'} kind */
		setSlotMark(i, kind) {
			if (i < 0 || i > 8 || clamped.includes(i)) return;
			const k = kind === 'reduced' || kind === 'turned' ? kind : 'none';
			if (marks[i] === k) return;
			marks[i] = k;
			fold(`reduced${i}`, k === 'reduced');
			fold(`turned${i}`, k === 'turned');
		},
		stats: () => ({ triangles: tris(mesh.geometry), draws: 1, widthM: +w.toFixed(3), marks: marks.slice() }),
	};
}

/**
 * The habits rack (H9): a stepped Slate ledge with Accent Deep lips; a
 * turned token docks there by itself (the scene glides it), standing and
 * leaning back so its back (the habit) faces the student. Two rows.
 * @returns {{ group, mesh, docks, anchors, stats }}
 *   group  `Hands_Bench_Rack` (lies on the tray: +Y up, the student at +Z,
 *          origin on the tray under its middle); 0.32 x 0.12 m, 38 mm tall
 *   docks  Object3D `dock0..6` (front row first, left to right): a docked
 *          token's frame (its centre; turned so its +Z faces the student
 *          leaning back): put the token's group there with its turn at 1
 */
export function createHabitRack(o = {}) {
	const B = BENCH;
	const n = o.docks > 0 ? o.docks | 0 : B.rackDocks;
	const cols = B.rackCols;
	const rows = Math.ceil(n / cols);
	const mat = handsKitMaterials().world;
	const w = cols * B.rackPitch + 0.02;
	const d = 0.06 * rows;
	const bd = createBuilder();
	box(bd, -w / 2, 0, -d / 2, w / 2, 0.012, d / 2, 'slate');
	const docks = [];
	const lean = B.rackLean * DEG;
	for (let r = 0; r < rows; r++) {
		const y0 = 0.012 + 0.018 * r;
		const zf = d / 2 - 0.06 * r;
		if (r) box(bd, -w / 2, 0.012, -d / 2, w / 2, y0, zf, 'slate');
		box(bd, -w / 2 + 0.004, y0, zf - 0.008, w / 2 - 0.004, y0 + 0.008, zf - 0.003, 'accent');
		const inRow = Math.min(cols, n - r * cols);
		for (let c = 0; c < inRow; c++) {
			const x = (c - (inRow - 1) / 2) * B.rackPitch;
			const zb = zf - 0.008 - TOKEN.thick / 2 - 0.0005;
			const a = new THREE.Object3D();
			a.name = `dock${docks.length}`;
			a.position.set(x, y0 + (TOKEN.size / 2) * Math.cos(lean) + (TOKEN.thick / 2) * Math.sin(lean), zb - (TOKEN.size / 2) * Math.sin(lean));
			a.rotation.x = -lean;
			docks.push(a);
		}
	}
	const group = new THREE.Group();
	group.name = 'Hands_Bench_Rack';
	const mesh = part('Hands_Bench_Rack_Ledge', bd.geometry('Hands_Bench_Rack_Geometry'), mat, group);
	for (const a of docks) group.add(a);
	return { group, mesh, docks, anchors: Object.fromEntries(docks.map((a) => [a.name, a])), stats: () => ({ triangles: tris(mesh.geometry), draws: 1, docks: docks.length, sizeM: [+w.toFixed(3), +d.toFixed(3)] }) };
}

/**
 * The pocket (H9 D4, optional): a small open sleeve the scene puts at the
 * chest; ONE token stands in it, its pictogram above a low front lip. Plain
 * Slate and Accent Deep: no glow, no badge, nothing that reads as a prize.
 * @returns {{ group, mesh, slot, anchors, stats }}
 *   group  `Hands_Pocket` (the mouth up +Y, the front +Z); 88 x 100 mm
 *   slot   Object3D `slot`: a seated token's centre and frame
 */
export function createPocket() {
	const mat = handsKitMaterials().world;
	const gap = TOKEN.thick + 0.004;
	const bd = createBuilder();
	slab(bd, 0.088, 0.1, 0.012, 0, 0.004, 'slate');
	box(bd, -0.044, -0.05, 0.004, -0.04, -0.012, 0.004 + gap, 'slate');
	box(bd, 0.04, -0.05, 0.004, 0.044, -0.012, 0.004 + gap, 'slate');
	box(bd, -0.044, -0.05, 0.004, 0.044, -0.046, 0.004 + gap, 'slate');
	slab(bd, 0.088, 0.024, 0.006, 0.004 + gap, 0.008 + gap, 'accent', 0, -0.038);
	const group = new THREE.Group();
	group.name = 'Hands_Pocket';
	const mesh = part('Hands_Pocket_Sleeve', bd.geometry('Hands_Pocket_Geometry'), mat, group);
	const slot = anchor('slot', group, 0, -0.046 + TOKEN.size / 2 + 0.001, 0.004 + gap / 2);
	return { group, mesh, slot, anchors: { slot }, stats: () => ({ triangles: tris(mesh.geometry), draws: 1 }) };
}

/**
 * The NEXT plate (V6 1.3): large and still, on the tray's right edge, an
 * arrow and nothing else (the word «Дараах» is the caption's). Poke it or
 * aim and press. `setReady(true)` once the beat's minimum is done: a raised
 * Lagoon frame stands round the cap (a SHAPE that appears, not a colour
 * change alone; no pulse: the scene may not animate it).
 * @param {{ width?: number, height?: number }} [o]
 * @returns {{ group, cap, poke, anchors, setReady, setPress, stats }}
 *   group  `Hands_NextPlate`: face +Z, origin at the back's middle;
 *          110 x 75 mm, 18 mm tall
 *   cap    mesh `Hands_NextPlate_Cap` (it travels 5 mm on setPress(1))
 *   poke   Object3D `poke` on the cap's face (the hit point)
 */
export function createNextPlate(o = {}) {
	const W = o.width > 0 ? o.width : 0.11;
	const H = o.height > 0 ? o.height : 0.075;
	const mat = handsKitMaterials().world;
	const cw = W - 0.016;
	const ch = H - 0.015;
	// the base, and its ready ring (Lagoon, 2 mm proud of the base, between
	// its edge and the cap: it never moves with a press)
	const bd = createBuilder();
	slab(bd, W, H, 0.014, 0, 0.012, 'slate');
	const nBase = bd.I.length;
	slab(bd, W - 0.002, H - 0.002, 0.013, 0.012, 0.014, 'lagoon');
	bd.paint('slate').flat(rr(cw + 0.004, ch + 0.004, 0.011, 0.0141), ...DIAL_N);
	const group = new THREE.Group();
	group.name = 'Hands_NextPlate';
	const base = part('Hands_NextPlate_Base', bd.geometry('Hands_NextPlate_Base_Geometry'), mat, group);
	const nAll = bd.I.length;
	const cb = createBuilder();
	slab(cb, cw, ch, 0.01, 0.012, 0.018, 'card');
	cb.paint('accent').flat(rr(cw, ch, 0.01, 0.01805), ...DIAL_N);
	cb.paint('card').flat(rr(cw - 0.006, ch - 0.006, 0.008, 0.0181), ...DIAL_N);
	const s = Math.min(cw, ch) / 0.06;
	cb.paint('accent').flat([[-0.026 * s, -0.0065 * s, 0.0182], [0.006 * s, -0.0065 * s, 0.0182], [0.006 * s, 0.0065 * s, 0.0182], [-0.026 * s, 0.0065 * s, 0.0182]], ...DIAL_N);
	cb.flat([[0.004 * s, -0.0175 * s, 0.0182], [0.028 * s, 0, 0.0182], [0.004 * s, 0.0175 * s, 0.0182]], ...DIAL_N);
	const cap = part('Hands_NextPlate_Cap', cb.geometry('Hands_NextPlate_Cap_Geometry'), mat, group);
	const poke = anchor('poke', cap, 0, 0, 0.0182);
	let ready = null;
	let press = -1;
	const api = {
		group,
		cap,
		poke,
		anchors: { poke },
		setReady(on) {
			if (ready === !!on) return;
			ready = !!on;
			base.geometry.setDrawRange(0, ready ? nAll : nBase);
		},
		setPress(v) {
			const k = Math.round(clamp01(v) * 20) / 20;
			if (k === press) return;
			press = k;
			cap.position.z = -0.005 * k;
		},
		stats: () => ({ triangles: (ready ? nAll : nBase) / 3 + tris(cap.geometry), draws: 2, sizeM: [W, H], ready }),
	};
	api.setReady(false);
	api.setPress(0);
	return api;
}

/** The age rail (m): `travelM` from 15 to 65, a tick every ten years. */
export const AGE_HANDLE = Object.freeze({ travelM: 0.3, from: 15, to: 65, tickEvery: 10 });

/**
 * A rail with a knob that the hand pulls (H9 D3; the twin lab's own rail
 * may be used instead: the lab is untouched). Steel rail, a Card strip with
 * Ink ticks every ten years (no digits: the far display shows the age), the
 * knob as the time dial's (steel stem, Lagoon head). `setLocked(true)` puts
 * an Ink block on the rail in front of the knob (the lesson holds the pull
 * back: a shape, not a colour).
 * @returns {{ group, knob, grip, anchors, setProgress, setLocked, stats }}
 *   group  `Hands_AgeHandle` (lies on the tray, +Y up, the rail along X,
 *          the student at +Z; origin under the rail's middle); 0.36 m long
 *   knob   Object3D `knob` (moves along X)
 *   grip   Object3D `grip` in the knob's head (moves with it)
 *   setProgress(0..1)  15 .. 65 along the rail
 */
export function createAgeHandle() {
	const A = AGE_HANDLE;
	const mat = handsKitMaterials().world;
	const half = A.travelM / 2;
	const bd = createBuilder();
	box(bd, -half - 0.03, 0, -0.006, half + 0.03, 0.007, 0.006, 'steel');
	for (const s of [-1, 1]) box(bd, s * (half + 0.018) - 0.006, 0, -0.009, s * (half + 0.018) + 0.006, 0.02, 0.009, 'slate');
	box(bd, -half - 0.01, 0, 0.012, half + 0.01, 0.004, 0.03, 'card');
	const n = (A.to - A.from) / A.tickEvery;
	bd.paint('ink');
	for (let k = 0; k <= n; k++) {
		const x = -half + (A.travelM * k) / n;
		const big = k === 0 || k === n;
		bd.flat([[x - 0.0012, 0.0042, 0.014], [x + 0.0012, 0.0042, 0.014], [x + 0.0012, 0.0042, big ? 0.028 : 0.022], [x - 0.0012, 0.0042, big ? 0.028 : 0.022]], 0, 1, 0);
	}
	const group = new THREE.Group();
	group.name = 'Hands_AgeHandle';
	part('Hands_AgeHandle_Rail', bd.geometry('Hands_AgeHandle_Rail_Geometry'), mat, group);
	const knob = new THREE.Group();
	knob.name = 'knob';
	group.add(knob);
	const kb = createBuilder();
	box(kb, -0.016, 0.004, -0.011, 0.016, 0.014, 0.011, 'steel');
	lathe(kb.paint('steel'), [0, 0, 0], 'y', [[0.014, 0.0055], [0.026, 0.0045]], 12);
	kb.smooth([0, 0.02, 0]);
	lathe(kb.paint('lagoon'), [0, 0, 0], 'y', [[0.024, 0.0045], [0.026, 0.009], [0.031, 0.0118], [0.0355, 0.0125], [0.041, 0.0118], [0.0455, 0.0085], [0.048, 0.0042], [0.0485, 0]], 16);
	kb.smooth([0, 0.036, 0]);
	const km = part('Hands_AgeHandle_Knob', kb.geometry('Hands_AgeHandle_Knob_Geometry'), mat, knob);
	const grip = anchor('grip', knob, 0, 0.0355, 0);
	const lb = createBuilder();
	box(lb, 0.024, 0, -0.01, 0.034, 0.03, 0.01, 'ink');
	const lock = part('Hands_AgeHandle_Lock', lb.geometry('Hands_AgeHandle_Lock_Geometry'), mat, group);
	lock.position.x = -half;
	let progress = 0;
	const api = {
		group,
		knob,
		grip,
		anchors: { grip },
		lock,
		setProgress(v) {
			progress = clamp01(v);
			knob.position.x = -half + A.travelM * progress;
		},
		setLocked(on) {
			lock.visible = !!on;
		},
		ageAt: (v) => A.from + (A.to - A.from) * clamp01(v),
		stats: () => ({ triangles: tris(group.children[0].geometry) + tris(km.geometry) + (lock.visible ? tris(lock.geometry) : 0), draws: 2 + (lock.visible ? 1 : 0), progress, lengthM: A.travelM + 0.06 }),
	};
	api.setProgress(0);
	api.setLocked(false);
	return api;
}

/* ------------------------------------------------------------------ */
/* H7+. The fibrin web and the held red cells                           */
/* ------------------------------------------------------------------ */

/**
 * Threads as drawn (room metres; the group may sit in a scaled frame: pass
 * `unit`). True fibres are 0.1-0.2 um (F-109): at the section's M 145 a
 * true fibre is 0.02 mm. The hand threads are drawn `threadM` wide, the
 * finer net `netM` (both under a platelet's drawn thickness, about 1.7 mm
 * x ... at the section: D.11 cap); the label's KF is `factorAt(M)`.
 *   sides / threadSegs / netSegs   three-sided open prisms (D.11 (c))
 *   threads   hand threads (bio 2.2: 3 stages x 2; room for 8)
 *   perStage  three-way junctions the model adds after each stage (each
 *             = 3 strands ending on threads or anchors: no free end)
 *   sag       a thread's bow, share of its length (slightly curved)
 *   anchorM   an anchor mark's ring radius; traceM a trace dot's radius
 */
export const FIBRIN_WEB = Object.freeze({
	threadM: 0.0022,
	netM: 0.0013,
	trueUm: 0.15,
	sides: 3,
	threadSegs: 10,
	netSegs: 4,
	threads: 8,
	stages: 3,
	perStage: 6,
	anchors: 16,
	sag: 0.07,
	netSag: 0.05,
	anchorM: 0.0075,
	traceDots: 28,
	traceM: 0.0016,
	traceGapM: 0.0075,
});

const ANCHOR_STATE = Object.freeze({ hidden: 0, idle: 1, near: 2, start: 3 });

/**
 * The fibrin web on the far clot (H7+, bio 2.2 ruling M): ONE mesh, ONE
 * draw (`Hands_Fibrin`, the kit's material), four parts in one buffer:
 *   ANCHOR MARKS  a Lagoon ring per anchor (a caught platelet, the mass, a
 *                 point of an existing thread, the torn rim: the SCENE
 *                 decides where; never whole lining, the unbroken cap or
 *                 mid-stream, bio 2.2). States: idle (thin ring), near (a
 *                 larger, thicker ring: the snap), start (a dot in it).
 *   HAND THREADS  a fine, slightly curved strand from anchor to anchor
 *                 that FORMS along the drag: `setThread(i, a, b, form)`
 *                 draws the share `form` of it from a (0 = none, 1 = all);
 *                 it is not a rope pulled out of the hand (bio 2.2)
 *   NET           after each stage the model's finer net: `weave(stage)`
 *                 lays perStage three-way junctions between that stage's
 *                 threads, the older ones and the anchors (every strand
 *                 ends on a thread or an anchor: no free end, F-109);
 *                 `setNetGrow(stage, k)` grows them 0..1
 *   TRACE         the hand's dotted Lagoon trace while it drags (an
 *                 instrument mark, not fibrin): `setTrace(a, b, level)`;
 *                 a refused drag fades it (level -> 0; no "wrong" cue)
 * Pale Glove threads (Fibrin Thread, C.1); matte. No count, bar, glow or
 * cue of any kind is drawn here (phase2 1.5).
 *
 * Frame: the scene's (e.g. the section flow's own group, where the sim's
 * clot cells are); `unit` = room metres per unit of that frame (the
 * section's flow frame: SECTION_SCALE), so the drawn widths stay as set.
 * `facing` = the unit direction towards the viewer in that frame (the cut
 * face's normal +Z): anchor rings lie across it. `down`: where a thread
 * sags (default -Y).
 * @param {{ unit?: number, facing?: number[], down?: number[], threadM?: number, netM?: number, seed?: number }} [o]
 * @returns {object} see the methods; `group` `Hands_Fibrin`, `mesh`
 */
export function createFibrinWeb(o = {}) {
	const F = FIBRIN_WEB;
	const unit = o.unit > 0 ? o.unit : 1;
	const seed = o.seed | 0;
	const fx = o.facing || [0, 0, 1];
	const dn = o.down || [0, -1, 0];
	const rT = (o.threadM > 0 ? o.threadM : F.threadM) / 2 / unit;
	const rN = (o.netM > 0 ? o.netM : F.netM) / 2 / unit;
	const rA = F.anchorM / unit;
	const rD = F.traceM / unit;
	const S = F.sides;
	const nNet = F.stages * F.perStage * 3;
	// vertex layout: anchors (24 ring + 9 dot), trace (7), threads, net
	const vA = 33;
	const vT = 7;
	const vH = (F.threadSegs + 1) * S;
	const vN = (F.netSegs + 1) * S;
	const oA = 0;
	const oT = oA + F.anchors * vA;
	const oH = oT + F.traceDots * vT;
	const oN = oH + F.threads * vH;
	const nV = oN + nNet * vN;
	const pos = new Float32Array(3 * nV);
	const nrm = new Float32Array(3 * nV);
	const uv = new Float32Array(2 * nV);
	const idx = [];
	const paint = (from, to, sw) => {
		const [u, v] = swatchUV(sw);
		for (let i = from; i < to; i++) {
			uv[2 * i] = u;
			uv[2 * i + 1] = v;
		}
	};
	for (let a = 0; a < F.anchors; a++) {
		const b = oA + a * vA;
		paint(b, b + 24, 'lagoon');
		paint(b + 24, b + 33, 'accent');
		for (let k = 0; k < 12; k++) {
			const o0 = b + 2 * k;
			const o1 = b + 2 * ((k + 1) % 12);
			idx.push(o0, o1, o1 + 1, o0, o1 + 1, o0 + 1);
		}
		for (let k = 0; k < 8; k++) idx.push(b + 24, b + 25 + k, b + 25 + ((k + 1) % 8));
	}
	for (let d = 0; d < F.traceDots; d++) {
		const b = oT + d * vT;
		paint(b, b + vT, 'lagoon');
		for (let k = 0; k < 6; k++) idx.push(b, b + 1 + k, b + 1 + ((k + 1) % 6));
	}
	const tube = (b, segs) => {
		for (let j = 0; j < segs; j++)
			for (let i = 0; i < S; i++) {
				const a = b + j * S + i;
				const c = b + j * S + ((i + 1) % S);
				idx.push(a, c, c + S, a, c + S, a + S);
			}
	};
	for (let t = 0; t < F.threads; t++) {
		paint(oH + t * vH, oH + (t + 1) * vH, 'glove');
		tube(oH + t * vH, F.threadSegs);
	}
	const iNet = idx.length;
	for (let s = 0; s < nNet; s++) {
		paint(oN + s * vN, oN + (s + 1) * vN, 'glove');
		tube(oN + s * vN, F.netSegs);
	}
	const netIdx = F.netSegs * S * 2 * 3;
	const g = new THREE.BufferGeometry();
	const P = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage);
	const Nm = new THREE.BufferAttribute(nrm, 3).setUsage(THREE.DynamicDrawUsage);
	g.setAttribute('position', P);
	g.setAttribute('normal', Nm);
	g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
	g.setIndex(idx);
	g.name = 'Hands_Fibrin_Geometry';
	const group = new THREE.Group();
	group.name = 'Hands_Fibrin';
	const mesh = part('Hands_Fibrin_Web', g, handsKitMaterials().world, group);
	mesh.frustumCulled = false;
	mesh.userData.exaggeration = ['enlarged', 'model'];
	const factorAt = (M) => Math.round((2 * rT * unit) / (F.trueUm * 1e-6 * M));
	mesh.userData.factorAt = factorAt;
	group.userData.exaggeration = ['enlarged', 'model'];

	// the frame across `facing` (rings and dots lie in it)
	const f = new THREE.Vector3(...fx).normalize();
	const ref = Math.abs(f.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
	const e1 = new THREE.Vector3().crossVectors(ref, f).normalize();
	const e2 = new THREE.Vector3().crossVectors(f, e1);
	const E1 = [e1.x, e1.y, e1.z];
	const E2 = [e2.x, e2.y, e2.z];
	const FN = [f.x, f.y, f.z];
	const DN = [dn[0], dn[1], dn[2]];

	const touched = rangeWriter(mesh, [P, Nm]);
	function put(v, x, y, z, nx, ny, nz) {
		pos[3 * v] = x;
		pos[3 * v + 1] = y;
		pos[3 * v + 2] = z;
		nrm[3 * v] = nx;
		nrm[3 * v + 1] = ny;
		nrm[3 * v + 2] = nz;
	}
	function fold(from, to) {
		const x = pos[3 * from];
		const y = pos[3 * from + 1];
		const z = pos[3 * from + 2];
		for (let v = from; v < to; v++) put(v, x, y, z, FN[0], FN[1], FN[2]);
		touched(from, to);
	}

	// anchors
	const aPos = new Float32Array(3 * F.anchors);
	const aState = new Uint8Array(F.anchors);
	let nAnchors = 0;
	function writeAnchor(i) {
		const b = oA + i * vA;
		const st = aState[i];
		const x = aPos[3 * i];
		const y = aPos[3 * i + 1];
		const z = aPos[3 * i + 2];
		if (!st) {
			for (let v = b; v < b + vA; v++) put(v, x, y, z, FN[0], FN[1], FN[2]);
			touched(b, b + vA);
			return;
		}
		const r1 = st === ANCHOR_STATE.near ? 1.3 * rA : rA;
		const r0 = st === ANCHOR_STATE.near ? 0.62 * rA : 0.76 * rA;
		// lifted a little towards the viewer, so the clot never covers it
		const lx = x + FN[0] * rA * 0.4;
		const ly = y + FN[1] * rA * 0.4;
		const lz = z + FN[2] * rA * 0.4;
		for (let k = 0; k < 12; k++) {
			const c = Math.cos((k / 12) * TAU);
			const s = Math.sin((k / 12) * TAU);
			const ex = c * E1[0] + s * E2[0];
			const ey = c * E1[1] + s * E2[1];
			const ez = c * E1[2] + s * E2[2];
			put(b + 2 * k, lx + ex * r1, ly + ey * r1, lz + ez * r1, FN[0], FN[1], FN[2]);
			put(b + 2 * k + 1, lx + ex * r0, ly + ey * r0, lz + ez * r0, FN[0], FN[1], FN[2]);
		}
		const rd = st === ANCHOR_STATE.start ? 0.42 * rA : 0;
		put(b + 24, lx, ly, lz, FN[0], FN[1], FN[2]);
		for (let k = 0; k < 8; k++) {
			const c = Math.cos((k / 8) * TAU);
			const s = Math.sin((k / 8) * TAU);
			put(b + 25 + k, lx + (c * E1[0] + s * E2[0]) * rd, ly + (c * E1[1] + s * E2[1]) * rd, lz + (c * E1[2] + s * E2[2]) * rd, FN[0], FN[1], FN[2]);
		}
		touched(b, b + vA);
	}

	// threads and net strands: a, b, bow (3 each), form
	const th = new Float32Array(10 * F.threads);
	const nt = new Float32Array(10 * nNet);
	const ntOn = new Uint8Array(nNet);
	let woven = 0;
	const pt = [0, 0, 0];
	const pd = [0, 0, 0];
	function curveAt(arr, o0, t, out) {
		const s = Math.sin(Math.PI * t);
		for (let k = 0; k < 3; k++) out[k] = arr[o0 + k] + (arr[o0 + 3 + k] - arr[o0 + k]) * t + arr[o0 + 6 + k] * s;
		return out;
	}
	/** The bow of a strand a -> b: `down` within the face (never into
	 *  it), across the chord, `sag` x the length, a small wander by `h`. */
	function setBow(arr, o0, sag, h) {
		const cx = arr[o0 + 3] - arr[o0];
		const cy = arr[o0 + 4] - arr[o0 + 1];
		const cz = arr[o0 + 5] - arr[o0 + 2];
		const L = Math.hypot(cx, cy, cz) || 1e-9;
		const ux = cx / L;
		const uy = cy / L;
		const uz = cz / L;
		let bx = DN[0] + (E1[0] * (h - 0.5)) * 0.6;
		let by = DN[1] + (E1[1] * (h - 0.5)) * 0.6;
		let bz = DN[2] + (E1[2] * (h - 0.5)) * 0.6;
		// no part towards or into the face: the anchors sit just off an
		// opaque surface, a strand bowing into it would vanish behind it
		const f = bx * FN[0] + by * FN[1] + bz * FN[2];
		bx -= f * FN[0];
		by -= f * FN[1];
		bz -= f * FN[2];
		const d = bx * ux + by * uy + bz * uz;
		bx -= d * ux;
		by -= d * uy;
		bz -= d * uz;
		const bl = Math.hypot(bx, by, bz) || 1;
		arr[o0 + 6] = (bx / bl) * sag * L;
		arr[o0 + 7] = (by / bl) * sag * L;
		arr[o0 + 8] = (bz / bl) * sag * L;
	}
	function writeTube(arr, o0, b, segs, r, form) {
		const k = clamp01(form);
		if (k <= 0) {
			for (let v = b; v < b + (segs + 1) * S; v++) put(v, arr[o0], arr[o0 + 1], arr[o0 + 2], FN[0], FN[1], FN[2]);
			touched(b, b + (segs + 1) * S);
			return;
		}
		for (let j = 0; j <= segs; j++) {
			const t = (k * j) / segs;
			curveAt(arr, o0, t, pt);
			const dt = 0.5 / segs;
			curveAt(arr, o0, Math.min(1, t + dt), pd);
			let tx = pd[0];
			let ty = pd[1];
			let tz = pd[2];
			curveAt(arr, o0, Math.max(0, t - dt), pd);
			tx -= pd[0];
			ty -= pd[1];
			tz -= pd[2];
			const tl = Math.hypot(tx, ty, tz) || 1;
			tx /= tl;
			ty /= tl;
			tz /= tl;
			// N1 = T x facing (or T x E1 when parallel), N2 = T x N1
			let n1x = ty * FN[2] - tz * FN[1];
			let n1y = tz * FN[0] - tx * FN[2];
			let n1z = tx * FN[1] - ty * FN[0];
			let nl = Math.hypot(n1x, n1y, n1z);
			if (nl < 1e-4) {
				n1x = ty * E1[2] - tz * E1[1];
				n1y = tz * E1[0] - tx * E1[2];
				n1z = tx * E1[1] - ty * E1[0];
				nl = Math.hypot(n1x, n1y, n1z) || 1;
			}
			n1x /= nl;
			n1y /= nl;
			n1z /= nl;
			const n2x = ty * n1z - tz * n1y;
			const n2y = tz * n1x - tx * n1z;
			const n2z = tx * n1y - ty * n1x;
			for (let i = 0; i < S; i++) {
				const c = Math.cos((i / S) * TAU + 0.5);
				const s = Math.sin((i / S) * TAU + 0.5);
				const nx = c * n1x + s * n2x;
				const ny = c * n1y + s * n2y;
				const nz = c * n1z + s * n2z;
				put(b + j * S + i, pt[0] + nx * r, pt[1] + ny * r, pt[2] + nz * r, nx, ny, nz);
			}
		}
		touched(b, b + (segs + 1) * S);
	}
	const formQ = (v) => Math.round(clamp01(v) * 60) / 60;

	// the trace
	let traceShown = -1;
	function writeTrace(ax, ay, az, bx, by, bz, level) {
		const L = Math.hypot(bx - ax, by - ay, bz - az);
		const n = Math.min(F.traceDots, Math.max(2, Math.floor((L * unit) / F.traceGapM) + 1));
		const r = rD * clamp01(level);
		for (let d = 0; d < F.traceDots; d++) {
			const b = oT + d * vT;
			const t = n > 1 ? d / (n - 1) : 0;
			const cx = ax + (bx - ax) * t + FN[0] * rD;
			const cy = ay + (by - ay) * t + FN[1] * rD;
			const cz = az + (bz - az) * t + FN[2] * rD;
			const rr0 = d < n && r > 0 ? r : 0;
			put(b, cx, cy, cz, FN[0], FN[1], FN[2]);
			for (let k = 0; k < 6; k++) {
				const c = Math.cos((k / 6) * TAU);
				const s = Math.sin((k / 6) * TAU);
				put(b + 1 + k, cx + (c * E1[0] + s * E2[0]) * rr0, cy + (c * E1[1] + s * E2[1]) * rr0, cz + (c * E1[2] + s * E2[2]) * rr0, FN[0], FN[1], FN[2]);
			}
		}
		touched(oT, oT + F.traceDots * vT);
	}

	function drawRangeNow() {
		let last = -1;
		for (let s = 0; s < nNet; s++) if (ntOn[s]) last = s;
		g.setDrawRange(0, iNet + (last + 1) * netIdx);
	}

	const api = {
		group,
		mesh,
		factorAt,
		/** Anchor i at (x, y, z) of the frame; state 'idle' by default. */
		setAnchor(i, x, y, z, state = 'idle') {
			if (i < 0 || i >= F.anchors) return;
			aPos[3 * i] = x;
			aPos[3 * i + 1] = y;
			aPos[3 * i + 2] = z;
			aState[i] = ANCHOR_STATE[state] === undefined ? 1 : ANCHOR_STATE[state];
			if (i >= nAnchors) nAnchors = i + 1;
			writeAnchor(i);
		},
		/** 'hidden' | 'idle' | 'near' (the snap) | 'start' (a drag began here). */
		setAnchorState(i, state) {
			const s = ANCHOR_STATE[state] === undefined ? 1 : ANCHOR_STATE[state];
			if (i < 0 || i >= nAnchors || aState[i] === s) return;
			aState[i] = s;
			writeAnchor(i);
		},
		/** All anchor marks on (idle) or off (the scene's: off once a stage ends). */
		showAnchors(on) {
			for (let i = 0; i < nAnchors; i++) api.setAnchorState(i, on ? 'idle' : 'hidden');
		},
		anchorAt: (i, out = [0, 0, 0]) => ((out[0] = aPos[3 * i]), (out[1] = aPos[3 * i + 1]), (out[2] = aPos[3 * i + 2]), out),
		/**
		 * Hand thread i from a to b (frame units), formed to the share `form`
		 * 0..1 from a (quantised to 60 steps: an unchanged step writes
		 * nothing). A new a / b re-lays the bow (seeded, slightly curved).
		 */
		setThread(i, ax, ay, az, bx, by, bz, form = 1) {
			if (i < 0 || i >= F.threads) return;
			const o0 = 10 * i;
			const k = formQ(form);
			const same = th[o0] === ax && th[o0 + 1] === ay && th[o0 + 2] === az && th[o0 + 3] === bx && th[o0 + 4] === by && th[o0 + 5] === bz;
			if (same && th[o0 + 9] === k) return;
			if (!same) {
				th[o0] = ax;
				th[o0 + 1] = ay;
				th[o0 + 2] = az;
				th[o0 + 3] = bx;
				th[o0 + 4] = by;
				th[o0 + 5] = bz;
				setBow(th, o0, F.sag, hash(seed * 13 + i + 1));
			}
			th[o0 + 9] = k;
			writeTube(th, o0, oH + i * vH, F.threadSegs, rT, k);
		},
		/** Grow (or shrink) thread i along its laid curve. */
		setThreadForm(i, form) {
			if (i < 0 || i >= F.threads) return;
			const k = formQ(form);
			if (th[10 * i + 9] === k) return;
			th[10 * i + 9] = k;
			writeTube(th, 10 * i, oH + i * vH, F.threadSegs, rT, k);
		},
		clearThread(i) {
			api.setThreadForm(i, 0);
		},
		/** A point of thread i at t 0..1 (an anchor on an existing thread). */
		pointOnThread: (i, t, out = [0, 0, 0]) => curveAt(th, 10 * i, clamp01(t), out),
		/**
		 * After stage s (1..3): lays its net. Every junction joins three
		 * points: on one of this stage's threads, on another thread (or an
		 * anchor) and on the nearest anchor or a third thread; its middle a
		 * little into the clot. Call once the stage's threads are formed;
		 * then setNetGrow(s, 0..1). Returns the strands laid.
		 */
		weave(stage) {
			const st = Math.max(1, Math.min(F.stages, stage | 0));
			const formed = [];
			for (let t = 0; t < F.threads; t++) if (th[10 * t + 9] > 0.99) formed.push(t);
			if (!formed.length && nAnchors < 3) return 0;
			const mine = formed.filter((t) => t === 2 * st - 2 || t === 2 * st - 1);
			const a3 = [0, 0, 0];
			const pts = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
			const q = [0, 0, 0];
			const d2 = (u, v) => (u[0] - v[0]) ** 2 + (u[1] - v[1]) ** 2 + (u[2] - v[2]) ** 2;
			// the point nearest `to` on the formed threads (not in `skip`) and,
			// if `anchors`, the anchors; a little jitter by `j` so junctions
			// differ. Strands stay LOCAL: a far pick would draw a long strand
			// across the clot (and over the cap beside it).
			const nearest = (to, skip, anchors, j, out) => {
				let bd = Infinity;
				let got = -2;
				for (const t of formed) {
					if (skip.includes(t)) continue;
					for (let k = 0; k <= 8; k++) {
						curveAt(th, 10 * t, 0.1 + 0.1 * k, q);
						const d = d2(q, to) * (1 + 0.3 * hash(j + t * 13 + k));
						if (d < bd) {
							bd = d;
							got = t;
							out[0] = q[0];
							out[1] = q[1];
							out[2] = q[2];
						}
					}
				}
				if (anchors) {
					for (let i = 0; i < nAnchors; i++) {
						api.anchorAt(i, q);
						const d = d2(q, to) * (1 + 0.3 * hash(j + 101 + i));
						if (d < bd) {
							bd = d;
							got = -1;
							out[0] = q[0];
							out[1] = q[1];
							out[2] = q[2];
						}
					}
				}
				return got;
			};
			for (let m = 0; m < F.perStage; m++) {
				const h = (n) => hash(seed * 97 + st * 31 + m * 7 + n);
				const pick = (list, n) => list[Math.floor(h(n) * list.length) % list.length];
				// first: a point on one of this stage's threads
				const A = mine.length ? pick(mine, 1) : formed.length ? pick(formed, 1) : -1;
				if (A >= 0) curveAt(th, 10 * A, 0.15 + 0.7 * h(3), pts[0]);
				else api.anchorAt(Math.floor(h(3) * nAnchors), pts[0]);
				// second: the nearest other thread (its partner where they cross),
				// else the nearest anchor
				const B = nearest(pts[0], [A], formed.length < 2, seed * 7 + st * 53 + m * 11, pts[1]);
				if (B === -2) api.anchorAt((Math.floor(h(4) * nAnchors) + 1) % Math.max(1, nAnchors), pts[1]);
				// third: the nearest anchor or a third thread to the two's middle;
				// too far (over 1.2 x the span) -> another point on the first
				const span = Math.sqrt(d2(pts[0], pts[1]));
				for (let k = 0; k < 3; k++) q[k] = (pts[0][k] + pts[1][k]) / 2;
				const mid = [q[0], q[1], q[2]];
				const C = nearest(mid, [A, B], true, seed * 5 + st * 71 + m * 17, pts[2]);
				if (C === -2 || Math.sqrt(d2(pts[2], mid)) > 1.2 * span) {
					if (A >= 0) curveAt(th, 10 * A, h(7) < 0.5 ? 0.08 + 0.1 * h(9) : 0.82 + 0.1 * h(9), pts[2]);
					else for (let k = 0; k < 3; k++) pts[2][k] = mid[k];
				}
				// the junction: the three's middle, towards the first point (so
				// the three arms differ in length); in the face, never into it
				for (let k = 0; k < 3; k++) a3[k] = (pts[0][k] * 1.3 + pts[1][k] + pts[2][k] * 0.7) / 3;
				for (let k = 0; k < 3; k++) {
					const s = ((st - 1) * F.perStage + m) * 3 + k;
					const o0 = 10 * s;
					nt[o0] = a3[0];
					nt[o0 + 1] = a3[1];
					nt[o0 + 2] = a3[2];
					nt[o0 + 3] = pts[k][0];
					nt[o0 + 4] = pts[k][1];
					nt[o0 + 5] = pts[k][2];
					setBow(nt, o0, F.netSag, h(20 + k));
					nt[o0 + 9] = -1;
					ntOn[s] = 1;
				}
			}
			woven = Math.max(woven, st);
			drawRangeNow();
			api.setNetGrow(st, 0);
			return F.perStage * 3;
		},
		/** Grow stage s's net 0..1 (each junction's three arms from its middle). */
		setNetGrow(stage, k) {
			const st = Math.max(1, Math.min(F.stages, stage | 0));
			const q = formQ(k);
			for (let m = 0; m < F.perStage * 3; m++) {
				const s = (st - 1) * F.perStage * 3 + m;
				if (!ntOn[s] || nt[10 * s + 9] === q) continue;
				nt[10 * s + 9] = q;
				writeTube(nt, 10 * s, oN + s * vN, F.netSegs, rN, q);
			}
		},
		/** The hand's trace from a to b; level 1 drawn, 0 gone. */
		setTrace(ax, ay, az, bx, by, bz, level = 1) {
			const q = Math.round(clamp01(level) * 20) / 20;
			if (q === 0 && traceShown === 0) return;
			traceShown = q;
			writeTrace(ax, ay, az, bx, by, bz, q);
		},
		clearTrace() {
			if (traceShown === 0) return;
			traceShown = 0;
			fold(oT, oT + F.traceDots * vT);
		},
		/** Everything off (a new beat). */
		reset() {
			for (let i = 0; i < F.threads; i++) api.clearThread(i);
			for (let s = 0; s < nNet; s++) {
				if (!ntOn[s]) continue;
				nt[10 * s + 9] = 0;
				writeTube(nt, 10 * s, oN + s * vN, F.netSegs, rN, 0);
				ntOn[s] = 0;
			}
			woven = 0;
			drawRangeNow();
			api.showAnchors(false);
			api.clearTrace();
		},
		stats: () => {
			let threads = 0;
			for (let t = 0; t < F.threads; t++) if (th[10 * t + 9] > 0) threads++;
			const net = ntOn.reduce((a, v) => a + v, 0);
			return {
				triangles: g.drawRange.count === Infinity ? idx.length / 3 : Math.min(idx.length, g.drawRange.count) / 3,
				draws: 1,
				vertices: nV,
				bytesFull: nV * 24,
				anchors: nAnchors,
				threads,
				netStrands: net,
				stagesWoven: woven,
				threadMm: +(2 * rT * unit * 1000).toFixed(2),
				netMm: +(2 * rN * unit * 1000).toFixed(2),
				kfAt145: factorAt(145),
			};
		},
	};
	// everything starts folded at the origin
	fold(0, nV);
	drawRangeNow();
	return api;
}

/**
 * Red cells the flow brings into the net (H7+, bio 2.2: 3 / 5 / 8 after the
 * stages, mostly on the up- and downstream faces; the part over the tear
 * stays pale: WHERE is the sim's). The cell family's red cell, whole and
 * disc-shaped (tightening F-111 not shown); ONE InstancedMesh, `count` =
 * shown. Default lod 'medium' (the Evans-Fung lathe, 80 triangles: the
 * held cells sit at hand distance where the 12-triangle low disc shows its
 * hexagon); 'low' shares the section flow's program.
 * @param {{ capacity?: number, unit?: number, diameterM?: number, lod?: 'medium'|'low', material?: THREE.Material }} [o]
 *   unit       room metres per frame unit (as createFibrinWeb)
 *   diameterM  drawn diameter in the room (default 13.5 mm: the section's
 *              model red cell, MODEL_DRAWN_RED_M of src/sim/params.js)
 *   material   the scene's red-cell material (e.g. the section story's own
 *              `createCutawayCellMaterials().rbc` WITHOUT its flow hook);
 *              default a new one of the same recipe
 * @returns {{ group, mesh, setCell, setCount, stats }}
 *   setCell(i, x, y, z, nx, ny, nz, spin)  centre and the disc's axis (its
 *              face normal; 'caught' discs lie along the clot's surface:
 *              pass the surface normal), spin about the axis (rad)
 *   setCount(n)  the first n are drawn
 */
export function createHeldRedCells(o = {}) {
	const cap = Math.max(1, o.capacity | 0 || 16);
	const unit = o.unit > 0 ? o.unit : 1;
	const dm = o.diameterM > 0 ? o.diameterM : 0.0135;
	const lod = o.lod === 'low' ? 'low' : 'medium';
	const material = o.material || createCellMaterial({ kind: 'rbc', lod, nearFade: true, nearFadeRange: [-1, -2], redden: [0, 1, 0] });
	const mesh = createCellMesh({ kind: 'rbc', lod, capacity: cap, material, name: 'Hands_Fibrin_RedCells', salt: 13 });
	// size by the per-instance variation's x (the motion contract: no
	// scale in the instance matrix), times the cell family's own spread
	const bv = mesh.geometry.attributes.aBioVar;
	const k = dm / unit / SIZES.rbcDiameter;
	for (let i = 0; i < cap; i++) bv.array[4 * i] *= k;
	bv.needsUpdate = true;
	mesh.count = 0;
	mesh.userData.exaggeration = ['enlarged'];
	mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
	const group = new THREE.Group();
	group.name = 'Hands_HeldRedCells';
	group.add(mesh);
	const m4 = new THREE.Matrix4();
	const q = new THREE.Quaternion();
	const qs = new THREE.Quaternion();
	const v = new THREE.Vector3();
	const n = new THREE.Vector3();
	const one = new THREE.Vector3(1, 1, 1);
	const Y = new THREE.Vector3(0, 1, 0);
	return {
		group,
		mesh,
		setCell(i, x, y, z, nx = 0, ny = 1, nz = 0, spin = 0) {
			if (i < 0 || i >= cap) return;
			n.set(nx, ny, nz).normalize();
			q.setFromUnitVectors(Y, n);
			qs.setFromAxisAngle(Y, spin);
			q.multiply(qs);
			m4.compose(v.set(x, y, z), q, one);
			mesh.setMatrixAt(i, m4);
			mesh.instanceMatrix.needsUpdate = true;
		},
		setCount(c) {
			mesh.count = Math.max(0, Math.min(cap, c | 0));
			mesh.visible = mesh.count > 0;
		},
		stats: () => ({ triangles: mesh.userData.trianglesPerInstance * mesh.count, draws: mesh.count ? 1 : 0, capacity: cap, shown: mesh.count, lod, diameterMm: dm * 1000 }),
	};
}

/* ------------------------------------------------------------------ */
/* H4. The puffer, the place rings and the release dots                 */
/* ------------------------------------------------------------------ */

let particleMat = null;
/** The close-up particles' own material (one instance for the kit). */
function goldMaterial() {
	if (!particleMat) particleMat = createParticleMaterial();
	return particleMat;
}
let dotGeo = null;
function unitDot() {
	if (!dotGeo) {
		dotGeo = new THREE.IcosahedronGeometry(1, 1);
		dotGeo.deleteAttribute('uv');
		dotGeo.deleteAttribute('normal');
		dotGeo.name = 'Hands_GoldDot_Geometry';
	}
	return dotGeo;
}

/** The puffer (m): `dots` gold dots of radius `dotR` in the open cage. */
export const PUFFER = Object.freeze({ dots: 10, dotR: 0.0032, length: 0.163, cageR: 0.0118 });

/**
 * The researcher's puffer (H4): held like a pen, the nozzle forward. A
 * Lagoon squeeze bulb at the back, a Glove grip sleeve, an OPEN cage of five
 * steel rods between two Accent Deep collars holding the puff of ten gold
 * dots (seen between the rods; the dots are the close-up particles' own
 * look), a steel nozzle. The dots stand for the cholesterol-carrying
 * particles always in the blood (RELS.note.2), enlarged, each for very many
 * (NOTE.note.5, NOTE.note.14). It never looks like a syringe with a needle:
 * the nozzle is blunt.
 * @returns {{ group, grip, nozzle, anchors, dots, setFull, setSqueeze, stats }}
 *   group   `Hands_Puffer` (tool frame: -Z forward to the nozzle, +Y up);
 *           163 mm long, 32 mm across the bulb
 *   grip    Object3D `grip` in the sleeve (`seatIn(puffer, glove.anchors.hold)`
 *           or the pinch)
 *   nozzle  Object3D `nozzle` at the tip: where the puff leaves
 *   setFull(on)    the ten dots in the cage (true) or the cage empty
 *   setSqueeze(0..1) the bulb pressed (at the let-go the scene runs 1 -> 0)
 */
export function createPuffer() {
	const K = PUFFER;
	const mat = handsKitMaterials().world;
	const bd = createBuilder();
	const o = [0, 0, 0];
	lathe(bd.paint('steel'), o, 'z', [[-0.0785, 0], [-0.0782, 0.0016], [-0.0765, 0.0024], [-0.06, 0.004], [-0.056, 0.0062]], 10);
	bd.smooth();
	lathe(bd.paint('accent'), o, 'z', [[-0.0565, 0.006], [-0.055, 0.0128], [-0.047, 0.0132], [-0.045, 0.0105]], 16);
	bd.smooth([0, 0, -0.051]);
	for (let k = 0; k < 5; k++) {
		const a = (k / 5) * TAU + Math.PI / 2;
		rod(bd, Math.cos(a) * K.cageR, Math.sin(a) * K.cageR, -0.0465, 0.0095, 0.0011, 6, 'steel');
	}
	lathe(bd.paint('accent'), o, 'z', [[0.008, 0.0105], [0.01, 0.0132], [0.018, 0.0128], [0.0195, 0.0112]], 16);
	bd.smooth([0, 0, 0.014]);
	lathe(bd.paint('glove'), o, 'z', [[0.019, 0.0112], [0.03, 0.0104], [0.042, 0.0108], [0.052, 0.0114]], 14);
	bd.smooth([0, 0, 0.035]);
	const group = new THREE.Group();
	group.name = 'Hands_Puffer';
	group.userData.exaggeration = ['model'];
	const body = part('Hands_Puffer_Body', bd.geometry('Hands_Puffer_Body_Geometry'), mat, group);
	const bb = createBuilder();
	lathe(bb.paint('lagoon'), o, 'z', [[0, 0.0112], [0.006, 0.0135], [0.016, 0.0158], [0.026, 0.0155], [0.0335, 0.0128], [0.0385, 0.0082], [0.0405, 0.0035], [0.041, 0]], 16);
	bb.smooth([0, 0, 0.02]);
	const bulb = part('Hands_Puffer_Bulb', bb.geometry('Hands_Puffer_Bulb_Geometry'), mat, group);
	bulb.position.z = 0.051;
	// the puff: ten dots in a loose cluster inside the cage (fixed places)
	const dots = new THREE.InstancedMesh(unitDot(), goldMaterial(), K.dots);
	dots.name = 'Hands_Puffer_Dots';
	dots.userData.exaggeration = ['enlarged', 'many-per-dot'];
	const m4 = new THREE.Matrix4();
	for (let i = 0; i < K.dots; i++) {
		const a = i * 2.39996;
		const r = 0.0052 * Math.sqrt((i + 0.5) / K.dots);
		const z = -0.039 + (0.042 * (i + 0.5)) / K.dots;
		const s = K.dotR * (0.92 + 0.16 * hash(i + 5));
		m4.makeScale(s, s, s).setPosition(Math.cos(a) * r, Math.sin(a) * r, z);
		dots.setMatrixAt(i, m4);
	}
	dots.computeBoundingSphere();
	group.add(dots);
	const grip = anchor('grip', group, 0, 0, 0.035);
	const nozzle = anchor('nozzle', group, 0, 0, -0.0785);
	let full = null;
	let sq = -1;
	const api = {
		group,
		grip,
		nozzle,
		anchors: { grip, nozzle },
		dots,
		setFull(on) {
			if (full === !!on) return;
			full = !!on;
			dots.count = full ? K.dots : 0;
			dots.visible = full;
		},
		setSqueeze(v) {
			const k = Math.round(clamp01(v) * 20) / 20;
			if (k === sq) return;
			sq = k;
			bulb.scale.set(1 + 0.12 * k, 1 + 0.12 * k, 1 - 0.28 * k);
		},
		stats: () => ({ triangles: tris(body.geometry) + tris(bulb.geometry) + (full ? K.dots * 80 : 0), draws: 2 + (full ? 1 : 0), lengthM: K.length, dotMm: 2 * K.dotR * 1000 }),
	};
	api.setFull(true);
	api.setSqueeze(0);
	return api;
}

/**
 * The two place rings of H4 on the close-up's lining, on its blood side
 * (P1 beside the patch, P2 the patch: V6 3.1), and the guess pin. Flat in
 * the lining's plane (XZ, normal +Y), a hair above it. Accent Deep:
 *   'idle'   a dashed ring (16 dashes): where a release can go
 *   'aimed'  the dashed ring plus a solid thicker ring inside it (the aimed
 *            place: a shape added, not a colour change)
 *   'hidden'
 * The pin (the guess, unscored): a steel stem with a Lagoon head standing on
 * the lining in a ring's middle; it stays until the scene removes it.
 * @param {{ rx?: number, rz?: number, lift?: number, pinM?: number }} [o]
 *   rx, rz  a ring's half axes along the flow and across (close-up metres;
 *           default 0.075 x 0.05, about 25 x 17 um at M 3,000)
 * @returns {{ group, rings, pin, setPlace, setRing, setPin, stats }}
 *   group `Hands_PlaceRings` (add it to the close-up's frame: y 0 = the
 *   lining's surface); rings[k] meshes `Hands_PlaceRing_P1` / `_P2`
 */
export function createPlaceRings(o = {}) {
	const rx = o.rx > 0 ? o.rx : 0.075;
	const rz = o.rz > 0 ? o.rz : 0.05;
	const lift = o.lift > 0 ? o.lift : 0.0015;
	const pinH = o.pinM > 0 ? o.pinM : 0.04;
	const mat = handsKitMaterials().world;
	const group = new THREE.Group();
	group.name = 'Hands_PlaceRings';
	const UP = [0, 1, 0];
	const ell = (k, a, s) => [Math.cos(a) * rx * s, lift, -Math.sin(a) * rz * s];
	const rings = [];
	const counts = [];
	for (let k = 0; k < 2; k++) {
		const bd = createBuilder();
		bd.paint('accent');
		const dashes = 16;
		for (let d = 0; d < dashes; d++) {
			const a0 = ((d + 0.15) / dashes) * TAU;
			const a1 = ((d + 0.85) / dashes) * TAU;
			const outer = [];
			const inner = [];
			for (let q = 0; q <= 3; q++) {
				const a = a0 + ((a1 - a0) * q) / 3;
				outer.push(ell(k, a, 1));
				inner.push(ell(k, a, 0.93));
			}
			const base = bd.count();
			for (let q = 0; q <= 3; q++) {
				bd.vert(...outer[q]);
				bd.N.splice(bd.N.length - 3, 3, ...UP);
				bd.vert(...inner[q]);
				bd.N.splice(bd.N.length - 3, 3, ...UP);
			}
			for (let q = 0; q < 3; q++) {
				const o0 = base + 2 * q;
				bd.I.push(o0, o0 + 2, o0 + 3, o0, o0 + 3, o0 + 1);
			}
		}
		const nIdle = bd.I.length;
		const outer = [];
		const inner = [];
		for (let q = 0; q < 40; q++) {
			const a = (q / 40) * TAU;
			outer.push(ell(k, a, 0.86));
			inner.push(ell(k, a, 0.74));
		}
		const base = bd.count();
		bd.paint('accent');
		for (let q = 0; q < 40; q++) {
			bd.vert(...outer[q]);
			bd.N.splice(bd.N.length - 3, 3, ...UP);
			bd.vert(...inner[q]);
			bd.N.splice(bd.N.length - 3, 3, ...UP);
		}
		for (let q = 0; q < 40; q++) {
			const o0 = base + 2 * q;
			const o1 = base + 2 * ((q + 1) % 40);
			bd.I.push(o0, o1, o1 + 1, o0, o1 + 1, o0 + 1);
		}
		const mesh = part(`Hands_PlaceRing_P${k + 1}`, bd.geometry(`Hands_PlaceRing_P${k + 1}_Geometry`), mat, group);
		counts.push([nIdle, bd.I.length]);
		rings.push(mesh);
	}
	const pb = createBuilder();
	lathe(pb.paint('accent'), [0, 0, 0], 'y', [[0, 0.007], [0.0012, 0.007], [0.002, 0.0035], [0.0022, 0]], 12);
	pb.smooth([0, -0.01, 0]);
	lathe(pb.paint('steel'), [0, 0, 0], 'y', [[0.0015, 0.0013], [pinH - 0.006, 0.0013]], 8);
	pb.smooth([0, pinH / 2, 0]);
	lathe(pb.paint('lagoon'), [0, 0, 0], 'y', [[pinH - 0.0085, 0], [pinH - 0.0078, 0.0035], [pinH - 0.005, 0.0058], [pinH - 0.0015, 0.0062], [pinH + 0.0022, 0.0048], [pinH + 0.0045, 0.0022], [pinH + 0.0052, 0]], 12);
	pb.smooth([0, pinH - 0.0015, 0]);
	const pin = part('Hands_PlaceRings_Pin', pb.geometry('Hands_PlaceRings_Pin_Geometry'), mat, group);
	pin.visible = false;
	const state = ['idle', 'idle'];
	let pinAt = -1;
	const api = {
		group,
		rings,
		pin,
		/** Ring k (0 = P1, 1 = P2) centred at (x, z) on the lining. */
		setPlace(k, x, z) {
			if (!rings[k]) return;
			rings[k].position.set(x, 0, z);
			if (pinAt === k) pin.position.set(x, 0, z);
		},
		/** @param {number} k @param {'idle'|'aimed'|'hidden'} s */
		setRing(k, s) {
			if (!rings[k]) return;
			state[k] = s === 'aimed' || s === 'hidden' ? s : 'idle';
			rings[k].visible = state[k] !== 'hidden';
			rings[k].geometry.setDrawRange(0, state[k] === 'aimed' ? counts[k][1] : counts[k][0]);
		},
		/** The guess pin in ring k (-1: none). */
		setPin(k) {
			pinAt = rings[k] ? k : -1;
			pin.visible = pinAt >= 0;
			if (pinAt >= 0) pin.position.copy(rings[k].position);
		},
		stats: () => ({ triangles: rings.reduce((a, m, k) => a + (m.visible ? (state[k] === 'aimed' ? counts[k][1] : counts[k][0]) / 3 : 0), 0) + (pin.visible ? tris(pin.geometry) : 0), draws: rings.filter((m) => m.visible).length + (pin.visible ? 1 : 0), ringM: [rx, rz], pinM: pinH, state: state.slice(), pin: pinAt }),
	};
	api.setRing(0, 'idle');
	api.setRing(1, 'idle');
	return api;
}

/** Release dot states (the sim's fates: V6 3.1, bio 2.1). */
export const RELEASE_DOT = Object.freeze({ hidden: 0, blood: 1, crossing: 2, stayed: 3, left: 4 });

/**
 * The puff's dots in the far close-up (H4): gold dots of the close-up
 * particles' own look (ONE InstancedMesh) and, round a dot that STAYED in
 * the wall, one thin Accent Deep ring (a batch, ONE draw): which stayed is
 * then seen by shape, never by colour, and never counted in writing (bio
 * 2.1: counts SEEN as dots). Paths and fates (2 / 1 / 1 and 5 / 1 / 4,
 * fixed) are the sim's; this only draws.
 *   blood     a dot in the channel, carried with the flow
 *   crossing  a dot on its way THROUGH a lining cell: drawn at most
 *             `maxCrossM` across (0.6 of the drawn lining, F-217 (3))
 *   stayed    held in the wall: the dot and its ring
 *   left      out of the wall again: a plain dot (carried away)
 * @param {{ capacity?: number, radius?: number, maxCrossM?: number, closeUp?: object }} [o]
 *   closeUp  createWallCloseUp(): the group goes in `anchors.particles`,
 *            radius and maxCrossM from its zones (default: diameter =
 *            zones.maxParticleM, 7.2 mm at M 3,000)
 * @returns {{ group, dots, rings, setDot, clear, stats }}
 *   setDot(i, x, y, z, state)  close-up metres; state a name or a number
 */
export function createReleaseDots(o = {}) {
	const cap = Math.max(1, Math.min(32, o.capacity | 0 || 20));
	const zones = o.closeUp ? o.closeUp.zones : null;
	const maxCross = o.maxCrossM > 0 ? o.maxCrossM : zones ? zones.maxParticleM : 0.0072;
	const R = o.radius > 0 ? o.radius : maxCross / 2;
	const group = new THREE.Group();
	group.name = 'Hands_ReleaseDots';
	group.userData.exaggeration = ['enlarged', 'many-per-dot'];
	const dots = new THREE.InstancedMesh(unitDot(), goldMaterial(), cap);
	dots.name = 'Hands_Release_Dots';
	dots.frustumCulled = false;
	dots.renderOrder = 45;
	dots.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
	dots.count = 0;
	dots.userData.exaggeration = ['enlarged', 'many-per-dot'];
	group.add(dots);
	// the rings: 12 quads each, facing +Z (the cut face), folded when unused
	const RV = 24;
	const pos = new Float32Array(3 * RV * cap);
	const nrm = new Float32Array(3 * RV * cap);
	const uvs = new Float32Array(2 * RV * cap);
	const [su, sv] = swatchUV('accent');
	const idx = [];
	for (let i = 0; i < cap; i++)
		for (let k = 0; k < 12; k++) {
			const b = i * RV;
			const o0 = b + 2 * k;
			const o1 = b + 2 * ((k + 1) % 12);
			idx.push(o0, o1, o1 + 1, o0, o1 + 1, o0 + 1);
		}
	for (let v = 0; v < RV * cap; v++) {
		nrm[3 * v + 2] = 1;
		uvs[2 * v] = su;
		uvs[2 * v + 1] = sv;
	}
	const rg = new THREE.BufferGeometry();
	const RP = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage);
	rg.setAttribute('position', RP);
	rg.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
	rg.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
	rg.setIndex(idx);
	rg.name = 'Hands_Release_Rings_Geometry';
	const rings = part('Hands_Release_Rings', rg, handsKitMaterials().world, group);
	rings.frustumCulled = false;
	rings.visible = false;
	const st = new Uint8Array(cap);
	const at = new Float32Array(3 * cap).fill(NaN);
	const m4 = new THREE.Matrix4();
	let ringsOn = 0;
	function ring(i, x, y, z, on) {
		const b = i * RV;
		const r1 = on ? 2.1 * R : 0;
		const r0 = on ? 1.7 * R : 0;
		for (let k = 0; k < 12; k++) {
			const c = Math.cos((k / 12) * TAU);
			const s = Math.sin((k / 12) * TAU);
			pos[3 * (b + 2 * k)] = x + c * r1;
			pos[3 * (b + 2 * k) + 1] = y + s * r1;
			pos[3 * (b + 2 * k) + 2] = z + R * 1.1;
			pos[3 * (b + 2 * k + 1)] = x + c * r0;
			pos[3 * (b + 2 * k + 1) + 1] = y + s * r0;
			pos[3 * (b + 2 * k + 1) + 2] = z + R * 1.1;
		}
		touchRing(b, b + RV);
	}
	const touchRing = rangeWriter(rings, [RP]);
	const api = {
		group,
		dots,
		rings,
		radius: R,
		setDot(i, x, y, z, state) {
			if (i < 0 || i >= cap) return;
			const s = typeof state === 'string' ? RELEASE_DOT[state] || 0 : state | 0;
			const r = s === 0 ? 0 : s === RELEASE_DOT.crossing ? Math.min(R, maxCross / 2) : R;
			m4.makeScale(r, r, r).setPosition(x, y, z);
			dots.setMatrixAt(i, m4);
			dots.instanceMatrix.needsUpdate = true;
			const was = st[i] === RELEASE_DOT.stayed;
			const is = s === RELEASE_DOT.stayed;
			st[i] = s;
			// a ring is rewritten only when it comes, goes or moves
			if (is !== was || (is && (at[3 * i] !== x || at[3 * i + 1] !== y || at[3 * i + 2] !== z))) ring(i, x, y, z, is);
			at[3 * i] = x;
			at[3 * i + 1] = y;
			at[3 * i + 2] = z;
			ringsOn += (is ? 1 : 0) - (was ? 1 : 0);
			rings.visible = ringsOn > 0;
			let n = 0;
			for (let j = 0; j < cap; j++) if (st[j]) n = j + 1;
			dots.count = n;
			dots.visible = n > 0;
		},
		clear() {
			for (let i = 0; i < cap; i++) if (st[i]) api.setDot(i, 0, 0, 0, 0);
		},
		stats: () => ({ triangles: dots.count * 80 + ringsOn * 24, draws: (dots.count ? 1 : 0) + (ringsOn ? 1 : 0), capacity: cap, dotMm: +(2 * R * 1000).toFixed(2), crossMm: +(maxCross * 1000).toFixed(2), stayed: ringsOn }),
	};
	if (o.closeUp) o.closeUp.anchors.particles.add(group);
	return api;
}

/* ------------------------------------------------------------------ */
/* H2. The flow card, its token and the log pictograms                  */
/* ------------------------------------------------------------------ */

/**
 * The flow card (m; card frame: face +Z, x = the flow's direction, y up
 * from the wall). The channel drawn from `wallY` (the lining's top) to
 * `midY` (the dashed middle line); arrows start at `x0`, the longest is
 * `maxL`; `heights` = the arrows' places as shares of the half-channel from
 * the wall (0) to the middle (1). Slots: the three answers S1-08.ans.1-3.
 */
export const FLOW_CARD = Object.freeze({
	w: 0.24,
	h: 0.15,
	x0: -0.104,
	x1: 0.02,
	wallY: -0.05,
	midY: 0.045,
	maxL: 0.112,
	heights: Object.freeze([0.1, 0.3, 0.5, 0.7, 0.9]),
	slotX: 0.078,
	slotY: Object.freeze({ wall: -0.045, same: -0.0025, middle: 0.04 }),
	slotSize: 0.042,
	label: Object.freeze([-0.072, 0.062, 0.062, 0.016]),
});
const SLOT_KEYS = Object.freeze(['wall', 'middle', 'same']);

/** F-049's profile over the half-channel: u / u(middle) at a share s from
 *  the wall (0 at the wall, 1 in the middle, rising steadily: a parabola). */
export function flowCardProfile(s) {
	const t = 1 - clamp01(s);
	return 1 - t * t;
}

/**
 * The prediction card on the pod's tray (H2-01, bio BQ-A1): a side view of
 * HALF the channel (the lining strip below, a dashed middle line above),
 * five arrows that grow to F-049's profile (zero at the wall, longest in
 * the middle; a thin envelope curve through their tips down to the wall),
 * a small pod mark at the wall end (bio: the pod rode about 11 um from a
 * 1.5 mm half-channel's wall), three snap SLOTS in a column on the right
 * (at the wall; in the middle; '=' the same everywhere, with an '=' glyph),
 * and a blank plate for the «Загвар» label (the lesson writes it; the kit
 * draws no text). No number, no unit, no pulse, no whirl.
 * @param {{ profile?: number[] }} [o] profile: the arrows' lengths as
 *   shares (the sim's `profileArrows(5, out)`); default flowCardProfile
 * @returns {{ group, slots, label, anchors, setGrow, setProfile, setSlotMarks, setRinged, profile, stats }}
 *   group   `Hands_Ride_FlowCard` (face +Z, origin at the back's middle;
 *           240 x 150 mm, 4 mm thick)
 *   slots   { wall, middle, same }: Object3D `slot_wall` etc. at a seated
 *           token's centre (the token's +Z = the card's +Z)
 *   label   Object3D `label` in the blank plate (62 x 16 mm)
 *   setGrow(0..1)  the arrows from nothing to the true profile (the scene
 *           runs it over 3 s; RC-11: at most 5 degrees a second at the tray)
 *   setSlotMarks(key | null)  corner marks round the slot a held token
 *           would snap into
 *   setRinged(key | null)     the student's answer ringed (a thicker
 *           outline; not a "right" or "wrong" mark: no colour meaning)
 */
export function createFlowCard(o = {}) {
	const C = FLOW_CARD;
	const mat = handsKitMaterials().world;
	const prof = C.heights.map((s, i) => (o.profile && Number.isFinite(o.profile[i]) ? clamp01(o.profile[i]) : flowCardProfile(s)));
	const zf = 0.0041;
	const bd = createBuilder();
	slab(bd, C.w, C.h, 0.012, 0, 0.004, 'accent');
	bd.paint('card').flat(rr(C.w - 0.008, C.h - 0.008, 0.009, zf), ...DIAL_N);
	// the lining strip with a row of flat, lined-up cells (F-035: long, along the flow)
	bd.paint('slate').flat([[C.x0, C.wallY - 0.011, zf + 0.0001], [C.x1, C.wallY - 0.011, zf + 0.0001], [C.x1, C.wallY, zf + 0.0001], [C.x0, C.wallY, zf + 0.0001]], ...DIAL_N);
	for (let k = 0; k < 6; k++) {
		const cx = C.x0 + 0.011 + k * 0.0205;
		bd.paint('raised').flat(rr(0.0185, 0.0042, 0.002, zf + 0.0002, cx, C.wallY - 0.0026), ...DIAL_N);
		bd.paint('slate').flat(rr(0.005, 0.0022, 0.001, zf + 0.0003, cx, C.wallY - 0.0024), ...DIAL_N);
	}
	// the dashed middle line
	bd.paint('ink');
	for (let x = C.x0; x < C.x1 - 0.002; x += 0.009) stroke(bd, x, C.midY, Math.min(x + 0.005, C.x1), C.midY, 0.0007, zf + 0.0001);
	// the pod mark: a small capsule at the wall end
	bd.paint('ink').flat(rr(0.012, 0.0055, 0.0027, zf + 0.0002, C.x0 + 0.0075, C.wallY + 0.0034), ...DIAL_N);
	bd.paint('card').flat(rr(0.0085, 0.0028, 0.0013, zf + 0.0003, C.x0 + 0.0075, C.wallY + 0.0034), ...DIAL_N);
	// the slots: dashed outlines; leaders from the channel; the '=' glyph
	const sc = {};
	for (const key of SLOT_KEYS) {
		const cy = C.slotY[key];
		sc[key] = [C.slotX, cy];
		const s = C.slotSize / 2;
		bd.paint('slate');
		const corners = [[-s, -s], [s, -s], [s, s], [-s, s]];
		for (let e = 0; e < 4; e++) {
			const [ax, ay] = corners[e];
			const [bx, by] = corners[(e + 1) % 4];
			for (let q = 0; q < 4; q++) {
				const t0 = (q + 0.2) / 4;
				const t1 = (q + 0.8) / 4;
				stroke(bd, C.slotX + ax + (bx - ax) * t0, cy + ay + (by - ay) * t0, C.slotX + ax + (bx - ax) * t1, cy + ay + (by - ay) * t1, 0.0007, zf + 0.0001);
			}
		}
	}
	bd.paint('slate');
	for (const [key, y] of [['middle', C.midY], ['wall', C.wallY]]) {
		const ty = C.slotY[key];
		for (let x = C.x1 + 0.003; x < C.slotX - C.slotSize / 2 - 0.004; x += 0.006) stroke(bd, x, y + ((ty - y) * (x - C.x1)) / (C.slotX - C.slotSize / 2 - C.x1), x + 0.0025, y + ((ty - y) * (x + 0.0025 - C.x1)) / (C.slotX - C.slotSize / 2 - C.x1), 0.0006, zf + 0.0001);
	}
	bd.paint('ink');
	const ex = C.slotX - C.slotSize / 2 - 0.016;
	stroke(bd, ex, C.slotY.same + 0.003, ex + 0.01, C.slotY.same + 0.003, 0.0011, zf + 0.0001);
	stroke(bd, ex, C.slotY.same - 0.003, ex + 0.01, C.slotY.same - 0.003, 0.0011, zf + 0.0001);
	// the label plate (blank: «Загвар» is the lesson's)
	const [lx, ly, lw, lh] = C.label;
	bd.paint('raised').flat(rr(lw, lh, 0.003, zf + 0.0001, lx, ly), ...DIAL_N);
	const group = new THREE.Group();
	group.name = 'Hands_Ride_FlowCard';
	group.userData.exaggeration = ['model'];
	const card = part('Hands_Ride_FlowCard_Face', bd.geometry('Hands_Ride_FlowCard_Face_Geometry'), mat, group);

	// the dynamic part: five arrows (shaft quad + head triangle), the
	// envelope (12 quads), corner marks and a ring per slot (folded)
	const db = createBuilder();
	const za = zf + 0.0004;
	const ARROW = 7;
	const arrowsFrom = db.count();
	db.paint('accent');
	for (let k = 0; k < C.heights.length; k++) {
		const b = db.count();
		for (let q = 0; q < ARROW; q++) {
			db.vert(0, 0, za);
			db.N.splice(db.N.length - 3, 3, ...DIAL_N);
		}
		db.I.push(b, b + 1, b + 2, b, b + 2, b + 3, b + 4, b + 5, b + 6);
	}
	const ENV = 12;
	const envFrom = db.count();
	db.paint('ink');
	for (let q = 0; q < ENV; q++) {
		const b = db.count();
		for (let v = 0; v < 4; v++) {
			db.vert(0, 0, za - 0.0001);
			db.N.splice(db.N.length - 3, 3, ...DIAL_N);
		}
		db.I.push(b, b + 1, b + 2, b, b + 2, b + 3);
	}
	const ranges = {};
	for (const key of SLOT_KEYS) {
		const [cx, cy] = sc[key];
		const s = C.slotSize / 2 + 0.0025;
		let from = db.count();
		db.paint('lagoon');
		for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
			stroke(db, cx + sx * s, cy + sy * s, cx + sx * (s - 0.009), cy + sy * s, 0.0013, za);
			stroke(db, cx + sx * s, cy + sy * s, cx + sx * s, cy + sy * (s - 0.009), 0.0013, za);
		}
		ranges[`marks_${key}`] = [from, db.count()];
		from = db.count();
		band(db, rr(C.slotSize + 0.012, C.slotSize + 0.012, 0.008, za, cx, cy), rr(C.slotSize + 0.005, C.slotSize + 0.005, 0.006, za, cx, cy), 'accent');
		ranges[`ring_${key}`] = [from, db.count()];
	}
	const dyn = part('Hands_Ride_FlowCard_Arrows', db.geometry('Hands_Ride_FlowCard_Arrows_Geometry'), mat, group);
	dyn.geometry.boundingSphere = card.geometry.boundingSphere;
	const A = dyn.geometry.attributes.position;
	const touchArrows = rangeWriter(dyn, [A]);
	const fold = folds(dyn, ranges, touchArrows);
	const a = A.array;
	const H = C.midY - C.wallY;
	let grow = -1;
	function writeArrows(k) {
		for (let i = 0; i < C.heights.length; i++) {
			const y = C.wallY + C.heights[i] * H;
			const L = C.maxL * prof[i] * k;
			const head = Math.min(0.009, L * 0.6);
			const hw = 0.0052 * Math.min(1, L / 0.012);
			const sw = 0.0016;
			const xs = C.x0 + 0.002;
			const xe = xs + L - head;
			const v = 3 * (arrowsFrom + i * ARROW);
			const set = (q, x, yy) => {
				a[v + 3 * q] = x;
				a[v + 3 * q + 1] = yy;
			};
			set(0, xs, y - sw);
			set(1, xe, y - sw);
			set(2, xe, y + sw);
			set(3, xs, y + sw);
			set(4, xe, y - hw);
			set(5, xs + L, y);
			set(6, xe, y + hw);
		}
		// the envelope through the tips, down to the wall (zero there)
		let px = C.x0 + 0.002;
		let py = C.wallY;
		for (let q = 0; q < ENV; q++) {
			const s1 = (q + 1) / ENV;
			const nx = C.x0 + 0.002 + C.maxL * flowCardProfile(s1) * k;
			const ny = C.wallY + s1 * H;
			const l = Math.hypot(nx - px, ny - py) || 1;
			const w = 0.00045;
			const ox = (-(ny - py) / l) * w;
			const oy = ((nx - px) / l) * w;
			const v = 3 * (envFrom + 4 * q);
			a[v] = px - ox;
			a[v + 1] = py - oy;
			a[v + 3] = nx - ox;
			a[v + 4] = ny - oy;
			a[v + 6] = nx + ox;
			a[v + 7] = ny + oy;
			a[v + 9] = px + ox;
			a[v + 10] = py + oy;
			px = nx;
			py = ny;
		}
		touchArrows(arrowsFrom, envFrom + 4 * ENV);
	}
	const slots = {};
	for (const key of SLOT_KEYS) slots[key] = anchor(`slot_${key}`, group, sc[key][0], sc[key][1], zf + 0.0035);
	const label = anchor('label', group, lx, ly, zf + 0.0002);
	label.userData.sizeM = [lw, lh];
	let marks = null;
	let ringed = null;
	const api = {
		group,
		slots,
		label,
		anchors: { ...Object.fromEntries(SLOT_KEYS.map((k) => [`slot_${k}`, slots[k]])), label },
		profile: prof.slice(),
		setGrow(v) {
			const k = Math.round(clamp01(v) * 60) / 60;
			if (k === grow) return;
			grow = k;
			writeArrows(k);
		},
		setProfile(values) {
			for (let i = 0; i < prof.length; i++) if (Number.isFinite(values[i])) prof[i] = clamp01(values[i]);
			api.profile = prof.slice();
			const g0 = grow;
			grow = -1;
			api.setGrow(g0 < 0 ? 0 : g0);
		},
		setSlotMarks(key) {
			const k = SLOT_KEYS.includes(key) ? key : null;
			if (k === marks) return;
			if (marks) fold(`marks_${marks}`, false);
			marks = k;
			if (k) fold(`marks_${k}`, true);
		},
		setRinged(key) {
			const k = SLOT_KEYS.includes(key) ? key : null;
			if (k === ringed) return;
			if (ringed) fold(`ring_${ringed}`, false);
			ringed = k;
			if (k) fold(`ring_${k}`, true);
		},
		stats: () => ({ triangles: tris(card.geometry) + tris(dyn.geometry), draws: 2, sizeM: [C.w, C.h], grow, marks, ringed, profile: prof.map((p) => +p.toFixed(3)) }),
	};
	api.setGrow(0);
	return api;
}

/** The arrow token (m): a 36 mm chip with an arrow on both faces. */
export const ARROW_TOKEN = Object.freeze({ size: 0.036, thick: 0.007 });

/**
 * The prediction's token (H2 A1): a small Accent Deep chip, Card faces, an
 * Accent Deep arrow pointing along +X (the flow) on both faces. Snaps into
 * the flow card's slots (the scene's snap; the helper of twin-lab).
 * @returns {{ group, mesh, grip, anchors, stats }}
 *   group `Hands_Ride_ArrowToken` (face +Z); grip on its lower edge
 */
export function createArrowToken() {
	const K = ARROW_TOKEN;
	const mat = handsKitMaterials().world;
	const bd = createBuilder();
	const t = K.thick / 2;
	slab(bd, K.size, K.size, 0.007, -t, t, 'accent');
	for (const s of [1, -1]) {
		const z = s * (t + 0.0001);
		const n = s > 0 ? DIAL_N : [0, 0, -1];
		const face = rr(K.size - 0.005, K.size - 0.005, 0.005, z);
		bd.paint('card').flat(s > 0 ? face : face.slice().reverse(), ...n);
		const z2 = s * (t + 0.0002);
		const shaft = [[-0.012, -0.0024, z2], [0.004, -0.0024, z2], [0.004, 0.0024, z2], [-0.012, 0.0024, z2]];
		const head = [[0.002, -0.0078, z2], [0.0125, 0, z2], [0.002, 0.0078, z2]];
		bd.paint('accent').flat(s > 0 ? shaft : shaft.slice().reverse(), ...n);
		bd.flat(s > 0 ? head : head.slice().reverse(), ...n);
	}
	const group = new THREE.Group();
	group.name = 'Hands_Ride_ArrowToken';
	const mesh = part('Hands_Ride_ArrowToken_Chip', bd.geometry('Hands_Ride_ArrowToken_Geometry'), mat, group);
	const grip = anchor('grip', group, 0, -K.size / 2 + 0.004, 0);
	return { group, mesh, grip, anchors: { grip }, stats: () => ({ triangles: tris(mesh.geometry), draws: 1, sizeM: K.size }) };
}

/** The log and progress-row pictograms (canvas; the lesson's card draws
 *  them next to its own words). */
export const LOG_ICONS = Object.freeze(['redCell', 'platelet', 'whiteCell', 'lining', 'predict', 'next']);

/**
 * One log pictogram in an s x s square, in the V4 pictograms' style (ink
 * and Accent Deep strokes, 6 % lines, round ends; never red, yellow /
 * orange or plum in a pictogram: v4-pictures.js). Each is TRUE in shape:
 *   redCell    a face-on disc with its paler dimple and, beside it, the
 *              same cell edge-on: thick rim, thin middle (F-001, F-003)
 *   platelet   a small smooth lens, about half a red cell (F-017)
 *   whiteCell  a round cell with a folded edge and a lobed nucleus (F-020,
 *              F-022, F-023), drawn as large as the red cell (F-020)
 *   lining     one row of long flat cells with their nuclei, lined up
 *              with a flow arrow (F-035)
 *   predict    the arrow token in a slot
 *   next       the NEXT plate's arrow
 */
export function drawLogIcon(ctx, name, x, y, s) {
	const k = s / 100;
	const X = (v) => x + v * k;
	const Y = (v) => y + v * k;
	const INK = '#1B2530';
	const ACC = '#0E6E7A';
	ctx.save();
	ctx.lineWidth = s * 0.06;
	ctx.lineCap = ctx.lineJoin = 'round';
	ctx.strokeStyle = INK;
	ctx.fillStyle = ACC;
	ctx.beginPath();
	if (name === 'redCell') {
		ctx.arc(X(36), Y(50), 26 * k, 0, TAU);
		ctx.stroke();
		ctx.beginPath();
		ctx.lineWidth = s * 0.04;
		ctx.strokeStyle = ACC;
		ctx.arc(X(36), Y(50), 11 * k, 0, TAU);
		ctx.stroke();
		// edge-on: thick rims, thin middle (the biconcave profile)
		ctx.beginPath();
		ctx.lineWidth = s * 0.05;
		ctx.strokeStyle = INK;
		ctx.moveTo(X(84), Y(24));
		ctx.bezierCurveTo(X(96), Y(26), X(96), Y(40), X(88), Y(44));
		ctx.bezierCurveTo(X(86), Y(47), X(86), Y(53), X(88), Y(56));
		ctx.bezierCurveTo(X(96), Y(60), X(96), Y(74), X(84), Y(76));
		ctx.bezierCurveTo(X(72), Y(74), X(72), Y(60), X(80), Y(56));
		ctx.bezierCurveTo(X(82), Y(53), X(82), Y(47), X(80), Y(44));
		ctx.bezierCurveTo(X(72), Y(40), X(72), Y(26), X(84), Y(24));
		ctx.stroke();
	} else if (name === 'platelet') {
		// a faint red-cell-sized circle for size, then the small lens
		ctx.setLineDash([4 * k, 6 * k]);
		ctx.lineWidth = s * 0.025;
		ctx.strokeStyle = ACC;
		ctx.arc(X(50), Y(50), 28 * k, 0, TAU);
		ctx.stroke();
		ctx.setLineDash([]);
		ctx.beginPath();
		ctx.lineWidth = s * 0.06;
		ctx.strokeStyle = INK;
		ctx.ellipse(X(50), Y(50), 14 * k, 6 * k, -0.35, 0, TAU);
		ctx.stroke();
	} else if (name === 'whiteCell') {
		for (let q = 0; q <= 48; q++) {
			const a = (q / 48) * TAU;
			const r = (30 + 2.4 * Math.sin(a * 11) + 1.2 * Math.sin(a * 7 + 1)) * k;
			const px = X(50) + Math.cos(a) * r;
			const py = Y(50) + Math.sin(a) * r;
			if (q) ctx.lineTo(px, py);
			else ctx.moveTo(px, py);
		}
		ctx.stroke();
		ctx.beginPath();
		for (const [cx, cy, r] of [[40, 46, 8], [52, 40, 7.5], [60, 52, 8], [48, 58, 6.5]]) {
			ctx.moveTo(X(cx) + r * k, Y(cy));
			ctx.arc(X(cx), Y(cy), r * k, 0, TAU);
		}
		ctx.fill();
	} else if (name === 'lining') {
		ctx.moveTo(X(8), Y(76));
		ctx.lineTo(X(92), Y(76));
		ctx.stroke();
		ctx.beginPath();
		for (const cx of [22, 50, 78]) {
			ctx.moveTo(X(cx - 13), Y(76));
			ctx.quadraticCurveTo(X(cx), Y(60), X(cx + 13), Y(76));
		}
		ctx.stroke();
		ctx.beginPath();
		for (const cx of [22, 50, 78]) {
			ctx.moveTo(X(cx) + 5 * k, Y(71));
			ctx.ellipse(X(cx), Y(71), 5 * k, 2.6 * k, 0, 0, TAU);
		}
		ctx.fill();
		ctx.beginPath();
		ctx.strokeStyle = ACC;
		ctx.moveTo(X(16), Y(36));
		ctx.lineTo(X(80), Y(36));
		ctx.moveTo(X(68), Y(26));
		ctx.lineTo(X(82), Y(36));
		ctx.lineTo(X(68), Y(46));
		ctx.stroke();
	} else if (name === 'predict') {
		ctx.setLineDash([6 * k, 6 * k]);
		ctx.lineWidth = s * 0.035;
		ctx.strokeRect(X(14), Y(14), 72 * k, 72 * k);
		ctx.setLineDash([]);
		ctx.beginPath();
		ctx.lineWidth = s * 0.06;
		ctx.roundRect(X(24), Y(24), 52 * k, 52 * k, 8 * k);
		ctx.stroke();
		ctx.beginPath();
		ctx.moveTo(X(32), Y(46));
		ctx.lineTo(X(54), Y(46));
		ctx.lineTo(X(54), Y(38));
		ctx.lineTo(X(70), Y(50));
		ctx.lineTo(X(54), Y(62));
		ctx.lineTo(X(54), Y(54));
		ctx.lineTo(X(32), Y(54));
		ctx.closePath();
		ctx.fill();
	} else if (name === 'next') {
		ctx.roundRect(X(10), Y(22), 80 * k, 56 * k, 10 * k);
		ctx.stroke();
		ctx.beginPath();
		ctx.moveTo(X(28), Y(45));
		ctx.lineTo(X(54), Y(45));
		ctx.lineTo(X(54), Y(34));
		ctx.lineTo(X(74), Y(50));
		ctx.lineTo(X(54), Y(66));
		ctx.lineTo(X(54), Y(55));
		ctx.lineTo(X(28), Y(55));
		ctx.closePath();
		ctx.fill();
	}
	ctx.restore();
}
