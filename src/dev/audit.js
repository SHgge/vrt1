/**
 * @file Dev-only scene audit (owner: qa-verifier).
 *
 * Numbers and assertions read from the live scene graph; printed by
 * `tools/audit.sh` (`[AUDIT] <json>`). Phase 0 covers the shell only.
 * Lesson assertions (scale ratios red cell : platelet : leukocyte,
 * cell-free layer, platelet margination, cell-type ratios, callout
 * anchors, exit/skip visibility, step completion) are added with the
 * scenes they test, each citing its docs/content/FACTS.md row.
 *
 * Assertions today:
 *   named-objects        the names other modules look up exist
 *   controllers-in-rig   both ray and grip spaces are children of Player
 *   ui-unobstructed      every `UI_*` panel is visible from each seated
 *                        eye height: no scene mesh lies between the eye
 *                        and the panel's centre or corners (VR BioLab
 *                        defect B-20: the microscope hid the menu from a
 *                        child's eye height)
 *   ui-within-view       every `UI_*` panel centre is within 35 degrees
 *                        of straight ahead from the seat, and between
 *                        0.5 m and 3 m away
 *   no-emoji-in-strings  src/lesson/strings.js holds only the closed
 *                        character list of UI_RULES UI-37 («×» only
 *                        after a number, never a letter as «×»), and
 *                        no entry is empty
 *   page-text-from-strings  the page's own text (title, session button,
 *                        loading label) is a string of that table
 *   controller-models-loaded  (XR only) both hands are connected and each
 *                        grip space holds a loaded controller model - a
 *                        missing model file would otherwise go unnoticed
 *
 *
 * With `?dev=play&audit=1` (`bash tools/audit.sh dev=play`) the audit runs
 * at the END of the scripted playthrough and adds the assertions that
 * watched the run (src/dev/audit-run.js): controls-always-present,
 * texture-uploads, monitor, label-strip, text-fits, line-width, strip-fit,
 * head-keepout, flow-angular-speed.
 *
 * Known blind spots (QA review of T-001, defect 9; backlog H-09): five
 * sample points per panel, `UI_*` meshes and sprites never count as
 * blockers, only the panel centre is tested for the view angle.
 */

import * as THREE from 'three';

import { STRINGS } from '../lesson/strings.js';

/** Seated eye heights a 13-15-year-old can have (AGENTS.md comfort rules). */
const EYE_HEIGHTS = [1.1, 1.2, 1.35];
const REQUIRED_NAMES = [
	'Player',
	'Camera',
	'Cockpit_Root',
	'Cockpit_Floor',
	'Cockpit_Frame',
	'Cockpit_Console',
	'UI_LaunchPanel',
];
const INVENTORY_PREFIXES = ['Cockpit_', 'UI_', 'Artery_', 'Cell_', 'Device_', 'Lesion_', 'Clot_'];
const MAX_VIEW_ANGLE_DEG = 35;
/**
 * Student-facing text: exactly the closed list of docs/agent/UI_RULES.md
 * UI-37 (second revision, 2026-12-03). The 35 Mongolian Cyrillic letters in
 * both cases (А-Я, Ё, Ө, Ү), the digits, the space U+0020 and the no-break
 * space U+00A0, and 17 signs: . , : ; ! ? ( ) % - (U+002D) – (U+2013)
 * — (U+2014) / (U+002F) × (U+00D7) = (U+003D) « » (U+00AB, U+00BB).
 * Written with escapes so that no look-alike can hide in the source.
 */
const ALLOWED_TEXT =
	/^[\u0410-\u044F\u0401\u0451\u04E8\u04E9\u04AE\u04AF0-9 \u00A0.,:;!?()%\-\u2013\u2014/\u00D7=\u00AB\u00BB]+$/;
/** UI-37: «×» only after a number (a digit, or a digit and a no-break space). */
const TIMES_NOT_AFTER_NUMBER = /(?:^|[^0-9\u00A0])\u00D7|(?:^|[^0-9])\u00A0\u00D7/;
/** UI-37: a letter «х» / «x» is never a multiplication sign (between or right after digits). */
const LETTER_AS_TIMES = /[0-9]\u00A0?[\u0445\u0425xX](?![\u0400-\u04FF])|[0-9][\u0445\u0425xX][0-9]/;

