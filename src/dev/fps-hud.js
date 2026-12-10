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
 * session has run for 10 s, and then every 30 s (at most REPORT_MAX = 48
 * times per page load), the read-out lines and the frame-interval
 * statistics since the previous report are sent to the Mac through the report channel of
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
 * Line 4: the last closed MOTION WINDOW (src/render/motion-window.js; an
 * approach glide `approach-in` / `approach-out` or a ride `ride`) judged
 * like `judgeMotionWindow` (its dev mirror src/dev/motion-judge.js)
 * against the D.5 keys of D.7 V-R6 / D.8 AP-3:
 * `approach-in miss 0/795 max 1.3P p95 1.02P PASS` (missed / frames,
 * the longest interval and the p95 in display periods P; `INFO-PASS` /
 * `INFO-FAIL` in the emulator: the desktop is not the headset). Every report carries all recorded windows (`motionWindows`);
 * tools/device-report.sh --kind fps merges them over the page load.
 *
 * Inside a motion window this read-out keeps out of the way (V-R5: no
 * upload, no canvas redraw inside a window): the canvas is NOT redrawn
 * (it shows the frame before the window) and no report is sent; a report
 * that falls due is sent when the window has closed. A report also goes
 * out WINDOW_REPORT_DELAY_S after every window closes, so a window's
 * verdict reaches the Mac without waiting for the 30 s cadence.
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
import {
	getMotionWindows,
	isMotionWindowActive,
} from '../render/motion-window.js';
import { BUDGET } from '../render/budget.js';
import { judgeWindowRecord } from './motion-judge.js';

const SAMPLE_SECONDS = 0.5;
/** Reports to the Mac: seconds into the XR session, period, cap. */
const REPORT_FIRST_S = 10;
const REPORT_EVERY_S = 30;
/** 48 reports = the 20-minute headset run of a whole route-V lesson (was
 *  10: the reports then stopped 280 s into the session, before the ride
 *  and the section of route V; T-009 render review 2026-12-10 AP-3). */
const REPORT_MAX = 48;
/** Seconds after a motion window closes until its report is sent. */
const WINDOW_REPORT_DELAY_S = 1;
/** Frame intervals kept between two reports (30 s at 120 Hz = 3600). */
const SAMPLER_CAPACITY = 4096;
const CANVAS_W = 1024;
const CANVAS_H = 320;
const MARGIN = 24;
const FONT_PX = [60, 46, 46, 40];
const LINE_Y = [52, 132, 204, 276];

const round = (n, k) => Math.round(n * 10 ** k) / 10 ** k;

/**
 * Every recorded motion window with its V-R6 verdict (src/render/
 * motion-window.js). Allocates: called at a report, at a window's close
 * and by the capture, never per frame and never inside a window.
 * @returns {Array<object>}
 */
function describeWindows(sessionStartMs = -1) {
	const emulator = !!window.xrdevice;
	const now = performance.now();
	return getMotionWindows().map((r) => {
		// = judgeMotionWindow(r) (src/dev/motion-judge.js: the dev-chunk
		// mirror, checked equal by tools/motion-judge-check.mjs).
		const j = judgeWindowRecord(r);
		let verdict = j.pass ? 'PASS' : 'FAIL';
		if (emulator) verdict = `INFO-${verdict}`;
		if (r.open) verdict = 'OPEN';
		return {
			id: r.id,
			open: r.open,
			// performance.now() of the page, in s (the same clock as the
			// report's own timestamps).
			startS: round(r.startMs / 1000, 2),
			// Seconds into the XR session (the clock of the report's
			// `sessionSeconds`); null when no session was running.
			sessionS:
				sessionStartMs >= 0 && r.startMs >= sessionStartMs
					? round((r.startMs - sessionStartMs) / 1000, 1)
					: null,
			durationS: round(((r.open ? now : r.endMs) - r.startMs) / 1000, 2),
			periodMs: round(r.periodMs, 3),
			frames: r.frames,
			missed: r.missed,
			pauses: r.pauses,
			maxIntervalMs: round(r.maxIntervalMs, 2),
			// Ride-hitch diagnostics (render review 2026-12-10, part 3.3):
			// when the longest interval ended (ms after the window opened;
			// -1 = no interval yet), how many frames changed renderer.info's
			// program / geometry / texture count (a compile or first upload
			// inside the window; V-R5 wants 0), and whether the longest
			// interval was such a frame. Not part of the V-R6 verdict.
			maxAtMs: r.maxAtMs >= 0 ? round(r.maxAtMs, 1) : -1,
			resourceChanges: r.resourceChanges,
			maxAfterChange: r.maxAfterChange,
			missedRatio: round(j.missedRatio, 5),
			maxPeriods: round(j.maxPeriods, 3),
			p95Periods: round(j.p95Periods, 3),
			pass: r.open ? null : j.pass,
			verdict,
			failing: j.failing,
			...(r.pauses
				? {
						note: `${r.pauses} pause(s) longer than 500 ms (system menu, headset off) are not judged`,
					}
				: {}),
		};
	});
}

