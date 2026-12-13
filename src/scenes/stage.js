/**
 * @file The stage of the lesson: every reading panel, the label strip, the
 * control bar, the magnification dial and the patient monitor, built ONCE
 * at boot (hidden), and the event bus between them and the step engine
 * (owner: lesson-designer for the logic of src/scenes).
 *
 * One reading panel at a time (UI_RULES zones: 1 panel): `show(kind,
 * content)` hides every other. In a calm state (src/core/session-state.js)
 * the reading panel is put away and the calm panel (system layout, UI-20)
 * or the menu (list layout, UI-51) stands in its place; leaving restores
 * the page exactly (UI-22: nothing is undone).
 *
 * Every press on a panel button becomes an engine event
 * { type: 'press', id, action: true }; plate targets of the scenes emit
 * their own events through `stage.emit`.
 *
 * Uploads (UI-39, QA m-1, m-2): at most ONE canvas is redrawn and uploaded
 * per frame, none in the frame a world fade starts (src/scenes/upload-gate.js,
 * shared with the read-out slot's pictures). A content change that redraws
 * waits for the lesson's part of the next frame (reading panels first, the
 * label strip last); `endFrame()` (lesson-app, after every update of the
 * frame) opens the next frame's upload.
 *
 * Label strip in a calm state (bio review M-6, QA m-9): the time value is
 * «Зогссон» and the note row is empty; the monitor note NOTE.note.25 is
 * never shown while the monitor is paused (`monitorLive` false).
 */
import * as THREE from 'three';

import { CALM_BUTTON, getCalmPanelSpec, getSessionState, pressCalmButton, setMode, subscribeSessionState } from '../core/session-state.js';
import { EYE_Y, ZONES as LAYOUT_ZONES, placeOnShell, zoneCentre } from '../core/layout.js';
import { STRINGS, lines } from '../lesson/strings.js';
import { applyHintTheme, updatePanelHints } from '../ui/panel.js';
import { barLabelQuad, createControlBar } from '../core/control-bar.js';
import { createBarLabelDrawer, createCaption, createFigurePage, createFullPanel, createLabelStrip } from '../ui/layouts.js';
import { createCardPanel, createListPanel, createQuestionPanel, createSystemPanel } from '../ui/read-layouts.js';
import { createTapTab, getTapMode, setTapMode } from '../core/tap-tab.js';
import { deferredPending, drainDeferred, endUploadFrame, takeUpload } from './upload-gate.js';
import { playCue, setReadingDuck } from '../audio/engine.js';
import { calmStrip } from './strip-values.js';
import { createMagDial } from '../core/dial.js';
import { createMonitor } from '../core/monitor.js';
import { haptic } from '../core/haptics.js';
import { holdCallouts } from '../ui/callout.js';
import { setPanelTheme } from '../ui/text.js';

/** UI-61: answers are inert for 1.0 s after their panel appears; other
 *  panel buttons for 0.5 s. */
const INERT_ANSWERS_S = 1.0;
const INERT_BUTTONS_S = 0.5;
/** UI-24: after 60 s in the calm view its second line changes. */
const CALM_LONG_S = 60;

const READING = ['caption', 'full', 'figure', 'question', 'cards', 'system'];

/**
 * Route V's V4 UI (D-054), registered by its own chunk (src/scenes/u02-world.js):
 * { createBar, createPausePanel, createEndPanel }. With a bar spec that says
 * `handle: true` the stage builds the pause handle (src/core/handle.js) in
 * place of the control bar, the pause panel in place of the calm panel (the
 * menu merges into it), and the END panel as reading kind 'end'.
 */
export const routeUi = {};
/** Route V body layout (D-043, UI_RULES V.3a): these page kinds go to the
 *  side reading card while the body is in view (L0-L2). */
const SIDE_KINDS = new Set(['caption', 'full', 'question', 'cards']);

