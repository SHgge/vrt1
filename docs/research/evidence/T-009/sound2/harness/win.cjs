// node win.cjs file.wav a b [a b ...] -> RMS (dB rel REF -33 dBFS), max 100 ms, >1 kHz share per window
const fs = require('fs');
const REF = -33;
const [f, ...w] = process.argv.slice(2);
const b = fs.readFileSync(f);
const rate = b.readUInt32LE(24);
const n = (b.length - 44) / 4;
const x = new Float64Array(n);
for (let i = 0; i < n; i++) x[i] = 0.5 * (b.readInt16LE(44 + 4 * i) + b.readInt16LE(46 + 4 * i)) / 32767;
const db = (p) => 10 * Math.log10(Math.max(p, 1e-20));
for (let k = 0; k < w.length; k += 2) {
	const i0 = Math.floor(+w[k] * rate), i1 = Math.min(n, Math.floor(+w[k + 1] * rate));
	let s = 0; for (let i = i0; i < i1; i++) s += x[i] * x[i];
	const m = Math.floor(0.1 * rate); let mx = -1e9;
	for (let i = i0; i + m <= i1; i += m / 2) { let t = 0; for (let j = i; j < i + m; j++) t += x[j] * x[j]; mx = Math.max(mx, db(t / m)); }
	// crude high-pass share: first difference energy vs total (rough "brightness")
	console.log(`${f.split('/').pop()} [${w[k]}-${w[k + 1]}] rms ${(db(s / (i1 - i0)) - REF).toFixed(1)} max100ms ${(mx - REF).toFixed(1)}`);
}
