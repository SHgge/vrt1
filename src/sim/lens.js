/**
 * @file The cells inside the magnifier lens (owner: hemodynamics-sim-
 * engineer; T-007 Wave B1; U-3; F-185 (g), F-186, F-011, F-015, F-053,
 * F-056, F-060; D-020 (2), D-021 (2), D-025 (2), D-026; ART_BIBLE K.4).
 *
 * A small true-scale set of cells at the lens's OWN computed
 * magnification (drawn red cell / 7.8 um, about 3,000x), its OWN slow
 * motion (computed so the fastest healthy cell stays at LENS.maxDegS at
 * the rim's distance) and its OWN thinning 1/N (true cells in the
 * barrel's volume over the drawn ones). The picture is the blood next to
 * the wall of the pressed station (the wall = the back patch at
 * z = LENS.wallZ, src/bio's), flowing along +x like the model; near-wall
 * distributions of Scene 1 at this scale (red cells a little scarcer near
 * the wall, platelets a little denser, no white cell within 15 um: F-053,
 * F-056, F-060). The speed at a station follows the model's lumen there
 * (near-wall shear x (R0 / R_L)^3 x q, S1 C.7), drawn at most
 * LENS.speedRatioMax times the healthy lens speed; the rest goes into
 * that station's K (the strip reads it). Just after the throat a few
 * cells drift back and turn (F-186, "turns back"): ONLY here (D-020 (2)),
 * with NOTE.note.3 on the strip while shown.
 *
 * Station content (LENS_CONTENT; T-007 fix round, bio B3, QA M-7): every
 * station but one looks at the wall EN FACE (the back patch at z =
 * LENS.wallZ). The cap station looks at the plaque IN SECTION (F-185 (i)):
 * the section plane is LENS_SECTION.zFace, the cap's lumen surface a
 * floor at y = LENS_SECTION.ySurface; the cells ride a second lane set
 * (same meshes, geometry swapped at open: 0 new draws or programs): one
 * packed row of flat red cells lying on the cap, a few cells above it,
 * every cell above the floor and behind the section plane.
 *
 *   const lens = createLensFlow({ cutaway: model, ruffle });
 *   lensNode.add(lens.group);           // origin = rim centre, +z to E
 *   lens.open('throat');  lens.close();  lens.update(delta);
 *   lens.labels (magnification, K, N, scale bar), lens.getSound(out)
 */
import * as THREE from 'three';

import {
	DEFAULT_SEED,
	LENS,
	LOWEST_LANE_Y,
	MAGNIFICATION,
	MAX_STEP_SECONDS,
	MODEL_LUMEN_R,
	MODEL_STATIONS,
	RED_DIAMETER_UM,
	RED_PER_M3,
	RED_PER_WHITE,
	SEED_MASK,
	SWEEP_RADIUS,
	WALL_SHEAR_RATE,
	WHITE_MIN_Y,
	WHITE_TYPES,
} from './params.js';
import { KIND, kindDensity, twoFigures } from './lanes.js';
import {
	LEUKO_SIZE,
	createLeukoGeometry,
	createLeukoRuffleTexture,
	createPlateletGeometry,
} from '../bio/small-cells.js';
import { PALETTE, linearColor } from '../bio/palette.js';
import {
	applyFlowMotion,
	buildFlowGeometry,
	createFlowMesh,
	createFlowUniformSet,
} from './population.js';
import { upTwoFigures, xOfXi } from './cutaway.js';
import { createCellMaterial } from '../bio/cell-material.js';
import { createRbcGeometry } from '../bio/rbc-geometry.js';
import { createRng } from './hash.js';
import { plaqueAtU01 } from './age-u01.js';

const DEG = Math.PI / 180;
/** Redden by distance from the head over the barrel's depth, [start, end,
 *  amount] (render note T-007-api-render 4.2 item 9). */
const LENS_REDDEN = Object.freeze([1.42, 1.52, 0.5]);
/** Lens magnification: drawn red cell over true (F-185 (g), bio C-3). */
export const LENS_MAGNIFICATION = LENS.redDrawnM / (RED_DIAMETER_UM.mode * 1e-6);
/** Lens metres per Scene-1 metre (for the near-wall rules of Scene 1). */
const EQ = MAGNIFICATION / LENS_MAGNIFICATION;
const SIZE = LENS_MAGNIFICATION / MAGNIFICATION;

function rcOf(kind, type) {
	const t = kind === 'white' ? LEUKO_SIZE[WHITE_TYPES[type || 0].type] || 1 : 1;
	return SWEEP_RADIUS[kind] * SIZE * t;
}

