/**
 * @file Launch panel - Phase 0 shell (owner: lesson-designer).
 *
 * One panel in front of the seat with the lesson title and one button.
 * Pulling the trigger on it (either hand) or clicking it with the mouse
 * is the first user gesture: it unlocks audio and proves ray input.
 * The real menu, the always-visible "back to menu" / "skip step" strip
 * and the scale/time indicator are built after Gate 1.
 *
 * Scene name: UI_LaunchPanel.
 */
import { Panel } from './panel.js';
import { STRINGS } from '../lesson/strings.js';

/** Panel size in metres and canvas size in logical pixels (2:1). */
const WIDTH = 0.9;
const HEIGHT = 0.45;
const CANVAS_W = 1024;
const CANVAS_H = 512;
/** In front of the seat, above the console, below a seated eye line. */
const POSITION = [0, 1.12, -1.25];

/**
 * @param {{ scene: object, onLaunch: (controller: object|null) => void }} options
 * @returns {{ panel: Panel, setHover: (id: string|null) => void,
 *   setLaunched: () => void, isLaunched: () => boolean, dispose: () => void }}
 */
export function createLaunchPanel({ scene, onLaunch }) {
	const panel = new Panel({
		width: WIDTH,
		height: HEIGHT,
		canvasW: CANVAS_W,
		canvasH: CANVAS_H,
		pixelScale: 2,
	});
	panel.mesh.name = 'UI_LaunchPanel';
	panel.mesh.position.fromArray(POSITION);
	let launched = false;

	function render() {
		panel.clear();
		panel.drawBackground('rgba(14, 22, 32, 0.94)', '#5fa5d6');
		panel.drawText(STRINGS.title, CANVAS_W / 2, 120, {
			font: 'bold 84px sans-serif',
		});
		panel.drawText(STRINGS.shellNote, CANVAS_W / 2, 215, {
			font: '40px sans-serif',
			color: '#a9c4d8',
		});
		if (launched) {
			panel.drawText(STRINGS.ready, CANVAS_W / 2, 370, {
				font: 'bold 56px sans-serif',
				color: '#8fe0c0',
			});
		} else {
			panel.drawButton({
				id: 'start',
				label: STRINGS.start,
				x: 312,
				y: 300,
				w: 400,
				h: 140,
				font: 'bold 60px sans-serif',
				onClick: (controller) => onLaunch(controller),
			});
		}
		panel.update();
	}

	panel.onHoverChange = render;
	render();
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
	};
}
