/**
 * @file The hand beats of route V (owner: lesson-designer; T-011 step 3,
 * D-057, D-058; docs/lesson/V5-HANDS-ON-STUDY.md C.3; SCRIPT 46; bio review
 * 2026-12-12 parts A.1-A.4). Loaded ONLY with `hands=1`, in the hands
 * layer's lazy chunk (src/scenes/u02-lesson.js imports it dynamically), so
 * route V4 carries none of it.
 *
 *   const beats = createHandBeats({ stage, world, log, ... });
 *   beats.scripts          { 'H0-01', 'H1-01', 'H8-01', 'HT-01' }: run /
 *                          skip, like the step scripts of u02-lesson.js
 *   beats.can(beat)        the beat's world surface is there (and has not
 *                          said no): else its V4 step is played
 *   beats.update(delta)    per frame while the lesson clock runs
 *   beats.restart(moment)  «Дахин» on the moment: its things away
 *   beats.report()         { h0, h1, h8, ht, failed }: what was logged
 *
 * Every beat shows ONE line of SCRIPT 46 at a time and never a page turn:
 * the lines follow the student's hands (`say`), a line that must be read
 * keeps its reading time, a line that asks for an act stays until the act
 * and is left out when the act is done already. The world's surface is
 * read defensively (`world.hands`, src/core/hands-world.js): its events
 * { type: 'hands', what, action? } are noted as they pass (so a line being
 * read never loses one), its flags are the fallback, `hands.hint(what,
 * level)` only if it exists (asks: 'onboard', 'take', 'pinch', 'open';
 * 'call', 'wire', 'push', 'pump', 'squeeze', 'release'; 'chip', 'pull').
 * No beat plays a reward cue (bio teacher-spec 1.3 item 4; SCRIPT 46.5).
 *
 * H0-01, the first minute with the hands: the world's ball and ring
 * (`world.hands.onboard()`). No text: the world shows the gesture.
 *
 * H1-01, "the heart in your hands" (in place of W1-01 and W2-01; slice A,
 * src/core/hands-heart.js): the body appears, the life-size COPY of its
 * heart is taken from its stand, its marked coronary artery is shut with
 * the finger, the fed area's motion falls in real time, the hand lets go.
 *   HAND.cap.1                until the copy is in a hand
 *   HAND.cap.2, .3, .4        read once; a shut artery cuts them short
 *   HAND.cap.5                until the artery is shut (it LATCHES)
 *   HAND.cap.6                while it is shut, to the fall (line 2, the
 *                             "20 seconds", only in real time: bio A.1)
 *   HAND.fbr.5                the fall SEEN (`motion-fell`, the midpoint,
 *                             about 20 s shut): "is weakening"
 *   HAND.fbr.1                ONLY at the floor (`motion-floor`, about
 *                             30 s shut): "barely contracts"
 *   HAND.cap.8                then "press again to open" (the artery is
 *                             latched: letting go does not open it)
 *   HAND.fbr.4                after EVERY opening (required, bio A.1)
 *   HAND.fbr.3                until the motion is seen to return
 * (bio 2026-12-12 hands-slices-build defects 3 and 6.) The hand may open
 * at any time after the fall: the script asks for it only after the floor.
 * An opening before the fall: HAND.fbr.4, then HAND.cap.5 again; after
 * V5_H1.skipAfterEarly of them the Skip chip is out. Strip notes pinned
 * with their line: HAND.note.1 while the copy is held; HAND.note.2 / .3
 * with the pinch, only at time scale 1. HAND.fbr.2 is NOT shown («зүрхний
 * шигдээс» has no first use before W6 on this route). Completes when the
 * artery was shut, the fall was SEEN (`motion-fell`) and the artery was
 * opened again (by the hand, or by the model at its longest pinch). Sound
 * of the lesson: SND-STATE `stop` at the fall only (the shut and the open
 * are the world's hands sound, src/audio/hands-sound.js).
 *
 * H8-01, "you are the doctor" (in place of W7-01; slice B, src/scenes/
 * hands-rescue.js on `world.hands.rescue`): a MODEL CASE inside the "what
 * if" (RESC.pan.1 first, NOTE.note.33 on the strip). The student pokes the
 * emergency number on the pad, pushes the wire across the clot, takes the
 * inflator and squeezes the needle into the green band, lets go; the stent
 * stays, the flow returns. Lines (`rescueLines`):
 *   RESC.pan.1, RESC.fbr.5        the frame; the situation
 *   RESC.fbr.6                    until the call is made (the pad's line)
 *   RESC.cap.12                   the clock started at the blockage
 *   RESC.cap.1, RESC.cap.2        the wrist; the guide wire (term, alone)
 *   RESC.cap.3, RESC.cap.5        until the wire is taken; is across
 *   RESC.cap.6                    the balloon (term, alone)
 *   RESC.cap.7, RESC.cap.8        until the needle is in the band; until
 *                                 the stent is open
 *   RESC.pan.2                    the stent (term, alone)
 *   RESC.cap.10, RESC.cap.9       only while the balloon is still up
 *   HAND.cap.7                    until the hand lets go
 *   RESC.cap.11                   once, after the release (while the
 *                                 balloon leaves, else after RESC.fbr.1)
 *   RESC.fbr.1                    the flow is back
 *   RESC.fbr.2, RESC.fbr.3        after EVERY run (required, bio A.3)
 *   RESC.tmpl.1 {SAVED}           the result; RESC.note.4 beside the
 *                                 FIRST ("this time: called at once")
 * then RESC.fbr.4 and the call RESC.fbr.5, RESC.fbr.6 LAST; RESC.note.1
 * and RESC.note.2 turn with the pages after the result. RESC.note.5 ("the
 * tool in the hand is a model") is in the strip's turns while a tool is on
 * the tray. {SAVED} is the surface's `result.saved`: decided by when help
 * was called (`waitMinutes`), never by the hands; the lesson draws no bar,
 * no clock, no star and plays no cue (the flow's return has the world's
 * sound).
 * ONE REPLAY is offered after the first result (routes V5_H8.replayOn),
 * with its premise IN WORDS (bio 2026-12-12 hands-slices-build defect 2,
 * a blocker: without them "50, then 15" reads as the child's own hands):
 *   RESC.pan.3                    the offer page: "what if they had called
 *                                 only after waiting a long time?" with
 *                                 «Дахин» and «Дараах» (the tray is put
 *                                 away first: a hand over it has no ray)
 *   RESC.note.3                   on the strip through the WHOLE replay
 *                                 and beside its result ("called late")
 *   RESC.fbr.7                    directly after the replay's result: the
 *                                 difference is not in the hands
 * The replay is `enter({ waitMinutes: 120, start: 'balloon' })` under one
 * cover: the same hands do the balloon again and the result line says 15
 * where it said 50; it opens with RESC.cap.12. No row RESC.pan.3 in the
 * string tables: no replay is offered. RESC.cap.4 (the fork) is not
 * scripted: no fork is drawn.
 *
 * HT-01, "the twin experiment" (in place of W9-01 and W10-01; slice C,
 * src/scenes/twin-lab.js on `world.hands.twin`, staged at the section's
 * place): two twins aged 15, each STANDS FOR 100 PEOPLE; the student
 * gives each 0-3 healthy habit chips, pulls the age control (50 years),
 * sees two arteries and two counts. The counts are FIXED by the number of
 * chips (11 / 9 / 7 / 5: bio ruling R-1, D-059); a rerun only redraws WHO
 * is marked. No ray press is needed while the lab stands (J.26 ruling 11).
 *   TWIN.pan.1                until a chip lies in a slot (no chip: after
 *                             hint 2 + V5_HT.noChipS the beat goes on)
 *   TWIN.pan.2                REQUIRED before the lever: read with the
 *                             handle held back (`setPullAllowed`)
 *   TWIN.cap.1                until the pull's result
 * then, after EVERY result (`twinLines`, bio's table of R-1; the order of
 * hands-slices-build defect 7: the count's scope FIRST, with the digits):
 *   TWIN.tmpl.1 {TW}          one line per group (one for equal counts)
 *   TWIN.fig.1 (TWIN.note.6)  the arteries' label (required)
 *   TWIN.cap.2 (V.note.19)    first result only
 *   TWIN.fbr.1                the twins differ in the NUMBER of habits
 *   TWIN.fbr.5                the twins have IDENTICAL chips
 *   TWIN.fbr.6 (TWIN.note.5)  the same number, other chips; also after a
 *                             swap that left a twin's number unchanged
 *   TWIN.fbr.2, TWIN.fbr.4    a rerun with unchanged chips (.4 last)
 *   strip notes in turn       TWIN.note.3 always; TWIN.note.2 for a group
 *                             with 0 or 3 habits, TWIN.note.4 with 1 or 2
 *   TWIN.btn.1                the rerun, offered as a LINE for
 *                             V5_HT.offerS: the lab runs again when a chip
 *                             is changed or the handle is pulled
 *   TWIN.fbr.3                last; and when the fixed heredity chip is
 *                             tried (the age chip: RISK.fbw.4)
 *   HAB.card.1-3, RISK.card.9 / .10   a chip's NAME, in between, the first
 *                             time a hand places (or tries) that kind
 *                             (defect 8: an experiment's variables have
 *                             names)
 * ONE run completes the beat (no tally, no run counter) when it had at
 * least one chip on a twin; a run without any asks for a chip
 * (TWIN.btn.1) and one more pull. No cue for either count (risk, not
 * fate). Which chips a twin has: the result's own `chipsA` / `chipsB`
 * (and the lab's findings `sameChips`, `unchanged`), else the chip events.
 * "Skip step": the lab finishes the run at once with the chips that lie
 * in the slots (`twin.skip({ keep: true })` under one cover) and the
 * result gets its required lines, the count's scope first; a result that
 * stood already is left as it is (log: `runs` gets the lab's run, `byLab`).
 */
