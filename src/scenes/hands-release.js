/**
 * @file Beat H4, "the release test", done BY HAND (owner:
 * xr-interaction-engineer; T-013 step 2, D-063; design
 * docs/lesson/V6-OWNER-TRY-1.md 3.1, 1.1, 1.3, 5; bio rulings
 * docs/reviews/bio-2026-12-13-owner-try-1.md 2.1 and the answers BQ-B1..B3;
 * FACTS F-246; the rules of the beat are src/sim/ldl-release.js, the look
 * is src/bio/hands-kit3.js (puffer, place rings, release dots) and
 * src/bio/hands-kit2.js (the time wheel)). Loaded ONLY with `hands=1`, in
 * the hands layer's lazy chunk "hands"; SELF-CONTAINED: it draws no text
 * and knows nothing of the lesson; the lesson gets events and reads
 * `result`, `ask` and `anchors`.
 *
 * A labelled model at age 15 in the WALL CLOSE-UP (L3W, M 3,000; never
 * "your" artery). The particles are ALWAYS in the blood (RELS.note.2): the
 * hand is the researcher's release. It only says WHERE a puff of ten goes
 * into the blood; it never pushes a dot onto, into or through the lining
 * (bio 2.1). What each puff does is the sim's, FIXED per place: beside the
 * patch 2 cross / 1 leaves again / 1 stays, at the patch 5 / 1 / 4.
 *
 * DO NEAR, SEE FAR. One tool at a time stands on a STILL TRAY inside the
 * seated reach box of UI-70, on the midline (either hand), placed once at
 * `enter()` from the student's own reach (`hands.comfortPoint`); the far
 * close-up is the display. Two place rings lie on the close-up's lining, on
 * its blood side: P1 (index 0, 'beside') over the long lined-up cells
 * upstream of the patch, P2 (index 1, 'patch') over the patch's rounder
 * cells. One hand is always enough; nothing asks for precision; nothing is
 * scored by speed; nothing is rewarded (a disease step, V6 1.1): one
 * neutral tick of fixed strength at each let-go, the same for the first and
 * the last; no sound of its own (the layer's take / put rows are the
 * world's), no count, no bar, no sparkle, nothing «Зөв».
 *
 *   GUESS     (step 'guess') AIM a free hand at a place on the far lining
 *             (its ring gets the solid inner ring: a shape, not a colour)
 *             and PRESS either finger button: a small pin stays in that
 *             ring. Unscored; no answer cue; set once. `noGuess()` (the
 *             lesson's go-on: hint 2 + 6 s) goes on without a pin.
 *   RELEASE   (steps 'release' and 'read') TAKE the puffer (press beside
 *             it, or aim at it and press: it comes to the hand). STICKY
 *             'keep': no press lets it go, so every finger is free for the
 *             squeeze. AIM the hand at a place: its ring is 'aimed'. SQUEEZE
 *             (trigger or grip; a button counts once it has been seen open
 *             below 0.35 since the take: the press that took the puffer,
 *             a grip held down all along or a finger resting on the
 *             trigger squeeze nothing): the puff leaves the nozzle and
 *             glides out INTO THE BLOOD above that place (0.6 s, drawn
 *             round the eye at the release: its distance from the eye only
 *             grows, never a dot towards the face, RC-15, even when the place
 *             is up and across from the hand); the sim plays it there; the puffer goes
 *             back to its tray place (the layer's dock) and is full again.
 *             A squeeze aimed at nothing releases nothing ('not-aimed', for
 *             a hint; no "wrong" cue). A place whose puff still plays is not
 *             aimed. More releases are free and change nothing (fixed
 *             counts; only WHICH dots is drawn anew).
 *             The RAY ASSIST: in these steps a free hand that aims at a
 *             place and presses (no puffer in any hand) releases from the
 *             puffer where it lies on the tray ('ray'); and `releaseAt(p)`
 *             does the same for the mouse / the world's own ray target.
 *   READ      once both places have played ('fates-shown') the lesson
 *             reads RELS.fbr.1 / .2; the puffer stays usable meanwhile.
 *   TURN      `openDial()` (the lesson, after the reading; or
 *             `dialAfterS`): the puffer leaves the tray, the time wheel
 *             (H6's, kit 2) comes in its place. TAKE the knob (from beside
 *             it) and TURN it round the hub: the palm's angle about the
 *             axis, clockwise seen from above = forward. Sticky 'keep': the
 *             knob stays with that hand whatever the buttons do, until the
 *             hand moves away. One turn = 10 years, 15 -> 25, forward only,
 *             the age following at the sim's rate (0.75 years a second,
 *             under bio's cap of 5): a faster hand is not followed faster.
 *             One tick per year in the turning hand (the gear, fixed
 *             strength). The close-up and its OWN arrivals follow the age
 *             (`view.setAge`); the held dots sink and gather deep in the
 *             inner layer, 1 beside the patch and 4 at it.
 *   DONE      at 25 ('release-done'); the large still NEXT plate on the
 *             tray's right edge gets its ready frame (V6 1.3: poke it or
 *             aim at it and press: 'next'). NEXT never completes the beat.
 *
 * CALM (and the layer switched off): everything freezes (the sim is updated
 * with `calm`: no turn is saved up; a glide stands where it is); the layer
 * lets the puffer go (it stays where it is, then eases home when the view
 * is live) and the knob; nothing can be guessed, released or turned.
 *
 * THE `view` INTERFACE (what the far close-up must do; the world passes it
 * in, `?dev=hands-release` builds the same adapter on the REAL close-up):
 *   closeUp            the art's createWallCloseUp() (src/bio/wall-closeup.js):
 *                      `zones`, `layers(age)`, `anchors.particles` (the rings
 *                      and the dots hang there, in its frame). Required
 *   setAge(age)        optional: the close-up AND its own particles at an age
 *                      (route V: `wallCu.setAge(age); wallLdl.update(age)`);
 *                      default `closeUp.setAge(age)`. Called at `enter()`
 *                      (15), only in frames in which the age changed, and by
 *                      `skip()` (25)
 *   setStripClock(key, lapse)   optional, as H6's: 'model' while a puff
 *                      glides or plays («Загвар»), 'ageLapse' while the age
 *                      runs («Хурдасгасан»), 'still' when the picture stands
 *                      («Зогссон»; after a run with `lapse` = the sim's
 *                      { years, seconds, unit, value } for «Секундэд {Y}
 *                      жил / {MO} сар», else null); null at `leave()`
 *   setNear(on)        optional: true while the ten dots are on the tray or
 *                      the glove (the strip's RELS.note.2); false at `leave()`
 *
 *   const rel = createHandsRelease({ hands, kit, kit3, view, onEvent?,
 *     aimFree?, dialAfterS?, next?, renderer?, camera? });
 *       renderer, camera  the live eye for the glides (the XR camera while
 *                 presenting); without them the seat eye (0, EYE_Y, 0)
 *       kit       src/bio/hands-kit2.js (`createTimeWheel`)
 *       kit3      src/bio/hands-kit3.js (`createPuffer`, `createPlaceRings`,
 *                 `createReleaseDots`, `createNextPlate`, `RELEASE_DOT`)
 *       aimFree   optional (hand) => boolean: false while that hand's ray
 *                 belongs to something else (a UI panel, a press it owns):
 *                 such a hand neither guesses nor releases by the ray
 *       dialAfterS  seconds after 'fates-shown' at which the dial opens by
 *                 itself (null, the default: only `openDial()`)
 *       next      false: no NEXT plate (default true)
 *   parent.add(rel.group);        // a STILL seat-frame parent at identity
 *   rel.enter({ seed? }) -> boolean   at once (a covered frame: the close-up
 *                                 is set to 15)
 *   rel.leave()                   everything off (the close-up is left at
 *                                 the age it has; call skip() first for the
 *                                 end state)
 *   rel.skip() -> boolean         both puffs' end states, the age 25, done
 *   rel.noGuess() -> boolean      the guess step ends without a pin
 *   rel.openDial() -> boolean     the wheel comes (once both places have
 *                                 played; asked earlier, it waits for the
 *                                 last play to end)
 *   rel.releaseAt(place, how?) -> boolean   the assist / mouse path
 *   rel.update(dt, calm)          once per frame, AFTER the hands layer
 *   rel.status(), rel.stats(), rel.reachRows()   dev and audits (allocate)
 *   rel.active, rel.done, rel.step ('idle' | 'guess' | 'release' | 'read'
 *     | 'turn' | 'done'), rel.ask (the act it waits for now: 'guess' |
 *     'take' | 'aim' | 'squeeze' | 'wait' | 'read' | 'take-knob' | 'turn' |
 *     'next' | null), rel.result (the SAME object: { guess, releases
 *     [beside, patch], played [..], how { hand, ray, call }, notAimed,
 *     wheelS, age, skipped, nextPressed }: plain facts, never a score)
 *   rel.anchors   Object3Ds the lesson may point at, one per ask: guess (the
 *                 middle between the rings), places [P1, P2] (ring
 *                 centres), puffer (its grip: follows the puffer), knob,
 *                 next (the plate's face)
 *   rel.target() -> { what, object, radius, hand } | null   (the SAME
 *                 object): the ask now, for a wordless hint (H6's shape)
 *   rel.out       the sim's live outputs (read only)
 * Events, `onEvent({ type: 'hands', what, action, ... })` (`action` true =
 * the student's own deliberate act, UI-77; marked *):
 *   'guessed'* { hand, place, index }       'puffer-taken'* { hand, how }
 *   'released'* { hand, place, index, how ('hand' | 'ray' | 'call'), n }
 *   'not-aimed'* { hand }                   'release-played' { place, index }
 *   'fates-shown'  (both places have played: RELS.fbr.1, .2)
 *   'dial-opened'                           'wheel-taken'* { hand }
 *   'age' { age }  at 20 and 25             'release-done' { skipped }
 *   'next'* { hand, how ('poke' | 'ray') }  once per entry
 *
 * Cost (`stats()`): the tray plate (1, room marks' program), the puffer
 * (2-3, kit), the wheel (3, kit) - never both -, the NEXT plate (2, kit,
 * after done), the two rings and the pin (up to 3, kit), the dots and their
 * rings (up to 2: the close-up particles' gold program and the kit's).
 * No new program, no texture. No allocation per frame: scratch objects are
 * module level, records are made at creation, events allocate only when
 * something happens.
 *
 * Nothing here is verified on a headset: every feel value of RELEASE_BEAT
 * is EXTRAPOLATION until its device check (an adult first).
 */
