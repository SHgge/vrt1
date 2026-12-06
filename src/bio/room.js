/**
 * @file The model room of Update 01 (owner: cell-lookdev-artist).
 * ART_BIBLE K.1 (rev 3); D-019, D-020; xr layout review 1.1; render
 * review U01 section 3 (condition C2).
 *
 * A quiet school anatomy room on an overcast day, seen from the docked
 * capsule: warm plaster above a navy-grey dado, speckled lino, a tall
 * window on the left (painted overcast sky, no detail), a beech
 * demonstration table with graphite museum stands for the cutaway (and
 * the ring arm) and slim dark metal mounts for the two upright hearts
 * (HEART_MOUNT, D-034), two closed cabinets at the front
 * corners (the Scene 5 back shelf), the dock cradle round the capsule and
 * the school's logo framed on the right wall (D-019). Everything is still.
 *
 * Cost (render 3): ONE static uv-mapped mesh per material instance on the
 * stock `MeshStandardMaterial` + map key (matte Atlas A, satin Atlas A,
 * matte Atlas B), the window pane on the plain std key with an emissive
 * colour: 4 draws (the satin instance can go: then 3). No aoMap, lightMap
 * or normalMap, no real-time shadow: contact shadows, ambient occlusion and
 * the window light pool are PAINTED into the albedo atlases at load
 * (seeded, so every shot repeats). Atlas A 1024 x 1024, Atlas B 1024 x 512
 * (the logo drawn once into a 512 x 512 region, brightest channel <= 240,
 * UI-127). Fog: every material keeps `fog: true` (amount 1), so the world
 * fade and the calm glass cover the room (K.1.3).
 *
 * Seat frame: E = (0, 1.20, 0), -Z forward, +X right; the room floor at
 * y = 0 (the cockpit floor is the tracked floor; a hole of r 1.16 m round
 * the capsule avoids two floors meeting, the dock plinth covers the seam).
 *
 * Names: Room_Root, Room_Shell (matte A), Room_Satin, Room_Graphite (matte
 * B: stands, cabinets, dock, frames, the logo print), Room_Window (pane);
 * anchors Room_Table, Room_Poster, Room_Dock, Room_Shelf_L / _R,
 * Room_Stand_Model, Room_Stand_Healthy, Room_Stand_Patient.
 */
import * as THREE from 'three';

import { CUTAWAY, CUTAWAY_LAYOUT } from './cutaway.js';
import { HEART_LAYOUT } from './heart-model.js';
import { U01_PALETTE as U } from './palette.js';
import { heartGroupPoint } from '../core/room-layout.js';
import { registerWarmWait } from '../render/warmup.js';
import { seededRandom } from './noise.js';

/** Room box and parts (seat frame metres; xr owns every number). */
export const ROOM = Object.freeze({
	left: -2.6,
	right: 2.2,
	front: -3.4,
	back: 2.4,
	height: 3.0,
	dado: 1.1,
	window: Object.freeze({ z0: -2.95, z1: -0.95, y0: 0.95, y1: 2.55, depth: 0.15 }),
	table: Object.freeze({ top: 0.75, near: -1.3, far: -2.1, half: 0.9, thick: 0.03 }),
	poster: Object.freeze({ z: -1.78, y: 1.2 + 2.8 * Math.tan((12 * Math.PI) / 180), size: 0.6, frame: 0.025, depth: 0.02 }),
	dock: Object.freeze({ r0: 1.16, r1: 1.42, h: 0.05 }),
	shelves: Object.freeze([
		[-2.6, -1.75],
		[1.35, 2.2],
	]),
	logoUrl: 'assets/brand/octolearn-london-school.jpeg',
});

/**
 * Heart mounts (D-034 follow-up; ART_BIBLE K.1, K.3.3; bio E-003 E3-11):
 * the upright baked hearts stand on a slim dark satin-METAL post (5 mm, Mount
 * Gunmetal, the satin room instance) rising BEHIND each heart and ending
 * inside its mass, on a small round graphite foot: from the seat only the
 * short stretch between the table and the heart's lower edge shows, dark
 * against the navy-grey dado (no bright steel rod); never at a cut vessel
 * end, never red or tissue-coloured. Parametric on the heart anchor
 * (`heartMountAnchors`): the post stands `back` m behind the anchor along
 * the seat's line of sight and ends `tipDy` m from the anchor's height.
 * Seat frame metres; xr owns the anchor (HEART_LAYOUT / room-layout.js).
 */
export const HEART_MOUNT = Object.freeze({
	back: 0.06,
	tipDy: 0,
	postR: 0.0025,
	footR: 0.05,
	footH: 0.01,
	seg: 10,
});

/**
 * Seat-frame anchors of the two heart groups (healthy -1, patient +1): xr's
 * layout of the upright E-003 hearts (src/core/room-layout.js
 * `heartGroupPoint`: D 2.0, elevation 4, group yaws -15.67 / +17.33, where
 * src/core/heart-fit.js fitHeartGroup puts the groups). If the fit moves a
 * group at set-up, call the room's `setHeartMounts` with the groups'
 * positions.
 * @returns {{ side: number, x: number, y: number, z: number }[]}
 */
export function heartAnchors() {
	return [
		['healthy', -1],
		['patient', 1],
	].map(([key, side]) => {
		const p = heartGroupPoint(key);
		return { side, x: p.x, y: p.y, z: p.z };
	});
}

/**
 * Foot centre (on the table) and post top of each heart mount, from the
 * heart anchors (default `heartAnchors()`): the post stands behind the
 * anchor on the line from the eye, so the heart hides its top from the seat.
 */
export function heartMountAnchors(anchors = heartAnchors(), mount = HEART_MOUNT) {
	const [ex, , ez] = HEART_LAYOUT.eye;
	return anchors.map((a) => {
		const dx = a.x - ex;
		const dz = a.z - ez;
		const l = Math.hypot(dx, dz) || 1;
		const x = a.x + (dx / l) * mount.back;
		const z = a.z + (dz / l) * mount.back;
		return { side: a.side, x, z, footY: ROOM.table.top, top: a.y + mount.tipDy };
	});
}

/* ------------------------------------------------------------------ */
/* Atlases                                                              */
/* ------------------------------------------------------------------ */

