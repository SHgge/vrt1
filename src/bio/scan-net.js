/**
 * @file The fibrin NET as a still copy for the scan plate (owner:
 * cell-lookdev-artist). ART_BIBLE D.11 item 2 "Net copy on the scan plate"
 * and A.4 (a) "Scan-plate copies"; SCENES Scene 3 (S3-04, and S3-03 on the
 * routes without S3-04): the net of threads is TAUGHT here, because in the
 * world a thread is 3-6 px.
 *
 * What it shows: a piece of the net about 0.46 m of scene across (23 um),
 * long, nearly straight threads at several depths, most branch points
 * joining three threads [F-106, F-109], a slight sag on each thread, no free
 * thread end inside the piece (every thread ends on another thread or at
 * the cut edge of the piece), and two red cells held in it, threads draped
 * over and behind them [F-107]. Every opening is smaller than a red cell
 * [F-110; D.11 "wrong if"]: the build measures the largest empty circle of
 * the drawn net (a distance transform at load time) and adds threads until
 * it is under OPEN_MAX.
 *
 * Sizes on the plate (FACE 8 degrees at the shell): the piece fills 85 % of
 * the face (about 130 of 150 px), the red cell about 45 px, a thread keeps
 * the drawn 2 cm width of the world (FIBRIN.drawnWidthM), about 6 px; the
 * label of X-08 states the factor (`userData.exaggerationFactor`).
 *
 * Cost: 2 draws (threads: one InstancedMesh of five-sided open prisms, 10
 * triangles each, the five-sided form exists only on the plate (D.11 c);
 * red cells: one InstancedMesh of 2 scan-LOD cells, 960 triangles each).
 * Programs: the red cells share the program of the other plate copies
 * (Cell_RBC_Scan: rbc / scan / fog off); the threads add ONE (tissue
 * fibrin, fog off, instance colour for the depth tint). Both meshes live
 * under the plate group, which the worlds register for the warm-up
 * (`deviceObjects` -> registerWarmObjects). Rest frame: fog off on both
 * materials (ART B.2, UI-20), so world fades and the haze never mix it.
 *
 * Names: group Cell_FibrinNet_Scan; meshes Cell_FibrinNet_Scan_Threads and
 * Cell_FibrinNet_Scan_RBC. Exaggeration hook on the threads: 'enlarged'
 * (X-08) with the factor of the world's threads.
 */
import * as THREE from 'three';

import { FIBRIN } from './clot.js';
import { SIZES } from './palette.js';
import { createCellMaterial } from './cell-material.js';
import { createCellMesh } from './cells.js';
import { createTissueMaterial } from './tissue-material.js';
import { seededRandom } from './noise.js';
import { setFogAmount } from '../render/fog.js';

/** Radius of the piece of net, scene metres (D.11: 0.4-0.5 m across). */
const PIECE_R = 0.23;
/** Half depth of the slab the threads lie in (scene metres). */
const SLAB = 0.065;
/** Largest opening allowed (diameter, scene m): well under a red cell. */
const OPEN_MAX = 0.07;
/** Sample spacing along a thread (one prism per step). */
const STEP = 0.036;
/** Five-sided prism radius: drawn width 2 cm across the flats' corners. */
const THREAD_R = FIBRIN.drawnWidthM / 2;
const SIDES = 5;
/** Instance ceiling (10 triangles each); the build stops well below. */
const MAX_SEGMENTS = 320;
/** Share of the plate face the piece fills. */
const FILL = 0.85;

/** The two red cells held in the piece (local frame: +Z towards E). */
const CELLS = [
	{ p: [-0.035, 0.03, 0.0], e: [1.12, 0.32, 0.0] },
	{ p: [0.125, -0.115, -0.03], e: [0.45, -0.75, 0.35] },
];
const CELL_R = SIZES.rbcDiameter / 2;
const CELL_HALF = SIZES.rbcRim / 2;

