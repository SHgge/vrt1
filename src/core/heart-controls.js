/**
 * @file The two hearts' controls (Update 01; owner: xr-interaction-
 * engineer; hearts and their uniforms: cell-lookdev-artist; cycle driver:
 * hemodynamics-sim-engineer; sound: sound-designer).
 *
 * UI_RULES UI-125 and review 4.2:
 *   - SELECT: a press on a heart. The hit test is a STILL proxy plane over
 *     the heart's band rectangle (8 x 12 degrees, standing at 1.72 m in
 *     front of the upright heart at 2.00 m; D-034), so the beat
 *     never changes hover (UI-62). Hover and selection are still CORNER
 *     BRACKETS round that rectangle (thin = hover; thick + the chosen mark
 *     = selected), never an outline on the beating surface (UI-122).
 *   - THE PAD: ONE instrument in the control slot (zone S, writing-hand
 *     side, UI-60), 8 x 9 degrees, four press targets of 3.5 x 4 degrees
 *     in 2 x 2 with 1-degree gaps, drawn marks only: labels (a tag), supply
 *     overlay (a drop), stairs (steps), cross-cut (a slice). Ids are the
 *     step conditions' names: UI_Heart_Labels, UI_Heart_Supply,
 *     UI_Heart_Stairs, UI_Heart_CrossCut. Toggles show the CHOSEN state
 *     (UI-80); labels and cross-cut are DIMMED until a heart is selected.
 *   - Labels and cross-cut act on the SELECTED heart; supply and stairs on
 *     BOTH (one cycle driver, one rate). Labels: press -> set 1, press ->
 *     the next set (if `labelSets` > 1), press -> off (UI-123). Supply: a
 *     steady tint level ramped over 0.4 s (UI-19 (c): >= 0.25 s, never
 *     pulsing). Stairs: an AUTHORED RUN on a run clock (UI-22: a calm view
 *     puts it back to its first frame), level 0 -> 1 over about 8 beats,
 *     back over about 12. Cross-cut: 0.3 s cross-fade value per heart.
 *   - `reset()` (the room transit's restore): selection, labels, supply,
 *     stairs and cross-cut back to off at once (each checkpoint starts
 *     clean, UI-18).
 *   - Nothing completes a step by itself (UI-77): the lesson listens to
 *     the events.
 *
 * The art's / sim's / sound's objects are driven through `hooks` (all
 * optional): setSelected(key | null), setLabels(key, set | null),
 * setSupply(level 0..1), setStairs(level 0..1, on), setCrossCut(key, t 0..1).
 *
 *   createHeartControls({ interactions, parent, padParent, side, labelSets,
 *     hooks, isReady, onEvent })
 *     -> { pad, proxies, select(key), press(id), show(on), setOffered(o),
 *          setHinted(id), reset(), update(delta, now), selected, labelSet,
 *          supplyOn, supplyLevel, stairsOn, stairsLevel, crossCut, targets(),
 *          status(), dispose() }
 *   events: { type: 'heart-hover', key, on } | { type: 'select', key, source }
 *     | { type: 'labels', key, set } | { type: 'supply', on } | { type:
 *     'stairs', on } | { type: 'stairs-settled', on } | { type: 'crosscut',
 *     key, on } | { type: 'pad-press', id, source }
 */
import * as THREE from 'three';

import { HEARTS, HEART_PAD, faceEye, roomPoint, spanAt } from './room-layout.js';
import { MARK_COLORS, bracketGeometry, chosenMarkGeometry, hitPlane, markMaterial, markMesh } from './room-marks.js';
import { SHELL_RADIUS, placeInSlotSide, spanMetres } from './layout.js';
import { TARGET_STATE, createTargetPlate } from './target-plate.js';
import { createRunClock } from './run-clock.js';
import { getSessionState } from './session-state.js';
import { isWorldFadeRunning } from './fade.js';

let selectedHeart = null;

/** The selected heart ('healthy' | 'patient' | null): for the sound. */
export function getSelectedHeart() {
	return selectedHeart;
}

export const PAD_IDS = Object.freeze({
	labels: 'UI_Heart_Labels',
	supply: 'UI_Heart_Supply',
	stairs: 'UI_Heart_Stairs',
	crossCut: 'UI_Heart_CrossCut',
});

/** Proxy target ids (step conditions: SCENES `select(Model_Heart_Patient)`). */
export const HEART_IDS = Object.freeze({ healthy: 'Model_Heart_Healthy', patient: 'Model_Heart_Patient' });

