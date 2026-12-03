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
 * Names: <NN>-<step>-p<page>[-<what>], e.g. 07-S0-04-p2, 23-S1-02-p1-calm.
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
	/** `qa=restart` / `qa=restart0`: "Back to menu" -> "start this scene
	 *  again" at S1-03 page 1 (Scene 1) or S0-05 page 1 (Scene 0); the
	 *  driver then plays the scene again from its first step. */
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

	function keyOf(st) {
		return `${st.step}|${st.pages}|${st.kind}|${idOf(st.content)}|${st.mode}`;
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
		const name = `${String(count).padStart(2, '0')}-${st.step}-p${st.pages}${suffix ? `-${suffix}` : ''}`;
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
		const firstStep = which === 'restart0' ? 'S0-01' : 'S1-01';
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
			if (cur && cur.step === firstStep && stage.shown && !isWorldFadeRunning()) break;
		}
		await settle();
		const cur = engine.current;
		const s = getSessionState();
		const rec = engine.records.filter((r) => r.id === from).pop();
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
		} else {
			if (world1.root.visible) check.problems.push('the artery is still shown');
			if (stage.monitor.group.visible) check.problems.push('the monitor is shown (Scene 0 shows it from S0-04)');
			if (stage.magDial.group.visible) check.problems.push('the magnification dial is shown');
		}
		check.pass = check.problems.length === 0;
		check.after = { step: cur ? cur.step : null, mode: s.mode };
		lastKey = keyOf(state());
		if (capture) await take(which);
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
		if (st.mode === 'running' && st.pages === 1) {
			if (qa.has('restart') && !restartsDone.has('restart') && st.step === 'S1-03') await restartTest('restart');
			if (qa.has('restart0') && !restartsDone.has('restart0') && st.step === 'S0-05') await restartTest('restart0');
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
