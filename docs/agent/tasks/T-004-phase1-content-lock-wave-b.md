# T-004 Phase 1 Wave B - content lock (facts, glossary, script, art bible, budget, UI rules, sound list, sim note)

Status: review (GATE 1 with the owner)   Owner: main session (orchestrates; each document has one owner agent)   Priority: P0   Gate: phase:1 (GATE 1)

## Goal / acceptance criteria

Phase 1 plan, Wave B and Wave C of `docs/agent/PLAN.md` (approved, D-006). Documents only; nothing in `src/` changes (D-004).

- `docs/content/FACTS.md`: one row per claim, number, shape and behaviour the lesson shows, says or simulates; every row has a
  source that a fact-checked research report confirmed, a confidence, a lesson use. The "(verify)" items of
  `docs/CONCEPT.md` section 2 are resolved, and every sentence of that section that the research overturned is listed with
  its replacement.
- `docs/content/GLOSSARY.md`: every term of the script, with the textbook term where R6 found one and a flag where it did not.
- `docs/content/SCRIPT.md`: every student-facing string and narration line in Mongolian Cyrillic with an English gloss;
  each number cites a FACTS row, each term a GLOSSARY row.
- `docs/art/ART_BIBLE.md`, `docs/agent/PERF_BUDGET.md` (per-scene allocations), `docs/agent/UI_RULES.md`,
  `docs/audio/SOUND_LIST.md`, `docs/research/S1-kinematic-flow-model.md`, the scene step list with timing.
- Wave C reviews written under `docs/reviews/`; then GATE 1: stop and present to the owner.

## Intent (write BEFORE editing)

