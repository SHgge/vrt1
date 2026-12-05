# E-001 Blender heart vs procedural heart   Status: desktop done, waits on bio sheet review and the owner

Owner: cell-lookdev-artist   Source: D-028 (owner approved), D-022 / ART_BIBLE K.3.9, R11 Q2-Q3   Backlog: T-007   Date: 2026-12-05

## Hypothesis

A heart built by a headless Blender script (`tools/blender/heart.py`; no download, no add-on, no texture) and drawn by
the SAME program `Bio_HeartModel` reads as a real heart (K.3.9 criteria 1 and 3, bio round 2 part 3.5) better than the
procedural heart of `src/bio/heart-model.js` (seat capture 0bd6b51: pale flat vessel tubes, hard-edged fat ribbons, lobes
that sit on the ventricles), at a cost of <= 20,000 triangles per heart, 0 new programs, 0 extra draws, 0 textures, a
one-time GLB download of a few hundred KB and no decoder JS.

## Change

- New: `tools/blender/heart.py` (+ README), `src/assets/models/heart-u01.glb` (generated), `src/bio/heart-glb.js`
  (`createHeartModelsGLB()` -> the API of `createHeartModels()`, async), `src/dev/scene-u01-heart-ab.js`.
- Behind URL flag: `?dev=u01-heart-ab` only (procedural left, Blender right). The lesson is unchanged: nothing in
  `src/` outside the new files imports the GLB.
- No existing src file edited (heart-model.js untouched; the GLB loader re-uses its exports `HEART`, `HEART_LAYOUT`,
  `HEART_PHASE`, `HEART_STATES`, `createHeartMaterial`).

How the model is built (all in the script, fixed seed 7): a numpy signed distance field of smooth-unioned primitives -
the ventricles from the SAME radius function as heart-model.js (so the cut face at mid-ventricle, the shader's slice
constants, the territory map and the locator stay valid), right and left atria, crenated auricles, aorta with three
sinus bulges and three arch branches, pulmonary trunk rising out of the right-ventricular funnel and dividing, venae
cavae, four pulmonary veins, lobulated groove fat (atrioventricular ring, both interventricular grooves, acute margin,
collars at the vessel roots); surface nets on a 2.5 mm grid; Blender Decimate (collapse) with a vertex-group weight that
spends triangles on muscle, auricles and fat rather than on the plain vessel tubes; a smooth level-set cut for the
vessel band (no stair steps, vertices split at the border); the right-dominant coronary tree (LM, LAD with 3 diagonals
and 3 septal origins, circumflex with 2 obtuse marginals, RCA with conus branch, a right-ventricular branch, acute
marginal, PDA and posterolateral) swept along surface paths with slight tortuosity, tapering, half sunk where it lies
in fat; ambient occlusion baked per vertex with Blender's BVH (40 rays); the GLB written by the script
(KHR_mesh_quantization, no exporter add-on).

## Method

- Views (desktop, `bash tools/shot.sh dev=u01-heart-ab ...`): `look=seat` (the seat view, heart about 150-180 px tall,
  the K.3.9 size), `look=pair`, `look=R` / `look=L` (close, fov 16 from E), `look=sheet` (front, left, back, blocked +
  overlay + locator for both), `look=sheet sheet=2` (spots, months-later stipple, cut at rest, cut months later);
  emulated XR: `bash tools/shot.sh xr dev=u01-heart-ab` and with `heart=blocked overlay=1 locator=1`.
- Metrics: triangles, vertices, draws, programs, GLB bytes (raw and gzip), JS delta (terser), build time, determinism.
- Decided BEFORE looking: better = a biologist names RV, LV, both auricles, pulmonary trunk, aorta, LAD, circumflex and
  RCA without labels, fat soft-edged and only where K.3.2 puts it, vessels read as round vessels (not flat pale tubes),
  no cadaver / scan / striation look (K.3.9 criteria 1, 3); worse = any item of bio 3.5 lost, any state of K.3.5 / K.3.6
  / K.3.7 broken, more than 20 k triangles, a new program or draw.


## Before

The procedural heart (`createHeartModels()`, src/bio/heart-model.js at HEAD f272f41), measured on the same page
(`?dev=u01-heart-ab`, report of `.shots/e001c-dev_u01-heart-ab-look_seat.log`):

| Metric | Procedural |
|---|---|
| Triangles `Heart_Geometry` / slice | 18,720 / 720 |
| Vertices | 10,030 |
| Draws per heart (one of body / slice visible) | 1 (2 meshes) |
| Programs | `Bio_HeartModel` (shared) |
| Textures | 0 |
| Bytes | code only: heart-model.js 26,908 B minified (10,624 gzip), already in the build |
| Bounding box of the heart frame (m, 3x) | 0.278 x 0.457 x 0.257 |
| Fragment spots seeded | 2 |

