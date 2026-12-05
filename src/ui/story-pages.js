/**
 * @file The pages of Scenes 2 and 3 and the two calm pauses as content
 * objects for the stage's layouts (owner: lesson-designer; T-006 step 1b).
 * Every line comes from src/lesson/strings.js (generated from SCRIPT);
 * every picture from src/ui/story-pictures.js; every FOOT and value from
 * src/scenes/strip-values.js (computed, never typed).
 *
 * A builder returns { kind, content } for `stage.show(kind, content)`;
 * kinds: caption | full | figure | question | cards | system. The scene
 * scripts (src/scenes/scene2.js, scene3.js) call the builders; the dev page
 * preview (`?dev=pages`) renders `PREVIEW_PAGES` one by one and reports the
 * fit of every line (`audit:text-fits` rule: 90 % of its block).
 *
 * Layout notes, where SCRIPT's line counts and C.2a meet (for QA and the
 * biomedical review; each also listed in the T-006 hand-back):
 *   - S2-05.pan.1 (3 lines) and S2-06.pan.2 (3 lines) cannot stand on a
 *     figure page (2 lines): the map reveal is a figure page WITHOUT lines
 *     ("next"), then the explain page with the 3 lines; S2-06 gets a third
 *     page (the cap inset with S2-06.cap.2): completion `page == 3`.
 *   - S2-04 "leave the wall" (S2-04.btn.2) stands on a full panel with
 *     S2-04.fbr.2; "go in" (S2-04.btn.1) on the full panel S2-04.pan.1.
 *   - S2-09: the instruction S2-09.cap.1 is hint 1 of the branch figure,
 *     whose two lines are its required label S2-09.fig.1; the tracer is
 *     the symbol button in the control slot (as S1-08).
 *   - S3-07: "save" (19) and "more" (6) do not fit one row (22): "more"
 *     stands with "next" on the saved page (NAV.fbr.1).
 */
import {
	CAP_INSET_FIELD_UM,
	MECHANISM_FIELD_UM,
	OTHER_PATH_STATE,
	PLAQUE_STATES_S1,
	bloodKindPicture,
	branchPicture,
	capInsetPicture,
	channelCardPicture,
	clockCardPicture,
	clotStagePicture,
	heartWallPicture,
	mapPicture,
	mapScale,
	mechanismPicture,
	riskPicture,
	twoPathsPicture,
} from './story-pictures.js';
import { FOOT_DEG, figurePictureRect } from './layouts.js';
import { META, STRINGS, fill, lines } from '../lesson/strings.js';
import { figureFoot, lapseValue, roundBarUm } from '../scenes/strip-values.js';
import { emergencyValues } from '../lesson/emergency.js';

/* ---- shared helpers (the same forms as src/scenes/pages.js) ------------ */

const NEXT = { id: 'next', label: STRINGS['NAV.btn.1'] };
const CONTINUE = { id: 'continue', label: STRINGS['NAV.btn.3'] };
const SAVE = { id: 'save', label: STRINGS['NAV.btn.5'] };
export const BUTTONS = Object.freeze({ NEXT, CONTINUE, SAVE });

const termOf = (id) => (META[id] && META[id].newTerm) || undefined;

/** Caption content of a row (SCRIPT section 18 marks), with `wallWork`
 *  for the wall-work layout (UI-17). */
export function cap(id, { values = null, wallWork = false, next = null } = {}) {
	const l = values ? fill(id, values) : lines(id);
	const meta = META[id] || {};
	const mark = next === null ? meta.btn || 'none' : next ? 'next' : 'none';
	const c = { mark, term: termOf(id), wallWork };
	if (meta.valueLine) {
		c.value = l[0];
		c.lines = l.slice(1);
	} else c.lines = l;
	if (mark === 'next') c.button = NEXT;
	return { kind: 'caption', content: c };
}

/** Two one-line rows as ONE caption (S3-04.cap.1 + .cap.2: "one caption
 *  before the dial"). */
export function cap2(a, b, { wallWork = false } = {}) {
	return {
		kind: 'caption',
		content: { mark: 'none', lines: [...lines(a), ...lines(b)], term: termOf(a) || termOf(b), wallWork },
	};
}

