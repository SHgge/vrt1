/**
 * @file Pictures and symbols of route V (owner: lesson-designer; T-008
 * Wave B2; SCENES V.6). No words: every word is SCRIPT's, on the panel.
 *
 *   neighbourCardPicture(kind)   V3-02 cards 'red' | 'white' | 'platelet',
 *                                drawn at ONE magnification so the size
 *                                question has a true answer (SCENES V.6:
 *                                "true size ratios, or the question has no
 *                                true answer"): red cell 7.8 um across
 *                                (F-001 / the pod's 7.8 um), a white cell in
 *                                flowing blood 7 um (F-020: about 6-8 um,
 *                                about as wide as a red cell), a resting
 *                                platelet 3.6 x 1.0 um seen a little tilted
 *                                (F-017 lesson model). Proposed for bio.
 *   STAIRS_SYMBOL, BALLOON_SYMBOL   symbol faces of the control-slot buttons
 *                                (src/scenes/instruments.js createSymbolButton)
 */

/** ART_BIBLE C.1 (the same values as src/ui/story-pictures.js). */
const C = Object.freeze({
	rbcThin: '#F0D8C5',
	rbcThick: '#D4805A',
	platelet: '#BDB9B0',
	leuko: '#DAD9D2',
	shade: '#A99C8E',
	text: '#F0EDE4',
});

/** Sizes in micrometres (FACTS F-017, F-020; the red cell 7.8 um). */
export const NEIGHBOUR_UM = Object.freeze({ red: 7.8, white: 7.0, platelet: 3.6, plateletThick: 1.0 });

/** The picture of one card; the scale is the same on all three (the red
 *  cell fills 70 % of the card's short side). */
export function neighbourCardPicture(kind) {
	return {
		key: `u02-neighbour-${kind}`,
		draw(ctx, rect, panel) {
			const cx = rect.x + rect.w / 2;
			const cy = rect.y + rect.h / 2;
			const s = Math.min(rect.w, rect.h);
			const pxPerUm = (s * 0.7) / NEIGHBOUR_UM.red;
			const lw = Math.max(2, panel ? panel.degPx(0.15) : 3);
			ctx.lineWidth = lw;
			ctx.strokeStyle = C.shade;
			if (kind === 'red') {
				const r = (NEIGHBOUR_UM.red / 2) * pxPerUm;
				ctx.fillStyle = C.rbcThick;
				ctx.beginPath();
				ctx.arc(cx, cy, r, 0, Math.PI * 2);
				ctx.fill();
				ctx.fillStyle = C.rbcThin;
				ctx.beginPath();
				ctx.arc(cx, cy, r * 0.45, 0, Math.PI * 2);
				ctx.fill();
				return;
			}
			if (kind === 'white') {
				const r = (NEIGHBOUR_UM.white / 2) * pxPerUm;
				ctx.fillStyle = C.leuko;
				ctx.beginPath();
				for (let i = 0; i <= 72; i++) {
					const a = (i / 72) * Math.PI * 2;
					const rr = r * (1 + 0.05 * Math.sin(a * 11));
					ctx.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a));
				}
				ctx.fill();
				ctx.stroke();
				return;
			}
			// platelet: a lens 3.6 um across, tilted so its face shows
			const a = (NEIGHBOUR_UM.platelet / 2) * pxPerUm;
			const b = Math.max(a * 0.45, (NEIGHBOUR_UM.plateletThick / 2) * pxPerUm);
			ctx.fillStyle = C.platelet;
			ctx.beginPath();
			ctx.ellipse(cx, cy, a, b, -0.35, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
		},
	};
}

/** V4-06: three steps and an arrow up (the stairs). */
export function STAIRS_SYMBOL(ctx, s) {
	ctx.strokeStyle = C.text;
	ctx.lineWidth = s * 0.06;
	ctx.lineJoin = 'round';
	ctx.lineCap = 'round';
	ctx.beginPath();
	ctx.moveTo(s * 0.18, s * 0.78);
	ctx.lineTo(s * 0.38, s * 0.78);
	ctx.lineTo(s * 0.38, s * 0.6);
	ctx.lineTo(s * 0.58, s * 0.6);
	ctx.lineTo(s * 0.58, s * 0.42);
	ctx.lineTo(s * 0.78, s * 0.42);
	ctx.lineTo(s * 0.78, s * 0.24);
	ctx.stroke();
	ctx.beginPath();
	ctx.moveTo(s * 0.24, s * 0.5);
	ctx.lineTo(s * 0.44, s * 0.3);
	ctx.moveTo(s * 0.32, s * 0.28);
	ctx.lineTo(s * 0.45, s * 0.29);
	ctx.lineTo(s * 0.44, s * 0.42);
	ctx.stroke();
}

/** V6-01 / V6-02: a balloon on its wire (hold to inflate). */
export function BALLOON_SYMBOL(ctx, s) {
	ctx.strokeStyle = C.text;
	ctx.fillStyle = '#9fb7c9';
	ctx.lineWidth = s * 0.05;
	ctx.lineCap = 'round';
	ctx.beginPath();
	ctx.moveTo(s * 0.1, s * 0.5);
	ctx.lineTo(s * 0.9, s * 0.5);
	ctx.stroke();
	ctx.beginPath();
	ctx.ellipse(s * 0.5, s * 0.5, s * 0.24, s * 0.12, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();
}
