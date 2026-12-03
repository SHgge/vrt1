/**
 * @file Dev-only frame-time read-out, `?fps=1` (owner: qa-verifier).
 *
 * A small canvas panel fixed to the camera (bottom centre of the view, so
 * it is readable inside the headset) plus the same text in a DOM corner
 * on the desktop page. Used by the device checks: the owner reads the
 * numbers out loud. The canvas is redrawn twice per second, never per
 * frame, and nothing is allocated in the per-frame hook.
 *
 * Line 1: `FPS 90 | avg 11.1 | max 13.4 ms` over the last half second.
 * Line 2 (in an XR session): `rate 90 of 72/80/90/120` - the session's
 * frame rate and the rates the headset supports.
 * Line 3 (in an XR session): `eye 1680x1760 | layer 3360x1760` - the
 * viewport three.js renders for ONE eye and the size of the whole XR
 * layer (both eyes). This is the "read the headset first" read-out that
 * VR BioLab research R2 asked for before any performance budget is
 * trusted.
 *
 * Every line is shrunk to fit the canvas, so a longer text is never cut
 * off (QA review of T-001, defect 3).
 * Headless Chrome numbers are NOT Quest numbers.
 */
import * as THREE from 'three';

const SAMPLE_SECONDS = 0.5;
const CANVAS_W = 1024;
const CANVAS_H = 256;
const MARGIN = 24;
const FONT_PX = [60, 46, 46];
const LINE_Y = [52, 132, 204];

/**
 * @param {{ camera: object, renderer: object }} globals
 * @param {Array<(delta: number) => void>} frameHooks
 */
export function startFpsHud({ camera, renderer }, frameHooks) {
	const canvas = document.createElement('canvas');
	canvas.width = CANVAS_W;
	canvas.height = CANVAS_H;
	const ctx = canvas.getContext('2d');
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.minFilter = THREE.LinearFilter;
	texture.generateMipmaps = false;
	const mesh = new THREE.Mesh(
		new THREE.PlaneGeometry(0.32, 0.08),
		new THREE.MeshBasicMaterial({
			map: texture,
			transparent: true,
			depthTest: false,
		}),
	);
	mesh.name = 'Dev_FpsHud';
	mesh.renderOrder = 10002;
	mesh.position.set(0, -0.2, -0.6);
	camera.add(mesh);

	const dom = document.createElement('div');
	dom.id = 'dev-fps';
	dom.style.cssText =
		'position:fixed;left:8px;top:8px;z-index:1000;padding:4px 8px;background:rgba(0,0,0,0.6);' +
		'color:#7fe0c0;font:14px monospace;pointer-events:none';
	document.body.appendChild(dom);

	let accTime = 0;
	let accFrames = 0;
	let maxDelta = 0;
	/** What was drawn last; `tools/shot.sh` reports it in `[SHOT_READY]`. */
	const state = { lines: ['', '', ''], fits: true };

	/** Session facts; rebuilt only when the read-out is redrawn (2 Hz). */
	function sessionLines() {
		const session = renderer.xr.getSession();
		if (!session) return ['no XR session', ''];
		const rates = session.supportedFrameRates
			? Array.from(session.supportedFrameRates).join('/')
			: '?';
		// Per-eye viewport: the same on both render paths of three.js.
		const eyes = renderer.xr.getCamera().cameras;
		const viewport = eyes && eyes[0] ? eyes[0].viewport : null;
		const eye =
			viewport && viewport.z > 0
				? `${Math.round(viewport.z)}x${Math.round(viewport.w)}`
				: '?';
		// Whole layer: a projection layer where the browser supports WebXR
		// Layers (Quest Browser), otherwise the XRWebGLLayer (emulator).
		const layer = renderer.xr.getBaseLayer();
		let size = '?';
		if (layer && layer.textureWidth)
			size = `${layer.textureWidth}x${layer.textureHeight}`;
		else if (layer && layer.framebufferWidth)
			size = `${layer.framebufferWidth}x${layer.framebufferHeight}`;
		return [
			`rate ${session.frameRate || '?'} of ${rates}`,
			`eye ${eye} | layer ${size}`,
		];
	}

	function draw(first, color) {
		const [second, third] = sessionLines();
		const lines = [first, second, third];
		const colors = [color, '#cfd8e6', '#cfd8e6'];
		ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
		ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
		ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		let fits = true;
		for (let i = 0; i < lines.length; i++) {
			let px = FONT_PX[i];
			ctx.font = `${i === 0 ? 'bold ' : ''}${px}px monospace`;
			const width = ctx.measureText(lines[i]).width;
			const room = CANVAS_W - 2 * MARGIN;
			if (width > room) {
				px = Math.floor((px * room) / width);
				ctx.font = `${i === 0 ? 'bold ' : ''}${px}px monospace`;
				if (ctx.measureText(lines[i]).width > room) fits = false;
			}
			ctx.fillStyle = colors[i];
			ctx.fillText(lines[i], CANVAS_W / 2, LINE_Y[i]);
		}
		texture.needsUpdate = true;
		dom.textContent = lines.filter((line) => line).join(' || ');
		state.lines = lines;
		state.fits = fits;
	}
	draw('FPS --', '#7fe0c0');

	frameHooks.push((delta) => {
		accTime += delta;
		accFrames++;
		if (delta > maxDelta) maxDelta = delta;
		if (accTime < SAMPLE_SECONDS) return;
		const fps = accFrames / accTime;
		const avgMs = (accTime / accFrames) * 1000;
		const color = fps >= 85 ? '#7fe0c0' : fps >= 70 ? '#ffd24a' : '#ff6677';
		draw(
			`FPS ${Math.round(fps)} | avg ${avgMs.toFixed(1)} | max ${(maxDelta * 1000).toFixed(1)} ms`,
			color,
		);
		accTime = 0;
		accFrames = 0;
		maxDelta = 0;
	});

	return state;
}
