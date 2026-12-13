/**
 * @file Scene 3 - from crack to clot (owner: lesson-designer; SCENES C
 * "Scene 3", budget 4:00; T-006 step 1c: the STEP SCRIPTS, written against
 * the engine API; the world, sim, device and sound parts are hooks with
 * stubs until Wave 3B).
 *
 * Completion conditions (SCENES; every one by a deliberate action, rule 1):
 *   S3-01  choose "watch it here" or "watch it as a diagram" (one button
 *          "continue" when the per-headset preset is the diagram)
 *   S3-91  (diagram version) "next" on 4 figure pages (glass closed: NOT a
 *          calm state; monitor LIVE; page 4's hints start after the flow
 *          bar has fallen)
 *   S3-02  choose one of three cards (P3), "next"
 *   S3-03  replay-dial step; scan a stuck platelet; "next" on the shape
 *          caption and on "you predicted / you saw"
 *   S3-04  (DEEPEN) replay-dial step ("minutes later", 5.9 s); scan the
 *          clot (a thread); "next" on the fibrin caption
 *   S3-05  replay-dial step ("later", 12.0 s, then 4 s of quiet); "next"
 *          on 3 caption pages (demo: the first only), the first "next"
 *          dimmed until the quiet has passed
 *   S3-06  "next"; choose P3b; clock-dial step x3 with a caption each
 *          ("next" on the third); "next" on the P3b feedback; choose the
 *          call ("wait": the kind line, then the call again); "next".
 *          Demo form: part 1 and the call only. Skip form: S3-06.pan.4
 *          and the call counts as made
 *   S3-07  choose the gap word, "save to log"; "more" / "next"
 *   S3-08  (EXTRA, OFF by default until the physician agrees: Q-11)
 *   S3-90  (teacher preset `s3=skip`) "next", "continue"
 * Versions (UI-93): `s3=diagram` / `s3=skip` link presets, the student's
 * choice in S3-01, or the calm panel's "as a diagram" (Wave 3B: needs an
 * engine divert of the running step, see the hand-back). The version is
 * NEVER written to the log: every step whose presence would reveal it is
 * `private` (engine).
 *
 * Update 01 plan only (`u01=1`; SCENES U.5; not on short, demo or
 * `s3=skip`; on the diagram route after S3-06):
 *   S3-11  back in the room: press on the grandfather's heart, "next":
 *          `select(Model_Heart_Patient) && select(UI_Next)`
 *   S3-12  (MAIN, ruling L-1) two time-dial marks with their feedback,
 *          "next" through the takeaway: `dial(Cockpit_TimeDial) == mark 2
 *          && page == last`
 *   Until the room, the hearts and the time dial exist (Wave B2) each
 *   exhibit press is a "next" press (src/scenes/u01-exhibits.js stubs).
 *
 * Text: SCRIPT sections 10 and 32 through src/lesson/strings.js and the
 * page builders of src/ui/story-pages.js only.
 */
import {
	BUTTONS,
	P3B_CARDS,
	P3_CARDS,
	S3_RECAP,
	announcePage,
	bridge3Page,
	callPage,
	cap,
	cap2,
	clockSkipPage,
	diagramPage,
	full,
	fullLines,
	p3Page,
	p3bPage,
	recapPage,
} from '../ui/story-pages.js';
import { STRINGS, fill, lines } from '../lesson/strings.js';
import { charsOf, hinter, runOnClock, withStubs } from './pages.js';
import { exhibitAction, roomCaption, stepBadge, u01Exhibits } from './u01-exhibits.js';
import { isDemo, scene3PresetFromLocation } from '../lesson/route.js';
import { playCue, setBed, setHeart } from '../audio/engine.js';
import { replayNote, slowNote, stripContent } from './strip-values.js';
import { createRunClock } from '../core/run-clock.js';
import { emergencyValues } from '../lesson/emergency.js';

const MAG = 20000;
/**
 * Caption place of S3-03..S3-05: the STANDARD caption (UI_RULES J.12 ruling
 * 1, the slope stage: the tear and the caught platelets stand above it,
 * elevation -2.5 to +10, the art moves the tear up the deposit face; the
 * upper wall-work caption would cover them).
 */
const WALL_WORK = false;
/** S3-05: 4 s of heartbeat only (3 s on the demo); sim QUIET_SECONDS. */
const QUIET_S = 4;
const QUIET_DEMO_S = 3;

