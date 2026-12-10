/**
 * @file Update 02 layout numbers in code (owner: xr-interaction-engineer;
 * T-008 Wave B; UI_RULES part V, UI-149..UI-158, J.17).
 *
 * ONE source in code for the body room (UI-151), the levels L0..L4
 * (UI-153, UI-158), the far-wall logo (UI-154), the console badge (UI-155), the
 * ECG trace on the monitor (UI-157) and the pod's diameter (J.17 ruling 6).
 *
 * Frame: the SEAT FRAME of src/core/layout.js (E = (0, 1.20, 0), -Z
 * forward, +X right). "D" is a HORIZONTAL distance from E.
 *
 * Body frame (E-004, tools/blender/body.py, `Body_Shell`): metres, Y up,
 * +Z = the body's front (it faces the student), +X = the body's LEFT (the
 * student's right), soles at y 0, x 0 the midline, z 0 the chest mid-depth
 * at heart level. Placed in the seat frame WITHOUT rotation: body +Z is
 * seat +Z (towards E).
 *
 * Nothing here allocates per frame; the helpers are for set-up and reports.
 */
import * as THREE from 'three';

import { EYE_Y, SHELL_RADIUS } from './layout.js';
import { ECG as SIM_ECG } from '../sim/params.js';

const DEG = Math.PI / 180;

/**
 * The body room (UI-151 as re-ruled in J.17 ruling 2). The E-004 heart
 * centre is 1.274 m above the soles (0.749 H, not the 0.71 H planned), so
 * the plinth drops from 0.13 to 0.06 m to keep the heart at +3.9:
 * plinth = E + D tan(3.9) - heartY = 1.20 + 1.99 x 0.0682 - 1.274 = 0.062.
 */
export const BODY = Object.freeze({
	/** Horizontal distance of the body frame origin (chest mid-depth). */
	D: 2.0,
	/** Plinth height (J.17 ruling 2; allowed 0.05-0.08). */
	plinthM: 0.06,
	/** Plinth footprint (art may restyle; the top is the soles' height). */
	plinthRadiusM: 0.36,
	heightM: 1.7,
	/** UI-151 band for the heart centre from E (degrees). */
	heartElev: [3, 5],
	/** Default heart numbers in the BODY frame (E-004 report; the art
	 *  passes the measured ones from the in-body heart): centre, box, and
	 *  the plaque spot on the LAD (estimate until the GLB locator is read). */
	heart: Object.freeze({
		centre: Object.freeze([0.018, 1.274, 0.01]),
		min: Object.freeze([-0.045, 1.197, -0.04]),
		max: Object.freeze([0.082, 1.351, 0.062]),
		spot: Object.freeze([0.035, 1.31, 0.055]),
	}),
});

/** UI-151 heart proxy (still, in front of the body, wins the ray). */
export const HEART_PROXY = Object.freeze({
	/** Size at L0 (degrees); at L1 / L2 the heart's angular box + margin. */
	sizeDeg: 5,
	marginDeg: 0.5,
	/** In front of the nearest heart point by at least this much (m). */
	frontM: 0.08,
	/** Never farther than this (UI-120 distance 1.0-2.0 m). */
	maxD: 1.9,
	minD: 1.0,
	/** V1-01 `Body_Artery_Exit`: the great arteries leaving the heart's top. */
	exitDeg: [4, 3.5],
});

/** UI-154 logo on the far wall; UI-155 badge on the console. */
export const LOGO = Object.freeze({ yaw: 36, elev: 15, sizeDeg: 10, D: 4.5, frameDeg: 0.25, maxChannel: 240 });
/** T-009 (D-047 (3): the console ring is gone at L0-L3): the badge stands on
 *  the still UI layer (`UI_Far`, built on the 1.25 m shell `R`, so 1.70 m in
 *  the room and 1.25 m in the pod), bottom right UNDER the bar's row (bar
 *  -23.5..-19.5; its top -25.25: 1.75 below), beyond the card / strip
 *  columns (|yaw| <= 30.5) and "Skip step" (yaw <= 20); facing E; no plate,
 *  so it never reads as a fourth control. Not mirrored (UI-155). */
