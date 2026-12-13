/**
 * @file Slice B, "you are the doctor": the rescue done BY HAND (owner:
 * xr-interaction-engineer; T-011 step 3f; D-056 (4) B, D-057, D-058 (2);
 * UI_RULES J.23 and J.25; bio review 2026-12-12 parts A.2, A.3 and the
 * rulings on M-13..M-16). Loaded ONLY with `hands=1`, in the hands layer's
 * lazy chunk (import it with the chunk name "hands"); a self-contained
 * module: it needs the layer (src/core/hands.js), the art's kit
 * (src/bio/hands-kit.js, passed in), the sim's logic (src/sim/rescue-v5.js)
 * and a small `section` object from whoever owns the far display.
 *
 * DO NEAR, SEE FAR. The tools stand on a STILL TRAY inside the seated reach
 * box of UI-70, on the midline (either hand), placed once at `enter()` from
 * the student's own reach (`hands.comfortPoint`); the lengthwise section far
 * away is the display: what the hand does on the tray happens there. ONE
 * thing stands on the tray at a time, the thing to act on; each step is
 * completed by the hand, one hand is always enough, nothing asks for
 * precision and nothing is scored by speed.
 *
 *   THE CALL     a pad with one key per digit of the emergency number, in
 *                its order from left to right (103: keys 1, 0, 3). POKE
 *                them in that order; any other key does nothing. The model
 *                clock started at the blockage, not at the call (bio M-13):
 *                how long the model's people waited is `waitMinutes` of
 *                `enter()`, never something the pad measures.
 *   THE WIRE     the guide-wire handle, its rail from left to right like
 *                the artery on the section. TAKE the torquer (either finger
 *                button) and PUSH it to the right in short strokes. Once
 *                taken it stays with that hand WHATEVER THE BUTTONS DO
 *                (held, opened, or pressed again at every stroke), until
 *                the hand moves away from the tool. The wire goes as far
 *                as the hand (gain 1 in the model's metres: 0.10 m of hand
 *                = 0.10 m of the sim's model = 2.5 mm of artery); coming
 *                back is free (the torquer slides back over the wire,
 *                which stays). A wire the model stops stops the torquer
 *                under the hand. One haptic tick per stroke, one neutral
 *                stop when it is across.
 *   THE BALLOON  the inflator. TAKE it (sticky, it sits in the fist); the
 *                squeeze is analog: the larger of the TRIGGER and the GRIP
 *                (T-013: a first-timer squeezes a thing in the hand with
 *                the whole hand), each counting once IT has been open (under
 *                the layer's 0.35, well above a resting finger) since the
 *                take; the needle follows the model's pressure, the hand
 *                feels the model's resistance. The needle in the green band for the hold
 *                (5 s in total, the finger may rest) opens the stent; LET
 *                GO and the balloon comes down and leaves, the stent stays,
 *                the flow returns.
 *   THE RESULT   `result`: { saved, savedClass, facts, skill }. `saved` is
 *                50 / 20 / 15 / 10, decided ONLY by `waitMinutes` (bio A.3);
 *                the hands change `facts` and `skill`, never `saved`. Stars
 *                are for `skill` only (the lesson's to draw, like the line
 *                RESC.tmpl.1). `facts` and `skill` are this module's own
 *                objects: the sim's, less what a pause caused (see CALM).
 *                Read THEM, never `out.facts` / `out.skill`.
 * Letting go: NO press puts the inflator down (T-013, as slice A since
 * af6309d: its hold is sticky 'keep'; with 'grip' the whole-hand squeeze
 * put the pump down in the middle of the hold and the needle fell). It goes
 * back to the tray when the flow is back, at Skip and in a pause. The
 * torquer, which never leaves its rail, is let go by moving the hand away
 * (its hold is sticky 'keep' too: no let-go and no second take at every
 * stroke). Progress is never lost by letting go.
 *
 * CALM (and the layer switched off): everything freezes (the sim is updated
 * with `calm`), the layer lets a held tool go where it is, the inflator is
 * put back on the tray under the complete glass (a covered swap, UI-10);
 * the torquer is on its rail anyway.
 * A PAUSE COSTS NOTHING, NOT EVEN A FLAG (bio build review 2026-12-12
 * defect 9; UI-22). A pause that takes the inflator out of a squeezing hand
 * leaves the needle up with nobody on the trigger: when the view is live
 * again it falls (the model is honest about that), and the sim counts a
 * band leave. That fall is the PAUSE's, not the hand's: no 'band-out' (and
 * no 'band-in' on its way down from above the band) is sent for it, it is
 * taken out of `result.facts.bandLeaves` and `result.skill.needleKept`, and
 * the needle's return into the band afterwards is no new try
 * (`result.facts.balloonTries`). The pause's fall ends when the needle is
 * under the band or when a hand's squeeze asks for the band again: from
 * then on every leave is the hand's own. The in-band seconds stand.
 *
 * SOUND (src/audio/hands-sound.js, the same lazy chunk): the gauge's tone
 * follows the live needle every frame (its in-band and above-band states
 * are the band's cue: nothing is played for band-in, band-out or the open
 * stent), one soft tap when the model stops the wire at a wall, all off at
 * `leave()`. Take, put and near are the hands layer's own events (the
 * world plays them); the flow's return is the section's (`flowReturn`).
 *
 * No text is drawn here except the pad's digits (pen strokes; the gauge's
 * digits are the art's). No allocation per frame: scratch objects are
 * module level, records are made at creation, events allocate only when
 * something happens.
 *
 * THE `section` INTERFACE (what the far display must do; the world passes
 * it in, the dev scene `?dev=hands-rescue` has the same adapter):
 *   x0                 number, optional: the upstream face of the drawn
 *                      piece in the sim's model metres (route V:
 *                      `cutFlow.ends[0]`); createRescue's `x0`
 *   prepareBlocked()   the artery as the rescue finds it: blocked, no tool
 *                      in it (a replay: the tools of the last run taken
 *                      out). Called by `enter()`: the picture may jump, so
 *                      call `enter()` under a cover or accept the cut
 *   apply(out)         draw the tools. `out` = the outputs of
 *                      src/sim/rescue-v5.js; called ONLY in frames in which
 *                      they changed (and once at `enter()`), by one of the
 *                      sim's two ways: (2) the story - `if
 *                      (out.toolsVChanged) setTools(out.toolsV)`, or (1)
 *                      direct - `out.art`, `out.tools`, `out.toolsStep`
 *   flowReturn()       optional; once, when the balloon has left (way 1; a
 *                      section on way 2 brings the flow back itself)
 *   reopen()           "Skip step": the end state at once (stent in,
 *                      balloon gone, flow back)
 *   setStripClock(key) optional; 'shortened' while the rescue runs (bio
 *                      A.2: «Товчилсон», never "real time"), null from the
 *                      frame the flow comes back, and at `leave()`
 *
 *   const rescue = createHandsRescue({ hands, kit, section, strings, onEvent });
 *   parent.add(rescue.group);     // a STILL seat-frame parent at identity
 *   rescue.enter({ waitMinutes?, realHold?, start?, wireGain? }) -> boolean
 *       waitMinutes  minutes the model's people waited before the call
 *                    (0; the lesson's replay: 45, 120, 360)
 *       realHold     the real 20 s in the band instead of the shortened 5
 *       start        'call' (default) | 'wire' | 'balloon': a route that
 *                    places the wire, or has made the call, beforehand
 *       wireGain     model metres of wire per metre of hand (1)
 *   rescue.leave()                everything off; the section is left as
 *                                 it is (call `skip()` first for the end)
 *   rescue.skip() -> boolean      the section reopened at once, `done` set,
 *                                 no skill claimed; under a page change
 *   rescue.update(dt, calm)       once per frame, AFTER the hands layer
 *   rescue.status() -> object     dev and audits (allocates)
 *   rescue.done                   the flow is back (or skipped)
 *   rescue.result                 { saved, savedClass, facts, skill }: the
 *                                 SAME objects, rewritten in place; `saved`
 *                                 and `savedClass` stand from `enter()` on
 *   rescue.active, rescue.step    'idle' | 'call' | 'called' | 'wire' |
 *                                 'ride' | 'balloon' | 'after' | 'flow' |
 *                                 'done'
 *   rescue.out                    the sim's live outputs of the run (read
 *                                 only: `bar`, `minutes`, `tooHigh`, ...;
 *                                 its `facts` / `skill` are the RAW counts)
 *   rescue.target() -> { what, object, radius, hand } | null
 *                                 the act the step waits for, for a
 *                                 wordless hint at the thing (the SAME
 *                                 object every call): 'poke' the next key,
 *                                 'take' the torquer or the inflator,
 *                                 'push' the torquer to the right,
 *                                 'squeeze' the trigger, 'open' it again
 * Events, `onEvent({ type: 'hands', what, action, ... })` (`action` true =
 * the student's own deliberate act, UI-77; marked * here):
 *   'call-key'* { hand, digit, index }  'called' { hand, waitMinutes }
 *   'wire-taken'* { hand, how }         'wire-across'* { hand, strokes }
 *   'balloon-in'                        'balloon-taken'* { hand, how }
 *   'band-in'  'band-out' (never for a  'stent-open'* { hand }
 *   pause's fall: see CALM)
 *   'let-down'                          'flow-back'
 *   'rescue-done' { skipped, saved }
 * ('called' comes with the last 'call-key', which is the act; a step that
 * waits for a state event counts its act as src/lesson/hands-beats.js does.)
 * ('balloon-in' and 'let-down' are the sim's own counted moments: the
 * balloon is in place and the gauge live; the hand has let the pressure
 * down. A pre-placed wire reports 'wire-across' with `placed: true`.)
 */
