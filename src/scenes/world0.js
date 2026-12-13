/**
 * @file The world of Scene 0 (owner: lesson-designer for composition; the
 * look follows the art notes of T-005 and is the art owner's to replace:
 * ART_BIBLE, BACKLOG H-22 for the realistic heart).
 *
 * SCENES Scene 0: a still, darkened room round the cockpit; a heart MODEL in
 * the world window, behind the UI shell, its coronary arteries in their
 * fat-filled grooves; it is a model and does not beat. The magnification
 * dial's first four marks are STILL pictures (S0-06), each drawn at the
 * magnification its strip value states (FACTS F-156, F-177; bio T-005
 * review B-1, B-2):
 *   mark 0  2x   the heart model, 12 : 8 : 6 -> 24 x 16 x 12 cm (F-177),
 *                aorta about 6.6 cm and pulmonary trunk about 5 cm (F-179)
 *   mark 1  10x  the same model at 10x (1.2 m long): its front surface at
 *                about 1.6 m, the artery down the front (4.5 cm outer:
 *                3 cm lumen + 2 x 7.5 mm wall) diagonal in its fat groove
 *   mark 2  100x the artery cut across at about 1.8 m: lumen 30 cm filled
 *                with opaque blood, wall 7.5 cm (45 cm outer), the vessel
 *                running into the dark (FACTS Simplification 37: filled, no
 *                label needed)
 *   mark 3  1000x a thin smear of red cells (7.8 mm, centres 1.1 cm apart,
 *                nearly touching: Simplification 36) on a pale field at
 *                1.55 m, painted ONCE at boot; one cell ringed in the
 *                direction `ringDir`, where the red cell of the last mark
 *                hangs (the art bible's anchor through the fade)
 * The fifth mark is the artery of Scene 1 (src/scenes/scene1.js).
 *
 * Every world material is fogged (`fog: true`), so the world fade and the
 * calm glass of src/render/fog.js cover it (UI-08, UI-13), except the cyan
 * ring of mark 3: a cue, unfogged like Scene 3's tear cue. Nothing moves.
 * Placement rule (art notes): everything 1.5-2 m from the eye; the heart
 * spans -3 to +8 degrees of elevation, so a full panel (top +9.5) hides it
 * even with the head moved 0.15 m (QA m-11).
 *
 * Targets of S0-04: one flat quad per artery facing E (the interaction
 * system hits flat quads), 3.4 degrees wide with >= 1.2 degrees between two
 * quads (RU-11), placed over the visible part of each artery:
 *   Cockpit_Heart_LAD  the artery down the front groove (the answer)
 *   Cockpit_Heart_RCA  the right coronary artery (the student's left)
 *   Cockpit_Heart_CX   the circumflex branch (the student's right)
 */
import * as THREE from 'three';

import { EYE_Y } from '../core/layout.js';

const DEG = Math.PI / 180;
/** The shell backdrop behind mark 3 (src/index.js BACKGROUND). */
const BACKDROP = 0x0b1016;
const EYE = new THREE.Vector3(0, EYE_Y, 0);

/** The model's magnification (must equal MAG_MARKS[0] in strip-values.js). */
export const HEART_MODEL_MAG = 2;
/** F-177: 12 x 8 x 6 cm (length : width : thickness), drawn at 2x. */
const LEN = 0.12 * HEART_MODEL_MAG;
const RW = (0.08 * HEART_MODEL_MAG) / 2;
const THICK = 0.06 / 0.08; // thickness : width
const Y_APEX = -0.58 * LEN;
/** Share of the length where the coronary groove runs round the base. */
const S_GROOVE = 0.76;
/** F-156 at 2x: artery 4.5 mm outer -> 9 mm. F-179 at 2x: aorta about
 *  33 mm -> 66 mm, pulmonary trunk about 25 mm -> 50 mm. */
const ARTERY_R = 0.0045;
const FAT_R = 0.007;
const AORTA_R = 0.033;
const PULM_R = 0.025;
/** Long axis about 40 degrees from vertical, apex down and to the
 *  student's right (art notes, F-177 "apex to the left of the sternum"). */
