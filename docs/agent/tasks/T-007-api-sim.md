# T-007 Wave B1 - sim API (hemodynamics-sim-engineer, src/sim)

Written 2026-12-05 16:08 +0800. Not committed by the sim engineer (the main session commits). Verified on the set
alone in a git worktree of HEAD f519d4e plus these files: `bash tools/check.sh` GREEN (lint 0 warnings, build).
Self-test `selftestU01()` 29/29 PASS (also under node). Captures looked at: `?dev=u01-sim` today / lens throat,
lens after, blocked / lens clot, fragment. Nothing here is verified on a headset.

Files: `src/sim/cutaway.js`, `src/sim/lens.js`, `src/sim/cardiac.js`, `src/sim/age-u01.js`, `src/sim/audits-u01.js`
(all new); `src/sim/params.js` (new U01 block at the end; Scenes 1-3 constants unchanged); `src/sim/population.js`
(shared chunk: uniform-gated modes, per-material uniform sets); `src/sim/index.js` (exports);
`src/dev/scene-u01-sim.js` (new).

## 0. Wave C fix round (2026-12-05 21:25 +0800; QA m-2, M-7, M-8; bio B1, B2, B3)

Verified on the set alone in a git worktree of HEAD 70d4ff3 plus these files: `bash tools/check.sh` GREEN (lint 0
warnings, build, font coverage). `selftestU01()` 37/37 PASS (node and the `?dev=u01-sim` page). Captures looked at
(`tools/shot.sh dev=u01-sim ... lensonly=1`): lens cap (section), upstream, throat, after, redClot/clot, blocked/clot;
model state balloon. Not verified on a headset. Files: `src/sim/{params,cutaway,lens,population,audits-u01,index}.js`,
`src/dev/scene-u01-sim.js`, this note.

### 0.1 QA m-2: no zero-scale instance inside `count`, every state

- Before (HEAD, CPU twin, 16 states x 3 times): 475 of 11,088 red/platelet instances at scale <= 1e-3, balloon
  465/693 (QA saw 60.6 %). After: 0 (selftest Z-01, all MODEL_STATES at t 0 / 5.7 / 23 s plus the live Scene 4 path).
- While blood flows: the volume coordinate gives no volume where a drawn red cell has no room (MODEL_ROOM_MIN 5 % of
  its size within one table step), so flowing cells pass the narrowest few millimetres of a near-closing clot at once
  instead of shrinking to 0 there (redClot: 10 of 64 entries; no other flowing state has any).
- While the flow stands (block, wire, balloon, held stent: q = 0): the plain lumen volume (the drawn density stays
  that of the open channel); cells left without room (inside the balloon, in the block) keep their place at size 0
  and are swapped behind the mesh's count at event time (`syncDrawn`, one 7 kB buffer upload; never per frame).
  Group field `g.drawn` = the mesh count (balloon: red 73 / platelets 3 instead of 220 / 11 with 67 % at 0). All
  instances count again as soon as the flow moves, at any seek and re-lay. Arrays may be reordered: identify a cell
  by `g.laneIndex[i]`, not by i.
- The end fade at the cut ends never reaches 0 (MODEL_END_FADE_FLOOR 0.05: a 0.7 mm speck behind the stand fork).
- Live changes keep every cell exactly in place while the flow has not moved since the anchor (the chunk's `keep`
  branch, CPU twin identical): `setWire` is now a live geometry change (the wire takes room); `flowReturn()` is a
  live change to the flowing volume. M-14 still 0 moved, 0 jumps. Lens: every lane window is the chord trimmed so a
  cell keeps >= 2 % of its size at the barrel wall (Z-02: 0 of 1,064).

### 0.2 Lens content per station (QA M-7, bio B3) - `LENS_CONTENT`, `LENS_SECTION` (src/sim/lens.js)

`lens.open(station, { x })`: `x` = the model x of the spot (pass xr's `STATION_TABLE[station].x`; default
`xOfXi(MODEL_STATIONS[station])`; the two tables still differ by up to 2.5 cm, open item 7.1). `lens.describe(out)`
-> `{ station, view, patch, speed, age, stage, capExists, healed, clot, flowing, eddy, section }` for the art's patch
and the captions (`stage` from plaqueAtU01: dots / streak / pool / cap / thinCap).

| station | view | art patch (`patch`) | what the cells do |
|---|---|---|---|
| upstream, downstream | en face | `lining` (healthy paving along the flow) | near-wall blood at Scene 1's densities, K 270 |
| cap | SECTION | `capSection` | one row of flat red cells on the cap + two layers above, all in a 9 um slab |
| throat | en face | `plaqueLining` | the jet: drawn at the 2x cap, K raised (today 8,200) |
| after | en face | `shoulderLining` | the slow turning back when the throat is >= 50 % narrowed and blood flows (D-020 (2)); NOTE.note.3 |
| clot | en face | `clotSurface` | blood over the clot by the local lumen (redClot: slides, K raised); still in `blocked` |

