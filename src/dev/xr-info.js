/**
 * @file Dev-only headset read-out, `?xrinfo=1`, and the report channel
 * from the headset to the Mac (owner: quest-render-engineer; experiment
 * E-R3-01 of docs/research/R3-realtime-techniques-quest.md, task T-003).
 *
 * Exports, all in the lazy dev chunk (never loaded without a dev URL
 * parameter):
 *
 *   postDeviceReport(payload)   POSTs one JSON report to the dev server
 *       (`__device-report`, RELATIVE to the page, same origin only). The
 *       server side is the `setupMiddlewares` handler in
 *       webpack.config.cjs, which writes
 *       `.claude/state/device-reports/<UTC time>-<kind>.json`; read it with
 *       `bash tools/device-report.sh`. Only a bundle built BY the dev
 *       server (`webpack serve`, i.e. tools/dev.sh) has the endpoint: the
 *       build-time constant `__DEVICE_REPORT__` is false everywhere else
 *       (production build, check build), no request is made there and the
 *       caller is told why. A failed POST never throws; the server's own
 *       words (`error`) are in the reason.
 *   createOutbox(...)           one report that is sent until it is saved:
 *       three tries 2 s apart, then one every 10 s while the page lives.
 *   sendHello(...)              a `kind: 'hello'` report at page load: it
 *       proves the channel before the headset goes on, and tells "page
 *       never opened" from "opened, VR not entered" on the Mac. It also
 *       sends again a report that the previous page load could not save
 *       (kept in `sessionStorage`).
 *   guardHook(...)              a per-frame hook that cannot throw into
 *       the app's animation loop (see "Safety" below).
 *   createSettle(...)           the wait for a settled scene.
 *   identity(...), postErrorReport(...), windowFlags(...)   shared with
 *       the frame-time read-out (src/dev/fps-hud.js).
 *   createFrameSampler(...)     frame intervals without per-frame
 *       allocation: two preallocated Float32Array rings, one fed by the
 *       timestamp the XR animation-frame callback receives, one by
 *       `performance.now()` in the app's animation loop.
 *   eyeSizesText(...)           `1680x1760 x2`, or every size when the
 *       views differ.
 *   startXrInfo(...)            the read-out itself.
 *
 * Sequence of the read-out, after the XR session starts:
 *   1. settle: until both controller models are in the scene plus 1 s (they
 *      are fetched, parsed and compiled only after the session starts, and
 *      would otherwise be what the timing measures), at most 6 s. What was
 *      waited for is in the report (`timing.settle`).
 *   2. window 1: frame intervals for 3 s.
 *   3. inside one animation frame: read the WebGL context, the XR session,
 *      its layer and views, three.js state and the MSAA resolve path
 *      three.js r165 takes (CL-39). POST the report (sequence 1).
 *   4. 10 s later, window 2: 3 s again; the same report with both windows
 *      is POSTed again (sequence 2). About 20 s in the headset in total.
 *   A window restarts when the session stops being visible (headset taken
 *   off, system menu), and says so. Each window reports the time its
 *   intervals cover (`coveredMs`) next to its length (`windowMs`) and is
 *   flagged when they differ or when one long gap ended it.
 *
 * It only READS: no renderer, layer or session value is changed. The
 * exceptions, none of which changes what the lesson draws: `getExtension`
 * is called for `WEBGL_debug_renderer_info` (needed for the GPU string)
 * and, through `capabilities.getMaxAnisotropy()`, for
 * `EXT_texture_filter_anisotropic`; `console.warn` / `console.error` are
 * wrapped (and still called) to count messages; one extra
 * `session.requestAnimationFrame` callback records the frame timestamps;
 * the panel itself is one more draw call per view (`readOut.drawCalls`).
 *
 * Safety: this code first meets real Quest objects on the headset, where
 * an exception inside the app's animation loop would freeze the picture
 * (three.js does not request the next frame when the loop callback
 * throws, and src/index.js calls the hooks unguarded). So: every hook
 * pushed to `frameHooks` goes through `guardHook`; every event listener,
 * timer callback and panel draw is inside a try / catch; every promise
 * has a `.catch`; the POST is made BEFORE the panel is drawn; and when
 * anything fails, at least `{ kind, collectionErrors }` is POSTed.
 *
 * A value that cannot be read is the string `unavailable: <reason>`,
 * never omitted and never guessed; `report.unavailable` lists them all.
 * `report.emulator` says whether `window.xrdevice` (IWER) is present: an
 * emulator report describes desktop Chrome, NOT a headset.
 *
 * Output: a camera-fixed canvas panel in the headset view (18 headline
 * lines, body text 1.6 degrees high as R4's draft rule RU-02 asks; the
 * whole panel steps down in 0.1 degree steps and wraps at spaces until
 * everything fits, and reports `fits`), the full report in a `<pre>` on
 * the flat page, and the report files on the Mac. The panel is redrawn
 * only when its text changes (about five times in total), never per
 * frame and never while a timing window is open.
 */
/* global __DEVICE_REPORT__ */
import * as THREE from 'three';

import {
	collectBoot,
	collectMemory,
	contextLossOf,
	createCpuTimer,
} from './probes.js';

const REPORT_PATH = '__device-report';
/** The server refuses more than 256 KiB; stay under it. */
const REPORT_MAX_BYTES = 250000;
const REPORT_TIMEOUT_MS = 5000;
/** Outbox: quick tries, then slow ones while the page lives. */
const RETRY_QUICK_TRIES = 3;
const RETRY_QUICK_MS = 2000;
const RETRY_SLOW_MS = 10000;
/** An HTTP status that the same request will get again. */
const FINAL_STATUS = [400, 403, 405, 413, 415];
/** `sessionStorage` key of the last xrinfo report that was not saved. */
const PENDING_KEY = 'dev-device-report-pending';
/** Error-only reports per page load (never a flood). */
const MAX_ERROR_POSTS = 3;

/** Settle: both controller models in the scene, then this long ... */
const SETTLE_AFTER_MODELS_MS = 1000;
/** ... but never longer than this after the session started. */
const SETTLE_TIMEOUT_MS = 6000;
/** After the session became visible again, before a window reopens. */
const SETTLE_AFTER_VISIBLE_MS = 1000;
const SAMPLE_MS = 3000;
/** From the end of window 1 to the start of window 2. */
const SECOND_WINDOW_DELAY_MS = 10000;
/** Frame intervals kept per series: a whole sweep stage must fit (15 s at
 *  120 Hz = 1,800; docs/agent/PERF_BUDGET.md G.2). */
export const SAMPLER_CAPACITY = 4096;
/** A frame interval longer than this many periods is a missed frame
 *  (the definition E-R3-02 uses). */
const MISSED_PERIODS = 1.5;
/** A window is flagged when one interval is longer than this (a stall:
 *  headset taken off, system menu, a long compile). */
const GAP_MS = 250;
/** Mismatch tolerance between `coveredMs` and `windowMs` when the frame
 *  period is not known. */
const COVER_TOLERANCE_MS = 20;

/** Panel: 0.64 x 0.625 m at 1 m = 35 x 35 degrees (18 rows of 1.6 degree
 *  text). Its lower edge is 14.3 degrees below the line of sight, so that
 *  it clears the fps read-out; its centre is 3.3 degrees above. */
const PANEL_DISTANCE = 1.0;
const PANEL_W = 0.64;
const PANEL_H = 0.625;
const PANEL_Y = 0.0575;
const PX_PER_M = 1600;
const CANVAS_W = Math.round(PANEL_W * PX_PER_M);
const CANVAS_H = Math.round(PANEL_H * PX_PER_M);
const MARGIN_PX = 28;
const LINE_PITCH = 1.15;
/** Body text height in tenths of a degree: aim and smallest uniform size
 *  (R4 draft rules: body 1.6 degrees, nothing under 1.0). */
const BODY_TENTHS = 16;
const MIN_TENTHS = 10;

const COLOR_TEXT = '#e6edf5';
const COLOR_GOOD = '#7fe0c0';
const COLOR_WARN = '#ffd24a';
const COLOR_BAD = '#ff6677';
const COLOR_DIM = '#9fb0c4';

const NA = 'unavailable';
/** Report format: 2 = `timing.settle`, `timing.windows`, `sequence`. */
const SCHEMA = 2;
const RTT_EXTENSION = 'WEBGL_multisampled_render_to_texture';
const RTT_WARNING = 'Render-to-texture extension was disabled';

/** Extensions whose presence is reported by name (E-R3-01 and the
 *  techniques R3 weighs); the full supported list is reported as well. */
const NAMED_EXTENSIONS = [
	RTT_EXTENSION,
	'OCULUS_multiview',
	'OVR_multiview2',
	'KHR_parallel_shader_compile',
	'EXT_disjoint_timer_query_webgl2',
	'EXT_disjoint_timer_query',
	'WEBGL_compressed_texture_astc',
	'WEBGL_compressed_texture_etc',
	'WEBGL_compressed_texture_etc1',
	'EXT_texture_compression_bptc',
	'WEBGL_compressed_texture_s3tc',
	'EXT_color_buffer_float',
	'EXT_color_buffer_half_float',
	'EXT_float_blend',
	'OES_texture_float_linear',
	'EXT_texture_filter_anisotropic',
	'WEBGL_multi_draw',
	'WEBGL_debug_renderer_info',
];

/** `gl.getParameter` limits reported by name. */
const GL_LIMITS = [
	'MAX_TEXTURE_SIZE',
	'MAX_CUBE_MAP_TEXTURE_SIZE',
	'MAX_3D_TEXTURE_SIZE',
	'MAX_ARRAY_TEXTURE_LAYERS',
	'MAX_RENDERBUFFER_SIZE',
	'MAX_VIEWPORT_DIMS',
	'MAX_SAMPLES',
	'MAX_TEXTURE_IMAGE_UNITS',
	'MAX_VERTEX_TEXTURE_IMAGE_UNITS',
	'MAX_COMBINED_TEXTURE_IMAGE_UNITS',
	'MAX_VERTEX_ATTRIBS',
	'MAX_VERTEX_UNIFORM_VECTORS',
	'MAX_FRAGMENT_UNIFORM_VECTORS',
	'MAX_VARYING_VECTORS',
	'MAX_UNIFORM_BUFFER_BINDINGS',
	'MAX_UNIFORM_BLOCK_SIZE',
	'MAX_DRAW_BUFFERS',
	'MAX_ELEMENTS_VERTICES',
	'MAX_ELEMENTS_INDICES',
	'ALIASED_POINT_SIZE_RANGE',
	'ALIASED_LINE_WIDTH_RANGE',
];

function na(reason) {
	return `${NA}: ${reason}`;
}

function isNa(value) {
	return typeof value === 'string' && value.indexOf(NA) === 0;
}

function errorText(err) {
	return err && err.message ? err.message : String(err);
}

function round(n, digits = 2) {
	const f = Math.pow(10, digits);
	return Math.round(n * f) / f;
}

/** Typed arrays and array-likes become plain arrays (JSON). */
function plain(value) {
	if (value && typeof value === 'object' && typeof value.length === 'number')
		return Array.from(value);
	return value;
}

/** One read: its value, or `unavailable: <reason>` when it is missing or
 *  the read throws. */
function attempt(read, missing = 'not exposed by this browser') {
	try {
		const value = read();
		if (value === undefined || value === null) return na(missing);
		if (typeof value === 'number' && Number.isNaN(value)) return na('NaN');
		return plain(value);
	} catch (err) {
		return na(`the read threw "${errorText(err)}"`);
	}
}

// ── Safety ─────────────────────────────────────────────────────────────

function logFailure(label, err, onError) {
	try {
		console.error(`[dev] ${label} threw:`, err);
	} catch {
		// a console that fails must not keep the error from the Mac
	}
	try {
		if (onError) onError(err, label);
	} catch {
		// the error path must not throw either
	}
}

/**
 * Wraps a per-frame hook so that it cannot throw into the app's animation
 * loop (three.js would not request another frame: a frozen picture in the
 * headset). After its first exception the hook is switched off - it would
 * throw again every frame - and `onError` is told once. Nothing is
 * allocated on the path that does not throw.
 *
 * @param {string} label
 * @param {(delta: number) => void} body
 * @param {(err: unknown, label: string) => void} [onError]
 * @returns {(delta: number) => void}
 */
