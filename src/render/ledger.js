/**
 * @file Texture and geometry byte ledger (owner: quest-render-engineer).
 *
 * docs/agent/PERF_BUDGET.md E.4: the GPU's own allocation cannot be read
 * from a page, so memory is counted from what the page created: textures
 * as width x height x bytes per texel (x 4/3 with mips, x 6 for a cube),
 * geometry as the byte length of every attribute, index and instance
 * buffer. Read by tools/perf.sh (through src/dev/scene-budget.js) and by
 * audits. NOT for per-frame use: it walks the scene and allocates.
 * Resident (`measureResident`: every scene, built at boot) is checked
 * against the E.4 ceilings; IN USE (`texturesByGlObject` for bound
 * textures, `measureGeometryInUse` for drawn geometry; D-016) against the
 * per-state rows of D.5.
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

/**
 * Adds the material's textures to `into` (a Set), and records in `users`
 * (a Map, optional) the first object and material that hold each one.
 */
function addTextures(material, into, users, object) {
	const add = (value) => {
		if (!value || !value.isTexture) return;
		into.add(value);
		if (users && !users.has(value))
			users.set(value, {
				object: (object && object.name) || '',
				material: material.name || material.type || '',
			});
	};
	for (const key in material) add(material[key]);
	if (material.uniforms)
		for (const name in material.uniforms) {
			const value = material.uniforms[name] && material.uniforms[name].value;
			if (Array.isArray(value)) for (const v of value) add(v);
			else add(value);
		}
}

/**
 * Who owns a texture, guessed from the names of the object and material
 * that hold it (AGENTS.md naming: `UI_*`, `Cockpit_*`, `Bio_*` / `Cell_*` /
 * `Artery_*`; controller models keep their glTF names). For the review
 * lists of tools/perf.sh only.
 */
export function textureOwner(texture, user) {
	const names = `${texture.name || ''} ${user ? `${user.object} ${user.material}` : ''}`;
	if (/\bUI_/.test(names)) return 'ui';
	if (/controller/i.test(names)) return 'controller-model';
	if (/\bCockpit_/.test(names)) return 'core';
	if (/\b(Bio_|Cell_|Tex_)/.test(names)) return 'bio';
	if (/\bArtery_|World[01]_|Scene[0-9]_/.test(names)) return 'scenes';
	if (/\bRender_/.test(names)) return 'render';
	return 'unnamed';
}

/**
 * The textures of the scene graph by their GL object, for the per-state
 * "in use" sums of src/dev/scene-budget.js (PERF_BUDGET D.3: textures in
 * use per state = textures bound by the state's draws). Allocates; call it
 * once, outside the frame loop.
 *
 * @returns {Map<WebGLTexture, { bytes: number, name: string, user: object,
 *   owner: string, size: number[]|null }>}
 */