/**
 * The world of Scene 3 as the script sees it (Wave 3B: src/scenes/world3.js
 * from the owners' parts; until then stubs, listed by `todo()`):
 *   show(on), setCalm(calm)     composition; hide moving things (RC-12)
 *   cueCap()                    bio: the cap outlined for the 2 s cue (RC-15);
 *                               after cue + tear (core replay dial / sim
 *                               TEAR) the world emits { type: 'tear-end' }
 *   scanTarget(kind)            core aim cone over sim's clot schedule:
 *                               'platelet-active' | 'fibrin' | null; a take
 *                               emits { type: 'scan', kind, action: true }
 *   setStage(i)                 sim createClotStages + bio clot: jump to the
 *                               state after stage i (skip path, S3-90)
 *   closeChannel()              lesson map slot: the channel closes (FOOT)
 *   resetWorld()                "start this scene again" (UI-51, QA M-5): clot
 *                               READY, tear closed, map clot 0, monitor story
 *                               off, under ONE world fade; Promise
 *   Nlabel()                    sim/bio thinning N (~520)
 *   KF()                        bio: the fibrin enlargement drawn (P-7)
 *   clockKey()                  sim: the clock label in force (S1 G.6:
 *                               slowMotion | slowMotionWaitsCut |
 *                               modelAnimation | replay); onClockKey(fn)
 *                               when it changes
 *   replayR()                   sim: the replay factor of its stretches
 *                               (F-154, REPLAY; the label's one source)
 */
const WORLD3_HOOKS = {
	show: undefined,
	setCalm: undefined,
	cueCap: undefined,
	scanTarget: undefined,
	setStage: undefined,
	closeChannel: undefined,
	resetWorld: () => Promise.resolve(),
	replayAudio: () => false,
	Nlabel: () => 520,
	KF: () => 10,
	clockKey: () => 'slowMotion',
	replayR: () => 47,
};

/**
 * @param {{ stage, log, route, world3?, devices3?, replayStages?, K? }} env
 * devices3: replayDial (core createReplayDial: set, show, setHinted,
 *   runTail(s), skipTo(i); emits { type: 'replaydial', index, action } at a
 *   press and { type: 'replay-end', index } at the end of its stage),
 *   clockDial (core createClockDial; emits { type: 'clockdial', index,
 *   action }), scanPlate (instruments createScanPlate: setCell(kind) with
 *   'platelet-active' and 'net' copies from bio), wallSlot (lesson, Wave
 *   3B: the heart-wall diagram in the read-out slot, setMark(i), show),
 *   session (core session-state: setCalmOffer, setGlassClosed),
 *   monitor (core: setFlowStory(level, seconds) -> Promise)
 */