export function guardHook(label, body, onError) {
	let dead = false;
	return function devGuardedHook(delta) {
		if (dead) return;
		try {
			body(delta);
		} catch (err) {
			dead = true;
			logFailure(`${label} (switched off)`, err, onError);
		}
	};
}

/** The same for an event listener or a timer callback (it stays active). */
function guarded(label, body, onError) {
	return function devGuarded(event) {
		try {
			body(event);
		} catch (err) {
			logFailure(label, err, onError);
		}
	};
}

// ── Report channel ─────────────────────────────────────────────────────

/** POSTs one serialised report. Never throws and never rejects. */
async function postBody(body) {
	// No endpoint outside `webpack serve`: a POST would be a 404 (which
	// also fails tools/shot.sh), so none is made.
	if (!__DEVICE_REPORT__)
		return {
			saved: false,
			final: true,
			reason: 'no report endpoint in this build (only tools/dev.sh has one)',
		};
	let timer = 0;
	try {
		const bytes = new Blob([body]).size;
		if (bytes > REPORT_MAX_BYTES)
			return {
				saved: false,
				final: true,
				reason: `report too large (${bytes} bytes)`,
			};
		// A <base> element could point a relative URL at another host.
		const target = new URL(REPORT_PATH, document.baseURI);
		if (target.origin !== location.origin)
			return {
				saved: false,
				final: true,
				reason: 'the report URL is not on this origin',
			};

		const abort =
			typeof AbortController === 'function' ? new AbortController() : null;
		if (abort) timer = setTimeout(() => abort.abort(), REPORT_TIMEOUT_MS);
		const response = await fetch(REPORT_PATH, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body,
			cache: 'no-store',
			credentials: 'omit',
			redirect: 'error',
			signal: abort ? abort.signal : undefined,
		});
		let answer = null;
		try {
			answer = await response.json();
		} catch {
			answer = null; // not JSON: a captive portal, another server
		}
		if (!response.ok) {
			// The server's own sentence, e.g. why the folder is full.
			const said =
				answer && typeof answer.error === 'string'
					? `: ${answer.error.slice(0, 160)}`
					: '';
			return {
				saved: false,
				status: response.status,
				final: FINAL_STATUS.indexOf(response.status) !== -1,
				reason: `HTTP ${response.status}${said}`,
			};
		}
		if (!answer || answer.ok !== true || !answer.file)
			return {
				saved: false,
				final: false,
				reason: answer
					? `the server answered "${String(answer.error || 'no file name').slice(0, 160)}"`
					: 'the answer is not JSON (is this the dev server of tools/dev.sh?)',
			};
		return { saved: true, file: String(answer.file) };
	} catch (err) {
		return {
			saved: false,
			final: false,
			reason:
				err && err.name === 'AbortError'
					? `no answer within ${REPORT_TIMEOUT_MS / 1000} s`
					: errorText(err),
		};
	} finally {
		clearTimeout(timer);
	}
}

/**
 * Sends one report to the dev server, once. Never throws, never rejects
 * and never contacts another host.
 *
 * @param {object} payload JSON-serialisable; `payload.kind` names the file
 *   (`xrinfo`, `fps`, `hello` or `sweep`: the server refuses anything else)
 * @returns {Promise<{ saved: boolean, file?: string, reason?: string,
 *   status?: number, final?: boolean }>} `final`: trying again is pointless
 */
export async function postDeviceReport(payload) {
	let body;
	try {
		body = JSON.stringify(payload);
	} catch (err) {
		return {
			saved: false,
			final: true,
			reason: `not serialisable: ${errorText(err)}`,
		};
	}
	return postBody(body);
}

function storageSet(body) {
	try {
		if (__DEVICE_REPORT__) sessionStorage.setItem(PENDING_KEY, body);
	} catch {
		// storage blocked or full: the report is still in the page
	}
}

function storageTake() {
	try {
		return sessionStorage.getItem(PENDING_KEY);
	} catch {
		return null;
	}
}

/** Forgets the stored report, but only if it is still `body`. */
function storageClear(body) {
	try {
		if (sessionStorage.getItem(PENDING_KEY) === body)
			sessionStorage.removeItem(PENDING_KEY);
	} catch {
		// nothing to forget
	}
}

/**
 * One report that is sent until it is saved: RETRY_QUICK_TRIES tries
 * RETRY_QUICK_MS apart, then one every RETRY_SLOW_MS while the page lives
 * (or `maxTries` in total). A newer `submit` replaces the one waiting.
 * With `store`, the unsaved report is kept in `sessionStorage` and
 * `sendHello` sends it after a reload.
 *
 * @param {(state: object) => void} [onChange] called when `state` changes
 * @param {{ maxTries?: number, store?: boolean }} [options]
 * @returns {{ state: object, submit: (payload: object) => void,
 *   submitBody: (body: string) => void }}
 */
export function createOutbox(onChange, options = {}) {
	const maxTries = options.maxTries || 0;
	const state = {
		submitted: 0,
		tries: 0,
		sending: false,
		saved: false,
		file: null,
		/** Every file this outbox saved, oldest first. */
		files: [],
		reason: 'nothing sent yet',
		/** Another try is scheduled. */
		retrying: false,
		/** The server answered the last try with this HTTP status (0 = it
		 *  did not answer, or nothing was sent). */
		status: 0,
	};
	let body = null;
	let generation = 0;
	let timer = 0;

	function notify() {
		try {
			if (onChange) onChange(state);
		} catch (err) {
			logFailure('report outbox listener', err);
		}
	}

	function settle(mine, result) {
		if (mine !== generation) return; // replaced by a newer report
		state.sending = false;
		state.saved = result.saved;
		state.status = result.status || 0;
		if (result.saved) {
			state.file = result.file;
			state.files.push(result.file);
			state.reason = null;
			state.retrying = false;
			if (options.store) storageClear(body);
		} else {
			state.reason = result.reason;
			state.retrying =
				!result.final && (maxTries === 0 || state.tries < maxTries);
			if (state.retrying)
				timer = setTimeout(
					guarded('report retry', () => attempt(mine)),
					state.tries < RETRY_QUICK_TRIES ? RETRY_QUICK_MS : RETRY_SLOW_MS,
				);
		}
		notify();
	}

	function attempt(mine) {
		if (mine !== generation) return;
		state.tries++;
		state.sending = true;
		postBody(body)
			.then((result) => settle(mine, result))
			.catch((err) =>
				settle(mine, { saved: false, final: false, reason: errorText(err) }),
			);
	}

	function submitBody(text) {
		generation++;
		clearTimeout(timer);
		body = text;
		state.submitted++;
		state.tries = 0;
		state.saved = false;
		state.file = null;
		state.retrying = false;
		state.reason = 'sending';
		if (options.store) storageSet(body);
		attempt(generation);
	}

	return {
		state,
		submitBody,
		submit(payload) {
			let text;
			try {
				text = JSON.stringify(payload);
			} catch (err) {
				generation++;
				clearTimeout(timer);
				state.submitted++;
				state.sending = false;
				state.saved = false;
				state.retrying = false;
				state.reason = `not serialisable: ${errorText(err)}`;
				notify();
				return;
			}
			submitBody(text);
		},
	};
}

/**
 * Fields every report of this page carries (tools/device-report.sh prints
 * DEVICE or EMULATOR only for a report that has them).
 *
 * @param {string} kind `xrinfo`, `fps`, `hello` or `sweep`
 */
export function identity(kind) {
	const emulator = !!window.xrdevice;
	return {
		kind,
		schema: SCHEMA,
		// An emulator report describes desktop Chrome, not a headset.
		emulator,
		source: emulator
			? 'EMULATOR (IWER) - not a headset'
			: 'native WebXR (no emulator)',
		collectedAt: new Date().toISOString(),
		// The same in every report of one page load.
		pageLoadedAt: attempt(() => new Date(performance.timeOrigin).toISOString()),
	};
}

/**
 * Error-only report: what `{ kind, collectionErrors }` is posted with when
 * a read-out fails (three tries, then it gives up).
 *
 * @param {string} kind `xrinfo` or `fps`
 * @param {string[]} errors
 * @param {object} [extra] more fields
 */
export function postErrorReport(kind, errors, extra) {
	try {
		createOutbox(null, { maxTries: RETRY_QUICK_TRIES }).submit({
			...identity(kind),
			error: true,
			collectionErrors: errors.slice(),
			page: {
				userAgent: attempt(() => navigator.userAgent),
				url: location.href,
			},
			...extra,
		});
	} catch (err) {
		logFailure('error report', err);
	}
}

/**
 * Page load: one `kind: 'hello'` report (channel check before the headset
 * goes on) and, if the previous page load left an unsaved xrinfo report in
 * `sessionStorage`, that report again.
 *
 * @param {object} params dev URL parameters
 * @returns {{ state: object, subscribe: (fn: () => void) => void,
 *   whenSettled: (timeoutMs: number) => Promise<object> }} `state` is the
 *   outbox state of the hello report plus `resent` (the stored report)
 */
export function sendHello(params) {
	const listeners = [];
	const waiters = [];
	const tell = () => {
		for (const fn of listeners) fn();
		if (!outbox.state.sending) while (waiters.length) waiters.pop()();
	};
	const outbox = createOutbox(tell, { maxTries: RETRY_QUICK_TRIES });
	const state = outbox.state;
	state.resent = null;
	const brief = () => {
		const out = { saved: state.saved };
		if (state.saved) out.file = state.file;
		else out.reason = state.reason;
		if (state.resent) out.resent = state.resent;
		return out;
	};

	let pending = null;
	try {
		// Nothing is kept, and nothing read back, in a build without the
		// endpoint.
		const stored = __DEVICE_REPORT__ ? storageTake() : null;
		if (stored) {
			pending = JSON.parse(stored);
			pending.resent = {
				at: new Date().toISOString(),
				why: 'not saved by the page load that collected it; kept in sessionStorage',
			};
			const again = createOutbox(
				(s) => {
					state.resent = s.saved ? s.file : `NOT saved: ${s.reason}`;
					if (s.saved) storageClear(stored);
					tell();
				},
				{ maxTries: RETRY_QUICK_TRIES },
			);
			state.resent = 'sending';
			again.submit(pending);
		}
	} catch (err) {
		state.resent = `not sent: ${errorText(err)}`;
	}

	const send = (immersiveVr) => {
		outbox.submit({
			...identity('hello'),
			page: collectPage(params),
			xr: {
				navigatorXr: !!navigator.xr,
				immersiveVrSupported: immersiveVr,
			},
			storedReportFromLastLoad: pending !== null,
		});
	};
	try {
		if (navigator.xr && navigator.xr.isSessionSupported)
			navigator.xr
				.isSessionSupported('immersive-vr')
				.then((supported) => send(!!supported))
				.catch((err) =>
					send(na(`isSessionSupported threw "${errorText(err)}"`)),
				)
				.catch((err) => logFailure('hello report', err));
		else send(na('navigator.xr is not exposed'));
	} catch (err) {
		logFailure('hello report', err);
	}

	return {
		state,
		/** Whether this build has the report endpoint at all. */
		endpoint: __DEVICE_REPORT__,
		brief,
		subscribe(fn) {
			listeners.push(guarded('hello listener', fn));
		},
		/** Resolves with `{ saved, file | reason }` when the first try has
		 *  an outcome, or after `timeoutMs`. */
		whenSettled(timeoutMs) {
			if (state.tries > 0 && !state.sending) return Promise.resolve(brief());
			return new Promise((resolve) => {
				const timer = setTimeout(() => resolve(brief()), timeoutMs);
				waiters.push(() => {
					clearTimeout(timer);
					resolve(brief());
				});
			});
		},
	};
}

// ── Settle ─────────────────────────────────────────────────────────────

/** Whether a subtree holds a mesh. Recursion without a closure: it runs
 *  every frame while the read-out waits, and must allocate nothing. */
function hasMesh(root) {
	if (!root) return false;
	if (root.isMesh) return true;
	const children = root.children;
	for (let i = 0; i < children.length; i++)
		if (hasMesh(children[i])) return true;
	return false;
}

