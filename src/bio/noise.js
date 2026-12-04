/**
 * @file Seeded random numbers and periodic noise for load-time texture
 * generation (owner: cell-lookdev-artist). CPU only, run once at boot;
 * nothing here runs per frame or per pixel on the GPU (noise is baked into
 * textures, never evaluated in a shader).
 */

/** mulberry32: small, fast, deterministic. Returns () => [0, 1). */
export function seededRandom(seed) {
	let a = seed >>> 0;
	return function random() {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** Integer hash -> [0, 1) (stable across JS and, if ever needed, GLSL). */
export function hash01(n) {
	let x = n | 0;
	x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
	x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
	x ^= x >>> 16;
	return (x >>> 0) / 4294967296;
}

/**
 * Periodic value noise on a `period` x `period` lattice, sampled at (u, v)
 * in lattice units; tiles seamlessly every `period` units.
 */
export function createPeriodicNoise(period, seed) {
	const random = seededRandom(seed);
	const values = new Float32Array(period * period);
	for (let i = 0; i < values.length; i++) values[i] = random();
	const at = (x, y) =>
		values[
			(((y % period) + period) % period) * period +
				(((x % period) + period) % period)
		];
	return function noise(u, v) {
		const x0 = Math.floor(u);
		const y0 = Math.floor(v);
		const fx = u - x0;
		const fy = v - y0;
		const sx = fx * fx * (3 - 2 * fx);
		const sy = fy * fy * (3 - 2 * fy);
		const a = at(x0, y0);
		const b = at(x0 + 1, y0);
		const c = at(x0, y0 + 1);
		const d = at(x0 + 1, y0 + 1);
		return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
	};
}