import * as THREE from 'three';

import { HANDS, REACH_BOX, reachCheck } from '../core/hands.js';
import { RESCUE_EVENT, createRescue } from '../sim/rescue-v5.js';
import { EMERGENCY_NUMBER } from '../lesson/emergency.js';
import { EYE_Y } from '../core/layout.js';
import { MARK_MATERIAL_PARAMS } from '../core/room-marks.js';
import { WORLD_MIX_UNIFORMS } from '../core/fade.js';
import { getSessionState } from '../core/session-state.js';
import { handsSound } from '../audio/hands-sound.js';

const DEG = Math.PI / 180;

/** Sizes and feel values of the slice (metres, seconds; UI_RULES J.25).
 *  Every number is EXTRAPOLATION until DC-095 (adults first). */
export const RESCUE_SLICE = Object.freeze({
	ids: Object.freeze({ key: 'Rescue_Key_', wire: 'Rescue_Wire', inflator: 'Rescue_Inflator' }),
	/** The WORK POINT, where the palm is when it works: `hands.comfortPoint`
	 *  on the midline, read into this part of the reach box (front of the
	 *  shoulder line, below E) so that every place on the tray holds for the
	 *  eye at E and at E - 0.10, and the upright inflator's gauge stays under
	 *  the L3 UI band from both (J.25 ruling 2): the student's own reach
	 *  moves the tray in depth, hardly in height. */
	work: Object.freeze({ front: Object.freeze([0.27, 0.33]), below: Object.freeze([0.3, 0.33]) }),
	/** The handles stand `beyondM` beyond the work point (a hand takes a
	 *  thing from its near side: placed AT the palm's place the tray would
	 *  come nearer with every replay); the tray's top lies `dropM` under it:
	 *  low, so that a handle standing on it is at the palm's height and the
	 *  tool's top is far under the eye line. */
	tray: Object.freeze({ beyondM: 0.03, dropM: 0.13, widthM: 0.47, depthM: 0.2, thickM: 0.008, centreZ: -0.03 }),
	/** The pad: key centres `pitchM` apart (the poke spheres of two keys
	 *  never overlap: 2 x (touchM + the layer's fingertip) < pitchM), caps
	 *  `capM`, the panel turned `tiltDeg` from lying flat towards the eyes,
	 *  its middle `riseM` above the tray (on a foot) and `aheadM` beyond the
	 *  work point; the lit pad is seen for `calledBeatS` before the wire
	 *  handle comes. */
	keypad: Object.freeze({ pitchM: 0.09, capM: 0.07, touchM: 0.03, tiltDeg: 40, riseM: 0.09, aheadM: 0.075, digitM: 0.045, lineM: 0.0044, insetK: 0.84, calledBeatS: 0.8 }),
	/** The wire: model metres of wire per metre of hand; grab sphere round
	 *  the torquer; the hand that took it has let it go when it is `leaveM`
	 *  off the place it took it at (across the rail) or beyond the rail's
	 *  ends; a stroke is over, and the next one bites, only when the
	 *  hand has come back `backlashM` (a hand that trembles does not feed
	 *  the wire); the tick of a stroke and the stop when the wire is across
	 *  [strength, ms]. */
	wire: Object.freeze({ gain: 1, grabM: 0.06, leaveM: 0.25, backlashM: 0.012, tick: Object.freeze([0.4, 20]), stop: Object.freeze([0.7, 45]) }),
	/** The inflator: grab sphere round its handle; its base on the tray, a
	 *  little nearer than the work point (`nearM`: steeper under the eye);
	 *  a button squeezes only after it has been this open since the take
	 *  (the layer's own open value; T-013: 0.2 never came back for a finger
	 *  resting on the trigger);
	 *  settling into the fist and back upright; the resistance is pulsed
	 *  (UI-72: no pulse over 100 ms, a rest after `runS` of it); the stop
	 *  when the stent is open. */
	inflator: Object.freeze({ grabM: 0.055, restY: 0.062, nearM: 0.02, armBelow: HANDS.openAt, seatS: 0.12, unseatS: 0.3, dockDelayS: 0.25, resist: Object.freeze({ everyS: 0.1, ms: 30, runS: 5, restS: 0.3 }), open: Object.freeze([0.6, 40]) }),
});

