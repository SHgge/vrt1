/**
 * @file Slice C, "the twin experiment" (owner: xr-interaction-engineer;
 * T-011, D-056 (4) C, D-058 (3); UI_RULES J.23 and J.26; bio review
 * 2026-12-12 part A.4; SCRIPT 46.3). Loaded only with `hands=1`, in the hands
 * layer's lazy chunk. SELF-CONTAINED: it draws no text (digits only), plays
 * no sound and knows nothing of the lesson; the lesson gets events and
 * reads `result`.
 *
 * Bio's binding form: two identical twins aged 15, each STANDS FOR 100
 * PEOPLE. The student gives each twin 0 to 3 HEALTHY habit chips by hand
 * (one of each habit per twin; never a risk; age and heredity are fixed on
 * both: two clamped chips). Then the student pulls the age control: 50 years
 * pass. Result: for each twin a COUNT of its 100 and two arteries that
 * differ in DIRECTION only (the sim's effective age). The count is the
 * sim's (src/sim/twin-model.js `drawTwinGroup`): FIXED by the number of
 * habits since bio's ruling R-1 (D-059: 11 / 9 / 7 / 5 of 100), only WHO is
 * marked is drawn anew, and only by the student's own next run: the marks
 * NEVER re-shuffle by themselves (F-242). No output for one person, no
 * effective age shown as a number, never 0 and never 100.
 *
 * "DO NEAR, SEE FAR" (V5-HANDS-ON-STUDY B.0):
 *   NEAR  a still sloping TRAY inside the seated reach box of UI-70 (every
 *         interactive centre inside the PALM's box for the eye at E and at
 *         E - 0.10). Rows, from the student outwards: the AGE RAIL with its
 *         handle; the POOL (two chips of each of the three habits); the six
 *         SNAP SLOTS (three per twin, twin A on the left); a header row with
 *         each twin's drawn figure and its two clamped chips (age, family).
 *   FAR   the DISPLAY, 1.30 m from E, every part facing E: the two section
 *         models side by side at the eye line (M 50: the art's 40x model x
 *         1.25); ABOVE each a 10 x 10 grid of 100 drawn people (ONE
 *         InstancedMesh for all 200) with its count beside it in drawn
 *         digits; between the rows the age as drawn digits beside the age
 *         pictogram. The route's L3 UI band stays wholly UNDER the display,
 *         so the lesson's TWIN.fig.1 stands directly under the two arteries.
 *
 * ONE HAND IS ENOUGH. The verbs (the hands layer's, src/core/hands.js):
 *   CHIP    close the hand at a chip (or aim at it and press: it comes to
 *           the hand), carry it and let go at a free slot: it snaps in. No
 *           stretch is needed: a chip that COVERS a free slot as seen from
 *           the seat eye (up to 0.2 m in front of the board) glides into it
 *           when let go. Corner marks at the slot show where it will go; no
 *           marks: it eases back to its pool place. A slot refuses a second
 *           chip of a habit its twin already has. Chips may be moved or
 *           taken back until the pull starts.
 *   PULL    close the hand at the handle and move it along the rail (left
 *           to right, 0.30 m): the age runs 15 -> 65 with the hand, FORWARD
 *           ONLY, never faster than the whole travel in 2.5 s (so the change
 *           is seen), no precision: only the hand's travel along the rail
 *           counts and the stop takes the last 9 mm. The pull STARTS (the
 *           chips lock) after a deliberate 25 mm; let go before that and
 *           nothing happened. Let go later: it stays; take it again and go
 *           on. A haptic tick every ten years (seen: the age digits), a stop
 *           at 65. The lesson may hold the handle back (`setPullAllowed`).
 *   RESULT  0.3 s after the stop: the sim's marked people change SHAPE (a
 *           light tile behind the figure) and TONE (figure dark on light):
 *           never colour alone; the two counts appear. The handle eases home.
 *           The marks then stand still until the student's next run: no
 *           idle animation, nothing redrawn by a pause, a skip over a shown
 *           result or a call of the lesson.
 *   AGAIN   pull the handle again (the same 25 mm), or change a chip, or
 *           `rerun()`: under ONE cover (a world fade: never a reverse run in
 *           view) the arteries are 15 again, the marks and counts are gone;
 *           the chips stay; the pull goes on from under the cover. A NEW
 *           seed for every run.
 *   CALM    everything freezes; a held chip is let go and put back on its
 *           pool place (at once under the complete glass, else eased when the
 *           view is live); the handle is let go and stays on its rail with
 *           its progress (UI-22: a pause, not a reset).
 *
 * Cost (stats()): 15 draws while a result shows (2 sections, figures,
 * tiles, digits, age icon, tray, clamped chips, handle, 6 chips; 1 or 2
 * more for a moment: the corner marks), about 43 k triangles, of which
 * 2 x 18 k are the sections on ONE shared geometry; ONE new program (the
 * marks' stock basic program with instancing); one 8 x 1 palette texture.
 * Every other material is an existing program: the section model's, the
 * hands kit's `world`, the room marks'.
 *
 * No allocation per frame: every scratch object is module level or made at
 * set-up; event objects are made at events only.
 *
 *   const lab = createTwinLab({ hands, kit, makeSection?, onEvent?, cover? });
 *     hands        the layer of src/core/hands.js
 *     kit          src/bio/hands-kit.js (createHabitToken, KIT_COLORS)
 *     makeSection  ({ scale, twin, index }) -> the art's section API (what
 *                  `createCutawayModel({ layout: 'v31', scale, ring: false })`
 *                  returns): this module places and renames it. Without it
 *                  the module builds the two itself on one shared geometry
 *     onEvent      ({ type: 'hands', what, action?, ... }) => void
 *     cover        (swap) => Promise | void: runs `swap` in a COVERED frame
 *                  (the route's world fade with its level colour); default
 *                  `startWorldFade({ onSwap: swap })`
 *   lab.group      `Twin_Root`: add it to a still seat-frame parent at
 *                  identity (hidden until `enter`)
 *   lab.enter({ seed?, chips?: { A: [], B: [] }, keep?, pull? }) -> true
 *                  the tray and the display at age 15; `keep`: the chips and
 *                  the run count of the last visit stay; `pull: false`: the
 *                  handle is held back from the start. Shows at once: call
 *                  it in a covered swap
 *   lab.leave()    everything off, nothing registered with the layer
 *   lab.skip({ keep?, fresh? })   a finished run at once (call it under a
 *                  page change or a fade). A result that is ALREADY on the
 *                  display stays exactly as it is (same marks, no second
 *                  `result` event). Else: the default chips (twin A none,
 *                  twin B all three: the published contrast), or with `keep`
 *                  the chips that lie in the slots now. `fresh`: a new
 *                  finished run even over a shown result (other people
 *                  marked: only on the student's own request)
 *   lab.rerun(by)  after a result: the covered reset (see AGAIN)
 *   lab.setPullAllowed(on)   the lesson holds the handle back (a block on
 *                  the rail) until its line before the lever was shown
 *                  (TWIN.pan.2 is required before the lever: bio A.4)
 *   lab.update(dt, calm)   once per frame AFTER the hands layer
 *   lab.result     { hA, hB, chipsA, chipsB, maskA, maskB, sameChips,
 *                  unchanged, kA, kB, compare (compareTwins), runs, seed,
 *                  seconds, yearsPerSecond, skipped }: the SAME object,
 *                  written at every result; kA / kB null before the first.
 *                  chipsA / chipsB: WHICH habits each twin had in that run
 *                  (names in the sim's order: new arrays at every result);
 *                  maskA / maskB the same as bits (bit i = TWIN_MODEL
 *                  .habits[i]); sameChips: the two twins had IDENTICAL chips
 *                  (not merely the same number); unchanged: both twins had
 *                  the chips of the result before (a rerun without a change)
 *   lab.status()   dev and audits (allocates); lab.layoutReport() degrees
 *                  from E and E - 0.10 and the reach rows; lab.stats() cost
 *   flags (read only): active, phase ('off' | 'setup' | 'pull' | 'settle' |
 *     'result' | 'reset'), age, placed (chips in slots), runs, done (one
 *     result or skipped), held ('left' | 'right' | null: the handle),
 *     pullAllowed, clock ('stopped' | 'running' | 'result': the strip's
 *     clock, see the getter)
 *   events, `onEvent({ type: 'hands', what, ... })`; `action: true` on the
 *   student's own acts:
 *     'chip-placed' / 'chip-removed'  { twin, chip, hand, hA, hB }
 *     'pull-start'  { hand, hA, hB }       'pull-done'  { hand, seconds }
 *     'result'      { hA, hB, chipsA, chipsB, maskA, maskB, sameChips,
 *                   unchanged, kA, kB, runs, seed, published, skipped }:
 *                   exactly ONE per run
 *     'rerun'       { runs, by: 'handle' | 'chip' | 'call' }
 *     and two the brief did not list (ignore them freely): 'locked-try'
 *     { twin, chip: 'age' | 'family', hand } (the line TWIN.fbr.3),
 *     'chip-refused' { twin, chip, hand } (that twin has the habit already)
 *
 * WIRING: route V builds the lab in src/core/hands-world.js
 * (`createWorldTwin`: `world.hands.twin`, staged at L3 in the section's
 * place, every swap in ONE covered frame; UI_RULES J.27); the world's own
 * part is the `twin` spec of src/scenes/u02-world.js. A scene of its own
 * needs: `createTwinLab({ hands, kit, cover, onEvent })`, `group` under a
 * still seat-frame parent BEFORE the warm-up, `update(dt, calm)` after the
 * hands layer, `enter()` / `leave()` in covered frames.
 *
 * THE STRIP while the lab stands (bio build review 2026-12-12 part 2.5;
 * worded by `createWorldTwin.strip`, existing rows only): «50×» and
 * «1 м=20 мм» (`layoutReport()` .magnification / .mmPerMetre), no flowing
 * cells («—»), and the clock from `lab.clock`: «Зогссон» at the set-up,
 * with the handle resting before 65 and in a pause; «Хурдасгасан» only
 * while the handle is in a hand and the age is running; once the result of
 * a pull stands, the rate of `result.yearsPerSecond` in whole years when
 * those are within 5 % of it, else in months.
 *
 * DEVICE CHECK: DC-096 (docs/agent/DEVICE_CHECKS.md), adults first; every
 * feel value here is EXTRAPOLATION until its result.
 */
