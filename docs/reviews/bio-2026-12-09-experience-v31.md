# Bio review: EXPERIENCE-V3.1 (route V as one seen story)

Reviewer: biomedical-content-expert. Date: 2026-12-09. Object: `docs/lesson/EXPERIENCE-V3.md` at 17646b3 (V3.1),
D-047, TEACHER_GUIDE 0.10. Earlier rulings kept: `bio-2026-12-09-experience-v3.md` (E-1..E-13, part 2).

## Verdict: PASS-WITH-FIXES

No false science in the V3.1 story order. Fixes are labels and one clock rule; none needs a new student row.

## Rulings

| Q | Ruling |
|---|---|
| Q-A section at about 2.5x | APPROVED: «100×» is true if read from the one constant (exactly 2.5 x 40; else the computed value). Labels: «{M}×», «1 м=10 мм», NOTE.note.30 and NOTE.note.35 in turn while model cells are drawn (no lens on V3.1); N, K, KF, K_M recomputed from M=100 (FACTS F-185 (l), (m)) |
| Q-A E-7 | Particles drawn -> NOTE.note.5 (K against M) or NOTE.note.14; a white cell entering -> V.note.4, same N, at most one in view. Yellowing only -> no particle note |
| Q-B V4-02.fbr.1 line 2 alone | APPROVED at the 25 stop (yellowed inner layer in view, channel still open). SCRIPT note added |
| Q-B V6-01.cap.2 at L3 | APPROVED on condition the balloon arrives on its own visible shaft over the wire, so «уян гуурс» never names the bare wire. SCRIPT note added |
| Q-B captions without «Дараах» | APPROVED. V5-05.fbr.4 and V6-03.fbr.3 stay at least 10 s (three lines, about 115 characters, not 8 s) and until the next deliberate press; line 3 of V6-03.fbr.3 is never cut |
| Q-C live clot | APPROVED with one clock per frame (F-154 rounds 9-11): tear = «Загвар» + NOTE.note.19; while held = «{R}× хурдан» computed, NOTE.note.26 at the switch, flowing cells hidden (NOTE.note.7), clot's own platelets and red cells drawn; at stops the flow is shown in slow motion (pale-head stop: cells still pass; blocked stop: cells stand on both sides) |
| Teacher line 0.10 | FIX the Mongolian (D-3) |
| Approach and ride (D-047) | No false science: body -> heart -> LAD is the true path (aorta, left coronary opening, LAD down the front groove toward the apex). Conditions D-4, D-5 |

## Defects

1. major - W5 strip has no time value for the clot hold, and cells moving in slow motion while the clot grows fast would
   put two clocks in one frame (F-154 "one clock at a time"). Fix: as Q-C above. Pick hold lengths so R is not «100»
   next to «100×» (4 + 4 s held -> about «130× хурдан»). Fallback only if the owner wants cells moving in the hold:
   «Загвар» for the whole hold with NOTE.note.21, never a "faster" factor over slow-motion cells.
2. major - All factors carried over from 40x become 2.5x wrong at 100x: N ({CN}), K (NOTE.note.5), KF (NOTE.note.6)
   and the flow's slow-motion factor. Fix: compute each from the one M. N about 17 preferred (cells kept about
   0.5 degree, 13-14 mm); N about 43 still accepted. Real mean speed at 100x is 13.9 m/s; K_M about 2,500 keeps the
   current drawn speeds inside RC-05; the label reads the factor used. The W4 stops (flow back) show that slow-motion
   value («{F}× удаан»), not «Секундэд {MO} сар».
3. minor - TEACHER_GUIDE 0.10 line «Бүлэнгийн цаадах булчинд цус хангалтгүй хүрнэ.» ("blood reaches insufficiently")
   is awkward and not a glossary form. Replace with: «Бүлэнгийн цаадах булчинд цус хүрэлцэхгүй.» (the words of the
   W6 legend ROOM.call.2 / S0-07.ans.2, G-179). EN gloss unchanged: "Beyond the clot, this muscle gets too little
   blood." Optional teacher line for the clot's real time (F-104, F-154): «Лабораторид ийм бүлэн судсыг 15 минут орчимд
   бөглөдөг; хүнд энэ нь хэдэн цагаас хэдэн өдөр хүртэл үргэлжилж болно.» ("In a laboratory such a clot closes the
   artery in about 15 minutes; in a person it can take hours to days.") lesson-designer applies; remove "(AI-н ноорог.)".
4. minor - Approach: the strip's «{M}×» must not show the stale L0 value during the 8-10 s motion. Hide it or update it
   continuously from the world scale; the outlined final value at the end as planned.
5. minor - Ride 1 travels downstream only (left coronary opening -> LAD -> toward the apex), with the flow; the section's
   flow runs left to right and the wire enters from the upstream end, which agrees. The 30 s at 310 000× covers well
   under a millimetre of real artery: nothing (map marker, progress bar, line) may show the pod travelling from the
   opening to the plaque. V.ride.cap.1 stays on the ride page.
6. minor - Cap at 100x: a 65 um cap is 6.5 mm. At the 65 stop draw it at most about twice that (1.3 cm or less);
   thicker at younger ages.

## Rows affected

- FACTS F-185: ROUND 8 (l) M = 100 for the V3.1 section, its sizes, N/K/KF/K_M recomputed, cap limit; (m) labels at L3,
  E-7 conditions, magnification value during the approach.
- FACTS F-154: ROUND V3.1 (9)-(11) the live clot clocks, order and fallback.
- SCRIPT V4-02.fbr.1, V6-01.cap.2: notes extended with the V3.1 uses (text unchanged).
- No new or changed student string. GLOSSARY unchanged.
