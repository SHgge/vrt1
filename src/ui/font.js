/**
 * @file The lesson's one bundled font (owner: lesson-designer; UI_RULES UI-36,
 * BACKLOG H-02).
 *
 * Inter 4.1 (SIL Open Font License 1.1; licence row docs/art/ASSETS.md,
 * licence text src/ui/fonts/Inter-OFL.txt), weights 500 and 700, bundled
 * as two woff2 files that webpack emits as assets (no network beyond the
 * page's own server). Loading starts when this module is first imported.
 * Both files are SUBSETS (D-027; OFL 1.1 allows modification, no Reserved
 * Font Name is declared): 264 code points (Basic Latin, Latin-1 punctuation,
 * Cyrillic incl. Өө Үү, dashes, quotes, arrows, × − ≈ ≤ ≥ №), advance
 * widths identical to the full faces, so the metrics below stay true. The
 * exact pyftsubset command is in docs/agent/tasks/T-007-api-render.md
 * section 4.2 item 6; re-run it when SCRIPT gains a character outside the
 * set (that character would otherwise render in the fallback).
 *
 * Contract (UI-36): no canvas text is drawn before `fontReady` has settled.
 * If the font cannot be loaded or confirmed, the text falls back to the
 * system sans-serif, and that is NEVER silent: a `[PAGE_ERROR]` line is
 * logged (the shot and audit tools fail on it) and `fontStatus().ok` is
 * false.
 *
 * Measured metrics (fontTools and this module's measureFontMetrics, 2026-12-03):
 * capital height 0.728 em, x-height 0.546 em, digit height 0.737 em (with
 * overshoot); mean advance over the SCRIPT rows 0.545 em at 500, 0.558 at 700.
 */

/** The family name canvases use. Not "Inter": a font installed on the
 *  device must never stand in for the bundled file. */
export const FONT_FAMILY = 'LessonSans';
/** Stack for ctx.font: the bundled family, then the system sans-serif
 *  (reached only when the bundled font failed, which is logged). */
export const FONT_STACK = `${FONT_FAMILY}, sans-serif`;
/** The two weights of UI-36. */
export const WEIGHT_TEXT = 500;
export const WEIGHT_BOLD = 700;

const FILES = {
	[WEIGHT_TEXT]: new URL('./fonts/Inter-Medium.subset.woff2', import.meta.url),
	[WEIGHT_BOLD]: new URL('./fonts/Inter-Bold.subset.woff2', import.meta.url),
};

/** The licence travels with the fonts (OFL 1.1 condition 2): webpack emits
 *  it beside them; the page never downloads it. */
export const FONT_LICENCE_URL = new URL(
	'./fonts/Inter-OFL.txt',
	import.meta.url,
);

/** Characters whose glyphs must come from the bundled file (UI-36, C.4):
 *  the test pairs, the marked letters and the signs of UI-37 that system
 *  fonts render differently. */
const PROBE = 'ӨөҮүОоУуЁёЙйЩщ0123456789×=«»—–';

const status = {
	ok: false,
	settled: false,
	family: FONT_FAMILY,
	file: 'Inter 4.1 (OFL)',
	licence: FONT_LICENCE_URL.href,
	weights: [],
	error: null,
	ms: 0,
};

function logFailure(message) {
	status.error = message;
	console.error(
		`[PAGE_ERROR] font: ${message} - text falls back to the system sans-serif (UI-36)`,
	);
}

/** Width of the probe string in one font, measured on a scratch canvas. */
function probeWidth(ctx, font) {
	ctx.font = font;
	return ctx.measureText(PROBE).width;
}

async function load() {
	const started = performance.now();
	if (typeof FontFace === 'undefined' || !document.fonts) {
		logFailure('the FontFace API is missing');
		return status;
	}
	try {
		const faces = Object.keys(FILES).map(
			(weight) =>
				new FontFace(
					FONT_FAMILY,
					`url(${FILES[weight].href}) format('woff2')`,
					{
						weight: String(weight),
						style: 'normal',
						display: 'block',
					},
				),
		);
		await Promise.all(faces.map((f) => f.load()));
		for (const f of faces) document.fonts.add(f);
		// Confirm: the browser reports the face as available for the
		// probe characters, AND the probe is drawn with a different width
		// than the system fallback (a face that loaded but maps nothing
		// would pass the first test only).
		const canvas = document.createElement('canvas');
		const ctx = canvas.getContext('2d');
		const fallback = probeWidth(ctx, '500 100px sans-serif');
		for (const weight of Object.keys(FILES)) {
			const font = `${weight} 100px ${FONT_FAMILY}`;
			if (!document.fonts.check(font, PROBE)) {
				logFailure(`document.fonts.check failed for weight ${weight}`);
				return status;
			}
			const own = probeWidth(ctx, `${font}, sans-serif`);
			if (Math.abs(own - fallback) < 0.5) {
				logFailure(
					`weight ${weight} measures like the fallback (${own.toFixed(1)} px)`,
				);
				return status;
			}
			status.weights.push(Number(weight));
		}
		status.ok = true;
	} catch (err) {
		logFailure(`could not load (${err && err.message ? err.message : err})`);
	} finally {
		status.ms = Math.round(performance.now() - started);
		status.settled = true;
	}
	return status;
}

/** Settles (never rejects) once the font is loaded and confirmed, or has
 *  failed loudly. Await it before the first canvas draw. */
export const fontReady = load();

/** A copy of the load state: { ok, settled, family, weights, error, ms }. */
export function fontStatus() {
	return { ...status, weights: status.weights.slice() };
}

/**
 * The CSS font string for a canvas.
 * @param {number} px font size (the em) in canvas pixels
 * @param {number} [weight] 500 or 700
 */
export function fontCss(px, weight = WEIGHT_TEXT) {
	return `${weight} ${px.toFixed(2)}px ${FONT_STACK}`;
}

/**
 * Metrics of the bundled font as the browser draws it (for `audit:font-metrics`,
 * UI-36, and the dev scene's report): heights from the ink of the glyphs,
 * advances from measureText (kerning included), all in em.
 * @param {string[]} [sample] strings whose mean advance is measured
 * @param {number} [weight]
 */
export function measureFontMetrics(sample = [], weight = WEIGHT_TEXT) {
	const px = 200;
	const ctx = document.createElement('canvas').getContext('2d');
	ctx.font = fontCss(px, weight);
	const height = (s) => {
		const m = ctx.measureText(s);
		return (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / px;
	};
	let chars = 0;
	let width = 0;
	for (const s of sample) {
		chars += s.length;
		width += ctx.measureText(s).width;
	}
	return {
		weight,
		xHeight: round3(height('x')),
		capHeight: round3(height('H')),
		cyrCapHeight: round3(height('Н')),
		cyrXHeight: round3(height('н')),
		digitHeight: round3(height('0')),
		meanAdvance: chars ? round3(width / chars / px) : null,
		sampleChars: chars,
		digitAdvance: round3(ctx.measureText('0123456789').width / 10 / px),
	};
}

function round3(x) {
	return Math.round(x * 1000) / 1000;
}
