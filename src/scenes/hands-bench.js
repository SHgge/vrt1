/**
 * @file Beat H9, "the habit bench" (owner: xr-interaction-engineer; T-013
 * step 2, D-063; design docs/lesson/V6-OWNER-TRY-1.md section 4 with 1.1
 * hand grammar, 1.3 go-on rule, 5 completion; bio docs/reviews/
 * bio-2026-12-13-owner-try-1.md Part 3 and its answers BQ-D1..D4, which
 * override). It REPLACES slice C's chip set-up (HT-01) with `hands=1`; the
 * twin lab itself (src/scenes/twin-lab.js) is untouched and stays HT-01's
 * fallback. Loaded only in the lazy `hands` chunk. SELF-CONTAINED: it draws
 * no text (pictograms and the lab's digits only), plays no sound and knows
 * nothing of the lesson's lines: it gives the lesson events with SCRIPT ids
 * (from src/sim/habit-model.js) and anchors to point at.
 *
 * What the student does (one hand is enough, either finger button takes):
 *   D2 TURN THE FACTORS  twin B's board (3 x 3, two clamped) stands on the
 *        bench. Close the hand at a token (or aim and press: it comes to the
 *        hand): it comes OFF the board and turns over in the hand (0.4 s)
 *        to its back, the habit or the help that lowers the factor. Let go
 *        anywhere: it docks in the HABITS RACK by itself. A token NEVER goes
 *        back on the board (nothing is ever put on: there is no call for
 *        it). Age and heredity are clamped: a hand that closes at one makes
 *        it wiggle, nothing comes off (its line once, `token-locked`).
 *        Three tokens off unlock the age handle (`all-off-enough`).
 *   D3 PULL 50 YEARS     the twin lab's own handle and pull (15 -> 65,
 *        forward only, 25 mm deliberate start, ticks every ten years, the
 *        stop), drawn as the kit's age handle on its rail. The far display is
 *        the lab's: both sections, the two groups of 100, the counts. Twin B
 *        carries the habits of tokens 1, 6, 7 that are off (the twin model as
 *        built: 11 / 9 / 7 / 5 of 100); tokens 3, 4, 5, 8 change no count and
 *        no artery (bio defect 8). Twin A's board stands far beside its
 *        section: the SAME nine tokens (BQ-D1), never changed.
 *   D4 KEEP ONE (OPTIONAL) after the result the rack holds the four habit
 *        faces (HAB.card.1-4: the taken token of that face, else one more of
 *        it); take one and let go at the POCKET at the chest: `kept`. A new
 *        choice sends the old one back to the rack. Nothing asks for it.
 *   D5 NEXT              a large still plate at the bench's right (poke it,
 *        aim and press, or the mouse), in view from the first frame. Before
 *        the result: the first press rings the thing to do ('ring'), the
 *        second is Skip ('skip': the run finishes with the tokens taken).
 *        From the result on every press goes on ('next'), kept or not.
 *
 * Nothing is scored, nothing is timed, no reward look (no Mint, no sparkle,
 * no rising tone); the only haptics are the layer's own take, the lab's
 * decade ticks and stop, a soft "fixed" pulse at a clamped token and a tick
 * at the NEXT plate.
 *
 *   const bench = createHandsBench({ hands, interactions?, onEvent?, cover?,
 *     makeSection?, seed? });
 *     hands         the layer of src/core/hands.js
 *     interactions  the core's interaction system (the NEXT plate's ray and
 *                   mouse press); without it the plate is poke-only
 *     onEvent       ({ type: 'hands', what, action?, ... }) => void
 *     cover, makeSection   passed to the twin lab (its covered reset; the
 *                   section models)
 *   bench.group     `Bench_Root`: add it to a still seat-frame parent at
 *                   identity BEFORE the warm-up (hidden until `enter`)
 *   bench.enter({ seed?, pull? }) -> true    the board full, age 15, the
 *                   rack empty; `pull: false` holds the handle back until
 *                   `setPullAllowed(true)` (TWIN.pan.2 first, bio A.4).
 *                   Shows at once: call it in a covered swap
 *   bench.leave()   everything off, nothing registered with the layer
 *   bench.skip()    the finished run at once (call it under a cover): the
 *                   tokens taken stay off (none taken: tokens 1, 6, 7 come
 *                   off by the model), nothing in a hand, the pocket empty,
 *                   NEXT ready. A shown result stays as it is
 *   bench.next(by = 'call') -> 'ring' | 'skip' | 'next'   the lesson's
 *                   «Дараах» (the plate calls the same)
 *   bench.setPullAllowed(on)   the lesson's hold on the handle
 *   bench.hint(what, level)    THE WAY ON (V6 1.3, af6309d's V5_WAY):
 *                   what = 'bench-token' | 'bench-handle' | 'bench-next' |
 *                   'bench-pocket' (or 'token', 'pull', 'next', 'pocket');
 *                   level 1 = a slow ring at the thing and three soft
 *                   ticks, 2 = also the finger of both gloves curls slowly
 *                   (`hands.showPinch`), 0 = off. Nothing in a calm state
 *   bench.ask       the hint key of the act the beat waits for now
 *   bench.targets() -> { token, handle, next, pocket, keep, labelA, boardA }
 *                   world points (new Vector3s; null where none): the ask's
 *                   anchors for the lesson (`labelA`: where HB15.card.1
 *                   stands under twin A's far board)
 *   bench.update(dt, calm)   once per frame AFTER the hands layer
 *   bench.calm(on)  a latch ORed with update's `calm` and the session's Calm
 *                   (either one freezes the bench; held tokens go home)
 *   bench.result    the SAME object: the sim's result (hA, hB, kA, kB,
 *                   noteA, noteB, modelNote, finding, lookA, lookB, lines)
 *                   and the lab's run (seconds, yearsPerSecond, skipped);
 *                   kA / kB null before the first result
 *   bench.board, rack, nextPlate, pocket, handle, farBoardA   the kit's parts
 *   bench.lab       the twin lab inside (the world's strip reads its
 *                   `clock`, `result.yearsPerSecond`, `layoutReport()`)
 *   bench.status(), bench.layoutReport(), bench.stats(), bench.dispose()
 *   flags (read only): active, phase ('off' | 'board' | 'pull' | 'result'),
 *     off (tokens off), unlocked, pullAllowed, done (a result stands),
 *     kept (card 1-4 or 0: private, never for the teacher page), held
 *   events (`onEvent`), `action: true` on the student's own acts:
 *     'token-taken'   { id, card, side: 'back', hand, how, lines, note,
 *                     mark, habit, off, unlocked }   a token came off
 *     'token-locked'  { id, card, hand, firstTry, lines }   age / heredity
 *     'all-off-enough' { off }                      once: the handle unlocks
 *     'pull-start'    { hand }                      the board is fixed
 *     'age'           { age }                       25 .. 65 during a pull
 *     'pulled'        { hA, hB, kA, kB, noteA, noteB, modelNote, finding,
 *                     lines, seconds, yearsPerSecond, skipped }: the result
 *     'kept'          { card, lines, hand, replaced }   in the pocket
 *     'next'          { result: 'ring' | 'skip' | 'next', by, hand }
 *     and one the brief did not list: 'token-docked' { id, where }
 *
 * DEVICE CHECKS (an adult first): the reach of all nine tokens and the
 * pocket from the seat, the token turn read in the hand, NEXT found without
 * help, the far board legible. Every feel value here is EXTRAPOLATION.
 */
