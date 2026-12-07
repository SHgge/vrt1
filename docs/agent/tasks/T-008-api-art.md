# T-008 Wave B - API note: art (cell-lookdev-artist)

Owner: cell-lookdev-artist. Files: `src/bio/{body,body-flow,glass-shell,vessel-tree,vessel-table,pod}.js` (new),
`src/bio/heart-model.js` (tree band 7, vessel blood, LAD column), `src/bio/wall.js` (`createRideWall`),
`tools/blender/{body.py,body_inner.py,body_tree.py,README.md}`, `src/assets/models/body-u02.glb`,
`src/dev/scene-u02-art.js`. Numbers and captures: section 5 (filled at hand-back).

## 1. The body (`src/bio/body.js`)

```js
import { createBody, LAD_STATES, BODY_LEVELS } from '../bio/body.js';
const body = await createBody();            // fetches assets/models/body-u02.glb + the E-003 heart
scene.add(body.group);                      // `Body_Root`, BODY frame (m, Y up, +Z front, +X the body's LEFT, soles y 0)
// xr: place / scale Body_Root per level (solveBodyLevels(body.heartNumbers()))
body.setLevel('L0' | 'L1' | 'L2' | 'hidden'); // ONLY in a covered frame (draw range, focus fade, rib softening)
body.group.userData.setLevel('L0'..'L4' | 'calm');  // the hook xr's u02-room calls (L3, L4, calm -> 'hidden')
body.heartNumbers();                        // { centre, min, max, spot } in the BODY frame (spot = the LAD's plaque locator)
body.bindLad(lad); per frame: body.syncLad(); // the sim's createLadStory() (D-042); section 3
body.heart                                  // heart-glb API of the in-body heart (setState, setOverlay, setLocator, ...)
body.skin / body.tree / body.stats()
```

- Children of `Body_Root`: `Body_Skin` (the ONE blended mesh, `Bio_GlassShell`, renderOrder 105, draw ranges from the
  GLB extras `drawRanges`), `Body_Vessels` (`Bio_HeartModel` band 7, 1 draw), `Body_Heart` (group; mesh
  `Body_Heart_Model`, `Bio_HeartModel` with the E-003 maps, `uVesselBlood` 1).
- Levels: L0 everything; L1 everything, parts farther than 0.42 m (body frame) from the heart fade out (skin by alpha,
  tree by a stable dither), rib arcs softened to a quarter over the heart (F-211 (4)); L2 the lungs only (skin,
  kidneys, ribs drawn away, X-34), tree faded beyond 0.24 m; 'hidden' skin not drawn (L3 cutaway, rides, calm: render
  V-R3). The tree and the heart are the caller's to hide in L3 / L4.
- The heart is NOT at the old `HEART_LAYOUT`: its pose is the E-004 fit (`VESSEL_TABLE_META.heart`, also the GLB extras
  `heart`): apex at (0.07, 1.205), front 2.5 cm behind the skin, 1/3 scale, upright pose. The tree's roots start 3 mm
  inside its twelve cut ends.
- Exaggeration hooks: `Body_Root` ['see-through', 'omitted', 'model'], `Body_Skin` ['see-through', 'omitted'],
  `Body_Vessels` ['see-through', 'enlarged', 'omitted', 'diagram'], `Body_Heart_Model` ['model-animation'].

## 2. The flow (`src/bio/body-flow.js`)

```js
import { createBodyFlow } from '../bio/body-flow.js';
const flow = createBodyFlow();
flow.setLevel('L0' | 'L1' | 'L2');            // under the fade; returns report()
per frame: flow.update(delta, cardiac.state);  // sim's createCardiacDriver().state ({ sinceBeat, period, frozen })
flow.report();   // { level, M, factor, note15, artery, vein, coronary } from the sim's streakTable() (D-042)
```

- ONE set of uniforms (`HEART_FLOW` in heart-model.js, shared by reference by every `Bio_HeartModel` instance):
  streak travel (arterial surge, venous steady, coronary diastolic) and the pulse front. Calm (`state.frozen`):
  streaks freeze, the pulse light fades out in 0.25 s, resume from the frozen state.
