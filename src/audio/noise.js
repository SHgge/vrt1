/**
 * @file The one noise table of the lesson (owner: sound-designer).
 *
 * SOUND_LIST D.1 / PERF_BUDGET E.7 condition 3: 4 s of pink-weighted mono
 * noise, generated in code into a Float32Array (no file, no download),
 * copied once into the AudioBuffer when the graph is built and then
 * released. The table loops without a click: its last 60 ms are blended
 * into its first 60 ms.
 *
 * A small seeded generator is used instead of Math.random, so the noise
 * is the same on every page load.
 */
import { NOISE_RMS } from './mix.js';

export const NOISE_SECONDS = 4;
export const NOISE_RATE = 48000;
const BLEND_SECONDS = 0.06;

let table = null;

/** mulberry32: tiny seeded generator, returns [0, 1). */
function makeRandom(seed) {
	let a = seed >>> 0;
	return function next() {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/**
 * Fills the table (once). Cheap enough for page load: a few ms.
 * @returns {Float32Array}
 */
export function prepareNoise() {
	if (table) return table;
	const n = NOISE_SECONDS * NOISE_RATE;
	const blend = Math.round(BLEND_SECONDS * NOISE_RATE);
	const raw = new Float32Array(n + blend);
	const random = makeRandom(0x5eed1);
	// Paul Kellet's economy pink filter on white noise.
	let b0 = 0;
	let b1 = 0;
	let b2 = 0;
	for (let i = 0; i < raw.length; i++) {
		const w = random() * 2 - 1;
		b0 = 0.99765 * b0 + w * 0.099046;
		b1 = 0.963 * b1 + w * 0.2965164;
		b2 = 0.57 * b2 + w * 1.0526913;
		raw[i] = b0 + b1 + b2 + w * 0.1848;
	}
	// Seamless loop: the extra tail fades into the head (equal power).
	const out = new Float32Array(n);
	out.set(raw.subarray(0, n));
	for (let i = 0; i < blend; i++) {
		const x = i / blend;
		const head = Math.sin(x * Math.PI * 0.5);
		const tail = Math.cos(x * Math.PI * 0.5);
		out[i] = raw[i] * head + raw[n + i] * tail;
	}
	// Remove DC, normalise to NOISE_RMS, keep the peak below 0.98.
	let mean = 0;
	for (let i = 0; i < n; i++) mean += out[i];
	mean /= n;
	let sq = 0;
	for (let i = 0; i < n; i++) {
		out[i] -= mean;
		sq += out[i] * out[i];
	}
	const rms = Math.sqrt(sq / n) || 1;
	let scale = NOISE_RMS / rms;
	let peak = 0;
	for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(out[i]));
	if (peak * scale > 0.98) scale = 0.98 / peak;
	for (let i = 0; i < n; i++) out[i] *= scale;
	table = out;
	return table;
}

/** The table, or null once it has been copied and released. */
export function getNoiseTable() {
	return table;
}

/** Called after the copy into the AudioBuffer (D.6 memory line). */
export function releaseNoiseTable() {
	table = null;
}

/**
 * Copies the table into a new mono AudioBuffer of `ctx`.
 * The table is kept when `keep` is true (the dev scene builds several
 * offline graphs from it).
 */
export function createNoiseBuffer(ctx, keep = false) {
	const data = prepareNoise();
	const buffer = ctx.createBuffer(1, data.length, NOISE_RATE);
	buffer.copyToChannel(data, 0);
	if (!keep) releaseNoiseTable();
	return buffer;
}
