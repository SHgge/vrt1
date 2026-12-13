/**
 * @file Text classes, the UI shell and canvas text drawing (owner:
 * lesson-designer; UI_RULES C.1, C.2a, C.3, C.6, UI-30, UI-35, UI-47).
 *
 * Every size is a visual ANGLE seen from the design eye E (UI_RULES
 * "Definitions"); millimetres and canvas pixels follow from it. Lines are
 * broken by SCRIPT, never here (UI-35): every draw call takes a list of
 * lines. Nothing in this file allocates per frame; it runs only when a
 * canvas is redrawn (UI-39).
 */
import {
	EYE_Y,
	SHELL_RADIUS as LAYOUT_SHELL_RADIUS,
	placeOnShell as layoutPlaceOnShell,
} from '../core/layout.js';
import { WEIGHT_BOLD, WEIGHT_TEXT, fontCss } from './font.js';

/** Radius of the UI shell round E: src/core/layout.js is the one source
 *  (UI_RULES J.10 ruling 6); re-exported for the src/ui modules. */
export const SHELL_RADIUS = LAYOUT_SHELL_RADIUS;
/** Design eye E in the seat frame (UI-02): from src/core/layout.js. */
export const EYE_HEIGHT = EYE_Y;

/** The five text classes of UI-30, in degrees of em. */
export const CLASS_DEG = Object.freeze({
	BIG: 3.0,
	TITLE: 2.4,
	BODY: 1.6,
	STRIP: 1.4,
	SMALL: 1.2,
});
/** The fail branch of DC-UI-01 (UI_RULES J.9 ruling 1): every class one step up. */
export const CLASS_DEG_STEP_UP = Object.freeze({
	BIG: 3.2,
	TITLE: 2.6,
	BODY: 1.8,
	STRIP: 1.6,
	SMALL: 1.4,
});
/** Weight per class (UI-36: 500 and 700 only; RU-04: >= 500). BIG, TITLE
 *  (titles, control names, one-word answers) and SMALL (digits and
 *  capitals only, where the bar of Ө and the stem of Ү are thinnest) are
 *  700; BODY and STRIP 500, with a new term in 700 (UI-47). */
export const CLASS_WEIGHT = Object.freeze({
	BIG: WEIGHT_BOLD,
	TITLE: WEIGHT_BOLD,
	BODY: WEIGHT_TEXT,
	STRIP: WEIGHT_TEXT,
	SMALL: WEIGHT_BOLD,
});
/** Line pitch in em (UI-35: BODY 1.4, TITLE 1.3; BIG 3.9 / 3.0 = 1.3 and the
 *  strip's rows 1.82 / 1.4 = 1.3 from C.2a). */
export const LINE_PITCH_EM = Object.freeze({
	BIG: 1.3,
	TITLE: 1.3,
	BODY: 1.4,
	STRIP: 1.3,
	SMALL: 1.3,
});
/** Capital height of the bundled font in em (font.js, measured): used to
 *  centre a line's capitals in its pitch. */
const CAP_EM = 0.728;

/** Colours (ART_BIBLE palette rows "Panel Ink", "Panel Raised", "Panel
 *  Text", "Panel Text Dim", "UI Cyan"). Panel Text is #F2EFE6 in the art
 *  bible; its red channel 242 is over the 240 of UI-32, so it is drawn at
 *  #F0EDE4 here (reported to the art owner). Contrast on Panel Ink: text
 *  15.0:1, dim text 9.6:1, cyan 10.3:1; text on Panel Raised 12.2:1 (WCAG formula). */
const DARK = Object.freeze({
	ink: '#141a21',
	raised: '#232b34',
	text: '#f0ede4',
	dim: '#b9c1c9',
	cyan: '#62d6e8',
	/** Route V panel style keys (UI_RULES V.6); in the dark theme they
	 *  repeat the dark palette so a dark panel draws as before. */
	accent: '#62d6e8',
	onAccent: '#141a21',
	border: null,
	well: '#232b34',
});

/**
 * The LIGHT panel theme of route V (UI_RULES V.6 "panel style", D-043;
 * owner request 2026-12-09): a warm-white card in the Powder room, dark
 * ink text, one deep-teal accent. WCAG contrast (computed): text on the
 * card 12.3:1, dim text 7.1:1, the accent (outlines, icons, marks) 7.3:1,
 * the label on a primary (accent-filled) button 7.7:1; every channel
 * <= 240 (UI-32). `cyan` is the accent here, so every outline, icon and
 * mark that the dark theme draws in UI Cyan is teal on the light card.
 * Pictures keep the DARK palette inside a dark picture well (`well`).
 */
