/**
 * @file The BODY LAYOUT reading card and label strip of route V (owner:
 * xr-interaction-engineer for the layout, lesson-designer for the
 * layouts' content; D-043, UI_RULES V.3a and V.6; 2026-12-09).
 *
 * At the body levels L0-L2 nothing that is read or pressed may stand in
 * front of the body, the in-body heart or its vessels (D-043). The stage
 * then shows every reading page (caption, full, question, cards) on ONE
 * card at the side (src/core/u02-layout.js BODY_UI.card, control side) and
 * the label strip under the ECG monitor (BODY_UI.strip, read-out side).
 *
 *   createSideCard({ scene, onPress })   one handle for all four kinds;
 *       content = { page: 'caption'|'full'|'question'|'cards', ...the
 *       page kind's content (src/ui/layouts.js, read-layouts.js) }, plus
 *       `instrument: true` while a control-slot instrument stands under it
 *   createSideStrip({ scene })           content = { values: [4], note }
 *   both: .place(side) (+1 right, -1 left), the handle API of baseHandle
 *
 * The card is 21 degrees wide: SCRIPT lines are BROKEN AT SPACES to the
 * card's width (the text is never changed, shrunk or cut; SCRIPT's own
 * line breaks stay paragraph breaks). report().fit lists every SCRIPT line
 * with the rows it took (`rows`); a line that takes 3 rows or more is a
 * candidate for biomedical-content-expert / lesson-designer to shorten.
 * The card grows downwards from a fixed top to its content's height (the
 * rest of the quad is transparent, alpha-tested, and not hit by the ray);
 * BODY 1.6 degrees, or the RU-02 floor 1.4 (`compact`) when the page would
 * not fit; `overflow` names a page that does not fit even then.
 *
 * Light theme only (UI_RULES V.6): it is built by route V's stage.
 */
import * as THREE from 'three';

import { BODY_UI, SECTION_UI, sectionUi } from '../core/u02-layout.js';
import { COLORS, PANEL_STYLE, SHELL_RADIUS, baselineIn, drawLine, measureLine, roundRectPath, withPalette } from './text.js';
import { PRIMARY_MIN_DEG, baseHandle, drawDimmedBox, drawIcon, drawPicture, hintMark, whenFont } from './layouts.js';
import { Panel } from './panel.js';
import { deferUpload } from '../scenes/upload-gate.js';
import { fontStatus } from './font.js';
import { placeOnShell } from '../core/layout.js';

const DEG = Math.PI / 180;
const CANVAS_W = 512;
const STRIP_ICONS = ['lens', 'ruler', 'clock', 'cells'];

/**
 * A flat quad facing E that spans `zone` (yaw [a, b] on one side, top,
 * bottom), CANVAS_W texels wide, or at the texel density `pxPerMetre` of
 * another panel (the wide L3 card, render D-049 review part 4).
 */
