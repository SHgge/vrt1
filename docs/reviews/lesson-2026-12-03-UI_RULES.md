# Lesson-design review of `docs/agent/UI_RULES.md` (DRAFT, 731 lines)        Verdict: CHANGES REQUESTED (1 blocking for the build, 10 major)

Reviewer: lesson-designer (co-owner of the file; wrote none of this draft). Written 2026-12-03, 14:00-14:45 +0800.
Reviewed: the working copy of `docs/agent/UI_RULES.md` at commit `537ae90`, against `docs/lesson/SCENES.md` (all 43 counted
steps, 4 EXTRA steps and 3 variants), `docs/content/GLOSSARY.md` (working copy as read at 14:15; its owner is editing it),
`docs/audio/SOUND_LIST.md` and `docs/art/ART_BIBLE.md`.
Findings: blocking for the build 1, major 10, minor 12, notes 3. Nothing blocks GATE 1 as a document.

NOTHING here is verified on a headset or with a student. Every count of characters below is a count of characters, not a
measured width: the font is not chosen (BACKLOG H-02) and UI_RULES itself says the binding test is the measured width.
Every Mongolian wording below is a PROPOSAL for `docs/content/SCRIPT.md` and `GLOSSARY.md`, whose owner is the
biomedical-content-expert; none is approved text.

What the verdict means. From the teaching side this is the right rule set, and SCENES was revised today to follow it: 23
of the 23 rows of its part J.4 are taken over (two with a narrower ruling, see section 5). The draft falls short in three
places that decide whether a 14-year-old can do the lesson: (1) the layout has no place for a still picture, although
thirteen steps and the rules' own UI-04 and UI-05 use one; (2) each of the short-label budgets is broken by at least one
wording the glossary proposes (section 3); (3) the hint ladder is now so patient that in 21 of 43 steps the first hint comes after the
time the step was given. Five rules are contradicted on purpose in SCENES, each for a stated teaching reason and each with
the UI rule as its fallback: `[CONFLICT UI-22]`, `[CONFLICT UI-27]`, `[CONFLICT UI-34]`, `[CONFLICT UI-46]`,
`[CONFLICT UI-51]`. The two owners have to settle those five before SCRIPT is written against the layouts.

## 1. Findings

"Asked" = the change to UI_RULES that this review asks its owner to make. This review edits nothing there.

