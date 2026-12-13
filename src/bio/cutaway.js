/**
 * @file The lengthwise cutaway LAD model at 40x with its ring section
 * (owner: cell-lookdev-artist). ART_BIBLE K.2 (rev 3); FACTS F-029 to
 * F-033, F-077, F-080, F-085, F-086, F-123, F-185 to F-187, F-190, F-191;
 * render review U01 conditions C1 (generalised `Bio_TreatmentModel`) and
 * C3 (model cells on the existing cell programs); xr layout 1.1.
 *
 * What it draws (ONE mesh, ONE draw, the generalised model program of
 * model-material.js in mode 1): the far half of 15 mm of the grandfather's
 * LAD cut lengthwise (3 mm healthy, the whole 10 mm plaque, 2 mm beyond)
 * with every wall layer at its true share (F-033), the lining as a fine
 * line, the groove fat as a band BELOW the artery and a sliver of heart
 * muscle under it (bio A-2), the ring section on its arm above the
 * narrowest point (K.2.7) with the dashed age-15 outline, the two end
 * faces, and the «Бодит цус» face in the cut plane (K.2.6; drawn by the
 * same program, so it follows the narrowing exactly and costs no draw).
 * A small fragment piece (state 11) is one more mesh on the existing
 * `Bio_Tissue_mound` key.
 *
 * States: every state of K.2.5 is a set of numbers (`STATES`), applied as
 * uniforms. `setState`, `setAge`, `seek` and `setParams` change uniforms
 * only: deterministic, seekable, nothing rebuilt or allocated per call
 * after the first. The section maths has a JS twin (`cutawaySection`)
 * that src/sim uses to clip its lanes to the open channel (K.2.4), and
 * audits use to check the throat.
 *
 * Model frame (metres of the model; 1 m here = 25 mm of artery): x along
 * the flow (left to right as seen from E, the same sign as the artery
 * scenes), y up, z towards the student; the cut plane is z = 0, the kept
 * half z <= 0. The plaque lies on the heart side (-y, bio A-10).
 *
 * Names: Model_Root (group), Model_Cutaway (mesh), Model_Fragment (mesh),
 * Model_Ring (anchor at the ring centre), Model_Throat (anchor),
 * Model_Station_0..4 (magnifier station anchors on the channel axis).
 * Exaggeration hooks (`userData.exaggeration`): Model_Cutaway 'cutaway',
 * 'clarity-tint', 'other-magnification' (X-27, X-29); the model cells
 * 'enlarged', 'thinned', 'time-scale' (X-24, X-26, on the sim's meshes via
 * `CUTAWAY_CELLS.exaggeration`); the fluid view 'cut-fluid' (X-25).
 */
import * as THREE from 'three';

import { CUT_CODE, CUT_MODE, createModelMaterial } from './model-material.js';
import { STATION_SETS, STATION_TABLE } from '../core/room-stations.js';
import { ROOM_SHARED } from './lighting.js';
import { createCellMaterial } from './cell-material.js';
import { createTissueMaterial } from './tissue-material.js';
import { getTissueTextures } from './tissue-textures.js';
import { linearColor } from './palette.js';
import { seededRandom } from './noise.js';

/** Scale and geometry (F-185, D-025 (2), K.2.1; model metres). */
export const CUTAWAY = Object.freeze({
	magnification: 40,
	/** 1 m of model = this many mm of artery («1 м={MM} мм»). */
	mmPerMetre: 1000 / 40,
	length: 0.6,
	xMin: -0.3,
	xMax: 0.3,
	/** healthy lumen radius: 3.0 mm lumen (F-029) -> 12 cm */
	r0: 0.06,
	/** inner layer at 65 (share 0.26 of 3 cm, F-033) and at 15 (thinner, F-034) */
	intimaAged: 0.0078,
	intimaYoung: 0.004,
	media: 0.0105, // 0.35 of 3 cm
	adventitia: 0.0117, // 0.39 of 3 cm
	/** inner elastic sheet radius at the throat with outward growth (F-085;
	 *  3.4 -> about 4.0 mm, hyp.) */
	ielMax: 0.08,
	/** residual lumen radius at the throat TODAY: 75 % of the diameter
	 *  (D-023 (2), F-187: 70-80 %); 3.0 cm channel, drawn to scale */
	throatR: 0.015,
	/** plaque 10 mm shoulder to shoulder (40 cm), throat at 40 % (K.2.1) */
	plaqueStart: -0.18,
	throat: -0.02,
	plaqueEnd: 0.22,
	/** necrotic core about 7.5 mm (30 cm; F-080) */
	coreStart: -0.14,
	coreEnd: 0.16,
	/** groove fat below the artery, heart muscle sliver under it (A-2) */
	fatBottom: -0.13,
	muscleBottom: -0.145,
	slabDepth: 0.14,
	ringFat: 0.03,
	ringMuscle: 0.015,
	/** the crack at the upstream shoulder (one place with the inside tear,
	 *  TEAR_PATCH) and the OTHER, small healed crack downstream (F-191) */
	crackX: -0.09,
	healX: 0.07,
	/** stent about 13 mm (52 cm): the plaque plus about 1.5 mm each end */
	stentX0: -0.24,
	stentX1: 0.28,
	lineWidth: 0.0025,
});

/** Placement in the seat frame (xr 1.1): cut-face centre at D 1.55, yaw 0,
 *  elevation +3 (y 1.282); the ring centre at elevation +13.5 (y 1.572). */
