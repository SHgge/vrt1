/**
 * @file Beat H2, "the scout ride" (owner: xr-interaction-engineer; T-013
 * step 2, D-063; design docs/lesson/V6-OWNER-TRY-1.md section 2 with 1.1
 * hand grammar, 1.3 go-on rule, 5 completion; bio docs/reviews/
 * bio-2026-12-13-owner-try-1.md Part 1, "Conflicts ... reconciled" and the
 * answers BQ-A1..A3, which override). It replaces W3-01's bare ride with
 * `hands=1`. Loaded only in the lazy `hands` chunk. SELF-CONTAINED: it draws
 * no text (the card, the token, the NEXT plate and thin rings only), plays
 * no sound and knows nothing of the lesson's lines: it gives the lesson
 * events with SCRIPT ids (src/sim/ride-log.js) and points to point at.
 *
 * THE BINDING RULE (main session, T-013; UI-150 amended, UI_RULES J.33):
 * pointing, ticking, world targets and haptics happen ONLY while the ride is
 * STILL - at the start pose (the controller's 'ready': still >= 1.0 s after
 * the fade-in) until the start press, and at the arrival (the controller's
 * 'arrived': still >= 1.0 s after the stop). From the press to the arrival
 * nothing of this beat is a target, nothing lights, nothing pulses: the
 * token, the slots and NEXT are disabled, the log scan is off, the way ring
 * is hidden and `handsOn` is false (the world switches the hands layer off
 * with it). Calm view stops all motion (the ride controller's UI-146).
 *
 * What the student does (one hand is enough, either finger button takes;
 * the ray and the mouse are the assist path):
 *   A1 PREDICT ('card')  the flow card stands on the pod's tray (a side view
 *        of half the channel, three slots: at the wall, in the middle, "the
 *        same everywhere"), the arrow token lies beside it. Close the hand
 *        at the token (or aim and press: it comes to the hand); it STAYS in
 *        the hand (sticky 'keep': no press throws it back). Open the hand
 *        over a slot, or press again over it: it snaps in (`predicted`).
 *        Pressed again anywhere else it goes back to its place on the tray.
 *        A ray or mouse press on a slot puts it there too. It may be moved
 *        to another slot until the start press.
 *   A2 RIDE ('riding')   the lesson's «Явах» calls `go(source)` (or starts
 *        the ride itself: the beat follows). Nothing to do but watch:
 *        'ride-start' carries RIDE.fbr.6 FIRST (bio blocker: the wall does
 *        not move, you flow with the blood), then RIDE.cap.3 (watch a cell
 *        getting ahead of you; dropped in the fade form); 'ride-near-stop'
 *        carries RIDE.fbr.7 at the ease-out.
 *   A3 LOOK AND LOG ('arrived' -> 'log')   at the still arrival the log
 *        opens (`openLog()`, or by itself `logAfterS` later): aim the ray at
 *        a still neighbour or the lining and press: a thin ring stands round
 *        it and its NAME is ticked (`ticked`). Three of the four (red cell,
 *        platelet, white cell with option B, lining) complete the log.
 *   A4 ANSWER ('answer') the token's slot is ringed and the card's five
 *        arrows grow to F-049's profile (linear, <= 4.5 deg/s at the eye,
 *        >= 3 s, RC-11); `answer-shown` carries the arrival's lines in
 *        order (RIDE.fbr.9 first). NEXT stands on the tray from then on.
 *        The fourth name may still be ticked until NEXT.
 *
 *   const rideBeat = createHandsRide({ hands, kit3, ride, interactions?,
 *     onEvent?, renderer?, camera?, lengthS?, white?, logAfterS?,
 *     answerAfterS? });
 *     hands         the layer of src/core/hands.js
 *     kit3          src/bio/hands-kit3.js (createFlowCard, createArrowToken,
 *                   createNextPlate)
 *     ride          the world's ride: { controller (src/core/ride.js
 *                   createRideController), sim (src/sim/ride.js createRide,
 *                   the one the controller drives), start(source, { lengthS,
 *                   endFade }), skip() } - u02-world's `w.ride` has this shape
 *     interactions  the core's interaction system: the log scan (UI-63), the
 *                   slots' and NEXT's ray / mouse presses. Without it: hands
 *                   only (no log by the ray: `tick(name)` is the call path)
 *     renderer, camera   the live eye (the XR camera while presenting)
 *     lengthS       the ride's length (20 on route=hands, 30 on main; U02_RIDES)
 *     white         true = option B (one added white cell, RIDE.note.1),
 *                   false = option A (none; RIDE.fbr.5). Default true; B
 *                   falls back to A when the sim finds no place
 *     logAfterS     the log opens this long after the arrival by itself
 *                   (null: only `openLog()`); answerAfterS likewise after the
 *                   third name (null: only `showAnswer()`)
 *   parent.add(rideBeat.group)    a STILL seat-frame parent at identity
 *   rideBeat.enter(options?) -> boolean   at the still START pose, in a
 *                   COVERED frame (it writes the scout platelet's lane and
 *                   adds the white cell): the fade into L4. options:
 *                   { lengthS, white, seed }
 *   rideBeat.leave()            everything off, nothing registered
 *   rideBeat.skip() -> boolean  Skip of the pause handle: before the ride
 *                   the token stays as it is and the ride goes to the arrival
 *                   by the controller's skip (one fade; an eased stop first
 *                   while moving); at / after the arrival the three nearest
 *                   names are ticked, the answer stands at once, NEXT ready
 *   rideBeat.go(source?) -> boolean   «Явах» (only in 'card' with the ride
 *                   ready); the prediction stands from here
 *   rideBeat.openLog(), showAnswer() -> boolean   the lesson's pace
 *   rideBeat.tick(name, how?) -> boolean   the call / mouse-free path
 *   rideBeat.placeToken(slot, how?) -> boolean   the call path of A1
 *   rideBeat.next(by?) -> 'next' | 'ring'   the lesson's «Дараах» (the plate
 *                   calls it): before the answer it rings the thing to do
 *   rideBeat.hint(what, level)  THE WAY ON (V6 1.3): what = 'ride-token' |
 *                   'ride-slot' | 'ride-cell' | 'ride-next' (or 'token',
 *                   'slot', 'cell', 'platelet', 'white', 'red', 'lining',
 *                   'next'); level 1 = a slow ring at the thing and three
 *                   soft ticks, 2 = also the gloves' finger curls; 0 = off.
 *                   NOTHING while the ride is not still (UI-150)
 *   rideBeat.ask    the act the beat waits for: 'take' | 'place' | 'go' |
 *                   'wait' | 'point' | 'read' | 'next' | null
 *   rideBeat.targets() -> { token, slot, slots { wall, middle, same }, go,
 *                   cell, red, platelet, white, lining, next }: world points
 *                   (new Vector3s; null where none or not now: every far one
 *                   is null unless the log is open)
 *   rideBeat.target() -> { what, point, radius, hand } | null (the SAME
 *                   object): the ask now, for a wordless hint
 *   rideBeat.update(dt, calm)   once per frame AFTER the hands layer
 *   rideBeat.calm(on)  a latch ORed with update's `calm` and the session's
 *   rideBeat.handsOn   true only while the hands layer may be on at L4 (the
 *                   world: `handsApi.update(delta, !gliding && (place !==
 *                   'L4' || ride.handsOn))`)
 *   rideBeat.labelKey  'RIDE.note.1' while the added white cell is drawn
 *                   within the haze edge (bio defect 2), else null
 *   rideBeat.status(), stats(), layoutReport(), dispose()
 *   flags (read only): active, phase ('off' | 'card' | 'riding' |
 *     'arrived' | 'log' | 'answer'), done (the answer stands), option
 *     ('B' | 'A'), predicted, ticked (names), still, frozen, lines
 * Events (`onEvent({ type: 'hands', what, action, ... })`; `action` true =
 * the student's own deliberate act, UI-77; marked *):
 *   'token-taken'* { hand, how }         'predicted'* { slot, hand, how }
 *   'ride-start'* { form, source, predicted, lines }  (RIDE.fbr.6 first)
 *   'ride-calm' { }   a calm view in the motion: back to the start (UI-146)
 *   'ride-near-stop' { lines: ['RIDE.fbr.7'] }        (motion form only)
 *   'ride-end' { form }                  the world is still at the arrival
 *   'log-open' { lines: ['RIDE.cap.1'], items, option }
 *   'ticked'* { name, hand, how, count, complete }   a NEW name only
 *   'pointed'* { name, again }   a press on a name already ticked, or on
 *                                nothing (name null): never a "wrong"
 *   'log-done' { ticked, skipped }       'answer-start' { predicted }
 *   'answer-shown' { predicted, lines }  (RIDE.fbr.9 first; RIDE.fbr.6
 *                                        before it if the ride was skipped)
 *   'label' { key }                      RIDE.note.1 on / off
 *   'next'* { hand, how, result }        'skipped' { from }
 *
 * Cost (`stats()`): the tray (1, room marks' program), the card (2, kit),
 * the token (1, kit), NEXT (2, kit, from the answer), the rings (up to 5 +
 * the way ring, one stock program), the white cell (1: the cell program of
 * the white cell, Bio_Cell_leuko_detailed; render to confirm the key on
 * route V). No texture of its own (the shared ruffle). No allocation per
 * frame: scratch objects are module level; the pick list is made once at
 * the log's opening (event time).
 *
 * Nothing here is verified on a headset: every feel value of RIDE_BEAT is
 * EXTRAPOLATION until its device check (an adult first; DC-104).
 */
