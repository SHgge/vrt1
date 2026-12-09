/**
 * @file The control bar and the teacher mark: BEHAVIOUR and plates (owner:
 * xr-interaction-engineer; the words and icons are drawn by src/ui into
 * the label canvas through `drawLabels`).
 *
 * UI_RULES part D:
 *   UI-50  "Back to menu", "Calm view", "Skip step", left to right, in zone
 *          C (yaw -24 to +24, elevation -19.25 to -23.75); hit areas 12 /
 *          16.5 / 16.5 x 4.5 degrees with gaps of 1.5; operable by either
 *          ray and the mouse; never moved, never removed: a control without
 *          meaning in the current state is DIMMED; "Calm view" shows its
 *          CHOSEN state while the view is calm.
 *   UI-21  the calm target enters the calm view; while calm it leaves it.
 *   UI-51  "Back to menu" opens the menu (a calm state).
 *   UI-56  "Skip step" needs two presses: the first ARMS it (double
 *          outline and a drawn armed mark; the word does not change), the
 *          second inside 0.5-5 s skips; otherwise it disarms by itself.
 *   UI-55  the teacher mark: a small drawn square, 3 x 3 degrees, at yaw
 *          -28.5 to -25.5; a 3 s hold opens the teacher page; the progress
 *          ring appears after 0.5 s.
 *
 * Label canvas contract (for src/ui): 1280 x 128 px for the bar's 48
 * degrees of yaw, linear in yaw (UI-38), over a quad of `barLabelQuad()`
 * metres (pass it to src/ui `createBarLabelDrawer`), transparent background; draw each word
 * at TITLE size and its icon at the target's `iconSide`, in Panel Text.
 * `drawLabels(ctx, layout)` is called ONCE at build time (and again only
 * through `redrawLabels()`, never for a state change: UI-39). `layout` =
 * { width, height, targets: [{ id, x, y, w, h, iconSide }] } in canvas px.
 *
 * API:
 *   createControlBar({ interactions, drawLabels?, onMenu?, onSkip?,
 *     onSkipArmed?, onTeacher? }) -> bar
 *   bar.group                         `UI_ControlBar` (add to the scene):
 *                                     `UI_ControlBar_Menu`, `_Calm`, `_Skip`, `UI_TeacherMark`
 *   bar.update(nowSeconds)            once per frame (disarm timer, pulse)
 *   bar.setEnabled(id, on)            lesson: dim a control (e.g. skip in S0-01)
 *   bar.setHinted(id, on)             hint 3 outlines "Skip step" (UI-86)
 *   bar.redrawLabels()
 *   bar.rects()                       angular rectangles (audits)
 *   bar.log                           presses and arm / skip events (dev)
 */
import * as THREE from 'three';

import { PLATE_DARK, TARGET_STATE, createTargetPlate } from './target-plate.js';
import { SHELL_RADIUS, angularRect, placeOnShell, spanMetres } from './layout.js';
import { getSessionState, leaveCalm, requestCalm, setMode, subscribeSessionState } from './session-state.js';
import { haptic } from './haptics.js';

const DEG = Math.PI / 180;
/** UI-50: yaw ranges of the three targets, degrees. */
export const BAR_TARGETS = [
	{ id: 'menu', yaw: [-24, -12], iconSide: 'left' },
	{ id: 'calm', yaw: [-10.5, 6], iconSide: 'left' },
	{ id: 'skip', yaw: [7.5, 24], iconSide: 'right' },
];
const BAR_ELEV = -21.5;
const BAR_HEIGHT_DEG = 4.5;
const TEACHER_YAW = -27;
const TEACHER_DEG = 3;
const CANVAS_W = 1280;
const CANVAS_H = 128;
/** UI-56: the second press counts 0.5 s to 5 s after the first. */
const SKIP_MIN_S = 0.5;
const SKIP_MAX_S = 5;
/** UI-55: teacher hold 3 s; ring after 0.5 s. */
const TEACHER_HOLD_S = 3;
const TEACHER_RING_AFTER_S = 0.5;

/**
 * Width of a bar target plate facing E: its LOWER corners (the widest in
 * yaw on a flat quad below the eye) sit exactly on the yaw bounds of UI-50.
 */
