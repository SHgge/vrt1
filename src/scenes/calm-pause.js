/**
 * @file A calm pause as a PROPER calm state (owner: lesson-designer; UI_RULES
 * UI-25, SCENES C1-01 and C2-01): session mode 'pause' (src/core
 * session-state), so the glass is opaque, nothing moves, the monitor is
 * drawn PAUSED and the heartbeat is silent - exactly the calm view with a
 * thinking prompt.
 *
 * The pause's own 45 s cannot run on the lesson clock (the engine freezes
 * it in every calm state): it runs on `ctx.restSleep`, a clock that
 * advances only while the session is VISIBLE and in THIS calm state (mode
 * 'pause'); hidden or in the menu it stands still.
 *
 * The pause's pages stand in the calm panel's place (stage.setPausePage):
 * no button until the wait is over; then "continue" with one soft note and
 * one short pulse in each hand (UI-25). On a pause of two pages (C2-01)
 * the first page's "continue" turns the page inside the pause
 * ('pause-next'); the last page's leaves the calm state ('calm-continue').
 * The bar's "Calm view" means nothing in a pause (src/core control bar);
 * "Skip step" ends the pause at once and logs `pause_skipped`; leaving
 * through the menu's "continue" puts the pause back (before and after its
 * wait is over; QA M-1).
 *
 *   const pause = createCalmPause({ stage, log, id: 'C1-01', pages, seconds, onCovered });
 *   step.run = pause.run; step.skip = pause.skip
 */
import { getSessionState, leaveCalm, setMode } from '../core/session-state.js';
import { charsOf } from './pages.js';
import { hapticAll } from '../core/haptics.js';
import { playCue } from '../audio/engine.js';

/**
 * @param {{ stage: object, log: object, id: string,
 *   pages: Array<(withContinue: boolean) => { content: object }>,
 *   seconds: () => number, onCovered?: () => Promise<void> | void,
 *   onEnd?: () => void, logKey: string }} o
 */
export function createCalmPause({ stage, log, id, pages, seconds, onCovered, onEnd, logKey }) {
	let active = false;

	stage.onCalm((_calm, s) => {
		// Left through the menu's "continue": the pause comes back, before
		// AND after its wait is over (QA M-1: after the release the menu's
		// "continue" used to leave an empty view, the step still waiting
		// for the pause's own "continue"). The menu is a calm state too, so
		// nothing moved; the pause page keeps its button once released.
		if (active && s && s.mode === 'running' && s.cause === 'menu-continue') {
			Promise.resolve().then(() => {
				if (active && getSessionState().mode === 'running') setMode('pause', `calm-pause:${id}:resume`);
			});
		}
	});

	/** Page `n` of the pause; its "continue" turns the page or leaves. */
	function pageContent(n, withContinue) {
		const c = pages[n](withContinue).content;
		const last = n === pages.length - 1;
		const buttons = (c.buttons || []).map((b) => ({ ...b, id: last ? 'calm-continue' : 'pause-next', side: 'right' }));
		return { ...c, buttons };
	}

	function end() {
		active = false;
		stage.setPausePage(null);
		if (onEnd) onEnd();
	}

	return {
		get active() {
			return active;
		},
		async run(ctx) {
			active = true;
			const first = pageContent(0, false);
			// No reading page is kept behind the pause (it would come back
			// when the calm state ends).
			stage.show(null);
			stage.setPausePage(first);
			setMode('pause', `calm-pause:${id}`);
			ctx.page({ type: 'watch', chars: charsOf(first), hints: false });
			try {
				// Behind the opaque glass (C2-01: the scene changes there).
				if (onCovered) await onCovered();
				await ctx.restSleep(seconds());
				playCue('SND-UI-HINT1');
				hapticAll('continueReady', stage.interactions.pointers.map((p) => p.controller));
				for (let n = 0; n < pages.length; n++) {
					const c = pageContent(n, true);
					stage.setPausePage(c);
					ctx.page({ type: 'press', chars: charsOf(c), hints: false });
					const last = n === pages.length - 1;
					// The last page always waits for its own press (QA M-1): if
					// the calm state was left some other way, it is put back so
					// that the button the step waits for is on screen.
					if (getSessionState().mode === 'running') setMode('pause', `calm-pause:${id}:page`);
					await ctx.wait((e) => e.type === 'press' && e.id === (last ? 'calm-continue' : 'pause-next'));
				}
			} finally {
				end();
			}
		},
		async skip() {
			end();
			if (getSessionState().mode === 'pause') leaveCalm('skip');
			log.set(logKey, 'pause_skipped');
			if (onCovered) await onCovered();
		},
		/** Menu "start this scene again" or a restart: nothing stays armed. */
		reset() {
			if (active) end();
		},
	};
}