import * as THREE from 'three';

import { CUTAWAY, CUTAWAY_LAYOUT, SECTION_PIECE, createCutawayModel } from '../bio/cutaway.js';
import { EYE_Y, placeOnShell } from '../core/layout.js';
import { HANDS, reachCheck, reachPoint } from '../core/hands.js';
import { TWIN_MODEL, compareTwins, drawTwinGroup, evaluateTwin, twinEffectiveAge } from '../sim/twin-model.js';
import { WORLD_MIX_UNIFORMS, startWorldFade } from '../core/fade.js';
import { bracketGeometry, markMaterial } from '../core/room-marks.js';
import { getSessionState } from '../core/session-state.js';
import { hash32 } from '../sim/hash.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const DEG = Math.PI / 180;
const TWINS = Object.freeze(['A', 'B']);
const SIDES = Object.freeze(['left', 'right']);
const GROUP = TWIN_MODEL.groupSize;
const clamp01 = (v) => (v > 0 ? (v < 1 ? v : 1) : 0);
const smooth = (t) => t * t * (3 - 2 * t);
const r3 = (n) => Math.round(n * 1000) / 1000;

/**
 * Every number of the slice (metres and degrees; seat frame of
 * src/core/layout.js: E = (0, 1.20, 0), forward -Z). The tray's own frame:
 * +X to the student's right, +Y up the slope (away from the student), +Z
 * out of the board; its origin is the middle of the pool row.
 */
export const TWIN_LAB = Object.freeze({
	/** The age control (the sim's lever: 15 -> 65, bio A.4). The read-out
	 *  steps in `readoutStep` years (at most four changes a second at the
	 *  fastest pull); a haptic tick every `tickEvery` years. */
	age: Object.freeze({ from: 15, to: 65, readoutStep: 5, tickEvery: 10 }),
	tray: Object.freeze({
		/** Pool row: in front of the shoulder line, below E (UI-70's box). */
		frontM: 0.315,
		belowM: 0.385,
		/** The board rises this much away from the student: it faces the eye
		 *  (the pool and slot rows 5 degrees off its normal, the rail 14:
		 *  COMPUTED). */
		slopeDeg: 35,
		rowY: Object.freeze({ rail: -0.075, pool: 0, slots: 0.075, header: 0.1445 }),
		poolX: Object.freeze([-0.1875, -0.1125, -0.0375, 0.0375, 0.1125, 0.1875]),
		/** Twin A's three slots; twin B's whole tray is A's shifted by `twinShiftM`
		 *  (the two twins look the same, bio A.4). */
		slotX: Object.freeze([-0.215, -0.14, -0.065]),
		twinShiftM: 0.28,
		header: Object.freeze({ figureX: -0.212, ageX: -0.15, familyX: -0.093, figureM: 0.05, lockedScale: 0.75 }),
		/** Grab sphere of a chip; capture radius of a slot (under the row
		 *  spacing, so a chip let go on its pool place never jumps up a row). */
		chipRadiusM: 0.04,
		zoneM: 0.055,
		/** AIMED LET-GO: a carried chip that COVERS a free slot as seen from the
		 *  seat eye E (the line E -> chip meets the board within `zoneM` of the
		 *  slot, the chip at most `aimMaxM` in front of the board) glides into
		 *  it: no stretch to the far row. Let go, a chip starts for its place
		 *  (pool or slot) after `dockDelayS`. */
		aimMaxM: 0.2,
		dockDelayS: 0.15,
		rail: Object.freeze({ x0: -0.15, travelM: 0.3, grabRadiusM: 0.04, grabAboveM: 0.028 }),
		/** A closing hand this near a clamped chip is a try to take it. */
		lockedTryM: 0.08,
	}),
	pull: Object.freeze({
		/** The whole travel never takes less than this (20 years a second). */
		minS: 2.5,
		/** Hand travel that starts the pull and locks the chips (and, after a
		 *  result, asks for the next run): a deliberate stretch, so a handle
		 *  taken by mistake starts nothing. Let go before it, the handle is
		 *  home again in `backS` x that share. */
		startM: 0.025,
		backS: 1.2,
		/** The last share of the travel is taken by the stop (9 mm). */
		endSnap: 0.03,
		/** Stop -> result; result -> the handle starts home; its ease. */
		settleS: 0.3,
		returnDelayS: 0.6,
		returnS: 0.5,
		/** THE STRIP'S CLOCK reads "running" for this long after the age last
		 *  moved under a hand (longer than `settleS`, so the value does not
		 *  flick between two frames of a slow hand or before the result). */
		clockHoldS: 0.5,
	}),
	display: Object.freeze({
		/** Slant distance from E of every part (the route's section distance). */
		R: 1.3,
		/** The 40x model drawn this much larger: M 50, «1 м = 20 мм». */
		scale: 1.25,
		tiltDeg: 15,
		section: Object.freeze({ yaw: 15.6, elev: 3.6 }),
		grid: Object.freeze({ yaw: 21.5, elev: 18, pitchDeg: 1.4, figure: 0.84, tile: 0.9 }),
		count: Object.freeze({ yaw: 8.4, elev: 18.6, digitDeg: 4.2, glyphYaw: 12.9, glyphScale: 1.5 }),
		ageRead: Object.freeze({ yaw: 1.3, elev: 12.8, digitDeg: 3, iconYaw: -4.4 }),
	}),
	/** `skip()`: no habit against all three, the published contrast (F-232). */
	defaults: Object.freeze({ A: Object.freeze([]), B: Object.freeze([...TWIN_MODEL.habits]) }),
	/** Haptic rows (strength, ms; EXTRAPOLATION until DC-096). Seen
	 *  twins: the chip in its slot, the age digits, the stop, the mark. */
	haptics: Object.freeze({ placed: Object.freeze([0.45, 25]), decade: Object.freeze([0.35, 20]), stop: Object.freeze([0.7, 45]), locked: Object.freeze([0.25, 30]) }),
	/** sRGB. Plain people 3.6:1 on the route's backdrop; a marked one is a
	 *  light tile (9.7:1) with a dark figure: shape and tone, never a hue. */
	colors: Object.freeze({ plain: 0x7f93a1, tile: 0xefece5, ink: 0x1b2530, digit: 0xe9e5db, lockMark: 0x62d6e8 }),
});

const HANDLE_ID = 'Twin_Handle';
/** The board in the tray's frame: half width, near and far edge. */
const BOARD = Object.freeze({ halfX: 0.275, y0: -0.113, y1: 0.18 });
/** Tray palette (one 8 x 1 texture): board, plate, light, steel, lagoon,
 *  accent, ink, card. The kit's own colours where it has them. */
const PAL = Object.freeze({ board: 0, plate: 1, light: 2, steel: 3, lagoon: 4, accent: 5, ink: 6, card: 7 });
const PAL_N = 8;
/** Seven segments a..g as bits 0..6, digits 0..9; [10] is a 1 on the LEFT
 *  strokes: the second 1 of "11", so that the two strokes stand together
 *  (11 is the count shown most: every twin without a habit, D-059). */
const SEGMENTS = Object.freeze([0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f, 0x30]);
/** Digit slots of the one digits mesh. */
const SLOT = Object.freeze({ countA: 0, countB: 3, age: 6, n: 8 });

/** A drawn person, no face (unit height, centred): head, trunk, two legs;
 *  every polygon counter-clockwise (the tray's figure is single-sided). */
const FIGURE = (() => {
	const head = [];
	for (let k = 0; k < 10; k++) head.push([Math.cos((k / 10) * Math.PI * 2) * 0.15, 0.35 + Math.sin((k / 10) * Math.PI * 2) * 0.15]);
	return Object.freeze([
		head,
		[
			[-0.2, -0.14],
			[0.2, -0.14],
			[0.26, 0.08],
			[0.17, 0.17],
			[-0.17, 0.17],
			[-0.26, 0.08],
		],
		[
			[-0.19, -0.5],
			[-0.04, -0.5],
			[-0.04, -0.14],
			[-0.19, -0.14],
		],
		[
			[0.04, -0.5],
			[0.19, -0.5],
			[0.19, -0.14],
			[0.04, -0.14],
		],
	]);
})();

// ── Scratch (module level: no allocation per frame) ─────────────────────
const _m = new THREE.Matrix4();
const _palm = new THREE.Vector3();
const _chip = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _hit = new THREE.Vector3();
const _color = new THREE.Color();

function safeCall(fn, a) {
	if (!fn) return;
	try {
		fn(a);
	} catch (err) {
		console.error('[PAGE_ERROR] twin lab event handler failed:', err);
	}
}

// ── Set-up helpers (allocate; never called per frame) ───────────────────

/** The figure as flat triangles in its own XY plane; `lit` adds a normal and
 *  the palette cell (the tray's twin figure), else positions only. */
function figureGeometry(height, lit = false, x = 0, y = 0, z = 0, cell = 0) {
	const P = [];
	for (const poly of FIGURE) for (let k = 1; k < poly.length - 1; k++) for (const p of [poly[0], poly[k], poly[k + 1]]) P.push(x + p[0] * height, y + p[1] * height, z);
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
	const n = P.length / 3;
	if (lit) {
		const N = new Float32Array(n * 3);
		const U = new Float32Array(n * 2);
		for (let i = 0; i < n; i++) {
			N[i * 3 + 2] = 1;
			U[i * 2] = (cell + 0.5) / PAL_N;
			U[i * 2 + 1] = 0.5;
		}
		g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
		g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
	}
	g.setIndex(Array.from({ length: n }, (_, i) => i));
	return g;
}

/** Every vertex of a stock geometry painted with one palette cell. */
function paint(g, cell) {
	const uv = g.attributes.uv;
	for (let i = 0; i < uv.count; i++) uv.setXY(i, (cell + 0.5) / PAL_N, 0.5);
	return g;
}

