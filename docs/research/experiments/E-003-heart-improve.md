# E-003 Baked heart, improved: bio E-002 fixes, calibrated fat, silhouette, upright presentation   Status: ADOPTED (D-034); follow-up re-bake done on desktop, waits on bio re-check, render and the device check

Owner: cell-lookdev-artist   Source: D-032 (owner: "improve more", 2.4 MB, E-001 GLB removed), bio E-002 review
(`docs/reviews/bio-2026-12-05-E002-heart.md`, H1-H12), the owner's upright-presentation request (2026-12-05, routed by the
main session), R12 item 5/6   Backlog: T-007   Date: 2026-12-05

## Hypothesis

Starting from E-002 (same pipeline, same program, same byte class), a continuous lobulated fat field with a translucent
edge, calibrated colour, the flat diaphragmatic surface with a sharp acute margin, triangular / hooked auricles, round
veins kept clear of the locator ring, matte great vessels and an UPRIGHT anatomical presentation (vessels continuing and
fading out) read as a real heart to a biologist and as a film-quality model to a student, inside 376,235 B for GLB +
maps, about 12 k triangles, 0 new programs, 0 new draws.

## Change

Files (mine): `tools/blender/heart.py`, `tools/blender/heart_bake.py`, `tools/blender/README.md`,
`src/bio/heart-model.js`, `src/bio/heart-glb.js`, `src/dev/scene-u01-heart-ab.js`, `src/dev/scene-u01-heart-e002.js`,
`webpack.config.cjs` (the `DEV_ONLY_ASSETS` array only), `docs/art/ASSETS.md`; new `src/assets/models/heart-e003{,-a,-n}`
(ships) and `heart-e003s{,-a,-n}` (stand version, dev only); `heart-u01.glb` removed (D-032).

Geometry (`heart.py`, switch `--sil 1`; `--sil 0` = E-002):
- H5 silhouette: an acute-margin ridge at theta -100 (right ventricle folding onto the diaphragmatic wall) and a FLAT
  diaphragmatic face from the margin round the back to theta 174, both cut (behind the ridge) and filled (behind the
  LV) so the thickness stays inside F-177; obtuse margin round; apex blunter (profile exponent 0.82 -> 0.62).
  Measured on the muscle field (scratch script): corner angle 79 / 78 / 80 degrees at s 0.45 / 0.6 / 0.75 (target
  60-90), corner rounding about 4 mm (model), sagitta of the flat side 4-5 % of its 14-16 cm chord (limit 10 %),
  ventricular front-back thickness at s 0.6 = 5.5 cm true (5.4-6.6), breadth 8.5 cm (8-9.9). E-002 for comparison:
  corner 122-124 degrees, sagitta 10 %.
- Whole box with fat, atria, auricles, no vessel stubs (F6): 9.9 x 12.1 x 7.2 cm true (limits: breadth 10.4, depth
  7.2). Changes for it: left atrium 1 cm forward, anterior-groove fat tube radius 0.030 -> 0.026 at the base.
- H6 auricles: right = four smooth-blended flattened lobes, broad base on the RA, tip pointing up toward the aorta and
  overlapping its right edge, lower edge kept above the RCA origin; left = six notched lobes along a hooked path from
  the LA round the left of the PT root, tip toward the PT's left edge. All-over wrinkle removed (faint ridges only).
- H1 fat: the six RV fat tubes, the acute tube and the apex hook replaced by ONE layer (the muscle offset by a thickness
  field): thickest along the right AV groove and the acute margin, thinning to the RV middle and the apex, a thin apex
  patch joining the anterior-groove and acute fat, 3-4 rounded windows from a 7.5 cm noise, edge scalloped by 1.8 cm
  lobule domes; joined by a hard minimum (a smooth union with a surface that close swells every thin part). Island filter
  on the high-poly base mesh: components under 1 cm^2 flip (4 fat islands removed, 3 muscle holes filled, upright bake).