export const BADGE = Object.freeze({ yaw: 33, elev: -27, sizeDeg: 3.5, R: SHELL_RADIUS, maxChannel: 208 });
/** T-009 (V3.1 W6-W8): the way-out ring `Body_Return` at L2: on the
 *  READ-OUT side (mirrored with the hand, `sd` = -controlSide), clear of
 *  the heart at L2 (box |yaw| <= 7.7), the monitor (|yaw| >= 22) and the
 *  legend; inside the target band (|yaw| <= 21, elevation <= 12). Its L3
 *  twin `Section_Heart` stands at RING_SECTION (J.20 ruling 10). */
export const RING_OUT = Object.freeze({ yaw: 17, elev: 8, sizeDeg: 5, D: 1.6 });
/** D-048 (deep slate room): the floor pool round the plinth and the plinth
 *  colour (ART_BIBLE V.1.4 as amended; render sets clear / fog #1D2733). */
export const FLOOR_POOL = Object.freeze({ radiusM: 3.2, inner: '#313D4B', rim: '#1D2733', innerShare: 0.35, plinth: 0x5c6773 });
/** D-045: route V's UI layer (`UI_Far`, src/scenes/stage.js): built on the
 *  1.25 m shell, scaled by `scale` about E, so every panel, the bar, the
 *  strip, the monitor and the instruments stand at `shellM` with their
 *  degrees unchanged. 1.70 m: nearer than the body at every level (chest
 *  skin >= ZOOM.skinMinD 1.8 m at L1). L0-L3 only: inside the pod (L4)
 *  the layer is back at scale 1 (src/scenes/u02-world.js; J.19 ruling 5). */
export const FAR_UI = Object.freeze({ shellM: 1.7, scale: 1.7 / SHELL_RADIUS });
export const LOGO_URL = 'assets/brand/octolearn-london-school.jpeg';

/**
 * The levels (UI-153, UI-158; ART_BIBLE V.9.4.1). `factor` is the drawn
 * magnification of the BODY WORLD round the still student; `heartD` the
 * horizontal distance of the heart centre. L3 (cutaway) and L4 (ride) are
 * not body placements: their M comes from the cutaway (40x, K.2) and the
 * pod (`rideMagnification`).
 */
export const LEVELS = Object.freeze([
	Object.freeze({ id: 'L0', name: 'body', factor: 1, heartD: null }),
	Object.freeze({ id: 'L1', name: 'chest', factor: 2.5, heartD: 2.0 }),
	// D-049 (J.20 ruling 11): the heart at L2 nearer, 2.8 -> 2.3 m (1.22x
	// larger); L1 stays (its chest skin is at the 1.8 m floor, ZOOM.skinMinD).
	Object.freeze({ id: 'L2', name: 'lad', factor: 5, heartD: 2.3 }),
	Object.freeze({ id: 'L3', name: 'cutaway', factor: 40, heartD: null }),
	Object.freeze({ id: 'L4', name: 'ride', factor: null, heartD: null }),
]);

/** UI-153: direction kept across a zoom fade; lock-out after the fade-in. */
export const ZOOM = Object.freeze({
	maxDirDeg: 4,
	/** L2 -> L3 (the spot -> the cutaway's ringed station): J.17 ruling 4;
	 *  T-009 J.20 ruling 7: 14 for the V3.1 section (2.5x larger, turned
	 *  away from the card): the L2 spot's direction then still falls on the
	 *  section's drawn plaque (about -17.7..+10.4 of yaw), MEASURED 12.1.
	 *  D-049 (J.20 ruling 11, the section at 1.30 m): COMPUTED 12.4. */
	maxDirDegCutaway: 14,
	lockoutS: 1.0,
	/** Lowest heart point >= caption top (-3.5) + 1 degree, from E. */
	heartBottomMinElev: -2.5,
	/** Highest heart point (great-vessel stubs included) at L1 / L2. */
	heartTopMaxElev: 20,
	/** J.17 ruling 3: route-V level targets (heart, LAD place) lie in yaw
	 *  -21..+21, elevation -2.5..+12 (UI-120's top raised by 2 for L1 / L2). */
	targetBand: Object.freeze({ yaw: [-21, 21], elev: [-2.5, 12] }),
	/** Nearest chest skin at L1 (render V-R3: the shell never nearer). */
	skinMinD: 1.8,
});

