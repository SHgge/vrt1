# Render-cost review of `docs/art/ART_BIBLE.md` (T-004 Wave C)

Reviewer: quest-render-engineer. Written 2026-12-03 14:30 +0800. Reviewed: `docs/art/ART_BIBLE.md` as committed in
9877cd3 (draft), against `docs/agent/PERF_BUDGET.md` (rewritten the same day, uncommitted when this was written),
`docs/research/R3-realtime-techniques-quest.md` (fact-checked), `docs/lesson/SCENES.md` and
`docs/research/S1-kinematic-flow-model.md` (draft, parts A-H).

What this review is: a cost review on paper. NOTHING here was measured on a headset, and no build was run for it. Every
figure is arithmetic on the art bible's own counts or a hypothesis taken from R3 or the budget. The device runs that can
confirm or replace each figure are named (M1-M7 and the sweep groups A-G are defined in PERF_BUDGET part G). The review
does not judge science (biomedical-content-expert) or look (the artist); where a cost finding touches either, it says so.

Units: triangles and draws are written `per eye / per frame` (per frame = 2 x per eye; `renderer.info` counts per
frame). 18.3 px per degree = 20 x 1,680 / 1,832 is R3's hypothesis for the eye buffer at scale 1.0, unread on a device.

## Verdict

APPROVE-WITH-CHANGES (cost). No blocker.

The lighting, haze and transparency model is the cheap one R3 recommends and needs no change of principle: one lamp
and one hemisphere term, no shadow map, no environment map, no full-screen pass, cells and wall opaque and depth-written,
softness from fog and alpha-to-coverage, glow from materials. The art bible states its own cost conflicts honestly
(F.7). The changes below are about four things: the population it calls "the scene" is the budget's P100 tier, which is
allowed only after a device sweep; several counts are missing from its cost rows (outlines, controllers, UI canvases,
Scene 0 stills); the level-of-detail convention as written spends the near mesh in the wrong place; and the thinning
figures on which the label depends are too small by a factor of about six.

Ten major findings (1-10), seven minor ones (11-17). All can be met inside the art direction as written; none asks for a different
look. The one that may change what the student sees is finding 1 (half the cells by default) with finding 6 (what the
label then says).

## Findings

Severity: blocker = GATE 1 cannot approve the document as it stands; major = must be changed in the document or decided
before the vertical slice; minor = correction or condition.

### 1. MAJOR - The default population is half of what the sheets draw (D.1 item 5, D.2, D.3, D.11, E.1, part F, F.7)

Cost reasoning. ART's Scene 1 is 295 k / 590 k triangles. The only web guidance found is "200-300 k" with no unit
(R3 CL-38); read per frame, 590 k is twice its upper end. R3's own figure (300 k per eye) is a hypothesis its
fact-check tells us to hold with a half-size table ready, and the one relevant measurement is a warning (un-culled
instancing cost a Quest 2 a third of its rate, CL-14). The budget therefore defines three tiers by one multiplier k on
every cell class and the clot, and makes the middle one the default until the sweep reports:

| Tier | k | Scene 1 working view | Scene 2 worst | Scene 3 replay | Ceiling |
|---|---|---|---|---|---|
| P100 (ART as drawn) | 1 | 296 k / 591 k | 280 k / 559 k | 211 k / 422 k | 300 k / 600 k |
| P50 (DEFAULT) | 0.5 | 182 k / 363 k | 210 k / 421 k | 161 k / 322 k | 215 k / 430 k |
| P25 (floor; must still be a correct, labelled picture) | 0.25 | 125 k / 249 k | flow hidden while the cut-away is open: 141 k / 283 k | 136 k / 272 k | 150 k / 300 k |

Arithmetic (per eye, k triangles): Scene 1 = fixed 67.3 (common 40 + wall 24.8 + scan plate 2.5) + k x 228.3 (red
216.0 + platelets 10.7 + white 1.6). Scene 2 worst = 141.3 + k x 138.2. Scene 3 replay = 110.8 + k x 100.4.

