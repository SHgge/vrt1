/**
 * @file Beat H7, "be the platelets" (owner: xr-interaction-engineer; T-012,
 * D-060; UI_RULES J.23, RC-15; bio review 2026-12-12 hands-phase2 part 3,
 * tables 3.1-3.3). Loaded ONLY with `hands=1`, in the hands layer's lazy
 * chunk; a self-contained module: it needs the layer (src/core/hands.js),
 * the art's kit 2 (src/bio/hands-kit2.js `createPlateletChip`, passed in),
 * the sim's logic (src/sim/platelet-crew.js), a small `section` object from
 * whoever owns the far display and a small `heart` object for the copy.
 * It draws NO text, plays no reward sound and adds nothing red.
 *
 * A labelled model inside the "what if" (NOTE.note.33). THE HAND STANDS FOR
 * THE FLOW (bio 3.1): in the body nothing places a platelet.
 *
 * DO NEAR, SEE FAR. Five resting platelet chips lie on a still TRAY inside
 * the seated reach box of UI-70 (placed once at `enter()` from the
 * student's own reach, `hands.comfortPoint`); the lengthwise section far
 * away is the display.
 *   THE TEAR     announced and far (RC-15): `enter()` shows the tray (the
 *                lesson's announcing line stands), and `tearAfterS` later
 *                the module asks the section for its crack (`section.tear()`,
 *                event 'tear'); nothing can be taken before the crack is
 *                open. The hand never causes it (F-237).
 *   TAKE         close either hand at a chip, or aim at it and press: it
 *                comes to the hand. STICKY: the hand may open, it stays
 *                until the next press of either finger button.
 *   LET GO       with the next press: of a button that has been OPEN
 *                (under the layer's 0.35) since the take, so a grip held
 *                closed all along since the take never blocks the trigger
 *                (T-013; the layer's own sticky press needed BOTH buttons
 *                open first). This module lets go for the layer (its hold
 *                is sticky 'keep'), with the layer's own 'open'. A chip let go while it is AIMED at the
 *                tear patch glides out onto it, turns spiked (`setActive`
 *                0 -> 1 in the sim's 0.5 s) and holds there. AIMED = either
 *                (a) the chip COVERS the patch as seen from the live eye
 *                (the XR camera), or (b) the holding hand POINTS at it (its
 *                target ray within `aim.coneDeg` of the patch): (b) keeps
 *                the palm inside the reach box, (a) is what a child who
 *                lifts the chip into the line of sight does. While a carried
 *                chip is aimed, a thin ring stands round the far patch (where
 *                it will go; no word, no sparkle). Let go anywhere else it is
 *                carried on by the flow: it glides out to the channel, drifts
 *                downstream and is gone inside the piece (event
 *                'carried-on'; no "wrong" cue, no tick). Let go right over
 *                its own tray place it is simply put back.
 *   THE PLUG     the third that holds starts it ('plug-start'); from there
 *                the clot forms BY ITSELF in the sim's 14 s on the far
 *                section (`section.apply(out)` drives the story's values);
 *                the chips on the tray are no longer takeable, the three on
 *                the patch shrink away under the pale mass (1-3 s).
 *   BLOCKED      at the shut ('blocked') the strip clock goes 'still';
 *                `callbackAfterS` later (PLAT.fbr.4 and .5 stand meanwhile)
 *                the heart copy shows the block: `heart.showBlocked(h)` ONCE
 *                ('callback'). A press on the copy changes nothing: the
 *                first press answers 'cannot-open' (PLAT.fbr.7), once.
 *   DONE         the copy's overlay is fully on: 'platelets-done'.
 * One hand is always enough; nothing asks for precision; nothing is scored
 * by speed; every placed platelet gets the SAME neutral tick (the sim's
 * `haptic.tick`) and the neutral set-down sound (`handsSound.put`); the
 * take sound is the hands layer's own 'grab' event, played by the world.
 *
 * CALM (and the layer switched off): everything freezes (the sim is
 * updated with `calm`: no release counts, no timer runs); a held chip is
 * let go by the layer and put back on its tray place (at once under the
 * complete glass, else eased when the view is live again); a chip gliding
 * out stands where it is until the view is live.
 *
 * THE `section` INTERFACE (what the far display must do; the world passes
 * it in, `?dev=hands-platelets` builds the same adapter on the REAL L3
 * section). x is in the section MODEL's own metres along the vessel (the
 * 40x model, flow towards +x, CUTAWAY.crackX = -0.09); the sim's tear patch
 * is crackX - 0.008 .. crackX + 0.03 there (the story's own first
 * platelets lie inside it).
 *   crackX            number, optional (default CUTAWAY.crackX)
 *   ends              [x0, x1], optional: the drawn piece (SECTION_PIECE)
 *   pointAt(x, out)   -> out: WORLD point on the lining's surface at x on
 *                     the open half (the cut plane): the tear patch is
 *                     pointAt(patch[0]) .. pointAt(patch[1]). Required
 *   lumenAt(x, out)   optional: WORLD point in the middle of the channel at
 *                     x (where a carried chip drifts); default pointAt
 *   patchRadiusM      optional: world metres round that line that still
 *                     count as ON the patch (default 0.025)
 *   prepare()         optional: the section as the beat finds it (the
 *                     65-year plaque, the cap whole, the flow running, no
 *                     clot); called by `enter()` (call enter under a cover)
 *   tear()            the ANNOUNCED crack begins, far and side-on; the
 *                     section plays it to `crew.geometry.tearBefore` (no
 *                     far platelet yet; the story's six then come two by two
 *                     with the hand's, through `apply`)
 *   cracked()         optional -> boolean: the crack is open; default
 *                     `tearOpenS` after `tear()`
 *   apply(out)        the sim's outputs (src/sim/platelet-crew.js `out`),
 *                     called ONLY in frames in which `out.tearVChanged` or
 *                     `out.clotFillChanged` (and once at `skip()`):
 *                       if (out.tearVChanged) story.setTear(out.tearV);
 *                       if (out.clotFillChanged) {
 *                         story.clotHold.hold.seek(out.clotFill);
 *                         story.setClot(out.clotFill, { live: out.clotLive });
 *                         if (out.clotLive) cutFlow.setClock('clotLapse', out.R, true);
 *                       }
 *   setStripClock(key) optional: null (the section's own slow motion),
 *                     'fast' while the clot grows («{R}× хурдан», R =
 *                     `result`'s sim R, computed), 'still' from the shut
 *                     («Зогссон»); null again at `leave()`
 *
 * THE `heart` INTERFACE (the copy on its stand; optional: without it the
 * beat ends at the shut):
 *   showBlocked(h)    ONCE, `callbackAfterS` after the shut: the copy's
 *                     artery is shut at the model's block and it shows the
 *                     supply overlay with its legend (h = the sim's
 *                     `out.heart`: overlayLevel, motion, beat, labelKey
 *                     'realSpeed'); no colour change
 *   update(h)         optional, every frame from then on (the overlay's
 *                     ramp and the fed area's fall run in the sim)
 *   setPressHandler(fn) optional: the copy's own press (a ray press or the
 *                     real copy's squeeze) calls fn(hand); else, with
 *                     `object`, this module registers an invisible stand-in
 *                     grabbable there: aim at the copy (it lights) and press
 *   object, radius    optional: the copy (Object3D on its stand) and its
 *                     press sphere (0.07 m)
 *   hide()            optional, at `leave()`
 *
 *   const plate = createHandsPlatelets({ hands, kit, section, heart?,
 *     onEvent?, renderer?, camera? });
 *   parent.add(plate.group);      // a STILL seat-frame parent at identity
 *   plate.enter({ tearAfterS?, callbackAfterS? }) -> boolean
 *       tearAfterS     seconds from enter to the crack (2.5; RC-15 asks for
 *                      the cue >= 2 s before); null: only `tearNow()`
 *       callbackAfterS seconds from the shut to the copy (6)
 *   plate.tearNow()               the lesson's own cue for the crack
 *   plate.leave()                 everything off; the section is left as is
 *   plate.skip() -> boolean       the section blocked at once, the callback
 *                                 shown, `done` set
 *   plate.update(dt, calm)        once per frame, AFTER the hands layer
 *   plate.status() -> object      dev and audits (allocates)
 *   plate.active, plate.done, plate.phase ('off' | 'wait' | 'place' |
 *     'plug' | 'blocked' | 'done'), plate.result (the sim's facts: the SAME
 *     object, live: placed, carried, beforeCrack, joined, presses, seconds,
 *     placeSeconds, shutAt, skipped), plate.crew (the sim)
 *   plate.reachRows()             UI-70 rows of every tray place (allocates)
 *   plate.hint(what, level)       THE WAY ON (T-013, V5_WAY of src/lesson/
 *                                 hands-beats.js): 'platelet' = a slow ring
 *                                 at a chip on the tray while no hand
 *                                 carries one, at the far patch while one
 *                                 is carried and not aimed (the aim ring
 *                                 stands when it is); 0 = off
 * Events, `onEvent({ type: 'hands', what, action, ... })` (`action` true =
 * the student's own deliberate act, UI-77):
 *   'tear'                        'platelet-taken'* { hand, how }
 *   'platelet-held'* { hand, n }  'carried-on'* { hand }
 *   'plug-start'                  'blocked'
 *   'callback'                    'cannot-open'* { hand } (once)
 *   'platelets-done' { skipped }
 *
 * Cost: at most 10 chips (one draw each while seen, usually 5-8: the art's
 * chip, the kit's `world` program), the tray (1 draw), the aim ring (1 draw
 * while aimed); stock basic programs of the room marks. No allocation per
 * frame: scratch objects are module level, records are made at creation,
 * events allocate only when something happens.
 */
