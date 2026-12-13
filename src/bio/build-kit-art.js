/**
 * @file "Build the model" (S5-05): the kit's six bins with a real look and
 * the five build pieces, and what each placement plays on the cutaway
 * (owner: cell-lookdev-artist; the bins' places, targets, marks and the
 * one-press logic are src/core/build-kit.js's; the step logic and the
 * words are the lesson's). ART_BIBLE K.2.5 state 15, K.5; bio review
 * bio-2026-12-05-T-007-visual B4 (each placement plays the cutaway's own
 * states; no piece ever rests in the lumen); D-024 (2).
 *
 * The bins: six specimen trays standing in the bins' places (src/core
 * gives the centres), each tray a graphite board with a steel lip, facing
 * E, its contents mounted on it at the model's cell scale (N of the
 * cutaway: a red cell 13.4 mm, F-185 (a)), so a bin shows what its piece
 * IS, never a word on it:
 *   red          about 24 red cells (biconcave discs), loose, a few in a
 *                short stack
 *   platelets    about 48 platelets (pale lens-shaped fragments)
 *   white        four white cells (pale, ruffled; one monocyte larger)
 *   cholesterol  Lipid Yellow droplets with a few flat cholesterol
 *                crystal plates (Crystal Glass) - fat, not a cell
 *   fibrin       a loose tangle of thin pale branching strands
 *   wall         a slab of the wall's three layers (Cap Ivory, Media
 *                Rose, Adventitia Linen), as on the cut face
 * A bin whose piece came out shows an empty tray.
 *
 * The pieces: a small cluster of the same things appears AT its spot on
 * the cut face (inside the wall for cholesterol and the white cells; ON
 * the cap at the crack for platelets, fibrin and red cells), and is taken
 * into the model while the model plays that step's states (BUILD_PLAN),
 * so after each placement only the model shows it. A piece is never left
 * standing: it shrinks into the wall within the first 70 % of the run and
 * is hidden from then on (also when the kit's end-of-step call shows the
 * piece "1"). Pieces sit IN FRONT of the cut face (z >= 0 of Model_Root),
 * never inside the open half of the channel (bio B4).
 *
 * Programs: 0 new. Trays and the wall, fat and fibrin contents: the stock
 * std + map program (the room's `Room_MatteA` key) with one small atlas
 * painted at load (256 x 256, 0.33 MiB). Cells: the STATIC cell programs
 * of the scan plates (`Bio_Cell_*_scan` keys: BIO_NEAR_FADE compiled, its
 * range inert; fog amount 1 so the fade and the calm glass reach them).
 * Draws: trays 1 + one per non-empty bin (6) = 7 at most; a piece 1-2
 * while it shows.
 *
 * Names: Room_KitArt (group), Room_KitTrays, Room_KitBinBody_<key>
 * (content of a bin), Model_BuildPiece_<key> (in Model_Root).
 * Exaggeration hooks: the cell contents and pieces 'enlarged' (X-24, the
 * cutaway's N); fibrin strands 'enlarged' (drawn thicker than true).
 *
 *   const art = createBuildKitArt({ cutaway, ruffle });
 *   const kit = createBuildKit({ ..., zones: art.zones, hooks: art.hooks });
 *   art.placeBins((key) => kit.binCentre(key)); root.add(art.group);
 *   onKit: 'step-end' -> art.endStep(e.step)
 */
import * as THREE from 'three';

import { CUTAWAY, CUTAWAY_CELLS, CUTAWAY_LAYOUT, STATES, cutawaySection } from './cutaway.js';
import { U01_PALETTE } from './palette.js';
import { createCellMaterial } from './cell-material.js';
import { createCellMesh } from './cells.js';
import { createLeukoRuffleTexture } from './small-cells.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seededRandom } from './noise.js';

const DEG = Math.PI / 180;

