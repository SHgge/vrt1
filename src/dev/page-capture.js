/**
 * @file `?dev=play&pages=1`: one capture of every page the scripted
 * playthrough shows (owner: qa-verifier; dev only).
 *
 * The playthrough driver (src/dev/scene-play.js, lesson-designer) runs on
 * frame hooks that this module holds: when the lesson shows something new
 * (a new page, a new panel content, a calm / menu state), the driver's
 * hooks are PAUSED, so it cannot press anything, until the view has
 * settled (no world fade, the panel's inert time over) and
 * tools/cdp-shot.js has written the frame (`[SHOT_TAKE] <name>`, answered
 * through `window.__shotTaken`). Then the driver goes on. The lesson's own
 * update keeps running all the time: only the driver waits.
 *
 * Extras, once, while the driver waits (the student's own input path: the
 * emulated controller of the driver's hand aims and pulls its trigger):
 *   at the first page of S1-02  "Calm view" on the bar -> capture -> the
 *     calm panel's "continue"; "Back to menu" -> capture -> "continue";
 *     "Skip step" once (armed) -> capture -> wait for the bar to disarm.
 *
 *   preview (`preview=1`, T-006): "Calm view" -> capture -> "continue" at
 *     the first page of S2-01, S3-03 and S4-04 (on the routes that have
 *     them), and "Back to menu" -> capture -> "continue" at S4-04.
 *
 * Names: <NNN>-<step>-p<page>[-<what>], e.g. 007-S0-04-p2, 023-S1-02-p1-calm.
 * Each capture is listed in `report().pages` with the SCRIPT row ids of the
 * text on screen (reverse lookup in src/lesson/strings.js; a text that is
 * no row is listed under `unmatched`).
 */
import * as THREE from 'three';

import { STRINGS, TEMPLATES } from '../lesson/strings.js';
import { isWorldFadeRunning, veilAmount } from '../core/fade.js';
import { getSessionState } from '../core/session-state.js';

const SETTLE_MAX_MS = 8000;
const TAKE_TIMEOUT_MS = 20000;
const AFTER_INERT_MS = 450;
const WATCH_WAIT_MS = 2500;
const HOVER_FRAMES = 45;
const SKIP_DISARM_MS = 5600;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Reverse index of the string table: text -> row ids. */
function buildIndex() {
	const exact = new Map();
	for (const [key, value] of Object.entries(STRINGS)) {
		if (!/\./.test(key)) continue; // the shell's aliases
		const id = key.replace(/\/\d+$/, '');
		if (!exact.has(value)) exact.set(value, new Set());
		exact.get(value).add(id);
	}
	const templates = [];
	for (const [key, value] of Object.entries(TEMPLATES)) {
		const id = key.replace(/\/\d+$/, '');
		const parts = value.split(/\{[A-Za-z0-9_]+\}/);
		const rx = new RegExp(`^${parts.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[ \\u00A0]')).join('.+?')}$`);
		templates.push({ id, rx });
	}
	return { exact, templates };
}

function textsOf(obj, out = [], depth = 0) {
	if (depth > 5 || obj == null) return out;
	if (typeof obj === 'string') {
		if (obj.trim()) out.push(obj);
		return out;
	}
	if (Array.isArray(obj)) {
		for (const x of obj) textsOf(x, out, depth + 1);
		return out;
	}
	if (typeof obj !== 'object') return out;
	const proto = Object.getPrototypeOf(obj);
	if (proto !== Object.prototype && proto !== null) return out;
	for (const [k, v] of Object.entries(obj)) {
		// A picture's key carries the labels it draws (patient card:
		// "patient-<label>|<label>").
		if (k === 'key' && typeof v === 'string' && /[\u0400-\u04FF]/.test(v)) {
			out.push(...v.slice(v.indexOf('-') + 1).split('|'));
			continue;
		}
		if (['id', 'kind', 'mark', 'state', 'side', 'term', 'type', 'name', 'key'].includes(k)) continue;
		textsOf(v, out, depth + 1);
	}
	return out;
}

