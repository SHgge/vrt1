# T-006 API notes for Wave 3B (collected from the Wave 3A hand-backs)

The lesson-designer wires these in src/scenes/scene2..5.js and the worlds. Each section names its commit.

## Audio (aeadf82, src/audio/engine.js; selftest 37/37; nodes 88, 0 after build)

- Scene entry: `enterAudioScene(n, opts)` once per scene (stops loops, resets replay counts). Scenes 2-3: bed flow 1,
  heartbeat GAUGE; Scene 4: bed on the model at flow 0, heartbeat ROOM; Scene 5: bed fades 3 s, heartbeat END.
  `opts.heart === false` leaves the heartbeat; `opts.flow` sets Scene 3's start flow.
- `setBed(params, ramp)` also takes `levelDb`, `space` ('auto'|'artery'|'room'), `place` ('head'|'model');
  `setBedAnchor(obj)`, `setToolAnchor(obj)`.
- Scene 2: age run = `playCue('SND-DIAL-DETENT', {variant:'age'})`, `startLapse('decades', 6.0, {object: dial})` (4.2
  for S2-06), and the lesson sets `setHeartbeatRest('age-dial', true/false)`. S2-07 map: `startLapse('map', 5, {object})`.
  S2-04: `playCue('SND-S2-ADHERE', {object})`, `setInsideWall(true/false)`, `playCue('SND-S2-ENGULF', {variant: 0..6,
  positions})`, `playCue('SND-S2-STUCK')`. S2-06: `setBed({lumen})`.
- Scene 3: S3-03 `playCue('SND-S3-CUE', {object: Artery_Cap})`, `'SND-S3-CRACK'`, `'SND-S3-PLATELET'` per tether (4/s,
  20 per replay), `'SND-SCAN-ID'` {variant 'activated'|'fibrin'}. S3-04 `startLapse('replay', 5.9, {object})`,
  `setBed({flow:0.7}, 5.9)`, `playCue('SND-S3-FIBRIN', {duration: 5.9, object})`. S3-05 `startReplayStage({object, demo})`
  (12 s stage, 4 s fall, 4 s quiet; 3 s with demo); poll `getReplayStatus()` -> {phase, elapsed, falling, quietLeft,
  nextLive}; "next" and hint timers wait for `nextLive`; a calm state during the stage -> phase `interrupted`: call
  `startReplayStage` again after the 1.0 s still frame. Monitor: `setFlowStoryZero(true)` at the blockage. S3-06
  `playCue('SND-S3-CLOCK', {variant 3|2|1|0})`, `'SND-S3-CALL'`. S3-91 page 4: `setBed({flow:0, space:'artery'}, 4)`,
  `setHeart('ALONE')` with the reading duck and muffle 1.
- Scene 4: hold loops `startTool('wire'|'inflate'|'stent', {object})`, `stopTool()`, `setToolGauge(needle, inBand)`;
  one-shots `SND-S4-WIRE` {variant 'mark'}, `SND-S4-INFLATE` {variant 'tick'}, `SND-S4-STENT` {variant 'seated'},
  SLIDEBACK, CONTACT, DEFLATE, WITHDRAW; S4-06 `flowReturn()`.
- Scene 5: `playCue('SND-S5-ORDER', {variant 1..4})`, `'SND-S5-LOG'`, `finishAudio()`. Also SND-SYS-30MIN.
- `stopCue(id)`; a calm state stops every loop (a held tool ends as a release). Device check DC-SND-16 queued in
  SOUND_LIST.

## Lesson skeletons (43185f5): hooks each scene calls (stubbed until wired; `scene.todo()` lists stubs called)

- Preview gate: lesson-app `previewFromLocation()`; with `preview=1` import world2/3 + scene2/scene3 as a `boot-preview`
  chunk awaited before warm-up and run `[scene0, scene1, calmPause1, scene2, scene3]`; without it the main route is the
  published 0-1. `?preview=1&route=demo` shows 2-3 alone.
- Scene 2 world adapter (world2.js, lesson-designer in 3B): bio `markWallZone`, `openWindow` (createWallWindow),
  `liftBlock('cell'|'window', on)` (createLiftedBlock, under core `startWorldFade`), `setMark(i)` (setSectionState),
  `particleK()` (about 50); sim `plaqueState(i)` (plaqueAt -> {age, ri, rl, core, capUm, foam}), `setParticles`
  (buildLdlSchedule), monocyte task (createMonocyteTask: startRoll, armDroplets(n), finishWhiteCell, showFollowers,
  otherPath; emits `cell-stuck`, `droplet`), `Nlabel()`; core `wallZoneTarget` (press `wall-zone`), `cellTarget`
  (`cell-select`), droplet aim cone, `createAgeDial` (set, setLimit, skipTo, show, setHinted; emits `agedial {index}`,
  `agerun-end {index}`), `pause(on)` via session mode 'pause'.
