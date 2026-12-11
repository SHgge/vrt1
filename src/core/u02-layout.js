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
export const FLOOR_POOL = Object.freeze({ radiusM: 3.2, inner: '#3E5267', innerShare: 0.35, plinth: 0x6e7b89 });
/** V4 mood (D-054 (4), V4-DESIGN-SPEC 4.2): the lighter floor pool above
 *  (its rim is render's route V clear colour, read in src/core/u02-room.js,
 *  so the pool never shows an edge) and the student's floor disc. */
export const MOOD = Object.freeze({ floorDisc: 0x4b5a6b });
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
	 *  D-049 (J.20 ruling 11, the section at 1.30 m): COMPUTED 12.4.
	 *  D-051 (J.20 ruling 12): the L3 anchor is the PLAQUE's middle at the
	 *  throat (src/scenes/u02-world.js), the limit unchanged. */
	maxDirDegCutaway: 14,
	/** T-009 D-052: L3 <-> L3W (the section's plaque spot -> the middle of
	 *  the wall close-up's inner layer at its site): the strict UI-153
	 *  limit; COMPUTED 3.3 at 15 for WALL_CU (src/scenes/u02-world.js). */
	maxDirDegWall: 4,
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
	/** Label strip (values + note): read-out side, 1 degree under zone M.
	 *  V4: the step plate heads it (src/ui/side-panel.js), so it may grow to
	 *  the card's bottom -18.25 (the handle row starts at -19.25). */
	strip: Object.freeze({ yaw: Object.freeze([10.9, 31.9]), top: -3.5, bottom: -18.25 }),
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
	/** V4 (D-053, D-054; V4-DESIGN-SPEC 1.2-1.4; UI_RULES J.21): the ONE
	 *  pause handle replaces the split bar on route V (`handle: true` makes
	 *  the stage build src/core/handle.js). Fixed for every student (NOT
	 *  mirrored, so the teacher can say "the round button bottom left"):
	 *  `disc` the handle (4.5-degree disc; L0 legs |yaw| <= 6.0: 5.5 clear;
	 *  card / strip columns end at -18.25: 1.0 clear), `label` «Тайван» left
	 *  of it (hover, teaching, hint 3), `chip` the Skip chip where «Алгасах»
	 *  stood (hint 3, `skipOffer` pages). `pause` the pause panel (calm view +
	 *  menu, 42 x 28, centre 0 / -3); `end` the END panel of W9-W12 (54 x 36,
	 *  bottom -18.25: the handle row stays free; body faded out). */
	bar: Object.freeze({
		handle: true,
		disc: Object.freeze({ yaw: -14, elev: -21.5, deg: 4.5 }),
		label: Object.freeze({ yaw: Object.freeze([-26.5, -17]), elev: -21.5, deg: 4 }),
		chip: Object.freeze({ yaw: Object.freeze([7, 21.5]), elev: -21.5, deg: 4 }),
		pause: Object.freeze({ elev: -3, w: 42, h: 28 }),
		end: Object.freeze({ elev: -0.25, w: 54, h: 36 }),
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
/*
 * HISTORY of the L3 section's place (the reasons stay in UI_RULES J.20):
 * ruling 7 (face 2.0 m, +7), ruling 10 (1.78 m, +10.75, pitched to E),
 * ruling 11 (D-049: slant 1.30 m, +9.5, yaw +3, tilt 15 (art V.12.4), the
 * UI wholly under the section, card / strip top -4.25), art V.12.6 (D-051
 * step 1: the shorter piece SECTION_PIECE at SECTION_SCALE 2.75, M 110,
 * same place).
 */
/**
 * D-051 (1) (owner 2026-12-11: "the cut artery is shown too small"; UI_RULES
 * J.20 ruling 12): the lengthwise SECTION at L3, the 40x model drawn
 * SECTION_SCALE times larger (src/sim/params-v31.js, ONE constant: 3.625,
 * M 145 «145×», «1 м=7 мм» for 6.9, inside bio's 2.5 % rule F-185 round 10
 * (s); the clot hold's R 127.5 stays 12 % away, V-04) about its cut face's
 * centre: 1.96 m of drawn piece (SECTION_PIECE, 13.5 mm), 0.85 m high.
 * The face centre at SLANT distance R 1.30 m from E (the D-049 distance),
 * elevation `elev`, the face pitched to E plus `tilt` 15 (art V.12.4: seen
 * 15 degrees from above), the whole section turned `yaw` degrees about E's
 * vertical (negative = to the left, both hands: the deposit then lies
 * symmetric about seat-forward). COMPUTED (twin of the face and the slab,
 * from E; from E - 0.10 in brackets):
 *   section     elevation -3.16..+32.2 (+0.6..+35.9), yaw -43.0..+42.0 (the
 *               nearer top corners: the tube's ends); nearest point of the
 *               face 1.26 m
 *   deposit     shoulder to shoulder at the lumen floor yaw -28.9..+28.5
 *               (the central cone |yaw| <= 30), elevation +3.5..+22.2; the
 *               core -25.2..+22.8; the stent -38.1..+37.2
 *   focus       the tear (-16.6, +9.4), the 65-year narrowing (lumen
 *               centre at the throat) (-6.2, +24.7)
 *   L2 -> L3    the spot -> the plaque's middle at the throat (the level
 *               anchor since ruling 12, src/scenes/u02-world.js): MEASURED
 *               11.54 at 65 (limit 14; spot (+4.56, +7.26), plaque (-5.86,
 *               +12.53)); to the old anchor (the lumen centre at the
 *               throat) it would be about 20
 * Why +13.1 and not lower: the section's lower edge (the muscle sliver)
 * stays 1.0 above the L3 card band's top (SECTION_UI.top -4.25); the band
 * keeps the 14 degrees the L3 pages need. Why not M 165 (bio's allowed
 * value nearest the owner's 1.6x): the deposit would be 64 degrees wide
 * (|yaw| 32, outside the cone) and the 65-year narrowing at +27.7 with
 * the section's top at +36 (J.20 ruling 12). Every number is re-measured
 * in the route V audit (`u02-body-clear`, `u02-zoom-anchor`).
 */
export const SECTION_V31 = Object.freeze({ R: 1.3, elev: 13.1, yaw: -2.6, pitch: true, tilt: 15 });
/**
 * T-009 D-052 (UI_RULES J.20 ruling 13): the WALL CLOSE-UP (level L3W, src/bio/
 * wall-closeup.js, M 3,000) of route V's W4 age 15 -> 25. Placed like the
 * section: its visual centre (the art's pivot, WALL_CENTRE_Y under the
 * lining's surface) at SLANT distance R from E, elevation `elev`, pitched
 * so the cut face's normal lies on the line to E plus `tilt` (art V.13.3:
 * 30, the lining seen from above reads as a cobblestone of separate cells;
 * at 15 it is a 1.25-degree sliver), turned `yaw` about E's vertical (the
 * section's yaw, both hands). The L3 UI band stays as it is (card, strip,
 * lever under it; `sectionUi` on). From E (from E - 0.10 in brackets),
 * every vertex of the art's slab as at 2026-12-11 (1.48 m wide):
 *   slab        yaw -33.5..+28.3, elevation -1.9..+20.0 (+1.7..+23.4):
 *               the lower edge 2.35 above the L3 card band's top (-4.25,
 *               ruling 12 needs 1.0); nearest vertex 1.21 m
 *   lining      seen from above 4.6 degrees deep (3.6), a cell 3.7 x 1.4
 *               (COMPUTED at the centre)
 *   zoom spot   the middle of the inner layer at the site (x 0, cut face):
 *               MEASURED (route V audit) (-2.6, +9.1) at 15 against the
 *               section's plaque spot (-5.73, +7.91): 3.32 degrees in, 3.15
 *               out at 25 (ZOOM.maxDirDegWall 4)
 * Why elevation 7.0 and not the section's 13.1: the slab is 25 degrees
 * tall (the section 35), so it can stand lower: the neck angle drops by 6
 * degrees and the zoom spot lands on the section's plaque (7.9 degrees at
 * 13.1, over the limit). The art's site (siteX -0.175, the deposit's
 * upstream shoulder) lies 22.5 degrees left of the throat on the section;
 * at 15 the inner layer is 100 um along the whole piece, so the spot the
 * student saw (the plaque's place at the throat) and the magnified site
 * look the same at the fade (the rule is checked on the plaque spot).
 * Hold: the close-up's own age timeline 15 -> `to` at `yearsPerSecond`
 * (sim WALL_LDL.holdYearsPerSecond 0.75 = «Секундэд 9 сар», one crossing
 * 1.2 / 0.75 = 1.6 s on screen), cut into stretches of at most
 * `maxStretchS` held (UI-67, UI-173): main / short 3 stretches of 3.33
 * years (4.44 s each) to 25; demo ONE stretch (5 s, 15 -> 18.75), then the
 * demo's section hold goes on from there. `dwellS`: the section is seen
 * this long after its lock-out before the fade into the close-up;
 * `endDwellS`: the close-up's last state stands still this long with its
 * page («Холестерин ханан дотор нэвтэрч үлдлээ.» on main / short) before
 * the fade back (the result is seen where it happened).
 */
export const WALL_CU = Object.freeze({ R: SECTION_V31.R, elev: 7.0, yaw: SECTION_V31.yaw, tilt: 30, maxStretchS: 5, demoStretches: 1, dwellS: 1.5, endDwellS: 2.0 });

/**
 * D-049 / J.20 ruling 11: the L3 layout under the section (`sectionUi.on`
 * from the covered swap into L3 until the swap out of it). The reading
 * card and the side strip keep their columns (yaw 10.9..31.9 each side)
 * but stand with their TOP at `top`, 1.0 degree under the section's lower
 * edge from E (the lower eye E - 0.10 sees a wider gap: the nearer section
 * rises more), and grow down to the card's usual bottom (-18.25; the bar
 * starts at -19.5); a page never raises its top at L3 (`topMax` = `top`).
 * A page that does not fit the column even at the compact size (three
 * SCRIPT lines and a button) takes the WIDE card (`wideYaw`, its own quad
 * and canvas `UI_SideCard_Wide`, src/ui/side-panel.js) when no instrument
 * stands beside it.
 * The control-slot instrument (the hold lever, 8 x 8) stands BESIDE the
 * card on its inner side (yaw 1.9..9.9, its top at `top`), not under it;
 * the tap tab (never shown on route V) beside the lever. The ECG monitor
 * (empty at L3) is hidden at L3. `slotElev` and RING_SECTION follow `top`.
 */
const SECTION_UI_TOP = -4.25;
export const SECTION_UI = Object.freeze({
	top: SECTION_UI_TOP,
	/** The WIDE card (a page that does not fit the 21-degree column at the
	 *  compact size and has no instrument beside it, e.g. three SCRIPT lines
	 *  and a button): the column widened towards the middle to -2.5 (the
	 *  ring's edge -3.5: 1.0 clear), 34.4 degrees, mirrored with the hand. */
	wideYaw: Object.freeze([-2.5, 31.9]),
	slotYaw: 5.9,
	slotElev: SECTION_UI_TOP - 4,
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
export const RING_SECTION = Object.freeze({ yaw: 6, elev: SECTION_UI_TOP - 2.5, sizeDeg: 5, D: 1.6, elevMin: SECTION_UI_TOP - 5 });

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