/**
 * BODY LAYOUT of route V (D-043, UI_RULES V.3a / V.6; 2026-12-09): at the
 * body levels L0-L2 nothing that is read or pressed stands in front of the
 * body, the in-body heart or its vessels. The words go to a READING CARD
 * on the control side, the readings (label strip) under the ECG monitor
 * on the read-out side, the control bar splits round the legs. Angles from
 * E (yaw: the side's absolute value; the side follows the writing hand
 * like zone S / zone M, UI-60). COMPUTED clearances (degrees of yaw):
 *   L0 body with the arms |yaw| <= 7.4 -> card / strip inner edge 9.5: 2.1
 *   L1 heart box -4.3..+5.4, L2 heart box -6.5..+7.7 (incl. the great-
 *   vessel stubs), the L2 patient-heart target +8.2 -> 1.3 or more
 *   level targets (`Body_Heart`, `Body_Artery_Exit`, `Model_Heart_LAD`):
 *   |yaw| <= 8.2 at every level -> >= 1.3 (RU-11 gap 1.0)
 *   L0 legs at the bar's elevation (0.25-0.41 m above the floor): |yaw|
 *   <= 4.8 measured (3.6 planned) -> the bar's middle gap -5.5..+5.5: 0.7
 * The layout holds at L3 (the cutaway, face at yaw 0, |yaw| <= 4.5; its
 * long open section reaches about |yaw| 10, its last 0.5 degree behind the
 * card's inner edge) too:
 * route V uses it at L0-L3 (D-043 extended: the full panel hid the cutaway).
 * At L1 / L2 the drawn-larger body fills the window; the card and the strip
 * then cover parts of the shoulders and the arm vessels beside the chest,
 * never the heart, its vessels or a level target.
 */
