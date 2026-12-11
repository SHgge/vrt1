/**
 * @file Canvas-textured panel for the VR UI (owner: lesson-designer).
 *
 * A Panel wraps a canvas texture on a plane. Buttons are drawn into the
 * canvas and kept as rectangles for the hit test: the interaction system
 * (src/core/interactions.js) raycasts the panel's mesh, reads the UV of
 * the hit and calls panel.hitTest(u, v).
 *
 * Rules this class carries (UI_RULES):
 *   - UI-39: the canvas is drawn and uploaded only when its CONTENT
 *     changes (`redraw(key, draw)` skips an unchanged key). Hover is NOT a
 *     redraw: it is an outline mesh in front of the button (UI-80), one per
 *     button, built when the button is drawn and only shown or hidden.
 *   - UI-38: mipmaps, trilinear filtering, anisotropy 4.
 *   - UI-32 / UI-33: the panel body is opaque, unlit, not tone-mapped, not
 *     fogged, and writes depth.
 *   - UI-36: text uses the bundled font (src/ui/font.js); callers await
 *     `fontReady` before the first draw.
 * Drawing uses LOGICAL canvas px with the same scale on both axes:
 * `pxPerMetre` = canvasW / width. When the texture's aspect differs from the
 * plane's (the control bar of UI-38: 1280 x 128 on 1.11 x 0.10 m) the
 * vertical axis is stretched by ctx.scale, so letters keep their shape.
 *
 * Owner: lesson-designer; carried over from VR BioLab and rebuilt in T-005.
 */
import * as THREE from 'three';
import { COLORS, PALETTES, PANEL_STYLE, SHELL_RADIUS, classFont, getPanelTheme, roundRectPath, withPalette } from './text.js';
import { fontCss } from './font.js';

/** Default canvas: a full reading panel (UI-38, 1024 x 512 on 0.96 x 0.48 m). */
const DEFAULT_CANVAS_W = 1024;
const DEFAULT_CANVAS_H = 512;
/** Outline width of a hovered target: 0.2 degree (UI-80: >= 0.15). */
const OUTLINE_DEG = 0.2;
/** The outline stands this far in front of the panel face (metres). */
const OUTLINE_LIFT = 0.002;

/** A rectangular frame (outer corners 0-3, inner 4-7, counter-clockwise,
 *  facing +z): eight vertices that `setFrame` rewrites in place. */
function frameGeometry() {
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(24), 3));
	g.setIndex([0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7]);
	return g;
}
/** Half sizes `hw`, `hh` of the outer edge, line width `t` (metres). */
function setFrame(g, hw, hh, t) {
	const pos = g.attributes.position;
	const ix = hw - t;
	const iy = hh - t;
	pos.setXYZ(0, -hw, -hh, 0);
	pos.setXYZ(1, hw, -hh, 0);
	pos.setXYZ(2, hw, hh, 0);
	pos.setXYZ(3, -hw, hh, 0);
	pos.setXYZ(4, -ix, -iy, 0);
	pos.setXYZ(5, ix, -iy, 0);
	pos.setXYZ(6, ix, iy, 0);
	pos.setXYZ(7, -ix, iy, 0);
	pos.needsUpdate = true;
	g.computeBoundingSphere();
}

/** Hint-2 outline (UI-86): thick (0.3 degree, UI-80) and pulsing at 0.5 Hz
 *  (UI-84: <= 1 Hz) by the opacity of ONE shared material: no redraw. */
const HINT_DEG = 0.3;
const hintMaterial = new THREE.MeshBasicMaterial({
	color: COLORS.cyan,
	toneMapped: false,
	fog: false,
	transparent: true,
	opacity: 1,
});
hintMaterial.name = 'UI_HintOutlineMaterial';

/** Pressed look of the light theme (UI_RULES V.6): a thick outline round
 *  the pressed button for 0.18 s, then the hover outline again. */
