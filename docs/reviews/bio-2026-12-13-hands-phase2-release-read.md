# Bio review 2026-12-13 - release-gate read (D-062) of the hands beats H5, H6, H7 as built (T-012)

Reviewer: biomedical-content-expert. Scope (as briefed, nothing else read): my rulings
`docs/reviews/bio-2026-12-12-hands-phase2.md` Parts 1-3; `src/lesson/strings-hands.js` groups WCEL, TIME, PLAT against
SCRIPT 47.1-47.3; `src/lesson/hands-beats.js` (`line()`, `say()`, `whiteLines`, `timeLines`, `platesLines`, the three
beats' `run` and `skip`); `embolusRows` in `src/scenes/u02-lesson.js`; the top-of-file constants of
`src/sim/white-game.js`, `src/sim/channel-measure.js`, `src/sim/platelet-crew.js`. To understand which strip note a
line really shows I also read `layerNote` / `pinNote` (`u02-lesson.js` 342-397), the L3 notes of `u02-world.js`
1465-1514, `embolusPicture` (`src/bio/v4-pictures.js` 168-176) and the H7 row of `plan-u02.js`. Nothing was run; no
frame was looked at. Every Mongolian row is still PROV (teacher's and physician's read open, SCRIPT 47.7).

## Verdicts

| Beat | Verdict |
|---|---|
| H5 "be the white cell" | **PASS** |
| H6 "turn time, measure, wipe" | **PASS** |
| H7 "be the platelets" | **PASS WITH FIX** (R-1 and R-2 major, R-3 and R-4 minor; no veto) |

What holds in all three:
- Strings: all 47 rows of WCEL (13), TIME (16), PLAT (18) are character-identical to SCRIPT 47.1-47.3; the templates
  TIME.tmpl.1 / .2 are as written. Terms per GLOSSARY: «цагаан эс» (G-006), «өөхний хуримтлал (товруу)» (G-067),
  «тохируулга» (G-139), «хэмжигч» / «дотор өргөн» (G-212 / G-213), «бүрхүүл» (G-071*), «ялтас (тромбоцит)» (G-007,
  never «эс»), «цусны бүлэн (тромб)» (G-086), «зүрхний шигдээс (инфаркт)» (G-079), «эмбол» (G-084). Each new term
  stands alone on its prompt.
- Constants: every bio value of tables 1.2-1.4, 2.2-2.4 and 3.2 is in the sim as ruled (cell 8 um -> 23.4 um, swallow
  1.2-3.0 s, capacity 5, mobility 1.0 -> 0.1, hand-on every 15 s in both rounds, assist 3 s, typical supply 3 / 2.5 s /
  no limit / 6 at FULL / 3 called, low 1 / 5 s / 3 in all; dial 25 -> 65, 10 years a turn, <= 5 years/s, stops 45 and
  65, stations A -0.9 mm and B at 40 %, wipe at half the length, removed always 0; 3 platelets, tray 5, tear patch
  only, cling 0.5 s, plug windows 0-1 / 1-6 / 4-9 / 7-14 s, shut at 14 s, replay R computed). No count, star or
  rising cue in the line code; the haptic is one fixed tick.
- Order: H5 is bio 1.7 exactly, WCEL.fbr.7 last (also on Skip). H6 puts the student's own "before" first (allowed:
  the wheel is locked until it is measured, F-244), then 45 (read-out -> TIME.fbr.1 -> TIME.fbr.2), 65 (read-out ->
  TIME.fbr.3 -> TIME.fbr.4 on main), wipe -> TIME.fbr.5 -> TIME.fbr.6 (-> .7), then the term pair for >= keyTermS;
  NOTE.note.12 and V.note.19 are pinned at both stops; {W} is the module's computed reading. The value-over-two-lines
  panel (WCEL.cap.1, TIME.cap.2 with «Өсгөлт {M}×») shows the magnification label with its instruction - no
  measurement is shown before its explanation. H7's run order is bio 3.5 exactly, embolus after the heart attack and
  as an earlier picture labelled «Загвар», never as its cause.

## Findings (H7 only)

**R-1 (major) - Skip path defines «зүрхний шигдээс» as the blockage itself.** `src/lesson/hands-beats.js:1446-1447`.
On Skip the student reads PLAT.fbr.4 «Цусны бүлэн (тромб) судсыг бөглөлөө.» and directly after it PLAT.fbr.9 «Энэ бол
зүрхний шигдээс (инфаркт).» - "this" then points at the blocked artery. A heart attack is the death of the muscle
beyond the blockage (F-113, F-114; the V4 definition V5-05.fbr.4 says so). In the run path PLAT.fbr.8 comes in
between; the skip path must keep it. Replace the two lines with:

