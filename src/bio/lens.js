/**
 * @file The magnifier lens, barrel form (owner: cell-lookdev-artist).
 * ART_BIBLE K.4 (rev 3); D-021 (2), D-026 (barrel lens drawn in the normal
 * eye passes: NO render target, NO stencil, NO clipping plane); xr layout
 * 4.1, UI-124; F-185 (g), bio C-3 (the lens states its OWN computed
 * magnification, slow-motion factor, 1/N and a scale bar).
 *
 * The frame only, with hooks for its content: a round loupe rim (Satin
 * Steel with a slight bevel; plain std key), a short closed barrel behind
 * it (graphite outside, plain std key; inside the Blood Haze -> Lens Deep
 * housing on the `Bio_ShellBackdrop` key: MeshBasicMaterial + map,
 * BackSide, fogged), nothing in front of the rim plane (no glass). The
 * content (a back patch at cell scale and the miniature flow of src/sim)
 * goes into `Lens_Content`: real geometry inside the barrel volume, lit by
 * the room's light (K.4.2). Reveal: a visibility CUT in place at t >= 0.5
 * of UI-124's 0.2 s ramp (render 4.4: never an opacity fade).
 *
 * Names: Lens_Root (group, faces E), Lens_Rim, Lens_Barrel, Lens_Interior,
 * Lens_Tick (shown when the station is clamped), Lens_Content (group:
 * origin at the opening centre, -Z into the barrel), Lens_BackSlot
 * (anchor for the back patch), Lens_ScaleBar (anchor under the rim).
 * Exaggeration hook: Lens_Root 'other-magnification' (X-27) with
 * `userData.magnification` = LENS.magnification.
 */
import * as THREE from 'three';

import { PALETTE, U01_PALETTE } from './palette.js';
import { CUTAWAY_LAYOUT } from './cutaway.js';
import { STATION_TABLE } from '../core/room-stations.js';
import { createCellMaterial } from './cell-material.js';

const DEG = Math.PI / 180;

/** Size and place (xr 4.1, UI-124) and the computed magnification. */
export const LENS = (() => {
	const distance = 1.4;
	const outerR = distance * Math.tan(6 * DEG); // 12 degrees outer
	const openR = distance * Math.tan(5.5 * DEG); // 11 degrees picture
	// drawn red cell 23 mm (0.9 degree, 14 px) -> about 3,000x, computed
	// and rounded to two significant figures (K.4.4)
	const drawnRedCell = 0.023;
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
		magnification,
		/** cell geometry of src/bio is at 20,000x: scale for the lens */
		cellScale: magnification / 20000,
		/** drawn length of a 10 um scale bar */
		scaleBar: Object.freeze({ um: 10, m: magnification * 10e-6 }),
		/** content volume inside the barrel (lens frame): radius, near, far */
		content: Object.freeze({ radius: openR - 0.006, near: -0.006, far: -0.104 }),
	});
})();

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
 * The barrel lens frame. Opens over a station of the cutaway.
 * @returns {{ group, content, backSlot, scaleBar, setStation, setOpen,
 *   setReveal, stats }}
 */
export function createBarrelLens() {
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
	const rimGeo = new THREE.LatheGeometry(prof, 64);
	rimGeo.rotateX(Math.PI / 2);
	const rim = new THREE.Mesh(rimGeo, steel);
	rim.name = 'Lens_Rim';
	// barrel: the graphite outer tube and its back
	const barrelGeo = new THREE.LatheGeometry(
		[
			[L.outerR - 0.002, -0.006],
			[L.outerR - 0.004, -L.depth],
			[L.openR, -L.depth - 0.004],
			[0.001, -L.depth - 0.004],
		].map(([r, z]) => new THREE.Vector2(r, z)),
		48,
	);
	barrelGeo.rotateX(Math.PI / 2);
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
	const backSlot = new THREE.Object3D();
	backSlot.name = 'Lens_BackSlot';
	backSlot.position.set(0, 0, L.content.far);
	const scaleBar = new THREE.Object3D();
	scaleBar.name = 'Lens_ScaleBar';
	scaleBar.position.set(0, -L.outerR - 0.012, 0.004);
	scaleBar.userData.scaleBar = L.scaleBar;
	group.add(rim, barrel, interior, tick, content, backSlot, scaleBar);
	group.visible = false;
	const eye = new THREE.Vector3(...CUTAWAY_LAYOUT.eye);
	let station = 2;
	let open = false;
	const api = {
		group,
		content,
		backSlot,
		scaleBar,
		materials: { steel, graphite, housing },
		get station() {
			return station;
		},
		get open() {
			return open;
		},
		/** Places the lens over station i (0..4 of the open set, or a key of
		 *  xr's STATION_TABLE, e.g. 'clot') of the cutaway: yaw of the
		 *  station clamped to +/-5, elevation +3.5, D 1.40, facing E; the
		 *  tick shows when clamped (xr 4.1). Event-time, no per-frame work. */
		setStation(i, stationX = typeof i === 'string' ? STATION_TABLE[i].x : CUTAWAY_LAYOUT.stations[i]) {
			station = i;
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
				triangles: tri(rimGeo) + tri(barrelGeo) + tri(interior.geometry) + (tick.visible ? tri(tickGeo) : 0),
				draws: 3 + (tick.visible ? 1 : 0),
				magnification: L.magnification,
				programs: ['MeshStandardMaterial (plain std: rim, barrel)', 'MeshBasicMaterial + map BackSide (Bio_ShellBackdrop key)'],
			};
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
 * through the depth reddening. Never `material.clone()` a bio material
 * (the clone would stop following the shared light and head values).
 * src/sim applies its flow motion and lanes (lens lane group).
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