const TILT_DEG = 40;
/** Elevation band the whole model must stay in (art notes). */
const ELEV_MIN = -2.8;
const ELEV_MAX = 7.8;

const COLORS = {
	muscle: 0x9a5f5a, // muted rose, not arterial red (art notes)
	atrium: 0x8c5652,
	fat: 0xd9c38a, // pale fat yellow
	artery: 0xcf9a8c, // paler than the muscle
	aorta: 0xc99286,
	room: 0x1f242b,
	floor: 0x1a1e23,
	backDisc: 0x14171b,
	ivory: 0xe9e0cc, // mark 2 wall (pale ivory, untinted)
	blood: 0xa8201a, // Blood Scarlet (art notes)
	slide: '#E6E2DA', // Slide Pale
};

function std(color, extra = {}) {
	return new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...extra });
}

/** Radius share of the heart's profile at s (0 apex .. 1 top of the base). */
function profile(s) {
	if (s <= S_GROOVE) {
		const u = s / S_GROOVE;
		return Math.pow(Math.max(0, 1 - (1 - u) * (1 - u)), 0.6);
	}
	const v = (s - S_GROOVE) / (1 - S_GROOVE);
	return Math.sqrt(Math.max(0, 1 - v * v)) * (1 - 0.15 * v);
}

/** A point on the heart's surface (model frame) at (azimuth, s), lifted by
 *  `lift` metres outwards. Azimuth 0 = the front (towards the student),
 *  +90 = the student's right. */
function onHeart(az, s, lift = 0) {
	const r = RW * profile(s) + lift;
	return new THREE.Vector3(r * Math.sin(az * DEG), Y_APEX + LEN * s, r * Math.cos(az * DEG) * THICK);
}

function tube(points, radius, material, name, radial = 10) {
	const curve = new THREE.CatmullRomCurve3(points);
	const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(12, points.length * 8), radius, radial, false), material);
	mesh.name = name;
	return mesh;
}

/** A path along the surface: [az, s] pairs, lifted. */
function surfacePath(pairs, lift) {
	return pairs.map(([az, s]) => onHeart(az, s, lift));
}

/**
 * The heart model at 2x (model frame: long axis along y before the tilt).
 * Paths of the three arteries are kept for the targets.
 */
