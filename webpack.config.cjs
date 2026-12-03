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

// Dev-server report channel (task T-003): the page's dev chunk POSTs a JSON
// read-out taken on the headset (`?xrinfo=1`, `?fps=1`; src/dev/xr-info.js)
// and it is written to .claude/state/device-reports/<UTC time>-<kind>.json
// (git-ignored), where `bash tools/device-report.sh` prints it. The server
// listens on the LAN, so the handler is strict: POST only, JSON only, same
// origin only, 256 KiB at most, a fixed folder, a file name made here (never
// from the request) and no overwriting. Reports are never deleted here; the
// folder is capped instead.
const REPORT_ROUTE = '/__device-report';
const REPORT_DIR = path.join(__dirname, '.claude/state/device-reports');
const REPORT_MAX_BYTES = 256 * 1024;
const REPORT_MAX_FILES = 500;

function deviceReportMiddleware(req, res) {
	let answered = false;
	const answer = (status, body) => {
		if (answered) return;
		answered = true;
		res.statusCode = status;
		res.setHeader('Content-Type', 'application/json; charset=utf-8');
		res.setHeader('Cache-Control', 'no-store');
		res.end(JSON.stringify(body));
	};
	const refuse = (status, error) => {
		req.resume(); // drain whatever body is still coming
		answer(status, { ok: false, error });
	};

	// Mounted on REPORT_ROUTE: req.url is what follows it.
	if (req.url.split('?')[0] !== '/') return refuse(404, 'not found');
	if (req.method !== 'POST') {
		res.setHeader('Allow', 'POST');
		return refuse(405, 'POST only');
	}
	const type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
	if (type !== 'application/json') return refuse(415, 'Content-Type must be application/json');
	// A page of another site cannot send application/json here without a CORS
	// preflight, which is never granted; refuse a foreign Origin all the same.
	const origin = req.headers.origin;
	if (origin) {
		let host = null;
		try {
			host = new URL(origin).host;
		} catch (_err) {
			host = null;
		}
		if (host !== req.headers.host) return refuse(403, 'same origin only');
	}
	if (Number(req.headers['content-length']) > REPORT_MAX_BYTES) {
		return refuse(413, `larger than ${REPORT_MAX_BYTES} bytes`);
	}

	const chunks = [];
	let size = 0;
	req.on('data', (chunk) => {
		size += chunk.length;
		if (size > REPORT_MAX_BYTES) {
			chunks.length = 0;
			answer(413, { ok: false, error: `larger than ${REPORT_MAX_BYTES} bytes` });
			if (size > 8 * REPORT_MAX_BYTES) req.destroy();
		} else if (!answered) {
			chunks.push(chunk);
		}
	});
	req.on('error', () => answer(400, { ok: false, error: 'request aborted' }));
	req.on('end', () => {
		if (answered) return;
		let payload;
		try {
			payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
		} catch (_err) {
			return answer(400, { ok: false, error: 'body is not JSON' });
		}
		if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
			return answer(400, { ok: false, error: 'body must be a JSON object' });
		}
		const kind = String(payload.kind || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16) || 'unknown';
		const now = new Date();
		const stamp = now.toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
		try {
			fs.mkdirSync(REPORT_DIR, { recursive: true });
			if (fs.readdirSync(REPORT_DIR).length >= REPORT_MAX_FILES) {
				return answer(507, { ok: false, error: `${REPORT_MAX_FILES} reports already in .claude/state/device-reports` });
			}
			const stored = JSON.stringify(
				{
					server: {
						receivedAt: now.toISOString(),
						// 127.0.0.1 / ::1 = a browser on this Mac; a LAN address = the headset.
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
			console.log(`[device-report] ${file} (${size} bytes from ${req.socket.remoteAddress})`);
			return answer(200, { ok: true, file });
		} catch (err) {
			return answer(500, { ok: false, error: `could not write the report: ${err.message}` });
		}
	});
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
			// everything else, so nothing else answers the report route.
			setupMiddlewares(middlewares) {
				const hostCheck = middlewares.findIndex((m) => m.name === 'host-header-check');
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
		devtool: production ? false : 'source-map',
	};
};
