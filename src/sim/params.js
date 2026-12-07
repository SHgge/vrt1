/**
 * @file Every constant of the flow model (owner: hemodynamics-sim-engineer).
 *
 * The binding design is docs/research/S1-kinematic-flow-model.md ("S1").
 * Every value cites its docs/content/FACTS.md row (`F-xxx`), or is marked
 * "design choice" (a value chosen by S1; needs sign-off) or "hypothesis"
 * (a cost or capacity figure that only the headset settles). Labels read
 * these constants; no number of this kind is ever typed into a string
 * (S1 A.3). Scene units: metres at the magnification of the view.
 *
 * Frozen objects only: nothing here changes at run time.
 */

import { TEAR_PATCH } from '../bio/deposit-shape.js';

/** Magnification of the cell view, Scenes 1-3 (F-143). */
export const MAGNIFICATION = 20000;
/** One metre of scene in micrometres at MAGNIFICATION (F-143: 50 um). */
export const SCENE_M_PER_UM = MAGNIFICATION * 1e-6;

/** Lumen diameter of the lesson artery, real, in mm (F-029, F-145). */
export const LUMEN_DIAMETER_MM = 3.0;
/** Lumen diameter D and radius R in scene metres (S1 symbols; F-145). */
export const LUMEN_D = LUMEN_DIAMETER_MM * 1e-3 * MAGNIFICATION; // 60 m
export const LUMEN_R = LUMEN_D / 2; // 30 m

/** Mean velocity over the cross-section, real, m/s (F-042). */
export const MEAN_VELOCITY = 0.139;
/** Time-mean wall shear rate of the parabola, per second (F-048: "about
 *  370"; 8 V / D). It does not change with magnification. */
export const WALL_SHEAR_RATE = 370;
/** Exponent of the profile family u ~ 1 - (r/R)^n; 2 = the parabola of
 *  F-049, the only value allowed without a FACTS row (S1 C.1). */
export const PROFILE_N = 2;

/** Design eye: distance of E from the wall (UI_RULES UI-15, S1 B.2;
 *  binding; tolerance +0.10 m). */
export const Y_EYE = 1.2;
export const Y_EYE_TOLERANCE_HIGH = 1.3;
/** Keep-out radius round the head (UI_RULES RC-09; R4 extrapolation). */
export const KEEP_OUT_RADIUS = 0.75;
/** Near dissolve of UI-07: full size from 1.0 m, gone at 0.75 m (live head). */
export const NEAR_FADE_START = 1.0;
export const NEAR_FADE_END = KEEP_OUT_RADIUS;

/** Slow-motion factor near the seat: PROVISIONAL default (F-151,
 *  Unverifiable: design choice until device check DC-R4-01). */
export const K_DEFAULT = 5000;
/** The candidates of DC-R4-01 (F-150, F-151; S1 B.4). */
export const K_CANDIDATES = Object.freeze([10000, 5000, 3000, 1000]);
/** A change of K is ramped over this many seconds (S1 G.4; design choice). */
export const K_RAMP_SECONDS = 1;
/** Heartbeat period at 70 per minute, seconds (F-040). */
export const HEARTBEAT_SECONDS = 0.857;
/** Near-wall speed factor at the upstream shoulder of the deposit, where
 *  the diameter is down by 10 %: (1 / 0.9)^3 (S1 C.7; UI_RULES UI-16). */
export const SHOULDER_SHEAR_FACTOR = Math.pow(1 / 0.9, 3);

/** Frame step clamp after a hitch, seconds (S1 G.4). */
export const MAX_STEP_SECONDS = 0.1;

/** Haze: linear fog on the radial distance from the eye. Start 5 m is the
 *  art bible's hypothesis (ART_BIBLE B, L-4); the end 20 m is shared with
 *  the slab (S1 B.3; hypothesis R3 rec 6, E-R3-04). */
export const FOG_START = 5;
export const FOG_END = 20;
/** UI_RULES UI-04: "hazed" = the fog has replaced at least 70 % of the
 *  colour. */
export const HAZED_FOG_SHARE = 0.7;

/** True density in scene units: 5.0 million red cells per microlitre
 *  (F-014) x 1.25e-4 microlitre per m^3 of scene (S1 D.1) = 625 per m^3. */
export const RED_PER_UL = 5.0e6;
export const UL_PER_SCENE_M3 = Math.pow(50, 3) * 1e-9; // (50 um)^3 in uL
export const RED_PER_M3 = RED_PER_UL * UL_PER_SCENE_M3; // 625
/** Count ratio red : platelets : white = 714 : 35.7 : 1 (F-015). */
export const RED_PER_PLATELET = 714.3 / 35.7; // 20.0
export const RED_PER_WHITE = 714.3;
/** White-cell types of F-016 (S1 D.3 shares, in this order). */
export const WHITE_TYPES = Object.freeze([
	Object.freeze({ type: 'neutrophil', share: 0.59, diameterUm: 8.3 }),
	Object.freeze({ type: 'lymphocyte', share: 0.32, diameterUm: 6.5 }),
	Object.freeze({ type: 'monocyte', share: 0.055, diameterUm: 8.0 }),
	Object.freeze({ type: 'eosinophil', share: 0.027, diameterUm: 8.0 }),
	Object.freeze({ type: 'basophil', share: 0.008, diameterUm: 8.0 }),
]);

/** Red cell: diameter 7.5-8.7 um, default 7.8 (F-002); triangular
 *  distribution peaked at the default (design choice, S1 M-21). */
export const RED_DIAMETER_UM = Object.freeze({ min: 7.5, mode: 7.8, max: 8.7 });
/** Platelet at rest 3.6 x 1.0 um (F-017); size +/- 10 % (design choice). */
export const PLATELET_DIAMETER_UM = 3.6;
export const PLATELET_THICKNESS_UM = 1.0;
export const PLATELET_SIZE_SPREAD = 0.1;

/** Sweep radius of each kind, scene metres: half the largest diameter a
 *  tumbling cell can show (S1 E.6; F-002, F-017, F-020). */
export const SWEEP_RADIUS = Object.freeze({
	red: (RED_DIAMETER_UM.max * SCENE_M_PER_UM) / 2, // 0.087
	platelet:
		(PLATELET_DIAMETER_UM * (1 + PLATELET_SIZE_SPREAD) * SCENE_M_PER_UM) / 2,
	white: (8.3 * SCENE_M_PER_UM) / 2,
});

/** Lowest lane: a red cell lying flat on the wall, half the rim thickness
 *  of 5 cm plus a margin (S1 D.4; F-003, F-144). */
export const LOWEST_LANE_Y = 0.03;
/** Below this wall distance a cell cannot tumble without cutting the wall:
 *  it lies flat and slides (S1 E.2: half the largest red-cell diameter). */
export const FLAT_LANE_Y = Object.freeze({
	red: 0.085,
	platelet: SWEEP_RADIUS.platelet,
	white: SWEEP_RADIUS.white,
});

/** Near-wall sampling densities (S1 D.4). Red cells: 0.80 within 0.4 m,
 *  rising to 1 at 1.0 m (F-053: 0.68-0.90 measured). Platelets: excess
 *  E = 1.35 over the same ramp (F-056; lesson range 1.2-1.5). White cells:
 *  none within 0.3 m of healthy wall (F-060; the 0.3 m is a design choice,
 *  S1 M-04). */
export const RED_WALL_DEFICIT = 0.2;
export const PLATELET_WALL_EXCESS = 1.35;
export const WALL_RAMP_START = 0.4;
export const WALL_RAMP_WIDTH = 0.6;
export const WHITE_MIN_Y = 0.3;

