# Biomedical preflight: Scenes 2-5 before building (T-006, D-013)

Reviewer: biomedical-content-expert (AI agent; no human has read this). Date: 2026-12-04.
Read: `docs/lesson/SCENES.md` Scenes 2, 3, C2-01, 4, 5 (lines 527-754); `docs/content/SCRIPT.md` sections 9-15 and 16-21;
`docs/content/FACTS.md` groups B-H, the simplifications, the sensitivity note and the coverage table; ART_BIBLE X-11;
`docs/agent/tasks/T-006-phase3-scenes-2-5.md`; `tools/strings-from-script.mjs` (how SCRIPT reaches the build). One new
source read: Stone et al. 2011 (PROSPECT) abstract, for F-181. No source edited.

Purpose: one list of every Scene 2-5 string, number and picture rule the builders must respect, with its FACTS row, and
of what was missing or provisional. Rows of SCRIPT are cited by id; the Mongolian text is in SCRIPT and is copied by
`node tools/strings-from-script.mjs` only (never typed in a scene script).

## Verdict: PASS-WITH-FIXES - building may start

No science blocker remains for Wave 3A. Three content blockers found today are FIXED in docs/content (P-1 to P-3); two
items need a builder decision before the steps that use them (P-4, P-5); the rest are rules to build to and the human
reads owed before release (P-8).

## 1. Changed in docs/content in this pass (not committed)

SCRIPT (section 27 lists them): S2-03.cap.4 (rewrap 37 / 26), S2-09.fbr.1 ("usually", F-052), S3-05.cap.3 (line 2 27),
S3-06.cap.3 (41 / 25), S4-03.cap.1 (27), S4-03.h1.1 (28), S4-04.cap.0 (BODY 26), S4-04.cap.3 ("usually", 36 / 23),
NOTE.call.2 «Цус авдаг», NOTE.call.7 «Хүчилтөрөгчгүй, / сэргэж болно» (new), S4-01.pan.1 BIG line «Өсгөлт {PMAG}×
орчим», STRIP.fld.scale.5 restricted, LOG.simp.6 «Өөр өөр өсгөлт ашигласан.», section 12 header, section 18 button
table, section 20 T-23, section 21; and the Scene 0-1 lines of the T-005 follow-up (S0-04.fbr.1, S1-01.cap.3,
S1-07.cap.3, S1-07.h1.1, S1-05.fbr.1 term mark). FACTS: F-008 narration, F-155 lesson use, F-177 item (4), F-178
drawing rule, F-181 added (rows now 181), FN-42 coverage, row count. GLOSSARY: no change.
`src/lesson/strings.js` must be regenerated after this (its `--check` fails until then).

## 2. Blockers and open items (numbered)