- Scene 3: world `cueCap` (emits `tear-end`), `scanTarget('platelet-active'|'fibrin')` (emits `scan {kind}`),
  `setStage(i)` (createClotStages), `closeChannel`, `Nlabel`, `KF()` (5-10); core `createReplayDial` (set, show,
  setHinted, runTail(s), skipTo; emits `replaydial`, `replay-end`), `createClockDial` (`clockdial`), session
  `setCalmOffer({diagram, monitorLines})`, `setGlassClosed('diagram')`, monitor `setFlowStory(level, s)` -> Promise.
- Scene 4: bio `screenPmag()`, `setModel(stage)`, `fillContrast()` -> Promise; core `createCatheterControls` (setMode
  advance / inflate / deflate / stent / withdraw / contrast; emits `wire-fork`, `wire-wrong {branch}`, `wire-at-block`,
  `balloon-full`, `stent-open`, presses `deflate`, `withdraw`, `contrast`), `createScreenTargets` (setTargets
  'block'|'forks'|null; presses `angio-block`, `angio-other`, `branch-*`), `createPressureGauge.show`, monitor
  `setFlowNoReading`, `setFlowStory(level, s, {from})`.
- 3B lesson items: P-4 «Барихгүй дарах» own place (with xr); P-6 Scene 2 note rotation; engine "divert" to S3-91 from
  the calm panel; stage calm panel via `getCalmPanelSpec()`; dimmed caption button for S3-05; slice M-11, M-12, M-13.
  Four 43-char SCRIPT lines overflow by 0.5-2.6 mm (S2-02.pan.1, S2-09.pan.1, S5-01.fbw.1, LIFE.pan.3) -> biomedical.

## Sim (see the commit feat(sim): Scenes 2-4; ?dev=sim3 scene=2|3 ...)

- `createScene2Flow({ tier, seed, K, mark, placeholders, ldlSeeThrough })` -> group, meshes, clock, age (step(): runs
  6.0/6.0/6.0/4.2 s, flow hidden while running, labelKey 'ageLapse'; setMark, setAge, onRunStart/onRunEnd), plaque,
  ldl, monocyte (start / goIn / swallow(i) / leave / skip / finish; labelKey 'realSpeed' while rolling, 'shortened'
  after), monocyteMeshes.blockFrame (Lesion_CellBlock_Frame), labels (Nlabel 520, monthsPerSecond 20, ldlDrawFactor
  about 50), `commitRelief()` under a world fade (end of S2-06).
- `createScene3Flow({ tier, seed, K, placeholders, calmResume })` -> stages (press(): cue 2 s, tear 3 s, six captures,
  ACTIVATE, hold at 1 min for the scan; next(): 1-3, 3-7.6, 7.6-17 min; state.stage / labelKey / nextLive), clot,
  heroes, labels (replayFactor 46.8 -> 47, fibrinDrawFactor 6.7, stationFactor 1.355), setClotTime(min).
- `createScene4Flow({ ending })` -> treatment (holdAdvance, forkResolved, setGauge, inflate, deflate, loadStent,
  withdraw, contrast, update; state.indicator, labelKey 'stepsShortened'). No meshes yet.
- Both: update(delta, headInGroupFrame), setCalm, setFlowHidden, dispose. Placeholders (`userData.placeholder`) await
  bio: Artery_Deposit, Lesion_Streak, Artery_TearSite / TearPatch / CapFlap, Clot_Mass, Lesion_CellBlock, LDL,
  fibrin, tethers, droplets, activated platelet ball.
- Open for decisions: S1 "17-23 m" plateau wording (deposit thickness vs height into the lumen: 5.74 m); relief
  committed only under a fade (live jump at age 49 would fail RC-11); mound growth linear 1-3 min; capture about 7 s
  (SCENES says about 5 s); S2-04 roll hides the flow (S1 B.4) vs SCENES (flow shown); deposit face 2.5 m ahead fills
  the forward view at 52 (composition: lesson-designer + art); authored values for biomedical (reopening 120/360 min
  -> 0.52/0.71 muscle lost, flow-grade thresholds, LDL timings, droplet counts, 85 % pale platelets).

