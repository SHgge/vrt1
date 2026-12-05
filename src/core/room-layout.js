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

/**
 * Band X-H: the hearts (healthy left, grandfather's right) and X-G gauges.
 *
 * E-003 upright baked hearts (D-034; T-007 xr re-check, 2026-12-05). Seen
 * from E the upright heart (with its fading vessel continuations) is about
 * 9.8 degrees wide at D 2.00 (10.9 at the old 1.80), so at 1.80 it could
 * not stand between the cutaway (yaw +-11, nearer) and zone M (yaw 22)
 * without passing behind one of them. Numbers from the GLB's own vertices
 * posed as src/bio/heart-glb.js poses them (build of 22:49, heart frame
 * 0.42 x 0.47 x 0.29 m; src/core/heart-fit.js measures the same at run
 * time; table in docs/agent/tasks/T-007-api-core.md "Upright hearts"):
 *   - `D` 2.00 and `elev` 4: the GLB group at seat y 1.340. The body spans
 *     elevation -1.8..+7.2 (apex at seat y 1.139, 1.7 degrees above the
 *     caption's top), the vessels end by +11.3 (gauges from +12.5).
 *   - `showLeftBorderDeg` 30 (bio E-003 E3-3, 2026-12-06; was 15): each
 *     heart is turned about its vertical axis so that 30 degrees more of
 *     the left border faces E than a straight front view (a change of
 *     view, not of anatomy; the apex is never tipped up). The GLB pose
 *     itself turns 15 (heart-model.js HEART_LAYOUT.showLeftBorder);
 *     `fitHeartGroup` turns the group by the rest (heart-fit.js). Why 30:
 *     the smallest turn at which each S3-12 fragment spot (r 11 mm + its
 *     dashed outline to r + 2.1 mm) is >= 0.65 degree across in its SHORT
 *     direction for E and E - 0.10 m (0.68 / 0.68 at E - 0.10, 0.69 /
 *     0.71 at E; 0.54 / 0.65 at 15) and the state (d) scar stands clear
 *     of the outline as a patch (inscribed 0.99 degree, 1.74 x 3.1, area
 *     2.65 square degrees; at 15: 0.76, 1.41 x 3.05, 1.95 on the outline).
 *     The RCA territory still forms the larger share of the visible muscle
 *     (55 % against 20 % LAD; 61 / 15 at 15). Both hearts: one model, one
 *     view.
 *   - `groupYaw`: the heart is not mirrored, its pose turns it and its
 *     group sits at the bounding-box centre of the mesh INCLUDING the
 *     vessel continuations, so the visible heart does not sit on its group
 *     yaw. These group yaws (fitted at showLeftBorderDeg 30) centre the
 *     visible heart (body, and vessels with fade < 0.8) on yaw +-16.5:
 *     -21.2..-11.8 and +11.8..+21.2, i.e. 0.82 degree clear of the
 *     cutaway's ends and of zone M, 1.16 clear of X-T. A rebuilt GLB moves
 *     that offset: `fitHeartGroup` (heart-fit.js) re-centres at set-up.
 *   - `yaw` 16.5 and `elev` 4 stay the centre of the selection proxy (8 x 12
 *     degrees: -20.5..-12.5 / +12.5..+20.5, elevation -2..+10; inside the
 *     UI-120 band, 1.75 degrees from stations 1 / 5, 1 from X-T) and of the
 *     gauges.
 *   - `markD`: the proxies and brackets stand at a horizontal 1.72 m, 9 cm
 *     in front of the heart's nearest point (1.813 m). Marks are depth-
 *     tested, so they must never stand behind the heart's surface (the old
 *     "centre - 0.13 m" would have put them inside the upright heart).
 *   - `ladD`, `ladWidthDeg`, `ladHalfLenDeg`: the S0-04 LAD targets
 *     (heart-fit.js `createLadTarget`) at 1.68 m, in front of the proxies
 *     so that they win the ray where both are shown: a 4-degree strip along
 *     the LAD's front run, at most 5 degrees each way from the locator.
 *   - Read by the art (mounts, src/bio): `showLeftBorderDeg` (30, the whole
 *     turn; the mount post top stays inside the body), `apexY` (lowest body
 *     point) and `backD`
 *     (farthest point, horizontal; the table's far edge is at 2.10).
 */
