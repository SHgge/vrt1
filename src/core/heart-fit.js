/**
 * @file The upright baked hearts in the model room: measure, fit and the
 * S0-04 LAD targets (owner: xr-interaction-engineer; D-034, T-007; the
 * hearts themselves: cell-lookdev-artist, src/bio/heart-glb.js).
 *
 * The E-003 GLB heart is not mirrored, its pose turns it, and its group
 * sits at the bounding-box centre of the mesh INCLUDING the fading vessel
 * continuations, so where the VISIBLE heart lands depends on the build.
 * These helpers read the posed geometry once at set-up (body, and vessel
 * vertices whose fade `color.r` is under 0.8; bands 4 and 5 are the
 * vessels, as in the heart shader) and work in the SEAT FRAME (`frame`:
 * the room root, E = (0, 1.20, 0), -Z forward).
 *
 *   measureHeart(heart, frame) -> { yaw, elev, bodyElev, centreYaw, apexY,
 *     nearM, backD, points }                                  (reports)
 *   fitHeartGroup(heart, key, frame) -> { groupYaw, shiftDeg, turnDeg, ...measure }
 *     Turns the GLB group about its own vertical by what the pose lacks of
 *     HEARTS.showLeftBorderDeg (bio E3-3: 30 in all; the pose turns 15, so
 *     the group turns 15 more, `turnDeg`), places it at
 *     (HEARTS.groupYaw[key], HEARTS.elev, HEARTS.D) and moves it about E's
 *     vertical so the visible heart is centred on yaw +-HEARTS.yaw. Call
 *     ONCE right after the GLB is created, with the heart at rest (not cut),
 *     and BEFORE the first frame that draws it (the world never moves while
 *     seen, UI-14). The cross-cut form keeps its own pose: `heart.setCut`
 *     is wrapped once so that the cut face still faces E exactly as before
 *     the group turn (the group's turn is taken back off the cut pose).
 *     When the art moves the whole turn into the pose (heart-glb.js reading
 *     HEARTS.showLeftBorderDeg) the group turn becomes 0 by itself.
 *     `heart.group.parent` must carry no rotation relative to `frame`.
 *   heartFitRows({ healthy, patient }, frame) -> rows   (audits, reports)
 *     Clearances in degrees from E to the cutaway's ends (MODEL_BAND, nearer),
 *     the «Бодит цус» stand (X-T), zone M (yaw 22), the gauges' bottom
 *     (X-G) and the caption's top (-3.5); `ok` when each is >= 0.
 *   createLadTarget({ heart, key, frame, ladPath, name }) -> { mesh, rect,
 *     inBand, locatorInside }
 *     The S0-04 "find the artery" hit plane: a strip HEARTS.ladWidthDeg
 *     wide along the LAD's FRONT run round the locator (at most
 *     HEARTS.ladHalfLenDeg each way), facing E, at HEARTS.ladD: in front of
 *     the heart proxies, so it wins the ray where both are shown. Kept
 *     inside the UI-120 band and 1 degree from the outer magnifier stations
 *     (|yaw| >= 11.75, off the cutaway). `ladPath`:
 *     the GLB's LAD centreline in the heart frame (flat [x, y, z, ...] =
 *     `(await loadHeartGeometryGLB()).extras.lad`, or Vector3s); without it
 *     the target is a square round the locator. The caller adds `mesh` to
 *     `frame`, registers it as a press target and hides it while not
 *     offered (api-core "Rules every user must keep").
 *
 * Set-up and reports only: these allocate; nothing here runs per frame.
 */
import * as THREE from 'three';

import { EYE_Y, ZONES, angleOf } from './layout.js';
import { GAUGE, HEARTS, MODEL_BAND, ROOM_TARGET_BAND, TRUE_BLOOD_STAND, faceEye, roomPoint, spanAt } from './room-layout.js';
import { hitPlane } from './room-marks.js';

