/**
 * @file "Build the model" (Scene 5, S5-05; Update 01; owner: xr-
 * interaction-engineer; kit look: cell-lookdev-artist; pieces on the
 * cutaway: art + lesson-designer).
 *
 * D-024 (2): ONE PRESS PER PIECE is the default (`mode: 'one-press'`): a
 * press on the bin of the piece that comes next in the story IS the
 * deliberate act; the piece appears on the model at the ONE active drop
 * zone, which is outlined for the current story step. The xr review's
 * CHOOSE-THEN-PLACE (UI-126) is kept as `mode: 'choose-place'`: a press on
 * a bin chooses (another bin changes the choice, the chosen bin again
 * clears it), and only a press on the drop zone places.
 *
 * Rules (UI-126, UI-77, UI-82; SCENES S5-05):
 *   - Six bins, one piece each, in two racks of three in the hearts'
 *     places (band X-K: 8 x 3.3 degrees, 1-degree gaps, yaw +-12.5..20.5,
 *     elevation -2..+10, D 1.80). Hovering a bin emits `bin-hover` (the
 *     caption's third line names the bin, S5-05.name.N).
 *   - Right piece: it appears in place over 0.2 s (`showPiece(key, t)`;
 *     no blended fade under render rule R-K: a visibility cut at t = 0.5
 *     or the art's dissolve by uniform; no flight, nothing towards the
 *     student), the model plays that step (an
 *     authored run on a run clock, <= 3 s, UI-22 in calm); at its end the
 *     double pulse "complete" in the hand that placed and `step-end`.
 *     The bins and the zone are inert while a step plays.
 *   - Wrong piece: the ordinary press feedback ONLY (the interaction
 *     system's press tick; no red, no buzz, no shake, UI-82); the piece
 *     stays in its bin; `wrong` (the lesson shows S5-05.fbw.1 / .h1.1);
 *     after TWO wrong choices in a step the wrong bins are DIMMED.
 *   - Choose-place only: a press on the drop zone with nothing chosen
 *     does nothing but the press tick (`empty-press`).
 *   - Nothing completes by choosing, hovering, nearness or waiting; the
 *     step completes only by the placing press. `skipStep()` places the
 *     step's piece and plays it; `finishAll(6)` plays every remaining
 *     placement in about 6 s (S5-05 "Skip").
 *   - A bin whose piece is placed is empty: dimmed and inert.
 *
 * Drawn by this module (world marks, UI-122): each bin's outline states
 * (hover thin; chosen thick + mark; dimmed dashed) and the drop-zone
 * outline. The bin bodies and the pieces are the art's (`hooks`).
 *
 * Hooks (all optional): showPiece(key, t 0..1), playStep(step, key, t,
 * seconds), setChosen(key | null), resetPieces().
 *
 *   createBuildKit({ interactions, parent, mode, bins, order, zones,
 *     runSeconds, hooks, isReady, onEvent })
 *     -> { start(), show(on), skipStep(), finishAll(seconds), reset(),
 *          update(delta, now), step, done, chosen, binCentre(key),
 *          zoneCentre(step), targets(), status(), dispose() }
 *   events: { type: 'bin-hover', key, on } | 'choose' {key} | 'unchoose'
 *     {key} | 'place' {step, key, skipped} | 'wrong' {step, key, count} |
 *     'empty-press' {step} | 'dim' {step, keys} | 'step-end' {step, key} |
 *     'complete' {placed}
 */
import * as THREE from 'three';

import { KIT, MODEL_BAND, cutFacePoint, eyeDistance, faceEye, roomPoint, spanAt } from './room-layout.js';
import { MARK_COLORS, chosenMarkGeometry, hitPlane, markMaterial, markMesh, outlineGeometry, pulse } from './room-marks.js';
import { createRunClock } from './run-clock.js';
import { haptic } from './haptics.js';
import { isWorldFadeRunning } from './fade.js';