/**
 * The wait for a settled scene after the XR session starts: until both
 * controller models are in the scene (src/core/xr.js fetches them only
 * after the session starts; their GLB parse, texture upload and shader
 * compile are long frames) plus SETTLE_AFTER_MODELS_MS, and at most
 * SETTLE_TIMEOUT_MS (no controllers, one controller, hand tracking).
 *
 * @param {{ left: object|null, right: object|null }} controllers the live
 *   table of src/core/xr.js
 * @returns {{ restart: () => void, update: (now: number) => boolean,
 *   modelsAt: () => number, describe: () => object }}
 */
export function createSettle(controllers) {
	/** ms; -1 = not yet. In a typed array: written per frame. */
	const t = new Float64Array([-1, -1, -1]);
	const START = 0;
	const MODELS = 1;
	const DONE = 2;
	let frames = 0;
	let timedOut = false;
	let modelsAtDone = false;

	function modelsLoaded() {
		return !!(
			controllers &&
			controllers.left &&
			controllers.right &&
			hasMesh(controllers.left.mesh) &&
			hasMesh(controllers.right.mesh)
		);
	}

	return {
		restart() {
			t[START] = -1;
			t[MODELS] = -1;
			t[DONE] = -1;
			frames = 0;
			timedOut = false;
			modelsAtDone = false;
		},
		/** Once per frame of the session, with `performance.now()`. True
		 *  from the frame on which the scene counts as settled. */
		update(now) {
			if (t[START] < 0) t[START] = now;
			if (t[MODELS] < 0 && modelsLoaded()) t[MODELS] = now;
			if (t[DONE] >= 0) return true;
			frames++;
			if (t[MODELS] >= 0) {
				if (now - t[MODELS] < SETTLE_AFTER_MODELS_MS) return false;
				modelsAtDone = true;
			} else {
				if (now - t[START] < SETTLE_TIMEOUT_MS) return false;
				timedOut = true;
			}
			t[DONE] = now;
			return true;
		},
		/** `performance.now()` when both models were first seen, -1 = never. */
		modelsAt() {
			return t[MODELS];
		},
		/** For the report: what was waited for, and for how long. */
		describe() {
			return {
				rule: `both controller models in the scene, then ${SETTLE_AFTER_MODELS_MS} ms; at most ${SETTLE_TIMEOUT_MS} ms after the session started`,
				// When the wait ended (the first window opened after it).
				controllerModelsLoaded: modelsAtDone,
				timedOut,
				ms: t[DONE] >= 0 ? Math.round(t[DONE] - t[START]) : na('still waiting'),
				frames,
				modelsLoadedMs:
					t[MODELS] >= 0
						? Math.round(t[MODELS] - t[START])
						: na(
								'both controller models were never seen in the scene (no controllers, one controller, or hand tracking?)',
							),
				hands: ['left', 'right'].map(
					(hand) =>
						`${hand}: ${
							controllers && controllers[hand]
								? hasMesh(controllers[hand].mesh)
									? 'model loaded'
									: 'connected, no model'
								: 'not connected'
						}`,
				),
			};
		},
	};
}

// ── Frame intervals ────────────────────────────────────────────────────

function summarise(ring, count, scratch, periodMs) {
	const capacity = ring.length;
	const n = Math.min(count, capacity);
	if (n === 0) return na('no frame interval was recorded');
	const sorted = scratch.subarray(0, n);
	sorted.set(ring.subarray(0, n));
	sorted.sort();
	let sum = 0;
	let missed = 0;
	for (let i = 0; i < n; i++) {
		sum += sorted[i];
		if (periodMs > 0 && sorted[i] > MISSED_PERIODS * periodMs) missed++;
	}
	const rank = (p) =>
		sorted[Math.min(n - 1, Math.max(0, Math.ceil(p * n) - 1))];
	return {
		frames: n,
		// Intervals older than the ring's capacity were overwritten.
		overwritten: count > capacity ? count - capacity : 0,
		// The time these intervals add up to; compare with `windowMs`.
		coveredMs: round(sum, 1),
		meanMs: round(sum / n),
		p50Ms: round(rank(0.5)),
		p95Ms: round(rank(0.95)),
		p99Ms: round(rank(0.99)),
		maxMs: round(sorted[n - 1]),
		minMs: round(sorted[0]),
		missed:
			periodMs > 0
				? missed
				: na('needs session.frameRate to know the frame period'),
	};
}

/**
 * Records frame intervals in windows; nothing is allocated per frame.
 *
 * A window is opened and closed from a frame hook that was pushed AFTER
 * this sampler was created (the sampler's own hook must have run first in
 * the frame). `open()` in frame S and `close()` in frame E give both
 * series the intervals S..E. The XR series is fed by its own
 * `session.requestAnimationFrame` callback, which the browser runs AFTER
 * the app's animation loop (it is registered later), so the XR series has
 * its last interval only one frame after `close()`: read `summary()` from
 * the next frame on (`settled()` is true then). If a browser ran the two
 * callbacks in the other order, the XR series would be the intervals
 * S+1..E+1: the same count, one frame later, never a hole.
 *
 * @param {object} renderer THREE.WebGLRenderer
 * @param {Array<(delta: number) => void>} frameHooks
 * @param {number} capacity intervals kept per series (a ring)
 * @returns {{ open: () => void, close: () => void, settled: () => boolean,
 *   summary: (periodMs: number) => object }}
 */
export function createFrameSampler(renderer, frameHooks, capacity) {
	const callbackRing = new Float32Array(capacity);
	const xrRing = new Float32Array(capacity);
	const scratch = new Float32Array(capacity);
	/** Timestamps (ms; -1 = none yet). In a typed array, so that storing
	 *  a new one every frame allocates nothing. */
	const t = new Float64Array([-1, -1, -1, -1]);
	const XR = 0;
	const LOOP = 1;
	const OPENED = 2;
	const CLOSED = 3;
	let callbackCount = 0;
	let xrCount = 0;
	let session = null;
	let loopOpen = true;
	let xrOpen = true;
	/** The next XR timestamp is the window's first: no interval yet. */
	let xrSkip = false;
	/** The next XR interval is the window's last. */
	let xrLast = false;

	function onXRFrame(time) {
		if (session === null) return;
		if (xrOpen && !xrSkip && t[XR] >= 0) {
			xrRing[xrCount % capacity] = time - t[XR];
			xrCount++;
		}
		xrSkip = false;
		if (xrLast) {
			xrLast = false;
			xrOpen = false;
		}
		t[XR] = time;
		try {
			session.requestAnimationFrame(onXRFrame);
		} catch {
			session = null; // the session ended
		}
	}

	function attach() {
		const current = renderer.xr.getSession();
		if (!current || current === session) return;
		session = current;
		t[XR] = -1;
		try {
			session.requestAnimationFrame(onXRFrame);
		} catch {
			session = null;
		}
	}

	renderer.xr.addEventListener('sessionstart', guarded('sampler', attach));
	renderer.xr.addEventListener(
		'sessionend',
		guarded('sampler', () => {
			session = null;
			t[XR] = -1;
			xrSkip = false;
			xrLast = false;
		}),
	);
	if (renderer.xr.isPresenting) attach();

	frameHooks.push(
		guardHook('frame sampler', () => {
			const now = performance.now();
			if (loopOpen && t[LOOP] >= 0) {
				callbackRing[callbackCount % capacity] = now - t[LOOP];
				callbackCount++;
			}
			t[LOOP] = now;
			if (t[OPENED] < 0) t[OPENED] = now;
		}),
	);

	return {
		/** Starts a window at this frame. */
		open() {
			callbackCount = 0;
			xrCount = 0;
			loopOpen = true;
			xrOpen = true;
			xrLast = false;
			xrSkip = session !== null;
			t[OPENED] = t[LOOP];
			t[CLOSED] = -1;
		},
		/** This frame is the window's last. */
		close() {
			loopOpen = false;
			t[CLOSED] = t[LOOP];
			xrLast = session !== null && xrOpen;
		},
		/** The XR series has the window's last interval (or there is no
		 *  XR session). */
		settled() {
			return !xrLast;
		},
		/** @param {number} periodMs nominal frame period, 0 if unknown */
		summary(periodMs) {
			return {
				// From `open()` to `close()` (or to now), on the clock of the
				// app's animation loop.
				windowMs: round((t[CLOSED] >= 0 ? t[CLOSED] : t[LOOP]) - t[OPENED], 1),
				// Intervals between the timestamps the XR animation-frame
				// callback receives: the compositor's frame cadence.
				xrFrameTime:
					session === null && xrCount === 0
						? na('no XR session')
						: summarise(xrRing, xrCount, scratch, periodMs),
				// performance.now() deltas between runs of the app's
				// animation loop (includes main-thread jitter).
				callback: summarise(callbackRing, callbackCount, scratch, periodMs),
			};
		},
	};
}

/**
 * What is wrong with one timing window, as sentences that start with a
 * code word: EMPTY, OVERWRITTEN, MISMATCH (the intervals do not add up to
 * the window: frames are missing from the series), GAP (one interval
 * longer than GAP_MS: frames stopped), LONG (the window ended late).
 *
 * @param {object} series what `sampler.summary()` returned
 * @param {number} periodMs nominal frame period, 0 if unknown
 * @param {number} expectedMs the length asked for, 0 = any
 * @returns {{ basis: string, flags: string[] }} `basis`: the series the
 *   headline numbers are taken from
 */
export function windowFlags(series, periodMs, expectedMs) {
	const basis = isNa(series.xrFrameTime) ? 'callback' : 'xrFrameTime';
	const stats = series[basis];
	const flags = [];
	if (isNa(stats)) {
		flags.push('EMPTY: no frame interval was recorded');
	} else {
		const tolerance = periodMs > 0 ? periodMs : COVER_TOLERANCE_MS;
		if (stats.overwritten)
			flags.push(
				`OVERWRITTEN: only the last ${stats.frames} intervals were kept`,
			);
		else if (Math.abs(stats.coveredMs - series.windowMs) > tolerance)
			flags.push(
				`MISMATCH: the ${basis} intervals cover ${stats.coveredMs} ms of a ${series.windowMs} ms window`,
			);
		if (stats.maxMs > GAP_MS)
			flags.push(
				`GAP: one interval of ${stats.maxMs} ms (frames stopped: headset taken off, system menu, or a long stall)`,
			);
	}
	if (expectedMs > 0 && series.windowMs > expectedMs + GAP_MS)
		flags.push(
			`LONG: the window was to last ${expectedMs} ms and ended after ${series.windowMs} ms`,
		);
	return { basis, flags };
}

/**
 * `1680x1760 x2` when every view has the same size, otherwise each size
 * (`1280x800 + 0x800`): a mono emulator hands out a second view that is 0
 * pixels wide, and a headset is not obliged to give both eyes one size.
 *
 * @param {Array<number[]|null>} sizes `[width, height]` per view
 */
export function eyeSizesText(sizes) {
	if (!sizes || !sizes.length) return '?';
	const texts = sizes.map((size) =>
		Array.isArray(size) ? `${Math.round(size[0])}x${Math.round(size[1])}` : '?',
	);
	return texts.every((text) => text === texts[0])
		? `${texts[0]} x${texts.length}`
		: texts.join(' + ');
}

// ── Console capture ────────────────────────────────────────────────────

const MAX_DISTINCT_MESSAGES = 30;
const MAX_MESSAGE_CHARS = 300;
const captured = {
	installed: false,
	warn: new Map(),
	error: new Map(),
	dropped: 0,
};

function noteMessage(store, args) {
	let text = '';
	for (let i = 0; i < args.length; i++)
		text += (i ? ' ' : '') + String(args[i]);
	if (text.length > MAX_MESSAGE_CHARS) text = text.slice(0, MAX_MESSAGE_CHARS);
	const seen = store.get(text);
	if (seen !== undefined) store.set(text, seen + 1);
	else if (store.size < MAX_DISTINCT_MESSAGES) store.set(text, 1);
	else captured.dropped++;
}

/** Counts console warnings and errors from now on; the original functions
 *  are still called, so the console and tools/shot.sh see every message. */
export function captureConsole() {
	if (captured.installed) return;
	captured.installed = true;
	for (const level of ['warn', 'error']) {
		const original = console[level];
		const store = captured[level];
		console[level] = function devCapturedConsole() {
			try {
				noteMessage(store, arguments);
			} catch {
				// counting must never break logging
			}
			return original.apply(console, arguments);
		};
	}
}

function messageList(store) {
	return Array.from(store, ([text, count]) => ({ count, text }));
}