| # | Severity | What | Evidence | Status / exact fix | FACTS |
|---|---|---|---|---|---|
| P-1 | blocker (S4-01, S4-03) | S4-01.pan.1's BIG line and the Scene 4 header put «Бодит хэмжээ» ("life size", STRIP.fld.scale.5) on the screen picture of the coronary arteries. A 12 cm heart at the 1.75 m shell is about 3.9 degrees across; the block target of S4-01 and the two fork targets of S4-03 need 3 x 3 degrees each, 1 degree apart (RU-11), so the picture will be drawn several times life size and the label would be false - the B-2 error of Scene 0 again | F-177 (12 cm), F-155 ("at or below life size"); SCENES Scene 4 Place (1.75 m) | FIXED in SCRIPT: BIG line «Өсгөлт {PMAG}× орчим»; the screen picture is a picture at its own magnification with its FOOT (FOOT.fld.mag, FOOT.fld.scale in «мм»), PMAG computed as drawn size / real size at the picture centre. «Бодит хэмжээ» only if the heart is really drawn 12 cm long | F-155, F-177 |
| P-2 | blocker (S3-06, S4-06 diagrams) | ART_BIBLE X-11 legend has four entries ("gets blood", "gets no oxygen - can still recover", "dead muscle", "scar (later)"); SCRIPT had no string for the second, and the first read «Амьд» ("alive"), which is equally true of the at-risk muscle. At S3-06 mark 1 the muscle beyond the clot would carry no word for its state, and the "saved" part of S4-06 would have no visible starting point | ART_BIBLE line 415; SCRIPT NOTE.call.2-5 | FIXED: NOTE.call.2 «Цус авдаг»; NOTE.call.7 «Хүчилтөрөгчгүй, / сэргэж болно» (15 / 12) added. Legend per diagram: S3-06 marks 1-3 = .2, .7, .3 (dead from mark 2); S4-06 page 1 = .2, .4 «Аварсан», .3; page 2 adds S4-06.call.1 «Сорви (хожим)» | F-114, F-115, F-116, F-128 |
| P-3 | blocker (every `next` / `tap` caption of Scenes 2-4) | UI_RULES J.10 ruling 9: lines 2-3 beside the built button hold about 29 characters, not 33. Over: S2-03.cap.4 (33), S3-05.cap.3 (32), S3-06.cap.3 (32), S4-03.cap.1 (31), S4-03.h1.1 (31), S4-04.cap.0 (33), S4-04.cap.3 (32) | SCRIPT section 18 table | FIXED (section 27). Lines at 29 still to be measured: S3-05.cap.4, S4-04.h1.1 | F-104, F-114, F-123, F-125 |
| P-4 | blocker (layout; S4-03, S4-04, S4-05 and S1-07) | "Tap instead of hold" puts «Барихгүй дарах» (MENU.menu.16, 14 letters, about 23.5 degrees at TITLE) in the caption's button place (`scene1.js` `offerTap`). Beside it lines 2-3 hold about 18 characters: every `tap` caption overflows exactly when the student needs help | J.10 ruling 9 arithmetic: (916.1 - 514 - 21.8) x 0.9 / 19.2 = 17.8 | OPEN, not a content fix: give the tap button its own place (the control slot beside the hold plate). Owner lesson-designer with xr-interaction-engineer | - |
| P-5 | major (S3-03) | SCENES draws a catching thread (tether) in the WORLD at each capture, but its label NOTE.note.20 «Барьдаг уургийг шугамаар томруулж зурсан.» is placed only while the scan-plate copy shows it; during the capture the note row holds NOTE.note.13. An enlarged protein in view without its label breaks Simplification 33 | SCENES S3-03 Sees / Label strip; FACTS Simplification 33 | OPEN - choose one: (a) the world tether is drawn and NOTE.note.20 takes turns with NOTE.note.13 while tethers are visible; (b) the world shows capture by the change of outline only and the tether appears on the scan plate with NOTE.note.20. This reviewer prefers (b) (fewer notes in turn; SCENES says a capture is "read from the tether drawn when it catches, the change of outline and the scan" - outline and scan suffice) | F-101, F-154 |
| P-6 | major (S2-03, S2-04, S2-05, S3-03 to S3-05) | One note at a time (UI-52) while several exaggerations are in view. Rule: every exaggeration's note is shown while its object is in view - notes take turns (each at least once per view, the computed-value note first at a change) - or the object is not drawn. The lists per state are in part 3 | UI-52; FACTS "Deliberate simplifications" | OPEN for the build to implement; the bio review of every page will check it | Simpl. 11-16, 20-21, 31, 33, 35 |
| P-7 | major (S2-03, S3-04) | `{K}` (NOTE.note.5) and `{KF}` (NOTE.note.6) must be the factors the art really draws, read from the art constants, never typed. With ART_BIBLE D.7 (LDL dot 2 cm at 20 000×; true 0.4 mm) K = 50; with D.11 (thread 2 cm; true 2-4 mm) KF = 5-10 - the build computes it from the thread's drawn width and 0.15 µm (F-109 middle) and rounds to two figures | F-071, F-109, F-144 | OPEN (build constant). If several dot sizes exist (gatherings of 4 cm are many particles), NOTE.note.14 «Цэг бүр маш олон хэсгийг төлөөлнө.» covers them and K is the single-dot factor | F-071, F-109 |
| P-8 | release blocker (unchanged) | Human reads: every Scene 2-5 string is AI-written; PROVISIONAL words G-019 «идэвхжсэн ялтас», G-071 «бүрхүүл» (12 rows), G-073, G-081 «сорви», G-128 «мкм», G-129 / G-130, G-156 (warning signs), G-166 «тэмдэгт шугам», G-169 «задлан шинжилгээ»; physician list SCRIPT section 21 (now incl. S4-04.cap.3 and the S4-07 map); S3-08 stays OFF until the physician agrees; F-138 "103" re-checked in the week before release; "do not drive there yourself" stays out (F-137) | SCRIPT sections 19-21; FACTS F-138 | OPEN - build with the rows as they are; nothing ships as "verified" | F-137, F-138 |
| P-9 | minor (bold of first uses on other routes) | Route-variant rows that give a term its first use carry no `NEW TERM «...»` mark, so the build sets no bold there: S2-90.pan.1 (the term breaks across lines 1-2), S2-90.pan.2, S2-04.cap.0, S3-90.pan.1, S3-90.pan.2, S4-04.cap.0 (sentence-initial capitals: «Цусны бүлэн», «Чиглүүлэгч утас») | `tools/strings-from-script.mjs` line 175 | OPEN for the lesson-designer: tell this owner whether the bold matcher is case-blind and can cross a line break; then the marks are added | - |
| P-10 | minor | S4-05 "released early: the mesh tube stays as far open as it is" (SCENES asks for a ruling) | - | RULED: accepted without any sentence - a balloon-expanded stent keeps the diameter it was opened to (plastic deformation; general engineering knowledge, not a FACTS row, so nothing is said); the step completes only when the tube is fully against the wall | F-123 |

