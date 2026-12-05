const fs = require('fs');
const path = require('path');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const ESLintPlugin = require('eslint-webpack-plugin');
const CopyPlugin = require('copy-webpack-plugin');

// Controller models are bundled (weak school Wi-Fi): only the profiles the
// lesson can meet. Quest 3S controllers report `meta-quest-touch-plus`; the
// generic profile is the fallback three.js asks for when nothing matches.
const XR_PROFILES = path.join(
	__dirname,
	'node_modules/@webxr-input-profiles/assets/dist/profiles',
);
const XR_PROFILE_DIRS = ['meta-quest-touch-plus', 'generic-trigger'];

/** Boot chunks (PERF_BUDGET E.1): `boot-<name>`, never `boot-shared`'s
 *  own output (it is made by the split below, not named in an import). */
const BOOT_CHUNK = /^boot-(?!shared$)/;

// The S1-07 shell placement table (src/bio/shell-table.json, written
// offline by src/bio/shell-layout.js; 1,302 rows of 7 numbers with 5
// decimals) is the largest piece of data on the student path: 84.6 kB of
// digits in the bundle. PERF_BUDGET E.1 / open point 19 (a), D-021 item 3:
// the bundle carries it PACKED, the JSON file in the repository stays the
// one source. At build time the rows become 16-bit integers (positions in
// steps of POS_RANGE / 32,767 = 34 um, error at most 17 um; quaternion
// components in steps of 1 / 32,767, error at most 1.5e-5), base64 in a
// tiny ES module that decodes them once when the module first runs and
// exports the SAME object shape (`rows` = arrays of 7 numbers, `index`,
// and every other key unchanged), so src/bio/shell.js and the dev scenes
// read it as before. 17 um is under a 20th of an eye-buffer pixel at the
// shell's 0.75 m (0.066 degree per pixel = 0.86 mm) and under the
// placement's own front tolerance (0.5 mm); the rows shell.js hides
// (cockpit volume, UI sight cones) are the same 603 of 1,302 with the packed
// and the JSON values (checked 2026-12-05). Applied to dev and production
// builds alike, so the audits and shots see what ships.
const SHELL_TABLE_FILE = path.join(__dirname, 'src/bio/shell-table.json');
const SHELL_TABLE_REQUEST = /(^|\/)shell-table\.json$/;
/** Largest |coordinate| the packing accepts (metres); the table's outer
 *  radius is 1.11 m. A table that grows past it fails the build. */
const SHELL_POS_RANGE = 1.125;

/** Packs the table into the source of an ES module (see above). */
function packShellTableModule() {
	const table = JSON.parse(fs.readFileSync(SHELL_TABLE_FILE, 'utf8'));
	const rows = table.rows;
	const values = Buffer.alloc(rows.length * 7 * 2);
	let o = 0;
	for (const r of rows) {
		if (!Array.isArray(r) || r.length !== 7) throw new Error('shell-table.json: every row must hold 7 numbers');
		for (let k = 0; k < 7; k++) {
			const range = k < 3 ? SHELL_POS_RANGE : 1;
			if (!(Math.abs(r[k]) <= range)) throw new Error(`shell-table.json: value ${r[k]} outside +/-${range} (webpack.config.cjs SHELL_POS_RANGE)`);
			values.writeInt16LE(Math.round((r[k] / range) * 32767), o);
			o += 2;
		}
	}
	const index = Buffer.alloc(table.index.length * 2);
	table.index.forEach((v, i) => index.writeUInt16LE(v, i * 2));
	const rest = { ...table };
	delete rest.rows;
	delete rest.index;
	return `const R = ${SHELL_POS_RANGE};
function bytes(s) { const b = atob(s); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new DataView(u.buffer); }
const v = bytes('${values.toString('base64')}');
const x = bytes('${index.toString('base64')}');
const rows = new Array(${rows.length});
for (let i = 0; i < rows.length; i++) { const r = new Array(7); for (let k = 0; k < 7; k++) r[k] = (v.getInt16((i * 7 + k) * 2, true) / 32767) * (k < 3 ? R : 1); rows[i] = r; }
const index = new Array(${table.index.length});
for (let i = 0; i < index.length; i++) index[i] = x.getUint16(i * 2, true);
export default Object.assign(${JSON.stringify(rest)}, { rows, index });
`;
}

