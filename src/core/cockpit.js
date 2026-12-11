/**
 * @file Cockpit rest frame (owner: xr-interaction-engineer; look:
 * cell-lookdev-artist, docs/art/ART_BIBLE.md D.14).
 *
 * The cockpit is the student's rest frame: fixed in the seat frame, never
 * moving (RC-01), opaque across the whole lower edge and both lower
 * corners (RC-04), and nothing on it is read or pressed (UI-42). Built to
 * ART_BIBLE D.14 and the zones of docs/agent/UI_RULES.md:
 *
 *   - Sill (`Cockpit_Console` > `Cockpit_Sill`, `Cockpit_SillRim`): a low
 *     ring round the seat, inner face 0.61 m from the eye axis; its top
 *     stays below elevation -27.8 degrees seen from E all round (UI-43:
 *     below -25, under the control bar inside the forward 60 degrees).
 *   - Far cheeks (`Cockpit_Frame` > `Cockpit_Frame_Cheeks`): the raised
 *     sides of the hull, inner face 1.10 m and outer face 1.15 m from the
 *     eye axis, from yaw 32 on each side round the back; their top rises
 *     to elevation -10 (0.99 m above the wall) and drops behind the seat
 *     where the ridge is lower. Preferred form of D.14 (not near
 *     shoulders): they shift only 0.6 degree against the shell when the
 *     head moves 0.15 m.
 *   - Back hoop (`Cockpit_Frame_Hoop`): a slender arch 0.35 m behind the
 *     eye from cheek to cheek, carrying the lamp (`Cockpit_Lamp`).
 *   - Floor (`Cockpit_Floor`): on the TRACKED floor (UI-15); placement
 *     (src/core/placement.js) sets its height. The hull walls reach 0.60 m
 *     below the wall plane, so a floor anywhere in the accepted eye-height
 *     range never shows a gap (the skirt is never in view).
 *   - Scale rod (`Cockpit_ScaleRod`): 1 m graduated rod without text,
 *     along the stream on the right, fixed through the right cheek and
 *     reaching 1 m out over the wall; hidden until the lesson shows it.
 *
 * Every vertex of the hull lies at or below the ridge H(s, a) of S1 E.7
 * (assertion A-09; `checkRidge` in src/core/layout.js). Instruments on the
 * UI shell (dial, monitor) are not hull parts: they carry
 * `userData.uiShell = true` and are added by their own modules.
 *
 * Draw calls: one mesh per material per part group (graphite, steel, cyan,
 * lamp): 7 meshes in all, inside the 8 of ART_BIBLE D.14 item 5.
 *
 * Names are part of the contract (audits and callouts look them up):
 *   Cockpit_Root, Cockpit_Floor, Cockpit_Frame, Cockpit_Console,
 *   Cockpit_Lamp, Cockpit_ScaleRod
 */
import * as THREE from 'three';

import { EYE_Y, ridgeHeight } from './layout.js';
import { COCKPIT_DIMENSIONS as DIM } from './cockpit-volume.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const DEG = Math.PI / 180;

/** ART_BIBLE C.3 palette. */
export const COCKPIT_COLORS = {
	graphite: 0x2b3138,
	steel: 0x59636e,
	cyan: 0x62d6e8,
};

/** Dimensions: one source, src/core/cockpit-volume.js (pure JS, so the
 *  shell generator of src/bio can use the same numbers). The sill rim top
 *  (0.865 m) is at elevation -27.8 degrees from E, and still under the
 *  control bar's lower edge from an eye that has sunk 0.10 m after
 *  placement (UI_RULES J.10 ruling 4). */
const SKIRT_BOTTOM = DIM.skirtBottom;
const SILL_INNER_R = DIM.sillInnerR;
const SILL_RIM_R = DIM.sillRimR;
const SILL_RIM_TUBE = DIM.sillRimTube;
const SILL_RIM_Y = DIM.sillRimY;
const SILL_OUTER_FOOT_R = DIM.sillOuterFootR;
const CHEEK_INNER_R = DIM.cheekInnerR;
const CHEEK_OUTER_R = DIM.cheekOuterR;
const CHEEK_YAW_START = DIM.cheekYawStart;
const CHEEK_TOP = DIM.cheekTop;
/** Margin kept under the ridge where the ridge limits the cheek top. */
const RIDGE_MARGIN = 0.06;