function countMatching(store, needle) {
	let total = 0;
	for (const [text, count] of store)
		if (text.indexOf(needle) !== -1) total += count;
	return total;
}

// ── Collectors (run once, inside one animation frame) ──────────────────

/** Smallest step of performance.now() seen (it may be coarsened). */
function timerStep() {
	let edge = performance.now();
	for (let pass = 0; pass < 2; pass++) {
		const from = edge;
		let spins = 0;
		while (edge === from && spins < 200000) {
			edge = performance.now();
			spins++;
		}
		if (edge === from)
			return na('performance.now() did not advance in 200000 calls');
		if (pass === 1) return round(edge - from, 4);
	}
	return na('not measured');
}

function collectPage(params) {
	return {
		userAgent: attempt(() => navigator.userAgent),
		userAgentData: attempt(() => {
			const data = navigator.userAgentData;
			if (!data) return undefined;
			return {
				brands: data.brands.map((b) => `${b.brand} ${b.version}`),
				mobile: data.mobile,
				platform: data.platform,
			};
		}, 'navigator.userAgentData is not exposed'),
		devicePixelRatio: attempt(() => window.devicePixelRatio),
		windowSize: [window.innerWidth, window.innerHeight],
		screenSize: attempt(() => [screen.width, screen.height]),
		hardwareConcurrency: attempt(
			() => navigator.hardwareConcurrency,
			'navigator.hardwareConcurrency is not exposed',
		),
		deviceMemory: attempt(
			() => navigator.deviceMemory,
			'navigator.deviceMemory is not exposed',
		),
		secureContext: attempt(() => window.isSecureContext),
		crossOriginIsolated: attempt(() => window.crossOriginIsolated),
		performanceNowStepMs: timerStep(),
		devBuild: __DEV__,
		reportEndpointInBuild: __DEVICE_REPORT__,
		url: location.href,
		urlParameters: Object.fromEntries(new URLSearchParams(location.search)),
		devParameters: params || {},
	};
}

function precisionFormat(gl, shader, kind) {
	return attempt(() => {
		const format = gl.getShaderPrecisionFormat(gl[shader], gl[kind]);
		if (!format) return undefined;
		return {
			rangeMin: format.rangeMin,
			rangeMax: format.rangeMax,
			precision: format.precision,
		};
	}, 'getShaderPrecisionFormat returned nothing');
}

function collectWebGL(renderer) {
	const gl = renderer.getContext();
	// null when the context is lost: then "absent" would be a guess.
	const listed = gl.getSupportedExtensions();
	const supported = listed || [];
	const has = (name) => supported.indexOf(name) !== -1;
	const parameter = (name) =>
		attempt(() => {
			if (gl[name] === undefined) return undefined;
			return gl.getParameter(gl[name]);
		}, `gl.${name} is not defined in this context`);

	const debugInfo = has('WEBGL_debug_renderer_info')
		? gl.getExtension('WEBGL_debug_renderer_info')
		: null;
	const noDebugInfo = 'WEBGL_debug_renderer_info is not supported';
	const limits = {};
	for (const name of GL_LIMITS) limits[name] = parameter(name);
	const extensions = {};
	for (const name of NAMED_EXTENSIONS)
		extensions[name] = listed
			? has(name)
			: na('getSupportedExtensions() returned null (context lost?)');
	const capabilities = {};
	for (const key of Object.keys(renderer.capabilities)) {
		const value = renderer.capabilities[key];
		if (typeof value !== 'function') capabilities[key] = value;
	}
	capabilities.maxAnisotropy = attempt(() =>
		renderer.capabilities.getMaxAnisotropy(),
	);

	return {
		isWebGL2:
			typeof WebGL2RenderingContext !== 'undefined' &&
			gl instanceof WebGL2RenderingContext,
		unmaskedRenderer: debugInfo
			? attempt(() => gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL))
			: na(noDebugInfo),
		unmaskedVendor: debugInfo
			? attempt(() => gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL))
			: na(noDebugInfo),
		renderer: parameter('RENDERER'),
		vendor: parameter('VENDOR'),
		version: parameter('VERSION'),
		shadingLanguageVersion: parameter('SHADING_LANGUAGE_VERSION'),
		limits,
		precision: {
			vertexHighFloat: precisionFormat(gl, 'VERTEX_SHADER', 'HIGH_FLOAT'),
			fragmentHighFloat: precisionFormat(gl, 'FRAGMENT_SHADER', 'HIGH_FLOAT'),
			vertexMediumFloat: precisionFormat(gl, 'VERTEX_SHADER', 'MEDIUM_FLOAT'),
			fragmentMediumFloat: precisionFormat(
				gl,
				'FRAGMENT_SHADER',
				'MEDIUM_FLOAT',
			),
			vertexHighInt: precisionFormat(gl, 'VERTEX_SHADER', 'HIGH_INT'),
			fragmentHighInt: precisionFormat(gl, 'FRAGMENT_SHADER', 'HIGH_INT'),
		},
		contextAttributes: attempt(
			() => ({ ...gl.getContextAttributes() }),
			'getContextAttributes() returned null (context lost?)',
		),
		drawingBuffer: [gl.drawingBufferWidth, gl.drawingBufferHeight],
		drawingBufferColorSpace: attempt(
			() => gl.drawingBufferColorSpace,
			'gl.drawingBufferColorSpace is not exposed',
		),
		threeCapabilities: capabilities,
		extensions,
		supportedExtensions: supported.slice().sort(),
	};
}

function collectSession(renderer, context) {
	const session = renderer.xr.getSession();
	if (!session) return na('no XR session');
	const spaces = context.referenceSpaces || [];
	return {
		frameRate: attempt(
			() => session.frameRate,
			'session.frameRate is not exposed',
		),
		supportedFrameRates: attempt(
			() => session.supportedFrameRates,
			'session.supportedFrameRates is not exposed',
		),
		updateTargetFrameRate: typeof session.updateTargetFrameRate === 'function',
		enabledFeatures: attempt(
			() => session.enabledFeatures,
			'session.enabledFeatures is not exposed',
		),
		visibilityState: attempt(() => session.visibilityState),
		environmentBlendMode: attempt(() => session.environmentBlendMode),
		interactionMode: attempt(
			() => session.interactionMode,
			'session.interactionMode is not exposed',
		),
		// Measured by src/dev/boot.js, which wraps requestReferenceSpace: a
		// reference space does not carry its own type.
		referenceSpace: spaces.length
			? spaces[spaces.length - 1]
			: na(
					context.lateStart
						? 'the session started before the read-out was loaded'
						: 'no granted requestReferenceSpace call was seen',
				),
		referenceSpacesGranted: spaces.slice(),
		renderState: {
			depthNear: attempt(() => session.renderState.depthNear),
			depthFar: attempt(() => session.renderState.depthFar),
			baseLayerSet: !!session.renderState.baseLayer,
			// three.js r165 chooses its layer path from this value when the
			// session is set (WebXRManager.js 282): undefined = XRWebGLLayer.
			layers: attempt(
				() => session.renderState.layers && session.renderState.layers.length,
				'renderState.layers is undefined or null: this browser has no WebXR Layers',
			),
		},
		globals: {
			XRWebGLBinding: typeof XRWebGLBinding !== 'undefined',
			XRProjectionLayer: typeof XRProjectionLayer !== 'undefined',
			XRMediaBinding: typeof XRMediaBinding !== 'undefined',
			// The prototype is tested, as E-R3-01 line 11 words it.
			requestViewportScale:
				typeof XRView !== 'undefined'
					? 'requestViewportScale' in XRView.prototype
					: na('no global XRView'),
		},
	};
}

function collectLayer(renderer) {
	const session = renderer.xr.getSession();
	const layer = renderer.xr.getBaseLayer();
	if (!session || !layer) return na('no XR session or no XR layer');
	const binding = renderer.xr.getBinding();
	const field = (name) =>
		attempt(() => layer[name], `layer.${name} is not exposed`);
	const out = {
		// Fact: three.js created an XRWebGLBinding only on the projection path.
		path: binding ? 'projection' : 'XRWebGLLayer',
		class: attempt(() => layer.constructor && layer.constructor.name),
		ignoreDepthValues: field('ignoreDepthValues'),
		fixedFoveation: field('fixedFoveation'),
	};
	if (binding) {
		out.textureWidth = field('textureWidth');
		out.textureHeight = field('textureHeight');
		out.textureArrayLength = field('textureArrayLength');
		out.layout = field('layout');
		out.mipLevels = field('mipLevels');
		out.quality = field('quality');
		out.nativeProjectionScaleFactor = attempt(
			() => binding.nativeProjectionScaleFactor,
			'binding.nativeProjectionScaleFactor is not exposed',
		);
		out.bindingUsesDepthValues = attempt(
			() => binding.usesDepthValues,
			'binding.usesDepthValues is not exposed',
		);
	} else {
		out.framebufferWidth = field('framebufferWidth');
		out.framebufferHeight = field('framebufferHeight');
		out.antialias = field('antialias');
		out.framebuffer = layer.framebuffer
			? 'opaque XR framebuffer'
			: 'null (the canvas framebuffer is drawn to)';
	}
	// Asked on both paths: one forum report doubts the value on a Quest 3.
	out.nativeFramebufferScaleFactor = attempt(
		() => XRWebGLLayer.getNativeFramebufferScaleFactor(session),
		'XRWebGLLayer.getNativeFramebufferScaleFactor is not exposed',
	);
	return out;
}

const RAD2DEG = 180 / Math.PI;

/** Field of view of one eye from its projection matrix (derived). */
function eyeFov(camera, viewportWidth) {
	const e = camera.projectionMatrix.elements;
	const tanLeft = (e[8] - 1) / e[0];
	const tanRight = (e[8] + 1) / e[0];
	const left = Math.atan(tanLeft) * RAD2DEG;
	const right = Math.atan(tanRight) * RAD2DEG;
	const out = {
		leftDeg: round(left, 1),
		rightDeg: round(right, 1),
		upDeg: round(Math.atan((e[9] + 1) / e[5]) * RAD2DEG, 1),
		downDeg: round(Math.atan((e[9] - 1) / e[5]) * RAD2DEG, 1),
	};
	if (viewportWidth > 0) {
		// Render-target pixels per degree: averaged over the eye, and at
		// the centre of a flat (tangent) projection. Not display pixels.
		out.pixelsPerDegreeMean = round(viewportWidth / (right - left), 1);
		out.pixelsPerDegreeCentre = round(
			viewportWidth / (tanRight - tanLeft) / RAD2DEG,
			1,
		);
	}
	return out;
}

function collectSubImage(renderer, view) {
	const binding = renderer.xr.getBinding();
	if (!binding)
		return na('no XRWebGLBinding: three.js is on the XRWebGLLayer path');
	return attempt(() => {
		const sub = binding.getViewSubImage(renderer.xr.getBaseLayer(), view);
		const size = (name) => attempt(() => sub[name], `${name} is not exposed`);
		return {
			colorTexture: !!sub.colorTexture,
			// What the browser OFFERS. An input of r165's decision (CL-39):
			// three.js takes the depth texture - and then switches the
			// render-to-texture extension off - only when the layer's
			// `ignoreDepthValues` is not true.
			depthStencilTexture: !!sub.depthStencilTexture,
			motionVectorTexture: !!sub.motionVectorTexture,
			imageIndex: size('imageIndex'),
			colorTextureWidth: size('colorTextureWidth'),
			colorTextureHeight: size('colorTextureHeight'),
			depthStencilTextureWidth: size('depthStencilTextureWidth'),
			depthStencilTextureHeight: size('depthStencilTextureHeight'),
			viewport: attempt(() => [
				sub.viewport.x,
				sub.viewport.y,
				sub.viewport.width,
				sub.viewport.height,
			]),
		};
	}, 'getViewSubImage returned nothing');
}

