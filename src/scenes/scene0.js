/**
 * @file Scene 0 - Lobby and fit check (owner: lesson-designer; SCENES C
 * "Scene 0", budget 4:00): S0-01 fit check, S0-02 writing hand, S0-03 the
 * calm view, S0-04 the patient and the artery down the front, S0-05 the
 * first prediction P0, S0-06 the dial descent in four world fades.
 *
 * Completion conditions (SCENES; all by a deliberate action, rule 1):
 *   S0-01  press on the card with the matching number (or, after the
 *          second failure, the named button "go on": `fit_unconfirmed`)
 *   S0-02  press on "left hand" or "right hand"
 *   S0-03  calm view entered by a press, then "continue" on the calm panel
 *   S0-04  "next" on the patient card (a figure page without lines),
 *          "next" on the story page (S0-04.pan.1, three BODY lines since
 *          Update 01: the explain layout, SCRIPT section 31), press on
 *          Cockpit_Heart_LAD, "next" on both name captions
 *   S0-05  press on one of the four cards, then "next" on the feedback
 *          page (a full panel: the card page has no room for its two
 *          lines, the cards and a button row; QA M-3)
 *   S0-06  four presses on the dial (the micrometre page with "next" after
 *          the third), then "next" on the last-mark captions. Marks 10x
 *          and 100x keep S0-06.cap.1 as their caption (their rows .cap.2,
 *          .cap.3 are retired by Update 01, SCRIPT 32.6; the strip carries
 *          the new magnification); the red cell
 *          of the last mark is ringed from S0-06.cap.5 to S0-06.fbr.2, and
 *          on S0-06.fbr.2 the predicted object stands beside it as a grey
 *          outline at real size
 * Update 01 plan only (`u01=1`; SCENES U.5; src/lesson/plan-u01.js):
 *   S0-07  press the supply target of the heart pad, "next", choose P0h,
 *          press the stairs target, "next" through the feedback and the
 *          takeaway: `select(UI_Heart_Supply) && predict(P0h) &&
 *          select(UI_Heart_Stairs) && page == last` (demo: no P0h)
 *   S0-09  "next"; «Бодит цус» named (S0-09.cap.3): "next" OR the stand
 *          pressed on (then S0-09.fbr.1, "next"); press the magnifier
 *          station upstream, "next" (the lens closes at completion):
 *          `select(UI_Next) && (select(UI_Next) || true_blood(on)) &&
 *          magnifier_open(Model_Cutaway_Station_1) && select(UI_Next)`
 *          (demo: no .cap.1 / .cap.3 and the stand stays hidden; SCRIPT
 *          section 36)
 *   Wave B2 (src/scenes/u01-room.js): the model room is Scene 0's world
 *   (world0's heart and marks 0-2 are not shown); S0-04 page 2 is the LAD
 *   on EITHER beating heart; S0-06 starts at the model's 40x (mark 2 of
 *   the face, S0-06.cap.6) and goes 1000x, 20 000x (two presses).
 * Text: SCRIPT sections 6 and 32 through src/lesson/strings.js only.
 */
import { MAG_MARKS, stripContent, thinNote } from './strip-values.js';
import { NEXT, caption, cardText, nextButton, pressThrough, showPage, termOf } from './pages.js';
import { ROOM_FOG, applyEnvironment } from '../render/environment.js';
import { STRINGS, fill, lines } from '../lesson/strings.js';
import { blurPicture, controllerPicture, numberPicture, objectPicture, patientPicture } from '../ui/pictures.js';
import { enterAudioRoom, magStep, playCue, setHeart, setTimeMode } from '../audio/engine.js';
import { exhibitAction, u01Exhibits } from './u01-exhibits.js';
import { startWorldFade, whenWorldFadeIdle } from '../core/fade.js';
import { HAZE } from '../bio/haze.js';
import { isDemo } from '../lesson/route.js';
import { notifySceneStart } from '../render/governor.js';
import { requestFoveation } from '../render/foveation.js';
import { setBioLightPreset } from '../bio/lighting.js';
import { setHeartbeatRest } from '../core/session-state.js';
import { setScaleRodVisible } from '../core/cockpit.js';


