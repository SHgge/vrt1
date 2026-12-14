# T-013 Owner's first try: pinch fix, blockage by hand, habits, ride with a purpose (D-063)

Status: done   Owner: main session   Priority: P0   Gate: bio, device (owner headset)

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

- [x] 1 Wave 1: design b399b91; bio 63f9081; strings 8a59603; pinch + stall fix af6309d, 4babc93 (hotfix PR #6 live) — commit: see list
- [x] 2 Wave 2: art fce99ad; sims 1a1c22f, 299dd17, e607072, e5c73a8; H9 78e289f; H4 1701016; H2 a4c4062; H7+ fa8efd7; wiring ae8bf5e — commit: see list
- [x] 3 Wave 3: lesson beats 7230df2; bio build read 040a671 + fixes e103d94 (perf 502,239); qa rows + driver 5f48bd8
  (threads row failed: NOTE.note.6 never on the strip, lesson pins stand over the world list); D-3 fix = PLAT.fbr.3
  pins the filled NOTE.note.6 (world.threadKfNote), audit.sh play timeout AUDIT_TIMEOUT_MS (1500 s); D-8 f61cf47. Gates at f61cf47: route=hands 42/42
  (at 11f1756), hands=1 main 42/42, route=main 27/27, perf --prod 502,286 <= 505,000 — commit: 11f1756, f61cf47
- [x] 4 release/2026-12-14 (8143405) -> PR #7 merged f9f4fbc; Pages deploy success; three live links load headless,
  no console errors; live hands.chunk.js 463,319 B carries the FIBR/RIDE/RELS/HABT rows — commit: bb79f48

## Evidence

## Notes for the next agent

- 2026-12-13 main-session choice (owner's standing "take the better choice"): in the ride, pointing and ticking happen
  ONLY at still moments; no world targets while the ride moves (UI-150 and the comfort rules stand). Bio rules the "watch"
  wording RIDE.cap.3 instead of RIDE.cap.2. Design: docs/lesson/V6-OWNER-TRY-1.md (b399b91); build order there.
- 2026-12-13 main-session choice: the ride uses option A (no white cell drawn; the log answers 'rare', RIDE.fbr.5).
  With the panorama pod a white cell cannot stay out of view until cruise + 10 s and still arrive near (sim2 hand-back);
  white cells are about 1 in 700, so 'not met' is true. The world passes `panorama: true` to planRideScout.
- Hand-backs: .claude/state/handbacks/T-013-<agent>.md. The live release is PR #5 (5a17ab3); hands=0 must stay V4.
