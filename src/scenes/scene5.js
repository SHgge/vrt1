/**
 * @file Scene 5 - debrief in the headset (owner: lesson-designer; SCENES C
 * "Scene 5", budget 2:00; T-006 step 1c). Every page is a full panel; the
 * label strip is hidden; the treatment room is still and EMPTY: Scene 4's
 * exhibit (the cut model with its wire, its callout, the picture) leaves
 * under one world fade at the scene's start (QA m-15, bio m-7). Nothing
 * here needs another owner's part except the finish sound (src/audio cues).
 *
 * Completion conditions (SCENES; each by a deliberate action, rule 1):
 *   S5-02  choose an answer (any); the life message; "more" (the LIFE
 *          pages) or "next"; recorded: the first choice
 *   S5-03  choose a card (a question with a key); "next" on the feedback
 *   S5-04  "finish" (on every page): page 1 the log; further pages the
 *          saved sentences, "you predicted / you saw", "what we simplified"
 *          (demo: page 1 and the simplification page LOG.simp.12; demo5:
 *          page 1 only); then the finish panel
 * Update 01 plan only (`u01=1`, SCENES U.5 / U.6; src/lesson/plan-u01.js):
 *   S5-05  "next" on page 1 (back to today); then a press on the bin of
 *          each of the five pieces in story order (a wrong bin: S5-05.fbw.1,
 *          the piece stays; after two wrong choices the wrong bins dim);
 *          "next" on the end page: `build_complete == 5 && select(UI_Next)`;
 *          recorded: the first order given. Until the bins exist (Wave B2)
 *          each piece is a "next" press on its feedback page (a stub)
 *   S5-03  "Bat's advice": switch >= 1 card, "run to age 65", the two paths
 *          (panel diagram fallback), the old question and its key, the
 *          hopeful page: `cards_changed >= 1 && select(UI_Run_Path) &&
 *          choose(UI_Risk_*) && page == last`
 *   S5-04  adds the classroom task S5-04.pan.3 before the finish panel
 * S5-01 is retired (SCENES U.7; every S5-01 row retired in SCRIPT 32.6).
 * Routes: main all; short and demo S5-04 only.
 */
import { BUILD_ORDER, exhibitAction, u01Exhibits } from './u01-exhibits.js';
import { BUTTONS, RISK_CARDS, cap, full, pathsFigure, riskPage } from '../ui/story-pages.js';
import { OTHER_PATH_STATE, PLAQUE_STATES_S1 } from '../ui/story-pictures.js';
import { STRINGS, fill, lines } from '../lesson/strings.js';
import {
	casePage,
	classroomTaskPage,
	finishPage,
	lifeMessagePage,
	lifePage,
	logIntroPage,
	logPage,
	risk5Page,
	simplifiedPage,
	takeawayPage,
} from '../ui/story-pages-45.js';
import { charsOf, hinter, runOnClock } from './pages.js';
import { enterAudioScene, finishAudio, playCue, startLapse } from '../audio/engine.js';
import { ageClock } from './strip-values.js';
import { createRunClock } from '../core/run-clock.js';

/** S5-03 (Update 01): the second path redraws in 5 steps of 1 s. */
const MAP_RUN_STEPS = 5;
/** S5-03 on the cutaway (SCENES U.4 table, bio K.2.5 state 16): Bat is 15
 *  today; the unchanged path ends at the model's typical-for-65 form. */
const PATH_FROM = 15;
const PATH_TO = 48;
/** The run's label (bio Wave C B2, QA M-8): Bat's life from 15 to 65 in
 *  the run's seconds - «Секундэд 10 жил» (the model's 48-year form stands
 *  for a typical 65, S2-07.fig.1). */
const PATH_LAPSE = ageClock([{ years: 65 - PATH_FROM, seconds: MAP_RUN_STEPS }]);
/**
 * S5-03's panel-diagram fallback (SCENES U.6) until the cutaway plays the
 * two paths (Wave B2, sim + bio): "the path without the change" a TYPICAL
 * deposit (F-077; drawn from the design table's mark-45 row, outward growth
 * with the channel almost unchanged - never the grandfather's tight
 * narrowing) and "another path" a smaller deposit with the SAME cap (no
 * thicker-cap claim, finding S-5). Illustration only, labelled by
 * S2-07.fig.1; to be replaced by the sim's path states (F-097).
 */