```js
if (!seen.has('PLAT.fbr.4')) list.push({ id: 'PLAT.fbr.4', note: 'STEPV.note.5' });
if (!seen.has('PLAT.fbr.9') && !seen.has('PLAT.fbr.8')) list.push({ id: 'PLAT.fbr.8', note: 'STEPV.note.5' });
if (!seen.has('PLAT.fbr.9')) list.push({ id: 'PLAT.fbr.9', note: 'NOTE.note.33' });
```
(and in `plan-u02.js:409` `completes`: "+ PLAT.fbr.4, .8, .9, .10 (those not shown)").

**R-2 (major) - the label that makes "placing by hand" true is not on the strip while the hand places.**
`src/lesson/hands-beats.js:1052` and `:1055`. Ruling 3.1 makes placing platelets true only as a model "on condition
PLAT.note.1 «Биед ялтсыг урсгал авчирна.» while platelets are on the tray or the glove". A pin stands only until the
next page (`u02-lesson.js` 371-383), and PLAT.cap.2 - the page that stands for the whole act - pins PLAT.note.2
instead, so during placing the strip says only "three is an example number". Fix (NOTE.note.33 then keeps the
"what if" frame on the term page; PLAT.note.2 stays on PLAT.fbr.2, right after the third, where "three" is the topic):

- line 1052: `{ id: 'PLAT.cap.1', note: 'NOTE.note.33' },`
- line 1055: `note: 'PLAT.note.1',`

**R-3 (minor) - the empty channel during the clot's growth is unlabelled.** `src/lesson/hands-beats.js:1064`.
`platelet-crew.js` header (1) hides the flowing cells while the clot grows (as the V4 clot holds), and the world's L3
turns for that clock are NOTE.note.26 / NOTE.note.7 / NOTE.note.21 (`u02-world.js:1490`, ruling 3.2 "strip clock");
but PLAT.fbr.2 and PLAT.fbr.3 pin their own notes, which replace the world's, so for the 14 s nothing says the blood
is hidden (the replay VALUE in the clock field still labels the speed). Fix, if the scene hides the cells as the sim
says (if the cells stay drawn, leave this line as it is):

- line 1064: `{ id: 'PLAT.fbr.3', note: 'NOTE.note.7', on: () => !x.blocked, keep: () => !x.blocked },`

**R-4 (minor) - the embolus drawing enlarges the receiving vessel without NOTE.note.34.** `src/scenes/u02-lesson.js:677`.
The reused W6-02 drawing shows the piece stuck in a tiny vessel inside the muscle (`v4-pictures.js:169-174`); ruling
3.4 requires NOTE.note.34 «Булчин доторх нарийн судсыг томруулав.» whenever the receiving vessels are drawn. Nothing
pins it in `embolusRows`. Fix: directly after `setGlassClosed('embolus', true);` add

```js
// bio 2026-12-13 R-4 (ruling 3.4): the drawing enlarges the receiving vessel in the muscle.
setLayer(['NOTE.note.34', 'NOTE.note.33'], world.place);
```
(the first figure page, PLAT.fbr.11, then carries NOTE.note.34; hands-beats clears the layer after the picture), and
add `'NOTE.note.34'` to the H7 `strip` list at `src/lesson/plan-u02.js:407`. The V4 step W6-02 has the same gap
(outside this read; for the next pass).

## Not a finding (checked)

- H7 entry shows NOTE.note.33 as the caption with NOTE.note.19 before the far tear; V5-91.pan.1 with NOTE.note.19
  after it: as ruled (RC-15, F-237). PLAT.fbr.6 falls back to HAND.cap.6 line 1 without a pinch: as ruled.
- PLAT.fbr.8 shows right after PLAT.fbr.7 rather than at `motion-fell`: allowed (conditional sentence, ruling 3.3).
- H5 notes: V.note.4 and WCEL.note.1 both appear within any three consecutive pages from the first swallow, so
  WCEL.fbr.4 ("moves less and stays") always has the culture-and-mice label near it.
- H5 / H6 skip lists keep the required last lines (WCEL.fbr.7; TIME.fbr.6 after a TIME.fbr.5; the term pair).

## FACTS rows affected

None changed. Findings rest on F-113, F-114 (R-1), F-101 ruling B-1 and SCRIPT PLAT.note.1 (R-2), F-011 / F-154 and
NOTE.note.7 (R-3), F-190 and NOTE.note.34 (R-4). Rows F-243 to F-247 stand as written.

## Still open (unchanged, D-062)

The biology teacher's and the physician's read of SCRIPT 47 (every row PROV); the adult headset check of `hands=1`.