export const CUTAWAY_LAYOUT = Object.freeze({
	eye: Object.freeze([0, 1.2, 0]),
	distance: 1.55,
	faceCentreY: 1.2 + 1.55 * Math.tan((3 * Math.PI) / 180),
	ringCentreY: 1.2 + 1.55 * Math.tan((13.5 * Math.PI) / 180),
	/** local y of the face centre (top of the outer layer +0.09, bottom of
	 *  the muscle sliver -0.145) */
	faceCentreLocalY: (0.09 + -0.145) / 2,
	/** station x of the open set, from xr's ONE table (src/core/room-
	 *  stations.js, which wins; same x axis as this model frame) */
	stations: Object.freeze(STATION_SETS.open.map((k) => STATION_TABLE[k].x)),
	stationKeys: STATION_SETS.open,
});

/**
 * Enlargement of the drawn model cells (F-185 (a), bio C-1, D-025 (2)):
 * the drawn red cell is 0.5 degree at the cut face's real distance; N =
 * drawn / (7.8 um x M), two significant figures. ONE N for every kind.
 */
export function cutawayCellEnlargement(distance = CUTAWAY_LAYOUT.distance, magnification = CUTAWAY.magnification) {
	const drawn = 2 * distance * Math.tan((0.25 * Math.PI) / 180);
	const raw = drawn / (7.8e-6 * magnification);
	const p = Math.pow(10, Math.floor(Math.log10(raw)) - 1);
	const N = Math.round(raw / p) * p;
	return { N, drawnRedCellM: drawn, raw };
}

const ENLARGE = cutawayCellEnlargement();

/**
 * Route V's lengthwise section (V3.1, D-047; bio V3.1 Q-A, FACTS F-185
 * round 8 (l)): the SAME model drawn `scale` times larger. The scale is
 * the ONE constant of src/sim/params-v31.js (SECTION_SCALE; D-051 at
 * xr 2e98201: 3.625, so M = 40 x 3.625 = 145; never typed here). Design
 * numbers at xr's placement (D-049/D-051, J.20 rulings 11-12;
 * `SECTION_PLACE` mirrors src/core/u02-layout.js SECTION_V31, which wins):
 * face centre at slant `R` 1.30 m, elevation +13.1, pitched to E plus
 * `tilt` 15 (seen from above), yaw -2.6; the shorter piece (SECTION_PIECE)
 * 74.0 x 36.3 degrees at M 145 (sectionLayoutV31; ART_BIBLE V.12.6 has the
 * M 110 numbers). N stays the ONE N of the sim's cells (0.5 degree at
 * the model's 1.55 m, F-185 (q); 12 at M 145), so `cellLocalM`
 * (the clot's packed cells, in the model's OWN unscaled 40x metres) keeps
 * the size of the sim's flowing cells. The ring section is hidden on V3.1.
 */
export const SECTION_PLACE = Object.freeze({ R: 1.3, elev: 13.1, yaw: -2.6, tilt: 15 });
/**
 * D-051 (owner 2026-12-11: the cut artery was shown too small): route V
 * draws a SHORTER piece of the same model at the higher SECTION_SCALE, so
 * the face stays about 60 degrees wide at the D-049 place. Model metres
 * (1 m = 25 mm of artery): the whole deposit (-0.18 .. 0.22, its shoulders,
 * core, tear and clot inside) and the whole stent (-0.24 .. 0.28, K.2.8)
 * plus 0.01 (0.25 mm true) of healthy wall at each end; 13.5 mm of the
 * 15 mm model (ART_BIBLE V.12.6). Both end faces stay (the round cross-wise
 * profile at healthy wall). The sim's lanes and the tools' entry must use
 * the same ends (the U01 cutaway keeps CUTAWAY.xMin .. xMax).
 */
export const SECTION_PIECE = Object.freeze({ xMin: -0.25, xMax: 0.29 });
export function sectionLayoutV31(scale, place = SECTION_PLACE) {
	const magnification = CUTAWAY.magnification * scale;
	const e = cutawayCellEnlargement(CUTAWAY_LAYOUT.distance, magnification);
	const distance = place.R;
	const deg = (m) => +((2 * Math.atan(m / 2 / distance) * 180) / Math.PI).toFixed(2);
	const height = 0.09 + 0.145; // outer layer top .. muscle sliver bottom (model m)
	const P = SECTION_PIECE;
	const C = CUTAWAY;
	// angular sizes of what the owner asked to see larger (D-051), at the
	// face's slant distance (JS twin of the section)
	const at65 = cutawaySection(C.throat, STATES.today, {});
	return {
		scale,
		magnification,
		mmPerMetre: 1000 / magnification,
		distance,
		elevationDeg: place.elev,
		tiltDeg: place.tilt,
		yawDeg: place.yaw,
		piece: { xMin: P.xMin, xMax: P.xMax, lengthMm: +((P.xMax - P.xMin) * C.mmPerMetre).toFixed(2) },
		widthDeg: deg((P.xMax - P.xMin) * scale),
		heightDeg: deg(height * scale),
		lumenDeg: deg(2 * C.r0 * scale),
		/** the wall (inner + middle + outer layer) at 15 and at 65, healthy part */
		wallDeg: { age15: deg((C.intimaYoung + C.media + C.adventitia) * scale), age65: deg((C.intimaAged + C.media + C.adventitia) * scale) },
		/** the deposit at 65 at the throat (lumen floor .. inner elastic sheet) */
		depositDeg65: deg(at65.T * scale),
		/** the open channel at the 65-year throat */
		channelDeg65: deg(2 * at65.r * scale),
		N: e.N,
		cellLocalM: e.drawnRedCellM / scale,
		redCellDeg: deg(e.drawnRedCellM),
		/** drawn mm per eye-buffer pixel at the face (15.2 px per degree) */
		mmPerPx: +(distance * Math.tan(Math.PI / 180 / 15.2) * 1000).toFixed(2),
		/** the cap at 65 as drawn, m (bio V3.1 defect 6: at most about 1.3 cm) */
		capAt65M: AGE_TABLE[AGE_TABLE.length - 1][5] * scale,
	};
}