function createHeart() {
	const group = new THREE.Group();
	group.name = 'Cockpit_Heart';
	const muscleMat = std(COLORS.muscle);
	const atriumMat = std(COLORS.atrium);
	const fatMat = std(COLORS.fat, { roughness: 0.7 });
	const arteryMat = std(COLORS.artery, { roughness: 0.6 });
	const greatMat = std(COLORS.aorta, { roughness: 0.6 });

	// Ventricles: a rounded cone (lathe), elliptic in section (8 : 6).
	const pts = [];
	for (let i = 0; i <= 40; i++) {
		const s = i / 40;
		pts.push(new THREE.Vector2(Math.max(1e-4, RW * profile(s)), Y_APEX + LEN * s));
	}
	const muscle = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), muscleMat);
	muscle.scale.z = THICK;
	muscle.name = 'Cockpit_Heart_Muscle';
	group.add(muscle);

	// Two atrial lumps on the base: the right atrium on the student's left,
	// the left atrium behind, on the student's right.
	const yb = Y_APEX + LEN * S_GROOVE;
	const ra = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), atriumMat);
	ra.scale.set(0.042, 0.036, 0.04);
	ra.position.set(-0.048, yb + 0.03, 0.006);
	ra.name = 'Cockpit_Heart_RightAtrium';
	const la = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), atriumMat);
	la.scale.set(0.04, 0.032, 0.036);
	la.position.set(0.04, yb + 0.026, -0.03);
	la.name = 'Cockpit_Heart_LeftAtrium';
	group.add(ra, la);

	// The great arteries as two separate tubes (F-179): the aorta from the
	// middle of the base, rising and arching back towards the patient's
	// left; the pulmonary trunk in front of it, to the student's right,
	// rising backwards. "Up in the room" is local (0.64, 0.77) after the
	// 40-degree tilt.
	const up = new THREE.Vector3(Math.sin(TILT_DEG * DEG), Math.cos(TILT_DEG * DEG), 0);
	const left = new THREE.Vector3(Math.cos(TILT_DEG * DEG), -Math.sin(TILT_DEG * DEG), 0); // patient's left (student's right)
	const back = new THREE.Vector3(0, 0, -1);
	const at = (base, ...terms) => {
		const v = base.clone();
		for (const [dir, k] of terms) v.addScaledVector(dir, k);
		return v;
	};
	const aRoot = new THREE.Vector3(-0.004, yb + 0.02, -0.002);
	const aorta = tube(
		[
			aRoot,
			at(aRoot, [up, 0.045]),
			at(aRoot, [up, 0.085], [left, 0.005], [back, 0.01]),
			at(aRoot, [up, 0.1], [left, 0.035], [back, 0.04]),
			at(aRoot, [up, 0.085], [left, 0.06], [back, 0.075]),
		],
		AORTA_R,
		greatMat,
		'Cockpit_Heart_Aorta',
		14,
	);
	const pRoot = new THREE.Vector3(0.03, yb - 0.004, 0.046);
	const pulmonary = tube(
		[pRoot, at(pRoot, [up, 0.04], [left, 0.004]), at(pRoot, [up, 0.07], [left, 0.018], [back, 0.03])],
		PULM_R,
		greatMat,
		'Cockpit_Heart_PulmonaryTrunk',
		14,
	);
	group.add(aorta, pulmonary);

	// Fat-filled grooves (F-177): the front groove between the ventricles
	// and the groove round the base; the arteries lie in them.
	const ladPath = [
		[24, 0.8],
		[21, 0.62],
		[16, 0.42],
		[10, 0.22],
		[4, 0.06],
	];
	const ringPath = [];
	for (let az = -170; az <= 170; az += 17) ringPath.push([az, S_GROOVE]);
	// Half sunk into the muscle: a pale band, the artery riding on it.
	const fatFront = tube(surfacePath(ladPath, -0.002), FAT_R, fatMat, 'Cockpit_Heart_FatFront');
	const fatRing = tube(surfacePath(ringPath, -0.002), FAT_R, fatMat, 'Cockpit_Heart_FatRing');
	group.add(fatFront, fatRing);

	// Arteries: the left main trunk (about 1.5 cm at 2x) from the aortic
	// root to the division into the LAD (down the front groove) and the
	// circumflex (round the base to the right and back); the RCA in the
	// base groove on the student's left (F-027, F-177).
	const lift = FAT_R - 0.002 + ARTERY_R * 0.2;
	const split = onHeart(24, 0.8, lift);
	const mainTrunk = tube([onHeart(14, 0.86, lift + 0.004), onHeart(19, 0.83, lift), split], ARTERY_R, arteryMat, 'Cockpit_Heart_LeftMain_Vessel');
	group.add(mainTrunk);
	const arteryPaths = {
		LAD: surfacePath(ladPath, lift),
		CX: [split, ...surfacePath([[38, S_GROOVE], [60, S_GROOVE], [85, S_GROOVE], [110, S_GROOVE], [135, S_GROOVE]], lift)],
		RCA: surfacePath([[-6, 0.84], [-25, S_GROOVE], [-50, S_GROOVE], [-75, S_GROOVE], [-100, S_GROOVE], [-125, S_GROOVE]], lift),
	};
	const arteries = {};
	for (const k of Object.keys(arteryPaths)) {
		arteries[k] = tube(arteryPaths[k], ARTERY_R, arteryMat, `Cockpit_Heart_${k}_Vessel`, 8);
		group.add(arteries[k]);
	}
	group.rotation.set(0, -8 * DEG, TILT_DEG * DEG);
	return { group, arteries, arteryPaths, red: arteryMat };
}

/** Angular position (yaw, elev in degrees) of a world point from E. */
function angles(p) {
	const dx = p.x - EYE.x;
	const dy = p.y - EYE.y;
	const dz = p.z - EYE.z;
	return { yaw: Math.atan2(dx, -dz) / DEG, elev: Math.atan2(dy, Math.hypot(dx, dz)) / DEG, dist: Math.hypot(dx, dy, dz) };
}