import * as THREE from 'three';

import { CUTAWAY, SECTION_PIECE } from '../bio/cutaway.js';
import { HANDS, REACH_BOX, reachCheck } from '../core/hands.js';
import { PLATELET_CREW, PLATELET_EVENT, createPlateletCrew } from '../sim/platelet-crew.js';
import { EYE_Y } from '../core/layout.js';
import { MARK_MATERIAL_PARAMS } from '../core/room-marks.js';
import { WORLD_MIX_UNIFORMS } from '../core/fade.js';
import { createWayPointer } from './hands-white.js';
import { getSessionState } from '../core/session-state.js';
import { handsSound } from '../audio/hands-sound.js';

const DEG = Math.PI / 180;

/** Sizes and feel values of the beat (metres, seconds). Every number is
 *  EXTRAPOLATION until a device check (adults first). */
export const PLATELETS_SLICE = Object.freeze({
	ids: Object.freeze({ chip: 'Plate_Chip_', press: 'Plate_CopyPress' }),
	/** Chips made (5 on the tray, the rest replace the ones that leave). */
	pool: 10,
	places: PLATELET_CREW.tray,
	/** The work point (`hands.comfortPoint` read into this part of the box:
	 *  front of the shoulder line, below E) so every tray place holds for
	 *  the eye at E and at E - 0.10. */
	work: Object.freeze({ front: Object.freeze([0.27, 0.33]), below: Object.freeze([0.3, 0.34]) }),
	/** The tray: chip centres `pitchM` apart in one row across, standing
	 *  `standM` in front of the tray's top; the tray turned `tiltDeg` from
	 *  lying flat towards the eye. */
	tray: Object.freeze({ pitchM: 0.065, standM: 0.022, widthM: 0.37, depthM: 0.1, thickM: 0.008, tiltDeg: 40 }),
	/** Grab sphere round a chip; a let-go this near its own tray place (and
	 *  not aimed) puts it back. */
	chip: Object.freeze({ grabM: 0.035, homeM: 0.05 }),
	/** AIMED: (b) the hand's target ray within `coneDeg` (kept to
	 *  `coneOutDeg`) of the patch; (a) the chip's drawn disc, `eyeK` times
	 *  its radius, overlaps the patch as seen from the eye. An aim seen in
	 *  the last `memoryS` counts at the let-go (the press that lets go may
	 *  jerk the hand). */
	aim: Object.freeze({ coneDeg: 8, coneOutDeg: 11, eyeK: 1.5, memoryS: 0.3 }),
	/** The glides (moving away from the face only: RC-15): onto the patch,
	 *  at `holdScale` of the hand's size, `liftM` towards the eye off the
	 *  cut face; out to the channel, then downstream `driftModelM` of the
	 *  model and gone (the sim's carry seconds). */
	glide: Object.freeze({ toPatchS: 0.6, holdScale: 0.35, liftM: 0.012, outS: 0.6, driftModelM: 0.12, goneFrom: 0.6 }),
	/** A replacing chip grows in at its tray place. */
	appearS: 0.35,
	/** Plug seconds over which the three on the patch shrink away under the
	 *  pale mass (the sim's `plug.pale` begins at 1 s). */
	coverS: Object.freeze([1, 3]),
	/** The announced crack (RC-15: the cue >= 2 s before) and its default
	 *  opening time when the section has no `cracked()`. */
	tearAfterS: 2.5,
	tearOpenS: 2.5,
	/** From the shut to the copy (PLAT.fbr.4 and .5 stand meanwhile). */
	callbackAfterS: 6,
	/** ONE neutral tick per placed platelet: [strength (the sim's), ms]. */
	tick: Object.freeze([PLATELET_CREW.haptic.tick, 20]),
	/** The aim ring round the far patch: gap beyond the patch, line width. */
	ring: Object.freeze({ gapM: 0.03, lineM: 0.005 }),
	/** The copy's stand-in press sphere. */
	pressM: 0.07,
	patchRadiusM: 0.025,
});

