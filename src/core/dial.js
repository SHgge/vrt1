/**
 * @file The magnification dial (owner: xr-interaction-engineer; the face's
 * pictures are drawn by src/ui or the artist through `drawFace`).
 *
 * UI_RULES UI-11 and UI-68 (SCENES S0-06):
 *   - Five marks, four presses, never a flight. The whole face (8 x 8
 *     degrees, in the CONTROL slot on the writing-hand side, zone S) is
 *     ONE target; a press anywhere on it moves the pointer to the next mark
 *     (quickly: <= 0.2 s, with a detent pulse) and starts ONE world fade
 *     (src/core/fade.js). The world swap (`onStep`) runs in the frame the
 *     fade is complete (UI-10), to a STILL, world-locked picture.
 *   - Locked from the press until the fade has come back in, and for
 *     1.2 s after that (one step = 2.0 s, four presses >= 8 s; 10 presses in 1 s take
 *     exactly one step). No backward step.
 *   - The NEXT mark is outlined on the face (a ring), so the caption can
 *     name it before the press. The face carries drawn symbols or digits
 *     only (UI-43); no words.
 *
 * Face canvas contract: 256 x 256 px, transparent outside the face disc;
 * `drawFace(ctx, layout)` with layout = { size, centre, radius, marks:
 * [{ index, angleDeg, x, y }] } (angle clockwise from straight up) is
 * called ONCE. The pointer and the next-mark ring are geometry (UI-39).
 *
 * World fade per step (`fade` option): true (default, the magnification
 * dial: every step is one world fade, the lock-out counts from the fade-in),
 * false (a dial that changes no scale, e.g. the time dial of S1-01 "does not
 * fade the world": `onStep` runs at the press, the lock-out counts from the
 * press), or a function `(index) => boolean` deciding per mark.
 *
 * A step that RUNS (`waitStep: true`; the age dial of Scene 2, the replay
 * dial of Scene 3): `onStep` returns a promise (an authored animation,
 * src/core/run-clock.js) and the dial stays locked until it has resolved,
 * then for `lockS` more (UI-68: "locked briefly after any step").
 *
 * The lesson's lock-out (`setLimit(n)`): presses are taken only while the
 * pointer is below mark n (SCENES S2-03 stops the age dial at mark 2,
 * S2-05 at mark 4); the next-mark ring is hidden while the dial is at its
 * limit, so the face never outlines a mark the step does not offer.
 *
 * API:
 *   createMagDial({ interactions, side, marks, markAngles, id, name, fade,
 *                   holdS, lockS, onStep, onSettled, drawFace, waitStep,
 *                   ringRadius, pointerScale, limit })
 *   dial.group (`Cockpit_MagDial`, userData.uiShell = true)
 *   dial.update(deltaSeconds)       once per frame (pointer travel, lock)
 *   dial.index, dial.locked, dial.marks, dial.log, dial.rect()
 *   dial.limit, dial.setLimit(n)    the lesson's lock-out (see above)
 *   dial.stepping                   true while a waited step runs
 *   dial.redrawFace(drawFace?)      draws the face canvas again ONCE (e.g.
 *                                   when the bundled font has loaded; never
 *                                   per frame, UI-39)
 *   dial.setToLast({ fade }) -> Promise<boolean>
 *                                   the "skip step" path: ONE step straight
 *                                   to the last mark (the marks between are
 *                                   not visited, no `onStep` for them), with
 *                                   the step's world fade unless `fade` says
 *                                   otherwise; waits for a running world
 *                                   fade first. Resolves true when the last
 *                                   mark's `onStep` has run and the fade is
 *                                   back in (at once if already there).
 *   dial.set(index)                 silent: pointer, ring and state only, no
 *                                   `onStep`, no fade (restoring a state;
 *                                   call it under a fade if the world must
 *                                   follow)
 *   dial.reset()                    back to mark 0 (menu "start this scene
 *                                   again"; call it under a fade)
 *   dial.show(on), dial.place(side), dial.setHinted(on), dial.tick(t)
 *                                   slot-object helpers (src/scenes/stage.js
 *                                   `addSlotObject`, hint ladder, pulse time)
 */