export const BODY_UI = Object.freeze({
	/** Reading card (caption, full, question, cards): control side. Its
	 *  top stands at `top` (+4: a caption's centre stays 0-15 degrees below
	 *  the eye line, RU-10) and it grows downwards with its content to
	 *  `bottom` (or `bottomWithInstrument` while a control-slot instrument
	 *  stands under it); only a page taller than that raises its top, up to
	 *  `topMax` (+12; the logo starts at yaw 31, so the two never meet). */
	// T-009 (QA F-1, J.20 ruling 9): the inner edges 9.5 -> 10.9 (the glass
	// body's hands MEASURED at |yaw| 9.8-9.9 from E and E - 0.10; RU-11 gap 1.0).
	card: Object.freeze({ yaw: Object.freeze([10.9, 31.9]), top: 4, topMax: 12, bottom: -18.25, bottomWithInstrument: -9.25 }),
	/** Label strip (values + note): read-out side, 1 degree under zone M. */
	strip: Object.freeze({ yaw: Object.freeze([10.9, 31.9]), top: -3.5, bottom: -16.5 }),
	/** Control-slot instruments under the card: the 8 x 8 instrument
	 *  (stairs, age / replay dial, balloon) at yaw 15 (11..19) and the 7 x 4
	 *  tap tab beside it at yaw 25 (21.5..28.5), both centred at -14.25.
	 *  D-049 (J.20 ruling 11): at L3 (`sectionUi.on`) the instrument stands
	 *  BESIDE the card (SECTION_UI); the stage reads these live. */
	slot: Object.freeze({
		get yaw() {
			return sectionUi.on ? SECTION_UI.slotYaw : 16.4;
		},
		get elev() {
			return sectionUi.on ? SECTION_UI.slotElev : -14.25;
		},
		get tabYaw() {
			return sectionUi.on ? SECTION_UI.tabYaw : 26.4;
		},
	}),
	/** The calmer SPLIT control bar (whole route V): 4 degrees high (RU-11
	 *  exits >= 4), the middle -5.5..+5.5 left free for the legs (measured in
	 *  the first capture: the shins and their vessels reach |yaw| 4.8 at the
	 *  bar's height, the 0.25 m legs plus the drawn vessels); widths from the
	 *  measured words at TITLE size (BAR_METRICS_CALM: icon 2.0, paddings
	 *  0.6 / 0.3, gap 0.4, 90 % share): Цэс 9.0, Тайван 13.0, Алгасах 14.5. */
	bar: Object.freeze({
		elev: -21.5,
		heightDeg: 4,
		teacherYaw: -33.5,
		radiusDeg: 0.6,
		targets: Object.freeze([
			// T-009 (QA F-1): the middle gap +-5.5 -> +-7.0 (shins MEASURED 5.8-6.0).
			Object.freeze({ id: 'menu', yaw: Object.freeze([-30.5, -21.5]), iconSide: 'left' }),
			Object.freeze({ id: 'calm', yaw: Object.freeze([-20, -7]), iconSide: 'left' }),
			Object.freeze({ id: 'skip', yaw: Object.freeze([7, 21.5]), iconSide: 'right' }),
		]),
	}),
	/** The supply legend of V5-05 (ROOM.call.1-2): above the monitor on the
	 *  read-out side (top-centre of the plate); D-045: at D 1.70 (FAR_UI),
	 *  scaled by D / LEGEND.D (1.45) so its degrees are unchanged. */
	legend: Object.freeze({ yaw: 26, topElev: 15, D: 1.7 }),
	/** The adult ride test mark «Туршилт» (dev builds, `ride=motion`): above
	 *  the monitor on the read-out side, not a target. */
	testMark: Object.freeze({ yaw: 26, elev: 8.6, heightDeg: 1.8 }),
	/** D-045: with the card at 1.70 m the cutaway (face at 1.55 m, its ends
	 *  at yaw +-10.95) would stand IN FRONT of the card's inner edge (9.5) and
	 *  hide the first letters. At L3 the cutaway world turns this many
	 *  degrees about E's vertical, away from the card (the control side):
	 *  its end at 8.95, the other end at -12.95 (above the strip's top -3.5;
	 *  the cutaway's lowest point is about -1.3). Same size, same distance. */
	cutawayYaw: 2,
	/** Clearances the layout is computed for (see above). */
	clear: Object.freeze({ bodyL0Yaw: 9.9, heartL2Yaw: 7.7, targetYaw: 8.2, legsYaw: 6.0 }),
});

/** Cut face centre of the Update 01 cutaway (room-stations.js frame). */
export const CUTAWAY_SPOT = Object.freeze({ yaw: 0, elev: 3.0, D: 1.55 });
/**
 * T-009 (V3.1): the lengthwise SECTION at L3, the model drawn SECTION_SCALE
 * (2.5, src/sim/params-v31.js) times larger about its cut face's centre:
 * 1.50 m long (the plaque 1.0 m, the stent 1.3 m), 0.59 m high.
 * HISTORY (replaced by D-049 below). J.20 ruling 10 (2026-12-10, re-placed for size): the face centre at
 * horizontal D 1.78 m (was 2.0; 0.08 m BEHIND the 1.70 m UI layer where the
 * card overlaps it, so the card is drawn over the section, never the
 * section over the card's text), elevation +10.75 (was +7), the face
 * PITCHED to E (`pitch`: its normal on the line to E, top edge nearer), the
 * whole section turned `yawAway` degrees about E's vertical away from the
 * reading card (NEGATIVE = towards it: -2). COMPUTED from E (both hands,
 * E and E - 0.10): 45.7 x 18.8 degrees (was 41.1 x 16.1), yaw -21.5..+25.5
 * for the card on the right (-20.2..-20.5 at the monitor's height),
 * elevation +1.4..+18.9; the artery's wall
 * (outer layer top to the wall's bottom, every x of the stent) stays above
 * +5.4, so a card with its usual top (+4.3) covers only the groove fat and
 * the muscle sliver under the artery's downstream end (UI-159 as amended);
 * the read-out end at -20.2 stays 1.6 clear of the monitor (-21.8); the
 * strip (top -3.5) is 4.9 below the section. L2 -> L3 direction (spot ->
 * throat): COMPUTED 11.4 (card right) / 13.0 (card left), limit 14 (J.20
 * ruling 7). Why not the art's 51.6 degrees (face at 1.55 m): J.20 ruling 10.
 */
