/**
 * First module of the ROUTE V BUNDLE (webpack.config.cjs, PERF_BUDGET E.1.0
 * "LEDGER 2026-12-11 V4 SPLIT"; owner: quest-render-engineer). The page
 * loader in index.html gives `v/index.bundle.js` only to route V links whose
 * `dev` parameter is absent or `play`. Should the loader and the app ever
 * disagree (src/lesson/route.js u02FromLocation changed, a stale page), this
 * guard - which reads the app's own gate - loads the full bundle instead and
 * stops the route V bundle before any of its code runs. Never true on a link
 * the loader handles; nothing else here.
 */
import { u02FromLocation } from '../src/lesson/route.js';

const dev = new URLSearchParams(location.search).get('dev');
if (!u02FromLocation() || (dev !== null && dev !== 'play')) {
	const script = document.createElement('script');
	script.src = 'index.bundle.js';
	document.body.appendChild(script);
	throw new Error('route V bundle: this link is not a route V link - the full bundle is loaded instead');
}