- H7 vessels: ascending aorta radius 0.047, arch 0.041, descending 0.036; trunk 0.037 rising up and back from its root;
  RPA extended fully behind the SVC; sinuses wider.
- H3 diagonals: D2 a little higher, D3 nearer the apex (both hearts), so 2 spots fit 1.5 cm clear of every vessel.
- Upright presentation (`--pose upright`, owner): the heart frame and everything defined in it are unchanged; the
  ROOM frame used to author the onward vessel paths is the stand tilt (42 degrees about z) plus a 22-degree apex-forward
  pitch about a pivot at the aortic root. Roots and the trunk stay in the stand frame (`D0`); the arch branches,
  pulmonary arteries, venae cavae, pulmonary veins and descending aorta continue 10-15 cm (model) and fade out over
  their last part (no caps on faded vessels). `--pose stand` = capped stubs as E-002.

Bake (`heart_bake.py`): fat palette `--fatpal ra1` (base `#DDB463`, gold `#D2A250`, cream `#E4C072`; H2), per-lobule
value +-4 %, septa -8 %; thin-fat ramp by the fat thickness (orange-pink `#C47C56` from 0.2 mm, full fat from 1.2-5.5 mm);
a baked mask (vessel share, fat share) raises the cavity floor in vessel crevices (0.72) and across the fat edge (0.85), so
no dark outline and no black crevice; muscle micro-pebble removed (H11 b), atria +-3.5 % (H11 a); great vessels
`#DCCCB0` adventitia, pink patches, a sparse vasa-vasorum web, folds, caval and pulmonary veins `#B3918C` (H7 d, e);
veins (H4) `#57232F` crown / `#63293A` flanks, flattening 0.8, raised (not sunk in fat), tortuosity 0 in grooves and
<= 0.25 diameter elsewhere, SCV ends on the CS terminal part, CS end radius 0.014, inferior LV vein added; the great
cardiac vein runs UNDER the groove fat between s 0.5 and 0.95 (H3 a, the deep variant). Extras: `avoid` (visible vein
centrelines, D1-D3), `pose`, `sil`, `fatpal`.

Program and loader (`Bio_HeartModel`, one program, uniform-gated):
- `seedHeartSpots(g, lad, avoid)`: rejects centres within 0.011 + r + 0.004 m of any `avoid` line (H3 b); candidates
  now 4 points per triangle (tessellation-independent); choice is deterministic farthest-point (2-3 spots as fit). The
  procedural heart passes D1-D3 (its tree has no veins). Both hearts now get 2 spots (before the rule change 2).
- Vessel band (4) and caps (5): COLOR_0.r = fade (0 drawn .. 1 gone), excluded from the contraction weights; the
  fragment discards by the same stable object-space dither as the dissolve. Procedural vessels carry 0 (unchanged).
- With the maps the great vessels above the pericardial reflection are satin (gloss 0.3, no film); below unchanged.
- `heart-glb.js`: `HEART_GLB_URL` = E-003 (upright); `HEART_E002_URL`, `HEART_E003S_URL` dev only; pose pitch from
  `extras.pose` (`pose.rotation.set(-pitch, -yaw - showLeftBorder, tilt, 'YXZ')`), `api.pitch`.

## Method

Fast loop: scratch Workbench previews of the field (surface nets, region colours) and scratch measurements of the radius
function and the field box (never in the repository). Then full bakes (2048^2, about 2.5-3 min) and captures with
`bash tools/shot.sh` (`?dev=u01-heart-e002`: E-002 left, E-003 right; sheets `cols=proc,e002,e003` and
`cols=e003s,e003`; `?dev=u01-heart-ab`: procedural vs the current baked heart). Fat hue sampled on the close-up
(7 x 7 px windows). Set verified alone in a fresh worktree of HEAD c7a126e: `bash tools/check.sh` and
`npm run build:prod`. Decided before looking: better = H1-H7 acceptance met on the sheets, no state broken, bytes and
triangles inside the limits; worse = any bake artefact or seam, spots < 2, a state broken.

