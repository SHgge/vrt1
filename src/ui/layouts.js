/**
 * @file The reading layouts of UI_RULES C.2a and the two fixed strips of
 * part D (owner: lesson-designer; T-005 step 1a).
 *
 *   createCaption      caption of a task step (2 BODY lines + the reserved
 *                      hint line; the caption-button rule; a caption with a
 *                      value: a BIG line and one BODY line)
 *   createFullPanel    full reading panel, explain layout (title or BIG
 *                      value line, up to 3 BODY lines, the spare hint line,
 *                      a row of up to 2 buttons)
 *   createFigurePage   one still picture (up to 40 degrees) with its FOOT
 *                      (UI-31), up to 2 BODY lines, a row of up to 2 buttons
 *   createLabelStrip   zone L, 1280 x 128 with mipmaps: row 1 the four values
 *                      behind drawn icons, row 2 one note (UI-52)
 *   createControlBar   zone C: "menu", "calm", "skip", each one target with a
 *                      drawn icon and ONE word at TITLE size (UI-50); a
 *                      standalone bar for dev scenes
 *   createBarLabelDrawer the words and icons for the lesson's bar, which
 *                      src/core/control-bar.js builds (its drawLabels hook)
 *
 * Every handle: { panel, mesh, setContent(content), setHover(id), report() }
 * and fits src/core/interactions.js registerPanel(). Content is plain data;
 * the canvas is redrawn and uploaded only when it changes (UI-39); hover is
 * an outline mesh (src/ui/panel.js). Nothing is drawn before the bundled
 * font has settled (UI-36). Lines come from SCRIPT as they are (UI-35): a
 * line that does not fit is NOT shrunk or wrapped; report() lists it
 * (`fit`: width against 90 % of its block, the rule of `audit:text-fits`).
 *
 * All vertical measures are the C.2a numbers in degrees at the panel centre
 * (1 degree = 21.82 mm at 1.25 m). Placement on the shell: text.js
 * placeOnShell with the zone of UI_RULES "Definitions".
 */
import {
	COLORS,
	PANEL_STYLE,
	SHELL_RADIUS,
	baselineIn,
	classFont,
	degToMetres,
	drawLine,
	measureLine,
	placeOnShell,
	roundRectPath,
	withPalette,
} from './text.js';
import { fontReady, fontStatus } from './font.js';
import { Panel } from './panel.js';

/** Zones of UI_RULES "Definitions" (centre elevation in degrees). */
export const ZONES = Object.freeze({
	fullPanel: { yaw: 0, elevation: -1.5 },
	caption: { yaw: 0, elevation: -8 },
	captionWallWork: { yaw: 0, elevation: 0 },
	labelStrip: { yaw: 0, elevation: -15.75 },
	controlBar: { yaw: 0, elevation: -21.5 },
});

/** Reference canvases of UI-38 (metres, texels). */
export const SIZES = {
	full: { width: 0.96, height: 0.48, canvasW: 1024, canvasH: 512 },
	caption: { width: 0.96, height: 0.2, canvasW: 1024, canvasH: 212 },
	strip: { width: 0.96, height: 0.096, canvasW: 1280, canvasH: 128 },
	bar: { width: 1.11, height: 0.1, canvasW: 1280, canvasH: 128 },
};
/** Share of a text block a line may use (`audit:text-fits`). */
export const FIT_SHARE = 0.9;
/** C.2a: margins 1 degree; a button at least 8 degrees wide; 1 degree of
 *  padding each side of a label; 1.5 degrees between two buttons. */
export const MARGIN = 1;
const BUTTON_MIN = 8;
const BUTTON_PAD = 1;
const BUTTON_GAP = 1.5;
/** Light theme: the minimum width of a PRIMARY button (UI_RULES V.6). */
export const PRIMARY_MIN_DEG = 11;

export function whenFont(fn) {
	if (fontStatus().settled) fn();
	else fontReady.then(fn);
}

function keyOf(content) {
	return JSON.stringify(content, (_k, v) =>
		typeof v === 'function' ? undefined : v,
	);
}

export function makePanel(size, name, zone, options = {}) {
	const panel = new Panel({ ...size, ...options });
	panel.mesh.name = name;
	if (zone) placeOnShell(panel.mesh, zone);
	return panel;
}

/** One fit record: measured width against 90 % of the block, both in mm. */
export function fitRecord(panel, id, text, width, block) {
	const k = 1000 / panel.pxPerMetre;
	return {
		id,
		text,
		mm: Math.round(width * k * 10) / 10,
		limitMm: Math.round(block * FIT_SHARE * k * 10) / 10,
		fits: width <= block * FIT_SHARE,
	};
}

/** A drawn mark in the left margin of a hint line: the hint's shape cue
 *  (UI-33: colour is never the only cue). */
export function hintMark(panel, top, h) {
	const D = panel.degPx(1);
	const ctx = panel.ctx;
	ctx.fillStyle = COLORS.cyan;
	ctx.fillRect(D * 0.35, top + h * 0.2, D * 0.3, h * 0.6);
}

