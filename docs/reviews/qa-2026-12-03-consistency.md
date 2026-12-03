# QA review - Phase 1 final consistency pass (T-004 step 10)

Reviewer: qa-verifier (opus). Date: 2026-12-03 (17:17-17:30 +0800). HEAD at start: dc0e3a4 (dev, clean).
Status: COMPLETE. Verdict: PASS WITH FIXES (0 blocker, 3 major, 14 minor). Uncommitted: `src/dev/audit.js`,
`tools/device-report.sh`, this file. Final run 17:30: `bash tools/check.sh` GREEN; `bash tools/audit.sh xr=1` all 7
assertions pass.

## Part 1 - tooling

Done 17:22 +0800.

- `src/dev/audit.js`: `ALLOWED_TEXT` is now exactly the closed list of UI_RULES UI-37 (second revision), written with
  `\u` escapes: 35 letters x 2 cases (U+0410-U+044F, Ё/ё U+0401/U+0451, Ө/ө U+04E8/U+04E9, Ү/ү U+04AE/U+04AF), digits,
  U+0020, U+00A0, and the 17 signs `. , : ; ! ? ( ) %` U+002D U+2013 U+2014 `/` U+00D7 `=` U+00AB U+00BB. The old set
  allowed the whole block U+0400-U+04FF (Ѐ, Ә, Ҡ ... non-Mongolian letters) and lacked × = / U+00A0 « ». Two new
  checks inside `no-emoji-in-strings`: «×» not preceded by a digit or digit + U+00A0 fails; a letter х/Х/x/X right
  after a digit (optionally via U+00A0) and not followed by a Cyrillic letter, or between two digits, fails.
  Regex unit cases (node): `5 000×` ok, `5 000 ×` (NBSP) ok, `× 5` fail, `5х` fail, `5 хүн` ok, `Ѐ`, `Ә`, `μ`, `x`,
  `→`, `…`, `"`, `+` rejected.
- `tools/device-report.sh`: the S1-07 form row follows PERF_BUDGET D.2 (decided table): FULL shell at P100 or P50 when
  F1 holds by the strict line, otherwise the picture form, always at P25; F2 printed as "a measured reference only".
  The reduced-shell branch is gone; the scene line labels the reduced shell triangles "F2 reference, withdrawn form".
  Re-run on the stored headset sweep (DC-020): `7 true-density step S1-07  FULL shell at tier P100; F1 HOLDS (missed
  share 0, limit 0.005); F2 HOLDS (...) - a measured reference only (no reduced shell: PERF_BUDGET D.2)`.
- `bash tools/check.sh`: `PASS lint (0 warnings)`, `PASS build`, `GREEN in 2 s`.
- `bash tools/audit.sh xr=1`: `all 7 assertions pass`, `PASS no-emoji-in-strings 9 strings: only the characters of
  UI_RULES UI-37`. Desktop `bash tools/audit.sh`: `all 6 assertions pass`.
- Not done here (UI_RULES J.9 queue, beyond this brief): `strip-fit`, `line-width`, `text-fits` reading `btn:` marks,
  `text-angular-size` SMALL 1.2, `monitor` vs `monitorLive`, `hidden-pause`: these need scene code (Phase 2).

## Part 2 - SCRIPT re-run

Scripts: `.claude/state/qa-T-004/` (parse.py now tolerant of 9-cell rows and reports them; c5 worst N = 2 200 and
«1/N» without the thousands space; c6 on the UI-37 set plus the «×» rules and the 103 / 112 digits; c9 with the
current routes; NEW c11_btn.py for the section-18 caption-button table). Outputs `out_c1/2/3/5/6/9/10/11.txt`.
SCRIPT at dc0e3a4.

