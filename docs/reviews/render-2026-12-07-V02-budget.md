# Render budget plan for Update 02 (T-008 Wave A): transparent body, vessel tree, cell ride, bright room

Reviewer: quest-render-engineer. Written 2026-12-07 18:30-19:20 +0800 on `dev` at ad34376 (product code = 3cfbcf2).
Against `docs/agent/PERF_BUDGET.md` (C rows 4, 8, 14, 15, 18; D.3-D.6; E.1, E.3, E.4), D-016 (programs_total 40),
D-021 (U01 plan, conditions C1-C4), D-027 / D-032 / D-033 (bytes), D-036 (Update 02), and the U01 review
`docs/reviews/render-2026-12-05-U01-budget.md` with addenda B1 and C.

What this is: a PLAN. Every number for a new part is ARITHMETIC on allowances, an ESTIMATE or a HYPOTHESIS. Every number
about today is a COUNT or a byte size measured on the Mac. Nothing here is a frame time on the Quest 3S. No lesson
scene has a headset frame time yet: DC-032 (Scenes 2-5) and DC-042 (room states) are still owed.

Measured for this plan (2026-12-07 18:31-18:40 +0800, scratch worktree of ad34376, `webpack --mode production`, and the
same build again with source maps only so the minified bytes could be split per module; the scratch worktree is
`/private/tmp/claude-501/s/705057195461/scratchpad/v02wt`, nothing in the main tree changed):

| Item | Bytes (gzip) |
|---|---|
| main chunk `index.bundle.js` | 981,554 (270,069) of 1,000,000 (280,000): 18,446 (9,931) left |
| `boot-scene1` + `boot-shared` | 64,834 (36,222) + 139,826 (49,881) |
| `boot-room` + `boot-preview` (U01 release) | 183,810 (68,146) + 217,708 (74,123) |
| release student JS (U01 as the student build) | 1,587,732 (498,441) of 1,600,000 (505,000) |
| release headset path (same rule as `tools/perf.sh --prod`) | 2,350,165 of 2,400,000 |

The caller's reference numbers (6f6a5de: student JS 1,594,292, headset path 2,356,725) are 6,560 B higher than this
build. The difference is JavaScript only. The plan uses the caller's numbers as the baseline, which is the more cautious
choice: 43,275 B of headset path and 5,708 B of student JS are left. Programs: 39 of 40 resident in every U01 state
(QA recheck 2026-12-06; `.shots/perf-R-lens.json`).

## Verdict

FITS, under conditions. The body, the vessel tree and the ride can all be drawn inside the per-state ceilings, with wide
margins. Triangles, draws, textures and geometry are not the problem. Two budgets are tight:

1. **Programs: 40 of 40 with everything of Update 01 still built, 0 spare.**
   - One new program cannot be avoided: the blended glass skin, `Bio_GlassShell` (art V.4.6 names it the same way).
   - The vessel tree must be drawn by the existing `Bio_HeartModel` (condition V-C1). If it gets its own program, the
     count is 41 unless a U01 key leaves the build (section 4).
   - With the cuts of SCENES part V.8, and the u02 route building only what it uses, the planned count is 35-38.
2. **Bytes: does NOT fit without cuts.**
   - Update 02 adds an ESTIMATED 97-187 kB to the headset path (47-87 kB of JavaScript, plus a body GLB of
     50-100 kB). Today 43 kB are left.
   - Update 02 fits only if the release build stops shipping the Update 01 parts the shorter lesson no longer uses.
     Section 3 lists them with their MEASURED minified sizes.
   - The cut list SCENES V.8 already proposes (lens, build game, two hearts and gauges, S1-07 shell and stand, calm
     pauses), plus a route-filtered string table, frees about 147 kB of JavaScript. That fits by only 3 kB in the worst
     case.
   - Packing the controller base-colour PNGs at 512^2 (L-10) frees about 100 kB more and costs no feature. With it the
     margin is 103-193 kB.
   - The vessel tree must ship as a centreline table swept at load, not as a mesh inside the Blender GLB (V-D5). As a
     mesh the worst case is 17 kB over.
   - The headset limit does not need to rise.

Main risks, in order:
- **R-1: the ride's frame time is unmeasured.** The ride's own cost is tiny: one root matrix per frame, with the wall,
  cells and fog of Scene 1 reused. But no lesson scene has a headset frame time yet. Also, ATW does not hide a missed
  frame in a TRANSLATING world: the whole vessel judders. The ride therefore needs a stricter pass line than B.2, and
  the device check comes before the adult ride test (section 7).
- **R-2: the main chunk.** `src/lesson/strings.js` (80,402 B minified) is in the main chunk, and the main chunk has
  18 kB left. Update 02 lines added beside the Update 01 lines would overflow it. The release must either filter the
  string table by route or move the lesson strings into a boot chunk (section 3).
- **R-3: the skin's blended layer.** At 2 m the skin covers about 3-4 % of the view, which is negligible. Art's chest
  zoom (L1-a) puts it over about a third of the view. That is allowed as a bounded exception (at most 40 % of the eye
  buffer, only in cell-free states, timed by DC-V02-R1). The skin is never drawn in a ride or a calm state, and no zoom
  brings it nearer than 1.8 m (rule V-R3, section 1.5).

## 1. The transparent body

### 1.1 Forms compared

