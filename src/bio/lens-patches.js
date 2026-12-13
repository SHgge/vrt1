/**
 * @file The lens's back patches, painted once at load into ONE atlas
 * (owner: cell-lookdev-artist). ART_BIBLE K.4.2 / K.4.6; bio review
 * bio-2026-12-05-T-007-visual B3 (F-185 round 5 (i)); QA M-7; render B1.3
 * item 2 ("wall / section / fibrin patch per station").
 *
 * Every tile is the picture of 0.27 m of the lens at the lens's computed
 * magnification (3,000x: 1 px of a 256 px tile = 1.05 mm = 0.35 um true).
 * Sizes are drawn from these true values (no number reaches a student):
 *   - endothelial cell 10-15 um wide, 30-50 um long, aligned with the flow
 *     in a steady straight stretch, longer and narrower under the high
 *     shear of the throat, round and unaligned where the flow is disturbed
 *     just after the narrowing (F-037; textbook endothelial morphology);
 *     nucleus about 12 x 5 um, raised (ART D.5 "raised nuclei");
 *   - fibrous cap in SECTION (lumen side up), lamellar collagen parallel
 *     to the surface with a few spindle smooth-muscle nuclei, the lining a
 *     fine line with flat nuclei on top, the yellow core edge below with
 *     needle-shaped crystals (F-081, F-086, F-094);
 *   - clot surface: platelet aggregates (3.6 um), fibrin bundles, caught
 *     red cells (7.8 um), pale where platelet-rich (F-107, F-109).
 * En-face tiles are seen THROUGH the barrel's blood: their colour is mixed
 * 40 % (clot 30 %) towards Blood Haze, the same depth tint the lens cells
 * carry at the back of the barrel (K.4.2 item 2). The section tiles carry
 * at most 5 % (bio B3: <= 10 %).
 *
 * Tiles (atlas 1024 x 512, 4 x 2 tiles of 256, sRGB, mipmapped, 2.67 MiB):
 *   0 paving   1 throat   2 after   3 clot
 *   4 sectionThin   5 sectionThick   6 streak   7 (empty)
 * Painted with 2D-canvas ImageData once; no per-frame work, no upload
 * after the first.
 */
import * as THREE from 'three';

import { PALETTE, U01_PALETTE } from './palette.js';
import { seededRandom } from './noise.js';

export const PATCH_TILE = 256;
export const PATCH_COLS = 4;
export const PATCH_ROWS = 2;
/** Tile index of each patch kind. */
export const PATCH_KINDS = Object.freeze({
	paving: 0,
	throat: 1,
	after: 2,
	clot: 3,
	sectionThin: 4,
	sectionThick: 5,
	streak: 6,
});