| # | Check | Result |
|---|---|---|
| 2.1 | Structure, counts | 449 strings (447 parse cleanly; 2 rows have 9 cells, see S-1). By kind equal to section 17's superseding line (pan 77, cap 59, card 35, btn 34, fbr 34, ans 29, note 27, log 22, h1 20, fld 19, menu 15, fbw 15, tch 14, ttl 13, call 13, sys 10, fig 6, tmpl 4, tag 3). PROV 90 / final 359 as stated. Section 22: 295 step strings + 154 group = 449. No duplicate ids |
| 2.2 | C.2a budgets (example and worst-case values: F 10 000, N 2 200, R 140, BEAT 143, emergency 112) | 0 lines over a fit budget; 60 lines over the plan of 40 and within 43 (allowed); layout: 0 real (S4-01.pan.1 is the "full panel with a value", BIG 12 + 39 / 28 / 28: fits; LIFE.pan.3 123 of 120 planned, justified in section 18) |
| 2.3 | Caption-button table (section 18; UI_RULES C.2a rule 7 / J.9 ruling 7) | 73 ids parsed (next 25, tap 10, none 37, reserve 1); every id is a SCRIPT row; every `cap` row is in the table. 116 lines measured under their mark: 0 over (next / tap: line 1 43, lines 2-3 33; value caption BIG 22 + one BODY 33 when marked). The tap hint lines S1-07.h1.1 33, S4-03.h1.1 31, S4-04.h1.1 29: within 33. Table brackets equal my counts (S1-01.cap.4 40 with BEAT filled). Gloss `btn:` words agree with the table |
| 2.4 | Button pairs (22 together) | LA 20, S0-02 18, S3-01 20, NAV.btn.3 + CALM.btn.1 19, others 8-12: all fit |
| 2.5 | Strip row 1 (36 together) | worst case 36 of 36 (Scene 1 slow motion and Scene 3 first clock at F 10 000 and a four-digit N); every other view 22-34 |
| 2.6 | Characters vs UI-37 (as the build copies them: placeholders filled, digit-space-digit made U+00A0) | 0 characters outside the closed list; «×» not after a number: 0; letter as «×»: 0. (The previous FAIL of 16 strings is gone because the audit now has the UI-37 list.) |
| 2.7 | Emergency number | 0 strings with the digits 103 or 112; 4 strings carry `{EMERGENCY_NUMBER}`, each alone after a colon (R-6) |
| 2.8 | Citations | every cited F / G id exists (F 360 citations / 92 rows; G 458 / 113); 0 plain citations of a Disputed / Unverifiable row; 12 label citations, all of non-Confirmed rows whose lesson-use names a label |
| 2.9 | Numbers | every number of a Mongolian line is in a cited FACTS row, a design value of F-159 (52, 37, 50), UI arithmetic (16 cm = 8 µm x 20 000, «2 секунд» hold) or a screen label (3-р үзэгдэл); every computed factor is a placeholder |
| 2.10 | First use per route (12 routes: short x3, main x6, demo, demo5, demo with diagram; demo with S3-01, S1-02's answers via S1-03, the micrometre page between press 3 and 4; demo5 without S4-04 / S4-06 and with S5-04 page 1 only) | 13 words; 0 real failures. 10 mechanical hits, all the same: the title `S3-01.ttl.1` «Хагарлаас бүлэн хүртэл» precedes `S3-01.pan.1` «цусны бүлэн (тромб)» on the SAME page (observation O-1). Guide wire on the demo by `S4-04.cap.0`; micrometre by `S0-06.pan.1` on every route; demo5 meets no Scene 4 term. Catheter always «уян гуурс»; no deviating spellings |
| 2.11 | Hand counts | 2 lines differ by 1 (S-3) |

Findings of Part 2 (owner: biomedical-content-expert unless stated; all MECHANICAL):

- S-1 (minor) `docs/content/SCRIPT.md:599` (S3-04.fbr.1) and `:629` (S3-08.cap.1): a stray `|` after the `btn: next`
  note makes 9 cells, so the gloss becomes column 6 and F / G / St shift by one (the row reads F = "G-089, G-086",
  St = "G-093"). A table parser (the future string copier) misreads both rows. Fix: drop the pipe after the note.
- S-2 (minor) `docs/content/SCRIPT.md:123`: ruling R-4 still says "UI-37 does not list «×» at all and allows «=» only
  after `audit:font-glyphs`". UI-37 (second revision, UI_RULES:483) lists both in the closed set; only the font-glyph
  check stays (as SCRIPT:843 says). Reword R-4.
- S-3 (minor) `docs/content/SCRIPT.md` row S3-90.pan.2: Len cell `38 / 38 / 26`; the lines are 39 / 38 / 27 code
  points («Доржид зүрхний шигдээс (инфаркт) болов.» 39, «Дорж эмнэлэг рүү явж байна.» 27). Within budget; the cell is wrong.
- O-1 (observation, not counted) `S3-01.ttl.1` names «бүлэн» in the title of the page whose body gives the first-use
  form. Same panel, so the student meets the bracket on that page; R-9 (SCRIPT:148) could say so in one clause, as it
  does for the menu, so that a string-order audit does not flag it.
- O-2 (observation) `S0-01.pan.1` uses «/» between letters («Ө/О, Ү/У»); UI-37 names «/» for "units and «1/N»". The
  glyph is in the closed list, so the audit passes; the UI owner may want the use listed.
- S-4 (minor) `docs/content/SCRIPT.md:1038-1039` section 24 still says "OPEN: the demo omits [the micrometre page]"
  and `:1047` "(7) The 'healthy' wording of C1-01 and the Scene 1 title ... is still open in SCENES". Both are settled:
  SCENES B.4:392 (micrometre page on the demo, 72683e7) and SCENES:470 / SCRIPT MENU.menu.5 «Цусны урсгал». Mark closed.
- S-5 (MAJOR, not mechanical; biomedical-content-expert with lesson-designer) Student-facing text with no SCRIPT row:
  the FOOT of UI-31 (UI_RULES:385, J.9 ruling 13; SCENES:95-99, 561) on every picture at another magnification - the
  S1-07 picture form (the P25 form and the governor's fallback at every tier), the S1-05 slide card, the still copies of
  SCENES form (a) - prints a computed magnification "with about" (S1 D.7: about 8,800x) and a scale-bar length (S1 D.7:
  "10 um", "the unit's Mongolian form is GLOSSARY's"); and SCENES rule 9 (SCENES:193) requires the strip note "different
  magnification" while such a picture is shown. SCRIPT has neither: no template for the foot value (e.g. a `{PMAG}`
  with «орчим», a 6-8 character budget of UI-31: "magnification <= 8 characters", "scale value <= 12"), no «10 мкм»
  bar string, and the only "Өөр өсгөлт" note is NOTE.note.8 (SCRIPT:340), whose second half «эс, ялтас энд дэндүү жижиг»
  is FALSE for S1-07 and S1-05, where cells are the subject. Needs: one template row, one bar row, one generic note
  (FACTS F-143 / F-155 citations), counted against UI-31 and C.2a budget 9.

## Part 3 - cross-document consistency

Documents read at dc0e3a4: FACTS, GLOSSARY, SCRIPT, SCENES, UI_RULES, ART_BIBLE, S1, PERF_BUDGET, SOUND_LIST,
DEVICE_CHECKS, CONCEPT.md, CONCEPT.mn.md, AGENTS.md, DECISIONS D-011. Method: one grep per settled value over all 14
files (helper in the session scratchpad), every hit read in context; history paragraphs that are marked as superseded or
dated as an earlier state are not counted. Winner in every row = the settled value of the brief (PERF_BUDGET D.1 / D.2
"decided" table and D.5, UI_RULES J.9, SCENES H.1 / B.4, D-011).

| # | Settled value | Result |
|---|---|---|
| 3.1 | Tier P100 default, P50 first fallback, P25 floor | Contradicted in PERF_BUDGET itself (C-5). Elsewhere consistent (S1:54, 79; ART:619-621; SCRIPT:79; FACTS F-148; D-011:152) |
| 3.2 | N = 78,375 / count; about 310 / 520 (P100), 640 / 1,000 (P50), about 1,200 / 2,200 (P25); no 71,750, 580 / 960 / 290 as current | 71,750 only as withdrawn history (S1:1907 ask, PERF_BUDGET:619, 1553 - the latter two stale, C-4). Current 580 / 290 in SCENES FN-08 (C-3). P25 1,300 / 2,000 in PERF_BUDGET (C-4). S1:1886 marks 580 / 960 superseded (ok) |
| 3.3 | S1-07: full shell at P100 AND P50, picture at P25, reduced shell withdrawn | Contradicted by S1 in 9 places (C-1) and by FACTS F-148 (C-2). Consistent in PERF_BUDGET D.2:474-487, G.4:1453-1455, ART:139, 1571, 1928, D-011:153-154. `tools/device-report.sh` now follows D.2 (Part 1) |
| 3.4 | Picture foot = drawn size over real size, about 8,800x; angular 5,700x withdrawn | Consistent (S1:851-858, 1530, 1928; UI_RULES:385, 1007; ART:1607, 1978; SCENES:1626; D-011:155). The foot has no SCRIPT strings (S-5) |
| 3.5 | Still-shell fade 0.5 m (UI-07 exception, DC-UI-19) | Consistent in UI_RULES:139, 1135, ART (40930e6), S1:1933. DEVICE_CHECKS index stops at DC-UI-18 (C-11) |
| 3.6 | Design eye 1.20 m above the wall; worked wall 4.2-6.1 m; hull a ridge, no hover | Consistent. Every 1.6-1.85 m / 7-11 m / hover hit is marked withdrawn or is the tolerance row of UI_RULES Table 3 (:258, "the binding eye stays 1.20 m") |
| 3.7 | 15.2 / 13.3 px per degree; no 18.3 as current | Consistent: every 18.3 is "not 18.3" / "was" / superseded (SCENES:1544 marked). PERF_BUDGET open point 15 still lists the artist's recomputation as owed although ART:202, 608 did it (C-5) |
| 3.8 | 5,000x provisional (DC-R4-01) | Consistent (FACTS F-151, CONCEPT:72, DEVICE_CHECKS index, ART X-03, S1) |
| 3.9 | Heartbeat on the monitor; calm states = heartbeat silent + monitor PAUSED; S3-91 LIVE; "needle"; instruments carry no words | Consistent in UI_RULES UI-44 / J.9 ruling 9, SCENES:111-113, 1565, SOUND_LIST:336-341, ART:1419-1428, FACTS:15 / F-164. Stale: S1:1794 "gauge tag" (C-7); SCRIPT TAG.tag.1-3 reserve tags vs F-164 "not even a reserve one in the shipped build" (C-8) |
| 3.10 | Times: main 25:20 of 28:00; short 10:05; demo 6:00 (348 s); demo5 297 s; Scene 4 4:30 | SCENES H.1 arithmetic re-done: scene targets 225+250+60+310+230+60+270+115 = 1,520; budgets 1,680; slack 160; steps 43 = 18 / 22 / 3; EXTRA 130 (1,650); DEEPEN dropped 1,430; skip 1,310; diagram 1,440; short 95+180+15+180+110+25 = 605; demo blocks 12+35+20+38+80+100+55+20 = 360, arithmetic 11+34+19+36+78+97+55+18 = 348, block sums 36 / 78 / 97 / 55 match; demo5 297; 16 steps touched. CONCEPT.md:80-94 and CONCEPT.mn.md:89-104 agree. Stale: UI_RULES:638, 663 "25 min 5 s" / "25:05" (C-6). Older totals in SCENES are marked superseded |
| 3.11 | Label strip 1,280 x 128 with mipmaps; row 1 worst 36 of 36; SMALL 1.2, body 1.6, ray 4 mm, line 0.15 degree | Consistent (UI_RULES:996, 1015; PERF_BUDGET:898, 918; ART:1460, 624; D-011:148). 2048 x 256 only as withdrawn. Part 2 recomputed 36 of 36 |
| 3.12 | Draw ceiling 140, target 100 | Consistent (PERF_BUDGET D.4 / D.5, ART:619). DEVICE_CHECKS:166 "draw limit 200 (cap)" is the tool's raw read-out of DC-020; PERF_BUDGET keeps 140 (not a contradiction) |
| 3.13 | S3-05: replay factor 47, 12 s stage, "next" after 18 s | Consistent (SCENES:1527, 1667; S1:1300-1314, 1900; ART:1264-1266; SOUND_LIST:70, 395, 463; SCRIPT `{R}` 47). "about 35x" appears only as superseded / FACTS F-154's worked example |
| 3.14 | Emergency number only as the token; 103 as of 2026-12-03 | Consistent: 0 student strings with the digits (Part 2); FACTS F-138, GLOSSARY G-152 / :482-484, SCENES:205, CONCEPT.md:66 / .mn:73 name 103 as the one changeable string |

Findings of Part 3 (each: file:line, quote, winner, owner; M = mechanical edit):

- C-1 (MAJOR, M; hemodynamics-sim-engineer) S1 still puts the REDUCED shell in force at P50:
  `S1-kinematic-flow-model.md:788` "Reduced shell | tier P50 (the first fallback) - the planned form there since
  DC-020"; `:789` "the forms in force are: FULL shell at P100 (the default), REDUCED shell at P50, PICTURE at P25";
  `:870-871` "settled the forms: full shell at P100, reduced shell at P50"; `:1098`, `:1534` "full shell, reduced shell
  or picture"; `:1676` ladder "full shell -> reduced ..."; `:1717` A-17; `:1871`; `:1931` "full shell at P100, reduced
  shell at P50". Winner: PERF_BUDGET D.2:474-487 (decided table: FULL shell at P100 and P50, picture at P25; reduced
  shell withdrawn; F2 a reference only) and D-011 (DECISIONS:153-154). S1's own `:1933-1934` offered exactly that ("or
  by showing the full shell at P50 too"); the table and its echoes were not updated.