const A_SIZE = [1024, 1024];
const B_SIZE = [1024, 512];
/** Atlas regions in canvas pixels [x0, y0, x1, y1]. */
const REG = Object.freeze({
	table: [0, 0, 768, 320],
	floor: [0, 320, 512, 832],
	wallL: [512, 320, 1024, 576],
	wallR: [512, 576, 1024, 832],
	wallF: [0, 832, 512, 1024],
	wallB: [512, 832, 768, 1024],
	ceiling: [768, 832, 1024, 1024],
	steel: [768, 0, 896, 128],
	// dark satin metal of the heart mounts (D-034; bio E-003 E3-11: metal,
	// never tissue-coloured); the post samples only its inner strip
	gunmetal: [768, 128, 896, 160],
	gunmetalCore: [776, 138, 888, 150],
	edge: [896, 0, 1024, 160],
	frame: [768, 160, 896, 320],
	reveal: [896, 160, 1024, 320],
	// atlas B
	logo: [0, 0, 512, 512],
	graphiteAO: [512, 0, 768, 256],
	graphite: [768, 0, 1024, 256],
	standBase: [512, 256, 768, 512],
	posterFrame: [768, 256, 1024, 512],
});

/** Mount Gunmetal: a cool dark grey (B > R, no red), satin: reads as metal. */
const GUNMETAL = 0x3c434b;

const hex = (h) => `#${h.toString(16).padStart(6, '0')}`;

function canvas(w, h) {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	return c;
}

/** Fine seeded speckle over a region (lino, plaster roller texture). */
function speckle(ctx, r, n, rnd, alpha, light, size = 1.2) {
	const [x0, y0, x1, y1] = r;
	for (let i = 0; i < n; i++) {
		const x = x0 + rnd() * (x1 - x0);
		const y = y0 + rnd() * (y1 - y0);
		const v = rnd() < light ? 255 : 0;
		ctx.fillStyle = `rgba(${v},${v},${v},${alpha * (0.4 + 0.6 * rnd())})`;
		ctx.fillRect(x, y, size * (0.6 + rnd()), size * (0.6 + rnd()));
	}
}

/** Soft dark falloff along the inside of a region's edges (AO at joints). */
function edgeAO(ctx, r, sides, width, alpha) {
	const [x0, y0, x1, y1] = r;
	const g = (ax, ay, bx, by) => {
		const gr = ctx.createLinearGradient(ax, ay, bx, by);
		gr.addColorStop(0, `rgba(0,0,0,${alpha})`);
		gr.addColorStop(1, 'rgba(0,0,0,0)');
		return gr;
	};
	if (sides.includes('t')) ((ctx.fillStyle = g(0, y0, 0, y0 + width)), ctx.fillRect(x0, y0, x1 - x0, width));
	if (sides.includes('b')) ((ctx.fillStyle = g(0, y1, 0, y1 - width)), ctx.fillRect(x0, y1 - width, x1 - x0, width));
	if (sides.includes('l')) ((ctx.fillStyle = g(x0, 0, x0 + width, 0)), ctx.fillRect(x0, y0, width, y1 - y0));
	if (sides.includes('r')) ((ctx.fillStyle = g(x1, 0, x1 - width, 0)), ctx.fillRect(x1 - width, y0, width, y1 - y0));
}

/** A soft elliptical shadow (contact shadow) centred at (x, y). */
function blob(ctx, x, y, rx, ry, alpha) {
	ctx.save();
	ctx.translate(x, y);
	ctx.scale(1, ry / rx);
	const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
	g.addColorStop(0, `rgba(0,0,0,${alpha})`);
	g.addColorStop(0.55, `rgba(0,0,0,${alpha * 0.55})`);
	g.addColorStop(1, 'rgba(0,0,0,0)');
	ctx.fillStyle = g;
	ctx.fillRect(-rx, -rx, 2 * rx, 2 * rx);
	ctx.restore();
}

/** Map room metres to an atlas region: u axis value range, v range. */
function mapper(r, u0, u1, v0, v1) {
	const [x0, y0, x1, y1] = r;
	return (u, v) => [x0 + ((u - u0) / (u1 - u0)) * (x1 - x0), y1 - ((v - v0) / (v1 - v0)) * (y1 - y0)];
}

function wallPaint(ctx, r, len, rnd) {
	const [x0, y0, x1, y1] = r;
	const H = ROOM.height;
	const yPx = (y) => y1 - (y / H) * (y1 - y0);
	ctx.fillStyle = hex(U.roomPlaster);
	ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
	speckle(ctx, [x0, y0, x1, yPx(ROOM.dado)], ((x1 - x0) * (y1 - y0)) / 5, rnd, 0.022, 0.5, 1);
	ctx.fillStyle = hex(U.roomPanelNavy);
	ctx.fillRect(x0, yPx(ROOM.dado), x1 - x0, y1 - yPx(ROOM.dado));
	speckle(ctx, [x0, yPx(ROOM.dado), x1, y1], ((x1 - x0) * (y1 - yPx(ROOM.dado))) / 4, rnd, 0.04, 0.6);
	// dado rail: a slim lighter line with a soft shadow under it
	ctx.fillStyle = '#4a5468';
	ctx.fillRect(x0, yPx(ROOM.dado) - 2, x1 - x0, 3);
	ctx.fillStyle = 'rgba(0,0,0,0.18)';
	ctx.fillRect(x0, yPx(ROOM.dado) + 1, x1 - x0, 2);
	// skirting
	ctx.fillStyle = '#262c36';
	ctx.fillRect(x0, yPx(0.08), x1 - x0, y1 - yPx(0.08));
	edgeAO(ctx, r, 'tblr', 14, 0.22);
	edgeAO(ctx, r, 'b', 6, 0.3);
	return { yPx, len };
}

