/**
 * @file World-anchored marks of the model room (owner: xr-interaction-
 * engineer): station rings, corner brackets round a heart, drop-zone and
 * bin outlines, the chosen mark (UI_RULES UI-122, UI-80).
 *
 * Every mark is world-placed, STILL (its matrix never changes while it is
 * visible), unlit, and on the stock `MeshBasicMaterial` with `fog: true`:
 * the render module's fog chunk (src/render/fog.js) then gives it the world
 * fade and the calm glass with the room (UI-18, UI-19 (d)); the room's fog
 * (near 60 m) hazes nothing at 1.4-1.8 m. A state change is a visibility or
 * a colour uniform (UI-39: no canvas redraw, no texture upload). Line
 * widths are set in DEGREES at the mark's distance (UI-80: >= 0.15, thick
 * >= 0.3).
 *
 * PROGRAM KEY (QA M-3, PERF_BUDGET programs_total): every mark AND every
 * hit proxy uses `MARK_MATERIAL_PARAMS` = the stock basic program with fog,
 * no tone mapping, double-sided, opaque, no map. That is exactly the key of
 * the lesson's existing world lines (`Artery_TracerMaterial` in
 * src/scenes/world1.js, `Artery_P0OutlineMaterial` in src/scenes/p0-outline.js),
 * so the room adds NO program for its marks. The hit proxies share ONE
 * material (`HIT_MATERIAL`, `visible: false`, no colour or depth write):
 * the warm-up compiles it (renderer.compile ignores `visible`), and it
 * compiles to that same program. Do not change these parameters without
 * re-running `bash tools/perf.sh of=play preview=1 u01=1`
 * (`update01-unique-programs`). Tone mapping is identity x exposure 1 in
 * this project (src/render/renderer.js), so `toneMapped` changes no colour.
 *
 * Set-up only (allocates); nothing here runs per frame except `pulse`.
 */
import * as THREE from 'three';

import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { spanMetres } from './layout.js';

/** ART_BIBLE C.3: UI Cyan; Panel Text Dim for a dimmed outline. */
export const MARK_COLORS = Object.freeze({ cyan: 0x62d6e8, dim: 0xb9c1c9, ink: 0x141a21 });

/** The marks' program key (see the file comment): shared with the lesson's world lines. */
export const MARK_MATERIAL_PARAMS = Object.freeze({ fog: true, toneMapped: false, side: THREE.DoubleSide });

/** One material per mark that pulses or dims; same program for all. */
export function markMaterial(color = MARK_COLORS.cyan) {
	return new THREE.MeshBasicMaterial({ color, ...MARK_MATERIAL_PARAMS });
}

/**
 * The ONE material of every hit proxy: draws nothing (`visible: false`;
 * no colour or depth write if a renderer ever drew it) and compiles to the
 * marks' program. Shared: never change it per mesh.
 */
export const HIT_MATERIAL = new THREE.MeshBasicMaterial({ ...MARK_MATERIAL_PARAMS, visible: false, colorWrite: false, depthWrite: false });
HIT_MATERIAL.name = 'Mark_HitProxyMaterial';

/** A ring of outer diameter `outerDeg` and line `lineDeg`, seen at `distance`. */
export function ringGeometry(outerDeg, lineDeg, distance, segments = 48) {
	const ro = spanMetres(outerDeg, distance) / 2;
	const w = spanMetres(lineDeg, distance);
	return new THREE.RingGeometry(ro - w, ro, segments, 1);
}

function quad(w, h, x, y) {
	const g = new THREE.PlaneGeometry(w, h);
	g.translate(x, y, 0);
	return g;
}

/**
 * Four L-shaped corners round a w x h rectangle (metres), legs `leg`, line
 * `line` (metres), drawn just OUTSIDE the rectangle.
 */
export function bracketGeometry(w, h, leg, line) {
	const parts = [];
	for (const sx of [-1, 1]) {
		for (const sy of [-1, 1]) {
			const cx = sx * (w / 2 + line / 2);
			const cy = sy * (h / 2 + line / 2);
			parts.push(quad(leg, line, cx - (sx * (leg - line)) / 2, cy));
			parts.push(quad(line, leg, cx, cy - (sy * (leg - line)) / 2));
		}
	}
	return mergeGeometries(parts);
}

/**
 * A rectangle outline (inside the w x h rectangle). With `dash` > 0 the
 * outline is dashed (UI-80 dimmed: dash and gap each `dash` metres).
 */
export function outlineGeometry(w, h, line, dash = 0) {
	const parts = [];
	const edge = (len, horizontal, offset) => {
		if (!(dash > 0)) {
			parts.push(horizontal ? quad(len, line, 0, offset) : quad(line, len, offset, 0));
			return;
		}
		// n dashes of half a step each, centred in their steps.
		const n = Math.max(1, Math.floor(len / (2 * dash)));
		const step = len / n;
		for (let i = 0; i < n; i++) {
			const c = -len / 2 + step * (i + 0.5);
			parts.push(horizontal ? quad(step / 2, line, c, offset) : quad(line, step / 2, offset, c));
		}
	};
	edge(w, true, h / 2 - line / 2);
	edge(w, true, -h / 2 + line / 2);
	edge(h - 2 * line, false, w / 2 - line / 2);
	edge(h - 2 * line, false, -w / 2 + line / 2);
	return mergeGeometries(parts);
}

/** The CHOSEN mark of UI-80: a filled square near the top-right corner. */
export function chosenMarkGeometry(w, h, size) {
	return quad(size, size, w / 2 - size * 1.6, h / 2 - size * 1.6);
}

/** A mark mesh (no shadows, never a ray blocker: marks are not targets). */
export function markMesh(geometry, material, name) {
	const mesh = new THREE.Mesh(geometry, material);
	mesh.name = name;
	mesh.renderOrder = 2;
	mesh.matrixAutoUpdate = true;
	return mesh;
}

/**
 * A press-target plane that draws nothing (`HIT_MATERIAL`, `visible:
 * false`) but stays `visible` for the ray test of src/core/interactions.js
 * (double-sided: a ray from either side hits it). Still: its matrix is set
 * once (a proxy for a beating heart, UI-62).
 */
export function hitPlane(w, h, name) {
	const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), HIT_MATERIAL);
	mesh.name = name;
	mesh.userData.hitProxy = true;
	return mesh;
}

/** Hinted outline (UI-80, UI-84: 0.5 Hz): colour between ink and cyan. */
const PULSE_A = new THREE.Color(MARK_COLORS.cyan);
const PULSE_B = new THREE.Color(0x2a5560);
export function pulse(material, t) {
	const k = 0.55 + 0.45 * Math.cos(Math.PI * t);
	material.color.copy(PULSE_B).lerp(PULSE_A, k);
}