/**
 * @param {{ scene: THREE.Scene, interactions: object, cockpit: THREE.Object3D,
 *   monitor?: { readout?: 'needle'|'ecg', ecgSource?: Function },
 * }} o
 *   `monitor`: route V (u02) builds the ECG-like trace instead of the
 *   needle (src/core/monitor.js `readout: 'ecg'`). V4 (D-054): the menu
 *   switch «Капсулаар аялах» lives on the pause panel's Settings page
 *   (src/core/handle.js); `menuRows` / `onMenuRow` are no longer read.
 *   Route V (D-043, UI_RULES V.3a / V.6; all passed from the u02 chunk, so
 *   the student chunk carries none of it): `theme: 'light'` builds every
 *   panel of the stage in the light panel style; `bodyLayout` =
 *   { createSideCard, createSideStrip, slot } (src/ui/side-panel.js,
 *   BODY_UI.slot) builds the side reading card and side strip
 *   (`setBodyLayout(on)` switches to them while the body is in view,
 *   under a covered frame); `bar` = BODY_UI.bar (`handle: true`: the V4
 *   pause handle, pause panel and END panel from `routeUi`); `farScale` = the UI_Far layer (D-045, FAR_UI).
 */
export function createStage({ scene: root, interactions, cockpit: rig, monitor: monitorOpts = null, theme = null, bodyLayout = null, bar: barOpt = null, farScale = 0 }) {
	// D-045 (route V, `farScale` from the u02 chunk): every panel, the bar,
	// the strip, the monitor and the slot instruments are built on the 1.25 m
	// shell INSIDE `UI_Far`, a still child of `Cockpit_Root` scaled by
	// `farScale` about E: they stand farther at the SAME angles (UI_RULES V.3a).
	const far = farScale ? new THREE.Group() : null;
	if (far) {
		far.name = 'UI_Far';
		far.position.y = EYE_Y * (1 - farScale);
		far.scale.setScalar(farScale);
		rig.add(far);
	}
	const scene = far || root;
	const cockpit = far || rig;
	let emitFn = () => false;
	const listeners = { calm: [], press: [] };
	const now = () => performance.now() / 1000;
	if (theme) {
		setPanelTheme(theme);
		applyHintTheme(theme);
	}
	const v4 = !!(barOpt && barOpt.handle && routeUi.createBar);
	/** V4 step plate (`stage.ui.setStep`): { n, cur, name, icon, seen }. */
	let step = null;
	const reading = v4 ? [...READING, 'end'] : READING;

	function onPanelPress(kind) {
		return (id, controller) => {
			const h = kind === 'calm' ? null : handleOf(kind);
			if (h) h.panel.pressFlash(id);
			if (controller) haptic('press', controller);
			playCue('SND-UI-PRESS');
			emit({ type: 'press', id, panel: kind, action: true });
		};
	}

	const handles = {
		caption: createCaption({ scene, onPress: onPanelPress('caption') }),
		full: createFullPanel({ scene, onPress: onPanelPress('full') }),
		figure: createFigurePage({ scene, onPress: onPanelPress('figure') }),
		question: createQuestionPanel({ scene, onPress: onPanelPress('question') }),
		cards: createCardPanel({ scene, onPress: onPanelPress('cards') }),
		system: createSystemPanel({ scene, onPress: onPanelPress('system') }),
	};
	if (v4) {
		handles.end = routeUi.createEndPanel({ scene, onPress: onPanelPress('end'), spec: barOpt.end });
	}
	// Route V body layout: ONE side card for the page kinds of SIDE_KINDS
	// (its presses report the kind shown) and the side strip.
	const side = bodyLayout ? bodyLayout.createSideCard({ scene, onPress: (id, controller) => onPanelPress(shown ? shown.kind : 'caption')(id, controller) }) : null;
	const sideStrip = bodyLayout ? bodyLayout.createSideStrip({ scene }) : null;
	let bodyOn = false;
	function handleOf(kind) {
		return bodyOn && side && SIDE_KINDS.has(kind) ? side : handles[kind];
	}
	/** The content a handle gets: the side card also needs the page kind
	 *  and whether a control-slot instrument stands under it. */
	function contentFor(kind, c) {
		if (!c || handleOf(kind) !== side) return c;
		return { ...c, page: kind, instrument: slotObjects.some((o) => o.role === 'control' && isShown(o.obj)) };
	}
	function isShown(obj) {
		const m = obj.mesh || obj.group;
		return !!(m && m.visible);
	}
	/** Every reading handle once (the side card included). */
	const readingHandles = () => (side ? [...reading.map((k) => handles[k]), side] : reading.map((k) => handles[k]));
	function calmPress(id, controller) {
		// V4: the pause panel's own pages and tiles (src/core/handle.js).
		if (v4 && bar.pausePress(id)) {
			if (controller) haptic('press', controller);
			playCue('SND-UI-PRESS');
			return;
		}
		// A calm pause of two pages (C2-01): its first "continue" turns
		// the page inside the calm state (src/scenes/calm-pause.js).
		if (id === 'pause-next') {
			if (controller) haptic('press', controller);
			playCue('SND-UI-PRESS');
			emit({ type: 'press', id, panel: 'calm', action: true });
			return;
		}
		if (id !== CALM_BUTTON.continue && id !== CALM_BUTTON.diagram) return;
		if (controller) haptic('calm', controller);
		if (v4 && id === CALM_BUTTON.continue) playCue('SND-RESUME');
		// "continue" = leaveCalm; "as a diagram" (Scene 3) = leave into the
		// diagram version with the glass kept closed (session-state).
		const left = pressCalmButton(id, id === CALM_BUTTON.continue ? 'continue' : 'calm-diagram');
		emit({ type: 'press', id, panel: 'calm', action: true, left });
	}
	const calmPanel = v4 ? routeUi.createPausePanel({ scene, onPress: calmPress, spec: barOpt.pause }) : createSystemPanel({ scene, name: 'UI_CalmPanel', onPress: calmPress });
	const menuPanel = createListPanel({
		scene,
		onPress: (id, controller) => {
			if (controller) haptic('press', controller);
			playCue('SND-UI-PRESS');
			// "Tap instead of hold" (UI-67): the one session option; the tap
			// tab and the catheter controls follow it (UI J.12 ruling 2).
			if (id === 'menu-tap') setTapMode(!getTapMode(), 'menu');
			else if (id === 'menu-continue') setMode('running', 'menu-continue');
			else if (id === 'menu-restart') {
				setMode('running', 'menu-restart');
				emit({ type: 'restart-scene', action: true });
			}
		},
	});
	for (const h of [...Object.values(handles), calmPanel, menuPanel]) interactions.registerPanel(h);
	if (side) interactions.registerPanel(side);

	const strip = createLabelStrip({ scene });
	/** The strip in use: the side strip in the body layout. */
	const activeStrip = () => (bodyOn && sideStrip ? sideStrip : strip);

	// Control bar (src/core) with src/ui's words and icons; route V (V4):
	// the pause handle (src/core/handle.js) with the same API.
	let barFit = null;
	let skipArmed = false;
	const onSkipArmed = (armed) => {
		skipArmed = armed;
		refreshHintLine();
	};
	const onSkip = () => emit({ type: 'skip', action: true });
	const drawer = v4 ? null : createBarLabelDrawer({ menu: STRINGS['BAR.btn.1'], calm: STRINGS['BAR.btn.2'], skip: STRINGS['BAR.btn.3'] }, barLabelQuad());
	const bar = v4
		? routeUi.createBar({
				interactions,
				spec: barOpt,
				onSkip,
				onSkipArmed,
				onRestart: () => emit({ type: 'restart-scene', action: true }),
				onPage: () => {
					if (!getSessionState().calm) return;
					commit(calmPanel, calmContent());
					calmPanel.panel.disabled = true;
					inertUntil = now() + INERT_BUTTONS_S;
				},
			})
		: createControlBar({
				interactions,
				drawLabels: (ctx, layout) => {
					barFit = drawer(ctx, layout);
				},
				onSkip,
				onSkipArmed,
			});
	if (v4) bar.attachTeacher(calmPanel.panel);
	scene.add(bar.group);

	// Magnification dial (src/core): its world swap is the scene's.
	let magStepFn = () => {};
	const magDial = createMagDial({
		interactions,
		side: 1,
		onStep: (index, source) => magStepFn(index, source),
		drawFace: drawMagFace,
	});
	magDial.group.visible = false;
	cockpit.add(magDial.group);

	// Patient monitor (src/core): read-out side, hidden until S0-04.
	const monitor = createMonitor({ side: -1, ...(monitorOpts || {}) });
	monitor.group.visible = false;
	cockpit.add(monitor.group);

	// The tap tab (UI J.12 ruling 2): ONE, above the control slot; a hold
	// step shows it (`stage.tapTab.show(true)`), its hint 2 offers it.
	const tapTab = createTapTab({ interactions, side: 1 });
	cockpit.add(tapTab.mesh);

	let controlSide = 1;
	let shown = null; // { kind, content }
	let hint = null; // hint line text in force on the shown page
	let inertUntil = 0;
	let calmSince = -1;
	let calmLong = false;
	let calmOverride = null;
	let pausePage = null;
	let stripContentNow = null;

	// One upload per frame (see the file header): every redraw waits for
	// the lesson's part of a frame and its free upload (upload-gate.js).
	const queued = new Map(); // handle -> content
	// The strip first (D-033 (1)): its honesty notes must change in the
	// frame the exhibit changes; a panel waiting one frame is harmless.
	const ORDER = [strip, ...(sideStrip ? [sideStrip] : []), ...readingHandles(), calmPanel, menuPanel];
	function commit(h, c) {
		if (!c || !h.wouldRedraw(c)) {
			queued.delete(h);
			h.setContent(c);
			return;
		}
		queued.set(h, c);
	}
	function drainUploads() {
		if (!queued.size) return;
		for (const h of ORDER) {
			if (!queued.has(h)) continue;
			const c = queued.get(h);
			if (h.wouldRedraw(c) && !takeUpload()) return;
			queued.delete(h);
			h.setContent(c);
		}
	}

	/** The strip as shown now: the scene's content, or its calm form. */
	function applyStrip() {
		const s = getSessionState();
		let c = stripContentNow;
		// V4 (UI-52 as amended, J.21): the read-out column is hidden in a calm
		// state (the pause panel stands there); the step plate heads the side strip.
		if (v4 && s.calm) c = null;
		else if (c && v4 && step && bodyOn) c = { ...c, step };
		if (c && s.calm) c = calmStrip(c);
		else if (c && !s.monitorLive && c.note === STRINGS['NOTE.note.25']) c = { values: c.values, note: '' };
		const active = activeStrip();
		commit(active, c);
		if (sideStrip) commit(active === strip ? sideStrip : strip, null);
	}
	const slotObjects = []; // { obj, role: 'control'|'readout', place(side) }

	function emit(e) {
		if (e.type === 'press') for (const fn of listeners.press) fn(e);
		return emitFn(e);
	}

	function hideReading(except = null) {
		const keep = except ? handleOf(except) : null;
		for (const h of readingHandles()) if (h !== keep) commit(h, null);
	}

	function applyShown() {
		hideReading(shown ? shown.kind : null);
		if (!shown) return;
		const c = hint !== null ? { ...shown.content, hint } : shown.content;
		commit(handleOf(shown.kind), contentFor(shown.kind, c));
	}

	function refreshHintLine() {
		if (!shown || getSessionState().calm) return;
		// UI-56: the armed skip says "press again" in the hint line.
		if (skipArmed) {
			commit(handleOf(shown.kind), contentFor(shown.kind, { ...shown.content, hint: STRINGS['BAR.h1.1'] }));
			return;
		}
		applyShown();
	}

	/** The calm panel: its buttons from src/core's spec, each with its
	 *  `side` (two side-less buttons would be drawn on top of each other);
	 *  from the blockage on, the monitor lines CALM.pan.3 (UI-24). */
	const CALM_LABEL = { [CALM_BUTTON.continue]: 'NAV.btn.3', [CALM_BUTTON.diagram]: 'CALM.btn.1' };
	function calmContent() {
		const spec = getCalmPanelSpec();
		// A calm pause (UI-25) shows its own page in the calm panel's place;
		// its button appears when the pause's wait is over (calm-pause.js).
		if (pausePage && getSessionState().mode === 'pause') return pausePage;
		let body;
		if (calmOverride) body = calmOverride.slice();
		else if (spec.monitorLines) body = lines('CALM.pan.3');
		else {
			body = lines('CALM.pan.1');
			if (calmLong) body[1] = STRINGS['CALM.pan.2'];
		}
		const base = {
			title: STRINGS['CALM.ttl.1'],
			pause: true,
			body,
			buttons: spec.row.map((b) => ({ id: b.id, side: b.side, label: STRINGS[CALM_LABEL[b.id]] })),
		};
		return v4 ? bar.pauseContent(base, step && { n: step.cur ? step.n : 0, seen: step.seen, name: step.long }) : base;
	}

	/** QA m-1: world callouts yield while a panel taller than a caption
	 *  (any reading panel but the caption, the calm panel, the menu) stands
	 *  in zone P; they come back with a caption alone (src/ui/callout.js). */
	function applyCalloutHold() {
		holdCallouts(getSessionState().mode !== 'running' || (!!shown && shown.kind !== 'caption'));
	}

	function applyMode(s) {
		applyCalloutHold();
		if (s.mode === 'running') {
			commit(calmPanel, null);
			commit(menuPanel, null);
			calmSince = -1;
			calmLong = false;
			applyShown();
			return;
		}
		hideReading();
		if (s.mode === 'menu' || s.mode === 'teacher') {
			commit(calmPanel, null);
			const rows = [{ id: 'menu-continue', label: STRINGS['MENU.menu.1'] }];
			if (s.mode === 'menu') rows.push({ id: 'menu-restart', label: STRINGS['MENU.menu.2'] }, { id: 'menu-tap', label: STRINGS['MENU.menu.16'] });
			commit(menuPanel, { rows });
			menuPanel.panel.disabled = true;
			inertUntil = now() + INERT_BUTTONS_S;
		} else {
			commit(menuPanel, null);
			if (calmSince < 0) calmSince = now();
			commit(calmPanel, calmContent());
			calmPanel.panel.disabled = true;
			inertUntil = now() + INERT_BUTTONS_S;
		}
	}

	subscribeSessionState((s, prev) => {
		if (s.mode !== prev.mode || s.monitorLive !== prev.monitorLive) applyStrip();
		// The offer changed while the calm panel is up: redraw it.
		if (s.mode === prev.mode && s.calm && s.calmOffer !== prev.calmOffer) commit(calmPanel, calmContent());
		if (s.mode !== prev.mode) {
			applyMode(s);
			const pressed = /press|bar-calm|handle|face-button|space/.test(s.cause || '');
			emit({ type: 'mode', mode: s.mode, prev: prev.mode, cause: s.cause, action: s.mode === 'calm' && pressed });
			for (const fn of listeners.calm) fn(s.calm, s, prev);
		}
	});

	/** `stage.handles[kind]`: the handle that shows that kind NOW (the side
	 *  card in the body layout); the driver and page captures read it. */
	const handlesView = {};
	for (const k of reading) Object.defineProperty(handlesView, k, { enumerable: true, get: () => handleOf(k) });

	const stage = {
		/** True while no panel, strip or deferred redraw waits for an upload
		 *  (render D-049 review: a glide opens its motion window only then). */
		uploadsIdle() {
			return queued.size === 0 && !deferredPending();
		},
		handles: handlesView,
		calmPanel,
		menuPanel,
		get strip() {
			return activeStrip();
		},
		sideCard: side,
		sideStrip,
		bar,
		/**
		 * Route V's V4 API for the lesson (D-054; no-ops elsewhere):
		 *   ui.showSkip(on)     the Skip chip on a `skipOffer` page (hint 3
		 *                       brings it out by itself through the engine)
		 *   ui.setStep(n, state = 'current', name = '', icon = null)
		 *                       the step plate: n 1-5 the teacher's step,
		 *                       state 'current' | 'seen' (silent: no reward,
		 *                       bio 1.3 item 4); n 0 = a chapter (drawn icon,
		 *                       the rail keeps the steps seen); n null hides it
		 */
		ui: {
			showSkip(on) {
				if (bar.showSkip) bar.showSkip(on);
			},
			setStep(n, state = 'current', name = STRINGS[`STEPV.plate.${n}`] || '', icon = null) {
				const seen = Math.max(step ? step.seen : 0, n && state === 'seen' ? n : n ? n - 1 : 0);
				// The pause panel's rail names the step in full (STEPV.badge.n, <= 24).
				step = n === null ? null : { n: n || 0, cur: state !== 'seen', name, icon, seen, long: STRINGS[`STEPV.badge.${n}`] || name };
				applyStrip();
			},
			get step() {
				return step;
			},
		},
		magDial,
		monitor,
		tapTab,
		scene: root,
		interactions,
		cockpit: rig,
		/** Where route V's UI hangs (`UI_Far`; else `Cockpit_Root`). */
		uiRoot: cockpit,
		/** Engine hook: where events go. */
		setEmitter(fn) {
			emitFn = fn;
		},
		emit,
		onPress(fn) {
			listeners.press.push(fn);
		},
		/** fn(calm: boolean, state, prev) on every mode change. */
		onCalm(fn) {
			listeners.calm.push(fn);
		},
		/** fn(kind) after every page change (the room strip's note turns,
		 *  UI-48: per page, never on a timer). */
		onShow(fn) {
			listeners.show = listeners.show || [];
			listeners.show.push(fn);
		},
		/** Shows one reading panel (null hides all). */
		show(kind, content) {
			shown = kind ? { kind, content } : null;
			if (kind && listeners.show) for (const fn of listeners.show) fn(kind);
			hint = null;
			applyCalloutHold();
			for (const h of readingHandles()) h.panel.setHinted(null);
			if (getSessionState().calm) return;
			applyShown();
			if (kind) {
				const answers = kind === 'question' || kind === 'cards' || kind === 'end';
				handleOf(kind).panel.disabled = true;
				inertUntil = now() + (answers ? INERT_ANSWERS_S : INERT_BUTTONS_S);
				setReadingDuck(answers);
			}
		},
		/** The hint line of the shown page (null removes it). */
		setHint(text) {
			hint = text;
			if (!getSessionState().calm) refreshHintLine();
		},
		/** Hint 2 on a panel button (null removes it). */
		pulse(id) {
			if (!shown) return;
			handleOf(shown.kind).panel.setHinted(id);
			if (id) playCue('SND-UI-HINT2', { count: 1 });
		},
		get shown() {
			return shown;
		},
		/** The page of a calm pause (mode 'pause') in the calm panel's place,
		 *  or null (src/scenes/calm-pause.js). */
		setPausePage(content) {
			pausePage = content;
			if (getSessionState().mode === 'pause') {
				commit(calmPanel, calmContent());
				calmPanel.panel.disabled = true;
				inertUntil = now() + INERT_BUTTONS_S;
			}
		},
		/** The calm panel's lines in a step that replaces them (S0-03). */
		setCalmLines(l) {
			calmOverride = l;
			if (getSessionState().calm) commit(calmPanel, calmContent());
		},
		/** Label strip: { values: [4], note } or null. */
		setStrip(content) {
			stripContentNow = content;
			applyStrip();
		},
		/** The scene's strip content (not its calm form). */
		get stripContent() {
			return stripContentNow;
		},
		/**
		 * Route V body layout on / off (D-043, UI_RULES V.3a): the reading
		 * card, the strip and the control-slot instrument go to the side
		 * places while the body is in view (L0-L2). Call it ONLY in a
		 * covered frame (a world fade's swap): the page shown moves at once.
		 */
		setBodyLayout(on) {
			const want = !!on && !!side;
			if (want === bodyOn) return false;
			if (shown && !getSessionState().calm) commit(handleOf(shown.kind), null);
			bodyOn = want;
			placeSlotObjects();
			if (!getSessionState().calm) applyShown();
			applyStrip();
			return true;
		},
		get bodyLayout() {
			return bodyOn;
		},
		/**
		 * B-4 (S1-07 hold): the caption and the label strip drawn over the
		 * true-density shell (no depth test, after the shell), so a cell at
		 * a zone edge never covers their padding. Neither has a child mesh
		 * while it is shown in the hold (no button, no hint outline).
		 */
		setOverShell(on) {
			for (const h of [handles.caption, strip]) {
				h.panel.material.depthTest = !on;
				h.mesh.renderOrder = on ? 90 : 10;
			}
		},
		setMagStep(fn) {
			magStepFn = fn;
		},
		/** Registers an instrument so that it follows the writing hand. */
		addSlotObject(obj, role) {
			slotObjects.push({ obj, role });
			placeSlot({ obj, role });
		},
		get controlSide() {
			return controlSide;
		},
		/** S0-02: the control slot goes to the writing hand (UI-60). */
		setControlSide(side) {
			controlSide = side >= 0 ? 1 : -1;
			const c = zoneCentre(LAYOUT_ZONES.S, controlSide);
			placeOnShell(magDial.group, c.yaw, c.elev);
			const m = zoneCentre(LAYOUT_ZONES.M, -controlSide);
			placeOnShell(monitor.group, m.yaw, m.elev);
			placeSlotObjects();
		},
		/** Once per frame (after updateCore). */
		update(delta, t) {
			if (inertUntil > 0 && t >= inertUntil) {
				inertUntil = 0;
				for (const h of readingHandles()) h.panel.disabled = false;
				calmPanel.panel.disabled = false;
				menuPanel.panel.disabled = false;
			}
			updatePanelHints(t);
			bar.update(t);
			magDial.update(delta);
			magDial.plate.setTime(t);
			tapTab.tick(t);
			// UI-24: the second line changes ONCE after 60 s (QA m-5: no
			// per-frame content object).
			if (calmSince >= 0 && !calmLong && !calmOverride && now() - calmSince >= CALM_LONG_S) {
				calmLong = true;
				commit(calmPanel, calmContent());
			}
			drainUploads();
			drainDeferred();
		},
		/** End of the lesson's part of a frame: the next upload may go. */
		endFrame() {
			endUploadFrame();
		},
		/** World point of a pressable target, for the playthrough driver. */
		targetPoint(id) {
			for (const h of [...readingHandles(), calmPanel, menuPanel]) {
				if (!h.mesh.visible) continue;
				const b = h.panel.buttons.find((x) => x.id === id);
				if (!b) continue;
				const p = h.panel;
				const k = 1 / p.pxPerMetre;
				return h.mesh.localToWorld(new THREE.Vector3((b.x + b.w / 2) * k - p.width / 2, p.height / 2 - (b.y + b.h / 2) * k, 0));
			}
			if (bar.plate && (id === 'bar-calm' || id === 'bar-skip' || id === 'bar-menu')) {
				const t = id.slice(4);
				const r = bar.plate.targets.get(t);
				return bar.plate.meshOf(t).localToWorld(new THREE.Vector3(r.x, r.y, 0));
			}
			if (id === 'magdial') return magDial.plate.mesh.localToWorld(new THREE.Vector3());
			return null;
		},
		report() {
			const out = { panels: {}, bar: { fit: barFit }, strip: strip.report() };
			for (const k of reading) if (handles[k].mesh.visible) out.panels[k] = handles[k].report();
			if (side && side.mesh.visible) out.panels[shown ? shown.kind : 'side'] = side.report();
			if (side) out.bodyLayout = bodyOn;
			if (calmPanel.mesh.visible) out.panels.calm = calmPanel.report();
			if (menuPanel.mesh.visible) out.panels.menu = menuPanel.report();
			return out;
		},
	};
	/** Slot objects: zone S / M by their role, or (body layout) the control
	 *  instrument and the tap tab side by side under the side card
	 *  (BODY_UI.slot). */
	function placeSlot(s) {
		const sd = s.role === 'control' ? controlSide : -controlSide;
		s.obj.place(sd);
		if (bodyOn && s.role === 'control') {
			const m = s.obj.mesh || s.obj.group;
			const yaw = s.obj === tapTab ? bodyLayout.slot.tabYaw : bodyLayout.slot.yaw;
			if (m) placeOnShell(m, sd * yaw, bodyLayout.slot.elev);
		}
	}
	/**
	 * QA M-4 (V4 review 2026-12-11): the figure page is no side kind, so in
	 * the body layout it stood at the centre OVER the read-out column (the
	 * step plate with the strip). There it stands towards the control side
	 * instead, clear of that column: the span of the lane and the reading
	 * card, which a figure page replaces. FIGURE_CLEAR_DEG is nominal: the
	 * two flat quads' edges are not parallel in yaw (the column's inner edge
	 * runs from 10.97 at its top to 10.45 at its bottom corner), so 1.4
	 * gives at least 1.0 degree (RU-11) at every height where both stand
	 * (measured by `?dev=v4ui&view=figure`). Without the body layout: its
	 * own centre place. Only called where the layout or the writing hand
	 * changes (covered frames).
	 */
	const FIGURE_CLEAR_DEG = 1.4;
	const figureHome = { ...handles.figure.mesh.userData.shell };
	const figureHalfDeg = (Math.atan(handles.figure.panel.width / 2 / figureHome.radius) * 180) / Math.PI;
	function placeFigure() {
		const m = handles.figure.mesh;
		const inner = bodyOn && sideStrip && sideStrip.zone ? sideStrip.zone.yaw[0] - FIGURE_CLEAR_DEG : Infinity;
		const yaw = figureHome.yaw + controlSide * Math.max(0, figureHalfDeg - inner);
		placeOnShell(m, yaw, figureHome.elevation, figureHome.radius);
		m.userData.shell = { yaw, elevation: figureHome.elevation, radius: figureHome.radius };
	}
	function placeSlotObjects() {
		for (const s of slotObjects) placeSlot(s);
		if (side) side.place(controlSide);
		if (sideStrip) sideStrip.place(-controlSide);
		placeFigure();
	}
	stage.addSlotObject(tapTab, 'control');
	placeSlotObjects();
	return stage;
}