/** The pad's marks, drawn ONCE (Panel Text on transparent; no words, UI-43). */
function drawPadMarks(rects, width, height) {
	const cw = 512;
	const ch = Math.round((cw * height) / width);
	const canvas = document.createElement('canvas');
	canvas.width = cw;
	canvas.height = ch;
	const ctx = canvas.getContext('2d');
	ctx.clearRect(0, 0, cw, ch);
	ctx.fillStyle = '#F2EFE6';
	ctx.strokeStyle = '#F2EFE6';
	ctx.lineJoin = 'round';
	ctx.lineCap = 'round';
	const px = (r) => ({ x: (r.x / width + 0.5) * cw, y: (0.5 - r.y / height) * ch, s: (Math.min(r.w, r.h) / width) * cw * 0.5 });
	const lw = (s) => Math.max(6, s * 0.12);
	// Labels: a tag with its hole.
	{
		const { x, y, s } = px(rects.labels);
		ctx.lineWidth = lw(s);
		ctx.beginPath();
		ctx.moveTo(x - s * 0.55, y - s * 0.3);
		ctx.lineTo(x + s * 0.25, y - s * 0.3);
		ctx.lineTo(x + s * 0.6, y);
		ctx.lineTo(x + s * 0.25, y + s * 0.3);
		ctx.lineTo(x - s * 0.55, y + s * 0.3);
		ctx.closePath();
		ctx.stroke();
		ctx.beginPath();
		ctx.arc(x + s * 0.18, y, s * 0.08, 0, Math.PI * 2);
		ctx.fill();
	}
	// Supply: a drop.
	{
		const { x, y, s } = px(rects.supply);
		ctx.beginPath();
		ctx.moveTo(x, y - s * 0.6);
		ctx.bezierCurveTo(x + s * 0.15, y - s * 0.3, x + s * 0.42, y - s * 0.05, x + s * 0.42, y + s * 0.2);
		ctx.arc(x, y + s * 0.2, s * 0.42, 0, Math.PI);
		ctx.bezierCurveTo(x - s * 0.42, y - s * 0.05, x - s * 0.15, y - s * 0.3, x, y - s * 0.6);
		ctx.fill();
	}
	// Stairs: three steps.
	{
		const { x, y, s } = px(rects.stairs);
		ctx.lineWidth = lw(s);
		ctx.beginPath();
		const u = s * 0.36;
		ctx.moveTo(x - s * 0.55, y + s * 0.5);
		ctx.lineTo(x - s * 0.55, y + s * 0.5 - u);
		ctx.lineTo(x - s * 0.55 + u, y + s * 0.5 - u);
		ctx.lineTo(x - s * 0.55 + u, y + s * 0.5 - 2 * u);
		ctx.lineTo(x - s * 0.55 + 2 * u, y + s * 0.5 - 2 * u);
		ctx.lineTo(x - s * 0.55 + 2 * u, y + s * 0.5 - 3 * u);
		ctx.lineTo(x - s * 0.55 + 3 * u, y + s * 0.5 - 3 * u);
		ctx.stroke();
	}
	// Cross-cut: a slice - a thick ring (the ventricle wall cut across) with
	// a straight cut line above it (not an eye: circles, no almond shape).
	{
		const { x, y, s } = px(rects.crossCut);
		ctx.beginPath();
		ctx.arc(x, y + s * 0.12, s * 0.42, 0, Math.PI * 2);
		ctx.arc(x + s * 0.06, y + s * 0.12, s * 0.2, 0, Math.PI * 2, true);
		ctx.fill('evenodd');
		ctx.lineWidth = lw(s);
		ctx.beginPath();
		ctx.moveTo(x - s * 0.6, y - s * 0.48);
		ctx.lineTo(x + s * 0.6, y - s * 0.48);
		ctx.stroke();
	}
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.minFilter = THREE.LinearMipmapLinearFilter;
	texture.anisotropy = 4;
	return texture;
}

/**
 * @param {{ interactions: object, parent: object, padParent: object, side?: number,
 *   labelSets?: number, hooks?: object, isReady?: () => boolean,
 *   onEvent?: (e: object) => void }} o
 */
