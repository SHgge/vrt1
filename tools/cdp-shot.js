#!/usr/bin/env node
// Headless Chrome capture over the DevTools pipe (owner: qa-verifier). Used by tools/shot.sh and
// tools/audit.sh; no npm dependency (plain Node >= 18: child_process, fs).
//
// Why not `chrome --screenshot --virtual-time-budget=N`: measured on 2026-11-22, that mode renders
// only 5-9 animation frames however large N is, and the clock jumps seconds per frame. Per-frame
// eases never settle and "wait 30 frames" never completes (found in VR BioLab, T-003).
// Here Chrome runs in real time, we wait for the page's own `[SHOT_READY]` console line, then ask
// for the screenshot - and we get real console levels and uncaught exceptions for free.
//
// Usage:
//   node tools/cdp-shot.js --chrome <path> --profile <tmp dir> --url <url> --png <file> --log <file>
//        [--wait-for <console prefix>] [--timeout <ms, default 45000>] [--plain-wait <ms, default 4000>]
//        [--width 1280] [--height 800] [--eval <js expression>] [--seed <integer>] [--offline 1]
//
// --seed: replaces Math.random with a seeded generator BEFORE any page script runs, so two
//         captures of the same build are pixel-comparable even when the scene randomises.
//
// --offline 1: Chrome resolves no host name except localhost, so any request to the internet
//         (CDN font, model, script) fails. The lesson must work on a weak school network:
//         nothing may be fetched from outside the bundle.
//
// Requests are watched through the Network domain of the page AND of every worker it starts
// (workers are auto-attached and held until the watch is on - a Web Worker is how
// troika-three-text fetches its font, and the page's console never shows that request):
//   external  a request to any host other than localhost / 127.0.0.1 (with or without --offline)
//   http      a response with status >= 400 (a missing file of the app's own)
//   failed    a request that did not complete (except ERR_ABORTED: a cancelled navigation)
// tools/shot.sh turns each of these lines into a FAIL.
//
// --eval: evaluated in the page just before the capture; the result is written to the log as
//         "eval<TAB><json>" (used to compare the DOM of two builds).
//
// --wait-for given:  capture as soon as a console message starts with that prefix.
// --wait-for absent: capture --plain-wait ms after the load event (for the untouched app).
//
// Mid-run captures: a console line "[SHOT_TAKE] <name>" makes the driver take a screenshot at
//         once into <png without .png>--<name>.png (name sanitised to A-Za-z0-9._-), log
//         "take<TAB><file>", and then push <name> onto `window.__shotTaken` (an array), so the page
//         can wait until its frame is on disk before it changes anything (src/dev/page-capture.js).
//         Captures are taken one at a time, in order; the final capture waits for all of them.
//
// Log file: one line per event, TAB separated:  <kind>\t<text>
//   kind = log | info | warning | error | debug | exception | network | external | http | failed
//          | driver | eval | take
// Exit: 0 screenshot written (and prefix seen, if requested) | 3 timeout | 4 Chrome/driver failure | 2 usage
//
// The driver cannot wait for ever (tools/shot.sh holds a lock while it runs): the page gets --timeout
// to report, every step after that has its own limit (a page that has stopped producing animation
// frames is captured as it is, or given up), and a watchdog ends the run --timeout + 30 s after the
// start whatever happens.

'use strict';

const { spawn } = require('child_process');
const fs = require('fs');

function parseArgs(argv) {
	const out = { timeout: 45000, plainWait: 4000, width: 1280, height: 800 };
	for (let i = 2; i < argv.length; i += 2) {
		const key = argv[i];
		const value = argv[i + 1];
		if (value === undefined) return null;
		if (key === '--chrome') out.chrome = value;
		else if (key === '--profile') out.profile = value;
		else if (key === '--url') out.url = value;
		else if (key === '--png') out.png = value;
		else if (key === '--log') out.log = value;
		else if (key === '--wait-for') out.waitFor = value;
		else if (key === '--timeout') out.timeout = parseInt(value, 10);
		else if (key === '--plain-wait') out.plainWait = parseInt(value, 10);
		else if (key === '--width') out.width = parseInt(value, 10);
		else if (key === '--height') out.height = parseInt(value, 10);
		else if (key === '--eval') out.evalExpr = value;
		else if (key === '--seed') out.seed = parseInt(value, 10);
		else if (key === '--offline') out.offline = value === '1';
		else return null;
	}
	if (!out.chrome || !out.profile || !out.url || !out.png || !out.log) return null;
	return out;
}

