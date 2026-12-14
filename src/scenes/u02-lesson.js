/**
 * @file The route V lesson as engine scenes: route V4 (owner: lesson-
 * designer; T-010, D-053, D-054; docs/lesson/V4-TEACHER-PLAN.md 2.2 as
 * amended by bio 2026-12-11 v4-script; built on EXPERIENCE-V3.1, T-009).
 * Loaded only with `?preview=1&u02=1`, in the boot chunk `boot-u02`
 * (src/scenes/lesson-app.js awaits it before anything is built), with the
 * route V strings (src/lesson/strings-u02.js), the plan
 * (src/lesson/plan-u02.js) and the world (src/scenes/u02-world.js).
 *
 *   const u02 = await createU02Lesson({ stage, route, scene, interactions, cockpit, camera, renderer, log, scene0 });
 *   u02.scenes      the thirteen moments W0-W12 for createEngine
 *   u02.update(delta, engine)   per frame: the world, wrap-up / stop presets
 *   u02.todo()      what still stands in for a part (missing art, sound)
 *   u02.report()    plan, route, presets, world state, V4 results
 *
 * The seen story of V3.1 (the glass body, the approach to the heart, ride
 * 1, the section, the "what if", the starving heart, the rescue, the way
 * back) carries the teacher's lesson: the goal (W0-03); her five steps as
 * numbered steps on the step plate, each started by the student on the
 * model (W4-01 the press on the lining patch, W4-02 the hold that takes
 * cholesterol INTO the wall, W4-03 the press on the white cell, W4-04 the
 * holds to 45 / 65 and «Харьцуулах», W5-01 the crack and the clot, W6-01
 * the heart attack, W6-02 the embolus picture); the "what if" closed back
 * in the body (W8-01); then the risk sort (W9), one habit (W10), five
 * questions (W11, `quiz=vr`) and thanks with the call last (W12).
 *
 * Bio 2026-12-11 v4-script, binding: step 1's press changes only the
 * «Загвар» marks and the held share at the patch (the world's lining);
 * no reward cue from W4-01's press to the end of W6-02 (SND-STATE, never
 * SND-UI-DONE; the "understood" tone SND-UI-DONE only on the W2 end page,
 * with V6-02.fbr.2, RISK.pan.2, the habit page, END.pan.1); the "what if"
 * closes at W8-01 (S5-05.pan.1 line 1), W12 = END.pan.1 -> the call.
 *
 * Every step completes by the student's own act (UI-77): a press on a
 * world target or ring, a hold (or, `tap=1`, a press) on the lever, or a
 * press on a page button or answer. Text: SCRIPT rows only (plan-u02.js
 * names them; checked at build).
 *
 * V5 (T-011, D-057, D-058): with `hands=1` on the link AND the world's
 * hands surface there (`world.hands.on`), the hand beats are played in
 * place of V4 steps, each only while its own surface is there: H0-01 (the
 * first minute with the hands) and H1-01 ("the heart in your hands") for
 * W1-01 and W2-01 (W3-01 then follows with one fade from the body into
 * the pod, no glide); H8-01 ("you are the doctor") for W7-01; HT-01 ("the
 * twin experiment") for W9-01 and W10-01. A beat whose surface is missing
 * or says no gives way to its V4 step. Their scripts are src/lesson/
 * hands-beats.js, fetched in the hands layer's lazy chunk only with
 * `hands=1`: without it this file's route is V4's, step for step. This
 * file gives them the world moves (`go`: the blocked section, the way to
 * the twin lab and back) and, on the short route `route=hands`, sets the
 * blocked section in the ride's own fade (no W4-W6 on that route).
 */
import { BODY_UI, FAR_UI, WALL_CU } from '../core/u02-layout.js';
import { BUTTONS, diagramPage } from '../ui/story-pages.js';
import { META, STRINGS, fill, lines } from '../lesson/strings.js';
import { TAKEAWAY_MIN_S, TEAR, TRUE_BLOOD_AT_S, TRUE_BLOOD_S, U02_LEVELS, V4_HABITS, V4_PACE, V4_PLATE, V4_QUIZ, V4_RISK, V4_TIMES, inForm, planMoments, planRowIds, quizOptions, rideFadeFromLocation, rideSeconds, routeVRow } from '../lesson/plan-u02.js';
import { baselineIn, drawLine } from '../ui/text.js';
import { charsOf, hinter, termOf } from './pages.js';
import { createSideCard, createSideStrip } from '../ui/side-panel.js';
import { drawV4Icon, embolusPicture } from '../bio/v4-pictures.js';
import { enterAudioBody, playCue } from '../audio/engine.js';
import { getRideSettings, setRideAsCell } from '../core/ride.js';
import { getSessionState, setCalmOffer, setGlassClosed } from '../core/session-state.js';
import { isDemo, quizFromLocation, scene3PresetFromLocation, v4PresetsFromLocation } from '../lesson/route.js';
import { startWorldFade, whenWorldFadeIdle } from '../core/fade.js';
// Importing the pack registers the route V rows into STRINGS / META.
import { PACK } from '../lesson/strings-u02.js';
import { PLATE_LIGHT } from '../core/target-plate.js';
import { SECTION_HOLDS } from '../sim/params-v31.js';
import { createMonitorEcg } from '../core/ecg-trace.js';
import { createU02Sound } from '../audio/u02-sound.js';
import { createU02World } from './u02-world.js';
import { emergencyValues } from '../lesson/emergency.js';
import { handsFromLocation } from '../core/xr.js';
import { notifySceneStart } from '../render/governor.js';

/** Route V4's wrap-up and stop presets live in src/lesson/route.js
 *  (V4_PRESETS: last 19, stop 22; maxima 28 / 30). */
export { V4_PRESETS as U02_PRESETS, v4PresetsFromLocation as u02PresetsFromLocation } from '../lesson/route.js';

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

/** The SCRIPT groups of the hands-on pack (src/lesson/strings-hands.js, generated by
 *  tools/strings-from-script.mjs; lazy chunk `hands`): a row of these is read only after
 *  src/lesson/hands-beats.js has been imported. */
const HANDS_GROUPS = new Set(['HAND', 'RESC', 'TWIN', 'WCEL', 'TIME', 'PLAT', 'EFRT', 'RELS', 'RND2', 'RIDE', 'FIBR', 'CLOT', 'HB15', 'HABT']);
const isHandsRow = (id) => HANDS_GROUPS.has(id.slice(0, id.indexOf('.')));

/** UI-86 reading allowance (2 s + 1 s per 12 characters; the engine's
 *  rule, written here so that the main chunk keeps its module joined). */
const readingAllowance = (chars) => 2 + chars / 12;
const charsIn = (l) => (l || []).reduce((n, s) => n + (typeof s === 'string' ? s.length : 0), 0);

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
function panel(body, { value = null, buttons = [], term = null, title = null } = {}) {
	const c = { body, buttons };
	if (value) c.value = value;
	if (term) c.term = term;
	if (title) c.title = title;
	return c;
}

/** Characters of an END page (quiz / sort) for its reading allowance. */
function endChars(c) {
	return charsIn([c.title]) + charsIn(c.stem) + charsIn(c.card) + charsIn(c.feedback) + charsIn((c.answers || []).map((a) => a.text));
}

/** A V4 pictogram (art c435caa) as a card picture: drawn once into the
 *  card's canvas on a light disc (the pictogram's ink needs a light
 *  ground in the dark-palette picture well). */
function iconPicture(name) {
	return {
		key: `v4-icon-${name}`,
		draw(ctx, rect) {
			const s = Math.min(rect.w, rect.h);
			ctx.save();
			ctx.beginPath();
			ctx.arc(rect.x + rect.w / 2, rect.y + rect.h / 2, s * 0.48, 0, Math.PI * 2);
			ctx.fillStyle = '#E4E0D8';
			ctx.fill();
			ctx.restore();
			drawV4Icon(ctx, name, rect.x + (rect.w - s * 0.78) / 2, rect.y + (rect.h - s * 0.78) / 2, s * 0.78);
		},
	};
}

/** W6-02: art's embolus drawing with the «Загвар» plate in its label slot
 *  (the word is SCRIPT's STRIP.fld.time.8, «Загвар»). */
function embolusFigure() {
	const pic = embolusPicture();
	return {
		key: pic.key,
		draw(ctx, rect, p) {
			pic.draw(ctx, rect, p);
			if (!p || !p.font || !pic.labelSlot) return;
			const r = pic.labelSlot(rect);
			const font = p.font('STRIP');
			ctx.save();
			ctx.fillStyle = 'rgba(27, 37, 48, 0.85)';
			ctx.fillRect(r.x, r.y, r.w, r.h);
			drawLine(ctx, STRINGS['STRIP.fld.time.8'], r.x + r.w / 2, baselineIn(r.y, r.h, font), font, { align: 'center', color: '#F7F5F0' });
			ctx.restore();
		},
	};
}

