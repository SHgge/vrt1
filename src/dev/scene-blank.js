/**
 * @file Template and contract for a dev scene (owner: qa-verifier).
 *
 * `?dev=<name>` loads `src/dev/scene-<name>.js` through src/dev/boot.js and
 * calls its `startDevScene`. A dev scene is inert without that URL
 * parameter and never part of the student build's main chunk. Copy this
 * file to `scene-<name>.js`; keep the export name.
 *
 * Contract:
 *   startDevScene(globals, frameHooks, { params, hello })
 *     globals     { scene, camera, renderer, ... } from src/index.js
 *     frameHooks  array; push (delta) => void to run every frame
 *     params      the parsed dev URL parameters (src/dev/params.js);
 *                 `params.query` holds every URL parameter as a string,
 *                 for the scene's own options (no change to params.js)
 *     hello       promise of the Mac channel check, or null
 *   returns (or resolves to) an object, all fields optional:
 *     ready       Promise<boolean>: resolves when the scene is built; the
 *                 session button stays hidden until then (no compile in VR)
 *     report      () => object: added to the shot report as `devScene`
 *     done        Promise: a scripted run of the scene's own; the report
 *                 and the capture wait for it (at most 120 s)
 *     auditRows   () => Array<{ id, pass, detail }>: rows added to the
 *                 `[AUDIT]` line of `audit=1` (src/dev/scene-hands.js)
 *
 * `?dev=blank` shows that the loader works: it adds nothing to the scene.
 */

/**
 * @param {object} globals
 * @param {Array<(delta: number) => void>} frameHooks
 * @param {{ params: object, hello: Promise<unknown> | null }} options
 */
export function startDevScene(_globals, _frameHooks, options) {
	const started = performance.now();
	return {
		ready: Promise.resolve(true),
		report: () => ({
			name: 'blank',
			params: options.params.dev,
			sinceStartMs: Math.round(performance.now() - started),
		}),
	};
}