/** Elevation range of every vertex of `obj` (world) seen from E. */
function elevRange(obj) {
	obj.updateMatrixWorld(true);
	let lo = Infinity;
	let hi = -Infinity;
	const v = new THREE.Vector3();
	obj.traverse((o) => {
		if (!o.isMesh || !o.geometry || o.name.includes('Target')) return;
		const pos = o.geometry.attributes.position;
		for (let i = 0; i < pos.count; i += 3) {
			v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
			const e = angles(v).elev;
			if (e < lo) lo = e;
			if (e > hi) hi = e;
		}
	});
	return { lo, hi };
}

/**
 * Places the heart 1.5-2 m ahead with its whole height inside
 * [ELEV_MIN, ELEV_MAX]: the nearest distance at which it fits, centred in
 * the band.
 */
function placeHeart(group) {
	let d = 1.55;
	for (; d <= 2.0; d += 0.025) {
		group.position.set(0, EYE_Y, -d);
		const r0 = elevRange(group);
		const mid = (ELEV_MIN + ELEV_MAX) / 2 - (r0.lo + r0.hi) / 2;
		group.position.y = EYE_Y + Math.tan(mid * DEG) * d;
		const r = elevRange(group);
		if (r.lo >= ELEV_MIN && r.hi <= ELEV_MAX) break;
	}
	const r = elevRange(group);
	return { distance: Math.round(d * 1000) / 1000, elevLo: Math.round(r.lo * 10) / 10, elevHi: Math.round(r.hi * 10) / 10 };
}

/**
 * Invisible flat targets over the visible part of each artery, facing E.
 * 3.4 degrees wide; the LAD's quad stays where it is, the others move
 * apart until >= 1.2 degrees lie between two quads (RU-11).
 */
function arteryTargets(heart) {
	const WIDTH = 3.4;
	const GAP = 1.2;
	heart.group.updateMatrixWorld(true);
	const centre = new THREE.Vector3();
	heart.group.getWorldPosition(centre);
	const toE = EYE.clone().sub(centre).normalize();
	const rects = {};
	for (const key of ['LAD', 'RCA', 'CX']) {
		const pts = heart.arteryPaths[key];
		const curve = new THREE.CatmullRomCurve3(pts);
		let yaw = 0;
		let elev = 0;
		let lo = Infinity;
		let hi = -Infinity;
		let n = 0;
		for (let i = 0; i <= 30; i++) {
			const p = curve.getPoint(i / 30).applyMatrix4(heart.group.matrixWorld);
			// The side facing the student only.
			if (p.clone().sub(centre).dot(toE) < 0) continue;
			const a = angles(p);
			yaw += a.yaw;
			elev += a.elev;
			lo = Math.min(lo, a.elev);
			hi = Math.max(hi, a.elev);
			n++;
		}
		yaw /= Math.max(1, n);
		elev /= Math.max(1, n);
		const h = Math.min(8, Math.max(4.5, hi - lo + 1));
		rects[key] = { yaw, elev, w: WIDTH, h };
	}
	// Separate: RCA to the left of the LAD, CX to the right or above it.
	const sep = (a, b) => {
		const dx = Math.abs(a.yaw - b.yaw) - (a.w + b.w) / 2;
		const dy = Math.abs(a.elev - b.elev) - (a.h + b.h) / 2;
		return Math.max(dx, dy);
	};
	for (let k = 0; k < 40 && sep(rects.RCA, rects.LAD) < GAP; k++) rects.RCA.yaw -= 0.25;
	for (let k = 0; k < 40 && sep(rects.CX, rects.LAD) < GAP; k++) rects.CX.yaw += 0.25;
	for (let k = 0; k < 40 && sep(rects.CX, rects.RCA) < GAP; k++) rects.CX.yaw += 0.25;
	// Never drawn, but renderer.compile() still builds a program for it:
	// fog off gives it the key of Cockpit_LampMaterial (render review L-4).
	const mat = new THREE.MeshBasicMaterial({ visible: false, fog: false });
	const out = {};
	const dist = centre.distanceTo(EYE) - RW * THICK;
	for (const key of Object.keys(rects)) {
		const r = rects[key];
		const w = 2 * dist * Math.tan((r.w / 2) * DEG);
		const h = 2 * dist * Math.tan((r.h / 2) * DEG);
		const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
		mesh.name = `Cockpit_Heart_${key}`;
		const ce = Math.cos(r.elev * DEG);
		mesh.position.set(Math.sin(r.yaw * DEG) * ce * dist, EYE_Y + Math.sin(r.elev * DEG) * dist, -Math.cos(r.yaw * DEG) * ce * dist);
		mesh.lookAt(EYE);
		mesh.userData.rectDeg = { yaw: +r.yaw.toFixed(2), elev: +r.elev.toFixed(2), w: r.w, h: +r.h.toFixed(2) };
		out[key] = mesh;
	}
	return out;
}