// Dev-server report channel (task T-003): the page's dev chunk POSTs a JSON
// read-out taken on the headset (`?xrinfo=1`, `?fps=1`; src/dev/xr-info.js)
// and it is written to .claude/state/device-reports/<UTC time>-<kind>.json
// (git-ignored), where `bash tools/device-report.sh` prints it. The server
// listens on the LAN, so the handler is strict: POST only, JSON only, same
// origin only (scheme, host and port), 256 KiB at most, `kind` from a fixed
// list, a fixed folder, a file name made here (never from the request) and
// no overwriting. Nothing in it may throw out of the process: every entry
// point (the middleware, the `data`, `end` and `error` handlers) is inside a
// try / catch. There is NO sender check beyond that (decision: no token; a
// LAN device can read the bundle anyway): tools/device-report.sh therefore
// prints the sender's address and never trusts a report's text.
// The folder is capped: at the cap the oldest EMULATOR reports are rotated
// out; reports that do not say `"emulator": true` are never deleted here.
const REPORT_ROUTE = '/__device-report';
const REPORT_DIR = path.join(__dirname, '.claude/state/device-reports');
const REPORT_MAX_BYTES = 256 * 1024;
const REPORT_MAX_FILES = 500;
/** `sweep` is reserved for the instance sweep (T-003 step 4). */
const REPORT_KINDS = ['xrinfo', 'fps', 'hello', 'sweep'];
/** After a refusal: how much of a body still on its way is read and thrown
 *  away (so that the sender can read the answer) before the socket is cut. */
const REPORT_DRAIN_BYTES = 1024 * 1024;
const REPORT_DRAIN_MS = 3000;
/** A body that stops mid-way is given up after this long. */
const REPORT_BODY_MS = 15000;
/** Refusals logged per server run (a flood must not fill the log). */
const REPORT_REFUSAL_LOG_MAX = 300;
const REPORT_NAME = /^\d{8}-\d{6}-[a-z0-9]+(?:-\d+)?\.json$/;
let refusalsLogged = 0;

/** One printable log line: no control characters, bounded length. */
function logSafe(value, max = 120) {
	// Control and format characters (ESC, CR, bidi overrides, ...) and line
	// or paragraph separators.
	const text = String(value).replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, '?');
	return text.length > max ? `${text.slice(0, max)}...` : text;
}

/**
 * At the cap: deletes the oldest reports that say `"emulator": true` until
 * one more file fits. Only the first 4 KiB of a file are read: the server
 * writes the report with tab indentation, so a line `\t\t"emulator": true`
 * can only be the report's own top-level field (a string value cannot hold
 * a raw line break), and the read-out writes it among its first fields.
 *
 * @returns {{ count: number, rotated: string[] }} entries left in the folder
 */
function rotateEmulatorReports() {
	const names = fs.readdirSync(REPORT_DIR);
	const rotated = [];
	let count = names.length;
	if (count < REPORT_MAX_FILES) return { count, rotated };
	const head = Buffer.alloc(4096);
	for (const name of names.filter((n) => REPORT_NAME.test(n)).sort()) {
		if (count < REPORT_MAX_FILES) break;
		const file = path.join(REPORT_DIR, name);
		let emulator = false;
		try {
			const fd = fs.openSync(file, 'r');
			try {
				const read = fs.readSync(fd, head, 0, head.length, 0);
				emulator = /\n\t\t"emulator": true,?\n/.test(head.toString('utf8', 0, read));
			} finally {
				fs.closeSync(fd);
			}
			if (!emulator) continue;
			fs.unlinkSync(file);
			rotated.push(name);
			count--;
		} catch (_err) {
			// unreadable or already gone: leave it
		}
	}
	return { count, rotated };
}