const rgb = (hex) => [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
const C = Object.freeze({
	wallMilk: rgb(PALETTE.wallMilk),
	wallShade: rgb(PALETTE.wallShade),
	haze: rgb(PALETTE.bloodHaze),
	capIvory: rgb(0xe4dac6),
	corePaste: rgb(0xd0ad52),
	lipid: rgb(0xe0ae38),
	foam: rgb(0xe9cc78),
	crystal: rgb(0xe8ecea),
	thrombusPale: rgb(0xc6c1b6),
	thrombusDark: rgb(0x64140f),
	fibrin: rgb(0xeee8dc),
	scarlet: rgb(PALETTE.bloodScarlet),
	nucleus: rgb(0xb9ad9f),
	lensDeep: rgb(U01_PALETTE.lensDeep),
});

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => {
	const t = clamp01((x - a) / (b - a));
	return t * t * (3 - 2 * t);
};

/** A tile buffer: colour (float rgb 0-255) and height (relief for light). */
function tileBuffer() {
	const n = PATCH_TILE * PATCH_TILE;
	return { col: new Float32Array(n * 3), h: new Float32Array(n) };
}

/** Jittered-grid seeds in a squashed space (x / stretch), with a per-seed
 *  random. Returns a function giving F1, F2 and the nearest seed. */
function voronoi(random, cellPx, stretch, jitter = 0.8) {
	const T = PATCH_TILE;
	const gw = Math.ceil(T / stretch / cellPx) + 2;
	const gh = Math.ceil(T / cellPx) + 2;
	const seeds = [];
	for (let j = 0; j < gh; j++)
		for (let i = 0; i < gw; i++) {
			// rows offset half a cell: brick-like paving, as on SEM pictures
			const off = j % 2 ? 0.5 : 0;
			seeds.push({
				u: (i - 1 + off + (random() - 0.5) * jitter) * cellPx,
				v: (j - 1 + 0.5 + (random() - 0.5) * jitter) * cellPx,
				r: random(),
				r2: random(),
			});
		}
	const out = { f1: 0, f2: 0, seed: null, du: 0, dv: 0 };
	return function at(x, y) {
		const u = x / stretch;
		const v = y;
		const gi = Math.floor(u / cellPx) + 1;
		const gj = Math.floor(v / cellPx) + 1;
		let f1 = 1e9;
		let f2 = 1e9;
		let best = null;
		let bdu = 0;
		let bdv = 0;
		for (let dj = -2; dj <= 2; dj++) {
			const j = gj + dj;
			if (j < 0 || j >= gh) continue;
			for (let di = -2; di <= 2; di++) {
				const i = gi + di;
				if (i < 0 || i >= gw) continue;
				const s = seeds[j * gw + i];
				const du = u - s.u;
				const dv = v - s.v;
				const d = Math.sqrt(du * du + dv * dv);
				if (d < f1) {
					f2 = f1;
					f1 = d;
					best = s;
					bdu = du;
					bdv = dv;
				} else if (d < f2) f2 = d;
			}
		}
		out.f1 = f1;
		out.f2 = f2;
		out.seed = best;
		out.du = bdu * stretch;
		out.dv = bdv;
		return out;
	};
}

/**
 * En-face endothelium (paving). `cellPx` = cell width in px, `stretch` =
 * length / width, `tint` = yellow seen through the lining (0-1), `order`
 * 0-1 (1 = every cell aligned with the flow).
 */
function paintPaving(buf, o) {
	const T = PATCH_TILE;
	const random = seededRandom(o.seed);
	const vor = voronoi(random, o.cellPx, o.stretch, o.jitter === undefined ? 0.8 : o.jitter);
	const blot = seededRandom(o.seed + 17);
	const blobs = [];
	for (let i = 0; i < (o.blobs || 0); i++) blobs.push({ x: blot() * T, y: blot() * T, r: 25 + blot() * 45 });
	for (let y = 0; y < T; y++)
		for (let x = 0; x < T; x++) {
			const v = vor(x, y);
			const s = v.seed;
			const edge = v.f2 - v.f1;
			// junction groove 1-2 px, the cell body a low dome
			const body = smooth(0.0, o.cellPx * 0.55, edge);
			const groove = 1 - smooth(0.4, 1.8, edge);
			// nucleus: an ellipse along the cell's axis (rotated by the
			// disorder), offset a little from the centre of the cell
			const ang = (s.r - 0.5) * (1 - o.order) * Math.PI;
			const ca = Math.cos(ang);
			const sa = Math.sin(ang);
			const nx = v.du - (s.r2 - 0.5) * o.cellPx * 0.4;
			const ny = v.dv - (s.r - 0.5) * o.cellPx * 0.15;
			const a = (nx * ca + ny * sa) / o.nucA;
			const b = (-nx * sa + ny * ca) / o.nucB;
			const nr = a * a + b * b;
			const nuc = nr < 1 ? Math.sqrt(1 - nr) : 0;
			const k = (y * T + x) * 3;
			const vary = (s.r2 - 0.5) * 10;
			let r = C.wallMilk[0] + vary;
			let g = C.wallMilk[1] + vary;
			let bl = C.wallMilk[2] + vary * 0.9;
			// yellow seen through the lining (streak / plaque)
			let yel = o.tint || 0;
			for (const bb of blobs) {
				const d = Math.hypot(x - bb.x, y - bb.y) / bb.r;
				yel += (o.blobTint || 0) * (1 - smooth(0.4, 1, d));
			}
			yel = clamp01(yel);
			r += (C.lipid[0] - r) * 0.35 * yel;
			g += (C.lipid[1] - g) * 0.35 * yel;
			bl += (C.lipid[2] - bl) * 0.35 * yel;
			// nuclei a little greyer (fresh tissue, never a stain colour)
			const nm = smooth(0, 0.35, nuc) * 0.55;
			r += (C.nucleus[0] - r) * nm;
			g += (C.nucleus[1] - g) * nm;
			bl += (C.nucleus[2] - bl) * nm;
			// junctions: Wall Shade
			r += (C.wallShade[0] - r) * groove * 0.55;
			g += (C.wallShade[1] - g) * groove * 0.55;
			bl += (C.wallShade[2] - bl) * groove * 0.55;
			buf.col[k] = r;
			buf.col[k + 1] = g;
			buf.col[k + 2] = bl;
			buf.h[y * T + x] = 4.0 * body + 9.0 * nuc - 1.0 * groove;
		}
}

/** Clot surface en face: platelet aggregates, fibrin bundles, caught
 *  red cells; `redShare` 0 = platelet-rich head, 1 = red body. */
function paintClot(buf, o) {
	const T = PATCH_TILE;
	const random = seededRandom(o.seed);
	const mott = createSmoothNoise(seededRandom(o.seed + 3));
	// the gaps between the packed platelets: a darker grey ground
	for (let y = 0; y < T; y++)
		for (let x = 0; x < T; x++) {
			const k = (y * T + x) * 3;
			const m = mott(x / 30, y / 30);
			buf.col[k] = C.thrombusPale[0] * 0.62 + m * 8;
			buf.col[k + 1] = C.thrombusPale[1] * 0.6 + m * 8;
			buf.col[k + 2] = C.thrombusPale[2] * 0.6 + m * 8;
			buf.h[y * T + x] = 0;
		}
	const put = (x, y, col, w, h, hMax) => {
		x = ((x % T) + T) % T;
		y = ((y % T) + T) % T;
		if (w <= 0) return;
		const i = y * T + x;
		if (hMax !== undefined && buf.h[i] > h + 0.5) return; // keep what lies on top
		const k = i * 3;
		buf.col[k] += (col[0] - buf.col[k]) * w;
		buf.col[k + 1] += (col[1] - buf.col[k + 1]) * w;
		buf.col[k + 2] += (col[2] - buf.col[k + 2]) * w;
		buf.h[i] = Math.max(buf.h[i], h * w);
	};
	// platelets packed into lumps (3.6 um = 11 px; activated, a little
	// spread): soft domes, pale grey, the same grey as single platelets
	for (let i = 0; i < 900; i++) {
		const cx = random() * T;
		const cy = random() * T;
		const r = 3.5 + random() * 2.5;
		const v = (random() - 0.5) * 18;
		for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++)
			for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
				const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r;
				if (d > 1.1) continue;
				const a = 1 - smooth(0.85, 1.1, d);
				const dome = Math.sqrt(Math.max(0, 1 - d * d));
				put(x, y, [C.thrombusPale[0] + v, C.thrombusPale[1] + v, C.thrombusPale[2] + v], a, 1 + 2.5 * dome);
			}
	}
	// caught red cells (7.8 um = 22 px), dark red (D.11), many pressed into
	// polygons by their neighbours; the dimple a lighter centre
	const n = Math.round(o.redShare * 70);
	for (let i = 0; i < n; i++) {
		const cx = random() * T;
		const cy = random() * T;
		const R = 9.5 + random() * 2.5;
		const tilt = 0.6 + random() * 0.4;
		const ang = random() * Math.PI;
		const sides = random() < 0.5 ? 0 : 5 + Math.floor(random() * 2);
		const rot = random() * 6.28;
		const ca = Math.cos(ang);
		const sa = Math.sin(ang);
		const dark = [C.thrombusDark[0] * 1.3, C.thrombusDark[1] * 1.3, C.thrombusDark[2] * 1.3];
		for (let y = Math.floor(cy - R - 2); y <= cy + R + 2; y++)
			for (let x = Math.floor(cx - R - 2); x <= cx + R + 2; x++) {
				const dx = x + 0.5 - cx;
				const dy = y + 0.5 - cy;
				const a = (dx * ca + dy * sa) / R;
				const b = (-dx * sa + dy * ca) / (R * tilt);
				let d = Math.sqrt(a * a + b * b);
				if (sides) {
					// a pressed cell: a rounded polygon
					const th = Math.atan2(b, a) - rot;
					const seg = (2 * Math.PI) / sides;
					const local = ((th % seg) + seg) % seg - seg / 2;
					d /= Math.cos(Math.PI / sides) / Math.cos(local) * 0.15 + 0.85;
				}
				const cov = 1 - smooth(0.9, 1.04, d);
				if (cov <= 0) continue;
				// thick rim darker, the thin dimple lighter (a red cell is
				// paler where it is thinner, F-008), a raised ring for the light
				const rim = smooth(0.3, 0.8, d);
				const ring = rim * (1 - smooth(0.8, 1.0, d));
				const lift = (1 - rim) * 0.75;
				const col = [dark[0] + (196 - dark[0]) * lift, dark[1] + (74 - dark[1]) * lift, dark[2] + (62 - dark[2]) * lift];
				put(x, y, col, cov, 3 + 4 * ring);
			}
	}
	// fibrin: a fine branching network over everything, thin (bundles 1-1.5
	// px), wavy, with a slight sag between the points they hold
	const strands = 60;
	for (let s = 0; s < strands; s++) {
		let x = random() * T;
		let y = random() * T;
		let a = random() * Math.PI * 2;
		const len = 40 + random() * 140;
		const w = random() < 0.25 ? 1.3 : 0.75;
		const curl = (random() - 0.5) * 0.02;
		for (let t = 0; t < len; t += 0.5) {
			a += curl + (random() - 0.5) * 0.05;
			x += Math.cos(a) * 0.5;
			y += Math.sin(a) * 0.5;
			if (random() < 0.006) a += (random() < 0.5 ? -1 : 1) * (0.6 + random() * 0.6);
			for (let dy = -2; dy <= 2; dy++)
				for (let dx = -2; dx <= 2; dx++) {
					const px = Math.floor(x) + dx;
					const py = Math.floor(y) + dy;
					const d = Math.hypot(px + 0.5 - x, py + 0.5 - y);
					const cov = 1 - smooth(w * 0.5, w * 0.5 + 0.8, d);
					if (cov <= 0) continue;
					put(px, py, C.fibrin, cov * 0.55, 7);
				}
		}
	}
}

