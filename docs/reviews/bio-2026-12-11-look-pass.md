# Bio review 2026-12-11: the section look pass (core paste, warm scatter) and the W7 / narration / bold-term fixes

Reviewer: biomedical-content-expert. Branch dev. Task T-009.
Scope: ART_BIBLE V.12.4 (the look pass after the owner's reference film, 480a2e1: core relief and wet lobe, warm
scatter, studio key, trough shading) as it bears on what a student learns; the W7 tool-hold pages of
src/scenes/u02-lesson.js; the placement of narration №45 (docs/lesson/NARRATION.md); the bold first-use marks of SCRIPT
42.2.
Record note: this file writes down the rulings this reviewer gave earlier on 2026-12-11 (the report file had not been
saved then). The thresholds C-1 to C-5 are the ones the art measured against in ART_BIBLE V.12.4 "Bio add-on"
(053826e); the lesson fixes D-1 to D-3 were applied in 14a6522. This re-check read the results in the files at HEAD
(no git tool in this run): src/scenes/u02-lesson.js lines 604-630, NARRATION.md lines 13-15, 72, 159-162, ART_BIBLE
V.12.4; frames `docs/research/evidence/T-009/closer-art/after-narrowed-fov34.jpg` and `after-tear-close.jpg` looked at.

## Verdict: PASS-WITH-FIXES (as first given); after the fixes: PASS

The look pass makes the section read as tissue without changing what it teaches: the core stays a yellow paste deep
under a pale cap, the lining stays off-white, nothing glows. Every fix below is now applied; the one open point (the
C-1 rim pixels) is ruled acceptable with a tolerance.

## Item 1a - core paste (relief and wet lobe): ACCEPT with C-1 to C-3

| Id | Condition | Basis |
|---|---|---|
| C-1 | The core reads clearly YELLOW, never brown (brown reads as old blood or rot): mean hue 38-50 degrees; the darkest 10 % of core pixels hue at least 32 and HSV value at least 0.40 as a set; no core pixel under hue 25 | ART_BIBLE Core Paste row (never brown, no old blood, AB-05); F-080, F-094; bleeding into the plaque not shown (F-083) |
| C-2 | The wet lobe may lie on the core's cut face (a cut paste glistens); never on the hump (the lining over the deposit) or on the clot, which stays matte | V.12.4 "wrong if"; section review 2026-12-10 (clot matte) |
| C-3 | The core's relief stays inside its own outline; it never shades the cap band above it and never reaches the lumen line (the core lies deep, on the elastic sheet, under a pale cap) | F-080 round 2026-12-10 (core in the deep intima), F-079 |

The film's yellow mass lying open in the channel without a cap was correctly NOT taken (V.12.4 (c)); the bubbly foam
cells stay at the shoulders and the core is not a field of beads (section review D-3).

## Item 1b - warm scatter: ACCEPT with C-4 and C-5

| Id | Condition | Basis |
|---|---|---|
| C-4 | The far half's lining off the hump stays off-white, not pink: mean sRGB G/R at least 0.85, B/R at least 0.78 | F-037 (milky-white wall seen by angioscopy) |
| C-5 | The cap band at the crest stays pale and fibrous: G/R at least 0.90, B/R at least 0.85 | F-079 (pale, fibrous, white), F-094 |

Also binding (art's own rule, agreed): nothing glows (scatter bounded by albedo squared); no part of the section is
brighter than the lit lining except the cut's own wet highlights. The drawn depth of field was rightly NOT taken (in a
headset it is a comfort and legibility risk, not a fact).

## Item 2 - W7: no value line at the stent hold

The value caption «Өсгөлт {MMAG}×» belongs to the first caption after a change of magnification; the stent hold changes
nothing, so repeating it there reads as new information, and a bold term that has already had its first use breaks the
"bold = new word" signal (one new term per screen). Ruling: the stent hold shows V6-01.cap.2 alone, plain. The balloon
line (V6-01.cap.1 line 2) only at the balloon hold; the stent hold's hint is V5-04.h1.1 (lesson-v31 D-2, unchanged).