function mm(metres) {
	return Math.round(metres * 1000);
}

function isEffectivelyVisible(obj) {
	for (let o = obj; o; o = o.parent) if (!o.visible) return false;
	return true;
}

function meshTriangles(mesh) {
	const g = mesh.geometry;
	if (!g) return 0;
	const count = g.index
		? g.index.count
		: g.attributes.position
			? g.attributes.position.count
			: 0;
	const instances = mesh.isInstancedMesh ? mesh.count : 1;
	return Math.floor(count / 3) * instances;
}

function subtreeStats(root) {
	let meshes = 0;
	let triangles = 0;
	const materials = new Set();
	root.traverse((obj) => {
		if (!obj.isMesh || !isEffectivelyVisible(obj)) return;
		meshes++;
		triangles += meshTriangles(obj);
		const list = Array.isArray(obj.material) ? obj.material : [obj.material];
		for (const m of list) if (m) materials.add(m.uuid);
	});
	return { meshes, triangles, materials: materials.size };
}

function sizeMm(obj) {
	const box = new THREE.Box3().setFromObject(obj);
	if (box.isEmpty()) return null;
	const size = box.getSize(new THREE.Vector3());
	return [mm(size.x), mm(size.y), mm(size.z)];
}

function isUnder(obj, ancestor) {
	for (let o = obj; o; o = o.parent) if (o === ancestor) return true;
	return false;
}

/** Names of the preview (Scenes 2-5, `preview=1`) that modules, the dev
 *  driver and the audits look up (world3 / world4 find Artery_Root2 / 3 by
 *  name; T-006 Wave 3C). */
const PREVIEW_NAMES = [
	'Artery_Root2',
	'Artery_Root3',
	'Device_Root4',
	'Artery_Wall_ScanZone',
	'Artery_TearCue',
	'UI_Callout_WallWindow',
	'Cockpit_AgeDial',
	'Cockpit_TimeDial',
	'Cockpit_ClockDial',
	'Cockpit_TracerButton2',
	'Cockpit_MapSlot',
	'Cockpit_MapSlot3',
	'Cockpit_HeartWallSlot',
	'Cockpit_ScanPlate3',
	'Cockpit_CatheterButton',
	'Cockpit_PressureGauge',
	'Device_AngioScreen',
];

/**
 * Route V (`preview=1&u02=1`, T-008): the preview chunk of Scenes 2-5 is not
 * loaded; the names the route V audits and lookups use instead (UI-168
 * `UI_Far`, the body room, the side layout, the badge, the cutaway world).
 */
const U02_NAMES = ['UI_Far', 'U02_World', 'Room_U02', 'Room_Logo', 'Body_Root', 'Body_Model', 'Body_Skin', 'Body_Heart', 'U02_CutawayWorld', 'UI_SideCard', 'UI_LabelStrip_Side', 'Cockpit_Badge', 'Cockpit_Monitor'];

function isU02Location() {
	return typeof location !== 'undefined' && /[?&]preview=1(&|$)/.test(location.search) && /[?&]u02=1(&|$)/.test(location.search);
}

function assertNamedObjects(scene) {
	const u02 = isU02Location();
	const preview = !u02 && (!!scene.getObjectByName('Artery_Root2') || /[?&]preview=1/.test(typeof location !== 'undefined' ? location.search : ''));
	const names = u02 ? [...REQUIRED_NAMES, ...U02_NAMES] : preview ? [...REQUIRED_NAMES, ...PREVIEW_NAMES] : REQUIRED_NAMES;
	const missing = names.filter((name) => !scene.getObjectByName(name));
	return {
		id: 'named-objects',
		pass: missing.length === 0,
		detail: missing.length
			? `missing: ${missing.join(', ')}`
			: `${names.length} names found${preview ? ' (with the preview names of Scenes 2-5)' : u02 ? ' (with the route V names)' : ''}`,
	};
}

