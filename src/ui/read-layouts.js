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
	FIT_SHARE,
	MARGIN,
	SIZES,
	ZONES,
	baseHandle,
	drawButtonRow,
	drawDimmedBox,
	drawPicture,
	fitRecord,
	hintMark,
	makePanel,
} from './layouts.js';

const PITCH = 2.24;
const ROW_DEG = 4.0;
const ROW_GAP = 1.0;
const CARD_GAP = 1.0;
const CHOSEN_MARK_DEG = 1.5;
const BUTTON_MIN_DEG = 8;

/** Card widths in px: equal shares of `total`, except that a card whose
 *  widest label line needs more (90 % of its label block, which is the
 *  card less 1 degree) gets what it needs and the rest is shared. */
function cardWidths(ctx, cards, body, total, D) {
	const n = Math.max(1, cards.length);
	const need = cards.map((k) => Math.max(0, ...(k.label || []).map((l) => measureLine(ctx, l, body))) / 0.9 + D);
	const w = new Array(cards.length).fill(total / n);
	let fixed = 0;
	let free = cards.length;
	for (let pass = 0; pass < cards.length; pass++) {
		const share = (total - fixed) / Math.max(1, free);
		let changed = false;
		cards.forEach((_k, i) => {
			if (w[i] < 0 || need[i] <= share) return;
			w[i] = -need[i];
			fixed += need[i];
			free--;
			changed = true;
		});
		if (!changed) break;
	}
	const share = (total - fixed) / Math.max(1, free);
	return w.map((x) => (x < 0 ? -x : share));
}

/** Drawn "chosen" mark (UI-80: a filled square, shape not colour). */
function chosenMark(ctx, x, y, s) {
	ctx.fillStyle = COLORS.cyan;
	ctx.fillRect(x, y, s, s);
}

/** A dimmed target: dashed thin outline, label at reduced contrast (UI-80;
 *  one drawing with the caption button's, src/ui/layouts.js). */
const dimmedBox = drawDimmedBox;

/** 'locked': a solid thin outline in the dim colour, not a target. */
function lockedBox(p, x, y, w, h) {
	const ctx = p.ctx;
	ctx.save();
	ctx.strokeStyle = COLORS.dim;
	ctx.lineWidth = Math.max(2, p.degPx(0.15));
	roundRectPath(ctx, x, y, w, h, Math.min(12, h / 6));
	ctx.stroke();
	ctx.restore();
}

/** 'outlined': a thick double outline (S5-01 swapped cards; UI-80). */
function outlinedBox(p, x, y, w, h) {
	const ctx = p.ctx;
	const lw = Math.max(3, p.degPx(0.25));
	ctx.save();
	ctx.strokeStyle = COLORS.cyan;
	ctx.lineWidth = lw;
	roundRectPath(ctx, x - lw * 1.5, y - lw * 1.5, w + lw * 3, h + lw * 3, Math.min(14, h / 6));
	ctx.stroke();
	roundRectPath(ctx, x + lw, y + lw, w - lw * 2, h - lw * 2, Math.min(10, h / 6));
	ctx.stroke();
	ctx.restore();
}

/** 'switched': a drawn two-way arrow (S2-07: the card was changed). */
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

