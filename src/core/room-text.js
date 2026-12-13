/**
 * @file Text in the model room without a new program and without a
 * per-frame upload (owner: xr-interaction-engineer; T-007 fix round, bio
 * M-1 / M-2, QA M-3).
 *
 * The room's readouts (the gauges' digits, the legend plate) are WORLD
 * objects: they belong to an exhibit, take the world fade and the calm
 * glass with the room (UI-122, UI-18, UI-19 (d)) and so must be FOGGED.
 * Their canvases are drawn ONCE (at boot, and once more when the bundled
 * font has settled, UI-36) into an ATLAS; what a readout shows is chosen by
 * rewriting a few vertex positions and UVs (no canvas redraw, no texture
 * upload, UI-39; "a number that changes more than once a second comes from
 * a glyph atlas").
 *
 * PROGRAM KEY: `ATLAS_MATERIAL_PARAMS` = stock basic + map + fog, BACK-
 * sided, opaque. That is the key of `Bio_ShellBackdrop` (src/bio/shell.js)
 * and of the lens housing (src/bio/lens.js, `Lens_InteriorMaterial`), both
 * resident: the room adds no program. The quads are therefore wound
 * CLOCKWISE as seen from E (`atlasQuads`), so the side E sees is the back
 * face that a BackSide material draws; the texture reads the right way
 * round. Tone mapping is identity x exposure 1 (src/render/renderer.js), so
 * the colours are the drawn ones (UI-32: text 240/255 at most).
 *
 * Canvas density (UI-38): `ATLAS_PX_PER_DEG` = 32 texels per degree at the
 * readout's distance, inside 1.2-2.5 x e_h (18.2-38); mipmaps, trilinear,
 * anisotropy 4.
 */
import * as THREE from 'three';

/** Same key as Bio_ShellBackdrop / Lens_InteriorMaterial (see the file comment). */
export const ATLAS_MATERIAL_PARAMS = Object.freeze({ fog: true, side: THREE.BackSide });

/** UI-38: canvas texels per degree at the readout's own distance. */
export const ATLAS_PX_PER_DEG = 32;

/** ART_BIBLE C.3 / src/ui/text.js COLORS (UI-32: text <= 240/255, panel not pure black). */
export const ROOM_TEXT_COLORS = Object.freeze({ ink: '#141a21', text: '#f0ede4', dim: '#b9c1c9' });

/** A canvas + its texture (sRGB, mipmaps, trilinear, anisotropy 4). Set-up only. */
export function createAtlas(widthPx, heightPx, name) {
	const canvas = document.createElement('canvas');
	canvas.width = widthPx;
	canvas.height = heightPx;
	const ctx = canvas.getContext('2d');
	const texture = new THREE.CanvasTexture(canvas);
	texture.name = name;
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.minFilter = THREE.LinearMipmapLinearFilter;
	texture.magFilter = THREE.LinearFilter;
	texture.anisotropy = 4;
	texture.generateMipmaps = true;
	return { canvas, ctx, texture };
}

/** The readout material on the shared key. */
export function atlasMaterial(texture, name) {
	const m = new THREE.MeshBasicMaterial({ map: texture, color: 0xffffff, ...ATLAS_MATERIAL_PARAMS });
	m.name = name;
	return m;
}

/**
 * A geometry of `n` quads in the local XY plane, wound clockwise as seen
 * from +Z (E). Every quad starts collapsed; `setQuad` writes one (set-up or
 * on a value change; never allocates).
 */
export function atlasQuads(n) {
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 12), 3));
	g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 8), 2));
	const index = [];
	for (let i = 0; i < n; i++) {
		const a = i * 4;
		// Vertices: 0 bottom-left, 1 bottom-right, 2 top-right, 3 top-left.
		// Clockwise from +Z: 0-2-1 and 0-3-2.
		index.push(a, a + 2, a + 1, a, a + 3, a + 2);
	}
	g.setIndex(index);
	g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1);
	return g;
}

/**
 * Writes quad `i` of an `atlasQuads` geometry: local rectangle x0..x1,
 * y0..y1 (metres, z), atlas rectangle u0..u1, v0..v1 (0..1, v up). A
 * collapsed quad (x0 === x1) draws nothing. Sets `needsUpdate`.
 */
export function setQuad(g, i, x0, y0, x1, y1, u0, v0, u1, v1, z = 0) {
	const p = g.attributes.position.array;
	const t = g.attributes.uv.array;
	const o = i * 12;
	p[o] = x0;
	p[o + 1] = y0;
	p[o + 2] = z;
	p[o + 3] = x1;
	p[o + 4] = y0;
	p[o + 5] = z;
	p[o + 6] = x1;
	p[o + 7] = y1;
	p[o + 8] = z;
	p[o + 9] = x0;
	p[o + 10] = y1;
	p[o + 11] = z;
	const q = i * 8;
	t[q] = u0;
	t[q + 1] = v0;
	t[q + 2] = u1;
	t[q + 3] = v0;
	t[q + 4] = u1;
	t[q + 5] = v1;
	t[q + 6] = u0;
	t[q + 7] = v1;
	g.attributes.position.needsUpdate = true;
	g.attributes.uv.needsUpdate = true;
}

/** Collapses quad `i` (draws nothing). */
export function clearQuad(g, i) {
	setQuad(g, i, 0, 0, 0, 0, 0, 0, 0, 0);
}

/**
 * A flat rectangle (local XY, centred on (cx, cy)) as a plain geometry for
 * a mark material (plate bodies, bars). Its four positions may be
 * rewritten with `setRect` (a bar's level; never allocates).
 */
export function rectGeometry(w, h, cx = 0, cy = 0) {
	const g = new THREE.PlaneGeometry(w, h);
	g.translate(cx, cy, 0);
	return g;
}

/** Rewrites a `rectGeometry` (PlaneGeometry 1 x 1 segments) to x0..x1, y0..y1. */
export function setRect(g, x0, y0, x1, y1) {
	const p = g.attributes.position.array;
	// PlaneGeometry vertex order: top-left, top-right, bottom-left, bottom-right.
	p[0] = x0;
	p[1] = y1;
	p[3] = x1;
	p[4] = y1;
	p[6] = x0;
	p[7] = y0;
	p[9] = x1;
	p[10] = y0;
	g.attributes.position.needsUpdate = true;
}
