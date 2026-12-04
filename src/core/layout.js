/**
 * @file Seat-frame layout: the design eye, the UI shell, the zones of
 * docs/agent/UI_RULES.md (Definitions, "Layout zones") and the flow hull
 * ridge of docs/research/S1-kinematic-flow-model.md E.7
 * (owner: xr-interaction-engineer).
 *
 * Coordinates are the SEAT FRAME: the design eye E sits at (0, 1.20, 0),
 * seat-forward is -Z, +X is the student's right, and in the artery scenes
 * the wall surface is the plane y = 0 (UI-15: E is 1.20 m above the wall).
 * The flow runs along X (seat-forward is 90 degrees from the flow axis).
 *
 * Angles: yaw 0 = seat-forward, POSITIVE yaw = to the right; elevation 0 =
 * horizontal, negative = below the eye line. All in degrees.
 *
 * Nothing here allocates per frame; the helpers that build objects are for
 * set-up only.
 */
import * as THREE from 'three';

import { HULL, LUMEN_R } from '../sim/params.js';
import { hullHeight } from '../sim/flow.js';

/** Design eye height above the seat-frame floor and above the wall (UI-15). */
export const EYE_Y = 1.2;
/** Radius of the UI shell round E (Definitions). */
export const SHELL_RADIUS = 1.25;
/** Second shell for one large still screen (UI-41). */
export const SHELL_RADIUS_FAR = 1.75;

const DEG = Math.PI / 180;

/**
 * Zones of UI_RULES (Definitions table). yaw / elev are [min, max] in
 * degrees; `mirror: true` means the zone exists on the side named by the
 * caller (control slot = writing-hand side; read-out slot and monitor = the
 * other side). The zone table is the single source of these numbers in code.
 */
export const ZONES = {
	W: { name: 'world window', yaw: [-21, 21], elev: [-3, 17] },
	WT: { name: 'wall target', yaw: [-21, 21], elev: [-12.5, -5.5] },
	P_UPPER: { name: 'caption, wall-work', yaw: [-21, 21], elev: [-4.5, 4.5] },
	P_CAPTION: { name: 'caption', yaw: [-21, 21], elev: [-12.5, -3.5] },
	P_FULL: { name: 'full panel', yaw: [-21, 21], elev: [-12.5, 9.5] },
	S: { name: 'instrument slot', yaw: [22, 30], elev: [-12.5, -3.5], mirror: true },
	M: { name: 'monitor', yaw: [22, 30], elev: [-2.5, 6], mirror: true },
	L: { name: 'label strip', yaw: [-21, 21], elev: [-18, -13.5] },
	F: { name: 'progress flank', yaw: [22, 30], elev: [-18, -13.5] },
	C: { name: 'control bar', yaw: [-24, 24], elev: [-23.75, -19.25] },
	C_TEACHER: { name: 'teacher mark', yaw: [-28.5, -25.5], elev: [-23, -20] },
	// J.12 ruling 2: the TAP TAB of a hold step, on the CONTROL side above
	// the control slot (1 degree gap). On that side zone M is empty (the
	// monitor stands on the read-out side), so the tab never meets it.
	ST: { name: 'tap tab', yaw: [22, 30], elev: [-2.5, 1.5], mirror: true },
};

/** Zone yaw range on one side: side = +1 (right) or -1 (left). */
export function zoneYaw(zone, side = 1) {
	const [a, b] = zone.yaw;
	if (!zone.mirror || side > 0) return [a, b];
	return [-b, -a];
}

/** Centre (yaw, elev) of a zone, on `side` for mirrored zones. */
export function zoneCentre(zone, side = 1) {
	const [y0, y1] = zoneYaw(zone, side);
	return { yaw: (y0 + y1) / 2, elev: (zone.elev[0] + zone.elev[1]) / 2 };
}

/**
 * Point on a sphere of radius r round E at (yaw, elev), written into `out`.
 */