/** Story order of S5-05 (the wall is pre-placed): F-071 .. F-107. */
export const BUILD_ORDER = Object.freeze(['cholesterol', 'white', 'platelets', 'fibrin', 'red']);

/**
 * Default bins: rack -1 = left, +1 = right; row 0 top. Deliberately NOT in
 * story order; the lesson-designer may reorder (S5-05.name.1-6).
 */
export const DEFAULT_BINS = Object.freeze([
	Object.freeze({ key: 'red', rack: -1, row: 0 }),
	Object.freeze({ key: 'cholesterol', rack: -1, row: 1 }),
	Object.freeze({ key: 'fibrin', rack: -1, row: 2 }),
	Object.freeze({ key: 'white', rack: 1, row: 0 }),
	Object.freeze({ key: 'wall', rack: 1, row: 1 }),
	Object.freeze({ key: 'platelets', rack: 1, row: 2 }),
]);

/**
 * Default drop zone per story step on the cut face (yaw, elevation seen
 * from E): cholesterol INSIDE the wall, white cells through the lining,
 * platelets / fibrin / red cells at the crack on the deposit's surface.
 * Inside band X-M and UI-120 (>= -2.5); the art may move them.
 */
export const DEFAULT_ZONES = Object.freeze([
	Object.freeze({ yaw: -2, elev: 0.25 }),
	Object.freeze({ yaw: 2.5, elev: 0.25 }),
	Object.freeze({ yaw: 0, elev: 3.2 }),
	Object.freeze({ yaw: 0, elev: 3.2 }),
	Object.freeze({ yaw: 0, elev: 3.2 }),
]);

/** Row centre elevations of a rack: 3 bins of 3.3 with 1-degree gaps from the top of the band. */
function rowElev(row) {
	return KIT.elev[1] - KIT.hDeg / 2 - row * (KIT.hDeg + KIT.gapDeg);
}

/**
 * @param {{ interactions: object, parent: object, mode?: 'one-press' | 'choose-place',
 *   bins?: Array<{ key: string, rack: number, row: number }>, order?: string[],
 *   zones?: Array<{ yaw: number, elev: number }>, runSeconds?: number,
 *   hooks?: object, isReady?: () => boolean, onEvent?: (e: object) => void }} o
 */