const DEG = Math.PI / 180;
/** Vessel vertices at or above this fade are (nearly) never drawn. */
const FADE_VISIBLE = 0.8;
/** Width of the gauge's digit plate beside the bar (3 digits at BODY + pad, degrees). */
const GAUGE_PLATE_DEG = 4.2;
/** LAD strips keep 1 degree (RU-11) from the outer stations' targets (+-9 +- 1.75). */
const LAD_INNER_YAW = 11.75;

function frameMatrix(heart, frame) {
	frame.updateMatrixWorld(true);
	heart.mesh.updateWorldMatrix(true, false);
	return new THREE.Matrix4().copy(frame.matrixWorld).invert().multiply(heart.mesh.matrixWorld);
}

/** Calls fn(point in frame, isVessel) for every drawn vertex of the rest pose. */
function eachVisible(heart, frame, fn) {
	const g = heart.mesh.geometry;
	const pos = g.attributes.position;
	const band = g.attributes.aBand;
	const col = g.attributes.color;
	const m = frameMatrix(heart, frame);
	const v = new THREE.Vector3();
	for (let i = 0; i < pos.count; i++) {
		const code = band ? band.getX(i) : 0;
		const vessel = code > 3.5 && code < 5.5;
		if (vessel && col && col.getX(i) >= FADE_VISIBLE) continue;
		v.fromBufferAttribute(pos, i).applyMatrix4(m);
		fn(v, vessel);
	}
}

/**
 * Angular extent from E of the drawn heart (rest pose), its apex height
 * and its nearest / farthest points. `points` keeps (yaw, elev) pairs for
 * the clearance rows.
 */
export function measureHeart(heart, frame) {
	const a = { yaw: 0, elev: 0 };
	const out = { yaw: [Infinity, -Infinity], elev: [Infinity, -Infinity], bodyElev: [Infinity, -Infinity], apexY: Infinity, nearM: Infinity, backD: 0, points: [] };
	const eye = new THREE.Vector3(0, EYE_Y, 0);
	eachVisible(heart, frame, (p, vessel) => {
		angleOf(p, a);
		out.yaw[0] = Math.min(out.yaw[0], a.yaw);
		out.yaw[1] = Math.max(out.yaw[1], a.yaw);
		out.elev[0] = Math.min(out.elev[0], a.elev);
		out.elev[1] = Math.max(out.elev[1], a.elev);
		if (!vessel) {
			out.bodyElev[0] = Math.min(out.bodyElev[0], a.elev);
			out.bodyElev[1] = Math.max(out.bodyElev[1], a.elev);
			out.apexY = Math.min(out.apexY, p.y);
		}
		out.nearM = Math.min(out.nearM, p.distanceTo(eye));
		out.backD = Math.max(out.backD, Math.hypot(p.x, p.z));
		out.points.push(a.yaw, a.elev);
	});
	out.centreYaw = (out.yaw[0] + out.yaw[1]) / 2;
	return out;
}

const UP = new THREE.Vector3(0, 1, 0);
/** Per heart: the quaternion that takes the group's turn back off the cut pose. */
const cutUnturn = new WeakMap();

/**
 * The pose's own turn towards the left border, degrees: heart-glb.js sets
 * the pose's y rotation to -(side x HEART_LAYOUT.yaw) - showLeftBorder
 * ('YXZ'; HEART_LAYOUT.yaw = HEARTS.yaw). Read at rest only.
 */
function poseTurnDeg(heart, key) {
	const side = key === 'healthy' ? -1 : 1;
	return -heart.pose.rotation.y / DEG - side * HEARTS.yaw;
}

/** Wraps heart.setCut once: the cut pose (set in the group frame for an
 *  unturned group) gets the group's turn taken back off. */
