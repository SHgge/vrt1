# T-005 Phase 2 vertical slice: Scene 0 + Scene 1 at final quality

Status: in-progress   Owner: main session (orchestrates and integrates; each module has one owner agent)   Priority: P0   Gate: user (GATE 2, headset)

## Goal / acceptance criteria

BACKLOG P-04; MASTER_PROMPT Phase 2 as amended by D-012. Scene 0 (fit check, controls, patient and monitor, the dial
descent in four fades) and Scene 1 (blood flow: identify cells, predict and test wall vs centre speed, true density) run
in the student build, built to the approved documents: FACTS / GLOSSARY / SCRIPT (strings), SCENES (steps, times,
completion), UI_RULES (comfort, zones, text sizes, controls), ART_BIBLE (look), S1 (motion, N), PERF_BUDGET (P100 at
90 Hz on the headset; draws <= 140), SOUND_LIST (sound). Checkable:
- `bash tools/check.sh` GREEN; `bash tools/audit.sh` and `audit.sh xr=1` green, with the new audits of UI_RULES / S1 /
  PERF_BUDGET that apply to Scenes 0-1 (strip-fit, text-fits, line-width, flow-angular-speed, controls-always-present,
  label-strip, head-keepout, texture-uploads, monitor ...).
- A scripted playthrough of Scenes 0-1 completes every step by the dev driver, with timings within SCENES targets.
- Production build: student path has no dev code; main chunk size reported.
- Device checks queued with exact owner instructions (DC-UI-01 first, DC-R4-01, DC-UI-xx, DC-SND-xx, perf run); GATE 2.

## Intent (write BEFORE editing)

- Module layout (AGENTS.md ownership): `src/render/*` quest-render-engineer; `src/core/*` xr-interaction-engineer;
  `src/sim/*` hemodynamics-sim-engineer; `src/bio/*` cell-lookdev-artist; `src/ui/*`, `src/lesson/*`, `src/scenes/*`
  lesson-designer (logic) with the artist for look; `src/audio/*` sound-designer; `src/dev/*`, `tools/*` qa-verifier.
- Every owner builds and proves its part in its own dev scene `src/dev/scene-<name>.js` (`?dev=<name>`, contract in
  `src/dev/scene-blank.js`, options from `params.query`): no owner edits `src/dev/boot.js` or `src/dev/params.js`.
  `src/index.js` is edited only by the main session (integration, wave 2B) and by quest-render-engineer for renderer
  set-up and the session warm-up.
- Interfaces between owners (owners may refine; record any change in Notes):
  - sim -> bio: `src/sim/population.js` gives per-kind instance attributes (lane radius, angle, phase, spin, kind) and a
    vertex chunk + uniforms (`uTravel`, ridge lift) via `applyFlowMotion(material)`; bio geometry/materials accept it.
  - core -> all: `src/core/session-state.js` publishes the one session state (UI-96: running / calm / menu / teacher /
    hidden ...) and `monitorLive`; audio, ui, sim read it; nobody keeps its own timer for it.
  - render: `src/render/tier.js` (default P100, fallback ladder, budgets from PERF_BUDGET D.5), `src/render/warmup.js`
    (E.3 incl. every controller model the factory can load).
  - lesson: `src/lesson/strings.js` generated from SCRIPT rows of Scenes 0-1 by a script (no hand-typed student text).
- Done when: the acceptance criteria above hold and GATE 2 is presented.

## Steps

- [x] 0 Main session: generic dev-scene loader (`?dev=<name>` -> `src/dev/scene-<name>.js`), scene options through
      `params.query`, session button held until the scene is built — commit: 6168935, 8e76f13