/** Tool layout of the in-program tools (model metres; V3.1 W7): wire
 *  0.36 mm, the balloon's own shaft about 0.9 mm, the folded balloon about
 *  1 mm over the plaque (F-123, F-125; K.2.8). */
export const TOOLS_V31 = Object.freeze({
	entry: SECTION_PIECE.xMin + 0.002, // flush with the upstream end face of the V3.1 piece (D-051)
	wireR: 0.0072,
	shaftR: 0.018,
	centre: (CUTAWAY.plaqueStart + CUTAWAY.plaqueEnd) / 2,
	half: (CUTAWAY.plaqueEnd - CUTAWAY.plaqueStart) / 2,
	taper: 0.032,
	folded: 0.02,
	full: CUTAWAY.r0 - 0.002,
});

/** What the sim needs for the model cells (K.2.4). Cell geometry of
 *  src/bio is in scene metres at 20,000x; `scale` turns it into the model's
 *  drawn size (40 x N / 20,000). Counts by coverage (hyp. until the sheet). */
export const CUTAWAY_CELLS = Object.freeze({
	N: ENLARGE.N,
	drawnRedCellM: ENLARGE.drawnRedCellM,
	scale: (CUTAWAY.magnification * ENLARGE.N) / 20000,
	counts: Object.freeze({ red: 220, platelet: 11, white: 1 }),
	exaggeration: Object.freeze(['enlarged', 'thinned', 'time-scale']),
});

/* ------------------------------------------------------------------ */
/* States (K.2.5)                                                       */
/* ------------------------------------------------------------------ */

const AGE_TABLE = [
	// age, peak severity, inner layer, streak, core share, cap, foam, crystals
	[15, 0.0, 0.004, 0.75, 0.0, 0.0, 0.0, 0.0],
	[25, 0.06, 0.0055, 0.9, 0.0, 0.0, 0.55, 0.0],
	[35, 0.2, 0.0065, 0.5, 0.22, 0.0, 0.75, 0.2],
	[45, 0.4, 0.0072, 0.25, 0.36, 0.006, 0.9, 0.6],
	[55, 0.712, 0.0078, 0.1, 0.45, 0.005, 1.0, 0.85], // throat 39 % (sim AGE_SCHEDULE_U01)
	[65, 1.0, 0.0078, 0.0, 0.5, 0.004, 1.0, 1.0],
];

/** Plaque variables at an age 15..65 (piecewise linear between the marks
 *  of the age dial, F-183; S1 F.2 shape). No allocation with `out`. */
export function cutawayAgeParams(age, out = {}) {
	const a = Math.min(65, Math.max(15, age));
	let i = 0;
	while (i < AGE_TABLE.length - 2 && a > AGE_TABLE[i + 1][0]) i++;
	const A = AGE_TABLE[i];
	const B = AGE_TABLE[i + 1];
	const f = (a - A[0]) / (B[0] - A[0]);
	const l = (k) => A[k] + (B[k] - A[k]) * f;
	out.sPeak = l(1);
	out.intima = l(2);
	out.streak = l(3);
	out.coreShare = l(4);
	out.capT = l(5);
	out.foam = l(6);
	out.crystals = l(7);
	return out;
}

const BASE = Object.freeze({
	age: 65,
	crack: 0,
	pale: 0,
	red: 0,
	block: 0,
	heal: 0,
	healStep: 0.04, // throat 75 % -> 80 % (sim, F-191)
	stentOpen: 0,
	struts: 0,
	trueBlood: 0,
	fragment: -1,
	streakOff: 0,
	flow: 'steady',
});

/**
 * Every state of K.2.5 as numbers. `flow` is a hint for src/sim
 * ('steady' | 'throat' | 'past-clot' | 'stopped' | 'none'); `cells` false
 * = no model cells (the build frame). Seek with `seek(a, b, t)`.
 */
export const STATES = Object.freeze({
	healthy15: { ...BASE, age: 15 },
	mark25: { ...BASE, age: 25 },
	mark35: { ...BASE, age: 35 },
	mark45: { ...BASE, age: 45 },
	mark55: { ...BASE, age: 55, flow: 'throat' },
	today: { ...BASE, age: 65, flow: 'throat' },
	crack: { ...BASE, crack: 1, flow: 'throat' },
	paleClot: { ...BASE, crack: 1, pale: 1, flow: 'throat' },
	redClot: { ...BASE, crack: 1, pale: 1, red: 1, flow: 'past-clot' },
	blocked: { ...BASE, crack: 1, pale: 1, red: 1, block: 1, flow: 'stopped' },
	fragment: { ...BASE, crack: 1, pale: 0.9, red: 0.65, fragment: 0, flow: 'past-clot' },
	healed: { ...BASE, heal: 1, flow: 'throat' },
	wire: { ...BASE, crack: 1, pale: 1, red: 1, block: 1, flow: 'stopped' },
	balloon: { ...BASE, crack: 1, pale: 1, red: 1, block: 1, stentOpen: 0.85, flow: 'stopped' },
	stent: { ...BASE, crack: 1, pale: 1, red: 1, block: 1, stentOpen: 1, struts: 1, flow: 'stopped' },
	restored: { ...BASE, crack: 1, pale: 1, red: 1, block: 1, stentOpen: 1, struts: 1, flow: 'steady' },
	build: { ...BASE, age: 15, streakOff: 1, flow: 'none' },
	path65typical: { ...BASE, age: 48 },
	path65slow: { ...BASE, age: 38 },
});