const opts = parseArgs(process.argv);
if (!opts) {
	console.error('usage: node tools/cdp-shot.js --chrome <path> --profile <dir> --url <url> --png <file> --log <file> [--wait-for <prefix>] [--timeout <ms>] [--plain-wait <ms>]');
	process.exit(2);
}

/** Limits of the steps after the page reported (or timed out), in ms. */
const FRAME_WAIT_MS = 3000;
const STEP_MS = 10000;
/** After --timeout, the whole rest (frames, eval, screenshot) may take this long. */
const WATCHDOG_EXTRA_MS = 30000;

const logLines = [];
function record(kind, text) {
	logLines.push(`${kind}\t${String(text).replace(/\s*\n\s*/g, ' | ')}`);
}
function flushLog() {
	try {
		fs.writeFileSync(opts.log, logLines.join('\n') + '\n');
	} catch (err) {
		console.error(`cdp-shot: cannot write ${opts.log}: ${err.message}`);
	}
}

const chrome = spawn(
	opts.chrome,
	[
		'--headless=new',
		'--remote-debugging-pipe',
		`--user-data-dir=${opts.profile}`,
		'--no-first-run',
		'--no-default-browser-check',
		'--ignore-certificate-errors',
		'--enable-unsafe-swiftshader',
		'--use-angle=metal',
		'--autoplay-policy=no-user-gesture-required',
		'--mute-audio',
		`--window-size=${opts.width},${opts.height}`,
		...(opts.offline
			? ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']
			: []),
		'about:blank',
	],
	{ stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] },
);

let finished = false;
function finish(code, reason) {
	if (finished) return;
	finished = true;
	if (reason) record('driver', reason);
	flushLog();
	// Ask Chrome to quit cleanly; kill it if it has not gone after 3 s.
	try {
		send('Browser.close');
	} catch (_err) {
		// pipe already closed
	}
	const killer = setTimeout(() => {
		try {
			chrome.kill('SIGKILL');
		} catch (_err) {
			// already gone
		}
	}, 3000);
	// Last resort: the driver itself ends even if Chrome never reports its exit.
	setTimeout(() => process.exit(code), 6000);
	chrome.once('exit', () => {
		clearTimeout(killer);
		process.exit(code);
	});
	if (chrome.exitCode !== null) {
		clearTimeout(killer);
		process.exit(code);
	}
}

chrome.on('error', (err) => finish(4, `could not start Chrome: ${err.message}`));
chrome.on('exit', (code) => {
	if (!finished) finish(4, `Chrome exited early (code ${code})`);
});

// ── CDP over pipe: JSON messages separated by NUL ────────────────────────
const toChrome = chrome.stdio[3];
const fromChrome = chrome.stdio[4];
let nextId = 1;
const pending = new Map();
const listeners = [];

function send(method, params, sessionId) {
	const id = nextId++;
	const message = { id, method, params: params || {} };
	if (sessionId) message.sessionId = sessionId;
	toChrome.write(JSON.stringify(message) + '\0');
	return new Promise((resolve, reject) => {
		pending.set(id, { resolve, reject, method });
	});
}

let buffer = Buffer.alloc(0);
fromChrome.on('data', (chunk) => {
	buffer = Buffer.concat([buffer, chunk]);
	let end;
	while ((end = buffer.indexOf(0)) !== -1) {
		const raw = buffer.slice(0, end).toString('utf8');
		buffer = buffer.slice(end + 1);
		let message;
		try {
			message = JSON.parse(raw);
		} catch (_err) {
			continue;
		}
		if (message.id !== undefined && pending.has(message.id)) {
			const entry = pending.get(message.id);
			pending.delete(message.id);
			if (message.error) entry.reject(new Error(`${entry.method}: ${message.error.message}`));
			else entry.resolve(message.result);
		} else if (message.method) {
			for (const listener of listeners) listener(message);
		}
	}
});
toChrome.on('error', () => {});

function argText(arg) {
	if (arg.value !== undefined) return typeof arg.value === 'string' ? arg.value : JSON.stringify(arg.value);
	if (arg.description !== undefined) return arg.description;
	return arg.type;
}

/** A CDP call that gives up: rejects when Chrome has not answered within `ms`. */
function sendWithin(ms, method, params, sessionId) {
	let timer;
	const limit = new Promise((_resolve, reject) => {
		timer = setTimeout(() => reject(new Error(`${method}: no answer within ${ms} ms`)), ms);
	});
	return Promise.race([send(method, params, sessionId), limit]).finally(() => clearTimeout(timer));
}