- [x] 1 Wave 2A, in parallel (one owner per directory, each with a dev scene and its audits, emulator-verified):
      1a [x] DONE ab71b27 - lesson-designer: bundled OFL Cyrillic font (H-02, licence row) with measured metrics; `src/ui` canvas text and
         the C.2a layouts (panel, caption, label strip, control bar, figure page); strings generator; `?dev=text` = the
         text ladder of DC-UI-01 (first device check).
      1b [x] DONE a49beec (scene-flowcomfort.js waits for src/bio) - hemodynamics-sim-engineer: `src/sim` flow field, lanes, travel, thinning N, tiers, ridge lift; `?dev=flowcomfort`
         = DC-R4-01 (5,000x / 3,000x / 1,000x selectable) with placeholder or real cells.
      1c [x] DONE e07755b - cell-lookdev-artist: `src/bio` red cell, platelet, white cells of Scene 1, wall/endothelium, haze, the full
         true-density shell and its picture form; `?dev=cells` lookdev with the reference sheet.
      1d [x] DONE 480a7e7 - xr-interaction-engineer: `src/core` cockpit to ART_BIBLE D.14 / UI_RULES zones, aim-press-hold input, haptics,
         session state + calm view, magnification dial (UI-11), control bar behaviour; `?dev=cockpit`.
      1e [x] DONE 40eb38b - quest-render-engineer: `src/render` renderer per PERF_BUDGET, tier + governor, session warm-up (E.3),
         `tools/perf.sh`; budget audits.
      1f [x] DONE (see commit feat(audio)) - sound-designer: `src/audio` engine per SOUND_LIST (heartbeat, monitor sync, flow bed, UI cues, calm), `?dev=audio`.