/** Story order of the pieces (src/core/build-kit.js BUILD_ORDER). */
export const KIT_PIECES = Object.freeze(['cholesterol', 'white', 'platelets', 'fibrin', 'red']);
/** All six bins (src/core DEFAULT_BINS keys). */
export const KIT_BINS = Object.freeze(['red', 'cholesterol', 'fibrin', 'white', 'wall', 'platelets']);

/**
 * What each placement plays on the cutaway (bio B4), as runs of `seek`:
 * [from, to, f0, f1, s0, s1]: while the step's run fraction f goes f0..f1
 * the model is sought between the two states at s0..s1 (smoothed). Each
 * run is at most 3 s (KIT.runS), then still at its end state.
 */
export const BUILD_PLAN = Object.freeze([
	// 1 cholesterol: the fatty streak INSIDE the wall (age 25)
	Object.freeze({ key: 'cholesterol', runs: [['build', 'mark25', 0, 1, 0, 1]], end: 'mark25' }),
	// 2 white cells: they gather and a core grows inside the wall (45), then
	// the cap forms over it and the channel narrows (today)
	Object.freeze({ key: 'white', runs: [['mark25', 'mark45', 0, 0.5, 0, 1], ['mark45', 'today', 0.5, 1, 0, 1]], end: 'today' }),
	// 3 platelets: the cap cracks, platelets stick AT the crack: pale clot
	Object.freeze({ key: 'platelets', runs: [['today', 'crack', 0, 0.35, 0, 1], ['crack', 'paleClot', 0.35, 1, 0, 1]], end: 'paleClot' }),
	// 4 fibrin: the mesh over that clot (the first half of the red clot)
	Object.freeze({ key: 'fibrin', runs: [['paleClot', 'redClot', 0, 1, 0, 0.5]], end: ['paleClot', 'redClot', 0.5] }),
	// 5 red cells caught in the mesh: the red clot
	Object.freeze({ key: 'red', runs: [['paleClot', 'redClot', 0, 1, 0.5, 1]], end: 'redClot' }),
]);

const smooth = (t) => {
	const x = Math.min(1, Math.max(0, t));
	return x * x * (3 - 2 * x);
};

/* ------------------------------------------------------------------ */
/* Spots on the cut face                                                */
/* ------------------------------------------------------------------ */

/** A piece's cluster on the cut face (model metres): flat, so it lies in
 *  the wall band under its spot and never reaches into the channel. */
const PIECE_SPREAD = Object.freeze([0.045, 0.008]);

const sec = {};
/** Model-frame spot of each piece (Model_Root: x along, y up, z to E). */
function pieceSpots() {
	const C = CUTAWAY;
	// inside the inner layer, under the lining of the young wall (build)
	cutawaySection(-0.02, STATES.mark25, sec);
	const wallLow = sec.lumenBottom - 0.007;
	cutawaySection(0.02, STATES.mark45, sec);
	const wallLow2 = sec.lumenBottom - 0.008;
	// on the cap at the crack (today's lumen floor there)
	cutawaySection(C.crackX, STATES.today, sec);
	const crackY = sec.lumenBottom;
	cutawaySection(C.crackX + 0.03, STATES.today, sec);
	const crackY2 = sec.lumenBottom;
	cutawaySection(C.crackX + 0.06, STATES.today, sec);
	const crackY3 = sec.lumenBottom;
	const slope = (x, st) => {
		cutawaySection(x - 0.01, st, sec);
		const a = sec.lumenBottom;
		cutawaySection(x + 0.01, st, sec);
		return Math.atan2(sec.lumenBottom - a, 0.02);
	};
	return [
		{ x: -0.02, y: wallLow, z: 0.004, slope: slope(-0.02, STATES.mark25) },
		{ x: 0.02, y: wallLow2, z: 0.004, slope: slope(0.02, STATES.mark45) },
		{ x: C.crackX, y: crackY - 0.007, z: 0.004, slope: slope(C.crackX, STATES.today) },
		{ x: C.crackX + 0.03, y: crackY2 - 0.007, z: 0.004, slope: slope(C.crackX + 0.03, STATES.today) },
		{ x: C.crackX + 0.06, y: crackY3 - 0.007, z: 0.004, slope: slope(C.crackX + 0.06, STATES.today) },
	];
}