export function shellPoint(yawDeg, elevDeg, r = SHELL_RADIUS, out = new THREE.Vector3()) {
	const yaw = yawDeg * DEG;
	const el = elevDeg * DEG;
	return out.set(
		r * Math.cos(el) * Math.sin(yaw),
		EYE_Y + r * Math.sin(el),
		-r * Math.cos(el) * Math.cos(yaw),
	);
}

/**
 * Places a flat quad (local XY plane, normal +Z) on the shell at (yaw,
 * elev) so that its normal points at E (UI-41: within 5 degrees).
 */
export function placeOnShell(object, yawDeg, elevDeg, r = SHELL_RADIUS) {
	shellPoint(yawDeg, elevDeg, r, object.position);
	object.rotation.set(elevDeg * DEG, -yawDeg * DEG, 0, 'YXZ');
	return object;
}

/** Width of a flat quad facing E at distance r that spans `deg` degrees. */
export function spanMetres(deg, r = SHELL_RADIUS) {
	return 2 * r * Math.tan((deg * DEG) / 2);
}

/** Angular (yaw, elev) of a world point seen from E. */
export function angleOf(point, out = { yaw: 0, elev: 0 }) {
	const dx = point.x;
	const dy = point.y - EYE_Y;
	const dz = point.z;
	out.yaw = Math.atan2(dx, -dz) / DEG;
	out.elev = Math.atan2(dy, Math.hypot(dx, dz)) / DEG;
	return out;
}

/**
 * Angular rectangle of a plane mesh (PlaneGeometry or any geometry with a
 * bounding box in its local XY plane), from E: { yaw: [min, max], elev:
 * [min, max] } sampled at the four corners and the edge midpoints.
 * Set-up and reports only (allocates).
 */
export function angularRect(mesh, rect = null) {
	mesh.updateWorldMatrix(true, false);
	let x0;
	let x1;
	let y0;
	let y1;
	if (rect) {
		x0 = rect.x - rect.w / 2;
		x1 = rect.x + rect.w / 2;
		y0 = rect.y - rect.h / 2;
		y1 = rect.y + rect.h / 2;
	} else {
		const g = mesh.geometry;
		if (!g.boundingBox) g.computeBoundingBox();
		x0 = g.boundingBox.min.x;
		x1 = g.boundingBox.max.x;
		y0 = g.boundingBox.min.y;
		y1 = g.boundingBox.max.y;
	}
	const out = { yaw: [Infinity, -Infinity], elev: [Infinity, -Infinity] };
	const p = new THREE.Vector3();
	const a = { yaw: 0, elev: 0 };
	for (const fx of [0, 0.5, 1]) {
		for (const fy of [0, 0.5, 1]) {
			p.set(x0 + (x1 - x0) * fx, y0 + (y1 - y0) * fy, 0);
			mesh.localToWorld(p);
			angleOf(p, a);
			out.yaw[0] = Math.min(out.yaw[0], a.yaw);
			out.yaw[1] = Math.max(out.yaw[1], a.yaw);
			out.elev[0] = Math.min(out.elev[0], a.elev);
			out.elev[1] = Math.max(out.elev[1], a.elev);
		}
	}
	return out;
}

/** True if angular rect `r` lies inside the zone (tolerance in degrees). */
export function rectInZone(r, zone, side = 1, tolerance = 0.25) {
	const [y0, y1] = zoneYaw(zone, side);
	return (
		r.yaw[0] >= y0 - tolerance &&
		r.yaw[1] <= y1 + tolerance &&
		r.elev[0] >= zone.elev[0] - tolerance &&
		r.elev[1] <= zone.elev[1] + tolerance
	);
}

// ── Flow hull ridge (S1 E.7) ────────────────────────────────────────────

/** Top of the ridge above the wall: y_eye + keep-out radius 0.75 m. */
export const RIDGE_H0 = HULL.h0;

