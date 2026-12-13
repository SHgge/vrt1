# T-008 Update 02: simpler and shorter lesson, transparent human body, ride as a red blood cell

Status: in-progress   Owner: main session (orchestrates; one owner agent per directory)   Priority: P0   Gate: user (GATE V1 after Wave A; adult headset test of the ride before students)

## Goal / acceptance criteria

D-036 (owner headset feedback). Headset part 12-15 min, short single lines, fewer presses; a life-size transparent
standing body (vessels, beating E-003 heart, flowing blood) replaces the table; zoom body -> heart -> coronary artery;
safe "ride as a red blood cell" segments; minimal bright room; logo on the far wall + small badge on the pod frame.
Same bar as T-007: check GREEN, audits pass on all routes, perf within PERF_BUDGET, bio review of every view and line,
device checks queued. Built behind a flag (`?preview=1&u02=1`) until the owner approves; T-007 stays the base.

## Intent (write BEFORE editing)

- Wave A (docs, disjoint files):
  - lesson-designer: docs/lesson/SCENES.md new part V (12-15 min flow, steps, one line each, presses, routes,
    what of Update 01 is kept / cut), TEACHER_GUIDE.md and WORKSHEET.md adjustments, docs/lesson/V02-lines-draft.md.
  - biomedical-content-expert: FACTS rows for the body's vessels / heart pumping / ride exaggerations, GLOSSARY,
    review file docs/reviews/bio-2026-12-07-V02-plan.md; SCRIPT only in round 2 (from the lines draft).
  - xr-interaction-engineer: ride comfort design + UI_RULES amendment (limits), room layout for the body, logo badge,
    docs/reviews/xr-2026-12-07-V02-layout.md.
  - cell-lookdev-artist: ART_BIBLE part V (bright minimal room, transparent body + vascular tree, blood flow look,
    cell pod, vessel interior for the ride), ASSETS candidates.
  - quest-render-engineer: budget plan docs/reviews/render-2026-12-07-V02-budget.md (+ PERF_BUDGET planned rows).
  - sound-designer: SOUND_LIST part V (body heartbeat, flow, ride ambience; calm).
- Then GATE V1 summary to the owner, Wave B build, Wave C review, adult ride test.

## Steps

- [x] 1 D-036 recorded, T-008 opened - commit: (this commit)
- [x] 2 Wave A round 1 (six agents): sound 27f6200, art 666635d, bio 5a152f6, render 3b56590 (D-037), xr a2b831b,
      lesson (this commit): main 12:16 (11:11 w/o DEEPEN; 11:33 ride=fade), short 9:36, demo 5:40; 3 rides, 49 s motion
- [x] 3 Wave A round 2: bio (this commit) PASS-WITH-FIXES, SCRIPT section 38 (60 rows), FACTS round-2 clauses; owed to
      lesson: S-1..S-13, T-1..T-9, W-1..W-3 (docs/reviews/bio-2026-12-07-V02-round2.md); art: lungs required (R-10..R-12)
- [x] 4 GATE V1 summary to the owner (given in chat 2026-12-07, during round 2)
- [ ] 4a Before Wave B: xr re-rules UI-152 (soft pulse brightening at real speed, art V.9) and the L2 streak-speed cap;
      render approves Body_Skin 9.5-10 k tris, lungs in the blend share, per-level draw-range switch (ART_BIBLE V.9.11).
- [x] 3b D-040 bio re-ruling 5943d39: states on the in-body heart at L2/L1 only (never L0), body labelled a model
      (V.note.12), ribs 1-10, ECG labelled model (raised ST only when blocked, V.note.14), L2 streaks half speed
      (V.note.15), SCRIPT section 39. Owed before / in Wave B: lesson applies ruling 5 (17 SCENES replacements) + round-2
      S-1..S-13; art ribs 1-10 + constant-sweep ECG; xr L1/L2 panel placement, ECG panel, UI-152 re-rule; sound no
      monitor beep; V.note.11 is 44 chars (check strip fit).