/**
 * A row of up to two buttons (C.2a budget 3), bottom of a panel.
 * Each button is as wide as its label needs plus padding, at least 8
 * degrees; `side` 'right' (the default: next) or 'left' (back).
 */
export function drawButtonRow(panel, buttons, top, onPress, fit) {
	const D = panel.degPx(1);
	const title = panel.font('TITLE');
	const ctx = panel.ctx;
	const blockL = D * MARGIN;
	const blockR = panel.canvasW - D * MARGIN;
	let labels = 0;
	for (const b of buttons) {
		const lw = measureLine(ctx, b.label, title);
		labels += lw;
		// Light theme (UI_RULES V.6): a primary button is at least 11
		// degrees wide, so the go / next button is never the smaller one.
		const minW = panel.theme === 'light' && b.side !== 'left' ? PRIMARY_MIN_DEG : BUTTON_MIN;
		const w = Math.max(D * minW, lw + 2 * D * BUTTON_PAD);
		const x = b.side === 'left' ? blockL : blockR - w;
		panel.drawButton({
			id: b.id,
			label: b.label,
			x,
			y: top,
			w,
			h: D * 4.5,
			font: title.css,
			// Light theme: the page-turn / go button (right) is PRIMARY, a
			// back or alternative button (left) secondary (UI_RULES V.6).
			primary: b.side !== 'left',
			onClick: (controller) => onPress && onPress(b.id, controller),
		});
	}
	if (buttons.length) {
		// Budget 3: labels together within 90 % of the block less the gap
		// and the padding of each button.
		const block =
			blockR -
			blockL -
			(buttons.length - 1) * D * BUTTON_GAP -
			buttons.length * 2 * D * BUTTON_PAD;
		fit.push(
			fitRecord(
				panel,
				'buttons',
				buttons.map((b) => b.label).join(' + '),
				labels,
				block,
			),
		);
	}
}

/**
 * A picture on a panel. Light theme (UI_RULES V.6): the pictures were made
 * for the dark panel, so they are drawn in a dark rounded WELL with the
 * dark palette; dark theme: drawn as before.
 */
export function drawPicture(p, picture, rect) {
	if (p.theme !== 'light') {
		picture.draw(p.ctx, rect, p);
		return;
	}
	const ctx = p.ctx;
	ctx.save();
	roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, Math.min(p.degPx(PANEL_STYLE.wellRadiusDeg), rect.h / 4));
	ctx.fillStyle = COLORS.well;
	ctx.fill();
	ctx.clip();
	withPalette('dark', () => picture.draw(ctx, rect, p));
	ctx.restore();
}

export function baseHandle(panel, render) {
	let content = null;
	let fit = [];
	const handle = {
		panel,
		mesh: panel.mesh,
		setHover: (id) => panel.setHover(id),
		/** @param {object|null} c plain data; null hides the panel */
		setContent(c) {
			content = c;
			panel.mesh.visible = !!c;
			if (!c) return;
			whenFont(() => {
				if (content !== c) return;
				panel.redraw(keyOf(c), (p) => {
					fit = [];
					render(p, c, fit);
				});
			});
		},
		/** Whether `c` would redraw (and upload) the canvas: the stage
		 *  spreads uploads over frames with it (UI-39, QA m-1). */
		wouldRedraw(c) {
			if (!c) return false;
			if (!fontStatus().settled) return true;
			return panel.contentKey !== keyOf(c);
		},
		report() {
			return {
				name: panel.mesh.name,
				draws: panel.drawCount,
				pxPerMetre: Math.round(panel.pxPerMetre * 10) / 10,
				texelsPerDegree: Math.round(panel.degPx(1) * 10) / 10,
				fit: fit.slice(),
				overflow: fit.filter((f) => !f.fits).map((f) => f.id),
			};
		},
	};
	panel.mesh.visible = false;
	return handle;
}

/**
 * Caption of a task step (C.2a "Caption", "Caption with a value", the
 * caption-button rule). Content:
 *   { lines: string[] (1-2 BODY lines), value?: string (BIG line; then
 *     only lines[0] is shown), hint?: string (replaces the reserved third
 *     line, or the BODY line of a value caption), mark?: 'next'|'tap'|'none'
 *     (SCRIPT section 18), button?: { id, label } (shown when the mark
 *     allows it; for 'tap' only after hint 2 offers it), term?: string,
 *     wallWork?: boolean (UI-17: the caption stands at the UPPER caption
 *     place, centre at eye level, so the wall target zone below it is free;
 *     the panel moves only when this flag changes) }
 * @param {{ scene?: object, name?: string, zone?: object, onPress?: Function }} [options]
 */
