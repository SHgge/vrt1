# Render budget plan for Update 01 (T-007 Wave A): model room, cutaway, magnifier, two hearts

Reviewer: quest-render-engineer. Written 2026-12-05 14:21-15:05 +0800 on `dev` at 2a5d7f4 (product code = 0566917).
Against `docs/agent/PERF_BUDGET.md` (D.2-D.5, E.1-E.5, C rows 8, 9, 14, 15, 18), D-016 (programs_total 40, geometry in use per
state), D-018 / `MASTER_PROMPT_UPDATE_01.md` (U-3, U-4, U-6, U-8, part D).

What this is: a PLAN. Every triangle, draw, MiB and millisecond for the new exhibits is ARITHMETIC on allowances (nothing
is built yet) or a HYPOTHESIS; every number about TODAY is a COUNT from the last green perf run on the Mac (headless
Chrome, IWER emulated XR, tier P100: `.shots/perf-*.json`, 2026-12-05 03:34-03:39, `of=play preview=1`, Scenes 0-5 built
at boot). Nothing here is a frame time on the Quest 3S.

## Verdict

FITS D-016: 39 of 40 programs resident in every state, with one program spare, IF three reuse conditions hold (section 2).
Each missed condition costs one program (three for a forked flow chunk) and goes over 40. Then the answer is to restore
the condition. Raising the ceiling is not the answer. Triangles, draws, geometry and texture memory fit with wide
margins. The worst new state is "model checkpoint at the clot, magnifier open": 166.7 k / 333 k triangles at P100
(56 % of the tier ceiling), 51 / 102 draws (over the target of 100 by 2, under the hard 140), 19 programs in use, about
30 MiB of textures in use. All of these numbers are planned. Resident textures go from 63.1 to about 77 MiB of 96.

NOT inside D-016, for the main session to decide (section 9):
- P-1: E.1 bytes. Scenes 2-5 on the student path already overrun `student_js_bytes` and `headset_path_bytes`, before
  any Update 01 code is added.
- P-2: the magnifier form. The plan uses a lens that needs no budget change. A flat stencil lens would change part C
  row 9. A render-to-texture lens would change row 18. I advise against the render-to-texture lens.

## 1. Today's inventory (COUNTS, `.shots/perf-S3-pre.json` and the 13 sibling files)

39 programs are resident in every state. The count is the same at the start and end of every window. Nothing was
compiled or uploaded in the session warm frames (`warm.session.newPrograms` []; 39 -> 39). The 39 programs, grouped:

| Group | Programs | n |
|---|---|---|
| Common | `Cockpit_GraphiteMaterial`, `UI_ControlBar_Menu_Material`, `MeshStandardMaterial` (plain std, fogged), `MeshBasicMaterial` x 2, `UI_RayMaterial`, `Cockpit_LampMaterial`, `Cockpit_CyanMaterial`, `Cockpit_PlateletBars_Picto0_Material`, `controllerMATphongLT` | 10 |
| Scan / shell / rest frame | `Bio_Cell_rbc_scan`, `Bio_Cell_platelet_scan`, `Bio_Cell_leuko_scan` (shared with the S1-07 shell since R-1), `Bio_Tissue_fibrin_scan` (shared with the clot fibrin since R-2), `Bio_ShellBackdrop` | 5 |
| Scene 1 flow | `Bio_Wall`, `Bio_Cell_rbc_full` (also the 80-triangle medium mesh), `Bio_Cell_rbc_low`, `Bio_Cell_platelet_detailed`, `Bio_Marks_Bio_Cell_platelet_detailed`, `Bio_Cell_leuko_detailed`, `Artery_ScanRingMaterial`, `Artery_TracerMaterial` | 8 |
| Scene 0 | second `MeshStandardMaterial` = the mark-3 smear (`World0_Mark3_Field`: std + map, `transparent`, depthWrite off) | 1 |
| Scenes 2-3 | `Bio_Tissue_section_wallWindow`, `Bio_Tissue_foam`, `Bio_Tissue_mineral`, `Bio_LDL_Bead`, `Bio_LDL_Halo`, `Bio_Tissue_macrophage`, `Bio_Tissue_section_heroCap`, `Bio_Tissue_mound` (the dark mass shares it), `Bio_Cell_platelet_active`, `Bio_Cell_rbc_trapped` | 10 |
| Scene 4 | `Bio_TreatmentModel`, `Bio_Tool_Wire`, `Bio_Tool_Stent`, `Bio_AngioPicture`, `Scene4_ExhibitGlass` | 5 |

Other counts today: resident textures 63.09 MiB (46 textures; by owner ui 25.44, bio 16.08, core 10.92, scenes 4.0,
unnamed 3.98, controller-model 2.67); resident geometry 5.58 MiB (286 geometries). Per frame: S0 54,016 triangles and 68
draws, S1-work 518,264 / 70, S2-flow 338,820 / 88, S3-pre 348,304 / 78, S4 60,212 / 62, S5 25,356 / 48. Programs in use
range from 6 (S5) to 16 (S3-pre).

`Bio_TreatmentModel` (`src/bio/treatment.js`) is already the plan's model in small form. It is a lengthwise-cut artery
at 100x: one mesh, every wall layer drawn as a band code, two states blended by one uniform (`uOpen`), about 10 k
triangles, one draw. It has no fog chunk. The world fade reaches it only through the blended `Scene4_ExhibitGlass`
sphere.

## 2. Program plan: what each new exhibit reuses, what is new

Rule for Wave B: a new exhibit gets the program key of an existing material. It differs from that material only in
uniforms, geometry and attributes. Two mechanisms make this possible today:
- The fog amount `uFogAmount` (`src/render/fog.js`, D-016 R-1). An object in the world uses 1. A rest-frame copy uses 0.
  `material.fog` is never toggled.
- Instance colour on the tissue family (`USE_INSTANCING_COLOR`, the key of `Bio_Tissue_fibrin_scan`).

Things that are in the program key and must never be added to a resident material: a new define, `transparent`,
`alphaToCoverage`, `side`, presence of a map / aoMap / lightMap, `vertexColors`, morph targets, clipping planes,
`instanceColor` on a mesh that had none, `fog` (r165 `WebGLPrograms.getParameters`, read in node_modules: `opaque`,
`alphaToCoverage`, `aoMap`, `lightMap`, `vertexColors`, `morphTargetsCount`, `numClippingPlanes`, `instancingColor`).