/** K.2.5 row numbers of the states (for captions, audits). */
export const STATE_ROWS = Object.freeze({
	healthy15: 1, mark25: 2, mark35: 3, mark45: 4, mark55: 5, today: 6, crack: 7, paleClot: 8,
	redClot: 9, blocked: 10, fragment: 11, healed: 12, wire: 13, balloon: 13, stent: 13,
	restored: 14, build: 15, path65typical: 16, path65slow: 16,
});

/* ------------------------------------------------------------------ */
/* The JS twin of the GLSL section (model-material.js `section`)        */
/* ------------------------------------------------------------------ */

const smoothstep = (a, b, x) => {
	const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};

/** Uniform-equivalent numbers of a parameter set (no allocation with out). */
function resolve(P, out) {
	cutawayAgeParams(P.age, out);
	if (P.streakOff) out.streak = 0;
	out.crack = P.crack;
	out.pale = P.pale;
	out.red = P.red;
	out.block = P.block;
	out.heal = P.heal;
	out.healStep = P.healStep;
	out.stentOpen = P.stentOpen;
	return out;
}

const scratchR = {};

/**
 * One section of the model at x for a parameter set (a STATES entry or the
 * model's live params): lumen radius r and centre height yl, inner
 * elastic sheet R and centre yc, clot height hc (from the plaque surface
 * up), plaque thickness T at the bottom, stent opening o, and the derived
 * heights: lumenTop, lumenBottom, clotTop, openBottom (= clotTop), outer
 * radius ro. Identical to the GLSL `section()`.
 */
export function cutawaySection(x, params, out = {}) {
	const q = resolve(params, scratchR);
	const C = CUTAWAY;
	const prof = x < C.throat ? smoothstep(C.plaqueStart, C.throat, x) : 1 - smoothstep(C.throat, C.plaqueEnd, x);
	// healed crack (F-191): the whole deposit a step thicker (throat 75 -> 80 %)
	const s = (q.sPeak + q.healStep * q.heal) * prof;
	const tI = q.intima;
	const R0 = C.r0 + tI;
	const Rm = Math.max(C.ielMax, R0);
	let R = R0 + ((Rm - R0) * Math.min(s, 0.4)) / 0.4;
	let r = s <= 0.4 ? C.r0 : Math.max(C.r0 - ((C.r0 - C.throatR) * (s - 0.4)) / 0.6, 0.006);
	const inS = smoothstep(C.stentX0 - 0.02, C.stentX0 + 0.02, x) * (1 - smoothstep(C.stentX1 - 0.02, C.stentX1 + 0.02, x));
	const o = q.stentOpen * inS;
	const A = R * R - r * r;
	const rs = r + (Math.max(r, C.r0) - r) * o;
	R = Math.sqrt(rs * rs + A * (1 - 0.35 * o));
	r = rs;
	out.r = r;
	out.R = R;
	out.yl = C.r0 - r;
	out.yc = C.r0 + tI - R;
	out.o = o;
	out.T = out.yl - r - (out.yc - R);
	const xc = C.crackX;
	const bp = 1 - smoothstep(0.015, 0.05, Math.abs(x - xc - 0.01));
	const ext = 0.13 * q.red;
	const br = smoothstep(xc - 0.01, xc + 0.03, x) * (1 - smoothstep(xc + 0.05 + ext, xc + 0.1 + ext, x));
	const bb = smoothstep(xc - 0.03, xc + 0.01, x) * (1 - smoothstep(xc + 0.1, xc + 0.15, x));
	// the pale head lumpy toward the lumen (bio 2026-12-10 defect 5), as GLSL
	const fill = Math.max(q.pale * 0.45 * bp, q.red * 0.72 * br, q.block * bb) * (1 + 0.12 * (1 - smoothstep(xc + 0.02, xc + 0.06, x)) * (0.6 * Math.sin(x * 210) + 0.4 * Math.sin(x * 83 + 1.3)));
	const hc = 2 * r * Math.min(fill, 1);
	out.hc = hc + (Math.min(hc, 0.004) - hc) * Math.min(o / 0.85, 1);
	out.lumenTop = out.yl + r;
	out.lumenBottom = out.yl - r;
	out.clotTop = out.lumenBottom + out.hc;
	out.ro = R + C.media + C.adventitia;
	out.open = out.lumenTop - out.clotTop;
	return out;
}

/* ------------------------------------------------------------------ */
/* Geometry (attributes only; positions are the shader's)               */
/* ------------------------------------------------------------------ */

