/**
 * @file The magnifier lens, barrel form (owner: cell-lookdev-artist).
 * ART_BIBLE K.4 (rev 4); D-021 (2), D-026 (barrel lens drawn in the normal
 * eye passes: NO render target, NO stencil, NO clipping plane); xr layout
 * 4.1, UI-124; F-185 (g), (h), (i); bio C-3 and bio-2026-12-05-T-007-visual
 * B3; QA M-7.
 *
 * The frame: a round loupe rim (Satin Steel with a slight bevel; plain std
 * key), a short closed barrel behind it (graphite outside, plain std key;
 * inside the Blood Haze -> Lens Deep housing on the `Bio_ShellBackdrop`
 * key: MeshBasicMaterial + map, BackSide, fogged), nothing in front of the
 * rim plane (no glass). Reveal: a visibility CUT at t >= 0.5 of UI-124's
 * 0.2 s ramp (render 4.4: never an opacity fade).
 *
 * The content (rev 4, QA M-7, bio B3):
 *   - `Lens_BackPatch` (in `Lens_BackSlot`): ONE mesh, ONE draw, on the
 *     housing's program (MeshBasicMaterial + map, BackSide; the triangles
 *     are wound to face away from E so the BackSide key draws them), with
 *     the atlas of src/bio/lens-patches.js. Per station and model state
 *     (`lensPatchFor`): EN FACE the wall at the back of the barrel (healthy
 *     paving, the paving over the deposit at the throat, round unaligned
 *     cells just after the narrowing, the streak, the clot surface), or at
 *     the cap station from age 45 a SECTION: the cap in section, lumen side
 *     up, as on the cut face, a flat face near the FRONT of the barrel
 *     (`LENS_SECTION`), the core edge below it (today) or cap to the bottom
 *     (45-55, thicker than the window).
 *   - the scale bar: a drawn bar of exactly 10 um at the lens's
 *     magnification (3,000x: 30 mm) with end ticks, Satin Steel on a
 *     graphite foot plate under the rim (UI-124 "a foot of one drawn
 *     scale bar"), merged into `Lens_Rim` (one draw); `Lens_ScaleBar` is
 *     the anchor at its centre (userData.lengthM). Its value is the
 *     strip's (STRIP.fld.scale.9, lesson).
 *   - where the sim's lens cells may be: `lensCellZone(kind)` (published
 *     for src/sim/lens.js; the art never moves a cell).
 *
 * Names: Lens_Root (group, faces E), Lens_Rim, Lens_Barrel (with the foot
 * plate), Lens_Interior, Lens_Tick, Lens_Content (group: origin at the
 * opening centre, -Z into the barrel), Lens_BackSlot (anchor), its mesh
 * Lens_BackPatch, Lens_ScaleBar (anchor; the bar is in Lens_Rim).
 * Exaggeration hook: Lens_Root 'other-magnification' (X-27) with
 * `userData.magnification` = LENS.magnification.
 */
import * as THREE from 'three';

import { CUTAWAY, CUTAWAY_LAYOUT } from './cutaway.js';
import { PALETTE, U01_PALETTE } from './palette.js';
import { PATCH_KINDS, PATCH_TILE, createLensPatchAtlas, patchTileUv } from './lens-patches.js';
import { CAP_SHOULDER } from './model-material.js';
import { STATION_TABLE } from '../core/room-stations.js';
import { createCellMaterial } from './cell-material.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const DEG = Math.PI / 180;

