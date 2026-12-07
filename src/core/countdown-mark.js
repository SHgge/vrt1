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

import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { spanMetres } from './layout.js';

export function createCountdownMark({ count = 3, dotDeg = 0.7, gapDeg = 0.7, lineDeg = 0.16, distance = 1.25 } = {}) {
	const group = new THREE.Group();
	group.name = 'UI_RideCountdown';
	const r = spanMetres(dotDeg, distance) / 2;
	const w = spanMetres(lineDeg, distance);
	const step = 2 * r + spanMetres(gapDeg, distance);
	const mat = new THREE.MeshBasicMaterial({ color: 0x62d6e8, fog: false, toneMapped: false });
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
