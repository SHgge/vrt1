/**
 * @file `?dev=play`: the scripted playthrough of the lesson (owner:
 * lesson-designer; dev only, inert without the URL parameter).
 *
 * Plays Scenes 0-1 through the STUDENT'S input paths: it enters the
 * emulated XR session through the page's own session button, aims the
 * emulated right controller (`hand=left` for the left) at named targets
 * and pulls its trigger - the launch button, panel buttons, the control
 * bar, the heart's arteries, the dials, the slot buttons, the hold lever -
 * and scans cells by aiming the ray at a cell of world1 and pressing. No
 * engine event is faked: every step completes only by what the
 * interaction system delivers.
 *
 * It fails on any step record with `noAction` (SCENES rule 1), on a step
 * that ended `failed`, on a step the driver could not complete (it then
 * skips it with two presses on "Skip step", so the run goes on), and on a
 * lesson that did not reach its end within `limit` seconds. It reports per
 * step: status, active lesson seconds, modelS (active + 15 characters per
 * second + 1.5 s per press, the SCENES "s" column model) against the step
 * target, and per scene the sums against the scene budget.
 *
 * Options (URL): hand=left|right, limit=<s> (default 480), stop=<step id>
 * (stop acting when that step shows its first page, or page=<n>, for a
 * capture of it; T-015: stopmark=<beat mark> waits for that mark of the
 * lesson's beats and a figure page, stopfreeze=1 stops the lesson clock
 * at the stop so a watched page is still up at the capture; the stop adds
 * `stopMix` (glass, fade, the figure page's corners) to the report;
 * with holdstop=1 and a hold step, e.g. stop=S1-07, it
 * starts the hold and stops acting WHILE holding, for a capture of the
 * held view), skips=<id>:<id> (leave those steps by "Skip step"),
 * white=any (scan the first white cell found; default: an
 * "eater" first, so that S1-05 is offered),
 * route=<route> (the lesson's own preset), preview=1 (the link preset of
 * T-006: calm pause 1 and Scenes 2-3 after Scene 1; the driver presses the
 * marked wall, the age / replay / clock dials, and scans the stuck white
 * cell, its droplets, the caught platelets and the clot through the aim
 * cones of src/scenes/world2.js / world3.js; budgets per scene from the
 * preview's scenes; `report().todo` lists hooks still stubbed), divert=1
 * (in S3-03: "Calm view" on the bar, then the calm panel's "as a diagram":
 * the engine's divert to S3-91), tb=0 (Update 01: do NOT press the
 * «Бодит цус» stand; default: S0-09 presses it "on" while S0-09.cap.3
 * names it, reads S0-09.fbr.1, then presses it "off" once on S0-09.cap.2 -
 * the toggle both ways through the student's input path, SCENES U.15;
 * tb=on: only the "on" press the page asks for (the instructed student
 * path, for timing); tb=0: the design's "next" path). Route V
 * (`preview=1&u02=1`, T-008 B2): the body room's level targets, the
 * cutaway's dials, the stairs and balloon buttons, «Явах» (ridewin=1:
 * «Цонхоор харах»); runstop=<s> with stop=<dial step> presses the dial and
 * stops <s> s into the run; report `u02` (todo, predictions, totals);
 * ridestop=<s> (with `ride=motion`, dev builds) stops <s> s after a ride
 * started moving; approachstop=<s> [approachn=<k>] stops <s> s into the
 * k-th glide of the approach (T-009, D-047); fadestop=<s> stops <s> s into
 * the first world fade out of the ride level (the ride -> section fade); desk=1 ends the XR session at a stop, so the capture is
 * the desktop camera's frame of the same page (T-008, D-043). Route V4
 * (QA 2026-12-11): again=<id>:<id> presses «Дахин» -> «Тийм» on the pause
 * panel once at the first page of those steps (report `agains`);
 * settings=ride:tap:sound opens «Тохиргоо» once at W0-03 or later and
 * presses those rows (sound twice: off), then «Үргэлжлүүлэх» (report
 * `settings`); dwell=<s> waits <s> s on every new view before acting (a
 * slower student: classroom-length runs for the `last` / `stop` presets).
 * Route V5 hand beats (`hands=1`, T-011: H0-01, H1-01, H8-01, HT-01 of
 * src/lesson/hands-beats.js): the emulated controllers of this driver do
 * not take, poke or squeeze, so on the world's own hands surface the beats
 * are left by the student's Skip (pause handle -> Skip -> Skip; report
 * `hands`), H8-01 and HT-01 once their tray / lab has come in (so the
 * lesson's glue with the real surface is played: the blocked section, the
 * rescue's `enter`, the twin lab's own fade, the way back). The beats
 * answer the Skip through the surface's own `skip()`: the copy away
 * (`heart.skip()`), the section reopened (`rescue.skip()`), the lab's
 * finished run with the chips in its slots (`twin.skip({ keep: true })`)
 * followed by the result's required lines. hs=world (the world's own
 * surface only): H8-01 and HT-01 are PLAYED instead - the hands' work is
 * done by the surface's own `skip()` at the line that asks for the first
 * act (`rescue.skip()` at RESC.fbr.6, `twin.skip()` at TWIN.cap.1: the
 * published contrast), so the lesson's lines run on the real surface's
 * events and `result` to the beat's own end (status done; report
 * `u02.hands.byWorld`). The hand paths themselves are the xr audit rows
 * `hands-heart`, `hands-rescue`, `hands-twin`.
 * handstub=1 puts a stand-in for `world.hands` in place (same names, flags
 * and events; nothing drawn) and plays the LESSON's side of the beats, the
 * driver acting when the line on screen asks: it "takes" at HAND.cap.1,
 * "shuts" at HAND.cap.5, "opens" at HAND.cap.8 (after the floor; hs=mid:
 * at HAND.fbr.5, the midpoint); pokes the three keys at
 * RESC.fbr.6, takes and pushes the wire at RESC.cap.3 / .5, takes the
 * inflator and squeezes at RESC.cap.7 / .8 (one slip out of the band), lets
 * go at HAND.cap.7, takes the replay; gives twin B two chips at TWIN.pan.1
 * (and tries the fixed heredity chip), pulls at TWIN.cap.1, then pulls
 * again with the same chips, then swaps one chip and pulls a third time.
 * The stub's times are short (fall 2.5 s, floor 1.5 s later, return 2 s,
 * hold 1.5 s; the real ones are the sims', V-24..V-27). hs=<flag>:<flag> varies the student:
 * early (H1: the first pinch let go before the fall; also handstub=early),
 * fast (H8: acts as soon as the stand-in allows, whatever line stands),
 * noreplay (H8: «Дараах» on the offer page), same (HT: the same chip on
 * both twins, then one swapped), nochip (HT: no chip until the result
 * asks for one), norerun (HT: nothing at the offer), refuse (the rescue's
 * and the lab's `enter` say no: the V4 steps are played), dawdle (T-013:
 * at the first showing of every line of H1 / H5 / H6 / H7 / H8 / HT that
 * waits for an act (H6: each reading and each turn) the student waits until
 * the thing is pointed at and the Skip chip is out; report `dawdle`, a line
 * the model ended first marked `ended`). `skips=<beat>`
 * with the stand-in: that beat is left by the student's Skip as on the
 * world's own surface (H8-01 / HT-01 once the tray / the lab is in).
 * Run with
 *   bash tools/shot.sh --timeout 600000 dev=play
 * (NOT with xr=1: the driver enters the session itself, before
 * [SHOT_READY]).
 *
 * Under `dev=budget&of=play` it drives nothing and offers the budget
 * states of the lesson as `perfStates` (S0, S1-work, S1-density, S1-calm),
 * reached by the lesson's own skip path.
 */
import * as THREE from 'three';

import { META, STRINGS, TEMPLATES, lines } from '../lesson/strings.js';
import { WORLD_MIX_UNIFORMS, isWorldFadeRunning, veilAmount } from '../core/fade.js';
import { getSessionState, requestCalm } from '../core/session-state.js';
import { getPlacement } from '../core/placement.js';
import { getRideSettings } from '../core/ride.js';
import { getTapMode } from '../core/tap-tab.js';

const XR_ENTER_MS = 10000;
const HOVER_FRAMES = 45;
const PROGRESS_MS = 5000;
const MAX_TRIES = 3;
const DENSITY_HOLD_MS = 2600;
/** Longest wait for a cell of the wanted kind to drift into reach. */
const SCAN_WAIT_S = 40;

/** Panel buttons the driver chooses, per step (after next / save). */
const CHOICE = {
	'S0-05': ['p0-2'],
	'S1-02': ['name-red'],
	'S1-03': ['name-platelet'],
	'S1-04': ['name-white'],
	'S1-06': ['p1-1'],
	'S1-08': ['p1x-1'],
	'S1-09': ['gap-1'],
	// Preview (T-006, `preview=1`): calm pause 1, Scenes 2-3.
	'S2-02': ['p2-1'],
	'S2-04': ['leave'],
	'S2-08': ['gap-1'],
	'S2-09': ['p2x-1'],
	'S2-90': ['continue'],
	// 'continue': the one button of S3-01 under the `s3=diagram` preset
	// (QA m-16; the played version offers 's3-scene' first).
	'S3-01': ['s3-scene', 'continue'],
	'S3-02': ['p3-1'],
	'S3-06': ['p3b-1', 'call-1'],
	'S3-07': ['gap-1'],
	'S3-90': ['continue'],
	// Preview: Scenes 4-5.
	'S4-02': ['p4a-3'],
	'S4-07': ['p4b-2', 'look'],
	'S4-08': ['gap-1'],
	'S4-09': ['closer', 'back'],
	'S5-02': ['case-1'],
	'S5-03': ['r5-3'],
	// Update 01 (`preview=1&u01=1`): P0h's key.
	'S0-07': ['p0h-2'],
	// Update 02 (`preview=1&u02=1`, route V; T-008 B2): predictions, the
	// ride's «Явах» (`ridewin=1`: «Цонхоор харах»), the true-density press,
	// the size cards, the call, the three rule cards, the finish.
	'V2-01': ['pv2-1'],
	'V3-01': ['enter-artery'],
	'V3-02': ['ride-go', 'card-platelet'],
	'V3-03': ['true-blood'],
	'V4-01': ['pv4-2'],
	'V5-01': ['s3-here', 'continue'],
	'V5-02': ['ride-go', 'p3-3'],
	'V6-03': ['enter-artery', 'ride-go'],
	'V7-02': ['case-1'],
	'V7-03': ['risk-1', 'risk-2', 'risk-3'],
	'V7-04': ['finish'],
	// Route V3.1 (T-009 step 3, EXPERIENCE-V3.1 W0-W8): the ride's «Явах»
	// (`ridewin=1`: «Цонхоор харах»), «Бодит цус», «Энд үзэх» (s3=diagram:
	// «Үргэлжлүүлэх»), «Судсанд орох», «Дуусгах»; the diagram / bridge pages.
	'W3-01': ['ride-go', 'true-blood'],
	'W5-01': ['s3-here', 'continue'],
	'H7-01': ['s3-here'],
	'W5-90': ['continue'],
	'W8-01': ['enter-artery', 'ride-go', 'continue'],
	// Route V4 (T-010, V4-TEACHER-PLAN 2.2): «Эхлэх», «Харьцуулах», the
	// embolus pages, the score, «Дуусгах»; the sort, the habit and the quiz
	// are chosen in decide() (`sortwrong=1`, `habit=<n>`, `quizwrong=<n>:<n>`).
	'W0-03': ['start'],
	'W4-04': ['compare'],
	'W6-02': ['continue'],
	'W8-02': ['finish'],
	'W9-01': ['continue'],
	'W10-01': ['continue'],
	'W11-06': ['continue'],
	'W12-01': ['finish'],
};
/** Steps with a ride page (the `ridewin=1` swap). */
const RIDE_STEPS = new Set(['V3-02', 'V5-02', 'V6-03', 'W3-01', 'W8-01']);
/** Route V5 hand beats (src/lesson/hands-beats.js, `hands=1`). */
const HANDS_STEPS = new Set(['H0-01', 'H1-01', 'H4-01', 'H5-01', 'H6-01', 'H7-01', 'H8-01', 'HT-01']);
/** The world part of each beat that has one (`world.hands.<part>`). */
const HANDS_PART = { 'H4-01': 'release', 'H5-01': 'white', 'H6-01': 'time', 'H7-01': 'platelets', 'H8-01': 'rescue', 'HT-01': 'twin' };
/** The line of each beat at which `hs=world` does the hands' work by the surface's own `skip()`. */
const HANDS_WORLD_AT = { 'H5-01': 'WCEL.cap.1', 'H6-01': 'TIME.cap.2', 'H7-01': 'PLAT.cap.2', 'H8-01': 'RESC.fbr.6', 'HT-01': 'TWIN.cap.1' };
/** The first line of a row as it stands on screen (a template's first line
 *  carries no placeholder in the rows used here). */
const firstOf = (id) => (!META[id] ? null : !META[id].placeholders ? lines(id)[0] : META[id].lines === 1 ? TEMPLATES[id] : TEMPLATES[`${id}/1`]);

/**
 * `handstub=1`: a stand-in for the world's hands surface (the names, flags
 * and events of src/scenes/u02-world.js `world.hands` and of slice A,
 * src/core/hands-heart.js; nothing drawn, no hand). `act(what)` is the
 * student: 'onboard' | 'take' | 'shut' | 'open'. A shut is answered with
 * `motion-fell` after `fallS` and `motion-floor` after `floorS` more, an
 * opening after the fall with `motion-returning` after `backS` (short on
 * purpose; the lesson still reads time scale 1, so it shows the real-time
 * lines and notes).
 */
