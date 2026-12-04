/**
 * @file Drawn pictures of Scenes 2-5 for cards and figure pages (owner:
 * lesson-designer; look to be reviewed by cell-lookdev-artist, science by
 * biomedical-content-expert; T-006 step 1b). Every picture is a pure canvas
 * drawing, no image file and no word except the callouts and legend words
 * the caller passes in from SCRIPT (UI-31: BODY size on a plain patch).
 * Each returns { key, draw(ctx, rect, panel) } for the layouts of
 * src/ui/layouts.js (figure page) and src/ui/read-layouts.js (cards).
 *
 * Colours: ART_BIBLE C.1 (scene colours, map tints, diagram colours) and
 * C.3 (UI Cyan, Panel Text). Colour is never the only cue (UI-33): every
 * state also differs by shape or pattern (hatching, stipple, outline).
 *
 * Scale: a picture that the caller gives `pxPerMm` / `pxPerUm` is drawn to
 * that scale so that its FOOT (UI-31, src/scenes/strip-values.js
 * figureFoot) is the truth; card pictures are drawn to fit their card and
 * carry no scale (as the S0-05 objects).
 *
 * The plaque states come from the sim (S1 F.2) through the caller; the
 * table PLAQUE_STATES_S1 below is S1 F.2 as designed, used by the dev page
 * preview and as the fallback until src/sim exports the same values
 * (TODO(sim): `plaqueStateAt(mark)` - Wave 3B wiring replaces the table).
 */
import { COLORS } from './text.js';

/* Line widths (UI-80; QA m-3): every stroke of a picture is at least 0.15
 * degree wide and every dash and gap at least 0.5 degree, at the angular
 * scale of the surface it is drawn on (`panel.degPx`: a reading panel, or
 * the read-out slot's face, src/scenes/picture-slot.js). Each draw sets the
 * floors first; the pictures draw synchronously, so module state holds. */
const LINE_MIN_DEG = 0.15;
const DASH_MIN_DEG = 0.5;
let lineFloor = 0;
let dashFloor = 0;
function floors(panel) {
	lineFloor = panel ? panel.degPx(LINE_MIN_DEG) : 0;
	dashFloor = panel ? panel.degPx(DASH_MIN_DEG) : 0;
}
/** A stroke width, never under the 0.15-degree floor. */
function lineW(w) {
	return Math.max(lineFloor, w);
}
/** A dash pattern [dash, gap], each never under the 0.5-degree floor. */
function dashes(dash, gap) {
	return [Math.max(dashFloor, dash), Math.max(dashFloor, gap)];
}

/** ART_BIBLE C.1. */
const C = Object.freeze({
	wallMilk: '#EDE6DA',
	wallShade: '#A99C8E',
	bloodHaze: '#831914',
	bloodScarlet: '#A8201A',
	rbcThin: '#F0D8C5',
	rbcThick: '#D4805A',
	platelet: '#BDB9B0',
	leuko: '#DAD9D2',
	lipid: '#E0AE38',
	foam: '#E9CC78',
	core: '#D0AD52',
	cap: '#E4DAC6',
	crystal: '#E8ECEA',
	calcium: '#F3EFE4',
	thrombusPale: '#C6C1B6',
	thrombusDark: '#64140F',
	fibrin: '#EEE8DC',
	ldl: '#F4CB4E',
	media: '#C98C86',
	elastic: '#3A2E2E',
	adventitia: '#D6CBB6',
	muscleRose: '#B4564C',
	muscleDusk: '#6E5560',
	muscleDead: '#4A4650',
	scar: '#B8B3AB',
	steel: '#9AA3AC',
});

/** Layer thicknesses of the healthy wall on the map, mm (FACTS F-032 for
 *  the three layers, F-156 for the 0.75 mm wall; the split is authored). */
const WALL_MM = Object.freeze({ intima: 0.08, media: 0.3, adventitia: 0.37 });
/** Healthy lumen radius, mm (FACTS F-156: 3.0 mm channel). */
export const LUMEN_R0_MM = 1.5;

/**
 * S1 F.2 as designed (dial marks 15, 25, 35, 45, 52 years): radius of the
 * inner elastic sheet `ri`, lumen radius `rl` (area ratio 1, 1, 1, 1, 0.5),
 * core share of the plaque, cap thickness in um (one thickness from the
 * moment it exists: never drawn thinning, FM-08), foam cells drawn.
 */
export const PLAQUE_STATES_S1 = Object.freeze([
	{ age: 15, ri: 1.6, rl: 1.5, core: 0, capUm: 0, foam: 0, dots: true },
	{ age: 25, ri: 1.68, rl: 1.5, core: 0, capUm: 0, foam: 8, dots: true },
	{ age: 35, ri: 1.79, rl: 1.5, core: 0.1, capUm: 0, foam: 16, dots: false },
	{ age: 45, ri: 1.94, rl: 1.5, core: 0.2, capUm: 55, foam: 24, dots: false, grains: 3 },
	{ age: 52, ri: 1.94, rl: 1.06, core: 0.3, capUm: 55, foam: 30, dots: false, grains: 6 },
]);

/** S2-07 "another path" at his age today: the direction is real, the size
 *  an illustration (FACTS F-097 label, S2-07.fig.1); its cap is drawn
 *  thicker but no thickness is printed (science review FM-12). */
export const OTHER_PATH_STATE = Object.freeze({ age: 52, ri: 1.72, rl: 1.5, core: 0.2, capUm: 160, foam: 10, dots: false });

function centreOf(rect) {
	return { cx: rect.x + rect.w / 2, cy: rect.y + rect.h / 2, s: Math.min(rect.w, rect.h) };
}

/** Deterministic pseudo-random numbers (pictures never change between draws). */
function rng(seed) {
	let x = seed % 2147483647 || 1;
	return () => {
		x = (x * 16807) % 2147483647;
		return x / 2147483647;
	};
}

function disc(ctx, x, y, r, fill) {
	ctx.fillStyle = fill;
	ctx.beginPath();
	ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2);
	ctx.fill();
}

/** A callout plate (UI-31: BODY words on a plain patch), centred at x. */
function callout(ctx, panel, lines, x, y) {
	const body = panel.font('BODY');
	ctx.font = body.css;
	const pad = panel.degPx(0.4);
	const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 2 * pad;
	const h = lines.length * body.pitch + pad;
	ctx.fillStyle = COLORS.ink;
	ctx.fillRect(x - w / 2, y, w, h);
	ctx.fillStyle = COLORS.text;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	lines.forEach((l, i) => ctx.fillText(l, x, y + pad / 2 + body.pitch * (i + 0.5)));
	return h;
}

/* ----------------------------------------------------------------------- */
/* The cross-section map (S2-01 slot map, S2-05 / S2-06 reveals, S2-07,     */
/* S2-90, S2-02 cards)                                                      */
/* ----------------------------------------------------------------------- */

/**
 * One artery cut across, the plaque on one side (S1 F.2: the lumen stays a
 * circle that touches the healthy side; the wall on the healthy side never
 * moves; the inner elastic sheet grows outward while the burden is up to
 * 0.40). Draws the three layers, the plaque with its core and cap, the
 * lumen, and optionally the outline of the wall at age 15 (a thin dashed
 * ring) and the seat (a filled triangle). Returns the lumen's diameter in
 * px for the channel bar.
 */
