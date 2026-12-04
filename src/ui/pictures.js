/**
 * @file Drawn pictures for cards and figure pages (owner: lesson-designer;
 * look to be reviewed by cell-lookdev-artist). Every picture is a pure
 * canvas drawing: no image file, no text except digits where a card shows
 * a number (S0-01). Each returns { key, draw(ctx, rect, panel) } for the
 * layouts of src/ui/read-layouts.js and src/ui/layouts.js (figure page).
 * Colours: the art bible's palette rows (UI Cyan, Panel Text, Panel Text
 * Dim) and muted tissue tones; colour is never the only cue (UI-33).
 */
import { COLORS } from './text.js';
import { fontCss } from './font.js';

const TISSUE = '#c98f7d';
const PLATELET = '#d9d2c4';

function centreOf(rect) {
	return { cx: rect.x + rect.w / 2, cy: rect.y + rect.h / 2, s: Math.min(rect.w, rect.h) };
}

/** S0-01: a three-digit number at BIG size, centred on the card. */
export function numberPicture(n) {
	return {
		key: `num-${n}`,
		draw(ctx, rect, panel) {
			const big = panel.font('BIG');
			ctx.font = big.css;
			ctx.fillStyle = COLORS.text;
			ctx.textAlign = 'center';
			ctx.textBaseline = 'middle';
			ctx.fillText(String(n), rect.x + rect.w / 2, rect.y + rect.h / 2);
		},
	};
}

/** S0-01 "I cannot read it": a ring drawn three times, offset (a blur). */
export const blurPicture = {
	key: 'blur',
	draw(ctx, rect) {
		const { cx, cy, s } = centreOf(rect);
		ctx.lineWidth = Math.max(3, s * 0.05);
		for (const [dx, a] of [
			[-s * 0.06, 0.35],
			[s * 0.06, 0.35],
			[0, 0.9],
		]) {
			ctx.strokeStyle = `rgba(240, 237, 228, ${a})`;
			ctx.beginPath();
			ctx.arc(cx + dx, cy, s * 0.28, 0, Math.PI * 2);
			ctx.stroke();
		}
	},
};

/** S0-05 objects, each drawn at its own card size (not to one scale). */
export function objectPicture(kind) {
	return {
		key: `obj-${kind}`,
		draw(ctx, rect) {
			const { cx, cy, s } = centreOf(rect);
			ctx.lineWidth = Math.max(3, s * 0.04);
			ctx.strokeStyle = COLORS.text;
			ctx.fillStyle = '#6b6457';
			ctx.beginPath();
			if (kind === 'rice') {
				ctx.ellipse(cx, cy, s * 0.1, s * 0.045, -0.4, 0, Math.PI * 2);
				ctx.fillStyle = '#ece6d6';
				ctx.fill();
			} else if (kind === 'coin') {
				ctx.arc(cx, cy, s * 0.2, 0, Math.PI * 2);
				ctx.fillStyle = '#b59a5a';
				ctx.fill();
				ctx.stroke();
				ctx.beginPath();
				ctx.arc(cx, cy, s * 0.14, 0, Math.PI * 2);
				ctx.stroke();
			} else if (kind === 'plate') {
				ctx.ellipse(cx, cy, s * 0.42, s * 0.2, 0, 0, Math.PI * 2);
				ctx.fillStyle = '#d8d6cf';
				ctx.fill();
				ctx.stroke();
				ctx.beginPath();
				ctx.ellipse(cx, cy, s * 0.26, s * 0.12, 0, 0, Math.PI * 2);
				ctx.stroke();
			} else {
				const w = rect.w * 0.8;
				const top = cy - s * 0.12;
				ctx.fillStyle = '#8a6a4a';
				ctx.fillRect(cx - w / 2, top, w, s * 0.08);
				ctx.fillRect(cx - w / 2 + s * 0.04, top, s * 0.05, s * 0.36);
				ctx.fillRect(cx + w / 2 - s * 0.09, top, s * 0.05, s * 0.36);
			}
		},
	};
}

/**
 * S1-06 P1 cards: the artery cut across with platelets as dots.
 * where: 'wall' only at the wall, 'centre' only in the middle, 'all'
 * everywhere and a little more at the wall.
 */
