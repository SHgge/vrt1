/**
 * @file Beat H5, "be the white cell" (owner: xr-interaction-engineer; T-012,
 * D-060 (1); UI_RULES J.23; bio review 2026-12-12 hands-phase2 Part 1;
 * the rules of the game are src/sim/white-game.js, the look is
 * src/bio/hands-kit2.js). Loaded only with `hands=1`, in the hands layer's
 * lazy chunk. SELF-CONTAINED: it draws no text and knows nothing of the
 * lesson; the lesson gets events and reads `result`.
 *
 * "DO NEAR, SEE FAR": a block of artery wall in section (the art's
 * `createWallBlock`, M 3000) stands on a still TRAY inside the seated reach
 * box of UI-70, on the midline (either hand), leaning back 25 degrees so that
 * its cut face looks up at the student. The far wall close-up is the
 * lesson's; this module is the near part only.
 *
 * ONE HAND IS ENOUGH; nothing asks for precision; nothing is scored by
 * speed. The hand stands for what the cell does by itself (bio 1.1):
 *   TAKE     the white cell rolls on the lining by itself and stops at a
 *            seam of the patch; only then it can be taken: close the hand
 *            (either finger button) beside it. From then on it is ON THE
 *            GLOVE WHATEVER THE BUTTONS DO (held, opened, pressed again at
 *            every squeeze): the fingers are free for the squeeze. The glove
 *            lets go when the hand moves well away from the block, in a calm
 *            state, when its controller is lost, and when the model says so
 *            (the cell is full and rests; the cell is out again). A cell
 *            that was let go stays where it is and is taken again by a
 *            press beside it.
 *   MOVE     the cell follows the glove's INDEX FINGERTIP in the block's 2D
 *            face THROUGH THE SIM: along the lining only while it is on the
 *            lining, anywhere in the inner layer once it is inside; never
 *            faster than the comfort speed times the sim's mobility, which
 *            falls as the cell fills. The LAG is drawn as a thin TETHER
 *            from the fingertip to the cell (it stretches when the cell
 *            cannot keep up): the cell's weight, without a word or a number.
 *            SO THAT THE HAND DOES NOT COVER THE CELL (found in the
 *            emulated frame: led by the palm, the glove hid the cell; not
 *            yet seen on a headset) the place asked for is the straight
 *            fingertip (a point rigid with the controller: a squeeze that
 *            curls the drawn finger moves nothing), seen square on the
 *            face; sideways the cell keeps the offset it had at the take
 *            (a still hand leaves it on its seam), and it is never asked
 *            to be on the hand's side of the fingertip. The cell is TAKEN
 *            the layer's way, by the palm: with the palm over it, or with
 *            the fingertip at it (a wide grab sphere).
 *   SQUEEZE  the larger of the hand's trigger and grip values; each button
 *            counts once IT has been open (under the layer's own open value
 *            0.35, well above a resting finger) since the take (T-013: the
 *            first-timer's resting finger at 0.25 never came under 0.2, and
 *            a grip held all along since the take blocked the trigger). The
 *            layer's hold is sticky 'keep': no press lets the cell go (with
 *            'grip' the whole-hand squeeze let go in the layer at every
 *            second press and the next press took it again, with the take's
 *            tick and sound in the middle of the work).
 *            On the lining, with the cell OVER A SEAM (its body touches the
 *            furrow between two lining cells): the cell is drawn onto the
 *            seam and passes BETWEEN the two cells (the sim: 3 s in all; it
 *            pauses when the finger opens and never runs back). Over the
 *            body of a lining cell a squeeze does nothing ('seam-miss' for
 *            the lesson's hint). Inside the wall, over a droplet: the cell
 *            swallows it (the swallow finishes by itself). With the low
 *            supply, once the sim offers the exit: under a seam, the cell
 *            goes back out the same way.
 *   THE REST is the sim's and is only drawn: the droplets arrive by the
 *            round's SUPPLY, the cell hands cholesterol on, an idle cell is
 *            fed by itself, at FULL the cell rests and leaves the glove, the
 *            called cells come from the blood through their own seams.
 *
 * FEEDBACK IS NOT REWARD (bio 1.5; this is a disease step). An act of the
 * hand gets the thing's own change of shape and ONE tick of fixed strength
 * (the layer's own `grab` row: the take is ticked by the layer, the passage
 * and a swallow begun by the hand by this module on the sim's `haptic`),
 * the same for the first and the last; a soft, even resistance while the
 * cell passes a seam. No tick at FULL, for a swallow the cell did by itself
 * or for a called cell. Sound: the layer's soft `take` at the take (played
 * by src/core/hands-world.js on the layer's grab event, as for every
 * grabbable: not repeated here) and `handsSound.put` when the cell is set
 * down by the hand (let go; out on the lining again). Nothing at a swallow,
 * nothing at FULL, no sparkle, no counter, no bar, no praise.
 *
 * CALM (UI-20, UI-22; J.23 ruling 9): every timer of the sim stands, nothing
 * moves, the glove lets go and the cell stays where it is; afterwards it is
 * taken again. `skip()` shows the round's end state at once.
 *
 * Cost (`stats()`): the block, the cell and the droplets are three draws on
 * ONE material (the block's); a called cell is one more each (three at the
 * end of a round that fills), the calling ring one for 1.5 s; the tray plate
 * and the tether are one each on the room marks' program. No new program,
 * no texture. No allocation per frame: scratch objects are module level or
 * made at set-up; event objects are made at events only.
 *
 *   const white = createHandsWhite({ hands, kit, onEvent });
 *     hands    the layer of src/core/hands.js
 *     kit      src/bio/hands-kit2.js (createWallBlock, createHandWhiteCell,
 *              createDroplets), or any object with those three
 *     onEvent  ({ type: 'hands', what, action?, ... }) => void
 *   white.group    `White_Root`: add it to a still seat-frame parent at
 *                  identity BEFORE the warm-up (hidden until `enter`)
 *   white.enter({ supply = 'typical', seed? }) -> true
 *                  a fresh round: 'typical' (H5) or 'low' (round 2 of H9),
 *                  or any supply name of WHITE_GAME.supply. The tray is
 *                  placed once, here, from the student's own reach
 *                  (`hands.comfortPoint`). Shows at once: call it in a
 *                  covered swap
 *   white.leave()  everything off, nothing registered with the layer
 *   white.skip()   the round's end state at once (call it under a page change
 *                  or a fade): a supply that fills -> the cell full and at
 *                  rest, the called cells settled, droplets waiting; a small
 *                  supply -> the cell on the lining again, no droplet left.
 *                  An end state that is already shown stays as it is
 *   white.update(dt, calm)   once per frame AFTER the hands layer
 *   white.result   the sim's facts (plain counts for the lesson log, never
 *                  shown, never a score) and, beside them, { supply,
 *                  ending: null | 'full' | 'left', load, called, waiting }:
 *                  the SAME object, rewritten every frame
 *   white.hint(what, level)   THE WAY ON (T-013, V5_WAY of src/lesson/
 *                  hands-beats.js): a slow ring at the thing to act on, with
 *                  three soft ticks (the look of src/core/hands-hint.js,
 *                  whose names do not cover this beat): 'white-take' the
 *                  cell, 'white-in' the seam it stands nearest, 'white-
 *                  swallow' the nearest waiting droplet; level 0 = off.
 *                  Nothing in a calm state; a hint whose act is done shows
 *                  nothing
 *   white.status() dev and audits (allocates); white.layoutReport() the
 *                  reach rows; white.stats() cost
 *   flags (read only): active, done (the end state is complete, or
 *     skipped), held ('left' | 'right' | null), supply, state (the sim's),
 *     labelKey (the sim's strip key: 'realSpeed' while the cell rolls,
 *     'shortened' from the take on)
 *   events, `onEvent({ type: 'hands', what, ... })`; `action: true` on the
 *   student's own acts:
 *     'cell-taken'   { hand }                    the first take
 *     'cell-in'      { hand, seam }              through the lining
 *     'swallow'      { load, byHand }            a swallow is COMPLETE;
 *                    `action` only when the hand began it
 *     'cell-full'    { load }                    load 5 (state, not an act)
 *     'called'       { n }                       one more cell called (1..3)
 *     'exit-offered' { load }                    the small supply is used up
 *     'cell-left'    { hand, seam }              out on the lining again
 *     'white-done'   { supply, ending, load, called, waiting, skipped }
 *     and five the brief did not list (ignore them freely): 'cell-ready'
 *     (it has stopped and can be taken: the line WCEL.cap.1), 'seam-miss'
 *     { hand } (a squeeze over the body of a lining cell: for a hint),
 *     'handed-on' { load }, 'cell-rest' (full, it has left the glove),
 *     'cell-let-go' { hand, why: 'away' | 'calm' | 'lost' } and
 *     'cell-retaken' { hand }
 *
 * WIRING (for src/core/hands-world.js): `createHandsWhite({ hands: layer,
 * kit: kit2, onEvent: relay(emit) })`, `group` under the still root BEFORE
 * the warm-up, `update(dt, calm)` after the hands layer, `enter()` /
 * `leave()` / `skip()` in covered frames.
 *
 * Nothing here is verified on a headset; every feel value of HANDS_WHITE is
 * EXTRAPOLATION until its device check.
 */
