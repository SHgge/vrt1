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
 *     onEvent?, renderer?, camera?, threads?, kit3?, aimFree? });
 *       threads, kit3  H7+ (below); aimFree(hand) optional -> boolean: the
 *                      hand's ray is free for the beat (not on a UI button)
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
 * H7+ "THE THREADS" (T-013, D-063; V6-OWNER-TRY-1 §3.2; bio review
 * 2026-12-13 owner-try-1 part 2.2; F-248, F-250). Only with the option
 * `threads: true` (and `kit3`, src/bio/hands-kit3.js); without it the beat
 * above is EXACTLY as it was (the sim made without threads, nothing below
 * built). With it the three holds spread along the patch and:
 *   THE CLUMP    after the third, the clump covers the crack BY ITSELF
 *                ('plugged' { closed 0.3, mm, text «0,6» }); then it WAITS
 *                (no assist, no thread) for the lesson's cue.
 *   MEASURE      aim at the throat (within `measure.coneDeg`; hint name
 *                'clot-measure') and press: the kit 2 marks close on the
 *                channel's edges with the sim's COMPUTED width on the plate
 *                ('measured'* { hand, moment 'plug' | 'shut', mm, text });
 *                at the shut the marks MEET with no plate (text null). No
 *                tick for a reading. After a skip there is no width at all.
 *   THE CUE      `openThreads()` (the lesson's, after FIBR.cap.1 / .2):
 *                the marks go, six anchor rings stand ON THE CLOT's cut face
 *                (three platelets, the mass, the two torn rims; later the
 *                threads' middles too). 'threads-open'.
 *   A THREAD     aim the ray at an anchor, press (trigger, grip or both;
 *                a resting finger re-arms), sweep to another anchor, let go
 *                ('thread-start'* { hand, anchor, onClot }; a trace follows
 *                the ray). Anchor -> other anchor: the thread forms along it
 *                ('thread-formed'* { hand, n, assisted: false }, ONE neutral
 *                tick in that hand, `tick`). Started off the clot, or let go
 *                on the lining / in open blood: NOTHING forms, the trace
 *                fades ('thread-refused'* { hand }, no tick, never "wrong";
 *                the lesson says FIBR.fbr.4 once). Let go on nothing: a
 *                cancel. Either hand alone is enough.
 *   THE ASSIST   no thread started for the sim's 4 s: one forms by itself
 *                ('thread-formed' { n, assisted: true }, action false, no
 *                tick). An idle hand ends EXACTLY like a busy one.
 *   STAGES       every pair: the sim plays a stage (3 s): the net weaves,
 *                the FLOW brings red cells that are caught (3 / 5 / 8 in
 *                all; 'red-held' { n } at the first), the clot grows and the
 *                web settles onto it; 'stage' { n, closed, mm, text }
 *                (0.5 «0,5», 0.7 «0,4», 0.85 «0,3»; TIME.note.1 by the lesson).
 *   THE SHUT     4 s after the third stage, BY ITSELF ('blocked'); any drag
 *                is cancelled; the copy then as above.
 *   The strip clock is 'model' (the lesson shows «Загвар» + NOTE.note.21)
 *   through the hand phase: never 'fast' («{R}× хурдан») while cells move.
 *   Calm: a running drag ends with no thread, every clock stands. Skip: the
 *   shut with six threads, the net and eight red cells at once; no width.
 * The `section` interface adds, with threads (all required then):
 *   frame             the Object3D of the drawn section's flow frame (the
 *                     web, the red cells and the marks are its children; x is
 *                     the model x, y up, z +0.0012 = the cut face)
 *   cutAt(x, out)     -> out: `cutawaySection(x, liveParams, out)` of
 *                     src/bio/cutaway.js with the story's LIVE params (the
 *                     drawn clot: lumenBottom, hc, r, yl, lumenTop, clotTop)
 *   redCellMaterial   optional: a red-cell material WITHOUT the flow motion
 *                     hook (held cells stand still); default the kit's
 * Added API: `plate.threads` (boolean), `plate.openThreads()` -> boolean,
 * `plate.target(what)` -> { what, position, radius } | null (the SAME object
 * every call; what = 'platelet' | 'clot-measure' | 'thread'), `plate.hint`
 * also takes 'clot-measure' (the throat) and 'thread' (the anchor to start
 * at, then the one to end at while a drag runs), `plate.parts.clot`,
 * `status().threads`. Cost with threads: +1 draw for the web (kit 3, all
 * anchors, threads and net in one), +1 for the held red cells, +2-3 for the
 * marks while shown.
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
import { PLATELET_CREW, PLATELET_EVENT, THREAD_RESULT, createPlateletCrew } from '../sim/platelet-crew.js';
import { EYE_Y } from '../core/layout.js';
import { MARK_MATERIAL_PARAMS } from '../core/room-marks.js';
import { TIME_BEAT } from './hands-time.js';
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

/**
 * H7+ (`threads: true` only; T-013, D-063; bio owner-try 2.2 ruling M, the
 * answers BQ-C1 / BQ-C2; V6 3.2; ART_BIBLE V.17.2). Sizes in the section
 * FRAME's units (`section.frame`, the flow frame: model metres) unless
 * named M (world metres) or Deg. Every number is EXTRAPOLATION until a
 * device check (DC-104, DC-105).
 */
