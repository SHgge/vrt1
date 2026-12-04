/**
 * @file The pages of Scenes 4 and 5 as content objects for the stage's
 * layouts (owner: lesson-designer; T-006 step 1b; the same rules as
 * src/ui/story-pages.js: lines from SCRIPT only, pictures from
 * src/ui/story-pictures.js, computed values from strip-values).
 *
 * Layout notes (for QA and the biomedical review):
 *   - S4-07.pan.2 and .pan.3 have 3 lines: the cut and the map are figure
 *     pages WITHOUT lines ("next"), each followed by its explain page.
 *   - S5-02 and S5-03: the feedback REPLACES the question lines (UI-82);
 *     the page then needs a press: S5-02 goes on with a full page of the
 *     life message and "more" / "next"; S5-03 shows its 3-line feedback
 *     in the card layout (budget 5: 3 + 2 label lines) with "next".
 *   - S5-04 page 1 has three callouts (S5-04.call.1-3), one more than
 *     UI-31's two plates: the rows of the log picture are its labels.
 */
import { BUTTONS, cardPage, full, fullLines, heartLegend, heartWallFigure, questionPage, recapPage } from './story-pages.js';
import { FOOT_DEG, figurePictureRect } from './layouts.js';
import { META, STRINGS, fill, lines } from '../lesson/strings.js';
import { bodyEntryPicture, logPicture, otherPlacesPicture, riskPicture, stentCutPicture, storyCardPicture, strutInsetPicture } from './story-pictures.js';
import { emergencyValues } from '../lesson/emergency.js';
import { figureFoot } from '../scenes/strip-values.js';

const { NEXT, CONTINUE, SAVE } = BUTTONS;
const FINISH = { id: 'finish', label: STRINGS['NAV.btn.4'], side: 'left' };
const MORE = { id: 'more', label: STRINGS['S3-07.btn.1'], side: 'left' };
const termOf = (id) => (META[id] && META[id].newTerm) || undefined;

/* ---- Scene 4 ----------------------------------------------------------- */

/** S4-01 first-use page: its BIG line is the screen picture's own
 *  magnification (bio preflight P-1: «Өсгөлт {PMAG}× орчим»). */
export function anglePage(pmag) {
	const l = fill('S4-01.pan.1', { PMAG: pmag });
	return { kind: 'full', content: { value: l[0], body: l.slice(1), term: termOf('S4-01.pan.1'), buttons: [NEXT] } };
}

export const P4A_CARDS = Object.freeze([
	{ id: 'p4a-1', row: 'S4-02.card.1', place: 'chest' },
	{ id: 'p4a-2', row: 'S4-02.card.2', place: 'neck' },
	{ id: 'p4a-3', row: 'S4-02.card.3', place: 'wrist' },
]);

export function p4aPage(chosen = null, buttons) {
	return cardPage(
		chosen ? ['PRED.fbr.1'] : ['S4-02.pan.2'],
		P4A_CARDS.map((c) => ({ ...c, picture: bodyEntryPicture(c.place), state: chosen === c.id ? 'chosen' : undefined })),
		buttons,
	);
}

/** S4-04.cap.0 (route variant; value caption, `next`): the BIG line is the
 *  model's magnification, the same form as STRIP.fld.mag. */
export function cap40() {
	const l = lines('S4-04.cap.0');
	return { kind: 'caption', content: { mark: 'next', value: l[0], lines: l.slice(1), button: NEXT } };
}

/** S4-06 page 1 / 2: the heart-wall diagram (saved / scar, later). */
export function wallPage(n, deadShare) {
	if (n === 1) return heartWallFigure({ state: 'saved', legend: heartLegend('s4'), figLines: lines('S4-06.fig.1'), deadShare });
	return heartWallFigure({ state: 'scar', legend: heartLegend('s4-scar'), figLines: lines('S4-06.pan.1'), deadShare });
}

export const P4B_ROWS = Object.freeze(['S4-07.ans.1', 'S4-07.ans.2', 'S4-07.ans.3']);

export function p4bPage() {
	return questionPage(lines('S4-07.pan.1'), P4B_ROWS, { kind: 'sentence', prefix: 'p4b' });
}

