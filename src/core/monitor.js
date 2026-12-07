/**
 * @file The patient monitor `Cockpit_Monitor` (owner: xr-interaction-engineer;
 * look: ART_BIBLE D.14; rules: UI_RULES UI-44, UI-46, UI-80, J.10 ruling 8).
 *
 * ONE fixed, read-only instrument in zone M (yaw 22-30 on the READ-OUT
 * side, elevation +6 to -2.5), on the UI shell facing E. Never a target,
 * no word, no digit. Two readings, both geometry (no canvas, nothing
 * uploaded per frame):
 *   `Cockpit_HeartGauge`  a needle on a pivot that beats with the heart
 *                         sound: it rests at 30 degrees above horizontal and
 *                         swings up to 62 at a beat (tip travel 2.0 degrees
 *                         of visual angle, under the 3 of UI-44); it never
 *                         lies flat.
 *   `Cockpit_FlowGauge`   a bar for the flow in this artery: an outline and a
 *                         fill; a dashed outline without fill is its "no
 *                         reading yet" form (D.13), still LIVE.
 * Exactly two drawings:
 *   LIVE    readings in UI Cyan; the needle follows the audio engine's
 *           `getMonitorReading()` (the sound as it leaves the speaker).
 *   PAUSED  in every calm state and whenever the heartbeat rests
 *           (`monitorLive` of src/core/session-state.js is false): both
 *           readings FROZEN where they were, dimmed to Monitor Paused
 *           #3B7884, under a pause mark of two upright bars in Panel Text,
 *           2.5 degrees high, each 0.5 wide with a 0.5 gap.
 * The change takes 0.25 s by a colour ramp (no flash; never brighter than
 * LIVE). Every line is >= 0.15 degree wide (UI-80: 3.3 mm at 1.25 m).
 *
 * If the session is LIVE but the audio engine has no reading (audio not
 * unlocked yet, `sound=off` before the first press), the needle beats from
 * the engine's own needle shape `heartNeedle` at the engine's period, so a
 * LIVE monitor never stands still; it switches to the engine's clock as
 * soon as the engine is live. The flow bar keeps its last value (0.8 of
 * full until the engine gives one): never a zero the story did not set.
 *
 * Story-driven flow (Scenes 3-4; SCENES S3-05, S3-91 page 4, S4-06):
 *   `setFlowStory(value, seconds, { from })` takes the flow bar from the
 *   audio engine's reading and ramps it to `value` (0..1) over `seconds`,
 *   LINEARLY, while the monitor is LIVE only: in the PAUSED drawing the
 *   readings stay frozen (UI-44), and the ramp goes on where it stopped
 *   when the monitor is LIVE again. A ramp to 0 is the STORY's zero (the
 *   blockage): only then may the bar reach 0, and it stays there, also in
 *   PAUSED, until the story moves it again. `seconds` 0 sets the value at
 *   once; asked for while PAUSED, it is applied in the first LIVE frame
 *   (the first frame of a restarted stage, UI-22: never a change under the
 *   pause mark). `from` starts the ramp at that value (e.g. 0 after the
 *   "no reading yet" form of S4-06; the dashed outline should be turned
 *   off in the same call: `setFlowNoReading(false)`). The returned promise
 *   resolves true when the bar has arrived (false if replaced by a newer
 *   call or released). `setFlowStory(null)` hands the bar back to the
 *   engine's reading. The needle is never touched by the story: it beats
 *   on (S3-05: "the flow bar falls to zero while the needle goes on
 *   beating").
 *
 * Route V (Update 02, UI-157, J.17 ruling 5): `readout: 'ecg'` builds the
 * ECG-like trace of src/core/ecg-trace.js (`Cockpit_Ecg`) in the upper part
 * of the face INSTEAD of the needle (no `Cockpit_HeartGauge`, no needle
 * ticks); the flow bar stays below it. The trace takes the same reading
 * material, so the LIVE / PAUSED drawing, the 0.25 s colour ramp and the
 * pause mark apply to it unchanged: PAUSED = frozen and dimmed, never
 * cleared. It is shown only where the lesson says (`setEcgVisible`: body
 * and heart views L0-L2; absent in rides, at the wall, on the cutaway, in
 * the clot replay, in the reopened and scar views) and `setEcgState`
 * ('normal' | 'raisedST', the latter in the blocked state only).
 *
 * API:
 *   createMonitor({ side, readout, ecgSource }) -> { group, update(delta), setFlowNoReading(on),
 *     setFlowStoryZero(on), setFlowStory(value, seconds, { from }) ->
 *     Promise<boolean>, flowStory (getter), status() }
 *   side: -1 left (default: the read-out side when the writing hand is
 *   right), +1 right. readout: 'needle' (default, Update 01) | 'ecg'
 *   (route V). ecgSource: optional () => { live, beatIndex, sinceBeat,
 *   period } (default: the audio engine's reading, as the needle).
 *   With 'ecg' the handle also has setEcgVisible(on), setEcgState(state,
 *   { immediate }) and `ecg` (the trace handle).
 */
