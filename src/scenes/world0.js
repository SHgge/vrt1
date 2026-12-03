/**
 * @file The world of Scene 0 (owner: lesson-designer for composition; the
 * look is first pass and is the art owner's to replace: ART_BIBLE).
 *
 * SCENES Scene 0: a still, softly lit room round the cockpit; a heart model
 * the size of a football in the world window, 1.0 m or more from the eye
 * (UI-42), its coronary arteries drawn on the outside; it is a model and
 * does not beat. The magnification dial's first four marks are STILL
 * pictures (S0-06): the heart; the artery on its surface; the open channel;
 * cells as dots, as under the school microscope, with one dot ringed. The
 * fifth mark is the artery of Scene 1 (src/scenes/scene1.js).
 *
 * Every material is fogged (`fog: true`), so the world fade and the calm
 * glass of src/render/fog.js cover it (UI-08, UI-13). Nothing here moves.
 *
 * Targets of S0-04: one flat quad per artery facing E (the interaction
 * system hits flat quads), >= 3 degrees wide with >= 1 degree gaps (RU-11):
 *   Cockpit_Heart_LAD  the artery down the front (the answer)
 *   Cockpit_Heart_RCA  the right coronary artery (the student's left)
 *   Cockpit_Heart_CX   the circumflex branch (the student's right)
 */
import * as THREE from 'three';

import { EYE_Y } from '../core/layout.js';

const DEG = Math.PI / 180;
/** Heart centre: 1.6 m ahead and 5 degrees above the eye line (zone W),
 *  BEHIND the UI shell (1.25 m): nearer, it poked through every full
 *  panel. Its 0.22 m diameter is then about 8 degrees (UI-42: >= 1.0 m). */
const HEART_POS = new THREE.Vector3(0, EYE_Y + 0.14, -1.6);
const HEART_R = 0.11;

function std(color, extra = {}) {
	const m = new THREE.MeshStandardMaterial({ color, roughness: 0.65, metalness: 0, ...extra });
	return m;
}

/** A tube along points (in the heart's frame). */
function vessel(points, radius, material, name) {
	const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
	const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, radius, 8, false), material);
	mesh.name = name;
	return mesh;
}

/** A point on the heart's ellipsoid surface at (azimuth, height share). */
function onHeart(az, h, lift = 1.03) {
	const y = h * 1.25 * HEART_R;
	const r = Math.sqrt(Math.max(0, 1 - h * h)) * HEART_R * lift;
	return [r * Math.sin(az * DEG), y, r * Math.cos(az * DEG) * 0.9];
}

function createHeart() {
	const group = new THREE.Group();
	group.name = 'Cockpit_Heart';
	group.position.copy(HEART_POS);
	// Apex down and to the student's right (the patient's left), as a heart
	// sits in the chest seen from the front.
	group.rotation.set(0, 0, 18 * DEG);
	const muscle = new THREE.Mesh(new THREE.SphereGeometry(HEART_R, 40, 28), std(0x9c4a3e));
	muscle.scale.set(1, 1.25, 0.9);
	muscle.name = 'Cockpit_Heart_Muscle';
	group.add(muscle);
	const top = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.07, 20), std(0xb46a5c));
	top.position.set(0.01, HEART_R * 1.25, -0.01);
	top.name = 'Cockpit_Heart_Vessels';
	group.add(top);
	const red = std(0xc0453a);
	const arteries = {
		LAD: vessel([onHeart(8, 0.85), onHeart(6, 0.4), onHeart(4, 0), onHeart(2, -0.5), onHeart(0, -0.9)], 0.0055, red, 'Cockpit_Heart_LAD_Vessel'),
		RCA: vessel([onHeart(-20, 0.8), onHeart(-55, 0.55), onHeart(-80, 0.2), onHeart(-95, -0.25), onHeart(-100, -0.6)], 0.0055, red, 'Cockpit_Heart_RCA_Vessel'),
		CX: vessel([onHeart(25, 0.82), onHeart(60, 0.6), onHeart(85, 0.3), onHeart(100, -0.1), onHeart(110, -0.45)], 0.0055, red, 'Cockpit_Heart_CX_Vessel'),
	};
	for (const k of Object.keys(arteries)) group.add(arteries[k]);
	return { group, arteries, red };
}

/**
 * Invisible flat targets over the three arteries, facing E (world frame).
 * Width 3.4 degrees, 1.2 degrees apart; height 11 degrees.
 */
function arteryTargets() {
	const at = (deg) => Math.tan(deg * DEG) * (Math.abs(HEART_POS.z) - HEART_R * 0.9);
	const mat = new THREE.MeshBasicMaterial({ visible: false });
	const out = {};
	const width = 3.4;
	const gap = 1.2;
	for (const [key, yawDeg] of [
		['RCA', -(width + gap)],
		['LAD', 0],
		['CX', width + gap],
	]) {
		const z = -(Math.abs(HEART_POS.z) - HEART_R * 0.9);
		const w = 2 * Math.abs(z) * Math.tan((width / 2) * DEG);
		const h = 2 * Math.abs(z) * Math.tan(5.5 * DEG);
		const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
		mesh.name = `Cockpit_Heart_${key}`;
		mesh.position.set(at(yawDeg), HEART_POS.y, z);
		mesh.lookAt(0, EYE_Y, 0);
		out[key] = mesh;
	}
	return out;
}

