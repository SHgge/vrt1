# T-007 Wave B1 API note: src/bio (cell-lookdev-artist)

Update 01 parts of ART_BIBLE K (rev 3): the model room, the cutaway LAD at 40x with its ring, the two hearts, the
barrel lens frame. Dev scene `?dev=u01-bio` (src/dev/scene-u01-bio.js). Nothing here is reviewed by bio or render yet;
every look value is "hyp." until the side-by-side sheet and the device checks.

Files: `src/bio/room.js`, `src/bio/cutaway.js`, `src/bio/model-material.js`, `src/bio/heart-model.js`,
`src/bio/lens.js` (new); `src/bio/lighting.js`, `src/bio/palette.js`, `src/bio/treatment.js` (changed);
`src/dev/scene-u01-bio.js` (new).

## 1. Light and environment (src/bio/lighting.js)

- `ROOM_LIGHT` (frozen): `keyTowards` (Vector3 towards the window key, seat frame), `keyColor` 0xFFF6EA, `key` 0.78,
  `sky` 0xE8E6E1, `ground` 0x8C857B, `fill` 0.52, `stock { key, hemi }` (x pi for r165 stock lights). Fog, fade colour
  and background of the room are NOT here: src/render/environment.js `ENVIRONMENTS.room` owns them (60 / 120 /
  0x2C2A2E; render 4.1 item 8).
- `ROOM_SHARED`: uniform objects `{ uKeyDir, uKeyColor, uSkyColor, uGroundColor }` shared by reference by the room's
  hand-written programs (cutaway, hearts). Fixed daylight; they never switch.
- `applyRoomStockLights(keyLight, hemiLight)`: the art table on the scene's one DirectionalLight and one
  HemisphereLight. Call ONCE at boot (render rule R-L), never in a swap frame (it lights the cockpit).
- `setBioLightPreset('room' | 'inside')`: writes BIO_SHARED (every cell / tissue program, incl. the model and lens
  cells) for the room or back. Call in the COVERED frame of each room <-> inside fade. No allocation.
- palette.js `U01_PALETTE`: K.1.5 room colours and K.6 exhibit colours.

## 2. The room (src/bio/room.js)

`createModelRoom()` -> `{ group, meshes, materials { matte, satin, graphite, pane }, textures [AtlasA, AtlasB], ready,
stats(), dispose() }`.

- Names: `Room_Root`; meshes `Room_Shell` (matte, Atlas A: walls, floor with a r 1.16 m hole round the capsule,
  ceiling, window reveals and frame, table edge), `Room_Satin` (satin, Atlas A: table top, stand rods, ring arm, dock
  collar), `Room_Graphite` (matte, Atlas B: legs, apron, stand feet, fork cradles, cabinets, dock plinth, poster frame
  and the logo print), `Room_Window` (pane, plain std, emissive Sky Pane). Anchors (Object3D): `Room_Table`,
  `Room_Poster` (userData size 0.6, decoration), `Room_Dock`, `Room_Shelf_L` / `_R` (Scene 5 back shelf tops, y
  0.93), `Room_Stand_Model`, `Room_Stand_Healthy`, `Room_Stand_Patient`.
- Layout (`ROOM`, seat frame, floor y 0): walls x -2.6 / +2.2, z -3.4 / +2.4, height 3.0, dado 1.1; window on the
  left wall z -2.95..-0.95, y 0.95..2.55 (yaw about -40..-75 from E); table top y 0.75, z -1.30..-2.10, 1.8 m wide;
  poster on the right wall (x 2.2, z -1.78, y 1.795) = measured yaw +50.8, elevation +11.9, 2.81 m (xr 1.1: +51 / +12 /
  2.8): it hangs flat on the wall (foreshortened, K.9 item 3 open for xr); cabinets x -2.6..-1.75 and +1.35..+2.2 at
  the front wall. xr owns every number; change `ROOM` and the stands follow.
- Atlases painted at load: A 1024 x 1024 (5.33 MiB with mips), B 1024 x 512 (2.67 MiB). Contact shadows, AO and the
  window light pool are in the albedo (no aoMap / lightMap / normalMap). The logo (src/assets/brand, served
  `assets/brand/octolearn-london-school.jpeg`) is decoded with `img.decode()` and drawn into a 512 x 512 region of B
  with an 8 px pad of its own navy, brightest channel scaled to <= 240 (UI-127). The whole painting is ONE promise
  passed to `registerWarmWait(promise, 'Room_Atlas')` (render 4.1 item 7) and returned as `ready` (true = logo drawn).