export function picturePage(picture, buttons = [NEXT], widthDeg = 30) {
	return { kind: 'figure', content: { picture: { ...picture, widthDeg }, lines: [], buttons } };
}

export const stentCutPage = () => picturePage(stentCutPicture());
export const otherPlacesPage = () => picturePage(otherPlacesPicture());

/** S4-09 (EXTRA): one strut at cell scale with red cells, with its FOOT. */
export function strutPage(panel, strutUm = 75) {
	const buttons = [{ id: 'back', label: STRINGS['NAV.btn.2'] }];
	const rect = figurePictureRect(panel, { lines: 2, hasButtons: true, widthDeg: 30 });
	const footPx = panel.degPx(FOOT_DEG);
	const pxPerUm = (rect.h - footPx) / (strutUm * 2.2);
	const foot = figureFoot(panel, pxPerUm, 20);
	return {
		kind: 'figure',
		content: {
			picture: { ...strutInsetPicture({ pxPerUm, strutUm, footPx }), widthDeg: 30 },
			foot: { scale: foot.scale, mag: foot.mag, barPx: foot.barPx },
			pmag: foot.pmag,
			lines: lines('S4-09.pan.1'),
			buttons,
		},
	};
}

export const S4_RECAP = Object.freeze(['S4-08.ans.1', 'S4-08.ans.2', 'S4-08.ans.3']);

/* ---- Scene 5 ----------------------------------------------------------- */

/** S5-01: the four story cards in a mixed order; `order` the ids tapped,
 *  `outlined` the two swapped ones after a wrong order. */
export const STORY_CARDS = Object.freeze([
	{ id: 'story-3', row: 'S5-01.card.3', n: 3 },
	// «Ханан дахь / өөх»: two label lines, not three (QA n-2).
	{ id: 'story-1', row: 'S5-01.card.1', n: 1, groups: [2, 1] },
	{ id: 'story-4', row: 'S5-01.card.4', n: 4 },
	{ id: 'story-2', row: 'S5-01.card.2', n: 2 },
]);

export function orderPage({ order = [], outlined = [], wrong = false } = {}) {
	return cardPage(
		[wrong ? 'S5-01.fbw.1' : 'S5-01.pan.1'],
		STORY_CARDS.map((c) => ({
			...c,
			picture: storyCardPicture(c.n),
			badge: order.includes(c.id) ? String(order.indexOf(c.id) + 1) : undefined,
			state: outlined.includes(c.id) ? 'outlined' : undefined,
		})),
	);
}

export function casePage(number) {
	return questionPage(lines('S5-02.pan.1'), ['S5-02.ans.1', 'S5-02.ans.2', 'S5-02.ans.3'], {
		kind: 'sentence',
		prefix: 'case',
		values: emergencyValues(number),
	});
}

/** S5-02 after any choice: the life message, then "more" (LIFE pages) or
 *  "next". */
export function lifeMessagePage(number) {
	return fullLines(fill('S5-02.fbr.1', emergencyValues(number)), [MORE, NEXT]);
}

export function lifePage(n) {
	return full(`LIFE.pan.${n}`, n < 3 ? [NEXT] : [CONTINUE], { title: 'LIFE.ttl.1' });
}

export const RISK5_CARDS = Object.freeze([
	{ id: 'r5-1', row: 'S5-03.card.1', kind: 'tobacco' },
	{ id: 'r5-2', row: 'S5-03.card.2', kind: 'salt' },
	{ id: 'r5-3', row: 'S5-03.card.3', kind: 'heredity' },
]);

export function risk5Page(chosen = null) {
	// The 3-line feedback does not fit above three cards AND a button row
	// (C.2a height): after the choice it is an explain page with "next".
	if (chosen) return full('S5-03.fbr.1');
	return cardPage(
		['S5-03.pan.1'],
		RISK5_CARDS.map((c) => ({ ...c, picture: riskPicture(c.kind) })),
	);
}

/** S5-04 page 1a: the title «Чиний тэмдэглэл» and S5-04.pan.1. */
export function logIntroPage() {
	return full('S5-04.pan.1', [FINISH, NEXT], { title: 'S5-04.ttl.1' });
}