function makeHandsStub(stage, { fallS = 2.5, floorS = 1.5, backS = 2, refuse = false } = {}) {
	const timers = new Set();
	const later = (seconds, fn) => {
		const id = setTimeout(() => {
			timers.delete(id);
			fn();
		}, seconds * 1000);
		timers.add(id);
	};
	const clear = () => {
		for (const id of timers) clearTimeout(id);
		timers.clear();
	};
	const calls = [];
	const said = [];
	const say = (what, extra) => {
		said.push(what);
		stage.emit({ type: 'hands', what, ...(extra || {}) });
	};
	let onboarded = false;
	let pair = false;
	const heart = {
		active: false,
		taken: false,
		held: null,
		shut: false,
		shutNow: false,
		fell: false,
		floored: false,
		released: false,
		done: false,
		labelKey: 'realSpeed',
		enter() {
			calls.push('enter');
			clear();
			Object.assign(heart, { active: true, taken: false, held: null, shut: false, shutNow: false, fell: false, floored: false, released: false, done: false });
			return true;
		},
		leave() {
			calls.push('leave');
			clear();
			Object.assign(heart, { active: false, held: null, shutNow: false });
		},
		skip() {
			calls.push('skip');
			if (!heart.active) return false;
			clear();
			Object.assign(heart, { held: null, shutNow: false, released: true, done: true });
			say('heart-back', { why: 'skip', action: true });
			return true;
		},
		status: () => ({ active: heart.active, taken: heart.taken, held: heart.held, shut: heart.shut, shutNow: heart.shutNow, fell: heart.fell, released: heart.released, done: heart.done, labelKey: 'realSpeed', timeScale: 1, stub: true }),
	};
	// Slice B (src/core/hands-world.js `hands.rescue` over src/scenes/
	// hands-rescue.js): the pad's three keys, the wire in three strokes, the
	// balloon's ride in (0.5 s), the hold in the band (1.5 s in one piece),
	// the let-down, the flow back (0.8 s), done (0.4 s). `saved` by the call
	// alone (bio A.3): waited 0 -> 50, 45 -> 20, 120 -> 15, 360 -> 10.
	const SAVED = (wait) => (wait >= 285 ? 10 : wait >= 75 ? 15 : wait >= 15 ? 20 : 50);
	let R = null;
	const balloonIn = () => {
		rescue.step = 'balloon';
		say('balloon-in');
	};
	const rescue = {
		active: false,
		step: 'idle',
		called: false,
		across: false,
		stent: false,
		done: false,
		result: { saved: null, savedClass: null, facts: null, skill: null },
		enter(o = {}) {
			calls.push(`rescue.enter ${JSON.stringify(o)}`);
			if (refuse) return false;
			clear();
			const start = o.start === 'wire' || o.start === 'balloon' ? o.start : 'call';
			const wait = o.waitMinutes > 0 ? o.waitMinutes : 0;
			Object.assign(rescue, { active: true, step: start === 'call' ? 'call' : start === 'wire' ? 'wire' : 'ride', called: start !== 'call', across: start === 'balloon', stent: false, done: false });
			R = { keys: 0, strokes: 0, tool: null, band: false, wait };
			rescue.result = { saved: SAVED(wait), savedClass: [50, 20, 15, 10].indexOf(SAVED(wait)), facts: { balloonTries: 0, bandLeaves: 0, seconds: 0, skipped: false }, skill: { wireNeverForced: null, rightBranch: null, needleKept: null } };
			if (start === 'balloon')
				later(0.05, () => {
					say('wire-across', { hand: null, strokes: 0, placed: true });
					later(0.5, balloonIn);
				});
			return true;
		},
		leave() {
			calls.push('rescue.leave');
			if (!rescue.active) return;
			clear();
			Object.assign(rescue, { active: false, step: 'idle' });
		},
		skip() {
			calls.push('rescue.skip');
			if (!rescue.active) return false;
			if (rescue.done) return true;
			clear();
			Object.assign(rescue, { called: true, across: true, stent: true, done: true, step: 'done' });
			rescue.result.facts.skipped = true;
			say('rescue-done', { skipped: true, saved: rescue.result.saved });
			return true;
		},
		status: () => ({ active: rescue.active, step: rescue.step, called: rescue.called, across: rescue.across, stent: rescue.stent, done: rescue.done, result: rescue.result, stub: true }),
	};
	/** The student's hand at the rescue: 'key' | 'wire' | 'push' | 'pump' |
	 *  'squeeze' | 'slip' | 'release'; false when the step does not take it. */
	function actRescue(what) {
		const hand = 'right';
		if (!rescue.active) return false;
		if (what === 'key' && rescue.step === 'call') {
			const digit = '103'[R.keys];
			say('call-key', { hand, digit, index: R.keys, action: true });
			if (++R.keys < 3) return true;
			rescue.called = true;
			rescue.step = 'called';
			say('called', { hand, waitMinutes: R.wait });
			later(0.8, () => (rescue.step = 'wire'));
		} else if (what === 'wire' && rescue.step === 'wire' && R.tool !== 'wire') {
			R.tool = 'wire';
			say('wire-taken', { hand, how: 'near', action: true });
		} else if (what === 'push' && rescue.step === 'wire' && R.tool === 'wire') {
			if (++R.strokes < 3) return true;
			R.tool = null;
			rescue.across = true;
			rescue.step = 'ride';
			say('wire-across', { hand, strokes: R.strokes, placed: false, action: true });
			later(0.5, balloonIn);
		} else if (what === 'pump' && rescue.step === 'balloon' && R.tool !== 'pump') {
			R.tool = 'pump';
			say('balloon-taken', { hand, how: 'near', action: true });
		} else if (what === 'squeeze' && rescue.step === 'balloon' && R.tool === 'pump' && !R.band && !rescue.stent) {
			R.band = true;
			rescue.result.facts.balloonTries++;
			say('band-in');
			later(1.5, () => {
				if (!R.band || rescue.stent) return;
				rescue.stent = true;
				say('stent-open', { hand, action: true });
			});
		} else if (what === 'slip' && R.band && !rescue.stent) {
			R.band = false;
			rescue.result.facts.bandLeaves++;
			say('band-out');
		} else if (what === 'release' && rescue.step === 'balloon' && rescue.stent) {
			R.band = false;
			rescue.step = 'after';
			say('let-down');
			later(0.8, () => {
				rescue.step = 'flow';
				say('flow-back');
				later(0.4, () => {
					rescue.step = 'done';
					rescue.done = true;
					rescue.result.skill = { wireNeverForced: true, rightBranch: null, needleKept: rescue.result.facts.bandLeaves === 0 };
					say('rescue-done', { skipped: false, saved: rescue.result.saved });
				});
			});
		} else return false;
		return true;
	}
	// Slice C (`hands.twin` over src/scenes/twin-lab.js): chips per twin, the
	// pull (0.6 s), the result 0.3 s after its stop with the FIXED counts of
	// bio ruling R-1 (11 / 9 / 7 / 5 by the number of chips), a rerun under
	// a cover of 0.4 s. `enter` and `leave` answer as promises (the world's
	// own fade, 0.3 s here).
	const COUNTS = [11, 9, 7, 5];
	const HABITS = ['move', 'noSmoke', 'fruit'];
	const chips = { A: [], B: [] };
	const lastMask = [-1, -1];
	const twin = {
		active: false,
		phase: 'off',
		done: false,
		runs: 0,
		pullAllowed: true,
		result: { hA: 0, hB: 0, kA: null, kB: null, runs: 0, seed: 0, skipped: false },
		enter(o = {}) {
			calls.push(`twin.enter ${JSON.stringify(o)}`);
			if (refuse) return Promise.resolve(false);
			return new Promise((resolve) =>
				later(0.3, () => {
					chips.A.length = chips.B.length = 0;
					lastMask[0] = lastMask[1] = -1;
					Object.assign(twin, { active: true, phase: 'setup', done: false, runs: 0, pullAllowed: o.pull !== false });
					Object.assign(twin.result, { hA: 0, hB: 0, kA: null, kB: null, runs: 0 });
					resolve(true);
				}),
			);
		},
		leave() {
			calls.push('twin.leave');
			Object.assign(twin, { active: false, phase: 'off' });
			return Promise.resolve(true);
		},
		// As the lab's: a result that stands stays as it is (no second event);
		// `keep`: the chips that lie in the slots, else the published contrast.
		skip({ keep = false, fresh = false } = {}) {
			calls.push(`twin.skip ${JSON.stringify({ keep, fresh })}`);
			if (!twin.active) return false;
			if (twin.phase === 'result' && !fresh) return true;
			clear();
			if (!keep) {
				chips.A.length = 0;
				chips.B.splice(0, 3, 'move', 'noSmoke', 'fruit');
			}
			showResult(true);
			return true;
		},
		rerun(by = 'call') {
			if (twin.phase !== 'result') return false;
			twin.phase = 'reset';
			later(0.4, () => {
				twin.phase = 'setup';
				say('rerun', { action: by !== 'call', runs: twin.runs, by });
			});
			return true;
		},
		setPullAllowed(on) {
			calls.push(`twin.setPullAllowed ${!!on}`);
			twin.pullAllowed = !!on;
		},
		status: () => ({ active: twin.active, phase: twin.phase, done: twin.done, runs: twin.runs, pullAllowed: twin.pullAllowed, chips: { A: chips.A.slice(), B: chips.B.slice() }, result: { ...twin.result }, stub: true }),
	};
	function showResult(skipped) {
		twin.runs++;
		Object.assign(twin.result, { hA: chips.A.length, hB: chips.B.length, kA: COUNTS[chips.A.length], kB: COUNTS[chips.B.length], runs: twin.runs, seed: twin.runs, skipped });
		twin.phase = 'result';
		twin.done = true;
		const r = twin.result;
		// The chip sets as the lab sends them (4b28fc7): names, masks, the two flags.
		const mask = (list) => list.reduce((n, c) => n | (1 << HABITS.indexOf(c)), 0);
		const masks = [mask(chips.A), mask(chips.B)];
		const sets = { chipsA: HABITS.filter((c) => chips.A.includes(c)), chipsB: HABITS.filter((c) => chips.B.includes(c)), maskA: masks[0], maskB: masks[1], sameChips: masks[0] === masks[1], unchanged: masks[0] === lastMask[0] && masks[1] === lastMask[1] };
		lastMask[0] = masks[0];
		lastMask[1] = masks[1];
		say('result', { hA: r.hA, hB: r.hB, ...sets, kA: r.kA, kB: r.kB, runs: r.runs, seed: r.seed, published: r.hA % 3 === 0 && r.hB % 3 === 0, skipped });
	}
	/** The student's hand at the lab: 'chip' / 'unchip' { twin, chip },
	 *  'locked' { chip }, 'pull'; false when the lab does not take it. */
	function actTwin(what, o = {}) {
		const hand = 'right';
		if (!twin.active) return false;
		const open = twin.phase === 'setup' || twin.phase === 'result';
		const list = chips[o.twin] || chips.B;
		const changed = (event) => {
			say(event, { action: true, twin: o.twin || 'B', chip: o.chip, hand, hA: chips.A.length, hB: chips.B.length });
			if (twin.phase === 'result') twin.rerun('chip');
		};
		if (what === 'chip' && open && !list.includes(o.chip) && list.length < 3) {
			list.push(o.chip);
			changed('chip-placed');
		} else if (what === 'unchip' && open && list.includes(o.chip)) {
			list.splice(list.indexOf(o.chip), 1);
			changed('chip-removed');
		} else if (what === 'locked') say('locked-try', { twin: o.twin || 'A', chip: o.chip || 'family', hand });
		else if (what === 'pull' && twin.pullAllowed && open) {
			const go = () => {
				twin.phase = 'pull';
				say('pull-start', { action: true, hand, hA: chips.A.length, hB: chips.B.length });
				later(0.6, () => {
					twin.phase = 'settle';
					say('pull-done', { action: true, hand, seconds: 0.6 });
					later(0.3, () => showResult(false));
				});
			};
			// A pull over a standing result begins the covered reset and goes on from under it.
			if (twin.phase === 'result') {
				twin.rerun('handle');
				later(0.45, go);
			} else go();
		} else return false;
		return true;
	}
	// T-012 H5 (`hands.white` over src/scenes/hands-white.js): the cell rolls
	// 1 s and stops; taken; through a seam 1 s after the squeeze; a swallow
	// 0.4 s after a squeeze (or by itself after 2 s idle, the assist); one
	// hand-on after the 2nd; FULL at 5, rest 0.5 s, three called 0.6 s apart,
	// then done. The supply only sets the start (typical: it fills).
	const W = { ready: false, busy: false, in: false, t0: 0 };
	const freshWhite = (supply) => ({ supply, ending: null, load: 0, called: 0, waiting: 3, swallowed: 0, byHand: 0, byItself: 0, handedOn: 0, takenAt: -1, enteredAt: -1, skipped: false });
	const whiteDone = (skipped) => {
		white.done = true;
		white.held = null;
		const r = white.result;
		r.ending = 'full';
		r.skipped = skipped;
		say('white-done', { supply: r.supply, ending: 'full', load: r.load, called: r.called, waiting: r.waiting, skipped });
	};
	const swallowed = (byHand) => {
		const r = white.result;
		W.busy = false;
		if (!white.active || white.done || r.load >= 5) return;
		r.load++;
		r.swallowed++;
		r[byHand ? 'byHand' : 'byItself']++;
		r.waiting = Math.min(10, 3 + r.swallowed);
		say('swallow', byHand ? { action: true, load: r.load, byHand: true } : { load: r.load, byHand: false });
		if (r.swallowed === 2 && !r.handedOn)
			later(0.3, () => {
				r.load--;
				r.handedOn++;
				say('handed-on', { load: r.load });
			});
		if (r.load < 5) return;
		say('cell-full', { load: 5 });
		white.held = null;
		later(0.5, () => say('cell-rest'));
		for (let n = 1; n <= 3; n++)
			later(0.5 + 0.6 * n, () => {
				r.called = n;
				say('called', { n });
				if (n === 3) later(0.4, () => whiteDone(false));
			});
	};
	const assist = () => {
		if (!white.active || white.done || white.result.load >= 5) return;
		if (!W.busy && W.in) {
			W.busy = true;
			later(0.4, () => swallowed(false));
		}
		later(2, assist);
	};
	const white = {
		active: false,
		done: false,
		held: null,
		supply: null,
		result: freshWhite('typical'),
		enter(o = {}) {
			calls.push(`white.enter ${JSON.stringify(o)}`);
			if (refuse) return false;
			clear();
			Object.assign(W, { ready: false, busy: false, in: false });
			Object.assign(white, { active: true, done: false, held: null, supply: o.supply || 'typical', result: freshWhite(o.supply || 'typical') });
			later(1, () => {
				W.ready = true;
				say('cell-ready');
			});
			return true;
		},
		leave() {
			calls.push('white.leave');
			clear();
			Object.assign(white, { active: false, held: null });
		},
		skip() {
			calls.push('white.skip');
			if (!white.active) return false;
			if (white.done) return true;
			clear();
			Object.assign(white.result, { load: 5, called: 3, waiting: 6, swallowed: Math.max(5, white.result.swallowed), takenAt: 0, enteredAt: 0 });
			whiteDone(true);
			return true;
		},
		status: () => ({ active: white.active, done: white.done, held: white.held, result: { ...white.result }, stub: true }),
	};
	/** The hand at the white cell: 'take' | 'in' | 'swallow'. */
	function actWhite(what) {
		const hand = 'right';
		const r = white.result;
		if (!white.active || white.done) return false;
		if (what === 'take' && W.ready && !white.held && r.load < 5) {
			white.held = hand;
			r.takenAt = r.takenAt < 0 ? 1 : r.takenAt;
			say('cell-taken', { action: true, hand });
		} else if (what === 'in' && white.held && !W.in && !W.busy) {
			W.busy = true;
			later(1, () => {
				W.busy = false;
				W.in = true;
				r.enteredAt = 2;
				say('cell-in', { action: true, hand, seam: 2 });
				later(2, assist);
			});
		} else if (what === 'swallow' && W.in && !W.busy && r.load < 5) {
			W.busy = true;
			later(0.4, () => swallowed(true));
		} else return false;
		return true;
	}
	// T-012 H6 (`hands.time` over src/scenes/hands-time.js): the readings are
	// the sim's values (3,0 / 3,0 / 0,8); the age runs 5 years a second while
	// the wheel turns, to the stops 45 and 65; the wipe is done 0.8 s after it starts.
	const T = { step: 'idle', age: 25, turning: false };
	const time = {
		active: false,
		done: false,
		result: { widths: { 25: null, 45: null, 65: null }, turns: 0, seconds: 0, wipeMetres: 0 },
		enter(o = {}) {
			calls.push(`time.enter ${JSON.stringify(o)}`);
			if (refuse) return false;
			clear();
			Object.assign(T, { step: 'before', age: Number.isFinite(o.fromAge) ? o.fromAge : 25, turning: false });
			Object.assign(time, { active: true, done: false, result: { widths: { 25: null, 45: null, 65: null }, turns: 0, seconds: 0, wipeMetres: 0 } });
			return true;
		},
		leave() {
			calls.push('time.leave');
			clear();
			time.active = false;
		},
		skip() {
			calls.push('time.skip');
			if (!time.active) return false;
			if (time.done) return true;
			clear();
			Object.assign(time.result.widths, { 25: 3, 45: 3, 65: 0.75 });
			Object.assign(T, { step: 'done', age: 65, turning: false });
			time.done = true;
			say('time-done', { skipped: true });
			return true;
		},
		status: () => ({ active: time.active, done: time.done, step: T.step, age: T.age, result: JSON.parse(JSON.stringify(time.result)), stub: true }),
	};
	/** The hand at the time wheel and the far section: 'measure' | 'turn' | 'wipe'. */
	function actTime(what) {
		const hand = 'right';
		if (!time.active || time.done) return false;
		const read = (station, mm, text) => say('measured', { action: true, hand, age: T.age, station, mm, text });
		if (what === 'measure' && T.step === 'before') {
			time.result.widths[25] = 3;
			read('A', 3, '3,0');
			T.step = 'turn';
		} else if (what === 'measure' && T.step === 'stop') {
			const mm = T.age >= 65 ? 0.75 : 3;
			time.result.widths[T.age >= 65 ? 65 : 45] = mm;
			read('B', mm, T.age >= 65 ? '0,8' : '3,0');
			T.step = T.age >= 65 ? 'wipe' : 'turn';
		} else if (what === 'turn' && T.step === 'turn' && !T.turning) {
			T.turning = true;
			say('wheel-taken', { action: true, hand, how: 'near' });
			const stopAt = T.age < 45 ? 45 : 65;
			const tick = () => {
				T.age = Math.min(stopAt, T.age + 5);
				time.result.turns = Math.floor((T.age - 25) / 10);
				say('age', { age: T.age });
				if (T.age < stopAt) return later(1, tick);
				T.turning = false;
				T.step = 'stop';
				say('stop', { age: stopAt, hand });
			};
			later(1, tick);
		} else if (what === 'wipe' && T.step === 'wipe') {
			T.step = 'wiping';
			say('wipe-start', { action: true, hand });
			later(0.8, () => {
				time.result.wipeMetres = 0.2;
				T.step = 'done';
				time.done = true;
				say('wipe-done', { action: true, hand });
				say('time-done', { skipped: false });
			});
		} else return false;
		return true;
	}
	// T-012 H7 (`hands.platelets` over src/scenes/hands-platelets.js): the
	// crack 2.5 s after `enter`; a chip let go off the patch is carried on; the
	// third that holds starts the plug, shut 4 s later (the sim's 14 s, short
	// here), the copy's callback 2 s after the shut (6 s), done 1 s later.
	const plates = {
		active: false,
		done: false,
		phase: 'off',
		result: { placed: 0, carried: 0, beforeCrack: 0, joined: 0, presses: 0, seconds: 0, placeSeconds: -1, shutAt: -1, skipped: false },
		enter() {
			calls.push('platelets.enter');
			if (refuse) return false;
			clear();
			Object.assign(plates, { active: true, done: false, phase: 'wait', result: { placed: 0, carried: 0, beforeCrack: 0, joined: 0, presses: 0, seconds: 0, placeSeconds: -1, shutAt: -1, skipped: false } });
			later(2.5, () => {
				plates.phase = 'place';
				say('tear');
			});
			return true;
		},
		leave() {
			calls.push('platelets.leave');
			clear();
			Object.assign(plates, { active: false, phase: 'off' });
		},
		skip() {
			calls.push('platelets.skip');
			if (!plates.active) return false;
			if (plates.done) return true;
			clear();
			Object.assign(plates, { phase: 'done', done: true });
			Object.assign(plates.result, { shutAt: 1, skipped: true });
			say('platelets-done', { skipped: true });
			return true;
		},
		status: () => ({ active: plates.active, done: plates.done, phase: plates.phase, result: { ...plates.result }, stub: true }),
	};
	/** The hand at the platelet tray and the copy: 'stray' (let go off the patch) | 'place' | 'press'. */
	function actPlates(what) {
		const hand = 'right';
		const r = plates.result;
		if (!plates.active) return false;
		if ((what === 'stray' || what === 'place') && plates.phase === 'place') {
			say('platelet-taken', { action: true, hand, how: 'near' });
			if (what === 'stray') {
				r.carried++;
				say('carried-on', { action: true, hand });
				return true;
			}
			r.placed++;
			say('platelet-held', { action: true, hand, n: r.placed });
			if (r.placed < 3) return true;
			plates.phase = 'plug';
			r.placeSeconds = 3;
			say('plug-start');
			later(4, () => {
				plates.phase = 'blocked';
				r.shutAt = 4;
				say('blocked');
				later(2, () => {
					say('callback');
					later(1, () => {
						plates.phase = 'done';
						plates.done = true;
						say('platelets-done', { skipped: false });
					});
				});
			});
		} else if (what === 'press' && (plates.phase === 'blocked' || plates.phase === 'done') && !r.presses) {
			r.presses++;
			say('cannot-open', { action: true, hand });
		} else return false;
		return true;
	}
	return {
		on: true,
		stub: true,
		heart,
		rescue,
		twin,
		white,
		time,
		platelets: plates,
		actWhite,
		actTime,
		actPlates,
		/** The world's drawn hint (J.23 ruling 15), recorded: [what, level, ms]. */
		hints: [],
		hint(what, level) {
			this.hints.push([what, level, performance.now()]);
			if (this.hints.length > 200) this.hints.shift();
			return true;
		},
		onboard() {
			calls.push('onboard');
			pair = true;
			return Promise.resolve(null);
		},
		get onboarded() {
			return onboarded;
		},
		clearOnboard() {
			calls.push('clearOnboard');
			pair = false;
		},
		status: () => ({ on: true, stub: true, onboarded, heart: heart.status(), rescue: rescue.status(), twin: twin.status(), white: white.status(), time: time.status(), platelets: plates.status() }),
		actRescue,
		actTwin,
		/** The driver's "hand". Each act only when the surface is in the state for it. */
		act(what) {
			if (what === 'onboard' && pair && !onboarded) {
				onboarded = true;
				say('onboard-done', { hand: 'right', action: true });
			} else if (what === 'take' && heart.active && !heart.held) {
				heart.held = 'right';
				heart.taken = true;
				say('heart-taken', { hand: 'right', how: 'pull', action: true });
			} else if (what === 'shut' && heart.held && !heart.shutNow) {
				heart.shutNow = true;
				heart.shut = true;
				say('artery-shut', { action: true });
				later(fallS, () => {
					if (!heart.shutNow) return;
					heart.fell = true;
					say('motion-fell');
					later(floorS, () => {
						if (!heart.shutNow) return;
						heart.floored = true;
						say('motion-floor');
					});
				});
			} else if (what === 'open' && heart.shutNow) {
				heart.shutNow = false;
				heart.released = true;
				heart.done = true;
				say('artery-open', { auto: false, action: true });
				if (heart.fell) later(backS, () => say('motion-returning'));
			} else return false;
			return true;
		},
		report: () => ({ calls: calls.slice(), said: said.slice(), onboarded, heart: heart.status(), rescue: rescue.status(), twin: twin.status(), white: white.status(), time: time.status(), platelets: plates.status() }),
	};
}
/** Route V steps that run a scene-0 step's script (src/scenes/u02-lesson.js). */
const STEP_ALIAS = { 'V0-01': 'S0-01', 'V0-02': 'S0-03', 'W0-01': 'S0-01', 'W0-02': 'S0-03' };
/** Scene 4: the catheter button's hold per mode (ms; UI-67 <= 5 s of
 *  holding: the controls end each hold themselves). */