export function crossSectionPicture(where) {
	return {
		key: `xs-${where}`,
		draw(ctx, rect) {
			const { cx, cy, s } = centreOf(rect);
			const R = s * 0.44;
			ctx.fillStyle = '#4a1612';
			ctx.beginPath();
			ctx.arc(cx, cy, R, 0, Math.PI * 2);
			ctx.fill();
			ctx.lineWidth = Math.max(4, s * 0.06);
			ctx.strokeStyle = TISSUE;
			ctx.stroke();
			ctx.fillStyle = PLATELET;
			let seed = where.length * 977;
			const rnd = () => {
				seed = (seed * 16807) % 2147483647;
				return seed / 2147483647;
			};
			const dot = (r, a) => {
				ctx.beginPath();
				ctx.arc(cx + r * Math.cos(a), cy + r * Math.sin(a), Math.max(2, s * 0.022), 0, Math.PI * 2);
				ctx.fill();
			};
			if (where === 'wall') for (let i = 0; i < 22; i++) dot(R * (0.84 + 0.06 * rnd()), rnd() * 6.283);
			else if (where === 'centre') for (let i = 0; i < 18; i++) dot(R * 0.45 * Math.sqrt(rnd()), rnd() * 6.283);
			else {
				for (let i = 0; i < 20; i++) dot(R * 0.8 * Math.sqrt(rnd()), rnd() * 6.283);
				for (let i = 0; i < 8; i++) dot(R * (0.84 + 0.06 * rnd()), rnd() * 6.283);
			}
		},
	};
}

/**
 * ONE segmented nucleus (F-022 as amended; bio review M-5, art notes): three
 * lobes joined by thin bridges 1-2 and 2-3. Pass 1 strokes lobes and
 * bridges together in the outline colour at twice the line width; pass 2
 * fills the same shapes, so the outline runs round the whole nucleus and
 * never round each lobe (which would read as three nuclei).
 * `s` is the size the lobes are measured against (lobe radii 0.085s x
 * 0.07s; bridges 0.03s wide with round caps): short bridges stay visible
 * between the lobes, so it reads as one nucleus in three parts.
 */
function lobedNucleus(ctx, cx, cy, s, lineW, outline, fill) {
	const lobes = [
		[-0.17, 0.05, 0.2],
		[0, -0.08, -0.3],
		[0.17, 0.04, 0.4],
	];
	const shape = () => {
		ctx.beginPath();
		for (const [dx, dy, rot] of lobes) {
			ctx.moveTo(cx + dx * s + 0.085 * Math.cos(rot) * s, cy + dy * s + 0.085 * Math.sin(rot) * s);
			ctx.ellipse(cx + dx * s, cy + dy * s, 0.085 * s, 0.07 * s, rot, 0, Math.PI * 2);
		}
	};
	const bridges = () => {
		ctx.beginPath();
		for (let i = 0; i < 2; i++) {
			ctx.moveTo(cx + lobes[i][0] * s, cy + lobes[i][1] * s);
			ctx.lineTo(cx + lobes[i + 1][0] * s, cy + lobes[i + 1][1] * s);
		}
	};
	ctx.save();
	ctx.lineCap = 'round';
	ctx.strokeStyle = outline;
	ctx.lineWidth = 2 * lineW;
	shape();
	ctx.stroke();
	ctx.lineWidth = 0.03 * s + 2 * lineW;
	bridges();
	ctx.stroke();
	ctx.fillStyle = fill;
	shape();
	ctx.fill();
	ctx.strokeStyle = fill;
	ctx.lineWidth = 0.03 * s;
	bridges();
	ctx.stroke();
	ctx.restore();
}

/** A kidney-shaped (indented) nucleus, the notch at the top (F-022:
 *  the monocyte's nucleus; SCRIPT S1-05.card.3). */