export function full(id, buttons = [NEXT], { values = null, title = null } = {}) {
	return {
		kind: 'full',
		content: {
			title: title ? [STRINGS[title]] : undefined,
			body: values ? fill(id, values) : lines(id),
			term: termOf(id),
			buttons,
		},
	};
}

/** A full panel of plain lines (feedback rows already filled). */
export function fullLines(body, buttons = [NEXT], term) {
	return { kind: 'full', content: { body, term, buttons } };
}

/** The recorded line after a prediction (PRED.fbr.1, rule 7 (c)). */
export function recorded(buttons = [NEXT]) {
	return fullLines([STRINGS['PRED.fbr.1']], buttons);
}

/** A card's label lines: the row's, or joined (`oneLine`, `groups`). */
function cardLabel(k) {
	const l = lines(k.row);
	if (k.oneLine) return [l.join(' ')];
	if (!k.groups) return l;
	const out = [];
	let i = 0;
	for (const n of k.groups) {
		out.push(l.slice(i, i + n).join(' '));
		i += n;
	}
	if (i < l.length) out.push(l.slice(i).join(' '));
	return out;
}

/** A card page from rows: `cards` [{ id, row, picture, state?, oneLine?,
 *  groups? }]. */
export function cardPage(lineIds, cards, buttons) {
	return {
		kind: 'cards',
		content: {
			lines: lineIds.flatMap((id) => lines(id)),
			// `oneLine`: the row's words on one label line, in a card made as
			// wide as the line needs (QA m-5; the words are SCRIPT's).
			// `groups`: the row's lines joined in runs of these counts (S5-01
			// [2, 1]: two label lines, QA n-2; words and order are SCRIPT's).
			cards: cards.map((k) => ({ id: k.id, label: cardLabel(k), picture: k.picture, state: k.state, badge: k.badge })),
			buttons,
		},
	};
}

/** A question page: `answers` rows; kind word | sentence (C.2a budget 4). */
export function questionPage(lineRows, answerRows, { kind = 'word', prefix = 'ans', values = null } = {}) {
	return {
		kind: 'question',
		content: {
			lines: lineRows,
			kind,
			answers: answerRows.map((r, i) => ({
				id: `${prefix}-${i + 1}`,
				label: META[r].placeholders ? fill(r, values || {})[0] : STRINGS[r],
			})),
		},
	};
}

/** A recap with its gap (SCRIPT {GAP}: a drawn baseline blank). */
export function recapPage(rowId, answerRows, prefix = 'gap') {
	const q = questionPage(fill(rowId, { GAP: '{GAP}' }), answerRows, { prefix });
	q.content.gap = true;
	return q;
}

/* ---- figure pages with a FOOT (UI-31) ---------------------------------- */

/**
 * A figure page whose picture is drawn at a computed scale with its FOOT.
 * `make(rect, footPx)` returns { picture, pxPerUm, widthUm }.
 */
function scaledFigure(panel, figLines, buttons, widthDeg, make) {
	const rect = figurePictureRect(panel, { lines: figLines.length, hasButtons: buttons.length > 0, widthDeg });
	const footPx = panel.degPx(FOOT_DEG);
	const m = make(rect, footPx);
	const foot = figureFoot(panel, m.pxPerUm, m.barUm || roundBarUm(m.widthUm));
	return {
		kind: 'figure',
		content: {
			picture: { ...m.picture, widthDeg },
			foot: { scale: foot.scale, mag: foot.mag, barPx: foot.barPx },
			pmag: foot.pmag,
			lines: figLines,
			buttons,
		},
	};
}

/** The cross-section map as a figure page (its own magnification, FN-46;
 *  bar 1000 um = 1 mm). `state`: the sim's plaque state at a mark. */
export function mapFigure(panel, state, figLines = [], buttons = [NEXT], { ring = true, seat = true } = {}) {
	return scaledFigure(panel, figLines, buttons, 30, (rect, footPx) => {
		const pxPerMm = mapScale(rect, footPx);
		return { picture: mapPicture({ state, pxPerMm, ring, seat, footPx }), pxPerUm: pxPerMm / 1000, barUm: 1000 };
	});
}

