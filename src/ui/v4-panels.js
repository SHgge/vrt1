/**
 * @file Route V's V4 panels (owner: xr-interaction-engineer for the layout,
 * lesson-designer for the content; D-053, D-054, V4-DESIGN-SPEC 2.3 and
 * V4-TEACHER-PLAN 2.2 / 3.4). Light theme only; built by the stage through
 * the route's UI registry (src/scenes/stage.js `routeUi`), so they live in
 * the `boot-u02` chunk.
 *
 *   createPausePanel  the pause panel = calm view + menu (42 x 28 deg,
 *       centre 0 / -3), drawn from src/core/handle.js `pauseContent`:
 *       { title, teacher?, body[<= 2], rail?: { n, seen, name },
 *         buttons: [{ id, label, side?, wide? }], tiles?: [{ id, icon,
 *         label, state: '' | 'armed' | 'dim' }], rows?: [{ id, label, on? }] }
 *       (a calm pause page { title, body, buttons } draws with the same code)
 *   createEndPanel    the END state's centre panel of W9-W11 (54 x 36 deg,
 *       bottom -18.25; the body is faded out), two forms:
 *       quiz { form: 'quiz', title, stem[<= 2], answers: [{ id, text,
 *         state: '' | 'dim' | 'right' | 'off' }] (3 or 4, each up to two
 *         lines; 4 rows stand 1 degree apart, RU-11; a page taller than
 *         the panel is a fit error `room`), feedback[<= 2], kind:
 *         'right' | 'other', next?: { id, label } }
 *       sort { form: 'sort', title, card?: string[] (<= 3), buttons: [{ id,
 *         label, icon: 'open' | 'shut' }] (2), heads: [h1, h2], cols: [[..],
 *         [..]], feedback[<= 2], kind, next? }
 *     `right` (Mint + a drawn check) only for a learning moment (a correct
 *     answer, a right sort): bio 1.3 item 4, never a disease step.
 * Lines are broken at spaces to the block (UI-160), never shrunk; report()
 * lists every line with its fit (`audit:text-fits`).
 */
import { COLORS, baselineIn, drawLine, measureLine, roundRectPath } from './text.js';
import { FIT_SHARE, MARGIN, baseHandle, drawBarIcon, drawDimmedBox, drawIcon, fitRecord, makePanel } from './layouts.js';
import { drawRail, wrapLine } from './side-panel.js';
import { spanMetres } from '../core/layout.js';

/** Drawn icons of the tiles and buttons (strokes >= 0.15 deg, UI-80). */
function icon(ctx, kind, x, y, s, lw) {
	// Settings = the menu's list mark, the diagram = the lens (existing drawings).
	if (kind === 'skip' || kind === 'list') return drawBarIcon(ctx, kind, x, y, s, lw);
	if (kind === 'lens') return drawIcon(ctx, kind, x, y, s, lw);
	ctx.save();
	ctx.strokeStyle = kind === 'check' ? COLORS.mintDeep : COLORS.cyan;
	ctx.lineWidth = lw;
	ctx.lineCap = ctx.lineJoin = 'round';
	ctx.beginPath();
	const c = s / 2;
	if (kind === 'again') {
		ctx.arc(x + c, y + c, s * 0.36, -0.4, 4.6);
		ctx.moveTo(x + s * 0.86, y + s * 0.08);
		ctx.lineTo(x + s * 0.86, y + s * 0.36);
		ctx.lineTo(x + s * 0.58, y + s * 0.36);
	} else if (kind === 'check') {
		ctx.moveTo(x + s * 0.15, y + s * 0.52);
		ctx.lineTo(x + s * 0.4, y + s * 0.76);
		ctx.lineTo(x + s * 0.86, y + s * 0.24);
	} else {
		// the sort's open / shut lock
		ctx.rect(x + s * 0.2, y + s * 0.46, s * 0.6, s * 0.44);
		ctx.moveTo(x + s * 0.32, y + s * 0.46);
		ctx.arc(x + c, y + s * 0.3, s * 0.18, Math.PI, kind === 'open' ? 4.9 : 6.3);
		if (kind !== 'open') ctx.lineTo(x + s * 0.68, y + s * 0.46);
	}
	ctx.stroke();
	ctx.restore();
}

/**
 * A rounded box; a TARGET when `id` is given and the state is '' or
 * 'armed'. States: raised fill + Accent Deep rim; 'right' Mint + deep rim
 * (learning only); 'armed' double outline + a round mark (UI-56); 'dim'
 * dashed (UI-80); 'off' a border-colour rim (shown, not pressable).
 */
