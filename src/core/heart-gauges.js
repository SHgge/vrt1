/**
 * @file The "blood pushed per beat" gauges of the two hearts (band X-G;
 * owner: xr-interaction-engineer; T-007 fix round, bio M-1; UI-125, UI-122,
 * F-189, G-172).
 *
 * One STILL bar above each heart (1.2 x 3.5 degrees at D 2.00, elevation
 * +12.5..+16, yaw +-16.5: above the upright hearts' vessel tips, D-034):
 * an opaque ink body, a dim outline round it, and
 * a fill from the bottom in a bright arterial red whose height is the value
 * over the common full scale (`fullMl`, the same for both bars, so the
 * patient's bar reads as "about two thirds of the healthy bar" in state
 * (c)). Optionally a dim reference tick across both bars (`refMl`).
 * DIGITS (the value in whole ml, at most 3 characters, BODY 1.6 degrees)
 * stand on a small ink plate BESIDE the bar on its outer side, only where
 * the lesson turns them on (G-172: the healthy heart only; that is the
 * default). No unit and no word: the unit and "model values" are in the
 * caption and the strip note (UI-125, UI-43).
 *
 * Nothing moves: the groups are placed once at construction and never
 * again (UI-122: 0 marks with a changing matrix while visible). A value
 * change rewrites four vertex positions (the fill) and the digit quads'
 * UVs from a glyph atlas drawn once (src/core/room-text.js): no canvas
 * redraw, no texture upload (UI-39). `setValue` may be called every frame
 * with the sim's ramping value (src/sim/cardiac.js `gauge.ml`); it writes
 * only when the drawn level or the whole number changes. Allocation-free
 * after construction.
 *
 * Program keys: the bars on the marks' key (src/core/room-marks.js), the
 * digits on the atlas key (src/core/room-text.js): no new program (QA M-3).
 * Fogged: the world fade and the calm glass reach them with the room.
 *
 *   createHeartGauges({ parent, fullMl, refMl, digits })
 *     -> { group, show(on), showGauge(key, on), setValue(key, ml),
 *          setDigits(key, on), setReference(ml | null), reset(),
 *          value(key), status(), dispose() }
 *   keys: 'healthy' (left, yaw -16.5) | 'patient' (right, yaw +16.5)
 */
import * as THREE from 'three';

import { ATLAS_PX_PER_DEG, ROOM_TEXT_COLORS, atlasMaterial, atlasQuads, clearQuad, createAtlas, rectGeometry, setQuad, setRect } from './room-text.js';
import { FONT_STACK, fontReady } from '../ui/font.js';
import { GAUGE, faceEye, roomPoint, spanAt } from './room-layout.js';
import { MARK_COLORS, markMaterial, markMesh, outlineGeometry } from './room-marks.js';

/** Bright arterial red (F-010: never dark), >= 3:1 against the ink body (UI-32 non-text). */
export const GAUGE_FILL = 0xc8463a;

// Glyph atlas: ten cells (0-9), em 52 px (1.6 degrees x 32 px/deg).
const EM_PX = Math.round(GAUGE.digitsDeg * ATLAS_PX_PER_DEG);
const CELL_W = 34;
const CELL_H = 76;
const ATLAS_W = 352;
const ATLAS_H = 80;
const PAD_EM = 0.2;

let atlas = null;

function drawDigits(withGlyphs) {
	const { ctx, texture } = atlas;
	ctx.fillStyle = ROOM_TEXT_COLORS.ink;
	ctx.fillRect(0, 0, ATLAS_W, ATLAS_H);
	if (withGlyphs) {
		ctx.fillStyle = ROOM_TEXT_COLORS.text;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.font = `500 ${EM_PX}px ${FONT_STACK}`;
		for (let d = 0; d < 10; d++) ctx.fillText(String(d), d * CELL_W + CELL_W / 2, CELL_H / 2 + 2);
	}
	texture.needsUpdate = true;
}

function sharedAtlas() {
	if (!atlas) {
		atlas = createAtlas(ATLAS_W, ATLAS_H, 'Heart_GaugeDigits_Atlas');
		atlas.material = atlasMaterial(atlas.texture, 'Heart_GaugeDigitsMaterial');
		drawDigits(false);
		// Drawn once more when the bundled font has settled (UI-36): one
		// upload at boot, never per frame.
		fontReady.then(
			() => drawDigits(true),
			() => drawDigits(true),
		);
	}
	return atlas;
}