import * as THREE from 'three';

import { SHELL_RADIUS, ZONES, placeOnShell, spanMetres, zoneCentre } from './layout.js';
import { getMonitorReading, heartNeedle } from '../audio/engine.js';
import { ECG } from './u02-layout.js';
import { createEcgTrace } from './ecg-trace.js';
import { getSessionState } from './session-state.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const DEG = Math.PI / 180;
const INK = 0x141a21;
const CYAN = 0x62d6e8;
const PAUSED = 0x3b7884;
const TEXT = 0xf2efe6;
const RAMP_S = 0.25;
/** UI-80 line: 0.16 degree at the shell (3.5 mm). */
const LINE = spanMetres(0.16, SHELL_RADIUS);
const NEEDLE_REST = 30 * DEG;
const NEEDLE_SWING = 32 * DEG;
const DEFAULT_FLOW = 0.8;

function bar(w, h, x, y, z = 0) {
	const g = new THREE.PlaneGeometry(w, h);
	g.translate(x, y, z);
	return g;
}

/** Rectangle outline of line width LINE (four bars, one geometry). */
function outline(w, h, x, y, z) {
	return [
		bar(w, LINE, x, y + h / 2 - LINE / 2, z),
		bar(w, LINE, x, y - h / 2 + LINE / 2, z),
		bar(LINE, h, x - w / 2 + LINE / 2, y, z),
		bar(LINE, h, x + w / 2 - LINE / 2, y, z),
	];
}

/**
 * Dashed outline: dash and gap >= 0.5 degree (UI-80). Each side is split
 * into an ODD number of equal slots (dash, gap, ..., dash) no shorter than
 * 0.55 degree, so both ends of a side carry a whole dash and no sliver is
 * left over (QA m-10: the last dash was cut to the remainder, 0.007 deg).
 */
function dashedOutline(w, h, x, y, z) {
	const minDash = spanMetres(0.55, SHELL_RADIUS);
	const parts = [];
	for (const [len, horiz, cx, cy] of [
		[w, true, x, y + h / 2 - LINE / 2],
		[w, true, x, y - h / 2 + LINE / 2],
		[h, false, x - w / 2 + LINE / 2, y],
		[h, false, x + w / 2 - LINE / 2, y],
	]) {
		let n = Math.floor(len / minDash);
		if (n % 2 === 0) n -= 1;
		n = Math.max(1, n);
		const slot = len / n;
		for (let i = 0; i < n; i += 2) {
			const c = -len / 2 + slot * (i + 0.5);
			parts.push(horiz ? bar(slot, LINE, cx + c, cy, z) : bar(LINE, slot, cx, cy + c, z));
		}
	}
	return parts;
}