/** Smallest share of its size a lens cell has at the end of its window
 *  (QA m-2 / render C3: no zero-scale instance inside `count`; at the
 *  wrap a 0.3 mm speck at the barrel wall). */
const WINDOW_MIN_SCALE = 0.02;

/** Half-length of a lane's window across the opening at height y: the
 *  chord, trimmed so the cell keeps WINDOW_MIN_SCALE of its size at the
 *  ends (the chunk shrinks it by its distance to the barrel wall). */
function windowHalf(y, rc) {
	const R = LENS.openingR;
	const c = Math.sqrt(Math.max(R * R - y * y, 0));
	return Math.max(0, c - (WINDOW_MIN_SCALE * rc * R) / Math.max(c, 1e-6));
}

const SEC = LENS.section;
/** En face: the wall (the art's back patch) at z = LENS.wallZ; a lane's d
 *  is the centre's distance from it; the content is SPAN deep. */
const WALL_DEPTH = -LENS.wallZ;
const SPAN = LENS.frontZ - LENS.wallZ;
const RC_RED = SWEEP_RADIUS.red * SIZE;
/** Height of a flat red cell's centre over the surface it lies on: the
 *  lowest lane of Scene 1 at this scale (S1 E.2; 1.5 um). */
const FLAT_D = LOWEST_LANE_Y / EQ;
/** Half the rim thickness of the largest drawn red cell (F-002: 2.6 um
 *  at the rim; size up to 8.7 / 7.8): the top of a flat cell over FLAT_D. */
const FLAT_HALF = 0.5 * 2.6e-6 * LENS_MAGNIFICATION * (RED_DIAMETER_UM.max / RED_DIAMETER_UM.mode);

/**
 * The section geometry of the cap station (bio B3, F-185 round 5 (i);
 * the CONTRACT of the art's section patch: src/bio/lens.js LENS_SECTION
 * capTop = ySurface, faceZ = zFace, cells = cellsZ). Lens frame, metres:
 * origin at the rim centre, +x the flow direction, +y up, +z towards E.
 *   zFace       the section plane (the tissue's cut face, opaque, depth
 *               written). No cell part lies in front of it anywhere in the
 *               window; every cell's whole extent is in cellsZ.
 *   ySurface    the cap's lumen surface. The cut face shows the cap band
 *               from ySurface down to yCapBase (capM: 174 mm = 58 um at
 *               3,000x), the yellow core edge from yCapBase down to the
 *               opening's bottom (-openingR); above ySurface the lumen
 *               (Blood Haze behind the cells). The same surface may run
 *               back as a floor y = ySurface (seen only from above the
 *               lens axis; from E the cut face hides it).
 *   row*        the row of flat red cells lying on the cap: centre height
 *               rowD over it (0.15 mm drawn gap = 0.05 um: no cell-free
 *               band), centre depth cellZ, pitch from rowClearM.
 *   layers      the two layers above the row (centre heights over the cap).
 *   reddenMax   depth reddening allowed on the section (bio B3: 10 %).
 */
export const LENS_SECTION = (() => {
	const R = LENS.openingR;
	const capM = SEC.capUm * 1e-6 * LENS_MAGNIFICATION;
	const ySurface = R - SEC.lumenM;
	const cellZ = 0.5 * (SEC.cellsZ[0] + SEC.cellsZ[1]);
	const rowTopD = FLAT_D + FLAT_HALF;
	const layer2 = rowTopD + RC_RED + SEC.layerGapM;
	const layer3 = layer2 + 2 * RC_RED + SEC.layerGapM;
	return Object.freeze({
		magnification: LENS_MAGNIFICATION,
		openingR: R,
		capUm: SEC.capUm,
		capM,
		capRedCells: SEC.capUm / RED_DIAMETER_UM.mode,
		capShareOfOpening: capM / (2 * R),
		ySurface,
		yCapBase: ySurface - capM,
		yBottom: -R,
		coreEdgeM: ySurface - capM + R,
		lumenM: SEC.lumenM,
		zFace: SEC.zFace,
		cellsZ: SEC.cellsZ,
		cellZ,
		rowD: FLAT_D,
		rowY: ySurface + FLAT_D,
		rowTopY: ySurface + rowTopD,
		rowPitchMin: LENS.redDrawnM * (RED_DIAMETER_UM.max / RED_DIAMETER_UM.mode) + SEC.rowClearM,
		layers: Object.freeze([layer2, layer3]),
		reddenMax: 0.1,
	});
})();

