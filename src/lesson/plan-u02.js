/**
 * @file The Update 02 lesson plan as data (owner: lesson-designer; T-008
 * Wave B, SCENES part V, D-036, D-040). Pure functions, no Three.js: the
 * seven moments V0-V7 with their steps V0-01 .. V7-04, tiers, design
 * seconds per route (SCENES V.6, V.7), the level each step stands at
 * (V.4a), the SCRIPT rows its pages show, and its completion condition.
 *
 * Gate: used ONLY with `?preview=1&u02=1` (u02FromLocation in route.js).
 * It is in the boot chunk `boot-u02` with src/scenes/u02-lesson.js and the
 * route V strings (src/lesson/strings-u02.js); nothing of it is in the main
 * chunk (D-037 item 4).
 *
 * Wave B2 (T-008): the steps are SCRIPTED in src/scenes/u02-lesson.js on
 * the world of src/scenes/u02-world.js (body room, levels, ECG, LAD story,
 * rides, cutaway); this file stays the data: ids, tiers, routes, design
 * seconds, the rows each step shows and its completion condition
 * (`completes`, SCENES V.6). The page specs below are the rows' order as
 * planned; the scripts follow them (u02-lesson.js names its exceptions in
 * todo()).
 *
 * Page spec: { rows: [id], value?: level key or 'row' (line 1 of the first
 *   row is the BIG value line, a value caption), title?: id, only?: [n]
 *   (1-based lines of a row to show), buttons?: [id] (labels of the
 *   page's forward buttons; default NAV.btn.1), routes?: [route] }
 */