const CATHETER_HOLD_MS = { advance: 5300, inflate: 5600, stent: 4600 };
/** Route V3.1: one hold on the lever (a stretch is <= 5 s of holding). */
const LEVER_HOLD_MS = 5600;
const CATHETER_ID = 'Cockpit_CatheterButton';
const SCREEN_ID = 'Device_AngioScreen';
/** World / slot targets per step, when the panel offers no button. */
const WORLD = {
	'S0-04': { target: 'heart-LAD' },
	'S0-06': { target: 'dial' },
	'S1-01': { target: 'timedial' },
	'S1-02': { scan: 'red' },
	'S1-03': { scan: 'platelet' },
	'S1-04': { scan: 'white' },
	'S1-05': { target: 'Cockpit_StainButton' },
	'S1-06': { target: 'Cockpit_ShowPlatelets' },
	'S1-07': { target: 'Cockpit_DensityLever', holdMs: DENSITY_HOLD_MS },
	'S1-08': { target: 'Cockpit_TracerButton' },
	// Preview: the marked wall, the age / replay / clock dials, and the aim
	// cone over the world points of world2 / world3 (`points`).
	'S2-01': { target: 'wall-zone' },
	'S2-03': { target: 'agedial' },
	'S2-04': { points: 'world2' },
	'S2-05': { target: 'agedial' },
	'S2-06': { target: 'agedial' },
	'S2-09': { target: 'Cockpit_TracerButton2' },
	'S3-03': { points: 'world3', target: 'replaydial' },
	'S3-04': { points: 'world3', target: 'replaydial' },
	'S3-05': { target: 'replaydial' },
	'S3-06': { target: 'clockdial' },
	// Update 01 (`preview=1&u01=1`, T-007 B2): the room's targets; the
	// first usable target of `targets` is pressed (S0-07: the stairs
	// target is dimmed until P0h, so the supply target goes first).
	'S0-09': { target: 'Model_Cutaway_Station_1' },
	'S2-11': { targets: ['agedial', 'Model_Cutaway_Station_2'] },
	'S3-11': { target: 'Model_Heart_Patient' },
	'S3-12': { target: 'timedial-s312' },
	'S4-06': { target: 'Model_Heart_Patient' },
	'S4-10': { target: 'UI_Heart_CrossCut' },
	// Update 02 (route V): the body room's level targets, the cutaway's
	// dials, the stairs and balloon buttons (src/scenes/u02-world.js, u02-lesson.js).
	'V1-01': { target: 'Body_Artery_Exit' },
	'V2-01': { target: 'Body_Heart' },
	'V2-02': { targets: ['Model_Heart_LAD', 'Body_Heart'] },
	'V4-02': { target: 'agedial' },
	'V4-03': { target: 'agedial' },
	'V4-04': { target: 'agedial' },
	'V4-05': { target: 'agedial' },
	'V4-06': { target: 'UI_Heart_Stairs' },
	'V5-04': { target: 'replaydial' },
	'V5-05': { target: 'Model_Heart_Patient_L2' },
	'V6-01': { target: 'Cockpit_BalloonButton', holdMs: 3600 },
	'V6-02': { target: 'Cockpit_BalloonButton', holdMs: 3600 },
	// Route V3.1: the level targets and rings of the body room, the hold
	// lever (each stretch <= 5 s held; the lever ends the hold at its stop).
	'W1-01': { target: 'Body_Heart' },
	'W2-01': { target: 'Model_Heart_LAD' },
	// Route V4: step 1 the lining patch, step 2 the close-up's hold, step 3
	// the white cell (its proxy; a press while it rolls waits for its stop)
	// then the hold to 35, step 4 the holds to 45 / 65.
	'W4-01': { target: 'Closeup_Lining_Site' },
	'W4-02': { target: 'Cockpit_HoldLever', holdMs: LEVER_HOLD_MS },
	'W4-03': { targets: ['Cell_White_Closeup', 'Cockpit_HoldLever'], hold: { Cockpit_HoldLever: LEVER_HOLD_MS } },
	'W4-04': { target: 'Cockpit_HoldLever', holdMs: LEVER_HOLD_MS },
	'W5-01': { target: 'Cockpit_HoldLever', holdMs: LEVER_HOLD_MS },
	'W6-01': { targets: ['Section_Heart', 'Model_Heart_Patient_L2'] },
	'W7-01': { targets: ['Model_Heart_LAD', 'Cockpit_HoldLever'], hold: { Cockpit_HoldLever: LEVER_HOLD_MS } },
	// Route V5: H8-01 from L2 enters the section by the same ring.
	'H8-01': { target: 'Model_Heart_LAD' },
	'W8-01': { targets: ['Section_Heart', 'Body_Return'] },
};
/** Update 01 world targets that replace a T-006 entry of WORLD. */
const WORLD_U01 = {
	'S0-04': { targets: ['heart-LAD-healthy', 'heart-LAD-patient'] },
	'S0-07': { targets: ['UI_Heart_Stairs', 'UI_Heart_Supply'] },
};
const SCAN_ID = { world2: 'scan2', world3: 'scan3' };
/** The «Бодит цус» stand (src/core/true-blood-stand.js) and the pages of S0-09 that the driver presses it on. */
const TRUE_BLOOD_ID = 'Model_TrueBlood';
const S009_CAP3 = lines('S0-09.cap.3')[0];
const S009_CAP2 = lines('S0-09.cap.2')[0];

const round1 = (n) => Math.round(n * 10) / 10;

