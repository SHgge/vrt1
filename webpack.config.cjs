const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const ESLintPlugin = require('eslint-webpack-plugin');
const CopyPlugin = require('copy-webpack-plugin');
// webpack's own minimizer and parser (its dependencies, MIT), resolved from
// webpack so that package.json does not list them twice.
const TerserPlugin = require(require.resolve('terser-webpack-plugin', { paths: [require.resolve('webpack')] }));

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

// Controller base-colour maps (PERF_BUDGET E.1 lever L-10, D-037 item 3,
// T-008): the touch-plus GLBs carry one 2048 x 2048 palette PNG each
// (74,379 + 70,314 B), which src/render/warmup.js shrank to 512 x 512 on
// the headset before the first upload (CONTROLLER_TEXTURE_MAX). The copy
// now writes them at 512 x 512 itself: a 4 x 4 box average of the decoded
// texels in the stored (sRGB-encoded) values, as the browser's canvas
// shrink did (alpha-weighted, so a transparent texel never bleeds its
// colour), then PNG with a per-row adaptive filter and zlib level 9. The
// load-time shrink stays as a guard and is now a no-op for these maps.
// Measured 2026-12-08: 74,379 -> 10,966 B and 70,314 -> 10,413 B; 2 decodes
// of 2048^2 fewer at boot; the GPU texture is the same 512^2 (1.33 MiB
// with mips each). Colour: the published files declare sRGB (iCCP
// "sRGB IEC61966-2.1" plus gAMA / cHRM); the output says so with one
// `sRGB` chunk. Anything it cannot reproduce exactly (16-bit, interlaced,
// grey, an ICC profile that is not sRGB, a side that is not the target
// times a power of two) fails the build.
const CONTROLLER_PNG_MAX = 512;
const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const CRC_TABLE = new Int32Array(256).map((_, n) => {
	let c = n;
	for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
	return c;
});
function crc32(bytes) {
	let c = -1;
	for (const b of bytes) c = CRC_TABLE[(c ^ b) & 255] ^ (c >>> 8);
	return (c ^ -1) >>> 0;
}
const paeth = (a, b, c) => {
	const p = a + b - c;
	const pa = Math.abs(p - a);
	const pb = Math.abs(p - b);
	const pc = Math.abs(p - c);
	return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
};
/** Filter predictor of PNG filter type f (0-4). */
const predict = (f, a, b, c) => (f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : f === 4 ? paeth(a, b, c) : 0);