/** Drop zones for src/core (yaw, elevation seen from E) of each spot, with
 *  the cutaway at its placed pose (CUTAWAY_LAYOUT). */
export function kitZones() {
	const L = CUTAWAY_LAYOUT;
	const rot = Math.atan2(L.faceCentreY - L.eye[1], L.distance);
	const gy = L.faceCentreY - L.faceCentreLocalY;
	return pieceSpots().map((p) => {
		const y = p.y * Math.cos(rot) - p.z * Math.sin(rot);
		const z = p.y * Math.sin(rot) + p.z * Math.cos(rot);
		const wx = p.x;
		const wy = gy + y;
		const wz = -L.distance + z;
		return Object.freeze({ yaw: Math.atan2(wx, -wz) / DEG, elev: Math.atan2(wy - L.eye[1], Math.hypot(wx, wz)) / DEG });
	});
}

/* ------------------------------------------------------------------ */
/* The kit atlas: tray, wall layers, fat, fibrin (std + map)            */
/* ------------------------------------------------------------------ */

const ATLAS = 256;
/** UV rectangles [u0, v0, u1, v1] of the atlas regions (v up). */
const REG = Object.freeze({
	tray: [0.02, 0.6, 0.38, 0.98],
	lip: [0.41, 0.52, 0.48, 0.57],
	wall: [0.52, 0.52, 0.98, 0.98],
	fat: [0.02, 0.02, 0.48, 0.48],
	crystal: [0.3, 0.3, 0.46, 0.46],
	fibrin: [0.52, 0.02, 0.98, 0.48],
});

function paintKitAtlas() {
	const c = document.createElement('canvas');
	c.width = ATLAS;
	c.height = ATLAS;
	const ctx = c.getContext('2d');
	const r = seededRandom(91);
	const hex = (h) => `#${h.toString(16).padStart(6, '0')}`;
	const H = ATLAS / 2;
	// tray (top-left): graphite with a faint brushed grain
	ctx.fillStyle = hex(U01_PALETTE.standGraphite);
	ctx.fillRect(0, 0, H, H);
	for (let i = 0; i < 160; i++) {
		ctx.fillStyle = `rgba(255,255,255,${0.006 + r() * 0.012})`;
		ctx.fillRect(0, r() * H, H, 1);
	}
	// the lip / spine swatch: Satin Steel, away from every other region
	// (no mip bleed)
	ctx.fillStyle = hex(U01_PALETTE.satinSteel);
	ctx.fillRect(100, 106, 28, 22);
	// wall layers (top-right), the slab's front: lining, inner layer, the
	// elastic line, middle layer with ticks round the vessel, outer layer
	const wx = H;
	const bands = [
		[0, 0.04, 0xede6da],
		[0.04, 0.3, 0xe4dac6],
		[0.3, 0.33, U01_PALETTE.elasticModel],
		[0.33, 0.64, U01_PALETTE.mediaRose],
		[0.64, 1.0, U01_PALETTE.adventitiaLinen],
	];
	for (const [a, b, col] of bands) {
		ctx.fillStyle = hex(col);
		ctx.fillRect(wx, a * H, H, (b - a) * H + 1);
	}
	ctx.strokeStyle = 'rgba(120,60,55,0.35)';
	for (let x = wx + 2; x < wx + H; x += 3 + r() * 2) {
		ctx.beginPath();
		ctx.moveTo(x, 0.35 * H);
		ctx.lineTo(x + (r() - 0.5) * 2, 0.62 * H);
		ctx.stroke();
	}
	ctx.strokeStyle = 'rgba(150,130,100,0.35)';
	for (let i = 0; i < 70; i++) {
		const y = (0.66 + r() * 0.33) * H;
		ctx.beginPath();
		ctx.moveTo(wx + r() * H, y);
		ctx.lineTo(wx + r() * H, y + (r() - 0.5) * 6);
		ctx.stroke();
	}
	// fat (bottom-left): Lipid Yellow droplets' skin, a soft paste mottle
	// lit Lipid Yellow is too dark on a small sphere under the room key:
	// the droplets' skin is painted towards Foam Butter (a light, clear fat)
	ctx.fillStyle = '#e9c35c';
	ctx.fillRect(0, H, H, H);
	for (let i = 0; i < 160; i++) {
		ctx.fillStyle = r() < 0.5 ? 'rgba(224,174,56,0.45)' : 'rgba(246,222,150,0.5)';
		ctx.beginPath();
		ctx.arc(r() * H, H + r() * H, 2 + r() * 7, 0, Math.PI * 2);
		ctx.fill();
	}
	// crystal region inside it: Crystal Glass, a glassy streak
	const cx0 = REG.crystal[0] * ATLAS;
	const cy0 = (1 - REG.crystal[3]) * ATLAS;
	const cw = (REG.crystal[2] - REG.crystal[0]) * ATLAS;
	ctx.fillStyle = '#e8ecea';
	ctx.fillRect(cx0, cy0, cw, cw);
	ctx.fillStyle = 'rgba(255,255,255,0.8)';
	ctx.fillRect(cx0, cy0 + cw * 0.35, cw, cw * 0.12);
	// fibrin (bottom-right): Fibrin Thread, faint lengthwise fibrils
	ctx.fillStyle = '#eee8dc';
	ctx.fillRect(H, H, H, H);
	ctx.strokeStyle = 'rgba(190,180,160,0.4)';
	for (let i = 0; i < 40; i++) {
		const y = H + r() * H;
		ctx.beginPath();
		ctx.moveTo(H, y);
		ctx.lineTo(2 * H, y + (r() - 0.5) * 4);
		ctx.stroke();
	}
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.name = 'Kit_Atlas';
	t.anisotropy = 4;
	t.userData.bytes = Math.round(ATLAS * ATLAS * 4 * (4 / 3));
	return t;
}