/** The engine's scene ids of the seven moments (SCENES V.3). */
export const U02_MOMENTS = Object.freeze(['V0', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7']);

/**
 * Magnification per level (SCENES V.4a; ART_BIBLE V.9.4.1): the DESIGN
 * values of the plan. The lesson shows the BUILT values (u02-world.js:
 * L1 / L2 the body world's factor from core's solveBodyLevels, L3 the
 * cutaway's CUTAWAY.magnification, L4 the ride's 2.4 m / 7.8 um at two
 * figures); this table is the plan's reference only.
 */
export const U02_LEVELS = Object.freeze({ room: null, L0: 1, L1: 2.5, L2: 5, L3: 40, W: 20000, L4: 310000 });

const ALL = ['main', 'short', 'demo', 'demo5'];
const MS = ['main', 'short'];
const MAIN = ['main'];
const NO_DEMO5 = ['main', 'short', 'demo'];

/** Ride presets (UI_RULES J.16): `ride=fade` turns every ride into its
 *  still alternative (the SHIPPED form until DC-UI-30 passes). */
export function rideFadeFromLocation(search = typeof location !== 'undefined' ? location.search : '') {
	try {
		return new URLSearchParams(search).get('ride') === 'fade';
	} catch {
		return false;
	}
}

/**
 * The steps in lesson order. `t` = design seconds per route (SCENES V.6
 * "s", V.7 demo list); a route missing from `t` falls back to `t.main`.
 * `on` = the routes that offer the step (V.6 "Routes"). `s3`: the Scene 3
 * presets that offer it (UI-93; default every preset but `skip` for V5).
 */
export const U02_STEPS = Object.freeze([
	// V0 Arrival
	{
		id: 'V0-01',
		moment: 'V0',
		tier: 'SHORT',
		t: { main: 60, short: 45, demo: 10 },
		on: ALL,
		level: 'room',
		pages: [{ rows: ['S0-01.pan.1'] }],
		completes: 'as S0-01: choose(UI_FitCard matching the shown number)',
	},
	{
		id: 'V0-02',
		moment: 'V0',
		tier: 'SHORT',
		t: { main: 20 },
		on: MS,
		level: 'room',
		pages: [{ rows: ['S0-03.pan.1'] }, { rows: ['S0-03.fbr.1'] }],
		completes: 'as S0-03: mode(calm) by a thumb button && select(UI_Continue)',
	},
	{
		id: 'V0-03',
		moment: 'V0',
		tier: 'SHORT',
		t: { main: 15, demo: 10 },
		on: ALL,
		level: 'room',
		pages: [{ rows: ['S0-04.pan.1'] }],
		completes: 'select(UI_Next) (one world fade: the body appears on the plinth)',
	},
	// V1 The body (L0)
	{
		id: 'V1-01',
		moment: 'V1',
		tier: 'SHORT',
		t: { main: 30, demo: 22 },
		on: ALL,
		level: 'L0',
		pages: [{ rows: ['V1-01.cap.1'] }],
		hint: 'V1-01.h1.1',
		completes: 'select(Body_Artery_Exit) (aorta or pulmonary trunk; a vein shows V1-01.fbw.1)',
	},
	{
		id: 'V1-02',
		moment: 'V1',
		tier: 'SHORT',
		t: { main: 15 },
		on: MS,
		level: 'L0',
		pages: [{ rows: ['V1-02.fbr.1'] }],
		completes: 'select(UI_Next)',
	},
	// V2 The heart (L1, then L2)
	{
		id: 'V2-01',
		moment: 'V2',
		tier: 'MAIN',
		t: { main: 25 },
		on: MAIN,
		level: 'L1',
		pages: [{ rows: ['V2-01.cap.1'] }, { value: 'L1', rows: ['V2-01.pan.1'] }],
		prediction: 'PV2',
		completes: 'select(Body_Heart) (fade L0 -> L1) && predict(PV2)',
	},
	{
		id: 'V2-02',
		moment: 'V2',
		tier: 'SHORT',
		t: { main: 25, demo: 23 },
		on: ALL,
		level: 'L2',
		pages: [
			{ rows: ['V2-01.cap.1'], routes: ['short', 'demo', 'demo5'] },
			{ value: 'L2', rows: ['V2-02.cap.1'] },
			{ rows: ['V2-02.fbr.1'], routes: MAIN },
			{ rows: ['V2-02.fbr.2'], routes: ['short', 'demo', 'demo5'] },
		],
		completes: 'select(Model_Heart_LAD) && select(UI_Next) (m: fade L1 -> L2; s, d: the body heart press, fade L0 -> L2)',
	},
	// V3 Ride 1: the healthy artery at 15 (L2 marker, then L4)
	{
		id: 'V3-01',
		moment: 'V3',
		tier: 'SHORT',
		t: { main: 18, demo: 12 },
		on: ALL,
		level: 'L2',
		pages: [{ rows: ['V3-01.cap.1'], buttons: ['V.btn.4'] }],
		completes: 'select(UI_Enter_Artery) (route marker under «Загвар», then one fade to ride 1 START)',
	},
	{
		id: 'V3-02',
		moment: 'V3',
		tier: 'SHORT',
		t: { main: 48, demo: 41 },
		on: ALL,
		level: 'L4',
		ride: 1,
		pages: [{ value: 'L4', rows: ['V.ride.cap.1'], buttons: ['V.btn.1', 'V.btn.2'] }, { rows: ['V3-02.pan.1'] }, { rows: ['V3-02.fbr.1'] }],
		completes: 'ride_arrived(1) && choose(UI_Card_Platelet) && select(UI_Next)',
	},
	{
		id: 'V3-03',
		moment: 'V3',
		tier: 'SHORT',
		t: { main: 15, demo: 12 },
		on: ALL,
		level: 'L4',
		pages: [{ rows: ['V3-03.cap.1'], buttons: ['S1-07.btn.1'] }, { rows: ['V.note.9'] }],
		completes: 'true_blood(on) && select(UI_Next)',
	},
	// V4 Fifty years (W at 20 000x, then the cutaway L3)
	{
		id: 'V4-01',
		moment: 'V4',
		tier: 'SHORT',
		t: { main: 15, demo: 12 },
		on: ALL,
		level: 'W',
		pages: [{ value: 'W', rows: ['V4-01.pan.1'] }],
		prediction: 'PV4',
		completes: 'predict(PV4)',
	},
	{
		id: 'V4-02',
		moment: 'V4',
		tier: 'SHORT',
		t: { main: 20, demo: 16 },
		on: ALL,
		level: 'W',
		run: { from: 15, to: 25 },
		pages: [{ value: 'row', rows: ['S2-03.cap.1'] }, { rows: ['V4-02.fbr.1'] }],
		completes: 'dial(Cockpit_AgeDial) == 25 && select(UI_Next)',
	},
	{
		id: 'V4-03',
		moment: 'V4',
		tier: 'SHORT',
		t: { main: 20, demo: 16 },
		on: ALL,
		level: 'W',
		run: { from: 25, to: 35 },
		pages: [{ value: 'row', rows: ['S2-03.cap.1'] }, { rows: ['V4-03.fbr.1'] }],
		completes: 'dial(Cockpit_AgeDial) == 35 && select(UI_Next)',
	},
	{
		id: 'V4-04',
		moment: 'V4',
		tier: 'SHORT',
		t: { main: 25 },
		on: MS,
		level: 'L3',
		run: { from: 35, to: 45 },
		pages: [{ value: 'row', rows: ['V4-04.cap.1'] }, { rows: ['V4-04.fbr.1'] }],
		completes: 'dial(Cockpit_AgeDial) == 45',
	},
	{
		id: 'V4-05',
		moment: 'V4',
		tier: 'SHORT',
		t: { main: 20, demo: 14 },
		on: ALL,
		level: 'L3',
		run: { from: 45, to: 65, demoFrom: 35 },
		pages: [
			{ rows: ['V4-05.fbr.1'], routes: MS },
			// Demo (no V4-04): the value caption and a one-press line
			// (S2-03.h1.1, PROPOSED for bio), then the cap named (S-5).
			{ value: 'L3', rows: ['S2-03.h1.1'], routes: ['demo', 'demo5'] },
			{ rows: ['V4-05.fbr.2'], routes: ['demo', 'demo5'] },
		],
		completes: 'dial(Cockpit_AgeDial) == 65 && select(UI_Next) (d: one press 35 -> 65)',
	},
	{
		id: 'V4-06',
		moment: 'V4',
		tier: 'DEEPEN',
		t: { main: 30 },
		on: MAIN,
		level: 'L2',
		pages: [{ value: 'L2', rows: ['S0-07.cap.2'] }, { rows: ['S0-07.fbr.2'], only: [2, 3] }, { rows: ['V4-06.pan.1'] }],
		completes: 'select(UI_Heart_Stairs) && page == last',
	},
	// V5 The cap cracks (a "what if"); s3=skip -> V5-90, s3=diagram -> V5-91
	{
		id: 'V5-01',
		moment: 'V5',
		tier: 'SHORT',
		t: { main: 15, demo: 12 },
		on: ALL,
		s3: ['play', 'diagram'],
		level: 'L3',
		pages: [{ title: 'STEP.ttl.3', rows: ['S3-01.pan.1'], buttons: ['S3-01.btn.1', 'S3-01.btn.2'] }],
		completes: 'select(UI_S3_Here) || select(UI_S3_Diagram) (the diagram choice diverts to V5-91, private)',
	},
	{
		id: 'V5-91',
		moment: 'V5',
		tier: 'SHORT',
		t: { main: 35 },
		on: ALL,
		s3: ['diagram'],
		private: true,
		level: 'L3',
		pages: [{ rows: ['S3-91.pan.1'] }, { rows: ['S3-91.pan.2'] }, { rows: ['S3-91.pan.3'] }, { rows: ['S3-91.pan.4'] }],
		completes: 'page == last (the four still drawings in place of V5-02 .. V5-04)',
	},
	{
		id: 'V5-02',
		moment: 'V5',
		tier: 'SHORT',
		t: { main: 38, demo: 12 },
		on: ALL,
		s3: ['play'],
		level: 'L4',
		ride: 2,
		demoNoRide: true,
		pages: [{ value: 'L4', rows: ['V.ride.cap.1'], buttons: ['V.btn.1', 'V.btn.2'] }, { rows: ['S3-02.pan.1'] }],
		prediction: 'P3',
		completes: 'ride_arrived(2) && select(UI_Next) && predict(P3) (d: no ride, a fade)',
	},
	{
		id: 'V5-03',
		moment: 'V5',
		tier: 'SHORT',
		t: { main: 25, demo: 20 },
		on: ALL,
		s3: ['play'],
		level: 'W',
		pages: [{ value: 'W', rows: ['V5-03.fbr.1'] }],
		completes: 'stage_done(V5-03) && select(UI_Next)',
	},
	{
		id: 'V5-04',
		moment: 'V5',
		tier: 'SHORT',
		t: { main: 25, demo: 20 },
		on: ALL,
		s3: ['play'],
		level: 'W',
		pages: [{ rows: ['S3-05.cap.1'] }, { rows: ['V5-04.fbr.1'] }],
		completes: 'dial(Cockpit_TimeDial) == blocked && select(UI_Next)',
	},
	{
		id: 'V5-05',
		moment: 'V5',
		tier: 'SHORT',
		t: { main: 25, demo: 18 },
		on: ALL,
		s3: ['play', 'diagram'],
		level: 'L2',
		pages: [{ value: 'L2', rows: ['V5-05.cap.1'] }, { rows: ['V5-05.fbr.1'] }, { rows: ['V5-05.fbr.3'] }],
		completes: 'select(Model_Heart_Patient) (the in-body heart at L2) && page == last',
	},
	{
		id: 'V5-06',
		moment: 'V5',
		tier: 'DEEPEN',
		t: { main: 35 },
		on: MAIN,
		s3: ['play', 'diagram'],
		level: 'L3',
		pages: [{ title: 'STEP.ttl.4', rows: ['S3-12.cap.1'] }, { rows: ['S3-12.fbr.1'] }, { rows: ['S3-12.cap.2'] }, { rows: ['S3-12.fbr.2'] }],
		completes: 'dial(Cockpit_TimeDial) == mark 2 && page == last',
	},
	{
		id: 'V5-90',
		moment: 'V5',
		tier: 'SHORT',
		t: { main: 20 },
		on: ALL,
		s3: ['skip'],
		private: true,
		level: 'L3',
		pages: [{ rows: ['S3-90.pan.1'] }, { rows: ['S3-90.pan.2'] }],
		completes: 'page == last (the bridge in place of V5-01 .. V5-06)',
	},
	// V6 Doctors open it (L3; ride 3 at L4)
	{
		id: 'V6-01',
		moment: 'V6',
		tier: 'SHORT',
		t: { main: 25, demo: 20 },
		on: NO_DEMO5,
		level: 'L3',
		pages: [
			{ rows: ['C2-01.pan.3'] },
			{ value: 'row', rows: ['V6-01.cap.1'], buttons: ['S4-04.btn.1'] },
			{ rows: ['S4-04.fbr.1'] },
			{ rows: ['S4-04.cap.3'], routes: MS },
		],
		completes: 'select(UI_Next) && balloon_inflated (hold «Хийлэх» <= 5 s; tap=1 press-start, press-stop)',
	},
	{
		id: 'V6-02',
		moment: 'V6',
		tier: 'SHORT',
		t: { main: 15, demo: 12 },
		on: NO_DEMO5,
		level: 'L3',
		pages: [{ rows: ['S4-05.pan.1'], buttons: ['S4-04.btn.1'] }, { rows: ['V6-02.fbr.1'] }],
		completes: 'stent_placed',
	},
	{
		id: 'V6-03',
		moment: 'V6',
		tier: 'MAIN',
		t: { main: 40, short: 15 },
		on: MS,
		level: 'L4',
		ride: 3,
		pages: [
			{ rows: ['V6-03.cap.1'], buttons: ['V.btn.4'], routes: MAIN },
			{ value: 'L4', rows: ['V.ride.cap.1'], buttons: ['V.btn.1', 'V.btn.2'], routes: MAIN },
			{ value: 'L3', rows: ['V6-03.fbr.1'] },
			{ rows: ['S4-06.pan.2'] },
		],
		completes: 'ride_arrived(3) && page == last (s: no ride, the two pages at the cutaway)',
	},
	// V7 Today, and three rules (L2; the finish at L0)
	{
		id: 'V7-01',
		moment: 'V7',
		tier: 'SHORT',
		t: { main: 12, demo: 10 },
		on: ALL,
		level: 'L2',
		pages: [{ title: 'STEP.ttl.5', rows: ['S5-05.pan.1'] }],
		completes: 'select(UI_Next)',
	},
	{
		id: 'V7-02',
		moment: 'V7',
		tier: 'SHORT',
		t: { main: 25, demo: 20 },
		on: ALL,
		level: 'L2',
		pages: [{ rows: ['S5-02.pan.1'] }, { rows: ['S5-02.fbr.1'] }],
		completes: 'choose(UI_Ans_*) && select(UI_Next)',
	},
	{
		id: 'V7-03',
		moment: 'V7',
		tier: 'MAIN',
		t: { main: 30 },
		on: MAIN,
		level: 'L2',
		pages: [{ title: 'S5-03.ttl.1', rows: ['V7-03.pan.1'] }, { rows: ['V7-03.fbr.1'] }, { rows: ['V7-03.fbr.2'] }, { rows: ['V7-03.fbr.3'] }],
		completes: 'cards_turned == 3 && select(UI_Next)',
	},
	{
		id: 'V7-04',
		moment: 'V7',
		tier: 'SHORT',
		t: { main: 25, demo: 8 },
		on: ALL,
		level: 'L0',
		pages: [{ rows: ['S5-04.pan.3'], routes: MS }, { title: 'S5-04.ttl.1', rows: ['S5-04.pan.2'], buttons: ['NAV.btn.4'] }],
		completes: 'select(UI_Finish) (one fade to L0 «1×» for the finish panel)',
	},
]);

/** Seconds of a step on a route (demo5 = the demo's seconds). */
export function stepSeconds(step, route) {
	const key = route === 'demo5' ? 'demo' : route;
	return step.t[key] !== undefined ? step.t[key] : step.t.main;
}

/** The pages of a step on a route (a page may name its routes). */
export function stepPages(step, route) {
	return step.pages.filter((p) => !p.routes || p.routes.includes(route));
}

/** Every SCRIPT row id the plan shows (for the build's row check). */
export function planRowIds() {
	const ids = new Set(['V.cap.1', 'NAV.btn.1', 'PRED.fbr.2']);
	for (const s of U02_STEPS) {
		if (s.hint) ids.add(s.hint);
		for (const p of s.pages) {
			for (const r of p.rows) ids.add(r);
			if (p.title) ids.add(p.title);
			for (const b of p.buttons || []) ids.add(b);
		}
	}
	return [...ids];
}

/**
 * The moments with their steps for one visit. Each step gets `target`
 * (its seconds on the route), `routes` (route.js onRoute reads it) and,
 * for the Scene 3 presets, `offered()`. A moment's budget is the sum of
 * the targets its steps have on the route (DEEPEN included on main;
 * the steps of the presets not taken excluded).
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
		if (s.on.includes(route) && offeredS3) m.budget += step.target;
	}
	return out;
}
