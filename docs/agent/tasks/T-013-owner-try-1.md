# T-013 Owner's first try: pinch fix, blockage by hand, habits, ride with a purpose (D-063)

Status: in-progress   Owner: main session   Priority: P0   Gate: bio, device (owner headset)

## Goal / acceptance criteria

1. H1: a first-time student can pinch the LAD on the heart copy (fix + on-hand demonstration); the HT / next-step stall is gone
   (a visible way on at every wait). Proven by the dev selftests and the route audits; feel = DC queue.
2. The blockage by hand has clearly more to do: H4 (LDL into the wall, time wheel 15 -> 25) built; H7 extended per bio.
3. H9 habits from 15: every habit explained, its effect shown on the artery, "keep one habit", always-visible next.
4. The ride (W3-01) has a task: prediction before, look-and-log during, answer after.
5. check.sh green; the three route audits pass; perf --prod green; bio review of every new line.

## Intent (write BEFORE editing)

- Wave 1 (parallel, no shared files): xr (opus) fixes H1 pinch + HT stall (src/core/hands-heart.js, src/sim/heart-squeeze.js,
  src/scenes/twin-lab.js, src/core/hands.js, src/lesson/hands-beats.js HT/H1 parts); lesson-designer (opus) writes the design
  docs/lesson/V6-OWNER-TRY-1.md (ride task, H4, H7 extension, H9) - no src; bio (opus) rules the new content
  docs/reviews/bio-2026-12-13-owner-try-1.md + FACTS/SCRIPT draft rows.
- Wave 2: bio reviews the design; builders: sim + art + xr modules for H4 / H7+ / H9 / ride task.
- Wave 3: lesson scripts, qa audit rows, route audits, perf --prod, bio read in place; release as D-062.
- Done when: the criteria above, each with its evidence below.

## Steps

- [~] 1 Wave 1: design doc (lesson) b399b91; content rulings (bio) 63f9081; strings 8a59603; pinch + stall fix (xr) RUNNING — commit:
- [~] 2 Wave 2: bio answered the design's BQs (63f9081); sim (habit-model, platelet-crew threads, ldl-release, ride-log) and art (src/bio/hands-kit3.js) RUNNING; xr modules next — commit:
- [ ] 3 Wave 3: lesson beats; qa rows; route audits; perf; bio read — commit:
- [ ] 4 Release branch; owner's push OK — commit:

## Evidence

## Notes for the next agent

- 2026-12-13 main-session choice (owner's standing "take the better choice"): in the ride, pointing and ticking happen
  ONLY at still moments; no world targets while the ride moves (UI-150 and the comfort rules stand). Bio rules the "watch"
  wording RIDE.cap.3 instead of RIDE.cap.2. Design: docs/lesson/V6-OWNER-TRY-1.md (b399b91); build order there.
- 2026-12-13 main-session choice: the ride uses option A (no white cell drawn; the log answers 'rare', RIDE.fbr.5).
  With the panorama pod a white cell cannot stay out of view until cruise + 10 s and still arrive near (sim2 hand-back);
  white cells are about 1 in 700, so 'not met' is true. The world passes `panorama: true` to planRideScout.
- Hand-backs: .claude/state/handbacks/T-013-<agent>.md. The live release is PR #5 (5a17ab3); hands=0 must stay V4.