function buildCutawayGeometry(xMin = CUTAWAY.xMin, xMax = CUTAWAY.xMax) {
	const A = [];
	const B = [];
	const idx = [];
	let n = 0;
	const vert = (a0, a1, a2, a3, b0, b1, b2, b3) => {
		A.push(a0, a1, a2, a3);
		B.push(b0, b1, b2, b3);
		return n++;
	};
	const grid = (cols, rows, f) => {
		const base = n;
		for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) f(i, j);
		for (let j = 0; j < rows; j++)
			for (let i = 0; i < cols; i++) {
				const a = base + j * (cols + 1) + i;
				idx.push(a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1);
			}
	};
	const C = CUTAWAY;
	const nx = 160;
	const nxCoarse = 80;
	const xAt = (i, cols) => xMin + ((xMax - xMin) * i) / cols;
	const M = CUT_MODE;
	const K = CUT_CODE;
	// Cut face columns (anchors: 0 outer top, 1 media top, 2 sheet top,
	// 3 lumen top, 4 clot top, 5 lumen bottom, 6 sheet bottom, 7 media
	// bottom, 8 outer bottom, 9 fat bottom, 10 muscle bottom). Anchor A is
	// the lumen side, so depth runs into the wall.
	const columns = [
		[K.adventitiaEdge, 1, 0, 0],
		[K.media, 2, 1, 0],
		[K.intima, 3, 2, 0],
		[K.fluid, 3, 4, 0.0004],
		[K.clot, 4, 5, 0],
		[K.intima, 5, 6, 0],
		[K.media, 6, 7, 0],
		[K.adventitia, 7, 8, 0],
		[K.fat, 8, 9, 0],
		[K.muscleEdge, 9, 10, 0],
	];
	for (const [code, a, b, z] of columns)
		grid(nx, 1, (i, j) => vert(xAt(i, nx), j, code, M.column, a, b, 0, z));
	// Lumen surface of the far half (angle pi .. 2 pi).
	const nPhi = 20;
	grid(nx, nPhi, (i, j) => vert(xAt(i, nx), 0, K.lumen, M.lumen, 0, 0, Math.PI + (Math.PI * j) / nPhi, 0));
	// Outer surface of the far half (angle 0 top .. pi bottom).
	grid(nxCoarse, 12, (i, j) => vert(xAt(i, nxCoarse), 0, K.outer, M.outer, 0, 0, (Math.PI * j) / 12, 0));
	// Slab of fat and muscle under the artery: bottom, back, shelf.
	const D = C.slabDepth;
	grid(nxCoarse, 1, (i, j) => vert(xAt(i, nxCoarse), j, K.slabMuscle, M.slabBottom, 10, 0, 0, D));
	grid(nxCoarse, 1, (i, j) => vert(xAt(i, nxCoarse), j, K.slabMuscle, M.slabBack, 10, 9, 0, D));
	grid(nxCoarse, 1, (i, j) => vert(xAt(i, nxCoarse), j, K.slabFat, M.slabBack, 9, -1, 0, D));
	grid(nxCoarse, 1, (i, j) => vert(xAt(i, nxCoarse), j, K.slabFat, M.slabShelf, 0, 0, 0, D));
	// Sections: curves 0 lumen, 2 sheet, 3 media, 4 outer, 5 fat, 6 muscle,
	// 7 lumen centre.
	const bands = [
		[K.ringLumen, 7, 0],
		[K.intima, 0, 2],
		[K.media, 2, 3],
		[K.adventitia, 3, 4],
		[K.fat, 4, 5],
		[K.slabMuscle, 5, 6],
	];
	const nRing = 64;
	for (const [code, a, b] of bands)
		grid(nRing, 1, (i, j) => vert(0, j, code, M.ring, a, b, (2 * Math.PI * i) / nRing, 0));
	// End faces (half sections, the kept half: angle pi .. 2 pi).
	const nEnd = 32;
	for (const xe of [xMin, xMax])
		for (const [code, a, b] of bands.slice(1))
			grid(nEnd, 1, (i, j) => vert(xe, j, code, M.end, a, b, Math.PI + (Math.PI * i) / nEnd, xe));
	// Dashed age-15 outline on the ring: the young outer wall and lumen.
	const young = C.r0 + C.intimaYoung;
	for (const rad of [young + C.media + C.adventitia, C.r0]) {
		const dashes = 28;
		for (let k = 0; k < dashes; k++) {
			const a0 = (2 * Math.PI * k) / dashes;
			const a1 = a0 + ((2 * Math.PI) / dashes) * 0.55;
			grid(3, 1, (i, j) => vert(0, j, K.ringDash, M.ringDash, 8, 9, a0 + ((a1 - a0) * i) / 3, rad));
		}
	}
	// V3.1 tools (T-009): wire, the balloon's shaft, the balloon; hidden by
	// the uniforms until used (no draw, no program of their own)
	for (const [kind, code, along, around] of [
		[0, K.wire, 120, 8],
		[1, K.shaft, 40, 8],
		[2, K.balloon, 48, 16],
	])
		grid(along, around, (i, j) => vert(i / along, 0, code, M.tool, kind, 0, (2 * Math.PI * j) / around, 0));
	const g = new THREE.BufferGeometry();
	// positions are computed in the shader; the attribute only carries the
	// vertex count (bounding sphere set by hand below)
	g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
	g.setAttribute('aCutA', new THREE.Float32BufferAttribute(A, 4));
	g.setAttribute('aCutB', new THREE.Float32BufferAttribute(B, 4));
	g.setIndex(idx);
	g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.06, -0.05), 0.5);
	g.boundingBox = new THREE.Box3(new THREE.Vector3(-0.33, -0.16, -0.15), new THREE.Vector3(0.31, 0.41, 0.07));
	g.name = 'Model_Cutaway_Geometry';
	return g;
}