/**
 * What the lens shows at each station (T-007 fix round; QA M-7, bio B3;
 * the art's back patch per station, the lesson's captions):
 *   view     'enface' (the wall surface in the plane z = LENS.wallZ,
 *            cells flowing over it) | 'section' (LENS_SECTION).
 *   patch    the art's patch: 'lining' (healthy lining, cells long along
 *            the flow), 'capSection' (cap band over the core edge, in
 *            section), 'plaqueLining' (the lining over the plaque at the
 *            throat), 'shoulderLining' (the lining just after the
 *            narrowing), 'clotSurface' (the clot at the crack: platelets
 *            and fibrin; red cells caught in it in the red-clot states).
 *   speed    'healthy' | 'jet' (the throat: drawn at the 2x cap, K raised,
 *            F-064) | 'eddy' (just after a narrowing of 50 % or more:
 *            the slow turning back, D-020 (2), F-186) | 'wall' (by the
 *            lumen there, S1 C.7; still while the flow stands).
 */
export const LENS_CONTENT = Object.freeze({
	upstream: Object.freeze({ view: 'enface', patch: 'lining', speed: 'healthy' }),
	cap: Object.freeze({ view: 'section', patch: 'capSection', speed: 'wall' }),
	throat: Object.freeze({ view: 'enface', patch: 'plaqueLining', speed: 'jet' }),
	after: Object.freeze({ view: 'enface', patch: 'shoulderLining', speed: 'eddy' }),
	downstream: Object.freeze({ view: 'enface', patch: 'lining', speed: 'healthy' }),
	clot: Object.freeze({ view: 'enface', patch: 'clotSurface', speed: 'wall' }),
});

/** The lens's own slow motion in a healthy spot (F-185 (g)): the fastest
 *  lens cell (front of the barrel) at LENS.maxDegS seen from the rim's
 *  distance; two figures, rounded up. */
export const LENS_K = (() => {
	const dMax = SPAN - rcOf('red');
	const v = WALL_SHEAR_RATE * dMax; // m/s of lens at K = 1
	return upTwoFigures(v / (LENS.distance * LENS.maxDegS * DEG));
})();

/** Lanes of the lens (build time). */
export function buildLensLanes({ seed = DEFAULT_SEED, k = 1 } = {}) {
	const rng = createRng(((seed & SEED_MASK) ^ 0x1e45) >>> 0);
	const R = LENS.openingR;
	const lanes = [];
	let id = 0;
	// Half-length of a lane inside the barrel (windowHalf): the cell grows
	// out of the barrel's wall at one end and shrinks into it at the other,
	// never to zero, so no instance in `count` is hidden (render review C3,
	// QA m-2).
	function place(kind, n, type) {
		const rc = rcOf(kind, type);
		const dMin = kind === 'white' ? WHITE_MIN_Y / EQ : LOWEST_LANE_Y / EQ;
		const dMax = SPAN - rc;
		const yMax = R - rc;
		let tries = 0;
		let placed = 0;
		while (placed < n && tries < 20000) {
			tries++;
			const d = dMin + rng() * (dMax - dMin);
			const y = (2 * rng() - 1) * yMax;
			// Scene 1's near-wall densities at the same real distance.
			const w = kindDensity(kind, d * EQ) / (kind === 'platelet' ? 1.35 : 1);
			if (rng() > w) continue;
			let ok = true;
			for (const l of lanes) {
				const dy = l.y - y;
				const dd = l.d - d;
				const min = 0.75 * (rc + l.rc);
				if (dy * dy + dd * dd < min * min) {
					ok = false;
					break;
				}
			}
			if (!ok) continue;
			const L = 2 * windowHalf(y, rc);
			lanes.push({ kind, id: id++, d, y, rc, L, phase: rng() * L, eddy: false, xc: 0, type });
			placed++;
		}
	}
	// The eddy lanes first (red, near the wall, middle of the opening).
	const E = LENS.eddy;
	for (let i = 0; i < E.lanes; i++) {
		const rc = rcOf('red');
		const y = -0.05 + (0.1 * i) / Math.max(1, E.lanes - 1);
		const d = Math.max(LOWEST_LANE_Y / EQ, rc) + E.b + 0.002 * (i % 2);
		const L = 2 * windowHalf(y, rc);
		lanes.push({ kind: 'red', id: id++, d, y, rc, L, phase: ((i + 0.5) / E.lanes) * 2 * Math.PI, eddy: true, xc: (i % 3) * 0.03 - 0.03, type: 0 });
	}
	const red = Math.max(4, Math.round(k * LENS.red)) - E.lanes;
	place('red', red);
	// Platelets: 1 per 16 red, inside F-015's range of 11-36 (rounded up
	// so the lens shows some).
	place('platelet', Math.max(1, Math.ceil((red + E.lanes) * LENS.plateletShare)));
	// White cells: 48 red cells hold 48 / 714 = 0.07 of one (F-015), so the
	// lens draws none (no long hidden lane; render review C3).
	return { lanes, red: red + E.lanes, whitesExpected: (red + E.lanes) / RED_PER_WHITE };
}