export const HEARTS = Object.freeze({
	D: 2.0,
	yaw: 16.5,
	elev: 4,
	/** Yaw of each heart's GLB group (heart-glb createHeart): see above. */
	groupYaw: Object.freeze({ healthy: -15.53, patient: 17.47 }),
	/** Whole turn of each heart towards its left border (bio E3-3): the GLB
	 *  pose turns HEART_LAYOUT.showLeftBorder (15), fitHeartGroup the rest. */
	showLeftBorderDeg: 30,
	/** Lowest body point (the apex), seat-frame y; farthest point (horizontal D). */
	apexY: 1.139,
	backD: 2.174,
	wDeg: 8,
	hDeg: 12,
	/** Horizontal distance of the proxies and the brackets (in front of the heart). */
	markD: 1.72,
	/** S0-04 LAD targets: horizontal distance, strip width, half-length from the locator. */
	ladD: 1.68,
	ladWidthDeg: 4,
	ladHalfLenDeg: 5,
	/** X-G above the vessel tips (+11.3), 1 degree under zone W's top (+17). */
	gaugeElev: [12.5, 16],
	/** Corner brackets (UI-122, UI-125): leg length, thin and thick line widths. */
	bracketLegDeg: 1.6,
	bracketThinDeg: 0.16,
	bracketThickDeg: 0.32,
	keys: Object.freeze(['healthy', 'patient']),
});

/** Seat-frame position of a heart's GLB group (`key` 'healthy' | 'patient'). */
export function heartGroupPoint(key, out = new THREE.Vector3()) {
	return roomPoint(HEARTS.groupYaw[key], HEARTS.elev, HEARTS.D, out);
}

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

/**
 * Band X-G: the "blood pushed per beat" gauges (UI-125, bio M-1; T-007 fix
 * round). One still bar above each heart (1.2 x 3.5 degrees, elevation
 * +12.5..+16 at yaw +-16.5, D 2.00: above the upright hearts' vessel tips,
 * D-034); the digits (BODY 1.6 degrees, at most
 * 3 characters, G-172: the healthy heart only by default) on a plate BESIDE
 * the bar on its outer side (gap 0.4 degree), vertically centred on it. Not
 * targets.
 */
export const GAUGE = Object.freeze({
	D: HEARTS.D,
	yaw: HEARTS.yaw,
	elev: HEARTS.gaugeElev,
	wDeg: 1.2,
	lineDeg: 0.16,
	digitsDeg: 1.6,
	digitGapDeg: 0.4,
	maxDigits: 3,
	/** Full scale of both bars (ml per beat): the same for both, so the bars compare. */
	fullMl: 80,
});

/**
 * The supply-overlay legend plate (bio M-2; UI-122, UI-46). A still plate
 * of at most 3 rows (a drawn swatch + one SCRIPT row, BODY 1.6 degrees,
 * at most 17 characters) between the hearts above the cutaway, centred at
 * yaw -1.5 with its TOP edge at elevation +17 (zone W's top), D 1.45 (in
 * front of the end ring X-R, which it may cover while the overlay is the
 * step's subject). Measured width with «Цус хүрэлцэхгүй»: 16.8 degrees, so
 * it spans yaw -9.9..+6.9: 1.1 degrees clear of the «Бодит цус» stand
 * (yaw 8) even with 3 rows (bottom about +9.6, stand top +10). Never on a
 * heart (UI-123); it counts as the two callouts of UI-46. Not a target.
 */
export const LEGEND = Object.freeze({
	D: 1.45,
	yaw: -1.5,
	topElev: 17,
	bodyDeg: 1.6,
	lineEm: 1.4,
	padDeg: 0.5,
	maxRows: 3,
	maxChars: 17,
	/** UI-46: plate <= 20 degrees wide. */
	maxWDeg: 20,
});

/**
 * The «Бодит цус» stand target (QA M-1, D-033 (3); UI-120, UI-124 style):
 * a still placard on the cutaway's top edge, to the right of the end ring
 * (the S0-09 lens opens on the LEFT, at the upstream station). Yaw 8..11.5,
 * elevation 6.8..10.0 at D 1.50 (5 cm in front of the cut face): inside
 * the target band, 1 degree from the patient heart's proxy (12.5), 2
 * degrees above station 5, 3 degrees right of the ring. A press toggles.
 */
export const TRUE_BLOOD_STAND = Object.freeze({
	D: 1.5,
	yaw: 9.75,
	elev: 8.4,
	wDeg: 3.5,
	hDeg: 3.2,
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
