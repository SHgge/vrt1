/**
 * @file Calm pause 2 and Scene 4 - tube, balloon, mesh tube (owner:
 * lesson-designer; SCENES C "Calm pause 2" (1:00) and "Scene 4" (5:00);
 * T-006 step 1c: STEP SCRIPTS against the engine API; world, sim, device
 * and sound parts are hooks with stubs until Wave 3B).
 *
 * Completion conditions (SCENES; each by a deliberate action, rule 1):
 *   C2-01  "continue" after 45 s on page 1, "continue" on page 2 (the scale
 *          change happens behind the opaque glass meanwhile)
 *   S4-01  "next" on the first-use page; press the place where the artery
 *          stops on the screen (another place: "blood still gets through
 *          there", try again); "next"
 *   S4-02  (DEEPEN) "next"; choose P4a; "next" on the recorded page and on
 *          "you predicted / you saw"
 *   S4-03  "next"; hold "advance" in up to three stretches; at each fork
 *          press a branch (a wrong one: the wire slides back, one line);
 *          "next" when the wire is through the clot
 *   S4-04  (route variant `S4-04.cap.0` + "next" on routes without S4-01
 *          and S4-03); "next" on the balloon page; hold "inflate" until 3
 *          ticks; press "deflate"; "next" twice
 *   S4-05  "next"; hold the stent's balloon until open; press "withdraw";
 *          "next"
 *   S4-06  press "show the flow"; "next" on the flow caption and on 3 pages
 *          (demo: page 1 only)
 *   S4-07  choose P4b; "look"; "next" on 4 pages (cut, P4b, map, care)
 *   S4-08  the gap word; "save to log"
 *   S4-09  (EXTRA) "look closer", "back"
 * Update 01 plan only (`u01=1`; SCENES U.5): S4-10 (EXTRA, after S4-06) the
 *   ventricles cut across: two presses on the pad's cross-cut target,
 *   `select(UI_Heart_CrossCut) && select(UI_Heart_CrossCut)` (stubbed as
 *   "next" presses until the hearts exist, src/scenes/u01-exhibits.js).
 * Routes: main all (S4-02 DEEPEN); short S4-04 (with S4-04.cap.0), S4-05,
 * S4-06; demo S4-04, S4-06 (page 1); demo5 none.
 */
import {
	BUTTONS,
	cap,
	full,
	pause2Page,
	recapPage,
	recorded,
} from '../ui/story-pages.js';
import {
	P4A_CARDS,
	P4B_ROWS,
	S4_RECAP,
	anglePage,
	cap40,
	otherPlacesPage,
	p4aPage,
	p4bPage,
	stentCutPage,
	strutPage,
	wallPage,
} from '../ui/story-pages-45.js';
import { STRINGS, fill, lines } from '../lesson/strings.js';
import { charsOf, hinter, withStubs } from './pages.js';
import { exhibitAction, u01Exhibits } from './u01-exhibits.js';
import { flowReturn, playCue } from '../audio/engine.js';
import { createCalmPause } from './calm-pause.js';
import { isDemo } from '../lesson/route.js';
import { setCalmOffer } from '../core/session-state.js';
import { stripContent } from './strip-values.js';

const MODEL_MAG = 100;
const PAUSE_S = 45;
/** G-07: the dead part is a little larger if "wait" came first (an
 *  illustration, labelled; teacher preset "one ending", TCH.tch.4). */
const DEAD_SHARE = 0.4;
const DEAD_SHARE_WAITED = 0.5;

