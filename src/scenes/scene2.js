/**
 * @file Calm pause 1 and Scene 2 - the deposit over decades (owner:
 * lesson-designer; SCENES C "Calm pause 1" (1:00) and "Scene 2" (6:00);
 * T-006 step 1c: the STEP SCRIPTS, written against the engine API; the
 * world, sim, device and sound parts are hooks with stubs until Wave 3B).
 *
 * Completion conditions (SCENES; every one by a deliberate action, rule 1):
 *   C1-01  "continue" after 45 s on the pause panel (the glass opaque,
 *          monitor PAUSED; a calm state: mode 'pause')
 *   S2-01  press the marked wall (`Artery_Wall_ScanZone`), "next" on the
 *          two caption pages (the map outlined, then the window)
 *   S2-02  choose one of three cards (P2), "next" on the recorded page
 *   S2-03  "next" on the first-use page, ONE age-dial step (run 6.0 s),
 *          "next" on the two mechanism figure pages and the streak caption
 *   S2-04  ("go in" after the cell has stuck and the first page), aim +
 *          trigger on each of the 4 droplets, "next" twice, "leave the
 *          wall", "next" on page 2
 *   S2-05  two age-dial steps (35, 45; the demo too, from mark 25: its
 *          caption S2-11.cap.4 "press twice", since S2-05.cap.1 / .cap.5
 *          are retired), "next" on the mark-45 caption, the map figure
 *          page and the P2 page
 *   S2-06  the age-dial steps from 45 to today (one run to 52 with the
 *          T-006 marks; 55 and 65 with the Update 01 schedule of F-153:
 *          the run to 55 under the "press again" line S2-05.h1.1, the run
 *          to 65 under S2-06.cap.1), "next" on 3 pages (map, the
 *          core, the inset; SCENES says page == 2: see story-pages.js)
 *   S2-11  (Update 01 plan only, `u01=1`; replaces S2-05 + S2-06) four
 *          age-dial steps to today with the pages of SCENES U.5, then the
 *          magnifier on the cap: `dial == 65 && magnifier_open(cap) &&
 *          page == last`. Wave B2: on the cutaway in the room (the dial on
 *          AGE_SCHEDULE_U01, 15 -> 65 in five runs; the lens on the cap)
 *   (S2-07 is retired as a Scene 2 step, SCENES U.7: its cards and run
 *   are S5-03 of the Update 01 plan, src/scenes/scene5.js.)
 *   S2-08  choose the gap word, "save to log"
 *   S2-09  (EXTRA) choose (P2x), press the tracer, "next"
 *   S2-90  (short route only) "next", "continue"
 * Routes: main all; short S2-90 only (no Scene 2 step is SHORT); demo /
 * demo5 S2-02, S2-04 (from `S2-04.cap.0`, 3 droplets, no term pages),
 * S2-05 (from mark 25). Calm pause 1: main only.
 *
 * Text: SCRIPT sections 8-9 through src/lesson/strings.js and the page
 * builders of src/ui/story-pages.js only.
 */
import { AGE_MARKS, AGE_RUN_SECONDS } from '../core/time-dials.js';
import {
	BUTTONS,
	P2_CARDS,
	S2_RECAP,
	ageCaption,
	branchFigure,
	cap,
	capInsetFigure,
	full,
	mapFigure,
	mechanismFigure,
	p2Page,
	pause1Page,
	questionPage,
	recapPage,
	recorded,
} from '../ui/story-pages.js';
import { STRINGS, fill, lines } from '../lesson/strings.js';
import { ageClock, slowNote, stripContent } from './strip-values.js';
import { charsOf, hinter, runOnClock, withStubs } from './pages.js';
import { exhibitAction, roomCaption, stepBadge, u01Exhibits } from './u01-exhibits.js';
import { playCue, setBed } from '../audio/engine.js';
import { PLAQUE_STATES_S1 } from '../ui/story-pictures.js';
import { createCalmPause } from './calm-pause.js';
import { createRunClock } from '../core/run-clock.js';
import { isDemo } from '../lesson/route.js';

const MAG = 20000;
const PAUSE_S = 45;
/** S2-09: the tracer redraws in 4 steps of 1 s. */
const TRACER_STEPS = 4;
/**
 * Dial marks by age, from their one source (src/sim/params.js AGE_MARKS
 * through core time-dials; QA m-9: never typed as indices). The T-006
 * schedule is 15, 25, 35, 45, 52; Update 01 (D-023, F-153 as amended) is
 * 15, 25, 35, 45, 55, 65. TODAY is the last mark of either.
 */
const markOf = (ages, age, fallback) => {
	const i = ages.indexOf(age);
	return i >= 0 ? i : fallback;
};
/** Droplets of the white-cell task: 4 (demo: 2; SCENES B.4 sixth
 *  revision "TWO droplets (was three)", D-033 (2) demo trim). */
const DROPLETS = 4;
const DROPLETS_DEMO = 2;

