/**
 * @file The hand beats of route V (owner: lesson-designer; T-011 phase 1b,
 * D-057, D-058; docs/lesson/V5-HANDS-ON-STUDY.md C.3; SCRIPT 46.1; bio
 * review 2026-12-12 part A.1). Loaded ONLY with `hands=1`, in the hands
 * layer's lazy chunk (src/scenes/u02-lesson.js imports it dynamically), so
 * route V4 carries none of it.
 *
 *   const beats = createHandBeats({ stage, world, log, ... });
 *   beats.scripts          { 'H0-01', 'H1-01' }: run / skip / offered, like
 *                          the step scripts of u02-lesson.js
 *   beats.update(delta)    per frame while the lesson clock runs
 *   beats.restart(moment)  «Дахин» on the moment: the copy / the pair away
 *   beats.report()         { h0, h1 }: what was logged (log.v4)
 *
 * H0-01, the first minute with the hands: the world's ball and ring
 * (`world.hands.onboard()`). No text: the world shows the gesture.
 *
 * H1-01, "the heart in your hands" (in place of W1-01 and W2-01): the body
 * appears, the life-size COPY of its heart is taken from its stand, its
 * marked coronary artery is shut with the finger, the fed area's motion
 * falls in real time, the hand lets go. ONE line of SCRIPT 46.1 on screen
 * at a time and never a page turn:
 *   HAND.cap.1                until the copy is in a hand
 *   HAND.cap.2, .3, .4        watched for their reading time (once); a
 *                             shut artery cuts them short
 *   HAND.cap.5                until the artery is shut
 *   HAND.cap.6                while it is shut, to the fall (line 2, the
 *                             "20 seconds", only in real time: bio A.1)
 *   HAND.fbr.1, HAND.cap.7    the fall reached; then "let go"
 *   HAND.fbr.4                after EVERY release (required, bio A.1)
 *   HAND.fbr.3                until the motion is seen to return
 * A release before the fall: HAND.fbr.4, then HAND.cap.5 again (the sim
 * keeps the muscle's debt, so the second pinch is shorter); after
 * V5_H1.skipAfterEarly of them the Skip chip is out. Strip notes, pinned
 * with their line: HAND.note.1 while the copy is held; HAND.note.2 and
 * HAND.note.3 with the pinch, only at time scale 1. HAND.fbr.2 is NOT
 * shown here: «зүрхний шигдээс» has no first use before W6 on this route.
 * Completes when the artery was shut, the fall was SEEN (`motion-fell`)
 * and the artery was opened again (by the hand, or by the model at its
 * longest pinch). Sound: SND-STATE only (mark at the shut, stop at the
 * fall); never a reward cue (bio teacher-spec 1.3 item 4).
 *
 * The world's surface is read defensively (src/scenes/u02-world.js
 * `world.hands`; slice A src/core/hands-heart.js): its events { type:
 * 'hands', what, action?, auto? } first; the heart's flags `held`,
 * `shutNow`, `fell` as the fallback for an event that passed while a line
 * was read; `hands.hint(what, level)` only if it exists.
 */
import { HEART_SQUEEZE } from '../sim/heart-squeeze.js';
import { V5_H1 } from './plan-u02.js';
import { playCue } from '../audio/engine.js';

const r1 = (x) => Math.round(x * 10) / 10;

/**
 * @param {{ stage: object, world: object, log: object,
 *   plateChapter: (moment: string) => void, mark: (key: string) => void,
 *   settle: (ctx: object) => Promise<void>,
 *   waitOr: (ctx: object, pred: (e: object) => boolean, seconds: number) => Promise<object | null>,
 *   pinNote: (id: string) => void, cap: (lines: string[]) => object,
 *   rowLines: (id: string, only?: number[] | null) => string[],
 *   charsIn: (lines: string[]) => number,
 *   readingAllowance: (chars: number) => number, sndMark: () => void,
 *   sndStop: () => void, now: () => number,
 *   lessonSeconds: () => number | null }} o
 *   `now`: the lesson clock of u02-lesson.js (calm frozen); `lessonSeconds`:
 *   the engine's active seconds since the lesson began.
 */