/** 8-bit truecolour / palette / RGBA PNG -> { width, height, rgba }. */
function decodePng(png, what) {
	const fail = (why) => {
		throw new Error(`webpack.config.cjs decodePng (${what}): ${why}`);
	};
	if (!png.subarray(0, 8).equals(PNG_SIGNATURE)) fail('not a PNG');
	const chunks = {};
	const idat = [];
	for (let o = 8; o < png.length; ) {
		const length = png.readUInt32BE(o);
		const type = png.toString('ascii', o + 4, o + 8);
		const data = png.subarray(o + 8, o + 8 + length);
		if (crc32(png.subarray(o + 4, o + 8 + length)) !== png.readUInt32BE(o + 8 + length)) fail(`CRC of ${type}`);
		if (type === 'IDAT') idat.push(data);
		else chunks[type] = data;
		o += 12 + length;
	}
	const ihdr = chunks.IHDR;
	if (!ihdr) fail('no IHDR');
	const width = ihdr.readUInt32BE(0);
	const height = ihdr.readUInt32BE(4);
	const [depth, colourType, , , interlace] = ihdr.subarray(8, 13);
	const bpp = { 2: 3, 3: 1, 6: 4 }[colourType];
	if (depth !== 8 || interlace !== 0 || !bpp) fail(`depth ${depth}, colour type ${colourType}, interlace ${interlace}: only 8-bit RGB, palette or RGBA, not interlaced`);
	if (chunks.iCCP) {
		const name = chunks.iCCP.toString('latin1', 0, chunks.iCCP.indexOf(0));
		if (!/^sRGB\b/.test(name)) fail(`ICC profile "${name}" is not sRGB`);
	} else if (!chunks.sRGB && chunks.gAMA && chunks.gAMA.readUInt32BE(0) !== 45455) fail('gamma is not sRGB');
	if (colourType === 3 && !chunks.PLTE) fail('palette image without PLTE');
	const stride = width * bpp;
	const raw = zlib.inflateSync(Buffer.concat(idat));
	if (raw.length !== height * (stride + 1)) fail('image data length');
	const rgba = Buffer.alloc(width * height * 4);
	let prev = Buffer.alloc(stride);
	let cur = Buffer.alloc(stride);
	const plte = chunks.PLTE;
	const trns = chunks.tRNS;
	for (let y = 0; y < height; y++) {
		const at = y * (stride + 1);
		const filter = raw[at];
		if (filter > 4) fail(`filter ${filter}`);
		for (let i = 0; i < stride; i++) {
			const a = i >= bpp ? cur[i - bpp] : 0;
			const c = i >= bpp ? prev[i - bpp] : 0;
			cur[i] = (raw[at + 1 + i] + predict(filter, a, prev[i], c)) & 255;
		}
		for (let x = 0; x < width; x++) {
			const q = (y * width + x) * 4;
			if (colourType === 3) {
				const k = cur[x];
				if (k * 3 + 2 >= plte.length) fail(`palette index ${k}`);
				rgba[q] = plte[k * 3];
				rgba[q + 1] = plte[k * 3 + 1];
				rgba[q + 2] = plte[k * 3 + 2];
				rgba[q + 3] = trns && k < trns.length ? trns[k] : 255;
			} else {
				rgba[q] = cur[x * bpp];
				rgba[q + 1] = cur[x * bpp + 1];
				rgba[q + 2] = cur[x * bpp + 2];
				rgba[q + 3] = colourType === 6 ? cur[x * bpp + 3] : 255;
			}
		}
		[prev, cur] = [cur, prev];
	}
	return { width, height, rgba };
}

/** Box average by an integer factor (alpha-weighted colour). */
function shrinkRgba(image, factor) {
	const width = image.width / factor;
	const height = image.height / factor;
	const out = Buffer.alloc(width * height * 4);
	const n = factor * factor;
	for (let y = 0; y < height; y++)
		for (let x = 0; x < width; x++) {
			let r = 0;
			let g = 0;
			let b = 0;
			let a = 0;
			let pr = 0;
			let pg = 0;
			let pb = 0;
			for (let j = 0; j < factor; j++)
				for (let i = 0; i < factor; i++) {
					const q = ((y * factor + j) * image.width + x * factor + i) * 4;
					const w = image.rgba[q + 3];
					r += image.rgba[q];
					g += image.rgba[q + 1];
					b += image.rgba[q + 2];
					pr += image.rgba[q] * w;
					pg += image.rgba[q + 1] * w;
					pb += image.rgba[q + 2] * w;
					a += w;
				}
			const o = (y * width + x) * 4;
			out[o] = Math.round(a ? pr / a : r / n);
			out[o + 1] = Math.round(a ? pg / a : g / n);
			out[o + 2] = Math.round(a ? pb / a : b / n);
			out[o + 3] = Math.round(a / n);
		}
	return { width, height, rgba: out };
}

