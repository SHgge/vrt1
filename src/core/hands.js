/**
 * @file The HANDS LAYER (owner: xr-interaction-engineer; D-056, T-011;
 * docs/agent/UI_RULES.md J.23). Loaded and started ONLY with `hands=1` on
 * the link (`handsFromLocation()` in src/core/xr.js; import this file with a
 * dynamic `import()` so it is a lazy chunk). Without it nothing of this file
 * runs and route V4 is exactly what it was.
 *
 * CONTROLLERS FIRST, both hands, no hand tracking (UI-74 stands). Either
 * hand alone is enough for every verb, either finger button (trigger or
 * grip) takes; nothing here needs two hands. A hand is found by its input
 * source's `handedness`, never by the controller index. The ray, the press
 * and the hold of src/core/interactions.js keep working: a hand that is
 * beside a grabbable, pulls, turns or holds one has its pointer suppressed
 * (no ray, its trigger presses nothing); its thumb buttons still enter the
 * calm view (UI-21).
 *
 * Verbs:
 *   GRAB     trigger OR grip closed (value >= 0.55; open again <= 0.35)
 *            while the hand's PALM point is within `nearM` of a
 *            grabbable's grab sphere: the object follows the hand rigidly,
 *            keeping the offset it had at the grab (zero lag: its matrix is
 *            written from the grip space of the same frame). Let go: it
 *            STAYS floating where it was left (no gravity, nothing falls);
 *            with a `dock` it eases there after a moment; inside a ZONE it
 *            snaps into the zone (no precise placement). A `sticky`
 *            grabbable stays in the hand when the button is let go, until
 *            the NEXT press (for anything held longer than about 15 s).
 *   PULL     no near candidate, the hand's ray within a cone of a far
 *            grabbable (`pull` on): it lights up; trigger OR grip makes it
 *            fly to the hand in `pullS` (eased, to the hand, never while
 *            the hand is within `pullHeadKeepM` of the head) and it is then
 *            held like a grabbed object. Targets come to the hand.
 *   TURN     a grabbable resting on a dock with `turn: true` (a stand for
 *            looking closely, `standDock()`: 0.5-0.6 m from the eyes) is
 *            not pulled: while the button is closed it turns in place with
 *            the hand's rotation.
 *   SQUEEZE  the analog trigger and grip values 0..1 of each hand, every
 *            frame: `hands.squeeze(hand)`.
 *   POKE     the fingertip point entering a touchable's sphere (index
 *            straight: trigger open, hand empty) fires `onTouch` once;
 *            debounced, and it must leave before it can fire again.
 *   HAPTICS  `hands.pulse(hand, strength, ms)` and `hands.heartbeat(hand,
 *            strength)` (lub now, dub 0.28 s later) on src/core/haptics.js.
 *            Felt or not: device only (DC-092); never the only cue (UI-72).
 * The nearest candidate of each hand is HIGHLIGHTED (a ring that faces the
 * head, drawn by this layer, plus the grabbable's own `onHighlight`); while
 * a hand carries something the same ring shows the zone it would snap to.
 *
 * Calm states and a hidden session (UI-20, UI-22, UI-96): nothing can be
 * grabbed, pulled, turned or poked; a held object is let go and STAYS where
 * it is (it neither docks nor snaps while calm); a pull in flight stops
 * where it is; an ease to a dock or a zone waits. The drawn hands keep
 * following the controllers, as the controller models do today.
 *
 * Coordinates: grabbables, touchables and zones may hang under any parent;
 * `radius` values are WORLD metres. After placement the scene's world frame
 * is the seat frame of src/core/layout.js (E = (0, 1.20, 0), forward -Z),
 * so the reach helpers below return scene coordinates.
 *
 * No allocation per frame: every scratch object is module level; records
 * are created at registration.
 *
 * API (stable; other owners build against it):
 *   HANDS                      tuning constants (frozen)
 *   REACH_BOX                  the seated reach box of UI-70 (frozen)
 *   reachPoint(frontM, sideM, belowM, out?) -> Vector3
 *       seat-frame point `frontM` in front of the shoulder line, `sideM`
 *       to the RIGHT of the midline (negative = left), `belowM` below E
 *   reachCheck(point, slackM = 0) -> { ok, atE, slouched, front, side,
 *       below }   is a seat-frame point inside the box for the eye at E AND
 *       at E - 0.10; `slackM` lets a grabbable's centre stand that far
 *       beyond the palm's box (its radius + HANDS.nearM). Set-up and
 *       audits only (allocates)
 *   standDock(distM = 0.55, elevDeg = -12, yawDeg = 0, turn = true)
 *       -> dock spec: a place for looking closely, `distM` from E
 *   createPlaceholderGlove(side) -> { group, palm, tip, setGrip(v),
 *       setPinch(v) }           the stand-in hand; the art's glove is
 *       src/bio/hands-kit.js `createGlove`, passed in as `createGlove`
 *   createOnboardingPair(hands, { parent, onDone?, live? }) -> { group,
 *       ball, ring, done, live, start(), stop(), dispose() }   the
 *       first-minute pair: a glowing ball to take and a ring to put it in
 *       (ids `Onboard_Ball`, `Onboard_Ring`). `live: false` builds it
 *       hidden (at boot, so the warm-up compiles it); `start()` shows it
 *       with the ball on its place and nothing done, `stop()` hides it
 *   startHands({ renderer, scene, camera, interactions?, core?,
 *       createGlove?, onEvent? }) -> hands        one per page (idempotent)
 *   getHands() -> hands | null
 *
 *   hands.addGrabbable({ id, object, radius?, center?, pull?, sticky?,
 *       seat?, dock?, dockDelayS?, heldScale?, halo?, enabled?,
 *       onHighlight?, onGrab?, onRelease?, onDock? }) -> grabbable
 *         object      THREE.Object3D that the layer moves
 *         radius      grab sphere round `center`, world metres (0.06)
 *         center      Vector3 in the object's own frame (its origin)
 *         pull        may be pulled from afar (default: radius <= 0.12)
 *         sticky      stays in the hand until the next press (false);
 *                     true = a press of either finger button lets go;
 *                     'grip' / 'trigger' = only that button's press does
 *                     (the other one is then free, e.g. the trigger as an
 *                     analog squeeze on the thing held); 'keep' = NO press
 *                     lets go (both buttons free for the thing held: slice
 *                     A's whole-hand squeeze, T-013); it leaves the hand
 *                     only by `release()`, a calm state or a lost hand
 *         seat        an Object3D inside `object`: taken (or pulled), the
 *                     object settles with this anchor ON the glove's palm
 *                     anchor, place and attitude (the art's `grip` anchor)
 *         dock        true = the pose it has NOW in its parent; or
 *                     { position, quaternion?, space?: 'parent' | 'world',
 *                     turn?: boolean } ('world' = seat frame; `turn`: see
 *                     TURN); or null (default): it floats where let go
 *         heldScale   uniform factor on its scale while pulled and held (1);
 *                     back to 1 on a 'parent' dock, kept on a 'world' one
 *         enabled     boolean or () => boolean
 *         onHighlight (on, hand, how: 'near' | 'pull' | 'turn')
 *         onGrab      (hand, how: 'near' | 'pull' | 'turn')  (pull: arrival)
 *         onRelease   (hand, why: 'open' | 'calm' | 'hidden' | 'lost' |
 *                     'forced' | 'removed')
 *         onDock      ()   back on its dock
 *       grabbable: { id, object, state: 'idle' | 'held' | 'pull' | 'turn'
 *         | 'float' | 'dock', hand, zone }   (read only)
 *   hands.removeGrabbable(id), hands.getGrabbable(id)
 *   hands.setDock(id, dock)                 as `dock` above; a floating
 *                                           object then eases to it
 *   hands.home(id) -> boolean               puts a grabbable that no hand
 *                                           holds on its dock AT ONCE (no
 *                                           ease): only in a covered frame
 *   hands.addZone({ id, object?, position?, quaternion?, radius?,
 *       accepts?, halo?, enabled?, onHover?, onDrop? }) -> zone
 *         a SNAP ZONE: a carried grabbable let go within `radius` (0.09)
 *         of it eases into it. `object` (the zone follows it) or a fixed
 *         world `position`; `accepts`: ids or (grabbable) => boolean;
 *         onHover (on, grabbable, hand); onDrop (grabbable, hand)
 *   hands.removeZone(id)
 *   hands.addTouchable({ id, object, radius?, center?, debounceS?,
 *       enabled?, onTouch?, onLeave? }) -> touchable
 *         onTouch (hand, touchable), onLeave (hand, touchable)
 *   hands.removeTouchable(id)
 *   hands.squeeze(hand) -> { trigger, grip, max, tracked }
 *       the SAME object every call (read it, never keep or change it)
 *   hands.palm(hand, out) / hands.tip(hand, out) -> Vector3 | null
 *       world position of the palm point / the fingertip (last frame)
 *   hands.gripOf(hand) -> Object3D | null   the tracked hand's grip space
 *       (the glove's parent): for something drawn WITH the hand
 *   hands.showPinch(hand, v)   an ON-HAND DEMONSTRATION (T-013): the
 *       glove's index curls at least `v` (0..1) whatever the trigger reads,
 *       until set back to 0; nothing is pressed by it. Calm and a lost hand
 *       set it back to 0
 *   hands.setClaimed(hand, on)   a slice uses this FREE hand's buttons on
 *       the thing another hand holds (slice A: the other hand's finger at
 *       the artery): no ray, its trigger presses nothing, nothing lights or
 *       is taken. Calm, a lost hand and a grab clear it
 *   hands.holderOf(id) -> 'left' | 'right' | null
 *   hands.heldBy(hand) -> id | null
 *   hands.release(handOrId, why = 'forced') -> boolean
 *   hands.reach() -> { n, first, last, mean }
 *       where the student's palm was at each NEAR grab, relative to the
 *       head (metres: `front` of the eye plane along the flattened view
 *       direction, `side` to the right, `below` the eye); `first` also
 *       carries `hand`. n = 0 until the first near grab. The SAME object
 *   hands.comfortPoint(out?, sideM?) -> Vector3
 *       seat-frame point where this student's palm works: the measured
 *       mean, or the middle of the reach box before any grab
 *   hands.pulse(hand, strength = 0.5, ms = 40) -> boolean
 *   hands.heartbeat(hand, strength = 1) -> boolean
 *       hand: 'left' | 'right' | 'both'
 *   hands.setEnabled(on)       the whole layer off / on (a ride: UI-150);
 *                              off behaves like a calm state
 *   hands.update(delta)        once per frame after `updateCore` and before
 *                              the render; done for you when `core` (the
 *                              object `startCore` returns) is passed in
 *   hands.status() -> object   dev: hands, grabbables, zones, counts, log
 *   hands.setSelftest(result, key = 'layer'), hands.selftest(key = 'layer')
 *                              the audit rows' sources (`hands-layer`; a
 *                              slice stores its own under its key)
 *   hands.features             a plain bag: a slice built on the layer
 *                              registers itself here (`heart`:
 *                              src/core/hands-heart.js) for audits
 *   hands.stop()               gloves off, controller models back, registry
 *                              cleared
 *   events (`onEvent`): { type: 'highlight' | 'grab' | 'pull' | 'arrive' |
 *     'turn' | 'release' | 'dock' | 'drop' | 'zone' | 'touch' | 'leave',
 *     id, hand, how?, why?, zone?, on? }
 */