## After

| Metric | E-003 upright (ships) | E-003 stand (dev) | E-002 |
|---|---|---|---|
| Triangles `Heart_Geometry` / slice | 11,968 / 720 | 11,990 / 720 | 11,998 / 720 |
| Vertices | 8,439 | 8,665 | 8,695 |
| High-poly | about 5.24 M triangles | same | 5.07 M |
| GLB | 224,268 B | 228,160 B | 223,956 B |
| Maps (512^2 WebP q 80) | 42,398 + 63,810 B | 48,734 + 68,876 B | 48,696 + 69,086 B |
| GLB + maps (limit 376,235) | **330,476 B** | 345,770 B | 341,738 B |
| Programs / draws per heart | `Bio_HeartModel` only / 1 (+1 cut) | same | same |
| Spots | 2 | 2 | 2 (procedural 2) |
| Box (F6), true cm | 9.9 x 12.1 x 7.2 | 9.9 x 12.0 x 7.2 | 10.0 x 11.7 x 8.1 |
| Determinism | two bakes: identical SHA-256 for all three files | - | - |

Bytes, production build (fresh worktree, HEAD c7a126e + this set): `dist/assets/models` holds only the three E-003
upright files (E-002 and E-003s excluded by `DEV_ONLY_ASSETS`). Headset path by the rule of `tools/perf.sh --prod` (all
files but source maps, `dev*` / `emulator*` / `boot-preview*` chunks and generic-trigger models): **2,190,889 B**
(includes `41.chunk.js` 10,293 B whose reachability I did not resolve without the stats graph); with the preview chunk
(release projection) 2,346,845 B. Both under 2,400,000 B. `perf.sh --prod` itself was not run (it also runs state
measurements against the shared dev server).

Maps 1024^2: not re-tested (E-002 showed no gain at the seat; the byte room is now 45 kB; the brief allows it only on a
clear lean-in gain).

Fat colour (H2), sampled lit and terminator fat on `close-e003` (8 windows): hue 26-36 degrees, saturation 0.26-0.56;
never above 48 (no olive).

Captures (960 px JPEG): `docs/research/evidence/E-003/`

| View | File |
|---|---|
| Pair E-002 (left) / E-003 upright (right) | `pair-e002-e003.jpg` |
| Close-up fov 16, E-003 | `close-e003.jpg` |
| Close-up fov 16, blocked + overlay + locator (H12) | `close-blocked-locator.jpg` |
| Close-up fov 16, back (H4) | `close-back.jpg` |
| Sheets 1-4 (columns procedural / E-002 / E-003) | `sheet1-front-left.jpg`, `sheet2-back-blocked.jpg`, `sheet3-spots-scar.jpg`, `sheet4-cut.jpg` |
| Stand vs upright (E-003s / E-003), sheets 1, 2, 4 | `sheet1-stand-vs-upright.jpg`, `sheet2-stand-vs-upright.jpg`, `sheet4-stand-vs-upright.jpg` |
| Seat; pair blocked + overlay + locator | `seat.jpg`, `pair-blocked-overlay-locator.jpg` |
| Emulated XR rest / blocked + overlay + locator | `xr-rest.jpg`, `xr-blocked-overlay-locator.jpg` |
| A/B scene: procedural vs current baked | `ab-proc-e003.jpg` |

All captures OK, 0 console errors, 0 network messages (XR: the known IWER warning only).

## Desktop verdict (agent)