/** Size and place (xr 4.1, UI-124) and the computed magnification. */
export const LENS = (() => {
	const distance = 1.4;
	const outerR = distance * Math.tan(6 * DEG); // 12 degrees outer
	const openR = distance * Math.tan(5.5 * DEG); // 11 degrees picture
	// drawn red cell 23.4 mm (0.96 degree, 14.6 px) -> 3,000x, computed and
	// rounded to two significant figures (K.4.4); the same drawn size as
	// src/sim/params.js LENS.redDrawnM (one value, art accepted 23.4 mm)
	const drawnRedCell = 0.0234;
	const raw = drawnRedCell / 7.8e-6;
	const p = Math.pow(10, Math.floor(Math.log10(raw)) - 1);
	const magnification = Math.round(raw / p) * p;
	return Object.freeze({
		distance,
		outerR,
		openR,
		depth: 0.11,
		elevation: 3.5,
		yawClamp: 5,
		drawnRedCell,
		magnification,
		/** cell geometry of src/bio is at 20,000x: scale for the lens */
		cellScale: magnification / 20000,
		/** drawn length of a 10 um scale bar (F-185 round 5 (h)) */
		scaleBar: Object.freeze({ um: 10, m: magnification * 10e-6 }),
		/** content volume inside the barrel (lens frame): radius, near, far */
		content: Object.freeze({ radius: openR - 0.006, near: -0.006, far: -0.104 }),
	});
})();

/**
 * The cap in section at the cap station (bio B3; F-185 round 5 (i)); lens
 * frame metres (origin at the opening centre, +y up, -z into the barrel).
 * The cap is the model's own shoulder cap today (CAP_SHOULDER: 4 mm of
 * model x 0.58 = 58 um), drawn at the lens's magnification: 0.174 m =
 * 64 % of the 0.27 m opening; the lining at y = capTop, the core edge
 * below y = coreTop. The face stands at z = faceZ, near the front of the
 * barrel, so its depth reddening is under 10 % (cells: K.4.2's redden
 * starts 1.42 m from E, 2 cm behind the rim).
 */
export const LENS_SECTION = (() => {
	const capModelM = 0.004 * (1 - CAP_SHOULDER.thin); // today's cap at the shoulder (model m)
	const capUm = Math.round((capModelM / CUTAWAY.magnification) * 1e6);
	const capM = capUm * 1e-6 * LENS.magnification;
	const capTop = 0.07;
	const faceZ = -0.01;
	// the tile's UV window is inset 2 px each side (patchTileUv): 252 px
	// span the 0.27 m square
	const tilePxPerM = (PATCH_TILE - 4) / (2 * LENS.openR);
	return Object.freeze({
		capUm,
		capM,
		capTop,
		coreTop: capTop - capM,
		faceZ,
		/** Where the section's cells may be (their WHOLE extent): above the
		 *  lining only (no cell in front of the cap or the core), in a slab
		 *  just behind the face (the section plane; depth redden <= 10 %). */
		cells: Object.freeze({ yMin: capTop, zMin: -0.04, zMax: faceZ - 0.002 }),
		/** the first row of red cells lies ON the lining, no gap (F-053,
		 *  F-055): centre height = capTop + the cell's half extent in y */
		redRowY: (halfExtentY) => capTop + halfExtentY,
		/** painted rows of the atlas tile (lens-patches.js) */
		tile: Object.freeze({ capTopPx: 2 + (LENS.openR - capTop) * tilePxPerM, capPx: capM * tilePxPerM }),
	});
})();

/** Wall plane of the en-face patches (lens frame z) and where cells may be. */
export const LENS_FACE = Object.freeze({
	wallZ: -LENS.depth + 0.002,
	/** cells' whole extent between the wall and the front of the content */
	cells: Object.freeze({ zMin: -LENS.depth + 0.002, zMax: LENS.content.near, radius: LENS.content.radius }),
});

/**
 * Which picture the lens shows at a station for a model state (cutaway
 * `params`: age, crack, pale, red, block, stentOpen). Pure; the sim and
 * the lesson may call it.
 * @returns {'paving'|'throat'|'after'|'streak'|'clot'|'sectionThin'|'sectionThick'}
 */