/** An open five-sided prism along +Y from 0 to 1 (10 triangles). */
function prismGeometry(r) {
	const pos = [];
	const nor = [];
	for (const y of [0, 1])
		for (let k = 0; k < SIDES; k++) {
			const ang = (k / SIDES) * Math.PI * 2;
			pos.push(Math.cos(ang) * r, y, Math.sin(ang) * r);
			nor.push(Math.cos(ang), 0, Math.sin(ang));
		}
	const idx = [];
	for (let k = 0; k < SIDES; k++) {
		const a = k;
		const b = (k + 1) % SIDES;
		idx.push(a, b + SIDES, b, a, a + SIDES, b + SIDES);
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
	g.setIndex(idx);
	g.name = 'Geo_FibrinNet_Prism5';
	return g;
}

/**
 * Builds the net as polylines (deterministic; seed fixed). Exported for
 * the audit / tests: { fibres: [[x,y,z][]], junctions, openMax }.
 */
export function buildScanNet(seed = 20261204) {
	const random = seededRandom(seed);
	const cellFrames = CELLS.map((c) => {
		const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...c.e));
		return { p: new THREE.Vector3(...c.p), q, qi: q.clone().invert() };
	});
	const tmp = new THREE.Vector3();
	// A point inside a cell (plus the thread's radius and a small gap) is
	// pushed along the cell axis to the nearer face: the thread drapes over
	// the cell or runs behind it, never through it.
	function drape(pt) {
		for (const f of cellFrames) {
			tmp.set(pt[0], pt[1], pt[2]).sub(f.p).applyQuaternion(f.qi);
			const rho = Math.hypot(tmp.x, tmp.z);
			const reach = CELL_R + THREAD_R + 0.008;
			if (rho >= reach) continue;
			const t = Math.min(1, Math.max(0, (rho - CELL_R * 0.72) / (reach - CELL_R * 0.72)));
			const need = (CELL_HALF + THREAD_R + 0.004) * (1 - t * t * (3 - 2 * t)) + 0.002;
			if (Math.abs(tmp.y) >= need) continue;
			tmp.y = tmp.y >= 0 ? need : -need;
			tmp.applyQuaternion(f.q).add(f.p);
			pt[0] = tmp.x;
			pt[1] = tmp.y;
			pt[2] = tmp.z;
		}
		return pt;
	}
	const fibres = [];
	let junctions = 0;
	// polyline from a to b with a slight sag (bow sideways and in depth)
	function lay(a, b) {
		const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
		const n = Math.max(2, Math.round(len / STEP));
		const bow = (0.006 + 0.016 * random()) * (random() < 0.5 ? -1 : 1);
		const bowZ = -(0.004 + 0.01 * random());
		// sideways in the plate plane: perpendicular to the chord
		const sx = -(b[1] - a[1]) / (len || 1);
		const sy = (b[0] - a[0]) / (len || 1);
		const pts = [];
		for (let i = 0; i <= n; i++) {
			const t = i / n;
			const s = Math.sin(Math.PI * t);
			const p = [
				a[0] + (b[0] - a[0]) * t + sx * bow * s,
				a[1] + (b[1] - a[1]) * t + sy * bow * s,
				a[2] + (b[2] - a[2]) * t + bowZ * s,
			];
			pts.push(i === 0 || i === n ? p : drape(p));
		}
		return pts;
	}
	// a point on the cut edge of the piece, at depth z
	const edge = (ang, z) => [Math.cos(ang) * PIECE_R, Math.sin(ang) * PIECE_R, z];
	const depth = () => (random() * 2 - 1) * SLAB;
	// 1. Long threads across the whole piece (edge to edge), at every depth;
	//    the first ones pass over / behind the red cells so they are HELD.
	const through = [
		[CELLS[0].p, 0.35, 0.05],
		[CELLS[0].p, 2.2, -0.05],
		[CELLS[0].p, 1.25, 0.04],
		[CELLS[1].p, 0.9, 0.05],
		[CELLS[1].p, 2.6, -0.03],
	];
	for (const [c, ang, z] of through) {
		const dx = Math.cos(ang);
		const dy = Math.sin(ang);
		// the chord through c along (dx, dy): its two ends on the edge
		const b = c[0] * dx + c[1] * dy;
		const cc = c[0] * c[0] + c[1] * c[1] - PIECE_R * PIECE_R;
		const r = Math.sqrt(Math.max(0, b * b - cc));
		const t0 = -b - r;
		const t1 = -b + r;
		const a = [c[0] + dx * t0, c[1] + dy * t0, z + (random() - 0.5) * 0.03];
		const e = [c[0] + dx * t1, c[1] + dy * t1, z + (random() - 0.5) * 0.03];
		fibres.push(lay(a, e));
	}
	for (let k = 0; k < 2; k++) {
		const a0 = random() * Math.PI * 2;
		const a1 = a0 + Math.PI * (0.55 + 0.6 * random());
		fibres.push(lay(edge(a0, depth()), edge(a1, depth())));
	}

	// 2. Branches: from a point of one thread to a point of another (a
	//    three-way junction at each end), or out to the edge; added until
	//    every opening is smaller than OPEN_MAX.
	const grid = createGapGrid();
	let segs = fibres.reduce((n, f) => n + f.length - 1, 0);
	let openMax = grid.measure(fibres, cellFrames);
	let guard = 0;
	while (openMax.d > OPEN_MAX && segs < MAX_SEGMENTS - 12 && guard++ < 400) {
		// start near the largest opening: the thread nearest its centre
		const target = openMax.at;
		let host = fibres[0];
		let hostI = 1;
		let best = Infinity;
		for (const f of fibres)
			for (let i = 1; i < f.length - 1; i++) {
				const d = Math.hypot(f[i][0] - target[0], f[i][1] - target[1]);
				if (d < best && d > 0.02) {
					best = d;
					host = f;
					hostI = i;
				}
			}
		const a = host[hostI].slice();
		// run through the opening's centre to the next thread beyond it
		const dx = target[0] - a[0];
		const dy = target[1] - a[1];
		const dl = Math.hypot(dx, dy) || 1;
		let endP = null;
		let bestE = Infinity;
		for (const f of fibres) {
			if (f === host) continue;
			for (let i = 1; i < f.length - 1; i++) {
				const ex = f[i][0] - a[0];
				const ey = f[i][1] - a[1];
				const along = (ex * dx + ey * dy) / dl;
				const across = Math.abs(ex * dy - ey * dx) / dl;
				if (along < dl + 0.02 || across > 0.35 * along) continue;
				const score = along + 1.5 * across;
				if (score < bestE) {
					bestE = score;
					endP = f[i].slice();
				}
			}
		}
		if (!endP) {
			// out to the cut edge of the piece beyond the opening
			const ang = Math.atan2(dy, dx) + (random() - 0.5) * 0.4;
			endP = edge(ang, depth());
		} else junctions++;
		junctions++;
		const f = lay(a, endP);
		fibres.push(f);
		segs += f.length - 1;
		openMax = grid.measure(fibres, cellFrames);
	}
	return { fibres, junctions, openMax: openMax.d, segments: segs, cells: cellFrames };
}

