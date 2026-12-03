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
 *   S0-04  "next" on the patient page, press on Cockpit_Heart_LAD, "next"
 *          on both name captions
 *   S0-05  press on one of the four cards, then "next"
 *   S0-06  four presses on the dial (the micrometre page with "next" after
 *          the third), then "next" on the last-mark captions
 * Text: SCRIPT section 6 through src/lesson/strings.js only.
 */
import { MAG_MARKS, stripContent, thinNote } from './strip-values.js';
import { NEXT, caption, cardText, nextButton, pressThrough, showPage, termOf } from './pages.js';
import { STRINGS, fill, lines } from '../lesson/strings.js';
import { blurPicture, controllerPicture, numberPicture, objectPicture, patientPicture } from '../ui/pictures.js';
import { magStep, playCue, setHeart, setTimeMode } from '../audio/engine.js';
import { HAZE } from '../bio/haze.js';
import { notifySceneStart } from '../render/governor.js';
import { requestFoveation } from '../render/foveation.js';
import { setHeartbeatRest } from '../core/session-state.js';
import { setScaleRodVisible } from '../core/cockpit.js';
import { startWorldFade } from '../core/fade.js';

/** Scene 0's own fog: the room is still and clear (the haze starts at the
 *  last dial mark, under its fade). */
const ROOM_FOG = { near: 60, far: 120 };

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
	const { stage, world0, world1, log, scene, cockpit, interactions } = env;
	let heartArmed = false;
	let p0 = null;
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
		setHeart('LIFE', 0);
	}

	function stripAt(mark) {
		const mag = MAG_MARKS[mark];
		const last = mark === MAG_MARKS.length - 1;
		const N = last ? world1.labels.Nlabel : 0;
		return stripContent({
			mag,
			time: last ? 'stopped' : 'real',
			N,
			note: last ? thinNote(N) : STRINGS['NOTE.note.25'],
		});
	}

	/** World swap of dial mark `index` (in the frame the fade is complete,
	 *  UI-10): a still picture; the last mark is the artery, time stopped. */
	function applyMark(index) {
		const last = index === MAG_MARKS.length - 1;
		world0.show(last ? -1 : index);
		world1.show(last);
		if (last) {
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
		stage.setStrip(stripAt(index));
	}

	function resetWorld() {
		if (scene.fog) {
			scene.fog.near = ROOM_FOG.near;
			scene.fog.far = ROOM_FOG.far;
		}
		if (roomBackground) scene.background.copy(roomBackground);
		world0.show(0);
		world0.setHighlight(null);
		world1.show(false);
		stage.magDial.reset();
		stage.magDial.group.visible = false;
		setScaleRodVisible(cockpit, false);
		stage.setStrip(null);
		setHeartbeatRest('time-stopped', false);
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
				await pressThrough(ctx, stage, 'figure', {
					picture: { ...patientPicture([STRINGS['S0-04.card.1'], STRINGS['S0-04.card.2']]), widthDeg: 30 },
					lines: lines('S0-04.pan.1'),
					buttons: [nextButton()],
				});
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
				world0.setHighlight('LAD');
				await pressThrough(ctx, stage, 'caption', caption('S0-04.fbr.1'));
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
				log.predict('P0', p0);
				playCue('SND-PRED-COMMIT');
				const locked = cards.map((c, i) => ({ ...c, state: i === k ? 'chosen' : undefined }));
				await pressThrough(ctx, stage, 'cards', { lines: lines('S0-05.fbr.1'), cards: locked, buttons: [nextButton()] });
			},
			async skip() {
				p0 = STRINGS['PRED.fbr.2'];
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
				dial.group.visible = true;
				stage.setStrip(stripAt(0));
				const plate = {
					setHinted: (on) => dial.plate.setState('dial', on ? 3 : 0),
				};
				const dialHint = { line: STRINGS['S0-06.h1.1'], plate };
				stage.setMagStep((index) => {
					applyMark(index);
					magStep(index, 0.35);
					stage.emit({ type: 'dial', index, action: true });
				});
				showPage(ctx, stage, 'caption', caption('S0-06.cap.1'), { hint: dialHint });
				for (let mark = 1; mark < MAG_MARKS.length; mark++) {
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
					} else if (mark < 4) {
						showPage(ctx, stage, 'caption', caption(`S0-06.cap.${mark + 1}`), { hint: dialHint });
					}
				}
				dial.group.visible = false;
				// The last mark: its value caption carries "next" here (the
				// one way to turn to S0-06.fbr.1 by a press; SCRIPT marks it
				// `none`, raised with the hand-back).
				await pressThrough(ctx, stage, 'caption', caption('S0-06.cap.5', { withNext: true }));
				await pressThrough(ctx, stage, 'caption', caption('S0-06.fbr.1'));
				if (p0 !== null) {
					await pressThrough(ctx, stage, 'full', { body: fill('S0-06.fbr.2', { P0: p0 }), buttons: [nextButton()] });
				}
			},
			async skip(ctx) {
				stage.magDial.group.visible = false;
				await startWorldFade({ onSwap: () => applyMark(MAG_MARKS.length - 1) });
				await pressThrough(ctx, stage, 'caption', caption('S0-06.cap.5', { withNext: true }));
			},
		},
	];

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
			p0 = null;
		},
		async exit() {
			stage.show(null);
			stage.setMagStep(() => {});
		},
		async restart() {
			await startWorldFade({ onSwap: () => resetWorld() });
		},
		/** At boot, before the warm-up: the still room of S0-01. */
		boot() {
			resetWorld();
		},
		NEXT,
	};
}