- Programs: the stock std + map key (3 instances, condition C2: needs `World0_Mark3_Field` opaque or cut, else +1)
  and the plain std key (pane). Draws 4 (satin instance can be dropped -> 3; render allowed the third). Triangles
  1,082. Every material `fog: true` (amount 1).
- `showModelStand(on)` (QA recheck r-4, 2026-12-06) and getter `modelStandShown`: shows / hides the cutaway's museum
  stand (base plate, two steel fork posts, graphite saddles, the tall end cheeks at `CUTAWAY.xMin` / `xMax`, the ring
  arm at `CUTAWAY.throat` and its forward stub), which is merged into `Room_Satin` and `Room_Graphite`. Its vertex
  ranges (`geo.standRange`, like `mountRange`) are collapsed onto one point (zero-area triangles: no fragments) and
  restored from a copy kept at build. Same draws (4), same programs, same triangle count; per state change one
  `addUpdateRange` sub-upload per mesh (satin 90 vertices, graphite 116), a repeated call with the same state does
  nothing; never per frame. `setHeartMounts` now uploads its own sub-range too, so both can happen in one frame.
  `Room_Stand_Model.userData.shown` mirrors the state (the anchor stays). The lesson calls it from the cutaway's
  `show(on)` (src/scenes/u01-room.js). The stand's table contact shadow is painted into Atlas A and STAYS when the
  stand is hidden (no repaint, no 5.3 MiB re-upload in a page change): from the seat (eye 1.2) the soft 0.7 x 0.26 m
  blob under the base plate lies behind the hearts' page panel on S4-06 / S4-10 (captures `.shots/r4-*`, 2026-12-06), so
  it does not read as a stain; if a later layout uncovers the table centre, repaint only then (one upload, at the fade).

## 3. The cutaway LAD at 40x (src/bio/cutaway.js + src/bio/model-material.js)

`createCutawayModel({ place = true, textures })` -> API:

