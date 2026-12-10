/**
 * @file The Update 02 lesson (route V) as engine scenes (owner:
 * lesson-designer; T-008 Wave B2, SCENES part V, D-036..D-042). Loaded only
 * with `?preview=1&u02=1`, in the boot chunk `boot-u02` (src/scenes/
 * lesson-app.js awaits it before anything is built), together with the
 * route V strings (src/lesson/strings-u02.js, registered into STRINGS on
 * import), the plan (src/lesson/plan-u02.js) and the world
 * (src/scenes/u02-world.js: body room, levels, ECG, LAD story, rides,
 * cutaway; built and awaited here).
 *
 *   const u02 = await createU02Lesson({ stage, route, scene, interactions, cockpit, camera, renderer, log, scene0 });
 *   u02.scenes      the eight moments V0-V7 for createEngine
 *   u02.update(delta, engine)   per frame: the world, wrap-up / stop presets
 *   u02.todo()      what still stands in for a part (stubs, missing art)
 *   u02.report()    plan, route, presets, world state
 *
 * Every step completes by its SCENES V.6 condition through the student's
 * own input (rule 1): panel presses, the level targets of the body room
 * (`Body_Artery_Exit`, `Body_Heart`, `Model_Heart_LAD`, the in-body heart at
 * L2), the age and replay dials, the ride's «Явах» / «Цонхоор харах», the
 * «Бодит цус» press, the stairs and balloon buttons. Text: SCRIPT rows only
 * (plan-u02.js names them; the build checks every id exists).
 *
 * NOT YET on route V (todo(), hand-back): the wall at 20,000x ("W", the
 * worlds of Scenes 2-3): V4-01..V4-03 and V5-02 (end)..V5-04 play at L3 on
 * the cutaway (40x) with the cutaway's own strip values, never «20 000×»;
 * the route marker of V3-01 (no art piece: the press fades straight to
 * ride 1's start); the 40x catheter tools of V6 (the cutaway's states
 * only); V5-06's two-mark time dial (pages only); the oxygen legend
 * V.legend.1-2 (no widget fits 28 characters); the log page of V7-04.
 */
import { BALLOON_SYMBOL, STAIRS_SYMBOL, neighbourCardPicture } from '../ui/u02-pictures.js';
import { BODY_UI, FAR_UI } from '../core/u02-layout.js';
import { META, STRINGS, fill, lines } from '../lesson/strings.js';
import { NEXT, caption, charsOf, hinter, nextButton, termOf } from './pages.js';
import { RISK_CARDS, bridge3Page, diagramPage, p3Page, questionPage } from '../ui/story-pages.js';
import { U02_LEVELS, planMoments, planRowIds, rideFadeFromLocation } from '../lesson/plan-u02.js';
import { createSideCard, createSideStrip } from '../ui/side-panel.js';
import { enterAudioBody, playCue } from '../audio/engine.js';
import { getRideSettings, setRideAsCell } from '../core/ride.js';
import { getTapMode, onTapMode } from '../core/tap-tab.js';
import { isDemo, scene3PresetFromLocation } from '../lesson/route.js';
// Importing the pack registers the route V rows into STRINGS / META.
import { PACK } from '../lesson/strings-u02.js';
import { PLATE_LIGHT } from '../core/target-plate.js';
import { createMonitorEcg } from '../core/ecg-trace.js';
import { createSymbolButton } from './instruments.js';
import { createU02World } from './u02-world.js';
import { emergencyValues } from '../lesson/emergency.js';
import { notifySceneStart } from '../render/governor.js';
import { riskPicture } from '../ui/story-pictures.js';

/** Wrap-up and stop of route V (SCENES V.9 item 3): minutes of headset
 *  time; the teacher may lower them; 28 / 30 stay the absolute maxima. */
export const U02_PRESETS = Object.freeze({ last: 14, stop: 16, lastMax: 28, stopMax: 30 });

export function u02PresetsFromLocation(search = typeof location !== 'undefined' ? location.search : '') {
	const q = new URLSearchParams(search);
	const read = (k, def, max) => {
		const n = Number(q.get(k));
		return q.get(k) !== null && Number.isFinite(n) && n > 0 ? Math.min(n, max) : def;
	};
	const last = read('last', U02_PRESETS.last, U02_PRESETS.lastMax);
	const stop = Math.max(last, read('stop', U02_PRESETS.stop, U02_PRESETS.stopMax));
	return { last, stop };
}

/** The stage options of route V (built before the lesson: the ECG trace
 *  on the monitor, the menu switch «Капсулаар аялах» SCRIPT V.menu.1; the
 *  light panel style, the body layout and the calmer split bar of D-043,
 *  UI_RULES V.3a / V.6). */