import * as THREE from 'three';

import { HAPTICS, haptic, pulse as hapticPulse } from './haptics.js';
import { getHandsLayer, setHandsLayer } from './xr.js';
import { DUB_OFFSET } from '../audio/engine.js';
import { EYE_Y } from './layout.js';
import { getSessionState } from './session-state.js';

export const HANDS = Object.freeze({
	/** Trigger / grip value that closes the hand, and that opens it again. */
	closeAt: 0.55,
	openAt: 0.35,
	/** Palm to grab-sphere surface: a candidate inside, kept until outside. */
	nearM: 0.05,
	nearOutM: 0.08,
	/** The lit candidate stays until another is nearer by this much (no
	 *  flicker between neighbours; the idea of UI-63's keep). */
	preferM: 0.01,
	preferDeg: 1.5,
	/** PULL: half-angle of the cone round the ray, in and out; range. */
	pullConeDeg: 9,
	pullConeOutDeg: 12,
	pullMinM: 0.1,
	pullMaxM: 4,
	/** A seated grabbable taken from beside the palm settles this fast. */
	seatS: 0.12,
	/** PULL: flight time; default `pull` only up to this radius; no pull
	 *  while the palm is this near the head (RC-15: nothing flies at the
	 *  face); gap between palm and object surface on arrival. */
	pullS: 0.4,
	pullMaxRadiusM: 0.12,
	pullHeadKeepM: 0.25,
	holdGapM: 0.02,
	/** Dock: wait after a release, then the ease; a zone snaps faster. */
	dockDelayS: 0.6,
	dockS: 0.4,
	snapS: 0.2,
	/** Zone: capture radius and how much further a lit zone stays lit. */
	zoneM: 0.09,
	zoneOut: 1.25,
	/** POKE: fingertip radius, leave margin, debounce. */
	tipRadiusM: 0.012,
	touchOutM: 0.015,
	touchDebounceS: 0.35,
	/** Heartbeat: lub -> dub, the HEARD beat's own offset (src/audio/mix.js,
	 *  0.32 s), so the second tick meets the second sound (SND-HAND-BEAT). */
	beatGapS: DUB_OFFSET,
	/** Highlight ring: gap round the grab sphere. */
	haloGapM: 0.015,
});

/**
 * The seated reach box of UI-70 (binding with `hands=1`, UI_RULES J.23): the
 * PALM works 0.25-0.40 m in front of the shoulder line, within 0.25 m of the
 * midline, 0.15-0.45 m below the eye; it must hold for the eye at E and at
 * E - 0.10 (a slumped student). `shoulderBackM`: the shoulder line lies
 * about 0.09 m behind the eye plane (review xr-2026-12-12, part 3.1).
 */
export const REACH_BOX = Object.freeze({
	shoulderBackM: 0.09,
	front: Object.freeze([0.25, 0.4]),
	halfWidthM: 0.25,
	below: Object.freeze([0.15, 0.45]),
	slouchM: 0.1,
});

const DEG = Math.PI / 180;

/** Seat-frame point: see the API notes above. */
export function reachPoint(frontM, sideM, belowM, out = new THREE.Vector3()) {
	return out.set(sideM, EYE_Y - belowM, REACH_BOX.shoulderBackM - frontM);
}

/** Set-up and audits only (allocates). `point` in the seat frame. */
export function reachCheck(point, slackM = 0) {
	const front = REACH_BOX.shoulderBackM - point.z;
	const side = point.x;
	const below = EYE_Y - point.y;
	const e = 1e-6 + slackM;
	const flat = front >= REACH_BOX.front[0] - e && front <= REACH_BOX.front[1] + e && Math.abs(side) <= REACH_BOX.halfWidthM + e;
	const inBelow = (b) => b >= REACH_BOX.below[0] - e && b <= REACH_BOX.below[1] + e;
	const atE = flat && inBelow(below);
	const slouched = flat && inBelow(below - REACH_BOX.slouchM);
	const r = (n) => Math.round(n * 1000) / 1000;
	return { ok: atE && slouched, atE, slouched, front: r(front), side: r(side), below: r(below) };
}

/**
 * A dock for LOOKING CLOSELY (R4 Q7, R14 Q4: nothing is studied for long
 * nearer than 0.5 m): a point `distM` from E, `elevDeg` below (negative) or
 * above the eye line, `yawDeg` to the right. With `turn` the object resting
 * there is turned in place instead of pulled.
 */
export function standDock(distM = 0.55, elevDeg = -12, yawDeg = 0, turn = true) {
	const e = elevDeg * DEG;
	const y = yawDeg * DEG;
	return {
		position: new THREE.Vector3(Math.sin(y) * Math.cos(e) * distM, EYE_Y + Math.sin(e) * distM, -Math.cos(y) * Math.cos(e) * distM),
		space: 'world',
		turn,
	};
}

// ── The stand-in glove ──────────────────────────────────────────────────