import * as THREE from 'three';

import { HANDS, REACH_BOX, reachCheck } from '../core/hands.js';
import { MARK_MATERIAL_PARAMS, hitPlane } from '../core/room-marks.js';
import { RIDE_LOG, applyRidePlan, createRideLog, createWhiteCellRecord, planRideScout, profileArrows, rideInstanceOf, ridePickList, whiteCellAt } from '../sim/ride-log.js';
import { createLeukoGeometry, createLeukoRuffleTexture } from '../bio/small-cells.js';
import { createRideCellRecord, rideCellAt } from '../sim/ride.js';
import { EYE_Y } from '../core/layout.js';
import { WORLD_MIX_UNIFORMS } from '../core/fade.js';
import { createCellMaterial } from '../bio/cell-material.js';
import { getSessionState } from '../core/session-state.js';

const DEG = Math.PI / 180;
const SIDES = Object.freeze(['right', 'left']);
const SLOTS = Object.freeze(['wall', 'middle', 'same']);
const LOG_ITEMS = RIDE_LOG.log.items;

/** Every number of the beat (metres, seconds, degrees; seat frame of
 *  src/core/layout.js: E = (0, 1.20, 0), forward -Z). Every feel value is
 *  EXTRAPOLATION until DC-104 (adults first). */
export const RIDE_BEAT = Object.freeze({
	ids: Object.freeze({ token: 'Ride_Token', next: 'Ride_Next', scan: 'Ride_LogScan', slot: Object.freeze({ wall: 'Ride_Slot_wall', middle: 'Ride_Slot_middle', same: 'Ride_Slot_same' }) }),
	/** THE WORK POINT (XQ-A2): `hands.comfortPoint` read into this part of
	 *  the reach box (front of the shoulder line, below E). The tray's top
	 *  stands `dropM` under it; everything stands far below the pod window's
	 *  lower edge (-27.8) and the route's bottom row of controls. */
	work: Object.freeze({ front: Object.freeze([0.28, 0.32]), below: Object.freeze([0.31, 0.34]) }),
	/** The tray (its frame: origin on its top under the work point, +X
	 *  right, -Z away). */
	tray: Object.freeze({ dropM: 0.03, widthM: 0.46, depthM: 0.24, thickM: 0.008, centreX: 0.02, centreZ: -0.05 }),
	/** The card's bottom edge stands on the tray here; it leans back at
	 *  least `minLeanDeg` from upright (more where E sees it from higher up):
	 *  its top then stays >= 2 degrees under the route's bottom row of
	 *  controls for the low seated eye (E - 0.10), at <= 20 degrees off its
	 *  face from E (layoutReport). */
	card: Object.freeze({ x: -0.06, z: 0.03, liftM: 0.004, minLeanDeg: 63 }),
	/** The token: its rest on the tray right of the card's slot column
	 *  (lying flat, face up, arrow along the flow), its grab sphere; a slot
	 *  catches it within `zoneM` (the slots are 42.5 mm apart). */
	token: Object.freeze({ restX: 0.115, restZ: 0.035, liftM: 0.0045, radiusM: 0.03, zoneM: 0.032, dockDelayS: 0.3 }),
	/** NEXT (V6 1.3): on the tray's right, leaning back towards the eyes;
	 *  shown and live from the answer. */
	next: Object.freeze({ x: 0.2, z: -0.045, leanDeg: 25, w: 0.1, h: 0.062, touchM: 0.045, pressS: 0.25, ringS: 5 }),
	/** The answer (A4, BQ-A1, RC-11): the arrows grow linearly, at least
	 *  `minS`, never faster than `maxDegS` at the live eye. */
	answer: Object.freeze({ minS: 3, maxDegS: 4.5 }),
	/** The log's cone (UI-63; ride-log's pick rules): half-angle beyond a
	 *  candidate's own radius, distances; the lining is hit on its plane
	 *  inside the window (from `windowLowDeg` up, within `liningMaxM`). */
	pick: Object.freeze({ coneDeg: 3, minM: 1.0, maxM: 10, liningMaxM: 12, windowLowDeg: -26.8, liningRingDeg: 3 }),
	/** The rings (stock MeshBasic, the way ring's program): the candidate
	 *  (UI-33 cyan, the scan outline) and the ticked name's thin ring. */
	rings: Object.freeze({ candidate: 0x62d6e8, ticked: 0xf2efe8, gapShare: 0.08, minDeg: 1.5 }),
	/** Haptics [strength, ms]: the NEXT plate's tick. Every other pulse is
	 *  the layer's (take) or the interaction system's (hover, press). */
	haptics: Object.freeze({ next: Object.freeze([0.3, 20]) }),
	/** The way ring (H5-H9's look: Lagoon, a pulse IN of 1.25 s, three soft ticks). */
	way: Object.freeze({ color: 0x5fcfe0, periodS: 1.25, far: 1.6, opacity: 0.9, ticks: 3, tick: Object.freeze([0.15, 12]), tickAt: 0.5, gapM: 0.006, curl: 0.7 }),
});

const B = RIDE_BEAT;
const HINTS = Object.freeze({ 'ride-token': 'token', token: 'token', take: 'token', 'ride-slot': 'slot', slot: 'slot', place: 'slot', 'ride-cell': 'cell', cell: 'cell', point: 'cell', red: 'red', platelet: 'platelet', white: 'white', lining: 'lining', 'ride-next': 'next', next: 'next' });
/** The controller's states in which the ride root moves or may move without
 *  a press of the student's (cue -> motion -> stop -> still second). */
const RIDING = new Set(['cue', 'motion', 'calm-stop', 'skip-stop', 'fading', 'stopped', 'calm-stopped']);

// ── Scratch (module level: no allocation per frame) ─────────────────────
const _v = new THREE.Vector3();
const _o = new THREE.Vector3();
const _d = new THREE.Vector3();
const _eye = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _m = new THREE.Matrix4();
const _s = new THREE.Vector3();
const _inv = new THREE.Matrix4();

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const r3 = (n) => Math.round(n * 1000) / 1000;
const r2 = (n) => Math.round(n * 100) / 100;

/** The side of an interaction source: the input source's handedness (the
 *  core names its pointers `controller0` / `controller1`), 'mouse', or null. */
function sideOf(source) {
	if (!source) return null;
	if (source.kind === 'mouse') return 'mouse';
	const src = source.controller && source.controller.userData ? source.controller.userData.xrInputSource : null;
	if (src && (src.handedness === 'left' || src.handedness === 'right')) return src.handedness;
	return source.hand === 'left' || source.hand === 'right' ? source.hand : null;
}

function safeCall(fn, a, b) {
	if (typeof fn !== 'function') return undefined;
	try {
		return fn(a, b);
	} catch (err) {
		console.error('[PAGE_ERROR] hands ride callback failed:', err);
		return undefined;
	}
}

/**
 * @param {{ hands: object, kit3: object, ride: object, interactions?: object,
 *   onEvent?: ((e: object) => void) | null, renderer?: object | null,
 *   camera?: object | null, lengthS?: number, white?: boolean,
 *   logAfterS?: number | null, answerAfterS?: number | null }} o
 */