Look (sheet, close view `look=L`): coronaries are flat stripes painted inside straight cream fat ribbons (LAD and its
diagonals read as parallel lines, not as a branching tree); the fat ribbons have hard straight edges; the auricles sit as
round dark lumps on the ventricle; vessels at the back (PDA) as one stripe in a ribbon.

## After

The Blender heart (`createHeartModelsGLB()`, `src/assets/models/heart-u01.glb`), same page, same frame:

| Metric | Blender (E-001) | Delta |
|---|---|---|
| Triangles `Heart_Geometry` (cap 20,000) | 19,362 (body 14,078 after the vessel-band cut, coronary tubes 4,732 in 17 named segments, vessel caps 552) | +642 |
| Slice triangles | 720 | 0 |
| Vertices | 10,697 | +667 |
| Draws per heart | 1 (2 meshes, one visible) | 0 |
| Programs | `Bio_HeartModel` (shared; `programs.heart` = 1 with both hearts on screen) | 0 new |
| Textures | 0 | 0 |
| GLB | 390,448 B raw, 242,746 B gzip -9; KHR_mesh_quantization, no Draco / meshopt | +390,448 B on disk |
| Loader JS (`heart-glb.js`) | 5,116 B minified (2,247 gzip); GLTFLoader already in the main chunk (warmup.js) | main chunk +38 B (dev-scene registry entry only), `dev.chunk.js` +38 B; new dev chunk `dev-scene-scene-u01-heart-ab-js.chunk.js` 86,590 B (dev only) |
| Load + decode on the Mac | `buildMs` 356-402 ms for the whole A/B page including the fetch | - |
| Bounding box of the heart frame (m, 3x) | 0.279 x 0.467 x 0.246 | ventricles use the same radius function as heart-model.js, so the ventricular proportions are identical |
| Fragment spots seeded | 3 (K.3.3 allows 2-4) | +1 |
| Build | 17.8 s wall (Blender 5.3, M-class Mac) | - |
| Determinism | two runs (17:22 and 18:24) gave the same file, SHA-256 `06f43813...cf8f` | - |
| Whole page, seat view | 12 calls, 58,160 triangles (both hearts + cutaway + room + cockpit) | - |

