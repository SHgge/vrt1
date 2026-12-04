/**
 * @file A drawn picture in the read-out slot (owner: lesson-designer):
 * the small cross-section map of Scene 2 (SCENES Scene 2 "Place") and the
 * heart-wall diagram of S3-06, from the picture builders of
 * src/ui/story-pictures.js. No words in the slot (UI-43). The canvas is
 * redrawn and uploaded only when the picture's key changes (UI-39), never
 * per frame, and only in a frame whose one upload is free (upload-gate.js;
 * QA m-2). The pictures get the slot's own angular scale (`degPx`), so
 * their lines are drawn at least 0.15 degree wide (UI-80; QA m-3).
 *
 *   const slot = createPictureSlot({ name });
 *   slot.setPicture(picture)  { key, draw(ctx, rect, panel) }
 *   slot.setOutlined(on)      a cyan frame (the map is "outlined", S2-01)
 *   slot.show(on), slot.place(side)  (stage.addSlotObject)
 */
import * as THREE from 'three';

import { SHELL_RADIUS, spanMetres } from '../core/layout.js';
import { deferUpload } from './upload-gate.js';
import { placeInSlot } from './instruments.js';

const FACE_DEG = 8;
const CANVAS = 512;
/** The slot face as the pictures see a panel: canvas px per degree. */
const SLOT_SCALE = Object.freeze({ degPx: (deg) => (deg * CANVAS) / FACE_DEG, slot: true });

/** @param {{ name: string, side?: number }} o */
export function createPictureSlot({ name, side = -1 }) {
	const size = spanMetres(FACE_DEG, SHELL_RADIUS);
	const canvas = document.createElement('canvas');
	canvas.width = CANVAS;
	canvas.height = CANVAS;
	const ctx = canvas.getContext('2d');
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.minFilter = THREE.LinearMipmapLinearFilter;
	tex.anisotropy = 4;
	const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false });
	mat.name = `${name}_Material`;
	const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
	mesh.name = name;
	mesh.userData.uiShell = true;
	mesh.visible = false;
	placeInSlot(mesh, side);

	let picture = null;
	let outlined = false;
	let drawnKey = '';
	function draw() {
		const key = `${picture ? picture.key : '-'}|${outlined ? 1 : 0}`;
		if (key === drawnKey) return;
		drawnKey = key;
		ctx.fillStyle = '#141a21';
		ctx.fillRect(0, 0, CANVAS, CANVAS);
		if (picture) {
			ctx.save();
			picture.draw(ctx, { x: 24, y: 24, w: CANVAS - 48, h: CANVAS - 48 }, SLOT_SCALE);
			ctx.restore();
		}
		if (outlined) {
			ctx.strokeStyle = '#62d6e8';
			ctx.lineWidth = 14;
			ctx.strokeRect(7, 7, CANVAS - 14, CANVAS - 14);
		}
		tex.needsUpdate = true;
	}
	function redraw() {
		if (`${picture ? picture.key : '-'}|${outlined ? 1 : 0}` === drawnKey) return;
		deferUpload(mesh, draw);
	}
	// The first picture is drawn at boot (warm-up), outside any session.
	draw();
	return {
		mesh,
		group: mesh,
		place(s) {
			placeInSlot(mesh, s);
		},
		show(on) {
			mesh.visible = !!on;
		},
		setPicture(p) {
			picture = p;
			redraw();
		},
		setOutlined(on) {
			outlined = !!on;
			redraw();
		},
	};
}