- Speeds are the sim's (D-042): `report().note15 === true` at L1 (0.51) and L2 (0.28): the lesson shows V.note.15
  «Зураасыг удаашруулж зурсан.» (the sim's `levelLabels()` says the same).
- Pulse light: 6.2 m/s from the aortic root and the pulmonary trunk (arteries only), 50 ms after the first sound.
  UI-152 re-rule by xr pending (step 4a); fallback without a code change: `BODY_FLOW.pulseSpeed` (not slower than 3 m/s
  with «Цохилтыг удаашруулж зурсан.»).

## 3. The LAD blood column (V.9.7, bio A-1; the sim's createLadStory, D-042)

`body.bindLad(lad)` SHARES the sim's `uLadColumn` (x diameter narrowing, y plaque length mm, z plug, w pulse past the
spot) and `uLadFlow` (x streaks upstream, y beyond, z pulse beyond) with the in-body heart's material, and its
`uContract` / `uSupply`; `body.syncLad()` per frame (after `lad.update(delta)`) copies `uLadOverlay` (outline ->
`uOverlayEdge`, hatch x shown -> `uOverlay.x`, code -> `uOverlay.y`) and `uScar` (the sim's Vector2 .x -> the
material's float). The LAD's band-3 vertices are tagged at load with their arc length (true m from the aortic root,
from the heart GLB's `lad` line); the throat = the plaque locator. Shape: sin^2 up to the throat at 0.4 of the plaque,
cos^2 beyond; the plug about 6-7 mm at the throat, dark red with a paler upstream head, matte. Without the sim (dev
sheets): `body.setLad({ narrowing, plug, beyond })`, values `LAD_STATES`.
NOTE for sim: `uLadColumn` is created as (0, plaqueMm, throatShare, 0) but `update()` writes z = plug and w = pulse
beyond, so the throat share is lost after the first frame; the art reads z = plug, w = pulse past the spot and uses the
throat share 0.4 as a constant (MODEL_FRAME.throatShare). Please fix the constructor comment or move the share.

## 4. The pod and the ride wall

```js
import { createPodHull } from '../bio/pod.js';     // `Pod_Hull` (seat frame): Pod_Membrane, Pod_Lip, Pod_RimLine
cockpit.add(createPodHull().group);                // xr: hide Cockpit_Frame (cheeks, hoop) on the u02 route
import { createRideWall } from '../bio/wall.js';    // `Ride_Wall` (ride frame), a child of Ride_Root
rideRoot.add(createRideWall({ depth: 3.5 }).group);
```

- Pod: opaque, `MeshStandardMaterial` + one small map (128 x 256, made once), `fog: false`, three instances of one key
  (render: confirm the key; no vertex colours). Window yaw +-44, elevation -27.8..+25 with rounded corners and a rolled
  lip; rim line at the eye line round the back (UI-149). The badge stays xr's (`Cockpit_Badge`, UI-155).
- Ride wall: the same paving at the ride's magnification (62 m paving, 47 m grain), matte, relief shading halved, a
  finite stretch x -8..36 m (lane 8 m on a 0.25 m grid) and a far plane to +-30 m / -20..50 m on a 2 m grid, flush.

## 5. Numbers and captures (desktop, 2026-12-08)

| Item | Value |
|---|---|
| Programs | `Bio_GlassShell` +1 (the one new world program, render's key); tree, in-body heart: `Bio_HeartModel` (0 new); ride wall `Bio_Wall` (0 new); pod: ONE key `Pod_MembraneMaterial` (std + map + fog off, 3 instances) = +1 unless render names a resident key |
| `Body_Skin` | 8,512 triangles (lungs 1,440, kidneys 480, ribs + breastbone 1,392, skin 5,200), 4,476 vertices, 1 draw, renderOrder 105; GLB 112,148 B (gzip -9 84,271), SHA-256 `835b0ba6...a996`, bit-identical on two runs and in a fresh worktree |
| Tree | 266 segments (90 / 176), 1,165 points, 171 twig pairs; 22,220 triangles (T1 7,392, T2 6,278, T3 8,550), 13,645 vertices, 1 draw; table 12,530 B (base64 16,708; module 18,446 B); sweep 30-57 ms at load |
| In-body heart | E-003 geometry (11,986 triangles), 1 draw; 3,607 great-vessel vertices classed, 630 LAD vertices tagged |
| Pod | 11,684 triangles, 3 draws (membrane, lip, rim line), map 128 x 256 (0.17 MiB with mips) |
| Ride wall | 2 draws (lane 44 x 8 m at 0.25 m, far plane at 2 m) |
| Frame (dev rig, desktop) | L0 12 calls / 48,322 triangles (incl. the dev cockpit and room); L1 4 / 42,846; pod 13 / 58,114; ride 8 / 28,072 |
| Flow (sim table) | L0 factor 1; L1 0.51 (artery mean 5.5 deg/s, peak 10), note15; L2 0.28, note15 |
| Mean colour (for `ROOM_MIST`) | L0 `#ADBCC9`, L1 `#AAB4BF` (Powder-dominated dev stand-in); proposed fade colour `#ABB8C4`; re-measure L0 on xr's room |

Captures (`docs/research/evidence/T-008-art/`): `art-L0`, `art-L0-close`, `art-L1`, `art-L2`, `art-L2-close-blocked`,
`art-pod`, `art-ride` (desktop) and `artxr-xr-{L0,L1,L2,pod,ride}` (emulated XR). Re-shoot: `bash tools/shot.sh --label
art dev=u02-art art=<L0|L1|L2|pod|ride> [look=close] [lad=today|blocked] [t=0.12] [calm=1]`.

## 6. Polish pass (2026-12-08; ART_BIBLE V.10.1)

API: nothing renamed or removed. Added only: `BODY_LEVELS.*.ladWiden` / `ladSleeve` (L2: 1.8 / 1; `setLevel` sets them and
adds 'enlarged' to `Body_Heart_Model.userData.exaggeration` at L2 only); `TREE_SWEEP` (export of vessel-tree.js, the sweep's
look values); `Bio_HeartModel` uniforms `uLadWiden`, `uLadSleeve`, `uLadPlaque` (same program; the band-7 path now reads
`uv.y` as the per-vertex floor factor and fades the far tree into `fogColor`); `RIDE_WALL.gain` / `tint`; `?dev=u02-art`
option `room=xr` (the body in xr's `createU02Room`, xr's placement, the environment's own background).

| Item | Value |
|---|---|
| Tree | 425 segments (91 / 334), 1,732 points, 98 twig pairs, 45.6 m; 23,812 triangles (T1 6,880, T2 11,444, T3 5,488), 14,401 vertices, 621 tubes, 1 draw, `Bio_HeartModel` (0 new programs); sweep 55-57 ms at load; table 18,974 B (base64 25,300; module 27,463 B) |
| `Body_Skin` | unchanged mesh (8,512 triangles, ranges, draw order); `body-u02.glb` 112,148 B (gzip -9 84,272), SHA-256 `c1ab2899115d...f357` (extras carry the new table numbers), bit-identical on a second run |
| Frames (dev rig) | L0 12 calls / 49,914 triangles; L1 4 / 44,438; L2 4 / 37,366; pod 13 / 59,706; ride 8 / 28,072 |
| LAD from the seat (L2) | healthy vs today (frozen frame): 10 x 21 px changed, 8-10 px across, luma 89 -> 133 (pale plaque sleeve); red core 1-3 px |
| Ride wall | near wall band in the window `#CDB2A4` (luma 183) -> `#B58A7A` (luma 146); fog share at 7.5 m about 29 % |
| Mean colour on xr's room | L0 `#D6D0C8`, L1 `#CFC5BE`, L2 `#C1B1AB` (dE 2.1 / 6.1 / 13.3 from `ROOM_MIST` `#DAD6CE`): keep `ROOM_MIST` (render) |
| Verified | `bash tools/check.sh` GREEN on HEAD ba84d4c + this set alone in a fresh worktree; captures from a throwaway server (DEV_PORT 8099) of that worktree |

Captures (`docs/research/evidence/T-008-art/`): `polish-{L0,L1,L2,L2-close,L2-close-blocked,L0-close,pod,ride}`,
`polish-{L0,L1,L2}-xrroom`, `polish-L2-{today,healthy}-still`, `polishxr-xr-{L0,L1,L2,pod,ride}`; before / after sheets
`polish-sheet-{L0,L1,L2,pod,ride,L0-close,L2-close-blocked}`, `polish-sheet-xr-{L0,L1,L2,ride}` (left Wave B, right now),
`polish-sheet-L2-lad-seat-8x` (seat view, 8x: healthy left, today right).