| Member | What |
|---|---|
| `group` `Model_Root` | placed: face centre D 1.55, yaw 0, elevation +3 (y 1.282); tilted 3 degrees so the face looks at E |
| `mesh` `Model_Cutaway` | ONE mesh, ONE draw, `Bio_TreatmentModel` mode 1: cut face (all layers), far-half lumen surface, outer surface, fat / muscle slab, ring on its arm (+ dashed age-15 outline), both end faces, the «Бодит цус» face; 13,904 triangles |
| `fragment` `Model_Fragment` | the S3-12 piece (80 triangles, `Bio_Tissue_mound` key), hidden unless `params.fragment` in [0, 1) |
| `anchors.ring` `Model_Ring`, `anchors.throat` `Model_Throat`, `anchors.stationMap[key]` `Model_StationAnchor_<key>` (every key of xr's `STATION_TABLE`, src/core/room-stations.js), `anchors.stations` (the open set in order), `anchors.frame` `Model_Frame` | Object3D anchors on the open channel (follow the state). `Model_Frame` = xr's model frame (origin at the cut-face centre, seat (0, 1.2812, -1.55)); the `Model_Root` origin is the artery axis, 2.75 cm above it; x axes identical |
| `setState(name, extra?)` | a row of K.2.5 (table below); keeps true-blood and ring x |
| `setAge(age)` | 15..65 continuous (the age dial) |
| `setParams(partial)` | any field of the parameter set |
| `seek(a, b, t)` | deterministic blend of two named states (numbers lerped, others from the nearer end) |
| `setTrueBlood(on)` | «Бодит цус»: the opaque red face in the cut plane (the sim hides its cells) |
| `setFragment(p)` | piece position 0..1 from the partial clot to the far end; shrinks to 0 over the last 3 cm behind the fork; -1 none. The sim's `fragment.state.pos` may drive it instead (set `fragment.position` directly) |
| `setRingX(x)` | where the ring is taken (default the throat x -0.02; the arm in the room stays at the throat) |
| `sectionAt(x, out)` | JS twin of the shader section for the current state |
| `openChannelAt(x, out)` | lane clipping for src/sim: `centreY`, `radius` (open part), `lumenR`, `lumenCentreY`, `blocked` |
| `params` | live parameter set (read only) |
| `stats()`, `dispose()` | |

Pure exports: `CUTAWAY` (scale and geometry constants, model metres; 1 m = 25 mm), `CUTAWAY_LAYOUT` (placement,
station x), `STATES`, `STATE_ROWS`, `cutawayAgeParams(age)`, `cutawaySection(x, params, out)` (identical maths to the
GLSL `section()`; the sim passes `art: { section: cutawaySection, states: STATES }`), `cutawayCellEnlargement(d)`,
`CUTAWAY_CELLS` (`N` 43 computed: drawn red cell 0.5 degree at 1.55 m = 13.5 mm / (7.8 um x 40); `scale` = 40 N /
20,000 for the 20,000x cell geometry; coverage counts 220 red / 11 platelets / 1 white; exaggeration hooks),
`createCutawayCellMaterials({ ruffle })` -> `{ rbc, platelet, leuko }` on the EXISTING keys `Bio_Cell_rbc_low`,
`Bio_Cell_platelet_detailed`, `Bio_Cell_leuko_detailed` (BIO_NEAR_FADE compiled, range inert, redden off, fog 1;
condition C3, uniforms only; the sim calls `applyFlowMotion` on them).

Geometry (K.2.1, F-185, D-025 (2)): x -0.30..+0.30 = 15 mm; healthy 3 mm, plaque -0.18..+0.22 (10 mm), throat
-0.02 (40 %), core -0.14..+0.16 (7.5 mm), downstream 2 mm. Lumen 12 cm, wall 3 cm at 0.39 : 0.35 : 0.26 (F-033;
inner layer thinner at 15). Outward growth first (inner elastic sheet up to 4.0 mm, F-085), then the lumen narrows;
throat today 75 % of the diameter (3.0 cm channel). Plaque on the heart side (lower band), groove fat as a band below
(never a sleeve), muscle sliver under it. Crack x -0.09 (upstream shoulder), healed layer drawn at x +0.07.

States (`STATES`; flow hint for src/sim in brackets):

| Name | K.2.5 | Values |
|---|---|---|
| healthy15, mark25, mark35, mark45, mark55, today | 1-6 | age 15 / 25 / 35 / 45 / 55 / 65; throat 0 / 0 / 0 / 0 / 39 / 75 % (sim AGE_SCHEDULE_U01) |
| crack | 7 | today + crack 1 (cap line broken, pale paste, nothing red) |
| paleClot, redClot | 8, 9 | + pale 1, + red 1 (pale head at the crack, dark tail downstream) |
| blocked | 10 | + block 1 (channel filled; flow 'stopped') |
| fragment | 11 | PARTIAL clot (pale 0.9, red 0.65, no block) + the piece (set in a covered frame) |
| healed | 12 | today + heal 1: the whole deposit a step thicker, throat 75 -> 80 % (F-191), a new ivory layer and a faint step line at x +0.07 |
| wire, balloon, stent, restored | 13, 14 | blocked + stentOpen 0 / 0.85 / 1 / 1, struts 0 / 0 / 1 / 1: lumen back to the healthy radius over -0.24..+0.28, 65 % of the plaque area kept and pressed outward (F-123; hyp.), clot pressed to 4 mm; struts painted into the lumen surface (crowns 4.8 cm apart, 4 of 8 crowns in the kept half) and as squares on the cut face |
| build | 15 | age 15, no streak; flow 'none' |
| path65typical, path65slow | 16 | age 48 / 38 equivalents (illustration; lesson-designer decides the figure) |

Uniform set (model-material.js, all `Vector4`): `uAge` (peak severity, throat radius, inner layer, streak), `uPlq`
(core share, cap, foam, crystals), `uClot` (pale, red, block, crack x), `uHeal` (heal, x, step, crack open), `uStent`
(open, struts, x0, x1), `uView` (true blood, ring x, plasma tint, line width), `uGeo`, `uProf`, `uCoreX`, `uRing`.

Program: `Bio_TreatmentModel` generalised (condition C1): mode is a UNIFORM; Scene 4's 100x `Artery_Model`
(treatment.js) is mode 0 of the same source, fogged (C4 for the model). 0 new programs.

«Бодит цус»: drawn by the model program as band code `fluid` in the cut plane (follows the narrowing exactly, 0 extra
draws), Blood Scarlet unlit-flat, uniform, no texture at all (render 4.1 item 11 satisfied; the mound route is not
used). The ring's channel turns the same red.

## 4. The two hearts (src/bio/heart-model.js)

`createHeartModels()` -> `{ group Heart_Root, healthy, patient, geometry, sliceGeometry, phase, spots, size, stats() }`.
Each heart: `{ group Heart_Healthy | Heart_Patient, pose Heart_*_Pose, mesh Heart_*_Model, slice Heart_*_Slice,
locator Heart_*_Locator, material, setState, setOverlay, setContract, setScar, setSpots, setLocator, setCut,
setDissolve }`.

| Call | What |
|---|---|
| `setState(name)` | `HEART_STATES`: rest, stairs, blocked (c), blockedLate (c, cross-hatch), reopened (c'), monthsLater (d) |
| `setOverlay(level, mode?)` | supply overlay level 0-1 (ramp >= 0.25 s, never with the beat); mode 1 single hatch, 2 cross-hatch, 3 stipple (scar) |
| `setContract(lad, cx, rca, atria)` | per-region contraction (the driver eases it over a few beats; 0.1 = barely contracts, F-194 (6)) |
| `setScar(0..1)` | scar of state (d): segments 7, 8, 13, 14, 17 only, smaller than the territory, surface patch near the apex only, sheen kept, 1.5 mm sunken, weight 0 |
| `setSpots(on)` | S3-12 fragment spots: 3 spots, 2.2 cm across, each centre ON a hatch line (bio round 4 item 4, Simplification 48), dashed outline round single hatching; muscle colour unchanged |
| `setLocator(on)` | dashed cyan ring (4 cm, 9 dashes, darker gap inside the stroke) round the narrowest point on the LAD just after the first diagonal; 0 draws |
| `setCut(on, posed = true)` | cross-cut form: below mid-ventricle discarded, the slice shown (LV ring, RV crescent, septum, chamber voids, fat and the LAD / PDA in section; living ring thickens with the beat; scar band inner, wall thinned in state d); `posed` turns the cut face to E. Do it under the dissolve |
| `setDissolve(0..1)` | dithered dissolve (object-space hash vs uniform, `discard`, always compiled) for the 0.3 s swap |

Shared: `HEART_PHASE` (`{ value: Vector2 }`: x ventricular squeeze 0-1, y atrial squeeze 0-1), written ONCE per frame
by the cycle driver; `heartBeatAmounts(tSinceS1, period, out)` gives the F-194 / F-162 timing (squeeze over the S1-S2
gap: 320 ms at 70, 272 ms at 100; 200 ms cosine return; atria about 100 ms before S1). `HEART`, `HEART_LAYOUT`,
`HEART_BEAT`, `HEART_STATES`, `createHeartMaterial()`.

Geometry: ONE shared geometry, 18,720 triangles (cap 20 k), slice 720; vertex colour vec4 = territory weights
(R LAD beyond the plaque = AHA 7, 8, 13, 14, 17; G circumflex; B right coronary; A atria), `aBand` vec4 = (band,
occlusion, thin fat, scar surface weight). Deformation (vertex shader, no texture): twist apex +10 / base -3 degrees,
3 % inward radial, base descent 36 mm (10 % of 0.36 m) passive, atria 5 %; active terms x contraction. Program: NEW
`Bio_HeartModel` (vertexColors + vec4 colour, fog via `addFogUniforms`, opaque, FrontSide, dithering). Draws: 2 (+1 per
cut slice shown).

Placement (xr 1.1): D 1.80, yaw -16.5 / +16.5, elevation +4, LAD side to E, turned 15 degrees to show the left border,
tilt 38 degrees (apex down to the student's right). Size in the heart frame about 0.28 x 0.46 x 0.27 m (3x) incl.
the great vessels: LARGER on screen than xr's 0.25 x 0.38 m estimate - xr checks the gap to the cutaway band.

## 5. The barrel lens (src/bio/lens.js)

`createBarrelLens()` -> `{ group Lens_Root, content Lens_Content, backSlot Lens_BackSlot, scaleBar Lens_ScaleBar,
materials, station, open, setStation(i, x?), setOpen(on), setReveal(t, opening), stats() }`; `group.userData.setReveal`
for src/core (visibility CUT at t >= 0.5 of the 0.2 s ramp, render 4.4).

- `LENS`: D 1.40, outer radius 0.147 (12 degrees), picture radius 0.135 (11 degrees), depth 0.11, elevation +3.5, yaw
  clamp +/-5; `magnification` 2,900 (drawn red cell 23 mm / 7.8 um, two significant figures; the sim states 3,000 from
  23.4 mm: ONE value to agree, see 7), `cellScale` (for the 20,000x cell geometry), `scaleBar { um: 10, m: 0.029 }`,
  `content { radius, near, far }` (lens frame: origin at the opening centre, -Z into the barrel).
- `lensStationYaw(x)`; `setStation(i | key)` places the lens over the open-set station i or any `STATION_TABLE` key (e.g.
  'clot'), tick shown when clamped. src/core's magnifier may place `Lens_Root` itself; `Lens_Content` is the content group.
- Programs: plain std (rim steel, barrel graphite), MeshBasicMaterial + map BackSide (the `Bio_ShellBackdrop` key:
  Blood Haze -> Lens Deep housing). Draws 3 (+1 tick). Triangles 1,072. Nothing in front of the rim plane; no render
  target, no stencil, no clipping.
- `createLensCellMaterials({ ruffle })` -> `{ rbcFull, rbcLow, platelet, leuko }`: existing keys, depth tint by
  `redden [1.42, 1.52, 0.5]` + `uReddenColor` Blood Haze (render 4.1 item 9; never `clone()`).

## 6. Measured (desktop headless, `?dev=u01-bio look=seat`, room + cutaway + stand-in cells + hearts, lens closed)

Final capture (.shots/u01g-*): per eye 55,914 triangles / 10 draws for the Update 01 parts with the static stand-in
cells (room 1,082 / 4, cutaway 13,904 / 1, cells 220 x 12 + 11 x 48 + 1 white / 3, hearts 2 x 18,720 / 2; lens closed:
+1,072 / +3 when open). Heart frame size about 0.28 x 0.46 x 0.27 m incl. vessels. Programs in the dev scene: `Bio_TreatmentModel`, `Bio_HeartModel` (new), `Bio_Tissue_mound` (only
when the fragment shows), the three cell keys, stock std (+ map), basic + map BackSide.

## 7. Open / owed

- Station x: `CUTAWAY_LAYOUT.stations` / `stationKeys` now READ xr's `STATION_TABLE` / `STATION_SETS.open`
  (src/core/room-stations.js wins). The drawn throat is at x -0.02 (K.2.1: 40 % of the plaque), the throat station at
  x 0 (2 cm = 0.5 mm of artery downstream, still 74 % narrowed): no change asked; the clot station x -0.061 lies on
  the clot (crack x -0.09, clot -0.10..+0.06).
- Lens magnification: art 2,900 (23 mm) vs sim 3,000 (23.4 mm): bio C-3 says "about 3,000x, computed"; pick one
  drawn size in B2 (art accepts 23.4 mm -> 3,000).
- Shoulder narrowing at 65: the art's profile gives about 16 % at x -0.097, the sim's table 29 %. The sim follows the
  drawn lumen when it passes `art: { section, states }`; if bio wants 29 % at the shoulder the art widens the profile.
- Scene 4 on the cutaway at 40x (K.2.8): wire, balloon and stent TOOL meshes at 40x are B2 work (treatment.js tools
  rescaled to the cutaway); the cutaway already draws the opened lumen, pressed plaque and painted struts.
- Optional first-diagonal ostium: not built (allowed to drop, K.2.1).
- K.9 item 4 (fragment-spot size): CLOSED by bio round 4 item 4 / Simplification 48 (built: 3 spots of 2.2 cm on hatch
  lines); update ART_BIBLE K.9 / K.3.6 in the next art doc pass.

## 8. Wave C fix round (cell-lookdev-artist, 2026-12-05): lens content, build kit, Scene 4 tools at 40x

ART_BIBLE rev 4: K.4.6 (lens content), K.2.8 "as built" (tools), K.2.5 state 15 + K.2.11 (kit), K.3.3 / K.3.5 / K.3.6 /
X-32 (bio m-6). New files `src/bio/lens-patches.js`, `src/bio/build-kit-art.js`, `src/bio/cutaway-tools.js`; changed
`src/bio/lens.js`, `src/bio/model-material.js`, `src/dev/scene-u01-bio.js`. Programs: 0 new (checked, 8.5).

### 8.1 Lens (bio B3, QA M-7) - src/bio/lens.js

- `LENS.magnification` 3,000 (drawn red cell 23.4 mm, the sim's value; was 2,900). `LENS.scaleBar` { um 10, m 0.030 }.
- `Lens_BackPatch` (mesh in `Lens_BackSlot`) now exists; the scale bar (10 um = 30 mm, steel on a graphite foot plate
  under the rim) is geometry merged into `Lens_Rim` (anchor `Lens_ScaleBar`, `userData.lengthM` 0.030); lens draws 4
  (+1 tick; +1 per eye against B1), about 3.4 k triangles; atlas 2.67 MiB (1024 x 512).
- NEW `barrel.setContent(stationKey, cutawayParams, kind?)` -> the cell zone. **Lesson: call it in `onLens` on every
  'lens-open' and on every model state change while the lens is open**: `barrel.setContent(e.station, cutaway.params)`.
  `setStation(i)` also picks the picture (for the dev scene; src/core places `Lens_Root` itself).
  Read-only: `barrel.patch` (kind shown), `barrel.zone`, `content.userData.patch / zone`.
- Pure exports for src/sim and audits: `lensPatchFor(station, params)` -> 'paving' | 'throat' | 'after' | 'streak' |
  'clot' | 'sectionThin' | 'sectionThick'; `lensPatchMode(kind)` -> 'face' | 'section'; `lensCellZone(kind, out)`;
  `LENS_SECTION` { capUm 58, capM 0.174, capTop 0.07, coreTop -0.104, faceZ -0.01, cells { yMin 0.07, zMin -0.04,
  zMax -0.012 }, redRowY(halfY) }; `LENS_FACE` { wallZ -0.108, cells { zMin -0.108, zMax -0.006, radius } };
  `LENS_PATCH_ALIAS` (the sim's LENS_CONTENT patch names -> the art's kinds). The sim's params.js `LENS.section`
  (capUm 58, lumenM 0.065 -> ySurface 0.07, zFace -0.01, cellsZ [-0.04, -0.012]) and `LENS.wallZ` -0.108 /
  `frontZ` -0.006 MATCH these numbers (read 2026-12-05 in the working tree). The cap station is ALWAYS a section
  (sectionThin from age 60, sectionThick before), as the sim's `LENS_CONTENT.cap`.
- Where cells may be: face = the disc between the wall and the front; section = ONLY y >= 0.07 (no cell in front of the
  cap or the core), z -0.04 .. -0.012 (depth redden <= 10 %), the first red row ON the lining, no gap.
- The model's cap at the crack-prone shoulder now thins over 3.5 cm each side of the crack (`CAP_SHOULDER` in
  model-material.js, 0.42): today 2.32 mm of model = 58 um at the cap station's x, the lens's value. One program edit
  (`Bio_TreatmentModel` source), no new program.

### 8.2 Build kit (bio B4) - src/bio/build-kit-art.js

```
const kitArt = createBuildKitArt({ cutaway, ruffle });            // ruffle: the shared leuko texture
const kit = createBuildKit({ ..., zones: kitArt.zones, hooks: kitArt.hooks });
kitArt.placeBins((key) => kit.binCentre(key)); root.add(kitArt.group);
kitArt.show(on)                                                   // with kit.show(on); pieces live in Model_Root
onKit: e.type === 'step-end' -> kitArt.endStep(e.step)            // model at the step's end state, piece gone
```
- Replaces the stand-ins `Room_KitBinBody_*` / `Model_BuildPiece_*` of u01-room.js (same names kept: bin contents
  `Room_KitBinBody_<key>`, trays `Room_KitTrays`, pieces `Model_BuildPiece_<key>` in `Model_BuildPieceSpot_<key>`).
- `hooks.playStep` PLAYS THE CUTAWAY (`BUILD_PLAN`, seek on the bio model): cholesterol build -> mark25; white mark25 ->
  mark45 -> today; platelets today -> crack -> paleClot; fibrin paleClot -> redClot 0..0.5; red redClot 0.5..1.
  `hooks.resetPieces` sets the cutaway to 'build'. The lesson's own `cutName` / sim state must follow (flow 'none' on
  the bench); after the build the model is at `redClot`.
- No piece rests in the lumen: each piece is a flat cluster in the wall band, in front of the cut face, along the
  surface, and shrinks into the wall over the first 70 % of the run (hidden after, also when the kit calls
  showPiece(key, 1) at the step end). Its bin's tray empties when the piece appears.
- `kitArt.zones` = the five spots as { yaw, elev } (for choose-place mode; the zones of xr's DEFAULT_ZONES at elev 3.2
  lay IN the channel). Draws: trays 1 + non-empty bins (<= 7); a piece 1 while it shows.

### 8.3 Scene 4 tools at 40x - src/bio/cutaway-tools.js

```
const tools = createCutawayTools({ cutaway, toolMaterial: world4.tw.wire.material, driveModel: false });
tools.setStage('blocked' | 'wire' | 'balloon' | 'stent' | 'restored');   // with world4.setModel / skips
tools.update(catheterValues);                                           // per frame in Scene 4, no allocation
```
- `Device_Wire40`, `Device_Balloon40` in `Model_Tools` (child of Model_Root). `toolMaterial` must be a live TOOL_PLAIN
  material (cloned: same program as `Bio_Tool_Wire`). The wire follows the model's own `stentOpen`; with
  `driveModel: true` the tools also open the model (setStage('balloon') sets 'wire', setStage('stent') sets 'balloon',
  update writes stentOpen / struts). With false, the lesson's setState('balloon' | 'stent') owns the model.
- Hide with the cutaway (`tools.group.visible`); the treatment world's own 100x tools stay hidden in the room.

### 8.4 Not built: the small-vessel inset (S3-12, NOTE.note.34)

Not built in this round. NOTE.note.34 stays OFF at S3-12 (bio m-6: the heart spots never carry it). Proposal if wanted:
a second barrel lens (or the same) beside the patient heart showing tile 7 of the patch atlas (free) painted as heart
muscle at about 300x: cardiomyocytes 100 x 15 um, capillaries 6 um, one arteriole of about 100 um plugged by a pale
piece, the vessels beyond it empty; its own computed magnification and scale bar (100 um = 30 mm); needs a FACTS row
(microvascular obstruction by debris, F-190 round 2), bio review and a SCRIPT strip value.

### 8.5 Measured (desktop, `?dev=u01-bio`, 2026-12-05)

- Lens open: 4 draws, 3,424 triangles (patch 2,304, scale bar 36 in the rim); patch per station checked at upstream, cap (today:
  sectionThin; mark45: sectionThick), throat, after, clot (redClot).
- Programs: `look=wide kit=1 lens=cap tools=balloon` = 17 programs; the same with `progcheck=1` (adds the scan plates
  and the 100x wire the lesson already has) = 17: the kit's cells share the scan-plate keys, `Kit_MatteMaterial` the
  room's std + map key, `Lens_PatchMaterial` the housing key, the scale bar the plain std key, `Bio_Tool_Wire40` the
  TOOL_PLAIN key. 0 new programs.
- Captures: `.shots/art8-*`, `art9-*`, `art10-*`, `art11-*`, `art13-*`, `art14-*` (desktop and emulated XR).
- In the lesson (main working tree with the other agents' uncommitted edits, `perf.sh --state R-lens --seconds 4 of=play
  preview=1 u01=1`, BEFORE the scale-bar merge): programs resident 39 <= 40, in use 16; triangles 151,932 per frame;
  textures in use 18.53 MiB; draws 110 per frame > 102 (FAIL; QA had 78 on c4b753c). The lens adds +2 per frame now
  (patch); the rest of the +32 comes from other changes in that working tree (not attributed here) - render to re-measure
  on the committed set.
