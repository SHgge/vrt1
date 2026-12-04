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
 * The first report does NOT include the session start: the statistics
 * begin when the scene has settled (both controller models loaded plus
 * 1 s, at most 6 s after the session started - the same rule as the
 * `?xrinfo=1` read-out), and the report says what was waited for
 * (`timing.settle`). Every report gives the time its intervals cover
 * (`coveredMs`) next to the length of its window (`windowMs`) and is
 * flagged when they differ or when frames stopped (`timing.flags`).
 *
 * Line 1: `FPS 90 | avg 11.1 | max 13.4 ms` over the last half second.
 * Line 2 (in an XR session): `rate 90 of 72/80/90/120` - the session's
 * frame rate and the rates the headset supports.
 * Line 3 (in an XR session): `eye 1680x1760 x2 | layer 3360x1760` - the
 * viewport three.js renders for each eye (every size is shown when the
 * views differ: `eye 1280x800 + 0x800`) and the size of the whole XR
 * layer (both eyes). This is the "read the headset first" read-out that
 * VR BioLab research R2 asked for before any performance budget is
 * trusted.
 *
 * Every line is shrunk to fit the canvas, so a longer text is never cut
 * off (QA review of T-001, defect 3).
 * Nothing here can throw into the app's animation loop: the frame hook
 * goes through `guardHook`, and a failure is reported to the Mac.
 * Headless Chrome numbers are NOT Quest numbers.
 */
import * as THREE from 'three';

import {
	collectBoot,
	collectMemory,
	contextLossOf,
	createCpuTimer,
} from './probes.js';
import {
	createFrameSampler,
	createSettle,
	eyeSizesText,
	guardHook,
	identity,
	postDeviceReport,
	postErrorReport,
	windowFlags,
} from './xr-info.js';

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
 * @param {{ camera: object, renderer: object, controllers: object }} globals
 * @param {Array<(delta: number) => void>} frameHooks
 * @param {{ hello?: object }} [options] `hello` is what `sendHello` of
 *   src/dev/xr-info.js returned (the channel check at page load)
 */