function kidneyPath(ctx, cx, cy, s) {
	ctx.beginPath();
	ctx.moveTo(cx - 0.24 * s, cy);
	ctx.bezierCurveTo(cx - 0.24 * s, cy + 0.27 * s, cx + 0.24 * s, cy + 0.27 * s, cx + 0.24 * s, cy);
	ctx.bezierCurveTo(cx + 0.24 * s, cy - 0.2 * s, cx + 0.09 * s, cy - 0.21 * s, cx, cy - 0.06 * s);
	ctx.bezierCurveTo(cx - 0.09 * s, cy - 0.21 * s, cx - 0.24 * s, cy - 0.2 * s, cx - 0.24 * s, cy);
	ctx.closePath();
}

/** S1-05 cards: a nucleus in its cell outline, 'lobed' (segmented, one
 *  nucleus) or 'kidney' (indented). */
export function nucleusPicture(shape) {
	return {
		key: `nuc-${shape}`,
		draw(ctx, rect, panel) {
			const { cx, cy, s } = centreOf(rect);
			const lw = Math.max(3, panel ? panel.degPx(0.15) : 3, s * 0.03);
			ctx.lineWidth = lw;
			ctx.strokeStyle = COLORS.dim;
			ctx.beginPath();
			ctx.arc(cx, cy, s * 0.42, 0, Math.PI * 2);
			ctx.stroke();
			if (shape === 'lobed') {
				lobedNucleus(ctx, cx, cy, s, lw, COLORS.text, '#6f5aa8');
			} else {
				kidneyPath(ctx, cx, cy, s);
				ctx.fillStyle = '#6f5aa8';
				ctx.fill();
				ctx.strokeStyle = COLORS.text;
				ctx.lineWidth = lw;
				ctx.stroke();
			}
		},
	};
}

/** S0-03 figure: a controller seen from above, its round thumb buttons
 *  outlined (the calm-view buttons). */