/**
 * @param {object} globals  src/index.js globals (lesson, player, ...)
 * @param {Array<Function>} frameHooks  the page's frame hooks
 * @param {{ params: object }} options
 * @returns {{ sceneHooks: Function[], idle: () => Promise<void>, report: () => object }}
 */
export function startPageCapture(globals, frameHooks, { params, capture = true }) {
	const { lesson, player } = globals;
	const q = (params && params.query) || {};
	const hand = q.hand === 'left' ? 'left' : 'right';
	const sceneHooks = [];
	const index = buildIndex();
	const pages = [];
	const errors = [];
	const captured = new Set();
	const contentIds = new WeakMap();
	let nextContentId = 1;
	let paused = false;
	let busy = null;
	let lastKey = '';
	let count = 0;
	let extrasDone = false;
	const previewExtras = new Set();
	const RESTARTS = {
		restart0: { at: 'S0-05', first: 'S0-01' },
		restart: { at: 'S1-03', first: 'S1-01' },
		restart2: { at: 'S2-06', first: 'S2-01' },
		restart3: { at: 'S3-05', first: 'S3-01' },
		restart4: { at: 'S4-05', first: 'S4-01' },
		// Update 01 (`preview=1&u01=1`; qa-verifier T-007 Wave C): the room's
		// new steps as the restart point (S2-06 is retired; S5-05 is the
		// first step of Scene 5, so its own restart replays it).
		restart0u: { at: 'S0-09', first: 'S0-01' },
		restart2u: { at: 'S2-11', first: 'S2-02' },
		restart3u: { at: 'S3-12', first: 'S3-01' },
		restart5u: { at: 'S5-05', first: 'S5-05' },
	};
	/** `qa=restart` / `qa=restart0`: "Back to menu" -> "start this scene
	 *  again" at S1-03 page 1 (Scene 1) or S0-05 page 1 (Scene 0); the
	 *  driver then plays the scene again from its first step. Preview
	 *  (T-006): `qa=restart2` at S2-06 page 1 (window block lifted, mark 3),
	 *  `restart3` at S3-05 page 1 (tear open, clot grown), `restart4` at
	 *  S4-05 page 1 (wire and balloon done). */
	const qa = new Set(String(q.qa || '').split(/[,:]/).filter(Boolean));
	const checks = [];
	const restartsDone = new Set();
	const waiting = [];

	const frames = (n = 1) => new Promise((resolve) => waiting.push({ left: Math.max(1, n | 0), resolve }));

	function idOf(content) {
		if (!content || typeof content !== 'object') return 0;
		if (!contentIds.has(content)) contentIds.set(content, nextContentId++);
		return contentIds.get(content);
	}

	function state() {
		const { stage, engine } = lesson;
		const cur = engine.current;
		const shown = stage.shown;
		const s = getSessionState();
		return {
			step: cur ? cur.step : lesson.ended ? 'END' : '-',
			pages: cur ? cur.record.pages : 0,
			kind: shown ? shown.kind : '-',
			content: shown ? shown.content : null,
			mode: s.mode,
			pageType: engine.page ? engine.page.type : null,
		};
	}

	/** In a calm pause the page sits in the calm panel's place: its
	 *  "continue" appearing is a new view of the page. */
	function pauseButtons(mode) {
		// Route V (D-054): the pause panel's pages (main, settings, restart
		// confirmation) are new views of the same calm state.
		if (mode !== 'pause' && !(mode === 'calm' && lesson.u02)) return '';
		const p = lesson.stage.calmPanel;
		return p.mesh.visible ? (p.panel.buttons || []).map((b) => b.id).join(',') : '';
	}
	function keyOf(st) {
		return `${st.step}|${st.pages}|${st.kind}|${idOf(st.content)}|${st.mode}|${pauseButtons(st.mode)}`;
	}

	function wanted(st) {
		if (st.step === '-' || st.step === 'END') return false;
		if (st.mode === 'running' && !st.content) return st.pageType === 'watch';
		return true;
	}

	function settled() {
		if (isWorldFadeRunning() || veilAmount() > 0) return false;
		const { stage } = lesson;
		const s = getSessionState();
		if (s.mode === 'calm' || s.mode === 'pause') return stage.calmPanel.mesh.visible && !stage.calmPanel.panel.disabled;
		if (s.mode === 'menu' || s.mode === 'teacher') return stage.menuPanel.mesh.visible && !stage.menuPanel.panel.disabled;
		const shown = stage.shown;
		if (!shown) return true;
		const h = stage.handles[shown.kind];
		return !!h && h.mesh.visible && !h.panel.disabled;
	}

	/** Texts drawn on every visible panel (their fit records) and the
	 *  shown content (pictures' labels), mapped to SCRIPT row ids. A text
	 *  that several rows share is given to the row of the current step, or
	 *  on the strip to a STRIP / NOTE row, else to all of them. */
	function rowIds(step) {
		const { stage } = lesson;
		const texts = [];
		const s = getSessionState();
		const shown = stage.shown;
		if (s.mode === 'running' && shown) for (const t of textsOf(shown.content)) texts.push({ t, from: 'content' });
		const rep = stage.report();
		for (const k of Object.keys(rep.panels))
			for (const f of rep.panels[k].fit || []) if (typeof f.text === 'string') for (const t of f.text.split(/ \+ | \| /)) texts.push({ t, from: k });
		if (stage.strip.mesh.visible)
			for (const f of rep.strip.fit || []) if (typeof f.text === 'string') for (const t of f.text.split(/ \+ | \| /)) texts.push({ t, from: 'strip' });
		const ids = new Set(['BAR.btn.1', 'BAR.btn.2', 'BAR.btn.3']);
		const unmatched = [];
		for (const { t, from } of texts) {
			if (!t || !/[\u0400-\u04FF0-9]/.test(t)) continue;
			let hit = index.exact.get(t) ? [...index.exact.get(t)] : null;
			if (!hit) {
				const tpl = index.templates.filter((x) => x.rx.test(t)).map((x) => `${x.id} (filled)`);
				if (tpl.length) hit = tpl;
			}
			if (!hit) {
				if (/[\u0400-\u04FF]/.test(t)) unmatched.push(t);
				continue;
			}
			if (hit.length > 1) {
				const own = hit.filter((id) => id.indexOf(`${step}.`) === 0);
				const strip = hit.filter((id) => /^(STRIP|NOTE)\./.test(id));
				if (from === 'strip' && strip.length) hit = strip;
				else if (own.length) hit = own;
			}
			for (const id of hit) ids.add(id);
		}
		return { ids: [...ids], unmatched: [...new Set(unmatched)] };
	}

	async function take(suffix = '') {
		const st = state();
		count++;
		const name = `${String(count).padStart(3, '0')}-${st.step}-p${st.pages}${suffix ? `-${suffix}` : ''}`;
		const rows = rowIds(st.step);
		const engine = lesson.engine;
		pages.push({
			file: name,
			step: st.step,
			page: st.pages,
			panel: getSessionState().mode === 'running' ? st.kind : getSessionState().mode,
			pageType: engine.page ? engine.page.type : null,
			rows: rows.ids,
			unmatched: rows.unmatched,
		});
		console.log(`[SHOT_TAKE] ${name}`);
		const t0 = performance.now();
		while (performance.now() - t0 < TAKE_TIMEOUT_MS) {
			if (Array.isArray(window.__shotTaken) && window.__shotTaken.includes(name)) return true;
			await sleep(50);
		}
		errors.push(`${name}: the capture driver did not answer within ${TAKE_TIMEOUT_MS} ms`);
		return false;
	}

	async function settle(extraMs = AFTER_INERT_MS) {
		const t0 = performance.now();
		while (!settled() && performance.now() - t0 < SETTLE_MAX_MS) await frames(2);
		await sleep(extraMs);
		await frames(2);
	}

	// ── The student's input path for the extras ─────────────────────────
	const from = new THREE.Vector3(hand === 'left' ? -0.2 : 0.2, 1.0, -0.3);
	const up = new THREE.Vector3(0, 1, 0);
	const local = new THREE.Vector3();
	const m = new THREE.Matrix4();
	const quat = new THREE.Quaternion();
	function pointer() {
		return lesson.stage.interactions.pointers.find((p) => {
			const s = p.controller.userData.xrInputSource;
			return s && s.handedness === hand;
		});
	}
	function aimAt(world) {
		const d = window.xrdevice.controllers[hand];
		local.copy(world);
		player.updateMatrixWorld(true);
		player.worldToLocal(local);
		m.lookAt(from, local, up);
		quat.setFromRotationMatrix(m);
		d.position.set(from.x, from.y, from.z);
		d.quaternion.set(quat.x, quat.y, quat.z, quat.w);
	}
	async function press(getPoint, hovered, label) {
		const d = window.xrdevice && window.xrdevice.controllers[hand];
		if (!d) return errors.push(`${label}: no emulated controller`) && false;
		for (let i = 0; i < HOVER_FRAMES; i++) {
			const p = getPoint();
			if (!p) break;
			aimAt(p);
			await frames(1);
			if (hovered()) {
				d.updateButtonValue('trigger', 1);
				await frames(3);
				d.updateButtonValue('trigger', 0);
				await frames(4);
				return true;
			}
		}
		errors.push(`${label}: never hovered`);
		return false;
	}
	function barPress(id) {
		const interactions = lesson.stage.interactions;
		const t = interactions.targets.find((x) => x.id === id);
		if (!t) return Promise.resolve(errors.push(`bar ${id}: no target`) && false);
		return press(
			() => t.mesh.localToWorld(new THREE.Vector3(t.rect.x, t.rect.y, 0)),
			() => {
				const p = pointer();
				return !!p && p.hover === t && interactions._usableNow(t);
			},
			`bar ${id}`,
		);
	}
	function panelPress(handle, id) {
		return press(
			() => lesson.stage.targetPoint(id),
			() => {
				const p = pointer();
				return !!p && p.hoverPanel === handle && p.hoverPanelId === id && !handle.panel.disabled;
			},
			`panel ${id}`,
		);
	}

	async function extras() {
		extrasDone = true;
		const { stage } = lesson;
		if (await barPress('calm')) {
			await settle();
			lastKey = keyOf(state());
			await take('calm');
			await panelPress(stage.calmPanel, 'calm-continue');
			await settle();
		}
		if (await barPress('menu')) {
			await settle();
			lastKey = keyOf(state());
			await take('menu');
			await panelPress(stage.menuPanel, 'menu-continue');
			await settle();
		}
		if (await barPress('skip')) {
			await frames(6);
			await take('skip-armed');
			await sleep(SKIP_DISARM_MS);
			if (stage.bar.isSkipArmed && stage.bar.isSkipArmed()) errors.push('skip-armed: the bar did not disarm within 5.6 s');
		}
		lastKey = keyOf(state());
	}

	/** Menu -> "start this scene again": the scene's first step runs again
	 *  and the scene's world is back in its first state (UI-51). */
	async function restartTest(which) {
		restartsDone.add(which);
		const { stage, engine, world1 } = lesson;
		const from = state().step;
		const firstStep = RESTARTS[which].first;
		const check = { id: which, from, pass: false, problems: [] };
		checks.push(check);
		if (!(await barPress('menu'))) {
			check.problems.push('menu press failed');
			return;
		}
		await settle();
		if (!(await panelPress(stage.menuPanel, 'menu-restart'))) {
			check.problems.push('menu-restart press failed');
			return;
		}
		const t0 = performance.now();
		while (performance.now() - t0 < 8000) {
			await frames(2);
			const cur = engine.current;
			// A scene whose first step IS the restart point (S5-05) must show the NEW record's page.
			if (cur && cur.step === firstStep && stage.shown && !isWorldFadeRunning() && (from !== firstStep || cur.record.pages >= 1)) break;
		}
		await settle();
		const cur = engine.current;
		const s = getSessionState();
		const rec = engine.records.filter((r) => r.id === from && (from !== firstStep || r.status === 'restarted')).pop();
		if (!cur || cur.step !== firstStep) check.problems.push(`step after restart: ${cur ? cur.step : 'none'} (want ${firstStep})`);
		if (cur && cur.record.pages !== 1) check.problems.push(`first step shows page ${cur.record.pages}`);
		if (s.mode !== 'running') check.problems.push(`session mode ${s.mode}`);
		if (!rec || rec.status !== 'restarted') check.problems.push(`record of ${from}: ${rec ? rec.status : 'missing'} (want restarted)`);
		if (which === 'restart') {
			if (world1.timeMode !== 'stopped') check.problems.push(`time mode ${world1.timeMode} (want stopped)`);
			const strip = (stage.strip.report().fit || []).find((f) => f.id === 'row1');
			if (!strip || strip.text.indexOf(STRINGS['STRIP.fld.time.1']) < 0) check.problems.push(`strip time value not "stopped": ${strip ? strip.text : 'no strip'}`);
			for (const name of ['Cockpit_ScanPlate', 'Cockpit_StainButton', 'Cockpit_PlateletBars', 'Cockpit_DensityLever', 'Cockpit_TracerButton']) {
				const o = globals.scene.getObjectByName(name);
				let vis = !!o;
				for (let x = o; x && vis; x = x.parent) if (!x.visible) vis = false;
				if (vis) check.problems.push(`${name} still visible`);
			}
		} else if (which === 'restart2' || which === 'restart3' || which === 'restart4') {
			previewRestartChecks(which, check);
			if (lesson.u01room) u01RestartChecks(which, check);
		} else if (/u$/.test(which)) {
			u01RestartChecks(which, check);
		} else {
			if (world1.root.visible) check.problems.push('the artery is still shown');
			if (stage.monitor.group.visible) check.problems.push('the monitor is shown (Scene 0 shows it from S0-04)');
			if (stage.magDial.group.visible) check.problems.push('the magnification dial is shown');
		}
		check.pass = check.problems.length === 0;
		check.after = { step: cur ? cur.step : null, mode: s.mode };
		console.log(`[QA_CHECK] ${JSON.stringify(check)}`);
		lastKey = keyOf(state());
		if (capture) await take(which);
	}

	function visibleByName(name) {
		const o = globals.scene.getObjectByName(name);
		if (!o) return false;
		for (let x = o; x; x = x.parent) if (!x.visible) return false;
		return true;
	}
	/** After "start this scene again" in Scenes 2-4: the scene's world and
	 *  devices are back in the state of its first step (UI-51). */
	function previewRestartChecks(which, check) {
		const pv = lesson.preview;
		if (!pv) return check.problems.push('no preview on this page');
		const want = (cond, msg) => {
			if (!cond) check.problems.push(msg);
		};
		check.state = {};
		if (which === 'restart2') {
			const w = pv.world2;
			const st = w.state;
			check.state = { ...st };
			want(st.mark === 0, `age mark ${st.mark} (want 0)`);
			want(!st.blockOn, 'the window block is still lifted');
			want(!st.cellBlock, 'the cell block is still shown');
			want(pv.devices2.ageDial.index === 0, `age dial index ${pv.devices2.ageDial.index} (want 0)`);
			const ww = globals.scene.getObjectByName('UI_Callout_WallWindow');
			check.state.calloutVisible = !!ww && visibleByName('UI_Callout_WallWindow');
			const win = w.s2 && w.s2.group;
			want(!(win && w.s2.ldl && (w.s2.ldl.wall.visible || w.s2.ldl.blood.visible)), 'LDL beads visible');
			want(['FLOWING', 'IDLE', 'READY', 'DONE'].includes(st.mono) || !st.mono, `white-cell task state ${st.mono}`);
		} else if (which === 'restart3') {
			const st = pv.world3.state;
			check.state = { ...st };
			want(st.stage === 'READY', `clot stage ${st.stage} (want READY)`);
			want(!(st.T > 0), `clot time ${st.T} min (want 0)`);
			want(!(st.tear > 0), `tear open ${st.tear} (want 0)`);
			want(pv.devices3.replayDial.dial.index === 0, `replay dial index ${pv.devices3.replayDial.dial.index} (want 0)`);
			want(!visibleByName('Cockpit_ScanPlate3'), 'scan plate 3 still visible');
			want(!visibleByName('Cockpit_ClockDial'), 'clock dial visible');
		} else if (which === 'restart4') {
			const st = pv.world4.state;
			check.state = { stage: st.stage, exhibit: st.exhibit, catheter: st.catheter };
			want(st.stage === 'blocked', `model stage ${st.stage} (want blocked)`);
			want(st.exhibit === 'screen', `exhibit ${st.exhibit} (want screen)`);
			const c = st.catheter || {};
			check.state.catheterMode = c.mode;
			want(!c.mode, `catheter mode ${c.mode} (want none)`);
			want(!visibleByName('Cockpit_PressureGauge') && !(pv.world4.catheter.gauge.group.visible), 'pressure gauge visible');
		}
		return 0;
	}

	/** Update 01: after "start this scene again" the room is back in the
	 *  state of the scene's first step (UI-51): lens closed, nothing armed,
	 *  the cutaway and the hearts in that step's state, the build reset. */
	function u01RestartChecks(which, check) {
		const R = lesson.u01room;
		if (!R) return check.problems.push('no model room on this page');
		const rep = R.report();
		const want = (cond, msg) => {
			if (!cond) check.problems.push(msg);
		};
		check.room = { cutaway: rep.cutaway, heart: rep.heart, lens: rep.lens, inRoom: rep.inRoom, visible: rep.visible, kit: rep.kit, magnifier: { open: rep.magnifier.open, enabled: rep.magnifier.enabled, marked: rep.magnifier.marked }, hearts: rep.hearts };
		want(!R.magnifier.isOpen && !visibleByName(R.barrel.group.name || '__none__'), 'the lens is still open');
		want(!rep.magnifier.enabled, 'magnifier stations still offered');
		// QA m-8 (T-007 Wave C): a restart starts with nothing selected; «Бодит цус» is off after any restart
		// and not offered again before S0-09.cap.3 when Scene 0 restarts (SCENES U.15).
		check.room.trueBlood = rep.trueBlood;
		want(!(rep.hearts && rep.hearts.selected), `heart still selected: ${rep.hearts && rep.hearts.selected}`);
		want(!(rep.trueBlood && rep.trueBlood.on), '«Бодит цус» still on');
		if (which === 'restart0u') {
			want(rep.heart === 'a', `heart state ${rep.heart} (want a)`);
			want(!(rep.trueBlood && rep.trueBlood.offered), '«Бодит цус» still offered at S0-01');
		} else if (which === 'restart2u') {
			want(rep.inRoom && rep.visible, 'the room is not shown at S2-02');
			want(rep.cutaway === 'age15', `cutaway ${rep.cutaway} (want age15 at S2-02)`);
			want(!visibleByName('Cockpit_AgeDial'), 'the age dial is shown at S2-02');
		} else if (which === 'restart3u') {
			want(rep.inRoom && rep.visible, 'the room is not shown at S3-01');
			want(rep.cutaway === 'today', `cutaway ${rep.cutaway} (want today at S3-01)`);
			want(rep.heart === 'a', `heart state ${rep.heart} (want a)`);
			want(!visibleByName('Cockpit_TimeDialS312'), 'the S3-12 time dial is still shown');
		} else if (which === 'restart4') {
			want(['blocked', 'redClot'].includes(rep.cutaway), `cutaway ${rep.cutaway} (want the blocked model at S4-01)`);
		} else if (which === 'restart5u') {
			const k = rep.kit || {};
			want(!k.done && !(k.step > 0), `build kit not reset: ${JSON.stringify(k).slice(0, 160)}`);
			const shown = ['cholesterol', 'white', 'platelets', 'fibrin', 'red'].filter((key) => visibleByName(`Model_BuildPiece_${key}`));
			want(!shown.length, `build pieces still shown: ${shown.join(', ')}`);
		}
		return 0;
	}

	/** `qa=pausemenu`: in C1-01 (and on C2-01's first page), once "continue" has appeared, "Back to
	 *  menu" -> "continue": the pause and its "continue" must still be
	 *  there (a calm pause ends only by its own "continue" or the skip). */
	async function pauseMenuTest(st, want = 'calm-continue') {
		const id = st.step === 'C1-01' ? 'pausemenu' : `pausemenu-${st.step}`;
		restartsDone.add(id);
		const { stage } = lesson;
		const check = { id, from: st.step, want, pass: false, problems: [] };
		checks.push(check);
		if (!(await barPress('menu'))) return check.problems.push('menu press failed');
		await settle();
		if (!(await panelPress(stage.menuPanel, 'menu-continue'))) return check.problems.push('menu-continue press failed');
		await sleep(1500);
		await frames(4);
		const s = getSessionState();
		const cp = stage.calmPanel;
		const ids = cp.mesh.visible ? (cp.panel.buttons || []).map((b) => b.id) : [];
		const cur = lesson.engine.current;
		check.after = { step: cur ? cur.step : null, mode: s.mode, calmPanelVisible: cp.mesh.visible, buttons: ids, shown: stage.shown ? stage.shown.kind : null };
		if (s.mode !== 'pause') check.problems.push(`session mode ${s.mode} after the menu's continue (want pause)`);
		if (!ids.includes(want)) check.problems.push(`no "${want}" on screen: the step waits for a press the student cannot make (only "Skip step" leaves)`);
		check.pass = check.problems.length === 0;
		console.log(`[QA_CHECK] ${JSON.stringify(check)}`);
		lastKey = keyOf(state());
		if (capture) await take('pausemenu');
		// Recovery so the run goes on: the student's only way out is "Skip step".
		if (!check.pass && s.mode === 'running' && !ids.includes(want)) {
			await barPress('skip');
			await sleep(800);
			await barPress('skip');
			await frames(10);
			const cur2 = lesson.engine.current;
			check.recoveredBySkip = { step: cur2 ? cur2.step : null, mode: getSessionState().mode };
		}
		return 0;
	}

	/** `qa=pauseskip`: in C1-01 and C2-01 (mode 'pause'), "Skip step" twice
	 *  on the bar: the pause must end at once, recorded `skipped`, the log
	 *  `pause_skipped` (SCENES C1-01 "Skip"; UI-25). */
	async function pauseSkipTest(st) {
		restartsDone.add(`pauseskip-${st.step}`);
		const check = { id: `pauseskip-${st.step}`, from: st.step, pass: false, problems: [] };
		checks.push(check);
		const { stage, engine } = lesson;
		const t = stage.interactions.targets.find((x) => x.id === 'skip');
		check.before = { enabled: t ? (typeof t.enabled === 'function' ? t.enabled() : t.enabled) : null, mode: getSessionState().mode };
		if (!(await barPress('skip'))) check.problems.push('first skip press: never hovered or not usable');
		await sleep(800);
		if (!(await barPress('skip'))) check.problems.push('second skip press: never hovered or not usable');
		const t0 = performance.now();
		while (performance.now() - t0 < 4000) {
			await frames(2);
			const cur = engine.current;
			if (!cur || cur.step !== st.step) break;
		}
		const rec = engine.records.filter((r) => r.id === st.step).pop();
		const key = st.step === 'C1-01' ? 'pause1' : 'pause2';
		check.after = { step: engine.current ? engine.current.step : null, mode: getSessionState().mode, status: rec ? rec.status : null, log: lesson.log.data[key] };
		if (!rec || rec.status !== 'skipped') check.problems.push(`record ${rec ? rec.status : 'missing'} (want skipped)`);
		if (lesson.log.data[key] !== 'pause_skipped') check.problems.push(`log ${key} = ${lesson.log.data[key]} (want pause_skipped)`);
		check.pass = check.problems.length === 0;
		console.log(`[QA_CHECK] ${JSON.stringify(check)}`);
		lastKey = keyOf(state());
		return 0;
	}

	/** Preview extras: the calm view (and once the menu) inside Scenes 2-4. */
	async function sceneExtras(st) {
		previewExtras.add(st.step);
		const { stage } = lesson;
		if (await barPress('calm')) {
			await settle();
			lastKey = keyOf(state());
			await take('calm');
			await panelPress(stage.calmPanel, 'calm-continue');
			await settle();
		}
		if (st.step === 'S4-04' && (await barPress('menu'))) {
			await settle();
			lastKey = keyOf(state());
			await take('menu');
			await panelPress(stage.menuPanel, 'menu-continue');
			await settle();
		}
		lastKey = keyOf(state());
	}

	async function handle() {
		await settle(state().pageType === 'watch' && !state().content ? WATCH_WAIT_MS : AFTER_INERT_MS);
		const st = state();
		const key = keyOf(st);
		lastKey = key;
		if (capture && wanted(st) && !captured.has(key)) {
			captured.add(key);
			await take();
		}
		captured.add(key);
		if (capture && !extrasDone && st.step === 'S1-02' && st.pages === 1 && st.mode === 'running') await extras();
		// `qa=s3continue`: the driver of scene-play.js knows the S3-01 choice
		// buttons only; with the `s3=diagram` preset the page has ONE button,
		// "continue" (scene3.js), which this presses by the student's path.
		if (qa.has('s3continue') && st.step === 'S3-01' && st.mode === 'running' && st.kind !== '-') {
			const h = lesson.stage.handles[st.kind];
			const ids = h && h.mesh.visible ? (h.panel.buttons || []).map((b) => b.id) : [];
			if (ids.includes('continue') && !ids.includes('s3-scene')) {
				await settle();
				if (await panelPress(h, 'continue')) checks.push({ id: 's3continue', from: 'S3-01', pass: true, problems: [] });
			}
		}
		if (qa.has('pauseskip') && (st.step === 'C1-01' || st.step === 'C2-01') && st.mode === 'pause' && !restartsDone.has(`pauseskip-${st.step}`)) await pauseSkipTest(st);
		if (qa.has('pausemenu') && !restartsDone.has('pausemenu') && st.step === 'C1-01' && st.mode === 'pause' && pauseButtons('pause').includes('calm-continue')) await pauseMenuTest(st);
		// C2-01 (two pages): the same test on its first page, whose button
		// turns the page ('pause-next'; QA M-1 named the same code path).
		if (qa.has('pausemenu') && !restartsDone.has('pausemenu-C2-01') && st.step === 'C2-01' && st.mode === 'pause' && pauseButtons('pause').includes('pause-next')) await pauseMenuTest(st, 'pause-next');
		if (capture && lesson.preview && st.mode === 'running' && st.pages === 1 && ['S2-01', 'S3-03', 'S4-04'].includes(st.step) && !previewExtras.has(st.step)) await sceneExtras(st);
		if (st.mode === 'running' && st.pages === 1) {
			for (const [which, r] of Object.entries(RESTARTS)) if (qa.has(which) && !restartsDone.has(which) && st.step === r.at) await restartTest(which);
		}
		paused = false;
	}

	frameHooks.push((delta) => {
		for (let i = waiting.length - 1; i >= 0; i--) {
			if (--waiting[i].left <= 0) {
				waiting[i].resolve();
				waiting.splice(i, 1);
			}
		}
		if (!lesson) return;
		if (!busy && lesson.started) {
			const st = state();
			const key = keyOf(st);
			if (key !== lastKey && wanted(st) && !captured.has(key)) {
				paused = true;
				busy = handle()
					.catch((err) => errors.push(`capture: ${err && err.message ? err.message : err}`))
					.finally(() => {
						busy = null;
						paused = false;
					});
			} else lastKey = key;
		}
		if (paused) return;
		for (let i = 0; i < sceneHooks.length; i++) sceneHooks[i](delta);
	});

	return {
		sceneHooks,
		async idle() {
			while (busy) await busy;
		},
		report: () => ({ count, pages, errors, checks }),
	};
}