/**
 * The cap IN SECTION, lumen side up (bio B3): rows from the top of the
 * tile (y = +0.135 m of the lens) down. `capTopPx` = the lining's row,
 * `capPx` = cap thickness in px (Infinity: the whole window is cap).
 */
function paintSection(buf, o) {
	const T = PATCH_TILE;
	const random = seededRandom(o.seed);
	const top = o.capTopPx;
	const finite = Number.isFinite(o.capPx);
	const coreTop = finite ? top + o.capPx : Infinity;
	// wavy boundary of the core (lamellae end irregularly)
	const wave = (x) => 3.5 * Math.sin(x * 0.045 + 1.3) + 2 * Math.sin(x * 0.13 + 0.4);
	const grain = seededRandom(o.seed + 5);
	const mott = createSmoothNoise(seededRandom(o.seed + 9));
	// base: cap (smooth, pale, a faint low mottle) / core (paste) / lumen
	for (let y = 0; y < T; y++)
		for (let x = 0; x < T; x++) {
			const k = (y * T + x) * 3;
			let c;
			let h = 0;
			if (y + 0.5 < top) c = C.lensDeep;
			else if (y < coreTop + wave(x)) {
				const m = mott(x / 40, y / 18);
				const f = 0.95 + 0.05 * m + (grain() - 0.5) * 0.02;
				c = [C.capIvory[0] * f, C.capIvory[1] * f, C.capIvory[2] * f];
				// the cap pales and yellows a little towards the core
				if (finite) {
					const w = smooth(o.capPx * 0.72, o.capPx, y - top);
					c = [c[0] + (C.foam[0] - c[0]) * 0.2 * w, c[1] + (C.foam[1] - c[1]) * 0.2 * w, c[2] + (C.foam[2] - c[2]) * 0.2 * w];
				}
				h = 0.4 * m;
			} else {
				// core edge: Core Paste, amorphous granules (never brown)
				const g = (grain() - 0.5) * 18;
				const m = mott(x / 14, y / 14);
				c = [C.corePaste[0] + g + m * 12, C.corePaste[1] + g + m * 10, C.corePaste[2] + g * 0.6];
				h = 0.8 * m + (grain() - 0.5) * 0.6;
			}
			buf.col[k] = c[0];
			buf.col[k + 1] = c[1];
			buf.col[k + 2] = c[2];
			buf.h[y * T + x] = h;
		}
	const blend = (x, y, col, w, dh) => {
		x = ((x % T) + T) % T;
		if (y < 0 || y >= T || w <= 0) return;
		if (y + 0.5 < top) return; // nothing is drawn into the lumen
		const k = (y * T + x) * 3;
		buf.col[k] += (col[0] - buf.col[k]) * w;
		buf.col[k + 1] += (col[1] - buf.col[k + 1]) * w;
		buf.col[k + 2] += (col[2] - buf.col[k + 2]) * w;
		buf.h[y * T + x] += dh * w;
	};
	// anti-aliased dab of radius r at a float point
	const dab = (fx, fy, r, col, a, dh) => {
		for (let y = Math.floor(fy - r - 1); y <= fy + r + 1; y++)
			for (let x = Math.floor(fx - r - 1); x <= fx + r + 1; x++) {
				const d = Math.hypot(x + 0.5 - fx, y + 0.5 - fy);
				blend(x, y, col, a * (1 - smooth(r - 0.5, r + 0.5, d)), dh);
			}
	};
	const capDepth = finite ? o.capPx : T - top;
	// collagen: many thin wavy fibres PARALLEL to the surface (the cap's
	// lamellae), denser near the lumen, of varied length and value
	for (let i = 0; i < 150; i++) {
		const d0 = Math.pow(random(), 1.4) * capDepth;
		const y0 = top + 2 + d0;
		const x0 = random() * T;
		const len = 30 + random() * 170;
		const amp = 0.6 + random() * 1.6;
		const wl = 18 + random() * 26;
		const ph = random() * 6.28;
		const tilt = (random() - 0.5) * 0.05;
		const light = random() < 0.55;
		const col = light ? [C.capIvory[0] + 14, C.capIvory[1] + 14, C.capIvory[2] + 12] : [C.capIvory[0] - 30, C.capIvory[1] - 30, C.capIvory[2] - 28];
		const a = 0.18 + random() * 0.22;
		for (let t = 0; t < len; t += 0.8) {
			const x = x0 + t;
			const y = y0 + tilt * t + amp * Math.sin((t / wl) * 6.28 + ph);
			if (finite && y > coreTop + wave(x) - 1) break;
			dab(x, y, 0.55, col, a, light ? 0.6 : -0.4);
		}
	}
	// spindle smooth-muscle nuclei, parallel to the surface: 12-20 um long
	// (34-57 px), about 2 um thick (6 px); warm grey, never a stain colour
	const nSp = finite ? 6 : 9;
	for (let i = 0; i < nSp; i++) {
		const sx = random() * T;
		const sy = top + 12 + random() * (capDepth - 24);
		const l = 34 + random() * 22;
		const w = 2.4 + random() * 0.8;
		const ang = (random() - 0.5) * 0.12;
		const ca = Math.cos(ang);
		const sa = Math.sin(ang);
		for (let y = Math.floor(sy - 8); y <= sy + 8; y++)
			for (let x = Math.floor(sx - l / 2 - 2); x <= sx + l / 2 + 2; x++) {
				const dx = x - sx;
				const dy = y - sy;
				const u = (dx * ca + dy * sa) / (l / 2);
				const v = (-dx * sa + dy * ca) / (w * Math.max(0.05, 1 - 0.85 * u * u));
				const d = u * u + v * v;
				if (Math.abs(u) < 1 && d < 1.2) blend(x, y, [158, 146, 132], 0.7 * (1 - smooth(0.5, 1.2, d)), 1.2);
			}
	}
	// lining: the bright line just under the cut edge (0.5 um = 1.5 px),
	// with flat endothelial nuclei lying in it (2-3 um thick)
	for (let x = 0; x < T; x++) {
		blend(x, Math.floor(top), [C.wallMilk[0] + 10, C.wallMilk[1] + 10, C.wallMilk[2] + 10], 0.95, 2);
		blend(x, Math.floor(top) + 1, [C.wallMilk[0] + 4, C.wallMilk[1] + 4, C.wallMilk[2] + 4], 0.6, 1);
	}
	for (let x0 = 10 + random() * 30; x0 < T; x0 += 95 + random() * 60) {
		const l = 30 + random() * 14;
		for (let x = Math.floor(x0 - l / 2); x <= x0 + l / 2; x++) {
			const u = (x - x0) / (l / 2);
			const th = 5.5 * Math.sqrt(Math.max(0, 1 - u * u));
			for (let y = Math.floor(top) + 1; y <= top + 1 + th; y++) blend(x, y, [160, 148, 136], 0.7 * (1 - smooth(0.8, 1, Math.abs(u))), 1.5);
		}
	}
	if (!finite) return;
	// foam cells at the base of the cap (macrophages full of fat droplets,
	// 15-20 um = 45-60 px): a pale-yellow body packed with small round
	// vacuoles, a thin darker membrane (ART D.9 "bubbly")
	const foams = [
		{ x: 40 + random() * 30, y: coreTop - 12, r: 20 + random() * 5 },
		{ x: 180 + random() * 30, y: coreTop - 10, r: 18 + random() * 5 },
	];
	for (const f of foams) {
		for (let y = Math.floor(f.y - f.r - 1); y <= f.y + f.r + 1; y++)
			for (let x = Math.floor(f.x - f.r * 1.35 - 1); x <= f.x + f.r * 1.35 + 1; x++) {
				const d = Math.hypot((x - f.x) / 1.35, y - f.y) / f.r;
				if (d > 1.05) continue;
				const body = 1 - smooth(0.92, 1.0, d);
				blend(x, y, C.foam, 0.85 * body, 0.5);
				const rim = 1 - smooth(0.0, 0.07, Math.abs(d - 0.96));
				blend(x, y, [C.foam[0] - 70, C.foam[1] - 70, C.foam[2] - 60], 0.5 * rim, 0.8);
			}
		for (let i = 0; i < 40; i++) {
			const a = random() * 6.28;
			const rr = Math.sqrt(random()) * (f.r - 4);
			const bx = f.x + Math.cos(a) * rr * 1.35;
			const by = f.y + Math.sin(a) * rr;
			const br = 1.8 + random() * 2.4;
			dab(bx, by, br + 0.8, [C.foam[0] - 40, C.foam[1] - 44, C.foam[2] - 40], 0.45, -0.5);
			dab(bx, by, br, [250, 240, 205], 0.75, 1.2);
		}
	}
	// cholesterol crystals in the core: thin glassy needles and plates
	// (F-081), the only sharp highlight; a darker cleft edge
	for (let i = 0; i < 10; i++) {
		const cx = random() * T;
		const cy = coreTop + 8 + random() * 40;
		const l = 24 + random() * 60;
		const ang = (random() - 0.5) * 1.6;
		const w = random() < 0.3 ? 1.6 : 0.9;
		const ca = Math.cos(ang);
		const sa = Math.sin(ang);
		for (let t = -l / 2; t <= l / 2; t += 0.5) {
			const x = cx + t * ca;
			const y = cy + t * sa;
			if (y < coreTop + 4) continue;
			dab(x, y, w + 0.9, [C.corePaste[0] - 50, C.corePaste[1] - 50, C.corePaste[2] - 40], 0.25, -0.4);
			dab(x, y, w, C.crystal, 0.85, 2.0);
		}
	}
}