## Item 3 - №45 (V.note.19 «Хүн бүрийн судас ингэж нарийсдаггүй.») placement

At the 65 stop only, right after that stop's own line has ended (№19 on main and short; №18 on demo and demo5), keyed
to the stop event, never to a timer; W5's cue, the tear and №20 wait for it. Reason: the reassurance must follow the
"narrowed" statement at once (Sensitivity note; F-159, F-097 population statements, no personal forecast) and must never
overlap the tear.

## Item 4 - bold first-use terms

The build bolds a page's new term only when the SCRIPT gloss carries `NEW TERM «...»` (tools/strings-from-script.mjs).
Three route V rows of section 42.2 are first uses under `s3=diagram` / `s3=skip` and had no mark, so their bracket forms
would show plain: V5-91.pan.2 «Ялтас (тромбоцит)», V5-91.pan.4 «Цусны бүлэн (тромб)», V5-90.pan.1 «цусны бүлэн (тромб)».
One term per page in each case.

## Defects

| # | Severity | What | Fix | Owner | Status |
|---|---|---|---|---|---|
| D-1 | major | Stent hold repeated the value line and the bold term | Stent hold: `panel(lines('V6-01.cap.2'))` - V6-01.cap.2 alone, no value, no bold | lesson-designer | FIXED (14a6522; read at src/scenes/u02-lesson.js 606-608, 630) |
| D-2 | major | With the wire pre-placed (short, demo, pace keeper) the loop started at the balloon and the entry page - the value line and the first, bold use of «уян гуурс» - never showed | Show the entry page first, lever already live, until narration №26 ends (voice off: the reading time of V6-01.cap.2) or the first lever press | lesson-designer | FIXED (14a6522; read at 616-626) |
| D-3 | minor | №45 had no fixed place | As item 3 | lesson-designer, sound-designer | FIXED (NARRATION.md 13-15, 72, 159-162) |
| D-4 | minor | Missing `NEW TERM` marks (item 4) | Gloss prefixes `NEW TERM «Ялтас (тромбоцит)»`, `NEW TERM «Цусны бүлэн (тромб)»`, `NEW TERM «цусны бүлэн (тромб)»` | biomedical-content-expert | APPLIED 2026-12-11 (SCRIPT 42.2). The main session regenerates the u02 pack (`node tools/strings-from-script.mjs`) |
| D-5 | minor | C-1 to C-5 were conditions, not yet measured | Measure on PNG frames at xr's D-049 place, record in ART_BIBLE | cell-lookdev-artist | DONE (053826e): C-1 to C-5 all pass; C-5 G/R with 0.003 margin; C-1 caveat below |

## Ruling on the C-1 caveat (rim pixels)

Measured: 0.43 % (narrowed 65) and 0.11 % (tear close) of the core pixels lie at HSV value 0.36-0.40, all on the soft
paste rim (albedo x 0.78 at the lens edge); their hue is 33.9 or more; the darkest-10 % mean is 0.427 / 0.435 and its
lowest hue 38.2 / 37.4. ACCEPTED, no change. C-1's value floor is a rule for the SET (the darkest tenth), written to keep
the paste from reading brown or as old blood; a one- to two-pixel darker rim of yellow hue reads as the paste's edge,
not as brown material (both frames looked at: the core is yellow throughout). Tolerance from now on: at most 1 % of
core pixels under value 0.40, none under 0.33, all within 2 px of the core's outline, hue at least 32. Beyond that, lift
the rim factor (0.78 -> 0.85). C-5's 0.003 margin is a pass; a later change that pinks the cap must re-measure it.

## FACTS rows affected

F-037, F-079, F-080 (dated clause 2026-12-11 added: C-1 to C-3 and the rim tolerance), F-083, F-094, F-097, F-159.
SCRIPT: 42.2 glosses (D-4). No student string changed.

## Device check (main session to queue with DC-075)

In the headset the core reads yellow (not brown) and the lining off-white (not pink); the relief does not crawl when the
head moves (V.12.4 "wrong if").
