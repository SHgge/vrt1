# T-006 Phase 3: Scenes 2, 3, 4 and 5 (debrief), built in parallel by owner

Status: in-progress   Owner: main session (orchestrates and integrates; each directory has one owner agent)   Priority: P0   Gate: user (GATE 3 per scene if the bar changes; GATE 2 still owed on the headset)

## Goal / acceptance criteria

D-013. Scenes 2-5 of `docs/lesson/SCENES.md` (Scene 2 the deposit over decades, Scene 3 from crack to clot, Scene 4
tube / balloon / mesh tube, Scene 5 debrief) run in the student build after Scene 1, on the main, short and demo routes,
built to the approved documents (FACTS, GLOSSARY, SCRIPT, SCENES, UI_RULES, ART_BIBLE, S1, PERF_BUDGET, SOUND_LIST) and
to the same bar as the slice: `check.sh` GREEN; `audit.sh dev=play` all assertions; `?dev=play` completes every step
of Scenes 0-5 through student input paths; `perf.sh --prod` GREEN (student JS budget 1,300,000 B; boot chunk per scene);
biomedical review of every page; device checks queued. The published demo (`main`) is never touched by agents.

## Intent (write BEFORE editing)

- Same pattern as T-005: Wave 3A, every owner builds its parts for ALL four scenes in its own directory with a dev scene
  `src/dev/scene-<name>.js` (contract `src/dev/scene-blank.js`); Wave 3B, the lesson-designer composes
  `src/scenes/scene2.js` ... `scene5.js` (+ worlds) scene by scene, each a `boot-sceneN` chunk awaited before warm-up
  (PERF_BUDGET E.1); Wave 3C, QA + biomedical review + fixes.
- Directories: src/sim (hemodynamics-sim-engineer), src/bio (cell-lookdev-artist), src/core (xr-interaction-engineer),
  src/audio (sound-designer), src/render + tools/perf.sh (quest-render-engineer), src/ui + src/lesson + src/scenes +
  src/index.js (lesson-designer), src/dev + tools (qa-verifier), docs/content (biomedical-content-expert).
- Done when: the acceptance criteria hold; then a release branch for the owner to merge.

## Steps

- [x] 1 Wave 3A in parallel (DONE: audio aeadf82, lesson 43185f5, sim dff04f2, core 52247c9, bio 330b7f1 + 803b4ef, content 1781cad; render warm-up running) (each with a dev scene, emulator-verified, hand-back with its API):
      sim (plaque growth time-lapse per age, LDL / monocyte behaviour over a deposit, rupture, platelet capture, fibrin
      net, red-cell trapping, occlusion and flow fall, catheter flow return - S1 parts D-F);
      bio (deposit / plaque layers, foam cells, lipid core, fibrous cap, tear, activated platelets, fibrin, clot, wall
      window and lifted block, guide wire, balloon, stent, scar - ART_BIBLE);
      core (age dial, time / replay dial reuse, catheter / guide-wire / balloon / stent controls, wall-work layout);
      audio (cues of Scenes 2-5 per SOUND_LIST); render (budgets per new state, boot chunks, warm-up coverage);
      biomedical (the text-fits lines S0-04.fbr.1, S1-07.cap.3, S1-01.cap.3, the S1-05.fbr.1 term mark, review of the
      new heart / marks / P0 outline captures).
- [x] 2 Wave 3B: lesson-designer integrates Scene 2, then 3, then 4, then 5 (each: dev=play extended, captures). DONE 29a28e1.
- [x] 3 Wave 3C: qa-verifier review + audits; biomedical review of every new page; perf; fixes. DONE 2026-12-05 03:46:
      QA recheck 026f7e3 PASS-WITH-DEVICE-CHECK; fix rounds 1-4 (last e953e20); perf GREEN, 39/40 programs; audits
      main preview 23/23, main student 17/17; decisions D-014..D-017.
      Reviews DONE: bio e03b0e9 / ace7a7c, QA 5ace60f (FAIL, 8 major). Fix round 1 (D-014), in parallel, no file overlap:
      lesson-designer (src/scenes, src/ui, src/lesson, docs/lesson/SCENES.md): M-1, M-3 caption, M-5, M-7, M-8 (world2 side),
      m-15, m-18, SCENES B.4 re-time (M-6); sim (src/sim): M-2 (ENTERING drawn in the block), M-8 sim side, m-9, m-10;
      artist (src/bio): M-4 fibrin-net still copy for the scan plate (lesson wires world3.js afterwards).
      Done when: check.sh GREEN, audit.sh dev=play preview=1 route=demo all pass, the QA defect commands reproduce no defect.
- [ ] 4 Device checks for the owner; release branch; GATE 3 summary.
      2026-12-05 13:52: owner said "push"; dev and release/2026-12-05-fixes pushed at 0566917 (origin/main already
      in dev; check GREEN). Owner merged PR #4 (3f5b6f2, live 14:00). Still owed: owner headset run of DC-023..039, GATE 3 summary.

## Evidence

<filled as steps finish>

## Notes for the next agent

- Phase 2 slice is live on GitHub Pages (PR #1, https://shgge.github.io/vrt1/). Keep `main` untouched.
- Fable agents may be out of quota: launch owner agents with model opus.