export function createScene3(env) {
	const { stage, log, route } = env;
	const W = withStubs(env.world3, 'world3', WORLD3_HOOKS);
	const dev = env.devices3 || {};
	const replay = withStubs(dev.replayDial, 'replayDial', { set: undefined, setLimit: undefined, show: undefined, setHinted: undefined, runTail: () => Promise.resolve(), skipTo: () => Promise.resolve() });
	const clock = withStubs(dev.clockDial, 'clockDial', { set: undefined, show: undefined, setHinted: undefined });
	const plate = withStubs(dev.scanPlate, 'scanPlate', { setCell: undefined, show: undefined, setHinted: undefined });
	const wallSlot = withStubs(dev.wallSlot, 'wallSlot', { setMark: undefined, show: undefined });
	const session = withStubs(dev.session, 'session', { setCalmOffer: undefined, setGlassClosed: undefined });
	const monitor = withStubs(dev.monitor, 'monitor', { setFlowStory: () => Promise.resolve() });
	const mapSlot = withStubs(dev.mapSlot, 'mapSlot', { show: undefined, setClot: undefined });
	const demo = isDemo(route);
	const K = env.K || 5000;
	// The replay factor from the sim's own stretches (F-154; QA m-9: one
	// source, never typed): the strip's value and the note of the switch.
	const R = W.replayR();

	/** S3-05's quiet when src/audio does not time it (sound off). */
	const quietRun = createRunClock({ seconds: QUIET_S, name: 'S3-05-quiet' });
	/** 'play' | 'diagram' | 'skip' (UI-93); preset first, then S3-01. */
	let version = 'play';
	/** Update 01 parts (room, hearts, cutaway, time dial; Wave B2). */
	const U = u01Exhibits(env.u01);
	/** U01: S3-01 / S3-02 at the model ("what if"), S3-03 to S3-06 inside,
	 *  S3-11, S3-12, S3-07 back at the model (U.4). */
	const room = U.room.live;
	const atModel = () => room && U.room.inRoom;
	async function goInside() {
		if (!atModel()) return;
		await W.show(true);
		strip();
	}
	let p3 = null;
	let p3b = null;
	let waited = false;

	// Label strip: one clock at a time (F-154), and that clock is the
	// sim's (QA m-21, D-014 default: the strip follows the sim's clock key
	// everywhere): its time value is read from `W.clockKey()` whenever the
	// strip is drawn, and the world calls back when the key changes; the
	// muscle clock of S3-06 while its dial is shown. Notes take turns per
	// page change, never on a timer (UI-48; bio preflight P-6).
	let clockShown = false;
	let turns = [''];
	let turn = 0;
	let fresh = true;
	function timeNow() {
		if (clockShown) return 'sped';
		const key = W.clockKey();
		if (key === 'modelAnimation') return 'model';
		if (key === 'replay') return 'replay';
		if (key === 'slowMotion' || key === 'slowMotionWaitsCut') return 'slow';
		// 'still' (the sim's still exhibit, bio fix-1 review item 6) and any
		// key without a rate: «Зогссон» (STRIP.fld.time.1).
		return 'stopped';
	}
	function showClock(on) {
		clockShown = !!on;
		clock.show(on);
	}
	function strip(notes = turns) {
		if (notes !== turns) {
			turns = notes;
			turn = 0;
			fresh = true;
		}
		if (atModel()) return;
		stage.setStrip(stripContent({ mag: MAG, time: timeNow(), K, N: W.Nlabel(), R, note: turns[turn % turns.length] }));
	}
	function nextTurn() {
		// The first note of a new list is shown first (P-6).
		if (fresh) {
			fresh = false;
			return;
		}
		if (turns.length < 2) return;
		turn++;
		strip();
	}
	const NOTE = (id) => STRINGS[id];
	/** The strip after the blockage (S3-05's end; also the skip paths, the
	 *  bridge S3-90 and the end of S3-91: QA m-18, M-7). */
	const blockedNotes = () => [NOTE('NOTE.note.25'), fill('NOTE.note.6', { KF: W.KF() })[0], NOTE('NOTE.note.21')];
	/** The strip while the net is in view (S3-04, S3-05's stage). */
	const netNotes = () => [NOTE('NOTE.note.7'), fill('NOTE.note.6', { KF: W.KF() })[0], NOTE('NOTE.note.21'), NOTE('NOTE.note.20')];

	/** The world after the blockage, as S3-90 and the skip of S3-05 leave
	 *  it: clot at stage 3, the map's channel closed, the monitor's flow
	 *  story at zero, the calm panels' monitor lines (QA M-7). */
	async function blockedWorld() {
		W.setStage(3);
		W.closeChannel();
		await monitor.setFlowStory(0, 0);
		session.setCalmOffer({ monitorLines: true });
		strip(blockedNotes());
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
	const playing = () => version === 'play';

	const steps = [
		{
			id: 'S3-01',
			tier: 'SHORT',
			target: 20,
			offered: () => version !== 'skip',
			async run(ctx) {
				// U01: the "what if" frame at the model (today's state).
				if (room) await U.room.backToModel('S3-01', { model: 'today', patient: 'a' });
				if (version === 'diagram') {
					// The per-headset preset: the page says what is coming; one
					// button (no choice is offered that would not be honoured).
					const p = announcePage();
					p.content.buttons = [BUTTONS.CONTINUE];
					await through(ctx, p, 'continue');
					return;
				}
				show(ctx, announcePage(), { hint: { button: 's3-scene' } });
				const e = await ctx.waitPress('s3-scene', 's3-diagram');
				// Same sound, same pulse for both (SOUND_LIST H.5): the stage's
				// press cue; nothing else that a neighbour could hear.
				version = e.id === 's3-diagram' ? 'diagram' : 'play';
				if (playing()) session.setCalmOffer({ diagram: true });
			},
		},
		{
			id: 'S3-91',
			tier: 'SHORT',
			target: 40,
			private: true,
			offered: () => version === 'diagram',
			async run(ctx) {
				// P3 is not asked here; "no prediction" as after a skip, so
				// the log does not tell the versions apart (UI-93).
				log.predict('P3', null);
				// Reached by a divert from a played step: nothing stays armed.
				W.scanTarget(null);
				replay.show(false);
				plate.show(false);
				session.setGlassClosed('diagram', true);
				for (let n = 1; n <= 3; n++) await through(ctx, diagramPage(n));
				// Page 4: the flow bar falls while the needle beats on; the
				// hints start only after the fall (rule 2: watched first).
				stage.show('figure', diagramPage(4).content);
				ctx.page({ type: 'watch', chars: 0, hints: false });
				playCue('SND-S3-OCCLUDE');
				// The bed falls to nothing with the bar; the heartbeat goes on
				// ALONE (SOUND_LIST B.8; the reading duck stays with the page).
				setBed({ flow: 0, space: 'artery', muffle: 1 }, 4);
				await monitor.setFlowStory(0, 4);
				setHeart('ALONE');
				await through(ctx, diagramPage(4));
				// QA M-7: the world shows what the drawings told (the blocked
				// artery, still) BEFORE the glass opens, as S3-90 does.
				await blockedWorld();
				session.setGlassClosed('diagram', false);
			},
			async skip() {
				await blockedWorld();
				session.setGlassClosed('diagram', false);
			},
		},
		{
			id: 'S3-02',
			tier: 'SHORT',
			target: 15,
			private: true,
			offered: playing,
			async run(ctx) {
				strip([NOTE('NOTE.note.25')]);
				show(ctx, p3Page(), { type: 'predict', hint: { line: STRINGS['PRED.h1.1'], button: 'p3-1' } });
				const e = await ctx.wait((x) => x.type === 'press' && /^p3-/.test(x.id));
				p3 = lines(P3_CARDS.find((c) => c.id === e.id).row).join(' ');
				log.predict('P3', p3);
				playCue('SND-PRED-COMMIT');
				await through(ctx, p3Page(e.id, [BUTTONS.NEXT]));
			},
			async skip() {
				p3 = STRINGS['PRED.fbr.2'];
				log.predict('P3', null);
			},
		},
		{
			id: 'S3-03',
			tier: 'SHORT',
			target: 40,
			private: true,
			offered: playing,
			async run(ctx) {
				await goInside();
				replay.set(0);
				// One stage per step: the dial cannot run ahead of the script.
				replay.setLimit(1);
				replay.show(true);
				// The read-out slot holds one instrument (UI-46): the scan
				// plate replaces the map for the scans of S3-03 / S3-04.
				mapSlot.show(false);
				plate.show(true);
				plate.setCell(null);
				show(ctx, cap('S3-03.cap.1', { wallWork: WALL_WORK }), { hint: { line: STRINGS['S3-03.h1.1'], plate: replay } });
				await ctx.wait((x) => x.type === 'replaydial' && x.index === 1);
				// RC-15: 2 s cue (cap outlined, soft tone), then the tear, side-on.
				W.cueCap();
				playCue('SND-S3-CUE');
				strip([NOTE('NOTE.note.19')]);
				show(ctx, cap('S3-03.cap.2', { wallWork: WALL_WORK }), { type: 'watch' });
				await ctx.wait((x) => x.type === 'tear-end');
				playCue('SND-S3-CRACK');
				// The capture: slow motion, waiting cut out (F-154 clock 1). P-5
				// (a): the catching protein drawn in the world (tethers), so
				// NOTE.note.20 takes turns with NOTE.note.13.
				strip([slowNote(K), NOTE('NOTE.note.13'), NOTE('NOTE.note.20')]);
				W.scanTarget('platelet-active');
				show(ctx, cap('S3-03.cap.3', { wallWork: WALL_WORK }), { type: 'find', hint: { line: STRINGS['S3-03.cap.3'], plate } });
				await ctx.wait((x) => x.type === 'scan' && x.kind === 'platelet-active');
				W.scanTarget(null);
				playCue('SND-S3-PLATELET');
				plate.setCell('platelet-active');
				// The replay switches BEFORE the shape changes (F-154).
				strip([replayNote(R), NOTE('NOTE.note.20'), NOTE('NOTE.note.21')]);
				replay.runTail(2.6);
				await through(ctx, cap('S3-03.fbr.1', { wallWork: WALL_WORK }));
				// Routes without S3-04: the tail plays stage 2 while the page
				// is read, and the net comes onto the plate the moment it ends
				// (QA M-4: it must be SEEN; it stays through S3-05's first page).
				// A restart cancels the run (ok false): nothing is set then.
				const tail = routeHasS304()
					? null
					: replay.runTail(5.9).then((ok) => {
							if (!ok) return;
							// The tail played stage 2: the pointer stands at its mark.
							replay.set(2);
							plate.setCell('net');
							strip([fill('NOTE.note.6', { KF: W.KF() })[0], NOTE('NOTE.note.7'), NOTE('NOTE.note.21'), NOTE('NOTE.note.20')]);
						});
				await through(ctx, full('S3-03.fbr.2', [BUTTONS.NEXT], { values: { P3: p3 || STRINGS['PRED.fbr.2'] } }));
				if (tail) await tail;
			},
			async skip(ctx) {
				await goInside();
				W.scanTarget(null);
				await replay.skipTo(routeHasS304() ? 1 : 2);
				W.setStage(routeHasS304() ? 1 : 2);
				mapSlot.show(false);
				plate.show(true);
				plate.setCell(routeHasS304() ? 'platelet-active' : 'net');
				// QA m-18: the strip shows the replay clock the skip has set,
				// with the notes of the played path's end of this step.
				if (routeHasS304()) strip([replayNote(R), NOTE('NOTE.note.20'), NOTE('NOTE.note.21')]);
				else strip([fill('NOTE.note.6', { KF: W.KF() })[0], NOTE('NOTE.note.7'), NOTE('NOTE.note.21'), NOTE('NOTE.note.20')]);
				await through(ctx, full('S3-03.fbr.2', [BUTTONS.NEXT], { values: { P3: p3 || STRINGS['PRED.fbr.2'] } }));
			},
		},
		{
			id: 'S3-04',
			tier: 'DEEPEN',
			target: 30,
			private: true,
			offered: playing,
			async run(ctx) {
				await goInside();
				replay.setLimit(2);
				show(ctx, cap2('S3-04.cap.1', 'S3-04.cap.2', { wallWork: WALL_WORK }), { hint: { line: STRINGS['S3-03.h1.1'], plate: replay } });
				await ctx.wait((x) => x.type === 'replaydial' && x.index === 2);
				strip(netNotes());
				playCue('SND-S3-FIBRIN');
				ctx.page({ type: 'watch', chars: 0, hints: false });
				await ctx.wait((x) => x.type === 'replay-end' && x.index === 2);
				W.scanTarget('fibrin');
				show(ctx, cap('S3-04.cap.3', { wallWork: WALL_WORK }), { type: 'find', hint: { line: STRINGS['S3-04.cap.3'], plate } });
				await ctx.wait((x) => x.type === 'scan' && x.kind === 'fibrin');
				W.scanTarget(null);
				plate.setCell('net');
				await through(ctx, cap('S3-04.fbr.1', { wallWork: WALL_WORK }));
			},
			async skip(ctx) {
				await goInside();
				W.scanTarget(null);
				await replay.skipTo(2);
				W.setStage(2);
				plate.setCell('net');
				strip(netNotes());
				await through(ctx, cap('S3-04.fbr.1', { wallWork: WALL_WORK }));
			},
		},
		{
			id: 'S3-05',
			tier: 'SHORT',
			target: 35,
			private: true,
			offered: playing,
			async run(ctx) {
				await goInside();
				replay.setLimit(3);
				// The net stays on the plate until the dial press (QA M-4: on
				// the routes without S3-04 it came in at the end of S3-03);
				// then the map takes the read-out slot back and the channel
				// closes there.
				show(ctx, cap('S3-05.cap.1', { wallWork: WALL_WORK }), { hint: { line: STRINGS['S3-03.h1.1'], plate: replay } });
				await ctx.wait((x) => x.type === 'replaydial' && x.index === 3);
				plate.show(false);
				W.closeChannel();
				strip(netNotes());
				// The red stage, 12 s: read while it plays; "next" dimmed.
				const c2 = cap('S3-05.cap.2', { wallWork: WALL_WORK });
				stage.show('caption', { ...c2.content, button: { ...c2.content.button, dimmed: true } });
				ctx.page({ type: 'watch', chars: charsOf(c2.content), hints: false });
				const fall = monitor.setFlowStory(0, 4);
				await ctx.wait((x) => x.type === 'replay-end' && x.index === 3);
				await fall;
				playCue('SND-S3-OCCLUDE');
				// From the blockage to the end of S4-06 every calm panel says
				// the monitor is paused and the heart goes on (CALM.pan.3).
				session.setCalmOffer({ monitorLines: true });
				strip(blockedNotes());
				// The quiet: "next" lights when src/audio's quiet has passed
				// (`nextLive`, which also holds the full quiet again after a
				// calm state); the lesson's clock is the fallback (sound off).
				// The fallback is a run clock (QA m-8, J.11 ruling 1): a calm
				// state holds the full quiet again.
				const quiet = demo ? QUIET_DEMO_S : QUIET_S;
				if (W.replayAudio()) {
					const heard = ctx.wait((x) => x.type === 'quiet-end');
					heard.catch(() => {});
					const timed = runOnClock(ctx, stage, quietRun, quiet + 2);
					timed.catch(() => {});
					await Promise.race([heard, timed]);
					quietRun.cancel();
				} else await runOnClock(ctx, stage, quietRun, quiet);
				await through(ctx, c2);
				if (demo) return;
				await through(ctx, cap('S3-05.cap.3', { wallWork: WALL_WORK }));
				await through(ctx, cap('S3-05.cap.4', { wallWork: WALL_WORK }));
			},
			async skip(ctx) {
				await goInside();
				await replay.skipTo(3);
				plate.show(false);
				await blockedWorld();
				await through(ctx, cap('S3-05.cap.2', { wallWork: WALL_WORK }));
			},
		},
		{
			id: 'S3-06',
			tier: 'SHORT',
			target: 70,
			offered: () => version !== 'skip',
			async run(ctx) {
				replay.show(false);
				plate.show(false);
				mapSlot.show(false);
				// Never carried into S3-06 (a divert that did not reach S3-91).
				session.setGlassClosed('diagram', false);
				session.setCalmOffer({ diagram: false, monitorLines: true });
				await through(ctx, full('S3-06.pan.1'));
				if (!demo) {
					show(ctx, p3bPage(), { type: 'predict', hint: { line: STRINGS['PRED.h1.1'], button: 'p3b-1' } });
					const e = await ctx.wait((x) => x.type === 'press' && /^p3b-/.test(x.id));
					p3b = lines(P3B_CARDS.find((c) => c.id === e.id).row).join(' ');
					log.predict('P3b', p3b);
					playCue('SND-PRED-COMMIT');
					await through(ctx, p3bPage(e.id, [BUTTONS.NEXT]));
					// The muscle clock: turned by hand, no factor (F-154 clock 3).
					clock.set(0);
					showClock(true);
					strip([NOTE('NOTE.note.11')]);
					wallSlot.setMark(0);
					wallSlot.show(true);
					// Before the first press the instruction is the hint row
					// itself (SCRIPT has no caption for it; hand-back note).
					const clockHint = { line: STRINGS['S3-06.h1.1'], plate: clock };
					show(ctx, { kind: 'caption', content: { mark: 'none', lines: [STRINGS['S3-06.h1.1']] } }, { hint: clockHint });
					for (let m = 1; m <= 3; m++) {
						await ctx.wait((x) => x.type === 'clockdial' && x.index === m);
						playCue('SND-S3-CLOCK');
						wallSlot.setMark(m);
						// Mark 1 holds the minutes "in animal experiments"; the
						// step cannot be left before the mark-3 call sentence.
						if (m < 3) show(ctx, cap(`S3-06.cap.${m}`), { hint: clockHint });
						else await through(ctx, cap('S3-06.cap.3'));
					}
					showClock(false);
					// The sim's clock again (the replay, QA label-strip S3-06).
					strip();
					await through(ctx, full('S3-06.fbr.1', [BUTTONS.NEXT], { values: { P3b: p3b } }));
				}
				await theCall(ctx);
			},
			async skip(ctx) {
				showClock(false);
				mapSlot.show(false);
				wallSlot.setMark(3);
				wallSlot.show(true);
				// The skip form: the clock's three captions on one page; then
				// the call counts as made (SCENES S3-06 "Skip").
				await through(ctx, clockSkipPage());
				log.firstChoice('S3-06', 'skipped');
			},
		},
		{
			// Update 01: back at the model, the hearts after the blockage.
			id: 'S3-11',
			tier: 'MAIN',
			target: 25,
			routes: ['main'],
			private: true,
			u01: 'only',
			completes: 'select(Model_Heart_Patient) && select(UI_Next)',
			offered: () => version !== 'skip',
			async run(ctx) {
				await U.room.backToModel('S3-11', { model: 'blocked', patient: 'c', exhibit: 'hearts' });
				U.cutaway.setState('blocked');
				U.hearts.setState('patient', 'c');
				if (room) U.room.setWhatIfCalm(true);
				// ROOM.cap.1 with the HEARTS' own magnification (never 40x).
				const rc = roomCaption(U, 'S3-11');
				if (rc) await through(ctx, rc);
				await exhibitAction(ctx, stage, U.hearts, {
					page: cap('S3-11.cap.1'),
					match: (e) => e.type === 'press' && e.id === 'Model_Heart_Patient',
					arm: (on) => U.hearts.armSelect(on),
					what: 'select:patient',
				});
				// A caption with "next" (SCRIPT section 34): the hearts stay
				// in view above it.
				await through(ctx, cap('S3-11.fbr.1', { next: true }));
			},
			async skip(ctx) {
				await U.room.backToModel('S3-11', { model: 'blocked', patient: 'c', exhibit: 'hearts' });
				U.hearts.setState('patient', 'c');
				if (room) U.room.setWhatIfCalm(true);
				await through(ctx, cap('S3-11.fbr.1', { next: true }));
				// QA m-5: the next step (S3-12) is about the cutaway.
				if (room) U.room.setExhibit('cutaway');
			},
		},
		{
			// Update 01: the teacher's step 4 - a fragment, and a crack that
			// heals (MAIN since round 3, ruling L-1).
			id: 'S3-12',
			tier: 'MAIN',
			target: 30,
			routes: ['main'],
			private: true,
			u01: 'only',
			completes: 'dial(Cockpit_TimeDial) == mark 2 && page == last',
			offered: () => version !== 'skip',
			async run(ctx) {
				await U.room.backToModel('S3-12', { model: 'blocked', patient: 'c' });
				if (room) {
					U.room.setExhibit('cutaway');
					U.room.setWhatIf(true);
				}
				U.timeDial.set(0);
				U.timeDial.show(true);
				try {
					// QA M-2: STEP.ttl.4 with BOTH lines of S3-12.cap.1 (a value
					// caption keeps one BODY line): the explain layout, its
					// title the step badge (SCENES U.3), no button (the time
					// dial is the action).
					const badge = stepBadge(4);
					const first = { kind: 'full', content: { title: badge ? [badge] : undefined, body: lines('S3-12.cap.1'), buttons: [] } };
					U.timeDial.setLimit(1);
					await exhibitAction(ctx, stage, U.timeDial, {
						page: first,
						match: (e) => e.type === 'timedial' && e.index === 1,
						what: 'timedial:1',
						hint: { plate: U.timeDial },
					});
					// Mark 1 (bio Wave C B1, F-190 round 5): an EARLIER moment.
					// Under one world fade (never a visible shrinking of the
					// clot, ART_BIBLE K.2.5 state 11) the model shows a partial
					// clot with blood flowing past; the grandfather's heart at
					// rest with only the 2-3 spots in the overlay code (state
					// a-spots); then the piece breaks off and is carried out
					// through the far end (6 s lapse, model blood hidden).
					ctx.page({ type: 'watch', chars: 0, hints: false });
					if (room) {
						stage.show(null);
						await U.room.fadeTo({ model: 'fragment', patient: 'a-spots', whatIf: true });
						U.cutaway.startFragment();
					} else {
						U.cutaway.setState('fragment');
						U.hearts.setState('patient', 'a-spots');
					}
					await through(ctx, cap('S3-12.fbr.1', { next: true }));
					U.timeDial.setLimit(2);
					await exhibitAction(ctx, stage, U.timeDial, {
						page: cap('S3-12.cap.2'),
						match: (e) => e.type === 'timedial' && e.index === 2,
						what: 'timedial:2',
						hint: { plate: U.timeDial },
					});
					// Mark 2 (F-191 round 5): ANOTHER small crack healed, the
					// deposit a step thicker; the heart at rest, no spots;
					// the "what if" frame stays (NOTE.note.33).
					ctx.page({ type: 'watch', chars: 0, hints: false });
					if (room) {
						stage.show(null);
						await U.room.fadeTo({ model: 'healed', patient: 'a', whatIf: true });
					} else {
						U.cutaway.setState('healed');
						U.hearts.setState('patient', 'a');
					}
					await through(ctx, cap('S3-12.fbr.2', { next: true }));
					await through(ctx, full('S3-12.pan.1'));
				} finally {
					U.timeDial.show(false);
				}
			},
			async skip(ctx) {
				if (room) {
					U.room.setExhibit('cutaway');
					await U.room.fadeTo({ model: 'healed', patient: 'a', whatIf: true });
				} else {
					await U.room.backToModel('S3-12', { model: 'healed', patient: 'a' });
					U.cutaway.setState('healed');
				}
				await through(ctx, full('S3-12.pan.1'));
			},
		},
		{
			id: 'S3-07',
			tier: 'MAIN',
			target: 20,
			offered: () => version !== 'skip',
			async run(ctx) {
				if (room) await U.room.backToModel('S3-07', {});
				wallSlot.show(false);
				const q = recapPage('S3-07.pan.1', S3_RECAP);
				show(ctx, q, { hint: { button: 'gap-1' } });
				for (;;) {
					const e = await ctx.wait((x) => x.type === 'press' && /^gap-/.test(x.id));
					log.firstChoice('S3-07', e.id);
					if (e.id === 'gap-1') break;
					stage.show('question', { ...q.content, lines: lines('S3-07.fbw.1'), gap: false });
					ctx.again();
				}
				log.recap('S3', STRINGS[S3_RECAP[0]]);
				await through(ctx, full('S3-07.log.1', [BUTTONS.SAVE]), 'save');
				playCue('SND-LOG-SAVE');
				log.save();
				// "Save" (19) and "more" (6) do not fit one row (22).
				show(ctx, fullLines([STRINGS['NAV.fbr.1']], [{ id: 'more', label: STRINGS['S3-07.btn.1'], side: 'left' }, BUTTONS.NEXT]), { hint: { button: 'next' } });
				const e = await ctx.waitPress('more', 'next');
				if (e.id === 'more') await through(ctx, full('S3-07.pan.2'));
			},
			async skip(ctx) {
				log.recap('S3', null);
				await through(ctx, full('S3-07.log.1', [BUTTONS.SAVE]), 'save');
			},
		},
		{
			id: 'S3-08',
			tier: 'EXTRA',
			target: 25,
			private: true,
			// OFF in the default build until the physician agrees (Q-11).
			offered: () => playing() && env.s308 === true,
			async run(ctx) {
				show(ctx, cap('S3-08.cap.1'), { hint: { plate: replay } });
				await ctx.wait((x) => x.type === 'replaydial' && x.index === 4);
				strip([NOTE('S3-08.note.1')]);
				await through(ctx, cap('S3-08.cap.1'));
			},
		},
		{
			id: 'S3-90',
			tier: 'SHORT',
			target: 20,
			private: true,
			offered: () => version === 'skip',
			async run(ctx) {
				await blockedWorld();
				await through(ctx, bridge3Page(1));
				await through(ctx, bridge3Page(2), 'continue');
			},
		},
	];

	/** S3-06 part 4: the call. "Wait" gives the kind line and offers the
	 *  call again; both calls get the same warm sound (SND-S3-CALL). */
	async function theCall(ctx) {
		show(ctx, callPage(), { hint: { button: 'call-1' } });
		for (;;) {
			const e = await ctx.wait((x) => x.type === 'press' && /^call-/.test(x.id));
			log.firstChoice('S3-06', e.id === 'call-1' ? 'call' : 'wait');
			if (e.id === 'call-1') break;
			waited = true;
			stage.show('question', callPage({ replace: lines('S3-06.fbw.1'), chosen: 'call-2' }).content);
			ctx.again();
		}
		playCue('SND-S3-CALL');
		log.set('waitedFirst', waited);
		await through(ctx, full('S3-06.fbr.2'));
	}

	/** Whether S3-04 will run on this route (DEEPEN: main only; the pace
	 *  keeper may still drop it - Wave 3B reads the engine's decision). */
	function routeHasS304() {
		return route === 'main';
	}

	function reset() {
		quietRun.cancel();
		replay.set(0);
		replay.show(false);
		clock.set(0);
		showClock(false);
		plate.show(false);
		wallSlot.show(false);
		// The section map in the read-out slot from the scene's start
		// (preview review M-2).
		mapSlot.setClot(0);
		mapSlot.show(true);
		const preset = env.scene3Preset || scene3PresetFromLocation();
		version = preset;
		p3 = null;
		p3b = null;
		waited = false;
		turns = [''];
		turn = 0;
		fresh = true;
		session.setCalmOffer({ diagram: version === 'play', monitorLines: false });
	}

	stage.onCalm((calm, s) => {
		W.setCalm(calm);
		// The calm panel's "as a diagram" (UI-24, RC-16): the glass stays
		// closed (session-state) and the scene goes on at S3-91.
		if (!calm && s && s.cause === 'calm-diagram' && active && playing()) {
			version = 'diagram';
			session.setCalmOffer({ diagram: false });
			if (env.divert) env.divert('S3-91');
		}
	});
	let active = false;
	if (env.world3 && env.world3.onNlabel) env.world3.onNlabel(() => active && strip());
	if (env.world3 && env.world3.onClockKey) env.world3.onClockKey(() => active && strip());

	return {
		id: 3,
		budget: 240,
		steps,
		async enter() {
			active = true;
			// U01: Scene 3 opens at the model; S3-03 goes inside.
			if (!room) W.show(true);
			reset();
			strip([slowNote(K)]);
		},
		async exit() {
			active = false;
			session.setCalmOffer({ diagram: false });
			replay.show(false);
			showClock(false);
			mapSlot.show(false);
			wallSlot.show(false);
			plate.show(false);
			stage.show(null);
		},
		async restart() {
			// UI-51 / QA M-5: the world back to S3-01's state under one world
			// fade (Scene 4's pattern), then the script and the devices.
			await W.resetWorld();
			reset();
		},
		/** The "wait" choice of S3-06 sizes the dead part in S4-06 (G-07). */
		get waitedFirst() {
			return waited;
		},
		todo: () => ({
			world3: [...W.todo],
			replayDial: [...replay.todo],
			clockDial: [...clock.todo],
			scanPlate: [...plate.todo],
			wallSlot: [...wallSlot.todo],
			session: [...session.todo],
			monitor: [...monitor.todo],
			mapSlot: [...mapSlot.todo],
		}),
		/** For the S3-90 bridge's call line (the one string). */
		emergency: emergencyValues(),
		u01Todo: () => U.todo(),
	};
}
