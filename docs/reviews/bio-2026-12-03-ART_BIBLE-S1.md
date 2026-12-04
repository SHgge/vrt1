# Biomedical review: ART_BIBLE.md and S1-kinematic-flow-model.md (T-004 step 9, Wave C)

Reviewer: biomedical-content-expert, 2026-12-03. Review only: this file is the only file written; nothing was committed.

Reviewed: `docs/art/ART_BIBLE.md` (draft of commit 9877cd3, 1,153 lines, read in full) and
`docs/research/S1-kinematic-flow-model.md` (draft of commit 2699670, 1,343 lines, read in full).
Against: `docs/content/FACTS.md` as it stood on disk during this review (174 rows, groups A to J, R9 and R8 applied; another
instance was editing it), the claims table of `docs/research/R1-blood-and-wall-appearance.md` (CL-01 to CL-50 read in full),
and R2 through the `[R2 CL-nn]` tags that FACTS carries (its claims table was not re-read row by row). R3 and R5 were opened
only where a cited figure had to be traced (R3 lines 231-233 and 1019-1021).

Limits that apply to every line below
- No web research was done for this review. Where a ruling leans on something that is in no FACTS row, it is marked
  "reviewer's knowledge, unsourced" and is an opinion until a row or a physician confirms it.
- No picture exists yet (no screenshot, no side-by-side sheet) and no reference image was looked at by the artist or by me.
  This review judges text, numbers and intent. Every look is unjudged until Phase 2.
- Nothing here has been read by a human. A human biology teacher and a physician must see the items in the last section.

## 1. Verdicts

| Document | Verdict | In one sentence |
|---|---|---|
| `docs/art/ART_BIBLE.md` | APPROVE WITH CHANGES | No statement that a student would see is false beyond repair; 9 major defects must be fixed in the document before any of it is built (platelet count, thinning numbers, depth of the cut-away, a haze that draws a plasma band, core colour, stain colours without a row, an incomplete label register, the region of heart muscle without a row, the true-density moment as an optional extra) |
| `docs/research/S1-kinematic-flow-model.md` | APPROVE WITH CHANGES | The arithmetic is right everywhere I redid it and the model is honest about what it does not do; 3 major defects are label defects (a "real speed" label over steps that are not at real speed, "real time" in Scene 4, a thinned view that needs the true-density moment as a fixed part of the lesson), the rest are minor |

No veto. No blocker. Majors: 9 for the art bible (one shared), 3 for the flow model (one shared). The engineer's own list of
FACTS issues is correct in all 16 items; FACTS needs 22 amendments (section 7).

## 2. Arithmetic redone for this review

All by hand from FACTS inputs. "S1" = the value in the flow-model note.

W-1 Wall shear rate at D = 3.0 mm (F-029, F-041, F-044, F-048)
- Area = pi x (0.15 cm)^2 = 0.07069 cm^2. Mean flow 59.1 ml/min = 0.985 cm^3/s. V = 0.985 / 0.07069 = 13.93 cm/s (F-042: 13.9).
- g_w = 8 V / D = 8 x 13.93 / 0.30 = 371.6 per second (F-048: "about 370"; R2: 372). Agrees.
- Diastolic peak 2.42 ml/s: V = 34.24 cm/s, g = 913; centre line 68.5 cm/s (F-043: 68). Systolic mean 0.30 ml/s: g = 113.
  Diastolic mean 1.38 ml/s: g = 521 (S1: 518 from the rounded 370). Systolic peak 0.94 ml/s: g = 355.
- So F-048's "110" is a systolic MEAN and its "900" a diastolic PEAK: issue I-06 is right.
- Same flow in a 3.7 mm lumen (F-028 proximal LAD): V = 0.985 / (pi x 0.185^2) = 9.16 cm/s, g = 8 x 9.16 / 0.37 = 198 per
  second. The measured wall stress of F-050 (0.68 Pa / 3.5 mPa.s = 194 per second) is therefore almost exactly what the
  parabola gives at 3.7 mm: the "factor of two" of I-05 is mostly the choice of 3.0 mm (shear goes with 1 / D^3:
  (3.7 / 3.0)^3 = 1.88), not a failure of the parabola. Consequence in ruling C-22 and amendment A-5.

W-2 Population ratio (F-014, F-015): 5,000,000 / 7,000 = 714.3; 250,000 / 7,000 = 35.7; 5,000,000 / 250,000 = 20.0. Agrees.
For 5,450 drawn red cells: 272.5 platelets and 7.6 white cells. Not 340 platelets (finding AB-01).

W-3 The slab (S1 B.3): overlap of a disc r = 20 m with the lumen disc R = 30 m, centres d = 28.8 m apart.
- 20^2 x acos( (829.44 + 400 - 900) / (2 x 28.8 x 20) ) = 400 x acos( 0.28597 ) = 400 x 1.28078 = 512.31
- 30^2 x acos( (829.44 + 900 - 400) / (2 x 28.8 x 30) ) = 900 x acos( 0.76935 ) = 900 x 0.69297 = 623.67
- 0.5 x sqrt( 21.2 x 18.8 x 38.8 x 78.8 ) = 0.5 x sqrt( 1,218,573 ) = 0.5 x 1,103.89 = 551.95
- Lens = 512.31 + 623.67 - 551.95 = 584.0 m^2 (S1: 584.1). Less the keep-out disc 1.77: 582.3 m^2. x 40 m = 23,290 m^3.
- 1 m^3 of scene = (50 um)^3 = 1.25 x 10^5 um^3 = 1.25 x 10^-4 microlitre. 23,290 x 1.25 x 10^-4 = 2.91 microlitres. Agrees.
- 625 x 23,290 = 14.56 million red cells; 31.25 x 23,290 = 727,800 platelets; 0.875 x 23,290 = 20,380 white cells. Agrees.
- Class A cross-section checked independently (disc r = 3 m cut by a flat wall 1.2 m from its centre: 28.27 - 7.13 =
  21.14; wall curvature takes 0.23; keep-out 1.77): 19.14 m^2 (S1: 19.13). Class B the same way: 93.2 (S1: 93.08).
- Note: the keep-out is a sphere, S1 subtracts a cylinder 40 m long (71 m^3, 0.3% of the slab). Harmless.

W-4 Thinning (S1 D.2, G.6): scan window 19.13 x 6 = 114.8 m^3; x 625 = 71,750 true red cells; / 250 instances = 287.
n_A = 250 / 114.8 = 2.18; n_B = (1,200 - 191.3 x 2.18) / 1,489 = 0.526 (1 of 1,190); n_C = (4,000 - 1,000 - 1,175) /
18,802 = 0.097 (1 of 6,440). Whole slab: 14.56 million / 5,450 = 1 of 2,670. Default tier: 71,750 / 123 = 583. All agree.
F-148's own example is also right as arithmetic (5 x 5 x 2.5 m = 62.5 m^3 x 625 = 39,060; / 2,000 = 19.5) - it is simply
not the volume that is built. Coverage check: 1 - exp( -31.25 x 0.0135 x 2.5 ) = 65% at N = 20; proposal across the stream
( 2.18 x 2.25 + 0.526 x 5 + 0.097 x 12 ) x 0.0135 = 0.117, 11%. Agrees.

W-5 Narrowing (S1 C.7; F-064): speed x 1 / (1 - sg)^2, shear x 1 / (1 - sg)^3. 10%: 1.235, 1.372. 20%: 1.563, 1.953.
29.3% (area 0.5): 2.00, 2.83. 50%: 4, 8. 70%: 11.1, 37.0. 80%: 25, 125. Area narrowing 19 / 36 / 50 / 75 / 91 / 96%. Agrees.

W-6 Near-wall profiles (S1 D.4): the mean of the smoothstep over its ramp is 0.5. Red cells: outer 0.4 m = 0.80; outer
1.0 m = 0.4 x 0.80 + 0.6 x 0.90 = 0.86. Platelets: outer 0.4 m = 1.35; outer 1.0 m = 0.4 x 1.35 + 0.6 x 1.175 = 1.245.
Both inside F-053 (0.68-0.90) and F-056 (lesson range 1.2-1.5). Agrees.

