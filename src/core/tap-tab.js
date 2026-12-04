/**
 * @file "Tap instead of hold" (owner: xr-interaction-engineer; UI_RULES
 * UI-67, UI-86, J.12 ruling 2): the ONE session option and its own place,
 * the TAP TAB.
 *
 * The option (UI-67: menu, teacher preset, hint 2 of a hold step) turns
 * every hold into press-to-start, press-to-stop. It is ONE value for the
 * session: `getTapMode()`, `setTapMode(on, cause)`, `onTapMode(fn)`. The
 * catheter controls follow it by themselves; the lesson's own hold
 * targets (S1-07 `Cockpit_DensityLever`) subscribe with `onTapMode`.
 *
 * The tab (`Cockpit_TapTab`) is a small press target in zone ST: on the
 * CONTROL side, directly above the control slot (yaw 22-30, elevation
 * -2.5 to +1.5, 1 degree above the hold control), 7 x 4 degrees. It
 * carries a drawn mark only (start triangle, stop square: no word beyond
 * 21 degrees of yaw, UI-43); the caption's hint line names it. It never
 * takes the caption's button place (the name «Барихгүй дарах» is about
 * 23.5 degrees at TITLE: beside it lines 2-3 of a caption would hold 18
 * characters).
 *
 * When it is visible (the lesson calls `show(true)` for the length of a
 * hold step; the tab itself decides):
 *   - the option is OFF: hidden until hint 2 (`setHinted(true)`, the
 *     offer), then shown, pulsing with the hold control (UI-86);
 *   - the option is ON: shown from the start of the step in the CHOSEN
 *     state (UI-80), so the student sees it is on and can turn it off.
 * A press toggles the option (one press, latched, UI-61; inert for 0.5 s
 * after it appears). The tab is a part of the control-slot instrument: it
 * adds no instrument to the count of UI-46.
 *
 *   createTapTab({ interactions, side, onChange })
 *     -> { mesh, plate, target, rect, place(side), show(stepOn),
 *          setHinted(on), tick(t), offered, visible, status() }
 */
import * as THREE from 'three';

import { SHELL_RADIUS, placeInTabSide, spanMetres } from './layout.js';
import { TARGET_STATE, createTargetPlate } from './target-plate.js';

/** Tab size in degrees (RU-11: >= 3 x 3; zone ST is 8 x 4). */
export const TAP_TAB_DEG = Object.freeze({ w: 7, h: 4 });

// ── The session option ──────────────────────────────────────────────────

let tapMode = false;
const listeners = new Set();
const tapLog = [];

export function getTapMode() {
	return tapMode;
}

/**
 * Sets the option. `cause`: 'tab' | 'menu' | 'preset' | 'lesson' | ...
 * Returns true if it changed.
 */
export function setTapMode(on, cause = 'lesson') {
	const next = !!on;
	if (next === tapMode) return false;
	tapMode = next;
	tapLog.push({ t: Math.round(performance.now()) / 1000, on: next, cause });
	if (tapLog.length > 40) tapLog.shift();
	for (const fn of listeners) {
		try {
			fn(next, cause);
		} catch (err) {
			console.error('[PAGE_ERROR] tap mode listener failed:', err);
		}
	}
	return true;
}

/** fn(on, cause); returns unsubscribe. */
export function onTapMode(fn) {
	listeners.add(fn);
	return () => listeners.delete(fn);
}

export function getTapModeLog() {
	return tapLog.slice();
}

// ── The mark (drawn once; Panel Text on transparent, UI-37) ─────────────

