# T-007 Update 01: the teacher's lesson, the cutaway artery model, the two hearts, the model room

Status: in-progress   Owner: main session (orchestrates; each directory has one owner agent)   Priority: P0   Gate: user (GATE U1 after Wave A; D-008 lets Wave B start unless the owner objects)

## Goal / acceptance criteria

D-018; full brief in `MASTER_PROMPT_UPDATE_01.md` (parts A-E, requirements U-1..U-9). Wave A = documents; Wave B = build
by owner directory with dev scenes; Wave C = QA, bio visual review, render review, device checks, release branch.
Teacher's slides: `.claude/state/teacher-ppt/src/ppt/media/` (index: `.claude/state/teacher-ppt/index.txt`), references
only, never copied, traced, embedded or committed.

## Intent (write BEFORE editing)

- Wave A files (disjoint, one writer each):
  - biomedical-content-expert: docs/content/FACTS.md, GLOSSARY.md, SCRIPT.md, docs/reviews/bio-2026-12-05-U01-corrections.md
  - realism-researcher: docs/research/R11-cutaway-and-heart-references.md
  - lesson-designer: docs/lesson/SCENES.md, docs/lesson/TEACHER_GUIDE.md (new), docs/lesson/WORKSHEET.md (new),
    docs/lesson/U01-new-lines-draft.md (new student lines for bio to put into SCRIPT), docs/CONCEPT.md, docs/CONCEPT.mn.md
  - cell-lookdev-artist: docs/art/ART_BIBLE.md, docs/art/ASSETS.md
  - quest-render-engineer: docs/reviews/render-2026-12-05-U01-budget.md (+ PERF_BUDGET.md only inside D-016)
  - xr-interaction-engineer: docs/agent/UI_RULES.md, docs/reviews/xr-2026-12-05-U01-room-layout.md
  - sound-designer: docs/audio/SOUND_LIST.md
- Wave A round 2: biomedical reviews the lesson-designer's new lines and SCENES changes into SCRIPT (veto).
- Done when (Wave A): every file above written; check.sh GREEN; GATE U1 summary (10 lines) given to the owner.

## Steps

- [x] 1 D-018 recorded, T-007 opened, teacher slides extracted to .claude/state/teacher-ppt/ — commit: (this commit)
- [ ] 2 Wave A round 1: seven agents in parallel (files above) — commit: <hash>
- [ ] 3 Wave A round 2: bio review of the new lines and SCENES into SCRIPT; reconcile budget / layout / art — commit: <hash>
- [ ] 4 GATE U1 summary to the owner — commit: <hash>
- [ ] 5 Wave B build (dev scenes per directory) — commit: <hash>
- [ ] 6 Wave C integration, reviews, device checks, release branch — commit: <hash>

## Evidence

<filled as steps finish>

## Notes for the next agent

- The teacher guide's only previous copy is the PDF ~/Desktop/Sudasny_dotor_VR_hicheel_bagshid.pdf (Mongolian, 8 pages);
  docs/lesson/TEACHER_GUIDE.md is the first copy in the repository.
- T-006 is released (PR #4); its device checks DC-023..039 still wait for the owner and may change T-007 timing.
