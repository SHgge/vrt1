// node analyse.cjs file.wav ... -> one JSON-ish line per file
const fs = require('fs');
const REF_DBFS = -33;
function read(f) {
	const b = fs.readFileSync(f);
	const rate = b.readUInt32LE(24);
	const n = (b.length - 44) / 4;
	const L = new Float64Array(n), R = new Float64Array(n);
	for (let i = 0; i < n; i++) { L[i] = b.readInt16LE(44 + 4 * i) / 32767; R[i] = b.readInt16LE(46 + 4 * i) / 32767; }
	return { rate, L, R, n };
}
function fft(re, im) {
	const n = re.length;
	for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
	for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len; for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k); const xr = re[i + k + len / 2] * c - im[i + k + len / 2] * s, xi = re[i + k + len / 2] * s + im[i + k + len / 2] * c; re[i + k + len / 2] = re[i + k] - xr; im[i + k + len / 2] = im[i + k] - xi; re[i + k] += xr; im[i + k] += xi; } }
}
const db = (p) => 10 * Math.log10(Math.max(p, 1e-20));
for (const f of process.argv.slice(2)) {
	const { rate, L, R, n } = read(f);
	let sq = 0, peak = 0;
	for (let i = 0; i < n; i++) { sq += 0.5 * (L[i] * L[i] + R[i] * R[i]); peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); }
	const rms = db(sq / n);
	// short-term 400 ms max
	const w = Math.floor(0.4 * rate), st = Math.floor(0.1 * rate); let stMax = -1e9;
	for (let i = 0; i + w <= n; i += st) { let s = 0; for (let j = i; j < i + w; j++) s += 0.5 * (L[j] * L[j] + R[j] * R[j]); stMax = Math.max(stMax, db(s / w)); }
	// 20 ms envelope
	const fr = Math.floor(0.02 * rate); const m = Math.floor(n / fr); const env = new Float64Array(m);
	for (let k = 0; k < m; k++) { let s = 0; for (let j = k * fr; j < (k + 1) * fr; j++) s += 0.5 * (L[j] * L[j] + R[j] * R[j]); env[k] = db(s / fr); }
	const sorted = [...env].sort((a, b) => a - b);
	const p10 = sorted[Math.floor(m * 0.1)], p90 = sorted[Math.floor(m * 0.9)];
	// beat lock: autocorrelation of the envelope (dB, mean removed) at 0.857 s vs 0.43 s
	const mean = env.reduce((a, b) => a + b, 0) / m; const e = env.map((x) => x - mean);
	const ac = (lag) => { let s = 0, s0 = 0; for (let k = 0; k + lag < m; k++) { s += e[k] * e[k + lag]; s0 += e[k] * e[k]; } return s / (s0 || 1); };
	const beatLag = Math.round(0.857 / 0.02);
	// spectrum, Welch 8192
	const N = 8192; const P = new Float64Array(N / 2); let frames = 0;
	for (let i = 0; i + N <= n; i += N / 2) {
		const re = new Float64Array(N), im = new Float64Array(N);
		for (let j = 0; j < N; j++) { const hw = 0.5 - 0.5 * Math.cos(2 * Math.PI * j / (N - 1)); re[j] = 0.5 * (L[i + j] + R[i + j]) * hw; }
		fft(re, im); for (let k = 0; k < N / 2; k++) P[k] += re[k] * re[k] + im[k] * im[k]; frames++;
	}
	const bands = [31.5, 63, 125, 250, 500, 1000, 2000, 4000, 8000]; const bp = {}; let tot = 0, hf = 0, cen = 0;
	for (let k = 1; k < N / 2; k++) { const hz = k * rate / N; tot += P[k]; cen += P[k] * hz; if (hz >= 1000) hf += P[k]; }
	for (const c of bands) { let s = 0; for (let k = 1; k < N / 2; k++) { const hz = k * rate / N; if (hz >= c / Math.SQRT2 && hz < c * Math.SQRT2) s += P[k]; } bp[c] = Math.round(db(s / tot) * 10) / 10; }
	// L/R correlation
	let lr = 0, ll = 0, rr = 0; for (let i = 0; i < n; i++) { lr += L[i] * R[i]; ll += L[i] * L[i]; rr += R[i] * R[i]; }
	const r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100;
	console.log(JSON.stringify({ file: f.split('/').slice(-2).join('/'), rmsRelRefDb: r1(rms - REF_DBFS), rmsDbfs: r1(rms), peakDbfs: r1(db(peak * peak)), shortTermMaxRelRefDb: r1(stMax - REF_DBFS), envP90minusP10Db: r1(p90 - p10), beatLockAc0857: r2(ac(beatLag)), centroidHz: Math.round(cen / tot), above1kHzDb: r1(db(hf / tot)), octaveBandsRelTotalDb: bp, lrCorr: r2(lr / Math.sqrt(ll * rr)) }));
}
