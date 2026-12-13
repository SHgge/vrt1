/**
 * @file Route V4 pictures and pictograms (T-010, D-053 / D-054; owner of the
 * look: cell-lookdev-artist; ART_BIBLE V.14.4). Everything is drawn in code
 * (no image file), once, into canvases the UI owns; no words: every word is
 * SCRIPT's, on the panel (the embolus picture leaves a slot for «Загвар»).
 *
 *   embolusPicture()              W6-02 (5c) still drawing, the picture
 *                                 contract of src/ui/u02-pictures.js
 *                                 ({ key, draw(ctx, rect, panel) }) plus
 *                                 labelSlot(rect) for the «Загвар» plate
 *   drawV4Icon(ctx, name, x, y, s)  one pictogram in an s x s square:
 *                                 RISK_ICONS (10 cards, bio teacher-spec
 *                                 part 3), HABIT_ICONS (4, H1-H5)
 *   drawStepChip(ctx, n, state, x, y, s)  step chips 1-5: 'todo' (thin
 *                                 ring), 'now' (thick ring), 'done' (filled,
 *                                 drawn tick): never colour alone (UI-33)
 *   createV4IconAtlas(cell)       ONE canvas with all of them (8 x 4 cells,
 *                                 96 px: 768 x 384, 1.1 MiB RGBA, under the
 *                                 2 MiB upload rule) and cellOf(name)
 *
 * Colours: the V4 Lagoon UI palette (V4-DESIGN-SPEC 4.3) for pictograms;
 * never red, yellow / orange or plum in a pictogram (they carry meaning in
 * the tissue); Mint only on the habit cards (health), never on a risk card
 * or a step chip (bio teacher-spec 1.3 item 4). The embolus drawing uses the
 * tissue palette (ART_BIBLE C.1, K.6), muted, nothing gory.
 */
import { FONT_STACK } from '../ui/font.js';

/** V4 Lagoon (UI) and the tissue rows the embolus drawing needs (sRGB). */
const C = Object.freeze({
	ink: '#1B2530',
	accent: '#0E6E7A',
	mint: '#57C79B',
	mintDeep: '#1F7A5C',
	card: '#E4E0D8',
	white: '#F7F5F0',
	muscle: '#8E3A2F',
	wall: '#EDE6DA',
	lining: '#ECC9BD',
	blood: '#A33A30',
	core: '#E0AE38',
	cap: '#F0DCD3',
	clot: '#64140F',
	clotHead: '#C6C1B6',
	pale: '#CFC6B8',
});

/** The ten risk cards (bio teacher-spec part 3; F-219..F-221) and the four
 *  habit cards (part 5.3 H1, H3, H4, H5). */
export const RISK_ICONS = Object.freeze(['smoke', 'alcohol', 'pressure', 'cholesterol', 'diabetes', 'inactive', 'diet', 'weight', 'age', 'family']);
export const HABIT_ICONS = Object.freeze(['move', 'noSmoke', 'fruit', 'share']);

const TAU = Math.PI * 2;

/** The pictograms as path strings in a 100 x 100 square: M / L / Q as in
 *  SVG (absolute), C x y r a circle, A x y r a0 a1 an arc (degrees), R x y
 *  w h r a rounded box; S / s / t stroke (ink / accent / mint deep), f / g /
 *  h fill (accent / mint / mint deep), each ending its path. */