function makeSidePanel(zone, name, pxPerMetre = 0) {
	const r = SHELL_RADIUS;
	const wDeg = zone.yaw[1] - zone.yaw[0];
	const topDeg = zone.topMax !== undefined ? zone.topMax : zone.top;
	const hDeg = topDeg - zone.bottom;
	const width = 2 * r * Math.tan((wDeg / 2) * DEG);
	const height = 2 * r * Math.tan((hDeg / 2) * DEG);
	const canvasW = pxPerMetre > 0 ? Math.round(width * pxPerMetre) : CANVAS_W;
	const ppm = canvasW / width;
	const panel = new Panel({ width, height, canvasW, canvasH: Math.round(height * ppm) });
	panel.mesh.name = name;
	const geo = {
		wDeg,
		hDeg,
		yawC: (zone.yaw[0] + zone.yaw[1]) / 2,
		elevC: (topDeg + zone.bottom) / 2,
		/** Canvas y (px from the top) of elevation `e` on the quad. */
		yOf(e) {
			return (height / 2 - r * Math.tan((e - geo.elevC) * DEG)) * ppm;
		},
		/** Elevation at canvas y. */
		elevOf(y) {
			return geo.elevC + Math.atan((height / 2 - y / ppm) / r) / DEG;
		},
	};
	// The ray: only the drawn card takes it (UI-63's spirit: a transparent
	// part of a quad must not stop a ray to what is seen through it).
	let cutLo = 0;
	let cutHi = 1;
	const baseRaycast = THREE.Mesh.prototype.raycast;
	panel.mesh.raycast = function raycast(raycaster, hits) {
		const n = hits.length;
		baseRaycast.call(this, raycaster, hits);
		for (let i = hits.length - 1; i >= n; i--) if (!hits[i].uv || hits[i].uv.y < cutLo || hits[i].uv.y > cutHi) hits.splice(i, 1);
	};
	const hitTest = panel.hitTest.bind(panel);
	panel.hitTest = (u, v) => (v < cutLo || v > cutHi ? null : hitTest(u, v));
	return {
		panel,
		geo,
		/** The drawn card in canvas px, from y0 to y1 (the rest is not hit). */
		setUsed(y1, y0 = 0) {
			cutLo = 1 - Math.min(1, y1 / panel.canvasH);
			cutHi = 1 - Math.max(0, y0 / panel.canvasH);
		},
		place(side) {
			const yaw = (side >= 0 ? 1 : -1) * geo.yawC;
			placeOnShell(panel.mesh, yaw, geo.elevC, r);
			panel.mesh.userData.shell = { yaw, elevation: geo.elevC, radius: r };
		},
	};
}

/** The content key of a page (functions left out), as baseHandle's. */
function keyOf(content) {
	return JSON.stringify(content, (_k, v) => (typeof v === 'function' ? undefined : v));
}

/** Breaks `text` at spaces into rows no wider than `maxW` (px). */
export function wrapLine(ctx, text, font, maxW, term = null) {
	if (!text) return [];
	if (measureLine(ctx, text, font, term) <= maxW) return [text];
	const words = text.split(' ');
	const out = [];
	let cur = '';
	for (const w of words) {
		const t = cur ? `${cur} ${w}` : w;
		if (!cur || measureLine(ctx, t, font, term) <= maxW) cur = t;
		else {
			out.push(cur);
			cur = w;
		}
	}
	if (cur) out.push(cur);
	return out;
}

/** The card's background BEHIND what is drawn (destination-over), `cw` px wide. */
function cardBehind(p, h, y0 = 0, cw = p.canvasW) {
	const ctx = p.ctx;
	ctx.save();
	ctx.globalCompositeOperation = 'destination-over';
	const bw = Math.max(1.5, p.degPx(PANEL_STYLE.borderDeg));
	roundRectPath(ctx, bw / 2, y0 + bw / 2, cw - bw, h - bw, p.degPx(PANEL_STYLE.radiusDeg));
	if (COLORS.border) {
		ctx.strokeStyle = COLORS.border;
		ctx.lineWidth = bw;
		ctx.stroke();
	}
	ctx.fillStyle = COLORS.ink;
	ctx.fill();
	ctx.restore();
}

/**
 * V4 step rail (D-054 (2)): five nodes, left edge `x`, centre row `cy`;
 * `rail` = { n: current step 1-5 or 0, seen: steps seen so far }. NOT YET:
 * card fill + Accent Deep rim; CURRENT: Lagoon fill, larger, thick rim;
 * SEEN: Accent Deep fill. No Mint, no check (bio 1.3 item 4). 15 D wide.
 */