function drawSection(ctx, cx, cy, k, st, o = {}) {
	const ri0 = PLAQUE_STATES_S1[0].ri;
	const outer = WALL_MM.media + WALL_MM.adventitia;
	// Healthy side fixed at the left: the sheet's centre moves right.
	const ic = cx + (st.ri - ri0) * k;
	const lumenLeft = cx - (ri0 - WALL_MM.intima) * k;
	const lc = lumenLeft + st.rl * k;
	const lw = Math.max(2, o.lineW || 2);
	// Adventitia, media (fine rings: the stripes run round the vessel).
	disc(ctx, ic, cy, (st.ri + outer) * k, C.adventitia);
	disc(ctx, ic, cy, (st.ri + WALL_MM.media) * k, C.media);
	// The stripes are texture, not a reading: drawn only where three of
	// them at the 0.15-degree floor take at most half the band (UI-80; QA
	// m-3). On the slot map and the figure pages the band's colour alone
	// carries the layer.
	const stripe = lineW(Math.max(1, lw * 0.5));
	if (stripe * 6 <= WALL_MM.media * k) {
		ctx.strokeStyle = 'rgba(80, 30, 30, 0.35)';
		ctx.lineWidth = stripe;
		for (let i = 1; i < 4; i++) {
			ctx.beginPath();
			ctx.arc(ic, cy, (st.ri + (WALL_MM.media * i) / 4) * k, 0, Math.PI * 2);
			ctx.stroke();
		}
	}
	// Inner elastic sheet: a wavy dark line.
	ctx.strokeStyle = C.elastic;
	ctx.lineWidth = lineW(lw);
	ctx.beginPath();
	for (let i = 0; i <= 96; i++) {
		const a = (i / 96) * Math.PI * 2;
		const r = st.ri * k + Math.sin(a * 24) * lw * 0.6;
		const x = ic + r * Math.cos(a);
		const y = cy + r * Math.sin(a);
		if (i === 0) ctx.moveTo(x, y);
		else ctx.lineTo(x, y);
	}
	ctx.stroke();
	// Inner layer / plaque matrix.
	disc(ctx, ic, cy, st.ri * k - lw * 0.6, C.cap);
	const right = ic + st.ri * k; // outer edge of the plaque, right side
	const lumenRight = lc + st.rl * k;
	const capPx = (st.capUm / 1000) * k;
	const free = right - lumenRight - capPx - lw;
	// Foam cells (bubbly dots) and early fat dots in the plaque crescent.
	const rnd = rng(Math.round(st.ri * 1000 + st.rl * 7));
	const inPlaque = (x, y) => {
		const di = Math.hypot(x - ic, y - cy);
		const dl = Math.hypot(x - lc, y - cy);
		return di < st.ri * k - lw * 1.5 && dl > st.rl * k + capPx + lw;
	};
	const scatter = (n, r, fill) => {
		for (let i = 0, tries = 0; i < n && tries < n * 40; tries++) {
			const a = (rnd() - 0.5) * Math.PI * 0.9;
			const rr = (st.rl + 0.05 + rnd() * (st.ri - st.rl)) * k;
			const x = lc + Math.cos(a) * rr;
			const y = cy + Math.sin(a) * rr;
			if (!inPlaque(x, y)) continue;
			disc(ctx, x, y, r, fill);
			i++;
		}
	};
	if (st.dots) scatter(6, Math.max(2, k * 0.03), C.lipid);
	// The soft core: yellow, never brown (AB-05), under the cap.
	if (st.core > 0 && free > 0) {
		const w = Math.min(free, free * Math.sqrt(st.core / 0.3));
		const h = Math.min(st.ri * k * 0.95, w * 2.4 + st.core * k * 2);
		const x0 = lumenRight + capPx + lw * 0.5 + w / 2;
		ctx.fillStyle = C.core;
		ctx.beginPath();
		ctx.ellipse(x0, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
		ctx.fill();
		// Fibrous streaks of the cap run across (shape cue for the cap).
		if (capPx > 0) {
			ctx.strokeStyle = 'rgba(150, 130, 100, 0.7)';
			ctx.lineWidth = lineW(Math.max(1, lw * 0.4));
			for (let i = -2; i <= 2; i++) {
				const y = cy + (i * h) / 7;
				ctx.beginPath();
				ctx.moveTo(lumenRight + 1, y);
				ctx.lineTo(lumenRight + capPx + lw * 0.5, y);
				ctx.stroke();
			}
		}
	}
	if (st.foam) scatter(Math.round(st.foam / 3), Math.max(2, k * 0.035), C.foam);
	if (st.grains) {
		for (let i = 0; i < st.grains; i++) {
			const x = right - (0.1 + rnd() * 0.15) * k;
			const y = cy + (rnd() - 0.5) * st.ri * k * 0.6;
			ctx.fillStyle = C.calcium;
			ctx.fillRect(x, y, Math.max(2, k * 0.03), Math.max(2, k * 0.03));
		}
	}
	// The channel (lumen).
	disc(ctx, lc, cy, st.rl * k, C.bloodScarlet);
	// Scene 3 (visuals review M-2 of the preview): the clot in the channel,
	// `clot` 0..1 of its width from the torn side (pale platelet head on
	// the deposit, dark red beyond); at 1 the channel is closed.
	if (st.clot > 0) {
		const c = Math.min(1, st.clot);
		ctx.save();
		ctx.beginPath();
		ctx.arc(lc, cy, st.rl * k, 0, Math.PI * 2);
		ctx.clip();
		const x1 = lumenRight - c * 2 * st.rl * k;
		ctx.fillStyle = C.thrombusDark;
		ctx.fillRect(x1, cy - st.rl * k, lumenRight - x1 + 1, 2 * st.rl * k);
		ctx.fillStyle = C.thrombusPale;
		const head = Math.min(lumenRight - x1, st.rl * k * 0.35);
		ctx.beginPath();
		ctx.ellipse(lumenRight, cy, head, st.rl * k * 0.45, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();
	}
	// The outline of the wall at age 15 (dial has no backward step, UI-68).
	if (o.ring) {
		ctx.save();
		ctx.setLineDash(dashes(lw * 3, lw * 2));
		ctx.strokeStyle = COLORS.cyan;
		ctx.lineWidth = lineW(lw);
		ctx.beginPath();
		ctx.arc(cx, cy, (ri0 + outer) * k, 0, Math.PI * 2);
		ctx.stroke();
		ctx.restore();
	}
	// The seat: a filled triangle on the lumen edge at the plaque's side.
	if (o.seat) {
		const s = Math.max(8, k * 0.22);
		const x = lumenRight - s * 0.2;
		ctx.fillStyle = COLORS.cyan;
		ctx.beginPath();
		ctx.moveTo(x, cy);
		ctx.lineTo(x - s, cy - s * 0.6);
		ctx.lineTo(x - s, cy + s * 0.6);
		ctx.closePath();
		ctx.fill();
	}
	return 2 * st.rl * k * (1 - Math.min(1, st.clot || 0));
}

/** The channel bar under a map: the outline is the healthy width, the fill
 *  the width now (shape: length, not colour). */
function channelBar(ctx, x, y, k, lumenPx, h) {
	const full = 2 * LUMEN_R0_MM * k;
	const lw = lineW(Math.max(2, h * 0.12));
	ctx.strokeStyle = COLORS.text;
	ctx.lineWidth = lw;
	ctx.strokeRect(x, y, full, h);
	// The fill stays clear of the outline at any line width.
	ctx.fillStyle = COLORS.cyan;
	const inset = Math.max(h * 0.2, lw);
	ctx.fillRect(x, y + inset, lumenPx, Math.max(1, h - 2 * inset));
}

/** Extent of the map drawing in mm (width, height): section + bar. */
export const MAP_EXTENT_MM = Object.freeze({ w: 5.9, h: 5.9 });

/**
 * The cross-section map (SCENES Scene 2 "Place"; ART_BIBLE D.6): the whole
 * artery cut across at its own magnification, drawn at `pxPerMm` (the
 * caller computes it from the figure rectangle and builds the FOOT from
 * it). `state` is one plaque state (sim, or PLAQUE_STATES_S1); `ring`
 * draws the age-15 outline, `seat` the place of the cockpit.
 * @param {{ state: object, pxPerMm: number, ring?: boolean, seat?: boolean,
 *   footPx?: number }} o
 */
export function mapPicture({ state, pxPerMm, ring = true, seat = true, footPx = 0 }) {
	return {
		key: `map-${state.age}-${state.ri}-${state.rl}-${state.clot || 0}-${pxPerMm.toFixed(2)}-${ring ? 1 : 0}${seat ? 1 : 0}-${Math.round(footPx)}`,
		draw(ctx, rect, panel) {
			floors(panel);
			const k = pxPerMm;
			const lw = panel ? panel.degPx(0.15) : 3;
			// The bar is tall enough for its outline at the line floor plus a
			// fill between (UI-80; the slot map is 8 degrees wide).
			const barH = Math.max(6, k * 0.22, lw * 4);
			const usable = rect.h - footPx;
			const cy = rect.y + (usable - barH * 2) / 2;
			const cx = rect.x + rect.w / 2 - 0.3 * k;
			const lumenPx = drawSection(ctx, cx, cy, k, state, { ring, seat, lineW: lw });
			channelBar(ctx, cx - LUMEN_R0_MM * k, rect.y + usable - barH * 1.6, k, lumenPx, barH);
		},
	};
}

/** pxPerMm for the map in a picture rectangle (foot band excluded). */
export function mapScale(rect, footPx) {
	return Math.min(rect.w / MAP_EXTENT_MM.w, (rect.h - footPx) / MAP_EXTENT_MM.h);
}

/**
 * S2-02 cards (P2): the artery thirty years later, three answers: the
 * channel narrowed steadily ('narrow'); the channel almost the same and the
 * wall bulging outward ('same'); the channel wider ('wide'). Each with the
 * dashed outline of the wall now, for comparison. No scale.
 */
export function channelCardPicture(kind) {
	const states = {
		narrow: { age: 0, ri: 1.6, rl: 1.06, core: 0.15, capUm: 0, foam: 10 },
		same: { age: 0, ri: 1.94, rl: 1.5, core: 0.15, capUm: 0, foam: 10 },
		wide: { age: 0, ri: 1.94, rl: 1.8, core: 0, capUm: 0, foam: 4 },
	};
	return {
		key: `p2-${kind}`,
		draw(ctx, rect, panel) {
			floors(panel);
			const st = states[kind];
			const k = Math.min(rect.w / 6.2, rect.h / 5.6);
			const { cx, cy } = centreOf(rect);
			drawSection(ctx, cx - 0.3 * k, cy, k, st, { ring: true, lineW: panel ? panel.degPx(0.15) : 3 });
		},
	};
}

/**
 * S2-07 page 2: "his path" and "another path" side by side at his age
 * today, with the two callouts. `t` (0..1) is the redraw of the second map
 * (5 s in steps of 1 s: never a per-frame upload, UI-39).
 */
export function twoPathsPicture({ his, other, t = 1, labels, pxPerMm }) {
	const st0 = PLAQUE_STATES_S1[0];
	const lerp = (a, b) => a + (b - a) * t;
	const mid = {
		age: 0,
		ri: lerp(st0.ri, other.ri),
		rl: lerp(st0.rl, other.rl),
		core: t > 0.6 ? other.core : 0,
		capUm: t > 0.8 ? other.capUm : 0,
		foam: Math.round(other.foam * t),
		dots: t < 0.3,
	};
	return {
		key: `paths-${t.toFixed(2)}-${pxPerMm.toFixed(2)}-${labels.join('|')}`,
		draw(ctx, rect, panel) {
			floors(panel);
			const k = pxPerMm;
			const lw = panel.degPx(0.15);
			const body = panel.font('BODY');
			const cy = rect.y + (rect.h - body.pitch * 1.4) / 2;
			const x1 = rect.x + rect.w * 0.27;
			const x2 = rect.x + rect.w * 0.73;
			drawSection(ctx, x1 - 0.3 * k, cy, k, his, { ring: true, lineW: lw });
			drawSection(ctx, x2 - 0.3 * k, cy, k, mid, { ring: true, lineW: lw });
			const ly = rect.y + rect.h - body.pitch * 1.4;
			callout(ctx, panel, [labels[0]], x1, ly);
			callout(ctx, panel, [labels[1]], x2, ly);
		},
	};
}

/* ----------------------------------------------------------------------- */
/* S2-03 mechanism, S2-06 cap inset                                          */
/* ----------------------------------------------------------------------- */

/** Real field of the mechanism picture, um (a few lining cells cut across). */
export const MECHANISM_FIELD_UM = 36;

/**
 * S2-03 figure (SCENES S2-03; FACTS F-070, F-071): a few cells of the
 * unbroken lining cut across, particles in the blood above, inside the
 * cells and under them, the lining whole (never a gap or a seam opening).
 * `pxPerUm` from the caller (the FOOT); particles drawn `K` times their
 * true 22 nm (the strip note NOTE.note.5 states K, X-07).
 */
export function mechanismPicture({ pxPerUm, K, footPx = 0 }) {
	return {
		key: `mech-${pxPerUm.toFixed(3)}-${K}-${Math.round(footPx)}`,
		draw(ctx, rect, panel) {
			floors(panel);
			const k = pxPerUm;
			const h = rect.h - footPx;
			const liningY = rect.y + h * 0.42;
			const cellT = 1.6 * k;
			// The dots at the world's factor K (LDL 20.5 nm across, src/bio).
			const pr = Math.max(2, 0.01025 * K * k);
			// Blood above (plasma side), inner layer below.
			ctx.fillStyle = C.bloodHaze;
			ctx.fillRect(rect.x, rect.y, rect.w, liningY - rect.y);
			ctx.fillStyle = C.cap;
			ctx.fillRect(rect.x, liningY + cellT, rect.w, h - (liningY - rect.y) - cellT);
			// Lining cells: about 10 um across when cut across, a nuclear bulge.
			const cellW = 10 * k;
			const x0 = rect.x - cellW * 0.4;
			for (let x = x0, i = 0; x < rect.x + rect.w; x += cellW, i++) {
				ctx.fillStyle = C.wallMilk;
				ctx.beginPath();
				ctx.moveTo(x, liningY + cellT);
				ctx.lineTo(x, liningY + cellT * 0.3);
				ctx.quadraticCurveTo(x + cellW / 2, liningY - cellT * 1.2, x + cellW, liningY + cellT * 0.3);
				ctx.lineTo(x + cellW, liningY + cellT);
				ctx.closePath();
				ctx.fill();
				ctx.strokeStyle = C.wallShade;
				ctx.lineWidth = lineW(Math.max(1.5, k * 0.12));
				ctx.stroke();
				disc(ctx, x + cellW / 2, liningY + cellT * 0.15, 1.4 * k, C.wallShade);
				// Particles carried through the cell (inside small sacs).
				const vx = x + cellW * (i % 2 ? 0.25 : 0.72);
				ctx.strokeStyle = C.wallShade;
				ctx.beginPath();
				ctx.arc(vx, liningY + cellT * 0.45, pr * 1.6, 0, Math.PI * 2);
				ctx.stroke();
				disc(ctx, vx, liningY + cellT * 0.45, pr, C.ldl);
			}
			const rnd = rng(71);
			for (let i = 0; i < 9; i++)
				disc(ctx, rect.x + rnd() * rect.w, rect.y + rnd() * (liningY - rect.y - cellT * 1.6), pr, C.ldl);
			for (let i = 0; i < 12; i++)
				disc(ctx, rect.x + rnd() * rect.w, liningY + cellT * 1.6 + rnd() * (h - (liningY - rect.y) - cellT * 2.4), pr, C.ldl);
		},
	};
}

/** Real field of the cap inset, um. */
export const CAP_INSET_FIELD_UM = 140;

/**
 * S2-06 inset (SCENES S2-06; FACTS F-086): the cap at its true thickness
 * (`capUm`, the sim's value) over the soft core, and beside it a column of
 * red cells (7.8 um each, F-002) for scale. A fact about this deposit at
 * this age: nothing shows it thinning (FM-08).
 */
export function capInsetPicture({ pxPerUm, capUm, footPx = 0 }) {
	return {
		key: `cap-${pxPerUm.toFixed(3)}-${capUm}-${Math.round(footPx)}`,
		draw(ctx, rect, panel) {
			floors(panel);
			const k = pxPerUm;
			const h = rect.h - footPx;
			const capTop = rect.y + h * 0.18;
			const capPx = capUm * k;
			const coreTop = capTop + capPx;
			const wCap = rect.w * 0.62;
			ctx.fillStyle = C.bloodHaze;
			ctx.fillRect(rect.x, rect.y, wCap, capTop - rect.y);
			ctx.fillStyle = C.cap;
			ctx.fillRect(rect.x, capTop, wCap, capPx);
			ctx.strokeStyle = 'rgba(150, 130, 100, 0.8)';
			ctx.lineWidth = lineW(Math.max(1.5, panel ? panel.degPx(0.1) : 2));
			for (let y = capTop + capPx / 5; y < coreTop - 1; y += capPx / 5) {
				ctx.beginPath();
				ctx.moveTo(rect.x, y);
				ctx.lineTo(rect.x + wCap, y);
				ctx.stroke();
			}
			ctx.fillStyle = C.core;
			ctx.fillRect(rect.x, coreTop, wCap, rect.y + h - coreTop);
			// A ROW of 8 red cells side by side along the cap's thickness
			// (8 x 7.8 = 62 um: "8 red cells" read as widths; bio preflight).
			const n = 8;
			const x = rect.x + wCap + (rect.w - wCap) / 2;
			for (let i = 0; i < n; i++) {
				const y = capTop + (i + 0.5) * 7.8 * k;
				ctx.fillStyle = C.rbcThick;
				ctx.beginPath();
				ctx.ellipse(x, y, 3.9 * k, 3.9 * k * 0.96, 0, 0, Math.PI * 2);
				ctx.fill();
				disc(ctx, x, y, 3.9 * k * 0.45, C.rbcThin);
			}
			// The cap's thickness marked by two ticks (shape cue).
			ctx.strokeStyle = COLORS.cyan;
			ctx.lineWidth = lineW(Math.max(2, panel ? panel.degPx(0.15) : 3));
			const tx = rect.x + wCap + 4;
			ctx.beginPath();
			ctx.moveTo(tx, capTop);
			ctx.lineTo(tx + 3.9 * k * 0.6, capTop);
			ctx.moveTo(tx, coreTop);
			ctx.lineTo(tx + 3.9 * k * 0.6, coreTop);
			ctx.stroke();
		},
	};
}

/* ----------------------------------------------------------------------- */
/* S2-07 / S5-03 risk cards                                                  */
/* ----------------------------------------------------------------------- */

function drawLock(ctx, x, y, s, lw) {
	ctx.strokeStyle = COLORS.text;
	ctx.lineWidth = lineW(lw);
	ctx.beginPath();
	ctx.arc(x, y - s * 0.15, s * 0.28, Math.PI, 0);
	ctx.stroke();
	ctx.fillStyle = COLORS.text;
	ctx.fillRect(x - s * 0.4, y - s * 0.15, s * 0.8, s * 0.6);
	ctx.fillStyle = COLORS.ink;
	ctx.fillRect(x - s * 0.06, y, s * 0.12, s * 0.25);
}

/**
 * Risk pictures (S2-07 cards 1-4, S5-03 cards 1-3): 'tobacco', 'salt',
 * 'exercise', 'heredity' (with the drawn lock: it cannot be switched).
 */
export function riskPicture(kind) {
	return {
		key: `risk-${kind}`,
		draw(ctx, rect, panel) {
			floors(panel);
			const { cx, cy, s } = centreOf(rect);
			const lw = Math.max(3, panel ? panel.degPx(0.2) : 4);
			ctx.lineWidth = lineW(lw);
			ctx.strokeStyle = COLORS.text;
			ctx.fillStyle = COLORS.text;
			if (kind === 'tobacco') {
				ctx.fillRect(cx - s * 0.42, cy - s * 0.07, s * 0.62, s * 0.14);
				ctx.fillStyle = C.lipid;
				ctx.fillRect(cx + s * 0.2, cy - s * 0.07, s * 0.16, s * 0.14);
				ctx.strokeStyle = COLORS.dim;
				ctx.beginPath();
				ctx.moveTo(cx + s * 0.4, cy - s * 0.1);
				ctx.bezierCurveTo(cx + s * 0.5, cy - s * 0.25, cx + s * 0.3, cy - s * 0.3, cx + s * 0.42, cy - s * 0.45);
				ctx.stroke();
			} else if (kind === 'salt') {
				ctx.beginPath();
				ctx.moveTo(cx - s * 0.2, cy + s * 0.4);
				ctx.lineTo(cx - s * 0.24, cy - s * 0.15);
				ctx.lineTo(cx + s * 0.24, cy - s * 0.15);
				ctx.lineTo(cx + s * 0.2, cy + s * 0.4);
				ctx.closePath();
				ctx.stroke();
				ctx.beginPath();
				ctx.arc(cx, cy - s * 0.15, s * 0.24, Math.PI, 0);
				ctx.stroke();
				for (const [dx, dy] of [[-0.08, -0.25], [0.06, -0.28], [0, -0.2]]) disc(ctx, cx + dx * s, cy + dy * s, lw * 0.5, COLORS.ink);
				for (const [dx, dy] of [[-0.1, 0.48], [0.05, 0.46], [0.15, 0.49]]) disc(ctx, cx + dx * s, cy + dy * s, lw * 0.45, COLORS.text);
			} else if (kind === 'exercise') {
				// A running figure: head, body, limbs in motion.
				disc(ctx, cx + s * 0.08, cy - s * 0.34, s * 0.08, COLORS.text);
				ctx.lineCap = 'round';
				ctx.beginPath();
				ctx.moveTo(cx + s * 0.04, cy - s * 0.24);
				ctx.lineTo(cx - s * 0.04, cy + s * 0.06);
				ctx.moveTo(cx - s * 0.04, cy + s * 0.06);
				ctx.lineTo(cx + s * 0.16, cy + s * 0.22);
				ctx.lineTo(cx + s * 0.1, cy + s * 0.42);
				ctx.moveTo(cx - s * 0.04, cy + s * 0.06);
				ctx.lineTo(cx - s * 0.18, cy + s * 0.26);
				ctx.lineTo(cx - s * 0.34, cy + s * 0.3);
				ctx.moveTo(cx + s * 0.02, cy - s * 0.16);
				ctx.lineTo(cx + s * 0.24, cy - s * 0.04);
				ctx.moveTo(cx + s * 0.02, cy - s * 0.16);
				ctx.lineTo(cx - s * 0.2, cy - s * 0.1);
				ctx.stroke();
			} else {
				// Heredity: three linked circles (parents, child) and the lock.
				const r = s * 0.11;
				ctx.beginPath();
				ctx.moveTo(cx - s * 0.22, cy - s * 0.18);
				ctx.lineTo(cx + s * 0.02, cy - s * 0.18);
				ctx.moveTo(cx - s * 0.1, cy - s * 0.18);
				ctx.lineTo(cx - s * 0.1, cy + s * 0.12);
				ctx.stroke();
				for (const [dx, dy] of [[-0.32, -0.18], [0.12, -0.18], [-0.1, 0.22]]) {
					ctx.beginPath();
					ctx.arc(cx + dx * s, cy + dy * s, r, 0, Math.PI * 2);
					ctx.stroke();
				}
				drawLock(ctx, cx + s * 0.32, cy + s * 0.16, s * 0.3, lw * 0.8);
			}
		},
	};
}

/* ----------------------------------------------------------------------- */
/* S2-09 branch                                                              */
/* ----------------------------------------------------------------------- */

/**
 * S2-09 branch figure (FACTS F-052; S2-09.fig.1 is its label): a vessel
 * that forks, three places marked by SHAPE (circle: a straight part,
 * square: the outer wall of a branch, triangle: the dividing edge), the
 * seat just beyond the fork on the wall opposite the dividing edge (SH-02),
 * and the tracer path after `step` (0 = none, 1..4: one step per second,
 * never a per-frame upload): it runs along the middle, and at the outer
 * wall it slows and keeps changing direction.
 */
export function branchPicture({ step = 0 } = {}) {
	return {
		key: `branch-${step}`,
		draw(ctx, rect, panel) {
			floors(panel);
			const { cx, cy, s } = centreOf(rect);
			const lw = Math.max(3, panel ? panel.degPx(0.15) : 3);
			const W = s * 0.13;
			// Vessel walls (a Y lying on its side; flow from the left).
			const fork = { x: cx - s * 0.05, y: cy };
			const up = { x: cx + s * 0.45, y: cy - s * 0.32 };
			const dn = { x: cx + s * 0.45, y: cy + s * 0.32 };
			ctx.strokeStyle = C.wallMilk;
			ctx.lineWidth = lineW(W * 2);
			ctx.lineCap = 'round';
			ctx.beginPath();
			ctx.moveTo(cx - s * 0.48, cy);
			ctx.lineTo(fork.x, fork.y);
			ctx.lineTo(up.x, up.y);
			ctx.moveTo(fork.x, fork.y);
			ctx.lineTo(dn.x, dn.y);
			ctx.stroke();
			ctx.strokeStyle = C.bloodScarlet;
			ctx.lineWidth = lineW(W * 2 - lw * 3);
			ctx.stroke();
			const mark = (shape, x, y) => {
				const r = s * 0.035;
				ctx.fillStyle = COLORS.cyan;
				ctx.strokeStyle = COLORS.ink;
				ctx.lineWidth = lineW(lw * 0.6);
				ctx.beginPath();
				if (shape === 'circle') ctx.arc(x, y, r, 0, Math.PI * 2);
				else if (shape === 'square') ctx.rect(x - r, y - r, 2 * r, 2 * r);
				else {
					ctx.moveTo(x, y - r * 1.2);
					ctx.lineTo(x + r * 1.1, y + r);
					ctx.lineTo(x - r * 1.1, y + r);
					ctx.closePath();
				}
				ctx.fill();
				ctx.stroke();
			};
			mark('circle', cx - s * 0.36, cy - W * 0.9);
			mark('square', fork.x + s * 0.17, fork.y - s * 0.12 - W * 0.95);
			mark('triangle', fork.x + s * 0.09, fork.y);
			// Tracer.
			if (step > 0) {
				ctx.strokeStyle = C.ldl;
				ctx.lineWidth = lineW(lw);
				ctx.beginPath();
				ctx.moveTo(cx - s * 0.48, cy - W * 0.2);
				ctx.lineTo(fork.x - s * 0.02, cy - W * 0.25);
				if (step >= 2) ctx.lineTo(fork.x + s * 0.12, fork.y - s * 0.09 - W * 0.5);
				ctx.stroke();
				if (step >= 3) {
					const lx = fork.x + s * 0.17;
					const ly = fork.y - s * 0.12 - W * 0.5;
					ctx.beginPath();
					for (let i = 0; i <= 40 * (step - 2); i++) {
						const a = i * 0.35;
						const r = W * 0.18 * (1 + 0.3 * Math.sin(i));
						ctx.lineTo(lx + r * Math.cos(a), ly + r * Math.sin(a) * 0.7);
					}
					ctx.stroke();
				}
			}
		},
	};
}

/* ----------------------------------------------------------------------- */
/* Scene 3 pictures                                                          */
/* ----------------------------------------------------------------------- */

/**
 * S3-02 cards (P3): a red cell, a white cell and a platelet, drawn as the
 * student scanned them in Scene 1 (not to one scale, as the S0-05 cards).
 */
export function bloodKindPicture(kind) {
	return {
		key: `kind-${kind}`,
		draw(ctx, rect, panel) {
			floors(panel);
			const { cx, cy, s } = centreOf(rect);
			const lw = Math.max(2, panel ? panel.degPx(0.12) : 3);
			if (kind === 'red') {
				disc(ctx, cx, cy, s * 0.36, C.rbcThick);
				disc(ctx, cx, cy, s * 0.17, C.rbcThin);
			} else if (kind === 'white') {
				ctx.fillStyle = C.leuko;
				ctx.beginPath();
				for (let i = 0; i <= 60; i++) {
					const a = (i / 60) * Math.PI * 2;
					const r = s * 0.38 * (1 + 0.05 * Math.sin(a * 11));
					ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
				}
				ctx.fill();
				ctx.strokeStyle = C.wallShade;
				ctx.lineWidth = lineW(lw);
				ctx.stroke();
			} else {
				ctx.fillStyle = C.platelet;
				ctx.beginPath();
				ctx.ellipse(cx, cy, s * 0.2, s * 0.08, 0, 0, Math.PI * 2);
				ctx.fill();
				ctx.strokeStyle = C.wallShade;
				ctx.lineWidth = lineW(lw);
				ctx.stroke();
			}
		},
	};
}

/**
 * The deposit seen from the side, cut lengthwise, in four stages (S3-91
 * pages 1-4; S5-01 cards 2-4): 1 the cap cracked at its edge and the core
 * meets the blood; 2 platelets stuck: a pale clot; 3 fibrin and red cells:
 * the clot red; 4 the channel blocked. `stage` 0 = the intact deposit with
 * its thin cap (S5-01 card 2). Schematic, no gore (ART_BIBLE G).
 */
export function clotStagePicture(stage) {
	return {
		key: `clot-${stage}`,
		draw(ctx, rect, panel) {
			floors(panel);
			const lw = Math.max(2, panel ? panel.degPx(0.12) : 3);
			const x0 = rect.x;
			const w = rect.w;
			const top = rect.y + rect.h * 0.08;
			const floor = rect.y + rect.h * 0.92;
			const wallT = rect.h * 0.12;
			// Lumen between the upper wall and the floor wall.
			ctx.fillStyle = C.bloodHaze;
			ctx.fillRect(x0, top + wallT, w, floor - wallT - top - wallT);
			ctx.fillStyle = C.wallMilk;
			ctx.fillRect(x0, top, w, wallT);
			ctx.fillRect(x0, floor - wallT, w, wallT);
			// The deposit: a mound from the floor wall.
			const mx = x0 + w * 0.5;
			const mw = w * 0.36;
			const mh = (floor - top) * 0.42;
			const base = floor - wallT;
			ctx.fillStyle = C.cap;
			ctx.beginPath();
			ctx.moveTo(mx - mw, base);
			ctx.quadraticCurveTo(mx, base - mh * 2, mx + mw, base);
			ctx.closePath();
			ctx.fill();
			ctx.fillStyle = C.core;
			ctx.beginPath();
			ctx.ellipse(mx, base - mh * 0.38, mw * 0.55, mh * 0.42, 0, 0, Math.PI * 2);
			ctx.fill();
			if (stage < 1) return;
			// The crack at the upstream shoulder (left edge of the cap).
			const kx = mx - mw * 0.42;
			const ky = base - mh * 0.72;
			ctx.fillStyle = C.core;
			ctx.beginPath();
			ctx.moveTo(kx - w * 0.03, ky + mh * 0.05);
			ctx.lineTo(kx + w * 0.02, ky - mh * 0.12);
			ctx.lineTo(kx + w * 0.05, ky + mh * 0.12);
			ctx.closePath();
			ctx.fill();
			ctx.strokeStyle = COLORS.ink;
			ctx.lineWidth = lineW(lw);
			ctx.stroke();
			if (stage < 2) return;
			// Pale clot: a lumpy mound of platelets on the crack.
			const lumps = stage >= 4 ? 0 : stage === 2 ? 7 : 10;
			const rnd = rng(stage * 31 + 7);
			const pr = mh * 0.12;
			for (let i = 0; i < lumps; i++) disc(ctx, kx + (rnd() - 0.4) * w * 0.12, ky - rnd() * mh * 0.35, pr * (0.7 + rnd() * 0.5), C.thrombusPale);
			if (stage < 3) return;
			// Red clot: dark mass with pale threads and red cells.
			const reach = stage >= 4 ? top + wallT : ky - mh * 0.75;
			ctx.fillStyle = C.thrombusDark;
			ctx.beginPath();
			ctx.moveTo(kx - w * 0.1, base - mh * 0.4);
			ctx.quadraticCurveTo(kx - w * 0.12, reach, kx + w * 0.02, reach);
			ctx.quadraticCurveTo(kx + w * 0.16, reach, kx + w * 0.12, base - mh * 0.6);
			ctx.closePath();
			ctx.fill();
			ctx.strokeStyle = C.fibrin;
			ctx.lineWidth = lineW(Math.max(1.5, lw * 0.6));
			for (let i = 0; i < 9; i++) {
				ctx.beginPath();
				ctx.moveTo(kx - w * 0.08 + rnd() * w * 0.18, reach + rnd() * (base - reach) * 0.7);
				ctx.lineTo(kx - w * 0.08 + rnd() * w * 0.18, reach + rnd() * (base - reach) * 0.7);
				ctx.stroke();
			}
			for (let i = 0; i < 6; i++) disc(ctx, kx - w * 0.06 + rnd() * w * 0.14, reach + (0.2 + rnd() * 0.5) * (base - reach), pr * 0.6, C.rbcThick);
			if (stage >= 4) {
				// Blocked: the channel beyond the clot holds no flow (no streaks).
				ctx.strokeStyle = COLORS.cyan;
				ctx.lineWidth = lineW(lw);
				ctx.setLineDash(dashes(lw * 3, lw * 2));
				ctx.beginPath();
				ctx.moveTo(kx + w * 0.2, top + wallT + lw);
				ctx.lineTo(kx + w * 0.2, base - lw);
				ctx.stroke();
				ctx.setLineDash([]);
			}
		},
	};
}

/**
 * S3-06 P3b cards: drawn clocks without digits (SCENES S3-06; FACTS F-114,
 * F-115; no minutes on a card). 'once': one face, the whole ring
 * cross-hatched at once; 'gradual': a hand that has gone round several
 * times and a hatched wedge that grows with it; 'day': a face with a day
 * mark (sun and moon) and the hatching only after it.
 */
export function clockCardPicture(kind) {
	return {
		key: `clock-${kind}`,
		draw(ctx, rect, panel) {
			floors(panel);
			const { cx, cy, s } = centreOf(rect);
			const r = s * 0.36;
			const lw = Math.max(3, panel ? panel.degPx(0.18) : 4);
			ctx.strokeStyle = COLORS.text;
			ctx.lineWidth = lineW(lw);
			ctx.beginPath();
			ctx.arc(cx, cy, r, 0, Math.PI * 2);
			ctx.stroke();
			for (let i = 0; i < 12; i++) {
				const a = (i / 12) * Math.PI * 2;
				ctx.beginPath();
				ctx.moveTo(cx + Math.cos(a) * r * 0.85, cy + Math.sin(a) * r * 0.85);
				ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
				ctx.stroke();
			}
			const hatch = (a0, a1) => {
				ctx.save();
				ctx.beginPath();
				ctx.moveTo(cx, cy);
				ctx.arc(cx, cy, r * 0.8, a0, a1);
				ctx.closePath();
				ctx.clip();
				ctx.strokeStyle = COLORS.dim;
				ctx.lineWidth = lineW(lw * 0.5);
				for (let d = -r; d < r; d += lw * 1.6) {
					ctx.beginPath();
					ctx.moveTo(cx + d - r, cy - r);
					ctx.lineTo(cx + d + r, cy + r);
					ctx.stroke();
					ctx.beginPath();
					ctx.moveTo(cx + d + r, cy - r);
					ctx.lineTo(cx + d - r, cy + r);
					ctx.stroke();
				}
				ctx.restore();
			};
			const top = -Math.PI / 2;
			if (kind === 'once') hatch(0, Math.PI * 2);
			else if (kind === 'gradual') {
				hatch(top + 0.5, top + Math.PI * 1.5);
				ctx.strokeStyle = COLORS.cyan;
				ctx.lineWidth = lineW(lw);
				ctx.beginPath();
				ctx.arc(cx, cy, r * 1.15, top + 0.5, top + Math.PI * 1.5);
				ctx.stroke();
			} else {
				hatch(top + Math.PI * 1.7, top + Math.PI * 2);
				// The day: a small sun and a moon above the face.
				disc(ctx, cx - r * 0.55, cy - r * 1.32, r * 0.14, C.lipid);
				ctx.fillStyle = COLORS.dim;
				ctx.beginPath();
				ctx.arc(cx + r * 0.55, cy - r * 1.32, r * 0.14, 0, Math.PI * 2);
				ctx.fill();
				disc(ctx, cx + r * 0.62, cy - r * 1.37, r * 0.12, COLORS.ink);
			}
			ctx.strokeStyle = COLORS.text;
			ctx.lineWidth = lineW(lw);
			ctx.beginPath();
			ctx.moveTo(cx, cy);
			ctx.lineTo(cx, cy - r * 0.7);
			ctx.stroke();
		},
	};
}

/**
 * The heart-wall diagram (ART_BIBLE D.12; SCENES S3-06, S4-06): a wedge of
 * heart wall from its inner side (bottom) to its outer side (top), marked
 * by a bracket as ONE PART of the wall, the wall running on unhatched to
 * both sides (never "the whole heart"), and above it a schematic artery
 * with the blocked place. States by PATTERN: gets blood (plain), gets no
 * oxygen - can still recover (single hatching), dead muscle (cross
 * hatching), scar, later (stipple); saved muscle (S4-06) is plain again
 * inside a dashed outline. No number, no counter.
 *   mark 0..3   the clock of S3-06: 0 before, 1 unchanged (single hatch),
 *               2 and 3 dead from the inner side outward
 *   'saved'     S4-06 page 1: the part that died (`deadShare`) and the part
 *               saved; no scar drawn at all
 *   'scar'      S4-06 page 2: the dead part stippled as scar, later
 * `legend`: [{ pattern, label }] drawn below the wall (figure pages only:
 * the read-out slot carries no words, UI-43). `deadShare` is larger if the
 * student first chose "wait" (G-07: an illustration, labelled so).
 */
export function heartWallPicture({ state, deadShare = 0.45, legend = null }) {
	return {
		key: `wall-${state}-${deadShare}-${legend ? legend.map((l) => [].concat(l.label).join('/')).join('|') : ''}`,
		draw(ctx, rect, panel) {
			floors(panel);
			const lw = Math.max(2, panel ? panel.degPx(0.15) : 3);
			const legendLines = legend ? Math.max(...legend.map((l) => [].concat(l.label).length)) : 0;
			const legendRows = legend && panel ? legendLayout(ctx, panel, legend, rect.w).rows.length : 1;
			const legendH = legend ? (panel ? panel.font('BODY').pitch * (legendLines + 0.3) * legendRows : 30) : 0;
			const h = rect.h - legendH;
			const artY = rect.y + h * 0.12;
			const wallTop = rect.y + h * 0.28;
			const wallBot = rect.y + h * 0.95;
			const partL = rect.x + rect.w * 0.32;
			const partR = rect.x + rect.w * 0.68;
			// The wall running on both sides.
			ctx.fillStyle = C.muscleRose;
			ctx.fillRect(rect.x, wallTop, rect.w, wallBot - wallTop);
			// The artery above: it ends over the far edge of the marked part
			// (that part is its territory) with a branch down to it. While
			// blocked (bio visuals review B-2) blood fills it only up to the
			// plug; past the plug the vessel is drawn EMPTY (outline only).
			const bx = rect.x + rect.w * 0.26;
			const blocked = state !== 0 && state !== 'saved' && state !== 'scar';
			const ax0 = rect.x + rect.w * 0.05;
			const ax1 = partR;
			const vessel = (x0, x1, full) => {
				ctx.lineCap = 'butt';
				if (full) {
					ctx.strokeStyle = C.bloodScarlet;
					ctx.lineWidth = lineW(lw * 3);
					ctx.beginPath();
					ctx.moveTo(x0, artY);
					ctx.lineTo(x1, artY);
					ctx.stroke();
					return;
				}
				ctx.strokeStyle = C.bloodScarlet;
				ctx.lineWidth = lineW(lw * 0.6);
				for (const dy of [-1.2, 1.2]) {
					ctx.beginPath();
					ctx.moveTo(x0, artY + dy * lw);
					ctx.lineTo(x1, artY + dy * lw);
					ctx.stroke();
				}
			};
			const branchX = (partL + partR) / 2;
			if (blocked) {
				vessel(ax0, bx, true);
				vessel(bx, ax1, false);
			} else vessel(ax0, ax1, true);
			// The branch into the marked part (same fill rule).
			ctx.strokeStyle = C.bloodScarlet;
			ctx.lineWidth = lineW(blocked ? lw * 0.6 : lw * 2);
			ctx.beginPath();
			ctx.moveTo(branchX, artY);
			ctx.lineTo(branchX, wallTop - lw * 7);
			ctx.stroke();
			if (blocked) {
				ctx.strokeStyle = C.thrombusDark;
				ctx.lineWidth = lineW(lw * 4);
				ctx.beginPath();
				ctx.moveTo(bx, artY - lw * 2.5);
				ctx.lineTo(bx, artY + lw * 2.5);
				ctx.stroke();
			}
			// The bracket that marks ONE part of the wall.
			ctx.strokeStyle = COLORS.text;
			ctx.lineWidth = lineW(lw);
			ctx.beginPath();
			ctx.moveTo(partL, wallTop - lw * 3);
			ctx.lineTo(partL, wallTop - lw * 6);
			ctx.lineTo(partR, wallTop - lw * 6);
			ctx.lineTo(partR, wallTop - lw * 3);
			ctx.stroke();
			const partH = wallBot - wallTop;
			const fill = (pattern, y0, y1) => paintPattern(ctx, pattern, partL, y0, partR - partL, y1 - y0, lw);
			if (state === 1 || state === 0.5) fill('single', wallTop, wallBot);
			else if (state === 2 || state === 3) {
				const dead = state === 2 ? 0.3 : 0.6;
				fill('single', wallTop, wallBot - partH * dead);
				fill('cross', wallBot - partH * dead, wallBot);
			} else if (state === 'saved' || state === 'scar') {
				fill(state === 'scar' ? 'stipple' : 'cross', wallBot - partH * deadShare, wallBot);
				ctx.save();
				ctx.setLineDash(dashes(lw * 3, lw * 2));
				ctx.strokeStyle = COLORS.text;
				ctx.lineWidth = lineW(lw);
				ctx.strokeRect(partL, wallTop, partR - partL, partH * (1 - deadShare));
				ctx.restore();
			}
			ctx.strokeStyle = COLORS.ink;
			ctx.lineWidth = lineW(lw * 0.7);
			ctx.strokeRect(partL, wallTop, partR - partL, partH);
			if (legend && panel) {
				const body = panel.font('BODY');
				ctx.font = body.css;
				const sw = body.pitch * 0.9;
				const gap = panel.degPx(1);
				const { widths, rows } = legendLayout(ctx, panel, legend, rect.w);
				const rowH = legendH / rows.length;
				rows.forEach((row, r) => {
					const total = row.reduce((a, i) => a + widths[i], 0) + gap * (row.length - 1);
					let x = rect.x + (rect.w - total) / 2;
					const y = rect.y + rect.h - legendH + r * rowH;
					ctx.fillStyle = COLORS.ink;
					ctx.fillRect(Math.max(rect.x, x - gap * 0.4), y, Math.min(rect.w, total + gap * 0.8), rowH);
					for (const i of row) {
						const l = legend[i];
						const sy = y + (rowH - sw) / 2;
						ctx.fillStyle = C.muscleRose;
						ctx.fillRect(x, sy, sw, sw);
						if (l.pattern === 'saved') {
							ctx.save();
							ctx.setLineDash(dashes(lw * 2, lw * 1.5));
							ctx.strokeStyle = COLORS.text;
							ctx.lineWidth = lineW(lw);
							ctx.strokeRect(x, sy, sw, sw);
							ctx.restore();
						} else paintPattern(ctx, l.pattern, x, sy, sw, sw, lw);
						ctx.fillStyle = COLORS.text;
						ctx.textAlign = 'left';
						ctx.textBaseline = 'middle';
						const ls = [].concat(l.label);
						ls.forEach((t, j) => ctx.fillText(t, x + sw + gap * 0.5, y + rowH / 2 + (j - (ls.length - 1) / 2) * body.pitch));
						x += widths[i] + gap;
					}
				});
			}
		},
	};
}

/** The legend's entry widths and its rows within `maxW` (canvas px). */
function legendLayout(ctx, panel, legend, maxW) {
	const body = panel.font('BODY');
	ctx.font = body.css;
	const sw = body.pitch * 0.9;
	const gap = panel.degPx(1);
	const textW = (l) => Math.max(...[].concat(l.label).map((t) => ctx.measureText(t).width));
	const widths = legend.map((l) => sw + gap * 0.5 + textW(l));
	const rows = [[]];
	let used = 0;
	widths.forEach((w, i) => {
		if (used && used + gap + w > maxW) {
			rows.push([]);
			used = 0;
		}
		rows[rows.length - 1].push(i);
		used += (used ? gap : 0) + w;
	});
	return { widths, rows };
}

/** The diagram patterns of D.12: 'plain', 'single' hatching, 'cross'
 *  hatching, 'stipple'; each also changes the tone (dusk, dead, scar). */
function paintPattern(ctx, pattern, x, y, w, h, lw) {
	if (pattern === 'plain') return;
	ctx.save();
	ctx.beginPath();
	ctx.rect(x, y, w, h);
	ctx.clip();
	ctx.fillStyle = pattern === 'single' ? C.muscleDusk : pattern === 'cross' ? C.muscleDead : C.scar;
	ctx.fillRect(x, y, w, h);
	ctx.strokeStyle = COLORS.text;
	ctx.lineWidth = lineW(lw * 0.6);
	const step = lw * 3;
	if (pattern === 'single' || pattern === 'cross') {
		for (let d = -h; d < w + h; d += step) {
			ctx.beginPath();
			ctx.moveTo(x + d, y);
			ctx.lineTo(x + d - h, y + h);
			ctx.stroke();
			if (pattern === 'cross') {
				ctx.beginPath();
				ctx.moveTo(x + d - h, y);
				ctx.lineTo(x + d, y + h);
				ctx.stroke();
			}
		}
	} else if (pattern === 'stipple') {
		const rnd = rng(Math.round(w * 13 + h));
		ctx.fillStyle = COLORS.ink;
		const n = Math.round((w * h) / (step * step));
		for (let i = 0; i < n; i++) disc(ctx, x + rnd() * w, y + rnd() * h, lw * 0.45, COLORS.ink);
	}
	ctx.restore();
}

/* ----------------------------------------------------------------------- */
/* Scene 4 pictures                                                          */
/* ----------------------------------------------------------------------- */

/**
 * S4-02 cards (P4a): a body outline with ONE place marked by a ring:
 * 'chest', 'neck', 'wrist'. No picture of a puncture (R4 Q11).
 */
export function bodyEntryPicture(place) {
	return {
		key: `entry-${place}`,
		draw(ctx, rect, panel) {
			floors(panel);
			const s = rect.h;
			const bx = rect.x + rect.w / 2;
			const top = rect.y + s * 0.05;
			const lw = Math.max(3, panel ? panel.degPx(0.15) : 3);
			ctx.lineWidth = lineW(lw);
			ctx.strokeStyle = COLORS.dim;
			ctx.beginPath();
			ctx.arc(bx, top + s * 0.1, s * 0.08, 0, Math.PI * 2);
			ctx.moveTo(bx - s * 0.04, top + s * 0.18);
			ctx.lineTo(bx - s * 0.04, top + s * 0.22);
			ctx.moveTo(bx + s * 0.04, top + s * 0.18);
			ctx.lineTo(bx + s * 0.04, top + s * 0.22);
			ctx.moveTo(bx - s * 0.16, top + s * 0.22);
			ctx.lineTo(bx + s * 0.16, top + s * 0.22);
			ctx.lineTo(bx + s * 0.12, top + s * 0.62);
			ctx.lineTo(bx + s * 0.08, top + s * 0.9);
			ctx.moveTo(bx - s * 0.16, top + s * 0.22);
			ctx.lineTo(bx - s * 0.12, top + s * 0.62);
			ctx.lineTo(bx - s * 0.08, top + s * 0.9);
			// Arms down to the wrists.
			ctx.moveTo(bx + s * 0.16, top + s * 0.22);
			ctx.lineTo(bx + s * 0.24, top + s * 0.44);
			ctx.lineTo(bx + s * 0.26, top + s * 0.58);
			ctx.moveTo(bx - s * 0.16, top + s * 0.22);
			ctx.lineTo(bx - s * 0.24, top + s * 0.44);
			ctx.lineTo(bx - s * 0.26, top + s * 0.58);
			ctx.stroke();
			const at = { chest: [bx, top + s * 0.33], neck: [bx, top + s * 0.2], wrist: [bx + s * 0.255, top + s * 0.56] }[place];
			ctx.strokeStyle = COLORS.cyan;
			ctx.lineWidth = lineW(lw * 1.3);
			ctx.beginPath();
			ctx.arc(at[0], at[1], s * 0.055, 0, Math.PI * 2);
			ctx.stroke();
		},
	};
}

/**
 * S4-07 page 1: the model cut across at the mesh tube (FACTS F-123): the
 * channel open, the mesh struts in a ring, and behind them clot and deposit
 * pressed flat against the wall - still there.
 */
export function stentCutPicture() {
	return {
		key: 'stent-cut',
		draw(ctx, rect, panel) {
			floors(panel);
			const { cx, cy, s } = centreOf(rect);
			const lw = Math.max(2, panel ? panel.degPx(0.12) : 3);
			const R = s * 0.44;
			disc(ctx, cx, cy, R, C.adventitia);
			disc(ctx, cx, cy, R * 0.86, C.media);
			disc(ctx, cx, cy, R * 0.72, C.cap);
			// Deposit and clot pressed flat: a thin crescent on one side.
			ctx.fillStyle = C.core;
			ctx.beginPath();
			ctx.arc(cx, cy, R * 0.71, -1.2, 1.2);
			ctx.arc(cx, cy, R * 0.62, 1.2, -1.2, true);
			ctx.closePath();
			ctx.fill();
			ctx.fillStyle = C.thrombusDark;
			ctx.beginPath();
			ctx.arc(cx, cy, R * 0.64, -0.7, 0.5);
			ctx.arc(cx, cy, R * 0.6, 0.5, -0.7, true);
			ctx.closePath();
			ctx.fill();
			disc(ctx, cx, cy, R * 0.6, C.bloodScarlet);
			// Struts: small squares in a ring.
			const n = 14;
			const q = Math.max(4, R * 0.045);
			for (let i = 0; i < n; i++) {
				const a = (i / n) * Math.PI * 2;
				ctx.fillStyle = C.steel;
				ctx.fillRect(cx + Math.cos(a) * R * 0.6 - q / 2, cy + Math.sin(a) * R * 0.6 - q / 2, q, q);
				ctx.strokeStyle = COLORS.ink;
				ctx.lineWidth = lineW(lw * 0.5);
				ctx.strokeRect(cx + Math.cos(a) * R * 0.6 - q / 2, cy + Math.sin(a) * R * 0.6 - q / 2, q, q);
			}
		},
	};
}

/**
 * S4-07 page 2: a schematic tree of his heart's arteries with the treated
 * place (a mesh mark) and other deposits marked by rings (FACTS F-123, the
 * disease remains). No region of the heart is marked as fed (AB-08).
 */
export function otherPlacesPicture() {
	return {
		key: 'other-places',
		draw(ctx, rect, panel) {
			floors(panel);
			const { cx, cy, s } = centreOf(rect);
			const lw = Math.max(3, panel ? panel.degPx(0.2) : 4);
			ctx.strokeStyle = C.bloodScarlet;
			ctx.lineCap = 'round';
			ctx.lineWidth = lineW(lw * 2);
			const seg = (pts) => {
				ctx.beginPath();
				pts.forEach(([x, y], i) => (i ? ctx.lineTo(cx + x * s, cy + y * s) : ctx.moveTo(cx + x * s, cy + y * s)));
				ctx.stroke();
			};
			seg([[-0.05, -0.42], [-0.08, -0.25], [-0.02, 0.05], [0.06, 0.42]]);
			seg([[-0.08, -0.25], [-0.32, -0.12], [-0.4, 0.2]]);
			seg([[-0.02, 0.05], [0.2, 0.1], [0.36, 0.3]]);
			seg([[-0.05, -0.42], [0.3, -0.36], [0.42, -0.05]]);
			// The treated place: a short mesh mark (hatched rectangle).
			const tx = cx - 0.045 * s;
			const ty = cy - 0.12 * s;
			ctx.strokeStyle = C.steel;
			ctx.lineWidth = lineW(lw * 0.6);
			ctx.strokeRect(tx - lw * 2, ty - lw * 3, lw * 4, lw * 6);
			ctx.beginPath();
			ctx.moveTo(tx - lw * 2, ty - lw * 3);
			ctx.lineTo(tx + lw * 2, ty + lw * 3);
			ctx.moveTo(tx + lw * 2, ty - lw * 3);
			ctx.lineTo(tx - lw * 2, ty + lw * 3);
			ctx.stroke();
			// Other deposits: yellow dots with outline rings.
			for (const [x, y] of [[-0.36, 0.05], [0.28, 0.2], [0.38, -0.2]]) {
				disc(ctx, cx + x * s, cy + y * s, lw * 1.2, C.lipid);
				ctx.strokeStyle = COLORS.cyan;
				ctx.lineWidth = lineW(lw * 0.7);
				ctx.beginPath();
				ctx.arc(cx + x * s, cy + y * s, lw * 2.6, 0, Math.PI * 2);
				ctx.stroke();
			}
		},
	};
}

/** S4-09: one strut (FACTS F-124: 8-10 red cells thick) on the wall with
 *  red cells beside it, at `pxPerUm` (the FOOT). */
export function strutInsetPicture({ pxPerUm, strutUm = 75, footPx = 0 }) {
	return {
		key: `strut-${pxPerUm.toFixed(3)}-${strutUm}-${Math.round(footPx)}`,
		draw(ctx, rect, panel) {
			floors(panel);
			const k = pxPerUm;
			const h = rect.h - footPx;
			const wallY = rect.y + h * 0.72;
			ctx.fillStyle = C.bloodHaze;
			ctx.fillRect(rect.x, rect.y, rect.w, wallY - rect.y);
			ctx.fillStyle = C.wallMilk;
			ctx.fillRect(rect.x, wallY, rect.w, rect.y + h - wallY);
			const sx = rect.x + rect.w * 0.35;
			const sw = strutUm * k;
			ctx.fillStyle = C.steel;
			ctx.fillRect(sx, wallY - sw * 0.7, sw, sw);
			const n = Math.ceil(strutUm / 7.8);
			for (let i = 0; i < n; i++) {
				const y = wallY - (i + 0.5) * 7.8 * k;
				ctx.fillStyle = C.rbcThick;
				ctx.beginPath();
				ctx.ellipse(sx + sw + 6 * k, y, 3.9 * k, 3.9 * k * 0.96, 0, 0, Math.PI * 2);
				ctx.fill();
				disc(ctx, sx + sw + 6 * k, y, 3.9 * k * 0.45, C.rbcThin);
			}
		},
	};
}

/* ----------------------------------------------------------------------- */
/* Scene 5 pictures                                                          */
/* ----------------------------------------------------------------------- */

/**
 * S5-01 story cards: 1 fat inside the wall, 2 a thin cap over a soft part,
 * 3 a crack with platelets, 4 a clot blocking the channel.
 */
export function storyCardPicture(n) {
	if (n === 1)
		return {
			key: 'story-1',
			draw(ctx, rect, panel) {
			floors(panel);
				const { cy } = centreOf(rect);
				ctx.fillStyle = C.bloodHaze;
				ctx.fillRect(rect.x, rect.y, rect.w, cy - rect.y);
				ctx.fillStyle = C.wallMilk;
				ctx.fillRect(rect.x, cy, rect.w, rect.y + rect.h - cy);
				const rnd = rng(5);
				for (let i = 0; i < 9; i++) disc(ctx, rect.x + rect.w * (0.1 + 0.8 * rnd()), cy + rect.h * (0.1 + 0.3 * rnd()), Math.max(3, rect.h * 0.035), C.lipid);
			},
		};
	return { ...clotStagePicture(n === 2 ? 0 : n === 3 ? 2 : 4), key: `story-${n}` };
}

/**
 * S5-04 page 1, the medic's log as drawn marks (SCENES S5-04): three rows,
 * each with its callout (S5-04.call.1-3) and its marks - the sentences
 * saved (4 boxes, filled when saved), the predictions (a diamond each,
 * filled when made), the kinds identified (red cell, platelet, white cell,
 * drawn solid when identified, dashed when not) - and the log code, its
 * words at BODY and its six digits at BIG (SCRIPT S5-04.tmpl.1).
 * @param {{ labels: string[][], summary: object, codeLine: string }} o
 */
export function logPicture({ labels, summary, codeLine }) {
	return {
		key: `log-${summary.saved}-${summary.predicted}-${summary.asked}-${summary.identified.join(',')}-${codeLine}`,
		draw(ctx, rect, panel) {
			floors(panel);
			const D = panel.degPx(1);
			const body = panel.font('BODY');
			const big = panel.font('BIG');
			const lw = Math.max(3, panel.degPx(0.15));
			const rowH = (rect.h - big.pitch * 1.1) / 3;
			ctx.font = body.css;
			const labelW = D * 1.5 + Math.max(...labels.flat().map((l) => ctx.measureText(l).width));
			const mark = D * 1.6;
			labels.forEach((lab, i) => {
				const y = rect.y + i * rowH;
				ctx.font = body.css;
				ctx.fillStyle = COLORS.text;
				ctx.textAlign = 'left';
				ctx.textBaseline = 'middle';
				lab.forEach((l, j) => ctx.fillText(l, rect.x + D * 0.5, y + rowH / 2 + (j - (lab.length - 1) / 2) * body.pitch));
				const x0 = rect.x + labelW;
				const my = y + rowH / 2;
				ctx.lineWidth = lineW(lw);
				ctx.strokeStyle = COLORS.text;
				if (i === 0)
					for (let k = 0; k < 4; k++) {
						const x = x0 + k * mark * 1.5;
						if (k < summary.saved) {
							ctx.fillStyle = COLORS.cyan;
							ctx.fillRect(x, my - mark / 2, mark, mark);
						}
						ctx.strokeRect(x, my - mark / 2, mark, mark);
					}
				else if (i === 1)
					for (let k = 0; k < Math.max(summary.asked, summary.predicted); k++) {
						const x = x0 + k * mark * 1.4 + mark / 2;
						ctx.beginPath();
						ctx.moveTo(x, my - mark / 2);
						ctx.lineTo(x + mark / 2, my);
						ctx.lineTo(x, my + mark / 2);
						ctx.lineTo(x - mark / 2, my);
						ctx.closePath();
						if (k < summary.predicted) {
							ctx.fillStyle = COLORS.cyan;
							ctx.fill();
						}
						ctx.stroke();
					}
				else
					['red', 'platelet', 'white'].forEach((kind, k) => {
						const x = x0 + k * mark * 2.2;
						const r = { x, y: my - mark, w: mark * 2, h: mark * 2 };
						if (summary.identified.includes(kind)) bloodKindPicture(kind).draw(ctx, r, panel);
						else {
							ctx.save();
							ctx.setLineDash(dashes(lw * 2, lw * 1.5));
							ctx.strokeStyle = COLORS.dim;
							ctx.beginPath();
							ctx.arc(x + mark, my, mark * 0.7, 0, Math.PI * 2);
							ctx.stroke();
							ctx.restore();
						}
					});
			});
			// The code: words at BODY, the digits at BIG.
			const at = codeLine.lastIndexOf(':');
			const words = codeLine.slice(0, at + 1);
			const digits = codeLine.slice(at + 1).trim();
			const y = rect.y + rect.h - big.pitch * 0.55;
			ctx.font = body.css;
			ctx.fillStyle = COLORS.text;
			ctx.textAlign = 'left';
			ctx.textBaseline = 'middle';
			ctx.fillText(words, rect.x + D * 0.5, y);
			const ww = ctx.measureText(words).width;
			ctx.font = big.css;
			ctx.fillText(digits, rect.x + D * 0.5 + ww + D, y);
		},
	};
}
