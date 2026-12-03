/**
 * @file `?dev=text` - the DC-UI-01 text ladder (owner: lesson-designer;
 * T-005 step 1a; UI_RULES K.2 DC-UI-01, C.1, C.2a, C.4, UI-95).
 *
 * Dev only: loaded by src/dev/boot.js for `?dev=text`, never part of the
 * student build. It sends NOTHING to the Mac (no report POST, no hello use):
 * its report goes only into the shot report (`devScene`).
 *
 * Pages (trigger of either controller = next page; keys N / P on the desktop;
 * `page=<name>` starts there):
 *   ladder    one full panel in zone P: the same SCRIPT sentence at BODY 1.8
 *             (the fail branch), BODY 1.6 and STRIP 1.4, a line of capitals
 *             Ө/О, Ү/У at BODY 1.6, BIG 3.0 and TITLE 2.4 lines, the
 *             fit-check line (3 digits and the four test capitals) at SMALL
 *             1.2 and at R4's floor 1.0; the size in degrees at the right
 *   caption   the value caption S0-06.cap.5 at the wall-work place and the
 *             caption S1-07.cap.1 (`btn: tap`, button and hint line shown)
 *   caption2  S1-01.cap.3 (value caption, `btn: next`) and S1-08.cap.1 (a
 *             new term in weight 700)
 *   explain   full panel S0-02: TITLE, two BODY lines, the hint line, two
 *             buttons (a one-word label at 2.4 beside sentences at 1.6)
 *   figure    figure page: a still picture with its foot (UI-31), S1-05.pan.1
 *   canvas    the same two lines at BODY 1.6 on three canvases with mipmaps:
 *             1024, 1280 and 2048 texels across 0.96 m (UI-38)
 * On every page: the label strip (zone L) and the control bar (zone C); on
 * `ladder` the strip shows the worst row 1 the build can produce.
 *
 * Options (params.query): page=<name>; dist=1.75 (every panel on a 1.75 m
 * shell, same angles); ladder=up (every class one step up: the DC-UI-01 fail
 * branch); fit=<3 digits> (fixed fit-check number; random otherwise, 482 in
 * shot mode).
 */
import {
	COLORS,
	SHELL_RADIUS,
	baselineIn,
	degToMetres,
	drawLine,
	placeOnShell,
	setSizeLadder,
} from '../ui/text.js';
import { META, STRINGS, TEMPLATES, fill, lines } from '../lesson/strings.js';
import {
	ZONES,
	createCaption,
	createControlBar,
	createFigurePage,
	createFullPanel,
	createLabelStrip,
} from '../ui/layouts.js';
import {
	fontCss,
	fontReady,
	fontStatus,
	measureFontMetrics,
} from '../ui/font.js';
import { Panel } from '../ui/panel.js';

const PAGES = ['ladder', 'caption', 'caption2', 'explain', 'figure', 'canvas'];
/** The ladder sentence: one SCRIPT line with ө, о, ү and у (NOTE.note.2). */
const SENTENCE_ID = 'NOTE.note.2';
/** A line with the four test capitals Ө О Ү У (S0-01.pan.1, line 2). */
const CAPITALS_ID = 'S0-01.pan.1';
/** Capital height of the bundled font in em (src/ui/font.js). */
const CAP_EM = 0.728;

function randomFit() {
	return String(100 + Math.floor(Math.random() * 900));
}

/** Font of an arbitrary angle (the ladder's 1.0 and 1.8 are not classes). */
function fontAt(panel, deg, weight) {
	const px = degToMetres(deg, panel.distance) * panel.pxPerMetre;
	return {
		css: fontCss(px, weight),
		boldCss: fontCss(px, 700),
		px,
		cap: px * CAP_EM,
	};
}

function angleOf(panel, px) {
	const m = px / panel.pxPerMetre;
	return (2 * Math.atan(m / 2 / panel.distance) * 180) / Math.PI;
}

/** English instruction panel for the owner (dev text, system font). */
function createInstructions(dist) {
	const panel = new Panel({
		width: 0.96,
		height: 0.2,
		canvasW: 1024,
		canvasH: 213,
		distance: dist,
	});
	panel.mesh.name = 'DevText_Instructions';
	placeOnShell(panel.mesh, { elevation: 16.5, radius: dist });
	panel.mesh.scale.setScalar(dist / SHELL_RADIUS);
	return panel;
}