function plateWidth(yawSpanDeg, d, elev = BAR_ELEV, heightDeg = BAR_HEIGHT_DEG) {
	return 2 * d * Math.cos((Math.abs(elev) + heightDeg / 2) * DEG) * Math.tan((yawSpanDeg / 2) * DEG);
}

/**
 * The bar's geometry: the standard one of UI-50, or a variant passed by a
 * route (route V: the calmer SPLIT bar of UI_RULES V.6 / BODY_UI.bar in
 * src/core/u02-layout.js, which leaves the body's legs free).
 * @returns {{ targets, elev, heightDeg, teacherYaw, palette, radiusDeg }}
 */
function barSpec(spec = null) {
	return {
		targets: (spec && spec.targets) || BAR_TARGETS,
		elev: spec && Number.isFinite(spec.elev) ? spec.elev : BAR_ELEV,
		heightDeg: spec && Number.isFinite(spec.heightDeg) ? spec.heightDeg : BAR_HEIGHT_DEG,
		teacherYaw: spec && Number.isFinite(spec.teacherYaw) ? spec.teacherYaw : TEACHER_YAW,
		palette: (spec && spec.palette) || PLATE_DARK,
		radiusDeg: (spec && spec.radiusDeg) || 0,
	};
}

/**
 * The quad the label canvas is drawn for, for src/ui's
 * `createBarLabelDrawer(words, barLabelQuad())`: the canvas is linear in
 * yaw over the bar's 48 degrees and each target plate shows its own
 * section, so the effective canvas width in metres is 1280 px over the
 * plates' pixel density (taken on the calm plate; the three differ by
 * < 1 %). Height: the plate height.
 */
export function barLabelQuad(d = SHELL_RADIUS, spec = null) {
	const b = barSpec(spec);
	const T = b.targets;
	const yawSpan = T[T.length - 1].yaw[1] - T[0].yaw[0];
	const calm = T[1];
	const span = calm.yaw[1] - calm.yaw[0];
	const pxPerMetre = ((span / yawSpan) * CANVAS_W) / plateWidth(span, d, b.elev, b.heightDeg);
	return { widthM: CANVAS_W / pxPerMetre, heightM: spanMetres(b.heightDeg, d), distance: d };
}

function labelTexture(canvas) {
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.generateMipmaps = true;
	tex.minFilter = THREE.LinearMipmapLinearFilter;
	tex.magFilter = THREE.LinearFilter;
	tex.anisotropy = 4;
	return tex;
}

function teacherMarkTexture(stroke = '#B9C1C9') {
	const c = document.createElement('canvas');
	c.width = c.height = 64;
	const ctx = c.getContext('2d');
	ctx.clearRect(0, 0, 64, 64);
	ctx.strokeStyle = stroke;
	ctx.lineWidth = 5;
	ctx.strokeRect(20, 20, 24, 24);
	return labelTexture(c);
}

/**
 * @param {{
 *   interactions: import('./interactions.js').InteractionSystem,
 *   drawLabels?: (ctx: CanvasRenderingContext2D, layout: object) => void,
 *   onMenu?: (source: object) => void,
 *   onSkip?: (source: object) => void,
 *   onSkipArmed?: (armed: boolean) => void,
 *   onTeacher?: (source: object) => void,
 *   spec?: object,   // route variant (barSpec): targets, elev, heightDeg, teacherYaw, palette, radiusDeg
 * }} options
 */