function keepCutPose(heart) {
	if (cutUnturn.has(heart) || typeof heart.setCut !== 'function') return;
	const q = new THREE.Quaternion();
	cutUnturn.set(heart, q);
	const setCut = heart.setCut;
	heart.setCut = (on, posed = true) => {
		setCut.call(heart, on, posed);
		if (on && posed) heart.pose.quaternion.premultiply(q);
	};
}

/** Turns the group about its own vertical so the whole turn is
 *  HEARTS.showLeftBorderDeg; returns the group's turn in degrees. */
function turnGroup(heart, key) {
	const extra = heart.pose ? HEARTS.showLeftBorderDeg - poseTurnDeg(heart, key) : 0;
	heart.group.rotation.set(0, -extra * DEG, 0);
	if (heart.pose && Math.abs(extra) > 1e-6) {
		keepCutPose(heart);
		cutUnturn.get(heart).setFromAxisAngle(UP, extra * DEG);
	} else if (cutUnturn.has(heart)) cutUnturn.get(heart).identity();
	return extra;
}

/** Group position for a group yaw, in the group's parent frame. */
function placeGroup(heart, frame, yawDeg) {
	const p = roomPoint(yawDeg, HEARTS.elev, HEARTS.D, new THREE.Vector3());
	const parent = heart.group.parent;
	if (parent && parent !== frame) {
		frame.updateMatrixWorld(true);
		frame.localToWorld(p);
		parent.worldToLocal(p);
	}
	heart.group.position.copy(p);
	heart.group.updateMatrixWorld(true);
}

/** Centres the visible heart on yaw +-HEARTS.yaw (see the file head). */
export function fitHeartGroup(heart, key, frame) {
	const target = (key === 'healthy' ? -1 : 1) * HEARTS.yaw;
	const turnDeg = turnGroup(heart, key);
	let groupYaw = HEARTS.groupYaw[key];
	placeGroup(heart, frame, groupYaw);
	let m = measureHeart(heart, frame);
	for (let i = 0; i < 2 && Math.abs(target - m.centreYaw) > 0.05; i++) {
		groupYaw += target - m.centreYaw;
		placeGroup(heart, frame, groupYaw);
		m = measureHeart(heart, frame);
	}
	const round = (n) => Math.round(n * 100) / 100;
	return { key, groupYaw: round(groupYaw), shiftDeg: round(groupYaw - HEARTS.groupYaw[key]), turnDeg: round(turnDeg), yaw: m.yaw.map(round), elev: m.elev.map(round), apexY: Math.round(m.apexY * 1000) / 1000, nearM: round(m.nearM), backD: round(m.backD) };
}