W-7 Heartbeat curve (S1 C.5): f_s = (1.38 - 0.985) / (1.38 - 0.30) = 0.366; levels 0.305 and 1.401; check 0.366 x 0.305 +
0.634 x 1.401 = 1.000; diastolic share 0.634 x 1.401 = 0.89. Agrees. But 0.366 x 857 ms = 314 ms, while F-162 puts the
second heart sound at 280 ms (finding FM-06).

W-8 Speeds (S1 C.4; F-150): y = 2 m, K = 5,000: 370 x 2 x (1 - 2/60) / 5,000 = 0.143 m/s. y = 5 m: 0.339. Cell 2 m in
front of the eye (y = 3.2 m): 0.224 m/s / 2 m = 0.112 rad/s = 6.4 degrees per second. The 5,000x column of F-150 is hereby
re-checked a second time (issue I-15).

W-9 Clocks: 37 y x 31,557,600 s / 300 s = 3.89 x 10^6 (F-153 right for one run); 10 y / 6 s = 5.26 x 10^7, 1 s = 1.67 y
(I-02 right). Clot: 6.6 min x 60 / 12 s = 33; 9.4 min x 60 / 15 s = 37.6 (I-03 right). 1 ms x 5,000 = 5 s. Platelet
arrivals at a tear 1 m wide: 42.2 per m^3 x 0.00266 m/s x 0.072 m^2 = 0.0081 per shown second, one in about 2 minutes. Agrees.

W-10 Stent (S1 F.4): plaque area at 52 = 0.70 x A_0 / 0.6 = 1.167 A_0; after the stent 2.167 A_0 inside the elastic sheet,
radius 1.5 x sqrt( 2.167 ) = 2.21 mm against 1.94 mm, + 14%. Agrees. 80 mm / 139 mm/s = 0.58 s. Agrees.

W-11 How thick the plaque is in scene units (needed for finding AB-03; S1 F.2 geometry, plaque on one side): greatest
thickness = 2 x (radius of the elastic sheet - lumen radius). Age 15: 2 x (1.60 - 1.50) = 0.20 mm = 4 m of scene. Age 25:
0.35 mm = 7 m. Age 45 (dial mark 4): 2 x (1.94 - 1.50) = 0.87 mm = 17.5 m. Age 52: 2 x 1.94 - 2 x 1.06 = 1.75 mm = 35 m.
Even the unaffected aged inner layer is 0.27 x 15 m = 4 m (F-033).

W-12 Activated platelet (for art question 5): volume of the 3.6 x 1.0 um lens = (4/3) pi x 1.8^2 x 0.5 = 6.8 um^3 (F-017
gives 7-8); a sphere of the same volume is 2.35-2.5 um across = 4.7-5 cm of scene, two thirds of the lens width.

W-13 Tint of one red cell (for art question 2), crude, from the transmissions of F-008 only: red about 0.99, green about
0.90, blue about 0.83 of white gives a hue angle of 60 x (0.90 - 0.83) / (0.99 - 0.83) = about 26 degrees at about 16%
saturation: a very pale peach. Self-computed, crude, no second check; absorption only, transmitted light only.

## 3. Findings

Severity: blocker = may not ship in any form; major = must be corrected in the document before the thing is built;
minor = wording, parameter or cross-reference. SH = concerns both documents.

### 3.1 Shared

| ID | Sev. | Where | What is wrong | Correction | Row / source |
|---|---|---|---|---|---|
| SH-01 | major | ART A.2 ("fourth picture only if the device allows"), E.3; S1 D.2, H.3, O-06; SCENES S1-07 is tier DEEPEN | With the instance counts on the table the student sees 1 of about 290 red cells near the seat (580 at the default tier, 480 to 2,000 in Scenes 2-3) and 5-11% of the view covered. A label alone does not undo that picture: the take-away is "blood is a clear liquid with a few cells". The one step that shows the truth is optional and may be cut for time | One of the two forms of S1-07 (the still shell, or the still picture on the cockpit screen) is a FIXED part of Scene 1 at every tier, together with the narration of F-013 ("almost half of your blood is red cells") and of F-008. Experiment L-2 gets the extra pass line "a reviewer who is shown the working view AND the true-density picture describes blood as crowded". A floor for the scan zone at tier P25 in Scenes 2-3 (one red cell per 3 m^3) is a teacher's judgement: section 8 | F-011, F-013, F-147, F-148 |
| SH-02 | minor | ART D.5 (disordered patch), S1 B.2, F.2, O-02; SCENES prediction "where will the plaque grow?" | The correct answer of the prediction is "the outer wall of a branch" (F-052), but the plaque the student then watches lies in a straight piece with no branch in the 20,000x window | The cross-section / route map must show the lesson plaque just beyond a branch, on the wall opposite the dividing edge, and mark where the cockpit stands; the 20,000x window is then honestly "a piece of that wall". No change to the model | F-052, F-030 |
| SH-03 | minor | ART D.2 item 2 and X-13 (flat stage left out); S1 F.3 ACTIVATE ("begin to flatten on the wound"); F-018 lesson use (three states) | Three documents, three answers | Ruling: two states are required (smooth lens, spiky ball). The flat stage may be left out (it is dish data without flow, F-018) or shown as a slight settling of the balls into the mound; it is never a scan target in the first build. Amendment A-8 | F-018 |
| SH-04 | minor | ART D.8 item 4 ("until it cannot leave"); S1 F.2 STUCK ("Leave does nothing") | "A foam cell cannot leave the wall" stands only in the lesson-use cell of F-073, not in a claim that was read. To my knowledge it is right (lipid-laden macrophages emigrate poorly) - reviewer's knowledge, unsourced | Keep the mechanic; word it as F-074 allows ("more fat keeps arriving than they can carry away; they stay"), never "cannot move" or "trapped for ever". Amendment A-15 asks for a source | F-073, F-074 |
| SH-05 | minor | ART D.2 item 5, E.1 (no platelets beyond 12 m, no white cells beyond 20 m); S1 D.3, G.2 (same share in every lane class) | Two rules for the same population | Either is true to F-015 where a platelet can be told from haze. Take S1's rule for counts and audit A-01; if the far platelets are dropped for cost, A-01 and the two bars of S1-06 are computed inside 12 m | F-015, F-148 |

### 3.2 ART_BIBLE.md

