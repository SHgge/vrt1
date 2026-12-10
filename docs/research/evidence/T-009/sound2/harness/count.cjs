// node count.cjs <wavDir> <manifest.json> -> bursts: loudest 100 ms in [w-0.05, w+0.5] vs the loudest in [w-1.0, w-0.1]
const fs = require('fs');
const path = require('path');
const [dir, manf] = process.argv.slice(2);
const man = JSON.parse(fs.readFileSync(manf, 'utf8'));
const db = (p) => 10 * Math.log10(Math.max(p, 1e-20));
function max100(x, rate, a, b) {
	const m = Math.floor(0.1 * rate); let mx = -1e9;
	for (let i = Math.max(0, Math.floor(a * rate)); i + m <= Math.min(x.length, Math.floor(b * rate)); i += m / 4) { let t = 0; for (let j = i; j < i + m; j++) t += x[j] * x[j]; mx = Math.max(mx, db(t / m)); }
	return mx + 33;
}
const out = {};
for (const [name, w] of Object.entries(man)) {
	const f = path.join(dir, name + '.wav');
	if (!fs.existsSync(f)) { out[name] = null; continue; }
	const b = fs.readFileSync(f); const rate = b.readUInt32LE(24); const n = (b.length - 44) / 4;
	const x = new Float64Array(n); for (let i = 0; i < n; i++) x[i] = 0.5 * (b.readInt16LE(44 + 4 * i) + b.readInt16LE(46 + 4 * i)) / 32767;
	const before = max100(x, rate, w - 1.0, w - 0.1), after = max100(x, rate, w - 0.05, w + 0.5);
	out[name] = { w, before: Math.round(before * 10) / 10, after: Math.round(after * 10) / 10, burst: after - before > 6 };
}
const groups = {};
for (const [k, v] of Object.entries(out)) { const g = k[0]; groups[g] = groups[g] || { n: 0, bursts: 0, missing: 0, worst: -99, list: [] }; if (!v) { groups[g].missing++; continue; } groups[g].n++; if (v.burst) { groups[g].bursts++; groups[g].list.push(`${k}@${v.w}:+${(v.after - v.before).toFixed(1)}`); } groups[g].worst = Math.max(groups[g].worst, v.after); }
console.log(JSON.stringify(groups));
fs.writeFileSync(path.join(dir, 'bursts.json'), JSON.stringify(out, null, 1));