/*
 * D-049 (owner 2026-12-10, J.20 ruling 11 REPLACES ruling 10's place):
 * "closer; children like to see from closer". The face centre now stands
 * at SLANT distance R 1.30 m from E (horizontal R cos(elev)), elevation
 * `elev` +9.5, the face pitched to E (square to the eye), the section
 * turned `yaw` 3 degrees to the right about E's vertical (NOT mirrored with
 * the hand: the L2 spot it continues is on the body's own side, MEASURED
 * at about yaw +3.9, elevation +5.45). Same model, SECTION_SCALE 2.5,
 * «100×». COMPUTED (scratch model of the face and the slab, E and
 * E - 0.10): 60.0 x 25.5 degrees at the face centre (area x 1.78 against
 * ruling 10), yaw -28.3..+34.3 (top corners), elevation -3.2..+22.2 from E
 * (+1.1..+26.1 from E - 0.10); the plaque shoulder to shoulder -16.2..+26,
 * its core -12.1..+20.1, the tear -6.8, the throat (healthy) at (+0.75,
 * +12.5), the 65-year throat (lumen centre) at (+0.7, +17.4); the stent
 * -22.1..+31.6. L2 <-> L3 spot -> throat: COMPUTED 12.4 (limit 14; R 1.25
 * at +10 MEASURED 13.79, too close to the limit). Why 1.30 m and +9.5,
 * not nearer or lower: the UI stands wholly BELOW the section at L3
 * (SECTION_UI) and the card band (top -4.25 .. bottom -18.25 = 14.4
 * degrees) is what the current L3 pages need (the W7 takeaway V6-03.fbr.3
 * 13.8 compact); R 1.25 at +10 gives the same band but spot -> throat
 * 13.8; R 1.25 at +9 gives 12.2 but a 13.0-degree band (that page would
 * not fit). The nearest point of the section (the full balloon in front
 * of the face) about 1.15 m; the near plane is far.
 */
/* ART_BIBLE V.12.4 (art, 2026-12-10; J.20 ruling 11): the cut face's top
 * turned `tilt` 15 degrees FURTHER towards the student than square to E, so
 * the section is seen 15 degrees from above and the far half's trough reads
 * with depth (19.4 from E - 0.10, under art's ~20 limit; never the top
 * turned away). COMPUTED: the lower edge rises -3.2 -> -2.15 (card gap 1.9),
 * the top +22.2 -> +23.0, yaw -29.9..+35.9 (the nearer top corners), the
 * nearest drawn point of the face 1.26 m; throats unchanged. */
export const SECTION_V31 = Object.freeze({ R: 1.3, elev: 9.5, yaw: 3, pitch: true, tilt: 15 });
/**
 * D-049 / J.20 ruling 11: the L3 layout under the section (`sectionUi.on`
 * from the covered swap into L3 until the swap out of it). The reading
 * card and the side strip keep their columns (yaw 10.9..31.9 each side)
 * but stand with their TOP at `top`, 1.0 degree under the section's lower
 * edge from E (the lower eye E - 0.10 sees a wider gap: the nearer section
 * rises more), and grow down to the card's usual bottom (-18.25; the bar
 * starts at -19.5); a page never raises its top at L3 (`topMax` = `top`).
 * A page that does not fit the column even at the compact size (three
 * SCRIPT lines and a button) takes the WIDE card (`wideYaw`) when no
 * instrument stands beside it.
 * The control-slot instrument (the hold lever) stands BESIDE the card on
 * its inner side (yaw 1.9..9.9, its top at `top`), not under it; the tap
 * tab (never shown on route V) beside the lever. The ECG monitor (empty
 * at L3) is hidden at L3.
 */