let ecgFn = null;
export function u02StageOptions() {
	return {
		theme: 'light',
		bodyLayout: { createSideCard, createSideStrip, slot: BODY_UI.slot },
		bar: { ...BODY_UI.bar, palette: PLATE_LIGHT },
		farScale: FAR_UI.scale,
		monitor: { readout: 'ecg', createEcg: createMonitorEcg, ecgSource: (out) => (ecgFn ? ecgFn(out) : null) },
		menuRows: () => [{ id: 'menu-ride', label: STRINGS['V.menu.1'] }],
		onMenuRow: (id) => {
			if (id !== 'menu-ride') return false;
			setRideAsCell(!getRideSettings().asCell, 'menu');
			return true;
		},
	};
}


/**
 * @param {{ stage, route, scene, interactions, cockpit, camera, renderer,
 *   log, scene0, search? }} o
 */
export async function createU02Lesson({ stage, route, scene, interactions, cockpit, camera, renderer, log, scene0, search }) {
	const missing = planRowIds().filter((id) => !META[id]);
	if (missing.length) throw new Error(`u02: SCRIPT rows missing from the string tables: ${missing.join(', ')}`);
	const s3 = scene3PresetFromLocation(search);
	const rideFade = rideFadeFromLocation(search);
	const presets = u02PresetsFromLocation(search);
	const demo = isDemo(route);
	const todo = new Map();
	const note = (id, what) => {
		if (!todo.has(id)) todo.set(id, new Set());
		todo.get(id).add(what);
	};

	const world = await createU02World({ scene, stage, interactions, cockpit, camera, renderer, route, search });
	ecgFn = world.ecgSource;

	// ── Buttons in the control slot (symbols, no words: UI-43) ───────────
	const stairsBtn = createSymbolButton({
		name: 'UI_Heart_Stairs',
		symbol: STAIRS_SYMBOL,
		interactions,
		onPress: () => {
			playCue('SND-UI-PRESS');
			stage.emit({ type: 'press', id: 'stairs', action: true });
		},
	});
	stage.uiRoot.add(stairsBtn.mesh);
	stage.addSlotObject(stairsBtn, 'control');
	// «Хийлэх» (S4-04.btn.1) is the caption's word; the button is a hold
	// (UI-67: at most 5 s); `tap=1` makes it one press (UI J.12).
	let balloonBtn = null;
	function makeBalloon(tap) {
		if (balloonBtn) {
			interactions.unregisterTarget(balloonBtn.target);
			balloonBtn.mesh.removeFromParent();
		}
		balloonBtn = createSymbolButton({
			name: 'Cockpit_BalloonButton',
			symbol: BALLOON_SYMBOL,
			interactions,
			kind: tap ? 'press' : 'hold',
			holdSeconds: 3,
			onPress: () => {
				if (tap) stage.emit({ type: 'hold-done', id: 'balloon', action: true });
			},
			onHoldEnd: (completed) => {
				if (completed) stage.emit({ type: 'hold-done', id: 'balloon', action: true });
			},
		});
		stage.uiRoot.add(balloonBtn.mesh);
		stage.addSlotObject(balloonBtn, 'control');
	}
	makeBalloon(getTapMode());
	onTapMode((on) => {
		const shown = balloonBtn && balloonBtn.mesh.visible;
		makeBalloon(on);
		if (shown) balloonBtn.show(true);
	});

	// ── State of the visit ───────────────────────────────────────────────
	let pv2 = null;
	let pv4 = null;
	let p3 = null;
	let diagramChosen = s3 === 'diagram';
	let wrapUp = false;
	let stopNow = false;
	let levelSeen = null;

	/** «Өсгөлт {M}×» once, at the first page after a level change (bio ruling 4). */
	function valueLine() {
		const L = world.report().lastLevel;
		const key = L ? `${L.to}@${L.t}` : world.place;
		if (key === levelSeen) return undefined;
		levelSeen = key;
		return world.magCaption() || undefined;
	}

	function show(ctx, kind, content, { type = 'press', hint = {} } = {}) {
		stage.show(kind, content);
		ctx.page({ type, chars: charsOf(content), hint: hinter(stage, hint) });
		return content;
	}
	async function through(ctx, kind, content, id = NEXT) {
		show(ctx, kind, content, { hint: { button: id } });
		await ctx.waitPress(id);
	}
	/** Full panel (explain layout, SCRIPT 38.4 / S-13) of one row + «Дараах». */
	function fullRow(id, { values = null, value, title, buttons = [nextButton()] } = {}) {
		const body = values ? fill(id, values) : lines(id);
		const c = { body, buttons, term: termOf(id) };
		if (value) c.value = value;
		if (title) c.title = [STRINGS[title] || lines(title)[0]];
		return c;
	}
	/** A world target press: the target offered (and its locator ring at
	 *  hint 2), the page a FIND page (UI-86). */
	async function findTarget(ctx, { id, offer, content, hintLine, ring = false }) {
		world.offer(offer, { rings: ring });
		show(ctx, 'caption', content, {
			type: 'find',
			hint: {
				line: hintLine,
				world: { on: () => world.offer(offer, { rings: true }), off: () => world.offer(offer, { rings: ring }) },
			},
		});
		try {
			return await ctx.wait((e) => e.type === 'select' && e.id === id);
		} finally {
			world.offer([]);
		}
	}
	/** Waits until the world can take a step's press (no fade, lock-out over). */
	async function settle(ctx) {
		for (let i = 0; i < 80 && !world.ready; i++) await ctx.sleep(0.05);
	}

	// ── Rides (SCENES V.5; RIDE_MOTION_APPROVED false: one fade) ────────
	async function ridePage(ctx, n) {
		for (let i = 0; i < 100 && !world.ride.canStart; i++) await ctx.sleep(0.05);
		const content = {
			value: valueLine(),
			body: lines('V.ride.cap.1'),
			buttons: [
				{ id: 'ride-go', label: STRINGS['V.btn.1'] },
				{ id: 'ride-window', label: STRINGS['V.btn.2'], side: 'left' },
			],
		};
		if (!content.value) delete content.value;
		show(ctx, 'full', content, { hint: { button: 'ride-go' } });
		for (;;) {
			const e = await ctx.wait((x) => x.type === 'press' && (x.id === 'ride-go' || x.id === 'ride-window'));
			const ok = e.id === 'ride-go' ? world.ride.start(null) : world.ride.window();
			if (ok) {
				note(`ride${n}`, `ride ${n}: ${e.id === 'ride-go' ? 'Явах' : 'Цонхоор харах'} -> ${world.ride.form}`);
				// A ride in motion is SEEN: the page leaves the window while the
				// vessel slides past (D-043; the countdown and the bar stay).
				if (world.ride.form === 'motion') stage.show(null);
				break;
			}
			ctx.again();
		}
		// The arrival completes nothing (UI-145): the next press does.
		if (world.ride.state !== 'arrived') await ctx.wait((x) => x.type === 'ride' && x.what === 'arrived');
	}
	async function rideSkip(n) {
		world.ride.setNumber(n);
		if (world.place !== 'L4') await world.goTo('L4');
		if (world.ride.state !== 'arrived' && world.ride.state !== 'stopped') {
			world.ride.skip();
			for (let i = 0; i < 120 && world.ride.state !== 'arrived' && world.ride.state !== 'stopped'; i++) await new Promise((r) => setTimeout(r, 50));
		}
	}

	// ── The steps (SCENES V.6) ───────────────────────────────────────────
	const s001 = scene0.steps.find((s) => s.id === 'S0-01');
	const s003 = scene0.steps.find((s) => s.id === 'S0-03');
	const SCRIPTS = {
		'V0-01': {
			run: (ctx) => s001.run(ctx),
			skip: (ctx) => s001.skip && s001.skip(ctx),
		},
		'V0-02': { run: (ctx) => s003.run(ctx) },
		'V0-03': {
			async run(ctx) {
				await through(ctx, 'full', fullRow('S0-04.pan.1'));
				// The body appears on the plinth (one world fade, V.6).
				stage.show(null);
				await world.showBody();
			},
			async skip() {
				await world.showBody();
			},
		},
		'V1-01': {
			async run(ctx) {
				await world.goTo('L0');
				await settle(ctx);
				await findTarget(ctx, {
					id: 'Body_Artery_Exit',
					offer: ['Body_Artery_Exit'],
					content: caption('V1-01.cap.1'),
					hintLine: STRINGS['V1-01.h1.1'],
				});
				playCue('SND-UI-DONE');
				note('V1-01', 'a press on a vein (V1-01.fbw.1) has no target: core builds the artery exit only');
			},
		},
		'V1-02': {
			async run(ctx) {
				world.setEcgNote(true);
				await through(ctx, 'full', fullRow('V1-02.fbr.1'));
			},
			skip() {
				world.setEcgNote(true);
			},
		},
		'V2-01': {
			async run(ctx) {
				world.setEcgNote(true);
				await world.goTo('L0');
				await settle(ctx);
				const e = await findTarget(ctx, { id: 'Body_Heart', offer: ['Body_Heart'], content: caption('V2-01.cap.1'), ring: true });
				stage.show(null);
				await world.goTo('L1', { cause: 'press', source: e.source });
				valueLine();
				note('V2-01', 'V.cap.1 at L1 not drawn: the question layout has no BIG line (UI owner); the strip shows the M');
				const q = questionPage(lines('V2-01.pan.1'), ['V2-01.ans.1', 'V2-01.ans.2'], { prefix: 'pv2' });
				show(ctx, q.kind, q.content, { type: 'predict', hint: { line: STRINGS['PRED.h1.1'], button: 'pv2-1' } });
				const a = await ctx.wait((x) => x.type === 'press' && /^pv2-/.test(x.id));
				pv2 = q.content.answers.find((x) => x.id === a.id).label;
				log.predict('PV2', pv2);
				playCue('SND-PRED-COMMIT');
			},
			async skip() {
				log.predict('PV2', null);
				await world.goTo('L1');
			},
		},
		'V2-02': {
			async run(ctx) {
				world.setEcgNote(true);
				if (route === 'main') {
					// m: from L1, the LAD place pressed -> one fade to L2.
					await world.goTo('L1');
					await settle(ctx);
					await findTarget(ctx, { id: 'Model_Heart_LAD', offer: ['Model_Heart_LAD'], content: caption('V2-02.cap.1'), ring: true });
					stage.show(null);
					await world.goTo('L2', { cause: 'press' });
					await through(ctx, 'full', fullRow('V2-02.fbr.1', { values: { PV2: pv2 || STRINGS['PRED.fbr.2'] }, value: valueLine() }));
					return;
				}
				// s, d: the body's heart pressed at L0 -> one fade L0 -> L2.
				await world.goTo('L0');
				await settle(ctx);
				await findTarget(ctx, { id: 'Body_Heart', offer: ['Body_Heart'], content: caption('V2-01.cap.1'), ring: true });
				stage.show(null);
				await world.goTo('L2');
				await settle(ctx);
				const c = caption('V2-02.cap.1');
				c.value = valueLine();
				await findTarget(ctx, { id: 'Model_Heart_LAD', offer: ['Model_Heart_LAD'], content: c });
				await through(ctx, 'full', fullRow('V2-02.fbr.2'));
				note('V2-02', 'the supply overlay of the LAD territory after the press is not drawn (the sim overlay shows only in blocked / reopened)');
			},
			async skip() {
				await world.goTo('L2');
			},
		},
		'V3-01': {
			async run(ctx) {
				await world.goTo('L2');
				world.setHeart('rest');
				await settle(ctx);
				// SCRIPT 18 marks V3-01.cap.1 `none`: the explain layout with its button.
				await through(ctx, 'full', fullRow('V3-01.cap.1', { buttons: [{ id: 'enter-artery', label: STRINGS['V.btn.4'] }] }), 'enter-artery');
				note('V3-01', 'route marker (V.note.8, «Загвар») not drawn: no art piece yet; the press fades straight to ride 1 START');
				stage.show(null);
				world.ride.setNumber(1);
				await world.goTo('L4');
			},
			async skip() {
				world.ride.setNumber(1);
				await world.goTo('L4');
			},
		},
		'V3-02': {
			async run(ctx) {
				await ridePage(ctx, 1);
				const cards = [
					{ id: 'card-red', kind: 'red', row: 'S3-02.card.1' },
					{ id: 'card-white', kind: 'white', row: 'S3-02.card.2' },
					{ id: 'card-platelet', kind: 'platelet', row: 'S3-02.card.3' },
				];
				let wrong = false;
				for (;;) {
					const content = {
						lines: lines(wrong ? 'V3-02.fbw.1' : 'V3-02.pan.1'),
						cards: cards.map((k) => ({ id: k.id, label: lines(k.row), picture: neighbourCardPicture(k.kind) })),
					};
					show(ctx, 'cards', content, { type: 'find', hint: { button: 'card-platelet' } });
					const e = await ctx.wait((x) => x.type === 'press' && /^card-/.test(x.id));
					if (e.id === 'card-platelet') break;
					wrong = true;
					playCue('SND-UI-RETRY');
				}
				playCue('SND-UI-DONE');
				await through(ctx, 'full', fullRow('V3-02.fbr.1'));
			},
			async skip(ctx) {
				await rideSkip(1);
				await through(ctx, 'full', fullRow('V3-02.fbr.1'));
			},
		},
		'V3-03': {
			async run(ctx) {
				await through(ctx, 'full', fullRow('V3-03.cap.1', { buttons: [{ id: 'true-blood', label: STRINGS['S1-07.btn.1'] }] }), 'true-blood');
				playCue('SND-UI-TOGGLE', { variant: 'on' });
				world.ride.setTrueDensity(true);
				stage.emit({ type: 'true-blood', on: true });
				try {
					await through(ctx, 'full', fullRow('V.note.9'));
				} finally {
					world.ride.setTrueDensity(false);
				}
			},
			async skip(ctx) {
				world.ride.setTrueDensity(true);
				try {
					await through(ctx, 'full', fullRow('V.note.9'));
				} finally {
					world.ride.setTrueDensity(false);
				}
			},
		},
		'V4-01': {
			async run(ctx) {
				stage.show(null);
				world.cut.setAge(15);
				await world.goTo('L3');
				note('V4-01', 'W (20 000x wall) not composed on route V: asked at the cutaway (L3, 40x)');
				valueLine();
				const q = questionPage(lines('V4-01.pan.1'), ['V4-01.ans.1', 'V4-01.ans.2'], { prefix: 'pv4' });
				show(ctx, q.kind, q.content, { type: 'predict', hint: { line: STRINGS['PRED.h1.1'], button: 'pv4-1' } });
				const a = await ctx.wait((x) => x.type === 'press' && /^pv4-/.test(x.id));
				pv4 = q.content.answers.find((x) => x.id === a.id).label;
				log.predict('PV4', pv4);
				playCue('SND-PRED-COMMIT');
			},
			async skip() {
				log.predict('PV4', null);
				world.cut.setAge(15);
				await world.goTo('L3');
			},
		},
		'V4-02': ageStep({ to: 25, cap: 'S2-03.cap.1', fbr: 'V4-02.fbr.1', fbrValues: () => ({ PV4: pv4 || STRINGS['PRED.fbr.2'] }) }),
		'V4-03': ageStep({ to: 35, cap: 'S2-03.cap.1', fbr: 'V4-03.fbr.1' }),
		'V4-04': ageStep({ to: 45, cap: 'V4-04.cap.1', fbr: 'V4-04.fbr.1' }),
		'V4-05': ageStep({ to: 65, cap: 'S2-03.h1.1', fbr: demo ? 'V4-05.fbr.2' : 'V4-05.fbr.1' }),
		'V4-06': {
			async run(ctx) {
				stage.show(null);
				await world.goTo('L2');
				world.setHeart('today');
				await settle(ctx);
				const c = caption('S0-07.cap.2');
				const v = valueLine();
				if (v) c.value = v;
				stairsBtn.show(true);
				try {
					show(ctx, 'caption', c, { hint: { plate: stairsBtn } });
					await ctx.wait((x) => x.type === 'press' && x.id === 'stairs');
					stairsBtn.show(false);
					world.stairs();
					// Let the rate climb (about 8 beats, F-188) before the reading.
					await ctx.sleep(4);
					// S0-07.fbr.2 lines 2-3 (line 1 carries the P0h prediction, not asked on route V).
					await through(ctx, 'full', { body: fill('S0-07.fbr.2', { P0h: '' }).slice(1, 3), buttons: [nextButton()] });
					world.stairsBack();
					await through(ctx, 'full', fullRow('V4-06.pan.1'));
				} finally {
					stairsBtn.show(false);
					world.stairsBack();
				}
			},
			async skip() {
				stairsBtn.show(false);
				world.stairsBack();
			},
		},
		'V5-01': {
			async run(ctx) {
				stage.show(null);
				await world.goTo('L3');
				world.cut.setState('today');
				const buttons = [
					{ id: 's3-here', label: STRINGS['S3-01.btn.1'] },
					{ id: 's3-diagram', label: STRINGS['S3-01.btn.2'], side: 'left' },
				];
				if (s3 === 'diagram') buttons.splice(0, 1, { id: 'continue', label: STRINGS['NAV.btn.3'] });
				show(ctx, 'full', fullRow('S3-01.pan.1', { title: 'STEP.ttl.3', buttons }), { hint: { button: buttons[0].id } });
				const e = await ctx.wait((x) => x.type === 'press' && ['s3-here', 's3-diagram', 'continue'].includes(x.id));
				// The "what if" model from here to V7-01 (NOTE.note.33, SCENES V.2).
				world.setWhatIf(true);
				if (e.id === 's3-diagram') {
					diagramChosen = true;
					engineRef.divert('V5-91');
				}
			},
		},
		'V5-91': {
			offered: () => diagramChosen,
			async run(ctx) {
				for (let n = 1; n <= 4; n++) {
					const p = diagramPage(n);
					await through(ctx, p.kind, p.content);
				}
			},
		},
		'V5-02': {
			offered: () => !diagramChosen,
			async run(ctx) {
				if (!demo) {
					world.ride.setNumber(2);
					stage.show(null);
					await world.goTo('L4');
					await ridePage(ctx, 2);
					await through(ctx, 'full', fullRow('V.ride.cap.1'));
				}
				stage.show(null);
				world.cut.setState('today');
				await world.goTo('L3');
				note('V5-02', 'the shoulder at 20 000x (W) not composed: P3 asked at the cutaway');
				const q = p3Page();
				show(ctx, q.kind, q.content, { type: 'predict', hint: { line: STRINGS['PRED.h1.1'], button: 'p3-1' } });
				const a = await ctx.wait((x) => x.type === 'press' && /^p3-/.test(x.id));
				p3 = lines({ 'p3-1': 'S3-02.card.1', 'p3-2': 'S3-02.card.2', 'p3-3': 'S3-02.card.3' }[a.id]).join(' ');
				log.predict('P3', p3);
				playCue('SND-PRED-COMMIT');
			},
			async skip() {
				log.predict('P3', null);
				if (!demo) await rideSkip(2);
				world.cut.setState('today');
				await world.goTo('L3');
			},
		},
		'V5-03': {
			offered: () => !diagramChosen,
			async run(ctx) {
				await world.goTo('L3');
				// RC-15: a 2 s cue (sound) before the cap cracks at its edge;
				// then the platelets stick at the crack.
				stage.show(null);
				playCue('SND-UI-HINT1');
				await ctx.sleep(2);
				world.cut.setState('crack');
				await ctx.sleep(3);
				world.cut.setState('paleClot');
				world.cut.replayDial.setLimit(2);
				world.cut.replayDial.set(2);
				await ctx.sleep(1.3);
				await through(ctx, 'full', fullRow('V5-03.fbr.1', { values: { P3: p3 || STRINGS['PRED.fbr.2'] } }));
				note('V5-03', 'the tear plays on the cutaway (crack -> paleClot), not at the 20 000x shoulder; NOTE.note.19 not shown');
			},
			async skip() {
				world.cut.setState('paleClot');
				world.cut.replayDial.setLimit(2);
				world.cut.replayDial.set(2);
			},
		},
		'V5-04': {
			offered: () => !diagramChosen,
			async run(ctx) {
				await world.goTo('L3');
				const calmLines = lines('CALM.pan.5');
				if (calmLines.length) stage.setCalmLines(calmLines);
				const dial = world.cut.replayDial;
				dial.setLimit(3);
				dial.show(true);
				try {
					show(ctx, 'caption', caption('S3-05.cap.1'), { hint: { plate: dial } });
					await ctx.wait((x) => x.type === 'replaydial' && x.index === 3);
					await ctx.wait((x) => x.type === 'replay-end' && x.index === 3);
				} finally {
					dial.show(false);
				}
				await through(ctx, 'full', fullRow('V5-04.fbr.1'));
			},
			async skip() {
				const dial = world.cut.replayDial;
				dial.show(false);
				world.cut.setState('blocked');
			},
		},
		'V5-05': {
			async run(ctx) {
				const calmLines = lines('CALM.pan.5');
				if (calmLines.length) stage.setCalmLines(calmLines);
				stage.show(null);
				world.setWhatIf(true);
				world.setHeart('blocked');
				await world.goTo('L2');
				// The V.9.7 sequence plays in front of the student («Загвар»).
				world.setHeart('blocked', { animate: true });
				await settle(ctx);
				// Two lines: the BIG value line would push line 2 off the
				// caption; the strip carries the M (todo).
				const c = caption('V5-05.cap.1');
				note('V5-05', 'V.cap.1 not drawn: V5-05.cap.1 has two lines and the caption holds the BIG line + one');
				await findTarget(ctx, { id: 'Model_Heart_Patient', offer: ['Model_Heart_Patient_L2'], content: c });
				await through(ctx, 'full', fullRow('V5-05.fbr.1'));
				await through(ctx, 'full', fullRow('V5-05.fbr.3'));
			},
			async skip() {
				world.setWhatIf(true);
				world.setHeart('blocked');
				await world.goTo('L2');
			},
		},
		'V5-06': {
			async run(ctx) {
				stage.show(null);
				await world.goTo('L3');
				note('V5-06', 'two-mark time dial (fragment, healed) not built on route V: the four pages with «Дараах»');
				for (const [i, id] of ['S3-12.cap.1', 'S3-12.fbr.1', 'S3-12.cap.2', 'S3-12.fbr.2'].entries()) await through(ctx, 'full', fullRow(id, { title: i === 0 ? 'STEP.ttl.4' : undefined }));
			},
		},
		'V5-90': {
			async run(ctx) {
				await world.goTo('L3');
				const a = bridge3Page(1);
				await through(ctx, a.kind, a.content);
				const b = bridge3Page(2);
				await through(ctx, b.kind, b.content, 'continue');
			},
		},
		'V6-01': {
			async run(ctx) {
				const calmLines = lines('CALM.pan.5');
				if (calmLines.length) stage.setCalmLines(calmLines);
				stage.show(null);
				world.cut.setState('wire');
				await world.goTo('L3');
				await through(ctx, 'full', fullRow('C2-01.pan.3'));
				const c = caption('V6-01.cap.1', { values: { MMAG: world.cutawayMag() } });
				balloonBtn.show(true);
				try {
					show(ctx, 'caption', c, { hint: { plate: balloonBtn } });
					await ctx.wait((x) => x.type === 'hold-done' && x.id === 'balloon');
				} finally {
					balloonBtn.show(false);
				}
				world.cut.setShortened(true);
				world.cut.setState('balloon');
				note('V6-01', '40x catheter tools (wire, balloon, stent) not drawn on route V: the cutaway states only');
				await through(ctx, 'full', fullRow('S4-04.fbr.1'));
				if (route === 'main' || route === 'short') await through(ctx, 'full', fullRow('S4-04.cap.3'));
			},
			async skip() {
				balloonBtn.show(false);
				world.cut.setState('balloon');
			},
		},
		'V6-02': {
			async run(ctx) {
				await world.goTo('L3');
				const c = { lines: lines('S4-05.pan.1'), mark: 'none', term: termOf('S4-05.pan.1') };
				balloonBtn.show(true);
				try {
					show(ctx, 'caption', c, { hint: { plate: balloonBtn } });
					await ctx.wait((x) => x.type === 'hold-done' && x.id === 'balloon');
				} finally {
					balloonBtn.show(false);
				}
				world.cut.setState('stent');
				// The balloon deflates and withdraws by itself (an authored run <= 3 s).
				await ctx.sleep(2.5);
				world.cut.setState('restored');
				world.cut.flowReturn();
				world.cut.setShortened(false);
				stage.setCalmLines(null);
				await through(ctx, 'full', fullRow('V6-02.fbr.1'));
			},
			async skip() {
				balloonBtn.show(false);
				world.cut.setState('restored');
				world.cut.setShortened(false);
				stage.setCalmLines(null);
			},
		},
		'V6-03': {
			async run(ctx) {
				if (route === 'main') {
					await through(ctx, 'full', fullRow('V6-03.cap.1', { buttons: [{ id: 'enter-artery', label: STRINGS['V.btn.4'] }] }), 'enter-artery');
					stage.show(null);
					world.ride.setNumber(3);
					await world.goTo('L4');
					await ridePage(ctx, 3);
					await through(ctx, 'full', fullRow('V.ride.cap.1'));
					stage.show(null);
					await world.goTo('L3');
				}
				await through(ctx, 'full', fullRow('V6-03.fbr.1', { value: valueLine() }));
				await through(ctx, 'full', fullRow('S4-06.pan.2'));
			},
			async skip() {
				if (world.place === 'L4') await world.goTo('L3');
			},
		},
		'V7-01': {
			async run(ctx) {
				stage.show(null);
				world.setWhatIf(false);
				world.setHeart('today');
				await world.goTo('L2');
				note('V7-01', 'V.cap.1 not drawn: the panel title row holds STEP.ttl.5 (UI owner, SCENES V.6)');
				valueLine();
				await through(ctx, 'full', fullRow('S5-05.pan.1', { title: 'STEP.ttl.5' }));
			},
			async skip() {
				world.setWhatIf(false);
				world.setHeart('today');
				await world.goTo('L2');
			},
		},
		'V7-02': {
			async run(ctx) {
				if (world.place !== 'L2') {
					stage.show(null);
					world.setWhatIf(false);
					world.setHeart('today');
					await world.goTo('L2');
				}
				const vals = emergencyValues();
				const q = questionPage(lines('S5-02.pan.1'), ['S5-02.ans.1', 'S5-02.ans.2', 'S5-02.ans.3'], { kind: 'sentence', prefix: 'case', values: vals });
				show(ctx, q.kind, q.content, { hint: { button: 'case-1' } });
				const e = await ctx.wait((x) => x.type === 'press' && /^case-/.test(x.id));
				if (log.firstChoice) log.firstChoice('V7-02', e.id);
				await through(ctx, 'full', fullRow('S5-02.fbr.1', { values: vals }));
			},
			async skip(ctx) {
				await through(ctx, 'full', fullRow('S5-02.fbr.1', { values: emergencyValues() }));
			},
		},
		'V7-03': {
			async run(ctx) {
				const turned = [];
				const LINE = { 'risk-1': 'V7-03.fbr.1', 'risk-2': 'V7-03.fbr.2', 'risk-3': 'V7-03.fbr.3', 'risk-4': 'V7-03.fbr.4' };
				let lineId = 'V7-03.pan.1';
				for (;;) {
					const done = turned.length >= 3;
					const content = {
						title: [STRINGS['S5-03.ttl.1']],
						lines: lines(lineId),
						cards: RISK_CARDS.map((k) => ({
							id: turned.includes(k.id) ? `${k.id}-on` : k.id,
							label: k.oneLine ? [lines(k.row).join(' ')] : lines(k.row),
							picture: riskPicture(k.kind),
							state: k.locked ? 'locked' : turned.includes(k.id) ? 'switched' : undefined,
						})),
						buttons: done ? [nextButton()] : [],
					};
					show(ctx, 'cards', content, { hint: { button: done ? NEXT : RISK_CARDS.find((k) => !k.locked && !turned.includes(k.id)).id } });
					const e = await ctx.wait((x) => x.type === 'press' && (/^risk-\d$/.test(x.id) || (done && x.id === NEXT)));
					if (e.id === NEXT) break;
					lineId = LINE[e.id];
					if (e.id === 'risk-4') {
						ctx.again();
						continue;
					}
					if (!turned.includes(e.id)) turned.push(e.id);
					playCue('SND-UI-TOGGLE', { variant: 'on' });
				}
			},
		},
		'V7-04': {
			async run(ctx) {
				if (world.place !== 'L2') await world.goTo('L2');
				if (route === 'main' || route === 'short') await through(ctx, 'full', fullRow('S5-04.pan.3'));
				note('V7-04', 'the log page (predictions beside what was seen, S5-04.call.1-3) not drawn on route V');
				const fin = { title: [STRINGS['S5-04.ttl.1']], body: lines('S5-04.pan.2'), buttons: [{ id: 'finish', label: STRINGS['NAV.btn.4'] }] };
				await through(ctx, 'full', fin, 'finish');
				stage.show(null);
				// The story states live at L2 only (D-040): at L0 the heart
				// rests (changed in the fade's covered frame).
				await world.goTo('L0', {
					onSwap: () => {
						world.setWhatIf(false);
						world.setHeart('rest');
					},
				});
			},
			async skip() {
				world.setWhatIf(false);
				world.setHeart('rest');
				await world.goTo('L0');
			},
		},
	};

	/** An age-dial step on the cutaway (V4-02..V4-05; S-10: {MO} of THIS run). */
	function ageStep({ to, cap, fbr, fbrValues = () => null }) {
		return {
			async run(ctx) {
				await world.goTo('L3');
				const ages = world.cut.ages;
				const from = ages[ages.indexOf(to) - 1];
				if (world.cut.ageDial.index !== ages.indexOf(from)) world.cut.setAge(from);
				const dial = world.cut.ageDial;
				dial.setLimit(ages.indexOf(to));
				const all = { MO: String(world.cut.monthsPerSecond(to)), MMAG: world.cutawayMag() };
				const need = (META[cap] && META[cap].placeholders) || [];
				const c = need.length ? caption(cap, { values: Object.fromEntries(need.map((k) => [k, all[k]])) }) : caption(cap);
				const v = c.lines.length < 2 ? valueLine() : undefined;
				if (v && !c.value) c.value = v;
				dial.show(true);
				try {
					show(ctx, 'caption', c, { hint: { plate: dial } });
					await ctx.wait((x) => x.type === 'agedial' && x.age === to);
					await ctx.wait((x) => x.type === 'agerun-end' && x.age === to);
				} finally {
					dial.show(false);
				}
				const vals = fbrValues();
				await through(ctx, 'full', fullRow(fbr, { values: vals }));
			},
			async skip() {
				world.cut.ageDial.show(false);
				if (world.place !== 'L3') await world.goTo('L3');
				world.cut.setAge(to);
			},
		};
	}

	let engineRef = null;
	const moments = planMoments(route, s3).map((m) => ({
		...m,
		async enter() {
			if (m.id === 'V0') {
				notifySceneStart();
				stage.setStrip(null);
				enterAudioBody({ heart: false });
			}
		},
		async exit() {},
		steps: m.steps.map((step) => {
			const sc = SCRIPTS[step.id];
			if (!sc) throw new Error(`u02: no script for ${step.id}`);
			const ownOffered = step.offered;
			return {
				...step,
				offered: () => {
					if (stopNow) return false;
					if (wrapUp && step.id !== 'V7-02' && step.id !== 'V7-04') return false;
					if (sc.offered && !sc.offered()) return false;
					return ownOffered ? ownOffered() : true;
				},
				run: (ctx) => sc.run(ctx),
				skip: sc.skip ? (ctx) => (stopNow ? undefined : sc.skip(ctx)) : undefined,
			};
		}),
	}));

	function todoList() {
		const out = {};
		for (const [id, set] of todo) out[id] = [...set];
		return out;
	}

	return {
		scenes: moments,
		world,
		/** SCENES V.9 item 4: the pace keeper drops DEEPEN at 60 s behind. */
		deepenBehindS: 60,
		bindEngine(engine) {
			engineRef = engine;
		},
		/** Per frame: the world; the wrap-up (`last`) and stop presets. */
		update(delta, engine) {
			world.update(delta);
			const now = performance.now() / 1000;
			stairsBtn.tick(now);
			if (balloonBtn) balloonBtn.tick(now);
			if (!engine) return;
			const st = engine.state();
			if (!wrapUp && st.headsetSeconds >= presets.last * 60) {
				wrapUp = true;
				note('presets', `wrap-up at ${presets.last}:00 (headset ${st.headsetSeconds} s, step ${st.step})`);
			}
			if (!stopNow && st.headsetSeconds >= presets.stop * 60 && st.running && !st.ended) {
				stopNow = true;
				note('presets', `stop at ${presets.stop}:00 (step ${st.step})`);
				engine.skip();
			}
		},
		/** The finish panel's value line «Өсгөлт 1×» (V7-04, at L0). */
		finishValue: () => (world.place === 'L0' ? world.magCaption() : null),
		todo: todoList,
		report() {
			return {
				plan: 'u02',
				skeleton: false,
				route,
				s3,
				rideFade,
				presets,
				wrapUp,
				stopNow,
				pack: PACK,
				levels: U02_LEVELS,
				budgets: Object.fromEntries(moments.map((m) => [m.id, m.budget])),
				steps: moments.reduce((n, m) => n + m.steps.length, 0),
				predictions: { pv2, pv4, p3 },
				world: world.report(),
				todo: todoList(),
			};
		},
	};
}