import * as THREE from 'three';

import { CALLED, DROPLET, WHITE_EVENT, WHITE_GAME, WHITE_STATES, createWhiteGame, supplyFills } from '../sim/white-game.js';
import { HANDS, REACH_BOX, reachCheck } from '../core/hands.js';
import { MARK_COLORS, MARK_MATERIAL_PARAMS } from '../core/room-marks.js';
import { EYE_Y } from '../core/layout.js';
import { HAPTICS } from '../core/haptics.js';
import { handsSound } from '../audio/hands-sound.js';
import { hash32 } from '../sim/hash.js';

const DEG = Math.PI / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** THE WAY ON for H5-H7 (T-013, D-063 (2)): the lesson points at the thing
 *  to act on `V5_WAY.pointS` after an asking line (src/lesson/hands-beats.js).
 *  src/core/hands-hint.js draws that for slices A-C only, so these beats
 *  draw the same ring themselves: its colour, its slow pulse IN onto the
 *  thing (UI-86: <= 1 Hz; UI-84), three soft ticks with the first pulses in
 *  the hand that should act (UI-72: with a visible twin), its material
 *  parameters (the hint ring's program: no new program). One draw while
 *  shown; nothing in a calm state. */
export const WAY_POINT = Object.freeze({ color: 0x5fcfe0, periodS: 1.25, far: 1.6, opacity: 0.9, ticks: 3, tick: Object.freeze({ strength: 0.15, ms: 12 }), tickAt: 0.5, gapM: 0.006 });

const _wayEye = new THREE.Vector3();
const _wayScale = new THREE.Vector3();

/**
 * A slow ring that marks one thing (H5-H7's way on). `parent`: a still
 * object of the beat (its root); `eye(out)` -> the world eye the ring faces.
 *   way.set(what, level)  the lesson's hint (level 0 = off); returns true
 *   way.draw(dt, at, radius, form, tickHand)   one frame: the ring round
 *       world point `at` (radius in world metres), `form` names the thing
 *       (a new one starts its pulse); `at` null = nothing to mark now
 *   way.hide(), way.status(), way.dispose(); way.what, way.level
 */
export function createWayPointer({ hands, parent, name, eye }) {
	const P = WAY_POINT;
	const material = new THREE.MeshBasicMaterial({ color: P.color, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false });
	material.name = `${name}_WayMaterial`;
	const geometry = new THREE.RingGeometry(0.92, 1, 48);
	const ring = new THREE.Mesh(geometry, material);
	ring.name = `${name}_WayRing`;
	ring.visible = false;
	ring.frustumCulled = false;
	parent.add(ring);
	let what = null;
	let level = 0;
	let t = 0;
	let ticksLeft = 0;
	let lastCycle = -1;
	let ticked = false;
	let form = null;
	const counts = { sets: 0, shows: 0, ticks: 0 };
	function hide() {
		ring.visible = false;
		form = null;
	}
	return {
		ring,
		set(w, l) {
			const lv = l >= 2 ? 2 : l >= 1 ? 1 : 0;
			if (!w || lv === 0) {
				what = null;
				level = 0;
				ticksLeft = 0;
				hide();
				return true;
			}
			if (w !== what || lv !== level) {
				// A new hint, or its next level: the ticks are offered again.
				ticksLeft = P.ticks;
				counts.sets++;
			}
			what = w;
			level = lv;
			return true;
		},
		get what() {
			return what;
		},
		get level() {
			return level;
		},
		draw(dt, at, radius, key, tickHand) {
			if (!what || !at) {
				if (ring.visible) hide();
				return;
			}
			if (key !== form) {
				// A new thing to mark: its pulse starts at its beginning.
				form = key;
				t = 0;
				lastCycle = -1;
				ticked = false;
				counts.shows++;
			}
			t += dt;
			const phase = (t / P.periodS) % 1;
			const k = P.far - (P.far - 1) * smooth(phase);
			parent.updateWorldMatrix(true, false);
			parent.getWorldScale(_wayScale);
			parent.worldToLocal(ring.position.copy(at));
			ring.scale.setScalar(((radius + P.gapM) * k) / (_wayScale.x || 1));
			ring.lookAt(eye(_wayEye));
			material.opacity = P.opacity * Math.sin(Math.PI * phase);
			ring.visible = true;
			const cycle = Math.floor(t / P.periodS);
			if (cycle !== lastCycle) {
				lastCycle = cycle;
				ticked = false;
			}
			if (!ticked && ticksLeft > 0 && phase >= P.tickAt) {
				ticked = true;
				ticksLeft--;
				if (hands.pulse(tickHand || 'both', P.tick.strength, P.tick.ms)) counts.ticks++;
			}
		},
		hide,
		status: () => ({ what, level, shown: ring.visible, form, ticksLeft, counts: { ...counts } }),
		dispose() {
			ring.removeFromParent();
			geometry.dispose();
			material.dispose();
		},
	};
}
const r3 = (n) => Math.round(n * 1000) / 1000;
const r4 = (n) => Math.round(n * 10000) / 10000;

/** Every number of the beat's near part (metres, seconds, degrees). */
export const HANDS_WHITE = Object.freeze({
	ids: Object.freeze({ cell: 'White_Cell', hold: 'White_Hold' }),
	/** Where the MIDDLE of the cell's working area stands (front of the
	 *  shoulder line, below E): `hands.comfortPoint` on the midline, read
	 *  into this part of the reach box. The FINGERTIP works on the face, the
	 *  palm `reach.tipLeadM` behind it: the band is where the palm stays
	 *  inside the box for every place the cell can be, for a wrist from
	 *  level to 45 degrees down, for the eye at E and at E - 0.10 (COMPUTED;
	 *  `layoutReport()` proves it). */
	work: Object.freeze({ front: Object.freeze([0.39, 0.4]), below: Object.freeze([0.39, 0.405]) }),
	/** The block leans back by this much: its cut face looks up at the eyes
	 *  (COMPUTED: about 30 degrees off the line of sight from E). */
	leanDeg: 25,
	/** The plate under the block. */
	tray: Object.freeze({ widthM: 0.36, depthM: 0.15, thickM: 0.02, centreZ: -0.055, color: 0x2e3a46 }),
	/** Grab sphere round the cell (world metres): with the layer's 0.05 m the
	 *  palm takes it from up to 0.12 m of its middle - with the palm over the
	 *  cell, or with the fingertip at it (the palm is then a finger's length
	 *  short of it). */
	grabM: 0.07,
	/** The sphere that keeps a working hand "beside a grabbable" (no ray, no
	 *  UI press) after a press let go in the layer. */
	holdM: 0.03,
	/** The comfort speed: the cell's top speed towards the glove at load 0,
	 *  metres a second on the tray; the sim multiplies it by its mobility
	 *  (1 .. 0.1). */
	speedMps: 0.1,
	/** "Over a seam": the cell's middle within this of a seam, in um of the
	 *  real wall (its own radius of 4 + half the furrow of 9): its body
	 *  touches the furrow. Two thirds of the patch's inner lining. */
	seamZoneUm: 8.5,
	/** A button squeezes only after it has been under this since the take
	 *  (the layer's own open value; T-013: the sim's 0.2 never came back for
	 *  a finger resting on the trigger). The sim's own first arming is fed
	 *  by a zero squeeze in the frame after the take. */
	releaseBelow: HANDS.openAt,
	/** The glove lets go when the palm is this far beyond the block's edges
	 *  (in its plane), behind its face, or `leaveFrontM` in front of it. */
	leaveM: 0.15,
	leaveFrontM: 0.25,
	/** Haptics [strength, ms]: `tick` = the layer's grab row, for every act
	 *  alike; `resist` every `resistEveryS` while a passage advances. */
	haptics: Object.freeze({ tick: Object.freeze([HAPTICS.grab.strength, HAPTICS.grab.ms]), resist: Object.freeze([0.2, 20]), resistEveryS: 0.15 }),
	/** The cell is never asked to be nearer to the student than the
	 *  fingertip, and at most this far beyond it (up the face). */
	offsetUpM: 0.05,
	/** The tether: a line of this width from the fingertip to the cell's
	 *  rim, drawn when it is longer than `minM`. Ink: it must read on the
	 *  pale tissue. */
	tether: Object.freeze({ widthM: 0.0025, minM: 0.006, color: MARK_COLORS.ink }),
	/** Reach rows (`layoutReport`): the palm lies `tipLeadM` behind the
	 *  straight fingertip (MEASURED on the art's glove in the emulated frame:
	 *  96.9 mm; the dev scene's selftest fails if the glove's grows), the fingertip `hoverM` in front of the
	 *  face, the hand pointing forward and `wristDeg` down; a palm that takes
	 *  the cell from over it is `palmOverM` in front of the face. */
	reach: Object.freeze({ tipLeadM: 0.097, hoverM: 0.02, wristDeg: Object.freeze([0, 25, 45]), palmOverM: 0.04 }),
});

const ST_ON_LINING = WHITE_STATES[1];
const ST_ENTERING = WHITE_STATES[2];
const ST_IN_WALL = WHITE_STATES[3];
const ST_FILLED = WHITE_STATES[4];
const ST_KEEPING_UP = WHITE_STATES[5];
const ST_LEAVING = WHITE_STATES[6];
const ST_LEFT = WHITE_STATES[7];

const _palm = new THREE.Vector3();
const _tip = new THREE.Vector3();
const _loc = new THREE.Vector3();
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _dir = new THREE.Vector3();
const Z_AXIS = new THREE.Vector3(0, 0, 1);

function safeCall(fn, a) {
	if (typeof fn !== 'function') return;
	try {
		fn(a);
	} catch (e) {
		console.error('hands-white: onEvent threw', e);
	}
}

export function createHandsWhite({ hands, kit, onEvent = null }) {
	if (!hands || typeof hands.addGrabbable !== 'function') throw new Error('hands-white: needs the hands layer (src/core/hands.js)');
	if (!kit || typeof kit.createWallBlock !== 'function' || typeof kit.createHandWhiteCell !== 'function' || typeof kit.createDroplets !== 'function') throw new Error('hands-white: needs the hands kit, part 2 (src/bio/hands-kit2.js)');
	const W = HANDS_WHITE;
	const E = WHITE_EVENT;
	/** The art's droplet states (hidden, free, swallowed). */
	const KD = kit.DROPLET || { hidden: 0, free: 1, swallowed: 2 };

	// ── The tray, the block and what lives in it ─────────────────────────
	const group = new THREE.Group();
	group.name = 'White_Root';
	group.visible = false;
	const tray = new THREE.Group();
	tray.name = 'White_Tray';
	group.add(tray);
	/** The marks' program (stock basic, fog, no map): no new program. */
	const trayMaterial = new THREE.MeshBasicMaterial({ color: W.tray.color, ...MARK_MATERIAL_PARAMS });
	trayMaterial.name = 'White_TrayMaterial';
	const plateGeometry = new THREE.BoxGeometry(W.tray.widthM, W.tray.thickM, W.tray.depthM);
	const plate = new THREE.Mesh(plateGeometry, trayMaterial);
	plate.name = 'White_Tray_Plate';
	plate.position.set(0, -W.tray.thickM / 2, W.tray.centreZ);
	tray.add(plate);

	const block = kit.createWallBlock();
	const F = block.frame;
	// The block's front bottom edge stands on the tray's top; it leans back.
	block.group.rotation.x = -W.leanDeg * DEG;
	tray.add(block.group);
	const cells = block.cells;

	const game = createWhiteGame({ supply: 'typical', speed: W.speedMps, ...block.game });
	const G = game.geometry;
	const out = game.out;
	const facts = out.facts;
	const NS = G.seams.length;
	const ND = out.drops.count;
	const NC = out.calls.count;
	const seamZoneM = W.seamZoneUm * G.scale;

	const cell = kit.createHandWhiteCell(block);
	const droplets = kit.createDroplets(ND, block);
	const called = [];
	for (let c = 0; c < NC; c++) {
		const k = kit.createHandWhiteCell(block);
		k.group.name = `Cell_White_Called_${c}`;
		if (k.mesh) k.mesh.name = `Cell_White_Called_${c}_Mesh`;
		k.setVisible(false);
		called.push(k);
	}
	/** What the layer takes: an empty carrier ON the cell (the cell itself is
	 *  moved by the sim, never by the layer). */
	const carrier = new THREE.Object3D();
	carrier.name = W.ids.cell;
	cells.add(carrier);
	/** ... and one AT the working palm after a press let go in the layer. */
	const palmHold = new THREE.Object3D();
	palmHold.name = W.ids.hold;
	cells.add(palmHold);

	// The tether: a unit rod along +Z, placed in the root's own frame.
	const tetherGeometry = new THREE.CylinderGeometry(0.5, 0.5, 1, 6, 1, true);
	tetherGeometry.rotateX(Math.PI / 2);
	const tetherMaterial = new THREE.MeshBasicMaterial({ color: W.tether.color, ...MARK_MATERIAL_PARAMS });
	tetherMaterial.name = 'White_TetherMaterial';
	const tether = new THREE.Mesh(tetherGeometry, tetherMaterial);
	tether.name = 'White_Tether';
	tether.visible = false;
	tether.frustumCulled = false;
	group.add(tether);
	// The way on (T-013): the ring faces the seat's eye (E in the root's frame).
	const way = createWayPointer({ hands, parent: group, name: 'White', eye: (o) => group.localToWorld(o.set(0, EYE_Y, 0)) });
	const _cellsScale = new THREE.Vector3();

	// ── State ────────────────────────────────────────────────────────────
	let active = false;
	let registered = false;
	let frozen = false;
	let done = false;
	let supply = 'typical';
	let seed = 0;
	let visits = 0;
	/** The hand the cell is on (this module's own hold), the offset the cell
	 *  had from its palm at the take (block frame), the finger has opened. */
	let cellHand = null;
	let offX = 0;
	let offY = 0;
	/** Per button of the hand with the cell: it has been open since the
	 *  take (it squeezes); the sim has had its zero squeeze after the take. */
	const btn = { trigger: false, grip: false };
	let simFed = false;
	let wasPress = false;
	let everTaken = false;
	/** Where the glove asks the cell to be, and how far behind it is. */
	let wantX = 0;
	let wantY = 0;
	let lagM = 0;
	let tetherM = 0;
	let resistT = 0;
	let byHandSeen = 0;
	let swallowByHand = false;
	let shownCall = -1;
	/** The straight index fingertip of each hand in its grip space (rigid
	 *  with the controller), read while that hand's trigger is open. */
	const leadLocal = { left: new THREE.Vector3(), right: new THREE.Vector3() };
	const leadKnown = { left: false, right: false };
	const work = { front: 0, below: 0 };
	const pose = { x: 0, y: 0, squeeze: 0, roll: 0, flat: 1 };
	const callPose = { x: 0, y: 0, squeeze: 0, roll: 0, flat: 1 };
	const counts = { takes: 0, retakes: 0, letGo: 0, seamMisses: 0, ticks: 0, resists: 0, puts: 0, events: 0 };
	const log = [];
	const result = { supply, ending: null, load: 0, called: 0, waiting: 0, ...facts };
	const FACT_KEYS = Object.keys(facts);

	function emit(what, extra) {
		const e = { type: 'hands', what, ...(extra || {}) };
		counts.events++;
		log.push(`${what}${extra ? `:${JSON.stringify(extra)}` : ''}`);
		if (log.length > 60) log.shift();
		safeCall(onEvent, e);
	}

	function ending() {
		return out.state === ST_LEFT ? 'left' : out.state === ST_FILLED ? 'full' : null;
	}
	function writeResult() {
		for (let i = 0; i < FACT_KEYS.length; i++) result[FACT_KEYS[i]] = facts[FACT_KEYS[i]];
		result.supply = supply;
		result.ending = done ? ending() : null;
		result.load = out.load;
		result.called = out.called;
		result.waiting = out.waiting;
	}

	function placeTray() {
		hands.comfortPoint(_a, 0);
		work.front = clamp(REACH_BOX.shoulderBackM - _a.z, W.work.front[0], W.work.front[1]);
		work.below = clamp(EYE_Y - _a.y, W.work.below[0], W.work.below[1]);
		// The middle of the working area: half way between the elastic sheet
		// and the cell's middle on the lining.
		const mid = (F.sheetY + F.liningY + G.radius) / 2;
		const lean = W.leanDeg * DEG;
		tray.position.set(0, EYE_Y - work.below - mid * Math.cos(lean), REACH_BOX.shoulderBackM - work.front + mid * Math.sin(lean));
		group.updateWorldMatrix(true, true);
	}

	/** The nearest seam's distance from x (block metres). */
	function seamGap(x) {
		let best = Infinity;
		for (let i = 0; i < NS; i++) {
			const d = Math.abs(G.seams[i] - x);
			if (d < best) best = d;
		}
		return best;
	}

	// ── The picture: everything is drawn from the sim's `out` ────────────
	function draw() {
		cell.setFill(out.fill, out.radius);
		pose.x = out.x;
		pose.y = F.liningY - out.y;
		pose.squeeze = out.seamOpen;
		pose.roll = out.roll;
		pose.flat = out.flat;
		cell.setPose(pose);
		// The calling ring, once (0: none).
		const ring = Math.round(out.callRing * 64);
		if (ring !== shownCall) {
			shownCall = ring;
			cell.setCalling(out.callRing);
		}
		const drops = out.drops;
		for (let i = 0; i < ND; i++) {
			const st = drops.state[i];
			if (st === DROPLET.none) droplets.setDroplet(i, 0, 0, KD.hidden, 0);
			else if (st === DROPLET.swallowing) droplets.setDroplet(i, drops.x[i], F.liningY - drops.y[i], KD.swallowed, drops.level[i]);
			// The small pale dot the cell hands on: half a droplet, fading out.
			else if (st === DROPLET.handedOn) droplets.setDroplet(i, drops.x[i], F.liningY - drops.y[i], KD.free, 0.5 * drops.level[i]);
			else droplets.setDroplet(i, drops.x[i], F.liningY - drops.y[i], KD.free, drops.level[i]);
		}
		const calls = out.calls;
		for (let c = 0; c < NC; c++) {
			const k = called[c];
			const st = calls.state[c];
			if (st === CALLED.none) {
				k.setVisible(false);
				continue;
			}
			k.setVisible(true);
			k.setFill(calls.load[c] / WHITE_GAME.cell.capacity, calls.radius[c]);
			callPose.x = calls.x[c];
			callPose.y = F.liningY - calls.y[c];
			callPose.squeeze = st === CALLED.passing ? out.seamsOpen[calls.seam[c]] : 0;
			// It rolls on the lining: the arc it has come, over its radius.
			callPose.roll = st === CALLED.rolling ? -calls.x[c] / G.radius : 0;
			callPose.flat = 1;
			k.setPose(callPose);
		}
		// What the layer takes stands ON the cell whenever no hand works with it.
		if (!cellHand) {
			carrier.position.set(out.x, F.liningY - out.y, 0);
			palmHold.position.copy(carrier.position);
		}
	}

	/** Reads a hand's straight fingertip into its grip space, once: with the
	 *  trigger open the drawn index finger is straight. */
	function readLead(side) {
		if (leadKnown[side]) return;
		const s = hands.squeeze(side);
		if (!s || !s.tracked || s.trigger > 0.05) return;
		const grip = hands.gripOf(side);
		if (!grip || !hands.tip(side, _tip)) return;
		grip.worldToLocal(leadLocal[side].copy(_tip));
		leadKnown[side] = true;
	}
	/** The point of a hand that leads the cell (world): its straight
	 *  fingertip; the drawn fingertip, then the palm, until that is known.
	 *  Null: the hand is not tracked. */
	function leadPoint(side, out) {
		const grip = hands.gripOf(side);
		if (grip && leadKnown[side]) return grip.localToWorld(out.copy(leadLocal[side]));
		return hands.tip(side, out) || hands.palm(side, out);
	}

	function drawTether() {
		tether.visible = false;
		tetherM = 0;
		if (!cellHand || frozen || !leadPoint(cellHand, _tip)) return;
		group.worldToLocal(_a.copy(_tip));
		cells.localToWorld(_b.set(out.x, F.liningY - out.y, 0.001));
		group.worldToLocal(_b);
		_dir.copy(_a).sub(_b);
		const len = _dir.length();
		// From the cell's rim to the fingertip.
		const from = out.radius < len ? out.radius : len;
		tetherM = len - from;
		if (tetherM <= W.tether.minM) return;
		_dir.multiplyScalar(1 / len);
		_b.addScaledVector(_dir, from);
		tether.position.copy(_b).addScaledVector(_dir, tetherM / 2);
		tether.quaternion.setFromUnitVectors(Z_AXIS, _dir);
		tether.scale.set(W.tether.widthM, W.tether.widthM, tetherM);
		tether.visible = true;
	}

	// ── The glove and the cell ───────────────────────────────────────────
	function layerRelease() {
		if (!registered) return;
		if (hands.holderOf(W.ids.cell)) hands.release(W.ids.cell, 'forced');
		if (hands.holderOf(W.ids.hold)) hands.release(W.ids.hold, 'forced');
	}
	/** The glove lets go; the cell stays where it is. */
	function letGo(why, sound) {
		const hand = cellHand;
		cellHand = null;
		btn.trigger = btn.grip = false;
		wasPress = false;
		lagM = 0;
		layerRelease();
		if (!hand) return;
		counts.letGo++;
		if (sound) {
			handsSound.put(cell.group);
			counts.puts++;
		}
		if (why) emit('cell-let-go', { hand, why });
	}
	function taken(hand) {
		// The layer took it again for the hand that has it (a press while it
		// works): nothing changes.
		if (cellHand === hand) return;
		if (cellHand || !(out.takeable || out.taken)) return;
		cellHand = hand;
		// The press that took it never squeezes: each button must open first.
		btn.trigger = btn.grip = false;
		wasPress = false;
		resistT = 0;
		// Sideways the cell keeps the place it has beside the fingertip; it is
		// never asked to be on the hand's side of the fingertip.
		if (leadPoint(hand, _tip)) {
			cells.worldToLocal(_loc.copy(_tip));
			offX = out.x - _loc.x;
			offY = clamp(F.liningY - out.y - _loc.y, 0, W.offsetUpM);
		} else offX = offY = 0;
		if (everTaken) {
			counts.retakes++;
			emit('cell-retaken', { action: true, hand });
		}
		counts.takes++;
	}
	function released(hand, why) {
		// No press lets go in the layer (sticky 'keep', T-013): the fingers
		// are the squeeze. The hand keeps the cell until it moves away, a calm
		// state or a lost controller ('open' is kept as before, for a layer
		// that would still send it).
		if (hand !== cellHand || why === 'open') return;
		letGo(why === 'lost' ? 'lost' : 'calm', false);
	}
	const live = () => active && !frozen;
	const specCell = {
		id: W.ids.cell,
		object: carrier,
		radius: W.grabM,
		pull: false,
		// No press lets it go (T-013): both buttons are the squeeze.
		sticky: 'keep',
		enabled: () => live() && !cellHand && (out.takeable || out.taken),
		onGrab: taken,
		onRelease: released,
	};
	const specHold = {
		id: W.ids.hold,
		object: palmHold,
		radius: W.holdM,
		pull: false,
		sticky: 'keep',
		halo: false,
		enabled: () => live() && !!cellHand && hands.holderOf(W.ids.cell) !== cellHand,
		onGrab: taken,
		onRelease: released,
	};
	function register() {
		if (registered) return;
		registered = true;
		hands.addGrabbable(specCell);
		hands.addGrabbable(specHold);
	}
	function unregister() {
		if (!registered) return;
		layerRelease();
		registered = false;
		hands.removeGrabbable(W.ids.cell);
		hands.removeGrabbable(W.ids.hold);
	}

	function update(dt, calm) {
		if (!active) return;
		const d = dt > 0 ? (dt < 0.1 ? dt : 0.1) : 0;
		frozen = !!calm;
		if (frozen) {
			// CALM: every timer stands; the glove lets go, the cell stays.
			if (cellHand) letGo('calm', false);
			game.update(d, NaN, NaN, 0, true);
			tether.visible = false;
			tetherM = 0;
			way.hide();
			return;
		}

		readLead('left');
		readLead('right');

		// ── What the hand asks of the model in this frame ─────────────────
		let hx = NaN;
		let hy = NaN;
		let sq = 0;
		if (cellHand) {
			const s = hands.squeeze(cellHand);
			if (!s || !s.tracked || !hands.palm(cellHand, _palm) || !leadPoint(cellHand, _tip)) letGo('lost', false);
			else {
				cells.worldToLocal(_loc.copy(_tip));
				if (_loc.x < F.x0 - W.leaveM || _loc.x > F.x1 + W.leaveM || _loc.y < -W.leaveM || _loc.y > F.channelTopY + W.leaveM || _loc.z < -W.leaveM || _loc.z > W.leaveFrontM) {
					// The hand has moved away from the block: it has let go.
					letGo('away', true);
				} else {
					wantX = _loc.x + offX;
					wantY = _loc.y + offY;
					hx = wantX;
					hy = F.liningY - wantY;
					// The take was a press: each button squeezes once IT has opened.
					if (!btn.trigger && s.trigger < W.releaseBelow) btn.trigger = true;
					if (!btn.grip && s.grip < W.releaseBelow) btn.grip = true;
					const v = Math.max(btn.trigger ? s.trigger : 0, btn.grip ? s.grip : 0);
					// The sim arms itself on a squeeze under its own 0.2 after its
					// take: it gets one zero squeeze in the frame after the take.
					const fed = simFed || !out.taken ? 0 : 1;
					if (!simFed && out.taken) simFed = true;
					sq = fed ? 0 : v;
					const press = !fed && v >= WHITE_GAME.cell.enterAt;
					// A passage begins only OVER A SEAM (in or out).
					const st = out.state;
					if ((st === ST_ON_LINING || st === ST_KEEPING_UP) && out.taken && seamGap(out.x) > seamZoneM) {
						sq = 0;
						if (press && !wasPress && st === ST_ON_LINING) {
							counts.seamMisses++;
							emit('seam-miss', { hand: cellHand });
						}
					}
					wasPress = press;
					// The other hand may not take the working hand's carrier.
					const other = hands.holderOf(W.ids.hold);
					if (other && other !== cellHand) hands.release(W.ids.hold, 'forced');
					if (hands.holderOf(W.ids.cell) !== cellHand && !other) cells.worldToLocal(palmHold.position.copy(_palm));
				}
			}
		}

		const hand = cellHand;
		const o = game.update(d, hx, hy, sq, false);
		const ev = o.events;

		if (hand) {
			const dx = wantX - o.x;
			const dy = o.state === ST_ON_LINING ? 0 : clamp(wantY, F.sheetY, F.liningY) - (F.liningY - o.y);
			lagM = Math.hypot(dx, dy);
			// One tick for an act of the hand (the take's is the layer's own).
			if (o.haptic > 0 && !(ev & E.taken)) {
				hands.pulse(hand, W.haptics.tick[0], W.haptics.tick[1]);
				counts.ticks++;
			}
			// A soft, even resistance while the cell passes between two cells.
			if ((o.state === ST_ENTERING || o.state === ST_LEAVING) && sq >= WHITE_GAME.cell.enterAt) {
				resistT -= d;
				if (resistT <= 0) {
					resistT = W.haptics.resistEveryS;
					hands.pulse(hand, W.haptics.resist[0], W.haptics.resist[1]);
					counts.resists++;
				}
			} else resistT = 0;
		} else lagM = 0;

		if (ev) {
			if (ev & E.stopped) emit('cell-ready');
			if (ev & E.taken) {
				everTaken = true;
				emit('cell-taken', { action: true, hand });
			}
			if (ev & E.inWall) emit('cell-in', { action: true, hand, seam: o.seam });
			if (ev & E.swallowing) {
				swallowByHand = facts.byHand > byHandSeen;
				byHandSeen = facts.byHand;
			}
			if (ev & E.swallowed) emit('swallow', swallowByHand ? { action: true, load: o.load, byHand: true } : { load: o.load, byHand: false });
			if (ev & E.handedOn) emit('handed-on', { load: o.load });
			if (ev & E.filled) emit('cell-full', { load: o.load });
			if (ev & E.rests) {
				// Full: it rests where it is and leaves the glove (no cue).
				letGo(null, false);
				emit('cell-rest');
			}
			if (ev & E.called) emit('called', { n: o.called });
			if (ev & E.keepingUp) emit('exit-offered', { load: o.load });
			if (ev & E.left) {
				// Out on the lining again: the glove has set it down.
				letGo(null, true);
				emit('cell-left', { action: true, hand, seam: o.seam });
			}
			if (ev & E.done) {
				done = true;
				emit('white-done', { supply, ending: ending(), load: o.load, called: o.called, waiting: o.waiting, skipped: false });
			}
		}
		// The sim has taken the cell off the glove by itself (never without an event; a guard).
		if (cellHand && !o.taken && !o.takeable) letGo(null, false);

		draw();
		drawTether();
		drawWay(d);
		writeResult();
	}

	/** The way on (T-013): the thing the lesson's hint names, as it is now. */
	function drawWay(d) {
		if (!way.what) return;
		const w = way.what;
		const st = out.state;
		let x = NaN;
		let y = 0;
		let r = out.radius;
		let key = w;
		if (w === 'white-take' || (w === 'white-in' && !cellHand)) {
			// The cell, while it can be taken and no hand has it.
			if (!cellHand && (out.takeable || (out.taken && (st === ST_ON_LINING || st === ST_IN_WALL || st === ST_KEEPING_UP)))) {
				x = out.x;
				y = F.liningY - out.y;
				key = 'cell';
			}
		} else if (w === 'white-in') {
			// On the lining with the cell: the seam it stands nearest.
			if (st === ST_ON_LINING) {
				let best = Infinity;
				for (let i = 0; i < NS; i++) {
					const g = Math.abs(G.seams[i] - out.x);
					if (g < best) {
						best = g;
						x = G.seams[i];
						key = `seam${i}`;
					}
				}
				y = F.liningY;
				r = G.radius;
			}
		} else if (w === 'white-swallow') {
			// Inside the wall with the cell: the nearest waiting droplet.
			if (cellHand && (st === ST_IN_WALL || st === ST_KEEPING_UP)) {
				const drops = out.drops;
				let best = Infinity;
				for (let i = 0; i < ND; i++) {
					if (drops.state[i] !== DROPLET.waiting) continue;
					const dd = Math.hypot(drops.x[i] - out.x, drops.y[i] - out.y);
					if (dd < best) {
						best = dd;
						x = drops.x[i];
						y = F.liningY - drops.y[i];
						key = `drop${i}`;
					}
				}
				r = 0.6 * G.radius;
			}
		}
		if (!Number.isFinite(x)) {
			way.draw(d, null);
			return;
		}
		cells.getWorldScale(_cellsScale);
		cells.localToWorld(_a.set(x, y, 0));
		way.draw(d, _a, r * _cellsScale.x, key, cellHand || 'both');
	}

	function enter(o = {}) {
		if (active) leave();
		visits++;
		supply = o.supply === undefined || o.supply === null ? 'typical' : o.supply;
		seed = Number.isFinite(o.seed) ? o.seed >>> 0 : hash32(Math.imul(visits, 0x9e3779b9) >>> 0);
		game.reset({ supply, seed });
		active = true;
		frozen = false;
		done = false;
		cellHand = null;
		btn.trigger = btn.grip = false;
		simFed = wasPress = everTaken = swallowByHand = false;
		offX = offY = lagM = tetherM = resistT = byHandSeen = 0;
		shownCall = -1;
		leadKnown.left = leadKnown.right = false;
		placeTray();
		group.visible = true;
		register();
		draw();
		tether.visible = false;
		writeResult();
		return true;
	}

	function leave() {
		if (!active) return false;
		letGo(null, false);
		unregister();
		active = false;
		frozen = false;
		group.visible = false;
		tether.visible = false;
		way.set(null, 0);
		return true;
	}

	function skip() {
		if (!active) return false;
		// An end state that is already shown stays exactly as it is.
		if (done) return true;
		letGo(null, false);
		game.skip();
		done = true;
		draw();
		tether.visible = false;
		writeResult();
		emit('white-done', { supply, ending: ending(), load: out.load, called: out.called, waiting: out.waiting, skipped: true });
		return true;
	}

	/** Seat-frame point of a place in the block's face, `frontM` in front of it (set-up and audits). */
	function seatPoint(x, y, frontM = 0) {
		const p = cells.localToWorld(new THREE.Vector3(x, y, frontM));
		return group.worldToLocal(p);
	}

	/** Every place the cell can be asked to be, against the reach box of
	 *  UI-70 (allocates): the PALM of a hand whose straight fingertip is at
	 *  the place, for each wrist of `HANDS_WHITE.reach` (strictly inside, for
	 *  the eye at E and at E - 0.10), and the cell's middle with the layer's
	 *  slack (its grab radius + 0.05 m beyond the palm's box). One more row:
	 *  the palm that takes the cell from over it. */
	function layoutReport() {
		group.updateWorldMatrix(true, true);
		const R = G.radius;
		const RR = W.reach;
		const top = F.liningY + R;
		const places = [['take', G.seams[NS >> 1], top]];
		for (let i = 0; i < NS; i++) places.push([`seam${i}`, G.seams[i], top]);
		places.push(['lining-left', F.x0 + R, top], ['lining-right', F.x1 - R, top]);
		places.push(['wall-top-left', F.x0 + R, F.liningBottomY - R], ['wall-top-right', F.x1 - R, F.liningBottomY - R]);
		places.push(['wall-low-left', F.x0 + R, F.sheetY + R], ['wall-low-right', F.x1 - R, F.sheetY + R]);
		const slack = W.grabM + HANDS.nearM;
		const reach = [];
		for (const [id, x, y] of places) {
			const tip = seatPoint(x, y, RR.hoverM);
			const palms = RR.wristDeg.map((deg) => {
				// The hand points forward and `deg` down: the palm lies behind the fingertip.
				const palm = tip.clone().add(new THREE.Vector3(0, Math.sin(deg * DEG), Math.cos(deg * DEG)).multiplyScalar(RR.tipLeadM));
				return { wristDeg: deg, ...reachCheck(palm) };
			});
			const centreOk = reachCheck(seatPoint(x, y), slack);
			reach.push({ id, ok: palms.every((q) => q.ok) && centreOk.ok, palms, cell: centreOk });
		}
		const over = reachCheck(seatPoint(G.seams[NS >> 1], top, RR.palmOverM));
		reach.push({ id: 'take-palm-over', ok: over.ok, palms: [{ wristDeg: null, ...over }], cell: reachCheck(seatPoint(G.seams[NS >> 1], top), slack) });
		const centre = seatPoint(0, (F.sheetY + F.liningY + R) / 2);
		const fromEye = (eyeY) => {
			const dy = centre.y - eyeY;
			const dz = centre.z;
			const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(block.group.getWorldQuaternion(new THREE.Quaternion()));
			const toEye = new THREE.Vector3(-centre.x, -dy, -dz).normalize();
			return { elevDeg: r3(Math.atan2(dy, Math.hypot(centre.x, dz)) / DEG), distM: r3(Math.hypot(centre.x, dy, dz)), offNormalDeg: r3(Math.acos(clamp(normal.dot(toEye), -1, 1)) / DEG) };
		};
		// The highest thing on the tray (the channel strip's top edge, front
		// and back) and the take ring's top, as elevations from both eyes: they
		// must stay under the route's bottom row of controls.
		const tops = [];
		for (const x of [F.x0, 0, F.x1]) for (const z of [0, -0.04]) tops.push(seatPoint(x, F.channelTopY, z));
		tops.push(seatPoint(G.seams[NS >> 1], top + W.grabM + HANDS.haloGapM, 0));
		const elevOf = (eyeY) => r3(Math.max(...tops.map((q) => Math.atan2(q.y - eyeY, Math.hypot(q.x, q.z)) / DEG)));
		return {
			reachOk: reach.every((r) => r.ok),
			reach,
			top: { fromE: elevOf(EYE_Y), fromLow: elevOf(EYE_Y - REACH_BOX.slouchM) },
			work: { front: r3(work.front), below: r3(work.below) },
			tray: { x: r3(tray.position.x), y: r3(tray.position.y), z: r3(tray.position.z), leanDeg: W.leanDeg },
			face: { fromE: fromEye(EYE_Y), fromLow: fromEye(EYE_Y - REACH_BOX.slouchM), widthM: r3(F.x1 - F.x0), cellM: r4(2 * G.radius), cellFullM: r4(2 * G.radiusFull) },
			assumed: { tipLeadM: RR.tipLeadM, hoverM: RR.hoverM, wristDeg: RR.wristDeg.slice(), slackM: r3(slack) },
		};
	}

	/** The point of a hand that leads the cell, world (dev and audits). */
	function controlPoint(side, out = new THREE.Vector3()) {
		return leadPoint(side, out);
	}

	function stats() {
		let draws = 0;
		let triangles = 0;
		const add = (s) => {
			draws += s.draws || 0;
			triangles += s.draws ? s.triangles || 0 : 0;
		};
		if (active) {
			add(block.stats());
			add(cell.stats());
			add(droplets.stats());
			for (const k of called) add(k.stats());
			draws += 1 + (tether.visible ? 1 : 0) + (way.ring.visible ? 1 : 0);
			triangles += 12 + (tether.visible ? 12 : 0);
		}
		return { draws, triangles, calledCells: called.filter((k) => k.group.visible).length, newPrograms: 0 };
	}

	const api = {
		group,
		tray,
		block,
		cell,
		droplets,
		called,
		game,
		enter,
		leave,
		skip,
		update,
		layoutReport,
		controlPoint,
		stats,
		result,
		/** The way on (T-013): the lesson's hint for the act it waits for. */
		hint: (what, level) => way.set(what, level),
		get active() {
			return active;
		},
		get done() {
			return done;
		},
		get held() {
			return cellHand;
		},
		get supply() {
			return supply;
		},
		get state() {
			return out.state;
		},
		get labelKey() {
			return out.labelKey;
		},
		status() {
			return {
				active,
				done,
				frozen,
				supply,
				fills: supplyFills(supply),
				seed,
				ending: done ? ending() : null,
				held: cellHand,
				layerHeld: registered ? hands.holderOf(W.ids.cell) || hands.holderOf(W.ids.hold) : null,
				/** Each button of the hand with the cell squeezes (it has opened since the take). */
				armed: { trigger: btn.trigger, grip: btn.grip },
				offset: { x: r4(offX), y: r4(offY) },
				want: { x: r4(wantX), y: r4(wantY) },
				cell: { x: r4(out.x), y: r4(F.liningY - out.y), radius: r4(out.radius) },
				lagM: r4(lagM),
				lead: { left: leadKnown.left ? r4(leadLocal.left.length()) : null, right: leadKnown.right ? r4(leadLocal.right.length()) : null },
				tetherM: r4(tetherM),
				tetherShown: tether.visible,
				seamZoneM: r4(seamZoneM),
				seamGapM: r4(seamGap(out.x)),
				speedMps: r4(G.speed),
				work: { front: r3(work.front), below: r3(work.below) },
				counts: { ...counts },
				way: way.status(),
				sim: game.status(),
				log: log.slice(-30),
			};
		},
		dispose() {
			leave();
			for (const k of called) k.dispose();
			droplets.dispose();
			cell.dispose();
			block.dispose();
			plateGeometry.dispose();
			trayMaterial.dispose();
			tetherGeometry.dispose();
			tetherMaterial.dispose();
			way.dispose();
			group.removeFromParent();
			if (hands.features && hands.features.white === api) delete hands.features.white;
		},
	};
	// A slice built on the layer registers itself (audits read `hands.features`).
	if (hands.features) hands.features.white = api;
	return api;
}
