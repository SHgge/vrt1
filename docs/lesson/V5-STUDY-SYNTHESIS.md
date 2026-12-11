# V5 study synthesis: why V4 feels like a recording, what is possible, and what we do

Date: 2026-12-12. Author: the main session (T-011; decisions D-055..D-058). This file joins four studies; each claim
points at the study that carries its evidence. Nothing here was measured on a headset or with a student.

| Study | File | Status |
|---|---|---|
| Audit of V4 and four concepts (lesson-designer) | docs/lesson/V5-HANDS-ON-STUDY.md | committed 26c785a |
| Evidence, platform, comfort (realism-researcher) | docs/research/R14-hands-on-engagement.md | committed ae1ebd5; self fact-checked, abstracts only |
| Truth of each mechanic, constants, prompts (bio) | docs/reviews/bio-2026-12-12-hands-on-mechanics.md, FACTS F-224..F-241, SCRIPT 46 | committed a9c2abf; no human reader yet |
| Feasibility in this codebase (xr) | docs/reviews/xr-2026-12-12-hands-on-feasibility.md | short form; see the commit that adds it |
| QA of V4 as built | docs/reviews/qa-2026-12-11-v4.md | committed 773868c; verdict FAIL (4 major) |

## 1. The owner's judgement (D-055)

V4 lifted nothing: too boring, too plain; children want to try things with their own hands, not watch a recording.

## 2. What the audit measured (V4 main route, desktop driver, ee13696)

- The hand does something in 138 of 1,133 designed seconds: **12 %** (16 % of the reading-time model).
- 50 presses and 11 holds. 42 presses land on a panel or button; 8 on the world; **2 change the model**.
- Decisions that change what happens next in the story: **0**. The only thing that can go better or worse is the quiz.
- 82 pages, 4,477 characters of text (5-6.6 minutes of reading). No narration ships. The first 100 seconds are five
  text pages. The end panels (W9-W12) are 24 % of the time, 46 % of the text and 52 % of the presses.
- Verdict of the study: V4 is student-PACED, not student-DRIVEN; its main verb is "hold to play".

How it came to this: the concept fixed "one controller: aim, press, hold; no grab, no hand tracking" on day one
(CONCEPT section 4, UI_RULES rule 8). D-036 shortened the lesson by deleting its games (about 30 acts with something to
aim at, choose or get wrong); D-053 refilled it with correct text. Three rounds of polish kept the same verb. The main
session should have questioned rule 8 at D-046 ("the student mostly LOOKS and ACTS") and did not.

## 3. What the evidence says (R14)

- Watching inside a headset did worst and manipulating did best in the one randomised comparison found; but hands-on
  VR has also taught no more than watching when the controls were a burden, and more movement lowered learning in one
  field study. Liking is not learning (Cellverse: liked, no gain).
- What the successes share: the hand act IS the idea (squeeze = pump, pinch = block the supply); the controls cost
  almost no thought (two verbs, one new verb at a time, snap zones, no precision); the activity is guided; the student
  predicts first and produces something after. Goals, feedback and retry help a little; timers and rankings do not.
- The only game effects that reached real behaviour: rehearsing the real action (recognise the signs, call).
- Confidence: medium on the direction, low on every number for ages 13-15 (seven study rows include that age).
- Platform (documentation level): a web page on the Quest 3S gets both controllers with analog trigger and grip,
  buttons, a vibration pulse, and 25-joint hand tracking without flags. Bare hands have no haptics and need a
  permission; passthrough on the 3S is not confirmed by Meta's own page; body tracking, planes and depth are not usable
  in class. So: controllers first.
- Seated reach starting values: things come to the hand, 0.30-0.45 m in front of the chest at chest height or lower;
  small slow movements; nothing studied for long nearer than 0.5 m; chairs 1-1.2 m apart; wrist straps.

## 4. What may be shown (bio; the veto holder)

Five misconceptions the hands-on design should break: (1) "a greasy pipe that slowly closes" (it grows inside the wall,
bulges outward first; the sudden block is a clot); (2) "fate or fault" (risk is a count in a group, with chance);
(3) "a heart attack = the heart stops / wait and it passes" (one territory, still beating, call at once); (4) "the
doctor cleans the artery" (the stent presses one place aside; even the fastest rescue saved about half); (5) "you
would feel it / an old people's disease" (silent for decades, starts in the teens).

Binding for the slices (D-058): the grab makes a COPY of the heart; no colour change, the supply overlay and real
timing (motion falls over 10-30 s, returns from 17 s); the rescue's "saved" value is 50 / 20 / 15 / 10 by when help was
called, never by hand speed; each twin stands for 100 people, the student gives only healthy habits, and the result is
a FIXED count (11 / 9 / 7 / 5 of 100 for 0..3 habits; only WHO is marked is redrawn - bio ruling R-1, D-059, after a
drawn count showed the healthier twin level or worse in 9-39 % of single runs). No reward for a step of disease. Rejected as written: "the muscle pales", a ticking per-cent
of muscle, one twin with one fate, a finger push as the load on a cap, arm-pumping as exercise, carrying oxygen by hand.

