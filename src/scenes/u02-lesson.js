/**
 * @file The route V lesson as engine scenes: EXPERIENCE-V3.1 (owner:
 * lesson-designer; T-009 step 3, D-046, D-047, D-048; docs/lesson/
 * EXPERIENCE-V3.md part 1). Loaded only with `?preview=1&u02=1`, in the
 * boot chunk `boot-u02` (src/scenes/lesson-app.js awaits it before anything
 * is built), with the route V strings (src/lesson/strings-u02.js), the plan
 * (src/lesson/plan-u02.js) and the world (src/scenes/u02-world.js).
 *
 *   const u02 = await createU02Lesson({ stage, route, scene, interactions, cockpit, camera, renderer, log, scene0 });
 *   u02.scenes      the nine beats W0-W8 for createEngine
 *   u02.update(delta, engine)   per frame: the world, wrap-up / stop presets
 *   u02.todo()      what still stands in for a part (missing art, sound)
 *   u02.report()    plan, route, presets, world state
 *
 * One seen story, no question panel, no «Дараах» page (D-047): the glass
 * body; the press on its heart; one eased approach to the heart and its
 * front coronary artery (a fade in the fade form); ride 1 in the capsule
 * (30 s; the «Бодит цус» press during travel); one fade into the
 * lengthwise section (L3, «100×»); the HOLD lever moves time 15 -> 65; the
 * "what if": the 2 s cue, the tear, the held clot; the heart ring -> the
 * starving heart at L2; the section ring -> wire, balloon, stent held on
 * the lever; the flow back; ride 3 (main) -> the reopened heart; the body
 * ring -> the approach out to the whole body; the call.
 *
 * Every step completes by the student's own act (UI-77): a press on a
 * world target or ring, a hold (or, `tap=1`, a press) on the lever, or a
 * press on «Явах», «Бодит цус», «Энд үзэх», «Судсанд орох», «Дуусгах».
 * Text: SCRIPT rows only (plan-u02.js names them; checked at build).
 */
import { BODY_UI, FAR_UI, WALL_CU } from '../core/u02-layout.js';
import { BUTTONS, diagramPage } from '../ui/story-pages.js';
import { META, STRINGS, fill, lines } from '../lesson/strings.js';
import { TAKEAWAY_MIN_S, TEAR, TRUE_BLOOD_AT_S, TRUE_BLOOD_S, U02_LEVELS, planMoments, planRowIds, rideFadeFromLocation, rideSeconds, routeVRow } from '../lesson/plan-u02.js';
import { charsOf, hinter, termOf } from './pages.js';
import { createSideCard, createSideStrip } from '../ui/side-panel.js';
import { enterAudioBody, playCue } from '../audio/engine.js';
import { getRideSettings, setRideAsCell } from '../core/ride.js';
import { getSessionState, setCalmOffer, setGlassClosed } from '../core/session-state.js';
import { isDemo, scene3PresetFromLocation } from '../lesson/route.js';
// Importing the pack registers the route V rows into STRINGS / META.
import { PACK } from '../lesson/strings-u02.js';
import { PLATE_LIGHT } from '../core/target-plate.js';
import { SECTION_HOLDS } from '../sim/params-v31.js';
import { createMonitorEcg } from '../core/ecg-trace.js';
import { createU02Sound } from '../audio/u02-sound.js';
import { createU02World } from './u02-world.js';
import { emergencyValues } from '../lesson/emergency.js';
import { notifySceneStart } from '../render/governor.js';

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

/** UI-86 reading allowance (2 s + 1 s per 12 characters; the engine's
 *  rule, written here so that the main chunk keeps its module joined). */
const readingAllowance = (chars) => 2 + chars / 12;

/** Lines `only` (1-based) of a row; a row with placeholders is filled with
 *  `values` (missing values empty: only lines without them are shown). */
function rowLines(id, only = null, values = null) {
	const m = META[id] || {};
	let l;
	if (m.placeholders) l = fill(id, values || Object.fromEntries(m.placeholders.map((k) => [k, ''])));
	else l = lines(id);
	return only ? only.map((n) => l[n - 1]) : l;
}

/** A caption: body lines, optional BIG value line, one button (mark
 *  'next' only when it has one), the row's new term in weight 700. */
function cap(body, { value = null, button = null, term = null } = {}) {
	const c = { lines: body, mark: button ? 'next' : 'none' };
	if (value) c.value = value;
	if (button) c.button = button;
	if (term) c.term = term;
	return c;
}