/**
 * Largest empty circle of the net seen from E (projection on the plate
 * plane): threads and red cells are filled, the outside of the piece is
 * filled, a chamfer distance transform gives the largest inscribed circle.
 */
function createGapGrid() {
	const N = 96;
	const cell = (2 * PIECE_R) / N;
	const d = new Float32Array(N * N);
	const BIG = 1e9;
	const ix = (x) => Math.floor((x + PIECE_R) / cell);
	function stamp(x, y, r) {
		const i0 = Math.max(0, ix(x - r));
		const i1 = Math.min(N - 1, ix(x + r));
		const j0 = Math.max(0, ix(y - r));
		const j1 = Math.min(N - 1, ix(y + r));
		for (let j = j0; j <= j1; j++)
			for (let i = i0; i <= i1; i++) {
				const cx = -PIECE_R + (i + 0.5) * cell;
				const cy = -PIECE_R + (j + 0.5) * cell;
				if ((cx - x) ** 2 + (cy - y) ** 2 <= r * r) d[j * N + i] = 0;
			}
	}
	const v = new THREE.Vector3();
	return {
		measure(fibres, cellFrames) {
			for (let j = 0; j < N; j++)
				for (let i = 0; i < N; i++) {
					const cx = -PIECE_R + (i + 0.5) * cell;
					const cy = -PIECE_R + (j + 0.5) * cell;
					d[j * N + i] = cx * cx + cy * cy > PIECE_R * PIECE_R ? 0 : BIG;
				}
			for (const f of fibres)
				for (let k = 0; k < f.length - 1; k++) {
					const a = f[k];
					const b = f[k + 1];
					const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (cell * 0.5)) + 1;
					for (let s = 0; s <= n; s++)
						stamp(a[0] + ((b[0] - a[0]) * s) / n, a[1] + ((b[1] - a[1]) * s) / n, THREAD_R);
				}
			// a red cell fills its outline (sampled on its rim, projected)
			for (const fr of cellFrames)
				for (let s = 0; s < 48; s++)
					for (const rr of [0.25, 0.5, 0.75, 1]) {
						const ang = (s / 48) * Math.PI * 2;
						v.set(Math.cos(ang) * CELL_R * rr, 0, Math.sin(ang) * CELL_R * rr)
							.applyQuaternion(fr.q)
							.add(fr.p);
						stamp(v.x, v.y, CELL_R * 0.3);
					}
			// two-pass chamfer (3-4) distance transform, in cells
			const at = (i, j) => (i < 0 || j < 0 || i >= N || j >= N ? 0 : d[j * N + i]);
			for (let j = 0; j < N; j++)
				for (let i = 0; i < N; i++) {
					const k = j * N + i;
					if (d[k] === 0) continue;
					d[k] = Math.min(d[k], at(i - 1, j) + 3, at(i, j - 1) + 3, at(i - 1, j - 1) + 4, at(i + 1, j - 1) + 4);
				}
			let best = 0;
			let bi = 0;
			let bj = 0;
			for (let j = N - 1; j >= 0; j--)
				for (let i = N - 1; i >= 0; i--) {
					const k = j * N + i;
					if (d[k] === 0) continue;
					d[k] = Math.min(d[k], at(i + 1, j) + 3, at(i, j + 1) + 3, at(i + 1, j + 1) + 4, at(i - 1, j + 1) + 4);
					if (d[k] > best) {
						best = d[k];
						bi = i;
						bj = j;
					}
				}
			// radius in m = chamfer / 3 cells; diameter of the empty circle
			return {
				d: 2 * (best / 3) * cell,
				at: [-PIECE_R + (bi + 0.5) * cell, -PIECE_R + (bj + 0.5) * cell],
			};
		},
	};
}

