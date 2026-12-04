/**
 * @file The reading layouts of UI_RULES C.2a that layouts.js does not
 * hold (owner: lesson-designer; T-005 step 2):
 *
 *   createQuestionPanel  question layout: up to 2 BODY lines, then up to 3
 *                        answer rows of 4.0 degrees (word answers TITLE,
 *                        sentence answers BODY; never both, budget 4)
 *   createCardPanel      card layout: up to 2 BODY lines, an optional
 *                        SMALL test line (the fit check of S0-01, UI-95),
 *                        then 2 to 4 picture cards, each ONE target, and an
 *                        optional button row (budget 5)
 *   createSystemPanel    system layout: the calm panel with its drawn pause
 *                        mark (UI-20), a title, up to 4 BODY lines, one row
 *                        of up to 2 buttons (J.9 ruling 3)
 *   createListPanel      list layout: the menu, rows of 4.0 degrees
 *
 * Same handle as layouts.js: { panel, mesh, setContent(c), setHover(id),
 * report() }; registered with src/core/interactions.js registerPanel().
 * The canvas is redrawn only when the content changes (UI-39). Lines come
 * from SCRIPT as they are (UI-35): nothing is shrunk or wrapped; report()
 * lists a line that is wider than 90 % of its block.
 */
import { COLORS, baselineIn, drawLine, measureLine, roundRectPath } from './text.js';
import {
	MARGIN,
	SIZES,
	ZONES,
	baseHandle,
	drawButtonRow,
	fitRecord,
	hintMark,
	makePanel,
} from './layouts.js';

const PITCH = 2.24;
const ROW_DEG = 4.0;
const ROW_GAP = 1.0;
const CARD_GAP = 1.0;
const CHOSEN_MARK_DEG = 1.5;

/** Drawn "chosen" mark (UI-80: a filled square, shape not colour). */
function chosenMark(ctx, x, y, s) {
	ctx.fillStyle = COLORS.cyan;
	ctx.fillRect(x, y, s, s);
}

/** A dimmed target: dashed thin outline, label at reduced contrast (UI-80). */
function dimmedBox(p, x, y, w, h) {
	const ctx = p.ctx;
	ctx.save();
	ctx.setLineDash([p.degPx(0.55), p.degPx(0.55)]);
	ctx.strokeStyle = COLORS.dim;
	ctx.lineWidth = Math.max(2, p.degPx(0.15));
	roundRectPath(ctx, x, y, w, h, Math.min(12, h / 6));
	ctx.stroke();
	ctx.restore();
}

/** The gap of a recap sentence (SCRIPT `{GAP}`). */
const GAP_MARK = '{GAP}';

/**
 * A recap line with its gap drawn as a BASELINE BLANK (SCRIPT `{GAP}`, bio
 * review m-1): a rule 0.2 degree thick on the baseline, as wide as the
 * longest answer in the line's font plus 0.5 degree. Never the dash «—»,
 * which the strip uses for "none". Returns the drawn width.
 */
function drawGapLine(p, c, line, x, baseline, font) {
	const D = p.degPx(1);
	const ctx = p.ctx;
	const at = line.indexOf(GAP_MARK);
	const before = line.slice(0, at);
	const after = line.slice(at + GAP_MARK.length);
	let gapW = 0;
	for (const a of c.answers || []) gapW = Math.max(gapW, measureLine(ctx, a.label, font));
	gapW += D * 0.5;
	let cx = x;
	cx += drawLine(ctx, before, cx, baseline, font);
	const lw = Math.max(2, p.degPx(0.2));
	ctx.fillStyle = COLORS.text;
	ctx.fillRect(cx + D * 0.15, baseline - lw / 2, gapW - D * 0.3, lw);
	cx += gapW;
	cx += drawLine(ctx, after, cx, baseline, font);
	return cx - x;
}

/** The question lines, or the hint / feedback line that REPLACES them
 *  (C.2a "Question": they never add a line). Returns the next top. */