/**
 * Ridge height H(s, a) above the wall (S1 E.7): THE one function,
 * `hullHeight` of src/sim/flow.js. s = distance along the stream (seat
 * frame X), a = distance across it (seat frame Z).
 */
export const ridgeHeight = hullHeight;

/**
 * Ridge check (assertion A-09 of S1 E.7): every vertex of every visible
 * mesh under `root`, in seat-frame coordinates, lies at or below H(s, a).
 * Objects with `userData.uiShell` (instruments on the UI shell, which are
 * not hull parts) are skipped and listed. `wallY` = height of the wall in
 * the seat frame (0 when E is at its design height).
 * @returns {{ pass: boolean, vertices: number, worstMarginM: number,
 *   worst: string, over: string[], skipped: string[] }}
 */
export function checkRidge(root, wallY = 0) {
	root.updateWorldMatrix(true, true);
	const v = new THREE.Vector3();
	let vertices = 0;
	let worst = Infinity;
	let worstName = '';
	const over = new Set();
	const skipped = [];
	root.traverse((obj) => {
		if (obj.userData && obj.userData.uiShell) {
			skipped.push(obj.name);
			return;
		}
		for (let o = obj; o; o = o.parent) {
			if (o.userData && o.userData.uiShell) return;
			if (o === root) break;
		}
		if (!obj.isMesh || !obj.geometry) return;
		const pos = obj.geometry.attributes.position;
		for (let i = 0; i < pos.count; i++) {
			v.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
			const margin = ridgeHeight(v.x, v.z) - (v.y - wallY);
			vertices++;
			if (margin < worst) {
				worst = margin;
				worstName = `${obj.name} at (${v.x.toFixed(2)}, ${v.y.toFixed(2)}, ${v.z.toFixed(2)})`;
			}
			if (margin < -1e-4) over.add(obj.name);
		}
	});
	return {
		pass: over.size === 0,
		vertices,
		worstMarginM: Math.round(worst * 1000) / 1000,
		worst: worstName,
		over: [...over],
		skipped,
	};
}

/** An instrument in zone S on `side` (+1 right, -1 left), facing E. */
export function placeInSlotSide(object, side = 1) {
	const c = zoneCentre(ZONES.S, side >= 0 ? 1 : -1);
	return placeOnShell(object, c.yaw, c.elev, SHELL_RADIUS);
}

/** The tap tab in zone ST on the CONTROL side (J.12 ruling 2), facing E. */
export function placeInTabSide(object, side = 1) {
	const c = zoneCentre(ZONES.ST, side >= 0 ? 1 : -1);
	return placeOnShell(object, c.yaw, c.elev, SHELL_RADIUS);
}

// ── Task layouts: standard and WALL-WORK (UI_RULES UI-17) ───────────────
//
// A task step whose target is ON the floor wall uses the wall-work layout:
// the caption stands at the UPPER caption place (zone P_UPPER, centre
// elevation 0) and the wall target zone WT below it (elevation -5.5 to
// -12.5, the floor wall 4.2 to 6.1 m away) is free of every UI object. The
// label strip, the control bar, the slots and the monitor never move
// (UI-50). Steps (SCENES): wall-work in S2-01, S2-03, the roll of S2-04;
// standard everywhere else (the lifted blocks of S2-04 / S2-05 / S2-06
// stand where the upper caption would cover them).
//
// SLOPE STAGE (J.12 ruling 1; S3-03, S3-04, S3-05): the side slope of the
// deposit (form c) rises INTO the world window, so the tear, the caught
// platelets and the clot are seen ABOVE the standard caption. The caption
// keeps its standard place; `slopeStageCheck` is the audit of the stage
// (every task target of the step in SLOPE_STAGE.targets, every visible
// part of the tear in SLOPE_STAGE.parts, all >= MIN_TEAR_M from E).
//
// The layout is ONE value here; src/ui / src/scenes put their caption at
// `captionCentre()` (`placeCaption`), and only while the caption is HIDDEN
// (UI-14: a panel never moves while visible). Listeners hear every change.

