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
 * API:
 *   createMagDial({ interactions, side, marks, onStep, onSettled, drawFace })
 *   dial.group (`Cockpit_MagDial`, userData.uiShell = true)
 *   dial.update(deltaSeconds)       once per frame (pointer travel, lock)
 *   dial.index, dial.locked, dial.log, dial.rect()
 *   dial.reset()                    back to mark 0 (menu "start this scene
 *                                   again"; call it under a fade)
 */
import * as THREE from 'three';

import { SHELL_RADIUS, ZONES, angularRect, placeOnShell, spanMetres, zoneCentre } from './layout.js';
import { TARGET_STATE, createTargetPlate } from './target-plate.js';
import { isWorldFadeRunning, startWorldFade } from './fade.js';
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

/**
 * @param {{
 *   interactions: import('./interactions.js').InteractionSystem,
 *   side?: 1 | -1,              // +1 right (default; writing hand right), -1 left
 *   marks?: number,             // 3 to 5 (UI-68); 5 for the magnification dial
 *   name?: string,
 *   onStep?: (index: number, source: object) => (void | Promise<void>),
 *   onSettled?: (index: number) => void,
 *   drawFace?: (ctx: CanvasRenderingContext2D, layout: object) => void,
 * }} options
 */
export function createMagDial({
	interactions,
	side = 1,
	marks = 5,
	name = 'Cockpit_MagDial',
	onStep = () => {},
	onSettled = () => {},
	drawFace = defaultFace,
}) {
	const size = spanMetres(FACE_DEG, SHELL_RADIUS);
	const markAngles = [];
	for (let i = 0; i < marks; i++)
		markAngles.push(marks === 1 ? 0 : -MARK_ARC_DEG + (2 * MARK_ARC_DEG * i) / (marks - 1));

	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = CANVAS;
	const centre = CANVAS / 2;
	const radius = CANVAS * 0.42;
	const markRadius = radius * 0.78;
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
	drawFace(canvas.getContext('2d'), layout);
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.minFilter = THREE.LinearMipmapLinearFilter;
	texture.anisotropy = 4;

	const plate = createTargetPlate({
		name: `${name}_Face`,
		width: size,
		height: size,
		targets: [{ id: 'dial', x: 0, y: 0, w: size, h: size }],
		map: texture,
	});
	const group = new THREE.Group();
	group.name = name;
	group.userData.uiShell = true;
	const c = zoneCentre(ZONES.S, side);
	placeOnShell(group, c.yaw, c.elev, SHELL_RADIUS);
	group.add(plate.mesh);

	const cyan = new THREE.MeshBasicMaterial({ color: 0x62d6e8, toneMapped: false });
	cyan.name = `${name}_MarkMaterial`;
	// Pointer: a bar from the centre to the mark radius, 4 mm wide
	// (UI-80: >= 0.15 degree = 3.3 mm at 1.25 m).
	const metresPerPx = size / CANVAS;
	const pointerLen = markRadius * metresPerPx * 0.86;
	const pointerGeo = new THREE.PlaneGeometry(0.0045, pointerLen);
	pointerGeo.translate(0, pointerLen / 2, 0.002);
	const pointer = new THREE.Mesh(pointerGeo, cyan);
	pointer.name = `${name}_Pointer`;
	group.add(pointer);
	// Next-mark ring (line 0.18 degree = 3.9 mm).
	const ringR = 0.011;
	const ring = new THREE.Mesh(new THREE.RingGeometry(ringR, ringR + 0.0039, 28), cyan);
	ring.name = `${name}_NextMark`;
	group.add(ring);

	let index = 0;
	let locked = false;
	let lockUntil = 0;
	let pointerFrom = markAngles[0];
	let pointerTo = markAngles[0];
	let pointerT = 1;
	const log = [];
	const now = () => performance.now() / 1000;

	function placeRing() {
		const next = index + 1;
		ring.visible = next < marks;
		if (!ring.visible) return;
		const m = layout.marks[next];
		ring.position.set((m.x - centre) * metresPerPx, (centre - m.y) * metresPerPx, 0.002);
	}
	function setPointer(angleDeg) {
		pointer.rotation.z = -angleDeg * DEG;
	}
	setPointer(markAngles[0]);
	placeRing();

	function refresh() {
		plate.setState('dial', index >= marks - 1 ? TARGET_STATE.chosen : TARGET_STATE.idle);
	}
	refresh();

	const target = {
		id: 'dial',
		mesh: plate.mesh,
		pressHaptic: false,
		enabled: () => !locked && index < marks - 1 && !isWorldFadeRunning(),
		view: {
			setHover: (on) => plate.setHover('dial', on),
			setPressed: (on) => plate.setPressed('dial', on),
		},
		onPress: (source) => {
			if (locked || index >= marks - 1) return;
			locked = true;
			const next = index + 1;
			log.push({ t: Math.round(now() * 1000) / 1000, event: 'press', to: next, hand: source.hand });
			if (source.controller) haptic('detent', source.controller);
			pointerFrom = markAngles[index];
			pointerTo = markAngles[next];
			pointerT = 0;
			index = next;
			placeRing();
			refresh();
			startWorldFade({ onSwap: () => onStep(next, source) }).then((ok) => {
				log.push({ t: Math.round(now() * 1000) / 1000, event: ok ? 'faded-in' : 'fade-refused', at: next });
				lockUntil = now() + LOCK_AFTER_FADE_S;
			});
		},
	};
	interactions.registerTarget(target);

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
		reset() {
			index = 0;
			locked = false;
			lockUntil = 0;
			pointerT = 1;
			setPointer(markAngles[0]);
			placeRing();
			refresh();
		},
		rect: () => angularRect(plate.mesh),
	};
}