/**
 * The world of Scene 2 as the script sees it. Wave 3B builds it in
 * src/scenes/world2.js from the owners' parts; until then every method is
 * a stub (pages.js withStubs) and `todo` lists the ones called.
 *   method                 supplied by (T-006 hand-back, exact names)
 *   show(on)               world2 composition (bio wall + sim flow)
 *   setCalm(calm)          bio/sim: hide moving things (RC-12)
 *   markWallZone(on)       bio: outline `Artery_Wall_ScanZone` (S2-01)
 *   wallZoneTarget(on)     core: the press target on the marked wall
 *                          (interactions plate or scan; emits 'press'
 *                          id 'wall-zone')
 *   openWindow()           bio createWallWindow (true depth, X-09)
 *   setMark(i)             sim plaqueAt(AGE_MARKS[i]) -> bio wall window /
 *                          blocks setSectionState (no run; skip path)
 *   plaqueState(i)         sim plaqueAt as the map's state object
 *                          { age, ri, rl, core, capUm, foam }
 *   setParticles(on)       sim buildLdlSchedule + bio beads (X-07)
 *   particleK()            bio: the enlargement K actually drawn
 *   liftBlock(kind, on)    bio createLiftedBlock ('cell' | 'window') under
 *                          ONE world fade (core startWorldFade); Promise
 *   cellTarget(on)         core: the stuck cell as a press target, emits
 *                          { type: 'cell-select', action: true }
 *   startRoll()            sim createMonocyteTask: FLOWING -> ROLLING;
 *                          the world emits { type: 'cell-stuck' } at
 *                          ARRESTED and { type: 'cell-in' } after ENTERING
 *   armDroplets(n)         sim monocyte droplets + core aim cone: each
 *                          take emits { type: 'droplet', n, action: true }
 *   finishWhiteCell()      sim monocyte skip path (4 swallows in 6 s);
 *                          the cell block comes in under ONE world fade
 *                          when it was not up yet (QA M-8)
 *   resetWorld()           "start this scene again" (UI-51, QA M-5): the
 *                          world back to its first state under ONE world
 *                          fade (blocks down, window closed, age 0, a
 *                          fresh white-cell task, relief); Promise
 *   showFollowers()        sim monocyte followers arrive in the block after
 *                          "leave" (about 5.5 s); Promise (QA m-10)
 *   Nlabel()               sim/bio: thinning N of what is drawn (~520)
 *   clockKey()             sim: the clock label in force (ageLapse while the
 *                          dial runs; realSpeed | shortened | slowMotion;
 *                          any other key is a still exhibit); onClockKey(fn)
 */
const WORLD2_HOOKS = {
	show: undefined,
	setCalm: undefined,
	markWallZone: undefined,
	wallZoneTarget: undefined,
	openWindow: undefined,
	setMark: undefined,
	plaqueState: () => null,
	setParticles: undefined,
	particleK: () => 45,
	liftBlock: () => Promise.resolve(),
	startRoll: undefined,
	cellTarget: undefined,
	armDroplets: undefined,
	finishWhiteCell: () => Promise.resolve(),
	whenSwallowed: () => Promise.resolve(),
	resetWorld: () => Promise.resolve(),
	showFollowers: () => Promise.resolve(),
	Nlabel: () => 520,
	clockKey: () => 'slowMotion',
};

/**
 * Devices of Scene 2 (src/core, through Wave 3B):
 *   ageDial      core createAgeDial (`Cockpit_AgeDial`): set(i),
 *                setLimit(n), skipTo(i) -> Promise, show(on), setHinted;
 *                emits { type: 'agedial', index, action: true } at a
 *                press and { type: 'agerun-end', index } when its run ends
 *                (the heartbeat rests during a run: core does it)
 *   mapSlot      lesson (Wave 3B): the small map in the read-out slot,
 *                setState(state), setOutlined(on), show(on)
 *   tracer       instruments.createSymbolButton (tracer symbol), emits
 *                'press' id 'tracer'
 */
const DEVICE2_HOOKS = {
	ageDial: undefined,
	mapSlot: undefined,
	tracer: undefined,
};

/**
 * @param {{ stage, log, route, world2?, devices2?, ageRuns? }} env
 */
