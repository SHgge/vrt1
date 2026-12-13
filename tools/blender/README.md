# tools/blender - assets built by headless Blender scripts

Everything here is a Python script that Blender runs WITHOUT a window and without any add-on, download, texture or
model from elsewhere (D-028). The output is a project-made asset (licence row in `docs/art/ASSETS.md`); anyone can
rebuild it bit for bit from this folder.

## heart.py - the anatomical heart model (experiments E-001 .. E-003, T-007)

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup \
    -P tools/blender/heart.py -- --out <scratch>/heart-lowpoly.glb [--sil 1] [--pose stand]
```

Since E-003 (D-032) heart.py is mainly the module `heart_bake.py` imports; nothing it writes alone is shipped (the
E-001 file `heart-u01.glb` was removed from the repository). Run alone it still writes the E-001-format low-poly GLB
(stored normals, `_ABAND`) to `--out` for dev checks.

Run it from the repository root. Blender 5.3 (any 4.x / 5.x with numpy should work); about 30 s on an M-class Mac.

| Argument | Default | What |
|---|---|---|
| `--out` | (none) | output GLB (dev checks only; nothing is written without it) |
| `--sil` | `1` | E-003 silhouette (bio E-002 H5, H6): flat diaphragmatic face, acute-margin ridge (60-90 degrees), blunter apex, broad triangular right auricle, hooked left auricle, the continuous right-ventricle fat layer; `0` = the E-002 egg, auricles and fat tubes |
| `--pose` | `stand` | `stand`: great vessels as capped stubs authored for the 42-degree stand; `upright`: the owner's presentation (stand tilt plus 22 degrees apex-forward pitch about the aortic root), vessels continued upward and back |
| `--vend` | `cap` | upright only: `cap` = each continued vessel ends in a clean cut end (wall ring + matte cap, D-034 follow-up, bio E-003 E3-1); `fade` = the first E-003 bake (longer, dithered fade-out; rejected by bio) |
| `--lmfix` | `1` | bio E3-13: no projection jump of the left main's division and the first LAD / circumflex / great cardiac vein points onto the top of the pulmonary trunk (see heart_bake.py below); `0` = the bakes before 2026-12-06 |
| `--apex` | `0.54` | apex profile exponent with `--sil 1` (lower = rounder LV tip; bio E-003 E3-9); `0.62` = the first E-003 bake |
| `--voxel` | `0.0025` | grid step of the distance field (m, at 3x); smaller = finer before decimation, slower |
| `--budget` | `19400` | triangles of `Heart_Geometry` (cap 20,000, ART_BIBLE K.3.8); the body is decimated to fit after the coronary tree and the caps |
| `--seed` | `7` | seed of every noise (fixed: the same seed gives the same file) |
| `--rays` | `40` | ambient-occlusion rays per vertex |
| `--preview` | (off) | dev aid: a Workbench PNG (stand pose, front, left, back), coloured by band, fat and occlusion |

What it does (details in the file's docstring): a numpy signed distance field of smooth-unioned primitives (the
ventricles from the radius function of `src/bio/heart-model.js`, atria and crenated auricles, great vessels with flat
cut ends, groove fat with lobules), surface nets, Blender's Decimate (collapse), a smooth level-set cut for the vessel
band, the right-dominant coronary tree as swept tubes along surface paths, per-vertex ambient occlusion from Blender's
BVH, and a GLB written by the script itself (KHR_mesh_quantization; no exporter add-on, no Draco or meshopt).

Output contract (read by `src/bio/heart-glb.js`, drawn by `Bio_HeartModel`): meshes `Heart_Geometry` and
`Heart_Slice_Geometry` in the heart frame of heart-model.js; attributes POSITION and NORMAL (SHORT normalized),
COLOR_0 (territory weights R LAD beyond the plaque, G circumflex, B right coronary, A atria), `_ABAND` (band code,
occlusion, fat share, scar weight as bytes); scene extras `plaque`, `plaqueN`, `stats`, `seed`.

Since E-002 (2026-12-05) heart.py carries the bio E-001 fixes (F1 great vessels authored upright in the stand's display
frame, F2 narrower LAD territory, F4 fat share from the fat geometry only with broad RV lobules, F5 LAD wrapping the apex
into the posterior groove), the thicker lobulated fat and sunk arteries of D-030 / R12: running it no longer reproduces
the E-001 file `heart-u01.glb`, which the owner removed (D-032).

Rules: never open the GUI to edit the result by hand (the script is the source); never import a downloaded model,
texture or HDRI; keep the triangle cap; rebuild and re-shoot `?dev=u01-heart-ab` after any change.

## heart_bake.py - the baked heart (experiments E-002, E-003, T-007, D-029, D-030, D-032)

```sh
# E-003, shipped (upright presentation) and the dev-only stand version
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup \
    -P tools/blender/heart_bake.py -- --out src/assets/models/heart-e003 --pose upright
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup \
    -P tools/blender/heart_bake.py -- --out src/assets/models/heart-e003s --pose stand