export function createHandBeats({ stage, world, log, plateChapter, mark, settle, waitOr, pinNote, cap, rowLines, charsIn, readingAllowance, sndMark, sndStop, now, lessonSeconds }) {
	const hs = () => world.hands;
	const heart = () => world.hands.heart;
	const out = { h0: null, h1: null };
	/** H1's measures while it runs. */
	let m = null;

	/** The next hand event of `whats`, or the same read by `poll()` from the
	 *  world's flags; null after `seconds` of lesson time. */
	async function hand(ctx, whats, poll = null, seconds = Infinity) {
		for (let left = seconds; ; left -= 0.2) {
			const what = poll ? poll() : null;
			if (what) return { what };
			if (left <= 0) return null;
			const e = await waitOr(ctx, (x) => x.type === 'hands' && whats.includes(x.what), Math.min(0.2, left));
			if (e) return e;
		}
	}
	/** A deliberate hand act that reached the lesson only as a flag: counted
	 *  once with the engine (UI-77; the log's presses). An act the world
	 *  marked (`action`) was counted when its event matched a wait. */
	async function acted(ctx, e) {
		if (!e || e.action || e.auto) return;
		const p = ctx.wait((x) => x.type === 'u02-act');
		stage.emit({ type: 'u02-act', action: true });
		await p;
	}
	const hinter = (ask) => (level) => {
		if (hs().hint) hs().hint(ask, level);
		if (level === 2) playCue('SND-UI-HINT2', { count: 1 });
	};
	/** One HAND line, alone on screen. `ask` names the act that ends it (a
	 *  FIND page; hint 3 is the engine's Skip outline); without it the line
	 *  is watched. `note`: the strip note pinned with it. Returns the line's
	 *  reading allowance (s). */
	function line(ctx, id, note = null, ask = null, only = null) {
		const l = rowLines(id, only);
		const chars = charsIn(l);
		stage.show('caption', cap(l));
		ctx.page(ask ? { type: 'find', chars, hint: hinter(ask) } : { type: 'watch', chars, hints: false });
		if (note) pinNote(note);
		return readingAllowance(chars);
	}
	const POLL = {
		taken: () => (heart().held ? 'heart-taken' : null),
		shut: () => (heart().shutNow === true ? 'artery-shut' : null),
		open: () => (heart().shutNow === false ? 'artery-open' : null),
		fellOrOpen: () => (heart().fell === true ? 'motion-fell' : heart().shutNow === false ? 'artery-open' : null),
	};

	/** H1's measures, logged once (V5-HANDS-ON-STUDY C.4): `firstS` seconds
	 *  from the first line to the take, `atS` lesson seconds at the take,
	 *  `handS` seconds with the copy in a hand (the lesson's view of "hand
	 *  active"; the layer can count finer), `shutS` seconds shut. */
	function endH1(skipped) {
		const x = m;
		m = null;
		// Once per run (a Skip reaches here twice: the run's own end and the skip path).
		if (!x && out.h1) return;
		out.h1 = x ? { firstS: x.firstS, atS: x.atS, handS: r1(x.handS), shutS: r1(x.shutS), beatS: r1(now() - x.t0), pinches: x.pinches, early: x.early, fell: x.fell, auto: x.auto, timeScale: x.ts, skipped } : { skipped };
		log.v4('h1', out.h1);
	}
	/** H1 is over: the measures logged, the copy away, V.note.11 (the trace)
	 *  from here on, as after W1-01. Safe to call twice. */
	function away(skipped) {
		endH1(skipped);
		const h = heart();
		if (skipped && h.skip) h.skip();
		h.leave();
		world.setEcgNote(true);
	}

	const scripts = {
		'H0-01': {
			offered: () => typeof hs().onboard === 'function',
			async run(ctx) {
				plateChapter('W0');
				stage.show(null);
				mark('H0');
				const t0 = now();
				ctx.page({ type: 'find', chars: 0, hint: hinter('onboard') });
				try {
					if (!hs().onboarded) hs().onboard();
					await acted(ctx, await hand(ctx, ['onboard-done'], () => (hs().onboarded === true ? 'onboard-done' : null)));
					out.h0 = { s: r1(now() - t0), atS: lessonSeconds() };
					log.v4('h0', out.h0);
					// The ball rests in the ring for a moment, then the pair goes.
					await ctx.sleep(V5_H1.pairRestS);
				} finally {
					if (hs().clearOnboard) hs().clearOnboard();
				}
			},
			async skip() {
				if (out.h0) return;
				out.h0 = { skipped: true };
				log.v4('h0', out.h0);
			},
		},
		'H1-01': {
			async run(ctx) {
				plateChapter('W2');
				const h = heart();
				stage.show(null);
				await world.showBody();
				if (world.place !== 'L0') await world.goTo('L0');
				await settle(ctx);
				// The world lets the copy in only with the body in view and no glide.
				for (let i = 0; i < 50 && h.enter() === false; i++) await ctx.sleep(0.1);
				const st = h.status ? h.status() : h;
				const ts = st.timeScale > 0 && st.timeScale < 1 ? st.timeScale : 1;
				// bio A.1: these two notes and the "20 seconds" only in real time.
				const n1 = 'HAND.note.1';
				const n2 = ts === 1 ? 'HAND.note.2' : n1;
				const n3 = ts === 1 ? 'HAND.note.3' : n1;
				m = { t0: now(), ts, firstS: null, atS: null, handS: 0, shutS: 0, pinches: 0, early: 0, fell: false, auto: 0 };
				const x = m;
				mark('H1');
				let intro = true;
				let e = null;
				try {
					for (;;) {
						// Take the copy (again after a put-back or a calm view).
						if (!h.held) {
							line(ctx, 'HAND.cap.1', x.firstS === null ? null : n1, 'take');
							await acted(ctx, await hand(ctx, ['heart-taken'], POLL.taken));
							if (x.firstS === null) {
								x.firstS = r1(now() - x.t0);
								x.atS = lessonSeconds();
								mark('H1taken');
							}
						}
						// Feel the beat, see the arteries, know what they do (once).
						e = null;
						if (intro) {
							intro = false;
							for (const id of ['HAND.cap.2', 'HAND.cap.3', 'HAND.cap.4']) {
								e = await hand(ctx, ['artery-shut', 'heart-back'], POLL.shut, line(ctx, id, n1));
								if (e) break;
							}
						}
						if (!e) {
							line(ctx, 'HAND.cap.5', n1, 'pinch');
							e = await hand(ctx, ['artery-shut', 'heart-back'], POLL.shut);
						}
						if (e.what !== 'artery-shut') continue;
						await acted(ctx, e);
						x.pinches++;
						sndMark();
						mark('H1shut');
						// Shut: the overlay is on at once; the motion falls in real time.
						line(ctx, 'HAND.cap.6', n2, null, ts === 1 ? null : [1]);
						e = await hand(ctx, ['motion-fell', 'artery-open'], POLL.fellOrOpen);
						if (e.what === 'motion-fell') break;
						// Let go before the fall: the required line, then once more.
						await acted(ctx, e);
						x.early++;
						await ctx.sleep(line(ctx, 'HAND.fbr.4', n1));
						if (x.early >= V5_H1.skipAfterEarly) stage.ui.showSkip(true);
					}
					x.fell = true;
					sndStop();
					mark('H1fell');
					// The fall, with the overlay and the still area in view; then "let go".
					e = await hand(ctx, ['artery-open'], POLL.open, line(ctx, 'HAND.fbr.1', n3));
					if (!e) {
						line(ctx, 'HAND.cap.7', n2, 'open');
						e = await hand(ctx, ['artery-open'], POLL.open);
					}
					if (e.auto) x.auto++;
					await acted(ctx, e);
					mark('H1open');
					// HAND.fbr.4 after EVERY release, then HAND.fbr.3 until the motion
					// is seen to return; a new pinch and release starts both again.
					const backS = HEART_SQUEEZE.returnFrom * ts + V5_H1.seeReturnS;
					let wasShut = false;
					const again = () => {
						if (h.shutNow === true) wasShut = true;
						else if (wasShut && h.shutNow === false) {
							wasShut = false;
							return 'artery-open';
						}
						return null;
					};
					for (let openAt = now(); ; openAt = now()) {
						wasShut = false;
						if (await hand(ctx, ['artery-open'], again, line(ctx, 'HAND.fbr.4', n1))) continue;
						const t3 = now();
						const R = line(ctx, 'HAND.fbr.3', n3);
						e = await hand(ctx, ['artery-open', 'motion-returning'], again, Math.max(R, openAt + backS - now()));
						if (e && e.what === 'artery-open') continue;
						if (e) await ctx.sleep(Math.max(V5_H1.seeReturnS, R - (now() - t3)));
						break;
					}
				} finally {
					stage.ui.showSkip(false);
					// Left before its end (Skip, «Дахин», the lesson's stop): the copy away.
					if (ctx.aborted) away(true);
				}
				mark('H1end');
				stage.show(null);
				away(false);
			},
			async skip() {
				await world.showBody();
				away(true);
			},
		},
	};

	return {
		scripts,
		/** Per frame while the lesson clock runs (no allocation). */
		update(delta) {
			if (!m) return;
			const h = heart();
			if (h.held) m.handS += delta;
			if (h.shutNow === true) m.shutS += delta;
		},
		/** «Дахин» restarts the moment: W2 = the copy away (H1 enters again),
		 *  W0 = the pair away (a pair already done is not asked for again). */
		restart(moment) {
			if (moment === 'W2') {
				m = null;
				stage.ui.showSkip(false);
				if (heart().leave) heart().leave();
			} else if (moment === 'W0' && hs().clearOnboard) hs().clearOnboard();
		},
		report: () => ({ h0: out.h0, h1: out.h1 }),
	};
}