## 3. Rules per scene (strings, numbers, pictures)

Common to Scenes 2-4. Strings only from SCRIPT through strings.js; digits only from templates or the rows named;
no minute target, dose, pressure unit or mortality figure (SCRIPT R-5); the emergency number only as
`{EMERGENCY_NUMBER}` (R-6, F-138). No gore, no blood spray, no flat line, no alarm; the patient survives; the heartbeat
keeps one steady rate (F-164, Simplification 26); from S3-05 to the end of S4-06 every calm panel carries CALM.pan.3,
except the diagram route S3-91 whose monitor stays live (SCENES). Colours: core yellow, cap white, never brown (F-094);
arterial blood bright red, never dark or blue (F-010); the wall milky-white (F-037). Every picture at another
magnification carries its FOOT (UI-31) and NOTE.note.28 only if PMAG differs from the strip by more than a quarter.

### Scene 2 - the deposit over decades

| Rule | FACTS | SCRIPT |
|---|---|---|
| The deposit grows INSIDE the wall, under an unbroken lining; particles are carried THROUGH the lining cells (never at a gap, a seam or a hole); "no wound is needed" | F-070, F-071 | S2-03.fig.1, .fig.2 |
| Particle size on screen only as "350 times smaller than a red cell"; drawn enlarged by K with NOTE.note.5; each dot stands for many (NOTE.note.14); a colour change in the wall only with NOTE.note.18 | F-071, F-072, Simpl. 11, 12, 31 | S2-03.pan.1 |
| Age clock: one label «Секундэд {MO} сар» = 20 months a second (6.0 s per 10 years, 4.2 s for the last 7); runs computed, never typed; ages shown as digits only (15, 25, 35, 45, 52, design values) with NOTE.note.12 beside the read-out; blood flow hidden during a run (NOTE.note.7); heartbeat rests, monitor paused | F-153, F-159, Simpl. 13 | STRIP.fld.time.4, S2-03.cap.1 |
| Stage sequence at the clock: fatty streak in the teens (flat, yellow, under the lining - not raised into the lumen), then a soft yellow core, then a white cap over it (mark 4), "thin" only by measurement at mark 5; the cap is never shown or said to thin | F-077, F-078, F-079, F-086, F-159 | S2-05.cap.2-.cap.4, S2-06.cap.2 |
| Growth may be uneven in RATE, but Scene 2 shows no visible crack, clot or bleeding (a healed crack would pre-empt Scene 3 with no words for it). Calcium specks and cholesterol crystals are optional at the last mark, never named, never cutting the cap | F-081, F-082, F-088 | - |
| Outward growth: on the map the wall bulges outward and the channel bar barely moves through mark 4; at mark 5 the channel narrows MODERATELY (about half the diameter or less), never close to blocked before the clot | F-085, F-091, F-092 | S2-05.pan.1, S2-06.cap.1 |
| The map: whole artery cut across, three layers visibly distinct in the order outer, middle, inner (old-artery shares 0.40 / 0.36 / 0.27; thinner inner layer at 15), the ring of age 15, the deposit just beyond a branch on the wall opposite the dividing edge; its own magnification on its frame (FOOT). No per-layer callouts (three would exceed the two-callout limit): S2-01.fbr.1 names them | F-032, F-033, F-034, F-052, F-156 | S2-01.fbr.1 |
| The wall window: lining tiles 0.6-1.0 m x 0.2-0.6 m, cobblestone at the branch; callout NOTE.call.1 «Зүсэж, / өнгө нэмсэн»; yellow dots drawn as gatherings at least about 4 cm | F-035, X-09 | S2-01.fbr.2 |
| White cell over the deposit: rolls ONLY over the streak (never on healthy wall), at 0.1-1 m/s of scene in real time; while it rolls the caption S2-04.cap.3 and the note NOTE.note.15, time value «Бодит хурд»; it enters between two lining cells (common route; picture only, nothing said) | F-060, F-062, F-063(label), Simpl. 15 | S2-04.cap.3, NOTE.note.15, STRIP.fld.time.2 |
| From the stop: time value «Товчилсон» with NOTE.note.17; in the lifted block (NOTE.call.6 callout, NOTE.note.27 in turn) the cell is drawn a little larger and more irregular than when it rolled (the monocyte becomes a macrophage in the wall, F-073) before it swallows; the droplets are clumps of changed particles - NOTE.note.14 must take its turn while they are in view; after the swallows the cell is pale-yellow foamy (droplets inside), 2-4 red-cell widths, no number | F-073, F-074, F-075, F-084, F-153, Simpl. 16, 17, 35 | S2-04.pan.1, .cap.1, .cap.2, .fbr.1, .fbr.2, .pan.2 |
| "More fat arrives than it can carry away; it stays and calls other cells" - never "cannot move", "trapped", "too full" | F-074 | S2-04.pan.2 |
| Thin-cap inset (S2-06 page 2): the cap drawn 55-65 µm next to a ROW OF 8 RED CELLS SIDE BY SIDE (8 x 7.8 = 62 µm), so that "8 red cells thick" is read as widths, not cell thicknesses (T-23 asks the teacher for a clearer word) | F-086, F-002 | S2-06.cap.2 |
| Life cards: «Тамхи татах», «Давс», «Дасгал», «Удамшил» (drawn lock); the second path redraws smaller with a thicker cap, no cap number, with S2-07.fig.1 (direction real, size an illustration); no blame wording | F-097(label), F-130-F-134, Simpl. 14 | S2-07.* |
| Branch (S2-09, EXTRA): the deposit starts on the OUTER wall of a branch, opposite the dividing edge (which is spared); the flow there is slow and turns back on itself - never "swirl", "whirlpool"; tracer only inside the figure page; S2-09.fig.1 label | F-051, F-052 | S2-09.* |
| Thinning: if cells are drawn while the dial rests, «1/{N}» (about 520 at P100) and NOTE.note.24 at the first step where N changes | F-148 | STRIP.fld.thin.1, NOTE.note.24 |