/** Back hoop: plane 0.35 m behind E, peak 0.60 m over the eye. */
const HOOP_Z = 0.35;
const HOOP_PEAK_Y = 1.8;
const HOOP_TUBE = 0.015;

const FLOOR_RADIUS = DIM.floorRadius;

/** Point at (yaw, r) in the seat frame, horizontally round the eye axis. */
function xz(yawDeg, r) {
	return [r * Math.sin(yawDeg * DEG), -r * Math.cos(yawDeg * DEG)];
}

/**
 * Vertical arc wall between yaw0 and yaw1 at radius r, from `bottom` to
 * topFn(yaw); normals face the eye axis (`inward`) or away from it.
 */
function arcWall(r, yaw0, yaw1, segs, bottom, topFn, inward) {
	const pos = [];
	const nor = [];
	const uv = [];
	const idx = [];
	for (let i = 0; i <= segs; i++) {
		const yaw = yaw0 + ((yaw1 - yaw0) * i) / segs;
		const [x, z] = xz(yaw, r);
		const nx = (inward ? -1 : 1) * Math.sin(yaw * DEG);
		const nz = (inward ? 1 : -1) * Math.cos(yaw * DEG);
		pos.push(x, bottom, z, x, topFn(yaw), z);
		nor.push(nx, 0, nz, nx, 0, nz);
		uv.push(i / segs, 0, i / segs, 1);
	}
	for (let i = 0; i < segs; i++) {
		const a = 2 * i;
		if (inward) idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
		else idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
	}
	return indexed(pos, nor, uv, idx);
}

/** Horizontal band between radii r0 and r1 at height yFn(yaw), facing up. */
function arcCap(r0, r1, yaw0, yaw1, segs, yFn) {
	const pos = [];
	const nor = [];
	const uv = [];
	const idx = [];
	for (let i = 0; i <= segs; i++) {
		const yaw = yaw0 + ((yaw1 - yaw0) * i) / segs;
		const y = yFn(yaw);
		const [x0, z0] = xz(yaw, r0);
		const [x1, z1] = xz(yaw, r1);
		pos.push(x0, y, z0, x1, y, z1);
		nor.push(0, 1, 0, 0, 1, 0);
		uv.push(i / segs, 0, i / segs, 1);
	}
	for (let i = 0; i < segs; i++) {
		const a = 2 * i;
		idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
	}
	return indexed(pos, nor, uv, idx);
}

/** Flat quad from four corners (counter-clockwise seen from the front). */
function quad(p0, p1, p2, p3) {
	const e1 = new THREE.Vector3().fromArray(p1).sub(new THREE.Vector3().fromArray(p0));
	const e2 = new THREE.Vector3().fromArray(p3).sub(new THREE.Vector3().fromArray(p0));
	const n = e1.cross(e2).normalize();
	return indexed(
		[...p0, ...p1, ...p2, ...p3],
		[n.x, n.y, n.z, n.x, n.y, n.z, n.x, n.y, n.z, n.x, n.y, n.z],
		[0, 0, 1, 0, 1, 1, 0, 1],
		[0, 1, 2, 0, 2, 3],
	);
}

function indexed(pos, nor, uv, idx) {
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
	g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
	g.setIndex(idx);
	return g;
}

/** Merges indexed parts that share position / normal / uv (one draw). */
function merge(list) {
	for (const g of list)
		for (const name of Object.keys(g.attributes))
			if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
	const merged = mergeGeometries(list);
	for (const g of list) g.dispose();
	return merged;
}

/** Cheek top at a yaw: 0.99 m, lowered where the ridge is lower (behind). */
function cheekTop(yawAbs) {
	let top = CHEEK_TOP;
	for (const r of [CHEEK_INNER_R, CHEEK_OUTER_R]) {
		const [x, z] = xz(yawAbs, r);
		top = Math.min(top, ridgeHeight(x, z) - RIDGE_MARGIN);
	}
	return top;
}

/**
 * The rest frame is never fogged and never mixed (ART_BIBLE B.2; UI-08:
 * the world fade leaves the cockpit; UI-20: the calm glass leaves it): the
 * world fade and the calm glass live in the fog code, so every cockpit
 * material carries `fog: false` (audit `rest-frame-not-mixed`).
 */
