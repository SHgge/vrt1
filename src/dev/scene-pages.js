/**
 * @file `?dev=pages` - preview of the Scene 2-3 pages (owner: lesson-designer;
 * T-006 step 1b; contract: src/dev/scene-blank.js): Scenes 2-5.
 *
 * Dev only: loaded by src/dev/boot.js for `?dev=pages`, never part of the
 * student build. It builds the six reading layouts of the stage, the label
 * strip and the control bar, renders EVERY page of `PREVIEW_PAGES`
 * (src/ui/story-pages.js) once at boot and records the fit of every line
 * (the `audit:text-fits` rule: 90 % of its block), then shows one page.
 *
 * Options (params.query): `page=<id>` the page shown (default the first);
 * `n=<index>` the same by index. Trigger / key N = next page, P = previous.
 * The report (`devScene`) holds { shown, pages, overflow: [{ id, lines }] }.
 */
import {
	ZONES,
	createCaption,
	createControlBar,
	createFigurePage,
	createFullPanel,
	createLabelStrip,
} from '../ui/layouts.js';
import { ageClock, stripContent } from '../scenes/strip-values.js';
import { createCardPanel, createQuestionPanel, createSystemPanel } from '../ui/read-layouts.js';
import { PLAQUE_STATES_S1 } from '../ui/story-pictures.js';
import { PREVIEW_PAGES } from '../ui/story-pages.js';
import { PREVIEW_PAGES_45 } from '../ui/story-pages-45.js';
import { STRINGS } from '../lesson/strings.js';
import { fontReady } from '../ui/font.js';

/** Example run lengths of S1 F.2 (the sim's are used in the lesson). */
const EXAMPLE_RUNS = [
	{ years: 10, seconds: 6 },
	{ years: 10, seconds: 6 },
	{ years: 10, seconds: 6 },
	{ years: 7, seconds: 4.2 },
];

const ALL_PAGES = [...PREVIEW_PAGES, ...PREVIEW_PAGES_45];

export function startDevScene(globals, _frameHooks, options) {
	const { scene } = globals;
	const q = (options.params && options.params.query) || {};
	const launchMesh = scene.getObjectByName('UI_LaunchPanel');
	if (launchMesh) {
		launchMesh.visible = false;
		launchMesh.layers.set(31);
	}
	const handles = {
		caption: createCaption({ scene }),
		full: createFullPanel({ scene }),
		figure: createFigurePage({ scene }),
		question: createQuestionPanel({ scene }),
		cards: createCardPanel({ scene }),
		system: createSystemPanel({ scene }),
	};
	const strip = createLabelStrip({ scene, zone: ZONES.labelStrip });
	const bar = createControlBar({ scene, zone: ZONES.controlBar });
	bar.setContent({ words: { menu: STRINGS['BAR.btn.1'], calm: STRINGS['BAR.btn.2'], skip: STRINGS['BAR.btn.3'] } });

	const lapse = ageClock(EXAMPLE_RUNS);
	const env = { panel: handles.figure.panel, lapse, K: 45, capUm: PLAQUE_STATES_S1[4].capUm };
	const ids = ALL_PAGES.map(([id]) => id);
	let index = Math.max(0, ids.indexOf(q.page));
	if (q.n !== undefined && Number.isFinite(Number(q.n))) index = Math.min(ids.length - 1, Math.max(0, Number(q.n)));

	const results = [];
	let shown = null;
	function show(i) {
		for (const h of Object.values(handles)) h.setContent(null);
		const [id, build] = ALL_PAGES[i];
		const page = build(env);
		handles[page.kind].setContent(page.content);
		shown = { index: i, id, kind: page.kind, pmag: page.content.pmag || null };
		strip.setContent(
			stripContent({ mag: 20000, time: id.startsWith('S2-03.cap') ? 'lapse' : 'stopped', N: 520, lapse, note: STRINGS['NOTE.note.27'] }),
		);
	}

	const ready = fontReady.then(() => {
		// Every page once: draw, then read its fit records.
		ALL_PAGES.forEach(([id, build]) => {
			let page;
			try {
				page = build(env);
			} catch (err) {
				results.push({ id, error: String(err && err.message) });
				return;
			}
			const h = handles[page.kind];
			h.setContent(page.content);
			const r = h.report();
			results.push({ id, kind: page.kind, overflow: r.overflow, fit: r.fit.filter((f) => !f.fits) });
			h.setContent(null);
		});
		show(index);
		return true;
	});

	window.addEventListener('keydown', (e) => {
		if (e.key === 'n' || e.key === 'N') show((shown.index + 1) % ids.length);
		if (e.key === 'p' || e.key === 'P') show((shown.index + ids.length - 1) % ids.length);
	});

	return {
		ready,
		report: () => ({
			name: 'pages',
			shown,
			pages: results.length,
			errors: results.filter((r) => r.error),
			overflow: results.filter((r) => r.overflow && r.overflow.length).map((r) => ({ id: r.id, lines: r.fit })),
			strip: strip.report ? strip.report().overflow : null,
		}),
	};
}