function drawLinesOrHint(p, c, fit, top) {
	const D = p.degPx(1);
	const body = p.font('BODY');
	const full = p.canvasW - 2 * D * MARGIN;
	const blockL = D * MARGIN;
	const pitch = D * PITCH;
	if (c.hint) {
		hintMark(p, top, pitch);
		drawLine(p.ctx, c.hint, blockL, baselineIn(top, pitch, body), body, {
			color: COLORS.dim,
		});
		fit.push(fitRecord(p, 'hint', c.hint, measureLine(p.ctx, c.hint, body), full));
		return top + 2 * pitch;
	}
	const rows = (c.lines || []).slice(0, 2);
	for (let i = 0; i < 2; i++) {
		const line = rows[i];
		if (line && c.gap && line.includes(GAP_MARK)) {
			const w = drawGapLine(p, c, line, blockL, baselineIn(top, pitch, body), body);
			fit.push(fitRecord(p, `line${i + 1}`, line, w, full));
		} else if (line) {
			drawLine(p.ctx, line, blockL, baselineIn(top, pitch, body), body, {
				term: c.term,
			});
			fit.push(
				fitRecord(p, `line${i + 1}`, line, measureLine(p.ctx, line, body, c.term), full),
			);
		}
		if (line || i === 0) top += pitch;
	}
	return top;
}

/**
 * Question layout. Content:
 *   { lines: string[] (<= 2), hint?: string, term?: string,
 *     answers: [{ id, label, state?: 'chosen'|'dimmed' }] (<= 3),
 *     kind?: 'word'|'sentence' }
 */
export function createQuestionPanel({
	scene,
	name = 'UI_QuestionPanel',
	zone = ZONES.fullPanel,
	onPress,
} = {}) {
	const panel = makePanel(SIZES.full, name, zone);
	const handle = baseHandle(panel, (p, c, fit) => {
		const D = p.degPx(1);
		p.drawBackground();
		let top = drawLinesOrHint(p, c, fit, D * MARGIN);
		top = Math.max(top, D * (MARGIN + 2 * PITCH)) + D * 0.7;
		const font = c.kind === 'sentence' ? p.font('BODY') : p.font('TITLE');
		const x = D * MARGIN;
		const w = p.canvasW - 2 * D * MARGIN;
		// Budget 4: 2 degrees of padding and 1.5 for the chosen mark.
		const block = w - D * (2 + CHOSEN_MARK_DEG);
		for (const a of c.answers || []) {
			const h = D * ROW_DEG;
			if (a.state === 'dimmed') {
				dimmedBox(p, x, top, w, h);
				drawLine(p.ctx, a.label, x + D, baselineIn(top, h, font), font, {
					color: COLORS.dim,
				});
			} else {
				p.drawButton({
					id: a.id,
					label: '',
					x,
					y: top,
					w,
					h,
					font: font.css,
					onClick: (controller) => onPress && onPress(a.id, controller),
				});
				drawLine(p.ctx, a.label, x + D, baselineIn(top, h, font), font);
				if (a.state === 'chosen') {
					const s = D * CHOSEN_MARK_DEG * 0.7;
					chosenMark(p.ctx, x + w - D * 0.6 - s, top + (h - s) / 2, s);
				}
			}
			fit.push(fitRecord(p, `answer:${a.id}`, a.label, measureLine(p.ctx, a.label, font), block));
			top += h + D * ROW_GAP;
		}
	});
	if (scene) scene.add(panel.mesh);
	return handle;
}

/**
 * Card layout. Content:
 *   { lines: string[] (<= 2), hint?: string, testLine?: string (SMALL),
 *     cards: [{ id, label: string[] (<= 3), state?: 'chosen'|'dimmed',
 *       picture?: { key: string, draw(ctx, rect) } }] (2-4),
 *     buttons?: [{ id, label, side? }] }
 * report().testLine gives the test line's angular height (UI-95: 1.2).
 */