export function lensPatchFor(station, params = {}) {
	const age = params.age === undefined ? 65 : params.age;
	const clot = (params.pale || 0) > 0.05 || (params.red || 0) > 0.05 || (params.block || 0) > 0.05;
	const stented = (params.stentOpen || 0) > 0.05;
	switch (station) {
		case 'cap':
			// ALWAYS in section (the sim's LENS_CONTENT.cap is 'section' in
			// every state): the thin cap over the core edge from 60 on; before
			// that the thickened inner layer / cap fills the window
			return age >= 60 ? 'sectionThin' : 'sectionThick';
		case 'throat':
			return age < 30 ? 'paving' : age < 45 ? 'streak' : 'throat';
		case 'clot':
			return clot ? 'clot' : age < 45 ? 'streak' : 'throat';
		case 'after':
			return age >= 55 && !stented ? 'after' : age >= 30 ? 'streak' : 'paving';
		default:
			// upstream / downstream: healthy wall outside the deposit
			return 'paving';
	}
}

/** The sim's patch names (src/sim/lens.js LENS_CONTENT) -> the art's. */
export const LENS_PATCH_ALIAS = Object.freeze({
	lining: 'paving',
	capSection: 'sectionThin',
	plaqueLining: 'throat',
	shoulderLining: 'after',
	clotSurface: 'clot',
});

/** 'section' for the cap-in-section pictures, else 'face'. */
export function lensPatchMode(kind) {
	return kind === 'sectionThin' || kind === 'sectionThick' ? 'section' : 'face';
}

/**
 * Where the lens's cells may be for a picture (lens frame; the cell's
 * WHOLE extent must lie inside). For src/sim/lens.js (the sim owns the
 * cells; this is the contract):
 *   face:    a disc of `radius` between `zMin` (the wall) and `zMax`;
 *   section: `y >= yMin` only (blood only in the lumen part of the
 *            window: no cell in front of the cap or the core), `zMin..zMax`
 *            (the section slab), inside the opening `radius`; the first
 *            red row on the lining (`redRowY`), no cell-free band.
 * No allocation with `out`.
 */
export function lensCellZone(kind, out = {}) {
	const mode = lensPatchMode(kind);
	out.kind = kind;
	out.mode = mode;
	out.radius = LENS.content.radius;
	if (mode === 'section') {
		out.yMin = LENS_SECTION.cells.yMin;
		out.zMin = LENS_SECTION.cells.zMin;
		out.zMax = LENS_SECTION.cells.zMax;
		out.faceZ = LENS_SECTION.faceZ;
	} else {
		out.yMin = -LENS.content.radius;
		out.zMin = LENS_FACE.cells.zMin;
		out.zMax = LENS_FACE.cells.zMax;
		out.faceZ = LENS_FACE.wallZ;
	}
	return out;
}

/** Yaw (degrees from E) of a cutaway station x (model frame). */
export function lensStationYaw(x) {
	return Math.atan2(x, CUTAWAY_LAYOUT.distance) / DEG;
}

function housingTexture() {
	const c = document.createElement('canvas');
	c.width = 8;
	c.height = 128;
	const ctx = c.getContext('2d');
	const g = ctx.createLinearGradient(0, 0, 0, 128);
	const hex = (h) => `#${h.toString(16).padStart(6, '0')}`;
	// top of the canvas = the front of the barrel (Blood Haze), bottom = the
	// back (Lens Deep)
	g.addColorStop(0, hex(PALETTE.bloodHaze));
	g.addColorStop(1, hex(U01_PALETTE.lensDeep));
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, 8, 128);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.name = 'Lens_HousingGradient';
	t.generateMipmaps = false;
	t.minFilter = THREE.LinearFilter;
	return t;
}

