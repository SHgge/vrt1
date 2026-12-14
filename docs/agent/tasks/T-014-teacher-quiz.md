# T-014 The teacher's five questions in W11 (D-064)

Status: done   Owner: main session   Priority: P0   Gate: bio, then release (owner merge)

## Goal / acceptance criteria

- W11 (`quiz=vr`) asks the teacher's five questions (bio-reviewed wording), 3 options for Q1-Q3, 4 for Q4-Q5.
- Worksheet part 3 (`quiz=paper`) and the teacher guide carry the same questions and key.
- Audit rows for W11 pass with 3 and 4 options; route=main 27/27, hands=1 main 42/42, route=hands 42/42; perf --prod <= 505,000.

## The slide, transcribed verbatim (typos kept; bio decides the final text)

Title «11. МЭДЛЭГЭЭ ШАЛГАЯ»; instruction «Асуулт бүрт ганц зөв хариулт сонго.»
1. Титэм судас хаана байрладаг вэ? A. Зүрхний дотор талд  B. Зүрхний гадна талд  C. Зүрхний гадна дотор талд
2. Титэм судасны үндсэн үүрэг юу вэ? A. Зүрхийг шим бодисоор хангах  B. Зүрхийг хүчилтөрөгчөөр хангах
   C. Зүрхийг шим бодис, хүчилтөрөгчөөр хангах
3. Атросклерозын үед  A. Судасны хана гэмтэнэ  B. Судас хэвийн байна.  C. Судасны хананд товруу үүснэ
4. Судсан дээрх үрэвсэл товруу даралт ихсэх үед, эсвэл өөрөө аяндаа хагардаг. Үүнийг  A. Буэгнэлтийн эс барьж авна
   B. Бүлэгнэлт үүсдэг  C. Тромб гэж нэрлэдэг  D. A+B+C
5. Тромб нь ямар үр дагаварт хүргэх вэ? A. Тромбууд салж эмбол үүсгэнэ.  B. Тромбууд эргэж судасны хананд сууна.
   C Судас бөглөрнө.  D. A+B+C
(Intended keys, inferred, bio to confirm: 1 B, 2 C, 3 C, 4 D, 5 D.)

## Intent (write BEFORE editing)

- Files: bio -> docs/content/SCRIPT.md (QUIZ rows), FACTS.md, GLOSSARY.md, docs/reviews/bio-2026-12-14-teacher-quiz.md.
  lesson -> src/ui/v4-panels.js (4-option quiz page), src/scenes/u02-lesson.js, src/lesson/plan-u02.js (V4_QUIZ key,
  QUIZ_ROWS with .d), strings via tools/strings-from-script.mjs, docs/lesson/WORKSHEET.md, TEACHER_GUIDE.md.
  qa -> src/dev/audit-run.js, src/dev/scene-play.js (W11 rows for 4 options).
- Approach: bio review first (parallel: lesson builds 4-option support on the current strings), then strings + key,
  then qa rows and gates, then release branch.
- Done when: check green; the three route audits pass; perf --prod <= 505,000; a shot of a 4-option page looked at.

## Steps

- [x] 1 D-064 + this file — commit: 8954500
- [x] 2 bio review PASS WITH FIXES, key 1 b 2 c 3 c 4 d 5 d; strings + key — commit: 75d46b6
- [x] 3 4-option quiz page (lesson; key set after bio) — commit: c6735e8
- [x] 4 worksheet, teacher guide; shots .shots/t014q4*, t014q5* looked at — commit: 01edd3f
- [x] 5 gates at a4e69f1 content (75d46b6+): route=main 27/27 (W11-01..06 played, score = first-try right), hands=1 main 42/42, route=hands 42/42, perf --prod 502,339 — commit: (no qa row change needed)
- [x] 6 release/2026-12-14-quiz cut; owner push OK pending — commit: -> released with T-015 by PR #8 (merge 32d5e38, deploy run 49233859333 success; live chunk carries «Дээрх гурав бүгд үнэн»)

## Evidence

## Notes for the next agent

- Byte headroom at T-013 release: 2,714 B gzip. Quiz strings sit in the boot-u02 chunk (student path).