import { META, STRINGS } from './strings.js';
import { BUTTONS } from '../ui/story-pages.js';
import { HEART_SQUEEZE } from '../sim/heart-squeeze.js';
import { V5_H1 } from './plan-u02.js';
import { emergencyValues } from './emergency.js';
import { playCue } from '../audio/engine.js';

const r1 = (x) => Math.round(x * 10) / 10;
const isHand = (x) => x.type === 'hands';
/** Seconds between two looks at the hands while a line stands. */
const TICK_S = 0.2;
/** Seconds a surface that says "not now" is asked again before its beat
 *  gives way to the V4 step. */
const ENTER_WAIT_S = 5;

/** H8 "you are the doctor" (design values; every gate, time and number of
 *  the model is the sim's, src/sim/rescue-v5.js: bio A.2, A.3). */
export const V5_H8 = Object.freeze({
	/** The replay "help was called later": minutes the model's people
	 *  waited (bio A.3's preset "two hours": 15 against 50) and where its
	 *  hands begin (the call is made, the wire lies across). */
	replayWaitMin: 120,
	replayStart: 'balloon',
	/** Routes that offer the replay; on main only when the student is not
	 *  more than `replayBehindS` behind the plan. */
	replayOn: Object.freeze(['main', 'hands']),
	replayBehindS: 60,
	/** The row that states the replay's premise on the offer page (bio's
	 *  blocker: no replay is offered without it). */
	premiseRow: 'RESC.pan.3',
	/** Times the needle left the band after which the Skip chip is out. */
	skipAfterBandOuts: 6,
});

/** HT "the twin experiment" (design values; the model is the sim's,
 *  src/sim/twin-model.js: bio A.4). */