En face contract (all stations but cap): the wall = the art's back patch at `LENS.wallZ` = -0.108 (src/bio
LENS_FACE.wallZ); every cell's whole extent lies between it and `LENS.frontZ` = -0.006 (content.near), inside
radius `LENS.openingR` 0.135. Flat cells lie 0.15 mm above the wall. Because the content is now 0.102 m deep (was
0.11), the computed lens K is 270 (was 300), throat 8,200 (was 9,200), N 21 (was 22).

Section contract (cap station; bio B3 / F-185 (i)); lens frame metres, origin rim centre, +x flow, +y up, +z to E:

| value | number | meaning |
|---|---|---|
| `zFace` | -0.010 | the section plane: the tissue's cut face (opaque, depth written); nothing of a cell in front of it |
| `ySurface` | +0.070 | the cap's lumen surface (art `capTop`); the lumen strip is 65 mm high above it |
| `capM` / `capUm` | 0.174 m / 58 um | the cap band on the face from y +0.070 down to `yCapBase` -0.104 (64 % of the 0.27 m opening; 7.4 red cells) |
| core edge | -0.104 .. -0.135 | yellow core edge below the cap (31 mm) |
| `cellsZ` | [-0.040, -0.012] | the whole extent of every section cell (a 9 um slab; cells centred at -0.026; reddening <= 3 %) |
| row | centre y +0.0745, 8 cells, pitch 28.1 mm | flat red cells lying on the cap (0.15 mm gap, under a pixel); never overlapping (pitch = largest cell + 1 mm) |
| layers | centres 23.4 / 51.0 mm over the cap; 4 and 3 cells; 1 platelet | tumbling cells, each layer at its own near-wall speed |
| floor | y = +0.070 from zFace back | optional (seen only from above the lens axis; from E the face hides it) |

These equal the art's current src/bio/lens.js LENS_SECTION (capTop 0.07, faceZ -0.01, cells z -0.04..-0.012, capUm
58 from the model's shoulder cap): one contract. Labels: `labels.capSection` (S2-06.cap.2 may stand only while
true), `capUm` 58, `capRedCells` 7.4, `umPerMetre` 333 («1 м=333 мкм», STRIP.fld.scale.9), `N` / `Nlabel` per view
(section 3.2: the 9 um slab holds about 3 times the drawn cells), `K`, `scaleBarM` 0.030. Selftest L-06..L-09.

### 0.3 Heart state 'a' with the S3-12 spots (bio B1)

No sim change was needed: `driver.setHeartState('a'); driver.setSpots(true)` gives LAD contraction 1, no territory
overlay (`overlay.lad` 0), `overlay.spots` = single-hatch code, `spotCount` 3, supply 0, gauge at rest 70 ml, no scar
(selftest H-07). The lesson's `'a-spots': { sim: 'a', bio: 'rest', spots: true }` works as written in B1.

### 0.4 The strip's time value per run (QA M-8, bio B2)

- `model.labels.timeMode`: `'slow'` (time value «{K}× удаан» with `labels.Klabel`; also during the S3-12 fragment
  run, whose Klabel is the lapse K, 220 today - still slow motion, never «Зогссон»), `'still'` (STRIP.fld.time.1),
  `'ageLapse'` (an age run plays), `'hidden'` (blood hidden for another reason).
- Age runs: call `model.setAgeRun(true)` at the run start (instead of setFlowHidden(true); hides the blood the same
  way) and `model.setAgeRun(false)` at the end. While it plays the time value is
  `lapseValue(ageClock(model.labels.ageLapse.runs))` (src/scenes/strip-values.js) = «Секундэд 20 сар».
  `labels.ageLapse` = `{ runs: [{ years: 10, seconds: 6 } x 5], monthsPerSecond: 20, secondsPerYear: 0.6,
  yearsPerSecond: 1.67, speedUp: 52,596,000 }` (real time / shown time: FASTER). Same object from
  `ageLabelsU01()` + AGE_SCHEDULE_U01. The S5-03 path runs: if the lesson's dial runs differ, pass its own runs.
- Selftest S-04.

## 1. Shared flow chunk (render review C3; T-007-api-render 4.3)

- `applyFlowMotion(material, { kind, size, deform, uniforms })`: `uniforms` = a set from `createFlowUniformSet()`.
  Same program key (`|flow-<kind>-0`), no define added: 0 new programs.