export function createCardPanel({
	scene,
	name = 'UI_CardPanel',
	zone = ZONES.fullPanel,
	onPress,
} = {}) {
	const panel = makePanel(SIZES.full, name, zone);
	let testRect = null;
	const handle = baseHandle(panel, (p, c, fit) => {
		const D = p.degPx(1);
		const ctx = p.ctx;
		p.drawBackground();
		let top = drawLinesOrHint(p, c, fit, D * MARGIN);
		testRect = null;
		if (c.testLine) {
			const small = p.font('SMALL');
			const h = small.pitch;
			top += D * 0.4;
			drawLine(ctx, c.testLine, p.canvasW / 2, baselineIn(top, h, small), small, {
				align: 'center',
			});
			const w = measureLine(ctx, c.testLine, small);
			testRect = { x: p.canvasW / 2 - w / 2, y: top, w, h, emPx: small.px };
			fit.push(fitRecord(p, 'testLine', c.testLine, w, p.canvasW - 2 * D * MARGIN));
			top += h;
		}
		top += D * 0.7;
		const cards = c.cards || [];
		const n = cards.length;
		const hasButtons = !!(c.buttons && c.buttons.length);
		const picH = D * (hasButtons ? 5.5 : 6);
		const body = p.font('BODY');
		const pitch = D * PITCH;
		const blockW = p.canvasW - 2 * D * MARGIN;
		const cw = (blockW - (n - 1) * D * CARD_GAP) / Math.max(1, n);
		const labelLines = Math.max(1, ...cards.map((k) => (k.label || []).length));
		const ch = D * 0.5 + picH + D * 0.3 + labelLines * pitch + D * 0.4;
		cards.forEach((k, i) => {
			const x = D * MARGIN + i * (cw + D * CARD_GAP);
			if (k.state === 'dimmed') dimmedBox(p, x, top, cw, ch);
			else
				p.drawButton({
					id: k.id,
					label: '',
					x,
					y: top,
					w: cw,
					h: ch,
					onClick: (controller) => onPress && onPress(k.id, controller),
				});
			if (k.picture) {
				const rect = { x: x + D * 0.5, y: top + D * 0.5, w: cw - D, h: picH };
				ctx.save();
				ctx.beginPath();
				ctx.rect(rect.x, rect.y, rect.w, rect.h);
				ctx.clip();
				k.picture.draw(ctx, rect, p);
				ctx.restore();
			}
			let ly = top + D * 0.5 + picH + D * 0.3;
			(k.label || []).forEach((line, j) => {
				drawLine(ctx, line, x + cw / 2, baselineIn(ly, pitch, body), body, {
					align: 'center',
					color: k.state === 'dimmed' ? COLORS.dim : COLORS.text,
				});
				fit.push(
					fitRecord(p, `card:${k.id}:${j + 1}`, line, measureLine(ctx, line, body), cw - D),
				);
				ly += pitch;
			});
			if (k.state === 'chosen') {
				const s = D * CHOSEN_MARK_DEG * 0.7;
				chosenMark(ctx, x + cw - D * 0.5 - s, top + D * 0.5, s);
			}
		});
		if (hasButtons) drawButtonRow(p, c.buttons, p.canvasH - D * (MARGIN + 4.5), onPress, fit);
		const used = top + ch + (hasButtons ? D * (0.75 + 4.5) : 0) + D * MARGIN;
		fit.push({
			id: 'height',
			text: `${n} cards, ${labelLines} label lines`,
			mm: Math.round((used / p.pxPerMetre) * 10000) / 10,
			limitMm: Math.round((p.canvasH / p.pxPerMetre) * 10000) / 10,
			fits: used <= p.canvasH + 0.5,
		});
	});
	const report = handle.report;
	handle.report = () => {
		const r = report();
		if (testRect) {
			const deg = testRect.emPx / panel.degPx(1);
			r.testLine = { emDeg: Math.round(deg * 100) / 100, widthDeg: Math.round((testRect.w / panel.degPx(1)) * 10) / 10 };
		}
		return r;
	};
	if (scene) scene.add(panel.mesh);
	return handle;
}