export function createHandsRide({ hands, kit3, ride, interactions = null, onEvent = null, renderer = null, camera = null, lengthS = 20, white = true, logAfterS = 0.5, answerAfterS = 1.0 }) {
	if (!hands || typeof hands.addGrabbable !== 'function') throw new Error('hands-ride: needs the hands layer (src/core/hands.js)');
	if (!kit3 || typeof kit3.createFlowCard !== 'function' || typeof kit3.createArrowToken !== 'function' || typeof kit3.createNextPlate !== 'function') throw new Error('hands-ride: needs the hands kit 3 (src/bio/hands-kit3.js)');
	if (!ride || !ride.controller || !ride.sim || typeof ride.start !== 'function') throw new Error('hands-ride: needs the world\'s ride { controller, sim, start, skip }');
	const ctl = ride.controller;
	const sim = ride.sim;
	const T = B.token;
	const P = B.pick;

	// ── Owned stock objects ─────────────────────────────────────────────
	const owned = [];
	const markMat = (color, name) => {
		const m = new THREE.MeshBasicMaterial({ color, ...MARK_MATERIAL_PARAMS });
		m.name = name;
		owned.push(m);
		return m;
	};
	const ringMat = (color, name, opacity = 1) => {
		const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, depthTest: false, fog: false, toneMapped: false });
		m.name = name;
		owned.push(m);
		return m;
	};

	// ── Near: the tray, the card, the token, NEXT ───────────────────────
	const group = new THREE.Group();
	group.name = 'Ride_Root';
	group.visible = false;
	const tray = new THREE.Group();
	tray.name = 'Ride_Tray';
	group.add(tray);
	const plateGeo = new THREE.BoxGeometry(B.tray.widthM, B.tray.thickM, B.tray.depthM);
	plateGeo.name = 'Ride_Tray_Geometry';
	owned.push(plateGeo);
	const plate = new THREE.Mesh(plateGeo, markMat(0x2e3a46, 'Ride_TrayMaterial'));
	plate.name = 'Ride_Tray_Plate';
	plate.position.set(B.tray.centreX, -B.tray.thickM / 2, B.tray.centreZ);
	tray.add(plate);

	const cardPivot = new THREE.Group();
	cardPivot.name = 'Ride_CardPivot';
	cardPivot.position.set(B.card.x, 0, B.card.z);
	tray.add(cardPivot);
	const card = kit3.createFlowCard({ profile: profileArrows(5, [], null) });
	card.group.name = 'Ride_FlowCard';
	const cardH = (kit3.FLOW_CARD && kit3.FLOW_CARD.h) || 0.15;
	const maxArrowM = (kit3.FLOW_CARD && kit3.FLOW_CARD.maxL) || 0.112;
	card.group.position.set(0, cardH / 2 + B.card.liftM, 0);
	cardPivot.add(card.group);

	const token = kit3.createArrowToken();
	token.group.name = B.ids.token;
	token.group.visible = false;
	group.add(token.group);
	/** The token's rest (on the tray) and the slots' poses, in the root's frame. */
	const restDock = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), space: 'parent' };
	const slotDock = {};
	for (const k of SLOTS) slotDock[k] = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), space: 'parent' };
	const restMark = new THREE.Object3D();
	restMark.name = 'Ride_TokenRest';
	tray.add(restMark);

	// The slots' ray / mouse proxies (the assist path of A1).
	const slotHits = {};
	for (const k of SLOTS) {
		const h = hitPlane(0.046, 0.042, B.ids.slot[k]);
		h.position.z = 0.002;
		card.slots[k].add(h);
		slotHits[k] = h;
	}

	const nextPlate = kit3.createNextPlate({ width: B.next.w, height: B.next.h });
	nextPlate.group.name = 'Ride_NextPlate';
	nextPlate.group.position.set(B.next.x, 0, B.next.z);
	nextPlate.group.rotation.x = -(90 - B.next.leanDeg) * DEG;
	nextPlate.group.visible = false;
	tray.add(nextPlate.group);

	// ── Far: the rings (seat frame, placed from world points) ────────────
	const ringGeo = new THREE.RingGeometry(0.88, 1, 48);
	ringGeo.name = 'Ride_Ring_Geometry';
	const thinGeo = new THREE.RingGeometry(0.95, 1, 48);
	thinGeo.name = 'Ride_TickRing_Geometry';
	owned.push(ringGeo, thinGeo);
	const candidateRing = new THREE.Mesh(ringGeo, ringMat(B.rings.candidate, 'Ride_CandidateMaterial'));
	candidateRing.name = 'Ride_CandidateRing';
	candidateRing.visible = false;
	candidateRing.renderOrder = 61;
	candidateRing.frustumCulled = false;
	group.add(candidateRing);
	const tickMat = ringMat(B.rings.ticked, 'Ride_TickMaterial', 0.95);
	const tickRings = {};
	for (const k of LOG_ITEMS) {
		const m = new THREE.Mesh(thinGeo, tickMat);
		m.name = `Ride_TickRing_${k}`;
		m.visible = false;
		m.renderOrder = 60;
		m.frustumCulled = false;
		group.add(m);
		tickRings[k] = { mesh: m, point: new THREE.Vector3(), radius: 0 };
	}
	const wayMat = ringMat(B.way.color, 'Ride_WayMaterial', 0);
	const wayRing = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 48), wayMat);
	owned.push(wayRing.geometry);
	wayRing.name = 'Ride_WayRing';
	wayRing.visible = false;
	wayRing.renderOrder = 62;
	wayRing.frustumCulled = false;
	group.add(wayRing);

	// ── The added white cell (option B; drawn in the ride's lens frame) ──
	const ruffle = createLeukoRuffleTexture();
	const whiteGeo = createLeukoGeometry('detailed');
	whiteGeo.computeBoundingSphere();
	const whiteMat = createCellMaterial({ kind: 'leuko', lod: 'detailed', nearFade: true, nearFadeRange: [1.0, 0.75], redden: [6, 22, 0.4], ruffle });
	const whiteMesh = new THREE.Mesh(whiteGeo, whiteMat);
	whiteMesh.name = 'Ride_Cell_White';
	whiteMesh.visible = false;
	whiteMesh.userData.exaggeration = ['count'];
	const whiteRec = createWhiteCellRecord();
	const cellRec = createRideCellRecord();

	// ── State ────────────────────────────────────────────────────────────
	let active = false;
	let registered = false;
	let phase = 'off';
	let latch = false;
	let frozen = false;
	let option = 'B';
	let plan = null;
	let log = createRideLog();
	let lengthNow = lengthS;
	let wantWhite = white;
	/** The token: 'rest' | 'hand' | 'slot' | 'going'; its slot; its hand. */
	let tokenAt = 'rest';
	let tokenSlot = null;
	let tokenHand = null;
	/** The hand that carried it last (for the snap's event). */
	let carryHand = null;
	let litZone = null;
	const lit = { left: null, right: null };
	/** Per hand, per button: closed (hysteresis) and armed (seen open since the take). */
	const fists = { left: { t: false, g: false, at: false, ag: false }, right: { t: false, g: false, at: false, ag: false } };
	let riddenForm = null;
	let nearStopSent = false;
	let motionT = 0;
	let fbr6Said = false;
	let skipping = false;
	let phaseT = 0;
	let growT = -1;
	let growS = B.answer.minS;
	let answerShown = false;
	let logDoneSent = false;
	let nextT = 0;
	let ringT = 0;
	let nextSent = 0;
	let label = null;
	let labelSince = -1;
	let clock = 0;
	let lastPress = null;
	/** The still pick list of the arrival: entries with a world point. */
	let picks = [];
	const liningCand = { kind: 'lining', index: -1, point: new THREE.Vector3(), radius: 0.3, dist: 0 };
	let candidate = null;
	const result = { predicted: null, form: null, logged: [], white: 'B', calm: 0, skipped: false, nextPressed: false, hows: { hand: 0, ray: 0, mouse: 0, call: 0 } };
	const counts = { takes: 0, predicts: 0, snaps: 0, homes: 0, ticks: 0, repeats: 0, misses: 0, picksRefused: 0, picksWhileNotStill: 0, pulses: 0, nextPresses: 0, rings: 0, whiteFrames: 0, labelOn: 0 };
	const way = { what: null, level: 0, t: 0, form: null, ticksLeft: 0, lastCycle: -1, ticked: false, curled: false };
	const tgt = { what: null, point: new THREE.Vector3(), radius: 0, hand: null };
	const evLog = [];
	const linesSaid = [];

	function say(what, action, extra) {
		evLog.push(`${what}${action ? '*' : ''}${extra && extra.name ? `:${extra.name}` : ''}${extra && extra.slot ? `:${extra.slot}` : ''}${extra && extra.hand ? `:${extra.hand}` : ''}`);
		if (evLog.length > 60) evLog.shift();
		if (extra && Array.isArray(extra.lines)) for (const l of extra.lines) linesSaid.push(l);
		if (onEvent) safeCall(onEvent, { type: 'hands', what, action: !!action, ...(extra || {}) });
	}

	// ── The world's still / moving state ─────────────────────────────────
	const trueDensity = () => !!(sim.labels && sim.labels.trueDensity);
	/** The ride stands still and may be pointed into (start or arrival). */
	const startStill = () => ctl.state === 'ready';
	const arrivalStill = () => ctl.state === 'arrived';
	const sessionCalm = () => {
		const s = getSessionState();
		return !!(s.calm || s.paused);
	};
	function still() {
		if (!active || frozen) return false;
		if (phase === 'card') return startStill();
		if (phase === 'arrived' || phase === 'log' || phase === 'answer') return arrivalStill();
		return false;
	}
	const canPoint = () => still() && (phase === 'log' || phase === 'answer') && !trueDensity() && picks.length > 0;
	let locked = false;
	/** The token, the slots and their zones may be used: the still start pose, before the press. */
	const tokenLive = () => still() && phase === 'card' && !locked;

	/** The live eye (world): the XR camera while presenting, else the camera, else E. */
	function eyeAt(out) {
		if (renderer && renderer.xr && renderer.xr.isPresenting) return renderer.xr.getCamera().getWorldPosition(out);
		if (camera) return camera.getWorldPosition(out);
		return out.set(0, EYE_Y, 0);
	}

	// ── Placement (enter: event time) ────────────────────────────────────
	const work = { front: 0, below: 0, leanDeg: 0 };
	function poseIn(anchor, pos, quat) {
		group.updateWorldMatrix(true, true);
		_m.copy(group.matrixWorld).invert().multiply(anchor.matrixWorld);
		_m.decompose(pos, quat, _s);
	}
	function place() {
		hands.comfortPoint(_v, 0);
		work.front = clamp(REACH_BOX.shoulderBackM - _v.z, B.work.front[0], B.work.front[1]);
		work.below = clamp(EYE_Y - _v.y, B.work.below[0], B.work.below[1]);
		tray.position.set(0, EYE_Y - work.below - B.tray.dropM, REACH_BOX.shoulderBackM - work.front);
		// The card leans back so that its face looks at E (three passes: its
		// middle moves with the lean).
		let lean = 45 * DEG;
		for (let i = 0; i < 3; i++) {
			const cy = tray.position.y + (cardH / 2 + B.card.liftM) * Math.cos(lean);
			const cz = tray.position.z + B.card.z - (cardH / 2 + B.card.liftM) * Math.sin(lean);
			lean = Math.max(B.card.minLeanDeg * DEG, Math.atan2(EYE_Y - cy, -cz));
		}
		cardPivot.rotation.x = -lean;
		work.leanDeg = lean / DEG;
		restMark.position.set(T.restX, T.liftM, T.restZ);
		restMark.rotation.set(-Math.PI / 2, 0, 0);
		group.updateWorldMatrix(true, true);
		poseIn(restMark, restDock.position, restDock.quaternion);
		for (const k of SLOTS) poseIn(card.slots[k], slotDock[k].position, slotDock[k].quaternion);
	}

	// ── The token (A1) ───────────────────────────────────────────────────
	const zones = {};
	function zoneSpec(k) {
		card.slots[k].getWorldQuaternion(_q);
		return {
			id: `Ride_Zone_${k}`,
			object: card.slots[k],
			quaternion: _q.clone(),
			radius: T.zoneM,
			accepts: [B.ids.token],
			enabled: () => tokenLive(),
			onHover: (on) => {
				litZone = on ? k : litZone === k ? null : litZone;
				card.setSlotMarks(litZone);
			},
			onDrop: () => setSlot(k, carryHand, 'hand'),
		};
	}
	const tokenSpec = () => ({
		id: B.ids.token,
		object: token.group,
		radius: T.radiusM,
		pull: true,
		sticky: 'keep',
		dock: restDock,
		dockDelayS: T.dockDelayS,
		enabled: () => tokenLive(),
		onHighlight: (on, hand) => {
			lit[hand] = on;
		},
		onGrab: (hand, how) => {
			tokenHand = hand;
			carryHand = hand;
			tokenAt = 'hand';
			fists[hand].at = fists[hand].ag = false;
			counts.takes++;
			result.hows.hand++;
			say('token-taken', true, { hand, how });
		},
		onRelease: (hand, why) => {
			if (tokenHand === hand) tokenHand = null;
			if (why === 'removed') return;
			tokenAt = 'going';
		},
		onDock: () => {
			if (tokenAt === 'going' || tokenAt === 'hand') {
				tokenAt = 'rest';
				if (tokenSlot && !locked) {
					tokenSlot = null;
					card.setSlotMarks(null);
				}
				counts.homes++;
			}
		},
	});
	function setSlot(k, hand, how) {
		if (locked) return false;
		tokenAt = 'slot';
		tokenSlot = k;
		litZone = null;
		card.setSlotMarks(null);
		hands.setDock(B.ids.token, slotDock[k]);
		log.predict(k);
		result.predicted = k;
		counts.predicts++;
		counts.snaps++;
		say('predicted', true, { slot: k, hand: hand || null, how });
		return true;
	}
	/** A1's assist / call path: the token to slot k (from the tray, a slot or a hand). */
	function placeToken(k, how = 'call', hand = null) {
		if (!active || phase !== 'card' || locked || !SLOTS.includes(k) || frozen) return false;
		if (how !== 'call' && !startStill()) return false;
		if (tokenHand) {
			const h = tokenHand;
			tokenHand = null;
			hands.release(h, 'removed');
			disarm(h);
		}
		const g = hands.getGrabbable(B.ids.token);
		// Resting in a slot's zone: it leaves the zone where it lies (home on
		// its present dock, no visible move), then eases to the new slot.
		if (g && g.zone) hands.home(B.ids.token);
		hands.setDock(B.ids.token, slotDock[k]);
		tokenAt = 'slot';
		tokenSlot = k;
		log.predict(k);
		result.predicted = k;
		counts.predicts++;
		result.hows[how === 'mouse' ? 'mouse' : how === 'ray' ? 'ray' : 'call']++;
		say('predicted', how !== 'call', { slot: k, hand, how });
		return true;
	}
	/** One hand's buttons this frame: closed (hysteresis); a button is ARMED
	 *  once seen at or below `openAt` since the take; a press = an armed
	 *  button closing. Returns { press, open } in `fistOut`. */
	const fistOut = { press: false, open: false };
	function readFist(hand) {
		const f = fists[hand];
		const s = hands.squeeze(hand);
		fistOut.press = false;
		fistOut.open = false;
		if (!s || !s.tracked) {
			f.t = f.g = f.at = f.ag = false;
			return fistOut;
		}
		const wasT = f.t;
		const wasG = f.g;
		const wasClosed = wasT || wasG;
		f.t = wasT ? s.trigger > HANDS.openAt : s.trigger >= HANDS.closeAt;
		f.g = wasG ? s.grip > HANDS.openAt : s.grip >= HANDS.closeAt;
		if (s.trigger <= HANDS.openAt) f.at = true;
		if (s.grip <= HANDS.openAt) f.ag = true;
		if (f.t && !wasT && f.at) {
			fistOut.press = true;
			f.at = false;
		}
		if (f.g && !wasG && f.ag) {
			fistOut.press = true;
			f.ag = false;
		}
		fistOut.open = wasClosed && !f.t && !f.g;
		return fistOut;
	}
	function disarm(hand) {
		const f = fists[hand];
		f.at = f.ag = false;
	}
	/** The hand that carries the token: open over a slot (or a fresh press
	 *  over it) puts it in; a fresh press elsewhere sends it home. */
	function stepCarry() {
		const h = tokenHand;
		if (!h || hands.holderOf(B.ids.token) !== h) return;
		const f = readFist(h);
		if (litZone && (f.open || f.press)) {
			// Over a slot: the layer eases it into the slot's zone (onDrop).
			hands.release(h, 'forced');
			tokenHand = null;
			disarm(h);
			tokenAt = 'going';
			return;
		}
		if (f.press) {
			// Pressed away from every slot: it goes back to the tray and a
			// prediction it had is taken back (nothing is in the log before
			// the start press but the prediction).
			if (tokenSlot) {
				tokenSlot = null;
				log = createRideLog();
				result.predicted = null;
			}
			hands.setDock(B.ids.token, restDock);
			hands.release(h, 'forced');
			tokenHand = null;
			disarm(h);
			tokenAt = 'going';
		}
	}

	// ── NEXT (V6 1.3) ────────────────────────────────────────────────────
	let queued = null;
	const touchable = { id: B.ids.next, object: nextPlate.poke, radius: B.next.touchM, enabled: () => answerShown && still(), onTouch: (hand) => (queued = queued || { by: 'poke', hand }) };
	const nextTarget = {
		id: B.ids.next,
		mesh: nextPlate.cap,
		rect: { x: 0, y: 0, w: B.next.w, h: B.next.h },
		kind: 'press',
		pressHaptic: false,
		enabled: () => answerShown && still() && nextPlate.group.visible,
		onPress: (source) => (queued = queued || { by: source && source.kind === 'mouse' ? 'mouse' : 'ray', hand: sideOf(source) }),
	};
	const slotTargets = SLOTS.map((k) => ({
		id: B.ids.slot[k],
		mesh: slotHits[k],
		rect: { x: 0, y: 0, w: 0.046, h: 0.042 },
		kind: 'press',
		enabled: () => tokenLive() && !tokenHand,
		onPress: (source) => placeToken(k, source && source.kind === 'mouse' ? 'mouse' : 'ray', sideOf(source)),
	}));
	function pressNext(by, hand) {
		if (!active || frozen) return null;
		counts.nextPresses++;
		nextT = B.next.pressS;
		if (hand && hand !== 'mouse' && still() && hands.pulse(hand, B.haptics.next[0], B.haptics.next[1])) counts.pulses++;
		let res = 'next';
		if (!answerShown) {
			res = 'ring';
			counts.rings++;
			ringT = B.next.ringS;
			setWay(api.ask, 1);
		} else {
			nextSent++;
			result.nextPressed = true;
		}
		say('next', by !== 'call', { hand: hand || null, how: by, result: res });
		return res;
	}

	// ── The log (A3): the pick list, the scan, the rings ─────────────────
	/** The pick list at the still arrival with world points (event time). */
	function buildPicks() {
		picks = [];
		if (!plan) return picks;
		const G = sim.state.G;
		const list = ridePickList(sim, plan, G);
		sim.cells.updateWorldMatrix(true, false);
		let n = 0;
		for (const p of list) {
			if (p.kind === 'lining') continue;
			const e = { kind: p.kind, index: n++, point: new THREE.Vector3(), radius: p.dist * Math.tan((p.angleDeg / 2) * DEG), dist: p.dist, simDist: p.dist, lane: p.lane };
			if (p.kind === 'white') {
				whiteCellAt(plan, G, whiteRec);
				e.point.set(whiteRec.pos[0], whiteRec.pos[1], whiteRec.pos[2]);
			} else {
				const at = rideInstanceOf(sim, p.lane);
				if (!at) continue;
				rideCellAt(sim, sim.rideGroups[at.group], at.index, G, cellRec);
				e.point.set(cellRec.pos[0], cellRec.pos[1], cellRec.pos[2]);
			}
			sim.cells.localToWorld(e.point);
			picks.push(e);
		}
		return picks;
	}
	/** The lining's hit (world point in `out`) or false: the ray on the
	 *  lining's plane (the cells' frame z = 0), seen through the window. */
	function liningHit(origin, dir, out) {
		sim.cells.updateWorldMatrix(true, false);
		_inv.copy(sim.cells.matrixWorld).invert();
		_o.copy(origin).applyMatrix4(_inv);
		_d.copy(origin).add(dir).applyMatrix4(_inv).sub(_o);
		if (!(_o.z > 0) || !(_d.z < -1e-6)) return false;
		const t = -_o.z / _d.z;
		out.set(_o.x + t * _d.x, _o.y + t * _d.y, 0);
		sim.cells.localToWorld(out);
		eyeAt(_eye);
		_v.subVectors(out, _eye);
		const dist = _v.length();
		if (dist > P.liningMaxM || dist < P.minM) return false;
		const elev = Math.asin(clamp(_v.y / dist, -1, 1)) / DEG;
		return elev >= P.windowLowDeg;
	}
	const scan = {
		id: B.ids.scan,
		enabled: () => canPoint(),
		same: (a, b) => !!a && !!b && a.kind === b.kind && a.index === b.index,
		pick(origin, dir) {
			if (!canPoint()) {
				counts.picksWhileNotStill++;
				return null;
			}
			let best = null;
			let bestS = Infinity;
			for (let i = 0; i < picks.length; i++) {
				const e = picks[i];
				_v.subVectors(e.point, origin);
				const d = _v.length();
				if (d < P.minM || d > P.maxM) continue;
				const c = _v.dot(dir) / d;
				if (c <= 0) continue;
				const a = Math.acos(Math.min(1, c));
				// Nearest to the ray axis in units of the cell's own angular
				// radius plus the cone (a large near cell does not swallow a
				// small one beside it).
				const reach = Math.atan(e.radius / d) + P.coneDeg * DEG;
				const s = a / reach;
				if (s > 1 || s >= bestS) continue;
				bestS = s;
				best = e;
				e.dist = d;
			}
			if (best) return best;
			if (liningHit(origin, dir, liningCand.point)) {
				liningCand.dist = liningCand.point.distanceTo(origin);
				liningCand.radius = liningCand.dist * Math.tan(P.liningRingDeg * DEG);
				return liningCand;
			}
			return null;
		},
		onCandidate: (c) => {
			candidate = c && canPoint() ? c : null;
		},
		onPress: (c, source) => {
			const how = source && source.kind === 'mouse' ? 'mouse' : 'ray';
			lastPress = sideOf(source);
			if (!c || !canPoint()) {
				counts.picksRefused++;
				return;
			}
			tickName(c.kind, how, lastPress, c);
		},
		onMiss: (source) => {
			if (!canPoint()) return;
			counts.misses++;
			say('pointed', true, { name: null, again: false, hand: sideOf(source) });
		},
	};
	function tickName(name, how, hand, c) {
		if (!LOG_ITEMS.includes(name)) return false;
		if (name === 'white' && option !== 'B') return false;
		const fresh = log.tick(name);
		if (!fresh) {
			counts.repeats++;
			say('pointed', how !== 'call', { name, again: true, hand: hand || null, how });
			return false;
		}
		counts.ticks++;
		result.hows[how === 'mouse' ? 'mouse' : how === 'ray' ? 'ray' : 'call']++;
		const r = tickRings[name];
		if (c) {
			r.point.copy(c.point);
			r.radius = c.radius;
		} else {
			const e = picks.find((p) => p.kind === name);
			if (e) {
				r.point.copy(e.point);
				r.radius = e.radius;
			} else if (name === 'lining') liningDefault(r.point, (rr) => (r.radius = rr));
		}
		r.mesh.visible = true;
		result.logged = log.ticked;
		say('ticked', how !== 'call', { name, hand: hand || null, how, count: log.ticked.length, complete: log.complete });
		if (log.complete && !logDoneSent) {
			logDoneSent = true;
			phaseT = 0;
			say('log-done', false, { ticked: log.ticked, skipped: false });
		}
		return true;
	}
	/** The lining point straight ahead at RIDE_LOG's elevation (the call path). */
	function liningDefault(out, setR) {
		eyeAt(_eye);
		const e = RIDE_LOG.pick.liningElevDeg * DEG;
		const wallY = sim.wallY !== undefined ? sim.wallY : _eye.y - 3.5;
		const drop = _eye.y - wallY;
		const ahead = drop / Math.tan(-e);
		out.set(_eye.x, wallY, _eye.z - ahead);
		setR(Math.hypot(ahead, drop) * Math.tan(P.liningRingDeg * DEG));
		return out;
	}

	// ── Registration ────────────────────────────────────────────────────
	function register() {
		if (registered) return;
		registered = true;
		hands.addGrabbable(tokenSpec());
		for (const k of SLOTS) zones[k] = hands.addZone(zoneSpec(k));
		hands.addTouchable(touchable);
		if (interactions && typeof interactions.registerTarget === 'function') {
			interactions.registerTarget(nextTarget);
			for (const t of slotTargets) interactions.registerTarget(t);
		}
		if (interactions && typeof interactions.registerScan === 'function') interactions.registerScan(scan);
	}
	function unregister() {
		if (!registered) return;
		registered = false;
		hands.removeGrabbable(B.ids.token);
		for (const k of SLOTS) hands.removeZone(`Ride_Zone_${k}`);
		hands.removeTouchable(B.ids.next);
		if (interactions && typeof interactions.unregisterTarget === 'function') {
			interactions.unregisterTarget(nextTarget);
			for (const t of slotTargets) interactions.unregisterTarget(t);
		}
		if (interactions && typeof interactions.unregisterScan === 'function') interactions.unregisterScan(scan);
		for (const side of SIDES) hands.showPinch(side, 0);
	}

	// ── The way on (V6 1.3) ──────────────────────────────────────────────
	function setWay(what, level) {
		const w = what ? HINTS[what] || null : null;
		const lv = level >= 2 ? 2 : level >= 1 ? 1 : 0;
		if (!w || lv === 0) {
			way.what = null;
			way.level = 0;
			way.ticksLeft = 0;
			wayRing.visible = false;
			if (way.curled) {
				for (const side of SIDES) hands.showPinch(side, 0);
				way.curled = false;
			}
			return true;
		}
		if (w !== way.what || lv !== way.level) way.ticksLeft = B.way.ticks;
		way.what = w;
		way.level = lv;
		return true;
	}
	/** The thing a way key marks now (world point and radius in `tgt`). */
	function wayPoint(w, out) {
		out.what = w;
		out.radius = 0;
		out.hand = tokenHand || lastPress || null;
		if (w === 'token') {
			token.group.getWorldPosition(out.point);
			out.radius = 0.026;
			return phase === 'card' && !locked && tokenAt !== 'hand';
		}
		if (w === 'slot') {
			card.slots[tokenSlot || 'middle'].getWorldPosition(out.point);
			if (!tokenSlot) card.slots.same.getWorldPosition(out.point);
			out.radius = 0.07;
			return phase === 'card' && !locked;
		}
		if (w === 'next') {
			nextPlate.poke.getWorldPosition(out.point);
			out.radius = 0.06;
			return answerShown;
		}
		if (phase !== 'log' && phase !== 'answer') return false;
		const want = w === 'cell' ? LOG_ITEMS.find((k) => !log.ticked.includes(k) && (k !== 'white' || option === 'B') && (k === 'lining' || picks.some((p) => p.kind === k))) : w;
		if (!want) return false;
		if (want === 'lining') {
			liningDefault(out.point, (r) => (out.radius = r));
			out.what = 'lining';
			return true;
		}
		const e = picks.find((p) => p.kind === want);
		if (!e) return false;
		out.point.copy(e.point);
		out.radius = e.radius;
		out.what = want;
		return true;
	}
	function drawWay(dt) {
		if (!way.what || !still() || !wayPoint(way.what, tgt)) {
			if (wayRing.visible) wayRing.visible = false;
			way.form = null;
			if (way.curled) {
				for (const side of SIDES) hands.showPinch(side, 0);
				way.curled = false;
			}
			return;
		}
		const key = `${way.what}:${tgt.what}`;
		if (key !== way.form) {
			way.form = key;
			way.t = 0;
			way.lastCycle = -1;
			way.ticked = false;
		}
		way.t += dt;
		const ph = (way.t / B.way.periodS) % 1;
		const k = B.way.far - (B.way.far - 1) * smooth(ph);
		group.worldToLocal(wayRing.position.copy(tgt.point));
		wayRing.scale.setScalar((tgt.radius + B.way.gapM) * k);
		wayRing.lookAt(eyeAt(_eye));
		wayMat.opacity = B.way.opacity * Math.sin(Math.PI * ph);
		wayRing.visible = true;
		const cycle = Math.floor(way.t / B.way.periodS);
		if (cycle !== way.lastCycle) {
			way.lastCycle = cycle;
			way.ticked = false;
		}
		if (!way.ticked && way.ticksLeft > 0 && ph >= B.way.tickAt) {
			way.ticked = true;
			way.ticksLeft--;
			if (hands.pulse(tgt.hand || 'both', B.way.tick[0], B.way.tick[1])) counts.pulses++;
		}
		const curl = way.level >= 2 && (way.what === 'token' || way.what === 'slot' || way.what === 'next');
		if (curl !== way.curled) {
			for (const side of SIDES) hands.showPinch(side, curl ? B.way.curl : 0);
			way.curled = curl;
		}
	}

	// ── Phases ───────────────────────────────────────────────────────────
	function lockPrediction() {
		if (locked) return;
		// A token held over a slot goes in first (the student's last act).
		if (tokenHand && litZone) {
			const k = litZone;
			const h = tokenHand;
			tokenHand = null;
			hands.release(h, 'removed');
			disarm(h);
			setSlot(k, h, 'hand');
		} else if (tokenHand) {
			const h = tokenHand;
			tokenHand = null;
			hands.release(h, 'removed');
			disarm(h);
		}
		// Nothing of the tray moves in the ride: the token lies where it belongs.
		hands.setDock(B.ids.token, tokenSlot ? slotDock[tokenSlot] : restDock);
		hands.home(B.ids.token);
		tokenAt = tokenSlot ? 'slot' : 'rest';
		litZone = null;
		card.setSlotMarks(null);
		log.go();
		locked = true;
		result.predicted = log.predicted;
	}
	function startRiding(source, silent = false) {
		lockPrediction();
		phase = 'riding';
		phaseT = 0;
		motionT = 0;
		nearStopSent = false;
		riddenForm = ctl.form;
		result.form = riddenForm;
		candidate = null;
		candidateRing.visible = false;
		setWay(null, 0);
		if (silent) return;
		const lines = riddenForm === 'motion' ? ['RIDE.fbr.6', 'RIDE.cap.3'] : ['RIDE.fbr.6'];
		fbr6Said = true;
		say('ride-start', !!source, { form: riddenForm, source: source ? sideOf(source) || source.kind || null : null, predicted: log.predicted, lines });
	}
	/** «Явах»: the start press (only while the start pose is still). */
	function go(source = null) {
		if (!active || phase !== 'card' || frozen || !ctl.canStart) return false;
		lockPrediction();
		const ok = ride.start(source, { lengthS: lengthNow, endFade: null });
		if (!ok) return false;
		startRiding(source || { kind: 'call' });
		return true;
	}
	function arrive() {
		phase = 'arrived';
		phaseT = 0;
		say('ride-end', false, { form: riddenForm || ctl.form });
	}
	function openLog() {
		if (!active || phase !== 'arrived' || !arrivalStill() || trueDensity()) return false;
		buildPicks();
		phase = 'log';
		phaseT = 0;
		say('log-open', false, { lines: ['RIDE.cap.1'], items: LOG_ITEMS.filter((k) => k !== 'white' || option === 'B'), option });
		return true;
	}
	function startAnswer(atOnce) {
		if (phase !== 'log' && phase !== 'arrived') return false;
		phase = 'answer';
		phaseT = 0;
		card.setRinged(log.predicted);
		eyeAt(_eye);
		card.group.getWorldPosition(_v);
		const d = Math.max(0.2, _v.distanceTo(_eye) - 0.1);
		growS = Math.max(B.answer.minS, Math.atan(maxArrowM / d) / DEG / B.answer.maxDegS);
		say('answer-start', false, { predicted: log.predicted });
		if (atOnce) finishAnswer();
		else growT = 0;
		return true;
	}
	function finishAnswer() {
		growT = -1;
		card.setGrow(1);
		answerShown = true;
		nextPlate.group.visible = true;
		nextPlate.setReady(true);
		const lines = log.lines(option);
		if (!fbr6Said) {
			// Skipped before the ride: the wall line still comes before any speed line (bio blocker).
			lines.unshift('RIDE.fbr.6');
			fbr6Said = true;
		}
		say('answer-shown', false, { predicted: log.predicted, lines });
	}
	function showAnswer() {
		if (!active || answerShown) return false;
		if (phase !== 'log') return false;
		return startAnswer(false);
	}
	function finishSkip() {
		skipping = false;
		if (phase === 'arrived' || phase === 'riding') {
			phase = 'arrived';
			if (!openLog()) {
				buildPicks();
				phase = 'log';
			}
		}
		const before = log.ticked.slice();
		// The nearest names first, then the lining, then any other; never the
		// white cell in option A (ride-log's own skip(picks) falls back to the
		// whole item list, white included: flagged to sim, T-013).
		for (const p of picks) {
			if (log.complete) break;
			if (p.kind !== 'white' || option === 'B') log.tick(p.kind);
		}
		if (!log.complete && !trueDensity()) log.tick('lining');
		for (const k of LOG_ITEMS) if (!log.complete && (k !== 'white' || option === 'B')) log.tick(k);
		for (const name of log.ticked) {
			if (before.includes(name)) continue;
			const r = tickRings[name];
			const e = picks.find((p) => p.kind === name);
			if (e) {
				r.point.copy(e.point);
				r.radius = e.radius;
			} else liningDefault(r.point, (rr) => (r.radius = rr));
			r.mesh.visible = true;
		}
		result.logged = log.ticked;
		if (!logDoneSent) {
			logDoneSent = true;
			say('log-done', false, { ticked: log.ticked, skipped: true });
		}
		if (!answerShown) {
			if (phase === 'answer') finishAnswer();
			else startAnswer(true);
		}
	}

	// ── Per frame ────────────────────────────────────────────────────────
	function placeRing(mesh, point, radius) {
		eyeAt(_eye);
		const d = Math.max(0.3, point.distanceTo(_eye));
		const r = Math.max(radius * (1 + B.rings.gapShare), d * Math.tan(B.rings.minDeg * DEG));
		group.worldToLocal(mesh.position.copy(point));
		mesh.scale.setScalar(r);
		mesh.lookAt(_eye);
	}
	function updateWhite() {
		if (!plan || option !== 'B' || !plan.white || !active) {
			if (whiteMesh.visible) whiteMesh.visible = false;
			setLabel(null);
			return;
		}
		const td = trueDensity() && plan.white.hideInTrueDensity;
		whiteCellAt(plan, sim.state.G, whiteRec);
		whiteMesh.position.set(whiteRec.pos[0], whiteRec.pos[1], whiteRec.pos[2]);
		whiteMesh.rotation.set(0, whiteRec.spin, 0);
		const show = !td && sim.root.visible !== false;
		if (whiteMesh.visible !== show) whiteMesh.visible = show;
		if (show) counts.whiteFrames++;
		// RIDE.note.1 stands while the added cell is drawn within the haze
		// edge in ANY direction (the panorama pod is open all round).
		const near = Math.hypot(whiteRec.rel[0], whiteRec.rel[1], whiteRec.rel[2]) <= RIDE_LOG.white.viewM;
		setLabel(show && near ? 'RIDE.note.1' : null);
	}
	function setLabel(key) {
		if (key === label) return;
		label = key;
		if (key) {
			counts.labelOn++;
			if (labelSince < 0) labelSince = clock;
		}
		say('label', false, { key });
	}

	function update(dt, calmArg = false) {
		if (!active) return;
		const d = Math.min(Math.max(dt || 0, 0), 1 / 20);
		clock += d;
		const wasFrozen = frozen;
		frozen = latch || !!calmArg || sessionCalm();
		if (frozen && !wasFrozen) {
			if (tokenHand) {
				const h = tokenHand;
				tokenHand = null;
				hands.release(h, 'calm');
				disarm(h);
				tokenAt = 'going';
			}
			candidate = null;
		}
		// Under the complete calm glass the token lies where it belongs.
		if (frozen && tokenAt === 'going' && WORLD_MIX_UNIFORMS.uCalmGlass.value >= 1 && !hands.holderOf(B.ids.token)) {
			hands.home(B.ids.token);
			tokenAt = tokenSlot ? 'slot' : 'rest';
			counts.homes++;
		}
		const st = ctl.state;
		// The ride's phases follow the controller (the one writer of Ride_Root).
		if (phase === 'card' && RIDING.has(st)) startRiding(null, skipping);
		if (phase === 'riding') {
			if (st === 'motion') {
				motionT += d;
				const p = ctl.profile;
				if (!nearStopSent && p && motionT >= p.rampS + p.cruiseS) {
					nearStopSent = true;
					say('ride-near-stop', false, { lines: ['RIDE.fbr.7'] });
				}
			}
			if (st === 'arrived') arrive();
			else if ((st === 'held' || st === 'arming' || st === 'ready') && !skipping) {
				// A calm view in the motion: back at the start under the glass (or
				// stopped where it was); nothing moves again until a new press.
				phase = 'card';
				phaseT = 0;
				result.calm++;
				say('ride-calm', false, { state: st });
			}
		}
		if (!frozen) phaseT += d;
		if (phase === 'arrived' && skipping) finishSkip();
		else if (phase === 'arrived' && logAfterS !== null && !frozen && phaseT >= logAfterS) openLog();
		if (phase === 'log' && logDoneSent && answerAfterS !== null && !frozen && phaseT >= answerAfterS) startAnswer(false);
		if (phase === 'answer' && growT >= 0 && !frozen) {
			growT = Math.min(growS, growT + d);
			card.setGrow(growT / growS);
			if (growT >= growS) finishAnswer();
		}
		// The token's hand (A1), only while the start pose is still.
		if (phase === 'card' && !frozen && startStill()) stepCarry();
		// NEXT.
		if (queued) {
			const q = queued;
			queued = null;
			if (still()) pressNext(q.by, q.hand);
		}
		if (nextT > 0) nextT = Math.max(0, nextT - d);
		nextPlate.setPress(nextT > 0 ? Math.sin((Math.PI * nextT) / B.next.pressS) : 0);
		if (ringT > 0 && !frozen) {
			ringT = Math.max(0, ringT - d);
			if (ringT === 0 && way.level === 1) setWay(null, 0);
		}
		// The white cell (option B) and its label.
		updateWhite();
		// The rings: only at the still arrival.
		const showRings = (phase === 'log' || phase === 'answer') && arrivalStill() && !trueDensity();
		const showCand = showRings && !!candidate && canPoint();
		if (showCand) placeRing(candidateRing, candidate.point, candidate.radius);
		if (candidateRing.visible !== showCand) candidateRing.visible = showCand;
		for (const k of LOG_ITEMS) {
			const r = tickRings[k];
			const on = showRings && log.ticked.includes(k);
			if (on) placeRing(r.mesh, r.point, r.radius);
			if (r.mesh.visible !== on) r.mesh.visible = on;
		}
		drawWay(d);
	}

	// ── Enter / leave / skip ─────────────────────────────────────────────
	function enter(options = {}) {
		if (active) return true;
		lengthNow = options.lengthS > 0 ? options.lengthS : lengthS;
		wantWhite = options.white === undefined ? white : !!options.white;
		active = true;
		phase = 'card';
		phaseT = 0;
		clock = 0;
		locked = false;
		skipping = false;
		answerShown = false;
		logDoneSent = false;
		nextSent = 0;
		growT = -1;
		riddenForm = null;
		fbr6Said = false;
		label = null;
		labelSince = -1;
		candidate = null;
		picks = [];
		linesSaid.length = 0;
		log = createRideLog();
		tokenAt = 'rest';
		tokenSlot = null;
		tokenHand = null;
		litZone = null;
		lit.left = lit.right = null;
		for (const side of SIDES) disarm(side);
		Object.assign(result, { predicted: null, form: null, logged: [], white: 'B', calm: 0, skipped: false, nextPressed: false, hows: { hand: 0, ray: 0, mouse: 0, call: 0 } });
		for (const k of Object.keys(counts)) counts[k] = 0;
		// The scout platelet and the white cell for this ride (event time; the
		// lane write needs the ride at rest: the start pose, a covered frame).
		plan = planRideScout(sim, { seconds: lengthNow, white: wantWhite, seed: options.seed, panorama: true });
		if (sim.state.phase === 'ready' && !trueDensity()) applyRidePlan(sim, plan);
		option = plan.white ? 'B' : 'A';
		result.white = option;
		if (option === 'B') {
			const scale = plan.white.diameterM / (2 * whiteGeo.boundingSphere.radius);
			whiteMesh.scale.setScalar(scale);
			sim.cells.add(whiteMesh);
		}
		group.visible = true;
		token.group.visible = true;
		card.setGrow(0);
		card.setRinged(null);
		card.setSlotMarks(null);
		nextPlate.group.visible = false;
		nextPlate.setReady(false);
		nextPlate.setPress(0);
		for (const k of LOG_ITEMS) tickRings[k].mesh.visible = false;
		candidateRing.visible = false;
		place();
		token.group.position.copy(restDock.position);
		token.group.quaternion.copy(restDock.quaternion);
		register();
		hands.setDock(B.ids.token, restDock);
		hands.home(B.ids.token);
		setWay(null, 0);
		updateWhite();
		return true;
	}
	function leave() {
		if (!active) return true;
		if (tokenHand) hands.release(tokenHand, 'removed');
		unregister();
		active = false;
		phase = 'off';
		group.visible = false;
		token.group.visible = false;
		candidateRing.visible = false;
		wayRing.visible = false;
		for (const k of LOG_ITEMS) tickRings[k].mesh.visible = false;
		whiteMesh.visible = false;
		whiteMesh.removeFromParent();
		if (label) setLabel(null);
		tokenHand = null;
		return true;
	}
	function skip() {
		if (!active) return false;
		result.skipped = true;
		const from = phase;
		say('skipped', false, { from });
		if (phase === 'card') {
			lockPrediction();
			skipping = true;
			// The controller's skip: ONE fade to the arrival (UI-146), from a
			// still pose at once; the beat finishes at the arrival.
			const ok = typeof ride.skip === 'function' ? ride.skip() : false;
			if (!ok && arrivalStill()) {
				phase = 'arrived';
				finishSkip();
				return true;
			}
			startRiding(null, true);
			return !!ok;
		}
		if (phase === 'riding') {
			skipping = true;
			if (typeof ride.skip === 'function') ride.skip();
			return true;
		}
		finishSkip();
		return true;
	}

	// ── Read-outs ────────────────────────────────────────────────────────
	function askNow() {
		if (!active) return null;
		if (phase === 'card') {
			if (locked) return 'go';
			if (tokenAt === 'hand') return 'place';
			if (tokenSlot) return 'go';
			return 'take';
		}
		if (phase === 'riding' || phase === 'arrived') return 'wait';
		if (phase === 'log') return log.complete ? 'read' : 'point';
		if (phase === 'answer') return answerShown ? 'next' : 'read';
		return null;
	}
	function targets() {
		const p = (fn) => {
			const t = { what: null, point: new THREE.Vector3(), radius: 0, hand: null };
			return fn(t) ? t.point : null;
		};
		const slots = {};
		for (const k of SLOTS) slots[k] = card.slots[k].getWorldPosition(new THREE.Vector3());
		return {
			token: phase === 'card' && !locked ? token.group.getWorldPosition(new THREE.Vector3()) : null,
			slot: phase === 'card' && !locked ? card.slots.same.getWorldPosition(new THREE.Vector3()) : null,
			slots,
			go: null,
			cell: p((t) => wayPoint('cell', t)),
			red: p((t) => wayPoint('red', t)),
			platelet: p((t) => wayPoint('platelet', t)),
			white: option === 'B' ? p((t) => wayPoint('white', t)) : null,
			lining: p((t) => wayPoint('lining', t)),
			next: answerShown ? nextPlate.poke.getWorldPosition(new THREE.Vector3()) : null,
		};
	}
	function target() {
		const a = askNow();
		const w = a === 'take' ? 'token' : a === 'place' ? 'slot' : a === 'point' ? 'cell' : a === 'next' ? 'next' : null;
		if (!w || !still() || !wayPoint(w, tgt)) return null;
		return tgt;
	}
	function layoutReport() {
		group.updateWorldMatrix(true, true);
		const rows = [];
		const add = (name, obj, slack) => {
			const w = obj.getWorldPosition(new THREE.Vector3());
			const c = reachCheck(w, 0);
			const s = reachCheck(w, slack);
			rows.push({ name, inBox: c.ok, withSlack: s.ok, front: c.front, side: c.side, below: c.below });
		};
		add('token-rest', restMark, T.radiusM + HANDS.nearM);
		for (const k of SLOTS) add(`slot-${k}`, card.slots[k], T.radiusM + HANDS.nearM);
		add('next', nextPlate.poke, B.next.touchM);
		// The highest point of the beat's near things (every corner of every
		// mesh's own box, NEXT included while hidden: it stands there from the
		// answer), seen from E and from E - 0.10; the nearest corner to E.
		const elev = (p, eyeY) => Math.atan2(p.y - eyeY, Math.hypot(p.x, p.z)) / DEG;
		const eye = new THREE.Vector3(0, EYE_Y, 0);
		const c = new THREE.Vector3();
		let topE = -90;
		let topLow = -90;
		let nearest = Infinity;
		const visit = (o) => {
			if (!o.isMesh || o.userData.hitProxy || !o.geometry) return;
			if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
			const b = o.geometry.boundingBox;
			for (let i = 0; i < 8; i++) {
				c.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(o.matrixWorld);
				topE = Math.max(topE, elev(c, EYE_Y));
				topLow = Math.max(topLow, elev(c, EYE_Y - 0.1));
				nearest = Math.min(nearest, c.distanceTo(eye));
			}
		};
		tray.traverse(visit);
		token.group.traverse(visit);
		// The card's face: degrees between its normal and the line to E.
		const n = new THREE.Vector3(0, 0, 1).applyQuaternion(card.group.getWorldQuaternion(new THREE.Quaternion()));
		const toE = eye.clone().sub(card.group.getWorldPosition(new THREE.Vector3())).normalize();
		const offFaceDeg = Math.acos(clamp(n.dot(toE), -1, 1)) / DEG;
		return {
			work: { front: r3(work.front), below: r3(work.below), cardLeanDeg: r2(work.leanDeg) },
			reach: rows,
			reachOk: rows.every((r) => r.inBox || r.withSlack),
			reachStrict: rows.filter((r) => r.inBox).length,
			top: { fromE: r2(topE), fromLow: r2(topLow) },
			nearestPartM: r3(nearest),
			cardOffFaceDeg: r2(offFaceDeg),
			cardDistM: r3(card.group.getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Vector3(0, EYE_Y, 0))),
		};
	}
	function status() {
		const g = hands.getGrabbable(B.ids.token);
		return {
			active,
			phase,
			ask: askNow(),
			still: still(),
			handsOn: api.handsOn,
			frozen,
			ride: ctl.state,
			form: riddenForm,
			option,
			locked,
			predicted: log.predicted,
			token: { at: tokenAt, slot: tokenSlot, hand: tokenHand, lit: { ...lit }, layer: g ? g.state : null, enabled: g ? !!(typeof g.enabled === 'function' ? g.enabled() : g.enabled !== false) : false },
			ticked: log.ticked,
			complete: log.complete,
			picks: picks.map((p) => `${p.kind}:${r2(p.dist)}`),
			grow: growT < 0 ? (answerShown ? 1 : 0) : r3(growT / growS),
			growS: r2(growS),
			answerShown,
			next: { visible: nextPlate.group.visible, sent: nextSent },
			label,
			labelSinceS: labelSince < 0 ? null : r2(labelSince),
			way: { what: way.what, level: way.level, shown: wayRing.visible },
			candidate: candidate ? candidate.kind : null,
			rings: LOG_ITEMS.filter((k) => tickRings[k].mesh.visible),
			plan: plan ? { ok: plan.ok, option: plan.option, platelet: plan.platelet ? { nearSeconds: plan.platelet.nearSeconds, minDistM: plan.platelet.minDistM, arrivalM: r2(plan.platelet.arrival.dist) } : null, white: plan.white ? { firstInViewS: plan.white.firstInViewS, arrivalM: r2(plan.white.arrival.dist) } : null, problems: plan.problems } : null,
			result: { ...result, hows: { ...result.hows } },
			linesSaid: linesSaid.slice(),
			counts: { ...counts },
			log: evLog.slice(-30),
		};
	}
	function stats() {
		let draws = 0;
		let triangles = 0;
		group.traverse((o) => {
			if (!o.isMesh || !o.visible || o.userData.hitProxy) return;
			let vis = true;
			for (let p = o; p; p = p.parent) if (!p.visible) vis = false;
			if (!vis) return;
			draws++;
			const g = o.geometry;
			triangles += (g.index ? g.index.count : g.attributes.position.count) / 3;
		});
		if (whiteMesh.visible) {
			draws++;
			triangles += whiteGeo.index ? whiteGeo.index.count / 3 : whiteGeo.attributes.position.count / 3;
		}
		return { draws, triangles: Math.round(triangles), programs: ['room marks (tray)', 'hands kit (card, token, NEXT)', 'MeshBasic transparent fog-off (rings, way)', whiteMesh.visible ? whiteMat.name : null].filter(Boolean) };
	}

	const api = {
		group,
		card,
		token,
		nextPlate,
		tray,
		whiteMesh,
		enter,
		leave,
		skip,
		go,
		openLog,
		showAnswer,
		placeToken: (k, how = 'call') => placeToken(k, how),
		tick: (name, how = 'call') => (canPoint() || (how === 'call' && (phase === 'log' || phase === 'answer')) ? tickName(name, how, null, null) : false),
		next: (by = 'call') => pressNext(by, null),
		hint: (what, level) => setWay(what, level),
		calm(on) {
			latch = !!on;
		},
		update,
		targets,
		target,
		status,
		stats,
		layoutReport,
		get active() {
			return active;
		},
		get phase() {
			return phase;
		},
		get ask() {
			return askNow();
		},
		get done() {
			return answerShown;
		},
		get option() {
			return option;
		},
		get predicted() {
			return log.predicted;
		},
		get ticked() {
			return log.ticked;
		},
		get still() {
			return still();
		},
		get frozen() {
			return frozen;
		},
		get labelKey() {
			return label;
		},
		get plan() {
			return plan;
		},
		get picks() {
			return picks;
		},
		get result() {
			return result;
		},
		/** The hands layer may be on at L4 now (UI-150 as amended, J.33). */
		get handsOn() {
			if (!active) return false;
			if (phase === 'card') return startStill();
			if (phase === 'arrived' || phase === 'log' || phase === 'answer') return arrivalStill();
			return false;
		},
		/** The scan and targets of this beat (audits). */
		parts: { scan, nextTarget, slotTargets, touchable },
		dispose() {
			leave();
			for (const o of owned) o.dispose();
			whiteGeo.dispose();
			whiteMat.dispose();
			ruffle.dispose();
		},
	};
	if (hands.features) hands.features.ride = api;
	return api;
}