/** S2-03 mechanism figure page `n` (1 or 2), K = particle enlargement. */
export function mechanismFigure(panel, n, K) {
	const row = n === 1 ? 'S2-03.fig.1' : 'S2-03.fig.2';
	return scaledFigure(panel, lines(row), [NEXT], 36, (rect, footPx) => {
		const pxPerUm = rect.w / MECHANISM_FIELD_UM;
		// 5 um: the foot stays inside its 20 characters (as S1-05; UI-31).
		return { picture: mechanismPicture({ pxPerUm, K, footPx }), pxPerUm, barUm: 5 };
	});
}

/** S2-06 page 3: the cap at true thickness beside red cells (S2-06.cap.2). */
export function capInsetFigure(panel, capUm) {
	return scaledFigure(panel, lines('S2-06.cap.2'), [NEXT], 30, (rect, footPx) => {
		const pxPerUm = Math.min(rect.w / CAP_INSET_FIELD_UM, (rect.h - footPx) / (capUm * 1.6));
		return { picture: capInsetPicture({ pxPerUm, capUm, footPx }), pxPerUm, barUm: 20 };
	});
}

/* ---- calm pauses ------------------------------------------------------- */

/** C1-01 (system layout with the pause mark; "continue" after 45 s). */
export function pause1Page(withContinue) {
	return {
		kind: 'system',
		content: { title: STRINGS['C1-01.ttl.1'], pause: true, body: lines('C1-01.pan.1'), buttons: withContinue ? [CONTINUE] : [] },
	};
}

/** C2-01 page 1 or 2: + CALM.pan.3 (every calm panel after the blockage).
 *  Page 2 is C2-01.pan.3 since Update 01 (SCRIPT 32.6: .pan.2 retired, no
 *  change of magnification any more). */
export function pause2Page(n, withContinue) {
	const row = n === 1 ? 'C2-01.pan.1' : 'C2-01.pan.3';
	return {
		kind: 'system',
		content: {
			title: STRINGS['C1-01.ttl.1'],
			pause: true,
			body: [...lines(row), ...lines('CALM.pan.3')],
			buttons: withContinue ? [CONTINUE] : [],
		},
	};
}

/* ---- Scene 2 ----------------------------------------------------------- */

export const P2_CARDS = Object.freeze([
	{ id: 'p2-1', row: 'S2-02.card.1', kind: 'narrow' },
	{ id: 'p2-2', row: 'S2-02.card.2', kind: 'same' },
	{ id: 'p2-3', row: 'S2-02.card.3', kind: 'wide' },
]);

/** S2-02 (P2); `chosen` marks the chosen card on the recorded page. */
export function p2Page(chosen = null, buttons) {
	return cardPage(
		chosen ? ['PRED.fbr.1'] : ['S2-02.pan.1'],
		P2_CARDS.map((c) => ({ ...c, picture: channelCardPicture(c.kind), state: chosen === c.id ? 'chosen' : undefined })),
		buttons,
	);
}

/** S2-03 caption before the press: the BIG value line is the age clock's
 *  value (UI-52; same words as the strip). */
export function ageCaption(lapse) {
	if (lapse.Y) {
		// SCRIPT has the {Y} form only as a strip value (STRIP.fld.time.9).
		const c = cap('S2-03.cap.1', { values: { MO: lapse.MO }, wallWork: true });
		c.content.value = lapseValue(lapse);
		return c;
	}
	return cap('S2-03.cap.1', { values: { MO: lapse.MO }, wallWork: true });
}

export const RISK_CARDS = Object.freeze([
	{ id: 'risk-1', row: 'S2-07.card.1', kind: 'tobacco', oneLine: true, line: 'S5-03.fbr.2' },
	{ id: 'risk-2', row: 'S2-07.card.2', kind: 'salt', line: 'S5-03.fbr.3' },
	{ id: 'risk-3', row: 'S2-07.card.3', kind: 'exercise', line: 'S5-03.fbr.4' },
	{ id: 'risk-4', row: 'S2-07.card.4', kind: 'heredity', locked: true },
]);

/** S5-03 page 1 ("Bat's advice", Update 01; SCENES U.6): the four cards
 *  of S2-07, the heredity card locked; `switched` ids. The line is
 *  S5-03.pan.2 and the button S5-03.btn.1 "run to age 65" (S2-07.pan.1 and
 *  .btn.1 are retired: Bat is 15 today, SCRIPT 32.5). The title
 *  S5-03.ttl.1 has no place in the card layout (C.2a: 2 lines above the
 *  cards, 3 text lines with a button row); it stands on page 2. */
