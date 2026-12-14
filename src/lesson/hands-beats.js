/**
 * @file The hand beats of route V (owner: lesson-designer; T-011 step 3,
 * D-057, D-058; docs/lesson/V5-HANDS-ON-STUDY.md C.3; SCRIPT 46; bio review
 * 2026-12-12 parts A.1-A.4). Loaded ONLY with `hands=1`, in the hands
 * layer's lazy chunk (src/scenes/u02-lesson.js imports it dynamically), so
 * route V4 carries none of it.
 *
 *   const beats = createHandBeats({ stage, world, log, ... });
 *   beats.scripts          { 'H0-01', 'H1-01', 'H2-01', 'H4-01', 'H5-01',
 *                          'H6-01', 'H7-01', 'H8-01', 'H9-01', 'HT-01' }: run /
 *                          skip, like the step scripts of u02-lesson.js
 *   beats.can(beat)        the beat's world surface is there (and has not
 *                          said no): else its V4 step is played
 *   beats.update(delta)    per frame while the lesson clock runs
 *   beats.restart(moment)  «Дахин» on the moment: its things away
 *   beats.report()         { h0, h1, h2, h4, h5, h6, h7, h8, h9, ht, failed }
 *   beats.yieldBeat(beat)  the beat gives way NOW (H7 under the calm panel's
 *                          "as a diagram": the lesson diverts to W5-91)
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
 * No beat plays a reward cue (bio teacher-spec 1.3 item 4; SCRIPT 46.5),
 * except H9's optional pocket: SND-HABIT, as W10's choice (bio owner-try
 * 3.4: a learning moment, praise allowed; never a score).
 *
 * T-013 (D-063; docs/lesson/V6-OWNER-TRY-1.md; bio owner-try 2026-12-13):
 * H2-01 the scout ride (in place of W3-01), H4-01 the release test (in place
 * of W4-02), H7+ the threads inside H7-01 (`platelets.threads`), H9-01 the
 * habit bench (in place of HT-01). Every wait of theirs carries «Дараах»
 * (V6_GO, `ringThen`): the first press points, the next does the act by
 * the model; nothing waits for good.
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
 * T-012 (D-060; bio review 2026-12-12 hands-phase2 Parts 1-3; SCRIPT 47):
 *
 * H5-01, "be the white cell" (in place of W4-03; src/scenes/hands-white.js
 * on `world.hands.white`, at the wall close-up L3W; round 1 = the TYPICAL
 * supply). The close-up of steps 1-2 stands (route main), or is entered here
 * from the section at its start age (route hands); the tray comes in one
 * covered frame. Lines (bio 1.7), one at a time:
 *   WCEL.cap.1          until the cell is taken (the «Өсгөлт» value line)
 *   WCEL.cap.2          until it is through the lining (WCEL.h1.1 = hint 1)
 *   WCEL.fbr.1          the lining is whole
 *   WCEL.cap.3          until the first swallow (by the hand or by itself)
 *   WCEL.fbr.2          after the 2nd swallow
 *   WCEL.fbr.3          after the 3rd swallow or 6 droplets waiting
 *   WCEL.fbr.4          at FULL;  WCEL.fbr.5 with the three called cells
 *   WCEL.fbr.6          the term «өөхний хуримтлал (товруу)», alone
 *   WCEL.fbr.7          REQUIRED LAST: the amount that arrives decided it
 * Strip (each line pins its own note): V.note.4 from the start to the end;
 * from the take NOTE.note.17 and WCEL.note.2 (the model's supply) in turn
 * with it; from the first swallow WCEL.note.1 too (with V.note.4: "seen in
 * cell cultures and in mice"). Never "lost / faster / try harder", no count,
 * no cue. Then one fade back to the section (the tray goes in it).
 *
 * H6-01, "turn time, measure, wipe" (in place of W4-04; src/scenes/
 * hands-time.js on `world.hands.time`, at L3; `enter({ fromAge })` = the
 * section's age when it is 25..45, else 25; always under one cover). The wheel is
 * locked until the "before" is measured, so the student's own "before"
 * comes first:
 *   TIME.cap.2 -> TIME.tmpl.1 {W}             the "before" (25)
 *   TIME.cap.1                                until the stop at 45
 *   TIME.cap.2 -> TIME.tmpl.1 -> TIME.fbr.1 -> TIME.fbr.2 (term «бүрхүүл»)
 *   TIME.cap.1                                until the stop at 65
 *   TIME.cap.2 -> TIME.tmpl.1 -> TIME.fbr.3 (-> TIME.fbr.4 on main)
 *   TIME.cap.3 (the wipe) -> TIME.fbr.5 -> TIME.fbr.6 (-> TIME.fbr.7 main)
 *   TIME.pan.1 (term, alone) -> TIME.pan.2: the two stand >= V5_H6.termS
 * {W} is the module's own reading (`measured.text`, else `result.widths`),
 * never typed. Strip: NOTE.note.7 and TIME.note.1 in the layer; NOTE.note.12
 * and V.note.19 pinned at the 45 and 65 stops. Skip = `time.skip()` under
 * one cover, then the owed lines (TIME.fbr.2, .3, .6 after a .5, the term).
 *
 * H7-01, "be the platelets" (in place of W5-01, W6-01 and W6-02; s3=play
 * only; src/scenes/hands-platelets.js on `world.hands.platelets`, at L3
 * inside the "what if"). The entry page of W5-01 (NOTE.note.33 with
 * «Энд үзэх», the Skip chip out), then the tray under one cover with the
 * RC-15 cue (the module cracks the cap 2.5 s later, far):
 *   V5-91.pan.1 (NOTE.note.19) -> PLAT.cap.1 (term) -> PLAT.cap.2 (until the
 *   third holds; PLAT.fbr.1 once, between, when one is carried on) ->
 *   PLAT.fbr.2 -> PLAT.fbr.3 -> [the shut] PLAT.fbr.4 (term) -> PLAT.fbr.5 ->
 *   [the copy] PLAT.cap.3 -> PLAT.fbr.6 (HAND.cap.6 line 1 when H1 had no
 *   pinch) -> PLAT.fbr.7 (or at once on a press on the copy) -> PLAT.fbr.8 ->
 *   PLAT.fbr.9 (term; then setInfarctShown) -> PLAT.fbr.10 with V.note.16
 *   pinned >= V4_TIMES.infarctNoteS -> the tray away -> the EARLIER picture
 *   (W6-02's drawing «Загвар», glass closed; at L3, the section's blood
 *   hidden under one cover while it stands) with PLAT.fbr.11, PLAT.fbr.12.
 * The subject of every line is the clot, the blockage or the body's repair,
 * never the student. Skip = `platelets.skip()` under one cover (or the
 * blocked section set), then PLAT.fbr.4, .9, .10 if not yet shown.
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
// D-062 (byte gate): the hands-on prompt groups (SCRIPT 46-47) register here, in the lazy chunk `hands`.
import './strings-hands.js';
import * as THREE from 'three';
import { META, STRINGS, groupDigits } from './strings.js';
import { TRUE_BLOOD_AT_S, V4_TIMES, V5_H1, rideSeconds } from './plan-u02.js';
import { BUTTONS } from '../ui/story-pages.js';
import { EYE_Y } from '../core/layout.js';
import { HEART_SQUEEZE } from '../sim/heart-squeeze.js';
import { createCallout } from '../ui/callout.js';
import { emergencyValues } from './emergency.js';
import { playCue } from '../audio/engine.js';

const r1 = (x) => Math.round(x * 10) / 10;
const isHand = (x) => x.type === 'hands';
/** A hand event or the caption's «Дараах» (a line with `next`, T-013). */
const handOrNext = (x) => isHand(x) || (x.type === 'press' && x.id === BUTTONS.NEXT.id);
/** Seconds between two looks at the hands while a line stands. */
const TICK_S = 0.2;
/** Seconds a surface that says "not now" is asked again before its beat
 *  gives way to the V4 step. */
const ENTER_WAIT_S = 5;

/** H5 "be the white cell" (design values; every rule of the round is the
 *  sim's, src/sim/white-game.js: bio 1.2-1.4). `supply` round 1 (H5) is the
 *  TYPICAL one (the cell fills whatever the hand does); `calledN` the cells
 *  the full cell calls (WCEL.fbr.5 stands until they are there, at most
 *  `calledS`); after `maxS` without the end state the round's end is shown
 *  by the surface's `skip()` (a stalled surface never holds the lesson). */
export const V5_H5 = Object.freeze({ supply: 'typical', calledN: 3, calledS: 12, maxS: 180 });

/** H6 "turn time, measure, wipe" (the dial, stops and widths are the
 *  sim's, src/sim/channel-measure.js: bio 2.2-2.4). `fromAge` the student's
 *  own "before"; `termS` the two term lines TIME.pan.1 + TIME.pan.2 together
 *  at least (bio 2.5, as KEY.ath.1: V4_TIMES.keyTermS); the optional lines
 *  TIME.fbr.4 and TIME.fbr.7 only on `longOn`. */
export const V5_H6 = Object.freeze({ fromAge: 25, termS: V4_TIMES.keyTermS, longOn: Object.freeze(['main']) });

/** H7 "be the platelets" (the plug's times are the sim's, src/sim/
 *  platelet-crew.js: bio 3.2-3.4). Seconds after which a wait gives up on a
 *  surface event that did not come (the crack, the shut, the copy): the
 *  beat goes on from the surface's flags (and `skip()` for a shut that never
 *  came). `embolusS`: the earlier picture stands at least (bio 3.4). */
export const V5_H7 = Object.freeze({ tearCapS: 8, shutCapS: 45, callbackCapS: 15, embolusS: 8, embolusRows: Object.freeze(['PLAT.fbr.11', 'PLAT.fbr.12']), plugCapS: 8 });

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

/** THE WAY ON (T-013, D-063 (2): on the owner's first try a student stood
 *  at a wait of HT and did not know how to go on). At every line of H1, H5,
 *  H6, H7, H8 and HT that waits for the student's act (H5-H7 draw the ring
 *  themselves: their module's `hint`), the thing to act on is pointed at
 *  `pointS` after the line is shown (the world's drawn hint, level 1: a
 *  slow ring at the thing, three soft ticks; again after the line is put
 *  back), and the Skip chip (D-053 / D-054, J.21 ruling 3 (b)) is out
 *  `skipS` after the line FIRST stood (lesson seconds: frozen in a calm
 *  state), until the act came. UI-86's ladder runs on as before (its hint
 *  2, the ghost hand; its hint 3). Design values; DC-101 asks whether they
 *  are early enough and not pushy. */
export const V5_WAY = Object.freeze({ pointS: 2, skipS: 10 });

/** T-013 (D-063; docs/lesson/V6-OWNER-TRY-1.md 1.3, D5): every line of H2,
 *  H4, H7+ and H9 that waits for an act carries «Дараах» (NAV.btn.1) from its
 *  first frame. The first press points at the thing at once (the way ring);
 *  the next press has the model do that one act (`ringThen`), so no wait
 *  can stall. H4: the guess ends without a pin `noGuessS` after hint 2. */