| Form | What it is | Program | Sorting / overdraw | Look | Verdict |
|---|---|---|---|---|---|
| A. Blended glass skin (DEFAULT) | One mesh, `transparent`, NormalBlending, `depthWrite` false, FrontSide only. Fresnel alpha: nearly clear facing the eye, denser and tinted at the silhouette. Drawn after the opaque pass. The vessels and heart inside are opaque and drawn first, so they show through | NEW `Bio_GlassShell` (+1). Hand-written, with the fog chunks and `uFogAmount` 1, so the world fade and the calm glass reach it (part C row 15: at `uFade` 1 a blended fade-colour layer over a fade-colour background is the fade colour) | 1 blended draw per eye; fill about 3-4 % of the eye buffer (1.3). Only one blended world mesh is in view, so there is no object-order problem. Overlaps of front faces inside the mesh blend in index order; with a pose whose arms stand clear of the trunk (about 15-20 degrees out), only small overlaps remain (nose, ears, fingers), with a slightly darker tint there | Reads as glass in a bright room. The edge is a smooth gradient with no aliasing, because MSAA covers the silhouette and the alpha is smooth | Recommended |
| A'. Same, on the `Bio_LDL_Halo` key | The skin as an `InstancedMesh` with count 1, drawn with the LDL bead/halo source plus a uniform-gated glass branch. Blending is GL state and not in the program key (r165 `WebGLPrograms.js` 250: `opaque` = not transparent AND NormalBlending AND not A2C) | 0. Valid only while `Bio_LDL_Halo` stays in the Update 02 build. The skin must carry the instanced attributes (`aBioVar`) and must not run the flow motion hook | as A | as A, but ldl.js gets a second job | Fallback if the count is 41 |
| B. Opaque rim | The skin drawn by `Bio_HeartModel` (opaque) with a uniform-gated rim mode: fresnel above a threshold is kept as a rim colour, the inside is `discard`ed (dithered like `uDissolve`) | 0 | none (opaque, writes depth) | A hard or stippled band around the silhouette that reads as an outline, not as glass. A `discard` edge is not antialiased by MSAA (no A2C on that key), so the inner rim edge crawls with head motion | Fallback only if programs run out and A' is gone |
| C. Alpha-to-coverage skin | Order-independent, opaque pass | +1 (A2C is in the key) | none | 4x MSAA gives 5 coverage levels: a large smooth gradient becomes a visible screen-door pattern at 2 m | Rejected |
| D. Depth pre-pass and blended skin | Only the nearest skin layer blends | +0 for the pre-pass (P-1 rule of addendum C.2) and +1 for the skin | +1 draw per eye, and the body's vertex work twice | Removes the overlap tint of form A | Only if art sees the overlap tint on the sheet |

### 1.2 Programs the body can share (every one is resident today)

- Heart inside the body: `Bio_HeartModel`. The E-003 GLB is drawn at 1/3 of its model scale through the object matrix
  (life size). It uses the same geometry, the same program and the shared beat phase (`HEART_PHASE`). The maps mip
  down: about 52 px for a 12 cm heart at 2 m. Cost: 0 programs, +1 draw, 0 bytes.
- Vessel tree: `Bio_HeartModel` through a new band code (condition V-C1, 1.4).
- Floor plinth, stand and pod frame: plain std key or `Room_MatteA` (std + map). The far-wall logo goes into the room
  atlas, as it is today (`src/bio/room.js` Atlas B region). The logo badge on the pod frame is a UI plate on a
  resident unfogged `MeshBasicMaterial` key, which a `update02-unique-programs` check confirms. Its texture is the logo
  drawn once into 256^2 (0.33 MiB), or the atlas region by UVs.