export const TASK_LAYOUT = Object.freeze({ standard: 'standard', wallWork: 'wall-work', slopeStage: 'slope-stage' });
const LAYOUT_NAMES = Object.values(TASK_LAYOUT);
let taskLayout = TASK_LAYOUT.standard;
const layoutListeners = new Set();
const layoutLog = [];

export function getTaskLayout() {
	return taskLayout;
}

/** 'standard' | 'wall-work' | 'slope-stage'. Returns true if it changed. */
export function setTaskLayout(name, cause = 'lesson') {
	if (!LAYOUT_NAMES.includes(name)) throw new Error(`unknown task layout ${name}`);
	if (name === taskLayout) return false;
	const prev = taskLayout;
	taskLayout = name;
	layoutLog.push({ t: Math.round(performance.now()) / 1000, from: prev, to: name, cause });
	if (layoutLog.length > 60) layoutLog.shift();
	for (const fn of layoutListeners) {
		try {
			fn(name, prev);
		} catch (err) {
			console.error('[PAGE_ERROR] task layout listener failed:', err);
		}
	}
	return true;
}

/** fn(layout, previous); returns unsubscribe. */
export function onTaskLayout(fn) {
	layoutListeners.add(fn);
	return () => layoutListeners.delete(fn);
}

export function getTaskLayoutLog() {
	return layoutLog.slice();
}

/** The caption's zone in a layout (default: the one in force). The slope
 *  stage keeps the STANDARD caption place (J.12 ruling 1). */
export function captionZone(layout = taskLayout) {
	return layout === TASK_LAYOUT.wallWork ? ZONES.P_UPPER : ZONES.P_CAPTION;
}

/** Centre { yaw, elev } of the caption in a layout. */
export function captionCentre(layout = taskLayout) {
	return zoneCentre(captionZone(layout));
}

/**
 * Puts a caption quad at its place for `layout` on the shell. Refused
 * (returns false) while the object is visible (UI-14), unless `force`.
 */
export function placeCaption(object, layout = taskLayout, { force = false } = {}) {
	if (object.visible && !force) return false;
	const c = captionCentre(layout);
	placeOnShell(object, c.yaw, c.elev, SHELL_RADIUS);
	return true;
}

// ── The wall seen from E (UI-15, UI-17) ─────────────────────────────────
//
// Seat frame: the wall is the lumen's cylinder, axis along X (the flow) at
// height LUMEN_R above the wall under the seat (y = 0), so the floor wall
// curves up ahead (seat-forward runs across the stream). From E (1.20 m
// above it) a sight line meets it at 4.2 m at elevation -12.5, 7.0 m at -3
// and 8.4 m at eye level (UI-17, recomputed by `wallDistance`).

/**
 * Distance from E along the sight line (yaw, elev) to the healthy wall, or
 * Infinity. `out` (optional Vector3) receives the point.
 */
export function wallDistance(yawDeg, elevDeg, out = null) {
	const yaw = yawDeg * DEG;
	const el = elevDeg * DEG;
	const dx = Math.cos(el) * Math.sin(yaw);
	const dy = Math.sin(el);
	const dz = -Math.cos(el) * Math.cos(yaw);
	// (y - R)^2 + z^2 = R^2 with y = EYE_Y + t dy, z = t dz; inside the
	// lumen the far root is the wall.
	const oy = EYE_Y - LUMEN_R;
	const a = dy * dy + dz * dz;
	if (a < 1e-12) return Infinity;
	const b = 2 * oy * dy;
	const c = oy * oy - LUMEN_R * LUMEN_R;
	const disc = b * b - 4 * a * c;
	if (disc < 0) return Infinity;
	const t = (-b + Math.sqrt(disc)) / (2 * a);
	if (out) out.set(t * dx, EYE_Y + t * dy, t * dz);
	return t;
}

