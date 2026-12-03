/**
 * @file Dev-only probes shared by the read-outs (owner:
 * quest-render-engineer; docs/agent/PERF_BUDGET.md open point 7). In the
 * lazy dev chunk: never loaded without a dev URL parameter.
 *
 *   createCpuTimer(...)   the `cpu` block: main-thread milliseconds per
 *       frame from the start of the XR animation-frame callback to the
 *       return of `renderer.render` (budget B.1, first row).
 *   markBoot / collectBoot   the `boot` block (budget E.2): what the
 *       browser's own timeline says about the page load, plus named marks.
 *   collectMemory / heapUsed   `performance.memory`, where it exists.
 *   contextLossOf(renderer)   a counter of `webglcontextlost` events: the
 *       only sign a page gets that the tab ran out of GPU memory (E.4).
 *
 * Nothing here allocates on a per-frame path.
 */

const NA = 'unavailable';

function round(n, digits = 2) {
	const f = Math.pow(10, digits);
	return Math.round(n * f) / f;
}

function errorText(err) {
	return err && err.message ? err.message : String(err);
}

// ── cpu ────────────────────────────────────────────────────────────────

/**
 * Main-thread time of the app's frame, in a ring; nothing is allocated per
 * frame.
 *
 * Start of a frame: `session.requestAnimationFrame` is shadowed ON THE
 * SESSION OBJECT (not on the prototype) by a function that hands the
 * browser a wrapper of each callback; the wrapper stores the time and
 * calls the callback. three.js asks for its frame first, so its wrapper
 * runs first in a frame and the time is that of the first line of the
 * app's animation frame. A callback gets one wrapper for the life of the
 * page. Where the session cannot be shadowed, the time of the caller's
 * frame hook is used instead (`from` says which).
 *
 * End of a frame: the return of `renderer.render`, which is wrapped once.
 *
 * Both wrappers swallow their own errors: they sit on the path of every
 * frame and must never stop one.
 *
 * @param {object} renderer THREE.WebGLRenderer
 * @param {number} capacity frames kept (a ring)
 */
export function createCpuTimer(renderer, capacity) {
	const ring = new Float32Array(capacity);
	const scratch = new Float32Array(capacity);
	/** ms; -1 = no start stored for this frame. */
	const t = new Float64Array([-1]);
	const wrappers = new Map();
	let count = 0;
	let open = false;
	let wrappedSession = null;
	let from = 'the frame hook (after the controller and ray update)';

	const render = renderer.render;
	renderer.render = function devTimedRender(scene, camera) {
		render.call(this, scene, camera);
		try {
			if (open && t[0] >= 0) {
				ring[count % capacity] = performance.now() - t[0];
				count++;
			}
			// A second render in the same frame is not a frame.
			t[0] = -1;
		} catch {
			open = false;
		}
	};

	function attach() {
		const session = renderer.xr.getSession();
		if (!session || session === wrappedSession) return;
		try {
			const request = session.requestAnimationFrame;
			session.requestAnimationFrame = function devTimedRequest(callback) {
				let wrapped = wrappers.get(callback);
				if (wrapped === undefined) {
					wrapped = function devTimedFrame(time, frame) {
						try {
							t[0] = performance.now();
						} catch {
							// the frame matters more than its timing
						}
						return callback(time, frame);
					};
					wrappers.set(callback, wrapped);
				}
				return request.call(session, wrapped);
			};
			wrappedSession = session;
			from = 'the start of the XR animation-frame callback';
		} catch (err) {
			from = `the frame hook (session.requestAnimationFrame could not be wrapped: ${errorText(err)})`;
		}
	}

	renderer.xr.addEventListener('sessionstart', attach);
	if (renderer.xr.isPresenting) attach();

	return {
		/** First line of the caller's frame hook: the start of the frame
		 *  when the session callback is not wrapped. */
		hookStart(now) {
			if (wrappedSession === null || t[0] < 0) t[0] = now;
		},
		/** Frames from the next one on are recorded. */
		start() {
			count = 0;
			open = true;
		},
		stop() {
			open = false;
		},
		/** For the report; call after `stop()`. */
		summary() {
			const n = Math.min(count, capacity);
			if (n === 0) return `${NA}: no frame was timed`;
			const sorted = scratch.subarray(0, n);
			sorted.set(ring.subarray(0, n));
			sorted.sort();
			let sum = 0;
			for (let i = 0; i < n; i++) sum += sorted[i];
			const rank = (p) =>
				sorted[Math.min(n - 1, Math.max(0, Math.ceil(p * n) - 1))];
			return {
				from,
				to: 'the return of renderer.render',
				frames: n,
				meanMs: round(sum / n, 3),
				p50Ms: round(rank(0.5), 3),
				p95Ms: round(rank(0.95), 3),
				maxMs: round(sorted[n - 1], 3),
			};
		},
	};
}

