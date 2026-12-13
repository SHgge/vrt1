/**
 * @file Shader, texture and controller-model warm-up (owner:
 * quest-render-engineer).
 *
 * docs/agent/PERF_BUDGET.md E.3. A program compiled or a texture uploaded
 * inside the session is a 45-60 ms frame on the headset (M2, M4, DC-020).
 * So, in this order:
 *
 *   BEFORE THE SESSION BUTTON (`warmUp`, awaited by src/index.js):
 *     1. Controller models: every model the controller-model factory can
 *        load on this device is in the factory's own cache and drawn once
 *        (E.3 point 5). Default mode 'pin': the factory's cache entries
 *        for `generic-trigger` left / right / none point at the warmed
 *        `meta-quest-touch-plus` models, so the factory can never fetch,
 *        compile or upload another model (DC-020's in-session compile was
 *        the right controller's generic-trigger fallback). Mode 'warm-all'
 *        loads and warms the five real files instead (3.86 MiB more on the
 *        headset path: E.1). A controller that re-connects gets a clone of
 *        the cached model: same geometry, material and texture objects, so
 *        nothing new is compiled or uploaded.
 *     2. `renderer.compileAsync` over the whole graph (hidden objects
 *        included) plus every REGISTERED root that is not in it; then, in
 *        ONE animation-loop frame just before that frame's own render
 *        (so no lesson code sees the flags and nothing flashes on the flat
 *        page): every object visible and un-culled, `initTexture` for
 *        every texture any material holds, ONE render (on the headset
 *        `KHR_parallel_shader_compile` is absent: this render is what
 *        links the programs and uploads the geometry), one more per
 *        `userData.warmMaterials` entry (materials a mesh is swapped to
 *        later) and per `userData.warmGeometries` entry (geometries it is
 *        swapped to later), flags back.
 *     3. N_boot = programs / textures / geometries is recorded.
 *
 *   THE REGISTRY (`registerWarmObjects(list)`): the generic way for a
 *   scene to be covered without a render change. Each registered root is
 *   warmed with its subtree by `warmUp`, by every later `warmObjects()`
 *   (objects built after the boot warm-up, e.g. a dev scene) and in every
 *   session's warm frames (below).
 *
 *   WAITS (`registerWarmWait(promise, label)`, T-007): asynchronous boot
 *   work (an atlas painted after an image decode) that the next warm pass
 *   awaits before it compiles and uploads, so one boot warm-up covers it.
 *
 *   IN EVERY SESSION (E.3 step 7; `updateSessionWarmup` each frame before
 *   renderer.render): the first WARM_FRAMES frames are drawn with
 *   `frustumCulled = false` on every object, and in each of them the
 *   registered roots' hidden parts are drawn in one extra render that the
 *   frame's own render overwrites; then flags are put back and the session
 *   baseline is taken. `whenSessionWarm()` resolves then: the owner of the
 *   full fade (UI-09) opens the fade only after it.
 *
 *   CHECK: `checkWarmState()` (programs, textures and geometries must not
 *   change after the session baseline; E.3 point 3) and the allocation-free
 *   `warmCountsChanged()`.
 *
 *   INPUT SOURCES: every `inputsourceschange` of the session is logged with
 *   the profiles (`getInputSourceLog()`), so the next stall is explained.
 *
 * Who must call what: src/index.js calls `captureControllerModelFactories()`
 * BEFORE the controllers are set up (or src/core passes its factory to
 * `warmUp({ controllerFactory })`), and `await warmUp(...)` after the whole
 * lesson is built (every scene's objects in the scene graph, hidden) and
 * before the session button; src/render/renderer.js calls
 * `runPendingWarmJob()` at the top of `updateRenderFrame`. Each scene's
 * world calls `registerWarmObjects(root)` when it is built (a boot chunk:
 * before `warmUp`); anything built after `warmUp` is followed by
 * `await warmObjects()` before the session starts.
 */
import * as THREE from 'three';

import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { XRControllerModelFactory } from 'three/addons/webxr/XRControllerModelFactory.js';
import { ensureFogAmount } from './fog.js';

/** Frames drawn un-culled at the start of every session (E.3 step 7). */
export const WARM_FRAMES = 3;

/** Profiles bundled by webpack.config.cjs (XR_PROFILE_DIRS) and the layouts
 *  each has: everything the factory can load from our bundle. */
