# T-012 Hands beats, phases 2-3: H5 white cell, H6 time wheel / measure / wipe, H7 platelets (D-060)

Status: in-progress   Owner: main session   Priority: P0   Gate: device (owner headset), bio

## Goal / acceptance criteria

Behind `hands=1` (hands=0 = V4, untouched), each replacing its V4 beat on route V and added to `route=hands` where it fits:
- H5 "be the white cell" (for W4-03), H6 "time wheel, measure at 45 and 65, wipe test" (for W4-04), H7 "be the platelets" +
  the callback on the heart copy (for W5-01 / W6-01). Later in this task if time allows: H3, H4, H9 round 2.
- Every beat: one hand enough, no precision, nothing scored by speed, no reward cue for a disease step, bio's lines only.
- check.sh green; dev selftest per beat; route audits pass (hands=1 main, hands=1 route=hands, hands=0 main).

## Intent (write BEFORE editing)

- Wave 1 (parallel, no shared file): bio -> docs/reviews/bio-2026-12-12-hands-phase2.md, FACTS, SCRIPT section 47 (PROV);
  sim -> src/sim/white-game.js, platelet-crew.js, channel-measure.js (+ audits-v31.js rows);
  art -> src/bio/hands-kit.js additions (hand white cell, droplets, platelets, caliper, time wheel, wall block), ART_BIBLE V.16.
- Wave 2: xr -> src/scenes/hands-white.js, hands-time.js, hands-platelets.js with dev scenes; then world wiring in
  src/core/hands-world.js / src/scenes/u02-world.js.
- Wave 3: lesson -> src/lesson/hands-beats.js, plan-u02.js, scene-play.js, docs/lesson/*; qa -> audit rows + route audits.
- Done when: the acceptance criteria above; 8082 moved; the owner has the link and a Mongolian summary.

## Steps

- [x] 1 Wave 1: bio rulings + SCRIPT 47; sim logic; art kit — commit: 036aedd, 7daa9ab, 75812c3
- [x] 2 Wave 2: xr scene modules + dev selftests; world wiring — commit: 66c7afd, 5e30cd3, 1050224, 8ef516a
- [x] 3 Wave 3: lesson beats; qa audit rows; three route audits — commit: 8b65d6e, a892953, 0bee9fa (hands 36/36, hands main 36/36, V4 27/27); bytes a262f5a (perf --prod GREEN 501,086)
- [x] 4 bio review of the built beats (release read: H5 PASS, H6 PASS, H7 PASS WITH FIX); fixes — commit: 4682e24. Headset check still open (DC-097..099).

## Evidence

## Notes for the next agent

- Read docs/lesson/V5-HANDS-ON-STUDY.md B.0 (hand grammar, bio's rules table), B.3 (beats H1..H11) and C.2 first.
- Subagents cannot be resumed across accounts: brief fresh ones from the working tree and the committed headers.
- The first three slices (T-011) are built but NOT yet felt on a headset; their device checks are DC-092..DC-096.