const CIG = 'R18 62 50 11 2SR54 62 14 11 2f';
const ICON = {
	smoke: CIG + 'M66 52Q58 42 66 32Q74 22 66 12M78 52Q70 42 78 32Q86 22 78 12s',
	alcohol: 'M30 12L30 30Q18 38 18 50L18 88L50 88L50 50Q50 38 38 30L38 12M60 50L84 50L80 88L64 88L60 50SR22 56 24 18 2f',
	pressure: 'A50 62 36 180 360M14 62L86 62M20 62L14 62M28.8 40.8L24.5 36.5M50 32L50 26M71.2 40.8L75.5 36.5M80 62L86 62SM50 62L72 42sC50 62 5fM30 84L70 84S',
	cholesterol: 'M8 36L92 36M8 74L92 74SC22 50 5.5C36 62 5.5C50 48 5.5C64 60 5.5C78 50 5.5fM50 26L50 6M42 14L50 6L58 14S',
	diabetes: 'M30 14Q10 44 12 56Q14 74 30 74Q46 74 48 56Q50 44 30 14SR56 30 32 54 6SR62 38 20 16 2f',
	inactive: 'M10 50L10 82M90 50L90 82R10 50 80 20 6M20 50L24 26L76 26L80 50SR30 6 40 12 2f',
	diet: 'M32 30L26 88L74 88L68 30Q50 6 32 30SC44 22 2.5C56 22 2.5C50 16 2.5fM30 50L70 50s',
	weight: 'R12 20 76 66 14SA50 52 18 198 342sM50 52L60 38S',
	age: 'M24 10L76 10M24 90L76 90M30 10Q30 42 50 50Q70 42 70 10M30 90Q30 58 50 50Q70 58 70 90SM38 84Q50 64 62 84f',
	family: 'M30 32L70 32M50 32L50 66SC24 26 12C76 26 12SC50 76 13f',
	move: 'C60 16 8hM56 30L46 56L62 72L56 92M46 56L30 74L14 72M30 42L52 34L66 48L84 44S',
	noSmoke: CIG + 'M66 52Q58 42 66 32Q74 22 66 12M78 52Q70 42 78 32Q86 22 78 12SC50 50 42M20 20L80 80t',
	fruit: 'M50 30Q22 14 16 46Q18 86 50 86Q82 86 84 46Q78 14 50 30SM50 30Q52 16 62 8SM56 20Q74 6 82 16Q70 28 56 20g',
	share: 'M12 46L50 12L88 46M20 40L20 88L80 88L80 40SM50 80Q24 60 34 50Q44 42 50 54Q56 42 66 50Q76 60 50 80g',
};

/** One pictogram in an s x s square (stroke icons, line 6 % of the square,
 *  round ends). */
export function drawV4Icon(ctx, name, x, y, s) {
	const k = s / 100;
	const col = { S: C.ink, s: C.accent, t: C.mintDeep, f: C.accent, g: C.mint, h: C.mintDeep };
	ctx.save();
	ctx.lineWidth = s * 0.06;
	ctx.lineCap = ctx.lineJoin = 'round';
	ctx.beginPath();
	for (const [, c, a] of ICON[name].matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
		const n = a.trim() ? a.trim().split(' ').map(Number) : [];
		const X = (i) => x + n[i] * k;
		const Y = (i) => y + n[i + 1] * k;
		if (c === 'M') ctx.moveTo(X(0), Y(0));
		else if (c === 'L') ctx.lineTo(X(0), Y(0));
		else if (c === 'Q') ctx.quadraticCurveTo(X(0), Y(0), X(2), Y(2));
		else if (c === 'R') ctx.roundRect(X(0), Y(0), n[2] * k, n[3] * k, n[4] * k);
		else if (c === 'C' || c === 'A') {
			const a0 = c === 'A' ? (n[3] * Math.PI) / 180 : 0;
			const r = n[2] * k;
			ctx.moveTo(X(0) + r * Math.cos(a0), Y(0) + r * Math.sin(a0));
			ctx.arc(X(0), Y(0), r, a0, c === 'A' ? (n[4] * Math.PI) / 180 : TAU);
		} else {
			if ('Sst'.includes(c)) {
				ctx.strokeStyle = col[c];
				ctx.stroke();
			} else {
				ctx.fillStyle = col[c];
				ctx.fill();
			}
			ctx.beginPath();
		}
	}
	ctx.restore();
}

/** A step chip: the number in a drawn circle; 'todo' thin ring, 'now'
 *  thick ring, 'done' filled with a drawn tick (a neutral progress mark:
 *  Accent Deep, never Mint, no glow; bio 1.3 item 4). */
