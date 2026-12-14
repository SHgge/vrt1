# DECISIONS (append-only ADR log)

Rules: never edit or delete an entry. To change a decision, append a new one that says `Supersedes D-xxx`.
Only the owner makes decisions; agents record them here (main session only) and cite the ID in task files and commits.
Entry format: ID + title, Date, Decision, Why, Consequences. Keep each entry under ~10 lines.
D-001..D-004 were made by the owner in `AGENTS.md` and `MASTER_PROMPT.md` before Phase 0 and are recorded here from those files.

## D-001 Work on the local `dev` branch; the owner merges releases

Date: 2026-12-03
Decision: All work happens on the local `dev` branch in small commits. `main` is never committed to or pushed by an agent.
A release is a `release/*` branch that the OWNER merges into `main`. Any `git push` needs the owner's OK.
Why: `main` will auto-deploy to GitHub Pages, so any commit there goes live to students. Sessions end without warning, so small
commits on `dev` are the only reliable save point.
Consequences: `.claude/hooks/guard-main.sh` blocks commits on and pushes to `main`. The repository was created with `dev` as its
first branch; `main` does not exist until the owner creates it with the first release. Until the owner asks for a push, the only
copy of the work is this folder.

## D-002 The realism bar

Date: 2026-12-03
Decision: A view counts as realistic only when all three hold: (1) scientifically true - shapes, size ratios, count ratios,
positions and behaviours match `docs/content/FACTS.md`, every claim sourced and signed off by `biomedical-content-expert`,
deliberate exaggerations labelled on screen, scale and time scaling always displayed; (2) looks like the real thing next to the
reference images in `docs/art/ART_BIBLE.md`; (3) runs within `docs/agent/PERF_BUDGET.md` on a Quest 3S (90 fps goal, 72 floor)
and is comfortable for a seated 13-15-year-old for the whole VR part.
Why: A beautiful view that teaches something false fails; a correct view that drops frames fails.
Consequences: If realism and frame rate conflict: keep the science, keep the frame rate, simplify the look, and tell the owner
what was traded. Every deliverable is reviewed against the three points. `biomedical-content-expert` holds a veto on science.

## D-003 Language rule

Date: 2026-12-03
Decision: Every student-facing string (app text, narration, worksheet) is Mongolian Cyrillic, uses terms from
`docs/content/GLOSSARY.md`, comes from `docs/content/SCRIPT.md`, and contains no emoji. Everything else - code, comments, docs,
agent files, commit messages - is English. Agents reply to the owner in the language the owner writes in.
Why: Students read Mongolian; agents work most reliably from English instructions; emoji rendered as empty boxes on the Quest
(VR BioLab DC-016).
Consequences: The audit assertion `no-emoji-in-strings` checks `src/lesson/strings.js`. Unlike VR BioLab there are no mandatory
`MN:` lines or `.mn.md` mirrors of agent documents; a Mongolian version of an owner-facing document (as `docs/CONCEPT.mn.md`)
is written when the owner asks for it.

## D-004 Scope gate

Date: 2026-12-03
Decision: Research, docs, tooling and agent work may be done autonomously. Implementing anything in `src/` beyond the Phase 0
shell requires the owner's choice (a decision `D-xxx`) or an approved phase in `docs/agent/PLAN.md`. Agents stop at every GATE
in `MASTER_PROMPT.md`, present in about 10 lines and wait.
Why: The owner steers what students will see; quota should go to the work the owner values most.
Consequences: Nothing of the lesson (artery, cells, steps) is built before Gate 1 approves facts, script, art direction and
budget. Allowed in `src/` before that: the shell and dev-only helpers that are inert without URL parameters.

## D-005 GitHub repository

Date: 2026-12-03
Decision: The lesson's repository is `https://github.com/SHgge/vrt1` (created by the owner; public; account `SHgge`). It is
the `origin` remote of this working copy.
Why: Owner's answer to BACKLOG Q-03 at GATE 0 ("repo created").
Consequences: The repository is public: everything pushed (code, docs, commit author e-mail) is readable by anyone. The owner
created it WITH an initial commit, so `origin/main` already exists (85c90c6, only `README.md`) and shares no history with
`dev`; the first release therefore cannot be "create main from release/0-shell" - see `docs/agent/DELIVERY.md` step 6. Pages
is already switched on (source not yet checked). A push still needs the owner's OK each time until the owner says otherwise
(D-001). The Pages sub-path will be `/vrt1/`.

## D-006 GATE 0 passed: Phase 1 approved

Date: 2026-12-03
Decision: The owner approved Phase 1 ("phase 1 ehlvvl"): research tracks R1-R7, then the content lock (FACTS, GLOSSARY,
SCRIPT, art bible, performance budget, UI rules, scene timing, sound list, simulation design note), then review and GATE 1,
as planned in `docs/agent/PLAN.md`.
Why: GATE 0 of `MASTER_PROMPT.md`; the Phase 0 shell passed its independent review (PASS-WITH-DEVICE-CHECK).
Consequences: Phase 1 produces documents only; nothing in `src/` changes before GATE 1 (D-004). The approval does not answer
questions Q-01, Q-02, Q-04..Q-07 of `docs/agent/BACKLOG.md`: Phase 1 works with their recommended defaults (design for one
headset per student with a short route for station rotation; narrative kept; a teacher and a physician review before GATE 1
closes) and asks the owner one at a time. Device checks DC-001..DC-013 stay pending and unverified.

## D-007 Audience and date: grades 8-9, taught in January 2027

Date: 2026-12-03
Decision: The lesson is for grade 8 to grade 9 students and will be taught in January 2027 (owner's answer to BACKLOG Q-02:
"8-aas 9-r angid, 1 sard zaana"). The exact day is not fixed yet.
Why: Owner's answer during Phase 1.
Consequences: Content must be readable by a grade 8 student and still serve grade 9 outcomes (R6 covers both grades). From
2026-12-03 there are about 4 to 8 weeks to the class, and the pilot must happen at least one week before it
(`docs/CONCEPT.md`, `docs/agent/DELIVERY.md`). The schedule is tight: Phase 1 is kept short (research batches, then the
content lock), the owner's device checks and gate answers are on the critical path, and if time runs out the scope is cut by
scene (the short route), never by lowering scientific accuracy or frame rate (D-002). The main session proposes dated
milestones once the exact day is known.

## D-008 Purpose: a competition entry; agents take defaults instead of asking