function collectViews(renderer) {
	const session = renderer.xr.getSession();
	if (!session) return na('no XR session');
	const cameras = renderer.xr.getCamera().cameras || [];
	const frame = renderer.xr.getFrame();
	const pose = attempt(
		() => frame.getViewerPose(renderer.xr.getReferenceSpace()),
		'no viewer pose in this frame',
	);
	const views = isNa(pose) ? [] : Array.from(pose.views);
	const count = Math.max(cameras.length, views.length);
	const list = [];
	for (let i = 0; i < count; i++) {
		const camera = cameras[i];
		const view = views[i];
		const noView = isNa(pose) ? pose : na('no XRView with this index');
		const entry = {
			// The viewport three.js renders this eye into.
			viewport: camera
				? [
						camera.viewport.x,
						camera.viewport.y,
						camera.viewport.z,
						camera.viewport.w,
					]
				: na('three.js has no camera for this view'),
			fov: camera
				? attempt(() => eyeFov(camera, camera.viewport.z))
				: na('three.js has no camera for this view'),
		};
		if (view) {
			entry.eye = attempt(() => view.eye);
			entry.recommendedViewportScale = attempt(
				() => view.recommendedViewportScale,
				'view.recommendedViewportScale is not exposed (or null)',
			);
			entry.requestViewportScale =
				typeof view.requestViewportScale === 'function';
			entry.subImage = collectSubImage(renderer, view);
		} else {
			entry.eye = noView;
			entry.recommendedViewportScale = noView;
			entry.requestViewportScale = noView;
			entry.subImage = noView;
		}
		list.push(entry);
	}
	return { count: views.length || cameras.length, list };
}

function collectInputSources(renderer) {
	const session = renderer.xr.getSession();
	if (!session) return na('no XR session');
	return Array.from(session.inputSources).map((source) => {
		const pad = source.gamepad;
		return {
			handedness: attempt(() => source.handedness),
			targetRayMode: attempt(() => source.targetRayMode),
			profiles: attempt(() => source.profiles),
			hand: !!source.hand,
			gamepad: pad
				? {
						mapping: attempt(() => pad.mapping),
						buttons: attempt(() => pad.buttons.length),
						axes: attempt(() => pad.axes.length),
						hapticActuators: attempt(
							() => pad.hapticActuators && pad.hapticActuators.length,
							'gamepad.hapticActuators is not exposed',
						),
						vibrationActuator: !!pad.vibrationActuator,
					}
				: na('this input source has no gamepad'),
		};
	});
}

function collectThree(renderer) {
	const target = renderer.getRenderTarget();
	const info = renderer.info;
	const size = renderer.getDrawingBufferSize(new THREE.Vector2());
	const maxSamples = renderer.capabilities.maxSamples;
	return {
		revision: THREE.REVISION,
		foveation: attempt(
			() => renderer.xr.getFoveation(),
			'renderer.xr.getFoveation() is undefined (no XR layer)',
		),
		pixelRatio: renderer.getPixelRatio(),
		drawingBufferSize: [size.x, size.y],
		outputColorSpace: renderer.outputColorSpace,
		toneMapping: renderer.toneMapping,
		xrRenderTarget:
			target && target.isXRRenderTarget
				? {
						width: target.width,
						height: target.height,
						// As three.js set it; an XRWebGLLayer target has 0
						// because the browser owns that framebuffer.
						samples: target.samples,
						effectiveSamples: Math.min(maxSamples, target.samples),
						depthBuffer: target.depthBuffer,
						stencilBuffer: target.stencilBuffer,
						depthTexture: !!target.depthTexture,
						resolveDepthBuffer: target.resolveDepthBuffer,
					}
				: na('the current render target is not the XR render target'),
		// The numbers of the previous frame (both eyes in a session).
		info: {
			calls: info.render.calls,
			triangles: info.render.triangles,
			lines: info.render.lines,
			points: info.render.points,
			geometries: info.memory.geometries,
			textures: info.memory.textures,
			programs: info.programs ? info.programs.length : na('no program list'),
		},
	};
}

/**
 * Which MSAA resolve path three.js r165 takes for the XR target (CL-39).
 * `inputs` are facts read here; `path` is DERIVED from them with the rule
 * of r165 (WebXRManager.js 282-349 and 722-725, WebGLRenderer.js
 * 2185-2208, WebGLTextures.js 2027-2033) and cross-checked against
 * three's own render-target properties.
 */
function collectMsaa(renderer, report) {
	const gl = renderer.getContext();
	const target = renderer.getRenderTarget();
	const layer = report.layer;
	const onProjection = !isNa(layer) && layer.path === 'projection';
	const samples =
		target && target.isXRRenderTarget
			? target.samples
			: na('no XR render target');
	const listed =
		(gl.getSupportedExtensions() || []).indexOf(RTT_EXTENSION) !== -1;
	const firstView =
		!isNa(report.views) && report.views.list[0] ? report.views.list[0] : null;
	const warnings = countMatching(captured.warn, RTT_WARNING);

	const internals = attempt(() => {
		if (!target || !target.isXRRenderTarget) return undefined;
		const props = renderer.properties.get(target);
		const flag = (name) =>
			props[name] === undefined ? 'not set' : props[name];
		const bound = gl.getParameter(gl.FRAMEBUFFER_BINDING);
		let boundIs = 'another framebuffer';
		if (bound === null) boundIs = 'the canvas (default) framebuffer';
		else if (bound === props.__webglMultisampledFramebuffer)
			boundIs =
				'three.js multisampled framebuffer (renderbuffers, resolved by blit)';
		// Before the next test: on the XRWebGLLayer path three.js stores
		// the layer's own framebuffer as its `__webglFramebuffer`.
		else if (
			!isNa(layer) &&
			!onProjection &&
			bound === renderer.xr.getBaseLayer().framebuffer
		)
			boundIs = 'the XRWebGLLayer framebuffer';
		else if (bound === props.__webglFramebuffer)
			boundIs = 'three.js framebuffer with the layer textures attached';
		return {
			useRenderToTexture: flag('__useRenderToTexture'),
			autoAllocateDepthBuffer: flag('__autoAllocateDepthBuffer'),
			hasExternalTextures: flag('__hasExternalTextures'),
			multisampledFramebuffer:
				props.__webglMultisampledFramebuffer !== undefined,
			boundFramebuffer: boundIs,
		};
	}, 'no XR render target');

	const inputs = {
		contextAntialias: attempt(() => gl.getContextAttributes().antialias),
		layerPath: isNa(layer) ? layer : layer.path,
		targetSamples: samples,
		maxSamples: renderer.capabilities.maxSamples,
		extensionListed: listed,
		layerIgnoreDepthValues: isNa(layer) ? layer : layer.ignoreDepthValues,
		depthStencilTextureSupplied:
			firstView && !isNa(firstView.subImage)
				? firstView.subImage.depthStencilTexture
				: firstView
					? firstView.subImage
					: na('no view'),
		disabledWarningCount: warnings,
		// Measured on the framebuffer bound when the read-out ran (the one
		// three.js draws the frame into).
		boundFramebufferSamples: attempt(() => gl.getParameter(gl.SAMPLES)),
		boundFramebufferSampleBuffers: attempt(() =>
			gl.getParameter(gl.SAMPLE_BUFFERS),
		),
		threeInternal: internals,
	};

	let path;
	let reason;
	if (isNa(layer)) {
		path = na('no XR layer');
		reason = 'no XR session';
	} else if (!onProjection) {
		path = 'browser';
		reason =
			'XRWebGLLayer path: three.js only passes antialias to the layer; the browser owns the sample count and the resolve';
	} else if (!(samples > 0)) {
		path = 'none';
		reason = 'the XR render target has 0 samples (context antialias is off)';
	} else if (!listed) {
		path = 'blit';
		reason = `${RTT_EXTENSION} is absent: multisampled renderbuffers and one blitFramebuffer per frame`;
	} else if (layer.ignoreDepthValues === true) {
		path = 'in-tile';
		reason = `${RTT_EXTENSION} is present and the layer gives three.js no depth texture (ignoreDepthValues true)`;
	} else {
		path = 'blit';
		reason =
			'the layer hands three.js a depth texture (ignoreDepthValues is not true), so r165 switches the extension off: multisampled renderbuffers and one blitFramebuffer per frame';
	}

	let agrees = na('three.js render-target properties could not be read');
	if (!isNa(internals) && onProjection && samples > 0) {
		const internalPath =
			listed && internals.useRenderToTexture !== false ? 'in-tile' : 'blit';
		agrees = internalPath === path;
	} else if (!isNa(internals) && !isNa(path)) {
		// No multisampled three.js target on the other paths.
		agrees = internals.multisampledFramebuffer === false;
	}

	return {
		inputs,
		path,
		pathIs: 'derived',
		reason,
		agreesWithThreeInternals: agrees,
		warningSeen: warnings > 0,
	};
}

function verdict(actual, pass) {
	if (isNa(actual)) return 'UNREAD';
	return pass ? 'PASS' : 'FAIL';
}

/** The twelve predictions of E-R3-01, each judged on its own. */
function collectPredictions(report) {
	const session = report.session;
	const noSession = isNa(session) ? session : null;
	const ext = report.webgl.extensions;
	const layer = report.layer;
	const out = [];
	const add = (id, claim, actual, pass) =>
		out.push({ id, claim, actual, verdict: verdict(actual, pass) });

	const rate = noSession || session.frameRate;
	add(1, 'session.frameRate = 90', rate, rate === 90);
	const rates = noSession || session.supportedFrameRates;
	add(
		2,
		'supportedFrameRates = 72, 80, 90, 120',
		rates,
		Array.isArray(rates) && rates.join(',') === '72,80,90,120',
	);
	const path = isNa(layer) ? layer : layer.path;
	add(
		3,
		'session.renderState.layers is defined (projection-layer path)',
		path,
		path === 'projection',
	);
	let eye = na('no view');
	if (isNa(report.views)) eye = report.views;
	else if (report.views.list.length)
		// A view without a viewport is not read, which is not a FAIL.
		eye = report.views.list.every((v) => Array.isArray(v.viewport))
			? report.views.list
					.map((v) => `${v.viewport[2]}x${v.viewport[3]}`)
					.join(' ')
			: na('a view has no viewport');
	add(
		4,
		'each view viewport at scale 1.0 is 1680 x 1760',
		eye,
		!isNa(eye) && eye.split(' ').every((size) => size === '1680x1760'),
	);
	// With a lost context the extension list is `unavailable`: UNREAD.
	const astcEtc = isNa(ext.WEBGL_compressed_texture_astc)
		? ext.WEBGL_compressed_texture_astc
		: `astc ${ext.WEBGL_compressed_texture_astc}, etc ${ext.WEBGL_compressed_texture_etc}`;
	add(
		5,
		'WEBGL_compressed_texture_astc and _etc present',
		astcEtc,
		ext.WEBGL_compressed_texture_astc === true &&
			ext.WEBGL_compressed_texture_etc === true,
	);
	const precision = report.webgl.threeCapabilities.precision;
	add(
		6,
		'renderer.capabilities.precision = highp',
		precision,
		precision === 'highp',
	);
	const msaa = report.msaa;
	const ignore = isNa(layer) ? layer : layer.ignoreDepthValues;
	add(
		7,
		`${RTT_EXTENSION} present AND ignoreDepthValues = true AND no "${RTT_WARNING}" warning`,
		isNa(ignore) || isNa(ext[RTT_EXTENSION]) || isNa(msaa)
			? [ignore, ext[RTT_EXTENSION], msaa].find(isNa)
			: `extension ${ext[RTT_EXTENSION]}, ${path} layer ignoreDepthValues ${ignore}, warnings ${msaa.inputs.disabledWarningCount}`,
		// The claim is about the projection layer (glProjLayer).
		ext[RTT_EXTENSION] === true &&
			path === 'projection' &&
			ignore === true &&
			!msaa.warningSeen,
	);
	add(
		8,
		'OCULUS_multiview present',
		ext.OCULUS_multiview,
		ext.OCULUS_multiview === true,
	);
	add(
		9,
		'KHR_parallel_shader_compile absent',
		ext.KHR_parallel_shader_compile,
		ext.KHR_parallel_shader_compile === false,
	);
	add(
		10,
		'EXT_disjoint_timer_query_webgl2 absent',
		ext.EXT_disjoint_timer_query_webgl2,
		ext.EXT_disjoint_timer_query_webgl2 === false,
	);
	const scale = noSession || session.globals.requestViewportScale;
	add(
		11,
		'XRView.prototype.requestViewportScale absent',
		scale,
		scale === false,
	);
	add(
		12,
		'OVR Metrics eye-buffer size equals line 4 and App GPU time follows the page load',
		na('read from the OVR Metrics overlay, not from the page'),
		false,
	);
	return out;
}