/** White-cell search assist of S1-04 (S1 D.5, ruling C-02; labelled:
 *  FACTS simplification 30, SCRIPT S1-04.fbr.2 and LOG.simp.9). It changes
 *  WHEN a white cell passes in front of the seat, never how many there are
 *  (F-015) or how they move (F-060: carried at field speed, at least
 *  WHITE_MIN_Y from the wall).
 *  - lane: where the build places ONE of the white lanes of the scan zone
 *    (class A; class B when the tier leaves class A without a white cell):
 *    horizontally `distance` m in front of E, `elevDeg` above eye level, so
 *    that it crosses the world window W of src/core/layout.js (elevation
 *    -3 to 17, centre 7) and stays outside the UI keep-out (1.65 m) and
 *    off the cockpit glass. Design choice.
 *  - cone: the forward view the assist serves = the "ahead" search region
 *    of the lesson's hint (src/scenes/world1.js findCell): yaw within 25,
 *    elevation -12 to +15 degrees, 1.5-8 m from E. Read, not owned.
 *  - fov: the headset's field of view as the browser reported it on the
 *    Quest 3S (PERF_BUDGET M1: left 43-45, right 43-45, up 48, down 50
 *    degrees); a point is HIDDEN when it lies at least `hideMarginDeg`
 *    outside it (S1 D.5 rule 2: "more than 15 degrees outside the field of
 *    view") or in complete fog. Both the cell's old and its new place must
 *    be hidden, or the move waits.
 *  - checkSeconds: the assist looks twice a second (S1 D.5). */
export const WHITE_ASSIST = Object.freeze({
	distance: Object.freeze({ A: 2.2, B: 3.4 }),
	elevDeg: 7,
	searchRadius: 0.6,
	cone: Object.freeze({
		yawDeg: 25,
		elevMinDeg: -12,
		elevMaxDeg: 15,
		minDist: 1.5,
		maxDist: 8,
	}),
	fov: Object.freeze({ sideDeg: 45, upDeg: 48, downDeg: 50 }),
	hideMarginDeg: 15,
	checkSeconds: 0.5,
	/** A white cell this far inside the student's view counts as "on
	 *  offer" (the student can see and scan it): inside the field of view,
	 *  1.5-9 m from the head (the lesson's search range). */
	offerMinDist: 1.5,
	offerMaxDist: 9,
});

/** Rotation: half the local shear rate (S1 E.2; design choice M-01). Shape:
 *  crease share from none at 400 / s to half at 900 / s (F-005; the line
 *  is a design choice, M-02), averaged over the beat with the systolic and
 *  diastolic mean wall shear 113 and 521 / s (F-048 as amended) and the
 *  diastolic share 0.627 (F-162 as corrected by R10: f_s = 0.373). */
export const CREASE_SHEAR_START = 400;
export const CREASE_SHEAR_HALF = 900;
export const SHEAR_SYSTOLE = 113;
export const SHEAR_DIASTOLE = 521;
export const SYSTOLE_FRACTION = 0.373;
/** Bend amplitude as a share of the diameter (design choice, S1 E.2). */
export const BEND_SHARE = 0.12;

/** The cockpit flow hull: a RIDGE on the wall (S1 E.7; design choice C-07,
 *  confirmed by UI_RULES A.2). H0 = y_eye + keep-out; slope along the
 *  stream at most 0.5. */
export const HULL = Object.freeze({
	h0: Y_EYE + KEEP_OUT_RADIUS, // 1.95 m
	ls: (Math.PI * (Y_EYE + KEEP_OUT_RADIUS)) / (2 * 0.5), // 6.13 m
	flatHalfWidth: 0.1, // a_1 at s = 0
	flatWiden: 0.2, // a_1 grows by this beside the seat (far cheeks)
	widenLength: 1.2, // over |s| of this length
	flankWidth: 2.0, // fall from the flat top to the wall, across the stream
	steepestSlope: 1.47, // on the flanks across the stream (S1 E.6)
});
/** Fallback when the hull is off: lanes cut round the eye line (S1 E.7). */
export const NO_HULL_CUT_RADIUS = 0.85;

/** Smallest stretch of a cross-section distance under the lift with slope
 *  g: sqrt(1 + g^2 / 4) - g / 2 (S1 E.6): 0.506 for the ridge. */
export const LIFT_MIN_STRETCH =
	Math.sqrt(1 + (HULL.steepestSlope * HULL.steepestSlope) / 4) -
	HULL.steepestSlope / 2;

/** Lane classes by the distance p of a lane from the eye line (S1 B.3;
 *  hypothesis R3 Q4 until E-R3-04). Windows are windows of SLOT STARTS
 *  along the axis, in metres, per detail level (S1 G.2). */
export const LANE_CLASSES = Object.freeze([
	Object.freeze({
		id: 'A',
		pMin: 0,
		pMax: 3,
		slot: 2,
		grid: 1,
		offsetSpan: 0.5,
		windows: Object.freeze({
			full: Object.freeze([[-3, 3]]),
			medium: Object.freeze([
				[-9, -3],
				[3, 7],
			]),
			low: Object.freeze([
				[-21, -9],
				[7, 21],
			]),
		}),
	}),
	Object.freeze({
		id: 'B',
		pMin: 3,
		pMax: 8,
		slot: 4,
		grid: 0,
		offsetSpan: 0.2,
		windows: Object.freeze({
			full: Object.freeze([]),
			medium: Object.freeze([[-8, 8]]),
			low: Object.freeze([
				[-20, -8],
				[8, 20],
			]),
		}),
	}),
	Object.freeze({
		id: 'C',
		pMin: 8,
		pMax: FOG_END,
		slot: 40,
		grid: -20,
		offsetSpan: 0,
		windows: Object.freeze({
			full: Object.freeze([]),
			medium: Object.freeze([]),
			low: Object.freeze([[-20, 20]]),
		}),
	}),
]);
/** Length of the full-detail (scan) window along the axis, m (S1 G.6). */
export const SCAN_WINDOW_LENGTH = 6;
/** Platelets and white cells: one cell per lane, no windows (S1 G.2). */
export const SINGLE_SLOT = Object.freeze({ slot: 40, grid: -20, span: 0 });
/** Red cells per class-A lane inside the slab (one of the 21 slots is the
 *  fog margin, S1 G.2), per class-B lane, per class-C lane. */
export const RED_IN_SLAB_PER_LANE = Object.freeze({ A: 20, B: 10, C: 1 });

/** Instance ceilings per tier: red full / medium / low (PERF_BUDGET D.1,
 *  default P100 since DC-020). Scene 1, and Scenes 2-3 while flow shows. */
export const TIERS = Object.freeze({
	p100: Object.freeze({
		1: Object.freeze({ full: 250, medium: 1200, low: 4000 }),
		2: Object.freeze({ full: 150, medium: 700, low: 2500 }),
	}),
	p50: Object.freeze({
		1: Object.freeze({ full: 125, medium: 600, low: 2000 }),
		2: Object.freeze({ full: 75, medium: 350, low: 1250 }),
	}),
	p25: Object.freeze({
		1: Object.freeze({ full: 63, medium: 300, low: 1000 }),
		2: Object.freeze({ full: 38, medium: 175, low: 625 }),
	}),
});
export const DEFAULT_TIER = 'p100';

/** Default seed of the lane tables (S1 G.5); `?seed=` overrides in dev.
 *  Seeds are 24-bit: the shader receives the seed as a float uniform, which
 *  holds every integer below 2^24 exactly. */
export const DEFAULT_SEED = 61203;
export const SEED_MASK = 0xffffff;

/** Widest values the label strip can be asked to show (S1 G.6; read by
 *  the `strip-fit` audit, never printed unless the model is in that
 *  state). */
export const STRIP_K_MAX_PLAIN = 10000;
export const STRIP_K_MAX_STATION = 28300;
export const STRIP_K_MIN = 1;
export const STRIP_AGE_FACTOR_MAX = 5.26e7;
export const STRIP_REPLAY_FACTOR_MAX = 141;
export const STRIP_N_MAX = 2240;
export const STRIP_N_MIN = 310;
export const STRIP_MAG_VALUES = Object.freeze([20000, 100, 9500]);

/** Comfort limits the audits test against (UI_RULES RC-05, RC-06, RC-08). */
export const COMFORT = Object.freeze({
	centralHalfAngleDeg: 15,
	centralMedianDegS: 10,
	centralMaxDegS: 20,
	anyUnhazedDegS: 30,
	linearMaxMS: 1.4,
	linearRadius: 5,
	steadyLowHz: 0.8,
	steadyLowShare: 0.02,
});

