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
import { STRINGS, lines } from '../lesson/strings.js';
import { charsOf, hinter, withStubs } from './pages.js';
import { isDemo } from '../lesson/route.js';
import { playCue } from '../audio/engine.js';
import { stripContent } from './strip-values.js';

const MODEL_MAG = 100;
const PAUSE_S = 45;
/** G-07: the dead part is a little larger if "wait" came first (an
 *  illustration, labelled; teacher preset "one ending", TCH.tch.4). */
const DEAD_SHARE = 0.4;
const DEAD_SHARE_WAITED = 0.5;

/**
 * Parts (Wave 3B; names of the owners' APIs as built in Wave 3A):
 *   world4.show(on), setCalm(calm)       bio: the treatment room, the
 *                                        cut model (wire, balloon, stent
 *                                        states from the catheter values)
 *   world4.screenPmag()                  bio: the screen picture's own
 *                                        magnification (P-1), computed
 *   world4.setModel(stage)               bio: 'blocked' | 'wire' |
 *                                        'balloon' | 'stent' (skip path)
 *   world4.fillContrast() -> Promise     bio: the liquid fills the picture
 *   devices4.catheter                    core createCatheterControls:
 *     setMode('advance'|'inflate'|'deflate'|'stent'|'withdraw'|'contrast'),
 *     show(on), setHinted(on); emits { type: 'wire-fork', fork },
 *     { type: 'wire-wrong', branch }, { type: 'wire-at-block' },
 *     { type: 'balloon-full' } (3 ticks), { type: 'stent-open' },
 *     { type: 'press', id: 'deflate' | 'withdraw' | 'contrast', action }
 *   devices4.screen                      core createScreenTargets on the
 *     artery-picture screen: setTargets('block' | 'forks' | null); emits
 *     { type: 'press', id: 'angio-block' | 'angio-other' | 'branch-<id>' }
 *   devices4.gauge                       core createPressureGauge: show(on)
 *   devices4.monitor                     core monitor: setFlowNoReading(on),
 *     setFlowStory(level, seconds, { from }) -> Promise
 *   devices4.pause(on)                   core session-state 'pause' mode
 */
