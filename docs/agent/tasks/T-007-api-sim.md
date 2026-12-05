# T-007 Wave B1 - sim API (hemodynamics-sim-engineer, src/sim)

Written 2026-12-05 16:08 +0800. Not committed by the sim engineer (the main session commits). Verified on the set
alone in a git worktree of HEAD f519d4e plus these files: `bash tools/check.sh` GREEN (lint 0 warnings, build).
Self-test `selftestU01()` 29/29 PASS (also under node). Captures looked at: `?dev=u01-sim` today / lens throat,
lens after, blocked / lens clot, fragment. Nothing here is verified on a headset.

Files: `src/sim/cutaway.js`, `src/sim/lens.js`, `src/sim/cardiac.js`, `src/sim/age-u01.js`, `src/sim/audits-u01.js`
(all new); `src/sim/params.js` (new U01 block at the end; Scenes 1-3 constants unchanged); `src/sim/population.js`
(shared chunk: uniform-gated modes, per-material uniform sets); `src/sim/index.js` (exports);
`src/dev/scene-u01-sim.js` (new).

## 1. Shared flow chunk (render review C3; T-007-api-render 4.3)

- `applyFlowMotion(material, { kind, size, deform, uniforms })`: `uniforms` = a set from `createFlowUniformSet()`.
  Same program key (`|flow-<kind>-0`), no define added: 0 new programs.