export function createCaption({
	scene,
	name = 'UI_Caption',
	zone = ZONES.caption,
	onPress,
} = {}) {
	const panel = makePanel(SIZES.caption, name, zone);
	const handle = baseHandle(panel, (p, c, fit) => {
		const D = p.degPx(1);
		const body = p.font('BODY');
		p.drawBackground();
		const marked = c.mark === 'next' || c.mark === 'tap';
		const blockL = D * MARGIN;
		const full = p.canvasW - 2 * D * MARGIN;
		// Lines 2-3 beside the button: measured against the ACTUAL button
		// width less a 1-degree gap (UI_RULES C.2a, J.10 ruling 9). A marked
		// caption whose button is not shown yet (a 'tap' before hint 2) is
		// measured against the planning width of 12.5 degrees.
		const buttonW = c.button ? captionButtonWidth(p, c.button) : D * PLAN_BUTTON_DEG;
		const short = full - buttonW - D;
		const pitch = D * 2.24;
		if (c.value) {
			const big = p.font('BIG');
			const bigTop = D * MARGIN;
			drawLine(p.ctx, c.value, blockL, baselineIn(bigTop, D * 3.9, big), big);
			fit.push(
				fitRecord(p, 'value', c.value, measureLine(p.ctx, c.value, big), full),
			);
			const top = bigTop + D * 3.9;
			const text = c.hint || c.lines[0];
			if (c.hint) hintMark(p, top, pitch);
			drawLine(p.ctx, text, blockL, baselineIn(top, pitch, body), body, {
				term: c.hint ? null : c.term,
				color: c.hint ? COLORS.dim : COLORS.text,
			});
			fit.push(
				fitRecord(
					p,
					c.hint ? 'hint' : 'line1',
					text,
					measureLine(p.ctx, text, body),
					marked ? short : full,
				),
			);
			if (marked && c.button)
				drawCaptionButton(
					p,
					c.button,
					top + pitch / 2 - D * 1.6,
					D * 3.2,
					onPress,
				);
			return;
		}
		const rows = c.lines.slice(0, 2);
		if (c.hint) rows[2] = c.hint;
		for (let i = 0; i < rows.length; i++) {
			if (!rows[i]) continue;
			const top = D * MARGIN + i * pitch;
			const isHint = i === 2;
			if (isHint) hintMark(p, top, pitch);
			drawLine(p.ctx, rows[i], blockL, baselineIn(top, pitch, body), body, {
				term: isHint ? null : c.term,
				color: isHint ? COLORS.dim : COLORS.text,
			});
			// A hint row replaces the reserved line 3: beside a DRAWN button it
			// has the short block; with no button drawn (a 'tap' caption before
			// its button, QA m-12) the whole width is free.
			const block = marked && i > 0 && (!isHint || c.button) ? short : full;
			fit.push(
				fitRecord(
					p,
					isHint ? 'hint' : `line${i + 1}`,
					rows[i],
					measureLine(p.ctx, rows[i], body, c.term),
					block,
				),
			);
		}
		if (marked && c.button)
			drawCaptionButton(p, c.button, D * MARGIN + pitch, 2 * pitch, onPress);
		// S1-04 hint 1: a drawn arrow at the edge of the caption that points
		// towards the target (angle in degrees: 0 right, 90 up).
		if (typeof c.arrow === 'number') {
			const s = D * 1.8;
			const cx = p.canvasW - D * MARGIN - s / 2;
			const cy = D * MARGIN + 2 * pitch + pitch / 2;
			drawArrow(p.ctx, cx, cy, s, c.arrow, Math.max(3, p.degPx(0.3)));
		}
	});
	// UI-17: a wall-work step's caption at the upper caption place.
	let wallWork = false;
	const setContent = handle.setContent;
	handle.setContent = (c) => {
		const want = !!(c && c.wallWork);
		if (want !== wallWork) {
			wallWork = want;
			placeOnShell(panel.mesh, want ? ZONES.captionWallWork : zone);
		}
		setContent(c);
	};
	handle.isWallWork = () => wallWork;
	if (scene) scene.add(panel.mesh);
	return handle;
}

function drawArrow(ctx, cx, cy, s, angleDeg, lw) {
	const a = (-angleDeg * Math.PI) / 180;
	ctx.save();
	ctx.translate(cx, cy);
	ctx.rotate(a);
	ctx.strokeStyle = COLORS.cyan;
	ctx.fillStyle = COLORS.cyan;
	ctx.lineWidth = lw;
	ctx.lineCap = 'round';
	ctx.beginPath();
	ctx.moveTo(-s / 2, 0);
	ctx.lineTo(s * 0.1, 0);
	ctx.stroke();
	ctx.beginPath();
	ctx.moveTo(s / 2, 0);
	ctx.lineTo(s * 0.05, -s * 0.3);
	ctx.lineTo(s * 0.05, s * 0.3);
	ctx.closePath();
	ctx.fill();
	ctx.restore();
}

/** A dimmed target (UI-80): a thin dashed outline (line >= 0.15 degree,
 *  dash and gap >= 0.5 degree); the caller draws the label dim. */
export function drawDimmedBox(p, x, y, w, h) {
	const ctx = p.ctx;
	ctx.save();
	ctx.setLineDash([p.degPx(0.55), p.degPx(0.55)]);
	ctx.strokeStyle = COLORS.dim;
	ctx.lineWidth = Math.max(2, p.degPx(0.15));
	roundRectPath(ctx, x, y, w, h, Math.min(12, h / 6));
	ctx.stroke();
	ctx.restore();
}

/** J.10 ruling 9: the planning width of a caption button (any page-turn
 *  word of up to 7 letters). */
const PLAN_BUTTON_DEG = 12.5;