Required change. Part F and F.7 state every cost row for the three tiers, with P50 named as the default until E-R3-02.
Every sheet's "wrong if" list must hold at P50 and at P25 (white cells in Scene 1: 8 / 4 / 2). Experiment L-2 gets a
quarter-population option beside "half", and is judged on the P50 picture first: at P50 the scan zone holds about one
red cell per cubic metre (S1 H.3), and whether that still reads as blood decides `tier_min` in the budget's rule B.3.
P100 is switched on by the sweep result and by nothing else.

### 2. MAJOR - The "half-size fallback" halves only the red cells and breaks the count ratio (D.1 item 5; Scene 1 cost row; F.7 row 4)

Cost reasoning. ART's 187 k is 108 (red, halved) + 11 (platelets, NOT halved) + 2 + 2 + 24 + 40. That leaves 340
platelets for 2,725 red cells = 1 : 8.0, where ART D.2 itself gives about 280 platelets for 5,450 red cells = 1 : 19.5
by ratio and 340 with the labelled near-wall excess (1 : 16). E.1's first rule ("the count ratio holds among the drawn
cells") is broken by the fallback as costed. Scaling every class: 67.3 + 0.5 x 228.3 = 181.5 k.

Required change. One multiplier for red cells, platelets, white cells, activated platelets, fibrin segments and trapped
cells. Row "1 half-size fallback" of F.7 becomes 182 k / 363 k with about 2,900 instances (2,725 + 170 + 4).

### 3. MAJOR - "Level of detail is static ... by the distance of its lane" puts the near mesh in the wrong place (D.0 conventions; D.1 item 5; E.1 zones)

Cost reasoning. A lane runs 40 m across the view (S1 B.3). A lane that passes within 3 m of the eye is within 3 m
only for about 6 m of its length: 6 / 40 = 15 %. If an instance keeps one mesh for its whole lane, as D.0 says, then of
the 250 near-mesh instances only 250 x 0.15 = 38 are in the portrait zone at any moment; the other 212 x 288 = 61 k
triangles per eye (28 % of the 216 k) are spent on cells 3-20 m away, where D.1's own table says 80 or 12 triangles are
enough, and the portrait zone holds 38 / 114.8 m^3 = 0.33 cells per m^3 instead of 2.18. Holding 2.18 per m^3 with
lane-static tiers needs 1,667 near instances = 480 k triangles per eye.

The flow note already solves this (S1 G.2): each mesh owns a window ALONG the lane, a cell is handed from one mesh to
the next in the same frame with identical position and pose, and every submitted instance draws exactly one cell.

Required change. D.0 adopts S1 G.2's wording: detail by the cell's distance along its lane, exact hand-over, no
collapsed or hidden instances inside a mesh's `count` (budget D.3, condition 2). Consequence for look-dev: the near to
middle hand-over happens at about 3-4.2 m from the eye in clear view, NOT "where the haze already hides it" as D.0
says (the haze starts a few metres out and ends at 20 m). A 288-triangle disc becoming an 80-triangle decagon at
about 55 px across is the visible risk; it is experiment L-7 / E-R3-04 and it needs the headset (pops in motion). If it
shows, the remedy is a larger full-detail window (S1 G.2 keeps an 8 m variant: a third more near instances for the same
density), paid for from the far mesh, not a cross-fade.

### 4. MAJOR - The clot has no smaller form, and the thread geometry can be cheaper (D.11; Scene 3 cost row)

Cost reasoning. ART's replay state is 210 k per eye at every tier (clot 114.4 = activated platelets 600 x 44 = 26.4,
fibrin 3,000 x 10 = 30.0, trapped cells 400 x 80 = 32.0, passing platelets 250 x 48 = 12.0, mound 6.0, dark mass 8.0).
With the scaled part (100.4) on the same multiplier: 211 / 161 / 136 k per eye at P100 / P50 / P25.

Thread width: one pixel at 3 m is 3 m x tan( 1 / 18.3 degree ) = 2.9 mm, so a true thread of 2-4 mm in the scene is
0.7-1.4 px wide, as D.11 says. A thread survives 4x MSAA as a continuous line from about 3 px: 8.6 mm at 3 m (2 to 4
times true thickness), 14.3 mm at 5 m (4 to 7 times). A 14 mm thread at 3-5 m is 3-5 px wide: five sides cannot be
told from three.