/** Smooth 2D value noise (cheap, for load-time painting only). */
function createSmoothNoise(random) {
	const N = 64;
	const v = new Float32Array(N * N);
	for (let i = 0; i < v.length; i++) v[i] = random();
	const at = (x, y) => v[(((y % N) + N) % N) * N + (((x % N) + N) % N)];
	return (u, w) => {
		const x0 = Math.floor(u);
		const y0 = Math.floor(w);
		const fx = u - x0;
		const fy = w - y0;
		const sx = fx * fx * (3 - 2 * fx);
		const sy = fy * fy * (3 - 2 * fy);
		const a = at(x0, y0);
		const b = at(x0 + 1, y0);
		const c = at(x0, y0 + 1);
		const d = at(x0 + 1, y0 + 1);
		return 2 * (a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy) - 1;
	};
}

/** Relief lighting (key from the upper left, as the room's window), then
 *  the depth mix towards Blood Haze, into the atlas image. */
function shade(buf, img, tile, o) {
	const T = PATCH_TILE;
	const W = img.width;
	const ox = (tile % PATCH_COLS) * T;
	const oy = Math.floor(tile / PATCH_COLS) * T;
	const L = [-0.45, -0.55, 0.7];
	const ll = Math.hypot(L[0], L[1], L[2]);
	const relief = o.relief === undefined ? 0.6 : o.relief;
	for (let y = 0; y < T; y++)
		for (let x = 0; x < T; x++) {
			const i = y * T + x;
			const hx = buf.h[y * T + Math.min(T - 1, x + 1)] - buf.h[y * T + Math.max(0, x - 1)];
			const hy = buf.h[Math.min(T - 1, y + 1) * T + x] - buf.h[Math.max(0, y - 1) * T + x];
			const nx = -hx * 0.25 * relief;
			const ny = -hy * 0.25 * relief;
			const nl = Math.hypot(nx, ny, 1);
			const dif = (nx * L[0] + ny * L[1] + L[2]) / (nl * ll);
			const lit = (o.gain || 0.86) + 0.35 * (dif - 0.78);
			const k = i * 3;
			let r = buf.col[k] * lit;
			let g = buf.col[k + 1] * lit;
			let b = buf.col[k + 2] * lit;
			r += (C.haze[0] - r) * o.haze;
			g += (C.haze[1] - g) * o.haze;
			b += (C.haze[2] - b) * o.haze;
			const p = ((oy + y) * W + ox + x) * 4;
			img.data[p] = Math.max(0, Math.min(255, r));
			img.data[p + 1] = Math.max(0, Math.min(255, g));
			img.data[p + 2] = Math.max(0, Math.min(255, b));
			img.data[p + 3] = 255;
		}
}