export function drawStepChip(ctx, n, state, x, y, s) {
	const r = s * 0.42;
	const cx = x + s / 2;
	const cy = y + s / 2;
	ctx.save();
	ctx.beginPath();
	ctx.arc(cx, cy, r, 0, TAU);
	ctx.fillStyle = state === 'done' ? C.accent : C.white;
	ctx.fill();
	ctx.lineWidth = s * (state === 'now' ? 0.12 : 0.05);
	ctx.strokeStyle = C.accent;
	ctx.stroke();
	if (state === 'done') {
		ctx.beginPath();
		ctx.moveTo(cx - r * 0.45, cy + r * 0.02);
		ctx.lineTo(cx - r * 0.1, cy + r * 0.36);
		ctx.lineTo(cx + r * 0.5, cy - r * 0.34);
		ctx.lineWidth = s * 0.09;
		ctx.lineCap = ctx.lineJoin = 'round';
		ctx.strokeStyle = C.white;
		ctx.stroke();
	} else {
		ctx.fillStyle = C.ink;
		ctx.font = `700 ${Math.round(s * 0.46)}px ${FONT_STACK}`;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText(String(n), cx, cy + s * 0.02);
	}
	ctx.restore();
}

/** All pictograms and chips in ONE canvas, drawn once (8 x 4 cells). */
export function createV4IconAtlas(cell = 96) {
	const canvas = document.createElement('canvas');
	canvas.width = 8 * cell;
	canvas.height = 4 * cell;
	const ctx = canvas.getContext('2d');
	const names = [...RISK_ICONS, ...HABIT_ICONS];
	for (const st of ['todo', 'now', 'done']) for (let n = 1; n <= 5; n++) names.push(`step${n}-${st}`);
	const cells = {};
	const pad = cell * 0.1;
	names.forEach((name, i) => {
		const x = (i % 8) * cell;
		const y = Math.floor(i / 8) * cell;
		cells[name] = { x, y, s: cell, u0: x / canvas.width, v0: 1 - (y + cell) / canvas.height, u1: (x + cell) / canvas.width, v1: 1 - y / canvas.height };
		const st = name.match(/^step(\d)-(\w+)$/);
		if (st) drawStepChip(ctx, Number(st[1]), st[2], x + pad, y + pad, cell - 2 * pad);
		else drawV4Icon(ctx, name, x + pad, y + pad, cell - 2 * pad);
	});
	return { canvas, cells, cellOf: (name) => cells[name] };
}

/**
 * W6-02 (5c, optional, after the heart attack; bio teacher-spec 2.1, F-190):
 * the clot at the crack on the artery on the heart's surface, a small piece
 * broken off it carried on by the flow (a dotted path), and the same piece
 * stuck in a tiny vessel INSIDE the muscle, with a small paler patch beyond
 * it. A model, not to scale (the «Загвар» plate goes in labelSlot). Muted
 * tissue colours; no drip, no spray, nothing gory.
 */
