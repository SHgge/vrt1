/**
 * @file Audits that watch the lesson DURING the scripted playthrough
 * (owner: qa-verifier; dev only). Started by src/dev/boot.js for
 * `?dev=play&audit=1` before the driver acts; `finish()` returns the
 * assertions that src/dev/audit.js adds to the `[AUDIT]` line.
 *
 * UI_RULES K.1 assertions that apply to Scenes 0-1:
 *   controls-always-present  every frame outside a full fade: the three bar
 *       targets (menu, calm, skip) are registered, effectively visible and
 *       raycastable; once per page: inside zone C and not covered from
 *       either emulated controller or the camera (the mouse ray)    UI-50
 *   texture-uploads  texture version changes counted per frame (the
 *       `needsUpdate` setter of THREE.Texture is wrapped): <= 1 per frame;
 *       <= 2 MiB per upload while moving cells are visible; none in the
 *       frame a world fade starts; no texture uploaded in 10 or more
 *       frames in a row (a per-frame upload)                         UI-39
 *   monitor  every frame from S0-04 on: `Cockpit_Monitor` visible, never
 *       a target, its matrix unchanged, drawing LIVE if and only if the
 *       session state's `monitorLive`; `monitorLive` false in every calm
 *       state                                                        UI-44
 *   label-strip  sampled every 20 frames while the artery is shown and the
 *       session runs: the strip is visible and its four values equal
 *       stripContent() of the simulation's own magnification, time mode,
 *       target factor K and thinning label (two samples in a row must
 *       differ to count); the monitor note in S1-01 is reported  UI-52
 *   text-fits  every panel redraw of the run: each drawn line within 90 %
 *       of its block (the layouts' fit records); the parts of C.2a per
 *       layout; a caption's button mark equals SCRIPT section 18 (META.btn)
 *       and its button is no wider than the 8 degrees the short lines
 *       leave; and statically every hint, wrong-answer and armed-skip row
 *       measured as a caption line (the run rarely shows them)   C.2a
 *   line-width  every canvas stroke of the run (CanvasRenderingContext2D
 *       stroke / strokeRect wrapped) converted to degrees from E on the
 *       mesh that shows that canvas, and the monitor's and the panels'
 *       outline geometry: >= 0.15 degree, dash and gap >= 0.5     UI-80
 *   strip-fit  row 1 composed from the SCRIPT value forms at every
 *       worst-case value the sim declares (src/sim/params.js STRIP_*),
 *       measured with the built strip's font: <= 608.4 mm, or <= 638.0 mm
 *       and the tight layout; row 2 with every note <= 824.5 mm  J.10 r1
 *   head-keepout, flow-angular-speed  src/sim/audits.js on the lesson's own
 *       population (S1 A-09, A-07)
 *   rest-frame-not-mixed  every mesh of Cockpit_Root, UI_* and the Player rig
 *       (controller models) has `fog: false` or a fog amount of 0
 *       (src/render/fog.js getFogAmount, uFogAmount): the world fade and the calm
 *       glass are mixed in the fog code (ART_BIBLE B.2, UI-08, UI-20)
 *
 * Preview (`preview=1`, Scenes 2-5; T-006 Wave 3C):
 *   label-strip  also sampled while world2 / world3 / world4 is shown: the
 *       magnification, scale and thinning equal stripContent() of the
 *       scene's own magnification and the world's Nlabel(); the TIME value
 *       equals the one the simulation's clock says is true now
 *       (labels.clockKey: ageLapse / dial running -> the age clock from the
 *       sim's monthsPerSecond; realSpeed -> real; shortened -> shortened;
 *       slowMotion / slowMotionWaitsCut -> slow motion at the SIM's K;
 *       modelAnimation -> model; replay -> the sim's replayFactorLabel;
 *       the clock dial shown -> sped; Scene 4 -> steps shortened); in
 *       Scene 5 the strip is hidden
 *   strip-fit  adds the value forms of Scenes 2-4 (age clock, replay, sped,
 *       shortened, model) and the magnification 100 of Scene 4
 *   slope-stage  (J.12 ruling 1) every scan point the lesson offers in S3-03
 *       / S3-04 (sampled while armed) and the tear's parts (crack ends, the
 *       cue ring) inside SLOPE_STAGE and >= 3 m from E (core slopeStageCheck)
 *   capture-on-patch  (F-101) src/sim auditCaptureOnPatch on the lesson's
 *       own Scene 3 sim, sampled every 30 frames while world3 is shown
 *   lesion-S2 / lesion-S3  src/sim auditLesion on the lesson's sims: the
 *       model audits, flow-angular-speed (with the station factor) and
 *       head-keepout on the Scene 2 / Scene 3 populations
 */
import * as THREE from 'three';

import { AGE_MARKS, AGE_RUN_SECONDS } from '../core/time-dials.js';
import { CRACK, DEPOSIT, depositSurface } from '../bio/deposit-shape.js';
import {
	MAGNIFICATION,
	STRIP_K_MAX_PLAIN,
	STRIP_K_MAX_STATION,
	STRIP_MAG_VALUES,
	STRIP_N_MAX,
	STRIP_N_MIN,
} from '../sim/params.js';
import { MAG_MARKS, ageClock, lapseValue, magValue, replayValue, scaleValue, stripContent, timeValue } from '../scenes/strip-values.js';
import { META, STRINGS, TEMPLATES, fill, groupDigits } from '../lesson/strings.js';
import { ZONES, angularRect, rectInZone, slopeStageCheck } from '../core/layout.js';
import { auditCaptureOnPatch, auditLesion } from '../sim/audits-lesion.js';
import { auditFlowAngularSpeed, auditHeadKeepout } from '../sim/audits.js';
import { isWorldFadeRunning, veilAmount } from '../core/fade.js';
import { getFogAmount } from '../render/fog.js';
import { getSessionState } from '../core/session-state.js';
import { measureLine } from '../ui/text.js';
import { startAuditU01 } from './audit-u01.js';

const DEG = Math.PI / 180;
const E = new THREE.Vector3(0, 1.2, 0);
const BAR_IDS = ['menu', 'calm', 'skip'];
const S_MAX_BYTES = 2 * 1024 * 1024;
const STREAK_FRAMES = 10;
const STRIP_EVERY = 20;
const LINE_MIN_DEG = 0.15;
const DASH_MIN_DEG = 0.5;
/** C.2a: 90 % of the value block (normal / tight) and of the note block. */
const ROW1_MM = 608.4;
const ROW1_TIGHT_MM = 638.0;
const ROW2_MM = 824.5;
const LIST_MAX = 12;

function isEffectivelyVisible(obj) {
	for (let o = obj; o; o = o.parent) if (!o.visible) return false;
	return true;
}

function isUnder(obj, ancestor) {
	for (let o = obj; o; o = o.parent) if (o === ancestor) return true;
	return false;
}

const r1 = (n) => Math.round(n * 10) / 10;
const r3 = (n) => Math.round(n * 1000) / 1000;

/**
 * @param {object} globals  src/index.js globals (lesson, scene, ...)
 * @param {Array<Function>} frameHooks
 */