import * as THREE from 'three';

import { SHELL_RADIUS, ZONES, angularRect, placeOnShell, spanMetres, zoneCentre } from './layout.js';
import { TARGET_STATE, createTargetPlate } from './target-plate.js';
import { isWorldFadeRunning, startWorldFade, whenWorldFadeIdle } from './fade.js';
import { haptic } from './haptics.js';

const DEG = Math.PI / 180;
const FACE_DEG = 8;
const CANVAS = 256;
/** UI-68: pointer travel <= 0.2 s; lock-out >= 1.0 s after a fade. 1.2 s
 *  makes one step 2.0 s (fade 0.8 + lock 1.2): four presses take >= 8 s,
 *  as UI-11 states. */
const POINTER_TRAVEL_S = 0.15;
const LOCK_AFTER_FADE_S = 1.2;
const MARK_ARC_DEG = 100;
/** Line width of the next-mark ring (0.18 degree at 1.25 m). */
const RING_LINE_M = 0.0039;

/**
 * Face geometry for face drawers that must lay out their own marks (the
 * age dial's label spacing, src/core/time-dials.js): canvas size, the mark
 * radius in canvas px, metres per canvas px, and the ring's line width in
 * metres (the ring of radius r reaches r + RING_LINE_M).
 */
export const DIAL_FACE = Object.freeze({
	canvasPx: CANVAS,
	markRadiusPx: CANVAS * 0.42 * 0.78,
	metresPerPx: spanMetres(FACE_DEG, SHELL_RADIUS) / CANVAS,
	ringLineM: RING_LINE_M,
});

function defaultFace(ctx, layout) {
	const { centre, radius, marks } = layout;
	ctx.strokeStyle = '#B9C1C9';
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.arc(centre, centre, radius, 0, Math.PI * 2);
	ctx.stroke();
	ctx.fillStyle = '#F2EFE6';
	for (const m of marks) {
		ctx.beginPath();
		ctx.arc(m.x, m.y, 9, 0, Math.PI * 2);
		ctx.fill();
	}
}

/** The `source` handed to `onStep` by `setToLast` (no hand pressed it). */
export const SKIP_SOURCE = Object.freeze({ kind: 'skip', hand: null, controller: null });

/**
 * @param {{
 *   interactions: import('./interactions.js').InteractionSystem,
 *   side?: 1 | -1,              // +1 right (default; writing hand right), -1 left
 *   marks?: number,             // 3 to 5 (UI-68); 5 for the magnification dial
 *                               // (the U01 age dial has 6: its own label
 *                               // spacing in src/core/time-dials.js)
 *   markAngles?: number[],      // mark angles in degrees, clockwise from up
 *                               // (default: spread over +-100 degrees)
 *   id?: string,                // target id (default 'dial')
 *   name?: string,
 *   fade?: boolean | ((index: number) => boolean), // world fade per step
 *   holdS?: number,             // world-fade hold (UI-08: 0.1-1.0 s)
 *   lockS?: number,             // lock-out after the step (UI-68: >= 1.0 s)
 *   onStep?: (index: number, source: object) => (void | Promise<void>),
 *   onSettled?: (index: number) => void,
 *   drawFace?: (ctx: CanvasRenderingContext2D, layout: object) => void,
 * }} options
 */
