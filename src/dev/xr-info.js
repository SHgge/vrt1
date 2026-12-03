/**
 * @file Dev-only headset read-out, `?xrinfo=1`, and the report channel
 * from the headset to the Mac (owner: quest-render-engineer; experiment
 * E-R3-01 of docs/research/R3-realtime-techniques-quest.md, task T-003).
 *
 * Three exports, all in the lazy dev chunk (never loaded without a dev
 * URL parameter):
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
 *       caller is told why. A failed POST never throws.
 *   createFrameSampler(...)     frame intervals without per-frame
 *       allocation: two preallocated Float32Array rings, one fed by the
 *       timestamp the XR animation-frame callback receives, one by
 *       `performance.now()` in the app's animation loop.
 *   startXrInfo(...)            the read-out itself.
 *
 * The read-out waits for the XR session, lets 10 frames pass, measures
 * frame intervals for 3 s and then, inside one animation frame, reads
 * the WebGL context, the XR session, its layer and views, three.js state
 * and the MSAA resolve path three.js r165 takes (CL-39). It only READS:
 * no renderer, layer or session value is changed. The exceptions, none of
 * which changes what is drawn: `getExtension` is called for
 * `WEBGL_debug_renderer_info` (needed for the GPU string) and, through
 * `capabilities.getMaxAnisotropy()`, for `EXT_texture_filter_anisotropic`;
 * `console.warn` / `console.error` are wrapped (and still called) to count
 * messages; one extra `session.requestAnimationFrame` callback records
 * the frame timestamps.
 *
 * A value that cannot be read is the string `unavailable: <reason>`,
 * never omitted and never guessed; `report.unavailable` lists them all.
 * `report.emulator` says whether `window.xrdevice` (IWER) is present: an
 * emulator report describes desktop Chrome, NOT a headset.
 *
 * Output: a camera-fixed canvas panel in the headset view (16 headline
 * lines, body text 1.6 degrees high as R4's draft rule RU-02 asks; the
 * whole panel steps down in 0.1 degree steps and wraps at spaces until
 * everything fits, and reports `fits`), the full report in a `<pre>` on
 * the flat page, and the report file on the Mac. The panel is drawn three
 * times in total (waiting, collected, saved), never per frame.
 */
/* global __DEVICE_REPORT__ */
import * as THREE from 'three';

const REPORT_PATH = '__device-report';
/** The server refuses more than 256 KiB; stay under it. */
const REPORT_MAX_BYTES = 250000;
const REPORT_TIMEOUT_MS = 5000;

const SETTLE_FRAMES = 10;
const SAMPLE_MS = 3000;
const SAMPLER_CAPACITY = 1024;
/** A frame interval longer than this many periods is a missed frame
 *  (the definition E-R3-02 uses). */
const MISSED_PERIODS = 1.5;

/** Panel: 0.64 x 0.59 m at 1 m = 35 x 33 degrees (17 rows of 1.6 degree
 *  text), centred 2.3 degrees above the line of sight so that it clears
 *  the fps read-out below. */
const PANEL_DISTANCE = 1.0;
const PANEL_W = 0.64;
const PANEL_H = 0.59;
const PANEL_Y = 0.04;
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

// ── Report channel ─────────────────────────────────────────────────────

/**
 * Sends one report to the dev server. Never throws and never contacts
 * another host.
 *
 * @param {object} payload JSON-serialisable; `payload.kind` names the file
 * @returns {Promise<{ saved: boolean, file?: string, reason?: string }>}
 */
