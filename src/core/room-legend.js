/**
 * @file The legend plate of the supply overlay on the two hearts (owner:
 * xr-interaction-engineer; T-007 fix round, bio M-2; UI-122, UI-123,
 * UI-46, UI-43; ART_BIBLE K.3.6; SCRIPT ROOM.call.1, ROOM.call.2,
 * S4-06.call.1).
 *
 * "Never colour alone; a drawn legend" (SCENES U.4, K.3.6): a still,
 * opaque ink plate BETWEEN the hearts above the cutaway (centre yaw -1.5,
 * top edge at elevation +17, D 1.45; `LEGEND` in src/core/room-layout.js),
 * never on a heart (UI-123: no word on a beating surface). Each row is a
 * drawn SWATCH in the overlay's own code (pattern AND lightness, K.3.6)
 * followed by ONE SCRIPT row at BODY 1.6 degrees (at most 17 characters,
 * UI-46). At most 3 rows; the plate counts as the two callouts of UI-46
 * (no other callout while it shows). Light text #f0ede4 on ink #141a21
 * (UI-32, RU-05 >= 7:1). Not a target.
 *
 * The strings are GIVEN by the lesson (from src/lesson/strings.js; this
 * module holds no student text). Every row is drawn ONCE into an atlas at
 * construction (and once more when the bundled font has settled, UI-36);
 * `setRows(keys)` only rewrites the plate's four corners and the rows'
 * quads (no canvas redraw, no upload, UI-39). The plate's group is placed
 * once and never moves (UI-122); a row change while it shows changes
 * vertices, never a matrix. Fogged (marks' key for the plate, atlas key
 * for the rows): the world fade and the calm glass reach it; no new program.
 *
 * Swatch kinds (ART_BIBLE K.3.6 / C colours; the bio heart shader draws
 * the same code on the hearts):
 *   'none'    enough blood: Muscle Rose #B4564C, no pattern
 *   'hatch'   too little blood: Muscle Dusk #6E5560 base, single hatching
 *             in Overlay Hatch #EDE6DA, dashed outline
 *   'cross'   dead muscle: Muscle Dead #4A4650, cross-hatching
 *   'stipple' scar (later): Scar Grey #B8B3AB with dark stipple
 *
 *   createRoomLegend({ parent, rows: { <key>: { swatch, text } } })
 *     -> { group, setRows(keys), show(on), rows (shown keys), status(), dispose() }
 */
import * as THREE from 'three';

import { ATLAS_PX_PER_DEG, ROOM_TEXT_COLORS, atlasMaterial, atlasQuads, clearQuad, createAtlas, rectGeometry, setQuad, setRect } from './room-text.js';
import { FONT_STACK, fontReady } from '../ui/font.js';
import { LEGEND, faceEye, roomPoint, spanAt } from './room-layout.js';
import { MARK_COLORS, markMaterial, markMesh } from './room-marks.js';

/** ART_BIBLE C (diagram colours) and K.3.6 (Overlay Hatch). */
export const LEGEND_SWATCH_COLORS = Object.freeze({
	muscleRose: '#b4564c',
	muscleDusk: '#6e5560',
	muscleDead: '#4a4650',
	scarGrey: '#b8b3ab',
	hatch: '#ede6da',
	stipple: '#4a4650',
});

const EM_PX = Math.round(LEGEND.bodyDeg * ATLAS_PX_PER_DEG); // 51
const ROW_PX = Math.round(EM_PX * LEGEND.lineEm); // 71
const ATLAS_W = Math.round(LEGEND.maxWDeg * ATLAS_PX_PER_DEG); // 640
const MAX_DEFINED = 4;
const ATLAS_H = ROW_PX * MAX_DEFINED;
const PAD_PX = Math.round(0.35 * EM_PX);
const SWATCH_PX = EM_PX;
const GAP_PX = Math.round(0.45 * EM_PX);