/* ------------------------------------------------------------------ */
/* Scenes 2-4: the deposit, the clot and the treatment (S1 C.7, F.2,   */
/* F.2a, F.3, F.4; T-006). Real lengths in millimetres, scene lengths  */
/* in metres at MAGNIFICATION. "authored" = a rate or count no row     */
/* gives (S1 A.1 kind 2), shown under a labelled clock.                */
/* ------------------------------------------------------------------ */

/** Healthy lumen radius, real, mm (F-029; S1 F.2 R_0). */
export const LUMEN_R0_MM = LUMEN_DIAMETER_MM / 2;
/** Scene metres per real millimetre at MAGNIFICATION (F-143: 20 m). */
export const SCENE_M_PER_MM = MAGNIFICATION * 1e-3;
/** Seconds of a year (Julian; S1 B.4 and F-153 use 31,557,600). */
export const SECONDS_PER_YEAR = 31557600;

/** Remodelling threshold of the burden (F-085: the channel keeps its area
 *  until the plaque fills about 40 % of the area inside the inner elastic
 *  sheet); beyond it the lumen takes the loss (design choice, S1 M-15). */
export const REMODEL_LIMIT = 0.4;

/** Marks of the age dial (S1 F.2; design choice, SCENES gives five marks
 *  without ages; label of F-159 "typical ages"). */
export const AGE_MARKS = Object.freeze([15, 25, 35, 45, 52]);
/** Plaque burden at the marks, his path (S1 F.2 table: 0.40 = F-085's
 *  threshold, 0.70 after F-091; the rest authored). */
export const BURDEN_AT_MARKS = Object.freeze([0.12, 0.2, 0.3, 0.4, 0.7]);
/** Uneven growth (F-088): two jumps inside the linear stretches, + 0.03 at
 *  age 41 and + 0.15 at age 49 (S1 F.2; authored). A jump is drawn as a
 *  ramp of JUMP_YEARS of age (design choice: 0.6 s of a run). */
export const BURDEN_JUMPS = Object.freeze([
	Object.freeze({ age: 41, db: 0.03 }),
	Object.freeze({ age: 49, db: 0.15 }),
]);
export const JUMP_YEARS = 1;
/** Core share of the plaque area at the marks (F-080: over 10 % in three
 *  quarters of thin-cap plaques; values authored, S1 F.2). */
export const CORE_SHARE_AT_MARKS = Object.freeze([0, 0, 0.1, 0.2, 0.3]);
/** Foam cells drawn at the marks (F-073, F-076; counts authored). */
export const FOAM_CELLS_AT_MARKS = Object.freeze([0, 8, 16, 24, 30]);
/** Calcium specks and cholesterol crystals: share of the drawn budget at
 *  the marks ("a few" at 45, "some" at 52: F-081, F-082; authored). */
export const CRYSTAL_SHARE_AT_MARKS = Object.freeze([0, 0, 0, 0.3, 1]);
/** Stage keys at the marks (F-077, F-078, F-159; student names in SCRIPT). */
export const STAGE_AT_MARKS = Object.freeze([
	'dots',
	'streak',
	'pool',
	'cap',
	'thinCap',
]);
/** Fibrous cap: ONE thickness from the moment it exists (F-086 default
 *  55 um; F-079: never drawn thinning; S1 C-16). It spreads over the core
 *  between CAP_FORM_AGES (authored; its thickness never changes). */
export const CAP_THICKNESS_UM = 55;
export const CAP_FORM_AGES = Object.freeze([40, 45]);
/** Second life path (S2-07): each favourable card multiplies the growth
 *  rate by this (design choice; only the direction has rows, F-130 to
 *  F-134; fixed label of F-097). Heredity is locked (F-132). The second
 *  path's cap is drawn at 100 um (model value above the 84 um of stable
 *  plaques, F-086; never printed, review FM-12). */
export const CARD_FACTOR = 0.85;
export const LIFE_CARDS = Object.freeze(['tobacco', 'salt', 'exercise', 'heredity']);
export const LOCKED_CARDS = Object.freeze(['heredity']);
export const SECOND_PATH_CAP_UM = 100;

/** Along the vessel (S1 F.2; F-080, F-030): core 9 mm, shoulders of 2 mm
 *  each (authored, M-14), 13 mm in all between two branches 18 mm apart. */
export const PLAQUE_CORE_MM = 9;
export const PLAQUE_SHOULDER_MM = 2;
/** The station of Scenes 2-3 (UI-16; S1 C.7 rule C-08, F.2a): where the
 *  burden at age 52 is 0.51, the lumen area 0.81 of healthy and the
 *  diameter down by 10 % (near-wall factor 1.37). */
export const STATION_BURDEN = 0.51;

/** Age-dial runs (S1 B.4, F.2; F-153 formula): 6.0 s for each ten-year
 *  step, 4.2 s for the last step of seven years: ONE factor 5.26e7,
 *  "1 second = 20 months". */
export const AGE_RUN_SECONDS = Object.freeze([6.0, 6.0, 6.0, 4.2]);

/** Deposit relief at the station, form (c) of UI-17 (S1 F.2a, E.7): the
 *  drawn wall keeps a HEALTHY ARC round the seat; the deposit rises ahead
 *  from its lateral margin with a slope of at most 1.46 (so the lane
 *  distance d_min of E.6 holds) and covers the far half of the
 *  circumference. Its height is set so that the lumen area lost equals
 *  the C.7 value at the station (thin-layer area). Along the 40 m slab
 *  (2 mm of a 13 mm plaque) the station's cross-section is kept: a cell
 *  path never tilts along the stream (UI_RULES A.2). Design choices. */
export const DEPOSIT = Object.freeze({
	margin: 2.5, // a of the lateral margin, m ahead of the seat
	slope: 1.46, // steepest slope of the face (S1 E.7)
	knee: 0.2, // rounding of the foot and of the top, m
	arc: Math.PI * LUMEN_R, // arc covered by the deposit (half the wall), m
});

/** Scene 2 particles (S2-03; F-070 to F-072). Drawn size and the true
 *  size: the drawing factor is computed, never typed (S1 A.3). The drawn
 *  size is a PLACEHOLDER until src/bio exports its own (O-03). */
export const LDL_TRUE_NM = Object.freeze({ min: 18, max: 23 }); // F-071
export const LDL_DRAWN_M = 0.02;
/** Beads in the blood near the worked wall and in the wall (PERF_BUDGET
 *  D.3: 1,500 LDL beads in all). Authored split. */
export const LDL_COUNTS = Object.freeze({ blood: 500, wall: 1000 });
/** In-wall timing per bead, years of age after its entry (authored; no row
 *  gives a rate, S1 F.2): crossing the lining, change of tint, clumping. */
export const LDL_TIMING = Object.freeze({ cross: 0.6, change: 3, clump: 5, clumpTake: 2 });
/** Streak footprint on the worked wall (UI-17 wall target zone 4.2-6.1 m:
 *  4.0-6.0 m ahead on the floor wall): centre a, half-lengths along the
 *  stream and across, m; depth of the beads below the lining, m. */
export const STREAK = Object.freeze({ a: 5.0, halfS: 1.6, halfA: 0.8, depthMin: 0.05, depthMax: 0.6, clusters: 12 });

/** The monocyte of S2-04 (S1 F.2): rolling at 10 um/s = 0.2 m/s of scene
 *  in real time (inside F-063's 5-50 um/s, Unverifiable: labelled), over
 *  1.5 m (authored), then shortened steps (F-153 label). */