export function riskPage(switched = [], { hint = null } = {}) {
	// SCRIPT 33: the line of the LAST switched card replaces S5-03.pan.2
	// (S5-03.fbr.2 / .3 / .4); S5-03.pan.2 returns when none is switched.
	const last = switched.length ? RISK_CARDS.find((c) => c.id === switched[switched.length - 1]) : null;
	const p = cardPage(
		[last && last.line ? last.line : 'S5-03.pan.2'],
		RISK_CARDS.map((c) => ({
			...c,
			picture: riskPicture(c.kind),
			state: c.locked ? 'locked' : switched.includes(c.id) ? 'switched' : undefined,
		})),
		[{ id: 'run-path', label: STRINGS['S5-03.btn.1'] }],
	);
	if (hint) p.content.hint = hint;
	return p;
}

/** S5-03 run page (the panel-diagram fallback of SCENES U.6): "the path
 *  without the change" (S5-03.call.1) / "another path" (S2-07.call.2);
 *  `t` the redraw (0..1). `his` is a TYPICAL deposit for 65, never the
 *  grandfather's tight narrowing (F-077; the caller passes it). */
export function pathsFigure(panel, his, t = 1, other = OTHER_PATH_STATE) {
	const rect = figurePictureRect(panel, { lines: 2, hasButtons: true, widthDeg: 40 });
	const body = panel.font('BODY');
	const pxPerMm = Math.min(rect.w / 2 / 5.6, (rect.h - body.pitch * 1.4) / 5.4);
	return {
		kind: 'figure',
		content: {
			picture: {
				...twoPathsPicture({ his, other, t, pxPerMm, labels: [STRINGS['S5-03.call.1'], STRINGS['S2-07.call.2']] }),
				widthDeg: 40,
			},
			lines: lines('S2-07.fig.1'),
			buttons: t >= 1 ? [NEXT] : [],
		},
	};
}

export const S2_RECAP = Object.freeze(['S2-08.ans.1', 'S2-08.ans.2', 'S2-08.ans.3']);

/** S2-09 branch figure: `step` 0..4 of the tracer. */
export function branchFigure(step = 0) {
	return {
		kind: 'figure',
		content: { picture: { ...branchPicture({ step }), widthDeg: 15 }, lines: lines('S2-09.fig.1'), buttons: [] },
	};
}

/* ---- Scene 3 ----------------------------------------------------------- */

/** S3-01: the announcement, both buttons (same sound, same pulse). The
 *  title is STEP.ttl.3 (ruling L-5; S3-01.ttl.1 retired): drawn once the
 *  STEP rows are generated into strings.js, no title until then. */
export function announcePage() {
	return {
		kind: 'full',
		content: {
			title: STRINGS['STEP.ttl.3'] ? [STRINGS['STEP.ttl.3']] : undefined,
			body: lines('S3-01.pan.1'),
			term: termOf('S3-01.pan.1'),
			buttons: [
				{ id: 's3-scene', label: STRINGS['S3-01.btn.1'] },
				{ id: 's3-diagram', label: STRINGS['S3-01.btn.2'] },
			],
		},
	};
}

export const P3_CARDS = Object.freeze([
	{ id: 'p3-1', row: 'S3-02.card.1', kind: 'red' },
	{ id: 'p3-2', row: 'S3-02.card.2', kind: 'white' },
	{ id: 'p3-3', row: 'S3-02.card.3', kind: 'platelet' },
]);

export function p3Page(chosen = null, buttons) {
	return cardPage(
		chosen ? ['PRED.fbr.1'] : ['S3-02.pan.1'],
		P3_CARDS.map((c) => ({ ...c, picture: bloodKindPicture(c.kind), state: chosen === c.id ? 'chosen' : undefined })),
		buttons,
	);
}

export const P3B_CARDS = Object.freeze([
	{ id: 'p3b-1', row: 'S3-06.card.1', kind: 'once' },
	{ id: 'p3b-2', row: 'S3-06.card.2', kind: 'gradual' },
	{ id: 'p3b-3', row: 'S3-06.card.3', kind: 'day' },
]);