## 5. The options that were weighed (lesson study, part B; all estimates)

| Concept | Main route | Hands share | Cost | Verdict |
|---|---|---|---|---|
| 1 «Аврах дуудлага» - a rescue mission with flashbacks | 13:05 | about 55 % | highest | most exciting; the rescue is outside the teacher's outcomes; its frame collides with bio |
| 2 «Ихэр туршилт» - a laboratory with two groups of 100 | 12:40 | about 57 % | medium | the safest good lesson and the fallback; least pull |
| 3 «Чиний гарт» - the student acts each step, then plays again with a lighter load | 14:40 (13:30 quiz on paper) | about 59 % | high | **chosen** (D-057) |
| 4 «Гараараа бүтээ» - assemble the model | 12:45 | about 54 % | lowest | least exciting |

Also weighed and deferred: bare-hand tracking (after a device check), a mixed-reality opening (later experiment),
free-roam sandboxes (the evidence is against them), in-app ranking (class total of ACTIONS on the board instead).

## 6. The decision (D-056, D-057, D-058)

- **Concept 3, «Чиний гарт».** Beats H1..H11 of the lesson study: hold the heart and squeeze its artery; ride; effort
  test; release a particle, turn time; be the white cell; turn time, measure, try to wipe the plaque off; be the
  platelets; the rescue (call 1-0-3, push the wire, squeeze the balloon); round 2 with a lighter load, the two groups
  of 100, keep one habit; five questions by touching (or on paper); a result card.
- **Hand grammar:** gloves on both controllers; one finger (trigger, grip as an alias): press at a thing = take (it
  stays on the glove until placed; nothing falls), squeeze = an analog amount, drag = move with the finger down; a still
  tray in front of the chest ("do near, see far"); one hand is always enough; the ray stays as the assist path; a ghost
  hand and the voice instead of text tutorials.
- **Rules amended for `hands=1` only:** UI_RULES rule 8, UI-70 (the reach envelope becomes binding), the `no-grab`
  audit. Stay: UI-74 (no hand tracking), no locomotion beyond D-047, no gore, the 30-minute cap, Calm one press away,
  bio's review of every student line.
- **Voice first (D-050):** at most one caption line of 40 characters per beat; the narration sheet gets a V5 version.
- **Built beat by beat** behind `hands=1`; each beat replaces its V4 counterpart, so a whole route always plays. V4
  (hands=0) is the fallback and keeps its QA findings to fix.

## 7. Plan and where it stands

| Phase | Content | State at the time of writing |
|---|---|---|
| 0 | The hands layer (take, pull, float, squeeze, poke, haptics), gloves and tools, the logic of the slices | being built (xr, art, sim) |
| 1 | H1 the heart in your hands: dev scene, then the lesson beat | next |
| 2 | H8 the rescue by hand (the tools' art and sim exist) | after 1 |
| 3 | H5 the white cell, H6 time wheel / measure / wipe, H3, H4 | later |
| 4 | H7 platelets, H9 round 2 and the twins' groups of 100, H10 the check by touching, H11 the result card | later |
| 5 | Stopwatch runs, three children, the pre / post pilot, the teacher's read, the release branch | owner |

The lesson study sized the whole of V5 at 16-20 working days of the agent team. One night builds phases 0-1 and, if
the battery lasts, part of phase 2.

## 8. How we will know it worked

Hand-active share 50 % or more (V4: 12 %); the first hand act within 20 seconds of the fit check; no stretch over 15
seconds without a possible act; 0 page turns in the story; a counterbalanced test with three children (V4's opening
against the slice); and a pre / post question set, because liking is not learning.

## 9. What is NOT known (honest list)

- Nothing was tried on a headset: the feel of the take, the reach from a classroom chair, the haptic beat, comfort of
  work at 0.3-0.45 m. An adult tries `hands=1` before any student.
- The age gap in the evidence; the single randomised study was read as an abstract.
- Bio's new rows and all 50 + 129 new student lines have had no human reader; the biology teacher must read them
  (D-025 item 6). Three wordings bio itself flags: «хавчаарай», «аюулд орсон булчин», «зүрхээр өвдөв».
- The 28-character caption budget against Mongolian word length; the narration (none recorded yet).
- The byte gate (about 4.6 kB gzip left before the hands code; it must load as its own chunk).
- V4's four major QA findings are still open in the fallback route.

## 10. For the owner on return

1. Try the link in docs/agent/STATE.md with `hands=1` (an adult first). Judge the feel before the content.
2. Confirm or change: the direction (concept 3), controllers first, a neutral model instead of "grandfather", the
   class total instead of ranking, the quiz by touching in VR against on paper.
3. Classroom: chairs 1-1.2 m apart, wrist straps, wiping controllers (goes into the teacher guide).