const PROFILE_LAYOUTS = {
	'meta-quest-touch-plus': ['left', 'right'],
	'generic-trigger': ['left', 'right', 'none'],
};
/** 'pin': the generic-trigger layouts get these touch-plus models. */
const PIN_PROFILE = 'meta-quest-touch-plus';
const PIN_LAYOUT = { left: 'left', right: 'right', none: 'right' };
const MODEL_LOAD_MS = 10000;
/**
 * Largest side of a controller-model texture. The touch-plus models ship
 * 2048 x 2048 base-colour maps: 21.3 MiB each with mips, 42.7 MiB for the
 * pair against E.4's 6.0 MiB for "controller models and spare". A
 * controller about 0.1 m wide at 0.4-0.6 m covers about 10-14 degrees,
 * i.e. about 150-210 eye-buffer pixels (15.2 px per degree): 512 texels
 * across the whole UV atlas keep that sharp. 512 x 512 = 1.33 MiB each.
 * Since T-008 (D-037 item 3) webpack.config.cjs writes the bundled maps at
 * 512 x 512 already, so this shrink is a guard (a profile upgrade, another
 * profile) and a no-op for the files we ship.
 */
const CONTROLLER_TEXTURE_MAX = 512;

/** Downsizes every map of a freshly loaded model before its first upload. */
function shrinkTextures(root, max, out) {
	if (!max) return;
	const done = new Set();
	root.traverse((object) => {
		const materials = Array.isArray(object.material)
			? object.material
			: object.material
				? [object.material]
				: [];
		for (const material of materials)
			for (const key in material) {
				const texture = material[key];
				if (!texture || !texture.isTexture || done.has(texture)) continue;
				done.add(texture);
				const image = texture.image;
				const w = image && image.width;
				const h = image && image.height;
				if (!w || !h || Math.max(w, h) <= max) continue;
				const scale = max / Math.max(w, h);
				const canvas = document.createElement('canvas');
				canvas.width = Math.max(1, Math.round(w * scale));
				canvas.height = Math.max(1, Math.round(h * scale));
				const ctx = canvas.getContext('2d');
				ctx.imageSmoothingQuality = 'high';
				ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
				if (typeof image.close === 'function') image.close();
				texture.image = canvas;
				texture.needsUpdate = true;
				out.shrunk.push(
					`${texture.name || key} ${w}x${h} -> ${canvas.width}x${canvas.height}`,
				);
			}
	});
}

const factories = new Set();
let hookInstalled = false;

/**
 * Records every XRControllerModelFactory that creates a model, so that the
 * warm-up can fill its cache without src/core exporting it. Call before
 * the controllers are set up. (Interim: once src/core passes its factory
 * to `warmUp`, this hook is redundant and harmless.)
 */
export function captureControllerModelFactories() {
	if (hookInstalled) return;
	hookInstalled = true;
	const proto = XRControllerModelFactory.prototype;
	const create = proto.createControllerModel;
	proto.createControllerModel = function createControllerModel(controller) {
		factories.add(this);
		return create.call(this, controller);
	};
}

function errorText(err) {
	return err && err.message ? err.message : String(err);
}

function withTimeout(promise, ms, what) {
	let timer = null;
	return Promise.race([
		promise,
		new Promise((_resolve, reject) => {
			timer = setTimeout(
				() => reject(new Error(`${what}: no answer in ${ms} ms`)),
				ms,
			);
		}),
	]).finally(() => clearTimeout(timer));
}

// ── Controller profile files from memory (E.1: no fetch in a session) ─────

/** Absolute URL -> the file's text, read before the session. */
const profileFiles = new Map();
let profileShimInstalled = false;
let nativeFetch = null;

function absoluteUrl(url) {
	try {
		return new URL(url, document.baseURI).href;
	} catch {
		return '';
	}
}

/**
 * Replaces `window.fetch` with a function that answers a plain GET of one
 * of the kept profile files from memory and passes everything else to the
 * browser's fetch unchanged. The controller-model factory (three.js
 * XRControllerModelFactory -> motion-controllers `fetchProfile`) reads
 * `profilesList.json` and the profile's `profile.json` on every controller
 * connect; with this the session needs no network for them (DC-less proof:
 * the budget probe's `network_fetches_in_session`).
 */
function installProfileFetchShim() {
	if (profileShimInstalled || typeof window.fetch !== 'function') return;
	profileShimInstalled = true;
	nativeFetch = window.fetch;
	window.fetch = function profileFileFetch(input, init) {
		const method =
			(init && init.method) ||
			(input && typeof input === 'object' && input.method) ||
			'GET';
		if (String(method).toUpperCase() === 'GET' && profileFiles.size) {
			const url =
				typeof input === 'string'
					? input
					: input && (input.url || String(input));
			const text = url ? profileFiles.get(absoluteUrl(url)) : undefined;
			if (text !== undefined)
				return Promise.resolve(
					new Response(text, {
						status: 200,
						headers: { 'Content-Type': 'application/json' },
					}),
				);
		}
		return nativeFetch.call(this, input, init);
	};
}