/**
 * Lanes of the section view (cap station; LENS_SECTION): a section a few
 * micrometres thick, so the cells lie in one slab (cellsZ) at one depth.
 * Lane d = height of the centre over the cap surface, z = depth. The row:
 * flat red cells (S1 E.2) one largest cell apart, all sliding at the same
 * near-wall speed, so the row stays packed against the cap (F-053, F-055:
 * no cell-free band). Above it two layers of tumbling red cells, each
 * sliding at its own speed (the shear shows), and the platelet(s) in a
 * gap of the first layer (F-015, F-056). No two cells ever cut each
 * other: within a layer they keep their spacing, layers are a cell apart.
 */
export function buildSectionLanes({ seed = DEFAULT_SEED, k = 1 } = {}) {
	const S = LENS_SECTION;
	const rng = createRng(((seed & SEED_MASK) ^ 0x5ec7) >>> 0);
	const lanes = [];
	let id = 0;
	const z = S.cellZ;
	function layer(kind, d, n, rc, offset) {
		const L = 2 * windowHalf(S.ySurface + d, rc);
		const pitch = L / n;
		for (let i = 0; i < n; i++) lanes.push({ kind, id: id++, d, z, rc, L, phase: offset + i * pitch, row: kind === 'red' && d === S.rowD });
		return { L, pitch };
	}
	// The row against the cap.
	const rowL = 2 * windowHalf(S.rowY, RC_RED);
	const rowN = Math.max(2, Math.floor(rowL / S.rowPitchMin));
	const row = layer('red', S.rowD, rowN, RC_RED, rng() * (rowL / rowN));
	// Two layers above it (fewer on the tier scale k, at least one cell).
	const up = [];
	for (const d of S.layers) {
		const L = 2 * windowHalf(S.ySurface + d, RC_RED);
		const n = Math.max(1, Math.round((k * L) / SEC.layerPitchM));
		const off = rng() * (L / n);
		up.push({ d, n, off, ...layer('red', d, n, RC_RED, off) });
	}
	// Platelets in the middle of the first layer's gaps, on the same
	// window and speed: they never meet its cells.
	const first = up[0];
	const rcP = rcOf('platelet');
	const nP = Math.max(SEC.platelets, Math.round((rowN + up[0].n + up[1].n) * LENS.plateletShare));
	for (let i = 0; i < Math.min(nP, first.n); i++) {
		lanes.push({ kind: 'platelet', id: id++, d: first.d, z, rc: rcP, L: first.L, phase: first.off + (i + 0.5) * first.pitch, row: false });
	}
	return {
		lanes,
		red: rowN + up[0].n + up[1].n,
		row: rowN,
		rowPitch: row.pitch,
		layers: up.map((u) => ({ d: u.d, cells: u.n, pitch: u.pitch })),
		upper: up[0].n + up[1].n,
		platelets: lanes.filter((l) => l.kind === 'platelet').length,
	};
}

function makeSectionGroup(kind, name, lanes) {
	const n = lanes.length;
	const laneData = new Float32Array(4 * n);
	const slotData = new Float32Array(4 * n);
	const laneIndex = new Int32Array(n);
	for (let i = 0; i < n; i++) {
		const l = lanes[i];
		laneData[4 * i] = l.d;
		laneData[4 * i + 1] = l.z;
		laneData[4 * i + 2] = l.phase;
		laneData[4 * i + 3] = l.id;
		slotData[4 * i] = 0;
		slotData[4 * i + 1] = l.L;
		slotData[4 * i + 2] = 0;
		slotData[4 * i + 3] = 0;
		laneIndex[i] = l.id;
	}
	return { kind, kindCode: KIND[kind], level: 'lens', section: true, name, count: n, laneData, slotData, laneIndex };
}

