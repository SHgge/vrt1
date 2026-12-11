/**
 * @file The pause handle of route V (owner: xr-interaction-engineer; D-053,
 * D-054, docs/lesson/V4-DESIGN-SPEC.md part 1, UI_RULES J.21). It replaces
 * the split control bar on route V (built by src/scenes/stage.js when the
 * route's bar spec says `handle: true`; route U keeps control-bar.js):
 *
 *   UI_Handle       ONE always-present round button (BODY_UI.bar.disc: yaw
 *                   -14, elevation -21.5, 4.5 deg; fixed, never mirrored).
 *                   Running: a press ENTERS the calm view, whose panel is
 *                   the pause panel (calm view + menu, UI-20 / UI-51 merged).
 *                   Calm: it shows PLAY (chosen) and a press leaves (UI-21).
 *                   Face buttons and Space still only enter (interactions.js).
 *   UI_HandleLabel  «Тайван» (BAR.btn.2) left of it: on hover, until the
 *                   student has paused once, while the calm teaching hint is
 *                   on (`setHinted('calm')`) and from hint 3 on; part of the
 *                   handle's hit area while shown.
 *   UI_SkipChip     «Алгасах» (BAR.btn.3) where it stood: out at hint 3
 *                   (`setHinted('skip')`, the engine) or on a page the lesson
 *                   offers it (`showSkip(true)`); never in a calm state; two
 *                   presses (UI-56: arm, then 0.5-5 s).
 *   UI_TeacherDisc  the pause panel's pause disc (3 x 3 deg, its top left,
 *                   `attachTeacher(panel)`): a 3 s hold opens the teacher
 *                   page (UI-55 moved: no teacher mark in the running view).
 *
 * The API of src/core/control-bar.js that the engine hooks and the stage
 * call (setEnabled, setHinted, update, isSkipArmed, group, targets); plus `showSkip(on)` and the pause panel's pages
 * (`pauseContent(base, rail)`, `pausePress(id)`: Skip with two presses,
 * Restart with a confirm at another place, Settings: capsule ride, tap
 * instead of hold, sound). Every state is a uniform or a visibility (UI-39):
 * the four drawings share ONE 1024 x 128 label canvas drawn once at boot.
 */
import * as THREE from 'three';

import { COLORS, baselineIn, classFont, drawLine, withPalette } from '../ui/text.js';
import { PLATE_LIGHT, TARGET_STATE, createTargetPlate } from './target-plate.js';
import { SHELL_RADIUS, placeOnShell, spanMetres } from './layout.js';
import { drawBarIcon, whenFont } from '../ui/layouts.js';
import { getRideSettings, setRideAsCell } from './ride.js';
import { getSessionState, leaveCalm, requestCalm, setMode, subscribeSessionState } from './session-state.js';
import { getTapMode, setTapMode } from './tap-tab.js';
import { playCue, setSoundPreset } from '../audio/engine.js';
import { STRINGS } from '../lesson/strings.js';
import { haptic } from './haptics.js';

const DEG = Math.PI / 180;
const H = 128;
const W = 1024;
/** UI-56 (0.5-5 s), UI-55 (3 s, ring after 0.5 s); the label lingers 0.5 s
 *  after the ray left the disc (it is part of the hit area). */
const SKIP_MIN_S = 0.5;
const SKIP_MAX_S = 5;
const HOLD_S = 3;
const LINGER_S = 0.5;
/** Idle disc #CFCAC1 (3.8:1 to its Accent Deep marks), hover / chosen Lagoon. */
const DISC = { ...PLATE_LIGHT, ink: 0xcfcac1 };
const SOUNDS = ['normal', 'quiet', 'off'];
const S = TARGET_STATE;

/**
 * @param {{ interactions: object, spec: object, onSkip?: Function,
 *   onSkipArmed?: Function, onRestart?: Function, onPage?: Function }} o
 *   `spec` = BODY_UI.bar (src/core/u02-layout.js); `onPage()` the pause
 *   panel's content changed (the stage redraws it)
 */