function box(p, x, y, w, h, state = '', id = null, onPress = null) {
	const ctx = p.ctx;
	if (state === 'dim') drawDimmedBox(p, x, y, w, h);
	else {
		roundRectPath(ctx, x, y, w, h, Math.min(p.degPx(1.2), h / 2));
		ctx.fillStyle = state === 'right' ? COLORS.mint : COLORS.raised;
		ctx.fill();
		ctx.strokeStyle = state === 'right' ? COLORS.mintDeep : state === 'off' ? COLORS.border : COLORS.cyan;
		ctx.lineWidth = Math.max(2, p.degPx(state === 'armed' || state === 'right' ? 0.3 : 0.15));
		ctx.stroke();
		if (state === 'armed') {
			const g = p.degPx(0.6);
			roundRectPath(ctx, x + g, y + g, w - 2 * g, h - 2 * g, Math.min(p.degPx(0.8), h / 2));
			ctx.stroke();
			ctx.beginPath();
			ctx.arc(x + w - g * 2.2, y + g * 2.2, g * 0.9, 0, 7);
			ctx.fillStyle = COLORS.cyan;
			ctx.fill();
		}
	}
	if (id && (!state || state === 'armed')) p.addTarget({ id, x, y, w, h, onClick: (c) => onPress && onPress(id, c) });
}

/** `texts` broken at spaces into `maxW` (UI-160), drawn from `top` at
 *  `pitch`; returns the rows drawn (at most `max`; the rest is a fit error). */
function para(p, fit, id, texts, font, x, top, maxW, pitch, max, opts = {}) {
	const rows = [];
	for (const t of texts || []) rows.push(...wrapLine(p.ctx, t, font, maxW * 0.9));
	rows.slice(0, max).forEach((r, i) => fit.push(fitRecord(p, `${id}${i + 1}`, r, drawLine(p.ctx, r, opts.align ? x + maxW / 2 : x, baselineIn(top + i * pitch, pitch, font), font, opts), maxW)));
	if (rows.length > max) fit.push({ id: `${id}-rows`, text: rows.slice(max).join(' '), fits: false });
	return Math.min(rows.length, max);
}

/** Pill width (px) a TITLE word needs: 1 degree of padding each side and
 *  the 90 % rule of `fitRecord`. */
function pillNeed(p, label) {
	return measureLine(p.ctx, label, p.font('TITLE')) / FIT_SHARE + p.degPx(2);
}

/**
 * A button pill, TITLE word. PRIMARY: Lagoon, with a drawn ">" at its right
 * end when the pill is wide AND the word leaves the 4 degrees at each end
 * that the mark needs (QA M-3: the word never runs into it). A SECONDARY
 * pill (back, no) never carries the forward mark.
 */
function button(p, onPress, b, x, y, w, fit, primary = true) {
	const D = p.degPx(1);
	const title = p.font('TITLE');
	const ctx = p.ctx;
	const word = measureLine(ctx, b.label, title);
	const chevron = primary && w > D * 20 && word <= (w - D * 8) * FIT_SHARE;
	p.drawButton({ id: b.id, label: b.label, x, y, w, h: D * 4.5, font: title.css, primary, onClick: (c) => onPress && onPress(b.id, c) });
	fit.push(fitRecord(p, `btn:${b.id}`, b.label, word, w - D * (chevron ? 8 : 2)));
	if (!chevron) return;
	ctx.strokeStyle = COLORS.text;
	ctx.lineWidth = p.degPx(0.2);
	ctx.beginPath();
	ctx.moveTo(x + w - D * 3, y + D * 1.6);
	ctx.lineTo(x + w - D * 2.2, y + D * 2.25);
	ctx.lineTo(x + w - D * 3, y + D * 2.9);
	ctx.stroke();
}

/** One V4 panel: a light card `spec` = { elev, w, h } degrees at the
 *  full-panel place, `canvasW` texels wide; the title row drawn here, the
 *  rest by `render(p, c, fit, D, left, full, top)`. */
function v4Panel({ scene, onPress, spec }, name, canvasW, render) {
	const width = spanMetres(spec.w);
	const height = spanMetres(spec.h);
	const panel = makePanel({ width, height, canvasW, canvasH: Math.round((canvasW * height) / width) }, name, { yaw: 0, elevation: spec.elev });
	const handle = baseHandle(panel, (p, c, fit) => {
		const D = p.degPx(1);
		const left = D * MARGIN;
		const title = p.font('TITLE');
		p.drawBackground();
		// The teacher disc (src/core/handle.js) stands in front of the title's left.
		const tx = c.teacher ? left + D * 4 : left;
		const t = c.title || '';
		drawLine(p.ctx, t, tx, baselineIn(left, D * 3.4, title), title);
		fit.push(fitRecord(p, 'title', t, measureLine(p.ctx, t, title), p.canvasW - left - tx));
		render(p, c, fit, D, left, p.canvasW - 2 * left, left + D * 4, onPress);
	});
	if (scene) scene.add(panel.mesh);
	return handle;
}