/** True red cells in the section's slab (the lumen strip above the cap,
 *  cellsZ deep) at the near-wall density (F-014, F-053), and the mean
 *  drawn count in view -> N (two figures). */
function sectionThinning(lanes) {
	const S = LENS_SECTION;
	const R = LENS.openingR;
	const steps = 200;
	const h = R - S.ySurface;
	let area = 0;
	for (let i = 0; i < steps; i++) {
		const d = ((i + 0.5) / steps) * h;
		const y = S.ySurface + d;
		area += 2 * Math.sqrt(Math.max(R * R - y * y, 0)) * kindDensity('red', d * EQ) * (h / steps);
	}
	const volume = area * (S.cellsZ[1] - S.cellsZ[0]) * EQ * EQ * EQ;
	const trueRed = RED_PER_M3 * volume;
	let shown = 0;
	for (const l of lanes) if (l.kind === 'red') shown += Math.max(0, l.L / 2 - l.rc / 2) / (l.L / 2);
	return { trueRed, shown, N: trueRed / Math.max(shown, 1e-6) };
}

function makeGroup(kind, name, lanes) {
	const n = lanes.length;
	const laneData = new Float32Array(4 * n);
	const slotData = new Float32Array(4 * n);
	const laneIndex = new Int32Array(n);
	for (let i = 0; i < n; i++) {
		const l = lanes[i];
		laneData[4 * i] = l.d;
		laneData[4 * i + 1] = l.y;
		laneData[4 * i + 2] = l.phase;
		laneData[4 * i + 3] = l.id;
		slotData[4 * i] = 0;
		slotData[4 * i + 1] = l.L;
		slotData[4 * i + 2] = l.xc;
		slotData[4 * i + 3] = l.eddy ? -1 : 0;
		laneIndex[i] = l.id;
	}
	return { kind, kindCode: KIND[kind], level: 'lens', name, count: n, laneData, slotData, laneIndex };
}

/** True red cells in the barrel at the near-wall densities (F-014, F-053),
 *  and the mean drawn count in view -> N (two figures on the strip). */
function lensThinning(lanes) {
	const R = LENS.openingR;
	const steps = 200;
	let sum = 0;
	for (let i = 0; i < steps; i++) {
		const d = ((i + 0.5) / steps) * SPAN;
		sum += kindDensity('red', d * EQ) * (SPAN / steps);
	}
	// Scene units of Scene 1 per lens metre: volume scales by EQ^3.
	const volume = Math.PI * R * R * sum * EQ * EQ * EQ;
	const trueRed = RED_PER_M3 * volume;
	let shown = 0;
	// A cell counts as shown while at least half its size (|x| < cl - rc/2).
	for (const l of lanes) if (l.kind === 'red') shown += l.eddy ? 1 : Math.max(0, l.L / 2 - l.rc / 2) / (l.L / 2);
	return { trueRed, shown, N: trueRed / Math.max(shown, 1e-6) };
}

/**
 * @param {{ cutaway: object, seed?: number, k?: number,
 *   ruffle?: THREE.Texture, cellMaterials?: object, materials?: boolean }} options
 */