/**
 * S5-04 page 1b: the medic's log as drawn marks with the code (its six
 * digits at BIG). No BODY lines: three rows and the BIG code need the
 * picture height of a figure page without lines (14.1 degrees); each
 * row's callout (S5-04.call.1-3) is set on one line.
 */
export function logPage(summary) {
	const codeLine = fill('S5-04.tmpl.1', { LOG_CODE: summary.code })[0];
	const one = (id) => [lines(id).join(' ')];
	return {
		kind: 'figure',
		content: {
			picture: {
				...logPicture({ labels: [one('S5-04.call.1'), one('S5-04.call.2'), one('S5-04.call.3')], summary, codeLine }),
				widthDeg: 40,
			},
			lines: [],
			buttons: [FINISH, NEXT],
		},
	};
}

/** S5-04 further pages: a saved takeaway, or one "what we simplified"
 *  page (title LOG.ttl.1), each with "next" and "finish". */
export function takeawayPage(row) {
	return fullLines(lines(row), [NEXT, FINISH]);
}

export function simplifiedPage(row, values = {}) {
	const m = META[row];
	return {
		kind: 'full',
		content: { title: [STRINGS['LOG.ttl.1']], body: m.placeholders ? fill(row, values) : lines(row), buttons: [NEXT, FINISH] },
	};
}

/** The finish panel (system layout, no "continue"). */
export function finishPage() {
	return { kind: 'system', content: { title: STRINGS['S5-04.ttl.1'], body: lines('S5-04.pan.2'), buttons: [] } };
}

/* ---- preview ----------------------------------------------------------- */

const SUMMARY = { saved: 3, predicted: 6, asked: 8, identified: ['red', 'platelet'], code: '482 915' };

export const PREVIEW_PAGES_45 = Object.freeze([
	['S4-01.pan.1', () => anglePage('3')],
	['S4-01.cap.1', () => ({ kind: 'caption', content: { mark: 'none', lines: lines('S4-01.cap.1') } })],
	['S4-01.fbr.1', () => full('S4-01.fbr.1')],
	['S4-02.pan.1', () => full('S4-02.pan.1')],
	['S4-02.cards', () => p4aPage()],
	['S4-02.fbr.1', () => full('S4-02.fbr.1', [NEXT], { values: { P4a: STRINGS['S4-02.card.3'] } })],
	['S4-03.pan.1', () => full('S4-03.pan.1')],
	['S4-04.cap.0', () => cap40()],
	['S4-04.pan.1', () => full('S4-04.pan.1')],
	['S4-05.pan.1', () => full('S4-05.pan.1')],
	['S4-06.wall.1', () => wallPage(1, 0.45)],
	['S4-06.wall.2', () => wallPage(2, 0.45)],
	['S4-06.pan.2', () => full('S4-06.pan.2')],
	['S4-07', () => p4bPage()],
	['S4-07.cut', () => stentCutPage()],
	['S4-07.pan.2', () => full('S4-07.pan.2', [NEXT], { values: { P4b: STRINGS['S4-07.ans.2'] } })],
	['S4-07.map', () => otherPlacesPage()],
	['S4-07.pan.3', () => full('S4-07.pan.3')],
	['S4-08', () => recapPage('S4-08.pan.1', S4_RECAP)],
	['S4-08.log', () => full('S4-08.log.1', [SAVE])],
	['S4-09', (e) => strutPage(e.panel)],
	['S5-01', () => orderPage({ order: ['story-1', 'story-2'] })],
	['S5-01.wrong', () => orderPage({ wrong: true, outlined: ['story-3', 'story-2'] })],
	['S5-02', () => casePage('112')],
	['S5-02.fbr.1', () => lifeMessagePage('112')],
	['LIFE.1', () => lifePage(1)],
	['LIFE.3', () => lifePage(3)],
	['S5-03', () => risk5Page()],
	['S5-03.fbr.1', () => risk5Page('r5-3')],
	['S5-04.intro', () => logIntroPage()],
	['S5-04.log', () => logPage(SUMMARY)],
	['S5-04.simp.12', () => simplifiedPage('LOG.simp.12')],
	['S5-04.simp.1', () => simplifiedPage('LOG.simp.1', { N: 520 })],
	['S5-04.finish', () => finishPage()],
]);
