/**
 * @file Beat H6, "turn time, measure, try to wipe", done BY HAND (owner:
 * xr-interaction-engineer; T-012; D-060; UI_RULES J.23; bio review
 * 2026-12-12 hands-phase2 Part 2, tables 2.2-2.4). Loaded ONLY with
 * `hands=1`, in the hands layer's lazy chunk (import it with the chunk name
 * "hands"); a self-contained module: it needs the layer (src/core/hands.js),
 * the art's kit 2 (src/bio/hands-kit2.js, passed in: `createTimeWheel`,
 * `createMeasureMarks`), the sim's logic (src/sim/channel-measure.js) and a
 * small `section` object from whoever owns the far display.
 *
 * DO NEAR, SEE FAR. One tool stands on a STILL TRAY inside the seated reach
 * box of UI-70, on the midline (either hand), placed once at `enter()` from
 * the student's own reach (`hands.comfortPoint`): the time wheel. The
 * lengthwise section far away is the display AND the thing measured: the
 * hand aims at it as at any far thing. One hand is always enough, nothing
 * asks for precision, nothing is scored by speed, and (a disease step)
 * nothing is rewarded: no reward sound, no sparkle, neutral ticks only.
 *
 *   THE MEASURE  AIM a free hand at the far section: two bracket marks
 *                appear at the lumen's two edges of the NEAREST station (A =
 *                the part beside the plaque, upstream; B = the throat),
 *                standing open outside the edges, and a thin ring shows
 *                where the hand points. SQUEEZE (trigger or grip): the marks
 *                close with the finger (the larger of the two buttons; each
 *                counts once it was seen open while the hand aims, so a grip
 *                held closed never blocks the trigger, T-013); at the press
 *                they sit ON the edges
 *                and the plate shows the model's value in real millimetres,
 *                one decimal, a decimal comma («3,0»): the sim's number
 *                (`read`), never typed here. No placement, no precision:
 *                the marks snap. A reading stands until the aim goes to the
 *                other station or the age changes. Required: one reading at
 *                the start (the student's own "before", any station), one
 *                at B at 45 and one at B at 65. More are free, at any age
 *                the picture stands at, and change nothing.
 *   THE WHEEL    TAKE the knob (either finger button, from beside it; it is
 *                not pulled from afar) and TURN it round the hub: the angle
 *                of the palm about the wheel's axis, clockwise seen from
 *                above = forward. Once taken the wheel stays with that hand
 *                WHATEVER THE BUTTONS DO (held, opened, pressed again: the
 *                layer's hold is sticky 'keep', T-013, so a squeeze while
 *                turning is no let-go and no second take), until the hand
 *                moves away from it. One turn is ten years;
 *                a backward turn does nothing; the age follows at no more
 *                than 5 years a second (the sim's ratchet and rate: a
 *                faster hand is not followed faster) and the wheel shows
 *                the AGE, so it may trail a fast hand. One haptic tick per
 *                year in the turning hand, the drawn age on the wheel's
 *                plate. The wheel is LOCKED (it does not light, it cannot
 *                be taken) until the "before" is measured, and at the stops
 *                45 and 65 until B is measured there: at a stop the knob
 *                leaves the hand by itself with one neutral stop tick.
 *   THE WIPE     at 65, after the reading: AIM at the lining over the
 *                plaque and DRAG with the finger down (a fresh press; either
 *                button: one that has opened since the reading, so a grip
 *                still closed from it never blocks the trigger, T-013). A small disc rides ON the lining where the hand
 *                points (a ring while the finger is up); the sim adds the
 *                stroke along the lining. NOTHING changes, ever: no call to
 *                the section is made, nothing is marked, nothing is left
 *                behind (bio 2.4: not even a cleaner patch), and the marks
 *                left at B still read the same. One soft tick when the
 *                finger lands; the glide itself is smooth: no tick. Done
 *                after the sim's stroke (half the plaque's length). The
 *                finger may go on wiping afterwards; nothing more is sent.
 *
 * CALM (and the layer switched off): everything freezes (the sim is updated
 * with `calm`: no turn is saved up), the layer lets the knob go, marks that
 * stand stay where they are, nothing can be read or wiped.
 *
 * No text is drawn here except drawn digits (the art's plates). No
 * allocation per frame: scratch objects are module level, records are made
 * at creation, events allocate only when something happens.
 *
 * THE `section` INTERFACE (what the far display must do; the world passes
 * it in, the dev scene `?dev=hands-time` has the same adapter):
 *   art                optional { section(x, params, out) }: the JS twin of
 *                      the section that is DRAWN (route V: `{ section:
 *                      cutawaySection }`): createChannelMeasure's `art`, so
 *                      the read-out is the drawn picture's width. Without
 *                      it the sim reads its own section
 *   setAge(age)        a SEEK of the section story to an age, without the
 *                      hold lever (route V: `story.age.seek(age)`; never
 *                      begin / advance / release). Called at `enter()` with
 *                      the entering age, then only in frames in which the
 *                      age changed, and by `skip()`
 *   edges(station, top, bottom) -> boolean
 *                      writes the WORLD positions of the lining's two
 *                      surface points on the cut face, on a line across the
 *                      artery at station 'A' | 'B', at the section's age
 *                      NOW: `top` on the side that never moves, `bottom` on
 *                      the plaque's side (THREE.Vector3; false = not
 *                      available). Event time only. The cut face's frame is
 *                      read from these four points at `enter()`, so the
 *                      display may stand anywhere, at any scale
 *   lining(u, out) -> Vector3 | null
 *                      the WORLD position of the lining's surface over the
 *                      plaque on the cut face at share u of the plaque's
 *                      length (0 = its upstream shoulder, 1 = its downstream
 *                      shoulder), at the section's age now: the strip the
 *                      wipe rides on. Event time only
 *   setStripClock(key, lapse)   optional; the strip's time key, only when it
 *                      changes: 'ageLapse' while the age runs («Хурдасгасан»),
 *                      'still' whenever the picture stands («Зогссон»); at a
 *                      stop 'still' comes with `lapse` = the sim's played
 *                      stretch { years, seconds, unit: 'years' | 'months',
 *                      value } for «Секундэд {Y} жил / {MO} сар» (read it,
 *                      never keep it), else `lapse` is null; null at
 *                      `leave()`
 *   setChannelEmpty(on)   optional; true at `enter()`, false at `leave()`:
 *                      the channel is drawn empty for the whole beat (bio
 *                      2.3, 2.4; route V: `cutFlow.setFlowHidden(on)`, with
 *                      NOTE.note.7 standing on the strip)
 *   atStop(age)        optional; once when the age holds at 45 and at 65
 *                      (route V: `lad.setAge(age)`, the state name), and by
 *                      `skip()` with 65
 *
 *   const time = createHandsTime({ hands, kit, section, onEvent, aimFree? });
 *       aimFree  optional (hand) => boolean: false while that hand's ray
 *                belongs to something else (the world: its pointer is on a
 *                UI panel or owns a press, as the layer's own far aim
 *                does): such a hand does not aim at the section, so ONE
 *                press never does two things
 *   parent.add(time.group);       // a STILL seat-frame parent at identity
 *   time.enter({ fromAge? }) -> boolean
 *       fromAge  the age the section stands at (15 .. below 45; default
 *                and normally 25). The picture may jump to it: call
 *                `enter()` under a cover or accept the cut
 *   time.leave()                  everything off; the section is left at
 *                                 the age it has (call `skip()` first for
 *                                 the end state)
 *   time.skip() -> boolean        the section at 65 at once, the three
 *                                 readings from the sim, the marks standing
 *                                 at B, `done` set; under a page change
 *   time.update(dt, calm)         once per frame, AFTER the hands layer
 *   time.status() -> object       dev and audits (allocates)
 *   time.active, time.done
 *   time.step                     'idle' | 'before' | 'turn' | 'stop' |
 *                                 'wipe' | 'done'
 *   time.result                   { widths: { 25, 45, 65 }, turns, seconds,
 *                                 wipeMetres }: the SAME object, rewritten
 *                                 in place. `widths` in real mm (null until
 *                                 read; `25` = the "before", read at
 *                                 `fromAge`); `turns` = forward turns that
 *                                 counted; `seconds` of live time;
 *                                 `wipeMetres` = the stroke on the display
 *   time.out                      the sim's live outputs (read only)
 *   time.hint(what, level)        THE WAY ON (T-013, V5_WAY of src/lesson/
 *                                 hands-beats.js): a slow ring at the thing
 *                                 (src/scenes/hands-white.js WAY_POINT):
 *                                 'measure' the station, 'turn' the knob
 *                                 (while no hand turns it), 'wipe' the
 *                                 lining; 0 = off; nothing in a pause
 *   time.target() -> { what, object, radius, hand } | null
 *                                 the act the step waits for, for a
 *                                 wordless hint (the SAME object every
 *                                 call): 'measure' (aim at the station) /
 *                                 'squeeze', 'take' / 'turn' the knob,
 *                                 'wipe' the lining
 * Events, `onEvent({ type: 'hands', what, action, ... })` (`action` true =
 * the student's own deliberate act, UI-77; marked * here):
 *   'wheel-taken'* { hand, how }     'age' { age }  at each whole 5 years
 *   'stop' { age, hand }             'measured'* { hand, age, station, mm,
 *   'wipe-start'* { hand }             text }
 *   'wipe-done'* { hand }            'time-done' { skipped }
 * ('measured' is sent for every reading; the ones that move the beat on are
 * the first one and those with station 'B' at a 'stop' age.)
 */