const FALLBACK_COLORS = Object.freeze({ lagoon: '#5FCFE0' });
const TRAY_COLOR = '#2E3A46';
const SIDES = ['left', 'right'];
/** Samples along the patch for the aim tests, along the piece for a carry. */
const NP = 9;
const NC = 25;

// ── Scratch (module level: no allocation per frame) ─────────────────────
const _v = new THREE.Vector3();
const _w = new THREE.Vector3();
const _o = new THREE.Vector3();
const _d = new THREE.Vector3();
const _e = new THREE.Vector3();
const _q = new THREE.Quaternion();
const Z_FWD = new THREE.Vector3(0, 0, -1);

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const smooth = (t) => t * t * (3 - 2 * t);
const r3 = (n) => Math.round(n * 1000) / 1000;

function safeCall(fn, a) {
	if (!fn) return undefined;
	try {
		return fn(a);
	} catch (err) {
		console.error('[PAGE_ERROR] hands platelets callback failed:', err);
		return undefined;
	}
}

/**
 * @param {{ hands: object, kit: object, section: object, heart?: object | null,
 *   onEvent?: ((e: object) => void) | null, renderer?: object | null,
 *   camera?: object | null }} o
 *   hands: the layer of src/core/hands.js; kit: src/bio/hands-kit2.js
 *   (`createPlateletChip`); section, heart: see the file comment; renderer,
 *   camera: for the live eye and the hands' target rays (the seat eye E and
 *   the eye test alone without them)
 */
