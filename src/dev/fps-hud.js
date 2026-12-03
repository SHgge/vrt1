/**
 * @file Dev-only frame-time read-out, `?fps=1` (owner: qa-verifier).
 *
 * A small canvas panel fixed to the camera (lower right of the view, so
 * it is readable inside the headset) plus the same text in a DOM corner
 * on the desktop page. Used by the device checks: the owner reads the
 * numbers out loud. The canvas is redrawn twice per second, never per
 * frame, and nothing is allocated in the per-frame hook.
 *
 * Line 1: `FPS 90 | avg 11.1 | max 13.4 ms` over the last half second.
 * Line 2 (in an XR session): the session's frame rate, the rates the
 * headset supports and the framebuffer size per eye - the "read the
 * headset first" read-out that VR BioLab research R2 asked for before any
 * performance budget is trusted.
 * Headless Chrome numbers are NOT Quest numbers.
 */
import * as THREE from 'three';

const SAMPLE_SECONDS = 0.5;
const CANVAS_W = 512;
const CANVAS_H = 128;

/**
 * @param {{ camera: object }} globals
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
		new THREE.PlaneGeometry(0.24, 0.06),
		new THREE.MeshBasicMaterial({
			map: texture,
			transparent: true,
			depthTest: false,
		}),
	);
	mesh.name = 'Dev_FpsHud';
	mesh.renderOrder = 10002;
	mesh.position.set(0.16, -0.17, -0.6);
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

	/** Session facts; rebuilt only when the read-out is redrawn (2 Hz). */
	function sessionLine() {
		const session = renderer.xr.getSession();
		if (!session) return 'no XR session';
		const layer = session.renderState && session.renderState.baseLayer;
		const rates = session.supportedFrameRates
			? Array.from(session.supportedFrameRates).join('/')
			: '?';
		const size = layer
			? `${layer.framebufferWidth}x${layer.framebufferHeight}`
			: '?';
		return `rate ${session.frameRate || '?'} of ${rates} | fb ${size}`;
	}

	function draw(text, color) {
		const second = sessionLine();
		ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
		ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
		ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.font = 'bold 34px monospace';
		ctx.fillStyle = color;
		ctx.fillText(text, CANVAS_W / 2, 36);
		ctx.font = '26px monospace';
		ctx.fillStyle = '#cfd8e6';
		ctx.fillText(second, CANVAS_W / 2, 94);
		texture.needsUpdate = true;
		dom.textContent = `${text} || ${second}`;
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
}
