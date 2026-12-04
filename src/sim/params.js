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
