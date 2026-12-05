/**
 * @file Scene 1 - Blood flow (owner: lesson-designer; SCENES C "Scene 1",
 * budget 5:00): S1-01 the time dial, S1-02 to S1-04 scan and name red
 * cell, platelet and white cell, S1-05 the stain (DEEPEN), S1-06 P1 and
 * "show platelets", S1-07 true density (fixed on every route and tier),
 * S1-08 the tracer (EXTRA), S1-09 the recap.
 *
 * Completion conditions (SCENES; all by a deliberate action, rule 1):
 *   S1-01  dial step to real speed, dial step to slow motion, "next"
 *   S1-02  scan a red cell, choose its name ("Улаан эс"), "next"
 *   S1-03  scan a platelet, choose its name, "next"
 *   S1-04  scan a white cell, choose its name, "next" on both pages
 *   S1-05  press "stain", "next" on the figure page, choose the matching
 *          nucleus card, "next"
 *   S1-06  choose one of three cards (P1), "next", press "show platelets",
 *          "next" on "you predicted / you saw"
 *   S1-07  hold "real blood" >= 2 s and release (or tap to start, tap to
 *          stop after >= 2 s), then "next"
 *   S1-08  choose (P1x), "next", press the tracer button, "next" after the
 *          run
 *   S1-09  choose the gap word, then "save to log"
 * Text: SCRIPT section 7 through src/lesson/strings.js only.
 */
import * as THREE from 'three';

import { NEXT, caption, cardText, nextButton, pressThrough, showPage, termOf } from './pages.js';
import { STRINGS, fill, groupDigits, lines } from '../lesson/strings.js';
import { SYMBOLS, createPlateletBars, createScanPlate, createStreakScreen, createSymbolButton, createTimeDial } from './instruments.js';
import { crossSectionPicture, nucleusPicture, shellPicture, stainPicture } from '../ui/pictures.js';
import { getTapMode, onTapMode } from '../core/tap-tab.js';
import { playCue, setDensityHold, setHeart, setTimeMode } from '../audio/engine.js';
import { slowNote, stripContent } from './strip-values.js';
import { K_DEFAULT } from '../sim/params.js';
import { densityForm } from '../render/tier.js';
import { isDemo } from '../lesson/route.js';
import { notifySceneStart } from '../render/governor.js';
import { requestFoveation } from '../render/foveation.js';
import { setHeartbeatRest } from '../core/session-state.js';

const DEG = Math.PI / 180;
const MAG = 20000;
/** SCRIPT NOTE.note.28: a picture "at another magnification" only when its
 *  computed PMAG differs from the strip's by more than a quarter (bio T-005
 *  review M-7). */
const OTHER_MAG_SHARE = 0.25;
/** Scale bar of a figure foot: 5 um keeps the foot inside its 20 characters
 *  (UI-31; QA text-fits 337 of 336 mm with «10 мкм»). */
const FOOT_BAR_UM = 5;
/** Kinds answered by the name question (S1-02.ans.1-3). */
const NAME_ANSWERS = [
	{ id: 'name-red', kind: 'red', row: 'S1-02.ans.1' },
	{ id: 'name-white', kind: 'white', row: 'S1-02.ans.2' },
	{ id: 'name-platelet', kind: 'platelet', row: 'S1-02.ans.3' },
];
/** White-cell types the stain step can describe (S1-05 says "an eater"). */
const STAIN_TYPES = ['neutrophil', 'monocyte'];

function twoFigures(n) {
	const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1));
	return Math.round(n / p) * p;
}

/**
 * @param {{ stage, world1, log, scene, camera, interactions, route }} env
 */