export const PLATELETS_THREADS = Object.freeze({
	/** The sim's `across` span (a 2D spread of the anchors on the cut face),
	 *  in patch lengths. Where each held platelet holds, in the order they
	 *  held: along the patch (`holdU`, shares of it) and across (`holdA`,
	 *  shares of the span) - with the mass (0.5, 0.5) and the torn rims
	 *  (0 and 1, 0.5) a row of anchors spread ALONG the clot's face (at the
	 *  clump the clot is a thin crescent over the plaque's flank: height
	 *  gives little room), no two at one place, so a thread joins two
	 *  NEIGHBOURS a few centimetres apart (without threads the aimed place
	 *  along the patch decides it, as built). */
	acrossK: 0.5,
	holdU: Object.freeze([0.2, 0.8, 0.35]),
	holdA: Object.freeze([0.3, 0.7, 0.65]),
	/** The anchors lie on the clot's CUT FACE where it is drawn when the
	 *  clump has covered the crack: between shares `f0` .. `f1` of the
	 *  clot's height there, `z` in front of the face; the drawn clot is
	 *  scanned over `scan` (from the crack) for its part thicker than
	 *  `thick` x the lumen's radius (the first that spans `minSpan`). */
	face: Object.freeze({ f0: 0.3, f1: 0.8, z: 0.0012, scan: Object.freeze([-0.03, 0.21]), samples: 49, thick: Object.freeze([0.5, 0.35, 0.2]), minSpan: 0.03 }),
	/** THE POINTER (the hand's target ray): an anchor within `snapDeg` of
	 *  the ray lights (the generous snap); a ray ON the clot's cut face
	 *  lights the anchor nearest to it; the section counts as pointed at
	 *  within `wallK` x the lumen's radius round the channel (the lining
	 *  and the unbroken cap: no anchor there, a drag from or to there is
	 *  refused). */
	snapDeg: 4,
	wallK: 0.6,
	/** A refused or empty drag's trace fades over this long. */
	fadeS: 0.4,
	/** After each stage and at the shut the web SETTLES into the clot as it
	 *  is drawn now (each anchor keeps its place along the face and its
	 *  share of the clot's height there), eased over this long; never while
	 *  a drag runs (then after it). */
	settleS: 0.4,
	/** ONE neutral tick for a thread the HAND made (the sim's strength); none
	 *  for one that formed by itself, none for a refused drag, none at the
	 *  shut (bio 2.2, phase2 1.5). */
	tick: Object.freeze([PLATELET_CREW.haptic.tick, 20]),
	/** THE MEASURE at the throat (H6's marks, TIME_BEAT.marks: size, digits,
	 *  lift, open gap): the hand aims within `coneDeg` of the throat's middle
	 *  and presses; the marks close in `closeS`. */
	measure: Object.freeze({ coneDeg: 10, closeS: 0.25 }),
	/** Held red cells: lifted off the face; their small tumble (rad). */
	red: Object.freeze({ z: 0.0035, tumble: 0.5 }),
	/** The way ring round an anchor (world metres). */
	wayM: 0.012,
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
export function createHandsPlatelets({ hands, kit, section, heart = null, onEvent = null, renderer = null, camera = null, threads = false, kit3 = null, aimFree = null }) {
	if (!hands || typeof hands.addGrabbable !== 'function') throw new Error('hands-platelets: needs the hands layer (src/core/hands.js)');
	if (!kit || typeof kit.createPlateletChip !== 'function') throw new Error('hands-platelets: needs the hands kit 2 (src/bio/hands-kit2.js)');
	if (!section || typeof section.pointAt !== 'function' || typeof section.apply !== 'function' || typeof section.tear !== 'function') throw new Error('hands-platelets: needs a section with pointAt(x, out), tear() and apply(out)');
	const THR = threads === true;
	if (THR && (!kit3 || typeof kit3.createFibrinWeb !== 'function' || typeof kit3.createHeldRedCells !== 'function')) throw new Error('hands-platelets: threads need the hands kit 3 (src/bio/hands-kit3.js)');
	if (THR && typeof kit.createMeasureMarks !== 'function') throw new Error('hands-platelets: threads need the kit 2 measure marks');
	if (THR && (!section.frame || typeof section.cutAt !== 'function')) throw new Error('hands-platelets: threads need section.frame and section.cutAt(x, out)');
	const S = PLATELETS_SLICE;
	const TR = S.tray;
	const GL = S.glide;
	const AIM = S.aim;
	const EV = PLATELET_EVENT;
	const crackX = Number.isFinite(section.crackX) ? section.crackX : CUTAWAY.crackX;
	const ends = Array.isArray(section.ends) ? section.ends : [SECTION_PIECE.xMin, SECTION_PIECE.xMax];
	const patchR = section.patchRadiusM > 0 ? section.patchRadiusM : S.patchRadiusM;
	const lagoon = (kit.KIT_COLORS && kit.KIT_COLORS.lagoon) || FALLBACK_COLORS.lagoon;

	// H7+: the sim's `across` (a 2D spread of the anchors on the cut face).
	const acrossSpan = THR ? (PLATELET_CREW.patchMm[1] - PLATELET_CREW.patchMm[0]) * PLATELET_CREW.scale * PLATELETS_THREADS.acrossK : 0;
	const crew = THR ? createPlateletCrew({ crackX, threads: true, across: [0, acrossSpan] }) : createPlateletCrew({ crackX });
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
	const counts = { taken: 0, held: 0, carried: 0, putBack: 0, homes: 0, presses: 0, ticks: 0, aimRay: 0, aimEye: 0, letGoPresses: 0, threadTicks: 0 };
	/** What the sim's next tick is for ('platelet' | 'thread': H7+). */
	let tickFor = 'platelet';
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
					// H7+: each held platelet at its own place of the anchors' ring.
					const k = Math.min(2, crew.out.placed);
					const res = THR ? crew.release(G.patch[0] + (G.patch[1] - G.patch[0]) * PLATELETS_THREADS.holdU[k], acrossSpan * PLATELETS_THREADS.holdA[k]) : crew.release(clamp(x, G.patch[0], G.patch[1]));
					if (res === 1) {
						toPatch(c, hand);
						placeHand = hand;
						tickFor = 'platelet';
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
			if (tickFor === 'thread') counts.threadTicks++;
		}
		// H7+: the clump, the measure, the threads, the red cells, the shut.
		if (clot) clot.update(d, frozen, ev);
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
		// H7+: the throat ('clot-measure') and an anchor ('thread').
		if (clot && (way.what === 'clot-measure' || way.what === 'thread')) {
			const r = frozen ? 0 : clot.wayAt(way.what, _v);
			if (r > 0) way.draw(d, _v, r, clot.wayKey, clot.wayHand);
			else way.draw(d, null);
			return;
		}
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
		if (clot) clot.enter(opt);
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
		if (clot) clot.leave();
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
		// H7+: six threads, the net, eight red cells, the channel shut; no
		// width after a skip (the marks away, no measure from here).
		if (clot) clot.skip();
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

	const targetOut = { what: null, position: new THREE.Vector3(), radius: 0 };
	// H7+: the threads part (its own objects live in the section's frame).
	const clot = THR
		? createClotThreads({
				hands,
				kit,
				kit3,
				section,
				crew,
				acrossSpan,
				rayOf,
				aimFree,
				say,
				onHandThread: (hand) => {
					placeHand = hand;
					tickFor = 'thread';
				},
			})
		: null;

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
		/** H7+ (`threads: true`): the beat as extended, or not. */
		threads: THR,
		/** H7+: the lesson's cue that the threads may be drawn (after the
		 *  plug's measurement and FIBR.cap.1, FIBR.cap.2). False without
		 *  threads, before the clump has covered the crack, in Calm. */
		openThreads: () => (clot ? clot.openThreads() : false),
		/** H7+: where the act the lesson waits for is: 'platelet' (a chip on
		 *  the tray, or the patch while one is carried), 'clot-measure' (the
		 *  throat), 'thread' (the anchor to start at, or the one to end at
		 *  while a drag runs) -> { what, position (world), radius } or null.
		 *  The SAME object every call. */
		target(what) {
			let r = 0;
			if (clot && (what === 'clot-measure' || what === 'thread')) r = clot.wayAt(what, targetOut.position);
			else if (what === 'platelet' && placing()) {
				for (const c of chips)
					if (c.state === 'tray' && c.place === 2) {
						c.group.getWorldPosition(targetOut.position);
						r = S.chip.grabM;
					}
			}
			if (!(r > 0)) return null;
			targetOut.what = what;
			targetOut.radius = r;
			return targetOut;
		},
		parts: { tray, plate, places, chips, get ring() {
			return ring;
		}, pressProxy, get clot() {
			return clot ? clot.parts : null;
		} },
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
				threads: clot ? clot.status() : null,
				log: log.slice(-24),
			};
		},
		dispose() {
			leave();
			if (group.parent) group.parent.remove(group);
			for (const x of owned) x.dispose();
			way.dispose();
			if (clot) clot.dispose();
			if (hands.features && hands.features.platelets === api) delete hands.features.platelets;
		},
	};
	if (hands.features) hands.features.platelets = api;
	return api;
}

