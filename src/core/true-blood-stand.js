/**
 * @file The «Бодит цус» stand target of the model room (owner: xr-
 * interaction-engineer; T-007 fix round, QA M-1, D-033 (3); SCENES S0-09
 * free tool, U.5; SCRIPT S1-07.btn.1 reused, S0-09.fbr.1; UI-120, UI-122,
 * UI-80, UI-77).
 *
 * A still placard standing on the cutaway's top edge to the right of the
 * end ring (yaw 8..11.5, elevation 6.8..10.0, D 1.50: `TRUE_BLOOD_STAND`
 * in src/core/room-layout.js; inside the UI-120 target band, 1 degree from
 * the patient heart's proxy, 2 degrees above station 5; the S0-09 lens
 * opens on the left). Its face is the S1-07 SYMBOL drawn as geometry: a
 * 3 x 3 block of overlapping red discs (packed red cells) in two bright
 * arterial reds on an ink plate (F-010: never dark), NO WORD on the target
 * (SCRIPT S1-07.btn.1 ruling; the caption names it before its first
 * press, UI-43 / UI-68 - the lesson's caption).
 *
 * ONE PRESS TOGGLES (a free tool: it completes nothing, UI-77): the
 * lesson hears `{ type: 'true-blood', on, source, cause: 'press' }` and
 * turns the model's true blood on or off (`parts.cutaway.setTrueBlood(on)`,
 * S0-09.fbr.1 while on). States (UI-80): idle (dim rim), hover (thin cyan
 * outline), ON = chosen (thick cyan outline + the chosen mark), hinted
 * (the thin outline pulses at 0.5 Hz, UI-84). Inert during world fades,
 * in calm and while hidden; the press tick and the hover tick are the
 * interaction system's (haptic table).
 *
 * Every part is geometry on the marks' program key (src/core/room-marks.js):
 * no texture, no new program, fogged (world fade, calm glass). Built once,
 * never moved (UI-122); state changes are visibilities and colours.
 *
 *   createTrueBloodStand({ interactions, parent, isReady, onEvent })
 *     -> { group, target, on, show(on), set(on, cause?), setHinted(on),
 *          reset(), update(delta), status(), dispose() }
 *   events: { type: 'true-blood-hover', on } | { type: 'true-blood', on,
 *     source, cause: 'press' | 'lesson' | 'reset' }
 */
import * as THREE from 'three';

import { MARK_COLORS, chosenMarkGeometry, hitPlane, markMaterial, markMesh, outlineGeometry, pulse } from './room-marks.js';
import { TRUE_BLOOD_STAND, faceEye, roomPoint, spanAt } from './room-layout.js';
import { getSessionState } from './session-state.js';
import { isWorldFadeRunning } from './fade.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Two bright arterial reds, each >= 3:1 against the ink plate (UI-32 non-text). */
export const TRUE_BLOOD_COLORS = Object.freeze({ cellA: 0xc8463a, cellB: 0xe0604a });

/** The S1-07 symbol (src/scenes/instruments.js SYMBOLS.density) as two merged geometries. */
function symbolGeometries(size) {
	const a = [];
	const b = [];
	for (let i = 0; i < 9; i++) {
		const x = (0.28 + (i % 3) * 0.22 - 0.5) * size;
		const y = (0.5 - (0.28 + Math.floor(i / 3) * 0.22)) * size;
		const g = new THREE.CircleGeometry(1, 24);
		g.scale(0.13 * size, 0.1 * size, 1);
		g.rotateZ(-0.3 * i);
		g.translate(x, y, 0);
		(i % 2 ? b : a).push(g);
	}
	const ga = mergeGeometries(a);
	const gb = mergeGeometries(b);
	for (const g of [...a, ...b]) g.dispose();
	return [ga, gb];
}

/**
 * @param {{ interactions: object, parent: object, isReady?: () => boolean,
 *   onEvent?: (e: object) => void }} o
 */