/** Atlas A: floor, table top, walls, ceiling, steel, edges (render 3). */
function paintAtlasA(mounts) {
	const [W, H] = A_SIZE;
	const c = canvas(W, H);
	const ctx = c.getContext('2d');
	const rnd = seededRandom(2205);
	// swatches
	ctx.fillStyle = hex(U.satinSteel);
	ctx.fillRect(...REG.steel.slice(0, 2), 128, 128);
	ctx.fillStyle = hex(GUNMETAL);
	ctx.fillRect(...REG.gunmetal.slice(0, 2), 128, 32);
	ctx.fillStyle = hex(U.tableEdge);
	ctx.fillRect(...REG.edge.slice(0, 2), 128, 160);
	ctx.fillStyle = hex(U.windowFrame);
	ctx.fillRect(...REG.frame.slice(0, 2), 128, 160);
	ctx.fillStyle = hex(0xcfc8bb);
	ctx.fillRect(...REG.reveal.slice(0, 2), 128, 160);
	edgeAO(ctx, REG.reveal, 'tb', 50, 0.2);

	// floor: lino speckle, the window light pool, AO at the walls, contact
	// shadows under the table legs, cabinets and the dock
	{
		const r = REG.floor;
		const f = mapper(r, ROOM.left, ROOM.right, ROOM.back, ROOM.front);
		ctx.fillStyle = hex(U.floorLino);
		ctx.fillRect(r[0], r[1], 512, 512);
		speckle(ctx, r, 22000, rnd, 0.14, 0.45, 1.1);
		// light pool: the window's soft patch thrown onto the floor
		const [px, py] = f(ROOM.left + 1.0, (ROOM.window.z0 + ROOM.window.z1) / 2);
		const g = ctx.createRadialGradient(px, py, 10, px, py, 170);
		g.addColorStop(0, 'rgba(255,248,236,0.22)');
		g.addColorStop(1, 'rgba(255,248,236,0)');
		ctx.fillStyle = g;
		ctx.fillRect(r[0], r[1], 512, 512);
		edgeAO(ctx, r, 'tblr', 22, 0.3);
		const T = ROOM.table;
		for (const sx of [-1, 1])
			for (const z of [T.near + 0.05, T.far - 0.05]) {
				const [lx, ly] = f(sx * (T.half - 0.05), z);
				blob(ctx, lx, ly, 9, 9, 0.45);
			}
		const [tx, ty] = f(0, (T.near + T.far) / 2);
		blob(ctx, tx, ty, 95, 45, 0.28);
		for (const [a, b] of ROOM.shelves) {
			const [sx, sy] = f((a + b) / 2, ROOM.front + 0.2);
			blob(ctx, sx, sy, 50, 18, 0.4);
		}
		const [dx, dy] = f(0, 0);
		const pxPerM = 512 / (ROOM.right - ROOM.left);
		ctx.save();
		ctx.translate(dx, dy);
		ctx.scale(1, (512 / (ROOM.back - ROOM.front)) / pxPerM);
		const dg = ctx.createRadialGradient(0, 0, ROOM.dock.r1 * pxPerM * 0.95, 0, 0, ROOM.dock.r1 * pxPerM * 1.25);
		dg.addColorStop(0, 'rgba(0,0,0,0.35)');
		dg.addColorStop(1, 'rgba(0,0,0,0)');
		ctx.fillStyle = dg;
		ctx.beginPath();
		ctx.arc(0, 0, ROOM.dock.r1 * pxPerM * 1.3, 0, 2 * Math.PI);
		ctx.fill();
		ctx.restore();
	}
	// table top: beech laminate, faint straight grain, light pool from the
	// left, contact shadows of the stand bases, darker rim
	{
		const r = REG.table;
		const T = ROOM.table;
		const f = mapper(r, -T.half, T.half, T.near, T.far);
		ctx.fillStyle = hex(U.tableBeech);
		ctx.fillRect(r[0], r[1], r[2] - r[0], r[3] - r[1]);
		for (let i = 0; i < 260; i++) {
			const y = r[1] + rnd() * (r[3] - r[1]);
			ctx.fillStyle = `rgba(${rnd() < 0.5 ? '90,60,30' : '255,240,210'},${0.03 + 0.04 * rnd()})`;
			ctx.fillRect(r[0], y, r[2] - r[0], 0.6 + rnd() * 1.4);
		}
		const g = ctx.createLinearGradient(r[0], 0, r[2], 0);
		g.addColorStop(0, 'rgba(255,248,236,0.16)');
		g.addColorStop(0.6, 'rgba(255,248,236,0)');
		g.addColorStop(1, 'rgba(0,0,0,0.06)');
		ctx.fillStyle = g;
		ctx.fillRect(r[0], r[1], r[2] - r[0], r[3] - r[1]);
		const mz = -CUTAWAY_LAYOUT.distance - 0.07;
		const [mx, my] = f(0, mz);
		blob(ctx, mx, my, 150, 52, 0.42);
		// heart mounts: a small contact shadow under each round foot
		for (const m of mounts) {
			const [hx, hy] = f(m.x, m.z);
			blob(ctx, hx, hy, 26, 22, 0.4);
		}
		edgeAO(ctx, r, 'tblr', 8, 0.18);
	}
	// walls
	const walls = {
		wallL: ROOM.back - ROOM.front,
		wallR: ROOM.back - ROOM.front,
		wallF: ROOM.right - ROOM.left,
		wallB: ROOM.right - ROOM.left,
	};
	for (const key of Object.keys(walls)) wallPaint(ctx, REG[key], walls[key], rnd);
	// left wall: AO round the window opening; right wall: the poster's soft
	// shadow on the side away from the window; front wall: cabinet shadows
	{
		const r = REG.wallL;
		const f = mapper(r, ROOM.front, ROOM.back, 0, ROOM.height);
		const w = ROOM.window;
		const [ax, ay] = f(w.z0, w.y1);
		const [bx, by] = f(w.z1, w.y0);
		ctx.strokeStyle = 'rgba(0,0,0,0.14)';
		ctx.lineWidth = 8;
		ctx.strokeRect(ax - 3, ay - 3, bx - ax + 6, by - ay + 6);
	}
	{
		const r = REG.wallR;
		const f = mapper(r, ROOM.back, ROOM.front, 0, ROOM.height);
		const P = ROOM.poster;
		const [cx, cy] = f(P.z + 0.03, P.y - 0.03);
		const s = ((P.size + 2 * P.frame) / (ROOM.back - ROOM.front)) * 512;
		ctx.filter = 'blur(6px)';
		ctx.fillStyle = 'rgba(0,0,0,0.25)';
		ctx.fillRect(cx - s / 2, cy - s / 2 * (256 / 512) * (ROOM.back - ROOM.front) / ROOM.height, s, s * (256 / 512) * (ROOM.back - ROOM.front) / ROOM.height);
		ctx.filter = 'none';
	}
	{
		const r = REG.wallF;
		const f = mapper(r, ROOM.left, ROOM.right, 0, ROOM.height);
		for (const [a, b] of ROOM.shelves) {
			const [x0, y0] = f(a, 0.95);
			const [x1, y1] = f(b, 0);
			ctx.fillStyle = 'rgba(0,0,0,0.22)';
			ctx.filter = 'blur(5px)';
			ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
			ctx.filter = 'none';
		}
	}
	// ceiling: a step lighter, two soft diffuser panels (not lit)
	{
		const r = REG.ceiling;
		ctx.fillStyle = '#f3efe7';
		ctx.fillRect(r[0], r[1], r[2] - r[0], r[3] - r[1]);
		ctx.fillStyle = 'rgba(255,255,255,0.35)';
		ctx.fillRect(r[0] + 70, r[1] + 40, 40, 110);
		ctx.fillRect(r[0] + 150, r[1] + 40, 40, 110);
		edgeAO(ctx, r, 'tblr', 16, 0.25);
	}
	return c;
}