export function createHandsPlatelets({ hands, kit, section, heart = null, onEvent = null, renderer = null, camera = null }) {
	if (!hands || typeof hands.addGrabbable !== 'function') throw new Error('hands-platelets: needs the hands layer (src/core/hands.js)');
	if (!kit || typeof kit.createPlateletChip !== 'function') throw new Error('hands-platelets: needs the hands kit 2 (src/bio/hands-kit2.js)');
	if (!section || typeof section.pointAt !== 'function' || typeof section.apply !== 'function' || typeof section.tear !== 'function') throw new Error('hands-platelets: needs a section with pointAt(x, out), tear() and apply(out)');
	const S = PLATELETS_SLICE;
	const TR = S.tray;
	const GL = S.glide;
	const AIM = S.aim;
	const EV = PLATELET_EVENT;
	const crackX = Number.isFinite(section.crackX) ? section.crackX : CUTAWAY.crackX;
	const ends = Array.isArray(section.ends) ? section.ends : [SECTION_PIECE.xMin, SECTION_PIECE.xMax];
	const patchR = section.patchRadiusM > 0 ? section.patchRadiusM : S.patchRadiusM;
	const lagoon = (kit.KIT_COLORS && kit.KIT_COLORS.lagoon) || FALLBACK_COLORS.lagoon;

	const crew = createPlateletCrew({ crackX });
	const G = crew.geometry;

	const owned = [];
	const material = (color, name) => {
		const m = new THREE.MeshBasicMaterial({ color, ...MARK_MATERIAL_PARAMS });
		m.name = name;
		owned.push(m);
		return m;
	};

	// ── The tray (tray frame: +X right, +Y up the slope, +Z towards the eye
	//    off its top; the origin on its top's middle) ───────────────────────
	const group = new THREE.Group();
	group.name = 'Plate_Root';
	group.visible = false;
	const tray = new THREE.Group();
	tray.name = 'Plate_Tray';
	group.add(tray);
	const plateGeo = new THREE.BoxGeometry(TR.widthM, TR.depthM, TR.thickM);
	plateGeo.translate(0, 0, -TR.thickM / 2);
	plateGeo.name = 'Plate_Tray_Geometry';
	owned.push(plateGeo);
	const plate = new THREE.Mesh(plateGeo, material(TRAY_COLOR, 'Plate_Tray_Material'));
	plate.name = 'Plate_Tray_Plate';
	tray.add(plate);
	/** The tray places, in the tray's frame; filled at `placeTray()` in the
	 *  root's frame as docks. */
	const places = [];
	for (let p = 0; p < S.places; p++) {
		const anchor = new THREE.Object3D();
		anchor.name = `Plate_Place_${p}`;
		anchor.position.set((p - (S.places - 1) / 2) * TR.pitchM, 0, TR.standM);
		tray.add(anchor);
		places.push({ p, anchor, chip: -1, dock: { position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), space: 'parent' } });
	}

	// ── The aim ring round the far patch (built at enter: it faces the eye) ─
	const ringMat = material(lagoon, 'Plate_AimRing_Material');
	let ring = null;
	/** The way on (T-013): its ring faces the live eye (`eye`, below). */
	const way = createWayPointer({ hands, parent: group, name: 'Plate', eye: (o) => eye(o) });
	/** Per hand, the finger buttons since its take: `armed` = it has been
	 *  open (a press of it lets the chip go), `closed` with the layer's two
	 *  values (T-013: the let-go press is this module's). */
	const btn = { left: { t: { closed: false, armed: false }, g: { closed: false, armed: false } }, right: { t: { closed: false, armed: false }, g: { closed: false, armed: false } } };
	function armFrom(hand) {
		const sq = hands.squeeze(hand);
		const b = btn[hand];
		b.t.closed = sq.trigger >= HANDS.closeAt;
		b.g.closed = sq.grip >= HANDS.closeAt;
		b.t.armed = b.g.armed = false;
	}
	/** A press of a button that has opened since the take (this frame's edge). */
	function letGoPress(hand) {
		const sq = hands.squeeze(hand);
		const b = btn[hand];
		let edge = false;
		for (let i = 0; i < 2; i++) {
			const x = i ? b.g : b.t;
			const v = i ? sq.grip : sq.trigger;
			const was = x.closed;
			x.closed = sq.tracked && (was ? v > HANDS.openAt : v >= HANDS.closeAt);
			if (x.armed && x.closed && !was) edge = true;
			if (!x.closed && v < HANDS.openAt) x.armed = true;
		}
		return edge;
	}

	// ── The chips ─────────────────────────────────────────────────────────
	/** state: 'gone' (hidden, free) | 'appear' | 'tray' | 'held' |
	 *  'toPatch' | 'onPatch' | 'carried' */
	const chips = [];
	for (let i = 0; i < S.pool; i++) {
		const art = kit.createPlateletChip();
		art.group.name = `Plate_Chip_${i}`;
		art.group.visible = false;
		group.add(art.group);
		const c = {
			i,
			id: `${S.ids.chip}${i}`,
			art,
			group: art.group,
			state: 'gone',
			place: -1,
			hold: -1,
			t: 0,
			active: -1,
			pendingHome: false,
			hand: null,
			from: new THREE.Vector3(),
			to: new THREE.Vector3(),
			end: new THREE.Vector3(),
			qFrom: new THREE.Quaternion(),
			qTo: new THREE.Quaternion(),
			scale0: 1,
			rec: null,
			spec: null,
		};
		chips.push(c);
	}

	// ── State ────────────────────────────────────────────────────────────
	let active = false;
	let registered = false;
	let frozen = false;
	let phase = 'off';
	let clock = 0;
	let tearAfter = S.tearAfterS;
	let callbackAfter = S.callbackAfterS;
	let tearAsked = false;
	let tearT = 0;
	let shutT = -1;
	let shown = false;
	let doneSent = false;
	let cannotSent = false;
	let skipped = false;
	/** The copy waits for a live view (a skip from the pause panel). */
	let wantCallback = false;
	let placeHand = null;
	let lastClock = undefined;
	const work = { front: 0, below: 0 };
	/** Per hand: the frame's aim, and the clock of its last aimed frame. */
	const aimed = { left: false, right: false };
	const aimedAt = { left: -Infinity, right: -Infinity };
	const aimTest = { left: { ray: false, eye: false }, right: { ray: false, eye: false } };
	const counts = { taken: 0, held: 0, carried: 0, putBack: 0, homes: 0, presses: 0, ticks: 0, aimRay: 0, aimEye: 0, letGoPresses: 0 };
	const log = [];
	/** World points of the patch (still section: written at enter). */
	const patchPts = [];
	for (let k = 0; k < NP; k++) patchPts.push(new THREE.Vector3());
	const patchMid = new THREE.Vector3();
	/** World points along the channel for a carry's hit (written at enter). */
	const chanPts = [];
	const chanX = new Float64Array(NC);
	for (let k = 0; k < NC; k++) chanPts.push(new THREE.Vector3());
	const eyeSeat = new THREE.Vector3();
	const pressProxy = new THREE.Object3D();
	pressProxy.name = 'Plate_CopyPressProxy';
	const pressDock = { position: new THREE.Vector3(), space: 'parent' };
	let pressRec = null;

	function say(what, action, extra) {
		const e = { type: 'hands', what, action: !!action, ...(extra || {}) };
		log.push(`${what}${action ? '*' : ''}${extra && extra.hand ? `:${extra.hand}` : ''}${extra && extra.n ? `:${extra.n}` : ''}`);
		if (log.length > 40) log.shift();
		if (onEvent) safeCall(onEvent, e);
	}

	const chipById = (id) => {
		for (let i = 0; i < chips.length; i++) if (chips[i].id === id) return chips[i];
		return null;
	};
	const live = () => active && !frozen && registered;
	const placing = () => crew.out.phase === 'PLACE';

	/** The live eye: the XR camera while presenting, else the camera, else E. */
	function eye(out) {
		if (renderer && renderer.xr && renderer.xr.isPresenting) return renderer.xr.getCamera().getWorldPosition(out);
		if (camera) return camera.getWorldPosition(out);
		return out.copy(eyeSeat);
	}
	/** The hand's target ray (world): true if known. */
	function rayOf(hand, origin, dir) {
		if (!renderer || !renderer.xr) return false;
		const grip = hands.gripOf(hand);
		if (!grip) return false;
		for (let i = 0; i < 2; i++) {
			if (renderer.xr.getControllerGrip(i) !== grip) continue;
			const ray = renderer.xr.getController(i);
			ray.getWorldPosition(origin);
			ray.getWorldQuaternion(_q);
			dir.copy(Z_FWD).applyQuaternion(_q);
			return true;
		}
		return false;
	}

	// ── Placement ────────────────────────────────────────────────────────
	function placeTray() {
		hands.comfortPoint(_v, 0);
		work.front = clamp(REACH_BOX.shoulderBackM - _v.z, S.work.front[0], S.work.front[1]);
		work.below = clamp(EYE_Y - _v.y, S.work.below[0], S.work.below[1]);
		// The chips' centres at the work point; the tray under them, its top
		// turned towards the eye.
		tray.rotation.set(-(90 - TR.tiltDeg) * DEG, 0, 0);
		tray.position.set(0, EYE_Y - work.below, REACH_BOX.shoulderBackM - work.front);
		_v.set(0, 0, TR.standM).applyEuler(tray.rotation);
		tray.position.sub(_v);
		tray.updateMatrixWorld(true);
		group.updateWorldMatrix(true, false);
		group.localToWorld(eyeSeat.set(0, EYE_Y, 0));
		for (const pl of places) {
			// Root-frame dock: the place, the chip's face turned to the eye.
			tray.localToWorld(pl.dock.position.copy(pl.anchor.position));
			group.worldToLocal(pl.dock.position);
			const m = new THREE.Matrix4().lookAt(new THREE.Vector3(0, EYE_Y, 0), pl.dock.position, THREE.Object3D.DEFAULT_UP);
			pl.dock.quaternion.setFromRotationMatrix(m);
		}
	}

	/** The far patch and the channel, in world metres (the section is still). */
	function readSection() {
		for (let k = 0; k < NP; k++) section.pointAt(G.patch[0] + ((G.patch[1] - G.patch[0]) * k) / (NP - 1), patchPts[k]);
		section.pointAt((G.patch[0] + G.patch[1]) / 2, patchMid);
		for (let k = 0; k < NC; k++) {
			chanX[k] = ends[0] + 0.01 + ((ends[1] - ends[0] - 0.02) * k) / (NC - 1);
			if (section.lumenAt) section.lumenAt(chanX[k], chanPts[k]);
			else section.pointAt(chanX[k], chanPts[k]);
		}
		// The ring: round the patch, facing the eye (set-up: allocates).
		if (!ring) {
			const half = patchPts[0].distanceTo(patchPts[NP - 1]) / 2 + patchR + S.ring.gapM;
			const geo = new THREE.RingGeometry(half - S.ring.lineM, half, 64);
			geo.name = 'Plate_AimRing_Geometry';
			owned.push(geo);
			ring = new THREE.Mesh(geo, ringMat);
			ring.name = 'Plate_AimRing';
			ring.visible = false;
			group.add(ring);
		}
		group.worldToLocal(ring.position.copy(patchMid));
		ring.lookAt(eye(_e));
	}

	// ── The aim tests ────────────────────────────────────────────────────
	const chipR = (kit.PLATELET_CHIP && kit.PLATELET_CHIP.a) || 0.015;
	const kitChipRadius = () => chipR;
	/** Per hand: where along the patch (0..1) the last aim pointed. */
	const aimShare = { left: 0.5, right: 0.5 };
	const _mat = new THREE.Matrix4();
	/** Smallest angle (radians) from a ray (origin o, unit dir d) to the
	 *  patch's samples, and the share 0..1 along the patch where it is. */
	let bestShare = 0.5;
	function angleToPatch(o, d) {
		let best = Infinity;
		for (let k = 0; k < NP; k++) {
			_w.copy(patchPts[k]).sub(o);
			const l = _w.length();
			if (!(l > 1e-6)) continue;
			const a = Math.acos(clamp(_w.dot(d) / l, -1, 1)) - Math.atan(patchR / l);
			if (a < best) {
				best = a;
				bestShare = k / (NP - 1);
			}
		}
		return best;
	}
	/** Is the chip a hand carries aimed at the patch? (a) by the eye, (b) by
	 *  the hand's ray. Writes aimTest[hand]; returns the share or -1. */
	function aimOf(c, hand, keep) {
		const t = aimTest[hand];
		t.ray = t.eye = false;
		let share = -1;
		if (rayOf(hand, _o, _d)) {
			const a = angleToPatch(_o, _d);
			if (a <= (keep ? AIM.coneOutDeg : AIM.coneDeg) * DEG) {
				t.ray = true;
				share = bestShare;
			}
		}
		eye(_o);
		c.group.getWorldPosition(_v);
		_d.copy(_v).sub(_o);
		const dist = _d.length();
		if (dist > 1e-4) {
			_d.multiplyScalar(1 / dist);
			const rho = Math.atan((AIM.eyeK * kitChipRadius() * c.group.scale.x) / dist);
			const a = angleToPatch(_o, _d);
			if (a <= rho * (keep ? 1.25 : 1)) {
				t.eye = true;
				if (share < 0) share = bestShare;
			}
		}
		return share;
	}

	/** Model x on the channel nearest to where the hand let a chip go: its
	 *  ray if known, else the line from the eye through the chip. */
	function carryX(c, hand) {
		if (!rayOf(hand, _o, _d)) {
			eye(_o);
			c.group.getWorldPosition(_v);
			_d.copy(_v).sub(_o).normalize();
		}
		let best = Infinity;
		let x = G.endX;
		for (let k = 0; k < NC; k++) {
			_w.copy(chanPts[k]).sub(_o);
			const l = _w.length();
			const a = Math.acos(clamp(_w.dot(_d) / (l || 1), -1, 1));
			if (a < best) {
				best = a;
				x = chanX[k];
			}
		}
		// Never ON the patch: a chip that was not aimed is carried on.
		const W = G.plateletWidth;
		if (x >= G.patch[0] - 2 * W && x <= G.patch[1] + 2 * W) x = G.patch[1] + 3 * W;
		return x;
	}

	// ── The chips' places ────────────────────────────────────────────────
	function seatOnPlace(c, p) {
		const pl = places[p];
		pl.chip = c.i;
		c.place = p;
		c.state = 'appear';
		c.t = 0;
		c.hold = -1;
		c.group.visible = true;
		c.group.position.copy(pl.dock.position);
		c.group.quaternion.copy(pl.dock.quaternion);
		c.group.scale.setScalar(0.001);
		setActive(c, 0);
		if (registered) {
			hands.setDock(c.id, pl.dock);
			hands.home(c.id);
			c.group.scale.setScalar(0.001);
		}
	}
	function setActive(c, v) {
		const q = Math.round(clamp(v, 0, 1) * 40) / 40;
		if (q === c.active) return;
		c.active = q;
		c.art.setActive(q);
	}
	/** A tray place whose chip has left gets a new one. */
	function refill() {
		if (!placing() && crew.out.phase !== 'WAIT') return;
		for (const pl of places) {
			if (pl.chip >= 0) continue;
			for (const c of chips)
				if (c.state === 'gone') {
					seatOnPlace(c, pl.p);
					break;
				}
		}
	}
	function freePlace(c) {
		if (c.place >= 0 && places[c.place].chip === c.i) places[c.place].chip = -1;
		c.place = -1;
	}

	/** Out of the layer's hands: the module moves it from here. */
	function launch(c, hand) {
		if (registered) hands.setDock(c.id, null);
		freePlace(c);
		c.hand = hand;
		c.t = 0;
		c.from.copy(c.group.position);
		c.qFrom.copy(c.group.quaternion);
		c.scale0 = c.group.scale.x;
	}

	function toPatch(c, hand) {
		launch(c, hand);
		c.state = 'toPatch';
		c.hold = crew.out.placed - 1;
		holdPoint(c.hold, c.to);
		// Face the eye on the patch.
		eye(_e);
		group.worldToLocal(_e);
		const m = _mat.lookAt(_e, c.to, THREE.Object3D.DEFAULT_UP);
		c.qTo.setFromRotationMatrix(m);
	}
	/** Root-frame point where hold n lies on the patch (lifted to the eye). */
	function holdPoint(n, out) {
		section.pointAt(crew.out.holds.x[n], out);
		eye(_e);
		_w.copy(_e).sub(out).normalize();
		out.addScaledVector(_w, GL.liftM);
		return group.worldToLocal(out);
	}

	function carry(c, hand, x) {
		launch(c, hand);
		c.state = 'carried';
		if (section.lumenAt) section.lumenAt(x, c.to);
		else section.pointAt(x, c.to);
		group.worldToLocal(c.to);
		const x1 = Math.min(x + GL.driftModelM, ends[1] - 0.01);
		if (section.lumenAt) section.lumenAt(x1, c.end);
		else section.pointAt(x1, c.end);
		group.worldToLocal(c.end);
		c.qTo.copy(c.qFrom);
	}

	// ── Registration with the hands layer ───────────────────────────────
	for (const c of chips)
		c.spec = {
			id: c.id,
			object: c.group,
			radius: S.chip.grabM,
			// No press of the layer lets go: this module does, by a press of a
			// button that has opened since the take (T-013).
			sticky: 'keep',
			dock: null,
			enabled: () => live() && placing() && c.state === 'tray',
			onGrab: (hand, how) => {
				c.state = 'held';
				c.hand = hand;
				c.pendingHome = false;
				// The press that took it never lets it go: each button must open first.
				armFrom(hand);
				counts.taken++;
				say('platelet-taken', true, { hand, how });
			},
			onRelease: (hand, why) => {
				// Taken or still flying to the hand (a pull): Calm puts it back.
				if (why === 'calm' || why === 'hidden') {
					if (c.place >= 0 && (c.state === 'held' || c.state === 'tray')) {
						c.pendingHome = true;
						c.state = 'tray';
					}
					return;
				}
				if (c.state !== 'held') return;
				c.state = 'tray';
				// Not placing any more (the third held meanwhile, a skip):
				// back to its place (its dock: the layer eases it there).
				if (why !== 'open' || !placing() || frozen) return;
				// Aimed at the tear wins; else let go over its own place: put
				// back; else the flow carries it on.
				const recent = aimedAt[hand] >= clock - AIM.memoryS;
				log.push(`let-go:${hand}:${recent ? (aimTest[hand].ray ? 'ray' : 'eye') : 'none'}`);
				if (recent) {
					const x = G.patch[0] + (G.patch[1] - G.patch[0]) * aimShare[hand];
					const res = crew.release(clamp(x, G.patch[0], G.patch[1]));
					if (res === 1) {
						toPatch(c, hand);
						placeHand = hand;
						counts.held++;
						if (aimTest[hand].ray) counts.aimRay++;
						if (aimTest[hand].eye) counts.aimEye++;
						say('platelet-held', true, { hand, n: crew.out.placed });
						return;
					}
				}
				if (c.place >= 0 && c.group.position.distanceTo(places[c.place].dock.position) <= S.chip.homeM) {
					counts.putBack++;
					return;
				}
				const cx = carryX(c, hand);
				const res = crew.release(cx);
				if (res === 2) {
					carry(c, hand, cx);
					counts.carried++;
					say('carried-on', true, { hand });
				}
			},
		};

	function register() {
		if (registered) return;
		registered = true;
		for (const c of chips) {
			c.rec = hands.addGrabbable(c.spec);
			if (c.place >= 0 && (c.state === 'tray' || c.state === 'appear')) {
				hands.setDock(c.id, places[c.place].dock);
				hands.home(c.id);
			}
		}
		if (heart && typeof heart.setPressHandler === 'function') heart.setPressHandler(pressed);
		else if (heart && heart.object) {
			heart.object.updateWorldMatrix(true, false);
			heart.object.getWorldPosition(pressDock.position);
			group.worldToLocal(pressDock.position);
			pressProxy.position.copy(pressDock.position);
			group.add(pressProxy);
			pressRec = hands.addGrabbable({
				id: S.ids.press,
				object: pressProxy,
				radius: heart.radius > 0 ? heart.radius : S.pressM,
				pull: true,
				dock: pressDock,
				enabled: () => live() && shown,
			});
		}
	}
	function unregister() {
		if (!registered) return;
		registered = false;
		for (const c of chips) {
			hands.removeGrabbable(c.id);
			c.rec = null;
		}
		if (pressRec) {
			hands.removeGrabbable(S.ids.press);
			pressRec = null;
			group.remove(pressProxy);
		}
		if (heart && typeof heart.setPressHandler === 'function') heart.setPressHandler(null);
	}

	/** A press on the copy: counted by the sim, changes nothing. */
	function pressed(hand) {
		if (!active || !shown) return;
		crew.press();
		counts.presses++;
		if (!cannotSent && !frozen) {
			cannotSent = true;
			say('cannot-open', true, { hand: hand || null });
		}
	}

	function covered() {
		return WORLD_MIX_UNIFORMS.uCalmGlass.value >= 1 || WORLD_MIX_UNIFORMS.uWorldFade.value >= 1 || getSessionState().visibility !== 'visible';
	}

	function showCallback() {
		if (shown) return;
		if (!crew.showCopy()) return;
		shown = true;
		if (heart && heart.showBlocked) safeCall(heart.showBlocked, crew.out.heart);
		say('callback', false);
	}

	function stripClock(force) {
		const key = crew.out.timeMode;
		if (!force && key === lastClock) return;
		lastClock = key;
		if (section.setStripClock) safeCall(section.setStripClock, key);
	}

	// ── Per frame ────────────────────────────────────────────────────────
	function update(dt, calm) {
		if (!active) return;
		const d = dt > 0 ? (dt < 0.1 ? dt : 0.1) : 0;
		frozen = !!calm || hands.enabled === false;
		if (!frozen) clock += d;

		// CALM: what a hand holds is let go (the layer does the same) and goes
		// back to its tray place: at once when nobody can see it, else eased
		// when the view is live again.
		if (frozen) for (const c of chips) if (c.rec && c.rec.hand) hands.release(c.id, 'calm');
		const unseen = covered();
		for (const c of chips) {
			if (!c.pendingHome || (c.rec && c.rec.hand)) continue;
			if (unseen && registered) {
				hands.home(c.id);
				c.pendingHome = false;
				counts.homes++;
			} else if (!frozen && registered) {
				hands.setDock(c.id, places[c.place].dock);
				c.pendingHome = false;
				counts.homes++;
			}
		}
		// The copy's stand-in press: a pull or a grab of the invisible proxy
		// is a press; it is put back at once.
		if (pressRec && (pressRec.state === 'pull' || pressRec.state === 'held')) {
			const hand = pressRec.hand;
			hands.release(S.ids.press, 'forced');
			hands.home(S.ids.press);
			pressed(hand);
		}

		// The announced crack, far: the module's own cue time.
		if (!frozen && !tearAsked && tearAfter !== null && clock >= tearAfter) askTear();
		if (tearAsked && !frozen) tearT += d;
		const cracked = tearAsked && (section.cracked ? !!safeCall(section.cracked) : tearT >= S.tearOpenS);

		// Where a carried chip would go.
		let ringOn = false;
		for (const side of SIDES) {
			const was = aimed[side];
			aimed[side] = false;
			if (frozen || !placing()) continue;
			const id = hands.heldBy(side);
			const c = id ? chipById(id) : null;
			if (!c || c.state !== 'held') continue;
			const share = aimOf(c, side, was);
			if (share >= 0) {
				aimed[side] = true;
				aimedAt[side] = clock;
				aimShare[side] = share;
				ringOn = true;
			}
		}
		if (ring) ring.visible = ringOn;
		// The let-go press (the layer's hold is 'keep'): after this frame's aim.
		if (!frozen && placing())
			for (const side of SIDES) {
				const id = hands.heldBy(side);
				const c = id ? chipById(id) : null;
				if (c && c.state === 'held' && letGoPress(side)) {
					counts.letGoPresses++;
					hands.release(c.id, 'open');
				}
			}

		// The sim.
		const o = crew.update(d, cracked, frozen);
		const ev = o.events;
		if (ev & EV.third) {
			phase = 'plug';
			// The rest are no longer takeable; a chip in a hand goes back.
			for (const c of chips) if (c.rec && c.rec.hand) hands.release(c.id, 'forced');
			say('plug-start', false);
		}
		if (ev & EV.cracked) phase = 'place';
		if (ev & EV.shut) {
			phase = 'blocked';
			shutT = 0;
			say('blocked', false);
		}
		if (o.tearVChanged || o.clotFillChanged) safeCall(section.apply, o);
		stripClock(false);
		if (o.haptic > 0 && placeHand) {
			hands.pulse(placeHand, S.tick[0], S.tick[1]);
			counts.ticks++;
		}
		if (crew.out.phase === 'BLOCKED' && !frozen && shutT >= 0) {
			shutT += d;
			if (!shown && (wantCallback || (callbackAfter !== null && shutT >= callbackAfter))) showCallback();
		}
		if (shown && heart && heart.update) safeCall(heart.update, o.heart);
		if (o.done && !doneSent) {
			doneSent = true;
			phase = 'done';
			say('platelets-done', false, { skipped });
		}

		refill();
		if (!frozen) animate(d);
		drawWay(frozen ? 0 : d, ringOn);
	}

	/** The way on (T-013): a chip on the tray while no hand carries one; the
	 *  far patch while one is carried and not aimed (the aim ring then). */
	function drawWay(d, aimedNow) {
		if (!way.what) return;
		if (frozen || way.what !== 'platelet' || !placing()) {
			way.draw(d, null);
			return;
		}
		let holder = null;
		for (const side of SIDES) {
			const id = hands.heldBy(side);
			const c = id ? chipById(id) : null;
			if (c && c.state === 'held') holder = side;
		}
		if (holder) {
			if (aimedNow) way.draw(d, null);
			else way.draw(d, patchMid, patchPts[0].distanceTo(patchPts[NP - 1]) / 2 + patchR, 'patch', holder);
			return;
		}
		// The chip nearest the tray's middle.
		let best = null;
		let bestD = Infinity;
		for (const c of chips) {
			if (c.state !== 'tray' || c.place < 0) continue;
			const dd = Math.abs(c.place - (places.length - 1) / 2);
			if (dd < bestD) {
				bestD = dd;
				best = c;
			}
		}
		if (!best) {
			way.draw(d, null);
			return;
		}
		best.group.getWorldPosition(_v);
		way.draw(d, _v, S.chip.grabM, best.id, 'both');
	}

	function animate(d) {
		const plugS = crew.out.plugSeconds;
		for (const c of chips) {
			switch (c.state) {
				case 'appear': {
					c.t += d / S.appearS;
					if (c.t >= 1) {
						c.t = 1;
						c.state = 'tray';
					}
					c.group.scale.setScalar(Math.max(0.001, smooth(c.t)));
					break;
				}
				case 'toPatch': {
					c.t = Math.min(1, c.t + d / GL.toPatchS);
					const k = smooth(c.t);
					c.group.position.lerpVectors(c.from, c.to, k);
					c.group.quaternion.slerpQuaternions(c.qFrom, c.qTo, k);
					c.group.scale.setScalar(c.scale0 + (GL.holdScale - c.scale0) * k);
					setActive(c, crew.out.holds.level[c.hold]);
					if (c.t >= 1) {
						c.state = 'onPatch';
						handsSound.put(c.group);
					}
					break;
				}
				case 'onPatch': {
					setActive(c, crew.out.holds.level[c.hold]);
					// The pale mass covers the three (the far story's own cells go on).
					const cover = plugS > S.coverS[0] ? clamp((plugS - S.coverS[0]) / (S.coverS[1] - S.coverS[0]), 0, 1) : 0;
					const gone = crew.out.blocked ? 1 : cover;
					c.group.scale.setScalar(Math.max(0.001, GL.holdScale * (1 - smooth(gone))));
					if (gone >= 1) c.group.visible = false;
					break;
				}
				case 'carried': {
					const total = PLATELET_CREW.carry.seconds;
					c.t = Math.min(total, c.t + d);
					if (c.t <= GL.outS) {
						const k = smooth(c.t / GL.outS);
						c.group.position.lerpVectors(c.from, c.to, k);
						c.group.scale.setScalar(c.scale0 + (GL.holdScale - c.scale0) * k);
					} else {
						const u = (c.t - GL.outS) / (total - GL.outS);
						c.group.position.lerpVectors(c.to, c.end, u);
						const fade = u > GL.goneFrom ? (u - GL.goneFrom) / (1 - GL.goneFrom) : 0;
						c.group.scale.setScalar(Math.max(0.001, GL.holdScale * (1 - smooth(fade))));
					}
					if (c.t >= total) {
						c.state = 'gone';
						c.group.visible = false;
					}
					break;
				}
				default:
					break;
			}
		}
	}

	function askTear() {
		if (tearAsked) return;
		tearAsked = true;
		tearT = 0;
		safeCall(section.tear);
		say('tear', false);
	}

	function enter(options = {}) {
		if (active) leave();
		const opt = options || {};
		tearAfter = opt.tearAfterS === null ? null : Number.isFinite(opt.tearAfterS) && opt.tearAfterS >= 0 ? opt.tearAfterS : S.tearAfterS;
		callbackAfter = opt.callbackAfterS === null ? null : Number.isFinite(opt.callbackAfterS) && opt.callbackAfterS >= 0 ? opt.callbackAfterS : S.callbackAfterS;
		crew.reset();
		clock = tearT = 0;
		shutT = -1;
		tearAsked = shown = doneSent = cannotSent = skipped = wantCallback = false;
		placeHand = null;
		lastClock = undefined;
		phase = 'wait';
		for (const key of Object.keys(counts)) counts[key] = 0;
		log.length = 0;
		for (const side of SIDES) {
			aimed[side] = false;
			aimedAt[side] = -Infinity;
		}
		if (section.prepare) safeCall(section.prepare);
		placeTray();
		readSection();
		for (const pl of places) pl.chip = -1;
		for (const c of chips) {
			c.state = 'gone';
			c.place = c.hold = -1;
			c.pendingHome = false;
			c.group.visible = false;
		}
		active = true;
		register();
		for (let p = 0; p < places.length; p++) {
			seatOnPlace(chips[p], p);
			chips[p].state = 'tray';
			chips[p].group.scale.setScalar(1);
		}
		group.visible = true;
		stripClock(true);
		return true;
	}

	function leave() {
		if (!active) return;
		for (const c of chips) if (c.rec && c.rec.hand) hands.release(c.id, 'removed');
		unregister();
		active = false;
		phase = 'off';
		group.visible = false;
		if (ring) ring.visible = false;
		way.set(null, 0);
		for (const c of chips) {
			c.state = 'gone';
			c.group.visible = false;
		}
		if (section.setStripClock) safeCall(section.setStripClock, null);
		lastClock = undefined;
		if (heart && heart.hide) safeCall(heart.hide);
	}

	function skip() {
		if (!active) return false;
		if (doneSent && phase === 'done') return true;
		for (const c of chips) if (c.rec && c.rec.hand) hands.release(c.id, 'forced');
		if (!tearAsked) {
			tearAsked = true;
			safeCall(section.tear);
		}
		crew.skip();
		skipped = true;
		safeCall(section.apply, crew.out);
		stripClock(true);
		// The tray: the chips stay where they rest (none takeable); the ones
		// in flight or on the patch are gone (the clot covers the patch).
		for (const c of chips)
			if (c.state === 'toPatch' || c.state === 'onPatch' || c.state === 'carried') {
				c.state = 'gone';
				c.group.visible = false;
			}
		if (ring) ring.visible = false;
		shutT = 0;
		wantCallback = true;
		showCallback();
		// The copy's overlay is on by the next frames; `done` now.
		phase = 'done';
		if (!doneSent) {
			doneSent = true;
			say('platelets-done', false, { skipped: true });
		}
		return true;
	}

	function reachRows() {
		const rows = [];
		for (const pl of places) {
			const p = new THREE.Vector3();
			pl.anchor.updateWorldMatrix(true, false);
			pl.anchor.getWorldPosition(p);
			const slack = S.chip.grabM + HANDS.nearM;
			rows.push({ id: pl.anchor.name, slackM: r3(slack), ...reachCheck(p, slack) });
		}
		return rows;
	}

	const api = {
		group,
		enter,
		leave,
		skip,
		update,
		tearNow: askTear,
		/** The lesson may cue the copy earlier than `callbackAfterS`. */
		showCopy: showCallback,
		reachRows,
		crew,
		/** The way on (T-013): the lesson's hint for the act it waits for. */
		hint: (what, level) => way.set(what, level),
		parts: { tray, plate, places, chips, get ring() {
			return ring;
		}, pressProxy },
		get active() {
			return active;
		},
		get done() {
			return doneSent;
		},
		get phase() {
			return phase;
		},
		get result() {
			return crew.out.facts;
		},
		status() {
			const o = crew.out;
			return {
				active,
				phase,
				simPhase: o.phase,
				cracked: o.cracked,
				placed: o.placed,
				plugSeconds: r3(o.plugSeconds),
				clotFill: r3(o.clotFill),
				tearV: r3(o.tearV),
				flow: r3(o.flow),
				blocked: o.blocked,
				timeMode: o.timeMode,
				callback: r3(o.callback),
				heart: { shown: o.heart.shown, overlayLevel: r3(o.heart.overlayLevel), motion: r3(o.heart.motion), beat: r3(o.heart.beat), labelKey: o.heart.labelKey },
				shown,
				done: doneSent,
				skipped,
				tearAsked,
				tray: { position: tray.position.toArray().map(r3), front: r3(work.front), below: r3(work.below) },
				chips: chips.map((c) => `${c.i}:${c.state}${c.place >= 0 ? `@${c.place}` : ''}${c.hold >= 0 ? `#${c.hold}` : ''}`),
				aimed: { left: aimed.left, right: aimed.right, ring: !!(ring && ring.visible) },
				aimTest: { left: { ...aimTest.left }, right: { ...aimTest.right } },
				facts: { ...o.facts },
				counts: { ...counts },
				way: way.status(),
				buttons: { left: { trigger: btn.left.t.armed, grip: btn.left.g.armed }, right: { trigger: btn.right.t.armed, grip: btn.right.g.armed } },
				log: log.slice(-24),
			};
		},
		dispose() {
			leave();
			if (group.parent) group.parent.remove(group);
			for (const x of owned) x.dispose();
			way.dispose();
			if (hands.features && hands.features.platelets === api) delete hands.features.platelets;
		},
	};
	if (hands.features) hands.features.platelets = api;
	return api;
}