export function createHandle({ interactions, spec, onSkip, onSkipArmed, onRestart, onPage }) {
	const d = SHELL_RADIUS;
	const { disc, label, chip } = spec;
	// Plates facing E whose LOWER corners sit on the yaw bounds (as the bar's).
	const wOf = (z) => 2 * d * Math.cos((Math.abs(z.elev) + z.deg / 2) * DEG) * Math.tan(((z.yaw[1] - z.yaw[0]) / 2) * DEG);
	const ds = spanMetres(disc.deg, d);
	const lh = spanMetres(label.deg, d);
	const pxL = Math.round((H * wOf(label)) / lh);
	const pxC = Math.round((H * wOf(chip)) / lh);
	const canvas = document.createElement('canvas');
	canvas.width = W;
	canvas.height = H;
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 4;
	// Drawn ONCE (UI-39): pause disc | play disc | «Тайван» | skip mark + «Алгасах».
	whenFont(() =>
		withPalette('light', () => {
			const ctx = canvas.getContext('2d');
			const D = H / disc.deg;
			const s = 0.9 * D;
			ctx.strokeStyle = ctx.fillStyle = COLORS.cyan;
			ctx.lineWidth = 0.2 * D;
			for (const k of [0, 1]) {
				const c = k * H + H / 2;
				ctx.beginPath();
				ctx.arc(c, H / 2, H / 2 - 0.2 * D, 0, 7);
				ctx.stroke();
				ctx.beginPath();
				if (k) {
					ctx.moveTo(c - 0.6 * s, H / 2 - s);
					ctx.lineTo(c + s, H / 2);
					ctx.lineTo(c - 0.6 * s, H / 2 + s);
				} else ctx.rect(c - 0.75 * s, H / 2 - s, 0.5 * s, 2 * s), ctx.rect(c + 0.25 * s, H / 2 - s, 0.5 * s, 2 * s);
				ctx.fill();
			}
			const title = classFont('TITLE', { pxPerMetre: H / lh, distance: d });
			const L = H / label.deg;
			const base = baselineIn(0, H, title);
			const words = [STRINGS['BAR.btn.2'], STRINGS['BAR.btn.3']];
			drawLine(ctx, words[0], 2 * H + pxL / 2, base, title, { align: 'center' });
			drawBarIcon(ctx, 'skip', 2 * H + pxL + 0.8 * L, H / 2 - L, 2 * L, 0.2 * L);
			drawLine(ctx, words[1], 2 * H + pxL + 3.2 * L, base, title);
			tex.needsUpdate = true;
		}),
	);

	const group = new THREE.Group();
	group.name = 'UI_ControlBar';
	const mk = (name, w, h, u, uw, r, z, palette = PLATE_LIGHT) => {
		const p = createTargetPlate({ name, width: w, height: h, targets: [{ id: name, x: 0, y: 0, w, h }], map: tex, uv: [u / W, 0, uw / W, 1], palette, radiusDeg: r });
		if (z) placeOnShell(p.mesh, z.yaw.length ? (z.yaw[0] + z.yaw[1]) / 2 : z.yaw, z.elev, d);
		group.add(p.mesh);
		// One target per plate: its state calls without the id.
		for (const [k, f] of [['S', 'setState'], ['H', 'setHover'], ['P', 'setPressed'], ['R', 'setProgress']]) p[k] = (v) => p[f](name, v);
		return p;
	};
	const hd = mk('UI_Handle', ds, ds, 0, H, disc.deg / 2, disc, DISC);
	const lb = mk('UI_HandleLabel', wOf(label), lh, 2 * H, pxL, 1.2, label);
	const ch = mk('UI_SkipChip', wOf(chip), lh, 2 * H + pxL, pxC, 1.2, chip);
	const tc = mk('UI_TeacherDisc', spanMetres(3, d), spanMetres(3, d), 0, H, 1.5);

	const enabled = { menu: true, calm: true, skip: true };
	let hovered = 0;
	let lingerTo = 0;
	let pausedOnce = false;
	let teach = false;
	let hint3 = false;
	let offer = false;
	let armedAt = -1;
	let page = 'main';
	let pArmed = -1;
	let sound = Math.max(0, SOUNDS.indexOf(new URLSearchParams(location.search).get('sound')));
	const now = () => performance.now() / 1000;

	function refresh(t = now()) {
		const s = getSessionState();
		const chosen = s.mode !== 'running';
		hd.material.uniforms.uUv.value.x = chosen ? H / W : 0;
		hd.S(chosen ? S.chosen : teach ? S.hinted : S.idle);
		hd.H(chosen || hovered > 0);
		lb.mesh.visible = !s.calm && (hovered > 0 || t < lingerTo || teach || hint3 || !pausedOnce);
		const out = !s.calm && enabled.skip && (hint3 || offer);
		if (!out && armedAt >= 0) disarm();
		ch.mesh.visible = out;
		ch.S(armedAt >= 0 ? S.armed : S.idle);
		tc.mesh.visible = s.mode === 'calm';
	}
	function disarm() {
		armedAt = -1;
		onSkipArmed(false);
	}
	const hover = (on) => {
		hovered = Math.max(0, hovered + (on ? 1 : -1));
		if (!on) lingerTo = now() + LINGER_S;
		refresh();
	};
	// Running: enter the calm view (SND-PAUSE); calm: leave it (SND-RESUME).
	const press = (source) => {
		const m = getSessionState().mode;
		if (m === 'running') playCue('SND-PAUSE');
		const acted = m === 'running' ? requestCalm('handle') : m === 'calm' || m === 'pause' ? leaveCalm('handle') : m === 'teacher' && (setMode('running', 'handle'), true);
		if (acted && m !== 'running') playCue('SND-RESUME');
		if (acted && source.controller) haptic('calm', source.controller);
	};
	const view = (p) => ({ setHover: hover, setPressed: p.P });
	const targets = [
		{ id: 'calm', mesh: hd.mesh, activeInCalm: true, pressHaptic: false, view: view(hd), onPress: press },
		{ id: 'calm-label', mesh: lb.mesh, pressHaptic: false, view: view(lb), onPress: press },
		{
			id: 'skip',
			mesh: ch.mesh,
			enabled: () => getSessionState().mode === 'running' && enabled.skip,
			view: { setHover: ch.H, setPressed: ch.P },
			onPress: (source) => {
				const t = now();
				if (armedAt < 0) {
					armedAt = t;
					onSkipArmed(true);
				} else if (t - armedAt >= SKIP_MIN_S) {
					disarm();
					onSkip(source);
				}
				refresh();
			},
		},
		{
			id: 'teacher',
			mesh: tc.mesh,
			kind: 'hold',
			holdSeconds: HOLD_S,
			activeInCalm: true,
			enabled: () => getSessionState().mode === 'calm',
			view: { setHover: tc.H, setPressed: tc.P, setProgress: (p) => tc.R(p * HOLD_S >= 0.5 ? p : 0) },
			onHoldEnd: (completed) => {
				tc.R(0);
				if (completed) setMode('teacher', 'teacher-hold');
			},
		},
	];
	for (const t of targets) interactions.registerTarget(t);
	group.remove(tc.mesh);

	subscribeSessionState((s, prev) => {
		if (s.calm && !prev.calm) {
			pausedOnce = true;
			// A thumb button / Space pauses too (the handle plays its own cue).
			if (/face|space/.test(s.cause)) playCue('SND-PAUSE');
		}
		if (!s.calm) page = 'main';
		if (!s.calm) pArmed = -1;
		refresh();
	});
	refresh();

	const go = (p) => {
		page = p;
		onPage();
		return true;
	};
	return {
		group,
		targets,
		/** The teacher disc on the pause panel's header (its top left, 2 mm in front). */
		attachTeacher(panel) {
			const k = spanMetres(1, d);
			tc.mesh.position.set(-panel.width / 2 + k * 2.5, panel.height / 2 - k * 2.7, 0.002);
			tc.mesh.rotation.set(0, 0, 0);
			panel.mesh.add(tc.mesh);
		},
		update(t = now()) {
			if (armedAt >= 0 && t - armedAt > SKIP_MAX_S) {
				disarm();
				refresh(t);
			}
			if (pArmed >= 0 && t - pArmed > SKIP_MAX_S) {
				pArmed = -1;
				onPage();
			}
			if (lingerTo && t >= lingerTo) {
				lingerTo = 0;
				refresh(t);
			}
			if (teach) hd.setTime(t);
		},
		setEnabled(id, on) {
			enabled[id] = !!on;
			refresh();
		},
		/** 'calm': the teaching pulse (S0-03 / W0-02); 'skip': hint 3 (chip + label). */
		setHinted(id, on) {
			if (id === 'calm') teach = !!on;
			if (id === 'skip') hint3 = !!on;
			refresh();
		},
		/** The lesson's Skip offer (`skipOffer` pages, the "what if" entry). */
		showSkip(on) {
			offer = !!on;
			refresh();
		},
		isSkipArmed: () => armedAt >= 0,
		get pausePage() {
			return page;
		},
		/** The pause panel's page (src/ui/v4-panels.js) from the stage's calm
		 *  content `base` and the step rail. */
		pauseContent(base, rail) {
			const b = (id, label, side) => ({ id, label: STRINGS[label], side });
			if (page === 'set')
				return {
					title: STRINGS['V.menu.2'],
					teacher: true,
					rows: [
						{ id: 'p-ride', label: STRINGS['V.menu.1'], on: !!getRideSettings().asCell },
						{ id: 'p-tap', label: STRINGS['MENU.menu.16'], on: getTapMode() },
						{ id: 'p-sound', label: STRINGS[`MENU.menu.${11 + sound}`] },
					],
					buttons: [b('p-back', 'NAV.btn.2', 'left'), b('calm-continue', 'NAV.btn.3')],
				};
			const again = page === 'again';
			const diagram = base.buttons.find((x) => x.id === 'calm-diagram');
			const cont = base.buttons.find((x) => x !== diagram);
			return {
				title: base.title,
				teacher: true,
				body: again ? [STRINGS['V.pan.2']] : pArmed >= 0 ? [base.body[0], STRINGS['BAR.h1.1']] : base.body,
				rail,
				buttons: again ? [b('p-no', 'LA.btn.4', 'left'), b('p-yes', 'LA.btn.3')] : cont ? [{ ...cont, wide: true }] : [],
				tiles: again
					? null
					: [
							{ id: 'p-skip', icon: 'skip', label: STRINGS['BAR.btn.3'], state: enabled.skip ? (pArmed >= 0 ? 'armed' : '') : 'dim' },
							diagram ? { ...diagram, icon: 'lens' } : { id: 'p-again', icon: 'again', label: STRINGS['V.btn.5'] },
							{ id: 'p-set', icon: 'list', label: STRINGS['V.menu.2'] },
						],
			};
		},
		/** A press on the pause panel; true when handled here. */
		pausePress(id) {
			if (id === 'p-skip') {
				const t = now();
				if (!enabled.skip || (pArmed >= 0 && t - pArmed < SKIP_MIN_S)) return true;
				if (pArmed < 0) {
					pArmed = t;
					return go('main');
				}
				leaveCalm('pause-skip');
				onSkip();
				return true;
			}
			if (id === 'p-yes') {
				setMode('running', 'menu-restart');
				onRestart();
				return true;
			}
			if (id === 'p-ride') setRideAsCell(!getRideSettings().asCell, 'menu');
			if (id === 'p-tap') setTapMode(!getTapMode(), 'menu');
			if (id === 'p-sound') setSoundPreset(SOUNDS[(sound = (sound + 1) % 3)]);
			const to = { 'p-again': 'again', 'p-no': 'main', 'p-back': 'main', 'p-set': 'set', 'p-ride': 'set', 'p-tap': 'set', 'p-sound': 'set' }[id];
			return !!to && go(to);
		},
	};
}