function makeMaterials() {
	const graphite = new THREE.MeshStandardMaterial({
		color: COCKPIT_COLORS.graphite,
		roughness: 0.88,
		metalness: 0.05,
		fog: false,
	});
	graphite.name = 'Cockpit_GraphiteMaterial';
	const steel = new THREE.MeshStandardMaterial({
		color: COCKPIT_COLORS.steel,
		roughness: 0.45,
		metalness: 0.35,
		fog: false,
	});
	steel.name = 'Cockpit_SteelMaterial';
	const cyan = new THREE.MeshBasicMaterial({ color: COCKPIT_COLORS.cyan, fog: false });
	cyan.name = 'Cockpit_CyanMaterial';
	cyan.toneMapped = false;
	const lamp = new THREE.MeshBasicMaterial({ color: 0xf2efe6, fog: false });
	lamp.name = 'Cockpit_LampMaterial';
	return { graphite, steel, cyan, lamp };
}

function buildSill(m) {
	const group = new THREE.Group();
	group.name = 'Cockpit_Console';
	const inner = arcWall(SILL_INNER_R, -180, 180, 96, SKIRT_BOTTOM, () => SILL_RIM_Y, true);
	// Outer face: from the rim down and out to the wall (never seen from E:
	// the rim hides it); closes the hull for the outside views.
	const outerSegs = 96;
	const pos = [];
	const nor = [];
	const uv = [];
	const idx = [];
	const rTop = SILL_RIM_R + SILL_RIM_TUBE;
	const slopeLen = Math.hypot(SILL_OUTER_FOOT_R - rTop, SILL_RIM_Y - SKIRT_BOTTOM);
	const ny = (SILL_OUTER_FOOT_R - rTop) / slopeLen;
	const nr = (SILL_RIM_Y - SKIRT_BOTTOM) / slopeLen;
	for (let i = 0; i <= outerSegs; i++) {
		const yaw = -180 + (360 * i) / outerSegs;
		const [x0, z0] = xz(yaw, rTop);
		const [x1, z1] = xz(yaw, SILL_OUTER_FOOT_R);
		const sx = Math.sin(yaw * DEG);
		const sz = -Math.cos(yaw * DEG);
		pos.push(x0, SILL_RIM_Y, z0, x1, SKIRT_BOTTOM, z1);
		nor.push(sx * nr, ny, sz * nr, sx * nr, ny, sz * nr);
		uv.push(i / outerSegs, 1, i / outerSegs, 0);
	}
	for (let i = 0; i < outerSegs; i++) {
		const a = 2 * i;
		idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
	}
	const outer = indexed(pos, nor, uv, idx);
	const sill = new THREE.Mesh(merge([inner, outer]), m.graphite);
	sill.name = 'Cockpit_Sill';
	const rim = new THREE.Mesh(
		new THREE.TorusGeometry(SILL_RIM_R, SILL_RIM_TUBE, 10, 128),
		m.steel,
	);
	rim.geometry.rotateX(-Math.PI / 2);
	rim.geometry.translate(0, SILL_RIM_Y, 0);
	rim.name = 'Cockpit_SillRim';
	group.add(sill, rim);
	return group;
}

function hoopPoint(t) {
	// t in [-1, 1] from the left cheek to the right one: a half ellipse.
	const xEnd = Math.sqrt(CHEEK_INNER_R * CHEEK_INNER_R - HOOP_Z * HOOP_Z) + 0.02;
	const x = t * xEnd;
	const yaw = (Math.atan2(Math.abs(x), -HOOP_Z) * 180) / Math.PI;
	const base = cheekTop(yaw);
	const y = base + (HOOP_PEAK_Y - base) * Math.sqrt(Math.max(0, 1 - t * t));
	return new THREE.Vector3(x, y, HOOP_Z);
}