import * as THREE from 'three';

import { HANDS, REACH_BOX, reachCheck } from '../core/hands.js';
import { LDL_DOT, LDL_EVENT, LDL_FATE, LDL_RELEASE, LDL_RESULT, createLdlRelease } from '../sim/ldl-release.js';
import { EYE_Y } from '../core/layout.js';
import { MARK_MATERIAL_PARAMS } from '../core/room-marks.js';
import { getSessionState } from '../core/session-state.js';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const PLACES = LDL_RELEASE.places;
const SIDES = ['right', 'left'];

/** Sizes and feel values of the beat (metres, seconds; UI_RULES J.23).
 *  Every number is EXTRAPOLATION until a headset check (adults first). The
 *  bio constants (ages, counts, the gear, the follow rate) are the sim's:
 *  LDL_RELEASE. */
export const RELEASE_BEAT = Object.freeze({
	ids: Object.freeze({ puffer: 'Release_Puffer', knob: 'Release_Knob', next: 'Release_Next', nextPoke: 'Release_NextPoke' }),
	/** The WORK POINT (H6's: the wheel turns there, every place of its knob
	 *  inside the box for the eye at E and E - 0.10). */
	work: Object.freeze({ front: Object.freeze([0.28, 0.32]), below: Object.freeze([0.3, 0.33]) }),
	/** The tray (H6's frame: the origin on its top under the wheel's axis;
	 *  wider to the right for the NEXT plate). */
	tray: Object.freeze({ beyondM: 0.02, dropM: 0.06, widthM: 0.4, depthM: 0.26, thickM: 0.008, centreX: 0.06, centreZ: 0.015 }),
	/** The puffer lies on the tray along the axis, the nozzle away from the
	 *  student, `liftM` over the top, its grip right over the wheel's axis
	 *  (`gripZ`: the art's grip anchor sits that far behind the puffer's
	 *  origin): the palm takes it where it later turns the knob; its grab
	 *  sphere; it is full again `refillS` after it is home (or after a
	 *  release from the tray). */
	puffer: Object.freeze({ liftM: 0.017, gripZ: 0.035, grabM: 0.06, refillS: 0.5 }),
	/** THE AIM on the far close-up (close-up metres): the ray's hit on the
	 *  lining's plane (from `liningBackM` behind the cut edge to `frontM` in
	 *  front of it), else on the cut face (from `faceDownM` under the
	 *  lining to `upM` above it); a place is aimed while the hit's x lies
	 *  within its ring's x span plus `marginM` (about 1.3 degrees at 1.3 m),
	 *  kept until `keepM` more; an aim of the last `memoryS` counts at the
	 *  squeeze (the press may jerk the hand). */
	aim: Object.freeze({ marginM: 0.03, keepM: 0.02, liningBackM: 0.45, frontM: 0.05, faceDownM: 0.55, upM: 0.12, memoryS: 0.25 }),
	/** The place rings: half depth `rzM` (across), their x spans the place's
	 *  crossing spots plus `padUm` each side; the ring's front edge stands
	 *  `edgeM` behind the cut edge (on the lining). */
	rings: Object.freeze({ rzM: 0.09, padUm: 15, edgeM: 0.005 }),
	/** The puff's glide from the nozzle to the place (moving away from the
	 *  face only), and the cluster's spread at the nozzle. */
	glide: Object.freeze({ s: 0.6, spreadM: 0.006 }),
	/** ONE tick of fixed strength at each let-go [strength (the sim's), ms]. */
	tick: Object.freeze([LDL_RELEASE.haptic.tick, 20]),
	/** A free hand's ray release (the assist) is refused this long after the
	 *  guess, so that a double press does not do both. */
	assistAfterGuessS: 1.0,
	/** The wheel (H6's numbers): grab sphere; the palm's angle counts
	 *  between `minM` and `turnM` from the axis and within `liftM` of the
	 *  knob's height; `leaveM` off = let go; a step over `maxStepRad` is a
	 *  jump; the tick of a year [strength, ms]. */
	wheel: Object.freeze({ grabM: 0.05, minM: 0.012, turnM: 0.13, liftM: 0.08, leaveM: 0.2, maxStepRad: 0.6, tick: Object.freeze([0.3, 15]) }),
	/** The NEXT plate: on the tray's right edge, leaning `leanDeg` back from
	 *  upright towards the eyes; the poke sphere; the ray's press sphere. */
	next: Object.freeze({ x: 0.165, z: -0.05, leanDeg: 25, pokeM: 0.035, pressM: 0.06, pressS: 0.25 }),
});

const TRAY_COLOR = '#2E3A46';

// ── Scratch (module level: no allocation per frame) ─────────────────────
const _v = new THREE.Vector3();
const _o = new THREE.Vector3();
const _ga = new THREE.Vector3();
const _gb = new THREE.Vector3();
const _d = new THREE.Vector3();
const _q = new THREE.Quaternion();
const Z_FWD = new THREE.Vector3(0, 0, -1);

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const r3 = (n) => Math.round(n * 1000) / 1000;
const r4 = (n) => Math.round(n * 10000) / 10000;

