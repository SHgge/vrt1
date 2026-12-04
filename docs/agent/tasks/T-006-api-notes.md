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