- The skin is the one part no resident key can draw (A' aside). Every opaque key fails on `opaque`. The only blended
  world key is `Bio_LDL_Halo`. The blended UI keys have fog off, so the world fade would not reach the skin, and they
  have no fresnel.

### 1.3 Overdraw at 2 m (ARITHMETIC)

- A standing body 1.65-1.75 m tall has a frontal area of about 0.5-0.55 m^2 (about 0.3 of the body surface).
- At 2 m from an eye 1.1-1.35 m high, it subtends about 0.12-0.135 sr: 46 degrees vertically and 14-16 degrees across
  the shoulders.
- Eye-buffer density at the centre, from the measured `views.fov`: 869 x 764 px per unit tangent = about 664 k px per sr,
  times about 1.2 off-axis.
- So the body covers about 95-110 k px per eye = 3.2-3.7 % of 2.96 M. One blended FrontSide layer over that area costs
  3-4 % of one full-view blended pass. Double-sided glass would cost 7 %.
- The fill is not a cost item. The vessels and heart inside are opaque, cover under 1 % of the view, and are
  front-to-back sorted.

### 1.4 Triangles and the vessel tree

| Part | Triangles per eye (allowance) | Draws per eye | Source and bytes |
|---|---|---|---|
| Skin | 8 k (6-10 k). A transparent skin is judged by its silhouette: at 2 m the body is about 640 px tall, and 8 k gives a torso about 100 segments round | 1 | GLB from a Blender script (D-028 route) or a CC0 base mesh with a licence row. Quantised as the heart (positions int16, no stored normals, no UVs): about 4.2 k vertices x 8 B + 24 k indices x 2 B = 82 kB at 8 k triangles, 62 kB at 6 k (ESTIMATE). Procedural in JS instead: 10-20 kB of code, with a weaker look (art's choice) |
| Vessel tree, arteries and veins | 25 k (15-30 k): about 30 m of centreline (both sides, arteries and veins), rings every 3 cm, 8 sides (12 on the aorta and venae cavae, 6 on the finest) | 1 (one mesh, band code for artery or vein) | PROCEDURAL from a packed centreline table: about 900 spline points x 7 B, base64 in JS about 8-12 kB, plus 3-5 kB of sweep code (ESTIMATE). A GLB of the swept tree would be about 350 kB: rejected |
| Heart, life size | 20 k (the E-003 geometry, shared) | 1 | 0 bytes (already on the path) |
| Exaggeration label and caption | 1 k | 1 | - |

Instanced tubes versus one mesh: one swept mesh is chosen. Instanced cylinder segments would need a per-instance taper
(non-uniform scale) and an arc-length attribute, would show kinks or gaps at every joint seen at 0.5-2 m, and would
still be about 20 k triangles. A single swept mesh joins cleanly, costs 1 draw, and its data is the same centreline
table.

Condition V-C1 (programs): the tree is drawn by `Bio_HeartModel` with a material instance of its own, under these
rules:
- New band codes for artery tree and vein tree.
- Region weights (`color`) are 0, and the vertex deformation is gated off for those bands. The heart's analytic beat
  is written in heart-frame coordinates and must not move the tree.
- `aBand.z` carries the arc length s for tree bands; `aBand.w` carries the radius share.
- `uMapOn` is 0.
- Everything is uniform-gated or per-vertex. No define, no `transparent`, no `vertexColors` change (the heart already
  has `color` as a vec4 attribute).

If art needs its own tree shader, that is +1 (41). It is paid for with the Wire / Stent merge (reserve lever of the
U01 review, -1), or by a Scene 4 cut (section 4).

### 1.5 The glowing flow (shader only; 0 CPU per frame beyond the shared phase)

- Arteries: glow = band(s - c x tau), where tau is the beat clock. One travelling pulse per beat runs outward from the
  aortic root (s = 0). Its brightness follows the ventricular phase of the shared `HEART_PHASE` object, which is
  already written once per frame from the audio beat clock (U01 section 5). So the body, the heart, the monitor and the
  sound agree.
- Veins: a slow steady drift toward the heart (s measured from the periphery), with no pulse. Whether veins pulse, and
  every speed drawn, is bio's ruling and needs an exaggeration label (wave speed versus blood speed).
- Glow without post-processing (part C row 18): an emissive band added in the opaque vessel shader. No halo shell (that
  would be another blended layer and another program), no bloom, no render target. Seen through the skin, the glow is
  dimmed by (1 - alpha) at the rim, which reads as depth.
- Per frame: 0 buffer writes, 0 uploads, 0 matrices. The phase object is shared, so Calm view (phase frozen) stops the
  beat and the flow together.

Rule V-R3: the skin's blended layer is bounded by its SHARE of the eye buffer, measured in an `xr=1` capture:
- at most 10 % at L0 (the whole body at 2 m: 3-4 % planned);
- at most 40 % at art's L1-a "chest" zoom (art V.3: the body drawn 3x round the heart, the shell about a third of the
  view). This is allowed because that state has no cells, a cheap studio cove and one heart: one simple blended layer
  over about 1 M fragments per eye is an ESTIMATED 0.3-0.6 ms of GPU (HYPOTHESIS; DC-V02-R1 times it);
- never drawn in a ride, a calm state or the cutaway level: hidden by visibility at the covered frame, never by a
  material swap.

The chest shell spans more than 60 degrees vertically, so `transparentFullView` (no blended object wider than 60
degrees outside the full fade) gets ONE named exception, `Body_Skin`, which the share test bounds instead (section 6
item 3). No zoom may bring the shell nearer than art's 1.8 m. A chest seen from 0.5 m would put the layer over most of
the view.

## 2. The ride ("ride as a red blood cell")

### 2.1 Moving camera versus moving world: the vessel moves past a fixed pod

xr's UI_RULES J.16 ruling 2 (written in parallel) decides the form: `Ride_Root` slides past the still pod along
seat-forward. That is option B below, with a FINITE pre-built stretch. Render accepts it under conditions V-C2.
Option C stays the fallback for a ride longer than the built stretch.

| Option | How | Per frame | Cost and risk |
|---|---|---|---|
| A. Camera rig moves (offset reference space, or a dolly parent with the cockpit attached) | the XR pose is offset each frame | `getOffsetReferenceSpace` allocates an `XRRigidTransform` and a space per frame (against E.6), or every cockpit, UI, ray and hit plane is reparented under a moving dolly | the input and hit-test frames change (xr's code everywhere). Rejected (xr J.16 too) |
| B. `Ride_Root` translated over a finite stretch (DEFAULT, xr J.16 ruling 2) | the wall stretch, the cell populations and the set pieces are children of `Ride_Root`; `Ride_Root.position` = -travel along seat-forward | 1 matrix and `updateMatrixWorld` of its subtree (a few dozen objects; ESTIMATE 0.02 ms) | at v <= 1.0 m/s and 12-20 s (J.16 ruling 4), travel is at most 20 m, so coordinates stay under about 50 m (no precision issue); no wrap, so no texture or relief jump |
| C. Pod fixed, everything streams in the shader (fallback) | wall: a scroll uniform; cells: flow mode 3; set pieces by object matrix | 1 uniform, at most 3 matrices | needed only for a ride longer than the built stretch; section 2.2 lists its wall rules |

Condition V-C2 (option B):
- The stretch is built so that no geometry end, ring edge or LOD seam comes nearer than the haze limit (20 m) during
  the ride. Length = travel + 20 m ahead + margin, about 45 m.
- The detailed near band (baked relief, 10 cm grid) runs along the whole ridden lane, not only an 8 x 8 m patch. It
  must be in place at every dock spot. ALLOWANCE: a 30 x 6 m band at 10 cm is about 36 k triangles, about +23 k per eye
  over Scene 1's near patch. That fits the ride rows at P50 (section 5).
- `Ride_Root` is the only moving transform. Its subtree is built once at boot. Nothing is added to or removed from it
  during a ride.

Travel is computed, not accumulated: travel = v x (t - t0), with t the XR frame time that three passes to the animation
loop, and an ease-in and ease-out at the ends (xr's acceleration limits). If travel were accumulated from a clamped dt,
speed jitter would show as micro-stutter even at full frame rate.

### 2.2 The wall (owner cell-lookdev-artist, `src/bio/wall.js`; render rules)

- Option B (default): the wall stretch moves with `Ride_Root`. Its texture coordinates come from object position, so
  pattern, grain and baked relief move together and stay continuous. No new uniform or shader path. The paving and
  grain repeats (`uPaveRepeat`, `uGrainRepeat`) are uniforms, so the ride's scale (2.6) costs no program.
- Never move the mesh modulo a repeat (a "treadmill"). The grain's repeat (2.93 m, chosen as no divisor of the paving's
  4 m) would jump at every wrap, and the edges of the near band, the rings and the skirts would slide and then jump back.
- Option C only (a ride longer than the stretch):
  - keep the wall static and add `uScroll` (vec2: paving offset = travel mod paving repeat, grain offset = travel mod
    grain repeat);
  - the relief comes from the paving's height channel through `textureLod` in the vertex shader, uniform-gated (the
    baked path stays for Scenes 1-3);
  - cost: about 6.5 k vertices x 2 eyes, one fetch each, plus Adreno's binning pass: negligible (INFERENCE);
    0 programs.
- Fill: identical to Scene 1. Part C row 14 already covers every pixel there with the wall and its closing shell, and a
  tile-based GPU redraws every pixel every frame whether the content moves or not. Motion adds no fragments.
- Geometry of the ride:
  - Near-wall lane: the wall is a plain under and beside the pod, and the ride streams one surface. This is the
    J.16 form.
  - A capillary-tight tube would be a full-surround moving wall, with the same fill but the strongest vection. J.16
    ruling 6 forbids it.
  - If DC-V02-R2 sees a crawling periphery, the rides use foveation 0.

### 2.3 Cells and neighbours

- Option B: the cell populations are children of `Ride_Root`. Their own flow in the vessel frame minus the root's
  motion gives exactly the relative motion the student should see: cells on the pod's lane nearly still, cells nearer
  the wall drifting back, cells nearer the centre drifting ahead. No new flow mode and no buffer writes.
- What sim must update per frame: the live head (`flowHead`) and the UI keep-out cone (`flowUi`, `flowUi2`) are
  expressed in the population's own frame. While that frame moves, they are re-expressed each frame from the root's
  matrix (a few uniforms, no allocation).
- Option C needs flow mode 3 in the shared chunk instead (`flowModel.x`, the U01 C3 pattern): each instance's travel is
  reduced by the pod's travel. One uniform, a uniform-gated branch, 0 programs.
- Neighbours within 0.75-1.0 m dissolve by A2C (UI-07), as today. The pod's own cell shape must have its near fade
  inert (`uNearFade`) if it uses a cell key.
- No CPU-moved instances during a ride (`cpu_instances` 0). Any CPU route uploads a buffer every frame while the whole
  view moves (rule V-R5).

### 2.4 The pod

- The cockpit hull reshaped as a red cell's rim (xr J.16 ruling 1; art V.4.2). It replaces the capsule, so there is no
  net draw. Triangles stay inside the common block (cockpit 12 k plus the reserve).
- Art estimates the pod covers about 43 % of the view, opaque. That saves the wall fragments behind it through early
  depth.
- Key: rest frame, `uFogAmount` 0, on the cockpit's stock key. The membrane gradient must come from a REGION OF A
  RESIDENT ATLAS (a map on a key that already has a map), NOT from vertex colours. `vertexColors` is in the program key,
  and the only resident material with it is `Bio_HeartModel`, so vertex colours on the stock key would cost +1.
- Never a blended membrane over the view: that would be a second full-view blended layer (part C note 5), with a
  standing fill cost of about one full-view pass, about 5.9 M fragments per frame.

### 2.5 Scale of the rides (SCENES V.5 option (b), the one J.16 assumes: about 300,000x)

Render cost is the same at both scales. The risks are look risks:
- Wall texture: at 300,000x a lining cell is about 10-15 m long. Drawn by the current 1024^2 paving at a longer
  `uPaveRepeat`, the near wall would be MAGNIFIED: about 7 eye pixels per texel at 2 m, so soft.
  - The remedy costs no program and no texture: a finer grain layer at a shorter `uGrainRepeat` (uniforms) carries the
    near detail.
  - A 2048^2 paving (21.3 MiB with mips) is refused by E.4's largest-texture rule and the margin.
- Neighbours as large as the pod (about 2.4 m) seen from 3 m span about 40 degrees. The 288-triangle near red cell
  would show facets on its rim there. The ride's near tier needs a finer LOD of the same parametric geometry
  (`src/bio/rbc-geometry.js`): about 1.5-2 k triangles, on the same program (geometry is not in the key).
  - At most about 40 such neighbours inside 10 m: about 80 k triangles per eye at most, inside the ride rows at P50.
  - The fill of large cells, not their vertices, is what DC-V02-R1 must show (art V.4.6).
- Option (a), the built 20,000x artery with a pod 13 times a red cell, reuses Scene 1 as it is.

### 2.6 Frame-time risk of the moving wall

- CPU: the ride adds about 0.02 ms (one root matrix and its subtree, a few flow uniforms re-expressed, no allocation).
- GPU: the same vertex and fragment load as the Scene 1, 2 or 3 world it streams, with the same population tier.
  Those loads are counted on the Mac (S1-work 518 k triangles per frame at P100) and held as a stand-in on the headset
  (DC-020, up to 1.35 M), but they are NOT measured with the real shaders (DC-032 and DC-042 owed).
- What changes with motion:
  1. A missed frame is seen as a judder of the whole world. Quest Browser reprojects head rotation only, not the
     content's own translation.
  2. The fixed-foveation blocks and the paving's moire crawl in a moving periphery.
  3. An upload, panel redraw, governor step or garbage-collection pause inside a ride is a visible stutter of
     everything.
- Rules for the ride windows:
  - V-R5: GPU route only; no texture or buffer upload, no canvas redraw (captions are drawn before the ride starts);
    no governor step inside a ride (tier changes only at the covered frame before it); no material swap; no
    allocation.
  - V-R6: the ride's pass line is stricter than B.2: missed / frames < 0.005, no frame above two periods,
    p99 <= period.
  - V-R7: the ride runs at P50 population until the ride device check holds at P100. This also fits D-036's "slow,
    sparse".

## 3. Bytes: what the shorter lesson no longer ships

### 3.1 Update 02 additions (ESTIMATE)

| Part | JavaScript | Other files |
|---|---|---|
| Body: GLB loader reuse, glass material, placement | 5-8 kB | GLB 50-100 kB (0 if procedural, then +10-20 kB JS) |
| Vessel tree: packed centreline table, sweep, band hookup in `Bio_HeartModel` | 12-20 kB | - (if the tree comes inside the Blender GLB as a mesh instead, art V.2.7: about +110-140 kB of GLB and about -10 kB of JS; see V-D5) |
| Ride: `Ride_Root` travel and ease, flow-frame uniforms, near-band wall stretch, finer near red-cell LOD (parametric, about 0 bytes) | 6-12 kB | - |
| Pod rim and logo badge | 3-6 kB | - |
| V room layout (minimal room, plinth) | 4-8 kB | - |
| V steps, routes, flow | 10-20 kB | - |
| New Mongolian lines (if the U01 lines stay in the table) | 8-15 kB | - |
| Total | 47-87 kB | 50-100 kB |

### 3.2 Update 01 parts the shorter lesson may drop (MEASURED minified bytes at ad34376, from the source map)

Which of these go is the lesson-designer's V flow and the owner's GATE V1. Render only prices them. Nothing is dropped
from the repository: they leave the RELEASE student build through the route's imports (`boot-v02` imports only what
the V route uses).