export async function postDeviceReport(payload) {
	// No endpoint outside `webpack serve`: a POST would be a 404 (which
	// also fails tools/shot.sh), so none is made.
	if (!__DEVICE_REPORT__)
		return {
			saved: false,
			reason: 'no report endpoint in this build (only tools/dev.sh has one)',
		};
	let body;
	try {
		body = JSON.stringify(payload);
	} catch (err) {
		return { saved: false, reason: `not serialisable: ${errorText(err)}` };
	}
	const bytes = new Blob([body]).size;
	if (bytes > REPORT_MAX_BYTES)
		return { saved: false, reason: `report too large (${bytes} bytes)` };
	// A <base> element could point a relative URL at another host.
	const target = new URL(REPORT_PATH, document.baseURI);
	if (target.origin !== location.origin)
		return { saved: false, reason: 'the report URL is not on this origin' };

	const abort =
		typeof AbortController === 'function' ? new AbortController() : null;
	const timer = abort ? setTimeout(() => abort.abort(), REPORT_TIMEOUT_MS) : 0;
	try {
		const response = await fetch(REPORT_PATH, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body,
			cache: 'no-store',
			credentials: 'omit',
			redirect: 'error',
			signal: abort ? abort.signal : undefined,
		});
		if (!response.ok)
			return { saved: false, reason: `HTTP ${response.status}` };
		const answer = await response.json();
		if (!answer || answer.ok !== true || !answer.file)
			return {
				saved: false,
				reason: `server answered "${(answer && answer.error) || 'no file name'}"`,
			};
		return { saved: true, file: String(answer.file) };
	} catch (err) {
		return {
			saved: false,
			reason:
				err && err.name === 'AbortError'
					? `no answer within ${REPORT_TIMEOUT_MS / 1000} s`
					: errorText(err),
		};
	} finally {
		clearTimeout(timer);
	}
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
 * Records frame intervals; nothing is allocated per frame.
 *
 * @param {object} renderer THREE.WebGLRenderer
 * @param {Array<(delta: number) => void>} frameHooks
 * @param {number} capacity intervals kept per series (a ring)
 * @returns {{ reset: () => void, summary: (periodMs: number) => object }}
 */
