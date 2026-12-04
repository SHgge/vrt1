/**
 * @file Dev-only URL parameters (owner: qa-verifier).
 *
 * The ONLY dev code that is always loaded. It parses `location.search`
 * once and returns `null` when no dev parameter is present, so the app
 * runs exactly as for a student. Everything else in src/dev/ is in a
 * lazy chunk that is imported only when this returns non-null.
 *
 * Parameters (see `.claude/skills/shots/SKILL.md`):
 *   shot=1            screenshot mode: no DevUI, no VR button, no loading
 *                     overlay; logs one `[SHOT_READY] <json>` line
 *   xr=1              enter the immersive session by itself (emulator
 *                     only: a real headset needs a user gesture) and
 *                     report from inside the XR frame
 *   eye=<m>           eye height of the desktop camera and of the
 *                     emulated headset (default 1.2 = seated student)
 *   view=<name>       desktop camera preset from debug-views.js
 *   part=<name>       frame one named object (e.g. Cockpit_Console)
 *   az=<deg> el=<deg> view direction for `part=` (also overrides a view)
 *   fov=<deg>         override the preset's vertical field of view
 *   clay=1            one neutral grey material on every lit mesh
 *   tone=none|aces|agx|neutral   renderer.toneMapping
 *   exposure=<n>      renderer.toneMappingExposure
 *   audit=1           run the scene audit, log `[AUDIT] <json>`
 *   frames=<n>        rendered frames to wait before `[SHOT_READY]` (30)
 *   fps=1             frame-time read-out (in the headset view and on the
 *                     page); used by the device checks. In an XR session
 *                     served by tools/dev.sh it also sends its lines and
 *                     frame-interval statistics to the Mac after 10 s and
 *                     then every 30 s (`bash tools/device-report.sh`); the
 *                     statistics start when the scene has settled
 *   xrinfo=1          headset read-out (src/dev/xr-info.js, experiment
 *                     E-R3-01): once the XR session runs it waits for the
 *                     controller models (+1 s, at most 6 s), measures 3 s,
 *                     reads GPU, WebGL limits and extensions, the XR
 *                     session, layer, views and the MSAA resolve path,
 *                     shows them on a panel in the headset and sends the
 *                     full report to the Mac (`tools/device-report.sh`);
 *                     10 s later it measures 3 s again and sends the
 *                     report with both windows (about 20 s in total)
 *   Both read-outs send a `hello` report to the Mac at page load (the
 *   channel check; `bash tools/device-report.sh --kind hello`).
 *   press=start       dev driver: press the launch button like a student
 *   hand=left|right   which emulated controller presses (default right)
 *   dev=sweep         instance sweep (src/dev/sweep.js; experiments E-R3-02
 *                     and E-R3-03, docs/agent/PERF_BUDGET.md G.2-G.4):
 *                     placeholder cells in timed stages, one cumulative
 *                     `sweep` report to the Mac after every stage. Its keys:
 *                     run=2 (the second stage list), k=<n> (k_ref of run 2),
 *                     rate=<Hz> (asks the session for that frame rate),
 *                     only=tiers (stages A3, A5, A7 alone), scale=<s>
 *                     (framebuffer scale, set before the session), secs=<n>
 *                     (measured seconds per stage, 15; a shorter run is a
 *                     test of the mechanics, not a measurement),
 *                     fault=<stage id> (throws once in the stage loop: the
 *                     test of the guard)
 */

const NUMERIC = [
	'eye',
	'exposure',
	'az',
	'el',
	'fov',
	'frames',
	'run',
	'k',
	'rate',
	'scale',
	'secs',
];
const FLAGS = ['shot', 'xr', 'clay', 'audit', 'fps', 'xrinfo'];
const STRINGS = [
	'view',
	'part',
	'tone',
	'press',
	'hand',
	'dev',
	'only',
	'fault',
];

/**
 * `?dev=sweep` only, and before the session button exists: the button
 * stays invisible until src/dev/sweep.js has built and compiled its scene
 * (it removes this style element), so that nothing compiles in the
 * headset.
 */
function holdForSweep() {
	const hold = document.createElement('style');
	hold.id = 'dev-sweep-hold';
	hold.textContent = '#VRButton{visibility:hidden!important}';
	document.head.appendChild(hold);
}

/**
 * Any other `?dev=<name>`: the session button stays invisible until
 * src/dev/boot.js has built the dev scene (`ready`), then boot removes it.
 */
function holdForDevScene() {
	const hold = document.createElement('style');
	hold.id = 'dev-scene-hold';
	hold.textContent = '#VRButton{visibility:hidden!important}';
	document.head.appendChild(hold);
}

let _parsed;

/**
 * @returns {null | Record<string, string|number|boolean>} parsed dev
 *   parameters, or `null` when the URL carries none of them.
 */
export function getDevParams() {
	if (_parsed !== undefined) return _parsed;
	_parsed = null;
	const search = typeof location !== 'undefined' ? location.search : '';
	if (!search || search.length < 2) return _parsed;

	const query = new URLSearchParams(search);
	const out = {};
	let found = false;
	for (const key of FLAGS) {
		if (!query.has(key)) continue;
		const v = query.get(key);
		out[key] = v !== '0' && v !== 'false';
		found = true;
	}
	for (const key of STRINGS) {
		if (!query.has(key)) continue;
		out[key] = query.get(key);
		found = true;
	}
	for (const key of NUMERIC) {
		if (!query.has(key)) continue;
		const raw = query.get(key);
		const n = Number(raw);
		if (raw !== '' && Number.isFinite(n)) out[key] = n;
		else (out.invalid = out.invalid || []).push(`${key}=${raw}`);
		found = true;
	}
	if (!found) return _parsed;
	if (out.dev === 'sweep') holdForSweep();
	else if (out.dev !== undefined) holdForDevScene();
	// A dev scene reads its own extra parameters from here (all as
	// strings), so that a new scene needs no change in this file.
	if (out.dev !== undefined) out.query = Object.fromEntries(query.entries());

	_parsed = out;
	return _parsed;
}
