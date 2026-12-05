/**
 * @file The model room's layout numbers (Update 01; owner:
 * xr-interaction-engineer). ONE source in code for the bands of
 * docs/agent/UI_RULES.md part L (UI-120..UI-127) and the arithmetic of
 * docs/reviews/xr-2026-12-05-U01-room-layout.md parts 1 and 4.
 *
 * Frame: the SEAT FRAME of src/core/layout.js (E = (0, 1.20, 0), -Z
 * forward, +X right). The room is placed with the world by UI-02, so these
 * numbers hold for every seated eye height after placement. "D" is the
 * HORIZONTAL distance from E (as in the review); `roomPoint` turns (yaw,
 * elevation, D) into a seat-frame point.
 *
 * Nothing here allocates per frame; the helpers are for set-up and reports.
 */
import * as THREE from 'three';

import { EYE_Y, angularRect, spanMetres } from './layout.js';
import { STATION_FACE, stationRows } from './room-stations.js';

const DEG = Math.PI / 180;

/** UI-120: every REQUIRED world target in the room lies in this band. */
export const ROOM_TARGET_BAND = Object.freeze({
	yaw: [-21, 21],
	elev: [-2.5, 10],
	distance: [1.0, 2.0],
	minDeg: 3,
	gapDeg: 1,
});

/** Band X-M: the cutaway's cut face (UI-120). */
export const MODEL_BAND = Object.freeze({
	D: 1.55,
	yaw: [-11, 11],
	elev: [-2, 8],
	channelElev: [0.5, 5.5],
	widthM: 0.6,
	heightM: 0.27,
});

/**
 * The magnifier stations (UI-124, review 4.1): THE table is
 * src/core/room-stations.js (pure data, imported by src/sim and src/bio
 * too). Here: the hit size, the ring line and the default set.
 */
export const STATIONS = Object.freeze({
	elev: STATION_FACE.elevDeg,
	sizeDeg: 3.5,
	ringLineDeg: 0.2,
	list: stationRows('open'),
});

/** Band X-L: the barrel lens (UI-124, ART_BIBLE K.4.2, D-026). */
export const LENS = Object.freeze({
	D: 1.4,
	elev: 3.5,
	outerDeg: 12,
	rimDeg: 0.5,
	pictureDeg: 11,
	yawClamp: 5,
	fadeS: 0.2,
	/** Barrel depth (render review 4: about 8 cm; it ends before the cut face 0.15 m behind). */
	depthM: 0.1,
});

/** Band X-H: the hearts (healthy left, grandfather's right) and X-G gauges. */
export const HEARTS = Object.freeze({
	D: 1.8,
	yaw: 16.5,
	elev: 4,
	wDeg: 8,
	hDeg: 12,
	gaugeElev: [11, 14.5],
	/** Corner brackets (UI-122, UI-125): leg length, thin and thick line widths. */
	bracketLegDeg: 1.6,
	bracketThinDeg: 0.16,
	bracketThickDeg: 0.32,
	keys: Object.freeze(['healthy', 'patient']),
});

/** The heart pad (UI-125): one instrument in zone S, 2 x 2 targets. */
export const HEART_PAD = Object.freeze({
	wDeg: 8,
	hDeg: 9,
	targetWDeg: 3.5,
	targetHDeg: 4,
	gapDeg: 1,
	/** Stairs ramp (SCENES U.4: about 8 beats up at 70 / min, 12 down at 100 / min). */
	stairsUpS: 6.9,
	stairsDownS: 7.2,
	/** UI-19 (c): tint ramps >= 0.25 s. */
	supplyRampS: 0.4,
	/** UI-125: the cross-cut cross-fade. */
	crossCutS: 0.3,
});

/** Band X-K: the build kit, two racks of three bins in the hearts' places (UI-126). */
export const KIT = Object.freeze({
	D: 1.8,
	rackYaw: 16.5,
	wDeg: 8,
	hDeg: 3.3,
	gapDeg: 1,
	elev: [-2, 10],
	/** Drop zones on the model: >= 4 x 4 degrees (UI-126). */
	dropDeg: 4.5,
	/** Piece appears by an opacity fade (UI-126). */
	appearS: 0.2,
	/** Authored run per placement: <= 3 s (SCENES S5-05). */
	runS: 3,
	/** "Skip" of the whole build: the five placements in 6 s (SCENES S5-05). */
	allS: 6,
});