const PRESS_DEG = 0.4;
const PRESS_S = 0.18;
const pressedPanels = new Set();

/** Once per frame while a hint 2 is shown (no allocation). */
export function updatePanelHints(seconds) {
	hintMaterial.opacity = 0.55 + 0.45 * Math.cos(seconds * Math.PI);
	if (pressedPanels.size) {
		const t = performance.now() / 1000;
		for (const p of pressedPanels) {
			if (t < p._pressUntil) continue;
			pressedPanels.delete(p);
			p._pressUntil = 0;
			p._showOutline(p.hoveredButton);
		}
	}
}

/** The hint-2 outline colour of the theme in force (one shared material). */
export function applyHintTheme(theme) {
	hintMaterial.color.set((PALETTES[theme] || PALETTES.dark).cyan);
}

export class Panel {
	/**
	 * @param {{
	 *   width: number,           // world-space width in metres
	 *   height: number,          // world-space height in metres
	 *   canvasW?: number,        // texture width in texels (default 1024)
	 *   canvasH?: number,        // texture height in texels (default 512)
	 *   pixelScale?: number,     // texels per logical px (default 1)
	 *   distance?: number,       // reading distance from E (default 1.25)
	 *   mipmaps?: boolean,       // default true (UI-38)
	 *   opaque?: boolean,        // default true (UI-32)
	 * }} options
	 */
	constructor({
		width,
		height,
		canvasW = DEFAULT_CANVAS_W,
		canvasH = DEFAULT_CANVAS_H,
		pixelScale = 1,
		distance = SHELL_RADIUS,
		mipmaps = true,
		opaque = true,
	}) {
		this.width = width;
		this.height = height;
		this.distance = distance;
		/** Panel theme (src/ui/text.js setPanelTheme): 'dark' or 'light'. */
		this.theme = getPanelTheme();
		this._pressUntil = 0;
		/** Logical px per metre, the same on both axes. */
		this.pxPerMetre = canvasW / width;
		this.canvasW = canvasW;
		/** Logical height: equals canvasH unless the texels are not square. */
		this.canvasH = height * this.pxPerMetre;
		this.canvas = document.createElement('canvas');
		this.canvas.width = Math.round(canvasW * pixelScale);
		this.canvas.height = Math.round(canvasH * pixelScale);
		this.ctx = this.canvas.getContext('2d');
		this.ctx.scale(pixelScale, (pixelScale * canvasH) / this.canvasH);

		this.texture = new THREE.CanvasTexture(this.canvas);
		this.texture.colorSpace = THREE.SRGBColorSpace;
		this.texture.anisotropy = 4;
		this.texture.magFilter = THREE.LinearFilter;
		this.texture.minFilter = mipmaps
			? THREE.LinearMipmapLinearFilter
			: THREE.LinearFilter;
		this.texture.generateMipmaps = mipmaps;

		this.material = new THREE.MeshBasicMaterial({
			map: this.texture,
			transparent: !opaque,
			depthWrite: true,
			toneMapped: false,
			fog: false,
			side: THREE.FrontSide,
		});
		// Light theme: rounded corners and a card shorter than its quad are
		// cut by alpha TEST (still opaque, writes depth; UI-32).
		if (this.theme === 'light') this.material.alphaTest = 0.5;
		this.opaque = opaque;

		this._mesh = new THREE.Mesh(
			new THREE.PlaneGeometry(width, height),
			this.material,
		);
		this._mesh.renderOrder = 10;

		/** Buttons registered for hit-test. Reset by clear(). */
		this.buttons = [];
		/** Currently hovered button id (null = none). */
		this.hoveredButton = null;
		/** Suppresses hit-test during fade-out etc. */
		this.disabled = false;
		/** Optional callback on hover change (no redraw is needed for hover). */
		this.onHoverChange = null;
		/** Key of the content now on the canvas (see redraw). */
		this.contentKey = null;
		/** Canvas draws and texture uploads since creation (UI-39 audits). */
		this.drawCount = 0;
		/** Button id -> its rectangle (canvas px) for the hover outline. */
		this._outlines = new Map();
		/** Hint-2 outline mesh (built below) and the target it marks (UI-86). */
		this.hintedButton = null;
		this._outlineMaterial = new THREE.MeshBasicMaterial({
			color: (PALETTES[this.theme] || PALETTES.dark).cyan,
			toneMapped: false,
			fog: false,
		});
		this._outline = new THREE.Mesh(frameGeometry(), this._outlineMaterial);
		this._outline.name = `${this._mesh.name || 'UI_Panel'}_Hover`;
		this._outline.visible = false;
		this._outline.renderOrder = 11;
		// Not hit-testable: the interaction system raycasts the panel only.
		this._outline.raycast = () => {};
		this._mesh.add(this._outline);
		// The hint-2 frame too, built once (rewritten in place when shown).
		this._hint = new THREE.Mesh(frameGeometry(), hintMaterial);
		this._hint.name = `${this._mesh.name || 'UI_Panel'}_Hint`;
		this._hint.visible = false;
		this._hint.renderOrder = 12;
		this._hint.raycast = () => {};
		this._mesh.add(this._hint);
	}