/** Clearance rows of both hearts (degrees from E; >= 0 is clear). */
export function heartFitRows(hearts, frame) {
	const round = (n) => Math.round(n * 100) / 100;
	const rows = [];
	const tbYaw0 = TRUE_BLOOD_STAND.yaw - TRUE_BLOOD_STAND.wDeg / 2;
	const tbElev = [TRUE_BLOOD_STAND.elev - TRUE_BLOOD_STAND.hDeg / 2, TRUE_BLOOD_STAND.elev + TRUE_BLOOD_STAND.hDeg / 2];
	for (const key of HEARTS.keys) {
		const h = hearts[key];
		if (!h || !h.mesh) continue;
		const s = key === 'healthy' ? -1 : 1;
		const m = measureHeart(h, frame);
		const P = m.points;
		let inner = Infinity;
		let innerTB = Infinity;
		let outer = 0;
		let underGauge = -Infinity;
		const gy0 = Math.abs(GAUGE.yaw) - GAUGE.wDeg / 2;
		const gy1 = Math.abs(GAUGE.yaw) + GAUGE.wDeg / 2 + GAUGE.digitGapDeg + GAUGE_PLATE_DEG;
		for (let i = 0; i < P.length; i += 2) {
			const y = P[i] * s; // outward-positive yaw of this heart's side
			const e = P[i + 1];
			const ay = Math.abs(P[i]);
			if (e >= MODEL_BAND.elev[0] && e <= MODEL_BAND.elev[1]) inner = Math.min(inner, ay);
			if (s > 0 && e >= tbElev[0] && e <= tbElev[1]) innerTB = Math.min(innerTB, ay);
			outer = Math.max(outer, ay);
			if (y >= gy0 && y <= gy1) underGauge = Math.max(underGauge, e);
		}
		const r = {
			key,
			yaw: m.yaw.map(round),
			elev: m.elev.map(round),
			bodyElev: m.bodyElev.map(round),
			centreYaw: round(m.centreYaw),
			apexY: Math.round(m.apexY * 1000) / 1000,
			nearM: Math.round(m.nearM * 1000) / 1000,
			backD: Math.round(m.backD * 1000) / 1000,
			clearCutaway: round(inner - MODEL_BAND.yaw[1]),
			clearTrueBlood: s > 0 ? round(innerTB - tbYaw0 - TRUE_BLOOD_STAND.wDeg) : null,
			clearZoneM: round(ZONES.M.yaw[0] - outer),
			clearGauge: round(GAUGE.elev[0] - underGauge),
			clearCaption: round(m.bodyElev[0] - ZONES.P_CAPTION.elev[1]),
			marksInFront: round(m.nearM - Math.hypot(HEARTS.markD, HEARTS.markD * Math.tan(HEARTS.elev * DEG))),
		};
		r.ok = r.clearCutaway >= 0 && (r.clearTrueBlood === null || r.clearTrueBlood >= 0) && r.clearZoneM >= 0 && r.clearGauge >= 0 && r.clearCaption >= 0 && r.marksInFront > 0.03;
		rows.push(r);
	}
	return rows;
}

function pathPoints(ladPath) {
	if (!ladPath) return [];
	if (ladPath.length && ladPath[0] && ladPath[0].isVector3) return ladPath.map((p) => p.clone());
	const out = [];
	for (let i = 0; i + 2 < ladPath.length; i += 3) out.push(new THREE.Vector3(ladPath[i], ladPath[i + 1], ladPath[i + 2]));
	return out;
}

/** The four corners of an angular strip (yaw, elev pairs). */
function stripCorners(c, u, len, wid) {
	const n = [-u[1], u[0]];
	const out = [];
	for (const a of [-1, 1]) for (const b of [-1, 1]) out.push([c[0] + (a * u[0] * len) / 2 + (b * n[0] * wid) / 2, c[1] + (a * u[1] * len) / 2 + (b * n[1] * wid) / 2]);
	return out;
}

function stripFits(corners) {
	const B = ROOM_TARGET_BAND;
	return corners.every(([y, e]) => y >= B.yaw[0] && y <= B.yaw[1] && e >= B.elev[0] && e <= B.elev[1] && Math.abs(y) >= LAD_INNER_YAW);
}

/** Angular strip round the LAD's front run (see the file head). */
function ladStrip(run, loc, w) {
	if (run.length < 2) return { c: [loc[0], loc[1]], u: [0, 1], len: w, wid: w };
	const p0 = run[0];
	const p1 = run[run.length - 1];
	let u = [p1[0] - p0[0], p1[1] - p0[1]];
	const ul = Math.hypot(u[0], u[1]);
	u = ul > 0.3 ? [u[0] / ul, u[1] / ul] : [0, 1];
	const n = [-u[1], u[0]];
	let t0 = Infinity;
	let t1 = -Infinity;
	let s0 = Infinity;
	let s1 = -Infinity;
	for (const p of [...run, loc]) {
		const dx = p[0] - p0[0];
		const dy = p[1] - p0[1];
		const t = dx * u[0] + dy * u[1];
		const s = dx * n[0] + dy * n[1];
		t0 = Math.min(t0, t);
		t1 = Math.max(t1, t);
		s0 = Math.min(s0, s);
		s1 = Math.max(s1, s);
	}
	const tm = (t0 + t1) / 2;
	const sm = (s0 + s1) / 2;
	return { c: [p0[0] + u[0] * tm + n[0] * sm, p0[1] + u[1] * tm + n[1] * sm], u, len: t1 - t0 + w, wid: w + (s1 - s0) };
}

