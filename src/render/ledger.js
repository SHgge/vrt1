/**
 * @file Texture and geometry byte ledger (owner: quest-render-engineer).
 *
 * docs/agent/PERF_BUDGET.md E.4: the GPU's own allocation cannot be read
 * from a page, so memory is counted from what the page created: textures
 * as width x height x bytes per texel (x 4/3 with mips, x 6 for a cube),
 * geometry as the byte length of every attribute, index and instance
 * buffer. Read by tools/perf.sh (through src/dev/scene-budget.js) and by
 * audits. NOT for per-frame use: it walks the scene and allocates.
 */

const MIB = 1048576;

const TYPE_BYTES = {
	1009: 1, // UnsignedByteType
	1010: 1, // ByteType
	1011: 2, // ShortType
	1012: 2, // UnsignedShortType
	1013: 4, // IntType
	1014: 4, // UnsignedIntType
	1015: 4, // FloatType
	1016: 2, // HalfFloatType
	1017: 2, // UnsignedShort4444Type
	1018: 2, // UnsignedShort5551Type
	1020: 4, // UnsignedInt248Type
	35902: 4, // UnsignedInt5999Type
};
const FORMAT_CHANNELS = {
	1021: 1, // AlphaFormat
	1022: 3, // RGBFormat
	1023: 4, // RGBAFormat
	1024: 1, // LuminanceFormat
	1025: 2, // LuminanceAlphaFormat
	1026: 1, // DepthFormat
	1027: 1, // DepthStencilFormat
	1028: 1, // RedFormat
	1029: 1, // RedIntegerFormat
	1030: 2, // RGFormat
	1031: 2, // RGIntegerFormat
	1033: 4, // RGBAIntegerFormat
};
const MIPMAP_FILTERS = new Set([1004, 1005, 1007, 1008]);

function imageSize(image) {
	if (!image) return null;
	const w = image.videoWidth || image.naturalWidth || image.width;
	const h = image.videoHeight || image.naturalHeight || image.height;
	if (!w || !h) return null;
	return { w, h, d: image.depth || 1 };
}

/** Bytes of one texture as uploaded (estimate; see file header). */
export function textureBytes(texture) {
	if (texture.isCompressedTexture) {
		let sum = 0;
		for (const level of texture.mipmaps || [])
			sum += level.data ? level.data.byteLength : 0;
		return sum;
	}
	const image = Array.isArray(texture.image) ? texture.image[0] : texture.image;
	const size = imageSize(image);
	if (!size) return 0;
	const faces = texture.isCubeTexture ? 6 : 1;
	const texel =
		(FORMAT_CHANNELS[texture.format] || 4) * (TYPE_BYTES[texture.type] || 1);
	const hasMips =
		(texture.mipmaps && texture.mipmaps.length > 1) ||
		(texture.generateMipmaps && MIPMAP_FILTERS.has(texture.minFilter));
	return Math.round(
		size.w * size.h * size.d * texel * faces * (hasMips ? 4 / 3 : 1),
	);
}

function addTextures(material, into) {
	for (const key in material) {
		const value = material[key];
		if (value && value.isTexture) into.add(value);
	}
	if (material.uniforms)
		for (const name in material.uniforms) {
			const value = material.uniforms[name] && material.uniforms[name].value;
			if (value && value.isTexture) into.add(value);
			else if (Array.isArray(value))
				for (const v of value) if (v && v.isTexture) into.add(v);
		}
}

function attributeBytes(attribute, seen) {
	if (!attribute) return 0;
	const array = attribute.isInterleavedBufferAttribute
		? attribute.data.array
		: attribute.array;
	if (!array || seen.has(array)) return 0;
	seen.add(array);
	return array.byteLength;
}

/**
 * Walks the scene (visible or not: resident is resident) and sums texture
 * and geometry bytes.
 *
 * @returns {{ textureBytes: number, textureMiB: number, textureCount: number,
 *   largestTexture: number[], geometryBytes: number, geometryMiB: number,
 *   geometryCount: number, textures: object[] }}
 */
export function measureResident(scene) {
	const textures = new Set();
	const geometries = new Set();
	const seenArrays = new Set();
	let geometryBytes = 0;
	scene.traverse((object) => {
		const material = object.material;
		if (Array.isArray(material))
			for (const m of material) addTextures(m, textures);
		else if (material) addTextures(material, textures);
		if (object.isInstancedMesh) {
			geometryBytes += attributeBytes(object.instanceMatrix, seenArrays);
			geometryBytes += attributeBytes(object.instanceColor, seenArrays);
		}
		const geometry = object.geometry;
		if (!geometry || geometries.has(geometry)) return;
		geometries.add(geometry);
		for (const name in geometry.attributes)
			geometryBytes += attributeBytes(geometry.attributes[name], seenArrays);
		for (const name in geometry.morphAttributes)
			for (const a of geometry.morphAttributes[name])
				geometryBytes += attributeBytes(a, seenArrays);
		geometryBytes += attributeBytes(geometry.index, seenArrays);
	});
	if (scene.background && scene.background.isTexture)
		textures.add(scene.background);
	let textureTotal = 0;
	let largest = [0, 0];
	const list = [];
	for (const texture of textures) {
		const bytes = textureBytes(texture);
		textureTotal += bytes;
		const image = Array.isArray(texture.image)
			? texture.image[0]
			: texture.image;
		const size = imageSize(image);
		if (size && Math.max(size.w, size.h) > Math.max(largest[0], largest[1]))
			largest = [size.w, size.h];
		list.push({
			name: texture.name || '',
			size: size ? [size.w, size.h] : null,
			mib: Math.round((bytes / MIB) * 100) / 100,
		});
	}
	list.sort((a, b) => b.mib - a.mib);
	return {
		textureBytes: textureTotal,
		textureMiB: Math.round((textureTotal / MIB) * 100) / 100,
		textureCount: textures.size,
		largestTexture: largest,
		geometryBytes,
		geometryMiB: Math.round((geometryBytes / MIB) * 100) / 100,
		geometryCount: geometries.size,
		textures: list.slice(0, 12),
	};
}