/** Grip space -> target-ray space of the Touch Plus controllers (column
 *  major; the values IWER ships, read from a Quest 3). Used only to point
 *  the stand-in glove along the ray and to put its fingertip in front of
 *  the controller. */
const TOUCH_PLUS_GRIP = {
	left: [0.9925, 0, -0.1219, 0, 0.0862, 0.7071, 0.7018, 0, 0.0862, -0.7071, 0.7018, 0, -0.004, -0.0159, 0.0496, 1],
	right: [0.9925, 0, 0.1219, 0, -0.0862, 0.7071, 0.7018, 0, -0.0862, -0.7071, 0.7018, 0, 0.004, -0.0159, 0.0496, 1],
};
/** Fingertip: this far in front of the controller's ray origin. */
const TIP_AHEAD_M = 0.045;
const GLOVE_COLOR = 0xe6e0d4;
const ACCENT = 0x5fcfe0;

/**
 * A plain stand-in until the art's glove lands (src/bio/hands-kit.js
 * `createGlove(side)`, the same shape): `group` goes on the grip space;
 * `palm` and `tip` are anchors whose WORLD positions the layer reads;
 * `setGrip(0..1)` curls the three fingers, `setPinch(0..1)` the index.
 * @param {'left' | 'right'} side
 */
export function createPlaceholderGlove(side) {
	const s = side === 'left' ? -1 : 1;
	const group = new THREE.Group();
	group.name = `Hand_${side === 'left' ? 'Left' : 'Right'}`;
	group.userData.placeholder = true;
	// `aim`: the ray's axes at the grip origin (forward -Z, up +Y).
	const toRay = new THREE.Matrix4().fromArray(TOUCH_PLUS_GRIP[side]);
	const fromRay = toRay.clone().invert();
	const aim = new THREE.Group();
	aim.quaternion.setFromRotationMatrix(fromRay);
	group.add(aim);
	const skin = new THREE.MeshLambertMaterial({ color: GLOVE_COLOR, fog: false });
	skin.name = 'Hand_PlaceholderMaterial';
	const dotMat = new THREE.MeshBasicMaterial({ color: ACCENT, fog: false, toneMapped: false });
	dotMat.name = 'Hand_TipMaterial';

	const palmMesh = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 10), skin);
	palmMesh.scale.set(1, 0.62, 1.15);
	palmMesh.name = `${group.name}_Palm`;
	aim.add(palmMesh);

	// The tip in `aim` coordinates: the ray origin seen from the grip origin, then ahead.
	const rayOrigin = new THREE.Vector3().setFromMatrixPosition(toRay).negate();
	const tipAt = new THREE.Vector3(rayOrigin.x, rayOrigin.y, rayOrigin.z - TIP_AHEAD_M);

	const indexPivot = new THREE.Group();
	indexPivot.position.set(tipAt.x, tipAt.y - 0.004, -0.038);
	const indexLen = Math.max(0.02, -tipAt.z - 0.038 - 0.0085);
	const indexGeo = new THREE.CapsuleGeometry(0.0085, indexLen - 0.0085, 3, 8);
	indexGeo.rotateX(Math.PI / 2);
	const index = new THREE.Mesh(indexGeo, skin);
	index.position.set(0, 0.004, -indexLen / 2);
	index.name = `${group.name}_Index`;
	indexPivot.add(index);
	const dot = new THREE.Mesh(new THREE.SphereGeometry(0.007, 10, 8), dotMat);
	dot.position.set(0, 0.004, -indexLen - 0.004);
	dot.name = `${group.name}_TipDot`;
	indexPivot.add(dot);
	aim.add(indexPivot);

	const fingersPivot = new THREE.Group();
	fingersPivot.position.set(0.03 * s, 0.004, -0.036);
	const fingers = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.018, 0.05), skin);
	fingers.position.set(0, 0, -0.025);
	fingers.name = `${group.name}_Fingers`;
	fingersPivot.add(fingers);
	aim.add(fingersPivot);

	const thumbGeo = new THREE.CapsuleGeometry(0.009, 0.026, 3, 8);
	thumbGeo.rotateX(Math.PI / 2);
	const thumb = new THREE.Mesh(thumbGeo, skin);
	thumb.position.set(-0.036 * s, 0.008, -0.014);
	thumb.rotation.y = 0.6 * s;
	thumb.name = `${group.name}_Thumb`;
	aim.add(thumb);

	const palm = new THREE.Object3D();
	palm.name = `${group.name}_PalmAnchor`;
	palm.position.set(0, 0, -0.02);
	aim.add(palm);
	const tip = new THREE.Object3D();
	tip.name = `${group.name}_TipAnchor`;
	tip.position.copy(tipAt);
	aim.add(tip);

	return {
		group,
		palm,
		tip,
		setGrip(v) {
			fingersPivot.rotation.x = -1.35 * Math.min(1, Math.max(0, v));
		},
		setPinch(v) {
			indexPivot.rotation.x = -0.9 * Math.min(1, Math.max(0, v));
		},
	};
}

// THE GLOVE, ONE LINE: the caller passes the art's glove,
//   startHands({ ..., createGlove })   // import { createGlove } from '../bio/hands-kit.js'
// (src/dev/scene-hands.js does). Without it the layer draws this stand-in, so
// this file needs no art module and stays small.
const defaultGlove = createPlaceholderGlove;

// ── Scratch (module level: no allocation per frame) ─────────────────────

const _m = new THREE.Matrix4();
const _inv = new THREE.Matrix4();
const _v = new THREE.Vector3();
const _w = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _q3 = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _head = new THREE.Vector3();
const _headQ = new THREE.Quaternion();
const SIDES = ['left', 'right'];

const smooth = (t) => t * t * (3 - 2 * t);
const isOn = (e) => (e === undefined ? true : typeof e === 'function' ? !!e() : !!e);
function safeCall(fn, a, b, c) {
	if (!fn) return;
	try {
		fn(a, b, c);
	} catch (err) {
		console.error('[PAGE_ERROR] hands layer callback failed:', err);
	}
}

/**
 * @param {{ renderer: object, scene: object, camera: object,
 *   interactions?: object | null, core?: { addUpdater: Function } | null,
 *   createGlove?: (side: string) => object, onEvent?: ((e: object) => void) | null }} o
 */