import * as THREE from 'three';

import { CHANNEL_EVENT, CHANNEL_MEASURE, createChannelMeasure, measureChannel } from '../sim/channel-measure.js';
import { HANDS, REACH_BOX, reachCheck } from '../core/hands.js';
import { EYE_Y } from '../core/layout.js';
import { MARK_MATERIAL_PARAMS } from '../core/room-marks.js';
import { createWayPointer } from './hands-white.js';
import { getSessionState } from '../core/session-state.js';
import { handsSound } from '../audio/hands-sound.js';

const TAU = Math.PI * 2;

/** Sizes and feel values of the beat (metres, seconds, radians; UI_RULES
 *  J.23). Every number is EXTRAPOLATION until a headset check (adults
 *  first). The bio constants (range, gear, rate, stops, stations, the
 *  wipe's stroke) are the sim's: CHANNEL_MEASURE. */
export const TIME_BEAT = Object.freeze({
	ids: Object.freeze({ knob: 'Time_Knob' }),
	/** The WORK POINT, where the palm is when it works (as slice B, J.25
	 *  ruling 2): `hands.comfortPoint` on the midline, read into this part
	 *  of the reach box so that the knob holds for the eye at E and at
	 *  E - 0.10 all the way round the hub. */
	work: Object.freeze({ front: Object.freeze([0.28, 0.32]), below: Object.freeze([0.3, 0.33]) }),
	/** The wheel's axis stands `beyondM` beyond the work point (0.30-0.34 m
	 *  in front of the shoulder line: a palm that goes round it 50 mm out
	 *  stays inside the box's 0.25-0.40); the tray's top lies `dropM` under
	 *  it (the knob's middle is then about the palm's height). */
	tray: Object.freeze({ beyondM: 0.02, dropM: 0.06, widthM: 0.24, depthM: 0.26, thickM: 0.008, centreZ: 0.025 }),
	/** The wheel: grab sphere round the knob; the palm's angle about the
	 *  axis counts between `minM` (nearer the axis the angle is noise) and
	 *  `turnM` from it and within `liftM` of the knob's height; the hand
	 *  has let go when it is `leaveM` off the axis or the knob's height; a
	 *  step of more than `maxStepRad` in one frame is a jump, not a turn;
	 *  the tick of a year and the stop [strength, ms]. */
	wheel: Object.freeze({ grabM: 0.05, minM: 0.012, turnM: 0.13, liftM: 0.08, leaveM: 0.2, maxStepRad: 0.6, tick: Object.freeze([0.3, 15]), stop: Object.freeze([0.7, 45]) }),
	/** The marks on the far display: a bracket's width (its bar is 9 mm,
	 *  0.4 degree at 1.3 m; the digits 54 mm, 2.4 degrees); they lie
	 *  `liftM` in front of the cut face; open, each stands `gapK` of the
	 *  healthy channel's drawn width outside its edge; the hand aims AT THE
	 *  SECTION while its ray meets the face within `windowXK` / `windowYK`
	 *  of that width round the stations and the plaque; the station in
	 *  force stays until the aim is `keepK` of the stations' distance past
	 *  their middle; the tick of a reading. */
	marks: Object.freeze({ size: 0.09, glyphs: 3, liftM: 0.02, gapK: 0.25, windowXK: 0.35, windowYK: 0.5, keepK: 0.08, steps: 32, read: Object.freeze([0.5, 30]) }),
	/** The wipe: samples of the lining over the plaque; the finger is ON
	 *  the lining while the aim is within `windowK` of the healthy width of
	 *  it; movement counts beyond `deadM` (a hand that trembles wipes
	 *  nothing) and up to `maxStepM` a frame (a jump is not a stroke); the
	 *  tick when the finger lands. */
	wipe: Object.freeze({ samples: 17, windowK: 0.5, deadM: 0.02, maxStepM: 0.25, touch: Object.freeze([0.3, 20]) }),
	/** The aim's ring (0.26 degree line at 1.3 m, UI-80) and the disc of a
	 *  finger that is down. */
	aim: Object.freeze({ ringM: 0.03, lineM: 0.006, dotM: 0.018, z: 0.003 }),
});