- New uniforms in EVERY flow program: `flowModel`, `flowModel2..4` (vec4), `flowTabA/B/R` (vec4[16] each = 64
  floats). Mode `flowModel.x`: 0 = the artery of Scenes 1-3 (default, today's code path, unchanged results),
  1 = cutaway model, 2 = lens. +52 vertex uniform vectors per flow program (Quest limit 256; render to confirm on
  the headset link, PERF_BUDGET condition (1)).
- No zero-scale instance inside `count`: model lanes have period = the volume of the geometry in force (every red
  cell and platelet is always in the model); the one white lane's mesh count is set 0/1 per frame from a CPU twin
  (one call); lens lanes are windowed to the barrel (a cell grows out of the barrel wall and shrinks into it);
  lens mesh counts are 0 while closed. No buffer write after the build.

## 2. The cutaway's blood - `createCutawayFlow(options)` (src/sim/cutaway.js)

```js
const model = createCutawayFlow({
  seed, k,                                   // k = tier count scale (1 at P100)
  ruffle,                                    // shared leuko ruffle texture
  cellMaterials: createCutawayCellMaterials({ ruffle }),   // src/bio/cutaway.js (optional)
  art: { section: cutawaySection, states: STATES },        // src/bio/cutaway.js (recommended, see 7)
});
Model_Cutaway_node.add(model.group);         // group 'Model_Cutaway_Flow' in the MODEL FRAME
model.placeInRoom(eye)                       // fallback placement: face 1.55 m, yaw 0, elev +3
per frame: model.update(delta)
```

Model frame (params `MODEL_FRAME`): x along the vessel = flow direction (left to right), 0 = middle of the 0.60 m
cut face (x -0.30 .. +0.30), y up, z towards the student; lumen axis in the cut plane z = 0; top of the lumen fixed
at y = +0.06; plaque on the lower band; plaque x -0.18 .. +0.22, throat -0.02 (= the art's CUTAWAY constants).
Meshes: `Model_Cell_Red` (rbc low, 220), `Model_Cell_Platelet` (11), `Model_Cell_White` (1, count 0/1).

- States: `model.seek(name, { t, age })` - deterministic (same name, t, seed = same picture). Names
  (`MODEL_STATES`): age15 age25 age35 age45 age55 today crack paleClot redClot blocked fragment healed wire balloon
  stent restored build. `t` = seconds of model time after the layout.
- Live changes: `model.setState(patch, { live: true })`; Scene 4: `setWire(x | null)`, `setBalloon(0..1)`,
  `setStent(0..1)`, `flowReturn()` (q 0 -> 1 over 3 s). While the flow stands every cell keeps its place (anchor
  geometry; M-14: 0 moved). A live lumen change after the flow has run re-lays the cells (`state.jumps`); do those
  under a fade or with the cells hidden.
- Age dial on the model: `setFlowHidden(true)` at run start, `setAge(age)` per frame, `setFlowHidden(false)` at the
  end (SCENES S2-11: the model's blood is still haze while a run plays; RC-11).
- `setTrueBlood(on)` («Бодит цус»: cells hidden, clock runs); `setCalm(on)` (time stops, cells stay under the glass).
- Labels `model.labels`: `magnification` 40, `mmPerMetre` 25, `N` 43.35 / `CN` 43 (NOTE.note.30 {CN}),
  `drawnRedMm` 13.5, `K` / `Klabel` (state K; the fragment lapse K while it runs), `beatMinutesAtK` 14.3, `key`
  ('slowMotion' | 'still' | 'flowHidden' | 'fragmentLapse'), `cellsDrawn` (NOTE.note.30 / .35 must stand when true).
- Sound (SOUND_LIST I.3, FN-U-S1): `model.getSound(out)` -> `{ flow: q, speed: 1, swirl: 0 }` in every state.
- Art: `model.profile` (tabR lumen/R0, tabIel, tabBurden; 64 entries over x, `xStart`, `xStep`), `artParams`,
  `stationPoint(name)` (model-frame point, lumen radius), `lumenAt(x)`.
- Fragment of S3-12 (F-190): `model.fragment.start({ lapse: 'auto' | true | false, seconds })` - refused from a full
  block; leaves the clot's downstream end, carried out through the far end, phase idle -> breaking (0.8 s) ->
  carried -> gone; `fragment.state.pos` / `quat` / `scale` / `radius` (model frame, 6 mm drawn) for bio's piece;
  `fragment.seek(s)`. At the model's K the trip takes 24 s, so 'auto' runs it as a 6 s lapse (K about 220 on the
  strip, model blood hidden meanwhile, shown again after). The lesson-designer may choose `lapse: false` (24 s).
- Healed step (F-191): state `healed` (throat 75 % -> 80 %, q stays 1). Run it hidden, then `seek('healed')`.

## 3. The lens - `createLensFlow({ cutaway: model, seed, k, ruffle, cellMaterials })` (src/sim/lens.js)

`cellMaterials` = `createLensCellMaterials({ ruffle })` of src/bio/lens.js (rbcFull, platelet, leuko), or the same
built here (redden [1.42, 1.52, 0.5], uReddenColor Blood Haze; never a clone). Group `Model_Lens_Flow` in the LENS
frame: origin = rim centre, +z towards E, back patch (wall) at z = -0.11, +x = flow direction. Meshes
`Model_Lens_Cell_Red` (rbc full key, 80-triangle mesh, 48), `Model_Lens_Cell_Platelet` (3); no white cell
(48 red cells hold 0.07 of one, F-015).

- `lens.open(station)`, `lens.close()` (counts 0), `lens.update(delta)`, `lens.seek(seconds)`, `setCalm(on)`.
  Stations (`MODEL_STATIONS`, x): upstream -0.24, cap -0.097 (the UI-16 seat, 10 %), throat -0.02, after +0.08,
  downstream +0.26, clot -0.052. The art's `CUTAWAY_LAYOUT.stations` are [-0.245, -0.12, -0.02, 0.1, 0.25]: xr fixes
  them; the lens reads whatever x the station name maps to (one table to unify, item 7).
- Labels: `magnification` 3000 (23.4 mm / 7.8 um), `K` 300 healthy (fastest cell 5 deg/s at 1.40 m), raised where
  the true speed is over 2x (throat today: 9,200); `N` 21.6 -> `Nlabel` 22 (957 true red cells in the barrel / 44
  drawn); `scaleBarUm` 10 = `scaleBarM` 0.030; `eddyShown` (NOTE.note.3 while true).
- The slow turning back (F-186, D-020 (2)) only at the `after` station when the throat is at least 50 % narrowed and
  blood flows: 6 cells on slow ellipses (12 s a turn), the layer within 3.5 cm of the wall drifting back.
- Sound: `lens.getSound(out)` -> `{ flow: q, speed: 0.5 .. 2 (drawn speed / healthy lens), swirl: 0, x, y, z }`.

## 4. The cardiac cycle driver - `createCardiacDriver()` (src/sim/cardiac.js)

```js
const heart = createCardiacDriver();
per frame: heart.update(delta, getMonitorReading());   // src/audio
```

- Follows the audio reading when `live` (beatIndex, sinceBeat, period, and `dub` or `dubOffset` of the CURRENT beat;
  without them it uses its own `dubOf(period)`); otherwise its own clock with the same schedule. `reading.live ===
  false` = paused: the hearts finish relaxing, then hold (UI-44). `ownClock: true` for dev and audits.
- Ramp (for the sound's beat ring): `heart.periodOfBeat(k)`; `dubOf(period)` = 0.32 x (1 - 0.005 x (rate - 70)):
  320 ms at 70, 272 ms at 100. `setStairs(on)`: from the next beat, period on a smooth step 0.857 -> 0.600 s over
  8 beats, back over 12; a press on the way turns it round from the current rate.
- Outputs: `heart.uniforms.uHeartPhase` (Vector2: ventricular squeeze 0..1 from the first sound to the second, back
  over 200 ms; atrial squeeze over the 100 ms before the first) - ONE object for both hearts;
  `heart.hearts.healthy|patient.uniforms` = `uContract` (Vector4: LAD beyond the block, circumflex, right coronary,
  atria), `uScar` (Vector2: on, threshold 0.55 on the territory weight), `uSupply` (Vector4 overlay level per
  region, ramped 0.5 s); `.overlay` codes (`OVERLAY`: 0 none, 1 single hatch, 2 cross, 3 stipple; `spots`,
  `spotCount`); `.gauge` (`ml`, `share`).
- States: `setHeartState('a' | 'c' | 'cr' | 'd')`, stairs = (b). (a) all 1, no overlay; (b) patient LAD single
  hatching rising with the effort, wall motion unchanged, gauges 75 ml (authored "a little more"); (c) LAD 0.1 eased
  over 3 beats, single hatch, patient gauge 47 ml; (c') LAD still 0.1, overlay off; (d) LAD 1 + scar on (weight 0
  above the threshold), stipple, 55 ml. `setSpots(on)`: S3-12 spots (3, overlay code; the art seeds the places).
  `setFrozen(on)`: calm.

## 5. Age schedule U01 (src/sim/age-u01.js, params `AGE_SCHEDULE_U01`)

Marks 15-65, five 6 s runs, one label "1 s = 20 months" (`ageLabelsU01()`); throat burden 0.12 / 0.20 / 0.30 /
0.40 / 0.78 / 0.9625 -> diameter narrowing 0 / 0 / 0 / 0 / 39 % / 75 %; shoulder station at 65: 29 % (L-7); LDL
entry 5 / 70 / 25 % to 65 (`ldlEntryAgeU01(u)`); `plaqueAtU01(age)` (stage, core, foam, crystals, cap).

## 6. Dev scene `?dev=u01-sim`

Keys of the URL: `state`, `age`, `t`, `lens=<station>`, `lt`, `frag=<s>`, `lapse=0|1`, `true=1`, `heart=a|c|cr|d`,
`stairs=1`, `beat`, `tb`, `spots=1`, `seed`, `k`, `freeze=0`. Its report holds the labels, speeds, counts, sound
values, heart outputs and the whole self-test. The channel and wall there are a DEV stand-in, not the art.

## 7. Open items and owed edits (main session routes)

1. Geometry: the art's `cutawaySection` and the sim's U01 profile agree at today's throat (74.8 / 74.6 %) but
   differ elsewhere (age 55: art 31 %, sim 39 %; partial clot: art 87 %, sim 84 %). Pass `art: { section, states }`
   so the cells follow the drawn lumen (self-test 28/29 on it). The one failure is the art's: `healed` is a local
   bump at x 0.07, so the throat and the ring do not narrow (F-191 "the channel a step narrower, cut face AND ring").
   The art's stent opens to 0.9 R0 (13 % left; S1 C.7 / A-15: the healthy radius). Both are for the artist and bio.
2. The live Scene 2 still runs 15 -> 52 (`AGE_MARKS`, `plaqueAt`, monocyte.js LDL entry to 52). Switching to
   `AGE_SCHEDULE_U01` is one change in params + plaque.js + monocyte.js, but it changes the inside station's plaque
   and core's time dials. Do it in B2 with the lesson-designer.
3. S1 note F.2 / C.7 text is not updated to 15 -> 65 (task allowed src only; owed by the sim engineer).
4. For bio review: authored values: age 55 at 39 %, the jumps (41: +0.03, 59: +0.06), the healed step size, the
   partial-clot fill (q 0.92), the lens eddy (12 s a turn, separated layer 3.5 cm), the lens drawn-speed cap (2x),
   the stairs gauge 75 ml, the fragment lapse (6 s with the blood hidden) vs 24 s at the model's K.
5. Render: +52 vertex uniform vectors in every flow program (headset link = proof); the model cells are 220 x 12 +
   11 + 1 instances, the lens 48 x 80 + 3.