function box(w, h, d, x, y, z, cell) {
	const g = new THREE.BoxGeometry(w, h, d);
	g.translate(x, y, z);
	return paint(g, cell);
}

function paletteTexture(kit) {
	const K = kit.KIT_COLORS || {};
	const hex = ['#4B5A6B', K.slate || '#6E8796', K.raised || '#EFECE5', K.steel || '#9AA1A8', K.lagoon || '#5FCFE0', K.accent || '#0E6E7A', K.ink || '#1B2530', K.card || '#E4E0D8'];
	const data = new Uint8Array(PAL_N * 4);
	hex.forEach((h, i) => {
		const v = parseInt(h.slice(1), 16);
		data.set([(v >> 16) & 255, (v >> 8) & 255, v & 255, 255], i * 4);
	});
	const t = new THREE.DataTexture(data, PAL_N, 1, THREE.RGBAFormat);
	t.name = 'Twin_Palette';
	t.colorSpace = THREE.SRGBColorSpace;
	t.magFilter = THREE.NearestFilter;
	t.minFilter = THREE.NearestFilter;
	t.generateMipmaps = false;
	t.needsUpdate = true;
	return t;
}

/** A still frame on the display's sphere round E, facing E. */
function shellFrame(name, yawDeg, elevDeg, r) {
	const o = new THREE.Object3D();
	o.name = name;
	placeOnShell(o, yawDeg, elevDeg, r);
	o.updateMatrix();
	return o;
}

/** Angular box of world points from an eye at height `eyeY` (set-up only). */
function angularBox(points, eyeY) {
	const out = { yaw: [Infinity, -Infinity], elev: [Infinity, -Infinity], nearM: Infinity };
	for (const p of points) {
		const dy = p.y - eyeY;
		const flat = Math.hypot(p.x, p.z);
		const yaw = Math.atan2(p.x, -p.z) / DEG;
		const elev = Math.atan2(dy, flat) / DEG;
		out.yaw[0] = Math.min(out.yaw[0], yaw);
		out.yaw[1] = Math.max(out.yaw[1], yaw);
		out.elev[0] = Math.min(out.elev[0], elev);
		out.elev[1] = Math.max(out.elev[1], elev);
		out.nearM = Math.min(out.nearM, Math.hypot(flat, dy));
	}
	const r1 = (n) => Math.round(n * 10) / 10;
	return { yaw: out.yaw.map(r1), elev: out.elev.map(r1), nearM: r3(out.nearM) };
}

/**
 * @param {{ hands: object, kit: object, makeSection?: ((o: { scale: number,
 *   twin: string, index: number }) => object) | null,
 *   onEvent?: ((e: object) => void) | null,
 *   cover?: ((swap: () => void) => (Promise<unknown> | void)) | null }} o
 */