/** Paths of every `unavailable: ...` value in the report. */
function listUnavailable(value, path, out) {
	if (isNa(value)) out.push(`${path} - ${value.slice(NA.length + 2)}`);
	else if (Array.isArray(value))
		value.forEach((item, i) => listUnavailable(item, `${path}[${i}]`, out));
	else if (value && typeof value === 'object')
		for (const key of Object.keys(value))
			listUnavailable(value[key], path ? `${path}.${key}` : key, out);
	return out;
}

function sectionInto(report, name, collect) {
	try {
		report[name] = collect();
	} catch (err) {
		report.collectionErrors.push(`${name}: ${errorText(err)}`);
		report[name] = na(`the ${name} collector threw "${errorText(err)}"`);
	}
}

/** The sections every read-out shares: what the page, the context, the
 *  session, the layer and three.js are, read inside one XR frame. */
function collectState(report, renderer, context) {
	const section = (name, collect) => sectionInto(report, name, collect);
	section('page', () => collectPage(context.params));
	section('webgl', () => collectWebGL(renderer));
	section('session', () => collectSession(renderer, context));
	section('layer', () => collectLayer(renderer));
	section('views', () => collectViews(renderer));
	section('inputSources', () => collectInputSources(renderer));
	section('three', () => collectThree(renderer));
	section('msaa', () => collectMsaa(renderer, report));
	section('boot', collectBoot);
	section('memory', collectMemory);
	section('contextLost', () => contextLossOf(renderer).describe());
}

/**
 * The state sections alone, for another read-out (src/dev/sweep.js). Call
 * `captureConsole()` before the session starts, and this inside an XR
 * animation frame.
 *
 * @param {object} renderer
 * @param {{ params?: object, referenceSpaces?: string[], lateStart: boolean }} context
 * @returns {object} `page`, `webgl`, `session`, `layer`, `views`,
 *   `inputSources`, `three`, `msaa`, `boot`, `memory`, `contextLost` and
 *   `collectionErrors`
 */
export function collectSnapshot(renderer, context) {
	const report = { collectionErrors: [] };
	collectState(report, renderer, context);
	return report;
}

/**
 * @param {object} renderer
 * @param {{ params?: object, referenceSpaces?: string[], lateStart: boolean,
 *   timing: (frameRate: number) => object, readOut: () => object }} context
 */
function collectReport(renderer, context) {
	const report = {
		...identity('xrinfo'),
		// 1 = sent after the first timing window; 2 = sent again with the
		// second window (same collection, same page load).
		sequence: 1,
		lateStart: context.lateStart,
		collectionErrors: [],
	};
	const section = (name, collect) => sectionInto(report, name, collect);
	collectState(report, renderer, context);
	section('timing', () =>
		context.timing(isNa(report.session) ? 0 : report.session.frameRate),
	);
	// What the read-out itself adds to the frame it measures.
	section('readOut', context.readOut);
	section('consoleMessages', () => ({
		captureStartedBeforeSession: !context.lateStart,
		warnings: messageList(captured.warn),
		errors: messageList(captured.error),
		distinctMessagesDropped: captured.dropped,
	}));
	section('predictions', () => collectPredictions(report));
	report.unavailable = listUnavailable(report, '', []);
	return report;
}

// ── Headline (panel, DOM, `[SHOT_READY]`) ──────────────────────────────

function yesNo(value) {
	if (isNa(value)) return '?';
	return value ? 'yes' : 'no';
}

function show(value) {
	if (isNa(value) || value === undefined || value === null) return '?';
	return Array.isArray(value) ? value.join('/') : String(value);
}

/** Milliseconds for a panel row: one decimal below 100, none above. */
function ms(value) {
	if (typeof value !== 'number') return '?';
	return value < 100 ? value.toFixed(1) : String(Math.round(value));
}

/** The timing windows of a report (schema 2), always two entries. */
function windowsOf(report) {
	const timing = report.timing;
	const list =
		!isNa(timing) && Array.isArray(timing.windows) ? timing.windows : [];
	return [list[0], list[1]];
}

/** One timing window, compact; null when it was not measured. */
function windowHeadline(w) {
	if (!w || isNa(w)) return null;
	const stats = w[w.basis];
	const out = {
		index: w.index,
		source: w.basis,
		windowMs: w.windowMs,
		flags: w.flags,
	};
	if (isNa(stats)) return { ...out, frames: 0 };
	return {
		...out,
		coveredMs: stats.coveredMs,
		frames: stats.frames,
		meanMs: stats.meanMs,
		p50Ms: stats.p50Ms,
		p95Ms: stats.p95Ms,
		maxMs: stats.maxMs,
		missed: stats.missed,
	};
}

/** Compact facts shared by the panel, the DOM and `[SHOT_READY]`. */
function headlineOf(report) {
	const webgl = report.webgl;
	const layer = report.layer;
	const session = report.session;
	const timing = report.timing;
	const gpu = isNa(webgl)
		? '?'
		: isNa(webgl.unmaskedRenderer)
			? `${show(webgl.renderer)} (masked)`
			: webgl.unmaskedRenderer;
	let layerText = '?';
	if (!isNa(layer))
		layerText =
			layer.path === 'projection'
				? `projection ${show(layer.textureWidth)}x${show(layer.textureHeight)}`
				: `XRWebGLLayer ${show(layer.framebufferWidth)}x${show(layer.framebufferHeight)}`;
	let eye = '?';
	let views = 0;
	if (!isNa(report.views)) {
		views = report.views.count;
		// Every view's size unless they are all equal: the first view's
		// size with "x2" would hide a second view that differs.
		eye = eyeSizesText(
			report.views.list.map((v) =>
				Array.isArray(v.viewport) ? [v.viewport[2], v.viewport[3]] : null,
			),
		);
	}
	const rate = isNa(session)
		? '?'
		: `${show(session.frameRate)} of ${show(session.supportedFrameRates)}`;
	const [first, second] = windowsOf(report).map(windowHeadline);
	const msaa = report.msaa;
	let msaaText = '?';
	if (!isNa(msaa) && !isNa(msaa.path)) {
		// What three.js asked for on its own target; on the XRWebGLLayer
		// path what the bound framebuffer reports.
		const samples =
			msaa.path === 'browser'
				? show(msaa.inputs.boundFramebufferSamples)
				: show(Math.min(msaa.inputs.maxSamples, msaa.inputs.targetSamples));
		const names = {
			'in-tile': 'in-tile resolve (msaaRTT)',
			blit: 'blit resolve every frame',
			browser: 'resolved by the browser',
			none: 'off',
		};
		msaaText = `x${samples} ${names[msaa.path]}`;
	}
	const settle = !isNa(timing) && timing.settle ? timing.settle : null;
	return {
		gpu,
		layer: layerText,
		eye,
		views,
		rate,
		msaa: msaaText,
		settle: settle
			? {
					ms: settle.ms,
					controllerModelsLoaded: settle.controllerModelsLoaded,
					modelsLoadedMs: settle.modelsLoadedMs,
					timedOut: settle.timedOut,
				}
			: null,
		windows: [first, second],
		// The first window (what `frame` was before there were two).
		frame: first,
	};
}

/** `foveation 1`, or both values when the layer does not report what
 *  three.js asked for: the layer's own value is what is applied. */
function foveationText(report) {
	const asked = isNa(report.three) ? '?' : show(report.three.foveation);
	const applied = isNa(report.layer) ? '?' : show(report.layer.fixedFoveation);
	return applied === asked
		? `foveation ${applied}`
		: `foveation layer ${applied}, asked ${asked}`;
}

function settleLine(settle) {
	if (!settle) return { text: 'settle ?', color: COLOR_BAD };
	const seconds = (value) =>
		typeof value === 'number' ? `${(value / 1000).toFixed(1)} s` : '?';
	const models =
		typeof settle.modelsLoadedMs === 'number'
			? `models at ${seconds(settle.modelsLoadedMs)}`
			: 'models not seen';
	return settle.timedOut
		? {
				text: `settle TIMED OUT ${seconds(settle.ms)}, ${models}`,
				color: COLOR_WARN,
			}
		: { text: `settle ${seconds(settle.ms)}, ${models}`, color: COLOR_TEXT };
}

function windowLine(n, w, pendingText) {
	if (!w) return { text: `w${n} ${pendingText}`, color: COLOR_WARN };
	if (!w.frames)
		return { text: `w${n} no frame interval recorded`, color: COLOR_BAD };
	if (w.flags.length) {
		// The first flag's code word (GAP, MISMATCH, LONG, MODELS ...).
		const code = String(w.flags[0]).split(':')[0];
		const seconds = (value) =>
			typeof value === 'number' ? (value / 1000).toFixed(1) : '?';
		return {
			text: `w${n} ${code} max ${ms(w.maxMs)}, ${seconds(w.coveredMs)} of ${seconds(w.windowMs)} s`,
			color: COLOR_BAD,
		};
	}
	return {
		text: `w${n} ${ms(w.meanMs)} p95 ${ms(w.p95Ms)} max ${ms(w.maxMs)}, miss ${show(w.missed)}`,
		color: COLOR_TEXT,
	};
}

/**
 * The 18 lines of the panel. Each is written to stay under about 35
 * characters with the values a headset is expected to report, so that the
 * body size of 1.6 degrees is kept; longer values wrap or shrink the panel.
 */
function panelLines(report, savedLine, pendingText) {
	const title = {
		text: report.emulator
			? 'XR INFO - EMULATOR, not a headset'
			: 'XR INFO - HEADSET',
		color: report.emulator ? COLOR_WARN : COLOR_GOOD,
		bold: true,
	};
	const lines = [title, savedLine];
	const text = (line) => lines.push({ text: line, color: COLOR_TEXT });
	const h = headlineOf(report);
	const webgl = report.webgl;
	const layer = report.layer;
	const three = report.three;
	const ext = isNa(webgl) ? {} : webgl.extensions;
	const firstView =
		!isNa(report.views) && report.views.list[0] ? report.views.list[0] : null;
	const ppd =
		firstView && !isNa(firstView.fov)
			? show(firstView.fov.pixelsPerDegreeCentre)
			: '?';
	// What the browser offers; three.js takes it only when the layer's
	// ignoreDepthValues is not true.
	const depth =
		firstView && !isNa(firstView.subImage)
			? yesNo(firstView.subImage.depthStencilTexture)
			: 'n/a';
	const scale = isNa(report.session)
		? '?'
		: yesNo(report.session.globals.requestViewportScale);
	const precision = isNa(webgl) ? '?' : show(webgl.threeCapabilities.precision);
	const foveation = foveationText(report);

	if (report.collectionErrors && report.collectionErrors.length)
		lines.push({
			text: `ERRORS ${report.collectionErrors.length}: ${report.collectionErrors[0]}`,
			color: COLOR_BAD,
		});
	text(`GPU ${h.gpu}`);
	text(`rate ${h.rate} Hz`);
	text(`layer ${h.layer}`);
	text(`eye ${h.eye}, ${ppd} px/deg`);
	text(
		`depth offered ${depth}, ignDepth ${isNa(layer) ? '?' : show(layer.ignoreDepthValues)}`,
	);
	text(`MSAA ${h.msaa}`);
	text(
		foveation.indexOf('asked') === -1
			? `${foveation}, precision ${precision}`
			: `${foveation}; ${precision}`,
	);
	text(
		`ASTC ${yesNo(ext.WEBGL_compressed_texture_astc)} ETC ${yesNo(
			ext.WEBGL_compressed_texture_etc,
		)} BPTC ${yesNo(ext.EXT_texture_compression_bptc)} S3TC ${yesNo(
			ext.WEBGL_compressed_texture_s3tc,
		)}`,
	);
	text(
		`multiview OCULUS ${yesNo(ext.OCULUS_multiview)} OVR ${yesNo(ext.OVR_multiview2)}`,
	);
	text(
		`msaaRTT ${yesNo(ext[RTT_EXTENSION])}, parallelCompile ${yesNo(
			ext.KHR_parallel_shader_compile,
		)}`,
	);
	text(
		`timerQuery ${yesNo(ext.EXT_disjoint_timer_query_webgl2)}, viewportScale ${scale}`,
	);
	lines.push(settleLine(h.settle));
	lines.push(windowLine(1, h.windows[0], 'not measured'));
	lines.push(windowLine(2, h.windows[1], pendingText));
	const frames = h.windows
		.map((w) => (w ? w.frames : null))
		.filter((n) => n !== null)
		.join('+');
	text(
		`frames ${frames || '?'}, calls ${isNa(three) ? '?' : three.info.calls}; times ms`,
	);
	if (Array.isArray(report.predictions)) {
		const count = (verdict) =>
			report.predictions.filter((p) => p.verdict === verdict);
		const failed = count('FAIL').map((p) => p.id);
		text(
			`E-R3-01 ${count('PASS').length} pass, ${failed.length} fail${
				failed.length ? ` (${failed.join(' ')})` : ''
			}, ${count('UNREAD').length} unread`,
		);
	} else {
		text('E-R3-01 not judged (see errors)');
	}
	return lines;
}

