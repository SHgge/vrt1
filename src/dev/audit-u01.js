/**
 * @file Update 01 audits that watch the lesson DURING the scripted
 * playthrough (owner: qa-verifier; dev only; T-007 Wave C). Started by
 * src/dev/audit-run.js when the page built the model room
 * (`?preview=1&u01=1&dev=play&audit=1`); `finish(list)` adds its
 * assertions to the run's list. Every number is a COUNT or a state read
 * from the running lesson; nothing here is a headset result.
 *
 * Assertions (render review U01 section 8, SCENES U.10 N-11, UI_RULES L):
 *   u01-names            the named anchors of part L exist (Model_*, Room_*,
 *       Heart_*, Lens_*, the pad targets, the five stations)
 *   u01-enlargement-label  sampled every 3rd frame while the model's cells
 *       are drawn in the room (cutaway shown, a Model_Cell_* mesh visible
 *       with count > 0, lens closed, no fade, mode running): the strip is
 *       visible and its note is NOTE.note.30 with the model's N (UI-121:
 *       "the permanent enlargement label ... whenever the model's cells are
 *       in view and the lens is closed"; brief U-3 "permanent label")
 *   u01-true-size        (a) offered: a target for «Бодит цус» was
 *       registered and shown while the cutaway was in view (SCENES U.5
 *       S0-09 free tool); (b) mechanics at the end of the run: on -> every
 *       Model_Cell_* count 0 or hidden, the fluid face on (bio
 *       params.trueBlood 1), cellsDrawn false; off -> cells back
 *   u01-magnifier        every open frame: lens root visible, miniature
 *       count > 0; every 10th open frame every miniature instance inside
 *       the barrel (sim lensCellAt, the self-test L-02 rule); never visible
 *       in a calm state or in the frame a world fade starts; never open in
 *       a state the render rules exclude (M-stent, R5-build); closed when
 *       S0-06 starts (finding S-11)
 *   u01-zero-scale       instances inside `count` whose scale is 0 (model
 *       cells, every 30th frame; lens cells while open; render B1.3 item 4,
 *       api-sim 1) - reported with the share, FAIL above 0
 *   u01-heart-regions    patient LAD contraction (`uContract.x`) follows the
 *       heart state once settled (5 s after a change, not calm): (a) and (b)
 *       1, (c) / (c-spots) / (c-reopened) <= 0.15, (d) 1 with the scar on;
 *       the healthy heart all 1 and no scar in every frame
 *   u01-heart-phase      both hearts read ONE phase uniform object, its value
 *       equals the cycle driver's in every sampled frame, and the driver's
 *       beat index equals the audio beat clock's while that is live
 *   u01-room-still       room states keep the U-8 stillness: no mesh under
 *       the room root changes its world matrix while the room is shown
 *       between two fades, except the model cells, the lens cells, the
 *       hearts' pose (the cross-cut turn under its dissolve), the S3-12
 *       fragment piece and the S5-05 build pieces (Model_BuildPiece_*)
 *   u01-states           every cutaway state of the lesson is reachable by
 *       seek and gives the same cells and the same bio parameters twice
 *       (deterministic), checked at the end of the run
 *   u01-label-strip      every 20th frame while the room is shown (running,
 *       no fade): the strip is visible and row 1 names the ACTIVE exhibit's
 *       magnification (UI-121): the open lens -> the lens' own, the hearts ->
 *       HEART.magnification with real speed (or "months later" in state
 *       (d)), else the cutaway -> CUTAWAY.magnification
 *   u01-lad-strips       (T-007 recheck, art 6d9cbed moved the LAD path) the
 *       S0-04 hit strips Model_Heart_Healthy_LAD / _Patient_LAD as built by
 *       heart-fit.js createLadTarget from the GLB's extras.lad: the four
 *       corners in the room frame (eye at EYE_Y) inside the UI-120 band and
 *       |yaw| >= 11.75 (LAD_INNER_YAW), at least ROOM_TARGET_BAND.minDeg
 *       long and wide, the heart's LAD locator inside the strip, and the
 *       angular gap to every other room target's box >= gapDeg
 *   u01-steps            every Update 01 step the route offers was played to
 *       `done` (or `skipped` when the driver was told to skip it), with the
 *       list of what the route did not offer
 */
import * as THREE from 'three';

import { EYE_Y, angleOf } from '../core/layout.js';
import { STRINGS, fill, lines } from '../lesson/strings.js';
import { createModelCellRecord, modelCellAt } from '../sim/cutaway.js';
import { isWorldFadeRunning, veilAmount } from '../core/fade.js';
import { CUTAWAY } from '../bio/cutaway.js';
import { HEART } from '../bio/heart-model.js';
import { LENS } from '../sim/params.js';
import { ROOM_TARGET_BAND } from '../core/room-layout.js';
import { getMonitorReading } from '../audio/engine.js';
import { getSessionState } from '../core/session-state.js';
import { lensCellAt } from '../sim/lens.js';
import { magValue } from '../scenes/strip-values.js';

