/**
 * @file Launch panel - Phase 0 shell (owner: lesson-designer).
 *
 * One full reading panel in its zone (UI_RULES zone P, 0.96 x 0.48 m,
 * 1024 x 512, centre 1.5 degrees below the eye line at 1.25 m) with the
 * lesson title and one button. Pulling the trigger on it (either hand) or
 * clicking it with the mouse is the first user gesture: it unlocks audio
 * and proves ray input. The real launch panel (LA rows of SCRIPT: "go on /
 * new student", the fit check) is built in T-005 wave 2B.
 *
 * Text waits for the bundled font (UI-36): until `fontReady` settles the
 * panel shows its empty opaque body and has no target.
 *
 * Scene name: UI_LaunchPanel.
 */
import { Panel } from './panel.js';
import { STRINGS } from '../lesson/strings.js';
import { fontReady } from './font.js';
import { placeOnShell } from './text.js';

/** Full panel of UI_RULES zone P (UI-38 reference canvas). */
const WIDTH = 0.96;
const HEIGHT = 0.48;
const CANVAS_W = 1024;
const CANVAS_H = 512;
/** Zone P, full panel: yaw 0, elevation -1.5 degrees, on the 1.25 m shell. */
const ELEVATION = -1.5;

/**
 * @param {{ scene: object, onLaunch: (controller: object|null) => void }} options
 * @returns {{ panel: Panel, setHover: (id: string|null) => void,
 *   setLaunched: () => void, isLaunched: () => boolean, dispose: () => void,
 *   ready: Promise<void> }}
 */
export function createLaunchPanel({ scene, onLaunch }) {
	const panel = new Panel({
		width: WIDTH,
		height: HEIGHT,
		canvasW: CANVAS_W,
		canvasH: CANVAS_H,
	});
	panel.mesh.name = 'UI_LaunchPanel';
	placeOnShell(panel.mesh, { elevation: ELEVATION });
	let launched = false;
	let fontSettled = false;

	function draw(p) {
		const D = p.degPx(1);
		const ctx = p.ctx;
		p.drawBackground();
		const big = p.font('BIG');
		const body = p.font('BODY');
		const title = p.font('TITLE');
		p.drawText(STRINGS.title, p.canvasW / 2, D * (1 + 3.9 / 2), {
			font: big.css,
		});
		p.drawText(STRINGS.shellNote, p.canvasW / 2, D * (5.5 + 2.24 / 2), {
			font: body.css,
		});
		const rowTop = p.canvasH - D * (1 + 4.5);
		if (launched) {
			p.drawText(STRINGS.ready, p.canvasW / 2, rowTop + D * 2.25, {
				font: title.css,
			});
			return;
		}
		ctx.font = title.css;
		const w = Math.max(D * 8, ctx.measureText(STRINGS.start).width + D * 2);
		p.drawButton({
			id: 'start',
			label: STRINGS.start,
			x: (p.canvasW - w) / 2,
			y: rowTop,
			w,
			h: D * 4.5,
			font: title.css,
			onClick: (controller) => onLaunch(controller),
		});
	}

	function render() {
		if (!fontSettled) return;
		panel.redraw(launched ? 'launched' : 'idle', draw);
	}

	// The opaque body is there from the first frame; the words follow the font.
	panel.redraw('empty', (p) => p.drawBackground());
	const ready = fontReady.then(() => {
		fontSettled = true;
		render();
	});
	scene.add(panel.mesh);

	return {
		panel,
		setHover: (id) => panel.setHover(id),
		setLaunched: () => {
			launched = true;
			render();
		},
		isLaunched: () => launched,
		dispose: () => panel.dispose(),
		ready,
	};
}