export function texturesByGlObject(renderer, scene) {
	const textures = new Set();
	const users = new Map();
	scene.traverse((object) => {
		const material = object.material;
		if (Array.isArray(material))
			for (const m of material) addTextures(m, textures, users, object);
		else if (material) addTextures(material, textures, users, object);
	});
	const out = new Map();
	for (const texture of textures) {
		const gl = renderer.properties.get(texture).__webglTexture;
		if (!gl) continue;
		const image = Array.isArray(texture.image)
			? texture.image[0]
			: texture.image;
		const size = imageSize(image);
		const user = users.get(texture);
		out.set(gl, {
			bytes: textureBytes(texture),
			name: texture.name || '',
			user,
			owner: textureOwner(texture, user),
			size: size ? [size.w, size.h] : null,
		});
	}
	return out;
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

/** Attribute, morph and index bytes of one geometry (arrays counted once). */
function geometryBytes(geometry, seen) {
	let sum = 0;
	for (const name in geometry.attributes)
		sum += attributeBytes(geometry.attributes[name], seen);
	for (const name in geometry.morphAttributes)
		for (const a of geometry.morphAttributes[name])
			sum += attributeBytes(a, seen);
	sum += attributeBytes(geometry.index, seen);
	return sum;
}

/**
 * Geometry IN USE (PERF_BUDGET D.3 / D.5 row "Geometry in use", D-016): the
 * bytes of the geometries the window's draws used plus the instance
 * buffers of the drawn instanced meshes, each array counted once. The
 * caller records the draws (src/dev/scene-budget.js wraps
 * `renderer.renderBufferDirect`). Allocates; call once, after the window.
 *
 * @param {Map<THREE.BufferGeometry, THREE.Object3D>} drawn geometry -> the
 *   first object drawn with it
 * @returns {{ bytes: number, mib: number, count: number, instanced: number,
 *   list: { geometry: string, object: string, mib: number }[] }}
 */
export function measureGeometryInUse(drawn) {
	const seen = new Set();
	const list = [];
	let bytes = 0;
	let instanced = 0;
	const instancedSeen = new Set();
	for (const [geometry, object] of drawn) {
		let b = geometryBytes(geometry, seen);
		if (object && object.isInstancedMesh && !instancedSeen.has(object)) {
			instancedSeen.add(object);
			instanced++;
			b += attributeBytes(object.instanceMatrix, seen);
			b += attributeBytes(object.instanceColor, seen);
		}
		bytes += b;
		list.push({
			geometry: geometry.name || geometry.type || '',
			object: (object && object.name) || (object && object.type) || '',
			mib: Math.round((b / MIB) * 1000) / 1000,
		});
	}
	list.sort((a, b) => b.mib - a.mib);
	return {
		bytes,
		mib: Math.round((bytes / MIB) * 100) / 100,
		count: drawn.size,
		instanced,
		list: list.slice(0, 20),
	};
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
	const users = new Map();
	const geometries = new Set();
	const seenArrays = new Set();
	let residentGeometryBytes = 0;
	scene.traverse((object) => {
		const material = object.material;
		if (Array.isArray(material))
			for (const m of material) addTextures(m, textures, users, object);
		else if (material) addTextures(material, textures, users, object);
		if (object.isInstancedMesh) {
			residentGeometryBytes += attributeBytes(object.instanceMatrix, seenArrays);
			residentGeometryBytes += attributeBytes(object.instanceColor, seenArrays);
		}
		const geometry = object.geometry;
		if (!geometry || geometries.has(geometry)) return;
		geometries.add(geometry);
		residentGeometryBytes += geometryBytes(geometry, seenArrays);
	});
	if (scene.background && scene.background.isTexture)
		textures.add(scene.background);
	let textureTotal = 0;
	let largest = [0, 0];
	const list = [];
	const byOwner = {};
	for (const texture of textures) {
		const bytes = textureBytes(texture);
		textureTotal += bytes;
		const image = Array.isArray(texture.image)
			? texture.image[0]
			: texture.image;
		const size = imageSize(image);
		if (size && Math.max(size.w, size.h) > Math.max(largest[0], largest[1]))
			largest = [size.w, size.h];
		const user = users.get(texture);
		const owner = textureOwner(texture, user);
		byOwner[owner] = (byOwner[owner] || 0) + bytes;
		list.push({
			name: texture.name || '',
			user: user ? `${user.object || '?'} / ${user.material || '?'}` : '',
			owner,
			size: size ? [size.w, size.h] : null,
			mib: Math.round((bytes / MIB) * 100) / 100,
		});
	}
	list.sort((a, b) => b.mib - a.mib);
	for (const owner in byOwner)
		byOwner[owner] = Math.round((byOwner[owner] / MIB) * 100) / 100;
	return {
		textureBytes: textureTotal,
		textureMiB: Math.round((textureTotal / MIB) * 100) / 100,
		textureCount: textures.size,
		largestTexture: largest,
		textureMiBByOwner: byOwner,
		geometryBytes: residentGeometryBytes,
		geometryMiB: Math.round((residentGeometryBytes / MIB) * 100) / 100,
		geometryCount: geometries.size,
		textures: list.slice(0, 40),
	};
}