export function drawRail(ctx, rail, x, cy, D, lw) {
	ctx.save();
	ctx.strokeStyle = COLORS.cyan;
	ctx.lineWidth = lw;
	ctx.beginPath();
	ctx.moveTo(x + D * 0.7, cy);
	ctx.lineTo(x + D * 14.3, cy);
	ctx.stroke();
	for (let i = 1; i <= 5; i++) {
		const cur = i === rail.n;
		ctx.beginPath();
		ctx.arc(x + D * (0.7 + 3.4 * (i - 1)), cy, D * (cur ? 0.7 : 0.5), 0, 2 * Math.PI);
		ctx.fillStyle = cur ? COLORS.accent : i <= rail.seen ? COLORS.cyan : COLORS.ink;
		ctx.fill();
		ctx.lineWidth = cur ? lw * 2 : lw;
		ctx.stroke();
	}
	ctx.restore();
}

function chosenMark(ctx, x, y, s) {
	ctx.fillStyle = COLORS.cyan;
	ctx.fillRect(x, y, s, s);
}

function switchedMark(p, x, y, s) {
	const ctx = p.ctx;
	ctx.save();
	ctx.strokeStyle = COLORS.cyan;
	ctx.lineWidth = Math.max(3, p.degPx(0.2));
	ctx.lineCap = 'round';
	const a = s * 0.28;
	ctx.beginPath();
	ctx.moveTo(x, y + s * 0.32);
	ctx.lineTo(x + s, y + s * 0.32);
	ctx.lineTo(x + s - a, y + s * 0.32 - a);
	ctx.moveTo(x + s, y + s * 0.7);
	ctx.lineTo(x, y + s * 0.7);
	ctx.lineTo(x + a, y + s * 0.7 + a);
	ctx.stroke();
	ctx.restore();
}

function lockedBox(p, x, y, w, h) {
	const ctx = p.ctx;
	ctx.save();
	ctx.strokeStyle = COLORS.dim;
	ctx.lineWidth = Math.max(2, p.degPx(0.15));
	roundRectPath(ctx, x, y, w, h, Math.min(p.degPx(PANEL_STYLE.buttonRadiusDeg), h / 4));
	ctx.stroke();
	ctx.restore();
}

/**
 * D-049: redraws the page in view at the layout now in force (the L3 swap
 * changes where the card and the strip stand on their quads). Through the
 * upload gate (one upload per frame); a newer page set meanwhile wins.
 */
function relayoutOf(handle, panel, key) {
	let last = null;
	const set = handle.setContent;
	handle.setContent = (c) => {
		last = c;
		set(c);
	};
	return () => {
		const c = last;
		if (!c || !panel.mesh.visible) return;
		panel.contentKey = null;
		deferUpload(key, () => {
			if (last === c) set(c);
		});
	};
}

/**
 * The reading card. Order top to bottom: BIG value line, title, the lines
 * (or the hint that replaces them in a question / card page), the hint,
 * the answers or cards (each one full-width target), the buttons (the
 * right / go button PRIMARY; side by side if they fit, else stacked).
 */