/**
 * @param {{ stage, route, scene, interactions, cockpit, camera, renderer,
 *   log, scene0, search? }} o
 */
export async function createU02Lesson({ stage, route, scene, interactions, cockpit, camera, renderer, log, scene0, search }) {
	// D-062 (byte gate): the hands-on prompt groups live in src/lesson/strings-hands.js, loaded with the
	// lazy `hands` chunk; their rows are checked after that import (below), never read before it.
	const missing = planRowIds().filter((id) => !isHandsRow(id) && !META[id]);
	if (missing.length) throw new Error(`u02: SCRIPT rows missing from the string tables: ${missing.join(', ')}`);
	const s3 = scene3PresetFromLocation(search);
	const rideFade = rideFadeFromLocation(search);
	const presets = v4PresetsFromLocation(search);
	const quiz = quizFromLocation(search, route);
	const demo = isDemo(route);
	// The short hands-on route shows the demo's card set where a V4 step stands in.
	const routeKey = demo || route === 'hands' ? 'demo' : route;
	const todo = new Map();
	const note = (id, what) => {
		if (!todo.has(id)) todo.set(id, new Set());
		todo.get(id).add(what);
	};

	const world = await createU02World({ scene, stage, interactions, cockpit, camera, renderer, route, search });
	ecgFn = world.ecgSource;
	const lever = world.cut.lever;
	const story = world.cut.story;
	const cu = world.cut.closeUp;
	// V5 (D-057): a hand beat is played only when the link asks (`hands=1`),
	// the world has the hands surface AND the beat's own part of it is there;
	// read when a step is reached, never cached (the surface is the world's).
	const handsFlag = handsFromLocation(search);
	let handBeats = null;
	const handsOn = () => !!(handBeats && world.hands && world.hands.on);
	const handBeat = (beat) => handsOn() && handBeats.can(beat);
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
	note('W0-03', 'page 2 has no row of five empty step chips (plan 2.2): the side card has no picture slot on a full page (xr)');
	note('W4-04', 'W4-04.call.1 / .call.2 stand on the card, not as a callout on the section (xr / art: no section callout API)');
	note('W6-02', 'KEY.emb.1 (3 lines) on its own page after the drawing: a figure page holds 2 lines (C.2a); one page wants a 3-line figure or a card picture (xr)');
	note('plate', 'chapter badges use the default drawn icon (drawIcon «cells»): no body / capsule / stent / heart icon yet (xr / art)');
	note('strip', 'the lesson merges its required strip notes over the world\'s by wrapping stage.setStrip and reading world.report().notes; a world API (setLessonNotes) would replace it (xr)');

	// ── State of the visit ───────────────────────────────────────────────
	let diagramChosen = s3 === 'diagram';
	let wrapUp = false;
	let stopNow = false;
	let w5Active = false;
	/** The "what if" was entered and not yet closed by S5-05.pan.1 line 1
	 *  (bio v4-script defect 3: it closes before the class moves on). */
	let whatIfOpen = false;
	/** Lesson seconds (calm frozen), for the dwell of three-line takeaways. */
	let clock = 0;
	let takeawayAt = -1;
	/** A page that needs reading time before the next beat shows one. */
	let holdUntil = -1;
	let engineRef = null;
	const beats = {};
	const mark = (k) => {
		beats[k] = Math.round(clock * 10) / 10;
	};
	const v4 = { compare: 0, quizScore: 0, quizFirst: {}, sort: {}, habit: null, plate: [], noReward: { from: null, to: null }, closedWhatIf: null };

	function show(ctx, kind, content, { type = 'press', hint = {}, chars = null } = {}) {
		stage.show(kind, content);
		ctx.page({ type, chars: chars !== null ? chars : charsOf(content), hint: typeof hint === 'function' ? hint : hinter(stage, hint) });
		return content;
	}
	async function through(ctx, kind, content, id = 'next') {
		show(ctx, kind, content, { hint: { button: id } });
		await ctx.waitPress(id);
	}
	/** A watched page: no hint ladder, its reading allowance slept. */
	async function watch(ctx, kind, content, seconds = null) {
		stage.show(kind, content);
		ctx.page({ type: 'watch', chars: charsOf(content), hints: false });
		await ctx.sleep(seconds !== null ? seconds : readingAllowance(charsOf(content)));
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
	/** The page in view keeps `seconds` before the next beat replaces it. */
	function holdPage(seconds) {
		holdUntil = clock + seconds;
	}
	async function held(ctx) {
		if (holdUntil < 0) return;
		const left = holdUntil - clock;
		holdUntil = -1;
		if (left > 0) await ctx.sleep(left);
	}
	/** SND-STATE (SOUND_LIST T.1): `mark` when the model changes by the
	 *  student's act, `stop` at a hold's stop on a disease step. */
	const sndMark = () => playCue('SND-STATE');
	const sndStop = () => playCue('SND-STATE', { variant: 'stop' });
	/** The "understood" tone (SND-UI-DONE): ONLY on the pages bio allowed. */
	const understood = () => playCue('SND-UI-DONE');
	const setWhatIf = (on) => {
		world.setWhatIf(on);
		if (on) whatIfOpen = true;
	};

	// ── The step plate (D-054 (2), J.21 ruling 7): silent, no reward ────
	let plateNow = null;
	function plateStep(n) {
		if (plateNow === `s${n}`) return;
		plateNow = `s${n}`;
		stage.ui.setStep(n, 'current');
		v4.plate.push(`step ${n}`);
	}
	function plateChapter(moment) {
		const k = V4_PLATE.chapters[moment];
		if (!k || plateNow === `c${k}`) return;
		// QA 2026-12-11 m-1: a step is marked seen on the rail by the next step's
		// plate; the LAST step shown (5) by the chapter that follows it.
		if (plateNow && plateNow[0] === 's') stage.ui.setStep(Number(plateNow.slice(1)), 'seen');
		plateNow = `c${k}`;
		stage.ui.setStep(0, 'current', STRINGS[`V.plate.${k}`], null);
		v4.plate.push(`chapter ${k}`);
	}

	// ── Strip notes the lesson requires (bio v4-script Part 4; SCRIPT 45.5
	// ruling 4) on top of the world's turns: `extra` notes take every other
	// turn at `place` (the world's own list the turns between), `pin` stands
	// alone until the next page. The world's pinned notes (V.note.4 while
	// the white cell rolls, waits, enters; V.note.9 in the packed view) are
	// never replaced. Turns change per page (UI-48), never on a timer.
	const layer = { extra: null, place: null, when: null, pin: null, pinTurn: 0, turn: 0, turn0: 0, fresh: false };
	const PINNED_WORLD = new Set([STRINGS['V.note.4'], STRINGS['V.note.9']]);
	/** T-012 H5: the beat's own notes (V.note.4 in turn with WCEL.note.1 and the
	 *  others, bio hands-phase2 1.1 item 4) stand over the world's V.note.4 pin. */
	let notesOverWorld = false;
	const setStripWorld = stage.setStrip.bind(stage);
	function layerNote(c) {
		if (PINNED_WORLD.has(c.note) && !(notesOverWorld && layer.pin)) return null;
		if (layer.pin) return layer.pin;
		const x = layer.extra;
		if (!x || !x.length || world.place !== layer.place || (layer.when && !layer.when())) return null;
		const k = layer.turn - layer.turn0;
		if (k % 2 === 0) return x[(k / 2) % x.length];
		const list = (world.report().notes || []).filter((n) => !x.includes(n));
		return list.length ? list[((k - 1) / 2) % list.length] : x[((k - 1) / 2) % x.length];
	}
	stage.setStrip = (c) => {
		if (c && c.values) {
			const n = layerNote(c);
			if (n !== null && n !== c.note) return setStripWorld({ values: c.values, note: n });
		}
		return setStripWorld(c);
	};
	stage.onShow(() => {
		layer.turn++;
		// The first page after a layer is set starts its turns (its first note).
		if (layer.fresh) {
			layer.fresh = false;
			layer.turn0 = layer.turn;
		}
		let push = !!layer.extra;
		if (layer.pin && layer.turn > layer.pinTurn) {
			layer.pin = null;
			push = true;
		}
		if (push) world.pushStrip();
	});
	function setLayer(ids, place, when = null) {
		layer.extra = ids ? ids.map((id) => STRINGS[id]) : null;
		layer.place = place;
		layer.when = when;
		layer.turn0 = layer.turn;
		layer.fresh = !!ids;
		world.pushStrip();
	}
	/** `id`: a STRINGS id, or a text the world filled (NOTE.note.6's KF, bio D-3). */
	function pinNote(id) {
		layer.pin = STRINGS[id] !== undefined ? STRINGS[id] : id;
		layer.pinTurn = layer.turn;
		world.pushStrip();
	}

	/**
	 * A world target or ring press (a FIND page). `content` null: the page
	 * in view stays (its words are the context); with nothing in view the
	 * hint line comes as a caption. Ring: from the start (`rings`) or at
	 * hint 2. `hintWorld` { on, off } replaces the ring as the hint-2 cue.
	 */
	async function findWorld(ctx, { id, offer, content = null, hintLine = null, rings = false, hintWorld = null }) {
		world.offer(offer, { rings });
		const on = hintWorld ? hintWorld.on : () => world.offer(offer, { rings: true });
		const off = hintWorld ? hintWorld.off : () => world.offer(offer, { rings });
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
	/** Waits for the lever's next age stop at `age` or later. */
	async function ageStopAt(ctx, age) {
		for (;;) {
			const e = await ctx.wait((x) => x.type === 'lever' && x.what === 'stop' && x.kind === 'age');
			sndStop();
			if (e.value >= age - 1e-6 || lever.done) return e;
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
	/** Back to L0 at rest from anywhere (skip and jump paths). */
	async function toBody() {
		lever.show(false);
		if (world.end.on) return;
		if (world.place === 'L3W') await cu.leave();
		if (world.place !== 'L0') {
			stage.show(null);
			await rideOut();
			await world.goTo('L0', { onSwap: toRest });
		}
		toRest();
	}
	/** bio v4-script defect 3: the "what if" closes back in the body (W8-01)
	 *  before anything else happens; a jump (`last`, `stop`) closes it here. */
	async function closeWhatIf(ctx) {
		if (!whatIfOpen) return;
		await toBody();
		await settle(ctx);
		// «Дараах»: «Үргэлжлүүлэх» does not fit the L0-L2 side card's button row (u02-text-fits).
		await through(ctx, 'full', panel(rowLines('S5-05.pan.1', [1]), { buttons: [BUTTONS.NEXT] }));
		whatIfOpen = false;
		v4.closedWhatIf = engineRef && engineRef.current ? engineRef.current.step : null;
	}
	/** The END state of W9-W11 (world.end; xr J.21 ruling 8) with the music. */
	async function enterEnd() {
		if (!world.end.on) {
			stage.show(null);
			await toBody();
			await world.end.enter();
		}
		sound.music(true);
	}

	// ── World moves of the V5 hand beats (src/lesson/hands-beats.js `go`) ──
	/** One world fade in place, `swap` in its covered frame (as compareTo). */
	async function covered(swap) {
		await whenWorldFadeIdle();
		return startWorldFade({ onSwap: swap });
	}
	/** The artery as W5 and W6 leave it: 65, inside the "what if", blocked. */
	const blockedState = () => {
		lever.show(false);
		if (story.age.value < 65) world.cut.setAge(65);
		setWhatIf(true);
		stage.setCalmLines(lines('V.calm.2'));
		if (story.fill < 1) world.cut.setClot(1);
	};
	/** H8-01: the section's place with the artery blocked; from L2 by the
	 *  student's own press on the artery's ring (as W7-01). `swap` (the
	 *  tray's entry) runs with the state: in a covered frame whenever the
	 *  picture changes (`cover`: a rescue stood here before), else at once. */
	async function toBlocked(ctx, swap, cover = false) {
		setLayer(null);
		if (!v4.noReward.to) v4.noReward.to = performance.now();
		if (world.place === 'L2') {
			await dwellTakeaway(ctx);
			await settle(ctx);
			await findWorld(ctx, { id: 'Model_Heart_LAD', offer: ['Model_Heart_LAD'], rings: true });
		}
		stage.show(null);
		if (cu.on) await cu.leave();
		const set = () => {
			blockedState();
			return swap();
		};
		if (world.place !== 'L3') await world.goTo('L3', { onSwap: set });
		else if (cover || story.age.value < 65 || story.fill < 1 || story.tools.hold.value > 0 || world.cut.flowBack) await covered(set);
		else set();
		await settle(ctx);
	}
	/** Route hands: the section comes blocked after the ride only when no
	 *  hand beat of steps 3-5 will be played (they start from the section at 15). */
	const blockAfterRide = () => route === 'hands' && !['H4-01', 'H5-01', 'H6-01', 'H7-01'].some((b) => handBeat(b));
	/** After ride 1 (W3-01, H2-01): one fade into the section (blocked when no step 2-5 beat follows). */
	const afterRide = () => world.goTo('L3', blockAfterRide() ? { onSwap: blockedState } : undefined);
	/** H5-01: the wall close-up (L3W) of steps 1-2 (`swap` under one cover),
	 *  or entered from the section at its start age (route hands) with `swap`
	 *  in the level's own fade (xr T-012 wiring: `goTo('L3W', { onSwap })`).
	 *  False (and no swap) when L3W cannot stand: the surface needs it. */
	async function toCloseUp(ctx, swap) {
		lever.show(false);
		stage.show(null);
		if (cu.on) {
			await covered(swap);
			return true;
		}
		if (world.place !== 'L3') {
			await rideOut();
			await world.goTo('L3');
		}
		if (!cu.wanted()) return false;
		await world.goTo('L3W', { cause: 'lesson', onSwap: swap });
		await settle(ctx);
		return cu.on;
	}
	/** H5 / H6: to the section (one fade from the close-up or elsewhere;
	 *  `swap` in its covered frame, else at once). */
	async function toSection(swap) {
		lever.show(false);
		if (world.place !== 'L3') {
			stage.show(null);
			await rideOut();
			await world.goTo('L3', swap ? { onSwap: swap } : undefined);
		} else if (swap) swap();
	}
	/** H7-01: the "what if" entry page of W5-01 at the section at 65 (the
	 *  Skip chip out on it, UI-93; the calm panel offers "as a diagram",
	 *  UI-24); plate step 5 and V.calm.2 after «Энд үзэх». */
	async function whatIfEntry(ctx) {
		lever.show(false);
		if (cu.on) await cu.leave();
		const at65 = () => {
			if (story.age.value < 65) world.cut.setAge(65);
		};
		if (world.place !== 'L3') await world.goTo('L3', { onSwap: at65 });
		else if (story.age.value < 65) await covered(at65);
		await held(ctx);
		await settle(ctx);
		mark('W5');
		setWhatIf(true);
		w5Active = true;
		setCalmOffer({ diagram: true });
		const here = { id: 's3-here', label: STRINGS['S3-01.btn.1'] };
		stage.ui.showSkip(true);
		try {
			show(ctx, 'caption', cap(lines('NOTE.note.33'), { button: here }), { hint: { button: here.id } });
			await ctx.waitPress(here.id);
		} finally {
			stage.ui.showSkip(false);
		}
		plateStep(5);
		stage.setCalmLines(lines('V.calm.2'));
	}
	/** H7-01: the EARLIER picture of the embolus (bio 3.4: W6-02's drawing
	 *  «Загвар», the glass closed), each row on it in turn as a watched figure
	 *  page; the moment stands at least `minS`. At the section (L3) the
	 *  section itself (`U02_SectionScale`, with its blood) is hidden under
	 *  one cover while the drawing stands and shown again under one cover
	 *  after it: the section hangs NEARER than the 1.70 m UI layer (1.3 m,
	 *  elevation -1.9..+20) and the full figure page reaches up to +8.8, so
	 *  under the closed glass the section stood as a dark slab over the
	 *  upper two thirds of the drawing (owner headset 2026-12-14, T-015);
	 *  its flowing white cell also crossed the page (u02-body-clear). (The
	 *  heart view L2, where W6-02 stands, puts the centre page over the heart.) */
	async function embolusRows(ctx, ids, minS) {
		// The section and its blood (found by name; the world has no
		// section-hidden call for the lesson yet: xr hand-back T-012).
		const atL3 = world.place === 'L3';
		const section = atL3 ? scene.getObjectByName('U02_SectionScale') : null;
		const flow = atL3 ? scene.getObjectByName('Model_Cutaway_Flow') : null;
		const was = !!(section && section.visible);
		const flowWas = !!(flow && flow.visible);
		const hidden = () => !!(section && was && !section.visible);
		const hideSection = (on) => {
			if (section && was) section.visible = !on;
			if (flow && flowWas) flow.visible = !on;
		};
		try {
			if (section && was) {
				stage.show(null);
				await covered(() => hideSection(true));
				if (!hidden()) hideSection(true);
			}
			setGlassClosed('embolus', true);
			// bio 2026-12-13 R-4 (ruling 3.4): the drawing enlarges the receiving vessel in the muscle.
			setLayer(['NOTE.note.34', 'NOTE.note.33'], world.place);
			const t0 = clock;
			for (let i = 0; i < ids.length; i++) {
				const page = { picture: { ...embolusFigure(), widthDeg: 40 }, lines: lines(ids[i]), term: termOf(ids[i]) };
				const R = readingAllowance(charsOf(page));
				await watch(ctx, 'figure', page, i === ids.length - 1 ? Math.max(R, minS - (clock - t0)) : R);
			}
		} finally {
			setGlassClosed('embolus', false);
			// An abort (Back, Skip, stop) shows the section at once; else one cover.
			if (ctx.aborted) hideSection(false);
		}
		stage.show(null);
		if (hidden()) {
			await covered(() => hideSection(false));
			if (hidden()) hideSection(false);
		}
	}
	/** HT-01: nothing of the lesson stands in the twin lab's way (the lab
	 *  comes by the surface's own fade to the section's place). */
	async function toTwins() {
		lever.show(false);
		setLayer(null);
		stage.show(null);
		if (world.end.on) await world.end.leave();
		if (cu.on) await cu.leave();
	}

	// ── Pace keeper (plan 2.6): seconds behind the plan at a beat ───────
	let plannedBefore = null;
	function behindAt(stepId) {
		if (route !== 'main' || !engineRef || !plannedBefore) return 0;
		const p = plannedBefore(stepId);
		return p === undefined ? 0 : engineRef.state().lessonActive - p;
	}

	// ── The steps (route V4) ─────────────────────────────────────────────
	const s001 = scene0.steps.find((s) => s.id === 'S0-01');
	const SCRIPTS = {
		// W0 Arrive: the fit check (Scene 0's S0-01).
		'W0-01': {
			run: (ctx) => s001.run(ctx),
			skip: (ctx) => s001.skip && s001.skip(ctx),
		},
		// W0-02 the calm page (route V4 form of S0-03, SCRIPT 45.3): V.pan.1
		// names the handle AND the thumb buttons; the calm panel says
		// S0-03.pan.2; S0-03.fbr.1 after «Үргэлжлүүлэх».
		'W0-02': {
			async run(ctx) {
				plateChapter('W0');
				stage.bar.setHinted('calm', true);
				stage.setCalmLines(lines('S0-03.pan.2'));
				try {
					show(ctx, 'full', panel(lines('V.pan.1'), { term: termOf('V.pan.1') }));
					await ctx.wait((x) => x.type === 'mode' && x.mode === 'calm' && x.action);
					stage.bar.setHinted('calm', false);
					await ctx.waitPress('calm-continue');
				} finally {
					stage.bar.setHinted('calm', false);
					stage.setCalmLines(null);
				}
				await through(ctx, 'full', panel([STRINGS['S0-03.fbr.1']], { buttons: [BUTTONS.NEXT] }));
			},
		},
		// W0-03 the goal (the teacher's objective; main: two pages, line 3 of
		// page 2 only with quiz=vr; short, demo: page 1 with «Эхлэх»).
		'W0-03': {
			async run(ctx) {
				plateChapter('W0');
				mark('W0goal');
				const start = { id: 'start', label: STRINGS['SH.btn.1'] };
				const title = STRINGS['W0-03.ttl.1'];
				const p1 = { title: [title], body: lines('W0-03.pan.1'), term: termOf('W0-03.pan.1') };
				if (route === 'main') {
					await through(ctx, 'full', { ...p1, buttons: [BUTTONS.NEXT] });
					const l2 = lines('W0-03.pan.2');
					await through(ctx, 'full', { body: quiz === 'vr' ? l2 : l2.slice(0, 2), buttons: [start] }, 'start');
				} else await through(ctx, 'full', { ...p1, buttons: [start] }, 'start');
			},
		},
		// W1 The living body: the body appears (one fade); the heart is pressed.
		'W1-01': {
			async run(ctx) {
				plateChapter('W1');
				stage.show(null);
				await world.showBody();
				world.setEcgNote(true);
				if (world.place !== 'L0') await world.goTo('L0');
				await settle(ctx);
				mark('W1');
				await findWorld(ctx, { id: 'Body_Heart', offer: ['Body_Heart'], hintLine: STRINGS['V2-01.cap.1'] });
				// Comes with the press and stays through the approach (W2).
				stage.show('caption', cap(rowLines('V1-02.fbr.1', [1])));
			},
			async skip() {
				await world.showBody();
				world.setEcgNote(true);
			},
		},
		// W2 The approach: one eased glide L0 -> L2; the end page says what the
		// coronary arteries do and where they run (outcome O1).
		'W2-01': {
			async run(ctx) {
				plateChapter('W2');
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
					content: cap([...lines('V2-02.fbr.2'), STRINGS['W2-01.cap.3']], { term: termOf('V2-02.fbr.2') }),
					hintLine: STRINGS['V2-02.cap.1'],
				});
				// The W2 end page: the "understood" tone (SCRIPT 45.5 ruling 1).
				understood();
			},
			async skip() {
				await world.goTo('L2');
			},
		},
		// W3 The ride: into the pod, «Явах», «Бодит цус», a fade into the section.
		'W3-01': {
			async run(ctx) {
				plateChapter('W3');
				stage.show(null);
				world.ride.setNumber(1);
				// The section waits at 15 behind the ride (hidden at L4).
				world.cut.setAge(15);
				if (world.place !== 'L4') await world.goTo('L4');
				// W3-01.note.1 the first strip turn of the ride (SCRIPT 45.1).
				setLayer(['W3-01.note.1'], 'L4');
				mark('W3');
				try {
					await ride(ctx, 1, { body: lines('V.ride.cap.1'), withTrueBlood: true });
				} finally {
					setLayer(null);
				}
				stage.show(null);
				// The short hands-on route has no V4 W4-W6: without the hand beats
				// H5-H7 the section comes blocked (RESC.pan.1 frames it as a model
				// case), set in this fade; with them it stays at 15 for H5's close-up.
				await afterRide();
			},
			async skip() {
				setLayer(null);
				await rideOut();
				world.cut.setAge(15);
				await afterRide();
			},
		},
		// ── W4 Steps 1-4 (bio 2026-12-11 v4-script; plan 2.2 option A) ──
		// Step 1: after the section's dwell, one fade into the wall close-up
		// (L3W, D-052); its first page V4-02.cap.3 (bio defect 19); the press on
		// the patch (marked from the page start, bio defect 13) changes ONLY the
		// «Загвар» marks and the held share at the patch (bio defect 1, J.22).
		'W4-01': {
			async run(ctx) {
				plateStep(1);
				if (world.place !== 'L3' && world.place !== 'L3W') {
					stage.show(null);
					world.cut.setAge(15);
					await world.goTo('L3');
				}
				await settle(ctx);
				mark('W4');
				v4.noReward.from = v4.noReward.from || performance.now();
				if (!cu.on && cu.wanted()) {
					cu.lining(0);
					stage.show(null);
					await ctx.sleep(WALL_CU.dwellS);
					await cu.enter();
					if (ctx.aborted) return;
					await settle(ctx);
				}
				if (!cu.on) {
					// No close-up (a restart away from 15): the step's text with
					// «Дараах» (bio defect 19: V4-02.cap.3 line 2 names the cells).
					note('W4-01', 'played without the close-up: the lining state set by the page press, not on the patch');
					await through(ctx, 'caption', cap(rowLines('V4-02.cap.3', [2]), { term: termOf('V4-02.cap.3'), button: BUTTONS.NEXT }));
					cu.lining(1, 0, { instant: true });
					sndMark();
					await watch(ctx, 'full', panel(lines('STEPV.exp.1')));
					return;
				}
				mark('W4wall');
				// SCRIPT 44 (V4-02.cap.3): the close-up's first page names what is
				// in view, under the computed BIG value; a watch page for its
				// reading allowance (72 characters).
				const first = panel(lines('V4-02.cap.3'), { value: world.magCaption(), term: termOf('V4-02.cap.3') });
				await watch(ctx, 'full', first, readingAllowance(72));
				if (ctx.aborted) return;
				// STEPV.note.1a / .1b required from W4-01.cap.1 to the end of W4-02.
				setLayer(['STEPV.note.1a', 'STEPV.note.1b'], 'L3W');
				// The patch carries its mark from the page start; hint 2 lifts it fully.
				cu.lining(0, 0.5);
				await findWorld(ctx, {
					id: 'Closeup_Lining_Site',
					offer: ['Closeup_Lining_Site'],
					content: cap(lines('W4-01.cap.1')),
					hintLine: STRINGS['W4-01.h1.1'],
					hintWorld: { on: () => cu.lining(0, 1), off: () => cu.lining(0, 0.5) },
				});
				// The press set the lining state itself (the world's target).
				if (!(cu.liningState.target > 0)) cu.lining(1);
				sndMark();
				mark('lining');
				stage.show(null);
				for (let i = 0; i < 40 && !cu.liningState.done; i++) await ctx.sleep(0.1);
				await watch(ctx, 'full', panel(lines('STEPV.exp.1')));
			},
			async skip() {
				lever.show(false);
				if (!cu.on && cu.wanted()) await cu.enter();
				cu.lining(1, 0, { instant: true });
				if (cu.on) setLayer(['STEPV.note.1a', 'STEPV.note.1b'], 'L3W');
			},
		},
		// Step 2: cholesterol goes INTO the wall: the close-up's own hold
		// 15 -> 25 (main, short three stretches; demo one to 18.75). Every stop
		// SND-STATE `stop` (never SND-UI-DONE); STEPV.exp.2 at the last stop.
		'W4-02': {
			async run(ctx) {
				plateStep(2);
				if (cu.on) {
					if (!layer.extra) setLayer(['STEPV.note.1a', 'STEPV.note.1b'], 'L3W');
					cu.hold();
				} else {
					if (world.place !== 'L3') await world.goTo('L3');
					world.cut.holdAge();
				}
				const lastAge = cu.on ? cu.plan.to : 25;
				lever.show(true);
				let c = cap(lines('V4-02.cap.2'), { value: world.magCaption() });
				try {
					for (;;) {
						show(ctx, 'caption', c, { hint: { plate: lever } });
						const e = await ageStopAt(ctx, -1);
						if (e.value >= lastAge - 1e-6 || (cu.on && lever.done)) break;
						c = cap(lines('V4-02.cap.2'));
					}
				} finally {
					lever.show(false);
				}
				mark('W4age25');
				await watch(ctx, 'full', panel(lines('STEPV.exp.2'), { term: termOf('STEPV.exp.2') }));
				setLayer(null);
			},
			async skip() {
				lever.show(false);
				setLayer(null);
				if (cu.on) await cu.leave();
				if (world.place !== 'L3') await world.goTo('L3');
				world.cut.setAge(25);
			},
		},
		// Step 3: a white cell from the blood rolls along the patch, stops, the
		// student presses it (a press while it rolls waits for its stop, J.22
		// ruling 2), it goes in (V.note.4 alone on the strip, ruling 3); one
		// fade back to the section; the hold 25 -> 35; STEPV.exp.3 at 35.
		'W4-03': {
			async run(ctx) {
				plateStep(3);
				setLayer(null);
				const W = cu.white;
				if (cu.on) {
					if (W.state === 'IDLE') W.start();
					mark('whiteStart');
					world.offer(['Cell_White_Closeup']);
					const sel = (x) => x.type === 'select' && x.id === 'Cell_White_Closeup';
					let pressed = null;
					if (W.state === 'ROLLING') pressed = await waitOr(ctx, (x) => sel(x) || (x.type === 'closeup' && x.what === 'white' && x.state !== 'ROLLING'), W.rollSeconds + 3);
					if (!pressed || !sel(pressed)) pressed = await findWorld(ctx, { id: 'Cell_White_Closeup', offer: ['Cell_White_Closeup'], content: cap(lines('W4-03.cap.1')), hintLine: STRINGS['W4-03.h1.1'] });
					else world.offer([]);
					sndMark();
					mark('whitePress');
					stage.show(null);
					const maxS = W.rollSeconds + W.afterPressSeconds + 4;
					for (let t = 0; t < maxS && !W.done; t += 0.1) await ctx.sleep(0.1);
					if (!W.done) W.skip();
					mark('whiteIn');
					// The close-up's last page, a still moment, one fade back.
					await ctx.sleep(WALL_CU.endDwellS);
					await cu.leave();
					if (ctx.aborted) return;
					await settle(ctx);
					mark('W4back');
				} else {
					// A-lite (plan 2.3) without the close-up: the hold alone.
					note('W4-03', 'played without the close-up: no white-cell press (A-lite)');
					if (world.place !== 'L3') await world.goTo('L3');
				}
				world.cut.holdAge();
				lever.show(true);
				// bio ruling 4: «Өсгөлт {M}×» on the first caption after a change.
				const c = cap(lines('V4-02.cap.2'), { value: world.magCaption() });
				try {
					show(ctx, 'caption', c, { hint: { plate: lever } });
					await ageStopAt(ctx, 35);
				} finally {
					lever.show(false);
				}
				mark('W4age35');
				// STEPV.exp.3 stays while the lever for step 4 is live (W4-04).
				stage.show('full', panel(lines('STEPV.exp.3'), { term: termOf('STEPV.exp.3') }));
			},
			async skip() {
				lever.show(false);
				if (cu.on) {
					cu.white.skip();
					await cu.leave();
				}
				if (world.place !== 'L3') await world.goTo('L3');
				world.cut.setAge(35);
			},
		},
		// Step 4: the plaque grows (45 STEPV.exp.4a, 65 STEPV.exp.4b; a route
		// without 45 shows both at 65, bio defect 17), V.note.19 + NOTE.note.12
		// on the strip from 45; «Харьцуулах» 65 <-> 15 (main); KEY.ath.1.
		'W4-04': {
			async run(ctx) {
				plateStep(4);
				if (world.place !== 'L3') {
					stage.show(null);
					if (cu.on) await cu.leave();
					else await world.goTo('L3');
				}
				if (story.age.value < 35 - 1e-6) world.cut.setAge(35);
				world.cut.holdAge();
				lever.show(true);
				const exp3 = panel(lines('STEPV.exp.3'), { term: termOf('STEPV.exp.3') });
				let page = { kind: stage.shown && stage.shown.kind === 'full' ? 'full' : 'caption', c: stage.shown && stage.shown.kind === 'full' ? exp3 : cap(lines('V4-02.cap.2'), { value: world.magCaption() }) };
				let saw45 = false;
				try {
					while (!lever.done) {
						show(ctx, page.kind, page.c, { hint: { plate: lever } });
						const e = await ctx.wait((x) => x.type === 'lever' && x.what === 'stop' && x.kind === 'age');
						sndStop();
						if (Math.abs(e.value - 45) < 1e-6) {
							saw45 = true;
							setLayer(['NOTE.note.12'], 'L3', () => !world.cut.comparing);
							page = { kind: 'full', c: panel(lines('STEPV.exp.4a'), { term: termOf('STEPV.exp.4a') }) };
						} else page = { kind: 'caption', c: cap(lines('V4-02.cap.2')) };
					}
				} finally {
					lever.show(false);
				}
				mark('W4age65');
				setLayer(['NOTE.note.12'], 'L3', () => !world.cut.comparing);
				if (!saw45) await watch(ctx, 'full', panel(lines('STEPV.exp.4a'), { term: termOf('STEPV.exp.4a') }));
				await watch(ctx, 'full', panel(lines('STEPV.exp.4b')));
				if (route === 'main') {
					// «Харьцуулах» (W4-04.btn.1): the section at 15, then back at 65,
					// each one covered swap (J.22 ruling 4); SND-COMPARE both ways.
					const btn = { id: 'compare', label: STRINGS['W4-04.btn.1'] };
					await through(ctx, 'caption', cap(lines('W4-04.cap.1'), { button: btn }), 'compare');
					for (const [age, call, again] of [
						[15, 'W4-04.call.1', true],
						[65, 'W4-04.call.2', false],
					]) {
						playCue('SND-COMPARE');
						v4.compare++;
						log.v4('compare', v4.compare);
						stage.show(null);
						const got = await world.cut.compareTo(age);
						if (got === null) note('W4-04', `compareTo(${age}) did nothing (${world.place})`);
						mark(`compare${age}`);
						if (again) await through(ctx, 'caption', cap(lines(call), { button: btn }), 'compare');
						else await watch(ctx, 'caption', cap(lines(call)));
					}
				}
				// The key term (bio part 2): at least V4_TIMES.keyTermS, until W5's first page.
				const key = panel(lines('KEY.ath.1'), { term: termOf('KEY.ath.1') });
				stage.show('full', key);
				ctx.page({ type: 'watch', chars: charsOf(key), hints: false });
				holdPage(Math.max(V4_TIMES.keyTermS, readingAllowance(charsOf(key))));
				mark('KEYath');
			},
			async skip() {
				lever.show(false);
				if (cu.on) await cu.leave();
				if (world.cut.comparing) await world.cut.compareTo(65, { instant: true });
				if (world.place !== 'L3') await world.goTo('L3');
				world.cut.setAge(65);
				setLayer(null);
			},
		},
		// W5 Step 5a: the cap cracks, the clot closes (the "what if"); the plate
		// shows step 5 only inside the frame (after «Энд үзэх»); the Skip chip
		// is out on the entry page (skipOffer, UI-93).
		'W5-01': {
			offered: () => !diagramChosen || s3 === 'diagram',
			async run(ctx) {
				setLayer(null);
				if (world.place !== 'L3') await world.goTo('L3');
				if (story.age.value < 65) world.cut.setAge(65);
				await held(ctx);
				mark('W5');
				setWhatIf(true);
				w5Active = s3 === 'play';
				setCalmOffer({ diagram: s3 === 'play' });
				const here = s3 === 'diagram' ? { id: 'continue', label: STRINGS['NAV.btn.3'] } : { id: 's3-here', label: STRINGS['S3-01.btn.1'] };
				stage.ui.showSkip(true);
				try {
					show(ctx, 'caption', cap(lines('NOTE.note.33'), { button: here }), { hint: { button: here.id } });
					await ctx.waitPress(here.id);
				} finally {
					stage.ui.showSkip(false);
				}
				plateStep(5);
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
						sndStop();
					}
				} finally {
					lever.show(false);
				}
				// The block's sound is SND-MDL-BLOCK (the world's, at the last stop).
				mark('blocked');
				w5Active = false;
				setCalmOffer({ diagram: false });
				// STEPV.note.5 («гэнэт») from the block to the end of W5 (SCRIPT 45.1).
				setLayer(['STEPV.note.5'], 'L3');
				stage.show('caption', cap(lines('V5-04.fbr.2'), { term: termOf('V5-04.fbr.2') }));
			},
			async skip() {
				stage.ui.showSkip(false);
				w5Active = false;
				setCalmOffer({ diagram: false });
				lever.show(false);
				if (world.place !== 'L3') await world.goTo('L3');
				if (story.age.value < 65) world.cut.setAge(65);
				setWhatIf(true);
				plateStep(5);
				stage.setCalmLines(lines('V.calm.2'));
				world.cut.setClot(1);
				setLayer(['STEPV.note.5'], 'L3');
			},
		},
		// The diagram version (`s3=diagram` or the calm panel's "as a diagram", UI-24).
		'W5-91': {
			offered: () => diagramChosen,
			async run(ctx) {
				plateStep(5);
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
					setWhatIf(true);
					stage.setCalmLines(lines('V.calm.2'));
					world.cut.setClot(1);
					stage.show(null);
				} finally {
					setGlassClosed('diagram', false);
				}
			},
			async skip() {
				if (story.age.value < 65) world.cut.setAge(65);
				setWhatIf(true);
				world.cut.setClot(1);
				setGlassClosed('diagram', false);
			},
		},
		// The class preset `s3=skip`: the bridge in place of W5 and W6.
		'W5-90': {
			async run(ctx) {
				await held(ctx);
				plateStep(5);
				if (world.place !== 'L3') await world.goTo('L3');
				if (story.age.value < 65) world.cut.setAge(65);
				setWhatIf(true);
				world.cut.setClot(1);
				// SCRIPT 42.2 (bio 2026-12-10 N-6): V5-90.pan.1 (no patient, no
				// call line), then V5-05.fbr.4, the core idea and the first
				// «шигдээс»: at least TAKEAWAY_MIN_S before «Үргэлжлүүлэх» (bio
				// V3.1 Q-B); then V.note.16 the first strip turn (bio D-3, 45.5 (2)).
				await through(ctx, 'full', panel(lines('V5-90.pan.1'), { term: termOf('V5-90.pan.1'), buttons: [BUTTONS.NEXT] }));
				const core = panel(lines('V5-05.fbr.4'), { term: termOf('V5-05.fbr.4') });
				takeaway(core);
				world.setInfarctShown(true);
				pinNote('V.note.16');
				await dwellTakeaway(ctx);
				await through(ctx, 'full', { ...core, buttons: [BUTTONS.CONTINUE] }, 'continue');
				stage.show(null);
			},
			async skip() {
				if (story.age.value < 65) world.cut.setAge(65);
				world.cut.setClot(1);
			},
		},
		// W6 Step 5b: the heart starves, from outside (the heart ring -> L2 blocked).
		'W6-01': {
			async run(ctx) {
				plateStep(5);
				// STEPV.note.5 (L3 only) stays while the block page stands for the ring.
				if (world.place === 'L3') {
					await settle(ctx);
					await findWorld(ctx, { id: 'Section_Heart', offer: ['Section_Heart'], rings: true });
				}
				setLayer(null);
				stage.show(null);
				setWhatIf(true);
				world.setHeart('blocked');
				await world.goTo('L2');
				// The V.9.7 sequence plays in front of the student («Загвар»):
				// the far area barely contracts; overlay and legend fade in.
				world.setHeart('blocked', { animate: true });
				const overlayAt = clock;
				await settle(ctx);
				mark('W6');
				await findWorld(ctx, { id: 'Model_Heart_Patient', offer: ['Model_Heart_Patient_L2'], hintLine: rowLines('V5-05.cap.1', [2])[0] });
				// A step of disease: the neutral marker, never SND-UI-DONE (bio 45.5 (1)).
				sndStop();
				// bio 40.1 condition 1: the overlay in view about 2 s first.
				const left = 2 - (clock - overlayAt);
				if (left > 0) await ctx.sleep(left);
				takeaway(panel(lines('V5-05.fbr.4'), { term: termOf('V5-05.fbr.4') }));
				// bio 2026-12-10 lesson-v31 D-3: «шигдээс» has had its first use;
				// V.note.16 is the FIRST strip turn and stands >= 4 s (45.5 (2)).
				world.setInfarctShown(true);
				pinNote('V.note.16');
				await ctx.sleep(V4_TIMES.infarctNoteS);
				mark('W6note16');
			},
			async skip() {
				setLayer(null);
				setWhatIf(true);
				world.setHeart('blocked');
				await world.goTo('L2');
				world.setInfarctShown(true);
			},
		},
		// W6-02 Step 5c: the embolus as a still drawing «Загвар», AFTER the heart
		// attack, never its cause (bio 2.1); the glass closed while it stands.
		'W6-02': {
			offered: () => behindAt('W6-02') <= V4_PACE.embolusBehindS,
			async run(ctx) {
				plateStep(5);
				await dwellTakeaway(ctx);
				mark('W6embolus');
				setGlassClosed('embolus', true);
				const t0 = clock;
				try {
					await through(ctx, 'figure', { picture: { ...embolusFigure(), widthDeg: 40 }, lines: [], buttons: [BUTTONS.NEXT] });
					// The term page: «Үргэлжлүүлэх» once the beat has stood V4_TIMES.embolusS.
					const emb = panel(lines('KEY.emb.1'), { term: termOf('KEY.emb.1') });
					await watch(ctx, 'full', emb, Math.max(V4_TIMES.embolusS - (clock - t0), 2));
					// «Дараах»: the L2 side card's button row is too narrow for «Үргэлжлүүлэх».
					await through(ctx, 'full', { ...emb, buttons: [BUTTONS.NEXT] });
				} finally {
					setGlassClosed('embolus', false);
				}
				stage.show(null);
				v4.noReward.to = performance.now();
			},
			async skip() {
				setGlassClosed('embolus', false);
				v4.noReward.to = performance.now();
			},
		},
		// W7 Open it, side view: the section ring, then wire, balloon, stent held.
		'W7-01': {
			async run(ctx) {
				plateChapter('W7');
				if (!v4.noReward.to) v4.noReward.to = performance.now();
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
						// bio 2026-12-11 D-2: the wire pre-placed starts the loop at the
						// balloon; the entry page shows first, the lever already live,
						// until its reading time or the first lever press.
						if (k === 1 && k0 === 1) {
							show(ctx, 'full', entry, { hint: { plate: lever } });
							const e = await waitOr(ctx, (x) => x.type === 'lever' && (x.what === 'hold' || x.what === 'stop') && x.kind === 'balloon', readingAllowance(59));
							stopped = !!e && e.what === 'stop';
						}
						show(ctx, 'full', k === 1 ? withBalloon : k === 2 ? stentPanel : entry, { hint: { plate: lever, line: k === 2 ? STRINGS['V5-04.h1.1'] : undefined } });
						if (!stopped) await ctx.wait((x) => x.type === 'lever' && x.what === 'stop' && x.kind === TOOLS[k]);
						// The rescue's stops: neutral; the "understood" tone comes with
						// V6-02.fbr.2 at the stent (SCRIPT 45.5 (1)).
						if (k < 2) sndStop();
						mark(TOOLS[k]);
					}
				} finally {
					lever.show(false);
				}
				stage.show('full', panel(lines('V6-02.fbr.2'), { term: termOf('V6-02.fbr.2') }));
				understood();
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
		// W8 Flow returns (ride 3 on main), the reopened heart, out to the body;
		// the first page back in the body closes the "what if" (bio defect 3).
		'W8-01': {
			async run(ctx) {
				plateChapter('W8');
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
				await settle(ctx);
				mark('W8close');
				await closeWhatIf(ctx);
			},
			async skip(ctx) {
				await rideOut();
				stage.show(null);
				await world.goTo('L0', { onSwap: toRest });
				toRest();
				// The closing line is not skipped with the beat (bio defect 3).
				await closeWhatIf(ctx);
			},
		},
		// W9 Risk factors (O4): one card at a time; the card always ends in its
		// right column; «Зөв.» + the reason or the reason alone (never «Буруу»).
		'W9-01': {
			async run(ctx) {
				await closeWhatIf(ctx);
				plateChapter('W9');
				await enterEnd();
				mark('W9');
				const set = route === 'main' && behindAt('W9-01') > V4_PACE.fourCardsBehindS ? V4_RISK.order.short : V4_RISK.order[routeKey] || V4_RISK.order.main;
				const cols = [[], []];
				const base = () => ({ title: STRINGS['RISK.ttl.1'], heads: [STRINGS['RISK.hd.1'], STRINGS['RISK.hd.2']], cols: [cols[0].slice(), cols[1].slice()] });
				const btns = [
					{ id: 'risk-can', label: STRINGS['RISK.btn.1'], icon: 'open' },
					{ id: 'risk-cannot', label: STRINGS['RISK.btn.2'], icon: 'shut' },
				];
				for (const n of set) {
					const card = lines(`RISK.card.${n}`);
					const ask = { form: 'sort', ...base(), card, buttons: btns, feedback: [STRINGS['RISK.pan.1']], kind: 'other' };
					show(ctx, 'end', ask, { chars: endChars(ask) });
					const e = await ctx.waitPress('risk-can', 'risk-cannot');
					const choice = e.id === 'risk-can' ? 'can' : 'cannot';
					const k = V4_RISK.cards[n];
					const right = choice === k.key;
					log.sortChoice(n, choice, right);
					v4.sort[n] = { choice, right };
					cols[k.key === 'can' ? 0 : 1].push(card.join(' '));
					playCue('SND-SORT');
					const fb = lines(right ? `RISK.fbr.${k.fb}` : `RISK.fbw.${k.fb}`);
					const done = { form: 'sort', ...base(), card: null, feedback: fb, kind: right ? 'right' : 'other' };
					stage.show('end', done);
					ctx.page({ type: 'watch', chars: endChars(done), hints: false });
					await ctx.sleep(0.3);
					playCue(right ? 'SND-QUIZ-RIGHT' : 'SND-QUIZ-OTHER');
					await ctx.sleep(Math.max(V4_TIMES.sortFeedbackMinS, readingAllowance(charsIn(fb))) - 0.3);
				}
				// «Дараах» (NAV.btn.1): the END panel's next pill is 12.5 degrees (xr), too narrow for «Үргэлжлүүлэх».
				const fin = { form: 'sort', ...base(), card: null, feedback: [STRINGS['RISK.pan.2'], STRINGS['RISK.note.1']], kind: 'other', next: { id: 'continue', label: STRINGS['NAV.btn.1'] } };
				show(ctx, 'end', fin, { chars: endChars(fin), hint: { button: 'continue' } });
				await ctx.waitPress('continue');
				understood();
			},
			async skip() {
				if (stopNow) return;
				if (!world.end.on && !whatIfOpen) {
					await toBody();
					await world.end.enter();
					sound.music(true);
				}
			},
		},
		// W10 One habit (O4): a positive personal take-away.
		'W10-01': {
			offered: () => behindAt('W10-01') <= V4_PACE.habitBehindS,
			async run(ctx) {
				await closeWhatIf(ctx);
				plateChapter('W10');
				await enterEnd();
				mark('W10');
				const cards = V4_HABITS.map((h) => ({ id: `habit-${h.n}`, label: lines(`HAB.card.${h.n}`), picture: iconPicture(h.icon) }));
				show(ctx, 'cards', { lines: [STRINGS['HAB.pan.1']], cards });
				const e = await ctx.wait((x) => x.type === 'press' && /^habit-\d$/.test(x.id));
				const h = V4_HABITS.find((x) => `habit-${x.n}` === e.id);
				playCue('SND-HABIT');
				v4.habit = h.n;
				log.v4('habit', h.n);
				await through(ctx, 'full', panel(lines(`HAB.fbr.${h.line}`), { buttons: [BUTTONS.NEXT] }));
				await through(ctx, 'full', panel([STRINGS['HAB.fbr.1']], { buttons: [BUTTONS.CONTINUE] }), 'continue');
				understood();
			},
		},
		// W11 The teacher's five questions (quiz=vr): bio's text; first try
		// scored; one retry; after a second other choice the key is shown.
		...Object.fromEntries(
			[1, 2, 3, 4, 5].map((n) => [
				`W11-0${n}`,
				{
					offered: () => quiz === 'vr',
					async run(ctx) {
						await closeWhatIf(ctx);
						plateChapter('W11');
						await enterEnd();
						mark(`W11-${n}`);
						const key = V4_QUIZ.key[n];
						const answers = quizOptions(n).map((k) => ({ id: `ans-${k}`, text: STRINGS[`QUIZ.${n}.${k}`], state: '' }));
						const base = { form: 'quiz', title: fill('QUIZ.ttl.tmpl', { i: n })[0], stem: lines(`QUIZ.${n}.q`) };
						const page = (feedback, kind, next = null) => ({ ...base, answers: answers.map((a) => ({ ...a })), feedback, kind, next });
						// Hint 1 (QUIZ.h1.1) in the feedback row: the END panel has no hint line.
						const hint = (level) => {
							if ((level === 1 || level === 3) && !answers.some((a) => a.state)) stage.show('end', page([STRINGS['QUIZ.h1.1']], 'other'));
						};
						const first = page([], 'other');
						show(ctx, 'end', first, { chars: endChars(first), hint });
						let tries = 0;
						let feedback = null;
						let kind = 'other';
						for (;;) {
							const e = await ctx.wait((x) => x.type === 'press' && /^ans-[a-d]$/.test(x.id) && answers.some((a) => a.id === x.id && a.state === ''));
							const k = e.id.slice(4);
							tries++;
							const right = k === key;
							// QA 2026-12-11 M-1: only the first try of the FIRST visit is
							// scored (a «Дахин» asks the questions of the moment again).
							if (tries === 1 && !v4.quizFirst[n]) {
								log.quizFirst(n, k, right);
								v4.quizFirst[n] = { option: k, right };
								if (right) v4.quizScore++;
							}
							if (right) {
								for (const a of answers) a.state = a.id === e.id ? 'right' : 'off';
								feedback = lines(`QUIZ.${n}.right`);
								kind = 'right';
								playCue('SND-QUIZ-RIGHT');
								break;
							}
							playCue('SND-QUIZ-OTHER');
							answers.find((a) => a.id === e.id).state = 'dim';
							if (tries >= 2) {
								for (const a of answers) if (a.state !== 'dim') a.state = a.id === `ans-${key}` ? 'right' : 'off';
								feedback = [STRINGS[`QUIZ.${n}.wrong`]];
								break;
							}
							const again = page([STRINGS[`QUIZ.${n}.wrong`], STRINGS['QUIZ.retry.1']], 'other');
							show(ctx, 'end', again, { chars: endChars(again), hint: () => {} });
						}
						const answered = page(feedback, kind);
						stage.show('end', answered);
						ctx.page({ type: 'watch', chars: endChars(answered), hints: false });
						await ctx.sleep(V4_TIMES.quizNextS);
						const withNext = page(feedback, kind, { id: 'quiz-next', label: STRINGS['NAV.btn.1'] });
						show(ctx, 'end', withNext, { chars: 0, hint: { button: 'quiz-next' } });
						await ctx.waitPress('quiz-next');
					},
				},
			]),
		),
		// W11-06 the private score: first-try right answers, the band line;
		// SND-SCORE the same for every band; never a pass / fail.
		'W11-06': {
			offered: () => quiz === 'vr',
			async run(ctx) {
				await enterEnd();
				plateChapter('W11');
				const S = v4.quizScore;
				const band = S === 5 ? '5' : S >= 3 ? '34' : '02';
				log.v4('score', S);
				mark('W11score');
				playCue('SND-SCORE');
				await through(ctx, 'full', panel([STRINGS[`QUIZ.score.${band}`]], { value: fill('QUIZ.score.tmpl', { S })[0], buttons: [BUTTONS.CONTINUE] }), 'continue');
			},
		},
		// W12 Thank you (END.pan.1, the "understood" tone), then the call last.
		'W12-01': {
			async run(ctx) {
				await closeWhatIf(ctx);
				plateChapter('W12');
				if (world.end.on) {
					stage.show(null);
					await world.end.leave();
				} else await toBody();
				await settle(ctx);
				mark('W12');
				v4.score = v4.quizScore;
				const thanks = panel(lines('END.pan.1'));
				understood();
				await watch(ctx, 'full', thanks, Math.max(V4_TIMES.thanksS, readingAllowance(charsOf(thanks))));
				const body = fill('V7-02.fbr.2', emergencyValues());
				const fin = { id: 'finish', label: STRINGS['NAV.btn.4'] };
				const end = show(ctx, 'full', panel(body, { buttons: [fin] }), { hint: { button: 'finish' } });
				// T-013 (V5_WAY, the hands route's last "next stage"): the button is
				// outlined from R (its reading allowance; lesson seconds, frozen in
				// calm), not first at the ladder's hint 2 (R + 16 s). V4 unchanged.
				let finished = false;
				if (handsOn())
					ctx.sleep(readingAllowance(charsOf(end))).then(
						() => {
							if (!finished && stage.shown) stage.pulse('finish');
						},
						() => {},
					);
				await ctx.waitPress('finish');
				finished = true;
				if (handsOn()) stage.pulse(null);
				sound.music(false);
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
			// V5: H7 gives way (its tray away); W5-91, then the V4 steps W6-01 / W6-02.
			if (handBeats && engineRef.current && engineRef.current.step === 'H7-01') handBeats.yieldBeat('H7-01');
			engineRef.divert('W5-91');
		}
	});

	// V5 (T-011, D-057): the scripts of the hand beats (H0-01, H1-01, H8-01,
	// HT-01) come in the hands layer's lazy chunk, only with `hands=1`.
	if (handsFlag) {
		const { createHandBeats } = await import(/* webpackChunkName: "hands" */ '../lesson/hands-beats.js');
		// The hands-on pack's rows (registered by that import) are checked here, as the others above.
		const missingH = planRowIds().filter((id) => isHandsRow(id) && !META[id]);
		if (missingH.length) throw new Error(`u02: SCRIPT rows missing from the string tables: ${missingH.join(', ')}`);
		const go = {
			blocked: toBlocked,
			twins: toTwins,
			body: toBody,
			covered,
			closeWhatIf,
			reopen: () => SCRIPTS['W7-01'].skip(),
			shortened: (on) => world.cut.setShortened(on),
			// T-012 (H5-H7): the close-up, the section, its age, the "what if"
			// entry and frame, the blocked state, the embolus picture, the
			// no-reward window of the log, the stop preset.
			closeUp: toCloseUp,
			section: toSection,
			age: () => story.age.value,
			setAge: (age) => world.cut.setAge(age),
			whatIf: whatIfEntry,
			whatIfEnd: () => {
				w5Active = false;
				setCalmOffer({ diagram: false });
			},
			blockedState,
			embolus: embolusRows,
			noReward: (k) => {
				if (k === 'from') v4.noReward.from = v4.noReward.from || performance.now();
				else v4.noReward.to = performance.now();
			},
			stopping: () => stopNow,
			// T-013 H2: «Бодит цус» during the ride; the fade into the section after it.
			trueBlood,
			afterRide,
			notesOverWorld: (on) => {
				notesOverWorld = !!on;
				world.pushStrip();
			},
		};
		handBeats = createHandBeats({ stage, world, log, route, s3, plateChapter, plateStep, mark, note, settle, waitOr, show, pinNote, setLayer, cap, panel, rowLines, charsIn, readingAllowance, sndStop, now: () => clock, lessonSeconds: () => (engineRef ? engineRef.state().lessonActive : null), go });
		Object.assign(SCRIPTS, handBeats.scripts);
	}

	/** `last`: from then only the quiz (quiz=vr) and the end are offered;
	 *  `stop`: only the end (the call). */
	const WRAP_KEEP = /^(W11-0[1-6]|W12-01)$/;
	const moments = planMoments(route, s3, quiz, handBeat).map((m) => ({
		...m,
		/** The seconds of the steps this visit plays (a hand beat or its V4
		 *  step: whichever the world's surface allows now). */
		get budget() {
			return m.steps.reduce((n, step) => n + (step.counts(handBeat) ? step.target : 0), 0);
		},
		async enter() {
			if (m.id === 'W0') {
				notifySceneStart();
				stage.setStrip(null);
				enterAudioBody({ heart: false });
			}
		},
		async exit() {},
		// "Дахин" of the pause panel restarts the moment (UI-51): W4 goes
		// back to the section at 15 with the lining unmarked.
		async restart() {
			lever.show(false);
			stage.ui.showSkip(false);
			setLayer(null);
			if (m.id === 'W4') {
				if (cu.on) await cu.leave();
				if (world.cut.comparing) await world.cut.compareTo(65, { instant: true });
				cu.reset();
				if (world.place === 'L3') world.cut.setAge(15);
			}
			if (handsOn()) handBeats.restart(m.id);
		},
		// Without `hands=1` the hand beats are not in the route at all.
		steps: m.steps.filter((step) => handsFlag || step.hands !== true).map((step) => {
			const sc = SCRIPTS[step.id];
			if (!sc) throw new Error(`u02: no script for ${step.id}`);
			const ownOffered = step.offered;
			return {
				...step,
				offered: () => {
					if (stopNow) return step.id === 'W12-01';
					if (wrapUp && !WRAP_KEEP.test(step.id)) return false;
					// A step of one form only (plan-u02.js `hands`, `beat`): the hand
					// beat while its surface is there, else the V4 step it stands for.
					if (!inForm(step, handBeat)) return false;
					if (sc.offered && !sc.offered()) return false;
					return ownOffered ? ownOffered() : true;
				},
				run: (ctx) => sc.run(ctx),
				skip: sc.skip ? (ctx) => (stopNow ? undefined : sc.skip(ctx)) : undefined,
			};
		}),
	}));
	// The plan's seconds before a step on this route (pace keeper), in the
	// form the visit plays now.
	plannedBefore = (stepId) => {
		let sum = 0;
		for (const m of moments)
			for (const s of m.steps) {
				if (s.id === stepId) return sum;
				if (s.on.includes(route) && !s.private && (!s.s3 || s.s3.includes(s3)) && (!s.quiz || quiz === 'vr') && inForm(s, handBeat)) sum += s.target;
			}
		return undefined;
	};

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
			if (st.running && !st.ended && !getSessionState().calm) {
				clock += delta;
				if (handBeats) handBeats.update(delta);
			}
			if (!wrapUp && st.headsetSeconds >= presets.last * 60) {
				wrapUp = true;
				note('presets', `wrap-up at ${presets.last}:00 (headset ${st.headsetSeconds} s, step ${st.step}; quiz ${quiz})`);
			}
			if (!stopNow && st.headsetSeconds >= presets.stop * 60 && st.running && !st.ended && st.step !== 'W12-01') {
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
				version: 'V4',
				route,
				s3,
				quiz,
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
				whatIfOpen,
				v4: { ...v4, plate: v4.plate.slice(), stepNow: stage.ui.step ? { ...stage.ui.step } : null },
				// V5 phase 1b: `hands=1` asked, the hand beats played, what they logged.
				hands: { flag: handsFlag, on: handsOn(), ...(handBeats ? handBeats.report() : null) },
				world: world.report(),
				sound: sound.report(),
				todo: todoList(),
			};
		},
	};
}