- Files to touch: `docs/content/*` (biomedical-content-expert), `docs/lesson/SCENES.md` and proposals into SCRIPT
  (lesson-designer), `docs/agent/UI_RULES.md` (lesson-designer with xr-interaction-engineer), `docs/art/ART_BIBLE.md`
  (cell-lookdev-artist), `docs/agent/PERF_BUDGET.md` (quest-render-engineer), `docs/audio/SOUND_LIST.md` (sound-designer),
  `docs/research/S1-kinematic-flow-model.md` (hemodynamics-sim-engineer), `docs/reviews/*`; main session:
  `.github/workflows/deploy.yml`, `docs/agent/DELIVERY.md`, `docs/CONCEPT.md` (after the expert's list), BACKLOG, DECISIONS, STATE.
- Approach: FACTS first (it is the source every other document cites), from the fact-checked R1 and R2 only. GLOSSARY and
  SCRIPT start when R6 is fact-checked. The other documents start when FACTS exists, in parallel, one writer per file.
  Reports that are only "investigated" may be read for orientation but nothing from them is locked.
- Done when: every acceptance bullet holds, Wave C reviews have no open blocker, `bash tools/check.sh` is green.

## Steps

- [x] 1 FACTS.md from R1 + R2 (biomedical-content-expert): 161 rows (130 confirmed, 8 disputed, 23 unverifiable), concept
      corrections for every sentence of CONCEPT section 2, per-scene scale / time lines, SCENES coverage FN-01..46
      (34 covered, 7 in part, 5 limited). Self-researched rows: REFUTE pass R9 done (63edb1b: 32 confirmed, 6 imprecise, 2 unverifiable), being applied — commit: f89ccee
- [x] 2 GLOSSARY.md (d84ecc9; R8 applied cdcbf98; now 168 rows, 28 PROVISIONAL-human) and SCRIPT.md (biomedical-content-
      expert): 431 strings keyed to the 50 SCENES steps (sections 1-24), templates for every computed label ({N}, {F},
      {Y}, {R}), `{EMERGENCY_NUMBER}` the only carrier of the number, 11 strings OVER budget with short forms, 90
      PROVISIONAL. Character counts are hand counts; no line read by a native speaker, teacher or physician. FACTS now
      176 rows with the science-review amendments A-1..A-22 and R10 applied — commit: see `docs(content): SCRIPT`
- [x] 3 Scene step list and timing `docs/lesson/SCENES.md` (lesson-designer): 43 steps in four tiers, 24:00 target inside a
      28:00 headset budget, 40-minute plan, station and 80-minute variants, 5-minute jury route, pre / post design, fact
      needs FN-01..46; nothing measured; reviews owed (biomedical, xr-interaction, qa) — commit: c0d6661
- [x] 4 UI_RULES.md (xr-interaction-engineer): 130 rule rows (RC-01..15, RU-01..15 from R4 unchanged; UI-01..116 new), zone
      layout on a shell 1.25 m from a design eye, text classes, one-controller input, calm view, time limits, teacher means
      without a server (G-01), 50 audit assertions, DC-UI-01..14, conflict tables against AGENTS / CONCEPT / SCENES / code
      (part J). Nothing verified on a headset; lesson-designer review in Wave C — commit: see `docs(agent): UI_RULES`
- [x] 5 ART_BIBLE.md (cell-lookdev-artist): look target, palette (contrast and colour-blind arithmetic), 14 structure sheets
      with LOD tiers, per-scene cost rows, label register X-01..14, look-dev experiments L-1..12. Reference images were
      NOT looked at; cites research claim ids (bind to FACTS rows in Wave C); reviews owed — commit: 9877cd3
- [x] 6 PERF_BUDGET.md (quest-render-engineer): both units, per frame binds (= 2 x per eye); tiers P100 600 k / P50 430 k /
      P25 300 k per frame, P50 is the default until the sweep; per-scene table, draw target 100 (ceiling 140) per frame,
      96 MiB textures, 40 programs, sweep specification (G.2-G.4), measurement runs M1-M7, machine-readable limits (D.5).
      Render-cost review `docs/reviews/render-2026-12-03-ART_BIBLE.md`: APPROVE-WITH-CHANGES, 10 major, no blocker.
      All figures are hypotheses until the headset runs — commit: see `docs(agent): PERF_BUDGET`
- [x] 7 7a DONE: SOUND_LIST.md draft (sound-designer): 63 cue ids from 9 synthesis programs, no sample files, heartbeat as
      a real-time monitor reading (never pulses with slow motion), 88-node graph built once, device checks DC-SND-01..14,
      open questions SQ-01..20 with defaults, new fact needs FN-A1..A4 - commit: see `docs(audio)`.
      7b DONE: S1-kinematic-flow-model.md (hemodynamics-sim-engineer): prescribed parabola, one travel scalar, GPU-moved
      cells on fixed lanes, no forces between cells; speeds at 1,000x / 3,000x / 5,000x / 10,000x against RC-05 / RC-06
      (5,000x meets all, 3,000x marginal, 1,000x fails); thinning N = 71,750 / full-detail red instances ("1 of about
      290" at the hypothesis population); FACTS issues I-01..13, missing facts M-01..22, sign-off list C-01..22 for the
      biomedical review - commit: see `docs(research): S1`
- [x] 8 Main session: deploy.yml `cancel-in-progress: false` (the action versions v3 + v4 are a supported pair: no bump);
      DELIVERY step 7 corrected (CNAME file is ignored with an Actions deployment) — commit: see `fix(delivery)`
- [x] 9 Wave C reviews. Render cost of ART_BIBLE (929e3e6); lesson review of UI_RULES + SCENES (09930f1); UI_RULES
      revision (380bd76); science review applied to ART_BIBLE (8e2c0c6) and S1 (de8c67a); QA of SCRIPT (f641199), SCRIPT
      fixed (1738f97), QA re-check PASS WITH FIXES (66681ca: 2 major, 11 minor) — commit: 66681ca
      Follow-up round launched 16:52 (opus, one file each, defaults set in the briefs: eye 1.20 m, 15.2 px/deg, instruments
      carry no words, calm states = heartbeat silent + monitor PAUSED, S3-91 not calm, calm panel 4 lines + 2 buttons in
      Scene 3, strip row 1 fix M-1 + fit audit, LA buttons shortened, UI-52 as written): biomedical (SCRIPT/GLOSSARY/
      FACTS), xr (UI_RULES), lesson-designer (SCENES), artist (ART_BIBLE), sim (S1), sound (SOUND_LIST).
- [x] 10 AGENTS.md comfort rules + D-010 (b88dca7); CONCEPT.md v2 and CONCEPT.mn.md; follow-up round on every document
      (SOUND_LIST, SCENES, UI_RULES, S1, ART_BIBLE, PERF_BUDGET, SCRIPT/GLOSSARY/FACTS; DC-020 made P100 the default);
      D-011 + DEVICE_CHECKS index + AGENTS.md + BACKLOG (1b658cf); final consistency pass PASS WITH FIXES (275523d), all
      its findings fixed by the owners (3b300ec, 20e4724, 2577437, b6e0eb4, 61b6780, 99d0704); tools/check.sh GREEN and
      audit.sh xr=1 7/7 (qa-verifier, 52af61e); GATE 1 summary `docs/agent/GATE1.md`; STOP for the owner — commit: 99d0704 (+ this)

## Evidence

<filled as steps finish>

## Notes for the next agent

- Cross-document points still open after the Wave C revisions (settle in the consistency pass before GATE 1; each names
  the two documents that disagree):
  - SOUND_LIST SQ-23: FACTS (F-164 ruling 3, Simplification 26) names an on-screen gauge tag "Heartbeat: real speed";
    SCENES I.3 rules that instruments carry no words. One of the two changes (expert + lesson-designer).
  - SOUND_LIST SQ-24: a silent heartbeat over a still needle in a calm state AFTER the blockage can read as "his heart has
    stopped" (F-164 forbids that picture): the monitor must be drawn as paused (lesson-designer, artist, UI_RULES).
  - SOUND_LIST SQ-21 / SQ-22: are S3-91 and the open menu calm states for the heartbeat; the monitor must stay a fixed
    instrument (UI_RULES conflict UI-46 / SCENES G-21) or the heartbeat has no visible twin.
  - PERF_BUDGET E.7 cut order versus SOUND_LIST D.6 (pools and modulators first, the far bed last).
  - Eye height above the wall: S1 1.2 m, ART_BIBLE about 1.6-1.85 m, UI_RULES design eye 1.20 m (changes the label N).
  - Render review finding 2 still quotes 340 platelets; superseded by the science review (272).
  - S1 (revised) versus SCENES S3-05: one replay factor with a 4 s fall of the flow bar needs a 12 s stage ("next" live
    after 18 s) while SCENES counts 2 s + 8 s in a 30 s step; the replay factor is then 47, not the "about 35x" of the
    science review's amendment 3 (the label reads the computed factor). S1's new clot closure curve (open diameter
    shrinking at a constant rate between 7.6 and 17 min) is authored and has not been seen by the science reviewer.
  - S1 versus ART_BIBLE: blood passing beneath a hovering seat is not compatible with the approved hull rule (C-07); a
    "hover" can only be a taller hull. With the eye at 1.70 m, 3,000x no longer meets RC-05 (5,000x still does).
  - The picture form of S1-07 compresses about 140 degrees onto a 40-degree screen: it needs a scale mark (S1 O-11).
  - ART_BIBLE (revised) "stage distance": with the eye 1.20 m above the wall, wall nearer than 7 m lies behind the caption,
    strip and control bar, so the Scene 2-3 wall window and the tear stand 7-11 m away (an LDL bead or fibrin thread is
    about 2.6 px there, a platelet 9 px). Only the UI zone owners can ease it (lower caption, or a wall target below
    the world window in those steps): UI_RULES + lesson-designer + artist must settle it. Also: cockpit cover about 22 %
    against RC-04's 25 % unless the sill shoulders rise; label strip 2,048 x 256 (budget) versus 1,280 x 128 (UI-38);
    slide card at smear size (40 cm) does not fit the 17 x 20 cm read-out slot; SCENES S2-01 / S2-05 describe a cut-away
    that is now map-only; SCENES I.4 X-14 "much later"; X-15..X-22 need placing; PERF_BUDGET D.2 clot term 88.4 k not
    100.4 k and stale "ART says" notes; S1 B.2a still quotes the withdrawn hover; calm-view glass colour proposal.
  - UI_RULES (revised 380bd76, rulings in J.8): the worked wall of Scenes 2-3 stands 4.2-6.1 m away in a new wall-work
    layout (UI-17); there a red cell is about 33 px and a platelet 14 px, but an LDL bead or fibrin thread is a DOT at
    every distance the layout allows - the nearer form (still copy on a figure page, lifted cut-away block, side slope of
    the deposit) is being chosen per step by the lesson-designer; the artist and S1 must follow. Three rulings beyond the
    review, for GATE 1: the thumb button only ENTERS a calm state; sentence answers are BODY text in a full-size target;
    the caption moves up in wall-work steps. Small follow-ups owed (lists in UI_RULES J.3-J.6): ART_BIBLE (zones final,
    PAUSED monitor, shoulders from yaw 37, hull as a ridge), S1 (hull lift rule, stage 4.2-6.1 m, forward table),
    SOUND_LIST (calm triggers, hint cue times, one watchdog), SCRIPT / GLOSSARY (one-word bar names, short forms, budgets
    of C.2a), DEVICE_CHECKS (DC-UI-01..17), BACKLOG (J.6).
  - PERF_BUDGET (33de51a, first headset results): the eye buffer gives about 15.2 px per degree horizontally and 13.3
    vertically straight ahead, not the 18.3 that R3 assumed: every pixel figure in UI_RULES and ART_BIBLE based on 18.3 is
    20-38 % too generous (fibrin needs 10.3 mm at 3 m, 17.2 mm at 5 m). Budget open point 15 lists the figures for their
    owners. Texture margin is 8.7 MiB of 96.
  - SCRIPT fixed per the QA review (1738f97; its section 25), hand counts only - QA re-check running. It asks of SCENES:
    C1-01 and the Scene 1 title still say "healthy" (no FACTS row; F-077); S2-03 now 2 figure pages, S4-06 one more,
    S2-90 and S3-90 2 pages each; wire the route variants (ruling R-9) into the step tables; the jury demo skips S3-01,
    so the "model animation, nobody is in pain" warning before the tear is never shown (RC-15); S5-02 needs 2 lines.
    Of UI_RULES: strip row 1 is 39 of 36 characters in the worst case (factor 10 000, N >= 1 000); the Scene 3 calm
    panel has two buttons where the system layout allows one; `LA.btn.1` + `LA.btn.2` are 23 of 22; several figure pages
    hold a picture plus 2 lines; the glyph audit for the dash, slash, multiplication and equals signs and the no-break
    space (UI-37; `src/dev/audit.js` fix queued for qa-verifier). New teacher / physician questions T-16..T-20.
  - SCRIPT (first full draft) asked of SCENES: S3-06 "many people wait, because the pain is unclear" has no FACTS row
    (scripted from F-135 instead); P5 (S5-03) has no key - only smoking has a confirmed Mongolian figure (F-140); S2-90
    "37 years", not forty; the "LDL" label of S2-03 dropped; S4-06 adds the term contrast agent; eight first-use pages add
    about 40-60 s; the second fork of S4-03 needs a FACTS row; shell strings go to sentence case. Of UI_RULES: time field
    23-24 characters, control-bar short forms, two-line strip notes, glyph audit for the multiplication and equals signs,
    a budget for two-card labels. FACTS itself: amendments A-5, A-6, A-8..A-10, A-13, A-14, A-16, A-20, A-21 are binding
    only through its "Amendments applied" table (rows carry no pointer); F-164 names LOG.simp.7 where LOG.simp.10 is meant;
    GLOSSARY "Row counts (156 rows)" paragraph is stale (168).
  - SCENES (70d339e) target is now 25 min 5 s of 28:00 (Scene 3 has 10 s of slack; the short route 40 s of slack in a
    12-minute round); every "24:00" in other documents is stale. P3b: the minutes left the prediction answers - the
    expert confirms or overrules (FACTS FN-33 coverage note). The lesson review's LD-09 count is 17 of 43, not 21.

- For the consistency pass (from SOUND_LIST e99b692, H.5): PERF_BUDGET E.7 must quote SOUND_LIST D.6 as the binding
  sound cut order (drop its own "pad and far bed" sentence); the 4 Hz watchdog row belongs to `src/core`; the 0.1 ms
  audio limit is a mean over the window (timer step 0.1 ms), DC-SND-06 on/off stays the p95 test; still owed: audio lines
  in the read-out, dev switches, `cut=N`. Main session: queue DC-SND-01..15 in DEVICE_CHECKS (05, 06, 10, 14 changed; 15
  new). Decided 17:00: the monitor's moving reading is the "needle" everywhere (routed to UI_RULES, SCENES, ART_BIBLE,
  FACTS owners). The PERF_BUDGET items above were routed back to quest-render-engineer (resumed 17:02).
- From UI_RULES bda2cc1 (J.9) for step 10 / the consistency pass. Main session: DEVICE_CHECKS add DC-UI-18 and update
  DC-UI-01 (runs first; fallback body 1.8), -02, -08 (3 vs 4 mm), -15, -17; AGENTS.md line ~121 "legible for a seated
  child" wording and the xr agent description still listing "grabbing"; BACKLOG H-02 (font: prefer tall capitals and
  x-height, 0.76 em capitals clear the comfort figure at 1.6), H-03 (closed character list), `strip-fit` into the build
  check. qa-verifier: align `src/dev/audit.js:54` to the closed list; add `strip-fit` and `line-width`; `text-fits` reads
  the `btn:` marks; smallest text class 1.2; monitor check uses `monitorLive`; hidden-pause check covers visibility and
  `pagehide`. From SCENES c67724c (I.8): rebuild `c9_terms.py` for the new routes (S3-01 on the demo, `demo5`, S4-03
  without the tube); check H.1 / B.4 arithmetic and the changed completion conditions (S2-90, S3-90, S4-06, S3-05 demo).
  Open for GATE 1: body text 1.6 degrees has no margin at 15.2 px/deg (DC-UI-01 decides; framebuffer 1.1 or body 1.8);
  jury demo is 6:00 (`demo5` 5:00 without Scene 4), slot length unknown.