export function startAuditRun(globals, frameHooks) {
	const { lesson, scene, player, camera } = globals;
	const { stage, engine, world1 } = lesson;
	const interactions = stage.interactions;
	let frame = 0;

	// ── texture-uploads: wrap the needsUpdate setter ────────────────────
	const bumped = [];
	const proto = THREE.Texture.prototype;
	const desc = Object.getOwnPropertyDescriptor(proto, 'needsUpdate');
	if (desc && desc.set && !proto.__qaWrapped) {
		Object.defineProperty(proto, 'needsUpdate', {
			configurable: true,
			get: desc.get,
			set(v) {
				if (v === true && window.__qaTextureWatch) window.__qaTextureWatch(this);
				desc.set.call(this, v);
			},
		});
		proto.__qaWrapped = true;
	}
	window.__qaTextureWatch = (tex) => bumped.push(tex);
	const tex = {
		frames: 0,
		framesWithUploads: 0,
		uploads: 0,
		maxPerFrame: 0,
		over1: [],
		overBytes: [],
		inFadeStart: [],
		streaks: [],
		byTexture: new Map(),
	};
	const streakOf = new Map(); // texture -> consecutive frames
	let fadeWas = false;

	function texName(t) {
		if (t.name) return t.name;
		let name = null;
		scene.traverse((o) => {
			if (name || !o.isMesh) return;
			const ms = Array.isArray(o.material) ? o.material : [o.material];
			if (ms.some((m) => m && (m.map === t || m.alphaMap === t))) name = o.name || o.type;
		});
		t.name = name ? `${name}.map` : `texture#${t.id}`;
		return t.name;
	}
	function bytesOf(t) {
		const img = t.image;
		if (!img || !img.width) return 0;
		return img.width * img.height * 4;
	}

	function sampleTextures(ctx) {
		tex.frames++;
		const fadeNow = isWorldFadeRunning();
		const fadeStart = fadeNow && !fadeWas;
		fadeWas = fadeNow;
		const unique = new Set(bumped);
		bumped.length = 0;
		if (unique.size) {
			tex.framesWithUploads++;
			tex.uploads += unique.size;
			tex.maxPerFrame = Math.max(tex.maxPerFrame, unique.size);
			const names = [...unique].map(texName);
			for (const n of names) tex.byTexture.set(n, (tex.byTexture.get(n) || 0) + 1);
			if (unique.size > 1 && tex.over1.length < LIST_MAX) tex.over1.push({ frame, step: ctx.step, textures: names });
			if (fadeStart && tex.inFadeStart.length < LIST_MAX) tex.inFadeStart.push({ frame, step: ctx.step, textures: names });
			if (ctx.cellsVisible)
				for (const t of unique) {
					const b = bytesOf(t);
					if (b > S_MAX_BYTES && tex.overBytes.length < LIST_MAX) tex.overBytes.push({ frame, step: ctx.step, texture: texName(t), mib: r3(b / 1048576) });
				}
		}
		for (const t of [...streakOf.keys()]) if (!unique.has(t)) streakOf.delete(t);
		for (const t of unique) {
			const n = (streakOf.get(t) || 0) + 1;
			streakOf.set(t, n);
			if (n === STREAK_FRAMES && tex.streaks.length < LIST_MAX) tex.streaks.push({ frame, step: ctx.step, texture: texName(t) });
		}
	}

	// ── line-width: wrap canvas strokes ─────────────────────────────────
	const strokes = new Map(); // canvas -> { minPx, minDashPx, where }
	const C2D = window.CanvasRenderingContext2D && window.CanvasRenderingContext2D.prototype;
	function noteStroke(ctx2d) {
		const t = ctx2d.getTransform();
		const scale = Math.sqrt(t.a * t.a + t.b * t.b);
		const px = ctx2d.lineWidth * scale;
		const dash = ctx2d.getLineDash();
		let s = strokes.get(ctx2d.canvas);
		if (!s) {
			s = { minPx: Infinity, minDashPx: Infinity, where: null, dashWhere: null };
			strokes.set(ctx2d.canvas, s);
		}
		if (px < s.minPx) {
			s.minPx = px;
			const stack = (new Error().stack || '').split('\n').slice(3, 5).map((l) => l.replace(/^.*\/src\//, 'src/').replace(/\)$/, '').trim());
			s.where = stack.join(' < ');
		}
		for (const d of dash) {
			if (d * scale < s.minDashPx) {
				s.minDashPx = d * scale;
				s.dashWhere = (new Error().stack || '').split('\n').slice(3, 4).map((l) => l.replace(/^.*\/src\//, 'src/').trim()).join('');
			}
		}
	}
	if (C2D && !C2D.__qaWrapped) {
		const stroke = C2D.stroke;
		const strokeRect = C2D.strokeRect;
		C2D.stroke = function qaStroke(...args) {
			if (window.__qaStrokeWatch) window.__qaStrokeWatch(this);
			return stroke.apply(this, args);
		};
		C2D.strokeRect = function qaStrokeRect(...args) {
			if (window.__qaStrokeWatch) window.__qaStrokeWatch(this);
			return strokeRect.apply(this, args);
		};
		C2D.__qaWrapped = true;
	}
	window.__qaStrokeWatch = noteStroke;

	// ── controls-always-present ─────────────────────────────────────────
	const controls = { frames: 0, fullFadeFrames: 0, missing: [], pages: 0, outOfZone: [], covered: [] };
	function barTargets() {
		return BAR_IDS.map((id) => interactions.targets.find((t) => t.id === id) || null);
	}
	function sampleControls(ctx) {
		if (veilAmount() >= 1) {
			controls.fullFadeFrames++;
			return;
		}
		controls.frames++;
		const ts = barTargets();
		for (let i = 0; i < BAR_IDS.length; i++) {
			const t = ts[i];
			const why = !t ? 'not registered' : !isEffectivelyVisible(t.mesh) ? 'not visible' : !t.mesh.isMesh || t.mesh.raycast !== THREE.Mesh.prototype.raycast ? 'not raycastable' : null;
			if (why && controls.missing.length < LIST_MAX) controls.missing.push({ frame, step: ctx.step, mode: ctx.mode, target: BAR_IDS[i], why });
		}
	}
	const ray = new THREE.Raycaster();
	const origin = new THREE.Vector3();
	const dir = new THREE.Vector3();
	const centre = new THREE.Vector3();
	function blockers() {
		const list = [];
		scene.traverse((o) => {
			if (!o.isMesh || !isEffectivelyVisible(o)) return;
			if (player && isUnder(o, player)) return;
			const m = o.material;
			if (m && (m.visible === false || (m.transparent && m.opacity === 0))) return;
			list.push(o);
		});
		return list;
	}
	function checkControlsOnPage(ctx) {
		controls.pages++;
		const ts = barTargets();
		const hands = ['left', 'right'].map((h) => new THREE.Vector3(h === 'left' ? -0.2 : 0.2, 1.0, -0.3));
		const list = blockers();
		for (let i = 0; i < BAR_IDS.length; i++) {
			const t = ts[i];
			if (!t) continue;
			const r = angularRect(t.mesh, t.rect);
			if (!rectInZone(r, ZONES.C) && controls.outOfZone.length < LIST_MAX)
				controls.outOfZone.push({ step: ctx.step, target: BAR_IDS[i], yaw: r.yaw.map(r1), elev: r.elev.map(r1) });
			t.mesh.localToWorld(centre.set(t.rect.x, t.rect.y, 0));
			const origins = [
				['camera', camera.getWorldPosition(new THREE.Vector3())],
				...hands.map((h, k) => [k ? 'right' : 'left', player.localToWorld(h.clone())]),
			];
			for (const [who, o] of origins) {
				origin.copy(o);
				dir.copy(centre).sub(origin);
				const far = dir.length();
				ray.set(origin, dir.normalize());
				ray.far = far + 0.01;
				const hits = ray.intersectObjects(list, false);
				const first = hits.find((h) => h.object !== t.mesh && h.distance < far - 0.005);
				if (first && controls.covered.length < LIST_MAX)
					controls.covered.push({ step: ctx.step, mode: ctx.mode, target: BAR_IDS[i], from: who, by: first.object.name || first.object.type });
			}
		}
	}

	// ── monitor ─────────────────────────────────────────────────────────
	const monitor = stage.monitor;
	const mon = { frames: 0, mismatch: [], liveInCalm: [], hidden: [], moved: [], isTarget: false, live: 0, paused: 0, from: null };
	let monMatrix = null;
	let monitorStarted = false;
	function sampleMonitor(ctx) {
		if (!monitorStarted) {
			if (ctx.step === 'S0-04' || (ctx.step !== '-' && ctx.step > 'S0-04')) {
				monitorStarted = true;
				mon.from = { frame, step: ctx.step };
			} else return;
		}
		if (veilAmount() >= 1) return;
		// Scene 0 shows the monitor from S0-04 on; after "start this scene
		// again" the scene is back before it (S0-01 to S0-03).
		if (ctx.step < 'S0-04') return;
		mon.frames++;
		const s = getSessionState();
		if (!isEffectivelyVisible(monitor.group)) {
			if (mon.hidden.length < LIST_MAX) mon.hidden.push({ frame, step: ctx.step, mode: s.mode });
			return;
		}
		const st = monitor.status();
		const want = s.monitorLive ? 'LIVE' : 'PAUSED';
		if (st.drawing === 'LIVE') mon.live++;
		else mon.paused++;
		if (st.drawing !== want && mon.mismatch.length < LIST_MAX) mon.mismatch.push({ frame, step: ctx.step, mode: s.mode, drawing: st.drawing, monitorLive: s.monitorLive });
		if (s.calm && s.monitorLive && mon.liveInCalm.length < LIST_MAX) mon.liveInCalm.push({ frame, step: ctx.step, mode: s.mode });
		monitor.group.updateWorldMatrix(true, false);
		if (!monMatrix) monMatrix = monitor.group.matrixWorld.clone();
		else if (!monMatrix.equals(monitor.group.matrixWorld)) {
			if (mon.moved.length < LIST_MAX) mon.moved.push({ frame, step: ctx.step });
			monMatrix.copy(monitor.group.matrixWorld);
		}
	}
	function monitorIsTarget() {
		return interactions.targets.some((t) => t.mesh && isUnder(t.mesh, monitor.group));
	}

	// ── label-strip ─────────────────────────────────────────────────────
	const strip = { samples: 0, notVisible: [], mismatch: [], notesS101: new Set(), notes: {} };
	let stripPending = null;
	function sampleStrip(ctx) {
		if (frame % STRIP_EVERY) return;
		if (pv && !world1.root.visible) return samplePreviewStrip(ctx);
		if (!world1.root.visible || ctx.mode !== 'running' || isWorldFadeRunning()) {
			stripPending = null;
			return;
		}
		strip.samples++;
		if (!isEffectivelyVisible(stage.strip.mesh)) {
			if (strip.notVisible.length < LIST_MAX) strip.notVisible.push({ frame, step: ctx.step });
			return;
		}
		const rep = stage.strip.report();
		const row1 = (rep.fit || []).find((f) => f.id === 'row1');
		const note = (rep.fit || []).find((f) => f.id === 'note');
		const shown = row1 ? row1.text.split(' | ') : [];
		const K = world1.flow.clock.state.targetK;
		const want = stripContent({ mag: MAGNIFICATION, time: world1.timeMode, K, N: world1.labels.Nlabel, note: '' }).values;
		const diff = want.filter((v, i) => v !== shown[i]);
		const noteText = note ? note.text : '';
		if (ctx.step === 'S1-01') strip.notesS101.add(noteText);
		strip.notes[ctx.step] = strip.notes[ctx.step] || new Set();
		strip.notes[ctx.step].add(noteText);
		if (diff.length) {
			const rec = { frame, step: ctx.step, shown, want, timeMode: world1.timeMode, K };
			if (stripPending && strip.mismatch.length < LIST_MAX) strip.mismatch.push(rec);
			stripPending = rec;
		} else stripPending = null;
	}

	// ── preview (Scenes 2-5) ────────────────────────────────────────────
	const pv = lesson.preview || null;
	// Update 01 (`preview=1&u01=1`): the model room's assertions (src/dev/audit-u01.js).
	const u01 = lesson.u01room ? startAuditU01(globals, { stage, engine }) : null;
	const pstrip = { samples: { 2: 0, 3: 0, 4: 0, 5: 0 }, mismatch: [], timeMismatch: [], visibleInS5: [], notVisible: [], keys: {}, skipped: {}, calls: 0 };
	let pstripPending = null;
	function previewCellsVisible() {
		if (!pv) return false;
		return (pv.world2.root.visible && pv.world2.s2.meshes.some((m) => m.visible)) || (pv.world3.root.visible && pv.world3.s3.meshes.some((m) => m.visible));
	}
	function simTime(sceneNo) {
		// The time value the simulation's clock says is true now.
		if (sceneNo === 2) {
			const s2 = pv.world2.s2;
			const dial = pv.devices2.ageDial.dial;
			const key = dial.running ? 'ageLapse' : s2.labels.clockKey;
			const K = s2.labels.K;
			if (key === 'ageLapse') return { key, value: fill('STRIP.fld.time.4', { MO: groupDigits(Math.round(s2.labels.monthsPerSecond)) })[0], K };
			if (key === 'realSpeed') return { key, value: timeValue('real', K), K };
			if (key === 'shortened') return { key, value: timeValue('shortened', K), K };
			if (key === 'slowMotion') return { key, value: timeValue('slow', K), K };
			return { key, value: null, K };
		}
		if (sceneNo === 3) {
			const s3 = pv.world3.s3;
			const K = s3.labels.K;
			if (pv.devices3.clockDial.group.visible) return { key: 'clockDial', value: timeValue('sped', K), K };
			const key = s3.labels.clockKey;
			if (key === 'slowMotion' || key === 'slowMotionWaitsCut') return { key, value: timeValue('slow', K), K };
			if (key === 'modelAnimation') return { key, value: timeValue('model', K), K };
			if (key === 'replay') return { key, value: replayValue(s3.labels.replayFactorLabel), K };
			return { key, value: null, K };
		}
		return { key: 'stepsShortened', value: timeValue('shortened', 0), K: 0 };
	}
	function samplePreviewStrip(ctx) {
		pstrip.calls++;
		const cur = engine.current;
		const sceneNo = cur ? cur.scene : null;
		const why = ctx.mode !== 'running' ? `mode ${ctx.mode}` : isWorldFadeRunning() ? 'fade' : veilAmount() > 0.001 ? 'veil' : null;
		if (why) {
			pstrip.skipped[`${sceneNo} ${why}`] = (pstrip.skipped[`${sceneNo} ${why}`] || 0) + 1;
			pstripPending = null;
			return;
		}
		// Update 01: while the model room is shown, its strip states the room's exhibit (UI-121: the
		// cutaway 40x, the hearts 3x at real speed, the lens): checked by u01-label-strip
		// (src/dev/audit-u01.js), not against the T-006 world values (Scene 4 at 100x, Scene 5 hidden).
		if (lesson.u01room && isEffectivelyVisible(lesson.u01room.root)) {
			pstrip.skipped[`${sceneNo} room (u01-label-strip)`] = (pstrip.skipped[`${sceneNo} room (u01-label-strip)`] || 0) + 1;
			pstripPending = null;
			return;
		}
		const shownStrip = isEffectivelyVisible(stage.strip.mesh);
		if (sceneNo === 5) {
			pstrip.samples[5]++;
			if (shownStrip && pstrip.visibleInS5.length < LIST_MAX) pstrip.visibleInS5.push({ frame, step: ctx.step, text: ((stage.strip.report().fit || []).find((f) => f.id === 'row1') || {}).text });
			return;
		}
		const w = sceneNo === 2 ? pv.world2 : sceneNo === 3 ? pv.world3 : sceneNo === 4 ? pv.world4 : null;
		if (!w || !w.root.visible) {
			pstrip.skipped[`${sceneNo} world hidden`] = (pstrip.skipped[`${sceneNo} world hidden`] || 0) + 1;
			return;
		}
		pstrip.samples[sceneNo]++;
		if (!shownStrip) {
			if (pstrip.notVisible.length < LIST_MAX) pstrip.notVisible.push({ frame, step: ctx.step });
			return;
		}
		const rep = stage.strip.report();
		const row1 = (rep.fit || []).find((f) => f.id === 'row1');
		const shown = row1 ? row1.text.split(' | ') : [];
		const sim = simTime(sceneNo);
		const want =
			sceneNo === 4
				? stripContent({ mag: 100, time: 'shortened', scene4: true }).values
				: stripContent({ mag: 20000, time: 'slow', K: sim.K, N: w.Nlabel(), lapse: ageClock(AGE_RUN_SECONDS.map((seconds, i) => ({ years: AGE_MARKS[i + 1] - AGE_MARKS[i], seconds }))), R: 1 }).values;
		const keyRec = `${ctx.step} ${sim.key}`;
		pstrip.keys[keyRec] = (pstrip.keys[keyRec] || 0) + 1;
		const diff = [0, 1, 3].filter((i) => want[i] !== shown[i]);
		const timeDiff = sim.value !== null && sim.value !== shown[2];
		const rec = { frame, step: ctx.step, simKey: sim.key, shown, want: [want[0], want[1], sim.value, want[3]] };
		if (diff.length || timeDiff) {
			if (pstripPending) {
				if (diff.length && pstrip.mismatch.length < LIST_MAX) pstrip.mismatch.push(rec);
				else if (timeDiff && pstrip.timeMismatch.length < 40) {
					const last = pstrip.timeMismatch[pstrip.timeMismatch.length - 1];
					if (!last || last.step !== rec.step || last.simKey !== rec.simKey || last.shown[2] !== rec.shown[2]) pstrip.timeMismatch.push({ ...rec, n: 1 });
					else last.n++;
				}
			}
			pstripPending = rec;
		} else pstripPending = null;
	}
	// slope stage and capture-on-patch: sampled while Scene 3 runs.
	const slope = { targets: new Map(), checked: 0, played: false };
	const capture = { samples: 0, fails: [], last: null };
	// tap-tab (J.12 ruling 2): while shown, in zone ST on the control side, >= 3 x 3 degrees.
	const tab = { frames: 0, steps: new Set(), out: [], small: [] };
	function sampleTapTab(ctx) {
		const t = stage.tapTab;
		if (!t || !t.visible || !isEffectivelyVisible(t.mesh) || frame % 10) return;
		tab.frames++;
		tab.steps.add(ctx.step);
		const r = angularRect(t.mesh, t.rect);
		const side = stage.controlSide === -1 || stage.controlSide === 'left' ? -1 : 1;
		if (!rectInZone(r, ZONES.ST, side) && tab.out.length < LIST_MAX) tab.out.push({ step: ctx.step, yaw: r.yaw.map(r1), elev: r.elev.map(r1) });
		if ((r.yaw[1] - r.yaw[0] < 3 - 1e-3 || r.elev[1] - r.elev[0] < 3 - 1e-3) && tab.small.length < LIST_MAX) tab.small.push({ step: ctx.step, w: r1(r.yaw[1] - r.yaw[0]), h: r1(r.elev[1] - r.elev[0]) });
	}
	function samplePreview(ctx) {
		sampleTapTab(ctx);
		const w3 = pv.world3;
		if (!w3.root.visible) return;
		if (w3.scan.kind && frame % 2 === 0) {
			for (const p of w3.scanPoints()) {
				const id = `${p.kind}-${p.index}`;
				if (!slope.targets.has(id)) slope.targets.set(id, { id, point: p.pos.clone(), step: ctx.step });
			}
		}
		if (frame % 30 === 0) {
			const r = auditCaptureOnPatch(w3.s3);
			capture.samples++;
			capture.last = r;
			if (!r.pass && capture.fails.length < LIST_MAX) capture.fails.push({ frame, step: ctx.step, anchors: r.anchors.filter((a) => !a.inOpening || !a.inSite), live: (r.live || []).filter((l) => l.offsetM > 0.001) });
		}
	}
	function slopeParts() {
		const P = [0, 0, 0];
		const N = [0, 0, 0];
		const at = (x, a, off = 0) => {
			depositSurface(x, a, P, N);
			return new THREE.Vector3(P[0] + N[0] * off, P[1] + N[1] * off, P[2] + N[2] * off);
		};
		const parts = [
			{ id: 'crack-low', point: at(CRACK.x, CRACK.a0) },
			{ id: 'crack-high', point: at(CRACK.x, CRACK.a1) },
			{ id: 'tear', point: at(CRACK.x, DEPOSIT.tear.a) },
		];
		const ring = scene.getObjectByName('Artery_TearCue');
		if (ring) {
			ring.updateWorldMatrix(true, false);
			const g = ring.geometry;
			if (!g.boundingSphere) g.computeBoundingSphere();
			const c = ring.getWorldPosition(new THREE.Vector3());
			const eye = new THREE.Vector3(0, 1.2, 0);
			const dir = c.clone().sub(eye).normalize();
			const up = new THREE.Vector3(0, 1, 0).addScaledVector(dir, -dir.y).normalize();
			const right = new THREE.Vector3().crossVectors(dir, up).normalize();
			const r = 0.42;
			parts.push(
				{ id: 'cue-ring-low', point: c.clone().addScaledVector(up, -r) },
				{ id: 'cue-ring-high', point: c.clone().addScaledVector(up, r) },
				{ id: 'cue-ring-left', point: c.clone().addScaledVector(right, -r) },
				{ id: 'cue-ring-right', point: c.clone().addScaledVector(right, r) },
			);
		}
		return parts;
	}

	// ── text-fits ───────────────────────────────────────────────────────
	const fits = { redraws: 0, lines: 0, over: [], parts: [], marks: [], wideButtons: [] };
	const lastDraws = new Map();
	const exact = new Map();
	for (const [k, v] of Object.entries(STRINGS)) if (/\./.test(k)) exact.set(v, k.replace(/\/\d+$/, ''));
	function handles() {
		const list = Object.entries(stage.handles).map(([k, h]) => [k, h]);
		list.push(['calm', stage.calmPanel], ['menu', stage.menuPanel], ['strip', stage.strip]);
		return list;
	}
	function partsProblems(kind, c) {
		const p = [];
		const n = (a) => (Array.isArray(a) ? a.length : 0);
		const buttons = c.buttons || [];
		if (n(buttons) > 2) p.push(`${n(buttons)} buttons`);
		if (n(buttons) === 2) {
			const chars = buttons.reduce((s, b) => s + (b.label || '').length, 0);
			if (chars > 22) p.push(`button pair ${chars} characters (> 22)`);
		}
		if (n(buttons) === 1 && (buttons[0].label || '').length > 24) p.push('single button > 24 characters');
		if (kind === 'caption') {
			if (c.value && n(c.lines) > 1) p.push(`value caption with ${n(c.lines)} BODY lines (1)`);
			if (!c.value && n(c.lines) > 2) p.push(`caption with ${n(c.lines)} lines (2)`);
		} else if (kind === 'full' || kind === 'system') {
			const titles = n(c.title);
			const max = kind === 'system' ? 4 : titles === 2 ? 2 : 3;
			if (n(c.body) > max) p.push(`${kind} with ${n(c.body)} BODY lines (${max})`);
			if (titles > 2) p.push(`${titles} title lines`);
		} else if (kind === 'question') {
			if (n(c.lines) > 2) p.push(`question with ${n(c.lines)} lines (2)`);
			if (n(c.answers) > 3) p.push(`${n(c.answers)} answers (3)`);
		} else if (kind === 'cards') {
			const k = n(c.cards);
			if (k < 2 || k > 4) p.push(`${k} cards (2-4)`);
			if (n(c.lines) > 2) p.push(`${n(c.lines)} lines above the cards (2)`);
			let labelMax = 0;
			for (const card of c.cards || []) labelMax = Math.max(labelMax, n(card.label));
			if (labelMax > 3) p.push(`card label of ${labelMax} lines (3)`);
			const total = n(c.lines) + labelMax + (c.testLine ? 1 : 0);
			const limit = n(buttons) ? 3 : 5;
			if (total > limit) p.push(`${total} text lines with ${n(buttons) ? 'a' : 'no'} button row (${limit})`);
		} else if (kind === 'figure') {
			if (n(c.lines) > 2) p.push(`figure with ${n(c.lines)} lines (2)`);
		}
		return p;
	}
	function captionRowId(c) {
		const first = c.value || (c.lines && c.lines[0]);
		const id = first ? exact.get(first) : null;
		return id || null;
	}
	function sampleTexts(ctx) {
		const shown = stage.shown;
		for (const [kind, h] of handles()) {
			if (!h.mesh.visible) continue;
			const rep = h.report();
			if (lastDraws.get(kind) === rep.draws) continue;
			lastDraws.set(kind, rep.draws);
			fits.redraws++;
			for (const f of rep.fit || []) {
				fits.lines++;
				if (!f.fits && fits.over.length < 40) fits.over.push({ step: ctx.step, panel: kind, id: f.id, text: f.text, mm: f.mm, limitMm: f.limitMm });
			}
			if (shown && shown.kind === kind && ctx.mode === 'running') {
				for (const msg of partsProblems(kind, shown.content)) if (fits.parts.length < 40) fits.parts.push({ step: ctx.step, panel: kind, problem: msg });
				if (kind === 'caption') {
					const c = shown.content;
					const id = captionRowId(c);
					const want = id && META[id] ? META[id].btn || 'none' : null;
					const have = c.mark || 'none';
					if (want !== null && want !== have && fits.marks.length < 40) fits.marks.push({ step: ctx.step, row: id, script: want, built: have });
					const p = h.panel;
					for (const b of p.buttons || []) {
						const deg = b.w / p.degPx(1);
						if (deg > 8.05 && fits.wideButtons.length < 40) fits.wideButtons.push({ step: ctx.step, row: id, button: b.id, deg: r1(deg) });
					}
				}
			}
		}
	}
	/** Rows the run seldom shows: hints, wrong-answer lines, the armed skip. */
	function staticCaptionLines() {
		const cap = stage.handles.caption.panel;
		const body = cap.font('BODY');
		const D = cap.degPx(1);
		const full = cap.canvasW - 2 * D;
		const short = full - D * 9;
		// A hint or feedback line replaces line 3 of the caption it belongs
		// to; which caption that is the table does not say, so the row is
		// measured against the full block (a FAIL) and, when it is longer
		// than the 33 characters beside a button, listed for the captions
		// marked next / tap of its step (a NOTE, not a FAIL).
		const markedSteps = new Set();
		for (const [id, m] of Object.entries(META)) if (m.kind === 'cap' && (m.btn === 'next' || m.btn === 'tap')) markedSteps.add(id.split('.')[0]);
		const out = { measured: 0, over: [], besideButton: [] };
		for (const [key, value] of Object.entries(STRINGS)) {
			const id = key.replace(/\/\d+$/, '');
			const m = META[id];
			if (!m || !['h1', 'h2', 'h3', 'fbw'].includes(m.kind)) continue;
			const step = id.split('.')[0];
			const w = measureLine(cap.ctx, value, body);
			out.measured++;
			const mm = r1((w / cap.pxPerMetre) * 1000);
			if (w > full * 0.9) out.over.push({ row: key, chars: value.length, mm, limitMm: r1(((full * 0.9) / cap.pxPerMetre) * 1000) });
			else if (markedSteps.has(step) && w > short * 0.9) out.besideButton.push({ row: key, chars: value.length, mm, limitMm: r1(((short * 0.9) / cap.pxPerMetre) * 1000) });
		}
		return out;
	}

	// ── per frame ───────────────────────────────────────────────────────
	let lastKey = '';
	const contentIds = new WeakMap();
	let contentSeq = 0;
	frameHooks.push(() => {
		frame++;
		const cur = engine.current;
		const s = getSessionState();
		const ctx = {
			step: cur ? cur.step : lesson.ended ? 'END' : '-',
			mode: s.mode,
			cellsVisible: (world1.root.visible && world1.flow.meshes.some((m) => m.visible)) || previewCellsVisible(),
		};
		sampleTextures(ctx);
		if (!lesson.started) return;
		sampleControls(ctx);
		sampleMonitor(ctx);
		sampleStrip(ctx);
		if (pv) samplePreview(ctx);
		sampleTexts(ctx);
		if (u01) u01.sample(ctx);
		const shown = stage.shown;
		// A new content object is a new view of the page (e.g. the S1-07
		// hold shows the density caption without a new page).
		if (shown && shown.content && !contentIds.has(shown.content)) contentIds.set(shown.content, ++contentSeq);
		const key = `${ctx.step}|${cur ? cur.record.pages : 0}|${shown ? shown.kind : '-'}|${shown && shown.content ? contentIds.get(shown.content) : 0}|${s.mode}|${world1.shell && world1.shell.group.visible ? 'shell' : ''}`;
		if (key !== lastKey && !isWorldFadeRunning() && veilAmount() === 0) {
			lastKey = key;
			checkControlsOnPage(ctx);
		}
	});

	// ── at the end ──────────────────────────────────────────────────────
	function lineWidths() {
		const out = { canvases: 0, thin: [], dashes: [], geometry: [], notMeasured: [] };
		const seen = new Set();
		scene.traverse((o) => {
			if (!o.isMesh) return;
			const ms = Array.isArray(o.material) ? o.material : [o.material];
			const map = ms.map((m) => m && m.map).find((m) => m && m.image && m.image.getContext);
			if (!map) return;
			const canvas = map.image;
			const isUi = /^(UI_|Cockpit_)/.test(o.name);
			const s = strokes.get(canvas);
			if (!s) {
				if (isUi && !seen.has(canvas)) out.notMeasured.push(o.name);
				seen.add(canvas);
				return;
			}
			if (seen.has(canvas)) return;
			seen.add(canvas);
			out.canvases++;
			const g = o.geometry;
			if (!g.boundingBox) g.computeBoundingBox();
			const ws = new THREE.Vector3();
			o.getWorldScale(ws);
			const widthM = (g.boundingBox.max.x - g.boundingBox.min.x) * ws.x;
			const c = new THREE.Vector3();
			o.getWorldPosition(c);
			const d = c.distanceTo(E);
			const pxPerDeg = (canvas.width / widthM) * d * DEG;
			const deg = s.minPx / pxPerDeg;
			if (deg < LINE_MIN_DEG) out.thin.push({ mesh: o.name, deg: r3(deg), px: r1(s.minPx), where: s.where });
			if (Number.isFinite(s.minDashPx)) {
				const dd = s.minDashPx / pxPerDeg;
				if (dd < DASH_MIN_DEG) out.dashes.push({ mesh: o.name, deg: r3(dd), where: s.dashWhere });
			}
		});
		// Geometry lines: right-triangle legs of the monitor's bars and needle,
		// the panels' outline frames and the bar plates' outlines.
		const roots = [monitor.group, stage.magDial.group, ...handles().map(([, h]) => h.mesh), stage.bar.group];
		const a = new THREE.Vector3();
		const b = new THREE.Vector3();
		const cc = new THREE.Vector3();
		for (const root of roots) {
			root.updateWorldMatrix(true, true);
			root.traverse((o) => {
				if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
				if (!/Needle|Marks|PauseMark|NoReading|Outline|outline|Hint|Pointer/i.test(`${o.name} ${o.material && o.material.name}`) && o.geometry.type !== 'ShapeGeometry') return;
				const pos = o.geometry.attributes.position;
				const idx = o.geometry.index;
				const tri = idx ? idx.count / 3 : pos.count / 3;
				let min = Infinity;
				for (let t = 0; t < tri; t++) {
					const i0 = idx ? idx.getX(3 * t) : 3 * t;
					const i1 = idx ? idx.getX(3 * t + 1) : 3 * t + 1;
					const i2 = idx ? idx.getX(3 * t + 2) : 3 * t + 2;
					a.fromBufferAttribute(pos, i0).applyMatrix4(o.matrixWorld);
					b.fromBufferAttribute(pos, i1).applyMatrix4(o.matrixWorld);
					cc.fromBufferAttribute(pos, i2).applyMatrix4(o.matrixWorld);
					const pts = [a, b, cc];
					for (let k = 0; k < 3; k++) {
						const p = pts[k];
						const q = pts[(k + 1) % 3];
						const r = pts[(k + 2) % 3];
						const u = q.clone().sub(p);
						const v = r.clone().sub(p);
						const lu = u.length();
						const lv = v.length();
						if (lu < 1e-7 || lv < 1e-7) continue;
						if (Math.abs(u.dot(v) / (lu * lv)) > 0.01) continue; // not a right angle
						const leg = Math.min(lu, lv);
						const d = p.distanceTo(E);
						const deg = (2 * Math.atan(leg / (2 * d))) / DEG;
						if (deg < min) min = deg;
					}
				}
				if (Number.isFinite(min)) out.geometry.push({ mesh: o.name || o.type, minDeg: r3(min), pass: min >= LINE_MIN_DEG - 1e-3 });
			});
		}
		return out;
	}

	function stripFit() {
		const st = stage.strip;
		// The scale value belongs to its magnification (strip-values.js); the
		// strip rows of SCRIPT give every scale form, each measured with the
		// widest magnification the build shows (the magnification field is
		// read from the same mark, so a wider pair cannot occur).
		const pairs = MAG_MARKS.map((m) => [fill('STRIP.fld.mag', { MAG: groupDigits(m, { plain4: true }) })[0], scaleValue(m)]);
		const Ks = [1, 10, 100, 1000, 3000, 5000, STRIP_K_MAX_PLAIN, 14150, STRIP_K_MAX_STATION];
		const times = [STRINGS['STRIP.fld.time.1'], STRINGS['STRIP.fld.time.2'], ...Ks.map((K) => fill('STRIP.fld.time.3', { F: groupDigits(K) })[0])];

		const Ns = [0, STRIP_N_MIN, 999, 1000, STRIP_N_MAX];
		const thins = Ns.map((N) => (N ? fill('STRIP.fld.thin.1', { N: String(N) })[0] : STRINGS['STRIP.fld.thin.2']));
		// D-015: the strip's own row-1 limits per layout (normal / tight /
		// tightest); the fixed constants are the fallback for a strip that
		// does not report them.
		const lim = st.row1Limits || {};
		const normalLimit = lim.normal || ROW1_MM;
		const tightLimit = lim.tight || ROW1_TIGHT_MM;
		const tightestLimit = lim.tightest || tightLimit;
		const layoutOf = (mm) => (mm <= normalLimit ? 'normal' : mm <= tightLimit ? 'tight' : 'tightest');
		let worst = { mm: 0 };
		let combos = 0;
		const fails = [];
		const tight = [];
		const tightest = [];
		for (const [m, s] of pairs)
			for (const t of times)
				for (const n of thins) {
					combos++;
					const mm = st.measureRow1([m, s, t, n]);
					const layout = layoutOf(mm);
					if (mm > tightestLimit) fails.push({ values: [m, s, t, n], mm });
					else if (layout === 'tightest' && tightest.length < 6) tightest.push({ values: [m, s, t, n], mm });
					else if (layout === 'tight' && tight.length < 6) tight.push({ values: [m, s, t, n], mm });
					if (mm > worst.mm) worst = { values: [m, s, t, n], mm, layout };
				}
		// Scenes 2-4 (preview): their own row-1 forms at the values the
		// scenes can show - 20 000x with the age clock (the computed months
		// and the whole-year form), the replay factor, the muscle clock,
		// steps shortened, model animation and slow motion at the K of the
		// sims, each with the thinning of that scene (1/N of the Scene 2 / 3
		// populations, or the dash when no cells are drawn); 100x with steps
		// shortened and the Scene 4 dash.
		const preview = { combos: 0, worst: { mm: 0 }, fails: [], tight: [], tightest: [] };
		if (pv) {
			const lapse = ageClock(AGE_RUN_SECONDS.map((seconds, i) => ({ years: AGE_MARKS[i + 1] - AGE_MARKS[i], seconds })));
			const pTimes = [
				lapseValue(lapse),
				fill('STRIP.fld.time.9', { Y: String(Math.max(1, Math.round(lapse.MO / 12))) })[0],
				replayValue(pv.world3.s3.labels.replayFactorLabel),
				STRINGS['STRIP.fld.time.6'],
				STRINGS['STRIP.fld.time.7'],
				STRINGS['STRIP.fld.time.8'],
				STRINGS['STRIP.fld.time.2'],
				fill('STRIP.fld.time.3', { F: groupDigits(pv.world2.s2.labels.K) })[0],
				fill('STRIP.fld.time.3', { F: groupDigits(pv.world3.s3.labels.K) })[0],
			];
			const pThins = [STRINGS['STRIP.fld.thin.2'], fill('STRIP.fld.thin.1', { N: String(Math.round(pv.world2.s2.labels.Nlabel)) })[0], fill('STRIP.fld.thin.1', { N: String(Math.round(pv.world3.s3.labels.Nlabel)) })[0]];
			const rows = [];
			for (const t of pTimes) for (const n of pThins) rows.push([magValue(20000), scaleValue(20000), t, n]);
			rows.push([magValue(100), scaleValue(100), STRINGS['STRIP.fld.time.7'], STRINGS['STRIP.fld.thin.3']]);
			for (const v of rows) {
				preview.combos++;
				const mm = st.measureRow1(v);
				const layout = layoutOf(mm);
				if (mm > tightestLimit) preview.fails.push({ values: v, mm });
				else if (layout === 'tightest' && preview.tightest.length < 6) preview.tightest.push({ values: v, mm });
				else if (layout === 'tight' && preview.tight.length < 6) preview.tight.push({ values: v, mm });
				if (mm > preview.worst.mm) preview.worst = { values: v, mm, layout };
			}
		}
		// The four-digit N and the age / replay forms of Scenes 2-3 are not in
		// this slice; they are listed so the next scene adds them.
		const notInSlice = pv ? [`magnification ${STRIP_MAG_VALUES.filter((m) => !MAG_MARKS.includes(m)).join(', ')}`] : ['STRIP.fld.time.4', 'STRIP.fld.time.5', 'STRIP.fld.time.9', `magnification ${STRIP_MAG_VALUES.filter((m) => !MAG_MARKS.includes(m)).join(', ')}`];
		// Row 2: every note, and the note templates at their widest values.
		const notes = [];
		const ctx = st.panel.ctx;
		const font = st.panel.font('STRIP');
		for (const [k, v] of Object.entries(STRINGS)) if (/^NOTE\./.test(k)) notes.push([k, v]);
		for (const [k] of Object.entries(TEMPLATES)) {
			if (!/^NOTE\./.test(k)) continue;
			const vals = {};
			for (const ph of (META[k.replace(/\/\d+$/, '')] || {}).placeholders || []) vals[ph] = ph === 'N' ? String(STRIP_N_MAX) : groupDigits(STRIP_K_MAX_STATION);
			try {
				for (const l of fill(k.replace(/\/\d+$/, ''), vals)) notes.push([k, l]);
			} catch {
				notes.push([k, TEMPLATES[k]]);
			}
		}
		let noteWorst = { mm: 0 };
		const noteFails = [];
		for (const [k, v] of notes) {
			const mm = r1((measureLine(ctx, v, font) / st.panel.pxPerMetre) * 1000);
			if (mm > noteWorst.mm) noteWorst = { row: k, mm, chars: v.length };
			if (mm > ROW2_MM) noteFails.push({ row: k, mm });
		}
		return { combos, worst, fails, tight, tightest, limits: { normal: normalLimit, tight: tightLimit, tightest: tightestLimit }, notInSlice, noteWorst, noteFails, notes: notes.length, preview };
	}

	function finish() {
		window.__qaTextureWatch = null;
		window.__qaStrokeWatch = null;
		const list = [];
		// controls
		list.push({
			id: 'controls-always-present',
			pass: controls.frames > 0 && !controls.missing.length && !controls.outOfZone.length && !controls.covered.length,
			detail:
				`${controls.frames} frames (${controls.fullFadeFrames} in a full fade skipped), ${controls.pages} page checks` +
				(controls.missing.length ? `; missing: ${JSON.stringify(controls.missing.slice(0, 4))}` : '') +
				(controls.outOfZone.length ? `; outside zone C: ${JSON.stringify(controls.outOfZone.slice(0, 4))}` : '') +
				(controls.covered.length ? `; covered: ${JSON.stringify(controls.covered.slice(0, 6))}` : ''),
			data: controls,
		});
		// textures
		const byTexture = Object.fromEntries([...tex.byTexture.entries()].sort((x, y) => y[1] - x[1]).slice(0, 15));
		const texPass = tex.maxPerFrame <= 1 && !tex.overBytes.length && !tex.inFadeStart.length && !tex.streaks.length;
		list.push({
			id: 'texture-uploads',
			pass: texPass,
			detail:
				`${tex.frames} frames, ${tex.framesWithUploads} with uploads, ${tex.uploads} uploads, at most ${tex.maxPerFrame} in a frame` +
				(tex.over1.length ? `; >1 in a frame: ${JSON.stringify(tex.over1.slice(0, 4))}` : '') +
				(tex.overBytes.length ? `; > 2 MiB with cells visible: ${JSON.stringify(tex.overBytes.slice(0, 4))}` : '') +
				(tex.inFadeStart.length ? `; in a fade-start frame: ${JSON.stringify(tex.inFadeStart.slice(0, 4))}` : '') +
				(tex.streaks.length ? `; per-frame (>= ${STREAK_FRAMES} frames in a row): ${JSON.stringify(tex.streaks)}` : ''),
			data: { ...tex, byTexture, over1Count: tex.over1.length },
		});
		// monitor
		mon.isTarget = monitorIsTarget();
		list.push({
			id: 'monitor',
			pass: monitorStarted && mon.frames > 0 && !mon.mismatch.length && !mon.liveInCalm.length && !mon.hidden.length && !mon.moved.length && !mon.isTarget,
			detail:
				`${mon.frames} frames from ${mon.from ? mon.from.step : 'never'}: LIVE ${mon.live}, PAUSED ${mon.paused}` +
				(mon.mismatch.length ? `; drawing != monitorLive: ${JSON.stringify(mon.mismatch.slice(0, 4))}` : '') +
				(mon.liveInCalm.length ? `; monitorLive in a calm state: ${JSON.stringify(mon.liveInCalm.slice(0, 4))}` : '') +
				(mon.hidden.length ? `; hidden: ${JSON.stringify(mon.hidden.slice(0, 4))}` : '') +
				(mon.moved.length ? `; moved: ${JSON.stringify(mon.moved.slice(0, 4))}` : '') +
				(mon.isTarget ? '; a target lies under Cockpit_Monitor' : ''),
			data: mon,
		});
		// label strip
		const monitorNote = STRINGS['NOTE.note.25'];
		const s101 = [...strip.notesS101];
		const notesByStep = Object.fromEntries(Object.entries(strip.notes).map(([k, v]) => [k, [...v]]));
		list.push({
			id: 'label-strip',
			pass: strip.samples > 0 && !strip.notVisible.length && !strip.mismatch.length,
			detail:
				`${strip.samples} samples while the artery was shown` +
				(strip.notVisible.length ? `; strip not visible: ${JSON.stringify(strip.notVisible.slice(0, 4))}` : '') +
				(strip.mismatch.length ? `; values differ from the sim: ${JSON.stringify(strip.mismatch.slice(0, 3))}` : '; values equal the sim (magnification, time mode and K, 1/N)') +
				`; monitor note in S1-01: ${s101.includes(monitorNote) ? 'yes' : `NO (notes seen: ${JSON.stringify(s101)})`} (reported, not failed: UI-52 order (c) > (d), see the review)`,
			data: { ...strip, notesS101: s101, notes: notesByStep },
		});
		// text fits
		const statics = staticCaptionLines();
		list.push({
			id: 'text-fits',
			pass: fits.redraws > 0 && !fits.over.length && !fits.parts.length && !statics.over.length,
			detail:
				`${fits.redraws} panel redraws, ${fits.lines} lines measured; ${statics.measured} hint / feedback rows measured as caption lines` +
				(fits.over.length ? `; over 90 % of the block: ${JSON.stringify(fits.over.slice(0, 6))}` : '') +
				(fits.parts.length ? `; C.2a parts: ${JSON.stringify(fits.parts.slice(0, 6))}` : '') +
				(fits.wideButtons.length ? `; caption buttons wider than the 8 degrees C.2a budgets (reported; lines 2-3 are measured against 8): ${[...new Set(fits.wideButtons.map((b) => `${b.row || b.step} ${b.deg} deg`))].join(', ')}` : '') +
				(statics.over.length ? `; static rows over: ${JSON.stringify(statics.over.slice(0, 8))}` : '') +
				(statics.besideButton.length ? `; hint / feedback rows longer than the block beside a button, in steps with a marked caption (reported): ${statics.besideButton.map((x) => `${x.row} ${x.mm}/${x.limitMm} mm`).join(', ')}` : '') +
				(fits.marks.length ? `; caption marks differing from SCRIPT section 18 (reported): ${JSON.stringify(fits.marks.slice(0, 6))}` : ''),
			data: { ...fits, statics },
		});
		// line width
		const lw = lineWidths();
		const geoFails = lw.geometry.filter((g) => !g.pass);
		list.push({
			id: 'line-width',
			pass: !lw.thin.length && !lw.dashes.length && !geoFails.length,
			detail:
				`${lw.canvases} canvases with strokes, ${lw.geometry.length} outline / needle meshes` +
				(lw.thin.length ? `; strokes under ${LINE_MIN_DEG} degree: ${JSON.stringify(lw.thin.slice(0, 8))}` : '') +
				(lw.dashes.length ? `; dashes under ${DASH_MIN_DEG} degree: ${JSON.stringify(lw.dashes.slice(0, 4))}` : '') +
				(geoFails.length ? `; geometry under ${LINE_MIN_DEG} degree: ${JSON.stringify(geoFails.slice(0, 6))}` : '') +
				(lw.notMeasured.length ? `; canvases drawn before the audit started (not measured): ${lw.notMeasured.join(', ')}` : ''),
			data: lw,
		});
		// strip fit
		const sf = stripFit();
		list.push({
			id: 'strip-fit',
			pass: !sf.fails.length && !sf.noteFails.length && !sf.preview.fails.length,
			detail:
				`${sf.combos} row-1 combinations (each magnification with its own scale value; every declared time factor and N): widest ${r1(sf.worst.mm)} mm (${sf.worst.layout}; ${JSON.stringify(sf.worst.values)}); limits ${sf.limits.normal} / ${sf.limits.tight} / ${sf.limits.tightest} mm (normal / tight / tightest, the strip's own row1Limits, D-015)` +
				(sf.tight.length ? `; ${sf.tight.length} need the tight layout, e.g. ${JSON.stringify(sf.tight[0])}` : '') +
				(sf.tightest.length ? `; ${sf.tightest.length} need the tightest layout, e.g. ${JSON.stringify(sf.tightest[0])}` : '') +
				`; not in this slice: ${sf.notInSlice.join(', ')}` +
				`; widest of ${sf.notes} notes ${sf.noteWorst.mm} mm (${sf.noteWorst.row}), limit ${ROW2_MM}` +
				(sf.fails.length ? `; OVER: ${JSON.stringify(sf.fails.slice(0, 4))}` : '') +
				(sf.noteFails.length ? `; notes over: ${JSON.stringify(sf.noteFails)}` : '') +
				(sf.preview.combos ? `; Scenes 2-4: ${sf.preview.combos} combinations, widest ${r1(sf.preview.worst.mm)} mm (${JSON.stringify(sf.preview.worst.values)})` + (sf.preview.tight.length ? `, ${sf.preview.tight.length} need the tight layout (e.g. ${JSON.stringify(sf.preview.tight[0])})` : '') + (sf.preview.tightest.length ? `, ${sf.preview.tightest.length} need the tightest layout (${JSON.stringify(sf.preview.tightest)})` : '') + (sf.preview.fails.length ? `, OVER: ${JSON.stringify(sf.preview.fails.slice(0, 4))}` : '') : ''),
			data: sf,
		});
		// rest frame: ART_BIBLE B.2 "Cockpit and UI materials are not fogged
		// and not mixed" (the world fade and the calm glass live in the fog
		// code: a fogged cockpit fades away with the world, UI-08, UI-20).
		const mixed = [];
		let restMeshes = 0;
		const cockpitRoot = scene.getObjectByName('Cockpit_Root');
		// Update 01: the room's own text (UI_RoomLegend_*, the gauge digits)
		// is a fogged WORLD object by UI_RULES J.14 (2) / UI-122: it takes the
		// world fade and the calm glass with the room. Anything under the room
		// root is classified as world, and its UI_* meshes are asserted the
		// other way round (fogged, never fog-off).
		const roomRoot = lesson.u01room ? lesson.u01room.root : null;
		const roomUi = { n: 0, unfogged: [] };
		scene.traverse((o) => {
			if (!o.isMesh) return;
			// The veil is the full fade itself; Cockpit_Heart is Scene 0's
			// world (world0.js), which the dial's fades must take away.
			if (o.name === 'Veil_FullFade' || /^Cockpit_Heart/.test(o.name)) return;
			let heart = false;
			for (let x = o; x; x = x.parent) if (/^Cockpit_Heart$/.test(x.name)) heart = true;
			if (heart) return;
			if (roomRoot && isUnder(o, roomRoot) && !(cockpitRoot && isUnder(o, cockpitRoot))) {
				if (/^UI_/.test(o.name)) {
					roomUi.n++;
					const ms = Array.isArray(o.material) ? o.material : [o.material];
					if (!ms.some((m) => m && getFogAmount(m) > 0)) roomUi.unfogged.push(o.name);
				}
				return;
			}
			const rest = /^(Cockpit_|UI_)/.test(o.name) || (cockpitRoot && isUnder(o, cockpitRoot)) || (player && isUnder(o, player));
			if (!rest) return;
			restMeshes++;
			const ms = Array.isArray(o.material) ? o.material : [o.material];
			if (ms.some((m) => m && getFogAmount(m) > 0)) {
				const where = player && isUnder(o, player) ? 'Player' : cockpitRoot && isUnder(o, cockpitRoot) ? 'Cockpit_Root' : 'UI';
				mixed.push(`${o.name || o.type} (${where})`);
			}
		});
		list.push({
			id: 'rest-frame-not-mixed',
			pass: mixed.length === 0 && roomUi.unfogged.length === 0,
			detail:
				(mixed.length
					? `${mixed.length} of ${restMeshes} cockpit / UI / controller meshes have a fog amount above 0, so the world fade and the calm glass mix them away: ${[...new Set(mixed)].slice(0, 25).join(', ')}`
					: `${restMeshes} cockpit / UI / controller meshes, none fogged`) +
				(roomRoot ? `; room text under the room root (world, UI_RULES J.14 (2)): ${roomUi.n} UI_* meshes` + (roomUi.unfogged.length ? `, NOT fogged: ${roomUi.unfogged.join(', ')}` : ', all fogged') : ''),
		});
		// sim audits on the lesson's own population
		try {
			const keep = auditHeadKeepout(world1.pop, { samples: 300 });
			list.push({ id: 'head-keepout', pass: !!keep.pass, detail: JSON.stringify(keep).slice(0, 600), data: keep });
		} catch (err) {
			list.push({ id: 'head-keepout', pass: false, detail: `did not run: ${err.message}` });
		}
		try {
			const K = world1.flow.clock.state.targetK;
			const spd = auditFlowAngularSpeed(world1.pop, { K, seconds: 10, samples: 40 });
			const head = { ...spd };
			delete head.views;
			list.push({ id: 'flow-angular-speed', pass: !!spd.pass, detail: JSON.stringify(head).slice(0, 600), data: spd });
		} catch (err) {
			list.push({ id: 'flow-angular-speed', pass: false, detail: `did not run: ${err.message}` });
		}
		if (pv) previewAssertions(list);
		if (u01) u01.finish(list);
		return list;
	}

	function previewAssertions(list) {
		const ps = pstrip;
		const total = ps.samples[2] + ps.samples[3] + ps.samples[4];
		list.push({
			id: 'label-strip-S2-S5',
			pass: total > 0 && !ps.notVisible.length && !ps.mismatch.length && !ps.timeMismatch.length && !ps.visibleInS5.length,
			detail:
				`samples S2 ${ps.samples[2]}, S3 ${ps.samples[3]}, S4 ${ps.samples[4]}, S5 ${ps.samples[5]}` +
				(ps.notVisible.length ? `; strip not visible: ${JSON.stringify(ps.notVisible.slice(0, 4))}` : '') +
				(ps.mismatch.length ? `; magnification / scale / thinning differ: ${JSON.stringify(ps.mismatch.slice(0, 4))}` : '') +
				(ps.timeMismatch.length ? `; time value differs from the sim's clock (step, sim key, shown, want, samples): ${ps.timeMismatch.map((r) => `${r.step} ${r.simKey} "${r.shown[2]}" want "${r.want[2]}" x${r.n}`).join('; ')}` : '') +
				(ps.visibleInS5.length ? `; strip visible in Scene 5: ${JSON.stringify(ps.visibleInS5.slice(0, 2))}` : '') +
				`; sim keys seen: ${JSON.stringify(ps.keys)}; calls ${ps.calls}, not sampled: ${JSON.stringify(ps.skipped)}`,
			data: ps,
		});
		// The tab shows only when offered (hint 2) or in tap mode, which the
		// driver never reaches: its placed rectangle is also checked hidden.
		if (stage.tapTab) {
			const t = stage.tapTab;
			t.mesh.updateWorldMatrix(true, false);
			const r = angularRect(t.mesh, t.rect);
			const side = stage.controlSide === -1 ? -1 : 1;
			tab.placed = { yaw: r.yaw.map(r1), elev: r.elev.map(r1), inST: rectInZone(r, ZONES.ST, side), side };
			if (!tab.placed.inST) tab.out.push({ step: 'placed', yaw: tab.placed.yaw, elev: tab.placed.elev });
			if (r.yaw[1] - r.yaw[0] < 3 - 1e-3 || r.elev[1] - r.elev[0] < 3 - 1e-3) tab.small.push({ step: 'placed', w: r1(r.yaw[1] - r.yaw[0]), h: r1(r.elev[1] - r.elev[0]) });
		}
		list.push({
			id: 'tap-tab',
			pass: !!tab.placed && !tab.out.length && !tab.small.length,
			detail: `placed ${JSON.stringify(tab.placed || null)}; ${tab.frames} samples while the tap tab was shown (steps ${[...tab.steps].join(', ') || 'none'}; it shows only when offered by hint 2 or in tap mode)` + (tab.out.length ? `; outside zone ST: ${JSON.stringify(tab.out.slice(0, 4))}` : '') + (tab.small.length ? `; under 3 x 3 degrees: ${JSON.stringify(tab.small.slice(0, 4))}` : ''),
		});
		const targets = [...slope.targets.values()];
		// Scan points are expected only if the played S3-03 was completed by
		// the student (not on s3=diagram / s3=skip, nor after a skip of
		// S3-03 or the calm panel's divert out of it).
		slope.played = engine.records.some((r) => r.id === 'S3-03' && r.status === 'done');
		let ss = null;
		try {
			ss = slopeStageCheck({ targets, parts: slopeParts() });
		} catch (err) {
			ss = { pass: false, failed: [{ why: `did not run: ${err.message}` }], rows: [] };
		}
		list.push({
			id: 'slope-stage',
			pass: (targets.length > 0 || !slope.played) && !!ss.pass,
			detail: `${targets.length} scan points offered in Scene 3${slope.played ? '' : ' (the played S3-03 did not complete on this route: scan points not applicable)'}, ${ss.rows.length - targets.length} tear parts` + (ss.failed.length ? `; FAILED: ${JSON.stringify(ss.failed.slice(0, 8))}` : '; all inside the slope stage and >= 3 m') + `; rows: ${JSON.stringify(ss.rows.map((r) => [r.id, r.yaw, r.elev, r.distanceM]))}`,
			data: ss,
		});
		list.push({
			id: 'capture-on-patch',
			pass: capture.samples > 0 && !capture.fails.length && !!(capture.last && capture.last.pass),
			detail: `${capture.samples} samples while Scene 3 was shown` + (capture.fails.length ? `; FAILED: ${JSON.stringify(capture.fails.slice(0, 4))}` : '; every anchor in the opening and the site, every stopped platelet at its anchor') + (capture.last ? `; source ${capture.last.source}` : ''),
			data: capture.last,
		});
		for (const [sceneNo, sim] of [
			[2, pv.world2.s2],
			[3, pv.world3.s3],
		]) {
			try {
				const r = auditLesion({ scene: sceneNo, sim });
				const parts = Object.entries(r)
					.filter(([, v]) => v && typeof v === 'object' && v.pass !== undefined)
					.map(([k, v]) => `${k} ${v.pass ? 'PASS' : 'FAIL'}`);
				list.push({ id: `lesion-S${sceneNo}`, pass: !!r.pass, detail: `${parts.join(', ')}; flow-angular-speed ${JSON.stringify(r.flowAngularSpeed ? { pass: r.flowAngularSpeed.pass, worst: r.flowAngularSpeed.worst || r.flowAngularSpeed.summary } : null).slice(0, 300)}; head-keepout ${JSON.stringify(r.headKeepout ? { pass: r.headKeepout.pass, nearest: r.headKeepout.nearestM || r.headKeepout.nearest } : null).slice(0, 200)}`, data: r });
			} catch (err) {
				list.push({ id: `lesion-S${sceneNo}`, pass: false, detail: `did not run: ${err.message}` });
			}
		}
	}

	return { finish };
}