/** Width of a caption button: its TITLE label plus padding, >= 8 degrees. */
function captionButtonWidth(p, button) {
	const D = p.degPx(1);
	const title = p.font('TITLE');
	return Math.max(D * BUTTON_MIN, measureLine(p.ctx, button.label, title) + 2 * D * BUTTON_PAD);
}

function drawCaptionButton(p, button, top, h, onPress) {
	const D = p.degPx(1);
	const title = p.font('TITLE');
	const w = captionButtonWidth(p, button);
	if (button.dimmed) {
		// UI-80 dimmed: a thin dashed outline, the label at the dim colour
		// (UI-32: still readable), and NOT a target (S3-05 before the quiet
		// has passed, the S2-04 followers).
		const x = p.canvasW - D * MARGIN - w;
		drawDimmedBox(p, x, top, w, h);
		drawLine(p.ctx, button.label, x + w / 2, baselineIn(top, h, title), title, { align: 'center', color: COLORS.dim });
		return;
	}
	p.drawButton({
		id: button.id,
		label: button.label,
		x: p.canvasW - D * MARGIN - w,
		y: top,
		w,
		h,
		font: title.css,
		primary: true,
		onClick: (controller) => onPress && onPress(button.id, controller),
	});
}

/**
 * Full reading panel, explain layout (C.2a "Explain", "Full panel with a
 * value", "System"). Content:
 *   { title?: string[] (1 or 2 TITLE lines), value?: string (BIG line in
 *     the title's place), body: string[] (up to 3 BODY lines; 2 with two
 *     title lines), hint?: string (the spare line above the buttons),
 *     buttons?: [{ id, label, side?: 'left'|'right' }], term?: string }
 */
export function createFullPanel({
	scene,
	name = 'UI_FullPanel',
	zone = ZONES.fullPanel,
	onPress,
} = {}) {
	const panel = makePanel(SIZES.full, name, zone);
	const handle = baseHandle(panel, (p, c, fit) => {
		const D = p.degPx(1);
		const body = p.font('BODY');
		const full = p.canvasW - 2 * D * MARGIN;
		const blockL = D * MARGIN;
		p.drawBackground();
		let top = D * MARGIN;
		if (c.value) {
			const big = p.font('BIG');
			drawLine(p.ctx, c.value, blockL, baselineIn(top, D * 3.9, big), big);
			fit.push(
				fitRecord(p, 'value', c.value, measureLine(p.ctx, c.value, big), full),
			);
			top += D * 3.9;
		} else if (c.title) {
			const title = p.font('TITLE');
			c.title.forEach((t, i) => {
				drawLine(
					p.ctx,
					t,
					p.canvasW / 2,
					baselineIn(top, D * 3.12, title),
					title,
					{ align: 'center' },
				);
				fit.push(
					fitRecord(p, `title${i + 1}`, t, measureLine(p.ctx, t, title), full),
				);
				top += D * 3.12;
			});
		}
		top += D * 0.6;
		const pitch = D * 2.24;
		(c.body || []).forEach((line, i) => {
			drawLine(p.ctx, line, blockL, baselineIn(top, pitch, body), body, {
				term: c.term,
			});
			fit.push(
				fitRecord(
					p,
					`body${i + 1}`,
					line,
					measureLine(p.ctx, line, body, c.term),
					full,
				),
			);
			top += pitch;
		});
		const rowTop = p.canvasH - D * (MARGIN + 4.5);
		if (c.hint) {
			const hTop = rowTop - D * 0.6 - pitch;
			hintMark(p, hTop, pitch);
			drawLine(p.ctx, c.hint, blockL, baselineIn(hTop, pitch, body), body, {
				color: COLORS.dim,
			});
			fit.push(
				fitRecord(p, 'hint', c.hint, measureLine(p.ctx, c.hint, body), full),
			);
		}
		drawButtonRow(p, c.buttons || [], rowTop, onPress, fit);
	});
	if (scene) scene.add(panel.mesh);
	return handle;
}

/**
 * The picture rectangle of a figure page, in canvas px (C.2a "Figure"):
 * 21.7 = 0.75 + picture + 0.6 + lines x 2.24 + [0.75 + 4.5] + 1. The
 * scene scripts compute a picture's scale (and its FOOT, UI-31) from it
 * BEFORE the page is shown, so the foot's numbers are the drawn ones.
 * @param {{ degPx(d: number): number, canvasW: number }} p the panel
 * @param {{ lines?: number, hasButtons?: boolean, widthDeg?: number }} o
 */
export function figurePictureRect(p, { lines = 0, hasButtons = false, widthDeg = 40 } = {}) {
	const D = p.degPx(1);
	const full = p.canvasW - 2 * D * MARGIN;
	const n = Math.min(2, lines);
	const picDeg = (hasButtons ? 14.1 : 19.35) - 2.24 * n;
	const picW = Math.min(D * Math.min(40, widthDeg || 40), full);
	return { x: (p.canvasW - picW) / 2, y: D * 0.75, w: picW, h: D * picDeg };
}

/** Height of the FOOT band of UI-31 (degrees). */
export const FOOT_DEG = 1.8;