/** The pause mark of UI-20: two upright bars, 3 degrees high. */
function pauseMark(p, x, top, h) {
	const D = p.degPx(1);
	const ctx = p.ctx;
	const barH = D * 3;
	const barW = D * 0.6;
	const y = top + (h - barH) / 2;
	ctx.fillStyle = COLORS.text;
	ctx.fillRect(x, y, barW, barH);
	ctx.fillRect(x + barW * 2, y, barW, barH);
	return barW * 3;
}

/**
 * System layout (the calm panel and the end panel). Content:
 *   { title: string, pause?: boolean, value?: string (a BIG line in the
 *     title's place), body: string[] (<= 4), buttons?: [...] (<= 2) }
 */
export function createSystemPanel({
	scene,
	name = 'UI_SystemPanel',
	zone = ZONES.fullPanel,
	onPress,
} = {}) {
	const panel = makePanel(SIZES.full, name, zone);
	const handle = baseHandle(panel, (p, c, fit) => {
		const D = p.degPx(1);
		const ctx = p.ctx;
		const body = p.font('BODY');
		const full = p.canvasW - 2 * D * MARGIN;
		p.drawBackground();
		let top = D * MARGIN;
		const titleH = D * 3.12;
		let x = D * MARGIN;
		if (c.pause) x += pauseMark(p, x, top, titleH) + D;
		if (c.value) {
			const big = p.font('BIG');
			drawLine(ctx, c.value, x, baselineIn(top, D * 3.9, big), big);
			fit.push(fitRecord(p, 'value', c.value, measureLine(ctx, c.value, big), full - (x - D * MARGIN)));
			top += D * 3.9;
		} else if (c.title) {
			const title = p.font('TITLE');
			drawLine(ctx, c.title, x, baselineIn(top, titleH, title), title);
			fit.push(fitRecord(p, 'title', c.title, measureLine(ctx, c.title, title), full - (x - D * MARGIN)));
			top += titleH;
		}
		top += D * 0.6;
		const pitch = D * PITCH;
		(c.body || []).slice(0, 4).forEach((line, i) => {
			drawLine(ctx, line, D * MARGIN, baselineIn(top, pitch, body), body);
			fit.push(fitRecord(p, `body${i + 1}`, line, measureLine(ctx, line, body), full));
			top += pitch;
		});
		drawButtonRow(p, c.buttons || [], p.canvasH - D * (MARGIN + 4.5), onPress, fit);
	});
	if (scene) scene.add(panel.mesh);
	return handle;
}

/**
 * List layout (the menu; C.2a "List"). Content:
 *   { rows: [{ id, label }] (<= 4) }
 */
export function createListPanel({
	scene,
	name = 'UI_MenuPanel',
	zone = ZONES.fullPanel,
	onPress,
} = {}) {
	const panel = makePanel(SIZES.full, name, zone);
	const handle = baseHandle(panel, (p, c, fit) => {
		const D = p.degPx(1);
		const title = p.font('TITLE');
		p.drawBackground();
		let top = D * MARGIN;
		const w = p.canvasW - 2 * D * MARGIN;
		for (const r of c.rows || []) {
			p.drawButton({
				id: r.id,
				label: r.label,
				x: D * MARGIN,
				y: top,
				w,
				h: D * ROW_DEG,
				font: title.css,
				onClick: (controller) => onPress && onPress(r.id, controller),
			});
			fit.push(fitRecord(p, `row:${r.id}`, r.label, measureLine(p.ctx, r.label, title), w - 2 * D));
			top += D * (ROW_DEG + ROW_GAP);
		}
	});
	if (scene) scene.add(panel.mesh);
	return handle;
}
