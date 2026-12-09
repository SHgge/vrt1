/**
 * @file The ride's drawn countdown mark (owner: xr-interaction-engineer;
 * UI_RULES UI-145: "one sound and a drawn countdown mark in the caption;
 * marks, not digits"). Three small dots that fill one by one over the cue
 * (`ride.cueProgress` 0..1), then all three stay filled while the world
 * moves; empty rings while the ride is ready. Geometry only (no canvas, no
 * upload); the dots are cockpit-locked (the lesson puts the group in the
 * caption, src/ui is lesson-designer's), fog off, UI Cyan on whatever
 * panel ink is behind them.
 *
 *   const mark = createCountdownMark({ distance: 1.25 });
 *   caption.group.add(mark.group); mark.group.position.set(x, y, 0.002);
 *   per frame: mark.set(ride.cueProgress, ride.state !== 'idle');
 */
import * as THREE from 'three';

import { WEIGHT_BOLD, fontCss, fontReady } from '../ui/font.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { spanMetres } from './layout.js';

export function createCountdownMark({ count = 3, dotDeg = 0.7, gapDeg = 0.7, lineDeg = 0.16, distance = 1.25, color = 0x62d6e8 } = {}) {
	const group = new THREE.Group();
	group.name = 'UI_RideCountdown';
	const r = spanMetres(dotDeg, distance) / 2;
	const w = spanMetres(lineDeg, distance);
	const step = 2 * r + spanMetres(gapDeg, distance);
	const mat = new THREE.MeshBasicMaterial({ color, fog: false, toneMapped: false });
	mat.name = 'UI_RideCountdownMaterial';
	const ringGeo = mergeGeometries(
		Array.from({ length: count }, (_, i) => {
			const g = new THREE.RingGeometry(r - w, r, 24);
			g.translate((i - (count - 1) / 2) * step, 0, 0);
			return g;
		}),
	);
	const rings = new THREE.Mesh(ringGeo, mat);
	rings.name = 'UI_RideCountdown_Rings';
	group.add(rings);
	const dots = [];
	for (let i = 0; i < count; i++) {
		const d = new THREE.Mesh(new THREE.CircleGeometry(r - w, 20), mat);
		d.name = `UI_RideCountdown_Dot${i + 1}`;
		d.position.set((i - (count - 1) / 2) * step, 0, 0.0005);
		d.visible = false;
		group.add(d);
		dots.push(d);
	}
	group.visible = false;
	let filled = -1;
	return {
		group,
		/** progress 0..1 over the cue; `shown` false hides the whole mark. */
		set(progress, shown = true) {
			group.visible = !!shown;
			const n = Math.min(count, Math.floor(progress * count + 1e-6));
			if (n === filled) return;
			filled = n;
			for (let i = 0; i < count; i++) dots[i].visible = i < n;
		},
		get filled() {
			return Math.max(0, filled);
		},
	};
}

/**
 * The ADULT ride test mark (D-043 item 2; `ride=motion`, dev builds only):
 * a small warm-white chip with one word in the accent ink, drawn ONCE into
 * a 256 x 64 canvas when the font is ready (no per-frame upload). Not a
 * target (the ray passes through), fog off, a child of the cockpit.
 * Height 1.8 degrees (word at 1.3 degrees, bold), width 7.2 degrees.
 */
export function createTestMark({ text, heightDeg = 1.8, widthDeg = 7.2, distance = 1.25 } = {}) {
	const canvas = document.createElement('canvas');
	canvas.width = 256;
	canvas.height = 64;
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	const mat = new THREE.MeshBasicMaterial({ map: tex, fog: false, toneMapped: false, alphaTest: 0.5 });
	mat.name = 'UI_TestMarkMaterial';
	const mesh = new THREE.Mesh(new THREE.PlaneGeometry(spanMetres(widthDeg, distance), spanMetres(heightDeg, distance)), mat);
	mesh.name = 'UI_RideTestMark';
	mesh.raycast = () => {};
	fontReady.then(() => {
		const ctx = canvas.getContext('2d');
		const r = 18;
		ctx.clearRect(0, 0, 256, 64);
		ctx.beginPath();
		ctx.moveTo(r, 2);
		ctx.arcTo(254, 2, 254, 62, r);
		ctx.arcTo(254, 62, 2, 62, r);
		ctx.arcTo(2, 62, 2, 2, r);
		ctx.arcTo(2, 2, 254, 2, r);
		ctx.closePath();
		ctx.fillStyle = '#ece8e0';
		ctx.fill();
		ctx.lineWidth = 3;
		ctx.strokeStyle = '#a8551e';
		ctx.stroke();
		ctx.fillStyle = '#7a3b12';
		ctx.font = fontCss((64 * 1.3) / heightDeg, WEIGHT_BOLD);
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText(text, 128, 34);
		tex.needsUpdate = true;
	});
	return { mesh };
}