export function createTwinLab({ hands, kit, makeSection = null, onEvent = null, cover = null }) {
	if (!hands || typeof hands.addGrabbable !== 'function') throw new Error('twin-lab: needs the hands layer (src/core/hands.js)');
	if (!kit || typeof kit.createHabitToken !== 'function') throw new Error('twin-lab: needs the hands kit (src/bio/hands-kit.js)');
	const L = TWIN_LAB;
	const T = L.tray;
	const D = L.display;
	const P = L.pull;
	const AGE = L.age;
	const YEARS = AGE.to - AGE.from;

	const group = new THREE.Group();
	group.name = 'Twin_Root';
	group.visible = false;

	// ── State ────────────────────────────────────────────────────────────
	let phase = 'off';
	let registered = false;
	let frozen = false;
	/** Run progress 0..1 (the age) and the handle's place on its rail 0..1. */
	let t = 0;
	let knobT = 0;
	let age = AGE.from;
	let shownAge = -1;
	let decade = 0;
	let runs = 0;
	let seedBase = 1;
	let seed = 0;
	let skipped = false;
	let settleT = 0;
	let returnT = -1;
	let bias = 0;
	let lastHolder = null;
	let pullHand = null;
	let wallS = 0;
	let moveS = 0;
	/** Seconds (not frozen) since the age last ran under a hand: the strip's clock. */
	let ranAgo = Infinity;
	let resetSeq = 0;
	let digitsDirty = false;
	let lockT = 0;
	/** The lesson may hold the handle until its line before the lever was shown. */
	let pullAllowed = true;
	const closed = { left: false, right: false };
	const counts = { placed: 0, removed: 0, refused: 0, lockedTries: 0, pulls: 0, results: 0, reruns: 0, homes: 0 };
	const log = [];
	const result = { hA: 0, hB: 0, chipsA: [], chipsB: [], maskA: 0, maskB: 0, sameChips: true, unchanged: false, kA: null, kB: null, compare: {}, runs: 0, seed: 0, seconds: 0, yearsPerSecond: 0, skipped: false };
	/** The chip masks of the result before this one (-1: there was none). */
	const lastMask = [-1, -1];

	const twins = TWINS.map((name, i) => ({
		name,
		i,
		/** Habits on the tray now; habits the display shows (frozen with a
		 *  result). `mask`: WHICH habits, bit i = TWIN_MODEL.habits[i]. */
		h: 0,
		hShown: 0,
		mask: 0,
		maskShown: 0,
		eff: -1,
		tokens: [],
		eval: evaluateTwin([]),
		marked: new Uint8Array(GROUP),
		k: 0,
		section: null,
		pivot: null,
		par: { age: AGE.from },
	}));

	function emit(what, extra) {
		const e = { type: 'hands', what, ...(extra || {}) };
		log.push(`${what}${extra ? `:${JSON.stringify(extra)}` : ''}`);
		if (log.length > 60) log.shift();
		safeCall(onEvent, e);
	}

	// ── The display (far) ───────────────────────────────────────────────
	const display = new THREE.Group();
	display.name = 'Twin_Display';
	group.add(display);

	let sharedGeometry = null;
	const xMid = (SECTION_PIECE.xMin + SECTION_PIECE.xMax) / 2;
	for (const tw of twins) {
		const model = makeSection ? makeSection({ scale: D.scale, twin: tw.name, index: tw.i }) : createCutawayModel({ layout: 'v31', scale: D.scale, ring: false });
		if (!model || !model.group || (typeof model.setAge !== 'function' && typeof model.setParams !== 'function')) throw new Error('twin-lab: makeSection() must return the section API (group, setAge or setParams)');
		if (!makeSection && model.mesh) {
			// The geometry carries attributes only (the shader computes the
			// positions): both twins draw ONE.
			if (sharedGeometry) {
				model.mesh.geometry.dispose();
				model.mesh.geometry = sharedGeometry;
			} else sharedGeometry = model.mesh.geometry;
		}
		// Never drawn here (no clot, no fragment): out of the graph, so no
		// program of its own is compiled for it.
		if (model.fragment && model.fragment.parent) model.fragment.parent.remove(model.fragment);
		// Names: the route finds ITS section by name; these two are the twins'.
		model.group.traverse((o) => {
			if (o.name) o.name = o.name.replace(/^Model_/, `Twin${tw.name}_`);
		});
		const side = tw.i === 0 ? -1 : 1;
		const pivot = new THREE.Group();
		pivot.name = `Twin_Section_${tw.name}`;
		// The face centre on the sphere round E, the face's normal on the line
		// to E plus the art's tilt (seen from above): the route's own rule.
		placeOnShell(pivot, side * D.section.yaw, D.section.elev, D.R);
		pivot.rotation.x = (D.section.elev + D.tiltDeg) * DEG;
		model.group.scale.setScalar(D.scale);
		model.group.rotation.set(0, 0, 0);
		model.group.position.set(-xMid * D.scale, -CUTAWAY_LAYOUT.faceCentreLocalY * D.scale, 0);
		pivot.add(model.group);
		display.add(pivot);
		tw.section = model;
		tw.pivot = pivot;
	}

	// 200 people and their marks: two instanced meshes on ONE material.
	const pitch = 2 * D.R * Math.tan((D.grid.pitchDeg * DEG) / 2);
	const figMat = markMaterial(0xffffff);
	figMat.name = 'Twin_FigureMaterial';
	const figGeo = figureGeometry(pitch * D.grid.figure);
	figGeo.name = 'Twin_Figure_Geometry';
	const tileGeo = new THREE.BufferGeometry();
	{
		const a = (pitch * D.grid.tile) / 2;
		// 3 mm behind the figures' plane.
		tileGeo.setAttribute('position', new THREE.Float32BufferAttribute([-a, -a, -0.003, a, -a, -0.003, a, a, -0.003, -a, a, -0.003], 3));
		tileGeo.setIndex([0, 1, 2, 0, 2, 3]);
		tileGeo.name = 'Twin_Tile_Geometry';
	}
	const figures = new THREE.InstancedMesh(figGeo, figMat, 2 * GROUP + 2);
	figures.name = 'Twin_Figures';
	figures.frustumCulled = false;
	// (Room for every figure: the number marked is the sim's alone.)
	const marks = new THREE.InstancedMesh(tileGeo, figMat, 2 * GROUP + 2);
	marks.name = 'Twin_Marks';
	marks.frustumCulled = false;
	const C_PLAIN = new THREE.Color(L.colors.plain);
	const C_TILE = new THREE.Color(L.colors.tile);
	const C_INK = new THREE.Color(L.colors.ink);
	const gridFrames = twins.map((tw) => shellFrame(`Twin_Grid_${tw.name}`, (tw.i === 0 ? -1 : 1) * D.grid.yaw, D.grid.elev, D.R));
	const glyphOn = twins.map((tw) => {
		const f = shellFrame(`Twin_CountGlyph_${tw.name}`, (tw.i === 0 ? -1 : 1) * D.count.glyphYaw, D.count.elev, D.R);
		return f.matrix.clone().scale(new THREE.Vector3(D.count.glyphScale, D.count.glyphScale, D.count.glyphScale));
	});
	const GLYPH_OFF = new THREE.Matrix4().makeScale(0, 0, 0);
	for (const tw of twins)
		for (let i = 0; i < GROUP; i++) {
			_m.makeTranslation(((i % 10) - 4.5) * pitch, (4.5 - Math.floor(i / 10)) * pitch, 0).premultiply(gridFrames[tw.i].matrix);
			figures.setMatrixAt(tw.i * GROUP + i, _m);
			figures.setColorAt(tw.i * GROUP + i, C_PLAIN);
		}
	for (const tw of twins) {
		figures.setMatrixAt(2 * GROUP + tw.i, GLYPH_OFF);
		figures.setColorAt(2 * GROUP + tw.i, C_INK);
	}
	for (let i = 0; i < marks.count; i++) {
		marks.setMatrixAt(i, GLYPH_OFF);
		marks.setColorAt(i, C_TILE);
	}
	marks.count = 0;
	marks.visible = false;
	display.add(figures, marks);

	/** Only the part of an instance buffer that changed is written (event time). */
	function touch(attribute, start, count) {
		attribute.clearUpdateRanges();
		attribute.addUpdateRange(start, count);
		attribute.needsUpdate = true;
	}
	function clearMarks() {
		for (let i = 0; i < 2 * GROUP; i++) figures.setColorAt(i, C_PLAIN);
		for (const tw of twins) figures.setMatrixAt(2 * GROUP + tw.i, GLYPH_OFF);
		figures.instanceColor.needsUpdate = true;
		touch(figures.instanceMatrix, 2 * GROUP * 16, 2 * 16);
		marks.count = 0;
		marks.visible = false;
	}

	/** The marked people: a tile behind each (shape) and the figure dark on it (tone). */
	function showMarks() {
		let n = 0;
		for (const tw of twins)
			for (let i = 0; i < GROUP; i++) {
				const at = tw.i * GROUP + i;
				if (tw.marked[i]) {
					figures.getMatrixAt(at, _m);
					marks.setMatrixAt(n++, _m);
					figures.setColorAt(at, C_INK);
				} else figures.setColorAt(at, C_PLAIN);
			}
		// The legend beside each count: one marked figure.
		for (const tw of twins) {
			figures.setMatrixAt(2 * GROUP + tw.i, glyphOn[tw.i]);
			marks.setMatrixAt(n++, glyphOn[tw.i]);
		}
		marks.count = n;
		marks.visible = true;
		touch(marks.instanceMatrix, 0, n * 16);
		figures.instanceColor.needsUpdate = true;
		touch(figures.instanceMatrix, 2 * GROUP * 16, 2 * 16);
	}

	// Drawn digits: ONE mesh, seven hexagon strokes per slot, shown by its index.
	const digitValue = new Int8Array(SLOT.n).fill(-1);
	const digitIndex = new Uint16Array(SLOT.n * 7 * 12);
	const digitGeo = new THREE.BufferGeometry();
	{
		const pos = new Float32Array(SLOT.n * 7 * 6 * 3);
		const v = new THREE.Vector3();
		let at = 0;
		const slot = (frame, x, H) => {
			const W = 0.55 * H;
			const w = 0.065 * H;
			const xr = W / 2 - w;
			const yt = H / 2 - w;
			const gap = 0.3 * w;
			const stroke = (cx, cy, l, horizontal) => {
				const pts = horizontal
					? [
							[cx - l, cy],
							[cx - l + w, cy + w],
							[cx + l - w, cy + w],
							[cx + l, cy],
							[cx + l - w, cy - w],
							[cx - l + w, cy - w],
						]
					: [
							[cx, cy - l],
							[cx + w, cy - l + w],
							[cx + w, cy + l - w],
							[cx, cy + l],
							[cx - w, cy + l - w],
							[cx - w, cy - l + w],
						];
				for (const p of pts) {
					v.set(x + p[0], p[1], 0).applyMatrix4(frame.matrix);
					pos[at++] = v.x;
					pos[at++] = v.y;
					pos[at++] = v.z;
				}
			};
			stroke(0, yt, xr - gap, true); // a
			stroke(xr, yt / 2, yt / 2 - gap, false); // b
			stroke(xr, -yt / 2, yt / 2 - gap, false); // c
			stroke(0, -yt, xr - gap, true); // d
			stroke(-xr, -yt / 2, yt / 2 - gap, false); // e
			stroke(-xr, yt / 2, yt / 2 - gap, false); // f
			stroke(0, 0, xr - gap, true); // g
		};
		const three = (frame, H) => {
			const dx = (0.55 * H + 0.15 * H) / 2;
			slot(frame, -dx, H); // tens
			slot(frame, dx, H); // units
			slot(frame, 0, H); // a number under ten, centred
		};
		const cH = 2 * D.R * Math.tan((D.count.digitDeg * DEG) / 2);
		const aH = 2 * D.R * Math.tan((D.ageRead.digitDeg * DEG) / 2);
		three(shellFrame('Twin_Count_A', -D.count.yaw, D.count.elev, D.R), cH);
		three(shellFrame('Twin_Count_B', D.count.yaw, D.count.elev, D.R), cH);
		const ageFrame = shellFrame('Twin_Age', D.ageRead.yaw, D.ageRead.elev, D.R);
		const dx = (0.55 * aH + 0.15 * aH) / 2;
		slot(ageFrame, -dx, aH);
		slot(ageFrame, dx, aH);
		digitGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
		const index = new THREE.BufferAttribute(digitIndex, 1);
		index.setUsage(THREE.DynamicDrawUsage);
		digitGeo.setIndex(index);
		digitGeo.setDrawRange(0, 0);
		digitGeo.computeBoundingSphere();
		digitGeo.name = 'Twin_Digits_Geometry';
	}
	const digitMat = markMaterial(L.colors.digit);
	digitMat.name = 'Twin_DigitMaterial';
	const digits = new THREE.Mesh(digitGeo, digitMat);
	digits.name = 'Twin_Digits';
	digits.visible = false;
	display.add(digits);

	/** A number in a three-slot box (tens, units, centred single), or nothing. */
	function setNumber(base, value, single = true) {
		const tens = value === null ? -1 : Math.floor(value / 10);
		const one = value !== null && single && value < 10;
		const a = one || tens < 0 ? -1 : tens;
		const b = one || value === null ? -1 : value % 10;
		const c = one ? value : -1;
		if (digitValue[base] !== a || digitValue[base + 1] !== b || (single && digitValue[base + 2] !== c)) digitsDirty = true;
		digitValue[base] = a;
		digitValue[base + 1] = b;
		if (single) digitValue[base + 2] = c;
	}

	/** The index of the lit strokes (event time: one small buffer write). */
	function commitDigits() {
		if (!digitsDirty) return;
		digitsDirty = false;
		let n = 0;
		for (let s = 0; s < SLOT.n; s++) {
			let d = digitValue[s];
			if (d < 0) continue;
			// The units 1 of an 11 is drawn on its left strokes (see SEGMENTS).
			if (d === 1 && (s === SLOT.countA + 1 || s === SLOT.countB + 1 || s === SLOT.age + 1) && digitValue[s - 1] === 1) d = 10;
			for (let k = 0; k < 7; k++) {
				if (!(SEGMENTS[d] & (1 << k))) continue;
				const v0 = (s * 7 + k) * 6;
				for (let f = 1; f < 5; f++) {
					digitIndex[n++] = v0;
					digitIndex[n++] = v0 + f;
					digitIndex[n++] = v0 + f + 1;
				}
			}
		}
		digitGeo.index.needsUpdate = true;
		digitGeo.setDrawRange(0, n);
		digits.visible = n > 0;
	}

	// The age pictogram beside the age digits: the kit's own chip, far and still.
	const ageIcon = kit.createHabitToken('age');
	ageIcon.group.name = 'Twin_AgeIcon';
	placeOnShell(ageIcon.group, D.ageRead.iconYaw, D.ageRead.elev, D.R);
	display.add(ageIcon.group);

	// ── The tray (near) ─────────────────────────────────────────────────
	const tray = new THREE.Group();
	tray.name = 'Twin_Tray';
	reachPoint(T.frontM, 0, T.belowM, tray.position);
	tray.rotation.x = (T.slopeDeg - 90) * DEG;
	group.add(tray);
	const trayQuat = new THREE.Quaternion();

	const palette = paletteTexture(kit);
	// The hands kit's `world` program (stock standard, one map, fogged).
	const trayMat = new THREE.MeshStandardMaterial({ name: 'Twin_TrayMaterial', map: palette, roughness: 0.58, metalness: 0, fog: true });
	const lockedSpecs = [];
	{
		const parts = [box(0.55, BOARD.y1 - BOARD.y0, 0.012, 0, (BOARD.y0 + BOARD.y1) / 2, -0.006, PAL.board)];
		for (const tw of twins) {
			const dx = tw.i * T.twinShiftM;
			parts.push(box(0.232, 0.142, 0.002, -0.14 + dx, 0.105, 0.001, PAL.plate));
			for (const x of T.slotX) parts.push(box(0.072, 0.072, 0.0012, x + dx, T.rowY.slots, 0.0026, PAL.ink));
			parts.push(figureGeometry(T.header.figureM, true, T.header.figureX + dx, T.rowY.header, 0.0022, PAL.light));
			for (const [name, x] of [
				['age', T.header.ageX],
				['family', T.header.familyX],
			]) {
				lockedSpecs.push({ twin: tw.i, name, x: x + dx, y: T.rowY.header });
				// The clamp: a steel bar over the chip on two posts (a shape, not a colour).
				parts.push(box(0.058, 0.007, 0.003, x + dx, T.rowY.header + 0.012, 0.01025, PAL.steel));
				for (const s of [-1, 1]) parts.push(box(0.005, 0.007, 0.0105, x + dx + s * 0.0285, T.rowY.header + 0.012, 0.00725, PAL.steel));
			}
		}
		for (const x of T.poolX) parts.push(box(0.072, 0.072, 0.0008, x, T.rowY.pool, 0.0004, PAL.plate));
		// The rail with its two stops and a tick every ten years.
		parts.push(box(T.rail.travelM + 0.04, 0.01, 0.006, 0, T.rowY.rail, 0.003, PAL.steel));
		for (const s of [-1, 1]) parts.push(box(0.008, 0.024, 0.012, s * (T.rail.travelM / 2 + 0.024), T.rowY.rail, 0.006, PAL.steel));
		const ticks = YEARS / AGE.tickEvery;
		for (let k = 0; k <= ticks; k++) parts.push(box(0.003, k === 0 || k === ticks ? 0.016 : 0.01, 0.0012, T.rail.x0 + (T.rail.travelM * k) / ticks, T.rowY.rail + 0.021, 0.0006, PAL.light));
		const base = new THREE.Mesh(mergeGeometries(parts), trayMat);
		base.name = 'Twin_Tray_Base';
		for (const g of parts) g.dispose();
		tray.add(base);
	}

	// The four clamped chips (age and family on each twin): ONE mesh on the
	// kit's own material; never registered with the layer, so never takeable.
	const locked = lockedSpecs.map((sp) => ({ ...sp, world: new THREE.Vector3() }));
	{
		const s = T.header.lockedScale;
		const parts = locked.map((sp) => {
			const g = kit.createHabitToken(sp.name).mesh.geometry;
			// Its bounding sphere is the kit's shared one: never transform that.
			g.boundingSphere = null;
			g.applyMatrix4(_m.makeScale(s, s, s).setPosition(sp.x, sp.y, 0.002 + (0.009 * s) / 2));
			return g;
		});
		const mesh = new THREE.Mesh(mergeGeometries(parts), ageIcon.mesh.material);
		mesh.geometry.computeBoundingSphere();
		mesh.name = 'Twin_Locked';
		for (const g of parts) g.dispose();
		tray.add(mesh);
	}
	// Shown for a moment round a clamped chip that a hand tried to take.
	const lockMark = new THREE.Mesh(bracketGeometry(0.058, 0.058, 0.016, 0.004), markMaterial(L.colors.lockMark));
	lockMark.name = 'Twin_LockMark';
	lockMark.visible = false;
	tray.add(lockMark);

	// The handle: a knob on a carriage that rides the rail.
	const knob = new THREE.Group();
	knob.name = HANDLE_ID;
	{
		const stem = new THREE.CylinderGeometry(0.006, 0.006, 0.016, 10);
		stem.rotateX(Math.PI / 2);
		stem.translate(0, 0, 0.02);
		const cap = new THREE.SphereGeometry(0.017, 14, 10);
		cap.translate(0, 0, 0.034);
		const parts = [box(0.03, 0.022, 0.008, 0, 0, 0.008, PAL.steel), paint(stem, PAL.steel), paint(cap, PAL.lagoon)];
		const mesh = new THREE.Mesh(mergeGeometries(parts), trayMat);
		mesh.name = 'Twin_Handle_Knob';
		for (const g of parts) g.dispose();
		knob.add(mesh);
	}
	knob.position.set(T.rail.x0, T.rowY.rail, 0);
	tray.add(knob);
	// A block on the rail in front of the handle while the lesson holds the
	// pull back (`setPullAllowed(false)`): a shape, not a colour.
	const handleLock = new THREE.Mesh(box(0.01, 0.028, 0.02, T.rail.x0 + 0.034, T.rowY.rail, 0.01, PAL.ink), trayMat);
	handleLock.name = 'Twin_HandleLock';
	handleLock.visible = false;
	tray.add(handleLock);

	// Slots and chips.
	const slots = [];
	for (const tw of twins)
		T.slotX.forEach((x, k) => {
			const anchor = new THREE.Object3D();
			anchor.name = `Twin_Slot_${tw.name}${k}`;
			anchor.position.set(x + tw.i * T.twinShiftM, T.rowY.slots, 0.0032 + 0.0045);
			tray.add(anchor);
			// `coming`: the chip that glides to this slot after an aimed let-go.
			slots.push({ s: slots.length, id: anchor.name, twin: tw.i, anchor, chip: -1, coming: -1, dock: { position: anchor.position, quaternion: new THREE.Quaternion(), space: 'parent' }, spec: null });
		});
	const chips = [];
	TWIN_MODEL.habits.forEach((name, kind) => {
		for (let copy = 0; copy < 2; copy++) {
			const i = chips.length;
			const token = kit.createHabitToken(name);
			token.group.name = `Twin_Chip_${i}`;
			const home = new THREE.Vector3(T.poolX[kind * 2 + copy], T.rowY.pool, 0.0008 + 0.0045);
			token.group.position.copy(home);
			tray.add(token.group);
			chips.push({ i, id: token.group.name, name, token, group: token.group, slot: -1, sendTo: -1, sendHand: null, rec: null, pendingHome: false, dock: { position: home, quaternion: new THREE.Quaternion(), space: 'parent' }, spec: null });
		}
	});
	const chipById = (id) => {
		for (let i = 0; i < chips.length; i++) if (chips[i].id === id) return chips[i];
		return null;
	};
	/** The twin has this habit (a chip in a slot, or one gliding to it). */
	const twinHas = (twin, name) => {
		for (let s = 0; s < slots.length; s++) {
			const at = slots[s].chip >= 0 ? slots[s].chip : slots[s].coming;
			if (slots[s].twin === twin && at >= 0 && chips[at].name === name) return true;
		}
		return false;
	};
	/** A free slot of a twin that does not have the chip's habit yet (one
	 *  chip of each habit per twin: a habit is on or off, bio A.4). */
	const slotOpen = (s, chip) => s >= 0 && slots[s].chip < 0 && slots[s].coming < 0 && !twinHas(slots[s].twin, chip.name);

	// Where a carried chip will go: corner marks at that slot, one per hand,
	// drawn over the chip that covers the slot (no depth test).
	const slotMarkMat = markMaterial(L.colors.lockMark);
	slotMarkMat.name = 'Twin_SlotMarkMaterial';
	slotMarkMat.depthTest = false;
	const slotMarkGeo = bracketGeometry(0.076, 0.076, 0.02, 0.004);
	const slotMarks = SIDES.map((side) => {
		const m = new THREE.Mesh(slotMarkGeo, slotMarkMat);
		m.name = `Twin_SlotMark_${side}`;
		m.renderOrder = 5;
		m.visible = false;
		tray.add(m);
		return m;
	});
	/** Per hand: the slot the layer has lit beside the carried chip; the one
	 *  it un-lit last and when; the slot the chip would go to (lit or aimed). */
	const near = { left: -1, right: -1 };
	const nearGone = { left: -1, right: -1 };
	const nearGoneAt = { left: -1, right: -1 };
	const aimed = { left: -1, right: -1 };
	let frameNo = 0;
	const eyeAt = new THREE.Vector3(0, EYE_Y, 0);
	const trayAt = new THREE.Vector3();
	const trayNormal = new THREE.Vector3(0, 0, 1);

	// ── The model of the tray: which chip lies in which slot ────────────
	function recount() {
		for (const tw of twins) tw.tokens.length = 0;
		for (let s = 0; s < slots.length; s++) if (slots[s].chip >= 0) twins[slots[s].twin].tokens.push(chips[slots[s].chip].name);
		for (const tw of twins) {
			evaluateTwin(tw.tokens, tw.eval);
			tw.h = tw.eval.h;
			tw.mask = 0;
			for (let k = 0; k < tw.tokens.length; k++) tw.mask |= 1 << TWIN_MODEL.habits.indexOf(tw.tokens[k]);
		}
	}
	function changed(what, chip, twin, hand) {
		counts[what === 'chip-placed' ? 'placed' : 'removed']++;
		emit(what, { action: true, twin: TWINS[twin], chip: chip.name, hand: hand || null, hA: twins[0].h, hB: twins[1].h });
		// A result no longer matches the tray: the next run starts.
		if (phase === 'result') rerun('chip');
	}
	function assign(chip, s, hand) {
		chip.slot = s;
		slots[s].chip = chip.i;
		recount();
		if (hand) pulse(hand, L.haptics.placed);
		changed('chip-placed', chip, slots[s].twin, hand);
	}
	function unassign(chip, hand) {
		const s = chip.slot;
		if (s < 0) return;
		slots[s].chip = -1;
		chip.slot = -1;
		// Let go anywhere, it goes back to its pool place (it may have rested
		// on the slot as its dock: an aimed let-go).
		if (registered) hands.setDock(chip.id, chip.dock);
		recount();
		changed('chip-removed', chip, slots[s].twin, hand);
	}
	/** A chip on its way to a slot is taken again, or the tray is laid anew. */
	function cancelSend(chip) {
		if (chip.sendTo < 0) return;
		slots[chip.sendTo].coming = -1;
		chip.sendTo = -1;
		if (registered) hands.setDock(chip.id, chip.dock);
	}
	/** At once, without the layer: only while nothing of ours is registered
	 *  or right after a fresh registration (enter, skip). */
	function putDirect(chip, s) {
		if (chip.slot >= 0) slots[chip.slot].chip = -1;
		if (chip.sendTo >= 0) slots[chip.sendTo].coming = -1;
		chip.sendTo = -1;
		chip.slot = s;
		chip.pendingHome = false;
		if (s >= 0) {
			slots[s].chip = chip.i;
			chip.group.position.copy(slots[s].anchor.position);
		} else chip.group.position.copy(chip.dock.position);
		chip.group.quaternion.identity();
		chip.group.scale.setScalar(1);
	}
	function layChips(want) {
		for (const c of chips) putDirect(c, -1);
		for (const slot of slots) slot.coming = -1;
		for (const tw of twins) {
			const names = (want && want[tw.name]) || [];
			for (const name of names) {
				if (!TWIN_MODEL.habits.includes(name)) throw new Error(`twin-lab: "${name}" is not a habit chip (${TWIN_MODEL.habits.join(', ')})`);
				if (twinHas(tw.i, name)) continue;
				const chip = chips.find((c) => c.name === name && c.slot < 0);
				const slot = slots.find((s) => s.twin === tw.i && s.chip < 0);
				if (chip && slot) putDirect(chip, slot.s);
			}
		}
		recount();
	}

	// ── Registration with the hands layer ───────────────────────────────
	const chipsLive = () => !frozen && (phase === 'setup' || phase === 'result' || phase === 'reset');
	const handleLive = () => !frozen && pullAllowed && (phase === 'setup' || phase === 'pull' || phase === 'result' || phase === 'reset');
	function pulse(hand, row) {
		if (hand) hands.pulse(hand, row[0], row[1]);
	}
	for (const c of chips)
		c.spec = {
			id: c.id,
			object: c.group,
			radius: T.chipRadiusM,
			dock: c.dock,
			dockDelayS: T.dockDelayS,
			enabled: chipsLive,
			onGrab: (hand) => {
				cancelSend(c);
				unassign(c, hand);
			},
			onRelease: (hand, why) => {
				if (why === 'calm' || why === 'hidden') {
					c.pendingHome = true;
					return;
				}
				if (why !== 'open' || !chipsLive()) return;
				// The layer snaps it into the slot it had lit beside the chip.
				if (nearGoneAt[hand] === frameNo && slotOpen(nearGone[hand], c)) return;
				const s = aimed[hand];
				if (slotOpen(s, c)) {
					// It covered a slot as seen from the seat eye: it glides in
					// (the slot is its dock until it is taken again).
					c.sendTo = s;
					c.sendHand = hand;
					slots[s].coming = c.i;
					hands.setDock(c.id, slots[s].dock);
					return;
				}
				// Let go at a slot of a twin that has this habit already.
				for (let q = 0; q < slots.length; q++)
					if (slots[q].chip < 0 && twinHas(slots[q].twin, c.name) && slots[q].anchor.position.distanceTo(c.group.position) <= T.zoneM) {
						counts.refused++;
						emit('chip-refused', { twin: TWINS[slots[q].twin], chip: c.name, hand });
						break;
					}
			},
			onDock: () => {
				if (c.sendTo < 0) return;
				const s = c.sendTo;
				c.sendTo = -1;
				slots[s].coming = -1;
				assign(c, s, c.sendHand);
			},
		};
	for (const slot of slots)
		slot.spec = {
			id: slot.id,
			object: slot.anchor,
			quaternion: trayQuat,
			radius: T.zoneM,
			// The corner marks of this module show the slot (near or aimed).
			halo: false,
			accepts: (g) => {
				const c = chipById(g.id);
				return !!c && slotOpen(slot.s, c);
			},
			enabled: () => chipsLive() && slot.chip < 0 && slot.coming < 0,
			onHover: (on, _g, hand) => {
				if (!hand) return;
				if (on) near[hand] = slot.s;
				else if (near[hand] === slot.s) {
					// (The layer un-lights a zone just before it tells the chip that it was let go.)
					near[hand] = -1;
					nearGone[hand] = slot.s;
					nearGoneAt[hand] = frameNo;
				}
			},
			onDrop: (g, hand) => {
				const c = chipById(g.id);
				if (c) assign(c, slot.s, hand);
			},
		};
	const handle = {
		rec: null,
		spec: {
			id: HANDLE_ID,
			object: knob,
			radius: T.rail.grabRadiusM,
			center: new THREE.Vector3(0, 0, T.rail.grabAboveM),
			pull: false,
			enabled: handleLive,
		},
	};

	function register() {
		if (registered) return;
		registered = true;
		tray.updateWorldMatrix(true, true);
		tray.getWorldQuaternion(trayQuat);
		tray.getWorldPosition(trayAt);
		trayNormal.set(0, 0, 1).applyQuaternion(trayQuat);
		group.localToWorld(eyeAt.set(0, EYE_Y, 0));
		for (const side of SIDES) near[side] = nearGone[side] = aimed[side] = -1;
		for (const sp of locked) tray.localToWorld(sp.world.set(sp.x, sp.y, 0.006));
		for (const c of chips) c.rec = hands.addGrabbable(c.spec);
		for (const slot of slots) hands.addZone(slot.spec);
		handle.rec = hands.addGrabbable(handle.spec);
		lastHolder = null;
	}
	function unregister() {
		if (!registered) return;
		registered = false;
		for (const c of chips) {
			hands.removeGrabbable(c.id);
			c.rec = null;
		}
		for (const slot of slots) hands.removeZone(slot.id);
		hands.removeGrabbable(HANDLE_ID);
		handle.rec = null;
		for (const m of slotMarks) m.visible = false;
	}

	// ── The run ─────────────────────────────────────────────────────────
	function applyAges(force) {
		for (const tw of twins) {
			const e = twinEffectiveAge(tw.hShown, age);
			if (!force && e === tw.eff) continue;
			tw.eff = e;
			if (typeof tw.section.setAge === 'function') tw.section.setAge(e);
			else {
				tw.par.age = e;
				tw.section.setParams(tw.par);
			}
		}
	}
	function placeKnob() {
		knob.position.set(T.rail.x0 + knobT * T.rail.travelM, T.rowY.rail, 0);
		knob.quaternion.identity();
	}
	function showAge() {
		const shown = AGE.from + AGE.readoutStep * Math.floor((age - AGE.from) / AGE.readoutStep + 1e-6);
		if (shown === shownAge) return;
		shownAge = shown;
		setNumber(SLOT.age, shown, false);
	}
	/** Age 15, nothing marked, no counts, the handle home; the chips stay. */
	function resetRun() {
		t = 0;
		knobT = 0;
		age = AGE.from;
		decade = 0;
		settleT = 0;
		returnT = -1;
		wallS = 0;
		moveS = 0;
		ranAgo = Infinity;
		pullHand = null;
		for (const tw of twins) {
			tw.hShown = tw.h;
			tw.maskShown = tw.mask;
			tw.k = 0;
			tw.marked.fill(0);
		}
		applyAges(true);
		clearMarks();
		setNumber(SLOT.countA, null);
		setNumber(SLOT.countB, null);
		shownAge = -1;
		showAge();
		commitDigits();
		placeKnob();
	}
	/** The habit names of a mask, in the sim's own order (a new array). */
	const namesOf = (mask) => TWIN_MODEL.habits.filter((_, i) => mask & (1 << i));
	/** The `result` event as the `result` object stands. */
	const resultEvent = () => ({ hA: result.hA, hB: result.hB, chipsA: result.chipsA, chipsB: result.chipsB, maskA: result.maskA, maskB: result.maskB, sameChips: result.sameChips, unchanged: result.unchanged, kA: result.kA, kB: result.kB, runs: result.runs, seed: result.seed, published: result.compare.published, skipped: result.skipped });
	/**
	 * One run of the two groups with a NEW seed: who is marked (how many is
	 * the sim's: fixed by the number of habits since D-059). The ONLY place
	 * where marks are drawn: after the student's own pull, or for skip().
	 * Nothing else ever changes them (bio R-1: no re-shuffle by itself).
	 */
	function showResult(wasSkipped) {
		seed = hash32((seedBase + Math.imul(runs + 1, 0x9e3779b9)) >>> 0) || 1;
		for (const tw of twins) tw.k = drawTwinGroup(tw.hShown, seed, tw.marked, tw.i);
		showMarks();
		setNumber(SLOT.countA, twins[0].k);
		setNumber(SLOT.countB, twins[1].k);
		showAge();
		commitDigits();
		runs++;
		counts.results++;
		skipped = skipped || !!wasSkipped;
		result.hA = twins[0].hShown;
		result.hB = twins[1].hShown;
		// WHICH chips each twin had (new arrays at every result: a listener may keep them).
		result.maskA = twins[0].maskShown;
		result.maskB = twins[1].maskShown;
		result.chipsA = namesOf(result.maskA);
		result.chipsB = namesOf(result.maskB);
		result.sameChips = result.maskA === result.maskB;
		result.unchanged = result.maskA === lastMask[0] && result.maskB === lastMask[1];
		lastMask[0] = result.maskA;
		lastMask[1] = result.maskB;
		result.kA = twins[0].k;
		result.kB = twins[1].k;
		compareTwins(twins[0].eval, twins[1].eval, result.compare);
		result.runs = runs;
		result.seed = seed;
		result.seconds = r3(moveS);
		result.yearsPerSecond = moveS > 0 ? r3(YEARS / moveS) : 0;
		result.skipped = !!wasSkipped;
		phase = 'result';
		returnT = 0;
		emit('result', resultEvent());
	}

	const defaultCover = (swap) => startWorldFade({ onSwap: swap });
	/** AGAIN: the covered reset. `by`: 'handle' | 'chip' | 'call'. */
	function rerun(by = 'call') {
		if (phase !== 'result') return false;
		phase = 'reset';
		const id = ++resetSeq;
		let swapped = false;
		const swap = () => {
			if (swapped || id !== resetSeq) return;
			swapped = true;
			resetRun();
		};
		const finish = () => {
			if (id !== resetSeq) return;
			swap();
			phase = 'setup';
			counts.reruns++;
			emit('rerun', { action: by !== 'call', runs, by });
		};
		let p = null;
		try {
			p = (cover || defaultCover)(swap);
		} catch (err) {
			console.error('[PAGE_ERROR] twin lab cover failed:', err);
		}
		if (p && typeof p.then === 'function') p.then(finish, finish);
		else finish();
		return true;
	}

	/** Nobody can see a swap (the calm glass or a world fade is complete, or
	 *  the session is not visible): slice A's rule. */
	function covered() {
		return WORLD_MIX_UNIFORMS.uCalmGlass.value >= 1 || WORLD_MIX_UNIFORMS.uWorldFade.value >= 1 || getSessionState().visibility !== 'visible';
	}
	function handBusy(side) {
		if (handle.rec.hand === side) return true;
		for (let i = 0; i < chips.length; i++) if (chips[i].rec.hand === side) return true;
		return false;
	}

	function update(dt, calm) {
		if (phase === 'off') return;
		const d = dt > 0 ? (dt < 0.1 ? dt : 0.1) : 0;
		frozen = !!calm;

		// CALM: what a hand holds is let go (the layer does the same in its own
		// calm state) ...
		if (frozen) {
			for (let i = 0; i < chips.length; i++) if (chips[i].rec.hand) hands.release(chips[i].id, 'calm');
			if (handle.rec.hand) hands.release(HANDLE_ID, 'calm');
		}
		// ... and a chip goes back to its pool place: at once when nobody can
		// see it, else eased when the view is live again.
		const unseen = covered();
		for (let i = 0; i < chips.length; i++) {
			const c = chips[i];
			const state = c.rec.state;
			// Taken or pulled out of its slot (a pull lifts it before `onGrab`).
			if (c.slot >= 0 && (state === 'held' || state === 'pull')) unassign(c, c.rec.hand);
			if (c.pendingHome && !c.rec.hand) {
				if (unseen) {
					hands.home(c.id);
					c.pendingHome = false;
					counts.homes++;
				} else if (!frozen) {
					hands.setDock(c.id, c.dock);
					c.pendingHome = false;
					counts.homes++;
				}
			}
		}

		// Where a carried chip will go: the slot the layer has lit beside it,
		// else the slot it covers as seen from the seat eye.
		const carrying = !frozen && chipsLive();
		for (let s = 0; s < 2; s++) {
			const side = SIDES[s];
			let at = -1;
			const id = carrying ? hands.heldBy(side) : null;
			const c = id ? chipById(id) : null;
			if (c) {
				if (slotOpen(near[side], c)) at = near[side];
				else {
					_dir.copy(c.group.getWorldPosition(_chip)).sub(eyeAt);
					const down = _dir.dot(trayNormal);
					if (down < -1e-6) {
						// E + k (chip - E) lies on the board; k >= 1: the board is behind the chip.
						const k = _hit.copy(trayAt).sub(eyeAt).dot(trayNormal) / down;
						if (k >= 1 && (k - 1) * _dir.length() <= T.aimMaxM) {
							tray.worldToLocal(_hit.copy(eyeAt).addScaledVector(_dir, k));
							let best = Infinity;
							for (let q = 0; q < slots.length; q++) {
								if (!slotOpen(q, c)) continue;
								const p = slots[q].anchor.position;
								const dist = Math.hypot(p.x - _hit.x, p.y - _hit.y);
								// (The aimed slot keeps its hold a little longer: no flicker between neighbours.)
								if (dist <= T.zoneM * (aimed[side] === q ? 1.25 : 1) && dist < best) {
									best = dist;
									at = q;
								}
							}
						}
					}
				}
			}
			aimed[side] = at;
			if (at >= 0) slotMarks[s].position.set(slots[at].anchor.position.x, slots[at].anchor.position.y, 0.013);
			slotMarks[s].visible = at >= 0;
		}
		frameNo++;

		// The handle: the layer has written the hand's pose into the knob;
		// only its travel along the rail is read, then the knob is put back
		// on the rail.
		const holder = handle.rec.state === 'held' ? handle.rec.hand : null;
		const raw = knob.position.x;
		if (holder !== lastHolder) {
			lastHolder = holder;
			// After a result the handle is (or is on its way) home: the hand's
			// travel counts from where it took it.
			bias = raw - (T.rail.x0 + (phase === 'result' || phase === 'reset' ? 0 : knobT) * T.rail.travelM);
		}
		let target = holder ? clamp01((raw - bias - T.rail.x0) / T.rail.travelM) : 0;
		// The stop takes the handle in: the last millimetres need no aim.
		if (target >= 1 - P.endSnap) target = 1;
		if (!frozen) {
			ranAgo += d;
			if (phase === 'setup' || phase === 'pull') {
				const before = t;
				if (holder && target > t) {
					// Forward only, and never faster than the whole travel in `minS`.
					t = Math.min(target, t + d / P.minS);
					moveS += d;
				}
				if (phase === 'setup') {
					if (t * T.rail.travelM >= P.startM) {
						// A deliberate stretch of travel: the run starts, the chips lock.
						phase = 'pull';
						pullHand = holder;
						counts.pulls++;
						emit('pull-start', { action: true, hand: holder, hA: twins[0].h, hB: twins[1].h });
					} else if (!holder && t > 0) {
						// Let go before that: nothing has started, the handle is home again.
						t = Math.max(0, t - d / P.backS);
						if (t === 0) moveS = 0;
					}
				}
				if (phase === 'pull') {
					wallS += d;
					if (t > before) ranAgo = 0;
					age = AGE.from + YEARS * t;
					const dec = Math.floor((age - AGE.from) / AGE.tickEvery + 1e-6);
					if (dec !== decade) {
						decade = dec;
						// A tick at 25, 35, 45, 55; the end has its own stop.
						if (dec < YEARS / AGE.tickEvery) pulse(holder, L.haptics.decade);
					}
					if (t >= 1) {
						t = 1;
						age = AGE.to;
						phase = 'settle';
						settleT = P.settleS;
						pulse(holder, L.haptics.stop);
						// The handle is let go at the stop and stays on its rail.
						if (handle.rec.hand) hands.release(HANDLE_ID, 'calm');
						emit('pull-done', { action: true, hand: holder || pullHand, seconds: r3(moveS), wallSeconds: r3(wallS) });
					}
				}
				knobT = t;
			} else if (phase === 'settle') {
				settleT -= d;
				if (settleT <= 0) showResult(false);
			} else {
				// After the result the handle eases home by itself (a small prop on its rail).
				if (returnT >= 0 && knobT > 0) {
					returnT += d;
					knobT = 1 - smooth(clamp01((returnT - P.returnDelayS) / P.returnS));
				}
				// AGAIN by the handle: the same deliberate stretch of travel asks
				// for the next run; the pull then goes on from under the cover.
				if (phase === 'result' && holder && target * T.rail.travelM >= P.startM) rerun('handle');
			}
		}
		placeKnob();

		// The display follows: the arteries by the sim's effective age, the digits.
		if (phase === 'setup' || phase === 'pull')
			for (let i = 0; i < 2; i++) {
				twins[i].hShown = twins[i].h;
				twins[i].maskShown = twins[i].mask;
			}
		applyAges(false);
		showAge();
		commitDigits();

		// A hand that closes at a clamped chip (nothing taken): it is fixed.
		for (let s = 0; s < 2; s++) {
			const side = SIDES[s];
			const sq = hands.squeeze(side);
			const was = closed[side];
			const now = sq && sq.tracked ? (was ? sq.max > HANDS.openAt : sq.max >= HANDS.closeAt) : false;
			closed[side] = now;
			if (!now || was || frozen || handBusy(side) || !hands.palm(side, _palm)) continue;
			// The nearest clamped chip within reach of the palm, if any.
			let at = -1;
			let best = T.lockedTryM;
			for (let k = 0; k < locked.length; k++) {
				const dist = _palm.distanceTo(locked[k].world);
				if (dist <= best) {
					best = dist;
					at = k;
				}
			}
			if (at < 0) continue;
			counts.lockedTries++;
			lockMark.position.set(locked[at].x, locked[at].y, 0.013);
			lockMark.visible = true;
			lockT = 0.7;
			pulse(side, L.haptics.locked);
			emit('locked-try', { twin: TWINS[locked[at].twin], chip: locked[at].name, hand: side });
		}
		if (lockT > 0 && !frozen) {
			lockT -= d;
			if (lockT <= 0) lockMark.visible = false;
		}
	}

	// ── Reports (set-up and audits: allocate) ───────────────────────────
	function layoutReport() {
		group.updateWorldMatrix(true, true);
		const V = (x, y, z) => new THREE.Vector3(x, y, z);
		const both = (pts) => ({ fromE: angularBox(pts, EYE_Y), fromLow: angularBox(pts, EYE_Y - 0.1) });
		const rows = {};
		// The section: the cut face, the tube's far side and the slab under it (model metres).
		for (const tw of twins) {
			const pts = [];
			for (const x of [SECTION_PIECE.xMin, 0, SECTION_PIECE.xMax])
				for (const [y, z] of [
					[0.09, 0],
					[-0.145, 0],
					[0, -0.09],
					[0.09, -0.02],
					[-0.13, -0.14],
					[-0.145, -0.14],
				])
					pts.push(tw.section.group.localToWorld(V(x, y, z)));
			rows[`section${tw.name}`] = both(pts);
			const half = pitch * 5;
			rows[`grid${tw.name}`] = both([V(-half, -half, 0), V(half, -half, 0), V(half, half, 0), V(-half, half, 0)].map((p) => p.applyMatrix4(gridFrames[tw.i].matrix)));
		}
		const P3 = digitGeo.attributes.position;
		const slotPts = (from, to) => {
			const pts = [];
			for (let i = from * 42; i < to * 42; i++) pts.push(V(P3.getX(i), P3.getY(i), P3.getZ(i)));
			return pts;
		};
		rows.countA = both(slotPts(SLOT.countA, SLOT.countA + 2));
		rows.countB = both(slotPts(SLOT.countB, SLOT.countB + 2));
		rows.ageDigits = both(slotPts(SLOT.age, SLOT.age + 2));
		const trayPts = [];
		for (const x of [-BOARD.halfX, BOARD.halfX]) for (const y of [BOARD.y0, BOARD.y1]) trayPts.push(tray.localToWorld(V(x, y, 0)));
		for (const sp of locked) trayPts.push(tray.localToWorld(V(sp.x, sp.y + 0.0255, 0.012)));
		rows.tray = both(trayPts);
		// The tray's far edge direction by direction (the route's bottom row
		// of controls stands above it): yaw and elevation from E and from E - 0.10.
		const r1 = (n) => Math.round(n * 10) / 10;
		rows.trayFarEdge = [];
		for (let k = 0; k <= 22; k++) {
			const p = tray.localToWorld(V(-BOARD.halfX + (2 * BOARD.halfX * k) / 22, BOARD.y1, 0.012));
			const flat = Math.hypot(p.x, p.z);
			rows.trayFarEdge.push({ yaw: r1(Math.atan2(p.x, -p.z) / DEG), fromE: r1(Math.atan2(p.y - EYE_Y, flat) / DEG), fromLow: r1(Math.atan2(p.y - EYE_Y + 0.1, flat) / DEG) });
		}
		// UI-70: every interactive centre against the palm's own box (no slack used).
		const reach = [];
		const add = (id, object, radius, x = 0) => {
			const p = object.getWorldPosition(V(0, 0, 0));
			p.x += x;
			reach.push({ id, ...reachCheck(p), withSlack: reachCheck(p, radius + HANDS.nearM).ok });
		};
		for (const c of chips) if (c.slot < 0) add(c.id, c.group, T.chipRadiusM);
		for (const slot of slots) add(slot.id, slot.anchor, T.zoneM);
		add('Twin_Handle@15', knob, T.rail.grabRadiusM, -knobT * T.rail.travelM);
		add('Twin_Handle@65', knob, T.rail.grabRadiusM, (1 - knobT) * T.rail.travelM);
		return { magnification: CUTAWAY.magnification * D.scale, mmPerMetre: 1000 / (CUTAWAY.magnification * D.scale), distanceM: D.R, rows, reach, reachOk: reach.every((r) => r.ok) };
	}

	function stats() {
		const tri = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;
		const section = twins.map((tw) => (tw.section.mesh ? tri(tw.section.mesh.geometry) : 0));
		const token = tri(chips[0].token.mesh.geometry);
		const parts = {
			sections: { draws: 2, triangles: section[0] + section[1], sharedGeometry: !!twins[0].section.mesh && !!twins[1].section.mesh && twins[0].section.mesh.geometry === twins[1].section.mesh.geometry },
			figures: { draws: 1, triangles: figures.count * tri(figGeo), instances: figures.count },
			marks: { draws: marks.visible ? 1 : 0, triangles: marks.count * 2, instances: marks.count },
			digits: { draws: digits.visible ? 1 : 0, triangles: digitGeo.drawRange.count / 3 },
			ageIcon: { draws: 1, triangles: token },
			tray: { draws: 1, triangles: tri(tray.getObjectByName('Twin_Tray_Base').geometry) },
			locked: { draws: 1, triangles: tri(tray.getObjectByName('Twin_Locked').geometry) },
			handle: { draws: 1, triangles: tri(knob.children[0].geometry) },
			chips: { draws: chips.length, triangles: chips.length * token },
		};
		let draws = 0;
		let triangles = 0;
		for (const k of Object.keys(parts)) {
			draws += parts[k].draws;
			triangles += parts[k].triangles;
		}
		return { draws, triangles, parts, newPrograms: ['stock basic with instancing (Twin_Figures, Twin_Marks)'], textures: ['Twin_Palette 8 x 1'] };
	}

	const api = {
		group,
		tray,
		display,
		knob,
		figures,
		marks,
		digits,
		sections: twins.map((tw) => tw.section),
		result,
		enter(options = {}) {
			if (phase !== 'off') return true;
			seedBase = options.seed !== undefined && options.seed !== null ? options.seed >>> 0 : (Math.random() * 4294967296) >>> 0;
			if (!options.keep) {
				runs = 0;
				skipped = false;
				result.kA = result.kB = null;
				result.runs = 0;
				result.unchanged = false;
				lastMask[0] = lastMask[1] = -1;
				layChips(options.chips || null);
			} else if (options.chips) layChips(options.chips);
			else recount();
			frozen = false;
			pullAllowed = options.pull !== false;
			handleLock.visible = !pullAllowed;
			lockT = 0;
			lockMark.visible = false;
			closed.left = closed.right = false;
			group.visible = true;
			register();
			phase = 'setup';
			resetRun();
			return true;
		},
		leave() {
			if (phase === 'off') return;
			resetSeq++;
			unregister();
			// What was in a hand or on its way lies in the pool the next time.
			for (const c of chips) if (c.slot < 0) putDirect(c, -1);
			for (const slot of slots) slot.coming = -1;
			phase = 'off';
			group.visible = false;
		},
		skip(options = {}) {
			if (phase === 'off') return false;
			if (!options.fresh && (phase === 'result' || phase === 'settle')) {
				// A finished run is on the display (or its stop was just reached):
				// it STAYS as it is. The marks never re-shuffle by themselves
				// (bio R-1); no second `result` event for the same run.
				if (phase === 'settle') showResult(false);
				if (handle.rec && handle.rec.hand) hands.release(HANDLE_ID, 'calm');
				knobT = 0;
				returnT = -1;
				placeKnob();
				return true;
			}
			resetSeq++;
			// `keep`: the run is finished with the chips that lie in the slots now.
			const want = options.keep ? { A: twins[0].tokens.slice(), B: twins[1].tokens.slice() } : L.defaults;
			// Fresh records: nothing in a hand, no ease on its way, every zone free.
			unregister();
			layChips(want);
			register();
			phase = 'setup';
			resetRun();
			t = 1;
			age = AGE.to;
			applyAges(true);
			showResult(true);
			// The handle is home at once (no ease to watch after a skip).
			knobT = 0;
			returnT = -1;
			placeKnob();
			return true;
		},
		rerun,
		/** The lesson holds the handle back (a block on the rail) until its
		 *  line before the lever was shown (TWIN.pan.2), then lets it go. */
		setPullAllowed(on) {
			pullAllowed = !!on;
			handleLock.visible = !pullAllowed;
			if (!pullAllowed && handle.rec && handle.rec.hand) hands.release(HANDLE_ID, 'calm');
		},
		update,
		layoutReport,
		stats,
		get active() {
			return phase !== 'off';
		},
		get phase() {
			return phase;
		},
		get age() {
			return age;
		},
		get placed() {
			return twins[0].h + twins[1].h;
		},
		get runs() {
			return runs;
		},
		get done() {
			return runs > 0;
		},
		get held() {
			return handle.rec && handle.rec.state === 'held' ? handle.rec.hand : null;
		},
		get pullAllowed() {
			return pullAllowed;
		},
		/** THE STRIP'S CLOCK while the lab stands (bio build review 2026-12-12
		 *  part 2.5; the world words it with existing rows only):
		 *    'running'  the handle is in a hand and the age is running (it
		 *               ran within `pull.clockHoldS`), and the short settle
		 *               that follows the stop at 65
		 *    'result'   a result of the student's own pull stands: the rate is
		 *               `result.yearsPerSecond` = 50 years / the seconds in
		 *               which the age actually ran (`result.seconds`: rests of
		 *               the handle and pauses are not in it)
		 *    'stopped'  everything else: the set-up at 15, the handle resting
		 *               or held still before 65, a pause (also over a result),
		 *               the covered reset, and a result of `skip()` (nothing
		 *               ran: no rate exists) */
		get clock() {
			if (frozen || phase === 'off') return 'stopped';
			if (phase === 'result') return result.seconds > 0 ? 'result' : 'stopped';
			if ((phase === 'pull' && handle.rec && handle.rec.state === 'held') || phase === 'settle') return ranAgo <= P.clockHoldS ? 'running' : 'stopped';
			return 'stopped';
		},
		status() {
			const list = (tw) => {
				const out = [];
				for (let i = 0; i < GROUP; i++) if (tw.marked[i]) out.push(i);
				return out;
			};
			// (The instance colours are 32-bit floats: compared with a tolerance.)
			let inked = 0;
			for (let i = 0; i < 2 * GROUP; i++) {
				figures.getColorAt(i, _color);
				if (Math.abs(_color.r - C_INK.r) + Math.abs(_color.g - C_INK.g) + Math.abs(_color.b - C_INK.b) < 1e-4) inked++;
			}
			return {
				active: phase !== 'off',
				phase,
				frozen,
				age: r3(age),
				shownAge,
				t: r3(t),
				knobT: r3(knobT),
				hA: twins[0].h,
				hB: twins[1].h,
				shown: twins.map((tw) => ({ twin: tw.name, h: tw.hShown, effectiveAge: r3(tw.eff), sectionAge: tw.section.params ? r3(tw.section.params.age) : null })),
				// (A drawn count is never 0: null = nothing is shown.)
				kA: twins[0].k > 0 ? twins[0].k : null,
				kB: twins[1].k > 0 ? twins[1].k : null,
				runs,
				seed,
				skipped,
				held: api.held,
				pullAllowed,
				clock: api.clock,
				aimed: { left: aimed.left >= 0 ? slots[aimed.left].id : null, right: aimed.right >= 0 ? slots[aimed.right].id : null },
				chips: chips.map((c) => ({ id: c.id, name: c.name, slot: c.slot >= 0 ? slots[c.slot].id : null, state: c.rec ? c.rec.state : null, hand: c.rec ? c.rec.hand : null })),
				slots: slots.map((s) => ({ id: s.id, chip: s.chip >= 0 ? chips[s.chip].id : null })),
				marked: { A: list(twins[0]), B: list(twins[1]) },
				drawn: { tiles: marks.visible ? marks.count : 0, inkedFigures: inked, digits: Array.from(digitValue), digitTriangles: digitGeo.drawRange.count / 3 },
				pull: { seconds: r3(moveS), wallSeconds: r3(wallS), yearsPerSecond: moveS > 0 ? r3((YEARS * t) / moveS) : 0 },
				result: { ...result, compare: { ...result.compare } },
				counts: { ...counts },
				log: log.slice(-24),
			};
		},
		dispose() {
			api.leave();
			if (group.parent) group.parent.remove(group);
			for (const tw of twins) if (!makeSection && typeof tw.section.dispose === 'function') tw.section.dispose();
			if (sharedGeometry) sharedGeometry.dispose();
			for (const g of [figGeo, tileGeo, digitGeo, lockMark.geometry, slotMarkGeo]) g.dispose();
			for (const m of [figMat, digitMat, trayMat, lockMark.material, slotMarkMat]) m.dispose();
			palette.dispose();
			tray.traverse((o) => {
				if (o.isMesh && o.geometry) o.geometry.dispose();
			});
			ageIcon.mesh.geometry.dispose();
			figures.dispose();
			marks.dispose();
			if (hands.features && hands.features.twin === api) delete hands.features.twin;
		},
	};
	// A slice built on the layer registers itself (audits read `hands.features`).
	if (hands.features) hands.features.twin = api;
	return api;
}