/** The explain layout (`full`, SCRIPT 38.4 / S-13): rows of three lines,
 *  a BIG value line over two body lines, a button under three lines (UI
 *  C.2a keeps a caption to two lines, one under a value line). */
function panel(body, { value = null, buttons = [], term = null } = {}) {
	const c = { body, buttons };
	if (value) c.value = value;
	if (term) c.term = term;
	return c;
}

/**
 * @param {{ stage, route, scene, interactions, cockpit, camera, renderer,
 *   log, scene0, search? }} o
 */
export async function createU02Lesson({ stage, route, scene, interactions, cockpit, camera, renderer, log: _log, scene0, search }) {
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
	const lever = world.cut.lever;
	const story = world.cut.story;
	// T-009 sound (SOUND_LIST V.13): SND-APPROACH from the stage's approach
	// events, SND-TIME-HOLD and the tools from the lever, polled per frame.
	const sound = createU02Sound({ world, lever, story, anchor: scene.getObjectByName('Model_Cutaway'), deflateS: SECTION_HOLDS.tools.deflateSeconds });
	const emitStage = stage.emit;
	stage.emit = (e) => {
		sound.onEvent(e);
		return emitStage(e);
	};

	// Known gaps of the parts (hand-back, owners in brackets).
	note('W2-01', 'the three route markers through the root window (E-9) are not drawn: no art piece yet (art); V.note.8 with «Загвар» not shown');
	note('W5-01', 'the drawn cue mark of RC-15 before the tear: sound only (art / xr)');
	note('W5-01', 'NOTE.note.6 ({KF}) not shown: the section has no computed thread enlargement (art + sim)');

	// ── State of the visit ───────────────────────────────────────────────
	let diagramChosen = s3 === 'diagram';
	let wrapUp = false;
	let stopNow = false;
	let w5Active = false;
	/** Lesson seconds (calm frozen), for the dwell of three-line takeaways. */
	let clock = 0;
	let takeawayAt = -1;
	let lastStopAt = -1;
	let engineRef = null;
	const beats = {};
	const mark = (k) => {
		beats[k] = Math.round(clock * 10) / 10;
	};

	function show(ctx, kind, content, { type = 'press', hint = {} } = {}) {
		stage.show(kind, content);
		ctx.page({ type, chars: charsOf(content), hint: hinter(stage, hint) });
		return content;
	}
	async function through(ctx, kind, content, id = 'next') {
		show(ctx, kind, content, { hint: { button: id } });
		await ctx.waitPress(id);
	}
	/** Waits until the world can take a step's press (no fade, no glide). */
	async function settle(ctx) {
		for (let i = 0; i < 120 && !world.ready; i++) await ctx.sleep(0.05);
	}
	/** Event `pred` or null after `seconds` of lesson time (one waiter). */
	let timerSeq = 0;
	async function waitOr(ctx, pred, seconds) {
		const id = ++timerSeq;
		ctx.sleep(seconds).then(
			() => stage.emit({ type: 'u02-timer', id }),
			() => {},
		);
		const e = await ctx.wait((x) => (x.type === 'u02-timer' && x.id === id) || pred(x));
		return e.type === 'u02-timer' ? null : e;
	}
	/** A three-line takeaway stays TAKEAWAY_MIN_S (bio V3.1 Q-B). */
	async function dwellTakeaway(ctx) {
		if (takeawayAt < 0) return;
		const left = TAKEAWAY_MIN_S - (clock - takeawayAt);
		takeawayAt = -1;
		if (left > 0) await ctx.sleep(left);
	}
	function takeaway(content) {
		stage.show('full', content);
		takeawayAt = clock;
	}

	/**
	 * A world target or ring press (a FIND page). `content` null: the page
	 * in view stays (its words are the context); with nothing in view the
	 * hint line comes as a caption. Ring: from the start (`rings`) or at
	 * hint 2.
	 */
	async function findWorld(ctx, { id, offer, content = null, hintLine = null, rings = false }) {
		world.offer(offer, { rings });
		const on = () => world.offer(offer, { rings: true });
		const off = () => world.offer(offer, { rings });
		if (content) show(ctx, 'caption', content, { type: 'find', hint: { line: hintLine, world: { on, off } } });
		else
			ctx.page({
				type: 'find',
				chars: 0,
				hint: (level) => {
					if (level === 0) {
						off();
						if (stage.shown) stage.setHint(null);
						return;
					}
					if ((level === 1 || level === 3) && hintLine) {
						if (stage.shown) stage.setHint(hintLine);
						else stage.show('caption', cap([hintLine]));
					}
					if (level === 2) {
						on();
						playCue('SND-UI-HINT2', { count: 1 });
					}
				},
			});
		try {
			return await ctx.wait((e) => e.type === 'select' && e.id === id);
		} finally {
			world.offer([]);
		}
	}

	// ── Rides (EXPERIENCE W3, W8; xr ride controller) ───────────────────
	const rideEnd = (x) => x.type === 'ride' && (x.what === 'arrived' || x.what === 'reset-under-glass' || x.what === 'ready');
	/** «Бодит цус» (S1-07.btn.1 with V3-03.cap.1): one press packs the view
	 *  for TRUE_BLOOD_S, then thinned again. During travel (`moving`) the
	 *  ride may end first: returns that ride event, else null. */
	async function trueBlood(ctx, moving) {
		const btn = { id: 'true-blood', label: STRINGS['S1-07.btn.1'] };
		show(ctx, 'caption', cap(lines('V3-03.cap.1'), { button: btn }), { hint: { button: 'true-blood' } });
		const e = await ctx.wait((x) => (x.type === 'press' && x.id === 'true-blood') || (moving && rideEnd(x)));
		if (e.type !== 'press') return { ended: e, pressed: false };
		playCue('SND-UI-TOGGLE', { variant: 'on' });
		world.ride.setTrueDensity(true);
		mark('trueBlood');
		stage.show(null);
		let ended = null;
		try {
			if (moving) ended = await waitOr(ctx, rideEnd, TRUE_BLOOD_S);
			else await ctx.sleep(TRUE_BLOOD_S);
		} finally {
			world.ride.setTrueDensity(false);
		}
		return { ended, pressed: true };
	}
	async function ride(ctx, n, { body, withTrueBlood }) {
		const lengthS = rideSeconds(n, route);
		let pressed = !withTrueBlood;
		for (;;) {
			for (let i = 0; i < 200 && !world.ride.canStart; i++) await ctx.sleep(0.05);
			const content = {
				body,
				buttons: [
					{ id: 'ride-go', label: STRINGS['V.btn.1'] },
					{ id: 'ride-window', label: STRINGS['V.btn.2'], side: 'left' },
				],
			};
			const v = world.magCaption();
			if (v) content.value = v;
			show(ctx, 'full', content, { hint: { button: 'ride-go' } });
			const e = await ctx.wait((x) => x.type === 'press' && (x.id === 'ride-go' || x.id === 'ride-window'));
			const ok = e.id === 'ride-go' ? world.ride.start(null, { lengthS }) : world.ride.window();
			if (!ok) {
				ctx.again();
				continue;
			}
			const moving = world.ride.form === 'motion';
			note(`ride${n}`, `ride ${n}: ${e.id === 'ride-go' ? 'Явах' : 'Цонхоор харах'} -> ${world.ride.form} (${lengthS} s)`);
			mark(`ride${n}Start`);
			// A ride in motion is SEEN: the page leaves the window (D-043).
			if (moving) stage.show(null);
			let end = null;
			if (moving && !pressed) {
				end = await waitOr(ctx, rideEnd, (world.ride.controller.profile ? world.ride.controller.profile.cueS : 1.2) + TRUE_BLOOD_AT_S);
				if (!end) {
					const r = await trueBlood(ctx, true);
					pressed = r.pressed;
					end = r.ended;
				}
			}
			if (!end) end = await ctx.wait(rideEnd);
			if (end.what === 'arrived') break;
			// Calm view (reset under the glass) or a stop: a new press starts it again.
		}
		mark(`ride${n}End`);
		if (!pressed) await trueBlood(ctx, false);
	}
	/** Leaves a ride (skip paths): an eased stop and its fade, if moving. */
	async function rideOut() {
		if (world.place !== 'L4') return;
		const st = world.ride.state;
		if (st !== 'arrived' && st !== 'stopped' && st !== 'idle') {
			world.ride.skip();
			for (let i = 0; i < 160 && world.ride.state !== 'arrived' && world.ride.state !== 'stopped'; i++) await new Promise((r) => setTimeout(r, 50));
		}
	}
	const toRest = () => {
		world.setWhatIf(false);
		world.setHeart('rest');
		stage.setCalmLines(null);
	};

	// ── The steps (EXPERIENCE-V3.1 part 1) ───────────────────────────────
	const s001 = scene0.steps.find((s) => s.id === 'S0-01');
	const s003 = scene0.steps.find((s) => s.id === 'S0-03');
	const SCRIPTS = {
		// W0 Arrive: the fit check and the calm view (Scene 0's own steps).
		'W0-01': {
			run: (ctx) => s001.run(ctx),
			skip: (ctx) => s001.skip && s001.skip(ctx),
		},
		'W0-02': { run: (ctx) => s003.run(ctx) },
		// W1 The living body: the body appears (one fade); the heart is pressed.
		'W1-01': {
			async run(ctx) {
				stage.show(null);
				await world.showBody();
				world.setEcgNote(true);
				if (world.place !== 'L0') await world.goTo('L0');
				await settle(ctx);
				mark('W1');
				await findWorld(ctx, { id: 'Body_Heart', offer: ['Body_Heart'], hintLine: STRINGS['V2-01.cap.1'] });
				playCue('SND-UI-DONE');
				// Comes with the press and stays through the approach (W2).
				stage.show('caption', cap(rowLines('V1-02.fbr.1', [1])));
			},
			async skip() {
				await world.showBody();
				world.setEcgNote(true);
			},
		},
		// W2 The approach: one eased glide L0 -> L2 (fade form: one fade).
		'W2-01': {
			async run(ctx) {
				if (world.place !== 'L0' && world.place !== 'L2') await world.goTo('L0');
				if (world.place === 'L0') {
					mark('approachIn');
					await world.approachTo('lad');
				}
				await settle(ctx);
				mark('W2');
				await findWorld(ctx, {
					id: 'Model_Heart_LAD',
					offer: ['Model_Heart_LAD'],
					content: cap(lines('V2-02.fbr.2'), { term: termOf('V2-02.fbr.2') }),
					hintLine: STRINGS['V2-02.cap.1'],
				});
				playCue('SND-UI-DONE');
			},
			async skip() {
				await world.goTo('L2');
			},
		},
		// W3 The ride: into the pod, «Явах», «Бодит цус», a fade into the section.
		'W3-01': {
			async run(ctx) {
				stage.show(null);
				world.ride.setNumber(1);
				// The section waits at 15 behind the ride (hidden at L4).
				world.cut.setAge(15);
				if (world.place !== 'L4') await world.goTo('L4');
				mark('W3');
				await ride(ctx, 1, { body: lines('V.ride.cap.1'), withTrueBlood: true });
				stage.show(null);
				await world.goTo('L3');
			},
			async skip() {
				await rideOut();
				world.cut.setAge(15);
				await world.goTo('L3');
			},
		},
		// W4 Fifty years, side view: the hold lever, stops 25 / 35 / 45 / 65.
		// D-052: the first stretch runs in the WALL CLOSE-UP (L3W): after the
		// section has been seen (lock-out + WALL_CU.dwellS) one world fade
		// into the close-up; its own hold 15 -> 25 (main, short: three
		// stretches; demo one, to 18.75); at its last stop one fade back to
		// the section, whose hold goes on from that age (25 / 35 / ...).
		'W4-01': {
			async run(ctx) {
				if (world.place !== 'L3' && world.place !== 'L3W') {
					stage.show(null);
					world.cut.setAge(15);
					await world.goTo('L3');
				}
				await settle(ctx);
				mark('W4');
				const STOP = demo ? { 35: ['V4-03.fbr.1', 2], 65: ['V4-05.fbr.2', 2] } : { 25: ['V4-02.fbr.1', 2], 35: ['V4-03.fbr.1', 2], 45: ['V4-05.fbr.2', 2], 65: ['V4-05.fbr.1', 2] };
				const cu = world.cut.closeUp;
				if (cu.wanted()) {
					stage.show(null);
					await ctx.sleep(WALL_CU.dwellS);
					await cu.enter();
					if (ctx.aborted) return;
					await settle(ctx);
					mark('W4wall');
					// SCRIPT 44 (V4-02.cap.3, narration №46): the close-up's first
					// page names what is in view, under the computed BIG value (the
					// explain layout, as V6-01's entry: UI C.2a keeps a CAPTION to
					// one body line under a value); a watch page for its reading
					// allowance (72 characters), the lever comes with V4-02.cap.2
					// after it. The new term is marked in the text only (weight
					// 700); there is no pointer, so nothing can point at the
					// middle layer's rows (bio closeup item 2).
					const first = panel(lines('V4-02.cap.3'), { value: world.magCaption(), term: termOf('V4-02.cap.3') });
					stage.show('full', first);
					ctx.page({ type: 'watch', chars: charsOf(first), hints: false });
					await ctx.sleep(readingAllowance(72));
					if (ctx.aborted) return;
				}
				if (cu.on) cu.hold();
				else world.cut.holdAge();
				lever.show(true);
				let c = cap(lines('V4-02.cap.2'), { value: world.magCaption() });
				try {
					while (!lever.done) {
						show(ctx, 'caption', c, { hint: { plate: lever } });
						const e = await ctx.wait((x) => x.type === 'lever' && x.what === 'stop' && x.kind === 'age');
						playCue('SND-UI-DONE');
						const s = STOP[e.value];
						if (s) c = cap(rowLines(s[0], [s[1]]), { term: termOf(s[0]) });
						if (lever.done && cu.on) {
							// The close-up's last stop: its page in the close-up (what
							// the student sees there is what it says), a still moment
							// (WALL_CU.endDwellS), then one fade back to the section (the
							// continuation of the student's hold, UI-77: nothing
							// completes by it); the caption stays on the still UI.
							lever.show(false);
							stage.show('caption', c);
							ctx.page({ type: 'watch', chars: charsOf(c), hints: false });
							await ctx.sleep(WALL_CU.endDwellS);
							await cu.leave();
							if (ctx.aborted) return;
							await settle(ctx);
							mark('W4back');
							world.cut.holdAge();
							lever.show(true);
							// bio ruling 4: «Өсгөлт {M}×» on the first caption after a change.
							c = s ? cap(rowLines(s[0], [s[1]]), { value: world.magCaption(), term: termOf(s[0]) }) : cap(lines('V4-02.cap.2'), { value: world.magCaption() });
						}
					}
				} finally {
					lever.show(false);
				}
				stage.show('caption', c);
				lastStopAt = clock;
			},
			async skip() {
				lever.show(false);
				if (world.place !== 'L3') await world.goTo('L3');
				world.cut.setAge(65);
			},
		},
		// W5 The cap cracks, the clot closes (the "what if").
		'W5-01': {
			offered: () => !diagramChosen || s3 === 'diagram',
			async run(ctx) {
				if (world.place !== 'L3') await world.goTo('L3');
				if (story.age.value < 65) world.cut.setAge(65);
				// The 65 line stays its reading time before the next beat.
				if (lastStopAt >= 0) {
					const left = readingAllowance(36) - (clock - lastStopAt);
					lastStopAt = -1;
					if (left > 0) await ctx.sleep(left);
				}
				mark('W5');
				world.setWhatIf(true);
				w5Active = s3 === 'play';
				setCalmOffer({ diagram: s3 === 'play' });
				const here = s3 === 'diagram' ? { id: 'continue', label: STRINGS['NAV.btn.3'] } : { id: 's3-here', label: STRINGS['S3-01.btn.1'] };
				show(ctx, 'caption', cap(lines('NOTE.note.33'), { button: here }), { hint: { button: here.id } });
				await ctx.waitPress(here.id);
				if (here.id === 'continue') {
					w5Active = false;
					engineRef.divert('W5-91');
					await ctx.sleep(0);
					return;
				}
				// From the tear to the reopened heart: the calm panel says the
				// model stopped, not the heart (V.calm.2, F-164).
				stage.setCalmLines(lines('V.calm.2'));
				stage.show(null);
				// RC-15: a 2 s cue, then the tear at the upstream shoulder (~3 s, no clock).
				playCue('SND-S3-CUE');
				await ctx.sleep(TEAR.cueS);
				playCue('SND-S3-CRACK');
				const n = 30;
				for (let i = 1; i <= n; i++) {
					world.cut.setTear(i / n);
					if (i === Math.round(0.55 * n)) playCue('SND-S3-PLATELET');
					await ctx.sleep(TEAR.seconds / n);
				}
				mark('tear');
				// The clot under the hold: the pale head, then the block.
				world.cut.holdClot();
				lever.show(true);
				const c = cap(lines('V5-03.fbr.2'), { term: termOf('V5-03.fbr.2') });
				try {
					while (!lever.done) {
						show(ctx, 'caption', c, { hint: { plate: lever, line: STRINGS['V5-04.h1.1'] } });
						await ctx.wait((x) => x.type === 'lever' && x.what === 'stop' && x.kind === 'clot');
					}
				} finally {
					lever.show(false);
				}
				// The block's sound is SND-MDL-BLOCK (the world's, at the last
				// stop). SND-S3-OCCLUDE is the pod's S3-05 stage: in the room it
				// brought the inside bed in for 4 s and the beat up 4 dB (ALONE).
				mark('blocked');
				w5Active = false;
				setCalmOffer({ diagram: false });
				stage.show('caption', cap(lines('V5-04.fbr.2'), { term: termOf('V5-04.fbr.2') }));
			},
			async skip() {
				w5Active = false;
				setCalmOffer({ diagram: false });
				lever.show(false);
				if (world.place !== 'L3') await world.goTo('L3');
				if (story.age.value < 65) world.cut.setAge(65);
				world.setWhatIf(true);
				stage.setCalmLines(lines('V.calm.2'));
				world.cut.setClot(1);
			},
		},
		// The diagram version (`s3=diagram` or the calm panel's "as a diagram", UI-24).
		'W5-91': {
			offered: () => diagramChosen,
			async run(ctx) {
				lever.show(false);
				setGlassClosed('diagram', true);
				try {
					// SCRIPT 42.2 (bio 2026-12-10 N-6): the drawings of S3-91 with the
					// route V rows V5-91.pan.1-4 (plan-u02.js U02_ROW_FOR).
					for (let n = 1; n <= 4; n++) {
						const p = diagramPage(n);
						const id = routeVRow(`S3-91.pan.${n}`);
						await through(ctx, p.kind, { ...p.content, lines: lines(id), term: termOf(id) });
					}
					// The world shows what the drawings told before the glass opens.
					if (world.place !== 'L3') await world.goTo('L3');
					if (story.age.value < 65) world.cut.setAge(65);
					world.setWhatIf(true);
					stage.setCalmLines(lines('V.calm.2'));
					world.cut.setClot(1);
					stage.show(null);
				} finally {
					setGlassClosed('diagram', false);
				}
			},
			async skip() {
				if (story.age.value < 65) world.cut.setAge(65);
				world.setWhatIf(true);
				world.cut.setClot(1);
				setGlassClosed('diagram', false);
			},
		},
		// The class preset `s3=skip`: the bridge in place of W5 and W6.
		'W5-90': {
			async run(ctx) {
				if (world.place !== 'L3') await world.goTo('L3');
				if (story.age.value < 65) world.cut.setAge(65);
				world.setWhatIf(true);
				world.cut.setClot(1);
				// SCRIPT 42.2 (bio 2026-12-10 N-6): V5-90.pan.1 (no patient, no
				// call line), then V5-05.fbr.4, the core idea and the first
				// «шигдээс»: at least TAKEAWAY_MIN_S before «Үргэлжлүүлэх» (bio
				// V3.1 Q-B); then V.note.16 may join the strip (bio D-3).
				await through(ctx, 'full', panel(lines('V5-90.pan.1'), { term: termOf('V5-90.pan.1'), buttons: [BUTTONS.NEXT] }));
				const core = panel(lines('V5-05.fbr.4'), { term: termOf('V5-05.fbr.4') });
				takeaway(core);
				world.setInfarctShown(true);
				await dwellTakeaway(ctx);
				await through(ctx, 'full', { ...core, buttons: [BUTTONS.CONTINUE] }, 'continue');
				stage.show(null);
			},
			async skip() {
				if (story.age.value < 65) world.cut.setAge(65);
				world.cut.setClot(1);
			},
		},
		// W6 The heart starves, from outside (the heart ring -> L2 blocked).
		'W6-01': {
			async run(ctx) {
				if (world.place === 'L3') {
					await settle(ctx);
					await findWorld(ctx, { id: 'Section_Heart', offer: ['Section_Heart'], rings: true });
				}
				stage.show(null);
				world.setWhatIf(true);
				world.setHeart('blocked');
				await world.goTo('L2');
				// The V.9.7 sequence plays in front of the student («Загвар»):
				// the far area barely contracts; overlay and legend fade in.
				world.setHeart('blocked', { animate: true });
				const overlayAt = clock;
				await settle(ctx);
				mark('W6');
				await findWorld(ctx, { id: 'Model_Heart_Patient', offer: ['Model_Heart_Patient_L2'], hintLine: rowLines('V5-05.cap.1', [2])[0] });
				playCue('SND-UI-DONE');
				// bio 40.1 condition 1: the overlay in view about 2 s first.
				const left = 2 - (clock - overlayAt);
				if (left > 0) await ctx.sleep(left);
				takeaway(panel(lines('V5-05.fbr.4'), { term: termOf('V5-05.fbr.4') }));
				// bio 2026-12-10 lesson-v31 D-3: «шигдээс» has had its first use.
				world.setInfarctShown(true);
			},
			async skip() {
				world.setWhatIf(true);
				world.setHeart('blocked');
				await world.goTo('L2');
			},
		},
		// W7 Open it, side view: the section ring, then wire, balloon, stent held.
		'W7-01': {
			async run(ctx) {
				if (world.place === 'L2') {
					await dwellTakeaway(ctx);
					await settle(ctx);
					await findWorld(ctx, { id: 'Model_Heart_LAD', offer: ['Model_Heart_LAD'], rings: true });
				}
				stage.show(null);
				if (world.place !== 'L3') await world.goTo('L3');
				if (story.fill < 1) world.cut.setClot(1);
				world.cut.setShortened(true);
				// Short and demo routes, or far behind (pace keeper): the wire pre-placed.
				const preplaced = route !== 'main' || ctx.ahead() < -90;
				if (preplaced && story.tools.hold.value < 1) world.cut.setTools(1);
				await settle(ctx);
				mark('W7');
				const entry = panel(lines('V6-01.cap.2'), { value: world.magCaption(), term: termOf('V6-01.cap.2') });
				const withBalloon = panel([...lines('V6-01.cap.2'), ...rowLines('V6-01.cap.1', [2])], { term: termOf('V6-01.cap.1') });
				// bio 2026-12-11 D-1: the stent hold shows V6-01.cap.2 alone, no
				// value line and no bold (the term had its first use on the entry page).
				const stentPanel = panel(lines('V6-01.cap.2'));
				const TOOLS = ['wire', 'balloon', 'stent'];
				const k0 = Math.min(story.tools.hold.stretch, 3);
				try {
					for (let k = k0; k < 3; k++) {
						world.cut.holdTool(TOOLS[k]);
						lever.show(true);
						let stopped = false;
						// bio 2026-12-11 D-2: the wire pre-placed (short, demo, pace
						// keeper) starts the loop at the balloon; the entry page
						// (value line, bold «уян гуурс») shows first, the lever
						// already live, until narration №26 ends (not built yet:
						// voice off, the reading time of V6-01.cap.2, 59 characters)
						// or the first lever press, whichever comes first.
						if (k === 1 && k0 === 1) {
							show(ctx, 'full', entry, { hint: { plate: lever } });
							const e = await waitOr(ctx, (x) => x.type === 'lever' && (x.what === 'hold' || x.what === 'stop') && x.kind === 'balloon', readingAllowance(59));
							stopped = !!e && e.what === 'stop';
						}
						// «уян гуурс» (V6-01.cap.2) stays until the balloon's own shaft is in view (bio Q-B).
						// bio lesson-v31 D-2: the balloon line only at the balloon hold;
						// the stent hold's hint is V5-04.h1.1.
						show(ctx, 'full', k === 1 ? withBalloon : k === 2 ? stentPanel : entry, { hint: { plate: lever, line: k === 2 ? STRINGS['V5-04.h1.1'] : undefined } });
						if (!stopped) await ctx.wait((x) => x.type === 'lever' && x.what === 'stop' && x.kind === TOOLS[k]);
						playCue('SND-UI-DONE');
						mark(TOOLS[k]);
					}
				} finally {
					lever.show(false);
				}
				stage.show('full', panel(lines('V6-02.fbr.2'), { term: termOf('V6-02.fbr.2') }));
				const shownAt = clock;
				// The balloon deflates and withdraws by itself, then the flow comes back.
				for (let i = 0; i < 300 && !world.cut.flowBack; i++) await ctx.sleep(0.1);
				if (!world.cut.flowBack) world.cut.setTools(3, { settle: true });
				mark('flowBack');
				const left = readingAllowance(66) - (clock - shownAt);
				if (left > 0) await ctx.sleep(left);
				world.cut.setShortened(false);
				takeaway(panel(lines('V6-03.fbr.3')));
			},
			async skip() {
				lever.show(false);
				if (world.place !== 'L3') await world.goTo('L3');
				if (story.fill < 1) world.cut.setClot(1);
				world.cut.setTools(3, { settle: true });
				world.cut.setShortened(false);
			},
		},
		// W8 Flow returns (ride 3 on main), the reopened heart, out to the body.
		'W8-01': {
			async run(ctx) {
				if (world.place === 'L3') {
					const withRide = route === 'main' && ctx.ahead() > -60;
					await dwellTakeaway(ctx);
					if (withRide) {
						const go = { id: 'enter-artery', label: STRINGS['V.btn.4'] };
						show(ctx, 'full', panel(lines('V6-03.fbr.3'), { buttons: [go] }), { hint: { button: 'enter-artery' } });
						await ctx.waitPress('enter-artery');
						stage.show(null);
						world.ride.setNumber(3);
						await world.goTo('L4');
						mark('W8ride');
						await ride(ctx, 3, { body: [...lines('V6-03.cap.1'), ...lines('V.ride.cap.1')], withTrueBlood: false });
					} else {
						await settle(ctx);
						await findWorld(ctx, { id: 'Section_Heart', offer: ['Section_Heart'], rings: true });
					}
					stage.show(null);
					await world.goTo('L2', { onSwap: () => world.setHeart('reopened', { animate: true }) });
					world.setWhatIf(true);
					stage.setCalmLines(lines('V.calm.2'));
				} else if (world.place === 'L2') await dwellTakeaway(ctx);
				else if (world.place === 'L4') {
					await rideOut();
					await world.goTo('L2', { onSwap: () => world.setHeart('reopened') });
				}
				await settle(ctx);
				mark('W8L2');
				await findWorld(ctx, { id: 'Body_Return', offer: ['Body_Return'], rings: true });
				stage.show(null);
				mark('approachOut');
				await world.approachTo('body', { onSwap: toRest });
				toRest();
			},
			async skip() {
				await rideOut();
				stage.show(null);
				await world.goTo('L0', { onSwap: toRest });
				toRest();
			},
		},
		// The final caption at L0: the call (S5-05.pan.1 line 1 + V7-02.fbr.2).
		'W8-02': {
			async run(ctx) {
				if (world.place !== 'L0') {
					stage.show(null);
					await rideOut();
					await world.goTo('L0', { onSwap: toRest });
					toRest();
				}
				await settle(ctx);
				mark('W8final');
				const body = [...rowLines('S5-05.pan.1', [1]), ...fill('V7-02.fbr.2', emergencyValues())];
				const fin = { id: 'finish', label: STRINGS['NAV.btn.4'] };
				show(ctx, 'full', panel(body, { buttons: [fin] }), { hint: { button: 'finish' } });
				await ctx.waitPress('finish');
				playCue('SND-S5-FINISH');
				stage.show(null);
			},
		},
	};

	// The calm panel's "as a diagram" during W5 (UI-24): the glass stays
	// closed and the beat goes on at W5-91 (private, UI-93).
	stage.onCalm((calm, s) => {
		if (!calm && s && s.cause === 'calm-diagram' && w5Active && engineRef) {
			w5Active = false;
			diagramChosen = true;
			setCalmOffer({ diagram: false });
			lever.show(false);
			engineRef.divert('W5-91');
		}
	});

	const moments = planMoments(route, s3).map((m) => ({
		...m,
		async enter() {
			if (m.id === 'W0') {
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
					if (wrapUp && step.id !== 'W8-02') return false;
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
			// Before the world: the lever reads `running` only until its update.
			sound.update(delta);
			world.update(delta);
			if (!engine) return;
			const st = engine.state();
			if (st.running && !st.ended && !getSessionState().calm) clock += delta;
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
		/** The finish panel's value line «Өсгөлт 1×» (at L0). */
		finishValue: () => (world.place === 'L0' ? world.magCaption() : null),
		todo: todoList,
		report() {
			return {
				plan: 'u02',
				version: 'V3.1',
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
				beats: { ...beats },
				diagramChosen,
				world: world.report(),
				sound: sound.report(),
				todo: todoList(),
			};
		},
	};
}