/** Remaps a geometry's uv (0..1) into an atlas region. */
function toRegion(g, reg) {
	const uv = g.attributes.uv;
	for (let i = 0; i < uv.count; i++) uv.setXY(i, reg[0] + (reg[2] - reg[0]) * uv.getX(i), reg[1] + (reg[3] - reg[1]) * uv.getY(i));
	return g;
}

/** Keep only position / normal / uv (non-indexed) so geometries merge. */
function clean(g) {
	const n = g.index ? g.toNonIndexed() : g;
	for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k);
	return n;
}

/* ------------------------------------------------------------------ */
/* Contents                                                             */
/* ------------------------------------------------------------------ */

/** Tray: board 0.236 x 0.092 facing +Z, a steel lip round it (local). */
function trayGeometry() {
	const W = 0.236;
	const Hh = 0.092;
	const parts = [toRegion(new THREE.BoxGeometry(W, Hh, 0.008).translate(0, 0, -0.004), REG.tray)];
	const lip = (w, h, x, y) => parts.push(toRegion(new THREE.BoxGeometry(w, h, 0.012).translate(x, y, 0.002), REG.lip));
	lip(W + 0.006, 0.004, 0, Hh / 2 + 0.001);
	lip(W + 0.006, 0.004, 0, -Hh / 2 - 0.001);
	lip(0.004, Hh, -W / 2 - 0.001, 0);
	lip(0.004, Hh, W / 2 + 0.001, 0);
	// the rack's spine behind the board, down through the 1-degree gap to
	// the next board (the lowest one meets the stand's rod)
	parts.push(toRegion(new THREE.BoxGeometry(0.012, Hh + 0.045, 0.008).translate(0, -0.022, -0.012), REG.lip));
	return parts.map(clean);
}