function drawSwatch(ctx, kind, x, y, s) {
	const C = LEGEND_SWATCH_COLORS;
	const base = { none: C.muscleRose, hatch: C.muscleDusk, cross: C.muscleDead, stipple: C.scarGrey }[kind] || C.muscleRose;
	ctx.save();
	ctx.fillStyle = base;
	ctx.fillRect(x, y, s, s);
	ctx.beginPath();
	ctx.rect(x, y, s, s);
	ctx.clip();
	// K.3.6: hatch lines 0.3 degree wide, 0.9 degree apart (as on the heart at 1.80 m).
	const lw = (0.3 / LEGEND.bodyDeg) * EM_PX;
	const step = (0.9 / LEGEND.bodyDeg) * EM_PX;
	const lines = (dir) => {
		ctx.strokeStyle = C.hatch;
		ctx.lineWidth = lw;
		for (let k = -s; k < 2 * s; k += step) {
			ctx.beginPath();
			if (dir > 0) {
				ctx.moveTo(x + k, y + s);
				ctx.lineTo(x + k + s, y);
			} else {
				ctx.moveTo(x + k, y);
				ctx.lineTo(x + k + s, y + s);
			}
			ctx.stroke();
		}
	};
	if (kind === 'hatch') lines(1);
	if (kind === 'cross') {
		lines(1);
		lines(-1);
	}
	if (kind === 'stipple') {
		ctx.fillStyle = C.stipple;
		const r = lw * 0.55;
		for (let j = 0; j < 4; j++)
			for (let i = 0; i < 4; i++) {
				ctx.beginPath();
				ctx.arc(x + ((i + 0.5 + (j % 2) * 0.5) * s) / 4, y + ((j + 0.5) * s) / 4, r, 0, Math.PI * 2);
				ctx.fill();
			}
	}
	ctx.restore();
	if (kind === 'hatch') {
		// K.3.6: a dashed outline bounds the region in every overlay state.
		ctx.save();
		ctx.strokeStyle = C.hatch;
		ctx.lineWidth = Math.max(5, (0.15 / LEGEND.bodyDeg) * EM_PX);
		ctx.setLineDash([s * 0.18, s * 0.12]);
		ctx.strokeRect(x + ctx.lineWidth / 2, y + ctx.lineWidth / 2, s - ctx.lineWidth, s - ctx.lineWidth);
		ctx.restore();
	}
}

/**
 * @param {{ parent: object, rows: Record<string, { swatch: 'none'|'hatch'|'cross'|'stipple', text: string }> }} o
 */