| Id | Sev. | Rule | Finding, and why it matters for a grade 9 student or the teacher | Asked |
|---|---|---|---|---|
| LD-01 | BLOCKING (build) | UI-34, UI-41, UI-46, zone table | No home for a still picture. The four layouts (caption, explain, question, card) and the zone table give a diagram no place except four small picture cards or an 8 x 9 degree instrument slot. SCENES shows a diagram that must be read with one sentence in thirteen steps: the fit-check help pages, the controller drawing of S0-03, the patient card, the true-density fallback, the cross-section map at its two reveals and in the two-paths comparison, the branch map, the four drawings of S3-91, the saved-muscle-and-scar diagram, the cut through the mesh tube, the strut inset, the medic's log. These are the moments where the lesson's main ideas are checked against a prediction; a 160-pixel map cannot show "the channel is almost unchanged" beside the outline at age 15. UI-04 and UI-05 themselves speak of "a cockpit screen no wider than 15 degrees" that the zone table does not contain | A fifth layout of UI-34, "figure": one still picture, at most 2 BODY lines, one row of at most 2 buttons, with its heights worked out as for the others. State where a moving picture of at most 15 degrees (UI-04) may stand: inside a figure page, or in the read-out slot. SCENES uses the figure page already: `[CONFLICT UI-34]`, G-22 |
| LD-02 | MAJOR | UI-46, zone S | Two instruments at most, but the lesson has a third that must not come and go: the patient monitor (heartbeat needle and flow bar; one instrument, the ruling on SOUND_LIST SQ-19). It is the seen twin of the only continuous sound (SOUND_LIST F.1; "sound is never the only cue", UI-73), and it carries "the flow stops, the heart goes on" (S3-05) and "the flow is back" (S4-06). With two slots it has to share the read-out slot with the scan plate and the map, so it is absent in most steps and has to be found again each time; a student who does not hear loses the thread | A third, read-only, non-target place with a fixed position in every scene: proposed above the read-out slot (yaw 22-30 degrees on the non-writing side, elevation about +6 to -2.5). Drawn readings only, no words. SCENES: `[CONFLICT UI-46]`, G-21, with the fallback written out |
| LD-03 | MINOR | UI-43 against UI-68, UI-52 | UI-43 allows no text beyond 21 degrees of yaw; the instrument slots are at 22-30 degrees; UI-68 gives the dial marks BODY labels of at most 4 characters, and ART_BIBLE puts the stain label on the scan plate. The rules contradict each other, and 4 characters hold none of the time-dial words (section 3) | Say it once: instruments carry drawn marks and digits only (at most 4 characters); every word is in the reading panel. Correct UI-68 ("named in the caption"). SCENES is written that way |
| LD-04 | MAJOR | UI-34, UI-49, UI-51, UI-82, UI-83, UI-92 | The layouts leave out parts that steps need. (a) The card layout has no button: S2-07 needs "run to today" after the cards. (b) The question layout is full (21.5 of 22 degrees): where do the feature line after a wrong choice (UI-82), "written to your log" (UI-83) and a text hint go? (c) UI-49 says the last page carries the step's action; six steps act first and read afterwards (observe, then the sentence): S2-05, S2-06, S2-07, S3-05, S4-06, S5-04. (d) The menu and the teacher page hold eight or more items (continue, restart, six scenes, recentre, two sound settings, tap mode, presets, summary) and have no layout at all | (a) Allow one button row under the cards, or name the page turn as the button. (b) State that these lines REPLACE the question lines. (c) Allow "next" on the last page as the completing action. (d) A list layout for the menu and the teacher page, with its own budgets and paging |
| LD-05 | MINOR | UI-52, UI-11 against UI-34, UI-48 | "The step's panel shows the new value at BIG size for 2 s or more." In a dial step the panel is a caption: no title, 9 degrees high, and no text may change on a timer (UI-48). As written the read-out has no place and no way to leave | The BIG value is line 1 of the caption and stays until the next press (SCENES S0-06 does this); check the caption height for a 3.0 degree line plus one BODY line |
| LD-06 | MAJOR | UI-52 | (a) A strip field holds 20 characters; the three strip lines the glossary proposes have 35, 29 and 32 (section 3). (b) The note has no character budget. (c) "At most one note" meets scenes where two are in force: in S2-03 the enlarged fat particles AND the hidden flow; ART_BIBLE B.5 demands every label "while the object is in view". Without an order, the honesty labels - a selling point of the lesson - are shown by accident | Give the note a budget (about 40 characters, measured). Take the order of SCENES rule 9: what is hidden or speeded up while a run plays; then the exaggeration in view; then the standing note of the scene. Fields: value plus a drawn icon; captions at SMALL size |
| LD-07 | MAJOR | UI-34 numbers, UI-50, UI-56, UI-68 | Short-label budgets against real wording (section 3): control bar 10 - both glossary button names have 13 and the calm view has no name at all; button in a row of two 12 - "continue" has exactly 12 with wide letters, "try again" 16; stacked answer 26 - the true answers of P1 and P2 have 35 and 40, the glossary's "call 103 at once" 27; title 28 - two first-use forms the glossary prescribes have 31 and 34; card label line 8 - four of the glossary's risk-factor names fail (G-110, G-112, G-113, G-114), and "high blood pressure" (G-109) needs three lines; callout 20 - five of eleven fail; dial mark 4 - every time-dial word fails. A student-facing label that is shrunk, clipped or abbreviated on the spot is worse than none | Keep the budgets as guidance (the draft says so), but: run `audit:text-fits` on the rows of SCRIPT as soon as SCRIPT exists, before any code; ask GLOSSARY for a short form of every interface word; correct the stale header of `SCRIPT.md` ("2 lines per panel, about 12 words per line"). SCENES now uses picture cards where 26 characters are too few (P1, P2, P3, P4a) |
| LD-08 | MINOR | UI-35, RU-06 | Lines are broken by hand, never hyphenated, ragged right. Mongolian words are long (up to 13 letters in the glossary's own sentences), so a 45-character line fills to about 40: the glossary's 93- and 91-character first-use sentences for the tube and the balloon need 3 lines, not 2, and so do not fit a caption | Tell the script writer to plan on 40 characters per line, 80 per caption; a first-use sentence gets a page of its own before the task |
| LD-09 | MAJOR | UI-48, UI-86 | (a) The allowance counts title and body only; a question page also carries up to 78 characters of answers, a card page labels. (b) 10 characters per second is about 90 words a minute for this wording (mean word 5.7 letters): right as a floor for a slow reader, but with 15 s added the first hint comes 21 to 31 s after a panel appears, the second at 36 to 46 s, the skip outline at 66 to 76 s. In 21 of the 43 steps the whole target is 25 s or less. A student who is stuck gets no help inside the time of the step, and four steps waited out to the skip outline use the lesson's whole slack (240 s). The slowest students are the ones the hints exist for | Count every character on the page. Hint 1 at 8 s after the allowance where the action is a single press on a named target; 15 s only for searches (S1-04) and scans. Say that timers are per page. Do not write the allowance into the step targets of SCENES (those assume 15 characters per second); let the pilot's per-step seconds replace both numbers |
| LD-10 | MINOR | UI-86 | In question and card layouts hint 1 is "one slow pulse of all answers". For a prediction that says nothing: the student hesitates because a guess might be wrong. Hint 3 then outlines "Skip step", and a skipped prediction is logged "no prediction": the protocol the lesson rests on is lost exactly for the cautious student | In prediction steps hint 1 is one fixed line ("a guess is enough: no answer is wrong") and hint 3 repeats it instead of pointing at skip. SCENES says it once in words in the first prediction (S0-05) |
| LD-11 | MINOR | UI-56 | Two presses to skip: accepted, a slip must not cost a step. But the armed label "skip? press again" has to fit the 10 characters of the control bar, and the polite form the textbooks use has 14 | A drawn "armed" mark plus a label of at most 10 characters; or the armed line in the caption's hint line |
| LD-12 | MAJOR | UI-51, UI-92, UI-55, UI-97 | "The menu is the confirmation": accepted. But "new student" sits in the student's menu behind one confirming press. It erases the predictions and the log in the middle of a lesson, and one press does not stop a curious 14-year-old. Second, the teacher page opens by a 3 s press on a mark, "has no password because it can do nothing a student could not do through the menu" - once the routes leave the menu (the draft recommends that, rightly) this is no longer true: a student can set "Scene 3: skip" or the short route | "New student" on the launch panel and the teacher page only (`[CONFLICT UI-51]`, G-25). On the teacher page during a running lesson: presets set by the class link are shown but locked; a changed preset takes effect at the next "new student" |
| LD-13 | MAJOR | UI-22 (J.7 item 9) | "Resume in place" is right for a slip of the thumb and for the teacher's class pause, and SCENES takes it over. One case is wrong for the student: an authored animation cut in the middle (a time-lapse run, a replay stage, the tracer). After a pause of a minute, its second half is not an observation. And the tear of S3-03 would resume without the 2 s cue that RC-15 asks for - for the very student who looked away from it | Add to UI-22: an interrupted authored animation plays again from its start when the glass clears, the tear from its cue; step state is untouched. SCENES rule 4: `[CONFLICT UI-22]`, G-23. Answer to item 9: every step type can resume in place; no step restarts |
| LD-14 | MINOR | UI-21, UI-25 | (a) What does a thumb button do during a planned calm pause, where the student is already in the calm state? As written it would "leave the calm view" and end the pause unlogged. (b) The control is a toggle, so the teacher's spoken "calm view" opens the window of every student who is already resting | (a) A calm toggle during a pause changes nothing. (b) The teacher guide words the commands by state: "make your window dark" / "open your window" (SCENES F.2) |
| LD-15 | MINOR | UI-20, J.7 item 12 | UI-20 lets nothing move in the calm view; SOUND_LIST keeps a quiet heartbeat there, whose twin is a moving needle. One calm state should behave one way, and it is rehearsed in S0-03 before any heartbeat exists | In the calm view and both pauses: needle still, heartbeat silent, room tone only (SCENES rule 4, G-28; for the sound-designer to confirm) |
| LD-16 | MAJOR | UI-27 | At 28 minutes the strip shows "last scene" for the rest of the lesson. For the student this is a countdown in all but name (SCENES part D: no timer on screen), it takes the one note of the strip away from the honesty labels, and it does not help the student who is far behind: that student is cut off at 30 minutes in the middle of Scene 2 or 3 without the life message and the log | A one-press notice at the next step boundary, then a wrap-up: the call question of S3-06 if it was not reached, then the log (S5-04). SCENES pace keeper: `[CONFLICT UI-27]`, G-24. UI-28 (the 30-minute stop, lowered only, code on the panel) is accepted as written |
| LD-17 | MINOR | UI-26 | Headset time runs in the calm view, the menu and a pause the teacher calls. Right for safety, but a two-minute announcement costs every student two of their thirty minutes, and the teacher cannot see the minutes on the cast (UI-54, accepted) | No change to the rule. One line for the teacher guide; minutes on the teacher page (UI-92 already lists the summary: add the minutes) |
| LD-18 | MINOR | UI-91 (J.7 item 8) | Presets by link are the right tool for thirty headsets. Names are proposed in SCENES F.2 (`route`, `scene`, `s3`, `pause`, `last`, `stop`, `tap`, `sound`, `beat`, `ask`). The trap is the stored preset: yesterday's class ran with "Scene 3: skip", today's teacher opens the plain link, and Scene 3 is silently missing | The launch panel shows the presets in force in one line. A link without parameters means the defaults; only the teacher page sets a preset that outlives a link |
| LD-19 | MAJOR | UI-98, UI-96 | The question "continue / new student" comes after 10 minutes off the head (a number UI_RULES took from SCENES). In a station round the next student puts the same headset on within a minute or two, gets "welcome back - continue" and inherits the log, the predictions and the headset minutes of the student before. "Finish" does not lead to the question either | The threshold is a preset (`ask`): 600 s on the full route, 30 s on the short route. Always ask after "finish". SCENES F.3 changed its own number |
| LD-20 | MAJOR | UI-28, UI-92, UI-97 (J.7 item 10) | The log code. The default taken ("lift the headset, do not take it off, while you copy") is not a classroom procedure: thirty students writing six digits blind or peering under a headset, a controller in the hand. Ruling in SCENES E.2: six digits in two groups of three (accepted), shown on the log and on the 30-minute panel (accepted), and the student never copies it. The paper carries the number sticker of the headset and the round; an adult reads the codes off the teacher page after the lesson, in the pilot only | The teacher page lists the codes of the last six students of the headset, in order; "new student" keeps that list (it holds nothing that identifies a person) |
| LD-21 | MINOR | UI-54 | State line: digits only, no minutes - accepted; it removes a contradiction inside SCENES. A step id has to become digits | Format proposed: scene digit, two step digits, a space, calm-view uses, for example `204 1`; pauses `199` and `399`. Legend in the teacher guide |
| LD-22 | MINOR | UI-95 | The number match is better than a yes / no question and SCENES takes it over. Open from the teaching side: nobody knows how many of thirty students fail twice (R4: a third to a half are below the narrowest lens setting, which is not the same as "cannot read"). If it is five, five hands go up in minute 4 and the lesson of the other twenty-five waits. And the only way on is "Skip step", in the first step a student ever does | Pilot the failure share (DC-R4-06) before making a second failure a hand-raise event. After the second failure offer a named button for going on (logged `fit_unconfirmed`), so that skip is not taught as the normal way forward. A wrong card gets the neutral press feedback |
| LD-23 | NOTE | UI-90, UI-94 | Remote control: settled, impossible without a server. SCENES no longer contains a sentence that promises or debates it (G-01 closed, rule 13) | Nothing here. `docs/CONCEPT.md` line 107 and the agent files (J.3) are the main session's |
| LD-24 | MINOR | UI-67 | Holds: accepted. SCENES now names for every hold what a release keeps (S1-07 nothing; S4-03 the wire position; S4-04 the seconds already held in the band; S4-05 how far the mesh tube is open) and keeps every continuous hold at 5 s or less | The examples in UI-67 can cite those rows. "Tap instead of hold" should also be offered by the hint ladder of a hold step (hint 2), not only in the menu |
| LD-25 | NOTE | UI-68 | No backward step on a dial. For the age dial this removes "go back and compare" | Accepted. SCENES keeps the comparison on the map instead (the ring of age 15) |
| LD-26 | NOTE | UI-43, RC-04; ART_BIBLE D.14 | Not a teaching finding, noted for the owners: the cockpit must stay below -25 degrees in the forward 60 degrees (UI-43) and still cover 25 % of the view (RC-04); the art bible puts the label strip "along the sill" and a scale text on the console edge, which is nearer than anything may be read | For xr-interaction-engineer and cell-lookdev-artist |

## 2. Can every step of SCENES be laid out in the zones?

Walked through with the revised SCENES (each scene there has a "Layout" line). "Fits" = inside the zone table, UI-34, UI-43
and UI-46 as written.

| Scene | Control slot | Read-out slot | Reading panel | Fits? |
|---|---|---|---|---|
| 0 | magnification dial (S0-06) | - | card layout (S0-01, S0-05), explain layout (S0-02), captions | Yes, except the figure pages of S0-01 (help), S0-03, S0-04 (LD-01) and the monitor from S0-04 (LD-02) |
| 1 | time dial; "show platelets"; hold button "all cells"; tracer button | streak screen (8 degrees wide, inside the 15 of UI-05); scan plate; the two bars | captions; question layout for the three names; card layout for P1 and the outline cards | Yes with the monitor absent. S1-01 would need dial, streak screen AND monitor: three (LD-02) |
| 2 | age dial | small map | captions; card layout (P2, the risk cards); question layout (recap) | The dial steps fit. The two reveals and the two-paths comparison need the figure page (LD-01); "run to today" needs a button the card layout does not have (LD-04) |
| 3 | time dial; clock dial | scan plate; heart-muscle diagram | captions; explain layout (S3-01, two buttons of 8 and 12 characters); card layout (P3); question layout (P3b, the call) | Yes for S3-01 to S3-04 and S3-06. S3-05 is the monitor's step (LD-02). S3-91 is four figure pages (LD-01) |
| 4 | hold buttons "advance", "inflate"; "deflate", "withdraw", "contrast" | pressure gauge | captions; card layout (P4a); question layout (P4b) | Yes for the X-ray screen on the second shell and the model beside it (J.4 accepted this). The scar diagram, the cut and the strut inset are figure pages (LD-01); S4-06 is the monitor's second step |
| 5 | - | - | card layout (S5-01, S5-03), question layout (S5-02) | S5-04, the log, is a figure page with optional pages (LD-01) |

Consequences that are not findings: a full panel covers the middle of the world window (its top is at +9.5 degrees, the
window ends at +17), so a question can never point at something in the world; SCENES therefore asks every prediction on a
panel with pictures (S1-06, S2-02, S3-02, S4-02) and tests it afterwards in a task step. The name of the lesson's artery
(28 characters in the glossary proposal) cannot be a callout (20) and goes into the caption of S0-04.

## 3. The character budgets against real Mongolian wording

Counts include spaces. "Glossary" = the wording `docs/content/GLOSSARY.md` proposes (row id given); everything else is this
reviewer's PROPOSAL, written only to test the budget. Counted by script on 2026-12-03; widths not measured.

| Budget (UI-34 and others) | Wording | Characters | Fits? |
|---|---|---|---|
| Control bar, 10 | «Цэс рүү буцах» (glossary G-144) | 13 | NO |
| | «Алхам алгасах» (glossary G-143) | 13 | NO |
| | calm view: no glossary row; «Тайван горим» / «Түр зогсоох» (G-145 "pause") | 12 / 11 | NO |
| | short forms, PROPOSAL: «Цэс», «Тайван», «Алгасах» | 3, 6, 7 | yes |
| | armed skip, PROPOSAL: «Дахин дар»; polite form «Дахин дарна уу» | 9 / 14 | yes / NO |
| Button in a row of two, 12 | «Үргэлжлүүлэх» (glossary G-147) | 12 | at the limit; wide letters, measure first |
| | «Дахин оролдоорой» (glossary G-150) | 16 | NO |
| | «Хадгалах», «Шинэ сурагч», «Зүүн гар», «Баруун гар», «Энд үзэх», «Зургаар үзэх» | 8, 11, 8, 10, 8, 12 | yes |
| | «103 руу залгах» (glossary G-154) | 14 | NO (question layout instead) |
| Stacked answer, 26 | P1, true answer: «Хаа сайгүй, хананы дэргэд арай олон» (after G-057) | 35 | NO |
| | P2, key answer: «Хөндий бараг хэвээр, хана гадагш томорно» | 40 | NO |
| | «Тэр даруй 103 руу залгаарай» (glossary, section 3) | 27 | NO, by one |
| | «Үгүй, ханандаа хэвээр байна» (P4b) | 27 | NO, by one |
| | «Хэдэн арван минутын дараа», «Нэг хоногийн дараа», «Ус өгөөд амраана» | 25, 18, 16 | yes |
| Title, 28 | «Зүрхний титэм судас нарийсах өвчин» (glossary G-069) | 34 | NO |
| | «Судасны хатуурал (атеросклероз)» (first-use form the glossary prescribes, G-068) | 31 | NO |
| | «Зүрхний шигдээс (инфаркт)» (G-079), «Эрсдэлт хүчин зүйлүүд» (G-106) | 25, 21 | yes |
| Card label line, 8 (four cards) | longest word of: «таргалалт» (G-112), «хөдөлгөөний хомсдол» (G-113), «цусан дахь холестерин ихсэх» (G-110), «дасгал хөдөлгөөн» (G-114) | 9, 11, 10, 9 | NO |
| | «цусны даралт ихсэх» (G-109): three words of 5, 6, 5; two do not share a line of 8 | 3 lines | NO (2 lines allowed) |
| | «тамхи», «удамшил», «давсны» / «хэрэглээ», «чихрийн» / «шижин», «дасгал» | 5, 7, 6 / 8, 7 / 5, 6 | yes |
| Card label line, 11 (three cards) | «улаан эс», «ялтас», «цагаан эс» (G-005 to G-007) | 8, 5, 9 | yes |
| Callout, 20 | «зүүн титэм судасны урд салаа» (G-028) | 28 | NO |
| | «нимгэн бүрхүүлтэй хуримтлал» (G-073), «өөх залгисан цагаан эс» (G-018) | 27, 22 | NO |
| | «холбогч эдийн бүрхүүл» (G-071), «судасны рентген зураг» (G-102) | 21, 21 | NO, by one |
| | «идэвхжсэн ялтас», «фибриний утаслаг», «өөхөн хэсэг», «чиглүүлэгч утас», «дотор давхрааны эс» | 15, 16, 11, 15, 18 | yes |
| Dial mark, 4 | «1×», «10×», «100×» / «1000×», «20 000×» (glossary, section 3) | 2, 3, 4 / 5, 7 | the last two NO |
| | time dial: «Зогссон», «Бодит хурд», «Удаашруулсан» | 7, 10, 12 | NO |
| Strip field, 20 | «Өсгөлт 20 000× (1 м = бодит 50 мкм)» (glossary, section 3) | 35 | NO; as two fields 14 and 18: yes |
| | «Цаг: 5 000 дахин удаашруулсан» (glossary) | 29 | NO |
| | «20 улаан эс тутмын 1-ийг үзүүлэв» (glossary G-131) | 32 | NO |
| | «Хурдасгасан загвар: 37 жил = 5 минут» (glossary pattern) | 36 | NO |
| Strip note (no budget given) | «артери хэмжээтэй гуурсанд хэмжсэн»; «Өөхний хэсгийг томруулж, будаж үзүүлэв» | 33; 38 | needs a budget of about 40 |
| Caption, 2 x 45 | glossary first-use sentences G-097 (wire), G-099 (stent), G-063, G-071, G-081 | 67, 66, 80, 85, 74 | yes, 2 lines each |
| | G-096 (tube), G-098 (balloon) | 93, 91 | NO: 3 lines when broken at words |
| Full panel, 3 x 45 | G-067 (the deposit, 105); a Scene 3 takeaway with four ideas, PROPOSAL (114) | 105, 114 | yes, 3 lines |

Reading: the two sentence budgets (45 x 3, 45 x 2) hold for real wording if the script writer plans on 40 characters per
line. The short-label budgets do not: they need short forms that the glossary does not have yet, pictures in place of
words (SCENES took that route for four predictions and for the dial marks), or more width. The decision is the script
writer's and the two owners' together; this table is the evidence.

The hint arithmetic behind LD-09 (UI-48: T = 2 s + 1 s per 10 characters; UI-86: 15 / 30 / 60 s after T):

| Page | Characters counted by UI-48 | T | Hint 1 | Hint 2 | Skip outlined |
|---|---|---|---|---|---|
| Short caption (40) | 40 | 6 s | 21 s | 36 s | 66 s |
| Full caption (2 x 45) | 90 | 11 s | 26 s | 41 s | 71 s |
| Full panel (3 x 45) | 135 | 15.5 s | 30.5 s | 45.5 s | 75.5 s |
| Question page: 2 lines and three answers of 26 | 90 counted, 168 on the page | 11 s (18.8 s if all text is counted) | 26 s | 41 s | 71 s |

Steps of SCENES with a target of 25 s or less: 21 of 43 (counted by script from the "s" column of the revised file).

## 4. The questions of part J.7 addressed to lesson-designer

- Item 8, presets by link: parameter names in SCENES F.2; two requests in LD-18; the hand-over threshold `ask` in LD-19.
  The offline cache must serve the page whatever the query (quest-render-engineer).
- Item 9, does "resume in place" hold for every step type: yes for step state in all of them (read steps, dial steps,
  scans, holds as a release); interrupted animations play again (LD-13). No step has to restart.
- Item 10, the log code: LD-20.
- Item 12 was not addressed to anyone; a ruling is proposed in LD-15.

## 5. Taken over in SCENES without change, and the two narrower rulings

Taken over as written: dial by one press on the whole face (UI-68); hold numbers (UI-67); scan cone (UI-63); nothing to
read or press on the near console, every ray target at 1.0 m or more (UI-42); hint timers after the reading allowance and
the third hint (UI-86, with LD-09 and LD-10 open); skip in two presses (UI-56); the menu as the confirmation (UI-51);
captions of 2 lines with a reserved hint line (UI-34); one strip note at a time (UI-52, order added); fit check by number
(UI-95); the writing hand decides the dial slot (UI-60); the glass fades, no shutters (UI-13); the real-speed moment on a
screen of at most 15 degrees for at most 3 s (UI-05); state line in digits without minutes (UI-54); teacher long press in
every scene (UI-55); routes as presets (UI-91); any face button for the calm view (UI-21); "menu, Scene 4" in three
presses; calm-view uses only logged (UI-24, UI-88); time marks that can only be lowered (UI-28); the X-ray screen on the
second shell (UI-41).

Narrower rulings: the calm view resumes in place except for an interrupted animation (LD-13); the log code is digits but
is not copied by the student (LD-20).

Kept against the rule, each with its fallback written into SCENES: `[CONFLICT UI-22]` (LD-13), `[CONFLICT UI-27]` (LD-16),
`[CONFLICT UI-34]` (LD-01), `[CONFLICT UI-46]` (LD-02), `[CONFLICT UI-51]` (LD-12).

## 6. What this review did not and could not check

- Anything on a headset: legibility, whether 1.6 degrees is enough for Mongolian body text, whether a thumb button is
  pressed by accident, whether a 5 s hold tires a 13-year-old, whether the number match fails for many students.
- Reading speed: the 15 characters per second behind the step targets and the 10 behind UI-48 are both assumptions.
- Measured widths: no font is chosen; the 0.55 em advance is UI_RULES's own assumption.
- Parts A (flow limits), C.5 (canvases), H (presenter view), I (session edge cases) and K (checks) were read for
  consistency with SCENES only; their numbers belong to the other reviewers.
- The glossary was being edited while this was written; the counts are for the wording as read at 14:15.