export function createHeartControls({ interactions, parent, padParent, side = 1, labelSets = 1, hooks = {}, isReady = () => !isWorldFadeRunning(), onEvent = () => {} }) {
	const eventLog = [];
	function emit(e) {
		eventLog.push({ t: Math.round(performance.now()) / 1000, ...e, source: e.source ? e.source.hand || e.source.kind : undefined });
		if (eventLog.length > 80) eventLog.shift();
		try {
			onEvent(e);
		} catch (err) {
			console.error('[PAGE_ERROR] heart controls listener failed:', err);
		}
	}
	const call = (name, ...args) => {
		const fn = hooks[name];
		if (!fn) return;
		try {
			fn(...args);
		} catch (err) {
			console.error(`[PAGE_ERROR] heart hook ${name} failed:`, err);
		}
	};

	let shown = false;
	let selected = null;
	let labelSet = null;
	let supplyOn = false;
	let supplyLevel = 0;
	let stairsOn = false;
	let stairsLevel = 0;
	let stairsFrom = 0;
	let stairsTo = 0;
	const crossCut = { healthy: false, patient: false };
	const crossT = { healthy: 0, patient: 0 };
	const offered = { select: true, labels: true, supply: true, stairs: true, crossCut: true };
	let hinted = null;

	// ── Proxies and brackets (world, still) ────────────────────────────
	const group = new THREE.Group();
	group.name = 'Heart_Controls';
	group.visible = false;
	parent.add(group);
	const proxies = {};
	for (const key of HEARTS.keys) {
		const s = key === 'healthy' ? -1 : 1;
		// The marks stand at the horizontal distance HEARTS.markD (1.72 m),
		// about 10 cm in front of the upright heart's nearest point (D-034:
		// the marks are depth-tested, so they must never stand inside the
		// heart), and are sized THERE, so the proxy spans exactly the band's
		// 8 x 12 degrees round (yaw +-16.5, elevation +4).
		const c = roomPoint(s * HEARTS.yaw, HEARTS.elev, HEARTS.markD, new THREE.Vector3());
		const w = spanAt(HEARTS.wDeg, c);
		const h = spanAt(HEARTS.hDeg, c);
		const g = new THREE.Group();
		g.name = `Heart_${key === 'healthy' ? 'Healthy' : 'Patient'}_Marks`;
		g.position.copy(c);
		faceEye(g);
		const plane = hitPlane(w, h, `${HEART_IDS[key]}_Proxy`);
		const leg = spanAt(HEARTS.bracketLegDeg, c);
		const thinMat = markMaterial(MARK_COLORS.cyan);
		const thickMat = markMaterial(MARK_COLORS.cyan);
		const thin = markMesh(bracketGeometry(w, h, leg, spanAt(HEARTS.bracketThinDeg, c)), thinMat, `${HEART_IDS[key]}_Hover`);
		const thick = markMesh(bracketGeometry(w, h, leg * 1.2, spanAt(HEARTS.bracketThickDeg, c)), thickMat, `${HEART_IDS[key]}_Selected`);
		const mark = markMesh(chosenMarkGeometry(w + 2 * spanAt(1.4, c), h + 2 * spanAt(1.4, c), spanAt(0.8, c)), thickMat, `${HEART_IDS[key]}_SelectedMark`);
		thin.visible = thick.visible = mark.visible = false;
		g.add(plane, thin, thick, mark);
		group.add(g);
		const entry = { key, group: g, plane, thin, thick, mark, hover: false, w, h };
		entry.target = {
			id: HEART_IDS[key],
			mesh: plane,
			kind: 'press',
			throughPanels: true,
			enabled: () => shown && offered.select && isReady(),
			onHover: (on) => {
				entry.hover = on;
				refreshBrackets();
				emit({ type: 'heart-hover', key, on });
			},
			onPress: (source) => controls.select(key, source),
		};
		interactions.registerTarget(entry.target);
		proxies[key] = entry;
	}

	function refreshBrackets() {
		for (const key of HEARTS.keys) {
			const e = proxies[key];
			const sel = shown && selected === key;
			e.thick.visible = sel;
			e.mark.visible = sel;
			e.thin.visible = shown && !sel && e.hover && offered.select;
		}
	}

	// ── The pad (zone S) ────────────────────────────────────────────────
	const W = spanMetres(HEART_PAD.wDeg, SHELL_RADIUS);
	const H = spanMetres(HEART_PAD.hDeg, SHELL_RADIUS);
	const tw = spanMetres(HEART_PAD.targetWDeg, SHELL_RADIUS);
	const th = spanMetres(HEART_PAD.targetHDeg, SHELL_RADIUS);
	const gp = spanMetres(HEART_PAD.gapDeg, SHELL_RADIUS);
	const ox = tw / 2 + gp / 2;
	const oy = th / 2 + gp / 2;
	const rects = {
		labels: { x: -ox, y: oy, w: tw, h: th },
		supply: { x: ox, y: oy, w: tw, h: th },
		stairs: { x: -ox, y: -oy, w: tw, h: th },
		crossCut: { x: ox, y: -oy, w: tw, h: th },
	};
	const plate = createTargetPlate({
		name: 'Cockpit_HeartPad',
		width: W,
		height: H,
		targets: Object.keys(rects).map((k) => ({ id: PAD_IDS[k], ...rects[k] })),
		map: drawPadMarks(rects, W, H),
	});
	plate.mesh.userData.uiShell = true;
	plate.mesh.visible = false;
	let ticked = false;
	plate.mesh.onBeforeRender = () => {
		if (!ticked) plate.setTime(performance.now() / 1000);
	};
	placeInSlotSide(plate.mesh, side);
	padParent.add(plate.mesh);

	const padTargets = {};
	function padUsable(k) {
		if (!shown || !offered[k] || !isReady()) return false;
		if ((k === 'labels' || k === 'crossCut') && !selected) return false;
		return true;
	}
	for (const k of Object.keys(rects)) {
		const id = PAD_IDS[k];
		padTargets[k] = {
			id,
			mesh: plate.mesh,
			rect: rects[k],
			kind: 'press',
			enabled: () => padUsable(k),
			view: {
				setHover: (on) => plate.setHover(id, on),
				setPressed: (on) => plate.setPressed(id, on),
				setProgress: () => {},
			},
			onPress: (source) => controls.press(k, source),
		};
		interactions.registerTarget(padTargets[k]);
	}

	function refreshPad() {
		for (const k of Object.keys(rects)) {
			const id = PAD_IDS[k];
			let st = TARGET_STATE.idle;
			const dim = !offered[k] || ((k === 'labels' || k === 'crossCut') && !selected);
			const chosen = (k === 'labels' && labelSet !== null) || (k === 'supply' && supplyOn) || (k === 'stairs' && stairsOn) || (k === 'crossCut' && selected && crossCut[selected]);
			if (dim) st = TARGET_STATE.dimmed;
			else if (chosen) st = TARGET_STATE.chosen;
			else if (hinted === k) st = TARGET_STATE.hinted;
			plate.setState(id, st);
		}
	}

	// ── Stairs run (UI-22) ─────────────────────────────────────────────
	const stairsClock = createRunClock({
		name: 'heart-stairs',
		seconds: HEART_PAD.stairsUpS,
		onFrame: (t) => {
			const len = stairsClock.seconds;
			stairsLevel = len > 0 ? stairsFrom + (stairsTo - stairsFrom) * Math.min(1, t / len) : stairsTo;
			call('setStairs', stairsLevel, stairsOn);
		},
		onDone: () => emit({ type: 'stairs-settled', on: stairsOn }),
	});

	function startStairs(on) {
		stairsOn = on;
		stairsFrom = stairsLevel;
		stairsTo = on ? 1 : 0;
		const full = on ? HEART_PAD.stairsUpS : HEART_PAD.stairsDownS;
		stairsClock.start(Math.abs(stairsTo - stairsFrom) * full);
	}

	const controls = {
		pad: { mesh: plate.mesh, plate, rects },
		proxies,
		group,
		get selected() {
			return selected;
		},
		get labelSet() {
			return labelSet;
		},
		get supplyOn() {
			return supplyOn;
		},
		get supplyLevel() {
			return supplyLevel;
		},
		get stairsOn() {
			return stairsOn;
		},
		get stairsLevel() {
			return stairsLevel;
		},
		get crossCut() {
			return { ...crossCut };
		},
		/** Select a heart (a press, or the lesson's skip path). */
		select(key, source = null) {
			if (!proxies[key]) return false;
			const prev = selected;
			if (prev !== key) {
				if (prev && labelSet !== null) call('setLabels', prev, null);
				selected = key;
				selectedHeart = key;
				call('setSelected', key);
				if (labelSet !== null) call('setLabels', key, labelSet);
			}
			refreshBrackets();
			refreshPad();
			emit({ type: 'select', key, source });
			return true;
		},
		/** A pad target by its short name: 'labels' | 'supply' | 'stairs' | 'crossCut'. */
		press(k, source = null) {
			if (!rects[k]) return false;
			if ((k === 'labels' || k === 'crossCut') && !selected) return false;
			emit({ type: 'pad-press', id: PAD_IDS[k], source });
			if (hinted === k) hinted = null;
			if (k === 'labels') {
				labelSet = labelSet === null ? 0 : labelSet + 1 < labelSets ? labelSet + 1 : null;
				call('setLabels', selected, labelSet);
				emit({ type: 'labels', key: selected, set: labelSet });
			} else if (k === 'supply') {
				supplyOn = !supplyOn;
				emit({ type: 'supply', on: supplyOn });
			} else if (k === 'stairs') {
				startStairs(!stairsOn);
				emit({ type: 'stairs', on: stairsOn });
			} else if (k === 'crossCut') {
				crossCut[selected] = !crossCut[selected];
				emit({ type: 'crosscut', key: selected, on: crossCut[selected] });
			}
			refreshPad();
			return true;
		},
		/** Pad and heart targets shown (the room steps that offer them). */
		show(on) {
			const next = !!on;
			if (next && !shown) for (const k of Object.keys(padTargets)) interactions.makeInert(padTargets[k], 0.5);
			shown = next;
			plate.mesh.visible = shown;
			// Hidden proxies never catch a ray meant for what stands behind
			// them (the kit's bins take the hearts' places in Scene 5).
			group.visible = shown;
			refreshBrackets();
			refreshPad();
		},
		/** Which controls the step offers (others dimmed): { select, labels, supply, stairs, crossCut }. */
		setOffered(o = {}) {
			for (const k of Object.keys(offered)) if (k in o) offered[k] = !!o[k];
			refreshBrackets();
			refreshPad();
		},
		/** Hint 2 pulses one pad target (UI-86): 'labels' | 'supply' | 'stairs' | 'crossCut' | null. */
		setHinted(k) {
			hinted = k || null;
			refreshPad();
		},
		/** Everything off at once (the room transit's restore, under the fade). */
		reset() {
			if (selected && labelSet !== null) call('setLabels', selected, null);
			selected = null;
			selectedHeart = null;
			labelSet = null;
			supplyOn = false;
			supplyLevel = 0;
			stairsClock.cancel();
			stairsOn = false;
			stairsLevel = stairsFrom = stairsTo = 0;
			hinted = null;
			for (const key of HEARTS.keys) {
				crossCut[key] = false;
				crossT[key] = 0;
				call('setCrossCut', key, 0);
				proxies[key].hover = false;
			}
			call('setSelected', null);
			call('setSupply', 0);
			call('setStairs', 0, false);
			refreshBrackets();
			refreshPad();
		},
		/** Shared clock for the hinted pulse (optional). */
		tick(t) {
			ticked = true;
			plate.setTime(t);
		},
		/** Once per frame (core updater). Ramps freeze while paused. */
		update(delta) {
			if (getSessionState().paused) return;
			const dt = Math.min(Math.max(delta, 0), 1 / 30);
			const target = supplyOn ? 1 : 0;
			if (supplyLevel !== target) {
				const step = dt / HEART_PAD.supplyRampS;
				supplyLevel = target > supplyLevel ? Math.min(1, supplyLevel + step) : Math.max(0, supplyLevel - step);
				call('setSupply', supplyLevel);
			}
			for (const key of HEARTS.keys) {
				const ct = crossCut[key] ? 1 : 0;
				if (crossT[key] !== ct) {
					const step = dt / HEART_PAD.crossCutS;
					crossT[key] = ct > crossT[key] ? Math.min(1, crossT[key] + step) : Math.max(0, crossT[key] - step);
					call('setCrossCut', key, crossT[key]);
				}
			}
		},
		targets() {
			return [
				...HEARTS.keys.map((k) => ({ id: HEART_IDS[k], mesh: proxies[k].plane, rect: null, kind: 'heart' })),
				...Object.keys(rects).map((k) => ({ id: PAD_IDS[k], mesh: plate.mesh, rect: rects[k], kind: 'pad' })),
			];
		},
		status() {
			const r = (n) => Math.round(n * 1000) / 1000;
			return {
				shown,
				selected,
				labelSet,
				supplyOn,
				supplyLevel: r(supplyLevel),
				stairsOn,
				stairsLevel: r(stairsLevel),
				crossCut: { ...crossCut },
				crossT: { healthy: r(crossT.healthy), patient: r(crossT.patient) },
				offered: { ...offered },
				hinted,
				padStates: Object.fromEntries(Object.keys(rects).map((k) => [k, plate.getState(PAD_IDS[k])])),
				events: eventLog.slice(-24),
			};
		},
		dispose() {
			for (const key of HEARTS.keys) interactions.unregisterTarget(proxies[key].target);
			for (const k of Object.keys(padTargets)) interactions.unregisterTarget(padTargets[k]);
			stairsClock.cancel();
			group.removeFromParent();
			plate.mesh.removeFromParent();
			selectedHeart = null;
		},
	};
	refreshPad();
	return controls;
}