- [x] 4b E-004 body shape DONE (this commit): MakeHuman hm08 + six young targets (CC0, inputs committed in
      tools/blender/makehuman/), 5,200 tris, 65 kB GLB, 1.70 m, neutral; heart fits F-201. Open: heart elevation +5.8 deg vs
      UI-151 +3..+5 (xr: plinth or band); body-u02.glb not yet in DEV_ONLY_ASSETS (render); README body.py section;
      bio check of neutrality on the opaque captures.
- [x] 5 Wave B build DONE 2026-12-08 (render ea1d9bc, lesson 7ba8bd6, sim 244e65e, audio 1d83c32 + dfd69c3, art 60fd1e0,
      core this commit; RIDE_MOTION_APPROVED=false until DC-UI-30). Was: (started 2026-12-08 after E-004; all behind ?preview=1&u02=1; one owner per directory):
      lesson: route string filter FIRST (D-037 #4; may edit tools/strings-from-script.mjs), SCENES fixes (bio round 2
        S-1..S-13 + D-040 ruling 5), u02 route skeleton (src/lesson, src/ui, src/scenes, docs/lesson, tools/strings*)
      art: body.js loader + Bio_GlassShell, ribs 1-10 + lungs in body.py, vessel tree centreline table + sweep, flow
        streaks + pulse light (Bio_HeartModel band), pod + ride wall look (src/bio, tools/blender, dev scene u02-body)
      sim: ride motion (Ride_Root, co-moving neighbours, near-wall lane), L2 blood column + plug, ECG data on the
        cardiac driver (src/sim, dev scene u02-sim)
      xr: u02 room layout (body, plinth / heart elevation, logo wall + pod badge), L0/L1/L2 zoom fades, ride
        controller (press, countdown, calm, ride=fade), ECG trace on the monitor, UI-152 re-rule (src/core, UI_RULES)
      render: controller PNGs at 512^2 (D-037 #3), budget rows for D.7 states, Bio_GlassShell review (src/render,
        webpack, PERF_BUDGET)
      sound: part V cues (src/audio, dev scene u02-audio)
- [x] 5b Wave B2 wiring DONE (this commit): every V step on real objects; main 8:40 / short 6:35 / demo 5:06 / demo5
      4:27 driver model time; rides as fades. Still stubbed (SCENES V.14): 20,000x wall W (runs on the cutaway), V3-01
      route marker, 40x catheter tools in V6, V5-06 dial, V7-04 log, oxygen legend widget, V1-01 vein target, V2-02
      territory overlay. Open: L1 "2,5x" decimal (bio/xr), V.cap.1 not drawn in 4 layouts (UI), audit-run for u02 (qa).
      Art polish dca01cd. Was: Wave B2 wiring (lesson composes body / levels / ride / ECG / sounds on the u02 route) + art polish pass (smooth
      dense vessels, tapered twigs, clearer veins, skin / lung rim) if the owner agrees
- [x] 5c DONE (see git log 'route V without the pod'): L4 keeps UI at 1.25 m (a touching red cell at 1.70 m covered the
      ride page); u02 audit crashes in audit-run strip check (st.measureRow1, qa); console ring kept (DC-061). D-045 (owner 2026-12-09 16:27): no pod hull at L0-L3 (pod only for the L4 ride, faded with it); badge to a
      still room place; every route V panel farther from the eye at the same angular size. xr-interaction-engineer;
      files: src/core/*, src/scenes/u02-*.js, src/ui/*, docs/agent/UI_RULES.md. Done when: check.sh green, u02 routes
      run end to end with 0 errors, audits pass, before/after sheets in docs/research/evidence/T-008-nopod/.
- [ ] 6 Wave C review, device checks, adult ride test

## Evidence

<filled as steps finish>

## Notes for the next agent

- T-007 (Update 01) is code-complete at 3cfbcf2 / 44e9740 and stays the base; its device checks DC-040..058 and the
  teacher read are still owed. Update 02 reuses its parts (E-003 heart, cutaway, lens, sim, audio).