// ── Panel and DOM ──────────────────────────────────────────────────────

function degToPx(deg) {
	return 2 * Math.tan((deg * Math.PI) / 360) * PANEL_DISTANCE * PX_PER_M;
}

function pxToDeg(px) {
	return (Math.atan(px / PX_PER_M / PANEL_DISTANCE / 2) * 360) / Math.PI;
}

function fontOf(row, px) {
	return `${row.bold ? 'bold ' : ''}${px}px monospace`;
}

/** Wraps every line at spaces to `room` pixels at font size `px`. */
function wrapRows(ctx, lines, px, room) {
	const rows = [];
	let widest = 0;
	for (const line of lines) {
		ctx.font = fontOf(line, px);
		let row = '';
		const push = () => {
			widest = Math.max(widest, ctx.measureText(row).width);
			rows.push({ text: row, color: line.color, bold: line.bold });
		};
		for (const word of String(line.text).split(' ')) {
			const candidate = row ? `${row} ${word}` : word;
			if (row && ctx.measureText(candidate).width > room) {
				push();
				row = `  ${word}`;
			} else {
				row = candidate;
			}
		}
		push();
	}
	return { rows, widest };
}

function createPanel(camera) {
	const canvas = document.createElement('canvas');
	canvas.width = CANVAS_W;
	canvas.height = CANVAS_H;
	const ctx = canvas.getContext('2d');
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.minFilter = THREE.LinearFilter;
	texture.generateMipmaps = false;
	const mesh = new THREE.Mesh(
		new THREE.PlaneGeometry(PANEL_W, PANEL_H),
		new THREE.MeshBasicMaterial({
			map: texture,
			transparent: true,
			depthTest: false,
			toneMapped: false,
		}),
	);
	mesh.name = 'Dev_XrInfoPanel';
	mesh.renderOrder = 10001;
	mesh.position.set(0, PANEL_Y, -PANEL_DISTANCE);
	camera.add(mesh);

	const roomW = CANVAS_W - 2 * MARGIN_PX;
	const roomH = CANVAS_H - 2 * MARGIN_PX;

	/** Sizes the lines without drawing anything: the rows, the size of
	 *  each and whether it all fits. */
	function layout(lines) {
		let px = 0;
		let wrapped = null;
		let uniform = false;
		for (let tenths = BODY_TENTHS; tenths >= MIN_TENTHS; tenths--) {
			px = Math.round(degToPx(tenths / 10));
			wrapped = wrapRows(ctx, lines, px, roomW);
			if (
				wrapped.rows.length * px * LINE_PITCH <= roomH &&
				wrapped.widest <= roomW
			) {
				uniform = true;
				break;
			}
		}
		const rows = wrapped.rows;
		let fits = rows.length * px * LINE_PITCH <= roomH;
		let smallest = px;
		for (const row of rows) {
			row.px = px;
			if (uniform) continue;
			// Smallest size reached: a row that is still too wide (one
			// unbroken word) is shrunk by itself rather than clipped.
			ctx.font = fontOf(row, px);
			const width = ctx.measureText(row.text).width;
			if (width <= roomW) continue;
			row.px = Math.floor((px * roomW) / width);
			ctx.font = fontOf(row, row.px);
			if (ctx.measureText(row.text).width > roomW) fits = false;
			smallest = Math.min(smallest, row.px);
		}
		return {
			rows,
			px,
			summary: {
				lines: rows.map((row) => row.text),
				fits,
				rows: rows.length,
				textDeg: round(pxToDeg(px), 2),
				smallestRowDeg: round(pxToDeg(smallest), 2),
			},
		};
	}

	/** Draws the lines; returns what was drawn and whether it all fits. */
	function draw(lines) {
		const { rows, px, summary } = layout(lines);
		const pitch = px * LINE_PITCH;
		ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
		ctx.fillStyle = 'rgba(4, 8, 14, 0.94)';
		ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
		ctx.textAlign = 'left';
		ctx.textBaseline = 'middle';
		for (let i = 0; i < rows.length; i++) {
			ctx.font = fontOf(rows[i], rows[i].px);
			ctx.fillStyle = rows[i].color;
			ctx.fillText(rows[i].text, MARGIN_PX, MARGIN_PX + (i + 0.5) * pitch);
		}
		texture.needsUpdate = true;
		return summary;
	}

	return { mesh, draw, measure: (lines) => layout(lines).summary };
}

/** `20261203-051840-xrinfo.json` -> `05:18:40 UTC` (short enough for
 *  one panel row; the file name is in the DOM and in `[SHOT_READY]`). */
function savedTime(file) {
	const m = /^\d{8}-(\d{2})(\d{2})(\d{2})-/.exec(String(file));
	return m ? `${m[1]}:${m[2]}:${m[3]} UTC` : String(file);
}

function createDom() {
	const pre = document.createElement('pre');
	pre.id = 'dev-xrinfo';
	pre.style.cssText =
		'position:fixed;left:8px;top:40px;z-index:1000;margin:0;padding:6px 8px;max-width:30vw;' +
		'max-height:calc(100vh - 130px);overflow:auto;background:rgba(0,0,0,0.72);color:#cfd8e6;' +
		'font:10px/1.3 monospace;white-space:pre-wrap;word-break:break-word';
	document.body.appendChild(pre);
	return pre;
}

function compactPanel(panel) {
	const { fits, rows, textDeg, smallestRowDeg } = panel;
	return { fits, rows, textDeg, smallestRowDeg };
}

// ── Entry ──────────────────────────────────────────────────────────────

/**
 * @param {{ camera: object, renderer: object, controllers: object }} globals
 * @param {Array<(delta: number) => void>} frameHooks
 * @param {{ params?: object, referenceSpaces?: string[], hello?: object }} [options]
 *   `referenceSpaces` is the live list of granted reference-space types
 *   kept by src/dev/boot.js; `hello` is what `sendHello` returned
 * @returns {{ state: object, headline: () => object,
 *   whenDone: (timeoutMs: number) => Promise<boolean> }}
 */
