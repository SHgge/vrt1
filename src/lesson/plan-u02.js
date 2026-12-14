/**
 * @file The route V lesson plan as data (owner: lesson-designer; route V4,
 * T-010 / D-053: docs/lesson/V4-TEACHER-PLAN.md 2.2 as amended by bio
 * 2026-12-11 v4-script; built on V3.1, T-009 step 3). Pure functions, no
 * Three.js of its own (the two section magnifications below are imported
 * constants; src/bio/wall-closeup.js is in boot-u02 already through the
 * world): the thirteen moments W0-W12 with their steps, tiers, design
 * seconds per route (plan 2.2 / 2.6), the level each step stands at, the
 * SCRIPT rows it shows and its completion condition (`completes`).
 *
 * V4 keeps V3.1's seen story (W1-W3, W5-W8) and adds the teacher's lesson:
 * the goal (W0-03), her five steps as numbered steps the student starts on
 * the model (W4-01..W4-04, W5-01, W6-01, W6-02 the embolus), the risk
 * sort (W9), one habit (W10), five questions (W11, `quiz=vr`) and the
 * thank-you with the call last (W12). The presses on text are «Дараах»,
 * «Эхлэх», «Явах», «Энд үзэх», «Харьцуулах», «Судсанд орох», the sort's
 * «Болно» / «Болохгүй», the habit cards, the answers, «Үргэлжлүүлэх» and
 * «Дуусгах»; everything else is a press on the world or a HOLD on the hold
 * lever (src/core/hold-lever.js).
 *
 * V5 phase 1b (T-011, D-057, D-058; docs/lesson/V5-HANDS-ON-STUDY.md C.3;
 * SCRIPT 46.1): with `hands=1` on the link and the world's hands surface
 * present, two HAND beats replace W1-01 and W2-01: H0-01 the first minute
 * with the hands (the world's ball and ring; no text) and H1-01 "the heart
 * in your hands" (take the heart model, feel the beat, shut its coronary
 * artery, let go). A step's `hands` field names the form it belongs to
 * (true: only with the hands; false: only without; absent: both). With
 * `hands=0` the plan is route V4's, unchanged.
 * Next hand beats (SCRIPT 46.2, 46.3; bio A.2-A.4): H8-01 "you are the
 * doctor" in place of W7-01 and HT-01 "the twin experiment" in place of
 * W9-01 and W10-01. `beat` names the hand beat a step belongs to: the beat
 * itself (`hands: true`) and the V4 steps it stands for (`hands: false`);
 * the V4 step is played whenever its beat cannot be (no world surface).
 * T-012 (D-060; SCRIPT 47; bio 2026-12-12 hands-phase2): H5-01 "be the
 * white cell" in place of W4-03, H6-01 "turn time, measure, wipe" in place
 * of W4-04, H7-01 "be the platelets" in place of W5-01, W6-01 and W6-02
 * (`s3=play` only; the embolus as the earlier picture inside it).
 * The link preset `route=hands` (with `hands=1`; else it is `demo`) is the
 * short hands-on route: W0-01, H0-01, H1-01, the ride W3-01, H5-01, H6-01,
 * H7-01, H8-01 (from the blocked section H7 leaves), HT-01, the end W12-01,
 * on the demo's seconds.
 *
 * Gate: used ONLY with `?preview=1&u02=1` (u02FromLocation in route.js),
 * in the boot chunk `boot-u02` with src/scenes/u02-lesson.js and the route
 * V strings (src/lesson/strings-u02.js); nothing of it is in the main
 * chunk (D-037 item 4).
 *
 * Row spec per step: `rows` = every SCRIPT row the step shows (captions,
 * hint lines, buttons; `lines` names the 1-based lines used where a row is
 * shown in part); `strip` = strip notes a step's beat gates in. The
 * scripts in u02-lesson.js read the rows from here only through
 * `planRowIds()` (the build checks every id exists).
 */

import { META } from './strings.js';
import { SECTION_MAGNIFICATION } from '../sim/params-v31.js';
import { WALL_MAGNIFICATION } from '../bio/wall-closeup.js';