/**
 * @param {{ parent: object, fullMl?: number, refMl?: number | null,
 *   digits?: { healthy?: boolean, patient?: boolean } }} o
 */
export function createHeartGauges({ parent, fullMl = GAUGE.fullMl, refMl = null, digits = { healthy: true, patient: false } }) {
	const A = sharedAtlas();
	const group = new THREE.Group();
	group.name = 'Heart_Gauges';
	parent.add(group);
	const bodyMat = markMaterial(MARK_COLORS.ink);
	const outlineMat = markMaterial(MARK_COLORS.dim);
	const fillMat = markMaterial(GAUGE_FILL);
	const refMat = markMaterial(MARK_COLORS.dim);
	const geometries = [];
	let full = fullMl > 0 ? fullMl : GAUGE.fullMl;
	let reference = refMl;

	const gauges = {};
	for (const key of ['healthy', 'patient']) {
		const s = key === 'healthy' ? -1 : 1;
		const name = key === 'healthy' ? 'Heart_HealthyGauge' : 'Heart_PatientGauge';
		const c = roomPoint(s * GAUGE.yaw, (GAUGE.elev[0] + GAUGE.elev[1]) / 2, GAUGE.D, new THREE.Vector3());
		const g = new THREE.Group();
		g.name = name;
		g.position.copy(c);
		faceEye(g);
		group.add(g);
		const w = spanAt(GAUGE.wDeg, c);
		const h = spanAt(GAUGE.elev[1] - GAUGE.elev[0], c);
		const line = spanAt(GAUGE.lineDeg, c);
		const body = markMesh(rectGeometry(w, h), bodyMat, `${name}_Body`);
		const fillGeo = rectGeometry(w, h);
		fillGeo.computeBoundingSphere();
		const fill = markMesh(fillGeo, fillMat, `${name}_Fill`);
		fill.position.z = 0.001;
		const outline = markMesh(outlineGeometry(w + 2 * line, h + 2 * line, line), outlineMat, `${name}_Outline`);
		outline.position.z = 0.002;
		const refGeo = rectGeometry(w + 2 * line, line);
		refGeo.computeBoundingSphere();
		const ref = markMesh(refGeo, refMat, `${name}_Ref`);
		ref.position.z = 0.003;
		ref.visible = false;
		g.add(body, fill, outline, ref);
		// Digits beside the bar, on its outer side, centred on it vertically.
		const em = spanAt(GAUGE.digitsDeg, c);
		const cw = (CELL_W / EM_PX) * em;
		const ch = (CELL_H / EM_PX) * em;
		const pad = PAD_EM * em;
		const gap = spanAt(GAUGE.digitGapDeg, c);
		const inner = w / 2 + line + gap; // x of the plate edge next to the bar (magnitude)
		const plateGeo = rectGeometry(1, 1);
		const plate = markMesh(plateGeo, bodyMat, `${name}_DigitPlate`);
		plate.position.z = 0.001;
		const quads = atlasQuads(GAUGE.maxDigits);
		const glyphs = new THREE.Mesh(quads, A.material);
		glyphs.name = `${name}_Digits`;
		glyphs.renderOrder = 3;
		glyphs.position.z = 0.002;
		const digitGroup = new THREE.Group();
		digitGroup.name = `${name}_DigitGroup`;
		digitGroup.add(plate, glyphs);
		digitGroup.visible = !!digits[key];
		g.add(digitGroup);
		geometries.push(body.geometry, fillGeo, outline.geometry, refGeo, plateGeo, quads);
		gauges[key] = { key, s, group: g, w, h, line, fill, fillGeo, ref, refGeo, plate, plateGeo, quads, digitGroup, cw, ch, pad, inner, ml: NaN, level: -1, shownInt: -1 };
	}

	function writeLevel(e, ml) {
		const f = Math.min(1, Math.max(0, ml / full));
		const top = -e.h / 2 + f * e.h;
		if (Math.abs(top - e.level) < e.h * 0.002) return;
		e.level = top;
		if (f <= 0.001) setRect(e.fillGeo, 0, -e.h / 2, 0, -e.h / 2);
		else setRect(e.fillGeo, -e.w / 2, -e.h / 2, e.w / 2, top);
	}

	function writeDigits(e, ml) {
		const v = Math.min(999, Math.max(0, Math.round(ml)));
		if (v === e.shownInt) return;
		e.shownInt = v;
		const str = String(v);
		const n = str.length;
		const width = n * e.cw + 2 * e.pad;
		// Healthy (left): the plate ends next to the bar; patient (right): it starts there.
		const x0 = e.s < 0 ? -e.inner - width : e.inner;
		setRect(e.plateGeo, x0, -e.ch / 2 - e.pad / 2, x0 + width, e.ch / 2 + e.pad / 2);
		for (let i = 0; i < GAUGE.maxDigits; i++) {
			if (i >= n) {
				clearQuad(e.quads, i);
				continue;
			}
			const d = str.charCodeAt(i) - 48;
			const qx = x0 + e.pad + i * e.cw;
			const u0 = (d * CELL_W) / ATLAS_W;
			const u1 = ((d + 1) * CELL_W) / ATLAS_W;
			setQuad(e.quads, i, qx, -e.ch / 2, qx + e.cw, e.ch / 2, u0, 1 - CELL_H / ATLAS_H, u1, 1);
		}
		e.plateGeo.computeBoundingSphere();
		e.quads.computeBoundingSphere();
	}

	function writeRef(e) {
		const on = Number.isFinite(reference) && reference > 0;
		e.ref.visible = on;
		if (!on) return;
		const f = Math.min(1, reference / full);
		const y = -e.h / 2 + f * e.h;
		setRect(e.refGeo, -e.w / 2 - e.line, y - e.line / 2, e.w / 2 + e.line, y + e.line / 2);
	}

	const api = {
		group,
		/** Both gauges shown or hidden (hidden on the build bench). */
		show(on) {
			group.visible = !!on;
		},
		showGauge(key, on) {
			if (gauges[key]) gauges[key].group.visible = !!on;
		},
		/** The value in ml per beat (any time; writes only on a visible change). */
		setValue(key, ml) {
			const e = gauges[key];
			if (!e || !Number.isFinite(ml)) return;
			e.ml = ml;
			writeLevel(e, ml);
			writeDigits(e, ml);
		},
		value(key) {
			return gauges[key] ? gauges[key].ml : NaN;
		},
		/** Digits beside the bar on or off (G-172: healthy only by default). */
		setDigits(key, on) {
			if (gauges[key]) gauges[key].digitGroup.visible = !!on;
		},
		/** Full scale of both bars (ml); redraws the levels. */
		setFullScale(ml) {
			if (!(ml > 0)) return;
			full = ml;
			for (const k of Object.keys(gauges)) {
				const e = gauges[k];
				e.level = -1;
				if (Number.isFinite(e.ml)) writeLevel(e, e.ml);
				writeRef(e);
			}
		},
		/** A dim reference tick across both bars at `ml` (null: none). */
		setReference(ml) {
			reference = ml;
			for (const k of Object.keys(gauges)) writeRef(gauges[k]);
		},
		/** Empty bars, no digits drawn (under a fade). */
		reset() {
			for (const k of Object.keys(gauges)) {
				const e = gauges[k];
				e.ml = NaN;
				e.level = -1;
				e.shownInt = -1;
				setRect(e.fillGeo, 0, -e.h / 2, 0, -e.h / 2);
				for (let i = 0; i < GAUGE.maxDigits; i++) clearQuad(e.quads, i);
				setRect(e.plateGeo, 0, 0, 0, 0);
			}
		},
		status() {
			const out = { shown: group.visible, fullMl: full, refMl: reference };
			for (const k of Object.keys(gauges)) {
				const e = gauges[k];
				out[k] = { shown: e.group.visible, ml: Number.isFinite(e.ml) ? Math.round(e.ml * 10) / 10 : null, share: Number.isFinite(e.ml) ? Math.round((e.ml / full) * 1000) / 1000 : null, digits: e.digitGroup.visible ? e.shownInt : null };
			}
			return out;
		},
		dispose() {
			group.removeFromParent();
			for (const g of geometries) g.dispose();
			for (const m of [bodyMat, outlineMat, fillMat, refMat]) m.dispose();
		},
	};
	api.reset();
	writeRef(gauges.healthy);
	writeRef(gauges.patient);
	return api;
}