/** Room furniture (review 1.1). Not targets. */
export const ROOM_FURNITURE = Object.freeze({
	table: Object.freeze({ topY: EYE_Y - 0.45, nearD: 1.3, farD: 2.1, widthM: 1.8 }),
	standM: 0.4,
	ring: Object.freeze({ yaw: [-5, 5], elev: [8.5, 18.5], diameterM: 0.27 }),
	poster: Object.freeze({ yaw: 51, elev: 12, D: 2.8, sizeM: 0.6 }),
	window: Object.freeze({ yaw: [-75, -40], elev: [-5, 25], D: 3.0 }),
	/** The hearts' back shelf in the build bench (UI-126: beyond yaw +-32). */
	backShelfYaw: 36,
});

/** Seat-frame point at (yaw, elevation) and HORIZONTAL distance D from E. */
export function roomPoint(yawDeg, elevDeg, D, out = new THREE.Vector3()) {
	return out.set(D * Math.sin(yawDeg * DEG), EYE_Y + D * Math.tan(elevDeg * DEG), -D * Math.cos(yawDeg * DEG));
}

/**
 * Seat-frame point of a MODEL-FRAME point (src/core/room-stations.js: origin
 * at the cut-face centre (0, E.y + D tan 3 deg, -D), +x flow, +z to E).
 */
export function modelToSeat(x, y = 0, z = 0, out = new THREE.Vector3()) {
	return out.set(x, EYE_Y + MODEL_BAND.D * Math.tan((STATION_FACE.elevDeg * Math.PI) / 180) + y, -MODEL_BAND.D + z);
}

/** Point on the flat cut face (z = -D) at a yaw and elevation seen from E. */
export function cutFacePoint(yawDeg, elevDeg, D = MODEL_BAND.D, out = new THREE.Vector3()) {
	const dh = D / Math.cos(yawDeg * DEG);
	return out.set(D * Math.tan(yawDeg * DEG), EYE_Y + dh * Math.tan(elevDeg * DEG), -D);
}

const EYE = new THREE.Vector3(0, EYE_Y, 0);

/** Turns a flat object (local XY, normal +Z) to face E (UI-41 / UI-120). */
export function faceEye(object) {
	object.lookAt(EYE);
	return object;
}

/** True distance from E to a seat-frame point. */
export function eyeDistance(p) {
	return p.distanceTo(EYE);
}

/** Width in metres of a plate facing E at seat-frame point p spanning `deg`. */
export function spanAt(deg, p) {
	return spanMetres(deg, eyeDistance(p));
}

/**
 * Report row for one target mesh against UI-120 (reports and audits only;
 * allocates). `rect` as in interactions.js targets (local metres).
 */
export function targetBandRow(id, mesh, rect = null) {
	const r = angularRect(mesh, rect);
	const p = mesh.getWorldPosition(new THREE.Vector3());
	const b = ROOM_TARGET_BAND;
	const w = r.yaw[1] - r.yaw[0];
	const h = r.elev[1] - r.elev[0];
	const dist = eyeDistance(p);
	const round = (n) => Math.round(n * 100) / 100;
	return {
		id,
		yaw: r.yaw.map(round),
		elev: r.elev.map(round),
		sizeDeg: [round(w), round(h)],
		distanceM: round(dist),
		inBand:
			r.yaw[0] >= b.yaw[0] - 0.05 &&
			r.yaw[1] <= b.yaw[1] + 0.05 &&
			r.elev[0] >= b.elev[0] - 0.05 &&
			r.elev[1] <= b.elev[1] + 0.05 &&
			dist >= b.distance[0] &&
			dist <= b.distance[1],
		bigEnough: w >= b.minDeg - 0.05 && h >= b.minDeg - 0.05,
	};
}

/** Smallest angular gap between two report rows (0 if they overlap). */
export function rowGapDeg(a, b) {
	const gx = Math.max(a.yaw[0] - b.yaw[1], b.yaw[0] - a.yaw[1]);
	const gy = Math.max(a.elev[0] - b.elev[1], b.elev[0] - a.elev[1]);
	return Math.max(0, Math.max(gx, gy));
}