/**
 * Paints the atlas. `section` gives the cap row and thickness in px of
 * the tile (from LENS_SECTION, lens.js), so the picture and the cell zone
 * the sim reads are ONE set of numbers.
 * @param {{ capTopPx: number, capPx: number }} section
 * @returns {THREE.CanvasTexture} 'Lens_PatchAtlas'
 */
export function createLensPatchAtlas(section) {
	const T = PATCH_TILE;
	const canvas = document.createElement('canvas');
	canvas.width = T * PATCH_COLS;
	canvas.height = T * PATCH_ROWS;
	const ctx = canvas.getContext('2d');
	const img = ctx.createImageData(canvas.width, canvas.height);
	const buf = tileBuffer();
	const clear = () => {
		buf.col.fill(0);
		buf.h.fill(0);
	};
	// healthy, steady flow: 12 um x 40 um cells (34 x 114 px), aligned
	clear();
	paintPaving(buf, { seed: 11, cellPx: 34, stretch: 3.3, order: 0.92, nucA: 17, nucB: 7 });
	shade(buf, img, PATCH_KINDS.paving, { haze: 0.4 });
	// throat: over the deposit, high shear: longer, narrower, all aligned;
	// a faint yellow seen through the lining (F-094)
	clear();
	paintPaving(buf, { seed: 23, cellPx: 28, stretch: 4.4, order: 1, nucA: 19, nucB: 6, tint: 0.12, blobs: 3, blobTint: 0.25 });
	shade(buf, img, PATCH_KINDS.throat, { haze: 0.4 });
	// just after the narrowing: disturbed flow, round unaligned cells
	clear();
	paintPaving(buf, { seed: 37, cellPx: 44, stretch: 1.25, order: 0.15, jitter: 1.0, nucA: 14, nucB: 9, tint: 0.1, blobs: 2, blobTint: 0.2 });
	shade(buf, img, PATCH_KINDS.after, { haze: 0.4 });
	// the clot surface 3 cm (0.8 mm) downstream of the crack: mixed
	clear();
	paintClot(buf, { seed: 41, redShare: 0.6 });
	shade(buf, img, PATCH_KINDS.clot, { haze: 0.3, relief: 0.5, gain: 0.95 });
	// the cap in section, today (thin) and at 45-55 (thicker than the window)
	clear();
	paintSection(buf, { seed: 53, capTopPx: section.capTopPx, capPx: section.capPx });
	shade(buf, img, PATCH_KINDS.sectionThin, { haze: 0.05, relief: 0.35, gain: 0.97 });
	clear();
	paintSection(buf, { seed: 59, capTopPx: section.capTopPx, capPx: Infinity });
	shade(buf, img, PATCH_KINDS.sectionThick, { haze: 0.05, relief: 0.35, gain: 0.97 });
	// early deposit (25-35): the paving a little less ordered, yellow
	// gatherings under it (the streak, F-077, F-094)
	clear();
	paintPaving(buf, { seed: 67, cellPx: 36, stretch: 2.6, order: 0.7, nucA: 16, nucB: 8, tint: 0.05, blobs: 5, blobTint: 0.55 });
	shade(buf, img, PATCH_KINDS.streak, { haze: 0.4 });
	ctx.putImageData(img, 0, 0);
	// tile 7: housing colour (unused)
	ctx.fillStyle = `rgb(${C.lensDeep.join(',')})`;
	ctx.fillRect(3 * T, T, T, T);
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.name = 'Lens_PatchAtlas';
	tex.anisotropy = 1;
	tex.userData.bytes = Math.round(canvas.width * canvas.height * 4 * (4 / 3));
	return tex;
}

/**
 * UV window of a tile, inset by 2 px so mip levels do not bleed in from
 * the neighbour (the edge is hidden by the barrel anyway).
 * @returns {{ offset: [number, number], repeat: [number, number] }}
 */
export function patchTileUv(kind) {
	const tile = typeof kind === 'number' ? kind : PATCH_KINDS[kind];
	const W = PATCH_TILE * PATCH_COLS;
	const H = PATCH_TILE * PATCH_ROWS;
	const inset = 2;
	const col = tile % PATCH_COLS;
	const row = Math.floor(tile / PATCH_COLS);
	// canvas row 0 is the TOP of the image; flipY puts it at v = 1
	const u0 = (col * PATCH_TILE + inset) / W;
	const v0 = 1 - ((row + 1) * PATCH_TILE - inset) / H;
	return { offset: [u0, v0], repeat: [(PATCH_TILE - 2 * inset) / W, (PATCH_TILE - 2 * inset) / H] };
}