/**
 * Figure page (C.2a "Figure", UI-31). Content:
 *   { picture: { key: string, widthDeg?: number (<= 40), draw(ctx, rect) },
 *     foot?: { scale: string (FOOT.fld.scale), mag: string (FOOT.fld.mag),
 *              barPx: number (scale bar length, canvas px, computed by the
 *              caller from the picture's projection) },
 *     lines: string[] (up to 2 BODY lines), buttons?: [...], term?: string }
 * Picture height: with a button row 9.6 degrees (2 lines) / 11.9 (1 line);
 * without: 14.9 / 17.1. The foot takes 1.8 degrees of it.
 */
export function createFigurePage({
	scene,
	name = 'UI_FigurePage',
	zone = ZONES.fullPanel,
	onPress,
} = {}) {
	const panel = makePanel(SIZES.full, name, zone);
	const handle = baseHandle(panel, (p, c, fit) => {
		const D = p.degPx(1);
		const body = p.font('BODY');
		const full = p.canvasW - 2 * D * MARGIN;
		p.drawBackground();
		const n = Math.min(2, (c.lines || []).length);
		const hasButtons = !!(c.buttons && c.buttons.length);
		const rect = figurePictureRect(p, {
			lines: n,
			hasButtons,
			widthDeg: c.picture.widthDeg,
		});
		const ctx = p.ctx;
		ctx.save();
		ctx.beginPath();
		ctx.rect(rect.x, rect.y, rect.w, rect.h);
		ctx.clip();
		drawPicture(p, c.picture, rect);
		ctx.restore();
		if (c.foot) drawFoot(p, rect, c.foot, fit);
		let top = rect.y + rect.h + D * 0.6;
		const pitch = D * 2.24;
		for (let i = 0; i < n; i++) {
			drawLine(
				ctx,
				c.lines[i],
				D * MARGIN,
				baselineIn(top, pitch, body),
				body,
				{ term: c.term },
			);
			fit.push(
				fitRecord(
					p,
					`line${i + 1}`,
					c.lines[i],
					measureLine(ctx, c.lines[i], body, c.term),
					full,
				),
			);
			top += pitch;
		}
		if (hasButtons)
			drawButtonRow(p, c.buttons, p.canvasH - D * (MARGIN + 4.5), onPress, fit);
	});
	if (scene) scene.add(panel.mesh);
	return handle;
}

/** The foot of UI-31: a band of 1.8 degrees at the bottom of the picture,
 *  opaque, with a drawn scale bar and its length, and the picture's own
 *  magnification at the right, both at STRIP size. */
function drawFoot(p, rect, foot, fit) {
	const D = p.degPx(1);
	const ctx = p.ctx;
	const strip = p.font('STRIP');
	const h = D * FOOT_DEG;
	const top = rect.y + rect.h - h;
	ctx.fillStyle = COLORS.ink;
	ctx.fillRect(rect.x, top, rect.w, h);
	const lw = Math.max(2, p.degPx(0.15));
	const x0 = rect.x + D * 0.5;
	const y = top + h / 2;
	ctx.strokeStyle = COLORS.text;
	ctx.lineWidth = lw;
	ctx.beginPath();
	ctx.moveTo(x0, y);
	ctx.lineTo(x0 + foot.barPx, y);
	ctx.moveTo(x0 + lw / 2, y - D * 0.35);
	ctx.lineTo(x0 + lw / 2, y + D * 0.35);
	ctx.moveTo(x0 + foot.barPx - lw / 2, y - D * 0.35);
	ctx.lineTo(x0 + foot.barPx - lw / 2, y + D * 0.35);
	ctx.stroke();
	const base = baselineIn(top, h, strip);
	const sw = drawLine(ctx, foot.scale, x0 + foot.barPx + D * 0.5, base, strip);
	const mw = drawLine(ctx, foot.mag, rect.x + rect.w - D * 0.5, base, strip, {
		align: 'right',
	});
	// UI-31: magnification <= 12 and scale value <= 8 characters, i.e. 20
	// characters at STRIP size: 20 x 0.55 em x 30.5 mm = 335.5 mm.
	const limit = (20 * 0.55 * strip.px) / FIT_SHARE;
	fit.push(fitRecord(p, 'foot', `${foot.scale} | ${foot.mag}`, sw + mw, limit));
}

/* ----------------------------------------------------------------------- */
/* Label strip (UI-52, C.2a budgets 8 and 9)                                */
/* ----------------------------------------------------------------------- */

/** Budget 8: the four values together <= 608.4 mm (676.0 mm x 0.9); in the
 *  TIGHT layout of J.10 ruling 1 (gaps 0.5 degree) <= 638.0 mm. */
const STRIP_ROW1_MM = 608.4;
const STRIP_ROW1_TIGHT_MM = 638.0;
const ICON_DEG = 1.5;
const ICON_GAP_DEG = 0.5;
const FIELD_GAP_DEG = 1;
const FIELD_GAP_TIGHT_DEG = 0.5;
/** QA m-17: the TIGHTEST layout, for a row over the tight limit: the gap
 *  between each icon and its value 0.25 degree (the four values gain 1
 *  degree). Text is never shortened to fit. */
