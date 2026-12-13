# T-009 wave 2 follow-up, sim: balloon -> stent monotone; ride density 240

Owner: hemodynamics-sim-engineer. Date: 2026-12-10. Source of every number: `selftestV31({ seed: 1 })` (V-11..V-13 new),
`selftestU02({ seed: 1 })` (44/44), `selftestU01({ seed: 1 })` (37/37), Node, CPU twins only; production builds of HEAD
4d83410 with and without the src/sim set (scratch worktree). Rulings applied: bio 2026-12-10 R-1 (F-148 round
2026-12-10), bio V3 part 2 (2.1 no pulse, 2.2 lateral Jeffery turning, 2.4 platelets 1 per 20, no white cell).

## 1. Balloon -> stent never narrows again (bug at the source)

Cause: `toolsAt` started the stent's opening at 0 (`smooth01(q)`), so the first frame of the stent hold pushed
`stentOpen` 0 after the balloon had pressed 0.85; the model's own art parameters did the same on `setStent(small p)`
(`a.stentOpen = patch.stent`), and a balloon-only deflation followed `0.85 x balloon` back down.

Fix:
- `src/sim/cutaway.js`: `BALLOON_PRESS = 0.85` (design; the art's STATES.balloon). The model keeps `params.pressed`, the
  widest the balloon opened since the last seek; the art opening is `max(stent, BALLOON_PRESS x pressed)` on every
  balloon or stent change (story timeline AND the lesson's direct `setBalloon(p)` / `setStent(p)` lever path).
- `src/sim/section-v31.js`: the stent opens from `BALLOON_PRESS` to 1 over its hold; a stop's value ends its step
  (`tools.set(2)` = balloon open, no stent yet; the struts appear when the stent hold starts, as before).
- The art's workaround `max(stentOpen, 0.85 x balloonOpen)` in src/bio may stay (harmless) or go.

V-11 (new): story timeline 1,081 frames (balloon hold, stent hold, 4 s of deflation and withdrawal): pushed stentOpen
drops 0, model opening drops 0, drawn narrowing rises 0; first stent frame 0.85; end opening 1.00, narrowing 0.033.
Direct path (setBalloon 0 -> 1, setStent 0 -> 1, setBalloon 1 -> 0, 180 steps): drops 0, rises 0, end 1.00.

## 2. Ride density (RIDE.red 160 -> 240)

The art's proposal (keep the near count, add 80 only 10-22 m ahead) cannot meet R-1's bound "drawn density never rises
with distance": with the near window unchanged, any cell added in the band makes the band denser than the near window.
Built instead (inside every R-1 bound): 240 red cells laid by rings of lane distance from the eye line, a
prefix-stratified sequence (radical inverse) so every tier keeps the profile, the drawn share per true cell falling
0.5 % per metre (`RIDE_DENSITY` in params-v31.js; strict against ring rounding). Platelets by height as before.

| | before (160) | after (240) |
|---|---|---|
| red / platelets / white | 160 / 11 / 0 | 240 / 16 / 0 (red per platelet 15) |
| P50 instances near-LOD / far / platelet (as built, RIDE_TIER p50) | 30 / 50 / 6 | 51 / 69 / 8 |
| P100 instances | 56 / 104 / 11 | 101 / 139 / 16 |
| draws, programs | 3, ride's own | 3, unchanged |
| ride cell triangles per eye P50 / P100 | 43,488 / 84,240 | 69,216 / 137,760 |
| strip «1/{N}» P50 (shipping) / P100 / P25 | 32 / 16 / (whole-volume formula) | **21** / **10** / 42 (near window) |
| red within 10 m of the eye, ride 1, 7 poses, P50 | 10 9 8 11 11 13 11 | 15 14 14 19 21 19 16 |
| red in the window within 22 m, ride 1, P50 | 11 10 13 11 12 8 10 | 19 17 20 21 22 21 22 |

Thinning by distance (V-12; true red cells / drawn, expected over each lane's period; N rises = density falls):

| tier | near window (sphere 10 m) | 10-16 m ahead | 16-22 m ahead |
|---|---|---|---|
| P100 | 1/10.46 | 1/10.83 | 1/10.87 |
| P50 | 1/20.76 | 1/21.47 | 1/21.91 |
| P25 | 1/41.66 | 1/42.20 | 1/44.26 |

Before (uniform random, seed 1, P50): 1/34.0 near, 1/33.2 and 1/31.8 ahead: the old layout already broke "never rises"
by chance; seeds 2, 3, 7 differ. The stratified layout holds it at seeds 1, 2, 3, 7.

V-13 (new): `ride.labels.N` = true red cells within 10 m of the eye / drawn there (independent sum over the drawn
instances), two figures, at every tier; the whole-volume value (P50 21.6) is reported, never shown. The near window is
inside the populated stretch at every ride travel (box rear 10 m behind the pod at the start pose, moving back).

Unchanged rules for every cell, near or far (same chunk, same uniforms): speed by height (N-01 0 error), lateral-axis
Jeffery turning, flip peak 8.74 deg/s (V-09, N-03), angular speed from E <= v/d (N-02 9.63 of 9.64 deg/s), head
clearance 1.81 m (N-04), no pair cutting (N-05 0.053 m), no pulse (the ride has no beat input), depth reddening of the
sim's default material (6-22 m). Audit fix: N-01 now skips a sample pair that straddles a far wrap (it read as 100 %
error at one sample of the new layout).

Boot (Node, Mac): buildRideLanes 23 ms; createRide with the packed layout and N about 110 ms (was about 90-150 ms).
Per frame: nothing new (instance counts set at build and at a covered tier change; N memoised per tier).

## Frame

`bash tools/shot.sh dev=u02-sim show=ride t=9` -> `ride-240-t9.jpg` (dev scene seed 61203, P50): instances 51/69/8,
strip N 21, selftest 44/44 in the page, `shaderErrors` [] (the Jeffery program compiles), console 0 warnings, 13 calls,
75,466 triangles in the dev frame, 18 programs.

## Bytes (production, HEAD 4d83410 vs + src/sim set)

| chunk | before | after | delta | gzip delta |
|---|---|---|---|---|
| index.bundle.js (main) | 1,021,846 | 1,021,846 | 0 | 0 |
| boot-shared | 262,269 | 262,377 | +108 | +29 |
| boot-u02 | 157,409 | 158,802 | +1,393 | +533 |
| dev | 452,067 | 452,175 | +108 | +33 |

Student JS on a route V visit: +1,501 B, +562 B gzip of the sim allowance (15 k / 5 k after a9fbf02).

## For biomedical-content-expert (student-facing number)

The strip value «1/{N}» (STRIP.fld.thin.1, NOTE.note.24) of every ride changes from 32 to **21** at the shipping tier
P50 (16 to **10** at P100), because R-1's density bound forces the near window to receive the extra cells too. Method
as R-1 orders (near window only). Not «20» (F-148's withdrawn example) at any tier. Please confirm, or rule that the
near count must stay (then only 160 + a far band is possible and R-1's "never rises" must be waived).