function assertControllersInRig(scene) {
	const player = scene.getObjectByName('Player');
	const names = [
		'Controller_Ray_0',
		'Controller_Ray_1',
		'Controller_Grip_0',
		'Controller_Grip_1',
	];
	const bad = names.filter((name) => {
		const obj = scene.getObjectByName(name);
		return !obj || obj.parent !== player;
	});
	return {
		id: 'controllers-in-rig',
		pass: !!player && bad.length === 0,
		detail: bad.length
			? `not a child of Player: ${bad.join(', ')}`
			: 'ray and grip spaces of both hands are in the rig',
	};
}

function uiPanels(scene) {
	const panels = [];
	scene.traverse((obj) => {
		if (
			obj.isMesh &&
			obj.name.indexOf('UI_') === 0 &&
			isEffectivelyVisible(obj)
		)
			panels.push(obj);
	});
	return panels;
}

/** Centre and four inset corners of a plane mesh, in world space. */
function panelSamplePoints(mesh) {
	const g = mesh.geometry;
	g.computeBoundingBox();
	const b = g.boundingBox;
	const cx = (b.min.x + b.max.x) / 2;
	const cy = (b.min.y + b.max.y) / 2;
	const hx = ((b.max.x - b.min.x) / 2) * 0.92;
	const hy = ((b.max.y - b.min.y) / 2) * 0.92;
	return [
		[cx, cy],
		[cx - hx, cy - hy],
		[cx + hx, cy - hy],
		[cx - hx, cy + hy],
		[cx + hx, cy + hy],
	].map(([x, y]) => mesh.localToWorld(new THREE.Vector3(x, y, 0)));
}

function assertUiUnobstructed(scene) {
	const panels = uiPanels(scene);
	const blockers = [];
	scene.traverse((obj) => {
		if (!obj.isMesh || !isEffectivelyVisible(obj)) return;
		if (obj.name.indexOf('UI_') === 0) return;
		// Controllers move with the hands; they are not part of the scene layout.
		const player = scene.getObjectByName('Player');
		if (player && isUnder(obj, player)) return;
		blockers.push(obj);
	});
	const raycaster = new THREE.Raycaster();
	const eye = new THREE.Vector3();
	const dir = new THREE.Vector3();
	const problems = [];
	for (const panel of panels) {
		const points = panelSamplePoints(panel);
		for (const height of EYE_HEIGHTS) {
			eye.set(0, height, 0);
			for (let i = 0; i < points.length; i++) {
				const reach = points[i].distanceTo(eye);
				dir.copy(points[i]).sub(eye).normalize();
				raycaster.set(eye, dir);
				raycaster.far = reach - 0.001;
				const hits = raycaster.intersectObjects(blockers, false);
				if (hits.length) {
					problems.push(
						`${panel.name} point ${i} hidden by ${hits[0].object.name || hits[0].object.type} from eye ${height} m`,
					);
				}
			}
		}
	}
	return {
		id: 'ui-unobstructed',
		pass: panels.length > 0 && problems.length === 0,
		detail: problems.length
			? problems.slice(0, 6).join('; ')
			: `${panels.length} panel(s) clear from eye heights ${EYE_HEIGHTS.join(', ')} m`,
	};
}

function assertUiWithinView(scene) {
	const panels = uiPanels(scene);
	const eye = new THREE.Vector3(0, 1.2, 0);
	const forward = new THREE.Vector3(0, 0, -1);
	const centre = new THREE.Vector3();
	const problems = [];
	const seen = [];
	for (const panel of panels) {
		panel.getWorldPosition(centre);
		const distance = centre.distanceTo(eye);
		const angle = (centre.clone().sub(eye).angleTo(forward) * 180) / Math.PI;
		seen.push(
			`${panel.name} ${distance.toFixed(2)} m, ${angle.toFixed(1)} deg`,
		);
		// Route V (UI-161): the teacher mark stands beside the split bar at
		// yaw -32, elevation -21.5 (37.9 degrees off-axis) by decision; it is
		// the teacher's mark, never read or pressed by the student.
		const teacherMarkV = panel.name === 'UI_TeacherMark' && isU02Location();
		if (angle > MAX_VIEW_ANGLE_DEG && teacherMarkV) seen[seen.length - 1] += ' (route V teacher mark, UI-161: allowed)';
		else if (angle > MAX_VIEW_ANGLE_DEG)
			problems.push(
				`${panel.name} is ${angle.toFixed(1)} deg off the forward axis`,
			);
		if (distance < 0.5 || distance > 3)
			problems.push(`${panel.name} is ${distance.toFixed(2)} m away`);
	}
	return {
		id: 'ui-within-view',
		pass: panels.length > 0 && problems.length === 0,
		detail: problems.length ? problems.join('; ') : seen.join('; '),
	};
}