/** A lumpy fragment piece (3-8 mm on the model; bio A-10) on the mound key. */
function buildFragmentGeometry() {
	const g = new THREE.IcosahedronGeometry(0.0032, 1);
	const pos = g.attributes.position;
	const rnd = seededRandom(41);
	const v = new THREE.Vector3();
	for (let i = 0; i < pos.count; i++) {
		v.fromBufferAttribute(pos, i);
		const k = 0.8 + 0.4 * rnd();
		v.multiplyScalar(k);
		v.x *= 1.5;
		pos.setXYZ(i, v.x, v.y, v.z);
	}
	g.computeVertexNormals();
	g.setAttribute('aBase', pos.clone());
	g.setAttribute('aBaseNormal', g.attributes.normal.clone());
	g.setAttribute('aOrder', new THREE.Float32BufferAttribute(new Float32Array(pos.count), 1));
	g.name = 'Model_Fragment_Geometry';
	return g;
}

/* ------------------------------------------------------------------ */
/* The model                                                            */
/* ------------------------------------------------------------------ */

/**
 * @param {object} [o]
 * @param {boolean} [o.place]  place in the seat frame (default true)
 * @param {object} [o.textures]  getTissueTextures() (the fragment's mound
 *   material; resident, shared)
 * @returns cutaway API (see docs/agent/tasks/T-007-api-bio.md)
 */