/**
 * Mark 1 (10x): the same model five times larger (1.2 m long), the LAD's
 * middle at about 1.75 m, a little above the eye line.
 */
function createMark1(heart) {
	const g = new THREE.Group();
	g.name = 'World0_Mark1';
	const big = heart.group.clone(true);
	big.name = 'World0_Mark1_Heart';
	big.traverse((o) => {
		if (o !== big && o.name) o.name = o.name.replace(/^Cockpit_Heart/, 'World0_Mark1_Heart');
	});
	big.position.set(0, 0, 0);
	big.scale.setScalar(5);
	big.updateMatrixWorld(true);
	// Where the LAD's middle lands; move it to (yaw 0, elev +6, 1.6 m):
	// the surface then fills the window from 1.6 m backwards.
	const mid = new THREE.CatmullRomCurve3(heart.arteryPaths.LAD).getPoint(0.45).applyMatrix4(big.matrixWorld);
	const want = new THREE.Vector3(0, EYE_Y + Math.sin(6 * DEG) * 1.6, -Math.cos(6 * DEG) * 1.6);
	big.position.copy(want.sub(mid));
	g.add(big);
	return g;
}

/** Mark 2 (100x): the artery cut across; the vessel runs away into the
 *  dark at a slight angle, so its side is seen. */
function createMark2() {
	const g = new THREE.Group();
	g.name = 'World0_Mark2';
	const LUMEN_R = 0.15; // 30 cm lumen (F-156 at 100x)
	const OUTER_R = 0.225; // + 7.5 cm wall
	const LENGTH = 26;
	const vessel = new THREE.Group();
	vessel.name = 'World0_Mark2_Vessel';
	const wallMat = std(COLORS.ivory, { roughness: 0.75 });
	const outer = new THREE.Mesh(new THREE.CylinderGeometry(OUTER_R, OUTER_R, LENGTH, 48, 1, true), wallMat);
	outer.rotation.x = Math.PI / 2;
	outer.position.z = -LENGTH / 2;
	outer.name = 'World0_Mark2_Wall';
	const face = new THREE.Mesh(new THREE.RingGeometry(LUMEN_R, OUTER_R, 64), wallMat);
	face.name = 'World0_Mark2_CutFace';
	const blood = new THREE.Mesh(new THREE.CircleGeometry(LUMEN_R, 64), std(COLORS.blood, { roughness: 0.45, emissive: 0x3a0705 }));
	blood.position.z = -0.004;
	blood.name = 'World0_Mark2_Blood';
	vessel.add(outer, face, blood);
	// Cut face at 1.8 m, centre 4 degrees above the eye line, the vessel
	// turned 14 degrees so it runs off to the right into the dark.
	vessel.position.set(0, EYE_Y + Math.tan(4 * DEG) * 1.8, -1.8);
	vessel.rotation.set(-4 * DEG, -14 * DEG, 0);
	g.add(vessel);
	return g;
}

/** Field of mark 3: radius on the field and its distance. */
const FIELD_R = 0.75;
const FIELD_D = 1.55;
const CELL_D = 0.0078; // 7.8 mm (F-156 at 1000x)
const CELL_PITCH = 0.011; // centres 1.1 cm apart: a thin layer
/** Canvas of the field: 1024 px over 1.5 m at 1.55 m is about 20 px per
 *  degree, 1.3 times the headset's 15.2 (PERF_BUDGET E.5 rule 4); a cell
 *  is about 5 px across. The 2048 canvas was 16 MiB (render review
 *  2026-12-05 section 4). */
