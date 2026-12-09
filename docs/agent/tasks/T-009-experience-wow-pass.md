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

- [ ] 1 Wave 1: lesson design doc DONE 425e79d; art backdrop sheets + ride look; sound flow bed / ride sound
- [ ] 2 Owner picks backdrop and accepts the design; bio review DONE 7c4a529 (PASS-WITH-FIXES; E-1..E-12 for lesson,
      14 rows SCRIPT 41 for the teacher's read), packs regenerated de5caa9
- [ ] 3 D-047 (owner 18:08): approach motion, real ride, lengthwise section, no question panels, no console ring.
      RUNNING: xr (src/core, u02-world, stage, scene-play; evidence T-009/approach), lesson (EXPERIENCE-V3 -> V3.1 + build list).
      Then lesson build in u02-lesson.js / src/lesson, sim + art for the section. Wave 2: build the experience flow (lesson + xr), backdrop (render), integrate art and sound
- [ ] 4 QA, render byte / perf check, owner headset run

## Evidence

## Notes for the next agent

- T-008 step 5c (D-045, xr) was still running when this started: do not touch its files until it is committed.