export function createRoomLegend({ parent, rows }) {
	const keys = Object.keys(rows || {});
	if (keys.length > MAX_DEFINED) throw new Error(`room legend: at most ${MAX_DEFINED} rows defined`);
	for (const k of keys) {
		const t = String(rows[k].text || '');
		if ([...t].length > LEGEND.maxChars) console.warn(`[room legend] row ${k} has ${[...t].length} characters (UI-46: at most ${LEGEND.maxChars})`);
	}
	const atlas = createAtlas(ATLAS_W, ATLAS_H, 'UI_RoomLegend_Atlas');
	const rowWidthPx = {}; // key -> drawn width (px), from the font's measure
	let fontDrawn = false;

	function draw(withText) {
		const { ctx, texture } = atlas;
		ctx.fillStyle = ROOM_TEXT_COLORS.ink;
		ctx.fillRect(0, 0, ATLAS_W, ATLAS_H);
		keys.forEach((k, i) => {
			const y0 = i * ROW_PX;
			drawSwatch(ctx, rows[k].swatch, PAD_PX, y0 + (ROW_PX - SWATCH_PX) / 2, SWATCH_PX);
			const tx = PAD_PX + SWATCH_PX + GAP_PX;
			let w = tx + PAD_PX;
			if (withText) {
				ctx.fillStyle = ROOM_TEXT_COLORS.text;
				ctx.textAlign = 'left';
				ctx.textBaseline = 'middle';
				ctx.font = `500 ${EM_PX}px ${FONT_STACK}`;
				ctx.fillText(String(rows[k].text || ''), tx, y0 + ROW_PX / 2 + 2);
				w = tx + ctx.measureText(String(rows[k].text || '')).width + PAD_PX;
				if (w > ATLAS_W) console.warn(`[room legend] row ${k} is ${Math.round(w)} px, wider than the ${ATLAS_W} px plate (UI-46: plate <= ${LEGEND.maxWDeg} degrees)`);
			}
			rowWidthPx[k] = Math.min(ATLAS_W, Math.ceil(w));
		});
		texture.needsUpdate = true;
	}
	draw(false);

	const group = new THREE.Group();
	group.name = 'UI_RoomLegend';
	// Top-centre of the plate at (LEGEND.yaw, +17); the group sits there, facing E.
	const top = roomPoint(LEGEND.yaw, LEGEND.topElev, LEGEND.D, new THREE.Vector3());
	group.position.copy(top);
	faceEye(group);
	group.visible = false;
	parent.add(group);
	// Metres per atlas pixel at the plate's distance (the plate is small: one scale).
	const mPerPx = spanAt(1, top) / ATLAS_PX_PER_DEG;
	const bodyMat = markMaterial(MARK_COLORS.ink);
	const bodyGeo = rectGeometry(1, 1);
	const body = markMesh(bodyGeo, bodyMat, 'UI_RoomLegend_Plate');
	const quads = atlasQuads(LEGEND.maxRows);
	const material = atlasMaterial(atlas.texture, 'UI_RoomLegendMaterial');
	const text = new THREE.Mesh(quads, material);
	text.name = 'UI_RoomLegend_Rows';
	text.renderOrder = 3;
	text.position.z = 0.001;
	group.add(body, text);

	let shown = [];
	let on = false;
	function layout() {
		const n = shown.length;
		if (!n) {
			setRect(bodyGeo, 0, 0, 0, 0);
			for (let i = 0; i < LEGEND.maxRows; i++) clearQuad(quads, i);
			group.visible = false;
			return;
		}
		let wPx = 0;
		for (const k of shown) wPx = Math.max(wPx, rowWidthPx[k] || 0);
		const w = wPx * mPerPx;
		const rowH = ROW_PX * mPerPx;
		const pad = spanAt(LEGEND.padDeg, top) / 2;
		const h = n * rowH + 2 * pad;
		setRect(bodyGeo, -w / 2, -h, w / 2, 0);
		for (let i = 0; i < LEGEND.maxRows; i++) {
			if (i >= n) {
				clearQuad(quads, i);
				continue;
			}
			const r = keys.indexOf(shown[i]);
			const y1 = -pad - i * rowH;
			setQuad(quads, i, -w / 2, y1 - rowH, w / 2, y1, 0, 1 - ((r + 1) * ROW_PX) / ATLAS_H, wPx / ATLAS_W, 1 - (r * ROW_PX) / ATLAS_H);
		}
		bodyGeo.computeBoundingSphere();
		quads.computeBoundingSphere();
		group.visible = on;
	}

	fontReady.then(
		() => {
			fontDrawn = true;
			draw(true);
			layout();
		},
		() => {
			fontDrawn = true;
			draw(true);
			layout();
		},
	);

	const legend = {
		group,
		get rows() {
			return shown.slice();
		},
		/** The rows to show, in order (keys of `rows`; at most 3); [] hides the plate. */
		setRows(list) {
			const next = (list || []).filter((k) => keys.includes(k)).slice(0, LEGEND.maxRows);
			if (list && list.length > LEGEND.maxRows) console.warn(`[room legend] at most ${LEGEND.maxRows} rows (UI-46)`);
			shown = next;
			layout();
		},
		/** Shown while the overlay is on or stands (and rows are set). */
		show(v) {
			on = !!v;
			group.visible = on && shown.length > 0;
		},
		status() {
			return { shown: group.visible, rows: shown.slice(), fontDrawn, widthDeg: shown.length ? Math.round((Math.max(...shown.map((k) => rowWidthPx[k] || 0)) / ATLAS_PX_PER_DEG) * 100) / 100 : 0 };
		},
		dispose() {
			group.removeFromParent();
			bodyGeo.dispose();
			quads.dispose();
			bodyMat.dispose();
			material.dispose();
			atlas.texture.dispose();
		},
	};
	layout();
	return legend;
}