const FIELD_PX = 1024;

/** The smear, painted once into one canvas (no mipmaps). */
function paintSmear(edgeColor) {
	const canvas = document.createElement('canvas');
	canvas.width = FIELD_PX;
	canvas.height = FIELD_PX;
	const ctx = canvas.getContext('2d');
	const pxPerM = FIELD_PX / (2 * FIELD_R);
	const c = FIELD_PX / 2;
	ctx.fillStyle = COLORS.slide;
	ctx.fillRect(0, 0, FIELD_PX, FIELD_PX);
	// One cell sprite: a pink disc with a paler centre.
	const cellPx = CELL_D * pxPerM;
	const sz = Math.ceil(cellPx) + 4;
	const sprite = document.createElement('canvas');
	sprite.width = sz;
	sprite.height = sz;
	const s = sprite.getContext('2d');
	s.fillStyle = '#c9707a';
	s.beginPath();
	s.arc(sz / 2, sz / 2, cellPx / 2, 0, Math.PI * 2);
	s.fill();
	s.fillStyle = '#e2b3b5';
	s.beginPath();
	s.arc(sz / 2, sz / 2, cellPx * 0.2, 0, Math.PI * 2);
	s.fill();
	let seed = 11;
	const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
	const pitch = CELL_PITCH * pxPerM;
	const rowH = pitch * 0.866;
	for (let y = 0, row = 0; y < FIELD_PX; y += rowH, row++) {
		for (let x = (row % 2) * pitch * 0.5; x < FIELD_PX; x += pitch) {
			// A smear is not a perfect lattice: a small jitter, a few gaps.
			if (rnd() < 0.06) continue;
			const px = x + (rnd() - 0.5) * pitch * 0.25;
			const py = y + (rnd() - 0.5) * pitch * 0.25;
			if (Math.hypot(px - c, py - c) > FIELD_PX / 2) continue;
			ctx.drawImage(sprite, px - sz / 2, py - sz / 2);
		}
	}
	// Soft edge inside the canvas: the outer 12 % fade into the backdrop
	// colour. The field is OPAQUE (render B1 condition C2: it shares the
	// room's stock std + map program; an alpha fade would need a blended
	// key of its own).
	const rgb = `${(edgeColor >> 16) & 255},${(edgeColor >> 8) & 255},${edgeColor & 255}`;
	const g = ctx.createRadialGradient(c, c, c * 0.88, c, c, c);
	g.addColorStop(0, `rgba(${rgb},0)`);
	g.addColorStop(1, `rgba(${rgb},1)`);
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, FIELD_PX, FIELD_PX);
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.generateMipmaps = false;
	tex.minFilter = THREE.LinearFilter;
	tex.magFilter = THREE.LinearFilter;
	tex.name = 'World0_Mark3_Smear';
	return tex;
}

/**
 * Mark 3 (1000x): the smear on a pale field at 1.55 m, and a cyan ring
 * (0.8 degree radius, stroke 0.2 degree) 5 mm in front of the field round
 * the cell in `ringDir`.
 */
function createMark3(ringDir, edgeColor = BACKDROP) {
	const g = new THREE.Group();
	g.name = 'World0_Mark3';
	const fieldY = EYE_Y + Math.tan(5 * DEG) * FIELD_D;
	const field = new THREE.Mesh(
		new THREE.CircleGeometry(FIELD_R, 64),
		std(0xffffff, { map: paintSmear(edgeColor), roughness: 0.9 }),
	);
	field.position.set(0, fieldY, -FIELD_D);
	field.name = 'World0_Mark3_Field';
	g.add(field);
	// The ringed cell: where the ray from E in `ringDir` meets the field.
	const k = FIELD_D / Math.max(0.2, -ringDir.z);
	const px = ringDir.x * k;
	const py = EYE_Y + ringDir.y * k;
	const dist = Math.hypot(px, py - EYE_Y, FIELD_D);
	const rIn = dist * Math.tan(0.7 * DEG);
	const rOut = dist * Math.tan(0.9 * DEG);
	// Unfogged like every cyan cue (the tear cue of Scene 3): it stays the
	// anchor through the fade, and it shares Cockpit_CyanMaterial's program
	// (render review L-3).
	const ringMat = new THREE.MeshBasicMaterial({ color: 0x62d6e8, toneMapped: false, fog: false });
	const ring = new THREE.Mesh(new THREE.RingGeometry(rIn, rOut, 40), ringMat);
	ring.name = 'World0_Mark3_Ring';
	ring.position.set(px, py, -FIELD_D + 0.005);
	g.add(ring);
	// One cell drawn exactly at the ring's centre (the smear's lattice
	// does not promise one there).
	// Its flat colour as before (all emissive, no diffuse), now fogged like
	// the field and on the program of the other world0 materials (render
	// review L-4).
	const one = new THREE.Mesh(new THREE.CircleGeometry(CELL_D / 2, 16), std(0x000000, { emissive: 0xc9707a, roughness: 1 }));
	one.position.set(px, py, -FIELD_D + 0.002);
	one.name = 'World0_Mark3_Cell';
	g.add(one);
	return g;
}