export const V5_HT = Object.freeze({
	/** The row that names each chip (SCRIPT 46.4: the habit chips are
	 *  HAB.card.1-3, the two fixed ones RISK.card.9 / .10), and the line a
	 *  tried fixed chip gets after its name. */
	chipRow: Object.freeze({ move: 'HAB.card.1', noSmoke: 'HAB.card.2', fruit: 'HAB.card.3', age: 'RISK.card.9', family: 'RISK.card.10' }),
	lockedRow: Object.freeze({ age: 'RISK.fbw.4', family: 'TWIN.fbr.3' }),
	/** Seconds after hint 2 of the chip line, no chip placed: the beat goes
	 *  on to TWIN.pan.2 and the handle anyway. */
	noChipS: 4,
	/** Results without a chip on either twin after which the Skip chip is out. */
	skipAfterEmpty: 2,
	/** Seconds the rerun's line TWIN.btn.1 stands as an offer (its reading
	 *  time and a moment to reach for a chip); nothing is pressed. */
	offerS: 10,
	/** Results after which no further rerun is offered (main, more than
	 *  `behindS` behind the plan: `maxResultsBehind`; one rerun is always offered). */
	maxResults: 3,
	maxResultsBehind: 2,
	behindS: 60,
});

/**
 * @param {{ stage: object, world: object, log: object, route: string,
 *   plateChapter: (moment: string) => void, mark: (key: string) => void,
 *   note: (id: string, what: string) => void,
 *   settle: (ctx: object) => Promise<void>,
 *   waitOr: (ctx: object, pred: (e: object) => boolean, seconds: number) => Promise<object | null>,
 *   show: (ctx: object, kind: string, content: object, options?: object) => object,
 *   pinNote: (id: string) => void,
 *   setLayer: (ids: string[] | null, place?: string, when?: () => boolean) => void,
 *   cap: (lines: string[], options?: object) => object,
 *   panel: (lines: string[], options?: object) => object,
 *   rowLines: (id: string, only?: number[] | null, values?: object | null) => string[],
 *   charsIn: (lines: string[]) => number,
 *   readingAllowance: (chars: number) => number, sndStop: () => void,
 *   now: () => number, lessonSeconds: () => number | null, go: object }} o
 *   `now`: the lesson clock of u02-lesson.js (calm frozen); `lessonSeconds`:
 *   the engine's active seconds since the lesson began; `go`: the world
 *   moves the beats need (u02-lesson.js: blocked(ctx, swap, cover),
 *   twins(), body(), covered(swap), closeWhatIf(ctx), reopen(),
 *   shortened(on)).
 */