/** Barrel interior: an open tube plus its back disc in one geometry. */
function interiorGeometry(r, depth) {
	const seg = 48;
	const P = [];
	const UV = [];
	const N = [];
	const I = [];
	for (let i = 0; i <= seg; i++) {
		const a = (2 * Math.PI * i) / seg;
		const x = Math.cos(a) * r;
		const y = Math.sin(a) * r;
		P.push(x, y, 0, x, y, -depth);
		UV.push(i / seg, 1, i / seg, 0);
		N.push(x / r, y / r, 0, x / r, y / r, 0);
	}
	for (let i = 0; i < seg; i++) {
		const a = 2 * i;
		// outward-facing triangles: seen from inside they are back faces
		I.push(a, a + 1, a + 3, a, a + 3, a + 2);
	}
	const c = P.length / 3;
	P.push(0, 0, -depth);
	UV.push(0.5, 0);
	N.push(0, 0, 1);
	for (let i = 0; i <= seg; i++) {
		const a = (2 * Math.PI * i) / seg;
		P.push(Math.cos(a) * r, Math.sin(a) * r, -depth);
		UV.push(0.5, 0);
		N.push(0, 0, 1);
	}
	// the back disc faces away from the opening (a back face from inside)
	for (let i = 0; i < seg; i++) I.push(c, c + 2 + i, c + 1 + i);
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
	g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
	g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
	g.setIndex(I);
	g.computeBoundingSphere();
	return g;
}

/**
 * A flat patch in the plane z = 0 of the slot, covering the circle of
 * radius r below y = yTop (yTop >= r: the whole disc). UV 0..1 over the
 * square [-half, half]^2 (the tile's 0.27 m). Wound to face -Z (away from
 * E), so the BackSide housing program draws it from the front.
 */
function patchGeometry(r, half, yTop) {
	const P = [];
	const UV = [];
	const N = [];
	const I = [];
	const rows = 24;
	const cols = 48;
	const yBot = -r;
	const top = Math.min(yTop, r);
	for (let j = 0; j <= rows; j++) {
		const y = yBot + ((top - yBot) * j) / rows;
		const hw = Math.sqrt(Math.max(r * r - y * y, 0));
		for (let i = 0; i <= cols; i++) {
			const x = -hw + (2 * hw * i) / cols;
			P.push(x, y, 0);
			UV.push((x + half) / (2 * half), (y + half) / (2 * half));
			N.push(0, 0, 1);
		}
	}
	for (let j = 0; j < rows; j++)
		for (let i = 0; i < cols; i++) {
			const a = j * (cols + 1) + i;
			const b = a + 1;
			const c = a + cols + 1;
			const d = c + 1;
			// clockwise seen from +Z: a back face for a viewer at E
			I.push(a, c, b, b, c, d);
		}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
	g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
	g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
	g.setIndex(I);
	g.computeBoundingSphere();
	return g;
}

/** The foot: a 10 um bar with end ticks (Satin Steel), centred on x. */
function scaleBarGeometry(length) {
	// at least UI-80's 0.15 degree (3.7 mm at 1.4 m) in every stroke
	const bar = 0.004;
	const tick = 0.0038;
	const tickH = 0.011;
	const parts = [
		new THREE.BoxGeometry(length, bar, 0.0016),
		new THREE.BoxGeometry(tick, tickH, 0.0016).translate(-length / 2 + tick / 2, 0, 0),
		new THREE.BoxGeometry(tick, tickH, 0.0016).translate(length / 2 - tick / 2, 0, 0),
	];
	const g = mergeGeometries(parts);
	for (const p of parts) p.dispose();
	return g;
}

/**
 * The barrel lens. Opens over a station of the cutaway.
 * @param {{ atlas?: THREE.Texture }} [o]  share the patch atlas if one exists
 * @returns {{ group, content, backSlot, backPatch, scaleBar, materials,
 *   station, open, patch, zone, setStation, setContent, setOpen, setReveal,
 *   stats, dispose }}
 */