export function createSideCard({ scene, name = 'UI_SideCard', onPress } = {}) {
	const zone = BODY_UI.card;
	// Render D-049 review part 4 (E.5 rule 7, one upload <= 2 MiB): TWO
	// canvases. The narrow card (every level, 512 x 747 texels as before
	// D-049) and the WIDE card `UI_SideCard_Wide` (L3 only, a page without
	// an instrument that does not fit the column) spanning only the L3 band
	// (SECTION_UI.wideYaw, SECTION_UI.top .. the card's bottom) at the same
	// texel density. A page change draws and uploads ONE of them; the other
	// is hidden. Both meshes are in the graph from the start (hidden), so
	// the boot warm-up allocates both textures (0 programs: one key).
	const narrow = makeSidePanel(zone, name);
	const wideZone = { yaw: SECTION_UI.wideYaw, top: SECTION_UI.top, bottom: zone.bottom };
	const wide = makeSidePanel(wideZone, `${name}_Wide`, narrow.panel.pxPerMetre);
	let form = narrow;
	let used = 0;
	let compactUsed = false;
	let bottomElev = zone.top;
	let topElev = zone.top;
	let content = null;
	let drawnKey = null;
	let fit = [];
	let sideNow = 1;

	function draw(p, c, fit, compact, y0 = 0, cw = p.canvasW) {
		const D = p.degPx(1);
		const ctx = p.ctx;
		const pad = D * PANEL_STYLE.padDeg;
		const blockL = pad;
		const blockW = cw - 2 * pad;
		const body = compact ? p.font('STRIP') : p.font('BODY');
		const pitch = D * (compact ? 1.96 : 2.24);
		const title = p.font('TITLE');
		const term = c.term || null;
		let top = y0 + pad;
		const rec = (id, text, rows) => fit.push({ id, text, rows, fits: rows <= 2, compact });
		const lineRows = (id, text, font, w, color = COLORS.text, x = blockL, t = term, ph = pitch) => {
			const rows = wrapLine(ctx, text, font, w, t);
			for (const r of rows) {
				drawLine(ctx, r, x, baselineIn(top, ph, font), font, { term: t, color });
				top += ph;
			}
			rec(id, text, rows.length);
			return rows.length;
		};
		if (c.value) {
			const big = p.font('BIG');
			lineRows('value', c.value, big, blockW, COLORS.text, blockL, null, D * 3.9);
		}
		if (c.title) {
			const titles = Array.isArray(c.title) ? c.title : [c.title];
			titles.forEach((t, i) => lineRows(`title${i + 1}`, t, title, blockW, COLORS.text, blockL, null, D * 3.12));
		}
		if (c.value || c.title) top += D * 0.4;
		const kind = c.page;
		const lines = kind === 'full' ? c.body || [] : c.lines || [];
		const hintReplaces = (kind === 'question' || kind === 'cards') && c.hint;
		if (!hintReplaces) lines.forEach((l, i) => lineRows(`line${i + 1}`, l, body, blockW));
		if (c.hint) {
			top += D * 0.3;
			const t0 = top;
			const n = lineRows('hint', c.hint, body, blockW - D * 0.9, COLORS.dim, blockL + D * 0.9, null);
			hintMark(p, t0, n * pitch);
		}
		if (kind === 'question') {
			top += D * 0.6;
			// Word answers at TITLE while they fit one row; a longer one at
			// BODY in 700 (a TITLE answer in three rows reads as a heading).
			const textW = blockW - D * 2.6;
			const wordsFit = c.kind !== 'sentence' && (c.answers || []).every((a) => measureLine(ctx, a.label, title) <= textW);
			const font = wordsFit ? title : { ...body, css: body.boldCss };
			const fp = wordsFit ? D * 3.12 : pitch;
			for (const a of c.answers || []) {
				const rows = wrapLine(ctx, a.label, font, textW);
				const h = Math.max(D * 4.0, rows.length * fp + D * 1.0);
				if (a.state === 'dimmed') drawDimmedBox(p, blockL, top, blockW, h);
				else p.drawButton({ id: a.id, label: '', x: blockL, y: top, w: blockW, h, onClick: (ctrl) => onPress && onPress(a.id, ctrl) });
				let ry = top + (h - rows.length * fp) / 2;
				for (const r of rows) {
					drawLine(ctx, r, blockL + D, baselineIn(ry, fp, font), font, { color: a.state === 'dimmed' ? COLORS.dim : COLORS.text });
					ry += fp;
				}
				if (a.state === 'chosen') {
					const s = D * 1.05;
					chosenMark(ctx, blockL + blockW - D * 0.6 - s, top + (h - s) / 2, s);
				}
				rec(`answer:${a.id}`, a.label, rows.length);
				top += h + D * 0.8;
			}
			top -= D * 0.8;
		}
		if (kind === 'cards') {
			top += D * (compact ? 0.4 : 0.6);
			const picDeg = compact ? 2.6 : 4.2;
			const rowGap = D * (compact ? 0.4 : 0.6);
			for (const k of c.cards || []) {
				const label = (k.label || []).join(' ');
				const x0 = blockL + D * 0.5 + (k.picture ? D * (picDeg + 0.8) : 0);
				const textW = blockL + blockW - x0 - D * 2.2;
				const rows = wrapLine(ctx, label, body, textW);
				const h = Math.max(k.picture ? D * (picDeg + (compact ? 0.8 : 1.0)) : D * 4.0, rows.length * pitch + D * 0.8);
				if (k.state === 'dimmed') drawDimmedBox(p, blockL, top, blockW, h);
				else if (k.state === 'locked') lockedBox(p, blockL, top, blockW, h);
				else p.drawButton({ id: k.id, label: '', x: blockL, y: top, w: blockW, h, onClick: (ctrl) => onPress && onPress(k.id, ctrl) });
				if (k.picture) drawPicture(p, k.picture, { x: blockL + D * 0.5, y: top + (h - D * picDeg) / 2, w: D * picDeg, h: D * picDeg });
				let ry = top + (h - rows.length * pitch) / 2;
				for (const r of rows) {
					drawLine(ctx, r, x0, baselineIn(ry, pitch, body), body, { color: k.state === 'dimmed' ? COLORS.dim : COLORS.text });
					ry += pitch;
				}
				if (k.state === 'chosen') chosenMark(ctx, blockL + blockW - D * 1.6, top + D * 0.5, D * 1.05);
				if (k.state === 'switched') switchedMark(p, blockL + blockW - D * 2.0, top + (h - D * 1.4) / 2, D * 1.4);
				rec(`card:${k.id}`, label, rows.length);
				top += h + rowGap;
			}
			top -= rowGap;
		}
		// Buttons: a caption's one button (its mark allows it), a card page's
		// side button, the button row of the other kinds.
		const buttons = [];
		if (kind === 'caption') {
			if ((c.mark === 'next' || c.mark === 'tap') && c.button) buttons.push({ ...c.button, side: 'right' });
		} else {
			if (c.button) buttons.push({ ...c.button, side: 'right' });
			for (const b of c.buttons || []) buttons.push(b);
		}
		if (buttons.length) {
			top += D * (compact ? 0.6 : 0.9);
			const h = D * 4.5;
			const widths = buttons.map((b) => Math.max(D * (b.side !== 'left' ? PRIMARY_MIN_DEG : 8), measureLine(ctx, b.label, title) + D * 2));
			const row = widths.reduce((a, b) => a + b, 0) + D * 1.5 * (buttons.length - 1) <= blockW;
			const order = [...buttons.keys()].sort((a, b) => (buttons[a].side === 'left' ? -1 : 0) - (buttons[b].side === 'left' ? -1 : 0));
			let x = blockL;
			if (row) x = blockL + blockW - (widths.reduce((a, b) => a + b, 0) + D * 1.5 * (buttons.length - 1));
			order.forEach((i, n) => {
				const b = buttons[i];
				const primary = b.side !== 'left';
				const w = row ? widths[i] : blockW;
				if (b.dimmed) {
					drawDimmedBox(p, x, top, w, h);
					drawLine(ctx, b.label, x + w / 2, baselineIn(top, h, title), title, { align: 'center', color: COLORS.dim });
				} else {
					p.drawButton({ id: b.id, label: b.label, x, y: top, w, h, font: title.css, primary, onClick: (ctrl) => onPress && onPress(b.id, ctrl) });
				}
				fit.push({ id: `button:${b.id}`, text: b.label, rows: 1, fits: measureLine(ctx, b.label, title) <= w - D * 2 + 0.5, compact });
				if (row) x += w + D * 1.5;
				else if (n < order.length - 1) top += h + D * 0.8;
			});
			top += h;
		}
		top += pad;
		return top - y0;
	}

	/**
	 * Lays the page out and draws it on the form it takes: the card's top
	 * at `top` (+4), its bottom at most at `bottom` (or
	 * `bottomWithInstrument`); a taller page raises its top up to `topMax`;
	 * BODY 1.6, else the RU-02 floor 1.4 (compact). D-049 (J.20 ruling 11):
	 * at L3 the card stands UNDER the section: its top fixed at
	 * SECTION_UI.top (never raised: the section is nearer than the card),
	 * the instrument beside it (the bottom stays `bottom`). Narrow at BODY,
	 * narrow compact; at L3 a page with no instrument beside it that still
	 * does not fit (or whose button label is wider than the column) takes
	 * the WIDE card (SECTION_UI.wideYaw; every SCRIPT line of up to about
	 * 37 compact degrees on one row), BODY, then compact. Only the chosen
	 * form's texture is uploaded (`update`); a form drawn only to measure
	 * is marked stale (`contentKey` null) and stays hidden.
	 */
	function layout(c) {
		const l3 = sectionUi.on;
		const ng = narrow.geo;
		const nRoom = ng.yOf(c.instrument && !l3 ? zone.bottomWithInstrument : zone.bottom) - ng.yOf(l3 ? SECTION_UI.top : zone.topMax);
		const wRoom = wide.panel.canvasH;
		const tries = [[narrow, false], [narrow, true]];
		if (l3 && !c.instrument) tries.push([wide, false], [wide, true]);
		let h = 0;
		let f = narrow;
		let compact = false;
		const trial = [];
		for (const [sp, cmp] of tries) {
			const p = sp.panel;
			p.clear();
			trial.length = 0;
			withPalette(p.theme, () => {
				h = draw(p, c, trial, cmp, 0);
			});
			f = sp;
			compact = cmp;
			// A button label wider than the column (e.g. «Үргэлжлүүлэх», 17.5
			// degrees in a 19-degree block) also takes the wide card at L3.
			if (h <= (sp === wide ? wRoom : nRoom) && !trial.some((r) => r.fits === false && r.id.startsWith('button:'))) break;
		}
		const room = f === wide ? wRoom : nRoom;
		const p = f.panel;
		const g = f.geo;
		const yTop = f === wide ? 0 : g.yOf(l3 ? SECTION_UI.top : zone.top);
		const yBottom = f === wide ? wRoom : g.yOf(c.instrument && !l3 ? zone.bottomWithInstrument : zone.bottom);
		// At L3 the top never rises (it would go behind the nearer section);
		// a page that does not fit even wide is reported (`height`), cut below.
		const y0 = l3 ? yTop : Math.max(0, Math.min(yTop, yBottom - h));
		p.clear();
		fit = [];
		withPalette(p.theme, () => {
			h = draw(p, c, fit, compact, y0);
			const y1 = Math.min(y0 + h, p.canvasH);
			cardBehind(p, y1 - y0, y0);
			used = y1 - y0;
			f.setUsed(y1, y0);
			topElev = g.elevOf(y0);
			bottomElev = g.elevOf(y1);
		});
		if (h > room) fit.push({ id: 'height', text: `${c.page} page`, rows: 0, fits: false, compact: true, overPx: Math.round(h - room) });
		compactUsed = compact;
		p.update();
		// The other form: hidden; if it was drawn to measure, stale.
		const other = f === wide ? narrow : wide;
		if (tries.some(([sp]) => sp === other)) other.panel.contentKey = null;
		other.panel.mesh.visible = false;
		if (form !== f) {
			f.panel.disabled = form.panel.disabled;
			form.panel.setHover(null);
		}
		form = f;
		p.contentKey = drawnKey;
		p.mesh.visible = true;
	}

	const handle = {
		get panel() {
			return form.panel;
		},
		get mesh() {
			return form.panel.mesh;
		},
		setHover: (id) => form.panel.setHover(id),
		/** @param {object|null} c plain data; null hides the card */
		setContent(c) {
			content = c;
			if (!c) {
				narrow.panel.mesh.visible = false;
				wide.panel.mesh.visible = false;
				return;
			}
			form.panel.mesh.visible = true;
			whenFont(() => {
				if (content !== c) return;
				const key = keyOf(c);
				if (key === drawnKey && form.panel.contentKey === key) return;
				drawnKey = key;
				layout(c);
			});
		},
		/** Whether `c` would redraw (and upload) a canvas (UI-39, QA m-1). */
		wouldRedraw(c) {
			if (!c) return false;
			if (!fontStatus().settled) return true;
			return drawnKey !== keyOf(c) || form.panel.contentKey !== drawnKey;
		},
		report() {
			const p = form.panel;
			return {
				name: p.mesh.name,
				draws: narrow.panel.drawCount + wide.panel.drawCount,
				pxPerMetre: Math.round(p.pxPerMetre * 10) / 10,
				texelsPerDegree: Math.round(p.degPx(1) * 10) / 10,
				fit: fit.slice(),
				overflow: fit.filter((f) => f.fits === false && (f.id === 'height' || f.id.startsWith('button:'))).map((f) => f.id),
				long: fit.filter((f) => f.rows >= 3).map((f) => ({ id: f.id, rows: f.rows, text: f.text })),
				compact: compactUsed,
				cardDeg: { top: Math.round(topElev * 100) / 100, bottom: Math.round(bottomElev * 100) / 100, yaw: (form === wide ? SECTION_UI.wideYaw : zone.yaw).slice() },
				wide: form === wide,
				usedPx: Math.round(used),
				canvas: [p.canvas.width, p.canvas.height],
			};
		},
		place(side) {
			sideNow = side >= 0 ? 1 : -1;
			narrow.place(sideNow);
			wide.place(sideNow);
		},
		side: true,
		/**
		 * D-049: redraws the page in view at the layout now in force (the L3
		 * swap changes where the card stands and whether the wide form may
		 * be used). Through the upload gate (one upload per frame); a newer
		 * page set meanwhile wins.
		 */
		relayout() {
			const c = content;
			if (!c || !form.panel.mesh.visible) return;
			drawnKey = null;
			deferUpload('side-card', () => {
				if (content === c) handle.setContent(c);
			});
		},
	};
	narrow.panel.mesh.visible = false;
	wide.panel.mesh.visible = false;
	handle.place(1);
	if (scene) {
		scene.add(narrow.panel.mesh);
		scene.add(wide.panel.mesh);
	}
	return handle;
}

