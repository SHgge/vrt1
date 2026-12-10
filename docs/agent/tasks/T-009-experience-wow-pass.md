# T-009 Experience-first WOW pass on route V (D-046)

Status: in-progress   Owner: main session (lesson-designer, cell-lookdev-artist, sound-designer, then xr / render)   Priority: P0   Gate: user

## Goal / acceptance criteria

- Route V: text on screen cut to short lines; most steps complete by looking / aiming / holding / steering, not by
  reading and choosing. Any-age viewer understands the story (plaque grows -> ruptures -> clot -> heart muscle starves -> stent).
- Glass body clearly visible against a new backdrop (owner-picked from art sheets).
- Ride and flow sound at medical-animation quality (art and sound evidence sheets; owner headset verdict).
- check.sh green, u02 routes 0 errors, audits pass, release byte budgets held.

## Intent (write BEFORE editing)

- Files: docs/lesson/EXPERIENCE-V3.md (new, lesson), src/bio/* + docs/art/* + src/dev/scene-u02-art.js (art),
  src/audio/* (sound); later src/lesson/*, src/core/*, src/scenes/u02-*.js after T-008 step 5c (D-045) is committed.
- Approach: wave 1 in parallel on non-overlapping files (design doc, ride look + backdrop sheets, sound); wave 2 builds
  the new flow once the owner sees the design and picks the backdrop.
- Done when: the criteria above, with evidence in docs/research/evidence/T-009/.

## Steps

- [x] 1 Wave 1: lesson design doc DONE 425e79d; art backdrop sheets + ride look 5fc96d2; sound 2439021
- [x] 2 Owner direction D-047 (accepts the flow); backdrop default slate D-048 (33ff3cb); bio review DONE 7c4a529
      (PASS-WITH-FIXES; E-1..E-12 for lesson, 14 rows SCRIPT 41 for the teacher's read), packs regenerated de5caa9
- [ ] 3 D-047 wave 2 build. DONE: V3.1 doc 17646b3; sim a9fbf02 + 1a6a6d6 (section story, stent widens only, ride 240
      cells, label 1/21 pending bio); art cb6a932 (section v31, ride pass 2); xr b980bea (approach, real ride 30/18 s,
      hold lever, no console ring, D-048 room, ECG out of main, F-1/F-2); qa 72c9020 (u02 audit). Bio 0e7d465
      PASS-WITH-FIXES (core on IEL major) -> art 2635582, 4aed945; bio 3e21c9b (1/21), 2eb22bf. Render c169457 (main chunk
      PASS, wave 2 cost PASS). QA 0049f4c (motion windows, DC-069..072). LESSON BUILT ebdfc1f (W0-W8; SCENES.md part W).
      RUNNING 12-10 13:40: xr section size, art balloon width, sound cues, bio row uses. Then step 4.
- [ ] 4 QA, render byte / perf check, owner headset run

## Evidence

## Notes for the next agent

- T-008 step 5c (D-045, xr) was still running when this started: do not touch its files until it is committed.