Better than E-002 on every bio item I could check at 960 px: the RV fat is one lobulated field with an orange-pink thin
edge and no fingers, hook or outline; the LV front and RV middle read as red muscle; the fat is warmer and less lemon;
the cut shows a straight diaphragmatic side with a pointed acute corner; the right auricle is a broad pouch over the
aortic root's right edge, the left a notched hook at the PT's left; the great vessels read as matte adventitia, not
plastic; inside the locator ring only the LAD (and D1's origin) shows; spots 2 on the LV front clear of every vessel.
The upright presentation reads like the front view of a heart in the body, with the vessels leaving upward.

Honest limits / open items:
1. The dithered fade of the continued vessels reads as a sandy stipple on desktop (1.1 mm object-space cells); on the
   headset it may shimmer. Alternatives if it fails: a screen-space ordered (Bayer) dither, or shorter continuations
   ending in a soft dark collar instead of a fade. Device check.
2. Back close-up: a small bright foil-like artefact where the coronary sinus meets the crux, and the fading descending
   aorta stipples across the back of the LV in the back view. Fix next: bake-cage check at the CS end; route the
   descending aorta further back.
3. Veins on the RV front (anterior cardiac veins) are now raised and round but still read as thin dark lines at fov 16;
   bio H4 acceptance needs their look on the headset.
4. Apex: blunter than E-002 but the left view still shows a fairly pointed LV tip.
5. The procedural heart (lesson fallback) does NOT have the new silhouette, fat or upright pose (only the D2/D3 move and
   the spot rule); heart-model.js `ventRadius` and the slice constants are unchanged.
6. Left-auricle hook angle and the visible length (bio H6 b: 60-120 degrees, 2.5-4 cm true) were set by eye in previews,
   not measured.

## What the room layout (xr) and the procedural fallback must change (not done here)

- Room / xr (`src/scenes/u01-room.js`, `src/bio/room.js`, owners lesson-designer + xr-interaction-engineer): to show the
  upright heart, load `createHeartModelsGLB()` (async, same API) instead of `createHeartModels()`; the pose pitch comes
  from the GLB. The upright heart with its vessels is taller (bounding box about 0.46 x 0.51 x 0.32 m vs 0.39 x 0.44 x
  0.35 m on the stand): re-check the stand height, the elevation (HEART_LAYOUT.elevation 4), the gap to the cutaway and
  the seat sight lines; replace the visible rod by a thin, nearly invisible mount (the rods are room geometry, not mine);
  re-check the S0-04 target plane and the locator anchor in world space (the locator object follows the pose
  automatically). `showLeftBorder` 15 may be reduced for a straight front view (owner / xr decision).
- Procedural fallback (`heart-model.js`): either retire it once the GLB is adopted, or mirror the E-003 silhouette
  (the acute ridge and flat face in `ventRadius`, then re-derive `SLICE` constants and re-check territory, spots, scar
  and the S0-04 target), the continuous fat and the pose pitch (one pitch value in `createHeart`); its vessels would need
  the same continuation and a fade value in `color.r`.

## Follow-up after D-034 and bio E-003 review (2026-12-05, cell-lookdev-artist)

Inputs: D-034 (owner put the upright heart into the lesson), open items 1-5 above, bio review
`docs/reviews/bio-2026-12-05-E003-heart.md` (PASS-WITH-FIXES; E3-1, E3-4 .. E3-7, E3-9 .. E3-11 are art's).

Changes (no new program, no new draw, same triangle class):
- E3-1 / open items 1-2, vessel ends: `heart.py --vend cap` (default): every continued great vessel ends in a clean cut
  end (cut square, wall ring `#A9A195`, matte cap `#BFB8AC` set 4 mm in, no red, no dark lumen, no film); no fade, no
  dither. Onward lengths a little shorter than the fade bake: arch branches 1.6x the stub (was 2.2x), SVC to room y
  0.37, IVC to 0.01, RPA to -0.34, LPA one point beyond the stub, pulmonary veins 0.6x, the descending aorta ends level
  with the left atrium's lower edge (no longer across the back of the LV). The program's fade path stays for
  `--vend fade` bakes and reads 0 on the shipped file.
- E3-5 / open item 2, the foil at the crux: cause found - the raised coronary sinus stood up to 18 mm (model) above the
  surface, the bake's rays start 6 mm out, so they started INSIDE the vein tube and baked its inner faces (inverted
  normals). Fix (`--vfix 1`): no vein crown above 4.8 mm (veins sink by the excess: the sinus lies down in the posterior
  groove), the sinus end sinks into the right atrium's wall, every vein end domed. Crop `fu-crux-crop-2x.jpg`: no
  metallic glint; a dark crevice with the crux vessels remains (true contact shadow under the pulmonary veins).
- E3-4 / open item 3, anterior cardiac veins: 1.35x wider, round (0.95), crown `#6B2C3C` blending into the muscle at the
  flanks, and UNDER the groove fat where they cross it (by the fat share on the surface). `fu-close-e003.jpg`: no line
  on the fat; on the muscle one faint round vein. Whether it still reads as a crack at fov 16 on the headset: bio /
  device check.
- E3-9 / open item 4, apex: profile exponent 0.62 -> 0.54 (`--apex`). `fu-left-noroom.jpg`: rounded LV tip. Box (F6)
  10.0 x 12.1 x 7.2 cm true (limits 10.4 x 7.2; breadth was 9.9).
- E3-6, right auricle: base `#6E2931` -> `#701923`, film -0.3 on the auricles, a third mask channel (auricle share)
  raises the cavity floor to 0.75 there. MEASURED lit (fov-16 front without room, `fu-front-noroom.jpg`, 9 x 9 px
  means): `#7C3F42`, `#78393C`, `#7B3D40` (before: `#7A464A`, `#774144`); hue 357-358 inside the target's 353-5, R inside
  `#6A..#7E`, but G and B 6-12 levels above the target's top (`#7E3329`): the room's fill and sheen lift every lit colour
  (the myocardium renders `#7D3830` for its `#8E3A2F` target), and a further albedo step moved the lit G by only about 4
  levels. The dark band under the auricle's lower edge (`#3D1416`) is the down-facing contact shadow, not a lobe crevice.
  Not passed by measurement on G; bio to judge. The tip points up toward the aorta and reaches its right edge; the RCA
  origin shows below it.
- E3-7, left auricle (measured on the centreline of `LAU1`, heart.py, 3x model -> true): tangent turn 103 degrees,
  base-mid-tip interior angle 114 degrees (target 60-120: PASS); centreline 5.4 cm, with the end lobes 6.5 cm, the part
  in front of the left atrium (z > -2 cm model) 4.4 cm true - 0.4 cm above the 2.5-4 cm visible-length band unless the
  trunk hides that much (not measured on screen). Not shortened in this pass. `fu-front-left-noroom.jpg` (turn -35): the
  LM division and the LAD origin at the trunk's left edge are not covered.
- E3-10 / H10: ART_BIBLE X-28 and the K.3.3 Veins row now carry the review's exact text; the arteries row says natural
  pale red; `uArteryPaint` only with a visible label; heart-glb.js tags `clarity-tint` only while the paint is above 0
  (at rest `other-magnification`, `model-animation`). K.3.1 / K.3.9 record E-003 upright as the lesson heart (D-034).
- E3-11 / D-034 mount: the steel rods (11 mm, satin steel, bright) and the 16 cm square foot are replaced in
  src/bio/room.js by `HEART_MOUNT`: a 5 mm post in Mount Gunmetal `#3C434B` on the satin instance (reads as dark metal,
  no red) on a round graphite foot 10 cm across, standing 6 cm behind each heart anchor on the line from the eye,
  entering the heart from below (room y 1.296 at D 2.0, 4.4 cm under the anchor) and ending at the anchor height inside
  the mass (`mountCheck` in the dev report: topInside true at rest and in the cut pose; visible stretch from the table
  0.55 m, all of it below the heart's silhouette and against the navy dado; foot edge at z -2.03, table far edge -2.10).
  It is not at the IVC end (the IVC ends at the right atrium's lower left; the post is 6 cm behind the anchor at the
  centre). Parametric: default anchors = xr's `heartGroupPoint(key)` (src/core/room-layout.js, D 2.0, group yaws
  -15.67 / +17.33); `createModelRoom({ heartAnchors })` takes others, and `room.setHeartMounts([healthy.group.position,
  patient.group.position])` moves both mounts ONCE after `fitHeartGroup` (rewrites the mount vertices of the satin and
  graphite meshes, re-paints Atlas A's contact shadows: one upload at set-up, never per frame; tested with `hd=0.15`).
- xr follow-ups (coordinator, after xr's layout commit 52636f3): HEART_LAYOUT.distance 1.8 -> 2.0 (heart-model.js);
  the cut form (uCut on) discards the vessel bands 4 and 5, so no great vessel spreads past the cutaway's ends or into
  zone M (`fu-pair-cut-mount.jpg`); same program, one more term in an existing discard.
  Thinner than every great vessel and every artery seen on the front; the septal origins (3.4 mm true diameter at 3x)
  and the smallest vein ends are thinner: a 3 mm post would be 1.4 px on the headset (15.2 px/deg at 1.88 m), so 5 mm
  (2.3 px) stays until the device check. Room triangles 1,172 (+0 draws; the satin instance already existed).

Numbers (shipped `heart-e003*`, bake of 2026-12-05 ~23:05):

| Metric | Follow-up | First E-003 |
|---|---|---|
| Triangles `Heart_Geometry` / slice | 11,986 / 720 | 11,968 / 720 |
| Vertices | 8,635 | 8,439 |
| Caps (triangles) | 552 (all 12 vessel ends) | none on the faded ends |
| GLB + maps (limit 376,235 B) | 227,184 + 47,720 + 67,254 = **342,158 B** | 330,476 B |
| Programs / draws per heart | `Bio_HeartModel` / 1 (+1 cut) | same |
| Spots | 2 | 2 |
| Box (F6), true cm | 10.0 x 12.1 x 7.2 | 9.9 x 12.1 x 7.2 |
| Determinism | two bakes: identical SHA-256 for all three files (glb `5d57ef9d...`, a `2e4c2c44...`, n `df4990f8...`) | two bakes identical |

Captures (960 px JPEG, `docs/research/evidence/E-003/`, new names; the first set kept): `fu-close-e003.jpg` (fov 16
front), `fu-close-back.jpg` (fov 16 back), `fu-crux-crop-2x.jpg`, `fu-pair.jpg`, `fu-seat.jpg`,
`fu-sheet1-front-left.jpg`, `fu-sheet2-back-blocked.jpg` (columns procedural / E-002 / E-003), `fu-front-noroom.jpg`,
`fu-front-left-noroom.jpg`, `fu-left-noroom.jpg` (room hidden, `room=0`), `fu-pair-cut-mount.jpg` (cut pose: the post
still inside), `fu-before-seat-steel-rods.jpg` (the seat before the mount change). All OK, 0 console errors, 0 network
messages.

Still open: E3-3 (spots and scar at the seat in the upright pose; xr / lesson-designer, `showLeftBorder`); E3-6 G channel
(above); E3-7 visible length 4.4 cm; the ACV and the mount on the headset (DC: a faint vein must not read as a crack; a
2.3 px post must not shimmer or break up).

## Device check (owner)

Queue rows to be added by the main session (DC-xxx): `https://<Mac LAN IP>:8081/?dev=u01-heart-e002` (E-002 left,
E-003 upright right; `right=e003s` for the stand version; `beat=1`). Look at: the vessel fade (stipple / shimmer), the
wet film on the new fat field while beating, whether the fat edge reads as soft, the veins on the RV, frame time with
both hearts textured.

## Verdict + decision

Agent verdict: ADOPT E-003 upright as the lesson heart after bio checks H1-H7 / H12 on these sheets (and the new
presentation), render checks bytes and the fade cost, and the device check above; then the room owner swaps the heart in
`u01-room.js` and the fallback question is decided. Decision: the owner / main session (not yet made).