/**
 * Parts (src/scenes/world4.js from the owners' Wave 3A APIs):
 *   world4.show(on) -> Promise           the treatment room (under a fade)
 *   world4.focus('screen'|'model')       ONE exhibit in front (world fade)
 *   world4.setCalm(calm)                 the contrast run holds still
 *   world4.screenPmag()                  the picture's own magnification
 *                                        (P-1), computed
 *   world4.setModel(stage)               bio: 'blocked' | 'wire' |
 *                                        'balloon' | 'stent'
 *   world4.fillContrast() -> Promise     bio: the liquid fills the picture
 *   devices4.catheter                    core createCatheterControls:
 *     setMode(m), show(on), setHinted(on), skip(part), reset(); the world
 *     emits { type: 'wire-fork', fork }, { type: 'wire-branch', correct,
 *     branch: 'lcx' | 'rca', action: true }, { type: 'wire-back' },
 *     { type: 'wire-at-block' }, { type: 'balloon-full' },
 *     { type: 'stent-open' }, { type: 'press', id: 'deflate' | 'withdraw' |
 *     'contrast', action: true }
 *   devices4.screen                      core createScreenTargets on the
 *     picture: setTargets('block' | 'forks' | null), setHinted(on); emits
 *     { type: 'press', id: 'angio-block' | 'angio-other', action: true }
 *   devices4.gauge                       core createPressureGauge: show(on)
 *   devices4.monitor                     core monitor: setFlowNoReading(on),
 *     setFlowStory(level, seconds, { from }) -> Promise, zero()
 */