/** RGBA -> PNG (RGB when every texel is opaque), sRGB chunk, adaptive filter. */
function encodePng(image) {
	let opaque = true;
	for (let i = 3; i < image.rgba.length; i += 4) if (image.rgba[i] !== 255) opaque = false;
	const bpp = opaque ? 3 : 4;
	const stride = image.width * bpp;
	const rows = [];
	let prev = Buffer.alloc(stride);
	for (let y = 0; y < image.height; y++) {
		const cur = Buffer.alloc(stride);
		for (let x = 0; x < image.width; x++)
			for (let k = 0; k < bpp; k++) cur[x * bpp + k] = image.rgba[(y * image.width + x) * 4 + k];
		let best = null;
		let bestCost = Infinity;
		for (let f = 0; f < 5; f++) {
			const row = Buffer.alloc(stride + 1);
			row[0] = f;
			let cost = 0;
			for (let i = 0; i < stride; i++) {
				const v = (cur[i] - predict(f, i >= bpp ? cur[i - bpp] : 0, prev[i], i >= bpp ? prev[i - bpp] : 0)) & 255;
				row[i + 1] = v;
				cost += v < 128 ? v : 256 - v;
			}
			if (cost < bestCost) {
				bestCost = cost;
				best = row;
			}
		}
		rows.push(best);
		prev = cur;
	}
	const chunk = (type, data) => {
		const head = Buffer.alloc(8);
		head.writeUInt32BE(data.length, 0);
		head.write(type, 4, 'ascii');
		const tail = Buffer.alloc(4);
		tail.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])), 0);
		return Buffer.concat([head, data, tail]);
	};
	const ihdr = Buffer.alloc(13);
	ihdr.writeUInt32BE(image.width, 0);
	ihdr.writeUInt32BE(image.height, 4);
	ihdr[8] = 8;
	ihdr[9] = opaque ? 2 : 6;
	return Buffer.concat([
		PNG_SIGNATURE,
		chunk('IHDR', ihdr),
		chunk('sRGB', Buffer.from([0])),
		chunk('IDAT', zlib.deflateSync(Buffer.concat(rows), { level: 9, memLevel: 9 })),
		chunk('IEND', Buffer.alloc(0)),
	]);
}

/** A PNG no larger than `max` on its longer side (power-of-two factor), or the input as it is. */
function shrinkPng(png, max, what) {
	const image = decodePng(png, what);
	const side = Math.max(image.width, image.height);
	if (side <= max) return png;
	const factor = side / max;
	if (!Number.isInteger(factor) || factor & (factor - 1) || image.width % factor || image.height % factor)
		throw new Error(`webpack.config.cjs shrinkPng (${what}): ${image.width} x ${image.height} is not ${max} times a power of two`);
	return encodePng(shrinkRgba(image, factor));
}

