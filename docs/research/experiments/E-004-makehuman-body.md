# E-004 Transparent body shape from the MakeHuman hm08 CC0 base mesh   Status: running (desktop done; waits on bio, render, owner sheet, device check)

Owner: cell-lookdev-artist   Source: D-039 (owner: realistic body first), D-041 (inputs and conditions), R13   Backlog: T-008   Date: 2026-12-08

## Hypothesis

The hm08 base mesh with the six `<race>-<gender>-young` macro targets at 1/6 each, posed to the anatomical stance, with the
face, hands, chest and groin smoothed to a sex-neutral, face-less form and decimated to the `Body_Shell` budget (ART_BIBLE
V.2.2, V.2.7, V.5: 4-6 k triangles), reads as a REAL adult human body (not a shop mannequin, not a ghost) behind the
frosted-glass shell at D 2.0 m, and holds the E-003 heart at true size in its F-201 place, for about 60-70 kB of GLB, one
draw and no texture.

## Change

New files only (nothing existing was edited):

- `tools/blender/makehuman/` - CC0 inputs, unmodified, fetched with `curl` from mpfb2 commit
  `3dd4b202ab5c2f1ac47e391d89302e0258ca3803` (URLs below): `base.obj`, `{african,asian,caucasian}-{female,male}-young.target.gz`,
  `macro.json`, `LICENSE.ASSETS.md`, `SHA256SUMS` (the script refuses to run if any file differs from it). `base.obj` has
  git blob `d26635e9326e3cca30778fd7b9c00062b03cce09` and 1,749,303 B (R13 CL-08 confirmed); all six target sizes match R13.
  Total 2,538,930 B with the sums file.
- `tools/blender/body.py` - our own OBJ / target parser and pipeline (no MPFB / MakeHuman code read into or copied into it);
  headless: `/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P tools/blender/body.py -- --out
  src/assets/models/body-u02.glb` (about 10 s; bit-identical across runs: two runs gave the same SHA-256).