- [x] 2 Wave 2B (DONE 1985c44: ?dev=play completes all 15 steps, ok:true; main chunk gzip 290.6 of 280 kB FAILS): lesson-designer: step engine (completion, hint ladder UI-86, medic's log), `src/scenes/scene0.js` and
      `scene1.js` composed from the 2A modules; main session wires `src/index.js`.
- [ ] 3 Wave 2C: qa-verifier full review + playthrough + new audits; biomedical-content-expert review of what a student
      sees and reads (screenshots); quest-render-engineer perf review; fixes.
- [ ] 4 Device checks for the owner (DC-UI-01 text ladder and DC-R4-01 flow comfort as soon as 1a / 1b exist), then the
      slice on the headset; GATE 2 summary; STOP.

## Evidence

<filled as steps finish>

## Notes for the next agent

- EDITS QUEUED FOR lesson-designer (apply after the 2C hand-backs; collect here):
  - core c1ff1c2: apply `docs/agent/tasks/T-005-scan-scenes.patch` (world1 drum removed, scene1 uses
    `interactions.registerScan`); S0-06 skip: `stage.setMagStep((i) => applyMark(i)); await stage.magDial.setToLast();`;
    optional time dial via `createMagDial({ fade: false, markAngles: [-80, 0, 80] })`. qa: scene-play.js `scanFrom = from`,
    `onScan(p)` per the xr hand-back. Queue DC-023..026 (aim cone, scale rod, opening, dial) in DEVICE_CHECKS.
  - bio review 8c5b721 (FAIL): B-1 dial marks at true magnification; B-2 heart size / proportions per F-177 (2x with «2×»
    and STRIP.fld.scale.6, or true size); B-3 S1-05 cards (card.2 retired, card.3 kidney-shaped nucleus, fbr.2 monocyte
    page); B-4 shell clear of the UI (with art); M-1 «Загвар» time value on marks 0-3; M-2 thinning never «—» while cells
    are drawn («1/1» in the hold); M-3 100x channel end disc; M-4 S0-06.fbr.1 "this red cell" needs a marked cell; M-6
    strip in calm / menu; M-7 NOTE.note.28 only when the picture differs by more than 25 %; M-8 regenerate strings.js;
    M-10 S1-08 tracer too thin; S1-09 gap as a baseline blank; minors in the review file.
  - qa review 1a5bd55 (FAIL, 3 majors): M-1 = bio B-4 (shell over the UI); M-3 S0-05 feedback "next" overlaps the cards
    (scene0.js:279); m-1 strip and caption uploaded in one frame; m-3 skip during a dial fade leaves a middle mark
    (scene0.js:333); m-5 per-frame allocation after 60 s calm (stage.js:298); m-6 dim "Skip step" on the end panel;
    m-11 heart pokes above panels (world0.js:30); m-12 hand-typed 'фагоцит' (scene1.js:406) and META newTerm for
    S1-05.fbr.1; m-13 restart between steps lost (engine.js:410); m-14 calm presses counted; m-15 S1-07 picture ring
    0.13 degree (pictures.js:310); m-16 skips of S1-06 / S1-08 log no prediction; m-17 S1-05 skip page names the
    neutrophil; m-4 S1-01.cap.4 unreachable; m-8 S1-01 monitor note never shown; m-9 calm panel says real speed under a
    paused monitor; qa: m-18 driver left-hand scan aim. Audit `audit.sh dev=play` must pass all ten assertions.
  - xr (resumed for M-2 fog on the rest frame, m-10, m-6, m-2 caption button size ruling).
  - sim 25c3252: `flow.update(delta, camPos, camDir)` (gaze in the flow group's frame); `flow.assist.arm(true)` when the
    S1-04 caption opens, `arm(false)` on scan / skip / leave; optional `findCell('white')` prefers
    `flow.population.assist`. qa: add `auditWhiteAssist` to audit.sh. Lane checksum changed (P100 seed 324dfcf6).

- PAUSED BY THE OWNER (2026-12-03 22:41 +0800). Step 2 is HALF DONE, committed as wip a0d9791 (check.sh GREEN; the scene code is not wired
  into src/index.js, so it is in no bundle and has never run). Resume with lesson-designer (opus), CONTINUE step 2:
  1. src/scenes/world0.js: move the heart behind the panel shell, to about (0, 1.34, -1.6) (at -1.15 it pokes through
     every full panel).
  2. Wire src/index.js: boot `scene.fog = createSceneFog()`; `startCore({ renderer, scene, camera, player, cockpit })`,
     `registerPanel(launch)` on `core.interactions`; `addWorldMixSink((wf, wc, cg, cc) => { setWorldMix(wf, wc);
     setCalmMix(cg, cc); setViewCovered(wf >= 1 || cg >= 1) })`; `setCoverRequester(() => startWorldFade({ holdS: 0.1 }))`;
     audio prepare / unlock / `bindSessionState(...)` / `setListener(camera)`, `startAudioSession` on sessionstart;
     `lesson = await createLessonApp(...)` BEFORE `await warmUp(...)`; frame loop `updateCore(delta)`,
     `lesson.update(delta)`, `BIO_SHARED.uHeadPos`, `updateAudio()`, `setMonitorAnchor(stage.monitor.group)` +
     `stage.monitor.update(delta)`, hooks, `updateRenderFrame`, render; launch -> hide launch panel, `lesson.start()` after
     `whenSessionWarm()`; `lesson` into `globals`; keep the render lines.
  3. check.sh, `shot.sh xr press=start`, look at the PNGs; then src/dev/scene-play.js (`?dev=play` driver, fails on
     `noAction`, per-step `active` / `modelS` vs SCENES); audits, perf.sh, production size.
  Sign-offs owed (from the 2B hand-back): S0-06 micrometre page after the 3rd press and a "next" on S0-06.cap.5 (SCRIPT
  owner); S1-05 offered only for neutrophil / monocyte, monocyte matched to «Бөөрөнхий бөөм» (biomedical); S1-05.btn.1 and
  S1-07.btn.1 drawn as symbols, the captions name them (SCRIPT owner); S1-09 gap drawn as «—»; teacher page not built.
  Gaps for xr: dial "set to last mark" for skip, world-fade option for dials, a scan / aim-cone target kind. Art: tick
  marks on highlighted platelets (S1-06), P0 grey outline, review of world0 and the pictures. Shell look after the
  cockpit cut (57e3354) not yet seen.

- Decided (UI_RULES J.10 ruling 8): the SESSION STATE owns `monitorLive`; heartbeat rests go through
  `setHeartbeatRest(reason, on)`; the audio engine mirrors it (supersedes the 1f note that the monitor reads the engine).
- 1d open points routed: cells cut through the UI shell at 1.16-1.25 m (sim keep-out), wall shows under the hull when
  the eye is above 1.20 m (bio hole), «Алгасах» plate 216.2 of 210.2 mm (lesson-designer, 2B), Cockpit_Monitor (xr).

- 1f wiring for 2B (src/index.js): `prepareAudio(); installAudioUnlock(document); bindSessionState(sessionState);
  setListener(camera)`; `sessionstart -> startAudioSession`; per frame after `updateSessionState()`: `updateAudio()`;
  `setMonitorAnchor(Cockpit_Monitor)`. Decided: the monitor reads the ENGINE's `monitorLive` (UI_RULES: LIVE follows the
  engine flag), lesson rests via `setHeartbeatRest`. Owed: UI-20 audit reads `getAudioStats().gains.stage`; SOUND_LIST
  update (C.7 make-up gain measured and cancelled, CAL trims, `?dev=audio` replaces `?soundboard=1`); DC-SND-01..05, 07,
  10 can run on `?dev=audio` (steps in the 1f hand-back); nothing is audibly verified (headless is muted).

- DC-R4-01 owner steps (from the 1b hand-back): `?dev=flowcomfort&factor=10000`, 5 min per row, rate sickness 0-20 every
  minute, follow one red cell 2 s, look up in the last minute; A/X next row (10,000 / 5,000 / 3,000 / 1,000 / 5,000
  shoulder), B/Y back, grip = stop; never go faster after a rating above 5; last run `&hull=off&factor=5000` (frozen
  cells near the cockpit? which looked better?). Report per row: highest rating, felt moving, could follow, eye strain.
  Desktop numbers (CPU copy of the chunk, hull on): 5,000x worst 4.4 deg/s, 3,000x 7.4, 1,000x 22.1 (fails).

- 1c / 1e committed together (e07755b, 40eb38b; scene-flowcomfort b258d1d) after a worktree build of HEAD + both.
- 1c notes for 2B: flowing meshes = sim `createFlowPopulation` groups + bio `createRbcGeometry` / `createPlateletGeometry`
  / `createLeukoGeometry` + `createCellMaterial({kind, lod, nearFade})`, drop bio's placeholder `createScene1Populations`
  layout but keep `Cell_*` names; frame loop writes the live head into `BIO_SHARED.uHeadPos`; `renderShellPicture` runs at
  boot outside the session; the cell shader's own `uRedden` depth term departs from ART B.2 "one code path" (render to
  judge); HAZE tintReach 0.6 and per-kind strength changed; the placeholder console at 0.78 m sits inside the shell
  (starts 0.75 m) - xr to check; white cell and wall look are first pass (L-4, L-7, L-13 experiments owed).
- 1e API (for wave 2B): `scene.fog = createSceneFog()` at boot (cockpit/UI materials `fog: false`); every object in the
  graph, hidden, before `await warmUp(...)`; fade owner calls `setWorldMix` / `setCalmMix` (fog.js), `setViewCovered`
  (cover.js), registers `setCoverRequester`, opens the first fade after `whenSessionWarm()`; scenes call
  `requestFoveation`, `notifySceneStart`, `getStateBudget`; sim/bio build to `POPULATION_P100`, draw `tierCount(n)`,
  react in `onTierChange`, `densityForm()`; CPU-moved meshes `userData.cpuDriven = true`; dev scenes may return
  `perfStates` for `tools/perf.sh of=<scene>`. Controller models pinned to touch-plus, textures 512 (DC to queue).

- Fable agents are out of quota until 2026-12-09: launch owner agents with model opus.
- If an owner agent died mid-way: relaunch the same owner (opus) and tell it to CONTINUE from the files on disk and its
  dev scene; never two writers in one directory.