function safeCall(fn, a, b) {
	if (typeof fn !== 'function') return undefined;
	try {
		return fn(a, b);
	} catch (err) {
		console.error('[PAGE_ERROR] hands release callback failed:', err);
		return undefined;
	}
}

/**
 * @param {{ hands: object, kit: object, kit3: object, view: object,
 *   onEvent?: ((e: object) => void) | null,
 *   aimFree?: ((hand: 'left' | 'right') => boolean) | null,
 *   dialAfterS?: number | null, next?: boolean,
 *   renderer?: object | null, camera?: object | null }} o
 *   renderer, camera: for the live eye (the XR camera while presenting),
 *   which anchors the glides (RC-15); without them the seat eye (0, EYE_Y, 0).
 */
export function createHandsRelease({ hands, kit, kit3, view, onEvent = null, aimFree = null, dialAfterS = null, next: withNext = true, renderer = null, camera = null }) {
	if (!hands || typeof hands.addGrabbable !== 'function') throw new Error('hands-release: needs the hands layer (src/core/hands.js)');
	if (!kit || typeof kit.createTimeWheel !== 'function') throw new Error('hands-release: needs the hands kit 2 (src/bio/hands-kit2.js: createTimeWheel)');
	if (!kit3 || typeof kit3.createPuffer !== 'function' || typeof kit3.createPlaceRings !== 'function' || typeof kit3.createReleaseDots !== 'function') throw new Error('hands-release: needs the hands kit 3 (src/bio/hands-kit3.js)');
	if (!view || !view.closeUp || !view.closeUp.zones || !view.closeUp.anchors || typeof view.closeUp.layers !== 'function') throw new Error('hands-release: needs a view with the wall close-up (src/bio/wall-closeup.js)');
	const S = RELEASE_BEAT;
	const W = S.wheel;
	const AIM = S.aim;
	const EV = LDL_EVENT;
	const RD = kit3.RELEASE_DOT || { hidden: 0, blood: 1, crossing: 2, stayed: 3, left: 4 };
	const cu = view.closeUp;
	const Z = cu.zones;
	const particles = cu.anchors.particles;
	const setAge = typeof view.setAge === 'function' ? view.setAge : (age) => cu.setAge(age);

	// ── The sim, in the close-up's own frame (drawn metres; the dev scene of
	//    the sim proved this set-up in the real close-up) ──────────────────
	/** Drawn metres per micrometre of the real wall (the lining is drawn 4 um). */
	const K = -Z.lining.bottomY / 4;
	const spots = Z.crossings.filter((c) => c.x > Z.window.x0 + 20 * K && c.x < Z.window.x1 - 20 * K);
	const beside = spots.filter((c) => c.x < Z.patch.x0);
	const atPatch = spots.filter((c) => c.x >= Z.patch.x0 && c.x <= Z.patch.x1);
	if (beside.length < LDL_RELEASE.fates[0].cross || atPatch.length < LDL_RELEASE.fates[1].cross) throw new Error('hands-release: the close-up has too few crossing spots beside / at the patch');
	const L25 = cu.layers(LDL_RELEASE.ageTo);
	const simOptions = (seed) => ({ seed, units: K, places: [{ x: (beside[0].x + beside[beside.length - 1].x) / 2, spots: beside }, { x: Z.patch.cx, spots: atPatch }], lining: { bottom: Z.lining.bottomY }, deep: { y0: L25.deepY0, y1: L25.restY1 }, bounds: { x0: Z.window.x0, x1: Z.window.x1 } });
	let rel = createLdlRelease(simOptions(1));
	let out = rel.out;
	const G = rel.geometry;

	/** The places on the lining (close-up frame): ring centre and half
	 *  axes from the crossing spots; the aim's x window. */
	const place = [0, 1].map((p) => {
		const sp = G.places[p].spots;
		const x0 = sp[0].x - S.rings.padUm * K;
		const x1 = sp[sp.length - 1].x + S.rings.padUm * K;
		return { cx: (x0 + x1) / 2, rx: (x1 - x0) / 2, cz: -S.rings.rzM - S.rings.edgeM, x0, x1 };
	});
	// The aim windows may not overlap: they meet half way in the gap.
	{
		const mid = (place[0].x1 + place[1].x0) / 2;
		place[0].w0 = place[0].x0 - AIM.marginM;
		place[0].w1 = Math.min(place[0].x1 + AIM.marginM, mid);
		place[1].w0 = Math.max(place[1].x0 - AIM.marginM, mid);
		place[1].w1 = place[1].x1 + AIM.marginM;
	}

	// ── Owned stock objects (the room marks' program: no new program) ───
	const owned = [];
	const material = (color, name) => {
		const m = new THREE.MeshBasicMaterial({ color, ...MARK_MATERIAL_PARAMS });
		m.name = name;
		owned.push(m);
		return m;
	};

	// ── Near: the tray (H6's frame: +Y up, -Z away, +X right; the origin on
	//    its top under the wheel's axis) ─────────────────────────────────────
	const group = new THREE.Group();
	group.name = 'Release_Root';
	group.visible = false;
	const tray = new THREE.Group();
	tray.name = 'Release_Tray';
	group.add(tray);
	const plateGeo = new THREE.BoxGeometry(S.tray.widthM, S.tray.thickM, S.tray.depthM);
	plateGeo.name = 'Release_Tray_Geometry';
	owned.push(plateGeo);
	const plate = new THREE.Mesh(plateGeo, material(TRAY_COLOR, 'Release_TrayMaterial'));
	plate.name = 'Release_Tray_Plate';
	plate.position.set(S.tray.centreX, -S.tray.thickM / 2, S.tray.centreZ);
	tray.add(plate);

	// The puffer (in the root's frame: the layer moves it; its dock is its
	// tray place).
	const puffer = kit3.createPuffer();
	puffer.group.visible = false;
	group.add(puffer.group);
	const pufferDock = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), space: 'parent' };

	// The wheel (on the tray, at its origin).
	const wheel = kit.createTimeWheel();
	wheel.group.visible = false;
	tray.add(wheel.group);
	const knob = wheel.grip;
	const knobY = knob.position.y;
	const knobR = Math.hypot(knob.position.x, knob.position.z);
	const knobHold = new THREE.Object3D();
	knobHold.name = 'Release_Knob_Hold';
	knobHold.position.copy(knob.position);
	tray.add(knobHold);

	// The NEXT plate (V6 1.3), its ray stand-in.
	let nextPlate = null;
	const nextProxy = new THREE.Object3D();
	nextProxy.name = 'Release_NextProxy';
	const nextDock = { position: new THREE.Vector3(), space: 'parent' };
	if (withNext && typeof kit3.createNextPlate === 'function') {
		nextPlate = kit3.createNextPlate();
		nextPlate.group.position.set(S.next.x, 0, S.next.z);
		nextPlate.group.rotation.x = -(90 - S.next.leanDeg) * DEG;
		nextPlate.group.visible = false;
		tray.add(nextPlate.group);
		group.add(nextProxy);
	}

	// ── Far: the rings and the dots in the close-up's frame ─────────────
	// Two ring sets of their own sizes (P1 is short, P2 spans the patch): the
	// first set's P1 and the second set's P2 are used; the others stay hidden.
	const ringSets = [kit3.createPlaceRings({ rx: place[0].rx, rz: S.rings.rzM }), kit3.createPlaceRings({ rx: place[1].rx, rz: S.rings.rzM })];
	for (let k = 0; k < 2; k++) {
		const set = ringSets[k];
		set.group.name = `Release_Rings_P${k + 1}`;
		set.setPlace(k, place[k].cx, place[k].cz);
		set.setRing(1 - k, 'hidden');
		set.rings[1 - k].name = `Release_Ring_Unused_${k}`;
		set.pin.name = `Release_Pin_P${k + 1}`;
		set.group.visible = false;
		particles.add(set.group);
	}
	const dots = kit3.createReleaseDots({ capacity: 2 * LDL_RELEASE.dots, closeUp: cu });
	dots.group.name = 'Release_Dots';
	dots.group.visible = false;
	const dotR = dots.radius;

	// The anchors the lesson may point at (per ask).
	const anchors = {
		guess: new THREE.Object3D(),
		places: [new THREE.Object3D(), new THREE.Object3D()],
		puffer: puffer.grip,
		knob: knobHold,
		next: nextPlate ? nextPlate.poke : null,
	};
	anchors.guess.name = 'Release_Anchor_Guess';
	anchors.guess.position.set((place[0].cx + place[1].cx) / 2, 0, place[0].cz);
	particles.add(anchors.guess);
	for (let k = 0; k < 2; k++) {
		anchors.places[k].name = `Release_Anchor_P${k + 1}`;
		anchors.places[k].position.set(place[k].cx, 0, place[k].cz);
		particles.add(anchors.places[k]);
	}

	// ── State ────────────────────────────────────────────────────────────
	let active = false;
	let registered = false;
	let frozen = false;
	let step = 'idle';
	let done = false;
	let skipped = false;
	let seedN = 0;
	let clock = 0;
	let guessAt = -Infinity;
	let bothAt = -1;
	let wantDial = false;
	let nextSent = false;
	let nextPressT = 0;
	/** The puffer: the hand that has it, full, the time it came home. */
	let pufferHand = null;
	let pufferFull = true;
	let refillAt = -1;
	let everTaken = false;
	/** Per hand: the layer lights the puffer for it (near or pull): that
	 *  hand's press is the layer's take, so it aims at nothing (ONE press
	 *  never does two things). */
	const pufferLit = { left: false, right: false };
	/** Per hand, per button: closed (hysteresis) and armed (seen open). */
	const fists = { left: { t: false, g: false, at: false, ag: false }, right: { t: false, g: false, at: false, ag: false } };
	/** Per hand: the place it aims at (-1), and when it last aimed at each. */
	const aimPlace = { left: -1, right: -1 };
	const aimedAt = { left: [-Infinity, -Infinity], right: [-Infinity, -Infinity] };
	/** The ring states drawn ('idle' | 'aimed' | 'hidden'), and the pin. */
	const ringShown = ['', ''];
	let pinShown = -2;
	/** The glides: per place, seconds in (-1: none) and the dots' starts. */
	const glideT = new Float64Array(2).fill(-1);
	/** The eye at each release, in the particles' frame: the glide is drawn
	 *  around it (distance from it eased from the nozzle's to the dot's,
	 *  direction turned between them), so no dot ever comes nearer the eye
	 *  on its way, even when the far place is up and across from the hand. */
	const glideEye = [new THREE.Vector3(), new THREE.Vector3()];
	const gx = new Float32Array(2 * LDL_RELEASE.dots);
	const gy = new Float32Array(2 * LDL_RELEASE.dots);
	const gz = new Float32Array(2 * LDL_RELEASE.dots);
	/** What each dot slot shows now (to write only changes). */
	const shownState = new Uint8Array(2 * LDL_RELEASE.dots);
	const shownX = new Float32Array(2 * LDL_RELEASE.dots);
	const shownY = new Float32Array(2 * LDL_RELEASE.dots);
	const shownZ = new Float32Array(2 * LDL_RELEASE.dots);
	/** The wheel: the hand on it, the palm's accumulated angle, its last. */
	let wheelHand = null;
	let handAngle = 0;
	let lastTheta = 0;
	let hasTheta = false;
	let shownYear = -1;
	let lastFive = 15;
	let sectionAge = NaN;
	/** The strip. */
	let clockKey;
	let clockLapse = null;
	let ran = false;
	let near = null;
	/** The aim test's frame: the inverse of the close-up's world matrix. */
	const toLocal = new THREE.Matrix4();
	const rays = { left: { grip: null, ray: null }, right: { grip: null, ray: null } };
	const work = { front: 0, below: 0 };
	const result = { guess: null, releases: [0, 0], played: [false, false], how: { hand: 0, ray: 0, call: 0 }, notAimed: 0, wheelS: 0, age: LDL_RELEASE.ageFrom, skipped: false, nextPressed: false };
	const counts = { takes: 0, ticks: 0, yearTicks: 0, glides: 0, refused: 0, dotWrites: 0, ages: 0, homes: 0 };
	const aim = { what: null, object: null, radius: 0, hand: null };
	const log = [];

	function say(what, action, extra) {
		log.push(`${what}${action ? '*' : ''}${extra && extra.hand ? `:${extra.hand}` : ''}${extra && extra.place ? `:${extra.place}` : ''}${extra && extra.age ? `:${extra.age}` : ''}`);
		if (log.length > 48) log.shift();
		if (onEvent) safeCall(onEvent, { type: 'hands', what, action: !!action, ...(extra || {}) });
	}

	function pushClock(key, lapse) {
		if (key === clockKey && lapse === clockLapse) return;
		clockKey = key;
		clockLapse = lapse;
		if (view.setStripClock) safeCall(view.setStripClock, key, lapse);
	}
	function pushNear(on) {
		if (on === near) return;
		near = on;
		if (view.setNear) safeCall(view.setNear, on);
	}

	// ── Placement ────────────────────────────────────────────────────────
	function placeTray() {
		hands.comfortPoint(_v, 0);
		work.front = clamp(REACH_BOX.shoulderBackM - _v.z, S.work.front[0], S.work.front[1]);
		work.below = clamp(EYE_Y - _v.y, S.work.below[0], S.work.below[1]);
		tray.position.set(0, EYE_Y - work.below - S.tray.dropM, REACH_BOX.shoulderBackM - work.front - S.tray.beyondM);
		group.updateWorldMatrix(true, true);
		// The puffer's tray place: along the axis over the wheel's place.
		pufferDock.position.set(tray.position.x, tray.position.y + S.puffer.liftM, tray.position.z - S.puffer.gripZ);
		pufferDock.quaternion.identity();
		if (nextPlate) {
			nextPlate.poke.getWorldPosition(nextDock.position);
			group.worldToLocal(nextDock.position);
			nextProxy.position.copy(nextDock.position);
		}
	}
	/** The live eye (world): the XR camera while presenting, else the camera,
	 *  else the seat eye. */
	function eyeAt(out) {
		if (renderer && renderer.xr && renderer.xr.isPresenting) return renderer.xr.getCamera().getWorldPosition(out);
		if (camera) return camera.getWorldPosition(out);
		return out.set(0, EYE_Y, 0);
	}
	function readFar() {
		particles.updateWorldMatrix(true, false);
		toLocal.copy(particles.matrixWorld).invert();
	}

	// ── The aim ──────────────────────────────────────────────────────────
	/** The hand's ray space: the object beside its grip space that carries
	 *  the same input source (src/core/xr.js assigns both, once, centrally). */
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
	/** The place a hand points at on the far lining (-1 none). Its ray, or
	 *  (no ray space) the held puffer's nozzle axis. `keep`: the place it
	 *  aimed at last frame keeps a little more room. */
	function placeOf(hand, keep) {
		const ray = rayOf(hand);
		if (ray) {
			_o.setFromMatrixPosition(ray.matrixWorld);
			ray.getWorldQuaternion(_q);
		} else if (hand === pufferHand) {
			puffer.nozzle.getWorldPosition(_o);
			puffer.group.getWorldQuaternion(_q);
		} else return -1;
		_d.copy(Z_FWD).applyQuaternion(_q);
		_v.copy(_o).add(_d);
		_o.applyMatrix4(toLocal);
		_v.applyMatrix4(toLocal);
		_d.subVectors(_v, _o);
		let x = NaN;
		// The lining's plane (y = 0), from above.
		if (_o.y > 0 && _d.y < -1e-4) {
			const t = -_o.y / _d.y;
			const z = _o.z + t * _d.z;
			if (z >= -AIM.liningBackM && z <= AIM.frontM) x = _o.x + t * _d.x;
		}
		// Else the cut face (z = 0), from in front.
		if (!Number.isFinite(x) && _o.z > 0 && _d.z < -1e-4) {
			const t = -_o.z / _d.z;
			const y = _o.y + t * _d.y;
			if (y >= -AIM.faceDownM && y <= AIM.upM) x = _o.x + t * _d.x;
		}
		if (!Number.isFinite(x)) return -1;
		for (let k = 0; k < 2; k++) {
			const m = keep === k ? AIM.keepM : 0;
			if (x >= place[k].w0 - m && x <= place[k].w1 + m) return k;
		}
		return -1;
	}
	/** A place a puff may go to now: no glide or play there. */
	const free = (k) => glideT[k] < 0 && !out.playing[k];

	/** One hand's buttons this frame: per button closed with hysteresis; a
	 *  button is ARMED once seen at or below `openAt` while `canArm`; a
	 *  press = an armed button closing (it is then disarmed). */
	function readFist(hand, canArm) {
		const f = fists[hand];
		const s = hands.squeeze(hand);
		if (!s || !s.tracked) {
			f.t = f.g = f.at = f.ag = false;
			return false;
		}
		const wasT = f.t;
		const wasG = f.g;
		f.t = wasT ? s.trigger > HANDS.openAt : s.trigger >= HANDS.closeAt;
		f.g = wasG ? s.grip > HANDS.openAt : s.grip >= HANDS.closeAt;
		if (canArm) {
			if (s.trigger <= HANDS.openAt) f.at = true;
			if (s.grip <= HANDS.openAt) f.ag = true;
		}
		let press = false;
		if (f.t && !wasT && f.at) {
			press = true;
			f.at = false;
		}
		if (f.g && !wasG && f.ag) {
			press = true;
			f.ag = false;
		}
		return press;
	}
	function disarm(hand) {
		const f = fists[hand];
		f.at = f.ag = false;
	}
	/** The squeeze shown on the bulb (armed buttons only). */
	function shownSqueeze(hand) {
		const f = fists[hand];
		const s = hands.squeeze(hand);
		const v = Math.max(f.at || f.t ? s.trigger : 0, f.ag || f.g ? s.grip : 0);
		return clamp(v / HANDS.closeAt, 0, 1);
	}

	// ── The guess ────────────────────────────────────────────────────────
	function doGuess(k, hand) {
		if (step !== 'guess' || !rel.guess(k)) return false;
		result.guess = PLACES[k];
		guessAt = clock;
		step = 'release';
		say('guessed', true, { hand, place: PLACES[k], index: k });
		return true;
	}

	// ── The release ──────────────────────────────────────────────────────
	/** A puff of ten at place k (how: 'hand' | 'ray' | 'call'). */
	function puff(k, hand, how) {
		if (!(step === 'release' || step === 'read') || frozen || !free(k) || !pufferFull) {
			counts.refused++;
			return false;
		}
		if (rel.release(k) !== LDL_RESULT.released) {
			counts.refused++;
			return false;
		}
		// The glide's starts: the ten at the nozzle, a small cluster; its
		// centre: the eye now.
		readFar();
		eyeAt(glideEye[k]).applyMatrix4(toLocal);
		puffer.nozzle.getWorldPosition(_o);
		for (let j = 0; j < LDL_RELEASE.dots; j++) {
			const i = k * LDL_RELEASE.dots + j;
			const a = j * 2.39996;
			const r = S.glide.spreadM * Math.sqrt((j + 0.5) / LDL_RELEASE.dots);
			_v.set(_o.x + Math.cos(a) * r, _o.y + Math.sin(a) * r, _o.z - 0.004 * (j / LDL_RELEASE.dots)).applyMatrix4(toLocal);
			gx[i] = _v.x;
			gy[i] = _v.y;
			gz[i] = _v.z;
		}
		glideT[k] = 0;
		counts.glides++;
		pufferFull = false;
		puffer.setFull(false);
		puffer.setSqueeze(0);
		result.releases[k] = out.facts.releases[k];
		result.how[how]++;
		if (hand && hands.pulse(hand, S.tick[0], S.tick[1])) counts.ticks++;
		// Every release is the student's own act (the hand's squeeze, a ray
		// press, or the mouse through `releaseAt`); `skip()` never releases.
		say('released', true, { hand: hand || null, place: PLACES[k], index: k, how, n: result.releases[0] + result.releases[1] });
		if (hand && hand === pufferHand) {
			// Back to its tray place (the layer's dock), empty until home.
			const h = pufferHand;
			pufferHand = null;
			hands.release(S.ids.puffer, 'forced');
			disarm(h);
		} else refillAt = clock + S.puffer.refillS;
		return true;
	}

	// ── The dial ─────────────────────────────────────────────────────────
	function openDialNow() {
		if (!rel.openDial()) return false;
		wantDial = false;
		dropPuffer();
		puffer.group.visible = false;
		step = 'turn';
		wheel.group.visible = true;
		wheel.setAngle(0);
		wheel.setAge(LDL_RELEASE.ageFrom);
		shownYear = LDL_RELEASE.ageFrom;
		knobHold.position.copy(knob.position);
		knobHold.quaternion.identity();
		handAngle = 0;
		hasTheta = false;
		say('dial-opened', false);
		return true;
	}
	function dropPuffer() {
		if (registered && hands.holderOf(S.ids.puffer)) hands.release(S.ids.puffer, 'forced');
		if (pufferHand) disarm(pufferHand);
		pufferHand = null;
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
			dropWheel();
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
	function showAge(age) {
		sectionAge = age;
		safeCall(setAge, age);
		counts.ages++;
		result.age = r3(age);
		wheel.setAngle(wheel.angleOfAge(age, LDL_RELEASE.ageFrom));
		const year = Math.floor(age + 1e-6);
		if (year === shownYear) return false;
		shownYear = year;
		wheel.setAge(year);
		return true;
	}

	function finish(wasSkipped) {
		done = true;
		skipped = wasSkipped;
		result.skipped = wasSkipped;
		step = 'done';
		dropWheel();
		if (nextPlate) {
			nextPlate.group.visible = true;
			nextPlate.setReady(true);
			nextPlate.setPress(0);
		}
		say('release-done', false, { skipped: wasSkipped });
	}
	function pressNext(hand, how) {
		if (!active || !done || frozen || nextSent) return;
		nextSent = true;
		result.nextPressed = true;
		nextPressT = S.next.pressS;
		say('next', true, { hand: hand || null, how });
	}

	// ── The dots ─────────────────────────────────────────────────────────
	/** The art's state of a sim dot (0 = hidden). */
	function dotState(i) {
		const D = out.dots;
		if (!(D.level[i] >= 0.5)) return RD.hidden;
		const ph = D.phase[i];
		if (ph === LDL_DOT.cross || ph === LDL_DOT.back || ph === LDL_DOT.settle) return RD.crossing;
		if (ph === LDL_DOT.rest) return D.fate[i] === LDL_FATE.stays ? RD.stayed : RD.crossing;
		if (ph === LDL_DOT.sink || ph === LDL_DOT.deep) return RD.stayed;
		if (ph === LDL_DOT.carried) return RD.left;
		if (ph === LDL_DOT.drift || ph === LDL_DOT.pass) return RD.blood;
		return RD.hidden;
	}
	const yTop = Z.channel.y1 - dotR;
	function writeDot(i, x, y, z, s) {
		if (shownState[i] === s && (s === RD.hidden || (shownX[i] === x && shownY[i] === y && shownZ[i] === z))) return;
		shownState[i] = s;
		shownX[i] = x;
		shownY[i] = y;
		shownZ[i] = z;
		dots.setDot(i, x, y, z, s);
		counts.dotWrites++;
	}
	function drawDots() {
		const D = out.dots;
		const N = D.count;
		for (let i = 0; i < N; i++) {
			const p = D.place[i];
			const s = dotState(i);
			// The drawn dot stays inside the drawn piece (the channel strip's
			// top: a puff's upper dots would stand over it, against the slate).
			let x = D.x[i];
			let y = D.y[i] > yTop ? yTop : D.y[i];
			let z = D.z[i];
			if (glideT[p] >= 0 && s !== RD.hidden) {
				// Around the eye E: |dot - E| eases from the nozzle's to the
				// target's (farther), the direction turns between them.
				const k = smooth(glideT[p] / S.glide.s);
				const E = glideEye[p];
				_ga.set(gx[i] - E.x, gy[i] - E.y, gz[i] - E.z);
				_gb.set(x - E.x, y - E.y, z - E.z);
				const ra = _ga.length();
				const rb = _gb.length();
				const r = ra + (rb - ra) * k;
				_ga.multiplyScalar(ra > 1e-9 ? 1 / ra : 0).lerp(_gb.multiplyScalar(rb > 1e-9 ? 1 / rb : 0), k);
				const n = _ga.length();
				if (n > 1e-9) _ga.multiplyScalar(r / n);
				else _ga.copy(_gb).multiplyScalar(r);
				writeDot(i, E.x + _ga.x, E.y + _ga.y, E.z + _ga.z, RD.blood);
				continue;
			}
			writeDot(i, x, y, z, s);
		}
	}
	function clearDots() {
		dots.clear();
		shownState.fill(0);
	}

	// ── The rings ────────────────────────────────────────────────────────
	function drawRings(aimed) {
		const on = step === 'guess' || step === 'release' || step === 'read';
		for (let k = 0; k < 2; k++) {
			const want = !on ? 'hidden' : aimed === k && (step === 'guess' || free(k)) ? 'aimed' : 'idle';
			if (want === ringShown[k]) continue;
			ringShown[k] = want;
			ringSets[k].setRing(k, want);
		}
		const pin = out.guess;
		if (pin !== pinShown) {
			pinShown = pin;
			ringSets[0].setPin(pin === 0 ? 0 : -1);
			ringSets[1].setPin(pin === 1 ? 1 : -1);
		}
	}

	// ── Registration with the hands layer ───────────────────────────────
	const live = () => active && !frozen && registered;
	const specPuffer = {
		id: S.ids.puffer,
		object: puffer.group,
		radius: S.puffer.grabM,
		seat: puffer.grip,
		pull: true,
		sticky: 'keep',
		dock: pufferDock,
		enabled: () => live() && (step === 'release' || step === 'read') && pufferFull && puffer.group.visible,
		onHighlight: (on, hand) => {
			if (hand === 'left' || hand === 'right') pufferLit[hand] = !!on;
		},
		onGrab: (hand, how) => {
			pufferHand = hand;
			// The press that took it squeezes nothing: each button must open first.
			disarm(hand);
			counts.takes++;
			if (!everTaken) everTaken = true;
			say('puffer-taken', true, { hand, how });
		},
		onRelease: (hand) => {
			if (hand !== pufferHand) return;
			disarm(hand);
			pufferHand = null;
			puffer.setSqueeze(0);
		},
		onDock: () => {
			counts.homes++;
			if (!pufferFull) refillAt = clock + S.puffer.refillS;
		},
	};
	const specKnob = {
		id: S.ids.knob,
		object: knobHold,
		radius: W.grabM,
		pull: false,
		sticky: 'keep',
		enabled: () => live() && step === 'turn',
		onGrab: (hand) => {
			if (wheelHand === hand) return;
			wheelHand = hand;
			hasTheta = false;
			say('wheel-taken', true, { hand });
		},
		onRelease: (hand) => {
			if (hand !== wheelHand) return;
			wheelHand = null;
			hasTheta = false;
		},
	};
	let nextRec = null;
	function register() {
		if (registered) return;
		registered = true;
		hands.addGrabbable(specPuffer);
		hands.addGrabbable(specKnob);
		if (nextPlate) {
			nextRec = hands.addGrabbable({ id: S.ids.next, object: nextProxy, radius: S.next.pressM, pull: true, halo: true, dock: nextDock, enabled: () => live() && done && !nextSent });
			hands.addTouchable({ id: S.ids.nextPoke, object: nextPlate.poke, radius: S.next.pokeM, enabled: () => live() && done && !nextSent, onTouch: (hand) => pressNext(hand, 'poke') });
		}
	}
	function unregister() {
		if (!registered) return;
		dropPuffer();
		dropWheel();
		registered = false;
		hands.removeGrabbable(S.ids.puffer);
		hands.removeGrabbable(S.ids.knob);
		if (nextPlate) {
			hands.removeGrabbable(S.ids.next);
			hands.removeTouchable(S.ids.nextPoke);
			nextRec = null;
		}
	}

	// ── Per frame ────────────────────────────────────────────────────────
	function update(dt, calm) {
		if (!active) return;
		const d = dt > 0 ? (dt < 0.1 ? dt : 0.1) : 0;
		frozen = !!calm || getSessionState().calm || hands.enabled === false;

		if (frozen) {
			// Nothing in a hand in a pause; nothing runs; no turn is saved up.
			if (pufferHand) dropPuffer();
			if (wheelHand) dropWheel();
			for (const side of SIDES) {
				disarm(side);
				aimPlace[side] = -1;
			}
			rel.update(d, NaN, true);
			drawRings(-1);
			return;
		}
		clock += d;

		// NEXT's ray stand-in: a pull or a grab of the proxy is a press; it is
		// put back at once.
		if (nextRec && (nextRec.state === 'pull' || nextRec.state === 'held')) {
			const hand = nextRec.hand;
			hands.release(S.ids.next, 'forced');
			hands.home(S.ids.next);
			pressNext(hand, 'ray');
		}
		if (nextPlate && nextPressT > 0) {
			nextPressT = Math.max(0, nextPressT - d);
			nextPlate.setPress(Math.sin((1 - nextPressT / S.next.pressS) * Math.PI));
		}

		// The puffer's refill (at home, or after a release from the tray).
		if (!pufferFull && refillAt >= 0 && clock >= refillAt && !pufferHand) {
			pufferFull = true;
			refillAt = -1;
			puffer.setFull(true);
		}

		// ── The hands: the puffer's holder squeezes; free hands aim ──────
		let shownAim = -1;
		const releasing = step === 'release' || step === 'read';
		if (pufferHand && releasing) {
			const hand = pufferHand;
			const was = aimPlace[hand];
			const k = placeOf(hand, was);
			aimPlace[hand] = k >= 0 && free(k) ? k : -1;
			if (aimPlace[hand] >= 0) aimedAt[hand][aimPlace[hand]] = clock;
			shownAim = aimPlace[hand];
			const press = readFist(hand, true);
			puffer.setSqueeze(shownSqueeze(hand));
			if (press) {
				let target = aimPlace[hand];
				if (target < 0)
					for (let j = 0; j < 2; j++) if (free(j) && aimedAt[hand][j] >= clock - AIM.memoryS) target = j;
				if (target >= 0) puff(target, hand, 'hand');
				else {
					result.notAimed++;
					say('not-aimed', true, { hand });
				}
			}
		} else if (pufferHand) puffer.setSqueeze(0);
		const pg = registered ? hands.getGrabbable(S.ids.puffer) : null;
		for (const side of SIDES) {
			if (side === pufferHand) continue;
			const pulling = !!pg && pg.state === 'pull' && pg.hand === side;
			const canAim = (step === 'guess' || (releasing && !pufferHand && clock - guessAt >= S.assistAfterGuessS)) && side !== wheelHand && !hands.heldBy(side) && !pufferLit[side] && !pulling && (!aimFree || aimFree(side));
			const k = canAim ? placeOf(side, aimPlace[side]) : -1;
			aimPlace[side] = k >= 0 && (step === 'guess' || free(k)) ? k : -1;
			const press = readFist(side, aimPlace[side] >= 0);
			if (aimPlace[side] < 0) {
				// A press begun elsewhere does nothing here (H6's rule).
				if (!canAim || k < 0) disarm(side);
				continue;
			}
			if (shownAim < 0) shownAim = aimPlace[side];
			if (!press) continue;
			if (step === 'guess') doGuess(aimPlace[side], side);
			else if (pufferFull && puffer.group.visible) puff(aimPlace[side], side, 'ray');
		}

		// ── The wheel ───────────────────────────────────────────────────────
		if (step === 'turn') turnStep();
		else if (wheelHand) dropWheel();
		const g = registered ? hands.getGrabbable(S.ids.knob) : null;
		if (!g || (g.state !== 'held' && g.state !== 'pull')) {
			knob.getWorldPosition(_v);
			knobHold.position.copy(tray.worldToLocal(_v));
			knobHold.quaternion.identity();
		}

		// ── The sim ─────────────────────────────────────────────────────────
		for (let k = 0; k < 2; k++) if (glideT[k] >= 0) glideT[k] = glideT[k] + d >= S.glide.s ? -1 : glideT[k] + d;
		const o = rel.update(d, wheelHand && step === 'turn' ? handAngle : NaN, false);
		const ev = o.events;
		result.wheelS = r3(o.facts.wheelS);
		if (ev & EV.played) {
			const k = o.lastPlace;
			result.played[0] = !!o.played[0];
			result.played[1] = !!o.played[1];
			say('release-played', false, { place: PLACES[k], index: k });
		}
		if (ev & EV.both) {
			bothAt = clock;
			if (step === 'release' || step === 'guess') step = 'read';
			say('fates-shown', false);
		}
		if ((wantDial || (dialAfterS !== null && bothAt >= 0 && clock - bothAt >= dialAfterS)) && step === 'read' && !o.playing[0] && !o.playing[1] && glideT[0] < 0 && glideT[1] < 0) openDialNow();
		if (o.ageChanged && o.age !== sectionAge) {
			if (showAge(o.age)) {
				if (wheelHand && hands.pulse(wheelHand, W.tick[0], W.tick[1])) counts.yearTicks++;
				if (shownYear % 5 === 0 && shownYear > lastFive) {
					lastFive = shownYear;
					say('age', false, { age: shownYear });
				}
			}
		}
		if (o.running) ran = true;
		if (ev & EV.done) {
			showAge(o.age);
			finish(false);
		}

		// ── The picture ──────────────────────────────────────────────────────
		drawRings(shownAim);
		drawDots();
		const gliding = glideT[0] >= 0 || glideT[1] >= 0;
		pushClock(gliding ? 'model' : o.timeMode, !gliding && o.timeMode === 'still' && ran ? o.lapse : null);
		pushNear(puffer.group.visible && pufferFull);
	}

	function enter(options = {}) {
		if (active) leave();
		seedN++;
		const seed = Number.isFinite(options.seed) ? options.seed >>> 0 : seedN;
		rel = createLdlRelease(simOptions(seed));
		out = rel.out;
		step = 'guess';
		done = skipped = false;
		clock = 0;
		guessAt = -Infinity;
		bothAt = -1;
		wantDial = nextSent = false;
		nextPressT = 0;
		pufferHand = wheelHand = null;
		pufferFull = true;
		refillAt = -1;
		everTaken = false;
		handAngle = 0;
		hasTheta = false;
		ran = false;
		lastFive = 15;
		for (const side of SIDES) {
			disarm(side);
			aimPlace[side] = -1;
			aimedAt[side][0] = aimedAt[side][1] = -Infinity;
			pufferLit[side] = false;
		}
		glideT.fill(-1);
		result.guess = null;
		result.releases[0] = result.releases[1] = 0;
		result.played[0] = result.played[1] = false;
		result.how.hand = result.how.ray = result.how.call = 0;
		result.notAimed = 0;
		result.wheelS = 0;
		result.age = LDL_RELEASE.ageFrom;
		result.skipped = result.nextPressed = false;
		for (const key of Object.keys(counts)) counts[key] = 0;
		log.length = 0;
		placeTray();
		readFar();
		// The close-up at the model's 15 (the beat's start).
		sectionAge = NaN;
		shownYear = -1;
		showAge(LDL_RELEASE.ageFrom);
		wheel.setAngle(0);
		wheel.group.visible = false;
		puffer.group.visible = true;
		puffer.group.position.copy(pufferDock.position);
		puffer.group.quaternion.copy(pufferDock.quaternion);
		puffer.setFull(true);
		puffer.setSqueeze(0);
		if (nextPlate) {
			nextPlate.group.visible = false;
			nextPlate.setReady(false);
			nextPlate.setPress(0);
		}
		ringShown[0] = ringShown[1] = '';
		pinShown = -2;
		for (const set of ringSets) set.group.visible = true;
		dots.group.visible = true;
		clearDots();
		active = true;
		frozen = false;
		group.visible = true;
		register();
		hands.setDock(S.ids.puffer, pufferDock);
		hands.home(S.ids.puffer);
		if (nextPlate) hands.home(S.ids.next);
		drawRings(-1);
		clockKey = undefined;
		clockLapse = null;
		near = null;
		pushClock('still', null);
		pushNear(true);
		return true;
	}

	function leave() {
		if (!active) return false;
		unregister();
		active = false;
		frozen = false;
		step = 'idle';
		group.visible = false;
		for (const set of ringSets) {
			set.setPin(-1);
			set.group.visible = false;
		}
		clearDots();
		dots.group.visible = false;
		glideT.fill(-1);
		if (view.setStripClock) safeCall(view.setStripClock, null, null);
		if (view.setNear) safeCall(view.setNear, false);
		clockKey = undefined;
		clockLapse = null;
		near = null;
		return true;
	}

	function skip() {
		if (!active) return false;
		if (done) return true;
		dropPuffer();
		dropWheel();
		glideT.fill(-1);
		rel.skip();
		puffer.group.visible = false;
		wheel.group.visible = true;
		showAge(out.age);
		result.played[0] = result.played[1] = true;
		result.releases[0] = out.facts.releases[0];
		result.releases[1] = out.facts.releases[1];
		drawRings(-1);
		drawDots();
		pushClock('still', null);
		pushNear(false);
		finish(true);
		return true;
	}

	/** Reach rows (UI-70; allocates): the puffer's grip on its tray place,
	 *  the knob all round the hub, the NEXT plate's face (E and E - 0.10). A
	 *  grabbable's centre may stand its radius + the layer's near distance
	 *  beyond the palm's box. */
	function reachRows() {
		const rows = [];
		group.updateWorldMatrix(true, true);
		const p = new THREE.Vector3(0, 0, S.puffer.gripZ).applyQuaternion(pufferDock.quaternion).add(pufferDock.position);
		group.localToWorld(p);
		rows.push({ id: `${S.ids.puffer}:grip`, slackM: r3(S.puffer.grabM + HANDS.nearM), ...reachCheck(p, S.puffer.grabM + HANDS.nearM) });
		for (const [id, x, z] of [
			['near', 0, knobR],
			['left', -knobR, 0],
			['far', 0, -knobR],
			['right', knobR, 0],
		]) {
			const q = new THREE.Vector3(x, knobY, z).applyMatrix4(tray.matrixWorld);
			rows.push({ id: `${S.ids.knob}:${id}`, slackM: r3(W.grabM + HANDS.nearM), ...reachCheck(q, W.grabM + HANDS.nearM) });
		}
		if (nextPlate) {
			const q = nextPlate.poke.getWorldPosition(new THREE.Vector3());
			rows.push({ id: `${S.ids.next}:face`, slackM: r3(S.next.pokeM), ...reachCheck(q, S.next.pokeM) });
		}
		return rows;
	}

	function stats() {
		let draws = 0;
		let triangles = 0;
		const add = (s, on = true) => {
			if (!on || !s) return;
			draws += s.draws || 0;
			triangles += s.triangles || 0;
		};
		if (active) {
			draws += 1;
			triangles += 12;
			add(puffer.stats(), puffer.group.visible);
			add(wheel.stats(), wheel.group.visible);
			if (nextPlate) add(nextPlate.stats(), nextPlate.group.visible);
			add(ringSets[0].stats());
			add(ringSets[1].stats());
			add(dots.stats());
		}
		return { draws, triangles, newPrograms: 0, textures: 0 };
	}

	const api = {
		group,
		enter,
		leave,
		skip,
		update,
		anchors,
		reachRows,
		stats,
		noGuess() {
			if (!active || step !== 'guess') return false;
			step = 'release';
			guessAt = clock;
			return true;
		},
		openDial() {
			if (!active || done) return false;
			if (step === 'turn') return true;
			if (step === 'read' && openDialNow()) return true;
			// Asked while a puff still plays (or before both have played): it
			// opens when the last play ends.
			wantDial = true;
			return false;
		},
		releaseAt(k, how = 'call') {
			if (!active || !(k === 0 || k === 1)) return false;
			if (step === 'guess') return false;
			if (pufferHand) return false;
			return puff(k, null, how === 'ray' ? 'ray' : 'call');
		},
		/** The guess by the mouse / the world's own ray target. */
		guessAt(k) {
			if (!active || frozen || !(k === 0 || k === 1)) return false;
			return doGuess(k, null);
		},
		get active() {
			return active;
		},
		get done() {
			return done;
		},
		get step() {
			return step;
		},
		get result() {
			return result;
		},
		get out() {
			return out;
		},
		get sim() {
			return rel;
		},
		/** The act the beat waits for now (the lesson's pointer and hints). */
		get ask() {
			if (!active) return null;
			if (step === 'guess') return 'guess';
			if (step === 'release' || step === 'read') {
				if (!out.played[0] || !out.played[1]) {
					if (glideT[0] >= 0 || glideT[1] >= 0 || out.playing[0] || out.playing[1]) return 'wait';
					if (!pufferHand) return 'take';
					return aimPlace[pufferHand] >= 0 ? 'squeeze' : 'aim';
				}
				return 'read';
			}
			if (step === 'turn') return wheelHand ? 'turn' : 'take-knob';
			if (step === 'done') return nextPlate && !nextSent ? 'next' : null;
			return null;
		},
		target() {
			aim.what = aim.object = aim.hand = null;
			aim.radius = 0;
			const a = api.ask;
			if (!a || a === 'wait' || a === 'read') return null;
			aim.what = a;
			if (a === 'guess') {
				aim.object = anchors.guess;
				aim.radius = (place[1].cx - place[0].cx) / 2 + place[1].rx;
			} else if (a === 'take') {
				aim.object = anchors.puffer;
				aim.radius = S.puffer.grabM;
			} else if (a === 'aim' || a === 'squeeze') {
				// The place not yet played (the first one if neither has).
				const k = !out.played[0] ? 0 : 1;
				aim.object = anchors.places[k];
				aim.radius = place[k].rx;
				aim.hand = pufferHand;
			} else if (a === 'take-knob' || a === 'turn') {
				aim.object = anchors.knob;
				aim.radius = W.grabM;
				aim.hand = wheelHand;
			} else if (a === 'next') {
				aim.object = anchors.next;
				aim.radius = S.next.pressM;
			}
			return aim;
		},
		/** The drawn parts (dev scene, audits; read only). */
		parts: { tray, plate, puffer, wheel, knobHold, nextPlate, ringSets, dots, place },
		status() {
			const D = out.dots;
			const shown = [];
			for (let i = 0; i < D.count; i++) if (shownState[i]) shown.push({ i, place: D.place[i], state: shownState[i], x: r4(shownX[i]), y: r4(shownY[i]), z: r4(shownZ[i]), fate: D.fate[i], phase: D.phase[i] });
			return {
				active,
				step,
				ask: api.ask,
				done,
				skipped,
				frozen,
				clock: r3(clock),
				age: r3(out.age),
				running: out.running,
				dialOpen: out.dialOpen,
				guess: out.guess,
				playing: Array.from(out.playing),
				played: Array.from(out.played),
				gliding: [glideT[0] >= 0, glideT[1] >= 0],
				puffer: { hand: pufferHand, layerHeld: registered ? hands.holderOf(S.ids.puffer) : null, full: pufferFull, visible: puffer.group.visible, everTaken, state: registered && hands.getGrabbable(S.ids.puffer) ? hands.getGrabbable(S.ids.puffer).state : null },
				wheel: { hand: wheelHand, layerHeld: registered ? hands.holderOf(S.ids.knob) : null, visible: wheel.group.visible, handTurns: r3(handAngle / TAU), shownYear },
				aim: { left: aimPlace.left, right: aimPlace.right },
				fists: { left: { ...fists.left }, right: { ...fists.right } },
				rings: ringShown.slice(),
				pin: pinShown,
				places: place.map((p) => ({ cx: r4(p.cx), rx: r4(p.rx), cz: r4(p.cz), window: [r4(p.w0), r4(p.w1)] })),
				dots: shown,
				stripClock: clockKey === undefined ? null : clockKey,
				lapse: clockLapse ? { unit: clockLapse.unit, value: clockLapse.value, years: r3(clockLapse.years), seconds: r3(clockLapse.seconds) } : null,
				near,
				next: nextPlate ? { visible: nextPlate.group.visible, sent: nextSent } : null,
				tray: { position: tray.position.toArray().map(r3), front: r3(work.front), below: r3(work.below) },
				result: { ...result, releases: result.releases.slice(), played: result.played.slice(), how: { ...result.how } },
				counts: { ...counts },
				sim: { events: out.events, timeMode: out.timeMode, facts: { ...out.facts, releases: Array.from(out.facts.releases) } },
				log: log.slice(-32),
			};
		},
		dispose() {
			leave();
			if (group.parent) group.parent.remove(group);
			for (const set of ringSets) set.group.removeFromParent();
			dots.group.removeFromParent();
			anchors.guess.removeFromParent();
			for (const a of anchors.places) a.removeFromParent();
			for (const o of owned) o.dispose();
			for (const root of [puffer.group, wheel.group, nextPlate ? nextPlate.group : null, ...ringSets.map((s) => s.group), dots.group])
				if (root)
					root.traverse((m) => {
						if (m.isMesh && m.geometry && m.geometry.name !== 'Hands_GoldDot_Geometry') m.geometry.dispose();
					});
			if (hands.features && hands.features.release === api) delete hands.features.release;
		},
	};
	if (hands.features) hands.features.release = api;
	return api;
}