import * as THREE from 'three';
import * as kit from '../bio/hands-kit.js';

import { BENCH, createAgeHandle, createBenchBoard, createBenchToken, createHabitRack, createNextPlate, createPocket } from '../bio/hands-kit3.js';
import { EYE_Y, placeOnShell } from '../core/layout.js';
import { HABIT_TOKENS, createHabitBench } from '../sim/habit-model.js';
import { HANDS, reachCheck, reachPoint } from '../core/hands.js';
import { TWIN_LAB, createTwinLab } from './twin-lab.js';
import { WORLD_MIX_UNIFORMS } from '../core/fade.js';
import { getSessionState } from '../core/session-state.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const DEG = Math.PI / 180;
const SIDES = Object.freeze(['left', 'right']);
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const r3 = (n) => Math.round(n * 1000) / 1000;

/** Every number of the bench (metres, seconds; seat frame of
 *  src/core/layout.js: E = (0, 1.20, 0), forward -Z). Places are
 *  `reachPoint(front, side, below)`: in front of the shoulder line, to the
 *  right of the midline, below E. */
export const HANDS_BENCH = Object.freeze({
	ids: Object.freeze({ next: 'Bench_Next', handle: 'Twin_Handle' }),
	place: Object.freeze({
		/** THE TRAY: the twin lab's own frame (+X right, +Y up the slope away
		 *  from the student, +Z out of it; a desk 35 degrees from level), a
		 *  little lower than the lab's so the board's far edge stays under
		 *  the route's bottom row of controls from E - 0.10. Its rows from the
		 *  student outwards: the age rail (the lab's `rowY.rail`, -0.075),
		 *  then twin B's board on the left, the rack on the right with NEXT
		 *  between the rack and the rail's right end. */
		tray: Object.freeze({ front: 0.315, side: 0, below: 0.405, slopeDeg: 35 }),
		/** Twin B's board centre on the tray: its near edge 3 cm above the rail's strip. */
		board: Object.freeze({ x: -0.13, y: 0.084 }),
		/** The rack's middle; it leans `leanDeg` back from level (its tokens'
		 *  backs then face the eye, its far row stays low). */
		rack: Object.freeze({ x: 0.165, y: 0.085, leanDeg: 20 }),
		/** NEXT: large, still, on the tray's right (poke, ray or mouse). */
		next: Object.freeze({ x: 0.19, y: -0.012, w: 0.1, h: 0.062 }),
		/** The pocket at the chest, left of the rail (seat frame). */
		pocket: Object.freeze({ front: 0.22, side: -0.27, below: 0.38 }),
	}),
	token: Object.freeze({
		/** Grab sphere: small enough that a palm at one token never has its
		 *  neighbour (pitch 78 mm) inside the layer's 50 mm near band, so a
		 *  hand closing at a clamped token takes nothing. */
		radiusM: 0.025,
		turnS: 0.4,
		dockDelayS: 0.1,
		/** A closing hand this near a clamped token is a try to take it. */
		lockedTryM: 0.07,
		/** The clamped token's "no": 3 swings in 0.5 s. */
		wiggleS: 0.5,
		wiggleRad: 0.14,
		/** A keep token appears in the rack in this time (scale from 0). */
		growS: 0.3,
	}),
	/** A keep token let go this near the pocket goes into it. */
	pocket: Object.freeze({ catchM: 0.15 }),
	next: Object.freeze({ touchM: 0.045, pressS: 0.25, ringS: 5 }),
	/** Twin A's far board: beside its section, this much of the near size. */
	farBoard: Object.freeze({ scale: 0.5, gapDeg: 1.2, elevDeg: 3.6 }),
	/** Haptic rows (strength, ms; EXTRAPOLATION until the device check). */
	haptics: Object.freeze({ locked: Object.freeze([0.25, 30]), next: Object.freeze([0.3, 20]) }),
	/** Hint level 2: the gloves' index curls this far, this slowly. */
	hint: Object.freeze({ curl: 0.7, periodS: 1.25 }),
	/** The pocket's four cards (HAB.card.1-4, bio 3.4) by the back pictogram
	 *  a token shows, and the token an added one is made of when no token
	 *  of that back is on the rack. ANY rack token whose back is one of the
	 *  four goes into the pocket as that card (the pocket keeps the HABIT
	 *  shown, not the factor: the weight token's back is the move pictogram,
	 *  BQ-D2, so it is card 1; cholesterol's and diabetes' are card 4). */
	keep: Object.freeze({ backs: Object.freeze({ move: 1, noSmoke: 2, fruit: 3, share: 4 }), make: Object.freeze({ 1: 'inactive', 2: 'smoke', 3: 'diet', 4: 'pressure' }) }),
});

const B = HANDS_BENCH;
const TK = B.token;
const LAB_CHIPS = Object.freeze([0, 1, 2, 3, 4, 5].map((i) => `Twin_Chip_${i}`));
const LAB_SLOTS = Object.freeze(['A', 'B'].flatMap((t) => [0, 1, 2].map((k) => `Twin_Slot_${t}${k}`)));
const HINTS = Object.freeze({ 'bench-token': 'token', token: 'token', take: 'token', 'bench-handle': 'handle', handle: 'handle', pull: 'handle', 'bench-next': 'next', next: 'next', 'bench-pocket': 'pocket', pocket: 'pocket', keep: 'pocket' });

// ── Scratch (module level: no allocation per frame) ─────────────────────
const _v = new THREE.Vector3();
const _w = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _m = new THREE.Matrix4();
const _s = new THREE.Vector3();

/** THE WAY ON's ring (the look of src/core/hands-hint.js and H5's: Lagoon,
 *  a slow pulse IN onto the thing, <= 1 Hz, UI-84 / UI-86; three soft ticks
 *  in the hands, UI-72: with a visible twin). One draw while shown; nothing
 *  in a calm state. */
export const BENCH_WAY = Object.freeze({ color: 0x5fcfe0, periodS: 1.25, far: 1.6, opacity: 0.9, ticks: 3, tick: Object.freeze({ strength: 0.15, ms: 12 }), tickAt: 0.5, gapM: 0.006 });
const _wayEye = new THREE.Vector3();
const _wayScale = new THREE.Vector3();