function deviceReportMiddleware(req, res) {
	let answered = false;
	let bodyTimer = null;
	const from = () => logSafe((req.socket && req.socket.remoteAddress) || '?', 60);
	const answer = (status, body) => {
		if (answered) return;
		answered = true;
		clearTimeout(bodyTimer);
		try {
			// One line per refusal: a POST from the headset that is refused
			// must leave a trace on the Mac.
			if (status >= 400 && refusalsLogged < REPORT_REFUSAL_LOG_MAX) {
				refusalsLogged++;
				console.log(
					`[device-report] refused ${status} "${logSafe(body.error)}" (${logSafe(req.method, 10)} from ${from()}, origin ${logSafe(req.headers.origin || 'none', 60)})` +
						(refusalsLogged === REPORT_REFUSAL_LOG_MAX ? ' - further refusals are not logged' : ''),
				);
			}
			res.statusCode = status;
			res.setHeader('Content-Type', 'application/json; charset=utf-8');
			res.setHeader('Cache-Control', 'no-store');
			res.end(JSON.stringify(body));
		} catch (_err) {
			try {
				req.destroy();
			} catch (_err2) {
				// nothing left to do
			}
		}
	};
	/** Refuses at once. A body still on its way is read and thrown away
	 *  (a sender that is cut off mid-upload never sees the answer), but
	 *  only REPORT_DRAIN_BYTES of it and for REPORT_DRAIN_MS: after that
	 *  the socket is destroyed. (`Connection: close` is NOT set: Node
	 *  would close the socket with the answer, before the body is in.) */
	const refuse = (status, error) => {
		answer(status, { ok: false, error });
		try {
			let drained = 0;
			const cut = setTimeout(() => req.destroy(), REPORT_DRAIN_MS);
			req.on('data', (chunk) => {
				drained += chunk.length;
				if (drained > REPORT_DRAIN_BYTES) req.destroy();
			});
			req.on('close', () => clearTimeout(cut));
			req.on('error', () => {});
			req.resume();
		} catch (_err) {
			// the request is already gone
		}
	};

	try {
		// Mounted on REPORT_ROUTE: req.url is what follows it.
		if (String(req.url).split('?')[0] !== '/') return refuse(404, 'not found');
		if (req.method !== 'POST') {
			res.setHeader('Allow', 'POST');
			return refuse(405, 'POST only');
		}
		const type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
		if (type !== 'application/json') return refuse(415, 'Content-Type must be application/json');
		// A page of another site cannot send application/json here without a CORS
		// preflight, which is never granted; refuse a foreign Origin all the same.
		// Scheme, host and port must all be this server's.
		const origin = req.headers.origin;
		if (origin) {
			let same = false;
			try {
				const own = new URL(`${req.socket.encrypted ? 'https' : 'http'}://${req.headers.host}`);
				same = new URL(origin).origin === own.origin;
			} catch (_err) {
				same = false;
			}
			if (!same) return refuse(403, 'same origin only');
		}
		if (Number(req.headers['content-length']) > REPORT_MAX_BYTES) {
			return refuse(413, `larger than ${REPORT_MAX_BYTES} bytes`);
		}

		const chunks = [];
		let size = 0;
		bodyTimer = setTimeout(() => {
			chunks.length = 0;
			refuse(408, `no complete body within ${REPORT_BODY_MS / 1000} s`);
		}, REPORT_BODY_MS);
		req.on('data', (chunk) => {
			if (answered) return;
			size += chunk.length;
			if (size > REPORT_MAX_BYTES) {
				chunks.length = 0;
				refuse(413, `larger than ${REPORT_MAX_BYTES} bytes`);
			} else {
				chunks.push(chunk);
			}
		});
		req.on('error', () => answer(400, { ok: false, error: 'request aborted' }));
		req.on('end', () => {
			if (answered) return;
			try {
				let payload;
				try {
					payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
				} catch (_err) {
					return answer(400, { ok: false, error: 'body is not JSON' });
				}
				if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
					return answer(400, { ok: false, error: 'body must be a JSON object' });
				}
				// Only a string of the fixed list: the value becomes part of the
				// file name, and anything else (an object with its own toString,
				// for one) is not converted, it is refused.
				const kind = typeof payload.kind === 'string' && REPORT_KINDS.indexOf(payload.kind) !== -1 ? payload.kind : null;
				if (kind === null) {
					return answer(400, { ok: false, error: `kind must be one of ${REPORT_KINDS.join(', ')}` });
				}
				const now = new Date();
				const stamp = now.toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
				fs.mkdirSync(REPORT_DIR, { recursive: true });
				const room = rotateEmulatorReports();
				for (const name of room.rotated) {
					console.log(`[device-report] rotated out ${name} (oldest emulator report; the folder holds ${REPORT_MAX_FILES} files at most)`);
				}
				if (room.count >= REPORT_MAX_FILES) {
					return answer(507, {
						ok: false,
						error: `${REPORT_MAX_FILES} files in .claude/state/device-reports and none is an emulator report: clear the folder on the Mac`,
					});
				}
				const stored = JSON.stringify(
					{
						server: {
							receivedAt: now.toISOString(),
							// The only fact about the sender: 127.0.0.1 / ::1 = a browser
							// on this Mac; a LAN address = another device, OR a browser on
							// this Mac that opened the LAN URL. Emulator or headset is the
							// report's own `emulator` field, which the sender writes.
							remoteAddress: req.socket.remoteAddress || null,
							host: req.headers.host || null,
							bytes: size,
						},
						report: payload,
					},
					null,
					'\t',
				);
				let file = '';
				for (let n = 1; n <= 50 && !file; n++) {
					const name = `${stamp}-${kind}${n > 1 ? `-${n}` : ''}.json`;
					try {
						fs.writeFileSync(path.join(REPORT_DIR, name), stored + '\n', { flag: 'wx' });
						file = name;
					} catch (err) {
						if (err.code !== 'EEXIST') throw err;
					}
				}
				if (!file) return answer(503, { ok: false, error: 'too many reports in one second' });
				console.log(`[device-report] ${file} (${size} bytes from ${from()})`);
				return answer(200, { ok: true, file });
			} catch (err) {
				return answer(500, { ok: false, error: `could not store the report: ${logSafe(err && err.message)}` });
			}
		});
	} catch (err) {
		answer(500, { ok: false, error: `report handler failed: ${logSafe(err && err.message)}` });
	}
}