async function main() {
	// Whatever hangs below (navigation, a page without frames, the screenshot), the run ends.
	setTimeout(
		() => finish(4, `driver watchdog: not finished ${opts.timeout + WATCHDOG_EXTRA_MS} ms after the start - giving up`),
		opts.timeout + WATCHDOG_EXTRA_MS,
	);
	const { targetInfos } = await send('Target.getTargets');
	let page = targetInfos.find((t) => t.type === 'page');
	if (!page) {
		const created = await send('Target.createTarget', { url: 'about:blank' });
		page = { targetId: created.targetId };
	}
	const { sessionId } = await send('Target.attachToTarget', { targetId: page.targetId, flatten: true });

	let sawPrefix = false;
	let loadFired = false;
	let resolveReady;
	const ready = new Promise((resolve) => {
		resolveReady = resolve;
	});

	/** Mid-run captures ([SHOT_TAKE] <name>), one at a time. */
	let takeChain = Promise.resolve();
	let takes = 0;
	function takeShot(rawName) {
		const name = String(rawName).trim().replace(/[^A-Za-z0-9._-]/g, '_').slice(0, 120) || `take${takes}`;
		takes++;
		takeChain = takeChain.then(async () => {
			const file = `${opts.png.replace(/\.png$/, '')}--${name}.png`;
			try {
				const shot = await sendWithin(STEP_MS, 'Page.captureScreenshot', { format: 'png' }, sessionId);
				fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
				record('take', file);
			} catch (err) {
				record('driver', `take ${name} failed: ${err.message}`);
			}
			try {
				await sendWithin(
					STEP_MS,
					'Runtime.evaluate',
					{ expression: `(window.__shotTaken = window.__shotTaken || []).push(${JSON.stringify(String(rawName).trim())})` },
					sessionId,
				);
			} catch (err) {
				record('driver', `take ${name}: could not tell the page: ${err.message}`);
			}
		});
	}

	/** The page session plus one session per worker it starts. */
	const watched = new Set([sessionId]);
	/** requestId -> url, for `Network.loadingFailed` (which carries no url). */
	const requestUrls = new Map();

	function isLocalUrl(url) {
		const match = /^(https?|wss?):\/\/([^/]+)/i.exec(url);
		if (!match) return true; // data:, blob:, about:, chrome-extension: never leave the machine
		const host = match[2].replace(/^[^@]*@/, '').replace(/:\d+$/, '').toLowerCase();
		return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
	}

	function onNetworkEvent(message, where) {
		const p = message.params || {};
		if (message.method === 'Network.requestWillBeSent') {
			const url = (p.request && p.request.url) || '';
			requestUrls.set(`${message.sessionId}:${p.requestId}`, url);
			if (!isLocalUrl(url)) record('external', `${url}${where}`);
		} else if (message.method === 'Network.webSocketCreated') {
			if (p.url && !isLocalUrl(p.url)) record('external', `${p.url}${where}`);
		} else if (message.method === 'Network.responseReceived') {
			const r = p.response || {};
			if (r.status >= 400) record('http', `${r.status} ${r.url}${where}`);
		} else if (message.method === 'Network.loadingFailed') {
			if (p.errorText === 'net::ERR_ABORTED') return;
			const url = requestUrls.get(`${message.sessionId}:${p.requestId}`) || '(unknown url)';
			record('failed', `${p.errorText} ${url}${where}`);
		}
	}

	listeners.push((message) => {
		if (!watched.has(message.sessionId)) return;
		const p = message.params || {};
		if (message.method === 'Target.attachedToTarget') {
			// A worker of the page: watch its requests, then let it run.
			const child = p.sessionId;
			watched.add(child);
			const type = (p.targetInfo && p.targetInfo.type) || 'worker';
			record('driver', `attached to ${type} ${(p.targetInfo && p.targetInfo.url) || ''}`);
			Promise.all([
				send('Network.enable', {}, child).catch(() => {}),
				send('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: true, flatten: true }, child).catch(() => {}),
			]).then(() => send('Runtime.runIfWaitingForDebugger', {}, child).catch(() => {}));
			return;
		}
		if (message.method.indexOf('Network.') === 0) {
			onNetworkEvent(message, message.sessionId === sessionId ? '' : ' (from a worker)');
			return;
		}
		if (message.sessionId !== sessionId) return;
		if (message.method === 'Runtime.consoleAPICalled') {
			const text = (p.args || []).map(argText).join(' ');
			record(p.type === 'warn' ? 'warning' : p.type, text);
			if (text.indexOf('[SHOT_TAKE] ') === 0) takeShot(text.slice(12));
			if (opts.waitFor && !sawPrefix && text.indexOf(opts.waitFor) === 0) {
				sawPrefix = true;
				resolveReady('prefix');
			}
			// src/index.js logs this when the dev boot (or its audit) threw:
			// no [SHOT_READY] can follow, so do not wait out the --timeout
			// (a dev=play audit waited 15 minutes for nothing, QA 2026-12-09).
			if (opts.waitFor && !sawPrefix && text.indexOf('[PAGE_ERROR] dev boot failed') === 0) resolveReady('page-error');
		} else if (message.method === 'Runtime.exceptionThrown') {
			const d = p.exceptionDetails || {};
			const description = d.exception && d.exception.description ? d.exception.description : d.text;
			record('exception', `${description} @ ${d.url || ''}:${d.lineNumber}`);
		} else if (message.method === 'Log.entryAdded') {
			const e = p.entry || {};
			record(e.source === 'network' ? 'network' : e.level, `${e.text}${e.url ? ' ' + e.url : ''}`);
		} else if (message.method === 'Page.loadEventFired') {
			loadFired = true;
			if (!opts.waitFor) setTimeout(() => resolveReady('load'), opts.plainWait);
		}
	});

	await send('Page.enable', {}, sessionId);
	await send('Runtime.enable', {}, sessionId);
	await send('Log.enable', {}, sessionId);
	await send('Network.enable', {}, sessionId);
	await send(
		'Target.setAutoAttach',
		{ autoAttach: true, waitForDebuggerOnStart: true, flatten: true },
		sessionId,
	);
	await send(
		'Emulation.setDeviceMetricsOverride',
		{ width: opts.width, height: opts.height, deviceScaleFactor: 1, mobile: false },
		sessionId,
	);
	if (Number.isFinite(opts.seed)) {
		// mulberry32
		const source =
			`(() => { let a = ${opts.seed >>> 0}; Math.random = () => { a = (a + 0x6d2b79f5) | 0; ` +
			'let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; ' +
			'return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();';
		await send('Page.addScriptToEvaluateOnNewDocument', { source }, sessionId);
	}
	await send('Page.navigate', { url: opts.url }, sessionId);

	const timer = setTimeout(() => resolveReady('timeout'), opts.timeout);
	const why = await ready;
	clearTimeout(timer);

	// Mid-run captures first (each has its own limit).
	await takeChain;

	// Capture even after a timeout: the image shows how far the page got.
	// Two animation frames first, so the frame that logged the prefix is on screen - but a page
	// that has stopped producing frames must not hold the driver (and the lock of tools/shot.sh):
	// the page itself gives up after FRAME_WAIT_MS, and the call has a limit of its own in case
	// the page's main thread is stuck.
	try {
		const framed = await sendWithin(
			FRAME_WAIT_MS + 2000,
			'Runtime.evaluate',
			{
				expression:
					'new Promise((r) => { const t = setTimeout(() => r("no-frames"), ' +
					FRAME_WAIT_MS +
					'); requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(t); r("frames"); })); })',
				awaitPromise: true,
				returnByValue: true,
			},
			sessionId,
		);
		if (framed.result && framed.result.value === 'no-frames') {
			record('driver', `the page produced no animation frame within ${FRAME_WAIT_MS} ms before the capture`);
		}
	} catch (err) {
		// page may be broken; still try to capture
		record('driver', `frame wait: ${err.message}`);
	}
	if (opts.evalExpr) {
		try {
			const evaluated = await sendWithin(
				STEP_MS,
				'Runtime.evaluate',
				{ expression: `JSON.stringify(${opts.evalExpr})`, returnByValue: true },
				sessionId,
			);
			record('eval', evaluated.result && evaluated.result.value !== undefined ? evaluated.result.value : 'undefined');
		} catch (err) {
			record('eval', `failed: ${err.message}`);
		}
	}
	const shot = await sendWithin(STEP_MS, 'Page.captureScreenshot', { format: 'png' }, sessionId);
	fs.writeFileSync(opts.png, Buffer.from(shot.data, 'base64'));

	if (why === 'page-error') {
		finish(3, `the dev boot failed (console "[PAGE_ERROR] dev boot failed"): no "${opts.waitFor}" line can follow`);
	} else if (why === 'timeout') {
		finish(3, opts.waitFor
			? `timeout: no console line starting with "${opts.waitFor}" within ${opts.timeout} ms (load event ${loadFired ? 'fired' : 'never fired'})`
			: `timeout: load event did not fire within ${opts.timeout} ms`);
	} else {
		finish(0, `captured after ${why}`);
	}
}

main().catch((err) => finish(4, `driver error: ${err.message}`));