Date: 2026-12-03
Decision: The lesson is being built to enter a competition (owner: "we just need to build it, we are going to enter a
competition"). The exact class day does not matter to the owner and is not asked again. Agents do not ask the owner planning
or scheduling questions, or any question that does not block the work: they take the recommended default, record it, and
continue.
Why: Owner's answer when asked for the exact day in January (after D-007).
Consequences: Open questions Q-01, Q-04, Q-05, Q-06, Q-07 are closed with their recommended defaults (BACKLOG) unless the
owner says otherwise. The owner is still asked for: every `git push`, anything touching `main`, discarding work, and the gates
of `MASTER_PROMPT.md` (GATE 1 next) - those are the owner's own rules. Unknown and not chased: the competition's deadline and
judging criteria; if the owner mentions them, record them here. Main-session reading (not stated by the owner): a convincing,
polished, scientifically correct demo matters more than classroom logistics, so within Phase 1 research R5 (comparable
products) gains weight and R7 (classroom delivery) loses some. D-002 (realism bar) is unchanged.

## D-009 Design defaults from the research are taken without asking; the owner approves them at GATE 1

Date: 2026-12-03
By: main session under D-008 (not an owner statement).
Decision: Every "decision needed from the owner" that a fact-checked research report raises is closed with its recommended
option and listed in `docs/agent/BACKLOG.md` (Q-08 onward) with what finally settles it (GATE 1, a device check, the pilot).
Wave B documents (FACTS, SCRIPT, art bible, UI rules, budget) are written against these defaults.
Why: D-008 forbids non-blocking questions; Wave B cannot be written without a choice for each item.
Consequences: None of these is an owner decision yet. GATE 1 presents the list; anything the owner changes there is a
change request against the Wave B documents. Provisional values that only a headset can settle (slow-motion factor near the
seat, density headroom, legibility) are marked provisional in the documents and queued in `docs/agent/DEVICE_CHECKS.md`.

## D-010 Comfort rules of AGENTS.md follow the fact-checked research (fade only, no vignette, calm view, no remote teacher control)

Date: 2026-12-03
By: main session under D-008 / D-009 (not an owner statement; presented at GATE 1).
Decision: The "Comfort and classroom rules" of `AGENTS.md` were reworded to agree with `docs/agent/UI_RULES.md` (from R4,
fact-checked): scale and scene changes are world fades only (the old text allowed "a scale transition", which reads as a
visible zoom); moving cells are slow and sparse in front of a stationary wall instead of "fast content in the periphery";
no comfort vignette; "Calm view" joins the always-present controls; remote teacher control is not promised (there is no
server): link presets, spoken commands and a long-press teacher page replace it. The lesson length in "What this is" is 40
minutes (ministry order A/491, R6), at most 30 in the headset; the curriculum objective is grade 9.
Why: R4 found the still cockpit AND the still wall both matter, found no support for peripheral fast motion, and R7 / the
scene list showed remote control needs a server the project does not have. Agents read AGENTS.md first, so a stale rule
there would be built.
Consequences: `docs/CONCEPT.md` and `docs/CONCEPT.mn.md` (scene 0 wording, "teacher can skip remotely", the vignette line)
are brought in line in T-004 step 10. The agent files for the simulation, interaction, QA and biomedical roles were
already updated (a140c24, 2feda4d). If the owner rejects any of this at GATE 1, UI_RULES and AGENTS.md change together.


## D-011 Phase 1 closing defaults: measured headset density, calm states, monitor, strip, jury demo length

Date: 2026-12-03
By: main session under D-008 / D-009 (not an owner statement; presented at GATE 1).
Decision: The last cross-document conflicts of Phase 1 were settled by these defaults, written into the owning documents:
(1) the design eye stands 1.20 m above the wall (UI_RULES UI-17), the worked wall of Scenes 2-3 4.2-6.1 m away; S1,
ART_BIBLE and SCENES follow. (2) Every pixel figure uses the headset's measured 15.2 px per degree horizontally and 13.3
vertically (PERF_BUDGET G.0, DC-014), not R3's 18.3; UI_RULES raised the smallest text to 1.2 degrees, the ray to 4 mm and
set a line width of at least 0.15 degree; body text stays 1.6 degrees with no margin until DC-UI-01 decides (fallback body
1.8 or framebuffer scale 1.1). (3) Instruments carry no words; the "heartbeat at real speed" statement is a strip note.
(4) Calm states (calm view, pauses, menu, teacher page, system panels) silence the heartbeat and draw the monitor PAUSED
(pause mark, never a flat line); the diagram version S3-91 is not a calm state (heartbeat on, monitor LIVE). The monitor's
moving reading is called the "needle". (5) The calm panel may hold 4 lines and, during Scene 3, two buttons. (6) Label
strip 1,280 x 128 with mipmaps; row 1 fits 36 of 36 at worst-case values, enforced by a build-time `audit:strip-fit`.
(7) The jury demo is about 6 minutes and includes the S3-01 warning; a 5-minute form (`route=demo5`) drops Scene 4.
(8) Performance: P50 stays the guaranteed tier; P100 is the design target, confirmed if DC-020 stage A7 holds validly
(PERF_BUDGET G.0a); the true-density step S1-07 uses its picture form until then.
Update 2026-12-03 17:18 (DC-020 on the headset, PERF_BUDGET G.0b): A7 held validly, so P100 is the default tier
(P50 first fallback, P25 floor; N about 310 / 520); S1-07 shows the full true-density shell at P100 and P50 and the
picture form at P25; the reduced shell is withdrawn (gaps at a 0.15 m head offset fail F-148); the picture's foot prints
drawn size over real size (about 8,800x).
Why: each pair of documents disagreed and D-008 asks for defaults, not questions; each default follows the measured or
fact-checked source (headset reports, FACTS, R4).
Consequences: SCRIPT, GLOSSARY, FACTS, ART_BIBLE, S1 and PERF_BUDGET were updated by their owners in T-004 step 10. If
the owner rejects one at GATE 1, the named owning document changes first and the others follow.

## D-012 GATE 1 passed: Phase 1 approved, Phase 2 (vertical slice) opened

Date: 2026-12-03 (owner's reply after the GATE 1 presentation: "urgeljilj baina uu zogsson uu / continue").
By: owner. The main session read "continue" as approval of GATE 1 as presented in `docs/agent/GATE1.md`, and said so
in its reply; the owner may still change any item.
Decision: facts, script, art direction and budget are approved; the defaults D-009, D-010 and D-011 stand; FACTS
overrides the MASTER_PROMPT Phase 2 wording (no cell-free band, no rolling on a wall without a deposit, mild near-wall
platelet excess, steady flow near the seat, heartbeat on the monitor). Not decided by the owner, so the defaults hold:
agent review of the Mongolian text until a teacher and a physician are named (a teacher read before the pilot remains
recommended); jury demo 6 minutes (`demo5` kept); no push of `dev` (each push still needs its own OK).
Consequences: D-004's limit ends; Phase 2 builds Scene 0 + Scene 1 in `src/` (task T-005) to the approved documents,
then GATE 2 on the headset.

## D-013 Phase 3 starts in parallel before GATE 2, at the owner's request

Date: 2026-12-04 09:34 +0800
By: owner ("bvten ajiliig hurdasgah ... ajliig zeregtsee yvuulj hurdasgah heregtei baina": speed the whole work up
by running it in parallel).
Decision: Phase 3 (Scenes 2-5 and the debrief) starts now on `dev`, alongside the owner's headset test of the Phase 2
slice, instead of after GATE 2. Work is split by owner directory across all four scenes (task T-006), then integrated
scene by scene. The published demo (GitHub Pages from `main`, PR #1) is not touched: nothing reaches `main` until the
owner merges a new release.
Why: the owner asked for speed; the Phase 2 pattern (owners in parallel, each with a dev scene, then integration)
worked.
Risk accepted: the slice's quality and comfort bar is not yet confirmed on the headset (DC-021, DC-022, GATE 2); a
finding there may require changes in Phase 3 work too.

## D-014 Defaults for the open decisions of the QA preview review (M-3, M-6)

Date: 2026-12-04 16:29 +0800
By: main session under D-008 (competition entry: take defaults, do not ask non-blocking questions).
Decision: (1) M-3: `S2-04.fbr.2` is shown as a caption with its button instead of a full page, so the cell it names stays
visible; the text is unchanged (no content change, no new review needed). (2) M-6: the jury demo is not cut further now;
SCENES B.4 is re-timed to the measured driver times (route=demo about 7 min) and the strict 5-minute form (demo5) is
withdrawn as a promise; it stays available as a route. The other decisions of the review (m-5, m-6, m-10, m-11, m-20)
wait for the next fix round.
Why: both choices change no science and no student text, and they are the smallest safe changes before GATE 3.

## D-015 Defaults for fix round 2 (S2-07 card line form, pause preset)

Date: 2026-12-05 01:20 +0800
By: main session under D-008.
Decision: (1) The S2-07 tobacco card shows SCRIPT row S2-07.card.1 on one line («Тамхи татах»), same words, for the
3-line card limit; biomedical-content-expert confirms the line form at its next review. (2) The link preset
`pause=60|45|0` (default 60) sets the calm-pause length; "continue" appears at length minus 15 s (60 -> 45 s as in
C1-01; 0 -> at once). (3) strip-fit reads the strip's own row limits (normal / tight / tightest, 0.25 degree icon gap);
UI_RULES J.10 ruling 1 gets that line at the next UI rules edit.
Why: layout-only choices, no new text and no science change.

## D-016 Program and geometry budget (render review 2026-12-05)

Date: 2026-12-05 02:10 +0800
By: main session under D-008.
Decision: keep `programs_total` 40 and reach it with the render review's plan (L-1..L-4 by the lesson-designer, the
fog-amount uniform R-1 / R-2 by quest-render-engineer then cell-lookdev-artist); no budget raise unless the plan fails.
The per-state geometry row of PERF_BUDGET D.5 becomes "geometry in use in that state" (the resident total keeps its
16 MiB ceiling); quest-render-engineer edits PERF_BUDGET and perf.sh accordingly. Texture sharing (one wall paving
per kind, smear 1024, angio overlay POT) is approved, the look signed off by cell-lookdev-artist.
Why: frame cost is unaffected; the plan reaches the budget without raising it; the geometry row measured the wrong thing.

## D-017 Timing overruns after the fix rounds (QA recheck m-11, n-4)

Date: 2026-12-05 03:08 +0800
By: main session under D-008.
Decision: Scene 3 at 242.3 s for 240, S2-04 at 72.9 s for 70 and C2-01 at 77.9 s for 60 (model seconds of the
scripted driver) are accepted for now; nothing is cut. The class stopwatch run on the headset (DC-T6-11) decides
whether a cut is needed. Main route total 1,367 model s (22.8 min) stays inside the 25-minute headset budget.
Why: the overruns are 1-30 % of single blocks, the lesson total fits, and cutting would change student text.

## D-018 Update 01: follow the school's biology lesson; cutaway artery model; two hearts

Date: 2026-12-05 14:10 +0800
By: the owner (change request `MASTER_PROMPT_UPDATE_01.md`, after the biology teacher's feedback).
Decision: the VR lesson follows the story, flow and five-step order of the school teacher's presentation (12.pptx):
the patient Dorj becomes Bat (grade 9) and his grandfather with coronary narrowing; the teacher's five steps become the
spine of the scenes (mapping table in SCENES). Three additions: (1) a lengthwise cutaway LAD model with flowing,
enlarged-and-labelled cells, a true-size toggle, a magnifier into the cell scale and states from healthy to stent;
(2) two beating hearts (healthy and the grandfather's) with rest / effort / blockage / scar states (BACKLOG H-22
promoted); (3) a calm school anatomy room as Scene 0 and the room the student returns to, plus Scene 5 "build the
model" matching the classroom kit. Science corrections of the slides (Update 01 part B) are applied in the lesson and
explained respectfully in the teacher guide. Headset cap 28 min (hard 30) unchanged; additions paid by explicit cuts.
Runs as task T-007 on dev in parallel (like D-013); the teacher's pictures are stock images, used as references only,
kept in `.claude/state/teacher-ppt/` (gitignored), never committed. Everything else (D-002, FACTS over prose, comfort,
D-016 budget, git rules) stands.
Why: the owner wants the VR lesson to match what the teacher teaches without VR, so students who did the paper model
recognise each step, and wants the macro view (cutaway, hearts) the teacher's pictures show.

## D-019 School logo in the model room

Date: 2026-12-05 14:12 +0800
By: the owner ("logo oruul", answering the U-8 question of D-018).
Decision: the model room shows the school identity of the sibling project VR BioLab: the "OctoLearn London School"
logo (`src/assets/brand/octolearn-london-school.jpeg`, copied unchanged from
`../VRbioMicroscopeDev/src/assets/octolearnlondon.jpeg`, 1182x1180, 39 KB) as a framed wall poster, as in the BioLab
room. Licence row in docs/art/ASSETS.md: the owner's own school identity, used with the owner's permission (not CC0;
do not reuse outside this project). The logo is decoration only: no student-facing text depends on it, it stays
still and it is bundled locally. Placement and frame are set by cell-lookdev-artist (look) and xr-interaction-engineer
(layout); texture size counts in PERF_BUDGET (downscale to 512 px if the budget asks).
Why: the owner wants the room to carry the school's identity like the BioLab room.

## D-020 Room layout rulings (xr review U01, 2026-12-05)

Date: 2026-12-05 14:26 +0800 (commit time of 9eece5f)
By: main session under D-008.
Decision: (1) The student stays seated in the docked capsule; the room is the world outside the glass; room <-> inside
are ordinary world fades (docs/reviews/xr-2026-12-05-U01-room-layout.md item 1). (2) The slow swirl after the narrowing
of the cutaway (1.55 m, about 4 degrees; RC-07 asks 5 m or more) is shown ONLY inside the magnifier lens (a screen under
UI-04) until DC-UI-29 passes on the headset; then it may be allowed on the model as a small exhibit detail by a new
decision. (3) D-019 addendum: the school logo is a brand picture, not student text; UI-37 (Cyrillic-only student text)
does not apply to the Latin letters inside the logo image.
Why: (1) one seat, no full fades; (2) the conservative reading of the comfort rule until the headset decides;
(3) the logo is an image of a name, not a line the student must read.

## D-021 Update 01 render plan (render review U01, 2026-12-05)

Date: 2026-12-05 14:26 +0800 (commit time of 4a689a9)
By: main session under D-008.
Decision: (1) `programs_total` stays 40 (P-3); Wave B must meet the review's reuse conditions C1-C4 (cutaway on the
generalised treatment-model shader with fog, opaque mark-3 smear, model cells on the existing cell programs through
uniforms only with the narrowing as a uniform-gated branch, Scene 4 exhibits fogged so Scene4_ExhibitGlass goes);
`Bio_HeartModel` is the only new program. (2) Magnifier = barrel lens drawn in the normal eye passes (P-2); no
render-to-texture, no stencil. (3) JS size E.1 (P-1): in Wave B take the three cheap levers first (shared modules once,
quantised shell table, font subset) and measure; a limit raise or the procedural controller handle is decided only
after that measurement.
Why: the plan fits the budget with one program spare; the lens adds no view; the size levers cost no feature.

## D-022 Heart model licence and route (R11, art K.3.9)

Date: 2026-12-05 14:36 +0800 (commit time of 491270e)
By: main session under D-008.
Decision: hearts are procedural (src/bio) first; an openly licensed body mesh is allowed only under CC0, public domain
or CC BY (R11 candidate C, Sketchfab "Realistic Human Heart", CC BY 4.0, 22.5 k triangles, after a biomedical anatomy
review), with our own coronary tubes. No share-alike (CC BY-SA) and no NC / ND files; the Dundee CC BY-SA model is a
look-only reference. Beating = one vertex-shader deformation with territory weights in vertex colour (R11 item 5).
The magnifier form (D-021 barrel lens vs R11 "lens chamber", both drawn in the normal eye passes) is settled by
quest-render-engineer in Wave B; neither may use a render target or a stencil.
Why: keeps the public repository free of share-alike obligations; both lens forms fit PERF_BUDGET rows 9 and 18.

## D-023 Grandfather's age and the narrowing degree (bio U01 open questions 1-2)

Date: 2026-12-05 14:39 +0800 (commit time of afe2f66)
By: main session under D-008 (the owner may overrule at GATE U1).
Decision: (1) Bat's grandfather is 65 (F-183); the age dial runs 15 -> 65 in five 10-year runs; F-153 and the S1 F.2
burden profile follow (owners update them in round 2). (2) Option B of FACTS F-187: one plaque whose narrowest point is
about 70-80 % narrowed in diameter at "today"; the cell-scale Scenes 2-3 stay at the plaque's edge; the cutaway, the
end ring and the S2 map show the narrowest point. (3) Until round 2 confirms N, F-185 governs the cutaway: model 40x,
drawn cells 20 times too large, about 1,000x slower; xr and art adapt the model size to it.
Why: chest pain on effort needs a tight narrowing (F-187); one plaque keeps one story; 65 is a plausible grandfather age
with a sourced average.

## D-024 Lesson-designer U01 defaults (SCENES part U)

Date: 2026-12-05 14:57 +0800 (commit time of e8c3889)
By: main session under D-008 (the owner may overrule at GATE U1).
Decision: (1) SCENES part U is the plan for Wave B: new steps S0-07, S0-09, S2-11, S3-11, S3-12 (DEEPEN, pending bio),
S4-10 (EXTRA), S5-05; retired S2-05, S2-06, S2-07 (as a Scene 2 step), S5-01; cuts C-1..C-7; main design 1,520 s.
(2) S5-05 "build the model" = one press per piece (65 s); xr's choose-then-place is not used. (3) The cutaway is also
the Scene 4 model; F-155 and S4-04.cap.0 follow the cutaway's 40x (bio round 2). (4) Variant H ends the headset part at
about 30:20; the teacher guide says so. (5) Jury demo about 7:11 counts as "about 7 minutes" (D-008).
Why: keeps the main route inside the 28-minute cap with 160 s slack and one model for Scenes 2-4.

## D-025 Bio round 2 rulings adopted (docs/reviews/bio-2026-12-05-U01-round2.md)

Date: 2026-12-05 15:19 +0800 (commit time of 26a9c87)
By: main session under D-008 (the owner may overrule at GATE U1).
Decision: (1) S3-12 (teacher's step 4: fragment and healed crack) is MAIN; the pace keeper loses 30 s it could drop.
(2) Cutaway 40x with a 10 mm plaque (7-8 mm core) in the 15 mm window; N about 43 computed by the build for the 1.55 m
distance (supersedes N=20 of D-023 item 3); the magnifier states its own computed magnification (about 3,000x), its own
slow-motion factor, 1/N and a scale bar. (3) The worksheet homework keeps the F-170 percentages, labelled, with the
alternative data set offered. (4) Stairs: both hearts and the monitor go to 100 per minute, the only rate change in the
lesson. (5) The cutaway flow sound does not change with the narrowing; inside the lens the speed parameter may follow
the drawn cells; swirl stays 0. (6) No Update 01 release to main before at least the teacher has read the 71 new and 3
changed SCRIPT rows (the physician's read of the 21 listed rows follows when available).
Why: the expert's rulings, which hold a veto on science; (6) because no human has read the Update 01 text yet.

## D-026 Magnifier form and Wave B start

Date: 2026-12-05 15:33 +0800 (commit time of f519d4e)
By: main session under D-008 (GATE U1 given 15:5x; the owner did not object).
Decision: (1) The magnifier is the barrel lens drawn in the normal eye passes (render review P-2 default, D-021);
the "lens chamber" of R11 is the fallback if the barrel fails the look or the cost. (2) Wave B of T-007 starts:
Wave B1 = each owner builds its Update 01 parts in its own directory with a dev scene `src/dev/scene-u01-<owner>.js`
and an API note `docs/agent/tasks/T-007-api-<owner>.md`; Wave B2 = the lesson-designer composes the room, the new steps
and the routes from those APIs. The live site is untouched until a release after the teacher's read (D-025 item 6).
Why: one lens form keeps art, render and xr building the same thing; the T-006 wave pattern worked.

## D-027 JS size: font subset and re-derived student limit (render B1, P-1)

Date: 2026-12-05 16:01 +0800 (commit time of 56c50ca)
By: main session under D-008.
Decision: apply the font subset (lever 3 of D-021; exact pyftsubset command in docs/agent/tasks/T-007-api-render.md
section 4; every character in src and SCRIPT covered, advance widths unchanged) in Wave B2 by the lesson-designer;
once applied, quest-render-engineer re-derives `student_js_bytes` to 1,460,000 and its gzip limit to 440,000 from the
unchanged `headset_path_bytes` 2,000,000. The headset download limit does not rise; the procedural controller handle
(lever c) stays unused. The font subset must re-run whenever SCRIPT gains new characters (qa-verifier adds a check).
Why: measured B1 numbers put Scenes 2-5 on the student path at 4.6 kB under the old student limit; the subset leaves
175 kB of headset path without changing download time.

## D-028 Blender heart experiment (owner approved)

Date: 2026-12-05 16:38 +0800
By: the owner ("blender-eer hiih sanalyg zovshoorloo", approving the Blender heart proposal of session
vrtosolheartattack-02, fa78ee9).
Decision: run experiment E-001 "Blender heart vs procedural heart". The heart is modelled by a Python script run in
headless Blender (`/Applications/Blender.app/Contents/MacOS/Blender -b -P tools/blender/heart.py`, Blender 5.3), kept
in the repository so any session can rebuild it; no Blender MCP connection and no downloaded models or textures (the
result is a project-made asset, licence row in docs/art/ASSETS.md). Output: one GLB (at most 20 k triangles, plain or
KHR_mesh_quantization, no decoder that adds JS) with territory weights baked into vertex colour in the layout of
src/bio/heart-model.js, drawn by the same Bio_HeartModel program. The winner is chosen from a side-by-side sheet by
cell-lookdev-artist and biomedical-content-expert (K.3.9 criteria, bio's 8-item list); if the Blender heart wins it
replaces the procedural one and this decision amends D-022 (procedural first). A room bake in Blender is a later,
separate experiment.
Why: the procedural hearts read as stylised (seat capture 0bd6b51); a sculpted mesh made in Blender from our own
script can look more real while staying inside the program and triangle budget and free of licence obligations.

## D-029 Heart realism pass E-002 (owner: "not much different from the code heart; more research, more realism")

Date: 2026-12-05 18:58 +0800
By: the owner (after looking at the E-001 sheets).
Decision: the E-001 Blender heart is not yet good enough. Run (1) research report R12 "what makes a heart look real"
(photographs of real hearts and high-end anatomical models and medical renders as LOOK-ONLY references; surface,
fat, vessels, sheen, colour ranges; Quest-feasible techniques), and (2) experiment E-002: a high-poly sculpt built by
the headless Blender script (multires / displacement / remesh, millions of faces) baked onto the 20 k low-poly heart
as normal, AO / cavity and albedo maps (and a roughness or sheen mask), drawn by the same Bio_HeartModel program
with texture uniforms (no new program). Target look: a real human heart surface (wet visceral pericardium sheen,
lobulated epicardial fat, raised coronaries with real colour, great vessels with wall thickness), shown as a clean
specimen-quality model on a stand: no blood, no gore, no cadaver greying. Budget: textures inside PERF_BUDGET (at
most about 2 x 1024^2 or one 2048^2 atlas, KTX2 not required), GLB + maps inside E.1 (normals at load). Bio reviews
the anatomy; art and bio judge from side-by-side sheets with R12's references; the owner decides on the sheets.
Why: geometry alone does not carry the surface detail that makes tissue read as real; baked maps do, at fixed cost.

## D-030 E-002 defaults from R12 (heart realism)

Date: 2026-12-05 19:36 +0800
By: main session under D-008 (the owner judges the E-002 sheets; bio confirms items 1-3 in its E-002 review).
Decision: (1) Fat amount: a typical adult heart like reference R-A1 (thick lobulated yellow fat in the grooves, broad
lobules over the RV, LAD partly buried), not lean and not obese. (2) Coronary arteries sunk 0.3-0.6 diameters into the
fat, less saturated red per R12; (3) surface veins ON in dark plum, never blue (labelled only in the teacher guide).
(4) Bytes: bake at 1024^2 but ship the maps at 512^2 unless the side-by-side shows a clear loss; the GLB drops stored
normals and quantizes (positions int16, vertex colours as normalized UNSIGNED_BYTE, UVs uint16; KHR_mesh_quantization,
no decoder); object-space normal map (no tangents). If the measured headset path still exceeds E.1's 2,000,000 B,
quest-render-engineer proposes the smallest change and the owner decides; the headset limit is not raised silently.
Why: R12 ranks fat and wet specular as the largest realism gaps; the byte limits keep the classroom download unchanged.

## D-031 Six-mark age dial (UI-68 exception)

Date: 2026-12-05 20:08 +0800
By: main session under D-008.
Decision: the age dial may carry six marks (15-65, D-023) as an exception to UI-68 (3 to 5 marks); budget 7 still holds
(about 1.9 degrees per label). Labels are laid out by `digitMarkAngles` (src/core/time-dials.js): six marks spread to
+-130.5 degrees, tightest label gap 14.6 px, ring gap 2.3 px; the five-mark dial is unchanged. The ring-to-label gap
stays 2 px until device check DC-043 says otherwise (then RING_GAP_PX 6). xr-interaction-engineer notes the exception
in UI_RULES at its next edit.
Why: the schedule needs six ages; the layout keeps them apart without shrinking digits below UI-30.

## D-032 Headset download limit 2.4 MB; heart improves further (owner, after the E-002 sheets)

Date: 2026-12-05 20:55 +0800
By: the owner (AskUserQuestion answers: "Илүү сайжруулах" for E-002; "Хязгаарыг 2.4 MB болгох" for the download limit).
Decision: (1) PERF_BUDGET `headset_path_bytes` 2,000,000 -> 2,400,000 B (mirror in src/render/budget.js); the E-001
GLB (src/assets/models/heart-u01.glb, 390,448 B) is removed from the repository with its references (the owner's
chosen option included it). (2) E-002 is the base, but the owner wants it improved further before adoption: next
pass E-003 (cell-lookdev-artist), guided by a bio review of E-002 and by the open items of E-002 (fat colour
calibration toward the sampled reference, fat edges less blotchy, R12 item-5 silhouette: flat diaphragmatic surface,
sharp acute margin, auricle shapes, great-vessel look), shown to the owner again as sheets.
Why: the owner judged E-002 better but not yet enough; +0.4 MB is about 3 s more per headset on a 1 Mbit/s link.

## D-033 Wave C fix-round rulings (QA 2264030, bio c870582)

Date: 2026-12-05 20:57 +0800
By: main session under D-008.
Decision: (1) QA m-4: UI-121 wins - the enlargement note (NOTE.note.30, NOTE.note.35 in the lens) is on the strip in
EVERY frame in which model cells are drawn; other notes take the remaining strip slot or wait. (2) Timing: the main
route without EXTRA must stay at or under 26:00 with S0-01 at 90 s; the jury demo is trimmed back to at most 7:30
(lesson-designer chooses the cuts, never S3-12 or the hearts / cutaway / magnifier moments). (3) «Бодит цус» (QA M-1)
is offered as a stand target at S0-09 (S0-09.fbr.1) and as a free toggle in the room. (4) Free tools (QA m-3) are not
built in this round. (5) QA M-5 budget: quest-render-engineer writes D-027's student JS rows into D.5 re-derived from
the 2.4 MB ceiling and proposes the smallest change that keeps the release projection inside 2,400,000 B with the E-003
heart; the owner is asked only if no change fits. (6) The audio ramp fix stays; sound-designer re-trims the cues whose
levels moved (QA M-6) back to their design levels.
Why: honesty labels are a hard rule; the cap leaves slack only without EXTRA; the demo is the jury's first impression.

## D-034 E-003 heart goes into the lesson (owner)

Date: 2026-12-05 22:42 +0800
By: the owner ("tiim, hicheeld oruul", after the E-003 sheets).
Decision: the E-003 baked heart in the UPRIGHT anatomical pose (src/assets/models/heart-e003*, loaded by
createHeartModelsGLB in src/bio/heart-glb.js) replaces the procedural hearts in the model room for both hearts; this
amends D-022 (procedural first). The procedural heart stays only as a dev fallback. Follow-ups: xr re-checks the room
layout for the taller upright hearts (stand height, elevation, gap to the cutaway, seat sight lines, S0-04 target);
art replaces the visible rods with thin, nearly invisible mounts and fixes the vessel-fade stipple; bio reviews E-003;
ART_BIBLE X-28 / K.3.3 wording per art (veins dark red-plum, never blue).
Why: the owner judged E-003 good enough; the upright pose was the owner's own request.

## D-035 QA recheck rulings (2026-12-06)

Date: 2026-12-06 01:44 +0800
By: main session under D-008.
Decision: (1) r-2: the main route is 26:02 when the student presses the «Бодит цус» button as S0-09.cap.3 asks (25:56
on "next"); accepted - the 26:00 line is an internal margin inside the 28:00 headset cap; the class stopwatch (DC-033)
decides any cut. (2) MJ-1: the release projection must fit the student JS rows (1,600,000 / 505,000 gzip) without
raising them: first the import fixes QA found (room chunk off the sim barrel; magnifier without the placeholder lens),
then quest-render-engineer measures; only if still over does the owner get a choice. (3) r-5 (Cockpit_Sill at eye
1.35 / 1.6 in S0-01..02) is pre-existing and possibly an emulator artefact: DC-057 decides. (4) The ?preview=1&u01=1
link is PASS-WITH-DEVICE-CHECK.
Why: the cap holds; the byte fix is cheap and must come before any limit change.

## D-036 Update 02: simpler, closer, more alive (owner headset feedback 2026-12-07)

Date: 2026-12-07 18:29 +0800
By: the owner (headset test of Update 01 on the dev server; AskUserQuestion answers recorded below).
Owner feedback (paraphrased from Mongolian): the lesson is too complicated and drawn out, children may get bored; the
core message must be short and clear and show up close how the disease forms. Replace the table of models in the
room with a HUMAN BODY showing its anatomy, especially the vessels, with the heart beating and pumping blood. The school
logo goes to the bottom-right corner of the view and onto the far wall. The room becomes minimal, colourful and bright
but must not distract from the main objects or tire the children's eyes. The journey inside the vessel should be more
realistic, "as if you became one cell and travel" (or another idea).
Decision (owner's choices): (1) headset part 12-15 minutes (was ~26); one short line per step, fewer presses, more
"see it" than "read it"; the teacher's five steps stay the spine. (2) A life-size TRANSPARENT STANDING human body about
2 m in front of the seated student: arteries red, veins dark plum (never blue, F-010), the E-003 heart beating and
pumping glowing blood pulses through the vessels; zoom by fades body -> heart -> coronary artery. The cutaway and the
two-heart comparison are reused where they serve the short story. (3) "Ride as a red blood cell": the student sits
inside a cell-shaped pod and floats WITH the flow, slow, straight, 15-20 s per ride, pod frame always visible, Calm view
always works, no turns, no camera roll; this AMENDS the "no artificial locomotion / never a flight" rule of AGENTS.md
for these rides only, under limits xr-interaction-engineer writes into UI_RULES, and an adult headset test comes first.
(4) Logo: large on the far wall plus a small badge fixed to the pod / cockpit frame at the bottom-right of the view
(not head-locked). (5) Room: minimal, bright, soft colours, low contrast around the body so the body and heart lead.
Update 01 stays committed on dev as the base; nothing reaches main before the teacher's read (D-025 item 6).
Why: the owner's headset judgement: shorter, more visual, more alive keeps 13-15-year-olds engaged.

## D-037 Update 02 render rules (render review V02, V-D1..V-D5)

Date: 2026-12-07 22:29 +0800
By: main session under D-008.
Decision: adopt the render review's V-D1..V-D5: (1) the body skin is one alpha-blended front-face mesh on the one new
program Bio_GlassShell (fallbacks without a new program kept on file); (2) Wave B conditions for art, sim and xr as
written (vessel tree as a Bio_HeartModel band; ride = Ride_Root sliding past a still pod over a finite pre-built
stretch, no LOD edge nearer than 20 m, GPU-only, no uploads or redraws mid-ride, half population until the device check);
(3) controller colour PNGs written at 512^2 in Wave B (about -100 kB, no feature cost); (4) a route string filter (or
strings out of the main chunk) BEFORE any Update 02 line enters the string table (main chunk has 18 kB left);
(5) the vessel tree ships as a centreline table swept at load, not as mesh bytes. The 2.4 MB headset limit is not
raised; the Update 02 route builds only what it uses.
Why: keeps programs <= 40 and bytes inside the limits with margin; the ride's frame time is the main risk.

## D-038 Backdrop colour: Powder (owner)

Date: 2026-12-07 22:47 +0800
By: the owner, after a three-colour comparison page (sage #A7B9B1, stone #C9C1B6, powder #AEBFCC): "option 3".
Decision: the curved cove behind the body uses Backdrop Powder `#AEBFCC` (ART_BIBLE V.1.4) on the Update 02 route;
Sage stays the documented fallback. Art keeps it a soft grey-blue far from UI Cyan; the vein colour stays dark plum,
never blue (F-010), and the teacher guide keeps the note that textbook blue for veins is only a code, so the blue
backdrop is not read as "veins are blue". Mounts and cove gradient are re-tinted to match by cell-lookdev-artist.
Why: the owner's choice; contrast with the body rim and vessels stays inside the V.6 table (Powder 22/20/22; 18).

## D-039 Body shape from a MakeHuman CC0 base before Wave B (owner)

Date: 2026-12-07 22:54 +0800
By: the owner ("use 1 to make the body realistic first, then start 2").
Decision: before T-008 Wave B, run experiment E-004: the transparent body's shape comes from a MakeHuman-generated
human base mesh IF its licence is verified CC0 (or CC BY) for redistribution in this public repository; it is then
processed by a headless Blender script in tools/blender/ (neutral adult, no face detail, anatomically neutral, fitted
so the F-198..F-201 vessel tree and the E-003 heart sit inside it), with a licence row in docs/art/ASSETS.md and the
source files and their licence kept with it. If the licence is not verified, the body stays procedural (ART_BIBLE V.2).
The download is the only external asset allowed for this step. Wave B starts after E-004 (or in parallel for parts
that do not depend on the body: route string filter, controller PNGs, ride, pod).
Why: the owner wants the body to look like a real human; the procedural silhouette risks a mannequin look (~50 %).

## D-040 The heart stays in the body; SciePro-like in-situ look (owner)

Date: 2026-12-07 23:05 +0800
By: the owner (clarifying the scene flow; look reference: YouTube short "Watch as a Heart Attack unfolds!" by SciePro,
LOOK-ONLY, copyrighted, never copied or traced).
Decision: (1) the heart stays IN the transparent body, in place, for the whole story; there is no separate "large
heart" stage. The student first sees the body with a dense vascular tree (arteries red, veins dark plum - never blue,
F-010) around a beating heart in situ, faint translucent skin and rib outlines allowed as in the reference, and an ECG
trace on the monitor; then transitions (fades) move closer to the same in-body heart and into its LAD, where the
blockage forms. The blocked state shows on that in-body heart with the supply overlay, never an instant colour change
(F-189 / F-195); the scar only "months later". (2) This supersedes bio round 2 S-4 / ruling "large heart separate";
the biomedical-content-expert re-rules how the "what if" states appear on a body that is a generic model, not the
grandfather (label the body as a model; the story frame and NOTE.note.33 stay). (3) Art amends ART_BIBLE part V for
the denser in-situ look (vessel density, faint ribs, ECG) within the D-037 budget.
Why: the owner wants children to see the heart, its vessels and the flow where they really are, then how it blocks.

## D-041 MakeHuman CC0 inputs for the body (R13)

Date: 2026-12-07 23:09 +0800
By: main session under D-008 (R13 verdict: allowed with conditions).
Decision: E-004 builds the body from the MakeHuman hm08 base.obj + the six `<race>-<gender>-young` macro targets +
macro.json from mpfb2 commit 3dd4b202ab5c2f1ac47e391d89302e0258ca3803 (CC0 1.0), fetched by plain download and
COMMITTED (about 2.6 MB) with LICENSE.ASSETS.md and SHA-256 sums in tools/blender/makehuman/ (never in src/). Body =
neutral young adult, equal race and gender mix (generic, not Bat or the grandfather, bio V-16). Conditions from R13:
no CC-BY packs, no third-party or genitalia proxies, no MPFB / MakeHuman code copied (own parser in tools/blender/),
no MakeHuman name or logo as endorsement; helper vertices >= 13380 deleted; remesh / smooth the head (no face detail);
decimate to the Body_Shell budget. Only the derived GLB ships.
Why: verified CC0 inputs give a realistic adult shape; committing them guards against the unstable asset hosting.

## D-042 Ride root writer and streak factors (sim Wave B)

Date: 2026-12-08 02:39 +0800
By: main session under D-008 (bio reviews the values in Wave C).
Decision: (1) xr's src/core/ride.js is the ONLY writer of Ride_Root: it calls the sim's
`computeRideProfile(rideProfileInputs(n))` (K 2,200, M ~307,692, v 0.589 m/s, v/d 0.168 /s, 3 s smoothstep ramps,
rides 18/16/15 s) and after moving the root each frame calls `ride.followRoot(headWorld)`; the sim never moves the
root. (2) Flow-streak factors per level come from the sim's `streakTable()` with F-204 (10)-(11) as written (cap
10 deg/s, surge >= 2x, means true): L0 1, L1 0.51, L2 0.28, with V.note.15 at L1 and L2; art's body-flow.js adopts
streakTable() instead of its own factors. If bio prefers a weaker surge rule, it re-rules in Wave C.
Why: one writer per transform avoids double motion; the factors follow the sourced rules.

## D-043 Owner headset feedback on Update 02: panels must not cover the body; adult ride test link

Date: 2026-12-09 13:58 +0800
By: the owner (headset run of ?preview=1&u02=1): "pay attention to the captions; the caption panel blocks the view of
the heart and the body; is there no part where you travel inside the capsule through the blood?"
Decision: (1) On route V no caption or panel may cover the body, the in-body heart or its vessels at L0-L2: text moves
to the side of / below the body (caption layout at the side, full panels only at the side or after the view, never in
front of the body), lines stay short; UI_RULES part V is amended accordingly by xr-interaction-engineer.
(2) The ride stays gated for students (RIDE_MOTION_APPROVED = false, D-036 / UI-140..156), but a dev-only override
`ride=motion` (preview builds only, never in the student build) lets an ADULT run the real capsule motion now; the
owner may act as the adult tester for DC-UI-30. A recorded pass flips the student default.
Why: the owner saw the panels hide the very thing the step is about, and wants to experience the ride.

## D-044 Glass body 1.2 x more visible (owner)

Date: 2026-12-09 14:00 +0800
By: the owner ("the faded body is too transparent; make it 1.2 x clearer than now").
Decision: GLASS_LOOK facing and edge alphas x 1.2 for skin, lungs, kidneys, ribs, cartilage (src/bio/glass-shell.js);
same program, same draw ranges, so the blended-share limits are unchanged. The device check DC-UI-35 judges it.

## D-045 No capsule in the room; text panels farther away (owner)

Date: 2026-12-09 16:27 +0800
By: the owner ("while in the room, come out of the capsule and only look at the human body from outside; move all text
panels farther away in the same way").
Decision: (1) On route V at the body levels L0-L3 the pod hull (`createPodHull`, UI-149) is not drawn: the student stands
in the bright room and sees the body from outside. The pod appears only for the ride (L4), faded in with the ride's
world fade, and is gone again after it. The rest frame during level fades becomes the still room UI (floor, ECG
monitor, reading card, label strip, control bar), which never moves; the AGENTS.md "cockpit still and visible" rule
is met by that frame. The badge (UI-155) leaves the pod frame for a still place in the room (xr decides; not on the body).
(2) Every route V text panel (reading card, label strip, legend, test mark, monitor read-outs, control bar) stands
farther from the eye than now, at the SAME angular size (text height in degrees unchanged, so UI_RULES legibility rows
hold), so the panels feel less close; nothing may move in front of the body (D-043 still holds).
Why: the owner felt shut in by the capsule in the room and the panels too close.

## D-046 Experience first: less text, more looking and doing, a WOW ride, a contrasting backdrop (owner)

Date: 2026-12-09 17:05 +0800
By: the owner, after trying route V and showing it to ordinary users ("parts feel like a pptx; the flow sound and the
ride inside the vessel are too crude").
Decision: (1) Route V becomes experience first: far fewer text screens and multiple-choice steps; the student mostly
LOOKS and ACTS with the controller (aim, press, hold, steer). Text is a short line at most; quizzes and long
explanations move to the worksheet and the teacher. Target audience widened: any age must grasp "this is how a heart
attack forms" from what they see. (2) The glass body melts into the Powder #AEBFCC backdrop (D-038): the backdrop
changes to a colour the glass body stands out against (art proposes options with sheets; the owner picks; default the
art's recommendation). (3) The ride inside the vessel and the flow sound are the WOW moment and must look and sound like
high-end medical animation, not a diagram: real red-cell look and tumbling, depth haze, the wall, the pulse in the flow.
Why: user tests: the lesson reads like slides, the ride and sound look and sound crude; the owner wants people to gasp.

## D-047 The story is seen, not read: body -> moving approach to the heart -> real capsule ride -> lengthwise artery section; no question panels; no console ring (owner)

Date: 2026-12-09 18:08 +0800
By: the owner, answering the D-045 checks and the T-009 design ("is the ride really travelling in the blood, or does it
go a little and stop? Instead of many question text panels, just show from the side how the blockage, the rupture and
the narrowing of the vessel happen, like the video I sent: the vessel cut lengthwise and the blockage forming. Before
that, travel through the vessel in a capsule like a cell, then the screen changes and shows the lengthwise section
where the blockage is forming. From the transparent body, animate a moving transition to the heart, and the actions
happen there." And: "remove the console ring").
Decision:
(1) Route V flow: transparent body (L0) -> an animated, eased approach from the body to the heart and its coronary
    artery (replaces the L0 -> L1 -> L2 cut fades) -> the capsule ride is a REAL journey along the artery (continuous
    travel, not a short move and stop) -> a fade -> the LENGTHWISE section of the artery (the cutaway, seen from the
    side) where the student watches and drives plaque growth, narrowing, rupture, clot and blockage -> stent -> flow back.
(2) No question panels in the headset (the PV4 predict question goes too); text is a short line at most. Questions live
    in the worksheet.
(3) The console ring is removed at the room levels (DC-061 answered: it felt enclosing).
(4) Comfort (owner override of the AGENTS.md "never a flight, never a visible zoom" rule, for route V only): the
    approach and the ride move the WORLD, never the student's head frame; straight or gently curved paths, eased
    start and stop, slow constant speed, no roll and no turning of the view by itself, a still near frame (the UI layer)
    always visible, "Calm view" ends any motion at once with a fade, and a fade-only fallback stays behind a link preset
    (`ride=fade`). The motion is checked on the headset by adults (DC-UI-30 and a new approach check) before any
    student release; the preview builds show it now.
Why: the owner wants the heart attack's cause SEEN as one continuous story, like the reference medical animation, not
read from panels.

## D-048 Route V backdrop: deep slate (default, owner may switch)

Date: 2026-12-09 18:21 +0800
By: main session on the art's measured recommendation (owner shown the sheet docs/research/evidence/T-009/backdrop/;
owner standing rule: take defaults, do not block on non-blocking questions). Replaces Powder (D-038) for route V.
Decision: clear and fog colour at L0-L3 #1D2733; Room Mist about #222C38; opaque floor pool r 3.2 m #313D4B -> #1D2733
(no flat floor edge); plinth #5C6773; glass rim unchanged (4.8:1 against the slate, was 1.07:1); vein rows lifted one step
(#7A3447 / #8A3D52 / #96475C, inside F-010); the warm-white reading card is dimmed (L* 80-85) or turned slate with light
text so it is not the brightest thing in view (xr's call). Owners: render (src/render/environment.js), xr
(src/core/u02-room.js), art (heart-model.js veins).
Why: the glass body vanished on the light room (rim 1.07:1); the owner asked for a backdrop it stands out against.

## D-049 Route V: bring the main subject closer to the eye (section first)

Date: 2026-12-10 14:54 +0800
By: the owner ("ilvv nvdend oirhon baihaar shiideh heregtei baina. hvvhdvvd ilvv oiroos harhiig ilvvd vzdeg"), after
the first headset run of the V3.1 build: children prefer to see things from closer.
Decision: (1) The L3 lengthwise section moves much closer than the bda6d15 placement (1.78 m, 45.7 deg): target face
distance about 1.1-1.3 m, so the section reads about 60-65 deg wide, magnification unchanged (SECTION_MAGNIFICATION
100, one constant). (2) To make room, use the L3 layout of UI_RULES J.20 ruling 10: reading card and strip below the
section, the lever beside the card, the empty monitor hidden at L3; the zoom-anchor limit 14 and the comfort rules
stay. (3) The same principle applies to the other route V subjects where the rules allow (the heart at L1/L2, the
body at L0): closer rather than farther, never inside the near plane and never so wide that the student must turn
the head left and right to read one picture. (4) Unverified until the headset: neck angle, convergence comfort at
1.1-1.3 m, legibility; queued as device checks.
Owners: xr (src/core/u02-layout.js, u02-room.js, stage / side panel, src/scenes/u02-world.js), lesson-designer
(page heights in u02-lesson.js), art (sectionLayoutV31 and ART_BIBLE V.12 numbers).
Why: the owner's classroom observation: children engage more when the subject is close.

## D-050 Route V: Mongolian voice narration recorded by the owner, short captions stay

Date: 2026-12-10 14:58 +0800
By: the owner ("bi oorooo duu oruulna, huudsaa beldeerei"), after the main session recommended voice as the main
channel with short captions kept.
Decision: (1) Every story caption of route V (beats W0-W8) gets a spoken Mongolian line recorded by the owner on a phone
in a quiet room. (2) Captions stay on screen but may be shortened; computed values («{M}×», «1/{N}», «{R}× хурдан»)
stay on screen only and are never baked into audio. (3) The spoken text uses only approved SCRIPT rows (spoken form of
numbers written out); any wording change goes through biomedical-content-expert and the biology teacher's read.
(4) Audio loads after the lesson starts (not in the boot JS), voice ducks the flow bed, a link preset turns voice off.
(5) lesson-designer writes the recording sheet docs/lesson/NARRATION.md; sound-designer integrates the files.
Why: children look instead of reading (D-046); headset text is tiring; the owner's own voice is the most natural
Mongolian narration available.

## D-051 Route V: zoom the L3 section in and make cholesterol entering the wall visible

Date: 2026-12-11 14:37 +0800
By: the owner ("holestrin hanand nevtreh haragdats bolon hundlun ogtloloor zvsegdsen sudasnii vzvvlen heterhii jijig
haragdats ni muu baina"), after looking at the D-049 build: the cholesterol-entering-the-wall view is poor and the cut
artery is shown too small.
Decision: (1) The L3 section shows a SHORTER piece of the artery at a HIGHER magnification, so the wall, the deposit and
the channel read clearly larger in degrees (target: wall and deposit about 1.6-2x their D-049 angular size) at the same
D-049 place (1.30 m, about 60 deg wide); the magnification stays ONE constant (src/sim/params-v31.js) and every on-screen
value stays computed from it. The cut end keeps showing the round (cross-wise) profile of the artery. (2) The age hold
15 -> 25 -> 35 shows cholesterol-carrying particles, drawn magnified and labelled as magnified, slowly crossing the
intact lining and staying inside the wall, where they visibly gather into the yellow streak and then the core (F-071,
F-153; G-066 no name on screen). Slow and sparse (RC-05/RC-06), stopped by Calm view. (3) bio reviews before release;
headset check queued.
Owners: art (src/bio/cutaway.js length/layout, ART_BIBLE V.12, SECTION_SCALE one-line change), sim (the particle entry
in src/sim and its wiring in src/scenes/u02-world.js), xr re-checks the layout after both, render the cost.
Why: the owner's headset view; children must see the step "cholesterol goes INTO the wall" (the lesson's step 1).

## D-052 Route V: a wall close-up for "cholesterol goes into the wall" (amends D-051 (2))

Date: 2026-12-11 15:27 +0800
By: the main session for the owner (D-051 feedback; standing instruction to build, not ask), after the D-051 step 2
evidence (ff4c970, docs/research/evidence/T-009/ldl/ldl-22-hold-xr.jpg): in the whole-section view the wall is about
3-4 deg tall, so the particles read as a thin yellow line; the step the owner asked to see is still not legible.
Decision: (1) During W4 (age 15 -> 25) route V shows a WALL CLOSE-UP: one more magnification step (world fade, cockpit
still, D-047 rules) into the inner wall at the plaque site, so the channel edge, the single layer of lining cells, the
space under it and the inner elastic sheet fill most of the view. Cholesterol-carrying particles, drawn magnified and
labelled so, arrive with the flow, cross the intact lining and stay under it, gathering. (2) The magnification is one
computed constant like SECTION_MAGNIFICATION; all on-screen values stay computed. (3) At 25 the view fades back to the
section, where the streak and the D-051 particles continue the story to 35 and beyond. (4) bio rules on every shape,
size ratio and label; headset check before release.
Owners: art (close-up model and look, src/bio), sim (particle paths in the close-up), xr (the extra level and fades),
lesson-designer (W4 pages), bio (review), render (cost).
Why: the owner's headset view; the lesson's step 1 must be seen, not inferred from a 6 px dot.

## D-053 Route V: director and biology-teacher feedback (2026-12-11) drives the next build

Date: 2026-12-11 20:05 +0800
By: the owner ("daraah feedback-uud deer vndesleed saijruulaltiig hiih"), relaying the school director and biology
teacher Naraa; verbatim and English reading in docs/lesson/feedback/2026-12-11-director-teacher.md.
Decision: (1) The lesson is re-anchored on the teacher's objective (causes of coronary artery narrowing + prevention),
four outcomes, five key terms (incl. embolus, new), her five-step sequence shown as numbered steps on route V, a
student-driven "do the narrowing yourself" interaction, risk factors (modifiable / not), and her 5-question knowledge
check. bio rules on every fact and wording first (teacher's text is input, not final). (2) Director: a designed menu/
guide UI; the bottom controls (Back to menu, Calm view, Skip) collapse to ONE small always-reachable handle and expand
on demand or when a step needs them - this amends the AGENTS.md "always shows" rule: the controls stay one press away in
every scene, Calm view stays one press (the handle) away. (3) Capsule: a much bigger window, up to a near-360 glass
shell, keeping a minimal still near frame (floor ring / seat) for comfort (D-047). (4) Mood: less gloomy - brighter,
warmer room and section lighting, a lighter backdrop option, cheerful UI accents and positive feedback sounds;
scientific colours of tissue unchanged. (5) Spec first (lesson + design + bio), then build; headset check before release.
Owners: lesson-designer (flow, steps, quiz, risk factors, text drafts), bio (facts, terms, quiz answers), xr (controls
handle, menu, capsule), art (mood, menu look, capsule glass), sound (positive cues), render (cost), qa.
Why: first classroom-facing review by the school's director and biology teacher.

## D-054 Route V V4 design defaults (from docs/lesson/V4-DESIGN-SPEC.md)

Date: 2026-12-11 20:26 +0800
By: the main session for the owner (D-053; standing instruction to build, not ask), adopting the xr design spec's defaults.
Decision: (1) Controls: ONE round pause button bottom-left (yaw -14, elev -21.5, 4.5 deg), word «Тайван» on hover / first two
scenes / third hint; one press pauses everything and opens the pause panel (Continue, Skip, Restart step, Settings, 5-step
progress); controller thumb buttons also pause; Skip appears by itself at the third hint and on the "what if" page; the
teacher page opens with a 3 s hold on the pause icon. Amends the AGENTS.md "always shows" rule for route V. (2) Menu, calm
panel and guide merge into one designed pause panel (42 x 28 deg); a step plate (badge, name, 5 dots) above the scale strip.
(3) Capsule: panorama pod (glass all round between the rim ring at -27.8 and a brow at +38; five slim struts), gated by an
adult ride test; fallbacks: wider window, then today's pod. (4) Mood: backdrop Dusk Blue #2A3B4E (mist as dev option),
warmer key light, new UI palette (warm-white cards, Lagoon Cyan main buttons, Mint only for learning / rescue / healthy-habit
moments - never for a disease step, bio teacher-spec ruling). (5) Budget: V4 UI <= 5,000 B gzip net.
Owners: per the spec's part 5 build list. Device checks DC-UI-52..57.

## D-055 Route V4 is "too boring, like watching a recording": study every way to make it hands-on (owner)

Date: 2026-12-11 23:44 +0800
By: the owner, after trying V4 on the headset ("daraah tosol ni saijirsan omnoh 3n ogson prompt deer vndesleed saijirsan
deerdsen zvil vnheer alga heterhii uitgartai heterhii heviin engiin baina hvvhdvvd zvgeer l bichleg vzeheesee ilvv ooriin
garaar turshij vzeh hvsel ermelzeltei baih bolno heterhii uitgartai baina vvniig gvn shalgaad saijruulj boloh bvren
bolomjiig sudal"): the three rounds of improvements lifted nothing; it is too boring and too plain; children will want
to try things with their own hands rather than just watch a recording; check deeply and study every possibility.
Decision: (1) Stop polishing V4's page flow. (2) Run T-011: a measured audit of why V4 is passive, research on hands-on VR
learning and on what Quest 3S WebXR allows, bio rulings on which hands-on mechanics are true, an xr feasibility review,
and concept options; the rule "one controller: aim, press, hold; no grab, no hand tracking" (UI_RULES rule 8, UI-70,
UI-74) and the text-first page flow are OPEN for change. (3) D-053's teacher spine stays binding. (4) The main session
synthesises, recommends one concept and builds a first slice the owner can feel on the headset.
Why: the owner's own headset judgement after V4; R5 Q6 had already named "pure observation" and "too much reading" as the
documented failures of comparable titles.

## D-056 Overnight build under the owner's delegation: a hands layer and three hands-on slices behind `hands=1`

Date: 2026-12-12 00:12 +0800
By: the main session, under the owner's instruction of 2026-12-12 00:05 ("imac orhiod yavlaa tseneg ni duustal ajlaa
vrgeljlvvlj baigaaad untrah tohirgoo hiigeerei ndaas asuuh zvil baival chinii huvid better gej bodson songoltiig l
songoh baisan gej bodood ajlaa tsaash ni auto mode-oor vrgeljlvvlerei"): the owner has left; keep working until the
battery runs out (MacBook on battery, 43 % at 00:10); where a question would be asked, take the option the main session
judges better and carry on. The owner reviews every choice below on return; none is released.
Decision: (1) Do not wait for all four T-011 studies before building what every concept needs. (2) Interaction model:
CONTROLLERS FIRST, both hands, no hand tracking yet (R5 rec. 8; haptics and the analog trigger need controllers): grab
with grip OR trigger near an object, pull from a distance, a released object floats in place (no gravity, nothing falls
on the floor), analog squeeze, finger poke, haptic heartbeat. Either hand alone must be enough. The ray stays for the UI.
(3) Everything is behind the URL flag `hands=1` on route V; with `hands=0` (default) V4 is unchanged and stays the
fallback. Rules amended for `hands=1` only: UI_RULES rule 8, UI-70 (the seated reach envelope becomes binding), the
`no-grab` audit; UI-74 (hand tracking off) stands. (4) Slices, in order: A "the beating heart in your hands" (pull it
out of the body, feel the beat as haptics, pinch a coronary artery and see its muscle stop - a labelled model, bio M-03);
B "you are the doctor" (push the wire by hand, squeeze the balloon into the green zone, score = heart muscle saved by a
mission clock - bio M-14..M-16); C "the twin experiment" (give two twins habits by hand, pull 50 years, compare the
arteries - bio M-06; risk, not fate). A short route `route=hands` plays them in a row for the owner's headset.
(5) New student prompts come only from bio (SCRIPT section 46, PROV). (6) Battery discipline: check.sh, selftests and
single dev-scene shots instead of full-route audits; commit after every green step. (7) An adult tries `hands=1` on the
headset before any student does (comfort rule stands); nothing is pushed.
Why: D-055 (children must do things with their own hands); the owner's delegation; about four hours of battery.

## D-057 Direction for V5: «Чиний гарт» (In your hands); D-056's slices aligned to bio's new rows

Date: 2026-12-12 00:31 +0800
By: the main session under the owner's delegation (D-056), from the T-011 studies: docs/lesson/V5-HANDS-ON-STUDY.md
(26c785a), docs/research/R14-hands-on-engagement.md (ae1ebd5), bio's FACTS group O (F-224..F-241).
Measured (V4 main route, desktop driver): the student's hand does something in 138 of 1,133 designed seconds (12 %);
42 of 50 presses land on a panel or button; 0 decisions change the story; 82 text pages (4,477 characters); the first
100 seconds are five text pages.
Decision: (1) V5 is lesson-designer's concept 3, «Чиний гарт»: the student does each of the teacher's five steps as the
one who acts in it (holds the heart and squeezes its artery; is the white cell; turns time and measures; is the
platelets; is the doctor), then removes risk tokens and plays the white-cell job again with a lighter load (round 2
against round 1 is the stake). It is built beat by beat; each beat replaces its V4 counterpart behind `hands=1`, so a
complete route always exists. (2) Hand grammar: gloves on both controllers; ONE finger (trigger, grip is an alias):
press at a thing = take (it stays on the glove until placed; nothing falls), squeeze = an analog amount, drag = move
with the finger down; a still TRAY in front of the chest ("do near, see far"); one hand is always enough; the ray stays
as the assist path; no text tutorial (ghost hand + voice). (3) Bio's rows bind the slices of D-056: A the heart in
your hands shows NO colour change - the supply overlay at once, the fed area's motion falling over 10-30 s in real time
and returning from about 17 s after release, the beat in the hand weaker but never stopped (F-224); B the rescue has NO
clock-driven number - a result bar in four steps reached by what the student did (F-229); C is not "give two twins
habits": a typical load is given, the hand only removes tokens, risk is shown for a group of 100 and only as a
published contrast (F-232), and the experiment is round 2 of the white-cell job. (4) Build order tonight: the hands
layer, A (dev scene, then the lesson beat), then B, then the white cell / tokens as far as the battery lasts.
(5) Voice first (D-050): at most one caption line per beat; the narration sheet gets a V5 version for the owner.
Why: the audit's numbers; R14 (manipulating beat watching only where the hand act is the idea and the controls are
effortless); bio's veto rows; the teacher's objective is cause, then prevention.

## D-058 Bio's binding fixes for tonight's slices (amends D-056 (4) and D-057 (3))

Date: 2026-12-12 00:36 +0800
By: the main session, adopting docs/reviews/bio-2026-12-12-hands-on-mechanics.md (verdict PASS-WITH-FIXES; bio has the veto).
Decision: (1) Slice A: taking the heart makes a life-size COPY; the body's own heart stays in place and beats on. No
colour change; the supply overlay within 1 s of a full pinch, the fed area's contraction falling from 10 s to 30 s to a
floor of about 0.1, the longest pinch 60 s, overlay off 1-2 s after release, motion returning from 17 s, full at 60 s;
the haptic beat 0.67-0.8 during an LAD pinch; rate 70/min always; ECG hidden. Real time (strip «Бодит хурд»), or one
shortening factor >= 0.25 with «Товчилсон». HAND.fbr.4 after every release. (2) Slice B: a training case on a model of
nobody (RESC.pan.1). Wire: hand travel = model travel, twist steers at the LAD / circumflex fork; balloon gauge 0-20
atm, green band 10-16 (target 12), hold 15-30 s real or >= 5 s shortened; {SAVED} is 50 / 20 / 15 / 10 "of the
endangered muscle", decided only by WHEN HELP WAS CALLED (model chain), never by the speed of the hands; stars for skill
only; RESC.fbr.2 and RESC.fbr.3 after every run. (3) Slice C IS a twin experiment, in bio's form: two identical twins
aged 15, each STANDS FOR 100 PEOPLE (TWIN.pan.2 before the lever); the student gives each twin 0-3 HEALTHY habit tokens
(HAB.card.1-3; never a bad habit, age and heredity fixed on both); the age control runs 50 years; result = a count out
of 100 (k = Binomial(100, p), p 0.107 / 0.09 / 0.07 / 0.051 for 0..3 tokens; the end values published, the middle ones
authored) redrawn every run, and arteries that differ in direction only (effective age = 15 + g x (age - 15), g 1.0 /
0.9 / 0.8 / 0.7). This replaces D-057 (3)'s reading "the hand only removes tokens" for slice C; lesson-designer's
round 2 of the white-cell job stays the plan for the full route. (4) Student prompts: SCRIPT section 46 (PROV).
Why: the veto holder's rulings; F-224, F-228, F-229, F-231, F-232.

## D-059 Twin experiment: fixed counts 11 / 9 / 7 / 5, only WHO is redrawn (bio ruling R-1; amends D-058 (3))

Date: 2026-12-12 02:45 +0800
By: the main session, adopting bio's urgent ruling R-1 (docs/reviews/bio-2026-12-12-hands-slices-build.md); bio withdrew
its own binomial draw after the builder measured that the twin with MORE healthy habits showed the same or a higher
count in 8.8 % (0 against 3 habits), 21.4 % (0 against 2) and 38.8 % (0 against 1) of single runs.
Decision: a twin with h healthy-habit chips shows k(h) = 11 / 9 / 7 / 5 marked figures of its 100 on every run; each run
redraws only WHICH figures are marked, independently per twin, and only on the student's own rerun. No number a student
sees is random; a reversed run cannot occur and the three captured reversed frames are never used. One run completes
the beat (no tally, no minimum number of runs). Captions follow bio's table (TWIN.tmpl.1 with «орчим», TWIN.note.2 for
0 or 3 habits, TWIN.note.4 for 1 or 2, TWIN.fbr.5 for identical chips, TWIN.fbr.6 + TWIN.note.5 for the same number of
different chips, TWIN.fbr.2 then TWIN.fbr.4 on a rerun). The result event carries the chip sets.
Why: the study reports a rate (10.7 % against 5.1 %); a drawn pair equalled 11 and 5 in about 2 runs of 100, and a
re-shuffled risk picture lowered healthy intentions in one adult experiment (F-242).

## D-060 Build the next hands beats (phases 2-3 of the lesson study): H5 white cell, H6 time wheel / measure / wipe, H7 platelets

Date: 2026-12-12 18:33 +0800
By: the owner ("daraagiin hesgvvdiig vrgeljlvvleed hiigeerei": continue and do the next parts), after the report on the
three hands slices (route audits 30/30, 30/30, 27/27; headset try still owed).
Decision: (1) Build, behind `hands=1` and each replacing its V4 beat, in this order: H5 "be the white cell" (replaces
W4-03), H6 "turn time by hand, measure the channel at 45 and 65, try to wipe the plaque off" (replaces W4-04), H7 "be the
platelets" with the callback on the heart copy (replaces W5-01 / W6-01); then H3 / H4 (effort test, release test) and H9
round 2 with the lighter load. (2) Same method as D-056: bio rules and writes the prompts first (SCRIPT section 47,
PROV); sim writes the logic as pure modules; art the kit pieces; xr one self-contained scene module per beat with its own
dev scene and selftest, then the world wiring; lesson scripts last; qa route audits; one writer per file. (3) The hand
grammar of D-057 stays (take, squeeze, drag; the tray; one hand enough; nothing scored by speed; no reward for a disease
step). (4) The owner's headset verdict on the first three slices may change any of this.
Why: the owner's go; docs/lesson/V5-HANDS-ON-STUDY.md C.3 phases 2-3.

## D-061 Model routing and token economy (owner)

Date: 2026-12-13 15:54 +0800
By: the owner ("model-bvriig ooriin gesen ajiluudad l ashiglaj limit-vvdiig zov vr bvteeltei ashiglah hergtei ... fable 5.2
tom shaardlagatai system ... tom noloo bvhii ajild; opus 5.5-ig code bichih ..."), after the Fable limit (2026-12-12 03:15)
and the 5-hour limit (19:24) each stopped a wave of agents.
Finding: no agent definition had a `model:`, so all of about 45 subagent runs since 2026-12-11 inherited Fable 5.2,
most of them using 150k-900k tokens each; up to 6 ran at once; briefs told agents to read whole rule files; the main
session ran one conversation for days and rewrote STATE.md at almost every agent event (the stop hook asked for it).
Decision: (1) Fable 5.2 only for system-shaping decisions (architecture, direction, synthesis, a root cause that Opus
failed twice), by an explicit override with the reason. (2) Opus 5.5 writes code and does the veto reviews (bio);
Sonnet 5.5 runs QA, audits, captures and web research; Haiku 5.5 searches. Set in `.claude/agents/*.md`. (3) The main
session orchestrates on Opus, fast mode off, a new session per phase. (4) At most 3 agents at once, narrow briefs,
hand-backs on disk (`.claude/state/handbacks/`), the `agents-running` marker for the stop hook. (5) The reusable rules
are docs/agent/MODEL_ROUTING.md; CLAUDE.md carries this project's mapping.
Why: the limits must go to work that needs the model; two waves were lost to limits in one day.

## D-062 Release the lesson today (owner, 2026-12-13)

Date: 2026-12-13 16:01 +0800
By: the owner ("onoodr etssiin bvteegdehvvniig yaaraltai gargah heregtei baina": the final product must be released
urgently today).
Plan (main session): (1) Scope freeze: route V with the hands beats built and audited (H0, H1, H8, HT) plus H5 white cell,
H6 time wheel / measure / wipe, H7 platelets if each passes its dev selftest, the world wiring and a full-route audit
today; a beat that is not green by the cut-off stays in its V4 form. (2) Gates before the push: check.sh green; route audits
(hands=1 route=hands, hands=1 main, hands=0 main) all pass; perf.sh --prod green; one bio read of the new beats' lines in
place. (3) Release through a release/2026-12-13 branch; the owner gives the push OK and merges to main (Pages deploys).
(4) Known and accepted only if the owner confirms at the push: the biology teacher's read of SCRIPT 45-47 is not done
(D-025 item 6), and the hands beats have not been tried on a headset (D-047's adult check); both stay listed as open.

## D-063 The owner's first try of the live hands route: four changes (owner, 2026-12-13)

Date: 2026-12-13 20:15 +0800
By: the owner, after trying the released route. Their words, in short: (1) "hvvhdvvd garaaraa hiij baigaa boglorol ooriin
garaar vvsgeh hesgiig ilvv ih hiih zviltei bolgo" - the part where children make the blockage with their own hands needs
much more to do; (2) the closing habits comparison (from age 15, which habits lower the chance of a blockage) must be
fuller and clearer, and they got stuck on how to go on to the next stage; (3) at the start they tried to pinch the
coronary artery of the heart in the hand and could not; (4) the ride inside the artery: it was not clear what to see and
understand; only watching and passing by is too boring.
Plan (main session, owner's standing "take the better choice"): T-013 (docs/agent/tasks/T-013-owner-try-1.md).
(a) H1 pinch and the HT/next-step stall are defects: fix first (xr), with an on-hand demonstration when a student has not
pinched within a few seconds. (b) The blockage by hand: build H4 (release LDL into the wall, the time wheel 15 -> 25,
bio phase2 Part 4) and extend H7 with more hand work on the clot (bio rules what is true). (c) The habits: build H9
(round 2: pull the risk tokens off, keep one habit; bio Part 4) with every habit explained, the effect shown on the
artery, and a "next" that is always visible. (d) The ride gets a purpose: a short task during it (look for, point at and
log what the lesson asks), a prediction before and its answer after. All behind hands=1; hands=0 stays V4. Gates as D-062
before any release; bio rules on every new claim before a student sees it.

## D-064 The teacher's five questions replace the W11 quiz (owner, 2026-12-14)

Owner (2026-12-14, with a slide «11. МЭДЛЭГЭЭ ШАЛГАЯ»): "daraah 5 asuultiig oruulah". Decision: the five questions of
that slide (transcribed in docs/agent/tasks/T-014-teacher-quiz.md; the slide picture itself is never committed) replace
QUIZ.1..5 of W11 (`quiz=vr`, main default) and part 3 of the worksheet (`quiz=paper`). Q4 and Q5 keep their fourth
option D «A+B+C», so the quiz page takes 3 OR 4 options. Wording and keys pass biomedical-content-expert first (veto on
anything false; typos and terms fixed to GLOSSARY; a false option may stay only as a wrong option, never inside a right
«A+B+C»). Feedback rules stay: first try scored, one retry, never «Буруу». Gates as D-062 before release.

## D-065 One link for the class: the bare site address opens the full hands lesson (owner, 2026-12-14)

Owner (2026-12-14): "hicheeliig ehlvvleh gej baina bvgdiig negtgeed neg pages link og https://shgge.github.io/vrt1/
zovhon ene link-eer handaad ajliig ehlvvlne". Decision: a visit with NO query string at all is rewritten in place
(history.replaceState, before any app script runs) to `?preview=1&u02=1&hands=1` - the full class lesson with hands,
quiz=vr - and gets the route V bundle. Every link that carries any parameter is unchanged (V4 `?preview=1&u02=1`, the short
`&route=hands`, Scenes 0-1 by any other parameter, dev links). Only the production page loader changes (webpack.config.cjs
ROUTE_V_LOADER); dev builds keep their explicit links. The launch panel's «Туршилтын хувилбар» (SH.sys.1, "removed
before release") is no longer drawn. Gates as D-062 before release.