export function createScene4(env) {
	const { stage, log, route } = env;
	const W = withStubs(env.world4, 'world4', {
		show: () => Promise.resolve(),
		focus: () => Promise.resolve(),
		setCalm: undefined,
		screenPmag: () => 4,
		setModel: undefined,
		fillContrast: () => Promise.resolve(),
	});
	const dev = env.devices4 || {};
	const cath = withStubs(dev.catheter, 'catheter', { setMode: undefined, show: undefined, setHinted: undefined, skip: undefined, reset: undefined });
	const screen = withStubs(dev.screen, 'screen', { setTargets: undefined, setHinted: undefined });
	const gauge = withStubs(dev.gauge, 'gauge', { show: undefined });
	// "Tap instead of hold": the stage's ONE tap tab (UI J.12 ruling 2);
	// hint 2 of a hold step offers it and the hint line names it.
	const tap = stage.tapTab;
	const holdHint = (line) => ({ line, plate: cath, tab: tap, tabLine: STRINGS['NAV.h2.1'] });
	const monitor = withStubs(dev.monitor, 'monitor', { setFlowNoReading: undefined, setFlowStory: () => Promise.resolve(), zero: undefined });
	const demo = isDemo(route);
	const figPanel = () => stage.handles.figure.panel;
	/** Update 01 parts (the hearts and the pad; Wave B2). */
	const U = u01Exhibits(env.u01);
	/** U01: Scene 4 on the cutaway at 40x in the room (D-024 item 3). */
	const room = U.room.live;
	const MAG4 = room ? U.cutaway.mag() : MODEL_MAG;
	let heartsActive = false;

	// Label strip (rule 9): the model's 100x, "steps shortened", thinning
	// "not applicable"; the notes take turns per page (UI-52, P-6): the
	// standing NOTE.note.8, and NOTE.note.28 while the picture (another
	// magnification, with its own FOOT) is the exhibit; the monitor note
	// NOTE.note.25 first while the flow returns (S4-06).
	let turns = [''];
	let turn = 0;
	let fresh = true;
	const NOTE = (id) => STRINGS[id];
	function pushStrip() {
		if (heartsActive) return;
		stage.setStrip(stripContent({ mag: MAG4, time: 'shortened', scene4: true, note: turns[turn % turns.length] }));
	}
	function strip(list) {
		const l = Array.isArray(list) ? list : [list];
		if (l.join('|') !== turns.join('|')) {
			turns = l;
			turn = 0;
			fresh = true;
		}
		pushStrip();
	}
	function nextTurn() {
		if (fresh) {
			fresh = false;
			return;
		}
		if (turns.length < 2) return;
		turn++;
		pushStrip();
	}
	// U01 (finding S-9): NOTE.note.30 / .35 in turn while the cutaway's
	// enlarged cells are drawn, NOTE.note.8 only while they are hidden.
	const cellNotes = () => [fill('NOTE.note.30', { CN: String(U.cutaway.N()) })[0], NOTE('NOTE.note.35')];
	const screenNotes = () => (room ? [NOTE('NOTE.note.28'), NOTE('NOTE.note.8')] : [NOTE('NOTE.note.8'), NOTE('NOTE.note.28')]);
	// D-033 (1): NOTE.note.30 ALONE whenever the model's enlarged cells
	// are drawn (UI-121); NOTE.note.8 only while they are hidden.
	const modelNotes = () => (room ? (U.room.cellsInView() ? [cellNotes()[0]] : [NOTE('NOTE.note.8')]) : [NOTE('NOTE.note.8')]);
	async function focus(which) {
		await W.focus(which);
		strip(which === 'screen' ? screenNotes() : modelNotes());
	}
	// The cells appear / go with the model's state: the note follows at once.
	if (room)
		U.room.onCells(() => {
			// The world's exhibit, not the script's: the cutaway comes in in
			// the covered frame of focus('model'), before its fade ends.
			if (!heartsActive && W.exhibit === 'model') strip(modelNotes());
		});

	function show(ctx, page, { type = 'press', hint = {} } = {}) {
		stage.show(page.kind, page.content);
		ctx.page({ type, chars: charsOf(page.content), hint: hinter(stage, hint) });
		nextTurn();
	}
	async function through(ctx, page, id = 'next') {
		show(ctx, page, { hint: { button: id } });
		await ctx.waitPress(id);
	}
	/** A hold step: the caption, then the hold until `until` arrives. */
	async function hold(ctx, page, mode, until, hintLine) {
		cath.setMode(mode);
		cath.show(true);
		// P-4: "tap instead of hold" is the tap tab (its own place), never
		// the caption's button place.
		tap.show(true);
		show(ctx, page, { type: 'find', hint: holdHint(hintLine) });
		await ctx.wait((e) => e.type === until);
		tap.show(false);
	}
	/** Routes without S4-03 (or after its skip): the wire through the clot. */
	function wireInPlace() {
		cath.skip('wire');
		W.setModel('wire');
	}

	// C2-01: a proper calm state; the treatment room is built behind the
	// opaque glass (SCENES: the scale change happens while nothing is
	// visible); page 1's "continue" (after 45 s) turns to page 2.
	const calmP2 = createCalmPause({
		stage,
		log,
		id: 'C2-01',
		logKey: 'pause2',
		pages: [(wc) => pause2Page(1, wc), (wc) => pause2Page(2, wc)],
		seconds: () => (env.pauseSeconds !== undefined ? env.pauseSeconds : PAUSE_S),
		onCovered: () => W.show(true),
	});
	const pause2 = {
		id: 'C2-01',
		tier: 'MAIN',
		target: 60,
		routes: ['main'],
		run: (ctx) => calmP2.run(ctx),
		skip: () => calmP2.skip(),
	};

	let p4a = null;
	let p4b = null;

	const steps = [
		{
			id: 'S4-01',
			tier: 'MAIN',
			target: 25,
			async run(ctx) {
				await focus('screen');
				await through(ctx, anglePage(W.screenPmag()));
				screen.setTargets('block');
				show(ctx, cap('S4-01.cap.1'), { type: 'find', hint: { line: STRINGS['S4-01.h1.1'], plate: screen } });
				for (;;) {
					const e = await ctx.wait((x) => x.type === 'press' && /^angio-/.test(x.id));
					log.firstChoice('S4-01', e.id);
					if (e.id === 'angio-block') break;
					stage.show('caption', { ...cap('S4-01.cap.1').content, hint: STRINGS['S4-01.fbw.1'] });
					ctx.again();
				}
				screen.setTargets(null);
				await through(ctx, full('S4-01.fbr.1'));
			},
			async skip(ctx) {
				screen.setTargets(null);
				await focus('screen');
				await through(ctx, full('S4-01.fbr.1'));
			},
		},
		{
			id: 'S4-02',
			tier: 'DEEPEN',
			target: 25,
			async run(ctx) {
				await through(ctx, full('S4-02.pan.1'));
				show(ctx, p4aPage(), { type: 'predict', hint: { line: STRINGS['PRED.h1.1'], button: 'p4a-1' } });
				const e = await ctx.wait((x) => x.type === 'press' && /^p4a-/.test(x.id));
				p4a = lines(P4A_CARDS.find((c) => c.id === e.id).row).join(' ');
				log.predict('P4a', p4a);
				playCue('SND-PRED-COMMIT');
				await through(ctx, p4aPage(e.id, [BUTTONS.NEXT]));
				await through(ctx, full('S4-02.fbr.1', [BUTTONS.NEXT], { values: { P4a: p4a } }));
			},
			async skip(ctx) {
				log.predict('P4a', null);
				await through(ctx, full('S4-02.fbr.1', [BUTTONS.NEXT], { values: { P4a: STRINGS['PRED.fbr.2'] } }));
			},
		},
		{
			id: 'S4-03',
			tier: 'MAIN',
			target: 60,
			async run(ctx) {
				await focus('screen');
				await through(ctx, full('S4-03.pan.1'));
				W.setModel('wire');
				const c1 = cap('S4-03.cap.1');
				for (;;) {
					// Hold "advance": the stretch ends at a fork or at the block.
					cath.setMode('advance');
					cath.show(true);
					tap.show(true);
					show(ctx, c1, { type: 'find', hint: holdHint(STRINGS['S4-03.h1.1']) });
					const e = await ctx.wait((x) => x.type === 'wire-fork' || x.type === 'wire-at-block');
					tap.show(false);
					if (e.type === 'wire-at-block') break;
					// At the fork: a branch on the picture.
					screen.setTargets('forks');
					show(ctx, c1, { type: 'find', hint: { line: STRINGS['S4-03.cap.1'], plate: screen } });
					for (;;) {
						const b = await ctx.wait((x) => x.type === 'wire-branch');
						if (b.correct) break;
						playCue('SND-S4-SLIDEBACK');
						log.set('wrongBranches', (log.data.wrongBranches || 0) + 1);
						screen.setTargets(null);
						stage.show('caption', { ...c1.content, hint: STRINGS[b.branch === 'rca' ? 'S4-03.fbw.1' : 'S4-03.fbw.2'] });
						ctx.again();
						await ctx.wait((x) => x.type === 'wire-back');
						screen.setTargets('forks');
					}
					screen.setTargets(null);
				}
				cath.setMode(null);
				playCue('SND-S4-CONTACT');
				// The wire in the cut model, through the clot.
				await focus('model');
				await through(ctx, cap('S4-03.fbr.1', { next: true }));
			},
			async skip(ctx) {
				screen.setTargets(null);
				cath.setMode(null);
				tap.show(false);
				wireInPlace();
				await focus('model');
				await through(ctx, cap('S4-03.fbr.1', { next: true }));
			},
		},
		{
			id: 'S4-04',
			tier: 'SHORT',
			target: 35,
			async run(ctx) {
				// Route variant (R-9): routes without S4-01 and S4-03.
				if (route !== 'main') {
					wireInPlace();
					await focus('model');
				} else await focus('model');
				if (route !== 'main' && room) {
					// D-033 (2): S4-04.cap.0 («Өсгөлт 40×» as the BIG line,
					// "the wire is in place") heads the balloon page: one
					// page and one press less on the routes without S4-03.
					const c0 = fill('S4-04.cap.0', { MMAG: String(MAG4) });
					await through(ctx, { kind: 'full', content: { value: c0[0], body: [...c0.slice(1), ...lines('S4-04.pan.1')], buttons: [BUTTONS.NEXT] } });
				} else {
					if (route !== 'main') await through(ctx, cap40(MAG4));
					await through(ctx, full('S4-04.pan.1'));
				}
				W.setModel('balloon');
				gauge.show(true);
				await hold(ctx, cap('S4-04.cap.1'), 'inflate', 'balloon-full', STRINGS['S4-04.h1.1']);
				// After the first balloon the flow is "not measured yet".
				monitor.setFlowNoReading(true);
				cath.setMode('deflate');
				show(ctx, cap('S4-04.cap.2'), { hint: { plate: cath } });
				await ctx.waitPress('deflate');
				playCue('SND-S4-DEFLATE');
				cath.setMode(null);
				gauge.show(false);
				// D-033 (2): the observation and the time label on one page
				// (S4-04.fbr.1 + S4-04.cap.3: three BODY lines, one press less).
				await through(ctx, { kind: 'full', content: { body: [STRINGS['S4-04.fbr.1'], ...lines('S4-04.cap.3')], buttons: [BUTTONS.NEXT] } });
			},
			async skip(ctx) {
				if (route !== 'main') wireInPlace();
				W.setModel('balloon');
				cath.skip('balloon');
				cath.setMode(null);
				tap.show(false);
				gauge.show(false);
				monitor.setFlowNoReading(true);
				await focus('model');
				await through(ctx, full('S4-04.fbr.1'));
			},
		},
		{
			id: 'S4-05',
			tier: 'SHORT',
			target: 30,
			async run(ctx) {
				await focus('model');
				await through(ctx, full('S4-05.pan.1'));
				W.setModel('stent');
				gauge.show(true);
				await hold(ctx, cap('S4-05.cap.1'), 'stent', 'stent-open', STRINGS['S4-05.cap.1']);
				cath.setMode('withdraw');
				show(ctx, cap('S4-05.cap.2'), { hint: { plate: cath } });
				await ctx.waitPress('withdraw');
				playCue('SND-S4-WITHDRAW');
				cath.setMode(null);
				gauge.show(false);
				await through(ctx, cap('S4-05.fbr.1', { next: true }));
			},
			async skip(ctx) {
				W.setModel('stent');
				cath.skip('stent');
				cath.setMode(null);
				tap.show(false);
				gauge.show(false);
				await focus('model');
				await through(ctx, cap('S4-05.fbr.1', { next: true }));
			},
		},
		{
			id: 'S4-06',
			tier: 'SHORT',
			target: 40,
			async run(ctx) {
				await W.focus('screen');
				strip([NOTE('NOTE.note.25'), ...screenNotes()]);
				cath.setMode('contrast');
				cath.show(true);
				show(ctx, cap('S4-06.cap.0'), { hint: { plate: cath } });
				await ctx.waitPress('contrast');
				cath.setMode(null);
				ctx.page({ type: 'watch', chars: 0, hints: false });
				flowReturn();
				monitor.setFlowNoReading(false);
				// bio m-4: the heart goes to (c) reopened when the model's
				// flow is restored (blood reaches the tip again); the press
				// on it later only selects.
				if (room) U.hearts.setState('patient', 'c-reopened');
				await Promise.all([W.fillContrast(), monitor.setFlowStory(0.8, 3, { from: 0 })]);
				if (room) await heartPages(ctx);
				else await flowPages(ctx);
			},
			async skip(ctx) {
				W.setModel('stent');
				cath.setMode(null);
				await W.focus('screen');
				monitor.setFlowNoReading(false);
				W.fillContrast();
				await monitor.setFlowStory(0.8, 0, { from: 0.8 });
				if (room) U.hearts.setState('patient', 'c-reopened');
				if (room) await heartPages(ctx, { skipped: true });
				else await flowPages(ctx);
			},
		},
		{
			// Update 01 (EXTRA): the grandfather's model heart in state (d)
			// cut across, and back (0.3 s cross-fade each way, src/bio).
			id: 'S4-10',
			tier: 'EXTRA',
			target: 25,
			u01: 'only',
			completes: 'select(UI_Heart_CrossCut) && select(UI_Heart_CrossCut)',
			async run(ctx) {
				U.hearts.setState('patient', 'd');
				// bio M-3: the hearts are the exhibit (no picture, no cutaway
				// in front of them), the strip says their values (3×, «Хэдэн
				// сарын дараа», NOTE.note.33 / .31 / .36 in turn) and
				// S4-10.pan.1 stands in the CAPTION layout without a button
				// (SCRIPT 35.3): the cut heart stays in view.
				if (room) {
					await W.focus('hearts');
					heartsActive = true;
					U.room.setExhibit('hearts');
					U.room.pushStrip();
					// The cross-cut target needs a selected heart (src/core pad).
					U.hearts.select('patient');
				}
				const page = room ? { kind: 'caption', content: { mark: 'none', lines: lines('S4-10.pan.1') } } : full('S4-10.pan.1', []);
				try {
					for (const what of ['crosscut:on', 'crosscut:off'])
						await exhibitAction(ctx, stage, U.hearts, {
							page,
							match: (e) => e.type === 'press' && e.id === 'UI_Heart_CrossCut',
							arm: (on) => U.hearts.armPad(on, { supply: false, stairs: false, crossCut: true }),
							what,
						});
				} finally {
					if (room) {
						heartsActive = false;
						U.room.stripOff();
						U.room.setExhibit('cutaway');
						pushStrip();
					}
				}
			},
		},
		{
			id: 'S4-07',
			tier: 'MAIN',
			target: 35,
			async run(ctx) {
				// "Is the deposit gone?" is asked about the model: it is the
				// exhibit from here to the end of the lesson (Scene 5 keeps it).
				await focus('model');
				const q = p4bPage();
				show(ctx, q, { type: 'predict', hint: { line: STRINGS['PRED.h1.1'], button: 'p4b-1' } });
				const e = await ctx.wait((x) => x.type === 'press' && /^p4b-/.test(x.id));
				p4b = STRINGS[P4B_ROWS[Number(e.id.slice(4)) - 1]];
				log.predict('P4b', p4b);
				playCue('SND-PRED-COMMIT');
				await through(ctx, recorded([{ id: 'look', label: STRINGS['S4-07.btn.1'] }]), 'look');
				await afterLook(ctx);
			},
			async skip(ctx) {
				await focus('model');
				log.predict('P4b', null);
				p4b = STRINGS['PRED.fbr.2'];
				await afterLook(ctx);
			},
		},
		{
			id: 'S4-08',
			tier: 'MAIN',
			target: 20,
			async run(ctx) {
				const q = recapPage('S4-08.pan.1', S4_RECAP);
				show(ctx, q, { hint: { button: 'gap-1' } });
				for (;;) {
					const e = await ctx.wait((x) => x.type === 'press' && /^gap-/.test(x.id));
					log.firstChoice('S4-08', e.id);
					if (e.id === 'gap-1') break;
					stage.show('question', { ...q.content, lines: lines('S4-08.fbw.1'), gap: false });
					ctx.again();
				}
				log.recap('S4', STRINGS[S4_RECAP[0]]);
				await through(ctx, full('S4-08.log.1', [BUTTONS.SAVE]), 'save');
				playCue('SND-LOG-SAVE');
				log.save();
			},
			async skip(ctx) {
				log.recap('S4', null);
				await through(ctx, full('S4-08.log.1', [BUTTONS.SAVE]), 'save');
			},
		},
		{
			id: 'S4-09',
			tier: 'EXTRA',
			target: 20,
			async run(ctx) {
				const p = strutPage(figPanel());
				const closed = { ...p, content: { ...p.content, buttons: [{ id: 'closer', label: STRINGS['S4-09.btn.1'] }] } };
				await through(ctx, closed, 'closer');
				await through(ctx, p, 'back');
			},
		},
	];

	async function flowPages(ctx) {
		await through(ctx, cap('S4-06.cap.1', { next: true }));
		// "Every calm panel until the end of S4-06 carries CALM.pan.3."
		const share = env.waitedFirst && env.waitedFirst() ? DEAD_SHARE_WAITED : DEAD_SHARE;
		await through(ctx, wallPage(1, env.oneEnding ? DEAD_SHARE : share));
		if (!demo) {
			await through(ctx, wallPage(2, env.oneEnding ? DEAD_SHARE : share));
			await through(ctx, full('S4-06.pan.2'));
		}
		setCalmOffer({ monitorLines: false });
	}

	/**
	 * S4-06 at the two hearts (SCENES U.6, bio round 4 ruling 2): the cap
	 * of the contrast run; on routes without S0-07 the hearts named
	 * (S4-06.cap.3); a press on the grandfather's heart; page 1 (c)
	 * reopened with S4-06.fig.2; page 2 (d) "months later" with S4-06.pan.1
	 * and S4-06.fbr.2; page 3 S4-06.pan.3 + S4-06.pan.2. The demo: page 1.
	 * `select(UI_Contrast) && select(Model_Heart_Patient) && page == 3`.
	 */
	async function heartPages(ctx, { skipped = false } = {}) {
		await through(ctx, cap('S4-06.cap.1', { next: true }));
		// QA m-7: the picture leaves the room's front under one world fade,
		// so nothing stands in front of the hearts while they are the
		// exhibit (the cutaway stays down too: its cells would take the
		// strip's note slot, D-033 (1)).
		await W.focus('hearts');
		heartsActive = true;
		U.room.setExhibit('hearts');
		U.room.pushStrip();
		try {
			if (!skipped) {
				if (route === 'short') await through(ctx, cap('S4-06.cap.3', { next: true }));
				await exhibitAction(ctx, stage, U.hearts, {
					page: cap('S4-06.cap.2'),
					match: (e) => e.type === 'press' && e.id === 'Model_Heart_Patient',
					arm: (on) => U.hearts.armSelect(on),
					what: 'select:patient',
				});
			}
			U.hearts.setState('patient', 'c-reopened');
			// Page 1 at the hearts: its two sentences as two one-line
			// captions with "next" (line 1 has the full width; line 2 beside
			// the button would overflow), so the reopened heart stays in
			// view while the student reads about it (SCENES U.6 "beside the
			// two hearts"; finding S-2).
			for (const line of lines('S4-06.fig.2'))
				await through(ctx, { kind: 'caption', content: { mark: 'next', lines: [line], button: BUTTONS.NEXT } });
			if (!demo) {
				U.hearts.setState('patient', 'd');
				// Page 2 (bio M-3, SCRIPT 35.1 (3)): two captions with «Дараах»
				// so the heart in state (d) - the scar the page is about -
				// stays in view; the legend's scar entry S4-06.call.1 from
				// S4-06.cap.4 on.
				U.room.setScarLegend(true);
				await through(ctx, cap('S4-06.cap.4', { next: true }));
				await through(ctx, cap('S4-06.cap.5', { next: true }));
				await through(ctx, { kind: 'full', content: { body: [STRINGS['S4-06.pan.3'], ...lines('S4-06.pan.2')], buttons: [BUTTONS.NEXT] } });
			}
		} finally {
			heartsActive = false;
			U.room.stripOff();
			U.room.setExhibit('cutaway');
			// CALM.pan.5 stands in the room until the end of S4-06 (S-12).
			U.room.setWhatIfCalm(false);
			pushStrip();
		}
		setCalmOffer({ monitorLines: false });
	}

	async function afterLook(ctx) {
		// U01 (SCENES U.6 S4-07): "look" turns to the cutaway itself (the
		// stent, the deposit and clot pressed behind the mesh), not a figure.
		if (room) U.cutaway.setState('restored');
		else await through(ctx, stentCutPage());
		await through(ctx, full('S4-07.pan.2', [BUTTONS.NEXT], { values: { P4b: p4b } }));
		await through(ctx, otherPlacesPage());
		await through(ctx, full('S4-07.pan.3'));
	}

	function reset() {
		cath.reset();
		tap.show(false);
		gauge.show(false);
		screen.setTargets(null);
		p4a = null;
		p4b = null;
		turns = [''];
		turn = 0;
		fresh = true;
	}

	stage.onCalm((calm) => W.setCalm(calm));

	const scene4 = {
		id: 4,
		budget: 300,
		steps,
		async enter() {
			await W.show(true);
			// U01: Scene 4's strip is the scene's (the room's notes rest).
			if (room) U.room.stripOff();
			reset();
			W.setModel('blocked');
			// From the blockage: no flow on the monitor until the first
			// balloon; the calm panels say the monitor is paused.
			monitor.zero();
			setCalmOffer({ diagram: false, monitorLines: true });
			strip(screenNotes());
		},
		async exit() {
			cath.setMode(null);
			tap.show(false);
			gauge.show(false);
			screen.setTargets(null);
			stage.show(null);
		},
		async restart() {
			reset();
			W.setModel('blocked');
			monitor.zero();
			await focus('screen');
		},
		todo: () => ({ world4: [...W.todo], catheter: [...cath.todo], screen: [...screen.todo], gauge: [...gauge.todo], monitor: [...monitor.todo], u01: U.todo() }),
	};
	const calmPause2 = {
		id: 'C2',
		budget: 60,
		steps: [pause2],
		async enter() {},
		async exit() {
			stage.show(null);
		},
		async restart() {
			calmP2.reset();
		},
	};
	return { scene4, calmPause2 };
}