- New uniforms in EVERY flow program: `flowModel`, `flowModel2..4` (vec4), `flowTabA/B/R` (vec4[16] each = 64
  floats). Mode `flowModel.x`: 0 = the artery of Scenes 1-3 (default, today's code path, unchanged results),
  1 = cutaway model, 2 = lens. +52 vertex uniform vectors per flow program (Quest limit 256; render to confirm on
  the headset link, PERF_BUDGET condition (1)).
- No zero-scale instance inside `count` (section 0.1): model lanes have period = the volume of the geometry in
  force; the one white lane's mesh count is set 0/1 per frame from a CPU twin (one call); standing states count
  out the cells left without room (event-time reorder, `g.drawn`); lens lanes are windowed to the barrel (a cell
  grows out of the barrel wall and shrinks into it, never below 2 %); lens mesh counts are 0 while closed. The only
  buffer writes after the build are those event-time reorders.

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
- Age dial on the model: `setAgeRun(true)` at run start, `setAge(age)` per frame, `setAgeRun(false)` at the end
  (SCENES S2-11: the model's blood is still haze while a run plays; RC-11; strip: section 0.4).
- `setTrueBlood(on)` («Бодит цус»: cells hidden, clock runs); `setCalm(on)` (time stops, cells stay under the glass).
- Labels `model.labels`: `magnification` 40, `mmPerMetre` 25, `N` 43.35 / `CN` 43 (NOTE.note.30 {CN}),
  `drawnRedMm` 13.5, `K` / `Klabel` (state K; the fragment lapse K while it runs), `beatMinutesAtK` 14.3, `key`
  ('slowMotion' | 'still' | 'ageLapse' | 'flowHidden' | 'fragmentLapse'), `timeMode` and `ageLapse` (section 0.4),
  `cellsDrawn` (NOTE.note.30 / .35 must stand when true).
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
frame: origin = rim centre, +z towards E, back patch (wall) at z = LENS.wallZ -0.108, +x = flow direction. Meshes
`Model_Lens_Cell_Red` (rbc full key, 80-triangle mesh, 48 en face / 15 in section), `Model_Lens_Cell_Platelet`
(3 / 1); no white cell (48 red cells hold 0.07 of one, F-015). The cap station swaps each mesh's geometry to the
section lanes at open (same names, draws, programs); `lens.groups` = the groups in force, `enfaceGroups` /
`sectionGroups` both.

- `lens.open(station, { x })` (section 0.2), `lens.close()` (counts 0), `lens.update(delta)`, `lens.seek(seconds)`, `setCalm(on)`.
  Stations (`MODEL_STATIONS`, x): upstream -0.24, cap -0.097 (the UI-16 seat, 10 %), throat -0.02, after +0.08,
  downstream +0.26, clot -0.052. The art's `CUTAWAY_LAYOUT.stations` are [-0.245, -0.12, -0.02, 0.1, 0.25]: xr fixes
  them; the lens reads whatever x the station name maps to (one table to unify, item 7).
- Labels: `magnification` 3000 (23.4 mm / 7.8 um), `umPerMetre` 333, `K` 270 healthy (fastest cell 5 deg/s at
  1.40 m), raised where the true speed is over 2x (throat today: 8,200); en face `N` 20.7 -> `Nlabel` 21 (880 true
  red cells in the content / 42 drawn), section 3.2; `scaleBarUm` 10 = `scaleBarM` 0.030; `eddyShown` (NOTE.note.3
  while true); `capSection`, `capUm`, `capRedCells`.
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
`stairs=1`, `beat`, `tb`, `spots=1`, `seed`, `k`, `freeze=0`; fix round: `lensx=<m>`, `lensonly=1` (camera on the
lens axis 0.55 m from the rim, for captures), `agerun=1`; at `lens=cap` a DEV stand-in of the section patch drawn
from LENS_SECTION. Its report holds the labels, speeds, counts, sound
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
   11 + 1 instances (fewer in the standing states, section 0.1), the lens 48 x 80 + 3 (section 15 x 80 + 1).
6. Fix round, for the lesson-designer: `lensFlow.open(e.station, { x: STATION_TABLE[e.station].x })`; lens strip
   scale from `labels.umPerMetre`; S2-06.cap.2 only while `labels.capSection`; model strip from `labels.timeMode`
   (section 0.4); `setAgeRun` for the age runs (S2-11, S2-90, S5-03); `'a-spots'` heart state as bio B1.
7. Fix round, for bio: the cap is 58 um (the model's drawn shoulder cap, the art's value too) = 7.4 red cells; the
   caption S2-06.cap.2 says "about 8" (bio's own range 55-62 um was accepted; confirm the wording or ask for 60 um =
   7.7). The section's two cell layers above the row are an authored, ordered picture of a 9 um slab (N 3.2 on the
   strip); the en face lens K label moves from 300 to 270 (computed from the art's wall and front planes).
8. Fix round, for render: the cutaway's standing states reorder the lane buffers at event time (<= 7 kB upload per
   state change); the lens's cap station swaps mesh geometries (no new program, same draws).