/** bio m-13: the stairs shortfall is in free view this long before the
 *  feedback panel covers the hearts. */
const SHORTFALL_HOLD_S = 3;

function randomFit() {
	const pick = () => 100 + Math.floor(Math.random() * 900);
	const n = pick();
	const others = new Set();
	while (others.size < 2) {
		const m = pick();
		if (m !== n && String(m)[0] !== String(n)[0]) others.add(m);
	}
	const numbers = [n, ...others];
	for (let i = numbers.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[numbers[i], numbers[j]] = [numbers[j], numbers[i]];
	}
	return { n, numbers };
}

/**
 * @param {{ stage: object, world0: object, world1: object, log: object,
 *   scene: THREE.Scene, cockpit: THREE.Object3D, isOffered: (id) => boolean }} env
 */
export function createScene0(env) {
	const { stage, world0, world1, p0Outlines, log, scene, cockpit, interactions } = env;
	let heartArmed = false;
	let p0 = null;
	let p0Kind = null;
	let p0h = null;
	const demo = isDemo(env.route);
	/** Update 01 parts (hearts, pad, cutaway, magnifier; Wave B2). */
	const U = u01Exhibits(env.u01);
	/** The model room is the world of Scene 0 (U01, Wave B2): world0's
	 *  heart and marks 0-2 are not shown; the dial starts at the model's
	 *  40x (mark 2 of the five-mark face) and goes 1000x, 20 000x. */
	const room = U.room.live;
	const FIRST_MARK = room ? 2 : 0;
	// The room's backdrop; the last dial mark turns it to the haze colour.
	const roomBackground = scene.background && scene.background.isColor ? scene.background.clone() : null;
	let monitorShown = false;

	// The three artery targets of S0-04 (flat quads facing E).
	for (const key of ['LAD', 'RCA', 'CX']) {
		const mesh = world0.targets[key];
		interactions.registerTarget({
			id: `heart-${key}`,
			mesh,
			enabled: () => heartArmed,
			onPress: () => stage.emit({ type: 'press', id: `heart-${key}`, action: true }),
		});
	}

	function showMonitor() {
		if (monitorShown) return;
		monitorShown = true;
		stage.monitor.group.visible = true;
		setHeartbeatRest('scene0-intro', false);
		// U01: the grandfather's heartbeat at the stands (SOUND_LIST I).
		if (room) setHeart('STAND');
		else setHeart('LIFE', 0);
	}

	/**
	 * Strip of dial mark `mark`. Marks 0-3 are still MODEL pictures: time
	 * value «Загвар» (bio review M-1); thinning «—» where no cells are
	 * drawn (marks 0-2) and «1/1» for the smear of mark 3, drawn as a thin
	 * layer at true density (Simplification 36, M-2). The last mark is the
	 * artery with time stopped.
	 */
	function stripAt(mark) {
		if (room && mark < 3) {
			U.room.setExhibit('cutaway');
			U.room.pushStrip();
			return stage.stripContent;
		}
		const mag = MAG_MARKS[mark];
		const last = mark === MAG_MARKS.length - 1;
		const N = last ? world1.labels.Nlabel : mark === 3 ? 1 : 0;
		return stripContent({
			mag,
			time: last ? 'stopped' : 'model',
			N,
			note: last ? thinNote(N) : STRINGS['NOTE.note.25'],
		});
	}

	function setAnchorMarks(ring, kind = null) {
		world1.setAnchorRing(ring);
		p0Outlines.show(kind);
	}

	/** World swap of dial mark `index` (in the frame the fade is complete,
	 *  UI-10): a still picture; the last mark is the artery, time stopped. */
	function applyMark(index) {
		const last = index === MAG_MARKS.length - 1;
		if (room && index >= 3) U.room.leave({ environment: last ? 'inside' : 'room' });
		world0.show(last || (room && index < 3) ? -1 : index);
		world1.show(last);
		if (last && room) {
			world1.setTime('stopped');
			setTimeMode('stopped');
			setHeartbeatRest('time-stopped', true);
			requestFoveation('artery');
			setScaleRodVisible(cockpit, true);
		} else if (last) {
			if (scene.fog) {
				scene.fog.near = HAZE.near;
				scene.fog.far = HAZE.far;
				scene.fog.color.set(HAZE.farColor);
			}
			if (scene.background && scene.background.isColor) scene.background.set(HAZE.farColor);
			world1.setTime('stopped');
			setTimeMode('stopped');
			setHeartbeatRest('time-stopped', true);
			requestFoveation('artery');
			setScaleRodVisible(cockpit, true);
		}
		if (!(room && index < 3)) stage.setStrip(stripAt(index));
	}

	function resetWorld() {
		if (room) {
			// The model room in today's state, the lens closed, nothing
			// offered (U.4); the strip comes with the first exhibit step.
			applyEnvironment(scene, 'room');
			setBioLightPreset('room');
			world0.show(-1);
			U.room.showNow({ model: 'today', patient: 'a', exhibit: 'cutaway', whatIf: false });
			U.cutaway.offerTrueBlood(false);
		} else {
			if (scene.fog) {
				scene.fog.near = ROOM_FOG.near;
				scene.fog.far = ROOM_FOG.far;
			}
			if (roomBackground) scene.background.copy(roomBackground);
			world0.show(0);
		}
		world0.setHighlight(null);
		world1.show(false);
		stage.magDial.reset();
		stage.magDial.group.visible = false;
		setScaleRodVisible(cockpit, false);
		stage.setStrip(null);
		// D-033 (1): the room's strip stands from the first frame (the
		// model's cells are drawn, so NOTE.note.30 with them).
		if (room) U.room.pushStrip();
		setHeartbeatRest('time-stopped', false);
		setAnchorMarks(false);
	}

	const steps = [
		{
			id: 'S0-01',
			tier: 'SHORT',
			target: 90,
			async run(ctx) {
				let fails = 0;
				for (;;) {
					const fit = randomFit();
					const cards = fit.numbers.map((n) => ({ id: `fit-${n}`, label: [], picture: numberPicture(n) }));
					cards.push({ id: 'fit-blur', label: lines('S0-01.card.1'), picture: blurPicture });
					showPage(
						ctx,
						stage,
						'cards',
						{ lines: lines('S0-01.pan.1'), testLine: fill('S0-01.fld.1', { FIT: fit.n })[0], cards },
						{ type: 'find' },
					);
					const e = await ctx.wait((x) => x.type === 'press' && /^fit-/.test(x.id));
					if (e.id === `fit-${fit.n}`) {
						log.set('fit', fails ? `ok-after-${fails}` : 'ok');
						playCue('SND-UI-DONE');
						return;
					}
					// A wrong card is information, not a mistake: neutral sound.
					fails++;
					if (fails >= 2) {
						showPage(ctx, stage, 'full', { body: [STRINGS['S0-01.pan.5']], buttons: [{ id: 'fit-go-on', label: STRINGS['S0-01.btn.1'] }] });
						await ctx.waitPress('fit-go-on');
						log.set('fit', 'fit_unconfirmed');
						return;
					}
					for (const id of ['S0-01.pan.2', 'S0-01.pan.3', 'S0-01.pan.4'])
						await pressThrough(ctx, stage, 'full', { body: lines(id), buttons: [nextButton()] });
				}
			},
			async skip() {
				log.set('fit', 'fit_unconfirmed');
			},
		},
		{
			id: 'S0-02',
			tier: 'MAIN',
			target: 15,
			async run(ctx) {
				showPage(
					ctx,
					stage,
					'full',
					{
						title: [STRINGS['S0-02.ttl.1']],
						body: lines('S0-02.pan.1'),
						buttons: [
							{ id: 'hand-left', label: STRINGS['S0-02.btn.1'], side: 'left' },
							{ id: 'hand-right', label: STRINGS['S0-02.btn.2'] },
						],
					},
					{ hint: { line: STRINGS['S0-02.h1.1'], button: 'hand-right' } },
				);
				const e = await ctx.waitPress('hand-left', 'hand-right');
				const side = e.id === 'hand-left' ? -1 : 1;
				stage.setControlSide(side);
				log.set('hand', side < 0 ? 'left' : 'right');
			},
			async skip() {
				log.set('hand', 'right-default');
			},
		},
		{
			id: 'S0-03',
			tier: 'SHORT',
			target: 20,
			async run(ctx) {
				stage.bar.setHinted('calm', true);
				stage.setCalmLines(lines('S0-03.pan.2'));
				try {
					showPage(ctx, stage, 'figure', {
						picture: { ...controllerPicture, widthDeg: 24 },
						lines: lines('S0-03.pan.1'),
						term: termOf('S0-03.pan.1'),
					});
					await ctx.wait((x) => x.type === 'mode' && x.mode === 'calm' && x.action);
					stage.bar.setHinted('calm', false);
					await ctx.waitPress('calm-continue');
				} finally {
					stage.bar.setHinted('calm', false);
					stage.setCalmLines(null);
				}
				await pressThrough(ctx, stage, 'full', { body: [STRINGS['S0-03.fbr.1']], buttons: [nextButton()] });
			},
		},
		{
			id: 'S0-04',
			tier: 'MAIN',
			target: 35,
			async run(ctx) {
				showMonitor();
				// Update 01: S0-04.pan.1 has three lines (Bat, his grandfather,
				// the mission): a figure page holds two (C.2a), so the patient
				// card stands on a figure page WITHOUT lines and the story on
				// an explain page (the S2-05 map pattern).
				await pressThrough(ctx, stage, 'figure', {
					picture: { ...patientPicture([STRINGS['S0-04.card.1'], STRINGS['S0-04.card.2']]), widthDeg: 30 },
					lines: [],
					buttons: [nextButton()],
				});
				await pressThrough(ctx, stage, 'full', { body: lines('S0-04.pan.1'), buttons: [nextButton()] });
				if (room) {
					// U01: the artery down the front on EITHER beating heart
					// (SCENES U.6); hint 2 = the hearts' dashed locator rings.
					U.room.setExhibit('hearts');
					U.room.pushStrip();
					U.room.armLad(true);
					const world = { on: () => U.room.hintLad(true), off: () => U.room.hintLad(false) };
					showPage(ctx, stage, 'caption', caption('S0-04.cap.1'), { type: 'find', hint: { line: STRINGS['S0-04.h1.1'], world } });
					try {
						await ctx.wait((x) => x.type === 'press' && x.id === 'heart-LAD');
					} finally {
						U.room.armLad(false);
					}
					U.room.hintLad(true);
					await pressThrough(ctx, stage, 'caption', caption('S0-04.fbr.1'));
					await pressThrough(ctx, stage, 'caption', caption('S0-04.fbr.2'));
					U.room.hintLad(false);
					return;
				}
				heartArmed = true;
				const cap = caption('S0-04.cap.1');
				const world = { on: () => world0.setHighlight('LAD'), off: () => world0.setHighlight(null) };
				showPage(ctx, stage, 'caption', cap, { type: 'find', hint: { line: STRINGS['S0-04.h1.1'], world } });
				try {
					for (;;) {
						const e = await ctx.wait((x) => x.type === 'press' && /^heart-/.test(x.id));
						if (e.id === 'heart-LAD') break;
						const wrong = e.id === 'heart-RCA' ? 'S0-04.fbw.1' : 'S0-04.fbw.2';
						stage.show('caption', { ...cap, lines: [STRINGS[wrong], cap.lines[1]] });
						ctx.again();
					}
				} finally {
					heartArmed = false;
				}
				world0.setHighlight('LAD');
				await pressThrough(ctx, stage, 'caption', caption('S0-04.fbr.1'));
				await pressThrough(ctx, stage, 'caption', caption('S0-04.fbr.2'));
			},
			async skip(ctx) {
				showMonitor();
				heartArmed = false;
				if (room) U.room.armLad(false);
				else world0.setHighlight('LAD');
				await pressThrough(ctx, stage, 'caption', caption('S0-04.fbr.1'));
			},
		},
		{
			// Update 01: the two hearts at rest, then the stairs (P0h).
			id: 'S0-07',
			tier: 'MAIN',
			target: 40,
			u01: 'only',
			completes: 'select(UI_Heart_Supply) && predict(P0h) && select(UI_Heart_Stairs) && page == last',
			async run(ctx) {
				showMonitor();
				U.hearts.setState('healthy', 'a');
				U.hearts.setState('patient', 'a');
				if (room) {
					U.room.setExhibit('hearts');
					U.room.pushStrip();
				}
				// The stairs target stays dimmed until P0h is made (U.5).
				const pad = (stairs) => (on) => U.hearts.armPad(on, { stairs });
				const padHint = (k) => ({ setHinted: (on) => U.hearts.hint && U.hearts.hint(on ? k : null) });
				if (!demo) {
					await exhibitAction(ctx, stage, U.hearts, {
						page: { kind: 'caption', content: caption('S0-07.cap.1') },
						match: (e) => e.type === 'press' && e.id === 'UI_Heart_Supply',
						arm: pad(false),
						what: 'supply',
						hint: { line: STRINGS['S0-07.h1.1'], plate: padHint('supply') },
					});
					await pressThrough(ctx, stage, 'caption', caption('S0-07.fbr.1', { withNext: true }));
					// P0h: three sentence answers (.ans.2 the key; .ans.3 the
					// misconception that S0-07.pan.2 answers).
					const rows = ['S0-07.ans.1', 'S0-07.ans.2', 'S0-07.ans.3'];
					const q = { lines: lines('S0-07.pan.1'), kind: 'sentence', answers: rows.map((r, i) => ({ id: `p0h-${i + 1}`, label: STRINGS[r] })) };
					showPage(ctx, stage, 'question', q, { type: 'predict', hint: { line: STRINGS['PRED.h1.1'], button: 'p0h-1' } });
					const e = await ctx.wait((x) => x.type === 'press' && /^p0h-/.test(x.id));
					p0h = STRINGS[rows[Number(e.id.slice(4)) - 1]];
					log.predict('P0h', p0h);
					playCue('SND-PRED-COMMIT');
					await pressThrough(ctx, stage, 'full', { body: [STRINGS['PRED.fbr.1']], buttons: [nextButton()] });
				}
				await exhibitAction(ctx, stage, U.hearts, {
					page: { kind: 'caption', content: caption('S0-07.cap.2') },
					match: (e) => e.type === 'press' && e.id === 'UI_Heart_Stairs',
					arm: pad(true),
					what: 'stairs',
					hint: { plate: padHint('stairs') },
				});
				// Both rates to 100 per minute over about 8 beats (one clock
				// for the hearts, the monitor and the heartbeat: F-188). The
				// instruction goes (QA m-6: it was pressed); the settled
				// shortfall stays in free view for 3 s before any panel
				// covers the hearts (bio m-13).
				stage.show(null);
				ctx.page({ type: 'watch', chars: 0, hints: false });
				await U.hearts.stairs();
				await ctx.sleep(SHORTFALL_HOLD_S);
				await stairsPages(ctx);
				// Back to rest before the next exhibit (12 beats down, F-188).
				U.hearts.setState('patient', 'a');
			},
			async skip(ctx) {
				log.predict('P0h', null);
				U.hearts.setState('patient', 'b');
				stage.show(null);
				await ctx.sleep(SHORTFALL_HOLD_S);
				await pressThrough(ctx, stage, 'full', { body: lines('S0-07.pan.2'), buttons: [nextButton()] });
				U.hearts.setState('patient', 'a');
			},
		},
		{
			// Update 01: the cutaway and the magnifier (the doorway of S0-06).
			id: 'S0-09',
			tier: 'MAIN',
			target: 31,
			u01: 'only',
			completes: 'select(UI_Next) && (select(UI_Next) || true_blood(on)) && magnifier_open(Model_Cutaway_Station_1) && select(UI_Next)',
			async run(ctx) {
				U.cutaway.setState('today');
				if (room) {
					U.room.setExhibit('cutaway');
					U.room.pushStrip();
				}
				const nextPage = (id) => () => showPage(ctx, stage, 'caption', caption(id, { withNext: true }), { hint: { button: NEXT } });
				const isNext = (x) => x.type === 'press' && x.id === NEXT;
				if (!demo) {
					nextPage('S0-09.cap.1')();
					await ctx.wait(isNext);
					// «Бодит цус» (QA M-1, D-033 (3), SCRIPT section 36): offered
					// only from the page that names it (S0-09.cap.3), never
					// before; from here on a free tool in the room, never
					// named again. The page completes by "next" or by the
					// first press "on" (S0-09.fbr.1, then on to S0-09.cap.2;
					// the naming page is never shown again while it is on).
					// The jury demo keeps the stand hidden (section 36; D-033
					// (2)): its honesty labels are the strip's NOTE.note.30 and,
					// with the lens open, NOTE.note.35.
					if (room) U.cutaway.offerTrueBlood(true);
					await withTrueBlood(ctx, nextPage('S0-09.cap.3'), isNext, { onCompletes: true });
				}
				if (U.magnifier.live) {
					U.magnifier.arm('upstream', true);
					try {
						await withTrueBlood(
							ctx,
							() => showPage(ctx, stage, 'caption', caption('S0-09.cap.2'), { hint: { line: STRINGS['S0-09.h1.1'] } }),
							(e) => e.type === 'magnifier' && e.station === 'upstream',
						);
					} finally {
						U.magnifier.arm('upstream', false);
					}
				} else
					await exhibitAction(ctx, stage, U.magnifier, {
						page: { kind: 'caption', content: caption('S0-09.cap.2') },
						what: 'magnifier:upstream',
					});
				try {
					// A caption with "next" (SCRIPT section 34): the lens it
					// names stays in view above it.
					await withTrueBlood(ctx, nextPage('S0-09.fbr.2'), isNext);
				} finally {
					// The lens is closed when S0-09 completes (finding S-11).
					U.magnifier.close();
				}
			},
			async skip(ctx) {
				U.cutaway.setState('today');
				// No «Бодит цус» offer here: a skip does not show the page
				// that names it (SCRIPT section 36 condition 1); if that page
				// was shown before the skip, the stand stays offered.
				U.magnifier.open('upstream');
				try {
					await pressThrough(ctx, stage, 'caption', caption('S0-09.fbr.2', { withNext: true }));
				} finally {
					U.magnifier.close();
				}
			},
		},
		{
			id: 'S0-05',
			tier: 'MAIN',
			target: 20,
			async run(ctx) {
				const ids = ['S0-05.card.1', 'S0-05.card.2', 'S0-05.card.3', 'S0-05.card.4'];
				const kinds = ['rice', 'coin', 'plate', 'table'];
				const cards = ids.map((id, i) => ({ id: `p0-${i + 1}`, label: lines(id), picture: objectPicture(kinds[i]) }));
				const content = { lines: lines('S0-05.pan.1'), cards };
				showPage(ctx, stage, 'cards', content, {
					type: 'predict',
					hint: { line: STRINGS['PRED.h1.1'], button: 'p0-1' },
				});
				const e = await ctx.wait((x) => x.type === 'press' && /^p0-/.test(x.id));
				const k = Number(e.id.slice(3)) - 1;
				p0 = cardText(ids[k]);
				p0Kind = kinds[k];
				log.predict('P0', p0);
				playCue('SND-PRED-COMMIT');
				// QA M-3: the two feedback lines on a full panel of their own
				// (cards with 2-line labels, 2 lines and a button row do not
				// fit the card layout: 515 of 480 mm).
				await pressThrough(ctx, stage, 'full', { body: lines('S0-05.fbr.1'), buttons: [nextButton()] });
			},
			async skip() {
				p0 = STRINGS['PRED.fbr.2'];
				p0Kind = null;
				log.predict('P0', null);
			},
		},
		{
			id: 'S0-06',
			tier: 'SHORT',
			target: 45,
			async run(ctx) {
				showMonitor();
				const dial = stage.magDial;
				// U01: the dial counts up from the model's 40x (mark 2 of the
				// face); the lens of S0-09 is closed (finding S-11).
				if (room) {
					U.magnifier.close();
					dial.set(FIRST_MARK);
				}
				dial.group.visible = true;
				stage.setStrip(stripAt(FIRST_MARK));
				const plate = {
					setHinted: (on) => dial.plate.setState('dial', on ? 3 : 0),
				};
				const dialHint = { line: STRINGS['S0-06.h1.1'], plate };
				stage.setMagStep((index) => {
					applyMark(index);
					magStep(index, 0.35);
					stage.emit({ type: 'dial', index, action: true });
				});
				if (room) {
					// S0-06.cap.6 in place of the retired 100x caption (U.6):
					// «Өсгөлт {MMAG}×» as its BIG value line, the lumen here.
					const l = fill('S0-06.cap.6', { MMAG: String(U.cutaway.mag()), LW: String(U.cutaway.lumenCm()) });
					showPage(ctx, stage, 'caption', { mark: 'none', value: l[0], lines: l.slice(1) }, { hint: dialHint });
				} else showPage(ctx, stage, 'caption', caption('S0-06.cap.1'), { hint: dialHint });
				for (let mark = FIRST_MARK + 1; mark < MAG_MARKS.length; mark++) {
					await ctx.wait((x) => x.type === 'dial' && x.index === mark);
					if (mark === 3) {
						// The micrometre page between the third and the fourth
						// press (SCENES S0-06, SCRIPT R-7): a full panel with
						// the new value in the title's place (C.2a).
						const cap4 = lines('S0-06.cap.4');
						await pressThrough(ctx, stage, 'full', {
							value: cap4[0],
							body: [STRINGS['S0-06.pan.1']],
							term: termOf('S0-06.pan.1'),
							buttons: [nextButton()],
						});
						showPage(ctx, stage, 'caption', caption('S0-06.cap.4'), { hint: dialHint });
					} else if (mark < 3) {
						// Marks 10x and 100x: a new page of the same caption
						// (the hint ladder restarts); the value is on the strip.
						showPage(ctx, stage, 'caption', caption('S0-06.cap.1'), { hint: dialHint });
					}
				}
				dial.group.visible = false;
				// The last mark: its value caption carries "next" (SCRIPT
				// S0-06.cap.5 `btn: next`, bio ruling 2026-12-04). The cell
				// "you saw" is ringed (bio review M-4).
				setAnchorMarks(true);
				try {
					await pressThrough(ctx, stage, 'caption', caption('S0-06.cap.5', { withNext: true }));
					await pressThrough(ctx, stage, 'caption', caption('S0-06.fbr.1'));
					if (p0 !== null) {
						setAnchorMarks(true, p0Kind);
						await pressThrough(ctx, stage, 'full', { body: fill('S0-06.fbr.2', { P0: p0 }), buttons: [nextButton()] });
					}
				} finally {
					setAnchorMarks(false);
				}
			},
			async skip(ctx) {
				// QA m-3: the dial's own path to its last mark: it waits for a
				// running fade, then ONE world fade to the last mark.
				stage.setMagStep((index) => applyMark(index));
				stage.magDial.group.visible = false;
				await stage.magDial.setToLast();
				setAnchorMarks(true);
				try {
					await pressThrough(ctx, stage, 'caption', caption('S0-06.cap.5', { withNext: true }));
				} finally {
					setAnchorMarks(false);
				}
			},
		},
	];

	/**
	 * S0-09: a page waits for its own action OR a press on «Бодит цус» (a
	 * free tool, D-033 (3)); switching it ON shows S0-09.fbr.1 (a caption
	 * with "next": the opaque red face stays in view above it), then the
	 * page again. Returns the page's own event.
	 * `onCompletes` (S0-09.cap.3, the page that names the stand): a press
	 * "on" completes the page - after S0-09.fbr.1 it returns that event
	 * and the page is NOT shown again (SCRIPT section 36 condition 2).
	 */
	async function withTrueBlood(ctx, showFn, pred, { onCompletes = false } = {}) {
		for (;;) {
			showFn();
			const e = await ctx.wait((x) => pred(x) || (x.type === 'true-blood' && x.action));
			if (e.type !== 'true-blood') return e;
			if (e.on) {
				await pressThrough(ctx, stage, 'caption', caption('S0-09.fbr.1', { withNext: true }));
				if (onCompletes) return e;
			}
		}
	}

	/** S0-07 after the stairs: the feedback (demo: lines 2-3 only, SCENES
	 *  B.4) and the takeaway. */
	async function stairsPages(ctx) {
		const fb = fill('S0-07.fbr.2', { P0h: p0h || STRINGS['PRED.fbr.2'] });
		// QA m-1: «Чиний таамаглал: {P0h}» with a sentence answer is wider
		// than a BODY line (847 of 824.7 mm): the row's lead stands as the
		// title and the answer as BODY line 1 (same words, one page).
		const lead = fill('S0-07.fbr.2', { P0h: '' })[0].trim();
		const answer = p0h || STRINGS['PRED.fbr.2'];
		const content = demo ? { body: fb.slice(1) } : { title: [lead], body: [answer, ...fb.slice(1)] };
		await pressThrough(ctx, stage, 'full', { ...content, buttons: [nextButton()] });
		await pressThrough(ctx, stage, 'full', { body: lines('S0-07.pan.2'), buttons: [nextButton()] });
	}

	return {
		id: 0,
		budget: 240,
		steps,
		async enter() {
			notifySceneStart();
			requestFoveation('still');
			resetWorld();
			monitorShown = false;
			stage.monitor.group.visible = false;
			setHeartbeatRest('scene0-intro', true);
			setHeart('OFF');
			// U01: the session starts in the room, no heartbeat yet, the
			// cutaway's flow sound on (api-audio).
			if (room) enterAudioRoom({ heart: false, modelFlow: 1 });
			p0 = null;
			p0Kind = null;
			p0h = null;
		},
		async exit() {
			stage.show(null);
			stage.setMagStep(() => {});
		},
		async restart() {
			// The swap under a fade (UI-10): wait for a running one first.
			await whenWorldFadeIdle();
			await startWorldFade({ onSwap: () => resetWorld() });
		},
		/** At boot, before the warm-up: the still room of S0-01. */
		boot() {
			resetWorld();
		},
		todo: () => ({ u01: U.todo() }),
		NEXT,
	};
}