// ── H7+: the clot built in stages (`threads: true`; T-013, D-063) ──────────
const _po = new THREE.Vector3();
const _pd = new THREE.Vector3();
const _t1 = new THREE.Vector3();
const _t2 = new THREE.Vector3();
const _t3 = new THREE.Vector3();
const _a3 = [0, 0, 0];
/** No section under the pointer (the hand points at the room, the tray). */
const NONE = -2;
const ANCHOR_NAMES = ['hidden', 'idle', 'near', 'start'];

/**
 * The H7+ part of the beat (bio owner-try 2.2 ruling M): after the three
 * hold, the clump covers the crack BY ITSELF (the sim's pale window, drawn
 * closed share 0.3, event 'plugged'); the hand may measure the throat (C1);
 * on the lesson's cue (`openThreads`) the anchor marks stand on the clot's
 * cut face and the hand marks WHERE a fibrin thread forms: press at an
 * anchor, drag to a neighbour anchor, let go - the thread forms along the
 * drag (the sim's 0.6 s), ONE neutral tick in that hand. A drag that starts
 * or ends on the lining, the unbroken cap or in mid-stream forms nothing
 * (the trace fades; 'thread-refused', FIBR.fbr.4 once by the lesson; no
 * "wrong" cue). No drag for 4 s: one forms by itself (the sim's assist;
 * every student ends the same). After each pair the model's finer net and
 * the red cells the FLOW brings (3 / 5 / 8 in all, the sim's places on the
 * up- and downstream faces) and the narrowing (0.5 / 0.7 / 0.85); after the
 * third the channel shuts by itself (PLAT.fbr.3); the hand may measure
 * again (C6: the marks meet, no digits). The hand never places, pushes or
 * holds a red cell; nothing is scored, nothing rewards.
 */