export const SECTION_UI = Object.freeze({
	top: -4.25,
	/** The WIDE card (a page that does not fit the 21-degree column at the
	 *  compact size and has no instrument beside it, e.g. three SCRIPT lines
	 *  and a button): the column widened towards the middle to -2.5 (the
	 *  ring's edge -3.5: 1.0 clear), 34.4 degrees, mirrored with the hand. */
	wideYaw: Object.freeze([-2.5, 31.9]),
	slotYaw: 5.9,
	slotElev: -8.25,
	tabYaw: -2.6,
});
/** The live L3 switch (set by src/scenes/u02-world.js in a covered swap). */
export const sectionUi = { on: false };
/** J.20 ruling 11 (D-049): the way-out ring `Section_Heart` at L3 (-> the
 *  heart) under the section on the read-out side (mirrored with the hand),
 *  between the strip (inner edge 10.9: 2.4 clear) and the lever (5.4
 *  clear), its top at SECTION_UI.top (1.0 under the section from E).
 *  `elevMin` lowers the target band's floor (-2.5, J.17 ruling 3: 1 degree
 *  above a CAPTION's top) for this ring only: route V has no caption under
 *  the section; nothing stands there down to the split bar (-19.5). */
export const RING_SECTION = Object.freeze({ yaw: 6, elev: -6.75, sizeDeg: 5, D: 1.6, elevMin: -9.25 });

/**
 * J.17 ruling 6: the pod has a red cell's outline of 2.4 m (art V.4.1, bio
 * R-6); M = 2.4 m / 7.8 um = 307,692 (strip «310 000×» at two figures).
 */
export const POD = Object.freeze({ diameterM: 2.4, redCellM: 7.8e-6 });

export function rideMagnification(diameterM = POD.diameterM) {
	return diameterM / POD.redCellM;
}

/**
 * UI-157: the ECG trace in the upper part of `Cockpit_Monitor` (zone M,
 * read-out side). Degrees on the monitor face (face centre = 0, 0; the
 * face is 8 x 8.5 degrees at the shell, elevation -2.5..+6).
 */
export const ECG = Object.freeze({
	widthDeg: 7.2,
	heightDeg: 4.0,
	/** Centre of the trace window on the face (degrees from the face centre). */
	centreDeg: [0, 1.85],
	/** Baseline at 40 % of the window height (ART_BIBLE V.9.6). */
	baselineShare: 0.4,
	/** R height above the baseline (<= 3 degrees, D.14 / UI-44). */
	rDeg: 2.2,
	lineDeg: 0.2,
	gapDeg: 0.4,
	dotDeg: 0.3,
	/** Constant sweep in SECONDS (bio A-2): the sim's ECG.sweepSeconds,
	 *  2.571 s across 7.2 degrees = 2.80 deg/s (read in ecg-trace.js). */
	sweepS: SIM_ECG.sweepSeconds,
	/** Sampling of the trace (2.5 ms: the R peak within 8 %). */
	sampleS: 0.0025,
});

// ── Helpers (set-up and reports) ────────────────────────────────────────

/** Seat-frame point at (yaw, elev) and HORIZONTAL distance D from E. */
export function u02Point(yawDeg, elevDeg, D, out = new THREE.Vector3()) {
	return out.set(D * Math.sin(yawDeg * DEG), EYE_Y + D * Math.tan(elevDeg * DEG), -D * Math.cos(yawDeg * DEG));
}

/** (yaw, elev) of a seat-frame point from an eye at height `eyeY`. */
export function dirOf(p, eyeY = EYE_Y, out = { yaw: 0, elev: 0 }) {
	out.yaw = Math.atan2(p.x, -p.z) / DEG;
	out.elev = Math.atan2(p.y - eyeY, Math.hypot(p.x, p.z)) / DEG;
	return out;
}