	/** The underlying THREE.Mesh: add this to the scene. */
	get mesh() {
		return this._mesh;
	}

	/**
	 * Font of a text class on this panel (src/ui/text.js classFont).
	 * @param {string} cls BIG | TITLE | BODY | STRIP | SMALL
	 * @param {number} [weight]
	 */
	font(cls, weight) {
		return classFont(cls, this, weight);
	}

	/** Logical px of an angle at this panel's distance, at its centre. */
	degPx(deg) {
		return (
			2 * this.distance * Math.tan((deg * Math.PI) / 360) * this.pxPerMetre
		);
	}

	/**
	 * Redraws only when `key` differs from the content on the canvas
	 * (UI-39). `draw(panel)` paints the whole canvas; the upload follows.
	 * @returns {boolean} whether it drew
	 */
	redraw(key, draw) {
		if (key !== null && key === this.contentKey) return false;
		this.clear();
		withPalette(this.theme, () => draw(this));
		this.contentKey = key;
		this.update();
		return true;
	}

	/**
	 * Hint 2 of UI-86: a thick pulsing outline round one target (null
	 * removes it). Geometry, not a redraw (UI-39).
	 */
	setHinted(id) {
		this.hintedButton = id;
		const b = id ? this.buttons.find((t) => t.id === id) : null;
		if (!b) {
			if (this._hint) this._hint.visible = false;
			return;
		}
		const k = 1 / this.pxPerMetre;
		const t = 2 * this.distance * Math.tan((HINT_DEG * Math.PI) / 360);
		const gap = t * 0.6;
		const hw = (b.w * k) / 2 + gap + t;
		const hh = (b.h * k) / 2 + gap + t;
		// One frame per panel, built with it, rewritten in place (QA M-4).
		const o = this._hint;
		setFrame(o.geometry, hw, hh, t);
		o.name = `${this._mesh.name || 'UI_Panel'}_Hint_${id}`;
		o.position.set((b.x + b.w / 2) * k - this.width / 2, this.height / 2 - (b.y + b.h / 2) * k, OUTLINE_LIFT * 1.5);
		o.visible = true;
	}

	/** Wipe canvas + button list. Call before redrawing. */
	clear() {
		if (this._hint) this._hint.visible = false;
		this.hintedButton = null;
		this.buttons = [];
		this.ctx.clearRect(0, 0, this.canvasW, this.canvasH);
		this._outline.visible = false;
		this._outlines.clear();
	}