const LIGHT = Object.freeze({
	// V4 "Lagoon" (D-054 (4), V4-DESIGN-SPEC 4.3; WCAG formula, computed):
	// warm-white card #E4E0D8, ink 11.8:1 on it, dim ink 7.5:1; `cyan` is
	// Accent Deep (rims, outlines, icons, marks: 4.5:1, never text); the
	// primary pill is Lagoon Cyan (`accent`) with ink on it (8.5:1) and an
	// Accent Deep rim; Mint (+ its deep rim) ONLY for learning, rescue and
	// health moments (bio: never a disease step or a progress node).
	ink: '#e4e0d8',
	raised: '#efece5',
	text: '#1b2530',
	dim: '#3a4450',
	cyan: '#0e6e7a',
	accent: '#5fcfe0',
	onAccent: '#1b2530',
	border: '#c2b9aa',
	well: '#232b34',
	mint: '#57c79b',
	mintDeep: '#1f7a5c',
});
export const PALETTES = Object.freeze({ dark: DARK, light: LIGHT });

/** The palette in force for the drawing in progress. NOT frozen: a panel
 *  of the light theme applies LIGHT around its own (synchronous) redraw
 *  (`withPalette`) and restores it after; outside a draw it is DARK. */
export const COLORS = { ...DARK };

let panelTheme = 'dark';
/** Theme of the panels built FROM NOW ON ('dark' | 'light'); route V sets
 *  'light' before its stage builds (src/scenes/stage.js). */
export function setPanelTheme(name) {
	panelTheme = name === 'light' ? 'light' : 'dark';
}
export function getPanelTheme() {
	return panelTheme;
}

/** Runs `fn` with the palette of `theme` in COLORS; restores it after. */
export function withPalette(theme, fn) {
	const want = PALETTES[theme] || DARK;
	if (COLORS.ink === want.ink && COLORS.text === want.text) return fn();
	const prev = { ...COLORS };
	Object.assign(COLORS, want);
	try {
		return fn();
	} finally {
		Object.assign(COLORS, prev);
	}
}

/**
 * Panel style of the light theme (UI_RULES V.6): ONE corner radius, one
 * border, one padding, in degrees (canvas px follow from the panel).
 */
export const PANEL_STYLE = Object.freeze({
	radiusDeg: 1.2,
	borderDeg: 0.1,
	padDeg: 1.0,
	buttonRadiusDeg: 0.6,
	/** Secondary button rim and hover / pressed outline line. */
	rimDeg: 0.15,
	wellRadiusDeg: 0.5,
});

let ladder = CLASS_DEG;

/** Chooses the size ladder: 'base' (UI-30) or 'up' (DC-UI-01 fail branch). */
export function setSizeLadder(name) {
	ladder = name === 'up' ? CLASS_DEG_STEP_UP : CLASS_DEG;
}

/** Degrees of em of a class in the ladder in force. */
export function classDeg(cls) {
	const deg = ladder[cls];
	if (deg === undefined) throw new Error(`text: no class ${cls}`);
	return deg;
}

/** Height (or width) in metres of a visual angle at a distance: 2 d tan(a/2). */
export function degToMetres(deg, distance = SHELL_RADIUS) {
	return 2 * distance * Math.tan((deg * Math.PI) / 360);
}

/** Linear size of one degree at the centre of a panel (C.2a: 21.82 mm at 1.25 m). */
export function metresPerDeg(distance = SHELL_RADIUS) {
	return degToMetres(1, distance);
}

/**
 * Places a flat panel on a shell round E and turns its +Z (front) to E,
 * through src/core/layout.js `placeOnShell` (the one placement of UI_RULES
 * J.10 ruling 6). Yaw: positive to the right of seat-forward; elevation:
 * negative below the eye line (UI_RULES "Definitions").
 * @param {import('three').Object3D} obj
 * @param {{ yaw?: number, elevation?: number, radius?: number }} where
 */
export function placeOnShell(
	obj,
	{ yaw = 0, elevation = 0, radius = SHELL_RADIUS },
) {
	layoutPlaceOnShell(obj, yaw, elevation, radius);
	obj.userData.shell = { yaw, elevation, radius };
}

/**
 * Font and pitch of a text class on one panel, in that panel's canvas px.
 * @param {string} cls BIG | TITLE | BODY | STRIP | SMALL
 * @param {{ pxPerMetre: number, distance: number }} surface
 * @param {number} [weight] defaults to the class weight
 */
export function classFont(cls, surface, weight) {
	const em = degToMetres(classDeg(cls), surface.distance) * surface.pxPerMetre;
	const w = weight || CLASS_WEIGHT[cls];
	return {
		cls,
		px: em,
		weight: w,
		css: fontCss(em, w),
		boldCss: fontCss(em, WEIGHT_BOLD),
		pitch: em * LINE_PITCH_EM[cls],
		cap: em * CAP_EM,
	};
}