| New exhibit | Reuses (existing program key) | How (uniforms / attributes only) | New programs |
|---|---|---|---|
| Room shell: walls, floor, ceiling, table, two heart stands, shelf, capsule dock (one uv-unwrapped mesh) | today's second `MeshStandardMaterial` key: std + map, fogged. Condition C2: `World0_Mark3_Field` becomes opaque. The pale field is painted onto an opaque plate, so the key flag `OPAQUE` matches. Or S0-06 mark 3 is cut by U-7. Then the room is the only user of the key | albedo with baked AO and contact shadows in ONE atlas (section 3); roughness and metalness as material uniforms (a second material instance with other values = same program, one more draw) | 0 (1 if C2 fails) |
| Window pane, plain parts, Scene 5 kit pieces (yarn, clays, foam) | plain `MeshStandardMaterial` key (fogged, FrontSide: the key L-2 unified) | colour and emissive are uniforms; no emissiveMap | 0 |
| Cutaway LAD model: lengthwise halves, three wall layers, lining line, outer fat, end ring section, deposit, cap crack, platelet and red clot, block, healed step, stent-pressed plaque | `Bio_TreatmentModel` source GENERALISED (condition C1): the section radii are computed in the vertex shader from state uniforms. The state uniforms are burden profile, remodelling, cap, crack, clot fill, block and stent open. This replaces the two baked position sets and `uOpen`. Per-vertex attributes are only (x, angle or row parameter, band code, side). The fog chunks are added (`fog: true`, `uFogAmount` 1). Scene 4's 100x model becomes one more instance of the same material at another scale and state | every U-3 state is a uniform set, so it is deterministic and seekable for shots and audits; the ring section is band codes in the same mesh | 0 (1 if C1 fails: a separate cutaway program) |
| Enlarged flowing cells in the model, GPU route (preferred) | `Bio_Cell_rbc_low` + flow key `\|flow-red-0`, `Bio_Cell_platelet_detailed` + `\|flow-platelet-0`, `Bio_Cell_leuko_detailed` + `\|flow-white-0` | the enlargement N goes into the existing per-material `flowSizeFactor`. The near fade is made inert through `uNearFade` (the hero rule of `createCellMaterial`); `rbc_low` has no near fade anyway. `uFogAmount` 1. Condition C3: the narrowing (jet, slow swirl after it, stop at the block) is new code in the SHARED flow chunk behind a uniform-gated branch. The default values give today's behaviour. A uniform-coherent branch costs about nothing when it is not taken (INFERENCE). A define would fork the chunk into 3 new programs. The model needs its own flow uniform values (travel, hull, UI keep-out off), so `applyFlowMotion` must accept a per-material uniform set: this is an API change for hemodynamics-sim-engineer, and the key stays the same | 0 (3 if the chunk is forked by a define) |
| Enlarged cells, CPU route (fallback, at most 300 instances) | `Bio_Cell_rbc_scan`, `Bio_Cell_platelet_scan`, `Bio_Cell_leuko_scan`: the restFrame / scan keys (BIO_NEAR_FADE + alpha-to-coverage + fog). Here `uFogAmount` is 1 because the model is in the world | instance matrices written by src/sim in JS; red cells on the 80-triangle medium mesh (the scan key has no LOW_DISC fragment path) | 0 |
| "True size" blood (fine-grained red fluid) | `Bio_Tissue_mound` key (look `dark`: TISSUE_TRIPLANAR + TISSUE_GROW_MESH + BIO_HAZE, double-sided) | supplies `aBase` = position, `aBaseNormal` = normal, `aOrder` 0, `uGrow` 1; packed-cell texture already resident. If the grain must drift: one offset UNIFORM added to the triplanar path of the shared tissue source, never a define | 0 |
| Fragments carried downstream (U-5) | `Bio_Cell_platelet_active` + `Bio_Cell_rbc_trapped` (instanced, matrices, as the replay clot), or `Bio_Tissue_mound` pieces | at most 40 CPU-moved instances | 0 |
| Fibrin threads at model scale; the fibrin piece of the kit | `Bio_Tissue_fibrin_scan` key (instance colour) | `uFogAmount` 1 on the model, 0 on a kit tray that belongs to the cockpit (rest frame) | 0 |
| Balloon, wire and stent on the model (Scene 4 checkpoint) | `Bio_Tool_Wire`, `Bio_Tool_Stent` with fog chunks added (condition C4, below) | model scale through the object matrix; the states are the existing uniforms | 0 |
| Labels, the "cells drawn N x larger" label, model callout, heart artery labels | the UI plate `MeshBasicMaterial` key (map, fog off, not tone-mapped: the key of `Device_ModelCallout_Material`) | UI, hidden at every fade start like the callouts | 0 |
| "Blood pushed per beat" gauges | face: UI plate key; needle: `Cockpit_LampMaterial` key (E.5 rule 3: a needle is geometry) | the value changes on events; the needles of both gauges are in one small mesh, rewritten at events (about 100 B) | 0 |
| Two beating hearts (healthy, grandfather's) and the scar cross-cut slice | NONE fits: no resident program deforms a mesh by per-vertex region weights with a wet-muscle look | NEW `Bio_HeartModel`: one hand-written source for both hearts and the slice (section 5) | 1 (unavoidable) |
| Magnifier lens, barrel form (section 4) | barrel: plain std. Back patches: `Bio_Wall` (healthy spot), `Bio_Tissue_section_wallWindow` (plaque spot), `Bio_Tissue_fibrin_scan` + `Bio_Cell_platelet_active` (clot spot). `Bio_ShellBackdrop` behind. Miniature cells: the model-cell keys above plus `Bio_Cell_rbc_full` (80-triangle medium mesh) | material clones keep the key; each clone has its own `uNearFade` (inert) | 0 |
| Magnifier, stencil form (only after decision P-2) | the mask and seal discs take the `Cockpit_LampMaterial` key with `colorWrite` false | stencil state is GL state, not part of the key | 0 |
| Magnifier, render-to-texture form (advised against) | every material drawn into a non-XR target compiles a twin, because r165 sets tone mapping to None and the colour space to linear for such a target (`WebGLPrograms.js` 168, 201). This is the same effect as the boot-bake duplicates of E.3 | - | +5 to +8 (0 only with the undocumented `isXRRenderTarget` flag) |

Returns:
- C4, `Scene4_ExhibitGlass`, -1. The model and the tools are shown in the room. The glass cannot work there: the model
  stands 0.55-0.8 m from the eye, and any sphere small enough to cover it would also cover the UI and the cockpit. So
  `Bio_TreatmentModel` (generalised), `Bio_Tool_Wire`, `Bio_Tool_Stent` and `Bio_AngioPicture` get the fog chunk. This
  changes their keys but adds no program. Scene 4's room fog (near 60 m, far 120 m) hazes nothing. Scene 4 then fades
  through the fog-code mix like every other scene. The glass and its blended full-view layer go away, and the angio
  overlay hides at fade start like a callout.
- Spare levers, not needed for 39:
  - `Bio_Tool_Wire` and `Bio_Tool_Stent` merged by a uniform branch: -1 (reserve lever of the 2026-12-05 render review).
  - The smear's key disappears if S0-06 mark 3 is cut and the room does not use a map: -1.

Count, resident (equal to N_boot; the same in every state, because every scene is built and warmed at boot):

39 today - 1 (glass, C4) + 1 (`Bio_HeartModel`) + 0 (room on the smear key, C2) + 0 (generalised model, C1) + 0
(cells, C3) + 0 (barrel lens) = 39 of 40.

Each failed condition adds: C1 +1, C2 +1, C3 +3, render-to-texture lens +5..8, an aoMap or lightMap variant +1.

Programs in use per new state (planned; the 7 common programs of today's S0 list included):

| State | In use | Which, besides the common 7 |
|---|---|---|
| R-room | 14 | room map, generalised model, rbc_low, platelet_detailed, leuko_detailed, `Bio_HeartModel`, Lamp (needles) |
| R-true | 12 | the three cell programs are replaced by `Bio_Tissue_mound` |
| R-lens | 17 | + `Bio_Cell_rbc_full`, `Bio_Wall`, `Bio_ShellBackdrop` |
| M-clot-lens (worst) | 19 | lens at a clot spot: + `rbc_full`, `fibrin_scan`, `platelet_active`, `rbc_trapped`, backdrop (fragments share the clot keys) |
| M-stent | 16 | + `Bio_Tool_Wire`, `Bio_Tool_Stent` |
| R5-build | 15 | + `Bio_Tissue_fibrin_scan` (kit) |

## 3. The model room (U-8)

- One static mesh, uv-unwrapped, with one material: std + map. AO and contact shadows are painted INTO the albedo
  atlas, procedurally at boot (E.1: nothing downloaded; Q-21). There is no aoMap, lightMap or normalMap (each is a new
  key) and no blended shadow decals (a blended layer).
- Why the atlas is enough: the table and floor of a school lab are plain laminate and linoleum, and the walls are
  painted. That is low-frequency content, and it suits a calm room with "no clutter" (U-8). Wood grain at the table
  edge would need about 1.45 texels per mm at 0.6 m (15.2 px per degree), so a tiling map plus a separate AO map would
  be needed. That is option B: +1 program, possible only if C2 and C4 both hold, and it leaves 0 spare. I do not
  recommend it.
- Sizes:
  - Atlas A, 1024 x 1024 RGBA8 with mips, 5.33 MiB: floor, table top with the contact shadows of the model stand and
    the capsule dock, walls with the window light pool, the heart-stand bases.
  - Atlas B, 1024 x 512, 2.67 MiB: legs, shelf, frames, door, and the school name and logo once the owner confirms
    them.
  - Room textures total 8.0 MiB. The baked shadows are low frequency, so 4 to 8 texels per cm of table is plenty.
- Draws: 2 (atlas mesh; window pane in plain std with an emissive colour).
- Triangles: 30 k per eye allowance.
- Lights: the same two (hemisphere + directional = window key). Their colours and intensities are set at the covered
  frame of the fade, and the count never changes. `BIO_SHARED` (the rig of the bio programs, shared by reference) is
  written from the same table at the same frame, so the cells and hearts are lit like the stock room.
- Fog: the one linear fog with room values (as Scene 4: near 60, far 120). The haze is nil at room distances, while the
  fog-code world mix still fades every room material. The room is closed (walls, ceiling, floor), so part C row 14
  holds: every pixel is covered by opaque geometry.
- Foveation: 0 (part C row 4 / UI-45: Scene 0 is a still, text-heavy scene).
- No shadow map, no environment map.

## 4. The cutaway and the magnifier (U-3)

Cutaway walls:
- About 20 k triangles per eye (the as-built Scene 4 model is 10 k at 96 x 28; the narrowing and the end ring need more
  samples along the axis), 1 draw.
- About 12 k vertices x about 48 B, plus the index = 0.6 MiB.
- Per frame only the state uniforms, written when a dial or a step changes them.

Cells in the model:
- Ceiling at P100, scaled by k like every population (D.1): 600 red cells (12-triangle low disc) + 30 platelets
  (1 per 20, F-015) + 6 white cells = 7.2 + 1.4 + 1.9 = 10.6 k per eye, 3 draws, 0 uploads on the GPU route.
- CPU route: at most 288 instances on the 80-triangle mesh, 23.6 k per eye, at most 19.2 kB uploaded per frame
  (the S3 row of D.3).
- At 0.55-0.8 m a cell drawn 4-6 mm wide covers 6-9 eye-buffer pixels, so the low disc is the right mesh.
- If the label promises a count ratio, the tier factor k must be part of it (honesty rule of part F step 4; for the bio
  reviewer).

True-size fluid: a half-cylinder of 4 k triangles, 1 draw, drawn INSTEAD of the cells (a visibility swap, not a
material swap).

Magnifier: three forms were compared. For each: what a second view per eye costs, and whether the budget allows it.

| Form | Extra views | Cost per frame (miniature of about 30 k triangles and 6 draws) | Budget rules touched | Look |
|---|---|---|---|---|
| A. Barrel lens (DEFAULT) | 0: the miniature is drawn in the two existing eye passes | 6 draws x 2, 30 k x 2 triangles; fill only inside the lens (about 1-2 % of the view) | none | stereo-correct: the cell world sits behind the lens like a window |
| B. Stencil portal (flat lens) | 0 | as A, + 2 draws (mask, seal) per eye | part C row 9: `stencil: true` at context creation, so the XR depth becomes DEPTH24_STENCIL8 (r165 `WebXRManager.js` 318). This applies to the whole session; the cost is in-tile on Adreno (HYPOTHESIS) | stereo-correct, no barrel |
| C. Render to texture, mono | 1 extra view per frame | 6 draws + 30 k once, + one target switch, clear and resolve (it must be rendered BEFORE the eye pass, or the eye buffer is stored and reloaded) + program twins (+5..8) | part C row 18 (0 target switches in the session), perf.sh `renderTargetsInWindow` 0 | flat picture in the lens (no depth) |
| C'. Render to texture, stereo | 2 extra views per frame | twice C, two targets | as C | correct, at twice the cost of A |

How A works:
- The lens is a short closed barrel (about 6 cm radius, 8 cm deep) that opens over the aimed spot.
- Inside it are:
  - a back patch at cell scale: wall, plaque lining or clot, depending on the spot, at most 4 k triangles;
  - a dark backdrop;
  - a miniature flow at most 18.0 k per eye at P100: 200 red cells on the 80-triangle mesh + 60 on the low disc + 13
    platelets + 2 white cells.
- The miniature's lanes are windowed to the barrel's length and radius. They come from a lane group built for the lens
  through `buildFlowGeometry`, using the shared attributes and its own instance buffers. So no instance lies outside the
  barrel, and no instance stays in `count` while hidden (D.3 condition 2).
- No clipping planes (`numClippingPlanes` is in the key). Nothing is rendered to a texture.

When the lens may run:
- Only in R-room, M-narrow and M-clot, only while open, one lens at a time.
- It is hidden (count 0) before the first frame of any world fade, in every calm state, and in M-stent and R5-build.
  In those two the P25 ceiling would be exceeded: F 140 + lens 5 + 0.25 x 28.6 = 152.2 k per eye against 150.
- The miniature follows k. The governor changes its counts only while it is closed (B.4).
- The miniature is lit by `BIO_SHARED` with the room's values. The inside haze cannot be reproduced at 0.5 m in the
  room's fog, so the barrel's backdrop colour carries it. This is a look question for cell-lookdev-artist.

## 5. The two hearts (U-4)

- Triangles: 20 k per heart at most (target 16-18 k): muscle 8, coronary tree 5 (RCA, left main, circumflex, LAD with
  diagonal and septal branches, obtuse marginal, posterior descending), groove fat 1.5, great vessels 1.5, spare.
- At a stand distance of 1.0-1.6 m, a 24 cm heart spans 9-14 degrees = 130-210 px, so more triangles would not be seen.
- Both hearts draw ONE shared geometry (resident once, about 0.9 MiB) with two material instances of `Bio_HeartModel`
  (same key, own uniforms). 1 draw per heart.
- The coronaries and the fat are part of the same mesh, coded by band. They move with the muscle under them, so there
  is no separate draw and no sliding.

Deformation: vertex shader with per-region weights (chosen), not morph targets.
- Attributes per vertex:
  - `aDelta` and `aDeltaN` (vec3 each): the end-systolic displacement and the normal delta;
  - `aRegion` (vec4): weights for the LAD, circumflex and RCA territories, and the atria;
  - `aBand` (float).
- Computation: p = position + aDelta x ( phaseV x dot( aRegion.xyz, uGain.xyz ) + phaseA x aRegion.w ). The normal is
  treated the same way. About 25 operations per vertex and no texture fetch (the rule of ART D.0 item 2 and of D.3
  condition 1).
- Cost: 2 hearts x about 11 k vertices x 2 eyes is about 1 M operations per frame, against about 47 M for the S1 flow
  vertex load (475 k vertex runs x about 100 operations, D.3). Negligible.
- Each heart is a uniform set: `uGain` (1 beats, 0 akinetic, slightly negative for a scar that bulges, as FACTS rule),
  `uScar`, `uSupply`, `uOverlay`.
- Morph targets were rejected for three reasons:
  - r165 reads morph targets from a texture in the vertex shader. Per-region stopping needs one target per territory,
    and each target fetches position and normal: about 10 fetches per vertex, paid again in binning.
  - The morph texture is about 1.8 MiB of GPU memory outside our ledger.
  - The morph key is a stock-material key, which would still be a new program.

Other parts:
- Cycle driver: ONE shared phase uniform object (vec2: ventricular, atrial), referenced by both materials like
  `BIO_SHARED`. It is written once per frame from the beat clock of the audio engine, extrapolated between render
  quanta (E.7 condition 5), so the hearts, the monitor and the sound agree. "Stairs" changes the rate in the driver,
  with no rebuild.
- Supply overlay: a fragment mix by dot( aRegion, uSupply ) with `uOverlay` 0-1. It adds 0 draws, 0 textures and 0
  programs.
- Scar cross-cut (EXTRA): a separate slice mesh of 2 k triangles drawn with the same program (cut-face band code). No
  clipping plane.
- Textures: none new. The wet fibre detail reuses a resident tissue slope texture (triplanar in object space, like the
  tissue family). The fat and the scar are band colours.
- Labels: one 1024 x 512 atlas for all artery labels (2.67 MiB), with merged quads, 1 draw. This replaces one
  960 x 269 callout canvas per label (1.31 MiB each).
- Gauges: 2 draws for both hearts (faces merged, needles merged), 0.66 MiB of faces.
- Mesh source (U-4 option a or b): procedural code costs bytes in the student JS (ESTIMATE 25-45 kB). A GLB costs file
  bytes on the headset path: 20 k triangles with these attributes, uncompressed, is about 0.75 MB; quantised and
  decimated it could reach about 150 kB. It would need its own E.1 row, which the budget does not have today ("models
  downloaded: 0"). With E.1 already over (P-1), option a is the cheaper one.

## 6. Room <-> capsule fade, memory, warm-up, boot chunks (E.1, E.3)

- In memory: EVERYTHING, all the time. The room, the cutaway with the parts of every state (fluid, fragments, tools,
  kit), both hearts and the slice, the lens with all three back patches, and Scenes 1-5 are built at boot in boot
  chunks (E.1) and never disposed in the session. Disposing and rebuilding would re-upload in a session frame.
- Drawn together: one world per frame, plus the cockpit. The one exception is the lens: room and miniature in the same
  frame (section 4).
- Programs and textures are warmed at boot. Every Update 01 root is registered with `registerWarmObjects`: the room,
  the model with all state parts, the hearts and slice, the lens with all backs, the kit. So:
  1. The boot warm pass compiles and links all 39 programs and uploads every atlas and canvas before the VR button.
  2. The session's 3 warm frames draw every registered root under the full fade, in the XR framebuffer. A driver
     variant that depends on the framebuffer format or on the A2C, stencil or blend state is made there and not in a
     scene (INFERENCE; this is the reason step 7 exists).
  3. The room <-> capsule fade compiles nothing and uploads nothing. At its covered frame it changes only visibility,
     fog near / far / colour (the fog TYPE never changes), light values, `BIO_SHARED` values, foveation (0 <-> 0.5) and
     pending tier steps. Panel redraws for the next step go through the upload gate, never in the fade-start frame
     (E.5 rule 6).
- One warm-up for both, not two. The room and the inside SHARE their programs (cells, tissue, tools, std, basic). A
  program used only in the room is still compiled by the same boot pass. A separate warm-up would only be needed for
  objects built after `warmUp`, and those must be followed by `await warmObjects()` before the session button. It would
  also be needed for material SWAPS (`userData.warmMaterials`). The plan has none: true size, scar, overlay, stairs,
  lens back and model states are all uniforms or visibility. Wave C should FAIL any swap (section 8).
- Boot chunks:
  - `boot-room` holds the room, the cutaway, the hearts and the lens.
  - Scenes 2-5 leave `boot-preview` for `boot-scene2..5`.
  - The modules that the room and the scenes share (src/sim flow, the bio cell and tissue families, `treatment.js`) go
    into ONE place: the main chunk or a `boot-shared` chunk. `splitChunks: false` would otherwise duplicate them, as
    `boot-preview` already does with `boot-scene1` (E.1 row "Preview chunk").
- Boot time (E.2, HYPOTHESIS, unmeasured on the device):
  - atlas painting, 2 canvases, about 30-100 ms on the Quest (INFERENCE);
  - heart and model geometry generation, about 20-60 ms;
  - the program count does not rise (39), so link time stays at what DC-T6-R1 will measure for 39.

## 7. Per-state budget (planned; k triangles per eye / per frame; F + k x V as D.2)

Building blocks, per eye:

| Block | k triangles per eye |
|---|---|
| common | 40.0 (D.2) |
| room | 30.0 |
| model walls | 20.0 |
| model cells, V | 10.6 |
| true-size fluid | 4.0 |
| hearts | 2 x 20.0 = 40.0 |
| slice | 2.0 |
| labels and gauges | 1.0 |
| lens fixed (barrel 1 + back 4) | 5.0 |
| lens cells, V | 18.0 |
| fragments | 2.1 |
| tools on the model (wire 2.4 + balloon 2.4 + stent 4.2, as built) | 9.0 |
| kit | 8.0 |

The common room fixed part F0 = 40 + 30 + 20 + 40 + 1 = 131.0.

| State | F | V | P100 | P50 | P25 | Draws per eye / frame | Programs in use | Textures in use, MiB | Geometry in use, MiB | CPU-moved instances |
|---|---|---|---|---|---|---|---|---|---|---|
| R-room (room, healthy model flowing, hearts at rest) | 131.0 | 10.6 | 141.6 / 283 | 136.3 / 273 | 133.7 / 267 | 43 / 86 | 14 | about 22 | about 3.6 | 0 (GPU route) |
| R-effort ("stairs", overlay on) | 131.0 | 10.6 | 141.6 / 283 | 136.3 / 273 | 133.7 / 267 | 43 / 86 | 14 | about 22 | about 3.6 | 0 |
| R-scar (blocked or scar, slice shown) | 133.0 | 10.6 | 143.6 / 287 | 138.3 / 277 | 135.7 / 271 | 44 / 88 | 14 | about 22 | about 3.7 | 0 |
| R-true (true-size fluid) | 135.0 | 0 | 135.0 / 270 | same | same | 41 / 82 | 12 | about 21 | about 3.6 | 0 |
| R-lens (magnifier open) | 136.0 | 28.6 | 164.6 / 329 | 150.3 / 301 | 143.2 / 286 | 49 / 98 | 17 | about 27 | about 4.1 | 0-160 (lens CPU option) |
| M-narrow (narrowed model, jet and swirl) | 131.0 | 10.6 | 141.6 / 283 (lens: as R-lens) | 136.3 / 273 | 133.7 / 267 | 43 / 86 | 14 | about 22 | about 3.6 | 0 |
| M-clot-lens (crack, clot, block, fragments, lens at the clot): WORST | 138.1 | 28.6 | 166.7 / 333 | 152.4 / 305 | 145.3 / 291 | 51 / 102 | 19 | about 30 | about 4.2 | at most 40 + 160 |
| M-stent (balloon and stent on the model; no lens) | 140.0 | 10.6 | 150.6 / 301 | 145.3 / 291 | 142.7 / 285 | 46 / 92 | 16 | about 23 | about 3.8 | 0 |
| R5-build (Scene 5 kit; no lens) | 139.0 | 10.6 | 149.6 / 299 | 144.3 / 289 | 141.7 / 283 | 49 / 98 | 15 | about 23 | about 3.9 | 0 |
| R-calm (cells hidden, hearts still, lens closed) | 131.0 | 0 | 131.0 / 262 | same | same | 41 / 82 | 11 | about 21 | about 3.5 | 0 |

Draws per eye: common 30 (D.4) + room 2 + model 6 (walls, 3 cell meshes, enlargement label, callout) + hearts 5
(2 hearts, 1 label mesh, 2 gauge meshes). Then per state: lens +6, fragments +2, tools +3, kit +6, slice +1, fluid
instead of cells -2, calm -3 +1.

M-clot-lens at 102 per frame is over the design target of 100 and under the hard 140: a flagged exception like S2's
104. 102 - 46 = 56 draws x 7.05 microseconds = 0.39 ms over R1 (D.4 dearest reading).

Against the ceilings:
- Triangles, P100 maximum 166.7 k per eye of 300 (56 %); P50 152.4 of 215; P25 145.3 of 150.
- Textures resident: 63.09 + atlases 8.0 + model label and callout 2.62 + heart label atlas 2.67 + gauge faces 0.66 =
  77.0 MiB of 96 (73.0 if the smear is cut).
- Geometry resident: 5.58 + room 1.0 + model 0.6 + hearts 0.9 + slice, lens buffers and kit 0.4 = about 8.5 MiB of 16.

Frame cost per new state (HYPOTHESIS; arithmetic on MEASURED unit costs of B.5 and D.4):
- CPU p95. Base 2.0 ms at 46 draws, + (draws - 46) x 7.05 microseconds, + simulation and driver:
  - R-room: 2.0 + 0.28 + 0.05 (heart phase, model travel) = about 2.3 ms;
  - R-lens: 2.0 + 0.37 + up to 0.09 (lens on the CPU option) = about 2.5 ms;
  - M-clot-lens: 2.0 + 0.39 + 0.11 = about 2.5 ms;
  - all against the 4.0 ms target and the 5.6 ms limit.
- GPU vertex: at most 333 k triangles per frame, against S1-work's 518 k counted today. DC-020's stand-in held 1.35 M.
  The new vertex shaders are light.
- GPU fragments: the open item. The room covers the whole view with MeshStandard (2 lights, fog, identity tone map) at
  foveation 0, and no device run has timed a full-view std room yet. If R-room misses frames, the ladder is:
  1. step 1 (foveation 0.5 in the room, only after DC-UI-02);
  2. the atlas walls drawn with the cheaper bio light rig. That is a new program, so it is allowed only after C1-C4
     have left a spare.

## 8. What Wave C must add (qa-verifier, with me; budget.js and the D.5 block change together in Wave B)

perf.sh:
1. Presets `R-room`, `R-effort`, `R-scar`, `R-true`, `R-lens`, `M-narrow`, `M-clot-lens`, `M-stent`, `R5-build`,
   `R-calm`. D.5 rows and the `src/render/budget.js` mirror are added together in Wave B (PERF_BUDGET D.6 holds the
   planned values). They are NOT in the machine block now, because a row without its mirror FAILs
   `budget-module-mirrors-D.5`.
2. A transition preset `R-to-S1-to-R`: room -> fade -> Scene 1 -> fade -> room. PASS when the program, texture and
   geometry counts stay constant through both fades, `nothing-compiled-or-uploaded` holds, and no upload falls in a
   fade-start frame.
3. `programs (resident, lesson total)` <= 40 with Update 01 built (existing line). NEW
   `update01-unique-programs`: the programs that only `Room_*`, `Model_*`, `Heart_*` or `Lens_*` objects use must be a
   subset of {`Bio_HeartModel`, the room map key}. Any other unique program FAILs.
4. NEW `heart-shared`: both hearts use one program object and one geometry, and their phase uniform is one shared
   object.
5. NEW `fog-amount-room`: every world material of `Room_*` / `Model_*` / `Heart_*` / `Lens_*` has `getFogAmount` 1;
   rest-frame kit pieces have 0; no material of these groups has `fog: false` except UI plates. NEW
   `no-exhibit-glass`: no blended object wider than 60 degrees outside the full fade (`transparentFullView` empty in
   S4 too, after C4).
6. `renderTargetsInWindow 0` in every room state including R-lens (existing). NEW `features.stencil` reported:
   FAIL if true without decision P-2.
7. NEW `no-material-swap`: no mesh changes `material` within a state window (true size, scar, overlay and lens backs
   are uniforms or visibility). NEW `no-clipping`: `renderer.localClippingEnabled` false and `numClippingPlanes` 0 on
   every program.
8. `cpu_instances` and `buffer_bytes_per_frame` against the room rows: model + lens + fragments at most 300 instances
   and at most 19.2 kB.
9. `--prod`: `boot-room` is a boot chunk; the shared modules exist once (no module in two student chunks; NEW
   `shared-module-once`); a GLB on the headset path needs an E.1 row; student-JS and headset-path rows as decided
   in P-1.

audit.sh:
- `Model_*` names present.
- The enlargement label is visible in every frame in which model cells are visible.
- The true-size toggle: cell counts become 0 and the fluid becomes visible, and back.
- The magnifier opens (lens visible, miniature count > 0, every miniature instance inside the barrel volume). It is
  hidden in calm view and at every fade start, and never offered in M-stent or R5-build.
- Heart regions:
  - patient `uGain.x` (LAD) is 0 in the blocked and scar states and 1 at rest and on effort;
  - the healthy heart is 1 everywhere;
  - both phases equal the beat clock.
- Every model state is reachable by seek and gives the same frame twice (deterministic).
- Per-state triangle and draw counts in `xr=1` against D.6.
- Room states keep the U-8 stillness: nothing moves except the model blood and the two hearts.

## 9. Decisions for the main session (outside D-016; I have not changed PERF_BUDGET for them)

P-1, E.1 bytes (certain overrun, not caused by Update 01 alone). Today's prod (QA recheck, 02:09):
- student JS 1,112,450 of 1,300,000;
- headset path 1,793,810 of 2,000,000;
- `boot-preview` (Scenes 2-5) 299,120 B.

Moving Scenes 2-5 to the student path gives 1,411,570 / 2,092,930: over both limits. Update 01 adds an ESTIMATED
100-150 kB (hearts 25-45, model 15-25, room and atlas painter 15-25, lens 5-10, steps 30-40), for about
2.19-2.24 MB.

Levers, in order (each needs its owner):
- (d) one copy of the modules that are shared (section 6): ESTIMATE 40-80 kB;
- (a) the shell table quantised: -56.7 kB (open point 19);
- (b) one font face or a tighter subset: -29 to -114 kB;
- (c) the procedural controller handle: -443 kB (open point 4).

Levers (a), (b) and (d) together are about 125-250 kB: borderline. Lever (c) makes it fit on its own.

Alternative: raise `headset_path_bytes` to 2,300,000 and `student_js_bytes` to 1,600,000. The cost is +2.4 s per
headset on 1 Mbit/s, or +14 s for 30 headsets sharing 5 Mbit/s. That is the owner's view of the school network.

Recommendation: take (a), (b) and (d) in Wave B and measure. Choose (c) or the raise only if the result is still over.

P-2, magnifier form:
- Default: the barrel lens (form A). It needs no change.
- If art requires a flat lens with no barrel: stencil (form B). This changes part C row 9 (`stencil: true`), and the
  device check DC-U01-R3 must pass before release.
- The render-to-texture lens (C or C') is not recommended. It changes part C row 18 and the perf.sh render-target
  line. It costs +5..8 programs, or relies on the undocumented r165 `isXRRenderTarget` flag. It is flat (mono) or
  doubles the cost (stereo).

P-3, programs_total: no change proposed. The plan fits at 39. It goes over only if conditions C1-C4 are dropped, and
then the remedy is to restore them, not to raise the ceiling.

## 10. Device checks to queue (main session: DEVICE_CHECKS.md); all UNVERIFIED until the owner runs them

- DC-U01-R1 (frame time, room states): Quest 3S, dev server build with Update 01. Steps:
  1. Open `https://<LAN address>:8081/?preview=1&fps=1` (`bash tools/dev.sh status` prints the address; Wave B may add
     a room link parameter).
  2. Press Enter VR. Stay in the room 60 s (hearts beating, model flowing).
  3. Open the magnifier on the model for 30 s. Press "stairs" for 30 s. Toggle true size for 30 s.
  4. Exit. On the Mac run `bash tools/device-report.sh --kind fps --device`.

  Pass: every window HOLDS 90 Hz by B.2 (missed / frames < 0.010, p95 <= 12.22 ms, `cpu.p95Ms` <= 4.0), and
  `render.programs` stays constant and equals N_boot.
- DC-U01-R2 (boot and the fade): the same build.
  - The `boot` block: navigation to the enabled VR button with Update 01 built (E.2 target 5.0 s).
  - Room -> Scene 1 -> room: no frame interval above two periods within 2 s of either fade (E-R3-10).
- DC-U01-R3 (only if P-2 chooses stencil): the shell, `?fps=1`, 60 s with `stencil` off and 60 s with it on. Pass: the
  stencil run HOLDS whenever the other does, with p95 at most 0.2 ms higher.
- The look and comfort checks (cutaway legibility from the seat, heart realism, the comfort of the moving model blood)
  belong to art, bio and xr. They are not listed here.

## Addendum B1 (Wave B1 build, T-007 step 5; quest-render-engineer)

Written 2026-12-05 by quest-render-engineer after the Wave B1 render build on `dev` at 91565aa (render files only; the
measurements were taken in a scratch worktree of 91565aa plus this set, so the other owners' mid-edits did not enter
them). API and requests: `docs/agent/tasks/T-007-api-render.md`.

### B1.1 Built

- D.6 rows in the D.5 machine block with their `src/render/budget.js` mirror (`R-room` ... `R-calm`, values unchanged).
- P-1 lever (d) `boot-shared` and lever (a) the packed shell table, both in `webpack.config.cjs` (no src/bio edit: the
  table JSON stays the one source; the build packs it). Lever (b), the font subset, is measured and handed to the
  lesson-designer (src/ui/fonts is theirs).
- `src/render/environment.js` (room / inside fog, clear colour, foveation; held to the covered frame);
  `addFogUniforms` + `FOG_VERTEX_FROM_WORLD` (C4 and the hearts); `registerWarmWait` (one boot warm-up also covers
  atlases painted after an async decode).

### B1.2 Rulings on ART K.9 (render items; one line each)

1. Lens form: barrel (form A), D-026; the lens chamber stays the fallback (same draw rules, shallower housing).
2. Dissolve vs blend: no blended fade anywhere in the room (a blend changes the program key and puts a blended layer
   over the exhibits). The lens opens and closes by a VISIBILITY CUT at the midpoint of UI-124's 0.2 s (its rim is on the
   stock std key, which cannot dissolve without a new program); the cut heart changes by a DITHERED dissolve inside
   `Bio_HeartModel` (uniform threshold against an object-space hash, `discard`, always compiled, uniform-gated; both
   forms opaque, both drawn for 0.3 s = +1 draw). `discard` turns off early depth rejection for the hearts' draws only:
   they cover about 1-2 % of the view (INFERENCE, not measured).
3. Third room draw (satin instance): allowed. Same key (stock std + map; roughness and metalness are uniforms), +1 draw
   per eye: R-room 44 / 88 against its row of 90.
4. Depth tint in the lens: by the cell programs' existing depth reddening (`uRedden` start / end / amount and
   `uReddenColor` = Blood Haze on the lens's own materials, built with `createCellMaterial({ redden })`), NOT a
   per-instance colour (`instanceColor` on a mesh that had none adds `USE_INSTANCING_COLOR` to the key: +1 program per
   cell key). Never `material.clone()` a bio material (it copies the shared `BIO_SHARED` vectors).
5. Locator ring: drawn by `Bio_HeartModel` in rest-pose object coordinates (art's preferred form): 0 draws, 0 CPU per
   frame, rides the beat exactly; the shader test (distance to the anchor, 8-10 dashes by angle) is gated by a uniform.
   The per-frame UI ring is refused (one more draw plus a CPU copy of the deformation).
6. Fragment-spot mask: accepted as specified: `uniform vec4 uSpots[4]` (centre in rest-pose object space, radius; 0 =
   off), a fixed 4-step loop inside the overlay branch only; no texture.
7. Cells at N about 43 by coverage (180-260 red cells): inside the row's V = 10.6 k per eye (about 260 x 12 + 13
   platelets + 1 white cell = about 4-5 k per eye); the 12-triangle low disc stays right at about 7.5 px. Fill of the
   larger cells: about 260 x 44 px = 11 k px per eye, 0.4 % of the 2.96 M px eye buffer; the lens cells (at most 200 on
   the 80-triangle mesh at about 14 px) about 1 % with their overlap. Not a cost item (ARITHMETIC).
8. «Бодит цус» contrast: zero texture contrast by uniforms (`uColA = uColB`, `uBump 0`, `uSpec 0` on the mound key, or a
   flat band code of the model program as `CUT_CODE.fluid` in src/bio/model-material.js does); never a sub-pixel texture
   scale (aliasing into the grain bio A-3 forbids, and every fetch then hits the smallest mip).
9. Lights in the room (not a K.9 item; ruled because the mid-edit `applyRoomStockLights` would run in the swap frame):
   the stock rig is set ONCE at boot to the room values and never switched (it shades the cockpit, which must not change
   in view, K.1.8); `BIO_SHARED` switches in the covered frame; exposure is constant. Art owes one cockpit sheet under
   the room rig (Scene 1 and the room).

### B1.3 Barrel lens draw rules (D-026)

1. Drawn in the two normal eye passes: no render target, no stencil, no clipping plane, no material swap, no blended
   part (no glass, no fade layer).
2. Parts and keys: rim (`Lens_Rim`, plain std, 1.2 k triangles); housing (closed tube and back, opaque,
   `Bio_ShellBackdrop` key with its existing `side`: the geometry is wound so that side faces the eye); one back patch
   per station kind (`Bio_Wall` / `Bio_Tissue_section_wallWindow` / `Bio_Tissue_fibrin_scan` +
   `Bio_Cell_platelet_active`), switched by visibility; the miniature cells on the existing cell keys with the lens's own
   material instances. Allowance per eye: fixed 5 k triangles, cells at most 18 k at P100, at most 6 draws.
3. Occlusion does the masking: the housing is nearer (1.40 m) than the cut face (1.55 m), so three's front-to-back
   opaque sort draws it first and early depth rejects the cutaway behind it. No `renderOrder` or `depthTest` tricks.
4. Lanes are windowed to the barrel (own lane group, own instance buffers); `count` 0 while closed; no instance outside
   the barrel; no zero-scale instance inside `count`.
5. Shown only in R-room, M-narrow and M-clot (one lens at a time); never in M-stent or R5-build (P25 would pass 150 k
   per eye); hidden (count 0, root invisible) before the first frame of any world fade and in every calm state (the
   calm glass covers it; "continue" finds it open, UI-124).
6. Open / close: a visibility cut at the midpoint of the 0.2 s ramp (B1.2 item 2); nothing appears in front of the rim
   plane; never scaled, flown or grown.
7. Fog amount 1 on every lens material (the room fog hazes nothing at 1.4 m; the world fade and the calm glass reach it).
   Light: `BIO_SHARED` with the room values; depth by `uRedden` (B1.2 item 4) and the housing colours.
8. The governor changes the miniature's counts only while the lens is closed; the counts follow the tier factor k.
9. Every lens part is under one root registered with `registerWarmObjects` at boot, all three back patches included.

### B1.4 Measurements (COUNTS on the Mac: headless Chrome, IWER, tier P100; never a frame time)

Before = scratch worktree of 91565aa; after = the same plus the render set; `bash tools/perf.sh --prod of=play
preview=1` (shell + 13 states), 2026-12-05 15:49-16:00 +0800: PERF GREEN, 503 PASS, 0 FAIL;
`budget-module-mirrors-D.5` identical with the ten new rows. `bash tools/check.sh` GREEN on the set alone.

| Bundle (`npm run build:prod`) | Before | After | Change |
|---|---|---|---|
| main chunk | 929,739 B (256,390 gzip) | 931,698 B (256,936 gzip) | +1,959 B (split-chunk runtime, environment / fog / warm-wait code) |
| `boot-scene1` | 213,361 B | 64,809 B | shell table packed (84.6 -> 28.7 kB) and shared modules moved out |
| `boot-shared` (new boot chunk) | - | 92,548 B (34,211 gzip) | the modules boot-scene1 and boot-preview share, once |
| student JS (main + boot) | 1,143,100 B (337,088 gzip) | 1,089,055 B (327,168 gzip) | -54,045 B |
| `boot-preview` | 298,846 B | 206,385 B | -92,461 B |
| a `?preview=1` visit | 1,441,946 B | 1,295,440 B | -146,506 B |
| headset path | 1,863,901 B | 1,809,856 B | -54,045 B; 1,618,384 B with the font subset (scratch build, -191,472 B more) |

Existing states, after vs before (the last green run, `.shots/perf-*.json` of 03:34-03:39 on e953e20, same product
code): programs resident 39 in every state, 39 -> 39 through the session warm frames, nothing compiled or uploaded;
textures resident 63.09 MiB (46); geometry resident 5.57-5.59 MiB; programs in use, draws, textures in use and
geometry in use identical in all 14 states; triangles identical in 12. S2-lapse 89,004 -> 89,052 and S3-replay
186,232 -> 225,016 differ, and NOT because of this set: clean 91565aa without it gives the same 225,016 for S3-replay
(a re-run of that state alone, 16:0x); both are animated windows (the lapse and the replay growing) under their rows
(283,000 and 288,000).

Projection (ARITHMETIC) and the E.1 decision left to the main session: PERF_BUDGET open point 19 STATUS.

## Addendum C (T-007 Wave C fix round: QA M-5 bytes and M-3 programs; quest-render-engineer)

Written 2026-12-05 21:10-21:25 +0800 by quest-render-engineer (D-033 item 5). Measured in a scratch worktree of HEAD
ba45046 plus this set only (`webpack.config.cjs`, `src/render/budget.js`, `docs/agent/PERF_BUDGET.md`), with its own
dev server on port 8093, so no other owner's mid-edit entered the numbers. COUNTS and sizes on the Mac; never a speed.

### C.1 Bytes (QA M-5)

| Item (`npm run build:prod`) | Before (ba45046) | After (ba45046 + this set) |
|---|---|---|
| main chunk | 974,182 B (269,168 gzip) | unchanged |
| student JS today (main + `boot-scene1` + `boot-shared`) | 1,221,370 B (369,925 gzip) | unchanged |
| release JS (+ `boot-room` 168,937 + `boot-preview` 155,956) | 1,546,263 B (485,911 gzip) | unchanged |
| controller models (touch-plus left + right) | 217,984 + 213,868 B | 165,184 + 161,104 B (-105,564) |
| E-001 `heart-u01.glb` in the production copy | 390,448 B | 0 (dev build keeps it for `?dev=u01-heart-ab`) |
| headset path today | 2,482,884 B | 1,986,873 B |
| headset path, release projection | 2,807,778 B (2,417,329 B without the E-001 GLB: QA M-5, 17,329 B over) | 2,311,766 B: 88,234 B under 2,400,000 |

`bash tools/perf.sh --prod --state shell` on the set: PERF GREEN (0 fail), `budget-module-mirrors-D.5 identical`, both
release-projection INFO lines PASS against the new rows. `bash tools/check.sh` GREEN on the set alone.

What changed:
1. Student JS rows re-derived from D-032's ceiling by D-027's method (PERF_BUDGET E.1 row "Student JavaScript"):
   2,400,000 - 765,503 B of measured non-JS files on the release path (packed controllers 337,718, profile lists 2,988,
   fonts 42,096, one heart set 341,738, logo 39,441, HTML and licence 1,522) = 1,634,497, rounded down to
   `student_js_bytes` 1,600,000 so that 34,497 B stay for E-003's heart set growing over E-002's; gzip at the release
   ratio 0.314: `student_js_gzip_bytes` 505,000. D.5 block and `src/render/budget.js` changed together.
2. Controller models packed at copy time (`quantizeGlb` in webpack.config.cjs; KHR_mesh_quantization, no decoder, the
   loader path the E-002 heart already uses). Evidence: largest position error 1.42 micrometres, normal 0.38 degree, UV
   7.6e-6; indices, PNG, material and the animated `*_value / *_min / *_max` nodes byte-identical; an offline render of
   both pairs by three r165 (1200 x 800, no AA) differs in 31 of 195,132 controller pixels, mean 0.02 of 255; in the app
   (`shot.sh xr`, scratch server) both controllers report `modelLoaded: true`, the only console warning is the
   pre-existing `Could not find menu_pressed_min in the model` (no such node in the published file either), and the
   shell's programs stay 23 -> 23 through the warm frames. Applied in dev and production, so shots and audits see what
   ships. The build FAILS on any file it cannot pack exactly (extensions present, matrix nodes, shared meshes, strided
   or sparse data, UVs outside 0..1), so a profile upgrade cannot ship a half-packed model silently.
3. Rule "ONE heart set ships" (E.1): the production copy skips `DEV_ONLY_ASSETS` (today `models/heart-u01.glb`). The
   repository deletion D-032 asks for stays with art and the owner; it changes no byte of the build now.

Not changed, and why: terser options (passes 3, ecma 2020, toplevel) were measured at -1.6 kB on the release JS: not
worth a config the next three.js upgrade can break. The full Inter faces are already outside `dist/`: `src/ui/font.js`
names only the subset faces and webpack emits only named files (their deletion from the repository is the owner's call
and saves no headset byte). `generic-trigger/profile.json` (2,840 B) is counted though the pin means the headset never
fetches it; left in (tools/ owns the count, and other devices need it).

Margins after this set (the projection holds E-002's heart set as the stand-in for E-003's):
- headset path 88,234 B: E-003 may add up to 34,497 B to the heart set (GLB + maps 376,235 B at most) while the JS stays
  under its row; or the JS may use its 53,737 B while the heart set stays at E-002's size. Both at once: 0.
- main chunk 25,818 B (gzip 10,832 B) left: Update 01 code goes into `boot-room`, never into the main chunk.
- Levers left, in order (none needed now): controller base-colour PNGs written at 512^2 at copy time (they are shrunk to
  512^2 on load already; about -100 kB and two 2048^2 decodes fewer at boot; render, with a look check); the sim audits
  (`src/sim/audits.js`, `audits-lesion.js`, 41 kB source in `boot-room`) behind `__DEV__` or in `src/dev/`
  (hemodynamics-sim-engineer, ESTIMATE -15 to -20 kB); the school logo at the size the plaque shows (lesson / art).

### C.2 Programs (QA M-3): ruling for xr-interaction-engineer

Read in three r165: `WebGLRenderer.compile` / `compileAsync` traverse the WHOLE graph (`scene.traverse`, no visibility
test) and prepare every material; `material.visible` only keeps a mesh out of the render list. `WebGLPrograms.
getParameters` puts `useFog`, `toneMapping` (from `toneMapped`), `side`, `opaque` (from `transparent`, blending,
alpha-to-coverage), map / vertex-colour presence and defines into the key; NOT `visible`, `colorWrite`, `depthWrite`,
`depthTest`, colour or opacity. The project's fog is a global ShaderChunk patch (src/render/fog.js), so it adds no
per-material key. Hence the 41: the warm-up compiled the hit planes' default MeshBasicMaterial (tone-mapped, fogged:
a key nothing else has) although no frame ever draws it, and the marks' key (fog on, tone mapping off, FrontSide) was
new too.

Rules (they hold for every never-drawn helper, not only the room):
- P-1. A never-drawn proxy (ray target, hit plane) uses ONE shared material with `visible: false` whose program key is
  that of a material RESIDENT IN THE RELEASE BUILD (same class and the same key parameters above). It then costs no
  program however many proxies exist. `colorWrite: false` / `depthWrite: false` on it are harmless belts.
- P-2. Never hide a proxy by `colorWrite: false` with `visible: true`: it is drawn (a draw call per eye per proxy and its
  vertex work) and, with depth write on, it writes depth and hides what is behind it (the heart behind its LAD
  proxy).
- P-3. Never save the program by keeping a proxy out of the warm-up (detached during `warmUp`, or not registered): a
  material that ever becomes drawable then compiles in the session (the 45-60 ms frame of E.3). The warm-up compiles
  everything in the graph by design; the key choice (P-1) is the fix.
- P-4. The key a new material joins must stay resident when Update 01 is the student build: not a key only Scene 0
  holds (the room replaces Scene 0; e.g. `src/scenes/p0-outline.js`), but one of Scene 1 or the shared cockpit.

Review of xr's working-tree change (src/core/room-marks.js as read at 21:15, not measured by me): marks on
`{ fog: true, toneMapped: false, side: DoubleSide }`, which is the key of `Artery_TracerMaterial` (src/scenes/world1.js:
MeshBasicMaterial, fog default on, tone mapping off, DoubleSide, opaque): resident in Scene 1, so P-4 holds; the hit
proxies share `HIT_MATERIAL` with the same parameters plus `visible: false`, `colorWrite: false`, `depthWrite: false`:
P-1 and P-2 hold. Expected count: 41 - 2 = 39 of 40 resident, `update01-unique-programs` 1 (`Bio_HeartModel`), which
is the plan's 39 (section 2: C1-C4 met). Confirmation is qa-verifier's run after xr's hand-back: `bash tools/perf.sh
--state R-room of=play preview=1 u01=1` must show `programs (resident, lesson total) 39 <= 40` and
`update01-unique-programs 1`. The E-002 / E-003 maps go into `Bio_HeartModel` as always-declared sampler uniforms
(`uMapOn` gate), so adopting the baked heart adds no program either; a `#define` for the maps would add one.

### C.3 For the main session

- The shared dev server on 8081 runs the OLD webpack config until it is restarted (`bash tools/dev.sh stop && bash
  tools/dev.sh start` at a quiet moment): until then the dev build still serves the published float controller models.
- Device check to queue (DEVICE_CHECKS, with DC-R-01's controller look): open the lesson on the Quest 3S, hold both
  controllers in view at 0.3-0.5 m for 10 s, turn them, press trigger, squeeze, A / B / X / Y and move the thumbsticks;
  PASS if surfaces, seams and the base-colour print look as before (no facets, no shading steps, no cracks between
  parts) and every pressed part moves. UNVERIFIED until then.
- Owner decisions: none required. Optional (owner): delete `src/ui/fonts/Inter-{Bold,Medium}.woff2` (229,188 B of
  repository, 0 B of build) and, per D-032, `src/assets/models/heart-u01.glb` with its dev references (art).
