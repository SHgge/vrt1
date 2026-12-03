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
export const RIDGE_H0 = 1.95;
const RIDGE_LS = (Math.PI * RIDGE_H0) / (2 * 0.5);

function smoothstep01(x) {
	const t = x < 0 ? 0 : x > 1 ? 1 : x;
	return t * t * (3 - 2 * t);
}

/**
 * Ridge height H(s, a) above the wall (S1 E.7). s = distance along the
 * stream (seat frame X), a = distance across it (seat frame Z); the ridge
 * is symmetric in both.
 */
export function ridgeHeight(s, a) {
	const as = Math.abs(s);
	if (as >= RIDGE_LS) return 0;
	const c = (1 + Math.cos((Math.PI * as) / RIDGE_LS)) / 2;
	const a1 = 0.1 + 0.2 * smoothstep01(as / 1.2);
	const r = 1 - smoothstep01((Math.abs(a) - a1) / 2.0);
	return RIDGE_H0 * c * r;
}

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