/** Lipid droplets and flat crystal plates (rhombic, one notched corner). */
function fatGeometry(random, n, spread, plates) {
	const parts = [];
	for (let i = 0; i < n; i++) {
		const r = 0.003 + random() * random() * 0.007;
		const g = toRegion(new THREE.SphereGeometry(r, 10, 7), REG.fat);
		g.scale(1, 1, 0.75);
		g.translate((random() - 0.5) * spread[0], (random() - 0.5) * spread[1], r * 0.7);
		parts.push(clean(g));
	}
	for (let i = 0; i < plates; i++) {
		const s = 0.008 + random() * 0.008;
		const shape = new THREE.Shape();
		// cholesterol monohydrate plates: rhomb of about 79 / 101 degrees
		// with a notched corner (F-081 "flat plates")
		shape.moveTo(0, 0);
		shape.lineTo(s, 0);
		shape.lineTo(s * 1.19, s * 0.98);
		shape.lineTo(s * 0.55, s * 0.98);
		shape.lineTo(s * 0.55, s * 0.7);
		shape.lineTo(s * 0.19, s * 0.98 * 0.5);
		shape.closePath();
		const g = new THREE.ExtrudeGeometry(shape, { depth: 0.0008, bevelEnabled: false });
		// all its uv to the crystal region's centre
		const uv = g.attributes.uv;
		for (let k = 0; k < uv.count; k++) uv.setXY(k, (REG.crystal[0] + REG.crystal[2]) / 2, (REG.crystal[1] + REG.crystal[3]) / 2);
		g.rotateZ(random() * Math.PI);
		g.rotateX((random() - 0.5) * 0.6);
		g.translate((random() - 0.5) * spread[0], (random() - 0.5) * spread[1], 0.004 + random() * 0.004);
		parts.push(clean(g));
	}
	return parts;
}

/** Branching fibrin strands with a slight sag (tubes, drawn thicker). */
function fibrinGeometry(random, n, spread, radius) {
	const parts = [];
	const strand = (p0, dir, len, r, depth) => {
		const pts = [];
		const steps = 10;
		const sag = (random() - 0.3) * 0.005;
		let a = Math.atan2(dir.y, dir.x);
		let x = p0.x;
		let y = p0.y;
		const lim = [spread[0] * 0.48, spread[1] * 0.46];
		for (let i = 0; i <= steps; i++) {
			const t = i / steps;
			pts.push(new THREE.Vector3(Math.max(-lim[0], Math.min(lim[0], x)), Math.max(-lim[1], Math.min(lim[1], y + sag * Math.sin(Math.PI * t))), p0.z + 0.003 * Math.sin(t * 3 + random())));
			// a wavy strand that turns back at the tray's edge
			a += (random() - 0.5) * 0.5;
			if (Math.abs(x) > lim[0] * 0.9) a = Math.PI - a;
			if (Math.abs(y) > lim[1] * 0.9) a = -a;
			x += Math.cos(a) * (len / steps);
			y += Math.sin(a) * (len / steps);
		}
		dir.set(Math.cos(a), Math.sin(a), 0);
		const g = toRegion(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, r, 4, false), REG.fibrin);
		parts.push(clean(g));
		if (depth < 2 && random() < 0.7) {
			const at = pts[Math.floor(steps * (0.3 + random() * 0.5))];
			const a = Math.atan2(dir.y, dir.x) + (random() < 0.5 ? -1 : 1) * (0.5 + random() * 0.6);
			strand(at, new THREE.Vector3(Math.cos(a), Math.sin(a), 0), len * (0.4 + random() * 0.3), r * 0.8, depth + 1);
		}
	};
	for (let i = 0; i < n; i++) {
		const a = (random() - 0.5) * 0.9 + (random() < 0.5 ? 0 : Math.PI);
		const p0 = new THREE.Vector3((random() - 0.5) * spread[0] * 0.8, (random() - 0.5) * spread[1] * 0.8, 0.004 + random() * 0.006);
		strand(p0, new THREE.Vector3(Math.cos(a), Math.sin(a), 0), spread[0] * (0.2 + random() * 0.25), radius, 0);
	}
	return parts;
}