export function createScene1(env) {
	const { stage, world1, log, interactions, route } = env;
	/** Update 01 (`preview=1&u01=1`): the badge «Алхам 1» (STEP.ttl.1,
	 *  SCENES U.3) is the title of the first full panel of Scene 1 that
	 *  the route shows (S1-02.fbr.1; S1-03.fbr.1 on the demo), once. */
	let badge1 = !!env.u01Plan && !!STRINGS['STEP.ttl.1'];
	const fbrPage = (id) => {
		const title = badge1 ? [STRINGS['STEP.ttl.1']] : undefined;
		badge1 = false;
		return { title, body: lines(id), buttons: [nextButton()] };
	};
	const K = K_DEFAULT;

	// Instruments (built once; shown by the steps).
	const timeDial = createTimeDial({
		interactions,
		onStep: (index) => stage.emit({ type: 'timedial', index, action: true }),
	});
	stage.cockpit.add(timeDial.group);
	stage.addSlotObject(timeDial, 'control');

	const scanPlate = createScanPlate({ meshes: world1.scanMeshes });
	stage.cockpit.add(scanPlate.group);
	stage.addSlotObject(scanPlate, 'readout');

	const streaks = createStreakScreen();
	stage.cockpit.add(streaks.group);
	stage.addSlotObject(streaks, 'readout');

	const bars = createPlateletBars();
	stage.cockpit.add(bars.group);
	stage.addSlotObject(bars, 'readout');

	const press = (name) => () => stage.emit({ type: 'press', id: name, action: true });
	const stainBtn = createSymbolButton({ name: 'Cockpit_StainButton', symbol: SYMBOLS.stain, interactions, onPress: press('stain') });
	const plateletBtn = createSymbolButton({ name: 'Cockpit_ShowPlatelets', symbol: SYMBOLS.platelets, interactions, onPress: press('show-platelets') });
	const tracerBtn = createSymbolButton({ name: 'Cockpit_TracerButton', symbol: SYMBOLS.tracer, interactions, onPress: press('tracer') });
	// S1-07: a hold with no end of its own (the release ends it, UI-67).
	let holdStart = -1;
	// "Tap instead of hold" is the session option (src/core/tap-tab.js; the
	// tap tab, the menu, the preset `tap=1`): the lever follows it.
	let tapMode = getTapMode();
	onTapMode((on) => {
		tapMode = on;
		if (densityBtn && densityBtn.target && holdStart < 0) densityBtn.target.kind = on ? 'press' : 'hold';
	});
	const nowS = () => performance.now() / 1000;
	const densityBtn = createSymbolButton({
		name: 'Cockpit_DensityLever',
		symbol: SYMBOLS.density,
		interactions,
		kind: 'hold',
		holdSeconds: 600,
		onHoldProgress: () => {
			if (holdStart < 0) {
				holdStart = nowS();
				stage.emit({ type: 'hold-start' });
			}
			densityBtn.plate.setProgress('Cockpit_DensityLever', Math.min(1, (nowS() - holdStart) / 2));
		},
		onHoldEnd: () => {
			if (holdStart < 0) return;
			const seconds = nowS() - holdStart;
			holdStart = -1;
			densityBtn.plate.setProgress('Cockpit_DensityLever', 0);
			stage.emit({ type: 'hold-end', seconds, action: true });
		},
		onPress: () => {
			// "Tap instead of hold" (UI-67): press to start, press to stop.
			if (!tapMode) return;
			if (holdStart < 0) {
				holdStart = nowS();
				stage.emit({ type: 'hold-start', action: true });
			} else {
				const seconds = nowS() - holdStart;
				holdStart = -1;
				stage.emit({ type: 'hold-end', seconds, action: true });
			}
		},
	});
	for (const b of [stainBtn, plateletBtn, tracerBtn, densityBtn]) {
		stage.cockpit.add(b.mesh);
		stage.addSlotObject(b, 'control');
	}
	const instruments = [timeDial, scanPlate, streaks, bars, stainBtn, plateletBtn, tracerBtn, densityBtn];
	function hideInstruments() {
		for (const i of instruments) i.show(false);
	}

	// The scanner (UI-63): src/core's aim-cone scan. While scanning, a ray
	// that hits no instrument and no panel button is on the scan in every
	// direction (no catch geometry); a caption without a button does not
	// stop it; world1's cone picks the cell and draws its ring.
	let scanning = false;
	interactions.registerScan({
		id: 'scan',
		enabled: () => scanning,
		pick: (origin, dir) => world1.scanCandidate(origin, dir),
		onCandidate: (c) => world1.setCandidate(c),
		onPress: (c) => {
			playCue('SND-SCAN-LOCK');
			stage.emit({ type: 'scan', kind: c.kind, level: c.level, cell: c, action: true });
		},
		onMiss: () => stage.emit({ type: 'scan-miss' }),
	});
	function setScanning(on) {
		scanning = !!on;
		world1.setScanning(scanning);
	}

	// Label strip of Scene 1 (rule 9): values from the build; standing
	// notes take turns from step to step, never on a timer. The thinning is
	// world1's value of what is DRAWN (1/1 in the true-density shell, «—»
	// while the cells are hidden at real speed).
	let timeMode = 'stopped';
	let standing = 0;
	let lastNote = '';
	function strip(note = lastNote) {
		lastNote = note;
		stage.setStrip(stripContent({ mag: MAG, time: timeMode, K, N: world1.labels.Nlabel, note }));
	}
	/** NOTE.note.28 if a figure's PMAG differs by more than a quarter. */
	function figureNote(pmag, otherwise) {
		return Math.abs(pmag - MAG) / MAG > OTHER_MAG_SHARE ? STRINGS['NOTE.note.28'] : otherwise;
	}
	function standingNote() {
		standing++;
		strip(standing % 2 ? STRINGS['NOTE.note.1'] : STRINGS['NOTE.note.25']);
	}

	function setTime(mode) {
		timeMode = mode;
		world1.setTime(mode, K);
		setTimeMode(mode);
		setHeartbeatRest('time-stopped', mode === 'stopped');
		if (mode === 'real') setHeart('REAL');
	}

	/**
	 * Scan one cell of `want`, then the name question (protocol rule 6).
	 * A scan of another kind keeps the scanner open with a line on what to
	 * look for.
	 */
	async function scanAndName(ctx, step, capId, want, hint) {
		// S1-04: the sim's white-cell search assist runs only during the
		// search (S1 D.5, sim 25c3252).
		if (want === 'white') world1.flow.assist.arm(true);
		setScanning(true);
		scanPlate.show(true);
		scanPlate.setCell(null);
		const cap = caption(capId);
		const findHint = {
			line: hint.line,
			world: { on: () => world1.setHintCell(world1.findCell(want, hint.whiteTypes || null)), off: () => world1.setHintCell(null) },
			onLevel: hint.onLevel,
		};
		showPage(ctx, stage, 'caption', cap, { type: 'find', hint: findHint });
		let scanned = null;
		try {
			for (;;) {
				const e = await ctx.wait((x) => x.type === 'scan');
				if (e.kind === want) {
					scanned = e;
					break;
				}
				scanPlate.setCell(e.kind);
				stage.show('caption', { ...cap, hint: hint.wrongScan });
				ctx.again();
			}
		} finally {
			setScanning(false);
			world1.setHintCell(null);
			if (want === 'white') world1.flow.assist.arm(false);
		}
		scanPlate.setCell(want);
		playCue('SND-SCAN-ID', { variant: want });
		const answers = NAME_ANSWERS.map((a) => ({ id: a.id, label: STRINGS[a.row] }));
		const right = NAME_ANSWERS.find((a) => a.kind === want).id;
		let wrong = 0;
		const dimmed = new Set();
		const content = () => ({
			lines: [STRINGS['S1-02.pan.1']],
			answers: answers.map((a) => ({ ...a, state: dimmed.has(a.id) ? 'dimmed' : undefined })),
		});
		showPage(ctx, stage, 'question', content(), { hint: { line: hint.nameLine, button: right } });
		for (;;) {
			const e = await ctx.wait((x) => x.type === 'press' && /^name-/.test(x.id));
			log.firstChoice(step, e.id);
			if (e.id === right) break;
			wrong++;
			if (wrong >= 2) for (const a of answers) if (a.id !== right) dimmed.add(a.id);
			stage.show('question', { ...content(), hint: hint.feature });
			ctx.again();
		}
		playCue('SND-UI-DONE');
		return scanned;
	}

	let scannedWhite = null;
	let p1 = null;

	const steps = [
		{
			id: 'S1-01',
			tier: 'SHORT',
			target: 25,
			async run(ctx) {
				timeDial.set(0);
				timeDial.show(true);
				// The real-speed screen shows only while time runs at real
				// speed (bio review m-7: which clock otherwise?).
				streaks.show(false);
				standingNote();
				const hint = { line: STRINGS['S1-01.h1.1'], plate: timeDial };
				showPage(ctx, stage, 'caption', caption('S1-01.cap.1'), { hint });
				await ctx.wait((x) => x.type === 'timedial' && x.index === 1);
				setTime('real');
				streaks.show(true);
				streaks.play(3);
				strip(STRINGS['NOTE.note.7']);
				showPage(ctx, stage, 'caption', caption('S1-01.cap.2'), { hint });
				await ctx.wait((x) => x.type === 'timedial' && x.index === 2);
				streaks.stop();
				streaks.show(false);
				setTime('slow');
				strip(slowNote(K));
				await pressThrough(ctx, stage, 'caption', caption('S1-01.cap.3', { values: { F: groupDigits(K) } }));
				// UI-52 (d): the monitor note takes over after the factor's
				// sentence (SCRIPT NOTE.note.23 gloss; QA m-8). The next
				// standing note starts the turns again with NOTE.note.1.
				strip(STRINGS['NOTE.note.25']);
				standing = 0;
				// The optional second page, for a student who is ahead of the
				// lesson plan (engine ctx.ahead(); QA m-4).
				if (route === 'main' && ctx.ahead() >= 30) {
					const beat = Math.round((0.857 * K) / 60);
					await pressThrough(ctx, stage, 'caption', caption('S1-01.cap.4', { values: { BEAT: beat } }));
				}
				timeDial.show(false);
				streaks.show(false);
			},
			async skip(ctx) {
				timeDial.set(2);
				streaks.stop();
				streaks.show(false);
				setTime('slow');
				strip(slowNote(K));
				await pressThrough(ctx, stage, 'caption', caption('S1-01.cap.3', { values: { F: groupDigits(K) } }));
				timeDial.show(false);
				streaks.show(false);
			},
		},
		{
			id: 'S1-02',
			tier: 'SHORT',
			target: 30,
			async run(ctx) {
				standingNote();
				await scanAndName(ctx, 'S1-02', 'S1-02.cap.1', 'red', {
					line: STRINGS['S1-02.h1.1'],
					wrongScan: STRINGS['S1-02.h1.1'],
					nameLine: STRINGS['S1-02.fbw.1'],
					feature: STRINGS['S1-02.fbw.1'],
				});
				await pressThrough(ctx, stage, 'full', fbrPage('S1-02.fbr.1'));
			},
			async skip(ctx) {
				scanPlate.show(true);
				scanPlate.setCell('red');
				await pressThrough(ctx, stage, 'full', fbrPage('S1-02.fbr.1'));
			},
		},
		{
			id: 'S1-03',
			tier: 'SHORT',
			target: 30,
			async run(ctx) {
				standingNote();
				await scanAndName(ctx, 'S1-03', 'S1-03.cap.1', 'platelet', {
					line: STRINGS['S1-03.h1.1'],
					wrongScan: STRINGS['S1-03.fbw.1'],
					nameLine: STRINGS['S1-03.fbw.1'],
					feature: STRINGS['S1-03.fbw.1'],
				});
				await pressThrough(ctx, stage, 'full', fbrPage('S1-03.fbr.1'));
				if (isDemo(route)) scanPlate.show(false);
			},
			async skip(ctx) {
				scanPlate.show(true);
				scanPlate.setCell('platelet');
				await pressThrough(ctx, stage, 'full', fbrPage('S1-03.fbr.1'));
			},
		},
		{
			id: 'S1-04',
			tier: 'MAIN',
			target: 35,
			async run(ctx) {
				standingNote();
				// Hint 1 is a drawn arrow towards the nearest white cell.
				const arrow = (level) => {
					if (level !== 1) return;
					const c = world1.findCell('white');
					if (!c) return;
					const p = world1.positionOf(c, new THREE.Vector3());
					const yaw = Math.atan2(p.x, -p.z) / DEG;
					const elev = Math.atan2(p.y - 1.2, Math.hypot(p.x, p.z)) / DEG + 8;
					const shown = stage.shown;
					if (shown && shown.kind === 'caption')
						stage.show('caption', { ...shown.content, arrow: (Math.atan2(elev, yaw) * 180) / Math.PI, hint: STRINGS['S1-04.h1.1'] });
				};
				const e = await scanAndName(ctx, 'S1-04', 'S1-04.cap.1', 'white', {
					line: STRINGS['S1-04.h1.1'],
					onLevel: arrow,
					wrongScan: STRINGS['S1-04.fbw.1'],
					nameLine: STRINGS['S1-04.fbw.1'],
					feature: STRINGS['S1-04.fbw.1'],
				});
				scannedWhite = e.level;
				log.set('scannedWhite', scannedWhite);
				await pressThrough(ctx, stage, 'full', { body: lines('S1-04.fbr.1'), buttons: [nextButton()] });
				await pressThrough(ctx, stage, 'full', { body: lines('S1-04.fbr.2'), buttons: [nextButton()] });
			},
			async skip(ctx) {
				scanPlate.show(true);
				scanPlate.setCell('white');
				world1.flow.assist.arm(false);
				scannedWhite = 'neutrophil';
				await pressThrough(ctx, stage, 'full', { body: lines('S1-04.fbr.1'), buttons: [nextButton()] });
			},
		},
		{
			id: 'S1-05',
			tier: 'DEEPEN',
			target: 35,
			// "An eater" holds for the neutrophil and the monocyte only: a
			// lymphocyte (or a rare type) on the plate skips this step.
			offered: () => STAIN_TYPES.includes(scannedWhite),
			async run(ctx) {
				const type = scannedWhite;
				stainBtn.show(true);
				strip(STRINGS['NOTE.note.1']);
				showPage(ctx, stage, 'caption', caption('S1-05.cap.1'), { hint: { plate: stainBtn } });
				await ctx.waitPress('stain');
				stainBtn.show(false);
				playCue('SND-SCAN-STAIN', { variant: 'on' });
				const fig = stainFigure(type, lines('S1-05.fig.1'), [nextButton()]);
				strip(figureNote(fig.pmag, STRINGS['NOTE.note.4']));
				await pressThrough(ctx, stage, 'figure', fig);
				strip(STRINGS['NOTE.note.4']);
				// B-3: the neutrophil's segmented nucleus against the
				// monocyte's kidney-shaped one (F-022; S1-05.card.3).
				const right = type === 'monocyte' ? 'nuc-2' : 'nuc-1';
				const cards = [
					{ id: 'nuc-1', label: lines('S1-05.card.1'), picture: nucleusPicture('lobed') },
					{ id: 'nuc-2', label: lines('S1-05.card.3'), picture: nucleusPicture('kidney') },
				];
				showPage(ctx, stage, 'cards', { lines: lines('S1-05.pan.1'), cards }, { hint: { button: right } });
				for (;;) {
					const e = await ctx.wait((x) => x.type === 'press' && /^nuc-/.test(x.id));
					log.firstChoice('S1-05', e.id);
					if (e.id === right) break;
					stage.show('cards', { lines: [STRINGS['S1-05.fbw.1']], cards });
					ctx.again();
				}
				await pressThrough(ctx, stage, 'full', stainFeedback(type));
			},
			async skip(ctx) {
				stainBtn.show(false);
				// QA m-17: the page of the white cell that was scanned.
				await pressThrough(ctx, stage, 'full', stainFeedback(scannedWhite));
			},
		},
		{
			id: 'S1-06',
			tier: 'SHORT',
			target: 40,
			async run(ctx) {
				scanPlate.show(false);
				standingNote();
				const ids = ['S1-06.card.1', 'S1-06.card.2', 'S1-06.card.3'];
				const where = ['wall', 'centre', 'all'];
				const cards = ids.map((id, i) => ({ id: `p1-${i + 1}`, label: lines(id), picture: crossSectionPicture(where[i]) }));
				showPage(ctx, stage, 'cards', { lines: lines('S1-06.pan.1'), cards }, { type: 'predict', hint: { line: STRINGS['PRED.h1.1'], button: 'p1-1' } });
				const e = await ctx.wait((x) => x.type === 'press' && /^p1-/.test(x.id));
				const k = Number(e.id.slice(3)) - 1;
				p1 = cardText(ids[k]);
				log.predict('P1', p1);
				playCue('SND-PRED-COMMIT');
				await pressThrough(ctx, stage, 'cards', {
					lines: [STRINGS['PRED.fbr.1']],
					cards: cards.map((c, i) => ({ ...c, state: i === k ? 'chosen' : undefined })),
					buttons: [nextButton()],
				});
				await showPlatelets(ctx);
			},
			async skip(ctx) {
				p1 = STRINGS['PRED.fbr.2'];
				// "No prediction" in the log (SCENES; QA m-16).
				log.predict('P1', null);
				await showPlatelets(ctx, true);
			},
		},
		{
			id: 'S1-07',
			tier: 'SHORT',
			target: 35,
			async run(ctx) {
				const form = densityForm();
				log.set('densityForm', form);
				densityBtn.show(true);
				tapMode = getTapMode();
				densityBtn.target.kind = tapMode ? 'press' : 'hold';
				standingNote();
				const cap1 = caption('S1-07.cap.1');
				// Hint 2 offers the tap tab (its own place, UI J.12 ruling 2);
				// the hint line names it (NAV.h2.1, bio scenes45 R-2).
				stage.tapTab.show(true);
				const pageHint = { line: STRINGS['S1-07.h1.1'], plate: densityBtn, tab: stage.tapTab, tabLine: STRINGS['NAV.h2.1'] };
				showPage(ctx, stage, 'caption', cap1, { type: 'find', hint: pageHint });
				try {
					for (;;) {
						await ctx.wait((x) => x.type === 'hold-start');
						densityOn(form);
						const end = await ctx.wait((x) => x.type === 'hold-end');
						densityOff();
						if (end.seconds >= 2) break;
						// Released early: the view clears and the 2 s start again.
						showPage(ctx, stage, 'caption', cap1, { type: 'find', hint: pageHint });
					}
				} finally {
					densityOff();
					densityBtn.show(false);
					stage.tapTab.show(false);
					densityBtn.target.kind = tapMode ? 'press' : 'hold';
				}
				standingNote();
				await pressThrough(ctx, stage, 'caption', caption('S1-07.cap.3'));
			},
			async skip(ctx) {
				// The still picture of true density with its two sentences.
				densityBtn.show(false);
				stage.tapTab.show(false);
				const form = 'picture';
				densityOn(form);
				await pressThrough(ctx, stage, 'figure', densityFigure(lines('S1-07.cap.2'), [nextButton()]));
				densityOff();
				await pressThrough(ctx, stage, 'caption', caption('S1-07.cap.3'));
			},
		},
		{
			id: 'S1-08',
			tier: 'EXTRA',
			target: 40,
			async run(ctx) {
				standingNote();
				const answers = ['S1-08.ans.1', 'S1-08.ans.2', 'S1-08.ans.3'].map((r, i) => ({ id: `p1x-${i + 1}`, label: STRINGS[r] }));
				showPage(ctx, stage, 'question', { lines: [STRINGS['S1-08.pan.1']], answers }, { type: 'predict', hint: { line: STRINGS['PRED.h1.1'], button: 'p1x-1' } });
				const e = await ctx.wait((x) => x.type === 'press' && /^p1x-/.test(x.id));
				const k = Number(e.id.slice(4)) - 1;
				const p1x = answers[k].label;
				log.predict('P1x', p1x);
				playCue('SND-PRED-COMMIT');
				await pressThrough(ctx, stage, 'full', { body: [STRINGS['PRED.fbr.1']], buttons: [nextButton()] });
				tracerBtn.show(true);
				showPage(ctx, stage, 'caption', { ...caption('S1-08.cap.1'), term: termOf('S1-08.cap.1') }, { hint: { plate: tracerBtn } });
				await ctx.waitPress('tracer');
				tracerBtn.show(false);
				world1.startTracer();
				playCue('SND-S1-TRACER');
				stage.show(null);
				ctx.page({ type: 'watch', chars: 0, hints: false });
				await ctx.sleep(6);
				await pressThrough(ctx, stage, 'full', { body: fill('S1-08.fbr.1', { P1x: p1x }), buttons: [nextButton()] });
				world1.hideTracer();
			},
			async skip() {
				tracerBtn.show(false);
				world1.hideTracer();
				// "No prediction" in the log (QA m-16).
				log.predict('P1x', null);
			},
		},
		{
			id: 'S1-09',
			tier: 'SHORT',
			target: 20,
			async run(ctx) {
				const words = ['S1-09.ans.1', 'S1-09.ans.2', 'S1-09.ans.3'];
				const answers = words.map((r, i) => ({ id: `gap-${i + 1}`, label: STRINGS[r] }));
				// The gap is a drawn baseline blank as wide as the longest
				// answer, never «—» (SCRIPT {GAP}; bio review m-1).
				// The layout draws the blank where the template's mark stands.
				const gapLines = fill('S1-09.pan.1', { GAP: '{GAP}' });
				showPage(ctx, stage, 'question', { lines: gapLines, gap: true, answers }, { hint: { button: 'gap-1' } });
				for (;;) {
					const e = await ctx.wait((x) => x.type === 'press' && /^gap-/.test(x.id));
					log.firstChoice('S1-09', e.id);
					if (e.id === 'gap-1') break;
					stage.show('question', { lines: [STRINGS['S1-09.fbw.1']], answers });
					ctx.again();
				}
				log.recap('S1', STRINGS['S1-09.ans.1']);
				await pressThrough(ctx, stage, 'full', { body: lines('S1-09.log.1'), buttons: [{ id: 'save', label: STRINGS['NAV.btn.5'] }] }, 'save');
				playCue('SND-LOG-SAVE');
				log.save();
			},
			async skip(ctx) {
				log.recap('S1', null);
				log.firstChoice('S1-09', null);
				await pressThrough(ctx, stage, 'full', { body: lines('S1-09.log.1'), buttons: [{ id: 'save', label: STRINGS['NAV.btn.5'] }] }, 'save');
			},
		},
	];

	async function showPlatelets(ctx, skipped = false) {
		plateletBtn.show(true);
		if (!skipped) {
			showPage(ctx, stage, 'caption', caption('S1-06.cap.1'), { hint: { plate: plateletBtn } });
			await ctx.waitPress('show-platelets');
		}
		plateletBtn.show(false);
		playCue('SND-S1-PLATELETS');
		world1.setPlateletHighlight(1);
		const s = world1.plateletShares();
		bars.set(s.nearWall, s.inner);
		bars.show(true);
		strip(STRINGS['NOTE.note.3']);
		await pressThrough(ctx, stage, 'full', { body: fill('S1-06.fbr.1', { P1: p1 }), buttons: [nextButton()] });
		world1.setPlateletHighlight(0);
		bars.show(false);
	}

	/** S1-05 feedback page by white-cell type (bio review B-3): the
	 *  neutrophil's page with its new term (META, QA m-12), or the
	 *  monocyte's own page S1-05.fbr.2. */
	function stainFeedback(type) {
		const id = type === 'monocyte' ? 'S1-05.fbr.2' : 'S1-05.fbr.1';
		return { body: lines(id), term: termOf(id), buttons: [nextButton()] };
	}

	/**
	 * S1-05 figure: both cells reduced by ONE factor (A-7), the slide cell
	 * (12 um) as high as the picture above its foot allows less 0.8 degree
	 * (bio review m-2: never cut by the frame), with the foot.
	 */
	function stainFigure(type, figLines, buttons) {
		const panel = stage.handles.figure.panel;
		const D = panel.degPx(1);
		const widthDeg = 36;
		const picW = Math.min(D * widthDeg, panel.canvasW - 2 * D);
		// Picture height of a figure page with a button row and two lines
		// (src/ui/layouts.js createFigurePage) less the foot band.
		const picH = D * (14.1 - 2.24 * Math.min(2, figLines.length));
		const footPx = D * 1.8;
		const pxPerUm = Math.min((picW * 0.3) / 12, (picH - footPx - D * 0.8) / 12);
		const mag = twoFigures((pxPerUm / panel.pxPerMetre) * 1e6);
		return {
			picture: { ...stainPicture(type, pxPerUm, footPx), widthDeg },
			foot: {
				scale: fill('FOOT.fld.scale', { BAR: FOOT_BAR_UM })[0],
				mag: fill('FOOT.fld.mag', { PMAG: groupDigits(mag) })[0],
				barPx: FOOT_BAR_UM * pxPerUm,
			},
			pmag: mag,
			lines: figLines,
			buttons,
		};
	}

	/** S1-07 picture form: the boot picture with its foot (UI-31, J.9 13). */
	function densityFigure(figLines, buttons) {
		const pic = world1.picture;
		const panel = stage.handles.figure.panel;
		const D = panel.degPx(1);
		const picW = Math.min(D * 40, panel.canvasW - 2 * D);
		const cellRad = 2 * Math.atan(0.078 / pic.foot.centreDepth);
		const fieldRad = (pic.fieldDeg[0] * Math.PI) / 180;
		const cellPx = (cellRad / fieldRad) * picW;
		const magnification = cellPx / panel.pxPerMetre / 7.8e-6;
		const mag = twoFigures(magnification);
		return {
			picture: { ...shellPicture(pic), widthDeg: 40 },
			foot: {
				scale: fill('FOOT.fld.scale', { BAR: 10 })[0],
				mag: fill('FOOT.fld.mag', { PMAG: groupDigits(mag) })[0],
				barPx: (10 / 7.8) * cellPx,
			},
			pmag: mag,
			lines: figLines,
			buttons,
		};
	}

	let noteBeforeHold = null;
	function densityOn(form) {
		setHeartbeatRest('density', true);
		setDensityHold(true);
		noteBeforeHold = lastNote;
		if (form === 'shell') {
			world1.setDensity(true, 'shell');
			// B-4: the caption and the strip are drawn over the shell, and the
			// strip's thinning reads «1/1» (SCRIPT STRIP.fld.thin.1).
			stage.setOverShell(true);
			strip(lastNote);
			stage.show('caption', caption('S1-07.cap.2'));
		} else {
			world1.setDensity(true, 'picture');
			const fig = densityFigure(lines('S1-07.cap.2'), []);
			strip(figureNote(fig.pmag, lastNote));
			stage.show('figure', fig);
		}
	}
	function densityOff() {
		const was = world1.labels.Nlabel;
		world1.setDensity(false);
		setDensityHold(false);
		setHeartbeatRest('density', false);
		stage.setOverShell(false);
		if (noteBeforeHold !== null) {
			const note = noteBeforeHold;
			noteBeforeHold = null;
			strip(note);
		} else if (was !== world1.labels.Nlabel) strip();
	}

	// Per frame: the real-speed screen (the scan's cone runs in src/core).
	function update(delta) {
		streaks.update(delta, true);
	}

	function resetScene() {
		hideInstruments();
		setScanning(false);
		world1.flow.assist.arm(false);
		world1.setPlateletHighlight(0);
		world1.setDensity(false);
		world1.hideTracer();
		timeDial.set(0);
		setTime('stopped');
		scannedWhite = null;
		p1 = null;
		standing = 0;
		lastNote = '';
	}

	// The calm view: cells hidden and time stopped within a frame (RC-12);
	// leaving puts the steps' state back (UI-22).
	stage.onCalm((calm) => {
		world1.setCalm(calm);
		if (calm && streaks.playing) streaks.stop();
	});

	return {
		id: 1,
		budget: 300,
		steps,
		update,
		async enter() {
			notifySceneStart();
			requestFoveation('artery');
			world1.show(true);
			resetScene();
		},
		async exit() {
			hideInstruments();
			stage.show(null);
		},
		async restart() {
			resetScene();
		},
		NEXT,
		streaks,
	};
}
