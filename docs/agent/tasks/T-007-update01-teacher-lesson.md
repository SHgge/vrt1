# T-007 Update 01: the teacher's lesson, the cutaway artery model, the two hearts, the model room

Status: review   Owner: main session (orchestrates; each directory has one owner agent)   Priority: P0   Gate: user (GATE U1 after Wave A; D-008 lets Wave B start unless the owner objects)

## Goal / acceptance criteria

D-018; full brief in `MASTER_PROMPT_UPDATE_01.md` (parts A-E, requirements U-1..U-9). Wave A = documents; Wave B = build
by owner directory with dev scenes; Wave C = QA, bio visual review, render review, device checks, release branch.
Teacher's slides: `.claude/state/teacher-ppt/src/ppt/media/` (index: `.claude/state/teacher-ppt/index.txt`), references
only, never copied, traced, embedded or committed.

## Intent (write BEFORE editing)

- Wave A files (disjoint, one writer each):
  - biomedical-content-expert: docs/content/FACTS.md, GLOSSARY.md, SCRIPT.md, docs/reviews/bio-2026-12-05-U01-corrections.md
  - realism-researcher: docs/research/R11-cutaway-and-heart-references.md
  - lesson-designer: docs/lesson/SCENES.md, docs/lesson/TEACHER_GUIDE.md (new), docs/lesson/WORKSHEET.md (new),
    docs/lesson/U01-new-lines-draft.md (new student lines for bio to put into SCRIPT), docs/CONCEPT.md, docs/CONCEPT.mn.md
  - cell-lookdev-artist: docs/art/ART_BIBLE.md, docs/art/ASSETS.md
  - quest-render-engineer: docs/reviews/render-2026-12-05-U01-budget.md (+ PERF_BUDGET.md only inside D-016)
  - xr-interaction-engineer: docs/agent/UI_RULES.md, docs/reviews/xr-2026-12-05-U01-room-layout.md
  - sound-designer: docs/audio/SOUND_LIST.md
- Wave A round 2: biomedical reviews the lesson-designer's new lines and SCENES changes into SCRIPT (veto).
- Done when (Wave A): every file above written; check.sh GREEN; GATE U1 summary (10 lines) given to the owner.

## Steps