export const MONOCYTE = Object.freeze({
	rollSpeed: 10e-6 * MAGNIFICATION, // 0.2 m/s
	rollLength: 1.5,
	enterSeconds: 3,
	/** From the swap into the block (goIn() / skip() run in the world
	 *  fade's swap) until the block is fully clear: the fade's hold 0.1 s
	 *  + fade-in 0.35 s (src/core/fade.js HOLD_MIN_S, FADE_IN_S; UI-08).
	 *  Keep in step with those two constants. */
	enterFadeClearSeconds: 0.45,
	/** Still and flattened ON the lining in full view, counted from the end
	 *  of the fade-in, before the passage starts (bio review fix1 m-1, QA
	 *  recheck n-1). The passage's smoothstep adds about 0.3 s of barely
	 *  moving start, so the cell is seen on the lining for about 1 s.
	 *  Real seconds, not shortened by a skip. Authored. */
	enterHoldSeconds: 0.6,
	engulfSeconds: Object.freeze([1.5, 2.2, 3.2, 4.5]),
	diameterUm: 8, // F-016 monocyte; S1 F.2
	foamDiameterUm: 3 * RED_DIAMETER_UM.mode, // "about three red-cell widths" (F-084, art estimate, no number shown)
	flatten: 0.8, // arrest: flattens slightly (authored)
	/** "Skip step" plays the same sequence in 6 s: the hold on the lining
	 *  (fade clear + enterHoldSeconds, real seconds) and then the passage,
	 *  the four swallows and the followers' 5.5 s, all scaled by ONE factor
	 *  (monocyte.js SKIP_SCALE) so that the total is this. */
	skipSeconds: 6,
	/** Droplets visible at the start and arriving after swallows 1..4:
	 *  1, 2, 2, 3, 4 = 12 in all (PERF_BUDGET D.3: 12 droplets); after each
	 *  swallow more are waiting than before (SCENES S2-04). Authored. */
	droplets: Object.freeze([1, 2, 2, 3, 4]),
	followers: 3, // "three more monocytes arrive" (F-076, mice)
});

/** Scene 3 clocks (S1 F.3; F-154 formula). Replay stretches: laboratory
 *  minutes covered (F-103 anchors 1, 7.6, 17 min; 3 min authored) and
 *  seconds shown; ONE factor = total lab seconds / total shown = 46.8. */
export const CLOT_STRETCHES = Object.freeze([
	Object.freeze({ from: 0, to: 1, seconds: 1.3, key: 'activate' }),
	Object.freeze({ from: 1, to: 3, seconds: 2.6, key: 'paleStart' }),
	Object.freeze({ from: 3, to: 7.6, seconds: 5.9, key: 'threads' }),
	Object.freeze({ from: 7.6, to: 17, seconds: 12.0, key: 'red' }),
]);
/** Anchors of F-103 (minutes of the laboratory model) and the authored
 *  open diameter of the channel the plaque left (S1 F.3 items 2-3). */
export const CLOT_T = Object.freeze({ firstBuild: 1, sizeable: 7.6, closed: 17, fibrin: 3, pocketRed: 12 });
export const CLOT_D_SIZEABLE = 0.837; // o = 1 - d^2 = 0.30 at 7.6 min (M-09)
/** Lumen left by the full lesion at age 52 (S1 F.2: 0.50 of healthy). */
export const LESION_LUMEN_SHARE = 0.5;
/** Flow plateau (F-065: resting flow unchanged up to about 80 % diameter
 *  narrowing); the fall to zero over the last 20 % is authored (M-08). */
export const FLOW_PLATEAU_NARROWING = 0.8;
/** The cue before the tear (RC-15: at least 2 s) and the authored opening
 *  of the cap (no time claim, M-11; FM-09). */
export const TEAR = Object.freeze({ cueSeconds: 2, openSeconds: 3, flapThickness: 0.5 });
/** Where the cap tears in the world: THE tear patch of src/bio
 *  (deposit-shape.js TEAR_PATCH, one definition; review B-1): on the
 *  cap's lateral shoulder on the face of the deposit rising ahead (S1 F.2a
 *  form (c); F-099): s = the crack's place along the stream, a ahead, m;
 *  length along the stream and width up the face. At least 3 m from E
 *  (RC-15): the audit `rupture-distance` measures it. */
export const TEAR_SITE = Object.freeze({
	s: TEAR_PATCH.x,
	a: TEAR_PATCH.a,
	length: TEAR_PATCH.length,
	width: TEAR_PATCH.width,
});
/** Captures (S1 F.3 CAPTURE): six platelets on lanes that touch the patch
 *  (authored count); each stops within 1 ms real (inside F-101's "under
 *  2 ms"), i.e. 1e-3 x K seconds shown; the catches are spread over
 *  CAPTURE_SPREAD seconds (the waiting between them is cut out, C-09). */
export const CAPTURE = Object.freeze({
	count: 6,
	stopRealSeconds: 1e-3,
	maxRealSeconds: 2e-3, // F-101
	spreadSeconds: 2,
	laneY: PLATELET_THICKNESS_UM * SCENE_M_PER_UM * 1.8, // 0.036 m: touching
	activateSeconds: 1.0, // spiky over about 1 s shown (F-018)
	activeDiameterUm: 2.4, // ball of the same volume (review W-12; model value)
});
/** Clot instance budget (PERF_BUDGET D.2 / D.3 at P100; halved at P50):
 *  activated platelets, fibrin segments, trapped red cells. */
export const CLOT_COUNTS = Object.freeze({
	p100: Object.freeze({ platelets: 600, fibrin: 3000, red: 400 }),
	p50: Object.freeze({ platelets: 300, fibrin: 1500, red: 200 }),
	p25: Object.freeze({ platelets: 150, fibrin: 750, red: 100 }),
});
/** The clot in the world (authored; the channel closing is on the map):
 *  a mound on the patch, semi-axes at full size along the stream, out of
 *  the surface and across, m; it grows with the cube root of the closed
 *  share o (linear in T over 1-3 min: clot.js moundScale). The red part reaches farther up- and downstream (F-107). */
export const CLOT_MOUND = Object.freeze({ along: 1.2, out: 0.8, across: 1.0, redAlong: 1.35 });
/** Fibrin drawn thickness, m: PLACEHOLDER until src/bio exports its own;
 *  true 0.1-0.2 um = 2-4 mm of scene (F-109); the label factor is
 *  computed from the two. */
export const FIBRIN_DRAWN_M = 0.02;
export const FIBRIN_TRUE_UM = Object.freeze({ min: 0.1, max: 0.2 });
/** Muscle loss after occlusion (F-114: none before 20 min; F-115 points
 *  joined by straight lines in log t, authored interpolation). Minutes. */
export const MUSCLE_LOSS = Object.freeze([
	Object.freeze([20, 0]),
	Object.freeze([40, 0.38]),
	Object.freeze([180, 0.57]),
	Object.freeze([360, 0.71]),
	Object.freeze([1440, 0.85]),
]);
/** Time of reopening after occlusion for the two endings of S3-06 ("call"
 *  or "wait"): two authored sizes, both with survival, a moderate
 *  difference, no number shown (FACTS rulings item 3, SCENES G-07). Design
 *  choice; minutes. */
export const REOPEN_MINUTES = Object.freeze({ call: 120, wait: 360 });

/** Scene 4 (S1 F.4; F-123, F-155, F-127). */
export const TREATMENT = Object.freeze({
	magnification: 100, // F-155 recommendation; the label states it
	stentDiameterMm: 3.0, // F-123
	stentLengthMm: 18, // F-123
	wireDiameterMm: 0.36, // F-125, F-160
	wireStretchSeconds: 4.5, // each stretch at most 5 s (SCENES S4-03); speed authored
	wireStretches: 3,
	balloonHoldSeconds: 3, // SCENES S4-04; a real one 15-30 s (F-123)
	stentMaxHoldSeconds: 4, // SCENES S4-05
	flowReturnSeconds: 3, // S1 F.4, SCENES S4-06 (authored, M-17)
	contrastFillMm: 80, // S1 F.4
	meanVelocityMmS: MEAN_VELOCITY * 1000, // F-042: 139 mm/s
	/** Flow grade of F-127 shown while q rises (authored thresholds). */
	gradeAt: Object.freeze([0.15, 0.5, 0.95]),
});