/** The pause panel (V4-DESIGN-SPEC 2.3; canvas 896: 2.08 MB an upload,
 *  only under the calm glass). `spec` = BODY_UI.bar.pause. */
export function createPausePanel(o) {
	return v4Panel(o, 'UI_CalmPanel', 896, (p, c, fit, D, left, full, top, onPress) => {
		const ctx = p.ctx;
		const body = p.font('BODY');
		top += para(p, fit, 'body', c.body, body, left, top, full, D * 2.24, 2) * D * 2.24 + D * 0.8;
		if (c.rail) {
			drawRail(ctx, c.rail, left, top + D * 1.5, D, p.degPx(0.15));
			para(p, fit, 'rail', [c.rail.name || ''], body, left + D * 16, top + D * 0.38, full - D * 16, D * 2.24, 1);
			top += D * 4;
		}
		for (const r of c.rows || []) {
			box(p, left, top, full, D * 4, '', r.id, onPress);
			drawLine(ctx, r.label, left + D * 1.5, baselineIn(top, D * 4, body), body);
			fit.push(fitRecord(p, `row:${r.id}`, r.label, measureLine(ctx, r.label, body), full - D * 6));
			if (r.on !== undefined) {
				// A drawn switch, 3.2 x 1.6 deg: ON filled with the knob right, OFF outlined with it left.
				roundRectPath(ctx, left + full - D * 4.7, top + D * 1.2, D * 3.2, D * 1.6, D * 0.8);
				ctx.fillStyle = r.on ? COLORS.accent : COLORS.raised;
				ctx.fill();
				ctx.lineWidth = p.degPx(0.15);
				ctx.strokeStyle = COLORS.cyan;
				ctx.stroke();
				ctx.beginPath();
				ctx.arc(left + full - D * (r.on ? 2.3 : 3.9), top + D * 2, D * 0.55, 0, 7);
				ctx.fillStyle = COLORS.cyan;
				ctx.fill();
			}
			top += D * 5;
		}
		const btns = c.buttons || [];
		if (btns.length === 1 && btns[0].wide) button(p, onPress, btns[0], left, top, full, fit);
		else {
			// Back / no LEFT (secondary), go / yes RIGHT (primary); at the bottom
			// without tiles (the settings page), else in the primary's row.
			// Equal halves, unless a word needs more than its half (QA M-3:
			// «Үргэлжлүүлэх» beside «Буцах»): then the other pill keeps what its
			// own word needs (at least 9 degrees) and the long word gets the rest.
			const gap = D * 1.5;
			const half = (full - gap) / 2;
			const l = btns.find((b) => b.side === 'left');
			const r = btns.find((b) => b.side !== 'left');
			const keep = (b) => Math.max(D * 9, b ? pillNeed(p, b.label) + D * 0.5 : 0);
			let wl = half;
			if (r && pillNeed(p, r.label) > half) wl = Math.min(half, keep(l));
			else if (l && pillNeed(p, l.label) > half) wl = full - gap - Math.min(half, keep(r));
			const y = c.tiles ? top : p.canvasH - D * (MARGIN + 4.5);
			for (const b of btns) {
				const isLeft = b.side === 'left';
				button(p, onPress, b, isLeft ? left : left + wl + gap, y, isLeft ? wl : full - gap - wl, fit, !isLeft);
			}
		}
		top += D * 5.5;
		const tw = (full - D * 2.5) / 3;
		(c.tiles || []).forEach((t, i) => {
			const x = left + i * (tw + D * 1.25);
			box(p, x, top, tw, D * 7, t.state, t.id, onPress);
			icon(ctx, t.icon, x + tw / 2 - D * 1.1, top + D * 0.5, D * 2.2, p.degPx(0.2));
			para(p, fit, `tile:${t.id}:`, [t.label], p.font('BODY', 700), x + D * 0.5, top + D * 2.9, tw - D, D * 1.95, 2, { align: 'center', color: t.state === 'dim' ? COLORS.dim : COLORS.text });
		});
	});
}

