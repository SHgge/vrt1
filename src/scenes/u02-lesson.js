/**
 * @file The Update 02 lesson (route V) as engine scenes (owner:
 * lesson-designer; T-008 Wave B step 3, SCENES part V). Loaded only with
 * `?preview=1&u02=1`, in the boot chunk `boot-u02` (src/scenes/lesson-app.js
 * awaits it before anything is built), together with the route V strings
 * (src/lesson/strings-u02.js, registered into STRINGS on import) and the
 * plan (src/lesson/plan-u02.js).
 *
 *   const u02 = createU02Lesson({ stage, route });
 *   u02.scenes      the seven moments V0-V7 for createEngine
 *   u02.todo()      what every step still stands in for (stubs)
 *   u02.report()    plan, route, presets, the string pack
 *
 * SKELETON: no part of the owners is wired yet (body, L1 / L2 fades, ride,
 * ECG, cutaway on route V; their notes docs/agent/tasks/T-008-api-*.md).
 * Every step is a STUB: its pages show the plan's SCRIPT rows on the full
 * panel (explain layout, SCRIPT 38.4 / SCENES S-13) with its forward press
 * («Дараах», or the step's own button label: «Судсанд орох», «Явах» /
 * «Цонхоор харах» ...), and the step's real completion condition is
 * recorded in `todo()`. Predictions are not asked on a stub: the feedback
 * rows say «Таамаглаагүй» (PRED.fbr.2), the "no prediction" path. Values
 * marked `design` (the levels' M, the age runs' {MO}) are design values
 * until the owners' parts compute them. Text: SCRIPT rows only.
 */
import { META, STRINGS, fill, groupDigits, lines } from '../lesson/strings.js';
import { U02_LEVELS, planMoments, planRowIds, rideFadeFromLocation, stepPages } from '../lesson/plan-u02.js';
import { charsOf, hinter, termOf } from './pages.js';
import { isDemo, scene3PresetFromLocation } from '../lesson/route.js';
// Importing the pack registers the route V rows into STRINGS / META.
import { PACK } from '../lesson/strings-u02.js';
import { emergencyValues } from '../lesson/emergency.js';

/** The age runs' seconds until sim's route V runs are wired (the sim's
 *  AGE_RUN_SECONDS of Scene 2: 6 s per run); {MO} = months / second of
 *  THIS run (bio S-10). */
const RUN_SECONDS_DESIGN = 6;

/** The forward press of a stub page; a second button (the still
 *  alternative, «Цонхоор харах»; «Зургаар үзэх») is `alt`. */
const FORWARD = 'next';
const ALT = 'alt';

function magText(level) {
	const m = U02_LEVELS[level];
	return m >= 1000 ? groupDigits(m) : String(m);
}

/**
 * @param {{ stage: object, route: string, search?: string }} o
 */
export function createU02Lesson({ stage, route, search }) {
	const missing = planRowIds().filter((id) => !META[id]);
	if (missing.length) throw new Error(`u02: SCRIPT rows missing from the string tables: ${missing.join(', ')}`);
	const s3 = scene3PresetFromLocation(search);
	const rideFade = rideFadeFromLocation(search);
	const demo = isDemo(route);
	const todo = new Map();
	const note = (step, what) => {
		if (!todo.has(step.id)) todo.set(step.id, new Set());
		todo.get(step.id).add(what);
	};

	function values(step, page) {
		const v = {
			...emergencyValues(),
			MMAG: magText('L3'),
			PV2: STRINGS['PRED.fbr.2'],
			PV4: STRINGS['PRED.fbr.2'],
			P3: STRINGS['PRED.fbr.2'],
			P0h: STRINGS['PRED.fbr.2'],
			MO: '',
		};
		if (step.run) {
			const years = step.run.to - (demo && step.run.demoFrom ? step.run.demoFrom : step.run.from);
			v.MO = String(Math.round((years * 12) / RUN_SECONDS_DESIGN));
		}
		if (page.value && page.value !== 'row') v.MAG = magText(page.value);
		return v;
	}

	function rowLines(id, vals) {
		const m = META[id];
		if (!m.placeholders) return lines(id);
		const need = {};
		for (const k of m.placeholders) need[k] = vals[k];
		return fill(id, need);
	}

	/** The full-panel content of one stub page. */
	function content(step, page) {
		const vals = values(step, page);
		const c = { body: [], buttons: [] };
		page.rows.forEach((id, i) => {
			let l = rowLines(id, vals);
			if (page.only) l = page.only.map((n) => l[n - 1]);
			if (i === 0 && page.value === 'row') {
				c.value = l[0];
				l = l.slice(1);
			}
			c.body.push(...l);
			if (!c.term) c.term = termOf(id);
		});
		if (page.value && page.value !== 'row') {
			c.value = fill('V.cap.1', { MAG: vals.MAG })[0];
			note(step, `value:design ${page.value} ${vals.MAG}`);
		}
		if (step.run) note(step, `value:design MO ${vals.MO} (run ${RUN_SECONDS_DESIGN} s)`);
		if (page.title) c.title = [lines(page.title)[0]];
		const labels = page.buttons || ['NAV.btn.1'];
		c.buttons = labels.map((id, i) => ({ id: i === 0 ? FORWARD : ALT, label: lines(id)[0] }));
		return c;
	}

	function stubStep(step) {
		return {
			...step,
			async run(ctx) {
				note(step, `completes: ${step.completes}`);
				if (step.ride) note(step, `ride ${step.ride}: ${rideFade || (demo && step.demoNoRide) ? 'fade' : 'motion'} (stub: no world)`);
				if (step.prediction) note(step, `predict(${step.prediction}) not asked (stub)`);
				const pages = stepPages(step, route);
				for (let i = 0; i < pages.length; i++) {
					const c = content(step, pages[i]);
					stage.show('full', c);
					const hintLine = i === 0 && step.hint ? STRINGS[step.hint] : undefined;
					ctx.page({ type: 'press', chars: charsOf(c), hint: hinter(stage, { line: hintLine, button: FORWARD }) });
					const e = await ctx.wait((x) => x.type === 'press' && (x.id === FORWARD || x.id === ALT));
					if (e.id === ALT) note(step, 'alt pressed (the still / diagram alternative is a stub)');
				}
			},
			skip() {
				note(step, 'skipped (stub: no result state to set)');
			},
		};
	}

	function todoList() {
		const out = {};
		for (const [id, set] of todo) out[id] = [...set];
		return out;
	}

	const moments = planMoments(route, s3).map((m) => ({ ...m, steps: m.steps.map(stubStep) }));

	return {
		scenes: moments,
		/** SCENES V.9 item 4: the pace keeper drops DEEPEN at 60 s behind. */
		deepenBehindS: 60,
		todo: todoList,
		report() {
			return {
				plan: 'u02',
				skeleton: true,
				route,
				s3,
				rideFade,
				pack: PACK,
				budgets: Object.fromEntries(moments.map((m) => [m.id, m.budget])),
				steps: moments.reduce((n, m) => n + m.steps.length, 0),
				todo: todoList(),
			};
		},
	};
}
