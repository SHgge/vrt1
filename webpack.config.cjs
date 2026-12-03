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

module.exports = (env, argv) => {
	const production = argv.mode === 'production';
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
			new webpack.DefinePlugin({ __DEV__: JSON.stringify(!production) }),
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