export const controllerPicture = {
	key: 'controller',
	draw(ctx, rect) {
		const { cx, cy, s } = centreOf(rect);
		ctx.lineWidth = Math.max(3, s * 0.025);
		ctx.strokeStyle = COLORS.dim;
		ctx.fillStyle = '#2a323b';
		ctx.beginPath();
		ctx.ellipse(cx, cy, s * 0.42, s * 0.36, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		ctx.beginPath();
		ctx.arc(cx - s * 0.16, cy - s * 0.04, s * 0.1, 0, Math.PI * 2);
		ctx.stroke();
		for (const [dx, dy] of [
			[0.1, 0.06],
			[0.22, -0.08],
		]) {
			ctx.fillStyle = COLORS.text;
			ctx.beginPath();
			ctx.arc(cx + dx * s, cy + dy * s, s * 0.06, 0, Math.PI * 2);
			ctx.fill();
			ctx.strokeStyle = COLORS.cyan;
			ctx.lineWidth = Math.max(4, s * 0.03);
			ctx.beginPath();
			ctx.arc(cx + dx * s, cy + dy * s, s * 0.09, 0, Math.PI * 2);
			ctx.stroke();
		}
	},
};

/** S0-04 figure: the patient card - a body outline with the chest marked,
 *  and the card's two labels (S0-04.card.1, .card.2) at BODY size. */
export function patientPicture(labels) {
	return {
		key: `patient-${labels.join('|')}`,
		draw(ctx, rect, panel) {
			const s = rect.h;
			const bx = rect.x + rect.w * 0.3;
			const top = rect.y + s * 0.06;
			ctx.lineWidth = Math.max(3, s * 0.02);
			ctx.strokeStyle = COLORS.dim;
			ctx.beginPath();
			ctx.arc(bx, top + s * 0.1, s * 0.08, 0, Math.PI * 2);
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(bx - s * 0.16, top + s * 0.22);
			ctx.lineTo(bx + s * 0.16, top + s * 0.22);
			ctx.lineTo(bx + s * 0.13, top + s * 0.62);
			ctx.lineTo(bx + s * 0.08, top + s * 0.88);
			ctx.moveTo(bx - s * 0.16, top + s * 0.22);
			ctx.lineTo(bx - s * 0.13, top + s * 0.62);
			ctx.lineTo(bx - s * 0.08, top + s * 0.88);
			ctx.stroke();
			// The pain in the centre of the chest (F-135; bio review m-6).
			ctx.strokeStyle = COLORS.cyan;
			ctx.lineWidth = Math.max(4, s * 0.025);
			ctx.beginPath();
			ctx.arc(bx, top + s * 0.34, s * 0.06, 0, Math.PI * 2);
			ctx.stroke();
			const body = panel.font('BODY');
			ctx.font = body.css;
			ctx.fillStyle = COLORS.text;
			ctx.textAlign = 'left';
			ctx.textBaseline = 'middle';
			labels.forEach((l, i) => ctx.fillText(l, rect.x + rect.w * 0.5, rect.y + s * (0.35 + 0.25 * i)));
		},
	};
}

/**
 * S1-05 figure: the scanned white cell (no stain) and the same kind on a
 * stained slide (flattened, larger, dyed), side by side, reduced by ONE
 * common factor `pxPerUm`, centred in the picture above its foot band
 * (`footPx`), so neither cell is cut by the frame (bio review m-2).
 * type: 'neutrophil' | 'monocyte'.
 */
export function stainPicture(type, pxPerUm, footPx = 0) {
	return {
		key: `stain-${type}-${pxPerUm.toFixed(3)}-${Math.round(footPx)}`,
		draw(ctx, rect, panel) {
			const cy = rect.y + (rect.h - footPx) / 2;
			const left = rect.x + rect.w * 0.3;
			const right = rect.x + rect.w * 0.7;
			// Floating: about 8 um, unstained, pale with a rough rim.
			const r1 = (8.3 / 2) * pxPerUm;
			ctx.fillStyle = '#ddd8cc';
			ctx.beginPath();
			for (let i = 0; i <= 48; i++) {
				const a = (i / 48) * Math.PI * 2;
				const rr = r1 * (1 + 0.04 * Math.sin(a * 9));
				const x = left + rr * Math.cos(a);
				const y = cy + rr * Math.sin(a);
				if (i === 0) ctx.moveTo(x, y);
				else ctx.lineTo(x, y);
			}
			ctx.fill();
			// On the slide: flattened, about 12 um, one dye tint (F-175 open).
			const r2 = (12 / 2) * pxPerUm;
			ctx.fillStyle = '#d7c6dc';
			ctx.beginPath();
			ctx.arc(right, cy, r2, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = '#5b3f86';
			if (type === 'monocyte') {
				ctx.beginPath();
				ctx.ellipse(right - r2 * 0.1, cy, r2 * 0.5, r2 * 0.36, 0.3, 0, Math.PI * 2);
				ctx.fill();
				ctx.fillStyle = '#d7c6dc';
				ctx.beginPath();
				ctx.arc(right + r2 * 0.35, cy - r2 * 0.05, r2 * 0.18, 0, Math.PI * 2);
				ctx.fill();
			} else {
				// ONE nucleus of three joined lobes (bio review M-5).
				const lw = Math.max(2, panel ? panel.degPx(0.15) : 2);
				lobedNucleus(ctx, right, cy, r2 * 2.0, lw / 2, '#3d2763', '#5b3f86');
			}
		},
	};
}

/**
 * S1-07 picture form: the boot render of the true-density shell (an
 * equal-angle band of fieldDeg[0] degrees) drawn into the figure rect,
 * with one red cell ringed at its true drawn size at the centre.
 */
export function shellPicture(picture) {
	return {
		key: 'shell-picture',
		draw(ctx, rect, panel) {
			ctx.drawImage(picture.canvas, rect.x, rect.y, rect.w, rect.h);
			const d = picture.foot.centreDepth;
			const cellRad = 2 * Math.atan(0.078 / d);
			const fieldRad = (picture.fieldDeg[0] * Math.PI) / 180;
			const ring = (cellRad / fieldRad) * rect.w;
			// UI-80: every drawn line >= 0.15 degree (QA m-15).
			const lw = Math.max(3, panel ? panel.degPx(0.2) : 5);
			ctx.strokeStyle = COLORS.cyan;
			ctx.lineWidth = lw;
			ctx.beginPath();
			ctx.arc(rect.x + rect.w / 2, rect.y + rect.h / 2, ring / 2 + lw, 0, Math.PI * 2);
			ctx.stroke();
		},
	};
}

/** Font helper for pictures that need digits outside a panel. */
export function digitFont(px) {
	return fontCss(px, 700);
}