Notes in turn per state (P-6): dial run - NOTE.note.7, .12, .5, .14 (.18 only with a colour change); rolling - .15
(caption S2-04.cap.3); block - .17, .27 (or the callout .6), .14 while droplets show; S2-05 / S2-06 block - .27 (or
callout .6), .12.

### Scene 3 - from crack to clot

| Rule | FACTS | SCRIPT |
|---|---|---|
| S3-01 announces the tear at least 2 s before, on every route that shows it; "model animation; nobody is in pain in front of you" | F-099, RC-15 | S3-01.ttl.1, .pan.1 |
| The cap tears at its EDGE (shoulder), side-on, at least 3 m away; the core shows as pale yellow paste; no spray, no gore; tear time value «Загвар» with NOTE.note.19 | F-099, F-154, Simpl. 19, 20 | S3-03.cap.2, STRIP.fld.time.8 |
| Capture clock: «{F}× удаан» with NOTE.note.13 (waiting cut out; NOTE.note.23 at the change); catching under 2 ms; captures are scheduled | F-101, F-154 | S3-03.cap.3 |
| Platelets: smooth lens (7.2 x 2 cm at 20 000×) before; activated: sphere with thin spikes, then spreading flat on the wound; the scan plate shows it beside the smooth platelet of Scene 1; "within seconds" if timing is said; the catching protein per P-5 | F-017, F-018, F-019 (no numbers), F-101 | S3-03.fbr.1, .fbr.2, NOTE.note.20 |
| Replay clock: ONE computed factor (47 with stretches 1.3 / 2.6 / 5.9 / 12.0 s), switched BEFORE the platelets change shape; value «{R}× хурдан» with NOTE.note.26 at the switch, then NOTE.note.7; closure curve and flow fall as signed in F-154 items 1-6; NOTE.note.21 (between measurements we drew the clot) | F-103, F-154, Simpl. 20 | STRIP.fld.time.5 |
| First clot pale grey-white (platelets); then fine fibrin threads, three-way junctions, a 3-D net, pores smaller than a red cell; drawn thicker by KF with NOTE.note.6; the threads are TAUGHT on the scan plate copy (with FOOT) | F-106, F-107, F-109, F-110, Simpl. 21 | S3-04.cap.1, .fbr.1 |
| Red stage: red cells caught first in the sheltered pocket behind the mass, then the bulk as the flow collapses; the finished clot is mostly fibrin mesh with platelets and red cells (a few crystals allowed), NOT a ball of red cells; cells in the clot drawn close-packed (not thinned); rouleaux only in stagnant blood behind the clot | F-007, F-107, F-108 | S3-05.cap.2 |
| The channel closing is shown on the small map (FOOT); the monitor's flow bar falls to zero during the last 4 s while the needle beats on; 4 s of heartbeat-only quiet | F-113, F-164 | S3-05.cap.2-.cap.4 |
| Heart attack named only in S3-06 (S3-90 on the skip route), always as the classic kind with "can also happen without such a clot" once per route | F-113, F-167, Simpl. 28 | S3-06.pan.1, S3-90.pan.2 |
| Muscle clock: clock faces without digits, turned by hand; a PIECE of heart wall (never a whole heart), death from the inner side outward, hatched with the legend NOTE.call.2 / .7 / .3 (P-2); time value «Хурдасгасан»; NOTE.note.11 always in view; the minute figure only in S3-06.cap.1 with "in animal experiments" and never without .cap.3; no running counter | F-114, F-115, F-154, Simpl. 23 | S3-06.cap.1-.cap.3, .pan.4, STRIP.fld.time.6 |
| P3b cards carry no minutes; P3b feedback keeps "in animal experiments" and ends with the call | F-114 | S3-06.card.1-3, .fbr.1 |
| Call question: "pain or pressure" (never "crushing"); call answer from the one string; "wait" gives the kind line and the direction "early help saves more muscle", no minutes; same warm sound for the call at first or second offer | F-116, F-135, F-137, F-138 | S3-06.pan.3, .ans.1, .ans.2, .fbw.1, .fbr.2 |
| Erosion line only on the optional "more" page, with "autopsy" and "about 1 in 3" | F-098, Simpl. 18 | S3-07.pan.2 |
| S3-08 OFF by default; if on, «Хожим (хугацаа тодорхойгүй)», no duration | F-111, Simpl. 22 | S3-08.* |