## Core (see the commit feat(core): age / replay / clock dials; ?dev=controls3 only=core|demo|s3|s4)

- `src/core/time-dials.js`: `createAgeDial({ interactions, side, ages, runSeconds, onRunStart, onRunFrame,
  onRunRestart, onRunEnd, onSettled, drawFace })` (Cockpit_AgeDial; runs 6/6/6/4.2 s; heartbeat rests during a run;
  `timeLapse.monthsPerSecond` 20); `createReplayDial({ ..., extra, stageSeconds })` (Cockpit_TimeDial; stages 0, 6.3,
  5.9, 12.0; `runTail(2.6)`); `createClockDial(...)` (Cockpit_ClockDial). All: index, locked, set, reset, show, place,
  setHinted, tick, rect, setLimit(n), running, runT, skipTo(i) (wrap in a world fade), update(delta) per frame.
- `src/core/run-clock.js`: `createRunClock({ seconds, name, onFrame, onRestart, onDone })` - UI-22 freeze / restart in
  calm; core ticks it. Use for the S3-05 quiet, tracer runs.
- `src/core/session-state.js`: `setCalmOffer({ diagram, monitorLines })`, `getCalmPanelSpec()` -> { buttons, row:
  [{ id, side }], monitorLines }, `pressCalmButton(id)`, `CALM_BUTTON`, `chooseDiagramVersion()` (cause
  'calm-diagram' -> open S3-91), `setGlassClosed(reason, on)`. BUG to fix in 3B: stage must pass each button's `side`
  to `drawButtonRow` (src/ui/layouts.js puts side-less buttons on top of each other).
- `src/core/monitor.js`: `setFlowStory(value, seconds, { from })` -> Promise (S3-05 `setFlowStory(0, 4)`; S4-06
  `setFlowNoReading(false)` then `setFlowStory(0.8, 3, { from: 0 })`); `setFlowStory(null)` returns to the engine.
- `src/core/layout.js`: `setTaskLayout('wall-work'|'standard')`, `placeCaption`, `wallDistance`, `NEARER_FORMS`,
  `placeExhibit(obj, { frontM, yawDeg })`, `stageCheck`, `MIN_GROWTH_M`, `MIN_TEAR_M`, `placeInSlotSide`.
- `src/core/catheter.js`: `createCatheterControls({ interactions, side, gauge, onEvent, stretchSeconds, forks })`
  (Cockpit_CatheterButton; setMode advance|inflate|deflate|stent|withdraw|contrast|null, setTapMode, skip(part),
  status; events fork, branch, wire-back, arrived, tick, balloon-full, deflated, stent-open, withdrawn, contrast);
  `createScreenTargets({ interactions, mesh, distance, targets, background, onPress })` (branch targets 3.6 deg).
  Fork ids are placeholders until FN-37 anatomy. `src/core/gauge.js`: `createPressureGauge({ side, band, ticks })`.
- Device checks proposed (DC-UI-05/06/09/17/04 extended, gauge legibility) - queue at release time.

## Bio (Scenes 2-3: 330b7f1, ART_BIBLE J.4; Scene 4 + diagrams: see feat(bio): Scene 4, ART_BIBLE J.5)

- Scene 2: plaque.js `createLiftedBlock({kind:'window'|'cell', ...})` + `placeLiftedBlock`, state via
  `setSectionState`; `createWallWindow` (wall with `createWall({ cutouts: [WALL_WINDOW_RECT] })`);
  `createMacrophageHero` (setState, setDroplet); ldl.js `createLdlBeads({ hookMaterial })`, `LDL.factor` 49.
- Scene 3: clot.js `createDepositSlope` (setTearOpen; wall `cutouts: [DEPOSIT_CUTOUT]`), `createClot` (setTime(T min),
  setCaptured(i, p, n, activation, tetherOn), capturePlaces), `FIBRIN.factor` 7; deposit-shape.js `depositHeight`
  (the one relief function; sim uses its own analytic relief - unify later: sim should import depositHeight).
- Scene 4: treatment.js `createTreatmentWorld({ angio })` -> group Device_Scene4 (suggestedPose (0, 1.15, -3.1)),
  angio { mesh Device_AngioScreen at 1.75 m, targets (angio-block, branch-*), pmag }, `screenPmag()` 5.0,
  `setModel('blocked'|'wire'|'balloon'|'stent')`, `update(dt, catheter)` reads catheter state objects,
  `showBlocked()`, `fillContrast(s)` -> Promise, `setCalm(on)`.