/**
 * The room's sphere seen from inside with the default FrontSide: each
 * triangle's winding reversed and the normals turned inwards (the same
 * faces and lighting as BackSide, and the program of the other std()
 * materials; render review L-2).
 */
function insideOut(geometry) {
	const index = geometry.index.array;
	for (let i = 0; i < index.length; i += 3) {
		const b = index[i + 1];
		index[i + 1] = index[i + 2];
		index[i + 2] = b;
	}
	const normal = geometry.attributes.normal.array;
	for (let i = 0; i < normal.length; i++) normal[i] = -normal[i];
	return geometry;
}

/**
 * @param {{ ringDir?: THREE.Vector3, edgeColor?: number }} [o]  edgeColor:
 *   the backdrop the smear's soft edge fades into (the model room's Glass
 *   Calm under Update 01)
 * @returns {{ root, heart, targets, marks: THREE.Group[], placement,
 *   show(mark), setHighlight(key) }}
 */
export function createWorld0(o = {}) {
	const root = new THREE.Group();
	root.name = 'World0_Root';
	const room = new THREE.Mesh(insideOut(new THREE.SphereGeometry(14, 32, 16)), std(COLORS.room));
	room.name = 'World0_Room';
	room.position.y = EYE_Y;
	const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 48), std(COLORS.floor));
	floor.rotation.x = -Math.PI / 2;
	floor.position.y = -0.62;
	floor.name = 'World0_Floor';
	const heart = createHeart();
	const placement = placeHeart(heart.group);
	// A dark disc behind the model: it reads by contrast, not by size.
	const disc = new THREE.Mesh(new THREE.CircleGeometry(0.3, 48), std(COLORS.backDisc, { roughness: 1 }));
	disc.name = 'World0_HeartBackDisc';
	disc.position.copy(heart.group.position).add(new THREE.Vector3(0, 0, -0.35));
	disc.lookAt(EYE);
	const mark1 = createMark1(heart);
	const targets = arteryTargets(heart);
	const mark0 = new THREE.Group();
	mark0.name = 'World0_Mark0';
	mark0.add(room, floor, disc, heart.group);
	for (const k of Object.keys(targets)) mark0.add(targets[k]);
	const ringDir = o.ringDir || new THREE.Vector3(0.05, 0.2, -1).normalize();
	const marks = [mark0, mark1, createMark2(), createMark3(ringDir, o.edgeColor)];
	for (const m of marks) root.add(m);
	const highlight = std(0xe0a89a, { emissive: 0x62d6e8, emissiveIntensity: 0.45 });
	return {
		root,
		heart,
		targets,
		marks,
		/** Where the model stands (distance, elevation band), for audits. */
		placement,
		/** Mark 0-3 visible (4 = none: the artery of Scene 1 is shown). */
		show(mark) {
			root.visible = mark >= 0 && mark <= 3;
			marks.forEach((g, i) => (g.visible = i === mark));
		},
		/** Outline one artery (after the hit, or the skip). */
		setHighlight(key) {
			for (const k of Object.keys(heart.arteries)) heart.arteries[k].material = k === key ? highlight : heart.red;
		},
	};
}