Budget warning (render must rule): `src/assets` is copied into every build by the CopyPlugin, so the GLB lands in
`dist/assets/models/` even while only the dev page loads it. PERF_BUDGET E.1 "Whole headset path" counts such files
(the school logo is counted the same way): 1,618,384 B (with the font subset) + 390,448 B = 2,008,832 B, OVER the
2,000,000 B limit by 8,832 B (2,200,304 B without the font subset). E.1 "Textures, models, sounds downloaded" is 0 today
and K.3.9 criterion 4 asks for its own E.1 row for any GLB. Cheap levers if the heart is adopted, in heart.py, none
needing a decoder: normals as normalized BYTE (allowed by KHR_mesh_quantization; about -43 kB, check the sheen for
banding), or drop the stored normals and compute them at load (about -86 kB, a little load-time CPU). Until adoption the
GLB could stay out of the release build (main session's call).

Captures (all at 1280 x 800, `.shots/` is scratch and pruned; publish before citing):

| View | File |
|---|---|
| Seat, desktop, rest | `.shots/e001c-dev_u01-heart-ab-look_seat.png` |
| Seat, desktop, blocked + overlay + locator | `.shots/e001c-dev_u01-heart-ab-look_seat-heart_blocked-overlay_1-locator_1.png` |
| Both hearts closer (fov 30), rest | `.shots/e001c-dev_u01-heart-ab-look_pair.png` |
| Both hearts closer, blocked + overlay + locator | `.shots/e001c-dev_u01-heart-ab-look_pair-heart_blocked-overlay_1-locator_1.png` |
| Close-up, procedural (fov 16 from E) | `.shots/e001c-dev_u01-heart-ab-look_L.png` |
| Close-up, Blender (fov 16 from E) | `.shots/e001c-dev_u01-heart-ab-look_R.png` |
| Sheet 1: front, left, back, blocked + overlay + locator (columns procedural / Blender) | `.shots/e001c-dev_u01-heart-ab-look_sheet.png` |
| Sheet 2: spots, months later + stipple, cut at rest, cut months later | `.shots/e001c-dev_u01-heart-ab-look_sheet-sheet_2.png` |
| Emulated XR, rest | `.shots/e001c-xr-dev_u01-heart-ab.png` |
| Emulated XR, blocked + overlay + locator | `.shots/e001c-xr-dev_u01-heart-ab-heart_blocked-overlay_1-locator_1.png` |

All ten captures: OK, 0 console errors, 0 network messages (the XR pair logs the known IWER controller warning
"Could not find menu_pressed_min in the model", not ours).

## Desktop verdict (agent)

BETTER than the procedural heart on criteria 1 and 3 of K.3.9 at the close view, the pair view and on both sheets;
about equal at the seat size, where both read as "a heart with red vessels and cream fat". Every state still works.

What improved (looked at in the captures above):
- Coronaries read as a round, raised, tapering, branching TREE: the LAD with three diagonals fanning onto the left
  ventricle and wrapping the apex (close-up R, sheet front); the RCA in the right AV groove under the right auricle with
  its branches (sheet front, pair); the circumflex round the left border with obtuse marginals (sheet left view); the PDA
  in the posterior groove (sheet back). The procedural heart shows parallel stripes inside straight ribbons.
- Silhouette: aortic arch with three capped branch stubs, pulmonary trunk dividing, SVC, IVC and four pulmonary vein
  stubs at the back (sheet back view); auricles are lobed and crenated forms, not round lumps.
- No striation, no scan or cadaver texture, no blood, no open lumen (caps flat): criterion 3 holds; it is still the
  same wet satin material.
- States, same program: blocked + supply overlay hatching over the LAD territory beyond the first diagonal, the dashed
  cyan locator circling a spot ON the LAD (not the tube), 3 fragment spots, the months-later stipple near the apex, the
  mid-ventricle cut (LV round lumen, RV crescent) and the months-later scar band in the cut: all present in sheet 1 / 2
  and the XR captures.

What is still weak (honest list; fixes go in heart.py only):
1. Groove fat: the border of the fat is ragged and speckled (cream flecks breaking up on the muscle, most visible in the
   right AV groove on the close-up R and the pair view). It reads as mottled paint more than as soft lobulated fat; my
   pre-declared bar "fat soft-edged" is only half met. Fix: smoother fat-share border (less jitter in `fat_share`),
   fewer isolated islands.
2. Great vessels are plain smooth tubes of one pale colour; the hard border where the vessel band meets the muscle reads
   a little like a sleeve (the procedural heart has the same border).
3. At the seat size (about 100-110 px tall in the 1280 px emulated-XR frame) the diagonal branches are 1-3 px: they may
   shimmer in the headset when the heart beats; a device check, not provable here.
4. Fat is thinner and less continuous along the LAD than in R-03 / R-05 style references (K.3.2: the LAD lies IN the fat,
   partly covered); the tube is half sunk, but the fat does not visibly overhang it.

Pre-declared "worse" conditions: none triggered (no bio 3.5 item lost, every K.3.5-K.3.7 state still drawn, 19,362 of
20,000 triangles, 0 new programs, 0 extra draws, 0 textures). The only new cost is the 390 kB file (E.1 above).

For the science reviewer (bio round 2 part 3.5, items 1-7; item 8 does not apply: project-made, ASSETS row added):
1. Chirality: apex to the student's right in the front views; check that the arch passes over the pulmonary division to
   the left on the sheet front and back views.
2. RV most of the front, LV the left border and apex, anterior IV groove from beside the pulmonary trunk to just right of
   the apex (sheet front, close-up R).
3. Both auricles in place (right auricle over the aortic root at the student's left; left auricle upper left of the LV
   beside the pulmonary trunk); pulmonary trunk in front and to the left of the aorta; SVC; IVC and pulmonary veins at the
   back (sheet back view).
4. Proportions: the ventricles share heart-model.js's radius function (length 0.25 m, semi-axes 0.112 x 0.084 m at 3x);
   whole-model box 0.279 x 0.467 x 0.246 m including the great vessels.
5. No pathology baked in (no bulge, no aneurysm, no cut except the deliberate cross-cut state).
6. The coronary tree: right-dominant (PDA and posterolateral from the RCA), LM short between the pulmonary trunk and the
   left auricle; are LAD / LCx / RCA courses and the three diagonals, two obtuse marginals and the acute marginal in the
   right grooves? Septal origins are 3 short stubs into the IV groove.
7. Fat only in the AV and IV grooves, the acute margin, the vessel roots and thinly over the RV: check it is not a coat
   and note weak point 1 (ragged border).
Not a bio item but asked: the coronary colour is K.3.3's Coronary Paint (TINT X-28), unchanged.

## Device check (owner)

Queue row: to be added by the main session (DC-xxx).

- URL A/B on one page: `https://<Mac LAN IP>:8081/?dev=u01-heart-ab` (procedural left, Blender right; `swap=1` swaps)
- FPS A / B: not measurable separately on this page (both hearts drawn); the cost difference is geometry only
  (+642 triangles per heart, same program, same draws).
- What to look at: do the thin diagonal branches shimmer at the seat while the hearts beat (`beat=1`)? Does the fat
  border flicker?

## Verdict + decision

Agent verdict: ADOPT the Blender heart as the lesson heart, subject to (a) the science reviewer's sheet review of the 7
items above, (b) one more heart.py pass on the fat border (weak point 1) before release, and (c) render's ruling on the
390 kB file against E.1 (one of the levers above, or an E.1 row). Rejected alternative: keep the procedural heart (fails
my own "vessels read as round vessels" bar; the sheet shows stripes). The CC BY fallback (R11 candidate C) is not needed.

Decision: the owner / main session (not yet made). Integration into the lesson (replacing `createHeartModels()` in the
scene code) is a separate step for the scene owner; this experiment edits no existing src file.