export function createFrameSampler(renderer, frameHooks, capacity) {
	const callbackRing = new Float32Array(capacity);
	const xrRing = new Float32Array(capacity);
	const scratch = new Float32Array(capacity);
	/** Last timestamp of each series (ms; -1 = none yet). In a typed
	 *  array, so that storing a new one every frame allocates nothing. */
	const last = new Float64Array([-1, -1]);
	const XR = 0;
	const CALLBACK = 1;
	let callbackCount = 0;
	let xrCount = 0;
	let session = null;

	function onXRFrame(time) {
		if (session === null) return;
		if (last[XR] >= 0) {
			xrRing[xrCount % capacity] = time - last[XR];
			xrCount++;
		}
		last[XR] = time;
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
		last[XR] = -1;
		try {
			session.requestAnimationFrame(onXRFrame);
		} catch {
			session = null;
		}
	}

	renderer.xr.addEventListener('sessionstart', attach);
	renderer.xr.addEventListener('sessionend', () => {
		session = null;
		last[XR] = -1;
	});
	if (renderer.xr.isPresenting) attach();

	frameHooks.push(() => {
		const now = performance.now();
		if (last[CALLBACK] >= 0) {
			callbackRing[callbackCount % capacity] = now - last[CALLBACK];
			callbackCount++;
		}
		last[CALLBACK] = now;
	});

	return {
		reset() {
			callbackCount = 0;
			xrCount = 0;
		},
		/** @param {number} periodMs nominal frame period, 0 if unknown */
		summary(periodMs) {
			return {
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
function captureConsole() {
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
	const supported = gl.getSupportedExtensions() || [];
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
	for (const name of NAMED_EXTENSIONS) extensions[name] = has(name);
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
			// The input of r165's decision (CL-39): a depth texture handed
			// to three.js switches the render-to-texture extension off.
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
		else if (bound === props.__webglFramebuffer)
			boundIs = 'three.js framebuffer with the layer textures attached';
		else if (!isNa(layer) && bound === renderer.xr.getBaseLayer().framebuffer)
			boundIs = 'the XRWebGLLayer framebuffer';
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
	else if (report.views.list[0] && Array.isArray(report.views.list[0].viewport))
		eye = report.views.list
			.map((v) =>
				Array.isArray(v.viewport) ? `${v.viewport[2]}x${v.viewport[3]}` : '?',
			)
			.join(' ');
	add(
		4,
		'each view viewport at scale 1.0 is 1680 x 1760',
		eye,
		!isNa(eye) && eye.split(' ').every((size) => size === '1680x1760'),
	);
	const astcEtc = `astc ${ext.WEBGL_compressed_texture_astc}, etc ${ext.WEBGL_compressed_texture_etc}`;
	add(
		5,
		'WEBGL_compressed_texture_astc and _etc present',
		astcEtc,
		ext.WEBGL_compressed_texture_astc && ext.WEBGL_compressed_texture_etc,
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
		isNa(ignore)
			? ignore
			: `extension ${ext[RTT_EXTENSION]}, ${path} layer ignoreDepthValues ${ignore}, warnings ${msaa.inputs.disabledWarningCount}`,
		// The claim is about the projection layer (glProjLayer).
		ext[RTT_EXTENSION] &&
			path === 'projection' &&
			ignore === true &&
			!msaa.warningSeen,
	);
	add(
		8,
		'OCULUS_multiview present',
		ext.OCULUS_multiview,
		ext.OCULUS_multiview,
	);
	add(
		9,
		'KHR_parallel_shader_compile absent',
		ext.KHR_parallel_shader_compile,
		!ext.KHR_parallel_shader_compile,
	);
	add(
		10,
		'EXT_disjoint_timer_query_webgl2 absent',
		ext.EXT_disjoint_timer_query_webgl2,
		!ext.EXT_disjoint_timer_query_webgl2,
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

function collectReport(renderer, context) {
	const emulator = !!window.xrdevice;
	const report = {
		kind: 'xrinfo',
		schema: 1,
		// An emulator report describes desktop Chrome, not a headset.
		emulator,
		source: emulator
			? 'EMULATOR (IWER) - not a headset'
			: 'native WebXR (no emulator)',
		collectedAt: new Date().toISOString(),
		lateStart: context.lateStart,
		collectionErrors: [],
	};
	const section = (name, collect) => {
		try {
			report[name] = collect();
		} catch (err) {
			report.collectionErrors.push(`${name}: ${errorText(err)}`);
			report[name] = na(`the ${name} collector threw "${errorText(err)}"`);
		}
	};
	section('page', () => collectPage(context.params));
	section('webgl', () => collectWebGL(renderer));
	section('session', () => collectSession(renderer, context));
	section('layer', () => collectLayer(renderer));
	section('views', () => collectViews(renderer));
	section('inputSources', () => collectInputSources(renderer));
	section('three', () => collectThree(renderer));
	section('msaa', () => collectMsaa(renderer, report));
	section('timing', () => {
		const rate = isNa(report.session) ? 0 : report.session.frameRate;
		const periodMs = rate > 0 ? 1000 / rate : 0;
		const series = context.sampler.summary(periodMs);
		return {
			windowMs: Math.round(context.windowMs),
			settleFrames: SETTLE_FRAMES,
			periodMs:
				periodMs > 0 ? round(periodMs) : na('session.frameRate is not known'),
			missedMeans: `an interval longer than ${MISSED_PERIODS} periods`,
			basis: isNa(series.xrFrameTime) ? 'callback' : 'xrFrameTime',
			xrFrameTime: series.xrFrameTime,
			callback: series.callback,
		};
	});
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
		const first = report.views.list[0];
		if (first && Array.isArray(first.viewport))
			eye = `${first.viewport[2]}x${first.viewport[3]}`;
	}
	const rate = isNa(session)
		? '?'
		: `${show(session.frameRate)} of ${show(session.supportedFrameRates)}`;
	let frame = null;
	if (!isNa(timing) && !isNa(timing[timing.basis])) {
		const stats = timing[timing.basis];
		frame = {
			source: timing.basis,
			frames: stats.frames,
			meanMs: stats.meanMs,
			p50Ms: stats.p50Ms,
			p95Ms: stats.p95Ms,
			maxMs: stats.maxMs,
			missed: stats.missed,
		};
	}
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
	return { gpu, layer: layerText, eye, views, rate, msaa: msaaText, frame };
}

/**
 * The 16 lines of the panel. Each is written to stay under about 34
 * characters with the values a headset is expected to report, so that the
 * body size of 1.6 degrees is kept; longer values wrap or shrink the panel.
 */
function panelLines(report, savedLine) {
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
	const depth =
		firstView && !isNa(firstView.subImage)
			? yesNo(firstView.subImage.depthStencilTexture)
			: 'n/a';
	const scale = isNa(report.session)
		? '?'
		: yesNo(report.session.globals.requestViewportScale);

	text(`GPU ${h.gpu}`);
	text(`rate ${h.rate} Hz`);
	text(`layer ${h.layer}`);
	text(`eye ${h.eye} x${h.views}, ${ppd} px/deg`);
	text(
		`depth tex ${depth}, ignoreDepth ${isNa(layer) ? '?' : show(layer.ignoreDepthValues)}`,
	);
	text(`MSAA ${h.msaa}`);
	text(
		`foveation ${isNa(three) ? '?' : show(three.foveation)}, precision ${
			isNa(webgl) ? '?' : show(webgl.threeCapabilities.precision)
		}`,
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
	if (h.frame) {
		text(
			`frame ${h.frame.meanMs} p95 ${h.frame.p95Ms} max ${h.frame.maxMs} ms`,
		);
		text(
			`${h.frame.frames} frames, ${show(h.frame.missed)} missed, ${
				isNa(three) ? '?' : three.info.calls
			} calls`,
		);
	} else {
		text('frame intervals: none recorded');
		text(`${isNa(three) ? '?' : three.info.calls} calls`);
	}
	const predictions = Array.isArray(report.predictions)
		? report.predictions
		: [];
	const failed = predictions
		.filter((p) => p.verdict === 'FAIL')
		.map((p) => p.id);
	const passed = predictions.filter((p) => p.verdict === 'PASS').length;
	text(
		`E-R3-01 ${passed} pass, ${failed.length} fail${
			failed.length ? ` (${failed.join(' ')})` : ''
		}`,
	);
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
		for (const word of line.text.split(' ')) {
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

	/** Draws the lines; returns what was drawn and whether it all fits. */
	function draw(lines) {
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
		const pitch = px * LINE_PITCH;
		let fits = rows.length * pitch <= roomH;
		let smallest = px;

		ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
		ctx.fillStyle = 'rgba(4, 8, 14, 0.94)';
		ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
		ctx.textAlign = 'left';
		ctx.textBaseline = 'middle';
		for (let i = 0; i < rows.length; i++) {
			let rowPx = px;
			ctx.font = fontOf(rows[i], rowPx);
			if (!uniform) {
				// Smallest size reached: a row that is still too wide (one
				// unbroken word) is shrunk by itself rather than clipped.
				const width = ctx.measureText(rows[i].text).width;
				if (width > roomW) {
					rowPx = Math.floor((rowPx * roomW) / width);
					ctx.font = fontOf(rows[i], rowPx);
					if (ctx.measureText(rows[i].text).width > roomW) fits = false;
					smallest = Math.min(smallest, rowPx);
				}
			}
			ctx.fillStyle = rows[i].color;
			ctx.fillText(rows[i].text, MARGIN_PX, MARGIN_PX + (i + 0.5) * pitch);
		}
		texture.needsUpdate = true;
		return {
			lines: rows.map((row) => row.text),
			fits,
			rows: rows.length,
			textDeg: round(pxToDeg(px), 2),
			smallestRowDeg: round(pxToDeg(smallest), 2),
		};
	}

	return { mesh, draw };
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

// ── Entry ──────────────────────────────────────────────────────────────

/**
 * @param {{ camera: object, renderer: object }} globals
 * @param {Array<(delta: number) => void>} frameHooks
 * @param {{ params?: object, referenceSpaces?: string[] }} [options]
 *   `referenceSpaces` is the live list of granted reference-space types
 *   kept by src/dev/boot.js
 * @returns {{ state: object, headline: () => object,
 *   whenDone: (timeoutMs: number) => Promise<boolean> }}
 */
export function startXrInfo({ camera, renderer }, frameHooks, options = {}) {
	captureConsole();
	const lateStart = renderer.xr.isPresenting;
	const sampler = createFrameSampler(renderer, frameHooks, SAMPLER_CAPACITY);
	const panel = createPanel(camera);
	const dom = createDom();

	const state = {
		phase: 'waiting', // waiting -> sampling -> posting -> done
		collected: false,
		error: null,
		report: null,
		saved: false,
		file: null,
		reason: 'not collected yet',
		panel: null,
	};
	let framesInSession = 0;
	let windowStart = 0;
	const waiters = [];

	function render(lines, full) {
		state.panel = panel.draw(lines);
		// How the panel was laid out in the headset when the report was
		// sent: text height in degrees, rows, whether it all fitted.
		if (full && !full.panel) {
			const { fits, rows, textDeg, smallestRowDeg } = state.panel;
			full.panel = { fits, rows, textDeg, smallestRowDeg };
		}
		dom.textContent =
			state.panel.lines.join('\n') +
			(state.file ? `\nfile: ${state.file}` : '') +
			(full ? `\n\n${JSON.stringify(full, null, 1)}` : '');
	}

	function savedLine() {
		if (state.phase === 'posting')
			return { text: 'report: sending to the Mac ...', color: COLOR_DIM };
		return state.saved
			? { text: `report saved: ${savedTime(state.file)}`, color: COLOR_GOOD }
			: { text: `report NOT saved: ${state.reason}`, color: COLOR_BAD };
	}

	function finish() {
		let report;
		try {
			report = collectReport(renderer, {
				params: options.params,
				referenceSpaces: options.referenceSpaces,
				lateStart,
				sampler,
				windowMs: performance.now() - windowStart,
			});
			state.collected = true;
			if (report.collectionErrors.length)
				state.error = report.collectionErrors.join('; ');
		} catch (err) {
			state.error = errorText(err);
			report = {
				kind: 'xrinfo',
				schema: 1,
				emulator: !!window.xrdevice,
				collectionErrors: [`collectReport: ${state.error}`],
			};
		}
		state.report = report;
		state.phase = 'posting';
		const lines = () =>
			state.collected
				? panelLines(report, savedLine())
				: [
						{
							text: 'XR INFO - collection FAILED',
							color: COLOR_BAD,
							bold: true,
						},
						savedLine(),
						{ text: String(state.error), color: COLOR_TEXT },
					];
		render(lines(), report);
		postDeviceReport(report).then((result) => {
			state.saved = result.saved;
			state.file = result.saved ? result.file : null;
			state.reason = result.saved ? null : result.reason;
			state.phase = 'done';
			render(lines(), report);
			while (waiters.length) waiters.pop()(true);
		});
	}

	panel.mesh.visible = renderer.xr.isPresenting;
	renderer.xr.addEventListener('sessionstart', () => {
		panel.mesh.visible = true;
	});
	renderer.xr.addEventListener('sessionend', () => {
		panel.mesh.visible = false;
		// A session that ended before the read-out was taken: start over
		// with the next one.
		if (state.phase === 'waiting' || state.phase === 'sampling') {
			state.phase = 'waiting';
			framesInSession = 0;
		}
	});

	render(
		[
			{ text: 'XR INFO', color: COLOR_WARN, bold: true },
			{
				text: `waiting for the XR session, then measuring for ${SAMPLE_MS / 1000} s ...`,
				color: COLOR_TEXT,
			},
		],
		null,
	);

	frameHooks.push(() => {
		if (state.phase === 'done' || state.phase === 'posting') return;
		if (!renderer.xr.isPresenting) return;
		framesInSession++;
		if (state.phase === 'waiting') {
			if (framesInSession < SETTLE_FRAMES) return;
			state.phase = 'sampling';
			sampler.reset();
			windowStart = performance.now();
			return;
		}
		if (performance.now() - windowStart < SAMPLE_MS) return;
		finish();
	});

	return {
		state,
		/** Compact object for `[SHOT_READY]`. */
		headline() {
			const out = {
				collected: state.collected,
				emulator: !!window.xrdevice,
				saved: state.saved,
			};
			if (state.saved) out.file = state.file;
			else out.reason = state.reason;
			if (state.error) out.error = state.error;
			if (state.collected) {
				Object.assign(out, headlineOf(state.report));
				out.unavailable = state.report.unavailable.length;
				out.predictions = state.report.predictions
					.map((p) => `${p.id}:${p.verdict}`)
					.join(' ');
			}
			if (state.panel)
				out.panel = {
					fits: state.panel.fits,
					rows: state.panel.rows,
					textDeg: state.panel.textDeg,
					smallestRowDeg: state.panel.smallestRowDeg,
				};
			return out;
		},
		/** Resolves true when the report was collected and the POST has
		 *  settled, false after `timeoutMs`. */
		whenDone(timeoutMs) {
			if (state.phase === 'done') return Promise.resolve(true);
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
