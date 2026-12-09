# T-009 wave 2, sim: section story, live clot, V3.1 rides - numbers

Owner: hemodynamics-sim-engineer. Date: 2026-12-09. Source of every number: `selftestV31({ seed: 1 })`
(src/sim/audits-v31.js; also inside `selftestU02`, ids V-01..V-10), Node, CPU twins only (no GPU).
All 10 V checks pass; selftestU02 and selftestU01 pass. Rulings applied: bio 2026-12-09 V3 part 2,
V3.1 Q-A / Q-C; FACTS F-185 round 8 (l), F-154 V3.1 (9)-(11), F-153 round 8, F-208.

## Section at 100x (one constant: SECTION_SCALE 2.5 x MODEL_MAGNIFICATION 40, src/sim/params-v31.js)

M 100, «1 м=10 мм», N 17.3 -> {CN} 17 (cells kept at 0.5 deg at 1.55 m), K_M 2,500 (= 1,000 x 2.5; same drawn
room speeds as round 1), true red cell at M 0.78 mm.

## W4 age hold (4 + 4 + 4 + 5 s held; flowing cells hidden while held)

| stop | age | held s | «Секундэд {MO} сар» | flow at the stop «{F}× удаан» | narrowing | throat centre deg/s |
|---|---|---|---|---|---|---|
| 0 | 25 | 4 | 30 | 2 500 | 0 | 0.41 |
| 1 | 35 | 4 | 30 | 2 500 | 0 | 0.41 |
| 2 | 45 | 4 | 30 | 2 500 | 0 | 0.41 |
| 3 | 65 | 5 | 48 | 2 500 | 0.75 | 6.47 (limit 15) |

Demo (`demo: true`): 15 -> 35 -> 65 in 5 + 5 s ({MO} 48, 72).

## W5 tear and live clot

Tear 0..1 (no clock): strip `timeMode` 'model' («Загвар»), model travel stopped while 0 < p < 1; 6 platelets stick at
the crack (keys 0.55..0.93 of the tear). Clot hold: T = fill x 17 min (clotCurves), stops T 8.5 and 17 min, 4 + 4 s
held -> R = 510 s / 4 s = 127.5 in both stretches (spread 0) -> «130× хурдан» (not «100»). Flowing cells hidden
during the hold; the clot's own cells stay drawn.

| held s | fill | T min | closed area o | closed diam. c | drawn fill | q (drawn section) | R | stuck plt | caught red |
|---|---|---|---|---|---|---|---|---|---|
| 0.5 | 0.06 | 1.06 | 0.00 | 0.00 | 0.00 | 1.00 | 130 | 6 | 0 |
| 1.0 | 0.13 | 2.13 | 0.06 | 0.03 | 0.03 | 1.00 | 130 | 6 | 0 |
| 2.0 | 0.25 | 4.25 | 0.15 | 0.08 | 0.08 | 1.00 | 130 | 6 | 0 |
| 3.0 | 0.38 | 6.38 | 0.25 | 0.13 | 0.13 | 1.00 | 130 | 8 | 0 |
| 4.0 STOP 0 | 0.50 | 8.50 | 0.43 | 0.24 | 0.24 | 1.00 | - | 16 | 0 |
| 5.0 | 0.63 | 10.63 | 0.68 | 0.43 | 0.43 | 0.98 | 130 | 16 | 2 |
| 6.0 | 0.75 | 12.75 | 0.86 | 0.62 | 0.57 | 0.56 | 130 | 16 | 12 |
| 7.0 | 0.88 | 14.88 | 0.96 | 0.81 | 0.81 | 0.14 | 130 | 18 | 21 |
| 8.0 STOP 1 | 1.00 | 17.00 | 1.00 | 1.00 | 1.00 | 0.00 | - | 19 | 24 |

Stop 0 (pale head, o 0.43 inside F-154 (11)'s 0.3-0.45): flow shown, `timeMode` 'slow' «2 500× удаан», q 1.00,
cells move; 0 of 231 drawn flowing cells reach into the clot or the wall. Stop 1 (block): `timeMode` 'still', q 0,
the travel does not advance (cells stand on both sides); 0 of 231 inside clot or wall. Clot's own cells: CPU twin
error 0, all inside the plaque's channel, behind the cut, full size. Drawn fill and fill are monotone.
Drawn-fill lag: the art's formula holds the core at 0.45 between c 0.45 and 0.54 (the red tail grows downstream
meanwhile) - the art may refine its shape; `clotArtParams(T)` is the one mapping.

## W7 tools (4 + 4 + 4 s held)

Wire tip from x -0.34 to 0.26 (beyond the plaque, model m), balloon arrives over 0..35 % of its hold then opens
0 -> 1, stent opens 0 -> 1; q 0 throughout. After the stent: balloon deflates 1.5 s, withdraws 1.5 s, then the 3 s
flow return: q 1.00 at 8 s, 0 of 231 flowing cells inside wall or tools.

## Rides (route V3.1: `rideV31(1)` 30 s, `rideV31(3)` 18 s)

| ride | s | ramps s | cruise share | K | v/d per s | v m/s | G end | travel m | real um | front wrap m (>= 22) |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 30 | 3 | 0.80 | 2 200 | 0.168 | 0.589 | 4.54 | 15.9 | 51.7 | 22.1 |
| 3 | 18 | 3 | 0.67 | 2 200 | 0.168 | 0.589 | 2.52 | 8.8 | 28.7 | 29.2 |

Motion 48 of 60 s. G end inside the checked no-overlap range (5). The 30 s ride leaves 0.1 m of the 22 m wrap margin.

## Turning (Jeffery orbit about the lateral axis only; aspect 0.32, tilt <= 30 deg design)

At s = 0.168 per s: lying along the flow 0.90 deg/s, flip peak 8.74 deg/s (UI-148 limit 10), mean 2.80 deg/s, one turn
128.7 s, 21.9 % of the time mid-flip (bio: about one in five); mean turn 50 deg in 18 s, 84 deg in 30 s.

## True density while moving (EXPERIENCE W3, about 4 s)

Packed layout re-laid with the drift and turning checked over 5 s of travel (g 0.84): 151 red + 12 platelets, 0.83 of
the true count (was 0.89 still-only), 0 cutting pairs at 16 samples, clear of pod, head zone (0.8 m) and lining at
every sample. Boot cost of the layout: about 90-150 ms on the Mac in Node (was about 40 ms) - render may want it
deferred.

## Bytes (production build, scratch worktree of HEAD 026d840 + src/sim only)

| chunk | before | after | delta | gzip delta |
|---|---|---|---|---|
| index.bundle.js (main) | 1,021,837 | 1,021,837 | 0 | 0 |
| boot-shared | 253,082 | 253,734 | +652 | +294 |
| boot-u02 | 154,153 | 156,875 | +2,722 | +1,246 |
| dev | 428,838 | 429,490 | +652 | +283 |

Sim total on a route V visit (boot-shared + boot-u02): +3,374 B, +1,540 B gzip (render's wave-2 row for the live clot:
about 15 k / 5 k, boot-u02 only; boot-shared carries the cutaway.js part because boot-room shares that module).
The ride's Jeffery GLSL is patched into the ride's own materials (program key `|jeffery`), not into the main chunk.