/** A slab of the wall's layers (front face shows the layers, K.2.2). */
function wallGeometry() {
	const g = new THREE.BoxGeometry(0.17, 0.05, 0.016);
	// every face to the wall region; the front face shows the layers top
	// (lining) to bottom (outer layer)
	toRegion(g, REG.wall);
	g.translate(0, 0, 0.008);
	return [clean(g)];
}

/* ------------------------------------------------------------------ */
/* The kit                                                              */
/* ------------------------------------------------------------------ */

/**
 * @param {{ cutaway: object, ruffle?: THREE.Texture }} o
 */
export function createBuildKitArt({ cutaway, ruffle = null }) {
	const group = new THREE.Group();
	group.name = 'Room_KitArt';
	group.visible = false;
	const atlas = paintKitAtlas();
	const ruf = ruffle || createLeukoRuffleTexture();
	const ownsRuffle = !ruffle;
	const std = new THREE.MeshStandardMaterial({ name: 'Kit_MatteMaterial', map: atlas, roughness: 0.62, metalness: 0 });
	// static cells on the scan plates' programs (inert near fade), fog 1
	const inert = [-1, -2];
	const cellMat = {
		rbc: createCellMaterial({ kind: 'rbc', lod: 'medium', nearFade: true, nearFadeRange: inert }),
		platelet: createCellMaterial({ kind: 'platelet', lod: 'detailed', nearFade: true, nearFadeRange: inert }),
		leuko: createCellMaterial({ kind: 'leuko', lod: 'detailed', nearFade: true, nearFadeRange: inert, ruffle: ruf }),
	};
	for (const m of Object.values(cellMat)) m.userData.exaggeration = ['enlarged'];
	// the ruffle reads at the kit's small size only with a deeper relief
	if (cellMat.leuko.uniforms.uRuffleDepth) cellMat.leuko.uniforms.uRuffleDepth.value = 2.2;
	const S = CUTAWAY_CELLS.scale;
	const owned = [atlas, std, ...Object.values(cellMat)];
	if (ownsRuffle) owned.push(ruf);

	/** Instanced cells of a kind at local transforms given by `place`. */
	function cells(kind, lod, n, name, place, types) {
		const mesh = createCellMesh({ kind, lod, capacity: n, material: cellMat[kind], name, salt: name.length, types });
		const m = new THREE.Matrix4();
		const q = new THREE.Quaternion();
		const e = new THREE.Euler();
		const p = new THREE.Vector3();
		const s = new THREE.Vector3();
		for (let i = 0; i < n; i++) {
			place(i, p, e);
			q.setFromEuler(e);
			s.setScalar(S);
			m.compose(p, q, s);
			mesh.setMatrixAt(i, m);
		}
		mesh.count = n;
		mesh.instanceMatrix.needsUpdate = true;
		mesh.frustumCulled = false;
		mesh.userData.exaggeration = ['enlarged'];
		owned.push(mesh.geometry);
		return mesh;
	}

	// ── contents, in a tray's local frame (x right, y up, z to E) ─────────
	const W = 0.2;
	const Hh = 0.07;
	function contents(key, random, scale = 1, nScale = 1, spread = null) {
		const sp = spread || [W * scale, Hh * scale];
		switch (key) {
			case 'red': {
				const n = Math.max(3, Math.round(42 * nScale));
				return cells('rbc', 'medium', n, `Room_KitBinBody_red`, (i, p, e) => {
					if (i < 4 && nScale >= 1) {
						// a short stack (rouleau) at the left
						p.set(-sp[0] * 0.36 + i * 0.0035, -sp[1] * 0.1, 0.008);
						e.set(0, Math.PI / 2 + 0.15, 0.1);
					} else {
						p.set((random() - 0.5) * sp[0], (random() - 0.5) * sp[1], 0.004 + random() * 0.006);
						e.set(Math.PI / 2 + (random() - 0.5) * 1.2, (random() - 0.5) * 1.2, random() * 6.28);
					}
				});
			}
			case 'platelets': {
				const n = Math.max(8, Math.round(110 * nScale));
				return cells('platelet', 'detailed', n, 'Room_KitBinBody_platelets', (_i, p, e) => {
					p.set((random() - 0.5) * sp[0], (random() - 0.5) * sp[1], 0.002 + random() * 0.004);
					e.set(Math.PI / 2 + (random() - 0.5) * 1.0, (random() - 0.5) * 1.0, random() * 6.28);
				});
			}
			case 'white': {
				const n = Math.max(2, Math.round(6 * nScale));
				return cells(
					'leuko',
					'detailed',
					n,
					'Room_KitBinBody_white',
					(i, p, e) => {
						p.set(((i + 0.5) / n - 0.5) * sp[0] * 0.88 + (random() - 0.5) * 0.008, (i % 2 ? 0.25 : -0.25) * sp[1] + (random() - 0.5) * 0.01, 0.011);
						e.set(random() * 6.28, random() * 6.28, random() * 6.28);
					},
					['neutrophil', 'monocyte', 'lymphocyte', 'neutrophil', 'lymphocyte', 'neutrophil'],
				);
			}
			case 'cholesterol':
				return meshOf(fatGeometry(random, Math.round(30 * nScale), sp, Math.max(1, Math.round(6 * nScale))), 'Room_KitBinBody_cholesterol');
			case 'fibrin':
				return meshOf(fibrinGeometry(random, Math.max(4, Math.round(22 * nScale)), sp, 0.0011), 'Room_KitBinBody_fibrin', ['enlarged']);
			case 'wall':
				return meshOf(wallGeometry(), 'Room_KitBinBody_wall');
			default:
				return null;
		}
	}
	function meshOf(parts, name, exaggeration) {
		const g = mergeGeometries(parts);
		for (const p of parts) p.dispose();
		owned.push(g);
		const mesh = new THREE.Mesh(g, std);
		mesh.name = name;
		if (exaggeration) mesh.userData.exaggeration = exaggeration;
		return mesh;
	}

	// ── bins (built once the kit gives the centres) ───────────────────────
	const bins = {};
	let trays = null;
	const eye = new THREE.Vector3(...CUTAWAY_LAYOUT.eye);
	function placeBins(binCentre) {
		if (trays) return bins;
		const trayParts = [];
		const holder = new THREE.Object3D();
		KIT_BINS.forEach((key, i) => {
			const c = binCentre(key);
			if (!c) return;
			holder.position.copy(c);
			holder.lookAt(eye);
			// a little behind the kit's hit plane, so its outlines lie in front
			holder.translateZ(-0.012);
			holder.updateMatrix();
			for (const g of trayGeometry()) trayParts.push(g.applyMatrix4(holder.matrix));
			const body = contents(key, seededRandom(200 + i));
			if (!body) return;
			body.position.copy(holder.position);
			body.quaternion.copy(holder.quaternion);
			group.add(body);
			bins[key] = body;
		});
		const g = mergeGeometries(trayParts);
		for (const p of trayParts) p.dispose();
		owned.push(g);
		trays = new THREE.Mesh(g, std);
		trays.name = 'Room_KitTrays';
		group.add(trays);
		return bins;
	}

	// ── pieces on the model (Model_Root frame) ────────────────────────────
	const spots = pieceSpots();
	const pieceRoot = new THREE.Group();
	pieceRoot.name = 'Model_BuildPieces';
	cutaway.group.add(pieceRoot);
	const pieces = {};
	KIT_PIECES.forEach((key, i) => {
		// a flat cluster 4.5 x 0.8 cm lying in the wall band under its spot
		const m = contents(key, seededRandom(300 + i), 0.2, 0.25, PIECE_SPREAD);
		m.name = `Model_BuildPiece_${key}`;
		const sp = spots[i];
		const holder = new THREE.Group();
		holder.name = `Model_BuildPieceSpot_${key}`;
		holder.position.set(sp.x, sp.y, sp.z);
		// lying along the surface over it (the shoulder slopes at the crack)
		holder.rotation.z = sp.slope;
		holder.add(m);
		holder.visible = false;
		pieceRoot.add(holder);
		pieces[key] = { holder, mesh: m, appear: 0, f: 0, done: false };
	});

	function refreshPiece(key) {
		const p = pieces[key];
		if (!p) return;
		// shrinks into the wall over the first 70 % of the run, then gone
		const k = 1 - smooth((p.f - 0.15) / 0.55);
		p.holder.visible = !p.done && p.appear >= 0.5 && k > 0.02;
		p.holder.scale.setScalar(Math.max(1e-3, k));
		p.holder.position.z = spots[KIT_PIECES.indexOf(key)].z - 0.01 * (1 - k);
	}

	function playRuns(step, f) {
		const plan = BUILD_PLAN[step];
		if (!plan) return;
		for (const [a, b, f0, f1, s0, s1] of plan.runs) {
			if (f < f0 || (f > f1 && f1 < 1)) continue;
			const u = smooth((f - f0) / (f1 - f0));
			cutaway.seek(a, b, s0 + (s1 - s0) * u);
			return;
		}
	}

	const hooks = {
		/** src/core: the piece appears in place (cut at t >= 0.5). */
		showPiece(key, t) {
			const p = pieces[key];
			if (!p) return;
			p.appear = t;
			if (t >= 0.5 && bins[key]) bins[key].visible = false;
			refreshPiece(key);
		},
		/** src/core: the authored run of a placement (<= 3 s). */
		playStep(step, key, t, seconds) {
			const f = seconds > 0 ? Math.min(1, t / seconds) : 1;
			const p = pieces[key];
			if (p) {
				p.f = f;
				if (f >= 0.7) p.done = true;
				refreshPiece(key);
			}
			playRuns(step, f);
		},
		setChosen() {},
		/** src/core: back to the start (every piece in its bin, the model at
		 *  the build frame). */
		resetPieces() {
			for (const key of Object.keys(pieces)) {
				const p = pieces[key];
				p.appear = 0;
				p.f = 0;
				p.done = false;
				refreshPiece(key);
			}
			for (const key of Object.keys(bins)) bins[key].visible = true;
			cutaway.setState('build');
		},
	};

	return {
		group,
		bins,
		pieces,
		hooks,
		zones: kitZones(),
		spots,
		placeBins,
		show(on) {
			group.visible = !!on;
			pieceRoot.visible = !!on;
		},
		/** Call on the kit's 'step-end' event: the model at the step's end
		 *  state and the piece gone, whatever frames the run clock gave. */
		endStep(step) {
			const plan = BUILD_PLAN[step];
			if (!plan) return;
			const p = pieces[plan.key];
			if (p) {
				p.f = 1;
				p.done = true;
				refreshPiece(plan.key);
			}
			if (bins[plan.key]) bins[plan.key].visible = false;
			if (Array.isArray(plan.end)) cutaway.seek(plan.end[0], plan.end[1], plan.end[2]);
			else cutaway.setState(plan.end);
		},
		stats() {
			const tri = (m) => (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1);
			const out = { trays: trays ? tri(trays) : 0, bins: {}, pieces: {} };
			for (const k of Object.keys(bins)) out.bins[k] = tri(bins[k]);
			for (const k of Object.keys(pieces)) out.pieces[k] = tri(pieces[k].mesh);
			out.draws = (trays ? 1 : 0) + Object.values(bins).filter((b) => b.visible).length;
			out.atlasMiB = +(atlas.userData.bytes / 1048576).toFixed(2);
			out.programs = ['MeshStandardMaterial + map (Room_MatteA key)', 'Bio_Cell_rbc / platelet / leuko static (the scan-plate keys)'];
			return out;
		},
		dispose() {
			group.removeFromParent();
			pieceRoot.removeFromParent();
			for (const o of owned) o.dispose();
		},
	};
}

