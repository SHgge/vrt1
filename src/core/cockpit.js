/**
 * @file Cockpit rest frame - PHASE 0 PLACEHOLDER (owner: xr-interaction-engineer;
 * look: cell-lookdev-artist).
 *
 * The cockpit is the student's rest frame: it is fixed to the play space
 * and never moves, which is the lesson's main protection against motion
 * sickness (AGENTS.md "Comfort and classroom rules"). This file only
 * proves the shell: a floor disc, an open frame and a console, in grey.
 * The real cockpit (shape, materials, displays, dial and scanner mounts)
 * is designed after Gate 1 from docs/art/ART_BIBLE.md.
 *
 * Names are part of the contract (audits and callouts look them up):
 *   Cockpit_Root, Cockpit_Floor, Cockpit_Frame, Cockpit_Console
 */
import * as THREE from 'three';

const FLOOR_RADIUS = 0.95;
const FRAME_RADIUS = 1.05;
const FRAME_HEIGHT = 2.05;
const STRUT_COUNT = 6;
/** Struts leave the forward 120 degrees open: nothing crosses the view. */
const OPEN_HALF_ANGLE = Math.PI / 3;
const CONSOLE_HEIGHT = 0.72;
const CONSOLE_DISTANCE = 0.62;

export function createCockpit() {
	const root = new THREE.Group();
	root.name = 'Cockpit_Root';

	const shell = new THREE.MeshStandardMaterial({
		color: 0x59636e,
		roughness: 0.62,
		metalness: 0.25,
	});
	shell.name = 'Cockpit_ShellMaterial';
	const dark = new THREE.MeshStandardMaterial({
		color: 0x20262d,
		roughness: 0.85,
		metalness: 0.05,
	});
	dark.name = 'Cockpit_DarkMaterial';

	const floor = new THREE.Mesh(
		new THREE.CylinderGeometry(FLOOR_RADIUS, FLOOR_RADIUS, 0.04, 48),
		dark,
	);
	floor.name = 'Cockpit_Floor';
	floor.position.y = -0.02;
	root.add(floor);

	const frame = new THREE.Group();
	frame.name = 'Cockpit_Frame';
	const ringGeometry = new THREE.TorusGeometry(FRAME_RADIUS, 0.025, 10, 64);
	const lowerRing = new THREE.Mesh(ringGeometry, shell);
	lowerRing.name = 'Cockpit_Frame_LowerRing';
	lowerRing.rotation.x = Math.PI / 2;
	lowerRing.position.y = 0.03;
	const upperRing = new THREE.Mesh(ringGeometry, shell);
	upperRing.name = 'Cockpit_Frame_UpperRing';
	upperRing.rotation.x = Math.PI / 2;
	upperRing.position.y = FRAME_HEIGHT;
	frame.add(lowerRing, upperRing);

	const strutGeometry = new THREE.CylinderGeometry(
		0.02,
		0.02,
		FRAME_HEIGHT,
		10,
	);
	const span = 2 * Math.PI - 2 * OPEN_HALF_ANGLE;
	for (let i = 0; i < STRUT_COUNT; i++) {
		// Angle 0 is straight ahead (-Z); struts are spread over the back arc.
		const angle = OPEN_HALF_ANGLE + (span * i) / (STRUT_COUNT - 1);
		const strut = new THREE.Mesh(strutGeometry, shell);
		strut.name = `Cockpit_Frame_Strut_${i}`;
		strut.position.set(
			Math.sin(angle) * FRAME_RADIUS,
			FRAME_HEIGHT / 2,
			-Math.cos(angle) * FRAME_RADIUS,
		);
		frame.add(strut);
	}
	root.add(frame);

	const consoleGroup = new THREE.Group();
	consoleGroup.name = 'Cockpit_Console';
	const desk = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 0.3), shell);
	desk.name = 'Cockpit_Console_Desk';
	desk.position.set(0, CONSOLE_HEIGHT, -CONSOLE_DISTANCE);
	desk.rotation.x = 0.35;
	const pedestal = new THREE.Mesh(
		new THREE.BoxGeometry(0.16, CONSOLE_HEIGHT, 0.12),
		dark,
	);
	pedestal.name = 'Cockpit_Console_Pedestal';
	pedestal.position.set(0, CONSOLE_HEIGHT / 2, -CONSOLE_DISTANCE - 0.08);
	consoleGroup.add(desk, pedestal);
	root.add(consoleGroup);

	return root;
}