/** Mark 1: the artery running on the heart's surface (nearer, larger). */
function createMark1() {
	const g = new THREE.Group();
	g.name = 'World0_Mark1';
	const surface = new THREE.Mesh(new THREE.SphereGeometry(9, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.35), std(0x8e4438));
	surface.rotation.x = Math.PI / 2;
	surface.position.set(0, EYE_Y, -12.5);
	const vesselMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 14, 32), std(0xc0453a));
	vesselMesh.rotation.z = 0.35;
	vesselMesh.position.set(0, EYE_Y - 0.2, -4.2);
	const fat = new THREE.Mesh(new THREE.SphereGeometry(1.2, 20, 12), std(0xd8c27a));
	fat.scale.set(1.6, 0.5, 1);
	fat.position.set(-2.4, EYE_Y - 1.4, -5);
	g.add(surface, vesselMesh, fat);
	return g;
}

/** Mark 2: the open channel, seen down its length. */
function createMark2() {
	const g = new THREE.Group();
	g.name = 'World0_Mark2';
	const tube = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 30, 48, 1, true), std(0xd7b9a8, { side: THREE.BackSide }));
	tube.rotation.x = Math.PI / 2;
	tube.position.set(0, EYE_Y, -17);
	const far = new THREE.Mesh(new THREE.CircleGeometry(2.4, 40), std(0x5a1410));
	far.position.set(0, EYE_Y, -31.5);
	const wall = new THREE.Mesh(new THREE.RingGeometry(2.4, 4.5, 48), std(0xb98a7a));
	wall.position.set(0, EYE_Y, -2.5);
	g.add(tube, far, wall);
	return g;
}

/**
 * Mark 3: cells as dots on a pale field, as under the school microscope;
 * one dot ringed in the direction `ringDir` (unit vector from E), where the
 * red cell of the last mark will hang (the art bible's anchor).
 */
function createMark3(ringDir) {
	const g = new THREE.Group();
	g.name = 'World0_Mark3';
	const dist = 6;
	const field = new THREE.Mesh(new THREE.CircleGeometry(4.6, 64), std(0xe9dcc6));
	field.position.set(0, EYE_Y, -dist - 0.02);
	g.add(field);
	const dotGeo = new THREE.CircleGeometry(0.06, 14);
	const n = 140;
	const dots = new THREE.InstancedMesh(dotGeo, std(0xb04234), n);
	dots.name = 'World0_Mark3_Dots';
	const m = new THREE.Matrix4();
	let seed = 11;
	const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
	for (let i = 0; i < n; i++) {
		const r = 4.3 * Math.sqrt(rnd());
		const a = rnd() * Math.PI * 2;
		m.makeTranslation(r * Math.cos(a), EYE_Y + r * Math.sin(a), -dist);
		dots.setMatrixAt(i, m);
	}
	g.add(dots);
	// The ringed dot, where the ray from E in `ringDir` meets the field.
	const k = dist / Math.max(0.2, -ringDir.z);
	const px = ringDir.x * k;
	const py = EYE_Y + ringDir.y * k;
	const one = new THREE.Mesh(dotGeo, std(0xb04234));
	one.position.set(px, py, -dist + 0.005);
	const ring = new THREE.Mesh(new THREE.RingGeometry(0.13, 0.17, 32), std(0x62d6e8, { emissive: 0x62d6e8, emissiveIntensity: 0.6 }));
	ring.name = 'World0_Mark3_Ring';
	ring.position.set(px, py, -dist + 0.01);
	g.add(one, ring);
	return g;
}

/**
 * @param {{ ringDir?: THREE.Vector3 }} [o]
 * @returns {{ root, heart, targets, marks: THREE.Group[], room, show(mark), setHighlight(key) }}
 */
export function createWorld0(o = {}) {
	const root = new THREE.Group();
	root.name = 'World0_Root';
	const room = new THREE.Mesh(new THREE.SphereGeometry(14, 32, 16), std(0x30363f, { side: THREE.BackSide }));
	room.name = 'World0_Room';
	room.position.y = EYE_Y;
	const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 48), std(0x262b31));
	floor.rotation.x = -Math.PI / 2;
	floor.position.y = -0.62;
	floor.name = 'World0_Floor';
	const heart = createHeart();
	const targets = arteryTargets();
	const mark0 = new THREE.Group();
	mark0.name = 'World0_Mark0';
	mark0.add(room, floor, heart.group);
	for (const k of Object.keys(targets)) mark0.add(targets[k]);
	const marks = [mark0, createMark1(), createMark2(), createMark3(o.ringDir || new THREE.Vector3(0.1, -0.05, -1).normalize())];
	for (const m of marks) root.add(m);
	const highlight = std(0xe0624f, { emissive: 0x62d6e8, emissiveIntensity: 0.35 });
	return {
		root,
		heart,
		targets,
		marks,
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