- [x] 1 D-018 recorded, T-007 opened, teacher slides extracted to .claude/state/teacher-ppt/ — commit: (this commit)
- [x] 2 Wave A round 1: seven agents in parallel (files above) — commits 86a1fa8 9eece5f 4a689a9 c54d417 491270e afe2f66 + lesson
- [x] 3 Wave A round 2: bio 26a9c87 (71 rows into SCRIPT, F-194, rulings, D-025), art e8990bf. Round 3 RUNNING
      (launched 15:4x): lesson-designer fixes S-1..S-4, T-1, T-2, W-1 + rulings in docs/lesson/* and CONCEPT*; artist
      applies bio art rulings in docs/art/*.
- [x] 4 GATE U1 summary given to the owner in chat 2026-12-05 15:5x (D-018..D-025, open questions) — commit: this
- [x] 3b Wave A round 3: art c41045b, lesson 8fdafcb (bio findings applied). Wave A DONE.
- [x] 5 Wave B1 build in parallel (DONE 16:3x: render 1373dbe, sim ec55a41, lesson p1 66d9391, core 730f5b4, audio 913411f, bio below) (D-026), each owner in its own files, dev scene src/dev/scene-u01-<owner>.js, API note
      docs/agent/tasks/T-007-api-<owner>.md, check.sh GREEN on its set alone, emulator capture of its dev scene:
      - cell-lookdev-artist: DONE (this commit; room + logo, cutaway 13.9 k tris 1 draw, hearts 18.7 k x2 Bio_HeartModel,
        barrel lens; open: heart look needs bio side-by-side, heart size vs layout, shoulder 16 vs 29 %, Scene 4 tools at
        40x in B2); was: src/bio/* (room + logo poster, cutaway geometry/materials/states, procedural hearts with
        territory vertex colours + Bio_HeartModel deformation, barrel lens frame)
      - hemodynamics-sim-engineer: DONE (this commit; selftestU01 29/29; open: art geometry match, stations table,
        live Scene 2 15->65 switch in B2, S1 F.2/C.7 doc text, authored values for bio); was: src/sim/* (cutaway flow lanes + narrowing + seekable states + fragment, cycle driver
        70 -> 100 stairs on the beat clock, per-region contraction per heart state, N computed, F-153 25-65 schedule)
      - xr-interaction-engineer: DONE (this commit; demo 66/66 desktop, 68/68 emulated XR; one station table
        src/core/room-stations.js; S5-05 ships one-press per D-024); was: src/core/* (room <-> capsule world fades, magnifier stations + open/close, heart pad,
        build-the-model bins + drop zone)
      - sound-designer: DONE (this commit; QA-SND-7 27/27, T-006 selftest 37/37; holdParam ramp bug fixed, changes
        Scenes 0-5 where ramps follow idle time -> QA must listen); was: src/audio/* (SOUND_LIST part I cues)
      - quest-render-engineer: DONE 1373dbe (D-027 font subset 56c50ca); was: src/render/*, webpack.config.cjs, package.json, PERF_BUDGET (D.6 into the block + budget.js
        mirror, JS size levers P-1, C4 exhibit fog)
      - lesson-designer part 1: DONE (this commit; audits 17/17 + 23/23; skeleton behind ?preview=1&u01=1; open:
        strings tool fails on 4 retired names in SCRIPT 18, tool lacks ROOM/STEP groups, 4 fbr overflow, MENU.menu.4 in
        the student build names a room that does not exist yet); was: src/lesson/*, src/ui/*, src/scenes/* (strings.js from SCRIPT; Dorj -> Bat on the live scenes;
        S0-04.pan.1 three lines; text-fits; retired steps off the routes) - B2 integration later
      - biomedical-content-expert: DONE c5cd6f6 (round 4: S5-03.h1.1, worksheet terms, N-13, Mongolian check of
        TEACHER_GUIDE / WORKSHEET)
- [x] 5a SCRIPT 18 fixed + strings.js regenerated 3a7f058 (--check PASS, 500 rows); strings tool ROOM/STEP f87a368.
- [ ] 5b Wave B2 (lesson part 2) also owes: S0-09.fbr.2, S3-11.fbr.1, S3-12.fbr.1/.2 and S2-11.cap.2 back to captions
      with "next" (scene0.js 373/383, scene3.js 551/555/587/596, story-pages.js 476/547-555); 37 round-4 minor doc
      fixes; S0-06.cap.5 / .cap.6 button marks (bio); text-fits for S3-12.fbr.2 (at the limit).
- [x] E-001 desktop done (this commit): Blender heart preferred by art; owes bio review of the sheets (7 items), a
      fat-border pass, and a render ruling: the 390 kB GLB ships via CopyPlugin and pushes E.1 headset path to
      2,008,832 B (limit 2,000,000) -> normals at load (-86 kB) or byte normals (-43 kB) before adoption.
- [x] 5c Wave B2 DONE (this commit): all routes run behind ?preview=1&u01=1, audits 17/17 + 23/23, check GREEN.
      Timing: main 26:56 driver (28:16 with S0-01 at 90 s: ~16 s over 28:00); demo 8:03 (design ~7:11). Owed: art
      kit bins + build pieces + Scene 4 wire/balloon at 40x + small-vessel inset; xr age-dial labels 35/45 overlap;
      bio µm lens scale row, S0-06.cap.5/.6 marks, S4-06 page 2; full Inter faces deletable (owner OK). Was: lesson-designer composes the room, new steps, build game, routes from the API notes — commit: <hash>
- [x] 6 Wave C DONE 2026-12-06 08:24 (code-complete at 3cfbcf2): QA recheck df308cc preview PASS-WITH-DEVICE-CHECK;
      MJ-1 closed 6f6a5de (release student JS 1,594,292 / gzip 502,679; headset 2,356,725 of 2.4 MB); r-1, r-3, r-4
      (3cfbcf2), r-6 fixed; r-2 accepted (D-035); r-5 -> DC-057. Bio E-003 gates pass on desktop (1f6747b).
- [ ] 7 GATE (owner): headset run DC-040..058; biology teacher reads all Update 01 text + TEACHER_GUIDE / WORKSHEET
      (D-025 item 6); physician read of the listed rows if available; then release branch with the owner's push OK.
      Was: Wave C RUNNING (19:5x): qa-verifier review (tools/*, src/dev/* except heart dev scenes, docs/reviews/qa-2026-12-05-
      T-007-u01.md); bio visual review + SCRIPT items (docs/content/*, docs/reviews/bio-2026-12-05-T-007-visual.md); xr
      age-dial labels (src/core/time-dials.js, dial.js); E-002 heart realism in parallel. Then fix round, device checks,
      teacher read, release branch.
      Bio visual DONE c870582: PASS-WITH-FIXES, preview only. Blockers B1 S3-12 heart stays "blocked" (use a-spots / a),
      B2 S2-11 decades labelled 1,000x slower (use lapseValue), B3 lens at the cap shows no cap (needs a section view; until
      then S2-11 without lens), B4 S5-05 clot floats in the lumen (play cutaway states). Majors M-1 gauges unwired,
      M-2 overlay legend (ROOM.call.1/.2), M-3 scar hidden by panels. Minors m-1..m-13.
      FIX ROUND DONE (render fac553c, sound b7ebcf9, sim 88fa8ea, art 613e4eb, xr 1f38099 + 52636f3, lesson this commit;
      E-003 hearts in, D-034; art follow-up 41a4e7e). Timing: main w/o EXTRA 25:49 (<= 26:00), demo 7:25 (<= 7:30).
      Open: bio E3-3 FAILS (spots 0.3-0.4 deg, scar a sliver) -> showLeftBorder turn; SCRIPT row naming the stand;
      QA audit tweaks (fragment lapse, build-piece motion, legend naming, short-route true-size, driver stand press).
      Since: stand row 817a622 + 632a81f; hearts turned 30 deg 7165dfe; bio E-003 re-check 1f6747b: gates pass on
      desktop; new E3-12 cut-pose flaps (art, running), E3-13 trunk zigzag; SCENES.md line ~623 note wording (n-3,
      lesson-designer, exact text in the review) owed. QA recheck running.

## Evidence

Wave A round 1 commits: sound 86a1fa8, xr 9eece5f (D-020), render 4a689a9 (D-021), art c54d417, research R11 491270e (D-022), bio round 1 afe2f66 (D-023), lesson round 1 (this commit, D-024).

## Round 2 reconciliation list (main session routes each)

- Cutaway size: xr 0.60 x 0.27 m at 1.55 m vs art 1.2 m long at about 50x (1.6-1.8 m). N comes from bio FACTS; layout
  owner xr fixes the final size; art adapts K.2.
- Logo placement: xr right wall yaw +51 vs art front wall yaw +22..+32. xr owns layout (D-020) -> art adapts K.1.7.
- Magnifier: art prefers a live 512 render target; D-021 = barrel lens in the eye passes, no RTT -> art adapts K.4.
- Programs: art "0 new (extend Artery_Model)" vs render "Bio_HeartModel +1"; both fit 40; settle in Wave B by render.
- Sound FN-U-S1..S5 and art K.8 questions (N, groove fat, true-size fluid vs no-gore, scar extent) -> bio round 2.
- Device checks to copy into DEVICE_CHECKS.md: DC-SND-17..21 (SOUND_LIST I.11), DC-UI-22..29 (UI_RULES K.2),
  DC-U01-R1..R3 (render review section 10).
- src/lesson/strings.js is NOT yet regenerated from the new SCRIPT (Dorj -> Bat): do it in Wave B with the
  S0-04.pan.1 three-line panel and the S3-05.cap.4 text-fits check (bio round 1 notes).
- Bio vetoes on the brief (review part 2): scarred heart only in the "what if" (labelled months later), Scene 5 room shows
  today's heart; true-size button «Бодит цус»; model blood never pulses; "turns back" not "swirls"; "barely contracts";
  only the healthy gauge shows a number; build pieces named by what they stand for, never «утас».
- Render P-1: JS size already over E.1 on the headset path (2,092,930 of 2,000,000) -> Wave B levers first (D-021).

## Notes for the next agent

- The teacher guide's only previous copy is the PDF ~/Desktop/Sudasny_dotor_VR_hicheel_bagshid.pdf (Mongolian, 8 pages);
  docs/lesson/TEACHER_GUIDE.md is the first copy in the repository.
- T-006 is released (PR #4); its device checks DC-023..039 still wait for the owner and may change T-007 timing.