/** Atlas B: graphite swatches, stand bases, frames, and the logo region. */
function paintAtlasB() {
	const [W, H] = B_SIZE;
	const c = canvas(W, H);
	const ctx = c.getContext('2d');
	const rnd = seededRandom(1904);
	ctx.fillStyle = hex(U.standGraphite);
	ctx.fillRect(0, 0, W, H);
	speckle(ctx, [512, 0, 1024, 512], 9000, rnd, 0.06, 0.6, 1);
	// graphite with AO towards the bottom of the swatch (legs, cabinet
	// sides: v = 0 at the floor)
	{
		const r = REG.graphiteAO;
		const g = ctx.createLinearGradient(0, r[3], 0, r[1]);
		g.addColorStop(0, 'rgba(0,0,0,0.45)');
		g.addColorStop(0.25, 'rgba(0,0,0,0.12)');
		g.addColorStop(1, 'rgba(255,255,255,0.04)');
		ctx.fillStyle = g;
		ctx.fillRect(r[0], r[1], r[2] - r[0], r[3] - r[1]);
	}
	{
		const r = REG.standBase;
		edgeAO(ctx, r, 'tblr', 40, 0.25);
	}
	{
		const r = REG.posterFrame;
		ctx.fillStyle = 'rgba(255,255,255,0.05)';
		ctx.fillRect(r[0], r[1], r[2] - r[0], 40);
	}
	// logo region: the logo's own navy until the image is drawn
	ctx.fillStyle = '#14254a';
	ctx.fillRect(...REG.logo.slice(0, 2), 512, 512);
	return c;
}

/** Decodes the school logo and draws it into Atlas B (D-019, K.1.7): 8 px
 *  pad of its own navy, values scaled so the brightest channel is at most
 *  240 (UI-127). Resolves true when drawn, false when it could not load. */
async function drawLogo(canvasB, url) {
	if (typeof Image === 'undefined') return false;
	const img = new Image();
	img.src = url;
	try {
		await img.decode();
	} catch (e) {
		console.warn('[bio] room logo not decoded', url, e);
		return false;
	}
	const ctx = canvasB.getContext('2d');
	const [x0, y0] = REG.logo;
	// pad colour: the image's own corner
	const probe = canvas(4, 4).getContext('2d');
	probe.drawImage(img, 0, 0, 4, 4, 0, 0, 4, 4);
	const px = probe.getImageData(0, 0, 1, 1).data;
	ctx.fillStyle = `rgb(${px[0]},${px[1]},${px[2]})`;
	ctx.fillRect(x0, y0, 512, 512);
	ctx.drawImage(img, x0 + 8, y0 + 8, 496, 496);
	const data = ctx.getImageData(x0, y0, 512, 512);
	let max = 0;
	for (let i = 0; i < data.data.length; i += 4) max = Math.max(max, data.data[i], data.data[i + 1], data.data[i + 2]);
	if (max > 240) {
		const k = 240 / max;
		for (let i = 0; i < data.data.length; i += 4) {
			data.data[i] *= k;
			data.data[i + 1] *= k;
			data.data[i + 2] *= k;
		}
		ctx.putImageData(data, x0, y0);
	}
	return true;
}

function atlasTexture(c, name) {
	const t = new THREE.CanvasTexture(c);
	t.name = name;
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 4;
	t.generateMipmaps = true;
	t.minFilter = THREE.LinearMipmapLinearFilter;
	t.magFilter = THREE.LinearFilter;
	return t;
}

/* ------------------------------------------------------------------ */
/* Geometry                                                             */
/* ------------------------------------------------------------------ */

