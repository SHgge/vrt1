# ART BIBLE (owner: cell-lookdev-artist)

Status: DRAFT for GATE 1 - written 2026-12-03; science review by biomedical-content-expert and cost review by quest-render-engineer received, both APPROVE WITH CHANGES.
Revised 2026-12-03 after the science review and the render-cost review
Status of this file: parts A-J revised. The reviews judged text and numbers only; no look in it is approved, no figure is measured, and the revision itself has not been re-reviewed.
Follow-up of 2026-12-03 (T-004 step 10): the UI_RULES rulings (380bd76, its J.6 and J.8) are applied and every OPEN-UI
point is closed or moved to J.2; pixel sizes use the MEASURED eye buffer (about 15.2 px per degree horizontally and
13.3 vertically straight ahead, PB C note 1 and open point 15), not R3's 18.3; the stage of wall work is 4.2-6.1 m
(UI-17) with the nearer forms of A.4; the M4 outcome (PB D.1, D.2) replaces "until the sweep". Marked "(T-004/10)".
Update 02 (2026-12-07, T-008, D-036): part V adds the bright minimal room, the transparent standing body with its
vessels and the life-size E-003 heart, the zoom levels by fades, and the red-cell ride; V.0 lists what it amends. Round 1,
not reviewed.
Update 01 (2026-12-05, T-007, D-018 / D-019): part K adds the model room, the cutaway LAD model, the two hearts and the
magnifier lens, and lists in K.0 which earlier rules it supersedes or amends (D.12 Scene 0 heart, F Scene 0, G, I).
Part K revision 2 was read by biomedical-content-expert (`docs/reviews/bio-2026-12-05-U01-round2.md`, rulings C-1..C-3,
A-1..A-10; D-025); revision 3 applies those rulings (tag (R3)). Not reviewed for cost since revision 2. Revision 4 (tag (R4), T-007 Wave C fix round, 2026-12-05): the lens
content as built (K.4.6: back patches, the cap in section, scale bar, cell zones; bio visual B3, QA M-7), Scene 4's tools at
40x (K.2.8), the build kit's bins and pieces and the build plan on the model (K.2.5 state 15, K.2.11; bio B4), the heart
spots never with NOTE.note.34 (K.3.3, K.3.5, K.3.6, X-32; bio m-6). Not yet re-reviewed.

Reviews applied: `docs/reviews/bio-2026-12-03-ART_BIBLE-S1.md` (findings SH-01 to SH-05, AB-01 to AB-23, its answers 5.1 to
5.4) and `docs/reviews/render-2026-12-03-ART_BIBLE.md` (findings 1 to 17), with `docs/agent/PERF_BUDGET.md` (binding),
`docs/research/S1-kinematic-flow-model.md` (lanes, windows, the thinning formula), `docs/lesson/SCENES.md` part I.4 and
`docs/reviews/lesson-2026-12-03-UI_RULES.md` LD-26. A sheet or part marked "rev. 2026-12-03 (science / cost review)" was
changed by them. Section and sheet ids are unchanged; A.3, X-15 to X-22, L-13 and the palette rows marked "new" are additions.

No look in this document is approved and none is proven. Desktop screenshots (`bash tools/shot.sh`) and the headset decide
later. Shapes and sizes come from `docs/content/FACTS.md` and are not the artist's to change. Triangle counts, instance
counts, distances, angles, hex values and texture sizes are design figures of this document; every one of them is a
HYPOTHESIS until a device check, and is marked "(hyp.)" where it stands alone. Nothing here was measured on a headset.

How to read the citations (rev. 2026-12-03):

- `[F-xxx]` = row of `docs/content/FACTS.md` (174 rows when this was written). The science review bound every research
  claim this document used to a row (its section 5.4). Only the row id is cited: the wording of a row may still move
  (the review's amendments A-1 to A-22 were being applied by the owner of FACTS). Where this document repeats a number,
  the row wins.
- `[OPEN-n]` = a statement the first draft took from a research report and for which NO FACTS row exists (list below).
  It may guide look-dev; it may not reach a student as a fact, a number or a label until a row exists.
- `[R1 A-xx]` = reference image row of `docs/research/R1-blood-and-wall-appearance.md` (link only, licence with it).
- `[R3 rec n]`, `[R3 CL-xx]`, `[R3 Qn]` = real-time technique; `RC-xx`, `RU-xx`, `UI-xx` = rules of
  `docs/agent/UI_RULES.md`; `[R5 Lx]` = a look rule of the comparable-products report (not a fact); `PB x.y` = part of
  `docs/agent/PERF_BUDGET.md`; `S1 x.y` = part of the flow-model note; `Q-xx` = design default in
  `docs/agent/BACKLOG.md`; `Sx-yy` = step in `docs/lesson/SCENES.md`.
- Triangles and draw calls are written `per eye / per frame` (per frame = 2 x per eye). The per-frame number binds (PB A).

The 11 citations with no FACTS row (science review 5.4), all OPEN:

| Tag | Statement | Used in | Status |
|---|---|---|---|
| OPEN-1 | In scanning electron microscopy a red cell is smooth, featureless and matte | B.2, D.1 | look guidance only |
| OPEN-2 | In a clot the platelets are fused into lumpy masses | D.2, D.11 | look guidance only |
| OPEN-3 | Colour key of R1: fibrin colour; calcium "white to cream"; the stain colours; "X-ray pictures are greyscale shadows"; platelets and white cells "colourless to greyish" (only F-025, Unverifiable) | C.1, C.2, D.2, D.3, D.11, D.13 | pale and unlabelled only; stain colours withdrawn (AB-06) |
| OPEN-4 | Stent build (laser-cut tube, crowns, links, flat struts), stent alloy; guide catheter "about 2 mm" (only F-126, Unverifiable) | C.3, D.13 | no number on screen |
| OPEN-5 | Core "often old blood" and the core's exact colour; foam cells "bright red with a fat stain" | D.8, D.9 | old blood NOT shown (AB-05); the rest not used |
| OPEN-6 | Borders of lining cells are seams, not gaps (agrees with F-071) | D.5 | look guidance only |
| OPEN-7 | "Contacts are chance, not a hunt": holds for cells carried in the blood only; inside the wall a macrophage does crawl toward what it takes up (F-073) | D.7, D.8 | applied to the blood only |
| OPEN-8 | "Most particles touch the wall and leave, a few stay": authored, in line with F-072 | D.7, D.11 | authored |
| OPEN-9 | The lymphocyte's round nucleus "nearly fills the cell" (F-022 says "round nucleus" only) | D.3 | drawn as "round"; the share of the cell is an art estimate |
| OPEN-10 | The region of heart muscle fed by the lesson's artery (FACTS coverage FN-04) | D.12 | NOT drawn (AB-08) |
| OPEN-11 | A scar forms "later" (no duration in F-128) | D.12 | label "Later", no duration |

Limit of this draft that must not be hidden: the writer of the first draft and the writer of this revision could read the
reference pages as text only and did NOT look at the pixels of any reference image; neither did the science reviewer.
"What it really looks like" below is taken from FACTS and R1. The first time pictures meet pictures is the side-by-side
sheet of each structure in Phase 2.

Direction: "intravital microscopy meets high-end medical animation" - film quality, not cartoon. There is no light inside
the body, so the light is a declared artistic choice, the same in every scene (part B).

## A. Look target (rev. 2026-12-03, science / cost review)

### A.1 In one paragraph

The student sits in a dark, still observation cockpit just above the inner wall of a coronary artery, magnified until one
red cell is about 15 cm across, the size of a small plate `[F-143, F-144]`. The wall is the ground: a pale, wet,
milky-white pavement of long spindle-shaped cells that all point along the flow `[F-035, F-037]`. It curves up ahead like
the floor of a wide valley and dissolves into haze. The stream is the sky `[R5 L1]`: pale, soft discs tumble past at
every angle, small grey lenses and a rare pearl-coloured ruffled ball among them, and with distance they redden and
dissolve into a still red haze that stands for the cells the lesson removed so that the student can see
`[F-011, F-147, F-148]`. Once in the scene the student sees what was removed: the true-density step is a fixed part of
Scene 1 at every tier (E.3). Nothing is blue, green or purple unless a labelled laboratory dye is switched on. Yellow appears only
where there is fat `[F-094]`; grey-white and then dark red appear only where there is a clot `[F-107]`. One lamp, carried
by the cockpit, lights everything; the picture never claims to be a photograph and says so on screen.

### A.2 The pictures the jury should remember

Distances and angles in this part follow from A.3 and are hypotheses until a capture exists.

Picture 1 - "First look" (Scene 1, step S1-01 just after the time dial reaches slow motion; the first 60 seconds).

- Foreground: the dark graphite sill of the cockpit across the whole lower edge of the view and its two raised shoulders
  in the lower corners (RC-04). Nothing is written on it. The caption, the label strip and the control bar stand on the
  UI shell above the sill (UI_RULES zones); they are not part of this document's picture.
- Near (0.75-3 m): one red cell about 1.2 m away, three-quarter view, pale peach with a lighter dimple and a deeper rim,
  a soft bright edge where the lamp grazes it; a few more at every orientation, one bent, one creased.
- Mid-ground (3-8 m): some dozens of discs crossing the view from one side to the other at a pace the eye can follow
  (RC-05); among them small grey lens-shaped platelets, one for every twenty discs `[F-015]`; perhaps one pearl-grey
  ruffled sphere about as wide as a disc `[F-020]`. Behind them, straight ahead, the wall pavement rises: it is 7 m away
  at the lower edge of the world window and 8.4 m away at eye level, its low nuclear bumps catching the lamp.
- Far (8-20 m): the wall goes on rising and loses itself in haze about 17 degrees above eye level; discs are small
  flecks that take on the red of the haze. Above that, and to both sides along the stream, there is only still red
  haze `[R3 rec 6]`. No far wall is visible: the opposite wall is 60 m away `[F-145]`.
- Light: one lamp from above and behind the student's right shoulder, pointing forward and down; soft fill from below
  (the pale wall throws the lamp light back up) and a dim red glow from the stream side.
- Dominant colours: milky ivory low in the window, turning rose and then red with distance; deep red above; peach
  cells between. Instrument cyan only on the UI.
- Tiers (T-004/10; PB D.1 after DC-020): P100 is the DEFAULT tier, P50 the first fallback, P25 the floor. At P100
  this picture has about 760 discs of all sizes in one eye's view (S1 D.2), some sixty at full detail, and the label
  reads N about 310; at P50 half of that. Whether it reads as blood is experiment L-2 (P100 first, then P50, then
  P25) and is not known.

Picture 2 - "Inside the wall" (Scene 2, step S2-05 at dial mark 4). Redrawn at an honest scale (AB-03, D.6, D.9).

- In the world, at cell scale (T-004/10, the DEFAULT accepted by the coordinator and routed to SCENES: the window block of A.4 form (b), 4.0 to
  5.0 m ahead in the world window, standing still while the flow is hidden; the in-wall notch at 7 to 11 m is the
  alternative; a WT cut cannot show this depth): a clean-edged block of
  wall 2.5 m wide along the stream, lifted out and labelled as lifted. On top the intact milky lining, a line
  thinner than a platelet is wide. Under it the ivory fibrous cap at its TRUE thickness, about 1.1 m `[F-086]`. At its foot
  the first yellow of the core: a dull yellow paste with glassy needle and plate crystals `[F-080, F-081]`; bubbly
  butter-yellow foam cells at the shoulder end `[F-075]`. The lower edge of the block is drawn as a broken line with a
  tick ladder: the plaque goes on below it, about 16 m further at this mark (S1 F.2; science review W-11). No muscle is
  in this picture: it lies far below. A red cell drawn beside the cut is about 30 px across at 4.5 m.
- On the map (read-out slot, and as the figure page of the reveal), at its own magnification with the digits on its
  frame (X-10): the whole artery cut across, three layers, the whole yellow lens of the plaque, the rose band of the
  muscle layer pushed OUTWARD, away from the channel `[F-085]`, and a small cyan frame that marks how little of it the
  wall window shows.
- Far: still haze (the flow is hidden while the age dial runs).
- Light: the same lamp; the cut face is lit flat like a specimen, the yellow has a soft thickness tint.
- Dominant colours: ivory and milk above, yellow at the foot of the window; on the map ivory, yellow, rose and linen.

Picture 3 - "From crack to clot" (Scene 3, steps S3-04 to S3-05).

- Mid-ground (T-004/10: 3.0 to 4.0 m on the SIDE SLOPE of the deposit, A.4 form (c), at least 3 m away as RC-15 asks,
  the flap moving across the view; in the wall target zone at 4.2 to 6.1 m if the seat cannot stand beside the slope):
  the shoulder of the plaque rises like a low pale hill with yellow showing through where the cap is thin. At the shoulder a tear: a thin torn flap, pale yellow
  paste with crystal glints behind it `[F-099]`. On the tear a lumpy grey-white mound of platelets `[F-107]`; fine pale
  threads run through and round it; downstream of it the mass turns dark red where discs are caught in the threads.
- In the read-out slot: the scan plate with a smooth lens and a spiky ball side by side, then the still copy of the
  fibrin net (D.11).
- Far: still red haze.
- Light: the same lamp; the pale mound is the brightest thing in the picture, the red clot the darkest.
- Dominant colours: ivory, a little yellow, grey-white, dark red.

Picture 4 - "All of them" (Scene 1, step S1-07; a FIXED part of Scene 1 at every tier, SH-01; part E.3). Either the
still shell of red cells that closes the view within arm's length while the student holds the button, or, where the
device does not allow the shell, the still picture of the same thing on a figure page with its foot (scale bar and
its own magnification, UI-31; E.3). One of them always runs: the FULL shell at P100 and P50, the picture form at P25
(the reduced shell is withdrawn: S1); the picture form is built at every tier as the fallback. This is the only picture in which red comes from overlap `[F-008]`.

### A.3 What every composition in this document assumes (new, rev. 2026-12-03)

The reviews found that the first draft and the flow note disagreed on where the eye is. That is settled:

| What | Value | Source | Status |
|---|---|---|---|
| Design eye E | (0, 1.20 m, 0) in the seat frame; every student's eyes are placed there | UI_RULES, Definitions | BINDING |
| Eye above the wall | y_eye = 1.20 m: the floor of the seat frame lies ON the wall surface | S1 B.2 and table B.2a; F-150 | BINDING |
| Hull | A RIDGE along the stream, closed down to the wall: top 1.95 m above the wall (1.20 + the 0.75 m keep-out), slope at most 0.5 along the stream, narrow across it (at eye height it ends within 1.0 m of the eye line). No blood passes beneath the seat; nothing hovers. A rule of the flow, not a drawn object: the drawn cockpit lies inside it | S1 B.2a, E.7 (ruling C-07); UI_RULES A.2, UI-15 | BINDING (S1 confirms the ridge against its lift rule: UI_RULES J.7 item 9) |
| Cockpit floor | On the TRACKED floor under the student's real feet. The difference to the wall (eye height less 1.20 m: -0.10 to +0.60 m) is a deeper or shallower hull skirt below the sill, never in view | UI-15 | BINDING |
| UI shell | Radius 1.25 m round E; everything read or pressed is on it | UI_RULES, Definitions | BINDING |
| Sill and console | Nothing to read and nothing to press on them | UI-42; SCENES I.4; review LD-26 | BINDING |
| Zone bounds on the shell | FINAL (UI_RULES zone table, 380bd76). World window W: yaw at least -21 to +21, elevation -3 to +17. Caption, standard task layout: -3.5 to -12.5. WALL-WORK layout (UI-17): caption at the upper place +4.5 to -4.5, and the WALL TARGET zone WT below it, yaw -21 to +21, elevation -5.5 to -12.5 (wall 6.1 to 4.2 m away), free of every panel, label and control. Full panel (read step): +9.5 to -12.5. Instrument slots S: yaw 22-30 each side, -3.5 to -12.5. Monitor M: yaw 22-30 on the read-out side, +6 to -2.5. Label strip L: -13.5 to -18. Progress flank F: yaw 22-30 on the right, -13.5 to -18 (the left twin stays empty). Control bar C: yaw -24 to +24, -19.25 to -23.75; teacher mark yaw -28.5 to -25.5. Inside the forward 60 degrees no cockpit structure above -25 (UI-43) | UI_RULES zone table, UI-17, UI-43, UI-44 | BINDING |
| Eye-buffer density | Straight ahead about 15.2 rendered px per degree horizontally and 13.3 vertically; more towards the edges (17.2 at 20 degrees off-axis horizontally). Every px figure in this document uses 15.2 unless it says otherwise; a line that runs HORIZONTALLY on screen is about 13.6 px per degree thick at the wall target's elevation | PB C note 1 (MEASURED inputs, M1) | BINDING for arithmetic; legibility stays a device check |

The first draft's "cockpit floor about half a metre above the wall" (an eye 1.6 to 1.85 m above the wall) is WITHDRAWN.
It contradicted S1, F-150 and the scan-zone volume behind the thinning label, and a floor that hovers with blood passing
beneath the seat is not compatible with the hull rule (C-07). There is no hover in any form: a "hover" could only be a
taller hull, and the ridge above is that hull. What this document assumes (each a hypothesis for the composition
owners where it goes beyond the binding rows):

1. The wall is the floor the cockpit stands on ("wall as floor": S1 B.2, UI-15, the same 8.4 m at eye level). A
   standing or taller student changes nothing outside: E is placed 1.20 m above the wall (UI-02) and the skirt below
   the sill takes up the difference to the tracked floor (table above).
2. Seat-forward is across the stream (RC-09); the flow crosses the view from one side to the other (RC-07).
3. The tube has a radius of 30 m `[F-145]`, so the wall curves up ahead. Derived for a sight line from E at yaw 0
   (circle of radius 30 m whose lowest point is 1.2 m under the eye; arithmetic of this revision, confirmed by
   UI_RULES UI-17; S1 B.2 gives 8.5 m at eye level by an approximation). "Grazing" is the angle between the sight
   line and the wall surface: a flat feature on the wall is shortened by its sine.

   | Elevation of the sight line | It meets the wall at | Grazing | What is there on the UI shell (final zones) |
   |---|---|---|---|
   | -25 degrees | 2.6 m | 30 degrees | top of the forward sill |
   | -21 degrees | 3.0 m | 26 degrees | behind the control bar: wall at 3 m is never seen on the floor wall (UI-17) |
   | -12.5 degrees | 4.2 m | 20 degrees | lower edge of the caption (standard) = lower edge of WT (wall-work layout) |
   | -9 degrees | 5.0 m | 18.5 degrees | middle of WT |
   | -5.5 degrees | 6.1 m | 17 degrees | upper edge of WT |
   | -3 degrees | 7.0 m | 16.5 degrees | lower edge of the world window |
   | 0 degrees | 8.4 m | 16 degrees | - (behind the upper caption place in a wall-work step) |
   | +8 degrees | 13.3 m | 18 degrees | - |
   | +16.6 degrees | 20 m (haze complete) | 23 degrees | upper edge of the world window is +17 |

   Along the stream (yaw 90 degrees to either side) the wall is flat and reaches the haze limit 3.4 degrees below eye
   level.
4. Consequences, stated plainly. (a) Straight ahead, almost the whole world window has WALL behind it, hazed more and
   more with distance; pure haze begins about 17 degrees above eye level and at the sides. The first draft's "milky
   ivory in the lower third, red in the upper two thirds" and "cells are mostly seen against the dark haze" do not
   hold for the central view. (b) In the standard task layout the nearest wall straight ahead is 7.0 m away. Work ON
   the wall (the wall window of Scene 2, the tear of Scene 3) uses the wall-work layout of UI-17 and stands 4.2 to
   6.1 m away, or one of the nearer forms; A.4 gives the sizes and the look rules. The first draft's 3-6 m and the
   first revision's 7-11 m are both WITHDRAWN.
5. This document is written for "wall as floor" only. With the wall behind the seat Picture 1 would lose the
   pavement and the stages of Scenes 2 and 3 would have no place in the window.

### A.4 Stage distances, sizes in pixels, and the nearer forms (new, T-004/10)

Where work can be seen (UI-17): in the standard task layout, wall from 7.0 m on; in the WALL-WORK layout, the wall
target zone WT, 4.2 to 6.1 m ahead, a strip of floor wall about 3.5 m wide and 1.9 m deep seen at a grazing angle of
17 to 20 degrees (flat features shortened to about a third in height); wall at 3 m is behind the control bar and is
never seen on the floor wall. Anything that must be seen nearer or larger is one of the forms (a) to (c) below.

Sizes in rendered pixels, straight ahead, at 15.2 px per degree (PB C note 1; R3's 18.3 gave 20 % more). Scene sizes
from `[F-144]` and the sheets. In parentheses: a line that runs horizontally on screen at the wall target's elevation
(13.6 px per degree). Words used below (art estimates, hyp., judged by L-6 and L-7 on the headset): under 5 px a DOT
(presence, colour and motion only, no shape); 5 to 10 px a BLOB (round against long, nothing more); from about 20 px a
SHAPE (dimple, lens, ruffles). A thin object reads as a continuous LINE under 4x MSAA from about 3 px wide.

| Object (scene size) | 2.0 m (reference: nearer than any stage) | 3.0 m (form c near; the cell block) | 4.0 m (form c, far) | 4.2 m (WT, near) | 5.0 m (WT, middle) | 6.1 m (WT, far) | 7.0 m (window foot) | 11 m (old stage, far) |
|---|---|---|---|---|---|---|---|---|
| Red cell, 15.6 cm | 68 | 45 | 34 | 32 | 27 | 22 | 19 | 12 |
| White cell, about 15 cm | 65 | 44 | 33 | 31 | 26 | 21 | 19 | 12 |
| Platelet lens, 7.2 cm wide / 2 cm thick | 31 / 9 | 21 / 6 | 16 / 4 | 15 / 4 | 12.5 / 3.5 | 10 / 3 | 9 / 2.5 | 6 / 1.6 |
| Activated platelet ball, 4.8 cm (spikes thinner, not resolved) | 21 | 14 | 10.5 | 10 | 8 | 7 | 6 | 4 |
| LDL bead, 2 cm | 8.7 | 5.8 | 4.4 | 4.1 | 3.5 | 2.9 | 2.5 | 1.6 |
| Fibrin thread at the 2 cm cap | 8.7 | 5.8 | 4.4 | 4.1 (3.7) | 3.5 (3.1) | 2.9 (2.6) | 2.5 | 1.6 |
| Fibrin thread, true 3 mm | 1.3 | 0.9 | 0.7 | 0.6 | 0.5 | 0.4 | 0.4 | 0.2 |
| Lining cell, 0.8 m long | 344 | 231 | 174 | 165 | 139 | 114 | 99 | 63 |

What follows. (1) In WT a red or white cell is a SHAPE (22 to 32 px); a resting platelet is a pale lens-shaped blob
(10 to 15 px wide, 3 to 4 thick); an activated platelet is a lump whose spikes do not resolve; an LDL bead is a DOT at
every WT distance; a fibrin thread at the science cap is at the line limit (2.6 to 4.1 px; 3 px needs 14.5 mm at
4.2 m, 17.2 mm at 5 m, 21 mm at 6.1 m, so a 2 cm thread is a line nearer than about 5.8 m, or 5 m if it runs
horizontally). (2) A cut into the floor wall inside WT shows at most 0.77 m of depth below the lining (no sight line
in WT is steeper than -12.5 degrees; a far face at 6.0 m shows 0.73 m): enough for the lining and a fatty streak just
under it, NOT for the 1.1 m cap and the core beneath it. (3) The stage of the first revision (7 to 11 m) made a bead
and a thread 1.6 to 2.5 px: withdrawn. (4) The width cap of fibrin (2 cm, AB-17) stays; legibility comes from
distance (the forms) and contrast, never from width.

The nearer forms of UI-17 and their look rules (which form each step uses is the lesson-designer's choice; the
recommendation table closes this part):

(a) STILL COPY on the scan plate or a figure page. Scan plate: the read-out slot, 8 x 9 degrees (about 150 px wide at
yaw 26, where the buffer gives about 18.8 px per degree, before foveation). Figure page: a picture of up to 40 x 9.6
degrees with a button row, 40 x 14.9 without (about 600 x 130 or 600 x 200 px), drawn into the panel's own
1024 x 512 canvas (UI_RULES C.2a, J.8).
- Rendered from the SAME meshes, materials and lamp as the world (no separate illustration style); still; rendered at
  boot, or once under a still panel or the opaque glass, never per frame.
- A stated virtual camera. Whenever its scale differs from the strip's, the picture carries the FOOT of UI-31 (scale
  bar and the picture's own magnification, computed by the build; 1.8 degrees high inside the picture), the scale bar
  drawn for the depth of the main object, and the strip's note says that the magnification differs (UI-52).
- Smallest drawn sizes: a bead 8 px or more, with its halo; a thread at the cap 4 px or more; the TRUE-thickness
  thread of D.11 only on a figure page, at a scale where one ninetieth of a red cell is 3 px or more (the red cell is
  then 270 px or more across: shown cropped or edge-on).
- An enlarged object on a still copy (the LDL bead) has another enlargement than in the world: the picture states
  its own exaggeration factor (X-07) next to its foot, computed by the build.
- Moments side by side are allowed (several beads, each at another moment of the same path), because many cross at
  once; nothing moves in the picture; at most 2 callouts (UI-46).
- Scan-plate copies (about 150 px): the platelet lens and the spiky ball, the catching thread, and the fibrin NET
  (S3-04, and S3-03 on routes without S3-04; D.11). Every line on a plate (thread, outline) is at least 0.15 degree
  wide (UI-80), about 3 px there.
(b) LIFTED BLOCK: a still exhibit of wall at the SAME magnification as the world, lifted out of the wall into the world
window and labelled as lifted (X-23). It is not a picture and needs no foot.
- It appears and leaves only under a world fade (UI-08, UI-10). It never rises, flies or grows towards the student
  (RC-09, RC-15), and it is never shown during a wall-work step (the upper caption place would cover it): the caption
  stays at its standard place.
- While it is in view the flow is NOT submitted (the time-lapse state, or time stopped with the populations hidden):
  no lane passes through it and S1 needs no lift rule for it. The haze and the wall stay.
- Inside the world window (yaw within 21 degrees, elevation -3 to +17) and at least 1.5 m from E (RC-11). Sizes:
  CELL BLOCK (SCENES I.8 B, S2-04: the four swallows), 2.8 to 3.2 m from E, about 1.5 m along the stream and 1.0 m
  of true depth below the lining, tilted about 30 degrees towards E so that the lining and the cut face are both
  seen (28 x 19 degrees at 3 m): the macrophage about 41 to 47 px, its four Lipid Yellow droplets about 7 to 8 cm
  (about 23 px; art estimate, X-12), a red cell beside the cut 45 px.
  WINDOW BLOCK (the DEFAULT for S2-05 / S2-06, accepted and routed to SCENES, whose I.8 B said "none"),
  4.0 to 5.0 m from E, 2.5 m along the stream, 1.5 m of TRUE depth (19 degrees high at 4.5 m: it fills the height of
  the world window), its cut face nearly square to the line of sight (a red cell beside it 27 to 34 px, a foam cell
  2 to 4 times that). A LINING BLOCK at about 2 m for one bead is NOT used: S2-03 shows the bead on figure pages.
- The lining on top keeps the world's alignment: spindles along the stream, the stream's direction the same as in the
  world. The cut faces are lit flat like a specimen, with a thin bright bevel; the lower edge of the window block is
  the broken edge with the tick ladder of D.6. The place it was lifted from carries a cyan outline wherever that place
  is in view.
- Cost: a block IS the wall-window mesh of D.6 (at most 6 k triangles, 1 draw; one block at a time, never with the
  WT cut); the macrophage and its droplets are the CPU-moved hero instances of D.8 (no new draw).
(c) SIDE SLOPE of the deposit (Scene 3): the seat stands beside the deposit, so that its slope rises ahead into the
world window.
- Cross-section (S1 F.2a, E.7): a HEALTHY ARC of wall round the seat; the deposit's lateral margin 2 to 3 m ahead
  (2.5 m as drawn here); its side slope rises at most 1.46 (55 degrees); the core and its cap are EXTENDED along the
  vessel to the seat's station (an authored extension of the 9 mm core of `[F-080]` into the upstream shoulder,
  X-12), so that the face carries a real cap with the core under it; the tear sits on the cap's lateral shoulder on
  that face. As F.2 first stood, the wall 4.2 to 6.1 m ahead was only 5 to 10 micrometres thick there (no cap): the
  WT fallback therefore needs the same extension.
- Geometry with the margin at 2.5 m (arithmetic of this revision): the face rises from the wall at 2.5 m to 0.9 m high
  at 3.0 m, 1.8 m at 3.6 m, 2.5 m at 4.0 m out; seen from E it spans elevation -6 to +17 at 3.0 to 4.2 m of distance,
  and the line of sight meets it at 38 to 62 degrees (seen nearly face-on, not shortened to a third as WT is). The
  rest of the mound fills the far view.
- Layout: form (c) steps keep the caption at its STANDARD place (-3.5 to -12.5), so the face is the world window
  (-3 to +17): the tear and the capture lie 3.1 to 4.2 m away (RC-15 asks for 3 m or more). If a step keeps the
  wall-work layout, its target sits ABOVE the upper caption: 3.5 to 4.2 m, elevation +5.5 to +16.
- Lanes glide over the slope by S1's relief term (H_dep, E.7), driven by the SAME plaque function the drawn wall uses;
  the drawn face may not depart from it by more than a red-cell width, or cells would sink into it or float above it.
- The flap opens along the stream, across the view: the motion of every flap vertex is at least 60 degrees from the
  line to E. The clot grows on the slope at 5 degrees per second or less (RC-11).
- Sizes there (3.1 to 4.2 m): a red cell 44 to 32 px, a platelet lens 20 to 15 px, an activated ball 13 to 10 px
  (spikes still read on the scan plate), a thread at the 2 cm cap 5.6 to 4.1 px: a line. L-6 judges the thread here
  first.
- The seat station is S1's: a station inside a narrowing needs the slower factor of UI-16 (K of 14,150 or more inside
  the 29 % narrowing) for any step that shows flow; during the replay (S3-03 to S3-05) the flow is hidden anyway.

The form per step is SCENES' (its part I.8 B, c67724c); this document follows it and gives the drawing:

| Step | What must be seen | Form (SCENES I.8 B) | What the art draws |
|---|---|---|---|
| S2-01 | a few yellow dots under the lining | none: WT | A shallow true-depth WALL WINDOW cut in WT (0.77 m of depth is enough). The dots are GATHERINGS (clusters of droplets) at least about 4 cm across: 6 px or more at 6.1 m, never single 2 cm specks. Layers, bulge and channel only on the map (D.6) |
| S2-03 | particles carried THROUGH the lining cells | A: two figure pages of one still drawing; the streak in the world | The still copy of A.4 (a): a few lining cells cut across at a higher magnification, with the foot; particles inside the cells and under them, the lining whole (moments side by side). In WT only the gold speckle and the flat yellow streak (S1 places the specks) |
| S2-04 | the white cell rolls, stops, squeezes in; four swallows | none for the roll (WT); B for the swallows | WT: the cell 22 to 32 px rolls, stops and enters at a seam (D.8). Then, under a world fade, the CELL BLOCK at about 3 m with the flow hidden (X-23) for the four swallows |
| S2-05, S2-06 | the cap over the core; the narrowing on the map | B (DEFAULT since T-004/10; SCENES placed it, cea69ba) | In WT no sight line sees more than 0.77 m below the lining, and S1 F.2a puts only 5-10 micrometres of deposit there (no cap), so the 1.1 m cap over the top of the core cannot be shown in WT. The art draws the WINDOW BLOCK of (b) at 4 to 5 m under the age dial (the flow is hidden then anyway); alternative: the notch at 7 to 11 m in the standard layout (a red cell 12 to 19 px). The narrowing stays on the map |
| S3-03 | the crack; small bodies arrive and stay; their new shape | C preferred (WT fallback); A for the shape and the catching protein | Side slope (c) at 3 to 4 m; the scan plate holds the lens, the spiky ball and the catching thread (X-18). On routes WITHOUT S3-04 the plate also shows the still copy of the fibrin NET (D.11) |
| S3-04 | the pale mass; threads | A: the scan-plate copy; the mass in the world | The fibrin NET as a still copy on the scan plate (D.11); the pale mass on the slope (or WT) |
| S3-05 | red cells caught; the clot turns red; the channel closes | none (C if built) | The red part on the slope (or WT): a red cell 34 to 45 px (27 at 5 m); the channel on the map; threads in the world are at the line limit and are not the teaching point (the net was seen on the plate) |

## B. Declared lighting and colour model (rev. 2026-12-03, science / cost review)

### B.1 The fiction, stated honestly

There is no light inside an artery, and no camera has ever looked across flowing blood at this magnification. The lesson
pretends this: the cockpit carries the white lamp of an angioscope (the white-light fibre camera that doctors have put
into coronary arteries, with the blood flushed away; the only real-colour evidence from inside a living coronary artery
`[F-037, F-094, F-107]`), and instead of flushing the blood away the lesson thins it. Everything the student sees is lit
by that one lamp, by its reflection from the pale wall, and by a dim red glow that stands for light scattered in the
blood beyond `[F-008, F-012]`.

On-screen statement (English working text approved by the science review, answer 14; the Mongolian text belongs to
SCRIPT): "There is no light inside an artery. We added the lamp so that you can see." It is the standing strip note of
Scene 1 from the last mark of S0-06 and is kept on the "what we simplified" pages of S5-04 (SCENES I.4).
Code hook: `Cockpit_Lamp.userData.exaggeration = 'declared-light'`.

### B.2 The light rig (one key, one fill, haze; the same in every scene)

| Element | What it is | Where it comes from | Colour (part C) | Technique that pays for it |
|---|---|---|---|---|
| Key: the lamp | One directional light, fixed to the cockpit (the world), never to the head, never animated | From above and behind the student's right shoulder, pointing forward and about 25 degrees down (hyp.) | Lamp White | One light, no shadow map, no loop over lights; the hand-written cell material evaluates it once `[R3 Q5 route 2]` |
| Fill: wall bounce and blood glow | One hemisphere term. "Ground" side = the wall, bright and warm; "sky" side = the stream, dim and red. This is LIGHTING: it changes brightness on a surface, never the hue of the haze | Ground direction is the wall normal at the seat; constant | Wall Milk (ground), Blood Haze (sky) | A few instructions per fragment; no second light `[R3 Q5]`. Exactly one directional and one hemisphere light exist for the stock materials; the number never changes (PB C row 16) |
| Through-light | Light that seems to pass through thin cells: wrap diffuse, thickness tint, back-light term, soft rim | Uses the lamp and the fixed ground direction; no extra light; no emissive term on anything living (L-3) | per material | Four single-pass terms on OPAQUE materials `[R3 rec 4, CL-21, CL-22]`; cost inside sweep stage C3 |
| Haze | Linear fog on the radial distance from the EYE, computed per fragment. It starts 3 m out since T-005 step 3 (desktop first pass of L-4, J.3; it was 5 m: with 5 m a stage 8 m away keeps 80% of its own colour and the window face at 11 m keeps 60%, with 3 m 75% and 55%; the headset part of L-4 stays open) and is complete at 20 m. The tint depends on that distance and on nothing else: thin and plasma-tinted near, red far. It NEVER depends on the distance from the wall (AB-04): the haze stands for cells that are nearly as dense at the wall as anywhere `[F-053, F-054, F-055]` | Stationary in the seat frame: a colour, never drifting particles (RC-02) | Plasma Amber (near, thin) to Blood Haze (far) | ONE `THREE.Fog` object from boot to exit and one patch of the fog chunk, owned and installed by the render module before the first compile: one `length`, one `smoothstep`, one or two `mix` per fragment, no dot product with the wall normal (render review 11; PB C row 15). "Cells redden a little faster than the fog" is the same function with a strength uniform per material family, not a second code path. The 20 m end is shared with S1 B.3: cells are born and removed there, so it may not move without S1 |
| Contact cue | No shadows. A hero cell that touches the wall gets a soft dark patch | - | - | Up to 8 small decal quads in ONE instanced draw (render review 17); no loop over hero positions in the wall shader, no shadow pass |
| The glass | The cockpit "glass" does not exist as a surface over the view. A world fade and every calm state (UI-08, UI-13) are made inside the fog code as ONE uniform mix: at any instant the same fade amount for every world fragment whatever its distance, and at "complete" every world pixel has exactly the fade colour; then the populations are switched off. Pulling the fog start and end in is REFUSED (UI-08: the haze would close in on the student as a moving front). Cockpit and UI materials are not fogged and not mixed | - | Blood Haze for a world fade; Glass Calm for every calm state (C.3, settled by UI-13). A calm press during a world fade moves the mix colour from wherever it is to Glass Calm along the calm ramp, never by a cut | One more uniform in the fog patch, no new program, no shutter geometry, no blended layer (PB part C row 15). The veil stays for the full fade only (UI-09) |

Rules that follow:

- No environment map on the scene, no reflections of a room, no god rays, no caustics, no bubbles, no lens flare
  `[R5 L9; F-026]`.
- No shine like plastic: cells are matte `[OPEN-1]`; only the wet wall, crystals and metal tools carry a visible
  highlight, and it is broad.
- Nothing pulses with the heartbeat in Scenes 1-3: not the lamp, not the wall, not the cells. This is not an omission
  but the truth at this slow motion: one beat lasts about 71 minutes of shown time `[F-152]`. `[R5 L2]` ("let wall,
  light and flow breathe with the pulse") is REJECTED for Scenes 1-3 on scientific grounds (science review, answer 9):
  it would mix two time scales. The heartbeat is a sound and the needle of the patient monitor, at real speed (UI-06).
- Darkest tone anywhere in a scene: not below 13/255 sRGB, because the headset's LCD cannot separate darker levels
  `[R3 CL-35]`. `dithering` on for the wall, the haze-covered surfaces and every large gradient `[R3 rec 6]`; it is
  set at build time and never changed (it is part of the program key, PB E.3).
- Nothing is alpha-blended in the blood or the wall. Soft edges use fog first, then `alphaTest` with
  alpha-to-coverage; hashed alpha is not used on large surfaces (its noise crawls in stereo; render review 16).
  Blended layers: instrument glows, additive specks and halos, UI corners; at most ONE layer that can cover the whole
  view, the fade veil while it fades (render review 17; PB C note 5).
- No full-screen pass, no post-process outline, no stencil (render review 9; D.0).

### B.3 Tone mapping, exposure, colour space

- Today (`src/render/renderer.js`, read only): sRGB output, `NoToneMapping`, 4x MSAA, no shadows, no environment map.
- Decided by the render review (finding 12; PB C row 5): `CustomToneMapping` is on from boot, with a body that is the
  colour times the exposure until L-12 decides whether a soft shoulder is added in the same place. With
  `NoToneMapping` r165 compiles no exposure code at all, so "one exposure constant per scene" would have had nothing
  to act on. The operator is never changed at run time. UI materials stay `toneMapped: false` (UI-33).
- Exposure: one constant per scene, changed only under a fade. No automatic exposure, no flicker, no bloom pass. Glow
  is an additive halo quad or a rim term, never post-processing `[R3 rec 5]`.
- Colour space: palette values in part C are sRGB hex and describe the LIT side of a surface under the lamp at the
  scene's exposure (display-referred targets). Material base colours are back-solved from them in look-dev. Colour
  canvases are sRGB textures; normal, height and mask data textures are linear data, single- or two-channel wherever
  the content allows (PB E.4).
- Picture level: the artery scenes are dim to medium, not bright. The lit wall near the cockpit is the brightest large
  area. Whether the pale wall glares in the headset is a device question (L-5).
- Fixed foveation is the render engineer's setting: 0.5 in the artery scenes, 0 in the still scenes and every calm
  state, changed only under a fade (PB C row 4; UI-45). Whether pale cells and the paving shimmer at 0.5 is E-R3-08, headset only.

### B.4 Which colours are real

Every colour in part C carries one class. The class decides whether a label is needed.

| Class | Meaning | Label needed on screen |
|---|---|---|
| REAL | Colour seen by the eye or a white-light camera in living arteries or fresh tissue, with a FACTS row | None |
| REAL-WEAK | A real-colour claim whose row is weak or partial | None while the row stands; listed in part J for the human reviewers |
| MODEL (new) | A colour computed from a measured property, not observed. Used for the single red cell: absorption arithmetic of `[F-008]` | None, on the four conditions of the science review (C.1 note 1) |
| UNSOURCED-PALE (new) | No row gives the colour; the row that exists allows it only pale and neutral (`[F-025]`, Unverifiable) | None while it stays pale grey; if a tint is ever added for findability: "Coloured for clarity" (L-13) |
| TINT | A colour added so that the student can tell things apart or find them. Not real | "Coloured for clarity" / "layers tinted" while it is in view; hook `userData.exaggeration = 'clarity-tint'` |
| STAIN | A laboratory dye. Appears only on the slide card, never on anything in the stream `[R5 L10]` | The label of X-06; hook `'stain'` |
| MATERIAL | A manufactured object (cockpit, tools) | None |
| UI | Interface only. Cyan is reserved for it: anything cyan is an instrument, never biology | None |

Declared light is itself an exaggeration (B.1). False colour from electron microscopes is never used anywhere
`[F-026]`.

### B.5 Exaggeration policy and register (rev. 2026-12-03: AB-07, SCENES I.4)

Policy: anything enlarged, thinned, slowed, speeded up, recoloured, cut open, steered or estimated by the artist carries
`userData.exaggeration` on its root object, and every row below is stated to the student where the "Stated where"
column says. The first draft's rule "the matching line is on the label strip while the object is in view" cannot hold
when two are in view: SCENES rule 9 gives the order (what is hidden or speeded up; then the exaggeration in view; then
the standing note), a displaced note comes back, and every row is on the "what we simplified" pages (S5-04). Nothing is
stated in words on an instrument. Wording and numbers come from FACTS and SCRIPT, never from this document: the texts
below are the English working texts of the science review (its 5.1, 5.2 and rulings C-01 to C-22). An exaggeration
without a label is a defect.

| # | What departs from reality | Hook value | Label (English working text) | Stated where (SCENES I.4 / I.8 placed X-01 to X-23; SCRIPT holds the strings, e.g. `NOTE.note.18` to `.20`, `.27`) | Row | Sheet |
|---|---|---|---|---|---|---|
| X-01 | The light itself | `declared-light` | "There is no light inside an artery. We added the lamp so that you can see." | standing strip note of Scene 1, from the last mark of S0-06; simplification pages | FACTS simplification 29 (amendment A-18, pending) | B.1 |
| X-02 | Cell density thinned; haze stands for the cells not drawn | `thinned` | "Red cells thinned: about 1 of N shown near you, fewer farther away. The haze stands for the rest. In real blood you would see only about 10-40 cm ahead at this scale." N is a run-time value (E.1) | strip field "thinning", Scenes 1-3; undone by hand in S1-07 | F-011, F-147, F-148 | D.1, D.4, E |
| X-03 | Time slowed, time-lapse, replay | `time-scale` | the clock of the running step: "Time about 5,000x slower" (F-151); years per second of the running dial step (F-153); one computed replay factor (F-154); Scene 4 "steps shortened", never "real time" (F-155) | strip field "time", Scenes 1-4; the two-clocks caption | F-151 to F-155 | D.1, D.9, D.11, D.13 |
| X-04 | Red-cell red tint (only if the fallback palette is taken) | `clarity-tint` | "Colour strengthened so you can see the cells" (FACTS simplification 4) | name panel of S1-02; simplification pages; a strip note only when no other is in force | F-008 | D.1 |
| X-05 | Mild platelet excess at the wall | `measured-in-tubes` | "Measured in artery-size tubes; not measured in a living coronary artery" (both halves) | strip note during S1-06 | F-056 | D.2 |
| X-06 | Dye and the flattened cell on the slide card | `stain` | "As on a stained microscope slide: the cells are flattened and dyed. In flowing blood they are smaller, and the dye colours are not there." (F-022 as amended by A-7, pending) | strip note while the slide card is shown, S1-05 | F-020, F-022 | D.3 |
| X-07 | LDL particles enlarged and coloured; each dot stands for many | `enlarged` | "LDL particles are drawn about N times too large and coloured; a real one is 350 times smaller than a red cell. Each dot stands for very many." N = the factor used (about 50, hyp.) | strip note while they are in view, S2-03 to S2-05; on the S2-03 figure pages the picture's OWN factor beside its foot (A.4 (a)) | F-071 | D.7 |
| X-08 | Fibrin threads thicker than true | `enlarged` | "Fibrin threads drawn N times too thick", N = the factor used, capped (D.11) | strip note while they are in view, S3-04, S3-05 | F-109 | D.11 |
| X-09 | Wall cut open; layers tinted; dark elastic line as a drawing convention | `cutaway`, `clarity-tint` | "cut open; colours added" | one callout on the wall window, S2-01, S2-04 | F-032, F-096 | D.6 |
| X-10 | The cross-section map, the slide card (always reduced, on a figure page), the S1-07 picture, every still copy of A.4 (a) at another scale, and all of Scene 4 are at another magnification | `other-magnification` | the magnification of that view, as digits, with a scale bar | the foot of UI-31 on every picture (scale bar and magnification) and the strip note that the magnification differs (UI-52); digits on the frame of the map and the caption of S2-01; in Scene 4 the strip field and the standing note | F-155, F-156 | A.4, D.3, D.6, D.13, E.3 |
| X-11 | Heart-muscle states as a diagram; times from animals | `diagram` | legend "gets blood" / "gets no oxygen - can still recover" / "dead muscle" / "scar (later)", and "Times measured in animal experiments; in people they vary" | a drawn legend, single words, S3-06, S4-06 (in S4-06 the "scar (later)" entry only from page 2); the animal-data line where the clock of S3-06 is recalled | F-114, F-115, F-128 | D.12 |
| X-12 | Sizes, numbers and speeds the artist had to estimate: nuclear bump of lining cells; number and length of platelet spikes; foam-cell size; crystal size and number; width and speed of the tear; rolling distance; the growth of the clot between the measured points. (The size of the activated platelet is no longer in this row: it is a derived model value, D.2) | `art-estimate` | no strip line; one line on the simplification pages | simplification pages, S5-04 | F-018, F-084, F-099, F-103 | D.2, D.5, D.8, D.9, D.10, D.11 |
| X-13 | Left out on purpose: glycocalyx (F-036); new vessels and bleeding inside the plaque (F-083); the drug coating of the stent (F-124); the flat spread stage of platelets (F-018); vessel tightening (F-100); white cells in the clot; complications of treatment (F-127); heart attacks without a clot (text only). NOT in this row any more: "the wall does not pulse" (B.2: at this slow motion that is the truth, F-152) | `omitted` | one line each in the teacher guide; one summary line on the simplification pages | teacher guide; S5-04 | as named | D.2, D.5, D.9, D.11, D.13 |
| X-14 | Contracted clot shown without a duration (an EXTRA, off in the default build until a physician agrees; FACTS ruling 4) | `time-scale` | "Later (time not known)". The first draft's "much later" is withdrawn: no source says much | caption of S3-08 (SCENES I.4 still prints "much later": to be corrected there) | F-111 | D.11 |
| X-15 (new) | A monocyte rolling in a human artery; a borrowed speed | `animal-data` | "Seen in mice; this has never been filmed in a human coronary artery" and "Rolling speed taken from small veins of animals" | placed (SCENES; while a cell rolls, S2-04) | F-062, F-063 | D.8 |
| X-16 (new) | Colour change of LDL in the wall | `symbol` | "Colour change is a symbol for chemical change" | placed (SCENES; S2-03) | F-072 | D.7 |
| X-17 (new) | Close-up of one white cell: only the rolling is at real speed | `time-scale` | rolling: "Close-up at about real speed"; from the arrest on: "Shortened: in the body these steps take far longer - days to weeks in all" | placed (SCENES; strip field "time" by state, S2-04) | F-153 | D.8 |
| X-18 (new) | The "catching protein" drawn as a visible thread | `enlarged` | "Catching protein - drawn as a thread; the real one is far too thin to see" | placed (SCENES; S3-03) | F-101 | D.2, D.11 |
| X-19 (reserved) | Cut-away depth shortened | - | NOT USED: option (a) of AB-03 is taken, the wall window is at true depth. If option (c) is ever taken: "Depth shortened N times" | - | F-080 | D.6 |
| X-20 (new) | Stills of Scene 0 that show cells | `other-magnification`, `thinned` | the magnification line of that still; the thinning label wherever cells are drawn separately | placed (SCENES; caption of each mark, S0-06) | F-011, F-156 | D.12, F |
| X-21 (new) | One white cell steered past the window; platelet captures scheduled | `steered` | "We steered one white cell past your window. Among the cells drawn there is still about 1 white cell for every 700 red cells." and "Slow motion 5,000x - waiting between platelets cut out" | placed (SCENES; panel after the find, S1-04; strip field "time", S3-03; simplification pages) | F-015, F-154 | D.3, D.11 |
| X-22 (new) | The tear is an authored animation with no time claim | `model-animation` | "Model animation: how fast a real cap tears is not known" | placed (SCENES; strip field "time" during the tear, S3-03) | F-099 | D.10 |
| X-23 (new, T-004/10) | A piece of wall lifted out of its place and brought nearer (the lifted block of A.4 (b)); at the scene's magnification, true depth | `lifted` | "Lifted out of the wall and brought nearer; same magnification" (SCRIPT `NOTE.note.27`; "true size" is NOT used: it means "at the scene's magnification") | placed (SCENES; one callout on the block, and a strip note while it is in view, in the steps that use it) | needs a FACTS simplification entry | A.4, D.6, D.7 |

## C. Palette (rev. 2026-12-03, science / cost review)

All values are starting points for look-dev (hyp.). "Second cue" answers the red-green colour-blindness rule: no two
categories may differ by hue alone (UI_RULES: colour is never the only cue). Changed by the science review: RBC Thin
(AB-10), the core colour (AB-05), Blood Haze (AB-20), the stain colours (AB-06), five classes (AB-09), the platelet cue
(AB-12), the heart-muscle states (AB-18). New: Glass Calm, Muscle Dead, Stain Dye, Slide Pale.

### C.1 Scene colours

| Name | sRGB hex | Used for | Class | Row | Second cue besides hue |
|---|---|---|---|---|---|
| Lamp White | `#FFF4E6` | The lamp | declared light | B.1 | - |
| Wall Milk | `#EDE6DA` | Healthy inner wall, lit | REAL | `[F-037]` | Ground plane; paving pattern |
| Wall Shade | `#A99C8E` | The same wall in its own shading and between cells | REAL (shading of Wall Milk) | `[F-037]` | - |
| Plasma Amber | `#E3C894` | Tint of the thin near haze; fill tint. Never a band along the wall (AB-04) | REAL | `[F-012]` (the amount of tint is an art choice) | Not an object |
| Blood Haze | `#831914` (was `#7A241C`) | Far haze; "sky" fill. The hue of Blood Scarlet at a lower value: dark only as unlit distance, never brown, maroon or venous (AB-20) | REAL hue, declared brightness | `[F-008, F-010]`; a tenth of a millimetre of blood is 2 m of scene (derived) | Not an object |
| Blood Scarlet | `#A8201A` | Lit packed cells: the true-density step; the channel on the map | REAL | `[F-010]` | Mass, not single cells |
| RBC Thin | `#F0D8C5` (was `#F0D6B4`) | Red cell where the light path is short (dimple, face-on) | MODEL (note 1) | `[F-008]`; not `[F-009]`, which is Disputed and may not carry a colour | Disc with dimple; the commonest object |
| RBC Thick | `#D4805A` | Red cell where the path is long (rim, edge-on) | MODEL (note 1) | `[F-008]` | as above |
| RBC Tint Thin / Thick | `#E39A84` / `#B03A2E` | FALLBACK red cell, only if experiment L-1 shows that pale cells cannot be seen and scanned (Q-09) | TINT | `[F-008]`; label X-04 | as above |
| Platelet Grey | `#BDB9B0` | Platelets, resting and activated | UNSOURCED-PALE | `[F-025]` (Unverifiable) `[OPEN-3]` | Small lens (resting) or spiky ball (activated); about half as wide as a red cell `[F-017]`; darker than the wall |
| Leuko Pearl | `#DAD9D2` | White cells, unstained | UNSOURCED-PALE | `[F-025]` (Unverifiable) `[OPEN-3]` | Sphere, not disc; ruffled surface; rare `[F-015]` |
| Lipid Yellow | `#E0AE38` | Fat seen through a thin cap; fatty streak under the lining | REAL | `[F-094]` (the unread part is `[F-095]`) | Only inside or under the wall |
| Foam Butter | `#E9CC78` | Foam cells | REAL-WEAK | `[F-075]` | Bubbly texture; inside the wall |
| Core Paste | `#D0AD52` (was Core Ochre `#8F6A2C`) | Necrotic core paste: a duller, slightly deeper yellow than Lipid Yellow, clearly yellow, NEVER brown; no old blood (AB-05) | REAL-WEAK | `[F-080, F-094, F-099]`; bleeding inside the plaque is not shown `[F-083]` | Paste texture with crystal glints; separated from foam cells by texture, not by darkness; only in the wall window or at the tear |
| Cap Ivory | `#E4DAC6` | Fibrous cap, collagen; inner-layer matrix in the wall window | REAL | `[F-094]` | Fibrous streaks across the flow direction |
| Crystal Glass | `#E8ECEA` | Cholesterol crystals | REAL | `[F-081]` | Flat plates and needles; the only sharp highlight in the wall |
| Calcium Chalk | `#F3EFE4` | Calcium deposits | no row for the colour; kept pale and matte, consistent with `[F-082]` ("small pale specks") `[OPEN-3]` | `[F-082]` | Matte, grainy, angular; no highlight |
| Thrombus Pale | `#C6C1B6` | Platelet-rich (white) thrombus | REAL | `[F-107]` | Lumpy mound; the same grey as single platelets on purpose |
| Thrombus Dark | `#64140F` | Red thrombus | REAL | `[F-107]` | Dark mass with pale threads; darkest thing in view (lowest channel 15/255) |
| Fibrin Thread | `#EEE8DC` | Fibrin strands | no row for the colour; kept pale, consistent with `[F-107]` `[OPEN-3]`; single fibres are below what any eye resolves | `[F-109]` | Thin branching strands |
| LDL Gold | `#F4CB4E` | LDL particles (enlarged) | TINT | size `[F-071]`; colour chosen in the family of fat | Tiny uniform beads with a soft halo; label X-07 |
| Media Rose | `#C98C86` | Muscle layer on the map | TINT | layer exists `[F-032]` | Fine stripes running round the vessel |
| Elastic Line | `#3A2E2E` | Internal elastic lamina on the map | TINT (a drawing convention under "layers tinted"; no longer classed as a stain, AB-09) | `[F-096]` | A wavy dark line |
| Adventitia Linen | `#D6CBB6` | Outer layer on the map | TINT | `[F-032]` | Loose woven texture; small vessel dots |
| Muscle Rose / Muscle Dusk / Muscle Dead (new) / Scar Grey | `#B4564C` / `#6E5560` / `#4A4650` / `#B8B3AB` | Heart-muscle DIAGRAM: gets blood / gets no oxygen, can still recover / dead muscle / scar (later). Four states, not three: dead muscle and scar are two states (AB-18) | TINT (diagram) | states `[F-114, F-115, F-128]`; colours are schematic | No hatching / single hatching / cross-hatching / stipple, plus the legend |

Note 1 (science review, answer 2). The pale red cell needs no label on four conditions: (a) it is classed as a model
from the absorption arithmetic of `[F-008]`, not as an observation; (b) its pale end sits on the peach / pink side: hue
angle at or below about 30 degrees, low saturation (RBC Thin as written here: hue 26.5 degrees, saturation 18%; the
review's own crude arithmetic gives about 26 degrees and 16%); (c) the narration of `[F-008]` is given in Scene 1;
(d) no text names a hue. Reddening with distance stands in for reddening by overlap; overlap itself is shown only in the
true-density step, which is one reason that step is fixed (E.3).

### C.2 Slide-card colours (the slide card only) (rev. 2026-12-03: AB-06)

The first draft's purple nucleus, pink cytoplasm and pale-blue cytoplasm have no FACTS row (`[F-022]` gives shapes and
sizes only). They are WITHDRAWN until the row asked for in amendment A-11 exists. Until then the slide card is drawn
with ONE dye tint and one neutral pale tone; nucleus shape is the teaching point anyway.

| Name | sRGB hex | Used for | Class | Row | Second cue |
|---|---|---|---|---|---|
| Stain Dye (new) | `#5A3A8A` | Every nucleus on the slide card, all three cell types alike | STAIN (one tint; its hue is not a sourced claim `[OPEN-3]`) | `[F-022]` for the shapes | Nucleus SHAPE: lobes, kidney, round |
| Slide Pale (new) | `#E6E2DA` | The flattened cell body on the slide card, all three types alike | STAIN (neutral) | - | Outline and size of the disc |
| Stain Cyto Pink, Stain Cyto Blue | withdrawn | type-specific cytoplasm colours | - | none: amendment A-11 | - |

The dye tint exists only on the slide card, under the label of X-06. Nothing blue appears anywhere `[F-010]`.

### C.3 Cockpit, tools and interface

| Name | sRGB hex | Used for | Class | Note |
|---|---|---|---|---|
| Cockpit Graphite | `#2B3138` | Sill, shoulders, hull, floor | MATERIAL | Matte; the rest frame must not compete with the scene |
| Cockpit Steel | `#59636E` | Frame, instrument housings (today's shell colour) | MATERIAL | - |
| Glass Calm (new) | `#2C2A2E` | The opaque "glass" of every calm state: the calm view, the calm pauses, the open menu, the teacher page, the system panels (UI-13, UI-20, UI_RULES part B) | MATERIAL | SETTLED (UI-13, J.8 point 4): a neutral dark tone, not red: a student who feels unwell is not left in a red field. Inside UI-13's limits: lowest channel 42/255 (floor 13); relative luminance 0.024, LIGHTER than the panel body Panel Ink (0.010), so a calm panel stands on it as a slightly darker plate; Panel Text on it 12.4:1. Reached by a ramp of at least 0.25 s, left by a ramp of at least 0.4 s back to the bright scene (UI-13). A world fade between dial steps goes to Blood Haze (UI-08) |
| Tool Steel | `#AEB4B8` | Guide wire | MATERIAL | `[F-125]` |
| Stent Alloy | `#C6C9CB` | Stent | MATERIAL | alloy `[OPEN-4]`; references `[R1 A-31, A-32]` |
| Balloon Frost | `#D4DCDD` | Balloon | MATERIAL | Drawn opaque with a rim, not transparent `[R3 rec 4]` |
| Catheter Slate | `#6C7780` | Catheter shaft | MATERIAL | Real colours vary by maker; a free choice |
| Panel Ink | `#141A21` | Panel background in all scenes | UI | Lowest channel 20/255, above the 13/255 floor (RU-05) |
| Panel Raised | `#232B34` | Buttons, cards, raised areas on a panel | UI | - |
| Panel Text | `#F2EFE6` | Body text, titles | UI | Off-white, never pure white (UI-32) |
| Panel Text Dim | `#B9C1C9` | Secondary text, units | UI | - |
| UI Cyan | `#62D6E8` | Outlines, scan highlight, callout lines, tick marks, active dial mark, button fill | UI | The only saturated cool colour in the lesson |
| Monitor Paused (new, T-004/10) | `#3B7884` | Both readings of the patient monitor in its PAUSED drawing (D.14): UI Cyan mixed half-way to Panel Ink | UI | 3.5:1 on Panel Ink (UI-32 asks 3:1 for marks); the pause mark over it in Panel Text: 15.2:1 on the face, 4.3:1 where it crosses a reading |

Contrast, computed with the WCAG relative-luminance formula from the hex values above and recomputed for this revision
(rule: at least 7:1, light text on an OPAQUE dark panel, RU-05, UI-32):

| Text on background | Ratio | Passes 7:1 |
|---|---|---|
| Panel Text on Panel Ink | 15.2 | yes |
| Panel Text Dim on Panel Ink | 9.6 | yes |
| UI Cyan on Panel Ink | 10.3 | yes |
| Panel Text on Panel Raised | 12.5 | yes |
| Panel Text Dim on Panel Raised | 7.9 | yes |
| UI Cyan on Panel Raised | 8.4 | yes |
| Panel Ink on UI Cyan (filled button) | 10.3 | yes |

The first draft's row "Panel Text on Cockpit Graphite (engraved console labels)" is removed: nothing is read on the
cockpit (UI-42; SCENES I.4).

Rules: text never sits directly on the scene, the wall or the haze, always on an opaque Panel Ink plate (RU-13, UI-32).
No red or green is used to mean wrong or right: a tick mark, an outline and a sound carry it (UI-80, UI-82). Every UI
state also changes a shape that survives greyscale: idle, hover (outline), pressed (inset), chosen (thick outline and a
mark), dimmed (thin dashed outline), hinted (slow pulse of the outline) (UI-80, UI-33). The palette above is for
OPAQUE panel bodies only (UI-32); no UI colour is ever laid over the scene. Text sizes, distances, zones and canvas sizes are owned by UI_RULES, not by this
document.

### C.4 Colour-blindness check (recomputed 2026-12-03 for the changed values)

Method: each pair of categories that can be on screen together was compared after a simulation of the two common
red-green deficiencies (Machado 2009 matrices, full severity, applied in linear RGB) as a colour difference in CIE Lab
(dE, 1976 formula), together with the plain lightness difference (dL). This is arithmetic on the hex values by a script
of this revision; it is not a test with colour-blind students (L-1 asks for one viewer if available). Pairs that come
out close, and the cue that separates them:

| Pair | dE normal / red-weak / green-weak; dL | Second cue that carries the difference |
|---|---|---|
| RBC Thin - Wall Milk | 8 / 7 / 7; dL 4 | Disc shape with a shaded rim. By A.3 the hazed wall IS the background of most of the central view, so this pair is the largest readability risk of the real-colour palette: L-1 tests it against the wall AND against the haze, with a stronger-rim variant |
| RBC Thin - Cap Ivory | 5 / 1 / 2; dL 1 | Place: discs in the stream, the cap inside the wall window; fibre streaks on the cap |
| RBC Thin - Leuko Pearl | 11 / 8 / 10; dL 1 | Disc against ruffled sphere; rarity; the scanner arrow (S1-04) |
| Leuko Pearl - Wall Milk | 6 / 6 / 6; dL 5 | Shape: sphere. Whether a pale white cell can be FOUND against the pale wall without a tint is experiment L-13 |
| Fibrin Thread - Wall Milk | 1 / 1 / 1; dL 1 | Thin strands; they lie on the grey mound and the dark mass, not on healthy wall |
| Thrombus Pale - Platelet Grey | 3 / 3 / 3; dL 3 | Close on purpose (the pale clot IS platelets) |
| Thrombus Dark - Blood Haze | 13 / 8 / 11; dL 7 | Both dark red on purpose (the red clot is trapped blood). The clot is lit, textured and crossed by pale threads; the haze is flat |
| Core Paste - Foam Butter | 12 / 12 / 12; dL 11 | Close on purpose (the core is dead foam cells); bubbles against paste with crystal glints |
| Core Paste - Lipid Yellow | 14 / 15 / 13; dL 2 | Same family on purpose; the core is seen only in the window or at the tear |
| Lipid Yellow - LDL Gold | 11 / 10 / 9; dL 9 | Same family on purpose (LDL carries the fat); beads in the blood against a mass in the wall; label X-07 |
| Media Rose - RBC Thick | 23 / 21 / 22; dL 2 | Striped band on the map against discs in the stream; they are never in one picture at one scale |
| Muscle Rose - Muscle Dusk (diagram) | 37 / 22 / 31; dL 9 | Hatching and the legend |
| Muscle Dusk - Muscle Dead (diagram) | 12 / 8 / 10; dL 9 | Single hatching against cross-hatching |

Resolved by the science review's correction of the core colour: the first draft's Core Ochre was "nearly identical" to
blood for a green-weak viewer (dE 8.5 against Blood Scarlet). Core Paste against Blood Scarlet is now 67 / 51 / 37 and
against the fallback RBC Tint Thick 57 / 45 / 30. The stain pair of the first draft no longer exists (C.2).

No category in the lesson is identified by hue alone.

## D. Structure sheets

### D.0 Index and conventions (rev. 2026-12-03, science / cost review)

"Sheet" = the side-by-side image (render next to the reference images) that `bash tools/shot.sh` must produce in
Phase 2; none exists yet. Review columns: both reviews of 2026-12-03 judged TEXT AND NUMBERS only and approved with
changes; this revision applies the changes and has not been re-reviewed. No look is judged until a sheet exists.

| Structure | Sheet in this document | Reference board (R1 image ids) | Budget | Side-by-side sheet | Bio review (paper) | Cost review (paper) |
|---|---|---|---|---|---|---|
| Red blood cell | D.1 | A-02, A-01, A-04 | D.1 item 5 | not made | changes applied: AB-10, AB-11, answers 1, 2 | changes applied: 1, 2, 3, 6 |
| Platelet, resting and activated | D.2 | A-02, A-13, A-01, A-12, A-14 | D.2 item 5 | not made | AB-01, AB-12, SH-03, SH-05, answer 5 | 1, 2, 8, 9 |
| White cells, unstained and slide card | D.3 | A-02, A-15, A-16, A-30 | D.3 item 5 | not made | AB-06, AB-19, answer 3 | 1, 8 |
| Plasma and haze | D.4 | none exists | D.4 item 5 | not made | AB-04, AB-20 | 11, 17 |
| Endothelium, healthy and disordered | D.5 | A-34, A-17, A-18 | D.5 item 5 | not made | AB-14, SH-02 | 13 |
| Wall layers in section | D.6 | A-20, A-23 | D.6 item 5 | not made | AB-03, AB-09c, answer 6 | 8, 16 |
| LDL particle (enlarged) | D.7 | none exists | D.7 item 5 | not made | AB-13, answer 12 | 8, 17 |
| Monocyte entering, macrophage, foam cell | D.8 | A-22, A-23 | D.8 item 5 | not made | SH-04, FM-01, answer 13 | 8 |
| Plaque: core, crystals, cap, calcium | D.9 | A-23, A-21, A-22, A-34, A-28, A-29 | D.9 item 5 | not made | AB-03, AB-05, AB-15, answers 7, 8 | 8, 13, 14 |
| Rupture site and erosion site | D.10 | A-23, A-18 | D.10 item 5 | not made | AB-05, AB-14, AB-16 | 9, 14, 16 |
| Thrombus: pale, fibrin, red, contracted | D.11 | A-05, A-06, A-10, A-11, A-08, A-09 | D.11 item 5 | not made | AB-17, answers 10, 11 | 4 |
| Heart muscle downstream (display) | D.12 | none (diagram) | D.12 item 5 | not made | AB-08, AB-18, AB-21 | 10 |
| Guide wire, catheter, balloon, stent | D.13 | A-31, A-32, A-33, A-25, A-26 | D.13 item 5 | not made | AB-22, FM-03 | 15 |
| Cockpit and instruments | D.14 | none (design) | D.14 item 5 | not made | - | 7, 9, 10 |

Licence classes of the reference rows (from R1's licence check; "look only" = link and look, never copy into the
repository): A-01, A-02, A-05, A-15, A-31 public domain; A-12, A-21, A-22, A-34 CC BY; A-06, A-20, A-25, A-26, A-32
CC BY-SA; A-13, A-23 CC BY-NC-ND (look only); A-14 CC BY-NC-SA (look only for this project); A-04, A-33 arXiv
distribution licence (look only); A-08, A-09, A-10, A-11, A-16, A-17, A-18, A-28, A-29, A-30 licence not confirmed (look
only). A-03 is not used (origin warning). None of these images has been looked at. Scale used in every sheet unless it
says otherwise: 20,000x, 1 m of scene = 50 micrometres `[F-143]`.

Conventions that every sheet relies on (so they are not repeated):

1. Cell material family. ONE hand-written opaque shader source for everything living in the blood: the lamp, the
   hemisphere fill, wrap diffuse, thickness tint, back-light, a soft rim, the shared fog chunk with its reddening
   strength, a rim-colour uniform for highlights (item 7). Variants differ by defines; the target is 8 cell programs
   inside 40 for the whole lesson (PB E.3). Nothing that is part of a program key changes after boot.
2. Populations move on the GPU: static per-instance attributes, position and pose computed in the vertex shader from
   one travel uniform; nothing is uploaded per frame (S1 G.3). No texture is read in a vertex shader. Only hero
   instances (scanned, sticking, captured, the player's white cell) are moved by the CPU: at most 50 / 100 / 300 in
   Scenes 1 / 2 / 3 (PB D.3; S1 needs about 11 / 45 / 9).
3. Level of detail is by WINDOWS ALONG THE LANE, as S1 G.2 defines it (render review 3). The first draft's "an
   instance belongs to a tier by the distance of its lane" is withdrawn: it spent 212 of 250 near meshes on cells 3 to
   20 m away. Now each mesh owns a window of its lane; a cell is handed from one mesh to the next in the same frame
   with identical position and pose; every submitted instance draws exactly one cell; no instance inside a mesh's
   `count` is hidden or collapsed (PB D.3 condition 2).
4. Consequence for look-dev, stated plainly: the hand-over from the full mesh to the medium mesh happens at about 3
   to 4.2 m from the eye, IN CLEAR VIEW, not "where the haze already hides it" as the first draft said. A
   288-triangle disc becomes an 80-triangle ten-sided one while it is about 32 to 45 pixels across (15.2 px per
   degree; the 45-55 of the first revision used 18.3). That is the highest
   look risk of the scheme (L-7; pops in motion can be judged only on the headset). Remedy if it shows: a longer
   full-detail window (S1 G.2 keeps an 8 m variant), paid for from the low mesh; never a cross-fade. Only birth and
   removal lie in complete haze, at 20 m.
5. Tiers. One multiplier k scales EVERY cell class and the clot: red cells, platelets, white cells, activated
   platelets, fibrin segments, trapped cells (render reviews 1, 2; PB D.1). P100 (k = 1) is the population the first
   draft drew; P50 (k = 0.5); P25 (k = 0.25) is the floor and must still be a correct, labelled picture. After the
   headset runs M4 and DC-020 (PB D.1): P100 is the DEFAULT tier, on which look-dev and composition are worked out;
   P50 is the first fallback (a ladder step, not new art) and P25 the floor. Every "wrong if" list must hold at P100, P50 and P25. Buffers are built for P100 and ordered by lane
   distance, so a tier or a governor trim only lowers `count`.
6. Units. Triangles and draw calls are written `per eye / per frame`; instances are SUBMITTED counts. The per-frame
   figure binds: tier ceilings 600 k / 430 k / 300 k triangles per frame; draw target 100 per frame, hard ceiling 140
   (PB A, D.4). M4 held 90 Hz with stand-in cells up to 1.36 M triangles per frame and measured about 4.55
   microseconds of CPU per draw (PB G.0a), and DC-020 made P100 the default, both with stand-in shaders: the ceilings
   stay hypotheses until the first real scene runs on the headset.
7. Highlights, outlines and marks (render review 9). No post-process outline, no stencil, no extra pass.
   Every drawn line, outline, tick and mark is at least 0.15 degree wide at its distance (UI-80; about 2.3 px).
   (a) A whole population is highlighted by the rim-colour uniform of the cell family: 0 extra draws and triangles; the
   cells brighten in UI Cyan at their silhouette. (b) Tick marks and hint markers are ONE instanced quad mesh (built as
   `src/bio/marks.js` `createCellMarks`, one mesh per source mesh, so 2 draws for the two platelet meshes of Scene 1; J.3): 1 draw,
   2 triangles each, unlit, fogged. (c) A single object (the scan candidate, the 2 s cue on the cap, a hint target)
   gets an inverted hull of that one object: 1 draw, at most 1.3 k triangles, cyan, unlit, fogged. (d) Outlines of UI
   elements are drawn into their canvas. Cost: inside "lesson overlays" of the common part, 6 draws and 6 k triangles
   per eye (PB D.2, D.4).
8. "Scan plate" = the still copy of a scanned object in the read-out slot on the UI shell (not on the console:
   UI-42). It uses the highest mesh of each object as an `InstancedMesh` with `count` 1, so that it shares the cell
   programs (render review 17).
9. Render order (PB C note 4): cockpit and scan plate first, then near and CPU-moved cells, set pieces, medium meshes
   with platelets and white cells, low mesh, wall, closing shell; blended items after; inside each instanced mesh the
   buffer is ordered near to far once, at build time.
10. Keep-out. No cell centre comes within 0.75 m of the head (RC-09); the ridge hull lifts lanes over the cockpit
    (S1 E.7; A.3). SETTLED by UI-07: a cell fades out between 1.0 and 0.75 m of the LIVE head (not of E) by a
    dissolve with alpha-to-coverage on the near-tier cell material (on from boot: it is in the program key; PB took
    it), driven by one head-position uniform; fallback when multisampling is off: a shrink towards the cell's own
    centre. Never alpha blending, never a screen-space dither (it differs between the eyes and shimmers), never a
    clip plane or the near plane cutting a cell open, never a pop.

### D.1 Red blood cell (rev. 2026-12-03, science / cost review)

1. Real appearance. A biconcave disc with no nucleus `[F-001]`; diameter 7.8 micrometres (range 7.5-8.7), thickest at
   the rim; in its own plasma the centre is about half as thick as the rim (ratio 0.55) `[F-002, F-003]`; volume and
   surface `[F-004]`. In scanning electron microscopy the surface is smooth, featureless and matte; the only relief is
   the dimple on each face `[OPEN-1]`. One cell alone is faintly coloured; the red of blood appears where cells
   overlap `[F-008]` (that a single cell looks "yellow" is Disputed, `[F-009]`, and is not used). In flow the cells
   tumble, roll, bend and crease `[F-005]`; they do not stack and do not take parachute shapes in a 3 mm artery
   `[F-007]`. Board: `[R1 A-02]` (public domain, greyscale SEM, the primary board), `[R1 A-01]` (public domain, FALSE
   colour: for size comparison only), `[R1 A-04]` (look only: shapes under shear).
2. Shape recipe. A lathe of the published profile `z(r) = +/- D0 sqrt(1 - 4 r^2 / D0^2) (a0 + a1 r^2 / D0^2 + a2 r^4 / D0^4)`
   `[R3 CL-18]`, evaluated in JavaScript at load, normals from its derivative. The parameter `dimpleRatio` (centre
   thickness over rim thickness) is 0.55, decided by the science review (answer 1): the 0.31 shape is a model measured
   in salt solution and is not used. It changes `a0` and rescales the polynomial. Scene size: 15.6 cm across, 5 cm at
   the rim, 2.6-2.8 cm at the centre `[F-144]`. Load-time assertion: diameter, rim thickness, ratio 0.55 and a volume
   of 94 +/- 14 cubic micrometres `[F-004]` (the shallower dimple adds a few cubic micrometres to the model shape).
   Each vertex stores the local thickness for the tint term. Per instance: diameter inside 7.5-8.7 micrometres
   `[F-002]`, a small flattening, a colour jitter.
3. Material recipe. Cell material family. Base colour runs from RBC Thin to RBC Thick with the local light path
   (`exp( -thickness * k )`, `[R3 CL-21]`), so the dimple is paler and the rim deeper without any texture. Wrap about
   one half; back-light from the wall side so that a thin dimple glows when the pale wall is behind it; a soft, narrow
   rim. Matte: no visible highlight. No emissive term: with the lamp off nothing is visible (L-3). With distance the
   colour moves toward Blood Haze a little faster than the fog alone (the fog chunk's strength uniform, B.2): this
   stands in for "red by overlap", which opaque cells cannot produce, and which is shown for real only in the
   true-density step (C.1 note 1; E.3).
4. Motion that sells it. All of it comes from the flow note and runs in the vertex shader: travel along the lane at
   the scene's slow-motion factor; a tumble about a per-instance axis at half the local shear rate; some instances
   roll like a wheel; a cup bend and a crease with per-instance weights, normals corrected analytically (S1 E.2). The
   deformers run on the full mesh only. A few creased cells appear near the HEALTHY wall too (the shape mix follows the
   beat-resolved shear, science review FM-04): nothing on screen may link creasing to the plaque. No two neighbours
   share a phase; every orientation is present in every frame. Nothing swells or surges with the heartbeat (B.2).
   Hero cells (the scanned copy, cells caught in fibrin) are CPU instances.
5. Level of detail and budget (hyp.). Windows along the lane (D.0 item 3; S1 G.2); ceilings per tier (PB D.1).

   | Mesh | Draws a cell while it is | Geometry | Triangles | Scene 1: P100 / P50 / P25 | Scenes 2-3, flow shown: P100 / P50 / P25 |
   |---|---|---|---|---|---|
   | Scan plate | in the read-out slot | lathe 24 x 22 | 960 | 1 | 1 |
   | Full | on a lane within 3 m of the eye line AND within 3 m along it: 0.75 to about 4.2 m from the eye | lathe 16 x 11, deformers on | 288 | 250 / 125 / 63 | 150 / 75 / 38 |
   | Medium | on those lanes 3-7 m downstream and 3-9 m upstream; on lanes 3-8 m away, within 8 m along them | lathe 10 x 6, tumble only | 80 | 1,200 / 600 / 300 | 700 / 350 / 175 |
   | Low | everywhere else out to 20 m | double-sided hexagon disc, dimple shaded in the fragment shader; real geometry, never a billboard | 12 | 4,000 / 2,000 / 1,000 | 2,500 / 1,250 / 625 |
   | Beyond 20 m | - | haze only | 0 | - | - |
   | Triangles per eye / per frame | | | | 216 k / 432 k; 108 k / 216 k; 54 k / 108 k | 129 k / 258 k; 65 k / 129 k; 32 k / 65 k |

   3 draws per eye. The lane layout realises up to 3 instances fewer than each ceiling (S1 G.2: 249 / 1,199 / 4,000;
   5,365 red cells in the slab at P100, 2,679 at P50). The low disc is about 7 pixels wide at 20 m and 17 at 8 m: small
   triangles are the most expensive kind under MSAA, and they are the first thing the governor trims, most hazed
   first (render review 17). Fallback-ladder step 3 (PB F) shortens the full window to 2 m: the edge-on dumbbell check
   below is then repeated on the medium mesh. 0.75 m is the keep-out radius round the head (RC-09).
6. Exaggerations and labels. (a) Thinning, X-02, always in the strip field. N is NOT a number of this document: the
   label reads the run-time value of the simulation, N = 78,375 / (full-detail red instances submitted) (S1 G.6;
   `[F-148]`), which changes with the scene, the tier and the governor: about 310 / 640 / 1,200 in Scene 1 at P100 /
   P50 / P25 and about 520 / 1,000 / 2,200 in Scenes 2-3 (S1 D.2 as recomputed T-004/10, N = 78,375 / count). No fixed N is drawn into a texture, a still or a sheet. The
   first draft's "1 in 47 / 175 / 810" was wrong by about six times and is withdrawn (AB-02; E.1). (b) Time factor,
   X-03. (c) Only if the fallback palette is taken: X-04. (d) Not labelled, because it is technique and not content:
   the cell is drawn opaque and its translucency is shading.
7. Wrong if (tick on a screenshot; at P100, P50 and P25):
   - [ ] Any cell reads as a squashed ball or a flat coin: in an edge-on view the outline must be a dumbbell, rim
     thicker than centre, centre about half the rim `[F-001, F-003]`.
   - [ ] The cells are glossy, or saturated opaque red without the tint label, or all face the same way, or move as a
     rigid parade `[F-005, F-008]`.
   - [ ] A parachute or bullet shape, a coin stack, a spiked cell, or anything blue appears in the flowing artery
     `[F-007, F-010]`.
   - [ ] Creased cells appear only beside the plaque, or the cells pulse with the heartbeat `[F-005, F-152]`.

### D.2 Platelet (resting; activated) (rev. 2026-12-03, science / cost review)

1. Real appearance. Resting: a smooth lens-shaped disc with no nucleus; 2-4 micrometres wide, lesson model 3.6 x 1.0
   micrometres, about half as wide as a red cell `[F-017]`. Activated: it rounds up into a compact ball and throws
   out thin spikes "within seconds" `[F-018]` (the number of seconds was read by nobody, `[F-019]`); the flat spread
   stage is dish data without flow `[F-018]`; in a clot the platelets are fused into lumpy masses `[OPEN-2]`. Real
   colour of one platelet: no confirmed row (`[F-025]`, Unverifiable); drawn pale grey, unlabelled (C.1). NOT found:
   number and length of spikes. Board: resting `[R1 A-02]` (public domain), `[R1 A-13]` (look only); activated
   `[R1 A-01]` (public domain, false colour), `[R1 A-12]` (CC BY), `[R1 A-14]` (look only).
2. Shape recipe. Resting: a lathe of an oblate spheroid, 7.2 x 2 cm in the scene `[F-144]`, per-instance width inside
   2-4 micrometres `[F-017]` (the flow note uses +/- 10%). No pits, no bumps. Activated: one mesh with the topology of
   a small sphere whose spike vertices exist from the start and lie collapsed on the surface; one per-instance weight
   moves it from lens to ball and pushes the spikes out. The ball is about 2.4 micrometres across, 4.7-5 cm of scene,
   two thirds of the lens width: a DERIVED MODEL VALUE (a sphere of the same volume as the lens; science review W-12,
   answer 5), not a measurement and not shown as a number. 5 to 9 spikes about as long as the ball is wide: ART
   ESTIMATES, no number on screen (X-12). Two states are required and built: smooth lens, spiky ball. The flat stage
   is left out (SH-03): at most a slight settling of the balls into the mound of D.11; it is never a scan target.
3. Material recipe. Cell material family, Platelet Grey, weak thickness tint, wrap, soft rim, matte. The activated
   platelet keeps the same colour: no row says it changes. Findability in S1-06 comes from the rim-colour uniform of
   the cell family (the whole platelet population brightens in UI Cyan at the silhouette; 0 extra draws) and from tick
   marks in one instanced quad mesh (1 draw, 2 triangles per platelet; D.0 item 7), not from a tint. Whether a pale
   platelet can be found against the pale wall with no highlight at all is experiment L-13.
4. Motion that sells it. Resting platelets are carried and flip freely; they are EVERYWHERE in the stream. Near the
   wall they are mildly denser (X-05): the excess is a redistribution inside the total, made by where lanes are
   sampled (S1 D.4: factor 1.35 in the outer 0.4 m, 1.245 over the outer 1 m, inside the lesson range of `[F-056]`);
   no platelet is added for it, and they never steer toward the wall or a wound. Capture on a hero instance (Scene 3,
   S1 F.3): it arrives on its lane, is caught on a fine thread to the surface (X-18: "Catching protein - drawn as a
   thread; the real one is far too thin to see", `[F-101]`), stops, and only then, under the replay clock, rounds up
   and puts out spikes. The on-screen wording for the shape change is "within seconds", never a number `[F-018]`.
5. Level of detail and budget (hyp.). One platelet per 20 red cells at every tier `[F-015]` (AB-01): 272 for 5,450
   red cells at P100 (the only count; PB D.2 carries the same). Platelets are few, so each has its own lane and no windows (S1
   G.2): a detailed mesh on the lanes within 3 m of the eye line, a simple mesh on the others, out to the haze limit.
   The first draft's "not drawn beyond 12 m" is withdrawn (SH-05): the count ratio then holds in every zone and audit
   A-01 needs no special case.

   | Mesh | Where | Geometry | Triangles | Scene 1: P100 / P50 / P25 | Scenes 2-3, flow shown: P100 / P50 / P25 |
   |---|---|---|---|---|---|
   | Scan plate, resting / activated | read-out slot | lathe 12 x 7 / spiked ball | 120 / about 300 | 1 each | 1 each |
   | Resting, detailed | lanes within 3 m of the eye line | lathe 8 x 5 | 48 | ceiling 160 / 80 / 40 (the lane layout uses about 83 / 41 / 21) | ONE mesh for all lanes: 168 / 84 / 42 |
   | Resting, simple | all other lanes, to 20 m | flattened octahedron | 8 | ceiling 112 / 56 / 28 (the layout uses about 185 / 93 / 46) | - (render review 8: no near and far variants in Scenes 2-3) |
   | Total platelets | | | | 272 / 136 / 68 | 168 / 84 / 42 |
   | Triangles per eye / per frame (ceiling) | | | | 8.6 k / 17 k; 4.3 k / 8.6 k; 2.1 k / 4.3 k | 8.1 k / 16 k; 4.0 k / 8.1 k; 2.0 k / 4.0 k |
   | Activated, on the wound (Scene 3) | 3-4 m on the side slope, or 4.2-6.1 m in WT (A.4); 7-14 px there, spikes unresolved | 20-sided ball with 4 spikes | 44 | - | 600 / 300 / 150, on the mound surface only, drawn by `count` over birth-sorted instances |

   2 draws per eye in Scene 1, 1 in Scenes 2-3. The lane layout realises 268 platelets for its 5,365 red cells and
   needs about 5.5 k triangles; the cost rows of part F carry the ceiling. The activated and passing platelets of the
   clot are platelets that have gathered at the wound, not the flowing ratio (PB D.2).
6. Exaggerations and labels. (a) X-05 while S1-06 is active, both halves: "Measured in artery-size tubes; not
   measured in a living coronary artery". (b) Spike number and length: `userData.exaggeration = 'art-estimate'`, on
   the simplification pages (X-12). (c) Capture under the slow-motion clock with "waiting between platelets cut out"
   (X-21); the shape change under the replay clock (X-03). (d) The thread of X-18. (e) Wording note for SCRIPT, not
   art: a platelet is never called a "cell" in a student string (FACTS ruling P); internal names such as
   `Cell_Platelet_Active` are not affected.
7. Wrong if (at P100, P50 and P25):
   - [ ] A resting platelet is a ball, is spiky, or is as big as a red cell: it must be a smooth lens about half as
     wide as a red cell (audit ratio 0.26-0.52: 2-4 micrometres against 7.8) `[F-017]`.
   - [ ] The count is not one platelet per 20 red cells among the flowing cells (audit: 20 +/- 1), or platelets are
     seen only at the wall, or visibly line it, or the middle of the stream is empty of them `[F-015, F-056]`.
   - [ ] A spiky platelet drifts in the stream before the tear, or a platelet steers toward the wound, or the
     activated platelet has another colour `[F-018, F-101]`.

### D.3 White cells (unstained; slide card: neutrophil, monocyte, lymphocyte) (rev. 2026-12-03, science / cost review)

1. Real appearance. Floating in blood: rough spheres about as wide as a red cell, NOT two or three times wider (those
   sizes are from cells flattened on a slide) `[F-020]`; sizes of monocytes and lymphocytes in flow were read by
   nobody `[F-021]`. The surface is folded, with short finger-like projections about 0.3 micrometres long `[F-023]`.
   From outside the types cannot reliably be told apart (`[F-024]`, Unverifiable; used as a design choice); the
   nucleus is not visible. Real colour of one cell: no confirmed row (`[F-025]`); drawn pale, unlabelled. Rare: about
   one per 700 red cells `[F-015]`; mix of types `[F-016]`. Stained and flattened on a slide: neutrophil 10-12
   micrometres with a nucleus of 2-5 lobes, monocyte 12-20 with an indented or horseshoe nucleus, lymphocyte 6-9 with a
   round nucleus `[F-022]` (that it "nearly fills the cell" is `[OPEN-9]`). The colours of the stain have no row
   (C.2; amendment A-11). Board: `[R1 A-02]` (public domain), `[R1 A-15]` (public domain, false colour added),
   `[R1 A-16]`, `[R1 A-30]` (look only). No reference image of a stained smear is in R1's list.
2. Shape recipe. Unstained: a subdivided icosahedron, 12-17 cm in the scene `[F-144]` (neutrophil 16.6 cm), with a
   very small lumpiness baked into the vertices at load; the folds and projections (6 mm at this scale, `[F-023]`) are
   a tiling normal texture generated at load, not geometry. Two size classes only: larger (neutrophil, monocyte) and
   smaller (lymphocyte): the weak form of "monocytes are bigger than lymphocytes" that the evidence allows. Types are
   assigned by the mix of `[F-016]` (8 cells: 5 neutrophils, 3 lymphocytes; S1 D.3) but look alike from outside, on
   purpose.
   Slide card (Q-10, step S1-05; approved by the science review, answer 3; card rule FIXED in T-004/10 per UI-31 and
   UI_RULES J.4): a "slide card" shows what a stain is, a flattened, dyed cell on glass, beside a still copy of the
   floating cell. Smear sizes in the scene's units: neutrophil disc 20-24 cm, monocyte 24-40 cm, lymphocyte 12-18 cm
   `[F-022]`, against the 12-17 cm floating cell. At smear size a 40 cm disc fits neither the read-out slot (8 x 9
   degrees, about 17 x 20 cm at 1.25 m) nor a figure picture (at most 33 cm high), so the card is a FIGURE PAGE:
   - The floating cell (a still copy from the scan plate's mesh and material, A.4 (a)) and the three smear discs are
     drawn side by side, all reduced by ONE common factor, so that the RATIO between them (what teaches "smaller in
     flowing blood", AB-19) is exact. Factor 0.4 on a page with a button row (picture 40 x 9.6 degrees, 21 cm high:
     the largest monocyte disc 16 cm, under the 17 cm left beside the foot); 0.7 on a page without one (40 x 14.9
     degrees). The four objects with gaps take about 52 cm (24 degrees) at 0.4.
   - Magnification of the page as drawn size over real size: 20,000 x 0.4 = 8,000x (14,000x at 0.7). The foot of
     UI-31 carries it and a scale bar (10 micrometres = 8 cm drawn at 8,000x); both are computed by the build from the
     factor, never typed. The strip's note says that the magnification differs (UI-52); X-06 and X-10 apply.
   - Sizes at 0.4 (15.2 px per degree): floating cell and lymphocyte disc 33 to 50 px, neutrophil disc 56 to 67 px
     with lobes of about 15 px, monocyte disc up to 110 px: every nucleus shape is a SHAPE (A.4).
   - One nucleus mask per type (lobes, kidney, round), all in ONE dye tint on one neutral pale body (C.2, AB-06).
3. Material recipe. Unstained: cell material family, Leuko Pearl, wrap and rim stronger than on red cells (pearly), no
   thickness tint, the normal texture, matte with a faint broad sheen. Slide card: flat, unlit, Stain Dye on Slide
   Pale, with the label of X-06.
4. Motion that sells it. Carried with the stream, turning slowly (the texture shows the turn). No rolling and no
   sticking on healthy wall, and none nearer than 0.3 m to it `[F-060]` (S1 D.4). Over the plaque only, one hero
   monocyte rolls and sticks (D.8). The search assist of S1-04 (S1 D.5; X-21): the COUNT is never raised; at most one
   white cell that is hidden at that moment is put on a lane that carries it through the scan window; it never
   appears or vanishes in view, and the steered cell is never the nearest cell to the glass.
5. Level of detail and budget (hyp.). One white cell per about 700 red cells at every tier `[F-015]`. Each has its own
   lane; all are moved by the CPU (8 at most).

   | Mesh | Where | Geometry | Triangles | Scene 1: P100 / P50 / P25 | Scenes 2-3: P100 / P50 / P25 |
   |---|---|---|---|---|---|
   | Scan plate | read-out slot | icosphere, 3 subdivisions | 1,280 | 1 | 1 |
   | Detailed | lanes within 5 m of the eye line | icosphere, 2 subdivisions | 320 | 4 / 2 / 1 | ONE mesh: 4 / 2 / 1 (render review 8) |
   | Simple | other lanes, to 20 m | icosphere, 1 subdivision | 80 | 4 / 2 / 1 | - |
   | Triangles per eye | | | | 1.6 k / 0.8 k / 0.4 k | allowance 1.0 k / 0.5 k / 0.3 k |

   2 draws per eye in Scene 1, 1 in Scenes 2-3. Slide card: drawn into the figure page's own canvas (no mesh of its
   own); three nucleus masks of 256 x 256, one channel; the floating-cell copy rendered once at boot.
6. Exaggerations and labels. (a) Slide card: X-06, full text, with "flattened". (b) The count is NOT raised to make
   the search of S1-04 easier; the timing of one cell is steered and that is disclosed (X-21). (c) A monocyte on the
   slide card must not suggest that the scanned cell WAS a monocyte: none is expected among 8 white cells (S1 D.3).
7. Wrong if (at P100, P50 and P25):
   - [ ] A floating white cell is clearly wider than a red cell (audit ratio 0.75-1.1) `[F-020]`.
   - [ ] A nucleus, lobes, granules or any dye colour is visible on a floating cell, or a dye colour appears anywhere
     but the slide card, or the card shows a type-specific cytoplasm colour before a FACTS row exists
     `[F-022, F-026]`.
   - [ ] More than about one white cell per several hundred red cells is in view (8 / 4 / 2 in Scene 1), or a white
     cell rolls or sticks on healthy wall `[F-015, F-060]`.
   - [ ] The slide card is not larger than the floating cell beside it, the four are not drawn at ONE factor, or the
     page lacks its foot (scale bar and magnification, UI-31) `[F-020, F-022]`.

### D.4 Plasma and haze (rev. 2026-12-03, science / cost review)

1. Real appearance. Plasma is a clear, light amber liquid `[F-012]`. Whole blood is not see-through at all at this
   scale: a line of sight meets a red cell after about 12 cm of scene (10-40 cm) and is blocked essentially completely
   after about 36 cm `[F-011, F-147]`; a layer of a tenth of a millimetre (2 m of scene) is already saturated red
   `[F-008]`. Arterial blood is bright red and is never drawn dark `[F-010]`. No image of this view exists: no camera
   has looked across flowing blood at this magnification. The haze is therefore a declared stand-in.
2. Shape recipe. No geometry. The haze is the fog of B.2 with four parameters: where it starts (3 m since T-005 step 3, J.3; was 5 m),
   where it is complete (20 m, shared with S1 B.3), the near tint (Plasma Amber, thin) and the far tint (Blood Haze).
   The tint is a function of the distance from the EYE only. The first draft's "term that makes the stream side
   redder and darker than the wall side" is DELETED (AB-04): the haze stands for the cells not drawn, those cells are
   nearly as dense at the wall as anywhere (0.8 of the bulk in the outer 0.4 m, `[F-053]`), and a pale amber zone
   along the wall would be a drawn plasma sleeve, the cell-free layer that `[F-054, F-055]` exclude for a 3 mm
   artery. The wall side of the picture may be BRIGHTER than the stream side: that is the lamp on a pale surface
   seen through the same haze, lighting and not haze hue. The far end of the view is closed by fogged wall geometry
   and a closing shell, never by a transparent volume; the clear colour is never seen (PB C row 14).
3. Material recipe. One patch of the global fog code, compiled once, owned by the render module; this document owns
   the constants (two colours, two distances, the reddening strength per material family). Optional and unproven: at
   most 2,000 additive points beyond 8 m whose brightness (never hue) flickers without direction, only for the at
   most 3 seconds of "real speed" in S1-01 (UI-05: beyond 5 m and at least 70% hazed; the streaks themselves are on a
   small screen). It never pulses with the heartbeat and is not the far-core surge, which is removed for good
   (science review C-06). An experiment, not a promise.
4. Motion. None. The haze has zero velocity in the seat frame and is never particles drifting near the seat (RC-02).
   In the calm view the world outside the cockpit is Glass Calm (B.2, C.3).
5. Budget (hyp.). 0 triangles; one `length`, one `smoothstep`, one or two `mix` per fragment, hypothesis under 0.3 ms
   per frame over the whole view, bounded by sweep stage C3 (render review 11). The optional points: one draw per
   eye, point size inside the device's range (render review 17).
6. Exaggerations and labels. The haze is the largest simplification of the lesson: it replaces the cells that are not
   drawn. It is covered by the thinning label (X-02) and undone once by the fixed true-density step (E.3).
7. Wrong if:
   - [ ] The distance is clear, black or blue space, or the opposite wall can be seen `[F-011, F-145]`.
   - [ ] A pale band without red lies along the wall, or the haze is paler near the wall than at the same distance
     from the eye in the stream `[F-053, F-054, F-055]`.
   - [ ] The haze reads as dark, venous, maroon or brown blood: its hue must stay on the scarlet side `[F-010]`.
   - [ ] The haze drifts, swirls, pulses, carries light shafts or caustics (RC-02).
   - [ ] Banding steps are visible in the gradient, or any tone falls below 13/255 `[R3 CL-35]`.

### D.5 Endothelium (cell outline, alignment with flow, nuclear bulge; disordered over the plaque) (rev. 2026-12-03, science / cost review)

1. Real appearance. A continuous pavement of very flat, spindle-shaped cells that all point along the flow, each with
   one gentle bump where the nucleus sits; about 30-50 micrometres long and 10-30 wide, under 1 micrometre thick at the
   edges (generic artery values from reviews, NOT measured in human coronary arteries) `[F-035]`. Borders are fine
   seams, not gaps `[OPEN-6]`. At branches and inner curves, where plaques start `[F-052]`, the cells lose their
   alignment and become rounder polygons `[F-035]`. Over an established plaque: irregular cells, white cells stuck to
   the surface, small bare patches with platelets on them `[F-038]` (a continuous carpet is not required and not
   drawn, AB-14). Real colour of the healthy wall: milky-white, smooth-surfaced `[F-037]`. The sugar coat (glycocalyx)
   is invisible and is left out (Q-12; `[F-036]`, Disputed, used only to leave it out). Height of the nuclear bump:
   NOT found. Board: `[R1 A-34]` (CC BY, real-colour angioscopy of a normal segment), `[R1 A-17]` (look only; mouse
   aorta, false-colour fluorescence), `[R1 A-18]` (look only; SEM of human coronary endothelium over plaques). No
   openly licensed en-face SEM of arterial endothelium was found by R1.
2. Shape recipe. The wall is the floor the cockpit stands on and the ground of the picture (A.3): a surface of radius
   30 m `[F-145]` that curves up ahead and to the back and runs flat along the stream. The paving is one tiling
   pattern generated at load: cells grown from seeds on a staggered lattice stretched along the flow, so that tiles
   come out 0.6-1.0 m long and 0.2-0.6 m wide with pointed ends `[F-144]`. The generator writes four channels: surface
   slope (two), height (a slightly raised seam and one low, elongated dome per cell) and a cell number for a small
   per-cell brightness jitter. One parameter, `disorder`, runs from 0 (aligned spindles) to 1 (polygons with no
   preferred direction); a mask blends the disordered pattern in over the plaque footprint. A second mask, `bald`,
   removes the cell layer in patches (Scene 3 and the erosion card) and shows a matte fibrous under-layer. The relief
   near the seat is BAKED into vertex positions and normals once, at load (render review 13): no formula and no
   texture fetch per vertex per frame. The wall near the seat never moves; the plaque footprint is a separate patch
   (D.9). The bump is "low": an art estimate (X-12), visible mainly in grazing light, never a number on screen.
   What "a piece of that wall" means (SH-02): the 20,000x window has no branch in it (the straight piece is 360 m
   long, `[F-030]`); the map of D.6 shows that the lesson's piece of wall lies just beyond a branch, on the wall
   opposite the dividing edge, where plaques form `[F-052]`.
3. Material recipe. Wall Milk with Wall Shade in the seams and round the bumps (baked into the colour channel); a wet,
   broad highlight broken up by the height pattern, so the wall glistens without looking like plastic; small wrap;
   `dithering` on; anisotropic filtering 4 on the wall pattern if the device offers it, else 2 (render review 13). The
   agent brief's "faint glycocalyx sheen" is superseded by Q-12: the highlight belongs to the wet cell surface. Texel
   density (render review 13): a 1,024-pixel pattern over 8 m would give soft cell borders inside 3 m. Starting
   choice for L-5: the pattern repeats every 4 m (256 texels per metre; the repeat must then pass "not findable"), and
   inside 4 m the borders come from the baked relief and its normals.
4. Motion. None. The wall does not pulse, breathe or scroll (UI-03). At this slow motion that is the truth, not an
   omission: one heartbeat lasts about 71 minutes of shown time `[F-152]`. Plaque growth moves a surface slowly and at
   least 1.5 m from the seat (RC-11), only under the age dial with the flow hidden.
5. Level of detail and budget (hyp.). Near relief patch 8 x 8 m on a 10 cm grid: 12.8 k triangles; middle ring to
   12 m: 8 k; far ring to 20 m with the closing shell merged into it: 4 k. Sum 24.8 k / 49.6 k triangles, 3 draws per
   eye, one wall program. By A.3 the forward sill hides the wall nearer than 2.6 m, the strip and the bar hide it out
   to 4.2 m, and the caption out to 7 m in standard task steps (in wall-work steps WT shows 4.2-6.1 m), so the relief
   patch is seen mostly to the sides and in read steps: whether it is needed at all is L-5 with E-R3-09. The worked
   wall lies 4.0-6.0 m out horizontally, just beyond the near patch: the plaque patches carry their own relief and
   REPLACE the wall over their area (PB D.2, "worked wall"), with no coplanar faces. Textures: aligned pattern 1024 x 1024, four channels, with mipmaps (5.33 MiB); disordered pattern
   512 x 512 (1.33 MiB); a 256 x 256 one-channel grain (0.09 MiB): 6.75 MiB.
6. Exaggerations and labels. Bump height: art estimate (X-12). Glycocalyx omitted: teacher guide and one summary line
   on the simplification pages (X-13). Tile sizes are generic artery values and are not printed on screen `[F-035]`.
7. Wrong if:
   - [ ] The wall is a smooth, featureless or pink tube: it must be milky white and paved `[F-035, F-037]`.
   - [ ] The paving of healthy wall runs across the flow, shows gaps or holes between cells, or is cobblestone; or the
     plaque footprint is as orderly as healthy wall `[F-035]`.
   - [ ] The wall pulses or its texture scrolls (UI-03) `[F-152]`.
   - [ ] The tile repeat can be seen along the vessel, or (headset) the wall reads as flat wallpaper within arm's
     reach (E-R3-09).

### D.6 Wall layers in section (intima, media, adventitia), as far as the lesson shows them (rev. 2026-12-03, science / cost review)

1. Real appearance. From the channel outwards: the inner layer (the lining and a layer under it that is NOT thin in
   human coronary arteries and thickens from childhood, `[F-034]`); a sheet of elastic tissue, wavy in sections; the
   middle layer (smooth muscle arranged round the vessel); the outer layer (collagen-rich tissue with small vessels)
   `[F-032]`. Shares of the wall thickness in OLD, non-narrowed arteries: outer 0.40, middle 0.36, inner 0.27
   `[F-033]`; whole wall about 0.75 mm `[F-031]`, which is 15 m of scene `[F-145]`. No source for a young wall exists
   in FACTS: at 15 the inner layer is drawn thinner, without a number `[F-033, F-034]`. All colours in published
   sections are dyes `[F-096]`; the unstained wall is pale. Board: `[R1 A-20]` (CC BY-SA; Masson trichrome, whole wall
   with thick intima), `[R1 A-23]` (look only; Movat and other stains, human coronary).
2. What the lesson shows, and the shape recipe. The first draft put the lining, the cap, the whole core and the muscle
   band into one cut "3 m wide and 2-3 m deep". At 20,000x the plaque is 17.5 m thick at dial mark 4 and 35 m at age
   52, the core is 180 m long, and even the unaffected aged inner layer is 4 m (science review W-11; S1 F.2; `[F-033,
   F-080, F-145]`): the picture was 5 to 10 times too thin and unlabelled (AB-03). Option (a) of the review is taken:
   TWO pictures, each honest at its own scale.
   (a) The wall window at cell scale (S2-01, S2-04 to S2-06): TRUE DEPTH ONLY. Where it stands (T-004/10; A.4):
   - For S2-05 and S2-06 (cap, foam cells, top of the core), the DEFAULT (accepted by the coordinator, routed to
     SCENES, whose I.8 B said "none"): the WINDOW BLOCK of A.4 (b), 4.0 to 5.0 m ahead in the
     world window, 2.5 m along the stream, 1.5 m of true depth, its cut face nearly square to the line of sight
     (about 31 x 19 degrees at 4.5 m); a red cell beside it is about 30 px and the haze has taken almost nothing at
     that distance if it starts at 5 m (L-4, L-9). Shown with the flow hidden (it is, under the age dial).
   - For S2-01 and S2-04 (lining, fatty streak, the monocyte that enters and rounds up): a shallow true-depth cut in
     the floor wall inside WT (4.2 to 6.1 m, wall-work layout). No sight line in WT shows more than 0.77 m below the
     lining, which is enough there; its far face is seen at 17 to 20 degrees of grazing.
   - Fallback for both: the first revision's notch in the rising wall 7 to 11 m ahead (standard layout), a ramp from
     the near edge at 7 m to a far face 1.5 m deep at 11 m, about 15 x 7 degrees; a red cell beside it 12 px.
   It shows, top to bottom, what is really within 1.5 m of the surface (0.77 m in the WT cut; whatever lies deeper
   is not drawn there): at age 15 the lining (a line thinner than a platelet is wide, `[F-144]`) and the pale
   inner layer with a few yellow dots `[F-077]`, each a GATHERING of droplets at least about 4 cm across (6 px or
   more at 6.1 m; SCENES I.8 B), never a single speck; later the lining, the fibrous cap at its true 1.1 m `[F-086]`, foam
   cells, and the TOP of the core. Neither the elastic sheet nor the muscle is ever in this window: they lie metres
   below. The lower edge of the face is a broken edge with a ladder of tick marks one red-cell width apart (drawn
   marks, no text) that runs out of the picture: "it goes on". The window is cut where the plaque's upstream shoulder
   lies (S1 F.2, O-02), at least 1.5 m from the seat (RC-11).
   Naming: this is the WALL WINDOW everywhere (SCENES no longer says "cut-away"); the layers, the bulge and the
   channel are shown on the map only, never in the window.
   (b) The cross-section map, at its own magnification (100x is the flow note's choice inside `[F-156]`; the label
   states the value used, X-10): the whole artery cut across, drawn from the same plaque state as the window (S1
   B.1): three layers in the proportions of `[F-033]` for the 52-year-old wall, the wavy elastic line, the whole
   plaque with core and cap, the channel, the wall pushed OUTWARD while the channel keeps its size `[F-085]`, the ring
   of age 15 for comparison (S2-05). A small cyan frame on the map marks the part the wall window shows: at mark 4
   about a twelfth of the plaque's thickness. A second small drawing on the same page shows the artery along its
   length with a branch, the plaque just beyond it on the wall opposite the dividing edge, and a mark where the
   cockpit stands (SH-02; `[F-052, F-030]`). The map is the small map of the read-out slot in task steps and a figure
   page at the reveals (the figure layout exists: UI-34, C.2a; settled in UI_RULES J.8), with the foot of UI-31.
   The small map in the read-out slot is about 120-150 px wide (A.4 (a)): its ring of age 15 and the cyan frame are
   drawn with lines that stay 2 eye-buffer px or more at that size, never hairlines.
3. Material recipe. Specimen lighting: the cut faces are lit flat, with no rim. Window: Cap Ivory matrix, Lipid Yellow
   dots, Foam Butter, Core Paste; no tint is needed here, these are the real colours of part C. Map: Cap Ivory, the
   Elastic Line as a drawing convention (TINT, not a stain: AB-09), Media Rose with fine stripes running round the
   vessel, Adventitia Linen with a loose weave and small vessel dots, Blood Scarlet channel; unlit. A thin bright bevel
   marks the edge of the window as a deliberate cut. Opening the window: by default a still swap of the lid under a
   world fade, as SCENES words it ("a still change of material, not a motion"); the window block of A.4 (b) appears
   and leaves only that way. If look-dev wants a reveal: a moving
   clip position with a one-pixel alpha-to-coverage edge; not an opacity fade (4x MSAA gives five coverage levels and
   would band) and not hashed alpha on a surface this large (render review 16; E-R3-07 on the device).
4. Motion. Only the reveal and the slow growth under the age dial (RC-11). Because the layers of the map change
   continuously under the dial they are GEOMETRY driven by uniforms (ring and lens meshes), not a canvas that is
   redrawn (PB E.5 rule 3); only the frame, the digits and the patterns are a canvas, drawn once at boot.
5. Budget (hyp.). Window: ONE merged mesh for all faces, at most 6 k triangles, 1 draw (render review 8: not three
   slabs). Map: about 2 k triangles, 2 draws, inside the allowance for UI plates and screens; one 1024 x 1024 canvas
   with mipmaps (5.33 MiB) for frame, digits and patterns, 0 redraws per frame.
6. Exaggerations and labels. X-09 "cut open; colours added" as one callout on the window; X-23 ("lifted out")
   while the window block is in view; X-10 and the foot of UI-31 on the map; proportions on the map come from old
   arteries `[F-033]`. The window carries NO depth exaggeration, so the reserved row X-19 is not used.
7. Wrong if:
   - [ ] The wall window shows the elastic line, the muscle layer or the whole core: nothing deeper than its true
     1.5 m may be in it `[F-031, F-033, F-080]`; or a lifted block is in view without X-23, or moves towards the
     student, or flow lanes pass through it.
   - [ ] The cap next to a red cell is not about 7 to 8 red-cell widths thick at the rupture-prone stage `[F-086]`,
     or the map and the window disagree about the plaque state.
   - [ ] All three layers appear in any view without that view's magnification on its frame `[F-156]`.
   - [ ] Dye colours (purple, blue-green, bright red) appear on a cut, or the muscle is drawn running along the vessel
     instead of round it `[F-032, F-096]`.
   - [ ] The lining itself is drawn thick: it is thinner than a platelet is wide `[F-144]`.

### D.7 LDL particles (enlarged - labelled) (rev. 2026-12-03, science / cost review)

1. Real appearance. About 18-23 nanometres across, about 1/350 of a red-cell width `[F-071]`. At 20,000x that is
   0.4 mm `[F-144]`: invisible, and smaller than the wavelength of light, so a particle has no "look"; any picture of
   it is a model `[F-026]`. It is carried through the cells of an unbroken lining; no hole or wound is needed
   `[F-070, F-071]` (the first draft's "healthy-looking lining" is withdrawn, AB-13). Held under the lining, the
   particles change chemically and clump `[F-072]`. No reference image exists.
2. Shape recipe. A plain bead (icosahedron), all beads the same size, drawn about 50 times too large: about 2 cm
   (factor approved by the science review, answer 12; the label states the factor actually used). The bead stays
   clearly smaller than a platelet and clearly larger than a fibrin thread, so that nobody takes it for a cell.
3. Material recipe. Deliberately not biological: LDL Gold, almost unlit, with a small soft additive halo on the near
   beads only (200 quads of about 0.8 x 0.8 degrees, 12 x 12 pixels at 15.2 per degree, about 1% of one eye buffer,
   one instanced draw; render review 17). A marker, not a body. Gold is a declared tint in the family of fat. Where a
   bead is a DOT (under 5 px, A.4), the halo is what makes it findable: it reads as a gold speck, and many specks
   gathering on one patch is the picture; its shape is never claimed there.
4. Motion. Beads ride lanes with the plasma, without jitter (S1 E.5); they never swarm or aim at the wall `[OPEN-7]`.
   Most pass; only inside the footprint of the future plaque do a few enter `[OPEN-8]`: a bead sinks through the BODY
   of a lining cell (it shrinks into the surface), never at a seam between two cells and never through a hole. No
   vesicle is drawn: it could not be drawn at one consistent scale. The monocyte of D.8 uses the seam: the two must
   not look alike. Where it is seen (A.4): in the wall target zone, 4.2 to 6.1 m away, a 2 cm bead is 2.9 to 4.1 px,
   a DOT at every distance there: the student sees gold specks gather on and under the lining, not the story of one
   bead. The path of ONE bead through the body of a lining cell is shown in a nearer form: by default a still copy on
   a figure page with moments side by side (on the surface, half sunk into the cell body, under the lining,
   clumped), each bead 8 px or more with its halo and the foot of UI-31. The bead's ENLARGEMENT on this figure
   differs from the world's factor (the picture has its own magnification), so the figure states its OWN X-07
   factor next to its foot, computed by the build like the foot: SCENES S2-03's two figure pages of one
   still drawing (I.8 B). Under the lining the beads gather,
   clump and change tint toward Lipid Yellow: the colour change is
   a SYMBOL for chemical change and carries the label of X-16 `[F-072]`. States and timing are the flow note's (S1
   F.2); in the wall each bead compares its entry age with the age clock, and beads are drawn by `count` over
   birth-sorted instances, so nothing unborn is submitted.
5. Level of detail and budget (hyp.). Near, to 4 m: 20 triangles x 200. Far, 4-10 m: 8 triangles x 1,300. 14.4 k /
   28.8 k triangles, 2 draws per eye plus 1 for the halos, Scene 2 steps S2-03 to S2-05 only. Not scaled by the tier
   multiplier (a fixed part of PB D.2); fallback-ladder step 5 halves it to 750 beads, the label unchanged.
6. Exaggerations and labels. X-07 on the label strip whenever a bead is in view: "LDL particles are drawn about N
   times too large and coloured; a real one is 350 times smaller than a red cell. Each dot stands for very many."
   ("LDL particles", not "fat particles", which suggests droplets from food; no number for "very many" until a row
   exists.) X-16 while the tint changes. `userData.exaggeration = 'enlarged'`.
7. Wrong if:
   - [ ] A bead is in view and the label of X-07 is neither on the strip nor displaced by a higher note of SCENES rule 9
     `[F-071]`.
   - [ ] A bead is as large as a platelet, or has a surface that makes it look like a cell.
   - [ ] Beads enter through a visible hole, wound or seam, or move as a swarm that aims at the wall, or enter outside
     the plaque footprint `[F-070, F-071, F-072]`.

### D.8 Monocyte entering, macrophage, foam cell (rev. 2026-12-03, science / cost review)

1. Real appearance. Over early plaques, and not on healthy wall, monocytes roll and attach `[F-060, F-062]` (seen in
   mice; never filmed in a human coronary artery). White cells leave the blood by squeezing between the cells of a
   vessel wall `[F-158]`. In the wall the monocytes become macrophages, take up the changed fat and fill with
   droplets: foam cells `[F-073]`; the inflammation does not resolve, and more cells keep arriving `[F-074, F-076]`.
   Foam cells are swollen cells packed with pale yellow droplets `[F-075, F-094]`. Size of a human foam cell: NOT
   found; an art estimate without a number is allowed `[F-084]`. Board: `[R1 A-22]` (CC BY; H&E and one immunostain;
   an artery of the brain, not coronary), `[R1 A-23]` (look only).
2. Shape recipe. Monocyte: the larger white cell of D.3. Entering (hero, CPU): it flattens against the lining, a blunt
   foot leads, it passes at a SEAM between two lining cells, the seam closes behind it and no hole remains (approved
   with `[F-158]`, science review answer 13); it rounds up below. Seen in the wall window of D.6, which is deep
   enough for it. Macrophage: the same ball with three or four slow, broad lobes. Foam cell: the lobed ball swollen
   to 2-4 red-cell widths (art estimate, no number on screen, `[F-084]`), a surface texture of packed bubbles, paler
   round droplets showing under the surface. The player's own cell (S2-04) grows by a step with each of the four
   droplets it takes in; the droplets are plain Lipid Yellow balls large enough to aim at (RU-11).
3. Material recipe. Monocyte: Leuko Pearl. Macrophage: pearl with a breath of yellow. Foam cell: Foam Butter, bubble
   normal texture, high wrap and a strong thickness tint, so it looks like butter full of bubbles; no emissive term.
   Dead foam cells lose their outline into Core Paste. No fat-stain red anywhere `[OPEN-5]`.
4. Motion (states and times are the flow note's, S1 F.2). ROLLING only inside the plaque footprint, at about real
   speed, with BOTH labels of X-15 on screen. ARRESTED, ENTERING, ENGULFING: authored and shortened; from the arrest
   on the clock label changes to X-17 ("Shortened: in the body these steps take far longer - days to weeks in all").
   The cell is slower after each droplet. At the end it STAYS: the wording allowed is "more fat keeps arriving than
   they can carry away; they stay" `[F-074]`, never "cannot move" or "trapped for ever" (SH-04; that fat-laden cells
   stay has no claim with a source yet). Others arrive after it `[F-076]`. In the blood, contacts are chance contacts
   and nothing hunts; inside the wall the macrophage does move toward what it takes up `[F-073]` `[OPEN-7]`.
5. Level of detail and budget (hyp.). Hero 1,280 triangles; other moving cells 320, up to 30 instances; 12 droplets x
   20 triangles: 11.1 k / 22.2 k, all CPU-moved (under 100 instances), inside the 3 CPU-moved draws of Scene 2. The
   still foam cells of the plaque interior are ONE instanced mesh (60 x 80, render review 8; counted in D.9). Not
   scaled by the tier multiplier.
6. Exaggerations and labels. X-15 (two labels) while a cell rolls; X-17 by state; foam-cell size and rolling distance:
   art estimates (X-12).
7. Wrong if:
   - [ ] A white cell rolls, sticks or enters anywhere but over the plaque footprint, or rolls without both labels of
     X-15 `[F-060, F-062, F-063]`.
   - [ ] The label "about real speed" stays up after the cell has stopped rolling `[F-153]`.
   - [ ] The cell goes in through a hole or tears the lining, or the seam stays open, or foam cells lie in the blood
     or on top of the wall instead of under the lining `[F-158, F-073]`.
   - [ ] The foam cell is a smooth yellow ball without bubbles, or glows, or carries a dye colour `[F-075]`.

### D.9 Plaque: lipid core, cholesterol crystals, fibrous cap, calcification (rev. 2026-12-03, science / cost review)

1. Real appearance. The plaque is INSIDE the wall, under the lining. The artery first enlarges outwards; the channel
   stays near normal until the plaque fills about 40% of the area inside the elastic sheet `[F-085]`. It starts in
   youth `[F-077]` and grows over decades, in jumps `[F-088]`. Student stages `[F-078, F-159]`: fatty streak - fat
   pool - core with a cap - large soft core under a thin cap. The cap of a rupture-prone plaque is under 65
   micrometres `[F-086]`; whether a thin cap was once thick is not known `[F-079]`. The core is a paste of cell debris
   and free cholesterol: not a liquid, not a solid lump; about 9 mm long `[F-080]`, 180 m of scene `[F-145]`, far
   larger than any view. Its colour: yellow paste, pale to deeper yellow, never brown `[F-094, F-099]`; bleeding
   inside the plaque is not shown `[F-083]`. Crystals: thin four-sided plates and rods or needles, colourless and
   glassy; slides show only the empty slits they leave `[F-081]`. Their size in human plaque was NOT found, and
   "crystals pierce the cap" is NOT confirmed `[F-084]`. Calcium: specks of 0.5-15 micrometres, later larger pieces
   `[F-082]`. Plaques seen from inside are white or yellow `[F-094]`; "yellow means thin cap" is not a rule
   `[F-095]`. Board: `[R1 A-23]` (look only; the best coronary reference), `[R1 A-21, A-22]` (CC BY; brain arteries),
   `[R1 A-34]` (CC BY; real colour), `[R1 A-28, A-29]` (look only; real colour).
2. Shape recipe. The plaque state (burden, lumen, cap thickness, core share by age) is the flow note's (S1 F.2) and
   feeds the window, the map and Scene 4 from one set of numbers.
   (a) Seen from the channel: one smooth analytic bump of the lumen radius, the SAME function that steers the cells
   round it. For the first four dial marks it does not rise at all: the plaque grows away from the student and is
   seen only in the wall window and on the map. At the last mark the channel narrows by about 29% in diameter (S1
   F.2): at cell scale the student sees the upstream shoulder as a broad slope, never a whole hill; the wall beside
   the cockpit never moves (RC-02, RC-11).
   (b) Inside, at TRUE scale, in the wall window of D.6 only (AB-03): the cap as a slab with the parameter
   `capThickness` in scene metres. On the patient's path it is 1.1 m (55 micrometres) at both late marks: no picture
   and no dial step shows a cap becoming thinner `[F-079]`; "thin" is stated by measurement, the stage names are those
   of item 1. At the place that will tear the slab is about 0.5 m `[F-087]` (art guidance only; not a student
   number). Below the cap the TOP of the core: a lumpy paste surface that runs out of the window. Crystals as
   instances: thin four-sided plates and stretched prisms at random angles, in a spread of sizes from below one
   red-cell width to several, never uniform, none through the cap (art estimate, no number; science review answer 7).
   Foam cells at the shoulder and under the cap. Calcium: a few small pale angular specks, 1-30 cm `[F-144]`; larger
   plates only on the map. New vessels and bleeding inside the plaque are not shown.
   (c) Whole, on the map and in Scene 4, at those views' own magnification: the lens of the plaque with core and cap,
   the wall pushed outward `[F-085]`.
3. Material recipe. Cap: Cap Ivory, a streaked fibre normal texture, matte to satin; where it is thin the base colour
   moves toward Lipid Yellow with `exp( -capThickness * k )` and the highlight grows a little. The picture may show
   yellow through a thin cap; no caption, task or hint may state it or use it as a rule, and the lesson never asks a
   student to find the thin place by its colour `[F-095]`. Core: Core Paste mottled with Lipid Yellow, wet-matte,
   clearly yellow, separated from the foam cells by texture and crystal glints, not by darkness (AB-05). Crystals:
   Crystal Glass, low roughness, a small sharp highlight; opaque, no refraction. Calcium: Calcium Chalk, fully matte,
   grainy.
4. Motion. Growth only under the age dial, in steps, slowly, at least 1.5 m from the seat, with the flow hidden
   (RC-11). Nothing pulses.
5. Level of detail and budget (hyp.). Lumen-side patch 15 k triangles, 1 draw (its own program with the analytic
   bump). Interior by its parts: core 8 k, cap 4 k, crystals 300 x 12 = 3.6 k, calcium 100 x 20 = 2 k, foam cells 60 x
   80 = 4.8 k: 22.4 k (the first draft wrote "about 30 k"; the budget keeps 30 k as the allowance, and the true-depth
   window needs less of the core than the first draft's lens). Draws, with the merges the budget assumes (render
   review 8): core 1, cap 1, crystals and calcium ONE instanced mesh, foam cells ONE instanced mesh. Textures: cap
   fibres 512 x 512 two-channel (0.67 MiB), core 512 x 512 four-channel (1.33 MiB), bubble normal 512 x 512
   two-channel (0.67 MiB). Morph targets only on the hero cap of Scene 3 (D.10). Not scaled by the tier multiplier.
6. Exaggerations and labels. The age clock (X-03: years per second of the running dial step) with "Typical ages; in
   each person it goes faster or slower" `[F-159]`; X-09 on the window; crystal size and number: art estimate (X-12).
   The cap is drawn at TRUE thickness and the panel may say only the line of `[F-086]`: "thinner than 0.065 mm -
   about 8 red cells" (the 23 micrometres at the tear is not a student number, AB-15). The stretch shown is a small
   part of a much longer and deeper plaque: the map says so with its frame.
7. Wrong if:
   - [ ] The plaque sits ON the inner surface, or bulges into the channel before the last dial mark: the lining must
     run unbroken over it and the channel bar must hardly move before then `[F-085]`.
   - [ ] The core is brown, dark or bloody, looks like a liquid-filled bubble or a hard lump, or crystals pierce the
     cap `[F-080, F-083, F-084, F-094]`.
   - [ ] A cap is seen getting thinner, or the vulnerable cap is drawn thicker than about 8 red cells, or any picture
     shows a pipe silting up `[F-079, F-086, F-092]`.
   - [ ] A caption, hint or task uses "yellow = thin" `[F-095]`.

### D.10 Rupture site and erosion site (rev. 2026-12-03, science / cost review)

1. Real appearance. Rupture: a tear in the thin cap, usually at the "shoulder" where the cap joins normal wall, that
   lets the blood meet the soft core: pale yellow paste `[F-099]`. At tears the cap measured about 23 micrometres
   (fixed tissue, art guidance only) `[F-087]`. How fast a cap tears: no source. Erosion: a clot on a plaque with NO
   tear, where the lining has worn away `[F-098]`; platelets lie on the bare patch `[F-038]`. Board: `[R1 A-23]`
   (look only), `[R1 A-18]` (look only). No real-colour image of a rupture is in R1's list.
2. Shape recipe. Rupture: the hero cap, at most 6 k triangles, with TWO morph targets: a split along the shoulder; the
   flap lifted a little. "Intact" is the base mesh (render review 14). The targets are created before the first render
   and morph normals are on, or the flap shades flat. The width of the opening is an art estimate (X-12). The flap is
   about 0.5 m thick. Erosion is not staged as a scene: if the optional line of S3-07 gets a picture, it is a still
   card showing the `bald` patch of D.5 with platelets on it (not a carpet, AB-14).
3. Material recipe. Flap: Cap Ivory with a frayed fibre edge cut out by `alphaTest` with alpha-to-coverage, on an
   opaque, depth-written material (render review 16); fallback if the headset does not resolve coverage (E-R3-07): a
   plain geometric edge. Exposed paste: Core Paste with Crystal Glass glints: pale yellow, never brown, nothing that
   reads as rot. Nothing red comes out of the wall: the blood is already outside it, in the channel.
4. Motion. A cue of at least 2 s: a cyan inverted hull of the hero cap (D.0 item 7c) and a soft tone. Then the tear
   opens over seconds, side-on, 3 to 4 m away on the side slope of the deposit (A.4 (c)), or 4.2 to 6.1 m in the wall
   target zone if the seat cannot stand beside the slope (RC-15 asks for at least 3 m). The flap opens along the
   stream, across the view: no flap vertex moves within 60 degrees of the line to the eye, nothing moves toward the
   face. Morph weights are uniforms. No burst, no spray, no fragments carried off; the clot grows in place `[F-099]`.
   The tear is an authored animation; after a calm view it plays again from its cue (SCENES rule 4).
5. Budget (hyp.). Ruptured patch 25 k / 50 k triangles including the hero cap; 2 draws; the cue hull 1 draw and at
   most 1.3 k triangles from the lesson overlays. The morph variant is its own program and is on the warm-up list (PB
   E.3). Morph data is a texture read per vertex: about 48,000 reads per frame, negligible (render review 14).
6. Exaggerations and labels. During the tear the time field reads X-22, "Model animation: how fast a real cap tears
   is not known", not "replay" (AB-16). Opening width and speed: art estimates (X-12). Erosion card, the line of
   `[F-098]` unchanged: "Not every heart attack starts with a tear. In autopsy studies about one clot in three formed
   where the plaque's lining had worn away without a tear."
7. Wrong if:
   - [ ] The rupture is a burst, or throws fragments into the stream, or debris floats off to "become" the clot
     `[F-099]`.
   - [ ] The tear sits in the middle of a thick cap: it must be at the shoulder and the cap must be thin there
     `[F-086, F-099]`.
   - [ ] The exposed core is brown or dark, or anything reads as a bleeding wound: red liquid leaving the wall
     `[F-099]`; part G.
   - [ ] A time factor or the word "replay" is on screen while the cap tears.

### D.11 Thrombus: platelet aggregate (pale), fibrin mesh, red thrombus; contracted clot (optional) (rev. 2026-12-03, science / cost review)

1. Real appearance. Clotting is wound-sealing in the wrong place `[F-100]`. One clot, laid down in order. Platelets
   are caught on the exposed surface within thousandths of a second `[F-101, F-102]`. First, directly on the tear and
   in fast flow, a platelet-rich mass: greyish-white. Later, upstream and downstream where the blood has slowed, red
   cells caught in fibrin: dark red `[F-107]`. Clots sucked out of coronary arteries are mostly fibrin on their imaged
   surface, then platelets, with fewer red cells (surface shares, not volume: no percentage on screen) `[F-108]`.
   Fibrin fibres are about 0.1-0.2 micrometres thick, one fortieth to one ninetieth of a red cell, and branch mostly
   in threes into a three-dimensional net `[F-106, F-109]`; pore sizes were read by nobody `[F-110]`. In a clot that
   has pulled tight the red cells are pressed into close-packed many-sided blocks; how long that takes is not known
   `[F-111]`. A laboratory model gives the only timing `[F-103]`; "60 seconds" is not a real span `[F-112]`. Board:
   `[R1 A-05]` (public domain), `[R1 A-06]` (CC BY-SA), `[R1 A-10]`, `[R1 A-11]` (look only), `[R1 A-08, A-09]` (look
   only; many-sided red cells).
2. Shape recipe. The stages and their clock are the flow note's (S1 F.3).
   (a) Capture: six platelets arrive on their lanes; each is held by a fine thread to the surface (X-18) and stops,
   still a smooth lens. (b) Pale mound: one lumpy mesh that grows with a uniform `[OPEN-2]`; activated platelets (D.2)
   are instanced only on its surface, the inside is never drawn. (c) Fibrin: instanced prisms without end caps, joined
   into a branching three-dimensional graph with three threads at most junctions, each with a slight sag computed at
   build time. In the scene every thread is a THREE-sided prism, 6 triangles (render review 4: at 3 to 5 pixels
   across five sides cannot be told from three); the five-sided form exists only on the scan plate. Instances are
   sorted by birth time and the net is woven by raising `count`: no unborn segment is ever submitted at zero length.
   (d) Red part: trapped red cells are medium-mesh discs with a capture time, in front of a dark mass mesh whose
   normal texture is a pattern of packed cells, so there is never a see-through gap. Threads stay visible in and
   round the red part, and where a cell is shown caught the mesh openings are drawn smaller than a red cell
   `[F-110]`. (e) Contracted clot: an EXTRA (S3-08), OFF in the default build until a physician agrees (FACTS ruling
   4; science review answer 11): one compact mesh on the scan plate whose surface is a mosaic of many-sided cells.
   Coin stacks of red cells behind the clot are left out (answer 10; `[F-007]`). White cells in the clot are left
   out (X-13).
   Thread width, stated honestly (T-004/10: MEASURED eye buffer, 15.2 px per degree straight ahead, PB C note 1). A
   true thread is 2-4 mm of scene `[F-144]`. One pixel is 3.4 mm at 3 m and 5.7 mm at 5 m, so a true thread is 0.6 to
   1.2 pixels wide at 3 m and under half a pixel in the wall target zone: it would shimmer or vanish. A thread
   survives 4x MSAA as a continuous line from about 3 pixels: 10.3 mm at 3 m, 14.5 mm at 4.2 m, 17.2 mm at 5 m, 21 mm
   at 6.1 m (a horizontal thread needs about 12 % more, the buffer being coarser vertically). The science review caps
   the drawn width: a thread stays thinner than a platelet is thick, 2 cm, about 10 times true or less; "if that is
   not legible, raise contrast, not width" (AB-17). A 2 cm thread is 4.4 to 5.8 px on the side slope at 3 to 4 m
   (A.4 (c): a line), 2.9 to 4.1 px in the wall target zone (AT THE LIMIT beyond about 5 m), 2.5 px at 7 m. Starting
   value for L-6: 2 cm (5 to 10 times true; the label carries the factor used), pale threads on the dark mass and
   against the grey mound's shadow side for contrast, judged first on the side slope. If L-6 fails, the remedy is
   contrast or the nearer form, never a rope. The ONE thread at true thickness beside a red cell is shown on a
   FIGURE PAGE (A.4 (a)), at a scale where it is 3 px or more (the red cell then 270 px or more across, cropped or
   edge-on), not on the scan plate: at about 150 px the plate would draw it at 1 to 2 px.
   Net copy on the scan plate (SCENES I.8 B: S3-04, and S3-03 on routes without S3-04): a STILL copy of a piece of
   the net about 0.4 to 0.5 m of scene across, rendered from the same instanced threads and materials, with one
   trapped red cell for scale (about 45 px) and the foot of UI-31. The threads keep the drawn 2 cm width (X-08 is on
   the strip), about 6 px there: branching in threes, slight sag and the openings smaller than the red cell `[F-110]`
   are readable on the plate and nowhere else in the world.
3. Material recipe. Mound: Thrombus Pale, matte, soft wrap. Threads: Fibrin Thread, matte, unlit enough to hold their
   contrast. Red mass: Thrombus Dark. Trapped discs: the red-cell material, pulled toward Thrombus Dark as their
   capture ages (packed cells are red by overlap `[F-008]`). Pale where platelets dominate, dark where red cells are
   trapped; never glossy, no wet highlight on anything red (part G).
4. Motion. Growth only; the flow is hidden during the replay (still haze) and the monitor needle goes on beating.
   Passing platelets ride lanes; most pass and some stay `[OPEN-8]`; none steers to the wound. Threads grow first
   where the clot meets the wall, then through and round the mass `[F-106]`; discs are caught where the stream has
   slowed; then stillness.
5. Level of detail and budget (hyp.). The clot has a form for every tier (render review 4; PB D.1); L-10 judges the
   reading order "pale, threads, red" on the P100 form (the default) and on the P50 form (the first fallback).

   | Part | Triangles each | P100 | P50 (first fallback) | P25 |
   |---|---|---|---|---|
   | Activated platelets on the mound surface | 44 | 600 | 300 | 150 |
   | Fibrin segments, three-sided | 6 | 3,000 | 1,500 | 750 |
   | Trapped red cells (medium mesh) | 80 | 400 | 200 | 100 |
   | Passing platelets (on lanes) | 48 | 250 | 125 | 63 |
   | Scaled part, k triangles per eye | | 26.4 + 18.0 + 32.0 + 12.0 = 88.4 | 44.2 | 22.1 |
   | Mound 6 k and dark mass 8 k (not scaled) | | 14.0 | 14.0 | 14.0 |
   | Clot, per eye / per frame | | 102 k / 205 k | 58 k / 116 k | 36 k / 72 k |

   The first draft had 114 k per eye at every tier with five-sided threads (30 k); the three-sided threads return
   12 k per eye at P100 to the budget; PB D.2 now carries 88.4 k for the scaled part, and its tier ceilings are not
   lowered (the 12 k stays unallocated). 6 draws per eye.
   Contracted clot on the scan plate: 4 k. The CPU moves only the instances being captured at that moment (S1 needs
   9; the budget allows 300); everything else is driven by birth time on the GPU.
6. Exaggerations and labels. X-08 "Fibrin threads drawn N times too thick" while the net is in view, N passed to the
   label from the constant that draws it (S1 G.6); X-18 for the catching thread; the clocks of X-03: capture under
   "Slow motion 5,000x - waiting between platelets cut out" (X-21), then ONE computed replay factor for the whole
   replay (the label reads the factor the build computes from the step lengths: 47 with S1's 12 s stage, which SCENES
   I.8 C.5 adopts; never "about 35x"; the number does not belong to this document) with "a laboratory model; hours to
   days in a patient" `[F-103, F-104,
   F-154]`; far fewer threads than in a real clot and the growth between the measured points drawn by us (X-12); the
   contracted clot, if ever shown: "Later (time not known)" (X-14).
7. Wrong if (at P100, P50 and P25):
   - [ ] The clot is red from the first moment, or is a loose ball of whole discs: the order must be pale platelets,
     then threads, then trapped red cells, with threads visible in and round the red part `[F-107, F-108]`.
   - [ ] Fibrin is rope-thick or a flat spider web: in the scene no thread is as thick as a platelet (2 cm) and the
     label of X-08 is up; on the figure page of true thickness one thread is one fortieth to one ninetieth of a red
     cell wide `[F-109]`; the scan-plate net copy is missing on a route that shows the clot.
   - [ ] A red cell is shown caught in an opening wider than itself `[F-110]`.
   - [ ] The clot is made of plaque debris or drifts in from elsewhere, a platelet steers to the wound, or the clot
     looks wet and gory `[F-099, F-101]`; part G.
   - [ ] A real span of seconds is given for the clot `[F-112]`.

### D.12 Heart muscle downstream (how its state is shown without gore) (rev. 2026-12-03, science / cost review)

1. What has to be conveyed. A heart attack: part of the heart muscle gets no blood `[F-113]`. At first the damage can
   be undone; cells begin to die after about 15-20 minutes in the innermost layer and the dead zone spreads outward
   over hours (dog experiments) `[F-114, F-115]`; dead muscle heals into scar `[F-128]`, with no duration in the row
   `[OPEN-11]`. Which part of the heart the lesson's artery feeds is in NO row `[OPEN-10]`. There is deliberately no
   reference board: the state is a DIAGRAM (RC-16).
2. Shape recipe. No region of the heart is marked as fed by the lesson's artery until FACTS has the row (AB-08;
   amendment A-22). The diagram is therefore NOT a heart with a coloured territory. It is a wedge of heart wall, from
   inner to outer layer, with a bracket that marks it as ONE PART of the heart wall, and above it a schematic artery
   with the blocked place; the rest of the wall is drawn running on to both sides, unhatched, so that a full wedge is
   never read as "the whole heart" (AB-18, FM-14). Four states, drawn by pattern: gets blood (none); gets no oxygen,
   can still recover (single hatching); dead muscle (cross-hatching); scar, later (stipple). The front moves only
   when the student turns the clock dial (S3-06): nothing for the first 20 minutes, then from the innermost layer
   outward (S1 F.3); no number, no counter that runs by itself, nothing that reads as "20 safe minutes" `[F-114]`. In
   Scene 4 the same wedge shows saved muscle and, as a separate picture marked "Later", the scar: never a scar minutes
   after the stent. The legend of S4-06 comes in TWO stages (SCENES S4-06, I.8 C.8): figure page 1 shows the wedge
   with the legend WITHOUT the scar entry (and its fixed illustration label); page 2 adds the stipple and the entry
   "scar (later)", its first use. So the diagram is drawn twice from one atlas: legend of three entries, legend of
   four; page 1 draws NO scar at all (no stipple, no entry, no scar shape: the dead part is cross-hatched only). The jury demo shows page 1 only.
   (Update 01: the Scene 0 heart below is SUPERSEDED by the two beating hearts of K.3; the wedge diagram stays.)
   Scene 0 heart: a football-sized "classroom anatomical model" beyond the UI shell (UI-42): a painted-plaster look,
   arteries as raised tubes, the lesson's artery selectable and named `[F-027]`; no territory is painted on it. It is
   a model of a heart, on purpose, and it does not beat: the heartbeat is the needle of the patient monitor (D.14).
   Scene 0 stills (AB-21, X-20): each of the four pictures behind the dial carries its own magnification line
   `[F-156]`; a still that shows separate cells in a vessel shows thinned blood and carries the thinning label. The
   "cells as dots" still has ONE ringed dot at a fixed place, which returns in the same direction as the hanging red
   cell of Scene 1 (SCENES I.4: the app does not know where the student looks). That this still matches what students
   saw under the school microscope is unchecked `[F-156]` and is not claimed by the art.
3. Material recipe. Diagram: unlit, the diagram colours of C.1 with a drawn legend of single words. Lobby model:
   matte, slightly desaturated Muscle Rose; arteries by shape; no blue vessels `[F-010]`.
4. Motion. None by itself.
5. Budget (hyp.). Diagram: a small unlit mesh whose strips take their state from a static pattern atlas, changed only
   when the student moves the dial; one 512 x 512 canvas with mipmaps (1.33 MiB) for legend and patterns, drawn at
   boot; under 1 k triangles, 1-2 draws inside the UI allowance. Lobby model: 12 k / 24 k triangles, 2 draws. Stills:
   part F, Scene 0.
6. Exaggerations and labels. X-11: the legend "gets blood" / "gets no oxygen - can still recover" / "dead muscle" /
   "scar (later)" and "Times measured in animal experiments; in people they vary". X-20 on the stills.
7. Wrong if:
   - [ ] Any part of a heart outline is marked as the region this artery feeds, before a FACTS row exists `[OPEN-10]`.
   - [ ] Heart or muscle appears as realistic flesh, as bleeding or dying tissue, or life-size round the student
     (RC-16).
   - [ ] The wedge changes at once, or by a counter that runs by itself, or shows a number: it must start after a
     delay, spread from the inner layer, and move only with the student's dial `[F-114, F-115]`.
   - [ ] Dead muscle and scar share one pattern, or a scar appears without "Later" `[F-128]`, or the scar pattern or
     its legend entry is visible before page 2 of S4-06.
   - [ ] The states differ by colour alone, or veins are drawn blue.

### D.13 Guide wire, catheter, balloon, stent (strut scale) (rev. 2026-12-03, science / cost review)

1. Real appearance. Guide wire 0.36 mm `[F-125]`. Catheter sizes were read by nobody (`[F-126]`, Unverifiable): no
   number on screen `[OPEN-4]`. The route is from the wrist `[F-122, F-160]`; the balloon comes first, then the mesh
   tube `[F-161]`. Stent struts are 60-81 micrometres thick `[F-124]`; the build (a lattice of zig-zag rings joined
   by links, flat struts) has no row `[OPEN-4]`. A strut is 8-10 red cells thick and the wire 46: cells and tools
   cannot share one magnification `[F-145]`. Balloon and stent press plaque and clot against the wall; they do not
   remove them `[F-123]`. Board: `[R1 A-32]` (CC BY-SA; modern alloy stent), `[R1 A-31]` (public domain; an old
   thick-strut design), `[R1 A-33]` (look only; six designs), `[R1 A-25, A-26]` (CC BY-SA; ultrasound and light-echo
   pictures). No angiogram image is in R1's list.
2. Shape recipe. Scene 4 is at 100x (the flow note's choice inside `[F-155]`; the label states the value used): the
   3 mm artery is 30 cm wide, a strut 6-8 mm, the wire 3.6 cm. The stage is a still model of the artery cut
   lengthwise, beyond the UI shell. No blood moves in it (S1 F.4). Wire: a swept tube with a soft coiled tip.
   Balloon: a pleated fold that opens into a cylinder with tapered ends by one radius uniform. Stent: rings of
   crowns built from instanced rectangular-section segments, links between some crowns only, opened ring by ring by a
   radius uniform; the pattern follows the class of modern designs and copies no product. After the stent the plaque
   and the clot are still there, pressed flat, and the vessel is about 14% wider inside its elastic sheet (S1 F.4).
   The X-ray screen is a greyscale canvas on the second shell at 1.75 m (UI-41): dark contrast-filled branches on
   grey `[OPEN-3]`. The single-strut inset of S4-09 (a beam 1.2-1.6 m thick at 20,000x beside red cells, `[F-124]`)
   is a still picture rendered once at boot, with its own magnification line and, because it shows separate cells,
   the thinning label.
3. Material recipe. A metallic stock material with no environment map would be black except for the lamp's highlight
   (render review 15). Wire and stent therefore use ONE hand-written satin material with an analytic two-colour
   reflection: the fill's two colours looked up along the reflected view direction, about ten instructions, no
   texture. Plan B, only if look-dev rejects that: one small static reflection texture on the tool materials
   (`material.envMap`), never `scene.environment`. Wire: Tool Steel. Stent: Stent Alloy. Balloon: Balloon Frost,
   opaque, with a rim. Catheter: Catheter Slate.
4. Motion. The wire advances at one fixed speed while the trigger is held (S4-03); the balloon opens slowly; the stent
   opens ring by ring; plaque and clot are pressed into the wall, which gives way outward. Small, slow motions on a
   still model. The steps are SHORTENED: the wire travels from wrist to heart in seconds and the balloon is held for
   seconds; Scene 4 never claims "real time" (FM-03). Between the first balloon and the contrast run the flow bar of
   the monitor shows a drawn "not measured yet" state, not zero (FM-07).
5. Budget (hyp.). Artery model 20 k; wire, catheter and balloon 5 k; stent 2,000 segments x 8 = 16 k, one draw; room
   8 k: with the common part 89 k / 178 k triangles, 42 / 84 draws. X-ray canvas 1024 x 1024 with mipmaps (5.33 MiB);
   inset still 1024 x 512 (2.67 MiB with mipmaps).
6. Exaggerations and labels. Strip (X-03, X-10): "Magnification 100x - 1 m here = 1 cm - steps shortened"; standing
   note "different magnification: single cells are too small to see here"; on the balloon step "A real balloon stays
   pumped up for 15-30 seconds" `[F-123]`; the inset carries its own magnification; the drug coating is not shown
   (X-13). For SCRIPT, on the simplification pages: "In this story the treatment works completely. In real life it
   does not always." `[F-127]`.
7. Wrong if:
   - [ ] Cells are visible beside the whole stent or wire in one view without a second magnification label
     `[F-145, F-155]`.
   - [ ] The stent is a fine sieve or a coil spring instead of a sparse lattice of crowns and links `[OPEN-4]`
     (the first draft's "round-wire" is dropped from this line: AB-22).
   - [ ] The plaque or the clot vanishes when the channel opens `[F-123]`, or the X-ray screen is in colour.
   - [ ] "Real time" is on the strip, or the flow bar reads zero while a channel is open `[F-127, F-155]`.

### D.14 Cockpit and instruments (rev. 2026-12-03, science / cost review; SCENES I.4; LD-26)

1. What it is. Nothing real: the frame of the fiction. Its jobs are comfort (rest frame, occluder, fixation aid; RC-01,
   RC-04) and scale (part E). It is NOT a place for text or controls: nothing is read and nothing is pressed on the
   sill or the console (UI-42; SCENES I.4; LD-26). The shell placeholder (`src/core/cockpit.js`, read only) has a floor
   disc, an open frame and a console; the names `Cockpit_Root`, `Cockpit_Floor`, `Cockpit_Frame`, `Cockpit_Console`
   are a contract. Names this document adds or uses: `Cockpit_Lamp`, `Cockpit_ScaleRod`, `Cockpit_Monitor` (with its
   parts `Cockpit_HeartGauge` and `Cockpit_FlowGauge`), `Cockpit_MagDial`, `Cockpit_AgeDial`, `Cockpit_DensityLever`.
2. Shape recipe. An observation gondola that STANDS ON THE WALL: the flow hull is a ridge along the stream, closed down
   to the wall surface, and nothing flows beneath the seat (A.3; S1 B.2a, E.7, ruling C-07; UI_RULES A.2). Nothing
   hovers. The visible cockpit floor is on the tracked floor; the skirt below the sill takes up the difference to the
   wall (-0.10 to +0.60 m) and is never in view (UI-15). Every drawn part of the cockpit lies INSIDE the ridge of
   S1 E.7: H = 1.95 m x c(s) x r(a), top 1.95 m above the wall, slope at most 0.5 along the stream over 6.13 m each
   way, falling to zero 2.1 m to the side (1.12 m high at 1.0 m, 0.83 m at 1.2 m). Checked for the parts below
   (arithmetic of this revision): the near sill (top about 0.95 m above the wall, 0.54 m forward) is 0.76 m inside;
   far cheeks whose outer face stands 1.25 m out would be only 1 cm inside at yaw 31, so they stand 1.10 to 1.15 m
   out and are 12 cm or more inside.
   - Sill. Inside the forward 60 degrees its top stays below elevation -25 degrees (UI-43, final), under the control
     bar. Outside the forward 60 degrees two SHOULDERS rise to -10 degrees, the upper bound UI-43 allows, beside and
     below the instrument slots. Where they start is fixed by parallax (UI-43): a shoulder that is part of the near sill
     (about 0.6 m from the eye) shifts 7 degrees against the shell when the head moves 0.15 m sideways, so it starts at
     yaw 37 or beyond; a FAR CHEEK, a raised side of the hull 1.10 to 1.15 m out (horizontally) from E, shifts only
     0.6 degree against the shell (0.15 x (1 / 1.15 - 1 / 1.25) rad) and starts at yaw 32, 1 degree outside the slots
     and the flank plus that shift; it stays inside the ridge (above). PREFERRED: the far cheeks. Share of the
     default view (96 x 90 degrees), plain angle arithmetic: the sill 20 of 90 degrees across the full width = 22.2 %;
     far cheeks 2 x 16 x 15 degrees = 5.6 %: about 28 % against the 25 % of RC-04. FALLBACK (near shoulders from yaw 37): 2 x 11 x 15 = 3.8 %, about 26 %, a margin of one point that a plain
     angle count cannot guarantee. Either way the cockpit is opaque across the whole lower edge and in both lower
     corners. Not a pixel count: L-11 measures it with a mask from E and from eye heights 1.10 / 1.35 m
     (`shot:view-coverage`), DC-R4-01 judges it; a standing eye is re-checked (UI_RULES J.7 item 7). Nothing on the
     shoulders is read or pressed, and none may hide a slot, the monitor, the flank, the strip, the bar or the teacher
     mark from a head moved 0.15 m (`audit:ui-unobstructed`).
   - Back. A slender frame over the back arc and an upper ring that carries the lamp (`Cockpit_Lamp`). Variant for
     L-11, proposed by the render review (finding 6) and NOT assumed in any cost row: an opaque back hull, so that
     nothing behind the seat can be seen and the population is built only for the forward 200 degrees (the same
     instances then give 1.8 times the density). It needs the flow note and xr-interaction-engineer.
   - Instruments are quads on the UI shell 1.25 m from E, in the FINAL zones of UI_RULES (A.3), not on the console.
     Beyond yaw 21 there are drawn marks and digits only, at most 4 characters each, never a word (UI-43). CONTROL slot
     (writing-hand side): one of the dials or the hold button. READ-OUT slot (other side): the scan plate, the small
     map, the small heart-muscle diagram, the pressure gauge, a small screen of UI-31 (at most 15 degrees wide if it
     moves). At most one instrument per slot.
   - The patient monitor `Cockpit_Monitor` (UI-44): ONE fixed, read-only instrument in zone M (yaw 22-30 on the
     read-out side, elevation +6 to -2.5), the same place in every scene from S0-04 to the end; it never moves, never
     leaves, is never a target, and carries no word and no digit. One drawing, one word: its moving reading is the
     NEEDLE everywhere, in every document (never "trace"). Two readings: a needle that beats at real speed
     (`Cockpit_HeartGauge`, travel at most 3 degrees of visual angle, brightness constant: no flash, UI-84) and a bar
     for the flow in this artery (`Cockpit_FlowGauge`). Exactly two drawings, and it follows the heartbeat SOUND:
     LIVE while the heartbeat plays (needle and bar in UI Cyan on Panel Ink); PAUSED in every calm state and whenever
     the heartbeat rests for another reason (while time is stopped, during every age-dial run, while the S1-07 button
     is held; SOUND_LIST e99b692). NOT on the pages of S3-91: they are not a calm state, the heartbeat plays and
     the monitor is LIVE there (SCENES I.8 C.3; UI_RULES). PAUSED drawing: both readings FROZEN at their last
     LIVE values and dimmed to Monitor Paused (C.3), under a drawn pause mark of two upright bars in Panel Text,
     2.5 degrees high (UI-44 asks 2 or more), each bar 0.5 degree wide with a 0.5 degree gap, centred on the face.
     Widths (UI-80): the needle, the bar's outline, the pause bars and every outline or pip at least 0.15 degree
     wide (about 3 mm at 1.25 m, 2.3 px). NEVER a needle lying flat or a bar dropped to zero that the story did not put there:
     after the blockage the bar stays at its story zero and the needle where it stopped, both dimmed under the pause
     mark, so that a pause cannot read as "his heart has stopped" `[F-164]`. The change between the two drawings takes
     at most 0.3 s with the sound's fade, by a colour uniform; brightness never rises above LIVE. The two drawings
     differ in greyscale by SHAPE (the pause bars), not only by brightness (`shot:states`). Inside LIVE the flow bar
     has a drawn "no reading yet" form (an empty dashed outline, never zero) between the first balloon and the
     contrast run (D.13): a reading, not a third drawing. Every reading that changes continuously is geometry (needle,
     bar, dial mark), never a canvas redraw (PB E.5). The words that say what it shows live in the reading panel and
     the strip's monitor note (UI-52), never on it.
   - Label strip: a zone of the UI shell, owned by UI_RULES; it is no longer "along the top of the sill".
   - Scale rod (`Cockpit_ScaleRod`): a thin graduated rod fixed to the cockpit that reaches 1 m out over the wall,
     WITHOUT any text or plate (SCENES I.4); the scale-bar field of the strip draws the same rod beside its value, so
     the picture links them. The engraved rule of the first draft stays only as a pattern without characters.
   - No shutters. Every calm state makes the "glass" opaque by a fade to Glass Calm (UI-13); nothing sweeps across
     the view. There is no glass surface: the fade is one uniform mix inside the fog code, the same at every distance,
     never a change of the fog distances (B.2; UI-08). Narrow additive reflection strips along the frame suggest
     glass; they are never a layer over the view.
3. Material recipe. Stock standard material: Cockpit Graphite, matte; Cockpit Steel, satin. No mirror finish. The only
   lights on it are instrument marks in UI Cyan. Instrument faces: Panel Ink, opaque, unlit, not tone-mapped (UI-33).
4. Motion. The frame never moves (RC-01). Dials move in steps; the needle beats; the scan plate holds still copies;
   instruments appear and disappear in place by a short opacity change inside their own material (UI-14), which makes
   them UI corners, not full-view layers.
5. Budget (hyp.) (render review 7). The "common" part of every scene is 40 k / 80 k triangles and 30 / 60 draws:
   - Draws per eye: cockpit 8 (all static parts MERGED per material: graphite, steel, cyan marks, rod, lamp housing);
     UI plates and screens 6 (the instruments share ONE texture atlas on one or two meshes; the label strip is one
     mesh; the reading panel; the control bar); controllers and rays 8 (models merged after loading, or a simple
     procedural handle: xr-interaction-engineer, PB open point 4; today's models alone are about 20 draws per eye);
     lesson overlays 6 (D.0 item 7); glass strips and veil 2.
   - Triangles per eye: cockpit 12.0, scale rod 0.2, controllers 9.0, panels and screens 2.0, overlays 6.0, reserve
     10.8 (the 1.0 k the budget kept for shutters returns to the reserve).
   - Textures: one instrument atlas 1024 x 512 with mipmaps (2.67 MiB) in place of the first draft's two 512 x 512
     canvases; none redrawn per frame. The label strip is a UI canvas sized per UI-38 (as committed: 1,280 x 128
     with mipmaps; PB E.4 and E.5 count it); this document sets no number of its own. Its legibility at foveation 0.5 is a device check (DC-UI-01).
6. Exaggerations and labels. The cockpit and the "nano-medic" are the story frame (Q-04); the lamp is declared (X-01).
   For the teacher guide only: the hull is treated as part of the wall by the flow (FACTS simplification 34, pending).
7. Wrong if:
   - [ ] Any part of the cockpit moves against the seat frame, or hides a panel, a slot, the strip or the control bar
     from E (RC-01; `audit:ui-unobstructed`).
   - [ ] A character, a number or a control is on the sill, the console or the scale rod (UI-42).
   - [ ] Blood passes beneath the seat, or the flow reaches the lower corners of the view, or the cockpit covers less
     than 25% of the default view (RC-04; S1 B.2a).
   - [ ] The cockpit is so bright, glossy or detailed that it draws the eye from the biology, or an instrument glows
     in a colour that biology uses (yellow, red) instead of UI Cyan.
   - [ ] A shutter, slat or wipe crosses the view (UI-13); the monitor shows a flat line, a needle lying flat or a bar
     at zero that the story did not put there, or a PAUSED drawing without the pause mark; it is LIVE in a calm state or PAUSED while the heartbeat plays; it
     moves, leaves, carries a word or a digit, or reacts to the ray (UI-44).
   - [ ] A shoulder rises inside yaw 37 while it is part of the near sill, or above elevation -10 anywhere (UI-43).

## E. Density and depth (rev. 2026-12-03, science / cost review)

### E.1 The thinned working view

What is true: at real density a cubic metre of scene holds about 625 red cells, 31 platelets and 0.9 white cells
`[F-146]`, and the view ends after about 12 cm (10-40 cm) `[F-147]`. What is drawn: a population that surrounds the
seat in a slab 40 m long and out to 20 m (S1 B.3), in three tiers by one multiplier (D.0 item 5).

The thinning, from the flow note's formula (S1 D.2, G.6, H.3; arithmetic re-done by the science review, W-4). The first
draft's "1 real cell in 47 / 175 / 810" came from a layout in which all cells sat inside one viewing cone; it was too
small by about six times and is WITHDRAWN (AB-02; render review 6).

| | P100 | P50 (first fallback) | P25 |
|---|---|---|---|
| Scene 1: N in the scan zone (the label's N; S1 D.2, T-004/10) | about 310 | about 640 | about 1,200 |
| Scene 1: farther lanes (3-8 m; 8-20 m) | 1 of about 1,200; 1 of about 6,400 | twice as thin | four times as thin |
| Scenes 2-3: N in the scan zone | about 520 | about 1,000 | about 2,200 |
| Scan zone, Scene 1: mean spacing of drawn red cells (S1 D.2) | 0.80 m | 1.01 m | about 1.3 m |
| Share of a sight line across the stream covered by cells, Scene 1 (S1 D.2) | 10.5% | 5.4% | about 2.7% |

- N is not a number of this document. The label reads N = 78,375 / (full-detail red instances submitted) from the
  simulation at run time and changes in the same frame as the scene, the tier or a governor step `[F-148]`. The text
  is X-02: "about 1 of N shown near you, fewer farther away".
- The first draft's preference, "thin evenly out to 8 m so that one N is true wherever cells can be told apart",
  cannot be bought: it needs about 3,660 medium-mesh instances, three times the 1,200 allowed (render review 6). The
  science review would welcome it if a sweep ever allows it; the label rule would not change.
- What this means for the picture, stated plainly (SH-01): at the default tier P100 the scan zone holds about TWO red
  cells per cubic metre (mean spacing 0.80 m), and about 1.3 in Scenes 2-3 (0.94 m); at P50 half of that. A label does not undo that picture: the take-away
  would be "blood is a clear liquid with a few cells". The thinned view is approved only together with the fixed
  true-density step (E.3). Whether P100, and P50 as the fallback, still read as blood is experiment L-2; where the floor lies (one red cell per
  3 cubic metres at P25 in Scenes 2-3) is a question the science review puts to a human biology teacher.

The view is composed in zones round the seat (A.3: the eye is 1.20 m above the wall; the seat faces across the stream;
the flow crosses the view in one direction only, RC-07, RC-09).

| Zone | Distance from the eye | What is in it | What it is for |
|---|---|---|---|
| Keep-out | under 0.75 m | Nothing ever (RC-09) | Comfort |
| Portrait | 0.75 to about 4.2 m | The full-detail cells (the scan window: lanes within 3 m, within 3 m along them), crisp, every detail of D.1-D.3; the scale rod | The scanner tasks; the "it is real" moment |
| Crowd | to 8 m | Medium-mesh cells; the hand-over from the full mesh happens HERE, in clear view (D.0 item 4) | Count ratio, rarity of white cells, variety of orientation |
| Fleck | 8-20 m | Low-mesh discs losing contrast and turning red; platelets and white cells on their simple meshes | Depth, the sense of a multitude |
| Haze | beyond 20 m | Colour only | Stands for every cell not drawn |

Rules:

- The count ratio holds among the drawn cells in EVERY zone and at every tier: one platelet per 20 red cells, about one
  white cell per 700 `[F-015]` (SH-05: the first draft's "beyond 12 m only red cells" is withdrawn).
- Next to the wall: in the outer 0.4 to 1 m there are 10-30% fewer red cells `[F-053]` and platelets are mildly
  denser by redistribution `[F-056]`; red cells still reach the wall; no clear plasma band is drawn, neither with
  cells nor with haze `[F-054, F-055]`. The profiles are sampled by the flow note (S1 D.4), not painted.
- The stationary wall or the stationary haze is visible behind every moving cell, and moving content stays under about
  40% of the default view (RC-02, RC-03; DC-R4-01).
- In the central view cells drift slowly (RC-05, RC-06); the slow-motion factor (5,000x as the planning value, shown
  as "Time about 5,000x slower", `[F-151]`) is decided by DC-R4-01, not by this document. No high-contrast streaming
  pattern in the centre: far cells are hazed to low contrast, near cells are few, and the paving of the wall, the one
  strong pattern, does not move.
- The picture must never read as "a clear tube with a few cells" `[F-011]`: the fleck zone, the haze, the label and
  the fixed true-density step are what prevent it. At P50 and P25 this is unproven.

### E.2 How the student reads depth and scale

| Cue | How it is given | Cost |
|---|---|---|
| A thing of known real size | The cockpit is built in real metres and never changes size; the student's own controllers are in view | none |
| A scale object in the scene | A thin graduated rod fixed to the cockpit reaches 1 m out over the wall (`Cockpit_ScaleRod`), with NO text on it; the scale-bar field of the label strip draws the same rod beside its value (SCENES I.4; `[F-143]`) | under 200 triangles |
| Size constancy | Red cells are all nearly the same size `[F-002]`, so a smaller disc is a farther disc; per-instance size variation stays inside the accepted range for exactly this reason | none |
| Ground plane | The paving of the wall: tiles of one size shrinking with distance and all pointing one way `[F-035]`, rising ahead as the tube curves (A.3) | the wall texture |
| Haze | Contrast falls and colour turns red with distance from the eye; near cells crisp, far cells dissolved | fog |
| Occlusion | Everything is opaque and writes depth, so nearer cells hide farther ones correctly | none |
| Stereo and head movement | Real geometry even on the low mesh (a disc of 12 triangles, never a billboard) | low mesh |
| Contact | A soft dark patch under a hero cell that touches the wall | up to 8 decal quads, one draw |

No depth-of-field blur: it would need a full-screen pass and it fights the eyes' own focus in a headset. The label
strip keeps magnification, scale bar, time factor and thinning on screen in every artery scene (UI-52).

### E.3 The true-density step (S1-07): a FIXED part of Scene 1 at every tier (rev. 2026-12-03: SH-01)

The first draft made this "a fourth picture only if the device allows". The science review rules that the thinned
view teaches something false without it. The step is therefore never dropped; only its FORM is chosen, by the rule of
PB D.2 and never by taste. It always comes with the narration of `[F-013]` (almost half of blood is red cells) and
`[F-008]`, and the label of `[F-011]`; the wording belongs to SCRIPT.

| Form | What the student sees | Cells | Triangles, state per eye / per frame | Shown when (PB D.2) |
|---|---|---|---|---|
| Full shell | Time stops; a STILL shell of cells fills the forward half of the view from the keep-out radius outward until wall and haze are gone behind the first layers | 1,238 red cells (310 full, 928 medium), 62 platelets, 2 white cells | 212 k / 424 k | at P100 and at P50 (the wall and the flow are not submitted while it shows) |
| Picture form | Time stops; the working view stays; a still PICTURE of the forward band of the full shell on a figure page without a button row (at most 40 x 14.9 degrees), with the foot of UI-31 | the band shows the front layers of the 1,238 | the working view of the tier (294 k / 587 k; 180 k / 361 k; 124 k / 248 k); 0 extra triangles and draws | at P25; built at every tier as the fallback and the governor's step |

Art for all three forms:

- Only what could be seen is built: three sight-path lengths deep (about 36 cm), from 0.75 m to 1.11 m; 95% of sight
  lines end on a cell `[F-147]`. True density: 625 cells per cubic metre `[F-146]`, platelets and white cells at the
  count ratio `[F-015]`.
- ONE condition for every form (FACTS F-148): red cells at true density out to the sight distance of `[F-147]`, so
  that the wall really disappears. Only the FULL shell meets it: a shell cut to the cockpit's opening (the former
  reduced shell) showed gaps through to the wall for a head moved 0.15 m and is WITHDRAWN (S1). The full shell fills
  the forward half of the view, runs on behind the sill, shoulders and cheeks and never ends in view; the backdrop
  shell closes the rest. Near fade for the STILL shell (UI-07): its cells fade only inside 0.5 m of the live head (not
  the 0.75-1.0 m of flowing cells), so a moving head does not open holes in the first layer.
  Check (L-2, variant D): a mask capture from E and from eye heights 1.10 / 1.35 m and a head moved 0.15 m shows no
  wall, haze or clear-colour pixel inside the opening while the button is held (the wall is not submitted then, so a
  gap would show the clear colour, which is never allowed: PB C row 14). The picture form shows the same: no wall in the
  band.
- Each cell keeps the red-cell material, but the depth reddening is steep: the first layer is pale peach, the gaps
  between cells are already scarlet. This is the one picture of "red by overlap" in the lesson `[F-008]`. Behind the
  third layer an opaque backdrop shell (2 k triangles) painted with a packed-cell pattern in Blood Scarlet closes
  every gap; no transparent volume.
- Layout. Discs packed to 45% of the volume `[F-013]` at random angles intersect. The placement (front layer without
  overlap, neighbours partly aligned; cells behind may intersect only where they cannot be seen) is computed OFFLINE
  from a seed and shipped as a table (1,302 x 7 floats, 36 kB), not solved in the headset (render review 5). No
  visible intersection: L-2, variant D.
- Shell form: its own two instanced meshes with the full and the medium cell geometry and the existing programs,
  filled at boot, ordered near to far (first layer, then the rest, then the backdrop), so that about 1.0 to 1.5
  layers are shaded per pixel instead of up to 4. The wall and every flowing mesh are NOT submitted while the button is
  held. At P100 it is lighter than the working view (212 k against 294 k per eye); at P50 it is the heaviest
  state of Scene 1 (212 k against 180 k per eye, 424 k per frame) but inside the P50 ceiling of 430 k per frame: the
  former rule "never the heaviest state" now holds at P100 only (PB D.2 to confirm).
- Picture form (T-004/10; settled by UI-31 and UI_RULES J.4): a FIGURE PAGE without a button row, the picture at most
  40 x 14.9 degrees, drawn into the panel's canvas. Rendered ONCE at boot, behind the loading overlay, by the render
  module, from the same placement table and materials; resident at every tier as a texture of 1,024 x 381 (S1 D.7;
  the 140 x 52 band at 7.3 texels per field degree, 25.6 texels per degree of the 40-degree picture, above the 15.2 px
  per degree of the eye buffer; about 2.0 MiB with mipmaps against the 2.67 PB E.4 counts for 1,024 x 512).
  - Field: the band of the shell through the eye line, 140 degrees wide and 52 degrees high (14.9 x 140 / 40), so
    that one squeeze of about 3.5 holds in both directions.
  - Projection: EQUIRECTANGULAR, 140 x 52 degrees (a cube render from E remapped at boot; S1 D.7). A single
    perspective render of 140 degrees is REFUSED: it squeezes the centre about 7.5 times and the edges about once, so
    cells at the edge would be drawn several times larger than cells in the middle, a false size cue. With the
    equal-angle band a cell's drawn size varies by about 10 % or less across the picture. A front-layer red cell is
    then 2.3 to 3.4 degrees, 35 to 52 px: a SHAPE (A.4).
  - Foot (UI-31 as amended): 1.8 degrees high inside the picture; a 10 micrometre scale bar and the magnification as
    DRAWN SIZE OVER REAL SIZE at the picture centre, printed with "about" (the same reading as the slide card, D.3;
    the angular 5,700x is not used). Both are computed by the build from the cells at the picture centre, never
    typed (S1 D.7 gives about 8,800x; nearer front cells are drawn larger, which "about" covers). The strip's note
    says that the magnification differs (UI-52). X-10 and X-20 apply.
  - Nothing in the picture moves; the monitor is PAUSED while the S1-07 button is held (D.14).
- Time is stopped before anything appears, so a dense field never moves; the student holds the button and ends the
  view by letting go (SCENES S1-07).
- Extra pass line for L-2 (science review): a reviewer who is shown the working view AND the true-density picture
  describes blood as crowded.

## F. Per-scene look (rev. 2026-12-03, science / cost review)

Every cost row was recomputed for this revision and names its tier. Rows are `per eye / per frame`, SUBMITTED, and are
hypotheses until the first real scene runs on the headset; the per-frame figure binds (PB A). After M4 and DC-020
(PB D.1): P100 is the DEFAULT tier, P50 the first fallback, P25 the floor. "Common" = cockpit, controllers, panels,
overlays: 40 k / 80 k triangles and 30 / 60 draws (D.14). "Art textures" = textures this document asks for, generated
at load, uncompressed, all resident from boot (nothing is uploaded during the session; PB E.3, E.5); the budget's
per-scene texture rows add the UI canvases. The lamp, the palette and the exposure rule (B) are the same in every
scene. No scene has shutters: a world fade or the opaque glass covers every change (B.2).

### Scene 0 - Lobby and fit check

Update 01: this lobby is SUPERSEDED by the model room of K.1 (daylight school anatomy room, cutaway, two hearts); the
rows below stay only until the lesson-designer has rebuilt Scene 0 (U-7, U-8).

- Mood: calm, a laboratory at night. Nothing moves in the world; from S0-04 the needle of the patient monitor is the
  only moving thing (SCENES I.3).
- Dominant colours: graphite and steel, a pool of lamp light, the muted rose of the plaster heart model, cyan
  instrument marks. No blood red yet.
- What changes: at each of the first four marks of the magnification dial the world outside the cockpit is a STILL
  picture (heart; artery on its surface; open channel; cells as dots with one ringed dot). Each still carries its
  magnification line, and the last one the thinning label (X-20, D.12). The four pictures are rendered at boot to the
  canvas (the same output transform as the headset frame, so it doubles as shader warm-up) by the render module from
  scenes this document's code builds, and copied into four textures of 2,048 x 1,024. All four stay RESIDENT: 4 x 8 =
  32 MiB without mipmaps. Mipmaps are not needed: on a backdrop 140 degrees wide the picture shows 14.6 texels per
  degree, at or under the measured eye buffer (15.2 straight ahead, more towards the edges), so it is always
  magnified (render review 10; PB E.4). The first draft's "two resident
  at a time" would have uploaded 8 MiB at a dial press, a visible hitch.
- Transition to Scene 1: the last dial step, a world fade of at most half a second each way (RC-10). Anchor: the
  ringed dot, at its fixed place, comes back in the same direction as the hanging red cell of Scene 1, with time
  stopped (SCENES I.4).
- Cost (the same at every tier): 60 k / 120 k triangles (common 40, room 6, heart model 12, backdrop 2); 37 / 74
  draws (30 + room 2, heart 2, backdrop 1 + 2 reserve); 0 cell instances; art textures about 35 MiB (stills 32,
  instrument atlas 2.7, heart detail 0.7) against the 40 MiB the budget grants this scene.

### Scene 1 - Blood flow in the artery

- Mood: wonder. This is Picture 1 (A.2).
- Dominant colours: Wall Milk rising ahead and reddening with distance, Blood Haze above and to the sides, peach
  discs, grey lenses, one pearl ball.
- What changes from Scene 0: the room is gone; the world outside the cockpit is the artery at 20,000x. First still
  (time stopped), then for at most three seconds the "real speed" impression (streaks on a small screen in the
  read-out slot and, optionally, a directionless shimmer in the far haze, D.4), then the steady slow-motion flow.
- States: working view; the true-density step in one of its three forms (E.3; a fixed step); calm view (wall, cockpit
  and opaque glass only).
- Transition out: the glass fades to opaque for calm pause 1.
- Cost, working view (fixed 67.3 k = common 40 + wall 24.8 + scan plate 2.5; scaled at P100: red cells 216.0,
  platelets 8.6, white cells 1.6):

  | Tier | Red cells (full / medium / low) | Platelets / white cells | Triangles per eye / per frame | Instances | Label N |
  |---|---|---|---|---|---|
  | P100 | 250 / 1,200 / 4,000 | 272 / 8 | 294 k / 587 k | 5,730 | about 310 |
  | P50 (first fallback) | 125 / 600 / 2,000 | 136 / 4 | 180 k / 361 k | 2,865 | about 640 |
  | P25 | 63 / 300 / 1,000 | 68 / 2 | 124 k / 248 k | 1,433 | about 1,200 |

  Draws 48 / 96 at every tier (30 common + red cells 3, platelets 2, white cells 2, CPU-moved cells 3, scan plate 2,
  wall 3, points 1 + 2 reserve). At most 50 instances moved by the CPU (the flow note needs about 11). True-density
  step: full shell 212 k / 424 k at P100 and P50, 38 / 76 draws; picture form = the working view. Calm
  view 65 k / 130 k. Art textures about 13.7 MiB (wall 6.75, white-cell normal 1.33 since T-005 step 3 (slope + cavity, RGBA; ONE shared copy), slide masks 0.26, the S1-07
  picture 2.67, instrument atlas 2.67). The first draft's "half-size fallback" is replaced by the P50 row, every
  class halved, platelets at 1 per 20 (render review 2; AB-01). S1-07 is the full shell at P100 and P50, the picture
  form at P25 (E.3); the slide card of S1-05 is a figure page (D.3).

### Scene 2 - The deposit over decades

- Mood: slow unease in a world that still looks healthy from outside. Picture 2 (A.2).
- Dominant colours: as Scene 1, plus yellow UNDER the milk-white wall: first dots, then a streak, in the wall window;
  the whole yellow lens only on the map. The paving over the footprint loses its order (D.5).
- What changes from Scene 1: one piece of the floor wall in the wall target zone, 4.2 to 6.1 m ahead (A.4, UI-17; at
  least 1.5 m away, RC-11), becomes the stage, with the nearer forms of A.4 where a step needs them (figure pages for the
  bead in S2-03; the cell block at about 3 m for the swallows of S2-04; the window block at 4 to 5 m proposed for
  the cap and the core); the wall window (true depth)
  and the cross-section map (its own magnification) appear; gold LDL beads appear with their label; while the age dial runs the flow is replaced by still haze and the strip says so. The lamp
  does not change with the decades.
- Transition in: the glass clears on the same seat. Out: a still panel; the same place becomes Scene 3.
- Cost (fixed with the window closed 94.2 k = common 40 + wall 24.8 + lumen patch 15 + LDL 14.4; window open + 47.1 k
  = window 6 + plaque interior allowance 30 + moving macrophages and droplets 11.1; scaled at P100: red cells 129.2,
  platelets 8.1, white cells 1.0):

  | State | P100 | P50 (first fallback) | P25 |
  |---|---|---|---|
  | Flow shown, window closed | 232 k / 465 k | 163 k / 327 k | 129 k / 258 k |
  | WORST: flow shown, window open (S2-04, end of S2-05 / S2-06) | 280 k / 559 k | 210 k / 421 k | NOT ALLOWED (176 k / 352 k is over the 300 k ceiling): at P25 the flow is not submitted while the window is open, so the state is the time-lapse row |
  | Time-lapse, flow hidden | 141 k / 283 k | 141 k / 283 k | 141 k / 283 k |
  | Cell instances (red + platelets + white) | 3,350 + 168 + 4 | 1,675 + 84 + 2 | 838 + 42 + 1 |
  | Label N | about 520 | about 1,000 | about 2,200 |

  Draws 52 / 104 in the worst state (the shallow WT cut of S2-04 with the flow shown; the window block is shown only
  with the flow hidden and uses the window's draw and triangles): over the design target of 50 / 100, inside the hard
  ceiling of 70 / 140, a flagged exception in the budget (render review 8). M4 measured about 4.55 microseconds of CPU
  per draw (PB G.0a); whether that lifts the flag is PB's (its open point 13). The 52 hold ONLY with these
  merges, each written into its sheet: the wall window one mesh; core 1; cap 1; crystals and calcium one instanced
  mesh; foam cells one instanced mesh; platelets one mesh and white cells one mesh (no near and far variants); the
  far wall ring and the closing shell one draw; LDL halos one instanced draw. Content: red cells 3, platelets 1, white
  cells 1, CPU-moved 3, LDL 2, halos 1, wall 3, lumen patch 1, window 1, core 1, cap 1, crystals with calcium 1, foam
  cells 1 = 20; + 30 common + 2 reserve. Other instances: 1,500 beads, 400 crystals and calcium grains, 60 foam cells,
  at most 100 moved by the CPU. Art textures about 18 MiB (wall 6.75, plaque 2.67, white-cell normal 0.67, map canvas
  5.33, atlas 2.67).

### Scene 3 - From crack to clot

- Mood: tension without horror (part G). Picture 3 (A.2).
- Dominant colours: Cap Ivory with yellow showing through; then Thrombus Pale; then pale threads; then Thrombus Dark.
  The haze does not darken and the lamp does not dim for drama.
- What changes from Scene 2: the wall window is closed; the thin place on the plaque shoulder is 3 to 4 m away on the
  side slope of the deposit (A.4 (c); in WT at 4.2 to 6.1 m if the seat cannot stand beside it), the flap opening
  across the view (RC-15 asks for at least 3 m); during the replay the flow is still haze and only the clot
  grows; at the end the flow bar of the monitor is at zero, the needle goes on beating and nothing else moves.
- Transition in: a still panel that says what is coming (S3-01). Out: the glass fades to opaque for calm pause 2.
- Cost (before the replay: fixed 92.3 k = common 40 + wall 24.8 + ruptured patch 25 + scan plate 2.5, scaled as
  Scene 2; replay: fixed 110.8 k = common 40 + wall 24.8 + patch 25 + scan plate 7 + mound 6 + dark mass 8, scaled
  clot 88.4 k at P100 with three-sided threads):

  | State | P100 | P50 (first fallback) | P25 |
  |---|---|---|---|
  | Before the replay, flow shown (S3-02) | 231 k / 461 k | 161 k / 323 k | 127 k / 254 k |
  | Replay, flow not submitted (S3-03 to S3-05) | 199 k / 398 k | 155 k / 310 k | 133 k / 266 k |
  | Clot instances (activated / threads / trapped / passing) | 600 / 3,000 / 400 / 250 | 300 / 1,500 / 200 / 125 | 150 / 750 / 100 / 63 |

  The budget's replay ceilings (211 k / 161 k / 136 k per eye) were computed with five-sided threads and stand
  unchanged; this document now asks for less. Draws 47 / 94 (30 common + mound, activated platelets, fibrin, trapped
  cells, dark mass, passing platelets 6 + CPU-moved 2 + wall 3 + patch and hero cap 2 + scan plate 2 + 2 reserve). At
  most 300 instances moved by the CPU (the flow note needs 9). Flowing cells and the clot are never submitted
  together. Art textures about 15 MiB (wall 6.75, plaque 2.67, clot 1.33, white-cell normal 0.67, diagram 1.33, atlas
  2.67).

### Scene 4 - Tube, balloon, mesh tube

- Mood: relief, clinical calm.
- Dominant colours: a dim neutral room, the grey X-ray screen, steel and alloy; on the cut model the SAME colours as
  in Scenes 2-3 for wall, fat, cap and clot. No cell populations: at this magnification single cells are too small to
  see, and the standing note says so.
- What changes from Scene 3: the magnification (100x) and the place. The change happens behind the opaque glass during
  calm pause 2 and is announced; it is never shown as a zoom (RC-10). The strip reads "steps shortened", never "real
  time" (D.13).
- Transition out: none; Scene 5 is the same room.
- Cost (the same at every tier): 89 k / 178 k triangles (room 8, artery model 20, tools 5, stent 16, common 40);
  42 / 84 draws; 2,000 stent segments in one instanced mesh; art textures about 15 MiB (X-ray canvas 5.33, strut inset
  2.67, plaque textures 2.67, diagram 1.33, atlas 2.67).

### Scene 5 - Debrief

- Mood: quiet. The same room; cards and the medic's log on Panel Ink plates.
- What changes: nothing in the world; the label strip is hidden.
- Cost (the same at every tier): 50 k / 100 k triangles, 36 / 72 draws, art textures about 3 MiB (the instrument
  atlas; the cards are UI canvases).

### F.7 The cost rows against `docs/agent/PERF_BUDGET.md` (recomputed 2026-12-03)

Budget in force (PB A, D, E): triangles per frame at most 600 k (P100) / 430 k (P50) / 300 k (P25); draws 100 per
frame as the design target and 140 as the hard ceiling; 96 MiB of textures resident for the whole lesson, 24 MiB of
art textures per scene (Scene 0: 40); no texture side above 2,048; 40 shader programs; 0 full-screen passes; 0
texture uploads per frame; at most one blended layer that can cover the view.

| Scene, state | P50 (first fallback): triangles per eye / per frame | P100 (DEFAULT) | P25 (floor) | Draws per eye / per frame | Art textures | Inside the tier's ceiling? |
|---|---|---|---|---|---|---|
| 0 lobby | 60 k / 120 k | same | same | 37 / 74 | 35 MiB (limit 40) | yes |
| 1 working view | 180 k / 361 k | 294 k / 587 k | 124 k / 248 k | 48 / 96 | 13 MiB | yes; P100 stands 13 k per frame under its ceiling: nothing of size can be added there |
| 1 true density, full shell (P100 and P50) | 212 k / 424 k | 212 k / 424 k | not built: picture form | 38 / 76 | 13 MiB | yes: P50 424 k of 430 k per frame (above its working view, below the ceiling); P100 below its working view |
| 1 true density, picture form (always exists) | 180 k / 361 k | 294 k / 587 k | 124 k / 248 k | 48 / 96 | 13 MiB | yes |
| 1 calm view | 65 k / 130 k | same | same | 36 / 72 | 13 MiB | yes |
| 2 flow, window closed | 163 k / 327 k | 232 k / 465 k | 129 k / 258 k | 52 / 104 | 18 MiB | yes |
| 2 WORST: flow and open window | 210 k / 421 k | 280 k / 559 k | not allowed; flow hidden: 141 k / 283 k | 52 / 104 | 18 MiB | triangles yes (P50: 9 k per frame under 430 k). Draws: OVER the target of 100, inside 140; only with the merges of Scene 2 |
| 2 time-lapse | 141 k / 283 k | same | same | 52 / 104 | 18 MiB | yes |
| 3 before the replay | 161 k / 323 k | 231 k / 461 k | 127 k / 254 k | 47 / 94 | 15 MiB | yes |
| 3 replay | 155 k / 310 k | 199 k / 398 k | 133 k / 266 k | 47 / 94 | 15 MiB | yes |
| 4 | 89 k / 178 k | same | same | 42 / 84 | 15 MiB | yes |
| 5 | 50 k / 100 k | same | same | 36 / 72 | 3 MiB | yes |

Stated plainly:

1. Every state fits its tier's triangle ceiling ON PAPER. M4 held 90 Hz with stand-in cells up to 1.36 M triangles
   per frame, but no lesson scene has run: whether each real state holds is decided on the headset (PB G.4 line 12).
2. The default picture is P100, the population the first draft described: the label reads N about 310 in Scene 1
   and about 520 in Scenes 2-3. The first fallback P50 shows HALF of every cell class and of the clot (N about 640 /
   1,000). Experiment L-2 judges the P100 picture first, then P50 (it must pass too: falling back is a ladder step,
   not new art), then P25.
3. Scene 2 is over the draw-call target in every state and needs all the listed merges; it stays flagged until PB
   lifts the flag (c_draw measured in M4).
4. Textures: all art textures together are about 64 MiB resident (32 of them the four Scene 0 stills); with the UI
   canvases, the label strip, the S1-07 picture and the controller models the budget plans about 87.3 of its 96 MiB,
   a margin of 8.7 (PB E.4). Nothing in this revision adds a texture: the slide card, the still copies and the
   lifted blocks use existing canvases and meshes. The 96 MiB
   is itself a guess: the memory limit of a browser tab on this headset is not published.
5. All cell counts are SUBMITTED counts; nothing is culled inside an instanced mesh. Front and back lane groups are
   only a reserve of the render engineer (render review, answer 10), and the back-hull variant of D.14 is not assumed.
6. Programs asked for by this document, against the budget's list (PB E.3): the cell family 8; wall, lumen patch,
   hero cap with morph targets, core, crystals with calcium, window, flap edge; LDL bead, mound, dark mass, fibrin,
   far points; satin tools (hand-written, D.13: the budget lists the stent as a stock material - to be changed
   there); overlay marks and the single-object hull. No "cut-away lid during the wipe" program is needed if the
   window opens by a still swap (D.6).
7. Full-screen passes: 0. Per-frame texture or buffer uploads asked for by the art: 0. Blended layers that can cover
   the view: 0 from the art (world fades and calm glass are a uniform mix in the fog code, UI-08); the veil only for
   the full fade (UI-09).

## G. "No gore" rules (rev. 2026-12-03, science / cost review)

The rupture and the clot are science, not horror (AGENTS.md comfort rules; RC-15, RC-16).

Never shown, in any scene, on any screen:

- A patient's body, face or suffering, life-size or in the first person. The patient exists as a card and a diagram.
- Blood as a liquid: no spurting, dripping, pooling, smearing, no blood on the cockpit. In this lesson blood is always
  cells in haze.
- A bleeding wound: nothing red comes out of the wall. A puncture of skin, a cut, an operation, a needle.
- The heart or its muscle as realistic flesh; tissue changing colour as if rotting; anything twitching or struggling.
  The exposed core is pale yellow paste, never brown or dark (AB-05): a dark core at the tear would read as rot.
- A burst, an explosion, fragments flying, anything that moves fast toward the face.
- Fear lighting: no red alarm flashes, no flicker, no blackout, no dimming of the lamp for effect, no sudden cut.
- A stopped heart: the monitor needle keeps one steady beat through the blockage `[F-164]`; in a calm state it is
  drawn as paused, not as a flat line (D.14).

Scene 3:

- Announced on a still panel before it starts; the student may choose the diagram version (four still drawings in the
  same palette) and the teacher may skip the scene.
- The tear is at least 3 m away (3 to 4 m on the side slope, or 4.2 to 6.1 m in the wall target zone: A.4), opens
  across the view and never towards the face, after a cue of at least 2 s, and unfolds over seconds (RC-15).
- Materials are matte and mineral: paste, threads, pale lumps, dark mass. No wet highlight on anything red. "Geology,
  not butchery."
- The palette is the real colours of D.11 and nothing else; the darkest red stays above the 13/255 floor.
- The flow is hidden during the replay; only the clot grows, slowly; when the channel is blocked the picture is simply
  still. The quiet is short and is followed by an action of the student (S3-06).

Scene 1, the true-density step: in its shell form it is the only time red fills the view. It is still, the student
holds it and ends it by letting go; the first layer is pale cells, not a red wall. In its picture form red fills only
a screen.

The calm view is never red: the glass goes to the neutral Glass Calm (C.3).

Heart muscle:

- A flat diagram with patterns and a legend (D.12): gets blood; gets no oxygen, can still recover; dead muscle; scar
  (later). It changes only when the student moves the clock. Greys and muted rose; no flesh texture; a wedge marked
  as one part of the heart wall, never the whole heart.
- The ending is shown honestly and calmly: saved muscle and, marked "Later", a scar; he lives. The line "In this story
  the treatment works completely. In real life it does not always." belongs on the simplification pages `[F-127]`.

Scene 4: the way into the body is a route line on a plain body outline `[F-160]`; no skin, no puncture, no blood.

## H. Look-dev experiments needed before the vertical slice (rev. 2026-12-03, science / cost review)

Proposed only; each needs the owner's choice (D-004) and runs behind a dev URL flag owned by qa-verifier. "Desktop" =
what `bash tools/shot.sh` captures can decide; "headset" = what cannot be closed without the Quest 3S. Captures are
scaled to the MEASURED eye buffer straight ahead, 15.2 pixels per degree horizontally and 13.3 vertically (PB C note 1,
from M1), not to the panel's 20 and not to R3's 18.3. The "condition" column is binding: it comes from the science review (section 5.3) or the render review, so that
no experiment can settle on a false look. Priority: L-2, L-1, L-7 and L-4 decide the first 60 seconds.

| # | Question | Variants | Desktop decides, and the pass line | Headset needed for | Condition from the reviews |
|---|---|---|---|---|---|
| L-1 | Can a pale red cell whose redness comes with depth be seen and scanned, against the hazed wall (the usual background, A.3) and against the haze? | A: model-colour cell (RBC Thin / Thick, depth reddening). B: labelled red tint (RBC Tint). C: the pale cell with stronger rim shading. Each: one cell at 1.2 m; the crowd at 3-8 m against the rising wall; the same against haze | The pass line is LEGIBILITY: measured lightness difference between cell and background, and a reviewer can point at and follow single cells. It is NOT "five people say it is blood": recognition rewards the cliche of saturated red. One red-green colour-blind viewer if available | Pale on pale on the LCD; stereo | If B wins it ships only with the label of X-04 and the narration of `[F-008]`, and the true-density picture still shows pale cells in front |
| L-2 | Does the default population still read as blood, with wall and three cell classes readable; and can the shell be built without visible intersections? | P100 FIRST (the default, PB D.1), then P50 (the first fallback: it must pass too), then P25 (a quarter); D: the full shell of E.3 (P100 and P50), with a head moved 0.15 m; E: the picture form (equal-angle band with its foot) | Share of the view covered by moving cells against RC-03; N computed from the counts, never chosen; a reviewer finds wall, platelet and white cell in one P100 and in one P50 capture; no visible intersection in the shell. Extra pass line (SH-01): a reviewer who is shown the working view AND the true-density picture describes blood as crowded | The tier is set (DC-020: P100); the real shaders and the comfort of the flow (DC-R4-01) still need the headset | It confirms the look of the budget's tier decision (P100 default, P50 first fallback, PB B.3, D.1). "Even thinning to 8 m" is no longer a variant: it cannot be bought (E.1) |
| L-3 | Do the four through-light terms make a cell look soft and lit rather than plastic? | Each term on and off; wrap 0.3 / 0.5 / 0.7; and one capture with the lamp OFF | Two reviewers answer yes or no to "closer to the reference board than the all-off render". Lamp off: nothing biological is visible | Look in stereo; cost is inside sweep stage C3, no separate run | No emissive term on anything living: "lit from within" must not drift into glowing cells or glowing fat. The board is greyscale SEM and says nothing about light passing through |
| L-4 | Which haze sells depth and hides birth and removal at 20 m without banding? | A: one red fog colour. B: tint by distance from the EYE, Plasma Amber (near, thin) to Blood Haze. Start at 3 / 5 / 8 m. NO variant with a term for the distance from the wall (AB-04) | Birth, removal and wrap-around not findable in a capture; NO pale band without red along the wall; the haze does not read as dark, venous or brown; darkest pixel at or above 13/255; no visible steps | Banding and black level on the LCD; cost bounded by C3 | The hand-over between meshes is NOT hidden by the haze (it is at 3-4.2 m): that is L-7 |
| L-5 | Does the wall read as a wet living pavement, and is it too bright? | A: normal texture only. B: relief BAKED into the near patch. Pattern repeat 4 m / 8 m. Two wall brightnesses | Views from E and from 0.1 m above and below it; tile repeat not findable; cell borders sharp inside 3 m; side by side with `[R1 A-34]` for colour | Flatness in stereo within arm's reach; glare | Baked relief only: no per-frame formula or vertex texture fetch (render review 13) |
| L-6 | Can a fibrin thread survive the headset's resolution where the clot stands (3-4 m on the side slope; 4.2-6.1 m in WT), inside the science cap? | True thickness (2-4 mm); 1 cm; 2 cm (the cap: never as thick as a platelet); contrast of thread against mound and dark mass in two strengths; threads running across and along the view | At 15.2 / 13.3 pixels per degree: is a thread a continuous line at 3, 4, 5 and 6 m (A.4 table: 2 cm is 5.8 / 4.4 / 3.5 / 2.9 px)? | Shimmer under MSAA and foveation: cannot be seen in a capture | The width never exceeds 2 cm; if it is not legible, raise contrast or ask for a nearer stage, not a thicker thread (AB-17). The factor used goes to the label of X-08 |
| L-7 | Is the hand-over from the full mesh to the medium mesh visible? It happens at 3-4.2 m in clear view, a disc about 32-45 pixels across (D.0 item 4) | Full window 6 m (3 slots) / 8 m (S1 G.2's variant); deformers on / off across the hand-over; the 12-triangle low disc against a coarse lathe at 8 m | Frame-by-frame captures across the hand-over: silhouette and shading step | Pops in motion and in stereo: DEVICE. The highest look risk of the scheme | Remedy is a longer full window paid for from the low mesh, never a cross-fade (render review 3) |
| L-8 | Can a student sort three white-cell types with the slide card? | A (default): figure page, the floating cell and the three smear discs at ONE common factor (0.4 with a button row, 0.7 without) with the foot of UI-31, one dye tint (D.3). B: nucleus made visible inside the floating ball | Every nucleus shape legible at 15.2 pixels per degree (lobes about 15 px at 0.4); the foot's values equal the build's | Two or three students try it | B may be tried only WITHOUT dye colours and with the label "nucleus made visible - model": a dyed nucleus inside a floating cell exists in no preparation |
| L-9 | Does a thin cap read as thin, and how is the wall window opened? | Cap-thickness tint on / off; still swap under a world fade / moving clip with an alpha-to-coverage edge | Side by side with `[R1 A-23, A-34]`; for look-dev only, a reviewer points at the thin place without a label | Alpha-to-coverage in the XR framebuffer (E-R3-07) | The lesson never asks a student to find the thin place by its colour, and no caption states "yellow = thin" `[F-095]`. No hashed alpha on a large surface |
| L-10 | Does the clot read in the right order (pale, threads, red) and not as a red blob? | On the P100 and the P50 clot forms. A: instanced discs in front of a dark mass. B: dark mass alone with a packed-cell texture | Three captures in order shown to a reviewer who names the stages; threads visible in and round the red part; mesh openings smaller than a red cell `[F-108, F-110]` | Cost is covered by the sweep (triangles) | Three-sided threads. The many-sided mosaic only under FACTS ruling 4 (EXTRA, off) |
| L-11 | Cockpit: does it cover 25% of the view with nothing above -25 degrees ahead, and where is the lamp? | Shoulders as far cheeks 1.10-1.15 m out from yaw 32 (preferred) / as near sill shoulders from yaw 37 (fallback), top at -10; glass strips on / off; lamp over the shoulder / centred; back hull on / off (render review 6) | Mask count of the default view from E and from eye heights 1.10 / 1.35 m: cockpit at least 25 % (plain angles give about 28 % / 26 %), the whole lower edge and both lower corners (RC-04); every zone of the UI shell unobstructed for a head moved 0.15 m sideways | DC-R4-01; reflections that distract | The back hull changes the population layout: only with the flow note and xr-interaction-engineer |
| L-12 | Does the lit wall clip, and is a soft shoulder needed? | Identity times exposure / one soft-shoulder curve, both inside `CustomToneMapping` | Share of pixels at or above 250/255 in the Scene 1 capture | Brightness comfort | A desktop decision; the operator is on from boot either way (render review 12) |
| L-13 (new) | Can pale platelets and pale white cells be FOUND against the pale wall without any tint? | A: as specified. B: stronger rim and wrap. C: a tint | Lightness difference and a reviewer's search time in a P50 capture without highlights | Pale on pale on the LCD | Asked for by the science review. If only C passes, the tint ships with "Coloured for clarity" `[F-025]` and Platelet Grey / Leuko Pearl change class to TINT |

Device runs the art needs before the vertical slice, in the render review's order: M1 DONE (eye buffer 15.2 / 13.3
pixels per degree straight ahead), M4 and DC-020 DONE (P100 default, P50 first fallback; S1-07 full shell at
P100 and P50), then L-7, L-6, L-9, L-5, L-1 on a slice build; DC-UI-17 (is wall work at 4.2
to 6.1 m large enough, and which nearer forms) with L-6 in one sitting.

## I. Asset and licence table (rev. 2026-12-03)

Everything visual is procedural code and textures generated at load (Q-21). This document asks for NO downloaded asset.

| Item | Source | Licence | Size / format | Use | Status |
|---|---|---|---|---|---|
| All meshes, materials, textures of parts D-F | this project's code (`src/bio/*`, after GATE 1) | project | generated at load | everything | not built |
| Placement table of the true-density shell (1,302 cells x 7 numbers) | computed offline by this project's code from a seed, shipped as data | project | 36 kB | E.3, all three forms | not built |
| Still pictures: four Scene 0 dial pictures, the S1-07 picture, the strut inset | rendered at boot to the canvas by the render module from scenes this document's code builds | project | 4 x 2,048 x 1,024; 1,024 x 512; 1,024 x 512 | Scenes 0, 1, 4 | not built |
| Reference images `[R1 A-01]` to `[R1 A-34]` | URLs in R1 "Assets and licences" | per row; see D.0 | links only | boards and side-by-side sheets | none looked at; nothing copied into the repository. If the owner agrees, only public-domain and CC BY rows (A-02, A-05, A-34 first) may be reproduced under `docs/art/boards/` with credit |
| three.js r165 example shaders (subsurface approximation) | already installed | MIT | JS | reference to adapt for the through-light terms `[R3 CL-22]` | dependency already present |
| OPTIONAL: an anatomical heart model for the Scene 0 lobby | none identified | would have to be CC0 with a licence row | - | only if the procedural plaster model of D.12 fails review | SUPERSEDED by K.3.9 (procedural first, licensed base mesh as fallback; candidate rows in ASSETS, none downloaded) |
| School logo (D-019) | `src/assets/brand/octolearn-london-school.jpeg`, the owner's school identity | used with the owner's permission; not CC0; row in ASSETS | 1,182 x 1,180 JPEG, drawn into a 512 x 512 region of the room atlas at load | framed print in the model room (K.1.7) | bundled by the coordinator |

Not this document's assets: the Cyrillic font (Q-06) and the controller models (the render review asks for merged
models or a simple procedural handle; xr-interaction-engineer decides).

Missing reference images (for realism-researcher; none blocks GATE 1): a stained blood smear with the three white-cell
types (also needed for the FACTS row of amendment A-11); a coronary angiogram; an openly licensed en-face SEM of
arterial endothelium; an openly licensed SEM of activated platelets and of a monocyte and a neutrophil; a real-colour
picture of a ruptured plaque or a coronary clot.

## J. Reviews received, and what is still open (rev. 2026-12-03)

The first draft ended with 14 questions to the science reviewer, 14 to the render engineer and 4 to the lesson side.
All were answered on 2026-12-03; the answers are applied in the sheets. This part records where, and what remains.

### J.1 Where each answer went

| From | Answer | Applied in |
|---|---|---|
| Science 1 | Dimple ratio 0.55; volume check 94 +/- 14 | D.1 |
| Science 2 | Pale red cell as a MODEL from `[F-008]`, peach / pink side, no label on four conditions | C.1 note 1, B.4, D.1 |
| Science 3 | Slide card approved, at smear size; one dye tint until a row exists | C.2, D.3 |
| Science 4 | Thinning label: near N with "fewer farther away"; N from the flow note's formula | B.5 X-02, D.1, E.1 |
| Science 5 | 272 platelets (1 per 20 red cells); activated ball about 2.4 micrometres; flat stage may be left out | D.2 |
| Science 6 | Tints under "layers tinted"; elastic line a drawing convention; cut at an honest scale | C.1, D.6 |
| Science 7 | Foam cell 2-4 red-cell widths; crystals in a spread of sizes; calcium pale; core yellow; no old blood | C.1, D.8, D.9 |
| Science 8 | Yellow through a thin cap may be shown, never stated or used as a rule | D.9, L-9 |
| Science 9 | A wall that does not pulse is the truth at this slow motion; `[R5 L2]` rejected | B.2, D.5, B.5 X-13 |
| Science 10, 11 | No coin stacks; contracted clot an EXTRA, off, "Later (time not known)" | D.11, B.5 X-14 |
| Science 12, 13 | LDL factor about 50, through the body of a cell; monocyte at a seam `[F-158]` | D.7, D.8 |
| Science 14 | Wording of the lamp line, the erosion card, the hatching legend | B.1, D.10, D.12 |
| Render 1, 2 | Per frame binds; three tiers, one multiplier; draws 100 target / 140 ceiling. After M4 and DC-020: P100 default, P50 first fallback, P25 floor (PB D.1) | D.0, F, F.7 |
| Render 3 | 96 MiB resident, 24 per scene (Scene 0: 40), no side above 2,048 | F, F.7 |
| Render 4, 5 | Fog and tone-mapping chunks owned by the render module; 8 cell programs of 40 | B.2, B.3, D.0 |
| Render 6 | Alpha-to-coverage for flap and wipe edge; no hashed alpha on large surfaces | B.2, D.6, D.10 |
| Render 7 | True-density shell ordered, wall off, offline layout; else the picture (the reduced shell it proposed is withdrawn: S1, F-148) | E.3 |
| Render 8, 9 | Wall relief baked at load; two morph targets; growth by `count` | D.5, D.9, D.10, D.11 |
| Render 10, 11 | No sector culling assumed; foveation 0.5 / 0 | F.7, B.3 |
| Render 12, 13, 14 | Stills at boot on the canvas; analytic reflection for metal; render order | F, D.13, D.0 |
| Lesson 1-4 (SCENES I.4) | Strip is a shell zone; rod without text; no shutters; ringed dot at a fixed place | D.14, E.2, B.2, D.12, F |
| UI_RULES J.6 / J.8 (T-004/10) | (1) zones final, WT, upper caption place, flank: A.3. (2) stage 4.2-6.1 m and sizes: A.4 (recomputed at 15.2 px per degree). (3) shoulders from yaw 37, or far cheeks from 32 inside the S1 ridge: D.14. (4) monitor PAUSED = frozen, dimmed, pause mark: D.14, C.3. (5) floor on the tracked floor, skirt: A.3, D.14. (6) Glass Calm accepted: C.3. (7) fades as a uniform fog-code mix: B.2, D.14. (8) near fade by alpha-to-coverage or shrink: D.0 item 10. (9) slide card and S1-07 picture as figure pages with a foot: D.3, E.3. (10) UI palette on opaque panels, a shape cue per state: C.3 | as named |
| PB C note 1, open point 15 (T-004/10) | Eye buffer 15.2 / 13.3 px per degree | A.3, A.4, D.0, D.1, D.6, D.7, D.11, E.3, F, H |
| PB D.1, D.2, M4 outcome (T-004/10) | P100 default, P50 first fallback; S1-07 full shell at P100 and P50, picture form at P25; clot term 88.4 k; satin tools and the lid slot in the program list | D.0, E.3, F, F.7, H; D.11 |

### J.2 Still open (rewritten T-004/10)

Settled since the first revision, no longer open: every OPEN-UI point of the old list (zone bounds, shoulders, label
strip texture, calm-glass colour, the near fade of opaque cells, where the 40-degree picture and the slide card stand,
the hull for a standing student: UI_RULES J.8; applied as J.1 says), and the four render points (clot term, satin
tools, the lid program, the fade by the fog: PB D.2, E.3, part C row 15).

Still open, and who closes it:

1. Whether wall work at 4.2 to 6.1 m is large enough to teach from (A.4; the forms per step are SCENES I.8 B, with
   the S2-05 / S2-06 window block now the default): device check DC-UI-17 with L-6 (UI_RULES J.7 item 10).
2. CLOSED: S1 E.7 confirms the ridge; the drawn cockpit is checked inside it (D.14: far cheeks at 1.10-1.15 m).
   The mask of L-11 also checks that no drawn part pierces H.
3. Cockpit cover measured, not counted (L-11, DC-R4-01), also for a standing eye.
4. CLOSED: a picture's foot prints drawn size over real size at the picture centre, with "about" (UI-31 amended,
   0555cf5; A.4 (a), D.3, E.3).

For `biomedical-content-expert` (FACTS; rows this document waits for):

1. Stain colours of a blood smear (amendment A-11): until then one dye tint (C.2).
2. The part of the heart the lesson's artery feeds (A-22): until then no territory is drawn (D.12).
3. The time over which a scar forms (A-12): until then "Later".
4. A claim with a source for "fat-laden cells stay in the wall" (A-15); the number behind "each dot stands for very
   many" (A-18).
5. Rows or simplification entries for the register lines X-15 to X-23 and the lamp (A-18; SCENES need FN-51). X-23
   ("lifted out of the wall and brought nearer") is new in T-004/10.
6. No row exists for: calcium colour, fibrin colour, stent build, catheter size (`[OPEN-3]`, `[OPEN-4]`). They stay
   pale, unnamed and unnumbered.
7. This revision itself: the redrawn Picture 2 (D.6, D.9, now the window block of A.4), the four-state diagram (D.12),
   Glass Calm and Core Paste (C), the side-by-side moments of the bead still (A.4 (a)) have not been seen by the
   reviewer.
8. The monitor's moving reading is the "needle" everywhere (D.14; FACTS and SCRIPT aligned).

For other documents (this file edits none of them; for the main session to route):

- SCENES: nothing open. It placed the S2-05 / S2-06 window block (cea69ba) and X-01 to X-23. The art still relies on
  two of its rules: form (c) steps keep the standard caption place (A.4 (c)), and a world fade separates the S2-04
  roll (WT, flow shown) from the cell block (flow hidden).
- UI_RULES: nothing open. UI-31 is amended (0555cf5): the foot prints drawn size over real size at the picture
  centre, with "about" (S1-07, the slide card, every still copy).
- S1 (hemodynamics-sim-engineer): nothing new; its J.6 asks are applied (form (c) cross-section with the healthy arc,
  margin 2.5 m and slope 1.46, core and cap extended to the station: A.4 (c); the drawn hull inside the ridge: D.14;
  the S1-07 picture: E.3). H_dep and the drawn face must come from one plaque function (A.4 (c)).
- PERF_BUDGET (quest-render-engineer): the S1-07 picture is an equirectangular band rendered from a cube at boot (E.3:
  a boot-time cube render and remap, no run-time cost), texture 1,024 x 381 (about 2.0 MiB with mipmaps, not the 2.67
  of 1,024 x 512 in E.4); a lifted block lives inside the window's 6 k / 1 draw.

For the human reviewers named by the science review (its section 8):

- Biology teacher: is a view with 1 red cell in 310 (1 in 520 in Scenes 2-3; at the fallbacks 640 or 1,000, at the floor up to 2,200) still a lesson about blood, given the fixed
  true-density step and the label; the label load after X-15 to X-22; the slide card beside the floating cell.
- Physician: colour of one red cell, of platelets and of white cells in life; stain colours; the core colour and the
  calm picture of the tear; the cut through the stented artery; the muscle diagram and its animal data; the territory
  of the artery; scar timing; whether foam cells "stay".

### J.3 Look-dev pass 2 (T-005 step 3, 2026-12-04): what changed in `src/bio`, and what is still open

Desktop captures only (`?dev=cells`, `look=` lineup / wall / marks / flow / shell, and the student path `?dev=play`);
nothing here is judged on the headset. Evidence: `docs/research/evidence/T-005/look2-*.jpg` (before / after pairs).

| Item | What was wrong in the first pass | What the code does now | Cost |
|---|---|---|---|
| Platelet find-marks, S1-06 (D.0 item 7b, D.2 item 3) | Only the rim highlight existed: on a 7.2 cm lens at 3-8 m (10-20 px) it cannot be seen | `src/bio/marks.js` `createCellMarks(meshes)`: one camera-facing ring per platelet, UI Cyan, unlit, fogged, alpha-to-coverage; outer radius max(1.7 platelet radii, 0.9 degree), stroke 0.22 degree (UI-80 asks 0.15); hidden under the UI keep-out, inside 1.0 m of the live head and at amount 0. A child of each platelet mesh (it follows calm / real speed / density hiding) that reuses the mesh's instance attributes and src/sim's motion hook. `setCellHighlight(material, a)` drives rim AND marks | 2 draws per eye, 536 triangles at P100, only while S1-06 shows them; one program (compiled at boot by warmUp) |
| White cell (D.3) | Too white; round splats on thin ridges read as a golf ball | Ruffle texture = short curved ridges at every angle laid by MAX (a crumpled, folded membrane) + small knobs on the crests (microvilli) + a baked CAVITY channel (B) that darkens folds and cuts their fill; base gain 0.88 -> 0.84 with cavity 0.4 (lit side about Leuko Pearl again), folds 1.3x larger (scale 6.5 -> 5 per m) so they still read at 3-8 m | texture 512 x 512 RGBA 1.33 MiB (was RG 0.67), now ONE shared copy (`createLeukoRuffleTexture` is reference-counted; PB E.4 measured two copies, 2.67 MiB) |
| Red cell and every cell's shadow side (B.2 through-light) | The side away from the lamp, lit only by the wall bounce, read grey-brown ("dirty"), worst on near cells overhead and in the shell | Wrap diffuse per colour channel (red wraps further than blue: the terminator turns warm, R3 CL-22) and a per-kind `uDeepTint`: light that reached the eye through the cell (fill, back-light) is deeper in colour, rose for red cells, neutral for platelets and white cells. Back-light 0.45 -> 0.6. Still no emissive term (L-3), still matte | a few ALU per fragment, no fetch |
| Wall paving (D.5) | Flat plateaus with dark seams read as tiles and grout; the lamp's highlight never reached the eye (lamp behind the student, floor at 16-20 degrees grazing) | Each cell is a pillow (rises from its border over its whole width) with the nuclear dome on it; the border is a soft furrow with a fine raised seam, shaded only lightly (no grout line); a wet sheen (Schlick, F0 0.02) on the domes, broken by the relief, so the wet surface glints at grazing angles; spec lobe wider (gloss 22 -> 14); wall gain 1.3 -> 1.18 (L-12: pixels at or above 250 in the working view 6.5 % -> 2.5 %) | one `pow` more per wall fragment; same texture |
| Haze band (B.2, D.4; L-4 desktop part) | Near-white wall to saturated red within a few degrees above the horizon | Fog starts at 3 m (was 5), tint reaches Blood Haze at 0.75 of the range (was 0.6): the wall is already slightly hazed at 7-8 m and the turn to red is spread over more elevation. Shared with src/render through `HAZE` (no code change there); S1's audit constant `FOG_START` 5 m is now conservative (more haze than it assumes) | none |
| Shell after the cockpit cut (E.3) | Seen for the first time: correct; the backdrop pattern shows between the sill and the first layer where rows were cut | The shadow-side fix above (near shell cells overhead are rose, not brown). The backdrop below the sill reads as far packed cells; L-2 variant D on the headset decides whether it needs a softer pattern | - |
| Shell over the UI during the S1-07 hold (bio review 2026-12-04, B-4 BLOCKER) | Every shell cell lies 0.75-1.25 m from E, in FRONT of the UI plates, and the backdrop sphere (1.22 m) too: the shell covered the honesty caption S1-07.cap.2, the label strip, the control bar and the monitor | `src/bio/shell.js`: a row is not drawn in the world when its centre is within half its own angular radius + 1.5 degrees of a UI zone (src/core/layout.js: P_CAPTION, S, M, L, F, C, C_TEACHER; mirrored zones on both sides; W, WT, P_FULL, P_UPPER left full), the same idea as src/sim's UI keep-out; 100 rows removed. Backdrop radius 1.22 -> 1.45 m (behind the plates, whose corners reach 1.34 m), so inside the zones and in the gaps the eye meets the packed-cell backdrop, never wall, haze or clear colour. The boot picture still draws every row. A-17 in the world window (share of sight lines ending on a CELL within the shell; the rest end on the backdrop): from E 0.83 (was 0.99), head 0.15 m right / left / up / down / forward / back 0.75 / 0.80 / 0.99 / 0.40 / 0.88 / 0.78. A cell at a zone edge may lap about 1 degree over a plate's padding: the UI plates must be drawn over the shell during the hold (lesson-designer: plates `depthTest: false` or a render order after the shell). A full 3-degree head margin emptied the lower window (0.58 from E) and was not taken | fewer shell triangles (100 rows); draws unchanged (5) |

Checked and NOT changed, with the numbers (`?dev=cells&near=1`, 24 samples of the real P100 lanes):
"large near red cells overhead" are true-size cells of the thinned working view, not a pile-up over the hull: per frame
about 1.0 red cell inside 0.75-1.0 m (dissolving, UI-07), 2.8 at 1.0-1.25 m (8.9 degrees wide), 5.3 at 1.25-1.5 m, 21.6
at 1.5-2 m, about half of them above +30 degrees; with the ridge OFF the same bands hold 1.4 / 3.8 / 10.0 / 29.9 (the ridge
lowers the near count). No size cap is applied: it would break D.1 and E.2 (size constancy). Whether they are too
present when looking up is part of DC-R4-01 (comfort) and L-7 (hand-over), not a look fix.

Open, for other owners (from this pass):
- `src/scenes/world1.js` (lesson-designer): one line after `createScene1Flow`, BEFORE warmUp, so S1-06 shows the marks:
  `createCellMarks(flow.meshes.filter((m) => m.userData.flow && m.userData.flow.kind === 'platelet'))` (import from
  `../bio/marks.js`). `setPlateletHighlight` needs no change.
- The P0 grey outline beside the hanging red cell (SCENES S0-06 / P0 test): an outline DRAWING of the chosen object
  (src/ui `objectPicture` shapes), not biology: src/ui draws it, the scene places it. Rules for its look: neutral grey
  (Panel Text Dim `#B9C1C9`), never cyan (cyan = instrument) and never a biological colour; line at least 0.15 degree at
  its distance (3.3 mm at 1.25 m); no fill; at the SAME distance from E as the hanging cell and beside it (never in front
  of it), drawn at the object's real size so the comparison is honest; `toneMapped: false`; it takes the world fade. The
  real sizes of the four objects are design values with no FACTS row: biomedical-content-expert to confirm before they
  are drawn as "real size". The hanging cell is the scan-quality mesh (`createScanPlateMeshes().rbc`, count 1, placed by
  `setMatrixAt`) with its normal material: nothing new is needed from src/bio.
- Scene 0 stills (`src/scenes/world0.js`): instructions in the T-005 step 3 hand-back (heart framing and position, mark
  sizes against F-156, the mark 3 field edge).

### J.4 Scenes 2-3 structures built (T-006 step 1, Wave 3A, 2026-12-04): what exists in `src/bio`, and what is open

Desktop captures only (`?dev=plaque-look`, `look=` block / blockclose / cellblock / window / ldl / macro / slope / tear /
clot / clotclose / platelets; `age=`, `t=` clot minutes, `open=` tear 0-1, `tier=`). Nothing here is judged on the headset;
no side-by-side sheet against the reference images exists yet. Evidence: `docs/research/evidence/T-006/bio-*.jpg`.

What was built (one relief function, uniforms and `count` for every change, no rebuild and no allocation per frame):

| Sheet | Module, object names | How it follows the sheet | Cost per eye, as built (P100) |
|---|---|---|---|
| A.4 (c), S1 E.7 / F.2a | `deposit-shape.js` `depositHeight(s, a)`: THE one relief function (pure JS, no three.js, importable by src/sim); `sampleDepositGrid` gives S1's 16 x 16 uniform grid; `depositSelfCheck` | margin 2.5 m (authored wave +/- 0.12 m), rounded toe 0.5 m, face slope 1.45, plateau 5.74 m, area-matched (FACTS F-085; review bio-2026-12-04 M-1: 17-23 m is the deposit's thickness including the outward bulge, not its height into the channel), rounded over 1.5 m; ONE tear patch `TEAR_PATCH` (and `CRACK`, `TEAR_FLOOR_DEPTH`) exported here for src/bio and src/sim (review B-1); largest gradient 1.453 (limit 1.46); heights 0.25 / 1.1 / 1.7 m at 3.0 / 3.6 / 4.0 m ahead; the tear at x 0, a 3.6 m: 3.46 m from E, elevation +1.9 degrees (RC-15: 3 m or more) | - |
| D.5, D.6 (a), D.9 | `tissue-material.js` (ONE source, defines `section`, `mineral`, `lipid`, `foam`, `mound`, `dark`, `fibrin`; vertex options TISSUE_GROW_MESH, TISSUE_MORPH2, TISSUE_BIRTH); `tissue-textures.js` (4 shared baked textures, 2.33 MiB) | cut faces choose their layer by depth against uniforms (`setSectionState`: cap thickness, core top, dots, streak, lining disorder, thin-cap tint): growth under the age dial is a uniform change; specimen lighting (part flat), thin bright bevel, tick ladder one red-cell width apart down the left edge (no text) | - |
| A.4 (b), D.6, D.8, D.9 | `plaque.js` `createLiftedBlock({ kind: 'window' })` = `Artery_WindowBlock` (`_Faces`, `_Foam`, `_Minerals`); `kind: 'cell'` = `Artery_CellBlock`; `placeLiftedBlock` (pose of A.4 b in `userData.suggestedPose`) | window block 2.5 m along x 1.5 m true depth x 1.0 m, lining on top (disordered), cap at TRUE 1.1 m, the TOP of the core (Core Paste, glints), foam cells (2-4 red-cell widths, art estimate) under the cap and towards the shoulder, crystals (plates and needles, sizes 0.3-2.5 red cells, none through the cap) and a few calcium specks in one instanced mesh, jagged lower edge; cell block 1.5 x 1.0 x 0.8 m, lining tilted 30 degrees towards E, fatty streak and droplet gatherings, no cap | window block 3.8 k faces + 3.2 k foam (18 x 180) + 1.1 k minerals (90 x 12) = 8.1 k, 3 draws (allowance: block 6 k / 1 draw + interior 30 k); cell block 1.8 k, 1 draw |
| A.4 table, D.6 (a) | `plaque.js` `createWallWindow` = `Artery_WallWindow` (`_Cut`, `_Lid`); the wall needs `createWall({ cutouts: [WALL_WINDOW_RECT] })` (new `cutouts` option of wall.js) | WT pit at TRUE depth 0.77 m, x -1.2..1.2, 4.4-6.0 m ahead; the lid is drawn with the WALL material (closed = the wall itself); `setOpen()` is a still swap under a world fade | cut 1.4 k, 1 draw; lid 48 triangles with the wall program |
| D.5 | `plaque.js` `createDisorderedPavingTexture()` (512, 1.33 MiB): polygons with no preferred direction, same channels as the aligned paving | used on the slope, the block tops and the hero cap (mixed with the aligned pattern by uniform) | - |
| D.8 | `plaque.js` `createMacrophageHero({ textures, ruffle })` = `Cell_Macrophage_Hero` (1,280 triangles) and `Cell_Macrophage_Droplets` (16 x 80); `setState({ foam, lobes, squeeze, droplets })`, `setDroplet(i, p, d)` | one CPU-moved mesh from monocyte (8 um, Leuko Pearl, folded surface) through macrophage (broad lobes, a breath of yellow) to foam cell (about 3 red-cell widths, Foam Butter, packed bubbles with paler droplets); `squeeze` flattens it at the seam; droplets plain Lipid Yellow 7.5 cm (aim targets, RU-11) | 1.3 k + 1.3 k (16 droplets), 2 draws |
| D.7, X-07, X-16 | `ldl.js` `createLdlBeads()` = `Cell_LDL` (`_Near` 200 x 20, `_Far` 1,300 x 8, `_Halo` additive child sharing the near beads' data and hook); `LDL.factor` = 49 (2 cm against 0.41 mm) | bead almost unlit, LDL Gold; `bioVar.z` = chemical change, tint to Lipid Yellow (X-16); halo 0.8 degree | 14.8 k, 3 draws at full capacity |
| A.4 (c), D.9, D.10 | `clot.js` `createDepositSlope()` = `Artery_Deposit` (`Artery_DepositSlope`, `Artery_HeroCap`); wall `cutouts: [DEPOSIT_CUTOUT]`; `setTearOpen(0..1)` | slope built from `depositHeight`, yellow through the thin cap where `capThinness` says (a tint, never stated, F-095); hero cap with two morph targets as vertex attributes (split, flap lift; weights in a uniform): a crack ACROSS the stream at the cap's shoulder, its edges retreat along the stream (across the view), the lift at most half the sideways motion (RC-15); torn walls of Cap Ivory 0.5 m thick; pale yellow paste floor with crystal glints; skirt round the patch | slope 7.8 k + hero cap 2.5 k, 2 draws |
| D.2, D.11, X-18 | `clot.js` `createClot()` = `Clot_Root`: `Cell_Platelet_Captured` (6 heroes, lens -> spiky ball by per-instance `aActivate`, 101 triangles), `Cell_Platelet_Tether` (catching thread, 1.6 cm), `Cell_Platelet_Active` (600 / 300 / 150, 32 triangles), `Clot_Mound`, `Clot_Fibrin` (three-sided threads 2 cm, `FIBRIN.factor` 7), `Clot_TrappedRBC` (400 / 200 / 100, medium disc, BIO_TRAP darkening), `Clot_DarkMass`; `setTime(T minutes)` | ONE clock (S1 F.3 anchors: mound 1-7.6 min, threads from 3, red part 7.6-17, pocket from 12); every instanced part birth-sorted, `count` = born; threads are draped strands with branch junctions, first low on the mound then over the red part; trapped discs half sunk in the dark mass | at 17 min: mound 1.1 k, dark 2.2 k, active 19.2 k, fibrin 15.1 k (2,524 of 2,640), trapped 32.0 k, heroes 0.6 k; whole replay state with wall, slope and cap 96.8 k / 193.6 k per frame, 12 draws (PB D.2 replay ceiling 199 k per eye) |
| D.11 item 2 (net copy), A.4 (a), X-08 | `scan-net.js` `createScanPlateNet({ textures, size })` = `Cell_FibrinNet_Scan` (`_Threads`, `_RBC`), hidden until the plate shows `net`; `buildScanNet()` (pure, seeded) | a piece 0.46 m across (85 % of the 8-degree face), 17 threads at several depths with a slight sag, 16 three-way junctions, no free end inside the piece; five-sided open prisms at the drawn 2 cm (about 6 px on the plate), depth tint by instance colour (far threads dimmer: not a flat web); two red cells (scan LOD, true 7.8 um, about 45 px) held with threads draped over and behind them; the build measures the largest empty circle (distance transform) and adds threads until it is under 0.07 m (red cell 0.156 m, F-110 rule); fog off (rest frame, B.2); X-08 hook with `FIBRIN.factor` | 124 segments x 10 + 2 x 960 = 3.2 k triangles, 2 draws (PB D.2 scan plate 7 k); 1 new program (tissue fibrin, fog off, instance colour), the red cells share the plate program; about 21 ms at build (desktop) |

Honest look judgement (desktop, 2026-12-04): the window block reads as a specimen block (ivory cap at true thickness,
yellow core paste with glints, foam cells, tick ladder), but the foam cells are too uniformly round and the crystals
still a little paper-like; the cap's lamellae are subtle. The slope reads as a pale paved hill rising ahead, the thin-cap
yellow is faint (by design, F-095). The tear reads as a tear (ivory torn walls, pale yellow paste, no red, no burst).
The clot reads in the right order (pale mound, threads, dark red part with caught discs); close up it looks like medical
animation; from E the masses are seen nearly face-on, so their height does not read (form (c) geometry, not a bug).

Open (look):
1. A faint dotted line where the hero cap meets the slope's top edge (a = 4.1 m) in some captures: a T-junction or a
   depth artefact; the skirt did not remove it. Next pass.
2. The flap has no underside: a frayed edge by coverage would show the empty space under it, so the fray is shading only.
   Needs an underside strip, then the alpha-to-coverage fray (E-R3-07).
3. The mound's bubble texture reads as polka dots close up; the red masses have a hard outline on the slope. A
   gathering not yet revealed can leave a faint ring of drops at its region's edge (mip edge of the rank channel).
4. Built after this pass (J.5): the cross-section MAP (D.6 b), the Scene 4 devices (D.13), the angiogram picture and
   the muscle diagram with the scar (D.12). The macrophage hero's ruffles are weak and its lobes subtle at 1.4 m. The disordered wall over the flat Scene 2 footprint (wall.js) is not built: the blocks and the slope carry it.

Asks of other owners:
- hemodynamics-sim-engineer: import `depositHeight` (or pass your own `heightAt` to `createDepositSlope` and
  `createClot`, never both); build H_dep from `sampleDepositGrid`; drive the six captures with `clot.setCaptured(i, p, n,
  activation, tether)` and the clot with `clot.setTime(T)`; give the plaque state objects of `setSectionState` /
  `block.setState` from S1 F.2; LDL beads take your motion hook (`createLdlBeads({ hookMaterial })`), `bioVar.z` = change.
- lesson-designer: Scenes 2-3 build the wall with `cutouts` (WALL_WINDOW_RECT or DEPOSIT_CUTOUT); blocks appear and
  leave only under a world fade with the flow hidden (X-23 note); `setTearOpen` under the X-22 strip; X-07 and X-08
  read `LDL.factor` and `FIBRIN.factor`.
- quest-render-engineer: new programs (section, section + morph, foam, mineral, mound, dark, fibrin + birth, platelet +
  activation hook, platelet + birth hook, red cell + birth + trap, LDL bead, LDL halo) for the warm-up list; the halo is a
  blended additive layer (not view-covering).
- biomedical-content-expert: the tear geometry (crack across the stream at the shoulder, edges retreating along the
  stream), the clot's draped threads and the authored clot curve as drawn, the foam-cell and crystal sizes.

### J.5 Scene 4 devices, the angiogram picture and the two diagrams (T-006 step 1, 2026-12-04)

Desktop captures only (`?dev=plaque-look`, `look=` model / balloon / stentmid / stent / tools / angio / angiowire /
angiofill / musclerisk / muscle / muscle4 / map / map15; `v=` a value for the look). Evidence:
`docs/research/evidence/T-006/bio-s4-*.jpg`. Nothing judged on the headset.

| Sheet | Module, names | How it follows the sheet | Cost per eye |
|---|---|---|---|
| D.13, S1 F.4, F-155 | `treatment.js` `createTreatmentWorld()` = `Device_Scene4`: `Artery_Model`, `Device_Wire`, `Device_Catheter`, `Device_Balloon`, `Device_StentBalloon`, `Device_Stent`; pose in `userData.suggestedPose` (model centre 3.1 m ahead: 2.4 m spans about 42 degrees, the world window) | 100x: lumen 30 cm, wall 7.5 cm, wire 3.6 cm, struts 7 x 9 mm (F-124), stent 1.8 m; the model is the FAR half of the artery cut lengthwise, every layer a band of one mesh (cut faces: clot, cap 5.5 mm, core, plaque base, elastic line, media, adventitia; lumen surface; outer surface); TWO states in the vertex data (blocked as Scene 3 left it; stented: plaque area kept, elastic sheet 1.94 -> 2.21 mm, clot pressed to 1.2 cm) mixed by one uniform: the plaque and the clot never vanish (F-123). Balloon: three pleated wings -> cylinder with tapered ends, opaque frost with a rim. Stent: 15 rings of 8 crowns + 3 links per gap, opened ring by ring from the middle, the struts foreshorten as they open; its balloon withdraws. Wire: follows the lumen centre, the tip advances, a soft coiled bent tip. ONE satin tool program family with an analytic two-colour room reflection (render review 15) | see the table below |
| D.13, UI-41, F-155, F-177 | `treatment.js` `createAngioPicture({ widthM, fieldM })` (also `world.angio`) = `Device_AngioScreen`; `angio.targets` (block, forks) in the picture's local metres | greyscale only (OPEN-3): contrast-filled branches dark on grey, a soft heart shadow, faint ribs, the guide catheter; contrast stops at the block before reopening; the wire drawn as it advances, a wrong branch drawn by its depth; `fillContrast()` runs the fill along the tree. ONE texture made at boot (1,024 x 1,024 RGBA: vessel, arc along the tree, wire path, background; 5.33 MiB with mipmaps, ART F row "X-ray canvas"), never redrawn: every change is a uniform. Own magnification computed: `screenPmag()` = widthM / fieldM = 0.8 / 0.16 = 5.0 by default (P-1; not "life size", F-155) | 2 triangles, 1 draw |
| D.12, G | `diagrams.js` `createMuscleDiagram()` = `Diagram_Muscle`; `setState({ dead, atRisk, scar, legend, blocked })`; word places in `userData.slots` | a band of heart wall as an arc, inner layer towards the chamber; the WEDGE marked by a bracket as one part, the rest unhatched; the schematic artery on the outer surface with the blocked place; states by pattern AND colour: none / single hatch (Muscle Dusk) / cross-hatch (Muscle Dead) / stipple (Scar Grey); dead spreads from the inner layer by `dead` (S1 F.3 loss); page 1 of S4-06 has 3 swatches and no stipple, page 2 adds the scar (`scar: 1, legend: 4`). No number, no territory of a heart (OPEN-10), no words (src/ui) | 2 triangles, 1 draw, 0 textures |
| D.6 (b), A.2 Picture 2 | `diagrams.js` `createSectionMap({ widthM, fieldMM })` = `Diagram_SectionMap`; `setState({ burden, coreShare, capUm, age15, frame })`; `map.magnification` (0.56 m / 5.6 mm = 100x) | analytic rings of S1 F.2 (`sectionGeometry(b)`): adventitia (weave, vessel dots), media (stripes ROUND the vessel), wavy elastic line, plaque ivory with the core over 150 degrees under the cap, channel Blood Scarlet touching the healthy side; the wall pushed outward while the channel keeps its size up to b = 0.4 (F-085); dashed outlines of age 15; the cyan frame of the wall window (drawn larger than true: the window is 0.075 x 0.125 mm at this scale, a speck) | 2 triangles, 1 draw, 0 textures |

Hooks for `src/scenes/scene4.js` (world4): `screenPmag()`, `setModel('blocked' | 'wire' | 'balloon' | 'stent')`,
`fillContrast(seconds = 1.5)` -> Promise (holds in a calm state: `setCalm(on)`), `showBlocked()`, and
`update(dt, catheter)` once per frame with `createCatheterControls()`'s object: it reads `wire.s` (thirds: to the heart,
to the second fork, through the block), `wire.fork / wrongBranch / wrongDepth`, `balloon.open / phase` ('full' leaves the
vessel at 0.7 open after deflation), `stent.open / phase / withdrawT` ('withdrawing', 'withdrawn' slide the stent
balloon out), within the stage `setModel` set. No allocation per frame; no texture or buffer upload.

Cost as built (per eye; Scene 4 is the same at every tier; budget PB D.2 "S4": artery model 20 k, tools 5 k, stent 16 k):

| Part | Triangles | Draws | Note |
|---|---|---|---|
| `Artery_Model` | 9,984 | 1 | both states in one buffer (positions and normals twice) |
| `Device_Wire` | 2,400 | 1 | 150 x 8 sides |
| `Device_Catheter` | 216 | 1 | |
| `Device_Balloon` / `Device_StentBalloon` | 2,400 each | 1 each, one program | only one is shown at a time in the lesson |
| `Device_Stent` | 4,176 (522 segments x 8) | 1 | ART asked up to 2,000 x 8 = 16 k: a sparser lattice reads better at 3 m |
| `Device_AngioScreen` | 2 | 1 | texture 5.33 MiB |
| `Diagram_Muscle`, `Diagram_SectionMap` | 2 each | 1 each | 0 textures |
| Scene 4, worst state (wire, balloon or stent with its balloon, model, catheter) | about 19.2 k | 5 + 1 screen | under the 41 k of the budget; programs 6 (model, wire, catheter, balloon, stent, picture) + 2 diagrams |

Look judgement (desktop): the cut model reads as a cut-open artery (layers, plaque with its yellow core under a thin cap,
the clot dark with a pale part at the tear); with the stent it reads like medical animation (zig-zag crowns, links, the
wire through it, the plaque and the pressed clot still there). The opaque frost balloon reads as a balloon. The
angiogram picture is clean but schematic (a stick tree with twigs; no motion blur, no vessel overlap): it reads as "an
X-ray picture of the arteries" only with its caption. The muscle wedge and the map read as diagrams in the palette.

Open (look, Scene 4 and diagrams):
1. The angiogram tree is authored (placeholder until FN-37 anatomy, as core's fork ids); it would gain from overlapping
   vessels, a softer edge and contrast density by vessel width.
2. The pale part of the clot in the cut model is a flat grey with a sine pattern; the media stripes and the adventitia
   weave are drawing conventions, not texture.
3. The tools compile only when visible: the warm-up must render them once (a stent at open 0.5 and both balloons).
4. Shared lighting: the Scene 4 materials use their own dim neutral ROOM fill (treatment.js), the lamp direction of B.2;
   BIO_SHARED's red stream fill is not used there.

Asks:
- lesson-designer (world4): place `group` with `userData.suggestedPose`, put `angio.mesh` on the second shell and give
  `createScreenTargets` the rects of `angio.targets` (block; forks [0] and [1], each `{ id, x, y, w, h, correct }`, in the
  picture's local metres, 3.3 degrees at 1.75 m, `overlapFree` checked); call `world.update(dt, catheter)` each frame,
  `showBlocked()` for S4-01, `fillContrast()` for S4-06; the strip's 100x and the picture's `screenPmag()` (5.0 by
  default) are different numbers on purpose (X-10).
- xr-interaction-engineer: the catheter's event names are matched by reading its state objects (wire, balloon, stent),
  not by events; the wire's `s` thirds map to the route (catheter, left main to fork 1, through the block).
- quest-render-engineer: add the 6 + 2 programs to the warm-up list; the angiogram texture (5.33 MiB) is Scene 4's.
- biomedical-content-expert: the stented section (plaque area kept, sheet 2.21 mm, clot pressed 0.12 mm), the
  angiogram's anatomy (placeholder), the muscle wedge's states and its "dead from the inner layer" spread.

### J.6 Program pass and review fixes (T-006, 2026-12-04; reviews bio-...-T-006-visuals and bio-...-T-006-preview)

Measured on the desktop with a shader-link probe (every `linkProgram` and its `SHADER_NAME`) on `?shot=1&preview=1`:
`renderer.info.programs` 52 -> 44 at boot with the bio changes below (sim placeholders still in; Scene 4 not in that
route). Nothing judged on the headset.

| Change | Programs | Look |
|---|---|---|
| S1-07 picture baked with CLONES of the shell materials, disposed after the bake (`shell.js` `renderShellPicture`): a render target keys a program without tone mapping, so the 4 bake-only programs (rbc, platelet, white cell, backdrop; the remap quad was already freed) are released | -4 | none |
| Near cell LODs (`full`, `detailed`, `shell`) always compile with `BIO_NEAR_FADE` + alpha-to-coverage; without `nearFade` the range uniform is inert (`[-1, -2]`), so CPU-moved heroes and spiky copies share the population's program (PB E.3 already lists alpha-to-coverage for them) | -2 (`Bio_Cell_leuko_detailed` and `Bio_Cell_platelet_detailed` heroes) | none |
| One clot platelet hook `bio-platelet-clot` (activation lens -> ball AND birth on the clock) for the mound's activated platelets and the six captured heroes | -1 | none |
| Tethers on the fibrin net's program (`TISSUE_BIRTH` + `GROW_LENGTH`, born at -1e9) | -1 (`Bio_Tissue_fibrin` x2) | none |
| Lipid droplets share the foam program (`TISSUE_FOAM`, look by `uFoamMix` 0 / 1) | -1 when the droplets are drawn | none |
| Scene 4: wire, guide tube and balloons ONE program (`TOOL_PLAIN`, shape by `uToolKind`); the stent the second (PB E.3 "satin tools": 2) | -2 when Scene 4 is in | none |
| Fix round 3 (T-006 R-1 / R-2, D-016): rest-frame copies keep `fog: true` with fog amount 0 (`src/render/fog.js` `setFogAmount`; `createCellMaterial({ restFrame: true })` also takes the near program with the fade inert). Scan-plate cells (`Cell_RBC_Scan`, `Cell_Platelet_Scan`, `Cell_Leuko_Scan`, `Cell_FibrinNet_Scan_RBC`) share the near / shell cell programs; the plate's net threads share the clot fibrin + tethers (`TISSUE_BIRTH` + `GROW_LENGTH`, all born, white instance colour on `Clot_Fibrin` / `Cell_Platelet_Tether`) | -3 measured (preview 43 -> 40; -4 expected, not yet measured, with world3's `Cockpit_ScanPlate3_Active` on `restFrame`) | none (before / after frames `docs/research/evidence/T-006/fix3/bio-*`) |

Not merged here (owners): `FLOW_SIZE_FACTOR` is a define in `src/sim/population.js` (one more `Bio_Cell_leuko_detailed`;
a uniform or `aBioVar.x` would remove it); the LDL bead and halo are 2 by design. The scan-plate copies are no longer
`fog: false` (fix round 3 above); a rest-frame copy passes `rest-frame-not-mixed` by its fog amount 0, never by
`material.fog = false` on a material that should share a fogged program. The wall's paving and grain are built once
per page (`wall.js` module cache): never dispose one wall's `textures` while another wall draws.

Review fixes:
- Artery picture (visuals M-2, F-160): frontal view; the guide tube ends at the root of the aorta where BOTH coronary
  arteries leave. Fork 0 = left opening (left main, about 0.9 cm) or the right coronary artery (drawn from its own
  opening, C-shaped down the right border with a posterior branch); fork 1 = LAD (front branch, blocked just after the
  first diagonal) or circumflex (side branch along the left border, one marginal). Diagonals, septals and twigs are
  never a choice. Target ids: `angio-block`; fork 0 `branch-left` (correct, core choice `left`) / `branch-rca`
  (`right`, wrong line S4-03.fbw.1); fork 1 `branch-lad` (correct, `front`) / `branch-lcx` (`side`, S4-03.fbw.2). The
  arc channel is split at the block, so the blocked picture fills every branch but the LAD beyond the block. LAD about
  10 cm at the computed 5.0x. Still schematic: NOTE.call.8.
- Blood haze (preview M-1): from S2-07 the deposit's face (the relief at age 52, plateau 5.74 m, 2.5 m ahead) fills the
  forward view at 3-8 m, where the haze is only its thin near tint (Plasma Amber): the student saw a beige-grey "blood".
  Fog uniforms were checked over Scenes 0-1 (near 3 / far 20 / Blood Haze kept; no state left over). Fix: a blood veil
  in the tissue material (`uBloodVeil` start / end / amount, Blood Haze), ON for tissue standing in the flowing blood
  (`LUMEN_VEIL` 2 / 7.5 m / 0.8: the deposit slope, the hero cap, the clot), OFF for the lifted blocks, the wall window
  and the sections (their layer colours are read). The pale head at the tear (about 4 m from E) takes about 20 %; the
  face beyond 6 m about 60-80 %. Desktop judgement only; the headset decides the amount (owner device check).
- Window-block foam cells never above the lining (preview m-4); foam cells packed and irregular (contact faces, broad
  lumps; visuals m-3).
- Clot (visuals m-2 / m-7, preview m-9): fibrin threads draped through the masses (six segments, sag and sideways
  wander, ends on a junction or sunk 3 cm inside the mass; new threads start mostly in the red parts); the red parts
  domed masses (0.55 / 0.45 m) instead of flat sheets.
- Stent and balloon open along their length within moments, the ends slightly ahead (visuals m-4; was ring by ring from
  the middle). Guide tube tip 30 mm upstream of the 100x model, outside its frame; only the wire enters the cut end
  (visuals m-5).
- Section map: the wall window is a locator (dot on the lining, arrowhead in the channel), not a box (visuals m-6).

- Tear moved 0.2 m up the deposit face for the standard caption (UI_RULES J.12): `DEPOSIT.tear.a` 3.8, `CRACK` a 3.5-4.1,
  `TEAR_PATCH.a` 3.8 with anchors at a = 3.62 + 0.072 i, `HERO_RECT` a 3.3-4.3; `thinBand` unchanged.

Open: the tear as a fissure ALONG the stream at the lateral shoulder (visuals m-1; changes TEAR_PATCH, which the sim
reads - one patch, both sides together); the monocyte hero's folds at 1.4 m (visuals m-3; the sim's material).

## K. Update 01 (T-007, D-018..D-024): the model room, the cutaway LAD model, the two hearts, the magnifier lens

Round 1 written 2026-12-05 by cell-lookdev-artist (commit c54d417). REVISION 2 (Wave A round 2, same day) by the same
agent: part K now follows the owners' documents that landed after round 1 - D-020 (seat and room layout), D-021 (render
plan, conditions C1-C4, no render target), D-022 (heart route and licence), D-023 (grandfather 65, one plaque 70-80 %
narrowed, cutaway 40x), D-024 (SCENES part U; the cutaway is also the Scene 4 model), the xr layout review
(`docs/reviews/xr-2026-12-05-U01-room-layout.md`, UI_RULES UI-18, UI-19, UI-120..UI-127), the render plan
(`docs/reviews/render-2026-12-05-U01-budget.md`), R11 (`docs/research/R11-cutaway-and-heart-references.md`) and FACTS
F-183..F-193 with Simplifications 39-45. Where a round-1 statement is replaced, K.R lists it; paragraphs that changed in
revision 2 carry the tag (R2).

REVISION 3 (Wave A round 3, 2026-12-05) by the same agent applies the science reviewer's round-2 rulings
(`docs/reviews/bio-2026-12-05-U01-round2.md` part 3: C-1 to C-3 and A-1 to A-10; its part 2.4 notes on this part), FACTS
F-185 (round-2 rulings (a) to (g)), F-190 (round 2), F-192 and the new F-194 (beat amplitudes), and D-025. What revision 3
replaces is listed in K.R3; paragraphs changed in revision 3 carry the tag (R3). Reviewed: biomedical-content-expert read
revision 2 (PASS-WITH-FIXES for the lesson documents; the art rulings are applied here) - revision 3 itself has not been
re-read. NOT reviewed: quest-render-engineer (cost) has not read revisions 2 or 3; xr-interaction-engineer owns every
distance, angle and zone and may move anything placed here. Every
size, count and hex value is a design figure (hyp.) until a side-by-side sheet and a device check exist. Nothing here has
been built or captured.

How this part cites. `[F-xxx]` as everywhere; `[Simp-nn]` = FACTS Simplification nn; `[R11 Qn]` = R11's finding for
question n; `[xr 1.1]` = section of the xr layout review; `[render 4]` = section of the render plan. The teacher's slides
(local, gitignored, stock images) were LOOKED AT ONLY in round 1; nothing in this part copies, traces or measures them.
Where those pictures are scientifically wrong for this lesson, this part says the opposite on purpose (K.2.3); R11 Q1
lists the same errors in the open illustrations (deposit ON the lining, no outward growth, equal layers, no perivascular
fat, striations on the heart surface).

### K.R Superseded in revision 2 (round-1 statements that no longer hold; rows replaced again in R3 say so)

| Round-1 statement (c54d417) | Replaced by (R2) | Because |
|---|---|---|
| K.2.1 cutaway about 50x, 1.2 m long, 24 mm of artery, 1.6-1.8 m from E, side branch downstream for the fragment | 40x, 0.60 x 0.27 m, cut face at 1.55 m: 15 mm of artery; the side branch only as an optional ostium at the UPSTREAM end; the fragment leaves through the far end (K.2.1) | F-185, D-023 (3); xr 1.1; F-190 |
| K.2.4 drawn cells N = 50 (red cell 19.5 mm, 10 px), 250-400 red cells, "a few" white cells | N = 20 (red cell 6.2 mm, 3.5 px at 1.55 m), up to 600 red cells, at most ONE white cell in view (K.2.4); disagreement on N stated in K.9 - N and the count SUPERSEDED in R3 (K.R3) | F-185, D-023 (3); render 4 |
| K.2.5 state 4 "narrowed" with no degree; state 9 fragment into a side branch; 9b healed after the clot | today = 70-80 % of the diameter at the throat; the fragment from a PARTIAL clot carried out through the far end; the healed crack is ANOTHER, small crack, before or instead of the blocking clot (K.2.5) | D-023 (2), F-187; F-190, F-191; bio corrections items 1, 3 |
| K.2.6 true-size fluid: Blood Scarlet with a fine drifting grain, drawn by the model program | «Бодит цус»: uniform opaque dark red WITHOUT grains, still, on the `Bio_Tissue_mound` key (K.2.6) - "dark red" SUPERSEDED in R3: opaque RED (K.R3) | F-185, bio corrections item 5; render 2 |
| K.2.7 ring slice on a pin beyond the downstream end, turned 30 degrees | the ring on a slim upright arm directly ABOVE the narrowest point, facing E, same scale (K.2.7) | xr 1.1 (`Model_Ring`) |
| K.1.4 layout: two seating options; hearts 1.8-2.2 m at yaw +/-30..38; window at yaw -60..-100 | seat RULED: the student stays in the docked capsule (D-020); hearts at D 1.80, yaw +/-16.5; window yaw -40..-75; table, stands and shelf per xr 1.1 (K.1.4) | D-020; xr 0, 1.1 |
| K.1.7 logo on the front wall, yaw +22..+32, 0.70 m at 3.5-4.0 m | right wall, yaw +51, elevation +12, 12.2 degrees square (0.60 m at about 2.8 m), matte; brightest channel <= 240/255 (K.1.7) | xr 1.1, UI-127 |
| K.1.3 fog near 12 m / far 20 m; analytic two-colour reflection on the room surfaces | room fog near 60 / far 120 m (as Scene 4); room on the stock std + map key, so specular comes from the two lights only; the analytic reflection stays on the hand-written programs (hearts, tools) (K.1.3) | render 2, 3 (C2) |
| K.1.6 room atlas 2,048 x 1,024 (10.7 MiB) with a gloss mask in alpha; logo in that atlas | Atlas A 1,024 x 1,024 (5.33 MiB) + Atlas B 1,024 x 512 (2.67 MiB, holds the logo); roughness per material instance, no gloss mask (K.1.6) | render 3 |
| K.3.1 / K.3.8 hearts on the model program, 12-16 k triangles, own 512 px detail texture | `Bio_HeartModel` (the one new program), one shared geometry of at most 20 k triangles, NO new texture (K.3.8) | D-021 (1); render 5 |
| K.3.3 muscle "fine oblique fibre direction" in a baked texture | NO fibre striation on the surface (the epicardium hides it, R11 Q2); soft surface undulation only (K.3.3) | R11 Q1 error 5, Q2 "wet look" |
| K.3.5 territory from the 17-segment model "shown only once a row exists"; beat amplitudes "5-8 % radius, 5 % length" | territory from F-184 (segments beyond a block after the first diagonal) in the vertex-colour R channel; beat amplitudes from R11 Q2, marked hyp. until bio rules (K.3.5) | F-184; D-022; R11 Q2, Q4 |
| K.3.5 state (b) wall motion "the science reviewer's call" | RULED: no wall-motion change on effort by default (EXTRA only, with its own label) | bio corrections item 12 |
| K.3.7 ventricle slices on pins beside each heart | the selected heart is replaced IN PLACE by its cut form, cut face turned to E (K.3.7) | xr 4.2 |
| K.3.9 BodyParts3D / Z-Anatomy (CC BY-SA) as fallback base meshes, BY-SA "with the owner's OK" | procedural first; fallback ONLY CC0 / public domain / CC BY: R11 candidate C (H-3), after a biomedical anatomy review; NEVER share-alike, NC or ND (K.3.9) | D-022 |
| K.4 live 512 x 512 render target (preferred) or baked stills | no render target, no stencil: a lens drawn in the normal eye passes, either the render engineer's barrel or R11's lens chamber; both looks described (K.4) | D-021 (2), D-022 |
| K.5 one "model" program for room, cutaway and hearts ("0 new") | render plan C1-C4 + `Bio_HeartModel` = 39 of 40; the single-program variant is kept only as a reserve lever (K.5) | D-021 (1) |
| K.8 Q-K7 "Scene 4 on the cutaway at 50x or kept at 100x" | Scene 4 runs on the cutaway at 40x (K.2.8) | D-024 (3) |

### K.R3 Superseded in revision 3 (revision-2 statements that no longer hold) (R3)

| Revision-2 statement | Replaced by (R3) | Because |
|---|---|---|
| K.2.4 N = 20 (red cell 6.2 mm, 3.5 px at 1.55 m), up to 600 red cells; "Art builds N = 20 until the row changes" | N about 43, COMPUTED by the build from a drawn red cell of about 0.5 degree at the cut face's real distance (13-14 mm at 1.55 m, about 7.5 px); platelet about 6 mm, white cell 17-21 mm; about 180-260 red cells (coverage rule, K.2.4); label rows NOTE.note.30 / NOTE.note.35 in turn, no typed number | F-185 (a), (c); bio C-1; D-025 (2) |
| K.2.1 allocation "proposed (bio confirms)"; M = 30x as an equal option | RULED: 3 mm upstream, the whole plaque 10 mm (core 7-8 mm), 2 mm downstream at 40x; 30x only if xr widens the band (N then about 58) | F-185 (b); bio C-2; D-025 (2) |
| K.2.1 / K.2.2 / K.2.7 perivascular fat "a band round the adventitia, thicker on the side away from the muscle" (fat on the band opposite the deposit) | groove fat as a band BELOW and beside the artery (between it and the muscle sliver), never a sleeve; the top of the outer layer bare | bio A-2 |
| K.2.5 state 11 fragment size "4-8 mm, hyp., bio confirms"; state 16 "smaller deposit, thicker cap" | 3-8 mm on the model (75-200 um true), accepted as drawn, no size stated; state 16 "a smaller, slower-growing deposit" (no "thicker cap") | bio A-10, S-5; F-097, F-134 |
| K.2.5 state 11: still read by the review as "fragment lodges in the visible side branch after the full blockage" (round-1 state 9) | state 11 restated: the model is set back to a PARTIAL clot in a covered frame, the piece leaves through the far END, nothing lodges on the model; the blocked very small vessels only in the lens or an inset with NOTE.note.34 | F-190 round 2; SCENES N-2; bio part 2.4 |
| K.2.6 «Бодит цус» "uniform opaque DARK red", shading towards Blood Haze | opaque RED (Blood Scarlet, never darker, never maroon), flat like a specimen, uniform, no grain, no spill; default still | F-185 (d), F-010; bio A-3 |
| K.3.3 / K.3.7 scar "matte, NO sheen", "about half as thick as the living wall" | the scar KEEPS the heart's sheen (it lies under the same glossy outer layer); two thirds to three quarters of the neighbouring wall; no hole, no bulge; only AHA segments 7, 8, 13, 14, 17, smaller than the territory at risk | F-192; bio A-7, A-8 |
| K.3.3 / K.3.5 "up to 4 microemboli specks, Scar Pale" on the patient heart (S3-12) | a few small spots in the supply-overlay code (single hatching inside a dashed outline); the muscle colour does NOT change | F-190 round 2; bio S-1 |
| K.3.5 amplitudes "ALL hyp. until the science reviewer rules" | from F-194: base descent 10-12 % of the heart's length (understate to 6 % allowed, never overstate), twist up to 10-13 degrees at the apex, timing of F-162 / F-194; hyp. only where F-194 itself says so (outer radial 3-5 %, return 150-200 ms) | F-194; bio A-6 |
| K.3.5 state (d) only: "the saved muscle contracts again" right after the stent | right after the reopening (S4-06 page 1) the territory still barely contracts and only the overlay shows the flow back; the saved muscle contracts again only in "Months later" | F-189 round 2; bio S-2 |
| K.3.2 cyan locator ring (shape not stated) | a DASHED ring floating just off the surface at the narrowest point; never a waist or squeeze; only while a step points at it; no word | bio A-9 |
| K.4.4 lens "about 3,000x proposal; K.9 asks bio" | RULED: the lens states its own computed magnification (about 3,000x), its own slow-motion factor, its own 1/N and a scale bar; never 20,000x | F-185 (g); bio C-3; D-025 (2) |

### K.0 What changes in the rest of this document

| Earlier rule | Status after Update 01 |
|---|---|
| A.1 / B.1 "one lamp; no light inside the body" | Holds for the INSIDE (Scenes 1-3). The model room is a lit room with real light (daylight); the cockpit lamp is not used there (K.1.3) |
| B.2 "no environment map, no reflections of a room" | Holds everywhere: no `scene.environment`, no PMREM. Room surfaces (stock std) get specular from the two lights only; the hand-written programs (hearts, tools) keep D.13's analytic two-colour reflection fed with the room's colours (R2) |
| C "nothing blue, green or purple" | Holds for every biological object, the hearts and the cutaway included (no blue veins, no stain colours). It does NOT apply to the room itself (the sky in the window, the school logo's navy) |
| D.12 item 2 "Scene 0 heart: painted plaster, does not beat" | SUPERSEDED by K.3: two beating hearts on stands. D.12's diagram (wedge, four patterns) stays for Scene 3 and lends its patterns to the supply overlay (K.3.6) |
| D.12 item 2 / OPEN-10 "no region marked as fed by the artery" | LIFTED for the hearts by F-184 (R2): the territory beyond a block after the first diagonal may be shown; student text only "the part of the heart muscle this artery feeds", no segment names or numbers |
| D.13 item 2 "Scene 4 is at 100x" | SUPERSEDED by D-024 (3) (R2): Scene 4 runs on the cutaway at 40x in the room (K.2.8); F-155 and S4-04.cap.0 follow (bio round 2). The `Scene4_ExhibitGlass` sphere goes (render C4) |
| F Scene 0 "lobby: a laboratory at night, four stills" | SUPERSEDED by K.1 (calm daylight room). S0-06 keeps two still marks (1000x dots, 20,000x; SCENES U.6); the heart and artery stills are released (R2) |
| G "blood as a liquid: never shown" | AMENDED for one case, agreed by the science reviewer (F-185 (d), bio A-3) (R3): «Бодит цус» on the cutaway shows real blood at the model's scale as an opaque, uniform RED face (arterial bright red, never dark or maroon, F-010) held flat in the cut plane like a specimen; never spilling, dripping, pooling, bubbling, glossy or grainy; no blood leaves the model |
| I "OPTIONAL: an anatomical heart model ... not requested" | Replaced by K.3.9 (procedural first; CC BY candidate C as fallback; D-022) |
| I "This document asks for NO downloaded asset" | One bundled non-procedural file exists by D-019: the school logo (K.1.7; row in ASSETS). A heart mesh would be the second, only under K.3.9 |

New exaggeration rows (they join the register of B.5; wording and numbers come from FACTS and SCRIPT, never from here) (R2):

| # | What departs from reality | Hook value | Label (English working text; SCRIPT owns the words) | Stated where | Row |
|---|---|---|---|---|---|
| X-24 | Cutaway cells drawn N times larger than the model's own 40x scale, and far fewer (R3) | `enlarged`, `thinned` | SCRIPT NOTE.note.30 «Загварт эс, ялтсыг {CN} дахин томруулж зурсан.» and NOTE.note.35 «Бодит цусанд эс, ялтас үүнээс хавьгүй олон.» in turn ({CN} computed by the build from the drawn size, about 43 at 1.55 m; no number typed anywhere) | strip note (UI-121) whenever model cells are in view and the lens is closed; NOTE.note.8 only when the cells are hidden | F-185 (a), [Simp-39] |
| X-25 | «Бодит цус»: real blood at the model's scale is an opaque red face, cells invisible | `cut-fluid` | the S1-07 pattern, «Бодит цус» (G-131) | the button's own feedback S0-09.fbr.1 | F-185, F-011 |
| X-26 | Model blood about 1,000 times slower and steady, while the hearts beat at real speed | `time-scale` | "Time about {K_M} times slower"; the two-clocks statement | strip, both views | F-185, [Simp-40] |
| X-27 | Cutaway, hearts and lens at other magnifications than the inside | `other-magnification` | each object's magnification as digits: cutaway 40x, hearts 3x, lens computed from its drawn size (about 3,000x, K.4.4; never 20,000x) (R3) | strip value per ACTIVE exhibit (UI-121; {MMAG} = the hearts' 3x at S3-11, bio 1.2) | F-185 (g), F-177, [Simp-41] |
| X-28 | Arteries in their natural pale red, partly in fat; veins dark red-plum, never blue `[F-010, F-196]` (D-034, bio E-002 H10 / E-003 E3-10). At rest nothing departs; a departure only while a step turns on Coronary Paint (`uArteryPaint` > 0, `setArteryPaint`): the arteries tinted redder to be found | `clarity-tint` ONLY while Coronary Paint is above 0 (heart-glb.js swaps the hook; at rest the baked hearts carry `other-magnification`, `model-animation`; the procedural dev fallback keeps `clarity-tint`, `omitted`) | at rest none. `uArteryPaint` only with a visible label (H10), e.g. «Судсыг олоход хялбар болгож улаанаар тодруулсан.» / "The arteries are coloured redder to make them easier to find." (SCRIPT row and teacher read needed before use); S0-04 does not need it: the ring hint suffices | strip note while the paint is on | F-027, F-010, F-196 |
| X-29 | Cutaway layers tinted; the lining drawn as a visible line although far thinner | `cutaway`, `clarity-tint` | "Cut open; layers coloured; the lining is much thinner than drawn" (X-09 extended) | one callout on the cutaway | F-032, F-033, F-144 |
| X-30 | Supply overlay on the hearts | `diagram` | the D.12 legend (patterns); "a drawing of the blood supply" | caption legend while the overlay is on | F-184, F-187 |
| X-31 | Hearts beat with a simplified motion; the patient's bar and weights are authored; the scar on a "months later" state | `model-animation`, `time-scale` | "Model: how much less differs from person to person"; "Months later" on state (d) | strip / gauge note; scar state | F-189, F-192, [Simp-42], [Simp-43] |
| X-32 | Very small vessels in the heart muscle (lens or inset), drawn larger (R3). (R4, bio m-6) NOT the fragment spots on the patient heart: they are an X-30 diagram mark read through ROOM.call.2 | `enlarged`, `diagram` | "Very small vessels in the heart muscle - drawn larger" | NOTE.note.34 while shown | F-190, [Simp-45] |
| X-33 (reserved) | Stent struts widened to the drawing minimum | `enlarged` | "Stent wires drawn a little thicker" | strip note, Scene 4 on the cutaway | F-124; only if K.2.8 needs the fallback |

### K.1 The model room (U-8, D-019, D-020)

#### K.1.1 Look in one paragraph (R2)

A quiet school anatomy room on a bright, overcast day, seen from inside the docked capsule. Soft daylight comes from a
tall window on the student's left; the walls are warm off-white plaster above a calm navy-grey panel; the floor is
speckled grey linoleum. Just beyond the capsule's sill a plain beech-laminate demonstration table stands at seated
height; on it, on low graphite stands ("museum bench", xr 1.1), the cutaway artery stands straight ahead with its ring
section on an arm above it, and the two hearts stand to its left and right, each with its small gauge above it. The
school's logo hangs framed on the right wall, out of the forward view. Nothing is on the table that the lesson does not
use; nothing in the room moves except the slow blood in the cutaway, the two beating hearts and the magnifier picture when
it is open. The room should read like a real, well-kept classroom photographed on a quiet afternoon: not a game level, not
a hospital. It is the place the student returns to after each inside visit.

#### K.1.2 Relation to the VR BioLab room (`../VRbioMicroscopeDev/src/lab-environment.js`, read only)

Taken from it (it fits): the method (everything procedural; canvas textures drawn at load; bevelled boxes so no edge is
perfectly sharp; one bench as the centre of the room; nothing loaded from files except the school logo), the room scale
(BioLab 8 x 6 x 3 m; here about 6 x 6 x 3 m, set by xr's wall distances, hyp.), and the school identity: the same logo
as a framed wall poster (D-019, K.1.7). The navy of the BioLab walls and of the logo returns here as the lower wall
panel, so the two lessons read as one school.

NOT taken (it does not fit this lesson's rules): the "cyber-night" palette with cyan strip lights and a glowing poster
(cyan is reserved for the UI here, C.3); the RectAreaLight, the point lights, the shadow map and the PMREM room
environment (program keys or per-frame cost: one directional and one hemisphere light only); reagent bottles, test
tubes, books, clock, posters with text (clutter, draws, and text the student might try to read); `Math.random` jitter
(here every imperfection is seeded, so shots and audits repeat); the self-lit, unfogged poster material (K.1.7).

#### K.1.3 Light (declared, consistent, the same two lights as the inside) (R2)

- The SAME two lights as B.2 (one directional, one hemisphere); colours, intensities and direction are set for the room
  in the covered frame of the fade that enters it, never in a visible frame, together with the `BIO_SHARED` values, so
  the stock room, the bio cells and the hearts are lit alike (render 3). No light is added or removed (program key).
- Key = daylight through the window: from the student's left (the window's direction, yaw about -55), about 30 degrees
  above horizontal (hyp.), colour Daylight `#FFF6EA`, intensity such that the lit table top reaches its palette value.
  It plays the role the lamp plays inside: one direction, never animated.
- Fill = hemisphere: sky side Ceiling Bounce `#E8E6E1`, ground side Floor Bounce `#8C857B`, about 0.6 of the key
  (overcast: soft, low contrast, no deep shadow side).
- No real-time shadows. Contact shadows and ambient occlusion are PAINTED into the albedo atlas at load (render 3: no
  aoMap, no lightMap, no shadow decals): a soft dark falloff under every stand base and the dock cradle, under the
  table edge, at wall-floor and wall-ceiling joints, in the window reveals, and a static window-light pool on the table
  and floor matching the key. The hearts and the cutaway never touch the table: they are held by their stands, so a
  static stand shadow is consistent with a beating heart above it.
- Specular: room surfaces are stock std, which without an environment map reflects only the two lights. Therefore
  roughness is high everywhere (no hotspot can appear), metalness is kept low even on steel (a metallic std surface
  with no environment map turns black, render review 15 / D.13 item 3): matte instance roughness about 0.9, metalness
  0; satin instance (table top, stand rods, dock collar ring) roughness about 0.5, metalness about 0.15 (hyp.). No mirror,
  no glossy hotspot, no screen-space reflection.
- Exposure: one constant for the room, brighter than the inside scenes, set under the fade (B.3). The window and the sky
  behind it are the brightest surfaces; they lie at the edge of the default view (yaw -40 to -75, xr 1.1) and stay
  below clipping (L-12 style check: share of pixels at or above 250/255 from E); DC-UI-28 checks glare on the headset.
- Fog: the scene's single linear fog with the room values of render 3 (near 60 m, far 120 m, as Scene 4), so no room
  fragment is hazed, while every room material keeps `fog: true` and fog amount 1, so the world fade and the calm glass
  (UI-08, UI-13, UI-19 (d)) cover the room exactly as they cover the artery. Fog amount 0 on a room material would also
  switch off the fade (src/render/fog.js scales both mixes by it): never.
- Fade colour for room <-> inside fades (xr 3 leaves it to the art): Glass Calm `#2C2A2E` (the neutral dark of the calm
  glass), not Blood Haze: the room should not "go red" before the student is inside the blood, and the student meets one
  neutral glass colour for every non-scene change. One colour per fade (constant uniform).
- Foveation 0 in the room (render 3; UI-45: a still, text-heavy scene); the moving parts are small in view (about 5 %).

#### K.1.4 Layout (xr owns every number; RULED by D-020 and xr 1.1) (R2)

1. RULED (D-020 (1)): the student sits in the docked capsule (the existing cockpit, `Cockpit_Root`) from the first
   frame; the room is the world outside the glass; room <-> inside are ordinary world fades with the cockpit, panel,
   strip, monitor and bar still. The dock cradle and floor plinth (`Room_Dock*`) are ROOM parts (graphite and satin
   steel collar round the hull skirt, about 1.5 k triangles, hyp.) and fade with the room, so the capsule reads as DOCKED
   without anything of the cockpit changing. A view of the capsule from outside exists, if at all, only as a still
   picture on a Scene 0 page.
2. Places (xr 1.1, seat frame, E = eye): table `Room_Table` top at E - 0.45 m (y 0.75), near edge D 1.30, far edge D 2.10,
   1.8 x 0.8 m, entirely behind the caption, strip and bar; cutaway cut-face centre D 1.55, yaw 0, elevation +3, on a
   0.40 m stand, cut face turned to E; ring `Model_Ring` on a slim arm directly above the narrowest point, D 1.55,
   elevation +8.5 to +18.5; healthy heart `Heart_Healthy` D 1.80, yaw -16.5, elevation +4 on a slim dark metal mount
   (D-034: post 6 cm behind the heart anchor, ending inside the heart; xr owns the anchor); the
   grandfather's heart `Heart_Patient` mirrored at yaw +16.5; gauges `Heart_*Gauge` above each heart (elevation +11 to
   +14.5); window `Room_Window` on the LEFT wall about 3 m away (yaw -40 to -75, elevation -5 to +25, about 2 x 1.6 m);
   poster `Room_Poster` on the RIGHT wall (K.1.7); back shelf beyond yaw +/-32 for Scene 5 (xr 4.3).
3. Growing or moving surfaces stay 1.5 m or more from E (RC-11): the deposit grows on the cutaway at 1.55 m; the lens
   (1.40 m) shows a picture, not a growing surface (UI-124).
4. The back wall is never seen from the seat; it exists only so that the room is closed (part C row 14: every pixel
   covered by opaque geometry).

#### K.1.5 Palette (room; class MATERIAL unless stated)

| Name | sRGB hex (lit target) | Used for | Note |
|---|---|---|---|
| Daylight | `#FFF6EA` | key light colour | the declared light of the room |
| Ceiling Bounce / Floor Bounce | `#E8E6E1` / `#8C857B` | hemisphere fill (sky / ground) | - |
| Room Plaster | `#D9D3C7` | upper walls; ceiling a step lighter `#E3DED4` | matte; faint seeded roller texture |
| Room Panel Navy | `#2F3A4E` | lower wall panel up to about 1.1 m | echoes the logo and the BioLab dado, lighter and greyer than both; lowest channel above 13/255 |
| Floor Lino | `#8C857B` | floor | fine low-contrast speckle; no tile grout grid (a grid shimmers at grazing angles) |
| Table Beech | `#C4A47C` | table top | satin laminate, faint straight grain; dark edge band `#3A332C` |
| Stand Graphite | `#2B3138` (= Cockpit Graphite) | stands, table legs, dock cradle, poster frame, shelf | matte |
| Satin Steel | `#9AA1A8` | cutaway stand rods, ring arm, collar ring, window hardware, lens rim | satin, low metalness (K.1.3) |
| Mount Gunmetal (D-034) | `#3C434B` | the heart mounts' posts only | satin (the same instance as Satin Steel), dark so it nearly vanishes against Room Panel Navy |
| Window Frame | `#E6E3DC` | frame, sill | matte paint |
| Sky Pane | `#E4EAEE` (emissive, plain std) | the window pane: bright overcast sky, no detail by default | the only blue-ish colour of the room; optional skyline in K.1.6 |

The room is low-saturation on purpose, so that the exhibits (red-brown muscle, cream fat, layer bands, red blood) are
the only saturated things in view. No room surface uses yellow, red or cyan (they mean fat, blood and instrument).
Exhibits separate from the room by lightness and by the graphite stands framing each one.

#### K.1.6 Materials and how they are built (R2: render plan, condition C2)

- ONE static, uv-unwrapped room mesh (walls, floor, ceiling, window frame and sill, table, stands, ring arm, shelf, dock
  cradle, poster frame and print) merged at load, seeded; allowance 30 k triangles per eye (render 3), art aims at
  10-15 k. Material: the stock std + map key that today serves the mark-3 smear (condition C2: the smear becomes opaque or
  is cut by U-7; then the room is that key's user). Two material INSTANCES on the same key, so the same program: matte
  and satin (K.1.3), one draw each. Window pane: the plain std key with an emissive colour (Sky Pane), one draw. Room:
  3 draws (render planned 2; the satin instance is the third and can be dropped if the draw count is tight - then the
  table top goes matte, which still reads as laminate at 1.3-2.1 m).
- Two atlases painted on a canvas at load (render 3): Atlas A 1,024 x 1,024 RGBA8 with mips (5.33 MiB): floor, table top
  with the contact shadows of the stands and the dock, walls with the window light pool, stand bases. Atlas B 1,024 x 512
  (2.67 MiB): legs, shelf, frames, dock cradle, and the school logo (K.1.7). RGB = albedo with contact shadow, ambient
  occlusion and light pool multiplied in; no gloss mask (roughness is per instance). At 4-8 texels per cm of table the
  baked light is ample; grain detail comes from a small tiling region of the same atlas through a second UV set only if
  the key already allows it (no new map slot; render decides).
- Optional skyline (only if the sheet asks): a soft distant line of hills and roofs painted into a corner of Atlas B and
  drawn on a third std + map instance with an emissive lift (same key, +1 draw). Default: none (an even, bright overcast
  pane reads as a classroom window at the edge of the view).
- PBR intent without new programs: base colour from the atlas, roughness and metalness per instance, the hemisphere fill
  and the key. Matte paint, satin laminate, satin steel. No plastic shine.
- Everything is STILL (RC-02): no dust motes, no flicker, no animated window.

#### K.1.7 The school logo poster (D-019; place by xr, UI-127) (R2)

- Asset: `src/assets/brand/octolearn-london-school.jpeg` (1,182 x 1,180; the owner's own school identity, white mark on
  navy; licence row in `docs/art/ASSETS.md`). Decoration only: no student text depends on it, it is not a target, it is
  never labelled or narrated; a brand picture, not text (D-020 (3)).
- How it is drawn: the JPEG is decoded at load and drawn once into a 512 x 512 region of Atlas B (canvas `drawImage`;
  the file stays unchanged; this IS the 512 px downscale D-019 allows, at no extra texture). Pad the region by 8 px of
  the logo's own navy so mip levels do not bleed neighbouring atlas content into the print. While drawing it, scale the
  image's values so its brightest channel is at most 240/255 (UI-127). Fallback if atlas packing is rejected: the JPEG as
  its own 512 x 512 texture (1.33 MiB with mips) on a further instance of the same room key (a map uniform, not a new key).
- Place and size (xr 1.1, UI-127): RIGHT wall, about 2.8 m from E, centre yaw +51, elevation +12, 12.2 degrees square
  (yaw +45 to +57, elevation +6 to +18): a 0.60 m square image in a slim frame. It hangs FLAT on the wall (a picture never
  stands off a wall at an angle); "facing E" means the room shell places that wall section so the line from E meets it
  near its normal (xr sets the wall; if the wall stays oblique, the poster is foreshortened and still correct).
- Look: a framed print, LIT like the rest of the room (the BioLab poster is self-lit, `MeshBasicMaterial`,
  `toneMapped: false`; here refused: the white mark would glare beside the panels and an unfogged stock material would
  not take the world fade). Matte paper, no glass and no glass reflection; a slim Stand Graphite frame 2.5 cm wide and
  2 cm deep, with a soft painted shadow on the wall on the side away from the window. The navy field is printed edge to
  edge inside the frame (no mat); the image is shown as it is, uncropped. At 2.8 m and 12.2 degrees (about 185 px) the
  wordmark reads small, as a real poster does; nothing depends on reading it.
- Wrong if: it glows, moves, carries extra text, is a target, sits inside a UI zone or nearer than yaw 30, is the
  brightest object in view, or is drawn with a stock unlit material that ignores the world fade.

#### K.1.8 Wrong if (room)

- [ ] Anything in the room moves except the cutaway's blood, the two hearts and the open lens picture (RC-02, UI-19), or a
  light changes in view.
- [ ] Cyan, yellow or red appears on a room surface (they belong to instrument, fat and blood).
- [ ] The room reads as a hospital, a lab at night or a game set, or as cluttered (more than the listed objects plus at
  most two background props, e.g. one closed cabinet, the empty back shelf).
- [ ] An exhibit sits in a UI zone or nearer than the UI shell, or a growing surface nearer than 1.5 m (UI-120, RC-11).
- [ ] The cockpit is not visible and still through a room <-> inside fade; anything of the cockpit changes at the swap.
- [ ] A real-time shadow, an environment map, an aoMap / lightMap / normalMap, an area or point light, a blended shadow
  decal or a new program is used for the room's look.

### K.2 The lengthwise cutaway LAD model and its ring section (U-3; also the Scene 4 model, D-024 (3))

#### K.2.1 What it is, its scale and what fits (R2)

A segment of the proximal-to-mid LAD `[F-029, F-030]` - the grandfather's, at the place of his one plaque (D-023 (2)) -
cut in half along its length, the FAR half kept, its open cut face and inner surface turned towards the student, lying
along the student's left-right so the blood crosses the view in the same direction as inside (RC-07, UI-19 (a)). It
rests on two graphite stand forks; BELOW and beside it a band of groove fat, and below that a thin sliver of heart
muscle, show that the artery lies in its fat-filled groove on the heart `[F-177; R11 Q1 item 2; bio A-2]` (R3). The fat
is a band under the artery, never a sleeve round it: the top of the outer layer shows bare.

Scale: 40x `[F-185; D-023 (3)]`. Lumen 3.0 mm `[F-029]` -> 12 cm; wall 0.75 mm `[F-031]` -> 3 cm; healthy outer diameter
4.5 mm -> 18 cm. Size and place from xr 1.1: cut face 0.60 m long and 0.27 m tall, centre at 1.55 m from E, yaw 0,
elevation +3: 21.9 x 10.0 degrees (yaw -11 to +11, elevation -2 to +8).

What 0.60 m shows at 40x: 15 mm of artery (F-185 planned 25 mm = 1.0 m; the xr band holds 0.60 m because the hearts
own yaw +/-12.5 to +/-20.5 and UI-120 keeps targets inside +/-21). Allocation RULED (F-185 (b), bio C-2, D-025 (2)) (R3):

| Part | True length | On the model | Note |
|---|---|---|---|
| Healthy upstream part | 3 mm | 12 cm | carries the optional side-branch ostium; the cut end face shows a healthy ring |
| The plaque, shoulder to shoulder | 10 mm | 40 cm | necrotic core about 7-8 mm long (inside F-080's 2-22.5 mm, a little under its 8-9 mm mean); throat at about 40 % of the plaque length from its upstream shoulder |
| Downstream part | 2 mm | 8 cm | where the cells slow and spread after the throat; fragments leave through this end (F-190) |

(R3) M = 40 stays and the WHOLE plaque (10 mm shoulder to shoulder, core 7-8 mm) lies on the model: a short focal plaque
is a real form (inside F-080's 2-22.5 mm). Round 1's "plaque of about 15-20 mm" is withdrawn (it was a choice, not a
fact). REJECTED: the plaque running out of the cut end (the ring, the end-to-end states of S2-11 and the build frame of
S5-05 need it whole). ALLOWED only if xr later widens the band: M = 30 with 20 mm of artery (lumen 9 cm, wall 2.25 cm =
13 px; N then about 58 at 1.55 m). The plaque length is authored and never stated; length on the table = mm of artery x
M / 1000, and the strip, «1 м={MM} мм» ({MM} = 1000 / M, 25 at 40x) and every caption read the one constant.

The side branch: a whole downstream branch does NOT fit (major branches about 18 mm apart, `[F-030]`), and it is no longer
needed (the fragment leaves through the far end, F-190; a fragment blocking the visible side branch is not allowed
without "drawn larger"). OPTIONAL: the first diagonal's ostium (about 2 mm -> an 8 cm oval opening with a short cut stub)
in the far wall of the healthy upstream part, which agrees with "a block after the first diagonal" (F-184, S4-01) - the
diagonal is upstream of the plaque and stays fed. Drop it if the generalised model shader (C1) cannot carry it without a
second mesh.

Plaque side (R3): the eccentric plaque lies on the HEART side of the artery (the lower band of the cut face, towards the
fat band and the muscle sliver) - a design choice that claims nothing, accepted by bio (A-10). Since the groove fat now
lies BELOW the artery (A-2), deposit and fat are on the SAME band, separated by the middle and outer layers (about
2.2 cm, 12 px) and told apart by place, texture and colour (fat-confusion rule, K.2.2). Where the wall bulges outward
(F-085) the outer layer presses into the fat band, which is true and is drawn so: the fat band thins over the bulge, it
never merges with the deposit. If the side-by-side sheet shows any confusion, the plaque moves to the upper band (the
same "no claim" design choice; no row needed) - an art call, not a science change.

Height budget (0.27 m) (R3): healthy outer 18 cm, at the throat up to about 20.5 cm with outward growth (an inner elastic
sheet about 3.4 mm wide healthy -> about 4.0 mm, hyp., under `[F-085]`); groove fat about 3 cm below the artery, thinning
to about 1.5 cm under the bulge, nothing above it (at most a thin fringe where the band curls up the sides of the end
faces and the ring); muscle sliver 1.5 cm: about 22.5-25 cm. It fits; the muscle sliver is the first thing to thin if
remodelling needs room.

Drawing minimum at 1.55 m: 15.2 px per degree gives 1 px = 1.78 mm of model, a 3 px line = 5.3 mm, UI-80's 0.15 degree =
4.1 mm. Readable from the seat: the wall (3 cm = 17 px) and its layers (K.2.2: 4-7 px each), the lumen (12 cm = 67 px),
the throat at 70-80 % (2.4-3.6 cm = 13-20 px), the core and the clot, and (R3) the drawn red cells as small discs
(about 7.5 px at N about 43; the dimple only as a hint of shading, K.2.4). BELOW what the seat resolves: the lining (well
under a micrometre `[F-144]`), a thin cap (about 55 um `[F-086]` = 2.2 mm = 1.2 px), single stent struts (K.2.8) and the
platelets' lens shape (about 3.5 x 1 px). The lining is drawn as a fine bright line at the drawing minimum (X-29); the cap at its TRUE
model thickness, READ through the magnifier and the inside scenes, never claimed from the seat.

#### K.2.2 Wall layers on the cut face (true shares)

- Shares of the wall thickness, outer : middle : inner = 0.40 : 0.36 : 0.27 `[F-033]` (aged non-narrowed LADs, a fit for
  a grandfather of 65; normalised to 0.39 : 0.35 : 0.26 of 3 cm = 1.17 / 1.05 / 0.78 cm = 6.6 / 5.9 / 4.4 px at 1.55 m).
  At the age dial's young end (15) the inner layer is drawn thinner, with no number `[F-033, F-034]` (D.6).
- Lining: one fine line at the top of the inner layer, Wall Milk `#EDE6DA`, at the drawing minimum (X-29); the same
  lining is the inner surface material (K.2.3). It runs unbroken OVER the deposit (until the crack state).
- Inner layer (intima): Cap Ivory `#E4DAC6`, faint fibres along the vessel, slightly translucent feel.
- Inner elastic sheet: a thin wavy line between inner and middle layer, Elastic Model `#8E6F6A`, at the drawing minimum.
- Middle layer (media): Media Rose `#C98C86`, fine stripes running ROUND the vessel `[F-032]` (short ticks across the band
  on the lengthwise cut; concentric lines on the ring).
- Outer layer (adventitia): Adventitia Linen `#D6CBB6`, loose woven texture with a few tiny vessel dots `[F-032]`, its
  outer edge soft and irregular where it meets the fat.
- Perivascular (groove) fat `[F-177; R11 Q1 item 2; bio A-2]` (R3): Groove Fat `#E6CF96`, lobules 3-8 mm across at
  model scale with thin pale septa and a soft sheen on the cut lobules; a BAND BELOW and beside the artery, filling the
  groove between the outer layer and the heart muscle - never a sleeve round the artery (the top of the outer layer shows
  bare Adventitia Linen); below it a 1.5 cm sliver of heart muscle (Myocardium `#8E3A2F`, fibres in the cut). No word on
  the exhibit; the teacher guide carries "the creamy fat around the outside is normal fat in the heart's grooves; the
  deposit grows inside the wall" (bio A-2).
- ONE drawing of the wall at every scale: the same layer palette as the former Scene 4 model and the section map (D.6 b,
  J.5). Class TINT (layers coloured, X-29); low-saturation colours of fresh tissue, so the face reads as a specimen, not a
  stained slide (no purple, blue-green or bright red: D.6 item 7).

Fat-confusion rule (Update 01 part B, correction 2): the perivascular fat is OUTSIDE the outer layer and normal; the
deposit is INSIDE the inner layer. They never read as the same thing: (1) place (middle and outer layer, about 2.2 cm,
always between them, with the ivory inner layer and the rose middle layer as two visible bands; R3: both may lie on the
lower band of the face, K.2.1); (2) texture (round lobules with septa against paste with crystal glints and bubbly foam
cells); (3) colour (Groove Fat paler and creamier than Lipid Yellow, K.6); (4) no word on the exhibit (bio A-2): the
teacher guide says it.

#### K.2.3 Cut face against lumen surface

| Surface | Material | Light |
|---|---|---|
| Cut face (all layers, plaque, clot, fat, muscle sliver) | flat specimen face, matte to satin, no relief beyond a fine fibre grain; a thin bright bevel (2-3 mm, one pixel) along every cut edge so the cut reads as deliberate (D.6 item 3) | room key and fill; never self-lit |
| Inner (lumen) surface of the far half | Wall Milk, WET: broad soft sheen (Schlick F0 about 0.02, as the inside wall, J.3); a very fine grain where the paving would be (an endothelial cell is about 2 mm here: grain only) | the same; the sheen moves with the head, which sells "wet" |
| Outer surface (ends, top edge) | Adventitia Linen, satin; fat lobules only on the lower part and the sides (the groove band, never a sleeve) (R3) | the same |
| Ring faces | the cut-face material | the same |

The teacher's pictures (look only) and the open illustrations of R11 Q1 show the wall as one red or pink band and the
deposit as a lump IN the channel. This model deliberately shows three pale layers and a deposit growing INSIDE the inner
layer, under the lining, with the wall first bulging OUTWARD `[F-085]`.

#### K.2.4 Blood in the open half: enlarged cells (default view) (R3)

- N RULED (F-185 (a), bio C-1, D-025 (2)): the drawn red cell is about 0.5 degree at the cut face's REAL distance, and
  N = drawn size / (7.8 um x M), computed by the build, two significant figures. At M = 40 and 1.55 m: red cell 13-14 mm
  (design 13.4 mm), so N is about 43 (at 1.7 m it would be about 48: the build reads the distance from the layout
  constant, not from this page). ONE N for every kind, so the size ratios of F-002, F-017 and F-020 hold: platelet about
  6.2 x 1.7 mm, white cell 17-21 mm (a monocyte larger by the same factor). No number is typed anywhere: the strip note
  is SCRIPT NOTE.note.30 «Загварт эс, ялтсыг {CN} дахин томруулж зурсан.» with NOTE.note.35 «Бодит цусанд эс, ялтас
  үүнээс хавьгүй олон.» in turn, {CN} read from the same constant (X-24). The art builds with this N now.
- What N about 43 looks like at 1.55 m (computed, 1 px = 1.78 mm): a red cell is 0.5 degree = about 7.5 px across and
  about 2.4 px edge-on - a small disc whose face-on and edge-on views differ, with the dimple only as a hint of shading;
  a platelet about 3.5 x 1 px (a pale fleck, told apart by size and paleness, not by shape); a white cell about 10-12 px,
  pale and ruffled. The shapes in detail stay the lens's job (K.4) and the inside scenes'.
- Accepted side effect (F-185 (a)): a red cell is about a ninth of the 12 cm lumen, near the proportion the bio U01
  review (row 7) called misleading on unlabelled slides. It is acceptable here ONLY because NOTE.note.30 stands in every
  frame in which the model's cells are drawn and the lens is closed, NOTE.note.35 while the lens is open (D-033 (1),
  F-185 (k)); never show model cells without them.
- Look at this size: red cells on the 12-triangle low disc (render 4) whose normals carry the dimple shading of D.1,
  Blood Scarlet lit with the shared per-instance colour and size variance; no sharp specular (a small disc with a
  highlight twinkles as the head moves); platelets as pale lenses with flat shading; at most ONE white cell in view at a
  time (F-185 (c), ratio of F-015; one may be steered past every so often, [Simp-30]), pale, ruffle texture as in Scene 1.
  No extra white cells (bio A-4).
- Count (R3, coverage rule, hyp. until the sheet): the larger cells must not hide the lumen surface, so the count is set
  by projected coverage, not by the render 4 ceiling: about 35-50 % of the open channel covered from the seat, which at
  7.5 px per cell is about 180-260 red cells (about 10 px apart), 9-13 platelets (1 per 20, F-015 as drawn), 0-1 white
  cell. Dense enough to read as blood, sparse enough to see the wet lumen surface and the deposit's hump between the
  cells. The render 4 ceiling (600) is not needed; the count is one constant scaled by k as before.
- Distribution: across the WHOLE open half to the wall; no cell-free band at this artery size `[F-053, F-055]`; platelets
  everywhere, at most slightly more near the wall `[F-056]`. Lanes lie in the open half only (lane angle 0 to pi from the
  cut plane, lane radius at most the local lumen radius minus the cell radius, R11 Q4): no cell crosses the cut face or
  the wall. The profile (faster in the middle, much faster through the throat, slowing and spreading after it; NO back-eddy
  on the model until DC-UI-29, D-020 (2)) is the sim's. Cells are born and removed inside the stand forks at both ends,
  hidden behind the cut edge, or by shrinking to 0 over the last 2 cm (R11 Q4 item 4): no pop inside the model.
- Motion is steady and never pulses with the hearts (F-185, [Simp-40]). When the channel is blocked the cells stand
  still before and beyond the block; they never vanish.
- Plasma: NOT a volume (no large transparent volumes). The inner surface behind the cells is tinted slightly towards
  Plasma Amber `#E3C894` (a uniform of the model material): "seen through pale plasma".
- Rendering (render 2, condition C3): the existing cell programs (`Bio_Cell_rbc_low`, `Bio_Cell_platelet_detailed`,
  `Bio_Cell_leuko_detailed` with their flow keys), N through the existing `flowSizeFactor`, near fade inert, fog amount
  1; the narrowing as a uniform-gated branch of the shared flow chunk (never a define). 0 new programs, 0 new textures.

#### K.2.5 States (age dial, time dial, scene logic; every state seekable and deterministic; names `Model_*`) (R3)

| State | Cut face and ring | Lumen surface | Blood | Notes |
|---|---|---|---|---|
| 1 Healthy / age 15 | thin inner layer (young end), three layers, perivascular fat; at 15 a few Lipid Yellow gatherings just under the lining (fatty streak) `[F-077]` | Wall Milk, smooth; a very faint yellowish streak seen through the lining `[F-094]` | enlarged cells flowing evenly | S2-02's ring; never a lump on top of the lining |
| 2 Mark 25 | streak plus a small gathering of white cells and foam cells inside the inner layer (S2-03, S2-04 at model scale) | unchanged | unchanged | |
| 3 Mark 35 | a soft core starts deep in the thickened inner layer | still smooth; the paving grain loses its order over it (D.5) | unchanged | |
| 4 Mark 45 | a Cap Ivory cap over the core; the middle and outer layers and the fat pushed OUTWARD; the channel line stays straight (up to about 40 % of the area inside the elastic sheet `[F-085]`) | smooth | unchanged | the S2-02 answer: the wall grew outward, the channel is still open |
| 5 Mark 55 | the channel begins to narrow | a low hump | slightly faster over the hump | |
| 6 Mark 65 = TODAY | the narrowest point 70-80 % of the diameter (D-023 (2), F-187), drawn to scale, no number on screen: residual channel 2.4-3.6 cm; ivory cap over a Core Paste core with crystal glints and calcium specks; bubbly Foam Butter at the shoulders (D.9); the cap at true model thickness (sub-pixel where thin: read through the lens) | a smooth hump into the channel, lining over it | much faster through the throat (about 11 times at 70 %, F-064; K raised so the throat stays under 15 deg/s, UI-19 (b)); after it the cells slow and spread | the grandfather's artery today (U-1); S0-09, S3-01, S5-05 page 1 |
| 7 Crack | at the upstream shoulder the cap line breaks (place agrees with the inside tear, one source of truth as `TEAR_PATCH`); a small opening shows pale yellow paste; nothing red comes out of the wall (G) | the crack as a slit with a soft dark edge | unchanged for a moment | framed as "what if the cap cracks" (S3-01) |
| 8 Pale platelet clot | a lumpy grey-white mound (Thrombus Pale) on the crack | the same | cells pass; platelets from the stream stick (sim) | its lumpy texture carries "many platelets" |
| 9 Red clot | a dark red mass (Thrombus Dark) grows downstream from the pale head, crossed by pale threads, enlarged red cells caught near its surface | the same | slowed | pale at the crack, dark downstream (D.11 order) |
| 10 Blocked | the channel filled wall to wall at the clot | - | cells stand still before and beyond the block; the channel beyond holds no moving blood (F-186) | S3-11; the patient heart goes to state (c) |
| 11 Fragment (S3-12 mark 1) (R3) | NOT a continuation of state 10. In a covered frame (world fade or the lens/inset change, never a visible rewind) the model is set to a PARTIAL clot, the look of states 8-9 with the channel still open beside it; blood flows past. A small piece (pale grey clot with a little Core Paste debris, 3-8 mm on the model = 75-200 um true, accepted as drawn under the labels, no size stated; bio A-10) breaks from the clot's downstream end, is carried slowly with the stream (never towards the student, RC-15) and leaves through the model's FAR END, hidden behind the end fork (F-190 round 2; SCENES N-2) | - | flows past the partial clot | NOTHING lodges on the model: no plug in a visible side branch (the model has none downstream; the optional first-diagonal ostium is UPSTREAM of the plaque and receives nothing), no fragment ever leaves a full blockage (nothing flows beyond it, F-186). The blocked very small vessels appear only in the lens or an inset with NOTE.note.34, "drawn larger" (X-32); on the patient heart only the supply-overlay spots of K.3.6 |
| 12 Healed crack (S3-12 mark 2) | at ANOTHER, small crack a small clot that does not block is covered by a new ivory layer; a faint boundary line (a "step") in the cap region; the deposit a step thicker, the channel a step narrower (cut face AND ring) (F-191) | smooth again | flows through the narrower channel | the OTHER outcome of a small crack, before or instead of the blocking clot; never after state 10, never a travelled fragment that settles |
| 13 Wire, balloon, stent (Scene 4) | K.2.8 | struts embedded in the surface | stopped, then returning | plaque and clot never vanish `[F-123]` |
| 14 Restored | channel open, struts in the surface, the deposit and the clot pressed into the wall, still there | as 13 | flowing again | "pressed flat, still there" `[F-123]`; S4-07 "look" |
| 15 Build frame (S5-05) | healthy bare wall (the "red yarn" already in place); (R4, bio B4) each placement PLAYS the model's own states, never a free piece in the channel: cholesterol -> mark25 (streak inside the wall); white cells -> mark45 then today (core, then the cap over it); platelets -> crack then paleClot (attached at the crack); fibrin -> the first half of redClot (the mesh over the clot); red cells -> redClot. Each run <= 3 s, then still (`BUILD_PLAN`, `src/bio/build-kit-art.js`) | - | - | the piece (a flat cluster lying along the surface in the wall band under its spot, in front of the cut face) shrinks into the wall over the first 70 % of the run and is gone; its bin's tray is then empty. K.2.11 |
| 16 Bat's two paths to 65 (S5-03, run «65 нас хүртэл гүйлгэх») (R3) | unchanged path: a TYPICAL deposit for 65 (F-077), never the grandfather's tight narrowing; another path: a smaller, slower-growing deposit, the cap drawn as in the default path (no "thicker cap": no row, bio S-5); both labelled as an illustration ("the direction is real, the size is an illustration") | - | - | Bat never shown as a smoker (bio 1.2, finding S-3); the lesson-designer owns whether this runs on the model or as a figure |

All states are ONE mesh whose section radii are computed in the vertex shader from state uniforms (render 2, condition C1:
burden profile, remodelling, cap, crack, clot fill, block, stent open), with per-vertex attributes only (x, angle or row
parameter, band code, side); colours by band per fragment. A state change is a uniform change: nothing rebuilt, nothing
allocated per frame. Growth is slow and keeps its distance (RC-11). Calm view: the model's sim time stops with the glass.

#### K.2.6 «Бодит цус» (the true-blood view) (R3)

- The enlarged cells go (counts 0, a visibility swap, not a material swap) and the open half of the lumen holds a FLUID
  FACE: a flat face exactly in the cut plane following the channel outline (narrowing included), like a specimen set in
  a block; it never bulges over the cut edge, drips, pools or bubbles. Nothing leaves the model (not gore, bio A-3).
- Look (F-185 (d), F-010, bio A-3; SCRIPT S0-09.fbr.1 «битүү улаан»): uniform OPAQUE RED - the bright red of
  oxygen-rich arterial blood, NOT dark red and NOT maroon. Blood Scarlet `#A8201A` lit, the same value over the whole
  face (no shading towards Blood Haze: R2's darkening along the far wall is withdrawn, it read as "dark red"); matte to
  satin, no wet highlight. No grain of any kind that could read as particles: a true red cell is 0.31 mm here (0.17 px),
  so "its cells cannot be seen" must stay true, and the face says so by being uniform. Default: still. Allowed only if
  the sheet shows the face reads as dead paint: a slow, faint, LOW-frequency non-particulate drift of lightness (at most
  a few per cent, spatial period much larger than a cell) to show that it flows - never speckle.
- Wrong colour test: on the sheet the face must not be darker than Blood Scarlet anywhere and must read as red beside
  Thrombus Dark (the clot is the darker, lumpy one).
- Program (render 2): the `Bio_Tissue_mound` key (half-cylinder of about 4 k triangles, 1 draw), with `aBase` = position,
  `aBaseNormal` = normal, `aOrder` 0, `uGrow` 1; its triplanar packed-cell texture made invisible by its contrast
  uniform at 0 (preferred, R3: a sub-pixel texture period can alias into exactly the grain A-3 forbids; the texture-scale
  route only if the sheet shows no sparkle at grazing angles) - never a new define.
- Second cue against the red clot (both red): the clot is darker (Thrombus Dark), lumpy, threaded and still; the fluid
  face is flat, smooth and lighter.
- The button is «Бодит цус» (G-131), as S1-07; never «Бодит хэмжээ» (life size, false for a 40x model; G-126).

#### K.2.7 The ring section (slide 12, made true) (R2)

- Place (xr 1.1): `Model_Ring` stands on a slim upright Satin Steel arm of the model's stand, directly ABOVE the cut line
  it shows (default: the narrowest point, yaw 0), at D 1.55, facing E, elevation +8.5 to +18.5, at the SAME 40x scale. A
  thin Satin Steel cut-mark line is drawn round the model at that place, so the ring is tied to its position.
- Content: the full ring of the artery at that point - the eccentric deposit on the heart side, the channel (round or
  crescent), the wall bulged outward on the plaque side `[F-085]`, the groove fat as a crescent BELOW and beside it, open
  above (never a full ring of fat, R3, bio A-2), the cut muscle sliver under the fat, synchronised with every
  state of K.2.5 (the same uniforms; band codes in the same mesh, render 2). Healthy: outer 18 cm, lumen 12 cm (4.4
  degrees); today: outer up to about 20.5 cm, residual channel 2.4-3.6 cm (0.9-1.3 degrees, 13-20 px): the large
  narrowing reads from the seat.
- Age-15 outline (S2-11): a thin dashed outline of the age-15 ring drawn in the ring's own material (as the section map's
  dashed outlines, J.5), so the student compares today's ring with the young one. The healthy upstream END face of the
  model shows a healthy ring as a second comparison.
- Channel colour: the inner-surface colour in the cell view (no cells drawn in a section), the «Бодит цус» red in the
  true-blood view.
- Wrong if: ring and lengthwise face disagree about the state; the ring shows the deposit ON the lining; the wall does not
  bulge outward before the channel narrows `[F-085]`.

#### K.2.8 Scene 4 on the cutaway at 40x (D-024 (3)) (R2)

The cutaway in the room is the Scene 4 model: the as-built `Artery_Model` of `treatment.js` (100x, two baked states)
becomes one more instance of the generalised model material (C1), the wire and stent programs get the fog chunk (C4), and
`Scene4_ExhibitGlass` goes. Devices are drawn at the model's 40x, so the size ratios between artery and tools stay true.

| Part | True | At 40x | At 1.55 m | Reads from the seat as |
|---|---|---|---|---|
| Guide wire | 0.36 mm `[F-125]` | 14 mm | 0.53 degree, 8 px | a clear thin wire on the channel axis (the axis lies IN the cut plane, so the whole wire is seen) |
| Balloon (inflated) | about 3 mm | 12 cm | 4.4 degrees | an opaque frosted cylinder with tapered ends (Balloon Frost, rim), drawn WHOLE: its near half stands in front of the cut plane by up to 6 cm (1.49 m from E), the convention of medical animation |
| Stent strut | 60-81 um `[F-124]` | 2.4-3.2 mm | 0.09-0.12 degree, 1.4-1.8 px | a fine line at the edge of resolution: single struts are NOT legible as objects |
| Stent crown period round the tube (8 crowns on 3 mm) | about 1.2 mm | about 4.7 cm | about 1.7 degrees, 26 px | a clearly legible zig-zag crown pattern |
| Stent ring pitch along the tube | about 1.2 mm (as built: 15 rings in 18 mm) | about 4.8 cm | about 27 px | rings of crowns, one after another |
| Stent length (R3: accepted, bio C-2 / A-10) | about 13 mm (the 10 mm plaque plus about 1.5 mm landing at each end; a design value inside common stent lengths, never stated) | about 52 cm | about 19 degrees | the mesh tube spans most of the model |

Look rules:
- The stent is cut WITH the artery: only the far half of the tube (4 of its 8 crowns per ring) is drawn, pressed into the
  lumen surface, so it reads as embedded in the wall, not floating; its struts end at the cut plane. On the cut face the
  strut sections show as a dotted line of small Stent Alloy squares (1.4-1.8 px) at the channel edge, with the deposit and
  the pressed clot BEHIND them: this is what S4-07's "look" shows (pressed flat, still there, `[F-123]`).
- Legibility: at 40x and 1.55 m the struts are 0.09-0.12 degree wide, against 0.15 degree for the as-built Scene 4 at 100x
  and 3.1 m (J.5, 7-9 mm struts): about two thirds of the width that read "like medical animation" on the desktop. The
  PATTERN carries the read; "one strut is as thick as 8-10 red cells" is told by the S4-09 strut figure (F-124), never
  claimed from the seat.
- Against shimmer of sub-2-px lines: Stent Alloy `#C6C9CB` on Wall Milk keeps a modest lightness step (no bright edge),
  the satin tool program's analytic reflection is kept broad (no glints that twinkle as the head moves), and the struts
  are sunk partly into the surface so only a sliver of side face shows. If the desktop sheet or DC-UI-22 shows break-up,
  the fallback is struts at the drawing minimum 4 mm (0.15 degree; about 100 um true, the older-stent range of F-124)
  with X-33 on the strip - bio decides before it ships.
- Motion: as D.13 item 4 at the new scale (wire advances while held, balloon opens slowly, stent opens ring by ring,
  plaque and clot pressed outward). Model cells stop at the block and return after the stent; no cell passes through a
  tool (lanes are clipped by the balloon and the wire radius, sim).
- Cost (render 7, M-stent): tools as built about 9 k triangles per eye, 3 draws; the cutaway carries the rest.
- AS BUILT (R4, `src/bio/cutaway-tools.js`): `Device_Wire40` and `Device_Balloon40` (also the stent's delivery balloon) in
  `Model_Tools` under `Model_Root`, scaled 0.4 so the 100x tool program's lengths land at 40x (wire 14.4 mm, balloon 12 cm
  full, F-125 / F-123). ZERO new programs: a CLONE of a live TOOL_PLAIN material of treatment.js (`world4.tw.wire.material`;
  same sources and defines, the fade arrays stay shared), lit by the room's daylight (ROOM_SHARED by reference). The
  wire follows the model's lumen centre (blocked -> stented, blended by the model's own `stentOpen`), smoothed (a wire is
  stiff), entering through the upstream cut end with its soft coiled tip ending 6 cm before the far end; the first balloon
  over the 10 mm plaque, the stent balloon over the stent length with its cones inside the model. Wire 1,280 + balloon 2,400
  triangles, at most 2 draws. With `driveModel` the tools open the cutaway as the balloon and the stent open (`stentOpen`
  up to 0.85, kept at 70 % of it after a full inflation, then to 1 with the struts). The stent itself stays the
  cutaway's painted struts (no strut mesh at 40x).

#### K.2.9 Cost (render 4, 7; per eye)

Cutaway walls with every state band, the end faces, the ring and the optional ostium: about 20 k triangles, 1 draw,
about 0.6 MiB geometry. Cells (GPU route): at most the render 4 figure of about 10.6 k triangles (R3: with about 180-260
red cells instead of 600 it falls to roughly half, hyp.), 3 draws, 0 uploads; fill grows with the larger cells but stays
a small share of the view (the open channel, about 22 x 4.4 degrees, is about 1 % of the eye buffer, hyp.). «Бодит цус» face: 4 k, 1 draw,
instead of the cells. Fragments: at most 40 CPU-moved instances on `Bio_Cell_platelet_active` + `Bio_Cell_rbc_trapped`
(or `Bio_Tissue_mound` pieces), 2 draws. Textures: the existing tissue and cell textures (0 new MiB).

#### K.2.10 Wrong if (cutaway)

- [ ] The deposit sits ON the lining or in the channel instead of inside the inner layer; the channel narrows before the
  wall has bulged outward; the lining is missing over the deposit before the crack.
- [ ] Today's throat is not a large narrowing (70-80 % of the diameter, to scale), or a number for it appears on screen.
- [ ] Layer shares visibly differ from 0.39 : 0.35 : 0.26 for the aged wall `[F-033]`; muscle stripes run along the
  vessel; any stain colour appears.
- [ ] A cell-free band runs along the wall `[F-053, F-055]`; cells appear or vanish inside the model; more than one white
  cell is in view; model cells are shown without NOTE.note.30 / NOTE.note.35 (X-24); N is typed instead of computed, or
  stays at round 1's 20; the cells hide the lumen surface (coverage over about 50 %); the model blood pulses with the
  hearts.
- [ ] A back-eddy is drawn on the model before DC-UI-29 passes (D-020 (2)).
- [ ] Perivascular fat and deposit can be confused (same place, texture or colour); the groove fat wraps the artery as a
  sleeve instead of lying as a band below and beside it (R3).
- [ ] «Бодит цус» is dark red, maroon or brownish, or darker than Blood Scarlet anywhere; shows grains or speckle that
  read as particles, a wet highlight, or blood spilling, dripping, pooling, bubbling or bulging out of the cut; anything
  red comes out of the wall at the crack (G) (R3).
- [ ] A fragment leaves a FULL blockage, or enters, lodges in or blocks a visible branch on the model; the fragment does
  not leave through the far end; the healed crack follows the full blockage (R3).
- [ ] Plaque or clot vanishes after balloon or stent `[F-123]`; the stent floats in front of the cut face.

#### K.2.11 The build kit's bins and pieces (S5-05; R4, bio B4; as built)

Six specimen trays in the bins' places of src/core (two racks of three, the hearts' places, D 1.80): a graphite board
0.236 x 0.092 m facing E with a Satin Steel lip and a steel spine down to the next board, its contents mounted on it at
the MODEL's cell scale (N of the cutaway, so a red cell is 13.4 mm, as on the model): red cells (42 biconcave discs, a
short stack), platelets (110 pale lens-shaped fragments), white cells (6, one monocyte larger, ruffled), cholesterol
(30 pale-yellow fat droplets and 6 flat notched cholesterol plates, F-081), fibrin (22 thin branching pale strands,
drawn thicker than true: 'enlarged'), the wall (a slab with the cut face's layers). No word on a bin (the hover line
names it, S5-05.name.N). Programs: the room's std + map key (one 256 x 256 kit atlas, 0.33 MiB) and the scan plates'
static cell keys: 0 new. Draws: trays 1 + one per non-empty bin (at most 7); a piece 1 while it shows.

### K.3 The two hearts (U-4)

#### K.3.1 What they are (R2)

Two anatomical heart MODELS on stands, identical in anatomy and in fat: HEALTHY at the student's left (`Heart_Healthy`),
BAT'S GRANDFATHER'S at the right (`Heart_Patient`) (U-4, xr 1.1). Each is clearly a teaching model: held by a slim
dark satin-metal post (Mount Gunmetal, 5 mm) that rises behind the heart and enters it from below, where the seat
cannot see the joint, never at a cut vessel end (D-034 follow-up, bio E3-11; no bright steel rod), its great vessels ending in clean flat matte caps (Model Cap `#BFB8AC`) with the
wall as a ring, never in open lumens and never fading out.

LESSON HEART (D-034, owner, 2026-12-05): the E-003 baked heart (experiment E-003, `src/assets/models/heart-e003*`,
loaded by `createHeartModelsGLB` in src/bio/heart-glb.js; built by tools/blender/heart_bake.py) in the UPRIGHT anatomical
pose (tilt 42 degrees, then 22 degrees apex forward; the great vessels continue upward and back as in the body and end in
cut ends). It replaces the procedural hearts for both hearts (amends D-022, procedural first); the procedural heart of
heart-model.js stays only as a dev fallback. Follow-up re-bake (D-034): cut vessel ends instead of the dithered fade
(sandy on desktop, shimmer risk on the headset), the descending aorta ending level with the left atrium (no longer
across the back of the left ventricle), vein ends domed and the coronary sinus in its groove (the foil artefact at the
crux was the bake's rays starting inside a raised vein), wider rounder anterior cardiac veins, a rounder apex. The surface is realistic (wet epicardium over muscle, fat in the grooves, painted arteries); the
context is a museum stand. No cadaver look: no grey-brown fixed tissue, no cut flesh, no blood, no pericardial tatters,
no photographic scan texture.

Size: 3x life size (F-177: 12 x 8 x 6 cm -> 36 x 24 x 18 cm; xr 1.1: 0.25 x 0.38 m as seen, 8 x 12 degrees at D 1.80; strip
value «3×», X-27). At 1.80 m (1 px = 2.07 mm): the LAD (about 4.5 mm outer) is 13.5 mm = 6.5 px, a diagonal branch about
3.5 px, septal origins about 2 px. A whole-number magnification, as F-177 asks.

#### K.3.2 Anatomy list (U-4; F-027, F-177, R11 Q2; the science reviewer confirms each)

Seen from the front (anterior view, turned about 15-20 degrees to show the left border; the LAD side faces E, xr 1.1):

- Ventricles: the RIGHT ventricle forms most of the front; the LEFT ventricle forms the left border and the apex, which
  points down and to the student's right `[F-177]`; the anterior interventricular groove runs between them from the base,
  beside the pulmonary trunk, down to the apex.
- Atria: the right atrium on the student's left with its wrinkled, ear-shaped right auricle overlapping the root of the
  aorta; the left auricle peeking out at the upper left of the left ventricle, beside the pulmonary trunk.
- Great vessels: the pulmonary trunk leaving the right ventricle in front and to the left of the ascending aorta,
  dividing above (capped stubs); the aorta arching over the pulmonary bifurcation with its three branch stubs (capped);
  the superior vena cava on the student's left (capped). Inferior vena cava and pulmonary veins at the back, coarse, for
  an honest silhouette.
- Coronary arteries (RIGHT-DOMINANT, as the teacher's slide 3 and R11 Q2): RIGHT coronary from the right aortic sinus in
  the right atrioventricular groove (down the student's left side, under the auricle) with its acute marginal; LEFT MAIN
  short (about 1-2 cm true), between the pulmonary trunk and the left auricle, dividing into the CIRCUMFLEX (left
  atrioventricular groove, round the left border, with an obtuse marginal branch) and the LAD (down the anterior
  interventricular groove, wrapping slightly round the apex) with 2-3 DIAGONAL branches onto the left ventricle's front wall
  and SEPTAL branches drawn only as short origins that dive into the groove. Posterior descending and posterolateral
  branches (from the right coronary) at the back: modelled, not seen from the seat.
- Fat: Groove Fat in the atrioventricular grooves, along the interventricular groove (the LAD lies IN it, partly covered,
  `[F-177]`), along the acute margin, round the roots of the great vessels, and a thin layer over the right ventricle's free
  wall and the apex `[R11 Q2]`; the rest of the free walls shows muscle. The same on both hearts (no claim from fat).
- The grandfather's narrowing is NOT visible from outside: with outward remodelling the outer artery looks normal or a
  little wider `[F-085]`. Its place (just after the first diagonal, F-184) is shown by a cyan locator ring (D.0 item 7c)
  or a digit marker (UI-123) when the lesson points at it, never by a drawn waist on the artery.
- Cyan locator ring (R3; approved by bio A-9 as a drawn marker, not anatomy): a DASHED circle in UI Cyan, floating just
  off the heart's surface (about 5 mm on the 3x model) in a plane parallel to the local surface, CENTRED ON the LAD at
  the plaque's narrowest point - the same place as the cutaway's throat and the "what if" block. It circles the SPOT; it
  never encircles or touches the tube (a ring round the tube would read as a waist or a squeeze). Size about 4 cm across
  on the model (1.3 degrees at 1.80 m), 8-10 dashes, stroke at least 0.15 degree (about 5 mm, UI-80); unlit UI colour,
  no glow, no pulse, never changing size; it rides with the beat (preferred: drawn by `Bio_HeartModel` in rest-pose
  object coordinates with a 1-2 mm darker gap inside the stroke so it reads as lying over the surface, 0 draws; else a
  small UI ring placed each frame on the deformed anchor point computed with the same formula, no allocation - render
  decides). Shown only while a step points at it; no word beside it. Identical on both hearts' anchor when a step
  compares them, otherwise on the grandfather's heart only.

#### K.3.3 Materials (R3)

| Part | Colour (lit target) | Material | Class |
|---|---|---|---|
| Ventricle and atrial muscle | Myocardium `#8E3A2F` (atria a step darker, `#7E3329`) | WET epicardium: satin base with a broad, low sheen (F0 about 0.03) from the analytic two-colour reflection plus the key; NO fibre striation on the surface (the smooth visceral pericardium hides the fibres, R11 Q2; striations are R11 Q1's error 5); a soft, low-frequency surface undulation and shallow grooves where vessels lie, from the resident tissue slope texture used triplanar in object space (render 5: no new texture). R11 notes that the living epicardium shows small sharp highlights; art keeps the lobe broad on purpose, because sharp highlights on a beating surface 1.8 m away would twinkle and pull the eye. R3: ACCEPTED by bio A-5 (a wet, glossy surface is right for the visceral pericardium; broad low sheen or small soft highlights both acceptable). Must never read as raw meat: red-brown muscle, fat visible in the grooves, nothing liquid | REAL (fresh living muscle is red-brown; the value is an art choice) |
| Groove fat | Groove Fat `#E6CF96` | lobulated (band-coded relief), a slightly tighter sheen than the muscle under the same gloss | REAL `[F-177]` |
| Coronary arteries | natural pale red `#BC7666` (crown `#C88878`) on the baked E-003 hearts (D-034); Coronary Paint `#D24A3C` only as the `uArteryPaint` tint (and on the procedural dev fallback) | satin tubes, sunk about half a diameter where they lie in fat, the top free, tapering along their course; band code in the same mesh | REAL at rest (bio E-002 H10: "Arteries in their natural pale red, partly in fat"); TINT (X-28) only while Coronary Paint is on, and only with a visible label |
| Veins | dark red-plum `#57232F` / `#63293A`, round, partly under groove fat | - | true colour; never blue `[F-010]` |
| Great vessels (outer wall) | Great Vessel `#D6B8A4` | satin | REAL-WEAK (no row; pale and neutral) |
| Vessel caps | Model Cap `#BFB8AC` | matte, flat | MATERIAL |
| Scar (state d, "Months later") (R3) | Scar Pale `#CFC6B8` | fine fibrous streaks under the SAME wet sheen as the muscle (the scar lies under the same glossy outer layer, bio A-8; "matte, NO sheen" withdrawn); very slightly sunken (the wall there is two thirds to three quarters of its neighbour, K.3.7), never a hole, never a bulge; on the SURFACE only a pale patch near the apex (where the scar reaches the outer side, bio A-7), border irregular; the thin fat near the apex is kept off the patch so scar and fat never touch (place cue, K.6) | REAL `[F-192]` (grey-white; colour on a pointer page, physician to confirm) |
| Fragment spots (S3-12) (R3) | NO tissue colour: the supply-overlay code of K.3.6 | a few (2-4) small spots inside the territory, each a dashed outline round single hatching on the Muscle Dusk base; the muscle colour itself does not change (a visible change takes hours; small muscle deaths lie inside the wall) | DIAGRAM (X-30), read through ROOM.call.2; never NOTE.note.34 (R4, bio m-6) `[F-190 round 2; bio S-1]` |
| Mount (D-034 follow-up; bio E-003 E3-11) | post Mount Gunmetal `#3C434B` (cool dark grey, no red: metal, never tissue); foot Stand Graphite | the room's satin instance for the post (Atlas A swatch), matte Atlas B for the foot: a small round foot (5 cm radius, 1 cm) and a slim post 5 mm across rising BEHIND the heart along the seat's line of sight, entering it from below and ending inside its mass, away from every cut vessel end (`HEART_MOUNT`, `heartMountAnchors()` in src/bio/room.js, parametric on the heart anchor). Thinner than every great vessel and every artery on the front; the septal origins (3.4 mm) and the smallest vein ends are thinner still: a 3 mm post would be 1.4 px on the headset (aliasing), so 5 mm (2.3 px) stays until a device check | MATERIAL |

Bake notes for the Veins row (art, D-034 follow-up, inside F-010's hue 338-352 and B/R at most 0.65): veins exist only in
the baked maps; the small anterior cardiac veins run UNDER the groove fat where they cross it and on the muscle are
round, raised, with their own film, crown `#6B2C3C` blending into the muscle at the flanks (bio E-003 E3-4); every vein
end is domed; no vein crown stands more than 4.8 mm (model) above the surface, so the bake never samples a vein from
inside (the coronary sinus lies down in the posterior groove and enters the right atrium's wall; E3-5). Auricles: base
`#701923`, less film than the atria (E3-6).

Occlusion: a soft cavity term baked per vertex at build time (grooves, under the auricles, round the vessel roots) so the
heart does not look flat; one float, packed where the render engineer places it (no texture).

#### K.3.4 Lighting

The room's two lights (K.1.3) through `BIO_SHARED`; the analytic two-colour reflection (ceiling bounce above, floor bounce
below) colours the wet sheen. No rim light, no emissive term, nothing glows. The stand base shadow lives in Atlas A.

#### K.3.5 Motion (the shared cardiac cycle driver; F-040, F-188, F-194) (R3)

- ONE cycle driver for both hearts, the monitor and the heartbeat sound (U-4; render 5: one shared phase uniform object,
  vec2 ventricular and atrial phase, written once per frame from the audio beat clock): 70 per minute at rest `[F-040,
  F-188]`, "stairs" 100 per minute for both hearts and the monitor (design value inside F-188; D-025 (4): the only rate
  change of the lesson), ramped up over about 8 beats and back down over about 12 (FN-U-S2), back to 70; during the
  blockage 70 `[F-164]`. The hearts beat at REAL speed while the model blood is slowed (X-26): two clocks in the room on
  purpose.
- Deformation: analytic, in the vertex shader of `Bio_HeartModel` (render 5, R11 Q4 recipe A), no texture fetch, no upload.
  Territory weights in the VERTEX-COLOUR attribute (D-022, R11 Q4 item 1 / recommendation 3): R = LAD territory BEYOND the
  plaque, G = circumflex, B = right coronary, A = atria. (The render plan names the same data `aRegion`; one vec4, the
  render engineer picks the attribute.) Per-heart contractility `uContract` (vec4) multiplies the weights.
- Amplitudes (R3) from FACTS F-194 (Kocabay 2014, Ochs 2017; ruled by bio A-6). "hyp." is kept ONLY where F-194 itself
  marks a value as derived (the outer radial motion, the return time); the rest is sourced. The model values below are
  design choices inside the ruled ranges, at the 3x model:

| Motion | F-194 ruling | On the 3x model (design) | Check against UI-19 (1.5 degrees, 12 deg/s at 1.80 m) |
|---|---|---|---|
| Base descent towards a nearly still apex | about 10-12 % of the heart's length (13-17 mm of a 12 cm heart); may be understated to about 6 %, never overstated | 10 % of the model length: 36 mm, mostly near the base, falling to about 0 at the apex | 1.15 degrees excursion (12 % would be 1.37, also inside); squeeze peak about 6 deg/s (cosine ease over 320 ms); return see timing |
| Twist about the LV long axis | up to about 10-13 degrees at the apex against a little opposite turn at the base (real net about 20; may be understated) | apex +10, base -3 degrees (net 13, understated on purpose), linear along the long axis | at mid-ventricle about 3.5 degrees = about 5-6 mm on the model: a gentle wring |
| Outer radial inward motion | SMALL, about 3-5 % of the radius (hyp. in F-194: the 40 % thickening is mostly inward); a whole-heart balloon swell is WRONG | 3 % of the outer radius of the ventricles (about 3 mm), inward only | well under the limits |
| Atria | small | 5 % isotropic squeeze with the atrial phase (design) | small |
| Effort (stairs) | does not change the amplitudes | identical amplitudes at 100 per minute | - |

- Timing (R3; F-162, F-194 (4)): at 70 per minute (857 ms) the atria squeeze about 100 ms before the first sound; the
  ventricles squeeze from the first sound to the second (about 320 ms) and relax after the second, returning over 150-200
  ms (hyp. in F-194) - the model uses 200 ms, then rests until the next beat. The squeeze length IS the sound's
  first-to-second gap (one clock: about 320 ms at 70, 272 ms at 100, FN-U-S2), so heart, monitor and sound never drift.
  At 100 per minute the squeeze keeps most of its length and the rest shortens; the return stays 200 ms. Comfort check
  (computed): a 36 mm return over 200 ms with a cosine ease peaks at about 9 deg/s (at 12 %, 43 mm: about 11), inside
  12; the same 36 mm over 150 ms would reach 12 - so the return is never shorter than 200 ms.

  Normals rotate with the twist; the radial and axial terms are small enough to leave as they are, unless the sheet shows
  swimming highlights (then R11 Q4 item 5). Bounding sphere set by hand with the maximum displacement. Arteries, fat and
  caps ride on the muscle (same weights).
- Territory `[F-184]`: the R channel = AHA segments 7, 8, 13, 14 and 17 (mid anterior and anteroseptal, apical anterior and
  septal, the apex) for the block just after the first diagonal (S4-01) - never the base (segments 1, 2), the back wall or
  the right ventricle. Painted at build time with a soft border (about 1.5 cm on the model) and RISING from 0 at the
  border to 1 in the core, so a threshold on R can carve the smaller scar of state (d) (F-115: smaller when help came
  early) without a second mask. Student text only "the part of the heart muscle this artery feeds" (F-184).
- Scar extent (R3, bio A-7): the scar threshold keeps the scar INSIDE segments 7, 8, 13, 14 and 17 and smaller than the
  territory at risk - never segments 1 or 2, the back wall or the right ventricle. Through the wall it is an inner band
  that reaches the outer side only near the apex: so on the outer SURFACE it shows only as a pale patch near the apex
  (border irregular), and in the mid-ventricle cut (K.3.7) as an inner band that does not reach the outside. A second
  threshold term (R combined with the distance from the apex along the long axis, both at build time) gives the surface
  patch; no second mask texture.
- States (U-4; bio corrections items 2, 7, 12; F-187, F-189, F-192; bio round 2 S-1, S-2, A-6 to A-8):
  (a) rest: both hearts identical (`uContract` 1,1,1,1); every return to the room; Scene 5 "today" (no scar).
  (b) stairs: both rates rise together (about 8 beats up, 12 down); the supply overlay (K.3.6) shows the grandfather's
      territory short of blood; wall motion and amplitudes are NOT changed (RULED, bio item 12, F-194 (5)).
  (c) after the blockage, in the model: the territory weight eases to about 0.1 (F-194 (6): 0-0.2, never negative) over
      a few beats (never a jolt); it is moved passively by the beating rest; it NEVER bulges outward; NO colour change of
      the surface (a visible colour change takes hours and would read as rot; the overlay carries the state).
  (c') right after the reopening (S4-06 page 1, R3, bio S-2): wall motion stays as in (c) - the territory still barely
      contracts; ONLY the supply overlay changes to show the blood flowing back. No immediate recovery is drawn.
  (d) after the stent, "Months later" (X-31; only inside the Scenes 3-4 "what if"; S4-06 page 2): the saved muscle
      contracts again (weight back to 1); the scar part (R above the scar threshold) has weight 0 (inside F-194 (6)), the
      Scar Pale material with the heart's sheen kept, a slight inward offset where it shows on the surface (the wall two
      thirds to three quarters of its neighbour; never a hole, never a bulge); it moves only passively with the beat.
  S3-12 (R3, F-190 round 2, bio S-1): 2-4 fragment SPOTS appear on the patient heart in the supply-overlay code (K.3.6:
  a dashed outline round single hatching, positions seeded inside R > 0.5), still, read through the overlay's own drawn
  legend (ROOM.call.2) as a DIAGRAM mark (X-30). (R4, bio visual review m-6, SCENES U.4) The spots NEVER carry
  NOTE.note.34: that note belongs only to a drawn picture of the very small vessels (the lens or an inset, X-32), which
  is not built (K.4.6). The muscle colour does NOT change (small muscle deaths lie inside the wall; a visible change
  takes hours).
- Calm view: both hearts stop at the end of relaxation (RC-12); the calm glass covers them, so the frozen pose is never seen.

#### K.3.6 Supply overlay (colour-blind safe) (R3)

The overlay is a DIAGRAM on the surface (X-30) and reuses the patterns and legend of D.12: enough blood = no overlay;
too little blood, can still recover (on effort, or blocked) = SINGLE HATCHING; dead muscle = CROSS-HATCHING; scar (later) =
STIPPLE. Each state is carried by PATTERN and LIGHTNESS, never by hue alone:

- Hatch lines pale (Overlay Hatch `#EDE6DA`), at least 0.3 degree wide and 0.9 degree apart at 1.80 m (about 1 cm and
  3 cm, hyp.), drawn in the heart shader from the R weight and a state uniform, in REST-POSE object coordinates so the
  pattern rides with the surface and never swims (render 5: `dot( region, uSupply )` with `uOverlay`, 0 textures); the
  base under the hatch darkened towards Muscle Dusk `#6E5560`.
- A dashed outline (0.15 degree or more, UI-80) bounds the region in every overlay state.
- Computed (C.4 method; K.6): Overlay Hatch on Muscle Dusk 60 / 59 / 58, dL 58 (reads for every viewer); Myocardium
  against Muscle Dusk 35 / 23 / 29 but dL only 3: the hatch and the outline are mandatory.
- Nothing green, nothing blue, no red-vs-green meaning (UI-80, UI-82). The overlay is a steady tint; its level changes by
  ramps of at least 0.25 s and never pulses with the beat (UI-19 (c), UI-84).
- Fragment spots (S3-12; R3, F-190 round 2, bio S-1): the territory of the fragments is shown ONLY in this code - 2-4
  small spots, each a dashed outline round single hatching on the Muscle Dusk base, seeded inside R > 0.5. The muscle
  colour under and around them does not change (a visible change of the muscle takes hours). To carry the legible hatch
  (lines 0.3 degree wide, 0.9 degree apart) each spot must hold at least one hatch line inside its outline: about 4-5 cm
  across on the 3x model (1.3-1.6 degrees at 1.80 m), far larger than a real microinfarct; they are a diagram mark (X-30)
  read through the legend ROOM.call.2, never labelled with NOTE.note.34 (R4, bio m-6; SCENES U.4 supersedes the earlier
  "X-32 / NOTE.note.34" here). Drawn by the same `dot( region, uSupply )` path with a spot mask computed from 4 seeded centres in a
  uniform array (no texture, no loop over lights; a fixed 4-iteration loop at most).

#### K.3.7 The cut heart (S4-10 EXTRA; replaced in place, xr 4.2) (R3)

- A press on the cross-cut target replaces the SELECTED heart in place by its cut form: the heart cut across at
  mid-ventricle (short axis), the base part kept, the cut form tilted on its stand so the cut face looks at E (normal within
  30 degrees of the line to E, xr 4.2). Change by a 0.3 s cross-fade; because blending would change the program key, the
  art asks for a DITHERED dissolve in `Bio_HeartModel` (a uniform threshold against a stable object-space noise, discard;
  both forms opaque) - render decides.
- Face: a thick red-brown left-ventricular ring, the thinner right ventricle as a crescent, the septum between; Groove Fat
  at the grooves with the LAD and the right coronary in section; chambers as dark matte voids (Chamber Void `#232630`, not
  red: no blood). The living muscle ring thickens visibly with the beat (wall thickening about 40 %, F-194, mostly
  inward; the outer outline changes only about 3 %); the scar does not.
- The grandfather's cut heart in state (d) (R3, bio A-7 / A-8): at this mid-ventricle cut (segments 7 and 8) the scar is
  an INNER band of the front wall and the front of the septum (Scar Pale, fibrous streaks; the cut face stays the matte
  specimen face of every cut, while the heart's outer surface above it keeps its sheen), spreading from the inner side
  outward (F-114) but not reaching the outer side here (it reaches the outer side only near the apex); irregular border,
  not a clean wedge. The wall there is about TWO THIRDS TO THREE QUARTERS as thick as the living wall beside it (the
  story's scar is after early treatment; SCRIPT «арай нимгэн»; round 2's "about half" withdrawn); no hole, no bulge.
  "Months later" on the strip. Never segments 1, 2, the back wall or the right ventricle.
- Geometry: a slice mesh of about 2 k triangles on the same program (cut-face band code), no clipping plane (render 5).
- The base ends cleanly (bio E-003 E3-12): the cut form is a ventricular slab between the mid-ventricle cut and ONE
  smooth second plane under the atrioventricular groove and under the lowest atrial tissue (`HEART.cutTopS` 0.8 of the
  ventricle length; the E-003 left auricle's tip reaches 0.81), the same uniform-gated discard; atria, auricles, groove
  fat and every great vessel go; the coronary tubes stop 4 mm true under that plane, so the slab's back edge is muscle and
  fat only. Never a frayed, notched or half-discarded atrial or auricle edge behind the cut face ("the heart tore", F-192).

#### K.3.8 Cost (render 5; per eye)

Both hearts draw ONE shared geometry (at most 20 k triangles; target 16-18 k: muscle about 8, coronary tree about 5, fat
1.5, great vessels 1.5, spare), resident once (about 0.9 MiB), with two material instances of `Bio_HeartModel` (same key,
own uniforms): 2 draws. Cut slice 2 k, 1 draw while shown. Textures: none new (resident tissue slope texture, triplanar).
Vertex work: about 25 operations per vertex, negligible against the S1 flow.

#### K.3.9 Procedural heart or an openly licensed model: route and criteria (D-022) (R2)

DECIDED (D-034, 2026-12-05): the route below led through the procedural pass to the baked Blender hearts (experiments
E-001 .. E-003, D-028 .. D-032); the owner put the E-003 upright heart into the lesson (K.3.1). The text below is the
original route, kept for its criteria.

ROUTE: build the hearts PROCEDURALLY in `src/bio` first (ventricles as blended, deformed ellipsoids with the
interventricular groove carved along a spline; atria and auricles as smaller lobed forms; great vessels as swept tubes;
the coronary tree as swept tubes along authored splines in the grooves; fat as a displaced shell in the grooves). Coronary
paths traced from textbook anatomy (OpenStax, R11 R-09) or from BodyParts3D only under its CURRENT CC BY 4.0 release
(licence page not yet read by anyone: verify before tracing; R11 Q3 H-10); never traced along a share-alike model. Reasons:
exact control of the coronary paths, the territory weights and the deformation; triangles and the program are ours; no
licence obligations; the codebase already builds a parametric heart (`world0.js`, F-177 proportions); the procedural code
also costs fewer headset bytes than a GLB (render 5; E.1 is already over, P-1). Risk: procedural hearts tend to look like
smooth blobs; the bar is "a biologist recognises it without a label".

FALLBACK (only if the procedural pass fails criterion 1 or 3 on the sheet): R11 candidate C = H-3, Sketchfab "Realistic
Human Heart" by neshallads, CC BY 4.0, 22,562 triangles, AFTER a biomedical anatomy review of the file (R11: anatomy
unreviewed). Only its muscle surface is borrowed: decimated to about 12 k so that OUR coronary tubes, fat shell, region
weights, deformation and materials fit the 20 k cap; its four PBR textures are not shipped (no new texture budget).
Credit as CC BY 4.0 section 3(a) requires (creator, title, link, licence, "modified"); ASSETS row and credits page. NEVER
share-alike (CC BY-SA: Dundee H-1, Z-Anatomy H-9, BodyParts3D releases 3.0 and older), never NC or ND: those are
look-only references (D-022).

Decision criteria (for the procedural heart AND the fallback; the first that passes all is used):

| # | Criterion | Pass line |
|---|---|---|
| 1 | Anatomy | every item of K.3.2 present and in place; on the side-by-side sheet the science reviewer names RV, LV, both auricles, pulmonary trunk, aorta, LAD, circumflex and RCA without labels |
| 2 | Licence | CC0, public domain or CC BY 4.0 only (credit in ASSETS and the credits page); licence read on the official page, not a mirror; NO share-alike, NC, ND or "personal use" (D-022) |
| 3 | Look | no cadaver or scan texture, no fixed-tissue grey-brown, no surface striations; topology clean enough for our materials, fat shell and vessel tubes |
| 4 | Budget | at most 20 k triangles per heart including our tubes (render 5), one shared geometry, one draw per heart; no new texture; a GLB needs its own E.1 row (none exists: "models downloaded: 0") |
| 5 | Control | region weights, groove splines and the vessel tree fitted by code (a candidate keeps OUR vessels, fat, deformation and materials; only its muscle surface is borrowed) |
| 6 | Size truth | proportions within 10 % of 12 : 8 : 6 `[F-177]`, or scalable to it without visible distortion |

Process: one procedural pass; a side-by-side sheet at the seat's view size (about 150-180 px tall) plus one close-up, a
back and a left view, next to the open references of K.7 (R-03, R-05, R-09); the science reviewer's verdict against the
8 items of bio round 2 part 3.5 (the same list for the procedural heart and for candidate C) (R3). If it fails criterion 1 or 3, R11's
E-R11-01 compares the procedural body with H-3 at stand distance and the better one that passes 2-6 is used.

#### K.3.10 Wrong if (hearts)

- [ ] A heart looks like flesh on a table, a cadaver specimen, a cartoon or a valentine; blood, an open vessel lumen or
  torn tissue is visible; anything twitches or jolts (G); muscle striations show on the surface.
- [ ] Veins or any part are blue; the arteries are not findable; the LAD does not run in the anterior groove to the apex.
- [ ] The two hearts differ in anatomy or fat (only the states differ); the grandfather's narrowing shows as a waist; the
  cyan locator ring encircles or squeezes the artery, is solid instead of dashed, glows, pulses, carries a word, or
  stays when no step points at it (R3).
- [ ] The territory reaches the base, the back wall or the right ventricle; the overlay differs by colour alone or pulses
  with the beat; the blocked region bulges outward or changes colour; the S3-12 fragment spots change the muscle colour
  instead of using the overlay code (R3).
- [ ] The scar appears outside the "what if", without "Months later", or contracts; Scene 5 shows a scarred heart; the
  scar lies outside segments 7, 8, 13, 14, 17, is matte where the muscle is glossy, bulges, has a hole, or is thinner
  than about two thirds of the neighbouring wall; on the surface it shows away from the apex (R3).
- [ ] The saved muscle contracts again right after the reopening (before "Months later") (R3).
- [ ] The hearts beat out of step with the monitor and the heartbeat sound, or keep beating in the calm view; wall motion
  exceeds 1.5 degrees or 12 deg/s (UI-19); the whole heart swells and shrinks like a balloon; amplitudes exceed F-194 or
  change on the stairs (R3).

### K.4 The magnifier lens (U-3; D-021 (2), D-022) (R3)

#### K.4.1 What it is

A round lens that opens IN PLACE over the station of the cutaway the student pressed (five stations along the open channel,
xr 4.1: healthy upstream, shoulder, throat, just after, downstream; the clot in the blocked states), showing the cell-scale
view at that spot. By RC-10 a zoom is shown only on a screen, so the lens is a UI-04 screen (UI-124), not a portal the
student enters, and it never grows towards the student.

NO render target and NO stencil (D-021 (2), D-022; PERF_BUDGET part C rows 18 and 9): the content is real 3D geometry drawn
in the two normal eye passes, behind the lens plane, inside an opaque housing that hides everything outside the opening
(no mask needed). The quest-render-engineer picks one of two forms in Wave B; the art accepts both and describes both.

#### K.4.2 Common look (both forms)

- Rim: a round frame like a jeweller's loupe or a microscope eyepiece: a Satin Steel ring with a thin Stand Graphite outer
  bezel and a slight bevel catching the room key; plain std key (render 2), about 1.2 k triangles. Size (xr 4.1, UI-124):
  12 degrees outer at D 1.40 m (0.29 m), opaque still rim 0.5 degree (1.2 cm), picture opening 11 degrees (0.27 m); centre
  elevation +3.5; centre yaw = the station's, clamped to +/-5, with a small drawn tick on the rim pointing at a clamped
  station; 0.15 m in front of the cut face.
- Nothing in FRONT of the rim plane: no glass surface (no transparent layer), no content protruding (UI-124 "nothing
  appears in front of the lens"); the opening is simply open.
- Opening and closing: UI-124's 0.2 s fade IN PLACE. A blended fade or an alpha hash would change the program keys of
  the rim and the content, so the mechanism is the render engineer's (art's preference: a dithered dissolve of rim and
  housing as in K.3.7, the content shown by visibility in the frame the dissolve completes; else a plain cut in place
  under the hover ring). Never by scaling up, an iris, or a flight (UI-14). When aimed, the rim gets the UI Cyan outline
  (D.0 item 7c), never a glow.
- Interior light: the content is lit by the room's lights through `BIO_SHARED` (render 4): a specimen seen in the room's
  daylight, not the inside's lamp. That is consistent with the declared light (the lens is an instrument in the room) and
  costs nothing.
- Interior "haze" (render 4 asks the art): the inside's fog cannot work 0.5 m from the eye in the room's fog, so depth is
  sold by three static means: (1) the housing's inner walls and back in Blood Haze `#831914` darkening to `#5A110E` at the
  back (the existing `Bio_ShellBackdrop` behind); (2) cells in deeper lanes tinted towards Blood Haze by up to 50 % through
  the per-instance colour written once at lane build time (no per-frame work; if the cell keys cannot carry a per-instance
  tint, the deepest lane is simply left out); (3) the back patch (wall, plaque lining or clot) at the bottom of the housing,
  slightly darker than in the scenes. The result reads as "looking into blood", with the near cells crisp.
- Content per station: AS BUILT (R4) see K.4.6 (one painted back patch per station and state on the housing's program;
  the cap station from age 45 a SECTION). Was (render 2 plan): healthy spot `Bio_Wall` patch; plaque spots
  `Bio_Tissue_section_wallWindow`; clot spots `Bio_Tissue_fibrin_scan` + `Bio_Cell_platelet_active`. The "just after" station shows the slow back-eddy (a few cells turning back near the wall,
  "turns back", never a whirlpool; F-186) - the ONLY place it is shown until DC-UI-29 (D-020 (2)). Miniature flow at most
  18 k triangles per eye (render 4), lanes windowed to the housing, no instance outside it.
- Magnification of the content (computed, X-27; K.4.4): one value for every station, so the strip does not change between
  stations.
- Foot: one drawn scale bar with its value (at most 8 characters, STRIP) on the rim's lower edge (UI-124); the lens's OWN
  computed magnification «{LMAG}×» (about 3,000x), its OWN slow-motion factor and its OWN thinning «1/{N}» computed for
  the lens (never F-148's Scene 1 value) on the strip while open (UI-121, F-185 (g), [Simp-41], D-025 (2)) (R3); the rim
  callout "Magnified view of this spot" (wording by SCRIPT). The lens is "this spot at the size of cells" (S0-09.fbr.2),
  never "the view of Scenes 1-3". While the lens shows the back-eddy, the strip note is NOTE.note.3 (model tubes, bio
  1.2).
- Calm view freezes the content under the glass; "continue" finds the lens open (UI-124). The lens is hidden (count 0)
  before the first frame of any world fade and in M-stent and R5-build (render 4).

#### K.4.3 The two forms

| | Form A: barrel (render plan, D-021) | Form B: lens chamber (R11 Q5) |
|---|---|---|
| Shape | a short closed TUBE behind the rim, axis along the line of sight, like the barrel of a loupe or an eyepiece; depth about 0.10-0.12 m (it must end before the cut face 0.15 m behind the rim) | a shallow CUP behind the rim, wide and flat like a sample dish or a counting chamber; depth about 0.04-0.06 m |
| What the student sees | a short tunnel of blood: cells at several depths with clear parallax, the back patch at the far end; the darkening towards the tube walls reads as optics (natural vignette inside the object, not a post effect) | a thin slab of blood over the back patch: nearly flat, cells in one or two layers, little parallax - closest to UI-124's "flat" picture |
| Outer side seen from the seat | the tube's outer wall shows as a thin graphite sliver (yaw within +/-5 of the line of sight); reads as an instrument | almost no side wall seen; reads as a round window |
| Comfort | more depth motion inside 12 degrees; still a UI-04 screen; DC-UI-25 / E-R11-03 decide | the calmest |
| Art preference | either; A is richer, B is safer for the "flat picture" rule and for the cap view (a thin section reads better flat) |

#### K.4.4 The lens magnification (computed; RULED by bio C-3, D-025 (2)) (R3)

The content is a 3D miniature at about 1.45 m, so its magnification is its drawn size over the true size, NOT the 20,000x
of Scenes 1-3 (a red cell at 20,000x would be 15.6 cm, 6 degrees: half the lens). RULED: about 3,000x for every station
(the exact value is computed by the build from the drawn size, two significant figures): a red cell 23 mm = 0.9 degree (14 px, its disc and dimple shading readable; 4 times the model's drawn cell, xr asks
at least 2 times), a platelet about 11 x 3 mm (5 px, told apart from red cells), a white cell 30-36 mm, a thin cap (55 um)
16.5 cm - so the cap AND a row of red cells fit the 0.27 m opening at the cap station. xr's 1.5-2.5 degrees per red cell
would need 5,000-8,000x, at which the cap (27-44 cm) fills or overflows the opening. The value is computed by the build
from the drawn size and shown on the strip and the scale bar. F-185 (g) withdrew the row's "20,000x view"; the cap
station must show the cap AND a row of red cells in the opening (S2-06.cap.2 "about 8 red cells thick" visible as such),
which 3,000x does.

- Slow motion (R3, F-185 (g)): the lens has its OWN time factor, computed so the drawn speeds stay inside RC-05 at the
  lens's size and distance; the strip label reads the same constant. It differs from the model's K_M and from Scenes 1-3.
- Thinning (R3): at true density blood would be opaque within about 6 um x 3,000 = 18 mm of the lens picture (F-011), so
  the lens draws a small share of the cells; its «1/{N}» is computed for the lens from its own drawn count and volume.
- Close (R3, bio S-11, lesson-designer's to wire): the lens closes at S0-09's completion, so the dial's first press
  counts up from the model's 40x and never steps DOWN from the lens's 3,000x to 1000x.

#### K.4.5 Wrong if (lens)

- [ ] It opens by growing, flying or sweeping towards the student, or fills the view (RC-10); it opens nearer than the UI
  shell; anything is drawn in front of the rim plane.
- [ ] It uses a render target, a stencil, a clipping plane or a material swap (D-021, render 8).
- [ ] Its picture has no scale bar, or shows cells without the strip's thinning value; the strip shows 20,000x (or any
  typed value) instead of the computed lens magnification; the lens shows Scene 1's thinning or slow-motion value instead
  of its own (R3).
- [ ] A back-eddy appears on the model instead of only in the lens before DC-UI-29.
- [ ] It glows, flares, or shows a state that disagrees with the model at that station.
- [ ] (R4) At the cap station the cap is seen en face, or cells stand in front of the cap or the core, or a cell-free gap
  lies between the red row and the lining; the section is tinted more than 10 % towards Blood Haze; the scale bar is not
  10 um at the shown magnification.

#### K.4.6 The lens content as built (R4; bio visual review B3, QA M-7, F-185 round 5 (h), (i))

One `Lens_BackPatch` (1 draw) on the housing's program (MeshBasicMaterial + map, BackSide: the `Bio_ShellBackdrop` key; its
triangles wound away from E), with ONE atlas painted at load (`src/bio/lens-patches.js`, 1024 x 512, 8 tiles of 256 px,
2.67 MiB). Each tile is 0.27 m of picture at the lens's 3,000x (1 px = 0.35 um true). `lensPatchFor(station, params)`
picks the tile from the station and the model state; the lesson calls `barrel.setContent(station, cutaway.params)` on
every open and state change.

| Station / state | Picture | How it is drawn (true sizes at 3,000x) |
|---|---|---|
| upstream, downstream (every age) | `paving`: healthy lining EN FACE, cells aligned with the flow | endothelial cells 12 x 40 um (34 x 114 px), brick-offset rows, raised oval nuclei 12 x 5 um, junctions in Wall Shade; mixed 40 % to Blood Haze (seen through the barrel's blood, K.4.2 item 2) |
| throat (45+) | `throat`: the lining over the deposit, high shear | cells longer and narrower (10 x 44 um), all aligned; a faint Lipid Yellow seen through the lining `[F-094]` |
| after (55+, not stented) | `after`: disturbed flow just after the narrowing | round, unaligned cobblestone cells (15 x 19 um), faint yellow; the "turns back" cells are the sim's (D-020 (2)) |
| throat 30-44, after 30-54 (or stented) | `streak`: the early deposit under the lining | paving a little less ordered with yellow gatherings under it `[F-077, F-094]` |
| clot (pale, red or blocked states) | `clot`: the clot's surface 0.8 mm downstream of the crack | packed platelet domes (3.6 um = 11 px) in Thrombus Pale, caught red cells (7.8 um = 22 px, dark red, some pressed into polygons, the thin centre lighter), a fine pale fibrin network over all; 30 % to Blood Haze |
| cap, age 60+ (today, healed) | `sectionThin`: the cap IN SECTION (bio B3) | lumen side UP, as on the cut face: the lining a fine bright line at the face's cut edge with flat nuclei in it; the cap 58 um = 0.174 m = 64 % of the opening (inside bio's 55-62 um / 165-185 mm), wavy collagen lamellae PARALLEL to the surface, a few spindle smooth-muscle nuclei (12-20 x 2 um), two bubbly foam cells at its base; below it the Core Paste edge with glassy cholesterol needles. At most 5 % depth tint (bio: <= 10 %) |
| cap, age below 60 | `sectionThick`: the cap (45-55) or the thickened inner layer (15-35) thicker than the window | the same section with no core in view (the cap at 45-55 is 72-87 um at this shoulder). The cap station is ALWAYS a section (the sim's `LENS_CONTENT.cap`), so its cells always keep the section zone |

The section face stands near the FRONT of the barrel (`LENS_SECTION.faceZ` -0.01 m, 1.41 m from E): it is cut flat at
the lining (`capTop` +0.07 m in the lens frame), so the lumen part of the window shows only the housing and the cells.
ONE number set for the picture and the cells: `LENS_SECTION` (cap 58 um computed from the model's own shoulder cap,
`CAP_SHOULDER` in model-material.js: 4 mm of model x 0.58 = 2.32 mm = 58 um, which the model now draws over 3.5 cm each
side of the crack, so the cap station's x lies in it), and `lensCellZone(kind)` for src/sim:

| Mode | Where the sim's lens cells may be (their WHOLE extent, lens frame) |
|---|---|
| face | the disc of radius `LENS.content.radius` between the wall `zMin` = -0.108 and `zMax` = -0.006 |
| section | `y >= capTop` (+0.07) only: no cell in front of the cap or the core; `z` -0.04 .. -0.012 (the section slab; depth redden <= 10 %); the FIRST red row lies ON the lining (centre `redRowY(halfExtentY)`, no gap, no cell-free band `[F-053, F-055]`), more cells above it; a platelet or two allowed |

Scale bar (F-185 round 5 (h)): exactly 10 um at the lens's magnification = 30 mm (1.23 degrees at 1.40 m), Satin Steel
bar 4 mm with end ticks 11 mm (every stroke >= UI-80's 0.15 degree), merged into `Lens_Rim` (0 extra draws; anchor
`Lens_ScaleBar` at its centre, `userData.lengthM`), on a graphite foot plate under the rim (merged into `Lens_Barrel`). Its value is the strip's (SCRIPT STRIP.fld.scale.9 with
the lesson's «10 мкм»); no word on the lens. The magnification is ONE value with the sim: drawn red cell 23.4 mm ->
3,000x (`LENS.magnification`; was 2,900 from 23 mm).

Lens totals (open): 4 draws (+1 tick; was 3 + the empty anchors), about 3.4 k triangles (patch 2,304), programs 0 new
(plain std; Bio_ShellBackdrop key).

### K.5 Program plan (D-021: `programs_total` 40; render plan: 39 of 40) (R2)

The art follows the render plan. Every new exhibit reuses an existing program key and differs only in uniforms,
geometry and attributes; `Bio_HeartModel` is the only new program.

| New thing | Program (key) | Condition | New programs |
|---|---|---|---|
| Room shell (walls, floor, ceiling, table, stands, ring arm, shelf, dock, poster frame and print) | the stock std + map key of today's mark-3 smear, two or three instances (K.1.6) | C2: the smear becomes opaque (or is cut by U-7) | 0 |
| Window pane, plain room parts, Scene 5 kit pieces | plain std key, emissive as a uniform | - | 0 |
| Cutaway, ring, end faces, ostium; Scene 4's model | `Bio_TreatmentModel` GENERALISED: radii from state uniforms, fog chunks added | C1 | 0 |
| Enlarged model cells | `Bio_Cell_rbc_low`, `Bio_Cell_platelet_detailed`, `Bio_Cell_leuko_detailed` with their flow keys; N through `flowSizeFactor`; the narrowing as a uniform-gated branch | C3 | 0 |
| «Бодит цус» face | `Bio_Tissue_mound` key | - | 0 |
| Fragments | `Bio_Cell_platelet_active` + `Bio_Cell_rbc_trapped` (or mound pieces) | - | 0 |
| Wire, balloon, stent on the cutaway | `Bio_Tool_Wire`, `Bio_Tool_Stent` with fog chunks; `Scene4_ExhibitGlass` retired (-1) | C4 | 0 (-1) |
| Two hearts, the cut slice, overlay with the S3-12 fragment spots, the locator ring (preferred form, K.3.2) | NEW `Bio_HeartModel` (one source, two instances, one geometry) | - | +1 |
| Lens rim and housing | plain std (rim), `Bio_ShellBackdrop` (housing interior); content on the wall, tissue, clot and cell keys | no render target, no stencil | 0 |
| Labels, gauges, digit markers | UI plate key; gauge needles on `Cockpit_LampMaterial` | - | 0 |

Count: 39 today - 1 (glass, C4) + 1 (`Bio_HeartModel`) = 39 of 40. Each failed condition adds: C1 +1, C2 +1, C3 +3.

Round 1's variant ("extend `Artery_Model`, 0 new": room, cutaway and hearts on one hand-written model program) is
withdrawn as the plan and kept only as a RESERVE LEVER, for the render engineer to settle in Wave B. Why the render plan is
better: the room is the only full-view surface and on the stock std + map key it pays only the stock lighting, while one
shared model program would make every room fragment carry the hearts' deformation, overlay and wet-reflection branches and
the cutaway's band logic; the hearts need per-vertex territory weights and the cut-form dissolve, which the cutaway does not;
and C1-C4 already leave one program spare. The lever's value: if a condition fails and one program must be recovered,
folding the heart deformation into the generalised `Bio_TreatmentModel` as a uniform-gated branch (weights 0 on the cutaway)
recovers one; art accepts that if the hearts' look survives on the sheet.

Room scene cost (render 7, P100, per eye / per frame): R-room 141.6 k / 283 k, 43 / 86 draws (+1 per eye if the satin room
instance stays, K.1.6); worst M-clot-lens 166.7 k / 333 k, 51 / 102 draws (a flagged exception over the target of 100,
under the hard 140). Art textures: Atlas A 5.33 + Atlas B 2.67 = 8.0 MiB; hearts, cutaway, cells and lens add 0 MiB. The
heart label atlas and gauges are UI (render 5).

### K.6 New palette rows and colour-blind check

| Name | sRGB hex | Used for | Class |
|---|---|---|---|
| Myocardium | `#8E3A2F` (atria `#7E3329`) | heart muscle; muscle sliver under the cutaway; cut heart | REAL |
| Groove Fat | `#E6CF96` | fat in the heart's grooves and round the cutaway | REAL `[F-177]` |
| Coronary Paint | `#D24A3C` | arteries on the hearts | TINT (X-28) |
| Great Vessel | `#D6B8A4` | aorta, pulmonary trunk, vena cava walls | REAL-WEAK |
| Model Cap | `#BFB8AC` | flat caps of the great vessels | MATERIAL |
| Scar Pale | `#CFC6B8` | scar on the heart (under the heart's sheen) and in the cut (R3: no longer used for the S3-12 spots, which are overlay code) | REAL `[F-192]` |
| Overlay Hatch | `#EDE6DA` | hatch lines of the supply overlay | TINT (diagram) |
| Elastic Model | `#8E6F6A` | inner elastic sheet on the cutaway | TINT (convention, X-29) |
| Chamber Void | `#232630` | ventricle cavities in the cut heart | MATERIAL (no blood shown) |
| Lens Deep (R2) | `#5A110E` | the back of the lens housing (Blood Haze darkened) | MATERIAL |
| Room colours | K.1.5 | the room | MATERIAL |

Computed pairs (C.4 method: Machado 2009 matrices at full severity in linear RGB, CIE Lab 1976; dE normal / red-weak /
green-weak; dL; arithmetic by a script of round 1, not a test with viewers):

| Pair | dE; dL | Second cue that carries it |
|---|---|---|
| Groove Fat - Coronary Paint | 63 / 40 / 32; 33 | none needed: arteries in the fat read for everyone |
| Myocardium - Coronary Paint | 26 / 15 / 21; 15 | raised tube shape; most of each artery lies in pale fat, not on muscle |
| Groove Fat - Lipid Yellow | 35 / 37 / 33; 10 | place (outside against inside the wall; opposite bands of the cut face); lobules against paste and bubbles (K.2.2) |
| Groove Fat - Core Paste | 23 / 24 / 22; 12 | as above, plus crystal glints in the core |
| Adventitia Linen - Groove Fat | 20 / 20 / 20; 2 | weave against lobules with septa; the soft boundary |
| Myocardium - Scar Pale | 58 / 50 / 46; 44 | none needed |
| Scar Pale - Groove Fat | 23 / 24 / 24; 4 | (R3: both now glossy) grey, fibrous, slightly sunken scar against cream, lobulated fat; place (the scar patch on the LV near the apex, kept clear of fat; fat only in the grooves) |
| Myocardium - Muscle Dusk (overlay base) | 35 / 23 / 29; 3 | the hatch (Overlay Hatch on Muscle Dusk 60 / 59 / 58, dL 58) and the dashed outline; never the base alone |
| Media Rose - Adventitia Linen | 28 / 20 / 17; 18 | stripes round the vessel against weave |
| Cap Ivory - Media Rose | 32 / 26 / 22; 23 | fibres along against stripes round |
| Blood Scarlet («Бодит цус») - Thrombus Dark | 28 / 17 / 23; 16 | lumpy, threaded clot against the flat, smooth fluid face |
| Blood Scarlet - Myocardium | 23 / 10 / 15; 1 | never adjacent: the wall layers and the fat lie between them |
| Great Vessel - Coronary Paint | 57 / 35 / 35; 26 | none needed |
| Stent Alloy - Wall Milk (R2, not computed) | to be computed in Wave B | struts sunk into the surface; the crown pattern; kept low on purpose (K.2.8 shimmer rule) |

### K.7 References (links only, licence with each; nothing copied into the repository) (R2)

| Id | What | Link | Licence | For |
|---|---|---|---|---|
| R11 R-01 | NHLBI lengthwise half-cut artery with matching rings (eccentric plaque right; no remodelling, no fat: do not copy those) | https://commons.wikimedia.org/wiki/File:Atherosclerosis_diagram.png | public domain | K.2 composition, K.2.7 |
| R11 R-03 | Blausen 0257: heart with a circled LAD segment and a half-pipe cutaway (concentric deposit and surface striations wrong) | https://commons.wikimedia.org/wiki/File:Blausen_0257_CoronaryArtery_Plaque.png | CC BY 3.0 | the U-3 composition (look only) |
| R11 R-04 | "Late complications of atherosclerosis": states in a row, thrombus on a broken cap | https://commons.wikimedia.org/wiki/File:Late_complications_of_atherosclerosis.PNG | CC BY-SA 4.0 (look only; nothing copied) | K.2.5 state sequence |
| R11 R-05 | Blausen 0463: anterior territory below an LAD occlusion | https://commons.wikimedia.org/wiki/File:Blausen_0463_HeartAttack.png | CC BY 3.0 | K.3.5 territory (purple colour NOT taken) |
| R11 R-09 / U-R1 | OpenStax "Heart anatomy" and coronary vessels | https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy | CC BY 4.0 | K.3.2; coronary paths |
| U-R2 | 17-segment model (Cerqueira et al. 2002), quoted in F-184 | https://pubmed.ncbi.nlm.nih.gov/11815441/ | journal article: look only | K.3.5 |
| U-R3 | Whole coronary wall with thick intima (R1 A-20) and human coronary sections (R1 A-23) | R1 "Assets and licences" | CC BY-SA / look only | K.2.2 (dye colours NOT taken) |
| R11 H-3 | Sketchfab "Realistic Human Heart", neshallads | https://sketchfab.com/3d-models/3f8072336ce94d18b3d0d055a1ece089 | CC BY 4.0 (API) | K.3.9 fallback (candidate C) |
| R11 H-1 | University of Dundee CAHID exterior heart | https://sketchfab.com/3d-models/85e5baac304c426887128a8beeef806e | CC BY-SA 4.0: LOOK ONLY (D-022) | proportions and grooves, side-by-side sheet |
| R11 H-10 | BodyParts3D parts | https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html | current release CC BY 4.0 per a search extract, NOT read; older releases CC BY-SA 2.1 JP | coronary path tracing only after the licence page is read |

Round-1 rows U-R4 (BodyParts3D as a base mesh), U-R5 (Z-Anatomy) and U-R6 (NIH 3DPX-000900, which R11 found is CC BY-NC)
are WITHDRAWN as candidates by D-022 (share-alike or NC). The sibling room (`../VRbioMicroscopeDev/src/lab-environment.js`)
is a code reference, read only. The teacher's slides are not a reference of this document.

### K.8 Questions closed (rounds 1 and 2) (R3)

| Question | Status | Closed by |
|---|---|---|
| Q-K1 N, scale label, thinning wording | CLOSED (R3) | F-185 (a), bio C-1, D-025 (2): N about 43, computed by the build for the drawn red cell of about 0.5 degree at 1.55 m; label NOTE.note.30 / NOTE.note.35 in turn, no typed number (K.2.4, X-24) |
| Q-K2 groove fat under the cutaway | CLOSED (R3) | R11 Q1 item 2; bio A-2: shown, as a band below and beside the artery, never a sleeve; no word on the exhibit; the teacher guide carries the sentence (K.2.1, K.2.2, K.2.7) |
| Q-K3 white cells in the cutaway | CLOSED (R3) | F-185 (c), bio A-4: the true ratio, at most one white cell in view, no extra white cells (K.2.4) |
| Q-K4 true-size fluid; effort wall motion; scar; wet sheen; beat amplitudes | CLOSED (R3) | «Бодит цус»: F-185 (d), bio A-3 - opaque RED, flat specimen face, no spill, no grain (K.2.6). Effort: bio item 12, F-194 (5) - no change. Scar: F-192, bio A-7 / A-8 - segments 7, 8, 13, 14, 17, two thirds to three quarters of the neighbour, sheen kept (K.3.3, K.3.5, K.3.7). Wet sheen: bio A-5 - accepted (K.3.3). Amplitudes: F-194, bio A-6 (K.3.5) |
| Q-K5 one model program; atlas size; lens target | CLOSED (R2) | D-021 and the render plan (K.5, K.1.6); the lens form stays open to render (K.9 item 1) |
| Q-K6 seat, distances, logo, lens place | CLOSED (R2) | D-020, xr 1.1 and 4.1, UI-120..UI-127 |
| Q-K7 Scene 4 on the cutaway | CLOSED (R2) | D-024 (3) (K.2.8); F-155 and S4-04.cap.0 follow (bio L-6) |
| R2 K.9 item 1: N at 1.55 m | CLOSED (R3) | bio C-1 (as Q-K1) |
| R2 K.9 item 2: plaque length in the 15 mm window | CLOSED (R3) | bio C-2, D-025 (2): 40x, 3 mm + whole 10 mm plaque (core 7-8 mm) + 2 mm; 30x only if xr widens the band (K.2.1) |
| R2 K.9 item 3: lens magnification | CLOSED (R3) | bio C-3, F-185 (g), D-025 (2): about 3,000x computed, own slow motion, own 1/N, scale bar (K.4.2, K.4.4) |
| R2 K.9 item 4: amplitudes, sheen, scar thickness, fragment size, stent length, plaque side, ostium | CLOSED (R3) | F-194 / A-6; A-5; A-8; A-10 (fragments 3-8 mm on the model, no size stated); C-2 (stent about 13 mm, never stated); A-10 (plaque on the heart side: a design choice); C-2 (ostium accepted) |
| Bio part 2.4: K.2.5 state 9 (fragment lodging in the side branch after the blockage) | CLOSED (R3) | the round-1 text was already replaced in R2; R3 states it beyond doubt: state 11 is a PARTIAL clot set in a covered frame, the piece leaves through the far end, nothing lodges on the model (K.2.5, K.2.10) |
| Bio S-1: pale specks on the patient heart | CLOSED (R3) | supply-overlay spots, muscle colour unchanged (K.3.3, K.3.5, K.3.6) |
| Bio S-2: recovery right after the reopening | CLOSED (R3) | state (c') (K.3.5) |
| Bio A-9: cyan locator ring | CLOSED (R3) | dashed, just off the surface, round the SPOT, never a waist (K.3.2) |

### K.9 Open questions (for the coordinator to route; none blocks Wave B starting with the room and the model) (R3)

1. (quest-render-engineer) The lens form (K.4.3); the dithered dissolve for the lens and the cut heart instead of blending
   (K.3.7, K.4.2); a third room draw for the satin instance (K.1.6); the per-instance depth tint in the lens (K.4.2).
2. (quest-render-engineer, R3) The locator ring's form (drawn by `Bio_HeartModel` in rest-pose coordinates, or a small UI
   ring placed each frame on the deformed anchor, K.3.2); the fragment-spot mask with a fixed 4-centre uniform array
   (K.3.6); the cell count at N about 43 set by coverage (about 180-260 red cells, K.2.4, K.2.9); the «Бодит цус» face with
   the mound texture's contrast at 0 rather than a sub-pixel texture scale (K.2.6).
3. (xr-interaction-engineer) The right-wall section at the poster: perpendicular to the line from E, or the poster
   foreshortened (K.1.7).
4. CLOSED (bio round 4 item 4 / Simplification 48: 3 spots of 2.2 cm on hatch lines, built; bio visual m-6: the spots are
   an X-30 diagram mark read through ROOM.call.2 and never carry NOTE.note.34). Was: (biomedical-content-expert, R3) The S3-12 fragment spots must be about 4-5 cm across on the 3x model (13-17 mm true) to
   hold one legible hatch line inside the dashed outline (K.3.6): accept that size under X-32 / NOTE.note.34 "drawn
   larger", or prefer smaller spots that carry the dashed outline and a solid Muscle Dusk fill only (no hatch inside),
   which would bend the D.12 rule that every overlay state is carried by pattern.
5. (art, with the sheet; bio informed) Deposit and groove fat now lie on the SAME (lower) band of the cut face (A-2 with
   A-10). Kept apart by two wall layers, texture and colour (K.2.2). If the side-by-side sheet shows any confusion, the
   plaque moves to the upper band - a design choice with no claim either way (K.2.1). No action unless the sheet fails.
6. (lesson-designer, hemodynamics-sim-engineer; R3) Wiring owed elsewhere: S3-12 sets the cutaway to a PARTIAL clot in a
   covered frame before the fragment (K.2.5 state 11, SCENES N-2); S4-06 page 1 uses heart state (c') and page 2 state
   (d) (K.3.5, bio S-2); the lens closes at S0-09's completion (K.4.4, bio S-11); the teacher-guide fat sentence (bio A-2).
7. (coordinator; when the K.3.9 fallback is triggered) R11 candidate C (H-3) needs the bio approval sheet of bio round 2
   part 3.5 (front view at the seat's size about 150 px tall, a close-up, back and left views; 8 items identifiable
   without labels); recorded in `docs/art/ASSETS.md` under the candidate's row.
8. (physician, teacher; not blocking art) No human has read F-194, FACTS group K or the scar colour (Scar Pale rests on a
   pointer page, F-192); every look here stays "hyp." until the side-by-side sheet and a device check.

## V. Update 02 (T-008, D-036): bright minimal room, transparent standing body, zoom by fades, the red-cell ride

Round 1 written 2026-12-07 by cell-lookdev-artist (Wave A of T-008). Inputs read: AGENTS.md; D-019, D-020, D-022,
D-028..D-036; T-008; part K of this document; R12; E-003; tools/blender/README.md; FACTS F-002, F-010, F-011, F-017,
F-020, F-035, F-036, F-042, F-048, F-055, F-177, F-179; UI_RULES RC-05..RC-11, UI-03. NOT read because they were being
written in parallel: xr-interaction-engineer's ride limits and room layout (`docs/reviews/xr-2026-12-07-V02-layout.md`,
UI_RULES amendment), quest-render-engineer's budget plan (`docs/reviews/render-2026-12-07-V02-budget.md`), the bio
FACTS rows for the body, and the lesson-designer's SCENES part V. LATE READ: xr's rulings table UI_RULES J.16 (rulings
1-9) appeared while this part was being written and is applied (pod = cockpit for the whole lesson, plinth 0.13 m,
logo and badge places, ride limits v/d); its rows UI-140..UI-156 and its review file were not yet there. Where they disagree with this part, they win on their
own ground (xr: every distance, angle, speed and zone; render: programs, bytes, draws; bio: every size, colour that
claims to be real, and every label; lesson: which levels and rides exist and in what order). Every size, count and hex
value here is a design figure (hyp.) until a side-by-side sheet and a device check exist. Nothing here is built.

Tags as in part K: `[F-xxx]` FACTS row; `[no row]` = a design value or anatomy fact that needs a bio row before any
student sees it as a number; `(V1)` = round 1 of this part.

AMENDMENT 1 (2026-12-07, V.9; D-038, D-039, D-040, bio round 2): the heart stays IN the body for the whole story, with a
dense vascular tree, faint rib outlines, frosted lungs and an ECG on the monitor. Items of V.0-V.8 that it replaces carry
the mark **[SUPERSEDED: V.9.x]** (or **[AMENDED: ...]**) in place; the old text is kept for the history. Where V.9 and an
earlier V item disagree, V.9 wins.

### V.0 What changes in the rest of this document

| Earlier rule | Status after Update 02 (V1) |
|---|---|
| K.1 model room (beech table, graphite stands, navy dado, tall window on the left, logo on the right wall) | REPLACED for the `u02` route by V.1 (bright minimal room). K.1 stays the look of the Update 01 route while `?u01=1` exists |
| K.1.3 one fade colour (Glass Calm) for every non-scene change | AMENDED: fades between levels INSIDE the bright room use Room Mist (V.3.2), so the eye does not pump from bright to dark to bright; Glass Calm stays for calm states and for room <-> inside |
| K.1.7 logo poster on the right wall | REPLACED by V.1.6 (far wall, large) and V.4.3 (badge on the cockpit frame) |
| K.2 cutaway LAD at 40x | KEPT as zoom level L2 (V.3), on its own pale pedestal, no table |
| K.3 hearts (E-003, upright pose) | KEPT: the same GLB and maps draw the life-size heart in the body (V.2.5), the 3x heart at L1 and, if the lesson keeps it, the two-heart comparison (V.3, L1-b). **[SUPERSEDED: V.9.4]** on route V only the in-body heart exists (D-040): no separate 3x heart, no two-heart comparison |
| B.1 / B.2 "one lamp, no light inside the body", haze 3 -> 20 m | HOLDS for the ride (V.4): the pod carries the same declared lamp and the same haze |
| B.2 "nothing pulses with the heartbeat in Scenes 1-3" | HOLDS for the ride (slow motion; V.4.5). At L0 and L1 the body runs in REAL time, so flow surges with the beat there (V.2.6): one clock per level, stated on the strip |
| C "nothing blue, green or purple" on biological objects | HOLDS: veins dark red-plum, never blue `[F-010]`. The room may use soft colour (V.1.4), never cyan (UI), red or yellow (blood, fat) |
| G "blood as a liquid: never shown" (amended in K.0 for «Бодит цус») | AMENDED once more: inside the see-through body the blood shows as coloured columns inside see-through vessels (V.2.4); nothing spills, drips or pools |
| D.14 patient monitor: needle + flow bar, "never trace" | **[AMENDED: V.9.6]** on route V the needle becomes an ECG trace (D-040), pending bio's row and lesson's word; the flow bar, PAUSED drawing and every other D.14 rule stay |
| UI-03 "the wall does not scroll in the seat frame"; AGENTS "never a flight" | AMENDED by D-036 (3) for the rides only, under xr's numeric limits; V.4 gives the look levers that keep vection low |
| D.14 cockpit | ZONES HOLD; LOOK REPLACED on the u02 route: the cockpit becomes the red-cell-shaped pod for the whole lesson (xr UI_RULES J.16 ruling 1, UI-149); its look is V.4.2 |

New exaggeration rows (they join the register of B.5; the words belong to SCRIPT and bio, never to this page):

| # | What departs from reality | Hook value | Label (English working text) | Row |
|---|---|---|---|---|
| X-34 | Skin, bones, organs and vessel walls made see-through; only the heart and the blood in the large vessels are shown **[AMENDED: V.9.0]** now also the lungs and kidneys as faint outlines, the front rib arcs as faint lines; at L2 the chest wall is drawn away | `see-through`, `omitted` | "The body is drawn see-through. Only the heart and the large blood vessels are shown." (bio and SCRIPT own the words: V.note.2) | bio row needed |
| X-35 | The smallest vessels shown (forearm, lower leg, head) drawn thicker than they are, so they do not flicker; capillaries and most branches left out **[AMENDED: V.9.1]** now three tiers incl. about 400 seeded twigs, all at or above the drawing floor | `enlarged`, `omitted` | "Small vessels drawn thicker; most vessels are too small to show." Only while the clamp of V.2.4 is active (Simplification 51, F-200) | bio row needed |
| X-36 | Moving brighter streaks make the blood's motion visible; blood has no bright parts | `diagram` | "Brighter streaks show where the blood flows." **[SUPERSEDED: bio R-3]** the label is SCRIPT V.note.1b (Simplification 56); the pulse light has its own label V.note.1a (V.9.5) | bio row needed |
| X-37 | The ride: the student rides as one red cell; the world is magnified about {RMAG} times, slowed about {RK} times, the blood thinned to 1/{RN}, lit by the pod's lamp | `other-magnification`, `time-scale`, `thinned`, `declared-light` | strip values computed by the build (V.4.1); the lamp sentence of B.1 | F-002, F-011, F-048; bio rows for RMAG and RK |
| X-38 | The pod: a red cell's outline (true diameter) made much thicker so a seated student fits; a vehicle of the story, not biology (V.4.1) | `vehicle`, `stretched` | "Your pod is shaped like a red cell, but much thicker so that you fit. A real cell carries no one." (lesson-designer and bio decide whether it is said or only in the teacher guide) | F-002 (the true thickness, against which the stretch is stated) |

### V.1 The room (D-036 (5); minimal, bright, soft colour, low contrast round the body)

#### V.1.1 Look in one paragraph

A calm, bright, almost empty studio-classroom on a soft overcast day. Warm white walls and a pale floor; daylight falls
softly from a large ceiling skylight that the seated student never looks into. Straight ahead, about 2 m away, a
see-through standing human body on a low round pale plinth, in front of a broad, curved, softly coloured backdrop
(a cyclorama with no visible corner or floor line) that is darker than the walls, so the body's frosted outline and its
red vessels stand out and nothing else does. On the far wall, off to the right of the body, the school logo hangs as a
large matte print. Nothing else: no table, no shelves, no window frame in the forward view, no text, no props. The only
things that move are the heart and the blood. Brightness is even: no surface in the forward 60 degrees is near white
except the body's soft rim, and no large dark surface sits beside a bright one.

#### V.1.2 What stays from Update 01, what goes

| Thing | Update 02 | Why |
|---|---|---|
| Docked capsule (`Cockpit_Root`), dock cradle and plinth (`Room_Dock*`) | The capsule stays the rest frame but LOOKS like the red-cell pod (V.4.2, xr J.16 ruling 1); the dock cradle, if kept, in Plinth Chalk | rest frame, D-020 (1), UI-149 |
| Two lights (one directional, one hemisphere), shared with the bio programs | KEPT, re-aimed: key from the skylight, above and slightly left | K.1.3; program keys unchanged |
| Room on the stock std + map key, painted contact shadows, no real-time shadow, no env map | KEPT | K.1.3, K.1.6, render 3 |
| Beech table `Room_Table`, graphite stands, back shelf | GONE | the owner: the body replaces the table of models |
| Tall window on the left wall, Sky Pane | GONE from the forward view; a skylight replaces it (V.1.3). A window may stay BEHIND the seat for orientation if xr wants one | a bright pane at yaw -40..-75 is a glare edge for 12-15 minutes (DC-UI-28 risk); the owner asked for "not tiring" |
| Navy-grey dado (Room Panel Navy) | GONE | dark band = high contrast round the body |
| Cutaway LAD and ring | KEPT as level L2, on a slim pale pedestal in the studio cove (V.3) | D-036 (2) |
| Two hearts on mounts | KEPT only as the L1-b variant (V.3), if the lesson keeps the comparison; mounts re-coloured to the backdrop (V.1.4) | D-036 (2) |
| Magnifier lens | KEPT as K.4 wherever the lesson uses it | - |
| Logo poster on the right wall | MOVED to the far wall (V.1.6) | D-036 (4) |

#### V.1.3 Light (declared, the same two lights)

- Key = soft daylight from a large ceiling skylight (a frosted diffuser panel about 2.5 x 1.5 m in the ceiling, its
  centre above and a little in front of the body, slightly to the student's left). Directional light from that side,
  elevation about 55 degrees, yaw about -20 (hyp.), colour Daylight `#FFF6EA`. The skylight panel is above elevation
  +40 from the seat, so it is not in the resting view; its emissive value stays at or below 235/255 (no clipping).
- Fill = hemisphere, sky `#F1EFEA`, ground `#CFC9BF`, about 0.75 of the key: softer and brighter than K.1.3's overcast
  (0.6), so shadow sides stay open and contrast is low everywhere.
- Painted contact shadows only: a soft round shadow under the plinth, a faint one where the plinth meets the body's feet,
  soft darkening in the cove's lower curve. No shadow of the body on the backdrop (it would be a second silhouette).
- Exposure: one constant, set under the fade; the mean value of the forward view about 70-75 % of white (L* 75-80)
  with no area above 240/255 in the forward 60 degrees (L-12 style check from E). Brighter than Update 01's room, but
  flat: the eye adapts once and is not pulled between bright and dark.
- Fog: the room values of K.1.3 (near 60, far 120 m, fog amount 1) so the world fade still covers the room.
- Foveation 0 (K.1.3).

#### V.1.4 Palette (room; class MATERIAL)

| Name | sRGB hex (lit target) | Used for | Note |
|---|---|---|---|
| Daylight | `#FFF6EA` | key light | as K.1.5 |
| Sky Bounce / Floor Bounce (V) | `#F1EFEA` / `#CFC9BF` | hemisphere fill | brighter, flatter than K.1.5 |
| Room Warm White | `#EEEAE4` (L* 93) | walls, ceiling a step lighter `#F3F1EC` | matte, faint seeded roller texture |
| Floor Pale Ash | `#D3CDC4` (L* 83) | floor | fine low-contrast speckle; no grout grid |
| Backdrop Sage (accent 1, DEFAULT **[SUPERSEDED: D-038]** fallback only) | `#A7B9B1` (L* 74) | the curved cove behind the body, about +-25 degrees of yaw, up to about +30 elevation | low-saturation grey-green; red vessels read by hue, the frosted rim by value (V.6) |
| Backdrop Stone / Backdrop Powder (sheet variants) | `#C9C1B6` / `#AEBFCC` | the same cove | Stone: most neutral, least contrast for the rim; Powder: a soft grey-blue, far from UI Cyan, but blue beside the body may suggest "blue veins": second choice. **[SUPERSEDED: D-038]** POWDER IS THE COVE COLOUR (owner); the teacher guide keeps "blue for veins is only a textbook code"; contrast V.9.4.3 |
| Plinth Chalk | `#E2DDD5` | the body's round plinth (about 0.8 m across, height per xr), the cutaway's pedestal, the dock cradle | matte |
| Mount Sage (V) **[SUPERSEDED: V.9.4.4]** Mount Powder `#94A2AD` | `#8E9C97` | heart mounts and the cutaway pedestal stem when seen against the cove | the post nearly vanishes against the backdrop (replaces Mount Gunmetal on the u02 route) |
| Logo Navy (accent 2) | the logo's own navy field | the far-wall logo | the only dark area in the room, off-axis (V.1.6) |
| Skylight Diffuser | `#F7F5F0` emissive, plain std | the skylight panel | <= 235/255; out of the resting view |
| Room Mist | `#DAD6CE` | fade colour between room levels (V.3.2) | close to the mean of the forward view |

"Colourful" here means two soft accents (the cove's sage and the logo's navy) on warm white, plus the saturated
biology (red blood, plum veins, red-brown heart), which are the only strong colours in view. No room surface uses red,
yellow or cyan (K.1.5 rule kept). The owner chooses the cove colour on the sheet (open question V.8-1). **[CLOSED: D-038]**
Powder; the two accents are now the cove's powder and the logo's navy.

#### V.1.5 Layout intent (xr owns every number)

- Body: straight ahead, yaw 0, distance about 2.0 m from E to the body's front surface (D-036), facing the student.
- Plinth: RULED by xr (J.16 ruling 8, UI-151): life size, D 2.0 m, plinth 0.13 m for a 1.70 m body, heart +3.9
  degrees from E (+6.8 slouched). Art note: from E (eye 1.10-1.35 m) the feet then lie at about -26 to -31 degrees,
  partly under the sill line (-27.8); the body still reads as standing if the shins and ankles show and the plinth's
  top edge does. xr's optional "legs fading behind the UI bands" is supported by the shell and vessel shaders (a height
  fade uniform: alpha and streaks fade out over 0.15 m below a set height); art prefers no fade if the ankles clear the
  sill (a body that fades out at the shins reads as a ghost).
- Cove: about 1.2-1.5 m behind the body, curved floor-to-wall so no corner line runs behind the legs or the head.
- Far wall: about 4.5-5 m from E; side walls about 3 m either side; ceiling about 3.2 m. Nothing between the body
  and the student except air.
- The cutaway, lens and hearts appear only at their levels (V.3), never all at once.

#### V.1.6 The far-wall logo (D-036 (4); D-019, D-020 (3), UI-154)

- Same file (`src/assets/brand/octolearn-london-school.jpeg`, no new asset row), drawn at load into a 512 x 512 region
  of the room atlas (K.1.7 method: 8 px navy padding, brightest channel scaled to <= 240/255).
- Place: RULED by xr (J.16 ruling 9, UI-154): far wall, outside the body's backdrop, yaw +31..+41, elevation +10..+20
  (about 10 degrees square: at a far wall about 4.6 m away, a print about 0.8 m square, about 150 px). Never behind the
  body's silhouette, never in the forward 20 degrees where the body and the heart lead. The cove (V.1.5) ends before
  yaw +31 so the logo hangs on Room Warm White, not on sage.
- Look: a matte printed panel flush on the wall (no frame needed; the navy field ends in a clean edge with a 1 cm
  bevel), lit like the room, fogged, takes the world fade. No glow, no glass, no motion, never a target, never labelled.
- Wrong if: it sits behind the body, glows, is the brightest thing in view, or is drawn with an unlit unfogged material.

#### V.1.7 Materials and build

- One static, uv-unwrapped room mesh (walls, cove, floor, ceiling, skylight frame, plinth, dock cradle, logo panel),
  seeded, about 4-8 k triangles (fewer than K.1.6: no table, stands, shelf or window).
- ONE atlas 1,024 x 1,024 RGBA8 with mips (5.33 MiB) instead of Atlas A + B (8.0 MiB): plain surfaces need little
  texel detail; it holds the painted contact shadows, the cove gradient, the floor speckle and the logo (512 x 512
  region). Saves 2.67 MiB against Update 01 (render decides whether the u01 atlases stay resident on that route).
- Material instances: matte only (no satin: nothing in the room is laminate or steel now), plus the plain std emissive
  instance for the skylight. 2 draws.
- Everything STILL (RC-02).

#### V.1.8 Wrong if (room)

- [ ] Anything moves except the heart, the blood and the open lens picture; a light changes in view.
- [ ] A surface in the forward 60 degrees is above 240/255, or a dark surface (other than the logo) sits next to the body.
- [ ] A line, corner, seam, frame or texture edge runs behind the body's silhouette.
- [ ] Red, yellow or cyan on a room surface; the room reads as a hospital, a lab at night or a game level.
- [ ] More than the listed objects; any text in the room.

### V.2 The transparent standing body (D-036 (2))

#### V.2.1 What it is

A life-size, anatomically neutral adult standing in the anatomical position, facing the student: height 1.70 m (hyp.;
bio may prefer another value), arms relaxed about 15-20 degrees out from the body, palms turned forward, so the arm
vessels are clear of the torso; feet slightly apart. Facing the student means the body's LEFT is the student's RIGHT:
the heart sits right of the midline as the student sees it, as a clinician sees a patient (the teacher guide says so).
The body is a frosted-glass outline; inside it only the heart (opaque, real colours, beating) and the blood in the
large vessels (V.2.4) are shown. **[AMENDED: V.9.0-V.9.3]** plus the dense tree, the frosted lungs and kidneys and the faint
front rib arcs. Shape source **[AMENDED: D-039, V.9.3]**: the MakeHuman hm08 CC0 base (R13), neutral adult, remeshed.

#### V.2.2 The skin shell: frosted glass with a soft rim

- Form: a smooth, generalised human form of average proportions, sex-neutral (no breasts, no genitals, a straight
  torso, medium shoulders and hips), no hair, no nails, fingers together with faint separations, smooth feet.
- Face: anatomically neutral and NOT creepy. Low-amplitude forms only (brow, nose, cheeks, lips and chin as soft
  swellings, 2-4 mm of relief at most); NO eyes, eyelids, pupils or teeth, no open mouth, no ear detail beyond a smooth
  ear shape; head upright, facing straight ahead, never turning or tracking the student. At 2 m the face reads through
  the rim only (its outline), so the relief exists to stop the head reading as an egg (a blank egg-head is the uncanny
  case), not to show features.
- Shading (one pass, single layer): colour Body Frost `#F2EFEA`; alpha from a Fresnel term: about 0.05 where the surface
  faces the eye, rising smoothly to about 0.50 at grazing (power about 2.5-3, hyp.), so the silhouette is a soft bright
  line 3-5 px wide at 2 m and the inside stays clear. A soft key-light term (top surfaces about 10-15 % lighter) and one
  broad, weak highlight (roughness about 0.35, strength about 0.15) give "glass" without plastic shine. No refraction, no
  blur, no environment reflection, no thickness colour.
- Milkiness: the low facing alpha lifts the vessels behind it by a few percent, which is the "frosted" read; nothing
  else is needed. No noise texture on the shell (crawl risk in stereo; nothing to bake).
- Drawn after every opaque object, depth test on, depth write off, back faces culled: one blended layer except where an
  arm lies in front of the torso (two layers on a small area). No sorting problem: everything inside it is opaque.
- Still: no breathing, no sway (V.1.8; RC-02). It is a sculpture, not a person.
- Wrong if: it has eyes, a mouth line or hair; it reads as a ghost (glowing, blue, flickering), as a mannequin in a shop
  (opaque, glossy), or as a corpse (grey, slack); its outline crawls or twinkles; it hides the heart.

#### V.2.3 What is inside: heart and vessels only (no skeleton, no other organs) **[SUPERSEDED: V.9.2, V.9.3; bio R-10]**

The "no lungs" and "no ribs" choices below are replaced: lungs are REQUIRED (bio R-10 (a)); faint front rib arcs are
allowed (D-040) and drawn as V.9.2; kidneys recommended (R-10 (b)); the pulmonary stubs join the tree and show their blood
(R-10 (d): `uVesselBlood` 1). Still no skull, spine, pelvis, limb bones, brain, liver or gut detail.

RECOMMENDED: the heart and the large blood vessels only, plus the heart's own great-vessel stubs (E-003).

- No skeleton. A skull and rib cage inside a glass body read as death to a 13-year-old (the "not creepy" rule), cross in
  front of the heart (the rib cage covers it from the front), cost 10-20 k triangles and draw the eye away from the one
  message (heart pumps blood through vessels). Rejected; not on the sheet unless the owner asks.
- No lungs, brain, liver, gut or kidneys: their omission is labelled (X-34). The visceral branches of the aorta (to gut
  and kidneys) are omitted too, so the abdominal aorta runs as a clean trunk to its split (open question V.8-3: bio may
  ask for short stubs so the trunk does not imply "no branches").
- Pulmonary vessels: the heart's own stubs only (pulmonary trunk, pulmonary veins as on E-003), coloured by the BLOOD
  they carry if the "vessels show their blood" rule of V.2.4 is applied to the heart's vessels too (pulmonary trunk
  plum, pulmonary veins red). This is true and is also the one place where "arteries red, veins plum" turns round; bio
  decides whether the stubs keep their wall colour instead (open question V.8-2).

#### V.2.4 The vascular tree

Rule: the vessel walls are see-through like the skin (X-34), so what the student sees is the BLOOD inside each vessel:
oxygen-rich blood bright red, oxygen-poor blood dark red-plum, never blue `[F-010]`. This keeps F-010's note ("the outside
of a large vessel shows its wall, not its blood") true: here the wall is declared see-through and labelled.

Look of a vessel: an opaque tube of blood colour, satin, with a faint lighter Fresnel edge (about +8 % at grazing) that
suggests the see-through wall; the flow streaks of V.2.6 move inside it. Arteries Blood Scarlet `#A8201A` (REAL,
`[F-010]`); veins Vein Plum `#57232F` (crown) / `#63293A` (flanks) as on the hearts (hue 338-352, B/R <= 0.65, `[F-010]`).
Veins run beside their arteries, slightly larger and offset (deep veins), plus the large superficial arm and leg veins.

Vessels and design calibres (true outer diameters; aorta and pulmonary trunk `[F-179]`, every other value `[no row]`,
bio confirms or replaces; the list is the build's centreline table, not student text):

| Arteries (red) | Diameter | Veins (plum) | Diameter |
|---|---|---|---|
| Ascending aorta / arch (from the E-003 stub) | 33 / 28 mm `[F-179]` | Superior / inferior vena cava | 20 / 25 mm **[AMENDED: bio R-11]** IVC 20-22 mm |
| Descending thoracic / abdominal aorta | 24 / 19 mm | Brachiocephalic veins | 14 mm |
| Brachiocephalic trunk | 12 mm | Internal jugular veins | 12 mm |
| Common carotids, then internal / external carotid with 2-3 head branches each | 7, then 5 mm | Subclavian / axillary veins | 11 / 10 mm |
| Subclavian -> axillary -> brachial | 9 -> 7 -> 4.5 mm | Brachial, basilic and cephalic veins | 5-7 mm |
| Radial and ulnar, ending in the palm | 2.5 mm | Forearm veins | 3-4 mm |
| Common iliac -> external iliac -> femoral -> popliteal | 10 -> 8 -> 7.5 -> 6 mm | Common iliac, femoral, popliteal veins | 14, 10, 8 mm |
| Anterior and posterior tibial, ending on the foot | 3 mm | Great saphenous vein | 4-5 mm |
| Coronary arteries | on the heart (E-003) | Cardiac veins | on the heart (E-003) |

Drawing minimum: at 2.0 m one pixel is about 2.3 mm (15.2 px per degree), and a tube reads as a continuous line from
about 3 px under 4x MSAA (A.4): about 7 mm. Below that a tube shimmers. Rule: the drawn radius is
`max(true radius x level magnification, 3 px at the level's viewing distance)`, applied in the vertex shader from a
per-vertex offset attribute (V.2.7), so the clamp follows the level: at L0 the brachial, radial, ulnar, tibial and head
branches are clamped (up to about 2.8 times too thick, X-35 shown); at L1 (3x) nothing visible is clamped. Every
vessel tapers smoothly; ends in the hands, feet and head fade into the shell over the last 5 cm (no blunt ends, no
caps). Branch counts are kept low (about 40 arterial and 35 venous segments) so the tree reads as a clear diagram of
real anatomy, not a tangle. **[SUPERSEDED: V.9.1]** the in-situ look (D-040) asks for a DENSE tree in three tiers (about
266 authored segments + about 400 seeded twigs); legibility now comes from the value and width hierarchy, not from a low
count. End fades: only as artery-and-vein pairs into one shared spot (bio R-10 (c)), in Network Mist (V.9.1).

Where the tree meets the heart: the E-003 upright pose ends its continued great vessels in cut caps (D-034). In the
body those ends are hidden inside the first tube of the tree (the tree starts 3 mm inside each cap with the cap's
radius), and `Bio_HeartModel` gets a uniform `uVesselBlood` (0 on the Update 01 route) that turns the great-vessel band
from its pale wall colour toward the colour of its blood with the same faint see-through edge, so aorta stub and aorta
tube are one object. The coronary arteries on the heart follow the same rule at L0 / L1 (natural pale red -> Blood
Scarlet, X-34 covers it; bio confirms, open question V.8-2).

#### V.2.5 The heart in the chest (scale, place, readability)

- Scale 1x: the E-003 geometry and maps (authored at 3x) drawn at 1/3: 12 x 8 x 6 cm `[F-177]`, "the size of your fist".
  NOT enlarged: its true size is a teaching point and an enlargement would need a label against the life-size body.
- Place `[no row]`: in the middle of the chest behind the lower sternum, about two thirds of its mass left of the
  midline (student's right), apex pointing forward, down and to the body's left `[F-177]`, base at about the level of
  the third rib; for a 1.70 m body its centre about 1.25-1.30 m above the soles. Pose: the E-003 upright pose (tilt 42
  degrees, then 22 degrees apex forward) is already the anatomical one; its front (the LAD side) faces the student.
- Readability at 2 m: 12 cm is about 3.4 degrees, about 52 px tall (A.4 scale). The heart is a SHAPE (chambers, the
  apex, fat-and-muscle colour, the aorta leaving it), not a detail view: the coronaries (4 mm, under 2 px) do not
  resolve, which is honest; L1 shows them. The beat reads: base descent 10-12 % of the length `[F-194]` is 1.2-1.4 cm,
  5-6 px, with the twist. What makes it lead: (1) it is the ONLY opaque, saturated, warm mass inside a pale, clear
  outline against a cool mid-tone backdrop (red-brown on sage, dE 61 normal / 44-45 colour-blind, V.6); (2) all flow
  streaks start and end at it, so motion leads the eye there; (3) with the plinth it sits a few degrees above the eye
  line, in the central view.
- Same program, same geometry, same maps: a third material instance of `Bio_HeartModel` (beat from the shared cycle
  driver, K.3.5) with object scale 1/3. Its wet highlight (R12 two-lobe film) is turned down at L0 (a 52 px heart with
  sharp highlights twinkles): uniform, no new key.
- Wrong if: the heart is enlarged in the body, sits in the middle or on the student's left, is hidden by anything, or
  its highlight twinkles at 2 m. **[AMENDED: bio R-12]** the heart IS in the middle of the chest; wrong is "centred with the
  apex straight down" or "on the body's right (the student's left)". "Hidden by anything" excludes the faint rib arcs
  (V.9.2) and the lungs' edges, which lie in front of it in life.

#### V.2.6 The flow look: beat pulses or a continuous, surging stream (bio rules which) **[SUPERSEDED in part: V.9.5; bio R-2, R-3, R-4]**

Bio ruled: variant B (continuous surging streaks) REQUIRED; variant A's 1 m/s band REJECTED; the pulse light is drawn on
top of B only as the pulse, at real speed (heart to feet in about 0.2 s), from BOTH great arteries, never in veins. Variant
B's description below stays valid; speeds and the pulse light are V.9.5.

At L0 and L1 the body runs in REAL time: the heart at 70 per minute `[F-040]`, and real blood speeds are slow enough to
see at life size (LAD mean 13.9 cm/s `[F-042]` = about 4 degrees per second at 2 m; large arteries tens of cm per
second in systole `[no row]`). Both variants draw the motion as brighter streaks INSIDE the blood colour, computed in the
vessel shader from arc length and time (no texture, no particles, no bloom, no post-process). "Glow" = the streaks are
lifted above the lit blood colour (Flow Fleck `#E0483A` in arteries, Vein Fleck `#7E3346` in veins; each about 16 / 11
dE above its base, V.6) and are not darkened by the key's shading; nothing emits light onto anything else.

- Variant A, BEAT PULSES. At each ventricular contraction one soft bright band (about 6-10 cm long on the body) leaves
  the aortic root and runs out along every artery, fading with distance; veins show a slow, steady drift toward the
  heart, no pulses. Reads instantly as "the heart pushes the blood out with each beat". Science risk: what travels down
  an artery at each beat is the pressure PULSE (several metres per second `[no row]`), much faster than the blood
  itself; a band slow enough to follow (about 1 m/s) is a slowed diagram of the pulse, and children will read it as the
  blood's speed. Needs X-36 and a bio ruling.
- Variant B, CONTINUOUS SURGING STREAM (RECOMMENDED). Fine elongated streaks (about 4-8 cm long, spaced about 10-15 cm,
  duty about 30 %, a per-branch phase so the tree never strobes) move with the blood: away from the heart in arteries,
  toward it in veins, at design speeds proportional to the real mean speeds `[no row]`. In the arteries the speed SURGES
  with each beat (fast in systole, slow in diastole, never backward; a smoothed version of the real waveform), in the
  veins it is steady and slower. The surge carries the "pumping" message; the streak speed is the blood's speed, so
  nothing on screen is false except the visible streaks themselves (X-36). Angular speeds at 2 m stay small (xr checks
  the systolic peak against RC-05 / RC-06).
- Both: one clock. The surge or pulse is driven by the shared cardiac phase uniform (K.3.5), so heart, flow, monitor and
  heartbeat sound agree. At L1 (3x) the same real time is shown at 3x size: streaks move 3x faster across the view
  (xr may ask for a slowed L1 with a time label instead).
- Calm view: the flow streaks freeze in place and the heart eases to its resting (end-diastolic) shape over about 0.5 s,
  then nothing moves (AGENTS calm rule). Leaving Calm view resumes both from the frozen state (no jump).
- Wrong if: anything flashes, strobes or blooms; arteries and veins flow the same way; the veins pulse; streaks run
  faster than the beat implies; the streaks read as particles or bubbles.

#### V.2.7 Build: `tools/blender/body.py` (headless, project-made, D-028 method) **[SUPERSEDED in part: D-037 (5), D-039, V.9.1, V.9.3]**

Changes: (1) the shell comes from the MakeHuman hm08 CC0 base (R13 conditions: our own parser, pinned inputs in
`tools/blender/makehuman/`, helpers deleted, voxel remesh, decimate), not from SDF capsules; (2) the vessels are NOT a mesh
in the GLB: body.py authors and exports the centreline TABLE (a generated JS data module) and the app sweeps it at load;
(3) the GLB's blended mesh also holds the lungs, kidneys and rib arcs (V.9.3 order). The SDF capsule body stays the
fallback if E-004 fails.

- Headless Blender 5.3 (`-b --factory-startup -P tools/blender/body.py -- --out <path>`), fixed seed, deterministic, no
  add-on, no downloaded mesh, texture, HDRI or reference trace. Proportions from published canon ratios (head heights,
  limb ratios) typed into the script as numbers with a comment, not traced from any picture.
- Shell: signed-distance field of smooth-unioned capsules and ellipsoids (heart.py method), surface nets, decimation to
  about 4-6 k triangles; silhouette quality is what matters (the rim shows every facet edge, so more triangles on the
  outline curvature, fewer on the flat front).
- Vessels: authored centrelines (anatomical landmarks in body coordinates) with radius per point, swept as tubes of 8
  sides (aorta, venae cavae 12; small vessels 6), about 8-12 k triangles. Per-vertex attributes: arc length from the
  heart (for the streaks), artery / vein flag, branch phase, and the offset vector from the centreline (true radius x
  direction) so the vertex shader can apply the V.2.4 clamp. The script imports `heart.py` as a module to read the E-003
  upright great-vessel end positions and radii, so the joins match the shipped heart without re-baking it.
- Output: one GLB, KHR_mesh_quantization (positions int16, attributes normalized bytes / shorts), no stored normals if
  render prefers load-time normals, meshes `Body_Shell` and `Body_Vessels`; no texture. Estimated 120-220 kB before
  gzip (hyp.; render writes the E.1 row). The heart is NOT in this file (it stays heart-e003.glb).
- Planned candidate row in `docs/art/ASSETS.md`. Rule as for the heart: never edit the result by hand.

#### V.2.8 Wrong if (body)

- [ ] It looks like a ghost, a corpse, a shop mannequin or a person watching the student (eyes, gaze, turned head).
- [ ] A skeleton, skull or organ appears (unless a later decision asks for one). **[AMENDED: V.9.2, V.9.3]** faint front
  rib arcs, lungs and kidneys as frosted outlines are now required or allowed; any OTHER bone or organ is still wrong.
- [ ] Any vessel is blue or violet; arteries and veins cannot be told apart in grey (V.6 dL 15: shape and place carry it).
- [ ] A vessel shimmers, ends in a blunt cap, or floats outside the outline.
- [ ] The heart is not the first thing the eye goes to.

### V.3 The zoom: body -> heart -> artery -> ride, by fades only

#### V.3.1 The levels (lesson-designer chooses which steps use which; xr owns distances) **[SUPERSEDED: V.9.4]**

D-040: L1-a is replaced by the in-situ chest L1 (2.5x, V.9.4), L1-b (two hearts) is dropped on route V, and a new L2 shows
the LAD on the in-body heart before the cutaway. Bio round 2 S-4 / R-10 (e) ("large heart alone") is superseded by D-040
(2). The table below is the round 1 history.

| Level | What the student sees | Scale (strip value) | Setting | Exhibit distance | Program cost |
|---|---|---|---|---|---|
| L0 Body | The whole standing body, frosted outline, beating heart, blood streaks (V.2) | life size «1×» | the bright room (V.1) | about 2.0 m | room 2 draws + shell 1 + vessels 1 + heart 1 |
| L1-a Chest (RECOMMENDED for the zoom) | The same body drawn 3x larger round the heart: the heart (36 cm, about 182 px tall at 1.8 m, K.3.1) at the centre, the frosted rim of chest, neck and shoulders at the edges of view, the aorta arching out of the top and the large vessels running off the frame, the coronary arteries now visible on the heart | «3×» (X-27) | studio cove (V.3.3): the room falls away, the backdrop colour stays | heart about 1.8 m | the same 3 body draws + cove 1; the shell now covers about a third of the view as one blended layer (render checks) |
| L1-b Two hearts (if the comparison stays) | Update 01 hearts (K.3) on their mounts, re-coloured mounts (Mount Sage) | «3×» | studio cove | K.1.4 | as K.3.8 |
| L2 Coronary artery | The 40x cutaway LAD with its ring (K.2), on one slim Plinth Chalk pedestal, its cut face to the student; the lens where the lesson opens it (K.4) | «40×» | studio cove | 1.55 m (K.2.1) | as K.2.9 |
| L3 Ride | Inside the LAD at cell scale in the red-cell pod (V.4) | «{RMAG}×», time «{RK}× slower», «1/{RN}» | the vessel interior, B.2 light and haze | neighbours from about 3 m (xr) | V.4.6 |

Continuity cues (no zoom is ever shown moving): before each fade, a dashed UI Cyan locator ring (K.3.2 rules: round
the SPOT, never round a tube, no glow, no pulse, no word) marks what the next level shows: the heart on the body at L0
(a ring about 16 cm across floating just in front of the chest outline), the plaque's place on the LAD at L1 (K.3.2
exactly), the spot on the cutaway's lumen surface at L2. After the fade the same spot is at the centre of the new
view. The strip value changes in the covered frame.

#### V.3.2 Fade colours

- L0 <-> L1 <-> L2 (all bright): Room Mist `#DAD6CE`, about the mean of the room view, so the luminance hardly
  changes through the fade (no bright-dark-bright pumping over 12-15 minutes). One colour per fade, a constant uniform.
- Any level <-> L3 (bright to inside): Glass Calm `#2C2A2E` (K.1.3), so the room never "goes red" before the student is
  inside the blood, and the drop in brightness happens behind a neutral veil.
- Calm states: Glass Calm (UI-13, unchanged).

#### V.3.3 The studio cove (L1, L2) **[AMENDED: D-038, V.9.4.4]** Sage -> Powder wherever "sage" is named below

At 3x the body is 5.1 m tall; in the room its legs would pass through the floor. So L1 and L2 drop the room and show a
seamless cove: a large inverted dome round the seat, coloured by a vertical gradient from Backdrop Sage at and below
eye level to Room Warm White overhead (painted in a strip of the room atlas, so the room material draws it: 0 programs,
1 draw, about 1 k triangles). No floor line, no horizon, nothing else. The cockpit stays. Because the cove carries the
same sage as the room's backdrop, the change of setting reads as "the room fell away", not as a new place.

### V.4 The ride: one red cell among cells (D-036 (3))

#### V.4.1 Scale: the pod is a red cell's size, and the neighbours are the same size

xr has ruled (UI_RULES J.16 ruling 1, UI-149; written in parallel with this part): THE POD IS THE COCKPIT FOR THE WHOLE
LESSON - one rest frame from the first frame to the end, a red-cell-shaped pod that replaces the capsule's look, keeps
every zone, never moves (a ride slides `Ride_Root` past it, ruling 2), with a window of yaw +-44 and elevation -27.8 to
+25 and a pod frame that covers about 43 % of the default view; pod diameter about 2.4 m. This part adopts that ruling and
gives its look (V.4.2).

Honesty rule: the pod's OUTLINE is a red cell's, so its diameter equals every red neighbour's; the world is magnified by
one constant RMAG = pod diameter / 7.8 um `[F-002]`, computed by the build and shown on the strip (two significant
figures, like the lens, K.4.4): about 310,000 at 2.4 m. What cannot be true: a red cell is 0.81 um thick at its centre and
2.57 um at its rim (Evans-Fung, `[F-002]`; computed) = 0.25 m and 0.79 m at this RMAG **[CORRECTED 2026-12-09, bio experience-v3 part 2.4: that centre is the salt-solution model; in plasma the centre / rim ratio is 0.55 (F-003, the built rbc-geometry.js): centre 1.375 um = 0.40-0.43 m, rim 0.77-0.80 m, across 2.3-2.7 m]**, so no pod holds a seated child
without being made THICKER. The pod is therefore a cell-shaped vehicle stretched in thickness only (diameter true, inside
height about 1.8-2.0 m, xr's zones decide), declared by X-38 ("your pod is shaped like a red cell, but much thicker so
that you fit; a real cell carries no one"; bio and lesson own the words). The neighbours keep the TRUE thin shape, so the
student can see the difference. (The art's first proposal - the capsule resting in the upper dish of a true-shaped
4.7 m cell, its rim as a gunwale, no stretch - is withdrawn in favour of xr's single rest frame; it stays an option only
if the adult ride test, DC-UI-30, rejects the window pod.)

What RMAG about 310,000 makes of the world (all from FACTS, computed): red cell 2.4 m (0.25 m **[CORRECTED: 0.40-0.43 m, F-003 ratio 0.55]** thick at the centre,
0.79 m at the rim); platelet 3.6 x 1.0 um `[F-017]` = 1.1 x 0.3 m; white cell in flowing blood 6-8 um `[F-020]` =
1.8-2.5 m (about a red cell's width, NOT the larger slide size); lining cell 30-50 um long and 10-30 um wide `[F-035]` =
9-15 m x 3-9 m, its nuclear bulge (1-2 um, design value) 0.3-0.6 m high; a thin cap (55-65 um) = 17-20 m; a stent strut
(about 90 um, OPEN-4) = 28 m; the 3 mm LAD lumen `[F-029]` = 920 m (its curvature is invisible: the wall is a plain). True
blood is opaque within about 6 um `[F-011]` = 1.8 m; the haze (B.2, 3 -> 20 m) covers 10-65 um here, so the ride's blood
is thinned (RN, computed by the sim like F-148).

Speed (xr's limits, UI-142: v/d <= 0.25 per s, v <= 1.0 m/s, planning 0.6; forward axis; no narrowing, branch, bend or
capillary): cells in shear flow move at shear rate x distance from the wall `[F-048]` (time-mean about 370 per second).
Riding a few um above the wall (no cell-free gap drawn, `[F-055]`) the pod's true speed is a few mm/s; shown at 0.6 m/s at
RMAG 310,000 the slow-motion factor RK is in the low thousands (computed; label). Consequence the look must show, because
it is true: the wall slides backward under the pod, cells at the pod's height drift little, cells higher up overtake
slowly, cells lower down fall behind. Nothing pulses (B.2: one beat is minutes of shown time).

#### V.4.2 The pod (look of xr's lesson-wide rest frame)

Seen from inside, the pod must read as a red cell WITHOUT ever being seen from outside. Three cues carry it:

1. The RIM: the window (yaw +-44, elevation -27.8..+25) is framed by a thick, softly rounded torus band, the cell's rim,
   curving round the student at the sides and below; its lip at the window edge is a rolled, rounded edge (radius about
   4-6 cm) that catches a soft highlight, never a hard line or a bevel (xr's "rim line" is this lip).
2. The DIMPLE: above the window the membrane sags gently toward the centre as a shallow dome (the "brow"), and the floor
   dips the same way below the seat, so the inside height is least at the middle - the biconcave form felt from inside.
   The brow carries the lamp (D.14's hoop moves into it) and stays above +25 (UI-43 brow).
3. The MEMBRANE: one smooth, matte, seamless skin (OPEN-1: a red cell is smooth and matte), no panels, bolts, seams or
   graphics; a very faint low-frequency undulation (period about 0.3-0.5 m, from the resident noise texture, amplitude
   tiny), never a pattern that could read as text or a grid.

Colour and light: the D.1 single-cell palette, so the pod is the SAME colour as every red neighbour (honesty): RBC Thin
`#F0D8C5` where the membrane is thin (the brow's centre, the lip), shading to RBC Thick `#D4805A` where the rim is thick
(the sides and below). Not a deep red: the pod frame fills about 43 % of the view for the whole lesson, also in the bright
room, and a saturated red surround would tire the eyes, tint the room and fight the body for attention. "Translucent" is
faked on an OPAQUE surface: a wrap / transmission term lightens the thin lip and the brow toward the scene's key light
(in the room the skylight, in the ride the pod lamp seen through the membrane as a warm glow on the brow), and the thick
rim stays a step darker. Lit values: the lip about L* 88 (RBC Thin), the thick rim about L* 62 (RBC Thick), so the
window edge is a soft step against the room (L* 74-93, V.6), not a dark frame round a bright picture. Never blended (43 % of the view would be one more full layer; B.2: nothing
blended in the blood), never emissive, never animated, never pulsing.

Being opaque, the rim hides the wall in the near lower field during the ride, which is where vection is strongest.

What stays of D.14: every zone, the sill line at -27.8, the control bar, the UI shell, the cyan instrument accents (UI
only), the scale rod. Cockpit Graphite gives way to the membrane colours on the hull parts; the instruments keep their own
materials.

Badge (D-036 (4); xr UI-155: centre yaw +33, elevation -21.5, 3.5 degrees, on the pod frame at the bar's row on the right):
the school logo as a small flat enamel plate set INTO the membrane (flush, with a 3 mm rounded Cockpit Graphite rim so it
reads as a fitted badge, not a sticker), lit like the pod, matte, brightest channel <= 240/255, no glow, not a target;
present in every scene (the pod is always there). The logo is drawn at load into a 256 x 256 region of an existing UI /
cockpit atlas (no new file, no new asset row).

Wrong if: the pod is darker or redder than its neighbours without a label, glows, pulses, or is blended; it shows seams,
panels or graphics; the brow comes below +25; the badge moves with the head, sits in a UI zone or looks like a button.

#### V.4.3 The vessel interior for the ride (realistic endothelium, low contrast)

The same wall as Scenes 1-3 (D.5, `[F-035, F-036, F-037]`), magnified about 15 times further:

- Lining cells as long, flow-aligned tiles 9-15 m long and 3-9 m wide, seams not gaps (OPEN-6); each with a soft
  nuclear bulge about 3-4 m long, 1.5-2 m wide and 0.3-0.6 m high (a 1-2 um bulge, design value; `[F-035]` says only "a
  bulge"); cell borders as faint shallow seams. Wall Milk `#EDE6DA` lit, Wall Shade in its own shading (C.1).
- Glycocalyx `[F-036]`: thickness disputed, so NO layer with a thickness; only a faint soft sheen at grazing angles
  (the "faint glycocalyx sheen" of the look rules), never a fuzzy layer, never labelled with a number.
- LOW CONTRAST for vection (xr owns the limits; these are the look levers): albedo variation between cells at most
  about 4-5 %; seams darken at most about 5 %; the bulges read by broad shading only (no sharp rim); no feature smaller
  than about 0.5 m within 10 m of the eye (the large cell size helps: at 0.6 m/s one cell border passes every 15-25 s);
  the wall is hazed (B.2) so its far part dissolves; nothing on the wall twinkles (no sharp specular, the wet sheen
  broad as J.3); no motes, streaks or particles anywhere (RC-02, near optic flow); the opaque pod rim hides the wall in
  the near lower field.
- Where the wall is: below the pod (a stable ground plane, the head's natural reference), at the distance d that xr's
  v/d limit sets (UI-142: at 0.6 m/s, d of 3 m or more; art proposes 3-4 m, the pod about 1-1.5 cell widths above the
  wall), flat to the haze, constant along the ride (UI-141). UI-147's texture rules (xr) bind over these levers.
- Build: `Bio_Wall` with its resident textures, the cell pattern scaled by a uniform (about 15x the Scene 1 scale), the
  fine detail texture at a period of about 0.5-1 m, faded by distance; 0 new textures. Render confirms the existing
  tiles hold at this texel density (they should: the wall is meant to be soft).
- States the lesson may ride over (lesson-designer chooses; one look each): HEALTHY (as above); OVER THE PLAQUE: the
  wall rises as a very gentle slope (the plaque is a hill kilometres long at this scale; even a thin cap is 17-20 m
  thick, so no yellow shows through), the ride stops before the narrowing (UI-141), the lining disordered (rounder, unaligned cells, `[F-035, F-038]`), one or two white cells
  attached and flattened; AFTER THE STENT: struts as broad low metal bands about 28 m wide (90 um, OPEN-4 / D.13) under
  the flow, crossing the floor at the strut pattern's angle, matte steel, low contrast.

#### V.4.4 Neighbours

- Red cells: the D.1 cell (Evans-Fung, RBC Thin / Thick, wrap lighting, per-instance colour and size variance), 2.4 m
  across and TRULY thin (0.25 m **[CORRECTED: 0.40-0.43 m; rim 0.77-0.80 m]** at the centre, beside the stretched pod: X-38); near LOD (about 500-800 triangles, the dimple modelled) within about 12 m, the existing low disc beyond, haze
  from 3 m; slow tumbling (at most a few degrees per second); about 12-25 in view (density from RN; xr sets the nearest
  distance, art proposes 3 m or more from the eye and never crossing the pod).
- Platelets: pale lens discs 1.1 x 0.3 m, Platelet Grey, about 1 for every 15-20 red cells `[F-015]`, at every height
  `[F-056]`.
- One white cell at most, now and then `[F-015]`: Leuko Pearl, ruffled (D.3), 1.8-2.5 m (about a red cell's width,
  `[F-020]`), carried by the flow like the others (in the healthy artery it does not roll on the wall; over the plaque one
  may be attached, V.4.3). It may pass at the pod's height so the student sees it is no bigger than a red cell in the
  blood.
- No LDL beads, no fibrin, no plasma particles in the healthy ride (each is a separate step elsewhere).

#### V.4.5 Light in the ride

B.1 / B.2 exactly: the cockpit lamp (declared light, its strip note), the hemisphere fill (wall below = warm ground,
stream above = dim red sky), haze Plasma Amber near to Blood Haze far. The darkest tone stays at or above 13/255. The
ride is darker than the bright room by design (it is inside the body); the Glass Calm fade hides the change, and
exposure is set under the fade.

#### V.4.6 Cost notes (render rules)

Pod: the hull geometry of D.14 reshaped (render counts it; it replaces the capsule, so no net draw), membrane on the
cockpit's stock key with a baked gradient (0 new). Wall: `Bio_Wall`, as Scene 1. Neighbours: the existing
instanced cell programs and flow keys, counts within S1 (fewer cells, larger on screen: fill rate, not vertices, is the
cost to check). The pod frame covers about 43 % of the view, opaque (early depth: it saves wall fragments).

### V.5 Program, texture and geometry sharing (for quest-render-engineer's plan; render decides)

| Thing | Program (key) | New programs | Textures | Triangles (hyp.) | Draws |
|---|---|---|---|---|---|
| Room shell, cove, plinth, pedestal, logo | stock std + map (matte instance) | 0 | ONE room atlas 1,024^2 (5.33 MiB), replacing Atlas A + B (8.0 MiB) on this route | 4-8 k | 1 |
| Skylight panel | plain std, emissive uniform | 0 | 0 | < 0.1 k | 1 |
| Studio cove (L1, L2) | the room's std + map key (gradient strip in the atlas) | 0 | 0 | about 1 k | 1 |
| Body shell **[AMENDED: V.9.3]** + lungs, kidneys, rib arcs in the same mesh, at most 10 k | NEW `Bio_GlassShell` (transparent: three.js puts `opaque` in the program key, so it cannot share an opaque key); Fresnel alpha, key term, fog chunk | +1 | 0 | 4-6 k | 1 |
| Vessel tree **[AMENDED: V.9.1, V.9.8]** about 21 k triangles from a load-time sweep | PREFERRED: `Bio_HeartModel` with a uniform-gated "body vessel" band (no beat deformation, streak function from the shared cycle uniform, the offset clamp); FALLBACK: new `Bio_BodyVessels` (+1) | 0 (+1 fallback) | 0 | 8-12 k | 1 |
| Heart in the body (1x) and at L1 (3x) | `Bio_HeartModel`, a third material instance, shared E-003 geometry and maps; `uVesselBlood` uniform | 0 | 0 (E-003 maps resident) | 12 k (shared) | 1 |
| Pod (the cockpit hull reshaped, xr UI-149) | the cockpit's stock std key, membrane gradient from vertex colour or a small region of an existing atlas; transmission faked by the painted gradient and the hemisphere fill (the red-cell program over 43 % of the view is NOT proposed: fill cost) | 0 | resident noise or none | replaces the hull (render counts) | 0 net |
| Ride wall, neighbours | `Bio_Wall`, `Bio_Cell_*` flow keys | 0 | resident | as Scene 1 | as Scene 1 |
| Logo badge | the UI plate / cockpit key with the logo in a 256^2 atlas region | 0 | 0 new files | < 0.1 k | 1 (0 if merged with a cockpit plate) |
| Locator ring | as K.3.2 | 0 | 0 | - | - |

Totals at L0 (proposal): +1 program (`Bio_GlassShell`), textures -2.67 MiB against Update 01, about 30-38 k triangles
per eye for room + body + heart before the cockpit and UI, 5 draws for the exhibits. Retirements render may count:
the table, stands and shelf (geometry), Atlas B, the satin room instance. If one program must be saved, the reserve
lever is to draw the shell through an existing transparent program generalised by a uniform (render to name one; the
instanced, additive `Bio_LDL_Halo` is the nearest relative). Putting the pod on `Bio_GlassShell` is NOT a lever: the
pod must stay opaque (V.4.2).

### V.6 New palette rows and colour-blind check

| Name | sRGB hex | Used for | Class |
|---|---|---|---|
| Body Frost | `#F2EFEA` | the body shell (alpha by Fresnel) | MATERIAL (declared see-through, X-34) |
| Flow Fleck | `#E0483A` | streaks in arteries | DIAGRAM (X-36) |
| Vein Fleck | `#7E3346` | streaks in veins (hue 345, B/R 0.56: inside F-010's plum rule) | DIAGRAM (X-36) |
| Room Warm White, Floor Pale Ash, Backdrop Sage / Stone / Powder, Plinth Chalk, Mount Sage, Skylight Diffuser, Room Mist | V.1.4 | the room | MATERIAL |
| (reused) Blood Scarlet, Vein Plum | C.1, K.3.3 | blood in arteries / veins | REAL `[F-010]` |

Computed pairs (C.4 method: Machado 2009 at full severity in linear RGB, CIE Lab 1976; dE normal / protan / deutan; dL;
script run 2026-12-07 by this agent, not a test with viewers):

| Pair | dE; dL | Second cue that carries it |
|---|---|---|
| Body Frost - Backdrop Sage | 22 / 20 / 21; 21 | value alone (the rim is lighter for everyone); Stone gives 17 / 17 / 16; 16, Powder 22 / 20 / 22; 18 |
| Blood Scarlet - Backdrop Sage | 80 / 52 / 53; 37 | none needed |
| Vein Plum - Backdrop Sage | 62 / 56 / 50; 52 | none needed |
| Blood Scarlet - Vein Plum | 47 / 30 / 41; 15 | veins larger, darker and paired beside arteries; flow direction opposite; the deep veins lie behind (V.2.4) |
| Flow Fleck - Blood Scarlet | 17 / 16 / 17; 16 | motion |
| Vein Fleck - Vein Plum | 14 / 10 / 11; 11 | motion; intentionally quieter than the arterial streaks |
| Myocardium - Backdrop Sage | 61 / 45 / 44; 38 | none needed |
| Myocardium - Blood Scarlet | 23 / 10 / 15; 1 | never confused in use: the tree leaves the heart as tubes; the heart is a mass with fat |
| Room Warm White - Backdrop Sage | 21 / 19 / 20; 19 | a soft step on purpose (low contrast round the body) |
| Pod membrane (RBC Thick) - Blood Haze | 37 / 37 / 33; 34 | the frame near, the haze far |
| Pod membrane: RBC Thick - Room Warm White; RBC Thin (lip) - Room Warm White | 52 / 44 / 44; 31 and 11 / 10 / 11; 5 | the thick rim is a clear but soft frame; the lip that meets the room's view is close to the walls in value, so the window edge is gentle |
| Logo navy field (about `#46536B`) - Room Warm White | 61 / 60 / 62; 58 | the one strong contrast in the room, kept off-axis (V.1.6) |

### V.7 References (look only; links, licence with each; nothing copied, traced or downloaded)

| Id | What | Link | Licence | For |
|---|---|---|---|---|
| V-R1 | OpenStax A and P 2e, 20.5 Circulatory Pathways (systemic arteries figure 20.24, aorta 20.25, veins) | https://openstax.org/books/anatomy-and-physiology-2e/pages/20-5-circulatory-pathways | CC BY 4.0 (look only; nothing copied) | V.2.4 tree layout and names |
| V-R2 | OpenStax A and P 2e, 19.1 Heart Anatomy (position of the heart in the chest) | https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy | CC BY 4.0 | V.2.5 place |
| V-R3 | Deutsches Hygiene-Museum Dresden, "Transparent Man" (1930), the classic see-through standing body | https://dhmd.de/en/about-us/the-museum/history | museum page: look only | V.2.2 pose and the "glass body" idea (we draw only heart and vessels) |
| V-R4 | R1 endothelium SEM rows (D.5) and F-035 sources | see R1 "Assets and licences" | as listed there | V.4.3 |
| V-R5 | The Evans-Fung shape as in F-002 | F-002 sources | journal / arXiv: look only | V.4.1, V.4.2 |
| V-R6 | YouTube film "Recognizing a heart attack \| 3D Animation" (channel Dr. Paulien Moyaert; named by the owner 2026-12-10) | YouTube, by that title (link from the owner; not re-checked here) | all rights reserved: ideas only, described in words; nothing copied, traced, embedded or committed | V.12.4 |

The board of high-end "glass body" medical renders that a teenager would compare this with is open (V.8-7); none is
needed to build, only for the side-by-side sheet.

### V.8 Open questions (for the coordinator to route)

1. (owner, on the sheet) Cove colour: Sage (default), Stone or Powder (V.1.4). **[CLOSED: D-038 Powder]**
2. **[CLOSED: bio R-10 (d)]** in the body every vessel shows its blood (`uVesselBlood` 1). (biomedical-content-expert) "Vessels show their blood" at L0 / L1: the great-vessel stubs and the coronary arteries
   on the heart turn to blood colour via `uVesselBlood` (pulmonary trunk plum, pulmonary veins red), or they keep their
   wall colours (V.2.3, V.2.4). Wording of X-34 and X-35.
3. **[CLOSED: bio R-10, R-11, R-12]** (biomedical-content-expert) Vessel list and calibres of V.2.4 (only the aorta and pulmonary trunk have a row,
   F-179); omit the visceral branches or show short stubs; the heart's place and level in the chest (V.2.5); body height.
4. **[CLOSED: bio R-2, R-3; open part in V.9.11]** (biomedical-content-expert, then xr) Flow variant A (beat pulses) or B (continuous surging stream, recommended);
   design speeds per vessel; real time at L1 or a slowed L1 with a time label (V.2.6).
5. **[CLOSED: bio R-6, R-7, R-9]** (biomedical-content-expert, owner) The pod: a red cell's outline stretched in thickness to hold the seat (X-38) -
   acceptable with a label, and in which words? Its colour: D.1's pale red-orange (honest, the same as every
   neighbour, calm over 43 % of the view) or the deeper RBC Tint fallback with label X-04 (V.4.2). The ride height
   above the wall (no cell-free gap, F-055). RMAG about 310,000 at 2.4 m (xr says "about 300,000").
6. (xr-interaction-engineer) Applied from J.16: plinth 0.13 m, logo, badge, pod = cockpit, v/d. Still open: whether the
   ankles clear the sill at 0.13 m or the legs fade (art prefers no fade, V.1.5); the pod's inside height and brow shape
   (V.4.2) inside UI-149; the wall distance d for the ride (art proposes 3-4 m, V.4.3); UI-147's wall texture rules
   against the look levers of V.4.3.
7. (realism-researcher, optional) A look-only reference board of medical "glass body" animation and of the vascular
   tree as high-end renders, for the side-by-side sheet (V.7).
8. (quest-render-engineer) `Bio_GlassShell` as the one new program; the vessel tree as a band of `Bio_HeartModel`;
   the L1 shell covering about a third of the view as one blended layer; one room atlas instead of two; body GLB bytes.
9. (lesson-designer) Which levels and rides exist (L1-a or L1-b, which ride states of V.4.3), and whether X-38 is said
   on screen or only in the teacher guide.

### V.9 Amendment 1: the heart in situ (D-040; D-037, D-038, D-039; bio round 2)

Written 2026-12-07 23:11 +0800 by cell-lookdev-artist. Inputs read: D-036..D-040; `docs/reviews/bio-2026-12-07-V02-round2.md`
(S-1, S-2, S-4, R-2..R-4, R-10..R-12) and FACTS F-010, F-189, F-195, F-198..F-205 with their round 2 clauses;
`docs/reviews/render-2026-12-07-V02-budget.md` (V-C1, V-R3, V-D1..V-D5, part 5); `docs/reviews/xr-2026-12-07-V02-layout.md`
and UI_RULES UI-19, UI-80, UI-151..UI-156; R13 (MakeHuman CC0, allowed with conditions); K.3.2, K.3.5, K.3.6, D.14.

Look reference: the owner's SciePro short "Watch as a Heart Attack unfolds!" is LOOK-ONLY and copyrighted. Nothing is
copied, traced, colour-picked, frame-grabbed into the repository or framed shot-for-shot. It informs only four qualities:
a dense, hierarchical vascular tree round the heart in situ; faint frosted skin and rib outlines; a vivid, central heart;
an ECG on a monitor. Its black background is NOT taken (V.9.4.3). Every number below is a design value (hyp.) until the
side-by-side sheet and the device checks exist. Owners as in V: xr every distance, angle and speed; render programs,
bytes, draws and the blended share; bio every claim, colour that claims to be real, and label; lesson which steps use
which level.

#### V.9.0 What this amendment changes

| Item | Round 1 (V.0-V.8) | Now |
|---|---|---|
| Heart stages | L1-a chest at 3x (recommended) or L1-b two hearts; bio S-4 then ruled "large heart alone in the cove" | ONE heart for the whole story, the in-body heart (D-040 (1)): L0 body, L1 chest in situ, L2 the LAD on the in-body heart, then cutaway and ride (V.9.4). No separate large heart, no two-heart comparison on route V |
| Inside the body | heart and large vessels only; no skeleton, no organs | heart; dense three-tier tree (V.9.1); two lungs as frosted outlines (REQUIRED, bio R-10 (a)); two faint kidney outlines (recommended, R-10 (b)); faint FRONT rib arcs (V.9.2). Still no skull, spine, pelvis, limb bones, brain, liver or gut detail |
| Vessel count | about 40 arterial + 35 venous segments, "not a tangle" | about 266 authored segments + about 400 seeded twigs, about 21 k triangles; read by a value and width hierarchy |
| Vessel source | swept in Blender, inside the GLB | a centreline TABLE swept at load (D-037 (5), V-D5); body.py authors and exports it |
| Skin source | SDF capsules | MakeHuman hm08 CC0 base (D-039, R13), remeshed and decimated by `tools/blender/body.py`; SDF body = fallback |
| Flow | variant A or B | variant B REQUIRED, plus the pulse light at real speed (V.9.5) |
| Backdrop | Sage | Powder `#AEBFCC` (D-038); cove, mount and fade colour follow (V.9.4.4) |
| Monitor | needle + flow bar ("never trace") | ECG trace + flow bar on route V (V.9.6), pending bio's row and lesson's word |
| Blocked state | on the large heart alone; the body's heart always healthy (bio V-17) | on the in-body heart at L1 and L2, supply overlay, ramps, never an instant colour change (V.9.7); bio re-rules the "what if" frame (D-040 (2)) |

#### V.9.1 The vascular tree in situ: density and hierarchy

In one sentence: from the seat the body reads as a red-and-plum tree that is densest round the heart, in the lungs, the
neck and the shoulders, thinner down the arms and sparse in the legs; trunks dark, saturated and continuous, branches a
step lighter and thinner, the finest twigs lightest and ending in a soft pale spot - an aerial perspective INSIDE the body
that leads the eye to the heart.

Rules that bind every tier: arteries red, veins dark plum, never blue or violet `[F-010]`; in the neck and limbs every
artery runs beside its vein `[F-198 (2)]`; the loop is closed: an artery never ends alone, it and its vein end in the SAME
small fade spot `[F-198 (1), bio R-10 (c)]`; no artery joins a vein; the coronaries leave the aortic root `[F-198 (4)]`
(they are on the E-003 heart, `uVesselBlood` 1, R-10 (d)); a vessel is never drawn wider than one that is wider in the
body, equal allowed at the floor `[F-199 order rule]`; no vessel crosses the FRONT of the face (eyes, nose, mouth zone):
head branches run at the sides and the back of the head only, so the head never reads as a "veined face".

| Tier | What (placement anatomy-true; names are teacher guide only, G-191..G-193) | Source | Sides / max ring spacing | Drawn width floor (at the level's eye distance) | Colour artery / vein | Streaks / pulse light |
|---|---|---|---|---|---|---|
| T1 trunks (F-198, calibres F-199 incl. R-11) | aorta (root, arch, thoracic, abdominal); brachiocephalic trunk; common, internal, external carotids; subclavian -> axillary -> brachial -> radial / ulnar; common iliac -> external iliac -> femoral -> popliteal -> tibials. Venae cavae (IVC 20-22 mm); brachiocephalic, internal jugular, subclavian, axillary, brachial, basilic, cephalic veins; iliac, femoral, popliteal veins, great saphenous. Pulmonary trunk, right and left pulmonary arteries, four pulmonary veins. Renal artery and vein pairs; one gut trunk pair into haze (R-10 (b)) | table | 12 / 3 cm (aorta, venae cavae, pulmonary trunk); 8 / 3 cm (neck, chest, arms); 6 / 4 cm (abdomen, legs) | max(true x M, 0.20 degree: 7 mm at 2 m, 3 px) | Blood Scarlet `#A8201A` / Vein Plum `#57232F` (REAL) | streaks full; pulse light in all T1 arteries incl. the pulmonary arteries (R-4) |
| T2 branches | chest: intercostal pairs in rib spaces 2-7 on each side (front and side arcs only; they echo the ribs), internal thoracic pairs beside the breastbone; lungs: lobar (3 right, 2 left) and about 10 segmental branches per lung, arteries and veins; neck and head: vertebral, thyroid, the external carotid's side branches (facial at the jaw angle only, temporal, occipital) with their veins, external jugular; shoulders and arms: thoracoacromial, lateral thoracic, subscapular, circumflex, deep brachial, elbow and forearm muscle branches; abdomen: renal branches into the kidney outlines; legs: deep femoral, circumflex, knee branches | table | 6 / 3 cm (5 sides for the thinnest) | max(true x M, 0.15 degree: 5.2 mm at 2 m, 2.3 px; UI-80) | Branch Scarlet `#B2382C` / Branch Plum `#66293A` (DIAGRAM step, X-34) | streaks at 0.6 of T1 strength; pulse light fading along s, gone before T3 |
| T3 twigs | short tapered twigs, 3-6 cm of body length, always an artery + vein PAIR from paired parents ending in one shared fade spot. In the lungs the plum pulmonary-artery twig and the red pulmonary-vein twig meet in the same spot under the lung's frosted layer: the colour turns there (F-206, R-10 (a)) | seeded generator at load (per-parent density, side and length rules, about 0.4 kB; fixed seed, every headset draws the same tree) | 5 / 2 segments + tip | 0.15 degree and NEVER thinner: a twig ends by fading in COLOUR to Network Mist over its last 2 cm, not by tapering below the floor (a sub-floor taper shimmers) | Twig Scarlet `#BE5646` / Twig Plum `#7A3447` | none (2-3 px streaks shimmer) |

Fade target: Network Mist `#EADFDB` (warm pale rose-white), never the backdrop colour. Computed: Twig Plum fading to Network
Mist passes hue 346 -> 350 -> 355 (rose); fading to Powder would pass hue 323 and 260 (violet, then blue) - a violet vein
end is wrong under F-010. The fade spot reads as a tiny pale mist at the end of the pair: the "fine network" (Simplification
50), the same tone as the lung haze.

Counts and triangles (design; render allowance 25 k in the 15-30 k range, one draw on `Bio_HeartModel`, V-C1):

| Region | T1 + T2 segments (table) | T3 twig pairs | Triangles (about) | Share |
|---|---|---|---|---|
| Chest, great vessels, lungs | 30 + 80 | 95 (60 in the lungs, 35 chest wall and shoulders) | 8.0 k | 39 % |
| Neck and head (sides and back of the head only) | 12 + 24 | 20 | 2.0 k | 10 % |
| Arms, both | 26 + 36 | 50 | 5.7 k | 28 % |
| Abdomen and pelvis | 10 + 10 | 10 | 1.0 k | 5 % |
| Legs, both | 18 + 20 | 25 | 3.4 k | 16 % |
| Joins and tips | - | - | 0.5 k | 2 % |
| Total | about 96 + 170 = 266 segments, about 700 control points | 200 pairs (400 twigs) | about 20.6 k (4.4 k under the allowance, kept as the sheet's tuning margin) | |

Where the density goes, and why: (1) chest and lungs: the heart's surroundings are the subject, the small circulation must
read (R-10 (a)), and density round the heart makes it the visual centre; (2) neck, shoulders, arms: in the forward view,
clear of every UI band, and the student's own pulse is at the wrist (F-202); (3) legs sparse: xr's band table puts the
caption over the hips and hands, the strip over the knees, the bar over the shins; nothing the lesson asks is there;
(4) abdomen sparse: the clean aorta is accepted (V.note.2), with kidney and gut stubs into haze.

Data and sweep (D-037 (5), V-D5): about 700 points x 7 B (three int16 in mm, body frame; one uint8 log radius) + 266
segment headers x 6 B (parent, position on the parent, kind, tier, end spot) = about 6.5 kB raw, about 8.7 kB base64,
inside render's 8-12 kB; sweep and twig generator about 4-6 kB of code. Catmull-Rom between points; rings added on
curvature up to the tier's spacing; parallel-transport frames (no twist); a branch starts 2 mm inside its parent with the
parent's tangent blended over 1 cm (no visible kink, no collar). Per-vertex: band code (tier, artery / vein / pulmonary),
arc length s (arteries from the heart outward, veins from the periphery inward), radius share, the centreline offset
(direction x true radius) for the clamp, and the twig fade weight (render picks the channel). The clamp is in the vertex
shader: drawn radius = max(true radius x M, tan(floor / 2) x eye distance of the vertex), then clamped to the parent's
drawn radius at the join.

Authoring: `tools/blender/body.py` places the centrelines on anatomical landmarks of the FITTED MakeHuman body (clavicle,
sternal angle, costal margin, elbow, wrist, iliac crest, knee, ankle), imports `heart.py` for the E-003 great-vessel ends
(the tree starts 3 mm inside each), and writes the table as a generated JS module that is never edited by hand. The table
is project-made (no row needed); the GLB row is in ASSETS.md.

Wrong if: a tangle of equally dark lines; a vessel blue, violet or black; an artery or a twig ending alone; a vessel
crossing the face; legs as dense as the arms; twigs shimmering or tapering to nothing; a visible kink or collar at a branch.

#### V.9.2 Faint rib outlines (never a skeleton)

- What: the FRONT and SIDE arcs of ribs 2-9 on both sides (8 pairs), from about the mid-axillary line round to the end of
  the bony rib, and their costal cartilages to the breastbone's edge at half strength (they form the costal arch). Not
  drawn: rib 1 (under the clavicle), ribs 10-12, the back halves of the ribs, the breastbone's body, the clavicles, the
  spine, the skull, the pelvis, any limb bone.
- How (chosen): thin GLASS RODS inside the one blended shell mesh, on `Bio_GlassShell`: 4-6 sides, 8-10 mm across (a rib
  is 10-15 mm wide: drawn thinner, never thicker), Fresnel-only alpha (0 facing the eye, peak 0.20 at grazing on the bony
  arc, 0.10 on the cartilage), colour Body Frost. A rod therefore reads as one or two fine light lines, an etched outline,
  like the skin's own rim at a smaller scale. No ivory, no bone shading, no fill: ivory and shading are what make a
  skeleton.
- Rejected: opaque pale lines on the tree's program (a solid pale line reads as bone); a texture on the skin (crawl
  risk, a new texture).
- Place: anatomically sloped (down and forward), 1-2 cm under the skin, fitted to the MakeHuman torso. The arcs cross IN
  FRONT of the heart, as in life (the heart lies behind the 3rd-5th cartilages, F-201); at alpha 0.20 or less the heart
  stays fully readable through them.
- Levels: drawn at L0 and L1; hidden at L2 ("the chest wall drawn away", X-34) by the mesh's draw range, set under the
  fade (V.9.3 order). Still: never moves, never breathes.
- Cost: about 16 rods x 80 triangles = about 1.3 k inside the shell mesh, 0 draws, 0 programs; blended area under 0.3 %
  of the eye buffer at L0, about 2-3 % at L1.
- Wrong if: the ribs read as bones (solid, ivory, shaded) or as a cage that hides the heart; the back of the cage, a
  spine or a skull shows; a rod twinkles at 2 m (then: rods 12 mm, grazing peak 0.15; the sheet decides).

#### V.9.3 The lungs (REQUIRED, bio R-10 (a)) and the kidneys (recommended, R-10 (b))

- Lungs, form: two lungs in true outline: apex 2-3 cm above the clavicle, base on the diaphragm dome (the right a little
  higher), the outer surface following the ribs, the inner surface hugging the heart, the LEFT lung's cardiac notch round
  the apex side, the hilum where the pulmonary arteries enter and the pulmonary veins leave. One smooth surface each: no
  lobes, fissures, airways, alveolar pattern or noise (crawl). The heart sits between them, in the middle of the chest
  `[F-201]`.
- Shading: `Bio_GlassShell`, the same mesh as the skin, a per-vertex region value selects colour and alpha: Lung Frost
  `#F0DEDA` (warm pale rose; dE 7 from Body Frost, a tint, not a new object colour), facing alpha 0.08 (above the skin's
  0.05: the "fine haze" of R-10 (a)), rim 0.30 (below the skin's 0.50). The lung's facing layer mutes the pulmonary twigs
  under it a little: that IS the haze in which the colour turns.
- Colour turn: pulmonary arteries plum (oxygen-poor) enter the lungs and branch (T2); their T3 twigs meet red
  pulmonary-vein twigs in shared Network Mist spots; the pulmonary veins leave red to the left atrium. The pulse light runs
  in the pulmonary arteries (R-4) and fades before the twigs; never in the pulmonary veins.
- Kidneys: two faint bean outlines at about T12-L3 (Lung Frost colour, facing 0.06, rim 0.25), where the renal pairs end;
  about 200 triangles each. The gut has no outline: its trunk pair ends in a fade spot. No brain outline (allowed by
  F-198 (3), not taken: an outline over the head adds a skull read and the head vessels already end in fade spots).
- Order inside the ONE blended mesh `Body_Skin` (index order = draw order; FrontSide; depth write off): lungs, kidneys,
  ribs, skin. Back-to-front holds for the frontal view, and one `drawRange` switch, set under a complete fade (0 uploads),
  selects: L0 and L1 everything; L2 the lungs only.
- Cost: lungs 2 x 0.6-0.75 k, kidneys 0.4 k, ribs 1.3 k, skin 6-7 k = about 9.5-10 k triangles: at the top of render's
  10 k skin block (if over, the skin's flat front gives way first; the silhouette keeps its triangles). Blended share,
  for render's V-R3 test (the lungs must be counted): a second layer over about 1 % of the eye buffer at L0, about 8-12 %
  at L1 (inside the skin), about 10-15 % alone at L2.
- Wrong if: the lungs read as pink solid organs, balloons or sponges; they hide the heart; fissures, airways or texture
  appear; the colour turns anywhere but in the lungs' haze; the lungs move (no breathing: still, RC-02).

#### V.9.4 The levels, all in the body: framing, backdrop, contrast

##### V.9.4.1 The levels (design values; xr rules every distance and the factors, the build computes the strip values)

| Level | Factor (strip) | Setting | Heart centre from E | What fills the window (yaw +-44, elevation -27.8..+25; zone W -21..+21, -3..+17) | Shell draw range | Cue to the next level |
|---|---|---|---|---|---|---|
| L0 Body | «1×» | bright room, Powder cove | about 2.1 m (body front 2.0 m, xr UI-151); heart at +3.9 | the whole standing body; the heart 12 cm, about 52 px, the darkest saturated mass at the centre of the densest part of the tree; lungs faint rose either side; rib arcs faint; neck, arms and head branches round it | all | dashed UI Cyan locator ring round the heart (V.3.1 rule: round the spot, about 16 cm, just in front of the chest outline) |
| L1 Chest in situ | «2.5×» (design) | studio cove, Powder | about 2.0 m, at about +7 (grown upwards, xr UI-153 direction rule) | the heart 30 cm (8.6 degrees, about 130 px) with the aortic arch, the pulmonary trunk and the venae cavae; the lungs' outlines from about +17 down to about -1.5, filling the sides; shoulders at about +-14 degrees, the arm vessels leaving the frame at the shoulders and down the upper arms at +-16-20; the neck vessels running out of the window's top (the window's top edge cuts the neck below the jaw: no face in view); rib arcs and intercostal pairs crossing the chest; the coronaries now resolve (3.5 mm x 2.5 = about 4 px) | all | the locator ring round the plaque spot on the LAD of the in-body heart (K.3.2 rules) |
| L2 The LAD on the in-body heart | «5×» (design) | studio cove, Powder | about 2.1 m (front surface about 1.95 m), at about +7 | the front of the heart, 60 cm tall (about 16 degrees, elevation about -1 to +15, inside W): the LAD as a red blood column (16.5 mm, about 0.5 degree, 7 px) in the front groove from under the left auricle to the apex with its diagonal branches, the cardiac veins plum beside them, the aortic root and the pulmonary trunk above; the lungs' inner outlines at the sides (yaw about +-12..25), frosted; skin and ribs drawn away | lungs only | the locator ring round the plaque spot; the blocked state lives here (V.9.7) |
| L3 Cutaway | «40×» (K.2) | studio cove, Powder | the cutaway at 1.55 m (K.2.1) | K.2 unchanged: "a piece of this LAD, cut open"; its spot is where L2's ring was | hidden | K.2 / lesson |
| L4 Ride | «{M}×» | inside the LAD | - | V.4 unchanged | hidden | - |

Arithmetic behind the factors (xr checks): at 2.5x and 2.0 m the shoulders sit at about +-14 degrees and the chin about
+28 (out of the window), so the chest, the lungs, the arm roots and the neck are framed without a face. At 2.5x the
chest's front skin is about 0.2 m in front of the heart's centre: about 1.8 m from E, render's nearest-shell floor (V-R3);
a nearer heart needs a smaller factor. At 5x the beat's return would peak at about 12.9 deg/s with F-194's 10 % base
descent (K.3.5 scaled: 9 deg/s x 60/36 x 1.8/2.1), over UI-19's 12, so at L2 the base descent is UNDERSTATED to 8 %
(about 10.3 deg/s; F-194 allows down to about 6 %, never more). The L1 beat (about 6.8 deg/s) needs no change. The
magnification steps (2.5, then 2) read as "closer" each time; the heart keeps its direction within xr's 4 degrees.

Bio's S-4 / R-10 (e) objection (the grandfather's states drawn inside a body) is superseded by D-040 (2); bio re-rules how
the "what if" frame is said for a generic model body (V.9.11). Art keeps the body anonymous: no face detail, the head out
of view at L1 and L2.

##### V.9.4.2 Frame rules at every level

- The heart is the most saturated warm mass, at the centre, and nothing opaque crosses it; only the faint rib arcs (L0,
  L1), the lungs' edges (all levels) and the locator ring lie over it.
- Density falls off away from the heart (V.9.1 tiers), so the frame's visual weight is central at every level.
- No vessel ends at the window edge as a cut: they run out of the window (the body continues) or end in a fade spot.
- At L1 the skin's blended share is render's V-R3 test (at most 40 %; estimate 15-25 % at 2.5x, lungs counted separately);
  at L2 only the lungs blend (estimate 10-15 %).

##### V.9.4.3 Contrast in a bright room (the reference uses black; we keep the bright room)

In the reference the vessels glow on black: contrast by light. Here the vessels are DARK lines on a mid-light ground
(Powder, L* 76): contrast by value and hue, like a fine anatomical plate on paper, and the "glow" lives INSIDE each tube.
Computed (C.4 method; dE normal / protan / deutan; dL):

1. Value carries the tree for every viewer: Blood Scarlet on Powder 84 / 60 / 63, dL 40; Vein Plum on Powder 63 / 59 / 55,
   dL 55. No hue is needed to see the tree.
2. Hierarchy by value, not by count: T1 L* 37 / 22, T2 L* 42 / 26, T3 L* 50 / 32 (artery / vein); on Powder T2 76 / 54 /
   57 and 61 / 55 / 50, T3 64 / 44 / 49 and 58 / 49 / 45. The tree gets lighter and thinner away from the heart, so the
   darkest, most saturated mass is the heart and the great vessels, and a dense tree does not read as a dirty tangle.
3. Hue: red and plum against a cool grey-blue are near-complementary, so the saturation reads at once.
4. Glow on a light ground: streaks and the pulse light are LIGHTER than their tube (Flow Fleck L* 53 inside L* 37-42; dE
   16-17 against T1 and T2), a light-in-dark contrast inside each tube that does not depend on the background.
5. Two layers by value: the outlines (skin rim, Body Frost, dL 18 above Powder; lungs, Lung Frost, dL 13; rib arcs) are
   LIGHT lines on the mid ground, the vessels DARK lines: they never merge.
6. Area: the tree covers under 1.5 % of the view at L0 and about 6-8 % with the heart at L1, so the room's mean (V.1.3)
   does not move and the eye does not re-adapt between levels.
7. No black: nothing below L* 20 except the logo's navy field; every vessel is lit by the key and the fill, never a black
   silhouette.
8. Optional lever (sheet only, not default): the cove 3-5 % darker behind the torso in a broad gradient (Michelson at most
   0.03, inside UI-156) if the skin rim needs more lift.

##### V.9.4.4 Powder in the rest of part V (D-038)

- Cove (V.3.3): Backdrop Powder at and below eye level, grading to Room Warm White overhead (same atlas strip).
- Mount Powder `#94A2AD` (dE 11 below Powder) replaces Mount Sage for the cutaway's pedestal stem: the post nearly vanishes.
- Fade colour L0 <-> L1 <-> L2: Room Mist `#DAD6CE` as the start value; in Wave B it is set to the measured mean of the L0
  and L1 forward views (one constant), so neither fade pumps brightness. L2 <-> L3 and the ride keep V.3.2's rules.
- The teacher guide keeps "blue for veins is only a textbook code" (D-038): no blue appears inside the body.

#### V.9.5 Flow and the pulse light (bio R-2, R-3, R-4; F-204, F-205)

- Variant B, REQUIRED: continuous streaks (V.2.6 B) in every T1 and T2 vessel, all the time; arteries surge with each beat
  and never run backward; veins slower and steady; no streaks in T3 (their fade spots stand for the slow fine network).
- Speeds: L0 at REAL speed: means of about 10-20 cm/s in the large vessels (F-204) = about 3-6 deg/s at 2 m. The systolic
  surge is capped at xr's 10 deg/s (0.35 m/s at 2 m, UI-152): the real aortic peak (about 1.4 m/s) is drawn gentler.
  L1 (2.5x): the same real time moves 2.5x faster in the view; the aortic mean is about 7 deg/s and the surge is cut by
  the cap (bio R-2: real time at L1 is acceptable; a slowed L1 needs a time label). L2 (5x): the LAD's 13.9 cm/s
  (F-042) is about 0.7 m/s, about 20 deg/s: over the cap; L2 needs streaks at about half speed with a label, or a time
  label for the level (V.9.11 (2)).
- Pulse light, at REAL speed (bio R-3 default, the owner's brief): at the start of each ventricular squeeze a soft
  brightening leaves BOTH the aortic root and the pulmonary trunk (R-4) and runs out through the arteries only, at about
  6-7 m/s (F-204: pulse wave velocity 6.2 m/s under 30), head to feet in about 0.2 s; it fades with s and ends before the
  twigs; never in veins, pulmonary veins, twigs, the lung haze or round the loop. Form: NOT a band (a band at about 200
  deg/s is a streak and a flicker) but a long, soft cosine envelope about 0.6-0.8 m along the vessel, so each point
  brightens and dims over about 0.1-0.15 s; lift at most +30 % of the tube's lit luminance (UI-152), in Flow Fleck; at
  most about 1-2 % of the view brightens at once (UI-152 allows 5 %). It reads as "the arteries throb outward from the
  heart with each beat". 1.17 Hz at 70 per minute, 1.67 Hz at 100: below the 3 Hz flash range; no full-field change.
- Conflict to rule: xr UI-152 says the pressure wave is NOT drawn as a moving glow at life size; bio R-3 and the owner
  want real speed. The envelope above is the softest form at real speed; xr re-rules UI-152 for it; if it flickers on the
  headset, bio's fallback is no slower than 3 m/s with «Цохилтыг удаашруулж зурсан.» The 1 m/s band stays rejected.
- Labels: V.note.1a (the light is the pulse), V.note.1b (streaks show the flow); X-35 while any visible vessel is clamped.
- One clock: the shared phase object drives heart, pulse light, surge, ECG (V.9.6) and the heartbeat sound.
- Calm view: streaks freeze in place; the pulse envelope fades out over 0.25 s (a light frozen mid-body would read as a
  stuck blob); leaving Calm view resumes from the frozen state with the next beat.

#### V.9.6 The ECG on the monitor (D-040; amends D.14 on route V)

- Where: `Cockpit_Monitor` in zone M (yaw 22-30 on the read-out side, elevation +6 to -2.5), unchanged place, Panel Ink
  face, opaque, unlit, not tone-mapped (UI-33, UI-156: the bright room never reaches into a panel). The ECG replaces the
  needle (`Cockpit_HeartGauge`) in the upper part of the face (about 8 x 3.5 degrees); the flow bar stays below it. Still
  no word and no digit on the face.
- Shape: one generic lead, normal rhythm: small P, flat PR, sharp narrow QRS (small Q, tall R, small S), flat ST at the
  baseline, broad T, flat TP. R height at most 3 degrees (D.14's needle travel), baseline at 40 % of the strip. Timing
  against the one clock (K.3.5, design values, bio row needed): P about 160 ms before the first sound, R about 40 ms before
  it (electrical before mechanical), T peak about 250 ms after it, T ending near the second sound.
- Sweep: left to right, a small erase gap (about 0.4 degree) ahead of a head dot (0.3 degree), the trace otherwise
  constant in brightness; no glow, no trailing fade, no flash, no beep tied to the picture (sound designer owns sound).
- Build, 0 new programs and 0 uploads: the x axis is in BEATS, not seconds: the static trace holds 3 identical complexes
  (3 beats per sweep), so a rate change (70 -> 100 on the stairs) changes only the sweep speed; the head dot's height is
  the template evaluated on the CPU from the shared phase and set as a position (a matrix, like the old needle, no buffer
  write); the gap is a Panel Ink quad moved by a matrix. Trace on the monitor's existing UI line / plate key (render
  confirms the key). If bio wants complexes that close up at 100 per minute, a second static trace in the same geometry
  is selected by draw range at a sweep wrap (still 0 uploads).
- Line: at least 0.15 degree wide (UI-80); about 0.2 recommended.
- Colour: UI Cyan `#62D6E8` on Panel Ink (10.3:1), DEFAULT. Green is not used by default: cyan is the lesson's one
  instrument colour (C.3) and a second instrument colour is one more code for students to learn. A green trace (the
  hospital convention the reference shows) is allowed ONLY as an owner choice and only on this face: Monitor Green
  `#74D98F` (10.1:1 on Panel Ink; against UI Cyan dE 50 / 48 / 46 but dL 1, so the two differ by hue only), with its own
  paused tone (to compute) and never on any world object or overlay (C rule "nothing green", UI-80, UI-82).
- PAUSED drawing (D.14 unchanged): trace, gap and dot frozen where they are, recoloured to Monitor Paused `#3B7884` by the
  colour uniform, under the two pause bars. A pause never shows a flat line `[F-164]`.
- States: by default the trace stays a normal rhythm in every state, including the blockage (the heart keeps beating,
  F-164), and is labelled as a drawn model, not a measurement (X-40). Option for bio only: a raised ST segment in the
  blocked state (true of an anterior heart attack in the leads that face it; needs a FACTS row and a line, and a second
  static trace). Never an arrhythmia, a flat line, a chaotic trace or an alarm look.
- D.14's word rule ("needle everywhere, never trace") is superseded on route V: the word is lesson's and bio's
  («зүрхний цахилгаан бичлэг» or another GLOSSARY term; V.9.11 (4)).
- Wrong if: the trace is green without the owner's choice, glows, flashes or beeps with the picture; it drifts out of
  step with the heart and the sound; it goes flat or chaotic; it carries a number or a word.

#### V.9.7 The blocked state on the in-body heart (supply overlay; F-189, F-195, K.3.6)

- Where: on the in-body heart (D-040 (1)) at L2, where the LAD, the block and the territory beyond it are all legible;
  it may persist at L1. NOT at L0: at 52 px the hatch cannot hold even one line, so it would read as a smudge, i.e. as
  an instant colour change. Back at L0 the body's heart shows no overlay.
- Overlay (K.3.6 unchanged): enough blood = none; too little blood, can recover = SINGLE hatch; dead = CROSS-hatch; scar
  (months later) = STIPPLE; a dashed outline (at least 0.15 degree) round the region in every overlay state; Overlay Hatch
  `#EDE6DA` on a base darkened towards Muscle Dusk `#6E5560` only under the hatch (Hatch on Dusk 55 / 54 / 53, dL 53).
  Pattern in rest-pose object coordinates (rides with the beat, never swims). Hatch scale is a uniform per level so the
  lines stay at least 0.3 degree wide and 0.9 degree apart: at L2 the K.3.6 object-space values give about 0.55 / 1.6
  degrees (fine); at L1 they would give about 0.24 / 0.72, so the uniform widens them about 1.3x there.
- The LAD itself (vessel walls are see-through in the body, so the BLOOD column shows; bio rules this, V.9.11 (3)): at the
  plaque spot the red column narrows to the story's degree (an angiogram-like read, from the same value the cutaway uses);
  when the clot closes it, a short dark plug fills the column at the spot (the clot look of D.11: dark red, paler at the
  platelet-rich head); beyond it the column stays (blood is still there) and keeps its colour, but its streaks ease to a
  stop over about 1 s and the pulse light no longer passes the plug.
- Sequence, never instant: (1) the plug closes (at the locator ring's spot); (2) beyond it the streaks ease out over about
  1 s; (3) the dashed outline draws in over 0.5 s; (4) the single hatch ramps in uniformly over about 2 s (K.3.6 allows
  0.25 s minimum; slower here, and NOT as a spreading wave, which would read as something flowing); (5) the territory's
  contraction falls to the F-189 weight (0-0.2) over the same 2 s, moved passively by the rest, never bulging. The MUSCLE's
  own colour never changes (a visible change takes hours); there is no grey, no pallor, no darkening outside the hatch.
- Time jumps only by a caption (lesson): cross-hatch (dead) only after a stated time; stipple (scar) only in "months
  later" (state d). Reopened (stent): streaks resume beyond the spot over about 1 s; the living part keeps its SINGLE
  hatch and barely contracts (stunned, F-195, F-189 round 2 (2)); no recovery shown until "months later".
- Calm view: overlay frozen at its current level, no ramp continues.
- Wrong if: the muscle turns grey, pale, black or blue; anything changes in one frame; the overlay spreads like a wave,
  pulses with the beat or shows at L0; the territory bulges outward; the blocked LAD column vanishes; the ECG goes flat.

#### V.9.8 Cost summary (for quest-render-engineer; render decides)

| Thing | Program | Triangles | Draws | Bytes / textures |
|---|---|---|---|---|
| `Body_Skin` (skin + lungs + kidneys + rib arcs, one blended mesh, draw range per level) | `Bio_GlassShell` (the one new program, D-037 (1)) | 9.5-10 k | 1 | GLB about 95-105 kB before gzip (render estimated 82 kB at 8 k: about +20 kB), 0 textures |
| Vessel tree (T1, T2, T3) | `Bio_HeartModel` band (V-C1) | about 20.6 k (allowance 25 k) | 1 | table about 8.7 kB base64 + 4-6 kB code; 0 textures |
| In-body heart | `Bio_HeartModel` (shared E-003) | 12 k | 1 | 0 |
| ECG (trace, gap, head dot) | the monitor's existing key | under 0.5 k | +2 at most (render may merge) | 0 |
| Overlay, plug, column narrowing | `Bio_HeartModel` uniforms; the plug on the clot's existing key | under 0.2 k | 0-1 | 0 |

This amendment adds 0 programs and 0 textures. Per frame: 0 buffer writes, 0 uploads; draw-range switches only under a
complete fade. Render re-runs V-R3 with the lungs counted (L1 and L2) and the `body-glass` audit with the draw ranges.

#### V.9.9 New palette rows and checks (C.4 method, script run 2026-12-07 by this agent; not a test with viewers)

| Name | sRGB hex | L*; hue; B/R | Used for | Class |
|---|---|---|---|---|
| Branch Scarlet / Twig Scarlet | `#B2382C` / `#BE5646` | 42; 5 / 50; 8 | T2 / T3 arteries | DIAGRAM step (X-34) |
| Branch Plum / Twig Plum | `#66293A` / `#7A3447` | 26; 343; 0.57 / 32; 344; 0.58 | T2 / T3 veins (inside F-010: hue 338-352, B/R at most 0.65) | DIAGRAM step |
| Network Mist | `#EADFDB` | 90; 16 | the fade spot where an artery-vein pair ends (the fine network) | DIAGRAM (Simplification 50) |
| Lung Frost | `#F0DEDA` | 90; 11 | lungs and kidneys (alpha by Fresnel) | MATERIAL, declared see-through (X-34) |
| Mount Powder | `#94A2AD` | 66; 206 | cutaway pedestal stem | MATERIAL |
| Monitor Green (owner option only) | `#74D98F` | 79; 136 | ECG trace if the owner asks | UI |

| Pair | dE normal / protan / deutan; dL | Note |
|---|---|---|
| T2 artery - T2 vein; T3 artery - T3 vein | 41 / 31 / 38; 16 and 33 / 29 / 33; 18 | plus pairing, place and flow direction |
| Flow Fleck - Branch Scarlet | 16 / 10 / 14; 11 | motion carries it (T2 streaks at 0.6 strength) |
| Network Mist - Powder; Lung Frost - Powder; Lung Frost - Body Frost | 19 / 16 / 19; 13 and 20 / 16 / 20; 13 and 7 / 5 / 5; 5 | light marks on the mid ground; lungs a tint of the skin on purpose |
| Mount Powder - Powder | 11 / 11 / 11; 11 | the stem nearly vanishes, on purpose |
| UI Cyan / Monitor Green on Panel Ink (contrast ratio) | 10.3:1 / 10.1:1 | both pass UI-32 |
| Twig Plum fading to Network Mist (25, 50, 75 %) | hue 346, 350, 355; B/R 0.72-0.88 | rose, never violet; to Powder it would pass hue 323 and 260 (rejected) |

#### V.9.10 New and changed exaggeration rows (words belong to SCRIPT and bio)

| # | What departs from reality | Hook value | Working text | Row |
|---|---|---|---|---|
| X-34 (amended) | skin, bones, organs and vessel walls see-through; lungs, kidneys and the front rib arcs as faint outlines; chest wall drawn away at L2 | `see-through`, `omitted` | V.note.2 and bio | F-198 round 2 |
| X-35 (amended) | small vessels and twigs thickened to the floor; most vessels still omitted | `enlarged`, `omitted` | Simplification 51 | F-200 |
| X-39 | the pulse drawn as a light (blood does not glow) | `diagram` | V.note.1a | F-204 |
| X-40 | the ECG is a drawn model trace on the cockpit monitor, not a measurement of this body | `diagram` | bio | bio row needed |
| X-41 | at L2 (and the "what if" states) the generic model body's heart shows the story's states | `model` | bio (D-040 (2)) | bio re-rules |

#### V.9.11 Open questions (for the coordinator to route; defaults taken, nothing blocks Wave B's tree and shell)

1. (xr) The factors and distances of V.9.4.1 (L1 2.5x at about 2.0 m, L2 5x at about 2.1 m, the L2 beat understated to
   8 %); the pulse envelope at real speed against UI-152 (V.9.5); the ECG strip inside zone M.
2. (bio, then xr) Streak speeds: the capped systolic surge at L0; real time at L1 with the surge cut by the cap; L2's
   coronary streaks at about half speed with a label, or a time label for L2.
3. (bio) The blocked LAD at L2 as a blood column that narrows at the plaque and is plugged by the clot (angiogram-like;
   V.9.7); its colour beyond the plug unchanged; the "what if" states on a generic model body (D-040 (2)), and whether
   the overlay may persist at L1.
4. (bio, lesson) The ECG: a FACTS row for its shape and timing; normal rhythm in every state (default) or a raised ST in
   the blocked state; the student word that replaces "needle" on route V; X-40's wording.
5. (owner) ECG colour: UI Cyan (default) or Monitor Green on the monitor face only.
6. (render) `Body_Skin` at 9.5-10 k with the lungs, kidneys and ribs; the lungs in the V-R3 share; the draw-range
   switch; GLB bytes about +20 kB over the 8 k estimate; the tree at about 20.6 k.
7. (bio) T2 and T3 placement as listed in V.9.1 (intercostal, internal thoracic, lobar and segmental, head side
   branches, kidney outlines) and the "no vessel across the face" rule; Network Mist as the fine-network spot.

### V.10 As built in T-008 Wave B (2026-12-08, cell-lookdev-artist; desktop evidence only, device checks owed)

Where this section and V.0-V.9 disagree on a built value, this section states what the code does; the design rules of
V.9 stay the target. Captures: `docs/research/evidence/T-008-art/` (`?dev=u02-art`, desktop 1280 x 800 and emulated XR).

| Part | Built | Departs from V.9 by | Why / owner to rule |
|---|---|---|---|
| `Body_Skin` (`tools/blender/body.py` + `body_inner.py`) | ONE mesh, index order lungs 2 x 720, kidneys 2 x 240, rib arcs 1-10 both sides with cartilages (1-7 to the breastbone's edge, 8-10 to the cartilage above) and a faint breastbone outline 1,392, skin 5,200 = 8,512 triangles; `_REGION` 0-4; extras `drawRanges` (`all`, `lungs`, `kidneys`, `ribs`, `skin`); 112,148 B (gzip 84,271) | ribs 1-10 (bio A-5, F-211) instead of 2-9; a faint breastbone outline added (F-211 (1): the breastbone in front of the heart; teacher guide "the ribs and the breastbone") | bio confirms the outline |
| `Bio_GlassShell` (`src/bio/glass-shell.js`) | render's exact key (B.3 ruling 4), uniforms per region (V.2.2, V.9.2, V.9.3 values), `uHeart` softens the rib arcs to a quarter over the heart (F-211 (4)), `uFocus` fades the far body at L1 / L2, `uShareProbe` | the rib-end fade rides in the normal's length (the 0-4 `_REGION` code stays pure) | - |
| Vessel tree (`body_tree.py` -> `src/bio/vessel-table.js`, swept by `src/bio/vessel-tree.js`) | 266 segments (90 trunks, 176 branches), 1,165 points, 12,530 B (base64 16,708); 171 seeded twig pairs; 22,220 triangles (T1 7,392, T2 6,278, T3 8,550), 1 draw on `Bio_HeartModel` band 7; floor 0.15 degree (trunks 0.20) in the vertex shader | 171 twig pairs instead of about 200 (the triangle allowance); table base64 16.7 kB vs render's 8-12 kB estimate (still in the u02 chunk, not the main chunk) | render rules the bytes; twig count is a tuning value |
| Colours by oxygen | arteries and pulmonary veins Blood / Branch / Twig Scarlet; veins and pulmonary arteries Vein / Branch / Twig Plum; Network Mist at most 55 % (branches) / 40 % (twigs) at the spot ends; the in-body heart's great-vessel stubs by heart.py's own centrelines (aorta, branches, pulmonary veins red; pulmonary trunk and arteries, venae cavae plum), coronary arteries Blood Scarlet (`uVesselBlood` 1) | the mist never reaches the full Network Mist (a full-mist tip reads as a white needle on Powder) | sheet |
| Streaks and pulse light (`src/bio/body-flow.js`) | speeds from the sim's `streakTable()` (D-042: L0 1, L1 0.51, L2 0.28, V.note.15 at L1 / L2); three lanes round each tube with staggered phases (fine flecks, never rings); trunks at the class speed, branches 5/8; pulse light 6.2 m/s from both great arteries, 50 ms after the first sound, 0.7 m envelope, +30 % at most, arteries only; calm freezes, pulse out in 0.25 s | - | xr's UI-152 re-rule (step 4a) still owed |
| Levels | L0 all; L1 all, the far body thinned and paled beyond 0.42 m of the heart, ribs softened over the heart; L2 lungs only, the chest / belly wall vessels (internal thoracic, intercostals, thoracoacromial, lateral thoracic, inferior epigastric) drawn away with the skin, the tree thinned beyond 0.24 m | the chest-wall vessels are drawn away at L2 (they crossed the LAD) | bio (X-34 "chest wall drawn away") |
| LAD column (heart-model.js, the sim's `uLadColumn` / `uLadFlow` / `uLadOverlay` bound by `body.bindLad(lad)`) | narrowing over the plaque (sin^2 up to the throat at 0.4 of 10 mm, cos^2 beyond), plug at the throat (about 6-7 mm true, dark red with a paler upstream head, matte), streaks beyond and the pulse past the spot by `uLadFlow`; overlay outline separate from the hatch (`uOverlayEdge`) | at L2 the narrowing is 1-2 px from the seat (the column is 16.5 mm wide at 5x): it reads in the close look, barely at the seat | xr / lesson: a closer L2 or the cutaway carries the narrowing |
| Pod (`src/bio/pod.js`) | `Pod_Hull`: membrane (inside of the rim torus, widest at the eye line, sagging dimple over the head), rolled lip round the window (yaw +-44, elevation -27.8..+25, rounded corners), rim line at the eye line round the back; 11,684 triangles, 3 draws, ONE key (MeshStandardMaterial + a 128 x 256 map made at load, 0.17 MiB, `fog: false`, a dim warm emissive for the shadow side), opaque | the key is std + map + no fog: a new program unless render names a resident one (render B.3 7 asked for "the cockpit's stock key with an atlas region") | render |
| Ride wall (`createRideWall`, wall.js) | `Ride_Wall`, a `Bio_Wall` instance: paving 62 m, grain 47 m, relief 0.9, no specular, sheen 0.15, haze strength 0.55; lane x -8..36 m on a 0.25 m grid + far plane to +-30 m on 2 m; plane at eye - 3.5 m (the sim's `ride.wallY`) | haze strength 0.55 (the wall stays the visible reference, UI-147) | xr / render (UI-147 share) |

Measured mean colour of the forward views (desktop and emulated-XR captures, region yaw about +-25, from the sill line to
about +30, sRGB): L0 `#ADBCC9`, L1 `#AAB4BF` (both dominated by the Powder cove of the dev stand-in room; the u02 room's warm
white walls are not in the dev rig, so L0 must be re-measured on xr's room). Proposed Room Mist for the L0 <-> L1 <-> L2
fades: `#ABB8C4` (render changes `ROOM_MIST`).

Open (for Wave C): the twigs read as thin thorns at L1 / L2 (a forked or curled twig is the next lever, inside the
triangle allowance); tube shading is satin plastic at L2 close range (a stronger see-through-wall Fresnel edge is the lever);
DC rows for the body (DC-UI-32, DC-UI-35) and the ride wall (DC-UI-30) are the evidence that counts.

#### V.10.1 Polish pass (T-008 art polish, 2026-12-08, cell-lookdev-artist; desktop evidence only, device checks owed)

Why: the main session's review of `art-L0` / `art-L1` against the owner's look target (D-040, look only: dense, smooth,
curved red and dark vessels round a vivid heart in situ, faint glass skin and ribs): the tree read SPARSE, the twigs as
THORNS, the tubes ANGULAR, veins and arteries alike, skin and lungs too faint; the LAD's narrowing 1-2 px from the seat at
L2; the ride wall pale. Before / after sheets: `docs/research/evidence/T-008-art/polish-sheet-*.jpg` (left Wave B, right
now).

| Part | Now | Was (V.10) |
|---|---|---|
| Centrelines (`vessel-tree.js`) | centripetal Catmull-Rom sampled every 3 mm, then Laplacian smoothing (ends held) sized so no bend is tighter than about three drawn radii; a trunk and the child that continues it from its open end (the best-aligned one) are smoothed as ONE chain and split at the join, so subclavian -> axillary -> brachial, aorta -> iliac -> femoral and the like never show a corner; every other branch takes off along a blend of its parent's course and its own (an acute take-off, a rounded crotch); a root keeps its first course along its cut end's axis (the tube covers the heart's stub); rings where the tangent turned 10 degrees (trunks) / 17 degrees (branches), at most 7.5 / 9 cm apart on straight runs; parallel-transport frames | a ring every 4.5-5 cm whatever the bend; each segment swept alone (a corner at every join) |
| Branching (`body_tree.py`) | 425 segments (91 trunks, 334 branches), 1,732 points, 45.6 m of centreline. Added (named anatomy; every artery with its vein beside it unless noted): the thyrocervical trunk's inferior thyroid, transverse cervical and suprascapular; the anterior jugular vein (superficial, no artery); the musculophrenic; the thoracoacromial trunk's pectoral and deltoid branches; the subscapular on as the thoracodorsal, the circumflex scapular; the superficial palmar arch and three common palmar digital pairs; the median cubital vein (superficial, no artery); the azygos vein (right of the spine, arching forward over the right lung root into the superior vena cava), the hemiazygos and accessory hemiazygos (crossing behind the aorta); posterior intercostal arteries of spaces 5-10 from the descending aorta round the back along the lower rib edge to the side, each vein above its artery into the azygos system (chest-wall vessels: drawn away at L2); two sub-segmental artery + vein pairs per lung segment (40 pairs, gently arced, each pair ending in one spot), the segmental branches arced too | 266 segments, 1,165 points, 35.3 m |
| Twigs | 98 pairs (0.62 x the authored per-metre counts; lung segmentals 30 / m instead of 75): 2.2-4.2 cm, leaving forward at 34-57 degrees and arcing (mostly back towards the parent's course); true radius 0.55 -> 0.3 mm AND floor factor 0.9 -> 0.4 along the twig (they taper to a point); the vein twig starts beside the artery twig and meets it at the tip (closed loop, R-10 (c)); 4 sides, 3 segments; Network Mist at most 22 % over the last 30 % | 171 pairs; straight 3-point arcs out across the parent, drawn at the full floor width to the tip (constant-width spikes); mist up to 40 % |
| Branch ends | spot ends taper in true radius to 55 % over their last half and in floor factor to 0.62; the last ring takes 12 % mist, only the rounded tip 40 % (on a short straight branch the rings are far apart and a ring value spread over the whole branch: grey "rods") | mist 55 % over the last 2 cm at the ring vertices |
| Floor factor per vertex (`uv.y`, band-7 vertex path) | trunks 1.33, branches 1, veins 1.2 x their class (veins drawn wider at every distance, F-199 / R-11), tapering at spot ends and twigs | one factor per tier from the colour code |
| Colours (`TREE_COLORS`; F-010 plum rule checked: hue 338-341, B/R 0.58-0.60, never blue or violet) | plum rows darker: T1 `#4C1C2C`, T2 `#5A2236`, T3 `#6C2B40`; red rows: T1 `#A8201A` (Blood Scarlet, unchanged), T2 `#B82C22`, T3 `#C0443A` | `#57232F`, `#66293A`, `#7A3447`; `#B2382C`, `#BE5646` |
| Sheen and rim (band-7 fragment) | oxygen-rich trunks and branches a soft wet sheen (gloss 0.75), red twigs 0.35, plum tubes nearly matte (0.12); the blood column a little deeper at its edges; a soft pale rim (Network Mist x sky, power 3; 0.42 on red, 0.26 on plum: the thicker artery wall) only where a tube is drawn wider than about two floor widths (on a 2-3 px line a rim pales the whole line) | gloss 0.3 for all, an 8 % edge lift |
| Far tree at L1 / L2 | beyond the focus radius the tube thins to HALF and fades into the fog colour after the fog (on the u02 route the fog colour IS the clear colour of the bright levels, render `BRIGHT_LEVEL`); not drawn at the end; the chest-wall vessels drawn away at L2 the same way | thinned to a point and paled to Network Mist: long pale needles round the L2 view |
| Glass (`GLASS_LOOK`) | skin `#F4F1EC` 0.06 facing / 0.70 grazing, power 2.2, highlight 0.2; lungs `#F2D8D3` 0.08 / 0.60, power 1.6, 0.14; kidneys 0.09 / 0.38; ribs 0 / 0.18 (faint); same mesh, ranges and draw order: the blended share is unchanged | skin 0.05 / 0.5, power 2.7; lungs 0.08 / 0.3, power 2.2; ribs 0 / 0.2 |
| LAD at L2 (`BODY_LEVELS.L2` `ladWiden` 1.8, `ladSleeve` 1; heart-model.js `uLadWiden`, `uLadSleeve`, `uLadPlaque`) | the LAD drawn 1.8 x wide within 2-3.5 cm (true) of the plaque place, true width beyond; `Body_Heart_Model` exaggeration gains 'enlarged' at L2 only; the plaque drawn as a pale Cap Ivory (`#E4DAC6`) sleeve in the see-through wall round the blood column, the red core inside it as wide (across the tube as seen) as the lumen's share of the diameter (the sin^2 / cos^2 profile of V.9.7, the sim's `uLadColumn.x`); the outer tube keeps its size (no sinking under the groove fat). `ladSleeve` 0 restores the Wave B column narrowing | the column itself narrowed along its normals and sank under the fat at 75 % (1-2 px from the seat) |
| Ride wall (`RIDE_WALL`) | haze strength 1.1 (fog share at the sill's 7.5 m slant about 29 %; UI-147 <= 60 %), wall gain 0.88, Wall Milk / Wall Shade x (1.0, 0.80, 0.78): the near wall band in the window measured `#B58A7A` (luma 146) | haze 0.55, gain 1.24, untinted: `#CDB2A4` (luma 183) |

Numbers (desktop, `?dev=u02-art`): tree 23,812 triangles (T1 6,880, T2 11,444, T3 5,488; was 22,220), 14,401 vertices,
621 tubes, 1 draw, 0 new programs, built in 55-57 ms at load; table 18,974 B (base64 25,300; module 27,463 B; was 12,530 /
16,708); `body-u02.glb` 112,148 B, SHA-256 `c1ab2899...f357`, bit-identical on a second run (only the extras' table numbers
changed; the skin mesh is the same). Frames (dev rig): L0 12 calls / 49,914 triangles, L1 4 / 44,438, L2 4 / 37,366, pod 13
/ 59,706, ride 8 / 28,072. LAD at L2 from the seat (desktop 1280 x 800, 56 degree field, about 14.3 px per degree, near the
headset's 15.2): healthy against today (frozen frame) differ in a 10 x 21 px patch (8-10 px across the column), luma 89 ->
133 (the pale sleeve); the red core inside it is 1-3 px. Mean colour of the forward view on xr's u02 room (above the sill,
yaw about +-25): L0 `#D6D0C8`, L1 `#CFC5BE`, L2 `#C1B1AB`; dE 2.1 (L0) and 6.1 (L1) from `ROOM_MIST` `#DAD6CE`, which is also
the clear colour there (13.3 at L2, where the heart fills the view): keep `ROOM_MIST`, or `#D6D0C8` if render wants the
L0 mean exactly (the V.10 proposal `#ABB8C4` was the Powder dev cove and is withdrawn).

Open after the polish (for Wave C): bio confirms the added branches, the plaque sleeve at L2 and the darker plum rows;
render confirms the triangle count and the table bytes (base64 25.3 kB, in the u02 chunk); the venous angle (internal
jugular into the brachiocephalic vein) still shows a crotch at L2 close range (anatomically a near right angle).

### V.11 T-009 (D-046): a backdrop the glass body stands out against; the ride at medical-animation level (2026-12-09, cell-lookdev-artist; desktop evidence only, device checks owed)

Evidence: `docs/research/evidence/T-009/backdrop/` and `docs/research/evidence/T-009/ride/` (`?dev=u02-art`, desktop 1280 x 800
and emulated XR). Bio ruling for the ride: `docs/reviews/bio-2026-12-09-experience-v3.md` part 2 (F-208 (19)-(21)).

#### V.11.1 Backdrop (D-046 (2); supersedes the bright-room colour rows of V.1.4 and V.9.4.3 once the owner picks)

The glass skin is a LIGHT Fresnel rim (Body Frost about L* 93) over a near-white veil; on the shipped clear colour Room Mist
`#DAD6CE` (L* 86) it has nothing to stand against. Measured from seat captures of the glass alone (`vessels=0`), rim = the
outer quarter of the silhouette band, against the clear colour:

| Option (dev `bg=`) | Clear + fog | Floor | Glass rim L* / ratio to backdrop | Veil (body mean) dL | Arteries dE / veins dE (vs the veiled glass) |
|---|---|---|---|---|---|
| now | `#DAD6CE` | `#D3CDC4` flat | 83 / 1.07:1 (gone) | -4 | 65 / 47 |
| A slate | `#1D2733` | pool `#3B4756` | 58 / 4.5:1 | +13 | 50 / 22 |
| B teal-grey | `#203538` | pool `#3B5457` | 60 / 4.1:1 | +12 | 52 / 25 |
| C charcoal | `#34373C` | pool `#5B5E63` | 62 / 4.0:1 | +12 | 46 / 21 |
| D light room + dark cove | room `#E4E1DC`, cove `#6D7A85` | `#D8D3CB` | 73 / 2.1:1 (on the cove) | +6 | 53 / 30 |
| **REC** (A refined) | `#1D2733` | pool `#313D4B`, r 3.2 m | 60 / 4.8:1 | +15 | 50 / 24 |

RECOMMENDED: A refined, "deep slate", the high-end medical-visualisation setting in its calmest form (no black, no
vignette, no glow, nothing moves). Values (sRGB):

- Clear colour AND fog colour of the bright levels L0-L3: `#1D2733` (L* 15; never below 13/255 per channel's mean rule of
  B.2). The far tree at L1 / L2 already fades into the fog colour, so it fades into the slate.
- Floor: no visible floor edge. A floor pool under the body: one opaque disc, radius about 3.2 m centred on the plinth, a
  radial gradient `#313D4B` (inner 35 %) to exactly `#1D2733` at the rim (MeshBasic + map, fog, not tone-mapped: the logo's
  program key, 0 new programs; a 128 x 128 canvas map, 85 KiB with mips). It replaces the flat Lambert floor (whose edge ran
  behind the legs as a horizon line).
- Plinth: `#5C6773` (Plinth Chalk would be the brightest object in view, under the body's feet).
- Glass: NO change. The light rim reads best on the dark ground; alphas stay D-044's.
- Veins: the plum rows one step lighter on the dark ground (F-010 kept: hue 340-344, B/R 0.58-0.61): T1 `#7A3447`,
  T2 `#8A3D52`, T3 `#96475C` (`TREE_COLORS` 1, 3, 5 in heart-model.js; dev `veins=lift`). On the slate the old plum rows
  (L* 17-26) sit at the ground's own value; the lifted rows separate by value and hue.
- Room Mist (the fade colour between L0-L2, V.9.4.4): the measured mean of the slate views, about `#222C38`; Glass Calm
  `#2C2A2E` (bright level <-> ride) is then the same brightness, so no fade pumps.
- Logo: unchanged (navy on slate, the frame `#9AA0A6` carries it).

Owners: render (`ENVIRONMENTS` bright levels in src/render/environment.js, `ROOM_MIST`), xr (floor pool, plinth colour in
src/core/u02-room.js; the reading card: a warm-white card is now the brightest area in view, a step down to about L* 80-85
or a slate card with light text is xr's call under UI-32), art (veins rows, after the owner's pick). Comfort: the forward
view's mean drops from L* about 80 to about 20; the eye adapts once (the ride is dark too, so the lesson no longer
alternates bright and dark). Wrong if: a black (below L* 10) area, a visible floor edge or horizon behind the body, a light
UI panel larger than the body in the forward view, any colour in the room that reads as blood (red) or as a UI mark (cyan).

#### V.11.2 The ride: what looked crude (route before T-009) and what changed

Audit captures: `ride/before-*` (the route's lighting: the bio rig stayed on the ROOM preset during L4 - nothing set the inside
lamp, so the ride's cells and lining were lit by the room's daylight and pale ceiling fill).

| # | Crude point (before) | Change (src/bio) |
|---|---|---|
| 1 | A flat, uniform Blood Haze field behind everything: no depth, no space, "a red wall a metre away" | `Ride_Sky`: a sphere of directions at the far plane in the wall's own program (`Bio_Wall`, 0 programs, +1 draw, 960 triangles) drawing `bioRideSky`: the pod lamp's light scattered in the plasma ahead as a broad glow round the vanishing point (`#C8553A`, cos^2.2 round seat forward, a band about +-20 degrees high centred 2 degrees up, 0.75), Blood Haze away from it, 0.5 x darker overhead. A gradient, never a shaft or beam; steady (no pulse, bio part 2.1) |
| 2 | Far cells and the far lining went flat to the fog colour; against any gradient they stood as dark cut-out blobs | `bioRideHaze` pre-compensates every cell and lining fragment before the fog chunk, so the fog ends exactly at the sky's colour in that direction (mix(c', F, f) = mix(c, S, f)); cells fade out by alpha-to-coverage in the last of the haze (f 0.88 -> 0.98; their program already has A2C); lining vertices beyond 16 m go behind the sky's depth, so the far lining ends in the lit haze |
| 3 | Cells pale salmon, lit by the room's daylight from the left: flat, plastic, "jelly beans" | a `ride` preset of the bio rig (`setBioLightPreset('ride')`): the SAME pod lamp (B.2 direction), softer and warmer (`#FFE6CF` x 0.95), warm plasma fill above (`#C8553A` x 0.42), rose lining bounce below (`#E9C3B4` x 0.36), and `uHazeBack` 1.6: the lit plasma shines through each cell's thin centre (cell-material back term x thin^2 x sky): centre paler, rim deeper, the D.1 palette kept (bio part 2.4: "translucent look, no glow") |
| 4 | Nothing switched the rig at L4 | `Body_Root.userData.setLevel` (called by xr's room in the level fade's covered frame) now sets the rig: 'ride' at L4, 'room' at L0-L3; 'calm' keeps it |
| 5 | Lining: chalky, near white, the seams' 1-texel ridges magnified into stitched zig-zag lines; star-like streaks on the far plane | paving sampled no finer than mip 2 in the ride (`uPaveMinLod` 2: seams become soft furrows about 25 cm wide, the 9-15 m cells and their bulges stay); moist grazing sheen 0.15 -> 0.32 (glycocalyx sheen only); rosier under the new rig |
| 6 | No sense of depth from size: every cell equally washed | depth now reads by haze into the glow, the far cells dissolving rather than darkening |

Not changed (rules): no pulse anywhere in the ride (bio part 2.1); spin is the sim's (lateral axis, 5 deg/s accepted);
D.1 colours (a saturated "medical-animation red" only with NOTE.note.2 in the strip - lesson's wiring; not used);
no white cell (bio part 2.4); platelets as built (1.1 x 0.31 m, 1 per 20); no shafts, motes, bubbles, bloom.

Cost: 0 new programs (all changes are uniforms and source in `Bio_Wall` and `Bio_Cell_*`; the u01 walls and cells take
the no-op path: `uRideSky.w` 0, `uHazeBack` 0, `uPaveMinLod` 0). +1 draw and +960 triangles (the sky; it shades only
background pixels, depth at the far plane, drawn last). Per frame 0 uploads, 0 allocations. Bytes: the ride code is in the
student path (wall.js, cell-material.js in boot-shared; lighting.js in the main bundle); to pay for it, the GLSL comments of
every src/bio shader moved into JS comments (`${/* ... */ ''}`, stripped by the minifier): release build net -15,235 B
(gzip -8.4 kB) against HEAD.

### V.12 T-009 wave 2 (D-047, D-048): the lengthwise section as the main stage; ride pass 2 (2026-12-09, cell-lookdev-artist; desktop evidence only, device checks owed)

Evidence: `docs/research/evidence/T-009/section/` (`section-sheet-before-after.jpg`, `section-sheet-tear-tools.jpg`) and
`docs/research/evidence/T-009/ride2/ride-sheet-pass1-pass2.jpg` (`?dev=u02-art art=section | ride`). Rulings: bio
`docs/reviews/bio-2026-12-09-experience-v31.md` (Q-A M = 100 from one constant; cap at 65 at most about 1.3 cm; yellowing
preferred to drawn particles; at most one white cell; the balloon on its own visible shaft; the clot's own cells drawn
during the hold; no gore); `bio-2026-12-09-experience-v3.md` part 2 (the ride). Perf: PERF_BUDGET D.8 SE-1..SE-5.

#### V.12.1 The section at 100x (V3.1 W4-W7; route V; most look changes apply to the U01 cutaway too)

- Size: the SAME model (K.2) drawn `SECTION_SCALE` = 2.5 times larger, the ONE constant of src/sim/params-v31.js (M = 2.5 x
  40 = 100, «1 м=10 мм»); `createCutawayModel({ layout: 'v31', scale: SECTION_SCALE })` and `sectionLayoutV31(scale)`
  (src/bio/cutaway.js) give the design numbers: 1.50 x 0.59 m at the cut face's 1.55 m = 51.6 x 21.5 degrees, the healthy
  channel 11.1 degrees tall; N 17 at the 0.5-degree rule (drawn red cell 13.5 mm in the room, `cellLocalM` 5.4 mm in the
  model's own metres); the cap at 65 drawn 1.0 cm (5.8 mm at the shoulder). xr places the group (design: face centre yaw 0,
  elevation 0, the cut face normal to E). SUPERSEDED for distance and angles by D-049 (1.30 m, tilt 15): V.12.5; M, N,
  `cellLocalM` and every size in metres stand.
- The ring section on its arm is hidden on route V (`ring: true` or `setRingVisible(true)` shows it); its vertices
  collapse inside the same draw.
- Lighting: the cut face 40 % brighter than the room daylight gives (`uShow.y` 0.4 on V3.1; the lumen 12 %): it stands
  alone on the dark slate (D-048) and the room rig is shared with the heart.
- Lumen (far half): Lining Rose `#ECC9BD` 70 % into Wall Milk (the living lining through the plasma); a cavity term (the
  back brightest, the sides 16 % darker) and the top's fill lifted (light bounced inside the open tube), so the far half
  reads as a TUBE and its top never goes muddy. Low-frequency mottling replaces the 2 mm paving grain (sub-pixel at 15.2 px
  per degree: it shimmered). The hump over the plaque is shaded like the rest of the lining: its wet sheen fades over the
  deposit and the far half's sheen is capped, so no bright halo outlines the plaque (bio 2026-12-10 defect 4: nothing on
  the hump brighter than the brightest lining in the same frame).
- Where the core sits (bio 2026-12-10 defect 1; F-080 round 2026-12-10; `CORE_LENS` in model-material.js; the U01 cutaway
  too): the lipid core is a lens ON the inner elastic sheet, not a crescent on a pale dome. Its base follows the sheet
  (0.18 x the plaque thickness above it: at most 20 %; flat or bowed toward the media, never a dome); along the vessel it
  is full from x -0.11 to -0.04 (model metres; the tear at -0.09 inside, the crest at -0.02 at its full height's
  edge), fading over 3 cm upstream and 10 cm downstream; its top rises to the cap as the core grows. The pale fibrous tissue is the cap above it
  and the two shoulders. Measured with the JS twin of the section: the core is 5 / 19 / 34 / 40 % of the plaque's cut
  area at 35 / 45 / 55 / 65 (bio: 25-45 % at 65); at 35 a small lens just above the sheet, at 45 the cap forming over a
  growing core. The outward bulge of the media is unchanged.
- Cut face: the fibrous cap is its own band, Cap Blush `#F0DCD3` (pink-white collagen, brighter toward the lumen). The
  cap at 65 is drawn 1.0 cm at the crest (100 um true) and 5.8 mm at the shoulder (58 um true); never thicker than
  1.3 cm anywhere at 65 (bio V3.1 defect 6). The core mottled Core Paste / Lipid Yellow, darker deep in and at its soft
  paste rim (no capsule); cholesterol clefts as glassy antialiased needles on a 4.2 mm grid in the model's own metres
  (10.5 mm drawn at 100x, about 105 um true), in the core only, none crossing the cap (F-081); calcium specks in the deep
  half of the core only, none within 1 cm (drawn) of the cap (bio defect 2; F-080, F-082); foam cells as CLUSTERS at the
  core's two shoulders and under the cap's shoulders, never a beaded line along the core's base (bio defect 3, D.9).
  The inner elastic sheet is a fine BRIGHT glassy wavy line with a faint shadow on its media side
  (fresh elastic tissue is refractile; amends K.2.2's dark line). The media keeps its ticks ROUND the vessel (F-032; never
  stripes along it), darker at its two boundaries, with a fine glassy outer elastic line; the adventitia a loose wavy
  weave. No stain colour.
- Remodelling: unchanged (the sheet bulges outward to 4.0 mm first, F-085); at 2.5x the outward bulge of the lower wall
  reads at 35-45 before the channel narrows.
- The tear (the cutaway's `crack` 0..1, pushed by the sim's `story.setTear`, no clock): on the cut face a ragged dark
  wedge opens from the lining at `crackX` down through the thin shoulder cap into the core (up to 1.1 cm wide at 100x),
  the lining broken over it; on the far half a ragged slit runs back round the shoulder as the tear grows, the core's
  paste in shadow in it. Nothing red comes out of the wall (K.2.10 G).
- The clot (`pale` / `red` / `block` from the sim's `clotArtParams(T)`, the ONE mapping): a pale platelet-rich HEAD at
  the tear (Thrombus Pale warmed with Cap Blush, soft clumps) and a red TAIL downstream: red cells packed in the fibrin net
  drawn at the model cells' own size (face-on discs with the paler dimple, tilted ones as ellipses, dark gaps), in a faint
  directionless pale fibrin haze in the gaps: no single thread is drawn until NOTE.note.6 has a computed {KF} (bio
  lesson D-7; a true fibre is far below a millimetre at 100x). The pale head has a defined LUMPY surface
  toward the lumen (bio defect 5: the clot height over the head is modulated +-12 % in the section and its JS twin, and
  the head shows clumps with shaded crevices); only its boundary with the red tail stays soft (a mixed zone is real).
  The sim's own stuck platelets and caught red cells stand on it. No glow, wet pool, drip or bulge out of the cut.
- Tools (in the model's own program and draw; the sim pushes `{ tools: { wireX, balloonArrive, balloonOpen, stentOpen,
  withdraw }, stentOpen, struts }` through `setParams`): the guide wire (0.36 mm, satin steel, a darker coiled soft J tip)
  enters flush at the upstream end face and crosses the clot; the balloon (Balloon Film `#C4D0D6`, opaque, two marker
  bands) rides in on ITS OWN shaft (about 0.9 mm, Shaft Slate `#6E8796`) over the wire (bio V3.1 Q-B), folded in three
  wings, opens and presses clot and deposit into the wall; while it is full during the stent's hold it carries the stent
  (zig-zag steel), the struts painted in the lumen and the cut (K.2.8); it empties and leaves without the stent. It never
  grows wider than the channel it presses: it fills the OPEN channel (lining to the pressed clot's top), centred in it,
  and a guard keeps it inside the healthy lumen (radius r0 - 2 mm) at every x; the full balloon (opening 0.85) has
  pressed the clot flat (at most 4 mm; the press runs 0 -> full over 0 -> 0.85, GLSL and the JS twin alike). Fix
  2026-12-10: the lesson's full-balloon stop drew it over the remaining 15 % of the clot (`section/balloon-fix-*`). The drawn opening never narrows again when the stent's hold starts
  (max of the sim's stentOpen and 0.85 x balloonOpen).

- Bio round 2 (R2-3..R2-5): the clot on the far half is patterned by height (by angle it drew vertical streaks); the red
  tail rests on the plaque along its whole length and the blocked channel is closed wall to wall at the clot
  (`section/e-blocked-close.jpg`, `r2-blocked.jpg`). The cap is measured ACROSS the surface: on the cut face the column
  depth is stretched by the flank's slope (vertex shader, two section samples), so no core pixel comes nearer the lumen
  than the cap value outside the tear: measured on the upstream flank 21-22 px down the column, about 16 px = 7.3 mm
  drawn across the slope (bio minimum 5.8 mm; `r2-narrowed-close-capfoot.jpg`). The tear's slit on the far half is
  pressed flat as the balloon and the stent open the channel (no wisp rising from the wall: `d-restored-r2.jpg`).

#### V.12.2 Ride pass 2 (bio part 2 kept: no pulse, lateral tumble, D.1, platelets 1 per 20)

- Cells: a soft broad rim from the haze right behind each cell (`bioRideSky` along the view ray, in linear values; the
  ride rig only): the lit plasma wrapping round the silhouette reads the biconcave rim; weight `uHazeBack x 0.5 x
  fres^1.5`, mixed toward the haze and never past it (bio 2026-12-10 D-6, ruled in round 2 R2-1, rim only, lighting.js
  unchanged): The rim term adds at most the haze colour behind the cell. The lit body follows the pod lamp and the D.1
  colours. Its brightness falls with distance from the lamp, as the lining's does. No cell is brighter than another cell
  or the lining at the same distance and angle to the lamp. No cell's outline is brighter than its own lit body.
  Measured (fov 60): the edge-on cell 196 against the haze around it 80 (lamp-lit body, accepted); the nearest face-on
  cell 217, the brightest object, is the nearest to the lamp (accepted), its paler centre visible.
- Edge-on cells (bio round 2 R2-2): the ride's meshes keep the centre at 0.551 (near 'scan') and 0.561 (far 'full') of
  the rim's thickness (F-003 0.55; measured from the vertices). Seen EXACTLY edge-on, a biconcave disc's outline is the
  envelope of its rim (a capsule): the rim hides the thinner centre along every line of sight, so the waist shows only in
  a cut. Turned 15 degrees the dimple reads (`ride2/r2-edge-on-0deg.jpg`, `r2-edge-on-15deg.jpg`; dev `art=ride look=edge
  edge=1 tilt=<deg>`, a still stand-in). Packed view («Бодит цус», bio lesson D-6; `art=ride packed=1`): same meshes
  and program, no change. A face-on stand-in among the packed cells shows the paler centre (sampled 255,201,173 at
  the centre against 240,166,138 at the rim); turned 35 degrees, the dish shows as a darker band across the middle
  between paler rims. The "egg" in W3-ride-truedensity is this tilted read of a cell 1 m away at fov 100, not a
  dome (`ride2/r2-packed-xr.jpg`, `r2-packed-faceon.jpg`, `r2-packed-35deg.jpg`).
- Platelets in the ride: a smooth pale grey lens (F-017; bio 2026-12-10 ride density): `PLATELET_LODS.ride` in
  small-cells.js, 24 sides x 9 profile rings (336 triangles; the 8-sided 'detailed' read as a polygon at 1.1 m). Same
  program (geometry only); about 13 platelets in the 240-cell view: +4.4 k triangles. Wiring: `createRide({ geometries:
  { platelet: createPlateletGeometry('ride') } })` (u02-world, or the sim's default).
- Lining: curves with the artery's TRUE radius at 310,000x (1.5 mm x 310,000 = 465 m, F-029): the far band rises about
  1 m at 30 m to the side (it lay flat); relief 0.9 -> 1.15, broad moist sheen 0.32 -> 0.4. Curving all round the view
  would be false at this scale (the opposite wall is 930 m away).
- Pod window: rounder corners (12 degrees), the membrane's cut snapped onto the outline (no stair steps), a thinner toned
  lip (2.2 cm, `#C9B2A8` x map) on the same outline, the membrane thinning to RBC Thin over the last 14 degrees before the
  opening (baked in the same map): an opening in a membrane rather than a bezel. xr's window box (UI-149) unchanged.
- Still owed for "inside a living vessel" (the sim's numbers, proposed in the T-009 art report): more depth layers of
  cells in the far haze.

#### V.12.3 Cost

0 new programs (tools, ring hide, tear and clot are source and uniforms of `Bio_TreatmentModel`; the rim of
`Bio_Cell_*`; pod and wall unchanged keys). Draws: section 1 (tools inside it; no draw of their own). Triangles: the
cutaway mesh 13.9 k -> 18.0 k (tools 4.1 k, collapsed when hidden); pod about the same. Textures: none new. Per frame:
0 uploads, 0 allocations (setParams writes uniforms). Bytes (production, HEAD 2299ba0 + these files): boot-shared
+8,535 B (gzip +2,924), boot-u02 +534 B (gzip +254), main 0.
Bio fixes (2026-12-10, bio-2026-12-10-section-v312.md D-1..D-7 and the ride-density platelet; HEAD 06f0b98 + the fix
set): boot-shared +695 B (gzip +259), main 0. Bio round 2 (R2-2..R2-5; HEAD 5b499a3 + the set): boot-shared +266 B
(gzip +81), main 0. Balloon fit + clot press + fibrin haze (2026-12-10, HEAD ebdfc1f + the set): boot-shared +2 B
(gzip +9), main 0 (the old thread code paid for it). Wave 2 in all +10,032 B (gzip +3,527): at the art allowance. Still one draw, 18.0 k
triangles, 0 new programs, 0 per-frame allocations.

#### V.12.4 Look pass after the owner's reference film (T-009, 2026-12-10, cell-lookdev-artist; route V L3 only; desktop evidence only, device checks owed)

Reference V-R6: the YouTube film "Recognizing a heart attack | 3D Animation" (channel Dr. Paulien Moyaert), which the
owner named as the look he likes. Licence: all rights reserved. IDEAS ONLY, described in words here: no frame or part of
a frame is copied, traced, embedded or committed (the owner's stills stayed in a scratch folder outside the repository).
Bio rulings (`bio-2026-12-10-section-v312.md`, `bio-2026-12-09-experience-v31.md`) keep priority over the reference.

What the film does, in words: (a) the artery is cut as a half tube seen a little from above, so the curved inner lining
of the far half reads as a wet trough with depth, not a flat diagram; (b) a soft wet sheen and a warm glow from inside
the tissue on the lining and the cut layers, with a gentle depth of field; (c) the plaque is a granular yellow mass with
volume that bulges the wall and narrows the channel; (d) a dark-red clump of clot at the throat; (e) cells streaming
through the throat. The heart: glossy wet red, fine surface vessels, dark red haze with drifting specks behind.

What we take, what we do not:
- (a) taken as shading of the trough (below); the view angle is xr's (D-049): proposal in the last row.
- (b) taken: sheen and warm scatter. NOT the depth of field: in a headset the eye focuses itself, a drawn blur is a
  comfort and legibility risk.
- (c) taken as VOLUME of the core (relief and light), not as its position: our core lies on the inner elastic sheet under
  a pale cap (bio D-1, F-080); the film's yellow mass lying open in the channel with no cap is not our science. The
  core is a lumpy paste (lipid and debris), NOT a field of beads: the bubbly foam cells stay clusters at the shoulders
  (bio D-3).
- (d) already ours with the true order: pale platelet head at the tear, red tail downstream (the film's all-red clump
  is not taken). (e) already ours (the sim's cells).
- The heart: not changed. Its wet film is already a GGX lobe on the baked maps (K.3.3, R12 Q4.3); the film's broad
  highlight facing the camera would need a second, camera-side key on a program shared with route S: proposal only.

As built (`uShow.w` = 1 on the V3.1 section only, set in cutaway.js; Scene 4 and the U01 cutaway draw exactly as before;
`?dev=u02-art art=section lookpass=0` shows the section without it):
- Relief, no texture: a height field in model metres, turned into a shading normal by screen-space derivatives after the
  colour branches (no new varying, no map). Each cut layer swells a little out of the cut (0.09 x min(T, 2 cm), zero
  at its two edges so the field stays continuous); the core swells up to 4.5 mm in its middle, plus a lumpy relief
  from its own mottling; the foam clusters are bubble domes; the fat lobules cushions; the far half's lining a low
  ripple drawn from its mottling, elongated along the flow (wet). The fine relief fades out where one pixel covers more
  than 2-3.5 mm drawn (the headset at 1.55 m: about 1.8 mm per pixel, full relief; the old 2 mm paving grain shimmered).
- Declared light, added to the slate stage (D-048): a soft warm STUDIO KEY from above the student, world direction
  (-0.35, 0.7, 0.62), colour (1.0, 0.9, 0.8). It gives modelling (0.22 x albedo x n.l on the cut face; a third of that
  on the far half) and the wet lobe (cut face 0.1 x (R.L)^14, far half 0.18 x (R.L)^6, plus half again at grazing
  Fresnel). The lobe never lies on the plaque's hump or on the clot (masked by the plaque thickness under the lining and
  the clot flag): the clot stays matte, and bio defect 4 holds. The room key and fill are unchanged; the cut face's
  slate lift drops from 40 % to 20 % to pay for the studio key.
- Warm scatter (a fake of subsurface light): + albedo^2 x (0.08 + 0.2 s) x the key colour, s = 1 in the lining and the
  cap (fading over 6 mm of model depth), 1 on the far half's lining off the hump, 0 elsewhere. Deeper and redder than
  the lit colour, bounded by albedo^2: nothing glows.
- The trough: the cavity term toward the cut edges darker (sides 0.64 of the back; was 0.84); ambient occlusion at the
  throat: the far half up to 30 % darker as the open channel closes (smoothstep 0.3-0.95 of the closed fraction), so
  a narrowed or blocked throat reads closed in.
- Measured (desktop 1280 x 800, fov 34, narrowed 65): the hump at most 174 against the lining's 227-230 (before 182
  against 216-221); the lining's mean 187 -> 206, its edge by the cut 149 -> 154; the balloon at most 224, below the
  lining (never the brightest thing). Evidence: `docs/research/evidence/T-009/look-ref/` (before | after sheet:
  healthy, narrowed 65, torn + clot, blocked, balloon, the tear close; and the tilt proposal).
- Tilt proposal for xr (D-049, xr decides): a view about 15 degrees from above (the cut face's top turned 15 degrees
  toward the student, or the section 15 degrees below eye level with its face kept vertical). The top of the slab then
  shows as a lit strip, the trough's floor opens and the section reads as an object; at 25 degrees the upper cut band
  begins to hide the top of the far half. Never turned with its underside showing (top away from the eye): that reads
  as seen from below. Dev: `stilt=-15`.
- Wrong if: the core reads as beads or foam cells throughout; any sheen on the hump or the clot; any part of the
  section brighter than the lit lining except the cut's own wet highlights; the ripples or the core's relief crawl
  when the head moves (device check).
- Cost: 0 new programs (same source, a uniform), 0 draws, 0 triangles, no texture, no varying, 0 uploads, 0 per-frame
  allocations. Per pixel on the section only: one fwidth, four derivatives and a few multiply-adds. Bytes (HEAD d92db5a
  + model-material.js, cutaway.js, the dev scene): boot-shared +239 B (gzip +533 B), main 0, boot-u02 0. The raw bytes
  were paid by compacting this file's GLSL (comment-only lines folded onto the next code line, no padding spaces inside
  parentheses: about 1.9 kB); gzip is the feature's own cost. Known minor: in close desktop frames the relief shows a
  faint kink at a few of the cut face's mesh column edges (the height comes from interpolated values); not seen at the
  seat framing.
- Bio add-on C-1..C-5 (`bio-2026-12-11-look-pass`, PASS-WITH-FIXES), MEASURED in sRGB on the PNG frames at xr's D-049
  place (V.12.5), state narrowed 65 (desktop 1280 x 800, fov 34 from E) and the tear close (`look=close st=torn`, fov 34,
  0.6 m along the face normal); evidence `docs/research/evidence/T-009/closer-art/after-narrowed-fov34.jpg`,
  `after-tear-close.jpg`. Pixels are picked by projecting the section's JS twin (`cutawaySection`, the core lens and the
  cap's slope stretch of the vertex shader) with the same camera; checked against the frame (the face's top edge at
  x = 0 projects to row 96 / 239 and the frame shows it at row 96 / 239). Results:
  - C-1 core (x -0.105..-0.045 model m, the lens minus 3 % at its top and base; the tear frame without +-9 mm round the
    fissure): narrowed 16,788 px, tear close 17,924 px. Mean hue 42.0 / 42.0 deg (band 38-50: PASS). Darkest 10 %: mean
    hue 42.0 / 42.1, lowest hue in it 38.2 / 37.4 (>= 32: PASS); HSV value at the 10th percentile 0.447 / 0.459, mean of
    the darkest 10 % 0.427 / 0.435 (>= 0.40: PASS read as the set's level); per pixel, 0.43 % / 0.11 % of the core pixels
    lie at V 0.36-0.40, all on the soft paste rim (albedo x 0.78 at the lens edge): a strict "every pixel" reading would
    fail by those few rim pixels; not changed (no fix is ruled for C-1; bio to say if the rim must lift). No core pixel
    under hue 25 (lowest 35.6 / 33.9): PASS. 60 / 144 near-grey pixels (saturation <= 0.12: clefts' glints, calcium)
    left out of the hue figures.
  - C-2: the wet lobe on the core's cut face stays (allowed); the "wrong if" line above stays binding.
  - C-3 the core's relief inside its outline: by construction (the core's height term lives only inside `inCore`, 0 at
    the core's top and base) and MEASURED: the look pass's luminance ratio (on / `lookpass=0`) along cap rows over the core
    (x -0.105..-0.045) at 0.15 / 0.5 / 0.85 of the cap: mean 1.312 / 1.272 / 1.242, sd 0.035 / 0.029 / 0.041; on the same
    rows where no core lies under the cap (x 0.10..0.16): sd 0.050 / 0.059 / 0.065: no extra shading of the cap band
    from the core. The cap band from the lumen line to the core's top is at least 8 px (fov 34) / 4 px (fov 60) wide
    over the whole core outside the tear: the relief never reaches the lumen line: PASS.
  - C-4 lining (far half, angles 1.25-1.75 pi, x -0.285..-0.205 and 0.235..0.285: off the hump, away from the throat):
    narrowed 2,361 px mean sRGB 189,168,156: G/R 0.887, B/R 0.826 (>= 0.85 / 0.78: PASS); tear close (189 px in frame)
    0.887 / 0.825: PASS. The scatter colour is NOT changed (`albedo * albedo` stays).
  - C-5 cap band at the crest (x -0.035..-0.005, 1.8-3.1 mm under the lumen line, under the cap's 4 mm and below the
    lining line): 247 px mean 197,178,172: G/R 0.903, B/R 0.871 (>= 0.90 / 0.85: PASS, 0.003 margin on G/R); in the tear
    close frame (crest out of frame; the same band at x -0.065..-0.045) 0.905 / 0.871: PASS.
  - Hump: brightest far-half lining in the narrowed frame luma 226 (98th percentile 220), the hump (clot pixels left
    out) at most 219 (p98 207); tear close 222 / 216: never brighter: PASS.
  - Flow ripple: along the flow at the back of the far half (three rows, healthy upstream part) the look pass raises the
    luminance sd from 4.9-6.5 to 7.9-8.1 (4.4-5.3 % of the mean, the same largest pixel step as without it, 29-37 from
    the flowing cells): a soft mottle, not folds: amplitude kept.

#### V.12.5 The section closer (D-049: slant 1.30 m, ~60 x 25.5 deg, tilt 15; T-009, 2026-12-11, cell-lookdev-artist; desktop evidence only, device checks owed)

xr moved the section (src/core/u02-layout.js `SECTION_V31` = R 1.30 slant, elevation +9.5, the face pitched to E and its
top turned 15 degrees further towards the student, yaw +3). The art's numbers follow (src/bio/cutaway.js
`SECTION_PLACE`, a design copy of `SECTION_V31`, which wins; `sectionLayoutV31(scale, place)`; the art's own placement of
`createCutawayModel({ layout: 'v31' })` now equals xr's, which route V overrides anyway; the dev sheet
`?dev=u02-art art=section` stands the section at xr's place, `place=155` = the old place, `stilt=<deg>`, `seye=<m>`).
Evidence `docs/research/evidence/T-009/closer-art/` (`before-155-narrowed.jpg` | `after-130-narrowed.jpg`,
`after-130-blocked.jpg`, `after-narrowed-fov34.jpg`, `after-tear-close.jpg`, `top-edge-eye150.jpg`,
`route-W4-01-xr.jpg`: route main stopped at W4-01 in emulated XR).

Numbers at the face (15.2 px per degree; 1 px = 1.78 mm drawn at 1.55 m, 1.49 mm at 1.30 m; every drawn size in metres
is unchanged: moved, not rescaled; so every feature is 1.19 times larger in pixels):

| Feature (drawn at 100x) | 1.55 m (V.12.1) | 1.30 m (D-049) |
|---|---|---|
| Face 1.50 x 0.5875 m | 51.6 x 21.5 deg | 60.0 x 25.5 deg (tilted, at E: elevation -2.15..+22.55) |
| Healthy channel 0.30 m | 11.1 deg | 13.2 deg (200 px) |
| Wall 7.5 cm: outer / middle / inner (aged) layer | 42 px: 16.5 / 14.8 / 11.0 | 50 px: 19.6 / 17.6 / 13.1 |
| Red cell 13.5 mm (N 17) | 0.50 deg, 7.6 px | 0.60 deg, 9.1 px |
| Platelet 6.1 mm / white cell 17-20 mm (same N) | 3.4 / 9.6-11.3 px | 4.1 / 11.4-13.4 px |
| Cap at 65: crest 1.0 cm / shoulder 5.8 mm | 5.6 / 3.3 px | 6.7 / 3.9 px |
| Lining line (about 3.3 mm) / inner elastic line (about 4 mm) | 1.9 / 2.2 px | 2.2 / 2.7 px |
| Cleft spacing 10.5 mm (needle about 1.3 mm wide, antialiased glint) | 5.9 px | 7.0 px |
| Stent strut 6-8 mm / wire 36 mm | 3.4-4.5 / 20 px | 4.0-5.4 / 24 px |
| Finest grains: inner-layer grain 2.8 mm (5 % amplitude), clot-head fine noise 4 mm, fatty-streak dots 5.5 mm, core fine mottle 7 mm, media ticks 9 mm, lumen mottle 9.6 mm | 1.6 / 2.3 / 3.1 / 3.9 / 5.1 / 5.4 px | 1.9 / 2.7 / 3.7 / 4.7 / 6.0 / 6.4 px |
| Relief fade (pixel footprint 2-3.5 mm drawn) | about 70 % of full | about 99 % (full) |

What follows: (1) nothing falls under a rule it met before (A.4: line from 3 px, dot under 5 px, blob 5-10 px; UI-80
0.15 degree): the struts become continuous lines, the shoulder cap a 4 px band, the clefts and the media ticks coarser
than at 1.55 m. (2) Nothing new shimmers: every pattern is coarser in pixels; the finest (the inner-layer grain, 5 %
amplitude) stays under 2 px as before. (3) Nothing turns mushy: all detail is procedural in the shader (no texture is
magnified), so no grain constant needed a change; the relief is now at full strength from the seat (it was about 70 %):
the "relief crawls when the head moves" row of V.12.4's "wrong if" is a device check (DC-075's run). (4) N: the 0.5-degree
rule taken literally at 1.30 m would give N 15 (11.3 mm); N stays 17 (FACTS F-185 (q): 17 preferred, any N from the smallest
that reads as a disc up to 43 accepted; the sim's ONE `MODEL_ENLARGEMENT`, the label «{CN}» and audit V-01 read it); the red
cell is now 0.60 degree (9.1 px, a clearer disc than 7.6 px). A change of N is the sim's constant and a label, i.e. bio's
and sim's call, not an art number. (5) Counts are the sim's lanes in the model's volume: the same count now covers 1.4
times the solid angle (sparser per degree, never denser): unchanged.

The far edge above the face (item raised with D-049: "the slab edge shows about 1 degree above the face"): MEASURED with
the JS twin projected from E, nothing of the model shows above the cut face's top edge except the far half's own outer
surface (the satin adventitia continuing the face's top band): 0.01-0.03 degree in the middle, at most 0.08 degree (1.2
px) at the two ends; from E - 0.10 at most 0.03. The fat and muscle slab behind the far half (its shelf at the axis
height, its back 14 cm behind the cut in model metres) projects 8-9 degrees BELOW the face's top and is hidden by the face
everywhere; the ends of the far half recede behind the face. The "+23.0" top of xr's scratch model came from a slab box
of the face's full height; the drawn far half is a half tube. Why so little shows: the section stands ABOVE the eye
(+9.5), so the 15-degree view from above holds at the face centre and the channel (about 12 degrees at the healthy
throat: the trough's floor opens, as V.12.4 wanted), but the top edge at +22.5 is seen only about 2 degrees from above:
V.12.4's "the top of the slab shows as a lit strip" does NOT happen at this placement. DECISION: no fix (0 bytes, 0
cost). Only if the eye rises well above E after the seated recentre: +0.15 m 0.13-0.22 degree (2-3 px), no brighter than
the band below (measured 176-182 against 168-177); +0.30 m (standing up) 0.43 degree, a 5 px pale strip, luma 232-241,
above the lining's 226 in the same frame (`top-edge-eye150.jpg`): a breach of V.12.4's "brightest" row for a standing
student only. The cheapest fix if the headset shows it: damp the studio key on the outer surface where it faces up (one
multiply in model-material.js, 0 draws); not done (not visible from E). Device-check note for DC-075 (xr's L3 run): look
for a pale line along the section's top when standing.

Cost: 0 programs, 0 draws, 0 triangles, 0 textures, 0 per-frame work (placement at build time). Bytes (production,
HEAD d7005cd + the lesson agent's uncommitted files in both builds; gzip -9): boot-shared +373 B (gzip +162), index
+0 (gzip +1), boot-u02 0; dev chunks only otherwise. Checks: `bash tools/check.sh` GREEN; route V audit
(`dev=play preview=1 u02=1 route=main limit=1200`) all 22 assertions pass.

#### V.12.6 The section zoomed in (D-051: a shorter piece at a higher M at the D-049 place; T-009, 2026-12-11, cell-lookdev-artist; desktop evidence only, device checks owed)

Owner (D-051 (1)): the wall, the deposit and the channel read too small; show a SHORTER piece at a HIGHER magnification,
target 1.6-2x the D-049 angular size, same place (1.30 m slant, about 60 degrees wide, elevation +9.5, tilt 15), the
deposit whole, the round cut-end profile kept, M one constant.

Built: `SECTION_SCALE` 2.5 -> 2.75 (src/sim/params-v31.js, one line; M = 40 x 2.75 = 110, every label computed: «110×»,
«1 м=9 мм» (9.09 rounded by `groupDigits`), N 16 (15.8), K_M 2,750 shown «2800× удаан»). The piece (`SECTION_PIECE`,
src/bio/cutaway.js; route V only, U01 keeps the 15 mm model): x -0.25 .. +0.29 model metres = 13.5 mm of artery = the
whole deposit (-0.18 .. +0.22: both shoulders, the core, the cap, the tear at -0.09, the clot to +0.14) AND the whole
stent (-0.24 .. +0.28) with 0.01 model metres (0.25 mm true, 2.75 cm drawn) of healthy wall beyond each stent end; both end faces at healthy wall
(the round cross-wise profile). The tools enter flush with the new upstream face (`TOOLS_V31.entry`); the fragment fades
at the new downstream face; the look pass's relief now uses the section's own scale (`uSect.x`, was a typed 2.5: the
relief's slopes look the same at any M). Cost: 0 programs, 0 draws, 0 textures; the piece has the same vertex count
(the grid spans a shorter x), 0 per-frame work.

Why only 1.1x, not 1.6-2x (the binding limit is the HEIGHT, not the length): the face's height is the artery's full
diameter plus the groove fat and the muscle sliver (0.235 model metres); it grows with M whatever the length. At the D-049
place the section must stand between the L3 card band (top -4.25 from E, 1.0 gap: lower edge >= -3.25) and its own
previous top (+22.55 measured, V.12.5) plus a small margin. COMPUTED (JS twin of the section projected from E at the
D-049 transform, the same model that reproduces V.12.5's -2.15 .. +22.55):

| M (SECTION_SCALE) | piece | face W x H (deg) | elevation from E (E - 0.10) | yaw | plaque shoulders (yaw) | 65 throat (yaw, elev) | fits D-049? |
|---|---|---|---|---|---|---|---|
| 100 (2.5), BEFORE | 15 mm | 60.0 x 25.5 | -2.15 .. +22.55 (+1.70 .. +26.63) | -29.9 .. +35.9 | -16.8 .. +26.7 | +0.6, +17.4 | yes |
| **110 (2.75), BUILT** | 13.5 mm | **59.5 x 27.9** | **-3.21 .. +23.89** (+0.72 .. +27.93) | -27.9 .. +37.8 | -18.6 .. +28.8 | +0.4, +18.3 | yes: gap 1.04, top +1.34 |
| 125 (3.125) | 13.5 mm | 66.0 x 31.5 | -4.76 .. +25.90 | -31.7 .. +41.7 | -21.3 .. +31.9 | 0.0, +19.5 | no: lower edge 0.5 below the card top, top +3.4 |
| 160 (4) | 13.5 mm | 79.4 x 39.8 | -8.21 .. +30.57 | -39.6 .. +49.9 | -27.2 .. +38.4 | -0.9, +22.3 | no: 4.0 into the card band, top +8.0 |
| 200 (5) | 13.5 mm | 92.2 x 48.6 | -11.85 .. +35.81 | -47.3 .. +57.4 | -33.3 .. +44.9 | -2.1, +25.6 | no |

Shortening the piece only narrows the section; it cannot help the height. Trimming the fat and muscle slab under the
artery on route V (tried on paper: fat to -0.12, muscle to -0.126, the fat following the outer wall where the balloon and
the stent push it down to -0.129) buys one step (M 120 fits, -3.24 .. +23.93 with the content re-centred), but 120 gives
«1 м=8 мм» for a true 8.33 mm (4 % off; the strip rounds to whole millimetres) and the muscle sliver becomes 0.8 degree:
not built. M 125 is the next step with an exact label («1 м=8 мм»). The owner's 1.6-2x needs about 40-50 degrees of
height: only possible if xr moves the L3 card band out from under the section (for example the card beside it, or the
section's lower slab allowed behind a nearer card), which is xr's and the owner's call (D-049 rejected the nearer card
and the lower section).

Angular sizes at the face (slant 1.30 m; 15.2 px per degree; 1 px = 1.49 mm drawn):

| Feature | D-049, M 100 | D-051, M 110 | x |
|---|---|---|---|
| Healthy channel (lumen 3.0 mm) | 13.16 deg (200 px) | 14.47 deg (220 px) | 1.10 |
| Wall at 15 (inner + middle + outer layer, 0.65 mm) | 2.89 deg (44 px) | 3.17 deg (48 px) | 1.10 |
| Wall at 65 (healthy part, 0.75 mm) | 3.30 deg (50 px) | 3.63 deg (55 px) | 1.10 |
| Deposit at 65 at the throat (lumen floor to the inner elastic sheet, 3.05 mm) | 13.40 deg (204 px) | 14.73 deg (224 px) | 1.10 |
| Open channel at the 65-year throat (0.75 mm) | 3.30 deg (50 px) | 3.63 deg (55 px) | 1.10 |
| Cap at 65: crest / shoulder (drawn) | 1.0 cm / 5.8 mm (6.7 / 3.9 px) | 1.1 cm / 6.4 mm (7.4 / 4.3 px) | 1.10 |
| Red cell (room size kept; N 17 -> 16) | 0.60 deg (9.1 px) | 0.60 deg (9.1 px) | 1.00 |
| Finest grain (inner-layer grain 2.8 -> 3.1 mm) | 1.9 px | 2.1 px | 1.10 |

Rules met: the cap at 65 stays under bio's "about 1.3 cm" (1.1 cm); nothing new falls under A.4 / UI-80 (every pattern is
coarser in pixels); the plaque's shoulders now reach yaw -18.6 .. +28.8, 1.6 / 2.8 degrees past D-049 (3)'s central cone
(-17 .. +26): xr's re-check. The L2 -> L3 spot -> throat direction MEASURED 11.72 degrees (route V audit, limit 14).

Owed by others: the sim's lanes still run the 15 mm model (-0.30 .. +0.30), so cells appear in the air up to 0.15 m
before the new upstream face (and 0.03 m past the downstream one) until `createCutawayFlow` takes `SECTION_PIECE` as its
ends on route V (visible in `zoom/after-*`); the sim's new particle entry must stay inside the piece too.

Evidence `docs/research/evidence/T-009/zoom/`: `before-*` (HEAD cdb1ada, M 100) and `after-*` (M 110) for `?dev=u02-art
art=section` st=healthy / narrowed age=45 / narrowed (65) / blocked / balloon / stent (desktop, from E) and the route
(`dev=play preview=1 u02=1 route=main`, emulated XR: `W4-hold` = `stop=W4-01 holdstop=1`, `W5-tear` = `stop=W5-01 page=2`,
`W7-wire` = `stop=W7-01 page=3`; the shot tool's "VR button not ready" FAIL is the driver already being in XR, PNGs good);
`option-M125-narrowed.jpg`, `option-M160-narrowed.jpg` (`sscale=3.125`, `sscale=4`: what a larger step looks like, no UI
in that sheet). New dev key: `sscale=<s>` (art=section only).

### V.13 The wall close-up (D-052; route V W4, age 15 -> 25; T-009, 2026-12-11, cell-lookdev-artist; desktop evidence only, device checks owed)

One more magnification step into the inner wall at the plaque site, so that "cholesterol goes INTO the wall" is seen:
the lining as one layer of separate cells, a particle passing THROUGH a cell, held in the inner layer and gathering.
Built to bio's binding rules (docs/reviews/bio-2026-12-11-d051.md item 3, D-5..D-7; FACTS F-212..F-217).

#### V.13.1 Scale: one constant

`WALL_SCALE` = 75 (src/bio/wall-closeup.js), `WALL_MAGNIFICATION` = 40 x 75 = **M 3,000**; every size below is computed
from it (`WALL_K` = 3,000 x 10^-6 drawn metres per micrometre). The strip shows «{M}×» only, no scale value (F-217 (1)).
Why 3,000: the largest M whose cut-face window (the inner layer at 25 = 138 um at `siteX`, the elastic sheet, a sliver of
muscle; 156 um) plus the lining seen from above and a plain channel strip fit about 27 degrees of height at 1.30 m
(the D-049 place). M 3,500-4,500 (bio's range) overflows the height at 25 (the section's own inner layer grows 100 -> 138
um even at healthy wall, cutaway.js AGE_TABLE); M 2,000 makes the cells 2.5 degrees and needs a 6-times lining.
`siteX` -0.175 (model metres, the deposit's upstream shoulder): inner layer 100 um at 15, 138 um at 25, read from the
section's JS twin (`cutawaySection`), inside F-213 (112 +/- 55 um at a mean age of 27), thicker at 25 than at 15.

#### V.13.2 What is drawn (one mesh `WallCU_Slab`, one draw, `Bio_TreatmentModel` mode 2)

Frame: origin on the lining's surface at the middle of the front edge; x along the flow (left to right from E), y into
the channel, z towards the student; the cut face is z = 0. Slab 466 um long (1.40 m, 56.5 degrees at 1.30 m), the lining
seen from above 110 um deep, the cut-face window 156 um under the lining's surface, a plain channel strip 20 um.

| Part | Look (true size x M unless named; not the droplets) | Angular size at 1.30 m (15.2 px/degree) |
|---|---|---|
| Lining from above (code 40) | Polygonal, NOT aligned cells (plaque-prone site, F-035, F-212): seeded Voronoi on a staggered, jittered grid, 28 x 24 um spacing (20-50 um along the cut, F-217 (2)); neighbours meet edge to edge, each junction a fine soft furrow (no gap); one oval nucleus per cell, 12 x 7 um, a gentle parabolic dome; off-white (Wall Milk / Lining Rose, F-037), a broad moist sheen, no sugar coat drawn (F-036); the plain channel's tone toward the back | cell 3.7 x 3.2 deg (56 x 48 px); nucleus 1.6 x 0.9 deg |
| Lining's cut edge (code 41) | The cell sheet DRAWN 4 um (true about 1 um, F-212: x4, needs **V.note.21** «Дотор давхрааны эсийг зузаан зурсан.» in the turns, F-217 (2)); a cut nucleus (dusky lens) wherever a nucleus crosses the cut, the bulge 2.5 um over the sheet (art estimate, F-212; 1.6 times the drawn sheet, rule: at most 3); junctions as a faint line (no notch, no gap); a faint basement line at its underside (unnamed) | sheet 0.53 deg (8 px); bulge 0.33 deg |
| Inner layer (code 42, above the sheet) | SOLID tissue (F-213, D-6): pale matrix (Cap Ivory into Lining Rose, brighter under the lining) with faint wisps; a few spindle smooth-muscle cells (one per 80 x 30 um cell at most, half-length 24-35 um, 4.8 um thick at the middle, tapered ends; each a cell lying in the matrix: a fill a little warmer than the matrix toward Media Rose at about its brightness, soft edge, no outline or relief, a darker cigar nucleus 15 x 2.6 um; no orientation rule, F-214; C-3); held fat as pale yellow droplets drawn 3-8 um (ENLARGED with the particles: real extracellular droplets are 30-400 nm, F-216; covered by NOTE.note.5 and NOTE.note.14) DEEP in the layer, within about 40 um above the sheet (F-216), appearing with age (`gather` 0 at 13 -> 1 at 25; F-072) | 13.2 deg at 15, 18.1 deg at 25 |
| Inner elastic sheet | Distinct, continuous, bright glassy line, gently wavy (+-1.5 um, about 42 um period), a few small openings (nothing passes through), a soft shadow on its media side; 2.5 um (art estimate, no number found, F-214); unnamed | 0.33 deg (5 px) |
| Middle layer sliver | Muscle cells cut ACROSS (round-oval profiles about 5.8 x 4.8 um in staggered rows, a round nucleus in 4 of 10), Media Rose toward Cap Ivory, low contrast (F-214, D-7); never spindles along the cut | 27 um at 15, about 15 um at 25 |
| Channel strip (code 43) | Plain (no blood cells, F-217 (7); NOTE.note.7 stands), the lining's tone fading into the slate at its top and ends | 20 um |

Particles are the sim's (one InstancedMesh in `anchors.particles`); the art gives the places:
`zones.channel` (arrival over the lining), `zones.lining` (surface y 0, underside -4 um x M, tallest nucleus),
`zones.crossings` (front-edge spots in a cell's thin part, >= 4 um from any junction: the particle goes THROUGH a cell,
F-215, F-217 (4)), `zones.maxParticleM` = 0.6 x the drawn sheet = 7.2 mm drawn (0.32 degree, F-217 (3)),
`layers(age)` (the sheet's top and underside, `restY0` under the lining .. `restY1` above the sheet, the preferred deep
band `deepY0` .. `restY1`, F-216). At 0.3 degree a particle is enlarged K = 6.8 mm / (20.5 nm x 3,000) = about 110
(NOTE.note.5, computed by the sim). No red-cell anchor (F-217 (7)). Time: the one age clock (bio (g)); `setAge` is
uniforms only; `setParams({ gather })` lets the sim tie the droplets to its own gathered particles.

#### V.13.3 Light and placement

The section's declared light: the room daylight (ROOM_SHARED) with wrap, the look pass's warm studio key and scatter, the
slate stage's lift (`uShow.y` 0.4). Placement is xr's; the dev view (`?dev=u02-art art=wall`, keys `age`, `ctilt`,
`ldl=0`, `look=close cx=`) stands it at the D-049 place, yaw 0, pivot at `WALL_CENTRE_Y`. RECOMMENDATION to xr: tilt
the close-up about 30 degrees towards the student (not 15): at 15 the lining from above is a 1-2 degree sliver (the
cells do not read as a layer of separate cells, `wcu-15-tilt15-*`); at 30 the cobblestone fills about 5 degrees
(`wcu-15-tilt30-desk.jpg`) and the cut face stays square enough.

#### V.13.4 Wrong if

The lining shows a gap, hole, notch or a darker line wider than a furrow between cells; a particle is drawn wider than
0.6 of the drawn sheet where it crosses, or travels along a junction; the inner layer reads as an empty space or a fluid
pocket; the middle layer shows long spindles along the cut; any blood cell in view; fat below the elastic sheet; the
held droplets as gold as the particles (they are paler, Lipid Yellow into Foam Butter); the sheet's line as a zig-zag.

#### V.13.5 Cost

0 new programs (mode 2 of `Bio_TreatmentModel`: same source, uniform `uMode` 2; one new uniform `uWall`), 1 draw,
1,506 triangles at seed 52 (104 cell fans, the 466-column cut edge, the face, two end faces, the strip; re-counted
2026-12-11), 0 textures, 0 per-frame
work (age = 4 uniform floats), build about 20 ms at load. Fragment: no loops, no per-pixel noise beyond two 4-hash
value noises on the inner layer and one hash grid per layer (codes 40-43 branch per primitive). Bytes (production, HEAD
5b6e9db + these files; gzip -9): boot-shared +4,841 B (gzip +1,407) for the GLSL; `wall-closeup.js` is dev-only until
route V imports it: about 6.2 kB minified, 2.9 kB gzip standalone (less inside a chunk). In all about 4.3 kB gzip when
wired: over the 3 kB ask by about 1.3 kB (render / main session to rule).

#### V.13.5a Fixes after the sim's wiring (2026-12-11, sim 7cd4994 report)

- Stray droplets: three tan 6-8 um discs sat 60-100 um above the elastic sheet even at gather 0 (`wl-18-mid.jpg`,
  `wl-15-close.jpg`). Cause: the droplet test `step(h, 0.55 * band)` is true where the cell hash is exactly 0 (float32
  `fract(sin(..) * 43758.5)` is 0 in about 1 of 256 cells: 3-4 of the 884 nine-um cells of the face). Now a strict
  `h < 0.55 * band`: droplets exist only inside the 40 um deep band (F-216) and only with gather > 0. Checked: age 13
  (gather 0) shows none; age 25 shows them only above the sheet.
- `wallCloseUpAge` no longer allocates (module scratch for the section twin); `stats().gather` reports the uniform the
  sim drives (`uWall.y`), not the age schedule. Geometry unchanged (attribute and index hash identical to 7cd4994).
- Bytes (production, gzip -9 per file, route V with the close-up imported): `wall-closeup.js` 2,491 -> 2,477 B in
  boot-u02; the mode-2 GLSL in boot-shared 1,318 B, unchanged within 4 B. Not much more can go without changing the
  look: per-line tabs in the mode-2 GLSL are 14 B, in the whole model GLSL 277 B. A route-V-only chunk for the GLSL
  saves nothing: boot-u02 is itself on the route V gate (every boot chunk counts, each gzipped alone). The real lever is
  a build step that strips leading tabs from shader template literals: about 1.9 kB gzip on route V (main 0.97 kB,
  boot-shared 0.91 kB, boot-u02 0.04 kB; regex on the built chunks); render owns webpack.config.cjs.

#### V.13.6 Streak dots on the section limited to the plaque side

model-material.js: the cut-face fatty-streak dots (and the white-cell gathering under them) now draw only on the
plaque side, below the channel (`vB.x < vB.w`: the section y under the lumen bottom), never in the upper healthy wall where nothing
enters (sim request). Evidence `section-25-streak-lower-only-desk.jpg`.

#### V.13.6a Inner-layer spindles as cells; droplet size text (bio close-up review C-3, C-4; 2026-12-11)

- C-3: the spindle smooth-muscle cells were grey lenses with a relief step (a bright top rim and a dark under-rim) and
  read as slits or clefts. Now each is a cell lying in the matrix: a fusiform body (parabolic taper, 4.8 um at the
  middle), the matrix tinted a little warmer (toward Media Rose at about its brightness: x (1.04, 0.92, 0.89)) fading
  over the outer half of the body (soft edge, no outline), a darker cigar nucleus (15 x 2.6 um, Elastic Model into
  Media Rose); no relief at all (`bump` 0 for spindles). Same count and places (one per 80 x 30 um grid cell, hash <
  0.45), same branch, about the same arithmetic (one divide added, the relief term removed): no cost added. Bytes: boot-shared -52 B raw, -4 B gzip (production, HEAD
  e9575dd vs HEAD + this change, gzip -9 per chunk).
- C-4: the droplets are not "true size x M": real extracellular lipid droplets are 30-400 nm (F-216), the drawn 3-8 um
  are ENLARGED with the particles (NOTE.note.5, NOTE.note.14); V.13.2 and the table caption corrected; the stale
  "1 um sheet at true height" comment in wall-closeup.js corrected (the sheet is drawn 4 um, V.note.21).

#### V.13.7 References (ideas only; links, licence with each; nothing copied, traced or downloaded)

| What | Link | Licence | Used for |
|---|---|---|---|
| Endothelial cell sizes, thickness, junctions | Krüger-Genge et al. 2019, Int J Mol Sci, https://pmc.ncbi.nlm.nih.gov/articles/PMC6769656/ | CC BY 4.0 | cell size and the thin sheet (F-212) |
| Artery wall layers, the wavy internal elastic membrane, muscle in circular sheets (micrographs) | OpenStax A and P 2e 20.1, https://openstax.org/books/anatomy-and-physiology-2e/pages/20-1-structure-and-function-of-blood-vessels | CC BY 4.0 | the layers' order and look; media cut across in a lengthwise cut (F-214) |
| Smooth muscle cell shape | OpenStax A and P 2e 10.8, https://openstax.org/books/anatomy-and-physiology-2e/pages/10-8-smooth-muscle | CC BY 4.0 | spindles in the inner layer (F-214) |
| Early human coronary lesion: lipid deep in the thickened intima | Nakashima et al. 2007, ATVB, https://pubmed.ncbi.nlm.nih.gov/17303781/ (abstract) | abstract (no image used) | where the droplets gather (F-216) |

Evidence `docs/research/evidence/T-009/wallcu/`: `wcu-15-tilt15-desk.jpg` and `wcu-15-tilt15-xr.jpg` (age 15, xr's
present tilt 15, desktop from E fov 60 / emulated XR), `wcu-15-tilt30-desk.jpg` (the recommended tilt),
`wcu-25-tilt30-desk.jpg`, `wcu-25-tilt15-xr.jpg` (age 25: the sheet lower, the droplets deep), `wcu-15-close-desk.jpg`,
`wcu-25-close-desk.jpg` (look=close: the drawn 4 um sheet, the cut nuclei, a particle in the sheet), and the dev
stand-in particles (6, 0.3 degree, MeshBasic, dev only) on their way, on a cell, inside the sheet, under it and deep.

CURRENT frames (C-5, recaptured 2026-12-11 after the stray-droplet fix 6621921 and C-3; all earlier copies replaced):
- With the SIM's particles (`?dev=wallcu-ldl`, sim-driven gather): `wcu-ldl-{15,18,21,25}-close.jpg` (look=close,
  fov 30) and `wcu-ldl-{15,18,21,25}-mid.jpg` (from E, fov 24: the whole cut face). No droplet at 15 or 18; at 21 and
  25 droplets only in the deep band just above the elastic sheet; spindles read as soft pink cells with a darker nucleus.
- The art view (`?dev=u02-art art=wall`, dev stand-ins): the seven `wcu-15-*` / `wcu-25-*` frames above, same names
  and parameters, recaptured at the same state.
- Superseded (sim's folder, not art's): `docs/research/evidence/T-009/wallcu-ldl/wl-*.jpg` predate both fixes (stray
  droplets 60-100 um up, slit-like spindles); use the `wcu-ldl-*` frames here instead.

### V.14 V4 (D-053, D-054; T-010 wave 2a, 2026-12-11, cell-lookdev-artist; desktop evidence only, device checks owed)

Built to the V4 teacher plan part 4 (art list), the V4 design spec parts 3-4, bio's teacher-spec review (1.2, 1.3, 2.1,
part 3) and bio's binding V4 script ruling relayed 2026-12-11 (`docs/reviews/bio-2026-12-11-v4-script.md`, F-035 note).
Evidence `docs/research/evidence/T-010/art/`.

#### V.14.1 The close-up lining: the branch site's patch is the base look; step 1 adds only a model mark

| What | Look and rule | Source |
|---|---|---|
| Lining outside the patch | Long cells lined up with the flow, tapered ends interlocking along it: seeds on staggered columns 42 um apart along the flow, 16 um across, Voronoi with x counted 1/3 (`WALL_CLOSEUP.lined`): cells about 42-55 um tip to tip, 16 um wide, one oval nucleus each, longer along the cell (14 x 6.4 um) | F-035 (30-50 x 10-30 um, aligned in steady flow) |
| The patch (`WALL_CLOSEUP.patch`, a rounded box centred 50 um back from the cut, 270 x 116 um) | Rounder polygonal cobblestone cells, not aligned: the SAME seeds pushed apart to an even spacing (about 28 um, the cell number kept), metric 1; the pair metric blends at the patch's edge; the cut edge's front row never moves (the cut edge stays the lined-up row's) | F-035 (polygonal where flow is disturbed, branch points), F-212 |
| THERE FROM THE START | The rounder patch is part of the base look when the close-up opens. **The step 1 press does NOT turn long cells into round ones** (bio ruling 2026-12-11, binding) | bio v4-script ruling; F-035 note |
| Step 1's change (`setLining(s)`, s 0..1) | Only small surface marks on the patch's cells: raised dots about 2.6 um across (Media Rose, 60 %), about one per 110 um^2, rising from the patch's middle outward over the run; a MODEL of the "sticky" lining (F-073: the lining displays sticky molecules), real molecules are nanometres: the strip carries «Загвар». The sim's held share at the patch follows its own `setLiningState` | F-073, F-218; bio teacher-spec 1.2 step 1 |
| Hint (`setLining(0, hint)`) | Before the press, the patch's cells lift a step brighter (W4-01.h1.1 «Тодруулсан эсүүд»); a steady lift, never pulsing | UI hint, not tissue |
| Whole lining | One tiling; where three cells of different metrics meet, a sliver may stay unclaimed: a plain lining underlay 0.4 um under the cells fills it; no gap, hole or notch | F-070, F-071, F-212 |
| `zones.patch` | x0..x1 along the front edge (+-101 um) and the box (cx, cz, rx, rz) for xr's `Closeup_Lining_Site` and the sim; `zones.seams`: the front edge's junctions inside the patch (8 um clear of the next) | - |

Wrong if: the press reshapes any cell; the marks pulse, glow or read as holes; a mark outside the patch; any cell gap.

#### V.14.2 The white cell at M 3,000 (step 3, `createCloseupWhiteCell(cu)`)

| What | Look and rule | Source |
|---|---|---|
| Size | 8 um across (a monocyte in flowing blood, S1 D.6 model value; F-020 6-8 um): 24 mm drawn, about 1.1 degree at 1.30 m, one fifth of a lining cell's length. NOT the "12-17 um" of the V4 plan's art list: that is F-144's 12-17 CENTIMETRES at 20,000x (= 6-8.5 um), or the smear size of F-022. A press target that needs to be larger is xr's proxy, never a larger cell | F-020, F-144, F-022 |
| Above the lining (rolling, stopped) | Whole: a rough sphere slightly flattened on the lining (it flattens more when it stops, D.8), Leuko Pearl, a soft folded surface that turns with the roll; no nucleus seen (D.3) | F-020, F-023, D.3, D.8 |
| Squeeze (t 0..1) | Its volume passes in two lobes through a waist 4 um across BETWEEN two lining cells at a seam of the cut edge (`zones.seams`); the seam is the lining's own junction, nothing is torn and nothing stays open | F-158, D.8 |
| Below the lining | CUT by the face like the tissue round it (a section drawn on the face: pale cytoplasm, the indented / kidney nucleus once it is mostly through, a soft darker edge, no outline) | F-022 (nucleus shape), F-073 |
| Engulf (0..1) | Two droplets lie in the inner layer beside the place it settles; a broad arm of the cell reaches round each and draws it in (0-0.5 the first, 0.5-1 the second); inside, they show in the cell's section; the cell grows about 4 % per droplet. Droplets drawn 3.4 um (ENLARGED with the particles, NOTE.note.5 / 14), Lipid Yellow into Foam Butter, as pale as the held droplets | F-073, F-216, V.13.2 |
| Where it rolls | Only along the lining at the patch (bio ruling 2026-12-11); the sim picks a seam inside `zones.patch` | F-062 (over the plaque only), D.8 |

Cost: ONE mesh `Cell_White_Closeup` on the close-up's own `Bio_TreatmentModel` material (0 programs; +1 draw only while
shown), 1,604 triangles (lathe 32 x 24, section strip, two droplet fans), posed on the CPU in about 0.2 ms (desktop
node; no allocation), about 30 kB of vertex data per changed pose. Wrong if: the cell is wider than about 1/4 of a lining
cell; a nucleus shows on the whole cell above the lining; the cell goes through a cell's middle, a hole, or the seam
stays open; the droplets glow or look golden.

#### V.14.3 The panorama pod (`createPodHull({ podForm })`, D-054 (3))

| Form | What is drawn | Draws |
|---|---|---|
| `panorama` (default) | No side membrane. The SILL RING: the membrane below -27.8 all round, a flat top 0.11 m deep (RBC Thick at the membrane, Thin at the rolled inner lip, radius 16 mm); the BROW: the dimple above +38 with a Capsule Pearl lip; five struts (4 cm, Capsule Pearl #E6DED6, matte) at yaw +-55, +-125, 180, inset 2 cm inside the membrane line; no glass surface; no rim line | 2 (`Pod_Membrane`, `Pod_Lip`) |
| `window` (fallback A) | Membrane with the window yaw +-62, -27.8..+36, corners 8, lip 14 mm | 3 |
| `classic` | Today's pod (+-44, -27.8..+25, corners 12, lip 22 mm) | 3 |

Capsule Pearl comes from rows 0-1 of the existing 128 x 256 map (the skirt's foot, never seen): no new texture.
The graphite console hump is xr's (src/core/cockpit.js): the panorama's level sill replaces it (spec 3.2) when xr
switches it off. Not decided here: the gate (DC-UI-55, adults first) and every angle (xr).

#### V.14.4 V4 pictures (`src/bio/v4-pictures.js`)

- `embolusPicture()` (W6-02, 5c): the coronary artery ON the heart's surface (wall, channel), the plaque under the
  lining with its crack and the clot on it (dark tail, pale head), a small piece on its way (dotted path along the flow)
  and the same piece stuck in a tiny vessel INSIDE the muscle, with a small paler patch beyond it; the flow arrow in ink;
  muted tissue colours, no spray, no drip; `labelSlot(rect)` top left for the «Загвар» plate (the words are SCRIPT's).
  The embolus is second to the clot at the crack (bio 2.1): the picture is a still, never an animation.
  Line widths (UI-80, `audit:line-width`, fix 2026-12-11): every stroke in the drawing is at least 0.15 degree on the
  panel (`panel.degPx`), including the muscle fibres (were 0.09 degree: now at 0.15, so fewer, 15 instead of 22, and
  fainter, alpha 0.09 instead of 0.12, to keep the page as light as before); the piece's path is a dashed line with butt
  ends, dash 0.5 and gap 0.6 degree (was 0.075 / 0.33: a dotted line that fine shimmers). The «Загвар» slot is unchanged.
  Pictograms (stroke 6 % of the drawn square) and step chips ('todo' ring 5 %, tick 9 %, 'now' ring 12 % of the chip)
  pass when the square is at least 2.5 degrees (pictogram) or 3.0 degrees (chip) on the panel; the risk / habit card
  pictures are drawn larger than that. A smaller placement must raise the factors, never draw thinner.
- Pictograms (path strings, 100 x 100, ink + Accent Deep; Mint only on habits): risk cards smoke (cigarette and smoke:
  smoking and others' smoke), alcohol, pressure (gauge high), cholesterol (particles in a vessel, arrow up), diabetes (a
  drop and a meter: the "treated and kept under control" card; no sweets), inactive (a sofa and a screen), diet (a salt
  shaker: much salt), weight (a scale: the risk, never a body), age (hourglass), family (two linked, one below:
  heredity); habits move (running), noSmoke (cigarette in a crossed ring, Mint Deep), fruit (apple, Mint leaf), share (a
  home with a Mint heart: talk at home, check-ups for adults). No red, yellow or plum in any pictogram; no food named,
  no family member shown smoking.
- Step chips 1-5: 'todo' thin Accent Deep ring + ink number, 'now' thick ring, 'done' Accent Deep disc with a drawn white
  tick (never Mint, no glow: a neutral progress mark, bio 1.3 item 4; never colour alone).
- `createV4IconAtlas(96)`: one 768 x 384 canvas (1.1 MiB RGBA, under the 2 MiB upload rule), drawn once; `cellOf(name)`
  gives the pixel box and uv.

#### V.14.5 Route V's room mood and the tissue colours under it (spec 4.4: dE2000 <= 3)

`src/bio/lighting.js` `ROOM_MOODS` / `setRoomMood('v4')` (route V only: called once at boot by route V's body,
`createBody`; every other route keeps 'day'): key "Warm Day" #FFEEDB at +10 %, hemisphere sky #DCE6F0 (cool fill from
above), ground #8F8273 (warm floor bounce); written to the room programs (`ROOM_SHARED`: section, close-up, heart
model), the bio cell rig's room values and the two stock lights. The palette's lit values stay defined against the
daylight (model-material `litReference`), so this IS a light change on the tissue, measured here. Not built: the
end-of-lesson key lift (+8 % over 2 s, spec 4.4) - render / xr own the ramp; Dusk Blue backdrop: render.

Measured on desktop captures, same views, `?dev=u02-art roomrig=day|v4` (the section and close-up views build no body,
so they start in 'day'), `docs/research/evidence/T-010/art/de2000.py` (CIELAB D65, CIEDE2000, region means in linear
light); rows in `de2000-final.txt`:

| View | Regions | Worst dE2000 | Verdict |
|---|---|---|---|
| Section, st=narrowed (65) | adventitia 0.85, media 0.72, lining 1.37, fat 0.55, plaque core 0.42, cap 1.08, lumen haze 2.31 / 1.57, muscle 0.31 | 2.31 (lumen haze; tissue <= 1.37) | PASS |
| Section, st=blocked | as above; clot tail 0.43, clot head 0.83 | 1.36 | PASS |
| Close-up, age 25, tilt 30 | lining from above 1.28, lining's cut 0.63, inner layer 0.78, droplet band 0.76, media 0.53 | 1.28 | PASS |

The shift is mostly b* (yellow) down 1-3 on the pale rows (the cooler sky fill); no row changes hue class; the look
pass's own studio key is in the shader and unchanged. Bio confirms that no tissue looks "healthier" or "sicker" by it.
Red cells in the section (BIO_SHARED room values) were not measured separately (too small in these frames).

### V.15 The hands kit: gloves, wire handle, inflator, tokens, the heart in the hand (D-056, D-057, D-058; T-011, 2026-12-12, cell-lookdev-artist; desktop evidence only, device checks owed)

`src/bio/hands-kit.js`, loaded ONLY with `hands=1` (the lazy chunk `hands` that `src/scenes/u02-world.js` imports with
the hands layer). What the drawn hands are and what they hold. Everything is procedural; evidence
`docs/research/evidence/T-011/art/` (dev view `?dev=u02-art&art=handskit`, `look=seat | g0..g3[s|o|f|t|b] | wire | vise
| tools | gauge | tokens | chips | risk | heart | mark0..2 | link`; `kit=heart` the hand hearts alone, `link=1` the palm
copy linked, `dial=demo` the dial parameter demo, `wslide=0..1` the third vise's own place on its rail: all dev only).

Revision 2 (2026-12-12, after `docs/reviews/bio-2026-12-12-hands-slices-build.md`, defects 4, 10, 13, 16, 18): the wire
handle's torquer is a PIN VISE (V.15.3); only ONE dial ships (V.15.4); the copy of the heart is UNLINKED by default and
its own length is recorded (V.15.6); frames 14-25 (V.15.8).

#### V.15.1 Look, palette and light

The kit is INSTRUMENT, not tissue: warm white, the interface cyan and its deep tone, slate and steel. No red, yellow /
orange or plum anywhere in it (V4-DESIGN-SPEC 4.1: those carry meaning in the tissue). Stylised and friendly (round,
chunky, no outline, no plastic shine: roughness 0.82 for the gloves, 0.58 for tools and chips), never a cartoon hand
with a face and never a skin tone.

| Swatch | Hex | Used for |
|---|---|---|
| Glove | #ECE7DE | glove, the inflator's handle |
| Lagoon Cyan | #5FCFE0 | what the hand acts WITH or ON: the index fingertip, the cuff band, the pin vise's middle band (where the fingers hold), the squeeze lever |
| Accent Deep | #0E6E7A | rims and trims: chip rim, the cuff's line, the pin vise's two ridged grip sleeves, valve ring, plunger knob, barrel marks, needle hub |
| Ink | #1B2530 | gauge ticks, digits and needle |
| Card | #E4E0D8 | chip faces (behind the pictograms), gauge face, pump barrel |
| Raised | #EFECE5 | sheath hub |
| Slate #6E8796, Steel #9AA1A8, Alloy #C6C9CB, Film #C4D0D6 | - | rail, saddle, bezel, hose; stops, pad, the pin vise's nuts and jaws, nozzle; the wire; the sheath |
| Mint #57C79B (Mint Deep #1F7A5C kept in the set) | - | ONLY the gauge's green zone (the rescue: V4-DESIGN-SPEC 4.5 (2)) and the Mint the habit pictograms already carry |

One texture: the V4 icon atlas (`createV4IconAtlas(96)`, 768 x 384, V.14.4) with the Card colour laid behind the
pictograms and the twelve swatches painted into its three free cells; a part's colour is one swatch (all its vertices
share one uv, so the base level is read and nothing bleeds). Two stock materials on it (`handsKitMaterials()`):
`Kit_HandsRest` (`fog: false`: the gloves are rest-frame, never mixed away by the world fade or the calm glass, like the
controller models they replace) and `Kit_HandsWorld` (`fog: true`: tools and chips are covered like the world).
The stock lights light them (the room's key from the student's left, K.1.3, V.14.5): a face turned to the student is on the
shade side, so the gauge's dial (face, zone, ticks, digits, needle) is shaded with a normal turned 35 degrees towards
the upper left (`DIAL_N`): the dial a student reads is lit like the card it is. Nothing else is faked.

Wrong if: any kit part is red, yellow, orange or plum; the glove reads as bare skin; a word or a unit is drawn on a
tool; Mint appears outside the green zone and the habit pictograms; anything of the kit pulses, glows or blinks.

#### V.15.2 The glove (`createGlove('left' | 'right')`)

| What | Value |
|---|---|
| Size | wrist to middle fingertip 0.170 m, palm 0.081 m wide, with the cuff 0.205 m; fingers 17-20 mm thick (chunky on purpose) |
| Parts | palm slab, ball of the thumb, cuff (sleeve, Lagoon band 14 mm, Accent Deep line, closed round end: no hollow), five digits of 8-sided rings; the index's last bone is Lagoon (the finger that pokes) |
| `setGrip(0..1)` | the middle, ring and little finger curl (74-78 / 96-98 / 54-56 degrees at 1); the index stays straight: grip 1 alone is the POINTING hand; the thumb lies forward as on a controller's top |
| `setPinch(0..1)` | the index bends as on a trigger (35 / 55 / 30), the thumb's pad comes down 3 mm over its first bone (a key pinch; the thumb's pose is solved, `DIGITS`); grip 1 + pinch 1 is the closed fist |
| How it bends | a smooth arc at each joint (the angle, not the position, is blended: no collapse), computed on the CPU: 493 of 799 vertices, 11.8 kB of buffer (positions + normals, a sub-range) per CHANGED pose; setters are quantised to 48 steps, an unchanged step costs nothing; no allocation |
| Left hand | mirrored GEOMETRY (never a negative scale): anchors are proper frames and nothing parented to them is mirrored |
| Pose in the grip space | `group` goes on the controller's grip space at identity. Inside, `pose` holds the hand frame = the target ray's axes (Touch Plus: the grip's turned by Rx(-45) Ry(+-7), `GLOVE_POSE`): -Z along the ray to the fingertips, +Y to the thumb side, +X the back of the right hand / the palm of the left. The pointing index lies ON the ray; its tip is 45 mm in front of the ray origin: grip-space (-+0.0154, -0.0549, -0.0773), where the hands layer's stand-in had it |

Anchors (Object3D, by these names): `palm` (the cupped palm's centre, grip-space (-+0.027, -0.0164, +0.0126); +Z out of
the palm, +Y to the fingertips), `tip` (the END of the index finger, follows the pose; -Z along the finger, +Y to the
thumb side; `userData.radius` 8.6 mm), `hold` (the middle of the closed fist, hand-frame axes: a tool's handle stands
along its Y), `pinch` (under the thumb's pad at pinch 1; +Z up, +Y forward and 35 degrees to the palm side, raised 20
degrees: a chip held there lies face up, its top away from the student). `seatIn(item, anchor)` puts an item's `grip`
on one of them: the heart on `palm`, a tool in `hold`, a chip in `pinch`.

Wrong if: the fingers bend backwards or collapse at a joint; the left hand is the right one with a negative scale; the
index is not the most forward thing of the pointing hand; the hand shows a hollow, a stump or an arm.

#### V.15.3 The guide-wire handle (`createWireHandle({ travel })`)

A model of the torque device a cardiologist pinches on the guide wire, on a short rail (frame: the rail along -Z, +Y
up, origin on the table under the rail's near end). Rail 0.305 m (slate), two stops (steel), the SHEATH HUB with its
valve ring 6 mm short of the torquer's nose at full advance, the sheath curving down into a low entry pad; overall
0.348 m at the default travel 0.10 m. TORQUER = a PIN VISE (revision 2; bio build review 10: the first form, a
light barrel with a tapered nose and the wire out of its tip, read as a syringe with a needle): 0.111 m long, 25 mm
across, OPAQUE, the SAME at both ends: a short flat-faced steel jaw (9.6 mm across, 8 mm long: blunt), a six-sided
steel nut (14 mm), a ridged Accent Deep grip sleeve (19 mm), and between the two sleeves the ridged Lagoon band (29 mm)
where the fingers hold. Eight lengthwise ridges with flat tops, 1.4 mm deep, run over sleeves and band (so a twist
shows; four vertices to a ridge, or the smooth normals shade it as a plain barrel). The wire enters one jaw and leaves
the other: at every advance a length of bare wire shows on BOTH sides. No plunger, no flange, no taper, nothing
see-through. It sits on a saddle that rides the rail. Sizes, anchors, travel and the `grip` place are those of the
first form (`WIRE_HANDLE`: back 0.053, front 0.058, radius 0.0122). WIRE: Alloy, 1.8 mm
drawn = 5 x a real 0.36 mm (0.014 inch) coronary guide wire (`userData.exaggeration` `enlarged`, `userData.enlarged.
wire` 5; a true wire would be 0.05 degree at 0.4 m, under the 0.15 degree line floor); it runs from a tail end 125 mm
behind the rail's near end (at advance 0, default travel; the first form's was 45 mm) through the torquer into the
hub. The tail is that long so that the wire never ENDS in the vise: riding with the wire the vise has 131 mm of wire
behind its back jaw, and slid fully back over a fully advanced wire (the slice's repeated strokes) still 31 mm
(`stats().wireBehindViseM`). The mesh's origin (`wire.position.z`, 0.045 - advance x travel) is where it was; the
wire's front ring (6 vertices) is rewritten when the advance changes, nothing is scaled.

`setAdvance(0..1)`: the wire slides in by 0..travel (its tail end moves; the part between torquer and hub is featureless
by nature) and the torquer rides with it. `setSlide(0..1 | null)`: the torquer's own place for short repeated strokes
(the wire keeps its advance). `setTwist(rad)`: the torquer turns inside its carriage. `grip`: in the torquer's middle
on the wire's axis, sliding with it, not turning. Wrong if: the wire is thicker than the sheath; the torquer leaves the
rail; anything suggests a needle or a blade; the torquer has a plunger, a clear barrel or a tapering tip, or its two
ends differ; the wire seems to end inside it.

#### V.15.4 The inflator (`createInflator({ max, major, minor, zone })`)

A pump in the hand, not a syringe with a needle: handle (Glove white, Accent Deep pommel) along +Y, a barrel along -Z
with three marks, a plunger knob at the back, a blunt nozzle and a hose stub at the front, a SQUEEZE LEVER (Lagoon) in
front of the handle (`setSqueeze(0..1)`: 18 to 3 degrees), and the round GAUGE above the barrel's back end, turned to the
student (its face 20 degrees up from straight back). About 0.21 m tall, 0.20 m long; the dial 68 mm, the bezel 77 mm.

The gauge follows PERF_BUDGET E.5 rule 3: every mark is geometry, nothing is a canvas, nothing is uploaded when it
moves. Scale 240 degrees (120 either side of straight up, as `src/core/gauge.js`); a tick every `minor`, a longer one
and a DIGIT LABEL every `major` (digits are pen strokes on a 4 x 6 grid, 6.2 mm tall, 1.04 mm wide: 0.9 and 0.15 degree
at 0.4 m); no word, no unit. Default 0-20 in fives with the green zone 0.5-0.8 = 10-16 (bio, D-058 (2); PROV like its
SCRIPT rows). ONLY THIS DIAL SHIPS (bio build review 13): `max`, `major`, `minor`, `zone` and `setZone` are parameters
of the factory for a future ruled dial, and `group.userData.dial.ruled` is true only while scale and band are the
default; a lesson step never passes another scale or band (a first-balloon step, if one is ever built, needs a band
without numerals: bio). The sheet shows the default dial on every inflator; the 0-16 dial with another band appears
only with `dial=demo`, as a PARAMETER DEMONSTRATION with a card that says so in the frame (frame 18).
`setZone(lo, hi)` rewrites 50 vertices of the Mint band under the ticks;
`setPressure(0..1)` turns the needle (Ink, Accent Deep hub). The zone is a darker band in greyscale too (UI-33) and is
the only Mint on the tool. No red or hatched "danger" zone is drawn: over-pressure is bio's to word (open point).

Wrong if: a number appears that bio has not given; a dial with `userData.dial.ruled` false reaches a lesson step; the
needle or the zone is a texture; a needle tip, a blade or a drop is suggested anywhere on the tool.

#### V.15.5 Tokens (`createHabitToken(name)`, `TOKEN_ICONS`)

A rounded-square chip 68 x 68 x 9 mm (corner 13 mm) with a raised Accent Deep rim and Card faces; ONE pictogram of
V.14.4 on the front and the same, unmirrored, on the back (the 10 risk and 4 habit pictograms; `userData.token` =
`{ icon, kind: 'risk' | 'habit' }`). The pictogram's square is 48 mm (6.9 degrees at 0.4 m, 4.6 at 0.6: above V.14.4's
2.5 degree floor and the bench's 40 mm). Every chip looks the same but for its pictogram: rim, face and shape never
tell a "good" chip from a "bad" one (the student is to reason, not to read a colour code); Mint is only what the habit
pictograms carry themselves. `grip` on the lower edge. Wrong if: a chip is tinted by kind; a word is on it; a
pictogram is redrawn here instead of taken from the atlas.

#### V.15.6 The heart in the hand (`createHandHeart(body.heart)`)

D-040 stands: the heart never leaves the body. The hand holds a LIFE-SIZE COPY (the E-003 heart at the body heart's own
scale, 1/3 of the 3 x model; hooks `model`, `model-animation`, `copy`).

SIZE, measured (bio build review 16; `stats().heartM`, `numbers.txt`): the heart's own BASE-TO-APEX LENGTH is 0.121 m
(top of the atria to the apex along its long axis: muscle, atria, fat and coronary arteries, no great-vessel stubs),
its width 0.100 m, its depth 0.072 m: inside 0.12 m within a tenth (F-177: 12 x 8 x 6 cm; item (6): the E-003 box 9.9
x 12.1 x 7.2 cm). With the vessel stubs the box is 0.141 x 0.157 x 0.097 m (`sizeM`). An audit row for it is
qa-verifier's.

UNLINKED by default (revision 2; bio build review 4, D-058 (1)): one more mesh on the body heart's geometry with its OWN
material instance of the same program, so the pinch shows on the copy ONLY; the body's own heart shows nothing of it
and beats whole. Both read the one beat clock (`HEART_PHASE`): they beat together. Measured (`kit=0` against
`kit=heart`): 18 programs without the kit and 18 with four unlinked copies in four states, `Bio_HeartModel` once, 5
textures both times, +1 draw a copy; the body heart's `uHand` stays (0, 0, 0, 0). `linked: true` puts the copy on the
body heart's own material (the first form: the body mirrors the pinch, which bio vetoed): sheets and tests only, never
a lesson step. The one thing the two may share is the coronary highlight: `setCoronaryGlow(k, true)` lifts it on the
body's heart too (it shows where these arteries are in the body) and the same copy puts it back.

Bio's ruling binds the look (F-224, F-225, F-241; D-058 (1)): NO tissue colour changes. What the copy can show, all
through ONE added uniform of `Bio_HeartModel`, `uHand` (x, y, z, w), which only ADDS to what the lesson's LAD story
draws (the larger shows; with 0, 0, 0, 0 the picture is bit-identical to before: measured, 0 of 1,024,000 pixels differ
in two views of the in-body heart):

| Setter | Shows | Rule |
|---|---|---|
| `setMarked(on)` | the dashed cyan ring of K.3.2 round the LAD's narrowest point (the place the fingers pinch; anchor `mark`) | a UI mark, never round the tube |
| `setNarrowing(0..1)` | the LAD's blood column narrows at the mark over the plaque's length; at 1 it is drawn at one tenth of its width (never inside out); from 0.75 on the flow flecks and the pulse light beyond the mark fade out | F-186: beyond a complete block nothing moves on |
| `setSupply(on or 0..1)` | the supply overlay of the area the LAD feeds beyond the mark: Muscle Dusk under a single hatch with the dashed outline (X-30 `diagram`, today's blocked look) | at once when the artery is shut (F-224); a diagram of supply, never "the muscle's colour" |
| `setMotion(1..0.3)` | that area's share of its normal squeeze, while the rest of the heart beats on; never negative (no bulge) | bio: falls over 10-30 s, returns from 17 s; the sim's numbers |
| `setCoronaryGlow(0..1, body = false)` | the coronary arteries lifted to Coronary Paint (x 1.25) with a steady self-lit share of 0.3: they read on the muscle and in shade; hook `clarity-tint` while above 0 (X-28: a label while it shows) | steady, never pulsing; never cyan or blue on a vessel (the vein misreading) |

The overlay in the hand needs its legend in view from the shut until it has cleared (K.3.6, bio build review 5:
"never the base alone"; the plate is xr's). The first form's limit (a LINKED overlay on the body's own heart at L0:
hatch lines of 0.09 degree, a dusky smudge, V.9.7 "Wrong if") no longer arises: the body's heart gets no overlay from
the hand. Wrong if: the body's own heart shows the narrowing, the overlay, the ring or the fallen motion of the copy.

#### V.15.7 Cost (desktop counts; `numbers.txt` in the evidence folder)

| Item | Triangles | Draws | Notes |
|---|---|---|---|
| Glove | 1,392 | 1 | 799 vertices; 11.8 kB per changed pose |
| Wire handle | 1,436 | 4 | base, wire, torquer (pin vise, 32-sided ridged grip: was 956), saddle |
| Inflator | 1,138 | 3 | body (with face, ticks, digits, zone), needle, lever |
| Token | 236 | 1 | own small buffers (6.5 kB each) |
| Hand heart (unlinked, as shipped) | 11,986 | 1 | the body heart's geometry; its own material instance of `Bio_HeartModel` (one more uniform set): no new buffer, texture or program (measured, V.15.6) |

Programs: `Kit_HandsRest` has the pod lip's key (measured: the pod adds no program beside it); `Kit_HandsWorld`
(MeshStandard + map + fog) is ONE new program; the heart's `uHand` adds none. Texture: one 768 x 384 RGBA, 1.13 MiB
(1.5 with mips), uploaded at the boot warm-up. Bytes: hands-kit.js 22,077 B minified, 9,017 B gzip on its own (terser,
gzip -9; first form, NOT re-measured after revision 2: no perf run on battery), in the lazy `hands` chunk (not in the start set, not fetched without `hands=1`); heart-model.js +121 B gzip in
the route's own bundle. Typical frame with hands on: 2 gloves + the copy + one tool or six chips = 6-9 draws and about
16,000 triangles more, against the 12 draws and 8,900 triangles of the two controller models the gloves replace.

#### V.15.8 Evidence, reviews and device checks owed

Looked at (2026-12-12): `01-sheet-overview` (everything, the body behind), `02-glove-point-side`,
`03-glove-pinch-token-student-view`, `04-glove-pinch-side`, `05-glove-open-palm-linked-heart`,
`06-glove-fist-inflator-front-student-side`, `07-wire-handle-advance-0-05-1`, `08-inflators-rest-and-over`,
`09-gauge-close`, `10-tokens-all-14`, `11-hand-hearts-glow-half-shut`, `12-pinch-place-glow-half-shut`,
`13-body-heart-linked` (the body's own heart showing the linked copy's overlay and ring).
Revision 2, looked at (2026-12-12; frames 01-13 are kept as the record the bio review cites; where they differ, these
replace them): `14-sheet-overview-r2` (replaces 01: pin vises, the default dial on all three inflators, the palm copy
unlinked), `15-wire-handle-pin-vise-advance-0-05-1` (replaces 07), `16-pin-vise-close` (ridges, nuts, flat jaws, the
wire out of both ends), `24-pin-vise-slid-back-wire-still-through` (`wslide=0`: the far vise slid fully back over a
fully advanced wire, 31 mm of wire still behind its back jaw), `25-pin-vise-in-the-fist-slice-b` (a mid-run frame of
`?dev=hands-rescue only=selftest,a`, 39 of 39 checks passed with the new handle, among them the wire's tail place: the
fist on the Lagoon band, a steel nut and the wire on either side of it), `17-inflators-rest-and-over-shipping-dial` (replaces 08: both 0-20 with the band 10-16),
`18-inflator-dial-parameter-demo` (`dial=demo`: the 0-16 dial with its "PARAMETER DEMO" card), `19-chips-twin-lab-five`
(age, heredity, moves, away from smoke, fruit: the twin lab's five, no hand in front), `20-tokens-all-14-unhidden`
(replaces 10), `21-risk-chips-near-row` (smoke, alcohol, pressure, cholesterol, diabetes, little movement = a bed with
a pillow, diet: bio build review 18), `22-glove-open-palm-heart-unlinked` (replaces 05), `23-body-heart-untouched`
(replaces 13: four unlinked copies in four states on the sheet, the body's own heart whole, no overlay, no ring).
Owed: bio (the copy's five setters against F-224 / F-225; the gauge's digits; the tools' simplifications); render (the
one new program, the pose uploads while a trigger moves, the copy's 12 k triangles near the eye); xr (the glove's
attitude and offset on a real Touch Plus controller: the drawn hand against the felt hand, with the smallest student's
hand; the chip's and the tools' seats). Reference images for the two tools are not on a board yet (a torque device and
an inflation device from a manufacturer's catalogue page): until then they are labelled `model`.

### V.16 The hands kit, part 2: wall block, hand white cell, droplets, measure marks, time dial, platelet chip (D-060; T-012, 2026-12-12, cell-lookdev-artist; desktop evidence only, device checks owed)

`src/bio/hands-kit2.js`, loaded ONLY with `hands=1` (the lazy `hands` chunk, like `hands-kit.js`). What the hands work ON
in beats H5, H6 and H7. Built to bio's phase-2 rulings (`docs/reviews/bio-2026-12-12-hands-phase2.md` 1.2, 1.4, 2.2,
2.3, 3.2) and to the sim's frame (`src/sim/white-game.js`). Evidence `docs/research/evidence/T-012/art/` (dev view
`?dev=u02-art&art=handskit2`, `look=seat | block<i> | cell<i> | top<i> | wheels | wheel<i> | chips | pinch | marks`,
`wc=<x>,<y>,<squeeze>,<fill>[,<call>]`, `active=`, `age=`, `kit2test=1`: all dev only).

#### V.16.1 Two looks, no new program, no texture

| Look | Pieces | Drawn by |
|---|---|---|
| TISSUE | the wall block, the hand white cell, the droplets | `Bio_TreatmentModel` mode 2 (V.13, V.14.2: codes 40-46) on ONE material instance, the block's own, with its own `uWall`: the tray block is the far close-up's tissue. No stage lift (`uShow.y` 0; the close-up's 0.4 burnt the matrix out at 0.4 m) |
| INSTRUMENT | measure marks, time dial, the call ring, the platelet chip | `Kit_HandsWorld` on the kit atlas (V.15.1); digits are the inflator's pen strokes written into preallocated quads (no canvas, no upload of a texture, no allocation) |

The kit atlas's swatch block is now 24 px swatches (12 x 4, room for 48; before: 48 px, 12 swatches): thirteen used. The
new one is **Platelet Grey `#BDB9B0`** (palette.js `plateletGrey`), used ONLY by the platelet chip: a model of a cell
fragment drawn with the kit's material so that it costs no program; it is not an instrument colour and no tool may
carry it. V.15.1's rule stands (no red, yellow / orange or plum in the kit). Frame 17: the first kit is unchanged.

#### V.16.2 The wall block (`createWallBlock()`, H5)

One mesh `Hand_WallBlock_Slab` in the group `Hand_WallBlock`: a block of artery wall in section, 0.30 m wide, 0.18 m
tall, 0.04 m deep, standing on the tray (xr leans it back to the eye; the sheet uses 25 degrees). Frame: origin on the
tray under the middle of the cut face's lower edge; x along the flow, y up, z to the student; the cut face is z = 0.

Scale: **M 3,000**, the far close-up's own (`WALL_MAGNIFICATION`; the sim's block scale 0.003): 1 um = 3 mm, so the white
cell is at its TRUE size on it (bio 1.2: "drawn = um x the block's M").

| Part (top to bottom) | Look | Drawn size |
|---|---|---|
| Channel strip | plain plasma tone, no blood cells (F-217 (7)), fading at its two ends | 33 mm (11 um) |
| Lining: ONE row of four cobblestone cells of the branch site's patch | 24-26 um long (F-035); each thickest over its nucleus and thinning to its edges: the sheet's surface dips 1.5 um over 9 um to every junction (a soft furrow, `dipUm` / `dipWidthUm`), the junction itself the close-up's fine line; the nucleus a real low dome (2.5 um, art estimate X-12) that the cut crosses, so every cell shows its cut nucleus on the face; three junctions at -72, 0, +72 mm | sheet 12 mm (DRAWN 4 um = 4 x its true 1 um, V.note.21) |
| Inner layer | the close-up's solid matrix, a spindle cell where the pattern has one; no shader droplets (`uWall.y` 0: the droplets are the sim's) | 120 mm from the lining's surface to the elastic sheet (40 um; the real layer here is 100-138 um, V.13.1: shown at under half its depth); 108 mm under the lining |
| Inner elastic sheet | bright, wavy, a few windows (V.13.2) | 7.5 mm |
| Top of the muscle layer | cells cut across (V.13.2) | 19.5 mm |

Why no long lined-up cells: the block is 100 um cut OUT OF the patch (270 um long in the close-up); the white cell
rolls only along the patch (F-062, bio 1.2), and at 3,000 a long cell (42-55 um) would be half the block. The far
close-up shows the patch among the long cells.

API: `frame` = `{ x0, x1, liningY, restY0, deepY, sheetY }` plus `{ liningBottomY, channelTopY, z, cellRadius, scale }`
(metres: -0.15, 0.15, 0.147, 0.1305, 0.0795, 0.0315; 0.135, 0.18, 0, 0.012, 0.003); `seams` (-0.072, 0, 0.072);
`cells` / `anchors.cells` (Object3D `cells`, the block's own frame); `game` = `{ scale, block }` as `createWhiteGame`
takes it (depths in um UNDER the lining's surface: floor 38.5 = the elastic sheet's highest crest, droplet band 10-36.5,
seams -24 / 0 / 24); `surfaceY(x)` the lining's real surface at x. A depth d of the sim is y = `frame.liningY` - d.

Wrong if: a gap, hole or notch between two lining cells (the furrow is a dip of the surface: the cells meet edge to
edge at 2.5 um of the drawn 4); a nucleus that reads as a pit; any blood cell in the channel strip; fat under the
elastic sheet; long lined-up cells claimed for this block.

#### V.16.3 The hand white cell (`createHandWhiteCell(block)`, H5)

The far close-up's white cell (V.14.2) at the same magnification, driven by the hand. One mesh `Cell_White_Hand` in the
group `Hand_WhiteCell` (added to `block.cells`).

| What | Look and rule | Source |
|---|---|---|
| Size | TRUE at M 3,000: 8 um = 24 mm fresh; by load L = 0..5: 8 / 11 / 14 / 17 / 20 / 23.4 um = 24 / 33 / 42 / 51 / 60 / 70 mm (`HAND_CELL.diameterUm`, `handCellRadius(fill)`, straight lines between the rows; `setFill(fill, radius)` takes the sim's own radius when given) | bio 1.2; F-020, F-084, F-075 |
| In the channel | whole: Leuko Pearl, folded surface, no nucleus seen (D.3); it RIDES on the lining's real surface (over a nucleus dome, down into a junction's furrow) by itself; rolling turns it as an object (no upload) | F-020, F-023 |
| Through the lining | ONLY at a junction: two lobes joined by a waist (2 um radius, 1.3 um at squeeze 1) between two lining cells; the waist is drawn at the NEAREST junction whatever x is, so the art cannot show a cell passing through a lining cell; nothing stays open or marked behind it. Pressed on a junction (`squeeze` > 0) it flattens and pushes a small foot through | bio 1.2; F-158, F-070, F-238 (1) |
| In the wall | cut by the face like the tissue: pale cytoplasm, a slightly ruffled outline, the kidney nucleus (2.2 um radius: it does not grow) | F-022, bio 1.2 "outline stays ruffled" |
| Fill 0..1 | it grows (above) and its section fills with pale yellow droplets, up to 12, the nucleus pushed to one side (35 degrees up, to the edge): size AND content, never a colour alone; never brown, never burst | bio 1.2 "Look by L"; F-075, F-094 |
| The call (`setCalling(v)`) | ONE soft outline ring spreading from the cell: instrument Slate, 2.2 mm line thinning to nothing as it spreads from 1.08 to 1.83 radii (v 0..1; the caller runs it once in about 1.5 s; `true` = still at 0.4). No arcs, no speech mark, no glow, no flash (the first form, three "signal" arcs, was dropped for bio 1.4) | bio 1.4 |
| Called cells | more of the same factory on the same block (bio: three, drawn to L = 2), each from the blood through a junction | bio 1.4; F-073 M-1 |

`setPose({ x, y, squeeze, roll, flat })` (block metres): x, y the cell's CENTRE; the shape follows from y: free in the
channel from `passY().above` (one radius over the lining) up, free in the wall from `.below` down, and between the two
the share that is through = (above - y) / (above - below), which is the sim's `through`; `squeeze` = the sim's
`seamOpen`; `flat` the sim's 1 .. 0.8. Wiring: `cell.setFill(o.fill, o.radius); cell.setPose({ x: o.x, y: liningY -
o.y, squeeze: o.seamOpen, roll: o.roll, flat: o.flat })`.

Wrong if: the cell is larger than a lining cell when fresh; a nucleus shows on the whole cell in the channel; the waist
lies anywhere but on a junction; the junction stays open; the droplets inside glow or look golden; the call is anything
but one plain ring.

#### V.16.4 The droplets (`createDroplets(n, block)`, H5)

Up to 24 clumps of changed cholesterol in the inner layer: 3.75 um = 11.25 mm (bio 1.2, as S2-04), the look of the
droplets the far close-up's white cell takes up (code 46: Lipid Yellow into Foam Butter, a low dome, cut by the face;
V.14.2: never golden). ONE mesh `Cell_Droplets_Hand` on the block's material. It is a batch, not an InstancedMesh: the
block's program has no instancing path and an instanced copy would be one more program; the cost is the same one draw.
`setDroplet(i, x, y, state, level)`: state `DROPLET.hidden | .free | .swallowed` (or the words); `level` 0..1 its size
(the sim's `level`; about 0.5 for the small pale dot the cell hands on, bio 1.2; at most 0.6 for a droplet shown ON its
way through a lining cell, F-217 (3)); `swallowed` is drawn in front of the cell's section while the sim moves it in
(hide it when it has arrived: the cell's fill then shows it). Unchanged calls write nothing.

#### V.16.5 The measure marks (`createMeasureMarks({ size, digit, glyphs })`, H6)

Two bracket END MARKS (`markA`, `markB`), the thin link between them and a digits plate (`plate`), all flat in the
group's XY plane, facing +Z; group `Tool_MeasureMarks`, to be put on the far section's face. No caliper is held: the
student points at the two edges (bio 2.3: "touches, never dents, presses or marks the wall").

| Part | Look | Size (default `size` 0.05 m) |
|---|---|---|
| Bracket | a bar OUTSIDE the span, its inner side ON the measured edge, two serifs into the span; Lagoon | 50 mm wide, 5 mm line (0.22 degree at 1.3 m), serifs 15 mm |
| Link | a thin Lagoon line between the two marks | 3.5 mm (0.154 degree at 1.3 m: at the 0.15 floor; scale up for a farther section) |
| Plate | Card face, Accent Deep edge, Ink digits; digits, '.', ',' and '-' only: no word, no unit | digits 30 mm (1.3 degree at 1.3 m), plate 116 x 51 mm for four characters |

`setSpan(ax, ay, bx, by)` places and turns both marks, stretches the link and stands the plate beside the middle;
`setValue(text)` writes the digits (the value is COMPUTED by the scene: bio 2.3, one decimal, decimal comma: «3,0»,
«1,8», «0,8»; the words «Дотор өргөн: {W} мм» are the lesson's, on its own panel). A mark is turned by rewriting its
twelve vertices, never as an object, so the dial's shading normal stays and both marks have the same tone (a turned
object went dark: first try). Wrong if: a word or a unit on the plate; a typed value; a per cent; a mark that dents the wall.

#### V.16.6 The time dial (`createTimeWheel()`, H6)

Bio 2.2 names it «тохируулга» (a dial; never «дугуй»): a dial on the table with a crank knob, not a wheel of a
vehicle: a solid disc, no rim, no spokes, no column. Group `Tool_TimeWheel`, origin on the tray under the axis (+Y);
0.14 m across, 0.061 m tall, 0.19 m deep with the age plate on the student's side (+Z).

| Part | Look | Size |
|---|---|---|
| Base | Slate plinth, a Card ring with TEN Ink ticks (one a year; the one at 12 o'clock longer and thicker) | radius 70 mm; ticks 1.6 mm wide (0.2 degree at 0.45 m) |
| Disc | Accent Deep fluted edge (24 flutes: the turn shows), Raised top, a hub cap, ONE Ink pointer opposite the knob (the hand on the knob never covers it) | radius 48.5 mm, 14 mm thick |
| Knob | steel stem, Lagoon round head (what the hand holds); anchor `grip` in its middle, turning WITH the disc | head 26 mm, 30 mm from the axis, top 61 mm over the tray |
| Age plate | Card face on a Slate easel, tilted 52 degrees, Ink digits (up to three) | 50 x 27 mm, digits 15 mm (1.9 degree at 0.45 m) |

`setAngle(rad)`: positive = clockwise seen from above = forward in time; 2 pi = ten years (bio 2.2: one turn = 10
years, four turns 25 -> 65). At 0 the knob is on the student's side and the pointer on the long tick. `setAge(n)`: the
read-out. `anchors` `{ grip, hub }` (`hub` on the axis at the disc's top). Forward only, the top rate and the stops at
45 and 65 are the scene's (bio 2.2). Wrong if: it reads as a steering wheel; a word on it; the ticks carry numbers (a
turn is a different decade each time).

#### V.16.7 The platelet chip (`createPlateletChip()`, H7)

A platelet at hand scale; group `Cell_PlateletChip` (the disc's face along +Z, like a token), anchor `grip` on the
lower edge (`seatIn(chip, glove.anchors.pinch)`). Platelet Grey, the colour NEVER changes.

| State | Shape | Size |
|---|---|---|
| Resting (`setActive(0)`) | a smooth lens-shaped disc, no pits, no bumps (D.2) | 30 x 8.4 mm = the lesson's 3.6 x 1.0 um (F-017) about 8,300 times |
| Active (`setActive(1)`) | a rounded, slightly lumpy body of the lens' own volume (radius 9.8 mm, as S3-03's in clot.js) with EIGHT short arms, finger-like with round ends, 11-17 mm long (1.1-1.7 body radii; S3-03's spikes are about as long as the ball is wide), 4.8 mm thick at the root and 2.5 mm along their length; five round the rim, three out of the plane, none at the grip | art estimate X-12 |
| Between | the body rounds up over 0..0.7, the arms grow from 0.3 on; 40 steps | - |

It is not called a cell (Ruling P; bio 3.2). On the tray: five resting (bio 3.2); a placed one is active within 0.5 s
(the scene). The far section draws its own plug: no instanced variant here. Wrong if: activation shows by colour; a
resting platelet with bumps; arms as sharp thorns or blades.

#### V.16.8 What is exaggerated and how it must be labelled

| Piece | `userData.exaggeration` | What is not true to size | Label it needs (the lesson's, bio's wording) |
|---|---|---|---|
| Wall block | `model`, `enlarged`; `userData.enlarged` `{ lining: 4, droplets, innerLayerShown: 0.4 }`; `userData.magnification` 3000 | the lining sheet 4 x its thickness; the inner layer at 40 of its 100-138 um; the channel strip a token height; droplets enlarged | «Загвар» while it is in view; V.note.21 in the strip's turns; NOTE.note.5 / NOTE.note.14 for the droplets; «{M}×» = 3000 if a scale is shown (no scale value, F-217 (1)) |
| Hand white cell | `model`, `enlarged-droplets`; ring `model-marks` | the cell is TRUE at the block's M; the droplets inside are enlarged like those outside; the ring is a mark, not tissue | V.note.4 / WCEL.note.1 as bio 1.4; the ring needs no label of its own |
| Droplets | `enlarged-droplets` | 3.75 um clumps for particles of 30-400 nm (F-216) | NOTE.note.5 / NOTE.note.14 |
| Platelet chip | `model`, `enlarged`; `userData.enlarged.platelet` 8333 | about 8,300 times, far larger than the far model's cells | NOTE.note.30 in the strip's turns (bio 3.2) |
| Measure marks, time dial | `model` | instruments | none (no word, no unit on them) |

#### V.16.9 Cost (desktop counts; `numbers.txt` in the evidence folder)

| Item | Triangles | Draws | Uploads |
|---|---|---|---|
| Wall block | 632 | 1 | none after the build |
| Hand white cell | 1,300 | 1 (+1, 80 triangles, while the ring shows) | 33.3 kB when the SHAPE changes (passing, filling, pressing); 0 for a free cell that moves or rolls (measured: 0 writes in 100 moves in the channel with a changing roll, 0 in the wall) |
| Droplets (24) | 384 | 1 | 204 B a changed droplet, one upload a frame |
| Measure marks | 170 | 4 | 12 vertices a mark on `setSpan`; the digit quads on `setValue` |
| Time dial | 1,593 | 3 | the digit quads on `setAge`; a turn is a rotation |
| Platelet chip | 992 | 1 | 13.3 kB a changed step of 40 |

Programs: 0 added on route V with `hands=1` (`Bio_TreatmentModel` is the section's and the close-up's, `Kit_HandsWorld`
the first kit's); textures: 0 added. A beat in the frame: H5 at most 7 draws and 6.3 k triangles (block, cell, droplets,
ring, three called cells); H6 11 draws and 1.9 k (dial, two mark sets); H7 5 draws and 5.0 k (five chips). Bytes (terser,
gzip -9, each file alone): `hands-kit2.js` 24,263 B minified, 10,046 B gzip; `hands-kit.js` +171 B / +106 B gzip. Only
the dev view imports `hands-kit2.js` today: no route bundle changes until the `hands` chunk imports it. No perf run and
no route audit were made (battery discipline); `tools/check.sh` green.

#### V.16.10 Evidence, reviews and device checks owed

Looked at (2026-12-12): `01-sheet-overview`, `02` / `03` / `04` the block as the student has it on the tray (0.36 m in
front, 0.34 m below the eye) with the cell on the lining, passing, and full with its ring and a called cell on its way
in, `05-cell-rides-on-nucleus-dome`, `06-cell-pressed-on-junction-foot`, `07-cell-passing-between-two-lining-cells`,
`08-cell-in-wall-load-2`, `09-cell-load-3-ring-spread-07`, `10-cell-full-load-5-ring`,
`11-lining-from-above-furrows-domes`, `12-time-wheels-25-38-52`, `13-time-wheel-close`, `14-platelet-chips-0-05-1`,
`15-platelet-chip-in-pinch`, `16-measure-marks-bio-table` (spans 43.5 / 26.3 / 10.9 cm with «3,0» / «1,8» / «0,8»: bio's
table 2.3 as a stand-in on a dev board), `17-first-kit-sheet-after-swatch-grid`. Self-test (`kit2test=1`): 3,606 poses
through the lining, no NaN, largest silhouette change in one step 1 %.

Known limits: seen from under about 10 degrees over the lining the top surface shows faint bands (the haze gradient at a
grazing angle; not seen from the tray's view); a fresh cell on the tray is 24 mm (3.4 degrees at 0.4 m), not the 3-4 cm
the brief asked for, because bio fixed its size to the block's M; the block is 0.18 m tall, not 0.16 (the full cell is
70 mm and needs the depth).
Owed: bio (the block's proportions and the furrow against F-035 / F-212; the foot at a pressed junction; the ring;
the chip's arms against S3-03); render (33 kB a frame while the cell passes or fills, the block at 0.4 m: the
close-up's fragment near the eye); xr (the block's lean and place on the tray, the chip's seat in the pinch, the dial's
knob against the glove); device: bio's Part 6 rows b, d, e, g. Not built here: the wipe test (nothing to draw: bio 2.4),
the caliper as a held tool (replaced by the marks), H7's plug (the far section's).


### V.17 The hands kit, part 3: habit bench, fibrin web, puffer and release marks, ride card (D-063; T-013, 2026-12-13, cell-lookdev-artist; desktop evidence only, device checks owed)

One file, `src/bio/hands-kit3.js`, imported only from the lazy `hands` chunk (and the dev view `?dev=hands-kit3`,
`look=` seat / bench / tokens / pinch / next / handle / puffer / card / cards / icons / fibrin / fibrinclose /
release / releaseclose, `stage=0..3` for the web). The same family as V.15 / V.16: the `Kit_HandsWorld` atlas
swatches (glove, lagoon, accent, ink, card, raised, slate, steel), read-lit flat faces, no new texture, no new
program except where noted. Science: `docs/reviews/bio-2026-12-13-owner-try-1.md` (its reconciled conflicts and the
V6 answers override the design).

#### V.17.1 Habit bench (H9)

| Piece | Look | Size |
|---|---|---|
| Two-sided token (`createBenchToken`) | V.15's habit token; the BACK carries the habit / help pictogram (smoke -> no smoke, inactive -> move, diet -> fruit, pressure / cholesterol / diabetes -> share, weight -> move, mark 'turned'); age and family have no back (clamped). A turn is a rotation about the token's vertical axis, never a flip with a flash | 68 mm; label anchor 12 mm under it, one line 120 mm wide (the lesson draws the text) |
| Board | Slate plate, Ink sockets in a 3 x 3 grid, Steel clamps (bar and two posts) over the two that cannot change (age, family); a socket mark per slot: empty / reduced (down arrow) / turned (curved arrow), Raised colour | 254 mm |
| Rack | two stepped rows, Accent lips, seven docks leaning back 18 degrees | 324 x 120 mm |
| Pocket ("keep one") | a shallow Card tray with a slot | - |
| NEXT plate | Card cap with an Accent arrow on a Slate base; a raised Lagoon frame round the base when ready (the cap sinks 5 mm on press and never hides the frame) | 110 x 75 mm |
| Age handle | Steel rail, Card strip with six Ink ticks (no numbers), Lagoon knob; an Ink block over the knob while locked | 360 mm |

Wrong if: anything about body shape or weight (no body change, no scale, no "slim" picture: bio BQ-D2); alcohol
on the board (`createBenchToken('alcohol')` throws; F-252); a reward look (stars, confetti, a green "good" glow, a
score); a twin's tokens tinted red (BQ-D1).

#### V.17.2 Fibrin web and held red cells (H7+)

ONE dynamic mesh `Hands_Fibrin_Web` (group `Hands_Fibrin`) on the kit material: anchor rings (Lagoon idle, larger
Lagoon near, Accent start), a dotted Lagoon trace that runs ahead of the drag, the hand threads (Glove white,
2.2 mm, 3-sided tubes, 10 segments) and the finer net (1.3 mm, 4 segments, 6 junctions x 3 arms a stage). The web
lies in the clot's CUT FACE (`facing` = +Z of the flow frame; anchors 1.2 mm in front of it): strands bow along the
face ("down" with a little wander), never into it (an opaque face hides any part behind it). Net junctions join a
point on the stage's thread, the NEAREST other thread (its crossing partner) and the nearest anchor or third
thread; a pick over 1.2 x the span falls back to the same thread, so strands stay local and never cross the cap
(F-109: three-way junctions, no free end). Held red cells: `Hands_Fibrin_RedCells`, the cell family's red cell
(Evans-Fung lathe, LOD medium, 80 triangles: the 12-triangle low disc shows its hexagon at hand distance), 13.5 mm
= the section's drawn red cell, discs facing the viewer with a small tumble; whole and disc-shaped (F-111's
tightening not shown). Count by `setCount` (3 / 8 / 16 after the stages, bio 2.2).

Composition rules for the scene (found in the dev view): anchors must sit where the clot is drawn NOW, on its cut
face between its bottom and top (the art's twin `cutawaySection(x, liveParams).lumenBottom + hc * f`), not at the
story's platelet positions (they lie where the surface was at their birth, buried in the grown clot) and not on the
flat top behind the cut (seen edge-on from the seat). Join only neighbour anchors: the clot arches over a convex
mound, and a chord across its thin flank dips under the surface, over the cap and the core. Keep anchors where the
clot is thicker than half the lumen's radius and downstream of the tear where the span allows.

Wrong if: a thread looks like a rope from the glove or from a platelet (it forms along the drag, bio 2.2); threads
or net over the cap, the core or whole lining; free strand ends; red cells placed or pushed by the hand (they come
with the flow); a red ball instead of a net (F-108: the clot is mostly fibrin); anything wet, dripping or gory.

#### V.17.3 Puffer, place rings and release dots (H4)

| Piece | Look | Size |
|---|---|---|
| Puffer | Steel nozzle with Accent collars, five Steel rods as an open cage holding up to ten gold dots, a Glove sleeve and a separate Lagoon bulb that squashes on `setSqueeze` | 163 mm; dots 6.4 mm |
| Place rings P1 / P2 | dashed Lagoon ellipse = idle, plus a solid ring = aimed; a Steel pin when placed | 150 x 100 mm |
| Release dots | gold, the LDL-entry particle look (`Sim_LDL_Entry`), state by WHERE they are (in the blood, crossing at a lining junction, stayed in the wall with an Accent ring, left back into the blood); never by colour | 7.2 mm at the close-up's M |

#### V.17.4 Ride prediction card

`Hands_Ride_FlowCard`, 240 x 150 mm: a lining strip with cells at the bottom (the wall), a dashed middle line at
the top, the pod mark at the wall end (bio BQ-A1), three dashed slots (at the wall / in the middle / the same)
with leaders, and a Raised label plate for «Загвар». The answer: five Lagoon arrows at heights 0.1 .. 0.9 of the
half-channel, length `1 - (1 - s)^2` (F-049: zero at the wall, longest at the middle line, rising steadily
between), with a thin envelope through their tips; `setGrow` grows them in, `setRinged` puts an Accent ring on a
slot, `setSlotMarks` the Lagoon corner marks of the slot being predicted. The arrow token (36 mm, the arrow on
both faces). `LOG_ICONS` / `drawLogIcon(ctx, name, x, y, s)`: red cell, platelet, white cell, lining, predict,
next as canvas pictograms for the lesson's caption card. Wrong if: a number or unit on the card; arrows that pulse
or whirl; a flat (plug) profile.

#### V.17.5 What is exaggerated and how it must be labelled

| Piece | `userData.exaggeration` | What is not true | Label (bio 2026-12-13) |
|---|---|---|---|
| Fibrin web | `model`, `enlarged` | 2.2 / 1.3 mm strands for 0.1-0.2 um fibers; six hand threads stand for many; the hand stands for the body's chemistry | NOTE.note.6 with KF COMPUTED (`web.factorAt(M)`: the drawn width / 0.15 um / M; about 100 at M 145), FIBR.note.1, FIBR.note.2; «Загвар» + NOTE.note.21 for time |
| Held red cells | `enlarged` | 13.5 mm at the section's M; discs shown untightened (F-111) | none of their own (the section's M label stands) |
| Release dots, the puffer's dots | `enlarged`, `many-per-dot` (the puffer group `model`) | each dot is very many particles, drawn K larger | NOTE.note.5, NOTE.note.14, RELS.note.2 |
| Ride card | `model` | a diagram, not a measurement | «Загвар» |
| Bench, handle, NEXT, rings | none set | instruments | none |

#### V.17.6 Cost (desktop counts from the dev view's report)

| Item | Triangles | Draws | Uploads |
|---|---|---|---|
| Token (each) | 236 | 1 | none (a turn is a rotation) |
| Board | 548 | 1 | a few vertices on `setSlotMark` |
| Rack / pocket | 48 / 188 | 1 / 1 | none |
| NEXT plate | 191 waiting, 285 ready | 2 | none (draw range) |
| Age handle | 332 locked, 320 free | 3 / 2 | none |
| Puffer | 1,440 full, 640 empty | 3 / 2 | the dot matrices on `setFull` |
| Flow card + arrow token | 721 + 118 | 2 + 1 | arrow vertices on `setGrow` / `setProfile` (a ranged upload) |
| Fibrin web (all 3 stages) | 2,456 (1,798 vertices, 43 kB full) | 1 | ranged uploads of the changed thread / strands while they form; 0 when still |
| Held red cells | 80 each (1,280 at 16) | 1 | instance matrices on `setCell` |
| Place rings | up to 504 | up to 3 | none (draw range) |
| Release dots (20) | 1,080 with 5 rings | 2 | changed dots only |

Programs: `Kit_HandsWorld` (shared), `Sim_LDL_Entry` (the route's own, for the gold dots); `Bio_Cell_rbc_medium` is
NEW for the held red cells unless the scene passes the section's own red-cell material (`material:` option, or
`lod: 'low'` to share `Bio_Cell_rbc_low`). Textures: 0 added. The whole tray sheet: 39 draws, 10.5 k triangles.
Bytes: `hands-kit3.js` 34,914 B minified, 12,998 B gzip (terser, gzip -9, alone); it must stay in the lazy `hands`
chunk. No perf run and no route audit were made.

#### V.17.7 Evidence, reviews and device checks owed

Looked at (2026-12-13, `.shots/k3-dev_hands-kit3-look_*.png`): seat (one family with V.15 / V.16), bench (empty,
reduced and turned marks; the clamp bar), next (the ready frame shows), handle, puffer (dots in the cage, the bulb
squashed), card (parabolic arrows with the envelope, the middle slot ringed; the predict card's corner marks),
icons, fibrin / fibrinclose at stages 1-3 (threads cross between neighbour anchors on the clot's cut face, the net
local with three-way junctions, the next thread forming with its trace), release / releaseclose (P1 aimed, P2
pinned, dots in the blood, crossing, stayed with rings and left).

Known limits: at the seat's fov the 2.2 mm threads are about 1-2 px on a desktop frame (about 1.5 px on the headset
at 1.3 m): contrast (white on dark red) carries them, width is not raised (AB-17); the held red cells read paler
than the drawn cells of the clot face under the headlight; the lipid core's drawn mound bulges out of the cut face,
so anchors over the pale head's flank make threads that pass over it (the dev view keeps them downstream).
Owed: bio (the web against F-109 / F-248, the held cells, the card's profile, the bench backs); render (the web's
ranged uploads while forming, a medium-LOD program if not shared); xr (anchor snap windows, the token turn in the
pinch, the NEXT press travel, the puffer grip); device: thread legibility at the seat, the bench at arm's reach.