function assertStrings() {
	const bad = [];
	for (const key of Object.keys(STRINGS)) {
		const value = STRINGS[key];
		if (typeof value !== 'string') bad.push(`${key}: not a string`);
		else if (!ALLOWED_TEXT.test(value)) bad.push(`${key}: "${value}"`);
		else if (TIMES_NOT_AFTER_NUMBER.test(value))
			bad.push(`${key}: "×" not after a number: "${value}"`);
		else if (LETTER_AS_TIMES.test(value))
			bad.push(`${key}: a letter used as "×": "${value}"`);
	}
	return {
		id: 'no-emoji-in-strings',
		pass: bad.length === 0,
		detail: bad.length
			? bad.join('; ')
			: `${Object.keys(STRINGS).length} strings: only the characters of UI_RULES UI-37`,
	};
}

function assertPageText() {
	const known = new Set(Object.values(STRINGS));
	const found = { title: document.title };
	const button = document.getElementById('VRButton');
	if (button) found.sessionButton = button.textContent;
	const label = document.querySelector('#loading-overlay .label');
	if (label) found.loadingLabel = label.textContent;
	const bad = Object.keys(found).filter((key) => !known.has(found[key]));
	return {
		id: 'page-text-from-strings',
		pass: bad.length === 0,
		detail: bad.length
			? bad.map((key) => `${key}: "${found[key]}"`).join('; ')
			: `${Object.keys(found).join(', ')} are strings of the table`,
	};
}

function assertControllerModels(controllers) {
	const problems = [];
	for (const hand of ['left', 'right']) {
		const c = controllers && controllers[hand];
		if (!c) {
			problems.push(`${hand}: not connected`);
			continue;
		}
		let meshes = 0;
		c.mesh.traverse((obj) => {
			if (obj.isMesh) meshes++;
		});
		if (meshes === 0) problems.push(`${hand}: no model under the grip space`);
	}
	return {
		id: 'controller-models-loaded',
		pass: problems.length === 0,
		detail: problems.length
			? problems.join('; ')
			: 'both hands connected, a model loaded for each',
	};
}

/**
 * @param {{ scene: object, camera: object, renderer: object }} globals
 * @param {{ view?: string|null, xr?: object|null, run?: object[]|null }} [context]
 * @returns {object} JSON-serialisable audit
 */
export function runAudit(globals, context = {}) {
	const { scene, renderer } = globals;
	scene.updateMatrixWorld(true);

	const totals = subtreeStats(scene);
	const info = renderer.info;
	const inventory = [];
	scene.traverse((obj) => {
		if (!obj.name) return;
		if (!INVENTORY_PREFIXES.some((prefix) => obj.name.indexOf(prefix) === 0))
			return;
		// Top level of each family only: skip objects whose parent is listed too.
		const parentListed =
			obj.parent &&
			INVENTORY_PREFIXES.some(
				(prefix) => obj.parent.name.indexOf(prefix) === 0,
			);
		if (parentListed && obj.parent.name !== 'Cockpit_Root') return;
		const stats = subtreeStats(obj);
		inventory.push({ name: obj.name, ...stats, sizeMm: sizeMm(obj) });
	});

	return {
		state: { view: context.view || null, xr: context.xr || null },
		totals: {
			...totals,
			drawCalls: info.render.calls,
			renderedTriangles: info.render.triangles,
			geometries: info.memory.geometries,
			textures: info.memory.textures,
			programs: info.programs ? info.programs.length : null,
		},
		inventory,
		assertions: [
			assertNamedObjects(scene),
			assertControllersInRig(scene),
			assertUiUnobstructed(scene),
			assertUiWithinView(scene),
			assertStrings(),
			assertPageText(),
			...(context.xr ? [assertControllerModels(globals.controllers)] : []),
			// `dev=play&audit=1`: the assertions watched during the
			// playthrough (src/dev/audit-run.js).
			...(context.run || []),
		],
	};
}
