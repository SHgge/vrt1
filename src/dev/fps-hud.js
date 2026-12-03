/**
 * @file Dev-only frame-time read-out, `?fps=1` (owner: qa-verifier).
 *
 * A small canvas panel fixed to the camera (bottom centre of the view, so
 * it is readable inside the headset) plus the same text in a DOM corner
 * on the desktop page. Used by the device checks. The canvas is redrawn
 * twice per second, never per frame, and nothing is allocated in the
 * per-frame hook.
 *
 * The owner does not have to read the numbers out loud: when an XR
 * session has run for 10 s, and then every 30 s (at most 10 times per
 * page load), the three lines and the frame-interval statistics since
 * the previous report are sent to the Mac through the report channel of
 * src/dev/xr-info.js (kind `fps`; `bash tools/device-report.sh --kind fps`).
 * Only a page served by tools/dev.sh has that channel; elsewhere nothing
 * is sent.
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

import { createFrameSampler, postDeviceReport } from './xr-info.js';

const SAMPLE_SECONDS = 0.5;
/** Reports to the Mac: seconds into the XR session, period, cap. */
const REPORT_FIRST_S = 10;
const REPORT_EVERY_S = 30;
const REPORT_MAX = 10;
/** Frame intervals kept between two reports (30 s at 120 Hz = 3600). */
const SAMPLER_CAPACITY = 4096;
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
	/** What was drawn last; `tools/shot.sh` reports it in `[SHOT_READY]`.
	 *  `reports` appears once a report to the Mac has been attempted. */
	const state = { lines: ['', '', ''], fits: true };

	const sampler = createFrameSampler(renderer, frameHooks, SAMPLER_CAPACITY);
	/** Seconds: [time in the XR session, time of the next report]. In a
	 *  typed array, so that the per-frame update allocates nothing. */
	const clock = new Float64Array([0, REPORT_FIRST_S]);
	const SESSION = 0;
	const NEXT = 1;
	let reportsSent = 0;
	let reportsSaved = 0;

	/** Runs at most REPORT_MAX times per page load, never per frame. */
	function sendReport() {
		const session = renderer.xr.getSession();
		const rate = session && session.frameRate > 0 ? session.frameRate : 0;
		const info = renderer.info;
		reportsSent++;
		const payload = {
			kind: 'fps',
			schema: 1,
			// An emulator report describes desktop Chrome, not a headset.
			emulator: !!window.xrdevice,
			source: window.xrdevice
				? 'EMULATOR (IWER) - not a headset'
				: 'native WebXR (no emulator)',
			collectedAt: new Date().toISOString(),
			sequence: reportsSent,
			sessionSeconds: Math.round(clock[SESSION] * 10) / 10,
			lines: state.lines.slice(),
			timing: {
				frameRate: rate || 'unavailable: session.frameRate is not exposed',
				...sampler.summary(rate ? 1000 / rate : 0),
			},
			render: {
				calls: info.render.calls,
				triangles: info.render.triangles,
				lines: info.render.lines,
				points: info.render.points,
				geometries: info.memory.geometries,
				textures: info.memory.textures,
				programs: info.programs ? info.programs.length : null,
			},
			userAgent: navigator.userAgent,
			url: location.href,
			devBuild: __DEV__,
		};
		sampler.reset();
		postDeviceReport(payload).then((result) => {
			if (result.saved) reportsSaved++;
			state.reports = {
				sent: reportsSent,
				saved: reportsSaved,
				last: result.saved ? result.file : `NOT saved: ${result.reason}`,
			};
		});
	}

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
		dom.textContent =
			lines.filter((line) => line).join(' || ') +
			(state.reports
				? ` || reports ${state.reports.saved}/${state.reports.sent} saved`
				: '');
		state.lines = lines;
		state.fits = fits;
	}
	draw('FPS --', '#7fe0c0');

	frameHooks.push((delta) => {
		if (renderer.xr.isPresenting) {
			if (clock[SESSION] === 0) sampler.reset();
			clock[SESSION] += delta;
			if (clock[SESSION] >= clock[NEXT] && reportsSent < REPORT_MAX) {
				clock[NEXT] += REPORT_EVERY_S;
				sendReport();
			}
		} else if (clock[SESSION] !== 0) {
			// The session ended: the next one starts its own 10 s.
			clock[SESSION] = 0;
			clock[NEXT] = REPORT_FIRST_S;
		}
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
