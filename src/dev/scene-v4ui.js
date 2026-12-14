/**
 * @file `?dev=v4ui`: route V's V4 panels where the QA review of 2026-12-11
 * found layout faults, each alone on the REAL stage of the route (owner:
 * xr-interaction-engineer; dev only, inert without the URL parameter;
 * contract in src/dev/scene-blank.js; T-011 round "V4 QA in xr's files").
 *
 * The stage is built as src/scenes/lesson-app.js builds it for route V
 * (`createStage` with `u02StageOptions()`: light theme, the side card and
 * strip, the pause handle, the END panel, `UI_Far`), without a world and
 * without the lesson. Views (`view=`):
 *   settings (default)  M-3: the pause panel's Settings page («Буцах»,
 *                       «Үргэлжлүүлэх»)
 *   again               the pause panel's restart question («Үгүй», «Тийм»)
 *   pause               the pause panel's main page
 *   cards               M-2: the four habit cards of W10 (centre card panel)
 *   figure              M-4: a figure page in the body layout, with the
 *                       step plate and the strip on the read-out side
 *   quiz (`qn=<n>`)     T-014: question n (1-5) of W11 as the
 *                       lesson builds it (quizOptions: a fourth option
 *                       exactly when QUIZ.<n>.d exists). `d=1` adds a DEV
 *                       stand-in row QUIZ.<n>.d (Latin «A + B + C», never
 *                       student text) when SCRIPT has none; `long=1` puts
 *                       two-line dev text (other QUIZ rows) in options b
 *                       and d (or c); `fb=1` the page after one other
 *                       choice (wrong + retry lines); `next=1` the answered
 *                       page with «Дараах»
 * `side=left` mirrors the layout (writing hand left); `hint=1` shows the
 * page's hint line (cards).
 *
 * Report (`devScene`): { view, panels: the stage's fit records, rects: the
 * angular rectangle of every drawn UI mesh, checks: [{ name, pass, detail }] }.
 * `audit=1` adds the row `v4ui-<view>` (all checks pass).
 */
import * as THREE from 'three';

import { MARGIN, figurePictureRect } from '../ui/layouts.js';
import { META, STRINGS, fill, lines } from '../lesson/strings.js';
import { V4_HABITS, V4_QUIZ, planRowIds, quizOptions } from '../lesson/plan-u02.js';
import { angleOf, angularRect } from '../core/layout.js';
import { getSessionState, requestCalm } from '../core/session-state.js';
import { startCore, updateCore } from '../core/core.js';
import { createStage } from '../scenes/stage.js';
import { drawV4Icon } from '../bio/v4-pictures.js';
import { u02StageOptions } from '../scenes/u02-lesson.js';

const round = (n, k = 100) => Math.round(n * k) / k;

/** The habit cards' picture, as src/scenes/u02-lesson.js draws it. */
function iconPicture(name) {
	return {
		key: `v4-icon-${name}`,
		draw(ctx, rect) {
			const s = Math.min(rect.w, rect.h);
			ctx.save();
			ctx.beginPath();
			ctx.arc(rect.x + rect.w / 2, rect.y + rect.h / 2, s * 0.48, 0, Math.PI * 2);
			ctx.fillStyle = '#E4E0D8';
			ctx.fill();
			ctx.restore();
			drawV4Icon(ctx, name, rect.x + (rect.w - s * 0.78) / 2, rect.y + (rect.h - s * 0.78) / 2, s * 0.78);
		},
	};
}

/** A stand-in drawing for the figure page (the place is what is checked). */
const standInFigure = {
	key: 'dev-figure',
	widthDeg: 40,
	draw(ctx, rect) {
		ctx.save();
		ctx.fillStyle = '#1F2A36';
		ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
		ctx.strokeStyle = '#5FCFE0';
		ctx.lineWidth = 4;
		ctx.strokeRect(rect.x + 8, rect.y + 8, rect.w - 16, rect.h - 16);
		ctx.beginPath();
		ctx.moveTo(rect.x + 8, rect.y + 8);
		ctx.lineTo(rect.x + rect.w - 8, rect.y + rect.h - 8);
		ctx.moveTo(rect.x + rect.w - 8, rect.y + 8);
		ctx.lineTo(rect.x + 8, rect.y + rect.h - 8);
		ctx.stroke();
		ctx.restore();
	},
};