export function createBarrelLens(o = {}) {
	const L = LENS;
	const group = new THREE.Group();
	group.name = 'Lens_Root';
	group.userData.exaggeration = ['other-magnification'];
	group.userData.magnification = L.magnification;
	const steel = new THREE.MeshStandardMaterial({ name: 'Lens_RimMaterial', color: U01_PALETTE.satinSteel, roughness: 0.45, metalness: 0.15 });
	const graphite = new THREE.MeshStandardMaterial({ name: 'Lens_BarrelMaterial', color: U01_PALETTE.standGraphite, roughness: 0.85, metalness: 0 });
	// rim: a lathe profile round the view axis (r, z), the lip bevelled to
	// catch the room key
	const prof = [
		[L.openR, -0.004],
		[L.openR, 0.003],
		[L.openR + 0.003, 0.008],
		[L.outerR - 0.004, 0.009],
		[L.outerR, 0.005],
		[L.outerR, -0.006],
	].map(([r, z]) => new THREE.Vector2(r, z));
	const ringGeo = new THREE.LatheGeometry(prof, 64);
	ringGeo.rotateX(Math.PI / 2);
	// the scale bar is merged into the rim (same Satin Steel, one draw;
	// draw budget of R-lens): it stands on the graphite foot plate below
	const footY = -L.outerR - 0.011;
	const barGeo = scaleBarGeometry(L.scaleBar.m).translate(0, footY, 0.0018);
	ringGeo.deleteAttribute('uv');
	barGeo.deleteAttribute('uv');
	const rimGeo = mergeGeometries([ringGeo.toNonIndexed(), barGeo.toNonIndexed()]);
	ringGeo.dispose();
	barGeo.dispose();
	const rim = new THREE.Mesh(rimGeo, steel);
	rim.name = 'Lens_Rim';
	// barrel: the graphite outer tube and its back, plus the foot plate
	// under the rim that carries the scale bar (one geometry, one draw)
	const tubeGeo = new THREE.LatheGeometry(
		[
			[L.outerR - 0.002, -0.006],
			[L.outerR - 0.004, -L.depth],
			[L.openR, -L.depth - 0.004],
			[0.001, -L.depth - 0.004],
		].map(([r, z]) => new THREE.Vector2(r, z)),
		48,
	);
	tubeGeo.rotateX(Math.PI / 2);
	const plateGeo = new THREE.BoxGeometry(L.scaleBar.m + 0.016, 0.021, 0.006).translate(0, footY, -0.002);
	plateGeo.deleteAttribute('uv');
	tubeGeo.deleteAttribute('uv');
	const barrelGeo = mergeGeometries([tubeGeo.toNonIndexed(), plateGeo.toNonIndexed()]);
	tubeGeo.dispose();
	plateGeo.dispose();
	const barrel = new THREE.Mesh(barrelGeo, graphite);
	barrel.name = 'Lens_Barrel';
	const tex = housingTexture();
	const housing = new THREE.MeshBasicMaterial({ name: 'Lens_InteriorMaterial', map: tex, color: 0xffffff, side: THREE.BackSide, fog: true });
	housing.userData.bio = { kind: 'backdrop', lod: 'lens' };
	const interior = new THREE.Mesh(interiorGeometry(L.openR, L.depth), housing);
	interior.name = 'Lens_Interior';
	// tick on the rim pointing at a clamped station
	const tickGeo = new THREE.ConeGeometry(0.008, 0.016, 3);
	tickGeo.rotateZ(-Math.PI / 2);
	const tick = new THREE.Mesh(tickGeo, steel);
	tick.name = 'Lens_Tick';
	tick.visible = false;
	const content = new THREE.Group();
	content.name = 'Lens_Content';
	content.userData.bounds = L.content;

	// ── back patch (QA M-7, bio B3) ──────────────────────────────────────
	const atlas = o.atlas || createLensPatchAtlas(LENS_SECTION.tile);
	const ownsAtlas = !o.atlas;
	atlas.matrixAutoUpdate = true;
	// the same parameters as the housing: one program (Bio_ShellBackdrop)
	const patchMat = new THREE.MeshBasicMaterial({ name: 'Lens_PatchMaterial', map: atlas, color: 0xffffff, side: THREE.BackSide, fog: true });
	patchMat.userData.bio = { kind: 'backdrop', lod: 'lens-patch' };
	const half = L.openR;
	const faceGeo = patchGeometry(L.openR - 0.0005, half, L.openR);
	const sectionGeo = patchGeometry(L.openR - 0.0005, half, LENS_SECTION.capTop);
	const backSlot = new THREE.Object3D();
	backSlot.name = 'Lens_BackSlot';
	backSlot.position.set(0, 0, LENS_FACE.wallZ);
	const backPatch = new THREE.Mesh(faceGeo, patchMat);
	backPatch.name = 'Lens_BackPatch';
	backSlot.add(backPatch);

	// ── scale bar: 10 um = 30 mm at 3,000x (F-185 round 5 (h)) ──────────
	// an anchor at the bar's centre (the bar's geometry is in Lens_Rim)
	const scaleBar = new THREE.Object3D();
	scaleBar.name = 'Lens_ScaleBar';
	scaleBar.userData.mergedInto = 'Lens_Rim';
	scaleBar.position.set(0, footY, 0.0018);
	scaleBar.userData.scaleBar = L.scaleBar;
	scaleBar.userData.lengthM = L.scaleBar.m;

	group.add(rim, barrel, interior, tick, content, backSlot, scaleBar);
	group.visible = false;
	const eye = new THREE.Vector3(...CUTAWAY_LAYOUT.eye);
	let station = 2;
	let stationKey = CUTAWAY_LAYOUT.stationKeys[2];
	let lastParams = { age: 65 };
	let open = false;
	let patch = 'paving';
	const zone = {};

	function applyPatch(kind) {
		patch = kind;
		const uv = patchTileUv(PATCH_KINDS[kind]);
		atlas.offset.set(uv.offset[0], uv.offset[1]);
		atlas.repeat.set(uv.repeat[0], uv.repeat[1]);
		atlas.updateMatrix();
		const section = lensPatchMode(kind) === 'section';
		backPatch.geometry = section ? sectionGeo : faceGeo;
		backSlot.position.z = section ? LENS_SECTION.faceZ : LENS_FACE.wallZ;
		lensCellZone(kind, zone);
		content.userData.patch = kind;
		content.userData.zone = zone;
	}

	const api = {
		group,
		content,
		backSlot,
		backPatch,
		scaleBar,
		atlas,
		materials: { steel, graphite, housing, patch: patchMat },
		get station() {
			return station;
		},
		get stationKey() {
			return stationKey;
		},
		get open() {
			return open;
		},
		/** The picture shown now (a key of PATCH_KINDS). */
		get patch() {
			return patch;
		},
		/** Where the sim's cells may be for the picture shown now. */
		get zone() {
			return zone;
		},
		/** Places the lens over station i (0..4 of the open set, or a key of
		 *  xr's STATION_TABLE, e.g. 'clot') of the cutaway: yaw of the
		 *  station clamped to +/-5, elevation +3.5, D 1.40, facing E; the
		 *  tick shows when clamped (xr 4.1). Also picks the station's
		 *  picture for the last model state given (`setContent`).
		 *  Event-time, no per-frame work. */
		setStation(i, stationX = typeof i === 'string' ? STATION_TABLE[i].x : CUTAWAY_LAYOUT.stations[i]) {
			station = i;
			stationKey = typeof i === 'string' ? i : CUTAWAY_LAYOUT.stationKeys[i];
			const want = lensStationYaw(stationX);
			const yaw = Math.max(-L.yawClamp, Math.min(L.yawClamp, want));
			const y = eye.y + Math.tan(L.elevation * DEG) * L.distance;
			group.position.set(Math.sin(yaw * DEG) * L.distance, y, -Math.cos(yaw * DEG) * L.distance);
			group.lookAt(eye);
			const clamped = Math.abs(want - yaw) > 0.05;
			tick.visible = clamped;
			const sgn = want > yaw ? 1 : -1;
			tick.position.set(sgn * (L.outerR + 0.01), 0, 0.002);
			tick.rotation.set(0, 0, sgn > 0 ? 0 : Math.PI);
			applyPatch(lensPatchFor(stationKey, lastParams));
		},
		/**
		 * The picture of a station for a model state, WITHOUT moving the
		 * lens (src/core's magnifier places Lens_Root itself). Call on
		 * every lens open and on every model state change while open:
		 *   barrel.setContent(e.station, cutaway.params)
		 * `kind` overrides the choice (a key of PATCH_KINDS or a sim name of
		 * LENS_PATCH_ALIAS).
		 * @returns {object} the cell zone (`lensCellZone`) for the sim
		 */
		setContent(key, params, kind) {
			if (key) stationKey = key;
			if (params) lastParams = params;
			const k = kind && LENS_PATCH_ALIAS[kind] ? LENS_PATCH_ALIAS[kind] : kind;
			applyPatch(k && PATCH_KINDS[k] !== undefined ? k : lensPatchFor(stationKey, lastParams));
			return zone;
		},
		/** Shown or hidden at once (a cut in place). */
		setOpen(on) {
			open = !!on;
			group.visible = open;
		},
		/** UI-124's 0.2 s ramp as a visibility cut at t >= 0.5 (render 4.4).
		 *  `opening` true for open, false for close. */
		setReveal(t, opening = true) {
			api.setOpen(opening ? t >= 0.5 : t < 0.5);
		},
		stats() {
			const tri = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;
			return {
				triangles: tri(rimGeo) + tri(barrelGeo) + tri(interior.geometry) + tri(backPatch.geometry) + (tick.visible ? tri(tickGeo) : 0),
				draws: 4 + (tick.visible ? 1 : 0),
				magnification: L.magnification,
				patch,
				scaleBarM: L.scaleBar.m,
				section: { capUm: LENS_SECTION.capUm, capM: +LENS_SECTION.capM.toFixed(4), capTop: LENS_SECTION.capTop, coreTop: +LENS_SECTION.coreTop.toFixed(4), faceZ: LENS_SECTION.faceZ },
				atlasMiB: +(atlas.userData.bytes / 1048576).toFixed(2),
				programs: ['MeshStandardMaterial (plain std: rim with the scale bar, barrel)', 'MeshBasicMaterial + map BackSide (Bio_ShellBackdrop key: housing, back patch)'],
			};
		},
		dispose() {
			for (const g of [rimGeo, barrelGeo, interior.geometry, tickGeo, faceGeo, sectionGeo]) g.dispose();
			for (const m of [steel, graphite, housing, patchMat]) m.dispose();
			tex.dispose();
			if (ownsAtlas) atlas.dispose();
		},
	};
	group.userData.setReveal = api.setReveal;
	api.setStation(2);
	return api;
}