function buildFrame(m) {
	const group = new THREE.Group();
	group.name = 'Cockpit_Frame';
	const parts = [];
	const steelParts = [];
	for (const side of [1, -1]) {
		const y0 = side > 0 ? CHEEK_YAW_START : -180;
		const y1 = side > 0 ? 180 : -CHEEK_YAW_START;
		const top = (yaw) => cheekTop(Math.abs(yaw));
		const segs = 72;
		parts.push(
			arcWall(CHEEK_INNER_R, y0, y1, segs, SKIRT_BOTTOM, top, true),
			arcWall(CHEEK_OUTER_R, y0, y1, segs, SKIRT_BOTTOM, top, false),
		);
		// The front end face of the cheek (seen edge-on from E).
		const yawEnd = side * CHEEK_YAW_START;
		const [ix, iz] = xz(yawEnd, CHEEK_INNER_R);
		const [ox, oz] = xz(yawEnd, CHEEK_OUTER_R);
		const t = top(yawEnd);
		parts.push(
			side > 0
				? quad([ix, SKIRT_BOTTOM, iz], [ox, SKIRT_BOTTOM, oz], [ox, t, oz], [ix, t, iz])
				: quad([ox, SKIRT_BOTTOM, oz], [ix, SKIRT_BOTTOM, iz], [ix, t, iz], [ox, t, oz]),
		);
		// Steel cap along the top of the cheek.
		steelParts.push(
			arcCap(CHEEK_INNER_R - 0.008, CHEEK_OUTER_R + 0.008, y0, y1, segs, (yaw) => top(yaw) + 0.004),
		);
	}
	const cheeks = new THREE.Mesh(merge(parts), m.graphite);
	cheeks.name = 'Cockpit_Frame_Cheeks';

	const curve = new THREE.CatmullRomCurve3(
		Array.from({ length: 25 }, (_, i) => hoopPoint(-1 + (2 * i) / 24)),
	);
	steelParts.push(new THREE.TubeGeometry(curve, 64, HOOP_TUBE, 8, false));
	const steel = new THREE.Mesh(merge(steelParts), m.steel);
	steel.name = 'Cockpit_Frame_Hoop';
	group.add(cheeks, steel);
	return group;
}

function buildLamp(m) {
	const group = new THREE.Group();
	group.name = 'Cockpit_Lamp';
	const peak = hoopPoint(0);
	// Hangs under the hoop behind the head; the lens faces forward and
	// down, away from the student's eyes (normal (0, -0.56, -0.83)).
	const tilt = 0.6;
	const normal = new THREE.Vector3(0, -Math.sin(tilt), -Math.cos(tilt));
	const centre = new THREE.Vector3(peak.x, peak.y - 0.05, peak.z);
	const housing = new THREE.CylinderGeometry(0.05, 0.065, 0.06, 20);
	housing.rotateX(Math.PI / 2 - tilt);
	housing.translate(centre.x, centre.y, centre.z);
	const body = new THREE.Mesh(housing, m.steel);
	body.name = 'Cockpit_Lamp_Housing';
	const lens = new THREE.Mesh(new THREE.CircleGeometry(0.045, 20), m.lamp);
	lens.name = 'Cockpit_Lamp_Lens';
	lens.position.copy(centre).addScaledVector(normal, 0.031);
	lens.rotation.x = Math.PI - tilt;
	group.add(body, lens);
	return group;
}

/**
 * Scale rod (SCENES S0-06 last mark, ART_BIBLE D.14): a rod along the
 * stream (+X) on the right, at the cheek-top line 0.02 m under the top.
 * It is fixed THROUGH the right cheek: it starts inside the hull (in the
 * deck well, yaw 34, seen from E against the cheek's inner face), passes
 * through the cheek wall about 6 degrees behind its front end, and reaches
 * 1 m out over the wall from the cheek's outer face; the 1 m is graduated
 * every 0.1 m with cyan rings (0, 0.5 and 1 m bigger), no characters
 * (UI-42, SCENES I.4). (Until T-005 step 3 the rod started at the cheek's
 * front corner and ran outside the cheek, so it seemed to poke out of the
 * corner and lie on top of the cheek.)
 *
 * Along the stream is the one direction in which a 1 m reach stays under
 * the ridge (A-09): across the stream the ridge falls to the wall within
 * 2 m. At a = 0.86 m and s up to 1.8 m the ridge is >= 1.27 m high, the
 * rod's top 0.98 m (margin >= 0.29 m; `checkRidge`). Its yaw from E is 34
 * to 64 degrees, outside the instrument slot (yaw 22-30, RU-11 gap >= 1).
 */
export const SCALE_ROD = Object.freeze({
	z: -0.86,
	startYawDeg: 34,
	length: 1.0,
});