- C-2 (MAJOR, M; biomedical-content-expert) `FACTS.md:282` F-148 lesson-use: "Its three forms since DC-020 (full shell
  at the default P100, reduced shell at P50, still picture at P25) all fit SCRIPT S1-07.cap.1-3". Winner as C-1: two
  forms (full shell at P100 and P50, picture at P25). The condition sentence that follows stays.
- C-3 (minor, M; lesson-designer) `SCENES.md:1208` FN-08: "about 580 at the default population tier and about 290 at
  the full tier are examples" and "the field carries 'about 1 of N'". Winner: about 310 (Scene 1) / 520 (Scenes 2-3) at
  the default P100, 640 / 1,000 at P50 (FACTS F-148, S1:54); the field is the value «1/{N}» (SCRIPT STRIP.fld.thin.1,
  R-3). This is S1 J.6's ask to SCENES (S1:1914), still unanswered.
- C-4 (minor, M; quest-render-engineer) `PERF_BUDGET.md:617-619` "at P25 about twice the P50 values, about 1,300 and
  2,000 (ARITHMETIC here: half the instances; S1 gives no P25 figure)" and `:1554-1555` "about 310 / 640 / 1,300 ...
  520 / 1,000 / 2,000 (the P25 figures are this file's doubling)". Winner: about 1,200 / 2,200 (S1:1643 "1,244, about
  1,200", S1:1549 `STRIP_N_MAX` 2,240, S1:1930-1931; FACTS F-148; ART:1491, 1666). Also `:1553` "F-148, whose
  arithmetic still quotes 71,750" is no longer true (F-148 quotes 78,375).
- C-5 (minor, M; quest-render-engineer) PERF_BUDGET still labels P50 the default in current tables and lists:
  `:334` D.1 tier table "P50 (default)"; `:436` D.2 header "P50 (default)"; `:1549` open point 1 "The default tier P50
  and tier_min = P50 are placeholders until run M4". Winner: D.1 "DC-020 OUTCOME" (:390-395) and D.5 `default_tier
  p100`. Optional: mark the "M4 IN ONE PARAGRAPH" header (:23-29, "then the reduced shell is the planned form at P100
  and P50") as superseded; open point 15 (:1595-1597) "Still owed by cell-lookdev-artist" - ART:202 and :608 already
  use 15.2.
- C-6 (minor, M; xr-interaction-engineer) `UI_RULES.md:638` "(commit 70d339e: 43 counted steps, 25 min 5 s, ...)" and
  `:663` "the plan (25:05)". Winner: 25 min 20 s (SCENES H.1:1098; SCENES:1472 itself calls any "25:05" stale).
- C-7 (minor, M; hemodynamics-sim-engineer) `S1-kinematic-flow-model.md:1794` M-22 "CLOSED by a row: F-164
  (simplification 26; gauge tag "Heartbeat: real speed")". Winner: no word on any instrument; the statement is the
  strip note NOTE.note.25, S1-01.cap.3 and LOG.simp.10 (F-164 as amended, FACTS:445 simplification 26, UI-43, D-011 (3)).
- C-8 (minor; biomedical-content-expert) `SCRIPT.md:360` TAG.tag.1 «Зүрхний цохилт: бодит хурд» and TAG.tag.2-3 are
  kept as "reserve gauge tags" (SCRIPT:40, 1007-1008); FACTS F-164 (FACTS:305) says "no tag on the gauge or the monitor,
  not even a reserve one in the shipped build". SCRIPT is the table the code copies; either withdraw the three rows
  (ids never reused) or mark them "not copied to the build" in "How to read".
- C-9 (minor, M; cell-lookdev-artist) `ART_BIBLE.md:1648` "### Scene 1 - Healthy flow in the artery" (Scene 1 is
  "Blood flow": SCENES:470, SCRIPT MENU.menu.5); `:305` "SCENES I.8 B said none and is being changed" (done in cea69ba);
  register `:420-426` X-16, X-18, X-20, X-22 "owed" although SCRIPT now has NOTE.note.18, .20, .19 and the value forms;
  J.2 (`:1937-2013`) holds a second, older copy of "For biomedical-content-expert" (items 1-7) and an old "For
  quest-render-engineer" list (the D.2 clot term 88.4 k is already in PERF_BUDGET:574), and still says "UI-31 is being
  amended" (done: UI_RULES:385, J.9 ruling 13).
- C-10 (minor, M; sound-designer) `SOUND_LIST.md:437` "### B.6 Scene 1 - healthy flow" (as C-9). B.3 covers all 50
  steps but not the fourth SCENES revision (no `demo5`, no micrometre page between press 3 and 4, S4-06 now three
  pages): SCENES H.5:1290 records it as OWED.
- C-11 (minor, M; main session) `DEVICE_CHECKS.md:151` index row "DC-UI-01..18"; UI_RULES K.2 now defines DC-UI-19
  (UI_RULES:1135, commit 4be6ac7: the still shell near the face). Queue it (owner on the headset, with S1-07's shell).

Open "asks of another document" left in the change logs (answered ones are not listed; checked against the target file):

| Asked in | Of | Ask | State |
|---|---|---|---|
| S1 J.6 (S1:1914) | SCENES | the strip's N figures where quoted | OPEN: SCENES FN-08 (C-3) |
| S1 J.6 (S1:1907) | FACTS F-148 | 78,375 / count and the forms | arithmetic DONE; forms OPEN (C-2) |
| SOUND_LIST H.5 (:1336-1338) | FACTS | read the "teaches or signals" cells of SND-S2-ENGULF / SND-S2-STUCK, part G moment 3, the five teacher-guide sentences of A.3 | OPEN: no trace in FACTS (grep: no FACTS mention of either cue) |
| SOUND_LIST H.5 (:1339-1343) | PERF_BUDGET / qa-verifier | `audioGraphMs` and four audio lines in the read-out; dev switches; `cut=N`; QA-SND-1..5 | OPEN by design: code (Phase 2; PERF_BUDGET open point 11 "E.7 condition 7") |
| SCENES H.5 (:1289-1291) | sound-designer, cell-lookdev-artist | B.3 rows for the fourth revision; artist list B (largely done in 7f902e3 / 40930e6; the "not measured yet" bar drawing) | sound OPEN (C-10); artist: confirm and close |
| SCENES H.5 (:1289) | xr-interaction-engineer | calm panel in C.2a, M-1, m-6, LA pair | DONE in UI_RULES J.9 (rulings 3-7; C.2a system layout :441): SCENES H.5 should say RECEIVED |
| SCENES I.8 D (:1697-1700) | main session | CONCEPT.mn.md:35 «Эрүүл цусны урсгал» (and CONCEPT.md:30 "Healthy blood flow") after the expert's read | OPEN |
| SCRIPT section 24 (:1038, :1047) | SCENES | micrometre page on the demo; "healthy" wording | DONE in SCENES; SCRIPT text stale (S-4) |
| UI_RULES J.9 (:1022) | qa-verifier | `no-emoji-in-strings` to UI-37 | DONE (Part 1) |
| UI_RULES J.9 (:1022) | qa-verifier | `strip-fit` (in check.sh), `line-width`, `text-fits` reading the section-18 table, `text-angular-size` SMALL 1.2, `monitor` vs `monitorLive`, `hidden-pause` | OPEN: need the bundled font (BACKLOG H-02) and scenes; c11_btn.py is the paper form of `text-fits`'s btn rule |
| ART_BIBLE J.2 (:1950-1962) | FACTS | stain colours, territory, scar time, "foam cells stay", X-15..X-23 rows | answered by FACTS amendments A-11, A-12, A-15, A-18, A-22 (FACTS:905-916) as "not researched / physician"; stays OPEN for the human physician |
| PERF_BUDGET:1553 | FACTS F-148 | 71,750 | DONE (ask text stale, C-4) |

## Verdict

PASS WITH FIXES. No blocker. 3 major (C-1, C-2 mechanical; S-5 a content gap), 14 minor (S-1..S-4, C-3..C-11; all
mechanical except C-8), 2 observations. Every settled value of the brief holds in the documents that own it; the
contradictions are echoes that were not swept when D.2 (17:11) and DC-020 changed the S1-07 forms and the tier, plus
older totals and headings.

Counts per check: Part 2 - 11 checks, 449 strings, 0 over budget, 0 over the caption-button marks (116 lines), 0
characters outside UI-37, 0 «×» rule failures, 0 emergency digits, 0 real first-use failures on 12 routes, 2 malformed
rows, 2 hand counts off by 1. Part 3 - 14 settled values checked over 14 files: 9 fully consistent, 5 with stale echoes
(3.1, 3.2, 3.3, 3.9, 3.10); 11 open asks listed, 5 of them still open.

By owner: biomedical-content-expert C-2, C-8, S-1..S-5; hemodynamics-sim-engineer C-1, C-7; quest-render-engineer
C-4, C-5; lesson-designer C-3 (and S-5 jointly); xr-interaction-engineer C-6; cell-lookdev-artist C-9; sound-designer
C-10; main session C-11 and the CONCEPT heading.

Nothing here is headset-verified. Device check to queue: DC-UI-19 (C-11). The evidence is the script output in
`.claude/state/qa-T-004/out_*.txt` (scratch, not committed) and the line references above.

## Part 3 - cross-document consistency

(pending)