// ── boot ───────────────────────────────────────────────────────────────

const marks = {};

/** Names a moment of the page load (first call wins). */
export function markBoot(name) {
	try {
		if (marks[name] === undefined) marks[name] = round(performance.now(), 1);
	} catch {
		// a mark is never worth an exception
	}
}

/** The page load as the browser recorded it. All times are milliseconds
 *  since the navigation started (`performance.timeOrigin`). */
export function collectBoot() {
	const entries = (type) =>
		typeof performance.getEntriesByType === 'function'
			? performance.getEntriesByType(type)
			: [];
	const nav = entries('navigation')[0];
	const paint = {};
	for (const entry of entries('paint'))
		paint[entry.name] = round(entry.startTime, 1);
	return {
		unit: 'ms since the navigation started',
		navigation: nav
			? {
					type: nav.type,
					responseEnd: round(nav.responseEnd, 1),
					domInteractive: round(nav.domInteractive, 1),
					domContentLoadedEventEnd: round(nav.domContentLoadedEventEnd, 1),
					loadEventEnd: round(nav.loadEventEnd, 1),
					transferSize: nav.transferSize,
				}
			: `${NA}: no navigation timing entry`,
		// The scripts and models the page fetched: when, how long, how big.
		resources: entries('resource')
			.filter((entry) => /\.(js|glb|json)(\?|$)/.test(entry.name))
			.slice(0, 20)
			.map((entry) => ({
				name: entry.name.replace(/^.*\//, '').slice(0, 60),
				start: round(entry.startTime, 1),
				end: round(entry.responseEnd, 1),
				transferSize: entry.transferSize,
				decodedBodySize: entry.decodedBodySize,
			})),
		paint,
		// Named by the dev code (src/dev/): `dev.boot` = the dev chunk runs.
		marks: { ...marks },
	};
}

// ── memory ─────────────────────────────────────────────────────────────

/** Bytes of JS heap in use, or -1 where `performance.memory` is missing
 *  (it is a Chrome extension; the value is coarse outside isolation). */
export function heapUsed() {
	try {
		const memory = performance.memory;
		return memory ? memory.usedJSHeapSize : -1;
	} catch {
		return -1;
	}
}

export function collectMemory() {
	const memory = performance.memory;
	if (!memory) return `${NA}: performance.memory is not exposed`;
	return {
		usedJSHeapSize: memory.usedJSHeapSize,
		totalJSHeapSize: memory.totalJSHeapSize,
		jsHeapSizeLimit: memory.jsHeapSizeLimit,
	};
}

// ── context lost ───────────────────────────────────────────────────────

const watchers = new WeakMap();

/**
 * Counts `webglcontextlost` / `webglcontextrestored` on the renderer's
 * canvas from the first call on (call it when the read-out starts).
 *
 * @param {object} renderer THREE.WebGLRenderer
 * @returns {{ lost: () => number, describe: () => object }}
 */
export function contextLossOf(renderer) {
	let watcher = watchers.get(renderer);
	if (watcher) return watcher;
	let lost = 0;
	let restored = 0;
	const since = round(performance.now(), 1);
	const canvas = renderer.domElement;
	canvas.addEventListener('webglcontextlost', () => lost++);
	canvas.addEventListener('webglcontextrestored', () => restored++);
	watcher = {
		lost: () => lost,
		describe: () => ({
			lost,
			restored,
			isContextLost: renderer.getContext().isContextLost(),
			countedSinceMs: since,
		}),
	};
	watchers.set(renderer, watcher);
	return watcher;
}