const ICON_GAP_TIGHTEST_DEG = 0.25;
const STRIP_ICONS = ['lens', 'ruler', 'clock', 'cells'];

/**
 * Content: { values: [mag, scale, time, thin] (strings from STRIP.fld.*),
 *   note: string (one NOTE row) }.
 * report().row1Mm is the measured width of the four values together;
 * fieldRects (canvas px) are where a field outline (UI-52, 2 s) goes.
 */
export function createLabelStrip({
	scene,
	name = 'UI_LabelStrip',
	zone = ZONES.labelStrip,
} = {}) {
	const panel = makePanel(SIZES.strip, name, zone);
	const fieldRects = [];
	let row1Mm = 0;
	let tight = false;
	let layout = 'normal';
	/** The value block's 90 % per layout, mm (normal, tight, tightest). */
	const mmPerDeg = (panel.degPx(1) / panel.pxPerMetre) * 1000;
	const limits = {
		normal: STRIP_ROW1_MM,
		tight: STRIP_ROW1_TIGHT_MM,
		tightest: Math.round((STRIP_ROW1_TIGHT_MM + FIT_SHARE * 4 * (ICON_GAP_DEG - ICON_GAP_TIGHTEST_DEG) * mmPerDeg) * 10) / 10,
	};
	const handle = baseHandle(panel, (p, c, fit) => {
		const D = p.degPx(1);
		const strip = p.font('STRIP');
		const ctx = p.ctx;
		p.drawBackground();
		const rowH = D * 1.82;
		const top1 = (p.canvasH - 2 * rowH) / 2;
		const top2 = top1 + rowH;
		// UI_RULES J.10 ruling 1: measure row 1 first; over 608.4 mm the
		// gaps between the fields become 0.5 degree (the TIGHT layout).
		let measured = 0;
		for (let i = 0; i < 4; i++)
			measured += measureLine(ctx, (c.values && c.values[i]) || '', strip);
		const measuredMm = (measured / p.pxPerMetre) * 1000;
		tight = measuredMm > STRIP_ROW1_MM;
		layout = !tight ? 'normal' : measuredMm > STRIP_ROW1_TIGHT_MM ? 'tightest' : 'tight';
		const gap = tight ? FIELD_GAP_TIGHT_DEG : FIELD_GAP_DEG;
		const iconGap = layout === 'tightest' ? ICON_GAP_TIGHTEST_DEG : ICON_GAP_DEG;
		let x = D * MARGIN;
		let values = 0;
		fieldRects.length = 0;
		for (let i = 0; i < 4; i++) {
			const v = (c.values && c.values[i]) || '';
			const fx = x;
			drawIcon(
				ctx,
				STRIP_ICONS[i],
				x,
				top1 + (rowH - D * ICON_DEG) / 2,
				D * ICON_DEG,
				p.degPx(0.15),
			);
			x += D * (ICON_DEG + iconGap);
			const w = drawLine(ctx, v, x, baselineIn(top1, rowH, strip), strip);
			values += w;
			x += w;
			fieldRects.push({ x: fx, y: top1, w: x - fx, h: rowH });
			x += D * gap;
		}
		row1Mm = (values / p.pxPerMetre) * 1000;
		const limitMm = limits[layout];
		fit.push({
			id: 'row1',
			text: (c.values || []).join(' | '),
			mm: Math.round(row1Mm * 10) / 10,
			limitMm,
			layout,
			fits: row1Mm <= limitMm,
		});
		if (c.note) {
			drawLine(ctx, c.note, D * MARGIN, baselineIn(top2, rowH, strip), strip);
			fit.push(
				fitRecord(
					p,
					'note',
					c.note,
					measureLine(ctx, c.note, strip),
					p.canvasW - 2 * D * MARGIN,
				),
			);
		}
	});
	const report = handle.report;
	handle.report = () => ({
		...report(),
		row1Mm: Math.round(row1Mm * 10) / 10,
		row1Layout: layout,
		fieldRects: fieldRects.slice(),
	});
	/** Width of a row-1 combination in mm, measured with the bundled font
	 *  (for `audit:strip-fit`, UI-52 / J.9 ruling 4). */
	/** The 90 % limits of the value block per layout, mm (for the audit:
	 *  a row fits if it is within the limit of the layout it gets). */
	handle.row1Limits = limits;
	handle.measureRow1 = (values) => {
		const strip = panel.font('STRIP');
		let w = 0;
		for (const v of values) w += measureLine(panel.ctx, v, strip);
		return Math.round((w / panel.pxPerMetre) * 10000) / 10;
	};
	if (scene) scene.add(panel.mesh);
	return handle;
}

/** The four drawn icons of the strip (no glyphs, UI-37), line width >= 0.15
 *  degree (UI-80). */