| ID | Sev. | Where | What is wrong | Correction | Row / source |
|---|---|---|---|---|---|
| AB-01 | major | D.2 item 5 and question 5; F Scene 1 cost row; PERF_BUDGET D.2 | "About 340 platelets = about 280 from the ratio plus the near-wall excess". The excess is a redistribution, not an addition: the middle of the stream keeps 93-97% of its platelets (F-056). 340 for 5,450 red cells is 1 per 16; the lesson says 1 per 20 and "35 platelets per white cell" | 272 platelets for 5,450 red cells (268 for the 5,365 that S1's lane layout realises), 136 at the half-size table. The near-wall factor only changes WHERE they are sampled (S1 D.4). Audit: red : platelets = 20 +/- 1 | F-015, F-056, F-148; W-2; S1 I-14 |
| AB-02 | major | E.1 first paragraph; question 4 | "1 real cell in 47 near, 175 middle, 810 far" is R3's figure for the case that ALL 5,450 cells sit inside one 96-degree sector (R3 lines 1019-1021; the same passage gives 1 in 3,800 for cells all round the student). The lanes do surround the seat. A label built on 47 would understate the thinning six-fold | Use S1 D.2 / G.6: N = 71,750 / (full-detail red instances) = about 290 at the hypothesis population, about 580 at the default tier; farther lanes 1 of 1,190 and 1 of 6,440. The label reads the constant (ruling C-01) | F-148; W-4 |
| AB-03 | major | A.2 Picture 2; D.6 item 2a; D.9 item 2b | A cut "3 m wide and 2-3 m deep", 3-6 m from the seat, is said to show lining, ivory layer, the whole yellow lens of the core and the muscle band beneath. At 20,000x the plaque at dial mark 4 is up to 17.5 m thick (35 m at age 52), the core 180 m long, and even the unaffected aged inner layer is 4 m (W-11). Drawn as described, the plaque is some 5-10 times too thin against the cells and the cap next to it: a size ratio that is false and unlabelled, in one of the three jury pictures. D.6's own "wrong if" forbids it | Choose one and write it into D.6 / D.9: (a) the cell-scale cut shows true depth only - lining, cap (1.1 m), foam cells, the TOP of the core; the muscle band "pushed outward" is shown on the map at its own magnification; or (b) the full section is an inset at a stated lower magnification (X-10); or (c) the depth is compressed and carries a new register line "depth shortened N times" with the N used. (a) is recommended | F-031, F-033, F-080, F-085, F-086; S1 F.2 |
| AB-04 | major | B.2 haze row ("shifts from pale amber near the wall to dark red toward the stream"); D.4 item 2 ("one term that makes the stream side redder and darker than the wall side"); experiment L-4 variant B | The haze "stands for the cells not drawn". Those cells are nearly as dense at the wall as anywhere (0.8 of bulk, F-053). A pale amber zone hugging the wall is a drawn plasma sleeve: the cell-free layer that F-054 and F-055 exclude for a 3 mm artery, brought back as fog | The tint may change with distance from the EYE (near: thin haze, plasma tint; far: red), never with distance from the wall. Brightness may differ between wall side and stream side as lighting (the lit wall), not hue. Add to D.4 "wrong if": "a pale band without red lies along the wall"; add the same pass line to L-4 | F-053, F-054, F-055 |
| AB-05 | major | C.1 Core Ochre `#8F6A2C`; A.2 Pictures 2 and 3 ("darker ochre paste"); D.9 item 1 ("often old blood"); D.10 item 3 ("yellow-brown paste") | F-099 fixes the exposed core as "pale yellow paste"; fat is yellow (F-094); bleeding inside the plaque is teacher-guide matter and not narrated (F-083) and the sheet itself lists it as left out (X-13). A dark brown core therefore codes for something the lesson does not show, reads as rot at the tear (against part G), and is "nearly identical" to blood for a green-weak viewer (C.4) | Core: a duller, slightly deeper yellow than Lipid Yellow, clearly yellow, never brown; separated from foam cells by texture (paste, crystal glints), not by darkness. No old blood. Amendment A-13 | F-080, F-083, F-094, F-099 |
| AB-06 | major | C.2 stain colours; D.3 slide card | Purple nucleus, pink and pale-blue cytoplasm have no FACTS row (F-022 gives shapes and sizes only; coverage FN-13 says so; F-096 restricts stain colours). To my knowledge the colours are right for the usual blood-smear stain (reviewer's knowledge, unsourced) | Not false, but not buildable until a row exists (amendment A-11). Until then the slide card may be drawn with ONE dye tint for all nuclei and a neutral pale cytoplasm: nucleus shape is the teaching point anyway | F-022, F-096 |
| AB-07 | major | B.5 register X-01 to X-14 | By the document's own policy "an exaggeration without a label is a defect". Missing or cut short: (1) rolling monocyte - the two required labels of F-062 and F-063 (D.8 leaves it to FACTS; FACTS has decided); (2) colour change of LDL as a symbol (F-072; D.7 item 4 draws it); (3) the close-up clock of S2-04 (finding FM-01); (4) the animal-data label of the heart-muscle diagram (X-11 has only "legend"); (5) X-05 drops the half that matters: "not measured in a living coronary artery"; (6) the cut-away depth if option (c) of AB-03 is taken; (7) the stills of Scene 0 that show cells (magnification line and thinning); (8) the "catching protein" thread of Scene 3, drawn visibly although far too thin to see; (9) X-14 "much later" - no source says much: use "Later (time not known)" | Add rows X-15 to X-20 and correct X-05, X-11, X-14 with the texts in section 5.2 | FACTS simplifications 8, 12, 15, 16, 22, 23 |
| AB-08 | major | D.12 item 2 ("the region it feeds"); Scene 0 heart model | The part of the heart that the LAD supplies is in no source read (FACTS coverage FN-04). The diagram and the selectable artery cannot mark a region yet | Draw nothing region-specific until the row exists (amendment A-22). Standard anatomy (front wall of the left ventricle, front of the dividing wall) is very likely right - reviewer's knowledge, unsourced | F-027, FN-04 |
| AB-09 | minor | C.1 class column | (a) RBC Thin / Thick cite `[R1 CL-09]`: that is F-009, Disputed, which may not carry a colour. (b) Platelet Grey and Leuko Pearl are classed REAL: their only basis is F-025, Unverifiable. (c) Elastic Line is classed STAIN: it would then need the dye label and leans on a pointer source (F-096). (d) Fibrin Thread and Calcium Chalk have no row | (a) Cite F-008 and class the red-cell colours "MODEL from absorption arithmetic" (question 2). (b) Class "UNSOURCED, allowed pale by F-025"; no label while they stay pale grey. (c) Class TINT (a drawing convention under "layers tinted"). (d) Keep as pale, mark "no row"; consistent with F-082 ("small pale specks") and F-107 | F-008, F-009, F-025, F-096 |
| AB-10 | minor | C.1 RBC Thin `#F0D6B4` | Hue about 34 degrees: read alone it is cream to beige. The supported statement is "faintly coloured, red by overlap" (F-008); "yellow" is Disputed (F-009) | Keep it pale, move it to the peach / pink side: hue angle at or below about 30 degrees (W-13 gives about 26), saturation low. No text names a hue | F-008, F-009 |
| AB-11 | minor | D.1 item 2 | "1.6-2.8 cm at the centre" and an open `dimpleRatio` | Ratio 0.55; centre 2.6-2.8 cm at a 5 cm rim. The load-time check allows a volume of 94 +/- 14 um^3: the shallower dimple adds a few um^3 to the model shape | F-003, F-004, F-144 |
| AB-12 | minor | C.1 Platelet Grey, second cue ("a third of a disc wide") | 3.6 / 7.8 = 0.46 | "About half as wide as a red cell"; audit range 0.26-0.52 (2-4 um against 7.8 um) | F-017 |
| AB-13 | minor | D.7 item 1 ("healthy-looking lining"); X-07 ("fat particles") | Already ruled in FACTS: not "healthy-looking"; and the label of F-071 says "LDL particles" | "It is carried through the cells of an unbroken lining". Label per F-071 with the factor used, plus "coloured". A bead enters through the BODY of a lining cell, never at a seam (the monocyte uses the seam: the two must not look alike) | F-070, F-071 |
| AB-14 | minor | D.5 item 1, D.10 item 1 ("bald patches carpeted with platelets") | The abstract read says platelets adhere to the exposed tissue; "monolayer" was not in it (R1 CL-27) | "Platelets on the bare patch"; a continuous carpet is not required | F-038 |
| AB-15 | minor | D.9 item 2b ("about three red cells") and item 6 ("the panel may say so") | 23 um at the tear is F-087: art guidance, not a student number | The panel may say only F-086: "thinner than 0.065 mm - about 8 red cells" | F-086, F-087 |
| AB-16 | minor | D.10 item 6 and item 4 ("replay time label" on the tear) | No source says how fast a cap tears | Label during the tear: "Model animation: how fast a real cap tears is not known" (same in FM-09) | F-099 |
| AB-17 | minor | D.11 items 2b, 6, 7 | Two rules of FACTS are missing: mesh openings are drawn smaller than a red cell where cells are shown caught (F-110); threads stay threads (F-109) | Add both to "wrong if". Thickening factor from L-6 capped so that a thread stays thinner than a platelet is thick (2 cm): about 10 or less; if that is not legible, raise contrast, not width | F-109, F-110 |
| AB-18 | minor | D.12 items 2 and 6; C.1 "dead, later scar" under one colour | Dead muscle and scar are two states weeks apart (reviewer's knowledge; F-128 gives the stages, no duration). Scene 4 would show a scar minutes after the stent | Two legend entries. The scar picture carries "Later" (and "weeks later" once amendment A-12 has a source). The diagram outlines the region as a PART of the heart wall, so that a full bar is never read as "the whole heart" | F-115, F-128 |
| AB-19 | minor | D.3 item 2 (12-16 cm), slide card | F-144 gives 12-17 cm (neutrophil 16.6 cm). The slide card is drawn "the same cell as a flat disc" | 12-17 cm. Slide card at SMEAR size at the same magnification: neutrophil 20-24 cm, monocyte 24-40 cm, lymphocyte 12-18 cm (F-022) beside the 12-17 cm floating cell - this is what makes the label "smaller in flowing blood" visible | F-020, F-022, F-144 |
| AB-20 | minor | C.1 Blood Haze `#7A241C`, D.4 | F-010: arterial blood is bright red and is never drawn dark. A dark haze is acceptable only as unlit distance | Keep the hue on the scarlet side (no brown, no maroon); lit packed cells (true-density moment, map) are Blood Scarlet. Add to D.4 "wrong if": "the haze reads as dark, venous or brown blood" | F-010 |
| AB-21 | minor | F Scene 0 (four stills; "cells as dots, as under the school microscope") | Any still that shows separate cells in a vessel shows thinned blood; each still is at its own magnification | Each still carries its magnification line (F-156) and, where cells are separate, the thinning label. The link to the school microscope is unchecked (F-156) | F-011, F-156 |
| AB-22 | minor | D.13 item 7 ("round-wire spring" as wrong) | One current stent family is formed from a single wire (reviewer's knowledge, unsourced); the stent architecture as a whole (crowns, links, laser-cut tube) has no row | Keep "sparse lattice with crowns and links"; drop "round wire" from the wrong-if or word it "a coil spring" | F-123, F-124 |
| AB-23 | minor | H: L-1, L-3, L-4, L-8, L-9, L-10 | Pass lines that can settle on a false look | Section 5.3 | - |

### 3.3 S1-kinematic-flow-model.md

| ID | Sev. | Where | What is wrong | Correction | Row / source |
|---|---|---|---|---|---|
| FM-01 | major | F.2 monocyte table; B.4 row "2, cell close-ups ... about real time"; FACTS simplification 16 | Only ROLLING is at real speed (10 um/s = 0.2 m/s of scene, 3.8 degrees per second at 3 m: checked). Crossing the lining "in 3 s" and filling with fat in "1.5 to 4.5 s" a droplet are not: no row gives the crossing time (to my knowledge minutes - unsourced) and the path to a foam cell takes days to weeks (F-153). A label "Close-up at about real speed" over those states is a false statement of time, even with its second clause | The label follows the state. ROLLING: "Close-up at about real speed" plus the two labels of F-062 and F-063. From ARRESTED on: "Shortened: in the body these steps take far longer - days to weeks in all". Amendment A-2 | F-062, F-063, F-153 |
| FM-02 | major | D.2, H.3, O-06 | See SH-01: the thinned view is approved only together with a fixed true-density step | SH-01 | F-011, F-148 |
| FM-03 | major | B.4 last row; F.4; issue I-13 | The engineer is right. In Scene 4 the wire travels from wrist to heart in seconds, the balloon is held 3 s against 15-30 s (F-123), and only the contrast run (0.6 s) is at real speed. FACTS still prescribes the line "Magnification 100x - 1 m here = 1 cm - real time" (F-155) | Scene 4 never shows "real time". Strip: "Magnification 100x - 1 m here = 1 cm - steps shortened"; on the balloon step: "A real balloon stays pumped up for 15-30 seconds." Either hold (3 s with this label, or a real 20 s) is acceptable. Amendment A-4 | F-123, F-155 |
| FM-04 | minor | E.2 crease rule; choice C-03 | A hard zero below 400 per second, driven by the time-mean 370, gives NO creased cell in the healthy artery and 11% beside the plaque. F-005 says "above about 400", from dilute suspensions, and the real wall shear reaches 913 per second in every beat (W-1). The model would create a visible rule "creased cells = diseased artery" that no source supports | Shape is a property of real time, not of K. Use the beat-resolved shear for the shape mix only: with the two levels of C.5 the diastolic wall value is 521 per second, crease share 0.5 x (521 - 400) / 500 = 12% for 63% of the beat, about 8% on average at the wall, falling to zero about 7 m out. Scene 1 then shows a few creased cells near the wall, as F-005's animation rule asks ("tumble, roll, bend and crease"). Nothing on screen links creasing to the plaque | F-005; W-1 |
| FM-05 | minor | C.6 label; choice C-15 | "drawn after measurements in artery casts": F-052 is five TRANSPARENT post-mortem coronary trees, not casts | "Diagram of the flow at a branch, drawn after studies of human heart arteries made transparent after death - a drawing, not a calculation" | F-052 |
| FM-06 | minor | C.5 (f_s = 0.366) | The gauge would switch to the high-flow level 314 ms into the beat; the sound row F-162 (added after this note) puts the second heart sound at 280 ms and the approved line says "the rush comes after the double beat" | Tie the step to F-162: f_s = 280 / 857 = 0.327; keep the mean at 1 (levels 0.292 and 1.344; the implied mean flow 1.03 ml/s is inside the spread of F-041). Amendment A-17 | F-044, F-162 |
| FM-07 | minor | F.4 BALLOON_DOWN ("flow not shown and not claimed") | A gauge that still reads 0 while "a channel is open" is a claim | Between the first balloon and the contrast run the flow indicator shows "not measured yet", not zero. That is also how it is in practice: flow is judged on the contrast picture (F-127) | F-127, F-161 |
| FM-08 | minor | F.2 table, column 45 ("core with a firm cap") with a cap of 55 um | A 55 um cap is the rupture-prone value (F-086); "firm" then "thin" at the same thickness tells the story the note rightly avoids | Stage names "core with a cap" (45) and "large soft core under a thin cap" (52), the thinness stated by measurement. No line says the cap "became" thin. Amendment A-14 | F-079, F-086 |
| FM-09 | minor | F.3 replay (factors 33 and 38); TEAR ("Replay" without a factor) | Two factors under one "about 35x"; "Replay" suggests a recorded event | Make the two stage lengths proportional (for example 12 s and 17 s: 33 and 33) so that one computed factor is true for the whole replay, or let the label change with the stage. Tear: "Model animation: how fast a real cap tears is not known" | F-103, F-154 |
| FM-10 | minor | D.5 label ("still about 1 in 700") | "1 in 700" of what | "Among the cells drawn there is still about 1 white cell for every 700 red cells" (F-015 wording) | F-015 |
| FM-11 | minor | F.3 CAPTURE ("a fine thread drawn to the surface") | The tether is drawn visible; the real molecule is far too thin to see at this magnification. An exaggeration without a label | Label while S3-03 runs: "Catching protein - drawn as a thread; the real one is far too thin to see" | F-101 |
| FM-12 | minor | F.2 life cards (second path, cap 100 um) | That favourable circumstances give a thicker cap has no row; it is an illustration | Allowed under the fixed label of F-097; no cap thickness is printed for the second path | F-086, F-097 |
| FM-13 | minor | A.1, A.2, J.1 | Written against the 161-row FACTS. Since then: M-22 is answered by F-164 (one steady 70 per minute, simplification 26); simplifications run to 28; F-113 limits every definition to "the classic heart attack"; Ruling P forbids "cell" for a platelet in any student string (internal names such as `Cell_Platelet_Active` are not affected) | Update the references; no model change | F-113, F-158, F-164 |
| FM-14 | minor | F.3 muscle bar; F.4 DONE | A bar that fills to 0.85 can be read as "85% of his heart" | The bar belongs to the outlined region only (AB-18); no number; label of F-114 | F-114, F-115 |

## 4. S1: rulings

### 4.1 Design choices C-01 to C-22

| ID | Ruling | Reason, condition and label | Row |
|---|---|---|---|
| C-01 | APPROVE WITH A LABEL (this text) | "Red cells thinned: about 1 of N shown near you, fewer farther away. The haze stands for the rest. In real blood you would see only about 10-40 cm ahead at this scale." N computed, two figures at most. True in each clause (W-4). Condition: SH-01 | F-011, F-147, F-148 |
| C-02 | APPROVE WITH A LABEL | The count never changes; a white cell is in the window 28% of the time anyway, so one white cell among 250 red is an ordinary moment, only timed. The steered cell rides its lane at field speed, at least 0.3 m from the wall, and is never the nearest cell to the glass. Label on the panel after the find and on the card, in the wording of FM-10 | F-015, F-060 |
| C-03 | APPROVE WITH A CHANGE | FM-04: beat-resolved shear for the shape mix; a few creased cells near the healthy wall | F-005 |
| C-04 | APPROVE | No drift is right for what is shown: the excess is a measured end state (F-056). My estimate of real sideways wander at this slow motion is under half a cell width while a cell crosses the window (reviewer's knowledge, unsourced). Teacher guide only | F-053, F-056 |
| C-05 | APPROVE | No source places white cells across an artery; uniform with a 0.3 m gap makes no claim and prevents an apparent roll. 5 neutrophils and 3 lymphocytes is F-016 rounded. A monocyte card in stain mode must not suggest that the scanned cell was a monocyte | F-016, F-060 |
| C-06 | APPROVE (off) - and the surge itself is REJECTED for good | Cells slowed 5,000 times that swell at the real heart rate are the very picture F-152 rules out. No label makes it true. Remove the option from Q-14 | F-152 |
| C-07 | APPROVE | No-slip on a declared, fictional hull is consistent with F-049 and teaches nothing false ("slow next to any surface" is true). One line in the teacher guide | F-049 |
| C-08 | APPROVE | 6.4 x 1.37 = 8.8 and 10.7 x 1.37 = 14.7 degrees per second checked. If K changes for a step, the label changes in the same frame | F-064, F-151 |
| C-09 | APPROVE WITH LABELS AND TWO CHANGES | Scheduled captures: label "Slow motion 5,000x - waiting between platelets cut out"; platelets arrive on lanes and never steer to the wound. Label switch before the shape change: right (I-04). 30% at 7.6 min, threads from 3 min, red cells from 12 min: authored, no number on screen, order as F-106 and F-107. Changes: FM-09 (one replay factor; tear label) and FM-11 (tether label) | F-101, F-103, F-105, F-154 |
| C-10 | APPROVE WITH A LABEL | No moving blood at 100x: right, with the standing note. Plaque area kept, vessel 14% wider: checked (W-10), agrees with F-123 ("pressed against the wall, still there"). "Always the best grade" is acceptable for the invented patient only with one line on the card of S5-04: "In this story the treatment works completely. In real life it does not always." (F-127: best grade in 86% of one series.) No general sentence may say the stent always restores flow. Plus FM-07 | F-123, F-127, F-129 |
| C-11 | APPROVE | Values inside the measured ranges (W-6). Normalising every lane class to 20 red cells per platelet is the right reading of F-056: the excess is taken from the stream, not added | F-053, F-056 |
| C-12 | APPROVE WITH A LABEL | "LDL particles are drawn about 50 times too large and coloured; a real one is 350 times smaller than a red cell. Each dot stands for very many." No number for "very many" until a row exists (amendment A-18). No jitter is right at 5,000x slow motion | F-071 |
| C-13 | APPROVE WITH LABELS AND A CHANGE | Both labels of F-062 and F-063 on screen while a cell rolls; rolling only inside the plaque footprint. Change: FM-01 | F-062, F-063 |
| C-14 | APPROVE | F-007. Stacks behind the finished clot stay undrawn (art question 10) | F-007 |
| C-15 | APPROVE WITH A LABEL - the proposed label text is REJECTED | Steady diagram: yes. Label text of FM-05 ("casts" is wrong). The panel says in words that the slow flow there "keeps changing direction" (F-051) | F-051, F-052 |
| C-16 | APPROVE WITH A CHANGE | Marks, burdens, two jumps and the lumen rule are authored inside the rows and are mutually consistent: a burden of 0.70 gives 29% narrowing here, F-091 reports 32% at such plaques. Required label on the clock: "Typical ages; in each person it goes faster or slower" (F-159). The cap is never shown thinning: correct reading of F-079. Changes: FM-08, FM-12. Card factor 0.85: direction only, label of F-097 | F-079, F-085, F-088, F-091, F-097, F-159 |
| C-17 | APPROVE WITH A LABEL (wording for SCRIPT) | "The flow here follows a simple rule - fast in the middle, slow at the wall. It is not a full calculation of real blood." | F-049 |
| C-18 | APPROVE | Half the shear rate is the right size. For a disc that flips end over end the textbook motion is uneven (it lingers flat, then flips) and on average somewhat slower (reviewer's knowledge, unsourced); using that form would cost nothing and may help the "frozen" look. Optional. No number is shown | F-005 |
| C-19 | APPROVE WITH A CHANGE | Two levels, gauge and sound only, no cell geometry in the real-speed glimpse: all right. Change: FM-06 | F-044, F-162 |
| C-20 | APPROVE | 1,238 red cells, 62 platelets, 2 white cells in 1.98 m^3 checked; 95% of sight lines blocked. Hidden intersections are acceptable; none may be visible (L-2) | F-011, F-146, F-147 |
| C-21 | APPROVE WITH A LABEL | Curve through the four values of F-115, flat to 20 min, hand-turned, no number, "Times measured in animal experiments; in people they vary", never a sentence that sounds like "20 safe minutes" (F-114). Plus FM-14 | F-114, F-115 |
| C-22 | APPROVE WITH A LABEL | The parabola at 370 per second stays (F-043 instructs it; it is the cautious side for comfort). But the true value for this artery may be nearer 200 (W-1): every slow-motion figure is good to a factor of about two. The strip therefore says "Time about 5,000x slower", and the teacher guide says why | F-048, F-050 |

Count: 9 approved as written (C-04, C-05, C-06, C-07, C-08, C-11, C-14, C-18, C-20); 13 approved with a label or a change
(C-01, C-02, C-03, C-09, C-10, C-12, C-13, C-15, C-16, C-17, C-19, C-21, C-22); 0 rejected. Two parts inside approved
choices are rejected: the far-core surge as an option (C-06) and the label text "artery casts" (C-15).

### 4.2 FACTS issues I-01 to I-16

| ID | Is the engineer right? | Ruling | Amendment |
|---|---|---|---|
| I-01 | Yes | F-148's example is right arithmetic for a volume nobody builds. The row carries the formula; the label is C-01 | A-1 |
| I-02 | Yes | The label states what the running dial step does, best as "N years in each second" (W-9) | A-2 |
| I-03 | Yes | Factor computed from the authored lengths; "about 35x" at today's step lengths; one factor for the whole replay (FM-09) | A-3 |
| I-04 | Yes | Capture under the slow-motion clock, shape change under the replay clock | A-3 |
| I-05 | Yes, and the cause can be named | W-1: at 3.7 mm the parabola gives 198 per second, the measured stress 194. The lesson's 3.0 mm with the flow of a proximal LAD is the fast end. Keep 370; say "about" (C-22) | A-5 |
| I-06 | Yes | 113 systolic mean, 355 systolic peak, 521 diastolic mean, 913 diastolic peak, 372 over the beat (W-1) | A-5 |
| I-07 | Yes | What follows the 40% threshold is authored (S1 F.2) and must be marked so in the row | A-20 |
| I-08 | Yes | "Sizeable" has no size; 30% is authored; no number on screen | none (note in A-3) |
| I-09 | Yes | No picture and no line may show or say that the cap thins | A-14 |
| I-10 | Yes | Each of the six is used only as a labelled design choice or without a number: accepted | none |
| I-11 | Yes | Card line of ruling C-10 | A-4 |
| I-12 | Yes | Off, and not to be switched on (C-06) | none |
| I-13 | Yes | FM-03 | A-4 |
| I-14 | Yes | AB-01: 272 (268), not 340 | A-6 |
| I-15 | Yes | F-150's 5,000x column: recomputed in S1 C.4 and again here (W-8) | A-19 |
| I-16 | Yes | For the main session. The same holds for the reference card in this reviewer's own agent file (cell-free layer, margination, rolling, platelet 2-3 um, white-cell sizes from smears): it predates FACTS and FACTS overrides it | none |

### 4.3 Missing facts M-01 to M-22

"Stay" = remains a design choice; "pass" = worth a short research pass by `realism-researcher`; "person" = for the physician.

| ID | Default acceptable? | Label | Research? |
|---|---|---|---|
| M-01 red-cell turning rate | Yes | none (no number shown) | stay |
| M-02 share of creased cells | With the change of FM-04 | none | stay (no whole-blood data are to be expected) |
| M-03 platelet turning | Yes | none | stay |
| M-04 white cells across the artery | Yes | none; teacher guide: "not known for arteries" | stay |
| M-05 sideways jostling | Yes | covered by the thinning label; teacher guide | stay |
| M-06 LAD flow curve | Yes, with FM-06 | gauge tag "simplified" in the teacher guide | pass only if the gauge draws a curve instead of a needle (full text of the Doppler papers of F-043, F-045; early-systolic reversal) |
| M-07 flow at a branch | Yes | label of FM-05 | pass if the EXTRA step S2-09 is built: the figures of the 1990 study of F-052 decide where the slow zone sits and how large it is |
| M-08 flow while a clot grows | Yes: holding resting flow until the channel is nearly shut agrees in direction with F-065 | none; gauge only | stay |
| M-09 clot size against time | Yes | replay label; card line "between the measured points the growth is drawn by us" | stay |
| M-10 capture distance and chance | Yes | "waiting between platelets cut out" | stay |
| M-11 speed and width of the tear | Yes | "Model animation: how fast a real cap tears is not known"; width is an art estimate (X-12) | stay; person |
| M-12 LDL number and timing | Yes | "each dot stands for very many"; symbol label of F-072 | pass, small: one row for the number of LDL particles in blood would carry "very many" (to my knowledge of the order of a hundred thousand per red cell - unsourced, not to be used) |
| M-13 monocyte over a plaque | Yes, with FM-01 | labels of F-062, F-063; state-dependent clock label | pass: time for a white cell to cross the lining; foam-cell size (F-084) |
| M-14 the typical plaque through life | Yes as authored | "Typical ages; in each person it goes faster or slower"; no burden number on screen | stay; person |
| M-15 lumen beyond 40% burden | Yes | none (no number) | pass, low priority: full text of the 1987 study of F-085 |
| M-16 what balloon and stent do with clot and plaque | Yes; agrees with F-123 | none beyond F-123's narration | person (an interventional cardiologist should look at the cut of S4-07) |
| M-17 how fast flow returns | Yes | none | stay |
| M-18 flow after the first balloon | Yes, with FM-07 | indicator "not measured yet" | stay |
| M-19 contrast front | Yes; 0.6 s for 80 mm is the right order (reviewer's knowledge, unsourced) | none; no number | person |
| M-20 tumbling against rolling shares | Yes | none | stay |
| M-21 size distributions | Yes | none | stay |
| M-22 heart rate during the attack | Answered since: F-164 (steady 70 per minute as labelled simplification 26) | gauge tag "Heartbeat: real speed" | closed |

### 4.4 The points a student would take away as fact

| Point | Ruling |
|---|---|
| Thinning label "1 of about N" | True if it says "near you, fewer farther away" and reads N from the build (C-01). False if it prints R3's 47 (AB-02) or F-148's 20. Needs SH-01 |
| White-cell search assist | Approved (C-02): timing changes, counts do not; disclosed |
| Monocyte rolls over the plaque only | Approved with both labels (C-13). The clock label must follow the state (FM-01) |
| Scene 3 clocks and what is cut | Three clocks, one at a time: approved. Cut and labelled: waiting between captures; the tear has no time claim; one replay factor. Not allowed: "60 seconds" as a real span (F-112) |
| Scene 4 "real time" with a 3 s hold | Not approved as "real time" (FM-03). Approved as "steps shortened" with the real 15-30 s named |
| Muscle-loss curve | Approved as a hand-turned bar without numbers under the animal-data label, tied to an outlined region (C-21, FM-14) |
| "The artery always reaches the best flow grade" | Approved for the invented patient with the card line of C-10; never as a general statement |

## 5. ART_BIBLE: answers and rulings

### 5.1 The 14 questions to the biomedical reviewer

1. Dimple: 0.55 (measured in plasma, F-003). Rim 5 cm, centre 2.6-2.8 cm. The 0.31 shape is a model measured in salt
   solution and is not used. Volume check 94 +/- 14 um^3 (AB-11).
2. Colour of one red cell: acceptable WITHOUT a label on four conditions: it is classed as a model from the absorption
   arithmetic of F-008, not as an observation (the two old textbooks are F-009, Disputed); the pale end sits on the peach
   / pink side (AB-10); the narration of F-008 is given in Scene 1; no text names a hue. Reddening with distance is an
   acceptable stand-in for reddening by overlap, because the haze is declared as the cells not drawn - but overlap itself
   is then shown only in the true-density moment, one more reason for SH-01. If the fallback is taken, the label is
   FACTS simplification 4: "Colour strengthened so you can see the cells".
3. Slide card: approved, and better than a nucleus inside the floating cell. Yes, draw it wider, at smear size (AB-19).
   Label: the full text of F-022 as amended in A-7. Colours: AB-06.
4. Thinning label: the near number with "fewer farther away" (C-01), N from S1's formula (AB-02). Even thinning out to
   8 m, if the sweep allows it, is the more honest picture and is welcome; it does not change the label rule.
5. Platelets: 340 is NOT approved; 272 (AB-01). Spike number and length: acceptable as an art estimate without a number
   (X-12). Activated ball: about 2.4 um, 4.7-5 cm of scene, from equal volume (W-12) - a derived model value. Leaving out
   the flat stage: acceptable (SH-03).
6. Wall section: tints acceptable under "layers tinted for clarity"; the dark elastic line as a drawing convention, not
   as a stain (AB-09c); proportions of F-033 for the 52-year-old wall. No source for a young wall exists in FACTS: at 15
   the inner layer is drawn thinner, without a number (F-033, F-034). The depth of the cut: AB-03.
7. Foam-cell size: 2-4 red-cell widths, no number (F-084). Crystals: a spread of sizes from below one red-cell width to
   several, plates and needles, never uniform, none through the cap; no number. Calcium "white to cream": acceptable as
   pale and matte (F-082), marked "no row". Core colour: yellow, not brown (AB-05). Old blood in the core: not shown.
8. Yellow through the thin cap: the picture may show it, no caption or task may state or use it as a rule (F-095). The
   pass line of L-9 ("a reviewer points at the thin place") is fine for look-dev; the lesson never asks a student to
   find the thin place by its colour.
9. A wall that never pulses: at 5,000x slow motion this is not an omission but the truth - one beat lasts 71 minutes
   (F-152). `[R5 L2]` is rejected for Scenes 1-3 on scientific grounds: wall, light or cells that breathe with a
   real-time pulse would mix two time scales (same ruling as C-06). One card line is enough: "The artery wall moves with
   every heartbeat; at this slow motion you would not see it." (That a coronary artery widens slightly with each beat
   is standard physiology without a row: teacher guide only until sourced.)
10. Coin stacks behind the clot: leave out. F-007 permits them as an unsourced design choice; they add a shape and gain
    nothing.
11. Contracted clot: as FACTS ruling 4 - an EXTRA, off in the default build until the physician agrees; label "Later
    (time not known)", not "much later".
12. LDL: factor about 50 (2 cm bead) approved; label of ruling C-12 with the factor actually used; gold as a declared
    tint in the same family as fat is a good choice; sinking through the BODY of a lining cell without vesicles is
    acceptable (a vesicle cannot be drawn at one consistent scale), never at a seam, never through a hole.
13. Monocyte at a seam between two lining cells: sourced after all - F-158 (white cells leave the blood "squeezing
    between the cells of a vessel wall"; a general textbook statement, not specific to plaques). Approved: the cell
    passes at a seam, the seam closes behind it, no hole remains.
14. Wording (English working text; Mongolian belongs to SCRIPT). Light: "There is no light inside an artery. We added
    the lamp so that you can see." Erosion card: the line of F-098, unchanged: "Not every heart attack starts with a
    tear. In autopsy studies about one clot in three formed where the plaque's lining had worn away without a tear."
    Hatching legend: "gets blood" / "gets no oxygen - can still recover" / "dead muscle" / "scar (later)", with "Times
    measured in animal experiments; in people they vary" and the region outlined as a part of the heart wall.

### 5.2 Label register

Existing rows: X-01 approved (wording above). X-02: text of C-01. X-03: per-scene clocks as FACTS, with FM-01, FM-03,
FM-09. X-04: FACTS simplification 4. X-05: full text "Measured in artery-size tubes; not measured in a living coronary
artery". X-06: F-022 as amended (A-7), with "flattened". X-07: ruling C-12, "LDL particles". X-08: approved, capped
(AB-17). X-09, X-10: approved. X-11: add the animal-data label. X-12: approved as a card line; add tear speed, rolling
distance and the clot's growth between measured points. X-13: add - vessel tightening (F-100), white cells in the clot,
complications of treatment (C-10), heart attacks without a clot (simplification 28, text only). X-14: "Later (time not
known)".

Rows to add:

| # | What departs from reality | Label (English working text) | Row |
|---|---|---|---|
| X-15 | Rolling monocyte in a human artery; borrowed speed | "Seen in mice; this has never been filmed in a human coronary artery" and "Rolling speed taken from small veins of animals" | F-062, F-063 |
| X-16 | Colour change of LDL in the wall | "Colour change is a symbol for chemical change" | F-072 |
| X-17 | Close-up of one white cell: only the rolling is at real speed | FM-01 | F-153 |
| X-18 | "Catching protein" drawn as a visible thread | FM-11 | F-101 |
| X-19 | Cut-away depth, only if option (c) of AB-03 is taken | "Depth shortened N times" | F-080 |
| X-20 | Stills of Scene 0 that show cells | magnification line of that still; thinning label | F-011, F-156 |
| X-21 | One white cell steered past the window; captures scheduled | card line of C-02; "waiting between platelets cut out" | F-015, F-154 |

No label in the register is false. Misleading as drafted for a grade 9 reader: X-02 if N is the near value alone; X-05
without its second half; X-07 "fat particles" (suggests fat droplets from food); X-14 "much later".

### 5.3 Look-dev experiments

| # | Risk of settling on a false look | Condition |
|---|---|---|
| L-1 | "Five people say what it is" rewards the cliche: saturated red cells are what everyone expects. Recognition is not truth | Pass line is legibility (can a cell be seen and scanned against wall and haze), not recognition. Add variant C: pale cell with stronger rim shading. If B wins it ships only with its label and the narration of F-008, and the true-density picture still shows pale cells in front |
| L-2 | A density chosen by eye becomes "what blood looks like" | SH-01; N on the label is computed, never chosen |
| L-3 | "Lit from within" drifts into glowing cells and glowing fat; the reference board is greyscale SEM and says nothing about light passing through | Add a lamp-off capture: with the lamp off nothing biological is visible. No emissive term on anything living |
| L-4 | Variant B draws a plasma band | AB-04 |
| L-5 | none for science; colour is compared with the one real-colour reference | - |
| L-6 | Threads become ropes | Cap of AB-17; the factor goes to the label |
| L-7 | none | - |
| L-8 | Variant B (dyed nucleus inside the floating ball) is a cell that exists in no preparation | B may be tried only without dye colours and with "nucleus made visible - model"; A is the default |
| L-9 | Tuning until the thin place is found by colour turns F-095 into a taught rule | Answer 8 |
| L-10 | A red part made of loose whole discs | Pass line adds: threads visible in and around the red part; mesh openings smaller than a red cell (F-108, F-110). Mosaic variant only under FACTS ruling 4 |
| L-11, L-12 | none | - |

Missing experiment: whether pale platelets and white cells can be found against the pale wall WITHOUT a tint (if not,
the "Coloured for clarity" label of F-025 becomes necessary).

### 5.4 Research claims bound to FACTS rows

R1: CL-01 -> F-004. CL-02 -> F-002, F-003. CL-03 -> F-002. CL-04 -> F-005 (and F-006, Disputed). CL-05 -> F-005. CL-06,
CL-08, CL-50 -> F-007. CL-09 -> F-009 (Disputed: may not carry the palette). CL-11, CL-12 -> F-008. CL-13 -> F-011.
CL-14 -> F-012. CL-15 -> F-017 (unread parts F-019). CL-16 -> F-019 (Unverifiable; used correctly as "within seconds",
F-018). CL-17, CL-18 -> F-018. CL-19 -> F-020 (unread parts F-021). CL-20 -> F-022. CL-21 -> F-023. CL-23 -> F-016.
CL-24 -> F-015. CL-25 -> F-035. CL-26 -> F-036 (Disputed; used only to leave the coat out). CL-27 -> F-038. CL-28 ->
F-033. CL-29 -> F-096. CL-30 -> F-086, F-087. CL-31 -> F-098. CL-32 -> F-080. CL-33 -> F-082. CL-34 -> F-085. CL-36 ->
F-081 (unread parts F-084). CL-38, CL-39 -> F-107. CL-40 -> F-037, F-094 (unread part F-095). CL-41 -> F-108. CL-42 ->
F-109 (unread parts F-110). CL-43 -> F-111. CL-44 -> F-026. CL-45 -> F-028. CL-46 -> F-124. CL-47 -> F-125 (unread
parts F-126). CL-49 -> F-024 (Unverifiable; used correctly as a design choice). R1 Q5 -> F-032, F-034. R1 Q6 -> F-075,
F-078, F-079, F-080. R1 Q7 -> F-099, F-109.

R2: CL-01 -> F-028 (the "60 m" it is cited for is F-029, F-145). CL-04 -> F-031. CL-21 -> F-013, F-014. CL-23 -> F-011,
F-146, F-147. CL-31 -> F-060, F-061. CL-32 -> F-060, F-062. CL-41 -> F-114, F-115. CL-48 -> F-086. CL-53 -> F-053,
F-056. R2 Q11 -> F-143.

R5 accuracy items that restate a fact: E1 -> F-011. E2 -> F-056, F-057. E3 -> F-001, F-005. E4 -> F-060. E5 -> F-010.
E6, E7 -> F-085, F-092. E9, E12 -> F-099. E10 -> F-107. E13 -> F-123. E15 -> F-071. E16 -> F-026. R3 and R4 citations are
technique and comfort rules, not science rows.

Citations with NO FACTS row behind them:
1. `[R1 Q1]` "the surface is smooth, featureless and matte in SEM" (D.1, B.2).
2. `[R1 Q2]` "in a clot platelets are fused into lumpy masses" (D.2, D.11).
3. `[R1 Q8]` colour key: fibrin colour; calcium "white to cream"; the stain colours of C.2; "X-ray pictures are
   greyscale shadows"; platelets and white cells "colourless to greyish" (only F-025, Unverifiable).
4. `[R1 Q9]` stent build (laser-cut tube, crowns, links, flat struts), stent alloy; guide catheter "about 2 mm" (only
   F-126, Unverifiable).
5. `[R1 Q6]` core "often old blood" and the core's colour; foam cells "bright red with a fat stain".
6. `[R1 Q4]` / "R1's reading of the images": borders of lining cells are seams, not gaps (in agreement with F-071).
7. `[R5 E14]` "contacts are chance, not a hunt": right for cells carried in the stream; inside the wall a macrophage
   does crawl towards what it takes up (F-073 "chemical signals"), so the rule applies to the blood only.
8. `[R5 L8]` "most particles touch the wall and leave, a few stay": authored; in line with F-072.
9. D.3 "a round nucleus that nearly fills the cell" (F-022 says "round nucleus" only).
10. D.12 the region of muscle fed by the LAD (FN-04).
11. Scar "later" (no duration in F-128).

## 6. What I could not judge

- Any look. No render exists and no reference image was seen by the artist or by me; hex values are intentions.
- Whether pale cells read as blood, whether N = 290 to 2,000 still reads as blood, whether the labels of Scene 1 can be
  read in the time given: headset and classroom questions (L-1, L-2, DC-R4-01).
- The comfort rules RC-xx as such (R4's domain); I checked only that the arithmetic applied to them is right.
- R2's claims table was not re-read; its claims were bound through the tags in FACTS. R3 and R5 only where cited figures
  had to be traced.
- Everything marked "reviewer's knowledge, unsourced" above: time for a white cell to cross the lining; foam cells
  emigrate poorly; blood-smear stain colours; scar forms over weeks; territory of the LAD; LDL particle numbers;
  sideways wander of cells; uneven flipping of discs; contrast filling time; single-wire stents; wall motion per beat.
- FACTS was being edited while I read it; the amendments refer to the 174-row state.

## 7. FACTS amendments (for the owner of `docs/content/FACTS.md`; nothing was edited)

| # | Row(s) | New text or change | Source |
|---|---|---|---|
| A-1 | F-148; F-011 label; simplification 1; "Numbers" list | Replace the worked example as the build value: "N = (true red cells in the scan window) / (full-detail red instances) = 625 x 19.13 x 6 / count = 71,750 / count: about 290 at 250 instances, about 580 at 125; farther lanes are thinner (1 of about 1,200 and 6,400). The 5 x 5 x 2.5 m example (1 of 20) is arithmetic only and is not built." Label: text of ruling C-01. Simplification 1: "Draws 1 of several hundred red cells" | S1 D.2, G.6; W-4 |
| A-2 | F-153; per-scene table, Scene 2; simplifications 13 and 16 | Age label computed per dial step, as years per second ("10 years in 6 seconds" gives 5.3 x 10^7); 3.9 x 10^6 holds only for one run of 300 s. Close-up label by state: rolling "Close-up at about real speed"; from arrest on "Shortened: in the body these steps take far longer - days to weeks in all" | S1 B.4, F.2; W-9 |
| A-3 | F-154; per-scene table, Scene 3; simplification 20 | Clock 1 covers capture only and reads "Slow motion 5,000x - waiting between platelets cut out"; the shape change belongs to clock 2; replay factor computed from the authored lengths (about 35x at today's step lengths), one factor for the whole replay; the tear carries "Model animation: how fast a real cap tears is not known". Note: the size of the clot between the anchors of F-103 is authored | S1 F.3; W-9 |
| A-4 | F-155; F-123 lesson use; per-scene table, Scene 4; simplification 24 | Remove "real time" from the Scene 4 line: "Magnification 100x - 1 m here = 1 cm - steps shortened"; balloon step: "A real balloon stays pumped up for 15-30 seconds." Add the card line "In this story the treatment works completely. In real life it does not always." (F-127). Flow indicator between first balloon and contrast run: "not measured yet" | S1 I-11, I-13 |
| A-5 | F-048; F-050; "Numbers" list; label of F-151 | F-048: "372 over the beat; systole 113 (mean) and 355 (peak); diastole 521 (mean) and 913 (peak)". F-050: "the factor of two is mostly the diameter: the same flow in a 3.7 mm lumen gives 198 per second by the parabola, against 194 from the measured stress". F-151 label: "Time about 5,000x slower" | W-1 |
| A-6 | F-015; F-056 lesson use | Add: "5,450 red cells go with 272 platelets and 8 white cells. The near-wall excess is sampled inside that total; platelets are not added for it" | W-2; S1 I-14 |
| A-7 | F-022 label; simplification 6 | "As on a stained microscope slide: the cells are flattened and dyed. In flowing blood they are smaller, and the dye colours are not there." (The present "colourless-looking" states F-025, which is Unverifiable.) Add: the slide card is drawn at smear size | F-020, F-025 |
| A-8 | F-018 lesson use | "Two states are required: smooth lens, spiky ball (about 2.4 um, from equal volume - a model value). The flat stage is optional and is not a scan target in the first build" | W-12 |
| A-9 | F-003; F-144 | Art parameter stated as a ratio: centre / rim = 0.55; volume check 94 +/- 14 um^3 | F-004 |
| A-10 | F-008 lesson use; ruling 1 | "The cell is drawn opaque; reddening with distance stands in for overlap; overlap itself is shown in the true-density step, which is therefore a fixed part of Scene 1. The palette cites this row, not F-009; pale end on the peach / pink side, no hue named" | W-13; SH-01 |
| A-11 | NEW row (group A) | Colours of a stained blood smear (nucleus, cytoplasm of neutrophil, lymphocyte, monocyte; red cells): source to be read. Until then the stain card uses one dye tint and no type-specific cytoplasm colour | to be researched |
| A-12 | F-128 | Add the time over which the scar forms, with a source; until then the scar picture is labelled "Later" | to be researched |
| A-13 | F-080; F-099 lesson use | "Core colour: yellow paste, pale to deeper yellow, never brown; old blood is not shown (F-083)" | F-094 |
| A-14 | F-078 lesson use; F-079 | Student stages: "fatty streak - fat pool - core with a cap - large soft core under a thin cap". "No picture and no line shows or says that a cap becomes thinner" | S1 I-09 |
| A-15 | F-073 or F-074 | Move "fat-laden cells stay in the wall" from lesson use into a claim with a source, or mark it for the physician | to be researched |
| A-16 | F-052 lesson use | Label of the branch diagram: FM-05 text; not "casts" | F-052 |
| A-17 | F-044 lesson use; F-162 | "The gauge steps to its high level at the second heart sound (280 ms of 857 ms); levels 0.29 and 1.34 of the mean" | W-7 |
| A-18 | Simplifications list; optional NEW row | Add: 29 the lamp (X-01); 30 one white cell steered past the window; 31 each LDL dot stands for very many; 32 the flow follows a simple rule; 33 the "catching protein" drawn as a thread; 34 the cockpit treated as part of the wall (teacher guide). Optional row: number of LDL particles in blood | S1 C-02, C-07, C-12, C-17 |
| A-19 | F-150 reviewer cell | "5,000x column recomputed in S1 C.4 and in the review of 2026-12-03: agrees" | W-8 |
| A-20 | F-085 lesson use | "What the lumen does beyond the 40% threshold is not in the abstract; the rule of S1 F.2 is authored. It is consistent with F-091: a burden of 0.70 gives 29% narrowing" | S1 I-07 |
| A-21 | F-038 lesson use | "Platelets on the bare patch", not "carpet" or "monolayer" | R1 CL-27 |
| A-22 | NEW row or F-027 (coverage FN-04) | Territory of the LAD, with a source: blocks the region on the heart-muscle diagram and on the Scene 0 heart | to be researched |

## 8. For the human reviewers

Biology teacher
- SH-01: is a view with 1 red cell in 290 (or 580, or 2,000) still a lesson about blood, given one fixed true-density
  step and the label? Where is the floor?
- Can a 13-year-old take in "about 1 of N shown near you, fewer farther away" and the three clocks of Scene 3?
- Label load after the additions X-15 to X-21.
- The slide card at smear size beside the floating cell: does it match what grade 7 saw under the microscope?

Physician (cardiologist; a haematologist for the first point)
- Colour of one red cell, of platelets and of white cells in life (F-009, F-025); stain colours (A-11).
- Core colour and the calm picture of the tear (AB-05); cap thickness along the plaque.
- The cut of S4-07: what a stent does with clot and plaque (M-16); how flow is judged after each step (FM-07);
  the card line "does not always work completely".
- The muscle bar: dog data, its region, the two authored endings (C-21).
- The plaque through life as authored in S1 F.2 (C-16): ages, burdens, the two jumps.
- Territory of the LAD (A-22); time over which scar forms (A-12); whether foam cells "stay" (A-15).