/* ------------------------------------------------------------------ */
/* Update 01 (T-007, D-018 .. D-026): the cutaway model of the room,   */
/* its magnifier lens, the U01 age schedule, the fragment of S3-12 and */
/* the cardiac cycle driver of the two hearts. Model lengths are metres */
/* of the model on the table (x 40), lens lengths metres of the lens    */
/* picture (x about 3,000). The Scenes 1-3 constants above are not      */
/* changed by this block (the live Scene 2 switches to AGE_SCHEDULE_U01 */
/* in Wave B2, see docs/agent/tasks/T-007-api-sim.md).                  */
/* ------------------------------------------------------------------ */

/** Magnification of the cutaway model (F-185: RECOMMENDED 40, 30-50
 *  allowed; D-023 (3), D-025 (2)). The strip reads «40×» and
 *  «1 м={MM} мм» with MM = 1000 / M from this one constant. */
export const MODEL_MAGNIFICATION = 40;
/** Model metres per real millimetre (0.04 at 40x). */
export const MODEL_M_PER_MM = MODEL_MAGNIFICATION * 1e-3;
/** Distance of the cut face from E, m: the layout value of the xr
 *  review (D-020; ART_BIBLE K.2.1: centre at 1.55 m, yaw 0, elevation
 *  +3). N is computed from it (F-185 (a), bio C-1), never typed. */
export const MODEL_VIEW_DISTANCE = 1.55;
export const MODEL_ELEVATION_DEG = 3;
/** Drawn red cell: about 0.5 degree at the cut face's real distance
 *  (F-185 (a), bio ruling C-1). */
export const MODEL_RED_DEGREES = 0.5;
/** Drawn red-cell diameter on the model, m (13.5 mm at 1.55 m). */
export const MODEL_DRAWN_RED_M =
	2 * MODEL_VIEW_DISTANCE * Math.tan(((MODEL_RED_DEGREES / 2) * Math.PI) / 180);
/** Enlargement against the model, N = drawn size / (7.8 um x M)
 *  (F-185 (a): about 43 at 1.55 m). ONE N for every kind (F-002, F-017,
 *  F-020 ratios hold). The label shows twoFigures(N) (NOTE.note.30 {CN}). */
export const MODEL_ENLARGEMENT =
	MODEL_DRAWN_RED_M / (RED_DIAMETER_UM.mode * 1e-6 * MODEL_MAGNIFICATION);
/** Slow-motion factor of the model's blood (F-185: RECOMMENDED K_M =
 *  1,000; Simplification 40). Steady flow, never pulsing with the hearts. */
export const MODEL_K = 1000;
/** Fastest drawn model cell, degrees per second at MODEL_VIEW_DISTANCE:
 *  above it the state's K is raised (UI_RULES UI-19 (b); ART_BIBLE K.2.5
 *  state 6 "K raised so the throat stays under 15 deg/s"; F-185 (f): the
 *  label reads the factor used, the throat-to-healthy ratio is kept). */
export const MODEL_MAX_DEG_S = 15;
/** Healthy lumen radius on the model, m (F-029: 3.0 mm -> 12 cm). */
export const MODEL_LUMEN_R = LUMEN_R0_MM * MODEL_M_PER_MM;
/** Mean blood speed on the model at real time, m/s (F-042 x M). */
export const MODEL_MEAN_SPEED = MEAN_VELOCITY * MODEL_MAGNIFICATION;
/**
 * The 15 mm window of the 0.60 m cut face (F-185 (b), bio C-2, ART_BIBLE
 * K.2.1): healthy upstream 3 mm, the WHOLE plaque 10 mm (core 7-8 mm),
 * downstream 2 mm; throat at 40 % of the plaque length from its upstream
 * shoulder (ART K.2.1, design). Model frame: x along the vessel = the flow
 * direction (left to right for the student, as inside: UI-15, RC-07),
 * 0 at the middle of the cut face; y up; z towards the student; the
 * lumen axis lies IN the cut plane z = 0 (ART K.2.8) and the far half
 * (z < 0) is kept. The plaque is on the heart side = the lower band
 * (ART K.2.1, bio A-10, design choice that claims nothing): the lumen
 * stays a circle touching the healthy upper side (S1 F.2).
 */
export const MODEL_FRAME = Object.freeze({
	upstreamMm: 3,
	plaqueMm: 10,
	downstreamMm: 2,
	coreMm: 7.5,
	throatShare: 0.4,
	xStart: -0.3,
	xEnd: 0.3,
});
/** x where the plaque starts (upstream shoulder) and ends, model m. */
export const MODEL_PLAQUE_X0 = MODEL_FRAME.xStart + MODEL_FRAME.upstreamMm * MODEL_M_PER_MM;
export const MODEL_PLAQUE_X1 = MODEL_PLAQUE_X0 + MODEL_FRAME.plaqueMm * MODEL_M_PER_MM;
/** Entries of the geometry tables sent to the flow chunk (PERF_BUDGET
 *  "Simulation allocation" condition (1): 64 floats as vec4[16]). */
export const MODEL_TABLE_SIZE = 64;
/** Cells shrink to nothing over the last 2 cm at both cut ends, hidden
 *  by the stand forks (R11 Q4 item 4; ART_BIBLE K.2.4): no pop. */
export const MODEL_END_FADE = 0.02;
/** ... but never to zero (QA m-2, render review C3, PERF_BUDGET condition
 *  (2): no zero-scale instance inside `count`): at the wrap a cell is at
 *  least this share of its size, a 0.7 mm speck behind the stand fork for
 *  one frame (under one pixel at 1.55 m). Design value, claims nothing. */
export const MODEL_END_FADE_FLOOR = 0.05;
/** Room rule of the volume coordinate (QA m-2): where a drawn red cell
 *  cannot be drawn at least this share of its size (a balloon filling the
 *  lumen, a full block, the wire in a narrow channel: S1 C.7, F-123),
 *  the lane volume there is 0, so no cell is laid there: the blood is
 *  pushed out of that segment, no cell waits there at zero size. */
export const MODEL_ROOM_MIN = 0.05;
/**
 * Drawn counts (ART_BIBLE K.2.4 coverage rule, hyp. until the art's
 * sheet: 35-50 % of the open channel covered, about 180-260 red cells,
 * 9-13 platelets, at most one white cell in view). `redVisible` red cells
 * are ALWAYS in the model (the lane period is the volume of the geometry
 * in force, so no instance waits hidden: render review C3, PERF_BUDGET
 * condition (2)); in a narrowed state they are a little denser per volume
 * (a thinned picture either way, NOTE.note.35). Platelets and the white
 * cell follow F-015 (1 per 20 red; 1 per 714 red: the one white cell is
 * in view about 220 / 714 of the time, never more than one).
 */
export const MODEL_COUNTS = Object.freeze({ redVisible: 220 });

/**
 * Age schedule of Update 01 (F-153 as amended 2026-12-05, F-183, D-023,
 * bio ruling L-7): the dial runs 15 -> 65 in five equal runs of ten years
 * (one label "1 second = 20 months"). Burden = plaque area / area inside
 * the inner elastic sheet AT THE THROAT (S1 F.2 geometry rule, F-085):
 *   25 and 35: channel unchanged; 45: 0.40 (F-085, the channel still
 *   unchanged, the wall bulged outward); 55: visibly narrowed (0.78:
 *   about 39 % of the diameter, authored); 65 = today: 75 % of the
 *   diameter (D-023: 70-80 %; b = 1 - 0.6 x 0.25^2 = 0.9625).
 * Along the plaque the burden is the throat value times plaqueShapeU01
 * (age-u01.js): at 65 the upstream shoulder station of Scenes 2-3 holds
 * b = 0.70 = 29 % of the diameter (F-165, L-7) and the seat of UI-16
 * b = 0.51 (10 %). Values between the marks: linear, with the uneven
 * jumps of F-088 (authored). Core, foam, crystal and stage rows as the S1
 * F.2 table, extended to six marks (authored; F-077, F-080, F-081,
 * F-082, F-159). LDL entry 5 % before 15, 70 % at 15-25, 25 % at 25-65
 * (F-153 as amended).
 */