// Controller models (PERF_BUDGET E.1, D-033 item 5): the two
// `meta-quest-touch-plus` GLBs ship their vertices as 32-bit floats
// (position, normal, UV: 32 B per vertex, about 133 kB of each 216 kB
// file). The copy packs them with KHR_mesh_quantization, which three's
// GLTFLoader reads natively (no decoder, no JS added; the E-002 heart uses
// the same path): positions int16 (one centre and one UNIFORM scale per
// mesh, folded into that mesh's own node, so the normals stay valid),
// normals int8, UVs uint16 (all normalized). Measured on both files
// (2026-12-05): largest world error 1.42 um, normal 0.38 degree, UV 7.6e-6
// (0.016 texel of the 2048 map); indices, the material and every node
// the motion controller animates (`*_value`,
// `*_min`, `*_max`: none carries a mesh) are byte-identical; node names
// unchanged. 217,984 + 213,868 -> 165,184 + 161,104 B (-105,564 B).
// Since T-008 (L-10 above, `pngMax`) the base-colour PNG is written at
// 512 x 512 in the same pass; before that it was byte-identical.
// The program key does not change (attribute types are not in it). Any
// file it cannot pack exactly (extensions, a matrix node, a shared mesh,
// strided or sparse data, UVs outside 0..1) fails the build.
function quantizeGlb(input, { pngMax = 0, what = 'GLB' } = {}) {
	const buf = Buffer.from(input);
	const fail = (why) => {
		throw new Error(`webpack.config.cjs quantizeGlb: ${why}`);
	};
	if (buf.readUInt32LE(0) !== 0x46546c67 || buf.readUInt32LE(4) !== 2) fail('not a glTF 2 GLB');
	const jsonLength = buf.readUInt32LE(12);
	if (buf.readUInt32LE(16) !== 0x4e4f534a) fail('first chunk is not JSON');
	const gltf = JSON.parse(buf.toString('utf8', 20, 20 + jsonLength));
	const binAt = 20 + jsonLength;
	if (buf.readUInt32LE(binAt + 4) !== 0x004e4942) fail('second chunk is not BIN');
	const bin = buf.subarray(binAt + 8, binAt + 8 + buf.readUInt32LE(binAt));
	if ((gltf.extensionsUsed || []).length) fail('the file already uses extensions');
	if ((gltf.buffers || []).length !== 1 || gltf.animations || gltf.skins) fail('one buffer, no animation, no skin expected');
	const viewBytes = (bv) => bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength);
	const floats = (index, size) => {
		const a = gltf.accessors[index];
		const bv = gltf.bufferViews[a.bufferView];
		if (a.componentType !== 5126 || a.sparse || bv.byteStride) fail(`accessor ${index} is not a tight float array`);
		const raw = viewBytes(bv).subarray(a.byteOffset || 0, (a.byteOffset || 0) + a.count * size * 4);
		const out = new Float32Array(a.count * size);
		for (let i = 0; i < out.length; i++) out[i] = raw.readFloatLE(i * 4);
		return out;
	};
	// Old views keep their index until the renumbering at the end; packed data gets new views.
	const views = gltf.bufferViews.map((bv) => ({ json: { ...bv }, data: viewBytes(bv) }));
	// Embedded PNG maps written at pngMax (L-10 above); the view's length follows the data below.
	if (pngMax)
		for (const image of gltf.images || []) {
			if (image.bufferView === undefined || image.mimeType !== 'image/png') fail(`image ${image.name} is not an embedded PNG`);
			const view = views[image.bufferView];
			if (gltf.accessors.some((a) => a.bufferView === image.bufferView)) fail(`image ${image.name} shares its buffer view`);
			view.data = shrinkPng(view.data, pngMax, `${what} ${image.name}`);
		}
	const addView = (data, byteStride) => {
		views.push({ json: { buffer: 0, byteLength: data.length, ...(byteStride ? { byteStride } : {}), target: 34962 }, data });
		return views.length - 1;
	};
	const pack = (index, componentType, data, byteStride, extra = {}) => {
		const a = gltf.accessors[index];
		delete a.min;
		delete a.max;
		Object.assign(a, { bufferView: addView(data, byteStride), byteOffset: 0, componentType, normalized: true }, extra);
	};
	const meshNode = new Map();
	for (const node of gltf.nodes) {
		if (node.mesh === undefined) continue;
		if (meshNode.has(node.mesh)) fail(`mesh ${node.mesh} is used by two nodes`);
		if (node.matrix) fail(`node ${node.name} has a matrix`);
		meshNode.set(node.mesh, node);
	}
	gltf.meshes.forEach((mesh, m) => {
		const node = meshNode.get(m);
		if (!node) fail(`mesh ${m} has no node`);
		const positions = mesh.primitives.map((p) => floats(p.attributes.POSITION, 3));
		const lo = [Infinity, Infinity, Infinity];
		const hi = [-Infinity, -Infinity, -Infinity];
		for (const f of positions)
			for (let i = 0; i < f.length; i++) {
				lo[i % 3] = Math.min(lo[i % 3], f[i]);
				hi[i % 3] = Math.max(hi[i % 3], f[i]);
			}
		const c = [0, 1, 2].map((k) => (lo[k] + hi[k]) / 2);
		const s = Math.max(...[0, 1, 2].map((k) => (hi[k] - lo[k]) / 2)) || 1;
		mesh.primitives.forEach((p, pi) => {
			if (p.targets) fail('morph targets');
			for (const [key, index] of Object.entries(p.attributes))
				if (!['POSITION', 'NORMAL', 'TEXCOORD_0'].includes(key)) fail(`attribute ${key} (index ${index}) is not handled`);
			const f = positions[pi];
			const n = f.length / 3;
			const pos = Buffer.alloc(n * 8);
			const qlo = [32767, 32767, 32767];
			const qhi = [-32767, -32767, -32767];
			for (let i = 0; i < n; i++)
				for (let k = 0; k < 3; k++) {
					const q = Math.round(((f[i * 3 + k] - c[k]) / s) * 32767);
					pos.writeInt16LE(q, i * 8 + k * 2);
					qlo[k] = Math.min(qlo[k], q);
					qhi[k] = Math.max(qhi[k], q);
				}
			pack(p.attributes.POSITION, 5122, pos, 8, { min: qlo, max: qhi });
			if (p.attributes.NORMAL !== undefined) {
				const nf = floats(p.attributes.NORMAL, 3);
				const nor = Buffer.alloc(n * 4);
				for (let i = 0; i < n; i++) {
					const l = Math.hypot(nf[i * 3], nf[i * 3 + 1], nf[i * 3 + 2]) || 1;
					for (let k = 0; k < 3; k++) nor.writeInt8(Math.round((nf[i * 3 + k] / l) * 127), i * 4 + k);
				}
				pack(p.attributes.NORMAL, 5120, nor, 4);
			}
			if (p.attributes.TEXCOORD_0 !== undefined) {
				const uf = floats(p.attributes.TEXCOORD_0, 2);
				const uv = Buffer.alloc(uf.length * 2);
				for (let i = 0; i < uf.length; i++) {
					if (!(uf[i] >= 0 && uf[i] <= 1)) fail(`UV ${uf[i]} outside 0..1`);
					uv.writeUInt16LE(Math.round(uf[i] * 65535), i * 2);
				}
				pack(p.attributes.TEXCOORD_0, 5123, uv, 0);
			}
		});
		// x -> t + R(S(c + s q)) = (t + R(S c)) + R((S s) q): the centre moves into the translation.
		const S = node.scale || [1, 1, 1];
		const t = node.translation || [0, 0, 0];
		const [qx, qy, qz, qw] = node.rotation || [0, 0, 0, 1];
		const v = [S[0] * c[0], S[1] * c[1], S[2] * c[2]];
		const tx = 2 * (qy * v[2] - qz * v[1]);
		const ty = 2 * (qz * v[0] - qx * v[2]);
		const tz = 2 * (qx * v[1] - qy * v[0]);
		node.translation = [
			t[0] + v[0] + qw * tx + (qy * tz - qz * ty),
			t[1] + v[1] + qw * ty + (qz * tx - qx * tz),
			t[2] + v[2] + qw * tz + (qx * ty - qy * tx),
		];
		node.scale = [S[0] * s, S[1] * s, S[2] * s];
	});
	// Keep only the views something still reads (the float ones drop out), renumbered, 4-byte aligned.
	const used = new Set(
		[...gltf.accessors.map((a) => a.bufferView), ...(gltf.images || []).map((im) => im.bufferView)].filter((i) => i !== undefined),
	);
	const renumber = new Map();
	const kept = [];
	views.forEach((v, i) => {
		if (!used.has(i)) return;
		renumber.set(i, kept.length);
		kept.push(v);
	});
	for (const a of gltf.accessors) if (a.bufferView !== undefined) a.bufferView = renumber.get(a.bufferView);
	for (const im of gltf.images || []) if (im.bufferView !== undefined) im.bufferView = renumber.get(im.bufferView);
	const parts = [];
	let offset = 0;
	for (const v of kept) {
		const pad = (4 - (offset % 4)) % 4;
		if (pad) parts.push(Buffer.alloc(pad));
		offset += pad;
		v.json.byteOffset = offset;
		v.json.byteLength = v.data.length;
		parts.push(v.data);
		offset += v.data.length;
	}
	if (offset % 4) parts.push(Buffer.alloc(4 - (offset % 4)));
	const binOut = Buffer.concat(parts);
	gltf.bufferViews = kept.map((v) => v.json);
	gltf.buffers = [{ byteLength: binOut.length }];
	gltf.extensionsUsed = ['KHR_mesh_quantization'];
	gltf.extensionsRequired = ['KHR_mesh_quantization'];
	let json = Buffer.from(JSON.stringify(gltf), 'utf8');
	json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)]);
	const head = Buffer.alloc(12);
	head.writeUInt32LE(0x46546c67, 0);
	head.writeUInt32LE(2, 4);
	head.writeUInt32LE(12 + 8 + json.length + 8 + binOut.length, 8);
	const chunk = (length, type) => {
		const h = Buffer.alloc(8);
		h.writeUInt32LE(length, 0);
		h.writeUInt32LE(type, 4);
		return h;
	};
	return Buffer.concat([head, chunk(json.length, 0x4e4f534a), json, chunk(binOut.length, 0x004e4942), binOut]);
}