/** The END panel (V4-TEACHER-PLAN 2.2 W9-W11, 3.4; canvas 960: no cells
 *  move in the END room). `spec` = BODY_UI.bar.end. */
export function createEndPanel(o) {
	return v4Panel(o, 'UI_EndPanel', 960, (p, c, fit, D, left, full, top, onPress) => {
		const ctx = p.ctx;
		const body = p.font('BODY');
		const bold = p.font('BODY', 700);
		const feedback = (y, w) => {
			if (!c.feedback || !c.feedback.length) return;
			// The feedback's shape cue: a drawn check (learning) or a neutral bar.
			if (c.kind === 'right') icon(ctx, 'check', left, y + D * 0.2, D * 1.8, p.degPx(0.3));
			else {
				ctx.fillStyle = COLORS.cyan;
				ctx.fillRect(left + D * 0.6, y + D * 0.4, D * 0.4, D * 3.6);
			}
			para(p, fit, 'feedback', c.feedback, body, left + D * 2.5, y, w - D * 2.5, D * 2.24, 2);
		};
		const next = (y) => c.next && button(p, onPress, c.next, left + full - D * 12.5, y, D * 12.5, fit);
		if (c.form === 'quiz') {
			top += para(p, fit, 'stem', c.stem, body, left, top, full, D * 2.24, 2) * D * 2.24 + D * 0.6;
			// T-014: four answers keep RU-11's 1-degree gap (three as before).
			const answers = c.answers || [];
			const gap = D * (answers.length > 3 ? 1 : 0.6);
			for (const a of answers) {
				const h = Math.min(2, wrapLine(ctx, a.text, body, (full - D * 4.5) * 0.9).length) * D * 2.1 + D * 0.9;
				box(p, left, top, full, h, a.state, a.id, onPress);
				if (a.state === 'right') icon(ctx, 'check', left + D * 0.6, top + h / 2 - D * 0.9, D * 1.8, p.degPx(0.3));
				para(p, fit, `answer:${a.id}:`, [a.text], body, left + D * 3, top + D * 0.45, full - D * 4.5, D * 2.1, 2, { color: a.state === 'dim' ? COLORS.dim : COLORS.text });
				top += h + gap;
			}
			if (top + D * 4.48 > p.canvasH - D * MARGIN) fit.push({ id: 'room', text: '', fits: false });
			feedback(top, c.next ? full - D * 14 : full);
			next(p.canvasH - D * (MARGIN + 4.5));
			return;
		}
		// sort: the card in the middle, the two lock buttons beside it
		// (card-layout targets: BODY 700 words), the feedback, the two headed
		// columns of the cards sorted so far.
		const bw = D * 13;
		const cw = full - 2 * bw - D * 3;
		const bh = D * 4.5;
		if (c.card) {
			const rows = c.card.reduce((n, l) => n + wrapLine(ctx, l, body, (cw - D * 2) * 0.9).length, 0);
			const h = Math.max(bh, Math.min(rows, 3) * D * 2.24 + D * 1.2);
			box(p, left + bw + D * 1.5, top, cw, h, 'off');
			para(p, fit, 'card', c.card, body, left + bw + D * 2.5, top + D * 0.6, cw - D * 2, D * 2.24, 3, { align: 'center' });
			(c.buttons || []).forEach((b, i) => {
				const x = i ? left + full - bw : left;
				const y = top + (h - bh) / 2;
				box(p, x, y, bw, bh, '', b.id, onPress);
				icon(ctx, b.icon, x + D * 0.8, y + D * 1.1, D * 2.3, p.degPx(0.2));
				fit.push(fitRecord(p, `btn:${b.id}`, b.label, drawLine(ctx, b.label, x + D * 3.6, baselineIn(y, bh, bold), bold), bw - D * 4.1));
			});
			top += h + D * 0.6;
		} else next(top);
		feedback(top, full);
		top += D * 5.2;
		const colW = (full - D * 2) / 2;
		(c.heads || []).forEach((hd, i) => {
			const x = left + i * (colW + D * 2);
			let y = top + para(p, fit, `head${i + 1}:`, [hd], bold, x, top, colW, D * 2.1, 2) * D * 2.1 + D * 0.3;
			ctx.fillStyle = COLORS.border;
			ctx.fillRect(x, y, colW, Math.max(1.5, p.degPx(0.1)));
			y += D * 0.4;
			for (const it of (c.cols && c.cols[i]) || []) y += para(p, fit, `col${i + 1}:`, [it], p.font('STRIP'), x, y, colW, D * 1.75, 2) * D * 1.75;
		});
	});
}