export const AGE_SCHEDULE_U01 = Object.freeze({
	marks: Object.freeze([15, 25, 35, 45, 55, 65]),
	runSeconds: Object.freeze([6, 6, 6, 6, 6]),
	burdenThroat: Object.freeze([0.12, 0.2, 0.3, 0.4, 0.78, 0.9625]),
	jumps: Object.freeze([
		Object.freeze({ age: 41, db: 0.03 }),
		Object.freeze({ age: 59, db: 0.06 }),
	]),
	coreShare: Object.freeze([0, 0, 0.1, 0.2, 0.25, 0.3]),
	foamCells: Object.freeze([0, 8, 16, 24, 28, 30]),
	crystalShare: Object.freeze([0, 0, 0, 0.3, 0.7, 1]),
	stage: Object.freeze(['dots', 'streak', 'pool', 'cap', 'thinCap', 'thinCap']),
	capFormAges: Object.freeze([40, 45]),
	ldlEntry: Object.freeze({ before15: 0.05, from15to25: 0.7, from25: 0.25, lastAge: 65 }),
	/** Diameter narrowing at the throat "today" (D-023 70-80 %; design 75 %). */
	todayNarrowing: 0.75,
	/** Shoulder station of Scenes 2-3 at 65 (F-165, L-7): b 0.70 = 29 %. */
	shoulderBurden: 0.7,
});

/**
 * States of the cutaway's clot, crack, healing and treatment (ART_BIBLE
 * K.2.5, F-186, F-190, F-191, F-123, S1 C.7). Places in mm from the
 * plaque's upstream start (xi):
 *   crack at the upstream shoulder (K.2.5 state 7; the inside tear's
 *   side), the clot from there over the throat (pale head at the crack,
 *   red part downstream, F-107); fill 1 = blocked (F-127 grade 0).
 *   partialFill: the "fragment" state of S3-12 mark 1 (F-190 round 2: a
 *   PARTIAL clot with blood flowing past; 84 % of the diameter at the
 *   throat, q 0.91 under S1 C.7, cells inside UI-19 at K_M).
 *   healStepDb: the healed small crack of S3-12 mark 2 (F-191): the
 *   throat burden one step higher (75 % -> 80 % of the diameter; authored
 *   size, no number shown).
 *   stent: 13 mm over the 10 mm plaque with 1.5 mm landings (F-185 (b),
 *   ART K.2.8; F-123: the lumen at the stent radius = healthy).
 */
export const MODEL_LESION = Object.freeze({
	crackXi: 2,
	clotXi0: 1.4,
	clotXi1: 5.6,
	clotCoreXi: Object.freeze([2.4, 4.4]),
	partialFill: 0.35,
	healStepDb: 0.0135,
	stentXi: Object.freeze([-1.5, 11.5]),
	/** Fragment of S3-12 (F-190; ART K.2.5 state 11; bio A-10): drawn 3-8 mm
	 *  on the model (design 6 mm), leaving the clot's downstream end. */
	fragmentDrawnM: 0.006,
	fragmentLane: Object.freeze({ rho: 0.15, psi: 0.5 }),
	fragmentBreakSeconds: 0.8,
	/** If the fragment's trip at the model's K would be longer than this,
	 *  it runs as a labelled lapse with the model blood hidden (RC-11
	 *  pattern of the age runs; the lesson-designer may choose). */
	fragmentMaxRealSeconds: 12,
	fragmentLapseSeconds: 6,
	/** Flow back after the stent (S1 C.7, SCENES S4-06; authored, M-17). */
	flowReturnSeconds: 3,
});

/**
 * Magnifier stations along the open channel (xr review 4.1, ART_BIBLE
 * K.4.1; SCENES U.4): healthy upstream (Model_Cutaway_Station_1), the
 * upstream shoulder with the cap (the cap station of S2-11), the throat,
 * just after the throat (the slow back-eddy, lens only: D-020 (2),
 * F-186), downstream; and the clot (blocked states). xi in mm from the
 * plaque's upstream start; design places.
 */
export const MODEL_STATIONS = Object.freeze({
	upstream: -1.5,
	cap: 2.07,
	throat: 4,
	after: 6.5,
	downstream: 11,
	clot: 3.2,
});

/**
 * The magnifier lens (D-021 (2), D-026: a barrel in the normal eye passes;
 * ART_BIBLE K.4; F-185 (g), bio C-3, Simplification 41). Frame: origin at
 * the centre of the rim plane, +z towards the student, the content behind
 * it down to the back patch (the wall) at z = -depth; +x = the flow
 * direction (as the model), +y up.
 *   redDrawnM: drawn red cell 23.4 mm = 0.9 degree at 1.45 m (ART K.4.4
 *     design "about 3,000x: red cell 23 mm"); magnification = drawn /
 *     7.8 um, computed (two figures on the strip and the scale bar).
 *   openingR: picture opening 0.27 m wide (UI-124, ART K.4.2).
 *   depth: barrel depth 0.11 m (K.4.3 form A: 0.10-0.12 m).
 *   wallZ / frontZ: the en-face stations' wall (the art's back patch,
 *     src/bio/lens.js LENS_FACE.wallZ, 2 mm in front of the barrel's back
 *     disc) and the front of the content (LENS.content.near): every en
 *     face cell's whole extent lies between them (T-007 fix round).
 *   distance: rim at 1.40 m from E (K.4.2).
 *   maxDegS: fastest healthy lens cell (design, inside RC-05; the lens's
 *     own slow motion is computed from it, F-185 (g)).
 *   speedRatioMax: drawn speed in a faster spot at most this times the
 *     healthy lens speed (the sound's `speed` 1-2, F-165 FN-U-S1); the
 *     spot's K is raised by the rest and the strip reads it.
 *   red: drawn red cells (render 4: at most 18 k triangles per eye; 48 on
 *     the 80-triangle mesh = 3.8 k); platelets 1 per 20 (F-015); one
 *     white lane whose period keeps 1 per 714 on average.
 *   eddy: the slow turning back just after the throat (F-186: "a few
 *     cells drift back and turn", not a whirlpool): ellipses a x b, one
 *     turn in `seconds`; the separated layer up to `sepDepth` from the
 *     wall drifts back. Authored. Shown only when the throat is narrowed
 *     by at least `minNarrowing` (F-186: the separated region is behind
 *     a marked narrowing; design threshold) and blood flows.
 *   scaleBarUm: the scale bar's value (8 characters at most, UI-124).
 */
export const LENS = Object.freeze({
	redDrawnM: 0.0234,
	openingR: 0.135,
	depth: 0.11,
	wallZ: -0.108,
	frontZ: -0.006,
	distance: 1.4,
	maxDegS: 5,
	speedRatioMax: 2,
	red: 48,
	plateletShare: 1 / 20,
	eddy: Object.freeze({ lanes: 6, a: 0.06, b: 0.018, seconds: 12, sepDepth: 0.035, minNarrowing: 0.5 }),
	scaleBarUm: 10,
	section: Object.freeze({
		capUm: 58,
		lumenM: 0.065,
		zFace: -0.01,
		cellsZ: Object.freeze([-0.04, -0.012]),
		rowClearM: 0.001,
		layerGapM: 0.0015,
		layerPitchM: 0.047,
		platelets: 1,
	}),
});
/*
 * LENS.section - the cap station seen IN SECTION (bio B3, F-185 round 5
 * (i); ART_BIBLE K.4.4). The lens looks at the plaque cut lengthwise as
 * on the model's cut face: lumen side up, the cap a pale fibrous band,
 * the edge of the yellow core below it, blood only in the lumen part.
 * One contract with the art (src/bio/lens.js LENS_SECTION: capTop 0.07,
 * faceZ -0.01, cells z -0.04 .. -0.012, cap from the model's shoulder).
 *   capUm: cap thickness 58 um (F-185 (i): 55-62 um, "thinner than
 *     65 um"; F-079 thin cap; the model's drawn shoulder cap, 2.32 mm at
 *     40x) -> 174 mm at the lens's 3,000x, 64 % of the 0.27 m opening.
 *   lumenM: height of the lumen strip above the cap surface in the
 *     opening, 65 mm (design: the row against the cap and two layers
 *     above it; the rest of the opening is cap and 31 mm of core edge).
 *   zFace: the section plane (the tissue's cut face) 10 mm behind the
 *     rim plane (the rim's lip reaches -4 mm). Every cell is behind it.
 *   cellsZ: the slab the cells' WHOLE extent stays in, 28 mm = 9 um deep
 *     (a section a few micrometres thick, as on a slide; depth reddening
 *     of the cells there at most 3 %, the section's <= 10 %, bio B3).
 *   rowClearM: the row against the cap (F-053, F-055: red cells reach
 *     the wall, no cell-free band at this scale): flat cells (S1 E.2) one
 *     largest drawn cell (8.7 um) plus this apart, so neighbours never
 *     cut each other.
 *   layerGapM / layerPitchM: two layers of tumbling cells above the row,
 *     this clear of each other, about two cells apart along the flow;
 *     each layer slides at its own near-wall speed (the shear shows).
 *   platelets: platelets in the slab (F-015: 1 per 11-36 red; F-056).
 */