/** The order badge of S5-01: a filled disc with one digit at TITLE size. */
function badge(p, digits, x, y) {
	const ctx = p.ctx;
	const title = p.font('TITLE');
	const r = p.degPx(1.4);
	ctx.save();
	ctx.fillStyle = COLORS.cyan;
	ctx.beginPath();
	ctx.arc(x + r, y + r, r, 0, Math.PI * 2);
	ctx.fill();
	ctx.restore();
	drawLine(ctx, digits, x + r, baselineIn(y, 2 * r, title), title, { align: 'center', color: COLORS.ink });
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
 *  (C.2a "Question": they never add a line). Returns the next top.
 *  `maxLines` 3 only in the card layout, where the lines above the cards
 *  and the label lines are at most 5 together (C.2a budget 5; S5-03.fbr.1). */
function drawLinesOrHint(p, c, fit, top, maxLines = 2, width = 0) {
	const D = p.degPx(1);
	const body = p.font('BODY');
	const full = width || p.canvasW - 2 * D * MARGIN;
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
	const rows = (c.lines || []).slice(0, maxLines);
	const n = Math.max(2, rows.length);
	for (let i = 0; i < n; i++) {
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
 *   { lines: string[] (<= 2; 3 when the label lines leave room, budget 5),
 *     hint?: string, testLine?: string (SMALL),
 *     title?: string | [string] (one TITLE row above the lines, centred;
 *       not with `button`; the card pictures give up the 3.1 degrees),
 *     cards: [{ id, label: string[] (<= 3),
 *       state?: 'chosen'|'dimmed'|'locked'|'outlined'|'switched',
 *       badge?: string (digits only: the order of S5-01, drawn in a disc at
 *         the top left of the card),
 *       picture?: { key: string, draw(ctx, rect) } }] (2-4),
 *     buttons?: [{ id, label, side? }] (a row at the bottom),
 *     button?: { id, label } (ONE button beside the lines above the cards,
 *       top right, like a caption's: no button row, so the card height of
 *       the no-button budget; the lines are measured against the block
 *       beside it; QA m-5) }
 * Card widths: equal, except that a card whose label line needs more is
 * made as wide as the line needs (within 90 % of its label block) and the
 * others share the rest (QA m-5: a one-line label instead of two).
 * Light theme (route V): when the labels need MORE than one row holds
 * (three or four cards with long words: the four habit cards, QA V4 M-2),
 * the cards stand in TWO rows of equal wide cards with the picture BESIDE
 * its label, so no card reaches beyond the panel; and a card is a rounded
 * rectangle (a pill of a card's height is an oval). In every theme a card
 * beyond the panel's edge is a fit failure (`card:<id>:edge`).
 * States (UI-80: shape, never colour alone): 'chosen' a filled square;
 * 'dimmed' a dashed outline, not a target; 'locked' a solid thin outline,
 * not a target (S2-07: the heredity card cannot be switched; its picture
 * carries the drawn lock); 'outlined' a thick double outline on a target
 * (S5-01: the two swapped cards); 'switched' a drawn two-way arrow at the
 * top right on a target (S2-07: the card the student changed).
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
		const side = c.button || null;
		const sideW = side ? Math.max(D * BUTTON_MIN_DEG, measureLine(ctx, side.label, p.font('TITLE')) + 2 * D) : 0;
		const linesW = p.canvasW - 2 * D * MARGIN - (side ? sideW + D : 0);
		// An optional title row (the step badge «Алхам N», SCENES U.3, on
		// the first page of its group; S2-02): the pictures give the room.
		let top0 = D * MARGIN;
		if (c.title && !side) {
			const title = p.font('TITLE');
			const t = Array.isArray(c.title) ? c.title[0] : c.title;
			drawLine(ctx, t, p.canvasW / 2, baselineIn(top0, D * 3.12, title), title, { align: 'center' });
			fit.push(fitRecord(p, 'title1', t, measureLine(ctx, t, title), p.canvasW - 2 * D * MARGIN));
			top0 += D * 3.12;
		}
		let top = drawLinesOrHint(p, c, fit, top0, 3, linesW);
		// The cards start below the side button (two line pitches high).
		if (side) top = Math.max(top, D * (MARGIN + 2 * PITCH));
		if (side)
			p.drawButton({
				id: side.id,
				label: side.label,
				x: p.canvasW - D * MARGIN - sideW,
				y: D * MARGIN,
				w: sideW,
				h: D * 2 * PITCH,
				font: p.font('TITLE').css,
				onClick: (controller) => onPress && onPress(side.id, controller),
			});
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
		const body = p.font('BODY');
		const pitch = D * PITCH;
		const blockW = p.canvasW - 2 * D * MARGIN;
		const total = blockW - (n - 1) * D * CARD_GAP;
		const widths = cardWidths(ctx, cards, body, total, D);
		const labelLines = Math.max(1, ...cards.map((k) => (k.label || []).length));
		const below = (hasButtons ? D * (0.75 + 4.5) : 0) + D * MARGIN;
		// One row, unless the labels need more than it holds (QA V4 M-2).
		// Light theme (route V) only: the pages of Scenes 0-5 keep their one
		// row as reviewed; there a card beyond the edge is reported below.
		const grid = p.theme === 'light' && n >= 3 && widths.reduce((a, w) => a + w, 0) > total + 0.5;
		/** Each card's box, picture and label block (px). */
		let cells;
		let ch;
		let rows = 1;
		if (!grid) {
			// The picture takes what is left of the 21.7 degrees (2 lines, 2
			// label lines and a button row leave about 4 degrees; never under 3).
			const room = p.canvasH - top - D * (0.5 + 0.3 + 0.4) - labelLines * pitch - below;
			const picH = Math.max(D * 3, Math.min(D * (hasButtons ? 5.5 : 6), room));
			ch = D * 0.5 + picH + D * 0.3 + labelLines * pitch + D * 0.4;
			let cx = D * MARGIN;
			cells = cards.map((_k, i) => {
				const cw = widths[i];
				const x = cx;
				cx += cw + D * CARD_GAP;
				return { x, y: top, w: cw, pic: { x: x + D * 0.5, y: top + D * 0.5, w: cw - D, h: picH }, lx: x + cw / 2, lw: cw - D, ly: top + D * 0.5 + picH + D * 0.3, align: 'center' };
			});
		} else {
			// Two rows of equal wide cards, the picture beside its label: the
			// picture as large as the widest label line leaves (never under 3).
			const cols = Math.ceil(n / 2);
			rows = 2;
			const cw = (blockW - (cols - 1) * D * CARD_GAP) / cols;
			ch = Math.min(D * 7.5, (p.canvasH - top - below - (rows - 1) * D * CARD_GAP) / rows);
			const need = Math.max(0, ...cards.map((k) => Math.max(0, ...(k.label || []).map((l) => measureLine(ctx, l, body))))) / FIT_SHARE;
			const s = Math.max(D * 3, Math.min(ch - D, D * 6, cw - D * 1.9 - need));
			cells = cards.map((k, i) => {
				const x = D * MARGIN + (i % cols) * (cw + D * CARD_GAP);
				const y = top + Math.floor(i / cols) * (ch + D * CARD_GAP);
				return { x, y, w: cw, pic: { x: x + D * 0.5, y: y + (ch - s) / 2, w: s, h: s }, lx: x + D * 1.1 + s, lw: cw - D * 1.6 - s, ly: y + (ch - (k.label || []).length * pitch) / 2, align: 'left' };
			});
		}
		// Light theme: a card is a rounded rectangle, never a pill (an oval).
		const radius = p.theme === 'light' ? Math.min(D * 1.2, ch / 2) : undefined;
		cards.forEach((k, i) => {
			const cell = cells[i];
			const { x, y, w: cw } = cell;
			if (k.state === 'dimmed') dimmedBox(p, x, y, cw, ch);
			else if (k.state === 'locked') lockedBox(p, x, y, cw, ch);
			else
				p.drawButton({
					id: k.id,
					label: '',
					x,
					y,
					w: cw,
					h: ch,
					radius,
					onClick: (controller) => onPress && onPress(k.id, controller),
				});
			if (k.picture) {
				const rect = cell.pic;
				ctx.save();
				ctx.beginPath();
				ctx.rect(rect.x, rect.y, rect.w, rect.h);
				ctx.clip();
				drawPicture(p, k.picture, rect);
				ctx.restore();
			}
			let ly = cell.ly;
			(k.label || []).forEach((line, j) => {
				drawLine(ctx, line, cell.lx, baselineIn(ly, pitch, body), body, {
					align: cell.align,
					color: k.state === 'dimmed' ? COLORS.dim : COLORS.text,
				});
				fit.push(
					fitRecord(p, `card:${k.id}:${j + 1}`, line, measureLine(ctx, line, body), cell.lw),
				);
				ly += pitch;
			});
			if (k.state === 'chosen') {
				const s = D * CHOSEN_MARK_DEG * 0.7;
				chosenMark(ctx, x + cw - D * 0.5 - s, y + D * 0.5, s);
			}
			if (k.state === 'outlined') outlinedBox(p, x, y, cw, ch);
			if (k.state === 'switched') switchedMark(p, x + cw - D * 0.5 - D * 1.6, y + D * 0.5, D * 1.6);
			if (k.badge) badge(p, k.badge, x + D * 0.4, y + D * 0.4);
			// No card beyond the panel's edge (QA V4 M-2).
			if (x + cw > p.canvasW - D * MARGIN + 0.5) fit.push({ id: `card:${k.id}:edge`, text: (k.label || []).join(' '), fits: false });
		});
		if (hasButtons) drawButtonRow(p, c.buttons, p.canvasH - D * (MARGIN + 4.5), onPress, fit);
		const used = top + rows * ch + (rows - 1) * D * CARD_GAP + below;
		fit.push({
			id: 'height',
			text: `${n} cards${grid ? ' in two rows' : ''}, ${labelLines} label lines`,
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