export function createBuildKit({
	interactions,
	parent,
	mode = 'one-press',
	bins = DEFAULT_BINS,
	order = BUILD_ORDER,
	zones = DEFAULT_ZONES,
	runSeconds = KIT.runS,
	hooks = {},
	isReady = () => !isWorldFadeRunning(),
	onEvent = () => {},
}) {
	const choosePlace = mode === 'choose-place';
	const eventLog = [];
	function emit(e) {
		eventLog.push({ t: Math.round(performance.now()) / 1000, ...e, source: e.source ? e.source.hand || e.source.kind : undefined });
		if (eventLog.length > 80) eventLog.shift();
		try {
			onEvent(e);
		} catch (err) {
			console.error('[PAGE_ERROR] build kit listener failed:', err);
		}
	}
	const call = (name, ...args) => {
		const fn = hooks[name];
		if (!fn) return;
		try {
			fn(...args);
		} catch (err) {
			console.error(`[PAGE_ERROR] build hook ${name} failed:`, err);
		}
	};

	let shown = false;
	let step = 0;
	let chosen = null;
	let wrongInStep = 0;
	let wrongTotal = 0;
	let dimWrong = false;
	let playing = false;
	let placer = null;
	let finishing = false;
	const placed = new Set();

	const group = new THREE.Group();
	group.name = 'Room_KitMarks';
	group.visible = false;
	parent.add(group);

	// ── Bins ────────────────────────────────────────────────────────────
	const binEntries = {};
	for (const b of bins) {
		const c = roomPoint(b.rack * KIT.rackYaw, rowElev(b.row), KIT.D, new THREE.Vector3());
		const w = spanAt(KIT.wDeg, c);
		const h = spanAt(KIT.hDeg, c);
		const g = new THREE.Group();
		g.name = `Room_KitBin_${b.key}`;
		g.position.copy(c);
		faceEye(g);
		const plane = hitPlane(w, h, `Room_KitBin_${b.key}_Hit`);
		const line = spanAt(0.16, c);
		const thin = markMesh(outlineGeometry(w, h, line), markMaterial(MARK_COLORS.cyan), `Room_KitBin_${b.key}_Hover`);
		const thickMat = markMaterial(MARK_COLORS.cyan);
		const thick = markMesh(outlineGeometry(w, h, line * 2), thickMat, `Room_KitBin_${b.key}_Chosen`);
		const mark = markMesh(chosenMarkGeometry(w, h, line * 2.4), thickMat, `Room_KitBin_${b.key}_ChosenMark`);
		const dimMesh = markMesh(outlineGeometry(w, h, line, spanAt(0.55, c)), markMaterial(MARK_COLORS.dim), `Room_KitBin_${b.key}_Dimmed`);
		thin.visible = thick.visible = mark.visible = dimMesh.visible = false;
		g.add(plane, thin, thick, mark, dimMesh);
		group.add(g);
		const entry = { ...b, centre: c, group: g, plane, thin, thick, mark, dimMesh, hover: false };
		entry.target = {
			id: `Room_KitBin_${b.key}`,
			mesh: plane,
			kind: 'press',
			throughPanels: true,
			enabled: () => shown && !playing && !finishing && !binDimmed(entry) && isReady(),
			onHover: (on) => {
				entry.hover = on;
				refresh();
				emit({ type: 'bin-hover', key: b.key, on });
			},
			onPress: (source) => pressBin(entry, source),
		};
		interactions.registerTarget(entry.target);
		binEntries[b.key] = entry;
	}

	// ── The one active drop zone ───────────────────────────────────────
	// QA m-10: one zone entry per distinct place, BUILT ONCE here, placed
	// once and never moved (UI-122: 0 marks with a changing matrix while
	// visible). A step change only switches which entry is shown (the old
	// one is hidden in the same frame the next one is shown): nothing is
	// created, moved or removed after construction. Only the ACTIVE entry
	// is registered and carries the names `Model_DropZone_Hit` /
	// `Model_DropZone_Outline`; the others are hidden and named `..._Idle_<i>`.
	const zoneGroup = new THREE.Group();
	zoneGroup.name = 'Model_DropZone';
	group.add(zoneGroup);
	const zoneMat = markMaterial(MARK_COLORS.cyan);
	function zoneCentre(i) {
		const z = zones[Math.min(i, zones.length - 1)];
		return cutFacePoint(z.yaw, z.elev, MODEL_BAND.D, new THREE.Vector3());
	}
	const zoneEntries = []; // distinct places
	const zoneOfStep = []; // step -> entry
	for (let i = 0; i < order.length; i++) {
		const z = zones[Math.min(i, zones.length - 1)];
		let e = zoneEntries.find((q) => q.yaw === z.yaw && q.elev === z.elev);
		if (!e) {
			const c = zoneCentre(i);
			const g = new THREE.Group();
			g.position.copy(c);
			faceEye(g);
			g.translateZ(0.008);
			g.visible = false;
			const sz = spanAt(KIT.dropDeg, c);
			const plane = hitPlane(sz, sz, 'Model_DropZone_Hit');
			const outline = markMesh(outlineGeometry(sz, sz, spanAt(0.2, c)), zoneMat, 'Model_DropZone_Outline');
			outline.visible = false;
			g.add(plane, outline);
			zoneGroup.add(g);
			e = { yaw: z.yaw, elev: z.elev, index: zoneEntries.length, group: g, plane, outline };
			e.target = {
				id: 'Model_DropZone',
				mesh: plane,
				kind: 'press',
				throughPanels: true,
				enabled: () => choosePlace && shown && !playing && !finishing && step < order.length && isReady(),
				onHover: () => {},
				onPress: (source) => pressZone(source),
			};
			zoneEntries.push(e);
		}
		zoneOfStep.push(e);
	}
	let activeZone = null;
	// The active entry's outline (refresh, update).
	let zoneOutline = null;
	function nameZone(e, active) {
		e.group.name = active ? 'Model_DropZone_Active' : `Model_DropZone_Idle_${e.index}`;
		e.plane.name = active ? 'Model_DropZone_Hit' : `Model_DropZone_Idle_${e.index}_Hit`;
		e.outline.name = active ? 'Model_DropZone_Outline' : `Model_DropZone_Idle_${e.index}_Outline`;
	}
	for (const e of zoneEntries) nameZone(e, false);
	/** Shows the step's zone (switch only; set-up already built it). */
	function placeZone() {
		const next = step < order.length ? zoneOfStep[step] : null;
		if (next === activeZone) return;
		if (activeZone) {
			interactions.unregisterTarget(activeZone.target);
			activeZone.group.visible = false;
			activeZone.outline.visible = false;
			nameZone(activeZone, false);
		}
		activeZone = next;
		zoneOutline = next ? next.outline : null;
		if (next) {
			nameZone(next, true);
			next.group.visible = true;
			interactions.registerTarget(next.target);
		}
	}

	function binDimmed(entry) {
		if (placed.has(entry.key)) return true;
		if (dimWrong && entry.key !== order[step]) return true;
		return false;
	}

	function refresh() {
		for (const key of Object.keys(binEntries)) {
			const e = binEntries[key];
			const dim = binDimmed(e);
			const isChosen = choosePlace && chosen === key;
			e.dimMesh.visible = shown && dim;
			e.thick.visible = e.mark.visible = shown && !dim && isChosen;
			e.thin.visible = shown && !dim && !isChosen && e.hover && !playing;
		}
		if (zoneOutline) zoneOutline.visible = shown && step < order.length && !playing;
	}

	const runClock = createRunClock({
		name: 'build-step',
		seconds: runSeconds,
		onFrame: (t, _dt) => {
			const key = order[step];
			call('showPiece', key, Math.min(1, t / KIT.appearS));
			call('playStep', step, key, t, runClock.seconds);
		},
		onDone: () => endStep(),
	});

	function place(key, source, skipped = false) {
		chosen = null;
		call('setChosen', null);
		placed.add(key);
		playing = true;
		placer = source && source.controller ? source.controller : null;
		emit({ type: 'place', step, key, skipped, source });
		refresh();
		runClock.start(finishing ? finishStepS : runSeconds);
	}

	function endStep() {
		const key = order[step];
		call('showPiece', key, 1);
		if (placer) haptic('complete', placer);
		placer = null;
		emit({ type: 'step-end', step, key });
		step++;
		wrongInStep = 0;
		dimWrong = false;
		playing = false;
		placeZone();
		refresh();
		if (step >= order.length) {
			finishing = false;
			emit({ type: 'complete', placed: order.slice() });
		} else if (finishing) {
			place(order[step], null, true);
		}
	}

	function wrong(key, source) {
		wrongInStep++;
		wrongTotal++;
		emit({ type: 'wrong', step, key, count: wrongInStep, source });
		if (wrongInStep >= 2 && !dimWrong) {
			dimWrong = true;
			emit({ type: 'dim', step, keys: Object.keys(binEntries).filter((k) => k !== order[step] && !placed.has(k)) });
		}
	}

	function pressBin(entry, source) {
		if (playing || step >= order.length) return;
		if (!choosePlace) {
			if (entry.key === order[step]) place(entry.key, source);
			else wrong(entry.key, source);
			refresh();
			return;
		}
		if (chosen === entry.key) {
			chosen = null;
			call('setChosen', null);
			emit({ type: 'unchoose', key: entry.key, source });
		} else {
			chosen = entry.key;
			call('setChosen', chosen);
			emit({ type: 'choose', key: entry.key, source });
		}
		refresh();
	}

	function pressZone(source) {
		if (playing || step >= order.length) return;
		if (!chosen) {
			emit({ type: 'empty-press', step, source });
			return;
		}
		const key = chosen;
		if (key === order[step]) place(key, source);
		else {
			chosen = null;
			call('setChosen', null);
			wrong(key, source);
			refresh();
		}
	}

	let finishStepS = 1.2;
	let pulseT = 0;

	const kit = {
		mode: choosePlace ? 'choose-place' : 'one-press',
		group,
		get step() {
			return step;
		},
		get done() {
			return step >= order.length;
		},
		get chosen() {
			return chosen;
		},
		get placedCount() {
			return placed.size;
		},
		/** Starts the build at step 0 (call after the bench is set under a fade). */
		start() {
			kit.reset();
			kit.show(true);
		},
		show(on) {
			const next = !!on;
			if (next && !shown) {
				for (const key of Object.keys(binEntries)) interactions.makeInert(binEntries[key].target, 0.5);
				if (activeZone) interactions.makeInert(activeZone.target, 0.5);
			}
			shown = next;
			group.visible = shown;
			refresh();
		},
		/** "Skip step": places the step's piece and plays it. */
		skipStep() {
			if (playing || step >= order.length) return false;
			place(order[step], null, true);
			return true;
		},
		/** "Skip" of the whole build: every remaining placement in about `seconds`. */
		finishAll(seconds = KIT.allS) {
			if (step >= order.length) return Promise.resolve(true);
			const left = order.length - step;
			finishStepS = Math.max(0.3, seconds / left);
			finishing = true;
			const done = new Promise((resolve) => {
				const wait = () => (step >= order.length ? resolve(true) : setTimeout(wait, 50));
				wait();
			});
			if (!playing) place(order[step], null, true);
			return done;
		},
		/** Back to the empty frame at once (under a fade). */
		reset() {
			runClock.cancel();
			playing = false;
			finishing = false;
			placer = null;
			step = 0;
			chosen = null;
			wrongInStep = 0;
			wrongTotal = 0;
			dimWrong = false;
			placed.clear();
			call('setChosen', null);
			call('resetPieces');
			for (const k of order) call('showPiece', k, 0);
			for (const key of Object.keys(binEntries)) binEntries[key].hover = false;
			placeZone();
			refresh();
		},
		binCentre(key) {
			const e = binEntries[key];
			return e ? e.centre.clone() : null;
		},
		zoneCentre,
		update(delta) {
			// The zone outline pulses slowly in choose-place mode while a piece
			// is chosen (UI-80 hinted, 0.5 Hz): "place it here".
			if (!shown || !zoneOutline) return;
			if (choosePlace && chosen && !playing) {
				pulseT += Math.min(delta, 1 / 30);
				pulse(zoneMat, pulseT);
			} else zoneMat.color.setHex(MARK_COLORS.cyan);
		},
		targets() {
			const out = Object.keys(binEntries).map((k) => ({ id: binEntries[k].target.id, mesh: binEntries[k].plane, key: k, kind: 'bin' }));
			if (activeZone) out.push({ id: activeZone.target.id, mesh: activeZone.plane, key: 'zone', kind: 'zone' });
			return out;
		},
		status() {
			return {
				mode: kit.mode,
				shown,
				step,
				next: order[step] || null,
				done: step >= order.length,
				chosen,
				placed: [...placed],
				wrongInStep,
				wrongTotal,
				dimWrong,
				playing,
				finishing,
				zoneDistanceM: activeZone ? Math.round(eyeDistance(activeZone.group.position) * 100) / 100 : null,
				events: eventLog.slice(-30),
			};
		},
		dispose() {
			runClock.cancel();
			for (const key of Object.keys(binEntries)) interactions.unregisterTarget(binEntries[key].target);
			if (activeZone) interactions.unregisterTarget(activeZone.target);
			activeZone = null;
			for (const e of zoneEntries) {
				e.plane.geometry.dispose();
				e.outline.geometry.dispose();
			}
			group.removeFromParent();
		},
	};
	placeZone();
	refresh();
	return kit;
}