function makeFrames(frameHooks) {
	const waiting = [];
	frameHooks.push(() => {
		for (let i = waiting.length - 1; i >= 0; i--) {
			if (--waiting[i].left <= 0) {
				waiting[i].resolve();
				waiting.splice(i, 1);
			}
		}
	});
	return (n = 1) => new Promise((resolve) => waiting.push({ left: Math.max(1, n | 0), resolve }));
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The lesson's budget states, reached by its own skip path. */
function makePerfStates(globals, frames) {
	const { lesson } = globals;
	const { stage, engine } = lesson;
	async function until(stepId, pageReady = () => true, maxTries = 400) {
		if (!lesson.started) {
			if (globals.launch) globals.launch.panel.mesh.visible = false;
			lesson.start();
		}
		for (let i = 0; i < maxTries; i++) {
			await frames(2);
			const cur = engine.current;
			if (cur && cur.step === stepId && stage.shown && pageReady()) return true;
			if (isWorldFadeRunning()) continue;
			const shown = stage.shown;
			const ids = shown ? buttonsOf(stage, shown.kind) : [];
			for (const k of ['next', 'save', 'fit-go-on']) {
				if (ids.includes(k)) {
					stage.emit({ type: 'press', id: k, action: true });
					break;
				}
			}
			if (cur && cur.step !== stepId && !ids.some((k) => ['next', 'save', 'fit-go-on'].includes(k))) stage.emit({ type: 'skip', action: true });
			await sleep(120);
		}
		return false;
	}
	const states = {
		S0: () => until('S0-04', () => stage.shown.kind === 'caption'),
		'S1-work': () => until('S1-02'),
		'S1-density': async () => {
			if (!(await until('S1-07'))) return false;
			stage.emit({ type: 'hold-start' });
			await frames(10);
			return true;
		},
		'S1-calm': async () => {
			if (!(await until('S1-02'))) return false;
			requestCalm('press');
			await frames(30);
			return getSessionState().calm;
		},
	};
	if (!lesson.preview) return states;
	// Preview (`preview=1`): the budget states of Scenes 2-3 (render
	// engineer's ids), reached by the same skip path; a dial run is
	// started through the dial target's own press handler.
	const pressDial = async (id) => {
		const t = stage.interactions.targets.find((x) => x.id === id);
		if (!t) return false;
		for (let i = 0; i < 200 && !(t.enabled === undefined || (typeof t.enabled === 'function' ? t.enabled() : t.enabled)); i++) await frames(2);
		t.onPress({ kind: 'mouse', hand: 'mouse', controller: null });
		await frames(20);
		return true;
	};
	const calmAt = async (stepId) => {
		if (!(await until(stepId))) return false;
		requestCalm('press');
		await frames(30);
		return getSessionState().calm;
	};
	Object.assign(states, {
		'S2-flow': () => until('S2-01'),
		'S2-cut': async () => {
			if (!(await until('S2-05'))) return false;
			await frames(120);
			return true;
		},
		// The age run lasts 6 s (AGE_RUN_SECONDS[0]): the measuring window
		// is held inside it (QA m-19; src/dev/scene-budget.js clamps it).
		'S2-lapse': async () => {
			if (!(await until('S2-03', () => stage.shown.kind === 'caption'))) return false;
			if (!(await pressDial('agedial'))) return false;
			return { ok: true, window: { settle: 0.3, secs: 4.5 }, note: 'inside the 6 s age run' };
		},
		'S2-calm': () => calmAt('S2-01'),
		'S3-pre': () => until('S3-03'),
		'S3-replay': async () => {
			if (!(await until('S3-05'))) return false;
			return pressDial('replaydial');
		},
		'S3-calm': () => calmAt('S3-03'),
		// D.5 rows S4 / S5 (QA m-13): the treatment room with the wire and
		// the balloon in place (S4-05), and the debrief (S5-01).
		S4: async () => {
			if (!(await until('S4-05'))) return false;
			await frames(60);
			return true;
		},
		// S5 lies about 45 skipped steps and two pauses away: 400 tries ran
		// out in S4 (perf.sh allows about 60 s to reach a state).
		S5: async () => {
			if (!(await until('S5-01', () => true, 1000))) return false;
			await frames(60);
			return true;
		},
	});
	if (lesson.u01room) {
		// Update 01 replaces rows (PERF_BUDGET D.6): S0 by R-room (the room is Scene 0), the
		// retired S2-05 / S5-01 have no state, Scene 4 is the cutaway in the room (M-stent).
		delete states.S0;
		delete states['S2-cut'];
		delete states.S4;
		delete states.S5;
		Object.assign(states, makeU01PerfStates(globals, frames, until));
	}
	return states;
}

/**
 * Update 01 (`preview=1&u01=1`; qa-verifier, T-007 Wave C): the D.6 states
 * of PERF_BUDGET (render review U01 section 8 item 1) and one transition
 * window. Each is reached by the lesson's own skip path to a room step,
 * then set by the room's own parts (src/scenes/u01-room.js `parts`), not
 * by a student's press: what is measured is the drawn state, not the way
 * there. `T-room-S1-room` measures across real world fades: the lesson
 * goes from S0-09 (room) through S0-06's dial fades into Scene 1, then one
 * transit fade brings the room back (`backToModel`), all inside the window.
 */
function makeU01PerfStates(globals, frames, until) {
	const R = globals.lesson.u01room;
	const P = R.parts;
	const hold = async (n = 90) => {
		await frames(n);
		return true;
	};
	return {
		// The S0 row is replaced by R-room (PERF_BUDGET D.6): the hearts at
		// rest and the cutaway today with its cells, lens closed.
		'R-room': async () => (await until('S0-07')) && hold(),
		'R-effort': async () => {
			if (!(await until('S0-07'))) return false;
			P.hearts.armPad(true, { stairs: true });
			P.hearts.pressStairs();
			await Promise.race([P.hearts.stairs(), frames(900)]);
			return hold(30);
		},
		// State (d): the scar, the stipple overlay standing.
		'R-scar': async () => {
			if (!(await until('S0-07'))) return false;
			P.hearts.setState('patient', 'd');
			return hold(300);
		},
		'R-true': async () => {
			if (!(await until('S0-09'))) return false;
			P.cutaway.setState('today');
			P.cutaway.setTrueBlood(true);
			return hold();
		},
		// The lens open at the throat (D.6: "the lens open at the throat is
		// measured as R-lens").
		'R-lens': async () => {
			if (!(await until('S0-09'))) return false;
			P.cutaway.setState('today');
			P.magnifier.open('throat');
			await hold(60);
			return P.magnifier.isOpen;
		},
		'M-narrow': async () => {
			if (!(await until('S0-09'))) return false;
			P.cutaway.setState('today');
			return hold();
		},
		'M-clot-lens': async () => {
			if (!(await until('S0-09'))) return false;
			P.cutaway.setState('redClot');
			P.magnifier.open('clot');
			await hold(60);
			return P.magnifier.isOpen;
		},
		// Scene 4 in the lesson: S4-05 (the cutaway with the wire and the balloon / stent of the step).
		'M-stent': async () => {
			if (!(await until('S4-05', () => true, 1000))) return false;
			return hold();
		},
		'R5-build': async () => {
			if (!(await until('S0-09'))) return false;
			await P.room.toBench();
			return hold();
		},
		'R-calm': async () => {
			if (!(await until('S0-07'))) return false;
			requestCalm('press');
			await frames(30);
			return getSessionState().calm;
		},
		'T-room-S1-room': async () => {
			if (!(await until('S0-09'))) return false;
			await frames(30);
			(async () => {
				if (!(await until('S1-02', () => true, 600))) return;
				await frames(60);
				await P.room.backToModel('S2-11', { model: 'today', onSwap: () => (globals.lesson.world1.root.visible = false) });
			})();
			return { ok: true, window: { settle: 0.1, secs: 20 }, note: 'room (S0-09) -> S0-06 dial fades -> Scene 1 (S1-02) -> one transit fade -> room, all inside the window' };
		},
	};
}

function buttonsOf(stage, kind) {
	const h = kind === 'calm' ? stage.calmPanel : stage.handles[kind];
	if (!h || !h.mesh.visible) return [];
	return h.panel.buttons.map((b) => b.id);
}

/**
 * @param {object} globals
 * @param {Array<(delta: number) => void>} frameHooks
 * @param {{ params: object }} options
 */
export function startDevScene(globals, frameHooks, options) {
	const { lesson, renderer, player } = globals;
	const q = (options.params && options.params.query) || {};
	const frames = makeFrames(frameHooks);
	if (!lesson) {
		return {
			ready: Promise.resolve(false),
			report: () => ({ name: 'play', error: 'no lesson on this page (src/index.js lessonOn)' }),
		};
	}
	if (options.params.dev === 'budget') {
		return { ready: Promise.resolve(true), perfStates: makePerfStates(globals, frames), report: () => ({ name: 'play', mode: 'perf' }) };
	}

	const hand = q.hand === 'left' ? 'left' : 'right';
	const limitS = Number.isFinite(Number(q.limit)) && Number(q.limit) > 0 ? Number(q.limit) : 480;
	const stopAt = q.stop || null;
	const stopPage = Number.isFinite(Number(q.page)) ? Number(q.page) : 1;
	const holdStop = !!q.holdstop && q.holdstop !== '0';
	const skips = new Set(String(q.skips || '').split(/[,:]/).filter(Boolean));
	const skipped = new Set();
	const agains = new Set(String(q.again || '').split(/[,:]/).filter(Boolean));
	const wantSettings = String(q.settings || '').split(/[,:]/).filter((x) => /^(ride|tap|sound)$/.test(x));
	const dwellMs = Number.isFinite(Number(q.dwell)) && Number(q.dwell) > 0 ? Number(q.dwell) * 1000 : 0;
	const contentIds = new WeakMap();
	let nextContentId = 1;
	const idOfContent = (c) => {
		if (!c || typeof c !== 'object') return 0;
		if (!contentIds.has(c)) contentIds.set(c, nextContentId++);
		return contentIds.get(c);
	};
	const driver = {
		dwellKey: '',
		dwellAt: 0,
		againDone: new Set(),
		settingsDone: false, s207: false, goInTried: false, diverted: false, calmAsked: false, s501: 0, wrongTried: {}, sortWrong: false, quizWrong: {}, v4: { sort: [], quiz: [], habit: null, compare: 0 } };
	const { stage, engine, world1 } = lesson;
	// `handstub=1|early` (route V5, `hands=1`): the stand-in hands surface,
	// in place before the lesson reaches its first hand beat; `hs=` varies
	// its student (file comment).
	const HS = new Set(String(q.hs || '').split(/[,:]/).filter(Boolean));
	if (q.handstub === 'early') HS.add('early');
	let handStub = null;
	if (q.handstub && q.handstub !== '0' && lesson.u02) {
		handStub = makeHandsStub(stage, { refuse: HS.has('refuse') });
		lesson.u02.world.hands = handStub;
	}
	// Route V5 hand beats: every page of a hand step as it came - lesson
	// seconds, the row (a template with its filled line), and 0.3 s later the
	// strip's note (report `u02.hands.trace`).
	const handTrace = [];
	if (lesson.u02) {
		// D-062: the hands-on rows (src/lesson/strings-hands.js) register only when the lazy chunk
		// `hands` has loaded, so the ids are read at the first page of a hand step, never before.
		let rowIds = null;
		let noteIds = null;
		const traceIds = () => {
			if (!rowIds) {
				rowIds = Object.keys(META)
					.filter((k) => /^(HAND|RESC|TWIN|WCEL|TIME|PLAT)\.(cap|pan|fbr|fig|tmpl|btn|h1)\./.test(k))
					.concat(['HAB.card.1', 'HAB.card.2', 'HAB.card.3', 'RISK.card.9', 'RISK.card.10', 'RISK.fbw.4', 'S5-05.pan.1', 'NOTE.note.33', 'V5-91.pan.1']);
				noteIds = Object.keys(META).filter((k) => META[k].kind === 'note');
			}
			return rowIds;
		};
		stage.onShow(() => {
			const cur = engine.current;
			const sh = stage.shown;
			if (!cur || !sh || !HANDS_STEPS.has(cur.step)) return;
			const l = sh.content.lines || sh.content.body || [];
			const id = traceIds().find((k) => firstOf(k) === l[0]) || l[0] || '-';
			const rec = { step: cur.step, t: round1(engine.state().lessonActive), row: META[id] && META[id].placeholders ? `${id} «${l[l.length - 1]}»` : id, buttons: [], note: null };
			handTrace.push(rec);
			// (The page's buttons and the strip's note as they stand a moment later.)
			setTimeout(() => {
				if (stage.shown !== sh) return;
				rec.buttons = buttonsOf(stage, sh.kind);
				const n = stage.stripContent ? stage.stripContent.note : null;
				rec.note = n ? noteIds.find((k) => STRINGS[k] === n) || n : null;
			}, 300);
		});
	}
	// Route V side card (D-043): lines that took >= 3 rows, pages drawn at
	// the 1.4-degree size or not fitting, collected per page (for bio).
	const side = { long: new Map(), compact: new Set(), overflow: new Set() };
	if (stage.sideCard)
		stage.onShow(() => {
			setTimeout(() => {
				const sc = stage.sideCard;
				if (!sc.mesh.visible) return;
				const r = sc.report();
				const cur = engine.current;
				const at = cur ? cur.step : '-';
				for (const l of r.long) side.long.set(`${at} ${l.id}`, `${l.rows} rows: ${l.text}`);
				if (r.compact) side.compact.add(`${at} ${(r.fit[0] || {}).text || ''}`);
				for (const o of r.overflow) side.overflow.add(`${at} ${o}`);
			}, 600);
		});
	const interactions = stage.interactions;
	const result = {
		name: 'play',
		hand,
		route: lesson.route,
		ok: false,
		phase: 'start',
		errors: [],
		stuck: [],
		presses: 0,
		wrongScans: 0,
		steps: [],
		scenes: {},
		ended: false,
		wallS: 0,
		diag: [],
		census: {},
		reAimed: [],
	};
	const t0 = performance.now();
	const fail = (msg) => {
		result.errors.push(msg);
	};

	// ── Aim and press ───────────────────────────────────────────────────
	const local = new THREE.Vector3();
	const alt1 = new THREE.Vector3();
	const alt2 = new THREE.Vector3();
	const LIFT = new THREE.Vector3(0, 0.3, 0);
	const SIDE_R = new THREE.Vector3(0.25, 0.15, 0);
	const SIDE_L = new THREE.Vector3(-0.25, 0.15, 0);
	const from = new THREE.Vector3(hand === 'left' ? -0.2 : 0.2, 1.0, -0.3);
	// Scanning from the same arm at 1.0 m: the ray to a cell straight ahead
	// crosses the caption, which no longer stops a scan (src/core UI-63).
	const scanFrom = from;
	const up = new THREE.Vector3(0, 1, 0);
	const m = new THREE.Matrix4();
	const quat = new THREE.Quaternion();

	function device() {
		return window.xrdevice && window.xrdevice.controllers[hand];
	}
	function pointer() {
		return (
			interactions.pointers.find((p) => {
				const s = p.controller.userData.xrInputSource;
				return s && s.handedness === hand;
			}) || null
		);
	}
	function aimAt(world, origin = from) {
		const d = device();
		local.copy(world);
		player.updateMatrixWorld(true);
		player.worldToLocal(local);
		m.lookAt(origin, local, up);
		quat.setFromRotationMatrix(m);
		d.position.set(origin.x, origin.y, origin.z);
		d.quaternion.set(quat.x, quat.y, quat.z, quat.w);
	}

	/**
	 * Aims at `getPoint()` every frame until `hovered()` holds, then a
	 * trigger press (down, 3 frames or `holdMs`, up).
	 */
	async function press(getPoint, hovered, { holdMs = 0, label = '', origin = from, release = true } = {}) {
		const d = device();
		if (!d) return { ok: false, why: 'no emulated controller' };
		let on = false;
		// A student whose ray to a far target crosses the control bar (it sits lower
		// in the view at a standing eye height, e.g. eye=1.35: "S2-01 wall-zone never
		// hovered" with the ray on "Skip step") lifts or moves the hand: the same aim
		// from a raised, then a side-shifted controller (T-007 recheck). The first
		// origin is the old one, so a run that hovered before is unchanged.
		const origins = [origin, alt1.copy(origin).add(LIFT), alt2.copy(origin).add(hand === 'left' ? SIDE_L : SIDE_R)];
		let usedOrigin = origin;
		for (const o of origins) {
			for (let i = 0; i < HOVER_FRAMES; i++) {
				const p = getPoint();
				if (!p) return { ok: false, why: `${label}: no point` };
				aimAt(p, o);
				await frames(1);
				if (hovered()) {
					on = true;
					break;
				}
			}
			if (on) {
				usedOrigin = o;
				if (o !== origin) result.reAimed.push({ label, origin: o.toArray().map(round1) });
				break;
			}
			// Only a ray stopped by the UI shell (bar, panel) is worth a second aim.
			const pp = pointer();
			if (!pp || !(pp.hover || pp.hoverPanel)) break;
		}
		origin = usedOrigin;
		if (!on) {
			const p = pointer();
			const c = world1.candidate;
			const pt = getPoint();
			result.diag.push({
				label,
				hover: p && p.hover ? p.hover.id : null,
				panel: p && p.hoverPanel ? p.hoverPanel.panel.mesh.name : null,
				hitDist: p ? round1(p.hitDist) : null,
				candidate: c ? { kind: c.kind, dist: round1(c.dist) } : null,
				point: pt ? pt.toArray().map(round1) : null,
			});
			return { ok: false, why: `${label}: never hovered` };
		}
		d.updateButtonValue('trigger', 1);
		if (holdMs) {
			const s = performance.now();
			while (performance.now() - s < holdMs) {
				const p = getPoint();
				if (p) aimAt(p, origin);
				await frames(1);
			}
		} else await frames(3);
		if (!release) {
			result.presses++;
			return { ok: true, held: true };
		}
		const p = getPoint();
		if (p) aimAt(p, origin);
		d.updateButtonValue('trigger', 0);
		await frames(4);
		result.presses++;
		return { ok: true };
	}

	function targetById(id) {
		// Route V registers one id per level (`Model_Heart_LAD` at L1 and
		// L2): the shown, usable one first.
		const all = interactions.targets.filter((t) => t.id === id);
		if (all.length < 2) return all[0] || null;
		const shown = (t) => {
			for (let o = t.mesh; o; o = o.parent) if (!o.visible) return false;
			return true;
		};
		return all.find((t) => shown(t) && interactions._usableNow(t)) || all.find(shown) || all[0];
	}
	function targetPoint(t) {
		return t.mesh.localToWorld(t.rect ? new THREE.Vector3(t.rect.x, t.rect.y, 0) : new THREE.Vector3());
	}
	function pressTarget(id, opts = {}) {
		const t = targetById(id);
		if (!t) return Promise.resolve({ ok: false, why: `${id}: no target` });
		return press(
			() => targetPoint(t),
			() => {
				const p = pointer();
				return !!p && p.hover === t && interactions._usableNow(t);
			},
			{ ...opts, label: id },
		);
	}
	function pressButton(kind, id) {
		const h = kind === 'calm' ? stage.calmPanel : kind === 'menu' ? stage.menuPanel : stage.handles[kind];
		return press(
			() => stage.targetPoint(id),
			() => {
				const p = pointer();
				return !!p && p.hoverPanel === h && p.hoverPanelId === id && !h.panel.disabled;
			},
			{ label: `${kind}:${id}` },
		);
	}

	const org = new THREE.Vector3();
	const dirv = new THREE.Vector3();
	const DEG = Math.PI / 180;
	const onScan = (p) => !!p && !!p.scan && p.scan.id === 'scan';
	/**
	 * A cell of `kind` that the aim cone offers from the raised controller:
	 * the cell the lesson's hint would ring first, else the cells of the
	 * kind one by one, nearest to straight ahead first (as a student turns
	 * to look for one).
	 */
	function findScannable(kind) {
		player.updateMatrixWorld(true);
		player.localToWorld(org.copy(scanFrom));
		const offered = (c) => {
			world1.positionOf(c, dirv);
			const dist = dirv.distanceTo(org);
			if (dist < 0.8 || dist > 9.5) return null;
			dirv.sub(org).normalize();
			const got = world1.scanCandidate(org, dirv);
			return got && got.kind === kind && got.group === c.group && got.index === c.index ? got : null;
		};
		const first = kind === 'white' && q.white !== 'any' ? world1.findCell(kind, ['neutrophil', 'monocyte']) : world1.findCell(kind);
		if (first && offered(first)) return first;
		const list = [];
		for (const g of world1.pop.groups) {
			if (g.kind !== kind) continue;
			for (let i = 0; i < g.count && list.length < 400; i++) {
				const c = { group: g, index: i, kind, level: g.level };
				world1.positionOf(c, dirv);
				list.push({ c, yaw: Math.abs(Math.atan2(dirv.x, -dirv.z)) });
			}
		}
		// White cells: an "eater" (neutrophil, monocyte) first, so that the
		// DEEPEN step S1-05 is played too (white=any: the nearest of all).
		const eater = (c) => (kind === 'white' && q.white !== 'any' && !['neutrophil', 'monocyte'].includes(c.level) ? 1000 : 0);
		list.sort((x, y) => x.yaw + eater(x.c) - (y.yaw + eater(y.c)));
		for (const { c } of list) if (offered(c)) return c;
		return null;
	}

	/** Where the cells of `kind` are (diagnosis of a scan that cannot start). */
	function census(kind) {
		const out = { groups: 0, count: 0, near: [] };
		for (const g of world1.pop.groups) {
			if (g.kind !== kind) continue;
			out.groups++;
			out.count += g.count;
			for (let i = 0; i < g.count; i++) {
				const v = world1.positionOf({ group: g, index: i }, new THREE.Vector3());
				const dy = v.y - 1.2;
				out.near.push({
					level: g.level,
					pos: v.toArray().map(round1),
					dist: round1(Math.hypot(v.x, dy, v.z)),
					yaw: round1(Math.atan2(v.x, -v.z) / DEG),
					elev: round1(Math.atan2(dy, Math.hypot(v.x, v.z)) / DEG),
				});
			}
		}
		const probe = world1.findCell(kind);
		out.findCell = probe ? round1(probe.dist) : null;
		return out;
	}

	/** Scans one cell of `kind`: aim at it, press when the cone offers it. */
	const cellPos = new THREE.Vector3();
	async function scan(kind) {
		const cell = findScannable(kind);
		if (!cell) {
			if (!result.census[kind]) result.census[kind] = census(kind);
			return { ok: false, wait: true, why: `scan ${kind}: no cell in reach` };
		}
		return press(
			() => world1.positionOf(cell, cellPos),
			() => {
				const p = pointer();
				const c = world1.candidate;
				return onScan(p) && !!c && c.kind === kind;
			},
			{ label: `scan:${kind}`, origin: scanFrom },
		);
	}

	/** Scans a world point of the preview worlds (point-scan.js). */
	async function scanPoint(which, pt) {
		const wd = lesson.preview[which];
		const id = SCAN_ID[which];
		return press(
			() => pt.pos,
			() => {
				const p = pointer();
				const c = wd.scan.candidate;
				return !!p && !!p.scan && p.scan.id === id && !!c && c.index === pt.index;
			},
			{ label: `${id}:${pt.kind}`, origin: scanFrom },
		);
	}

	// ── Session ─────────────────────────────────────────────────────────
	async function enterXR() {
		const start = performance.now();
		let button = null;
		while (performance.now() - start < XR_ENTER_MS) {
			button = document.getElementById('VRButton');
			if (button && button.dataset.state === 'enter') break;
			await sleep(50);
		}
		if (!button || button.dataset.state !== 'enter') throw new Error('session button not ready');
		button.click();
		while (!renderer.xr.isPresenting && performance.now() - start < XR_ENTER_MS) await sleep(50);
		if (!renderer.xr.isPresenting) throw new Error('session did not start');
		// Controllers tracked, the seat placed, the veil open.
		while (performance.now() - start < XR_ENTER_MS * 2) {
			await frames(2);
			const pl = getPlacement();
			if (pointer() && pointer().active && pl.placed && pl.phase === 'idle' && veilAmount() === 0) return;
		}
		throw new Error('controllers / placement not ready');
	}

	async function launch() {
		const l = globals.launch;
		const b = l.panel.buttons.find((x) => x.id === 'start');
		const pt = () => {
			const u = (b.x + b.w / 2) / l.panel.canvasW;
			const v = 1 - (b.y + b.h / 2) / l.panel.canvasH;
			const { width, height } = l.panel.mesh.geometry.parameters;
			return l.panel.mesh.localToWorld(new THREE.Vector3((u - 0.5) * width, (v - 0.5) * height, 0));
		};
		const r = await press(
			pt,
			() => {
				const p = pointer();
				return !!p && p.hoverPanelId === 'start';
			},
			{ label: 'launch' },
		);
		if (!r.ok || !l.isLaunched()) throw new Error(`launch press failed: ${r.why || 'not launched'}`);
		for (let i = 0; i < 600 && !engine.current; i++) await frames(1);
		if (!engine.current) throw new Error('the lesson did not start after the launch');
	}

	// ── One decision ────────────────────────────────────────────────────
	function snapshot() {
		const cur = engine.current;
		const shown = stage.shown;
		return [
			cur ? cur.step : '-',
			cur ? cur.record.pages : 0,
			cur ? cur.record.actions : 0,
			shown ? shown.kind : '-',
			getSessionState().mode,
			engine.records.length,
		].join('|');
	}
	let lastContent = null;
	function changed(before) {
		const shown = stage.shown;
		const c = shown ? shown.content : null;
		if (c !== lastContent) {
			lastContent = c;
			return true;
		}
		return snapshot() !== before;
	}

	/** Returns a promise of a press result, or null to wait. */
	function decide() {
		const cur = engine.current;
		const s = getSessionState();
		if (s.mode === 'calm') {
			// `divert=1`: Scene 3's calm panel "as a diagram" (UI-24) once.
			if (q.divert && !driver.diverted && stage.calmPanel.mesh.visible && buttonsOf(stage, 'calm').includes('calm-diagram')) {
				driver.diverted = true;
				return pressButton('calm', 'calm-diagram');
			}
			if (stage.calmPanel.mesh.visible && buttonsOf(stage, 'calm').includes('calm-continue')) return pressButton('calm', 'calm-continue');
			return null;
		}
		// A calm pause (UI-25): "continue" once it has appeared.
		if (s.mode === 'pause') {
			const ids = buttonsOf(stage, 'calm');
			if (stage.calmPanel.panel.disabled) return null;
			for (const k of ['pause-next', 'calm-continue']) if (ids.includes(k)) return pressButton('calm', k);
			return null;
		}
		if (s.mode !== 'running') return null;
		if (!cur || isWorldFadeRunning()) return null;
		const step = STEP_ALIAS[cur.step] || cur.step;
		const vstep = cur.step;
		const shown = stage.shown;
		const ids = shown ? buttonsOf(stage, shown.kind) : [];
		if (shown && stage.handles[shown.kind].panel.disabled) return null;
		// A dimmed button (S3-05's "next" during the red stage and its quiet)
		// is not pressed: a student waits for it to light.
		const dimmed = shown && shown.content.button && shown.content.button.dimmed ? shown.content.button.id : null;
		// S5-04: "finish" on the log page (the further pages are optional;
		// `s5more=1` reads them all).
		if (step === 'S5-04' && ids.includes('finish') && !q.s5more) return pressButton(shown.kind, 'finish');
		// Update 01, S0-09 (SCENES U.15): «Бодит цус» "on" while S0-09.cap.3 names it (the page
		// completes by that press and shows S0-09.fbr.1), then "off" once on S0-09.cap.2.
		if (lesson.u01room && step === 'S0-09' && q.tb !== '0' && shown && shown.content.lines && usableNow(TRUE_BLOOD_ID)) {
			const line = shown.content.lines[0];
			const on = lesson.u01room.parts.cutaway.trueBlood;
			if (line === S009_CAP3 && !driver.tbOn && !on) {
				driver.tbOn = true;
				return pressTarget(TRUE_BLOOD_ID);
			}
			if (line === S009_CAP2 && driver.tbOn && !driver.tbOff && on && q.tb !== 'on') {
				driver.tbOff = true;
				return pressTarget(TRUE_BLOOD_ID);
			}
		}
		// Route V4's END pages (W9 sort, W11 quiz; src/ui/v4-panels.js).
		if (lesson.u02 && shown && shown.kind === 'end') return v4EndJob(shown.content, ids);
		if (lesson.u02 && vstep === 'W10-01' && shown && shown.kind === 'cards') {
			const id = `habit-${Number(q.habit) >= 1 && Number(q.habit) <= 4 ? Number(q.habit) : 1}`;
			if (ids.includes(id)) {
				driver.v4.habit = id;
				return pressButton(shown.kind, id);
			}
		}
		if (lesson.u02 && vstep === 'W4-04' && ids.includes('compare')) driver.v4.compare++;
		// Route V5, H8-01's offer page: «Дахин» (the replay) once; `hs=noreplay`: «Дараах».
		if (handStub && vstep === 'H8-01' && ids.includes('h8-again') && !HS.has('noreplay') && !driver.h8Replay) {
			driver.h8Replay = true;
			return pressButton(shown.kind, 'h8-again');
		}
		for (const k of ['next', 'save', 'fit-go-on']) if (ids.includes(k) && k !== dimmed) return pressButton(shown.kind, k);
		if (dimmed) return null;
		if (step === 'S0-01' && shown && shown.content.testLine) {
			const n = /\d+/.exec(shown.content.testLine);
			if (n && ids.includes(`fit-${n[0]}`)) return pressButton(shown.kind, `fit-${n[0]}`);
		}
		if (step === 'S0-02') {
			const id = hand === 'left' ? 'hand-left' : 'hand-right';
			if (ids.includes(id)) return pressButton(shown.kind, id);
		}
		if (step === 'S1-05') {
			const want = lesson.log.data.scannedWhite === 'monocyte' ? 'nuc-2' : 'nuc-1';
			if (ids.includes(want)) return pressButton(shown.kind, want);
		}
		if (q.divert && !driver.diverted && !driver.calmAsked && step === 'S3-03' && cur.record.pages >= 1) {
			driver.calmAsked = true;
			return pressTarget('calm');
		}
		if ((step === 'S2-07' || step === 'S5-03') && ids.includes('run-path')) {
			// Switch one card first, then "run to today".
			if (!driver.s207) {
				driver.s207 = true;
				return pressButton(shown.kind, 'risk-1');
			}
			return pressButton(shown.kind, 'run-path');
		}
		if (step === 'S2-04' && ids.includes('go-in')) {
			// "Go in" by aiming at the stuck cell itself (else the button).
			const pts = lesson.preview.world2.scanPoints();
			if (pts.length && !driver.goInTried) {
				driver.goInTried = true;
				return scanPoint('world2', pts[0]);
			}
			return pressButton(shown.kind, 'go-in');
		}
		if (step === 'S5-01' && shown && shown.kind === 'cards') {
			// The story order: the first card of the story not yet tapped.
			const order = ['story-1', 'story-2', 'story-3', 'story-4'];
			const k = driver.s501 || 0;
			if (ids.includes(order[k])) {
				driver.s501 = (k + 1) % 4;
				return pressButton(shown.kind, order[k]);
			}
		}
		const choice = RIDE_STEPS.has(vstep) ? (CHOICE[vstep] || []).map((x) => (x === 'ride-go' && q.ridewin ? 'ride-window' : x)) : CHOICE[vstep] || CHOICE[step] || [];
		for (const id of choice) if (ids.includes(id)) return pressButton(shown.kind, id);
		const sc4 = lesson.preview && lesson.preview.world4;
		if (sc4 && /^S4-0[1-6]$/.test(step)) {
			const job = scene4Job(sc4, step);
			if (job) return job;
		}
		if (step === 'S0-03' && !s.calm) return pressTarget('calm');
		const room = lesson.u01room;
		if (room && step === 'S5-05') {
			// The bin of the next piece in story order (src/core BUILD_ORDER).
			const key = room.parts.bins.order[room.kit.step];
			if (!key) return null;
			const id = `Room_KitBin_${key}`;
			return usableNow(id) ? pressTarget(id) : null;
		}
		const w = (room && WORLD_U01[step]) || WORLD[vstep] || WORLD[step];
		if (!w) return null;
		if (w.targets) {
			const id = w.targets.find((x) => usableNow(x));
			return id ? pressTarget(id, { holdMs: (w.hold && w.hold[id]) || 0 }) : null;
		}
		if (w.scan) return scan(w.scan);
		if (w.points && lesson.preview) {
			const pts = lesson.preview[w.points].scanPoints();
			if (pts.length) return scanPoint(w.points, pts[0]);
			if (!w.target) return null;
		}
		const t = targetById(w.target);
		if (!t || !t.mesh.visible || !interactions._usableNow(t)) return null;
		let parentsVisible = true;
		for (let o = t.mesh; o; o = o.parent) if (!o.visible) parentsVisible = false;
		if (!parentsVisible) return null;
		return pressTarget(w.target, { holdMs: w.holdMs || 0 });
	}

	/**
	 * Route V4 END pages: the risk sort (the card's own column, or with
	 * `sortwrong=1` the other one on the first card: the reason line, the
	 * card still lands in its column) and the quiz (the teacher's key; with
	 * `quizwrong=<n>:<n>` a wrong first answer on those questions, then the
	 * key; `quizwrong=2x` two wrong answers on question 2: the key is shown).
	 */
	const QUIZ_KEY = { 1: 'b', 2: 'c', 3: 'c', 4: 'd', 5: 'd' };
	const CANNOT = () => [lines('RISK.card.9').join(' '), lines('RISK.card.10').join(' ')];
	function v4EndJob(c, ids) {
		if (c.form === 'sort' && c.card && ids.includes('risk-can')) {
			const own = CANNOT().includes(c.card.join(' ')) ? 'risk-cannot' : 'risk-can';
			let want = own;
			if (q.sortwrong && !driver.sortWrong) {
				driver.sortWrong = true;
				want = own === 'risk-can' ? 'risk-cannot' : 'risk-can';
			}
			driver.v4.sort.push(`${c.card.join(' ')}:${want === own ? 'own' : 'other'}`);
			return pressButton('end', want);
		}
		if (c.form === 'quiz' && c.answers) {
			if (ids.includes('quiz-next')) return pressButton('end', 'quiz-next');
			const m = /(\d)\s*\/\s*5/.exec(c.title || '');
			const n = m ? Number(m[1]) : 0;
			const key = `ans-${QUIZ_KEY[n]}`;
			const open = c.answers.filter((a) => a.state === '').map((a) => a.id);
			const wrongs = String(q.quizwrong || '').split(/[,:]/);
			const tries = (driver.quizWrong[n] = driver.quizWrong[n] || 0);
			const wantWrong = (wrongs.includes(String(n)) && tries < 1) || (wrongs.includes(`${n}x`) && tries < 2);
			const want = wantWrong ? open.find((x) => x !== key) : key;
			if (!want || !open.includes(want) || !ids.includes(want)) return null;
			if (wantWrong) driver.quizWrong[n] = tries + 1;
			driver.v4.quiz.push(`${n}:${want.slice(4)}`);
			return pressButton('end', want);
		}
		for (const k of ['continue', 'next']) if (ids.includes(k)) return pressButton('end', k);
		return null;
	}

	/** A target that is registered, shown (with its parents) and usable. */
	function usableNow(id) {
		const t = targetById(id);
		if (!t || !interactions._usableNow(t)) return false;
		for (let o = t.mesh; o; o = o.parent) if (!o.visible) return false;
		return true;
	}

	/** Scene 4: the picture's targets and the catheter button. */
	function scene4Job(w4, step) {
		const cath = w4.catheter;
		const usable = (id) => {
			const t = targetById(id);
			return !!t && interactions._usableNow(t);
		};
		if (step === 'S4-01' && usable(`${SCREEN_ID}:angio-block`)) return pressTarget(`${SCREEN_ID}:angio-block`);
		if (step === 'S4-03' && cath.wire.phase === 'choose') {
			// `wrong=1`: the wrong branch first (the slide back and its line).
			const f = w4.forks[cath.wire.fork];
			if (!f) return null;
			const wrongId = f.branches.find((id) => id !== f.correct);
			const want = q.wrong && !driver.wrongTried[cath.wire.fork] ? wrongId : f.correct;
			if (usable(`${SCREEN_ID}:${want}`)) {
				if (want === wrongId) driver.wrongTried[cath.wire.fork] = true;
				return pressTarget(`${SCREEN_ID}:${want}`);
			}
			return null;
		}
		const mode = cath.mode;
		if (!mode || !cath.button.mesh.visible || !usable(CATHETER_ID)) return null;
		return pressTarget(CATHETER_ID, { holdMs: CATHETER_HOLD_MS[mode] || 0 });
	}

	async function skipStep(why) {
		const cur = engine.current;
		result.stuck.push({ step: cur ? cur.step : null, why });
		await skipPresses();
	}
	/**
	 * "Skip step" through the student's path: the bar's Skip twice (route
	 * U), or on route V (D-054, J.21 rulings 1, 3, 4) the pause handle, then
	 * the pause panel's Skip tile twice (arm, then 0.5-5 s); the chip when
	 * it is out takes two presses as well.
	 */
	async function skipPresses() {
		if (!lesson.u02) {
			await pressTarget('skip');
			await sleep(800);
			await pressTarget('skip');
			await frames(10);
			return;
		}
		if (!getSessionState().calm) await pressTarget('calm');
		for (let i = 0; i < 120; i++) {
			await frames(2);
			if (getSessionState().calm && stage.calmPanel.mesh.visible && !stage.calmPanel.panel.disabled && buttonsOf(stage, 'calm').includes('p-skip')) break;
		}
		await pressButton('calm', 'p-skip');
		await sleep(800);
		for (let i = 0; i < 60 && stage.calmPanel.panel.disabled; i++) await frames(2);
		await pressButton('calm', 'p-skip');
		await frames(10);
		result.skipsByHandle = (result.skipsByHandle || 0) + 1;
	}

	/** The pause handle, then wait for the pause panel with `want` among its targets. */
	async function openPause(want) {
		if (!getSessionState().calm) await pressTarget('calm');
		for (let i = 0; i < 120; i++) {
			await frames(2);
			if (getSessionState().calm && stage.calmPanel.mesh.visible && !stage.calmPanel.panel.disabled && buttonsOf(stage, 'calm').includes(want)) return true;
		}
		return false;
	}
	async function waitCalmButton(id) {
		for (let i = 0; i < 90; i++) {
			if (stage.calmPanel.mesh.visible && !stage.calmPanel.panel.disabled && buttonsOf(stage, 'calm').includes(id)) return true;
			await frames(2);
		}
		return false;
	}
	/** `again=<id>`: «Дахин» -> «Тийм» on the pause panel (UI-51 restart). */
	async function againPresses(step) {
		const rec = { step, opened: false, confirmPage: false, restarted: false, why: null };
		(result.agains = result.agains || []).push(rec);
		const before = engine.records.filter((r) => r.id === step).length;
		rec.opened = await openPause('p-again');
		if (!rec.opened) {
			rec.why = 'pause panel without p-again';
			if (getSessionState().calm) await pressButton('calm', 'calm-continue');
			return;
		}
		await pressButton('calm', 'p-again');
		rec.confirmPage = await waitCalmButton('p-yes');
		if (!rec.confirmPage) {
			rec.why = 'no confirmation page';
			return;
		}
		await pressButton('calm', 'p-yes');
		for (let i = 0; i < 150 && getSessionState().calm; i++) await frames(2);
		await frames(30);
		// «Дахин» restarts the MOMENT (V.pan.2 «Энэ хэсэг эхнээсээ эхэлнэ.»;
		// u02-lesson.js restart()): the step itself or its moment's first step.
		const now = engine.current ? engine.current.step : '-';
		const moment = lesson.u02 && lesson.u02.scenes.find((m) => m.steps.some((x) => x.id === step));
		rec.to = now;
		rec.mode = getSessionState().mode;
		rec.records = engine.records.filter((r) => r.id === step).length - before;
		rec.restarted = !getSessionState().calm && (now === step || (!!moment && moment.steps[0].id === now));
		if (!rec.restarted) fail(`${step}: «Дахин» did not restart the step or its moment (now ${now}, mode ${rec.mode})`);
	}
	/** `settings=...`: the Settings page and its rows, then continue. */
	async function settingsPresses() {
		const rec = { asked: wantSettings.slice(), pressed: [], ok: false };
		result.settings = rec;
		if (!(await openPause('p-set'))) {
			rec.why = 'pause panel without p-set';
			return;
		}
		await pressButton('calm', 'p-set');
		for (const id of wantSettings) {
			const n = id === 'sound' ? 2 : 1;
			for (let i = 0; i < n; i++) {
				if (!(await waitCalmButton(`p-${id}`))) {
					rec.why = `no p-${id} row`;
					break;
				}
				await pressButton('calm', `p-${id}`);
				rec.pressed.push(id);
				await frames(20);
			}
		}
		rec.ride = getRideSettings();
		rec.tap = getTapMode();
		if (await waitCalmButton('calm-continue')) await pressButton('calm', 'calm-continue');
		for (let i = 0; i < 150 && getSessionState().calm; i++) await frames(2);
		rec.ok = !getSessionState().calm;
		if (!rec.ok) fail('settings: the pause panel did not close by «Үргэлжлүүлэх»');
	}

	/**
	 * `handstub`: the driver as the stand-in's student (see makeHandsStub and
	 * the file comment): the line on screen says what the hand does.
	 * @returns {boolean} false: nothing for the hand now (a page button or a
	 *   world target of the beat is the driver's ordinary press)
	 */
	function handStubAct(step) {
		if (step === 'H0-01') {
			handStub.act('onboard');
			return true;
		}
		const c = stage.shown ? stage.shown.content : null;
		const first = c ? (c.lines ? c.lines[0] : c.body ? c.body[0] : null) : null;
		const is = (id) => first !== null && first === firstOf(id);
		// One act of the hand every 350 ms.
		const t = performance.now();
		const paced = () => {
			if (t < (driver.handAt || 0)) return false;
			driver.handAt = t + 350;
			return true;
		};
		/**
		 * `hs=dawdle` (T-013): at the FIRST showing of each line of H1 / H5 /
		 * H6 / H7 / H8 / HT that waits for an act, the student does nothing
		 * until the way on is shown (V5_WAY of hands-beats.js: the thing
		 * pointed at by the world's hint, level 1; the Skip chip out), at most
		 * 40 s, then acts. Report `dawdle`: per line the seconds to each (a
		 * line the model ended before that: `ended`, e.g. WCEL.cap.3 by the
		 * cell's own swallow). `id` may carry a state key (H6: `@age`).
		 * True = act now.
		 */
		const dawdled = (id) => {
			if (!HS.has('dawdle')) return true;
			const w = driver.dawdle || (driver.dawdle = { id: null, step: null, t0: 0, point: null, chip: null, done: new Set() });
			if (w.done.has(id)) return true;
			if (w.id !== id) {
				if (w.id !== null && !w.done.has(w.id)) {
					w.done.add(w.id);
					(result.dawdle = result.dawdle || []).push({ step: w.step, line: w.id, pointS: w.point, chipS: w.chip, ended: true });
				}
				Object.assign(w, { id, step, t0: t, point: null, chip: null });
			}
			const sec = (t - w.t0) / 1000;
			if (w.point === null && handStub.hints.some((h) => h[1] === 1 && h[2] >= w.t0)) w.point = round1(sec);
			const chipMesh = stage.bar && stage.bar.group ? stage.bar.group.getObjectByName('UI_SkipChip') : null;
			if (w.chip === null && chipMesh && chipMesh.visible) w.chip = round1(sec);
			if ((w.point === null || w.chip === null) && sec < 40) return false;
			w.done.add(id);
			(result.dawdle = result.dawdle || []).push({ step, line: id, pointS: w.point, chipS: w.chip });
			return true;
		};
		if (step === 'H1-01') {
			if (is('HAND.cap.1')) {
				if (dawdled('HAND.cap.1')) handStub.act('take');
			} else if (is('HAND.cap.5')) {
				if (dawdled('HAND.cap.5')) handStub.act('shut');
			} else if (is('HAND.cap.8')) {
				if (dawdled('HAND.cap.8')) handStub.act('open');
			} else if (is('HAND.fbr.5') && HS.has('mid')) handStub.act('open');
			else if (is('HAND.cap.6') && HS.has('early') && !driver.handEarly) {
				// Let go 0.7 s after the shut: before the fall (the HAND.fbr.4 path).
				driver.handEarly = true;
				setTimeout(() => handStub.act('open'), 700);
			}
			return true;
		}
		if (step === 'H8-01') {
			const r = handStub.rescue;
			// No tray: the ring at L2, the offer page (decide()).
			if (!r.active) return false;
			if (!paced()) return true;
			const act = (...whats) => whats.some((w) => handStub.actRescue(w));
			if (HS.has('fast')) {
				// As soon as the stand-in allows, whatever line stands.
				if (r.step === 'call') act('key');
				else if (r.step === 'wire') act('wire', 'push');
				else if (r.step === 'balloon') act('pump', 'squeeze', 'release');
			} else if (is('RESC.fbr.6')) {
				if (dawdled(`RESC.fbr.6#${r.result.saved}`)) act('key');
			} else if (is('RESC.cap.3')) {
				if (dawdled(`RESC.cap.3#${r.result.saved}`)) act('wire');
			} else if (is('RESC.cap.5')) {
				if (dawdled(`RESC.cap.5#${r.result.saved}`)) act('push');
			} else if (is('RESC.cap.7')) {
				if (dawdled(`RESC.cap.7#${r.result.saved}`)) act('pump', 'squeeze');
			} else if (is('RESC.cap.8')) {
				// One slip out of the band, then in again (the band-out path).
				if (!dawdled(`RESC.cap.8#${r.result.saved}`)) return true;
				if (!driver.h8Slip) {
					driver.h8Slip = true;
					act('slip');
				} else act('squeeze');
			} else if (is('HAND.cap.7')) {
				if (dawdled(`HAND.cap.7#${r.result.saved}`)) act('release');
			}
			return true;
		}
		if (step === 'H5-01') {
			const w = handStub.white;
			// No block yet: the close-up's fade (decide()).
			if (!w.active) return false;
			if (!paced()) return true;
			if (is('WCEL.cap.1')) {
				if (dawdled('WCEL.cap.1')) handStub.actWhite('take');
			} else if (is('WCEL.cap.2')) {
				if (dawdled('WCEL.cap.2')) handStub.actWhite('in');
			}
			// From WCEL.cap.3 on the hand goes on swallowing while the lines are read (the assist feeds it too).
			else if (driver.h5Swallow || (is('WCEL.cap.3') && dawdled('WCEL.cap.3'))) {
				driver.h5Swallow = true;
				handStub.actWhite('swallow');
			}
			return true;
		}
		if (step === 'H6-01') {
			if (!handStub.time.active) return false;
			if (!paced()) return true;
			const at = `@${handStub.time.status().age}`;
			if (is('TIME.cap.2')) {
				if (dawdled(`TIME.cap.2${at}`)) handStub.actTime('measure');
			} else if (is('TIME.cap.1')) {
				if (dawdled(`TIME.cap.1${at}`)) handStub.actTime('turn');
			} else if (is('TIME.cap.3')) {
				if (dawdled('TIME.cap.3')) handStub.actTime('wipe');
			}
			return true;
		}
		if (step === 'H7-01') {
			// No tray: the entry page «Энд үзэх» and the embolus pictures (decide()).
			if (!handStub.platelets.active) return false;
			if (!paced()) return true;
			if (is('PLAT.cap.2')) {
				// One chip let go off the patch first (PLAT.fbr.1), then three on it.
				if (!dawdled('PLAT.cap.2')) return true;
				if (!driver.h7Stray) {
					driver.h7Stray = true;
					handStub.actPlates('stray');
				} else handStub.actPlates('place');
			} else if (is('PLAT.cap.3')) handStub.actPlates('press');
			return true;
		}
		if (step === 'HT-01') {
			const lab = handStub.twin;
			// No lab yet: the closing page of the "what if" (decide()).
			if (!lab.active) return false;
			if (!paced()) return true;
			const st = lab.status();
			const d = driver.ht || (driver.ht = { queue: null, offer: 0 });
			if (!d.queue) {
				if (!is('TWIN.pan.1') || !dawdled('TWIN.pan.1')) return true;
				// The first run's chips; the fixed heredity chip tried once.
				d.queue = HS.has('nochip') ? [] : HS.has('same') ? [['chip', { twin: 'A', chip: 'move' }], ['chip', { twin: 'B', chip: 'move' }]] : [['chip', { twin: 'B', chip: 'move' }], ['locked', { twin: 'A', chip: 'family' }], ['chip', { twin: 'B', chip: 'fruit' }]];
			}
			if (d.queue.length) {
				// (An act the lab does not take now, under its cover, is tried again.)
				if (handStub.actTwin(d.queue[0][0], d.queue[0][1]) !== false) d.queue.shift();
				return true;
			}
			if (is('TWIN.btn.1') && d.offer !== st.runs) {
				// Once per result: what the student does with the rerun's line.
				d.offer = st.runs;
				const swap = (from, to) => d.queue.push(['unchip', { twin: 'B', chip: from }], ['chip', { twin: 'B', chip: to }]);
				if (st.chips.A.length + st.chips.B.length === 0) d.queue.push(['chip', { twin: 'B', chip: 'move' }]);
				else if (HS.has('norerun') || HS.has('nochip')) return true;
				else if (HS.has('same')) {
					if (st.runs === 1) swap('move', 'fruit');
				} else if (st.runs === 1) d.queue.push(['pull', {}]);
				else if (st.runs === 2) swap('fruit', 'noSmoke');
				return true;
			}
			if (is('TWIN.cap.1') && st.phase === 'setup' && dawdled('TWIN.cap.1')) handStub.actTwin('pull');
			return true;
		}
		return false;
	}

	/**
	 * `hs=world` on the world's own surface: the hands' work of H8-01 and
	 * HT-01 done by the surface's own `skip()` (file comment).
	 * @returns {boolean} false: the surface is not in (the ring, the closing
	 *   page, the offer page: the driver's ordinary presses)
	 */
	function handWorldAct(step) {
		const h = lesson.u02.world.hands || {};
		const part = h[HANDS_PART[step]];
		if (!part || part.active !== true) return false;
		const c = stage.shown ? stage.shown.content : null;
		const first = c ? (c.lines ? c.lines[0] : c.body ? c.body[0] : null) : null;
		const is = (id) => first !== null && first === firstOf(id);
		const once = (call) => {
			if (driver.handWorld === step) return;
			driver.handWorld = step;
			const ok = call();
			(result.handsByWorld = result.handsByWorld || []).push(`${step} ${ok === false ? 'refused' : 'done'}`);
		};
		// T-013 (QA step 3): H4 and H7+ are PLAYED, not skipped, on the world's own
		// surface (`hs=world`; `hs=world:fast` keeps the old skip at the first line):
		// H4 - the guess at the patch by the world's own ray target (`guessAt`), the
		// releases and the «Дараах» presses by the ordinary driver (the dial's turn
		// needs a hand: the surface's skip finishes it); H7 - the three platelets
		// placed through the sim's own patch slots 2..4 (`crew.place`, the hand's let-go has no
		// stand-in here), the lesson cues the threads, the assist forms the six
		// (4 s idle each), the stages play to the shut, the «Дараах» presses pass the
		// two measures. Both return false: the ordinary driver presses the rest.
		if (!HS.has('fast')) {
			if (step === 'H4-01') {
				const st = part.status();
				if (st.step === 'guess' && is('RELS.cap.3') && !driver.h4Guess) {
					driver.h4Guess = true;
					(result.handsByWorld = result.handsByWorld || []).push(`H4-01 guessAt(1) ${part.guessAt(1) === false ? 'refused' : 'done'}`);
				}
				return false;
			}
			if (step === 'H7-01') {
				const mod = part.module;
				driver.h7Since = driver.h7Since || performance.now();
				if (HS.has('trace') && performance.now() - (driver.h7Trace || 0) > 4000) {
					driver.h7Trace = performance.now();
					const ps = part.status();
					console.log(`[H7TRACE] phase ${part.phase} done ${part.done} placed ${ps.formed !== undefined ? '' : ''}${JSON.stringify({ on: ps.on, open: ps.open, plugged: ps.plugged, formed: ps.formed, stage: ps.stagesPlayed, closed: ps.closed, skipped: ps.skipped, ask: part.way })} line ${stage.shown && stage.shown.content ? JSON.stringify((stage.shown.content.lines || stage.shown.content.body || []).slice(0, 1)) : '-'}`);
				}
				if (part.phase === 'place' && mod && mod.crew && !driver.h7Placed) {
					driver.h7Placed = performance.now();
					driver.h7N = 0;
				}
				if (driver.h7Placed && driver.h7N < 3 && performance.now() - driver.h7Placed >= 400 * (driver.h7N + 1)) {
					const ok = mod.crew.place(2 + driver.h7N);
					driver.h7N++;
					(result.handsByWorld = result.handsByWorld || []).push(`H7-01 crew.place(${2 + driver.h7N - 1}) -> ${ok}`);
				}
				// Never reached the placing phase within 90 s: the old skip, noted.
				if (!driver.h7Placed && performance.now() - driver.h7Since > 90000 && part.done !== true) once(() => part.skip());
				return false;
			}
		}
		if (step === 'H4-01') return false;
		if (step === 'HT-01') {
			if (is('TWIN.cap.1') && part.phase === 'setup') once(() => part.skip());
		} else if (is(HANDS_WORLD_AT[step]) && part.done !== true) once(() => part.skip());
		return true;
	}

	async function play() {
		const deadline = performance.now() + limitS * 1000;
		let tries = 0;
		let lastSnap = '';
		const waited = (result.scanWaitS = {});
		while (!lesson.ended && performance.now() < deadline) {
			const cur = engine.current;
			if (holdStop && stopAt && cur && cur.step === stopAt && WORLD[stopAt] && WORLD[stopAt].holdMs && stage.shown && !isWorldFadeRunning()) {
				const w = WORLD[stopAt];
				const t = targetById(w.target);
				if (!t || !t.mesh.visible || !interactions._usableNow(t)) {
					await frames(3);
					continue;
				}
				const r = await pressTarget(w.target, { holdMs: 1500, release: false });
				if (r.held) {
					await sleep(1500);
					result.phase = `stopped at ${stopAt} while holding`;
					return;
				}
				await frames(3);
				continue;
			}
			// `runstop=<s>` (route V): at the stop step, press its dial and stop
			// acting <s> seconds into the run (a capture of the age run itself).
			if (q.runstop && stopAt && cur && cur.step === stopAt && WORLD[stopAt] && /dial$/.test(WORLD[stopAt].target || '') && stage.shown && !isWorldFadeRunning()) {
				const t = targetById(WORLD[stopAt].target);
				if (!t || !interactions._usableNow(t)) {
					await frames(3);
					continue;
				}
				const r = await pressTarget(WORLD[stopAt].target);
				if (r.ok) {
					await sleep(Number(q.runstop) * 1000);
					result.phase = `stopped at ${stopAt} ${q.runstop} s into its run`;
					return;
				}
				await frames(3);
				continue;
			}
			// `approachstop=<s>` (route V, T-009 / D-047 evidence): stop <s> s
			// into glide number `approachn` (default 1) of the approach.
			if (q.approachstop && lesson.u02) {
				const a = lesson.u02.world.approach.status();
				const k = Number(q.approachn) || 1;
				if (a.runs === k && (a.state === 'glide' || a.state === 'stopping') && a.t >= Number(q.approachstop)) {
					result.approach = a;
					result.phase = `stopped in approach ${k} at ${a.t} s`;
					driver.earlyStop = true;
					if (q.desk === '1' && renderer.xr.isPresenting) {
						await renderer.xr.getSession().end();
						await frames(4);
					}
					return;
				}
			}
			// `approachcalm=<s>` (route V, T-009, UI-171): press Calm <s> s into
			// the first glide, wait 2.5 s and stop (the swap under the glass).
			if (q.approachcalm && lesson.u02 && !driver.calmPressed) {
				const a = lesson.u02.world.approach.status();
				if (a.runs === 1 && a.state === 'glide' && a.t >= Number(q.approachcalm)) {
					driver.calmPressed = true;
					requestCalm('press');
					await sleep(2500);
					result.approach = lesson.u02.world.approach.status();
					result.approachCalm = { level: lesson.u02.world.levels.level, place: lesson.u02.world.place, glass: round1(WORLD_MIX_UNIFORMS.uCalmGlass.value), calm: getSessionState().calm };
					result.phase = `stopped 2.5 s after Calm in the first glide`;
					driver.earlyStop = true;
					return;
				}
			}
			// `fadestop=<s>` (route V, T-009): stop <s> s into the first world
			// fade OUT of the ride level after a ride (the ride -> section fade).
			if (q.fadestop && lesson.u02 && !driver.fadeAt && lesson.u02.world.place === 'L4' && lesson.u02.world.ride.state === 'arrived' && isWorldFadeRunning()) driver.fadeAt = performance.now();
			if (q.fadestop && driver.fadeAt) {
				if (performance.now() - driver.fadeAt >= Number(q.fadestop) * 1000) {
					driver.earlyStop = true;
					result.phase = `stopped ${q.fadestop} s into the fade out of the ride (world fade ${round1(WORLD_MIX_UNIFORMS.uWorldFade.value)})`;
					return;
				}
			}
			// `ridestop=<s>` (route V with `ride=motion`, D-043 evidence): stop
			// <s> s after the capsule started moving (a mid-cruise capture).
			if (q.ridestop && lesson.u02 && lesson.u02.world.ride.state === 'motion') {
				driver.rideMotionAt = driver.rideMotionAt || performance.now();
				if (performance.now() - driver.rideMotionAt >= Number(q.ridestop) * 1000) {
					result.ride = lesson.u02.world.report().ride;
					result.phase = `stopped in ride motion ${q.ridestop} s after it started`;
					driver.earlyStop = true;
					return;
				}
			}
			// `stopmark=<beat mark>` (T-015): with stop=<step>, stop only once the
			// lesson logged that mark (e.g. H7embolus) and a FIGURE page shows.
			const markOk = () => !q.stopmark || (stage.shown.kind === 'figure' && !!lesson.u02 && lesson.u02.report().beats[q.stopmark] !== undefined);
			if (stopAt && cur && cur.step === stopAt && stage.shown && cur.record.pages >= stopPage && !isWorldFadeRunning() && markOk()) {
				// `levertest=1` (route V at an L3 stop, T-009): the hold lever on
				// the age run: one full stretch (held 6 s: stops itself at 25),
				// then 2 s of the next (released: the age stays between marks).
				if (q.levertest === '1' && lesson.u02) {
					const w = lesson.u02.world;
					stage.show(null);
					w.cut.holdAge({ from: 15 });
					w.cut.showLever(true);
					await sleep(800);
					const h1 = await pressTarget('Cockpit_HoldLever', { holdMs: 6000 });
					await sleep(900);
					const after1 = w.cut.lever.status();
					const h2 = await pressTarget('Cockpit_HoldLever', { holdMs: 2000 });
					await sleep(300);
					result.lever = { h1: h1.ok, after1: { value: after1.value, stopIndex: after1.stopIndex }, h2: h2.ok, after2: w.report().lever, cut: w.report().cutaway.state };
				}
				// `stopfreeze=1` (T-015): the lesson clock stands still from the stop on,
				// so a watched page (it turns by itself) is still up at the capture
				// (the boot's own steps after [SHOT_READY] take several seconds).
				if (q.stopfreeze === '1') engine.update = () => {};
				// `stopwait=<s>`: wait longer before the capture (route V: the blocked sequence plays 5 s).
				await sleep(Number(q.stopwait) > 0 ? Number(q.stopwait) * 1000 : 1500);
				// `desk=1` (T-008, D-043 evidence): end the emulated XR session so
				// the capture is the DESKTOP camera's frame of the same page.
				if (q.desk === '1' && renderer.xr.isPresenting) {
					await renderer.xr.getSession().end();
					await frames(10);
				}
				result.phase = `stopped at ${stopAt}`;
				// T-015: the world's mix and the figure page at the stop.
				result.stopMix = { fade: round1(WORLD_MIX_UNIFORMS.uWorldFade.value), glass: round1(WORLD_MIX_UNIFORMS.uCalmGlass.value), glassReasons: getSessionState().glassReasons, shown: stage.shown ? stage.shown.kind : null, panel: panelProbe(stage.scene) };
				return;
			}
			// The world's mix and fog per step (diagnosis of a tint left on).
			if (cur && cur.step !== driver.lastStep) {
				driver.lastStep = cur.step;
				const sc = stage.scene;
				(result.mix = result.mix || []).push({
					step: cur.step,
					fade: round1(WORLD_MIX_UNIFORMS.uWorldFade.value),
					glass: round1(WORLD_MIX_UNIFORMS.uCalmGlass.value),
					fog: sc.fog ? `#${sc.fog.color.getHexString()} ${round1(sc.fog.near)}-${round1(sc.fog.far)}` : null,
					bg: sc.background && sc.background.isColor ? `#${sc.background.getHexString()}` : null,
					glassReasons: getSessionState().glassReasons,
				});
			}
			// Route V5 hand beats (`hands=1`): with the stand-in surface the
			// driver is its student (the line on screen says what to do); on the
			// world's own surface the beat is left by the student's Skip.
			if (lesson.u02 && cur && HANDS_STEPS.has(cur.step) && !isWorldFadeRunning() && getSessionState().mode === 'running') {
				let handled = true;
				if (handStub && !(skips.has(cur.step) && !skipped.has(cur.step))) handled = handStubAct(cur.step);
				else if (!handStub && HS.has('world') && !skips.has(cur.step) && HANDS_PART[cur.step]) handled = handWorldAct(cur.step);
				else if (!skipped.has(cur.step)) {
					// The world's own surface (and `skips=` on the stand-in): the
					// rescue's tray and the twin lab are let in first (the lesson's
					// glue with the surface; the ring and the closing page are the
					// driver's ordinary presses), then the student's Skip, which the
					// beats answer through the surface's own `skip()` (the copy away;
					// the section reopened; the lab's finished run with the chips in
					// its slots and the result's lines). A surface that does not come
					// within about 20 s is skipped as it stands.
					const h = lesson.u02.world.hands || {};
					const part = HANDS_PART[cur.step] ? h[HANDS_PART[cur.step]] : null;
					driver.handWait = driver.handWaitStep === cur.step ? driver.handWait + 1 : 0;
					driver.handWaitStep = cur.step;
					if (part && part.active !== true && driver.handWait < 400) handled = false;
					else if (!handStub || part || cur.step === 'H0-01' || (stage.shown && cur.record.pages >= 1)) {
						skipped.add(cur.step);
						(result.handsSkipped = result.handsSkipped || []).push(`${cur.step}${part ? (part.active === true ? ' (entered)' : ' (not entered)') : ''}`);
						await skipPresses();
					}
				}
				if (handled) {
					await frames(3);
					continue;
				}
			}
			const before = snapshot();
			changed(before);
			// `skips=<id>:<id>`: those steps are left by "Skip step" (two
			// presses on the bar), to play the skip paths.
			if (cur && skips.has(cur.step) && !skipped.has(cur.step) && stage.shown && !isWorldFadeRunning() && getSessionState().mode === 'running') {
				skipped.add(cur.step);
				await skipPresses();
				continue;
			}
			// `settings=ride:tap:sound` (route V, D-054; QA 2026-12-11): once, at
			// the first running page of W0-03 or later, the pause handle ->
			// «Тохиргоо» -> each named row (sound twice: normal -> quiet -> off)
			// -> «Үргэлжлүүлэх». `again=<id>:<id>`: «Дахин» once at the first
			// page of those steps (handle -> p-again -> p-yes), the step restarts.
			if (lesson.u02 && cur && stage.shown && !isWorldFadeRunning() && getSessionState().mode === 'running') {
				if (wantSettings.length && !driver.settingsDone && /^W([1-9]|0-03)/.test(cur.step)) {
					driver.settingsDone = true;
					await settingsPresses();
					continue;
				}
				if (agains.has(cur.step) && !driver.againDone.has(cur.step) && cur.record && cur.record.pages >= 1) {
					driver.againDone.add(cur.step);
					await againPresses(cur.step);
					continue;
				}
			}
			// `dwell=<s>` (QA 2026-12-11): a slower student - wait <s> s on every
			// new view (page, content or mode) before acting, so a run takes about
			// classroom time and the `last` / `stop` presets fire inside it.
			if (dwellMs) {
				const sh = stage.shown;
				const key = `${before}|${sh ? idOfContent(sh.content) : 0}`;
				if (key !== driver.dwellKey) {
					driver.dwellKey = key;
					driver.dwellAt = performance.now();
				}
				if (performance.now() - driver.dwellAt < dwellMs) {
					await frames(3);
					continue;
				}
			}
			const job = decide();
			if (!job) {
				await frames(3);
				continue;
			}
			const r = await job;
			if (!r.ok && r.wait) {
				// No cell of the kind in reach: wait as a student would.
				const step = engine.current ? engine.current.step : '-';
				waited[step] = (waited[step] || 0) + 0.5;
				await sleep(500);
				if (waited[step] < SCAN_WAIT_S) continue;
				tries = MAX_TRIES;
			} else if (!r.ok) {
				if (/scan/.test(r.why || '')) result.wrongScans++;
				tries++;
			} else {
				// Wait for the lesson to answer the press.
				const s = performance.now();
				let moved = false;
				while (performance.now() - s < PROGRESS_MS) {
					await frames(2);
					if (changed(before)) {
						moved = true;
						break;
					}
				}
				if (!moved) {
					// A scan of another kind or a locked dial: same page.
					if (before === lastSnap) tries++;
					else tries = 1;
				} else tries = 0;
			}
			lastSnap = before;
			if (tries >= MAX_TRIES) {
				tries = 0;
				await skipStep(r.ok ? 'no progress after 3 presses' : r.why);
			}
		}
		if (!lesson.ended) fail(`the lesson did not end within ${limitS} s (step ${engine.current ? engine.current.step : '-'})`);
	}

	function summarise() {
		const recs = engine.records;
		const scenes = {};
		for (const r of recs) {
			result.steps.push({
				id: r.id,
				status: r.status,
				active: r.active,
				modelS: r.modelS,
				target: r.target,
				ratio: r.target && r.modelS !== undefined ? Math.round((r.modelS / r.target) * 100) / 100 : null,
				pages: r.pages,
				chars: r.chars,
				presses: r.presses,
				actions: r.actions,
				hints: r.hints,
				noAction: r.noAction,
			});
			if (r.status === 'not offered') continue;
			const sc = (scenes[r.scene] = scenes[r.scene] || { active: 0, modelS: 0, target: 0, steps: 0 });
			sc.active = round1(sc.active + r.active);
			sc.modelS = round1(sc.modelS + (r.modelS || 0));
			sc.target += r.target || 0;
			sc.steps++;
			if (r.noAction) fail(`${r.id}: completed without an action (noAction)`);
			if (r.status === 'failed') fail(`${r.id}: failed`);
			// A step played again after a «Дахин» has a second record: one skipped record suffices.
			if (skips.has(r.id) && r.status !== 'skipped' && !recs.some((x) => x.id === r.id && x.status === 'skipped')) fail(`${r.id}: asked to skip, ended ${r.status}`);
		}
		const budget = { 0: lesson.scenes[0].budget, 1: lesson.scenes[1].budget };
		// Route V: the moments' budgets (plan-u02.js, the route's design seconds).
		if (lesson.u02) for (const m of lesson.u02.scenes) budget[m.id] = m.budget;
		if (lesson.preview) {
			budget[2] = lesson.preview.scene2.budget;
			budget[3] = lesson.preview.scene3.budget;
			budget.C1 = lesson.preview.calmPause1.budget;
			budget.C2 = lesson.preview.calmPause2.budget;
			budget[4] = lesson.preview.scene4.budget;
			budget[5] = lesson.preview.scene5.budget;
			result.todo = lesson.report().todo;
		}
		for (const k of Object.keys(scenes)) scenes[k].budget = budget[k];
		result.scenes = scenes;
		if (lesson.u01room) result.trueBlood = { pressedOn: !!driver.tbOn, pressedOff: !!driver.tbOff, mode: q.tb || 'both' };
		for (const st of result.stuck) fail(`${st.step}: the driver could not complete it (${st.why}); skipped`);
		result.ended = lesson.ended;
		result.engine = engine.state();
		// Update 01: the room's state and the page on screen at the end
		// (diagnosis of a step the driver could not finish).
		if (lesson.u01room) result.room = lesson.u01room.report();
		if (lesson.u02) {
			const r = lesson.u02.report();
			result.u02 = { todo: r.todo, predictions: r.predictions, presets: r.presets, world: { level: r.world.level, ride: r.world.ride, cutaway: r.world.cutaway, lad: r.world.lad, events: r.world.events, approach: r.world.approach, lever: r.world.lever, podParts: r.world.podParts, motionPreview: r.world.motionPreview } };
			let model = 0;
			let target = 0;
			for (const st of result.steps) if (st.status !== 'not offered') {
				model += st.modelS || 0;
				target += st.target || 0;
			}
			result.u02.totals = { modelS: round1(model), target, modelMin: `${Math.floor(model / 60)}:${String(Math.round(model % 60)).padStart(2, '0')}`, targetMin: `${Math.floor(target / 60)}:${String(target % 60).padStart(2, '0')}` };
			result.u02.nopod = nopodProbe(stage.scene, lesson.u02.world.place);
			// Route V4: what the driver chose and what the lesson recorded.
			result.u02.v4 = { driver: driver.v4, lesson: r.v4, quiz: r.quiz, log: { quiz: lesson.log.data.quiz, sort: lesson.log.data.sort, v4: lesson.log.data.v4 } };
			// Route V5 hand beats: what the lesson says of them, how the driver left them.
			result.u02.hands = { lesson: r.hands, stub: handStub ? handStub.report() : null, skippedByHandle: result.handsSkipped || [], byWorld: result.handsByWorld || [], trace: handTrace.map((x) => `${x.step} ${x.t} ${x.row}${x.buttons.length ? ` {${x.buttons.join(',')}}` : ''}${x.note ? ` [${x.note}]` : ''}`) };
		}
		const sh = stage.shown;
		result.shownAtEnd = sh ? { kind: sh.kind, value: sh.content.value || null, lines: sh.content.lines || sh.content.body || null, buttons: buttonsOf(stage, sh.kind) } : null;
		result.log = { code: lesson.log.data.code, fit: lesson.log.data.fit, hand: lesson.log.data.hand, predictions: lesson.log.data.predictions };
		if (stage.sideCard) result.sideCard = { long: [...side.long].map(([k, v]) => `${k}: ${v}`), compact: [...side.compact], overflow: [...side.overflow] };
		result.wallS = round1((performance.now() - t0) / 1000);
		result.ok = result.errors.length === 0 && (lesson.ended || !!stopAt || !!driver.earlyStop);
		console.log(`[PLAY] ${JSON.stringify({ ok: result.ok, errors: result.errors, scenes: result.scenes, steps: result.steps.map((x) => `${x.id} ${x.status} a${x.active} m${x.modelS}/${x.target}`) })}`);
		// Route V5 hand beats: the lines as they came and what the beats logged, also in the console
		// (a run cut short by the capture's timeout keeps them).
		if (result.u02 && result.u02.hands && result.u02.hands.lesson && result.u02.hands.lesson.flag) {
			const h = result.u02.hands;
			console.log(`[PLAY-HANDS] ${JSON.stringify({ trace: h.trace, h5: h.lesson.h5, h6: h.lesson.h6, h7: h.lesson.h7, h8: h.lesson.h8 ? { runs: (h.lesson.h8.runs || []).length } : null, ht: h.lesson.ht ? { runs: (h.lesson.ht.runs || []).length } : null, failed: h.lesson.failed, skipped: h.skippedByHandle, byWorld: h.byWorld })}`);
		}
	}

	const ready = (async () => {
		try {
			result.phase = 'enter-xr';
			await enterXR();
			result.phase = 'launch';
			await launch();
			result.phase = 'play';
			await play();
			if (result.phase === 'play') result.phase = lesson.ended ? 'ended' : 'timeout';
		} catch (err) {
			fail(`${result.phase}: ${err && err.message ? err.message : err}`);
		}
		summarise();
		return result.ok;
	})();

	return { ready, report: () => result };
}

/** T-015: where the figure page stands (yaw / elevation / distance of its
 *  corners from the seat eye), whether it and the section (`U02_SectionScale`,
 *  nearer than the UI layer at L3) are shown, and the page canvas's centre
 *  pixel (drawn or blank). Allocates; runs once, at a stop. */
function panelProbe(scene) {
	const E = new THREE.Vector3(0, 1.2, 0);
	const m = scene.getObjectByName('UI_FigurePage');
	if (!m) return null;
	const shown = (o) => {
		for (let x = o; x; x = x.parent) if (!x.visible) return false;
		return true;
	};
	const r1 = (n) => Math.round(n * 10) / 10;
	const g = m.geometry;
	if (!g.boundingBox) g.computeBoundingBox();
	const b = g.boundingBox;
	const corners = [];
	const p = new THREE.Vector3();
	for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
		p.set(b.min.x + (b.max.x - b.min.x) * u, b.min.y + (b.max.y - b.min.y) * v, (b.min.z + b.max.z) / 2);
		m.localToWorld(p).sub(E);
		corners.push([r1((Math.atan2(p.x, -p.z) * 180) / Math.PI), r1((Math.atan2(p.y, Math.hypot(p.x, p.z)) * 180) / Math.PI), Math.round(p.length() * 100) / 100]);
	}
	const sec = scene.getObjectByName('U02_SectionScale');
	const img = m.material && m.material.map ? m.material.map.image : null;
	const centre = img && img.getContext ? Array.from(img.getContext('2d').getImageData(img.width >> 1, img.height >> 1, 1, 1).data).join(',') : null;
	return { visible: shown(m), corners, centre, section: sec ? shown(sec) : null };
}