function buildScaleRod(m) {
	const group = new THREE.Group();
	group.name = 'Cockpit_ScaleRod';
	const z0 = SCALE_ROD.z;
	const xStart = -z0 * Math.tan(SCALE_ROD.startYawDeg * DEG);
	// Zero mark on the cheek's outer face; the steel cap overhangs it 8 mm.
	const xZero = Math.sqrt((CHEEK_OUTER_R + 0.008) ** 2 - z0 * z0);
	const xEnd = xZero + SCALE_ROD.length;
	const yawZero = Math.atan2(xZero, -z0) / DEG;
	const y = cheekTop(yawZero) - 0.02;
	const rod = new THREE.CylinderGeometry(0.006, 0.006, xEnd + 0.004 - xStart, 10);
	rod.rotateZ(Math.PI / 2);
	rod.translate((xStart + xEnd + 0.004) / 2, y, z0);
	const body = new THREE.Mesh(rod, m.steel);
	body.name = 'Cockpit_ScaleRod_Body';
	const ticks = [];
	for (let i = 0; i <= 10; i++) {
		const big = i === 0 || i === 5 || i === 10;
		const t = new THREE.CylinderGeometry(big ? 0.012 : 0.009, big ? 0.012 : 0.009, big ? 0.008 : 0.005, 12);
		t.rotateZ(Math.PI / 2);
		t.translate(xZero + (i * SCALE_ROD.length) / 10, y, z0);
		ticks.push(t);
	}
	const marks = new THREE.Mesh(merge(ticks), m.cyan);
	marks.name = 'Cockpit_ScaleRod_Marks';
	group.add(body, marks);
	group.userData.zeroMarkX = xZero;
	group.visible = false;
	return group;
}

/**
 * @returns {THREE.Group} `Cockpit_Root`, at the seat-frame origin. Its own
 *   transform is never written after creation (UI-01); placement moves the
 *   `Player` rig instead and sets the floor height through `setFloorHeight`.
 */
export function createCockpit() {
	const root = new THREE.Group();
	root.name = 'Cockpit_Root';
	const m = makeMaterials();

	const floor = new THREE.Mesh(
		new THREE.CylinderGeometry(FLOOR_RADIUS, FLOOR_RADIUS, 0.03, 64),
		m.graphite,
	);
	floor.geometry.translate(0, -0.015, 0);
	floor.name = 'Cockpit_Floor';
	root.add(floor);

	root.add(buildSill(m), buildFrame(m), buildLamp(m), buildScaleRod(m));
	root.userData.eyeY = EYE_Y;
	return root;
}

/**
 * Floor height in the seat frame (the tracked floor: E.y minus the real
 * eye height, clamped to the skirt). Called ONLY by src/core/placement.js,
 * under the full fade (UI-01).
 */
export function setFloorHeight(root, y) {
	const floor = root.getObjectByName('Cockpit_Floor');
	if (!floor) return;
	floor.position.y = Math.max(SKIRT_BOTTOM + 0.02, Math.min(0.2, y));
	floor.updateMatrixWorld(true);
}

/**
 * Route V (UI-149, J.20 ruling 2; J.22 ruling 4): the cockpit parts drawn
 * WITH the pod hull in the ride (L4), by the pod's form (src/bio/pod.js
 * POD_FORMS, `Pod_Hull.userData.podForm`). The panorama pod (D-054 (3),
 * V4-DESIGN-SPEC 3.2) brings its own level sill ring at -27.8 and has no
 * hoop: the graphite console ring (seen over the pod's sill as a dark hump)
 * and the lamp (it hangs from the hidden hoop) are not drawn with it. The
 * fallbacks (window, classic) keep both, as before.
 */
const POD_COCKPIT_PARTS = Object.freeze({
	panorama: Object.freeze([]),
	window: Object.freeze(['Cockpit_Console', 'Cockpit_Lamp']),
	classic: Object.freeze(['Cockpit_Console', 'Cockpit_Lamp']),
});
export function podCockpitParts(root, podForm) {
	const names = POD_COCKPIT_PARTS[podForm] || POD_COCKPIT_PARTS.classic;
	return names.map((n) => root.getObjectByName(n)).filter(Boolean);
}

/** Show or hide the scale rod (S0-06 last mark; lesson decides when). */
export function setScaleRodVisible(root, visible) {
	const rod = root.getObjectByName('Cockpit_ScaleRod');
	if (rod) rod.visible = visible;
}