/**
 * The net copy for the scan plate. Add `group` to the plate's group; it
 * is hidden until `group.visible = true` (the plate's setCell('net')).
 * @param {object} o
 * @param {object} o.textures  getTissueTextures()
 * @param {number} o.size  side of the plate face in metres (the plate's
 *                         `Cockpit_ScanPlate_Face` plane)
 * @returns {{ group: THREE.Group, threads: THREE.InstancedMesh, cells: THREE.InstancedMesh, report: object }}
 */
export function createScanPlateNet(o) {
	const net = buildScanNet();
	const group = new THREE.Group();
	group.name = 'Cell_FibrinNet_Scan';
	group.visible = false;
	const s = (FILL * o.size) / (2 * PIECE_R);
	group.scale.setScalar(s);
	// in front of the face, a little turned so the depth of the net reads
	group.position.set(0, 0, 0.05);
	group.rotation.set(-0.22, 0.18, 0);

	// Threads: one InstancedMesh, depth tint by instance colour (the near
	// threads full Fibrin Thread, the far ones dimmer: the eye reads a
	// three-dimensional net, not a flat web; D.11 "wrong if").
	const rows = [];
	for (const f of net.fibres)
		for (let i = 0; i < f.length - 1; i++) rows.push([f[i], f[i + 1]]);
	const geo = prismGeometry(THREAD_R);
	// The program of the clot's fibrin and tethers (TISSUE_BIRTH +
	// GROW_LENGTH, instance colour, double-sided, fogged): every thread is
	// born long ago (birth -1e9, span 1 = fully grown at any clock), and the
	// rest frame is fog amount 0, not `fog = false` (T-006 R-1, D-016).
	geo.setAttribute('aBirth', new THREE.InstancedBufferAttribute(new Float32Array(rows.length * 2).map((_, k) => (k % 2 ? 1 : -1e9)), 2));
	const mat = createTissueMaterial({
		kind: 'fibrin',
		textures: o.textures,
		defines: { TISSUE_BIRTH: '', TISSUE_GROW_LENGTH: '' },
		doubleSide: true,
		name: 'Bio_Tissue_fibrin_scan',
	});
	setFogAmount(mat, 0);
	const threads = new THREE.InstancedMesh(geo, mat, rows.length);
	threads.name = 'Cell_FibrinNet_Scan_Threads';
	threads.frustumCulled = false;
	threads.renderOrder = 0;
	const m = new THREE.Matrix4();
	const q = new THREE.Quaternion();
	const dir = new THREE.Vector3();
	const pos = new THREE.Vector3();
	const scl = new THREE.Vector3();
	const col = new THREE.Color();
	const Y = new THREE.Vector3(0, 1, 0);
	rows.forEach(([a, b], i) => {
		dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
		const len = dir.length();
		dir.normalize();
		// overlap the joints by the radius: no gap at a bend
		pos.set(a[0], a[1], a[2]).addScaledVector(dir, -THREAD_R * 0.5);
		q.setFromUnitVectors(Y, dir);
		scl.set(1, len + THREAD_R, 1);
		threads.setMatrixAt(i, m.compose(pos, q, scl));
		const z = (a[2] + b[2]) / 2;
		const k = 0.62 + 0.38 * Math.min(1, Math.max(0, (z + SLAB) / (2 * SLAB)));
		threads.setColorAt(i, col.setScalar(k));
	});
	threads.instanceMatrix.needsUpdate = true;
	threads.instanceColor.needsUpdate = true;
	threads.userData.exaggeration = 'enlarged'; // X-08 (the world's factor)
	threads.userData.exaggerationFactor = FIBRIN.factor;
	threads.userData.trianglesPerInstance = SIDES * 2;

	// Red cells held in the net: the plate's red-cell program (scan LOD,
	// rest frame).
	const cellMat = createCellMaterial({ kind: 'rbc', lod: 'scan', restFrame: true });
	const cells = createCellMesh({ kind: 'rbc', lod: 'scan', capacity: CELLS.length, material: cellMat, name: 'Cell_FibrinNet_Scan_RBC', salt: 41 });
	const bv = cells.geometry.getAttribute('aBioVar');
	net.cells.forEach((fr, i) => {
		cells.setMatrixAt(i, m.compose(fr.p, fr.q, scl.set(1, 1, 1)));
		bv.array[i * 4] = 1; // true 7.8 um: the scale reference of the piece
		bv.array[i * 4 + 1] = 1;
	});
	bv.needsUpdate = true;
	cells.instanceMatrix.needsUpdate = true;
	cells.count = CELLS.length;
	cells.renderOrder = 0;

	group.add(cells, threads);
	const report = {
		segments: rows.length,
		fibres: net.fibres.length,
		junctions: net.junctions,
		openMaxM: Math.round(net.openMax * 1000) / 1000,
		redCellM: SIZES.rbcDiameter,
		triangles: rows.length * SIDES * 2 + CELLS.length * cells.userData.trianglesPerInstance,
		draws: 2,
		scale: s,
	};
	group.userData.report = report;
	return { group, threads, cells, report };
}