Notes in turn per state (P-6): tear - .19; capture - .13 (.23 at the change; .20 per P-5); replay - .26 at the switch,
.7, .6 while threads are drawn thick, .21; S3-05 - .25 (monitor) unless .7 is in force; clock - .11.

### Calm pause 2 and Scene 4 - tube, balloon, mesh tube

| Rule | FACTS | SCRIPT |
|---|---|---|
| The scale change happens behind the opaque glass and is announced (C2-01.pan.2); routes without C2-01 / S4-01 get S4-04.cap.0 | F-155 | C2-01.pan.2, S4-04.cap.0 |
| Strip for the model: «100×», «1 м=1 см», «Товчилсон» (never "real time"), «—»; standing note NOTE.note.8 in turn with NOTE.note.25 | F-155, Simpl. 24 | STRIP.fld.mag, .scale.3, .time.7, .thin.3 |
| Model sizes at 100×: lumen 30 cm, wall 7.5 cm, guide wire 3.6 cm (0.36 mm), guide tube 20 cm (2 mm model value, no label), stent 30 cm x 1.8 m (3.0 x 18 mm); red cells, if drawn, 0.8 mm dots (NOTE.note.8 says they are too small to see as cells) | F-123, F-125, F-126, F-155, F-156 | - |
| Screen picture of the coronary arteries: per P-1 (its own magnification, FOOT); the LAD ends abruptly in its first part, the other arteries fill; both coronary openings at the aortic root; drawn like a contrast picture but never called X-ray (if colours are added, NOTE.note.9) | F-027, F-155, F-160 | S4-01.* |
| Entry "usually" at the wrist, "where you count your pulse"; route wrist - forearm - upper arm - shoulder - aortic arch - aortic root - left opening - front branch; wrong turns are the right coronary artery and the circumflex branch; a route line on a body outline, no puncture | F-122, F-160, F-027 | S4-02.*, S4-03.* |
| Wire first, then a balloon, then the mesh tube on its own balloon ("usually"; about a third of patients get the stent directly); the first balloon's gauge has a band WITHOUT a number; while inflated the artery is completely closed; real inflation "usually 15-30 seconds", the step shortened | F-123, F-126, F-161, Simpl. 24 | S4-04.*, S4-05.pan.1 |
| The only pressure statement: «агаарын даралтаас 10-16 орчим дахин» on the stent step; no unit | F-123 | S4-05.cap.2 |
| Balloon and stent press clot AND deposit against the wall; nothing is removed or dissolved; in S4-07 the cut shows both still there behind the mesh | F-123 | S4-04.fbr.1, S4-05.fbr.1, S4-07.pan.2 |
| Monitor: beating needle and no flow until the first balloon; then the flow bar hatched ("not measured yet", never zero) until the contrast run; contrast is described, not named; it reaches the tip (prompt flow); flow in the small vessels is NOT claimed | F-127, F-129 | S4-06.cap.0, .cap.1 |
| Diagram pages: page 1 saved / dead with S4-06.fig.1 (label required wherever the drawn size can differ), no scar; page 2 adds the scar entry with S4-06.pan.1 ("is not rebuilt", scar "later", grey-white); dead part moderately larger after an earlier "wait" (G-07 ruling 3), both endings survival, teacher preset for one fixed ending | F-114-F-116, F-128, FACTS ruling 3 | S4-06.fig.1, .pan.1, .call.1, NOTE.call.2-.4, .7 |
| Closing honesty: the treatment works completely in this story, not always in life; "the disease remains; medicines and care for his arteries"; no drug named; never "cured", "healthy again" | F-123, F-127 | S4-06.pan.2, S4-07.pan.3, S4-08.* |
| S4-07 page 2 map: two or three OTHER small deposits marked along his coronary arteries, drawn mild (channel barely narrowed), never a second blockage, no number, no forecast | F-181 (new), F-085 | S4-07.pan.3 |
| Strut inset (EXTRA): one strut 60-81 µm next to a row of 8-10 red cells side by side at the cell magnification, with its FOOT | F-124 | S4-09.pan.1 |