/** Instrument hues (src/bio/hands-kit.js KIT_COLORS; these stand if the kit
 *  passed in has none): no tissue colour. */
const FALLBACK_COLORS = Object.freeze({ lagoon: '#5FCFE0' });
const TRAY_COLOR = '#2E3A46';
const MODES = ['hidden', 'open', 'closed'];
const SIDES = ['right', 'left'];

// ── Scratch (module level: no allocation per frame) ─────────────────────
const _v = new THREE.Vector3();
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();
const _d = new THREE.Vector3();
const _x = new THREE.Vector3();
const _y = new THREE.Vector3();
const _z = new THREE.Vector3();
const _o = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _m = new THREE.Matrix4();
const _sec = {};

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const r3 = (n) => Math.round(n * 1000) / 1000;

/**
 * @param {{ hands: object, kit: object, section: object,
 *   onEvent?: ((e: object) => void) | null,
 *   aimFree?: ((hand: 'left' | 'right') => boolean) | null }} o
 *   hands: the layer of src/core/hands.js; kit: the module
 *   src/bio/hands-kit2.js (`createTimeWheel`, `createMeasureMarks`);
 *   section, aimFree: see the file comment
 */
export function createHandsTime({ hands, kit, section, onEvent = null, aimFree = null }) {
	if (!hands || !kit || typeof kit.createTimeWheel !== 'function' || typeof kit.createMeasureMarks !== 'function') throw new Error('hands-time: needs the hands layer and the hands kit 2');
	if (!section || typeof section.setAge !== 'function' || typeof section.edges !== 'function' || typeof section.lining !== 'function') throw new Error('hands-time: needs a section with setAge(age), edges(station, top, bottom) and lining(u, out)');
	const S = TIME_BEAT;
	const W = S.wheel;
	const MK = S.marks;
	const WP = S.wipe;
	const E = CHANNEL_EVENT;
	const D = CHANNEL_MEASURE.dial;
	const N = WP.samples;
	const art = section.art && typeof section.art.section === 'function' ? section.art : null;
	const tint = { ...FALLBACK_COLORS, ...(kit.KIT_COLORS || {}) };

	/** The marks' program (stock basic, fog, no map: src/core/room-marks.js),
	 *  so the tray and the aim's ring add no program. */
	const material = (color, name) => {
		const m = new THREE.MeshBasicMaterial({ color, ...MARK_MATERIAL_PARAMS });
		m.name = name;
		return m;
	};
	const owned = [];
	const mesh = (geometry, mat, name, parent) => {
		const o = new THREE.Mesh(geometry, mat);
		o.name = name;
		parent.add(o);
		owned.push(geometry);
		if (owned.indexOf(mat) < 0) owned.push(mat);
		return o;
	};

	// ── The tray and the wheel (tray frame: +Y up, -Z away from the
	//    student, +X to the right; the origin on the tray's top, under the
	//    wheel's axis) ─────────────────────────────────────────────────────
	const group = new THREE.Group();
	group.name = 'Time_Root';
	group.visible = false;
	const tray = new THREE.Group();
	tray.name = 'Time_Tray';
	group.add(tray);
	const plate = mesh(new THREE.BoxGeometry(S.tray.widthM, S.tray.thickM, S.tray.depthM), material(TRAY_COLOR, 'Time_TrayMaterial'), 'Time_Tray_Plate', tray);
	plate.position.set(0, -S.tray.thickM / 2, S.tray.centreZ);
	const wheel = kit.createTimeWheel();
	tray.add(wheel.group);
	const knob = wheel.grip;
	const knobY = knob.position.y;
	const knobR = Math.hypot(knob.position.x, knob.position.z);
	/** What the layer takes for the knob: an empty object on it. The layer
	 *  moves it with the hand; the knob itself stays on its wheel. */
	const knobHold = new THREE.Object3D();
	knobHold.name = 'Time_Knob_Hold';
	knobHold.position.copy(knob.position);
	tray.add(knobHold);

	// ── What is drawn on the far display (the `far` frame: the cut face's
	//    own, read from the section at enter(): x along the flow, y from the
	//    plaque's side to the side that never moves, z to the student; its
	//    origin on station A's top edge, lifted off the face; metres) ──────
	const far = new THREE.Group();
	far.name = 'Time_Far';
	group.add(far);
	const marks = kit.createMeasureMarks({ size: MK.size, glyphs: MK.glyphs });
	marks.group.visible = false;
	far.add(marks.group);
	const aimMaterial = material(tint.lagoon, 'Time_AimMaterial');
	const ring = mesh(new THREE.RingGeometry(S.aim.ringM - S.aim.lineM, S.aim.ringM, 40), aimMaterial, 'Time_Aim_Ring', far);
	const dot = mesh(new THREE.CircleGeometry(S.aim.dotM, 24), aimMaterial, 'Time_Aim_Dot', far);
	ring.visible = dot.visible = false;
	/** Where a hint may point (`target()`): the station to measure at, the
	 *  middle of the lining over the plaque. */
	const stationAnchor = new THREE.Object3D();
	stationAnchor.name = 'Time_Station';
	far.add(stationAnchor);
	const wipeAnchor = new THREE.Object3D();
	wipeAnchor.name = 'Time_Lining';
	far.add(wipeAnchor);
	/** The way on (T-013): a ring facing the seat's eye (E in the root's frame). */
	const way = createWayPointer({ hands, parent: group, name: 'Time', eye: (o) => group.localToWorld(o.set(0, EYE_Y, 0)) });

	// ── State ────────────────────────────────────────────────────────────
	let dial = null;
	let out = null;
	let active = false;
	let registered = false;
	let step = 'idle';
	let from = D.from;
	let done = false;
	let skipped = false;
	/** The age the section was last sent, the whole year on the wheel's
	 *  plate, the last whole 5 years reported, the stop's age. */
	let sectionAge = NaN;
	let shownYear = -1;
	let lastFive = 0;
	let stopAge = 0;
	/** The wheel: the hand on it, the palm's accumulated angle about the
	 *  axis (forward = rising: the sim's `angle`), its last angle. */
	let wheelHand = null;
	let handAngle = 0;
	let lastTheta = 0;
	let hasTheta = false;
	/** The far frame: the healthy channel's drawn width, the stations' x
	 *  and their middle, the aim's window, the inverse of its world turn. */
	let H = 0;
	let xA = 0;
	let xB = 0;
	let midX = 0;
	let winX0 = 0;
	let winX1 = 0;
	let winY0 = 0;
	let winY1 = 0;
	const farInverse = new THREE.Quaternion();
	/** The aim: the hand that points at the section, where its ray meets
	 *  the face (far frame). */
	let aimHand = null;
	let hitX = 0;
	let hitY = 0;
	const rays = { left: { grip: null, ray: null }, right: { grip: null, ray: null } };
	/** Each hand's fist as this beat reads it, PER BUTTON (T-013: a grip
	 *  held closed never blocks the trigger): each button closed with the
	 *  layer's two values and seen OPEN while it could act (a press that
	 *  arrives closed reads and wipes nothing); for the hand, of the buttons
	 *  that count: closed, the press of this frame, the larger value. */
	const fist = () => ({ closed: false, edge: false, armed: false, v: 0, t: { closed: false, armed: false }, g: { closed: false, armed: false } });
	const fists = { left: fist(), right: fist() };
	function disarm() {
		for (let i = 0; i < 2; i++) {
			const f = fists[SIDES[i]];
			f.armed = f.t.armed = f.g.armed = false;
		}
	}
	/** One button of a fist this frame (`aiming`: its hand points at the section). */
	function readButton(f, b, value, tracked, wiping, aiming) {
		const was = b.closed;
		b.closed = tracked && (was ? value > HANDS.openAt : value >= HANDS.closeAt);
		// The wipe: a button that has opened since the reading may wipe,
		// wherever it opened. The measure: only a button seen open WHILE its
		// hand aims may read (it is armed in measureStep).
		if (wiping) {
			if (!b.closed) b.armed = true;
		} else if (!aiming) b.armed = false;
		if (!b.armed) return;
		if (b.closed && !was) f.edge = true;
		if (b.closed) f.closed = true;
		if (value > f.v) f.v = value;
	}
	/** The marks: 0 hidden, 1 open (they follow the aim and the finger),
	 *  2 closed on a reading; their station, the edges they stand at (far
	 *  frame; u = the unit from the bottom edge to the top one), how far
	 *  they are closed, the value on the plate. */
	let marksMode = 0;
	let marksStation = null;
	let marksK = -1;
	let marksText = '';
	const edge = { tx: 0, ty: 0, bx: 0, by: 0, ux: 0, uy: 1, span: 0 };
	/** The wipe: the lining over the plaque as a line (far frame; `ls` =
	 *  length along it), the finger on it, where it was last counted. */
	const lx = new Float32Array(N);
	const ly = new Float32Array(N);
	const ls = new Float32Array(N);
	let liningReady = false;
	let nearX = 0;
	let nearY = 0;
	let nearS = 0;
	let wipeOn = false;
	let wipeHand = null;
	let wipeS = 0;
	let wipeStarted = false;
	let clockKey;
	let clockLapse = null;
	const work = { front: 0, below: 0 };
	const result = { widths: { 25: null, 45: null, 65: null }, turns: 0, seconds: 0, wipeMetres: 0 };
	const aim = { what: null, object: null, radius: 0, hand: null };
	const counts = { takes: 0, ticks: 0, stops: 0, readings: 0, touches: 0, sectionAges: 0 };
	const log = [];

	function say(what, action, extra) {
		log.push(what);
		if (log.length > 40) log.shift();
		if (!onEvent) return;
		try {
			onEvent({ type: 'hands', what, action: !!action, ...(extra || {}) });
		} catch (err) {
			console.error('[PAGE_ERROR] hands time event handler failed:', err);
		}
	}

	function placeTray() {
		hands.comfortPoint(_v, 0);
		work.front = clamp(REACH_BOX.shoulderBackM - _v.z, S.work.front[0], S.work.front[1]);
		work.below = clamp(EYE_Y - _v.y, S.work.below[0], S.work.below[1]);
		tray.position.set(0, EYE_Y - work.below - S.tray.dropM, REACH_BOX.shoulderBackM - work.front - S.tray.beyondM);
	}

	function pushClock(key, lapse) {
		if (key === clockKey && lapse === clockLapse) return;
		clockKey = key;
		clockLapse = lapse;
		if (section.setStripClock) section.setStripClock(key, lapse);
	}

	// ── The far frame ────────────────────────────────────────────────────
	/** The cut face's frame from the section's four edge points (event
	 *  time). False when the section gives none. */
	function frameFar() {
		if (!section.edges('A', _a, _b) || !section.edges('B', _c, _d)) return false;
		_y.subVectors(_a, _b);
		H = _y.length();
		if (!(H > 1e-6)) return false;
		_y.divideScalar(H);
		_x.subVectors(_c, _a);
		_x.addScaledVector(_y, -_x.dot(_y));
		if (!(_x.lengthSq() > 1e-12)) return false;
		_x.normalize();
		_z.crossVectors(_x, _y);
		_q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
		group.updateWorldMatrix(true, false);
		far.position.copy(_a).addScaledVector(_z, MK.liftM);
		group.worldToLocal(far.position);
		group.getWorldQuaternion(_q2).invert();
		far.quaternion.copy(_q2).multiply(_q);
		far.updateWorldMatrix(false, true);
		far.getWorldQuaternion(farInverse).invert();
		xA = 0;
		xB = far.worldToLocal(_c).x;
		midX = (xA + xB) / 2;
		let x1 = xB;
		if (section.lining(1, _v)) x1 = Math.max(x1, far.worldToLocal(_v).x);
		winX0 = Math.min(xA, xB) - MK.windowXK * H;
		winX1 = x1 + MK.windowXK * H;
		winY0 = -H - MK.windowYK * H;
		winY1 = MK.windowYK * H;
		return true;
	}

	/** A station's two edges NOW, in the far frame (event time). */
	function readEdges(station) {
		if (!section.edges(station, _a, _b)) return false;
		far.worldToLocal(_a);
		far.worldToLocal(_b);
		edge.tx = _a.x;
		edge.ty = _a.y;
		edge.bx = _b.x;
		edge.by = _b.y;
		edge.span = Math.hypot(_a.x - _b.x, _a.y - _b.y);
		const l = edge.span || 1;
		edge.ux = (_a.x - _b.x) / l;
		edge.uy = (_a.y - _b.y) / l;
		return true;
	}

	/** The hint's anchor on the station the step asks for (B). */
	function placeStationAnchor() {
		if (!section.edges('B', _a, _b)) return;
		far.worldToLocal(_a);
		far.worldToLocal(_b);
		stationAnchor.position.set((_a.x + _b.x) / 2, (_a.y + _b.y) / 2, 0);
	}

	// ── The marks ────────────────────────────────────────────────────────
	function placeMarks(k) {
		const q = Math.round(k * MK.steps) / MK.steps;
		if (q === marksK) return;
		marksK = q;
		const g = MK.gapK * H * (1 - q);
		marks.markA.position.set(edge.tx + edge.ux * g, edge.ty + edge.uy * g, 0);
		marks.markB.position.set(edge.bx - edge.ux * g, edge.by - edge.uy * g, 0);
	}
	function openMarks(station) {
		if (!readEdges(station)) return false;
		// Turned to each other once (the art rewrites their few vertices);
		// from here on they are moved by position only.
		marks.setSpan(edge.tx, edge.ty, edge.bx, edge.by);
		marks.link.visible = false;
		marks.plate.visible = false;
		marksMode = 1;
		marksStation = station;
		marksK = -1;
		placeMarks(0);
		marks.group.visible = true;
		return true;
	}
	function closeMarks(text) {
		placeMarks(1);
		marksText = text;
		marks.setValue(text);
		marks.link.visible = true;
		marks.plate.visible = true;
		marksMode = 2;
	}
	function hideMarks() {
		marksMode = 0;
		marksStation = null;
		marks.group.visible = false;
	}

	// ── The aim ──────────────────────────────────────────────────────────
	/** The hand's ray space: the object beside its grip space that carries
	 *  the same input source (src/core/xr.js assigns both, once, centrally;
	 *  the pair of an index never changes). */
	function rayOf(hand) {
		const grip = hands.gripOf(hand);
		if (!grip) return null;
		const r = rays[hand];
		if (r.grip !== grip || !r.ray) {
			r.grip = grip;
			r.ray = null;
			const source = grip.userData.xrInputSource;
			const list = grip.parent ? grip.parent.children : null;
			if (source && list)
				for (let i = 0; i < list.length; i++)
					if (list[i] !== grip && list[i].userData.xrInputSource === source) {
						r.ray = list[i];
						break;
					}
		}
		return r.ray;
	}
	/** Does a free hand point at the section? Writes where (`hitX`, `hitY`). */
	function aimOf(hand) {
		if (hand === wheelHand || !hands.squeeze(hand).tracked || hands.heldBy(hand)) return false;
		if (aimFree && !aimFree(hand)) return false;
		const ray = rayOf(hand);
		if (!ray) return false;
		_o.setFromMatrixPosition(ray.matrixWorld);
		_d.set(0, 0, -1).transformDirection(ray.matrixWorld);
		far.worldToLocal(_o);
		_d.applyQuaternion(farInverse);
		// From in front of the face, towards it.
		if (_o.z <= 0 || _d.z > -0.05) return false;
		const t = -_o.z / _d.z;
		const x = _o.x + t * _d.x;
		const y = _o.y + t * _d.y;
		if (x < winX0 || x > winX1 || y < winY0 || y > winY1) return false;
		hitX = x;
		hitY = y;
		return true;
	}
	function hideAim() {
		ring.visible = false;
		dot.visible = false;
	}

	// ── The measure ──────────────────────────────────────────────────────
	function takeReading(hand, station) {
		const r = dial.read(station);
		if (!r) return;
		const age = out.age;
		const mm = r3(r.channelMm);
		const text = r.shown;
		closeMarks(text);
		hands.pulse(hand, MK.read[0], MK.read[1]);
		handsSound.put(marks.group);
		counts.readings++;
		say('measured', true, { hand, age, station, mm, text });
		if (step === 'before') {
			result.widths[25] = mm;
			step = 'turn';
		} else if (step === 'stop' && station === 'B') {
			result.widths[stopAge] = mm;
			// The stop's measurement is made: the wheel may go on; at 65 it is done.
			dial.release();
			if (out.done) beginWipe();
			else step = 'turn';
		}
	}
	function measureStep(hand, f) {
		ring.position.set(hitX, hitY, S.aim.z);
		ring.visible = true;
		dot.visible = false;
		// The nearest station; the one in force stays until the aim is clearly
		// past the middle (no flicker between the two).
		const keep = MK.keepK * Math.abs(xB - xA);
		const towardsB = (hitX - midX) * (xB > xA ? 1 : -1);
		const station = towardsB < (marksStation === 'A' ? keep : marksStation === 'B' ? -keep : 0) ? 'A' : 'B';
		if (!f.t.closed) f.t.armed = true;
		if (!f.g.closed) f.g.armed = true;
		f.armed = f.t.armed || f.g.armed;
		// A reading stands until an open hand aims at the other station.
		if (marksMode === 2 && (station === marksStation || f.closed || !f.armed)) return;
		if ((marksMode !== 1 || station !== marksStation) && !openMarks(station)) return;
		placeMarks(f.armed ? clamp(f.v / HANDS.closeAt, 0, 1) : 0);
		if (f.edge && f.armed) takeReading(hand, station);
	}

	// ── The wipe ─────────────────────────────────────────────────────────
	/** The lining over the plaque as it is drawn NOW (event time). */
	function sampleLining() {
		let length = 0;
		for (let i = 0; i < N; i++) {
			if (section.lining(i / (N - 1), _v)) far.worldToLocal(_v);
			else if (i) _v.set(lx[i - 1], ly[i - 1], 0);
			else _v.set(xB, -H, 0);
			lx[i] = _v.x;
			ly[i] = _v.y;
			if (i) length += Math.hypot(lx[i] - lx[i - 1], ly[i] - ly[i - 1]);
			ls[i] = length;
		}
		const mid = N >> 1;
		wipeAnchor.position.set(lx[mid], ly[mid], 0);
		liningReady = true;
	}
	/** The lining's point nearest the aim (`nearX`, `nearY`, `nearS` = the
	 *  length along it); returns the squared distance. */
	function nearest(x, y) {
		let best = Infinity;
		for (let i = 0; i < N - 1; i++) {
			const ax = lx[i];
			const ay = ly[i];
			const dx = lx[i + 1] - ax;
			const dy = ly[i + 1] - ay;
			const l2 = dx * dx + dy * dy;
			const t = l2 > 0 ? clamp(((x - ax) * dx + (y - ay) * dy) / l2, 0, 1) : 0;
			const px = ax + t * dx;
			const py = ay + t * dy;
			const d2 = (x - px) * (x - px) + (y - py) * (y - py);
			if (d2 < best) {
				best = d2;
				nearX = px;
				nearY = py;
				nearS = ls[i] + t * (ls[i + 1] - ls[i]);
			}
		}
		return best;
	}
	function beginWipe() {
		step = 'wipe';
		sampleLining();
		wipeOn = false;
		wipeStarted = false;
		// The press that took the reading wipes nothing: the finger opens first.
		disarm();
	}
	function wipeStep(hand, f) {
		const windowM = WP.windowK * H;
		if (!liningReady || nearest(hitX, hitY) > windowM * windowM) {
			// Beside the lining: the aim's ring only.
			ring.position.set(hitX, hitY, S.aim.z);
			ring.visible = true;
			dot.visible = false;
			wipeOn = false;
			return;
		}
		// (`closed` counts only buttons that have opened since the reading.)
		const down = f.closed;
		// The mark rides ON the lining: a ring while the finger is up, a disc
		// while it is down. Nothing is left behind it.
		ring.position.set(nearX, nearY, S.aim.z);
		dot.position.set(nearX, nearY, S.aim.z);
		ring.visible = !down;
		dot.visible = down;
		if (!down) {
			wipeOn = false;
			return;
		}
		if (!wipeOn || wipeHand !== hand) {
			// The finger lands.
			wipeOn = true;
			wipeHand = hand;
			wipeS = nearS;
			if (hands.pulse(hand, WP.touch[0], WP.touch[1])) counts.touches++;
			if (!wipeStarted) {
				wipeStarted = true;
				say('wipe-start', true, { hand });
			}
			return;
		}
		const d = Math.abs(nearS - wipeS);
		if (d < WP.deadM) return;
		wipeS = nearS;
		if (d > WP.maxStepM) return;
		// The sim adds the stroke; what came off is always nothing.
		const w = dial.wipe(d);
		result.wipeMetres = w.stroke;
		if (w.done && !done) {
			say('wipe-done', true, { hand });
			step = 'done';
			done = true;
			say('time-done', false, { skipped: false });
		}
	}

	// ── The wheel ────────────────────────────────────────────────────────
	function wheelTaken(hand, how) {
		// The layer took it again for the hand that has it (a press while it
		// turns): nothing changes.
		if (wheelHand === hand) return;
		wheelHand = hand;
		hasTheta = false;
		counts.takes++;
		say('wheel-taken', true, { hand, how });
	}
	function wheelReleased(hand, why) {
		// A press that lets go in the layer (its sticky hold) does NOT end the
		// work: the knob never leaves its wheel, so there is nothing to put
		// down, and a student who presses again to turn on would lose it. The
		// hand that took it keeps it until it moves away (update), a stop, a
		// pause or a lost controller.
		if (hand !== wheelHand || why === 'open') return;
		wheelHand = null;
		hasTheta = false;
	}
	function dropWheel() {
		wheelHand = null;
		hasTheta = false;
		if (registered && hands.holderOf(S.ids.knob)) hands.release(S.ids.knob, 'forced');
	}
	/** The palm's angle about the wheel's axis, added up while it turns. */
	function turnStep() {
		if (!wheelHand) return;
		if (!hands.palm(wheelHand, _v)) {
			// Its controller is not tracked.
			wheelHand = null;
			hasTheta = false;
			return;
		}
		tray.worldToLocal(_v);
		const r = Math.hypot(_v.x, _v.z);
		const dy = _v.y - knobY;
		if (r > W.leaveM || dy > W.leaveM || dy < -W.leaveM) {
			// The hand has moved away from the wheel: it has let go.
			dropWheel();
			return;
		}
		if (r < W.minM || r > W.turnM || dy > W.liftM || dy < -W.liftM) {
			hasTheta = false;
			return;
		}
		// Clockwise seen from above = forward (the wheel's own sign).
		const theta = Math.atan2(_v.x, -_v.z);
		if (hasTheta) {
			let d = theta - lastTheta;
			if (d > Math.PI) d -= TAU;
			else if (d < -Math.PI) d += TAU;
			if (d <= W.maxStepRad && d >= -W.maxStepRad) handAngle += d;
		}
		lastTheta = theta;
		hasTheta = true;
	}
	/** The wheel and the far section at the sim's age. */
	function showAge(age) {
		sectionAge = age;
		section.setAge(age);
		counts.sectionAges++;
		wheel.setAngle(wheel.angleOfAge(age, from));
		const year = Math.floor(age + 1e-6);
		if (year === shownYear) return false;
		shownYear = year;
		wheel.setAge(year);
		return true;
	}

	function register() {
		if (registered) return;
		registered = true;
		// Taken from beside it only (`pull` off: a hand that aims at the far
		// section from the lap points past the tray).
		// Sticky 'keep' (T-013): no press lets the knob go in the layer.
		hands.addGrabbable({ id: S.ids.knob, object: knobHold, radius: W.grabM, pull: false, sticky: 'keep', enabled: () => active && step === 'turn', onGrab: wheelTaken, onRelease: wheelReleased });
	}
	function unregister() {
		if (!registered) return;
		registered = false;
		hands.removeGrabbable(S.ids.knob);
	}

	function update(dt, calm) {
		if (!active) return;
		const paused = !!calm || getSessionState().calm || hands.enabled === false;
		const h = dt > 0 ? dt : 0;
		// Nothing is in a hand in a pause (J.23 ruling 9).
		if (paused) dropWheel();
		else if (step === 'turn') turnStep();
		else if (wheelHand) dropWheel();
		// What the layer takes stands ON the knob whenever the layer does not
		// carry it (also while a hand turns on after a press that let go in
		// the layer: its next press beside the knob takes it again).
		const g = registered ? hands.getGrabbable(S.ids.knob) : null;
		if (!g || (g.state !== 'held' && g.state !== 'pull')) {
			knob.getWorldPosition(_v);
			knobHold.position.copy(tray.worldToLocal(_v));
			knobHold.quaternion.identity();
		}

		const o = dial.update(h, wheelHand && step === 'turn' ? handAngle : NaN, paused);
		if (paused) {
			hideAim();
			wipeOn = false;
			aimHand = null;
			disarm();
			way.hide();
			return;
		}
		result.turns = o.turns;
		result.seconds = o.facts.seconds;
		if (o.ageChanged && o.age !== sectionAge) {
			// The picture changes: marks that stand on it are taken off.
			if (marksMode) hideMarks();
			if (showAge(o.age)) {
				if (wheelHand && hands.pulse(wheelHand, W.tick[0], W.tick[1])) counts.ticks++;
				if (shownYear % 5 === 0 && shownYear > lastFive) {
					lastFive = shownYear;
					say('age', false, { age: shownYear });
				}
			}
		}
		if (o.events & E.stop) {
			// A required stop: the wheel holds, the knob leaves the hand.
			step = 'stop';
			stopAge = Math.round(o.age);
			const hand = wheelHand;
			if (hand) hands.pulse(hand, W.stop[0], W.stop[1]);
			dropWheel();
			counts.stops++;
			placeStationAnchor();
			if (section.atStop) section.atStop(stopAge);
			say('stop', false, { age: stopAge, hand });
		}
		pushClock(o.timeMode, step === 'stop' ? o.lapse : null);

		// ── The far display: who points at it, and what the finger does ────
		const wiping = step === 'wipe' || step === 'done';
		let hand = null;
		if (!o.running) {
			if (aimHand && aimOf(aimHand)) hand = aimHand;
			else
				for (let i = 0; i < 2; i++)
					if (SIDES[i] !== aimHand && aimOf(SIDES[i])) {
						hand = SIDES[i];
						break;
					}
		}
		for (let i = 0; i < 2; i++) {
			const side = SIDES[i];
			const f = fists[side];
			const sq = hands.squeeze(side);
			f.closed = f.edge = false;
			f.v = 0;
			readButton(f, f.t, sq.trigger, sq.tracked, wiping, side === hand);
			readButton(f, f.g, sq.grip, sq.tracked, wiping, side === hand);
			f.armed = f.t.armed || f.g.armed;
		}
		aimHand = hand;
		if (!hand) {
			hideAim();
			wipeOn = false;
			if (marksMode === 1) hideMarks();
		} else if (wiping) wipeStep(hand, fists[hand]);
		else measureStep(hand, fists[hand]);
		drawWay(h);
	}

	/** The way on (T-013): the thing the lesson's hint names, from `target()`. */
	function drawWay(d) {
		if (!way.what) return;
		const a = api.target();
		const w = way.what;
		const kind = !a ? null : a.what === 'measure' || a.what === 'squeeze' ? 'measure' : a.what === 'take' || a.what === 'turn' ? 'turn' : a.what;
		// (A hand on the knob is turning it: the ring waits until it lets go.)
		const want = w === 'squeeze' ? 'measure' : w === 'take' ? 'turn' : w;
		if (!a || kind !== want || (kind === 'turn' && wheelHand)) {
			way.draw(d, null);
			return;
		}
		a.object.getWorldPosition(_v);
		way.draw(d, _v, a.radius, kind, a.hand || 'both');
	}

	function enter(options = {}) {
		if (active) leave();
		const a = options && Number.isFinite(options.fromAge) ? options.fromAge : D.from;
		from = a >= 15 && a < D.stops[0] ? a : D.from;
		// The section at the entering age first: its frame is read from it.
		section.setAge(from);
		if (!frameFar()) {
			console.error('[PAGE_ERROR] hands time: the section gave no lumen edges at stations A and B');
			return false;
		}
		// The wipe's stroke is counted on the display: its metres per real
		// millimetre, from the healthy channel as it is drawn.
		dial = createChannelMeasure({ from, art, scale: H / measureChannel(from, _sec, art).healthyMm });
		out = dial.out;
		step = 'before';
		done = skipped = false;
		sectionAge = from;
		shownYear = Math.floor(from + 1e-6);
		lastFive = Math.floor(from / 5) * 5;
		stopAge = 0;
		wheelHand = aimHand = wipeHand = null;
		handAngle = 0;
		hasTheta = false;
		wipeOn = wipeStarted = liningReady = false;
		for (let i = 0; i < 2; i++) {
			const f = fists[SIDES[i]];
			f.closed = f.edge = f.armed = f.t.closed = f.t.armed = f.g.closed = f.g.armed = false;
			f.v = 0;
		}
		result.widths[25] = result.widths[45] = result.widths[65] = null;
		result.turns = result.seconds = result.wipeMetres = 0;
		for (const key of Object.keys(counts)) counts[key] = 0;
		log.length = 0;
		placeTray();
		wheel.setAngle(0);
		wheel.setAge(shownYear);
		knobHold.position.copy(knob.position);
		knobHold.quaternion.identity();
		hideMarks();
		hideAim();
		marksText = '';
		placeStationAnchor();
		active = true;
		register();
		group.visible = true;
		if (section.setChannelEmpty) section.setChannelEmpty(true);
		clockKey = undefined;
		pushClock('still', null);
		return true;
	}

	function leave() {
		if (!active) return;
		unregister();
		active = false;
		step = 'idle';
		group.visible = false;
		wheelHand = aimHand = wipeHand = null;
		wipeOn = false;
		hideAim();
		way.set(null, 0);
		if (section.setChannelEmpty) section.setChannelEmpty(false);
		if (section.setStripClock) section.setStripClock(null, null);
		clockKey = undefined;
		clockLapse = null;
	}

	function skip() {
		if (!active) return false;
		if (done) return true;
		dropWheel();
		dial.skip();
		const to = out.age;
		showAge(to);
		if (section.atStop) section.atStop(to);
		result.widths[25] = r3(measureChannel(from, _sec, art).channelMm);
		result.widths[45] = r3(measureChannel(D.stops[0], _sec, art).channelMm);
		const end = measureChannel(to, _sec, art);
		result.widths[65] = r3(end.channelMm);
		result.turns = out.turns;
		result.seconds = out.facts.seconds;
		// The marks stand at the throat with the last reading, as after the
		// student's own.
		hideAim();
		if (openMarks('B')) closeMarks(end.shown);
		placeStationAnchor();
		sampleLining();
		wipeOn = false;
		disarm();
		skipped = true;
		step = 'done';
		done = true;
		pushClock('still', null);
		say('time-done', false, { skipped: true });
		return true;
	}

	/** Reach rows (UI-70; allocates): each place a hand must come to, for
	 *  the eye at E and at E - 0.10: the knob all the way round the hub. A
	 *  grabbable's centre may stand its radius + the layer's near distance
	 *  beyond the palm's box. */
	function reachRows() {
		const rows = [];
		tray.updateWorldMatrix(true, false);
		for (const [id, x, z] of [
			['near', 0, knobR],
			['left', -knobR, 0],
			['far', 0, -knobR],
			['right', knobR, 0],
		]) {
			const p = new THREE.Vector3(x, knobY, z).applyMatrix4(tray.matrixWorld);
			const slack = W.grabM + HANDS.nearM;
			rows.push({ id: `${S.ids.knob}:${id}`, slackM: r3(slack), ...reachCheck(p, slack) });
		}
		return rows;
	}

	const fistRow = (f) => ({ closed: f.closed, armed: f.armed, trigger: f.t.armed, grip: f.g.armed });

	const api = {
		group,
		enter,
		leave,
		skip,
		update,
		get active() {
			return active;
		},
		get step() {
			return step;
		},
		get done() {
			return done;
		},
		get result() {
			return result;
		},
		get out() {
			return out;
		},
		/** The way on (T-013): the lesson's hint for the act it waits for. */
		hint: (what, level) => way.set(what, level),
		target() {
			aim.what = aim.object = aim.hand = null;
			aim.radius = 0;
			if (!active) return null;
			if (step === 'before' || step === 'stop') {
				const closing = marksMode === 1 && !!aimHand;
				aim.what = closing ? 'squeeze' : 'measure';
				aim.object = stationAnchor;
				aim.radius = H / 2;
				aim.hand = closing ? aimHand : null;
				return aim;
			}
			if (step === 'turn') {
				aim.what = wheelHand ? 'turn' : 'take';
				aim.object = knobHold;
				aim.radius = W.grabM;
				aim.hand = wheelHand;
				return aim;
			}
			if (step === 'wipe') {
				aim.what = 'wipe';
				aim.object = wipeAnchor;
				aim.radius = H / 2;
				aim.hand = wipeOn ? wipeHand : null;
				return aim;
			}
			return null;
		},
		/** The drawn parts (dev scene, audits; read only). */
		parts: { tray, plate, wheel, knobHold, far, marks, ring, dot, stationAnchor, wipeAnchor },
		reachRows,
		/** What the beat draws (allocates): the tray, the wheel, the marks,
		 *  the aim's mark. */
		stats() {
			const w = wheel.stats();
			const m = marks.stats();
			return { draws: 1 + w.draws + (marks.group.visible ? 2 + (marks.link.visible ? 1 : 0) + (marks.plate.visible ? 1 : 0) : 0) + (ring.visible || dot.visible ? 1 : 0) + (way.ring.visible ? 1 : 0), triangles: 12 + w.triangles + m.triangles + 80 + 24, programs: ['Kit_HandsWorld (the kit)', 'stock basic with fog (the room marks\' program)'] };
		},
		status() {
			return {
				active,
				step,
				from,
				done,
				skipped,
				age: out ? r3(out.age) : null,
				wantedAge: out ? r3(out.wantedAge) : null,
				running: out ? out.running : false,
				waiting: out ? out.waiting : false,
				nextStop: out ? out.nextStop : null,
				stopAge,
				tray: { position: tray.position.toArray().map(r3), front: r3(work.front), below: r3(work.below) },
				wheel: {
					hand: wheelHand,
					/** The layer's own hold (sticky 'keep': it lets go only when the hand moves away, at a stop or a pause). */
					layerHeld: registered ? hands.holderOf(S.ids.knob) : null,
					handTurns: r3(handAngle / TAU),
					turns: out ? r3(out.turns) : 0,
					shownYear,
					angle: r3(-wheel.wheel.rotation.y),
				},
				marks: { mode: MODES[marksMode], station: marksStation, closed: marksK < 0 ? 0 : marksK, text: marksMode === 2 ? marksText : '', span: r3(edge.span) },
				aim: { hand: aimHand, x: r3(hitX), y: r3(hitY), ring: ring.visible, dot: dot.visible },
				wipe: { on: wipeOn, hand: wipeHand, started: wipeStarted, stroke: out ? r3(out.wipeStroke) : 0, need: dial ? r3(dial.geometry.wipeStroke) : null, progress: out ? r3(out.wipeProgress) : 0, removed: out ? out.removed : 0, done: out ? out.wipeDone : false },
				far: { widthM: r3(H), metresPerMm: out ? r3(H / measureChannel(from, {}, art).healthyMm) : null, stations: { A: r3(xA), B: r3(xB) }, window: [r3(winX0), r3(winX1), r3(winY0), r3(winY1)] },
				clock: clockKey === undefined ? null : clockKey,
				lapse: clockLapse ? { unit: clockLapse.unit, value: clockLapse.value, years: clockLapse.years, seconds: r3(clockLapse.seconds) } : null,
				result: { widths: { ...result.widths }, turns: r3(result.turns), seconds: r3(result.seconds), wipeMetres: r3(result.wipeMetres) },
				counts: { ...counts },
				fists: { left: fistRow(fists.left), right: fistRow(fists.right) },
				way: way.status(),
				log: log.slice(-24),
			};
		},
		dispose() {
			leave();
			if (group.parent) group.parent.remove(group);
			for (const o of owned) o.dispose();
			way.dispose();
			// The kit's geometries are this beat's own; its materials are shared.
			for (const root of [wheel.group, marks.group])
				root.traverse((m) => {
					if (m.isMesh) m.geometry.dispose();
				});
			if (hands.features && hands.features.time === api) delete hands.features.time;
		},
	};
	if (hands.features) hands.features.time = api;
	return api;
}