export function createScene4(env) {
	const { stage, log, route } = env;
	const W = withStubs(env.world4, 'world4', {
		show: undefined,
		setCalm: undefined,
		screenPmag: () => 3,
		setModel: undefined,
		fillContrast: () => Promise.resolve(),
	});
	const dev = env.devices4 || {};
	const cath = withStubs(dev.catheter, 'catheter', { setMode: undefined, show: undefined, setHinted: undefined });
	const screen = withStubs(dev.screen, 'screen', { setTargets: undefined });
	const gauge = withStubs(dev.gauge, 'gauge', { show: undefined });
	const monitor = withStubs(dev.monitor, 'monitor', { setFlowNoReading: undefined, setFlowStory: () => Promise.resolve() });
	const D = withStubs(dev, 'devices4', { pause: undefined });
	const demo = isDemo(route);
	const figPanel = () => stage.handles.figure.panel;

	let note = '';
	function strip(n = note, mag = MODEL_MAG) {
		note = n;
		stage.setStrip(stripContent({ mag, time: 'shortened', scene4: true, note }));
	}
	function show(ctx, page, { type = 'press', hint = {} } = {}) {
		stage.show(page.kind, page.content);
		ctx.page({ type, chars: charsOf(page.content), hint: hinter(stage, hint) });
	}
	async function through(ctx, page, id = 'next') {
		show(ctx, page, { hint: { button: id } });
		await ctx.waitPress(id);
	}
	/** A hold step: the caption, then the hold until `until` arrives. */
	async function hold(ctx, page, mode, until, hintLine) {
		cath.setMode(mode);
		cath.show(true);
		// P-4: "tap instead of hold" needs its own place (not the caption's
		// button place): Wave 3B with xr-interaction-engineer.
		show(ctx, page, { type: 'find', hint: { line: hintLine, plate: cath } });
		await ctx.wait((e) => e.type === until);
	}

	const pause2 = {
		id: 'C2-01',
		tier: 'MAIN',
		target: 60,
		routes: ['main'],
		async run(ctx) {
			D.pause(true);
			show(ctx, pause2Page(1, false), { type: 'watch' });
			await ctx.sleep(env.pauseSeconds !== undefined ? env.pauseSeconds : PAUSE_S);
			playCue('SND-UI-HINT1');
			await through(ctx, pause2Page(1, true), 'continue');
			await through(ctx, pause2Page(2, true), 'continue');
			D.pause(false);
		},
		async skip() {
			D.pause(false);
		},
	};

	let p4a = null;
	let p4b = null;

	const steps = [
		{
			id: 'S4-01',
			tier: 'MAIN',
			target: 25,
			async run(ctx) {
				strip(STRINGS['NOTE.note.8'], 1);
				await through(ctx, anglePage(W.screenPmag()));
				screen.setTargets('block');
				show(ctx, cap('S4-01.cap.1'), { type: 'find', hint: { line: STRINGS['S4-01.h1.1'] } });
				for (;;) {
					const e = await ctx.wait((x) => x.type === 'press' && /^angio-/.test(x.id));
					log.firstChoice('S4-01', e.id);
					if (e.id === 'angio-block') break;
					stage.show('caption', { ...cap('S4-01.cap.1').content, hint: STRINGS['S4-01.fbw.1'] });
					ctx.again();
				}
				screen.setTargets(null);
				await through(ctx, full('S4-01.fbr.1'));
				strip(STRINGS['NOTE.note.8']);
			},
			async skip(ctx) {
				screen.setTargets(null);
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
				await through(ctx, full('S4-03.pan.1'));
				playCue('SND-S4-WIRE');
				for (;;) {
					await hold(ctx, cap('S4-03.cap.1'), 'advance', 'wire-fork', STRINGS['S4-03.h1.1']);
					screen.setTargets('forks');
					const e = await ctx.wait((x) => x.type === 'wire-wrong' || x.type === 'wire-at-block' || x.type === 'wire-on');
					screen.setTargets(null);
					if (e.type === 'wire-at-block') break;
					if (e.type === 'wire-wrong') {
						playCue('SND-S4-SLIDEBACK');
						log.set('wrongBranches', (log.data.wrongBranches || 0) + 1);
						const row = e.branch === 'rca' ? 'S4-03.fbw.1' : 'S4-03.fbw.2';
						stage.show('caption', { ...cap('S4-03.cap.1').content, hint: STRINGS[row] });
						ctx.again();
					}
				}
				cath.show(false);
				playCue('SND-S4-CONTACT');
				await through(ctx, cap('S4-03.fbr.1', { next: true }));
			},
			async skip(ctx) {
				W.setModel('wire');
				cath.show(false);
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
					W.setModel('wire');
					strip(STRINGS['NOTE.note.8']);
					await through(ctx, cap40());
				}
				await through(ctx, full('S4-04.pan.1'));
				gauge.show(true);
				playCue('SND-S4-INFLATE');
				await hold(ctx, cap('S4-04.cap.1'), 'inflate', 'balloon-full', STRINGS['S4-04.h1.1']);
				// After the first balloon the flow is "not measured yet".
				monitor.setFlowNoReading(true);
				cath.setMode('deflate');
				show(ctx, cap('S4-04.cap.2'), { hint: { plate: cath } });
				await ctx.waitPress('deflate');
				playCue('SND-S4-DEFLATE');
				gauge.show(false);
				await through(ctx, full('S4-04.fbr.1'));
				await through(ctx, cap('S4-04.cap.3'));
			},
			async skip(ctx) {
				W.setModel('balloon');
				gauge.show(false);
				monitor.setFlowNoReading(true);
				await through(ctx, full('S4-04.fbr.1'));
			},
		},
		{
			id: 'S4-05',
			tier: 'SHORT',
			target: 30,
			async run(ctx) {
				await through(ctx, full('S4-05.pan.1'));
				gauge.show(true);
				await hold(ctx, cap('S4-05.cap.1'), 'stent', 'stent-open', STRINGS['S4-05.cap.1']);
				playCue('SND-S4-STENT');
				cath.setMode('withdraw');
				show(ctx, cap('S4-05.cap.2'), { hint: { plate: cath } });
				await ctx.waitPress('withdraw');
				playCue('SND-S4-WITHDRAW');
				gauge.show(false);
				await through(ctx, cap('S4-05.fbr.1'));
			},
			async skip(ctx) {
				W.setModel('stent');
				gauge.show(false);
				cath.show(false);
				await through(ctx, cap('S4-05.fbr.1'));
			},
		},
		{
			id: 'S4-06',
			tier: 'SHORT',
			target: 40,
			async run(ctx) {
				cath.setMode('contrast');
				cath.show(true);
				strip(STRINGS['NOTE.note.25']);
				show(ctx, cap('S4-06.cap.0'), { hint: { plate: cath } });
				await ctx.waitPress('contrast');
				cath.show(false);
				ctx.page({ type: 'watch', chars: 0, hints: false });
				playCue('SND-S4-RETURN');
				monitor.setFlowNoReading(false);
				await Promise.all([W.fillContrast(), monitor.setFlowStory(0.8, 3, { from: 0 })]);
				await flowPages(ctx);
			},
			async skip(ctx) {
				W.setModel('stent');
				monitor.setFlowNoReading(false);
				await monitor.setFlowStory(0.8, 0, { from: 0.8 });
				await flowPages(ctx);
			},
		},
		{
			id: 'S4-07',
			tier: 'MAIN',
			target: 35,
			async run(ctx) {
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
		await through(ctx, cap('S4-06.cap.1'));
		const share = env.waitedFirst && env.waitedFirst() ? DEAD_SHARE_WAITED : DEAD_SHARE;
		await through(ctx, wallPage(1, env.oneEnding ? DEAD_SHARE : share));
		if (demo) return;
		await through(ctx, wallPage(2, env.oneEnding ? DEAD_SHARE : share));
		await through(ctx, full('S4-06.pan.2'));
	}

	async function afterLook(ctx) {
		await through(ctx, stentCutPage());
		await through(ctx, full('S4-07.pan.2', [BUTTONS.NEXT], { values: { P4b: p4b } }));
		await through(ctx, otherPlacesPage());
		await through(ctx, full('S4-07.pan.3'));
	}

	function reset() {
		cath.show(false);
		gauge.show(false);
		screen.setTargets(null);
		p4a = null;
		p4b = null;
		note = '';
	}

	stage.onCalm((calm) => W.setCalm(calm));

	const scene4 = {
		id: 4,
		budget: 300,
		steps,
		async enter() {
			W.show(true);
			reset();
			strip(STRINGS['NOTE.note.8']);
		},
		async exit() {
			cath.show(false);
			gauge.show(false);
			stage.show(null);
		},
		async restart() {
			reset();
		},
		todo: () => ({ world4: [...W.todo], catheter: [...cath.todo], screen: [...screen.todo], gauge: [...gauge.todo], monitor: [...monitor.todo], devices4: [...D.todo] }),
	};
	const calmPause2 = { id: 'C2', budget: 60, steps: [pause2], async enter() {}, async exit() { stage.show(null); } };
	return { scene4, calmPause2 };
}