/** The S0-04 LAD hit plane (see the file head). */
export function createLadTarget({ heart, key, frame, ladPath = null, name = null, widthDeg = HEARTS.ladWidthDeg, halfLenDeg = HEARTS.ladHalfLenDeg, D = HEARTS.ladD }) {
	const m = frameMatrix(heart, frame);
	const a = { yaw: 0, elev: 0 };
	const eye = new THREE.Vector3(0, EYE_Y, 0);
	const locP = heart.locator.getWorldPosition(new THREE.Vector3());
	frame.worldToLocal(locP);
	angleOf(locP, a);
	const loc = [a.yaw, a.elev];
	const groupP = heart.group.getWorldPosition(new THREE.Vector3());
	frame.worldToLocal(groupP);
	const frontM = groupP.distanceTo(eye) - 0.06;
	const pts = pathPoints(ladPath).map((p) => {
		p.applyMatrix4(m);
		angleOf(p, a);
		return { ang: [a.yaw, a.elev], front: p.distanceTo(eye) < frontM };
	});
	// The path point nearest the locator (angular), then grow along the path.
	let k = -1;
	let best = Infinity;
	pts.forEach((p, i) => {
		const d = Math.hypot(p.ang[0] - loc[0], p.ang[1] - loc[1]);
		if (p.front && d < best) {
			best = d;
			k = i;
		}
	});
	let strip = null;
	let used = 0;
	for (let half = halfLenDeg; half >= 0; half -= 1) {
		const run = [];
		if (k >= 0 && half > 0) {
			const lim = (p) => p.front && Math.hypot(p.ang[0] - loc[0], p.ang[1] - loc[1]) <= half;
			let i0 = k;
			let i1 = k;
			while (i0 - 1 >= 0 && lim(pts[i0 - 1])) i0--;
			while (i1 + 1 < pts.length && lim(pts[i1 + 1])) i1++;
			for (let i = i0; i <= i1; i++) run.push(pts[i].ang);
		}
		const st = ladStrip(run, loc, widthDeg);
		strip = st;
		used = half;
		if (stripFits(stripCorners(st.c, st.u, st.len, st.wid))) break;
	}
	const c = roomPoint(strip.c[0], strip.c[1], D, new THREE.Vector3());
	const label = name || `Model_Heart_${key === 'healthy' ? 'Healthy' : 'Patient'}_LAD`;
	const mesh = hitPlane(spanAt(strip.len, c), spanAt(strip.wid, c), label);
	mesh.position.copy(c);
	faceEye(mesh);
	mesh.rotateZ(Math.atan2(strip.u[1], strip.u[0]));
	const corners = stripCorners(strip.c, strip.u, strip.len, strip.wid);
	// Locator inside the strip (angular)?
	const dx = loc[0] - strip.c[0];
	const dy = loc[1] - strip.c[1];
	const t = dx * strip.u[0] + dy * strip.u[1];
	const s = -dx * strip.u[1] + dy * strip.u[0];
	const round = (n) => Math.round(n * 100) / 100;
	return {
		mesh,
		rect: { yaw: round(strip.c[0]), elev: round(strip.c[1]), lengthDeg: round(strip.len), widthDeg: round(strip.wid), rollDeg: round(Math.atan2(strip.u[1], strip.u[0]) / DEG), halfLenDeg: used },
		corners: corners.map(([y, e]) => [round(y), round(e)]),
		locator: loc.map(round),
		inBand: stripFits(corners),
		locatorInside: Math.abs(t) <= strip.len / 2 && Math.abs(s) <= strip.wid / 2,
	};
}