/**
 * D-045 probe (route V, at the stop): the pod's visibility, the badge, and
 * every visible mesh of `UI_Far` (and the legend): its distance from E, and
 * the world meshes a sight line from E to a 5 x 5 grid on it meets NEARER
 * than the panel point (a body, cutaway or ride object in front of a panel,
 * or intersecting it). Allocates; runs once.
 */
function nopodProbe(scene, place) {
	const E = new THREE.Vector3(0, 1.2, 0);
	const shown = (o) => {
		for (let x = o; x; x = x.parent) if (!x.visible) return false;
		return true;
	};
	const under = (o, root) => {
		for (let x = o; x; x = x.parent) if (x === root) return true;
		return false;
	};
	const far = scene.getObjectByName('UI_Far');
	const pod = scene.getObjectByName('Pod_Hull');
	const badge = scene.getObjectByName('Cockpit_Badge');
	const legend = scene.getObjectByName('UI_RoomLegend');
	const player = scene.getObjectByName('Player');
	const panels = [];
	const world = [];
	scene.traverse((o) => {
		if (!o.isMesh || !shown(o) || !o.geometry) return;
		if ((far && under(o, far)) || (legend && under(o, legend))) panels.push(o);
		else if (!(player && under(o, player)) && !/^(Pointer_|Veil_)/.test(o.name)) world.push(o);
	});
	const ray = new THREE.Raycaster();
	const p = new THREE.Vector3();
	const dir = new THREE.Vector3();
	const r2 = (n) => Math.round(n * 100) / 100;
	const items = [];
	const hits = {};
	for (const m of panels) {
		const g = m.geometry;
		if (!g.boundingBox) g.computeBoundingBox();
		const b = g.boundingBox;
		let near = Infinity;
		let farD = 0;
		for (let i = 0; i < 5; i++)
			for (let j = 0; j < 5; j++) {
				p.set(b.min.x + (b.max.x - b.min.x) * (0.01 + 0.245 * i), b.min.y + (b.max.y - b.min.y) * (0.01 + 0.245 * j), (b.min.z + b.max.z) / 2);
				m.localToWorld(p);
				const d = p.distanceTo(E);
				near = Math.min(near, d);
				farD = Math.max(farD, d);
				dir.copy(p).sub(E).normalize();
				ray.set(E, dir);
				ray.far = d - 0.005;
				const h = ray.intersectObjects(world, false);
				if (h.length) {
					const k = `${m.name} < ${h[0].object.name}`;
					hits[k] = Math.min(hits[k] || Infinity, r2(h[0].distance));
				}
			}
		items.push(`${m.name} ${r2(near)}-${r2(farD)}`);
	}
	const bp = badge ? badge.getWorldPosition(new THREE.Vector3()) : null;
	return {
		place,
		podVisible: !!pod && shown(pod),
		farScale: far ? r2(far.scale.x) : null,
		badge: bp ? { shown: shown(badge), dist: r2(bp.distanceTo(E)), parent: badge.parent && badge.parent.name } : null,
		items,
		inFront: hits,
	};
}