export function createLensFlow(options) {
	const model = options.cutaway;
	const seed = (options.seed === undefined ? DEFAULT_SEED : options.seed) & SEED_MASK;
	const built = buildLensLanes({ seed, k: options.k || 1 });
	const sectionBuilt = buildSectionLanes({ seed, k: options.k || 1 });
	const uniforms = createFlowUniformSet();
	uniforms.flowHull.value.z = 0;
	uniforms.flowUi.value.w = 0;
	uniforms.flowHead.value.w = 0;
	uniforms.flowHull2.value.w = 1;
	uniforms.flowDep.value.x = 0;
	uniforms.flowAssist.value.set(-1, 0);
	uniforms.flowLumen.value.set(1, 2, 1, seed);
	uniforms.flowModel.value.set(2, LENS.openingR, WALL_DEPTH, EQ);
	uniforms.flowModel2.value.set(0, 0, LENS.eddy.a, LENS.eddy.b);
	// x: separated layer (eddy), y: section view on, z: the cap surface y.
	uniforms.flowModel3.value.set(0, 0, LENS_SECTION.ySurface, 0);
	const enfaceGroups = [
		makeGroup('red', 'Model_Lens_Cell_Red', built.lanes.filter((l) => l.kind === 'red')),
		makeGroup('platelet', 'Model_Lens_Cell_Platelet', built.lanes.filter((l) => l.kind === 'platelet')),
		makeGroup('white', 'Model_Lens_Cell_White', built.lanes.filter((l) => l.kind === 'white')),
	];
	// The section's lanes ride the SAME meshes (names, draws and programs
	// unchanged): their geometry is swapped in at open('cap').
	const sectionGroups = [
		makeSectionGroup('red', 'Model_Lens_Cell_Red', sectionBuilt.lanes.filter((l) => l.kind === 'red')),
		makeSectionGroup('platelet', 'Model_Lens_Cell_Platelet', sectionBuilt.lanes.filter((l) => l.kind === 'platelet')),
	];
	const group = new THREE.Group();
	group.name = 'Model_Lens_Flow';
	group.visible = false;
	const meshes = [];
	/** Per mesh: its en face and section geometries (section null if none). */
	const geos = [];
	const owned = [];
	if (options.materials !== false) {
		let ruffle = options.ruffle;
		if (!ruffle) {
			ruffle = createLeukoRuffleTexture();
			owned.push(ruffle);
		}
		for (const g of enfaceGroups) {
			if (!g.count) continue;
			const kind = g.kind === 'red' ? 'rbc' : g.kind === 'white' ? 'leuko' : 'platelet';
			const lod = g.kind === 'red' ? 'full' : 'detailed';
			// Depth tint of the barrel (ART K.4.2 item 2) through the existing
			// redden uniforms (render note 4.2 item 9): 0 programs, no clone.
			// The art's lens materials when given (createLensCellMaterials of
			// src/bio/lens.js: rbcFull, platelet, leuko); else the same.
			const given = options.cellMaterials && options.cellMaterials[kind === 'rbc' ? 'rbcFull' : kind];
			const material = given || createCellMaterial({ kind, lod, nearFade: true, nearFadeRange: [-1, -2], redden: LENS_REDDEN, ruffle });
			if (!given) material.uniforms.uReddenColor.value.copy(linearColor(PALETTE.bloodHaze));
			const size = g.kind === 'white' ? SIZE * (LEUKO_SIZE[WHITE_TYPES[0].type] || 1) : SIZE;
			applyFlowMotion(material, { kind: g.kind, size, uniforms });
			// Red cells on the 80-triangle mesh under the rbc_full key
			// (render review: the lens's miniature cells).
			const base =
				g.kind === 'red'
					? createRbcGeometry('medium')
					: g.kind === 'platelet'
						? createPlateletGeometry('detailed')
						: createLeukoGeometry('detailed');
			const geometry = buildFlowGeometry(base, g);
			const sg = sectionGroups.find((x) => x.kind === g.kind && x.count > 0);
			const sectionGeometry = sg ? buildFlowGeometry(base, sg) : null;
			const mesh = createFlowMesh(geometry, material, g);
			group.add(mesh);
			meshes.push(mesh);
			geos.push({ enface: geometry, section: sectionGeometry, enfaceCount: g.count, sectionCount: sg ? sg.count : 0 });
			owned.push(geometry, base);
			if (sectionGeometry) owned.push(sectionGeometry);
			if (!given) owned.push(material);
		}
	}
	for (const m of meshes) m.geometry.instanceCount = 0;
	const thinEnface = lensThinning(built.lanes);
	const thinSection = sectionThinning(sectionBuilt.lanes);
	const state = {
		open: false,
		station: null,
		/** Model x of the spot (the station's, or the one open() was given). */
		x: 0,
		/** The station's content (LENS_CONTENT) and whether it is the section. */
		content: null,
		section: false,
		/** True shear factor of the spot (x the healthy wall shear). */
		cTrue: 1,
		/** Drawn speed / healthy lens speed (the sound's `speed`). */
		ratio: 1,
		K: LENS_K,
		eddy: false,
		G: 0,
		eddyAngle: 0,
		calm: false,
		q: 1,
		labelKey: 'slowMotion',
	};
	const pt = {};
	const plaqueTmp = {};

	/** Lane set and mesh geometries of the view (no allocation). */
	function setView(section) {
		state.section = section;
		uniforms.flowModel3.value.y = section ? 1 : 0;
		for (let i = 0; i < meshes.length; i++) {
			const g = geos[i];
			const useSection = section && g.section;
			const geo = useSection ? g.section : g.enface;
			if (meshes[i].geometry !== geo) meshes[i].geometry = geo;
			geo.instanceCount = state.open ? (useSection ? g.sectionCount : section ? 0 : g.enfaceCount) : 0;
			meshes[i].visible = geo.instanceCount > 0;
		}
	}

	/** Read the spot from the model (cheap; every frame while open). */
	function readSpot() {
		const name = state.station;
		if (!name) return;
		const ms = model.state;
		const RL = model.lumenAt(state.x);
		const q = ms.q;
		state.q = q;
		const share = RL / MODEL_LUMEN_R;
		const eddy =
			name === 'after' && model.geometry.narrowing >= LENS.eddy.minNarrowing && q > 0.05 && ms.K > 0;
		state.eddy = eddy;
		// Separated zone: slow, the outer layer moves on at half the
		// healthy near-wall speed (authored), the inner layer drifts back.
		const c = eddy ? 0.5 * q : (q / Math.max(share * share * share, 1e-6));
		state.cTrue = c;
		state.ratio = c >= 1 ? Math.min(c, LENS.speedRatioMax) : c;
		state.K = c > LENS.speedRatioMax ? upTwoFigures((LENS_K * c) / LENS.speedRatioMax) : LENS_K;
		state.labelKey = q > 1e-4 ? 'slowMotion' : 'still';
		uniforms.flowHull2.value.w = eddy ? 1 : c;
		uniforms.flowModel2.value.x = eddy ? 1 : 0;
		uniforms.flowModel3.value.x = eddy ? LENS.eddy.sepDepth : 0;
	}

	const api = {
		group,
		meshes,
		uniforms,
		lanes: built,
		sectionLanes: sectionBuilt,
		state,
		/** The lane groups in force (the section's at the cap station);
		 *  audits iterate these with lensCellAt. */
		get groups() {
			return state.section ? sectionGroups : enfaceGroups;
		},
		enfaceGroups,
		sectionGroups,
		/**
		 * Open the lens on a station of MODEL_STATIONS (cells shown).
		 * `x` = the model x of the spot when the room's station table puts
		 * it elsewhere (xr STATION_TABLE[name].x); default MODEL_STATIONS.
		 */
		open(name, { x } = {}) {
			if (MODEL_STATIONS[name] === undefined) throw new Error(`lens.open: unknown station "${name}"`);
			state.open = true;
			state.station = name;
			state.x = Number.isFinite(x) ? x : xOfXi(MODEL_STATIONS[name]);
			state.content = LENS_CONTENT[name];
			setView(state.content.view === 'section');
			readSpot();
			group.visible = true;
			return state;
		},
		/** Closed: every lens mesh count 0 (render review C3). */
		close() {
			state.open = false;
			for (const m of meshes) m.geometry.instanceCount = 0;
			group.visible = false;
		},
		/** Deterministic picture: travel to `seconds` after opening. */
		seek(seconds = 0) {
			readSpot();
			state.G = (WALL_SHEAR_RATE * state.ratio * Math.max(0, seconds)) / LENS_K;
			state.eddyAngle = state.eddy ? ((2 * Math.PI) / LENS.eddy.seconds) * seconds : 0;
			uniforms.flowG.value = state.G;
			uniforms.flowModel2.value.y = state.eddyAngle;
		},
		update(delta) {
			if (!state.open || !(delta > 0)) return;
			const dt = delta > MAX_STEP_SECONDS ? MAX_STEP_SECONDS : delta;
			readSpot();
			if (!state.calm && model.state.running && !model.state.calm) {
				// Displayed: drawn speed = healthy lens speed x ratio.
				state.G += (WALL_SHEAR_RATE * state.ratio * dt) / LENS_K;
				if (state.eddy) state.eddyAngle += ((2 * Math.PI) / LENS.eddy.seconds) * dt * Math.min(1, state.q);
			}
			uniforms.flowG.value = state.G;
			uniforms.flowModel2.value.y = state.eddyAngle;
		},
		setCalm(on) {
			state.calm = !!on;
		},
		/**
		 * What the open station shows, for the art's patch and the lesson's
		 * captions (event time; reuses one object): station, view, patch,
		 * speed (LENS_CONTENT), the model's age and plaque stage there
		 * (plaqueAtU01: 'dots' 'streak' 'pool' 'cap' 'thinCap'), healed,
		 * flowing, eddy, and `section` = LENS_SECTION in the section view.
		 */
		describe(out = {}) {
			const c = state.content;
			out.station = state.station;
			out.view = c ? c.view : null;
			out.patch = c ? c.patch : null;
			out.speed = c ? c.speed : null;
			const p = model.params;
			plaqueAtU01(p.age, plaqueTmp, p.heal || 0);
			out.age = p.age;
			out.stage = plaqueTmp.stage;
			out.capExists = plaqueTmp.capExists;
			out.healed = !!p.heal;
			out.clot = p.clot || 0;
			out.flowing = state.q > 1e-4;
			out.eddy = state.eddy;
			out.section = state.section ? LENS_SECTION : null;
			return out;
		},
		/** Strip values while the lens is open (Simplification 41). */
		labels: {
			magnification: LENS_MAGNIFICATION,
			magnificationLabel: twoFigures(LENS_MAGNIFICATION),
			/** «1 м={UM} мкм» (SCRIPT STRIP.fld.scale.9, F-185 (h)): micrometres
			 *  of tissue per metre drawn, from the magnification shown. */
			umPerMetre: Math.round(1e6 / twoFigures(LENS_MAGNIFICATION)),
			get K() {
				return state.K;
			},
			get Klabel() {
				return twoFigures(state.K);
			},
			/** The lens's own thinning 1/N in the view in force. */
			get N() {
				return state.section ? thinSection.N : thinEnface.N;
			},
			get Nlabel() {
				return twoFigures(state.section ? thinSection.N : thinEnface.N);
			},
			get trueRedInLens() {
				return state.section ? thinSection.trueRed : thinEnface.trueRed;
			},
			get drawnRedInView() {
				return state.section ? thinSection.shown : thinEnface.shown;
			},
			scaleBarUm: LENS.scaleBarUm,
			scaleBarM: LENS.scaleBarUm * 1e-6 * LENS_MAGNIFICATION,
			/** The cap in section (S2-06.cap.2 may stand only while true). */
			get capSection() {
				return state.open && state.section;
			},
			capUm: LENS_SECTION.capUm,
			capRedCells: LENS_SECTION.capRedCells,
			/** NOTE.note.3 (model tubes) while the back-eddy is shown. */
			get eddyShown() {
				return state.open && state.eddy;
			},
			get key() {
				return state.labelKey;
			},
		},
		/** The lens's flow sound (SOUND_LIST I.3 / I.6, F-165 FN-U-S1):
		 *  `speed` follows the drawn speed (1..2; below 1 in a slow spot),
		 *  `swirl` 0 everywhere; `flow` = the model's q. Anchor: the
		 *  station point in the model frame. */
		getSound(out = {}) {
			out.flow = state.q;
			out.speed = Math.max(0.5, Math.min(LENS.speedRatioMax, state.ratio));
			out.swirl = 0;
			if (state.station) {
				model.stationPoint(state.station, pt);
				out.x = pt.x;
				out.y = pt.y;
				out.z = pt.z;
			}
			return out;
		},
		dispose() {
			group.removeFromParent();
			for (const o of owned) o.dispose();
		},
	};
	return api;
}