export function startHands({ renderer, scene, camera, interactions = null, core = null, createGlove = defaultGlove, onEvent = null }) {
	const running = getHandsLayer();
	if (running) return running;

	const grabbables = [];
	const touchables = [];
	const zones = [];
	const log = [];
	const counts = { highlights: 0, grabs: 0, pulls: 0, arrivals: 0, turns: 0, releases: 0, docks: 0, drops: 0, touches: 0, pulses: 0, beats: 0 };
	const reach = {
		n: 0,
		first: { hand: null, front: 0, side: 0, below: 0 },
		last: { front: 0, side: 0, below: 0 },
		mean: { front: 0, side: 0, below: 0 },
	};
	let clock = 0;
	let enabled = true;
	let lastFrame = -1;
	const selftests = {};
	const features = {};
	let stopped = false;

	function emit(type, id, hand, extra) {
		const e = { type, id, hand, ...(extra || {}) };
		log.push({ t: Math.round(clock * 100) / 100, ...e });
		if (log.length > 60) log.shift();
		safeCall(onEvent, e);
	}

	// ── Hands ────────────────────────────────────────────────────────────
	function makeHand(side) {
		// (`transparent`: the program the hint's ring and ghost hand use too,
		// src/core/hands-hint.js; drawn at full opacity.)
		const halo = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 48), new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, fog: false, toneMapped: false }));
		halo.name = `Hand_Halo_${side === 'left' ? 'Left' : 'Right'}`;
		halo.visible = false;
		halo.frustumCulled = false;
		scene.add(halo);
		// Parked hidden in the scene graph until its controller connects, so
		// the warm-up compiles it before the session (PERF_BUDGET E.3).
		const glove = createGlove(side);
		glove.group.visible = false;
		scene.add(glove.group);
		return {
			side,
			glove,
			grip: null,
			ray: null,
			tracked: false,
			sq: { trigger: 0, grip: 0, max: 0, tracked: false },
			closedT: false,
			closedG: false,
			edge: false,
			edgeBy: 'trigger',
			candidateHow: null,
			/** The button that took what the hand holds, pulls or turns. */
			by: null,
			/** Sticky hold: the taking button has been let go once. */
			armed: false,
			/** The demonstrated index curl (`showPinch`) and the claim (`setClaimed`). */
			pinchShown: 0,
			claimed: false,
			palm: new THREE.Vector3(),
			tip: new THREE.Vector3(),
			origin: new THREE.Vector3(),
			dir: new THREE.Vector3(0, 0, -1),
			/** Inverse of the grip's world rotation when a TURN began. */
			q0: new THREE.Quaternion(),
			held: null,
			pulling: null,
			turning: null,
			lit: null,
			litHow: null,
			zone: null,
			halo,
			dubAt: 0,
			dubK: 1,
			hidden: [],
		};
	}
	const hands = { left: makeHand('left'), right: makeHand('right') };

	/** The controller slot whose input source has this handedness, or -1. */
	function slotOf(side) {
		for (let i = 0; i < 2; i++) {
			const grip = renderer.xr.getControllerGrip(i);
			const src = grip.userData.xrInputSource;
			if (src && src.handedness === side && !src.hand && src.gamepad && grip.visible) return i;
		}
		return -1;
	}

	function attach(h, grip, ray) {
		detach(h);
		h.grip = grip;
		h.ray = ray;
		grip.add(h.glove.group);
		h.glove.group.visible = true;
		// The drawn hand replaces the controller model while the layer runs.
		for (let i = 0; i < grip.children.length; i++) {
			const c = grip.children[i];
			if (c !== h.glove.group && c.motionController !== undefined && c.visible) {
				c.visible = false;
				h.hidden.push(c);
			}
		}
	}
	function detach(h) {
		h.glove.group.visible = false;
		scene.add(h.glove.group);
		for (let i = 0; i < h.hidden.length; i++) h.hidden[i].visible = true;
		h.hidden.length = 0;
		if (interactions && h.ray) interactions.setPointerSuppressed(h.ray, false);
		h.grip = null;
		h.ray = null;
	}

	function readHand(h, presenting) {
		const i = presenting ? slotOf(h.side) : -1;
		if (i < 0) {
			if (h.tracked) {
				h.tracked = false;
				h.sq.tracked = false;
				h.sq.trigger = h.sq.grip = h.sq.max = 0;
				h.closedT = h.closedG = h.edge = false;
			}
			return;
		}
		const grip = renderer.xr.getControllerGrip(i);
		const ray = renderer.xr.getController(i);
		if (h.grip !== grip) attach(h, grip, ray);
		h.tracked = true;
		const buttons = grip.userData.xrInputSource.gamepad.buttons;
		const t = buttons[0] ? buttons[0].value || 0 : 0;
		const g = buttons[1] ? buttons[1].value || 0 : 0;
		h.sq.trigger = t;
		h.sq.grip = g;
		h.sq.max = t > g ? t : g;
		h.sq.tracked = true;
		const wasT = h.closedT;
		const wasG = h.closedG;
		h.closedT = wasT ? t > HANDS.openAt : t >= HANDS.closeAt;
		h.closedG = wasG ? g > HANDS.openAt : g >= HANDS.closeAt;
		h.edge = (h.closedT && !wasT) || (h.closedG && !wasG);
		h.edgeBy = h.closedG && !wasG ? 'grip' : 'trigger';
		h.glove.setGrip(h.held || h.pulling ? 1 : g);
		h.glove.setPinch(t > h.pinchShown ? t : h.pinchShown);
		grip.updateWorldMatrix(true, false);
		ray.updateWorldMatrix(true, false);
		h.glove.palm.getWorldPosition(h.palm);
		h.glove.tip.getWorldPosition(h.tip);
		h.origin.setFromMatrixPosition(ray.matrixWorld);
		ray.getWorldQuaternion(_q);
		h.dir.set(0, 0, -1).applyQuaternion(_q);
	}

	// ── Grabbables ───────────────────────────────────────────────────────
	function dockOf(spec, object) {
		if (!spec) return null;
		if (spec === true) return { position: object.position.clone(), quaternion: object.quaternion.clone(), space: 'parent', turn: false };
		return {
			position: spec.position.clone(),
			quaternion: spec.quaternion ? spec.quaternion.clone() : null,
			space: spec.space === 'world' ? 'world' : 'parent',
			turn: !!spec.turn,
		};
	}

	function addGrabbable(spec) {
		if (!spec || !spec.id || !spec.object) throw new Error('hands: a grabbable needs an id and an object');
		if (grabbables.some((g) => g.id === spec.id)) throw new Error(`hands: grabbable ${spec.id} exists`);
		const radius = spec.radius > 0 ? spec.radius : 0.06;
		const g = {
			id: spec.id,
			object: spec.object,
			radius,
			center: spec.center ? spec.center.clone() : new THREE.Vector3(),
			pull: spec.pull === undefined ? radius <= HANDS.pullMaxRadiusM : !!spec.pull,
			/** false, or which press lets go: 'any' | 'grip' | 'trigger'. */
			sticky: spec.sticky === 'grip' || spec.sticky === 'trigger' || spec.sticky === 'keep' ? spec.sticky : spec.sticky ? 'any' : false,
			/** The seat anchor's place and attitude in the object's own frame. */
			seat: null,
			seatPos: new THREE.Vector3(),
			seatQuat: new THREE.Quaternion(),
			flyS: HANDS.pullS,
			flyHow: 'pull',
			dock: dockOf(spec.dock, spec.object),
			dockDelayS: spec.dockDelayS >= 0 ? spec.dockDelayS : HANDS.dockDelayS,
			heldScale: spec.heldScale > 0 ? spec.heldScale : 1,
			halo: spec.halo !== false,
			enabled: spec.enabled,
			onHighlight: spec.onHighlight || null,
			onGrab: spec.onGrab || null,
			onRelease: spec.onRelease || null,
			onDock: spec.onDock || null,
			state: 'idle',
			hand: null,
			/** The zone it rests in, and whether it rests on its dock. */
			zone: null,
			atDock: spec.dock === true,
			lit: 0,
			t: 0,
			dockAt: Infinity,
			/** The ease in progress (state 'dock'): target, seconds, a zone or null. */
			easeTo: null,
			easeS: HANDS.dockS,
			easeZone: null,
			easeHand: null,
			/** Scale factor in force (1 .. heldScale) and where an ease started. */
			k: 1,
			k0: 1,
			k1: 1,
			homeScale: spec.object.scale.clone(),
			offset: new THREE.Matrix4(),
			fromPos: new THREE.Vector3(),
			fromQuat: new THREE.Quaternion(),
			point: new THREE.Vector3(),
		};
		if (spec.seat) {
			spec.object.updateWorldMatrix(true, true);
			g.seat = spec.seat;
			spec.object.worldToLocal(spec.seat.getWorldPosition(g.seatPos));
			spec.object.getWorldQuaternion(_q);
			spec.seat.getWorldQuaternion(g.seatQuat).premultiply(_q.invert());
		}
		grabbables.push(g);
		return g;
	}

	const findGrabbable = (id) => {
		for (let i = 0; i < grabbables.length; i++) if (grabbables[i].id === id) return grabbables[i];
		return null;
	};

	function removeGrabbable(id) {
		const g = findGrabbable(id);
		if (!g) return false;
		if (g.hand) letGo(hands[g.hand], 'removed');
		for (const side of SIDES) if (hands[side].lit === g) light(hands[side], null, null);
		if (g.zone) g.zone.holds = null;
		grabbables.splice(grabbables.indexOf(g), 1);
		return true;
	}

	function setScale(g, k) {
		g.k = k;
		g.object.scale.copy(g.homeScale).multiplyScalar(k);
	}

	/** World pose -> the object's own position (and quaternion, if given). */
	function placeWorld(g, pos, quat) {
		const parent = g.object.parent;
		if (parent) {
			parent.updateWorldMatrix(true, false);
			g.object.position.copy(pos);
			parent.worldToLocal(g.object.position);
			if (quat) {
				parent.getWorldQuaternion(_q2);
				g.object.quaternion.copy(_q2.invert().multiply(quat));
			}
		} else {
			g.object.position.copy(pos);
			if (quat) g.object.quaternion.copy(quat);
		}
	}

	function grabPoint(g) {
		g.object.updateWorldMatrix(true, false);
		return g.point.copy(g.center).applyMatrix4(g.object.matrixWorld);
	}

	function light(h, g, how) {
		if (h.lit === g) {
			h.litHow = how;
			return;
		}
		const prev = h.lit;
		if (prev) {
			prev.lit = Math.max(0, prev.lit - 1);
			if (prev.lit === 0) safeCall(prev.onHighlight, false, h.side, h.litHow);
		}
		h.lit = g;
		h.litHow = how;
		if (g) {
			g.lit++;
			counts.highlights++;
			if (g.lit === 1) safeCall(g.onHighlight, true, h.side, how);
			if (h.grip) haptic('near', h.grip);
			emit('highlight', g.id, h.side, { how });
		}
	}

	function setZone(h, z) {
		if (h.zone === z) return;
		const g = h.held;
		if (h.zone) {
			safeCall(h.zone.onHover, false, g, h.side);
			emit('zone', g ? g.id : null, h.side, { zone: h.zone.id, on: false });
		}
		h.zone = z;
		if (z) {
			safeCall(z.onHover, true, g, h.side);
			emit('zone', g ? g.id : null, h.side, { zone: z.id, on: true });
		}
	}

	/** Leaves whatever it rested in or on: a hand has it now. */
	function lift(g) {
		if (g.zone) {
			g.zone.holds = null;
			g.zone = null;
		}
		g.atDock = false;
		g.dockAt = Infinity;
		g.easeTo = null;
		// Taken again during the snap into a zone: the zone is free again.
		if (g.easeZone && g.easeZone.holds === g.id) g.easeZone.holds = null;
		g.easeZone = null;
	}

	/** The student's reach: the palm against the head at a NEAR grab. */
	function noteReach(h) {
		_dir.set(0, 0, -1).applyQuaternion(_headQ);
		_dir.y = 0;
		if (_dir.lengthSq() < 1e-6) _dir.set(0, 0, -1);
		_dir.normalize();
		_v.copy(h.palm).sub(_head);
		const front = _v.dot(_dir);
		const side = -_v.x * _dir.z + _v.z * _dir.x;
		const below = -_v.y;
		reach.n++;
		reach.last.front = front;
		reach.last.side = side;
		reach.last.below = below;
		if (reach.n === 1) {
			reach.first.hand = h.side;
			reach.first.front = front;
			reach.first.side = side;
			reach.first.below = below;
		}
		reach.mean.front += (front - reach.mean.front) / reach.n;
		reach.mean.side += (side - reach.mean.side) / reach.n;
		reach.mean.below += (below - reach.mean.below) / reach.n;
	}

	function take(h, g, how) {
		h.claimed = false;
		lift(g);
		g.object.updateWorldMatrix(true, false);
		g.offset.copy(h.grip.matrixWorld).invert().multiply(g.object.matrixWorld);
		g.state = 'held';
		g.hand = h.side;
		h.held = g;
		h.pulling = null;
		h.armed = false;
		counts.grabs++;
		if (h.grip) haptic('grab', h.grip);
		safeCall(g.onGrab, h.side, how);
		emit('grab', g.id, h.side, { how });
	}

	/** It flies to the hand: a PULL, or the short settling of a seated
	 *  grabbable taken from beside the palm (`how` 'near'). */
	function startPull(h, g, seconds = HANDS.pullS, how = 'pull') {
		lift(g);
		g.object.updateWorldMatrix(true, false);
		g.fromPos.setFromMatrixPosition(g.object.matrixWorld);
		g.object.getWorldQuaternion(g.fromQuat);
		g.state = 'pull';
		g.hand = h.side;
		g.t = 0;
		g.k0 = g.k;
		g.flyS = seconds;
		g.flyHow = how;
		h.pulling = g;
		h.by = h.edgeBy;
		if (how === 'pull') {
			counts.pulls++;
			emit('pull', g.id, h.side);
		}
	}

	function startTurn(h, g) {
		g.object.getWorldQuaternion(g.fromQuat);
		h.grip.getWorldQuaternion(h.q0).invert();
		g.state = 'turn';
		g.hand = h.side;
		h.turning = g;
		h.by = h.edgeBy;
		counts.turns++;
		if (h.grip) haptic('grab', h.grip);
		safeCall(g.onGrab, h.side, 'turn');
		emit('turn', g.id, h.side);
	}

	function stepTurn(h) {
		const g = h.turning;
		// The hand's rotation since the press, applied to the object in place.
		h.grip.getWorldQuaternion(_q).multiply(h.q0).multiply(g.fromQuat);
		const parent = g.object.parent;
		if (parent) {
			parent.getWorldQuaternion(_q2);
			g.object.quaternion.copy(_q2.invert().multiply(_q));
		} else g.object.quaternion.copy(_q);
	}

	function ease(g, target, seconds, zone, hand) {
		g.state = 'dock';
		g.t = 0;
		g.k0 = g.k;
		// Home (a 'parent' dock) restores the size; a stand or a zone keeps it.
		g.k1 = !zone && target.space === 'parent' ? 1 : g.k;
		g.dockAt = Infinity;
		g.easeTo = target;
		g.easeS = seconds;
		g.easeZone = zone;
		g.easeHand = hand;
		g.fromPos.copy(g.object.position);
		g.fromQuat.copy(g.object.quaternion);
	}

	/** The hand lets go of what it holds, pulls or turns. */
	function letGo(h, why) {
		if (h.turning) {
			const t = h.turning;
			h.turning = null;
			h.by = null;
			t.state = 'idle';
			t.hand = null;
			counts.releases++;
			safeCall(t.onRelease, h.side, why);
			emit('release', t.id, h.side, { why, how: 'turn' });
			return true;
		}
		const g = h.held || h.pulling;
		if (!g) return false;
		const zone = h.held && (why === 'open' || why === 'forced') ? h.zone : null;
		setZone(h, null);
		h.held = null;
		h.pulling = null;
		h.by = null;
		h.armed = false;
		g.state = 'float';
		g.hand = null;
		counts.releases++;
		safeCall(g.onRelease, h.side, why);
		emit('release', g.id, h.side, { why });
		if (zone && !zone.holds) {
			zone.holds = g.id;
			ease(g, zone, HANDS.snapS, zone, h.side);
		} else {
			// It does not dock while the lesson is paused: it stays where it is.
			g.dockAt = g.dock && why !== 'calm' && why !== 'hidden' ? clock + g.dockDelayS : Infinity;
		}
		return true;
	}

	function follow(h) {
		const g = h.held;
		_m.multiplyMatrices(h.grip.matrixWorld, g.offset);
		const parent = g.object.parent;
		if (parent) {
			parent.updateWorldMatrix(true, false);
			_m.premultiply(_inv.copy(parent.matrixWorld).invert());
		}
		_m.decompose(g.object.position, g.object.quaternion, _scale);
	}

	function stepPull(h, dt) {
		const g = h.pulling;
		g.t = Math.min(1, g.t + dt / g.flyS);
		const k = smooth(g.t);
		setScale(g, g.k0 + (g.heldScale - g.k0) * k);
		if (g.seat) {
			// Onto the palm: the seat anchor on the glove's palm anchor.
			h.glove.palm.getWorldQuaternion(_q);
			_q.multiply(_q2.copy(g.seatQuat).invert());
			g.object.getWorldScale(_scale);
			_w.copy(g.seatPos).multiply(_scale).applyQuaternion(_q).negate().add(h.palm);
			_v.copy(g.fromPos).lerp(_w, k);
			_q3.copy(g.fromQuat).slerp(_q, k);
			placeWorld(g, _v, _q3);
		} else {
			// To the hand: a point in front of the palm, towards the fingertip.
			_dir.copy(h.tip).sub(h.palm);
			const len = _dir.length();
			if (len > 1e-6) _dir.multiplyScalar(1 / len);
			else _dir.copy(h.dir);
			_w.copy(h.palm).addScaledVector(_dir, g.radius * g.k + HANDS.holdGapM);
			// The object's origin goes where its grab point must land.
			g.object.updateWorldMatrix(true, false);
			_v.setFromMatrixPosition(g.object.matrixWorld).sub(grabPoint(g));
			_w.add(_v);
			_v.copy(g.fromPos).lerp(_w, k);
			placeWorld(g, _v, g.fromQuat);
		}
		if (g.t >= 1) {
			if (g.flyHow === 'pull') {
				counts.arrivals++;
				emit('arrive', g.id, h.side);
			}
			const stillClosed = h.by === 'grip' ? h.closedG : h.closedT;
			h.pulling = null;
			if (stillClosed || g.sticky) take(h, g, g.flyHow);
			else {
				h.held = g; // let go at the hand: one path for the release
				letGo(h, 'open');
			}
		}
	}

	function stepEase(g, dt) {
		const to = g.easeTo;
		g.t = Math.min(1, g.t + dt / g.easeS);
		const k = smooth(g.t);
		const parent = g.object.parent;
		// The target in the object's parent frame (a zone and a 'world' dock are world poses).
		const world = !!g.easeZone || to.space === 'world';
		_w.copy(g.easeZone ? to.point : to.position);
		if (world && parent) {
			parent.updateWorldMatrix(true, false);
			parent.worldToLocal(_w);
		}
		g.object.position.copy(g.fromPos).lerp(_w, k);
		if (to.quaternion) {
			_q.copy(to.quaternion);
			if (world && parent) {
				parent.getWorldQuaternion(_q2);
				_q.premultiply(_q2.invert());
			}
			g.object.quaternion.copy(g.fromQuat).slerp(_q, k);
		}
		setScale(g, g.k0 + (g.k1 - g.k0) * k);
		if (g.t < 1) return;
		g.state = 'idle';
		const zone = g.easeZone;
		const hand = g.easeHand;
		g.easeTo = null;
		g.easeZone = null;
		g.easeHand = null;
		if (zone) {
			g.zone = zone;
			counts.drops++;
			safeCall(zone.onDrop, g, hand);
			emit('drop', g.id, hand, { zone: zone.id });
		} else {
			g.atDock = true;
			counts.docks++;
			safeCall(g.onDock);
			emit('dock', g.id, null);
		}
	}

	/** Nearest grabbable beside the palm, else the one the ray points at. */
	function findCandidate(h, allowFar) {
		let best = null;
		let bestD = Infinity;
		let how = null;
		for (let i = 0; i < grabbables.length; i++) {
			const g = grabbables[i];
			if (g.state === 'held' || g.state === 'pull' || g.state === 'turn' || !isOn(g.enabled)) continue;
			const mine = h.lit === g && h.litHow === 'near';
			const d = _v.copy(g.point).sub(h.palm).length() - g.radius * g.k;
			// The lit one stays the candidate until another is clearly nearer.
			if (d <= (mine ? HANDS.nearOutM : HANDS.nearM) && d - (mine ? HANDS.preferM : 0) < bestD) {
				best = g;
				bestD = d - (mine ? HANDS.preferM : 0);
				how = 'near';
			}
		}
		if (best || !allowFar) {
			h.candidateHow = how;
			return best;
		}
		let bestA = Infinity;
		for (let i = 0; i < grabbables.length; i++) {
			const g = grabbables[i];
			if (g.state === 'held' || g.state === 'pull' || g.state === 'turn' || !isOn(g.enabled)) continue;
			// Resting on a stand it is turned in place; anywhere else it may be pulled.
			const turn = g.atDock && g.state === 'idle' && !!g.dock && g.dock.turn;
			if (!turn && !g.pull) continue;
			_v.copy(g.point).sub(h.origin);
			const dist = _v.length();
			if (dist < HANDS.pullMinM || dist > HANDS.pullMaxM) continue;
			const c = _v.dot(h.dir) / dist;
			if (c <= 0) continue;
			const mine = h.lit === g && h.litHow !== 'near';
			// The cone opens by the object's own angular radius.
			const a = Math.acos(Math.min(1, c)) - Math.atan2(g.radius * g.k, dist);
			const cone = (mine ? HANDS.pullConeOutDeg : HANDS.pullConeDeg) * DEG;
			if (a <= cone && a - (mine ? HANDS.preferDeg * DEG : 0) < bestA) {
				best = g;
				bestA = a - (mine ? HANDS.preferDeg * DEG : 0);
				how = turn ? 'turn' : 'pull';
			}
		}
		h.candidateHow = how;
		return best;
	}

	// ── Zones ────────────────────────────────────────────────────────────
	function addZone(spec) {
		if (!spec || !spec.id || (!spec.object && !spec.position)) throw new Error('hands: a zone needs an id and an object or a position');
		if (zones.some((z) => z.id === spec.id)) throw new Error(`hands: zone ${spec.id} exists`);
		const z = {
			id: spec.id,
			object: spec.object || null,
			quaternion: spec.quaternion ? spec.quaternion.clone() : null,
			radius: spec.radius > 0 ? spec.radius : HANDS.zoneM,
			accepts: spec.accepts || null,
			halo: spec.halo !== false,
			enabled: spec.enabled,
			onHover: spec.onHover || null,
			onDrop: spec.onDrop || null,
			/** The id of the grabbable that rests in it (one at a time). */
			holds: null,
			point: spec.position ? spec.position.clone() : new THREE.Vector3(),
		};
		zones.push(z);
		return z;
	}
	function removeZone(id) {
		const i = zones.findIndex((z) => z.id === id);
		if (i < 0) return false;
		const z = zones[i];
		for (const side of SIDES) if (hands[side].zone === z) setZone(hands[side], null);
		for (let k = 0; k < grabbables.length; k++) {
			const g = grabbables[k];
			if (g.zone === z) g.zone = null;
			if (g.easeZone === z) {
				g.easeZone = null;
				g.easeTo = null;
				g.state = 'float';
			}
		}
		zones.splice(i, 1);
		return true;
	}
	const accepts = (z, g) => (!z.accepts ? true : typeof z.accepts === 'function' ? !!z.accepts(g) : z.accepts.indexOf(g.id) >= 0);

	/** The zone the carried object would snap into, or null. */
	function zoneUnder(h) {
		const g = h.held;
		let best = null;
		let bestD = Infinity;
		for (let i = 0; i < zones.length; i++) {
			const z = zones[i];
			if (z.holds || !isOn(z.enabled) || !accepts(z, g)) continue;
			const d = z.point.distanceTo(g.point);
			if (d <= z.radius * (h.zone === z ? HANDS.zoneOut : 1) && d < bestD) {
				best = z;
				bestD = d;
			}
		}
		return best;
	}

	// ── Touchables ───────────────────────────────────────────────────────
	function addTouchable(spec) {
		if (!spec || !spec.id || !spec.object) throw new Error('hands: a touchable needs an id and an object');
		if (touchables.some((t) => t.id === spec.id)) throw new Error(`hands: touchable ${spec.id} exists`);
		const t = {
			id: spec.id,
			object: spec.object,
			radius: spec.radius > 0 ? spec.radius : 0.03,
			center: spec.center ? spec.center.clone() : new THREE.Vector3(),
			debounceS: spec.debounceS >= 0 ? spec.debounceS : HANDS.touchDebounceS,
			enabled: spec.enabled,
			onTouch: spec.onTouch || null,
			onLeave: spec.onLeave || null,
			inside: { left: false, right: false },
			lastAt: -Infinity,
			count: 0,
			point: new THREE.Vector3(),
		};
		touchables.push(t);
		return t;
	}
	function removeTouchable(id) {
		const i = touchables.findIndex((t) => t.id === id);
		if (i < 0) return false;
		touchables.splice(i, 1);
		return true;
	}

	function stepTouch(h, live) {
		// A poke needs a straight index: an open trigger and an empty hand.
		// Where the fingertip IS is followed all the time, so a finger that
		// was already inside (curled, or through a pause) fires nothing when
		// it may poke again: only ENTERING fires.
		const can = live && !h.closedT && !h.held && !h.pulling && !h.turning;
		for (let i = 0; i < touchables.length; i++) {
			const t = touchables[i];
			const was = t.inside[h.side];
			if (!h.tracked || !isOn(t.enabled)) {
				t.inside[h.side] = false;
				continue;
			}
			t.object.updateWorldMatrix(true, false);
			const d = t.point.copy(t.center).applyMatrix4(t.object.matrixWorld).distanceTo(h.tip);
			const reachM = t.radius + HANDS.tipRadiusM;
			const inside = was ? d <= reachM + HANDS.touchOutM : d <= reachM;
			t.inside[h.side] = inside;
			if (inside && !was && can && clock - t.lastAt >= t.debounceS) {
				t.lastAt = clock;
				t.count++;
				counts.touches++;
				if (h.grip) haptic('touch', h.grip);
				safeCall(t.onTouch, h.side, t);
				emit('touch', t.id, h.side);
			} else if (!inside && was && can) {
				safeCall(t.onLeave, h.side, t);
				emit('leave', t.id, h.side);
			}
		}
	}

	// ── Per frame ────────────────────────────────────────────────────────
	function suppress(h, mode) {
		if (interactions && h.ray) interactions.setPointerSuppressed(h.ray, mode);
	}

	/** One ring per hand: round its candidate, or round the zone under what it carries. */
	function drawHalo(h) {
		const g = h.lit;
		const z = h.held ? h.zone : null;
		if (z && z.halo) {
			h.halo.visible = true;
			h.halo.position.copy(z.point);
			h.halo.quaternion.copy(_headQ);
			h.halo.scale.setScalar(z.radius);
		} else if (g && g.halo) {
			h.halo.visible = true;
			h.halo.position.copy(g.point);
			h.halo.quaternion.copy(_headQ);
			h.halo.scale.setScalar(g.radius * g.k + HANDS.haloGapM);
		} else h.halo.visible = false;
	}

	function update(delta) {
		if (stopped) return;
		const frame = renderer.info.render.frame;
		if (frame === lastFrame) return;
		lastFrame = frame;
		const dt = Math.min(Math.max(delta || 0, 0), 1 / 30);
		clock += dt;
		const presenting = renderer.xr.isPresenting;
		const state = getSessionState();
		const live = enabled && !state.calm && (state.visibility === 'visible' || !presenting);
		const why = state.calm || !enabled ? 'calm' : 'hidden';
		const cam = presenting ? renderer.xr.getCamera() : camera;
		cam.getWorldPosition(_head);
		cam.getWorldQuaternion(_headQ);

		for (let s = 0; s < 2; s++) readHand(hands[SIDES[s]], presenting);
		for (let i = 0; i < grabbables.length; i++) grabPoint(grabbables[i]);
		for (let i = 0; i < zones.length; i++) {
			const z = zones[i];
			if (z.object) {
				z.object.updateWorldMatrix(true, false);
				z.point.setFromMatrixPosition(z.object.matrixWorld);
			}
		}

		for (let s = 0; s < 2; s++) {
			const h = hands[SIDES[s]];
			// The second half of a heartbeat.
			if (h.dubAt && clock >= h.dubAt) {
				h.dubAt = 0;
				if (live && h.tracked && hapticPulse(h.grip, HAPTICS.dub.strength * h.dubK, HAPTICS.dub.ms, 'dub')) counts.pulses++;
			}
			if (!live || !h.tracked) {
				if (h.held || h.pulling || h.turning) letGo(h, !h.tracked ? 'lost' : why);
				h.claimed = false;
				if (h.pinchShown) {
					h.pinchShown = 0;
					h.glove.setPinch(h.sq.trigger);
				}
				light(h, null, null);
				suppress(h, false);
				stepTouch(h, false);
				drawHalo(h);
				continue;
			}
			if (h.held) {
				const g = h.held;
				const closed = h.by === 'grip' ? h.closedG : h.closedT;
				if (g.sticky) {
					// Stays in the hand when the button opens; the NEXT press lets go.
					if (!h.armed) h.armed = !h.closedT && !h.closedG;
					else if (h.edge && (g.sticky === 'any' || g.sticky === h.edgeBy)) {
						letGo(h, 'open');
						h.edge = false; // this press lets go; it must not take again
					}
				} else if (!closed) letGo(h, 'open');
				if (h.held) {
					follow(h);
					grabPoint(g);
					setZone(h, zoneUnder(h));
				}
			} else if (h.pulling) stepPull(h, dt);
			else if (h.turning) {
				const closed = h.by === 'grip' ? h.closedG : h.closedT;
				if (closed) stepTurn(h);
				else letGo(h, 'open');
			}

			if (h.held || h.pulling || h.turning || h.claimed) {
				// (A claimed free hand works on what another hand holds: no ray, nothing lit or taken.)
				light(h, null, null);
				suppress(h, true);
			} else {
				const busy = !!interactions && interactions.isPointerBusy(h.ray);
				const p = interactions ? interactions.getPointer(h.ray) : null;
				const onUi = !!p && !!(p.hover || p.hoverPanelId);
				const nearHead = h.palm.distanceTo(_head) < HANDS.pullHeadKeepM;
				const cand = busy ? null : findCandidate(h, !onUi);
				let how = cand ? h.candidateHow : null;
				// Nothing flies to a hand that is at the face (RC-15).
				const blocked = how === 'pull' && nearHead;
				light(h, blocked ? null : cand, blocked ? null : how);
				if (blocked) how = null;
				if (cand && how && h.edge) {
					if (how === 'near') {
						noteReach(h);
						if (cand.seat) startPull(h, cand, HANDS.seatS, 'near');
						else {
							h.by = h.edgeBy;
							take(h, cand, 'near');
						}
					} else if (how === 'turn') startTurn(h, cand);
					else startPull(h, cand);
					light(h, null, null);
					suppress(h, true);
				} else suppress(h, cand && how ? (how === 'near' ? true : 'trigger') : false);
			}
			stepTouch(h, true);
			drawHalo(h);
		}

		// Released objects: wait, then ease to their dock; eases wait while paused.
		if (live)
			for (let i = 0; i < grabbables.length; i++) {
				const g = grabbables[i];
				if (g.state === 'float' && g.dock && clock >= g.dockAt) ease(g, g.dock, HANDS.dockS, null, null);
				if (g.state === 'dock') stepEase(g, dt);
			}
	}

	if (core && typeof core.addUpdater === 'function') core.addUpdater(update);

	// ── Haptics ──────────────────────────────────────────────────────────
	const paused = () => {
		const s = getSessionState();
		return !enabled || s.calm || (renderer.xr.isPresenting && s.visibility !== 'visible');
	};
	function pulseHand(hand, strength = 0.5, ms = 40) {
		if (hand === 'both') {
			const a = pulseHand('left', strength, ms);
			const b = pulseHand('right', strength, ms);
			return a || b;
		}
		const h = hands[hand];
		if (!h || !h.tracked || paused()) return false;
		const sent = hapticPulse(h.grip, strength, ms, 'hands');
		if (sent) counts.pulses++;
		return sent;
	}
	function heartbeat(hand, strength = 1) {
		if (hand === 'both') {
			const a = heartbeat('left', strength);
			const b = heartbeat('right', strength);
			return a || b;
		}
		const h = hands[hand];
		if (!h || !h.tracked || paused()) return false;
		const k = Math.min(1, Math.max(0, strength));
		const sent = hapticPulse(h.grip, HAPTICS.lub.strength * k, HAPTICS.lub.ms, 'lub');
		if (sent) {
			counts.pulses++;
			counts.beats++;
			h.dubAt = clock + HANDS.beatGapS;
			h.dubK = k;
		}
		return sent;
	}

	const r3 = (n) => Math.round(n * 1000) / 1000;
	const layer = {
		addGrabbable,
		removeGrabbable,
		getGrabbable: findGrabbable,
		setDock(id, dock) {
			const g = findGrabbable(id);
			if (!g) return false;
			g.dock = dockOf(dock, g.object);
			g.atDock = false;
			// A floating or resting object goes to its new dock now; a carried
			// one when it is next let go; one in a zone stays there.
			if (g.dock && (g.state === 'float' || (g.state === 'idle' && !g.zone))) {
				g.state = 'float';
				g.dockAt = clock;
			} else g.dockAt = Infinity;
			return true;
		},
		home(id) {
			const g = findGrabbable(id);
			if (!g || !g.dock || g.hand) return false;
			lift(g);
			const parent = g.object.parent;
			const world = g.dock.space === 'world';
			_w.copy(g.dock.position);
			if (world && parent) {
				parent.updateWorldMatrix(true, false);
				parent.worldToLocal(_w);
			}
			g.object.position.copy(_w);
			if (g.dock.quaternion) {
				_q.copy(g.dock.quaternion);
				if (world && parent) {
					parent.getWorldQuaternion(_q2);
					_q.premultiply(_q2.invert());
				}
				g.object.quaternion.copy(_q);
			}
			if (!world) setScale(g, 1);
			g.state = 'idle';
			g.atDock = true;
			return true;
		},
		features,
		addZone,
		removeZone,
		addTouchable,
		removeTouchable,
		squeeze(hand) {
			return hands[hand] ? hands[hand].sq : null;
		},
		palm(hand, out) {
			const h = hands[hand];
			return h && h.tracked ? out.copy(h.palm) : null;
		},
		tip(hand, out) {
			const h = hands[hand];
			return h && h.tracked ? out.copy(h.tip) : null;
		},
		gripOf(hand) {
			const h = hands[hand];
			return h && h.tracked ? h.grip : null;
		},
		showPinch(hand, v) {
			const h = hands[hand];
			if (!h) return false;
			const k = v > 0 ? (v < 1 ? v : 1) : 0;
			if (k === h.pinchShown) return true;
			h.pinchShown = k;
			if (h.tracked) h.glove.setPinch(h.sq.trigger > k ? h.sq.trigger : k);
			return true;
		},
		setClaimed(hand, on) {
			const h = hands[hand];
			if (!h) return false;
			h.claimed = !!on && h.tracked && !h.held && !h.pulling && !h.turning;
			return h.claimed;
		},
		holderOf(id) {
			const g = findGrabbable(id);
			return g && g.state === 'held' ? g.hand : null;
		},
		heldBy(hand) {
			const h = hands[hand];
			return h && h.held ? h.held.id : null;
		},
		release(handOrId, whyForced = 'forced') {
			if (hands[handOrId]) return letGo(hands[handOrId], whyForced);
			const g = findGrabbable(handOrId);
			return g && g.hand ? letGo(hands[g.hand], whyForced) : false;
		},
		reach() {
			return reach;
		},
		comfortPoint(out = new THREE.Vector3(), sideM = null) {
			if (!reach.n) return reachPoint(0.32, sideM === null ? 0 : sideM, 0.3, out);
			return out.set(sideM === null ? reach.mean.side : sideM, EYE_Y - reach.mean.below, -reach.mean.front);
		},
		pulse: pulseHand,
		heartbeat,
		setEnabled(on) {
			enabled = !!on;
		},
		get enabled() {
			return enabled;
		},
		update,
		status() {
			const hand = (h) => ({
				tracked: h.tracked,
				trigger: Math.round(h.sq.trigger * 100) / 100,
				grip: Math.round(h.sq.grip * 100) / 100,
				held: h.held ? h.held.id : null,
				pulling: h.pulling ? h.pulling.id : null,
				turning: h.turning ? h.turning.id : null,
				lit: h.lit ? h.lit.id : null,
				litHow: h.lit ? h.litHow : null,
				zone: h.zone ? h.zone.id : null,
				by: h.by,
				pinchShown: Math.round(h.pinchShown * 100) / 100,
				claimed: h.claimed,
				glove: h.glove.group.userData.placeholder ? 'placeholder' : 'art',
			});
			return {
				on: !stopped,
				enabled,
				hands: { left: hand(hands.left), right: hand(hands.right) },
				grabbables: grabbables.map((g) => ({ id: g.id, state: g.state, hand: g.hand, zone: g.zone ? g.zone.id : null, atDock: g.atDock, lit: g.lit, pull: g.pull, sticky: g.sticky, dock: g.dock ? g.dock.space + (g.dock.turn ? '+turn' : '') : null, k: Math.round(g.k * 100) / 100 })),
				zones: zones.map((z) => ({ id: z.id, holds: z.holds })),
				touchables: touchables.map((t) => ({ id: t.id, count: t.count, inside: { ...t.inside } })),
				reach: { n: reach.n, first: { hand: reach.first.hand, front: r3(reach.first.front), side: r3(reach.first.side), below: r3(reach.first.below) }, mean: { front: r3(reach.mean.front), side: r3(reach.mean.side), below: r3(reach.mean.below) } },
				counts: { ...counts },
				log: log.slice(-20),
			};
		},
		setSelftest(result, key = 'layer') {
			selftests[key] = result || null;
		},
		selftest(key = 'layer') {
			return selftests[key] || null;
		},
		stop() {
			if (stopped) return;
			stopped = true;
			for (const side of SIDES) {
				const h = hands[side];
				if (h.held || h.pulling || h.turning) letGo(h, 'removed');
				light(h, null, null);
				detach(h);
				scene.remove(h.glove.group);
				scene.remove(h.halo);
				h.halo.geometry.dispose();
				h.halo.material.dispose();
			}
			grabbables.length = 0;
			touchables.length = 0;
			zones.length = 0;
			if (getHandsLayer() === layer) setHandsLayer(null);
		},
	};
	setHandsLayer(layer);
	return layer;
}