function createWayRing({ hands, parent, name, eye }) {
	const P = BENCH_WAY;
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

function safeCall(fn, a) {
	if (!fn) return;
	try {
		fn(a);
	} catch (err) {
		console.error('[PAGE_ERROR] habit bench event handler failed:', err);
	}
}

/**
 * @param {{ hands: object, interactions?: object | null, onEvent?: ((e:
 *   object) => void) | null, cover?: ((swap: () => void) => unknown) | null,
 *   makeSection?: ((o: object) => object) | null, seed?: number }} o
 */
export function createHandsBench({ hands, interactions = null, onEvent = null, cover = null, makeSection = null, seed = undefined }) {
	if (!hands || typeof hands.addGrabbable !== 'function') throw new Error('hands-bench: needs the hands layer (src/core/hands.js)');
	const P = B.place;

	const group = new THREE.Group();
	group.name = 'Bench_Root';
	group.visible = false;

	// ── The twin lab inside: its display, its handle, its run ────────────
	// (Its constructor registers itself as `hands.features.twin`: the world's
	// own lab, if any, keeps that place.)
	const prevTwin = hands.features ? hands.features.twin : undefined;
	/** The lab's events while the bench is on (set below). */
	let labEvent = null;
	const lab = createTwinLab({ hands, kit, makeSection, cover, onEvent: (e) => labEvent && labEvent(e) });
	if (hands.features) {
		if (prevTwin === undefined) delete hands.features.twin;
		else hands.features.twin = prevTwin;
	}
	group.add(lab.group);

	// The lab's own tray (pool, slots, header, clamped chips) is not this
	// beat's: hidden and far away, so its clamped chips are never within a
	// hand's reach. Its handle is kept: re-hung on the bench's tray (the
	// lab's own frame and rail row), drawn by the kit's age handle.
	const tray = new THREE.Group();
	tray.name = 'Bench_Tray';
	reachPoint(P.tray.front, P.tray.side, P.tray.below, tray.position);
	tray.rotation.x = (P.tray.slopeDeg - 90) * DEG;
	group.add(tray);
	tray.add(lab.knob);
	const labKnobMesh = lab.knob.getObjectByName('Twin_Handle_Knob');
	if (labKnobMesh) labKnobMesh.visible = false;
	lab.tray.visible = false;
	lab.tray.position.y -= 40;
	const handle = createAgeHandle();
	handle.group.name = 'Bench_AgeHandle';
	handle.group.rotation.x = 90 * DEG;
	handle.group.position.set(0, TWIN_LAB.tray.rowY.rail, 0);
	tray.add(handle.group);

	// ── Near: twin B's board, the rack, NEXT (on the tray), the pocket ───
	const eye = new THREE.Vector3(0, EYE_Y, 0);
	const clampedIdx = HABIT_TOKENS.map((t, i) => (t.locked ? i : -1)).filter((i) => i >= 0);
	const board = createBenchBoard({ clamped: clampedIdx });
	board.group.name = 'Bench_Board';
	board.group.position.set(P.board.x, P.board.y, 0);
	tray.add(board.group);

	// The rack leans back a little from level (its tokens lean back towards the student).
	const rack = createHabitRack({ docks: BENCH.rackDocks });
	rack.group.name = 'Bench_Rack';
	rack.group.position.set(P.rack.x, P.rack.y, 0);
	rack.group.rotation.x = (90 - P.tray.slopeDeg - P.rack.leanDeg) * DEG;
	tray.add(rack.group);

	const next = createNextPlate({ width: P.next.w, height: P.next.h });
	next.group.name = 'Bench_NextPlate';
	next.group.position.set(P.next.x, P.next.y, 0);
	tray.add(next.group);

	const pocket = createPocket();
	pocket.group.name = 'Bench_Pocket';
	reachPoint(P.pocket.front, P.pocket.side, P.pocket.below, pocket.group.position);
	pocket.group.lookAt(eye.x, pocket.group.position.y, eye.z);
	pocket.group.rotateX(-30 * DEG);
	group.add(pocket.group);

	/** A pose of `anchor` in the bench root's frame (set-up and enter). */
	function poseIn(anchor, pos, quat) {
		group.updateWorldMatrix(true, true);
		_m.copy(group.matrixWorld).invert().multiply(anchor.matrixWorld);
		_m.decompose(pos, quat, _s);
	}

	// ── The tokens ───────────────────────────────────────────────────────
	/** state: 'board' | 'hand' | 'going' (to the rack or the pocket) | 'rack' | 'pocket' | 'locked' | 'hidden' */
	const tokens = HABIT_TOKENS.map((t, i) => {
		const k = createBenchToken(t.icon, t.back || t.icon);
		k.group.name = `Bench_Token_${t.id}`;
		group.add(k.group);
		return { i, t, id: k.group.name, kind: 'board', k, group: k.group, state: t.locked ? 'locked' : 'board', socket: i, dockIndex: -1, keepCard: 0, turnT: -1, wiggleT: -1, growT: -1, pendingDock: false, to: null, home: { position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), space: 'parent' }, rec: null, world: new THREE.Vector3() };
	});
	// The four keep faces that are not on the rack after a result.
	const extras = [1, 2, 3, 4].map((card) => {
		const t = HABIT_TOKENS.find((x) => x.id === B.keep.make[card]);
		const k = createBenchToken(t.icon, t.back);
		k.group.name = `Bench_Keep_${card}`;
		k.group.visible = false;
		k.setTurn(1);
		group.add(k.group);
		return { i: -1, t, id: k.group.name, kind: 'extra', k, group: k.group, state: 'hidden', socket: -1, dockIndex: -1, keepCard: card, turnT: -1, wiggleT: -1, growT: -1, pendingDock: false, to: null, home: { position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), space: 'parent' }, rec: null, world: new THREE.Vector3() };
	});
	const all = [...tokens, ...extras];
	/** Rack docks and the pocket in the root's frame (computed at enter). */
	const rackDocks = rack.docks.map(() => ({ position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), space: 'parent' }));
	const rackUsed = new Array(rackDocks.length).fill(null);
	const pocketDock = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), space: 'parent' };
	const pocketWorld = new THREE.Vector3();
	let inPocket = null;

	// Twin A's far board: the SAME nine tokens on their faces, never changed
	// (BQ-D1), ONE merged mesh on the kit's material, beside A's section.
	const farA = new THREE.Group();
	farA.name = 'Bench_BoardA';
	const labelA = new THREE.Object3D();
	labelA.name = 'Bench_BoardA_Label';
	{
		const fb = createBenchBoard({ clamped: clampedIdx });
		const parts = [fb.mesh.geometry.clone()];
		let mat = fb.mesh.material;
		HABIT_TOKENS.forEach((t, i) => {
			const k = createBenchToken(t.icon, t.back || t.icon);
			const g = k.mesh.geometry.clone();
			g.boundingSphere = null;
			const s = fb.slots[i].position;
			g.applyMatrix4(_m.makeTranslation(s.x, s.y, s.z));
			parts.push(g);
			mat = k.mesh.material;
			k.mesh.geometry.dispose();
		});
		const mesh = new THREE.Mesh(mergeGeometries(parts, false), mat);
		mesh.name = 'Bench_BoardA_Mesh';
		mesh.geometry.computeBoundingSphere();
		for (const g of parts) g.dispose();
		fb.mesh.geometry.dispose();
		mesh.scale.setScalar(B.farBoard.scale);
		farA.add(mesh);
		labelA.position.set(0, -((3 * BENCH.pitch + 0.02) / 2 + 0.03) * B.farBoard.scale, 0);
		farA.add(labelA);
		const lay = lab.layoutReport();
		const halfDeg = Math.atan2(((3 * BENCH.pitch + 0.02) / 2) * B.farBoard.scale, TWIN_LAB.display.R) / DEG;
		placeOnShell(farA, lay.rows.sectionA.fromE.yaw[0] - B.farBoard.gapDeg - halfDeg, B.farBoard.elevDeg, TWIN_LAB.display.R);
		group.add(farA);
	}

	// ── State ────────────────────────────────────────────────────────────
	const sim = createHabitBench({ seed: seed === undefined ? 1 : seed });
	let phase = 'off';
	let registered = false;
	let frozen = false;
	let calmLatch = false;
	let seedBase = 1;
	let lessonPull = true;
	let unlockedSent = false;
	let lastDecade = 0;
	let nextT = 0;
	let ringT = 0;
	let ringWhat = null;
	let simResult = null;
	let kept = 0;
	let hintWhat = null;
	let hintLevel = 0;
	let curlT = 0;
	let curling = false;
	/** Twin B's chips must follow the tokens off (done in `update`, never
	 *  inside a callback of the layer: its lists are not changed mid-loop). */
	let labDirty = false;
	/** A plate press waits for `update` (it may skip: the lab re-registers). */
	let queued = null;
	const closed = { left: false, right: false };
	const counts = { taken: 0, lockedTries: 0, docked: 0, kept: 0, nextPresses: 0, rings: 0, results: 0, mismatch: 0, relaunches: 0, refusedPutBack: 0 };
	const log = [];
	const result = { hA: 0, hB: 0, kA: null, kB: null, noteA: null, noteB: null, modelNote: false, finding: null, lookA: 0, lookB: 0, lines: [], seconds: 0, yearsPerSecond: 0, skipped: false, runs: 0 };

	function emit(what, extra) {
		const e = { type: 'hands', what, ...(extra || {}) };
		log.push(`${what}${extra ? `:${JSON.stringify(extra)}` : ''}`);
		if (log.length > 60) log.shift();
		safeCall(onEvent, e);
	}

	const way = createWayRing({ hands, parent: group, name: 'Bench', eye: (o) => group.localToWorld(o.set(0, EYE_Y, 0)) });

	// ── The lab: chips of twin B = the habit tokens off; never takeable ──
	function stripLab() {
		for (const id of LAB_CHIPS) hands.removeGrabbable(id);
		for (const id of LAB_SLOTS) hands.removeZone(id);
	}
	const pullLive = () => phase === 'board' && sim.status().unlocked && lessonPull;
	function habitsOff() {
		const list = [];
		for (const r of tokens) if (r.t.habit && r.state !== 'board' && r.state !== 'locked') list.push(r.t.habit);
		return list;
	}
	/** Twin B's chips in the lab = the habit tokens off now (before a pull:
	 *  the display is at 15 either way, so nothing in view changes). */
	function labSet() {
		if (hands.holderOf(B.ids.handle)) hands.release(B.ids.handle, 'forced');
		if (lab.active) lab.leave();
		lab.enter({ seed: seedBase, chips: { A: [], B: habitsOff() }, pull: pullLive() });
		stripLab();
		counts.relaunches++;
	}
	function applyPull() {
		const on = pullLive();
		if (lab.pullAllowed !== on) lab.setPullAllowed(on);
		handle.setLocked(!on && phase !== 'pull');
	}

	labEvent = (e) => {
		if (phase === 'off') return;
		if (e.what === 'pull-start') {
			// The board is fixed from here (the sim's run with the tokens off).
			simResult = sim.pull();
			phase = 'pull';
			lastDecade = 0;
			emit('pull-start', { action: true, hand: e.hand || null });
		} else if (e.what === 'result') onResult(e);
	};

	function onResult(e) {
		if (!simResult) simResult = sim.status().pulled ? sim.pull() : sim.skip();
		const r = simResult;
		// The display is the lab's; the counts must be the sim's (both are the
		// twin model's, fixed by the number of habits: R-1).
		if (e.kA !== r.kA || e.kB !== r.kB || e.hB !== r.hB) {
			counts.mismatch++;
			console.error('[PAGE_ERROR] habit bench: the lab and the sim disagree', { lab: { kA: e.kA, kB: e.kB, hB: e.hB }, sim: { kA: r.kA, kB: r.kB, hB: r.hB } });
		}
		result.hA = r.hA;
		result.hB = r.hB;
		result.kA = r.kA;
		result.kB = r.kB;
		result.noteA = r.noteA;
		result.noteB = r.noteB;
		result.modelNote = r.modelNote;
		result.finding = r.finding;
		result.lookA = r.lookA;
		result.lookB = r.lookB;
		result.lines = r.lines.map((l) => ({ ...l }));
		result.seconds = lab.result.seconds;
		result.yearsPerSecond = lab.result.yearsPerSecond;
		result.skipped = !!e.skipped || sim.status().facts.skipped;
		result.runs++;
		counts.results++;
		phase = 'result';
		// The result stands: no second run by the handle (the sim's "a second
		// pull gives the result that stands").
		lab.setPullAllowed(false);
		handle.setLocked(true);
		next.setReady(true);
		if (ringT > 0) {
			ringT = 0;
			way.set(hintWhat, hintLevel);
		}
		offerKeep();
		emit('pulled', { hA: result.hA, hB: result.hB, kA: result.kA, kB: result.kB, noteA: result.noteA, noteB: result.noteB, modelNote: result.modelNote, finding: result.finding, lines: result.lines, seconds: result.seconds, yearsPerSecond: result.yearsPerSecond, skipped: result.skipped });
	}

	// ── Rack and pocket ─────────────────────────────────────────────────
	function freeDock() {
		for (let k = 0; k < rackUsed.length; k++) if (!rackUsed[k]) return k;
		return -1;
	}
	function claimDock(r) {
		if (r.dockIndex >= 0) return r.dockIndex;
		const k = freeDock();
		if (k < 0) return -1;
		rackUsed[k] = r;
		r.dockIndex = k;
		return k;
	}
	/** After a result: the four habit faces on the rack (bio 3.4: HAB.card.1-4). */
	function offerKeep() {
		const shown = [false, false, false, false, false];
		for (const r of tokens) {
			if (r.state === 'board' || r.state === 'locked' || !r.t.back) continue;
			const card = B.keep.backs[r.t.back] || 0;
			r.keepCard = card;
			shown[card] = true;
		}
		for (const card of [1, 2, 3, 4]) {
			if (shown[card]) continue;
			const x = extras[card - 1];
			if (x.state !== 'hidden') continue;
			const k = claimDock(x);
			if (k < 0) continue;
			x.group.position.copy(rackDocks[k].position);
			x.group.quaternion.copy(rackDocks[k].quaternion);
			// (The layer keeps the scale an object has when it is added: full.)
			x.group.scale.setScalar(1);
			x.group.visible = true;
			x.state = 'rack';
			x.to = rackDocks[k];
			if (registered) {
				x.rec = hands.addGrabbable(spec(x));
				// In view it grows in place (0.3 s); under a cover it is simply there.
				if (!covered()) {
					x.group.scale.setScalar(0.001);
					x.growT = 0;
				}
			}
		}
	}
	const keepLive = (r) => phase === 'result' && !frozen && r.keepCard > 0;

	// ── Grabbable specs ─────────────────────────────────────────────────
	function spec(r) {
		return {
			id: r.id,
			object: r.group,
			radius: TK.radiusM,
			dock: null,
			dockDelayS: TK.dockDelayS,
			enabled: () => {
				if (frozen || phase === 'off') return false;
				if (r.state === 'board') return phase === 'board';
				if (r.state === 'rack' || r.state === 'pocket') return keepLive(r) && r.growT < 0;
				return false;
			},
			onGrab: (hand, how) => grabbed(r, hand, how),
			onRelease: (hand, why) => released(r, hand, why),
			onDock: () => docked(r),
		};
	}

	function grabbed(r, hand, how) {
		if (r.state === 'board') {
			const t = sim.take(r.t.id);
			if (t.result !== 'turned') {
				// (Not expected: `enabled` keeps a token on the board only while the sim takes.)
				hands.release(r.id, 'forced');
				return;
			}
			r.state = 'hand';
			r.turnT = 0;
			counts.taken++;
			board.setSlotMark(r.socket, t.mark === 'habit' ? 'empty' : t.mark);
			const k = claimDock(r);
			r.to = rackDocks[k];
			hands.setDock(r.id, r.to);
			const unlocked = t.unlocked;
			if (r.t.habit) labDirty = true;
			emit('token-taken', { action: true, id: r.t.id, card: r.t.card, side: 'back', hand, how, lines: t.lines ? t.lines.slice() : [], note: t.note, mark: t.mark, habit: r.t.habit, off: t.off, unlocked });
			if (unlocked && !unlockedSent) {
				unlockedSent = true;
				if (!labDirty) applyPull();
				emit('all-off-enough', { off: t.off });
			}
			return;
		}
		// A keep token taken from the rack or out of the pocket.
		if (r.state === 'pocket' && inPocket === r) inPocket = null;
		r.state = 'hand';
		r.to = rackDocks[r.dockIndex];
		hands.setDock(r.id, r.to);
	}

	function released(r, hand, why) {
		if (why === 'removed') return;
		// Aimed and pressed, the button let go before it arrived: the layer
		// lets go without a take; it came off the board all the same.
		if (r.state === 'board') grabbed(r, hand, 'pull');
		if (r.state !== 'hand') return;
		r.lastHand = hand;
		r.state = 'going';
		if (why !== 'open' && why !== 'forced') {
			// A pause or a lost hand: it stays where it is and goes on afterwards.
			r.pendingDock = true;
			return;
		}
		// A turned token never goes back on the board: anywhere it is let go,
		// it goes to the rack (its dock since the take).
		if (r.keepCard > 0 && phase === 'result') {
			r.group.getWorldPosition(_v);
			if (_v.distanceTo(pocketWorld) <= B.pocket.catchM) {
				r.to = pocketDock;
				hands.setDock(r.id, pocketDock);
				return;
			}
		}
		if (r.kind === 'board' && r.i >= 0) {
			// Let go at its own socket: still to the rack (nothing is put on).
			poseIn(board.slots[r.socket], _w, _q);
			if (r.group.position.distanceTo(_w) <= 0.06) counts.refusedPutBack++;
		}
		r.to = rackDocks[r.dockIndex];
		hands.setDock(r.id, r.to);
	}

	function docked(r) {
		if (r.to === pocketDock) {
			const replaced = inPocket && inPocket !== r ? inPocket.keepCard : 0;
			if (inPocket && inPocket !== r) {
				const old = inPocket;
				old.state = 'going';
				old.to = rackDocks[old.dockIndex];
				hands.setDock(old.id, old.to);
			}
			inPocket = r;
			r.state = 'pocket';
			const lines = sim.keep(r.keepCard);
			kept = r.keepCard;
			counts.kept++;
			emit('token-docked', { id: r.t.id, where: 'pocket' });
			emit('kept', { action: true, card: r.keepCard, lines: lines ? lines.map((l) => ({ ...l })) : [], hand: r.lastHand || null, replaced });
			return;
		}
		r.state = 'rack';
		counts.docked++;
		emit('token-docked', { id: r.t.id, where: 'rack' });
	}

	// ── NEXT ────────────────────────────────────────────────────────────
	function pressNext(by, hand) {
		if (phase === 'off' || frozen) return null;
		counts.nextPresses++;
		nextT = B.next.pressS;
		if (hand && hand !== 'mouse') hands.pulse(hand, B.haptics.next[0], B.haptics.next[1]);
		// During a pull the run is under way: the handle is pointed at.
		const res = phase === 'pull' ? 'ring' : sim.next();
		if (res === 'ring') {
			counts.rings++;
			ringT = B.next.ringS;
			ringWhat = api.ask;
			way.set(ringWhat, 1);
		} else if (res === 'skip') skipRun();
		emit('next', { action: by !== 'call', result: res, by, hand: hand || null });
		return res;
	}
	const touchable = { id: B.ids.next, object: next.poke, radius: B.next.touchM, enabled: () => phase !== 'off' && !frozen, onTouch: (hand) => (queued = queued || { by: 'poke', hand }) };
	const rayTarget = {
		id: B.ids.next,
		mesh: next.cap,
		rect: { x: 0, y: 0, w: B.place.next.w, h: B.place.next.h },
		kind: 'press',
		pressHaptic: false,
		enabled: () => phase !== 'off' && !frozen && group.visible,
		onPress: (source) => (queued = queued || { by: source && source.kind === 'mouse' ? 'mouse' : 'ray', hand: source ? source.hand : null }),
	};

	// ── Registration ────────────────────────────────────────────────────
	function register() {
		if (registered) return;
		registered = true;
		group.updateWorldMatrix(true, true);
		rack.docks.forEach((d, k) => poseIn(d, rackDocks[k].position, rackDocks[k].quaternion));
		poseIn(pocket.slot, pocketDock.position, pocketDock.quaternion);
		pocket.slot.getWorldPosition(pocketWorld);
		for (const r of all) if (r.state !== 'locked' && r.state !== 'hidden') r.rec = hands.addGrabbable(spec(r));
		hands.addTouchable(touchable);
		if (interactions && typeof interactions.registerTarget === 'function') interactions.registerTarget(rayTarget);
	}
	function unregister() {
		if (!registered) return;
		registered = false;
		for (const r of all) {
			hands.removeGrabbable(r.id);
			r.rec = null;
		}
		hands.removeTouchable(B.ids.next);
		if (interactions && typeof interactions.unregisterTarget === 'function') interactions.unregisterTarget(rayTarget);
		for (const side of SIDES) hands.showPinch(side, 0);
	}

	/** Every token on its socket, face up; the rack, the pocket empty. */
	function layBoard() {
		rackUsed.fill(null);
		inPocket = null;
		for (const r of tokens) {
			poseIn(board.slots[r.socket], r.home.position, r.home.quaternion);
			r.group.position.copy(r.home.position);
			r.group.quaternion.copy(r.home.quaternion);
			r.group.scale.setScalar(1);
			r.group.visible = true;
			r.k.setTurn(0);
			r.k.setWiggle(0);
			r.state = r.t.locked ? 'locked' : 'board';
			r.dockIndex = -1;
			r.keepCard = 0;
			r.turnT = r.wiggleT = r.growT = -1;
			r.pendingDock = false;
			r.to = null;
			r.group.getWorldPosition(r.world);
			board.setSlotMark(r.socket, 'none');
		}
		for (const x of extras) {
			x.group.visible = false;
			x.state = 'hidden';
			x.dockIndex = -1;
			x.growT = -1;
			x.pendingDock = false;
			x.to = null;
		}
	}
	/** A token to its dock at once (only under a cover: skip). */
	function homeNow(r) {
		const k = claimDock(r);
		if (k < 0) return;
		r.to = rackDocks[k];
		if (r.rec) hands.setDock(r.id, r.to);
		if (r.rec) hands.home(r.id);
		else {
			r.group.position.copy(r.to.position);
			r.group.quaternion.copy(r.to.quaternion);
		}
		r.k.setTurn(1);
		r.turnT = -1;
		r.state = 'rack';
		r.pendingDock = false;
	}

	/** Skip (NEXT's second press, or the lesson's): the run finishes now. */
	function skipRun() {
		if (phase === 'result' || phase === 'off') return false;
		for (const r of all) if (r.rec && r.rec.hand) hands.release(r.id, 'forced');
		const before = sim.status().boardB;
		simResult = sim.status().pulled ? sim.pull() : sim.skip();
		const after = sim.status();
		for (const r of tokens) {
			if (r.t.locked) continue;
			if (before[r.i] === 1 && after.boardB[r.i] === 0) {
				// Off by the model (none was taken): turned, to the rack.
				board.setSlotMark(r.socket, r.t.mark === 'habit' ? 'empty' : r.t.mark);
				homeNow(r);
			} else if (r.state === 'hand' || r.state === 'going') homeNow(r);
		}
		if (phase === 'board') labSet();
		phase = 'pull';
		lab.skip({ keep: true });
		stripLab();
		return true;
	}

	// ── Per frame ───────────────────────────────────────────────────────
	function covered() {
		return WORLD_MIX_UNIFORMS.uCalmGlass.value >= 1 || WORLD_MIX_UNIFORMS.uWorldFade.value >= 1 || getSessionState().visibility !== 'visible';
	}

	function update(dt, calm) {
		if (phase === 'off') return;
		const d = dt > 0 ? (dt < 0.1 ? dt : 0.1) : 0;
		frozen = !!calm || calmLatch || getSessionState().calm || hands.enabled === false;
		sim.setCalm(frozen);
		if (labDirty) {
			labDirty = false;
			if (phase === 'board') {
				labSet();
				applyPull();
			}
		}
		if (queued) {
			const q = queued;
			queued = null;
			pressNext(q.by, q.hand);
		}
		lab.update(dt, frozen);
		// The kit's knob where the lab's handle is (the lab has put it on its rail).
		handle.setProgress((lab.knob.position.x - TWIN_LAB.tray.rail.x0) / TWIN_LAB.tray.rail.travelM);

		if (frozen) {
			for (const r of all) if (r.rec && r.rec.hand) hands.release(r.id, 'calm');
		}
		const unseen = covered();
		for (let i = 0; i < all.length; i++) {
			const r = all[i];
			if (!frozen) {
				if (r.turnT >= 0) {
					r.turnT += d;
					const k = smooth(r.turnT / TK.turnS);
					r.k.setTurn(k);
					if (k >= 1) r.turnT = -1;
				}
				if (r.wiggleT >= 0) {
					r.wiggleT += d;
					const u = r.wiggleT / TK.wiggleS;
					r.k.setWiggle(u >= 1 ? 0 : Math.sin(u * Math.PI * 6) * TK.wiggleRad * (1 - u));
					if (u >= 1) r.wiggleT = -1;
				}
				if (r.growT >= 0) {
					r.growT += d;
					const k = smooth(r.growT / TK.growS);
					r.group.scale.setScalar(Math.max(0.001, k));
					if (k >= 1) r.growT = -1;
				}
			}
			if (r.pendingDock && r.rec && !r.rec.hand && (!frozen || unseen)) {
				r.pendingDock = false;
				if (!r.to) r.to = rackDocks[claimDock(r)];
				hands.setDock(r.id, r.to);
				if (unseen) {
					// Nobody sees it (the complete calm glass, a fade): on its
					// dock at once, its turn finished (the twin lab's rule).
					hands.home(r.id);
					if (r.turnT >= 0) {
						r.turnT = -1;
						r.k.setTurn(1);
					}
					docked(r);
				}
			}
		}

		// A hand that closes at a clamped token (nothing in it): it is fixed.
		for (let s = 0; s < 2; s++) {
			const side = SIDES[s];
			const sq = hands.squeeze(side);
			const was = closed[side];
			const now = sq && sq.tracked ? (was ? sq.max > HANDS.openAt : sq.max >= HANDS.closeAt) : false;
			closed[side] = now;
			if (!now || was || frozen || phase !== 'board' || hands.heldBy(side) || !hands.palm(side, _v)) continue;
			let at = null;
			let best = TK.lockedTryM;
			for (const r of tokens) {
				if (!r.t.locked) continue;
				const dist = _v.distanceTo(r.world);
				if (dist <= best) {
					best = dist;
					at = r;
				}
			}
			if (!at) continue;
			const t = sim.take(at.t.id);
			counts.lockedTries++;
			at.wiggleT = 0;
			hands.pulse(side, B.haptics.locked[0], B.haptics.locked[1]);
			emit('token-locked', { action: true, id: at.t.id, card: at.t.card, hand: side, firstTry: t.firstTry, lines: t.lines ? t.lines.slice() : [] });
		}

		// The age during the pull: one event every ten years (25 .. 65).
		if (phase === 'pull' && !frozen) {
			const dec = Math.floor((lab.age - TWIN_LAB.age.from) / TWIN_LAB.age.tickEvery + 1e-6);
			if (dec > lastDecade) {
				lastDecade = dec;
				emit('age', { age: TWIN_LAB.age.from + dec * TWIN_LAB.age.tickEvery });
			}
		}

		// NEXT: the press travel; the ring of a 'ring' press for a while.
		if (nextT > 0 && !frozen) nextT = Math.max(0, nextT - d);
		next.setPress(nextT > 0 ? 1 : 0);
		if (ringT > 0 && !frozen) {
			ringT -= d;
			if (ringT <= 0) way.set(hintWhat, hintLevel);
		}

		// THE WAY ON: the ring at the thing; level 2 curls the gloves' index.
		if (frozen) way.draw(d, null);
		else {
			const what = way.what;
			const at = what ? anchorOf(what, _w) : null;
			way.draw(d, at, what === 'next' ? 0.06 : what === 'pocket' ? 0.05 : 0.035, what, 'both');
		}
		const curl = !frozen && hintLevel >= 2 && way.what === hintWhat;
		if (curl) {
			curlT += d;
			const v = B.hint.curl * (0.5 - 0.5 * Math.cos((2 * Math.PI * curlT) / B.hint.periodS));
			for (const side of SIDES) hands.showPinch(side, v);
			curling = true;
		} else if (curling) {
			curling = false;
			curlT = 0;
			for (const side of SIDES) hands.showPinch(side, 0);
		}
	}

	/** World point of the thing a hint names (or null): scratch `out`. */
	function anchorOf(what, out) {
		if (what === 'token') {
			if (phase !== 'board') return null;
			let best = null;
			for (const r of tokens) {
				if (r.state !== 'board') continue;
				// A habit token first (its back is a habit), then any.
				if (!best || (r.t.habit && !best.t.habit)) best = r;
			}
			return best ? out.copy(best.world) : null;
		}
		if (what === 'handle') return phase === 'pull' || (phase === 'board' && sim.status().unlocked) ? lab.knob.localToWorld(out.set(0, 0, TWIN_LAB.tray.rail.grabAboveM)) : null;
		if (what === 'next') return next.poke.getWorldPosition(out);
		if (what === 'pocket') {
			if (phase !== 'result') return null;
			// While a keep token is in a hand: the pocket; else a keep token.
			for (const r of all) if (r.keepCard > 0 && r.state === 'hand') return out.copy(pocketWorld);
			for (const r of all) if (r.keepCard > 0 && r.state === 'rack') return r.group.getWorldPosition(out);
			return out.copy(pocketWorld);
		}
		return null;
	}

	// ── Reports (set-up and audits: allocate) ───────────────────────────
	function layoutReport() {
		group.updateWorldMatrix(true, true);
		const reach = [];
		// (`inBox`, not `ok`: a row outside the strict box but inside the grab
		// sphere's slack is fine, and the capture tool reads every "ok".)
		const add = (id, p, slack) => {
			const c = reachCheck(p);
			reach.push({ id, inBox: c.ok, atE: c.atE, slouched: c.slouched, front: c.front, side: c.side, below: c.below, withSlack: reachCheck(p, slack).ok });
		};
		for (const r of tokens) {
			const p = board.slots[r.socket].getWorldPosition(new THREE.Vector3());
			add(`token:${r.t.id}`, p, TK.radiusM + HANDS.nearM);
		}
		rack.docks.forEach((dk, k) => add(`rack:${k}`, dk.getWorldPosition(new THREE.Vector3()), TK.radiusM + HANDS.nearM));
		const knobAt = (t) => tray.localToWorld(new THREE.Vector3(TWIN_LAB.tray.rail.x0 + t * TWIN_LAB.tray.rail.travelM, TWIN_LAB.tray.rowY.rail, 0));
		// (The knob's own place, as the lab reports it; its grab sphere stands
		// `grabAboveM` out of the tray.)
		add('handle@15', knobAt(0), TWIN_LAB.tray.rail.grabRadiusM + HANDS.nearM);
		add('handle@65', knobAt(1), TWIN_LAB.tray.rail.grabRadiusM + HANDS.nearM);
		add('next', next.poke.getWorldPosition(new THREE.Vector3()), B.next.touchM);
		add('pocket', pocket.slot.getWorldPosition(new THREE.Vector3()), B.pocket.catchM);
		const ang = (p, eyeY) => ({ yaw: Math.round((Math.atan2(p.x, -p.z) / DEG) * 10) / 10, elev: Math.round((Math.atan2(p.y - eyeY, Math.hypot(p.x, p.z)) / DEG) * 10) / 10 });
		// The highest point near the student (the board's far edge, the rack's
		// standing tokens), from E and from E - 0.10.
		const top = [];
		const half = (3 * BENCH.pitch + 0.02) / 2;
		for (const x of [-half, 0, half]) top.push(board.group.localToWorld(new THREE.Vector3(x, half, 0.012)));
		top.push(rack.group.localToWorld(new THREE.Vector3(0, 0.05, -0.06)));
		for (const dk of rack.docks) top.push(dk.localToWorld(new THREE.Vector3(0, 0.034, 0)));
		for (const dk of rack.docks) top.push(dk.localToWorld(new THREE.Vector3(-0.034, 0.034, 0)), dk.localToWorld(new THREE.Vector3(0.034, 0.034, 0)));
		const fromE = top.map((p) => ang(p, EYE_Y));
		const fromLow = top.map((p) => ang(p, EYE_Y - 0.1));
		// The route's bottom row of controls (the pause handle, its label, the
		// Skip chip) stands within |yaw| <= 26.5 (src/dev/scene-twin-lab.js).
		const band = (list) => Math.max(...list.filter((a) => Math.abs(a.yaw) <= 26.5).map((a) => a.elev));
		const nearest = Math.min(...[board.group, rack.group, next.group, pocket.group].map((o) => o.getWorldPosition(new THREE.Vector3()).distanceTo(eye)));
		const lay = lab.layoutReport();
		const farPts = [];
		for (const x of [-half, half]) for (const y of [-half, half]) farPts.push(farA.localToWorld(new THREE.Vector3(x * B.farBoard.scale, y * B.farBoard.scale, 0)));
		return {
			reach,
			reachOk: reach.every((r) => r.inBox || r.withSlack),
			reachStrict: reach.filter((r) => !r.inBox).map((r) => r.id),
			top: { fromE: band(fromE), fromLow: band(fromLow), anyYaw: { fromE: Math.max(...fromE.map((a) => a.elev)), fromLow: Math.max(...fromLow.map((a) => a.elev)) }, yaw: [Math.min(...fromE.map((a) => a.yaw)), Math.max(...fromE.map((a) => a.yaw))] },
			nearestPartM: r3(nearest),
			farBoardA: { yaw: [Math.min(...farPts.map((p) => ang(p, EYE_Y).yaw)), Math.max(...farPts.map((p) => ang(p, EYE_Y).yaw))], elev: [Math.min(...farPts.map((p) => ang(p, EYE_Y).elev)), Math.max(...farPts.map((p) => ang(p, EYE_Y).elev))], sectionA: lay.rows.sectionA.fromE },
			display: { magnification: lay.magnification, mmPerMetre: lay.mmPerMetre, distanceM: lay.distanceM, sectionA: lay.rows.sectionA, sectionB: lay.rows.sectionB, gridA: lay.rows.gridA },
		};
	}

	function stats() {
		const tri = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;
		const shownTokens = all.filter((r) => r.group.visible).length;
		const labStats = lab.stats();
		// The lab's tray, chips and locked chips are hidden: not drawn.
		const labDraws = labStats.parts.sections.draws + labStats.parts.figures.draws + labStats.parts.marks.draws + labStats.parts.digits.draws + labStats.parts.ageIcon.draws;
		const labTris = labStats.parts.sections.triangles + labStats.parts.figures.triangles + labStats.parts.marks.triangles + labStats.parts.digits.triangles + labStats.parts.ageIcon.triangles;
		const parts = {
			lab: { draws: labDraws, triangles: labTris },
			board: board.stats(),
			rack: rack.stats(),
			next: next.stats(),
			pocket: pocket.stats(),
			handle: handle.stats(),
			tokens: { draws: shownTokens, triangles: shownTokens * tri(tokens[0].k.mesh.geometry) },
			farBoardA: { draws: 1, triangles: tri(farA.children[0].geometry) },
			way: { draws: way.status().shown ? 1 : 0, triangles: way.status().shown ? 96 : 0 },
		};
		let draws = 0;
		let triangles = 0;
		for (const k of Object.keys(parts)) {
			draws += parts[k].draws;
			triangles += Math.round(parts[k].triangles);
		}
		return { draws, triangles, parts, newPrograms: [], textures: [] };
	}

	const api = {
		group,
		lab,
		tray,
		board,
		rack,
		nextPlate: next,
		pocket,
		handle,
		farBoardA: farA,
		sim,
		result,
		enter(options = {}) {
			if (phase !== 'off') return true;
			seedBase = options.seed !== undefined && options.seed !== null ? options.seed >>> 0 : (Math.random() * 4294967296) >>> 0;
			lessonPull = options.pull !== false;
			sim.reset();
			simResult = null;
			unlockedSent = false;
			kept = 0;
			lastDecade = 0;
			nextT = ringT = 0;
			ringWhat = null;
			hintWhat = null;
			hintLevel = 0;
			way.set(null, 0);
			result.kA = result.kB = null;
			result.lines = [];
			result.skipped = false;
			result.runs = 0;
			frozen = false;
			closed.left = closed.right = false;
			group.visible = true;
			layBoard();
			next.setReady(false);
			next.setPress(0);
			phase = 'board';
			register();
			labSet();
			applyPull();
			return true;
		},
		leave() {
			if (phase === 'off') return;
			unregister();
			if (lab.active) lab.leave();
			way.set(null, 0);
			way.hide();
			phase = 'off';
			group.visible = false;
		},
		skip() {
			if (phase === 'off') return false;
			if (phase === 'result') return true;
			return skipRun();
		},
		next(by = 'call') {
			return pressNext(by, null);
		},
		setPullAllowed(on) {
			lessonPull = !!on;
			if (phase === 'board') applyPull();
		},
		hint(what, level) {
			const w = what && level > 0 ? HINTS[what] || null : null;
			hintWhat = w;
			hintLevel = w ? (level >= 2 ? 2 : 1) : 0;
			// A ring of NEXT's first press runs out first (then this hint shows).
			if (ringT > 0) return true;
			return way.set(hintWhat, hintLevel);
		},
		targets() {
			const pt = (w) => {
				const v = new THREE.Vector3();
				return anchorOf(w, v) ? v : null;
			};
			return { token: phase === 'board' ? pt('token') : null, handle: pt('handle'), next: pt('next'), pocket: pocket.slot.getWorldPosition(new THREE.Vector3()), keep: phase === 'result' ? pt('pocket') : null, labelA: labelA.getWorldPosition(new THREE.Vector3()), boardA: farA.getWorldPosition(new THREE.Vector3()) };
		},
		update,
		calm(on = true) {
			calmLatch = !!on;
		},
		layoutReport,
		stats,
		status() {
			const s = sim.status();
			return {
				active: phase !== 'off',
				phase,
				frozen,
				off: s.facts.off,
				unlocked: s.unlocked,
				pullAllowed: lab.pullAllowed,
				handleLocked: handle.lock.visible,
				lessonPull,
				ask: api.ask,
				tokens: all.map((r) => ({ id: r.id, token: r.t.id, kind: r.kind, state: r.state, side: r.k.side(), dock: r.dockIndex, keepCard: r.keepCard, layer: r.rec ? r.rec.state : null, hand: r.rec ? r.rec.hand : null, visible: r.group.visible })),
				board: s.boardB,
				marks: s.marks,
				pocket: inPocket ? inPocket.keepCard : 0,
				kept,
				sim: { pulled: s.pulled, habitsB: s.habitsB, facts: s.facts },
				lab: { phase: lab.phase, age: r3(lab.age), knobX: r3(lab.knob.position.x), hB: lab.status().hB, kA: lab.status().kA, kB: lab.status().kB, digits: lab.status().drawn.digits, clock: lab.clock },
				result: { ...result, lines: result.lines.map((l) => l.id) },
				next: { ready: next.stats().ready },
				way: way.status(),
				hint: { what: hintWhat, level: hintLevel },
				counts: { ...counts },
				log: log.slice(-30),
			};
		},
		dispose() {
			api.leave();
			if (group.parent) group.parent.remove(group);
			lab.dispose();
			way.dispose();
			group.traverse((o) => {
				if (o.isMesh && o.geometry) o.geometry.dispose();
			});
			if (hands.features && hands.features.bench === api) delete hands.features.bench;
		},
		get active() {
			return phase !== 'off';
		},
		get phase() {
			return phase;
		},
		get off() {
			return sim.status().facts.off;
		},
		get unlocked() {
			return sim.status().unlocked;
		},
		get pullAllowed() {
			return lab.pullAllowed;
		},
		get done() {
			return phase === 'result';
		},
		get kept() {
			return kept;
		},
		get held() {
			for (const r of all) if (r.rec && r.rec.hand) return r.rec.hand;
			return lab.held;
		},
		/** The act the beat waits for now (a `hint` key). */
		get ask() {
			if (phase === 'board') return sim.status().unlocked && lessonPull ? 'handle' : 'token';
			if (phase === 'pull') return 'handle';
			if (phase === 'result') return 'next';
			return null;
		},
	};
	if (hands.features) hands.features.bench = api;
	return api;
}