export function embolusPicture() {
	const slot = (rect) => ({ x: rect.x + rect.w * 0.02, y: rect.y + rect.h * 0.02, w: rect.w * 0.26, h: rect.h * 0.13 });
	return {
		key: 'v4-embolus',
		labelSlot: slot,
		draw(ctx, rect, panel) {
			const s = Math.min(rect.w / 1.6, rect.h);
			const x0 = rect.x + (rect.w - 1.6 * s) / 2;
			const y0 = rect.y + (rect.h - s) / 2;
			const X = (u) => x0 + u * s;
			const Y = (v) => y0 + v * s;
			// angular sizes on the panel (UI-80: every stroke >= 0.15 degree,
			// every dash and gap >= 0.5 degree); without a panel, 0.15 deg = s * 0.012
			const deg = (d) => (panel ? panel.degPx(d) : (s * 0.012 * d) / 0.15);
			const lw = Math.max(2, deg(0.15));
			ctx.save();
			ctx.lineCap = ctx.lineJoin = 'round';
			// the heart muscle (below the surface artery), faint fibres: at the
			// minimum line width (never thinner: a sub-2-px line shimmers), so
			// fewer and fainter than a fine hatch would be, to keep the page light
			ctx.beginPath();
			ctx.roundRect(X(0.04), Y(0.34), 1.52 * s, 0.62 * s, 0.05 * s);
			ctx.fillStyle = C.muscle;
			ctx.fill();
			ctx.save();
			ctx.clip();
			ctx.strokeStyle = 'rgba(255,235,225,0.09)';
			ctx.lineWidth = lw;
			for (let k = -4; k < 11; k++) {
				ctx.beginPath();
				ctx.moveTo(X(0.15 * k), Y(0.34));
				ctx.quadraticCurveTo(X(0.15 * k + 0.12), Y(0.7), X(0.15 * k + 0.32), Y(0.98));
				ctx.stroke();
			}
			// the small paler patch the blocked tiny vessel fed
			ctx.beginPath();
			ctx.ellipse(X(1.24), Y(0.86), 0.12 * s, 0.07 * s, 0.4, 0, TAU);
			ctx.fillStyle = 'rgba(207,198,184,0.55)';
			ctx.fill();
			ctx.restore();
			// the artery on the surface: wall, channel, a branch diving into the muscle
			const tube = (w, col) => {
				ctx.strokeStyle = col;
				ctx.lineWidth = w;
				ctx.beginPath();
				ctx.moveTo(X(0.98), Y(0.3));
				ctx.bezierCurveTo(X(1.06), Y(0.38), X(1.1), Y(0.48), X(1.12), Y(0.58));
				ctx.stroke();
				ctx.lineWidth = w * 1.8;
				ctx.beginPath();
				ctx.moveTo(X(0.04), Y(0.28));
				ctx.lineTo(X(1.56), Y(0.28));
				ctx.stroke();
			};
			ctx.lineCap = 'butt';
			tube(0.11 * s, C.wall);
			tube(0.072 * s, C.blood);
			// the branch narrows into a tiny vessel inside the muscle
			ctx.beginPath();
			ctx.moveTo(X(1.12), Y(0.56));
			ctx.lineTo(X(1.17), Y(0.84));
			ctx.lineWidth = 0.06 * s;
			ctx.strokeStyle = C.wall;
			ctx.stroke();
			ctx.lineWidth = 0.025 * s;
			ctx.strokeStyle = C.blood;
			ctx.stroke();
			ctx.lineCap = 'round';
			// the plaque under the lining, its crack and the clot on it
			ctx.beginPath();
			ctx.ellipse(X(0.42), Y(0.36), 0.2 * s, 0.07 * s, 0, Math.PI, TAU);
			ctx.fillStyle = C.core;
			ctx.fill();
			ctx.lineWidth = lw;
			ctx.strokeStyle = C.cap;
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(X(0.36), Y(0.29));
			ctx.bezierCurveTo(X(0.4), Y(0.22), X(0.5), Y(0.2), X(0.58), Y(0.26));
			ctx.lineTo(X(0.6), Y(0.3));
			ctx.closePath();
			ctx.fillStyle = C.clot;
			ctx.fill();
			ctx.beginPath();
			ctx.ellipse(X(0.42), Y(0.27), 0.04 * s, 0.025 * s, 0, 0, TAU);
			ctx.fillStyle = C.clotHead;
			ctx.fill();
			// the piece's way: dashed, from the clot along the flow into the branch
			// (dash 0.5 and gap 0.6 degree with butt ends, so both read at >= 0.5)
			ctx.setLineDash([deg(0.5), deg(0.6)]);
			ctx.lineCap = 'butt';
			ctx.lineWidth = lw;
			ctx.strokeStyle = C.white;
			ctx.beginPath();
			ctx.moveTo(X(0.64), Y(0.27));
			ctx.lineTo(X(0.96), Y(0.27));
			ctx.bezierCurveTo(X(1.08), Y(0.36), X(1.12), Y(0.56), X(1.15), Y(0.74));
			ctx.stroke();
			ctx.setLineDash([]);
			ctx.lineCap = 'round';
			// the piece on its way and where it stuck (the same small piece)
			for (const [u, v] of [[0.8, 0.28], [1.152, 0.765]]) {
				ctx.beginPath();
				ctx.ellipse(X(u), Y(v), 0.026 * s, 0.018 * s, 0.6, 0, TAU);
				ctx.fillStyle = C.clot;
				ctx.fill();
			}
			// the flow's direction (ink, outside the vessel)
			ctx.strokeStyle = C.ink;
			ctx.lineWidth = lw;
			ctx.beginPath();
			ctx.moveTo(X(0.7), Y(0.1));
			ctx.lineTo(X(0.94), Y(0.1));
			ctx.moveTo(X(0.9), Y(0.07));
			ctx.lineTo(X(0.94), Y(0.1));
			ctx.lineTo(X(0.9), Y(0.13));
			ctx.stroke();
			ctx.restore();
		},
	};
}