/** Height of the healthy wall above y = 0 at seat-frame z (across). */
export function wallHeightAt(z) {
	const zz = Math.min(Math.abs(z), LUMEN_R);
	return LUMEN_R - Math.sqrt(LUMEN_R * LUMEN_R - zz * zz);
}

/** The wall target zone as distances: { nearM, farM } at yaw 0. */
export function wallTargetBand() {
	return { nearM: wallDistance(0, ZONES.WT.elev[0]), farM: wallDistance(0, ZONES.WT.elev[1]) };
}

// ── Nearer forms of UI-17 ───────────────────────────────────────────────
//
// (a) a still copy on the scan plate or a figure page (no placement here);
// (b) a still exhibit LIFTED from the wall into the world window, shown
//     and removed only under a world fade, never moving: the CELL BLOCK
//     of S2-04 with its front about 3 m from E, the WINDOW BLOCK of S2-05 /
//     S2-06 with its cut face 4-5 m ahead (ART_BIBLE A.4);
// (c) the side slope of the deposit rising ahead, 3-4 m (S3-03..S3-05),
//     which is the deposit's geometry (src/bio, src/sim): only checked here.

export const NEARER_FORMS = Object.freeze({
	cellBlock: Object.freeze({ form: 'b', frontM: [2.6, 3.4] }),
	windowBlock: Object.freeze({ form: 'b', frontM: [4.0, 5.0] }),
	sideSlope: Object.freeze({ form: 'c', frontM: [3.0, 4.0] }),
	wallTarget: Object.freeze({ form: 'WT', frontM: [4.0, 6.5] }),
});
/** RC-11: a growing surface stays >= 1.5 m away; RC-15: the tear >= 3 m. */
export const MIN_GROWTH_M = 1.5;
export const MIN_TEAR_M = 3.0;

/**
 * Places a lifted exhibit (form b): its local origin at horizontal
 * distance `frontM` from E along `yawDeg`, standing on the healthy wall
 * there, turned about the vertical only so that its +Z faces E. Call it
 * under a world fade (UI-10). Returns the stage check of that point.
 */
export function placeExhibit(object, { frontM = 3, yawDeg = 0, lift = 0 } = {}) {
	const yaw = yawDeg * DEG;
	const x = frontM * Math.sin(yaw);
	const z = -frontM * Math.cos(yaw);
	object.position.set(x, wallHeightAt(z) + lift, z);
	object.rotation.set(0, -yaw, 0, 'YXZ');
	return stageCheck(object.position);
}

/**
 * `audit:stage-distance` for one point (seat frame): distance from E, its
 * angles, whether it lies in the wall target zone and which form bands it
 * fits. `form` (a key of NEARER_FORMS) makes `pass` that form's test.
 */
export function stageCheck(point, form = null) {
	const a = angleOf(point);
	const d = Math.hypot(point.x, point.y - EYE_Y, point.z);
	const front = Math.hypot(point.x, point.z);
	const inWT = rectInZone({ yaw: [a.yaw, a.yaw], elev: [a.elev, a.elev] }, ZONES.WT, 1, 0);
	const fits = Object.keys(NEARER_FORMS).filter((k) => {
		const [lo, hi] = NEARER_FORMS[k].frontM;
		return front >= lo && front <= hi;
	});
	const r = (n) => Math.round(n * 100) / 100;
	return {
		distanceM: r(d),
		frontM: r(front),
		yaw: r(a.yaw),
		elev: r(a.elev),
		inWallTarget: inWT,
		fits,
		pass: form ? fits.includes(form) && d >= MIN_GROWTH_M : d >= MIN_GROWTH_M,
	};
}