export function createCutawayModel(o = {}) {
	const C = CUTAWAY;
	const group = new THREE.Group();
	group.name = 'Model_Root';
	const material = createModelMaterial({ mode: 1, light: ROOM_SHARED, wrap: 0.45 });
	const u = material.uniforms;
	u.uGeo.value.set(C.r0, C.ielMax, C.media, C.adventitia);
	u.uProf.value.set(C.plaqueStart, C.throat, C.plaqueEnd, C.ringFat);
	u.uCoreX.value.set(C.coreStart, C.coreEnd, C.fatBottom, C.muscleBottom);
	const ringLocalY = CUTAWAY_LAYOUT.ringCentreY - (CUTAWAY_LAYOUT.faceCentreY - CUTAWAY_LAYOUT.faceCentreLocalY);
	u.uRing.value.set(0, ringLocalY, 0, C.ringMuscle);
	// route V (V3.1): `scale` = src/sim SECTION_SCALE (M from the one
	// constant); the design placement (xr places it and may move it); the
	// SHORTER piece of D-051 (SECTION_PIECE), the U01 cutaway the whole model
	const v31 = o.layout === 'v31' ? sectionLayoutV31(o.scale, o.sectionPlace) : null;
	const xEnd = v31 ? SECTION_PIECE.xMax : C.xMax;
	const geometry = v31 ? buildCutawayGeometry(SECTION_PIECE.xMin, SECTION_PIECE.xMax) : buildCutawayGeometry();
	const mesh = new THREE.Mesh(geometry, material);
	mesh.name = 'Model_Cutaway';
	mesh.userData.exaggeration = ['cutaway', 'clarity-tint', 'other-magnification'];
	mesh.userData.magnification = C.magnification;
	group.add(mesh);

	// Fragment piece (state 11): pale grey clot with a little paste debris.
	const textures = o.textures || getTissueTextures();
	const fragMat = createTissueMaterial({ kind: 'mound', textures, defines: { TISSUE_GROW_MESH: '' }, doubleSide: true });
	fragMat.uniforms.uColB.value.copy(linearColor(0xb9a26a));
	const fragment = new THREE.Mesh(buildFragmentGeometry(), fragMat);
	fragment.name = 'Model_Fragment';
	fragment.visible = false;
	fragment.userData.exaggeration = ['enlarged'];
	group.add(fragment);

	// Anchors for layout, targets and audits (no geometry).
	const anchor = (name) => {
		const a = new THREE.Object3D();
		a.name = name;
		group.add(a);
		return a;
	};
	const ring = anchor('Model_Ring');
	const throat = anchor('Model_Throat');
	// one anchor per named station of xr's table (all keys, the clot one
	// included); names Model_StationAnchor_<key> (xr's press targets are
	// Model_Cutaway_Station_<n>)
	const stationKeys = Object.keys(STATION_TABLE);
	const stationMap = {};
	for (const k of stationKeys) stationMap[k] = anchor(`Model_StationAnchor_${k}`);
	const stations = CUTAWAY_LAYOUT.stationKeys.map((k) => stationMap[k]);
	// xr's model frame: origin at the cut-face centre (seat frame (0, 1.2812,
	// -1.55)); this group's origin is the artery axis, 2.75 cm higher
	const frame = anchor('Model_Frame');
	frame.position.set(0, CUTAWAY_LAYOUT.faceCentreLocalY, 0);

	if (v31) {
		// xr's placement (D-049): the face centre at slant R, elevation e,
		// pitched e + tilt about it, yawed about E's vertical
		const L = CUTAWAY_LAYOUT;
		const r = Math.PI / 180;
		const e = v31.elevationDeg * r;
		group.scale.setScalar(v31.scale);
		group.rotation.set((v31.elevationDeg + v31.tiltDeg) * r, -v31.yawDeg * r, 0, 'YXZ');
		const off = new THREE.Vector3(0, -L.faceCentreLocalY * v31.scale, 0).applyEuler(group.rotation);
		group.position.set(0, L.eye[1] + v31.distance * Math.sin(e), -v31.distance * Math.cos(e)).applyAxisAngle(THREE.Object3D.DEFAULT_UP, -v31.yawDeg * r).add(off);
		mesh.userData.magnification = v31.magnification;
	} else if (o.place !== false) {
		const L = CUTAWAY_LAYOUT;
		group.position.set(0, L.faceCentreY - L.faceCentreLocalY, -L.distance);
		// the cut face turned to E (normal within 5 degrees of the line to E)
		group.rotation.x = Math.atan2(L.faceCentreY - L.eye[1], L.distance);
	}
	// V3.1: the cut face 40 % brighter than the room's daylight gives
	// (it stands alone on the dark slate, D-048; the room rig is shared)
	// (w: the V3.1 look pass, ART_BIBLE V.12.4; route V only)
	u.uShow.value.set((o.ring === undefined ? !v31 : o.ring) ? 1 : 0, v31 ? 0.4 : 0, v31 ? v31.cellLocalM : CUTAWAY_CELLS.drawnRedCellM, v31 ? 1 : 0);
	// the look pass's relief is a height field in the model's own metres:
	// drawn metres = model metres x the section's scale (D-051: no longer a
	// typed 2.5), so its slopes look the same at any M
	u.uSect.value.set(v31 ? v31.scale : 1, 0, 0, 0);
	const TV = TOOLS_V31;
	u.uTool2.value.set(TV.centre, TV.half, TV.taper, TV.folded);
	u.uTool3.value.set(TV.full, TV.wireR, TV.shaftR, TV.entry);
	/** slide that puts the balloon's tip at the model's entry (< 0) */
	const arrive = TV.entry - (TV.centre + TV.half + TV.taper);
	/**
	 * The sim's tools (src/sim/section-v31.js toolsAt + the after-stent
	 * timeline: wireX, balloonArrive, balloonOpen, stentOpen, withdraw) as
	 * the in-program tools: the balloon rides in on its shaft, opens, carries
	 * the stent open (crimped struts on it while it is full), empties and
	 * leaves without it. Returns the model's opening: never narrower than
	 * what the full balloon pressed (0.85 x balloonOpen), so the channel
	 * never closes again when the stent's hold starts. `tools: {}` hides
	 * every tool.
	 */
	function applyTools(t, open) {
		const on = t.balloonArrive > 0 && !(t.withdraw >= 1);
		const kind = !on ? 0 : t.stentOpen > 0 ? (t.balloonOpen >= 0.999 && !(t.withdraw > 0) ? 2 : 3) : 1;
		const wire = t.wireX === undefined || t.withdraw >= 1 ? TV.entry - 0.01 : t.wireX;
		u.uTool.value.set(wire, t.balloonOpen || 0, arrive * (1 - t.balloonArrive + (t.withdraw || 0)), kind);
		return Math.max(open || 0, 0.85 * (t.balloonOpen || 0));
	}

	const params = { ...STATES.today, ringX: C.throat, plasma: 0.12 };
	const resolved = {};
	const sec = {};

	function apply() {
		resolve(params, resolved);
		u.uAge.value.set(resolved.sPeak, C.throatR, resolved.intima, resolved.streak);
		u.uPlq.value.set(resolved.coreShare, resolved.capT, resolved.foam, resolved.crystals);
		u.uClot.value.set(params.pale, params.red, params.block, C.crackX);
		u.uHeal.value.set(params.heal, C.healX, params.healStep, params.crack);
		u.uStent.value.set(params.stentOpen, params.struts, C.stentX0, C.stentX1);
		u.uView.value.set(params.trueBlood ? 1 : 0, params.ringX, params.plasma, C.lineWidth);
		// anchors follow the state (event-time, not per frame)
		cutawaySection(params.ringX, params, sec);
		ring.position.set(params.ringX, ringLocalY, 0);
		cutawaySection(C.throat, params, sec);
		throat.position.set(C.throat, sec.yl, 0);
		for (const k of stationKeys) {
			const x = STATION_TABLE[k].x;
			cutawaySection(x, params, sec);
			stationMap[k].position.set(x, (sec.lumenTop + sec.clotTop) / 2, 0);
		}
		placeFragment();
	}

	function placeFragment() {
		const p = params.fragment;
		if (!(p >= 0 && p < 1)) {
			fragment.visible = false;
			return;
		}
		// from the partial clot's downstream end to the far end, carried
		// with the stream (never towards the student, RC-15); it shrinks to
		// nothing over the last 3 cm, hidden by the end fork (R11 Q4 item 4)
		const x0 = C.crackX + 0.12;
		const x = x0 + (xEnd + 0.01 - x0) * p;
		cutawaySection(x, params, sec);
		const yMid = (sec.lumenTop + sec.clotTop) / 2;
		fragment.position.set(x, yMid + 0.15 * sec.open * Math.sin(p * 9), -sec.r * 0.45);
		fragment.rotation.set(p * 3.1, p * 1.7, p * 2.3);
		fragment.scale.setScalar(Math.max(1e-4, smoothstep(xEnd + 0.005, xEnd - 0.025, x)));
		fragment.visible = true;
	}

	apply();

	return {
		group,
		mesh,
		material,
		fragment,
		anchors: { ring, throat, stations, stationMap, frame },
		/** the live parameter set (read only; change with the setters) */
		params,
		/**
		 * Sets a named state of K.2.5 (STATES). Keeps the current view
		 * options (true blood, ring x) unless given in `extra`.
		 */
		setState(name, extra) {
			const s = STATES[name];
			if (!s) throw new Error(`cutaway: unknown state "${name}"`);
			const keep = { trueBlood: params.trueBlood, ringX: params.ringX, plasma: params.plasma };
			Object.assign(params, s, keep, extra || {});
			params.state = name;
			apply();
		},
		/** Age dial 15..65 (continuous; the marks are STATES mark25..today). */
		setAge(age) {
			params.age = Math.min(65, Math.max(15, age));
			apply();
		},
		/** Any subset of the parameter set (numbers; see STATES). */
		setParams(partial) {
			Object.assign(params, partial);
			if (partial.tools) params.stentOpen = applyTools(partial.tools, partial.stentOpen === undefined ? params.stentOpen : partial.stentOpen);
			apply();
		},
		/**
		 * Deterministic in-between of two named states at t 0..1 (numbers
		 * blended; booleans and `flow` from the nearer end). Seek, not play:
		 * the caller owns the clock (calm view freezes it).
		 */
		seek(a, b, t) {
			const A = STATES[a];
			const B = STATES[b];
			if (!A || !B) throw new Error(`cutaway: unknown state "${a}" / "${b}"`);
			const k = Math.min(1, Math.max(0, t));
			for (const key of Object.keys(A)) {
				const va = A[key];
				const vb = B[key];
				params[key] = typeof va === 'number' && typeof vb === 'number' ? va + (vb - va) * k : k < 0.5 ? va : vb;
			}
			params.state = k < 0.5 ? a : b;
			apply();
		},
		/** The ring section on its arm shown (Update 01) or hidden (V3.1). */
		setRingVisible(on) {
			u.uShow.value.x = on ? 1 : 0;
		},
		/** «Бодит цус» (K.2.6): the fluid face on; the sim hides its cells. */
		setTrueBlood(on) {
			params.trueBlood = on ? 1 : 0;
			apply();
		},
		/** Fragment progress 0..1 along the channel (state 11), -1 = none. */
		setFragment(p) {
			params.fragment = p;
			placeFragment();
		},
		/** Where the ring section is taken (default the throat). */
		setRingX(x) {
			params.ringX = x;
			apply();
		},
		/** The JS twin of the shader's section for the CURRENT state. */
		sectionAt(x, out = {}) {
			return cutawaySection(x, params, out);
		},
		/** Lane clipping for src/sim (K.2.4): the open channel at x in the
		 *  model frame: centre height, radius of the open part, and whether
		 *  the channel is blocked there. No allocation with `out`. */
		openChannelAt(x, out = {}) {
			cutawaySection(x, params, sec);
			out.centreY = (sec.lumenTop + sec.clotTop) / 2;
			out.radius = Math.max(0, sec.open / 2);
			out.lumenR = sec.r;
			out.lumenCentreY = sec.yl;
			out.blocked = sec.open < 0.002;
			return out;
		},
		stats() {
			const tri = geometry.index.count / 3;
			return {
				triangles: tri,
				vertices: geometry.attributes.aCutA.count,
				draws: 1 + (fragment.visible ? 1 : 0),
				fragmentTriangles: fragment.geometry.attributes.position.count / 3,
				programs: ['Bio_TreatmentModel', 'Bio_Tissue_mound (fragment)'],
				N: v31 ? v31.N : CUTAWAY_CELLS.N,
				magnification: mesh.userData.magnification,
				ring: u.uShow.value.x > 0.5,
				tools: u.uTool.value.toArray(),
				state: params.state || 'today',
			};
		},
		dispose() {
			geometry.dispose();
			material.dispose();
			fragment.geometry.dispose();
			fragMat.dispose();
		},
	};
}