export function drawIcon(ctx, kind, x, y, s, lw) {
	ctx.save();
	ctx.strokeStyle = COLORS.cyan;
	ctx.fillStyle = COLORS.cyan;
	ctx.lineWidth = lw;
	ctx.lineCap = 'round';
	ctx.beginPath();
	if (kind === 'lens') {
		ctx.arc(x + s * 0.4, y + s * 0.4, s * 0.28, 0, Math.PI * 2);
		ctx.moveTo(x + s * 0.6, y + s * 0.6);
		ctx.lineTo(x + s * 0.92, y + s * 0.92);
		ctx.stroke();
	} else if (kind === 'ruler') {
		ctx.rect(x + s * 0.05, y + s * 0.32, s * 0.9, s * 0.36);
		for (let i = 1; i < 4; i++) {
			ctx.moveTo(x + s * (0.05 + 0.225 * i), y + s * 0.32);
			ctx.lineTo(x + s * (0.05 + 0.225 * i), y + s * (i === 2 ? 0.55 : 0.47));
		}
		ctx.stroke();
	} else if (kind === 'clock') {
		ctx.arc(x + s / 2, y + s / 2, s * 0.42, 0, Math.PI * 2);
		ctx.moveTo(x + s / 2, y + s / 2);
		ctx.lineTo(x + s / 2, y + s * 0.22);
		ctx.moveTo(x + s / 2, y + s / 2);
		ctx.lineTo(x + s * 0.72, y + s / 2);
		ctx.stroke();
	} else {
		for (const [cx, cy] of [
			[0.3, 0.35],
			[0.7, 0.35],
			[0.5, 0.72],
		]) {
			ctx.moveTo(x + s * cx + s * 0.18, y + s * cy);
			ctx.arc(x + s * cx, y + s * cy, s * 0.18, 0, Math.PI * 2);
		}
		ctx.stroke();
	}
	ctx.restore();
}

/* ----------------------------------------------------------------------- */
/* Control bar (UI-50, C.2a budget 10)                                     */
/* ----------------------------------------------------------------------- */

/** Targets left to right in degrees of yaw (UI-50: 12 / 16.5 / 16.5 with
 *  gaps of 1.5; the bar spans -24 to +24). The icon stands at the outer end. */
const BAR_TARGETS = [
	{ id: 'menu', from: -24, to: -12, icon: 'list', iconSide: 'left' },
	{ id: 'calm', from: -10.5, to: 6, icon: 'pause', iconSide: 'left' },
	{ id: 'skip', from: 7.5, to: 24, icon: 'skip', iconSide: 'right' },
];
const BAR_ICON_DEG = 2.5;
/** Padding at the icon end of a bar target (C.2a budget 10). */
const BAR_PAD_DEG = 0.75;
/** Padding at the free end of the word (T-005 2B): 0.35 degree, so that
 *  «Алгасах» (216.2 mm measured) fits the 90 % share of the skip plate,
 *  which is 16.0 degrees wide at its top edge (J.10 ruling 3), without a
 *  change of the string, the class or the icon. The rim (0.15 degree) and
 *  this gap still separate the word from the plate edge. */
const BAR_END_PAD_DEG = 0.35;

/**
 * Content: { words: { menu, calm, skip } } (BAR.btn.1-3). The states of
 * UI-80 (hover, pressed, chosen, dimmed, the armed skip of UI-56) are
 * geometry on the targets (targetRectMetres), never a redraw.
 */
export function createControlBar({
	scene,
	name = 'UI_ControlBar',
	zone = ZONES.controlBar,
	onPress,
} = {}) {
	const panel = makePanel(SIZES.bar, name, zone);
	const handle = baseHandle(panel, (p, c, fit) => {
		const ctx = p.ctx;
		const title = p.font('TITLE');
		const D = p.degPx(1);
		// Target edges on the flat bar: x = d tan(yaw), so each target keeps
		// its angle seen from E.
		const toX = (yaw) =>
			p.canvasW / 2 +
			p.distance * Math.tan((yaw * Math.PI) / 180) * p.pxPerMetre;
		const lw = Math.max(2, p.degPx(0.15));
		for (const t of BAR_TARGETS) {
			// The rim is drawn inside the bar (the outer ends of +-24 degrees
			// lie 1.6 mm beyond the 1.11 m quad of UI-38).
			const x0 = Math.max(lw / 2, toX(t.from));
			const x1 = Math.min(p.canvasW - lw / 2, toX(t.to));
			const w = x1 - x0;
			const word = c.words[t.id];
			roundRectPath(ctx, x0, lw / 2, w, p.canvasH - lw, D * 0.5);
			ctx.fillStyle = COLORS.ink;
			ctx.fill();
			ctx.strokeStyle = COLORS.cyan;
			ctx.lineWidth = lw;
			ctx.stroke();
			fit.push(
				drawBarLabel(
					ctx,
					{ x: x0, w, h: p.canvasH, iconSide: t.iconSide },
					t.icon,
					word,
					title,
					D,
					p.pxPerMetre,
				),
			);
			p.addTarget({
				id: t.id,
				x: x0,
				y: 0,
				w,
				h: p.canvasH,
				onClick: (controller) => onPress && onPress(t.id, controller),
			});
		}
	});
	if (scene) scene.add(panel.mesh);
	return handle;
}

/** Icon and word of one bar target inside { x, w, h } (canvas px, square
 *  px with D px per degree). Returns its fit record (C.2a budget 10).
 *  `m` (route V, UI_RULES V.6): smaller icon and paddings of the calmer bar. */
