/**
 * @file Scene 5 - debrief in the headset (owner: lesson-designer; SCENES C
 * "Scene 5", budget 2:00; T-006 step 1c). Every page is a full panel; the
 * label strip is hidden; the treatment room is still and EMPTY: Scene 4's
 * exhibit (the cut model with its wire, its callout, the picture) leaves
 * under one world fade at the scene's start (QA m-15, bio m-7). Nothing
 * here needs another owner's part except the finish sound (src/audio cues).
 *
 * Completion conditions (SCENES; each by a deliberate action, rule 1):
 *   S5-01  tap the four cards in the order of the story (a wrong order:
 *          the two swapped cards are outlined and the student taps again);
 *          recorded: the first order given
 *   S5-02  choose an answer (any); the life message; "more" (the LIFE
 *          pages) or "next"; recorded: the first choice
 *   S5-03  choose a card (a question with a key); "next" on the feedback
 *   S5-04  "finish" (on every page): page 1 the log; further pages the
 *          saved sentences, "you predicted / you saw", "what we simplified"
 *          (demo: page 1 and the simplification page LOG.simp.12; demo5:
 *          page 1 only); then the finish panel
 * Routes: main all; short and demo S5-04 only.
 */
import { STRINGS, fill } from '../lesson/strings.js';
import {
	casePage,
	finishPage,
	lifeMessagePage,
	lifePage,
	logIntroPage,
	logPage,
	orderPage,
	risk5Page,
	simplifiedPage,
	takeawayPage,
} from '../ui/story-pages-45.js';
import { charsOf, hinter } from './pages.js';
import { enterAudioScene, finishAudio, playCue } from '../audio/engine.js';

/** The story order of S5-01 (fat, thin cap, crack, clot). */
const RIGHT_ORDER = ['story-1', 'story-2', 'story-3', 'story-4'];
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
			id: 'S5-01',
			tier: 'MAIN',
			target: 40,
			async run(ctx) {
				let order = [];
				let first = true;
				let outlined = [];
				show(ctx, orderPage(), { type: 'find', hint: { button: RIGHT_ORDER[0] } });
				for (;;) {
					const e = await ctx.wait((x) => x.type === 'press' && /^story-/.test(x.id));
					if (order.includes(e.id)) continue;
					order.push(e.id);
					// One rising note per card tapped (SOUND_LIST S5: variant 1-4).
					playCue('SND-S5-ORDER', { variant: order.length });
					if (order.length < 4) {
						stage.show('cards', orderPage({ order, outlined: [] }).content);
						ctx.again();
						continue;
					}
					if (first) log.firstChoice('S5-01', order.join(','));
					first = false;
					if (order.every((id, i) => id === RIGHT_ORDER[i])) break;
					// The first two cards out of place are outlined (UI-80).
					outlined = order.filter((id, i) => id !== RIGHT_ORDER[i]).slice(0, 2);
					order = [];
					stage.show('cards', orderPage({ wrong: true, outlined }).content);
					ctx.again();
				}
				// "next" beside the line, not in a row under the cards (C.2a
				// budget 5 with a button row is 3 text lines; QA m-5).
				stage.show('cards', { ...orderPage({ order: RIGHT_ORDER }).content, button: { id: 'next', label: STRINGS['NAV.btn.1'] } });
				ctx.page({ type: 'press', chars: 0, hint: hinter(stage, { button: 'next' }) });
				await ctx.waitPress('next');
			},
			async skip(ctx) {
				log.firstChoice('S5-01', null);
				await through(ctx, { kind: 'cards', content: { ...orderPage({ order: RIGHT_ORDER }).content, button: { id: 'next', label: STRINGS['NAV.btn.1'] } } });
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
			id: 'S5-03',
			tier: 'MAIN',
			target: 20,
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
				if (!finished && route !== 'demo5') await furtherPages(ctx);
				await finish(ctx);
			},
			async skip(ctx) {
				await finish(ctx);
			},
		},
	];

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
			// ends (SOUND_LIST B.10).
			enterAudioScene(5);
			stage.setStrip(null);
			if (env.world4 && env.world4.clearExhibit) await env.world4.clearExhibit();
		},
		async exit() {},
		async restart() {},
	};
}