function drawMark() {
	const w = 448;
	const h = 256;
	const canvas = document.createElement('canvas');
	canvas.width = w;
	canvas.height = h;
	const ctx = canvas.getContext('2d');
	ctx.clearRect(0, 0, w, h);
	ctx.fillStyle = '#F2EFE6';
	ctx.strokeStyle = '#F2EFE6';
	ctx.lineWidth = h * 0.05;
	ctx.lineJoin = 'round';
	// Start: a triangle; stop: a square; between them a thin upright bar
	// ("one press, then the other"). Each about 40 % of the tab's height.
	const s = h * 0.4;
	const cy = h / 2;
	const x0 = w * 0.2;
	ctx.beginPath();
	ctx.moveTo(x0, cy - s / 2);
	ctx.lineTo(x0 + s * 0.87, cy);
	ctx.lineTo(x0, cy + s / 2);
	ctx.closePath();
	ctx.fill();
	ctx.beginPath();
	ctx.moveTo(w * 0.5, cy - s * 0.55);
	ctx.lineTo(w * 0.5, cy + s * 0.55);
	ctx.stroke();
	ctx.fillRect(w * 0.8 - s, cy - s / 2, s * 0.9, s * 0.9);
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.minFilter = THREE.LinearMipmapLinearFilter;
	texture.anisotropy = 4;
	return texture;
}

// ── The tab ─────────────────────────────────────────────────────────────

/**
 * @param {{ interactions: object, side?: number,
 *   onChange?: (on: boolean, source: object) => void }} o
 */
export function createTapTab({ interactions, side = 1, onChange = () => {} }) {
	const name = 'Cockpit_TapTab';
	const width = spanMetres(TAP_TAB_DEG.w, SHELL_RADIUS);
	const height = spanMetres(TAP_TAB_DEG.h, SHELL_RADIUS);
	const plate = createTargetPlate({
		name,
		width,
		height,
		targets: [{ id: name, x: 0, y: 0, w: width, h: height }],
		map: drawMark(),
	});
	plate.mesh.userData.uiShell = true;
	plate.mesh.visible = false;
	// The pulse of the offer (UI-84: 0.5 Hz) runs on its own clock while
	// the tab is drawn; `tick(t)` may set a shared time instead.
	let ticked = false;
	plate.mesh.onBeforeRender = () => {
		if (!ticked) plate.setTime(performance.now() / 1000);
	};
	const place = (s) => placeInTabSide(plate.mesh, s);
	place(side);

	let stepOn = false;
	let offered = false;
	let hinted = false;
	let presses = 0;

	function refresh() {
		const visible = stepOn && (tapMode || offered);
		if (visible && !plate.mesh.visible) interactions.makeInert(target, 0.5);
		plate.mesh.visible = visible;
		plate.setState(
			name,
			tapMode
				? TARGET_STATE.chosen
				: hinted
					? TARGET_STATE.hinted
					: TARGET_STATE.idle,
		);
	}

	const target = {
		id: name,
		mesh: plate.mesh,
		kind: 'press',
		pressHaptic: true,
		enabled: () => plate.mesh.visible,
		view: {
			setHover: (on) => plate.setHover(name, on),
			setPressed: (on) => plate.setPressed(name, on),
			setProgress: () => {},
		},
		onPress: (source) => {
			if (!plate.mesh.visible) return;
			presses++;
			setTapMode(!tapMode, 'tab');
			// The offer is answered: the pulse stops either way.
			hinted = false;
			refresh();
			try {
				onChange(tapMode, source);
			} catch (err) {
				console.error('[PAGE_ERROR] tap tab handler failed:', err);
			}
		},
	};
	interactions.registerTarget(target);
	const unsubscribe = onTapMode(() => refresh());

	return {
		mesh: plate.mesh,
		plate,
		target,
		rect: { x: 0, y: 0, w: width, h: height },
		place,
		/** On for the length of a hold step (S1-07, S4-03, S4-04, S4-05). */
		show(on) {
			stepOn = !!on;
			if (!stepOn) {
				offered = false;
				hinted = false;
			}
			refresh();
		},
		/** Hint 2 of a hold step: the offer (shown, pulsing). Off: the
		 *  pulse stops; the tab stays for the rest of the step. */
		setHinted(on) {
			hinted = !!on && !tapMode;
			if (on) offered = true;
			refresh();
		},
		/** Only needed while the tab pulses. */
		tick(t) {
			ticked = true;
			plate.setTime(t);
		},
		get offered() {
			return offered;
		},
		get visible() {
			return plate.mesh.visible;
		},
		status() {
			return {
				visible: plate.mesh.visible,
				stepOn,
				offered,
				hinted,
				tapMode,
				presses,
			};
		},
		dispose() {
			unsubscribe();
			interactions.unregisterTarget(target);
			plate.mesh.removeFromParent();
		},
	};
}