function drawBarLabel(ctx, rect, icon, word, title, D, pxPerMetre, m = BAR_METRICS) {
	const iconS = D * m.icon;
	const iy = (rect.h - iconS) / 2;
	const ix =
		rect.iconSide === 'left'
			? rect.x + D * m.pad
			: rect.x + rect.w - D * m.pad - iconS;
	drawBarIcon(ctx, icon, ix, iy, iconS, Math.max(2, D * 0.2));
	const base = baselineIn(0, rect.h, title);
	const room = rect.w - D * (m.pad + m.endPad) - iconS - D * m.gap;
	if (rect.iconSide === 'left')
		drawLine(ctx, word, ix + iconS + D * m.gap, base, title);
	else drawLine(ctx, word, ix - D * m.gap, base, title, { align: 'right' });
	const k = 1000 / pxPerMetre;
	const width = measureLine(ctx, word, title);
	return {
		id: word,
		text: word,
		mm: Math.round(width * k * 10) / 10,
		limitMm: Math.round(room * FIT_SHARE * k * 10) / 10,
		fits: width <= room * FIT_SHARE,
	};
}

/** Bar label metrics in degrees: the standard bar (UI-50, C.2a budget 10)
 *  and the calmer route V bar (UI_RULES V.6: icon 2.0, paddings 0.6 / 0.3,
 *  gap 0.4). */
const BAR_METRICS = Object.freeze({ icon: BAR_ICON_DEG, pad: BAR_PAD_DEG, endPad: BAR_END_PAD_DEG, gap: 0.5 });
export const BAR_METRICS_CALM = Object.freeze({ icon: 2.0, pad: 0.6, endPad: 0.3, gap: 0.4 });

/**
 * The label drawer for src/core/control-bar.js (`drawLabels(ctx, layout)`;
 * its contract: a 1280 x 128 canvas over the whole bar quad, transparent,
 * each word at TITLE size with its icon at `iconSide`, in Panel Text). The
 * bar quad is 2 d tan 24 degrees wide and 4.5 degrees high at d = 1.25 m,
 * so its texels are not square: the vertical axis is scaled here so that
 * letters keep their shape. Call after `fontReady` (UI-36).
 * @param {{ menu: string, calm: string, skip: string }} words BAR.btn.1-3
 * @param {{ widthM?: number, heightM?: number, distance?: number }} [quad]
 * @param {{ theme?: 'dark'|'light', calm?: boolean }} [opts] route V: the
 *   light theme's ink words and the calmer bar's metrics
 * @returns {(ctx: CanvasRenderingContext2D, layout: object) => object[]} fit records
 */
export function createBarLabelDrawer(words, quad = {}, opts = {}) {
	const distance = quad.distance || SHELL_RADIUS;
	const widthM = quad.widthM || 2 * distance * Math.tan((24 * Math.PI) / 180);
	const heightM = quad.heightM || degToMetres(4.5, distance);
	const icons = { menu: 'list', calm: 'pause', skip: 'skip' };
	const metrics = opts.calm ? BAR_METRICS_CALM : BAR_METRICS;
	const theme = opts.theme || 'dark';
	return (ctx, layout) => withPalette(theme, () => {
		const pxPerMetre = layout.width / widthM;
		const sy = layout.height / heightM / pxPerMetre;
		const surface = { pxPerMetre, distance };
		const title = classFont('TITLE', surface);
		const D = degToMetres(1, distance) * pxPerMetre;
		const h = layout.height / sy;
		const fit = [];
		ctx.save();
		ctx.scale(1, sy);
		for (const t of layout.targets) {
			fit.push(
				drawBarLabel(
					ctx,
					{ x: t.x, w: t.w, h, iconSide: t.iconSide },
					icons[t.id],
					words[t.id],
					title,
					D,
					pxPerMetre,
					metrics,
				),
			);
		}
		ctx.restore();
		return fit;
	});
}

function drawBarIcon(ctx, kind, x, y, s, lw) {
	ctx.save();
	ctx.strokeStyle = COLORS.text;
	ctx.fillStyle = COLORS.text;
	ctx.lineWidth = lw;
	ctx.lineCap = 'round';
	if (kind === 'list') {
		ctx.beginPath();
		for (const f of [0.28, 0.5, 0.72]) {
			ctx.moveTo(x + s * 0.18, y + s * f);
			ctx.lineTo(x + s * 0.82, y + s * f);
		}
		ctx.stroke();
	} else if (kind === 'pause') {
		ctx.fillRect(x + s * 0.24, y + s * 0.18, s * 0.17, s * 0.64);
		ctx.fillRect(x + s * 0.59, y + s * 0.18, s * 0.17, s * 0.64);
	} else {
		ctx.beginPath();
		ctx.moveTo(x + s * 0.2, y + s * 0.2);
		ctx.lineTo(x + s * 0.62, y + s * 0.5);
		ctx.lineTo(x + s * 0.2, y + s * 0.8);
		ctx.closePath();
		ctx.fill();
		ctx.fillRect(x + s * 0.66, y + s * 0.2, s * 0.14, s * 0.6);
	}
	ctx.restore();
}