function drawInstructions(panel, page, extra) {
	panel.redraw(`${page}|${extra}`, (p) => {
		p.drawBackground(COLORS.raised);
		const ctx = p.ctx;
		ctx.fillStyle = COLORS.text;
		ctx.textAlign = 'left';
		ctx.textBaseline = 'alphabetic';
		const px = p.degPx(1.15);
		ctx.font = `500 ${px.toFixed(1)}px sans-serif`;
		const n = PAGES.indexOf(page) + 1;
		const rows = [
			`DC-UI-01 text ladder - page ${n} of ${PAGES.length}: ${page}. Trigger = next page.`,
			'Read each line aloud, top to bottom. Grey number = size in degrees.',
			'Note: errors, leaning in, О-Ө and У-Ү mix-ups, boxes, shimmer, effort.',
			extra,
		];
		rows.forEach((r, i) =>
			ctx.fillText(r, p.degPx(1), p.degPx(1.2) + px * 1.35 * (i + 0.8)),
		);
	});
}

/**
 * @param {object} globals
 * @param {Array<(delta: number) => void>} _frameHooks
 * @param {{ params: object, hello: Promise<unknown> | null }} options
 */
export function startDevScene(globals, _frameHooks, options) {
	const started = performance.now();
	const { scene } = globals;
	const q = (options.params && options.params.query) || {};
	const dist =
		Number(q.dist) > 0.5 && Number(q.dist) < 3 ? Number(q.dist) : SHELL_RADIUS;
	const ladderName = q.ladder === 'up' ? 'up' : 'base';
	setSizeLadder(ladderName);
	const fit = /^\d{3}$/.test(q.fit || '')
		? q.fit
		: options.params.shot
			? '482'
			: randomFit();
	let page = PAGES.includes(q.page) ? q.page : 'ladder';

	// The shell's launch panel stands in zone P: take it out of view and out
	// of the ray (layer 31 is neither rendered nor raycast).
	const launchMesh = scene.getObjectByName('UI_LaunchPanel');
	if (launchMesh) {
		launchMesh.visible = false;
		launchMesh.layers.set(31);
	}

	const k = dist / SHELL_RADIUS;
	const at = (zone) => ({ ...zone, radius: dist });
	const handles = {
		full: createFullPanel({
			scene,
			name: 'UI_FullPanel',
			zone: at(ZONES.fullPanel),
		}),
		figure: createFigurePage({
			scene,
			name: 'UI_FigurePage',
			zone: at(ZONES.fullPanel),
		}),
		caption: createCaption({
			scene,
			name: 'UI_Caption',
			zone: at(ZONES.caption),
		}),
		wall: createCaption({
			scene,
			name: 'UI_CaptionWallWork',
			zone: at(ZONES.captionWallWork),
		}),
		strip: createLabelStrip({ scene, zone: at(ZONES.labelStrip) }),
		bar: createControlBar({ scene, zone: at(ZONES.controlBar) }),
	};
	for (const h of Object.values(handles)) h.mesh.scale.setScalar(k);

	// The ladder: one full panel, drawn here (not a C.2a layout).
	const ladder = new Panel({
		width: 0.96,
		height: 0.48,
		canvasW: 1024,
		canvasH: 512,
	});
	ladder.mesh.name = 'UI_TextLadder';
	placeOnShell(ladder.mesh, at(ZONES.fullPanel));
	ladder.mesh.scale.setScalar(k);
	scene.add(ladder.mesh);
	const ladderRows = [];

	// Three canvases of DC-UI-01 / UI-38, 0.96 x 0.15 m each.
	const densities = [1024, 1280, 2048].map((texels, i) => {
		const p = new Panel({
			width: 0.96,
			height: 0.15,
			canvasW: texels,
			canvasH: Math.round(texels * (0.15 / 0.96)),
		});
		p.mesh.name = `UI_Density_${texels}`;
		placeOnShell(p.mesh, { yaw: 0, elevation: 6.5 - 7.5 * i, radius: dist });
		p.mesh.scale.setScalar(k);
		scene.add(p.mesh);
		return { texels, panel: p };
	});

	const info = createInstructions(dist);
	scene.add(info.mesh);

	// Worst row 1 of the strip (UI-52, J.9 ruling 4): magnification 20 000x,
	// scale 1 m=50 um, F = 10 000, every two-figure N of four digits.
	const worst = { values: null, mm: 0 };
	const sentence = lines(SENTENCE_ID)[0];
	const capitals = lines(CAPITALS_ID)[1];
	const fitLine = fill('S0-01.fld.1', { FIT: fit })[0];
	const floorLine = fill('S0-01.fld.1', {
		FIT: String(((Number(fit) + 317) % 900) + 100),
	})[0];

	function drawLadder() {
		ladder.redraw(`ladder|${fit}|${ladderName}`, (p) => {
			p.drawBackground();
			const D = p.degPx(1);
			const up = ladderName === 'up' ? 0.2 : 0;
			const rows = [
				{ deg: 3.0 + up, w: 700, cls: 'BIG', text: lines('S0-06.cap.5')[0] },
				{ deg: 2.4 + up, w: 700, cls: 'TITLE', text: STRINGS['S0-02.ttl.1'] },
				{ deg: 1.8, w: 500, cls: 'BODY fallback', text: sentence },
				{ deg: 1.6 + up, w: 500, cls: 'BODY', text: sentence },
				{ deg: 1.6 + up, w: 500, cls: 'BODY capitals', text: capitals },
				{ deg: 1.4 + up, w: 500, cls: 'STRIP', text: sentence },
				{ deg: 1.2 + up, w: 700, cls: 'SMALL fit-check', text: fitLine },
				{ deg: 1.0, w: 700, cls: 'floor 1.0', text: floorLine },
			];
			const tag = fontAt(p, 1.2, 500);
			let top = D * 0.6;
			ladderRows.length = 0;
			for (const r of rows) {
				const f = fontAt(p, r.deg, r.w);
				const h = f.px * 1.3;
				const base = baselineIn(top, h, f);
				const w = drawLine(p.ctx, r.text, D, base, f);
				drawLine(p.ctx, r.deg.toFixed(1), p.canvasW - D, base, tag, {
					align: 'right',
					color: COLORS.dim,
				});
				ladderRows.push({
					cls: r.cls,
					deg: Math.round(angleOf(p, f.px) * 1000) / 1000,
					weight: r.w,
					emPx: Math.round(f.px * 10) / 10,
					text: r.text,
					widthMm: Math.round((w / p.pxPerMetre) * 10000) / 10,
				});
				top += h + D * 0.12;
			}
		});
	}

	function drawDensities() {
		for (const { texels, panel } of densities) {
			panel.redraw(`density|${ladderName}`, (p) => {
				p.drawBackground();
				const D = p.degPx(1);
				const body = p.font('BODY');
				const pitch = D * 2.24;
				const top = (p.canvasH - 2 * pitch) / 2;
				drawLine(p.ctx, sentence, D, baselineIn(top, pitch, body), body);
				drawLine(
					p.ctx,
					capitals,
					D,
					baselineIn(top + pitch, pitch, body),
					body,
				);
				drawLine(
					p.ctx,
					String(texels),
					p.canvasW - D,
					baselineIn(top, pitch, body),
					p.font('SMALL'),
					{
						align: 'right',
						color: COLORS.dim,
					},
				);
			});
		}
	}

	const words = {
		menu: STRINGS['BAR.btn.1'],
		calm: STRINGS['BAR.btn.2'],
		skip: STRINGS['BAR.btn.3'],
	};

	function stripFor(name) {
		if (name === 'ladder')
			return { values: worst.values, note: longestNote().text };
		if (name === 'figure')
			return {
				values: [
					fill('STRIP.fld.mag', { MAG: '20 000' })[0],
					STRINGS['STRIP.fld.scale.1'],
					STRINGS['STRIP.fld.time.1'],
					fill('STRIP.fld.thin.1', { N: 310 })[0],
				],
				note: STRINGS['NOTE.note.28'],
			};
		if (name === 'caption' || name === 'explain')
			return {
				values: [
					fill('STRIP.fld.mag', { MAG: '20 000' })[0],
					STRINGS['STRIP.fld.scale.1'],
					STRINGS['STRIP.fld.time.1'],
					STRINGS['STRIP.fld.thin.2'],
				],
				note: STRINGS['NOTE.note.1'],
			};
		return {
			values: [
				fill('STRIP.fld.mag', { MAG: '20 000' })[0],
				STRINGS['STRIP.fld.scale.1'],
				fill('STRIP.fld.time.3', { F: '5 000' })[0],
				fill('STRIP.fld.thin.1', { N: 310 })[0],
			],
			note: fill('NOTE.note.23', { F: '5 000' })[0],
		};
	}

	let noteCache = null;
	/** The widest note row, filled with SCRIPT's example values. */
	function longestNote() {
		if (noteCache) return noteCache;
		const examples = { K: '100', KF: '10', F: '10 000', N: '1 100', R: '140' };
		let best = { id: null, text: '', mm: 0 };
		for (const id of Object.keys(META)) {
			if (META[id].kind !== 'note') continue;
			const text = META[id].placeholders ? fill(id, examples)[0] : STRINGS[id];
			const mm = handles.strip.measureRow1([text]);
			if (mm > best.mm) best = { id, text, mm };
		}
		noteCache = best;
		return best;
	}

	function picture(ctx, rect) {
		// Placeholder still: plasma haze and red cells at the picture's own
		// magnification (8 um x 8 800 = 70 mm on the panel). Dev drawing only.
		ctx.fillStyle = '#3a2a2c';
		ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
		const d = 8e-6 * 8800 * ladder.pxPerMetre;
		ctx.fillStyle = '#8c3b3b';
		ctx.strokeStyle = '#b55a55';
		ctx.lineWidth = 3;
		for (let i = 0; i < 9; i++) {
			const cx = rect.x + d * 0.8 + ((i * 137) % Math.max(1, rect.w - d * 1.6));
			const cy = rect.y + d * 0.7 + ((i * 59) % Math.max(1, rect.h - d * 2.2));
			ctx.beginPath();
			ctx.ellipse(cx, cy, d / 2, d / 2.6, (i * 0.7) % 3, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
		}
	}

	function show(name) {
		page = name;
		for (const h of [
			handles.full,
			handles.figure,
			handles.caption,
			handles.wall,
		])
			h.setContent(null);
		ladder.mesh.visible = name === 'ladder';
		for (const d of densities) d.panel.mesh.visible = name === 'canvas';
		if (name === 'ladder') drawLadder();
		if (name === 'canvas') drawDensities();
		if (name === 'caption') {
			handles.wall.setContent({
				value: lines('S0-06.cap.5')[0],
				lines: [lines('S0-06.cap.5')[1]],
				mark: META['S0-06.cap.5'].btn,
			});
			handles.caption.setContent({
				lines: lines('S1-07.cap.1'),
				mark: META['S1-07.cap.1'].btn,
				button: { id: 'hold', label: STRINGS['S1-07.btn.1'] },
				hint: STRINGS['S1-07.h1.1'],
			});
		}
		if (name === 'caption2') {
			const cap3 = fill('S1-01.cap.3', { F: '10 000' });
			handles.wall.setContent({
				value: cap3[0],
				lines: [cap3[1]],
				mark: META['S1-01.cap.3'].btn,
				button: { id: 'next', label: STRINGS['NAV.btn.1'] },
			});
			handles.caption.setContent({
				lines: lines('S1-08.cap.1'),
				mark: META['S1-08.cap.1'].btn,
				term: META['S1-08.cap.1'].newTerm,
				hint: null,
			});
		}
		if (name === 'explain') {
			handles.full.setContent({
				title: [STRINGS['S0-02.ttl.1']],
				body: lines('S0-02.pan.1'),
				hint: STRINGS['S0-02.h1.1'],
				buttons: [
					{ id: 'left', label: STRINGS['S0-02.btn.1'], side: 'left' },
					{ id: 'right', label: STRINGS['S0-02.btn.2'], side: 'right' },
				],
			});
		}
		if (name === 'figure') {
			const bar = 10e-6 * 8800 * ladder.pxPerMetre;
			handles.figure.setContent({
				picture: { key: 'dev-cells-8800', draw: picture },
				foot: {
					scale: fill('FOOT.fld.scale', { BAR: 10 })[0],
					mag: fill('FOOT.fld.mag', { PMAG: '8 800' })[0],
					barPx: bar,
				},
				lines: lines('S1-05.pan.1'),
				buttons: [{ id: 'next', label: STRINGS['NAV.btn.1'] }],
			});
		}
		handles.strip.setContent(stripFor(name));
		const extra =
			name === 'ladder'
				? `Fit-check number: ${fit}. Shell ${dist} m, sizes ${ladderName}.`
				: name === 'canvas'
					? 'Which of the three canvases (1024 / 1280 / 2048) reads sharpest?'
					: `Shell ${dist} m, sizes ${ladderName}. Strip and bar are always shown.`;
		drawInstructions(info, name, extra);
	}

	const next = (step) =>
		show(PAGES[(PAGES.indexOf(page) + step + PAGES.length) % PAGES.length]);
	const onSelect = () => next(1);
	// Both ray spaces are in the rig from the start (src/core/xr.js); a
	// trigger on either turns the page. The ray hits nothing of this scene.
	for (const name of ['Controller_Ray_0', 'Controller_Ray_1']) {
		const ray = scene.getObjectByName(name);
		if (ray) ray.addEventListener('selectstart', onSelect);
	}
	window.addEventListener('keydown', (e) => {
		if (e.key === 'n' || e.key === 'N') next(1);
		if (e.key === 'p' || e.key === 'P') next(-1);
	});

	let metrics = null;
	let stripCases = null;
	const ready = fontReady.then(() => {
		// Worst strip row 1, measured with the bundled font.
		const mag = fill('STRIP.fld.mag', { MAG: '20 000' })[0];
		const scale = STRINGS['STRIP.fld.scale.1'];
		const row = (f, n) => [
			mag,
			scale,
			fill('STRIP.fld.time.3', { F: f })[0],
			fill('STRIP.fld.thin.1', { N: n })[0],
		];
		const worstOf = (f, from, to) => {
			let best = { values: null, mm: 0 };
			for (let n = from; n <= to; n += 100) {
				const v = row(f, n);
				const mm = handles.strip.measureRow1(v);
				if (mm > best.mm) best = { values: v, mm };
			}
			return best;
		};
		const all = worstOf('10 000', 1000, 9900);
		worst.values = all.values;
		worst.mm = all.mm;
		stripCases = {
			limitMm: 608.4,
			'F 10 000, N 1000-9900 (build assert)': all,
			'F 10 000, N 1000-2200 (P25 max, SCRIPT)': worstOf('10 000', 1000, 2200),
			'F 5 000, N 1000-9900': worstOf('5 000', 1000, 9900),
			'F 10 000, N 310': {
				values: row('10 000', 310),
				mm: handles.strip.measureRow1(row('10 000', 310)),
			},
			'F 5 000, N 310 (default P100)': {
				values: row('5 000', 310),
				mm: handles.strip.measureRow1(row('5 000', 310)),
			},
		};
		const sample = Object.values(STRINGS).concat(
			Object.values(TEMPLATES).map((t) => t.replace(/\{[A-Za-z0-9_]+\}/g, '')),
		);
		metrics = {
			w500: measureFontMetrics(sample, 500),
			w700: measureFontMetrics(sample, 700),
		};
		handles.bar.setContent({ words });
		show(page);
		return fontStatus().ok;
	});

	return {
		ready,
		report: () => ({
			name: 'text',
			page,
			pages: PAGES,
			dist,
			ladder: ladderName,
			fit,
			font: fontStatus(),
			metrics,
			ladderRows: ladderRows.slice(),
			stripWorstRow1: {
				values: worst.values,
				mm: worst.mm,
				limitMm: 608.4,
				fits: worst.mm <= 608.4,
			},
			stripCases,
			longestNote: noteCache,
			panels: Object.fromEntries(
				Object.entries(handles).map(([key, h]) => [key, h.report()]),
			),
			ladderDraws: ladder.drawCount,
			sends: 'nothing (no POST, no hello use)',
			sinceStartMs: Math.round(performance.now() - started),
		}),
	};
}