- Ministry of Health guideline «Зүрхний шигдээсийн оношилгоо, эмчилгээний заавар» (reported: order А/238, 2025-06-12):
  https://moh.gov.mn/uploads/files/34417ee9f0cca3469e215dcf97b0972068c40464.pdf - a scanned PDF without a text layer.
  This Mac has no poppler; pages were rendered with the built-in PDFKit through `osascript -l JavaScript` (PDFDocument ->
  page.thumbnailOfSize -> JPEG, 1400 px wide) into the session scratchpad. If the images are gone, download and render
  again the same way. Page 3 shows «стент суулгах» and «сэтгүүр» (catheter, to be confirmed by R8).

- Research results that overturn the concept (R1, R2 fact-checked): blood is opaque at true density (sight ends within about
  one cell) so density is thinned and labelled; no visible cell-free plasma band and no white-cell rolling on a healthy wall
  in a 3 mm artery; platelets are everywhere and only 1.2-1.5x denser near the wall (measured in artery-size tubes, not in a
  living coronary artery); diastolic dominance holds for the LEFT coronary artery (set the lesson in the LAD); "mild stenosis"
  is a half-truth and has an agreed rewording (R2 Q10 part B); a clot does not form in 60 real seconds; the near-wall view
  needs about 1,000x slow motion, not 10,000x.
- A FACTS / GLOSSARY / SCRIPT file that is half written with no agent running: relaunch `biomedical-content-expert` and tell
  it to CONTINUE the file (its own "Open items" list at the end says what is left).
- Owner decisions the reports raise are NOT asked (D-008): the recommended default is taken, recorded in BACKLOG / DECISIONS
  and presented at GATE 1.