// ── The slope stage of Scene 3 (J.12 ruling 1) ─────────────────────────
//
// Seen from E, with the caption at its STANDARD place (top edge -3.5):
//   targets  what the student aims at or presses in the world (the caught
//            platelets of S3-03, the fibrin point of S3-04): yaw within
//            the world window, elevation from 1 degree above the caption
//            (-2.5, RU-11's gap) to +10 (UI-43: required targets);
//   parts    what must be SEEN of the tear (the crack from end to end, the
//            cue ring of RC-15): the same lower bound, up to the top of the
//            world window (+17);
//   both     >= 3 m from E (RC-15, MIN_TEAR_M).
// The clot's body (mound, red lobes) may pass behind the caption, the
// slots and the monitor: it is background, never a target (UI-46).
// The art geometry that meets it: the tear 3.8 m ahead on the side slope
// (src/bio deposit-shape.js DEPOSIT.tear.a, CRACK, TEAR_PATCH, HERO_RECT
// 0.20 m further up the face than the first build's 3.6 m).

export const SLOPE_STAGE = Object.freeze({
	targets: Object.freeze({ yaw: Object.freeze([-21, 21]), elev: Object.freeze([-2.5, 10]) }),
	parts: Object.freeze({ yaw: Object.freeze([-21, 21]), elev: Object.freeze([-2.5, 17]) }),
	minDistanceM: MIN_TEAR_M,
	/** The tear's place on the face (metres of arc ahead of the seat). */
	tearA: 3.8,
});

/**
 * `audit:slope-stage` (J.12 ruling 1): `targets` and `parts` are
 * [{ id, point }] with seat-frame points (Vector3 or [x, y, z]). Returns
 * { pass, failed: [{ id, kind, yaw, elev, distanceM, why }], rows }.
 * Set-up and audits only (allocates).
 */
export function slopeStageCheck({ targets = [], parts = [] } = {}) {
	const rows = [];
	const failed = [];
	const v = new THREE.Vector3();
	const r2 = (n) => Math.round(n * 100) / 100;
	for (const [kind, list] of [['target', targets], ['part', parts]]) {
		const band = kind === 'target' ? SLOPE_STAGE.targets : SLOPE_STAGE.parts;
		for (const it of list) {
			const p = it.point;
			if (Array.isArray(p)) v.set(p[0], p[1], p[2]);
			else v.copy(p);
			const a = angleOf(v);
			const d = Math.hypot(v.x, v.y - EYE_Y, v.z);
			const why = [];
			if (a.yaw < band.yaw[0] || a.yaw > band.yaw[1]) why.push('yaw');
			if (a.elev < band.elev[0]) why.push('under-caption');
			if (a.elev > band.elev[1]) why.push(kind === 'target' ? 'too-high-for-a-target' : 'above-window');
			if (d < SLOPE_STAGE.minDistanceM) why.push('nearer-than-3m');
			const row = { id: it.id, kind, yaw: r2(a.yaw), elev: r2(a.elev), distanceM: r2(d), pass: why.length === 0 };
			rows.push(row);
			if (why.length) failed.push({ ...row, why: why.join(',') });
		}
	}
	return { pass: failed.length === 0 && rows.length > 0, failed, rows };
}

/**
 * `audit:zones` for a wall-work step: the caption in P_UPPER and NO UI
 * rectangle in WT. `items` = [{ id, rect }] of angular rects (angularRect).
 */
export function checkWallWorkLayout(items, captionId = 'UI_Caption') {
	const out = { pass: true, captionUpper: null, inWallTarget: [] };
	const [wy0, wy1] = ZONES.WT.yaw;
	const [we0, we1] = ZONES.WT.elev;
	for (const it of items) {
		const r = it.rect;
		if (it.id === captionId) out.captionUpper = rectInZone(r, ZONES.P_UPPER);
		const overlaps = r.yaw[1] > wy0 && r.yaw[0] < wy1 && r.elev[1] > we0 && r.elev[0] < we1;
		if (overlaps) out.inWallTarget.push(it.id);
	}
	out.pass = out.inWallTarget.length === 0 && out.captionUpper !== false;
	return out;
}
