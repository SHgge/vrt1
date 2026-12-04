/**
 * @file A callout: BODY text of at most 2 lines on a plain plate beside a
 * STILL object in the world, turned towards E once when placed (owner:
 * lesson-designer; UI_RULES UI-46, C.2a budget 6: plate at most 20 degrees
 * wide, 2 lines of 17 characters). The text is a SCRIPT row (lines from
 * src/lesson/strings.js), drawn once (and once more when the bundled font
 * has settled, UI-36); never per frame.
 *
 *   const c = createCallout({ name, lines, at, eye });  parent.add(c.mesh)
 *   c.show(on)
 *   holdCallouts(on)   (stage) every callout yields to a tall panel
 *
 * A world callout stands in front of zone P from some seats; while a panel
 * taller than a caption (full page, figure page, question, cards, system,
 * calm or menu panel) is shown, every callout is held hidden (QA m-1,
 * recheck 2026-12-05). The scene's own wish (`show`) is kept, so the
 * callout comes back by itself when only a caption is shown again. A
 * callout placed clear of zone P (above its top edge, +9.5 degrees) is
 * built with `yields: false` and is never held.
 */
import * as THREE from 'three';

import { WEIGHT_TEXT, fontCss, fontReady } from './font.js';

const DEG = Math.PI / 180;
/** Plate 20 x 5.6 degrees; BODY 1.6 degrees (UI-30). */
const PLATE_DEG = { w: 20, h: 5.6 };
const BODY_DEG = 1.6;
const PX_PER_DEG = 48;

/** Every callout built, and whether a tall panel holds them hidden. */
const all = [];
let held = false;

/** Stage: a panel taller than a caption is shown (true) or not (false). */
export function holdCallouts(on) {
	if (held === !!on) return;
	held = !!on;
	for (const c of all) if (c.yields) c.mesh.visible = c.wanted && !held;
}

/**
 * @param {{ name: string, lines: string[], at: THREE.Vector3,
 *   eye?: THREE.Vector3, yields?: boolean }} o
 */
export function createCallout({ name, lines, at, eye = new THREE.Vector3(0, 1.2, 0), yields = true }) {
	const canvas = document.createElement('canvas');
	canvas.width = Math.round(PLATE_DEG.w * PX_PER_DEG);
	canvas.height = Math.round(PLATE_DEG.h * PX_PER_DEG);
	const ctx = canvas.getContext('2d');
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.minFilter = THREE.LinearMipmapLinearFilter;
	tex.anisotropy = 4;
	const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false, transparent: true, depthTest: false });
	mat.name = `${name}_Material`;
	const d = at.distanceTo(eye);
	const w = 2 * d * Math.tan((PLATE_DEG.w / 2) * DEG);
	const h = 2 * d * Math.tan((PLATE_DEG.h / 2) * DEG);
	const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
	mesh.name = name;
	mesh.renderOrder = 57;
	mesh.position.copy(at);
	mesh.lookAt(eye);
	mesh.visible = false;
	mesh.userData.callout = lines.slice();

	function draw() {
		const W = canvas.width;
		const H = canvas.height;
		ctx.clearRect(0, 0, W, H);
		const px = Math.round(BODY_DEG * PX_PER_DEG);
		ctx.font = fontCss(px, WEIGHT_TEXT);
		let tw = 0;
		for (const l of lines) tw = Math.max(tw, ctx.measureText(l).width);
		const pad = PX_PER_DEG * 0.6;
		const pw = Math.min(W, tw + 2 * pad);
		const pitch = px * 1.3;
		const ph = Math.min(H, lines.length * pitch + 2 * pad * 0.7);
		const x0 = (W - pw) / 2;
		const y0 = (H - ph) / 2;
		ctx.fillStyle = 'rgba(17, 24, 31, 0.92)';
		ctx.fillRect(x0, y0, pw, ph);
		ctx.strokeStyle = '#62d6e8';
		ctx.lineWidth = 3;
		ctx.strokeRect(x0 + 1.5, y0 + 1.5, pw - 3, ph - 3);
		ctx.fillStyle = '#F2EFE6';
		ctx.textAlign = 'left';
		ctx.textBaseline = 'middle';
		lines.forEach((l, i) => ctx.fillText(l, x0 + pad, y0 + pad * 0.7 + pitch * (i + 0.5)));
		tex.needsUpdate = true;
	}
	draw();
	fontReady.then(draw, draw);
	const entry = { mesh, wanted: false, yields };
	all.push(entry);
	return {
		mesh,
		show(on) {
			entry.wanted = !!on;
			mesh.visible = entry.wanted && !(held && yields);
		},
	};
}
