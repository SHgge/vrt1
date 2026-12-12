# T-011 Hands-on study: why route V4 feels like a recording, and every way to fix it (D-055)

Status: in-progress   Owner: main session   Priority: P0   Gate: user (the owner picks the direction after the study)

## Goal / acceptance criteria

The owner tried V4 (8082 @ ee13696) and said: nothing was really lifted by the last three rounds; it is too boring and too
ordinary; children want to TRY THINGS WITH THEIR OWN HANDS, not watch a recording; study in depth every possibility to improve.
Done when one study answers, with evidence:
1. Why V4 feels passive: a measured audit (seconds watching / reading / acting, presses, decisions, text load per beat).
2. What is possible: evidence on engagement and learning in VR, comparable hands-on products, what Quest 3S + Quest Browser
   WebXR can do (grab, analog squeeze, haptics, hand tracking, passthrough), comfort and classroom limits for reach / grab.
3. Which hands-on mechanics are scientifically true (bio rulings), and which rules (UI_RULES rule 8, UI-70, UI-74, the
   comfort list in AGENTS.md) each one needs changed.
4. A ranked option list and ONE recommended concept with a phased plan and a first vertical slice the owner can feel on the
   headset. The teacher's spine of D-053 (objective, outcomes, 5 steps, terms, risk factors, quiz) stays binding.

## Intent (write BEFORE editing)

- Files to touch (docs only in this task): docs/research/R14-hands-on-engagement.md (realism-researcher),
  docs/lesson/V5-HANDS-ON-STUDY.md (lesson-designer), docs/reviews/xr-2026-12-12-hands-on-feasibility.md (xr),
  docs/reviews/bio-2026-12-12-hands-on-mechanics.md (bio, + FACTS rows), then the main session's synthesis
  docs/lesson/V5-STUDY-SYNTHESIS.md and DECISIONS.
- Approach: four parallel studies with no shared file; the main session synthesises and reports to the owner in Mongolian.
- Done when: the four files exist and are committed; the synthesis names the recommended concept, the rules to amend and
  the first slice; the owner has the summary.

## Steps

- [x] 1 Four parallel studies — commits: research ae1ebd5, lesson 26c785a, bio a9c2abf (xr review: short form, lands with the hands layer)
- [x] 2 Synthesis docs/lesson/V5-STUDY-SYNTHESIS.md + D-055..D-058; Mongolian summaries in the chat — commit: this one
- [x] 3 D-056 (owner's delegation 2026-12-12; battery about 4 h): build behind `hands=1`, commit after every green step:
  - [x] 3a xr: src/core/hands.js + dev scene `?dev=hands` (34/34 selftest) + audit rows + UI_RULES J.23 — commit: 0e05ca0
  - [x] 3b art: src/bio/hands-kit.js (gloves, wire handle, inflator + gauge, chips), linked hand heart (uHand) — commit: ad94abe
  - [x] 3c sim: heart-squeeze.js 5578cde, rescue-v5.js 1288b12, twin-model.js 6691533 (selftest 69 rows)
  - [x] 3d bio: constants and SCRIPT section 46 (HAND / RESC / TWIN, PROV), packs regenerated — commit: a9c2abf
  - [x] 3e slice A heart in hands: world ef60844 (dev path 22/22), lesson H0 / H1 script baf0a71; route runs pending
  - [x] 3f slice B rescue by hand: module a87703d, world 4713569, fixes 5367223, lesson beat H8-01 b7a75e5
  - [x] 3g slice C twin experiment: module 42a502a + 4b28fc7, fixed counts 1487830 (D-059), world 4713569, lesson beat HT-01 b7a75e5
  - [x] 3h lesson `route=hands` b7a75e5; route audits e2feab5 (hands route 30/30, hands main 30/30, V4 main 27/27); 8082 on e2feab5; summary sent

- [ ] 4 Owner (an adult first) tries `?preview=1&u02=1&hands=1&route=hands` on the headset: DC-092, DC-093, DC-095, DC-096 — result:
- [ ] 5 Next phases of docs/lesson/V5-HANDS-ON-STUDY.md C.3 (white cell, time wheel / measure / wipe, platelets, round 2, the check by
      touching) after the owner's verdict; bio's read of the built beats; perf --prod; narration V5; the teacher's read — commit:

## Evidence

- Main session's first look (2026-12-11): V4 main route by the lesson's own timing model = 868 s, of which about 364 s is
  the build playing (fades, ride, holds) and about 500 s is reading and "next" presses; the lesson script has 8 waitPress,
  6 world.offer and 4 hold calls. Earlier research R5 Q6 already found "pure observation" and "too much reading" to be the
  documented failures of comparable titles, and "mechanics that are the biology" (macrophage eats LDL -> foam cell) the best idea.

## Notes for the next agent

- History: the concept began with mini-games (Scenes 2-5: classification, dye, macrophage, rescue, build kit; code still in
  src/scenes/scene2-5.js, src/sim/monocyte.js, src/core/catheter.js, build-kit.js) but always under "one controller: aim,
  press, hold; no grab, no hand tracking" (CONCEPT section 4, UI_RULES rule 8). D-036 (2026-12-07) cut them because the
  lesson was "too complicated and drawn out". The tension to resolve: less procedure and text, but MORE agency with the hands.
- The V4 QA pass (qa agent) may still be running; its files are tools/*, src/dev/*, DEVICE_CHECKS, docs/reviews/qa-2026-12-11-v4.md.
