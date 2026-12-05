/**
 * @file Palette and scale constants of the art bible (owner: cell-lookdev-artist).
 *
 * Colours: docs/art/ART_BIBLE.md part C.1 (sRGB hex, the LIT side of a
 * surface under the lamp). Sizes: docs/content/FACTS.md F-143 / F-144 /
 * S1 D.6 in scene metres at 20,000x. Nothing here is student-facing text.
 * Shapes and sizes are FACTS', not the artist's: change a number here only
 * together with its row.
 */
import * as THREE from 'three';

/** sRGB hex values of ART_BIBLE C.1 / C.3 (hypotheses for look-dev). */
export const PALETTE = Object.freeze({
	lampWhite: 0xfff4e6,
	wallMilk: 0xede6da,
	wallShade: 0xa99c8e,
	plasmaAmber: 0xe3c894,
	bloodHaze: 0x831914,
	bloodScarlet: 0xa8201a,
	rbcThin: 0xf0d8c5,
	rbcThick: 0xd4805a,
	plateletGrey: 0xbdb9b0,
	leukoPearl: 0xdad9d2,
	uiCyan: 0x62d6e8,
	glassCalm: 0x2c2a2e,
});

/** A palette entry as a linear-space THREE.Color (for shader uniforms). */
export function linearColor(hex) {
	return new THREE.Color().setHex(hex, THREE.SRGBColorSpace);
}

/**
 * Base colour back-solved from a LIT palette value (ART B.3: palette values
 * describe the lit side under the lamp): the linear colour divided by the
 * lamp's colour, so that the warm lamp is not counted twice.
 */
export function litAlbedo(hex) {
	const lamp = linearColor(PALETTE.lampWhite);
	const c = linearColor(hex);
	return c.setRGB(c.r / lamp.r, c.g / lamp.g, c.b / lamp.b);
}

/** Scene metres per micrometre at 20,000x (F-143: 1 m = 50 um). */
export const M_PER_UM = 0.02;
/** Magnification of the cell scenes (F-143). */
export const MAGNIFICATION = 20000;

/** Sizes in scene metres (F-002, F-003, F-017, F-020, F-144; S1 D.6). */
export const SIZES = Object.freeze({
	/** Red cell: diameter 7.8 um, rim 2.5 um, centre / rim 0.55 (F-002, F-003). */
	rbcDiameter: 7.8 * M_PER_UM,
	rbcRim: 2.5 * M_PER_UM,
	rbcDimpleRatio: 0.55,
	/** Healthy diameter range 7.5-8.7 um (F-002): per-instance scale bounds. */
	rbcDiameterMin: 7.5 * M_PER_UM,
	rbcDiameterMax: 8.7 * M_PER_UM,
	/** Resting platelet, lesson model 3.6 x 1.0 um (F-017). */
	plateletWidth: 3.6 * M_PER_UM,
	plateletThickness: 1.0 * M_PER_UM,
	/** White cells floating (F-020; S1 D.6 model values): two size classes. */
	neutrophil: 8.3 * M_PER_UM,
	monocyte: 8.0 * M_PER_UM,
	lymphocyte: 6.5 * M_PER_UM,
	/** Lumen radius of the lesson artery, 3.0 mm -> 30 m (F-145). */
	lumenRadius: 30,
	/** Design eye above the wall (ART A.3, UI_RULES; binding). */
	eyeAboveWall: 1.2,
	/** Keep-out radius round the head (RC-09). */
	keepOut: 0.75,
});

/** Update 01 rows of ART_BIBLE K.1.5 and K.6 (sRGB hex, lit side; hyp.
 *  until the side-by-side sheet). Room colours never use yellow, red or
 *  cyan (K.1.5); exhibits use the tissue palette plus these. */
export const U01_PALETTE = Object.freeze({
	// room (K.1.5)
	roomPlaster: 0xd9d3c7,
	roomCeiling: 0xe3ded4,
	roomPanelNavy: 0x2f3a4e,
	floorLino: 0x8c857b,
	tableBeech: 0xc4a47c,
	tableEdge: 0x3a332c,
	standGraphite: 0x2b3138,
	satinSteel: 0x9aa1a8,
	windowFrame: 0xe6e3dc,
	skyPane: 0xe4eaee,
	// exhibits (K.6, K.2.2)
	myocardium: 0x8e3a2f,
	atrium: 0x7e3329,
	grooveFat: 0xe6cf96,
	coronaryPaint: 0xd24a3c,
	greatVessel: 0xd6b8a4,
	modelCap: 0xbfb8ac,
	scarPale: 0xcfc6b8,
	overlayHatch: 0xede6da,
	muscleDusk: 0x6e5560,
	elasticModel: 0x8e6f6a,
	chamberVoid: 0x232630,
	lensDeep: 0x5a110e,
	mediaRose: 0xc98c86,
	adventitiaLinen: 0xd6cbb6,
	stentAlloy: 0xc6c9cb,
});