/** Magnification dial face: five drawn marks (heart, artery, channel,
 *  dots, cell), no words (UI-43). */
function drawMagFace(ctx, layout) {
	const { centre, radius, marks } = layout;
	ctx.strokeStyle = '#B9C1C9';
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.arc(centre, centre, radius, 0, Math.PI * 2);
	ctx.stroke();
	ctx.strokeStyle = '#F0EDE4';
	ctx.fillStyle = '#F0EDE4';
	ctx.lineWidth = 4;
	for (const m of marks) {
		const { x, y } = m;
		ctx.beginPath();
		if (m.index === 0) {
			// heart
			ctx.moveTo(x, y + 9);
			ctx.bezierCurveTo(x - 14, y - 2, x - 8, y - 13, x, y - 5);
			ctx.bezierCurveTo(x + 8, y - 13, x + 14, y - 2, x, y + 9);
			ctx.fill();
		} else if (m.index === 1) {
			// artery: a curved tube
			ctx.moveTo(x - 11, y + 8);
			ctx.quadraticCurveTo(x, y - 12, x + 11, y + 8);
			ctx.stroke();
		} else if (m.index === 2) {
			// channel: a ring
			ctx.arc(x, y, 10, 0, Math.PI * 2);
			ctx.stroke();
		} else if (m.index === 3) {
			// dots
			for (const [dx, dy] of [
				[-6, -5],
				[6, -4],
				[0, 6],
			]) {
				ctx.moveTo(x + dx + 3, y + dy);
				ctx.arc(x + dx, y + dy, 3, 0, Math.PI * 2);
			}
			ctx.fill();
		} else {
			// one cell: a disc with its dimple
			ctx.ellipse(x, y, 12, 8, 0, 0, Math.PI * 2);
			ctx.stroke();
			ctx.beginPath();
			ctx.ellipse(x, y, 5, 3, 0, 0, Math.PI * 2);
			ctx.stroke();
		}
	}
}