function meshBuilder(atlasSize) {
	const P = [];
	const N = [];
	const UV = [];
	const I = [];
	const [AW, AH] = atlasSize;
	const uv = (px, py) => [px / AW, 1 - py / AH];
	let n = 0;
	const api = {
		/** A quad p0..p3 (counter-clockwise seen from the side the normal
		 *  points to) with atlas pixel coords t0..t3. */
		quad(p, t, nrm) {
			for (let i = 0; i < 4; i++) {
				P.push(...p[i]);
				N.push(...nrm);
				UV.push(...uv(...t[i]));
			}
			I.push(n, n + 1, n + 2, n, n + 2, n + 3);
			n += 4;
		},
		/** An axis-aligned box; faces listed in `faces` ('px','nx','py',
		 *  'ny','pz','nz'); each face maps to the atlas rect `r` (pixels). */
		box(min, max, r, faces = 'px nx py ny pz nz') {
			const [x0, y0, z0] = min;
			const [x1, y1, z1] = max;
			const t = [
				[r[0], r[3]],
				[r[2], r[3]],
				[r[2], r[1]],
				[r[0], r[1]],
			];
			const F = {
				px: [[[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0]],
				nx: [[[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0]],
				py: [[[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0]],
				ny: [[[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0]],
				pz: [[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1]],
				nz: [[[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1]],
			};
			for (const f of faces.split(' ')) if (F[f]) api.quad(F[f][0], t, F[f][1]);
		},
		/** A vertical cylinder (rod or post), radius r, from y0 to y1. */
		cylinder(cx, cz, r, y0, y1, rect, seg = 12) {
			const base = n;
			for (let i = 0; i <= seg; i++) {
				const a = (2 * Math.PI * i) / seg;
				const x = Math.cos(a);
				const z = Math.sin(a);
				const u = rect[0] + ((rect[2] - rect[0]) * i) / seg;
				P.push(cx + x * r, y0, cz + z * r, cx + x * r, y1, cz + z * r);
				N.push(x, 0, z, x, 0, z);
				UV.push(...uv(u, rect[3]), ...uv(u, rect[1]));
			}
			for (let i = 0; i < seg; i++) {
				const a = base + 2 * i;
				I.push(a, a + 1, a + 3, a, a + 3, a + 2);
			}
			n += 2 * (seg + 1);
		},
		/** A horizontal ring (annulus) at height y, facing up. */
		annulus(r0, r1, y, rect, seg = 64, up = true) {
			const base = n;
			for (let i = 0; i <= seg; i++) {
				const a = (2 * Math.PI * i) / seg;
				const c = Math.cos(a);
				const s = Math.sin(a);
				const u = rect[0] + ((rect[2] - rect[0]) * i) / seg;
				P.push(c * r0, y, s * r0, c * r1, y, s * r1);
				N.push(0, up ? 1 : -1, 0, 0, up ? 1 : -1, 0);
				UV.push(...uv(u, rect[1]), ...uv(u, rect[3]));
			}
			for (let i = 0; i < seg; i++) {
				const a = base + 2 * i;
				if (up) I.push(a, a + 3, a + 1, a, a + 2, a + 3);
				else I.push(a, a + 1, a + 3, a, a + 3, a + 2);
			}
			n += 2 * (seg + 1);
		},
		/** A horizontal disc centred at (cx, y, cz), facing up or down. */
		disc(cx, cz, r, y, rect, seg = 16, up = true) {
			const base = n;
			const mx = (rect[0] + rect[2]) / 2;
			const my = (rect[1] + rect[3]) / 2;
			const hx = (rect[2] - rect[0]) / 2;
			const hy = (rect[3] - rect[1]) / 2;
			P.push(cx, y, cz);
			N.push(0, up ? 1 : -1, 0);
			UV.push(...uv(mx, my));
			for (let i = 0; i <= seg; i++) {
				const a = (2 * Math.PI * i) / seg;
				P.push(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r);
				N.push(0, up ? 1 : -1, 0);
				UV.push(...uv(mx + Math.cos(a) * hx, my + Math.sin(a) * hy));
			}
			for (let i = 0; i < seg; i++) I.push(base, base + 1 + i, base + 2 + i);
			n += seg + 2;
		},
		/** Vertices written so far (mount ranges for setHeartMounts). */
		count() {
			return n;
		},
		/** The flat position array (x, y, z per vertex) written so far. */
		positions() {
			return P;
		},
		/** A vertical cylinder wall facing out (r) at y0..y1 (the plinth). */
		finish(name) {
			const g = new THREE.BufferGeometry();
			g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
			g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
			g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
			g.setIndex(I);
			// orient every triangle with its normal (front faces inward to the
			// room, outward on objects)
			const idx = g.index.array;
			for (let t = 0; t < idx.length; t += 3) {
				const [a, b, c] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3];
				const ux = P[b] - P[a];
				const uy = P[b + 1] - P[a + 1];
				const uz = P[b + 2] - P[a + 2];
				const vx = P[c] - P[a];
				const vy = P[c + 1] - P[a + 1];
				const vz = P[c + 2] - P[a + 2];
				const gx = uy * vz - uz * vy;
				const gy = uz * vx - ux * vz;
				const gz = ux * vy - uy * vx;
				if (gx * N[a] + gy * N[a + 1] + gz * N[a + 2] < 0) {
					const tmp = idx[t + 1];
					idx[t + 1] = idx[t + 2];
					idx[t + 2] = tmp;
				}
			}
			g.computeBoundingSphere();
			g.name = name;
			return g;
		},
	};
	return api;
}

/** Atlas pixel coords of a wall point (wall region r, u along the wall). */
function wallQuad(b, r, u0, u1, ulo, uhi, y0, y1, pts, nrm) {
	const f = mapper(r, ulo, uhi, 0, ROOM.height);
	b.quad(pts, [f(u0, y0), f(u1, y0), f(u1, y1), f(u0, y1)], nrm);
}

/** The two heart mounts into the satin (post) and graphite (foot) builders. */
function writeMounts(S, B, mounts) {
	const M = HEART_MOUNT;
	for (const m of mounts) {
		B.disc(m.x, m.z, M.footR, m.footY + M.footH, REG.standBase, 20, true);
		B.cylinder(m.x, m.z, M.footR, m.footY, m.footY + M.footH, REG.graphite, 20);
		S.cylinder(m.x, m.z, M.postR, m.footY + M.footH, m.top, REG.gunmetalCore, M.seg);
	}
}

function buildRoomGeometry(mounts) {
	const A = meshBuilder(A_SIZE);
	const S = meshBuilder(A_SIZE);
	const B = meshBuilder(B_SIZE);
	const R = ROOM;
	const H = R.height;
	const w = R.window;
	// floor with a round hole for the capsule
	{
		const shape = new THREE.Shape();
		shape.moveTo(R.left, -R.back);
		shape.lineTo(R.right, -R.back);
		shape.lineTo(R.right, -R.front);
		shape.lineTo(R.left, -R.front);
		shape.closePath();
		const hole = new THREE.Path();
		hole.absarc(0, 0, R.dock.r0, 0, Math.PI * 2, true);
		shape.holes.push(hole);
		const sg = new THREE.ShapeGeometry(shape, 48);
		const pos = sg.attributes.position;
		const f = mapper(REG.floor, R.left, R.right, R.back, R.front);
		const tris = sg.index.array;
		for (let t = 0; t < tris.length; t += 3) {
			const p = [];
			const tc = [];
			for (let k = 0; k < 3; k++) {
				const x = pos.getX(tris[t + k]);
				const z = -pos.getY(tris[t + k]);
				p.push([x, 0, z]);
				tc.push(f(x, z));
			}
			// degenerate quad of a triangle (the builder takes quads)
			A.quad([p[0], p[1], p[2], p[2]], [tc[0], tc[1], tc[2], tc[2]], [0, 1, 0]);
		}
		sg.dispose();
	}
	// ceiling
	{
		const f = mapper(REG.ceiling, R.left, R.right, R.back, R.front);
		A.quad(
			[[R.left, H, R.front], [R.right, H, R.front], [R.right, H, R.back], [R.left, H, R.back]],
			[f(R.left, R.front), f(R.right, R.front), f(R.right, R.back), f(R.left, R.back)],
			[0, -1, 0],
		);
	}
	// front and back walls
	wallQuad(A, REG.wallF, R.left, R.right, R.left, R.right, 0, H, [[R.left, 0, R.front], [R.right, 0, R.front], [R.right, H, R.front], [R.left, H, R.front]], [0, 0, 1]);
	wallQuad(A, REG.wallB, R.right, R.left, R.right, R.left, 0, H, [[R.right, 0, R.back], [R.left, 0, R.back], [R.left, H, R.back], [R.right, H, R.back]], [0, 0, -1]);
	// right wall (u from the back to the front, as seen from the room)
	wallQuad(A, REG.wallR, R.back, R.front, R.back, R.front, 0, H, [[R.right, 0, R.back], [R.right, 0, R.front], [R.right, H, R.front], [R.right, H, R.back]], [-1, 0, 0]);
	// left wall with the window opening (u from the front to the back)
	{
		const x = R.left;
		const q = (z0, z1, y0, y1) =>
			wallQuad(A, REG.wallL, z0, z1, R.front, R.back, y0, y1, [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], [1, 0, 0]);
		q(R.front, R.back, 0, w.y0);
		q(R.front, R.back, w.y1, H);
		q(R.front, w.z0, w.y0, w.y1);
		q(w.z1, R.back, w.y0, w.y1);
		// reveals
		const xd = x - w.depth;
		const rv = REG.reveal;
		A.box([xd, w.y0 - 0.001, w.z0], [x, w.y0, w.z1], rv, 'py');
		A.box([xd, w.y1, w.z0], [x, w.y1 + 0.001, w.z1], rv, 'ny');
		A.box([xd, w.y0, w.z0 - 0.001], [x, w.y1, w.z0], rv, 'pz');
		A.box([xd, w.y0, w.z1], [x, w.y1, w.z1 + 0.001], rv, 'nz');
		// frame, mullion, transom and the inner sill board (matte paint)
		const fr = REG.frame;
		const xf = xd + 0.03;
		const b = 0.05;
		A.box([xd, w.y0, w.z0], [xf, w.y0 + b, w.z1], fr);
		A.box([xd, w.y1 - b, w.z0], [xf, w.y1, w.z1], fr);
		A.box([xd, w.y0, w.z0], [xf, w.y1, w.z0 + b], fr);
		A.box([xd, w.y0, w.z1 - b], [xf, w.y1, w.z1], fr);
		const zm = (w.z0 + w.z1) / 2;
		A.box([xd, w.y0, zm - 0.03], [xf, w.y1, zm + 0.03], fr);
		A.box([xd, w.y0 + 1.05, w.z0], [xf, w.y0 + 1.1, w.z1], fr);
		A.box([x - 0.02, w.y0 - 0.03, w.z0 - 0.06], [x + 0.13, w.y0, w.z1 + 0.06], fr, 'px py pz nz ny');
	}
	// table: satin top, dark edge band, graphite legs and apron
	const T = R.table;
	{
		const f = mapper(REG.table, -T.half, T.half, T.near, T.far);
		S.quad(
			[[-T.half, T.top, T.near], [T.half, T.top, T.near], [T.half, T.top, T.far], [-T.half, T.top, T.far]],
			[f(-T.half, T.near), f(T.half, T.near), f(T.half, T.far), f(-T.half, T.far)],
			[0, 1, 0],
		);
		A.box([-T.half, T.top - T.thick, T.far], [T.half, T.top, T.near], REG.edge, 'px nx pz nz ny');
		const L = 0.035;
		for (const sx of [-1, 1])
			for (const z of [T.near + 0.05, T.far - 0.05])
				B.box([sx * (T.half - 0.05) - L / 2, 0, z - L / 2], [sx * (T.half - 0.05) + L / 2, T.top - T.thick, z + L / 2], REG.graphiteAO);
		B.box([-T.half + 0.03, T.top - 0.12, T.far + 0.04], [T.half - 0.03, T.top - T.thick, T.far + 0.06], REG.graphite, 'pz nz ny');
		B.box([-T.half + 0.03, T.top - 0.12, T.near - 0.06], [T.half - 0.03, T.top - T.thick, T.near - 0.04], REG.graphite, 'pz nz ny');
	}
	// cutaway stand: base plate, two fork posts with cradles, the ring arm;
	// its vertex ranges are kept so showModelStand() can collapse / restore
	// it (QA recheck r-4: the stand goes with the cutaway on the hearts'
	// pages)
	const standRange = { s0: S.count(), b0: B.count() };
	{
		const zc = -CUTAWAY_LAYOUT.distance;
		const yAxis = CUTAWAY_LAYOUT.faceCentreY - CUTAWAY_LAYOUT.faceCentreLocalY;
		const yBottom = yAxis + CUTAWAY.muscleBottom;
		B.box([-0.34, T.top, zc - 0.17], [0.34, T.top + 0.018, zc - 0.01], REG.standBase, 'py px nx pz nz');
		for (const sx of [-1, 1]) {
			const x = sx * 0.27;
			S.cylinder(x, zc - 0.07, 0.009, T.top + 0.018, yBottom - 0.012, REG.steel, 10);
			// the cradle (fork): a short graphite saddle under the slab, its
			// cheeks hiding where the cells are born and removed (K.2.4)
			B.box([x - 0.035, yBottom - 0.014, zc - 0.15], [x + 0.035, yBottom, zc + 0.002], REG.graphite);
			B.box([sx > 0 ? CUTAWAY.xMax - 0.002 : CUTAWAY.xMin - 0.012, yBottom, zc - 0.15], [sx > 0 ? CUTAWAY.xMax + 0.012 : CUTAWAY.xMin + 0.002, yAxis + 0.05, zc + 0.004], REG.graphite);
		}
		// ring arm behind the model, up to the ring, and a short stub forward
		const xr = CUTAWAY.throat;
		S.cylinder(xr, zc - 0.165, 0.007, T.top + 0.018, CUTAWAY_LAYOUT.ringCentreY, REG.steel, 10);
		S.box([xr - 0.006, CUTAWAY_LAYOUT.ringCentreY - 0.006, zc - 0.165], [xr + 0.006, CUTAWAY_LAYOUT.ringCentreY + 0.006, zc - 0.006], REG.steel);
	}
	standRange.s1 = S.count();
	standRange.b1 = B.count();
	// heart mounts (D-034 follow-up, HEART_MOUNT): a small round graphite
	// foot and a slim gunmetal post rising behind each heart into its mass;
	// their vertex ranges are kept so setHeartMounts() can move them once
	const mountRange = { s0: S.count(), b0: B.count() };
	writeMounts(S, B, mounts);
	mountRange.s1 = S.count();
	mountRange.b1 = B.count();
	// cabinets at the front corners (closed; the Scene 5 back shelf on top)
	for (const [a, b] of R.shelves) {
		B.box([a + 0.02, 0, R.front], [b - 0.02, 0.9, R.front + 0.42], REG.graphiteAO, 'px nx pz py');
		B.box([a, 0.9, R.front], [b, 0.93, R.front + 0.45], REG.graphite, 'px nx pz py ny');
	}
	// dock cradle and floor plinth round the capsule (D-020 (1))
	{
		const d = R.dock;
		B.annulus(d.r0, d.r1, d.h, REG.standBase, 72, true);
		const seg = 72;
		B.cylinder(0, 0, d.r1, 0, d.h, REG.graphiteAO, seg);
		S.annulus(d.r0 - 0.012, d.r0 + 0.03, d.h + 0.012, REG.steel, 72, true);
	}
	// the logo poster on the right wall (D-019, K.1.7): a slim frame and the
	// print, hanging flat on the wall
	{
		const P = R.poster;
		const x = R.right;
		const xs = x - P.depth;
		const h = P.size / 2;
		const F = P.frame;
		const lr = REG.logo;
		B.quad(
			[[xs, P.y - h, P.z + h], [xs, P.y - h, P.z - h], [xs, P.y + h, P.z - h], [xs, P.y + h, P.z + h]],
			// seen from the room (looking +X) the image's left edge is at -Z
			[[lr[2], lr[3]], [lr[0], lr[3]], [lr[0], lr[1]], [lr[2], lr[1]]],
			[-1, 0, 0],
		);
		const pf = REG.posterFrame;
		B.box([xs - 0.004, P.y - h - F, P.z - h - F], [x, P.y - h, P.z + h + F], pf, 'nx py ny pz nz');
		B.box([xs - 0.004, P.y + h, P.z - h - F], [x, P.y + h + F, P.z + h + F], pf, 'nx py ny pz nz');
		B.box([xs - 0.004, P.y - h, P.z - h - F], [x, P.y + h, P.z - h], pf, 'nx pz nz');
		B.box([xs - 0.004, P.y - h, P.z + h], [x, P.y + h, P.z + h + F], pf, 'nx pz nz');
	}
	return {
		shell: A.finish('Room_Shell_Geometry'),
		satin: S.finish('Room_Satin_Geometry'),
		graphite: B.finish('Room_Graphite_Geometry'),
		mountRange,
		standRange,
	};
}

/**
 * Builds the room. The atlases are painted synchronously; the logo is
 * drawn when its image has loaded (`ready` resolves then; register the
 * room for the warm-up after it, so the atlas uploads once at boot).
 * Heart mounts (D-034): placed from `opts.heartAnchors` (the two heart
 * groups' seat-frame positions, healthy then patient, `{ x, y, z }`) or by
 * default from HEART_LAYOUT (`heartAnchors()`); when the hearts move after
 * set-up (xr's fit of the upright GLB), call `setHeartMounts(anchors)` ONCE
 * (rewrites the mounts' vertices, re-paints Atlas A's contact shadows: one
 * upload; never per frame).
 * @param {{ heartAnchors?: { x: number, y: number, z: number }[] }} [opts]
 * @returns {{ group, meshes, materials, textures, ready: Promise<boolean>,
 *   setHeartMounts: (anchors) => object[], stats: () => object, dispose: () => void }}
 */
export function createModelRoom(opts = {}) {
	const sideOf = (list) => list.map((a, i) => ({ side: a.side || (i === 0 ? -1 : 1), x: a.x, y: a.y, z: a.z }));
	let mounts = heartMountAnchors(opts.heartAnchors ? sideOf(opts.heartAnchors) : heartAnchors());
	const group = new THREE.Group();
	group.name = 'Room_Root';
	// Both atlases are painted in one async step (synchronously up to the
	// logo decode); the warm-up waits for it (registerWarmWait), so the
	// atlases upload at boot, never in the session.
	const canvasA = canvas(...A_SIZE);
	const canvasB = canvas(...B_SIZE);
	const atlasA = atlasTexture(canvasA, 'Room_AtlasA');
	const atlasB = atlasTexture(canvasB, 'Room_AtlasB');
	const painted = (async () => {
		canvasA.getContext('2d').drawImage(paintAtlasA(mounts), 0, 0);
		canvasB.getContext('2d').drawImage(paintAtlasB(), 0, 0);
		const logo = await drawLogo(canvasB, ROOM.logoUrl);
		atlasA.needsUpdate = true;
		atlasB.needsUpdate = true;
		return logo;
	})();
	registerWarmWait(painted, 'Room_Atlas');
	const geo = buildRoomGeometry(mounts);
	const matte = new THREE.MeshStandardMaterial({ name: 'Room_MatteA', map: atlasA, roughness: 0.9, metalness: 0 });
	const satin = new THREE.MeshStandardMaterial({ name: 'Room_SatinA', map: atlasA, roughness: 0.5, metalness: 0.15 });
	const graphite = new THREE.MeshStandardMaterial({ name: 'Room_MatteB', map: atlasB, roughness: 0.88, metalness: 0 });
	const sky = new THREE.Color().setHex(U.skyPane, THREE.SRGBColorSpace);
	const pane = new THREE.MeshStandardMaterial({ name: 'Room_WindowPane', color: 0x000000, emissive: sky, emissiveIntensity: 0.92, roughness: 1, metalness: 0 });
	const shell = new THREE.Mesh(geo.shell, matte);
	shell.name = 'Room_Shell';
	const sat = new THREE.Mesh(geo.satin, satin);
	sat.name = 'Room_Satin';
	const gr = new THREE.Mesh(geo.graphite, graphite);
	gr.name = 'Room_Graphite';
	const w = ROOM.window;
	const paneMesh = new THREE.Mesh(new THREE.PlaneGeometry(w.z1 - w.z0, w.y1 - w.y0), pane);
	paneMesh.name = 'Room_Window';
	paneMesh.position.set(ROOM.left - w.depth + 0.005, (w.y0 + w.y1) / 2, (w.z0 + w.z1) / 2);
	paneMesh.rotation.y = Math.PI / 2;
	group.add(shell, sat, gr, paneMesh);
	for (const m of [shell, sat, gr, paneMesh]) m.matrixAutoUpdate = true;
	const anchor = (name, x, y, z, data) => {
		const a = new THREE.Object3D();
		a.name = name;
		a.position.set(x, y, z);
		if (data) a.userData = data;
		group.add(a);
		return a;
	};
	const T = ROOM.table;
	anchor('Room_Table', 0, T.top, (T.near + T.far) / 2, { size: [2 * T.half, T.near - T.far] });
	anchor('Room_Poster', ROOM.right - ROOM.poster.depth, ROOM.poster.y, ROOM.poster.z, { size: ROOM.poster.size, decoration: true, licence: 'owner school identity (D-019)' });
	anchor('Room_Dock', 0, ROOM.dock.h, 0);
	anchor('Room_Shelf_L', (ROOM.shelves[0][0] + ROOM.shelves[0][1]) / 2, 0.93, ROOM.front + 0.22);
	anchor('Room_Shelf_R', (ROOM.shelves[1][0] + ROOM.shelves[1][1]) / 2, 0.93, ROOM.front + 0.22);
	anchor('Room_Stand_Model', 0, T.top, -CUTAWAY_LAYOUT.distance - 0.07);
	const standAnchors = mounts.map((m) => anchor(m.side < 0 ? 'Room_Stand_Healthy' : 'Room_Stand_Patient', m.x, T.top, m.z, { postTop: m.top, postR: HEART_MOUNT.postR }));
	/** Move both heart mounts to new heart anchors (once, at set-up). */
	function setHeartMounts(anchors) {
		mounts = heartMountAnchors(sideOf(anchors));
		const S = meshBuilder(A_SIZE);
		const B = meshBuilder(B_SIZE);
		writeMounts(S, B, mounts);
		const r = geo.mountRange;
		for (const [g, src, a0, a1] of [[geo.satin, S.positions(), r.s0, r.s1], [geo.graphite, B.positions(), r.b0, r.b1]]) {
			if (src.length !== (a1 - a0) * 3) throw new Error('room: mount vertex count changed');
			const pos = g.attributes.position;
			pos.array.set(src, a0 * 3);
			// a sub-range upload, so it adds to (never replaces) a pending
			// showModelStand range in the same frame
			pos.addUpdateRange(a0 * 3, (a1 - a0) * 3);
			pos.needsUpdate = true;
			g.computeBoundingSphere();
		}
		mounts.forEach((m, i) => {
			standAnchors[i].position.set(m.x, T.top, m.z);
			standAnchors[i].userData.postTop = m.top;
		});
		canvasA.getContext('2d').drawImage(paintAtlasA(mounts), 0, 0);
		atlasA.needsUpdate = true;
		return mounts;
	}
	// The cutaway's museum stand (QA recheck r-4): hidden with the cutaway
	// by collapsing its vertex ranges in Room_Satin / Room_Graphite to one
	// point (zero-area triangles: no fragments), restored from a copy kept
	// here. No extra draw, no new program; one sub-range buffer upload per
	// mesh per call (a call that does not change the state does nothing),
	// never per frame. Its painted table shadow stays (T-007-api-bio).
	const standKeep = [];
	{
		const r = geo.standRange;
		for (const [g, a0, a1] of [[geo.satin, r.s0, r.s1], [geo.graphite, r.b0, r.b1]]) {
			const arr = g.attributes.position.array;
			standKeep.push({ g, a0, a1, copy: arr.slice(a0 * 3, a1 * 3) });
		}
	}
	const standAnchor = group.getObjectByName('Room_Stand_Model');
	standAnchor.userData.shown = true;
	let standShown = true;
	/** Show / hide the cutaway's stand (base plate, fork posts, cradles,
	 *  end cheeks, ring arm). Idempotent; returns the new state. */
	function showModelStand(on) {
		on = !!on;
		if (on === standShown) return standShown;
		standShown = on;
		for (const { g, a0, a1, copy } of standKeep) {
			const pos = g.attributes.position;
			const arr = pos.array;
			if (on) arr.set(copy, a0 * 3);
			else {
				// every vertex onto the range's first (on the base plate)
				const x = copy[0];
				const y = copy[1];
				const z = copy[2];
				for (let i = a0 * 3; i < a1 * 3; i += 3) {
					arr[i] = x;
					arr[i + 1] = y;
					arr[i + 2] = z;
				}
			}
			pos.addUpdateRange(a0 * 3, (a1 - a0) * 3);
			pos.needsUpdate = true;
		}
		standAnchor.userData.shown = on;
		return standShown;
	}
	const ready = painted;
	const meshes = [shell, sat, gr, paneMesh];
	return {
		group,
		meshes,
		materials: { matte, satin, graphite, pane },
		textures: [atlasA, atlasB],
		ready,
		setHeartMounts,
		showModelStand,
		/** True while the cutaway's stand is shown (showModelStand). */
		get modelStandShown() {
			return standShown;
		},
		stats() {
			let triangles = 0;
			for (const m of meshes) triangles += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3;
			const mib = (w2, h2) => (w2 * h2 * 4 * 4) / 3 / 1048576;
			return {
				triangles,
				draws: meshes.length,
				textures: [
					{ name: 'Room_AtlasA', size: A_SIZE, mib: +mib(...A_SIZE).toFixed(2) },
					{ name: 'Room_AtlasB', size: B_SIZE, mib: +mib(...B_SIZE).toFixed(2) },
				],
				programs: ['MeshStandardMaterial + map (room key, C2)', 'MeshStandardMaterial (plain std, pane)'],
			};
		},
		dispose() {
			for (const m of meshes) m.geometry.dispose();
			for (const m of [matte, satin, graphite, pane]) m.dispose();
			atlasA.dispose();
			atlasB.dispose();
		},
	};
}