/** Digits 0-9 as pen strokes on a 4 x 6 grid (x, y pairs; one array per
 *  stroke): drawn marks, never a font. */
const DIGIT_PATHS = [
	[[1, 0, 3, 0, 4, 1, 4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0]],
	[[1, 5, 2, 6, 2, 0]],
	[[0, 5, 1, 6, 3, 6, 4, 5, 4, 4, 0, 0, 4, 0]],
	[[0, 5, 1, 6, 3, 6, 4, 5, 4, 4, 3, 3, 4, 2, 4, 1, 3, 0, 1, 0, 0, 1], [3, 3, 1.6, 3]],
	[[3, 0, 3, 6, 0, 2, 4, 2]],
	[[4, 6, 0, 6, 0, 3.4, 3, 3.4, 4, 2.4, 4, 1, 3, 0, 1, 0, 0, 1]],
	[[3.6, 6, 1, 6, 0, 5, 0, 1, 1, 0, 3, 0, 4, 1, 4, 2.4, 3, 3.4, 0, 3.4]],
	[[0, 6, 4, 6, 1.6, 0]],
	[[1, 3, 0, 4, 0, 5, 1, 6, 3, 6, 4, 5, 4, 4, 3, 3, 1, 3, 0, 2, 0, 1, 1, 0, 3, 0, 4, 1, 4, 2, 3, 3]],
	[[0.4, 0, 3, 0, 4, 1, 4, 5, 3, 6, 1, 6, 0, 5, 0, 3.6, 1, 2.6, 4, 2.6]],
];

/** Kit colours (src/bio/hands-kit.js KIT_COLORS; these stand if the kit
 *  passed in has none): instrument hues only, no tissue colour. */
const FALLBACK_COLORS = Object.freeze({ card: '#E4E0D8', lagoon: '#5FCFE0', ink: '#1B2530', slate: '#6E8796' });
const TRAY_COLOR = '#2E3A46';

// ── Scratch (module level: no allocation per frame) ─────────────────────
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();
const _m = new THREE.Matrix4();
const ONE = new THREE.Vector3(1, 1, 1);

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const smooth = (t) => t * t * (3 - 2 * t);
const r3 = (n) => Math.round(n * 1000) / 1000;

/** One stroke a -> b of half width `hw` on the plane z, with square ends. */
function pushStroke(P, I, ax, ay, bx, by, hw, z) {
	const dx = bx - ax;
	const dy = by - ay;
	const l = Math.hypot(dx, dy) || 1;
	const ex = (dx / l) * hw;
	const ey = (dy / l) * hw;
	const nx = -ey;
	const ny = ex;
	const base = P.length / 3;
	P.push(ax - ex + nx, ay - ey + ny, z, bx + ex + nx, by + ey + ny, z, bx + ex - nx, by + ey - ny, z, ax - ex - nx, ay - ey - ny, z);
	I.push(base, base + 2, base + 1, base, base + 3, base + 2);
}