/** The engine's scene ids of the thirteen moments (route V4, V4-TEACHER-PLAN 2.2). */
export const U02_MOMENTS = Object.freeze(['W0', 'W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'W12']);

/**
 * Magnification per level (SCENES V.4a; ART_BIBLE V.9.4.1). L0-L2 and L4
 * are the DESIGN values; the lesson shows the BUILT values (u02-world.js:
 * L1 / L2 the body world's factor, L4 the ride's value at two figures).
 * L3 and L3W are the built constants themselves, never typed: L3 the
 * section's SECTION_MAGNIFICATION (40 x SECTION_SCALE, 145 since D-051),
 * L3W the D-052 wall close-up's WALL_MAGNIFICATION (40 x WALL_SCALE,
 * 3000; a sub-level of L3 entered and left inside W4). This table is the
 * plan's reference only (the report's `levels`).
 */
export const U02_LEVELS = Object.freeze({ room: null, END: null, L0: 1, L1: 2.5, L2: 5, L3: SECTION_MAGNIFICATION, L3W: WALL_MAGNIFICATION, L4: 310000 });

const ALL = ['main', 'short', 'demo', 'demo5'];
const MS = ['main', 'short'];
const NO_DEMO5 = ['main', 'short', 'demo'];
/** With the short hands-on route `hands` (route.js; V5, T-011). */
const ALL_H = [...ALL, 'hands'];
const NO_DEMO5_H = [...NO_DEMO5, 'hands'];

/** Ride presets (UI_RULES J.16): `ride=fade` turns every ride and the
 *  approach into fades (the form a student release keeps until DC-UI-30
 *  and DC-UI-43 pass). */
export function rideFadeFromLocation(search = typeof location !== 'undefined' ? location.search : '') {
	try {
		return new URLSearchParams(search).get('ride') === 'fade';
	} catch {
		return false;
	}
}

/** Ride lengths of route V3.1 (s; sim RIDE_V31, xr ROUTE_V_RIDE_S): ride 1
 *  30 s (demo 20 s, EXPERIENCE 1a), ride 3 18 s. */
export const U02_RIDES = Object.freeze({ 1: Object.freeze({ main: 30, demo: 20 }), 3: Object.freeze({ main: 18 }) });

/** Seconds a three-line takeaway stays at least (bio V3.1 Q-B: V5-05.fbr.4
 *  and V6-03.fbr.3 at least 10 s and until the next deliberate press). */
export const TAKEAWAY_MIN_S = 10;

/** Seconds of the «Бодит цус» packed view during travel (EXPERIENCE W3). */
export const TRUE_BLOOD_S = 4;

/** Seconds into ride 1's travel when the «Бодит цус» press is offered. */
export const TRUE_BLOOD_AT_S = 12;

/** The 2 s cue before the tear (RC-15) and the tear itself (no clock). */
export const TEAR = Object.freeze({ cueS: 2, seconds: 3 });

/** V4 (T-010, D-053; bio 2026-12-11 v4-script): seconds the key-term page
 *  KEY.ath.1 stays at least (SCRIPT 45.1), the embolus page before its
 *  «Үргэлжлүүлэх» counts (plan 2.2), V.note.16 on the strip before W6-01 may
 *  complete (SCRIPT 45.5 ruling 2), the thank-you page END.pan.1 (about 5 s)
 *  and the quiz's «Дараах» after a right answer. */
export const V4_TIMES = Object.freeze({ keyTermS: 8, embolusS: 6, infarctNoteS: 4, thanksS: 5, quizNextS: 2.5, sortFeedbackMinS: 2.5 });

/** V4 pace keeper on route main (plan 2.6): seconds behind the plan at the
 *  start of a beat that drop or shorten it. The wire (90 at W7) and ride 3
 *  (60 at W8) keep their V3.1 rules. Never dropped: the five step acts, the
 *  tear, W6-01, the quiz when `quiz=vr`, the call. */
export const V4_PACE = Object.freeze({ embolusBehindS: 90, fourCardsBehindS: 120, habitBehindS: 150 });

/** V5 hand beats (design values; the squeeze's own times are the sim's
 *  HEART_SQUEEZE, bio review 2026-12-12 A.1): seconds the returning motion
 *  stays in view before H1 ends, the early releases after which the Skip
 *  chip is out, and seconds the ball rests in the ring before H0's pair goes. */
export const V5_H1 = Object.freeze({ seeReturnS: 3, skipAfterEarly: 2, pairRestS: 0.6 });

/**
 * The risk-factor sort (W9-01; SCRIPT 45.2, bio v4-script Part 4): each
 * card's column ('can' = «Өөрчилж болох», 'cannot') and its feedback pair
 * RISK.fbr.<fb> / RISK.fbw.<fb>; the card sets per route in one shuffled
 * order fixed for every student (plan 3.2: main 1-10, short 1, 6, 9, 10,
 * demo 1, 6, 10; the pace keeper's short set is the short route's).
 */
export const V4_RISK = Object.freeze({
	cards: Object.freeze({
		1: { key: 'can', fb: 3 },
		2: { key: 'can', fb: 1 },
		3: { key: 'can', fb: 2 },
		4: { key: 'can', fb: 2 },
		5: { key: 'can', fb: 2 },
		6: { key: 'can', fb: 1 },
		7: { key: 'can', fb: 1 },
		8: { key: 'can', fb: 3 },
		9: { key: 'cannot', fb: 4 },
		10: { key: 'cannot', fb: 5 },
	}),
	icons: Object.freeze({ 1: 'smoke', 2: 'alcohol', 3: 'pressure', 4: 'cholesterol', 5: 'diabetes', 6: 'inactive', 7: 'diet', 8: 'weight', 9: 'age', 10: 'family' }),
	order: Object.freeze({ main: [6, 9, 1, 4, 10, 7, 3, 8, 2, 5], short: [6, 9, 1, 10], demo: [6, 10, 1] }),
});

/** The habit cards (W10-01; SCRIPT 45.2 HAB.card.n -> HAB.fbr.<line>,
 *  then HAB.fbr.1 for every choice) and their pictograms (art c435caa). */
export const V4_HABITS = Object.freeze([
	{ n: 1, line: 'h1', icon: 'move' },
	{ n: 2, line: 'h3', icon: 'noSmoke' },
	{ n: 3, line: 'h4', icon: 'fruit' },
	{ n: 4, line: 'h5', icon: 'share' },
]);

/** The five questions (W11; bio part 4, the teacher's key 1 б, 2 а, 3 в,
 *  4 а, 5 в): answer ids a / b / c / d in the order а / б / в / г (a key
 *  may be 'd' only where the question has a fourth option). */
export const V4_QUIZ = Object.freeze({ count: 5, key: Object.freeze({ 1: 'b', 2: 'a', 3: 'c', 4: 'a', 5: 'c' }) });

/** The answer ids of question `n` (T-014, D-064): a-c, and d exactly when
 *  SCRIPT has the row QUIZ.<n>.d (read when asked: the u02 pack adds it). */
export const quizOptions = (n) => (META[`QUIZ.${n}.d`] ? ['a', 'b', 'c', 'd'] : ['a', 'b', 'c']);

/** The step plate (D-054 (2), UI_RULES J.21 ruling 7): the teacher's step
 *  of a beat (1-5, STEPV.plate.n), or a chapter (V.plate.k, drawn icon). */
export const V4_PLATE = Object.freeze({
	steps: Object.freeze({ 'W4-01': 1, 'W4-02': 2, 'W4-03': 3, 'W4-04': 4, 'W5-01': 5, 'W5-91': 5, 'W5-90': 5, 'W6-01': 5, 'W6-02': 5, 'H5-01': 3, 'H6-01': 4, 'H7-01': 5 }),
	chapters: Object.freeze({ W0: 1, W1: 2, W2: 3, W3: 4, W7: 5, W8: 6, W9: 7, W10: 8, W11: 9, W12: 10 }),
});

const QUIZ_ROWS = (n) => [`QUIZ.${n}.q`, ...quizOptions(n).map((k) => `QUIZ.${n}.${k}`), `QUIZ.${n}.right`, `QUIZ.${n}.wrong`, 'QUIZ.ttl.tmpl', 'QUIZ.retry.1', 'QUIZ.h1.1', 'NAV.btn.1', 'V.plate.9'];
const RANGE = (n) => Array.from({ length: n }, (_, i) => i + 1);

/**
 * The steps in lesson order (route V4: V4-TEACHER-PLAN 2.2 as amended by
 * bio 2026-12-11 v4-script). `t` = design seconds per route; a route
 * missing from `t` falls back to `t.main`. `on` = the routes that offer the
 * step. `s3`: the Scene 3 presets that offer it (UI-93). `quiz`: offered
 * only with `quiz=vr`. `step`: the teacher's step (1-5) the beat shows on
 * the step plate.
 */
export const U02_STEPS = Object.freeze([
	// W0 Arrive (the room): the fit check (Scene 0's S0-01), the calm page
	// (route V4 form: V.pan.1 names the handle AND the thumb buttons), the goal.
	{
		id: 'W0-01',
		moment: 'W0',
		tier: 'SHORT',
		t: { main: 55, short: 45, demo: 10 },
		on: ALL_H,
		level: 'room',
		rows: ['S0-01.pan.1'],
		completes: 'as S0-01: choose(UI_FitCard matching the shown number)',
	},
	{
		id: 'W0-02',
		moment: 'W0',
		tier: 'SHORT',
		t: { main: 20 },
		on: MS,
		level: 'room',
		rows: ['V.pan.1', 'S0-03.pan.2', 'S0-03.fbr.1', 'NAV.btn.1'],
		completes: 'mode(calm) by the handle or a thumb button && select(calm-continue) && select(next) on S0-03.fbr.1',
	},
	{
		id: 'W0-03',
		moment: 'W0',
		tier: 'SHORT',
		t: { main: 25, short: 15, demo: 10 },
		on: ALL,
		level: 'room',
		rows: ['W0-03.ttl.1', 'W0-03.pan.1', 'W0-03.pan.2', 'SH.btn.1', 'NAV.btn.1', 'V.plate.1'],
		completes: 'select(UI_Start) «Эхлэх» (main: page 1 W0-03.pan.1 «Дараах», page 2 W0-03.pan.2, line 3 only with quiz=vr; short, demo: page 1 with «Эхлэх»)',
	},
	// V5 (hands=1): the first minute with the hands - the world's ball and
	// ring (src/core/hands.js `createOnboardingPair`); no text, no page.
	{
		id: 'H0-01',
		moment: 'W0',
		tier: 'SHORT',
		t: { main: 30, demo: 20 },
		on: ALL_H,
		hands: true,
		beat: 'H0-01',
		level: 'room',
		rows: [],
		completes: 'world.hands.onboard() resolved: the ball taken and put in the ring (offered only when the world has it; hints through world.hands.hint; skip = the pair put away)',
	},
	// W1 The living body (L0): the body appears (one fade), the heart is pressed
	{
		id: 'W1-01',
		moment: 'W1',
		tier: 'SHORT',
		t: { main: 50, short: 30, demo: 20 },
		on: ALL_H,
		hands: false,
		beat: 'H1-01',
		level: 'L0',
		rows: ['V2-01.cap.1', 'V1-02.fbr.1', 'V.plate.2'],
		lines: { 'V1-02.fbr.1': [1] },
		hint: 'V2-01.cap.1',
		completes: 'select(Body_Heart) (hint 1 V2-01.cap.1 as a line, hint 2 the ring); V1-02.fbr.1 line 1 after the press',
	},
	// W2 The approach (L0 -> L2): where the coronary arteries are (outcome O1)
	{
		id: 'W2-01',
		moment: 'W2',
		tier: 'SHORT',
		t: { main: 55, short: 50, demo: 40 },
		on: ALL_H,
		hands: false,
		beat: 'H1-01',
		level: 'L2',
		rows: ['V2-02.fbr.2', 'W2-01.cap.3', 'V2-02.cap.1', 'V.plate.3'],
		hint: 'V2-02.cap.1',
		completes: 'approach_end && select(Model_Heart_LAD) (caption V2-02.fbr.2 + W2-01.cap.3 at the end of the approach; the "understood" tone SND-UI-DONE on the press, bio 45.5 ruling 1)',
	},
	// V5 (hands=1): H1 "the heart in your hands" in place of W1-01 and W2-01
	// (outcome O1 and what a shut artery does; SCRIPT 46.1, bio A.1): the body
	// appears, the life-size COPY of its heart is taken from the tray, its
	// coronary artery is shut with the fingers, the fed area's motion falls
	// in real time, the hand lets go. One caption at a time, no page turn; no
	// glide (one fade into the pod follows in W3-01).
	{
		id: 'H1-01',
		moment: 'W2',
		tier: 'SHORT',
		t: { main: 100, short: 85, demo: 80 },
		on: ALL_H,
		hands: true,
		beat: 'H1-01',
		level: 'L0',
		rows: ['HAND.cap.1', 'HAND.cap.2', 'HAND.cap.3', 'HAND.cap.4', 'HAND.cap.5', 'HAND.cap.6', 'HAND.fbr.5', 'HAND.fbr.1', 'HAND.cap.8', 'HAND.fbr.4', 'HAND.fbr.3', 'V.plate.3'],
		strip: ['HAND.note.1', 'HAND.note.2', 'HAND.note.3'],
		completes:
			'hands(heart-taken) && hands(artery-shut) && hands(motion-fell) && hands(artery-open) (the artery shut once: it latches; the fall SEEN at its midpoint, about 20 s shut: HAND.fbr.5; HAND.fbr.1 only at the floor, about 30 s; then opened by the next press, asked for by HAND.cap.8 after the floor, or by the model at its longest pinch); an opening before the fall shows HAND.fbr.4 and asks again (the Skip chip after V5_H1.skipAfterEarly of them); after the opening HAND.fbr.4 (required), then HAND.fbr.3 until the motion is seen to return; SND-STATE stop at the fall only, never SND-UI-DONE; skip = world.hands.heart.skip() and the copy put away',
	},
	// T-013 (D-063; V6-OWNER-TRY-1 2): H2 "the scout ride" in place of W3-01 with hands=1.
	{
		id: 'H2-01',
		moment: 'W3',
		tier: 'SHORT',
		t: { main: 105, demo: 90 },
		on: ALL_H,
		hands: true,
		beat: 'H2-01',
		level: 'L4',
		ride: 1,
		rows: ['V.cap.1', 'RIDE.pan.2', ...RANGE(3).map((n) => `S1-08.ans.${n}`), 'RIDE.h1.0', 'RIDE.go.1', 'V.ride.cap.1', 'V.btn.1', 'V.btn.2', 'RIDE.cap.3', 'V3-03.cap.1', 'S1-07.btn.1', 'RIDE.cap.1', 'RIDE.h1.1', ...RANGE(3).map((n) => `S1-02.ans.${n}`), 'RIDE.ans.2', ...RANGE(10).map((n) => `RIDE.fbr.${n}`), 'NAV.btn.1', 'V.plate.4'],
		strip: ['W3-01.note.1', 'RIDE.note.1', 'STRIP.fld.time.8'],
		completes: 'predicted (or 2nd Дараах) && ride_end && 3 ticked (or 2nd Дараах) && answer lines && next',
	},
	// W3 The ride (L4) at 15 (outcome O2): «Явах», «Бодит цус», the fade into the section
	{
		id: 'W3-01',
		moment: 'W3',
		tier: 'SHORT',
		t: { main: 60, short: 45, demo: 45 },
		on: ALL_H,
		hands: false,
		beat: 'H2-01',
		level: 'L4',
		ride: 1,
		rows: ['V.cap.1', 'V.ride.cap.1', 'V.btn.1', 'V.btn.2', 'V3-03.cap.1', 'S1-07.btn.1', 'V.plate.4'],
		strip: ['W3-01.note.1'],
		completes: 'ride_started && true_blood(pressed) && ride_end -> one fade into the section (L3, age 15); W3-01.note.1 the first strip turn of the ride',
	},
	// W4 Steps 1-4 (bio 2026-12-11 v4-script; plan 2.2 option A): each started by the student.
	// Step 1: after the section's dwell one fade into the wall close-up L3W; its first
	// page V4-02.cap.3 (bio defect 19); the press on the patch changes ONLY the «Загвар»
	// marks and the held share at the patch (bio defect 1, J.22 ruling 1); SND-STATE.
	{
		id: 'W4-01',
		moment: 'W4',
		tier: 'SHORT',
		t: { main: 35, short: 30, demo: 20 },
		on: ALL,
		level: 'L3W',
		step: 1,
		rows: ['V.cap.1', 'V4-02.cap.3', 'W4-01.cap.1', 'W4-01.h1.1', 'STEPV.exp.1', 'STEPV.plate.1', 'STEPV.badge.1', 'STEPV.ttl.1'],
		strip: ['STEPV.note.1a', 'STEPV.note.1b'],
		completes: 'select(Closeup_Lining_Site) (hint 1 W4-01.h1.1 + the patch lifted, hint 2 the lift held + SND-UI-HINT2); STEPV.exp.1 after the marks reached 1 (its reading time); skip = lining(1, instant)',
	},
	// T-013 (V6 3.1): H4 "the release test" in place of W4-02 with hands=1 (new on route=hands).
	{
		id: 'H4-01',
		moment: 'W4',
		tier: 'SHORT',
		t: { main: 70, demo: 65 },
		on: ALL_H,
		hands: true,
		beat: 'H4-01',
		level: 'L3W',
		step: 2,
		rows: ['V.cap.1', 'V4-02.cap.3', 'EFRT.fbr.3', ...RANGE(3).map((n) => `RELS.cap.${n}`), 'RELS.h1.1', ...RANGE(3).map((n) => `RELS.fbr.${n}`), 'TIME.cap.1', 'NAV.btn.1', 'STEPV.plate.1', 'STEPV.plate.2', 'STEPV.badge.2', 'STEPV.ttl.2'],
		strip: ['STEPV.note.1a', 'RELS.note.1', 'RELS.note.2', 'RELS.note.3', 'NOTE.note.12'],
		completes: '(guessed or hint 2 + 6 s) && released at both && RELS.fbr.2 && age 25 by the wheel && RELS.fbr.3 && next',
	},
	// Step 2: cholesterol INTO the wall: the close-up's hold 15 -> 25 (demo one stretch to 18.75).
	{
		id: 'W4-02',
		moment: 'W4',
		tier: 'SHORT',
		t: { main: 75, short: 35, demo: 30 },
		on: ALL,
		hands: false,
		beat: 'H4-01',
		level: 'L3W',
		step: 2,
		rows: ['V4-02.cap.2', 'STEPV.exp.2', 'STEPV.plate.2', 'STEPV.badge.2', 'STEPV.ttl.2'],
		strip: ['STEPV.note.1a', 'STEPV.note.1b'],
		completes: "lever(time) stop at the close-up's last age (main, short three stretches to 25; demo one to 18.75); STEPV.exp.2 at that stop (its reading time); SND-STATE stop at each stop (never SND-UI-DONE)",
	},
	// V5 (hands=1): H5 "be the white cell" in place of W4-03 (SCRIPT 47.1, bio
	// Part 1): at the wall close-up the hand leads ONE white cell (taken where
	// it stopped, squeezed between two lining cells, swallowing); the TYPICAL
	// supply fills it whatever the hand does; it calls three more. One line at
	// a time, WCEL.fbr.7 last; no count, no cue. Then one fade to the section.
	{
		id: 'H5-01',
		moment: 'W4',
		tier: 'SHORT',
		t: { main: 85, short: 80, demo: 70 },
		on: ALL_H,
		hands: true,
		beat: 'H5-01',
		level: 'L3W',
		step: 3,
		rows: ['WCEL.cap.1', 'WCEL.cap.2', 'WCEL.cap.3', 'WCEL.h1.1', ...RANGE(7).map((n) => `WCEL.fbr.${n}`), 'STEPV.plate.3', 'STEPV.badge.3', 'STEPV.ttl.3'],
		strip: ['V.note.4', 'WCEL.note.1', 'WCEL.note.2', 'NOTE.note.17'],
		completes:
			'(L3W: the close-up of W4-02, or entered from the section at 15) && hands(cell-taken) && hands(cell-in) && hands(swallow) && FULL (hands(cell-full), the typical supply: whatever the hand does) && the three called (or V5_H5.calledS), then WCEL.fbr.6 and WCEL.fbr.7 LAST; no cue; skip = white.skip() under one cover + WCEL.fbr.4, .6, .7 (those not shown); then one fade to the section',
	},
	// Step 3: a white cell from the blood rolls along the patch, stops, is pressed, goes in
	// (V.note.4 alone on the strip, J.22 ruling 3); one fade back to the section; hold to 35.
	{
		id: 'W4-03',
		moment: 'W4',
		tier: 'SHORT',
		t: { main: 60, short: 55, demo: 35 },
		on: ALL,
		hands: false,
		beat: 'H5-01',
		level: 'L3W',
		step: 3,
		rows: ['W4-03.cap.1', 'W4-03.h1.1', 'V4-02.cap.2', 'STEPV.exp.3', 'STEPV.plate.3', 'STEPV.badge.3', 'STEPV.ttl.3'],
		strip: ['V.note.4'],
		completes: 'select(Cell_White_Closeup) (while it rolls the press waits for its stop) && white_in (STUCK) -> one fade back to the section at the close-up age -> lever(time) stop at 35; STEPV.exp.3 at 35',
	},
	// V5 (hands=1): H6 "turn time, measure, wipe" in place of W4-04 (SCRIPT
	// 47.2, bio Part 2): the student's own "before" at 25 on the caliper, the
	// time wheel to 45 and 65 (a measure at each stop), the wipe at 65, the term.
	{
		id: 'H6-01',
		moment: 'W4',
		tier: 'SHORT',
		t: { main: 100, short: 85, demo: 80 },
		on: ALL_H,
		hands: true,
		beat: 'H6-01',
		level: 'L3',
		step: 4,
		rows: ['TIME.cap.1', 'TIME.cap.2', 'TIME.cap.3', 'TIME.h1.1', 'TIME.tmpl.1', ...RANGE(7).map((n) => `TIME.fbr.${n}`), 'TIME.pan.1', 'TIME.pan.2', 'STEPV.plate.4', 'STEPV.badge.4', 'STEPV.ttl.4'],
		strip: ['NOTE.note.7', 'NOTE.note.12', 'V.note.19', 'TIME.note.1'],
		completes:
			'hands(measured) the "before" (TIME.tmpl.1 {W} = the module\'s own reading) && hands(stop 45) && hands(measured B at 45) && hands(stop 65) && hands(measured B at 65) && hands(wipe-done), then TIME.fbr.5 -> TIME.fbr.6 and TIME.pan.1 + TIME.pan.2 >= V5_H6.termS; skip = time.skip() under one cover + the owed lines (TIME.fbr.2, .3, .6, the term)',
	},
	// Step 4: the plaque grows (45: exp.4a, 65: exp.4b; demo 65: both); «Харьцуулах» 65 <-> 15 (main); KEY.ath.1.
	{
		id: 'W4-04',
		moment: 'W4',
		tier: 'SHORT',
		t: { main: 88, short: 60, demo: 40 },
		on: ALL,
		hands: false,
		beat: 'H6-01',
		level: 'L3',
		step: 4,
		rows: ['V4-02.cap.2', 'STEPV.exp.4a', 'STEPV.exp.4b', 'W4-04.cap.1', 'W4-04.btn.1', 'W4-04.call.1', 'W4-04.call.2', 'KEY.ath.1', 'STEPV.plate.4', 'STEPV.badge.4', 'STEPV.ttl.4'],
		strip: ['V.note.19', 'NOTE.note.12'],
		completes: 'lever(time) stops 45, 65 (demo 65) && (main) select(compare) twice: the section at 15 (W4-04.call.1), then back at 65 (W4-04.call.2), each one covered swap; then KEY.ath.1 >= V4_TIMES.keyTermS before W5 shows a page',
	},
	// V5 (hands=1, s3=play): H7 "be the platelets" in place of W5-01, W6-01
	// and W6-02 (SCRIPT 47.3, bio Part 3): the "what if" entry, the announced
	// tear (far), three platelets placed on the crack by the hand that stands
	// for the flow, the clot by itself, the heart copy's callback, the heart
	// attack, then the embolus as the EARLIER picture (W6-02's drawing).
	{
		id: 'H7-01',
		moment: 'W5',
		tier: 'SHORT',
		t: { main: 180, short: 170, demo: 160 },
		on: ALL_H,
		s3: ['play'],
		hands: true,
		beat: 'H7-01',
		level: 'L3',
		step: 5,
		// T-013 H7+ (V6 3.2): measure, fibrin threads in three stages, the shut, measure.
		rows: ['NOTE.note.33', 'S3-01.btn.1', 'V.calm.2', 'V5-91.pan.1', 'PLAT.cap.1', 'PLAT.cap.2', 'PLAT.cap.3', 'PLAT.h1.1', ...RANGE(12).map((n) => `PLAT.fbr.${n}`), 'HAND.cap.6', 'STRIP.fld.time.8', 'STEPV.plate.5', 'STEPV.badge.5', 'STEPV.ttl.5', 'TIME.cap.2', 'TIME.tmpl.1', 'CLOT.fbr.1', 'CLOT.fbr.4', 'FIBR.cap.1', 'FIBR.cap.2', 'FIBR.h1.1', ...RANGE(4).map((n) => `FIBR.fbr.${n}`), 'NAV.btn.1'],
		lines: { 'HAND.cap.6': [1] },
		strip: ['NOTE.note.33', 'NOTE.note.19', 'NOTE.note.7', 'NOTE.note.34', 'PLAT.note.1', 'PLAT.note.2', 'STEPV.note.5', 'HAND.note.1', 'V.note.16', 'TIME.note.1', 'FIBR.note.1', 'FIBR.note.2', 'FIBR.note.3', 'NOTE.note.6', 'NOTE.note.21'],
		completes:
			'select(UI_S3_Here) (the Skip chip out on the page) && hands(tear) && hands(platelet-held) x3 (hands(plug-start)) && hands(blocked) && hands(callback), the lines to PLAT.fbr.9, setInfarctShown, PLAT.fbr.10 with V.note.16 >= V4_TIMES.infarctNoteS, the tray away, the embolus picture with PLAT.fbr.11, .12 (>= V5_H7.embolusS) at L3 with the section blood hidden under one cover while it stands (shown again under one cover); no cue; skip = platelets.skip() under one cover (or the blocked state) + PLAT.fbr.4, .8, .9, .10 (those not shown); calm "as a diagram": the beat gives way, W5-91 and W6-01 / W6-02 follow',
	},
	// W5 Step 5a: the cap cracks, the clot closes (the "what if"; plate 5 only after its entry)
	{
		id: 'W5-01',
		moment: 'W5',
		tier: 'SHORT',
		t: { main: 90, demo: 60 },
		on: ALL,
		hands: false,
		beat: 'H7-01',
		s3: ['play', 'diagram'],
		level: 'L3',
		step: 5,
		rows: ['NOTE.note.33', 'S3-01.btn.1', 'NAV.btn.3', 'V5-03.fbr.2', 'V5-04.h1.1', 'V5-04.fbr.2', 'V.calm.2', 'STEPV.plate.5', 'STEPV.badge.5', 'STEPV.ttl.5'],
		strip: ['STEPV.note.5'],
		completes: 'select(UI_S3_Here) (the Skip chip is out on this page: skipOffer) && tear_done && lever(clot) stop at fill 1 (s3=diagram: «Үргэлжлүүлэх» diverts to W5-91); STEPV.note.5 from the block to the end of W5',
	},
	{
		id: 'W5-91',
		moment: 'W5',
		tier: 'SHORT',
		t: { main: 35 },
		on: ALL,
		s3: ['play', 'diagram'],
		private: true,
		level: 'L3',
		// SCRIPT 42.2 (bio 2026-12-10 N-6): the route V pages, not S3-91 (no
		// Bat's grandfather, «люмен» or «фибрин» on route V3.1).
		rows: ['V5-91.pan.1', 'V5-91.pan.2', 'V5-91.pan.3', 'V5-91.pan.4'],
		completes: 'page == last (the four still drawings with V5-91.pan.1-4; by the preset or the calm panel\'s "as a diagram")',
	},
	{
		id: 'W5-90',
		moment: 'W5',
		tier: 'SHORT',
		t: { main: 20 },
		on: ALL,
		s3: ['skip'],
		private: true,
		level: 'L3',
		// SCRIPT 42.2 (bio 2026-12-10 N-6): page 1 V5-90.pan.1 (no call line,
		// no patient), page 2 V5-05.fbr.4 (the core idea, the first use of
		// «шигдээс»; at least TAKEAWAY_MIN_S). Only after page 2 may the strip
		// carry V.note.16 (bio lesson-v31 D-3: world.setInfarctShown()).
		rows: ['V5-90.pan.1', 'V5-05.fbr.4', 'NAV.btn.1', 'NAV.btn.3'],
		strip: ['V.note.16'],
		completes: 'select(next) on V5-90.pan.1 && select(UI_Continue) on V5-05.fbr.4 (>= TAKEAWAY_MIN_S; then setInfarctShown, V.note.16 the first strip turn) - the bridge in place of W5 and W6',
	},
	// W6 Step 5b: the heart starves, from outside (L3 -> L2 blocked); 5c the embolus picture
	{
		id: 'W6-01',
		moment: 'W6',
		tier: 'SHORT',
		t: { main: 55, short: 45, demo: 45 },
		on: ALL,
		hands: false,
		beat: 'H7-01',
		s3: ['play', 'diagram'],
		level: 'L2',
		step: 5,
		rows: ['V5-05.cap.1', 'V5-05.fbr.4'],
		lines: { 'V5-05.cap.1': [2] },
		hint: 'V5-05.cap.1',
		strip: ['V.note.16'],
		completes: 'select(Section_Heart) (L3 -> L2 blocked) && select(Model_Heart_Patient_L2) (V5-05.fbr.4 after >= 2 s of overlay; then setInfarctShown: V.note.16 is the FIRST strip turn, and the step returns only after it stood V4_TIMES.infarctNoteS); SND-STATE stop, never SND-UI-DONE',
	},
	{
		id: 'W6-02',
		moment: 'W6',
		tier: 'SHORT',
		t: { main: 20, short: 20 },
		on: MS,
		hands: false,
		beat: 'H7-01',
		s3: ['play', 'diagram'],
		level: 'L2',
		step: 5,
		rows: ['KEY.emb.1', 'NAV.btn.1', 'STRIP.fld.time.8'],
		completes: 'select(next) on the drawing && select(next) on KEY.emb.1 after >= V4_TIMES.embolusS (the still embolus drawing «Загвар» with KEY.emb.1 under the closed glass; after the heart attack page, never as its cause, bio 2.1); pace keeper: dropped > 90 s behind (main)',
	},
	// V5 (hands=1): H8 "you are the doctor" in place of W7-01 (SCRIPT 46.2,
	// bio A.2 / A.3): a model case inside the "what if". The call on the pad
	// (1-0-3), the wire pushed across, the balloon squeezed into the green
	// band, the stent left in, the flow back; then the result line, decided
	// by the call alone. One caption at a time, no page turn; ONE replay
	// offered, with its premise in words (RESC.pan.3; RESC.note.3 through it;
	// RESC.fbr.7 after its result): the balloon again, 15 against 50.
	{
		id: 'H8-01',
		moment: 'W7',
		tier: 'SHORT',
		t: { main: 150, short: 115, demo: 115 },
		on: NO_DEMO5_H,
		hands: true,
		beat: 'H8-01',
		level: 'L3',
		rows: ['RESC.pan.1', ...RANGE(3).map((n) => `RESC.cap.${n}`), ...RANGE(8).map((n) => `RESC.cap.${n + 4}`), 'RESC.pan.2', 'HAND.cap.7', ...RANGE(7).map((n) => `RESC.fbr.${n}`), 'RESC.tmpl.1', 'RESC.pan.3', 'V.btn.5', 'NAV.btn.1', 'V.plate.5'],
		strip: ['NOTE.note.33', ...RANGE(5).map((n) => `RESC.note.${n}`)],
		completes:
			'(from L2: select(Model_Heart_LAD)) && hands(called) && hands(wire-across) && hands(stent-open) && hands(flow-back), then the lines to RESC.fbr.6; ONE replay offered, a choice (SCENES Y.4); no cue of the lesson; skip = rescue.skip(): the section reopened',
	},
	// W7 Open it, side view (L2 -> L3): wire, balloon, stent on the lever
	{
		id: 'W7-01',
		moment: 'W7',
		tier: 'SHORT',
		t: { main: 105, short: 60, demo: 50 },
		on: NO_DEMO5_H,
		hands: false,
		beat: 'H8-01',
		level: 'L3',
		rows: ['V.cap.1', 'V6-01.cap.2', 'V6-01.cap.1', 'V5-04.h1.1', 'V6-02.fbr.2', 'V6-03.fbr.3', 'V.plate.5'],
		lines: { 'V6-01.cap.1': [2] },
		completes: 'select(Model_Heart_LAD) (L2 -> L3) && lever(wire) && lever(balloon) && lever(stent) && flow_back (short, demo: the wire pre-placed); SND-STATE stop at the wire and balloon stops, the "understood" tone with V6-02.fbr.2 at the stent stop',
	},
	// W8 Flow returns, back out to the body; the "what if" closes there (bio defect 3)
	{
		id: 'W8-01',
		moment: 'W8',
		tier: 'SHORT',
		t: { main: 70, short: 40, demo: 35 },
		on: ALL,
		level: 'L0',
		ride: 3,
		rows: ['V.btn.4', 'V.cap.1', 'V6-03.cap.1', 'V.ride.cap.1', 'V.btn.1', 'V.btn.2', 'S5-05.pan.1', 'NAV.btn.1', 'V.plate.6'],
		lines: { 'S5-05.pan.1': [1] },
		completes: 'main: select(«Судсанд орох») && ride_end(L2 reopened); short / demo: select(Section_Heart); then select(Body_Return) && approach_end (L0); then S5-05.pan.1 line 1 (the "what if" closes) && select(next)',
	},
	// V5 (hands=1): HT "the twin experiment" in place of W9-01 and W10-01
	// (outcome O4; SCRIPT 46.3, bio A.4 as changed by ruling R-1, D-059): two
	// twins aged 15, each STANDS FOR 100 people; the student gives each 0-3
	// healthy habit chips, pulls the age control (50 years), sees two arteries
	// and two counts (fixed by the number of chips: 11 / 9 / 7 / 5; a rerun
	// only redraws WHO is marked). Risk, not fate: no cue for either count.
	// T-013 (V6 4): H9 "the habit bench" in place of HT-01 with hands=1 (HT-01 only without the bench).
	{
		id: 'H9-01',
		moment: 'W9',
		tier: 'SHORT',
		t: { main: 150, demo: 125 },
		on: ALL_H,
		hands: true,
		beat: 'H9-01',
		level: 'L3',
		rows: ['TWIN.pan.2', 'HABT.cap.1', 'RND2.cap.1', 'TWIN.cap.1', 'TWIN.tmpl.1', 'TWIN.fig.1', 'TWIN.fbr.1', 'TWIN.fbr.3', 'TWIN.fbr.6', ...RANGE(4).map((n) => `RND2.fbr.${n + 2}`), ...[1, 2, 3, 4, 5, 6, 7, 10, 11].map((n) => `HB15.fbr.${n}`), 'HB15.pan.1', 'HB15.card.1', 'NAV.btn.1', 'V.plate.7'],
		strip: [...RANGE(6).map((n) => `TWIN.note.${n}`), 'HB15.note.1'],
		completes: 'TWIN.pan.2 && 3 tokens off && result && RND2.fbr.3, .4 && next (pocket optional; Дараах rings, then skips)',
	},
	{
		id: 'HT-01',
		moment: 'W9',
		tier: 'SHORT',
		t: { main: 110, short: 80, demo: 80 },
		on: ALL_H,
		hands: true,
		beat: 'HT-01',
		alt: 'H9-01',
		level: 'L3',
		rows: ['TWIN.pan.1', 'TWIN.pan.2', 'TWIN.cap.1', 'TWIN.cap.2', 'TWIN.fig.1', 'TWIN.tmpl.1', ...RANGE(6).map((n) => `TWIN.fbr.${n}`), 'TWIN.btn.1', 'HAB.card.1', 'HAB.card.2', 'HAB.card.3', 'RISK.card.9', 'RISK.card.10', 'RISK.fbw.4', 'V.plate.7'],
		strip: [...RANGE(6).map((n) => `TWIN.note.${n}`), 'V.note.19', 'NOTE.note.12'],
		completes:
			'hands(result) of ONE finished pull with at least one chip on a twin (TWIN.pan.2 read before the handle is let go); the lines after a result by bio R-1; the rerun offered as a line, never required, no ray press (SCENES Y.5); no cue for a count; skip = twin.skip({ keep: true }) under one cover (a finished run of the lab with the chips in its slots), then the required lines of that result, then the lab away',
	},
	// W9 Risk factors (O4): one card at a time, «Болно» / «Болохгүй»; the card always ends in its column
	{
		id: 'W9-01',
		moment: 'W9',
		tier: 'SHORT',
		t: { main: 85, short: 35, demo: 25 },
		on: ALL_H,
		hands: false,
		beat: 'HT-01',
		alt: 'H9-01',
		level: 'END',
		rows: ['RISK.ttl.1', 'RISK.pan.1', 'RISK.hd.1', 'RISK.hd.2', 'RISK.btn.1', 'RISK.btn.2', 'RISK.note.1', ...RANGE(10).map((n) => `RISK.card.${n}`), ...RANGE(5).map((n) => `RISK.fbr.${n}`), ...RANGE(5).map((n) => `RISK.fbw.${n}`), 'RISK.pan.2', 'NAV.btn.1', 'V.plate.7'],
		completes: 'end.enter (one fade to the END state) && choose(risk-can | risk-cannot) for every card of the route (main 10, short 4, demo 3; pace keeper > 120 s behind: 4) && select(continue) on RISK.pan.2 + RISK.note.1',
	},
	// W10 One habit (O4)
	{
		id: 'W10-01',
		moment: 'W10',
		tier: 'SHORT',
		t: { main: 35, short: 25 },
		on: MS,
		hands: false,
		beat: 'HT-01',
		alt: 'H9-01',
		level: 'END',
		rows: ['HAB.pan.1', ...RANGE(4).map((n) => `HAB.card.${n}`), 'HAB.fbr.h1', 'HAB.fbr.h3', 'HAB.fbr.h4', 'HAB.fbr.h5', 'HAB.fbr.1', 'NAV.btn.1', 'NAV.btn.3', 'V.plate.8'],
		completes: 'choose(habit-1..4) (SND-HABIT) && select(next) on its line HAB.fbr.h<n> && select(continue) on HAB.fbr.1; pace keeper: dropped > 150 s behind (main)',
	},
	// W11 The teacher's five questions (quiz=vr): first try scored, one retry, never «Буруу»
	...RANGE(5).map((n) => ({
		id: `W11-0${n}`,
		moment: 'W11',
		tier: 'SHORT',
		t: { main: 22 },
		on: ALL,
		quiz: true,
		level: 'END',
		// A getter: QUIZ.<n>.d is known only once the u02 pack is loaded.
		get rows() {
			return QUIZ_ROWS(n);
		},
		completes: `choose(ans-a|b|c, and ans-d when QUIZ.${n}.d exists) (right: QUIZ.${n}.right; other: QUIZ.${n}.wrong + QUIZ.retry.1 and one more choice; after a second other the key is shown) && select(quiz-next) (out V4_TIMES.quizNextS after the answer)`,
	})),
	{
		id: 'W11-06',
		moment: 'W11',
		tier: 'SHORT',
		t: { main: 15 },
		on: ALL,
		quiz: true,
		level: 'END',
		rows: ['QUIZ.score.tmpl', 'QUIZ.score.5', 'QUIZ.score.34', 'QUIZ.score.02', 'NAV.btn.3'],
		completes: 'select(continue) on the score page (QUIZ.score.tmpl {S} = first-try right answers; the band line; SND-SCORE the same for every band)',
	},
	// W12 Thank you and the call (the body back at rest; the call stays the LAST line)
	{
		id: 'W12-01',
		moment: 'W12',
		tier: 'SHORT',
		t: { main: 25, short: 20, demo: 20 },
		on: ALL_H,
		level: 'L0',
		rows: ['END.pan.1', 'V7-02.fbr.2', 'NAV.btn.4', 'V.plate.10'],
		completes: 'end.leave (the body back at rest) && END.pan.1 (V4_TIMES.thanksS, the "understood" tone) && select(UI_Finish) on V7-02.fbr.2 (the call, last)',
	},
]);

/** The route whose seconds a route uses (demo5 and the hands-on route: the demo's). */
const secondsKey = (route) => (route === 'demo5' || route === 'hands' ? 'demo' : route);

/** Seconds of a step on a route (demo5, hands = the demo's seconds). */
export function stepSeconds(step, route) {
	const key = secondsKey(route);
	return step.t[key] !== undefined ? step.t[key] : step.t.main;
}

/** Ride length (s) of ride n on a route. */
export function rideSeconds(n, route) {
	const r = U02_RIDES[n];
	const key = secondsKey(route);
	return r[key] !== undefined ? r[key] : r.main;
}

/**
 * Whether a step is of the form this visit plays. A step without `hands`
 * is in both. `played` says which hand beats are played: a boolean (all or
 * none) or `(beat) => boolean` (per beat: its world surface is there).
 * `alt` (T-013): a second hand form of the same moment that wins (HT-01
 * gives way to H9-01; W9-01 / W10-01 stand for either).
 */
export function inForm(step, played) {
	if (step.hands === undefined) return true;
	const p = (b) => !!(typeof played === 'function' ? played(b) : played);
	const alt = !!step.alt && p(step.alt);
	return step.hands ? !alt && p(step.beat) : !alt && !p(step.beat);
}

/**
 * Route V forms of Update 01 rows (SCRIPT 42.2, bio 2026-12-10 N-5, N-6):
 * on route V a page built from the left-hand row shows the right-hand row
 * instead. LOG.simp.11 says «бүх дууг» (false once the recorded voice of
 * D-050 ships); route V has no log page in V3.1, and any page it gets
 * later reads V.simp.11. S3-91 / S3-90 name Bat's grandfather, «люмен»,
 * «фибрин» and the call line, which route V3.1 never introduces.
 */
export const U02_ROW_FOR = Object.freeze({
	'LOG.simp.11': 'V.simp.11',
	'S3-91.pan.1': 'V5-91.pan.1',
	'S3-91.pan.2': 'V5-91.pan.2',
	'S3-91.pan.3': 'V5-91.pan.3',
	'S3-91.pan.4': 'V5-91.pan.4',
	'S3-90.pan.1': 'V5-90.pan.1',
	'S3-90.pan.2': 'V5-05.fbr.4',
});

/** The row route V shows for a row id (itself unless U02_ROW_FOR names one). */
export function routeVRow(id) {
	return U02_ROW_FOR[id] || id;
}

/** Every SCRIPT row id the plan shows (for the build's row check): the
 *  steps' rows and strip rows, and the route V forms of U02_ROW_FOR. */
export function planRowIds() {
	const ids = new Set(['V.cap.1', 'V.calm.1', 'V.note.4', 'V.note.9']);
	for (const s of U02_STEPS) {
		for (const r of s.rows) ids.add(r);
		for (const r of s.strip || []) ids.add(r);
	}
	for (const r of Object.values(U02_ROW_FOR)) ids.add(r);
	return [...ids];
}

/**
 * The moments with their steps for one visit. Each step gets `target`
 * (its seconds on the route), `routes` (route.js onRoute reads it) and,
 * for the Scene 3 presets, `offered()`. A moment's budget is the sum of
 * the targets its steps have on the route (the steps of the presets not
 * taken excluded; W5-91 counts only under `s3=diagram`; W11 only with
 * `quiz=vr`).
 * A step with a `hands` field counts only in that form (`inForm`); whether
 * it is OFFERED in a visit is the lesson's call (the beat's world surface
 * must be there: u02-lesson.js, which also keeps the budgets current).
 * @param {string} route
 * @param {string} s3 'play' | 'diagram' | 'skip'
 * @param {string} quiz 'vr' | 'paper' | 'off'
 * @param {boolean | ((beat: string) => boolean)} hands
 */
export function planMoments(route, s3, quiz = 'vr', hands = false) {
	const out = U02_MOMENTS.map((id) => ({ id, steps: [], budget: 0 }));
	const byId = new Map(out.map((m) => [m.id, m]));
	for (const s of U02_STEPS) {
		const m = byId.get(s.moment);
		const offeredS3 = (!s.s3 || s.s3.includes(s3)) && (!s.quiz || quiz === 'vr');
		const step = { ...s, target: stepSeconds(s, route), routes: s.on, offered: () => offeredS3 };
		m.steps.push(step);
		// `counts(played)`: the step's seconds are in its moment's budget.
		const counted = s.on.includes(route) && (s.id === 'W5-91' ? s3 === 'diagram' : s.id === 'W5-01' ? s3 === 'play' : offeredS3);
		step.counts = (played) => counted && inForm(s, played);
		if (step.counts(hands)) m.budget += step.target;
	}
	return out;
}