/**
 * Materials of the model cells for src/sim (K.2.4, render C3): the
 * EXISTING cell programs (`Bio_Cell_rbc_low`, `Bio_Cell_platelet_detailed`,
 * `Bio_Cell_leuko_detailed`; the same keys as Scene 1's flowing cells:
 * BIO_NEAR_FADE compiled, made inert by its range), uniforms only:
 * depth reddening off (a room, not blood), fog amount 1 (the world fade
 * and the calm glass reach them). The sim calls applyFlowMotion on each
 * (as Scene 1) and sets the size through `flowSizeFactor` or the lane
 * scale with `CUTAWAY_CELLS.scale`. Light: BIO_SHARED, switched to the
 * room by `setBioLightPreset('room')` in the covered frame of the fade.
 * @param {{ ruffle: THREE.Texture }} o  the leuko ruffle (shared)
 */
export function createCutawayCellMaterials(o = {}) {
	const off = [0, 1, 0];
	const inert = [-1, -2];
	const rbc = createCellMaterial({ kind: 'rbc', lod: 'low', nearFade: true, nearFadeRange: inert, redden: off });
	const platelet = createCellMaterial({ kind: 'platelet', lod: 'detailed', nearFade: true, nearFadeRange: inert, redden: off });
	const leuko = createCellMaterial({ kind: 'leuko', lod: 'detailed', nearFade: true, nearFadeRange: inert, redden: off, ruffle: o.ruffle });
	for (const m of [rbc, platelet, leuko]) m.userData.exaggeration = CUTAWAY_CELLS.exaggeration;
	return { rbc, platelet, leuko };
}