export function createTrueBloodStand({ interactions, parent, isReady = () => !isWorldFadeRunning(), onEvent = () => {} }) {
	const L = TRUE_BLOOD_STAND;
	const c = roomPoint(L.yaw, L.elev, L.D, new THREE.Vector3());
	const w = spanAt(L.wDeg, c);
	const h = spanAt(L.hDeg, c);
	const line = spanAt(0.16, c);
	const group = new THREE.Group();
	group.name = 'Model_TrueBloodStand';
	group.position.copy(c);
	faceEye(group);
	group.visible = false;
	parent.add(group);

	const geometries = [];
	const keep = (g) => (geometries.push(g), g);
	const plateMat = markMaterial(MARK_COLORS.ink);
	const plate = markMesh(keep(new THREE.PlaneGeometry(w, h)), plateMat, 'Model_TrueBlood_Plate');
	const rimMat = markMaterial(MARK_COLORS.dim);
	const rim = markMesh(keep(outlineGeometry(w, h, line)), rimMat, 'Model_TrueBlood_Rim');
	rim.position.z = 0.001;
	// The symbol fills the plate's height (inside the rim).
	const [ga, gb] = symbolGeometries(Math.min(w, h) * 0.98);
	const cellsA = markMesh(keep(ga), markMaterial(TRUE_BLOOD_COLORS.cellA), 'Model_TrueBlood_SymbolA');
	cellsA.position.z = 0.001;
	const cellsB = markMesh(keep(gb), markMaterial(TRUE_BLOOD_COLORS.cellB), 'Model_TrueBlood_SymbolB');
	cellsB.position.z = 0.002;
	// States: outlines OUTSIDE the plate (they lie on the room, not on the ink).
	const hoverMat = markMaterial(MARK_COLORS.cyan);
	const hover = markMesh(keep(outlineGeometry(w + 4 * line, h + 4 * line, line)), hoverMat, 'Model_TrueBlood_Hover');
	hover.position.z = 0.001;
	const chosenMat = markMaterial(MARK_COLORS.cyan);
	const thick = 2 * line;
	const chosen = markMesh(keep(outlineGeometry(w + 2 * line + 2 * thick, h + 2 * line + 2 * thick, thick)), chosenMat, 'Model_TrueBlood_Chosen');
	chosen.position.z = 0.001;
	const markSize = spanAt(0.55, c);
	const mark = markMesh(keep(chosenMarkGeometry(w, h, markSize)), chosenMat, 'Model_TrueBlood_ChosenMark');
	mark.position.z = 0.003;
	hover.visible = chosen.visible = mark.visible = false;
	const hit = hitPlane(w + 2 * line, h + 2 * line, 'Model_TrueBlood_Hit');
	hit.position.z = 0.004;
	group.add(plate, rim, cellsA, cellsB, hover, chosen, mark, hit);
	geometries.push(hit.geometry);

	let shown = false;
	let isOn = false;
	let hovered = false;
	let hinted = false;
	let pulseT = 0;
	let presses = 0;
	const eventLog = [];
	function emit(e) {
		eventLog.push({ t: Math.round(performance.now()) / 1000, ...e, source: e.source ? e.source.hand || e.source.kind : undefined });
		if (eventLog.length > 30) eventLog.shift();
		try {
			onEvent(e);
		} catch (err) {
			console.error('[PAGE_ERROR] true-blood listener failed:', err);
		}
	}
	function refresh() {
		chosen.visible = mark.visible = shown && isOn;
		hover.visible = shown && !isOn && (hovered || hinted);
		if (!hinted || hovered) hoverMat.color.setHex(MARK_COLORS.cyan);
	}

	const target = {
		id: 'Model_TrueBlood',
		mesh: hit,
		kind: 'press',
		throughPanels: true,
		label: 'S1-07.btn.1',
		enabled: () => shown && !getSessionState().calm && isReady(),
		onHover: (v) => {
			hovered = !!v;
			refresh();
			emit({ type: 'true-blood-hover', on: hovered });
		},
		onPress: (source) => {
			presses++;
			stand.set(!isOn, 'press', source);
		},
	};
	interactions.registerTarget(target);

	const stand = {
		group,
		target,
		get on() {
			return isOn;
		},
		get shown() {
			return shown;
		},
		/** Offered in this step (S0-09 and the room's free-tool steps); hidden = no ray stops on it. */
		show(v) {
			const next = !!v;
			if (next && !shown) interactions.makeInert(target, 0.5);
			shown = next;
			group.visible = shown;
			if (!shown) hovered = false;
			refresh();
		},
		/** Sets the state; emits `true-blood` when it changes (cause 'lesson' for a skip or a restore). */
		set(v, cause = 'lesson', source = null) {
			const next = !!v;
			if (next === isOn) return false;
			isOn = next;
			refresh();
			emit({ type: 'true-blood', on: isOn, cause, source });
			return true;
		},
		/** Hint 2 (UI-86): the thin outline pulses at 0.5 Hz. */
		setHinted(v) {
			hinted = !!v;
			pulseT = 0;
			refresh();
		},
		/** Off at once (under a fade; the transit's restore hook). Emits only if it was on. */
		reset() {
			hinted = false;
			hovered = false;
			if (isOn) stand.set(false, 'reset');
			refresh();
		},
		/** Once per frame (only the hint pulse; allocation-free). */
		update(delta) {
			if (!shown || !hinted || hovered || isOn) return;
			pulseT += Math.min(Math.max(delta, 0), 1 / 30);
			pulse(hoverMat, pulseT);
		},
		status() {
			return { shown, on: isOn, hovered, hinted, presses, events: eventLog.slice(-10) };
		},
		dispose() {
			interactions.unregisterTarget(target);
			group.removeFromParent();
			for (const g of geometries) g.dispose();
			for (const m of [plateMat, rimMat, cellsA.material, cellsB.material, hoverMat, chosenMat]) m.dispose();
		},
	};
	refresh();
	return stand;
}