# E-002 as committed: --out src/assets/models/heart-e002 --sil 0 --pose stand --fatpal r12 --islands 0 with the
# E-002 versions of the two scripts (git show 3ba2677:tools/blender/heart_bake.py); the E-003 scripts change veins,
# vessels and relief, so they do not rebuild E-002 bit for bit
```

E-003 arguments (beside those below): `--sil` and `--pose` (passed to heart.py), `--fatpal ra1` (fat calibrated toward
the sampled reference R-A1: base `#DDB463`, gold `#D2A250`; `r12` = the E-002 values), `--islands 1` (fat islands and
muscle holes under 1 cm^2 on the model removed on the high-poly base mesh, bio F4 a). E-003 also bakes a mask (great
vessel share, fat share) that raises the cavity floor in the vessel crevices and across the fat edge (no dark outline,
bio H1 c), writes `avoid` (visible vein centrelines, D1-D3) and `pose` into the GLB extras, and with `--vend fade` stores
each continued vessel's fade (0 .. 1) in COLOR_0.r of the vessel band (0 everywhere with the shipped `--vend cap`).

D-034 follow-up (`heart_bake.py --vfix 1`, default; `--vfix 0` and `--vend fade --apex 0.62` give the first E-003 bake
of 7720c32): the anterior cardiac veins 1.35x wider, round (flattening 0.95), a lighter plum crown blending into the
muscle, and UNDER the groove fat where they cross it (bio E3-4); every vein end domed; no vein crown higher than 4.8 mm
above the surface (inside the 6 mm bake cage: the CS foil, E3-5, was rays starting inside the raised sinus); the
coronary sinus end sinks into the right atrium's wall; the auricles' base `#701923` with less film and their crevice
floor raised by a third mask channel (E3-6). Shipped: `--out src/assets/models/heart-e003 --pose upright` (defaults).
The dev-only stand files `heart-e003s*` were built by the scripts of 7720c32 and are not rebuilt (`--vfix 0 --apex 0.62
--lmfix 0 --pose stand` is meant to reproduce them; not verified bit for bit).

Bio E-003 re-check E3-13 (`--lmfix 1`, default in both scripts; `--lmfix 0` = the bake of 2026-12-05 ~23:05): under the
E-003 left auricle and the pulmonary trunk's funnel the field's surface lies 4-6 cm over the ventricle, and Newton
projection threw the left main's division and the first points of the LAD, the circumflex and the great cardiac vein
BACKWARDS onto the top of the trunk, zigzagging between surfaces (the dark jagged mark on the trunk). With the fix, at
theta 25-95 and s >= 0.8 only, a path point whose projection moved more than 12 mm mostly sideways or backwards
(cosine to the ventricle's outward normal under 0.3), or more than 45 mm at all, stays where it is (inside the
tissue; 1-2 visible points between hidden ones too): the left main and its division run hidden behind the trunk and
under the auricle, the LAD comes out under the auricle's tip at s 0.82 (above the first diagonal), the circumflex at
theta 69, the great cardiac vein beyond theta 78. Every other vessel path is unchanged (checked point by point).

Imports `heart.py` as a module (its own arguments are read only when it is the script Blender runs) and builds:

1. the low-poly heart of `heart.py build()` (`--budget` 12,000 triangles, coronary tubes thinned by `--radial` 0.75);
   positions quantized exactly as the GLB stores them; UVs: the body by Smart UV Project on a smoothed copy, every
   coronary tube as one strip, every cap by a planar projection, islands scaled to their 3D area and packed;
   vertices split at the seams; runtime normals (welded by quantized position, area weighted - the algorithm of
   `src/bio/heart-glb.js` `weldedNormals()`);
2. the high-poly: the same signed distance field on a `--hivoxel` 2 mm grid, surface nets, Catmull-Clark
   (`--level` 2, about 5 M triangles), displaced along the normal by procedural detail (lobulated fat domes and
   creases, fat banks against the coronaries, wrinkles at the atrioventricular groove, crenated auricles, wrinkled
   atria, faint myocardial relief, adventitial streaks), coronary tubes swept at 20 sides, cardiac veins in dark plum
   (`--veins` 1; never blue, F-010), recessed caps with a wall annulus; per-vertex albedo and wet film strength;