// Files under src/assets that the PRODUCTION build never copies (PERF_BUDGET
// E.1 "one heart set ships"): experiment assets that only src/dev scenes
// load. Everything else in src/assets is on the headset path and counted.
// heart-u01.glb (390,448 B): E-001, superseded; D-032 removes it from the
// repository (that deletion is the art owner's, with the owner's OK); until
// then it stays in the dev build for ?dev=u01-heart-ab only. When E-003
// adds a heart set beside E-002's, the set the student build does NOT load
// goes on this list in the same commit (or is deleted), or the headset
// path counts two hearts.
const DEV_ONLY_ASSETS = ['models/heart-e002.glb', 'models/heart-e002-a.webp', 'models/heart-e002-n.webp', 'models/heart-e003s.glb', 'models/heart-e003s-a.webp', 'models/heart-e003s-n.webp'];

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

// THE ROUTE V BUNDLE (PERF_BUDGET E.1.0 "LEDGER 2026-12-11 V4 SPLIT",
// quest-render-engineer). webpack emits each shared module ONCE, with the
// union of the exports that ANY chunk uses: what the Scenes 2-5 preview, the
// Update 01 room and the dev scenes (src/dev/scene-*.js, 30 chunks) import
// from a module stays in that module on the route V path too (story pages,
// time dials, cutaway, audits' helpers, ...), although a route V visit never
// runs it. Measured on 2026-12-11 (HEAD 6ddd1ad): about 27 kB gzip of the
// route V student JS is such code. So the PRODUCTION build makes a second,
// lean copy of the app for route V links only, in `v/`:
// - the same sources, the same loaders, plugins and chunk split, built after
//   the full bundle (`dependencies`), names under `v/`;
// - the preview and room boot chunks' modules (the `boot-preview` and
//   `boot-room` imports of src/scenes/lesson-app.js, read from that file)
//   are a stub that throws: route V never imports them (lesson-app.js:
//   `preview && !u02`), and the page loader below never gives this bundle to
//   a link that would;
// - the dev boot (fps / xrinfo read-outs, audits, shots, the sweep) stays;
//   of the dev scenes only `scene-play.js` (the play-through driver) is built.
// The page loader (an inline script in index.html in place of the script
// tag) picks `v/index.bundle.js` when the link is a route V link
// (`preview=1` and `u02=1`, exactly src/lesson/route.js u02FromLocation)
// whose `dev` parameter is absent or `play`; EVERY other link gets the full
// bundle, byte for byte the build of before. Development builds (dev server,
// check.sh, shots, audits on 8081/8082) build only the full bundle, as before.
// `--env nolean` builds the full bundle alone (comparison builds).
const ROUTE_V_DIR = 'v';
const LESSON_APP_FILE = path.join(__dirname, 'src/scenes/lesson-app.js');
/**
 * The modules that lesson-app.js names ONLY in its boot-preview / boot-room
 * `import()` calls (a request that appears anywhere else in the file, e.g. a
 * static import, is never stubbed). A changed import form only makes the
 * route V bundle larger (nothing stubbed), never wrong.
 */