export function startXrInfo(
	{ camera, renderer, controllers },
	frameHooks,
	options = {},
) {
	captureConsole();
	contextLossOf(renderer);
	const lateStart = renderer.xr.isPresenting;
	const sampler = createFrameSampler(renderer, frameHooks, SAMPLER_CAPACITY);
	// Main-thread ms per frame over the same windows (budget B.1).
	const cpu = createCpuTimer(renderer, SAMPLER_CAPACITY);
	const settle = createSettle(controllers);
	const panel = createPanel(camera);
	const dom = createDom();
	const hello = options.hello || null;

	// waiting (no session) -> settling -> sampling -> closing (one frame)
	// -> [report 1] between -> sampling -> closing -> [report 2] done
	const WAITING = 0;
	const SETTLING = 1;
	const SAMPLING = 2;
	const CLOSING = 3;
	const BETWEEN = 4;
	const DONE = 5;
	const PHASES = [
		'waiting',
		'settling',
		'sampling',
		'closing',
		'between',
		'done',
	];
	let phase = WAITING;
	/** 0 = first window, 1 = second. */
	let windowIndex = 0;
	/** performance.now() values, in a typed array so that a write per
	 *  frame allocates nothing. */
	const clock = new Float64Array([-1, -1, -1, -1e12]);
	const SESSION = 0;
	const OPENED = 1;
	const FIRST_CLOSED = 2;
	const VISIBLE_SINCE = 3;
	let visible = true;
	let watchedSession = null;
	let periodMs = 0;
	let drawPending = false;
	let drawFailed = false;
	let draws = 0;
	let errorPosts = 0;
	/** Why each window was thrown away and reopened. */
	const restarts = [[], []];
	const visibilityLog = [];
	const errors = [];
	const waiters = [];

	const state = {
		phase: PHASES[phase],
		collected: false,
		error: null,
		report: null,
		saved: false,
		file: null,
		files: [],
		reason: 'not collected yet',
		panel: null,
	};

	function setPhase(next) {
		phase = next;
		state.phase = PHASES[next];
	}

	const outbox = createOutbox(
		(sent) => {
			state.saved = sent.saved;
			state.file = sent.file;
			state.files = sent.files;
			state.reason = sent.reason;
			requestDraw();
			release();
		},
		{ store: true },
	);

	/** Finished = both windows done (or given up) and the last report has
	 *  an outcome; later tries of a failed POST go on in the background. */
	function finished() {
		return (
			phase === DONE &&
			(outbox.state.submitted === 0 ||
				(!outbox.state.sending && outbox.state.tries > 0))
		);
	}

	function release() {
		if (!finished()) return;
		while (waiters.length) waiters.pop()(true);
	}

	// ── What the panel says ──

	function savedLine() {
		const sent = outbox.state;
		const which = `report ${sent.submitted} of 2`;
		if (sent.saved)
			return {
				text: `${which} saved: ${savedTime(sent.file)}`,
				color: COLOR_GOOD,
			};
		if (sent.sending && sent.tries <= 1)
			return { text: `${which}: sending to the Mac ...`, color: COLOR_DIM };
		const earlier = sent.files.length
			? ` (report ${sent.files.length} was saved)`
			: '';
		// A reload sends the kept report again (sessionStorage); pointless
		// only when this build has no endpoint at all.
		let hint = '';
		if (sent.retrying) hint = ' - still trying; reload the page to try again';
		else if (sent.status) hint = '; reload the page to try again';
		return {
			text: `${which} NOT saved: ${sent.reason}${hint}${earlier}`,
			color: COLOR_BAD,
		};
	}

	function linkLine() {
		if (!hello) return null;
		if (!hello.endpoint)
			return {
				text: 'Mac link: none in this build (only tools/dev.sh has one)',
				color: COLOR_WARN,
			};
		const link = hello.state;
		// A report the last page load could not save was sent again.
		let kept = '';
		if (link.resent)
			kept = `; report kept from the last page load: ${
				/\.json$/.test(link.resent)
					? `saved ${savedTime(link.resent)}`
					: link.resent
			}`;
		if (link.saved)
			return {
				text: `Mac link OK (hello saved ${savedTime(link.file)})${kept}`,
				color: COLOR_GOOD,
			};
		if (link.tries === 0 || (link.sending && link.tries <= 1))
			return { text: 'Mac link: checking ...', color: COLOR_DIM };
		return {
			text: `Mac link FAILED: ${link.reason}${link.retrying ? ' - still trying' : ''}${kept}`,
			color: COLOR_BAD,
		};
	}

	function currentLines() {
		if (state.collected)
			return panelLines(
				state.report,
				savedLine(),
				// DONE without a second window: the session ended, or the
				// read-out failed (then the ERRORS line says why).
				phase === DONE
					? 'not measured'
					: `in ${SECOND_WINDOW_DELAY_MS / 1000} s: keep the headset on`,
			);
		const link = linkLine();
		if (state.error)
			return [
				{ text: 'XR INFO - read-out FAILED', color: COLOR_BAD, bold: true },
				outbox.state.submitted
					? savedLine()
					: { text: 'an error report was sent to the Mac', color: COLOR_DIM },
				{ text: String(state.error), color: COLOR_TEXT },
			];
		const lines = [{ text: 'XR INFO', color: COLOR_WARN, bold: true }];
		if (link) lines.push(link);
		lines.push({
			text:
				'waiting for the XR session. Then keep the headset on for about ' +
				`${Math.round((2 * SAMPLE_MS + SECOND_WINDOW_DELAY_MS + 4000) / 1000)} s: ` +
				`settle (controller models + ${SETTLE_AFTER_MODELS_MS / 1000} s), a ${SAMPLE_MS / 1000} s window, ` +
				`${SECOND_WINDOW_DELAY_MS / 1000} s pause, a second ${SAMPLE_MS / 1000} s window.`,
			color: COLOR_TEXT,
		});
		return lines;
	}

	function drawNow() {
		drawPending = false;
		let lines = null;
		let drawn = false;
		try {
			lines = currentLines();
			state.panel = panel.draw(lines);
			drawn = true;
			draws++;
			// How the panel was laid out in the headset: text height in
			// degrees, rows, whether it all fitted (in the next report).
			if (state.collected) state.report.panel = compactPanel(state.panel);
		} catch (err) {
			// Reported once; later draws are still tried (and still guarded).
			if (!drawFailed) {
				drawFailed = true;
				logFailure('xrinfo panel draw', err);
				// Draws again, with the error line, if the panel still can.
				fail(err, 'panel draw', false);
				return;
			}
		}
		// The flat page gets the text even when the canvas could not be drawn.
		try {
			const shown = drawn
				? state.panel.lines
				: lines
					? lines.map((line) => line.text)
					: ['XR INFO - the panel text could not be built'];
			dom.textContent =
				shown.join('\n') +
				(state.files.length ? `\nfiles: ${state.files.join(', ')}` : '') +
				(state.report ? `\n\n${JSON.stringify(state.report, null, 1)}` : '');
		} catch (err) {
			logFailure('xrinfo page text', err);
		}
	}

	/** Redraws the panel, but never while a timing window is open: the
	 *  canvas upload would be a long frame inside the measurement. */
	function requestDraw() {
		if (phase === SAMPLING || phase === CLOSING) drawPending = true;
		else drawNow();
	}

	/**
	 * Every exception of the read-out ends here; nothing is rethrown. The
	 * Mac is told (an error-only report, and the full report's
	 * `collectionErrors` if it is sent later).
	 */
	function fail(err, where, fatal) {
		const text = `${where}: ${errorText(err)}`;
		errors.push(text);
		state.error = state.error ? `${state.error}; ${text}` : text;
		if (state.report && Array.isArray(state.report.collectionErrors))
			state.report.collectionErrors.push(text);
		if (errorPosts < MAX_ERROR_POSTS) {
			errorPosts++;
			postErrorReport('xrinfo', errors, {
				sequence: 'error',
				phase: PHASES[phase],
				collected: state.collected,
			});
		}
		if (fatal) setPhase(DONE);
		requestDraw();
		release();
	}

	// ── Timing ──

	function windowReport(index) {
		const series = sampler.summary(periodMs);
		const { basis, flags } = windowFlags(series, periodMs, SAMPLE_MS);
		const stats = series[basis];
		const models = settle.modelsAt();
		if (models >= clock[OPENED] && models <= clock[OPENED] + series.windowMs)
			flags.push(
				`MODELS: the controller models arrived ${Math.round(models - clock[OPENED])} ms into this window (the settle wait had timed out)`,
			);
		return {
			index: index + 1,
			// After the read-out's first frame in the session.
			openedMs: Math.round(clock[OPENED] - clock[SESSION]),
			windowMs: series.windowMs,
			basis,
			// The time the intervals of `basis` add up to.
			coveredMs: isNa(stats) ? stats : stats.coveredMs,
			flags,
			// Times this window was thrown away and opened again because
			// the session stopped being visible.
			restarts: restarts[index].slice(),
			xrFrameTime: series.xrFrameTime,
			callback: series.callback,
			// ms from the start of the animation-frame callback to the
			// return of renderer.render, over the same frames.
			cpu: cpu.summary(),
			// The frame before the collection (both eyes, read-out included).
			drawCalls: renderer.info.render.calls,
			triangles: renderer.info.render.triangles,
		};
	}

	function timingSection(frameRate) {
		periodMs = frameRate > 0 ? 1000 / frameRate : 0;
		const first = windowReport(0);
		return {
			sampleMs: SAMPLE_MS,
			periodMs:
				periodMs > 0 ? round(periodMs) : na('session.frameRate is not known'),
			missedMeans: `an interval longer than ${MISSED_PERIODS} periods`,
			// The series the headline numbers are taken from.
			basis: first.basis,
			settle: settle.describe(),
			windows: [
				first,
				na(
					`not measured yet: it opens ${SECOND_WINDOW_DELAY_MS / 1000} s after the first, and this report is then sent again (sequence 2)`,
				),
			],
			visibilityChanges: visibilityLog.slice(),
		};
	}

	function readOutSection() {
		const views = renderer.xr.getCamera().cameras.length || 1;
		return {
			// `three.info.calls` includes these: the panel is one draw call
			// per view in every frame.
			drawCalls: panel.mesh.visible ? views : 0,
			panelDraws: draws,
			fpsReadOutAlsoOn: !!(options.params && options.params.fps),
		};
	}

	/** First window done: collect everything, POST, then draw. */
	function finishFirst(now) {
		clock[FIRST_CLOSED] = now;
		let report;
		try {
			report = collectReport(renderer, {
				params: options.params,
				referenceSpaces: options.referenceSpaces,
				lateStart,
				timing: timingSection,
				readOut: readOutSection,
			});
			state.collected = true;
		} catch (err) {
			report = {
				...identity('xrinfo'),
				sequence: 1,
				error: true,
				collectionErrors: [`collectReport: ${errorText(err)}`],
				page: {
					userAgent: attempt(() => navigator.userAgent),
					url: location.href,
				},
			};
		}
		// Errors from before the collection (a listener, the hello report).
		for (const text of errors) report.collectionErrors.push(text);
		if (report.collectionErrors.length)
			state.error = report.collectionErrors.join('; ');
		state.report = report;
		windowIndex = 1;
		setPhase(state.collected ? BETWEEN : DONE);
		// Layout only (nothing is drawn yet), so that the report says how
		// the panel is laid out; then the POST; the draw comes last, so a
		// draw that fails cannot keep the report from the Mac.
		try {
			report.panel = compactPanel(panel.measure(currentLines()));
		} catch (err) {
			report.panel = na(`the panel layout threw "${errorText(err)}"`);
		}
		outbox.submit(report);
		drawNow();
	}

	/** Second window done: the same report, with both windows, again. */
	function finishSecond() {
		const report = state.report;
		try {
			report.timing.windows[1] = windowReport(1);
			report.timing.visibilityChanges = visibilityLog.slice();
		} catch (err) {
			const text = `second window: ${errorText(err)}`;
			errors.push(text);
			report.collectionErrors.push(text);
			state.error = report.collectionErrors.join('; ');
		}
		report.sequence = 2;
		report.secondWindowAt = new Date().toISOString();
		delete report.unavailable;
		report.unavailable = listUnavailable(report, '', []);
		setPhase(DONE);
		outbox.submit(report);
		drawNow();
	}

	function openWindow(now) {
		sampler.open();
		cpu.start();
		clock[OPENED] = now;
		setPhase(SAMPLING);
	}

	// ── Session events ──

	const onVisibility = guarded(
		'xrinfo visibility listener',
		() => {
			const session = renderer.xr.getSession();
			const now = performance.now();
			const text = session ? String(session.visibilityState) : 'no session';
			const nowVisible = !session || text === 'visible' || text === 'undefined';
			if (visibilityLog.length < 20)
				visibilityLog.push(`${text} at ${Math.round(now - clock[SESSION])} ms`);
			if (nowVisible && !visible) clock[VISIBLE_SINCE] = now;
			// A window that the session left is thrown away and opened
			// again SETTLE_AFTER_VISIBLE_MS after the session is back.
			if (!nowVisible && (phase === SAMPLING || phase === CLOSING)) {
				restarts[windowIndex].push(
					`${text} ${Math.round(now - clock[OPENED])} ms into the window`,
				);
				setPhase(windowIndex === 0 ? SETTLING : BETWEEN);
			}
			visible = nowVisible;
		},
		(err) => fail(err, 'visibility listener', false),
	);

	function watchSession() {
		const session = renderer.xr.getSession();
		if (!session || session === watchedSession) return;
		watchedSession = session;
		visible = true;
		session.addEventListener('visibilitychange', onVisibility);
		if (session.visibilityState && session.visibilityState !== 'visible')
			onVisibility();
	}

	panel.mesh.visible = renderer.xr.isPresenting;
	renderer.xr.addEventListener(
		'sessionstart',
		guarded(
			'xrinfo sessionstart listener',
			() => {
				panel.mesh.visible = true;
				watchSession();
			},
			(err) => fail(err, 'sessionstart listener', false),
		),
	);
	renderer.xr.addEventListener(
		'sessionend',
		guarded(
			'xrinfo sessionend listener',
			() => {
				panel.mesh.visible = false;
				watchedSession = null;
				visible = true;
				if (phase === DONE) return;
				if (!state.collected) {
					// The session ended before the read-out was taken: start
					// over with the next one.
					setPhase(WAITING);
					windowIndex = 0;
					return;
				}
				// Report 1 is on the Mac; there will be no second window.
				try {
					state.report.timing.windows[1] = na(
						'the XR session ended before the second window',
					);
				} catch {
					// no timing section to note it in
				}
				setPhase(DONE);
				requestDraw();
				release();
			},
			(err) => fail(err, 'sessionend listener', false),
		),
	);
	if (lateStart) guarded('xrinfo', watchSession)();
	if (hello)
		hello.subscribe(() => {
			// Only the waiting panel shows the link line.
			if (!state.collected) requestDraw();
		});

	drawNow();

	// Nothing below allocates: it runs in every frame of the session.
	function onFrame() {
		cpu.hookStart(performance.now());
		if (phase === DONE) return;
		if (drawPending && phase !== SAMPLING && phase !== CLOSING) drawNow();
		if (!renderer.xr.isPresenting) return;
		const now = performance.now();
		if (phase === WAITING) {
			setPhase(SETTLING);
			clock[SESSION] = now;
			settle.restart();
		}
		// Also after the wait: models that arrive late are still noticed.
		const settled = settle.update(now);
		if (!visible) return;
		if (phase === SETTLING) {
			if (!settled || now - clock[VISIBLE_SINCE] < SETTLE_AFTER_VISIBLE_MS)
				return;
			openWindow(now);
		} else if (phase === BETWEEN) {
			if (
				now - clock[FIRST_CLOSED] < SECOND_WINDOW_DELAY_MS ||
				now - clock[VISIBLE_SINCE] < SETTLE_AFTER_VISIBLE_MS
			)
				return;
			openWindow(now);
		} else if (phase === SAMPLING) {
			if (now - clock[OPENED] < SAMPLE_MS) return;
			sampler.close();
			cpu.stop();
			setPhase(CLOSING);
		} else if (phase === CLOSING) {
			// One frame after the window's last one: the XR series has
			// its last interval now (see createFrameSampler).
			if (windowIndex === 0) finishFirst(now);
			else finishSecond();
		}
	}
	frameHooks.push(
		guardHook('xrinfo frame hook', onFrame, (err) =>
			fail(err, 'frame hook', true),
		),
	);

	return {
		state,
		/** Compact object for `[SHOT_READY]`. */
		headline() {
			const out = {
				phase: state.phase,
				collected: state.collected,
				emulator: !!window.xrdevice,
				saved: state.saved,
			};
			if (state.saved) out.file = state.file;
			else out.reason = state.reason;
			out.reports = {
				submitted: outbox.state.submitted,
				saved: state.files.slice(),
				retrying: outbox.state.retrying,
			};
			if (state.error) out.error = state.error;
			if (state.collected) {
				Object.assign(out, headlineOf(state.report));
				out.unavailable = state.report.unavailable.length;
				out.predictions = Array.isArray(state.report.predictions)
					? state.report.predictions
							.map((p) => `${p.id}:${p.verdict}`)
							.join(' ')
					: 'not judged';
			}
			if (state.panel) out.panel = compactPanel(state.panel);
			return out;
		},
		/** Resolves true when both windows are done (or the read-out gave
		 *  up) and the last POST has an outcome, false after `timeoutMs`. */
		whenDone(timeoutMs) {
			if (finished()) return Promise.resolve(true);
			return new Promise((resolve) => {
				const timer = setTimeout(() => resolve(false), timeoutMs);
				waiters.push((value) => {
					clearTimeout(timer);
					resolve(value);
				});
			});
		},
	};
}