export function createMagDial({
	interactions,
	side = 1,
	marks: markCount = 5,
	markAngles: givenAngles = null,
	id = 'dial',
	name = 'Cockpit_MagDial',
	fade = true,
	holdS = 0.1,
	lockS = LOCK_AFTER_FADE_S,
	onStep = () => {},
	onSettled = () => {},
	drawFace = defaultFace,
	waitStep = false,
	ringRadius = 0.011,
	pointerScale = 0.86,
	limit: initialLimit = Infinity,
}) {
	const size = spanMetres(FACE_DEG, SHELL_RADIUS);
	const markAngles = [];
	const marks = givenAngles ? givenAngles.length : markCount;
	for (let i = 0; i < marks; i++)
		markAngles.push(
			givenAngles ? givenAngles[i] : marks === 1 ? 0 : -MARK_ARC_DEG + (2 * MARK_ARC_DEG * i) / (marks - 1),
		);
	const fadeAt = (index) => (typeof fade === 'function' ? !!fade(index) : !!fade);

	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = CANVAS;
	const centre = CANVAS / 2;
	const radius = CANVAS * 0.42;
	const markRadius = DIAL_FACE.markRadiusPx;
	const layout = {
		size: CANVAS,
		centre,
		radius,
		marks: markAngles.map((a, index) => ({
			index,
			angleDeg: a,
			x: centre + markRadius * Math.sin(a * DEG),
			y: centre - markRadius * Math.cos(a * DEG),
		})),
	};
	let faceDrawer = drawFace;
	drawFace(canvas.getContext('2d'), layout);
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.minFilter = THREE.LinearMipmapLinearFilter;
	texture.anisotropy = 4;

	const plate = createTargetPlate({
		name: `${name}_Face`,
		width: size,
		height: size,
		targets: [{ id, x: 0, y: 0, w: size, h: size }],
		map: texture,
	});
	const group = new THREE.Group();
	group.name = name;
	group.userData.uiShell = true;
	const c = zoneCentre(ZONES.S, side);
	placeOnShell(group, c.yaw, c.elev, SHELL_RADIUS);
	group.add(plate.mesh);

	const cyan = new THREE.MeshBasicMaterial({ color: 0x62d6e8, toneMapped: false, fog: false });
	cyan.name = `${name}_MarkMaterial`;
	// Pointer: a bar from the centre to the mark radius, 4 mm wide
	// (UI-80: >= 0.15 degree = 3.3 mm at 1.25 m).
	const metresPerPx = size / CANVAS;
	const pointerLen = markRadius * metresPerPx * pointerScale;
	const pointerGeo = new THREE.PlaneGeometry(0.0045, pointerLen);
	pointerGeo.translate(0, pointerLen / 2, 0.002);
	const pointer = new THREE.Mesh(pointerGeo, cyan);
	pointer.name = `${name}_Pointer`;
	group.add(pointer);
	// Next-mark ring (line 0.18 degree = 3.9 mm).
	const ringR = ringRadius;
	const ring = new THREE.Mesh(new THREE.RingGeometry(ringR, ringR + RING_LINE_M, 28), cyan);
	ring.name = `${name}_NextMark`;
	group.add(ring);

	let index = 0;
	let limit = Math.min(marks - 1, initialLimit);
	let stepping = false;
	let locked = false;
	let lockUntil = 0;
	let pointerFrom = markAngles[0];
	let pointerTo = markAngles[0];
	let pointerT = 1;
	const log = [];
	const now = () => performance.now() / 1000;

	function placeRing() {
		const next = index + 1;
		ring.visible = next < marks && next <= limit;
		if (!ring.visible) return;
		const m = layout.marks[next];
		ring.position.set((m.x - centre) * metresPerPx, (centre - m.y) * metresPerPx, 0.002);
	}
	function setPointer(angleDeg) {
		pointer.rotation.z = -angleDeg * DEG;
	}
	setPointer(markAngles[0]);
	placeRing();

	let hinted = false;
	function refresh() {
		plate.setState(id, hinted ? TARGET_STATE.hinted : index >= marks - 1 ? TARGET_STATE.chosen : TARGET_STATE.idle);
	}
	refresh();
	const stamp = () => Math.round(now() * 1000) / 1000;

	/**
	 * One step to mark `next` (a press, or the skip path): pointer travel,
	 * then `onStep` under a world fade or at once; locked until the fade is
	 * back in (or from now, without a fade) plus `lockS`.
	 */
	function runStep(next, source, fadeOverride) {
		locked = true;
		lockUntil = 0;
		log.push({ t: stamp(), event: source === SKIP_SOURCE ? 'set-last' : 'press', to: next, hand: source.hand });
		pointerFrom = markAngles[index];
		pointerTo = markAngles[next];
		pointerT = 0;
		index = next;
		placeRing();
		refresh();
		const withFade = fadeOverride === undefined ? fadeAt(next) : !!fadeOverride;
		if (withFade) {
			return startWorldFade({ onSwap: () => onStep(next, source), holdS }).then((ok) => {
				log.push({ t: stamp(), event: ok ? 'faded-in' : 'fade-refused', at: next });
				lockUntil = now() + lockS;
				return ok;
			});
		}
		let result = null;
		try {
			result = onStep(next, source);
		} catch (err) {
			console.error('[PAGE_ERROR] dial step failed:', err);
		}
		log.push({ t: stamp(), event: 'stepped', at: next });
		if (waitStep && result && typeof result.then === 'function') {
			// Locked until the run has ended, then lockS more (lockUntil 0 =
			// no unlock time yet).
			stepping = true;
			const end = () => {
				stepping = false;
				lockUntil = now() + lockS;
				log.push({ t: stamp(), event: 'run-ended', at: next });
				return true;
			};
			return result.then(end, end);
		}
		lockUntil = now() + lockS;
		return Promise.resolve(result).then(
			() => true,
			() => true,
		);
	}

	const target = {
		id,
		mesh: plate.mesh,
		pressHaptic: false,
		enabled: () => !locked && index < limit && !(fadeAt(index + 1) && isWorldFadeRunning()),
		view: {
			setHover: (on) => plate.setHover(id, on),
			setPressed: (on) => plate.setPressed(id, on),
		},
		onPress: (source) => {
			if (locked || index >= limit) return;
			if (fadeAt(index + 1) && isWorldFadeRunning()) return;
			if (source.controller) haptic('detent', source.controller);
			runStep(index + 1, source);
		},
	};
	interactions.registerTarget(target);

	function setSilently(i) {
		index = Math.max(0, Math.min(marks - 1, Math.round(i)));
		locked = false;
		lockUntil = 0;
		pointerT = 1;
		pointerFrom = pointerTo = markAngles[index];
		setPointer(markAngles[index]);
		placeRing();
		refresh();
	}

	return {
		group,
		plate,
		target,
		log,
		get index() {
			return index;
		},
		get locked() {
			return locked;
		},
		get marks() {
			return marks;
		},
		get limit() {
			return limit;
		},
		get stepping() {
			return stepping;
		},
		/** The lesson's lock-out: presses only while the pointer is below n. */
		setLimit(n) {
			limit = Math.max(0, Math.min(marks - 1, Number.isFinite(n) ? Math.round(n) : marks - 1));
			placeRing();
		},
		redrawFace(draw) {
			if (draw) faceDrawer = draw;
			const ctx = canvas.getContext('2d');
			ctx.clearRect(0, 0, CANVAS, CANVAS);
			faceDrawer(ctx, layout);
			texture.needsUpdate = true;
		},
		update(delta) {
			if (pointerT < 1) {
				pointerT = Math.min(1, pointerT + delta / POINTER_TRAVEL_S);
				const e = 1 - (1 - pointerT) * (1 - pointerT);
				setPointer(pointerFrom + (pointerTo - pointerFrom) * e);
			}
			if (locked && lockUntil > 0 && now() >= lockUntil) {
				locked = false;
				lockUntil = 0;
				log.push({ t: Math.round(now() * 1000) / 1000, event: 'unlocked', at: index });
				onSettled(index);
			}
		},
		/**
		 * Skip path: one step straight to the last mark (see the file
		 * header). `fade` overrides the dial's fade option for this step.
		 */
		async setToLast({ fade: fadeOverride } = {}) {
			for (let guard = 0; guard < 4 && isWorldFadeRunning(); guard++) await whenWorldFadeIdle();
			if (index >= marks - 1) return true;
			return runStep(marks - 1, SKIP_SOURCE, fadeOverride);
		},
		set(i) {
			setSilently(i);
		},
		reset() {
			setSilently(0);
		},
		show(on) {
			group.visible = !!on;
		},
		place(s) {
			const z = zoneCentre(ZONES.S, s >= 0 ? 1 : -1);
			placeOnShell(group, z.yaw, z.elev, SHELL_RADIUS);
		},
		setHinted(on) {
			hinted = !!on;
			refresh();
		},
		tick(t) {
			plate.setTime(t);
		},
		rect: () => angularRect(plate.mesh),
	};
}