/** Angle in degrees between the directions of two points from E. */
export function dirDelta(a, b, eyeY = EYE_Y) {
	const ax = a.x;
	const ay = a.y - eyeY;
	const az = a.z;
	const bx = b.x;
	const by = b.y - eyeY;
	const bz = b.z;
	const c = (ax * bx + ay * by + az * bz) / (Math.hypot(ax, ay, az) * Math.hypot(bx, by, bz));
	return Math.acos(Math.min(1, Math.max(-1, c))) / DEG;
}

/** The body frame -> seat frame transform of a level: p_seat = position + factor * p_body. */
function placeHeartAt(heart, factor, yawDeg, elevDeg, D) {
	const c = heart.centre;
	const target = u02Point(yawDeg, elevDeg, D);
	return { factor, position: [target.x - factor * c[0], target.y - factor * c[1], target.z - factor * c[2]] };
}

function toSeat(t, p) {
	return new THREE.Vector3(t.position[0] + t.factor * p[0], t.position[1] + t.factor * p[1], t.position[2] + t.factor * p[2]);
}

/** Angular extent of the heart box under a level transform (8 corners). */
function heartExtent(t, heart, eyeY = EYE_Y) {
	let lo = Infinity;
	let hi = -Infinity;
	let yawLo = Infinity;
	let yawHi = -Infinity;
	let near = Infinity;
	const a = { yaw: 0, elev: 0 };
	for (const x of [heart.min[0], heart.max[0]])
		for (const y of [heart.min[1], heart.max[1]])
			for (const z of [heart.min[2], heart.max[2]]) {
				const p = toSeat(t, [x, y, z]);
				dirOf(p, eyeY, a);
				lo = Math.min(lo, a.elev);
				hi = Math.max(hi, a.elev);
				yawLo = Math.min(yawLo, a.yaw);
				yawHi = Math.max(yawHi, a.yaw);
				near = Math.min(near, Math.hypot(p.x, p.z));
			}
	return { elev: [lo, hi], yaw: [yawLo, yawHi], nearD: near };
}

const r2 = (n) => Math.round(n * 100) / 100;

/**
 * Solves the body placements of L0, L1 and L2 (J.17 rulings 2-4) for the
 * heart numbers of the art's in-body heart (BODY frame; default: BODY.heart).
 * L0: the body on its plinth at D. L1 / L2: the whole body world drawn
 * `factor` times larger round the still student, its heart centre at the
 * level's `heartD`, at the yaw of L0's heart; the elevations are searched
 * (0.05-degree grid) so that (1) the heart's direction changes by at most
 * ZOOM.maxDirDeg from L0 to L1 and from L1 to L2, (2) the plaque spot's
 * direction changes by at most ZOOM.maxDirDeg from L1 to L2, (3) the
 * lowest heart point stays at or above ZOOM.heartBottomMinElev from E, (4)
 * the highest at or below ZOOM.heartTopMaxElev; among the solutions the
 * one with the smallest total direction change wins. Returns the level
 * transforms and the report rows (`ok` false if no solution: the defaults
 * of ART_BIBLE V.9.4.1 are returned and the rows say why).
 */