3. Cycles bakes at `--bake` 2048^2, selected to active: OBJECT-space normal, AO (96 samples, 4 cm), albedo and wet
   mask (emission of colour attributes); box-filtered down to `--size` 512^2;
4. writes `<out>.glb` (no NORMAL; POSITION, TEXCOORD_0, COLOR_0, `_ABAND`; KHR_mesh_quantization),
   `<out>-a.webp` (sRGB albedo + AO in alpha) and `<out>-n.webp` (object normal * 0.5 + 0.5 + wet mask in alpha).

Takes several minutes (the 2048^2 AO bake dominates). Rules as for heart.py: never edit the result by hand, nothing
downloaded, rebuild and re-shoot `?dev=u01-heart-e002` after any change.

## body.py - the transparent body, its inner parts and the vessel table (E-004, T-008 Wave B, D-037, D-039, D-041)

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup \
    -P tools/blender/body.py -- --out src/assets/models/body-u02.glb
# writes src/assets/models/body-u02.glb AND the generated module src/bio/vessel-table.js (--table)
```

About 10 s; deterministic (no random numbers; the same arguments give the same bytes). Inputs: the CC0 MakeHuman hm08
files in `tools/blender/makehuman/` (checked against `SHA256SUMS` before reading, D-041) and the shipped heart
`src/assets/models/heart-e003.glb` (read, never written). Own code only: no MakeHuman / MPFB code (R13 condition 3).

| Argument | Default | What |
|---|---|---|
| `--out` | (none) | the body GLB (`src/assets/models/body-u02.glb` is the shipped one) |
| `--table` | `src/bio/vessel-table.js` | the generated vessel-table module ('' = none); never edit it by hand |
| `--inner` | `1` | `0` = the E-004 skin alone (`Body_Shell`, no table) |
| `--cache` | (none) | dev aid: an `.npz` of the skin stage (keyed by the skin arguments and the input sums) so the inner parts and the table rebuild in about 1 s; keep it in a scratch folder |
| `--height` `--tris` `--abd` `--elbow` ... | see `ARGS` | the skin stage (E-004; `docs/research/experiments/E-004-makehuman-body.md`) |

Stages: (1-6) the skin as E-004 (parse, six young targets at 1/6, pose, SDF, region smoothing, surface nets, decimate
to 5,200 triangles); (7) `body_inner.py`: the E-003 heart placed as the E-004 fit (apex at the 5th intercostal space 7 cm
left of the midline, its front 2.5 cm behind the skin; its twelve great-vessel cut ends found in the GLB and named),
the two lungs (a field: inside the chest wall 2.2 cm under the skin, above the diaphragm domes - the right higher - ,
under the apex domes, outside the mediastinum, 8 mm clear of the heart; surface nets; 720 triangles each), two kidney
beans (T12-L3, the right lower), the front and side arcs of ribs 1-10 as thin rods 1.5 cm under the skin (cartilages
1-7 to the breastbone's edge, 8-10 to the cartilage above; rod ends faded through the normal's length) and a faint
breastbone outline (F-211, bio D-040 ruling 2); (8) one mesh `Body_Skin`, index order lungs, kidneys, ribs, skin, at
most 10,000 triangles (render B.3), `_REGION` per vertex in the normal's padding byte (0 skin, 1 lung, 2 kidney, 3 rib
arc, 4 rib cartilage), scene extras `drawRanges` (`all`, `lungs`, `kidneys`, `ribs`, `skin`: [first index, count]),
`heart` (placement, the cut ends, heart.py's great-vessel centrelines with their oxygen class for `uVesselBlood`),
`kidneys`; (9) `body_tree.py`: the vascular tree as a centreline table (T1 trunks and T2 branches, every deep vein made
beside its artery and ending in the same spot, the venae cavae, brachiocephalic, jugular, cephalic, basilic and great
saphenous veins on their own courses, the pulmonary arteries and veins from the heart's cut ends through hilum, 3 / 2
lobar and 10 segmental branches per lung; every point pushed at least its radius plus 2-4 mm inside the skin; format
in the file's docstring), packed and written as base64 into `src/bio/vessel-table.js`. The twigs (T3) are seeded at
load by `src/bio/vessel-tree.js`.

Frame of the GLB and the table: metres, Y up, +Z the body's front (faces the viewer), +X the body's LEFT, soles at y 0,
x 0 the midline, z 0 the chest's mid-depth at the heart level. Rules as for the heart: never edit the result by hand,
nothing downloaded beyond the pinned CC0 inputs, rebuild and re-shoot `?dev=u02-art` after any change.