### Scene 5 - debrief

| Rule | FACTS | SCRIPT |
|---|---|---|
| Strip hidden; the room still | - | - |
| S5-01 cards: fat INSIDE the wall (not a lump in the channel); soft yellow core under a thin white cap; crack with platelets (pale); a clot blocking the channel (red, with a pale base) | F-078, F-085, F-086, F-099, F-107 | S5-01.card.1-4 |
| S5-02: a new case, 50 years old (design value); the life message after ANY choice; no "do not drive yourself"; LIFE pages optional, with "women somewhat more often" and "chest pain is still the most common sign" | F-135, F-137, F-138 | S5-02.*, LIFE.* |
| S5-03: key heredity (drawn lock of S2-07); the other two are "habits that can change"; never fault | F-130, F-132 | S5-03.* |
| Log pages: every simplification that was in view has its LOG.simp page; LOG.simp.6 now "different magnifications" | FN-51 | S5-04.*, LOG.* |

## 4. Numbers the builders may use (all from FACTS; never typed into a string)

Scene 2: lumen 3.0 mm (60 m), wall 0.75 mm (15 m); LDL 18-23 nm (0.4 mm at 20 000×; K from the art); necrotic core
about 9 mm long (2-22.5 mm); cap 55-65 µm (1.1-1.3 m; sim default 55 µm); channel kept until the deposit fills about
40 % of the wall-bounded area; rolling 5-50 µm/s only with its label; one cell's path days to weeks; N about 520 (P100).
Scene 3: capture under 2 ms; replay 47 (1.3 / 2.6 / 5.9 / 12.0 s; 17 laboratory minutes); closed share 0.30 / 0.80 /
0.92 / 1 at 7.6 / 12 / 13.8 / 17 min; fibrin 0.1-0.2 µm (2-4 mm of scene; KF from the art); muscle clock: no loss for
about 20 min, then 3-6 h, inner layer first (dog). Scene 4: values in the table above; stent pressure about 10-16 times
air pressure (stent step only); inflation 15-30 s (named once). FACTS "Numbers the simulation and art may use" is the
full list.

## 5. Nothing else missing

Every Scene 2-5 step of SCENES has its strings in SCRIPT (section 22) and every fact need FN-16 to FN-42 a Confirmed row
(coverage table; FN-42 completed today with F-181). Known gaps that stay labelled or unsaid (not blockers): ages of the
middle plaque stages (authored, NOTE.note.12), a pressure for the first balloon (band without a number), guide-tube size
(model value), flow in the small vessels (not said), the LAD territory (not named).

FACTS rows affected by this preflight: F-008, F-155, F-177, F-178, F-181 (new), FN-42; read against F-002, F-007,
F-010, F-017, F-018, F-027, F-032-F-035, F-051, F-052, F-060-F-063, F-070-F-099, F-101-F-116, F-122-F-138, F-153-F-156,
F-159-F-161, F-164.