/**
 * The cardiac cycle driver of the two hearts (U-4; F-040, F-162, F-164,
 * F-188, F-189, F-194; Simplifications 26, 46, 47; SOUND_LIST I.2;
 * ART_BIBLE K.3.5). One clock for both hearts, the monitor and the sound.
 *   rest 70 per minute (F-040, F-188); stairs 100 (F-188, FN-U-S2, D-025
 *   (4)); ramp up over 8 beats, down over 12 (per-beat periods on a
 *   smooth step); dub (first -> second sound) 320 ms at 70, 0.5 % shorter
 *   per beat per minute faster: 272 ms at 100 (F-162, FN-U-S2).
 *   Squeeze from the first sound to the second, relax over 200 ms after
 *   it, atria about 100 ms before the first (F-194 (4), ART K.3.5).
 *   Region weights: the patient's LAD territory beyond the block 0.1 in
 *   states (c) and (c') (F-194 (6): 0-0.2, never negative), eased over
 *   about 3 beats; (d) the saved muscle 1, the scar 0 above the scar
 *   threshold of the territory weight (F-192; the art paints R rising 0
 *   -> 1 to the core). Gauges "blood pushed per beat", ml: healthy rest
 *   70 (F-188), stairs a little more (authored, no number), patient (c)
 *   about 47 (F-189: 45-50), (d) about 55 (F-189).
 */
export const CARDIAC = Object.freeze({
	restRate: 70,
	stairsRate: 100,
	upBeats: 8,
	downBeats: 12,
	dubAt70: 0.32,
	dubPerBpm: 0.005,
	relaxSeconds: 0.2,
	atrialLead: 0.1,
	ladBlocked: 0.1,
	easeBeats: 3,
	scarThreshold: 0.55,
	overlayRampSeconds: 0.5,
	gaugeMl: Object.freeze({ rest: 70, stairs: 75, blocked: 47, monthsLater: 55 }),
	fragmentSpots: 3,
});

/* ------------------------------------------------------------------ */
/* Update 02 (T-008 Wave B; D-036, D-037, D-040): the cell ride, the   */
/* L2 blood column and plug of the in-body heart's LAD, the ECG trace, */
/* the flow streak speeds per level. API: docs/agent/tasks/            */
/* T-008-api-sim.md. Every comfort number is UI_RULES part V's.        */
/* ------------------------------------------------------------------ */

/**
 * The cell ride (UI_RULES V.1, UI-140..UI-150; FACTS F-208 and its
 * rulings (1)-(18); bio plan V-3..V-12; render review V-C2, V-R5..V-R7).
 * Scene units: metres at the ride's magnification M = pod diameter /
 * 7.8 um (F-208 (13): 2.4 m -> about 310,000x, computed in ride.js).
 *   podDiameterM     the pod's red-cell outline, xr UI-149 / J.16, art
 *                    V.4.1 (2.4 m); F-208 (1): exactly one neighbour's size
 *   podHeightM       inside height of the thickness-stretched pod (art
 *                    V.4.1: 1.8-2.0 m; X-38); used for the cells' clearance
 *   eyeAboveFloorM   E above the pod floor (UI_RULES V.1: 1.20 m)
 *   eyeWallM         d: E above the lining, the ride lane (art V.4.3: 3-4 m;
 *                    bio F-208 (14): 10-13 um ACCEPTED; 3.5 m = 11 um)
 *   vdLimit / vdPlanning, vLimit / vPlanning   UI-142 (per s; m/s)
 *   rampSeconds      UI-143 planning (band 2-4 s), smoothstep speed ramps
 *   accelLimit / aOverDLimit   UI-143 (m/s^2; per s^2)
 *   rides            seconds from the first motion to the stop, rides 1-3
 *                    (SCENES V.5: 18, 16, 15; UI-144 band 12-20)
 *   cueSeconds       press -> first motion (UI-145: 1.0-1.5 s)
 *   calmStopSeconds  speed 0 within 1.0 s of a calm press (UI-146, RC-12);
 *                    calmGlassSeconds the glass opaque (xr's ramp)
 *   keepOutM / headMoveM   UI-148 / UI-07 (1.0 m while moving), the audit's
 *                    head shift (V.4 ride-neighbours: 0.3 m); clearanceM =
 *                    the distance every drawn cell keeps from the eye LINE
 *                    (keep-out + head shift + 0.3 m margin), so no cell ever
 *                    comes within 1.0 m of a head moved 0.3 m
 *   podClearanceM    gap between a cell and the pod's outline (ellipse in
 *                    the cross-section; xr/art own the real shape)
 *   trueKeepOutM     the still true-density moment (UI-148, UI-07 S1-07
 *                    exception: still cells fade only within 0.5 m)
 *   spinMaxDegS      UI-148
 *   red              drawn red cells at P100; the ride draws tierCount(n,
 *                    RIDE_TIER) of src/render/tier.js (p50 until DC-V02-R1,
 *                    render V-R7)
 *   plateletShare    1 per 20 red (F-015), x the near-wall excess (F-056)
 *   box              the populated volume (lateral half-width, top above
 *                    the lining, length along the axis); windowAheadM = the
 *                    window's centre ahead of the pod at the start pose, so
 *                    every wrap point stays beyond wrapClearM ahead and
 *                    behind the pod (render V-C2: nothing ends nearer than
 *                    20 m; the haze is complete there)
 *   nearLodM         lanes whose centre line passes within this of the eye
 *                    line use the near red-cell geometry (render 2.5)
 *   gMaxCheck        largest ride travel G (wall shear x shown seconds) the
 *                    no-overlap layout is checked for: v/d 0.25 x 20 s
 *   dcRows           DC-UI-30 rows A-E (v/d, ramp s); F = C with the
 *                    membrane opaque (xr)
 */
export const RIDE = Object.freeze({
	podDiameterM: 2.4,
	podHeightM: 2.0,
	eyeAboveFloorM: 1.2,
	eyeWallM: 3.5,
	vdLimit: 0.25,
	vdPlanning: 0.2,
	vLimit: 1.0,
	vPlanning: 0.6,
	rampSeconds: 3,
	rampBand: Object.freeze([2, 4]),
	accelLimit: 0.5,
	aOverDLimit: 0.15,
	rides: Object.freeze([18, 16, 15]),
	lengthBand: Object.freeze([12, 20]),
	cruiseShareMin: 0.5,
	maxRides: 3,
	maxMotionSeconds: 60,
	cueSeconds: 1.2,
	cueBand: Object.freeze([1.0, 1.5]),
	stillBeforeSeconds: 1.0,
	stillAfterSeconds: 1.0,
	calmStopSeconds: 1.0,
	calmGlassSeconds: 0.3,
	keepOutM: 1.0,
	headMoveM: 0.3,
	clearanceM: 1.6,
	podClearanceM: 0.3,
	trueKeepOutM: 0.5,
	spinMaxDegS: 10,
	red: 160,
	plateletShare: 1 / 20,
	box: Object.freeze({ halfWidthM: 16, topM: 13, lengthM: 48, windowAheadM: 14, wrapClearM: 22 }),
	nearLodM: 9,
	gMaxCheck: 5,
	dcRows: Object.freeze([
		Object.freeze({ id: 'A', vd: 0.1, ramp: 3 }),
		Object.freeze({ id: 'B', vd: 0.15, ramp: 3 }),
		Object.freeze({ id: 'C', vd: 0.2, ramp: 3 }),
		Object.freeze({ id: 'D', vd: 0.2, ramp: 2 }),
		Object.freeze({ id: 'E', vd: 0.25, ramp: 3 }),
	]),
	/** The still true-density moment (F-208 (5)/(15), V-8, SCENES V3-03):
	 *  still cells packed round the pod at true density (F-014) in the box
	 *  below, laid by random sequential placement without overlap; what
	 *  random placement cannot reach (it jams below the true 45 % volume
	 *  share) is the art's packed-cell backdrop (as S1-07, F-148 cond. 2). */
	trueBox: Object.freeze({ halfWidthM: 7, topM: 9, behindM: 3, aheadM: 8, attempts: 40000 }),
	trueMax: 260,
});