export function solveBodyLevels(heart = BODY.heart, { cutaway = CUTAWAY_SPOT, heartD1 = LEVELS[1].heartD, heartD2 = LEVELS[2].heartD, marginDeg = 0.25, spotMaxElev = Infinity } = {}) {
	const L0 = { factor: 1, position: [0, BODY.plinthM, -BODY.D] };
	const h0 = toSeat(L0, heart.centre);
	const s0 = toSeat(L0, heart.spot);
	const d0 = dirOf(h0);
	const lv1 = { factor: LEVELS[1].factor, heartD: heartD1 };
	const lv2 = { factor: LEVELS[2].factor, heartD: heartD2 };
	const maxDir = ZOOM.maxDirDeg - marginDeg;
	let best = null;
	for (let e1 = d0.elev; e1 <= d0.elev + maxDir + 1e-9; e1 += 0.05) {
		const t1 = placeHeartAt(heart, lv1.factor, d0.yaw, e1, lv1.heartD);
		const x1 = heartExtent(t1, heart);
		if (x1.elev[0] < ZOOM.heartBottomMinElev || x1.elev[1] > ZOOM.heartTopMaxElev) continue;
		const h1 = toSeat(t1, heart.centre);
		const s1 = toSeat(t1, heart.spot);
		if (dirOf(s1).elev > spotMaxElev) continue;
		const dh01 = dirDelta(h0, h1);
		if (dh01 > maxDir) continue;
		for (let e2 = e1 - maxDir; e2 <= e1 + maxDir + 1e-9; e2 += 0.05) {
			const t2 = placeHeartAt(heart, lv2.factor, d0.yaw, e2, lv2.heartD);
			const x2 = heartExtent(t2, heart);
			if (x2.elev[0] < ZOOM.heartBottomMinElev || x2.elev[1] > ZOOM.heartTopMaxElev) continue;
			const h2 = toSeat(t2, heart.centre);
			const s2 = toSeat(t2, heart.spot);
			if (dirOf(s2).elev > spotMaxElev) continue;
			const dh12 = dirDelta(h1, h2);
			const ds12 = dirDelta(s1, s2);
			if (dh12 > maxDir || ds12 > maxDir) continue;
			const cost = dh01 + dh12 + ds12;
			if (!best || cost < best.cost - 1e-9) best = { cost, t1, t2, e1, e2, x1, x2, h1, h2, s1, s2, dh01, dh12, ds12 };
		}
	}
	const cut = u02Point(cutaway.yaw, cutaway.elev, cutaway.D);
	if (!best) {
		const t1 = placeHeartAt(heart, lv1.factor, d0.yaw, d0.elev + 3, lv1.heartD);
		const t2 = placeHeartAt(heart, lv2.factor, d0.yaw, d0.elev + 3, lv2.heartD);
		return { ok: false, why: 'no placement meets UI-153 / UI-158 for these heart numbers', levels: { L0, L1: t1, L2: t2 }, rows: [] };
	}
	const x0 = heartExtent(L0, heart);
	const x0s = heartExtent(L0, heart, EYE_Y - 0.1);
	const skin1 = best.t1.position[2] + best.t1.factor * 0.087;
	const ds23 = dirDelta(best.s2, cut);
	const rows = {
		L0: { heartElev: r2(d0.elev), heartYaw: r2(d0.yaw), heartElevSlouched: r2(dirOf(h0, EYE_Y - 0.1).elev), heartBox: x0.elev.map(r2), heartBoxSlouched: x0s.elev.map(r2), spotElev: r2(dirOf(s0).elev), inBand: d0.elev >= BODY.heartElev[0] && d0.elev <= BODY.heartElev[1] },
		L1: { factor: lv1.factor, heartElev: r2(best.e1), heartBox: best.x1.elev.map(r2), heartYaw: best.x1.yaw.map(r2), spotElev: r2(dirOf(best.s1).elev), nearHeartD: r2(best.x1.nearD), chestSkinD: r2(-skin1), heartDirFromL0: r2(best.dh01) },
		L2: { factor: lv2.factor, heartElev: r2(best.e2), heartBox: best.x2.elev.map(r2), heartYaw: best.x2.yaw.map(r2), spotElev: r2(dirOf(best.s2).elev), nearHeartD: r2(best.x2.nearD), heartDirFromL1: r2(best.dh12), spotDirFromL1: r2(best.ds12), spotToCutawayDeg: r2(ds23) },
	};
	return {
		ok: ds23 <= ZOOM.maxDirDegCutaway && -skin1 >= ZOOM.skinMinD - 0.005,
		levels: { L0, L1: best.t1, L2: best.t2 },
		rows,
	};
}

/** Writes a level transform onto `Body_Root` (under a complete fade only, UI-10). */
export function applyBodyTransform(root, t) {
	root.position.set(t.position[0], t.position[1], t.position[2]);
	root.scale.setScalar(t.factor);
	root.updateMatrixWorld(true);
}