/** The judging rules, as the report states them (D.5 keys). */
function windowRules() {
	return {
		source:
			'PERF_BUDGET D.7 V-R6 / D.8 AP-3 (D.5 keys); a missed frame = an interval > 1.5 periods',
		missedRatioBelow: BUDGET.ride_missed_ratio_max,
		longestIntervalBelowPeriods: BUDGET.ride_interval_periods_max,
		p95AtMostPeriods: BUDGET.ride_p95_periods_max,
		judgedOn: window.xrdevice
			? 'EMULATOR: INFO only, not a headset result'
			: 'native WebXR: the verdict counts',
	};
}

/** HUD line 4 for the newest CLOSED window, '' if none. */
function windowLine(list) {
	for (let i = list.length - 1; i >= 0; i--) {
		const w = list[i];
		if (w.open) continue;
		const fmt = (v, k) => (Number.isFinite(v) ? v.toFixed(k) : '-');
		return (
			// Short (about 45 characters), so the canvas keeps a large font.
			`${w.id} miss ${w.missed}/${w.frames} max ${fmt(w.maxPeriods, 1)}P` +
			` p95 ${fmt(w.p95Periods, 2)}P ${w.verdict}`
		);
	}
	return '';
}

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
		new THREE.PlaneGeometry(0.32, 0.1),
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
	const state = {
		lines: ['', '', '', ''],
		fits: true,
		/** For the capture (src/dev/boot.js): the windows with verdicts. */
		windowsNow: () => describeWindows(clock[STARTED]),
	};

	const sampler = createFrameSampler(renderer, frameHooks, SAMPLER_CAPACITY);
	// Main-thread time per frame over the same windows as the intervals.
	const cpu = createCpuTimer(renderer, SAMPLER_CAPACITY);
	const contextLoss = contextLossOf(renderer);
	const settle = createSettle(controllers);
	/** Seconds: [time in the XR session, time of the next report]. In a
	 *  typed array, so that the per-frame update allocates nothing. */
	const clock = new Float64Array([0, REPORT_FIRST_S, -1]);
	const SESSION = 0;
	const NEXT = 1;
	/** performance.now() at the session's first frame (-1 = none yet). */
	const STARTED = 2;
	/** The statistics run from the settled scene on. */
	let settled = false;
	/** The window was closed in the previous frame: send it in this one
	 *  (the XR series gets its last interval one frame late). */
	let closing = false;
	let reportsSent = 0;
	let reportsSaved = 0;
	let failed = false;
	/** A motion window was open in the previous frame. */
	let windowSeen = false;
	/** What the closing report is for: 'period' or 'motion-window-end'. */
	let dueTrigger = 'period';
	let closingTrigger = 'period';
	/** HUD line 4: the newest closed window (rebuilt when one closes). */
	let lastWindowLine = '';

	/** Any exception of this read-out ends here: told to the Mac once. */
	function fail(err, where) {
		if (failed) return;
		failed = true;
		const text = `${where}: ${err && err.message ? err.message : String(err)}`;
		state.error = text;
		postErrorReport('fps', [text], { sequence: 'error' });
	}

	/** Runs at most REPORT_MAX times per page load, never per frame. */
	function sendReport(trigger) {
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
			// T-009 render review 2026-12-10 AP-3: every recorded window
			// (cumulative over the page load; 8 slots, the oldest reused).
			motionWindows: {
				rules: windowRules(),
				list: describeWindows(clock[STARTED]),
			},
			trigger,
			reportMax: REPORT_MAX,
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
		const lines = [first, second, third, lastWindowLine];
		const fourth = lastWindowLine.endsWith(' PASS')
			? '#7fe0c0'
			: lastWindowLine.endsWith(' FAIL')
				? '#ff6677'
				: '#cfd8e6';
		const colors = [color, '#cfd8e6', '#cfd8e6', fourth];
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
		// Motion windows (src/render/motion-window.js): nothing is sent or
		// redrawn while one is open; its close brings a report forward.
		const inWindow = isMotionWindowActive();
		let windowClosed = false;
		if (inWindow) windowSeen = true;
		else if (windowSeen) {
			windowSeen = false;
			windowClosed = true;
		}
		if (windowClosed) {
			// Outside the window now: allocation is allowed here.
			lastWindowLine = windowLine(describeWindows(clock[STARTED]));
		}
		if (renderer.xr.isPresenting) {
			if (clock[SESSION] === 0) {
				clock[STARTED] = performance.now();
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
			} else if (closing && !inWindow) {
				// (A window that opened in the closing frame holds the send
				// until it has closed; the sampler waits, closed.)
				closing = false;
				sendReport(closingTrigger);
				sampler.open();
				cpu.start();
			} else if (
				!inWindow &&
				clock[SESSION] >= clock[NEXT] &&
				reportsSent < REPORT_MAX
			) {
				// Relative to now: a report held back by a window does not
				// leave a backlog of due reports behind it.
				clock[NEXT] = clock[SESSION] + REPORT_EVERY_S;
				closingTrigger = dueTrigger;
				dueTrigger = 'period';
				sampler.close();
				cpu.stop();
				closing = true;
			}
			if (
				settled &&
				windowClosed &&
				clock[NEXT] > clock[SESSION] + WINDOW_REPORT_DELAY_S
			) {
				clock[NEXT] = clock[SESSION] + WINDOW_REPORT_DELAY_S;
				dueTrigger = 'motion-window-end';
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
		if (inWindow) {
			// No canvas redraw (a texture upload) inside a motion window.
			accTime = 0;
			accFrames = 0;
			maxDelta = 0;
			return;
		}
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