- diagrams.js: `createMuscleDiagram({ widthM, heightM })` setState({ dead, atRisk, scar, legend, blocked }), words in
  `userData.slots` for src/ui; `createSectionMap({ widthM, fieldMM })` setState({ burden, coreShare, capUm, age15, frame }).
- Render: add the new programs (14 for Scenes 2-3, 8 for Scene 4) to the warm-up; tools compile only when visible.
- Biomedical to review: tear geometry, fibrin drape, foam / crystal sizes, clot curve as drawn, stented numbers,
  placeholder angiogram anatomy, muscle wedge spread.

## J.12 (core, see feat(core): J.12) - edits owed by others

- Art (src/bio): DEPOSIT.tear a 3.6 -> 3.8; CRACK a0/a1 3.3/3.9 -> 3.5/4.1; TEAR_PATCH.a 3.8, anchors a = 3.62 + 0.072 i;
  clot.js HERO_RECT a0/a1 -> 3.3/4.3. Then re-run the sim TEAR_SITE audit; `?dev=controls3` slopeStage.current.pass.
- Scenes: world3 cue ring ON the tear (depositSurface(tear) + 3 cm normal, RingGeometry(0.36, 0.42)); scene3 comment
  and optional setTaskLayout(TASK_LAYOUT.slopeStage) S3-03..05; stage.js `createTapTab({ interactions, side: 1 })` added to
  the cockpit + `stage.tapTab` + addSlotObject 'control'; pages.js hinter accepts `tab` / `tabLine` (hint 2 pulses the
  tab and shows the line); scene1 S1-07 uses getTapMode / onTapMode and stage.tapTab (delete the old tap button);
  scene4 holds show / hide stage.tapTab and pass `tab` in hints. Lesson: MENU.menu.16 and preset `tap=1` call
  setTapMode(on, 'menu'|'preset'). SCRIPT: a hint-2 line for holds naming the tab (biomedical); until then MENU.menu.16.
- DEVICE_CHECKS: copy DC-UI-20 (slope stage) and DC-UI-21 (tap tab) from UI_RULES K.2.

## Render: fog amount (T-006 fix round 3, R-1 of docs/reviews/render-2026-12-05-T-006-fixes.md; D-016)

- `src/render/fog.js`: every fogged ShaderMaterial built with `THREE.UniformsLib.fog` (merged, so each material has
  its own copy) carries `uFogAmount` (float, default 1). It scales the fog factor AND both mixes (world fade
  `uWorldMix`, calm glass `uCalmMix`); at 0 the colour is exactly the unfogged colour, never faded or calmed.
- API: `setFogAmount(material, amount)` (0-1; returns false for a stock material or `fog !== true`);
  `getFogAmount(material)` (effective: 0 when `fog !== true`, else the uniform, 1 when absent);
  `ensureFogAmount(material)` (gives a fogged ShaderMaterial its own uniform = 1; used by the warm-up).
- How a rest-frame copy opts out without its own program: keep `fog: true` (the world twin's key) and call
  `setFogAmount(material, 0)` once at build. Never `material.fog = false` on a material that should share a fogged
  program; never toggle `material.fog` after the warm-up (USE_FOG is in the program key = a compile in the session).
- Warm-up: the amount is a uniform, not in the program key; one compile covers every amount. `warmPass` calls
  `ensureFogAmount` on every material and `userData.warmMaterials` entry before compiling (a ShaderMaterial without the
  uniform would read GL's default 0 = unfogged); the count is `fogAmountAdded` in the warm report.
- Stock materials (MeshBasic / MeshStandard ...) always have amount 1 (their uniforms are cloned inside the renderer);
  a stock rest-frame material keeps `fog: false`.
- Audit rule (qa-verifier, `rest-frame-not-mixed`): a rest-frame mesh passes when `getFogAmount(m) === 0` for every
  material, not when `m.fog === false`.
- Geometry in use (D-016): `src/render/ledger.js` `measureGeometryInUse(drawn)`; the probe `src/dev/scene-budget.js`
  records each geometry drawn in the window (`renderBufferDirect`, instanced count 0 excluded) and reports
  `geometryInUse { mib, count, instanced, list }`; `tools/perf.sh` checks `geometry_mib (in use)` against the state row.