/** The pad's ink: every key's digit and its thin rim, one geometry. */
function inkGeometry(digits, K, z) {
	const P = [];
	const I = [];
	const u = K.digitM / 6;
	const hw = K.lineM / 2;
	const n = digits.length;
	for (let i = 0; i < n; i++) {
		const kx = (i - (n - 1) / 2) * K.pitchM;
		const paths = DIGIT_PATHS[Number(digits[i])];
		// centred on its own width (a "1" is narrow)
		let x0 = Infinity;
		let x1 = -Infinity;
		for (const p of paths)
			for (let q = 0; q < p.length; q += 2) {
				x0 = Math.min(x0, p[q]);
				x1 = Math.max(x1, p[q]);
			}
		const ox = kx - ((x0 + x1) / 2) * u;
		const oy = -3 * u;
		for (const p of paths) for (let q = 2; q < p.length; q += 2) pushStroke(P, I, ox + p[q - 2] * u, oy + p[q - 1] * u, ox + p[q] * u, oy + p[q + 1] * u, hw, z);
		// the rim: a square outline just outside the cap
		const r = K.capM / 2 + 0.0045;
		const rw = 0.0013;
		pushStroke(P, I, kx - r, -r, kx + r, -r, rw, z);
		pushStroke(P, I, kx + r, -r, kx + r, r, rw, z);
		pushStroke(P, I, kx + r, r, kx - r, r, rw, z);
		pushStroke(P, I, kx - r, r, kx - r, -r, rw, z);
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
	g.setIndex(I);
	g.computeBoundingSphere();
	g.name = 'Rescue_Keypad_Ink_Geometry';
	return g;
}

/**
 * @param {{ hands: object, kit: object, section: object,
 *   strings?: { EMERGENCY_NUMBER?: string, emergencyNumber?: string } | null,
 *   onEvent?: ((e: object) => void) | null }} o
 *   hands: the layer of src/core/hands.js; kit: the module
 *   src/bio/hands-kit.js (`createWireHandle`, `createInflator`,
 *   `KIT_COLORS`); section: see the file comment; strings: the ONE
 *   emergency number string (`emergencyValues()` of
 *   src/lesson/emergency.js; that constant when left out)
 */
export function createHandsRescue({ hands, kit, section, strings = null, onEvent = null }) {
	if (!hands || !kit || typeof kit.createWireHandle !== 'function' || typeof kit.createInflator !== 'function') throw new Error('hands-rescue: needs the hands layer and the hands kit');
	if (!section || typeof section.apply !== 'function') throw new Error('hands-rescue: needs a section with apply(out)');
	const S = RESCUE_SLICE;
	const K = S.keypad;
	const WR = S.wire;
	const IN = S.inflator;
	const E = RESCUE_EVENT;
	const digits = String((strings && (strings.EMERGENCY_NUMBER || strings.emergencyNumber)) || EMERGENCY_NUMBER).replace(/\D/g, '');
	if (digits.length < 2 || digits.length > 4) throw new Error(`hands-rescue: the emergency number needs 2-4 digits, got "${digits}"`);
	const tint = { ...FALLBACK_COLORS, ...(kit.KIT_COLORS || {}) };

	/** The marks' program (stock basic, fog, no map: src/core/room-marks.js),
	 *  so the pad and the tray add no program and are covered like the world. */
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
		owned.push(geometry, mat);
		return o;
	};

	// ── The tray and what stands on it (tray frame: +Y up, -Z away from
	//    the student, +X to the right; the origin on the tray's top) ───────
	const group = new THREE.Group();
	group.name = 'Rescue_Root';
	group.visible = false;
	const tray = new THREE.Group();
	tray.name = 'Rescue_Tray';
	group.add(tray);
	const plate = mesh(new THREE.BoxGeometry(S.tray.widthM, S.tray.thickM, S.tray.depthM), material(TRAY_COLOR, 'Rescue_TrayMaterial'), 'Rescue_Tray_Plate', tray);
	plate.position.set(0, -S.tray.thickM / 2, S.tray.centreZ);

	// The pad: a panel turned to the eyes, a cap and a digit per key.
	const pad = new THREE.Group();
	pad.name = 'Rescue_Keypad';
	pad.position.set(0, K.riseM, -K.aheadM);
	pad.rotation.x = -(90 - K.tiltDeg) * DEG;
	tray.add(pad);
	const nKeys = digits.length;
	const padW = (nKeys - 1) * K.pitchM + K.capM + 0.03;
	const panelMaterial = material(tint.slate, 'Rescue_Keypad_PanelMaterial');
	const panel = mesh(new THREE.BoxGeometry(padW, K.capM + 0.03, 0.012), panelMaterial, 'Rescue_Keypad_Panel', pad);
	panel.position.z = -0.007;
	// The foot it stands on (tray frame: upright, behind the panel's lower half).
	const foot = new THREE.Mesh(new THREE.BoxGeometry(padW - 0.03, K.riseM - 0.012, 0.04), panelMaterial);
	foot.name = 'Rescue_Keypad_Foot';
	foot.position.set(0, (K.riseM - 0.012) / 2, -K.aheadM - 0.022);
	tray.add(foot);
	owned.push(foot.geometry);
	mesh(inkGeometry(digits, K, 0.003), material(tint.ink, 'Rescue_Keypad_InkMaterial'), 'Rescue_Keypad_Ink', pad);
	const capGeometry = new THREE.PlaneGeometry(K.capM, K.capM);
	owned.push(capGeometry);
	const faceColor = new THREE.Color(tint.card);
	const litColor = new THREE.Color(tint.lagoon);
	const keys = [];
	for (let i = 0; i < nKeys; i++) {
		const kx = (i - (nKeys - 1) / 2) * K.pitchM;
		const face = new THREE.Mesh(capGeometry, material(tint.card, `Rescue_Key_${i}_Material`));
		face.name = `Rescue_Key_${i}`;
		face.position.set(kx, 0, 0.0015);
		pad.add(face);
		owned.push(face.material);
		// The poke sphere lies behind the cap and touches it from inside, so
		// the key answers when the fingertip is AT the cap, not in the air
		// before it.
		const anchor = new THREE.Object3D();
		anchor.name = `Rescue_Key_${i}_Touch`;
		anchor.position.set(kx, 0, 0.0015 - K.touchM);
		pad.add(anchor);
		keys.push({ id: `${S.ids.key}${i}`, index: i, digit: digits[i], face, anchor, pressed: false });
	}

	// The wire handle: its rail (the tool's -Z) to the student's right, the
	// torquer's stroke centred on the midline.
	const handle = kit.createWireHandle();
	const T = handle.travel;
	handle.setAdvance(0);
	const torquerZ0 = handle.carriage.position.z;
	const axisY = handle.carriage.position.y;
	handle.group.rotation.y = -Math.PI / 2;
	handle.group.position.set(-T / 2 + torquerZ0, 0, 0);
	handle.group.visible = false;
	tray.add(handle.group);
	/** What the layer takes for the torquer: an empty object on it. The
	 *  layer moves it with the hand; the torquer itself stays on its rail
	 *  and follows the hand along the rail only. */
	const wireHold = new THREE.Object3D();
	wireHold.name = 'Rescue_Wire_Hold';
	tray.add(wireHold);

	// The inflator, inside the object the layer carries: its own place in
	// that object is eased into the fist (the glove's `hold` anchor) and
	// back upright, so it sits right in either hand.
	const inflator = kit.createInflator();
	const pump = new THREE.Group();
	pump.name = 'Rescue_Inflator_Hold';
	/** Its place on the tray (the layer's dock; the tray's frame). */
	const pumpDock = { position: new THREE.Vector3(0, IN.restY, IN.nearM), quaternion: new THREE.Quaternion(), space: 'parent' };
	pump.position.copy(pumpDock.position);
	pump.visible = false;
	pump.add(inflator.group);
	tray.add(pump);
	const tool = inflator.group;
	const gripInverse = new THREE.Matrix4().compose(inflator.grip.position, inflator.grip.quaternion, ONE).invert();

	// ── State ────────────────────────────────────────────────────────────
	let sim = null;
	let out = null;
	let active = false;
	let registered = false;
	let step = 'idle';
	let waitMinutes = 0;
	let realHold = false;
	let gain = WR.gain;
	/** Share of the wire's travel per metre of hand. */
	let shareK = 0;
	let dialled = 0;
	let called = false;
	let beat = 0;
	/** The wire: its share (the sim's), the torquer's place on the rail and
	 *  the bite point (metres from the rail's start: the wire is fed only
	 *  beyond it), the hand's offset at the take. `strokeArmed`: the hand is
	 *  on its way back (the bite point comes back with it); false while a
	 *  stroke feeds. */
	let adv = 0;
	let slideM = 0;
	let high = 0;
	let offset = 0;
	/** Where the palm was at the take, across the rail (tray frame). */
	let takeY = 0;
	let takeZ = 0;
	let strokeArmed = true;
	let strokes = 0;
	let wireHand = null;
	/** Kept for the fork and the wall of a later section piece (the sim's
	 *  `branch` and `contact`): no fork is drawn tonight. */
	const branch = undefined;
	const contact = false;
	/** The balloon. */
	let pumpHand = null;
	/** Per button of the hand with the inflator: it has been open since the take. */
	const armed = { trigger: false, grip: false };
	let input = 0;
	let resistT = 0;
	let resistRun = 0;
	let resistRest = 0;
	let pendingHome = false;
	/** A PAUSE COSTS NOTHING (the file comment, CALM). `pauseFall`: a pause
	 *  took the inflator out of a hand with the needle up; its fall is not
	 *  the hand's. `pauseReturn`: such a fall took the needle out of the
	 *  band; its next entry is no new try. The two counts are what the sim
	 *  counted for pauses (taken out of `result`). */
	let pauseFall = false;
	let pauseReturn = false;
	let pauseLeaves = 0;
	let pauseTries = 0;
	let factKeys = [];
	let seatT = 1;
	let seatS = IN.seatS;
	let seated = false;
	const seatFromP = new THREE.Vector3();
	const seatFromQ = new THREE.Quaternion();
	const seatToP = new THREE.Vector3();
	const seatToQ = new THREE.Quaternion();
	const holds = { left: null, right: null };
	let done = false;
	let skipped = false;
	let shownAdvance = -1;
	let shownSlide = -1;
	let shownPressure = -1;
	let shownSqueeze = -1;
	const work = { front: 0, below: 0 };
	/** `facts` and `skill` are OWN objects, rewritten in place from the sim's
	 *  after every step of it, less what a pause caused. */
	const result = { saved: null, savedClass: null, facts: {}, skill: { wireNeverForced: null, rightBranch: null, needleKept: null } };
	const aim = { what: null, object: null, radius: 0, hand: null };
	const counts = { keys: 0, wrongKeys: 0, wireTakes: 0, ticks: 0, pumpTakes: 0, resist: 0, rests: 0, homes: 0 };
	const log = [];

	function say(what, action, extra) {
		log.push(what);
		if (log.length > 40) log.shift();
		if (!onEvent) return;
		try {
			onEvent({ type: 'hands', what, action: !!action, ...(extra || {}) });
		} catch (err) {
			console.error('[PAGE_ERROR] hands rescue event handler failed:', err);
		}
	}

	/** One thing on the tray: the thing to act on. */
	/** `result` as the sim counts it, less the leaves and tries of pauses. */
	function writeResult() {
		const f = out.facts;
		const mine = result.facts;
		for (let i = 0; i < factKeys.length; i++) mine[factKeys[i]] = f[factKeys[i]];
		mine.bandLeaves = f.bandLeaves - pauseLeaves;
		mine.balloonTries = f.balloonTries - pauseTries;
		const k = out.skill;
		result.skill.wireNeverForced = k.wireNeverForced;
		result.skill.rightBranch = k.rightBranch;
		result.skill.needleKept = k.needleKept === null ? null : mine.bandLeaves === 0;
		result.saved = out.saved;
		result.savedClass = out.savedClass;
	}

	function show() {
		pad.visible = foot.visible = step === 'call' || step === 'called';
		handle.group.visible = step === 'wire' || step === 'ride';
		pump.visible = step === 'balloon' || step === 'after' || step === 'flow' || (step === 'done' && !skipped);
	}

	function keyLook(k) {
		k.face.material.color.copy(k.pressed ? litColor : faceColor);
		k.face.scale.setScalar(k.pressed ? K.insetK : 1);
	}

	function placeTray() {
		hands.comfortPoint(_v, 0);
		work.front = clamp(REACH_BOX.shoulderBackM - _v.z, S.work.front[0], S.work.front[1]);
		work.below = clamp(EYE_Y - _v.y, S.work.below[0], S.work.below[1]);
		tray.position.set(0, EYE_Y - work.below - S.tray.dropM, REACH_BOX.shoulderBackM - work.front - S.tray.beyondM);
	}

	function drawWire() {
		if (adv !== shownAdvance) {
			shownAdvance = adv;
			handle.setAdvance(adv);
		}
		if (slideM !== shownSlide) {
			shownSlide = slideM;
			handle.setSlide(slideM / T);
		}
		// What the layer takes stands ON the torquer whenever the layer does
		// not carry it (also while a hand works on after a press that let go
		// in the layer: its next press near the torquer takes it again, and
		// that hand has no ray there).
		const g = registered ? hands.getGrabbable(S.ids.wire) : null;
		if (!g || (g.state !== 'held' && g.state !== 'pull')) wireHold.position.set(-T / 2 + slideM, axisY, 0);
	}

	function drawGauge() {
		if (out.pressure !== shownPressure) {
			shownPressure = out.pressure;
			inflator.setPressure(out.pressure);
		}
		if (input !== shownSqueeze) {
			shownSqueeze = input;
			inflator.setSqueeze(input);
		}
	}

	// ── The call ─────────────────────────────────────────────────────────
	function poke(key, hand) {
		if (!active || step !== 'call') return;
		const want = digits[dialled];
		// Any key but the next digit of the number: nothing.
		if (key.digit !== want) {
			counts.wrongKeys++;
			return;
		}
		// A number with a digit twice (112): either of its keys takes it.
		let target = key;
		if (target.pressed) {
			target = null;
			for (let i = 0; i < keys.length; i++)
				if (!keys[i].pressed && keys[i].digit === want) {
					target = keys[i];
					break;
				}
		}
		if (!target) return;
		target.pressed = true;
		keyLook(target);
		dialled++;
		counts.keys++;
		say('call-key', true, { hand, digit: want, index: dialled - 1 });
		if (dialled === digits.length) {
			called = true;
			step = 'called';
			beat = K.calledBeatS;
			say('called', false, { hand, waitMinutes });
		}
	}

	// ── The wire ─────────────────────────────────────────────────────────
	/** The palm's place along the rail (tray frame; `_v` then holds the
	 *  palm in that frame), or null. */
	function palmAlong(hand) {
		if (!hands.palm(hand, _v)) return null;
		tray.worldToLocal(_v);
		return _v.x;
	}
	function wireTaken(hand, how) {
		// The layer took it again for the hand that has it (a press while it
		// works, e.g. the grip at every stroke): nothing changes.
		if (wireHand === hand) return;
		wireHand = hand;
		const x = palmAlong(hand);
		// The torquer stays where it is under the hand that took it.
		offset = x === null ? 0 : x - slideM;
		takeY = x === null ? axisY : _v.y;
		takeZ = x === null ? 0 : _v.z;
		high = slideM;
		strokeArmed = true;
		counts.wireTakes++;
		say('wire-taken', true, { hand, how });
	}
	function wireReleased(hand, why) {
		// No press lets go in the layer (sticky 'keep', T-013): the torquer
		// never leaves its rail, so there is nothing to put down, and a student
		// who presses at every stroke must lose none. The hand that took it
		// keeps it until it moves away (update), a pause, or a lost controller
		// ('open' is still ignored, for a layer that would send it).
		if (hand !== wireHand || why === 'open') return;
		wireHand = null;
	}

	// ── The balloon ──────────────────────────────────────────────────────
	/** The glove's `hold` anchor of a hand (the art's glove; null with the
	 *  layer's stand-in: the tool then keeps the place it was taken at). */
	function holdAnchor(hand) {
		if (holds[hand] && holds[hand].parent) return holds[hand];
		let root = group;
		while (root.parent) root = root.parent;
		const glove = root.getObjectByName(hand === 'left' ? 'Hand_Left' : 'Hand_Right');
		holds[hand] = glove ? glove.getObjectByName('hold') || null : null;
		return holds[hand];
	}
	function pumpTaken(hand, how) {
		pumpHand = hand;
		// The press that took it never squeezes: each button must open first.
		armed.trigger = armed.grip = false;
		resistT = resistRun = resistRest = 0;
		pendingHome = false;
		const hold = holdAnchor(hand);
		seatFromP.copy(tool.position);
		seatFromQ.copy(tool.quaternion);
		if (hold) {
			// The tool's `grip` on the fist's `hold`, in the carried object's
			// frame: both ride the hand rigidly from now on, so this is fixed.
			hold.updateWorldMatrix(true, false);
			pump.updateWorldMatrix(true, false);
			_m.copy(pump.matrixWorld).invert().multiply(hold.matrixWorld).multiply(gripInverse);
			_m.decompose(seatToP, seatToQ, _s);
			seatT = 0;
			seatS = IN.seatS;
			seated = true;
		} else seated = false;
		counts.pumpTakes++;
		say('balloon-taken', true, { hand, how });
	}
	function pumpReleased(_hand, why) {
		pumpHand = null;
		armed.trigger = armed.grip = false;
		// Upright again inside the object that eases home.
		seatFromP.copy(tool.position);
		seatFromQ.copy(tool.quaternion);
		seatToP.set(0, 0, 0);
		seatToQ.identity();
		seatT = 0;
		seatS = IN.unseatS;
		seated = false;
		if (why === 'calm' || why === 'hidden') {
			pendingHome = true;
			// The pause took it out of the hand with the needle up (the hold
			// still counting): the fall that follows is the pause's.
			if (out.phaseIndex === 1 && out.gaugeLive && out.pressure > sim.geometry.zone[0]) pauseFall = true;
		}
	}
	/** Covered: nobody can see a swap (UI-10). */
	function covered() {
		return WORLD_MIX_UNIFORMS.uCalmGlass.value >= 1 || WORLD_MIX_UNIFORMS.uWorldFade.value >= 1 || getSessionState().visibility !== 'visible';
	}
	/** The inflator on its place on the tray AT ONCE (a covered frame, a
	 *  skip under a page change). */
	function homePump() {
		pendingHome = false;
		if (!registered) return;
		if (hands.holderOf(S.ids.inflator)) hands.release(S.ids.inflator, 'forced');
		if (hands.home(S.ids.inflator)) counts.homes++;
		tool.position.set(0, 0, 0);
		tool.quaternion.identity();
		seatT = 1;
		seated = false;
	}

	function register() {
		if (registered) return;
		registered = true;
		for (let i = 0; i < keys.length; i++) {
			const k = keys[i];
			hands.addTouchable({ id: k.id, object: k.anchor, radius: K.touchM, enabled: () => active && step === 'call', onTouch: (hand) => poke(k, hand) });
		}
		// Sticky 'keep' (T-013): no press lets a tool go in the layer.
		hands.addGrabbable({ id: S.ids.wire, object: wireHold, radius: WR.grabM, pull: true, sticky: 'keep', enabled: () => active && step === 'wire', onGrab: wireTaken, onRelease: wireReleased });
		hands.addGrabbable({
			id: S.ids.inflator,
			object: pump,
			radius: IN.grabM,
			center: inflator.grip.position,
			pull: true,
			sticky: 'keep',
			dock: pumpDock,
			dockDelayS: IN.dockDelayS,
			enabled: () => active && (step === 'balloon' || step === 'after' || step === 'flow'),
			onGrab: pumpTaken,
			onRelease: pumpReleased,
		});
		hands.home(S.ids.inflator);
	}
	function unregister() {
		if (!registered) return;
		registered = false;
		for (let i = 0; i < keys.length; i++) hands.removeTouchable(keys[i].id);
		hands.removeGrabbable(S.ids.wire);
		hands.removeGrabbable(S.ids.inflator);
	}

	function finish() {
		step = 'done';
		done = true;
		// Out of the hand: it eases back to its place on the tray.
		if (hands.holderOf(S.ids.inflator)) hands.release(S.ids.inflator, 'forced');
		say('rescue-done', false, { skipped: false, saved: out.saved });
	}

	function update(dt, calm) {
		if (!active) return;
		const paused = !!calm || getSessionState().calm || hands.enabled === false;
		const h = dt > 0 ? dt : 0;
		if (pendingHome) {
			if (covered()) homePump();
			else if (!paused) {
				// The pause ended without a cover (the layer was only switched
				// off): it eases home in view, as after any release.
				pendingHome = false;
				hands.setDock(S.ids.inflator, pumpDock);
			}
		}
		if (!paused && seatT < 1) {
			seatT = Math.min(1, seatT + h / seatS);
			const k = smooth(seatT);
			tool.position.lerpVectors(seatFromP, seatToP, k);
			tool.quaternion.slerpQuaternions(seatFromQ, seatToQ, k);
		}
		if (step === 'call' || step === 'done') return;
		if (step === 'called') {
			// The lit pad is seen, then the wire handle stands in its place.
			if (!paused) {
				beat -= h;
				if (beat <= 0) {
					step = 'wire';
					show();
				}
			}
			return;
		}

		// ── What the hands ask of the model in this frame ──────────────────
		let want = adv;
		let pushing = false;
		let holder = null;
		let squeeze = 0;
		if (step === 'wire') {
			// Nothing is in a hand after a pause (J.23 ruling 9).
			if (paused) wireHand = null;
			holder = wireHand;
			let x = null;
			if (holder && hands.palm(holder, _v)) {
				tray.worldToLocal(_v);
				const along = _v.x - offset;
				const dy = _v.y - takeY;
				const dz = _v.z - takeZ;
				if (dy * dy + dz * dz > WR.leaveM * WR.leaveM || along < -WR.leaveM || along > T + WR.leaveM) {
					// The hand has moved away from where it works: it has let go.
					wireHand = null;
					if (hands.holderOf(S.ids.wire) === holder) hands.release(S.ids.wire, 'forced');
					holder = null;
				} else x = _v.x;
			} else {
				// Nobody has it, or its controller is not tracked.
				holder = null;
				wireHand = null;
			}
			if (x !== null) {
				const target = clamp(x - offset, 0, T);
				if (target > high) {
					// Forward past the bite point: the torquer takes the wire along.
					want = adv + (target - high) * shareK;
					pushing = true;
				} else {
					// Back: the torquer slides over the wire, which stays. Once the
					// hand has come back the backlash the stroke is over: from
					// there the bite point comes back with the hand, so the next
					// push feeds from where the hand turns round.
					slideM = target;
					if (strokeArmed) high = target;
					else if (target < high - WR.backlashM) {
						strokeArmed = true;
						high = target;
					}
				}
			}
		} else {
			holder = hands.holderOf(S.ids.inflator);
			if (holder && !paused) {
				const sq = hands.squeeze(holder);
				if (!armed.trigger && sq.trigger < IN.armBelow) armed.trigger = true;
				if (!armed.grip && sq.grip < IN.armBelow) armed.grip = true;
				squeeze = Math.max(armed.trigger ? sq.trigger : 0, armed.grip ? sq.grip : 0);
			}
		}
		input = squeeze;
		// A hand asks for the band again: from here on the needle is the hand's.
		if (pauseFall && !paused && squeeze * sim.geometry.stop > sim.geometry.zone[0]) pauseFall = false;

		const o = sim.update(h, want, squeeze, paused, branch, contact);
		if (paused) return;

		if (step === 'wire') {
			if (pushing) {
				// As far as the MODEL let the wire go: a stopped wire stops the
				// torquer under the hand (which may run on; it picks the torquer
				// up again where it stands).
				const reached = o.phaseIndex === 0 ? o.wire : want < 1 ? want : 1;
				const moved = reached > adv ? reached - adv : 0;
				slideM = high + moved / shareK;
				high = slideM;
				if (moved > 0 && strokeArmed) {
					strokeArmed = false;
					strokes++;
					if (hands.pulse(holder, WR.tick[0], WR.tick[1])) counts.ticks++;
				}
			}
		}
		adv = o.wire;
		if (o.toolsChanged || o.toolsVChanged) section.apply(o);
		// The gauge's tone (src/audio/hands-sound.js: silent while it is not
		// live; its in-band and above-band states are the band's sound cue).
		handsSound.gauge(o.gaugeLive ? o.pressure : 0, o.zoneState, pump, sim.geometry.zone[0]);

		let ev = o.events;
		// The needle's fall after a pause is the pause's, not the hand's: no
		// band event for it, nothing of it in the result (bio build review 9).
		if (pauseFall) {
			if (ev & E.bandIn) {
				pauseTries++;
				ev &= ~E.bandIn;
			}
			if (ev & E.bandOut) {
				pauseLeaves++;
				pauseReturn = true;
				ev &= ~E.bandOut;
			}
			if (o.phaseIndex !== 1 || o.pressure <= sim.geometry.zone[0]) pauseFall = false;
		} else if (pauseReturn && ev & E.bandIn) {
			// Back in the band after a pause's fall: the same try goes on.
			pauseReturn = false;
			pauseTries++;
		}
		writeResult();
		if (ev) {
			if (ev & E.wallStop) handsSound.wireStop(handle.group);
			if (ev & E.wireAcross) {
				const hand = wireHand;
				const placed = step !== 'wire';
				step = 'ride';
				if (hand) {
					hands.pulse(hand, WR.stop[0], WR.stop[1]);
					wireHand = null;
					if (hands.holderOf(S.ids.wire)) hands.release(S.ids.wire, 'forced');
				}
				say('wire-across', !placed, { hand, strokes, placed });
			}
			if (ev & E.balloonIn) {
				step = 'balloon';
				show();
				say('balloon-in', false);
			}
			if (ev & E.bandIn) say('band-in', false);
			if (ev & E.bandOut) say('band-out', false);
			if (ev & E.stentOpen) {
				if (holder) hands.pulse(holder, IN.open[0], IN.open[1]);
				say('stent-open', true, { hand: holder });
			}
			if (ev & E.letDown) {
				step = 'after';
				say('let-down', false);
			}
			if (ev & E.flowBack) {
				step = 'flow';
				if (section.flowReturn) section.flowReturn();
				if (section.setStripClock) section.setStripClock(null);
				say('flow-back', false);
			}
		}

		drawWire();
		drawGauge();

		// The model's resistance in the squeezing hand: pulsed, with a rest.
		if (holder && step !== 'wire' && o.haptic > 0) {
			if (resistRest > 0) resistRest -= h;
			else {
				resistRun += h;
				resistT -= h;
				if (resistT <= 0) {
					resistT = IN.resist.everyS;
					if (hands.pulse(holder, o.haptic, IN.resist.ms)) counts.resist++;
				}
				if (resistRun >= IN.resist.runS) {
					resistRun = 0;
					resistRest = IN.resist.restS;
					counts.rests++;
				}
			}
		} else resistT = resistRun = resistRest = 0;

		if (step === 'flow' && o.flow >= 1) finish();
	}

	function enter(options = {}) {
		if (active) leave();
		const opt = options || {};
		waitMinutes = Number.isFinite(opt.waitMinutes) && opt.waitMinutes > 0 ? opt.waitMinutes : 0;
		realHold = !!opt.realHold;
		gain = opt.wireGain > 0 ? opt.wireGain : WR.gain;
		const start = opt.start === 'wire' || opt.start === 'balloon' ? opt.start : 'call';
		sim = createRescue({ x0: section.x0, calledAfterMinutes: waitMinutes, realHold });
		out = sim.out;
		shareK = gain / (sim.geometry.wireTo - sim.geometry.wireFrom);
		step = start === 'call' ? 'call' : start === 'wire' ? 'wire' : 'ride';
		called = start !== 'call';
		dialled = called ? digits.length : 0;
		beat = 0;
		adv = start === 'balloon' ? 1 : 0;
		slideM = high = offset = 0;
		strokeArmed = true;
		strokes = 0;
		wireHand = pumpHand = null;
		armed.trigger = armed.grip = false;
		input = resistT = resistRun = resistRest = 0;
		pendingHome = false;
		pauseFall = pauseReturn = false;
		pauseLeaves = pauseTries = 0;
		factKeys = Object.keys(out.facts);
		seatT = 1;
		seated = false;
		done = skipped = false;
		shownAdvance = shownSlide = shownPressure = shownSqueeze = -1;
		for (const key of Object.keys(counts)) counts[key] = 0;
		log.length = 0;
		for (let i = 0; i < keys.length; i++) {
			keys[i].pressed = called;
			keyLook(keys[i]);
		}
		placeTray();
		pump.position.copy(pumpDock.position);
		pump.quaternion.identity();
		pump.scale.set(1, 1, 1);
		tool.position.set(0, 0, 0);
		tool.quaternion.identity();
		inflator.setZone(out.zone[0], out.zone[1]);
		active = true;
		drawWire();
		drawGauge();
		register();
		group.visible = true;
		show();
		if (section.prepareBlocked) section.prepareBlocked();
		sim.reset();
		section.apply(out);
		if (section.setStripClock) section.setStripClock(out.labelKey);
		for (const key of Object.keys(result.facts)) delete result.facts[key];
		writeResult();
		return true;
	}

	function leave() {
		if (!active) return;
		unregister();
		active = false;
		step = 'idle';
		group.visible = false;
		wireHand = pumpHand = null;
		pendingHome = false;
		seatT = 1;
		seated = false;
		pump.position.copy(pumpDock.position);
		pump.quaternion.identity();
		tool.position.set(0, 0, 0);
		tool.quaternion.identity();
		handsSound.stop();
		if (section.setStripClock) section.setStripClock(null);
	}

	function skip() {
		if (!active) return false;
		if (done) return true;
		wireHand = null;
		if (hands.holderOf(S.ids.wire)) hands.release(S.ids.wire, 'forced');
		sim.skip();
		pauseFall = pauseReturn = false;
		writeResult();
		if (section.reopen) section.reopen();
		else section.apply(out);
		if (section.setStripClock) section.setStripClock(null);
		skipped = true;
		called = true;
		adv = 1;
		input = 0;
		step = 'done';
		done = true;
		// At once: the lesson calls this under its page change.
		homePump();
		show();
		say('rescue-done', false, { skipped: true, saved: out.saved });
		return true;
	}

	/** Reach rows (UI-70; allocates): each place a hand must come to, for
	 *  the eye at E and at E - 0.10. A grabbable's centre may stand its
	 *  radius + the layer's near distance beyond the palm's box; a key the
	 *  length of the pointing finger. */
	function reachRows() {
		const rows = [];
		const add = (id, object, slack, local) => {
			const p = new THREE.Vector3();
			if (local) p.copy(local);
			object.updateWorldMatrix(true, false);
			p.applyMatrix4(object.matrixWorld);
			rows.push({ id, slackM: r3(slack), ...reachCheck(p, slack) });
		};
		for (const k of keys) add(k.id, k.face, 0.098);
		add(`${S.ids.wire}:start`, tray, WR.grabM + HANDS.nearM, new THREE.Vector3(-T / 2, axisY, 0));
		add(`${S.ids.wire}:end`, tray, WR.grabM + HANDS.nearM, new THREE.Vector3(T / 2, axisY, 0));
		add(S.ids.inflator, tray, IN.grabM + HANDS.nearM, pumpDock.position.clone().add(inflator.grip.position));
		return rows;
	}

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
		target() {
			aim.what = aim.object = aim.hand = null;
			aim.radius = 0;
			if (!active) return null;
			if (step === 'call') {
				const want = digits[dialled];
				for (let i = 0; i < keys.length; i++)
					if (!keys[i].pressed && keys[i].digit === want) {
						aim.what = 'poke';
						aim.object = keys[i].face;
						aim.radius = K.capM / 2;
						return aim;
					}
				return null;
			}
			if (step === 'wire') {
				aim.what = wireHand ? 'push' : 'take';
				aim.object = wireHold;
				aim.radius = WR.grabM;
				aim.hand = wireHand;
				return aim;
			}
			if (step === 'balloon') {
				aim.what = !pumpHand ? 'take' : out.phaseIndex >= 2 ? 'open' : 'squeeze';
				aim.object = pump;
				aim.radius = IN.grabM;
				aim.hand = pumpHand;
				return aim;
			}
			return null;
		},
		/** The drawn parts (dev scene, audits; read only). */
		parts: { tray, plate, pad, foot, keys, handle, wireHold, inflator, pump },
		digits,
		reachRows,
		status() {
			const g = sim ? sim.geometry : null;
			return {
				active,
				step,
				digits,
				dialled,
				called,
				waitMinutes,
				realHold,
				done,
				skipped,
				tray: { position: tray.position.toArray().map(r3), front: r3(work.front), below: r3(work.below) },
				wire: {
					share: r3(adv),
					slideM: r3(slideM),
					biteM: r3(high),
					strokes,
					hand: wireHand,
					/** The layer's own hold (its sticky grab may be off while the hand still works). */
					layerHeld: registered ? hands.holderOf(S.ids.wire) : null,
					gain,
					/** Hand metres from the start to "across", and the strokes of the rail that is. */
					acrossM: g ? r3(g.crossShare / shareK) : null,
					strokesNeeded: g ? r3(g.crossShare / shareK / T) : null,
				},
				balloon: { hand: pumpHand, seated, input: r3(input), fingerArmed: armed.trigger || armed.grip, armed: { ...armed }, pressure: out ? r3(out.pressure) : null, zoneState: out ? out.zoneState : null, gaugeLive: out ? out.gaugeLive : null, heldS: out ? r3(out.held) : null, holdS: g ? g.holdSeconds : null, pendingHome, pause: { fall: pauseFall, leaves: pauseLeaves, tries: pauseTries } },
				phase: out ? out.phase : null,
				flow: out ? r3(out.flow) : null,
				labelKey: out ? out.labelKey : null,
				result: out ? { saved: result.saved, savedClass: result.savedClass, facts: { ...result.facts }, skill: { ...result.skill } } : null,
				counts: { ...counts },
				log: log.slice(-24),
			};
		},
		dispose() {
			leave();
			if (group.parent) group.parent.remove(group);
			for (const o of owned) o.dispose();
			if (hands.features && hands.features.rescue === api) delete hands.features.rescue;
		},
	};
	if (hands.features) hands.features.rescue = api;
	return api;
}