export function startFpsHud(
	{ camera, renderer, controllers },
	frameHooks,
	options = {},
) {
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
	 *  `reports` appears once a report to the Mac has been attempted,
	 *  `error` when the read-out failed. */
	const state = { lines: ['', '', ''], fits: true };

	const sampler = createFrameSampler(renderer, frameHooks, SAMPLER_CAPACITY);
	// Main-thread time per frame over the same windows as the intervals.
	const cpu = createCpuTimer(renderer, SAMPLER_CAPACITY);
	const contextLoss = contextLossOf(renderer);
	const settle = createSettle(controllers);
	/** Seconds: [time in the XR session, time of the next report]. In a
	 *  typed array, so that the per-frame update allocates nothing. */
	const clock = new Float64Array([0, REPORT_FIRST_S]);
	const SESSION = 0;
	const NEXT = 1;
	/** The statistics run from the settled scene on. */
	let settled = false;
	/** The window was closed in the previous frame: send it in this one
	 *  (the XR series gets its last interval one frame late). */
	let closing = false;
	let reportsSent = 0;
	let reportsSaved = 0;
	let failed = false;

	/** Any exception of this read-out ends here: told to the Mac once. */
	function fail(err, where) {
		if (failed) return;
		failed = true;
		const text = `${where}: ${err && err.message ? err.message : String(err)}`;
		state.error = text;
		postErrorReport('fps', [text], { sequence: 'error' });
	}

	/** Runs at most REPORT_MAX times per page load, never per frame. */
	function sendReport() {
		const session = renderer.xr.getSession();
		const rate = session && session.frameRate > 0 ? session.frameRate : 0;
		const periodMs = rate ? 1000 / rate : 0;
		const info = renderer.info;
		const series = sampler.summary(periodMs);
		const { basis, flags } = windowFlags(series, periodMs, 0);
		reportsSent++;
		const payload = {
			...identity('fps'),
			sequence: reportsSent,
			sessionSeconds: Math.round(clock[SESSION] * 10) / 10,
			lines: state.lines.slice(),
			timing: {
				frameRate: rate || 'unavailable: session.frameRate is not exposed',
				// Report 1 starts at the settled scene, not at the session
				// start; the later ones follow each other without a gap.
				includesSessionStart: false,
				settle: settle.describe(),
				visibilityState: session
					? String(session.visibilityState)
					: 'no session',
				basis,
				flags,
				...series,
			},
			// ms from the start of the animation-frame callback to the
			// return of renderer.render (docs/agent/PERF_BUDGET.md B.1).
			cpu: cpu.summary(),
			render: {
				calls: info.render.calls,
				triangles: info.render.triangles,
				lines: info.render.lines,
				points: info.render.points,
				geometries: info.memory.geometries,
				textures: info.memory.textures,
				programs: info.programs ? info.programs.length : null,
			},
			memory: collectMemory(),
			contextLost: contextLoss.describe(),
			...(reportsSent === 1 ? { boot: collectBoot() } : {}),
			userAgent: navigator.userAgent,
			url: location.href,
			devBuild: __DEV__,
		};
		postDeviceReport(payload)
			.then((result) => {
				if (result.saved) reportsSaved++;
				state.reports = {
					sent: reportsSent,
					saved: reportsSaved,
					last: result.saved ? result.file : `NOT saved: ${result.reason}`,
				};
			})
			.catch((err) => fail(err, 'report'));
	}

	/** Session facts; rebuilt only when the read-out is redrawn (2 Hz). */
	function sessionLines() {
		const session = renderer.xr.getSession();
		if (!session) return ['no XR session', ''];
		const rates = session.supportedFrameRates
			? Array.from(session.supportedFrameRates).join('/')
			: '?';
		// Per-eye viewports: the same on both render paths of three.js.
		// Every size is shown unless all views are equal.
		const eyes = renderer.xr.getCamera().cameras || [];
		const eye = eyeSizesText(
			eyes.map((camera) =>
				camera.viewport ? [camera.viewport.z, camera.viewport.w] : null,
			),
		);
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

	function linkText() {
		if (!options.hello) return '';
		if (!options.hello.endpoint) return ' || no Mac link in this build';
		const link = options.hello.state;
		if (link.saved) return ' || Mac link OK';
		if (link.tries === 0 || link.sending) return ' || Mac link: checking';
		return ` || Mac link FAILED: ${link.reason}`;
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
				: '') +
			linkText();
		state.lines = lines;
		state.fits = fits;
	}
	try {
		draw('FPS --', '#7fe0c0');
	} catch (err) {
		fail(err, 'first draw');
	}

	// Nothing below allocates between two redraws (2 Hz) or two reports.
	function onFrame(delta) {
		cpu.hookStart(performance.now());
		if (renderer.xr.isPresenting) {
			if (clock[SESSION] === 0) {
				settle.restart();
				settled = false;
				closing = false;
			}
			clock[SESSION] += delta;
			if (!settled) {
				if (settle.update(performance.now())) {
					settled = true;
					sampler.open();
					cpu.start();
				}
			} else if (closing) {
				closing = false;
				sendReport();
				sampler.open();
				cpu.start();
			} else if (clock[SESSION] >= clock[NEXT] && reportsSent < REPORT_MAX) {
				clock[NEXT] += REPORT_EVERY_S;
				sampler.close();
				cpu.stop();
				closing = true;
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
		// Reset first: a draw that throws must not leave the sums growing.
		const worst = maxDelta * 1000;
		accTime = 0;
		accFrames = 0;
		maxDelta = 0;
		draw(
			`FPS ${Math.round(fps)} | avg ${avgMs.toFixed(1)} | max ${worst.toFixed(1)} ms`,
			color,
		);
	}
	frameHooks.push(
		guardHook('fps read-out frame hook', onFrame, (err) =>
			fail(err, 'frame hook'),
		),
	);

	return state;
}