export function createControlBar({
	interactions,
	drawLabels = null,
	onMenu = () => setMode('menu', 'bar-menu'),
	onSkip = () => {},
	onSkipArmed = () => {},
	onTeacher = () => setMode('teacher', 'teacher-mark'),
	spec = null,
}) {
	const d = SHELL_RADIUS;
	const B = barSpec(spec);
	const TARGETS = B.targets;
	const height = spanMetres(B.heightDeg, d);
	const yawMin = TARGETS[0].yaw[0];
	const yawSpan = TARGETS[TARGETS.length - 1].yaw[1] - yawMin;

	const canvas = document.createElement('canvas');
	canvas.width = CANVAS_W;
	canvas.height = CANVAS_H;
	const texture = labelTexture(canvas);
	// The canvas spans the bar's 48 degrees of yaw linearly; each target
	// shows its own section on its own plate.
	const layout = {
		width: CANVAS_W,
		height: CANVAS_H,
		targets: TARGETS.map((t) => ({
			id: t.id,
			x: Math.round(((t.yaw[0] - yawMin) / yawSpan) * CANVAS_W),
			y: 0,
			w: Math.round(((t.yaw[1] - t.yaw[0]) / yawSpan) * CANVAS_W),
			h: CANVAS_H,
			iconSide: t.iconSide,
		})),
	};
	function redrawLabels() {
		const ctx = canvas.getContext('2d');
		ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
		if (drawLabels) drawLabels(ctx, layout);
		texture.needsUpdate = true;
	}
	redrawLabels();

	// One plate per target, each facing E at its own yaw: a single flat
	// 48-degree quad would leave zone C at its ends (its edges rise to
	// elevation -17.5 there).
	const group = new THREE.Group();
	group.name = 'UI_ControlBar';
	const plates = {};
	const plateTargets = {};
	for (const t of TARGETS) {
		const width = plateWidth(t.yaw[1] - t.yaw[0], d, B.elev, B.heightDeg);
		const rect = { id: t.id, x: 0, y: 0, w: width, h: height };
		const p = createTargetPlate({
			name: `UI_ControlBar_${t.id[0].toUpperCase()}${t.id.slice(1)}`,
			width,
			height,
			targets: [rect],
			map: texture,
			uv: [(t.yaw[0] - yawMin) / yawSpan, 0, (t.yaw[1] - t.yaw[0]) / yawSpan, 1],
			palette: B.palette,
			radiusDeg: B.radiusDeg,
		});
		placeOnShell(p.mesh, (t.yaw[0] + t.yaw[1]) / 2, B.elev, d);
		group.add(p.mesh);
		plates[t.id] = p;
		plateTargets[t.id] = rect;
	}
	/** Same calls as one plate, routed by target id. */
	const plate = {
		targets: new Map(TARGETS.map((t) => [t.id, plateTargets[t.id]])),
		meshOf: (id) => plates[id].mesh,
		setState: (id, v) => plates[id].setState(id, v),
		getState: (id) => plates[id].getState(id),
		setHover: (id, on) => plates[id].setHover(id, on),
		setPressed: (id, on) => plates[id].setPressed(id, on),
		setTime: (t) => {
			for (const id in plates) plates[id].setTime(t);
		},
	};

	const teacherSize = spanMetres(TEACHER_DEG, d);
	const teacher = createTargetPlate({
		name: 'UI_TeacherMark',
		width: teacherSize,
		height: teacherSize,
		targets: [{ id: 'teacher', x: 0, y: 0, w: teacherSize, h: teacherSize }],
		map: teacherMarkTexture(B.palette === PLATE_DARK ? '#B9C1C9' : `#${new THREE.Color(B.palette.dim).getHexString()}`),
		palette: B.palette,
		radiusDeg: B.radiusDeg,
	});
	placeOnShell(teacher.mesh, B.teacherYaw, B.elev, d);
	group.add(teacher.mesh);

	const enabledByLesson = { menu: true, calm: true, skip: true };
	const hinted = { menu: false, calm: false, skip: false };
	let armedAt = -1;
	const log = [];
	const now = () => performance.now() / 1000;
	function note(event, extra = {}) {
		log.push({ t: Math.round(now() * 1000) / 1000, event, ...extra });
		if (log.length > 100) log.shift();
	}

	/** Meaning of each control in the current state (UI-50, UI-21, UI-25). */
	function meaningful(id) {
		const s = getSessionState();
		if (!enabledByLesson[id]) return false;
		if (id === 'menu') return s.mode !== 'menu';
		if (id === 'calm') return s.mode === 'running' || s.mode === 'calm';
		if (id === 'skip') return s.mode === 'running' || s.mode === 'pause';
		return true;
	}

	function refresh() {
		const s = getSessionState();
		for (const t of TARGETS) {
			let state = TARGET_STATE.idle;
			if (t.id === 'calm' && (s.mode === 'calm' || s.mode === 'pause')) state = TARGET_STATE.chosen;
			else if (t.id === 'menu' && s.mode === 'menu') state = TARGET_STATE.chosen;
			else if (!meaningful(t.id)) state = TARGET_STATE.dimmed;
			else if (t.id === 'skip' && armedAt >= 0) state = TARGET_STATE.armed;
			else if (hinted[t.id]) state = TARGET_STATE.hinted;
			plate.setState(t.id, state);
		}
	}

	function disarm(reason) {
		if (armedAt < 0) return;
		armedAt = -1;
		note('skip-disarmed', { reason });
		onSkipArmed(false);
		refresh();
	}

	const view = (id) => ({
		setHover: (on) => plate.setHover(id, on),
		setPressed: (on) => plate.setPressed(id, on),
	});

	const targets = [
		{
			id: 'menu',
			mesh: plates.menu.mesh,
			rect: plateTargets.menu,
			activeInCalm: true,
			enabled: () => meaningful('menu'),
			view: view('menu'),
			onPress: (source) => {
				note('menu', { hand: source.hand });
				disarm('menu');
				onMenu(source);
			},
		},
		{
			id: 'calm',
			mesh: plates.calm.mesh,
			rect: plateTargets.calm,
			activeInCalm: true,
			pressHaptic: false,
			enabled: () => meaningful('calm'),
			view: view('calm'),
			onPress: (source) => {
				const s = getSessionState();
				const acted = s.mode === 'calm' ? leaveCalm('bar-calm') : requestCalm('bar-calm');
				note(acted ? (s.mode === 'calm' ? 'calm-left' : 'calm-entered') : 'calm-ignored', {
					hand: source.hand,
				});
				if (acted && source.controller) haptic('calm', source.controller);
			},
		},
		{
			id: 'skip',
			mesh: plates.skip.mesh,
			rect: plateTargets.skip,
			activeInCalm: true,
			enabled: () => meaningful('skip'),
			view: view('skip'),
			onPress: (source) => {
				const t = now();
				if (armedAt < 0) {
					armedAt = t;
					note('skip-armed', { hand: source.hand });
					onSkipArmed(true);
					refresh();
					return;
				}
				const dt = t - armedAt;
				if (dt < SKIP_MIN_S) {
					note('skip-too-soon', { dt: Math.round(dt * 1000) / 1000 });
					return; // stays armed; the window is still open
				}
				armedAt = -1;
				note('skip', { hand: source.hand, dt: Math.round(dt * 1000) / 1000 });
				onSkipArmed(false);
				refresh();
				onSkip(source);
			},
		},
		{
			id: 'teacher',
			mesh: teacher.mesh,
			kind: 'hold',
			holdSeconds: TEACHER_HOLD_S,
			activeInCalm: true,
			enabled: () => getSessionState().mode !== 'teacher',
			view: {
				setHover: (on) => teacher.setHover('teacher', on),
				setPressed: (on) => teacher.setPressed('teacher', on),
				setProgress: (p) =>
					teacher.setProgress('teacher', p * TEACHER_HOLD_S >= TEACHER_RING_AFTER_S ? p : 0),
			},
			onHoldEnd: (completed, source) => {
				teacher.setProgress('teacher', 0);
				note(completed ? 'teacher-opened' : 'teacher-released', { hand: source.hand });
				if (completed) onTeacher(source);
			},
		},
	];
	for (const t of targets) interactions.registerTarget(t);

	subscribeSessionState((s, prev) => {
		if (s.mode !== prev.mode && !meaningful('skip')) disarm('state');
		refresh();
	});
	refresh();

	return {
		group,
		plate,
		teacher,
		targets,
		layout,
		log,
		update(t = now()) {
			if (armedAt >= 0 && t - armedAt > SKIP_MAX_S) disarm('timeout');
			if (hinted.menu || hinted.calm || hinted.skip) plate.setTime(t);
		},
		setEnabled(id, on) {
			if (!(id in enabledByLesson)) return;
			enabledByLesson[id] = !!on;
			if (id === 'skip' && !on) disarm('disabled');
			refresh();
		},
		setHinted(id, on) {
			if (!(id in hinted)) return;
			hinted[id] = !!on;
			refresh();
		},
		isSkipArmed: () => armedAt >= 0,
		redrawLabels,
		rects() {
			const out = {};
			for (const t of TARGETS) out[t.id] = angularRect(plates[t.id].mesh, plateTargets[t.id]);
			out.teacher = angularRect(teacher.mesh);
			return out;
		},
	};
}