const LIST_MAX = 12;
/** Frames after a transition in which the hearts' beat may still re-sync (about 1.7 s at 72 fps: two beats at 70 / min). */
const PHASE_SETTLE_FRAMES = 120;
const U01_STEPS = ['S0-07', 'S0-09', 'S2-11', 'S3-11', 'S3-12', 'S4-10', 'S5-05'];
/** The lesson's cutaway state names (src/scenes/u01-room.js CUT_STATES). */
const CUT_NAMES = ['age15', 'age25', 'age35', 'age45', 'age55', 'today', 'crack', 'paleClot', 'redClot', 'blocked', 'fragment', 'healed', 'wire', 'balloon', 'stent', 'restored', 'build', 'path65typical', 'path65slow'];
const LENS_NEVER = new Set(['wire', 'balloon', 'stent', 'restored', 'build']);
/** «Бодит цус» is never offered in these cutaway states (src/scenes/u01-room.js TRUE_BLOOD_NEVER; SCENES U.15). */
const TRUE_BLOOD_NEVER = new Set(['build', 'wire', 'balloon', 'stent', 'blocked']);
// Model_BuildPiece_*: the S5-05 kit pieces travel from their bin to the drop zone by design (art BUILD_PLAN; T-007 recheck).
const MOVING_OK = /^(Model_Cell_|Model_Lens_Cell_|Model_Cutaway_Flow|Model_Lens_Flow|Model_BuildPiece_)|_Pose$|Fragment/i;

function effVisible(obj) {
	for (let o = obj; o; o = o.parent) if (!o.visible) return false;
	return true;
}
function countOf(mesh) {
	const g = mesh.geometry;
	if (g && g.isInstancedBufferGeometry) return Number.isFinite(g.instanceCount) ? g.instanceCount : 0;
	return mesh.isInstancedMesh ? mesh.count : 1;
}
const r3 = (n) => Math.round(n * 1000) / 1000;

/**
 * @param {object} globals  src/index.js globals
 * @param {{ stage: object, engine: object }} o
 */