/** The page's hands layer, or null (same as `getHandsLayer` of xr.js). */
export function getHands() {
	return getHandsLayer();
}

/**
 * The first-minute pair (R14 Q5: one verb, taught at the place of action):
 * a glowing ball to take and a ring to put it in, both on the midline inside
 * the reach box. The first grab is the student's reach (`hands.reach()`).
 * Plain stand-in shapes; the art may restyle `ball` and `ring`.
 * @param {object} hands  the layer
 * @param {{ parent: THREE.Object3D, onDone?: (r: { reach: object, hand: string }) => void, live?: boolean }} o
 *   `parent`: a seat-frame object (the scene, or a still child of it);
 *   `live` false: built hidden and not offered until `start()`
 */
export function createOnboardingPair(hands, { parent, onDone = null, live = true }) {
	const group = new THREE.Group();
	group.name = 'Onboard_Root';
	group.visible = false;
	const ballMat = new THREE.MeshLambertMaterial({ color: ACCENT, emissive: ACCENT, emissiveIntensity: 0.55 });
	ballMat.name = 'Onboard_BallMaterial';
	const ball = new THREE.Mesh(new THREE.SphereGeometry(0.035, 20, 14), ballMat);
	ball.name = 'Onboard_Ball';
	const ballAt = reachPoint(0.3, 0, 0.38);
	ball.position.copy(ballAt);
	const ringMat = new THREE.MeshLambertMaterial({ color: 0xf2efe6, emissive: 0xf2efe6, emissiveIntensity: 0.35 });
	ringMat.name = 'Onboard_RingMaterial';
	const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.006, 8, 36), ringMat);
	ring.name = 'Onboard_Ring';
	reachPoint(0.33, 0, 0.26, ring.position);
	group.add(ball, ring);
	parent.add(group);
	let done = false;
	let on = false;
	function stop() {
		if (!on) return;
		on = false;
		hands.removeGrabbable('Onboard_Ball');
		hands.removeZone('Onboard_Ring');
		group.visible = false;
	}
	function start() {
		stop();
		on = true;
		done = false;
		ball.position.copy(ballAt);
		ball.quaternion.identity();
		ball.scale.setScalar(1);
		group.visible = true;
		hands.addGrabbable({ id: 'Onboard_Ball', object: ball, radius: 0.04, dock: true, dockDelayS: 0.8 });
		hands.addZone({
			id: 'Onboard_Ring',
			object: ring,
			radius: 0.075,
			accepts: ['Onboard_Ball'],
			onDrop: (_g, hand) => {
				done = true;
				safeCall(onDone, { reach: hands.reach(), hand });
			},
		});
	}
	if (live) start();
	return {
		group,
		ball,
		ring,
		get done() {
			return done;
		},
		get live() {
			return on;
		},
		start,
		stop,
		dispose() {
			stop();
			parent.remove(group);
			ball.geometry.dispose();
			ring.geometry.dispose();
			ballMat.dispose();
			ringMat.dispose();
		},
	};
}
