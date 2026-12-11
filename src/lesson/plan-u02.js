/**
 * @file The route V lesson plan as data (owner: lesson-designer; T-009
 * step 3, EXPERIENCE-V3.1 beats W0-W8, D-046, D-047). Pure functions, no
 * Three.js of its own (the two section magnifications below are imported
 * constants; src/bio/wall-closeup.js is in boot-u02 already through the
 * world): the nine moments W0-W8 with their steps, tiers, design seconds
 * per route (EXPERIENCE 1a), the level each step stands at, the SCRIPT
 * rows it shows and its completion condition (`completes`, the DONE line
 * of EXPERIENCE part 1).
 *
 * V3.1 replaces the V0-V7 plan of T-008 (SCENES part V.6; the git tag
 * before T-009 step 3 is the rollback). No question panel, no «Дараах»
 * page: captions come with the picture and leave with the next beat; the
 * presses on text are «Явах», «Энд үзэх», «Судсанд орох» and «Дуусгах»;
 * everything else is a press on the world (a level target or a ring) or
 * a HOLD on the hold lever (src/core/hold-lever.js).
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

import { SECTION_MAGNIFICATION } from '../sim/params-v31.js';
import { WALL_MAGNIFICATION } from '../bio/wall-closeup.js';

/** The engine's scene ids of the nine beats (EXPERIENCE-V3.1 part 1). */
export const U02_MOMENTS = Object.freeze(['W0', 'W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8']);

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
export const U02_LEVELS = Object.freeze({ room: null, L0: 1, L1: 2.5, L2: 5, L3: SECTION_MAGNIFICATION, L3W: WALL_MAGNIFICATION, L4: 310000 });

const ALL = ['main', 'short', 'demo', 'demo5'];
const MS = ['main', 'short'];
const NO_DEMO5 = ['main', 'short', 'demo'];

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

/**
 * The steps in lesson order. `t` = design seconds per route (EXPERIENCE
 * 1a); a route missing from `t` falls back to `t.main`. `on` = the routes
 * that offer the step. `s3`: the Scene 3 presets that offer it (UI-93).
 */