export function createScene2(env) {
	const { stage, log, route } = env;
	const W = withStubs(env.world2, 'world2', WORLD2_HOOKS);
	const devices = env.devices2 || {};
	const D = withStubs(devices, 'devices2', DEVICE2_HOOKS);
	const dial = withStubs(devices.ageDial, 'ageDial', {
		set: undefined,
		setLimit: undefined,
		skipTo: () => Promise.resolve(),
		show: undefined,
		setHinted: undefined,
	});
	const mapSlot = withStubs(devices.mapSlot, 'mapSlot', { setState: undefined, setOutlined: undefined, show: undefined });
	const tracer = withStubs(devices.tracer, 'tracer', { show: undefined, setHinted: undefined });
	const demo = isDemo(route);
	// The dial's marks from the dial itself (U01: 15 ... 65, AGE_SCHEDULE_
	// U01 of src/sim/params.js; T-006: AGE_MARKS), never typed (QA m-9).
	const AGES = (devices.ageDial && devices.ageDial.ages) || AGE_MARKS;
	const RUNS = AGES === AGE_MARKS ? AGE_RUN_SECONDS : AGES.slice(1).map(() => AGE_RUN_SECONDS[0]);
	const M35 = markOf(AGES, 35, 2);
	const M45 = markOf(AGES, 45, 3);
	const TODAY = AGES.length - 1;
	// The runs the dial plays and their ages, from their one source (core
	// time-dials re-exports src/sim/params.js; QA m-9: never typed here).
	const lapse = ageClock(env.ageRuns || RUNS.map((seconds, i) => ({ years: AGES[i + 1] - AGES[i], seconds })));
	const K = env.K || 5000;

	/** The map state at a dial mark: the sim's, or S1 F.2 as designed (the
	 *  design table has the T-006 marks; its last row stands for today). */
	const stateAt = (i) => W.plaqueState(i) || PLAQUE_STATES_S1[i === TODAY ? PLAQUE_STATES_S1.length - 1 : Math.min(i, PLAQUE_STATES_S1.length - 1)];
	/** Update 01 parts (cutaway, magnifier, room; Wave B2). */
	const U = u01Exhibits(env.u01);
	/** U01: Scene 2 opens at the model (S2-02), goes inside for S2-01 to
	 *  S2-04 and comes back to the model for S2-11 and S2-08 (U.4). */
	const room = U.room.live;
	const atModel = () => room && U.room.inRoom;
	/** The cutaway follows the age dial (S2-11; RC-11 handled by the sim). */
	// The strip names a run as the time-lapse it is (bio Wave C B2, QA M-8:
	// «Секундэд {MO} сар» from the dial's own runs, F-153 round 5).
	if (room && devices.ageDial) devices.ageDial.onAge = (age, running) => U.cutaway.setAge(age, running, running ? lapse : null);
	/** S2-11's lens on the cap: only once the lens shows the cap IN SECTION
	 *  (bio Wave C B3; sim + art build it). Until then S2-11 runs without
	 *  it (SCENES H.2 item 4) and S2-06.cap.2 is not shown. */
	const capLens = () => room && !!U.magnifier.showsCapSection && U.magnifier.showsCapSection();
	/** S2-90 (short route): the cutaway runs 15 -> today in one run. */
	const S290_RUN_S = 5;
	const s290Lapse = ageClock([{ years: AGES[TODAY] - AGES[0], seconds: S290_RUN_S }]);
	const s290Run = createRunClock({
		seconds: S290_RUN_S,
		name: 'S2-90-run',
		onFrame: (t) => {
			if (room) U.cutaway.setAge(AGES[0] + (AGES[TODAY] - AGES[0]) * Math.min(1, t / S290_RUN_S), true, s290Lapse);
		},
	});
	/** Into the artery (one world fade; the room leaves in its covered
	 *  frame, world2.show). */
	async function goInside() {
		if (!atModel()) return;
		await W.show(true);
		strip(restNotes());
	}

	// Label strip (rule 9): values from the build. Every exaggeration in
	// view has its note; the notes of a state take turns, one per page
	// (UI-52; bio preflight P-6, visuals review P-0), the first of a new
	// list first; the age runs start each at the next note of their list.
	let turns = [''];
	let turn = 0;
	let fresh = true;
	let runs = 0;
	let particles = false;
	let block = null; // 'cell' | 'window' | null
	const NOTE = (id) => STRINGS[id];
	const kNote = () => fill('NOTE.note.5', { K: W.particleK() })[0];
	// The time value is the sim's clock (D-014 default; bio fix-1 review
	// item 6): read from `W.clockKey()` whenever the strip is drawn, and the
	// world calls back when the key changes. A key with no rate (the window
	// block over still tissue, the flow hidden with no run) is «Зогссон».
	function timeNow() {
		const key = W.clockKey();
		if (key === 'ageLapse') return 'lapse';
		if (key === 'realSpeed') return 'real';
		if (key === 'shortened') return 'shortened';
		if (key === 'slowMotion') return 'slow';
		// 'still' (the sim's still exhibit, bio fix-1 review item 6) and any
		// key without a rate: «Зогссон» (STRIP.fld.time.1).
		return 'stopped';
	}
	function pushStrip() {
		// At the model the room's strip stands (the cutaway's values).
		if (atModel()) return;
		stage.setStrip(stripContent({ mag: MAG, time: timeNow(), K, N: W.Nlabel(), lapse, note: turns[turn % turns.length] }));
	}
	function strip(list = turns, start = 0) {
		const l = Array.isArray(list) ? list : [list];
		if (l.join('|') !== turns.join('|') || start) {
			turns = l;
			turn = start;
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
	/** At rest: the LDL beads (X-07) and the lifted block (X-23) while in
	 *  view, the typical-ages label of the dial (F-159), slow motion. */
	function restNotes() {
		const l = [];
		if (particles) l.push(kNote(), NOTE('NOTE.note.14'));
		if (block) l.push(NOTE('NOTE.note.27'));
		l.push(NOTE('NOTE.note.12'));
		if (!block) l.push(slowNote(K));
		return l;
	}
	/** During an age run: the flow hidden first, the beads and their tint. */
	function runNotes() {
		const l = [NOTE('NOTE.note.7')];
		if (particles) l.push(kNote(), NOTE('NOTE.note.14'), NOTE('NOTE.note.18'));
		if (block) l.push(NOTE('NOTE.note.27'));
		l.push(NOTE('NOTE.note.12'));
		return l;
	}
	function setParticles(on) {
		particles = !!on;
		W.setParticles(on);
	}
	function lift(kind, on) {
		block = on ? kind : null;
		return W.liftBlock(kind, on);
	}

	function show(ctx, page, { type = 'press', hint = {} } = {}) {
		stage.show(page.kind, page.content);
		ctx.page({ type, chars: charsOf(page.content), hint: hinter(stage, hint) });
		nextTurn();
	}
	async function through(ctx, page, id = 'next') {
		show(ctx, page, { hint: { button: id } });
		await ctx.waitPress(id);
	}
	const figPanel = () => stage.handles.figure.panel;

	/** One age-dial step to mark `to` with its caption page: press, run
	 *  (flow hidden, heartbeat resting: core), end. */
	async function ageStep(ctx, to, page, hintLine, { samePage = false } = {}) {
		// Routes that start later (demo: S2-04) have not shown it yet.
		dial.show(true);
		dial.setLimit(to);
		if (samePage) {
			// The same caption again after a run (nothing new to read).
			stage.show(page.kind, page.content);
			ctx.page({ type: 'press', chars: 0, hint: hinter(stage, { line: hintLine, plate: dial }) });
		} else show(ctx, page, { hint: { line: hintLine, plate: dial } });
		await ctx.wait((e) => e.type === 'agedial' && e.index === to);
		const rl = runNotes();
		strip(rl, runs++ % rl.length || 0);
		ctx.page({ type: 'watch', chars: 0, hints: false });
		await ctx.wait((e) => e.type === 'agerun-end' && e.index === to);
		strip(restNotes());
		mapSlot.setState(stateAt(to));
	}

	let p2 = null;

	// S2-09's tracer: an authored sequence of one step per second on a run
	// clock (QA m-8, UI_RULES J.11 ruling 1).
	let tracerStep = -1;
	const tracerRun = createRunClock({
		seconds: TRACER_STEPS,
		name: 'S2-09-tracer',
		onFrame: (t) => {
			const n = Math.min(TRACER_STEPS, Math.floor(t) + 1);
			if (n === tracerStep) return;
			tracerStep = n;
			stage.show('figure', branchFigure(n).content);
		},
	});

	// C1-01: a proper calm state (mode 'pause'); the 45 s run on the
	// pause's own clock (src/scenes/calm-pause.js). The pause length is a
	// preset (60 / 45 / 0, F.2): "continue" appears after 45 s.
	const calmP1 = createCalmPause({
		stage,
		log,
		id: 'C1-01',
		logKey: 'pause1',
		pages: [(withContinue) => pause1Page(withContinue)],
		seconds: () => (env.pauseSeconds !== undefined ? env.pauseSeconds : PAUSE_S),
		// U01 (SCENES U.4): behind the opaque glass the world swaps from
		// the artery to the room, so Scene 2 opens at the model.
		onCovered: room ? () => U.room.swapBehindGlass({ model: 'age15', patient: 'a', onSwap: () => env.world1 && env.world1.show(false) }) : undefined,
	});
	const pause1 = {
		id: 'C1-01',
		tier: 'MAIN',
		target: 60,
		routes: ['main'],
		run: (ctx) => calmP1.run(ctx),
		skip: () => calmP1.skip(),
	};

	const steps = [
		{
			id: 'S2-01',
			tier: 'MAIN',
			target: 25,
			async run(ctx) {
				await goInside();
				dial.set(0);
				dial.show(true);
				mapSlot.setState(stateAt(0));
				mapSlot.show(true);
				strip(restNotes());
				W.markWallZone(true);
				W.wallZoneTarget(true);
				show(ctx, cap('S2-01.cap.1', { wallWork: true }), { type: 'find', hint: { line: STRINGS['S2-01.h1.1'] } });
				await ctx.waitPress('wall-zone');
				W.wallZoneTarget(false);
				W.markWallZone(false);
				W.openWindow();
				mapSlot.setOutlined(true);
				await through(ctx, cap('S2-01.fbr.1', { wallWork: true }));
				mapSlot.setOutlined(false);
				await through(ctx, cap('S2-01.fbr.2', { wallWork: true }));
			},
			async skip(ctx) {
				await goInside();
				W.markWallZone(false);
				W.wallZoneTarget(false);
				W.openWindow();
				await through(ctx, cap('S2-01.fbr.2', { wallWork: true }));
			},
		},
		{
			id: 'S2-02',
			tier: 'MAIN',
			target: 20,
			async run(ctx) {
				if (room) {
					// U01: asked at the model set back to age 15; ROOM.cap.1
					// first (the cutaway's 40x); the title badge STEP.ttl.2.
					await U.room.backToModel('S2-02', { model: 'age15' });
					const rc = roomCaption(U, 'S2-02');
					if (rc) await through(ctx, rc);
					const q = p2Page();
					const badge = stepBadge(2);
					if (badge) q.content = { ...q.content, title: [badge] };
					show(ctx, q, { type: 'predict', hint: { line: STRINGS['PRED.h1.1'], button: 'p2-1' } });
					const e = await ctx.wait((x) => x.type === 'press' && /^p2-/.test(x.id));
					p2 = lines(P2_CARDS.find((c) => c.id === e.id).row).join(' ');
					log.predict('P2', p2);
					playCue('SND-PRED-COMMIT');
					await through(ctx, p2Page(e.id, [BUTTONS.NEXT]));
					return;
				}
				show(ctx, p2Page(), { type: 'predict', hint: { line: STRINGS['PRED.h1.1'], button: 'p2-1' } });
				const e = await ctx.wait((x) => x.type === 'press' && /^p2-/.test(x.id));
				p2 = lines(P2_CARDS.find((c) => c.id === e.id).row).join(' ');
				log.predict('P2', p2);
				playCue('SND-PRED-COMMIT');
				await through(ctx, p2Page(e.id, [BUTTONS.NEXT]));
			},
			async skip() {
				p2 = STRINGS['PRED.fbr.2'];
				log.predict('P2', null);
			},
		},
		{
			id: 'S2-03',
			tier: 'MAIN',
			target: 40,
			async run(ctx) {
				await goInside();
				// U01: the badge «Алхам 1» again over the particles (SCENES U.3).
				await through(ctx, full('S2-03.pan.1', [BUTTONS.NEXT], { title: room && STRINGS['STEP.ttl.1'] ? 'STEP.ttl.1' : null }));
				setParticles(true);
				strip(restNotes());
				await ageStep(ctx, 1, ageCaption(lapse), STRINGS['S2-03.h1.1']);
				// Nearer form (a): the mechanism on a still figure with its foot.
				for (const n of [1, 2]) {
					const fig = mechanismFigure(figPanel(), n, W.particleK());
					strip(restNotes());
					await through(ctx, fig);
				}
				setParticles(false);
				strip(restNotes());
				await through(ctx, cap('S2-03.cap.4', { wallWork: true }));
			},
			async skip(ctx) {
				await goInside();
				await dial.skipTo(1);
				W.setMark(1);
				setParticles(false);
				mapSlot.setState(stateAt(1));
				await through(ctx, mechanismFigure(figPanel(), 1, W.particleK()));
				await through(ctx, cap('S2-03.cap.4', { wallWork: true }));
			},
		},
		{
			id: 'S2-04',
			tier: 'MAIN',
			target: 70,
			async run(ctx) {
				await goInside();
				if (demo) {
					// Route variant (R-9): the deposit's first use on the demo.
					dial.set(1);
					W.setMark(1);
					// SCRIPT marks it `none`; a page turn needs a press (UI-48).
					await through(ctx, cap('S2-04.cap.0', { wallWork: true, next: true }));
				}
				// The roll at real speed with its two labels (X-15, F-062).
				// B-3: the roll is seen with the flow HIDDEN (still haze, S1 B.4):
				// NOTE.note.15 takes turns with NOTE.note.7.
				W.startRoll();
				strip([NOTE('NOTE.note.15'), NOTE('NOTE.note.7')]);
				show(ctx, cap('S2-04.cap.3', { wallWork: true }), { type: 'watch' });
				await ctx.wait((e) => e.type === 'cell-stuck');
				playCue('SND-S2-ADHERE');
				strip([NOTE('NOTE.note.17'), NOTE('NOTE.note.7')]);
				show(ctx, full('S2-04.pan.1', [{ id: 'go-in', label: STRINGS['S2-04.btn.1'] }]), { hint: { line: STRINGS['S2-04.h1.1'], button: 'go-in' } });
				// "Go in": the panel button, or aim + trigger on the cell
				// itself (SCENES `select(Cell_White_Adherent)`).
				W.cellTarget(true);
				await ctx.wait((x) => (x.type === 'press' && x.id === 'go-in') || x.type === 'cell-select');
				W.cellTarget(false);
				playCue('SND-S2-ENTER');
				// Nearer form (b): the cell block under ONE world fade.
				await lift('cell', true);
				strip([NOTE('NOTE.note.17'), NOTE('NOTE.note.27'), NOTE('NOTE.note.14')]);
				const n = demo ? DROPLETS_DEMO : DROPLETS;
				W.armDroplets(n);
				show(ctx, cap('S2-04.cap.1'), { type: 'find', hint: { line: STRINGS['S2-04.cap.1'] } });
				for (let i = 1; i <= n; i++) {
					await ctx.wait((e) => e.type === 'droplet');
					playCue('SND-S2-ENGULF');
					if (i === 1) show(ctx, cap('S2-04.cap.2'), { type: 'find', hint: { line: STRINGS['S2-04.cap.1'] } });
					else ctx.again();
				}
				W.armDroplets(0);
				if (!demo) await through(ctx, cap('S2-04.fbr.1'));
				// S2-04.fbr.2 speaks of the cell full of droplets: its end
				// state first (every droplet inside, the cell yellowed).
				await W.whenSwallowed(n);
				// D-014 (QA M-3): a caption with its button, not a full page,
				// so the cell it names stays visible above it (text unchanged).
				const named = cap('S2-04.fbr.2');
				named.content.button = { id: 'leave', label: STRINGS['S2-04.btn.2'] };
				show(ctx, named, { hint: { button: 'leave' } });
				await ctx.waitPress('leave');
				// The cell stays and calls others (QA m-10): the followers
				// arrive in the block, watched, before it leaves under its fade.
				stage.show('caption', { ...named.content, button: { ...named.content.button, dimmed: true } });
				ctx.page({ type: 'watch', chars: 0, hints: false });
				playCue('SND-S2-STUCK');
				await W.showFollowers();
				await lift('cell', false);
				strip(restNotes());
				await through(ctx, full('S2-04.pan.2'));
			},
			async skip(ctx) {
				await goInside();
				W.cellTarget(false);
				W.armDroplets(0);
				// The skipped swallows play in the cell block at the shortened
				// clock (QA m-18: the strip follows the skip path too).
				block = 'cell';
				strip([NOTE('NOTE.note.17'), NOTE('NOTE.note.27'), NOTE('NOTE.note.14')]);
				await W.finishWhiteCell();
				await W.showFollowers();
				await lift('cell', false);
				strip(restNotes());
				await through(ctx, full('S2-04.pan.2'));
			},
		},
		{
			id: 'S2-05',
			tier: 'MAIN',
			target: 45,
			async run(ctx) {
				// Nearer form (b): the window block, under one world fade; it
				// stays through S2-06 (standard layout).
				await lift('window', true);
				strip(restNotes());
				// Two presses on every route (the demo arrives at mark 25 from
				// S2-04): S2-11.cap.4 "press twice" stands for the retired
				// S2-05.cap.1 (same words) and S2-05.cap.5.
				await ageStep(ctx, M35, cap('S2-11.cap.4'), STRINGS['S2-05.h1.1']);
				await ageStep(ctx, M45, cap('S2-05.cap.2'), STRINGS['S2-05.h1.1']);
				strip(restNotes());
				await through(ctx, cap('S2-05.cap.3'));
				if (route === 'main' && ctx.ahead() >= 30) await through(ctx, cap('S2-05.cap.4', { next: true }));
				await through(ctx, mapFigure(figPanel(), stateAt(M45)));
				await through(ctx, full('S2-05.pan.1', [BUTTONS.NEXT], { values: { P2: p2 || STRINGS['PRED.fbr.2'] } }));
			},
			async skip(ctx) {
				await lift('window', true);
				await dial.skipTo(M45);
				W.setMark(M45);
				mapSlot.setState(stateAt(M45));
				strip(restNotes());
				await through(ctx, mapFigure(figPanel(), stateAt(M45)));
				await through(ctx, full('S2-05.pan.1', [BUTTONS.NEXT], { values: { P2: p2 || STRINGS['PRED.fbr.2'] } }));
			},
			u01: 'never',
		},
		{
			id: 'S2-06',
			tier: 'MAIN',
			target: 25,
			async run(ctx) {
				await toToday(ctx);
				await showNarrowing(ctx);
			},
			async skip(ctx) {
				await dial.skipTo(TODAY);
				W.setMark(TODAY);
				mapSlot.setState(stateAt(TODAY));
				await showNarrowing(ctx);
			},
			u01: 'never',
		},
		{
			// Update 01 (SCENES U.5): back at the model, the decades pass.
			// Interim form until Wave B2: the window block of S2-05 / S2-06
			// stands in for the cutaway (SCENES U.7: it stays until S2-11 is
			// built) and the cap inset page for the lens.
			id: 'S2-11',
			tier: 'MAIN',
			target: 70,
			u01: 'only',
			// Without the cap lens (bio Wave C B3, until the lens shows the cap
			// in section): `dial(Cockpit_AgeDial) == mark 65 && page == last`.
			completes: 'dial(Cockpit_AgeDial) == mark 65 && magnifier_open(Model_Cutaway_Station_Cap) && page == last',
			async run(ctx) {
				// Back to the model at mark 25 (the streak and the white-cell
				// gathering inside the wall, model scale); ROOM.cap.1 first.
				const back = U.room.backToModel('S2-11', { model: 'age25', onSwap: () => W.show(false) });
				await back;
				const rc = roomCaption(U, 'S2-11');
				const demoRc = demo ? rc : null;
				if (rc && !demo) await through(ctx, rc);
				if (demo) {
					// Demo form: arrives at 45 with the P2 page, two presses.
					// D-033 (2) demo trim: ROOM.cap.1's value line is the BIG
					// line of the press caption S2-11.cap.4 (no page of its
					// own), and both runs go under that one caption.
					await dial.skipTo(M45);
					U.cutaway.setAge(AGES[M45], false);
					await through(ctx, full('S2-05.pan.1', [BUTTONS.NEXT], { values: { P2: p2 || STRINGS['PRED.fbr.2'] } }));
					const press = cap('S2-11.cap.4');
					if (demoRc) press.content = { ...press.content, value: demoRc.content.value };
					await ageStep(ctx, M45 + 1, press, STRINGS['S2-05.h1.1']);
					for (let i = M45 + 2; i <= TODAY; i++) await ageStep(ctx, i, press, STRINGS['S2-05.h1.1'], { samePage: true });
					await through(ctx, cap('S2-11.cap.2', { next: true }));
					return;
				}
				await ageStep(ctx, M35, cap('S2-11.cap.1'), STRINGS['S2-05.h1.1']);
				await ageStep(ctx, M45, cap('S2-05.cap.2'), STRINGS['S2-05.h1.1']);
				await through(ctx, cap('S2-05.cap.3'));
				await through(ctx, full('S2-05.pan.1', [BUTTONS.NEXT], { values: { P2: p2 || STRINGS['PRED.fbr.2'] } }));
				// 55: the throat visibly narrowed; 65 = today.
				await toToday(ctx);
				await through(ctx, cap('S2-11.cap.2', { next: true }));
				if (capLens()) {
					// The magnifier on the cap; the lens holds S2-06.cap.2.
					await exhibitAction(ctx, stage, U.magnifier, {
						page: cap('S2-11.cap.3'),
						match: (e) => e.type === 'magnifier' && e.station === 'cap',
						arm: (on) => U.magnifier.arm('cap', on),
						what: 'magnifier:cap',
					});
					// S2-06.cap.2 only while the lens shows the cap in section.
					if (U.magnifier.capSectionShown) await through(ctx, cap('S2-06.cap.2', { next: true }));
					U.magnifier.close();
				} else if (!room) await through(ctx, capInsetFigure(figPanel(), stateAt(TODAY).capUm || PLAQUE_STATES_S1[PLAQUE_STATES_S1.length - 1].capUm));
				await through(ctx, full('S2-06.pan.1'));
				await through(ctx, full('S2-06.pan.2'));
			},
			async skip(ctx) {
				await U.room.backToModel('S2-11', { model: 'today', onSwap: () => W.show(false) });
				await dial.skipTo(TODAY);
				U.cutaway.setAge(AGES[TODAY], false);
				if (capLens()) U.magnifier.open('cap');
				await through(ctx, full('S2-06.pan.2'));
				if (capLens()) U.magnifier.close();
			},
		},
		{
			id: 'S2-08',
			tier: 'MAIN',
			target: 20,
			async run(ctx) {
				await recap(ctx, 'S2', 'S2-08', S2_RECAP, 'S2-08.fbw.1', 'S2-08.log.1');
			},
			async skip(ctx) {
				log.recap('S2', null);
				await through(ctx, full('S2-08.log.1', [BUTTONS.SAVE]), 'save');
			},
		},
		{
			id: 'S2-09',
			tier: 'EXTRA',
			target: 45,
			async run(ctx) {
				const q = questionPage([STRINGS['S2-09.pan.1']], ['S2-09.ans.1', 'S2-09.ans.2', 'S2-09.ans.3'], { prefix: 'p2x' });
				show(ctx, q, { type: 'predict', hint: { line: STRINGS['PRED.h1.1'], button: 'p2x-1' } });
				const e = await ctx.wait((x) => x.type === 'press' && /^p2x-/.test(x.id));
				const p2x = q.content.answers.find((a) => a.id === e.id).label;
				log.predict('P2x', p2x);
				playCue('SND-PRED-COMMIT');
				await through(ctx, recorded());
				// The tracer button takes the control slot (the dial is done).
				dial.show(false);
				tracer.show(true);
				show(ctx, branchFigure(0), { hint: { line: STRINGS['S2-09.cap.1'], plate: tracer } });
				await ctx.waitPress('tracer');
				tracer.show(false);
				ctx.page({ type: 'watch', chars: 0, hints: false });
				tracerStep = -1;
				await runOnClock(ctx, stage, tracerRun, TRACER_STEPS);
				await through(ctx, full('S2-09.fbr.1', [BUTTONS.NEXT], { values: { P2x: p2x } }));
			},
			async skip() {
				tracer.show(false);
				log.predict('P2x', null);
			},
		},
		{
			id: 'S2-90',
			tier: 'SHORT',
			target: 15,
			routes: ['short'],
			async run(ctx) {
				W.setMark(TODAY);
				if (room) {
					// At the model: the cutaway runs from 15 to today (U.6),
					// one 5 s run labelled as the time-lapse it is (B2).
					await U.room.backToModel('S2-90', { model: 'age15', onSwap: () => W.show(false) });
					stage.show(null);
					ctx.page({ type: 'watch', chars: 0, hints: false });
					try {
						await runOnClock(ctx, stage, s290Run, S290_RUN_S);
					} finally {
						U.cutaway.setAge(AGES[TODAY], false);
					}
					await through(ctx, full('S2-90.pan.1'));
					await through(ctx, full('S2-90.pan.2', [BUTTONS.CONTINUE]), 'continue');
					return;
				}
				await through(ctx, mapFigure(figPanel(), stateAt(TODAY), lines('S2-90.pan.1')));
				await through(ctx, mapFigure(figPanel(), stateAt(TODAY), lines('S2-90.pan.2'), [BUTTONS.CONTINUE]), 'continue');
			},
			async skip(ctx) {
				W.setMark(TODAY);
				if (room) {
					await U.room.backToModel('S2-90', { model: 'today', onSwap: () => W.show(false) });
					await through(ctx, full('S2-90.pan.2', [BUTTONS.CONTINUE]), 'continue');
					return;
				}
				await through(ctx, mapFigure(figPanel(), stateAt(TODAY), lines('S2-90.pan.2'), [BUTTONS.CONTINUE]), 'continue');
			},
		},
	];

	/** A caption of one plain row that SCRIPT marks for no caption button
	 *  (a hint row used as the caption of a further press: S2-05.h1.1). */
	function capLine(id) {
		return { kind: 'caption', content: { mark: 'none', lines: lines(id) } };
	}

	/** The dial from 45 to today. One run with the T-006 marks (to 52,
	 *  under S2-06.cap.1, as before); with the Update 01 marks the run to
	 *  55 goes under the "press again" line S2-05.h1.1 and the run to 65
	 *  under S2-06.cap.1 (shown from 55 on, where the channel has narrowed:
	 *  SCENES U.5 S2-11). */
	async function toToday(ctx) {
		for (let i = M45 + 1; i <= TODAY; i++) await ageStep(ctx, i, i === TODAY ? cap('S2-06.cap.1') : capLine('S2-05.h1.1'), STRINGS['S2-05.h1.1']);
	}

	/** S2-06 pages: the map (channel narrower), the core, the cap inset. */
	async function showNarrowing(ctx) {
		// The bed narrows with the channel (SOUND_LIST S2-06: lumen 1-0.3,
		// the area share of the channel at the station).
		const st = stateAt(TODAY);
		const r0 = PLAQUE_STATES_S1[0].rl;
		setBed({ lumen: Math.max(0.3, Math.min(1, (st.rl / r0) ** 2)) }, 1.5);
		await through(ctx, mapFigure(figPanel(), stateAt(TODAY), lines('S2-06.pan.1')));
		await through(ctx, full('S2-06.pan.2'));
		await through(ctx, capInsetFigure(figPanel(), stateAt(TODAY).capUm || PLAQUE_STATES_S1[PLAQUE_STATES_S1.length - 1].capUm));
		// The window block leaves under a world fade after the last page.
		await lift('window', false);
		strip(restNotes());
	}

	/** Recap protocol (rule 8): the gap question, then the save page. */
	async function recap(ctx, sceneId, stepId, words, fbw, logRow) {
		const q = recapPage(`${stepId}.pan.1`, words);
		show(ctx, q, { hint: { button: 'gap-1' } });
		for (;;) {
			const e = await ctx.wait((x) => x.type === 'press' && /^gap-/.test(x.id));
			log.firstChoice(stepId, e.id);
			if (e.id === 'gap-1') break;
			stage.show('question', { ...q.content, lines: lines(fbw), gap: false });
			ctx.again();
		}
		log.recap(sceneId, STRINGS[words[0]]);
		await through(ctx, full(logRow, [BUTTONS.SAVE]), 'save');
		playCue('SND-LOG-SAVE');
		log.save();
	}

	function reset() {
		tracerRun.cancel();
		s290Run.cancel();
		dial.set(0);
		dial.show(false);
		mapSlot.show(false);
		tracer.show(false);
		setParticles(false);
		W.armDroplets(0);
		p2 = null;
		turns = [''];
		turn = 0;
		runs = 0;
		particles = false;
		block = null;
	}

	stage.onCalm((calm) => W.setCalm(calm));
	let active = false;
	if (env.world2 && env.world2.onNlabel) env.world2.onNlabel(() => active && pushStrip());
	if (env.world2 && env.world2.onClockKey) env.world2.onClockKey(() => active && pushStrip());

	const scene2 = {
		id: 2,
		budget: 360,
		steps,
		async enter() {
			active = true;
			// U01: Scene 2 opens at the model (C1-01 swapped to the room
			// behind its glass); S2-01 goes inside.
			if (!room) W.show(true);
			reset();
			strip(restNotes());
		},
		async exit() {
			active = false;
			dial.show(false);
			mapSlot.show(false);
			stage.show(null);
		},
		async restart() {
			// UI-51 / QA M-5: the world goes back to its first state under
			// one world fade first (Scene 4's pattern), then the script and
			// the devices; enter() runs again after this.
			await W.resetWorld();
			reset();
		},
		/** Hooks still stubbed (Wave 3B; the dev driver lists them). */
		todo: () => ({ world2: [...W.todo], devices2: [...D.todo], ageDial: [...dial.todo], mapSlot: [...mapSlot.todo], tracer: [...tracer.todo], u01: U.todo() }),
	};
	const calmPause1 = {
		id: 'C1',
		budget: 60,
		steps: [pause1],
		async enter() {},
		async exit() {
			stage.show(null);
		},
		async restart() {
			calmP1.reset();
		},
	};
	return { scene2, calmPause1 };
}