/**
 * The lens's own cell materials (render 4.1 item 9): the EXISTING cell
 * programs, uniforms only. Depth tint of K.4.2 item 2: cells deeper in the
 * barrel (1.42 -> 1.52 m from E) move towards Blood Haze by up to 50 %
 * through the depth reddening (in the section slab, z >= -0.04, at most
 * 10 %: bio B3). Never `material.clone()` a bio material (the clone would
 * stop following the shared light and head values). src/sim applies its
 * flow motion and lanes (lens lane group).
 */
export function createLensCellMaterials(o = {}) {
	const redden = [1.42, 1.52, 0.5];
	const inert = [-1, -2];
	const haze = new THREE.Color().setHex(PALETTE.bloodHaze, THREE.SRGBColorSpace);
	const make = (kind, lod, extra = {}) => {
		const m = createCellMaterial({ kind, lod, nearFade: true, nearFadeRange: inert, redden, ...extra });
		m.uniforms.uReddenColor.value.copy(haze);
		m.userData.exaggeration = ['other-magnification', 'thinned', 'time-scale'];
		return m;
	};
	return {
		rbcFull: make('rbc', 'full'),
		rbcLow: make('rbc', 'low'),
		platelet: make('platelet', 'detailed'),
		leuko: make('leuko', 'detailed', { ruffle: o.ruffle }),
	};
}
