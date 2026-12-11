# Bio review 2026-12-11: the built wall close-up (D-052, L3W), its entry caption, the teacher-guide paragraph, the section stops

Reviewer: biomedical-content-expert. Branch dev at 1500ef3. Task T-009.
Read: AGENTS.md, docs/agent/STATE.md, `docs/reviews/bio-2026-12-11-d051.md` (item 3, D-5 to D-7), FACTS F-153, F-212 to
F-217, Simplifications 60 and 61, ART_BIBLE V.13 (V.13.1 to V.13.7), `docs/lesson/V02-lines-draft.md` part 4, GLOSSARY
G-030, G-033, G-034, G-124, TEACHER_GUIDE 0.10, SCRIPT sections 43 and the rows NOTE.note.5, .7, .12, .14, .18,
V4-02.cap.2, V4-02.fbr.1, S3-06.cap.2. Code read (not edited): `src/sim/wall-ldl.js` (whole), `src/bio/wall-closeup.js`
(header, constants, layers), `src/bio/model-material.js` (the close-up's droplet band, line 584), `src/scenes/u02-world.js`
(the L3W and L3 note turns, lines 1137-1178), `src/scenes/u02-lesson.js` (W4-01), `src/core/hold-lever.js` (header).
Frames looked at (all 26): `docs/research/evidence/T-009/wallcu/` (wcu-15-close-desk, wcu-25-close-desk,
wcu-15-tilt15-xr, wcu-25-tilt30-desk and the rest), `wallcu-ldl/` (wl-15/18/21/25-close, wl-18-desk, wl-18-mid,
wl-18-mid-artgather, wl-21-mid, wl-25-mid), `wallcu-route/` (wcu-route-15-xr, -17hold-xr, -18-xr, -22-xr, -25-xr,
section-25-after-wcu-xr).
New sources (NCBI E-utilities, acc. 2026-12-11): Guyton and Klemp 1993 (PMID 8238260, abstract), Guyton and Klemp 1989
(PMID 2646938, abstract). Two web searches for the thickness of the human coronary inner elastic sheet found none.

## Verdict: PASS-WITH-FIXES

The close-up teaches the right thing: one unbroken layer of lining cells, a particle carried THROUGH a cell, held in a
solid inner layer, gathering deep above a bright elastic sheet, with the muscle cut across below and no blood cells.
Every enlargement is labelled. No blocker. One major fix is in the teacher guide (an order of events stated too
firmly, no Mongolian text). The rest are minor: one missing strip note at the section stops, how the inner-layer
muscle cells look, two stale doc lines, and two things to check again.

## 1. The built close-up against D-5 and F-212 to F-217

| Check | Ruling | Evidence |
|---|---|---|
| Lining reads as one layer of separate cells | PASS (desktop); device check owed | From above: polygonal, not aligned cells with one oval nucleus each, junctions as soft furrows, no gap (`wcu-15-close-desk.jpg`, `wl-18-close.jpg`). The cut edge is one band with the cut nuclei bulging toward the channel only, the underside flat. At the seat (`wcu-route-15-xr.jpg`) the cobblestone is a narrow band over the cut face; whether it reads as cells at xr's tilt is DC work (ART_BIBLE V.13.3 asks for 30 degrees) |
| Particle passes through an intact cell | PASS | Code: crossing spots in a cell's thin part at least 4 µm from any junction; settle with a 0.15-radius dimple, down through the cell body, out of the underside; no hole, the cell never changes (`wall-ldl.js` lines 10-21, 265-280). Frames: on the top surface (`wl-15-close.jpg`), INSIDE the drawn sheet away from every nucleus (`wcu-15-close-desk.jpg`, x 262), leaving the underside (`wl-18-close.jpg`), under it (`wl-25-close.jpg`) |
| Particle at most 0.6 of the drawn lining | PASS | 0.97 x 0.6 x 4 µm x 3,000 = 7.0 mm (0.31 degree); measured in `wcu-15-close-desk.jpg`: dot 18 px in a 31 px sheet = 0.58 |
| Inner layer solid | PASS, look fix C-3 | Pale matrix with faint wisps and a few spindles; no empty gap or fluid pocket. 100 µm at 15, 138 µm at 25 (F-213: 112 +/- 55 µm at a mean age of 27), thicker at 25. But the spindles are drawn as grey lenses with a light top rim and a dark lower rim: at the seat they read as slits (C-3) |
| Elastic sheet | PASS | Distinct, continuous, bright and glassy, gently wavy, a few small openings with nothing passing (`wl-21-mid.jpg`, `wl-25-mid.jpg`) |
| Muscle cut across | PASS | Packed round-oval profiles, some with a round nucleus, never long spindles (`wl-18-mid.jpg`); a reddish speckled band at the seat |
| Droplets deep, within about 40 µm of the sheet | PASS (code); recapture C-5 | Shader band `smoothstep(-40, -14, ie)`, faded within 1.5-4 µm of the sheet; particles' deep band 5-32 µm above the sheet (`wall-closeup.js` 347-349). In `wl-25-mid.jpg` the droplets lie within about 32 µm of the sheet. The droplets 60-100 µm up in `wl-15-close.jpg`, `wl-18-desk.jpg`, `wl-*-mid.jpg` and `wcu-25-close-desk.jpg` are the stray ones that V.13.5a fixed; those frames predate the fix |
| Droplets only after particles arrive | PASS | `gather` is driven by the particles: it rises exactly as the gold dots merge, 5-7 years after each entry (`wall-ldl.js` 304-314, 431-438; audit V-18 checks it). First entries at 12, so droplets from about 17; at 18 none near the sheet (`wl-18-mid.jpg`), at 21 the first (`wl-21-mid.jpg`), at 25 a band (`wl-25-mid.jpg`) |
| Droplets' size | PASS with doc fix C-4 | Drawn 3-8 µm. Real extracellular lipid droplets are 30-400 nm (Guyton and Klemp 1989, F-216 round b), so these are ENLARGED about 10-250 times, the same order as the particles' 110. They are the merged enlarged particles (NOTE.note.5, .14 cover them), not "true size x M" as V.13.2 says. Pale, not gold: no colour change of a particle, so NOTE.note.18 is not needed |
| No blood cells | PASS | Channel strip plain; NOTE.note.7 in the turns (`wcu-route-22-xr.jpg`); no V.note.20 at L3W (code line 1142; audit row) |
| Size ratio | PASS | Particle 1/12 of a cell's length as drawn (truly 1/2,000) and about 0.6 of the drawn sheet (truly 1/50): both stated through K «110» and V.note.21; no red cell to compare with |
| Strip «3000×», no scale value | PASS | `wcu-route-15-xr.jpg`: «3000×», «Зогссон», «—»; during the hold «Секундэд 9 сар» (0.75 years per second, computed; one crossing 1.2 years = 1.6 s on screen, F-153 (j), F-217 (9)) |
| K «110» | PASS | NOTE.note.5 «Холестерины хэсгийг 110 дахин томруулав.» (`wcu-route-15-xr.jpg`, `-17hold-xr.jpg`); computed 7.0 mm / (20.5 nm x 3,000) = 113 -> 110 |
| V.note.21 present | PASS | «Дотор давхрааны эсийг зузаан зурсан.» (`wcu-route-18-xr.jpg`); needed (thin part drawn 4 µm > 2 µm x M). NOTE.note.14 at 25 (`wcu-route-25-xr.jpg`) |
| «Өсгөлт 3000×» at the fade in | PASS | Card BIG value (`wcu-route-15-xr.jpg`) |
| Art estimate: nucleus rise 2.5 µm | ACCEPT | Inside the 2-4 µm estimate of F-212; 1.6 times the drawn sheet (rule: at most 3). No number on screen |
| Art estimate: elastic sheet 2.5 µm | ACCEPT | Still no measured value (F-214 round b: two more searches); 5 px at the seat, reads as a distinct line; no number on screen |
| Age read-out beside NOTE.note.12 | QUESTION (C-6) | No age value is visible in any close-up or section frame; NOTE.note.12 «Ердийн нас; ...» is in the turns |

A particle passing in front of an inner-layer spindle (`wl-21-close.jpg`, while it sinks) is acceptable: muscle cells of
the inner layer also take up cholesterol in life; no change asked.

## 2. The entry caption V4-02.cap.3 and narration №46: ACCEPTED, row added (PROV)

Answers to part 4:

1. «судасны ханын дотор тал» is RIGHT for what is shown. The view runs from the channel surface through the lining, the
   inner layer and the elastic sheet into a sliver of the middle layer: the inner part of the wall. It uses the
   approved «судасны хана» (G-030) and the same «ханын дотор тал» as S3-06.cap.2, and is not confused with the term
   «дотор давхраа» (G-033). «Ойроос: судасны хана.» would also be true but tells less. Keep as drafted.
2. «нэг эгнээ» is ACCEPTED. The approved G-034 sentence and Bio XI p. 87 already use it for a single layer of cells, and
   in the cut edge the sheet does show as one row. One caution: the middle layer also shows rows of cut muscle cells.
   If the page's term marker points at something, it must point at the lining (the top sheet). Line 2 cannot say "the
   top row" inside 40 characters («Дээд нэг эгнээ эсийг ...» is 45).
3. «Ойроос:» vs «Ойроос харъя:» is a question for the teacher, not for biology: both are true and say the same thing.
   The default stays as drafted (32 / 40). Whichever the teacher picks, the page and narration №46 must use the same
   words.
4. Dropping «хавтгай» (flat) is RIGHT: the sheet is drawn four times too thick (V.note.21), so "flat" would be said next to
   a picture that does not look flat. The fallback «Ойроос: нэг эгнээ дотор давхрааны эс.» (37) is also accepted, if
   xr measures its wrap first.

The page has one new term (it is the first use of «дотор давхрааны эс» on route V). The value «Өсгөлт 3000×» (G-124) is
already known. This is within the three-line limit.

Added: SCRIPT section 44, row V4-02.cap.3 (PROV pending the teacher), with the fallback and the teacher's question in
the gloss.

NARRATION.md row for the lesson-designer to add, exactly:

| № | Файл | Мөр (ID) | Хэлэх текст | Сек | Хэзээ / өнгө |
|---|---|---|---|---|---|
| 46 | W4-01_V4-02-cap-3.m4a | V4-02.cap.3 \* | Ойроос: судасны ханын дотор тал. Нэг эгнээ эсийг дотор давхрааны эс гэнэ. | 5 | ШИНЭ. Ойрын зураг (3000×) гарахад, №15-ын өмнө. Гайхсан, тайван; «дотор давхрааны эс»-ийг бага зэрэг тодотгоно |

The «3000×» in the last column is a cue for the reader and is not spoken (D-050 (2)). The playback order in part 4 is
accepted: №46 at the first page, №15 with V4-02.cap.2, №16 at the 25 stop (not on demo).

## 3. TEACHER_GUIDE 0.10, the close-up background paragraph: mostly true, one sentence too firm, no Mongolian

True as written: the particles drawn far larger (the strip says how much); the lining cells drawn thicker (strip note);
the particles enter along the whole artery and are held mainly where the lining works less well (F-153 (h), F-072); they
cross inside tiny bubbles, some passage between cells is discussed and the share is still being studied (F-215); blood
cells hidden (NOTE.note.7); demo to about 19 (18.75), main and short to 25.

Too firm: "The first fat gathers deep in the inner layer, before white cells arrive". At one site in the deep inner
layer, fat comes first and white cells after (Nakashima 2007/2008; Guyton and Klemp 1993: F-216). But Stary 1989 (F-213)
found fat-filled white cells already in infants and in 65 % of 12-14-year-olds. A teacher with that knowledge would
correctly object. Also missing: the droplets are enlarged too (F-216 round b), and the paragraph has no Mongolian
version, which the Mongolian teacher needs.

Replacement (EN), whole paragraph:

> The wall close-up (W4, D-052; background for your answers, from the bio reviews of 2026-12-11, FACTS F-153 (h),
> F-213, F-215, F-216, F-217): the particles are drawn far larger than they are (the strip says how much), and so are
> the pale fat droplets that form from them deep in the wall; the lining cells are drawn thicker than they are (strip
> note). In reality the particles enter the wall along the whole artery and are held mainly where the lining works less
> well; the close-up shows the place where the deposit will grow. They cross the lining cells inside tiny bubbles; some
> passage between the cells is discussed, and how much each way carries is still being studied. In young people's
> coronary arteries the first fat is often found deep in the inner layer, and white cells come to it later (the next part
> of the hold); in many teenagers a few fat-filled white cells are already there as well. The blood cells are hidden in
> the close-up (strip note). The demo routes keep the close-up shorter (one hold, to about 19 years); the main and the
> short route take it to 25.

Mongolian version to add after it (a draft for the teacher's read, words from GLOSSARY and the guide's «доод мөр»):

> Ханын ойрын зураг (W4): холестерины хэсгүүдийг бодитоос хавьгүй том зурсан (хэд дахин томруулсныг доод мөрөнд
> бичнэ); тэднээс ханын гүнд үүсэх цайвар өөхний дуслыг ч мөн томруулсан; дотор давхрааны эсийг бодитоос зузаан
> зурсан (доод мөрөнд хэлнэ). Бодит байдалд холестерины хэсгүүд судасны бүх уртын дагуу хананд нэвтэрдэг ч дотор
> давхрааны эс муу ажилладаг газарт голчлон үлддэг; ойрын зураг хуримтлал ургах газрыг харуулна. Тэд дотор давхрааны
> эсийг маш жижиг бөмбөлөг дотор нэвтэрдэг; эсийн хоорондуур бага зэрэг нэвтрэх эсэхийг судлаачид хэлэлцдэг, аль зам нь
> хэр их зөөдгийг одоо ч судалж байна. Залуу хүний титэм судсанд анхны өөх ихэвчлэн дотор давхрааны гүнд олддог,
> цагаан эс түүн дээр дараа нь ирдэг (товч барих дараагийн хэсэг); олон өсвөр насныханд өөхөөр дүүрсэн цөөн цагаан эс аль
> хэдийн байдаг. Ойрын зурагт цусны эсийг нуусан (доод мөрөнд хэлнэ). Демо хувилбарт ойрын зураг богино (нэг удаа
> барина, 19 нас орчим хүртэл); үндсэн ба богино хувилбарт 25 нас хүртэл.

## 4. The section particles at the 25 / 35 stops after the close-up: PASS, one note missing

`section-25-after-wcu-xr.jpg`: the section at M 145 («145×», «1 м=7 мм»: 6.9 mm, 1.4 % low, allowed by F-185 (s) 2;
«3600× удаан» = 25 x 145, two figures; «—» for the section's enlarged cells). The red cells are drawn, the particles are
in view, and the strip shows V.note.20 «Үнэндээ тэд улаан эсээс 350 дахин жижиг.». Code (`u02-world.js` 1161-1167):
V.note.20 is pushed DIRECTLY after NOTE.note.5, and only while cells are drawn. This is right (D-1 of the d051 review is
closed). One gap: at the stops NOTE.note.14 is dropped, because only `ldlNotes[0]` is pushed, while SCRIPT 43.1 gives
the order NOTE.note.5 -> V.note.20 -> NOTE.note.14 (C-2).

Consistency remark (C-7): the close-up just showed the particles deep above the elastic sheet with droplets at 25, but
the section at 25 shows them as a row just under the lining (its own sinking runs 24-32). Both are "in the inner layer"
(F-216 allows the section's band), so nothing false is shown, but the two views of the same age do not match.

## Defects

| # | Severity | What is wrong | Evidence | Fix (exact) | Owner |
|---|---|---|---|---|---|
| C-1 | major | TEACHER_GUIDE 0.10 close-up paragraph: "first fat ... before white cells arrive" stated as a rule (Stary 1989 found fat-filled white cells in most 12-14-year-olds); the droplets' enlargement unsaid; no Mongolian version | F-213, F-216 (round b), Guyton and Klemp 1989 | Replace with the EN paragraph of part 3 and add the Mongolian paragraph after it | lesson-designer |
| C-2 | minor | NOTE.note.14 missing from the section's turns at the 25 / 35 stops | `src/scenes/u02-world.js` 1161-1167; SCRIPT 43.1 | After the V.note.20 line push the second LDL note: `n.push(ldlNotes[0]); if (cutFlow.labels.cellsDrawn) n.push(STRINGS['V.note.20']); n.push(ldlNotes[1]);` (order NOTE.note.5 -> V.note.20 -> NOTE.note.14) | lesson-designer (u02-world.js turns) |
| C-3 | minor (look) | Inner-layer spindle muscle cells are drawn as grey lenses with a light top rim and a dark lower rim and read as slits or grooves at the seat. An empty slit reads as a gap in the tissue (D-6) or as a cholesterol cleft of a later plaque | `wl-21-close.jpg`, `wl-25-mid.jpg`, `wcu-route-15-xr.jpg`; F-214 round b | Draw each spindle as a cell lying in the matrix: fill a little denser or warmer than the matrix (toward Media Rose, low contrast), no rim light and no dark under-rim, a darker cigar nucleus; the outline at most a soft edge | cell-lookdev-artist |
| C-4 | minor (doc) | ART_BIBLE V.13.2 calls the droplets "true size x M" (real extracellular droplets 30-400 nm: they are enlarged with the particles); `src/bio/wall-closeup.js` lines 15-16 still say "the 1 um sheet ... at true height" | Guyton and Klemp 1989 (F-216 round b); wall-closeup.js header vs line 29 and `liningUm: 4` | V.13.2, inner-layer row: "held fat as pale yellow droplets drawn 3-8 um (ENLARGED with the particles: real extracellular droplets are 30-400 nm, F-216; covered by NOTE.note.5 and NOTE.note.14) DEEP in the layer ..."; table caption "true size x M unless named" add "(not the droplets)". wall-closeup.js line 15-16: "code 41 the lining's cut edge on the front face: the sheet DRAWN 4 um (true about 1 um, V.note.21) and every nucleus the cut crosses" | cell-lookdev-artist |
| C-5 | minor (verify) | The close evidence frames were captured before the stray-droplet fix (V.13.5a): tan droplets 60-100 µm above the sheet at 15 and 18 | `wl-15-close.jpg` (165, 540), `wl-18-desk.jpg`, `wl-18-mid.jpg`, `wcu-25-close-desk.jpg` | Fresh captures at HEAD: `look=close` and the mid view at ages 15, 18, 25 (sim-driven gather): no droplet before about 17, none more than 40 µm above the sheet | qa-verifier |
| C-6 | minor (question) | No age value is visible in any close-up or section frame, while NOTE.note.12 («Ердийн нас; хүн бүрд хурдан, удаан өөр.») stands in the turns "beside the age read-out" (F-153 (e), bio 2026-12-09 R1-d). The hold lever shows an hourglass only | `wcu-route-17hold-xr.jpg`, `section-25-after-wcu-xr.jpg`; `src/core/hold-lever.js` | Confirm where the student reads the age on route V. If it is nowhere, show it, for example as the card's BIG value at each stop, digits only («25», as the T-006 age read-out) | lesson-designer, xr-interaction-engineer |
| C-7 | minor (recommended) | Depth mismatch at 25 between the close-up (particles deep, droplets above the sheet) and the section after the fade (a row of dots just under the lining) | `wcu-route-25-xr.jpg` vs `section-25-after-wcu-xr.jpg`; `src/sim/ldl-entry.js` sinkFrom 24 | On the section, let the resting dots over the core's place be in the deep half of the inner layer by 25 (for example sinkFrom about 20 with the same sink time), so that the two views of one age agree. Never below the elastic sheet | hemodynamics-sim-engineer |

## Strings and rows changed by this reviewer

- SCRIPT section 44 (new): V4-02.cap.3 (PROV), the №46 text, counts 613 live + 22 retired.
- FACTS: dated clauses on F-212 (built lining, nucleus rise), F-214 (elastic sheet still unmeasured, 2.5 µm accepted;
  spindles must read as cells), F-216 (Guyton and Klemp 1993 deep intima, Guyton and Klemp 1989 droplet size, caution on
  the order), F-217 round 2 (built values); row-count note. No row added, no confidence changed.
- GLOSSARY: no change (V4-02.cap.3 uses G-030, G-034, G-124).

## FACTS rows affected

F-071, F-072, F-153 (f), (j), F-185 (s), F-212, F-213, F-214, F-215, F-216, F-217; Simplifications 60, 61.

## Device checks to queue (main session)

- At the seat, the close-up's lining reads as one layer of separate cells (cobblestone from above plus the cut band) at
  xr's tilt; a particle is seen going INTO a cell, through it and out underneath, and the cell is unbroken.
- The elastic sheet reads as a bright continuous wavy line (5 px); the inner-layer spindles read as cells, not slits.
- V4-02.cap.3 legible on the card with the BIG value (three lines); №46 ends inside the reading allowance.

## Sources

- Guyton JR, Klemp KF. Am J Pathol 1993;143(5):1444-1457. https://pubmed.ncbi.nlm.nih.gov/8238260/ (abstract via
  E-utilities, acc. 2026-12-11)
- Guyton JR, Klemp KF. Am J Pathol 1989;134(3):705-717. https://pubmed.ncbi.nlm.nih.gov/2646938/ (abstract via
  E-utilities, acc. 2026-12-11)
- Earlier rows as cited in FACTS F-212 to F-217 (Krüger-Genge 2019, OpenStax 20.1 and 10.8, Boren 2020, Zhang 2018,
  Nielsen 1996, Nakashima 2002/2007/2008, Fitzgerald 1992, Stary 1989).