	/** Opaque body with an inset border (UI-32: alpha 1 under text). */
	drawBackground(color = COLORS.ink, borderColor = null) {
		const ctx = this.ctx;
		if (this.theme === 'light') {
			this.drawCard(this.canvasH, color);
			return;
		}
		ctx.fillStyle = color;
		ctx.fillRect(0, 0, this.canvasW, this.canvasH);
		if (borderColor) {
			ctx.strokeStyle = borderColor;
			ctx.lineWidth = 2;
			ctx.strokeRect(1, 1, this.canvasW - 2, this.canvasH - 2);
		}
	}

	/**
	 * Light theme card (UI_RULES V.6): rounded rectangle of height `h`
	 * (canvas px, from the top) in Panel Ink with a thin border; the rest of
	 * the canvas stays transparent (alpha-tested away).
	 */
	drawCard(h = this.canvasH, color = COLORS.ink) {
		const ctx = this.ctx;
		const bw = Math.max(1.5, this.degPx(PANEL_STYLE.borderDeg));
		const r = this.degPx(PANEL_STYLE.radiusDeg);
		roundRectPath(ctx, bw / 2, bw / 2, this.canvasW - bw, h - bw, r);
		ctx.fillStyle = color;
		ctx.fill();
		if (COLORS.border) {
			ctx.strokeStyle = COLORS.border;
			ctx.lineWidth = bw;
			ctx.stroke();
		}
	}

	/** Single line of text (bundled font unless `font` is given). */
	drawText(text, x, y, options = {}) {
		const {
			font = fontCss(28),
			color = COLORS.text,
			align = 'center',
			baseline = 'middle',
		} = options;
		const ctx = this.ctx;
		ctx.font = font;
		ctx.fillStyle = color;
		ctx.textAlign = align;
		ctx.textBaseline = baseline;
		ctx.fillText(text, x, y);
	}

	/**
	 * A target: raised body, cyan rim, centred label. Its hover look is an
	 * outline mesh (UI-80), not a redraw. Adds the rectangle to the hit test.
	 *
	 * @param {{ id: string, label: string, sublabel?: string,
	 *   x: number, y: number, w: number, h: number, font?: string,
	 *   onClick: (controller: object|null) => void, radius?: number }} def
	 *   `radius` (px): the corner radius of a target that is no button (a
	 *   picture card: QA M-2, a pill as tall as a card is an oval)
	 */
	drawButton({ id, label, sublabel, x, y, w, h, font, onClick, primary = false, radius = undefined }) {
		const ctx = this.ctx;
		const light = this.theme === 'light';
		// Light theme (V4 Lagoon, V4-DESIGN-SPEC 2.2): PILLS; PRIMARY = Lagoon
		// fill, SECONDARY = raised fill, both with the Accent Deep rim, ink word.
		roundRectPath(ctx, x, y, w, h, radius !== undefined ? radius : light ? h / 2 : Math.min(12, h / 6));
		ctx.fillStyle = light && primary ? COLORS.accent : COLORS.raised;
		ctx.fill();
		ctx.strokeStyle = COLORS.cyan;
		ctx.lineWidth = Math.max(2, this.degPx(PANEL_STYLE.rimDeg));
		ctx.stroke();

		ctx.fillStyle = light && primary ? COLORS.onAccent : COLORS.text;
		ctx.font = font || this.font('TITLE').css;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		if (sublabel) {
			ctx.fillText(label, x + w / 2, y + h / 2 - h * 0.15);
			ctx.font = this.font('BODY').css;
			ctx.fillStyle = COLORS.dim;
			ctx.fillText(sublabel, x + w / 2, y + h / 2 + h * 0.22);
		} else {
			ctx.fillText(label, x + w / 2, y + h / 2);
		}
		this.addTarget({ id, x, y, w, h, onClick });
	}

	/** Registers a hit rectangle (logical px) and prepares its hover outline. */
	addTarget({ id, x, y, w, h, onClick }) {
		this.buttons.push({ id, x, y, w, h, onClick });
		this._outlineFor(id, x, y, w, h);
		if (this.hoveredButton === id) this._showOutline(id);
	}