export function createHandBeats({ stage, world, log, route, plateChapter, mark, note, settle, waitOr, show, pinNote, setLayer, cap, panel, rowLines, charsIn, readingAllowance, sndStop, now, lessonSeconds, go }) {
	const hs = () => world.hands;
	const heart = () => world.hands.heart;
	const rescue = () => world.hands.rescue;
	const twin = () => world.hands.twin;
	const out = { h0: null, h1: null, h8: null, ht: null };
	/** A beat whose surface said no: it gives way to its V4 step. */
	const failed = {};
	const SURFACE = {
		'H0-01': () => typeof hs().onboard === 'function',
		'H1-01': () => !!(heart() && heart().enter),
		'H8-01': () => !!(rescue() && rescue().enter),
		'HT-01': () => !!(twin() && twin().enter),
	};
	/** Measures while a beat runs: H1's; H8's beat and its run in force; HT's. */
	let m = null;
	let b8 = null;
	let rs = null;
	let ts = null;
	/** A rescue has been entered in this visit: the next one needs a cover.
	 *  `opened`: the section stands in its end state (stent in, flow back). */
	let rescued = false;
	let opened = false;

	// ── Every hand event is noted BEFORE the engine hands it to a waiting
	// step: a line that is being read never loses one. ───────────────────
	function firstAct(x, e) {
		if (!e.action) return;
		x.acts++;
		if (x.firstS !== null || x.t0 === null) return;
		x.firstS = r1(now() - x.t0);
		x.atS = lessonSeconds();
	}
	function seen(e) {
		const w = e.what;
		if (rs) {
			firstAct(b8, e);
			if (w === 'call-key') {
				rs.keys++;
				rs.work = true;
			} else if (w === 'called') {
				rs.called = true;
				rs.work = false;
			} else if (w === 'wire-taken') rs.wire = rs.work = true;
			else if (w === 'wire-across') {
				rs.across = true;
				rs.work = false;
				rs.strokes = e.strokes || 0;
			} else if (w === 'balloon-taken') rs.pump = rs.work = true;
			else if (w === 'band-in') rs.bandIn++;
			else if (w === 'band-out') rs.bandOut++;
			else if (w === 'stent-open') rs.stent = true;
			else if (w === 'let-down') {
				rs.down = true;
				rs.work = false;
			} else if (w === 'flow-back') rs.flow = true;
			else if (w === 'rescue-done') {
				rs.called = rs.across = rs.stent = rs.down = rs.flow = rs.done = true;
				rs.work = false;
			}
		}
		if (ts) {
			firstAct(ts, e);
			// A chip changed or the handle pulled while a result stands: the
			// lab runs again (its own covered reset).
			const next = () => {
				if (!ts.stands) return;
				ts.stands = false;
				ts.resets++;
			};
			if (w === 'chip-placed' || w === 'chip-removed') {
				ts[w === 'chip-placed' ? 'chips' : 'removed']++;
				if (ts.set[e.twin]) ts.set[e.twin][w === 'chip-placed' ? 'add' : 'delete'](e.chip);
				ts.work = true;
				if (w === 'chip-placed') nameChip(e.chip);
				next();
			} else if (w === 'pull-start') {
				ts.pulls++;
				ts.work = true;
				next();
			} else if (w === 'rerun') next();
			else if (w === 'pull-done') ts.work = false;
			else if (w === 'result') twinResult(e);
			else if (w === 'locked-try') {
				// A fixed chip tried: its name the first time, then its line.
				ts.locked++;
				nameChip(e.chip);
				const row = V5_HT.lockedRow[e.chip];
				if (row && !ts.mid.some((l) => l.id === row)) ts.mid.push({ id: row, note: 'TWIN.note.1' });
			}
		}
	}
	/** The chip's own row, in between, the first time a hand places (or
	 *  tries) that kind (bio 2026-12-12 hands-slices-build defect 8). */
	function nameChip(chip) {
		const row = V5_HT.chipRow[chip];
		if (!row || !META[row] || ts.named.has(chip)) return;
		ts.named.add(chip);
		ts.mid.push({ id: row, note: 'TWIN.note.1' });
	}
	const emitStage = stage.emit;
	stage.emit = (e) => {
		if (e && e.type === 'hands') seen(e);
		return emitStage(e);
	};

	/** The next hand event of `whats`, or the same read by `poll()` from the
	 *  world's flags; null after `seconds` of lesson time. */
	async function hand(ctx, whats, poll = null, seconds = Infinity) {
		for (let left = seconds; ; left -= TICK_S) {
			const what = poll ? poll() : null;
			if (what) return { what };
			if (left <= 0) return null;
			const e = await waitOr(ctx, (x) => isHand(x) && whats.includes(x.what), Math.min(TICK_S, left));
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
	/** Hint 1 and 2 of a line that asks for an act: drawn by the world at
	 *  the thing (`ask` may follow the state); hint 3 is the engine's. */
	const hinter = (ask) => (level) => {
		if (hs().hint) hs().hint(typeof ask === 'function' ? ask() : ask, level);
		if (level !== 2) return;
		playCue('SND-UI-HINT2', { count: 1 });
		if (ts && ts.hint2 === null) ts.hint2 = now();
	};
	/** One line of SCRIPT 46, alone on screen. `ask` names the act that ends
	 *  it (a FIND page); without it the line is watched. `note`: the strip
	 *  note pinned with it. Returns the line's reading allowance (s). */
	function line(ctx, id, noteId = null, ask = null, only = null, values = null) {
		const l = rowLines(id, only, values);
		const chars = charsIn(l);
		stage.show('caption', cap(l, { term: META[id] && META[id].newTerm ? META[id].newTerm : null }));
		ctx.page(ask ? { type: 'find', chars, hint: hinter(ask) } : { type: 'watch', chars, hints: false });
		if (noteId) pinNote(noteId);
		return readingAllowance(chars);
	}
	const put = (ctx, l) => {
		if (l.focus !== undefined && twin() && twin().focus) twin().focus(l.focus);
		return line(ctx, l.id, l.note, l.ask, l.only, typeof l.values === 'function' ? l.values() : l.values);
	};
	/**
	 * The lines of `list` in order, ONE caption at a time, never a page turn.
	 * A line { id, note?, only?, values?, focus?, on?, ask?, done?, keep? }:
	 *   on()     asked when the line is reached: false = left out
	 *   ask      the act it waits for: shown until done(); left out when
	 *            done() is true already
	 *   (no ask) read for its reading allowance (at least `stand` seconds);
	 *            `keep()` false ends it early (a line whose moment has
	 *            passed)
	 * { wait } keeps the caption in view until wait() is true.
	 * `tick(e)` runs after every hand event and at least every TICK_S: true
	 * ends the list at once; a line (or a list of lines) is read in between,
	 * then the line in force is shown again (not an ask whose act came
	 * meanwhile). `shown` collects the ids shown.
	 * @returns {Promise<boolean>} true when `tick` ended the list
	 */
	async function say(ctx, list, { tick = null, shown = null } = {}) {
		const beat = (e) => (tick ? tick(e) : null);
		for (const l of list) {
			if (l.wait) {
				while (!l.wait()) if (beat(await waitOr(ctx, isHand, TICK_S)) === true) return true;
				continue;
			}
			if ((l.on && !l.on()) || (l.ask && l.done())) continue;
			if (shown) shown.add(l.id);
			let t0 = now();
			let R = Math.max(put(ctx, l), l.stand || 0);
			for (;;) {
				if (l.ask ? l.done() : now() - t0 >= R || (l.keep && !l.keep())) break;
				const x = beat(await waitOr(ctx, isHand, l.ask ? TICK_S : Math.max(0.02, Math.min(TICK_S, R - (now() - t0)))));
				if (x === true) return true;
				if (!x) continue;
				for (const mid of Array.isArray(x) ? x : [x]) {
					const r2 = put(ctx, mid);
					for (const t1 = now(); now() - t1 < r2; ) await waitOr(ctx, isHand, TICK_S);
				}
				if (l.ask && l.done()) break;
				t0 = now();
				R = Math.max(put(ctx, l), l.stand || 0);
			}
		}
		return false;
	}
	/** A surface asked in. `v`: what its `enter` gave in the covered frame
	 *  (true; false = not now; a promise of either). Asked again every 0.1 s
	 *  while it says no; false after ENTER_WAIT_S. */
	async function asked(ctx, surface, call, v) {
		for (let i = 0; ; i++) {
			if (v && typeof v.then === 'function') v = await v;
			if (v !== false && surface.active !== false) return true;
			if (i >= ENTER_WAIT_S * 10) return false;
			await ctx.sleep(0.1);
			v = call();
		}
	}
	/** The surface said no: the beat gives way to its V4 step (the next
	 *  step of the moment; the step record shows no act). */
	function giveWay(beat, what) {
		failed[beat] = true;
		rs = b8 = ts = null;
		note(beat, `world.hands.${what}.enter() said no for ${ENTER_WAIT_S} s: the V4 step is played in its place`);
	}

	// ── H1 ───────────────────────────────────────────────────────────────
	const POLL = {
		taken: () => (heart().held ? 'heart-taken' : null),
		shut: () => (heart().shutNow === true ? 'artery-shut' : null),
		open: () => (heart().shutNow === false ? 'artery-open' : null),
		fellOrOpen: () => (heart().fell === true ? 'motion-fell' : heart().shutNow === false ? 'artery-open' : null),
		floorOrOpen: () => (heart().shutNow === false ? 'artery-open' : heart().floored === true ? 'motion-floor' : null),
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
		out.h1 = x ? { firstS: x.firstS, atS: x.atS, handS: r1(x.handS), shutS: r1(x.shutS), beatS: r1(now() - x.t0), pinches: x.pinches, early: x.early, fell: x.fell, floor: x.floor, auto: x.auto, timeScale: x.ts, skipped } : { skipped };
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

	// ── H8 ───────────────────────────────────────────────────────────────
	const newRun = (wait) => ({ wait, handS: 0, work: false, keys: 0, called: false, wire: false, across: false, strokes: 0, pump: false, bandIn: 0, bandOut: 0, stent: false, down: false, flow: false, done: false, clock: false, chip: false });
	/** The run's flags from the surface itself (an event that did not come):
	 *  its getters, and the slice's own step name where it shows one. */
	function syncRescue() {
		const r = rescue();
		const past = (...names) => names.includes(r.step);
		if (r.called === true || past('called', 'wire', 'ride', 'balloon', 'after', 'flow', 'done')) rs.called = true;
		if (r.across === true || past('ride', 'balloon', 'after', 'flow', 'done')) rs.across = true;
		if (r.stent === true || past('after', 'flow', 'done')) rs.stent = true;
		if (past('after', 'flow', 'done')) rs.down = true;
		if (past('flow', 'done')) rs.flow = true;
		if (r.done === true) rs.called = rs.across = rs.stent = rs.down = rs.flow = rs.done = true;
	}
	function tickRescue() {
		syncRescue();
		// «Товчилсон» never stands with the returned flow (bio 2026-12-10 D-4).
		if (rs.flow && !rs.clock) {
			rs.clock = opened = true;
			go.shortened(false);
		}
		// A needle that keeps leaving the band: the Skip chip, until the stent is open.
		const chip = rs.bandOut >= V5_H8.skipAfterBandOuts && !rs.stent;
		if (chip !== rs.chip) {
			rs.chip = chip;
			stage.ui.showSkip(chip);
		}
		return null;
	}
	const saved = () => {
		const res = rescue().result;
		return res && Number.isFinite(res.saved) ? res.saved : null;
	};
	/** The lines of one rescue (file comment). `first`: the student's own
	 *  call; else the replay, which opens with RESC.cap.12 and carries
	 *  RESC.note.3 ("this time: called late") on the strip with EVERY line. */
	function rescueLines(first) {
		const once = (id) => !b8.shown.has(id);
		const up = () => !rs.down;
		const list = [
			{ id: 'RESC.pan.1', note: 'NOTE.note.33', on: () => once('RESC.pan.1') },
			{ id: 'RESC.fbr.5', on: () => first && !rs.called },
			{ id: 'RESC.fbr.6', values: emergencyValues, ask: 'call', done: () => rs.called },
			{ id: 'RESC.cap.12' },
			{ id: 'RESC.cap.1', on: () => once('RESC.cap.1') && !rs.across },
			{ id: 'RESC.cap.2', on: () => once('RESC.cap.2') },
			{ id: 'RESC.cap.3', ask: 'wire', done: () => rs.wire || rs.across },
			{ id: 'RESC.cap.5', ask: 'push', done: () => rs.across },
			{ id: 'RESC.cap.6', on: () => once('RESC.cap.6') },
			{ id: 'RESC.cap.7', ask: () => (rs.pump ? 'squeeze' : 'pump'), done: () => rs.bandIn > 0 || rs.stent },
			{ id: 'RESC.cap.8', ask: () => (rs.pump ? 'squeeze' : 'pump'), done: () => rs.stent },
			{ id: 'RESC.pan.2', on: () => once('RESC.pan.2') },
			{ id: 'RESC.cap.10', on: () => once('RESC.cap.10') && up(), keep: up },
			{ id: 'RESC.cap.9', on: () => once('RESC.cap.9') && up(), keep: up },
			{ id: 'HAND.cap.7', ask: 'release', done: () => rs.down },
			// "Once, after the release": while the balloon empties and leaves,
			// if the flow is not back yet; else after the flow's own line.
			{ id: 'RESC.cap.11', on: () => once('RESC.cap.11') && !rs.flow },
			{ wait: () => rs.flow },
			{ id: 'RESC.fbr.1' },
			{ id: 'RESC.cap.11', on: () => once('RESC.cap.11') },
			{ id: 'RESC.fbr.2' },
			{ id: 'RESC.fbr.3' },
			{ id: 'RESC.tmpl.1', values: () => ({ SAVED: saved() }), note: 'RESC.note.4', on: () => saved() !== null },
		];
		if (!first) for (const l of list) if (l.id) l.note = 'RESC.note.3';
		return list;
	}
	/** One run's facts, kept for the log: `saved` (the call's, never the
	 *  hands'), the hand's seconds and tries, the sim's skill flags. */
	function endRun() {
		const res = rescue().result || {};
		const f = res.facts || {};
		const k = res.skill || {};
		const flag = (v) => (v === true || v === false ? v : null);
		b8.runs.push({ waitMin: rs.wait, saved: saved(), handS: r1(rs.handS), keys: rs.keys, strokes: rs.strokes, tries: Number.isFinite(f.balloonTries) ? f.balloonTries : rs.bandIn, bandOut: rs.bandOut, skill: { wire: flag(k.wireNeverForced), branch: flag(k.rightBranch), needle: flag(k.needleKept) } });
	}
	/** H8's measures, logged once: `firstS` seconds from the first line to
	 *  the first hand act, `atS` lesson seconds then, per run its facts. */
	function endH8(skipped) {
		const x = b8;
		b8 = rs = null;
		if (!x && out.h8) return;
		out.h8 = x ? { firstS: x.firstS, atS: x.atS, beatS: x.t0 === null ? 0 : r1(now() - x.t0), acts: x.acts, runs: x.runs, replay: x.runs.length > 1, skipped } : { skipped };
		log.v4('h8', out.h8);
	}
	/** H8 is over: the measures logged, the tray away. A rescue left in the
	 *  middle of a run is skipped by the slice itself (the section reopened
	 *  at once); `opened` then says whether the section is in its end state. */
	function awayRescue(skipped) {
		endH8(skipped);
		stage.ui.showSkip(false);
		setLayer(null);
		go.shortened(false);
		const r = rescue();
		if (!opened && r.active === true && r.skip) opened = r.skip() !== false;
		if (r.leave) r.leave();
	}

	// ── HT ───────────────────────────────────────────────────────────────
	const newTwin = () => ({ t0: null, firstS: null, atS: null, acts: 0, handS: 0, work: false, chips: 0, removed: 0, pulls: 0, locked: 0, results: 0, resets: 0, stands: false, result: null, runs: [], empty: 0, hint2: null, set: { A: new Set(), B: new Set() }, named: new Set(), mid: [] });
	/** A twin's chips as one comparable key: the result's own set or mask
	 *  where it carries one (`chipsA` / `maskA`), else the chip events; null
	 *  when the lesson's count is not the lab's (an event did not come). */
	function chipsKey(e, T) {
		const v = e[`chips${T}`] !== undefined ? e[`chips${T}`] : e[`mask${T}`];
		if (v !== undefined && v !== null) return Array.isArray(v) ? v.slice().sort().join('+') : String(v);
		const h = e[`h${T}`];
		return !ts || (Number.isFinite(h) && ts.set[T].size !== h) ? null : [...ts.set[T]].sort().join('+');
	}
	/** One result as the lesson keeps it: the chips' numbers, the counts, the
	 *  chips' keys (from the event; what it lacks from the lab's own
	 *  `result`), and the lab's own two findings where it gives them (src/
	 *  scenes/twin-lab.js: `sameChips` = the twins had IDENTICAL chips,
	 *  `unchanged` = both had the chips of the result before); null = not said. */
	function readResult(e) {
		const own = twin().result || e;
		const of = (key) => (Number.isFinite(e[key]) ? e[key] : own[key]);
		const said = (key) => (typeof e[key] === 'boolean' ? e[key] : typeof own[key] === 'boolean' ? own[key] : null);
		return { hA: of('hA'), hB: of('hB'), kA: of('kA'), kB: of('kB'), A: chipsKey(e, 'A'), B: chipsKey(e, 'B'), same: said('sameChips'), unchanged: said('unchanged') };
	}
	/** A result stands. */
	function twinResult(e) {
		ts.results++;
		ts.stands = true;
		ts.work = false;
		ts.result = readResult(e);
		ts.runs.push(ts.result);
	}
	/** The lab's result where its event did not come (`result`: the SAME
	 *  object at every run); the lines owed in between (a chip's name, a
	 *  tried fixed chip's line). */
	function tickTwin() {
		const res = twin().result;
		if (res && res.runs > ts.results && Number.isFinite(res.kA)) twinResult(res);
		return ts.mid.length ? ts.mid.splice(0) : null;
	}
	/**
	 * The lines after result number `k` (bio ruling R-1, review 2026-12-12
	 * hands-slices-build 1.3: binding). `cur`, `prev`: this result and the
	 * one before ({ hA, hB, kA, kB, A, B, same, unchanged }; A / B null =
	 * chips not known; same / unchanged null = the lab did not say).
	 * What cannot be told apart is said the safe way: equal numbers of
	 * unknown chips get TWIN.fbr.6 (true of any chips), never TWIN.fbr.5 or
	 * TWIN.fbr.4. Order: hands-slices-build defect 7 (the scope line first).
	 * `owed`: strip notes of this result that found no line.
	 */
	function twinLines(k, cur, prev) {
		const known = (r) => r.A !== null && r.B !== null;
		const sameNumber = cur.hA === cur.hB;
		// The lab's own word where it gives one (`result.sameChips`,
		// `result.unchanged`), else the chips' keys.
		const identical = sameNumber && (typeof cur.same === 'boolean' ? cur.same : known(cur) && cur.A === cur.B);
		const unchanged = !!prev && (typeof cur.unchanged === 'boolean' ? cur.unchanged : known(cur) && known(prev) && prev.A === cur.A && prev.B === cur.B);
		// A swap that left a twin's number unchanged (unknown chips may be one).
		const swap = (T) => prev[`h${T}`] === cur[`h${T}`] && (prev[T] === null || cur[T] === null || prev[T] !== cur[T]);
		const swapped = !!prev && !unchanged && (swap('A') || swap('B'));
		const two = cur.kA !== cur.kB;
		const model = { id: 'TWIN.fbr.6', note: 'TWIN.note.5' };
		// The count's scope FIRST, as the digits appear (defect 7); then the
		// arteries' label with its note (defect 14), "compare" once.
		const list = [];
		if (Number.isFinite(cur.kA)) list.push({ id: 'TWIN.tmpl.1', values: { TW: cur.kA }, focus: two ? 'A' : null });
		if (two && Number.isFinite(cur.kB)) list.push({ id: 'TWIN.tmpl.1', values: { TW: cur.kB }, focus: 'B' });
		list.push({ id: 'TWIN.fig.1', note: 'TWIN.note.6', focus: null });
		if (k === 1) list.push({ id: 'TWIN.cap.2', note: 'V.note.19' });
		list.push(!sameNumber ? { id: 'TWIN.fbr.1' } : identical ? { id: 'TWIN.fbr.5' } : model);
		if (unchanged) list.push({ id: 'TWIN.fbr.2' }, { id: 'TWIN.fbr.4' });
		else if (swapped && (!sameNumber || identical)) list.push(model);
		// The strip's turns: the group's own note with its count, TWIN.note.3
		// always; NOTE.note.12 where a line is left without one.
		const noteFor = (h) => (h === 0 || h === 3 ? 'TWIN.note.2' : h === 1 || h === 2 ? 'TWIN.note.4' : 'TWIN.note.3');
		const owed = [...new Set([noteFor(cur.hA), noteFor(cur.hB), 'TWIN.note.3'])];
		for (const l of list) if (!l.note) l.note = owed.shift() || 'NOTE.note.12';
		return { list, owed };
	}
	/** HT's measures, logged once: `firstS` seconds from the first line to
	 *  the first hand act, the chips moved, each run's chips and counts. */
	function endHT(skipped) {
		const x = ts;
		ts = null;
		if (!x && out.ht) return;
		out.ht = x ? { firstS: x.firstS, atS: x.atS, handS: r1(x.handS), beatS: x.t0 === null ? 0 : r1(now() - x.t0), acts: x.acts, chips: x.chips, removed: x.removed, locked: x.locked, pulls: x.pulls, runs: x.runs, reruns: Math.max(0, x.results - 1), skipped } : { skipped };
		log.v4('ht', out.ht);
	}

	const scripts = {
		'H0-01': {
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
				const ts1 = st.timeScale > 0 && st.timeScale < 1 ? st.timeScale : 1;
				// bio A.1: these two notes and the "20 seconds" only in real time.
				const n1 = 'HAND.note.1';
				const n2 = ts1 === 1 ? 'HAND.note.2' : n1;
				const n3 = ts1 === 1 ? 'HAND.note.3' : n1;
				m = { t0: now(), ts: ts1, firstS: null, atS: null, handS: 0, shutS: 0, pinches: 0, early: 0, fell: false, floor: false, auto: 0 };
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
						mark('H1shut');
						// Shut and latched (the world plays its own shut mark): the
						// overlay is on at once; the motion falls in real time.
						line(ctx, 'HAND.cap.6', n2, null, ts1 === 1 ? null : [1]);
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
					// The fall is SEEN at its midpoint: "is weakening" until the floor,
					// where "barely contracts" is true (bio defect 3); then "press
					// again to open" (the artery is latched: defect 6). The hand may
					// open at any time: the beat completes with the opening.
					line(ctx, 'HAND.fbr.5', n3);
					e = await hand(ctx, ['artery-open', 'motion-floor'], POLL.floorOrOpen);
					if (e.what === 'motion-floor') {
						x.floor = true;
						mark('H1floor');
						e = await hand(ctx, ['artery-open'], POLL.open, line(ctx, 'HAND.fbr.1', n3));
						if (!e) {
							line(ctx, 'HAND.cap.8', n2, 'open');
							e = await hand(ctx, ['artery-open'], POLL.open);
						}
					}
					if (e.auto) x.auto++;
					await acted(ctx, e);
					mark('H1open');
					// HAND.fbr.4 after EVERY opening, then HAND.fbr.3 until the motion
					// is seen to return; a new pinch and opening starts both again.
					const backS = HEART_SQUEEZE.returnFrom * ts1 + V5_H1.seeReturnS;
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
		'H8-01': {
			async run(ctx) {
				plateChapter('W7');
				const r = rescue();
				b8 = { t0: null, firstS: null, atS: null, acts: 0, runs: [], shown: new Set() };
				rs = newRun(0);
				opened = false;
				const x = b8;
				try {
					// The blocked section inside the "what if" (from L2 by the
					// student's own press on the artery, as W7-01); the tray comes in
					// the same covered frame whenever the picture changes.
					const own = () => r.enter({ waitMinutes: 0 });
					let v = false;
					await go.blocked(ctx, () => (v = own()), rescued);
					if (!(await asked(ctx, r, own, v))) {
						giveWay('H8-01', 'rescue');
						return;
					}
					rescued = true;
					go.shortened(true);
					// "The tool in the hand is a model" in the strip's turns while a
					// tool is on the tray (bio defect 12).
					setLayer(['RESC.note.5'], 'L3', () => !!rs && rs.called && !rs.flow);
					x.t0 = now();
					mark('H8');
					await say(ctx, rescueLines(true), { tick: tickRescue, shown: x.shown });
					endRun();
					if (!x.acts) await acted(ctx, {});
					mark('H8result');
					// The result's own caveats turn with the pages after it.
					const owed = ['RESC.note.1', 'RESC.note.2'];
					// ONE replay, offered with its premise in words (RESC.pan.3: bio's
					// blocker; no row, no offer): "what if they had called only after
					// waiting a long time?" The same hands do the balloon again; only
					// the call differs. The tray goes first: a hand over it has no ray
					// for the two buttons.
					let replay = false;
					if (META[V5_H8.premiseRow] && V5_H8.replayOn.includes(route) && (route !== 'main' || ctx.ahead() >= -V5_H8.replayBehindS) && saved() !== null) {
						if (r.leave) r.leave();
						const again = { id: 'h8-again', label: STRINGS['V.btn.5'], side: 'left' };
						show(ctx, 'full', panel(rowLines(V5_H8.premiseRow), { buttons: [again, BUTTONS.NEXT] }), { hint: { button: again.id } });
						pinNote(owed.shift());
						replay = (await ctx.waitPress(again.id, BUTTONS.NEXT.id)).id === again.id;
					}
					if (replay) {
						stage.show(null);
						const later = () => r.enter({ waitMinutes: V5_H8.replayWaitMin, start: V5_H8.replayStart });
						rs = newRun(V5_H8.replayWaitMin);
						opened = false;
						v = false;
						await go.covered(() => (v = later()));
						if (await asked(ctx, r, later, v)) {
							go.shortened(true);
							syncRescue();
							mark('H8replay');
							await say(ctx, rescueLines(false), { tick: tickRescue, shown: x.shown });
							endRun();
							// REQUIRED directly after the replay's result (bio's blocker):
							// the difference is not in the hands, it is in the late call.
							await say(ctx, [{ id: 'RESC.fbr.7', note: 'RESC.note.3' }]);
						} else note('H8-01', 'the replay was refused by world.hands.rescue.enter(): the beat went on without it');
					}
					// The takeaway of the result(s); the call stays the LAST line.
					await say(ctx, [{ id: 'RESC.fbr.4', note: owed.shift() }, { id: 'RESC.fbr.5', note: owed.shift() }, { id: 'RESC.fbr.6', values: emergencyValues }]);
				} finally {
					if (ctx.aborted) awayRescue(true);
				}
				mark('H8end');
				awayRescue(false);
			},
			async skip() {
				// Left before the flow was back and not reopened by the slice: W7's end state.
				if (!opened) await go.reopen();
				opened = true;
			},
		},
		'HT-01': {
			async run(ctx) {
				await go.closeWhatIf(ctx);
				plateChapter('W9');
				const t = twin();
				ts = newTwin();
				const x = ts;
				try {
					// The lab stands in the section's place: ONE world fade of the
					// surface's own from wherever the world is («Дахин»: the lab that
					// stood goes first), the handle held back.
					await go.twins();
					if (t.active === true && t.leave) await t.leave();
					const own = () => t.enter({ pull: false });
					if (!(await asked(ctx, t, own, own()))) {
						giveWay('HT-01', 'twin');
						return;
					}
					const hold = (on) => {
						if (t.setPullAllowed) t.setPullAllowed(!on);
					};
					hold(true);
					await settle(ctx);
					x.t0 = now();
					mark('HT');
					// Chips first; a student who places none gets the hints, then
					// the beat goes on (the pull is never refused for good).
					await say(ctx, [{ id: 'TWIN.pan.1', note: 'TWIN.note.1', ask: 'chip', done: () => x.chips > 0 || x.pulls > 0 || (x.hint2 !== null && now() - x.hint2 >= V5_HT.noChipS) }], { tick: tickTwin });
					// REQUIRED before the lever (bio A.4): each twin stands for 100 people.
					await say(ctx, [{ id: 'TWIN.pan.2', note: 'TWIN.note.1' }], { tick: tickTwin });
					hold(false);
					const max = route === 'main' && ctx.ahead() < -V5_HT.behindS ? V5_HT.maxResultsBehind : V5_HT.maxResults;
					let prev = null;
					for (let n = 0; ; ) {
						// The pull, to its result (a result that came while a line was
						// read is taken up here).
						await say(ctx, [{ id: 'TWIN.cap.1', note: 'NOTE.note.12', ask: 'pull', done: () => x.results > n }], { tick: tickTwin });
						n = x.results;
						const cur = x.result;
						const r0 = x.resets;
						// The student has begun the next run (a chip changed, the handle pulled).
						const again = () => x.resets > r0;
						const next = () => again() || tickTwin();
						mark(n === 1 ? 'HTresult' : 'HTrerun');
						const { list, owed } = twinLines(n, cur, prev);
						prev = cur;
						if (await say(ctx, list, { tick: next })) continue;
						if (t.focus) t.focus(null);
						// The rerun's line (never a ray press while the lab stands, J.26
						// ruling 11): changing a chip or pulling the handle starts it.
						const offer = { id: 'TWIN.btn.1', note: owed[0] || 'TWIN.note.1' };
						if (!(cur.hA + cur.hB >= 1)) {
							// No chip on either twin: the beat's point is a habit. One
							// more run with a chip is asked for (the Skip chip after two).
							x.empty++;
							if (x.empty >= V5_HT.skipAfterEmpty) stage.ui.showSkip(true);
							await say(ctx, [{ ...offer, ask: 'chip', done: again }], { tick: tickTwin });
							continue;
						}
						stage.ui.showSkip(false);
						// Offered, never required; TWIN.fbr.3 last (a rerun begun while
						// it stands still counts).
						const last = { id: 'TWIN.fbr.3', note: 'TWIN.note.1' };
						if (n >= max) {
							await say(ctx, [last]);
							break;
						}
						mark('HToffer');
						if (!(await say(ctx, [{ ...offer, stand: V5_HT.offerS }, last], { tick: next }))) break;
					}
					if (!x.acts) await acted(ctx, {});
					mark('HTend');
				} finally {
					stage.ui.showSkip(false);
					if (t.focus) t.focus(null);
					if (ctx.aborted) endHT(true);
				}
				endHT(false);
				// One fade back to the body at rest: the lab goes with the level
				// change (a surface that stays is asked to leave).
				await go.body();
				if (t.active === true && t.leave) await t.leave();
			},
			// "Skip step" skips the hands' work, not the finding: with the lab
			// standing and no result on its display, the lab finishes the run at
			// once with the chips that lie in the slots (`skip({ keep: true })`,
			// under ONE cover) and the result gets its required lines (the count's
			// scope first: the digits never stand alone); a second Skip leaves
			// them. A result that stood already was seen: the beat just leaves.
			async skip(ctx) {
				endHT(true);
				const t = twin();
				try {
					if (t && t.active === true && t.skip && t.phase !== 'result') {
						let ok = false;
						await go.covered(() => (ok = t.skip({ keep: true }) !== false));
						const cur = ok && t.result ? readResult(t.result) : null;
						if (cur && Number.isFinite(cur.kA) && Number.isFinite(cur.kB)) {
							out.ht = { ...out.ht, runs: [...(out.ht.runs || []), cur], byLab: true };
							log.v4('ht', out.ht);
							mark('HTskip');
							await say(ctx, twinLines(0, cur, null).list);
						}
					}
				} finally {
					stage.show(null);
					await go.body();
					if (t && t.active === true && t.leave) await t.leave();
				}
			},
		},
	};

	return {
		scripts,
		/** The beat's world surface is there and has not said no. */
		can: (beat) => !!SURFACE[beat] && !failed[beat] && SURFACE[beat]() === true,
		/** Per frame while the lesson clock runs (no allocation). */
		update(delta) {
			if (m) {
				const h = heart();
				if (h.held) m.handS += delta;
				if (h.shutNow === true) m.shutS += delta;
			}
			if (rs && rs.work) rs.handS += delta;
			if (ts && ts.work) ts.handS += delta;
		},
		/** «Дахин» restarts the moment: W2 = the copy away (H1 enters again),
		 *  W0 = the pair away (a pair already done is not asked for again),
		 *  W7 = the tray away (H8 enters again under a cover), W9 = the lab away. */
		restart(moment) {
			stage.ui.showSkip(false);
			if (moment === 'W2') {
				m = null;
				if (heart() && heart().leave) heart().leave();
			} else if (moment === 'W0' && hs().clearOnboard) hs().clearOnboard();
			else if (moment === 'W7' && rescue()) {
				b8 = rs = null;
				go.shortened(false);
				if (rescue().leave) rescue().leave();
			} else if (moment === 'W9' && twin()) {
				ts = null;
				if (twin().leave) twin().leave();
			}
		},
		report: () => ({ h0: out.h0, h1: out.h1, h8: out.h8, ht: out.ht, failed: Object.keys(failed) }),
	};
}