export function startAuditU01(globals, { stage, engine }) {
	const { lesson, scene } = globals;
	const R = lesson.u01room;
	const interactions = stage.interactions;
	let frame = 0;
	let fadeWas = false;
	const enlarge = { samples: 0, withLabel: 0, byStep: {}, missing: [], noteSeen: {} };
	const trueSize = { offeredFrames: 0, targetIds: new Set(), roomTargetIds: new Set(), cap3At: null, fbr1Shown: false, offerFrames: 0, onFrames: 0, beforeCap3: [], inNever: [] };
	const CAP3_LINE = lines('S0-09.cap.3')[0];
	const FBR1_LINE = lines('S0-09.fbr.1')[0];
	const lens = { openFrames: 0, empty: [], outside: [], insideChecks: 0, instancesChecked: 0, inCalm: [], atFadeStart: [], inNever: [], openAtS006: null, opens: 0, steps: new Set(), zeroScale: 0 };
	const zero = { modelSamples: 0, modelInstances: 0, modelZero: 0, worst: null, lensInstances: 0, lensZero: 0 };
	const heart = { samples: 0, checked: 0, bad: [], healthyBad: [], phaseShared: null, phaseMaxDiff: 0, beatSamples: 0, beatMismatch: [], states: {}, lastState: null, since: 0 };
	const still = { samples: 0, moved: [], last: new Map(), visit: 0 };
	const rstrip = { samples: 0, hidden: [], wrong: [], seen: {}, lapse: [], lastAge: null, lapseSamples: 0 };
	let lastStep = null;
	let standGroup;
	let ladSeen = null;
	const want30 = () => fill('NOTE.note.30', { CN: String(R.flow.labels.CN) })[0];
	const rec = createModelCellRecord();
	const lrec = { pos: [0, 0, 0] };
	const flowMeshes = () => R.flow.group.children.filter((c) => c.isMesh);
	const lensMeshes = () => R.lensFlow.group.children.filter((c) => c.isMesh);
	const lensGroups = () => (R.lensFlow.groups || []).filter((g) => g.count > 0);

	function cellsVisible() {
		if (!effVisible(R.cutawayModel.group) || !effVisible(R.flow.group)) return false;
		return flowMeshes().some((m) => m.visible && countOf(m) > 0);
	}
	function stripNote() {
		if (!effVisible(stage.strip.mesh)) return null;
		const n = (stage.strip.report().fit || []).find((f) => f.id === 'note');
		return n ? n.text : '';
	}

	function sample(ctx) {
		frame++;
		const fade = isWorldFadeRunning();
		const fadeStart = fade && !fadeWas;
		fadeWas = fade;
		const veil = veilAmount();
		const calm = getSessionState().calm;
		const roomShown = effVisible(R.root) && veil < 1;
		const rep = frame % 5 === 0 || fadeStart ? R.report() : null;
		const cut = R.parts.cutaway.state;
		const lensVisible = effVisible(R.barrel.group);
		const lensOpen = R.magnifier.isOpen;
		if (fade || veil > 0 || calm || ctx.mode !== 'running' || !roomShown) heart.disturbedAt = frame;

		// S0-06 must start with the lens closed (finding S-11); its 0.2 s close ramp may still show the
		// rim for a few frames, so the state is read 30 frames into the step.
		if (ctx.step !== lastStep) {
			if (ctx.step === 'S0-06') lens.s006At = frame + 30;
			lastStep = ctx.step;
		}
		if (lens.s006At === frame && lens.openAtS006 === null) lens.openAtS006 = lensOpen || lensVisible;

		// ── true size: the page that names it (S0-09.cap.3), the offer, the presses
		const shownC = stage.shown && stage.shown.content;
		const shownLine = shownC && shownC.lines ? shownC.lines[0] : null;
		if (shownLine === CAP3_LINE && trueSize.cap3At === null) trueSize.cap3At = frame;
		if (shownLine === FBR1_LINE) trueSize.fbr1Shown = true;
		if (standGroup === undefined) standGroup = scene.getObjectByName('Model_TrueBloodStand') || null;
		const tbOffered = !!standGroup && effVisible(standGroup) && roomShown;
		if (tbOffered) {
			trueSize.offerFrames++;
			if (trueSize.cap3At === null && trueSize.beforeCap3.length < LIST_MAX) trueSize.beforeCap3.push({ frame, step: ctx.step });
			if (TRUE_BLOOD_NEVER.has(cut) && trueSize.inNever.length < LIST_MAX && !trueSize.inNever.some((x) => x.cut === cut)) trueSize.inNever.push({ frame, step: ctx.step, cut });
		}
		if (R.parts.cutaway.trueBlood) trueSize.onFrames++;
		if (roomShown && frame % 30 === 0) {
			for (const t of interactions.targets) {
				if (!t.mesh || !isUnder(t.mesh, R.root)) continue;
				trueSize.roomTargetIds.add(t.id);
			}
			for (const t of interactions.targets) {
				if (/true|blood|real|bodit/i.test(String(t.id)) && t.mesh && effVisible(t.mesh)) {
					trueSize.targetIds.add(t.id);
					trueSize.offeredFrames++;
				}
			}
		}

		// ── enlargement label
		if (frame % 3 === 0 && roomShown && !fade && veil === 0 && ctx.mode === 'running' && !lensOpen && cellsVisible()) {
			enlarge.samples++;
			const note = stripNote();
			const ok = note === want30();
			const s = (enlarge.byStep[ctx.step] = enlarge.byStep[ctx.step] || { samples: 0, withLabel: 0 });
			s.samples++;
			if (ok) {
				enlarge.withLabel++;
				s.withLabel++;
			} else {
				const k = `${ctx.step}|${note}`;
				enlarge.noteSeen[k] = (enlarge.noteSeen[k] || 0) + 1;
				if (enlarge.missing.length < LIST_MAX && !enlarge.missing.some((m) => m.step === ctx.step && m.note === note)) enlarge.missing.push({ frame, step: ctx.step, note, exhibit: rep ? rep.exhibit : R.report().exhibit });
			}
		}

		// ── S0-04 LAD strips, once, in the first still frame with both armed strips shown
		if (!ladSeen && ctx.step === 'S0-04' && !fade && veil === 0 && roomShown) {
			const a = scene.getObjectByName('Model_Heart_Healthy_LAD');
			const b = scene.getObjectByName('Model_Heart_Patient_LAD');
			if (a && b && effVisible(a) && effVisible(b)) ladSeen = ladStrips(`at S0-04, frame ${frame}`);
		}

		// ── magnifier
		if (lensVisible && calm && lens.inCalm.length < LIST_MAX) lens.inCalm.push({ frame, step: ctx.step });
		if (fadeStart) {
			const counts = lensMeshes().reduce((n, m) => n + (m.visible ? countOf(m) : 0), 0);
			if ((lensVisible || counts > 0) && lens.atFadeStart.length < LIST_MAX) lens.atFadeStart.push({ frame, step: ctx.step, lensVisible, counts });
		}
		if (lensOpen) {
			if (LENS_NEVER.has(cut) && lens.inNever.length < LIST_MAX) lens.inNever.push({ frame, step: ctx.step, cut });
			const st = R.magnifier.status();
			if (st.reveal === 1 && !calm && !fade && roomShown) {
				lens.openFrames++;
				lens.steps.add(`${ctx.step}:${st.station}`);
				const counts = lensMeshes().reduce((n, m) => n + (m.visible ? countOf(m) : 0), 0);
				if ((!lensVisible || counts === 0) && lens.empty.length < LIST_MAX) lens.empty.push({ frame, step: ctx.step, station: st.station, lensVisible, counts });
				if (frame % 10 === 0) {
					lens.insideChecks++;
					for (const g of lensGroups()) {
						for (let i = 0; i < g.count; i++) {
							lensCellAt(R.lensFlow, g, i, lrec);
							lens.instancesChecked++;
							zero.lensInstances++;
							if (lrec.scale <= 1e-3) {
								zero.lensZero++;
								continue;
							}
							const flat = lrec.d * (20000 / 3000) < 0.085;
							const backGap = flat ? 0.03 * (3000 / 20000) * 0.99 : lrec.rc * 0.99;
							const out = Math.hypot(lrec.pos[0], lrec.pos[1]) + lrec.rc * lrec.scale > LENS.openingR + 1e-4 || lrec.pos[2] > -lrec.rc * lrec.scale + 1e-4 || lrec.pos[2] < -LENS.depth + backGap - 1e-4;
							if (out && lens.outside.length < LIST_MAX) lens.outside.push({ frame, step: ctx.step, station: st.station, kind: g.kind, i, pos: lrec.pos.map(r3), rc: r3(lrec.rc), scale: r3(lrec.scale) });
						}
					}
				}
			}
		}

		// ── zero-scale model instances inside count
		if (frame % 30 === 0 && roomShown && cellsVisible()) {
			zero.modelSamples++;
			let zs = 0;
			let n = 0;
			for (const g of R.flow.groups || []) {
				const mesh = flowMeshes().find((m) => m.name === g.name || m.name === g.meshName);
				const cnt = mesh ? countOf(mesh) : g.count;
				for (let i = 0; i < cnt; i++) {
					modelCellAt(R.flow, g, i, rec);
					n++;
					if (rec.scale <= 1e-3) zs++;
				}
			}
			zero.modelInstances += n;
			zero.modelZero += zs;
			const bc = (zero.byCut = zero.byCut || {});
			const c = (bc[cut] = bc[cut] || { zero: 0, of: 0 });
			c.zero += zs;
			c.of += n;
			if (!zero.worst || zs / Math.max(n, 1) > zero.worst.share) zero.worst = { step: ctx.step, cut, zero: zs, of: n, share: r3(zs / Math.max(n, 1)) };
		}

		// ── hearts
		if (frame % 5 === 0) {
			heart.samples++;
			const H = R.heartModels;
			const pu = H.patient.material.uniforms;
			const hu = H.healthy.material.uniforms;
			const shared = pu.uPhase === hu.uPhase;
			if (heart.phaseShared === null || !shared) heart.phaseShared = shared;
			const dp = pu.uPhase.value.distanceTo(R.driver.uniforms.uHeartPhase.value);
			heart.phaseMaxDiff = Math.max(heart.phaseMaxDiff, dp);
			const reading = getMonitorReading({});
			// The room reads the clock once per frame in its update; this hook may run before or after it, so
			// a beat boundary between the two reads shows as 1 (tolerated); a reading without a beat index
			// (the monitor's first frames) is not compared.
			// After a transition (a fade, the veil, a calm or pause state, the room hidden) the driver
			// re-syncs to the audio clock on its next beat (SCENES U.7): samples in the first
			// PHASE_SETTLE_FRAMES after one are counted apart, not compared (T-007 recheck).
			const settling = heart.disturbedAt !== undefined && frame - heart.disturbedAt < PHASE_SETTLE_FRAMES;
			if (settling && reading.live) heart.settlingSamples = (heart.settlingSamples || 0) + 1;
			if (!settling && reading.live && R.driver.state.synced && Number.isInteger(reading.beatIndex)) {
				heart.beatSamples++;
				const d = Math.abs(reading.beatIndex - R.driver.state.beatIndex);
				if (d === 1) heart.beatEdge = (heart.beatEdge || 0) + 1;
				else if (d > 1 && heart.beatMismatch.length < LIST_MAX) heart.beatMismatch.push({ frame, step: ctx.step, audio: reading.beatIndex, driver: R.driver.state.beatIndex });
			}
			const hs = rep.heart;
			const now = performance.now() / 1000;
			if (hs !== heart.lastState) {
				heart.lastState = hs;
				heart.since = now;
			}
			heart.states[hs] = (heart.states[hs] || 0) + 1;
			const hc = hu.uContract.value;
			if ((hc.x < 0.999 || hc.y < 0.999 || hc.z < 0.999 || hu.uScar.value > 0) && heart.healthyBad.length < LIST_MAX) heart.healthyBad.push({ frame, step: ctx.step, contract: hc.toArray().map(r3), scar: hu.uScar.value });
			if (!calm && now - heart.since >= 5 && roomShown) {
				heart.checked++;
				const x = pu.uContract.value.x;
				const scar = pu.uScar.value;
				let ok = true;
				let want = '';
				if (hs === 'a' || hs === 'b') {
					ok = x > 0.999 && scar === 0;
					want = 'LAD 1, no scar';
				} else if (hs === 'c' || hs === 'c-spots' || hs === 'c-reopened') {
					ok = x <= 0.15 && scar === 0;
					want = 'LAD <= 0.15 (barely contracts), no scar';
				} else if (hs === 'd') {
					ok = x > 0.999 && scar >= 0.5;
					want = 'LAD weight 1 with the scar on (scar territory 0)';
				}
				if (!ok && heart.bad.length < LIST_MAX && !heart.bad.some((b) => b.state === hs && b.step === ctx.step)) heart.bad.push({ frame, step: ctx.step, state: hs, ladContract: r3(x), scar, want });
			}
		}

		// ── the room's strip (UI-121)
		if (frame % 20 === 0 && roomShown && !fade && veil === 0 && ctx.mode === 'running') {
			rstrip.samples++;
			if (!effVisible(stage.strip.mesh)) {
				if (rstrip.hidden.length < LIST_MAX) rstrip.hidden.push({ frame, step: ctx.step });
			} else {
				const row = ((stage.strip.report().fit || []).find((f) => f.id === 'row1') || {}).text || '';
				const v = row.split(' | ');
				const r = rep || R.report();
				const st = R.magnifier.status();
				let want;
				let time = null;
				// The strip switches at the lens-open event (before the 0.2 s reveal ends) and back at the close.
				if (st.open || r.lens) want = magValue(R.lensFlow.labels.magnification);
				else if (r.exhibit === 'hearts') {
					want = magValue(HEART.magnification);
					time = r.heart === 'd' ? STRINGS['STRIP.fld.time.10'] : STRINGS['STRIP.fld.time.2'];
				} else want = magValue(CUTAWAY.magnification);
				// A run of the model's age (S2-11, S5-03) or the S3-12 fragment lapse: time runs FAST
				// on the model, so the strip's time value must not say slow motion or stopped (UI-52).
				// A RUN: the age changed since the last sample AND lies between two marks (a state set
				// jumps from mark to mark: not a run).
				const age = R.cutawayModel.params.age;
				const between = Math.abs(age - Math.round(age / 5) * 5) > 0.05;
				// The S3-12 fragment run is the exception (SCENES U.15, T-007 recheck): its lapse K
				// is still SLOWER than real, so «{K}× удаан» with the sim's own K is correct there;
				// only «Зогссон» or a factor other than the sim's K is wrong.
				const fragment = R.flow.labels.key === 'fragmentLapse' && !st.open && !r.lens && r.exhibit !== 'hearts';
				const running = !fragment && rstrip.lastAge !== null && Math.abs(age - rstrip.lastAge) > 1e-6 && between;
				rstrip.lastAge = age;
				if (fragment) {
					rstrip.fragmentSamples = (rstrip.fragmentSamples || 0) + 1;
					const K = Number(R.flow.labels.Klabel);
					const digits = String(v[2] || '').replace(/[^0-9]/g, '');
					const ok = /удаан/.test(v[2] || '') && Number.isFinite(K) && digits === String(Math.round(K));
					const seenF = (rstrip.fragmentSeen = rstrip.fragmentSeen || {});
					seenF[v[2]] = (seenF[v[2]] || 0) + 1;
					if (!ok && rstrip.lapse.length < LIST_MAX && !rstrip.lapse.some((w) => w.step === ctx.step && w.time === v[2])) rstrip.lapse.push({ frame, step: ctx.step, what: `fragment lapse (sim K ${K})`, time: v[2], want: `«${Math.round(K)}× удаан»` });
				}
				if (running) {
					rstrip.lapseSamples++;
					const slowOrStopped = v[2] === STRINGS['STRIP.fld.time.1'] || /удаан/.test(v[2] || '');
					if (slowOrStopped && rstrip.lapse.length < LIST_MAX && !rstrip.lapse.some((w) => w.step === ctx.step && w.time === v[2])) rstrip.lapse.push({ frame, step: ctx.step, what: `age ${Math.round(age * 10) / 10}`, time: v[2] });
				}
				const key = `${ctx.step} ${v[0]} ${v[2]}`;
				rstrip.seen[key] = (rstrip.seen[key] || 0) + 1;
				if ((v[0] !== want || (time && v[2] !== time)) && rstrip.wrong.length < LIST_MAX && !rstrip.wrong.some((w) => w.step === ctx.step && w.shown === row)) rstrip.wrong.push({ frame, step: ctx.step, exhibit: r.exhibit, lens: st.open, shown: row, want: [want, time].filter(Boolean).join(' / ') });
			}
		}

		// ── stillness of the room
		if (fade || veil > 0 || !roomShown) {
			still.last.clear();
		} else if (frame % 15 === 0) {
			still.samples++;
			R.root.traverse((o) => {
				if (!o.isMesh || !effVisible(o) || (o.material && o.material.visible === false)) return;
				let skip = false;
				for (let p = o; p && p !== R.root; p = p.parent) if (MOVING_OK.test(p.name || '')) skip = true;
				if (skip) return;
				const prev = still.last.get(o);
				const e = o.matrixWorld.elements;
				if (prev) {
					let d = 0;
					for (let k = 0; k < 16; k++) d = Math.max(d, Math.abs(prev[k] - e[k]));
					if (d > 1e-5 && still.moved.length < LIST_MAX && !still.moved.some((m) => m.name === o.name)) still.moved.push({ frame, step: ctx.step, name: o.name || o.type, delta: r3(d) });
					prev.set(e);
				} else still.last.set(o, new Float64Array(e));
			});
		}
	}

	function isUnder(obj, root) {
		for (let o = obj; o; o = o.parent) if (o === root) return true;
		return false;
	}

	function finish(list) {
		// names
		const want = ['U01_RoomWorld', 'Model_Cutaway', 'Model_Cutaway_Flow', 'Model_Lens_Flow', 'Heart_Root', 'Cockpit_HeartPad', 'Cockpit_TimeDialS312', 'Model_Heart_Healthy_LAD', 'Model_Heart_Patient_LAD'];
		// Stations 1, 3, 4, 5 stand in both sets (open / blocked); 2 only in the open set (room-stations.js).
		for (const n of [1, 3, 4, 5]) want.push(`Model_Cutaway_Station_${n}`);
		const missing = want.filter((n) => !scene.getObjectByName(n));
		const prefixes = { Room_: 0, Model_: 0, Heart_: 0, Lens_: 0 };
		R.root.traverse((o) => {
			for (const p of Object.keys(prefixes)) if ((o.name || '').startsWith(p)) prefixes[p]++;
		});
		const padIds = ['UI_Heart_Labels', 'UI_Heart_Supply', 'UI_Heart_Stairs', 'UI_Heart_CrossCut'].filter((id) => !interactions.targets.some((t) => t.id === id));
		list.push({
			id: 'u01-names',
			pass: !missing.length && !padIds.length && Object.values(prefixes).every((v) => v > 0),
			detail: `objects under the room root by prefix ${JSON.stringify(prefixes)}` + (missing.length ? `; MISSING: ${missing.join(', ')}` : '; every named anchor present') + (padIds.length ? `; pad targets missing: ${padIds.join(', ')}` : ''),
		});

		// enlargement label
		const byStep = Object.entries(enlarge.byStep).map(([k, v]) => `${k} ${v.withLabel}/${v.samples}`);
		list.push({
			id: 'u01-enlargement-label',
			pass: enlarge.samples > 0 && enlarge.withLabel === enlarge.samples,
			detail: `${enlarge.withLabel} of ${enlarge.samples} samples with the model's cells drawn and the lens closed show NOTE.note.30 («${want30()}») on the strip; per step (with / samples): ${byStep.join(', ')}` + (enlarge.missing.length ? `; WITHOUT it (step, note shown, active exhibit): ${JSON.stringify(enlarge.missing.slice(0, 10))}` : ''),
			data: enlarge,
		});

		// true size: offered and mechanics
		const mech = trueSizeMechanics();
		// SCENES U.15: offered only from S0-09.cap.3 on; a route that never shows that page (short: no
		// S0-09; demo: .cap.2 / .fbr.2 only; a skip before it) must NEVER offer it - "offered" is then
		// not applicable and the assertion is "never shown". Never offered in TRUE_BLOOD_NEVER states.
		const cap3 = trueSize.cap3At !== null;
		const offeredOk = cap3 ? trueSize.targetIds.size > 0 && trueSize.offerFrames > 0 : trueSize.offerFrames === 0;
		const pressed = trueSize.onFrames > 0;
		list.push({
			id: 'u01-true-size',
			pass: offeredOk && !trueSize.beforeCap3.length && !trueSize.inNever.length && (!pressed || trueSize.fbr1Shown) && mech.pass,
			detail:
				(cap3
					? `S0-09.cap.3 shown (frame ${trueSize.cap3At}); offered: ${trueSize.targetIds.size ? [...trueSize.targetIds].join(', ') + ` in ${trueSize.offerFrames} frames` : 'NO target for «Бодит цус» was ever shown (room targets seen: ' + [...trueSize.roomTargetIds].join(', ') + ')'}`
					: `S0-09.cap.3 never shown on this route (${lesson.route || 'main'}): offer not applicable; stand shown in ${trueSize.offerFrames} frames (must be 0)`) +
				(trueSize.beforeCap3.length ? `; OFFERED BEFORE S0-09.cap.3: ${JSON.stringify(trueSize.beforeCap3.slice(0, 4))}` : '') +
				(trueSize.inNever.length ? `; OFFERED in a never-state: ${JSON.stringify(trueSize.inNever)}` : '') +
				`; on in ${trueSize.onFrames} frames` + (pressed ? `, S0-09.fbr.1 shown: ${trueSize.fbr1Shown}` : ' (never pressed: drive with tb=1)') +
				`; mechanics (parts.cutaway.setTrueBlood): ${mech.detail}`,
			data: { mech, offerFrames: trueSize.offerFrames, onFrames: trueSize.onFrames, cap3At: trueSize.cap3At },
		});

		// magnifier
		list.push({
			id: 'u01-magnifier',
			// A route without S0-09 / S2-11 (short) never opens the lens: then only "hidden" is asserted.
			pass: (lens.openFrames > 0 || !engine.records.some((r) => r.id === 'S0-09' || r.id === 'S2-11')) && !lens.empty.length && !lens.outside.length && !lens.inCalm.length && !lens.atFadeStart.length && !lens.inNever.length && lens.openAtS006 !== true,
			detail:
				`${lens.openFrames} open frames (${[...lens.steps].join(', ') || 'never opened'}), ${lens.insideChecks} barrel checks of ${lens.instancesChecked} instances` +
				`; closed when S0-06 started: ${lens.openAtS006 === null ? 'S0-06 not seen' : !lens.openAtS006}` +
				(lens.empty.length ? `; open but empty / hidden: ${JSON.stringify(lens.empty.slice(0, 4))}` : '') +
				(lens.outside.length ? `; instance OUTSIDE the barrel: ${JSON.stringify(lens.outside.slice(0, 4))}` : '; every instance inside the barrel') +
				(lens.inCalm.length ? `; lens visible in a calm state: ${JSON.stringify(lens.inCalm.slice(0, 4))}` : '; hidden in every calm frame') +
				(lens.atFadeStart.length ? `; visible at a fade start: ${JSON.stringify(lens.atFadeStart.slice(0, 4))}` : '; hidden at every fade start') +
				(lens.inNever.length ? `; open in a never-state: ${JSON.stringify(lens.inNever.slice(0, 4))}` : ''),
			data: lens,
		});

		// zero scale
		list.push({
			id: 'u01-zero-scale',
			pass: zero.modelZero === 0 && zero.lensZero === 0,
			detail: `model: ${zero.modelZero} of ${zero.modelInstances} sampled instances inside count at scale 0 (${zero.modelSamples} samples; worst ${JSON.stringify(zero.worst)}; by cutaway state ${JSON.stringify(Object.fromEntries(Object.entries(zero.byCut || {}).map(([k, v]) => [k, `${v.zero}/${v.of}`])))}); lens: ${zero.lensZero} of ${zero.lensInstances}`,
			data: zero,
		});

		// hearts
		list.push({
			id: 'u01-heart-regions',
			pass: heart.checked > 0 && !heart.bad.length && !heart.healthyBad.length,
			detail: `${heart.checked} settled samples (states sampled ${JSON.stringify(heart.states)})` + (heart.bad.length ? `; patient LAD does NOT follow the state: ${JSON.stringify(heart.bad.slice(0, 6))}` : '; patient LAD follows the state') + (heart.healthyBad.length ? `; healthy heart not all 1: ${JSON.stringify(heart.healthyBad.slice(0, 4))}` : '; healthy heart all 1, no scar'),
			data: heart,
		});
		list.push({
			id: 'u01-heart-phase',
			pass: heart.phaseShared === true && heart.phaseMaxDiff < 1e-6 && !heart.beatMismatch.length,
			detail: `one phase object for both hearts: ${heart.phaseShared}; max |phase - driver| ${heart.phaseMaxDiff.toExponential(2)} over ${heart.samples} samples; beat index equal to the audio clock in ${heart.beatSamples - heart.beatMismatch.length - (heart.beatEdge || 0)} of ${heart.beatSamples} live samples (${heart.beatEdge || 0} one beat apart at a boundary between the two reads, tolerated; ${heart.settlingSamples || 0} samples within ${PHASE_SETTLE_FRAMES} frames after a fade / calm / pause not compared)` + (heart.beatMismatch.length ? `; differ: ${JSON.stringify(heart.beatMismatch.slice(0, 4))}` : ''),
		});

		// room strip
		list.push({
			id: 'u01-label-strip',
			pass: rstrip.samples > 0 && !rstrip.hidden.length && !rstrip.wrong.length && !rstrip.lapse.length,
			detail: `${rstrip.samples} samples in the room` + (rstrip.hidden.length ? `; strip HIDDEN: ${JSON.stringify(rstrip.hidden.slice(0, 4))}` : '') + (rstrip.wrong.length ? `; row 1 not the active exhibit's: ${JSON.stringify(rstrip.wrong.slice(0, 6))}` : '; row 1 = the active exhibit') + `; ${rstrip.lapseSamples} samples while the model's age ran (must not say slow or stopped); ${rstrip.fragmentSamples || 0} samples of the S3-12 fragment lapse (must say the sim's K slower: ${JSON.stringify(rstrip.fragmentSeen || {})})` + (rstrip.lapse.length ? `; WRONG time value: ${JSON.stringify(rstrip.lapse.slice(0, 6))}` : '') + `; seen (step mag time: samples) ${JSON.stringify(rstrip.seen)}`,
			data: rstrip,
		});

		// stillness
		list.push({
			id: 'u01-room-still',
			pass: still.samples > 0 && !still.moved.length,
			detail: `${still.samples} samples of every visible room mesh (cells, lens cells, heart pose, the fragment and the build pieces excluded)` + (still.moved.length ? `; MOVED while shown: ${JSON.stringify(still.moved)}` : '; none moved'),
		});

		// states: reachable and deterministic
		const det = determinism();
		list.push({ id: 'u01-states', pass: det.pass, detail: det.detail, data: det });

		// S0-04 LAD strips (UI-120)
		const lad = ladSeen || { ...ladStrips(), pass: false, detail: 'the armed S0-04 strips were never seen in a still frame (route without S0-04?)' };
		if (!ladSeen && !engine.records.some((r) => r.id === 'S0-04' && r.status === 'done')) lad.pass = true;
		list.push({ id: 'u01-lad-strips', pass: lad.pass, detail: lad.detail, data: lad.rows });

		// steps
		const recs = engine.records.filter((r) => U01_STEPS.includes(r.id));
		const seen = new Set(recs.map((r) => r.id));
		const notOffered = U01_STEPS.filter((s) => !seen.has(s));
		// `restarted` = "Back to menu" -> "start this scene again" (qa=restart*): the step ran again after it.
		const bad = recs.filter((r) => r.status !== 'done' && r.status !== 'skipped' && r.status !== 'restarted');
		list.push({
			id: 'u01-steps',
			// The short route offers none of them (SCENES U.9): then the assertion is "not applicable".
			pass: (recs.length > 0 || lesson.route === 'short') && !bad.length && !recs.some((r) => r.noAction),
			detail: `${recs.map((r) => `${r.id} ${r.status}`).join(', ')}; not offered on this route: ${notOffered.join(', ') || 'none'}` + (bad.length ? `; NOT done: ${bad.map((r) => `${r.id} ${r.status}`).join(', ')}` : ''),
		});
	}

	/** Angular box (yaw, elev) of a target mesh's geometry box corners, in the room frame. */
	const tmpV = new THREE.Vector3();
	const ang = { yaw: 0, elev: 0 };
	function roomAngles(mesh) {
		mesh.updateWorldMatrix(true, false);
		const g = mesh.geometry;
		if (!g.boundingBox) g.computeBoundingBox();
		const b = g.boundingBox;
		const pts = [];
		for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) {
			tmpV.set(x, y, 0).applyMatrix4(mesh.matrixWorld);
			R.root.worldToLocal(tmpV);
			angleOf(tmpV, ang);
			pts.push([r3(ang.yaw), r3(ang.elev)]);
		}
		const box = { yaw: [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0]))], elev: [Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1]))] };
		return { pts, box, sizeDeg: [r3(Math.hypot(pts[2][0] - pts[0][0], pts[2][1] - pts[0][1])), r3(Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]))] };
	}
	function ladStrips(when = 'end of run') {
		const B = ROOM_TARGET_BAND;
		const rows = [];
		const bad = [];
		// The strips stand IN FRONT of the heart selection proxies by design (room-layout HEARTS.ladD) and win
		// the ray in S0-04; the proxies are not compared. Every other room target must keep gapDeg.
		// Only targets SHOWN in the same frame as the armed strips (S0-04) are compared (kit bins, stations
		// and the stand are hidden then).
		const others = interactions.targets.filter((t) => t.mesh && isUnder(t.mesh, R.root) && effVisible(t.mesh) && !/_LAD$/.test(t.mesh.name || '') && !/^Model_Heart_(Healthy|Patient)$/.test(String(t.id)) && t.mesh.geometry);
		for (const key of ['healthy', 'patient']) {
			const name = `Model_Heart_${key === 'healthy' ? 'Healthy' : 'Patient'}_LAD`;
			const mesh = scene.getObjectByName(name);
			if (!mesh) {
				bad.push(`${name} missing`);
				continue;
			}
			const a = roomAngles(mesh);
			const heartObj = R.heartModels[key];
			const lp = heartObj.locator.getWorldPosition(new THREE.Vector3());
			R.root.worldToLocal(lp);
			angleOf(lp, ang);
			const loc = [r3(ang.yaw), r3(ang.elev)];
			// locator inside the (rotated) strip: point-in-quad by the corner order (x0y0, x0y1, x1y0, x1y1)
			const q = [a.pts[0], a.pts[1], a.pts[3], a.pts[2]];
			let inside = true;
			let sign = 0;
			for (let i = 0; i < 4; i++) {
				const [x0, y0] = q[i];
				const [x1, y1] = q[(i + 1) % 4];
				const cr = (x1 - x0) * (loc[1] - y0) - (y1 - y0) * (loc[0] - x0);
				if (cr !== 0) {
					if (sign === 0) sign = Math.sign(cr);
					else if (Math.sign(cr) !== sign) inside = false;
				}
			}
			const inBand = a.pts.every(([y, e]) => y >= B.yaw[0] && y <= B.yaw[1] && e >= B.elev[0] && e <= B.elev[1] && Math.abs(y) >= 11.75 - 0.01);
			const big = a.sizeDeg[0] >= B.minDeg - 0.05 && a.sizeDeg[1] >= B.minDeg - 0.05;
			const D = r3(Math.hypot(mesh.getWorldPosition(tmpV) && R.root.worldToLocal(tmpV).x, tmpV.y - EYE_Y, tmpV.z));
			let minGap = Infinity;
			let nearest = null;
			for (const t of others) {
				const o = roomAngles(t.mesh).box;
				const gx = Math.max(a.box.yaw[0] - o.yaw[1], o.yaw[0] - a.box.yaw[1]);
				const gy = Math.max(a.box.elev[0] - o.elev[1], o.elev[0] - a.box.elev[1]);
				const gap = Math.max(0, gx, gy);
				if (gap < minGap) {
					minGap = gap;
					nearest = t.id;
				}
			}
			const row = { name, corners: a.pts, sizeDeg: a.sizeDeg, distanceM: D, locator: loc, locatorInside: inside, inBand, bigEnough: big, nearestOther: nearest, gapDeg: r3(minGap) };
			rows.push(row);
			if (!inBand) bad.push(`${name} outside UI-120 / inner yaw`);
			if (!big) bad.push(`${name} smaller than ${B.minDeg} deg`);
			if (!inside) bad.push(`${name}: LAD locator outside the strip`);
			if (minGap < B.gapDeg - 0.05) bad.push(`${name}: ${r3(minGap)} deg from ${nearest} (< ${B.gapDeg})`);
		}
		return { pass: !bad.length && rows.length === 2, rows, detail: `measured ${when}; ${rows.map((r) => `${r.name} corners ${JSON.stringify(r.corners)} size ${r.sizeDeg.join(' x ')} deg at ${r.distanceM} m, locator ${JSON.stringify(r.locator)} inside ${r.locatorInside}, band ${r.inBand}, nearest other target ${r.nearestOther} ${r.gapDeg} deg`).join('; ')}` + (bad.length ? `; FAIL: ${bad.join('; ')}` : '') };
	}

	function snapshotCells() {
		const parts = [];
		for (const g of R.flow.groups || []) {
			for (let i = 0; i < g.count; i++) {
				modelCellAt(R.flow, g, i, rec);
				parts.push(rec.pos[0].toFixed(6), rec.pos[1].toFixed(6), rec.pos[2].toFixed(6), rec.scale.toFixed(4));
			}
		}
		const meshes = flowMeshes().map((m) => `${m.name}:${m.visible ? 1 : 0}:${countOf(m)}`);
		return parts.join(',') + '|' + meshes.join(',') + '|' + JSON.stringify(R.cutawayModel.params);
	}

	function determinism() {
		const before = R.parts.cutaway.state;
		const rows = [];
		const failed = [];
		for (const name of CUT_NAMES) {
			try {
				R.parts.cutaway.setState(name);
				const a = snapshotCells();
				R.parts.cutaway.setState('today');
				R.parts.cutaway.setState(name);
				const b = snapshotCells();
				rows.push(`${name} ${a === b ? 'same' : 'DIFFERENT'}`);
				if (a !== b) failed.push(name);
			} catch (err) {
				failed.push(`${name} (${err.message})`);
				rows.push(`${name} THROWS`);
			}
		}
		try {
			R.parts.cutaway.setState(before);
		} catch {
			/* the state before is a lesson name */
		}
		return { pass: !failed.length, failed, detail: `${CUT_NAMES.length} states seeked twice (via today between): ${rows.join(', ')}` + (failed.length ? `; FAILED: ${failed.join(', ')}` : '') };
	}

	function trueSizeMechanics() {
		const before = R.parts.cutaway.state;
		try {
			R.parts.cutaway.setState('today');
			R.flow.update(1 / 72);
			const on0 = { cellsDrawn: R.flow.labels.cellsDrawn, counts: flowMeshes().map((m) => (m.visible ? countOf(m) : 0)) };
			R.parts.cutaway.setTrueBlood(true);
			R.flow.update(1 / 72);
			const t = { cellsDrawn: R.flow.labels.cellsDrawn, counts: flowMeshes().map((m) => (m.visible ? countOf(m) : 0)), fluid: R.cutawayModel.params.trueBlood };
			R.parts.cutaway.setTrueBlood(false);
			R.flow.update(1 / 72);
			const back = { cellsDrawn: R.flow.labels.cellsDrawn, counts: flowMeshes().map((m) => (m.visible ? countOf(m) : 0)), fluid: R.cutawayModel.params.trueBlood };
			R.parts.cutaway.setState(before);
			const pass = on0.cellsDrawn && on0.counts.some((c) => c > 0) && !t.cellsDrawn && t.counts.every((c) => c === 0) && t.fluid === 1 && back.cellsDrawn && back.counts.some((c) => c > 0) && back.fluid === 0;
			return { pass, before: on0, on: t, off: back, detail: `${pass ? 'swaps' : 'DOES NOT swap'} (before ${JSON.stringify(on0)}, on ${JSON.stringify(t)}, off ${JSON.stringify(back)})` };
		} catch (err) {
			return { pass: false, detail: `did not run: ${err.message}` };
		}
	}

	return { sample, finish };
}
