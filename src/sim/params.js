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