export function p3bPage(chosen = null, buttons) {
	return cardPage(
		chosen ? ['PRED.fbr.1'] : ['S3-06.pan.2'],
		P3B_CARDS.map((c) => ({ ...c, picture: clockCardPicture(c.kind), state: chosen === c.id ? 'chosen' : undefined })),
		buttons,
	);
}

/** S3-06 part 4, the call question (sentence answers; the number from the
 *  one string). `replace`: the feedback that REPLACES the two lines. */
export function callPage({ chosen = null, replace = null, number } = {}) {
	const q = questionPage(lines('S3-06.pan.3'), ['S3-06.ans.1', 'S3-06.ans.2'], {
		kind: 'sentence',
		prefix: 'call',
		values: emergencyValues(number),
	});
	if (replace) q.content.lines = replace;
	if (chosen) q.content.answers = q.content.answers.map((a) => ({ ...a, state: a.id === chosen ? 'chosen' : undefined }));
	return q;
}

/** S3-06 skip form: the clock's captions on one page (S3-06.pan.4). */
export function clockSkipPage() {
	return full('S3-06.pan.4', [NEXT]);
}

export const S3_RECAP = Object.freeze(['S3-07.ans.1', 'S3-07.ans.2', 'S3-07.ans.3']);

/** S3-90 teacher-skip bridge, page 1 or 2. */
export function bridge3Page(n, number) {
	if (n === 1) return { kind: 'full', content: { body: fill('S3-90.pan.1', emergencyValues(number)), term: termOf('S3-90.pan.1'), buttons: [NEXT] } };
	return full('S3-90.pan.2', [CONTINUE]);
}

/** S3-91 diagram version, page 1..4 (glass closed; not a calm state). */
export function diagramPage(n) {
	return {
		kind: 'figure',
		content: { picture: { ...clotStagePicture(n), widthDeg: 36 }, lines: lines(`S3-91.pan.${n}`), buttons: [NEXT] },
	};
}

/** The heart-wall diagram at a clock mark, for the read-out slot (no
 *  words, UI-43) - the picture object; Wave 3B puts it on an instrument. */
export function heartWallAt(mark) {
	return heartWallPicture({ state: mark });
}

/**
 * The legend of the heart-wall diagram (bio preflight P-2): S3-06 =
 * NOTE.call.2 «Цус авдаг», .7 «Хүчилтөрөгчгүй, сэргэж болно», .3 «Үхжсэн»
 * (dead from mark 2); S4-06 page 1 = .2, .4 «Аварсан», .3; page 2 adds
 * S4-06.call.1 «Сорви (хожим)». Words only on a figure page (UI-43).
 */
export function heartLegend(which) {
	const e = (pattern, row) => ({ pattern, label: lines(row) });
	if (which === 's3') return [e('plain', 'NOTE.call.2'), e('single', 'NOTE.call.7'), e('cross', 'NOTE.call.3')];
	const l = [e('plain', 'NOTE.call.2'), e('saved', 'NOTE.call.4'), e('cross', 'NOTE.call.3')];
	if (which === 's4-scar') l.push(e('stipple', 'S4-06.call.1'));
	return l;
}

/** The heart-wall diagram as a figure page (the S3-06 skip form's
 *  diagram, the S4-06 pages). */
export function heartWallFigure({ state, legend, figLines = [], buttons = [NEXT], deadShare }) {
	return {
		kind: 'figure',
		content: { picture: { ...heartWallPicture({ state, legend, deadShare }), widthDeg: 36 }, lines: figLines, buttons },
	};
}

/* ---- the preview list (`?dev=pages`) ----------------------------------- */

/**
 * Every page of Scenes 2-3 and the calm pauses in one list, with example
 * values (the scripts pass the running ones). `env`: { panel (the figure
 * panel), lapse, K, capUm, number }.
 */