export function createMonitor({ side = -1, readout = 'needle', ecgSource = null } = {}) {
	const useEcg = readout === 'ecg';
	const w = spanMetres(8, SHELL_RADIUS);
	const h = spanMetres(8.5, SHELL_RADIUS);
	const group = new THREE.Group();
	group.name = 'Cockpit_Monitor';
	group.userData.uiShell = true;
	const c = zoneCentre(ZONES.M, side);
	placeOnShell(group, c.yaw, c.elev, SHELL_RADIUS);

	const unlit = (hex) => new THREE.MeshBasicMaterial({ color: hex, toneMapped: false, fog: false });
	const faceMat = unlit(INK);
	faceMat.name = 'Cockpit_Monitor_FaceMaterial';
	const readingMat = unlit(CYAN);
	readingMat.name = 'Cockpit_Monitor_ReadingMaterial';
	const pauseMat = unlit(INK);
	pauseMat.name = 'Cockpit_Monitor_PauseMaterial';

	const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), faceMat);
	face.name = 'Cockpit_Monitor_Face';
	group.add(face);

	// Heart gauge: pivot lower left of the upper half; an arc of three ticks.
	const heart = new THREE.Group();
	heart.name = 'Cockpit_HeartGauge';
	const pivot = new THREE.Vector3(-w * 0.28, h * 0.02, 0.002);
	const needleLen = w * 0.46;
	const ticks = [];
	for (const a of [NEEDLE_REST, NEEDLE_REST + NEEDLE_SWING / 2, NEEDLE_REST + NEEDLE_SWING]) {
		const g = new THREE.PlaneGeometry(LINE, w * 0.06);
		g.translate(0, needleLen + w * 0.06, 0);
		g.rotateZ(a - Math.PI / 2);
		g.translate(pivot.x, pivot.y, 0.002);
		ticks.push(g);
	}
	const hub = new THREE.CircleGeometry(LINE * 1.6, 16);
	hub.translate(pivot.x, pivot.y, 0.003);
	ticks.push(hub);

	// Flow gauge: outline and fill in the lower part.
	const flow = new THREE.Group();
	flow.name = 'Cockpit_FlowGauge';
	const fw = w * 0.7;
	const fh = h * 0.13;
	const fy = -h * 0.3;
	const staticParts = [...(useEcg ? [] : ticks), ...outline(fw, fh, 0, fy, 0.002)];
	for (const g of staticParts) {
		for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n);
	}
	const marks = new THREE.Mesh(mergeGeometries(staticParts), readingMat);
	marks.name = 'Cockpit_Monitor_Marks';
	group.add(marks);

	const needleGeo = new THREE.PlaneGeometry(spanMetres(0.18, SHELL_RADIUS), needleLen);
	needleGeo.translate(0, needleLen / 2, 0);
	const needle = new THREE.Mesh(needleGeo, readingMat);
	needle.name = 'Cockpit_HeartGauge_Needle';
	needle.position.copy(pivot);
	needle.position.z = 0.004;
	heart.add(needle);
	if (!useEcg) group.add(heart);
	// Route V: the ECG trace in the upper part of the face (UI-157).
	const ecg = useEcg
		? createEcgTrace({
				material: readingMat,
				width: spanMetres(ECG.widthDeg, SHELL_RADIUS),
				height: spanMetres(ECG.heightDeg, SHELL_RADIUS),
				centre: { x: spanMetres(ECG.centreDeg[0], SHELL_RADIUS), y: spanMetres(ECG.centreDeg[1], SHELL_RADIUS) },
				rHeight: spanMetres(ECG.rDeg, SHELL_RADIUS),
				baseline: ECG.baselineShare,
				line: spanMetres(ECG.lineDeg, SHELL_RADIUS),
				gap: spanMetres(ECG.gapDeg, SHELL_RADIUS),
				dot: spanMetres(ECG.dotDeg, SHELL_RADIUS),
				sweepS: ECG.sweepS,
				sampleS: ECG.sampleS,
				source: ecgSource || ((out) => getMonitorReading(out)),
			})
		: null;
	if (ecg) group.add(ecg.group);

	const innerW = fw - 4 * LINE;
	const fillGeo = new THREE.PlaneGeometry(innerW, fh - 4 * LINE);
	fillGeo.translate(innerW / 2, 0, 0);
	const fill = new THREE.Mesh(fillGeo, readingMat);
	fill.name = 'Cockpit_FlowGauge_Fill';
	fill.position.set(-innerW / 2, fy, 0.003);
	const dashed = new THREE.Mesh(mergeGeometries(dashedOutline(fw, fh, 0, fy, 0.003)), readingMat);
	dashed.name = 'Cockpit_FlowGauge_NoReading';
	dashed.visible = false;
	flow.add(fill, dashed);
	group.add(flow);
	// "No reading yet": the solid outline (part of `marks`) is covered by
	// a face-coloured copy, and the dashes are drawn over it.
	const gapCover = new THREE.Mesh(mergeGeometries(outline(fw, fh, 0, fy, 0.0025)), faceMat);
	gapCover.name = 'Cockpit_FlowGauge_GapCover';
	gapCover.visible = false;
	flow.add(gapCover);

	// Pause mark: two upright bars, 2.5 x 0.5 degrees, gap 0.5, centred.
	const barW = spanMetres(0.5, SHELL_RADIUS);
	const barH = spanMetres(2.5, SHELL_RADIUS);
	const pause = new THREE.Mesh(
		mergeGeometries([bar(barW, barH, -barW, 0, 0.006), bar(barW, barH, barW, 0, 0.006)]),
		pauseMat,
	);
	pause.name = 'Cockpit_Monitor_PauseMark';
	pause.visible = false;
	group.add(pause);

	const cCyan = new THREE.Color(CYAN);
	const cPaused = new THREE.Color(PAUSED);
	const cInk = new THREE.Color(INK);
	const cText = new THREE.Color(TEXT);
	const scratch = { live: false, needle: 0, flow: 0, swell: 0, period: 0.833, sinceBeat: 0 };
	let k = 0; // 0 LIVE drawing, 1 PAUSED drawing
	let needleValue = 0;
	let flowValue = DEFAULT_FLOW;
	let storyZero = false; // setFlowStoryZero: the bar shows the story's 0
	let zeroAllowed = false; // a story ramp to (or from) 0 may reach 0
	let fallbackT = 0;
	let engineDriven = false;
	let drawing = 'LIVE';
	let lastNeedleAngle = NEEDLE_REST;

	// Story-driven flow bar (see the file header).
	const story = { active: false, done: true, from: 0, to: 0, seconds: 0, t: 0, pending: false, resolve: null };
	function settleStory(value) {
		const r = story.resolve;
		story.resolve = null;
		if (r) r(value);
	}
	function stepStory(delta) {
		if (!story.active) return;
		if (story.pending) {
			story.pending = false;
			if (story.from !== null) setFlow(story.from);
			story.from = flowValue;
		}
		if (story.done) return;
		story.t = Math.min(story.seconds, story.t + Math.min(delta, 1 / 30));
		const k = story.seconds > 0 ? story.t / story.seconds : 1;
		setFlow(story.from + (story.to - story.from) * k);
		if (k >= 1) {
			story.done = true;
			settleStory(true);
		}
	}

	function setNeedle(v) {
		needleValue = v;
		lastNeedleAngle = NEEDLE_REST + NEEDLE_SWING * Math.min(1, Math.max(0, v));
		needle.rotation.z = lastNeedleAngle - Math.PI / 2;
	}
	function setFlow(v) {
		flowValue = storyZero ? 0 : Math.min(1, Math.max(zeroAllowed ? 0 : 0.02, v));
		fill.scale.x = Math.max(1e-3, flowValue);
		fill.visible = flowValue > 0.001 && !dashed.visible;
	}
	setNeedle(0);
	setFlow(DEFAULT_FLOW);

	const handle = {
		group,
		/** Once per frame (after the audio engine's update). */
		update(delta) {
			const live = getSessionState().monitorLive;
			const target = live ? 0 : 1;
			if (k !== target) {
				k = target > k ? Math.min(1, k + delta / RAMP_S) : Math.max(0, k - delta / RAMP_S);
				readingMat.color.lerpColors(cCyan, cPaused, k);
				pauseMat.color.lerpColors(cInk, cText, k);
				pause.visible = k > 0;
			}
			drawing = live ? 'LIVE' : 'PAUSED';
			if (!live) return; // PAUSED: readings frozen where they were
			stepStory(delta);
			if (ecg) ecg.update(delta);
			const r = getMonitorReading(scratch);
			if (r.live) {
				engineDriven = true;
				setNeedle(r.needle);
				if (!story.active && Number.isFinite(r.flow) && r.flow > 0) setFlow(r.flow * (1 + 0.12 * (r.swell || 0)));
			} else {
				engineDriven = false;
				const period = r.period > 0 ? r.period : 0.833;
				fallbackT = (fallbackT + delta) % period;
				setNeedle(heartNeedle(fallbackT));
			}
		},
		/** D.13: the flow bar's "no reading yet" form (a dashed outline). */
		setFlowNoReading(on) {
			dashed.visible = !!on;
			gapCover.visible = !!on;
			fill.visible = !on && flowValue > 0.001;
		},
		/** The story's own zero (after the blockage): the bar may show 0. */
		setFlowStoryZero(on) {
			storyZero = !!on;
			setFlow(flowValue);
		},
		/**
		 * The story moves the flow bar (file header). `value` null hands the
		 * bar back to the engine's reading.
		 * @returns {Promise<boolean>}
		 */
		setFlowStory(value, seconds = 0, { from = null } = {}) {
			settleStory(false);
			if (value === null || value === undefined) {
				story.active = false;
				zeroAllowed = false;
				setFlow(flowValue);
				return Promise.resolve(false);
			}
			const to = Math.min(1, Math.max(0, value));
			story.active = true;
			story.to = to;
			story.seconds = Math.max(0, seconds);
			story.t = 0;
			story.done = false;
			// The story's own zero: the bar may reach 0 only on a story ramp to 0
			// (or from a story value of 0).
			zeroAllowed = to === 0 || from === 0;
			// Applied in the first LIVE frame: never a change under the pause mark.
			story.pending = true;
			story.from = from === null ? null : Math.min(1, Math.max(0, from));
			return new Promise((resolve) => {
				story.resolve = resolve;
			});
		},
		get flowStory() {
			return story.active
				? { to: story.to, seconds: story.seconds, t: Math.round(story.t * 1000) / 1000, arrived: story.done }
				: null;
		},
		status() {
			return {
				drawing,
				flowStory: this.flowStory,
				ramp: Math.round(k * 100) / 100,
				engineDriven,
				needle: Math.round(needleValue * 1000) / 1000,
				needleAngleDeg: Math.round((lastNeedleAngle / DEG) * 10) / 10,
				flow: Math.round(flowValue * 1000) / 1000,
				pauseMark: pause.visible,
				readout,
				ecg: ecg ? ecg.status() : null,
			};
		},
	};
	if (ecg) {
		handle.ecg = ecg;
		handle.setEcgVisible = (on) => ecg.setVisible(on);
		handle.setEcgState = (state, opts) => ecg.setState(state, opts);
		handle.setEcgStLevel = (level) => ecg.setStLevel(level);
	}
	return handle;
}