export const U02_STEPS = Object.freeze([
	// W0 Arrive (the room; S0-01 and S0-03 of Scene 0)
	{
		id: 'W0-01',
		moment: 'W0',
		tier: 'SHORT',
		t: { main: 55, short: 45, demo: 10 },
		on: ALL,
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
		rows: ['S0-03.pan.1', 'S0-03.fbr.1'],
		completes: 'as S0-03: mode(calm) by a thumb button && select(UI_Continue)',
	},
	// W1 The living body (L0): the body appears (one fade), the heart is pressed
	{
		id: 'W1-01',
		moment: 'W1',
		tier: 'SHORT',
		t: { main: 60, short: 40, demo: 20 },
		on: ALL,
		level: 'L0',
		rows: ['V2-01.cap.1', 'V1-02.fbr.1'],
		lines: { 'V1-02.fbr.1': [1] },
		hint: 'V2-01.cap.1',
		completes: 'select(Body_Heart) (hint 1 V2-01.cap.1 as a line, hint 2 the ring); V1-02.fbr.1 line 1 after the press',
	},
	// W2 The approach (L0 -> L2, one eased glide; a fade in the fade form)
	{
		id: 'W2-01',
		moment: 'W2',
		tier: 'SHORT',
		t: { main: 45, demo: 35 },
		on: ALL,
		level: 'L2',
		rows: ['V2-02.fbr.2', 'V2-02.cap.1'],
		hint: 'V2-02.cap.1',
		completes: 'approach_end && select(Model_Heart_LAD) (caption V2-02.fbr.2 at the end of the approach)',
	},
	// W3 The ride (L4): «Явах», the «Бодит цус» press, the fade into the section
	{
		id: 'W3-01',
		moment: 'W3',
		tier: 'SHORT',
		t: { main: 60, demo: 45 },
		on: ALL,
		level: 'L4',
		ride: 1,
		rows: ['V.cap.1', 'V.ride.cap.1', 'V.btn.1', 'V.btn.2', 'V3-03.cap.1', 'S1-07.btn.1'],
		completes: 'ride_started && true_blood(pressed) && ride_end -> one fade into the section (L3, age 15)',
	},
	// W4 Fifty years, side view (L3): the hold lever, stops 25 / 35 / 45 / 65 (demo 35 / 65).
	// D-052: 15 -> 25 runs first in the wall close-up L3W (one fade in after
	// the section's dwell, three held stretches of about 4.4 s at 0.75 y/s,
	// demo one 5 s stretch to 18.75; one fade back to the section at the
	// close-up's last stop). Seconds: +20 main / short, +9 demo (two fades,
	// the dwells WALL_CU.dwellS / endDwellS and the held seconds); +8 all
	// routes for the close-up's first page V4-02.cap.3 (SCRIPT 44,
	// readingAllowance(72), narration №46) before the lever appears.
	{
		id: 'W4-01',
		moment: 'W4',
		tier: 'SHORT',
		t: { main: 163, short: 158, demo: 77 },
		on: ALL,
		level: 'L3',
		rows: ['V.cap.1', 'V4-02.cap.3', 'V4-02.cap.2', 'V4-02.fbr.1', 'V4-03.fbr.1', 'V4-05.fbr.2', 'V4-05.fbr.1'],
		lines: { 'V4-02.fbr.1': [2], 'V4-03.fbr.1': [2], 'V4-05.fbr.2': [2], 'V4-05.fbr.1': [2] },
		completes: "lever(time) stop at 65: three holds in the close-up L3W (15 -> 25, its last stop the 25 page; demo one, 15 -> 18.75), then the section's stops from that age (main, short 35 / 45 / 65; demo two, 35 / 65); tap=1 one press each; the fades in and out are the lesson's, never a completion",
	},
	// W5 The cap cracks, the clot closes (L3, the "what if")
	{
		id: 'W5-01',
		moment: 'W5',
		tier: 'SHORT',
		t: { main: 90, demo: 60 },
		on: ALL,
		s3: ['play', 'diagram'],
		level: 'L3',
		rows: ['NOTE.note.33', 'S3-01.btn.1', 'NAV.btn.3', 'V5-03.fbr.2', 'V5-04.h1.1', 'V5-04.fbr.2', 'V.calm.2'],
		completes: 'select(UI_S3_Here) && tear_done && lever(clot) stop at fill 1 (s3=diagram: «Үргэлжлүүлэх» diverts to W5-91)',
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
		completes: 'select(next) on V5-90.pan.1 && select(UI_Continue) on V5-05.fbr.4 (>= TAKEAWAY_MIN_S; then setInfarctShown) - the bridge in place of W5 and W6',
	},
	// W6 The heart starves, from outside (L3 -> L2 blocked)
	{
		id: 'W6-01',
		moment: 'W6',
		tier: 'SHORT',
		t: { main: 60, demo: 45 },
		on: ALL,
		s3: ['play', 'diagram'],
		level: 'L2',
		rows: ['V5-05.cap.1', 'V5-05.fbr.4'],
		lines: { 'V5-05.cap.1': [2] },
		hint: 'V5-05.cap.1',
		strip: ['V.note.16'],
		completes: 'select(Section_Heart) (L3 -> L2 blocked) && select(Model_Heart_Patient_L2) (V5-05.fbr.4 after >= 2 s of overlay; then setInfarctShown: V.note.16 joins the strip)',
	},
	// W7 Open it, side view (L2 -> L3): wire, balloon, stent on the lever
	{
		id: 'W7-01',
		moment: 'W7',
		tier: 'SHORT',
		t: { main: 105, short: 90, demo: 50 },
		on: NO_DEMO5,
		level: 'L3',
		rows: ['V.cap.1', 'V6-01.cap.2', 'V6-01.cap.1', 'V5-04.h1.1', 'V6-02.fbr.2', 'V6-03.fbr.3'],
		lines: { 'V6-01.cap.1': [2] },
		completes: 'select(Model_Heart_LAD) (L2 -> L3) && lever(wire) && lever(balloon) && lever(stent) && flow_back (short, demo: the wire pre-placed)',
	},
	// W8 Flow returns, back out to the body
	{
		id: 'W8-01',
		moment: 'W8',
		tier: 'SHORT',
		t: { main: 70, short: 40, demo: 35 },
		on: ALL,
		level: 'L0',
		ride: 3,
		rows: ['V.btn.4', 'V.cap.1', 'V6-03.cap.1', 'V.ride.cap.1', 'V.btn.1', 'V.btn.2'],
		completes: 'main: select(«Судсанд орох») && ride_end(L2 reopened); short / demo: select(Section_Heart); then select(Body_Return) && approach_end (L0)',
	},
	{
		id: 'W8-02',
		moment: 'W8',
		tier: 'SHORT',
		t: { main: 20 },
		on: ALL,
		level: 'L0',
		rows: ['S5-05.pan.1', 'V7-02.fbr.2', 'NAV.btn.4'],
		lines: { 'S5-05.pan.1': [1] },
		completes: 'select(UI_Finish) (the final caption: S5-05.pan.1 line 1 + V7-02.fbr.2)',
	},
]);

/** Seconds of a step on a route (demo5 = the demo's seconds). */
export function stepSeconds(step, route) {
	const key = route === 'demo5' ? 'demo' : route;
	return step.t[key] !== undefined ? step.t[key] : step.t.main;
}

/** Ride length (s) of ride n on a route. */
export function rideSeconds(n, route) {
	const r = U02_RIDES[n];
	const key = route === 'demo5' ? 'demo' : route;
	return r[key] !== undefined ? r[key] : r.main;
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
	const ids = new Set(['V.cap.1', 'V.calm.1']);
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
 * taken excluded; W5-91 counts only under `s3=diagram`).
 * @param {string} route
 * @param {string} s3 'play' | 'diagram' | 'skip'
 */
export function planMoments(route, s3) {
	const out = U02_MOMENTS.map((id) => ({ id, steps: [], budget: 0 }));
	const byId = new Map(out.map((m) => [m.id, m]));
	for (const s of U02_STEPS) {
		const m = byId.get(s.moment);
		const offeredS3 = !s.s3 || s.s3.includes(s3);
		const step = { ...s, target: stepSeconds(s, route), routes: s.on, offered: () => offeredS3 };
		m.steps.push(step);
		const counted = s.id === 'W5-91' ? s3 === 'diagram' : s.id === 'W5-01' ? s3 === 'play' : offeredS3;
		if (s.on.includes(route) && counted) m.budget += step.target;
	}
	return out;
}
