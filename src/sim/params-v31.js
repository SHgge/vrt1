/**
 * @file Simulation parameters of route V3.1 (owner: hemodynamics-sim-
 * engineer; T-009 wave 2, D-047). Kept apart from params.js so that they
 * travel only in the route V chunk (student JS budget, PERF_BUDGET E.1);
 * the same rule: every value cites its FACTS row or says "design".
 */
import { MODEL_MAGNIFICATION } from './params.js';
/** The V3.1 section: the 40x model scaled by this ONE factor (F-185 round
 *  8 (l); D-051 raised it): the strip's «{M}×» is 40 x SECTION_SCALE, and
 *  every on-screen value (M, «1 м={MM} мм», the cells' N, K_M, the
 *  particles' K) is computed from it, never typed. The model's own frame
 *  stays 40x metres; the art scales its frame by it. The clot hold's R must
 *  stay clear of M (audits-v31 V-04: more than 10 % apart). */
export const SECTION_SCALE = 3.625;
export const SECTION_MAGNIFICATION = MODEL_MAGNIFICATION * SECTION_SCALE;

/**
 * Holds of the section (EXPERIENCE-V3.1 W4, W5, W7; UI-67: a hold runs, a
 * release keeps the progress; at most 5 s a stretch). Design values.
 *   age     stops of the age hold (F-153 round 8: every stretch's «{MO}»
 *           computed from that stretch; F-159 marks 25/35/45/65); demo 15 ->
 *           35 -> 65 (EXPERIENCE 1a)
 *   clot    clot time T (minutes of clotCurves, F-103) at the two stops and
 *           the held seconds: ONE factor R = lab seconds / held seconds
 *           (F-154 V3.1 (10)): 8.5 min and 17 min in 4 + 4 s -> 127.5 both
 *           stretches, «130× хурдан», never close to M beside «{M}×». The first
 *           stop is the pale head (closed share 0.43, inside F-154 (11)'s
 *           0.3-0.45; red part not yet grown, F-107)
 *   tear    the authored tear 0..1 (no clock, F-154 V3.1 (9)): the first
 *           `platelets` stick from tear progress `from` (F-101, F-099)
 *   caught  the clot's own cells drawn at the model's N (F-154 (10),
 *           NOTE.note.30): platelets (6 at the tear, the rest in the pale
 *           head, a few in the red part, F-107) and red cells (red part)
 *   tools   W7: seconds per hold (wire, balloon, stent); the balloon rides
 *           its shaft over the wire for the first `arrive` of its hold
 *           (bio V3.1 Q-B); after the stent the balloon deflates and
 *           withdraws by itself (EXPERIENCE W7: <= 3 s), then the flow
 *           returns (MODEL_LESION.flowReturnSeconds, S1 C.7)
 */
export const SECTION_HOLDS = Object.freeze({
	age: Object.freeze({ from: 15, stops: Object.freeze([25, 35, 45, 65]), seconds: Object.freeze([4, 4, 4, 5]) }),
	ageDemo: Object.freeze({ from: 15, stops: Object.freeze([35, 65]), seconds: Object.freeze([5, 5]) }),
	clot: Object.freeze({ stopsT: Object.freeze([8.5, 17]), seconds: Object.freeze([4, 4]) }),
	tear: Object.freeze({ platelets: 6, from: 0.55 }),
	caught: Object.freeze({ platelets: 16, red: 24, redStagePlatelets: 3 }),
	tools: Object.freeze({ seconds: Object.freeze([4, 4, 4]), arrive: 0.35, deflateSeconds: 1.5, withdrawSeconds: 1.5 }),
});

/**
 * Red-cell turning in the ride (bio 2026-12-09 V3 part 2.2; F-208): a
 * Jeffery orbit about the LATERAL axis only (the vorticity axis), disc
 * aspect 0.32 (hyp.): one turn in 2 pi (a + 1/a) / s (about 130 s at
 * s = 0.17 per s), about 1 deg/s lying along the flow, flips at up to
 * s / (1 + a^2) (about 9 deg/s, <= UI-148's 10). Per cell: the phase and a
 * tilt of the disc toward the lateral axis (design, at most tiltDeg).
 */
export const JEFFERY = Object.freeze({ aspect: 0.32, tiltDeg: 30 });

/**
 * The route V3.1 rides (D-047 (1), (4); EXPERIENCE W3, W8): ride 1 a real
 * journey of 30 s, ride 3 18 s (48 of UI-144's 60 s of motion). Same K,
 * ramps and limits as RIDE; only the length band is widened for route V
 * (D-047 (4), checked on the headset, DC-UI-30). trueMoveSeconds: the
 * «Бодит цус» press during travel (about 4 s, EXPERIENCE W3); the packed
 * layout is checked for no overlap over this much travel.
 */
export const RIDE_V31 = Object.freeze({
	rides: Object.freeze([30, 18]),
	lengthBand: Object.freeze([12, 30]),
	trueMoveSeconds: 5,
});

/**
 * The ride's drawn density (bio pre-ruling R-1 of 2026-12-10; FACTS F-148
 * round 2026-12-10): RIDE.red red cells (P100) laid by rings of lane
 * distance from the eye line so that drawn per true cell falls with
 * distance and never rises ("fewer farther away"); the strip's «1/{N}» is
 * the NEAR value only: true red cells within nearM of the eye / drawn
 * there (ride.labels.N). Design values.
 *   nearM    the near window (sphere round the eye, m; the haze starts
 *            deepening at 6 m and is complete at 22 m, render V-C2)
 *   binM     ring width of the stratified layout (m)
 *   grade    fall of drawn per true cell per metre of lane distance
 *            (keeps the fall strict against the rounding of small rings)
 *   shellsM  shells ahead the audit checks after the near window (m)
 */
export const RIDE_DENSITY = Object.freeze({ nearM: 10, binM: 1, grade: 0.005, shellsM: Object.freeze([10, 16, 22]) });