/**
 * The label strip of the body layout: the four values as fields that
 * wrap (an EMPTY value is not drawn: no bare icon), then the note broken
 * at spaces. Same content as createLabelStrip (UI-52).
 */
export function createSideStrip({ scene, name = 'UI_LabelStrip_Side' } = {}) {
	const zone = BODY_UI.strip;
	const sp = makeSidePanel(zone, name);
	const { panel, geo } = sp;
	const fieldRects = [];
	let bottomElev = zone.top;
	let topElev = zone.top;
	const handle = baseHandle(panel, (p, c, fit) => {
		const D = p.degPx(1);
		const ctx = p.ctx;
		const strip = p.font('STRIP');
		const pad = D * 0.75;
		const blockW = p.canvasW - 2 * pad;
		const rowH = D * 1.82;
		// D-049 (J.20 ruling 11): at L3 the strip's top at SECTION_UI.top.
		const y0 = sectionUi.on ? Math.max(0, geo.yOf(SECTION_UI.top)) : 0;
		let x = pad;
		let top = y0 + pad;
		// V4 step plate (D-054 (2), V4-DESIGN-SPEC 2.2): badge (digit or a
		// drawn chapter icon), the step's name, the 5-node rail, a divider.
		// Disease steps never take Mint or a check (bio 1.3 item 4).
		if (c.step) {
			const st = c.step;
			const name = p.font('BODY', 700);
			const r = D * 1.5;
			const cx = pad + r;
			const cy = top + D * 1.8;
			const lw = p.degPx(0.15);
			ctx.beginPath();
			ctx.arc(cx, cy, r, 0, 2 * Math.PI);
			// CURRENT: Lagoon, ink digit; SEEN (`cur` false): Accent Deep, light digit.
			ctx.fillStyle = st.n ? (st.cur ? COLORS.accent : COLORS.cyan) : COLORS.raised;
			ctx.fill();
			ctx.lineWidth = lw * 2;
			ctx.strokeStyle = COLORS.cyan;
			ctx.stroke();
			if (st.n) drawLine(ctx, String(st.n), cx, baselineIn(cy - r, 2 * r, p.font('TITLE')), p.font('TITLE'), { align: 'center', color: st.cur ? COLORS.text : COLORS.raised });
			else drawIcon(ctx, st.icon || 'cells', cx - r * 0.6, cy - r * 0.6, r * 1.2, lw);
			const nx = pad + 2 * r + D;
			const rows = wrapLine(ctx, st.name || '', name, blockW - (nx - pad)).slice(0, 2);
			rows.forEach((l, i) => drawLine(ctx, l, nx, baselineIn(top + i * D * 2.24, D * 2.24, name), name));
			fit.push({ id: 'step', text: st.name || '', rows: rows.length, fits: rows.length <= 2 });
			const rt = top + Math.max(rows.length, 1) * D * 2.24 + D * 0.4;
			drawRail(ctx, { n: st.cur ? st.n : 0, seen: st.seen }, nx, rt + D * 0.5, D, lw);
			top = Math.max(cy + r, rt + D) + D * 0.6;
			ctx.fillStyle = COLORS.border;
			ctx.fillRect(pad, top - D * 0.35, blockW, Math.max(1.5, p.degPx(0.1)));
		}
		fieldRects.length = 0;
		const texts = [];
		for (let i = 0; i < 4; i++) {
			const v = (c.values && c.values[i]) || '';
			if (!v) continue;
			texts.push(v);
			const w = D * 2 + measureLine(ctx, v, strip);
			if (x > pad && x + w > pad + blockW) {
				x = pad;
				top += rowH;
			}
			drawIcon(ctx, STRIP_ICONS[i], x, top + (rowH - D * 1.5) / 2, D * 1.5, p.degPx(0.15));
			drawLine(ctx, v, x + D * 2, baselineIn(top, rowH, strip), strip);
			fieldRects.push({ i, x, y: top, w, h: rowH });
			x += w + D;
		}
		fit.push({ id: 'row1', text: (c.values || []).join(' | '), fits: true, layout: 'side' });
		top += rowH;
		if (c.note) {
			top += D * 0.2;
			const rows = [];
			let cur = '';
			for (const w of c.note.split(' ')) {
				const t = cur ? `${cur} ${w}` : w;
				if (!cur || measureLine(ctx, t, strip) <= blockW) cur = t;
				else {
					rows.push(cur);
					cur = w;
				}
			}
			if (cur) rows.push(cur);
			for (const r of rows) {
				drawLine(ctx, r, pad, baselineIn(top, rowH, strip), strip, { color: COLORS.dim });
				top += rowH;
			}
			fit.push({ id: 'note', text: c.note, rows: rows.length, fits: rows.length <= 3 });
		}
		top += pad;
		const h = Math.min(top, p.canvasH);
		cardBehind(p, h - y0, y0);
		sp.setUsed(h, y0);
		topElev = geo.elevOf(y0);
		bottomElev = geo.elevOf(h);
	});
	const report = handle.report;
	handle.report = () => ({ ...report(), fieldRects: fieldRects.slice(), stripDeg: { top: Math.round(topElev * 100) / 100, bottom: Math.round(bottomElev * 100) / 100 } });
	handle.place = sp.place;
	/** The column's zone ({ yaw: [inner, outer], top, bottom }, degrees): a
	 *  centre page keeps clear of it (src/scenes/stage.js, QA M-4). */
	handle.zone = zone;
	handle.relayout = relayoutOf(handle, panel, 'side-strip');
	sp.place(-1);
	if (scene) scene.add(panel.mesh);
	return handle;
}