export const V6_GO = Object.freeze({ noGuessS: 6 });
/** H2's log names (src/sim/ride-log.js items -> SCRIPT rows: names only). */
const NAME_ROW = Object.freeze({ red: 'S1-02.ans.1', platelet: 'S1-02.ans.3', white: 'S1-02.ans.2', lining: 'RIDE.ans.2' });
/** UI C.2a: a BODY line is planned at 40 characters (H2's list of names). */
const LOG_LINE = 40;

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
export function createHandBeats({ stage, world, log, route, s3 = 'play', plateChapter, plateStep, mark, note, settle, waitOr, show, pinNote, setLayer, cap, panel, rowLines, charsIn, readingAllowance, sndStop, now, lessonSeconds, go }) {
	const hs = () => world.hands;
	const heart = () => world.hands.heart;
	const rescue = () => world.hands.rescue;
	const twin = () => world.hands.twin;
	const white = () => world.hands.white;
	const time = () => world.hands.time;
	const plates = () => world.hands.platelets;
	// T-013 (D-063): the ride's beat (world.ride is the ride controller), the release test, the habit bench.
	const rideB = () => world.hands.ride;
	const rel = () => world.hands.release;
	const bench = () => world.hands.bench;
	/** bio build read 2026-12-14 D-1: after PLAT.fbr.4 («цусны бүлэн (тромб)»
	 *  first used) the world may put NOTE.note.21 on H7's strip again. */
	const clotNamed = () => world.setClotNamed && world.setClotNamed(true);
	const out = { h0: null, h1: null, h2: null, h4: null, h5: null, h6: null, h7: null, h8: null, h9: null, ht: null };
	/** A beat whose surface said no: it gives way to its V4 step. */
	const failed = {};
	const SURFACE = {
		'H0-01': () => typeof hs().onboard === 'function',
		'H1-01': () => !!(heart() && heart().enter),
		'H5-01': () => !!(white() && white().enter),
		'H6-01': () => !!(time() && time().enter),
		// The played tear: only with the Scene 3 preset `s3=play` (diagram / skip: the V4 forms).
		'H7-01': () => s3 === 'play' && !!(plates() && plates().enter),
		'H8-01': () => !!(rescue() && rescue().enter),
		'HT-01': () => !!(twin() && twin().enter),
		'H2-01': () => !!(rideB() && rideB().enter && rideB().want),
		'H4-01': () => !!(rel() && rel().enter),
		'H9-01': () => !!(bench() && bench().enter),
	};
	/** Measures while a beat runs: H1's; H8's beat and its run in force; HT's. */
	let m = null;
	let b8 = null;
	let rs = null;
	let ts = null;
	/** Measures while H5, H6, H7 run; the ids each showed (kept for its Skip). */
	let w5 = null;
	let t6 = null;
	let p7 = null;
	const shownOf = { h2: new Set(), h4: new Set(), h5: new Set(), h6: new Set(), h7: new Set(), h9: new Set() };
	/** Measures while H2, H4, H9 run (T-013). */
	let r2 = null;
	let h4 = null;
	let b9 = null;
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
		if (r2) seenRide(r2, w, e);
		if (h4) seenRelease(h4, w, e);
		if (b9) seenBench(b9, w, e);
		if (w5) seenWhite(w5, w, e);
		if (t6) seenTime(t6, w, e);
		if (p7) seenPlates(p7, w, e);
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
	/** H5: the white cell's events (src/scenes/hands-white.js header). */
	function seenWhite(x, w, e) {
		firstAct(x, e);
		if (w === 'cell-ready') x.ready = true;
		else if (w === 'cell-taken' || w === 'cell-retaken') x.taken = x.held = true;
		else if (w === 'cell-let-go') {
			x.held = false;
			x.letGo++;
		} else if (w === 'cell-rest') x.held = false;
		else if (w === 'cell-in') x.inWall = true;
		else if (w === 'seam-miss') x.seamMiss++;
		else if (w === 'swallow') {
			x.swallows++;
			if (e.byHand) x.byHand++;
		} else if (w === 'handed-on') x.handedOn++;
		else if (w === 'cell-full') x.full = true;
		else if (w === 'called') x.called = Math.max(x.called, Number.isFinite(e.n) ? e.n : x.called + 1);
		else if (w === 'white-done') {
			x.done = x.taken = x.inWall = true;
			x.held = false;
			x.ending = e.ending || null;
			if (e.ending === 'full') x.full = true;
			if (Number.isFinite(e.called)) x.called = Math.max(x.called, e.called);
			x.skipped = !!e.skipped;
		}
	}
	/** H6: the dial's, the measure's and the wipe's events (src/scenes/hands-time.js header). */
	function seenTime(x, w, e) {
		firstAct(x, e);
		if (w === 'measured') {
			x.readings++;
			const txt = mmText(e.text, e.mm);
			const at = (age) => Math.abs(e.age - age) < 0.5;
			if (x.before === null) x.before = txt;
			else if (e.station === 'B' && x.stop65 && at(65)) x.w65 = x.w65 || txt;
			else if (e.station === 'B' && x.stop45 && at(45)) x.w45 = x.w45 || txt;
		} else if (w === 'stop') {
			if (e.age >= 64.5) x.stop65 = true;
			else if (e.age >= 44.5) x.stop45 = true;
		} else if (w === 'wheel-taken') x.wheel++;
		else if (w === 'wipe-start') x.wiping = true;
		else if (w === 'wipe-done') x.wiped = true;
		else if (w === 'time-done') {
			x.done = x.stop45 = x.stop65 = true;
			x.skipped = !!e.skipped;
		}
	}
	/** H7: the tray's, the plug's and the copy's events (src/scenes/hands-platelets.js header). */
	function seenPlates(x, w, e) {
		firstAct(x, e);
		if (w === 'tear') x.tear = true;
		else if (w === 'platelet-taken') x.taken++;
		else if (w === 'platelet-held') x.placed = Math.max(x.placed + 1, Number.isFinite(e.n) ? e.n : 0);
		else if (w === 'carried-on') {
			x.carried++;
			// The refusal is true and worth ONE line (bio 3.1): never a "wrong" cue.
			if (!x.plug && !x.said.has('PLAT.fbr.1')) {
				x.said.add('PLAT.fbr.1');
				x.mid.push({ id: 'PLAT.fbr.1', note: 'PLAT.note.1' });
			}
		} else if (w === 'plug-start') x.plug = true;
		else if (w === 'blocked') x.plug = x.blocked = true;
		// H7+ (T-013, bio owner-try 2.2): the clump, the readings, the threads, the stages.
		else if (w === 'plugged') x.plug = x.plugged = true;
		else if (w === 'threads-open') x.threadsOpen = true;
		else if (w === 'measured') {
			const t = e.moment === 'shut' ? null : mmText(e.text, e.mm);
			if (e.moment === 'shut') x.w2 = true;
			else if (x.w1 === null) x.w1 = t;
			x.widths.push(e.moment === 'shut' ? 'shut' : t);
		} else if (w === 'thread-formed') {
			x.formed++;
			if (e.assisted) x.assisted++;
			if (x.formed === 1) x.mid.push({ id: 'FIBR.fbr.1', note: 'FIBR.note.2' });
		} else if (w === 'thread-refused') {
			x.refused++;
			if (!x.said.has('FIBR.fbr.4')) {
				x.said.add('FIBR.fbr.4');
				x.mid.push({ id: 'FIBR.fbr.4', note: 'FIBR.note.1' });
			}
		} else if (w === 'red-held') {
			if (!x.said.has('FIBR.fbr.2')) {
				x.said.add('FIBR.fbr.2');
				// bio build read 2026-12-14 D-1: no «бүлэн» note before PLAT.fbr.4.
				x.mid.push({ id: 'FIBR.fbr.2', note: 'FIBR.note.1' });
			}
		} else if (w === 'stage') {
			x.stages = Math.max(x.stages + 1, Number.isFinite(e.n) ? e.n : 0);
			if (x.stages === 2) x.mid.push({ id: 'FIBR.fbr.3', note: 'FIBR.note.3' });
			const t = mmText(e.text, e.mm);
			// The width at each stage, computed by the sim (BQ-C1); TIME.note.1 with every value.
			if (t && !x.skipped) {
				x.widths.push(t);
				x.mid.push({ id: 'TIME.tmpl.1', values: { W: t }, note: 'TIME.note.1' });
			}
		}
		else if (w === 'callback') {
			x.callback = true;
			x.callbackAt = now();
		} else if (w === 'cannot-open') {
			x.presses++;
			// Answered once by PLAT.fbr.7, at once (bio 3.3); the list then leaves it out.
			if (x.callback && !x.said.has('PLAT.fbr.7')) {
				x.said.add('PLAT.fbr.7');
				x.mid.push({ id: 'PLAT.fbr.7', note: 'HAND.note.1' });
			}
		} else if (w === 'platelets-done') {
			x.done = x.tear = x.plug = x.blocked = x.callback = true;
			x.skipped = !!e.skipped;
		}
	}
	/** H2: the scout ride's events (src/scenes/hands-ride.js header). Lines
	 *  the module sends (RIDE.fbr.6 first) and the names ticked are read in
	 *  between; the answer's lines are kept for A4. */
	function seenRide(x, w, e) {
		firstAct(x, e);
		const lines = (ids) => (Array.isArray(ids) ? ids.filter((id) => META[id]).map((id) => ({ id })) : []);
		if (w === 'predicted') x.predicted = e.slot || true;
		else if (w === 'ride-start') {
			x.form = e.form || null;
			x.mid.push(...lines(e.lines));
		} else if (w === 'ride-calm') {
			x.calm++;
			x.calmBack = true;
			x.mid.length = 0;
		} else if (w === 'ride-near-stop') x.mid.push(...lines(e.lines));
		else if (w === 'ride-end') x.ended = true;
		else if (w === 'log-open') {
			x.logOpen = true;
			if (Array.isArray(e.items)) x.items = e.items.slice();
		}
		else if (w === 'ticked') {
			x.logged.push(e.name);
			if (NAME_ROW[e.name]) x.mid.push({ id: NAME_ROW[e.name] });
		} else if (w === 'answer-start') x.answering = true;
		else if (w === 'answer-shown') x.answer = Array.isArray(e.lines) ? e.lines.slice() : [];
		else if (w === 'next' && e.result === 'next') x.next = true;
		else if (w === 'skipped') x.skipped = true;
	}
	/** H4: the release test's events (src/scenes/hands-release.js header). */
	function seenRelease(x, w, e) {
		firstAct(x, e);
		if (w === 'guessed') x.guess = e.index;
		else if (w === 'fates-shown') x.fates = true;
		else if (w === 'release-done') {
			x.done = x.fates = true;
			x.skipped = !!e.skipped;
		} else if (w === 'next') x.next = true;
	}
	/** H9: the habit bench's events (src/scenes/hands-bench.js header). The
	 *  token backs and the pocket's lines are read in between. */
	function seenBench(x, w, e) {
		firstAct(x, e);
		const lines = (l, note) => (Array.isArray(l) ? l.map((r) => (typeof r === 'string' ? { id: r, note } : { id: r.id, note: r.note || note, values: r.values })).filter((r) => META[r.id]) : []);
		if (w === 'token-taken') {
			x.off = Number.isFinite(e.off) ? e.off : x.off + 1;
			x.mid.push(...lines(e.lines, e.note || 'TWIN.note.1'));
		} else if (w === 'token-locked') {
			x.locked++;
			if (e.firstTry !== false) x.mid.push(...lines(e.lines, 'TWIN.note.1'));
		} else if (w === 'pull-start') x.pulls++;
		else if (w === 'pulled') {
			x.pulled = true;
			x.result = { hA: e.hA, hB: e.hB, kA: e.kA, kB: e.kB, skipped: !!e.skipped };
			x.resultLines = lines(e.lines, 'TWIN.note.3');
		} else if (w === 'kept') {
			x.kept = e.card || x.kept;
			x.mid.push(...lines(e.lines, null));
			playCue('SND-HABIT');
		} else if (w === 'next') {
			x.nexts++;
			if (e.result === 'next') x.next = true;
		}
	}
	/** A width as the student saw it on the caliper: the module's own text
	 *  («3,0»), else its millimetres at one decimal, decimal comma, half up. */
	function mmText(text, mm) {
		if (typeof text === 'string' && text) return text;
		if (!Number.isFinite(mm)) return null;
		return (Math.floor(mm * 10 + 0.5 + 1e-6) / 10).toFixed(1).replace('.', ',');
	}
	/** The chip's own row, in between, the first time a hand places (or
	 *  tries) that kind (bio 2026-12-12 hands-slices-build defect 8). */
	function nameChip(chip) {
		const row = V5_HT.chipRow[chip];
		if (!row || !META[row] || ts.named.has(chip)) return;
		ts.named.add(chip);
		ts.mid.push({ id: row, note: 'TWIN.note.1' });
	}
	// ── The way on (V5_WAY): H1, H5, H6, H7, H8 and HT ──────────────────────
	/** The hint names H5-H7 draw themselves (their module's `hint`: the
	 *  world's drawn hint, src/core/hands-hint.js, knows slices A-C only). */
	const WAY_OF = Object.freeze({ 'white-take': 'white', 'white-in': 'white', 'white-swallow': 'white', measure: 'time', turn: 'time', wipe: 'time', platelet: 'platelets', 'clot-measure': 'platelets', thread: 'platelets' });
	const WAY_SURFACES = ['white', 'time', 'platelets'];
	/** The world's drawn hint for `ask` (a name, or a function of the state)
	 *  at `level` (0 = off): the world's own, and the H5-H7 module whose
	 *  name it is (the others off). Returns the name pointed at. */
	function point(ask, level) {
		const what = level > 0 ? (typeof ask === 'function' ? ask() : ask) : null;
		if (hs().hint) hs().hint(what, level);
		for (let i = 0; i < WAY_SURFACES.length; i++) {
			const s = hs()[WAY_SURFACES[i]];
			const mod = s && s.module;
			if (mod && mod.hint) mod.hint(what && WAY_OF[what] === WAY_SURFACES[i] ? what : null, what ? level : 0);
		}
		return what;
	}
	/** A beat with the way on runs; the ask line that waits ({ id, ask, t:
	 *  seconds since it first stood, pt: since it was last put, pointed,
	 *  cur: the name pointed at (an ask that follows the state is pointed
	 *  again when its name changes) }). */
	let wayOn = false;
	let way = null;
	/** Who wants the Skip chip out: the beat's own rule, the way's timer. */
	const chip = { beat: false, way: false };
	function setChip(who, on) {
		chip[who] = !!on;
		stage.ui.showSkip(chip.beat || chip.way);
	}
	/** A line was put (`line()`): an ask of a way beat opens its way, or
	 *  points again when the same line is put back. A watched line leaves
	 *  the way as it is (a line read in between: the act is still owed). */
	function wayLine(id, ask) {
		if (!wayOn || !ask) return;
		if (way && way.id === id) {
			way.pt = 0;
			way.pointed = false;
			return;
		}
		wayClose();
		way = { id, ask, t: 0, pt: 0, pointed: false, cur: null };
	}
	/** The act came (or the beat ends): the pointer off, the way's chip in. */
	function wayClose() {
		if (!way) return;
		if (way.pointed) point(null, 0);
		way = null;
		if (chip.way) setChip('way', false);
	}
	function wayBegin() {
		wayOn = true;
		way = null;
		chip.beat = chip.way = false;
	}
	function wayEnd() {
		wayClose();
		wayOn = false;
		chip.beat = chip.way = false;
		stage.ui.showSkip(false);
	}
	/** The caption's «Дараах» on a line that waits (V6_GO, T-013): the first
	 *  press points at the thing now; every press after it does `act` (the
	 *  model does that one act, or the beat goes on). */
	function ringThen(act) {
		let rung = false;
		return () => {
			if (rung) return act();
			rung = true;
			if (way) {
				way.pointed = true;
				way.cur = point(way.ask, 1);
			}
		};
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
	const hinter = (ask, h1 = null) => (level) => {
		// Hint 1 (and 3) of a line with its own hint row (WCEL.h1.1, TIME.h1.1,
		// PLAT.h1.1): in the page's hint line.
		const h = typeof h1 === 'function' ? h1() : h1;
		if (h && level !== 2 && stage.shown) stage.setHint(level === 0 ? null : rowLines(h).join(' '));
		point(ask, level);
		if (level !== 2) return;
		playCue('SND-UI-HINT2', { count: 1 });
		if (ts && ts.hint2 === null) ts.hint2 = now();
		if (h4 && h4.hint2 === null) h4.hint2 = now();
	};
	/** One line of SCRIPT 46, alone on screen. `ask` names the act that ends
	 *  it (a FIND page); without it the line is watched. `note`: the strip
	 *  note pinned with it. Returns the line's reading allowance (s). */
	function line(ctx, id, noteId = null, ask = null, only = null, values = null, { h1 = null, mag = false, rows = null, next = false, text = null } = {}) {
		// `text`: lines already composed of SCRIPT rows (H2's ask with the names still to find).
		const l = text || (rows ? rows.flatMap((r) => rowLines(r)) : rowLines(id, only, values));
		const chars = charsIn(l);
		// `mag`: the first caption after a change of level carries «Өсгөлт {M}×» (bio ruling 4).
		const value = mag && world.magCaption ? world.magCaption() : null;
		const term = META[id] && META[id].newTerm ? META[id].newTerm : null;
		// UI C.2a: a caption holds ONE body line under a value line; a value
		// over two lines (WCEL.cap.1, TIME.cap.2) is the `full` layout (BIG
		// value above two body lines), as V4 shows V4-02.cap.3. Same order.
		// T-013: «Дараах» on a line that waits (V6_GO); three lines (H2's answers) are a full page.
		const btn = next ? BUTTONS.NEXT : null;
		if ((value && l.length > 1) || l.length > 2) stage.show('full', panel(l, { value, term, buttons: btn ? [btn] : [] }));
		else stage.show('caption', cap(l, { value, term, button: btn }));
		ctx.page(ask ? { type: 'find', chars, hint: hinter(ask, h1) } : next ? { type: 'press', chars, hint: (lv) => stage.pulse && stage.pulse(lv > 0 ? btn.id : null) } : { type: 'watch', chars, hints: false });
		if (noteId) pinNote(noteId);
		wayLine(id, ask);
		return readingAllowance(chars);
	}
	const put = (ctx, l) => {
		if (l.focus !== undefined && twin() && twin().focus) twin().focus(l.focus);
		const mag = !!l.mag;
		l.mag = false;
		return line(ctx, l.id, typeof l.note === 'function' ? l.note() : l.note, l.ask, l.only, typeof l.values === 'function' ? l.values() : l.values, { h1: l.h1 || null, mag, rows: l.rows || null, next: !!l.next, text: l.text ? l.text() : null });
	};
	/**
	 * The lines of `list` in order, ONE caption at a time, never a page turn.
	 * A line { id, note?, only?, values?, focus?, on?, ask?, done?, keep?,
	 * stand?, h1?, mag?, text? } (`note`, `values`, `stand` may be functions;
	 * `h1` the hint-1 row of an ask; `mag` the level's value line, first put
	 * only; `text()` the lines composed at each put, in place of the row's):
	 *   on()     asked when the line is reached: false = left out
	 *   ask      the act it waits for: shown until done(); left out when
	 *            done() is true already
	 *   (no ask) read for its reading allowance (at least `stand` seconds);
	 *            `keep()` false ends it early (a line whose moment has
	 *            passed)
	 * { wait } keeps the caption in view until wait() is true (lines `tick`
	 * returns meanwhile are read in between).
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
				while (!l.wait()) {
					const x = beat(await waitOr(ctx, isHand, TICK_S));
					if (x === true) return true;
					if (!x) continue;
					for (const mid of Array.isArray(x) ? x : [x]) {
						const r2 = put(ctx, mid);
						for (const t1 = now(); now() - t1 < r2; ) await waitOr(ctx, isHand, TICK_S);
					}
				}
				continue;
			}
			// A line with `next` (T-013, V6_GO) waits like an ask: done() ends it.
			const waits = !!(l.ask || l.next);
			if ((l.on && !l.on()) || (waits && l.done())) continue;
			if (shown) shown.add(l.id);
			const stand = () => (typeof l.stand === 'function' ? l.stand() : l.stand || 0);
			let t0 = now();
			let R = Math.max(put(ctx, l), stand());
			for (;;) {
				if (waits ? l.done() : now() - t0 >= R || (l.keep && !l.keep())) break;
				const e = await waitOr(ctx, l.next ? handOrNext : isHand, waits ? TICK_S : Math.max(0.02, Math.min(TICK_S, R - (now() - t0))));
				if (e && e.type === 'press') {
					l.next(e);
					continue;
				}
				const x = beat(e);
				if (x === true) return true;
				if (!x) continue;
				for (const mid of Array.isArray(x) ? x : [x]) {
					const r2 = put(ctx, mid);
					for (const t1 = now(); now() - t1 < r2; ) await waitOr(ctx, isHand, TICK_S);
				}
				if (waits && l.done()) break;
				t0 = now();
				R = Math.max(put(ctx, l), stand());
			}
			// The act came: its way closes (the pointer off, the way's chip in).
			if (l.ask) wayClose();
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
			setChip('beat', chip);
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
		wayEnd();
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

	// ── H5 ───────────────────────────────────────────────────────────────
	const newWhite = () => ({ t0: null, firstS: null, atS: null, acts: 0, handS: 0, ready: false, taken: false, held: false, inWall: false, swallows: 0, byHand: 0, handedOn: 0, full: false, called: 0, waiting: 0, done: false, ending: null, letGo: 0, seamMiss: 0, skipped: false, k: 0, gaveUp: false });
	/** The round's flags from the surface where an event did not come (its
	 *  `result`: the SAME object, rewritten every frame; `done`, `held`). */
	function syncWhite() {
		const x = w5;
		const W = white();
		const r = W.result;
		if (r) {
			if (Number.isFinite(r.swallowed) && r.swallowed > x.swallows) x.swallows = r.swallowed;
			if (r.takenAt >= 0) x.taken = true;
			if (r.enteredAt >= 0) x.inWall = true;
			if (r.load >= 5 || r.ending === 'full') x.full = true;
			if (Number.isFinite(r.called) && r.called > x.called) x.called = r.called;
			if (Number.isFinite(r.waiting)) x.waiting = r.waiting;
		}
		if (W.held !== undefined) x.held = !!W.held;
		if (W.done === true) x.done = x.taken = x.inWall = true;
	}
	function tickWhite() {
		syncWhite();
		// A round that never reaches its end state (a stalled surface): its end is shown by skip().
		if (!w5.done && !w5.gaveUp && w5.t0 !== null && now() - w5.t0 > V5_H5.maxS) {
			w5.gaveUp = true;
			note('H5-01', `the round had no end state after ${V5_H5.maxS} s: white.skip()`);
			if (white().skip) white().skip();
		}
		return null;
	}
	/** H5's strip: each line pins the next note of the phase's turn (bio 1.1
	 *  item 4: V.note.4 standing; from the take NOTE.note.17 and the supply's
	 *  WCEL.note.2; from the first swallow WCEL.note.1 in turn with V.note.4). */
	function whiteNote() {
		const x = w5;
		if (!x) return 'V.note.4';
		const turn = !x.taken ? ['V.note.4'] : !x.swallows && !x.full ? ['V.note.4', 'NOTE.note.17', 'V.note.4', 'WCEL.note.2'] : ['V.note.4', 'WCEL.note.1', 'NOTE.note.17', 'V.note.4', 'WCEL.note.1', 'WCEL.note.2'];
		return turn[x.k++ % turn.length];
	}
	/** H5's lines (file comment; bio 1.7). The end line is LAST. */
	function whiteLines() {
		const x = w5;
		const n = whiteNote;
		let fullAt = null;
		const atFull = () => {
			if (fullAt === null) fullAt = now();
			return true;
		};
		return [
			{ id: 'WCEL.cap.1', note: n, mag: true, ask: 'white-take', done: () => x.taken },
			{ id: 'WCEL.cap.2', note: n, ask: () => (x.held ? 'white-in' : 'white-take'), h1: 'WCEL.h1.1', done: () => x.inWall },
			{ id: 'WCEL.fbr.1', note: n },
			{ id: 'WCEL.cap.3', note: n, ask: 'white-swallow', h1: 'WCEL.h1.1', done: () => x.swallows > 0 || x.full },
			{ wait: () => x.swallows >= 2 || x.full || x.done },
			{ id: 'WCEL.fbr.2', note: n },
			{ wait: () => x.swallows >= 3 || x.waiting >= 6 || x.full || x.done },
			{ id: 'WCEL.fbr.3', note: n },
			{ wait: () => (x.full || x.done) && atFull() },
			{ id: 'WCEL.fbr.4', note: n },
			// With the three arrivals: it stands until they are there (at most V5_H5.calledS after FULL).
			{ id: 'WCEL.fbr.5', note: n },
			{ wait: () => x.called >= V5_H5.calledN || x.done || now() - fullAt >= V5_H5.calledS },
			{ id: 'WCEL.fbr.6', note: n },
			{ id: 'WCEL.fbr.7', note: n },
		];
	}
	/** H5's measures, logged once (V5-HANDS-ON-STUDY C.4; plain counts, never
	 *  shown, never a score): seconds to the take, the hand's seconds with the
	 *  cell, the round's facts from the surface. */
	function endH5(skipped) {
		const x = w5;
		w5 = null;
		if (!x && out.h5) return;
		const r = (white() && white().result) || {};
		out.h5 = x
			? { firstS: x.firstS, atS: x.atS, handS: r1(x.handS), beatS: x.t0 === null ? 0 : r1(now() - x.t0), acts: x.acts, supply: r.supply || V5_H5.supply, swallowed: Math.max(x.swallows, r.swallowed || 0), byHand: Number.isFinite(r.byHand) ? r.byHand : x.byHand, handedOn: Number.isFinite(r.handedOn) ? r.handedOn : x.handedOn, called: x.called, ending: x.ending || r.ending || null, load: Number.isFinite(r.load) ? r.load : null, letGo: x.letGo, seamMiss: x.seamMiss, byModel: x.skipped || x.gaveUp, skipped }
			: { skipped };
		log.v4('h5', out.h5);
	}

	// ── H6 ───────────────────────────────────────────────────────────────
	const newTime = () => ({ t0: null, firstS: null, atS: null, acts: 0, readings: 0, wheel: 0, before: null, w45: null, w65: null, stop45: false, stop65: false, wiping: false, wiped: false, done: false, skipped: false, termAt: null });
	function tickTime() {
		const x = t6;
		const T = time();
		const w = T.result && T.result.widths;
		if (w) {
			if (x.before === null && Number.isFinite(w[25])) x.before = mmText(null, w[25]);
			if (Number.isFinite(w[45])) {
				x.stop45 = true;
				if (x.w45 === null) x.w45 = mmText(null, w[45]);
			}
			if (Number.isFinite(w[65])) {
				x.stop65 = true;
				if (x.w65 === null) x.w65 = mmText(null, w[65]);
			}
		}
		if (T.done === true) x.done = x.stop45 = x.stop65 = true;
		return null;
	}
	/** The term of step 4 (bio 2.5): TIME.pan.1 alone, then TIME.pan.2; the
	 *  two together at least V5_H6.termS. */
	function termLines(x) {
		return [
			{
				id: 'TIME.pan.1',
				note: 'NOTE.note.12',
				on: () => {
					if (x) x.termAt = now();
					return true;
				},
			},
			{ id: 'TIME.pan.2', note: 'V.note.19', stand: () => (x && x.termAt !== null ? V5_H6.termS - (now() - x.termAt) : V5_H6.termS / 2) },
		];
	}
	/** H6's lines (file comment; bio 2.5). */
	function timeLines() {
		const x = t6;
		const long = V5_H6.longOn.includes(route);
		const width = (k) => () => ({ W: x[k] });
		return [
			// The student's own "before" (the wheel is locked until it is measured).
			{ id: 'TIME.cap.2', note: 'TIME.note.1', mag: true, ask: 'measure', h1: 'TIME.h1.1', done: () => x.before !== null },
			{ id: 'TIME.tmpl.1', note: 'TIME.note.1', values: width('before'), on: () => x.before !== null },
			{ id: 'TIME.cap.1', note: 'NOTE.note.7', ask: 'turn', done: () => x.stop45 },
			// 45: as wide inside as before; the wall bulged outward; the cap (term).
			{ id: 'TIME.cap.2', note: 'NOTE.note.12', ask: 'measure', h1: 'TIME.h1.1', done: () => x.w45 !== null || x.done },
			{ id: 'TIME.tmpl.1', note: 'V.note.19', values: width('w45'), on: () => x.w45 !== null },
			{ id: 'TIME.fbr.1', note: 'NOTE.note.12' },
			{ id: 'TIME.fbr.2', note: 'V.note.19' },
			{ id: 'TIME.cap.1', note: 'NOTE.note.7', ask: 'turn', done: () => x.stop65 },
			// 65: narrowed; a narrowing is not a blockage.
			{ id: 'TIME.cap.2', note: 'NOTE.note.12', ask: 'measure', h1: 'TIME.h1.1', done: () => x.w65 !== null || x.done },
			{ id: 'TIME.tmpl.1', note: 'V.note.19', values: width('w65'), on: () => x.w65 !== null },
			{ id: 'TIME.fbr.3', note: 'NOTE.note.12' },
			{ id: 'TIME.fbr.4', note: 'TIME.note.1', on: () => long },
			// The wipe: nothing comes off, then the hopeful half (required, in this order).
			{ id: 'TIME.cap.3', note: 'NOTE.note.7', ask: 'wipe', done: () => x.wiped || x.done },
			{ id: 'TIME.fbr.5', note: 'NOTE.note.7', on: () => x.wiped },
			{ id: 'TIME.fbr.6', note: 'NOTE.note.12' },
			{ id: 'TIME.fbr.7', note: 'NOTE.note.12', on: () => long },
			...termLines(x),
		];
	}
	function endH6(skipped) {
		const x = t6;
		t6 = null;
		if (!x && out.h6) return;
		const r = (time() && time().result) || {};
		out.h6 = x ? { firstS: x.firstS, atS: x.atS, beatS: x.t0 === null ? 0 : r1(now() - x.t0), acts: x.acts, readings: x.readings, wheel: x.wheel, widths: { 25: x.before, 45: x.w45, 65: x.w65 }, turns: Number.isFinite(r.turns) ? r.turns : null, wiped: x.wiped, byModel: x.skipped, skipped } : { skipped };
		log.v4('h6', out.h6);
	}

	// ── H7 ───────────────────────────────────────────────────────────────
	const newPlates = () => ({ t0: null, firstS: null, atS: null, acts: 0, tear: false, taken: 0, placed: 0, carried: 0, plug: false, blocked: false, callback: false, callbackAt: null, presses: 0, done: false, skipped: false, mid: [], said: new Set(), gaveUp: false, thr: false, plugged: false, threadsOpen: false, w1: null, w2: false, pass1: false, pass2: false, stages: 0, formed: 0, assisted: 0, refused: 0, widths: [], from: null, pw: null });
	function tickPlates() {
		const x = p7;
		const P = plates();
		const r = P.result;
		if (r) {
			if (Number.isFinite(r.placed) && r.placed > x.placed) x.placed = r.placed;
			if (r.shutAt >= 0) x.plug = x.blocked = true;
		}
		const ph = P.phase;
		if (ph === 'plug') x.plug = true;
		else if (ph === 'blocked') x.plug = x.blocked = true;
		else if (ph === 'done') x.plug = x.blocked = x.callback = true;
		if (P.done === true) x.done = x.tear = x.plug = x.blocked = x.callback = true;
		if (x.callback && x.callbackAt === null) x.callbackAt = now();
		return x.mid.length ? x.mid.splice(0) : null;
	}
	/** A surface event that did not come within `capS` of `from`: the beat
	 *  goes on (noted; the shut that never came is shown by skip()). */
	function gaveUp(x, what, from, capS) {
		if (now() - from < capS) return false;
		if (!x.gaveUp) {
			x.gaveUp = true;
			note('H7-01', `no '${what}' from world.hands.platelets within ${capS} s: the beat went on`);
			if (what === 'blocked' && plates().skip) plates().skip();
		}
		return true;
	}
	/** H7's lines to the shut and the callback (file comment; bio 3.5).
	 *  H7+ (`x.thr`, T-013; bio owner-try 2.2, BQ-C1, BQ-C2): after the clump
	 *  the throat is measured, «фибрин» named, the threads drawn in three
	 *  stages (widths and FIBR lines in between), the shut measured with no
	 *  digits; the copy is cued by the lesson after PLAT.fbr.5. */
	function platesLines(pinched) {
		const x = p7;
		const thr = x.thr;
		let plugAt = null;
		const t0 = now();
		const since = (k) => now() - (x[k] === null ? (x[k] = now()) : x[k]);
		const P = plates();
		const copy = P.showCopy || (P.module && P.module.showCopy);
		const before = !thr
			? []
			: [
					{ wait: () => x.plugged || x.blocked || since('pw') > V5_H7.plugCapS },
					{ id: 'TIME.cap.2', note: 'TIME.note.1', ask: 'clot-measure', on: () => !x.blocked, done: () => x.w1 !== null || x.pass1 || x.blocked, next: ringThen(() => (x.pass1 = true)) },
					{ id: 'TIME.tmpl.1', values: () => ({ W: x.w1 }), note: 'TIME.note.1', on: () => x.w1 !== null },
					{ id: 'CLOT.fbr.1', note: 'TIME.note.1', on: () => !x.skipped && !x.blocked },
					{ id: 'FIBR.cap.1', note: 'FIBR.note.1', on: () => !x.skipped && !x.blocked },
					{
						id: 'FIBR.cap.2',
						note: 'FIBR.note.1',
						ask: 'thread',
						h1: 'FIBR.h1.1',
						on: () => !x.blocked,
						done: () => {
							// The lesson's cue for the anchors (enter had `threadsAfterS: null`).
							if (!x.threadsOpen && P.openThreads) P.openThreads();
							return x.stages >= 3 || x.blocked;
						},
					},
				];
		const atShut = !thr
			? []
			: [
					{ id: 'TIME.cap.2', note: 'TIME.note.1', ask: 'clot-measure', on: () => !x.skipped, done: () => x.w2 || x.pass2 || x.skipped, next: ringThen(() => (x.pass2 = true)) },
					{ id: 'CLOT.fbr.4', note: 'TIME.note.1', on: () => !x.skipped },
				];
		const cue = !thr || !copy ? [] : [{ wait: () => (copy(), true) }];
		return [
			{ wait: () => x.tear || gaveUp(x, 'tear', t0, V5_H7.tearCapS) },
			{ id: 'V5-91.pan.1', note: 'NOTE.note.19' },
			{ id: 'PLAT.cap.1', note: 'NOTE.note.33' },
			{
				id: 'PLAT.cap.2',
				note: 'PLAT.note.1',
				ask: 'platelet',
				h1: 'PLAT.h1.1',
				done: () => {
					if (x.plug && plugAt === null) plugAt = now();
					return x.plug;
				},
			},
			{ id: 'PLAT.fbr.2', note: 'PLAT.note.2' },
			...before,
			// bio D-3: after the threads, NOTE.note.6 with the computed KF (FIBR.note.3
			// stays on FIBR.fbr.3 and the world's «Загвар» list; it stands in here
			// when no thread was drawn).
			{ id: 'PLAT.fbr.3', note: thr ? () => (world.threadKfNote && world.threadKfNote()) || 'FIBR.note.3' : 'NOTE.note.7', on: () => !x.blocked, keep: () => !x.blocked },
			// H7+: the caps count from the threads' end (the hand phase is longer).
			{ wait: () => x.blocked || gaveUp(x, 'blocked', thr ? now() - since('from') : plugAt || t0, V5_H7.shutCapS) },
			...atShut,
			{ id: 'PLAT.fbr.4', note: 'STEPV.note.5' },
			// bio build read 2026-12-14 D-1: «бүлэн» named; NOTE.note.21 may join the strip.
			{ wait: () => (clotNamed(), true) },
			{ id: 'PLAT.fbr.5', note: 'NOTE.note.33' },
			...cue,
			{ wait: () => x.callback || gaveUp(x, 'callback', thr ? now() - since('from') : plugAt || t0, V5_H7.shutCapS + V5_H7.callbackCapS) },
			{ id: 'PLAT.cap.3', note: 'HAND.note.1' },
			// LIKE when you pinched: the same picture (without a pinch: HAND.cap.6 line 1).
			pinched ? { id: 'PLAT.fbr.6', note: 'NOTE.note.33' } : { id: 'HAND.cap.6', only: [1], note: 'NOTE.note.33' },
			{
				id: 'PLAT.fbr.7',
				note: 'HAND.note.1',
				on: () => {
					if (x.said.has('PLAT.fbr.7')) return false;
					x.said.add('PLAT.fbr.7');
					return true;
				},
			},
			{ id: 'PLAT.fbr.8', note: 'STEPV.note.5' },
			{ id: 'PLAT.fbr.9', note: 'NOTE.note.33' },
		];
	}
	function endH7(skipped) {
		const x = p7;
		p7 = null;
		if (!x && out.h7) return;
		const r = (plates() && plates().result) || {};
		out.h7 = x ? { firstS: x.firstS, atS: x.atS, beatS: x.t0 === null ? 0 : r1(now() - x.t0), acts: x.acts, taken: x.taken, placed: Number.isFinite(r.placed) ? r.placed : x.placed, carried: Number.isFinite(r.carried) ? r.carried : x.carried, presses: x.presses, placeS: Number.isFinite(r.placeSeconds) && r.placeSeconds >= 0 ? r1(r.placeSeconds) : null, byModel: x.skipped || x.gaveUp, skipped, ...(x.thr ? { widths: x.widths, threads: { hand: x.formed - x.assisted, assist: x.assisted, refused: x.refused } } : {}) } : { skipped };
		log.v4('h7', out.h7);
	}
	/** H7 is over: the tray and the copy away, the "what if" frame's calm
	 *  offer back to V4's after W5. */
	function awayPlates() {
		const P = plates();
		if (P && P.active === true && P.leave) P.leave();
		go.whatIfEnd();
	}
	/** The heart attack's first use (bio 3.3; SCRIPT 45.5 ruling 2): the world
	 *  may carry V.note.16 from now; it is the next line's note, >= 4 s. */
	const infarctLine = () => ({ id: 'PLAT.fbr.10', note: 'V.note.16', stand: V4_TIMES.infarctNoteS });

	// ── H2, H4, H9 (T-013, D-063; docs/lesson/V6-OWNER-TRY-1.md 2, 3.1, 4;
	// bio owner-try "Conflicts ... reconciled" and the BQ answers override) ──
	const newRide = () => ({ t0: null, firstS: null, atS: null, acts: 0, predicted: null, noGuess: false, form: null, calm: 0, calmBack: false, ended: false, logOpen: false, items: null, logged: [], answering: false, answer: null, next: false, skipped: false, trueBlood: false, mid: [] });
	const rideArrived = (x) => x.ended || rideB().done === true || ['arrived', 'log', 'answer'].includes(rideB().phase);
	/** A2: the motion is WATCHED (UI-150): the module's lines (RIDE.fbr.6
	 *  first) as captions, the page away between them; «Бодит цус» once,
	 *  TRUE_BLOOD_AT_S into the travel. 'calm' (UI-146: back at the start
	 *  pose) or 'arrived'. */
	async function rideAlong(ctx, x) {
		const ctl = world.ride.controller;
		const cueS = ctl && ctl.profile ? ctl.profile.cueS : 1.2;
		const t0 = now();
		let offered = false;
		for (;;) {
			if (x.calmBack) {
				x.calmBack = false;
				return 'calm';
			}
			if (x.mid.length) {
				const R = put(ctx, x.mid.shift());
				for (const t1 = now(); now() - t1 < R && !x.calmBack; ) await waitOr(ctx, isHand, TICK_S);
				if (!rideArrived(x)) stage.show(null);
				continue;
			}
			if (rideArrived(x)) return 'arrived';
			if (!offered && x.form === 'motion' && go.trueBlood && now() - t0 >= cueS + TRUE_BLOOD_AT_S) {
				offered = true;
				if ((await go.trueBlood(ctx, true)).pressed) x.trueBlood = true;
				continue;
			}
			await waitOr(ctx, isHand, TICK_S);
		}
	}
	/** A3's ask (bio build read 2026-12-14 D-8): RIDE.cap.1 with the log's
	 *  names still to find (the module's items; S1-02.ans.1 / .2 / .3,
	 *  RIDE.ans.2), a comma list packed at UI C.2a's 40 characters, so the
	 *  full page keeps at most 3 BODY lines: RIDE.cap.1 in its two lines
	 *  when the names take one, else in one line (32 characters). */
	function logAskLines(x) {
		const R = rideB();
		const items = x.items || Object.keys(NAME_ROW).filter((k) => k !== 'white' || (R && R.option === 'B'));
		const packed = [];
		for (const k of items) {
			if (!NAME_ROW[k] || x.logged.includes(k)) continue;
			// bio confirm 2026-12-14 (D-8): a name after a comma is lower case.
			const n0 = rowLines(NAME_ROW[k]).join(' ');
			const n = packed.length ? n0.charAt(0).toLocaleLowerCase('mn') + n0.slice(1) : n0;
			const last = packed.length - 1;
			if (last >= 0 && packed[last].length + 2 + n.length <= LOG_LINE) packed[last] += `, ${n}`;
			else {
				if (last >= 0) packed[last] += ',';
				packed.push(n);
			}
		}
		const ask = rowLines('RIDE.cap.1');
		return ask.length + packed.length <= 3 ? [...ask, ...packed] : [ask.join(' '), ...packed];
	}
	/** A4: the arrival's lines in the module's order (RIDE.fbr.9 first with
	 *  «Загвар» in the strip, bio BQ-A1; RIDE.fbr.6 before any speed line,
	 *  bio blocker 1); RIDE.fbr.10's {F} is the strip's K, computed (BQ-A3).
	 *  The last line carries «Дараах» (NEXT: the module's `next`). */
	function rideAnswer(x, seen) {
		const R = rideB();
		const k = world.ride.sim && world.ride.sim.labels ? world.ride.sim.labels.Klabel : 0;
		const ids = (x.answer && x.answer.length ? x.answer : ['RIDE.fbr.9', 'RIDE.fbr.1', 'RIDE.fbr.2', 'RIDE.fbr.5', 'RIDE.fbr.3', 'RIDE.fbr.10']).filter((id) => META[id] && !seen.has(id) && (id !== 'RIDE.fbr.10' || k > 0));
		if (!seen.has('RIDE.fbr.6') && !ids.includes('RIDE.fbr.6')) ids.unshift('RIDE.fbr.6');
		// bio build read 2026-12-14 D-7: the card's arrows are a model; «Загвар»
		// stands on every answer line (no text is drawn on the card, under 1 m).
		const list = ids.map((id) => ({ id, note: 'STRIP.fld.time.8', values: id === 'RIDE.fbr.10' ? { F: groupDigits(k) } : null }));
		const last = list[list.length - 1];
		if (last) {
			last.next = () => {
				if (!R || R.active !== true || R.next('caption') === 'next') x.next = true;
			};
			last.done = () => x.next;
		}
		return list;
	}
	function endH2(skipped) {
		const x = r2;
		r2 = null;
		if (!x && out.h2) return;
		const R = rideB();
		out.h2 = x ? { firstS: x.firstS, atS: x.atS, beatS: x.t0 === null ? 0 : r1(now() - x.t0), acts: x.acts, predicted: typeof x.predicted === 'string' ? x.predicted : null, logged: x.logged.slice(), form: x.form, calm: x.calm, white: R ? R.option || null : null, trueBlood: x.trueBlood, byModel: x.skipped, skipped } : { skipped };
		log.v4('h2', out.h2);
	}

	const newRel = () => ({ t0: null, firstS: null, atS: null, acts: 0, guess: null, fates: false, done: false, next: false, turning: false, skipped: false, hint2: null });
	/** H4's lines (V6 3.1 with bio BQ-B1: RELS.cap.1 alone FIRST, then the
	 *  guess; BQ-B2: on route=hands EFRT.fbr.3 says why the patch is marked,
	 *  plate 1 then 2; BQ-B3: TIME.cap.1's first use is here). */
	function relLines(first) {
		const x = h4;
		const R = rel();
		const ask = () => R.way;
		// The model's two puffs (the assist path, «Дараах» twice): only where none was released.
		const both = () => {
			const r = R.result || {};
			for (let k = 0; k < 2; k++) if (!(r.played && r.played[k]) && !(r.releases && r.releases[k] > 0)) R.releaseAt(k, 'call');
		};
		const once = (f) => ({ wait: () => (f(), true) });
		return [
			// bio build read 2026-12-14 D-2: route=hands has no W4-01, so the
			// close-up's first page (term «дотор давхрааны эс», a full page with
			// the BIG value as V4's) comes first; EFRT.fbr.3 then pins
			// STEPV.note.1a (the branch patch, not the whole lining).
			...(first
				? [
						{ id: 'V4-02.cap.3', mag: true },
						{ id: 'EFRT.fbr.3', note: 'STEPV.note.1a' },
						once(() => {
							stage.ui.setStep(1, 'seen');
							plateStep(2);
						}),
					]
				: []),
			// Few pins (RELS.note.3 with the counts, RELS.note.1 with the result,
			// NOTE.note.12 at the dial): the
			// close-up's own notes turn in between (V.note.21, NOTE.note.5 / .7 / .14, F-217;
			// RELS.note.2 is the world's while the dots are near).
			{ id: 'RELS.cap.1', mag: !first },
			{ id: 'RELS.cap.3', ask, done: () => x.guess !== null || R.step !== 'guess', next: ringThen(() => R.noGuess()) },
			{ id: 'RELS.cap.2', ask, h1: 'RELS.h1.1', done: () => x.fates || R.done === true, next: ringThen(both) },
			// D-4: the dot counts are an example, never a measurement.
			{ id: 'RELS.fbr.1', note: 'RELS.note.3' },
			{ id: 'RELS.fbr.2', note: 'RELS.note.1' },
			once(() => R.openDial()),
			{
				id: 'TIME.cap.1',
				note: 'NOTE.note.12',
				ask,
				done: () => x.done || R.done === true,
				next: ringThen(() => {
					if (x.turning) return;
					x.turning = true;
					go.covered(() => R.skip());
				}),
			},
			{ id: 'RELS.fbr.3', next: () => (x.next = true), done: () => x.next },
		];
	}
	function endH4(skipped) {
		const x = h4;
		h4 = null;
		if (!x && out.h4) return;
		const r = (rel() && rel().result) || {};
		out.h4 = x ? { firstS: x.firstS, atS: x.atS, beatS: x.t0 === null ? 0 : r1(now() - x.t0), acts: x.acts, guess: x.guess, releases: Array.isArray(r.releases) ? r.releases.slice() : null, how: r.how ? { ...r.how } : null, wheelS: Number.isFinite(r.wheelS) ? r1(r.wheelS) : null, byModel: !!r.skipped, skipped } : { skipped };
		log.v4('h4', out.h4);
	}
	/** H4 is over: the tray stays for H5 (its covered entry takes it away:
	 *  one slice at a time, the world's `wallBusy`), else away under a cover. */
	async function relAway() {
		const R = rel();
		if (!R || R.active !== true) return;
		if (SURFACE['H5-01']() && !failed['H5-01']) return;
		await go.covered(() => R.leave());
	}
	const relOff = () => {
		if (rel() && rel().active === true) rel().leave();
	};

	const newBench = () => ({ t0: null, firstS: null, atS: null, acts: 0, off: 0, locked: 0, pulls: 0, pulled: false, result: null, resultLines: null, kept: 0, nexts: 0, next: false, mid: [] });
	const benchLines = (l) => (Array.isArray(l) ? l.filter((r) => r && META[r.id]).map((r) => ({ id: r.id, note: r.note || 'TWIN.note.3', values: r.values || null })) : []);
	/** Twin A's label HB15.card.1 under its far board (bio BQ-D1), a still
	 *  callout (UI-46); shown before the first caption, in its own frame. It
	 *  hangs in the UI layer (`stage.uiRoot`, UI_Far scaled about E, D-045):
	 *  built at the layer's own point for that place, so it stands at the
	 *  label's world point at its angular size. */
	function labelA() {
		const t = bench().targets ? bench().targets() : null;
		const root = stage.uiRoot || stage.scene;
		if (!t || !t.labelA || !META['HB15.card.1'] || !root) return null;
		root.updateMatrixWorld(true);
		// A tenth nearer than the label's point, on the same sight line: the board's edge never in front of it.
		const E = new THREE.Vector3(0, EYE_Y, 0);
		const at = root.worldToLocal(t.labelA.clone().sub(E).multiplyScalar(0.9).add(E));
		const eye = root.worldToLocal(E.clone());
		const c = createCallout({ name: 'UI_Callout_TwinA', lines: rowLines('HB15.card.1'), at, eye });
		root.add(c.mesh);
		c.show(true);
		return c;
	}
	function dropLabel(c) {
		if (!c) return;
		c.show(false);
		if (c.mesh.parent) c.mesh.parent.remove(c.mesh);
		c.mesh.geometry.dispose();
		if (c.mesh.material.map) c.mesh.material.map.dispose();
		c.mesh.material.dispose();
	}
	function endH9(skipped) {
		const x = b9;
		b9 = null;
		if (!x && out.h9) return;
		out.h9 = x ? { firstS: x.firstS, atS: x.atS, beatS: x.t0 === null ? 0 : r1(now() - x.t0), acts: x.acts, off: x.off, clampedTries: x.locked, pulls: x.pulls, kA: x.result ? x.result.kA : null, kB: x.result ? x.result.kB : null, habits: x.result ? x.result.hB : null, kept: x.kept > 0, nextEarly: x.nexts > (x.next ? 1 : 0), byModel: !!(x.result && x.result.skipped), skipped } : { skipped };
		log.v4('h9', out.h9);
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
				// T-013: the way on at each act (V5_WAY); the copy's on-hand
				// demonstration waits until the line that asks for the pinch.
				wayBegin();
				if (h.allowDemo) h.allowDemo(false);
				try {
					for (;;) {
						// Take the copy (again after a calm view or a lost hand).
						if (!h.held) {
							line(ctx, 'HAND.cap.1', x.firstS === null ? null : n1, 'take');
							await acted(ctx, await hand(ctx, ['heart-taken'], POLL.taken));
							wayClose();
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
						if (h.allowDemo) h.allowDemo(true);
						if (!e) {
							line(ctx, 'HAND.cap.5', n1, 'pinch');
							e = await hand(ctx, ['artery-shut', 'heart-back'], POLL.shut);
							wayClose();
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
						if (x.early >= V5_H1.skipAfterEarly) setChip('beat', true);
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
							wayClose();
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
					wayEnd();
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
		'H5-01': {
			async run(ctx) {
				plateStep(3);
				setLayer(null);
				go.noReward('from');
				const W = white();
				w5 = newWhite();
				const x = w5;
				try {
					// L3W: the close-up of steps 1-2 (the tray under one cover), or
					// entered here from the section at its start age (route hands; the
					// tray in the level's fade). The surface stands at L3W only.
					// One slice at a time (T-013): H4's tray goes in the same covered frame.
					const own = () => {
						relOff();
						return W.enter({ supply: V5_H5.supply });
					};
					let v = false;
					if (!(await go.closeUp(ctx, () => (v = own())))) note('H5-01', `no wall close-up (${world.place}, age ${go.age()}): the white cell cannot come in`);
					if (ctx.aborted) return;
					if (!(await asked(ctx, W, own, v))) {
						w5 = null;
						if (rel() && rel().active === true) await go.covered(relOff);
						giveWay('H5-01', 'white');
						return;
					}
					await settle(ctx);
					go.notesOverWorld(true);
					x.t0 = now();
					mark('H5');
					// T-013: the way on at each act (V5_WAY: the cell, the seam, the
					// droplet pointed at; the Skip chip out after a few seconds).
					wayBegin();
					await say(ctx, whiteLines(), { tick: tickWhite, shown: shownOf.h5 });
					wayEnd();
					if (!x.acts) await acted(ctx, {});
					mark('H5end');
				} finally {
					wayEnd();
					if (ctx.aborted) {
						endH5(true);
						if (go.stopping() && W.active === true && W.leave) W.leave();
						if (go.stopping()) go.notesOverWorld(false);
					}
				}
				endH5(false);
				go.notesOverWorld(false);
				// One fade back to the section (the close-up's age); the tray goes in it.
				await go.section(() => {
					if (W.active === true && W.leave) W.leave();
				});
			},
			// Skip: the round's end state (under one cover) with its end lines, the
			// end line LAST (bio 1.2 "with the same lines"); then the way back.
			async skip(ctx) {
				endH5(true);
				const W = white();
				try {
					if (W && W.active === true) {
						if (W.done !== true && W.skip) await go.covered(() => W.skip());
						const list = ['WCEL.fbr.4', 'WCEL.fbr.6', 'WCEL.fbr.7'].filter((id) => !shownOf.h5.has('WCEL.fbr.7') && !shownOf.h5.has(id)).map((id) => ({ id, note: id === 'WCEL.fbr.4' ? 'WCEL.note.2' : id === 'WCEL.fbr.6' ? 'WCEL.note.1' : 'V.note.4' }));
						if (list.length) {
							mark('H5skip');
							await say(ctx, list, { shown: shownOf.h5 });
						}
					}
				} finally {
					go.notesOverWorld(false);
					stage.show(null);
					await go.section(() => {
						if (W && W.active === true && W.leave) W.leave();
						relOff();
					});
				}
			},
		},
		'H6-01': {
			async run(ctx) {
				plateStep(4);
				setLayer(null);
				go.noReward('from');
				const T = time();
				t6 = newTime();
				const x = t6;
				try {
					await go.section(null);
					if (ctx.aborted) return;
					// The student's own "before" at 25 (bio 2.3): the section's age
					// when it stands between 25 and 45 (V4's W4-03 leaves 35), else 25
					// under one cover.
					const a = go.age();
					const from = a >= V5_H6.fromAge - 1e-6 && a < 45 - 1e-6 ? a : V5_H6.fromAge;
					// The surface's enter shows at once: always under one cover.
					const own = () => T.enter({ fromAge: from });
					let v = false;
					await go.covered(() => (v = own()));
					if (!(await asked(ctx, T, own, v))) {
						t6 = null;
						giveWay('H6-01', 'time');
						return;
					}
					await settle(ctx);
					setLayer(['NOTE.note.7', 'TIME.note.1'], 'L3');
					x.t0 = now();
					mark('H6');
					// T-013: the way on at each act (V5_WAY: the station, the knob,
					// the lining pointed at; the Skip chip out after a few seconds).
					wayBegin();
					await say(ctx, timeLines(), { tick: tickTime, shown: shownOf.h6 });
					wayEnd();
					if (!x.acts) await acted(ctx, {});
					mark('H6end');
				} finally {
					wayEnd();
					if (ctx.aborted) {
						endH6(true);
						if (go.stopping() && T.active === true && T.leave) T.leave();
					}
				}
				endH6(false);
				// The term stays in view until the "what if" shows its first page.
				setLayer(null);
				if (T.active === true && T.leave) T.leave();
			},
			// Skip: the section at 65 with the three readings (under one cover),
			// then the lines still owed: the cap's term (it must come before the
			// "what if" names it), the narrowing, the hopeful half after a wipe
			// line, the step's term.
			async skip(ctx) {
				endH6(true);
				const T = time();
				const seen = shownOf.h6;
				try {
					if (T && T.active === true && T.done !== true && T.skip) await go.covered(() => T.skip());
					else if (!(T && T.active === true) && go.age() < 65 - 1e-6) await go.covered(() => go.setAge(65));
					const list = [];
					if (!seen.has('TIME.fbr.2')) list.push({ id: 'TIME.fbr.2', note: 'V.note.19' });
					if (!seen.has('TIME.fbr.3')) list.push({ id: 'TIME.fbr.3', note: 'NOTE.note.12' });
					if (seen.has('TIME.fbr.5') && !seen.has('TIME.fbr.6')) list.push({ id: 'TIME.fbr.6', note: 'NOTE.note.12' });
					if (!seen.has('TIME.pan.2')) list.push(...termLines({ termAt: null }));
					if (list.length) {
						mark('H6skip');
						await say(ctx, list, { shown: seen });
					}
				} finally {
					setLayer(null);
					if (T && T.active === true && T.leave) T.leave();
				}
			},
		},
		'H7-01': {
			async run(ctx) {
				setLayer(null);
				const P = plates();
				const pinched = !!(out.h1 && out.h1.pinches > 0);
				try {
					// The "what if" entry of W5-01 (NOTE.note.33 with «Энд үзэх», the
					// Skip chip out on the page; plate step 5 after the press).
					await go.whatIf(ctx);
					if (ctx.aborted) return;
					p7 = newPlates();
					const x = p7;
					// The announcing line stands from the press through the crack (RC-15;
					// xr T-012 wiring); the tray under one cover with the RC-15 cue: the
					// module cracks the cap `tearAfterS` (2.5 s) later, far and side-on.
					line(ctx, 'NOTE.note.33', 'NOTE.note.19');
					// H7+ (T-013): the lesson cues the threads (openThreads) and the copy (showCopy).
					x.thr = !!P.threads;
					const own = () => P.enter(x.thr ? { threadsAfterS: null, callbackAfterS: null } : undefined);
					let v = false;
					await go.covered(() => {
						v = own();
						if (v !== false) playCue('SND-S3-CUE');
					});
					if (!(await asked(ctx, P, own, v))) {
						p7 = null;
						giveWay('H7-01', 'platelets');
						return;
					}
					x.t0 = now();
					mark('H7');
					setLayer(['NOTE.note.33'], 'L3');
					// T-013: the way on at the act (V5_WAY: a chip on the tray, then
					// the torn patch pointed at; the Skip chip out after a few seconds).
					wayBegin();
					await say(ctx, platesLines(pinched), { tick: tickPlates, shown: shownOf.h7 });
					wayEnd();
					// «зүрхний шигдээс» has had its first use: V.note.16 the next line's note.
					world.setInfarctShown(true);
					mark('H7infarct');
					await say(ctx, [infarctLine()], { tick: tickPlates, shown: shownOf.h7 });
					if (!x.acts) await acted(ctx, {});
					// The tray and the copy away; then the EARLIER picture (bio 3.4):
					// a clot that does not fill the channel, one piece carried on.
					awayPlates();
					mark('H7embolus');
					shownOf.h7.add('PLAT.fbr.11').add('PLAT.fbr.12');
					await go.embolus(ctx, V5_H7.embolusRows, V5_H7.embolusS);
					mark('H7end');
				} finally {
					wayEnd();
					if (ctx.aborted) {
						endH7(true);
						if (go.stopping()) awayPlates();
					}
				}
				endH7(false);
				setLayer(null);
				go.noReward('to');
			},
			// Skip (the Scene 3 skip of RC-15 is the entry page's): the section
			// blocked (the surface's skip, or the V4 state, under one cover), then
			// the key terms not yet shown: the clot, the heart attack with V.note.16.
			async skip(ctx) {
				endH7(true);
				const P = plates();
				const seen = shownOf.h7;
				try {
					if (P && P.active === true && P.done !== true && P.skip) await go.covered(() => P.skip());
					else if (!(P && P.active === true)) await go.covered(go.blockedState);
					plateStep(5);
					const list = [];
					if (!seen.has('PLAT.fbr.4')) list.push({ id: 'PLAT.fbr.4', note: 'STEPV.note.5' });
					// bio 2026-12-13 R-1: the muscle line before the heart-attack term, as on the run path.
					if (!seen.has('PLAT.fbr.9') && !seen.has('PLAT.fbr.8')) list.push({ id: 'PLAT.fbr.8', note: 'STEPV.note.5' });
					if (!seen.has('PLAT.fbr.9')) list.push({ id: 'PLAT.fbr.9', note: 'NOTE.note.33' });
					if (list.length) {
						mark('H7skip');
						await say(ctx, list, { shown: seen });
					}
					clotNamed();
					world.setInfarctShown(true);
					if (!seen.has('PLAT.fbr.10')) await say(ctx, [infarctLine()], { shown: seen });
				} finally {
					awayPlates();
					setLayer(null);
					go.noReward('to');
				}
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
					// T-013: the way on at each act (V5_WAY: the pad, the torquer, the
					// inflator pointed at; the Skip chip out after a few seconds). The
					// beat's own chip (a needle that keeps leaving the band) joins it.
					wayBegin();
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
					// T-013: the way on at each act (V5_WAY: the chip, the handle
					// pointed at; the Skip chip out after a few seconds).
					wayBegin();
					// Chips first; a student who places none gets the hints, then
					// the beat goes on (the pull is never refused for good).
					await say(ctx, [{ id: 'TWIN.pan.1', note: 'TWIN.note.1', ask: 'chip', done: () => x.chips > 0 || x.pulls > 0 || (x.hint2 !== null && now() - x.hint2 >= V5_HT.noChipS) }], { tick: tickTwin });
					wayClose();
					// REQUIRED before the lever (bio A.4): each twin stands for 100 people.
					await say(ctx, [{ id: 'TWIN.pan.2', note: 'TWIN.note.1' }], { tick: tickTwin });
					hold(false);
					const max = route === 'main' && ctx.ahead() < -V5_HT.behindS ? V5_HT.maxResultsBehind : V5_HT.maxResults;
					let prev = null;
					for (let n = 0; ; ) {
						// The pull, to its result (a result that came while a line was
						// read is taken up here).
						await say(ctx, [{ id: 'TWIN.cap.1', note: 'NOTE.note.12', ask: 'pull', done: () => x.results > n }], { tick: tickTwin });
						wayClose();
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
							if (x.empty >= V5_HT.skipAfterEmpty) setChip('beat', true);
							await say(ctx, [{ ...offer, ask: 'chip', done: again }], { tick: tickTwin });
							wayClose();
							continue;
						}
						setChip('beat', false);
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
					wayEnd();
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
		// H2 "the scout ride" (in place of W3-01): A1 predict at the still
		// start pose, A2 the ride watched, A3 the log at the still arrival, A4
		// the answer; then the fade into the section (W3-01's afterRide).
		'H2-01': {
			async run(ctx) {
				plateChapter('W3');
				stage.show(null);
				const R = rideB();
				r2 = newRide();
				const x = r2;
				try {
					world.ride.setNumber(1);
					go.setAge(15);
					const lengthS = rideSeconds(1, route);
					// The beat comes in the L4 fade (the world's swap calls `arrive`).
					if (world.place === 'L4') await world.goTo('L3');
					R.want({ lengthS });
					await world.goTo('L4');
					if (ctx.aborted) return;
					const own = () => R.enter({ lengthS });
					let v = R.active === true;
					if (!v) await go.covered(() => (v = own()));
					if (!(await asked(ctx, R, own, v))) {
						R.want(false);
						r2 = null;
						giveWay('H2-01', 'ride');
						return;
					}
					await settle(ctx);
					setLayer(['W3-01.note.1'], 'L4');
					x.t0 = now();
					mark('W3');
					mark('H2');
					wayBegin();
					// A1 (bio 1.4): the question, then the three names while the token waits.
					await say(
						ctx,
						[
							{ id: 'RIDE.pan.2', mag: true },
							{ id: 'S1-08.ans.1', rows: ['S1-08.ans.1', 'S1-08.ans.2', 'S1-08.ans.3'], ask: () => R.way, h1: 'RIDE.h1.0', done: () => !!x.predicted || x.noGuess || R.phase !== 'card', next: ringThen(() => (x.noGuess = true)) },
						],
						{ shown: shownOf.h2 },
					);
					// A2: «Явах» (id 'next': the caption grammar's go-on) or «Цонхоор харах».
					for (;;) {
						for (let i = 0; i < 200 && !world.ride.canStart; i++) await ctx.sleep(0.05);
						const start = { id: BUTTONS.NEXT.id, label: STRINGS['V.btn.1'] };
						const win = { id: 'ride-window', label: STRINGS['V.btn.2'], side: 'left' };
						const body = x.predicted ? [...rowLines('RIDE.go.1'), ...rowLines('V.ride.cap.1')] : rowLines('V.ride.cap.1');
						show(ctx, 'full', panel(body, { buttons: [start, win] }), { hint: { button: start.id } });
						const e = await ctx.wait((p) => p.type === 'press' && (p.id === start.id || p.id === win.id));
						x.calmBack = false;
						const ok = e.id === win.id ? world.ride.window() : R.go(e.source || null);
						if (!ok) {
							ctx.again();
							continue;
						}
						stage.show(null);
						mark('ride1Start');
						if ((await rideAlong(ctx, x)) === 'arrived') break;
						ctx.again();
					}
					mark('ride1End');
					// A3 (UI-150: the world is still): the log opens by itself
					// (`logAfterS`); asked for after 4 s; the model's skip after 12 s.
					for (let i = 0; !x.logOpen && !x.answering && R.done !== true && i < 60; i++) {
						if (i === 20) R.openLog();
						await waitOr(ctx, isHand, TICK_S);
					}
					if (!x.logOpen && !x.answering && R.done !== true) R.skip();
					const tick = () => (x.mid.length ? x.mid.splice(0) : null);
					// bio build read 2026-12-14 D-8: the ask lists the names still to
					// find; the platelet's hint only while the platelet is unticked.
					await say(ctx, [{ id: 'RIDE.cap.1', text: () => logAskLines(x), ask: () => R.way, h1: () => (x.logged.includes('platelet') ? null : 'RIDE.h1.1'), done: () => x.answering || !!x.answer || R.done === true || R.phase === 'answer', next: ringThen(() => R.skip()) }], { tick, shown: shownOf.h2 });
					// A4: the card's arrows grow (>= 3 s), then the lines.
					for (let i = 0; !x.answer && i < 60; i++) {
						if (i === 40) R.skip();
						await waitOr(ctx, isHand, TICK_S);
					}
					wayClose();
					go.notesOverWorld(true);
					mark('H2answer');
					await say(ctx, rideAnswer(x, shownOf.h2), { tick, shown: shownOf.h2 });
					wayEnd();
					if (!x.acts) await acted(ctx, {});
					mark('H2end');
				} finally {
					wayEnd();
					go.notesOverWorld(false);
					if (ctx.aborted) endH2(true);
				}
				endH2(false);
				setLayer(null);
				stage.show(null);
				await go.afterRide();
			},
			// Skip (UI-146): the ride to its arrival (one fade), three names
			// ticked, the answer at once; every line not yet read (RIDE.fbr.6
			// first); then the fade into the section.
			async skip(ctx) {
				const R = rideB();
				const x = r2 || newRide();
				r2 = x;
				try {
					if (R && R.active === true) {
						for (let i = 0; i < 100 && !x.answer && R.done !== true; i++) {
							if (i % 30 === 0) R.skip();
							await ctx.sleep(0.1);
						}
						const list = rideAnswer(x, shownOf.h2);
						for (const l of list) delete l.next;
						if (list.length) {
							mark('H2skip');
							await say(ctx, list, { shown: shownOf.h2 });
						}
					} else if (world.ride.state && !['arrived', 'stopped', 'idle'].includes(world.ride.state)) world.ride.skip();
				} finally {
					endH2(true);
					go.notesOverWorld(false);
					setLayer(null);
					stage.show(null);
					go.setAge(15);
					await go.afterRide();
				}
			},
		},
		// H4 "the release test" (in place of W4-02; new on route=hands), at L3W, age 15 -> 25.
		'H4-01': {
			async run(ctx) {
				const R = rel();
				h4 = newRel();
				const x = h4;
				const first = route === 'hands';
				plateStep(first ? 1 : 2);
				setLayer(null);
				go.noReward('from');
				try {
					const own = () => R.enter({});
					let v = false;
					if (!(await go.closeUp(ctx, () => (v = own())))) note('H4-01', `no wall close-up (${world.place}, age ${go.age()}): the release test cannot come in`);
					if (ctx.aborted) return;
					if (!(await asked(ctx, R, own, v))) {
						h4 = null;
						giveWay('H4-01', 'release');
						return;
					}
					await settle(ctx);
					x.t0 = now();
					mark('H4');
					wayBegin();
					// The guess goes on without a pin at hint 2 + 6 s (V6 3.1 B1).
					const tick = () => {
						if (R.step === 'guess' && x.hint2 !== null && now() - x.hint2 >= V6_GO.noGuessS) R.noGuess();
						return null;
					};
					await say(ctx, relLines(first), { tick, shown: shownOf.h4 });
					wayEnd();
					if (!x.acts) await acted(ctx, {});
					mark('H4end');
				} finally {
					wayEnd();
					if (ctx.aborted) {
						endH4(true);
						if (go.stopping()) relOff();
					}
				}
				endH4(false);
				await relAway();
			},
			// Skip: both puffs' end states and the age 25 under one cover; the
			// lines owed (RELS.fbr.2, .3).
			async skip(ctx) {
				endH4(true);
				const R = rel();
				try {
					if (R && R.active === true) {
						if (R.done !== true) await go.covered(() => R.skip());
						const list = [];
						if (!shownOf.h4.has('RELS.fbr.2')) list.push({ id: 'RELS.fbr.2', note: 'RELS.note.1' });
						if (!shownOf.h4.has('RELS.fbr.3')) list.push({ id: 'RELS.fbr.3', note: 'NOTE.note.12' });
						if (list.length) {
							mark('H4skip');
							await say(ctx, list, { shown: shownOf.h4 });
						}
					}
				} finally {
					stage.show(null);
					await relAway();
				}
			},
		},
		// H9 "the habit bench" (in place of HT-01; W9-01 / W10-01 the fallback).
		'H9-01': {
			async run(ctx) {
				await go.closeWhatIf(ctx);
				plateChapter('W9');
				const B = bench();
				b9 = newBench();
				const x = b9;
				let label = null;
				try {
					// The bench stands in the section's place at L3: ONE fade of its own.
					await go.twins();
					if (B.active === true && B.leave) await B.leave();
					const own = () => B.enter({ pull: false });
					if (!(await asked(ctx, B, own, own()))) {
						b9 = null;
						giveWay('H9-01', 'bench');
						return;
					}
					await settle(ctx);
					label = labelA();
					if (label) await ctx.sleep(0.3);
					x.t0 = now();
					mark('H9');
					wayBegin();
					const tick = () => (x.mid.length ? x.mid.splice(0) : null);
					// The bench's own «Дараах» rule: the first press rings, the second is Skip (the run finishes).
					const nextB = () => B.next('caption');
					const ask = () => B.way;
					await say(
						ctx,
						[
							// REQUIRED before the handle (bio A.4): each twin stands for 100 people.
							{ id: 'TWIN.pan.2', note: 'TWIN.note.1' },
							{ id: 'HABT.cap.1', note: 'TWIN.note.1', on: () => (B.setPullAllowed(true), true) },
							{ id: 'RND2.cap.1', note: 'TWIN.note.1', ask, done: () => x.off >= 3 || B.unlocked === true || x.pulled || B.phase !== 'board', next: nextB },
							{ id: 'TWIN.cap.1', note: 'NOTE.note.12', ask, done: () => x.pulled || B.done === true, next: nextB },
						],
						{ tick, shown: shownOf.h9 },
					);
					if (!x.resultLines && B.result) x.resultLines = benchLines(B.result.lines);
					mark('H9result');
					await say(ctx, x.resultLines || [], { tick, shown: shownOf.h9 });
					// D4 (optional) and D5: a habit in the pocket is read in between; «Дараах» goes on.
					await say(
						ctx,
						[
							{
								id: 'HB15.pan.1',
								note: 'TWIN.note.1',
								next: () => {
									if (B.next('caption') === 'next') x.next = true;
								},
								done: () => x.next,
							},
						],
						{ tick, shown: shownOf.h9 },
					);
					wayEnd();
					if (!x.acts) await acted(ctx, {});
					mark('H9end');
				} finally {
					wayEnd();
					dropLabel(label);
					if (ctx.aborted) endH9(true);
				}
				endH9(false);
				await go.body();
				if (B.active === true && B.leave) await B.leave();
			},
			// Skip: the finished run under one cover (the tokens taken stay off;
			// none: 1, 6, 7 by the model), its required lines; then the body.
			async skip(ctx) {
				const B = bench();
				const x = b9 || newBench();
				b9 = x;
				try {
					if (B && B.active === true && B.done !== true && !x.pulled) {
						let ok = false;
						await go.covered(() => (ok = B.skip() !== false));
						for (let i = 0; ok && i < 30 && !x.resultLines; i++) await ctx.sleep(0.1);
						const list = x.resultLines || (ok && B.result ? benchLines(B.result.lines) : []);
						const owed = list.filter((l) => !shownOf.h9.has(l.id) || l.id === 'TWIN.tmpl.1');
						if (owed.length) {
							mark('H9skip');
							await say(ctx, owed);
						}
					}
				} finally {
					endH9(true);
					stage.show(null);
					await go.body();
					if (B && B.active === true && B.leave) await B.leave();
				}
			},
		},
	};

	return {
		scripts,
		/** The beat's world surface is there and has not said no. */
		can: (beat) => !!SURFACE[beat] && !failed[beat] && SURFACE[beat]() === true,
		/** The beat gives way now (H7 under the calm panel's "as a diagram":
		 *  the lesson diverts to W5-91, its V4 steps W6-01 / W6-02 follow). */
		yieldBeat(beat) {
			failed[beat] = true;
			if (beat === 'H7-01') {
				endH7(true);
				awayPlates();
			}
			note(beat, 'given way during the beat (the calm panel\'s "as a diagram"): its V4 steps follow');
		},
		/** Per frame while the lesson clock runs (no allocation). */
		update(delta) {
			// The way on (V5_WAY): the thing pointed at, then the Skip chip.
			if (way) {
				way.t += delta;
				way.pt += delta;
				if (!way.pointed && way.pt >= V5_WAY.pointS) {
					way.pointed = true;
					way.cur = point(way.ask, 1);
				} else if (way.pointed && typeof way.ask === 'function' && way.ask() !== way.cur) way.cur = point(way.ask, 1);
				if (!chip.way && way.t >= V5_WAY.skipS) setChip('way', true);
			}
			if (m) {
				const h = heart();
				if (h.held) m.handS += delta;
				if (h.shutNow === true) m.shutS += delta;
			}
			if (rs && rs.work) rs.handS += delta;
			if (w5 && w5.held) w5.handS += delta;
			if (ts && ts.work) ts.handS += delta;
		},
		/** «Дахин» restarts the moment: W2 = the copy away (H1 enters again),
		 *  W0 = the pair away (a pair already done is not asked for again),
		 *  W7 = the tray away (H8 enters again under a cover), W9 = the lab away,
		 *  W4 = the white cell's block and the time wheel away (H5 enters the
		 *  close-up again), W5 = the platelet tray and the copy away. */
		restart(moment) {
			wayEnd();
			if (moment === 'W3') {
				r2 = null;
				shownOf.h2.clear();
				if (rideB()) {
					if (rideB().want) rideB().want(false);
					if (rideB().active === true && rideB().leave) rideB().leave();
				}
			} else if (moment === 'W4') {
				h4 = null;
				relOff();
				shownOf.h4.clear();
			} else if (moment === 'W9' && bench()) {
				b9 = null;
				shownOf.h9.clear();
				if (bench().active === true && bench().leave) bench().leave();
			}
			if (moment === 'W4') {
				go.notesOverWorld(false);
				w5 = t6 = null;
				if (white() && white().active === true && white().leave) white().leave();
				if (time() && time().active === true && time().leave) time().leave();
				shownOf.h5.clear();
				shownOf.h6.clear();
			} else if (moment === 'W5') {
				p7 = null;
				if (plates()) awayPlates();
				shownOf.h7.clear();
			}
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
		report: () => ({ h0: out.h0, h1: out.h1, h2: out.h2, h4: out.h4, h5: out.h5, h6: out.h6, h7: out.h7, h8: out.h8, h9: out.h9, ht: out.ht, failed: Object.keys(failed) }),
	};
}