/** Baseline that centres the capitals of a line in a box from top to top + h. */
export function baselineIn(top, h, font) {
	return top + h / 2 + font.cap / 2;
}

/**
 * Draws one line. A new term (UI-47) is drawn in weight 700 where it first
 * occurs in the line; the rest in the class weight. Alignment 'left',
 * 'center' or 'right' applies to the whole line.
 * @returns {number} the drawn width in canvas px
 */
export function drawLine(ctx, text, x, baseline, font, options = {}) {
	const { color = COLORS.text, align = 'left', term = null } = options;
	ctx.fillStyle = color;
	ctx.textBaseline = 'alphabetic';
	ctx.textAlign = 'left';
	const span = termSpan(text, term);
	if (!span) {
		ctx.font = font.css;
		const w = ctx.measureText(text).width;
		ctx.fillText(text, startX(x, w, align), baseline);
		return w;
	}
	const { at, len } = span;
	const parts = [
		[text.slice(0, at), font.css],
		[text.slice(at, at + len), font.boldCss],
		[text.slice(at + len), font.css],
	];
	let w = 0;
	for (const [s, css] of parts) {
		ctx.font = css;
		w += ctx.measureText(s).width;
	}
	let cx = startX(x, w, align);
	for (const [s, css] of parts) {
		if (!s) continue;
		ctx.font = css;
		ctx.fillText(s, cx, baseline);
		cx += ctx.measureText(s).width;
	}
	return w;
}

function startX(x, w, align) {
	if (align === 'center') return x - w / 2;
	if (align === 'right') return x - w;
	return x;
}

/** Width of a line in a font, in canvas px (the term in 700 if given). */
export function measureLine(ctx, text, font, term = null) {
	const span = termSpan(text, term);
	if (!span) {
		ctx.font = font.css;
		return ctx.measureText(text).width;
	}
	const { at, len } = span;
	ctx.font = font.css;
	let w = ctx.measureText(text.slice(0, at) + text.slice(at + len)).width;
	ctx.font = font.boldCss;
	w += ctx.measureText(text.slice(at, at + len)).width;
	return w;
}

/** Rounded rectangle path (no fill, no stroke). */
export function roundRectPath(ctx, x, y, w, h, r) {
	ctx.beginPath();
	ctx.moveTo(x + r, y);
	ctx.lineTo(x + w - r, y);
	ctx.quadraticCurveTo(x + w, y, x + w, y + r);
	ctx.lineTo(x + w, y + h - r);
	ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
	ctx.lineTo(x + r, y + h);
	ctx.quadraticCurveTo(x, y + h, x, y + h - r);
	ctx.lineTo(x, y + r);
	ctx.quadraticCurveTo(x, y, x + r, y);
	ctx.closePath();
}

/**
 * Where a new term stands in a line: { at, len } or null (T-006, bio
 * preflight P-9). Case-blind (a term written in lowercase in SCRIPT's gloss
 * may open the sentence). Word by word, a line word matches a term word
 * when it STARTS with it, so a case ending is bolded with its word
 * («шигдээсийг» for «шигдээс»); a stem change is not found («хэсгүүд» for
 * «хэсэг»). A term that SCRIPT breaks across two lines is found in both:
 * the line's END holds the term's first words, or its START its last.
 */
function termSpan(text, term) {
	if (!term) return null;
	const t = text.toLowerCase();
	const exact = t.indexOf(term.toLowerCase());
	if (exact >= 0) return { at: exact, len: term.length };
	const tw = term.toLowerCase().split(' ');
	const words = [];
	const re = /\S+/g;
	let m;
	while ((m = re.exec(t))) words.push({ at: m.index, w: m[0] });
	const strip = (w) => w.replace(/[.,:;!?]+$/, '');
	const hit = (lw, k) => strip(lw.w).startsWith(tw[k]);
	const span = (i, n) => {
		const last = words[i + n - 1];
		return { at: words[i].at, len: last.at + strip(last.w).length - words[i].at };
	};
	for (let i = 0; i + tw.length <= words.length; i++) {
		let ok = true;
		for (let k = 0; k < tw.length && ok; k++) ok = hit(words[i + k], k);
		if (ok) return span(i, tw.length);
	}
	for (let n = tw.length - 1; n >= 1; n--) {
		const i = words.length - n;
		if (i >= 0) {
			let ok = true;
			for (let k = 0; k < n && ok; k++) ok = hit(words[i + k], k);
			if (ok) return span(i, n);
		}
		if (n <= words.length) {
			let ok = true;
			for (let k = 0; k < n && ok; k++) ok = hit(words[k], tw.length - n + k);
			if (ok) return span(0, n);
		}
	}
	return null;
}