	/** Rectangle of a target in the panel's local metres (centre, size), for
	 *  geometry other owners put on a target (armed mark, pulse). */
	targetRectMetres(id) {
		const b = this.buttons.find((t) => t.id === id);
		if (!b) return null;
		const k = 1 / this.pxPerMetre;
		return {
			x: (b.x + b.w / 2) * k - this.width / 2,
			y: this.height / 2 - (b.y + b.h / 2) * k,
			w: b.w * k,
			h: b.h * k,
		};
	}

	/** The hover outline's rectangle of button `id` (canvas px). ONE
	 *  outline mesh per panel (one button is hovered at a time), created
	 *  with the panel and rewritten in place when shown: no geometry is
	 *  ever created or disposed after construction (QA M-4 / xr fix round:
	 *  geometry counts constant across a room transition). */
	_outlineFor(id, x, y, w, h) {
		this._outlines.set(id, { x, y, w, h });
	}

	_showOutline(id) {
		const o = this._outline;
		const r = id ? this._outlines.get(id) : null;
		if (!r) {
			o.visible = false;
			return;
		}
		const k = 1 / this.pxPerMetre;
		const deg = this._pressUntil > 0 ? PRESS_DEG : OUTLINE_DEG;
		const t = 2 * this.distance * Math.tan((deg * Math.PI) / 360);
		setFrame(o.geometry, (r.w * k) / 2 + t, (r.h * k) / 2 + t, t);
		o.position.set((r.x + r.w / 2) * k - this.width / 2, this.height / 2 - (r.y + r.h / 2) * k, OUTLINE_LIFT);
		o.name = `${this._mesh.name || 'UI_Panel'}_Hover_${id}`;
		o.visible = true;
	}

	/**
	 * Find the button under a UV coordinate (0..1). V grows upward in
	 * three.js and downward on the canvas, so V is flipped here.
	 * @returns {{ id, x, y, w, h, onClick } | null}
	 */
	hitTest(u, v) {
		if (this.disabled) return null;
		const cx = u * this.canvasW;
		const cy = (1 - v) * this.canvasH;
		return (
			this.buttons.find(
				(b) => cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h,
			) || null
		);
	}

	/** Update the hovered button id: shows its outline (no canvas upload). */
	setHover(id) {
		if (this.hoveredButton === id) return;
		this.hoveredButton = id;
		const known = id !== null && this.buttons.some((b) => b.id === id);
		this._showOutline(known ? id : null);
		if (this.onHoverChange) this.onHoverChange(id);
	}

	/**
	 * Pressed look (light theme; UI_RULES V.6): a thick outline round the
	 * button for 0.18 s (geometry, no redraw), then the hover outline.
	 */
	pressFlash(id) {
		if (this.theme !== 'light' || !this._outlines.has(id)) return;
		this._pressUntil = performance.now() / 1000 + PRESS_S;
		pressedPanels.add(this);
		this._showOutline(id);
	}

	/** 0..1 material alpha for fades; the body is opaque again at 1. */
	setOpacity(opacity) {
		const a = Math.max(0, Math.min(1, opacity));
		this.material.opacity = a;
		const transparent = !this.opaque || a < 1;
		if (this.material.transparent !== transparent) {
			this.material.transparent = transparent;
			this.material.needsUpdate = true;
		}
	}

	/** Push the canvas pixels onto the GPU texture (once per content change). */
	update() {
		this.drawCount++;
		this.texture.needsUpdate = true;
	}

	dispose() {
		this.disabled = true;
		this.buttons = [];
		this.onHoverChange = null;
		if (this._mesh.parent) this._mesh.parent.remove(this._mesh);
		this._outline.geometry.dispose();
		if (this._hint) this._hint.geometry.dispose();
		this._outlines.clear();
		this._outlineMaterial.dispose();
		this._mesh.geometry.dispose();
		this.material.dispose();
		this.texture.dispose();
	}
}