/**
 * The ECG trace on the monitor (F-210 rulings 1-10; ART_BIBLE V.9.6):
 * ONE generic lead drawn on the lesson's one cycle driver (F-164), at a
 * CONSTANT sweep in seconds (F-210 (10): complexes stand closer at 100 per
 * minute, the QRS keeps its width). Times in seconds from the first heart
 * sound S1 of the beat (cardiac.js sinceBeat 0); design values inside the
 * sourced order (F-210 (10): P starts about 160 ms and R peaks about 40 ms
 * before S1, T peaks about 250 ms after it and ends near S2). Amplitudes
 * as shares of R. The T wave scales with the beat's S1 -> S2 gap (dub):
 * it ends at S2, peaks 70 ms before it, starts 180 ms before it.
 *   sweepSeconds   3 beats at 70 per minute (art V.9.6), constant
 *   gapShare       the erase gap ahead of the head (0.4 of 8 degrees)
 *   stRaised       F-210 (4): 10-25 % of the QRS height, design 18 %; only
 *                  in the blocked state (c), never on the stairs (F-210 (3))
 *   fastTraceRate  the static-trace fallback switches to the 100 trace at a
 *                  sweep wrap once the rate passes this (F-210 (10))
 */
export const ECG = Object.freeze({
	sweepSeconds: (3 * 60) / 70,
	gapShare: 0.05,
	p: Object.freeze({ start: -0.16, end: -0.07, amp: 0.12 }),
	q: Object.freeze({ at: -0.052, half: 0.01, amp: -0.08 }),
	r: Object.freeze({ at: -0.04, half: 0.014, amp: 1 }),
	s: Object.freeze({ at: -0.024, half: 0.011, amp: -0.2 }),
	j: -0.012,
	t: Object.freeze({ startBeforeS2: 0.18, peakBeforeS2: 0.07, amp: 0.28 }),
	stRaised: 0.18,
	stBand: Object.freeze([0.1, 0.25]),
	stRiseSeconds: 0.02,
	fastTraceRate: 85,
	ringBeats: 8,
	resyncPerBeat: 0.02,
});

/**
 * The LAD of the in-body heart at L2 (ART_BIBLE V.9.7; FACTS F-189
 * D-040 clauses (i)-(vi), F-204 (12)-(13), F-195; D-040): the red blood
 * column narrowed by the story's value (the cutaway's: sectionU01 of the
 * U01 age schedule), the plug, the streaks beyond and upstream, and the
 * supply overlay of the territory, as ramps in seconds (never an instant
 * change). Sequence of the "what if" (V.9.7 order): plug closes, streaks
 * beyond ease out, outline draws in, single hatch and the contraction
 * ramp together; the ECG's raised ST comes in over the whole sequence
 * (F-189 (iv)). Design values (hyp.) unless cited.
 *   plugSeconds      the plug closing at the throat (design)
 *   beyondSeconds    streaks beyond ease to a stop (V.9.7: about 1 s)
 *   outlineSeconds   dashed outline draws in (V.9.7: 0.5 s)
 *   hatchSeconds     single hatch and contraction (V.9.7: about 2 s)
 *   upstreamBlocked  upstream streak factor while blocked (F-204 (13): they
 *                    slow, never stop, speed up or reverse; design 0.5)
 *   reopenSeconds    streaks resume beyond the spot (F-189 (v): about 1 s)
 *   ladWeight        territory contraction while short of blood (F-189:
 *                    0-0.2; CARDIAC.ladBlocked)
 */
export const LAD_STORY = Object.freeze({
	plugSeconds: 1.5,
	beyondSeconds: 1.0,
	outlineSeconds: 0.5,
	hatchSeconds: 2.0,
	upstreamBlocked: 0.5,
	reopenSeconds: 1.0,
	ladWeight: CARDIAC.ladBlocked,
});

/**
 * Flow streak speeds per level (FACTS F-204 (10)-(13), F-205, F-042;
 * ART_BIBLE V.9.5; UI_RULES UI-152 cap). One rule for every level: the
 * streaks move at the TRUE mean x M on the real-time clock; where the peaks
 * exceed the cap they are capped and the means stay true; the surge stays
 * visible (peak >= 2 x the between-beat speed, never backward) and keeps
 * moving between beats; where a class's mean cannot meet that under the
 * cap, the WHOLE level gets one reduced factor (computed) with SCRIPT
 * V.note.15 on the strip. Level factors M and distances are design values
 * of ART_BIBLE V.9.4.1 (xr rules them; the build computes the strip).
 *   capDegS       UI-152 pattern speed limit at life size (10 deg/s)
 *   minSurge      F-204 (10): peak at least about twice the between-beat
 *   minBetween    blood keeps moving between beats (F-204 (4)): the
 *                 between-beat speed is at least this share of the mean
 *                 (design)
 *   classes       true mean (m/s) and the true peak / mean ratio:
 *     aorta       ascending, 10 cm/s mean, peak 1.37-1.61 m/s (F-204)
 *     aortaDesc   descending, at most about 17 cm/s, peak 0.91-1.49 (F-204)
 *     coronary    LAD 13.9 cm/s (F-042); centre peak 680 / mean 278 mm/s
 *                 (F-208), surge while the heart RELAXES (F-204 (12), F-045)
 *     artery      other large arteries and the pulmonary trunk: "10-20 cm/s
 *                 in the large vessels" (F-204 (4)), 15 cm/s, ratio design
 *     vein        slower and steady (F-205; design 0.6 x artery), no surge
 *   levels        M and the nearest viewing distance of each class in view
 *                 (classes absent from a level's view are not listed)
 */
export const STREAKS = Object.freeze({
	capDegS: 10,
	minSurge: 2,
	minBetween: 0.2,
	classes: Object.freeze({
		aorta: Object.freeze({ mean: 0.1, peakRatio: 14, wave: 'systole' }),
		aortaDesc: Object.freeze({ mean: 0.17, peakRatio: 7, wave: 'systole' }),
		coronary: Object.freeze({ mean: 0.139, peakRatio: 2.45, wave: 'diastole' }),
		artery: Object.freeze({ mean: 0.15, peakRatio: 5, wave: 'systole' }),
		vein: Object.freeze({ mean: 0.09, peakRatio: 1, wave: 'steady' }),
	}),
	levels: Object.freeze({
		L0: Object.freeze({ M: 1, dist: Object.freeze({ aorta: 2.0, aortaDesc: 2.05, coronary: 2.0, artery: 2.0, vein: 2.0 }) }),
		L1: Object.freeze({ M: 2.5, dist: Object.freeze({ aorta: 2.0, aortaDesc: 2.1, coronary: 1.91, artery: 2.0, vein: 2.0 }) }),
		L2: Object.freeze({ M: 5, dist: Object.freeze({ aorta: 2.1, coronary: 1.95, artery: 2.1, vein: 1.95 }) }),
	}),
});