function createClotThreads({ hands, kit, kit3, section, crew, acrossSpan, rayOf, aimFree, say, onHandThread }) {
	const T = PLATELETS_THREADS;
	const FC = T.face;
	const MK = TIME_BEAT.marks;
	const EV = PLATELET_EVENT;
	const out = crew.out;
	const G = crew.geometry;
	const NA = out.anchors.count;
	const NT = out.strands.count;
	const NC = out.caught.count;
	const NS = PLATELET_CREW.threads.stages;
	const NR = PLATELET_CREW.required;
	/** The first thread anchor (the sim's order: platelets, mass, rims, threads). */
	const A_THR = NR + 3;
	const frame = section.frame;
	const ends = Array.isArray(section.ends) ? section.ends : [SECTION_PIECE.xMin, SECTION_PIECE.xMax];
	const sec = {};

	let unit = 1;
	let web = null;
	let held = null;
	let far = null;
	let marks = null;
	/** Anchors: drawn place (frame units), laid yet, the mark's state
	 *  written (0 hidden .. 3 start), world place (this frame). */
	const drawn = new Float32Array(3 * NA);
	const laidA = new Uint8Array(NA);
	const stateA = new Int8Array(NA);
	const worldA = [];
	for (let i = 0; i < NA; i++) worldA.push(new THREE.Vector3());
	const woven = new Uint8Array(NS);
	/** The settle: base anchors' and held red cells' places from / to. */
	const fromA = new Float32Array(3 * NA);
	const toA = new Float32Array(3 * NA);
	const fromR = new Float32Array(3 * NC);
	const toR = new Float32Array(3 * NC);
	const settle = { t: -1, pending: false, moved: false };
	/** Red cells: the level drawn, their two places, their disc's tumble. */
	const redLv = new Float32Array(NC);
	const redTo = new Float32Array(3 * NC);
	const redFrom = new Float32Array(3 * NC);
	const redN = new Float32Array(3 * NC);
	for (let j = 0; j < NC; j++) {
		const h = (k) => {
			const v = Math.sin((j * 7 + k) * 127.1) * 43758.5453;
			return v - Math.floor(v);
		};
		redN[3 * j] = T.red.tumble * (h(1) - 0.5);
		redN[3 * j + 1] = T.red.tumble * (h(2) - 0.5);
		redN[3 * j + 2] = h(3) * 6;
	}
	let redShown = 0;
	/** sim x (s0..s1: the patch and the red cells' places) -> drawn x (d0..d1). */
	const map = { s0: 0, s1: 1, d0: 0, d1: 1 };
	const throat = { x: 0, top: 0, bottom: 0, r: 0, world: new THREE.Vector3() };
	const fist = () => ({ t: { closed: false, armed: false }, g: { closed: false, armed: false }, edge: false, edgeMask: 0, cls: NONE, hit: false, hx: 0, hy: 0, aimThroat: false });
	const fists = { left: fist(), right: fist() };
	/** The drag: its hand, the buttons that began it (1 trigger, 2 grip: it
	 *  ends when they are all open again - a grip held from before never
	 *  keeps it), the start anchor (-1 off the clot), the trace's ends. */
	const drag = { hand: null, mask: 0, from: NONE, sx: 0, sy: 0, ex: 0, ey: 0 };
	const trace = { level: 0, sx: 0, sy: 0, ex: 0, ey: 0 };
	/** The marks: mode 0 hidden, 1 open (aimed), 2 a reading stands. */
	const ms = { mode: 0, k: 0, text: '', H: 0 };
	const way = { key: null, hand: 'both' };
	const counts = { starts: 0, formedHand: 0, formedAssist: 0, refused: 0, cancels: 0, measures: 0, stages: 0 };
	const readings = [];
	let active = false;
	let laid = false;
	let plugged = false;
	let opened = false;
	let skipped = false;
	let openAfter = null;
	let sincePlug = 0;
	let sinceMeasure = -1;

	function build() {
		if (web) return;
		frame.updateWorldMatrix(true, false);
		unit = frame.getWorldScale(_t1).x || 1;
		web = kit3.createFibrinWeb({ unit });
		web.group.visible = false;
		frame.add(web.group);
		// The section's red-cell recipe (no new shader program, V.17.2): the
		// low disc (12 triangles; at the section's distance its outline does
		// not show). `section.redCellMaterial` must carry NO flow hook.
		const mat = section.redCellMaterial || null;
		held = kit3.createHeldRedCells({ unit, capacity: NC, lod: 'low', ...(mat ? { material: mat } : {}) });
		held.group.visible = false;
		frame.add(held.group);
		far = new THREE.Group();
		far.name = 'Plate_ClotMeasure';
		far.scale.setScalar(1 / unit);
		far.position.z = FC.z + MK.liftM / unit;
		frame.add(far);
		marks = kit.createMeasureMarks({ size: MK.size, glyphs: MK.glyphs });
		marks.group.visible = false;
		far.add(marks.group);
	}

	// ── Where things lie on the cut face ────────────────────────────────
	/** The drawn clot's thick span now (the anchors' room) and the map. */
	function lay() {
		let xa = NaN;
		let xb = NaN;
		for (let t = 0; t < FC.thick.length; t++) {
			xa = xb = NaN;
			for (let k = 0; k < FC.samples; k++) {
				const x = G.crackX + FC.scan[0] + ((FC.scan[1] - FC.scan[0]) * k) / (FC.samples - 1);
				section.cutAt(x, sec);
				if (sec.hc > FC.thick[t] * sec.r) {
					if (Number.isNaN(xa)) xa = x;
					xb = x;
				}
			}
			if (xb - xa >= FC.minSpan) break;
		}
		if (!(xb - xa > 1e-4)) {
			xa = G.patch[0];
			xb = G.patch[1];
		}
		let s0 = G.patch[0];
		let s1 = G.patch[1];
		for (let j = 0; j < NC; j++) {
			s0 = Math.min(s0, out.caught.x[j]);
			s1 = Math.max(s1, out.caught.x[j]);
		}
		map.s0 = s0;
		map.s1 = s1;
		map.d0 = xa;
		map.d1 = xb;
		laid = true;
		findThroat();
	}
	/** The point on the clot's cut face for the sim's (x, a). */
	function onFace(x, a, arr, o) {
		const u = clamp((x - map.s0) / (map.s1 - map.s0 || 1), 0, 1);
		const xd = map.d0 + (map.d1 - map.d0) * u;
		section.cutAt(xd, sec);
		const f = FC.f0 + (FC.f1 - FC.f0) * clamp(acrossSpan > 0 ? a / acrossSpan : 0.5, 0, 1);
		arr[o] = xd;
		arr[o + 1] = sec.lumenBottom + sec.hc * f;
		arr[o + 2] = FC.z;
	}
	/** The throat: where the drawn channel is narrowest over the clot. */
	function findThroat() {
		let best = Infinity;
		for (let k = 0; k < FC.samples; k++) {
			const x = G.crackX + FC.scan[0] + ((FC.scan[1] - FC.scan[0]) * k) / (FC.samples - 1);
			section.cutAt(x, sec);
			const open = sec.lumenTop - sec.clotTop;
			if (open < best - 1e-9) {
				best = open;
				throat.x = x;
			}
		}
		section.cutAt(throat.x, sec);
		throat.top = sec.lumenTop;
		throat.bottom = Math.min(sec.clotTop, sec.lumenTop);
		throat.r = sec.r;
		frame.updateWorldMatrix(true, false);
		frame.localToWorld(throat.world.set(throat.x, (throat.top + throat.bottom) / 2, FC.z));
	}
	function layAnchor(i) {
		if (i < A_THR) onFace(out.anchors.x[i], out.anchors.a[i], drawn, 3 * i);
		else {
			web.pointOnThread(i - A_THR, 0.5, _a3);
			drawn[3 * i] = _a3[0];
			drawn[3 * i + 1] = _a3[1];
			drawn[3 * i + 2] = _a3[2];
		}
		laidA[i] = 1;
		stateA[i] = 0;
		web.setAnchor(i, drawn[3 * i], drawn[3 * i + 1], drawn[3 * i + 2], 'hidden');
	}

	// ── The state ───────────────────────────────────────────────────────
	const threadsOn = () => opened && !skipped && out.phase === 'PLUG' && out.strands.formed < NT;
	const measurable = () => laid && !skipped && !drag.hand && ((plugged && !opened && out.phase === 'PLUG') || out.blocked);
	function joinedAB(i, j) {
		const s = out.strands;
		for (let n = 0; n < s.formed; n++) if ((s.a[n] === i && s.b[n] === j) || (s.a[n] === j && s.b[n] === i)) return true;
		return false;
	}
	const free = (i) => out.anchors.on[i] === 1 && laidA[i] === 1;
	/** A thread's own middle and one of its ends: a strand along half of it
	 *  (never suggested; the sim's assist still may, see the hand-back). */
	const along = (i, j) => (i >= A_THR && i - A_THR < out.strands.formed && (out.strands.a[i - A_THR] === j || out.strands.b[i - A_THR] === j)) || (j >= A_THR && j - A_THR < out.strands.formed && (out.strands.a[j - A_THR] === i || out.strands.b[j - A_THR] === i));
	const d2 = (i, j) => (drawn[3 * i] - drawn[3 * j]) ** 2 + (drawn[3 * i + 1] - drawn[3 * j + 1]) ** 2;
	/** The nearest unjoined anchor pair (the assist's rule, drawn): writes pair. */
	const pair = { a: -1, b: -1 };
	function nearestPair(from) {
		let best = Infinity;
		pair.a = pair.b = -1;
		for (let i = 0; i < NA; i++) {
			if (!free(i) || (from >= 0 && i !== from)) continue;
			for (let j = 0; j < NA; j++) {
				if (j === i || !free(j) || joinedAB(i, j) || along(i, j)) continue;
				const d = d2(i, j);
				if (d < 1e-10 || d >= best) continue;
				best = d;
				pair.a = i;
				pair.b = j;
			}
		}
		return pair.a >= 0;
	}

	// ── The settle (after a stage, at the shut) ─────────────────────────
	function beginSettle(now) {
		if (!laid) return;
		if (drag.hand && !now) {
			settle.pending = true;
			return;
		}
		settle.pending = false;
		for (let i = 0; i < A_THR; i++) {
			if (!laidA[i]) continue;
			fromA[3 * i] = drawn[3 * i];
			fromA[3 * i + 1] = drawn[3 * i + 1];
			fromA[3 * i + 2] = drawn[3 * i + 2];
			onFace(out.anchors.x[i], out.anchors.a[i], toA, 3 * i);
		}
		for (let j = 0; j < NC; j++) {
			if (!(redLv[j] >= 1)) continue;
			fromR[3 * j] = redTo[3 * j];
			fromR[3 * j + 1] = redTo[3 * j + 1];
			fromR[3 * j + 2] = redTo[3 * j + 2];
			onFace(out.caught.x[j], out.caught.a[j], toR, 3 * j);
			toR[3 * j + 2] = T.red.z;
		}
		settle.t = now ? T.settleS : 0;
		stepSettle(0);
	}
	/** One frame of the settle: the base anchors and the held red cells
	 *  eased; the threads follow their anchors in draw(); at its end the
	 *  net is laid again round the threads where they are now. */
	function stepSettle(d) {
		if (settle.t < 0) return;
		settle.t = Math.min(T.settleS, settle.t + d);
		const k = smooth(settle.t / T.settleS);
		for (let i = 0; i < A_THR; i++) {
			if (!laidA[i]) continue;
			for (let c = 0; c < 3; c++) drawn[3 * i + c] = fromA[3 * i + c] + (toA[3 * i + c] - fromA[3 * i + c]) * k;
			web.setAnchor(i, drawn[3 * i], drawn[3 * i + 1], drawn[3 * i + 2], ANCHOR_NAMES[stateA[i]]);
		}
		for (let j = 0; j < NC; j++) {
			if (!(redLv[j] >= 1)) continue;
			for (let c = 0; c < 3; c++) redTo[3 * j + c] = fromR[3 * j + c] + (toR[3 * j + c] - fromR[3 * j + c]) * k;
			held.setCell(j, redTo[3 * j], redTo[3 * j + 1], T.red.z, redN[3 * j], redN[3 * j + 1], 1, redN[3 * j + 2]);
		}
		settle.moved = true;
		if (settle.t >= T.settleS) settle.t = -1;
	}
	function moveMiddle(i) {
		const k = A_THR + i;
		web.pointOnThread(i, 0.5, _a3);
		drawn[3 * k] = _a3[0];
		drawn[3 * k + 1] = _a3[1];
		drawn[3 * k + 2] = _a3[2];
		web.setAnchor(k, _a3[0], _a3[1], _a3[2], ANCHOR_NAMES[stateA[k]]);
	}

	// ── Per frame: draw what the sim says ────────────────────────────────
	function draw() {
		if (!laid) return;
		frame.updateWorldMatrix(true, false);
		// The platelets', the mass's and the rims' anchors as they come on.
		for (let i = 0; i < A_THR; i++) if (!laidA[i] && out.anchors.on[i] === 1) layAnchor(i);
		// The threads (formed along their drag), each one's own anchor.
		const S = out.strands;
		for (let i = 0; i < S.formed; i++) {
			const a = S.a[i];
			const b = S.b[i];
			if (!laidA[a]) layAnchor(a);
			if (!laidA[b]) layAnchor(b);
			web.setThread(i, drawn[3 * a], drawn[3 * a + 1], drawn[3 * a + 2], drawn[3 * b], drawn[3 * b + 1], drawn[3 * b + 2], S.level[i]);
			// Its own anchor (its middle): laid once; moved with a settle
			// before a later thread that ends on it is laid.
			if (!laidA[A_THR + i]) layAnchor(A_THR + i);
			else if (settle.moved) moveMiddle(i);
		}
		if (settle.moved) {
			settle.moved = false;
			// At the settle's end the net is laid again round the threads.
			if (settle.t < 0)
				for (let k = 0; k < NS; k++) {
					if (!woven[k]) continue;
					web.weave(k + 1);
					web.setNetGrow(k + 1, out.net[k]);
				}
		}
		// The model's finer net round each stage's pair.
		for (let k = 0; k < NS; k++) {
			if (!(out.net[k] > 0)) continue;
			if (!woven[k]) {
				woven[k] = 1;
				web.weave(k + 1);
			}
			web.setNetGrow(k + 1, out.net[k]);
		}
		// The marks: on while the hand may draw, the lit and the started one.
		const showA = threadsOn();
		for (let i = 0; i < NA; i++) {
			if (!laidA[i]) continue;
			let st = 0;
			if (showA && out.anchors.on[i] === 1) {
				st = 1;
				if (drag.hand) {
					if (i === drag.from) st = 3;
					else if (fists[drag.hand].cls === i) st = 2;
				} else if (fists.left.cls === i || fists.right.cls === i) st = 2;
			}
			if (st !== stateA[i]) {
				stateA[i] = st;
				web.setAnchorState(i, ANCHOR_NAMES[st]);
			}
			frame.localToWorld(worldA[i].set(drawn[3 * i], drawn[3 * i + 1], drawn[3 * i + 2]));
		}
		// Red cells the FLOW brings: from upstream in the channel to their
		// places in the net (never the hand's).
		let n = 0;
		const C = out.caught;
		for (let j = 0; j < NC; j++) {
			const lv = C.level[j];
			if (lv > 0) n = j + 1;
			if (lv === redLv[j]) continue;
			if (!(redLv[j] > 0) && lv > 0) {
				onFace(C.x[j], C.a[j], redTo, 3 * j);
				redTo[3 * j + 2] = T.red.z;
				section.cutAt(C.fromX[j], sec);
				redFrom[3 * j] = C.fromX[j];
				redFrom[3 * j + 1] = sec.yl + ((j % 3) - 1) * 0.35 * sec.r;
				redFrom[3 * j + 2] = T.red.z;
			}
			redLv[j] = lv;
			const k = smooth(clamp(lv, 0, 1));
			held.setCell(j, redFrom[3 * j] + (redTo[3 * j] - redFrom[3 * j]) * k, redFrom[3 * j + 1] + (redTo[3 * j + 1] - redFrom[3 * j + 1]) * k, T.red.z, redN[3 * j], redN[3 * j + 1], 1, redN[3 * j + 2]);
		}
		if (n !== redShown) {
			redShown = n;
			held.setCount(n);
		}
	}

	// ── The hand: buttons and pointer ────────────────────────────────────
	/** Per button: a press counts only of a button that has been OPEN
	 *  (under the layer's 0.35) since the beat began or since Calm: a grip
	 *  held closed all along never blocks the trigger (T-013). */
	function readFist(side) {
		const f = fists[side];
		const sq = hands.squeeze(side);
		const tracked = !!(sq && sq.tracked);
		f.edge = false;
		f.edgeMask = 0;
		for (let i = 0; i < 2; i++) {
			const b = i ? f.g : f.t;
			const v = tracked ? (i ? sq.grip : sq.trigger) : 0;
			const was = b.closed;
			b.closed = tracked && (was ? v > HANDS.openAt : v >= HANDS.closeAt);
			if (b.armed && b.closed && !was) f.edgeMask |= 1 << i;
			if (!b.closed && v < HANDS.openAt) b.armed = true;
		}
		f.edge = f.edgeMask !== 0;
	}
	/** The drag's buttons still closed. */
	const dragDown = (f) => ((drag.mask & 1) !== 0 && f.t.closed) || ((drag.mask & 2) !== 0 && f.g.closed);
	function disarm() {
		for (const side of SIDES) {
			const f = fists[side];
			const sq = hands.squeeze(side);
			f.t.closed = !!(sq && sq.tracked) && sq.trigger >= HANDS.closeAt;
			f.g.closed = !!(sq && sq.tracked) && sq.grip >= HANDS.closeAt;
			f.t.armed = f.g.armed = false;
			f.edge = false;
			f.edgeMask = 0;
			f.cls = NONE;
		}
	}
	/** Where the hand's ray points: an anchor id (>= 0), -1 the section off
	 *  the clot (lining, cap, mid-stream), NONE elsewhere; the face hit; the
	 *  throat aimed. */
	function point(side) {
		const f = fists[side];
		f.cls = NONE;
		f.hit = false;
		f.aimThroat = false;
		if (aimFree && !aimFree(side)) return;
		if (hands.heldBy(side)) return;
		if (!rayOf(side, _po, _pd)) return;
		let best = -1;
		let bestA = Infinity;
		for (let i = 0; i < NA; i++) {
			if (stateA[i] <= 0) continue;
			_t1.copy(worldA[i]).sub(_po);
			const l = _t1.length();
			if (!(l > 1e-6)) continue;
			const a = Math.acos(clamp(_t1.dot(_pd) / l, -1, 1));
			if (a < bestA) {
				bestA = a;
				best = i;
			}
		}
		// The ray on the cut face's plane (the frame's z = FC.z).
		frame.worldToLocal(_t2.copy(_po));
		frame.worldToLocal(_t3.copy(_po).add(_pd)).sub(_t2);
		if (Math.abs(_t3.z) > 1e-9) {
			const s = (FC.z - _t2.z) / _t3.z;
			if (s > 0) {
				f.hit = true;
				f.hx = _t2.x + _t3.x * s;
				f.hy = _t2.y + _t3.y * s;
			}
		}
		if (measurable()) {
			_t1.copy(throat.world).sub(_po);
			const l = _t1.length();
			f.aimThroat = l > 1e-6 && Math.acos(clamp(_t1.dot(_pd) / l, -1, 1)) <= T.measure.coneDeg * DEG;
		}
		if (best >= 0 && bestA <= T.snapDeg * DEG) {
			f.cls = best;
			return;
		}
		if (!f.hit || f.hx < ends[0] || f.hx > ends[1]) return;
		section.cutAt(f.hx, sec);
		// ON the clot's cut face: the nearest anchor (the generous snap).
		if (best >= 0 && sec.hc > 0.1 * sec.r && f.hy >= sec.lumenBottom - 0.1 * sec.r && f.hy <= sec.clotTop + 0.1 * sec.r && f.hx >= map.d0 - 0.03 && f.hx <= map.d1 + 0.03) {
			f.cls = best;
			return;
		}
		if (f.hy >= sec.lumenBottom - T.wallK * sec.r && f.hy <= sec.lumenTop + T.wallK * sec.r) f.cls = -1;
	}

	// ── The thread gesture ───────────────────────────────────────────────
	function startDrag(side) {
		const f = fists[side];
		drag.hand = side;
		drag.mask = f.edgeMask;
		drag.from = f.cls;
		if (f.cls >= 0) {
			crew.beginThread(f.cls);
			drag.sx = drawn[3 * f.cls];
			drag.sy = drawn[3 * f.cls + 1];
		} else {
			drag.sx = f.hx;
			drag.sy = f.hy;
		}
		drag.ex = drag.sx;
		drag.ey = drag.sy;
		trace.level = 1;
		counts.starts++;
		say('thread-start', true, { hand: side, anchor: f.cls, onClot: f.cls >= 0 });
	}
	function traceTo() {
		trace.sx = drag.sx;
		trace.sy = drag.sy;
		trace.ex = drag.ex;
		trace.ey = drag.ey;
		web.setTrace(trace.sx, trace.sy, FC.z, trace.ex, trace.ey, FC.z, trace.level);
	}
	function finishDrag(end) {
		const hand = drag.hand;
		const from = drag.from;
		drag.hand = null;
		drag.from = NONE;
		let res = THREAD_RESULT.none;
		// From anchor to anchor: a thread; started or ended off the clot (on
		// the section): refused; a tap, or let go pointing off the section
		// after an anchor start: nothing.
		if (from >= 0 && end >= 0 && end !== from) res = crew.thread(from, end);
		else if (from === -1 || (from >= 0 && end === -1)) res = crew.thread(from, end === NONE ? -1 : end);
		else crew.cancelThread();
		if (res === THREAD_RESULT.formed) {
			counts.formedHand++;
			onHandThread(hand);
			trace.level = 0;
			web.clearTrace();
			say('thread-formed', true, { hand, n: out.strands.formed, assisted: false });
			return;
		}
		if (res === THREAD_RESULT.refused) {
			counts.refused++;
			say('thread-refused', true, { hand });
		} else counts.cancels++;
	}
	function cancelDrag() {
		if (!drag.hand) return;
		drag.hand = null;
		drag.from = NONE;
		crew.cancelThread();
		trace.level = 0;
		if (web) web.clearTrace();
	}
	function threadInput() {
		if (drag.hand) {
			const f = fists[drag.hand];
			// A lost hand ends it without a thread.
			const sq = hands.squeeze(drag.hand);
			if (!sq || !sq.tracked) {
				cancelDrag();
				return;
			}
			if (dragDown(f)) {
				if (f.cls >= 0 && f.cls !== drag.from) {
					drag.ex = drawn[3 * f.cls];
					drag.ey = drawn[3 * f.cls + 1];
				} else if (f.hit) {
					drag.ex = f.hx;
					drag.ey = f.hy;
				}
				traceTo();
				return;
			}
			finishDrag(f.cls);
			return;
		}
		for (const side of SIDES)
			if (fists[side].edge && fists[side].cls !== NONE) {
				startDrag(side);
				traceTo();
				return;
			}
	}

	// ── The measure (C1 at the plug, C6 at the shut) ─────────────────────
	function placeMarks(k) {
		const q = Math.round(k * MK.steps) / MK.steps;
		const g = MK.gapK * ms.H * (1 - q);
		marks.markA.position.set(throat.x * unit, throat.top * unit + g, 0);
		marks.markB.position.set(throat.x * unit, throat.bottom * unit - g, 0);
	}
	function openMarks() {
		findThroat();
		ms.H = 2 * throat.r * unit;
		const ty = throat.top * unit;
		const by = Math.min(throat.bottom * unit, ty - 1e-6);
		marks.setSpan(throat.x * unit, ty, throat.x * unit, by);
		marks.link.visible = false;
		marks.plate.visible = false;
		ms.mode = 1;
		ms.k = 0;
		placeMarks(0);
		marks.group.visible = true;
	}
	function hideMarks() {
		ms.mode = 0;
		ms.text = '';
		if (marks) marks.group.visible = false;
	}
	function takeReading(hand) {
		const w = crew.measure();
		if (!w || !w.available) return;
		if (ms.mode !== 1) openMarks();
		ms.mode = 2;
		ms.k = 0;
		ms.text = w.shown || '';
		marks.setValue(ms.text);
		marks.link.visible = true;
		// At the shut the marks meet and no digits stand (BQ-C2).
		marks.plate.visible = !!w.shown;
		const moment = out.blocked ? 'shut' : 'plug';
		const mm = w.shown ? r3(w.mm) : 0;
		readings.push({ moment, mm, text: w.shown });
		counts.measures++;
		if (moment === 'plug') sinceMeasure = 0;
		say('measured', true, { hand, moment, mm, text: w.shown });
	}
	function measureInput() {
		let aimed = false;
		for (const side of SIDES) {
			const f = fists[side];
			if (!f.aimThroat) continue;
			aimed = true;
			if (f.edge && ms.mode !== 2) {
				takeReading(side);
				return;
			}
		}
		if (ms.mode === 2) return;
		if (aimed && ms.mode === 0) openMarks();
		else if (!aimed && ms.mode === 1) hideMarks();
	}

	function openThreads() {
		if (!active || skipped) return false;
		const ok = crew.openThreads();
		if (ok && !opened) {
			opened = true;
			hideMarks();
			say('threads-open', false);
		}
		return ok;
	}

	// ── Per frame (after the sim) ────────────────────────────────────────
	function update(d, frozen, ev) {
		if (!active) return;
		if (ev & EV.plugged) {
			plugged = true;
			if (!laid) lay();
			sincePlug = 0;
			say('plugged', false, { closed: out.closed, mm: r3(out.width.mm), text: out.width.shown });
		}
		if (ev & EV.formed && ev & EV.assisted) {
			counts.formedAssist++;
			say('thread-formed', false, { n: out.strands.formed, assisted: true });
		}
		if (ev & EV.red) say('red-held', false, { n: out.caught.held });
		if (ev & EV.stage) {
			counts.stages++;
			say('stage', false, { n: out.stagesPlayed, closed: out.closed, mm: r3(out.width.mm), text: out.width.shown });
			beginSettle(false);
		}
		if (ev & EV.shut) {
			cancelDrag();
			hideMarks();
			findThroat();
			beginSettle(false);
		}
		if (!frozen) {
			if (settle.pending && !drag.hand) beginSettle(false);
			stepSettle(d);
		}
		draw();
		if (frozen) {
			// Calm: a drag ends without a thread; nothing counts; a button
			// held through it must open before it presses again.
			cancelDrag();
			disarm();
			return;
		}
		for (const side of SIDES) {
			readFist(side);
			point(side);
		}
		if (threadsOn()) threadInput();
		else cancelDrag();
		if (measurable()) measureInput();
		else if (ms.mode === 1) hideMarks();
		if (ms.mode === 2 && ms.k < 1) {
			ms.k = Math.min(1, ms.k + d / T.measure.closeS);
			placeMarks(ms.k);
		}
		if (!drag.hand && trace.level > 0) {
			trace.level = Math.max(0, trace.level - d / T.fadeS);
			if (trace.level > 0) web.setTrace(trace.sx, trace.sy, FC.z, trace.ex, trace.ey, FC.z, trace.level);
			else web.clearTrace();
		}
		// Free play only (`threadsAfterS`): the cue by itself.
		if (openAfter !== null && plugged && !opened && out.phase === 'PLUG') {
			sincePlug += d;
			if (sinceMeasure >= 0) sinceMeasure += d;
			if (sincePlug >= openAfter || sinceMeasure >= 1.5) openThreads();
		}
	}

	function enter(opt) {
		build();
		active = true;
		laid = plugged = opened = skipped = false;
		openAfter = opt && Number.isFinite(opt.threadsAfterS) && opt.threadsAfterS >= 0 ? opt.threadsAfterS : null;
		sincePlug = 0;
		sinceMeasure = -1;
		web.reset();
		web.group.visible = true;
		held.setCount(0);
		held.group.visible = true;
		redShown = 0;
		laidA.fill(0);
		stateA.fill(0);
		woven.fill(0);
		redLv.fill(0);
		settle.t = -1;
		settle.pending = settle.moved = false;
		drag.hand = null;
		drag.from = NONE;
		trace.level = 0;
		hideMarks();
		readings.length = 0;
		for (const key of Object.keys(counts)) counts[key] = 0;
		disarm();
	}
	function leave() {
		if (!active) return;
		cancelDrag();
		active = false;
		web.reset();
		web.group.visible = false;
		held.setCount(0);
		held.group.visible = false;
		redShown = 0;
		hideMarks();
	}
	function skip() {
		if (!active) return;
		skipped = true;
		cancelDrag();
		hideMarks();
		if (!laid) lay();
		draw();
		// The web into the shut clot at once (under the skip's cover).
		beginSettle(true);
		draw();
	}

	return {
		enter,
		leave,
		skip,
		update,
		openThreads,
		/** The way on: the throat ('clot-measure') or the anchor to start at
		 *  / end at ('thread'); world point into `outV`, returns the ring's
		 *  radius (0: nothing to mark now). */
		wayAt(what, outV) {
			if (!active) return 0;
			if (what === 'clot-measure') {
				if (!measurable() || ms.mode === 2) return 0;
				outV.copy(throat.world);
				way.key = 'throat';
				way.hand = 'both';
				return Math.max(0.03, throat.r * unit);
			}
			if (what !== 'thread' || !threadsOn()) return 0;
			let id = -1;
			if (drag.hand && drag.from >= 0) {
				if (nearestPair(drag.from)) id = pair.b;
				way.hand = drag.hand;
			} else if (!drag.hand && nearestPair(-1)) {
				id = pair.a;
				way.hand = 'both';
			}
			if (id < 0) return 0;
			outV.copy(worldA[id]);
			way.key = `anchor${id}`;
			return T.wayM;
		},
		get wayKey() {
			return way.key;
		},
		get wayHand() {
			return way.hand;
		},
		parts: {
			get web() {
				return web;
			},
			get held() {
				return held;
			},
			get marks() {
				return marks;
			},
			worldA,
			throat,
		},
		status() {
			const a = [];
			for (let i = 0; i < NA; i++) if (laidA[i]) a.push(`${i}:${ANCHOR_NAMES[stateA[i]]}`);
			return {
				laid,
				plugged,
				open: opened,
				on: threadsOn(),
				skipped,
				stage: out.stage,
				stagesPlayed: out.stagesPlayed,
				formed: out.strands.formed,
				closed: r3(out.closed),
				width: { mm: Number.isFinite(out.width.mm) ? r3(out.width.mm) : null, shown: out.width.shown, available: out.width.available },
				caught: out.caught.held,
				redShown,
				net: Array.from(out.net, r3),
				anchors: a,
				drag: { hand: drag.hand, from: drag.from },
				trace: r3(trace.level),
				marks: { mode: ms.mode, text: ms.text, shown: !!(marks && marks.group.visible), plate: !!(marks && marks.plate.visible) },
				throat: { x: r3(throat.x), top: r3(throat.top), bottom: r3(throat.bottom) },
				map: { s0: r3(map.s0), s1: r3(map.s1), d0: r3(map.d0), d1: r3(map.d1) },
				pointer: { left: fists.left.cls, right: fists.right.cls, aimThroat: { left: fists.left.aimThroat, right: fists.right.aimThroat } },
				readings: readings.slice(),
				counts: { ...counts },
				facts: { threadsHand: out.facts.threadsHand, threadsAssist: out.facts.threadsAssist, refused: out.facts.refused, widths: Array.from(out.facts.widths.subarray(0, out.facts.widthCount), r3) },
				web: web ? web.stats() : null,
				red: held ? held.stats() : null,
			};
		},
		dispose() {
			leave();
			if (!web) return;
			for (const o of [web.group, held.group, far]) o.removeFromParent();
			web.mesh.geometry.dispose();
			held.mesh.geometry.dispose();
		},
	};
}