function routeVStubRequests() {
	const text = fs.readFileSync(LESSON_APP_FILE, 'utf8');
	const out = new Set();
	const form = /import\(\s*\/\*\s*webpackChunkName:\s*["']boot-(?:preview|room)[^"']*["']\s*\*\/\s*(['"])([^'"]+)\1\s*\)/g;
	const counts = new Map();
	for (const m of text.matchAll(form)) counts.set(m[2], (counts.get(m[2]) || 0) + 1);
	for (const [request, n] of counts) if (text.split(request).length - 1 === n) out.add(request);
	return out;
}
/** First module of the route V bundle: a link that is not a route V link gets the full bundle. */
const ROUTE_V_GUARD = path.join(__dirname, 'tools/route-v-guard.js');
const ROUTE_V_STUB = `data:text/javascript;base64,${Buffer.from("throw new Error('route V bundle: this module is not in it (webpack.config.cjs THE ROUTE V BUNDLE)');\n").toString('base64')}`;
/** The page loader (written short by hand; plain ES5 syntax, URLSearchParams as src/lesson/route.js uses). */
// D-065: a visit with no query string at all is the class link: it is rewritten in place to the full hands lesson
// BEFORE any app script reads location.search (route.js, the hands flag, the quiz preset all see the same link).
const CLASS_PRESET = '?preview=1&u02=1&hands=1';
const ROUTE_V_LOADER =
	`(function(){if(!location.search&&history.replaceState)history.replaceState(null,'',location.pathname+'${CLASS_PRESET}'+location.hash);` +
	"var q=new URLSearchParams(location.search),d=q.get('dev'),s=document.createElement('script');" +
	`s.src=(q.get('preview')==='1'&&q.get('u02')==='1'&&(d===null||d==='play')?'${ROUTE_V_DIR}/':'')+'index.bundle.js';` +
	's.async=false;document.body.appendChild(s);})();';

/** Replaces the entry's script tag of index.html by ROUTE_V_LOADER (full production build only). */
class RouteVLoaderPlugin {
	apply(compiler) {
		compiler.hooks.compilation.tap('RouteVLoaderPlugin', (compilation) => {
			HtmlWebpackPlugin.getHooks(compilation).alterAssetTagGroups.tap('RouteVLoaderPlugin', (data) => {
				const isEntry = (t) => t.tagName === 'script' && /(^|\/)index\.bundle\.js$/.test(String(t.attributes && t.attributes.src));
				const before = data.headTags.length + data.bodyTags.length;
				data.headTags = data.headTags.filter((t) => !isEntry(t));
				data.bodyTags = data.bodyTags.filter((t) => !isEntry(t));
				if (data.headTags.length + data.bodyTags.length !== before - 1)
					throw new Error('webpack.config.cjs RouteVLoaderPlugin: expected exactly one index.bundle.js script tag');
				data.bodyTags.push({ tagName: 'script', voidTag: false, attributes: {}, innerHTML: ROUTE_V_LOADER, meta: { plugin: 'RouteVLoaderPlugin' } });
				return data;
			});
		});
	}
}

/** The route V copy of a production config (see THE ROUTE V BUNDLE). */
function routeVConfig(full) {
	const stubbed = routeVStubRequests();
	return {
		...full,
		name: 'route-v',
		dependencies: [full.name],
		devServer: undefined,
		entry: { index: [ROUTE_V_GUARD, ...[].concat(full.entry.index)] },
		output: {
			...full.output,
			// Its own chunk-loading global: never mixed with the full bundle's.
			uniqueName: 'vr_artery_lab_route_v',
			filename: `${ROUTE_V_DIR}/[name].bundle.js`,
			chunkFilename: `${ROUTE_V_DIR}/[name].chunk.js`,
			// Same names as the full build's (identical bytes: the fonts), so a
			// route V visit fetches the very files a full visit does.
			assetModuleFilename: '[hash][ext][query]',
			// Only `v/` is this build's: the full build's files stay.
			clean: { keep: (asset) => !asset.startsWith(`${ROUTE_V_DIR}/`) },
		},
		plugins: [
			...full.plugins.filter((p) => !(p instanceof ESLintPlugin || p instanceof HtmlWebpackPlugin || p instanceof CopyPlugin || p instanceof RouteVLoaderPlugin)),
			new webpack.NormalModuleReplacementPlugin(/^\.\.?\//, (resource) => {
				const issuer = (resource.contextInfo && resource.contextInfo.issuer) || '';
				if (issuer === LESSON_APP_FILE && stubbed.has(resource.request)) resource.request = ROUTE_V_STUB;
			}),
			// Dev scenes: the play-through driver only (src/dev/boot.js loadDevScene).
			new webpack.ContextReplacementPlugin(/[\\/]src[\\/]dev$/, /^\.\/scene-play\.js$/),
		],
	};
}

module.exports = (env, argv) => {
	const full = fullConfig(env, argv);
	const lean = full.mode === 'production' && !(env && env.nolean);
	return lean ? [full, routeVConfig(full)] : full;
};

function fullConfig(env, argv) {
	const production = argv.mode === 'production';
	// True only for a bundle built by the dev server (webpack-cli sets
	// env.WEBPACK_SERVE for `webpack serve`): the only server that has the
	// report route above. Everywhere else the page-side POST is compiled out.
	const serving = !!(env && env.WEBPACK_SERVE);
	const lean = production && !(env && env.nolean);
	return {
		name: 'full',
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
		// GLSL source strings lose indentation, blank lines and `//` comments
		// in the PRODUCTION build only (PERF_BUDGET E.1.0 ledger 2026-12-11:
		// route V gzip bytes). Whitespace and comments only, never a token or
		// a line break between two code lines; rules and proof in
		// tools/glsl-minify-loader.cjs. Project sources: `/* glsl */`
		// templates only. three.js: the ShaderChunk strings only.
		module: {
			rules: production
				? [
						{
							test: /\.js$/,
							include: path.resolve(__dirname, 'src'),
							loader: path.resolve(__dirname, 'tools/glsl-minify-loader.cjs'),
						},
						{
							test: /[\\/]node_modules[\\/]three[\\/]build[\\/]three\.module\.js$/,
							loader: path.resolve(__dirname, 'tools/glsl-minify-loader.cjs'),
							options: { three: true },
						},
						// The route V plan's `completes:` prose (read by no code; PERF_BUDGET
						// E.1.0 ledger 2026-12-13). Rules and proof in tools/plan-docs-loader.cjs.
						{
							test: path.resolve(__dirname, 'src/lesson/plan-u02.js'),
							loader: path.resolve(__dirname, 'tools/plan-docs-loader.cjs'),
						},
					]
				: [],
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
			// Production: the page loader picks the full or the route V bundle.
			...(lean ? [new RouteVLoaderPlugin()] : []),
			new CopyPlugin({
				patterns: [
					{
						from: 'src/assets',
						to: 'assets',
						noErrorOnMissing: true,
						globOptions: { ignore: production ? DEV_ONLY_ASSETS.map((f) => `**/src/assets/${f}`) : [] },
					},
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
						// The headset's own models are packed (quantizeGlb above), in
						// dev and production alike so shots and audits see what ships;
						// generic-trigger stays as published (off the headset path).
						// (`cache`: the PNG work, about 0.3 s, runs once per content, not on every rebuild.)
						...(dir === 'meta-quest-touch-plus'
							? {
									transform: {
										transformer: (content, from) =>
											/\.glb$/.test(from) ? quantizeGlb(content, { pngMax: CONTROLLER_PNG_MAX, what: path.basename(from) }) : content,
										cache: { keys: { pngMax: CONTROLLER_PNG_MAX, packer: 'quantizeGlb-png-1' } },
									},
								}
							: {}),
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
			// webpack's own default minimizer with one more compress pass (its
			// default is 2): same terser transforms run to a fixed point, about
			// 0.35 kB gzip off route V (PERF_BUDGET E.1.0 ledger 2026-12-11).
			// terser-webpack-plugin is webpack's own dependency (MIT).
			minimizer: [new TerserPlugin({ terserOptions: { compress: { passes: 3 } } })],
			// PRODUCTION: the shortest ids and export names (webpack's `size`
			// mode in place of `deterministic`): the most used module ids, chunk
			// ids and export names get the fewest characters. Internal names only
			// (every chunk file keeps its webpackChunkName; a module whose
			// namespace object is read whole keeps its names, webpack's own
			// rule); ids may differ from build to build (Pages caching only).
			// About 2.6 kB gzip off route V (PERF_BUDGET E.1.0 ledger 2026-12-13).
			...(production ? { mangleExports: 'size', moduleIds: 'size', chunkIds: 'size' } : {}),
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
}