Required change. (a) D.11 gives clot forms for P50 (300 / 1,500 / 200 / 125) and P25 (150 / 750 / 100 / 63), and L-10
judges the reading order "pale, threads, red" on the P50 form. (b) Fibrin segments beyond 3 m are three-sided prisms
(6 triangles): 3,000 x 6 = 18 k instead of 30 k at P100; the five-sided form only on the scan plate. (c) Growth is by
raising `count` over instances sorted by birth time (S1 G.3 does this), never by submitting unborn segments at zero
length. (d) The labelled thickness factor N of L-6 is chosen from the arithmetic above, then judged on the headset
(shimmer under MSAA and foveation cannot be seen in a capture).

### 5. MAJOR - The true-density moment as drawn is the lesson's worst fill case and is not tiered (E.3; F Scene 1; part J question 7)

Cost reasoning. Triangles: shell 163.7 (310 x 288 + 930 x 80) + platelets and white cells 3.5 + backdrop 2 + common 40 +
scan plate 2.5 = 212 k / 423 k with the wall not submitted (ART's 232 k keeps the 24.8 k wall although the shell hides it). At P50
that is more than the working view (182 k), so the "few seconds" moment would be the heaviest state of Scene 1.

Fill: the shell is 0.36 m deep and the sight path in real blood is about 0.12 m, so a line of sight crosses about 3
cells before the backdrop: up to 4 layers shaded per pixel over the whole forward view if the order is wrong, about
1.0-1.5 if the instances are sorted near to far (first layer, then the 930, then the backdrop, wall and flowing meshes
off). Whole-view opaque overdraw at arm's length is exactly what a tile-based GPU pays for in full.

Required change. (a) The moment may never be the heaviest state: its triangle count stays at or below the working view
of the tier in force. At P50 that means a shell limited to the opening the cockpit shows (about 140 x 100 degrees:
632 cells, 83 k; state 130 k / 259 k). (b) Wall and flowing meshes are not submitted while the lever is held; the
buffer order is near to far. (c) The layout of 1,240 non-intersecting discs is not solved in the headset at load: it is
computed offline from a seed and shipped as a table (1,240 x 7 floats = 35 kB), because load time is budgeted (5 s).
(d) It is shown only if sweep group F HOLDS (F1 = the shell as drawn, F2 = the reduced shell); otherwise the still
picture of S1-07's skip state. At P25 it is the still picture.

### 6. MAJOR - The thinning figures behind the label are too small by about six times (E.1; D.1 item 6a; part J, biomedical question 4)

Cost reasoning. "1 real cell in 47 / 175 / 810" comes from R3 Q2 2d, which placed the three tiers inside one viewing
cone. The population surrounds the seat and fills a slab 40 m long. With the instance counts unchanged, S1 D.2 derives
for the same 250 / 1,200 / 4,000: 1 of 287 in the scan zone (114.8 m^3 x 625 = 71,750 real cells for 250 drawn), 1 of
1,190 at 3-8 m, 1 of 6,440 at 8-20 m. A cross-check with plain spheres round the eye gives the same order: the region
within 3 m above the wall is about 113.1 - 24.4 - 1.8 = 87 m^3, x 625 = 54,300 cells for 250 drawn = 1 of 217. At the
default tier P50 the label reads about 580 (Scene 1) and about 960 (Scenes 2-3); at P25 about 1,100 and 2,000 (S1 H.3).

Required change. E.1 and D.1 take the thinning from S1 (one formula, N defined on the scan zone, read by the label at
run time: the tier and the governor change it). No fixed N is drawn into a texture or a sheet. ART's preference in
E.1, "thin evenly out to 8 m", cannot be bought: even thinning at the scan-zone density over the middle region needs
about 3,660 middle-mesh instances (417 from the near lanes + 93.08 m^2 x 16 m x 2.18 = 3,247), three times the 1,200
allowed. A cost-neutral way to raise the
drawn density, for the artist and xr-interaction-engineer to decide: an opaque back hull on the cockpit. If nothing
behind the seat can be seen, the rear part of every region is not populated; with the forward 200 of 360 degrees kept,
the same instances give 1.8 times the density, or the same density costs 44 % fewer triangles. Not assumed in any
budget number.

### 7. MAJOR - "Common = 40 k triangles and 25 draws" is not reachable with what exists (D.14 item 5; part F header)

Cost reasoning. The Phase 0 shell, counted on the Mac in emulated XR (QA review of T-001): 28 to 54 draws per frame
= 14 to 27 per eye, with a placeholder cockpit of a few meshes, ONE panel and two controller models; the models alone
are about 20 draws per eye when both are in view and 6.5-9 k triangles per eye. D.14 adds four instrument plates, a
screen, the label strip, shutters, a scale rod, a lamp housing and glass strips; SCENES adds outlines, tick marks and
hint markers. The budget's allowance is 30 draws per eye for all of that: cockpit 8, UI plates and screens 6,
controllers and rays 8, lesson overlays 6, glass strips and veil 2.

Required change. D.14: static cockpit parts merged per material (at most 8 draws); the instrument canvases in ONE
texture atlas on one or two meshes; the label strip one mesh. Controllers: merged after loading or replaced by a
simple procedural handle (xr-interaction-engineer; budget open point 4). Part F's "common" becomes 40 k triangles and
30 draws per eye.

### 8. MAJOR - Scene 2 is over the draw-call target (D.6-D.9; F Scene 2; F.7 item 3; part J question 2)

Cost reasoning. With common at 30 and the content as the sheets list it, the worst state of Scene 2 is 30 + 20 + 2
reserve = 52 / 104, over the design target of 50 / 100 and inside the hard ceiling of 70 / 140. Each draw is issued
twice (no multiview in r165), and its main-thread cost on this headset is unknown until sweep group D.

Required change. The 20 content draws assume ALL of these merges, which the sheets must state: cut-away slabs one mesh
(not 3); crystals and calcium one instanced mesh; foam cells one instanced mesh; platelets one mesh and white cells one
mesh in Scenes 2-3 (no near and far variants: 105 and 2 instances); far wall ring and closing shell one draw; LDL halos
one instanced draw. Scene 2 stays flagged in the budget until c_draw is measured.

### 9. MAJOR - Outlines, tick marks and cue markers are in no cost row (D.2 item 3; D.10 item 4; SCENES S1-06, the scan candidate, hints)

Cost reasoning. S1-06 outlines "every platelet" and gives each a tick mark: 170 to 340 objects. As separate outline
meshes that is 340 draws per eye; as a post-process outline it is two or more full-screen passes at 5.9 megapixels per
frame, which the budget forbids (0 passes). The scan candidate, the 2 s cue on the cap and the hint outline are single
objects.

Required change, to be written into the sheets as the technique: (a) population highlight = a rim-colour uniform of
the cell material family (0 extra draws, 0 extra triangles; the platelets brighten at their silhouette); (b) tick marks
= one instanced quad mesh (1 draw, 2 triangles each); (c) single-object outline = an inverted hull of that one object
(at most 1.3 k triangles, 1 draw), cyan, unlit, fogged; (d) UI outlines are drawn into the canvas. No stencil, no
post-process. The budget counts these in "lesson overlays" (6 draws, 6 k triangles per eye).

### 10. MAJOR - Texture memory: the ceiling now exists; three items in the document do not fit it as written (part F rows; Scene 0; D.14; F.7 item 4)

Cost reasoning. Budget E.4: 96 MiB resident for the whole lesson (a hypothesis: the tab's memory limit is not
published), 24 MiB of art textures per scene accepted, Scene 0 as an exception at 40, no texture side above 2,048.

- Scene 0 stills. "Two resident at a time" means uploading an 8 MiB picture during the session at a dial press: a
  texture upload of that size is a visible hitch (the budget's rule: 0 uploads in steady state, small redraws only).
  All four stills are resident from boot: 4 x 2,048 x 1,024 x 4 B = 32 MiB WITHOUT mipmaps. Mipmaps are not needed: a
  backdrop 140 degrees wide shows 2,048 / 140 = 14.6 texels per degree, under the eye buffer's 18.3, so the picture is
  always magnified.
- How the stills are made (part J question 12). Not through an ordinary render target: in r165 a render target that
  is not the XR target is written linear, without tone mapping, in 8 bits, which bands in the dark haze, and it
  compiles a second variant of every program used. The stills are rendered to the canvas before the session starts
  (same output transform as the headset frame, so the same programs: it doubles as shader warm-up) and copied into
  their textures.
- UI canvases are outside ART's rows but inside the ceiling: the launch panel alone is 2,048 x 1,024 x 4 B = 8 MiB (10.7 MiB
  if it carries mipmaps). The budget's per-scene rows carry them.
- Label strip, D.14: 1,024 x 128 px. If the strip is about 1.2 m long at 0.9 m from the eye, one texel is 1.17 mm =
  0.075 degree: 13.4 texels per degree at its centre, under the eye buffer's 18.3, for the smallest text in the lesson.
  Required: 2,048 x 256 with mipmaps (2.67 MiB) or two 1,024 halves. The strip lies well below the gaze line, in the
  zone fixed foveation renders coarsest: its legibility is a device check at the chosen foveation (budget part C sets
  0.5 in the artery scenes).

Required change. Part F states art textures per scene against 24 MiB (Scene 0: 40) with the four stills resident;
D.14 gives the label strip 2,048 x 256; the "who renders the stills" answer below is adopted.

### 11. MINOR - Fog patch and depth reddening (B.2 haze; D.1 item 3; D.4): approved with conditions

One patch of the fog chunk, installed by the render module before the first compile; distance is radial and computed
per fragment (per-vertex distance is wrong on 12-triangle discs and on the large wall triangles); the two-colour tint is
one extra `mix` and one dot product. "Cells redden a little faster than the fog" is the same function with a strength
uniform per material family, not a second code path. Hand-written materials include the same chunk. Cost hypothesis:
under 0.3 ms per frame over the whole view; sweep stage C3 bounds it (unlit, no fog).

### 12. MINOR - Exposure needs a tone-mapping operator to exist (B.3)

In r165 `toneMappingExposure` does nothing while `renderer.toneMapping` is `NoToneMapping`, and changing the operator
later recompiles every program. "One exposure constant per scene" therefore requires `CustomToneMapping` from boot
(body: colour x exposure; the soft shoulder is added in the same place if L-12 asks for it). UI materials stay
`toneMapped: false`. Budget part C row 5.

### 13. MINOR - Wall (D.5): bake the relief, state the texel density, two sums

- The near relief is baked into vertex positions and normals at load (the wall does not move; in Scene 2 it changes
  only under the age dial, with the flow hidden). No formula and no texture fetch per vertex per frame: on a tile-based
  GPU the vertex shader runs for binning and again for shading (R3 CL-07).
- Anisotropy 4 on the wall textures if `webgl.threeCapabilities.maxAnisotropy` >= 4 (device report); else 2.
- Texel density is not stated. If the 1,024 px pattern spans the 8 m patch, that is 128 texels per metre: at 2 m one
  texel is 7.8 mm = 4.1 px, so cell borders drawn in the texture are soft bands inside 3 m. Either the pattern repeats
  at 4 m or less (256 texels per metre: 2 px per texel at 2 m; the repeat must then pass "tile repeat not findable"),
  or inside 4 m the borders come from the displaced geometry and its normals. Decide in L-5.
- Sums: wall 12.8 + 8 + 4 = 24.8 k (written "about 24 k"); plaque interior 8 + 4 + 3.6 + 2 + 4.8 = 22.4 k (written
  "about 30 k"). The budget keeps 30 as the allowance.

### 14. MINOR - Morph targets on the hero cap (D.9, D.10): approved, two not three

"Intact" is the base mesh, so two targets (split; flap lifted) are enough. In r165 on WebGL2 morph data is a texture
read per vertex: about 3,000 vertices x 2 targets x 2 reads (position, normal) x 2 eyes x 2 passes = 48,000 reads per
frame, negligible. Conditions: hero cap at most 6 k triangles; targets created before the first render (a morph
variant is its own program and must be in the warm-up list); morph normals on, or the flap shades flat.

### 15. MINOR - Satin metal without an environment (D.13): stock material will not do it

With a metallic stock material and no environment map, the diffuse term is zero and a hemisphere light adds only
diffuse irradiance: the stent would be black except for the lamp's highlight. Use a hand-written satin material with an
analytic two-colour reflection (the fill's two colours looked up along the reflected view direction, about ten
instructions, no texture). Plan B, if look-dev rejects that: one small static reflection texture set on the tool
materials only (`material.envMap`), never `scene.environment` (which would enter every material's program).

### 16. MINOR - Soft edges (D.6 item 3, D.10 item 3, D.14 shutters)

Flap edge: `alphaTest` with `alphaToCoverage` (opaque list, depth-written). Cut-away wipe: a moving clip position with a
one-pixel alpha-to-coverage edge; not a fade (4x MSAA gives five coverage levels: a fade would band) and not
`alphaHash` on a surface this large (its noise crawls in stereo). Shutters: no alpha at all, their edges are geometry.
All of it depends on how the headset resolves coverage in the XR framebuffer (E-R3-07, device-only), so ART's swap
under a dim stays as the fallback.

### 17. MINOR - Small items

- Blended layers that can cover the whole view: ONE (the fade veil), not "at most two" (B.2). Glass strips are narrow.
- Contact cue (B.2): as written it is a loop over hero positions on every wall fragment. Use up to 8 small decal quads
  in one instanced draw, or cap the loop at 4 and keep it in the near-patch material only.
- LDL halos (D.7): 200 additive quads of about 15 x 15 px = about 45,000 px per eye, 1.5 % of one eye buffer (2.96 megapixels). Accepted,
  one instanced draw, near beads only.
- The 2,000 additive points of D.4 (real-speed shimmer): accepted for the three seconds; one draw; point size inside
  `webgl.limits.ALIASED_POINT_SIZE_RANGE` (device report).
- `dithering` on the wall and haze-covered surfaces: accepted (a few instructions).
- Far disc: 12 triangles on a disc 8 px wide at 20 m and 20 px at 8 m. Small triangles are the most expensive kind
  under MSAA; they are in the budget, and they are the first thing the governor trims (most hazed first).
- Eye height above the wall: E.1 implies about 1.6-1.85 m (floor 0.5 m above the wall plus a seated eye), S1 uses
  1.2 m. The scan-zone volume and N depend on it: the two documents must agree.
- Scan-plate copies: `InstancedMesh` with count 1 of the highest tier, so they share the cell programs.

## Answers to the 14 questions of part J (for quest-render-engineer)

1. Unit. Both are written, per eye / per frame; the binding number is PER FRAME because that is what `renderer.info`,
   the device reports and the tools print. "300-500 k" is withdrawn. Three tiers: 600 k, 430 k, 300 k per frame. Yes:
   the half population (P50, every class halved) is the default until E-R3-02.
2. Draw calls. "About 100 per frame" is a design target, not a wall: hard ceiling 140 per frame until measured, then
   the measured rule of budget G.4. Scene 2 at 104 is a flagged exception that depends on the merges of finding 8.
3. Texture ceiling. 96 MiB resident for the whole lesson; 24 MiB of art textures per scene is accepted (Scene 0: 40);
   no side above 2,048; everything generated at load, nothing uploaded in steady state.
4. Fog patch and tone mapping. The render engineer owns both chunk patches (`src/render/`), installed before the first
   compile; the artist owns the constants (colours, distances, curve shape). One soft-shoulder curve is acceptable;
   `CustomToneMapping` is on from boot in any case (finding 12); L-12 decides the shoulder, on the desktop.
5. Programs. One hand-written family; target 8 cell programs, 40 for the whole lesson (budget E.3), every one compiled
   behind the loading overlay before the VR button is enabled. The warm-up list is budget E.3; the still pictures are
   rendered in the same step.
6. Alpha. Alpha-to-coverage for the flap edge and the wipe edge; no alpha for the shutters; hashed alpha not used on
   large surfaces; all pending E-R3-07 on the device, with the swap under a dim as fallback (finding 16).
7. True-density shell. Not as drawn. Acceptable only reduced to at most the working view's triangles, with wall and
   flow not submitted, ordered near to far, and only if sweep group F holds; otherwise the still picture (finding 5).
8. Wall relief. Neither a formula nor a fetch per frame: displaced once at load into the vertex buffer. Anisotropy 4
   where the device offers it (finding 13).
9. Morph targets and growth. Yes to morph targets, two of them, on a hero cap of at most 6 k triangles (finding 14).
   Yes to birth-time growth, by `count` over birth-sorted instances; 3,000 segments only at P100 (1,500 at the default
   tier), three-sided beyond 3 m (finding 4).
10. Culling. The budget assumes `frustumCulled = false` and 100 % of the instances submitted. Sector culling is not a
    design assumption: a front and a back group per mesh, tested on the CPU against the frustum, is adopted only as
    headroom, and only if sweep stage B1 shows the load is vertex-bound. It never raises the tier (looking sideways,
    both groups are in view).
11. Foveation. The shell's 1.0 is not the lesson's setting: 0.5 in the artery scenes, 0 in the still text scenes
    (0, 4, 5) and the calm view, changed only under a fade. Whether pale cells and the paving shimmer at 0.5 cannot be
    answered on paper or on the Mac: E-R3-08 on the headset.
12. Stills. At boot, behind the loading overlay, before the VR button is enabled, by the render module (one function
    that renders a scene the artist's code builds, to the canvas, and copies it to a texture). All resident; nothing is
    rendered to a texture during the session (finding 10).
13. Metal. Lamp plus hemisphere fill is not enough for a stock metallic material. First choice: analytic two-colour
    reflection in a hand-written satin material. A tiny static reflection texture on the tool materials only is
    allowed as plan B (finding 15).
14. Render order. Compatible. The order is written in budget part C note 4 as explicit `renderOrder` values (cockpit
    first, then hero and near cells, middle, far, wall, backdrop shell; then blended items; UI last), because r165
    sorts opaque objects by material before depth and does not sort instances at all.

## Look-dev experiments L-1 to L-12: desktop or device

"Desktop" = `bash tools/shot.sh` captures can decide it. "Device" = the question cannot be closed without the Quest 3S.

| # | Desktop decides | Device needed for | Render note |
|---|---|---|---|
| L-1 | shape, colour relation, the unlabelled "what is this?" test | the final answer: pale on pale on the LCD, stereo | no cost question |
| L-2 | coverage share, N from counts, readability of three classes at P100 / P50 / P25 | which tier runs (the sweep, M4); comfort of the flow | this IS the budget's tier decision; judge P50 first |
| L-3 | the look of the four terms | their cost | folded into sweep stage C3 (full shader against unlit): no separate device run |
| L-4 | tier borders, wrap-around, gradient steps in a capture | banding and black level on the LCD | cost bounded by C3 |
| L-5 | pattern, repeat, colour, texel density (finding 13) | flatness in stereo within arm's reach, glare | needs the baked-relief variant, not a per-frame one |
| L-6 | continuity of a thread at 18.3 px per degree (use this figure, not 20) | shimmer under MSAA and foveation | choose N from finding 4's arithmetic first |
| L-7 | frame-by-frame capture across the hand-over | pops in motion and in stereo: DEVICE, and it is now a clear-view hand-over at 3-4 m (finding 3) | highest look risk of the LOD scheme |
| L-8 | card legibility (arithmetic at 18.3 px per degree) | students | no cost question |
| L-9 | thin-cap tint | alpha-to-coverage in the XR framebuffer (E-R3-07) | no hashed wipe on a large surface |
| L-10 | reading order of the three stages, on the P50 clot | cost of the segments: covered by the sweep (triangles), no separate run | three-sided threads |
| L-11 | coverage of the view by the cockpit; panel sight lines | comfort; distracting reflections | add the back-hull option (finding 6) |
| L-12 | clipping share; whether a shoulder is needed | brightness comfort | desktop decision; operator is on from boot either way |

Device runs that the art needs before the vertical slice, in order: M1 (`?xrinfo=1`: eye-buffer size replaces the
18.3 px per degree used above), M4 (the sweep: the tier), then L-7, L-6, L-9, L-5, L-1 on a slice build.

## What R3 says is expensive on a tile-based GPU, checked against the document

Nothing the document asks for is on R3's forbidden list. Items to watch:

- Blended layers over large areas (R3 rec 9, Q9): each is paid per pixel with no early rejection. ART has only the fade
  veil (one full-view layer, accepted), glass strips (narrow), halos and specks (small). Limit: one full-view layer.
- Full-screen passes (rec 5): none asked. Post-process outlines would be one: finding 9.
- Vertex work is paid twice per eye (CL-07) and nothing is culled inside an instanced mesh (CL-14): the deformers of
  D.1 item 4 (cup bend, crease, analytic normals) run on every near-mesh vertex in both passes. Keep them on the near
  mesh only, as D.1 says; the flow note's lane arithmetic is the larger term and is measured by sweep stage C4.
- Textures read in the vertex shader: only the morph data of the hero cap (finding 14). The wall relief must not be
  one (finding 13).
- `discard`, alpha test and alpha-to-coverage materials defeat part of the hidden-surface work: kept to the flap edge
  and the wipe edge; never on a cell or wall material.
- MSAA and many small triangles: the far discs and the fibrin threads (findings 4, 17). MSAA itself is cheap only if
  the headset resolves it in the tile, which depends on a value nobody has read (CL-39; M1 reads it).
- Anisotropic filtering on the wall: 4 at most; it multiplies texture reads on the largest surface in view.
- Fog: one `mix` per fragment; the patch adds a few instructions (finding 11). Accepted.
- Lights: one directional and one hemisphere term, evaluated once in a hand-written material: the cheapest lit model
  there is. A third light, a shadow map or an environment map are budget violations that `tools/perf.sh` will assert.

## Changes requested in ART_BIBLE.md (for cell-lookdev-artist; the reviewer did not edit the document)

1. D.0 conventions: detail level by distance along the lane with exact hand-over (S1 G.2); no hidden instances (finding 3).
2. D.1, D.2, D.3, D.11, E.1, part F, F.7: three tiers by one multiplier; P50 the default; rows per eye and per frame
   (findings 1, 2, 4).
3. E.1, D.1 item 6a: thinning from S1's formula; no fixed N in art (finding 6).
4. E.3: the reduced shell, wall off, offline layout, sweep condition (finding 5).
5. D.2, D.10 and the scan conventions: the outline techniques of finding 9, with their cost.
6. D.14 and part F: common = 40 k triangles and 30 draws per eye; merged cockpit; instrument atlas; label strip
   2,048 x 256 (findings 7, 10).
7. D.6-D.9 and Scene 2: the merges of finding 8.
8. Scene 0: four stills resident, no mipmaps, made on the canvas before the session (finding 10).
9. B.2: one full-view blended layer; contact cue as decals. B.3: operator on from boot (findings 12, 17).
10. D.5: baked relief, texel density, sums. D.9-D.10: two morph targets. D.13: analytic reflection (findings 13-15).
11. Part H: L-2 with a quarter option and P50 first; L-6 at 18.3 px per degree; L-7 for the clear-view hand-over;
    L-11 with the back-hull option.

## Not verified

Everything. No figure in this review comes from a headset. The shell counts quoted in finding 7 were taken on a Mac in
headless Chrome with an emulated session (QA review of T-001) and are counts, not speeds. The r165 behaviours cited
(render targets written linear and without tone mapping; exposure unused without an operator; opaque sort order; morph
data as a texture; hemisphere light as diffuse only) were read in the installed three.js source, not run for this review.