module.exports = (env, argv) => {
	const production = argv.mode === 'production';
	// True only for a bundle built by the dev server (webpack-cli sets
	// env.WEBPACK_SERVE for `webpack serve`): the only server that has the
	// report route above. Everywhere else the page-side POST is compiled out.
	const serving = !!(env && env.WEBPACK_SERVE);
	return {
		mode: production ? 'production' : 'development',
		entry: {
			index: './src/index.js',
		},
		devServer: {
			static: {
				directory: path.join(__dirname, 'dist'),
			},
			host: '0.0.0.0',
			server: 'https',
			compress: true,
			port: 8081,
			// No live reload and no hot update: a file saved by an agent must
			// not end the VR session of someone testing on a headset. The
			// bundle is still rebuilt on every save; reload the page to get it.
			liveReload: false,
			hot: false,
			client: {
				overlay: { warnings: false, errors: true },
			},
			// Right after the dev server's own Host-header check and before
			// everything else, so nothing else answers the report route. If
			// that check is ever renamed or dropped (a webpack-dev-server
			// upgrade), the server must not start with an unguarded route.
			setupMiddlewares(middlewares) {
				const hostCheck = middlewares.findIndex((m) => m && m.name === 'host-header-check');
				if (hostCheck === -1) {
					throw new Error(
						'webpack.config.cjs: webpack-dev-server has no "host-header-check" middleware any more - ' +
							'the device-report route would be mounted without a Host check. Re-read ' +
							'node_modules/webpack-dev-server/lib/Server.js setupMiddlewares() and fix setupMiddlewares here.',
					);
				}
				middlewares.splice(hostCheck + 1, 0, {
					name: 'device-report',
					path: REPORT_ROUTE,
					middleware: deviceReportMiddleware,
				});
				return middlewares;
			},
		},
		output: {
			filename: '[name].bundle.js',
			chunkFilename: '[name].chunk.js',
			path: path.resolve(__dirname, 'dist'),
			clean: true,
		},
		plugins: [
			// __DEV__ is false in the production build, so dev-only branches
			// (IWER DevUI, stats panel) are removed from the released bundle.
			new webpack.DefinePlugin({
				__DEV__: JSON.stringify(!production),
				// Whether the report route exists for this bundle (see above).
				__DEVICE_REPORT__: JSON.stringify(serving),
			}),
			// The packed shell table (SHELL_TABLE_FILE above): every import of
			// shell-table.json gets the decoding module instead, as a data URI
			// (webpack's own `data:` scheme; no loader file). Read again on
			// each resolve, so a regenerated table is picked up by the next
			// build (the dev server's watcher does not see the JSON itself:
			// reload after another file changes, or restart the server).
			new webpack.NormalModuleReplacementPlugin(SHELL_TABLE_REQUEST, (resource) => {
				resource.request = `data:text/javascript;base64,${Buffer.from(packShellTableModule()).toString('base64')}`;
			}),
			new ESLintPlugin({
				extensions: ['js'],
				eslintPath: require.resolve('eslint'),
				overrideConfigFile: path.resolve(__dirname, './eslint.config.cjs'),
			}),
			new HtmlWebpackPlugin({
				template: './src/index.html',
			}),
			new CopyPlugin({
				patterns: [
					{ from: 'src/assets', to: 'assets', noErrorOnMissing: true },
					{
						// Only the profiles that are actually copied may be listed:
						// three.js takes the first listed profile a controller
						// reports, and a listed-but-missing folder would be a 404
						// instead of a fallback (e.g. meta-quest-touch-plus-v2
						// then falls back to meta-quest-touch-plus).
						from: path.join(XR_PROFILES, 'profilesList.json'),
						to: 'assets/xr-profiles/profilesList.json',
						transform(content) {
							const all = JSON.parse(content.toString());
							const kept = {};
							for (const id of XR_PROFILE_DIRS) {
								if (!all[id]) throw new Error(`XR profile ${id} is not in profilesList.json`);
								kept[id] = all[id];
							}
							return JSON.stringify(kept, null, '\t');
						},
					},
					...XR_PROFILE_DIRS.map((dir) => ({
						from: path.join(XR_PROFILES, dir),
						to: `assets/xr-profiles/${dir}`,
					})),
				],
			}),
		],
		// The emulator chunk (IWER) is loaded only on browsers without WebXR,
		// so its size does not count against the headset download.
		performance: {
			hints: production ? 'warning' : false,
			maxEntrypointSize: 1500000,
			maxAssetSize: 1500000,
		},
		// Chunks (docs/agent/PERF_BUDGET.md E.1): the entry `index`; BOOT
		// chunks `boot-*` (a scene's modules, imported by the lesson at boot
		// and awaited before the warm-up and the VR button: on the student
		// path, never fetched in a session); `emulator*` (no native WebXR)
		// and `dev*` (dev URL parameter) off the student path. No automatic
		// split: a module shared by a boot chunk and a dev chunk must not
		// become an unnamed third chunk on the student path (each async
		// chunk carries what the main chunk lacks; a module is still run
		// once, whichever chunk brings it first).
		// ONE exception (D-021 item 3, render plan U01 section 6, E.1 lever
		// (d)): a module that two or more BOOT chunks carry (today
		// `boot-scene1` and `boot-preview`; with Update 01 also `boot-room`
		// and `boot-scene2..5`) lives once, in the boot chunk
		// `boot-shared`. Only boot chunks take part (the `chunks` filter):
		// dev and emulator chunks keep their own copies and never pull a
		// module onto the student path. webpack fetches `boot-shared`
		// together with whichever boot chunk asks for it first (one
		// `import()` = both files, awaited before the warm-up like any boot
		// chunk); modules the main chunk already holds are never copied.
		optimization: {
			splitChunks: {
				chunks: (chunk) => BOOT_CHUNK.test(chunk.name || ''),
				minSize: 0,
				cacheGroups: {
					default: false,
					defaultVendors: false,
					bootShared: {
						name: 'boot-shared',
						chunks: (chunk) => BOOT_CHUNK.test(chunk.name || ''),
						minChunks: 2,
						minSize: 0,
						enforce: true,
						reuseExistingChunk: false,
					},
				},
			},
		},
		devtool: production ? false : 'source-map',
	};
};