/** CPU twin of the chunk in mode 2 (audits): centre of instance i of a
 *  lane group of the lens (en face or section). out.d = the lane's
 *  distance from the surface it flows over; out.scale the drawn share. */
export function lensCellAt(lens, group, i, out) {
	const U = lens.uniforms;
	const ld = group.laneData;
	const sd = group.slotData;
	const rc = rcOf(group.kind, 0);
	let d = ld[4 * i];
	const y = ld[4 * i + 1];
	const R = U.flowModel.value.y;
	let x;
	if (!group.section && sd[4 * i + 3] < 0 && U.flowModel2.value.x > 0.5) {
		const th = ld[4 * i + 2] - U.flowModel2.value.y;
		x = sd[4 * i + 2] + U.flowModel2.value.z * Math.cos(th);
		d += U.flowModel2.value.w * Math.sin(th);
	} else {
		const L = sd[4 * i + 1];
		const t = ld[4 * i + 2] + (d - U.flowModel3.value.x) * U.flowG.value;
		const m = Math.floor(t / L);
		x = t - m * L - 0.5 * L;
	}
	if (group.section) {
		const ys = U.flowModel3.value.z + d;
		out.pos[0] = x;
		out.pos[1] = ys;
		out.pos[2] = y;
		out.scale = Math.min(1, Math.max(0, (R - Math.hypot(x, ys)) / rc));
		out.cl = Math.sqrt(Math.max(R * R - ys * ys, 0));
	} else {
		out.pos[0] = x;
		out.pos[1] = y;
		out.pos[2] = d - U.flowModel.value.z;
		out.scale = Math.min(1, Math.max(0, (R - Math.hypot(x, y)) / rc));
		out.cl = Math.sqrt(Math.max(R * R - y * y, 0));
	}
	out.section = !!group.section;
	out.d = d;
	out.rc = rc;
	return out;
}