- `src/assets/models/body-u02.glb` - the derived shell only (mesh `Body_Shell`); no vessel tree (a separate step).
- `src/dev/scene-u02-body.js` - `?dev=u02-body`: body at D 2.0 m on the 0.13 m plinth (UI_RULES V.3, UI-151), Powder
  backdrop `#AEBFCC` (D-038), Floor Pale Ash, Plinth Chalk, the room's stock lights, the E-003 heart (1/3 scale, upright
  pose) placed in the chest; a DEV glass stand-in `Dev_GlassShell` (ART_BIBLE V.2.2 numbers; the real `Bio_GlassShell` is
  render's, D-037 (1)); `shell=opaque` for shape critique; `report()` gives the counts and the heart fit.
- `docs/research/evidence/E-004/` - 15 published captures (below).

Pipeline (details in the body.py docstring):
1. base.obj parsed; six targets added at 1/6 (gender 0.5 / age 0.5 = 25 years / race 1/3 each, R13 Q3); joint centres from
   the `joint-*` helper groups; then every helper vertex (index >= 13380) dropped: the body is `g body`, 13,378 quads =
   26,756 triangles, 13,380 vertices, closed and manifold (0 boundary edges, measured).
2. Pose. The hm08 rest pose is NOT an A-pose with straight arms: arms 41.9 degrees out, elbows bent 43 degrees with the
   hands forward. Changed by weighted rotations (own bone-distance weights, no rig file): elbows to 6 degrees, arms to
   19 degrees from vertical (ART_BIBLE V.2.1: 15-20), fingers 2 / 4 / 5 closed beside the middle finger. Palms face the
   thighs (the relaxed stance), NOT turned forward: a forearm twist was not attempted (brief: "palms forward is fine",
   optional). Feet stay MakeHuman's (ankles about 0.36 m apart: a little wide for a strict anatomical position).
3. Chest faired (membrane relaxation round each nipple): the 50/50 gender mix otherwise leaves small breasts.
4. Scaled to 1.700 m (morphed height 1.659 m), soles at y 0; z 0 = chest mid-depth at the heart level (0.75 H).
5. Signed-distance field (4 mm grid, winding-number sign = union, so the lowered arm and the chest merge without inner
   walls); sealed air filled (the mouth pocket, 5,217 voxels); plugs: eyeballs as plain spheres (closed lids, not empty
   sockets), the mouth cavity, thin capsules between neighbouring fingers and across the fingertips (mitten, thumb free).
6. Region-varying Gaussian smoothing of the field: light everywhere, the head as soft low relief, eyes / mouth / nostrils /
   ear folds closed, hands, toes, groin and chest smoothed.
7. Surface nets (288,428 triangles), projection, Blender Decimate (collapse, X symmetry, head and hands weighted to keep a
   little more detail), 2 light Taubin passes, winding checked against the field, area-weighted normals.
8. GLB by the script: KHR_mesh_quantization, POSITION SHORT normalized, NORMAL BYTE normalized, uint16 indices; no UV, no
   texture, no colour. Scene extras: landmarks (height, chest front / back z at the heart level, joints), counts, the
   arguments and the input SHA-256 sums.

Frame of the GLB (for Wave B's vessel tree): metres, Y up, +Z = the body's front (faces the student), +X = the body's LEFT
(the student's right), soles at y 0, x 0 midline, z 0 chest mid-depth at y 1.275.

## Method

- `bash tools/shot.sh --label e004f dev=u02-body look=<seat|tq|side|head|groin|chest|hand>`, the same with `shell=opaque`,
  and `bash tools/shot.sh --label e004f xr dev=u02-body` (emulated XR, eye 1.2 m, local-floor).
- Better / worse decided before looking: (a) the silhouette reads as a real adult (proportions, shoulders, waist, knees,
  calves), (b) no face features (eyes, mouth, ear folds) at any distance, (c) nothing sex-specific at the groin and chest,
  (d) no spikes, holes or facet crawl on the outline, (e) the heart sits behind the breastbone with the apex to the body's
  left, fully inside the shell, (f) 4-6 k triangles, one draw, no texture.

## After (desktop, 2026-12-08, working tree on top of 62fd9b0)

Numbers (body.py log, GLB header, `report()` of the dev scene):

| What | Value |
|---|---|
| Triangles / vertices | 5,200 / 2,591 (budget 4-6 k; base body 26,756) |
| GLB bytes | 65,144 B (gzip -9: 51,367 B); no texture; ART_BIBLE V.2.7 estimated 120-220 kB for shell + vessels |
| Draws / programs | 1 draw; 1 program in this dev view (`Dev_GlassShell`, a stand-in for the planned `Bio_GlassShell`) |
| Height, extent | 1.699 m; x +-0.367 m (hands), z -0.138..0.145 m |
| Chest at y 1.275 | front z 0.087, back z -0.098 (depth 0.18 m at the midline) |
| Build | about 10 s, deterministic (SHA-256 `153b1c7e...b98a` on two runs) |

Heart fit (E-003 GLB at 1/3, upright pose, no extra yaw; placed by the apex at x +0.07 m, y 1.205 m = about the 5th
intercostal space just left of the sternum, and its front 2.5 cm behind the skin; body-frame metres):

| F-201 / ART_BIBLE V.2.5 check | Value | Verdict |
|---|---|---|
| Apex to the body's left | apex x +0.070, 0.051 m left of the heart's box centre; the apex points down, forward and left on the captures | PASS |
| In the middle of the chest, mass to the left | box x -0.045..+0.082: 65 % of the width left of the midline (V.2.5 design value "about two thirds") | PASS |
| Behind the breastbone, back near the spine | front gap 0.025 m to the skin at the midline; back 0.050 m in front of the back skin | PASS (design values; bio to confirm) |
| Height | box centre y 1.274 m above the soles (bio round 2 range 1.25-1.30); box top 1.351 (great-vessel stubs) | PASS |
| Inside the shell | 0 of 216 sampled heart vertices outside; shell 0.08 m in front of, 0.11 m behind, 0.12 / 0.16 m left / right of the box centre | PASS |
| Elevation from E (eye 1.2 m) | +5.8 degrees at 1.99 m (centre 1.404 m above the floor) | CONFLICT: UI-151 asks +3 to +5 (planning +3.9 used 0.71 H = 1.21 m); with bio's 1.25-1.30 m the plinth would be about 0.06-0.08 m, or UI-151's band widens - xr decides |

Captures (published, 960 px JPEG):
`docs/research/evidence/E-004/e004f-{seat,tq,side,head,groin,chest,hand,xr}.jpg` (glass stand-in) and
`docs/research/evidence/E-004/e004fo-{seat,tq,side,head,groin,hand,xr}-opaque.jpg` (matte grey, for the shape).

Verification: the set alone (the files listed under Change) copied into a fresh `git worktree` of HEAD 08314fb with
node_modules linked: `bash tools/check.sh` GREEN (lint 0 warnings, build, font coverage); body.py run inside that worktree
wrote the same GLB (SHA-256 `153b1c7e64993f01dcba09ded5cfa1821257ca1e677bc63e621d36cffaead02b`). Dev captures: 0 console
errors, 0 network messages; the XR capture logs one warning from the controller model ("Could not find menu_pressed_min"),
not from this scene.

## Desktop verdict (agent)

Looked at critically against "a real human shape, not a mannequin":

- Body: reads as a real, slim young adult from every angle: correct head-to-body ratio (about 7.5 heads), real shoulder
  slope and deltoids, rib cage to waist to pelvis transitions, gluteal curve, knees, calves and ankles in the side view.
  This is the clear gain over a procedural capsule body. Sex-neutral: chest faired, groin a smooth neutral form (opaque
  groin capture: no genital detail), no hair.
- Face: no eyes, mouth or ear folds; brow, nose and cheek planes remain as soft relief so the head is not an egg. Through
  the glass at 2 m the face shows only as the outline (as V.2.2 intends). Weak point: the lips and chin are smoothed
  almost flat, so in the opaque close-up the lower face reads blank / mannequin-like; acceptable for the glass shell,
  not for an opaque body.
- Hands: closed mittens with the thumb free and a rounded end; they read as hands at 2 m. In the opaque close-up the
  mitten is plain (no finger grooves at this budget) and a little paddle-like.
- Outline: smooth at 2 m; decimation facets show only in close-ups (head crown, ears: the ear rims are slightly jagged
  in the head close-up, about 1-2 px at D 2 m).
- Heart: sits in the chest as V.2.5 / F-201 describe; at the seat it is the only saturated object and the eye goes to it.
- Known simplifications: palms face the thighs (not forward); feet a little wide; the heart's great vessels are their
  E-003 wall colour (the `uVesselBlood` blood colours and the vessel tree are Wave B).
- Not proven on desktop: stereo depth, the rim's 3-5 px width and its crawl in the headset, frame cost of the blended
  shell (render's), the plinth / elevation choice (xr's).

## Device check (owner)

Proposed DC row (main session numbers it): the body room from the seat in the headset, `?dev=u02-body` and
`?dev=u02-body&shell=opaque`: does the body read as a real human (not a mannequin, not a ghost), is the face neutral and not
creepy, is the outline calm (no crawl), is the heart easy to find, neck comfort for the +5.8 degree heart.

## Verdict + decision

Desktop: the hypothesis holds for the shape (real body, budget met, heart fits). Pending: biomedical-content-expert (body
shape and neutrality, heart place F-201, the label "the body is a model"), quest-render-engineer (65 kB, 5.2 k triangles,
the glass program), xr-interaction-engineer (plinth vs heart elevation), owner (sheet and headset). -> DECISIONS D-xxx.

## For the main session (files I may not edit)

1. ASSETS rows for `docs/art/ASSETS.md` (R13 text, filled; Added = cell-lookdev-artist, 2026-12-08). Note: the targets sit
   flat in `tools/blender/makehuman/` (not in a `targets/` subfolder as R13's row assumed), and provenance lives here and in
   `SHA256SUMS` instead of a `SOURCE.md`.

| File | What | Source (official) | Version | Licence | Licence file in the repo | SHA-256 | Size | Added (agent, date) |
|---|---|---|---|---|---|---|---|---|
| `tools/blender/makehuman/base.obj` | MakeHuman hm08 base mesh (Wavefront OBJ, quads, decimetres, Y-up; body = vertices 0-13379, helpers 13380-19157). Build input for `tools/blender/body.py`; never bundled in the app | https://raw.githubusercontent.com/makehumancommunity/mpfb2/3dd4b202ab5c2f1ac47e391d89302e0258ca3803/src/mpfb/data/3dobjs/base.obj , unmodified (git blob `d26635e9326e3cca30778fd7b9c00062b03cce09`, same as makehuman/data/3dobjs/base.obj) | hm08; mpfb2 commit 3dd4b202 (file last changed in f60b86a, 2021-03-25) | CC0 1.0 Universal (file header: "This asset was explicitly released as CC0 in september 2020."); no attribution required | `tools/blender/makehuman/LICENSE.ASSETS.md` | `8e761e6624b8f54536409135d1636da63b32486a90d4897f84e121d144f6fb4c` | 1,749,303 B | cell-lookdev-artist, 2026-12-08 |
| `tools/blender/makehuman/{african,asian,caucasian}-{female,male}-young.target.gz` (6 files) | MakeHuman macro targets (gzip text, `index x y z` offsets) blended at weight 1/6 each for a neutral 25-year-old adult | https://raw.githubusercontent.com/makehumancommunity/mpfb2/3dd4b202ab5c2f1ac47e391d89302e0258ca3803/src/mpfb/data/targets/macrodetails/<name> , unmodified | mpfb2 commit 3dd4b202 | CC0 1.0 Universal (mpfb2 LICENSE.md sec. C "Targets and modifiers") | same | african-female `1147ae55ecb0f66bade3f45176b3af187e265878322db172ad1090e9f3108e84`; african-male `05ed84d6df36e788cdfa8da0be15376850524b960cf2f17f3e592b9cf7d21c85`; asian-female `ee17da733288434e5b6fa120497f1fa6e72bf7faad5d694b0431d7275139170d`; asian-male `0928ed8b9f08f60afb9884cf9e9f33a939ed3a85d7f136de9ccc88a76981d6d7`; caucasian-female `e9d6212373ac5f1e2c596fa145e363385f4d169c3c6c88ede3bab93b681af041`; caucasian-male `ffe69537e53148edff2776204ba48cf3bf1f3cbc72966592c8a562ab80b07333` | 123,654 / 132,860 / 135,687 / 130,005 / 127,369 / 127,922 B | cell-lookdev-artist, 2026-12-08 |
| `tools/blender/makehuman/macro.json` | Macro part boundaries (reference for the fixed weights) | https://raw.githubusercontent.com/makehumancommunity/mpfb2/3dd4b202ab5c2f1ac47e391d89302e0258ca3803/src/mpfb/data/targets/macrodetails/macro.json , unmodified | mpfb2 commit 3dd4b202 | CC0 1.0 Universal | same | `5b6dfabced7b7912df45d3c39f6ef34bca55a72cb6de8ee6c8d66c371de4447c` | 4,356 B | cell-lookdev-artist, 2026-12-08 |
| `tools/blender/makehuman/LICENSE.ASSETS.md` | CC0 1.0 legal code as shipped by MPFB | https://raw.githubusercontent.com/makehumancommunity/mpfb2/3dd4b202ab5c2f1ac47e391d89302e0258ca3803/LICENSE.ASSETS.md , unmodified | mpfb2 commit 3dd4b202 | - | itself | `f6089cba01cb570a24712b41ab8a586ccd3cc5ef53dc266ca50b95c288956d2c` | 6,962 B | cell-lookdev-artist, 2026-12-08 |
| `tools/blender/makehuman/SHA256SUMS` | SHA-256 of the seven input files above; `body.py` checks it before reading | PROJECT-MADE (`shasum -a 256`) | 2026-12-08 | project | - | (self) | 812 B | cell-lookdev-artist, 2026-12-08 |
| `src/assets/models/body-u02.glb` (mesh `Body_Shell`) | Transparent body shell: hm08 + six young targets at 1/6, posed (arms 19 degrees, elbows 6, fingers closed), helpers removed, chest faired, SDF-smoothed (no face detail, mittens, sex-neutral), decimated to 5,200 triangles / 2,591 vertices; KHR_mesh_quantization, no texture | PROJECT-MADE: `tools/blender/body.py` from the CC0 MakeHuman hm08 base mesh and macro targets above (no MakeHuman / MPFB code used) | body.py of 2026-12-08 (Blender 5.3.0, default arguments) | the project's own licence; inputs CC0 1.0 (no conditions). Voluntary credit: "Body shape derived from the MakeHuman hm08 base mesh (CC0 1.0)". No MakeHuman logo or endorsement | `tools/blender/makehuman/LICENSE.ASSETS.md` (inputs) | `153b1c7e64993f01dcba09ded5cfa1821257ca1e677bc63e621d36cffaead02b` | 65,144 B | cell-lookdev-artist, 2026-12-08 |

2. `webpack.config.cjs` (render's): `body-u02.glb` is copied into the production build like every asset not in
   `DEV_ONLY_ASSETS` (+65 kB) although only the dev scene uses it today; add it there until Wave B loads it on the route,
   or accept the bytes.
3. `tools/blender/README.md` (mine, but edited only after this run): a `body.py` section (command, arguments, inputs,
   frame of the GLB) - text can be taken from the body.py docstring.
4. Conflict to route: UI-151's heart elevation band (+3 to +5 from E) vs bio's heart centre 1.25-1.30 m on the 0.13 m
   plinth (+5.8 measured). xr-interaction-engineer.
5. Open for bio: body shape and neutrality on the opaque captures; the heart's place (apex at the 5th intercostal space
   7 cm left of the midline, 2.5 cm behind the skin); palms toward the thighs instead of forward.