/** Reads one profile file now and keeps its text (see above). */
async function keepProfileFile(url, out) {
	installProfileFetchShim();
	const abs = absoluteUrl(url);
	if (!abs || profileFiles.has(abs)) return;
	try {
		const response = await withTimeout(
			nativeFetch.call(window, abs),
			MODEL_LOAD_MS,
			url,
		);
		if (!response.ok) throw new Error(`HTTP ${response.status}`);
		profileFiles.set(abs, await response.text());
	} catch (err) {
		out.notes.push(
			`profile file ${url}: ${errorText(err)} (fetched in the session instead)`,
		);
	}
}

/** The cache key the factory computes (motion-controllers fetchProfile:
 *  `${path}/<profile>/profile.json` with the file name replaced). */
function assetUrl(factory, profile, layout) {
	return `${factory.path}/${profile}/${layout}.glb`;
}

/**
 * Fills each factory's model cache before the session.
 *
 * @returns {Promise<{ mode: string, factories: number, loaded: string[],
 *   pinned: string[], roots: THREE.Object3D[], notes: string[] }>}
 */
export async function prepareControllerModels({
	factory = null,
	mode = 'pin',
	textureMax = CONTROLLER_TEXTURE_MAX,
} = {}) {
	const list = factory ? [factory] : Array.from(factories);
	const out = {
		mode,
		factories: list.length,
		loaded: [],
		pinned: [],
		shrunk: [],
		roots: [],
		notes: [],
	};
	if (list.length === 0) {
		out.notes.push('no controller-model factory known: models not warmed');
		return out;
	}
	const loader = new GLTFLoader();
	const byUrl = new Map();
	const load = (url) => {
		if (!byUrl.has(url))
			byUrl.set(
				url,
				withTimeout(loader.loadAsync(url), MODEL_LOAD_MS, url).then(
					(gltf) => {
						out.loaded.push(url.replace(/^.*xr-profiles\//, ''));
						shrinkTextures(gltf.scene, textureMax, out);
						// Rest frame: never fogged, and compiled that way in the
						// warm-up (src/core/xr.js unfogModel then changes nothing).
						gltf.scene.traverse((o) => {
							for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : [])
								m.fog = false;
						});
						out.roots.push(gltf.scene);
						return gltf;
					},
					(err) => {
						out.notes.push(`controller model ${url}: ${errorText(err)}`);
						return null;
					},
				),
			);
		return byUrl.get(url);
	};

	for (const f of list) {
		if (!f._assetCache || typeof f.path !== 'string') {
			out.notes.push(
				'controller-model factory has no asset cache (three.js changed?)',
			);
			continue;
		}
		// The profile files the factory fetches on every connect (and so at
		// every session start: E.1 forbids any fetch then, and an HTTP cache
		// entry may need a round trip to revalidate): read now, served from
		// memory from then on (`installProfileFetchShim`).
		const profiles =
			mode === 'pin'
				? [PIN_PROFILE, 'generic-trigger']
				: Object.keys(PROFILE_LAYOUTS);
		await Promise.all(
			['profilesList.json', ...profiles.map((id) => `${id}/profile.json`)].map(
				(p) => keepProfileFile(`${f.path}/${p}`, out),
			),
		);

		for (const profile of Object.keys(PROFILE_LAYOUTS)) {
			for (const layout of PROFILE_LAYOUTS[profile]) {
				const key = assetUrl(f, profile, layout);
				const pin = mode === 'pin' && profile !== PIN_PROFILE;
				const source = pin ? assetUrl(f, PIN_PROFILE, PIN_LAYOUT[layout]) : key;
				const gltf = await load(source);
				if (!gltf) continue;
				f._assetCache[key] = gltf;
				if (pin)
					out.pinned.push(
						`${profile}/${layout} -> ${PIN_PROFILE}/${PIN_LAYOUT[layout]}`,
					);
			}
		}
	}
	return out;
}

/** Every texture a material holds (maps and shader uniforms). */
function collectTextures(material, into) {
	for (const key in material) {
		const value = material[key];
		if (value && value.isTexture) into.add(value);
	}
	const uniforms = material.uniforms;
	if (uniforms) {
		for (const name in uniforms) {
			const value = uniforms[name] && uniforms[name].value;
			if (value && value.isTexture) into.add(value);
			else if (Array.isArray(value))
				for (const v of value) if (v && v.isTexture) into.add(v);
		}
	}
}

function counts(renderer) {
	const info = renderer.info;
	return {
		programs: info.programs ? info.programs.length : 0,
		textures: info.memory.textures,
		geometries: info.memory.geometries,
	};
}

// ── The registry: objects the scenes ask to have warmed ─────────────────

/** Roots registered by the scenes; each is warmed with its whole subtree. */
const registry = new Set();

/**
 * Registers objects for the warm-up (PERF_BUDGET E.3 "registry"). Each root
 * is warmed WITH ITS WHOLE SUBTREE:
 *   - by `warmUp` before the session button, and by every later
 *     `warmObjects()` (a root that is not in the scene graph, e.g. a part
 *     the scene adds later, is attached to a holder for the pass and taken
 *     off again; every hidden part is drawn once, un-culled);
 *   - in the first WARM_FRAMES frames of every session (E.3 step 7): the
 *     roots' hidden parts are drawn in one extra render of the frame that
 *     the frame's own render then overwrites (nothing of it is ever
 *     presented), so a texture or buffer marked for upload after the boot
 *     warm-up is uploaded there, under the veil, not in a scene.
 * A mesh may also list `userData.warmMaterials = [material, ...]`: the
 * materials it is SWAPPED to later (a program key differs, e.g. another
 * define, `transparent`, a map); the boot and late passes draw it once
 * with each of them.
 * Likewise `userData.warmGeometries = [geometry, ...]`: geometries a mesh
 * is SWAPPED to later with the same material (e.g. the ride's packed
 * layout, src/sim/ride.js `setTrueDensity`); the boot and late passes draw
 * it once with each, so their buffers and vertex-array objects exist
 * before the swap (a first draw inside a motion window uploads: V-R5).
 *
 * Call before `warmUp` (src/index.js awaits the boot chunks first), or
 * after it followed by `await warmObjects()`. Registering twice is
 * harmless. Dispose nothing that is registered without unregistering it.
 *
 * @param {THREE.Object3D|THREE.Object3D[]} list
 * @returns {number} roots registered in total
 */
export function registerWarmObjects(list) {
	for (const o of Array.isArray(list) ? list : [list])
		if (o && o.isObject3D) registry.add(o);
	return registry.size;
}

/** @param {THREE.Object3D|THREE.Object3D[]} list roots to forget */
export function unregisterWarmObjects(list) {
	for (const o of Array.isArray(list) ? list : [list]) registry.delete(o);
	return registry.size;
}

/** @returns {string[]} names of the registered roots (reports) */
export function getWarmRegistry() {
	return Array.from(registry, (o) => o.name || o.type);
}

// ── Waits: async boot work the warm pass must not run ahead of ──────────

/** Longest wait for a registered promise before a warm pass goes on. */
const WAIT_MS = 15000;
/** label -> promise, until the next warm pass has awaited it. */
const waits = new Map();

/**
 * Registers asynchronous boot work that fills what the warm pass must find
 * ready (T-007 render plan section 6, PERF_BUDGET E.1 / E.3): e.g. the room
 * atlas painted after the school logo's JPEG is decoded (`img.decode()`),
 * a canvas drawn after the font settles. The next `warmUp` / `warmObjects`
 * awaits every registered promise (at most WAIT_MS in total) BEFORE it
 * compiles and uploads, so the atlas is uploaded at boot and never by a
 * `needsUpdate` inside the session (a 45-60 ms frame on the headset).
 * A rejected or late promise is reported (`waits` in the pass report)
 * and logged; the pass then goes on.
 *
 * @param {Promise<*>} promise resolves when the work is done
 * @param {string} label for the report, e.g. 'Room_Atlas'
 */
export function registerWarmWait(promise, label = 'wait') {
	if (promise && typeof promise.then === 'function') waits.set(String(label), promise);
}

async function awaitWarmWaits(report) {
	report.waits = [];
	if (!waits.size) return;
	const entries = Array.from(waits);
	waits.clear();
	let timer = 0;
	const late = new Promise((resolve) => {
		timer = setTimeout(() => resolve('late'), WAIT_MS);
	});
	const t0 = performance.now();
	await Promise.all(
		entries.map(([label, p]) =>
			Promise.race([
				Promise.resolve(p).then(
					() => 'ok',
					(err) => `failed: ${errorText(err)}`,
				),
				late,
			]).then((state) => {
				report.waits.push({ label, state, ms: Math.round(performance.now() - t0) });
				if (state !== 'ok') {
					report.notes.push(`warm wait ${label}: ${state}`);
					console.error(`[render] warm wait ${label}: ${state} - its textures may upload in the session`);
				}
			}),
		),
	);
	clearTimeout(timer);
}

/** Topmost ancestors of registered roots that are NOT in `scene`. */
function detachedTops(scene) {
	const tops = new Set();
	for (const root of registry) {
		let top = root;
		while (top.parent) top = top.parent;
		if (top !== scene && !top.isScene) tops.add(top);
	}
	return tops;
}

function stage(holder, scene, tops) {
	for (const top of tops) holder.add(top);
	scene.add(holder);
}

function unstage(holder, scene, tops) {
	scene.remove(holder);
	for (const top of tops) holder.remove(top);
}

function materialsOf(object) {
	return Array.isArray(object.material)
		? object.material
		: object.material
			? [object.material]
			: [];
}

// ── Running a warm draw inside the animation loop ───────────────────────

/**
 * The warm draw runs INSIDE an animation-loop frame, just before the
 * frame's own render (src/render/renderer.js `updateRenderFrame` calls
 * `runPendingWarmJob` first): flags are changed and put back in one
 * synchronous span, so no lesson code ever sees them, and the frame's own
 * render overwrites the canvas before it is presented (no flash of every
 * hidden object on the flat page). Without a loop frame within
 * LOOP_WAIT_MS (a page without the loop, a hidden tab) it runs anyway.
 */
const LOOP_WAIT_MS = 1000;
let pendingJob = null;
let warmQueue = Promise.resolve();

/** Once per frame, before the render (src/render/renderer.js). */
export function runPendingWarmJob() {
	if (pendingJob) pendingJob();
}

function inLoopFrame(job) {
	return new Promise((resolve, reject) => {
		let timer = 0;
		const run = () => {
			// Runs once: from the loop or from the timer, whichever is first.
			if (pendingJob !== run) return;
			pendingJob = null;
			clearTimeout(timer);
			try {
				resolve(job());
			} catch (err) {
				reject(err);
			}
		};
		pendingJob = run;
		timer = setTimeout(run, LOOP_WAIT_MS);
	});
}

/** Warm passes never overlap (boot, late, dev scenes). */
function serial(fn) {
	const next = warmQueue.then(fn, fn);
	warmQueue = next.catch(() => {});
	return next;
}

let warmCamera = null;
let bootReport = null;
const lateReports = [];

/**
 * One warm pass over the whole scene graph plus the registered roots that
 * are not in it (E.3 steps 2, 4, 5): compile, upload every texture, draw
 * once with every object visible and un-culled (and once per
 * `userData.warmMaterials` entry), flags back.
 */
async function warmPass({ renderer, scene, camera, extraRoots = [], report }) {
	const holder = new THREE.Group();
	holder.name = 'Render_WarmupHolder';
	holder.position.set(0, 1.0, -0.6);
	for (const root of extraRoots) holder.add(root);
	const tops = detachedTops(scene);
	report.registry = registry.size;
	report.detachedRoots = tops.size;

	const textures = new Set();
	// Fog amount (src/render/fog.js): a fogged ShaderMaterial without its
	// own uFogAmount would read GL's default 0 (unfogged, never faded).
	let fogAmountAdded = 0;
	const visitMaterial = (m) => {
		collectTextures(m, textures);
		if (ensureFogAmount(m)) {
			fogAmountAdded++;
			// same program key; only rebuilds the uniform list if it was drawn
			m.needsUpdate = true;
		}
	};
	const collect = (object) => {
		for (const m of materialsOf(object)) visitMaterial(m);
		const alts = object.userData && object.userData.warmMaterials;
		if (Array.isArray(alts)) for (const m of alts) if (m) visitMaterial(m);
	};
	stage(holder, scene, tops);
	let compiled;
	try {
		scene.traverse(collect);
		// compile() walks the graph synchronously (hidden objects included);
		// the promise only waits for the driver.
		compiled = renderer.compileAsync(scene, camera);
	} finally {
		unstage(holder, scene, tops);
	}
	if (scene.background && scene.background.isTexture)
		textures.add(scene.background);
	report.textures = textures.size;
	report.fogAmountAdded = fogAmountAdded;
	try {
		await compiled;
	} catch (err) {
		report.notes.push(`compile failed: ${errorText(err)}`);
	}

	await inLoopFrame(() => {
		const shown = [];
		const culled = [];
		const swaps = [];
		const geoSwaps = [];
		stage(holder, scene, tops);
		scene.traverse((object) => {
			if (!object.visible) {
				object.visible = true;
				shown.push(object);
			}
			if (object.frustumCulled) {
				object.frustumCulled = false;
				culled.push(object);
			}
			const alts = object.userData && object.userData.warmMaterials;
			if (object.material && Array.isArray(alts) && alts.length)
				swaps.push({ object, material: object.material, alts });
			const geos = object.userData && object.userData.warmGeometries;
			if (object.geometry && Array.isArray(geos) && geos.length)
				geoSwaps.push({ object, geometry: object.geometry, alts: geos });
		});
		report.objectsShown = shown.length;
		report.objectsUnculled = culled.length;
		report.alternatePasses = 0;
		report.geometryPasses = 0;
		try {
			for (const texture of textures) renderer.initTexture(texture);
			if (renderer.xr.isPresenting) {
				report.notes.push(
					'presenting: no draw (the session warm-up draws the registered roots)',
				);
			} else {
				// ONE draw links every program (no KHR_parallel_shader_compile
				// on the headset, M1) and uploads every geometry.
				renderer.render(scene, camera);
				for (let pass = 0; ; pass++) {
					let any = false;
					for (const s of swaps)
						if (pass < s.alts.length && s.alts[pass]) {
							s.object.material = s.alts[pass];
							any = true;
						}
					if (!any) break;
					renderer.render(scene, camera);
					report.alternatePasses++;
					for (const s of swaps) s.object.material = s.material;
				}
				// Geometry swaps (`userData.warmGeometries`, e.g. the ride's
				// packed «Бодит цус» layout): the same program, but the
				// geometry's buffers and its vertex-array object are made on
				// its first draw. One draw each here, so the swap inside a
				// motion window uploads nothing (V-R5; ride-hitch review).
				for (let pass = 0; ; pass++) {
					let any = false;
					for (const s of geoSwaps)
						if (pass < s.alts.length && s.alts[pass]) {
							s.object.geometry = s.alts[pass];
							any = true;
						}
					if (!any) break;
					renderer.render(scene, camera);
					report.geometryPasses++;
					for (const s of geoSwaps) s.object.geometry = s.geometry;
				}
			}
		} catch (err) {
			report.notes.push(`warm draw failed: ${errorText(err)}`);
			console.error('[render] warm draw failed:', err);
		} finally {
			for (const s of swaps) s.object.material = s.material;
			for (const s of geoSwaps) s.object.geometry = s.geometry;
			for (const object of shown) object.visible = false;
			for (const object of culled) object.frustumCulled = true;
			// Removed, never disposed: a disposed material releases its program.
			unstage(holder, scene, tops);
			for (const root of extraRoots) holder.remove(root);
		}
	});
}

/**
 * The boot warm-up (E.3 steps 1-6). Await it before the session button.
 *
 * @param {{ renderer: THREE.WebGLRenderer, scene: THREE.Scene,
 *   camera: THREE.Camera, controllerFactory?: object,
 *   controllerModels?: 'pin'|'warm-all', controllerTextureMax?: number }}
 *   options (controllerTextureMax: largest side of a controller texture,
 *   512; 0 keeps the shipped 2048)
 * @returns {Promise<object>} what was done (also `getWarmReport()`)
 */
export function warmUp({
	renderer,
	scene,
	camera,
	controllerFactory = null,
	controllerModels = 'pin',
	controllerTextureMax = CONTROLLER_TEXTURE_MAX,
}) {
	warmCamera = camera;
	setWarmTarget(renderer, scene);
	return serial(async () => {
		const t0 = performance.now();
		const report = {
			controllers: null,
			objectsShown: 0,
			objectsUnculled: 0,
			textures: 0,
			registry: 0,
			detachedRoots: 0,
			alternatePasses: 0,
			before: counts(renderer),
			after: null,
			ms: 0,
			notes: [],
		};
		const controllers = await prepareControllerModels({
			factory: controllerFactory,
			mode: controllerModels,
			textureMax: controllerTextureMax,
		});
		report.controllers = {
			mode: controllers.mode,
			factories: controllers.factories,
			loaded: controllers.loaded,
			pinned: controllers.pinned,
			shrunk: controllers.shrunk,
		};
		for (const note of controllers.notes) report.notes.push(note);
		await awaitWarmWaits(report);
		await warmPass({
			renderer,
			scene,
			camera,
			extraRoots: controllers.roots,
			report,
		});
		report.after = counts(renderer);
		report.ms = Math.round(performance.now() - t0);
		bootReport = report;
		return report;
	});
}

/**
 * A LATE warm pass, for objects built after `warmUp` (a dev scene, a part
 * a scene makes later): registers `list` (optional) and warms the whole
 * graph plus every registered root exactly as the boot warm-up does.
 * Programs, textures and geometries that already exist cost nothing.
 * Must finish BEFORE the session starts (in a session it compiles and
 * uploads but cannot draw; the next session's warm frames draw the
 * registered roots).
 *
 * @param {THREE.Object3D|THREE.Object3D[]} [list]
 * @param {{ renderer?: THREE.WebGLRenderer, scene?: THREE.Scene,
 *   camera?: THREE.Camera }} [ctx] default: those of `warmUp`
 * @returns {Promise<object>} the pass report (also in `getWarmReport().late`)
 */
export function warmObjects(list, ctx = {}) {
	if (list) registerWarmObjects(list);
	return serial(async () => {
		const renderer = ctx.renderer || lateRenderer;
		const scene = ctx.scene || lateScene;
		const camera = ctx.camera || warmCamera;
		const t0 = performance.now();
		const report = {
			objectsShown: 0,
			objectsUnculled: 0,
			textures: 0,
			registry: 0,
			detachedRoots: 0,
			alternatePasses: 0,
			before: renderer ? counts(renderer) : null,
			after: null,
			ms: 0,
			notes: [],
		};
		if (!renderer || !scene || !camera) {
			report.notes.push('no renderer / scene / camera known: call warmUp first or pass them');
			return report;
		}
		await awaitWarmWaits(report);
		await warmPass({ renderer, scene, camera, report });
		report.after = counts(renderer);
		report.ms = Math.round(performance.now() - t0);
		if (lateReports.length < 16) lateReports.push(report);
		return report;
	});
}

/** @returns {object|null} the boot warm-up report, with `late` (passes of
 *  `warmObjects`) and `registry` (names of the registered roots) */
export function getWarmReport() {
	if (!bootReport) return null;
	return { ...bootReport, late: lateReports.slice(), registered: getWarmRegistry() };
}

// ── In-session warm-up (E.3 step 7) and the check (E.3 point 3) ──────────

let warmScene = null;
let warmRenderer = null;
/** Renderer and scene for `warmObjects` without arguments. */
let lateRenderer = null;
let lateScene = null;
const sessionCulled = [];
let sessionFrames = -1;
let sessionWarm = false;
let resolveWarm = null;
let warmPromise = Promise.resolve(true);
const baseline = { programs: -1, textures: -1, geometries: -1, at: -1 };
let baselinePrograms = [];
const sessionStart = { programs: -1, textures: -1, geometries: -1 };
let sessionStartPrograms = [];
let sessionDraws = 0;
let sessionHolder = null;

function uncull(object) {
	if (object.frustumCulled) {
		object.frustumCulled = false;
		sessionCulled.push(object);
	}
}

/** Called by src/render/renderer.js once the scene exists. */
export function setWarmTarget(renderer, scene) {
	lateRenderer = renderer;
	lateScene = scene;
}

/** Called by src/render/renderer.js at session start. */
export function beginSessionWarmup(renderer, scene) {
	warmRenderer = renderer;
	warmScene = scene;
	setWarmTarget(renderer, scene);
	sessionWarm = false;
	sessionFrames = 0;
	sessionDraws = 0;
	baseline.programs = -1;
	const now = counts(renderer);
	sessionStart.programs = now.programs;
	sessionStart.textures = now.textures;
	sessionStart.geometries = now.geometries;
	sessionStartPrograms = renderer.info.programs.slice();
	warmPromise = new Promise((resolve) => {
		resolveWarm = resolve;
	});
}

/** Called at session end: flags back, nothing pending. */
export function endSessionWarmup() {
	while (sessionCulled.length) sessionCulled.pop().frustumCulled = true;
	sessionFrames = -1;
	if (resolveWarm) resolveWarm(false);
	resolveWarm = null;
}

/**
 * The registered roots' hidden parts, drawn in one extra render of this
 * XR frame (overwritten by the frame's own render, which clears first):
 * flags set and put back in this call. Only in the warm frames.
 */
function drawRegisteredInSession() {
	if (!registry.size || !warmCamera) return;
	if (!sessionHolder) {
		sessionHolder = new THREE.Group();
		sessionHolder.name = 'Render_SessionWarmHolder';
	}
	const tops = detachedTops(warmScene);
	const shown = [];
	const culled = [];
	const show = (object) => {
		if (!object.visible) {
			object.visible = true;
			shown.push(object);
		}
		if (object.frustumCulled) {
			object.frustumCulled = false;
			culled.push(object);
		}
	};
	stage(sessionHolder, warmScene, tops);
	try {
		for (const root of registry) {
			root.traverse(show);
			for (let o = root.parent; o && o !== warmScene; o = o.parent)
				if (!o.visible) {
					o.visible = true;
					shown.push(o);
				}
		}
		if (shown.length || tops.size) {
			warmRenderer.render(warmScene, warmCamera);
			sessionDraws++;
		}
	} catch (err) {
		console.error('[render] session warm draw failed:', err);
	} finally {
		for (const object of shown) object.visible = false;
		for (const object of culled) object.frustumCulled = true;
		unstage(sessionHolder, warmScene, tops);
	}
}

/**
 * Once per frame BEFORE renderer.render. Frame 0 un-culls everything;
 * the registered roots are drawn in each warm frame; after WARM_FRAMES
 * rendered frames the flags go back and the baseline is taken. Allocation
 * only in the warm frames.
 */
export function updateSessionWarmup() {
	if (sessionFrames < 0 || sessionWarm) return;
	if (sessionFrames === 0) warmScene.traverse(uncull);
	if (sessionFrames >= WARM_FRAMES) {
		while (sessionCulled.length) sessionCulled.pop().frustumCulled = true;
		const now = counts(warmRenderer);
		baseline.programs = now.programs;
		baseline.textures = now.textures;
		baseline.geometries = now.geometries;
		baseline.at = Math.round(performance.now());
		baselinePrograms = warmRenderer.info.programs.slice();
		sessionWarm = true;
		if (resolveWarm) resolveWarm(true);
		resolveWarm = null;
		return;
	}
	drawRegisteredInSession();
	sessionFrames++;
}

/** @returns {boolean} the in-session warm-up of this session is done */
export function isSessionWarm() {
	return sessionWarm;
}

/** Resolves true when the session warm-up is done (false if it ended). */
export function whenSessionWarm() {
	return warmPromise;
}

/** Allocation-free: did programs, textures or geometries change since the
 *  session baseline? (false before the baseline exists) */
export function warmCountsChanged() {
	if (!sessionWarm || !warmRenderer) return false;
	const info = warmRenderer.info;
	return (
		info.programs.length !== baseline.programs ||
		info.memory.textures !== baseline.textures ||
		info.memory.geometries !== baseline.geometries
	);
}

function describePrograms(list, known) {
	const out = [];
	for (const program of list)
		if (known.indexOf(program) === -1)
			out.push({
				name: program.name || '',
				type: program.type || '',
				cacheKey: String(program.cacheKey).slice(0, 240),
			});
	return out;
}

/**
 * The E.3 check, for read-outs and tools/perf.sh (allocates; not per
 * frame). `ok` is null before a session baseline exists. `warmFrames`
 * says what the session's own warm frames had to add (a program there is
 * compiled under the veil: allowed, but it means the boot or late pass
 * missed it).
 */
export function checkWarmState(renderer = warmRenderer) {
	if (!renderer) return { ok: null, reason: 'no renderer yet' };
	const now = counts(renderer);
	if (!sessionWarm)
		return {
			ok: null,
			reason:
				'no session baseline yet (the check starts after the in-session warm-up)',
			now,
			boot: bootReport ? bootReport.after : null,
		};
	return {
		ok:
			now.programs === baseline.programs &&
			now.textures === baseline.textures &&
			now.geometries === baseline.geometries,
		programs: [baseline.programs, now.programs],
		textures: [baseline.textures, now.textures],
		geometries: [baseline.geometries, now.geometries],
		newPrograms: describePrograms(renderer.info.programs, baselinePrograms),
		warmFrames: {
			programs: [sessionStart.programs, baseline.programs],
			textures: [sessionStart.textures, baseline.textures],
			geometries: [sessionStart.geometries, baseline.geometries],
			newPrograms: describePrograms(baselinePrograms, sessionStartPrograms),
			registeredDraws: sessionDraws,
		},
		boot: bootReport ? bootReport.after : null,
	};
}

// ── Input-source log (E.3 point 5: explain the next stall) ───────────────

const INPUT_LOG_MAX = 32;
const inputLog = [];
let sessionStartedAt = 0;
let sessionStarted = false;

function describeSources(sources) {
	const out = [];
	if (!sources) return out;
	for (const s of sources)
		out.push({
			handedness: s.handedness,
			targetRayMode: s.targetRayMode,
			profiles: s.profiles ? Array.from(s.profiles) : [],
			gamepad: !!s.gamepad,
		});
	return out;
}

function logInput(kind, added, removed) {
	if (inputLog.length >= INPUT_LOG_MAX) inputLog.shift();
	inputLog.push({
		kind,
		atMs: Math.round(performance.now() - sessionStartedAt),
		added: describeSources(added),
		removed: describeSources(removed),
	});
}

/** Called by src/render/renderer.js at session start. */
export function recordInputSources(session) {
	sessionStartedAt = performance.now();
	sessionStarted = true;
	inputLog.length = 0;
	logInput('session start', session.inputSources, null);
	session.addEventListener('inputsourceschange', (event) =>
		logInput('inputsourceschange', event.added, event.removed),
	);
}

/** @returns {number} performance.now() at the start of the current or last
 *  session, -1 before the first one (read by the budget probe: E.1, no
 *  fetch after the session starts) */
export function getSessionStartedAt() {
	return sessionStarted ? sessionStartedAt : -1;
}

/** @returns {object[]} a copy of this session's input-source changes */
export function getInputSourceLog() {
	return inputLog.slice();
}