export const PREVIEW_PAGES = Object.freeze([
	['C1-01', () => pause1Page(true)],
	['S2-01.cap.1', () => cap('S2-01.cap.1', { wallWork: true })],
	['S2-01.fbr.1', () => cap('S2-01.fbr.1', { wallWork: true })],
	['S2-01.fbr.2', () => cap('S2-01.fbr.2', { wallWork: true })],
	['S2-01.map', (e) => mapFigure(e.panel, PLAQUE_STATES_S1[0])],
	['S2-02', () => p2Page()],
	['S2-02.chosen', () => p2Page('p2-2', [NEXT])],
	['S2-03.pan.1', () => full('S2-03.pan.1')],
	['S2-03.cap.1', (e) => ageCaption(e.lapse)],
	['S2-03.fig.1', (e) => mechanismFigure(e.panel, 1, e.K)],
	['S2-03.fig.2', (e) => mechanismFigure(e.panel, 2, e.K)],
	['S2-03.cap.4', () => cap('S2-03.cap.4', { wallWork: true })],
	['S2-04.cap.0', () => cap('S2-04.cap.0', { wallWork: true })],
	['S2-04.cap.3', () => cap('S2-04.cap.3', { wallWork: true })],
	['S2-04.pan.1', () => full('S2-04.pan.1', [{ id: 'go-in', label: STRINGS['S2-04.btn.1'] }])],
	['S2-04.cap.1', () => cap('S2-04.cap.1')],
	['S2-04.cap.2', () => cap('S2-04.cap.2')],
	['S2-04.fbr.1', () => cap('S2-04.fbr.1')],
	['S2-04.fbr.2', () => full('S2-04.fbr.2', [{ id: 'leave', label: STRINGS['S2-04.btn.2'] }])],
	['S2-04.pan.2', () => full('S2-04.pan.2')],
	['S2-11.cap.4', () => cap('S2-11.cap.4')],
	['S2-05.cap.2', () => cap('S2-05.cap.2')],
	['S2-05.cap.3', () => cap('S2-05.cap.3')],
	['S2-05.cap.4', () => cap('S2-05.cap.4', { next: true })],
	['S2-05.map', (e) => mapFigure(e.panel, PLAQUE_STATES_S1[3])],
	['S2-05.pan.1', () => full('S2-05.pan.1', [NEXT], { values: { P2: lines('S2-02.card.2').join(' ') } })],
	['S2-06.cap.1', () => cap('S2-06.cap.1')],
	['S2-06.map', (e) => mapFigure(e.panel, PLAQUE_STATES_S1[4], lines('S2-06.pan.1'))],
	['S2-06.pan.2', () => full('S2-06.pan.2')],
	['S2-06.inset', (e) => capInsetFigure(e.panel, e.capUm)],
	['S2-11.cap.1', () => cap('S2-11.cap.1')],
	['S2-11.cap.2', () => cap('S2-11.cap.2')],
	['S2-11.cap.3', () => cap('S2-11.cap.3')],
	['S2-11.fbr.1', () => cap('S2-11.fbr.1')],
	['S5-03.cards', () => riskPage([])],
	['S5-03.cards.1', () => riskPage(['risk-1'])],
	['S5-03.cards.3', () => riskPage(['risk-2', 'risk-3'])],
	['S5-03.paths.40', (e) => pathsFigure(e.panel, PLAQUE_STATES_S1[PLAQUE_STATES_S1.length - 1], 0.4)],
	['S5-03.paths', (e) => pathsFigure(e.panel, PLAQUE_STATES_S1[PLAQUE_STATES_S1.length - 1], 1)],
	['S2-07.pan.3', () => full('S2-07.pan.3')],
	['S2-08', () => recapPage('S2-08.pan.1', S2_RECAP)],
	['S2-08.log', () => full('S2-08.log.1', [SAVE])],
	['S2-09', () => questionPage([STRINGS['S2-09.pan.1']], ['S2-09.ans.1', 'S2-09.ans.2', 'S2-09.ans.3'], { prefix: 'p2x' })],
	['S2-09.branch', () => branchFigure(4)],
	['S2-09.fbr.1', () => full('S2-09.fbr.1', [NEXT], { values: { P2x: STRINGS['S2-09.ans.2'] } })],
	['S2-90.1', (e) => mapFigure(e.panel, PLAQUE_STATES_S1[4], lines('S2-90.pan.1'))],
	['S2-90.2', (e) => mapFigure(e.panel, PLAQUE_STATES_S1[4], lines('S2-90.pan.2'), [CONTINUE])],
	['S3-01', () => announcePage()],
	['S3-02', () => p3Page()],
	['S3-02.chosen', () => p3Page('p3-3', [NEXT])],
	['S3-03.cap.1', () => cap('S3-03.cap.1', { wallWork: true })],
	['S3-03.cap.2', () => cap('S3-03.cap.2', { wallWork: true })],
	['S3-03.cap.3', () => cap('S3-03.cap.3', { wallWork: true })],
	['S3-03.fbr.1', () => cap('S3-03.fbr.1', { wallWork: true })],
	['S3-03.fbr.2', () => full('S3-03.fbr.2', [NEXT], { values: { P3: STRINGS['S3-02.card.3'] } })],
	['S3-04.cap', () => cap2('S3-04.cap.1', 'S3-04.cap.2', { wallWork: true })],
	['S3-04.cap.3', () => cap('S3-04.cap.3', { wallWork: true })],
	['S3-04.fbr.1', () => cap('S3-04.fbr.1', { wallWork: true })],
	['S3-05.cap.1', () => cap('S3-05.cap.1', { wallWork: true })],
	['S3-05.cap.2', () => cap('S3-05.cap.2', { wallWork: true })],
	['S3-05.cap.3', () => cap('S3-05.cap.3', { wallWork: true })],
	['S3-05.cap.4', () => cap('S3-05.cap.4', { wallWork: true })],
	['S3-06.pan.1', () => full('S3-06.pan.1')],
	['S3-06.p3b', () => p3bPage()],
	['S3-06.p3b.chosen', () => p3bPage('p3b-2', [NEXT])],
	['S3-06.cap.1', () => cap('S3-06.cap.1')],
	['S3-06.cap.2', () => cap('S3-06.cap.2')],
	['S3-06.cap.3', () => cap('S3-06.cap.3')],
	['S3-06.fbr.1', () => full('S3-06.fbr.1', [NEXT], { values: { P3b: lines('S3-06.card.2').join(' ') } })],
	['S3-06.call.103', () => callPage({ number: '103' })],
	['S3-06.call.112', () => callPage({ number: '112' })],
	['S3-06.fbw.1', () => callPage({ replace: lines('S3-06.fbw.1'), chosen: 'call-2', number: '112' })],
	['S3-06.fbr.2', () => full('S3-06.fbr.2')],
	['S3-06.pan.4', () => clockSkipPage()],
	['S3-06.wall', () => heartWallFigure({ state: 3, legend: heartLegend('s3') })],
	['S4-06.wall.1', () => heartWallFigure({ state: 'saved', legend: heartLegend('s4'), figLines: lines('S4-06.fig.1') })],
	['S4-06.wall.2', () => heartWallFigure({ state: 'scar', legend: heartLegend('s4-scar'), figLines: lines('S4-06.pan.1') })],
	['S3-07', () => recapPage('S3-07.pan.1', S3_RECAP)],
	['S3-07.log', () => full('S3-07.log.1', [SAVE])],
	['S3-07.saved', () => fullLines([STRINGS['NAV.fbr.1']], [{ id: 'more', label: STRINGS['S3-07.btn.1'], side: 'left' }, NEXT])],
	['S3-07.pan.2', () => full('S3-07.pan.2')],
	['S3-90.1.112', () => bridge3Page(1, '112')],
	['S3-90.2', () => bridge3Page(2)],
	['S3-91.1', () => diagramPage(1)],
	['S3-91.2', () => diagramPage(2)],
	['S3-91.3', () => diagramPage(3)],
	['S3-91.4', () => diagramPage(4)],
	['C2-01.1', () => pause2Page(1, true)],
	['C2-01.2', () => pause2Page(2, true)],
	// Update 01 (T-007): the rows of the new and changed steps, in the forms
	// the scripts show them (caption marks as built; SCRIPT section 32).
	['S0-04.pan.1', () => full('S0-04.pan.1')],
	['S0-07.cap.1', () => cap('S0-07.cap.1')],
	['S0-07.fbr.1', () => cap('S0-07.fbr.1', { next: true })],
	['S0-07.pan.1', () => questionPage(lines('S0-07.pan.1'), ['S0-07.ans.1', 'S0-07.ans.2', 'S0-07.ans.3'], { kind: 'sentence', prefix: 'p0h' })],
	['S0-07.cap.2', () => cap('S0-07.cap.2')],
	['S0-07.fbr.2', () => full('S0-07.fbr.2', [NEXT], { values: { P0h: STRINGS['S0-07.ans.3'] } })],
	['S0-07.pan.2', () => full('S0-07.pan.2')],
	['S0-07.cap.3', () => cap('S0-07.cap.3')],
	['S0-09.cap.1', () => cap('S0-09.cap.1', { next: true })],
	// SCRIPT section 36: the page that names «Бодит цус»; S0-09.fbr.1 is a
	// caption with "next" as built (section 18 marks).
	['S0-09.cap.3', () => cap('S0-09.cap.3', { next: true })],
	['S0-09.fbr.1', () => cap('S0-09.fbr.1', { next: true })],
	['S0-09.cap.2', () => cap('S0-09.cap.2')],
	// Wave B2 (SCRIPT section 34): the four fbr rows and S2-11.cap.2 are
	// captions with "next", so the exhibit they name stays in view.
	['S0-09.fbr.2', () => cap('S0-09.fbr.2', { next: true })],
	['S0-06.cap.6', () => {
		const l = fill('S0-06.cap.6', { MMAG: '40', LW: '12' });
		return { kind: 'caption', content: { mark: 'none', value: l[0], lines: l.slice(1) } };
	}],
	['ROOM.cap.1', () => {
		const l = fill('ROOM.cap.1', { MMAG: '40' });
		return { kind: 'caption', content: { mark: 'next', value: l[0], lines: l.slice(1), button: NEXT } };
	}],
	['S2-06.cap.2.lens', () => cap('S2-06.cap.2', { next: true })],
	['S4-06.fig.2/1', () => ({ kind: 'caption', content: { mark: 'next', lines: [lines('S4-06.fig.2')[0]], button: NEXT } })],
	['S4-06.fig.2/2', () => ({ kind: 'caption', content: { mark: 'next', lines: [lines('S4-06.fig.2')[1]], button: NEXT } })],
	['S4-06.page2', () => fullLines([...lines('S4-06.pan.1'), STRINGS['S4-06.fbr.2']], [NEXT])],
	['S4-06.page3', () => fullLines([STRINGS['S4-06.pan.3'], ...lines('S4-06.pan.2')], [NEXT])],
	['S2-11.cap.2.next', () => cap('S2-11.cap.2', { next: true })],
	['S3-11.cap.1', () => cap('S3-11.cap.1')],
	['S3-11.fbr.1', () => cap('S3-11.fbr.1', { next: true })],
	['S3-12.cap.1', () => cap('S3-12.cap.1')],
	['S3-12.fbr.1', () => cap('S3-12.fbr.1', { next: true })],
	['S3-12.cap.2', () => cap('S3-12.cap.2')],
	['S3-12.fbr.2', () => cap('S3-12.fbr.2', { next: true })],
	['S3-12.pan.1', () => full('S3-12.pan.1')],
	['S4-06.cap.2', () => cap('S4-06.cap.2')],
	['S4-06.cap.3', () => cap('S4-06.cap.3')],
	['S4-06.fbr.2', () => cap('S4-06.fbr.2', { next: true })],
	['S4-10.pan.1', () => full('S4-10.pan.1')],
	['S5-05.pan.1', () => full('S5-05.pan.1')],
	['S5-05.cap.1', () => cap('S5-05.cap.1')],
	['S5-05.fbr.1', () => cap('S5-05.fbr.1', { next: true })],
	['S5-05.fbr.2', () => cap('S5-05.fbr.2', { next: true })],
	['S5-05.fbr.3', () => cap('S5-05.fbr.3', { next: true })],
	['S5-05.fbr.4', () => cap('S5-05.fbr.4', { next: true })],
	['S5-05.fbr.5', () => cap('S5-05.fbr.5', { next: true })],
	['S5-05.fbw.1', () => ({ kind: 'caption', content: { mark: 'none', lines: [...lines('S5-05.fbw.1'), lines('S5-05.cap.1')[1]] } })],
	['S5-05.pan.2', () => full('S5-05.pan.2')],
	['S5-03.ttl.1', () => full('S2-07.pan.3', [NEXT], { title: 'S5-03.ttl.1' })],
	['C2-01.calm5', () => ({ kind: 'system', content: { title: STRINGS['C1-01.ttl.1'], pause: true, body: [...lines('C2-01.pan.1'), ...lines('CALM.pan.5')], buttons: [CONTINUE] } })],
]);
