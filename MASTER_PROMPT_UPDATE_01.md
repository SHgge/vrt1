# Master prompt — Update 01: align with the school's biology lesson, add the cutaway artery model and the two hearts

How to use: open `VRtosolHeartAttack` in VS Code, start Claude Code, let it run the resume protocol (say "resume"), then paste
everything inside the box below. It is a change request on top of `MASTER_PROMPT.md`; all rules of `AGENTS.md` still apply.
The teacher's presentation it refers to is `~/Downloads/12.pptx` (19 slides); its text is transcribed inside the prompt, so the
agent does not depend on the file.

---

```text
CHANGE REQUEST FROM THE OWNER (2026-12-05) — record it as decision D-018 and open task T-007.

The school's biology teacher teaches this topic WITHOUT VR using a presentation (~/Downloads/12.pptx). The owner wants the VR
lesson to follow that lesson's story, flow and step order, and to add three things the teacher's pictures show:
(1) the coronary artery CUT OPEN LENGTHWISE down the middle, with blood cells visibly flowing inside it and the blockage
visibly forming; (2) a HEALTHY HEART next to the PATIENT'S HEART whose blocked artery leaves part of the muscle unable to pump
fully; (3) a more advanced, step-by-step lesson plan that feels like a real, working environment for children inside the
virtual world. Everything else in the project (realism bar D-002, FACTS over prose, comfort rules, budget, git rules) stands.

READ FIRST: AGENTS.md, docs/agent/STATE.md, DECISIONS D-007..D-017, docs/lesson/SCENES.md (parts B, C, H), docs/content/FACTS.md,
docs/content/SCRIPT.md, docs/agent/UI_RULES.md (comfort RC rules), docs/agent/PERF_BUDGET.md, BACKLOG H-22. Do not wait for the
release/2026-12-05-fixes merge or the open device checks: this update runs on dev in parallel (as D-013), and nothing reaches main
until the owner merges a release.

======================================================================================================================
A. THE TEACHER'S LESSON (transcribed from 12.pptx; Mongolian original, English meaning)
======================================================================================================================

Slide 1 (hook): «Сурагч Бат 9-р ангид сурдаг. Эмээ өвөө хоёртойгоо амьдардаг. Аав ээж 2 нь Солонгос улсад гэрээгээр ажиллаж,
амьдардаг. Батын өвөө саяхнаас эмчид үзүүлхэд зүрхний титэм судасны нарийсалтай гэсэн онош гарсан. Энэ өвчин хэрхэн үүсдэг
талаар бүгдээрэй судалж Батыг өвөөдөө тайлбарлахад нь туслая.»
= Bat is in grade 9 and lives with his grandparents; his parents work in Korea. His grandfather was recently diagnosed with
narrowing of the coronary arteries. Let's all find out how this disease develops and help Bat explain it to his grandfather.
Slide 2/14 (title): «Титэм судас нарийсах өвчны шалтгааныг загварчлах» = Modelling the causes of coronary artery narrowing.
Slide 3 (pictures): a heart with labelled coronary arteries (right coronary, left main, circumflex, left anterior descending,
septal, obtuse marginal, diagonal, right posterolateral, posterior descending); a normal coronary artery with an open lumen.
Slide 4 (picture): blocked lumen in a branch of the left coronary artery, cut open lengthwise (yellow deposit), and the heart
with an anterior infarct (dark area of the front wall).
Slide 5 (materials of the hands-on model): scissors, glue; red yarn = vessel wall; modelling clay = fat deposit / cholesterol;
red clay = red cells; foam = white cells; dried clay = platelets.
Slide 6 (safety): put scissors away safely after use; do not spill glue.
Step 1: glue the red yarn on the worksheet as the vessel wall. «Судасаар цусны эсүүдтэй цуг өөхний эсүүд холестрин орж ирнэ»
= fat cells / cholesterol arrive through the vessel together with the blood cells. (Picture: a vessel cut open lengthwise,
red cells and some white cells flowing inside.)
Step 2: «Өөхний эсүүд холестрин судасны хананд очиж өөхний хуримтлал давхарга үүсгэнэ. Үүсгэсэн өөхөн хуримтлал дээр цагаан
эсүүд очиж сууна.» = cholesterol goes to the wall and forms a fat-deposit layer; white cells settle on the deposit.
(Pictures: artery cross-sections with a growing yellow deposit; a lengthwise cutaway with a large yellow deposit narrowing
the channel and red cells squeezing past.)
Step 3: «Судасны хананд үүсэн товруу буюу үрэвсэл цусны даралт ихсэх үед эсвэл өөрөө аяндаа хагарч цусаар тархана. Цусаар
тархсан үрэвслийн хэсгүүдийг цусны бүлэгнэлтийн эсүүд барьж авч улмаар бүлэн үүсгэдэг.» = the plaque ("inflammation") on the
wall cracks when blood pressure rises, or by itself, and spreads into the blood; clotting cells catch the pieces and form a clot.
(Picture: yellow fatty masses breaking off a white cutaway vessel among red cells.)
Step 4: «Бүлгэнэсэн тромбууд салж жижиг хэлтэрхий эмболыг үүсгэдэг. Эмбол нь нарийн судас руу урсан орж бөглөрөл үүсгэдэг.
Тромбууд 2 төрлийн үр дагварт хүргэнэ: 1. Судсанд бөглөрөл үүсгэх 2. Дахин судасны хананд очиж сууна.» = clots break off into
small fragments (emboli) that flow into narrow vessels and block them; clots have two outcomes: block the vessel, or settle on
the wall again.
Step 5: explain and discuss the model; can coronary narrowing be prevented?; write prevention rules and advise others.
Slide 12 (picture): four artery cross-sections, healthy → small deposit → large deposit → almost closed.
Slide 13 (picture): a clot on the wall: platelets («Тромбоцит»), thrombus («Тромб»), fibrin threads («Нити фибрина»), red cells.

LICENCE WARNING: the pictures in 12.pptx are watermarked stock images (Dreamstime, Depositphotos and others). They are visual
references ONLY. Never copy, trace, embed or commit them (the repository is public). If an agent needs to look at them, extract
the file into .claude/state/teacher-ppt/ (gitignored) and nowhere else.

======================================================================================================================
B. SCIENCE CORRECTIONS (biomedical-content-expert confirms each with FACTS rows; the lesson follows the corrected science,
the teacher guide explains each difference respectfully — the teacher is a partner, not a target)
======================================================================================================================

1. "Fat cells travel in the blood" → cholesterol travels inside lipoprotein particles (LDL), far smaller than a red cell
   (already taught in S2-03, drawn enlarged and labelled).
2. "The deposit is a layer ON the wall; white cells sit on top of it" → the deposit builds INSIDE the wall, under the lining;
   monocytes squeeze in through the lining and become foam cells (S2-04/S2-05 already show this).
3. "The plaque cracks and spreads through the blood; clotting cells catch the pieces" → when the cap cracks, the soft core is
   exposed and platelets (cell fragments, not whole cells) stick AT THE CRACK; fibrin and red cells complete a clot in place
   (S3-03..S3-05). Pieces of core and clot CAN be carried downstream (step 4 below).
4. "Clots break into emboli that block narrow vessels" → true as a secondary event: fragments of clot and plaque debris can be
   carried downstream and block very small vessels of the heart muscle; the main event of a heart attack is the clot at the crack.
5. "Clots settle on the wall again" → a crack can heal: the clot is covered over and built into the plaque, which then grows
   in a step ("healed plaque"), one way narrowing gets worse over time.
6. Narrowing is not yet a heart attack: Bat's grandfather has a narrowing. At rest the blood supply can stay normal even with
   a large narrowing (F-065); on effort (stairs) the narrowed artery cannot deliver the extra blood → chest pain on effort.
   The danger doctors want to prevent is the crack → clot → heart attack.

======================================================================================================================
C. WHAT TO BUILD (requirements U-1..U-9)
======================================================================================================================

U-1 STORY FRAME = THE TEACHER'S STORY. Replace the patient "Dorj" everywhere (SCRIPT has 18 rows, plus CONCEPT, SCENES,
    teacher guide, audio cues) with Bat (grade 9, the students' peer) and his grandfather (age set by the expert with a FACTS
    row; the age dial range follows). Mission: "help Bat explain to his grandfather how this disease forms — and how to stop it
    turning into a heart attack". Narrative default: Scenes 1-2 = the grandfather's artery today (narrowing); Scene 3 = what
    doctors want to prevent, shown as a "what if the cap cracks" simulation (clearly framed, not a prediction of his death);
    Scene 4 = how doctors open a blocked artery; Scene 5 = Bat's explanation and the prevention rules for the grandfather.
    The parents-in-Korea detail stays in the teacher's class introduction only, not in headset text (students may have parents
    abroad; it adds no science). Sensitivity rules of SCENES F.5 stay.

U-2 THE TEACHER'S FIVE STEPS ARE THE SPINE. Add a mapping table to SCENES.md and the teacher guide, and keep the teacher's
    step names visible as the scene titles' subtitle ("Алхам 1 ... Алхам 5") so a student who did the paper model recognises
    it. Default mapping:
      Slide 1 hook                       → S0 patient card (Bat + grandfather)
      Slides 3-4 heart + arteries        → Model room: the Two Hearts (U-4) and the cutaway model (U-3); S0-06 dial heart → artery
      Step 1 cholesterol arrives         → S1 + S2-03 (LDL, correction 1)
      Step 2 deposit + white cells       → S2-04..S2-06 (correction 2)
      Step 3 crack → clot                → S3-03..S3-05 (correction 3)
      Step 4 emboli, two outcomes        → NEW step(s) in Scene 3 (U-5)
      Step 5 explain, prevent, rules     → Scene 5 "Build the model" (U-6) + S5-03 + the classroom part after the headset
      Slide 12 four cross-sections       → the cutaway model's end ring + the S2 map
      Slide 13 platelets + fibrin        → S3-04 scan + the cutaway's clot state
    Rhythm of every scene: MODEL CHECKPOINT at the cutaway (macro, the teacher's picture made real) → INSIDE at cell scale
    through the cockpit (micro, the existing scene) → back to the model to see the result. The checkpoint replaces existing
    still figure pages where possible (pay the time from those, see U-7).

U-3 THE CUTAWAY ARTERY MODEL (new core exhibit, the owner's main visual request).
    - A segment of the left anterior descending artery cut in half LENGTHWISE, lying on a stand on the model-room table in front
      of the seated student (reachable by ray, at the distance and angles UI_RULES allows; readable at seated eye height).
    - The cut face shows the three wall layers in their true shares (F-033), the lining as a fine inner line, the outer fat.
      The far end is also cut ACROSS, showing the ring section (like slide 12), synchronised with the lengthwise state.
    - Blood flows inside the open half: red cells, a few white cells, platelets, moving with the flow profile of FACTS (no
      cell-free band at this artery size, F-054/F-055). At this model scale real cells would be invisible specks, so the model
      shows enlarged cells with a permanent label "cells drawn N× larger than true" (N from FACTS, through the label strip
      rules); a "true size" button turns the blood into the honest fine-grained red fluid. This is the same honesty pattern as S1-07.
    - A MAGNIFIER: aim at any spot of the model and press → a round lens opens over it showing the true-scale cell view of
      Scenes 1-3 at that spot. This joins macro and micro and reuses the existing cell rendering.
    - States, driven by the existing age dial and time dial and by the scene logic: healthy → fatty streak → deposit inside the
      wall growing outward first (remodelling, the S2-02 answer) → narrowed channel (flow speeds up through the narrowing,
      slows and swirls just after it) → cap crack → platelet clot → red clot → channel blocked (flow stops beyond it) →
      fragments carried downstream (U-5) → balloon and stent (Scene 4) → flow restored, deposit still in the wall.
    - Every state is deterministic and seekable for shots and audits; names follow the convention (`Model_*`).

U-4 THE TWO HEARTS (BACKLOG H-22, promoted now because the owner asks for it).
    - Two realistic, beating hearts on stands in the model room: HEALTHY (left) and BAT'S GRANDFATHER'S (right). Anatomy per the
      art bible and the slide-3 reference: atria, ventricles, great vessels, right coronary, left main, circumflex, LAD with
      diagonal and septal branches, fat along the grooves, wet muscle material. Clearly a model on a stand: no cadaver look, no gore.
    - One shared cardiac cycle driver (rate from F-040; the existing heartbeat clock and monitor stay in sync).
    - Patient states (FACTS rows required for each): (a) narrowing at rest: both hearts beat the same (F-065); (b) "climb the
      stairs" button: the rate rises; the healthy heart's supply rises, the grandfather's LAD territory cannot keep up — a
      supply overlay shows the shortfall and the patient card shows chest pain on effort; (c) after the Scene 3 blockage: the
      front wall supplied by the blocked LAD branch stops contracting while the rest beats, the heart visibly pumps less per beat
      (a "blood pushed per beat" gauge next to each heart, values from FACTS, labelled as a model); (d) after the Scene 4 stent:
      flow returns, but the part that died stays as pale scar that does not contract (honest outcome, timeline FN-33).
    - Interactions (aim + press only): select a heart; toggle the artery labels; toggle the supply overlay; "stairs";
      EXTRA: a cross-cut of the ventricles showing the thin, pale scar beside living muscle.
    - Options for the mesh, decided by cell-lookdev-artist with biomedical review: (a) procedural high-detail mesh in src/bio,
      (b) an openly licensed anatomical model with a licence row in docs/art/ASSETS.md. Wall motion is a deformation driven by
      the cycle driver, with a per-region contraction weight so one territory can stop moving.

U-5 STEP 4 OF THE TEACHER: FRAGMENTS AND THE TWO OUTCOMES. A short new step (or DEEPEN/EXTRA, the expert decides) after S3-05:
    on the cutaway, a fragment of clot / core debris breaks away and is carried downstream into a small branch, which it blocks
    (the muscle beyond it shown on the grandfather's heart); then the second outcome: a crack that heals and is built into the
    plaque, which grows by a step. Wording per corrections 4-5; FACTS rows; no new scary visuals.

U-6 SCENE 5 "BUILD THE MODEL" (teacher's step 5 and materials). Upgrade S5-01: instead of four cards, the student assembles the
    cutaway model in story order from pieces that match the classroom kit (wall = red yarn, cholesterol = yellow clay, white
    cells = foam, platelets = dried clay, red cells = red clay, plus fibrin threads), each placed by aim + press; each correct
    placement plays that step on the model. Then S5-02/S5-03 as now, framed as "Bat's advice for his grandfather"; the log ends
    with the prompt for the classroom task: write three prevention rules and advise someone at home.

U-7 THE 40-MINUTE PLAN (keep the headset cap: 28 min, hard 30; main route is 22.8 min today). The lesson-designer re-times
    SCENES B and H with the additions and pays for them with explicit cuts (candidates: still figure pages replaced by model
    checkpoints, shorter S0-05/S0-06 because the model room gives the context, EXTRA steps off the main route). Default class
    plan (Variant H, hybrid): 0-5 teacher's slide 1 hook and the question; 5-30 headset; 30-40 the teacher's step 5 in the room:
    groups explain the model, decide whether it can be prevented, write prevention rules (worksheet updated). Also document:
    a double-period version (the teacher's paper model + VR) and the station-rotation version with few headsets (the paper
    model is one station). Update the jury demo route (about 7 min) so it shows the cutaway and the two hearts (D-008).

U-8 A REAL-FEELING ENVIRONMENT. Scene 0 becomes a calm, realistic school anatomy room: soft daylight window, a table at seated
    height with the cutaway model, the two hearts on stands, the docked "nano capsule" (the existing cockpit) that the student
    enters by fade to go inside. Everything still (UI_RULES), PBR materials with baked contact shadows, no clutter that costs
    programs. Moving between the room and the inside is always a fade; the room is where the student returns after each scene.
    Look and school branding follow the sibling project ../VRbioMicroscopeDev (its lab room) where it fits; the owner confirms the
    school name/logo shown.

U-9 SOUND. Two heartbeats that can be compared (healthy vs patient; never alarming); a soft flow sound for the cutaway that
    changes through the narrowing and stops at the blockage; placement sounds for "build the model".

======================================================================================================================
D. CONSTRAINTS THAT DO NOT CHANGE
======================================================================================================================
- FACTS overrides this prompt's wording; no student-facing number or claim without a FACTS row and expert sign-off; strings
  only from SCRIPT; exaggerations labelled; no cell-free band; heartbeat carried by sound and the monitor as now.
- Comfort: everything in the room is still except the slow blood inside the model and the beating hearts, both small in the
  view; check against UI_RULES RC-05/RC-06 and the calm view; no vignette, no hand tracking, aim-press-hold only.
- Budget D-016: programs_total 40, geometry and textures per PERF_BUDGET. New exhibits share programs (fog-amount uniform,
  instance colour). If the plan cannot fit, quest-render-engineer proposes a budget change as a decision before building.
- Exit, skip and calm view always present; steps complete only by deliberate actions.
- Git: dev only, release/* branch for the owner, every push needs the owner's OK, never main. Checkpoint protocol as usual.

======================================================================================================================
E. HOW TO RUN IT (task T-007, waves like T-006)
======================================================================================================================
Wave A — documents (parallel, disjoint files):
  biomedical-content-expert: corrections table (part B) with sources; new FACTS rows (grandfather's age, LDL size vs red
    cell reuse, cutaway enlargement N, flow through a narrowing, wall motion and output after an anterior LAD blockage,
    healthy output range, effort vs rest supply, microembolism, healed plaque, scar); SCRIPT rewrite for Bat and all new rows;
    GLOSSARY terms (эмбол, титэм судас нарийсал, etc.).
  realism-researcher: R-report "cutaway and heart references" — how medical illustration shows lengthwise artery sections, heart
    anatomy and wall motion references, openly licensed heart models with licences, Quest-friendly techniques for a beating mesh.
  lesson-designer: SCENES revision (mapping table U-2, new steps, timing, cuts, routes, jury demo), teacher guide (hybrid plan,
    corrections explained, physical-model link), worksheet with the prevention-rules task.
  cell-lookdev-artist: ART_BIBLE additions (model room, cutaway, hearts, scar, magnifier lens).
  quest-render-engineer: budget plan for the room, cutaway and two hearts within D-016.
  xr-interaction-engineer: comfort and reach review of the room layout, magnifier and heart controls; UI_RULES additions.
  sound-designer: SOUND_LIST additions.
  → GATE U1: a 10-line summary for the owner (story change, mapping table, corrections, cuts, budget). Under D-008 continue
    with Wave B unless the owner objects; record what was presented.
Wave B — build (parallel by owner directory, each with a dev scene like Phase 2/3): artist (room, cutaway geometry and
  materials, heart mesh and regions), hemodynamics-sim-engineer (cutaway flow states, narrowing flow, fragment transport,
  cardiac cycle driver and per-region contraction), xr-interaction-engineer (magnifier, heart controls, room↔capsule fades),
  lesson-designer (steps, build-the-model game, routes), sound-designer.
Wave C — integration and review: qa-verifier (check, audits incl. new assertions: model enlargement label present, true-size
  toggle, magnifier opens, heart regions stop/start per state, every new step reachable and skippable, total timing), bio visual
  review of every new view next to its references, render review, new device checks (cutaway legibility from the seat, heart
  realism at stand distance, comfort with the moving blood in the model, wall-motion difference visible), then a release branch
  for the owner to merge.

Report to the owner in short plain language after each wave: what changed, evidence, what is next. START with Wave A.
```

---

## Notes for the owner

- This file does not replace `MASTER_PROMPT.md`; it adds Update 01 on top of it.
- The teacher's pictures are copyrighted stock images, so the prompt keeps them out of the public repository and uses them as references only.
- Part B lists where the slides simplify the science. The VR follows the corrected version, and the teacher guide explains each point so it can be discussed with the teacher.