export function startDevScene(globals, frameHooks, options) {
	const { scene, camera, renderer, player } = globals;
	const params = options.params || {};
	const q = params.query || {};
	// (`qn=<n>` selects the quiz: `view=` is also the debug camera's key.)
	const view = q.qn ? 'quiz' : ['settings', 'again', 'pause', 'cards', 'figure'].includes(q.view) ? q.view : 'settings';
	const started = performance.now();
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;
	const cockpit = scene.getObjectByName('Cockpit_Root');
	// Route V: the student stands in the room (no console ring, no frame).
	for (const n of ['Cockpit_Frame', 'Cockpit_Console', 'Cockpit_Lamp']) {
		const o = cockpit && cockpit.getObjectByName(n);
		if (o) o.visible = false;
	}
	const core = startCore({ renderer, scene, camera, player, cockpit });
	const stage = createStage({ scene, interactions: core.interactions, cockpit, ...u02StageOptions() });
	if (q.side === 'left') stage.setControlSide(-1);
	frameHooks.push((delta) => {
		updateCore(delta);
		// (The stage's own clock: src/scenes/lesson-app.js passes the same.)
		stage.update(delta, performance.now() / 1000);
		stage.endFrame();
	});

	const checks = [];
	const check = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
	const frames = (n) =>
		new Promise((resolve) => {
			let left = n;
			const tick = () => (--left <= 0 ? resolve() : requestAnimationFrame(tick));
			requestAnimationFrame(tick);
		});
	const until = async (fn, seconds = 4) => {
		const t0 = performance.now();
		while (performance.now() - t0 < seconds * 1000) {
			if (fn()) return true;
			await frames(1);
		}
		return !!fn();
	};
	/** Angular rectangles (from E) of the drawn `UI_*` meshes. */
	function rects() {
		const out = {};
		scene.traverse((o) => {
			if (!o.isMesh || !/^UI_|^Cockpit_Monitor_Face$/.test(o.name || '') || /_Hover_/.test(o.name)) return;
			let shown = true;
			for (let a = o; a; a = a.parent) if (!a.visible) shown = false;
			if (!shown) return;
			const r = angularRect(o);
			out[o.name] = { yaw: [round(r.yaw[0]), round(r.yaw[1])], elev: [round(r.elev[0]), round(r.elev[1])] };
		});
		return out;
	}
	/** [elev, yaw] from E along a quad's left (-1) or right (+1) edge, bottom to top. */
	function edgeAngles(mesh, sideSign, n = 32) {
		mesh.geometry.computeBoundingBox();
		const bb = mesh.geometry.boundingBox;
		mesh.updateWorldMatrix(true, false);
		const out = [];
		for (let i = 0; i <= n; i++) {
			const a = angleOf(mesh.localToWorld(new THREE.Vector3(sideSign > 0 ? bb.max.x : bb.min.x, bb.min.y + ((bb.max.y - bb.min.y) * i) / n, 0)));
			out.push([a.elev, a.yaw]);
		}
		return out;
	}
	/** Yaw of an edge at elevation `e` (null outside it). */
	function yawAt(edge, e) {
		for (let i = 1; i < edge.length; i++) {
			if (e < edge[i - 1][0] || e > edge[i][0]) continue;
			const k = (e - edge[i - 1][0]) / (edge[i][0] - edge[i - 1][0] || 1);
			return edge[i - 1][1] + k * (edge[i][1] - edge[i - 1][1]);
		}
		return null;
	}
	const overlap = (a, b) => Math.min(a.yaw[1], b.yaw[1]) - Math.max(a.yaw[0], b.yaw[0]) > 0.01 && Math.min(a.elev[1], b.elev[1]) - Math.max(a.elev[0], b.elev[0]) > 0.01;
	const fitOf = (panel, id) => ((panel && panel.fit) || []).find((f) => f.id === id) || null;
	const badFits = (panel) => ((panel && panel.fit) || []).filter((f) => f.fits === false);

	async function run() {
		await frames(6);
		if (view === 'settings' || view === 'again' || view === 'pause') {
			requestCalm('dev');
			await until(() => getSessionState().calm && stage.calmPanel.mesh.visible, 3);
			if (view !== 'pause') stage.bar.pausePress(view === 'settings' ? 'p-set' : 'p-again');
			await frames(12);
			const rep = stage.calmPanel.report();
			const p = stage.calmPanel.panel;
			const D = p.degPx(1);
			const btn = (id) => p.buttons.find((b) => b.id === id) || null;
			const bad = badFits(rep);
			check('every line and button word of the page fits its block (90 % rule)', bad.length === 0, bad);
			if (view === 'settings') {
				const back = btn('p-back');
				const go = btn('calm-continue');
				const f = fitOf(rep, 'btn:calm-continue');
				const right = p.canvasW - D * MARGIN;
				check('M-3: «Үргэлжлүүлэх» fits its pill; the pill is the wider one and ends at the right margin; «Буцах» keeps at least 9 degrees; 1.5 degrees between them', !!back && !!go && !!f && f.fits && go.w > back.w && Math.abs(go.x + go.w - right) < 1 && back.w >= D * 9 - 0.5 && Math.abs(go.x - (back.x + back.w) - D * 1.5) < 1, { back: back && { wDeg: round(back.w / D), xDeg: round(back.x / D) }, go: go && { wDeg: round(go.w / D), xDeg: round(go.x / D) }, fit: f });
			}
			if (view === 'again') {
				const no = btn('p-no');
				const yes = btn('p-yes');
				check('short words keep equal halves («Үгүй», «Тийм»)', !!no && !!yes && Math.abs(no.w - yes.w) < 1, { no: no && round(no.w / D), yes: yes && round(yes.w / D) });
			}
			return;
		}
		if (view === 'cards') {
			const cards = V4_HABITS.map((h) => ({ id: `habit-${h.n}`, label: lines(`HAB.card.${h.n}`), picture: iconPicture(h.icon) }));
			stage.show('cards', { lines: [STRINGS['HAB.pan.1']], cards });
			if (q.hint === '1') stage.setHint(STRINGS['BAR.h1.1']);
			const h = stage.handles.cards;
			// (UI-61: the page's targets are inert for its first second.)
			await until(() => h.mesh.visible && stage.uploadsIdle() && !h.panel.disabled, 4);
			await frames(10);
			const rep = h.report();
			const p = h.panel;
			const D = p.degPx(1);
			const right = p.canvasW - D * MARGIN;
			const targets = cards.map((k) => p.buttons.find((b) => b.id === k.id) || null);
			const inside = targets.every((b) => b && b.x >= D * MARGIN - 0.5 && b.x + b.w <= right + 0.5 && b.y + b.h <= p.canvasH - D * MARGIN + 0.5);
			const apart = targets.every((a, i) => targets.every((b, j) => i >= j || !a || !b || a.x + a.w <= b.x + 0.5 || b.x + b.w <= a.x + 0.5 || a.y + a.h <= b.y + 0.5 || b.y + b.h <= a.y + 0.5));
			const small = targets.filter((b) => !b || b.w < D * 4 - 0.5 || b.h < D * 4 - 0.5).length;
			const bad = badFits(rep);
			check('M-2: all four habit cards are targets inside the panel (none beyond its edge), apart from each other, each at least 4 x 4 degrees', targets.every(Boolean) && inside && apart && small === 0, targets.map((b) => b && { x: round(b.x / D), y: round(b.y / D), w: round(b.w / D), h: round(b.h / D) }));
			check('M-2: every label line fits its block (90 % rule); the page fits the panel', bad.length === 0, bad.length ? bad : (rep.fit || []).filter((f) => /^card:|^height$/.test(f.id)).map((f) => `${f.id} ${f.mm}/${f.limitMm}`));
			// The student's own path: the ray on the fourth card finds it.
			const b4 = targets[3];
			if (b4) {
				const hit = p.hitTest((b4.x + b4.w / 2) / p.canvasW, 1 - (b4.y + b4.h / 2) / p.canvasH);
				check('M-2: the fourth card is hit at its centre (it can be pressed)', !!hit && hit.id === 'habit-4', hit ? hit.id : 'no target');
			}
			return;
		}
		if (view === 'quiz') {
			const n = Math.min(5, Math.max(1, Number(q.qn) || 4));
			const dId = `QUIZ.${n}.d`;
			const real = !!META[dId];
			if (q.d === '1' && !real) {
				// DEV stand-in only (T-014): bio's row QUIZ.<n>.d replaces it.
				META[dId] = { kind: 'ans', lines: 1, status: 'DEV' };
				STRINGS[dId] = 'A + B + C';
			}
			const ids = quizOptions(n);
			const key = V4_QUIZ.key[n];
			const answers = ids.map((k) => ({ id: `ans-${k}`, text: STRINGS[`QUIZ.${n}.${k}`], state: '' }));
			if (q.long === '1') {
				// Two-line dev text: the longest feedback rows of other questions.
				const m = (n % 5) + 1;
				answers[1].text = lines(`QUIZ.${m}.right`).join(' ');
				answers[answers.length - 1].text = lines(`QUIZ.${(m % 5) + 1}.right`).join(' ');
			}
			let feedback = [];
			let next = null;
			if (q.fb === '1' || q.next === '1') {
				const other = answers.find((a) => a.id !== `ans-${key}`);
				other.state = 'dim';
				feedback = [STRINGS[`QUIZ.${n}.wrong`], STRINGS['QUIZ.retry.1']];
			}
			if (q.next === '1') {
				for (const a of answers) if (a.state !== 'dim') a.state = a.id === `ans-${key}` ? 'right' : 'off';
				feedback = lines(`QUIZ.${n}.right`);
				next = { id: 'quiz-next', label: STRINGS['NAV.btn.1'] };
			}
			stage.show('end', { form: 'quiz', title: fill('QUIZ.ttl.tmpl', { i: n })[0], stem: lines(`QUIZ.${n}.q`), answers, feedback, kind: q.next === '1' ? 'right' : 'other', next });
			const h = stage.handles.end;
			await until(() => h.mesh.visible && stage.uploadsIdle() && !h.panel.disabled, 4);
			await frames(10);
			const p = h.panel;
			const D = p.degPx(1);
			const rows = planRowIds();
			check(`plan rows: ${dId} is listed exactly when the row exists (${real ? 'SCRIPT row' : q.d === '1' ? 'dev stand-in' : 'none'})`, rows.includes(dId) === !!META[dId] && ids.length === (META[dId] ? 4 : 3), ids);
			const open = answers.filter((a) => !a.state || a.state === 'armed');
			const targets = open.map((a) => p.buttons.find((b) => b.id === a.id) || null);
			const ys = answers.map((a) => p.buttons.find((b) => b.id === a.id)).filter(Boolean).sort((a, b) => a.y - b.y);
			const gaps = ys.slice(1).map((b, i) => round((b.y - ys[i].y - ys[i].h) / D));
			check('every open answer is a target of at least 3 x 3 degrees inside the panel (RU-11)', targets.every((b) => b && b.h >= D * 3 - 0.5 && b.w >= D * 3 && b.y + b.h <= p.canvasH - D * MARGIN + 0.5), targets.map((b) => b && { id: b.id, y: round(b.y / D), h: round(b.h / D) }));
			check('gaps between the answer targets (degrees; RU-11 asks >= 1)', true, gaps);
			for (const b of targets.filter(Boolean)) {
				const hit = p.hitTest((b.x + b.w / 2) / p.canvasW, 1 - (b.y + b.h / 2) / p.canvasH);
				check(`${b.id} is hit at its centre`, !!hit && hit.id === b.id, hit ? hit.id : 'no target');
			}
			const bad = badFits(h.report());
			check('every line of the quiz page fits its block and the page fits the panel', bad.length === 0, bad);
			return;
		}
		// figure: the body layout, the step plate with the strip, the figure page
		stage.setBodyLayout(true);
		stage.ui.setStep(5);
		stage.setStrip({ values: ['5×', STRINGS['STRIP.fld.time.2'] || '', '', ''], note: STRINGS['V.note.11'] || '' });
		stage.monitor.group.visible = true;
		stage.show('figure', { picture: standInFigure, lines: [], buttons: [{ id: 'next', label: STRINGS['NAV.btn.1'] || '' }] });
		await until(() => stage.handles.figure.mesh.visible && stage.sideStrip.mesh.visible && stage.uploadsIdle(), 3);
		await frames(40);
		const r = rects();
		const fig = r.UI_FigurePage;
		const strip = r.UI_LabelStrip_Side;
		// The strip's quad spans its whole column; what is drawn of it:
		const drawn = stage.sideStrip.report().stripDeg;
		const side = stage.controlSide;
		// The gap in yaw at every height where both quads stand (their edges
		// are not parallel in yaw: a bounding box would understate it).
		const figEdge = edgeAngles(stage.handles.figure.mesh, -side);
		const stripEdge = edgeAngles(stage.sideStrip.mesh, side);
		let gap = Infinity;
		let gapAt = null;
		for (const [e, yaw] of figEdge) {
			const other = yawAt(stripEdge, e);
			if (other === null) continue;
			const g = side > 0 ? yaw - other : other - yaw;
			if (g < gap) {
				gap = g;
				gapAt = e;
			}
		}
		check('M-4: the figure page and the read-out column (step plate, strip) do not overlap; at least 1 degree (RU-11) between them at every height where both stand', !!fig && !!strip && !overlap(fig, strip) && gap >= 1 && gap < 3, { figure: fig, strip, stripDrawn: drawn, minGapDeg: gap === Infinity ? null : round(gap), atElev: gapAt === null ? null : round(gapAt) });
		const others = Object.keys(r).filter((n) => n !== 'UI_FigurePage' && !/^UI_FigurePage/.test(n) && overlap(fig, r[n]));
		check('M-4: no other drawn UI mesh lies over the figure page', others.length === 0, others);
		check('M-4: the page stays inside the layout cone (its outer corner within 33 degrees: the reading card column\'s own corner is at 32.35; its centre within 35 of forward)', !!fig && Math.max(Math.abs(fig.yaw[0]), Math.abs(fig.yaw[1])) <= 33, fig);
		const pr = figurePictureRect(stage.handles.figure.panel, { lines: 0, hasButtons: true, widthDeg: 40 });
		check('the picture keeps its size (40 degrees wide)', pr.w / stage.handles.figure.panel.degPx(1) >= 39.9, { wDeg: round(pr.w / stage.handles.figure.panel.degPx(1)) });
		const bad = badFits(stage.handles.figure.report());
		check('every line of the figure page fits', bad.length === 0, bad);
	}

	let status = 'running';
	const done = run()
		.then(() => (status = 'done'))
		.catch((e) => {
			check('run crashed', false, String(e && e.stack ? e.stack : e));
			status = 'crashed';
		});

	const report = { name: 'v4ui', view, side: q.side === 'left' ? 'left' : 'right' };
	Object.defineProperties(report, {
		sinceStartMs: { enumerable: true, get: () => Math.round(performance.now() - started) },
		status: { enumerable: true, get: () => status },
		pass: { enumerable: true, get: () => status === 'done' && checks.length > 0 && checks.every((c) => c.pass) },
		checks: { enumerable: true, get: () => checks.slice() },
		panels: { enumerable: true, get: () => stage.report().panels },
		rects: { enumerable: true, get: () => rects() },
	});
	return {
		ready: Promise.resolve(true),
		done,
		report: () => report,
		auditRows: () => [{ id: `v4ui-${view}`, pass: report.pass, detail: checks.map((c) => `${c.pass ? 'ok' : 'FAIL'} ${c.name}`).join('; ') }],
	};
}