| # | Part | Modules (minified B) | Bytes freed | Programs and textures freed |
|---|---|---|---|---|
| L-1 | Build-the-model game (S5-05) | `bio/build-kit-art` 10,542, `core/build-kit` 6,531 | 17,073 | 0 programs |
| L-2 | Magnifier lens | `sim/lens` 10,055, `bio/lens-patches` 9,657, `bio/lens` 7,986, `core/magnifier` 6,154 | 33,852 | 0 programs; `Lens_PatchAtlas` 2.67 MiB |
| L-3 | Two-heart comparison controls (if the body heart replaces the comparison) | `core/heart-controls` 7,246, `core/heart-fit` 5,796, `core/heart-gauges` 3,835, `core/room-legend` 3,497 | 20,374 | `Heart_GaugeDigitsMaterial` -1 if the gauges go; gauge faces 0.66 MiB |
| L-4 | Figure pages of Scenes 2-5 ("see it, not read it") | `ui/story-pictures` 21,120, `ui/story-pages` 13,020, `ui/story-pages-45` 4,424 | 38,564 | page canvases (lesson-designer's pool) |
| L-5 | Old Scene 0 world (still in the MAIN chunk) | `scenes/scene0` 11,297, `scenes/world0` 8,562, `scenes/p0-outline` 1,420 | up to 21,279 (check what the U01 room still uses) | the mark-3 smear 4 MiB |
| L-6 | S1-07 density shell | packed shell table 28,495, `bio/shell` 8,212 | 36,707 | `Bio_ShellBackdrop` and, if nothing else uses them, the three `*_scan` keys (but see 2.4 and section 4) |
| L-7 | Age dial on the cutaway | `core/time-dials` 5,109, `sim/age-u01` 2,200 | 7,309 | 0 |
| L-8 | Scene 4 in the room (catheter, balloon, stent, angio) | `core/catheter` 11,766, `scenes/scene4` 10,230, `scenes/world4` 8,432, `bio/cutaway-tools` 4,385 (+ `bio/treatment` 23,656 if nothing else imports it) | 34,813-58,469 | `Bio_Tool_Wire`, `Bio_Tool_Stent`, `Bio_AngioPicture` -3; `Tex_AngioPicture` 5.33 MiB. Not advised if a ride "through the opened stent" stays |
| L-9 | String table filtered by route (`tools/strings-from-script.mjs` exports only the rows the release route uses) | `lesson/strings` 80,402 today (MAIN chunk) | 35-55 kB (ESTIMATE) | 0 |
| L-10 | Controller base-colour PNGs written at 512^2 at copy time (E.1 lever 1; they are already shrunk to 512^2 on load) | not JS: 74,379 + 70,314 B of PNG inside the two GLBs | about 100 kB (ESTIMATE) | 0; two 2048^2 decodes fewer at boot; look check DC-050 |

Kept by every plan: the E-003 heart set (341 kB; it is the body's heart), the cutaway program `Bio_TreatmentModel`
(it is in `boot-shared` and serves the coronary view if kept), and Scene 1's wall and flow (the ride).

What SCENES part V.8 (lesson-designer, written in parallel, read 19:2x in the working tree) already cuts on route V:
- whole modules: L-1 (build game), L-2 (lens), L-3 (two hearts, gauges, legend), L-6 (S1-07 shell) with the
  «Бодит цус» stand (`core/true-blood-stand` 2,744), and the calm pauses (`scenes/calm-pause` 1,214). Together that is
  111,964 B MEASURED;
- parts of modules (bytes not split here, ESTIMATE about 10-25 kB more): the Scene 1 scan tasks, the S2-04 game,
  S3-03 / S3-04, Scene 4's angiogram, wire and hearts-after, S5-03, and the recaps.
- It KEEPS the cutaway, the balloon and the stent (V6), so L-8 is mostly not available.
- With L-9 (min 35 kB), V.8 frees about 147 kB of JavaScript without counting the partial cuts.

### 3.3 Projection (ARITHMETIC; baseline 2,356,725 / 1,594,292)

| Case | Headset path | Student JS |
|---|---|---|
| Update 02 added, nothing dropped (worst / best) | 2,543,725 / 2,453,725: OVER by 144 / 54 kB | 1,681,292 / 1,641,292: OVER |
| + L-1, L-2, L-4, L-9 (min): -125 kB JS | 2,418,725 / 2,328,725: worst still 19 kB over | 1,556,292 / 1,516,292: under |
| + L-10 (non-JS -100 kB) | 2,318,725 / 2,228,725: 81-171 kB under | unchanged |
| Instead of L-10: + L-6 and L-7 (-44 kB JS) | 2,374,725 / 2,284,725: under by 25-115 kB | 1,512,292 / 1,472,292 |
| SCENES V.8 as written (-147 kB JS), tree as a table, no L-10 | 2,396,725 / 2,306,725: worst under by only 3 kB | 1,534,292 / 1,494,292 |
| SCENES V.8 + L-10 (the recommended release) | 2,296,725 / 2,206,725: under by 103-193 kB | as above |
| SCENES V.8 + L-10, tree inside the Blender GLB (+130 kB non-JS, -10 kB JS) | 2,416,725 worst: OVER by 17 kB; best 2,326,725 | 1,524,292 / 1,484,292 |

- Every case that fits leaves `headset_path_bytes` at 2,400,000.
- If the body ships as a GLB and L-10 is not taken, the non-JS files grow, and `student_js_bytes` must be re-derived
  at release by D-027's method: 2,400,000 minus the measured non-JS. That is about 1,530,000-1,550,000 B instead of
  1,600,000.
- The main chunk must not grow. Update 02 code goes into `boot-v02`. L-9, or moving the string table into a boot chunk
  (strings are needed only after the boot chunks are awaited, apart from the launch panel's few lines), is required
  before any V02 line is added to `strings.js` (risk R-2).

## 4. Programs (programs_total 40)

Resident today: 39 (QA recheck 2026-12-06).

| Change | Programs | Condition |
|---|---|---|
| `Bio_GlassShell` (skin, blended) | +1 UNAVOIDABLE (0 only with form A' or B) | - |
| Vessel tree on `Bio_HeartModel` | 0 | V-C1 (1.4); +1 if it gets its own shader |
| Body heart, life size | 0 | same geometry and program; the phase is shared |
| Ride wall (option B: the stretch moves with `Ride_Root`) | 0 | `Bio_Wall` as built; repeats are uniforms. Option C only: `uScroll` and the vertex relief uniform-gated, never a define |
| Ride cells | 0 | children of `Ride_Root`; finer near LOD on the same program. Option C only: flow mode 3 (`flowModel.x`), never a define |
| Pod (the cockpit reshaped) | 0 | the cockpit's stock key with a map region; never `vertexColors` (2.4) |
| Bright minimal room, far-wall logo | 0 | the room stays one atlas mesh on the std + map key and the plain std key; no aoMap, lightMap or normalMap (each is a key) |
| Logo badge on the pod frame | 0 | a resident unfogged UI key (P-4 of addendum C.2: a key that stays in the V02 build) |
| Approaching plaque and clot in rides | 0 | the Scene 2 and 3 keys, moved by an object matrix |

- Count with everything of Update 01 still built: 39 + 1 = **40 of 40, 0 spare**.
- Each U01 cut frees keys: L-3 -1 (gauge digits), L-8 -3, L-6 up to -1 (backdrop; the `*_scan` keys stay if the pod
  or the lens uses them).
- With SCENES V.8 as written, and the u02 route building only what it uses:
  - `Heart_GaugeDigitsMaterial` (gauges cut) and `Bio_AngioPicture` (S4-01 cut) leave;
  - `Artery_ScanRingMaterial` and the S1-06 bar and mark keys probably leave with the scan tasks.
  - Planned resident count: 35-38 of 40 (ESTIMATE; Wave C counts it).
- During Wave B, the `?preview=1&u02=1` route must build only the parts it uses (a `boot-v02` chunk plus the
  `boot-room` modules it keeps). If it also built the whole U01 room, the preview would sit at 40 with no room for a
  mistake.
- Rule: a material that differs from an existing one only by `transparent`, `side`, a map, `vertexColors`, a define,
  `instanceColor` or fog presence is a NEW program (addendum C.2). Wave B must use uniforms, attributes and visibility.

## 5. Per-state budget (PLANNED; k triangles per eye; F + k x V as D.2)

Building blocks per eye:

| Block | k triangles per eye |
|---|---|
| common (cockpit or pod, controllers, UI, reserve) | 40.0 |
| bright minimal room (one atlas mesh) | 15.0 |
| skin | 10.0 |
| vessel tree | 25.0 |
| heart, life size or 3x (one) | 20.0 |
| second heart (comparison, if kept) | 20.0 |
| labels and caption | 1.0 |
| cutaway walls; its cells V at k = 1; balloon and stent on it | 20.0; 10.6; 9.0 |
| ride wall: Scene 1 rings 24.8 + the near band along the lane (V-C2) 23.0 | 47.8 |
| ride cells V at k = 1: Scene 1's 226.2 (Scenes 2-3: 138.3) + the finer near LOD 8.0 | 234.2 (146.3) |
| deposit shoulder (ride 2) / stent struts in the wall (ride 3) | 15.0 / 5.0 |

| State (planned id) | Triangles P50 / P100, per frame | Draws per frame | Programs in use | Textures in use, MiB | Geometry in use, MiB | CPU-moved instances |
|---|---|---|---|---|---|---|
| V-body (L0: room, glass body, tree flowing, heart beating) | 230,000 / 230,000 (F 111 k per eye) | 78 (37 per eye + 2) | 22 (planned use 12) | 32 (planned use about 26) | 6 | 0 |
| V-body-calm (beat and flow frozen) | 230,000 / 230,000 | 78 | 22 | 32 | 6 | 0 |
| V-chest (art L1-a: the body at 3x round the heart; skin share at most 40 %, V-R3) | 230,000 / 230,000 | 78 | 22 | 32 | 6 | 0 |
| V-hearts (art L1-b, only if two hearts stay) | 200,000 / 200,000 (F 96 k) | 76 | 22 | 32 | 6 | 0 |
| V-artery (L2: cutaway at 40x with its cells, no lens) | 165,000 / 175,000 (F 75 k, V 10.6 k) | 80 | 22 | 32 | 6 | 0 |
| V-artery-stent (balloon and stent on the cutaway, V6-01 / V6-02) | 185,000 / 195,000 | 86 | 22 | 32 | 6 | 0 |
| V-ride-1 (healthy artery, ride 1) | 410,000 / 600,000 (F 87.8 k, V 234.2 k; P100 = the tier ceiling) | 96 | 22 | 24 | 6 | 0 |
| V-ride-2 (upstream of the deposit, stops before the narrowing) | 360,000 / 500,000 (F 102.8 k, V 146.3 k) | 104 | 28 | 28 | 6 | 0 |
| V-ride-3 (reopened artery, struts in the wall) | 420,000 / 600,000 (F 92.8 k, V 234.2 k) | 98 | 24 | 28 | 6 | 0 |
| V-ride-calm (travel and flow stopped, cells hidden as in S1-calm) | 190,000 / 190,000 | 72 | 22 | 24 | 6 | 0 |

- Draws per eye for V-body: common 30 + room 2 + skin 1 + tree 1 + heart 1 + label 1 + badge 1 = 37.
- The pod sits in the common block. `cpu_instances` is 0 in every ride, where the scenes they reuse allow 50-300 (V-R5).
- V-R7: rides at P50 until DC-V02-R1 holds at P100. At P100, ride 1 and ride 3 reach the P100 tier ceiling (600 k) only
  with Scene 1's full population. At about 300,000x (2.5) sim's near-wall lane will hold far fewer, larger cells, so
  these are ceilings, not targets.
- Resident after Update 02 (planned):
  - programs 40 of 40, minus whatever the cuts free;
  - textures about 77 MiB of 96 (76.66 today + badge 0.33; -2.67 with L-2, -5.33 with L-8, -4 with L-5);
  - geometry about 8.5 MiB of 16 (7.03 today + skin 0.3 + tree about 1.2).
- These rows are NOT in the D.5 machine block. A row without its `src/render/budget.js` mirror FAILs
  `budget-module-mirrors-D.5`. Wave B adds rows and mirror together, as B1 did; PERF_BUDGET D.7 holds them as planned.

## 6. What Wave C must add (qa-verifier with me)

perf.sh:
1. Presets `V-body`, `V-body-calm`, `V-chest`, `V-hearts` (if kept), `V-artery`, `V-artery-stent`, `V-ride-1`,
   `V-ride-2`, `V-ride-3` and `V-ride-calm`, each a stable window (a ride preset either holds a mid-ride travel or
   loops one ride). Also a transition preset `V-body-to-ride-to-body`: PASS when the program, texture and geometry
   counts stay constant through both fades and nothing is compiled or uploaded.
2. `programs (resident, lesson total)` <= 40 on the u02 route. NEW `update02-unique-programs`: the programs used only
   by `Body_*`, `Vessel_*`, `Pod_*`, `Ride_*` or `Logo_*` objects must be a subset of {`Bio_GlassShell`}.
3. NEW `body-glass`:
   - exactly one blended world mesh (`Body_Skin`): `transparent`, `depthWrite` false, FrontSide, `uFogAmount` 1;
   - drawn after the tree and the heart;
   - its share of the eye buffer in an `xr=1` capture: <= 10 % in V-body, <= 40 % in V-chest;
   - hidden in V-artery, every ride and every calm state (rule V-R3);
   - `transparentFullView` empty in every V state, the rides included (no pod membrane), with `Body_Skin` the only
     named exception, bounded by the share test above.
4. NEW `vessel-flow-gpu`: in V-body, 0 buffer-attribute version changes and 0 texture uploads in the window. The only
   per-frame writes to the body, tree and heart materials are the shared phase object. The tree material has
   `Bio_HeartModel`'s program (V-C1).
5. NEW `ride-bounded` (V-R5), in every ride window:
   - 0 texture or buffer uploads (stricter than the steady-state rule: not even an allowed event);
   - 0 governor steps, 0 material swaps, 0 meshes added;
   - `cpu_instances` 0;
   - `Ride_Root` is the only transform that changes, along seat-forward only, monotonic within a ride, and inside
     the built stretch (V-C2: no geometry end or LOD edge nearer than 20 m in any frame). Option C instead: `uScroll`
     components inside [0, paving repeat) and [0, grain repeat);
   - the pod's and the cockpit's `matrixWorld` constant;
   - heap growth within E.6.
6. NEW `ride-calm`: in V-ride-calm the `Ride_Root` position and `flowG` are constant over 1 s, and two captures 1 s
   apart are identical.
6a. NEW `pod-key`: no material on `Cockpit_*` / `Pod_*` has `vertexColors` (2.4).
7. `heart-shared` extended: the body heart uses the same geometry, program and phase object as the exhibit heart.
8. `no-clipping`, `stencil` false, `renderTargetsInWindow` 0, `fullscreen_passes` 0 in every V state (existing lines).
9. `--prod`:
   - the release projection with the V route as the student build (`boot-v02` + what it imports) against
     `headset_path_bytes` 2,400,000 and the student-JS rows (re-derived if a body GLB ships without L-10);
   - the main chunk <= 1,000,000 / 280,000 gzip;
   - NEW `u01-only-modules-off-v02-path`: the modules of every L-item the V flow drops are in no chunk on the V route;
   - an E.1 row for the body GLB;
   - the GLB uses KHR_mesh_quantization only (no Draco, meshopt or any decoder; FAIL on other extensions, as
     `quantizeGlb` does);
   - `shared-module-once` (existing).

audit.sh:
- Names present: `Body_*`, `Vessel_*`, `Pod_*`, `Ride_*`, `Logo_*`.
- The heart sits inside the skin's bounds at its anatomical place.
- The badge is fixed to the pod frame: its `matrixWorld` is constant while the emulated head moves (not head-locked).
- The ride's measured speed, v / d and acceleration (from `Ride_Root` over the window) are inside xr's J.16 limits
  (v / d <= 0.25 per s, v <= 1.0 m/s, 12-20 s, eased), with no pod rotation (no turn, no roll).
- Calm view stops the ride in one frame.
- The exaggeration label is visible whenever the glowing flow or the enlarged pod is drawn (bio's list).
- Every ride is deterministic by seek (same frame twice).

## 7. Device checks to queue (main session: DEVICE_CHECKS.md); all UNVERIFIED until the owner runs them

- **DC-V02-R1 (frame time, body and rides), before the adult ride test.**
  - Quest 3S, the dev build with Update 02.
  - Open `https://<LAN address>:8081/?preview=1&u02=1&fps=1` (`bash tools/dev.sh status` prints the address). Press
    Enter VR.
  - Seated, look at the body for 60 s, then press Calm view for 10 s. Then 30 s at the chest zoom (V-chest: it times
    the skin's blended third of the view).
  - Run every ride once at P50. With the `tier=p100` dev parameter (if Wave B offers it), run every ride again.
  - Exit. On the Mac run `bash tools/device-report.sh --kind fps --device`.
  - Pass: the body window holds 90 Hz by B.2. Every ride window meets V-R6 (missed / frames < 0.005, no frame above
    2 periods, p99 <= 11.11 ms). `render.programs` is constant and equal to N_boot.
- **DC-V02-R2 (foveation in the ride).**
  - The same build, the first ride, twice: as built (0.5), then with `fov=0` (dev parameter; Wave B adds it if missing).
  - Look straight ahead, then 30-40 degrees to the side, while moving.
  - Pass: no blocky or crawling band in the periphery at 0.5. If one is seen, the rides use 0 and DC-V02-R1 is re-run
    at 0.
- **DC-V02-R3 (boot and the fades).**
  - The `boot` block of the same run: time to the enabled VR button with the body GLB and the tree sweep (E.2 target
    5.0 s).
  - Body -> ride -> body: no frame interval above two periods within 2 s of either fade.
- The look of the glass and the comfort of the ride belong to art, xr and the adult ride test (D-036). They are not
  render pass lines.

## 8. Decisions

For the owner: none required now. The owner's GATE V1 choice of the V flow decides which L-items leave the build. If
the chosen flow keeps so much of Update 01 that section 3.3 does not fit, the owner chooses between more cuts and a
limit raise. I advise against the raise: +0.1 MB is about 0.8 s per headset on 1 Mbit/s, and about 24 s for 30
headsets sharing 1 Mbit/s.

For the main session (under D-008):
- V-D1: skin form A (`Bio_GlassShell`, +1 program) as the default; A' and B as fallbacks only if the count would pass
  40.
- V-D2: these Wave B conditions, given to their owners:
  - cell-lookdev-artist (`heart-model.js`, `wall.js`, the glass shell, the pod): V-C1 (tree on `Bio_HeartModel`);
    V-C2 (the ride stretch, the near band and the finer red-cell LOD); V-R3 (skin share; never in rides, calm or the
    cutaway level); no vertex colours on the pod (2.4);
  - hemodynamics-sim-engineer: populations under `Ride_Root`, with `flowHead` and `flowUi` re-expressed per frame;
  - xr-interaction-engineer: `Ride_Root` as the one moving transform, with travel from the XR frame time, not
    accumulated;
  - everyone: V-R5 to V-R7.
- V-D3: take L-10 (controller PNGs at 512^2; render, `webpack.config.cjs`) in Wave B. It costs no feature, and without
  it SCENES V.8 fits by only 3 kB in the worst case. Look check DC-050.
- V-D4: L-9 (string table by route; lesson-designer with `tools/strings-from-script.mjs`, and qa-verifier) is required
  before any V02 line enters `strings.js` (risk R-2).
- V-D5: the vessel tree ships as a centreline table swept at load (12-20 kB of JS). Art's `tools/blender/body.py` may
  author the tree, but it exports the centrelines, radii and kinds, not the swept mesh (about +130 kB in the GLB). The
  GLB carries the skin shell only.

## Addendum A (2026-12-07 19:2x +0800): reconciled with the parallel Wave A drafts

Read in the working tree, uncommitted at the time: SCENES part V (V.5 rides, V.8 kept and cut), UI_RULES J.16 (xr ride
rulings), ART_BIBLE part V (V.2 body, V.3 levels, V.4.6 and V.5 cost notes). Changed in this file because of them:
- the ride form, from option C (shader scroll) to xr's `Ride_Root` over a finite stretch (2.1-2.3), with condition V-C2;
  option C stays the fallback;
- the skin's program is named `Bio_GlassShell` (art's name);
- V-R3 allows art's chest zoom L1-a under a 40 % share bound;
- the pod's membrane gradient must not come from vertex colours (2.4);
- the ride scale of about 300,000x (2.5): a finer neighbour LOD and a grain layer, both 0 programs;
- section 3 is priced against V.8's cut list, and V-D5 added;
- ride 3 runs in the reopened artery, not the clot world, so the ride rows were recomputed (section 5).
Art's estimates (shell 4-6 k triangles, tree 8-12 k) are under this plan's allowances (10 k, 25 k). The allowances
stay as ceilings.