const PATH_UNCHANGED = PLAQUE_STATES_S1[3];
const PATH_OTHER = Object.freeze({ ...OTHER_PATH_STATE, capUm: PLAQUE_STATES_S1[3].capUm });
/** "You predicted / you saw" rows of each prediction (SCRIPT section 16). */
const PREDICTION_PAGES = Object.freeze([
	['P1', 'S1-06.fbr.1'],
	['P2', 'S2-05.pan.1'],
	['P3', 'S3-03.fbr.2'],
	['P3b', 'S3-06.fbr.1'],
	['P4a', 'S4-02.fbr.1'],
	['P4b', 'S4-07.pan.2'],
]);
const TAKEAWAYS = Object.freeze([
	['S1', 'S1-09.log.1'],
	['S2', 'S2-08.log.1'],
	['S3', 'S3-07.log.1'],
	['S4', 'S4-08.log.1'],
]);
const SIMPLIFIED = Object.freeze(Array.from({ length: 18 }, (_, i) => `LOG.simp.${i + 1}`));

/**
 * @param {{ stage, log, route, labels?: { N: number, F: number },
 *   world4?: { clearExhibit?: () => Promise<void> } }} env
 */
export function createScene5(env) {
	const { stage, log, route } = env;
	const U = u01Exhibits(env.u01);
	const figPanel = () => stage.handles.figure.panel;
	// S5-03's path redraw: an authored sequence on a run clock (QA m-8).
	let mapRunStep = -1;
	const mapRun = createRunClock({
		seconds: MAP_RUN_STEPS,
		name: 'S5-03-map',
		onFrame: (t) => {
			// U01: the cutaway runs "the path without the change" from 15 to
			// a TYPICAL deposit for 65 (F-077; the model's 48-year form, an
			// illustration under S2-07.fig.1), blood hidden while it runs.
			// Running to the last frame; the run is ended by the step (so
			// the time-lapse label stands for every frame of the run).
			if (U.room.live) U.cutaway.setAge(PATH_FROM + (PATH_TO - PATH_FROM) * Math.min(1, t / MAP_RUN_STEPS), true, PATH_LAPSE);
			const n = Math.min(MAP_RUN_STEPS, Math.floor(t) + 1);
			if (n === mapRunStep) return;
			mapRunStep = n;
			stage.show('figure', pathsFigure(figPanel(), PATH_UNCHANGED, n / MAP_RUN_STEPS, PATH_OTHER).content);
		},
	});

	function show(ctx, page, { type = 'press', hint = {} } = {}) {
		stage.show(page.kind, page.content);
		ctx.page({ type, chars: charsOf(page.content), hint: hinter(stage, hint) });
	}
	async function through(ctx, page, id = 'next') {
		show(ctx, page, { hint: { button: id } });
		await ctx.waitPress(id);
	}
	/** A page with "next" and "finish": true when the student finished. */
	async function orFinish(ctx, page) {
		show(ctx, page, { hint: { button: 'finish' } });
		const e = await ctx.waitPress('next', 'finish');
		return e.id === 'finish';
	}

	const steps = [
		{
			id: 'S5-05',
			tier: 'MAIN',
			target: 65,
			u01: 'only',
			completes: 'build_complete == 5 && select(UI_Next)',
			async run(ctx) {
				// Page 1: back to today (hearts in state (a), no scar; the
				// cutaway today), title STEP.ttl.5 (SCENES U.3).
				await U.room.toToday();
				U.hearts.setState('healthy', 'a');
				U.hearts.setState('patient', 'a');
				U.cutaway.setState('today');
				const title = STRINGS['STEP.ttl.5'] ? 'STEP.ttl.5' : null;
				await through(ctx, full('S5-05.pan.1', [BUTTONS.NEXT], { title }));
				// The bench under one world fade (xr review 4.3): the hearts
				// leave the stands, the kit bins stand in their places.
				await U.room.toBench();
				const order = [];
				if (!U.bins.live) {
					await stubBuild(ctx, order);
				} else {
					// D-033 (2): a one-line feedback stays on the NEXT bin's
					// caption as its line 1 (the pattern of the wrong-piece
					// caption: feedback + S5-05.cap.1 line 2), no page of its
					// own; a two-line feedback keeps its page.
					let lead = null;
					for (let k = 0; k < BUILD_ORDER.length; k++) {
						const want = BUILD_ORDER[k];
						// Hint 1: S5-05.h1.1 only while the FIRST piece is
						// pending, then S5-05.fbw.1 (SCRIPT condition).
						const hintLine = STRINGS[k === 0 ? 'S5-05.h1.1' : 'S5-05.fbw.1'];
						let page = lead ? { kind: 'caption', content: { mark: 'none', lines: [lead, lines('S5-05.cap.1')[1]] } } : cap('S5-05.cap.1');
						lead = null;
						for (;;) {
							const e = await exhibitAction(ctx, stage, U.bins, {
								page,
								match: (x) => (x.type === 'kit-place' || x.type === 'kit-wrong') && x.action,
								arm: () => {},
								what: `bin:${want.piece}`,
								hint: { line: hintLine },
							});
							order.push(e.key);
							if (e.type === 'kit-place') break;
							playCue('SND-UI-RETRY');
							page = { kind: 'caption', content: { mark: 'none', lines: [...lines('S5-05.fbw.1'), lines('S5-05.cap.1')[1]] } };
						}
						// The piece appears in place and the model plays its
						// step (<= 3 s), then the one-line feedback.
						ctx.page({ type: 'watch', chars: 0, hints: false });
						await ctx.wait((x) => x.type === 'kit-step-end');
						const fb = lines(want.fbr);
						if (fb.length === 1 && k < BUILD_ORDER.length - 1) lead = fb[0];
						else await through(ctx, cap(want.fbr, { next: true }));
					}
				}
				log.firstChoice('S5-05', order.join(','));
				await through(ctx, full('S5-05.pan.2'));
			},
			async skip(ctx) {
				log.firstChoice('S5-05', null);
				await U.room.toBench();
				if (U.bins.live) await U.bins.finishAll();
				else for (const b of BUILD_ORDER) await U.bins.place(b.piece);
				await through(ctx, full('S5-05.pan.2'));
			},
		},
		{
			id: 'S5-02',
			tier: 'MAIN',
			target: 30,
			async run(ctx) {
				show(ctx, casePage(), { hint: { button: 'case-1' } });
				const e = await ctx.wait((x) => x.type === 'press' && /^case-/.test(x.id));
				log.firstChoice('S5-02', e.id);
				await lifeMessage(ctx);
			},
			async skip(ctx) {
				await lifeMessage(ctx);
			},
		},
		{
			// Update 01 "Bat's advice" (SCENES U.6): S2-07's cards and run,
			// forward-looking for Bat (F-193), then the old question.
			id: 'S5-03',
			tier: 'MAIN',
			target: 35,
			u01: 'only',
			completes: 'cards_changed >= 1 && select(UI_Run_Path) && choose(UI_Risk_*) && page == last',
			async run(ctx) {
				// U01: back at the exhibit bench, the cutaway at 15 (Bat today).
				if (U.room.live) {
					await U.room.toExhibit({ model: 'age15' });
					U.room.setExhibit('cutaway');
				}
				const switched = [];
				// Hint 1 S5-03.h1.1 only while no card is switched; then the
				// ladder goes to hint 2 on "run" (SCRIPT 33 condition).
				const cardHint = () => (switched.length ? { button: 'run-path', onLevel: (l) => l === 1 && stage.pulse('run-path') } : { line: STRINGS['S5-03.h1.1'], button: 'risk-1' });
				show(ctx, riskPage(switched), { hint: cardHint() });
				for (;;) {
					const e = await ctx.wait((x) => x.type === 'press' && (/^risk-/.test(x.id) || x.id === 'run-path'));
					if (e.id === 'run-path') {
						if (switched.length) break;
						ctx.again();
						continue;
					}
					const k = switched.indexOf(e.id);
					if (k >= 0) switched.splice(k, 1);
					else switched.push(e.id);
					// The line changes with the switch: a new page (its own
					// reading allowance and hint ladder).
					show(ctx, riskPage(switched), { hint: cardHint() });
				}
				log.set('s5Cards', switched.map((id) => RISK_CARDS.find((c) => c.id === id).row));
				ctx.page({ type: 'watch', chars: 0, hints: false });
				startLapse('map', MAP_RUN_STEPS, { object: stage.handles.figure.mesh });
				mapRunStep = -1;
				try {
					await runOnClock(ctx, stage, mapRun, MAP_RUN_STEPS);
					// The run's last frame stands at its end age, still
					// labelled as the time-lapse, before the label changes.
					if (U.room.live) U.cutaway.setAge(PATH_TO, true, PATH_LAPSE);
					await ctx.sleep(0.5);
				} finally {
					if (U.room.live) U.cutaway.setAge(PATH_TO, false);
				}
				if (U.room.live) U.cutaway.setState('path65typical');
				await through(ctx, pathsFigure(figPanel(), PATH_UNCHANGED, 1, PATH_OTHER));
				show(ctx, risk5Page(), { hint: { button: 'r5-3' } });
				const e = await ctx.wait((x) => x.type === 'press' && /^r5-/.test(x.id));
				log.firstChoice('S5-03', e.id);
				await through(ctx, risk5Page(e.id));
				// S5-03.ttl.1 «Батын зөвлөгөө» has no room on the card page
				// (C.2a); it titles the last page (story-pages riskPage).
				await through(ctx, full('S2-07.pan.3', [BUTTONS.NEXT], { title: 'S5-03.ttl.1' }));
			},
			async skip(ctx) {
				log.set('s5Cards', null);
				await through(ctx, pathsFigure(figPanel(), PATH_UNCHANGED, 1, PATH_OTHER));
				await through(ctx, risk5Page('r5-3'));
			},
		},
		{
			id: 'S5-03',
			tier: 'MAIN',
			target: 20,
			u01: 'never',
			async run(ctx) {
				show(ctx, risk5Page(), { hint: { button: 'r5-3' } });
				const e = await ctx.wait((x) => x.type === 'press' && /^r5-/.test(x.id));
				log.firstChoice('S5-03', e.id);
				await through(ctx, risk5Page(e.id));
			},
			async skip(ctx) {
				await through(ctx, risk5Page('r5-3'));
			},
		},
		{
			id: 'S5-04',
			tier: 'SHORT',
			target: 25,
			async run(ctx) {
				playCue('SND-S5-LOG');
				const finished = (await orFinish(ctx, logIntroPage())) || (await orFinish(ctx, logPage(log.summary())));
				// D-033 (2): the Update 01 demo ends at page 1 (as demo5).
				if (!finished && route !== 'demo5' && !(env.u01Plan && route === 'demo')) await furtherPages(ctx);
				await finish(ctx);
			},
			async skip(ctx) {
				await finish(ctx);
			},
		},
	];

	/** Without the kit (a stub run): each piece is a "next" press on its
	 *  feedback page (src/scenes/u01-exhibits.js). */
	async function stubBuild(ctx, order) {
		for (const want of BUILD_ORDER) {
			await exhibitAction(ctx, stage, U.bins, { page: cap('S5-05.cap.1'), what: `bin:${want.piece}` });
			order.push(want.piece);
			await U.bins.place(want.piece);
			await through(ctx, cap(want.fbr, { next: true }));
		}
	}

	async function lifeMessage(ctx) {
		show(ctx, lifeMessagePage(), { hint: { button: 'next' } });
		const m = await ctx.waitPress('more', 'next');
		if (m.id === 'more') {
			await through(ctx, lifePage(1));
			await through(ctx, lifePage(2));
			await through(ctx, lifePage(3), 'continue');
		}
	}

	/** The optional pages; "finish" on every one ends the log. */
	async function furtherPages(ctx) {
		if (route === 'demo') {
			await orFinish(ctx, simplifiedPage('LOG.simp.12'));
			return;
		}
		for (const [scene, row] of TAKEAWAYS) if (log.data.recaps[scene] && (await orFinish(ctx, takeawayPage(row)))) return;
		for (const [p, row] of PREDICTION_PAGES) {
			if (!(p in log.data.predictions)) continue;
			const option = log.data.predictions[p] || STRINGS['PRED.fbr.2'];
			const page = { kind: 'full', content: { body: fill(row, { [p]: option }), buttons: [{ id: 'finish', label: STRINGS['NAV.btn.4'], side: 'left' }, { id: 'next', label: STRINGS['NAV.btn.1'] }] } };
			if (await orFinish(ctx, page)) return;
		}
		const values = { N: (env.labels && env.labels.N) || 520, F: (env.labels && env.labels.F) || '5 000' };
		for (const row of SIMPLIFIED) if (await orFinish(ctx, simplifiedPage(row, values))) return;
	}

	async function finish(ctx) {
		// Update 01 (SCENES U.6): the classroom task on every route.
		// Not on the jury demo (D-033 (2) trim: the task is for a class).
		if (env.u01Plan && route !== 'demo' && route !== 'demo5') await through(ctx, classroomTaskPage());
		finishAudio();
		log.save();
		stage.show('system', finishPage().content);
		ctx.page({ type: 'watch', chars: 0, hints: false });
	}

	return {
		id: 5,
		budget: 120,
		steps,
		async enter() {
			// The treatment room stays, still; the bed fades, the heartbeat
			// ends (SOUND_LIST B.10). U01: the room and its stands stay; the
			// "what if" calm lines end with S4-06 (finding S-12).
			if (U.room.live) U.room.setWhatIfCalm(false);
			else enterAudioScene(5);
			stage.setStrip(null);
			// D-033 (1): in the room the strip stands (the cutaway's cells).
			if (U.room.live) {
				U.room.setExhibit('cutaway');
				U.room.pushStrip();
			}
			if (env.world4 && env.world4.clearExhibit) await env.world4.clearExhibit();
		},
		async exit() {
			mapRun.cancel();
		},
		async restart() {
			mapRun.cancel();
		},
		todo: () => ({ u01: U.todo() }),
	};
}
