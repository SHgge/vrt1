# R4 Comfort and UI for ages 13-15: flow around a seated viewer, a long session, and reading   Status: fact-checked

Date: 2026-12-03   Agent: realism-researcher / R4 investigate session   Fact-check: realism-researcher (independent), 2026-12-03   Domain review: pending (xr-interaction-engineer, lesson-designer)

Fact-check in one paragraph (details in "Review notes" and Appendix C): all 65 claims have a verdict (49 confirmed, 8 of them
with a corrected wording or number; 8 mixed; 8 unverifiable; one part refuted). Every rule now carries an evidence grade; no
comfort rule is measured in adolescents. Passages changed by the fact-check are marked "corrected by fact-check 2026-12-03".
The largest correction is a dependency, not a source error: the "few degrees per second" flow holds only at 10,000x slow
motion; at the 1,000x that R2 proposes for the near-wall view the flow is ten times faster and breaks RC-05 and RC-06.

Questions: Q1 vection with a stationary viewer; Q2 rest frames; Q3 flow presentation; Q4 time-lapse and scale change; Q5
session length, age rules, eyes; Q6 susceptibility; Q7 text legibility; Q8 UI placement; Q9 seated classroom use; Q10 audio
and narration; Q11 fear and distress. All eleven are answered below. The author's own REFUTE pass changed the text in six
places (marked "REFUTE pass"); the independent fact-check was done on 2026-12-03 (verdict column, evidence-grade table,
"Review notes", Appendix C).

Conventions used below. Claim types: **measured** (a study measured it; sample and age given), **documented** (a manufacturer,
standard or guideline states it), **folklore** (designer practice without a published measurement), **computed** (arithmetic by
this report from cited inputs), **opinion** (this report's inference). "ADULTS" marks data from adult samples: none of it may be
quoted as adolescent data. "Abstract only" or "search summary" means the full text could not be opened from this machine
(PubMed, PMC, Springer, SAGE, CORE and several university repositories refused automated access on 2026-12-03); the
fact-checker should open those pages in a browser.

## Summary

- No study measures comfort for objects streaming past a seated viewer in a stationary world; all thresholds found are for
  whole-scene motion in adults, and 13-15-year-olds are on average more susceptible than those adults.
- The flowing-blood view is low-to-moderate risk at 10,000x slow motion (2-13 deg/s near the seat) and moderate at 1,000x
  (24-129 deg/s; Appendix C). A moving BACKGROUND is what reads as self-motion: keep the wall and haze stationary behind
  the cells; the cockpit helps as occluder, fixation aid and rest frame but does not remove the sensation by itself.
  (Corrected by fact-check 2026-12-03: was "the cockpit alone does not protect ... a few deg/s, far below the anchors".)
- Other routes to discomfort: eyes following dense flow, speed changes (the pulse), 27 minutes of exposure, and optics:
  the Quest 3S's narrowest lens spacing, 58 mm, is about the mean interpupillary distance at age 13.
- Text at 20 pixels per degree: body 1.6 degrees (floor 1.4), nothing under 1.0, titles 2.4; contrast 7:1, light on dark;
  panels at 1.0-2.0 m; about 45 characters per line, half the current budget in `UI_RULES.md`. UI: controller ray and
  trigger, targets of 3 degrees or more, inside the forward cone; a one-press calm view. Planning estimate for 30 students:
  0-2 stop, 3-8 mild symptoms. Limits are starting values for device checks; after the fact-check 49 of 65 claims are
  confirmed (most from abstracts), 8 mixed, 8 unverifiable; the flow limits remain the author's extrapolations.

## Recommendations

Ranked, best first. Impact, cost and risk are H/M/L; confidence is H/M/L and follows from the evidence.

| # | Recommendation | Impact | Cost | Risk | Confidence | Based on |
|---|---|---|---|---|---|---|
| 1 | Make the artery wall and the haze stationary and always visible behind the flow; keep the cockpit as well, as one of two protections (occluder, fixation aid, rest frame), not as the only one (RC-02, RC-03, RC-04). Correct the wording in CONCEPT section 4 ("the main protection") to "the cockpit and the stationary vessel wall together". Corrected by fact-check 2026-12-03: was "treat the cockpit as an occluder and fixation aid, not as the protection" - a world-fixed foreground frame did reduce discomfort in adults (CL-15, CL-71) | H | L | L | M (stationary background: strong for vection, modest for sickness) | Q1, Q2; CL-07, CL-13, CL-14, CL-15, CL-17, CL-69, CL-70, CL-71 |
| 2 | Keep flow slow, single-axis and steady near the student; limit the pulse depth near the seat; seat the student across the stream (RC-05..RC-09) and verify with the flow-comfort dev scene before building scenes. Added by fact-check 2026-12-03: decide the slow-motion factor together with R2 BEFORE building Scene 1 - the limits pass at 10,000x and fail at 1,000x (decision 9; Appendix C); the dev scene must include a 1,000x and a 3,000x setting | H | M | M at 1,000x, L at 10,000x | M (direction), L (numbers) | Q1, Q3; CL-01..CL-05, CL-08, CL-20, CL-66, CL-67, CL-68 |
| 3 | Adopt the text size table and the 45-character line; cut the script to fit (RU-01..RU-06) and confirm with Mongolian text on the headset | H | M | L | M | Q7; CL-38, CL-40, CL-43, CL-48 |
| 4 | Build the calm view and the launch fit check first, with the shell (RC-12, RC-14); they are the app's answer to both sickness and distress | H | M | L | M | Q6, Q11; CL-09, CL-25, CL-36 |
| 5 | Measure the pilot students' IPD and record lens position, sharpness and symptoms; decide afterwards whether small-IPD students need an alternative (DC-R4-06) | H | L | M | M | Q5; CL-33..CL-36 |
| 6 | Two calm pauses at scene boundaries instead of one rest; total headset time at most 30 minutes (RC-13) | M | L | L | L | Q5; CL-11, CL-12, CL-29, CL-63 |
| 7 | Controllers only, ray plus trigger, targets of 3 degrees or more, required UI inside the forward cone (RU-08..RU-12) | M | L | L | H | Q8; CL-49, CL-53, CL-65 |
| 8 | Text first, narration as a matching companion, a recap at the end of each scene (RU-15) | M | L | L | M | Q10; CL-58, CL-59, CL-60 |
| 9 | Teacher guide: pre-lesson questions, content notice and opt-out, warning signs, cleaning; wipeable silicone face interfaces for shared headsets | M | L | L | M | Q6, Q9, Q11; CL-37, CL-55, CL-61, CL-62 |
| 10 | Fades for every scale change; no continuous zoom of the whole view; the age clock never speeds the flow (RC-10, RC-11) | M | L | L | M | Q4; CL-21, CL-22 |

## Decisions needed from the owner

1. **Age and accounts.** Meta requires a parent-managed account for ages 10-12 and lets 13+ use a standard account; a policy
   for managed (organisation) accounts is reported to exclude under-16s. Are all students 13 or older on the lesson date, and
   which account type is on the school's headsets? Options: (a) confirm 13+ and use standard accounts under the school's
   responsibility; (b) include 12-year-olds only with a parent-managed account and consent; (c) under-age students follow on
   the cast screen. Recommended: (a) with (c) as the fallback; track R7 confirms the account type.
2. **Small interpupillary distances.** The Quest 3S starts at 58 mm; a sizeable share of 13-14-year-olds are below it.
   Options: (a) fit check at launch plus the screen alternative for students who cannot get a sharp image; (b) also borrow a
   Quest 3 (53-75 mm) for those students; (c) ignore. Recommended: (a), and measure in the pilot before deciding on (b).
3. **Rest pattern.** One eyes-closed rest at class minute 15 (current concept: 10 then 19 minutes in VR) or two calm pauses
   of about a minute at the scene 1/2 and 3/4 boundaries. Recommended: two pauses, headset time at most 30 minutes.
4. **Text budget.** Legible Mongolian text allows about 45 characters per line and 3 lines per panel on a panel that fills
   the comfortable field. Options: (a) shorten the script to that budget; (b) keep longer text and accept smaller letters
   (not recommended); (c) page long text over several panels. Recommended: (a) with (c) where needed.
5. **Narration.** Evidence favours on-panel text as the main channel. Options: (a) text only; (b) text plus short recorded
   Mongolian narration that says the same thing; (c) narration-led. Recommended: (b) if a good voice recording is feasible
   for the competition date, otherwise (a).
6. **Shared-headset hygiene.** Buy wipeable silicone face interfaces and wipes for each headset (the fabric interface of
   the 3S must not be cleaned with alcohol). Recommended: yes.
7. **Content notice and opt-out.** Tell students (and, if the school requires it, parents) beforehand that the lesson shows
   a heart attack, and offer a no-questions alternative (the cast screen). Recommended: yes; wording by the teacher.
8. **The heartbeat on screen.** At 10,000 times slower one heartbeat would last almost three hours, so a visible once-a-second
   surge is a second, symbolic time base. Options: (a) show the surge and label it honestly; (b) carry the heartbeat by
   sound and a cockpit gauge only, with steady flow. Recommended: (b) near the student with a mild version of (a) in the
   distant core; biomedical-content-expert words the label.
9. **Slow-motion factor near the student (added by fact-check 2026-12-03).** R2 proposes 1,000x for the near-wall view so
   that cells visibly move; this report's flow limits (RC-05, RC-06) were computed for 10,000x. At 1,000x cells 1-2 m from
   the seat cross the view at 32-45 deg/s on average and 78-109 deg/s at the diastolic peak, and cells 5 m out move at
   1.7-4.1 m/s: inside the range where adults reported symptoms within minutes (CL-66, CL-67, CL-68), although those
   studies used whole-field patterns or forced tracking. Options: (a) 10,000x near the seat, 1,000x only as a short,
   student-triggered "time dial" step; (b) about 3,000x with steady (mean) flow, which just meets RC-05 and RC-06;
   (c) 1,000x throughout and relax the limits after a device check. Recommended: (b) or (a), decided on the headset with
   DC-R4-01 extended to 10,000x / 3,000x / 1,000x. Fact-check note on decision 1: Meta's managed-solutions policy sets 16
   for a personal managed account but 13 for shared mode with unidentified users (CL-24), so option (a) is compatible
   with a school-managed fleet in shared mode. Note on decision 2: the IPD figures are distance values (CL-34); the
   shares stand. Decisions 3-8 are unchanged, but decision 3 now rests on less: no read source shows that short pauses
   reduce symptoms (CL-32), so the two pauses are justified by learning (CL-60) and prudence.

## Starting point: the sibling report

`../VRbioMicroscopeDev/docs/research/R5-vr-interaction-comfort.md` was read on 2026-12-03. Its status is `draft`: only Q0 (code
grounding), Q1 (hand tracking) and Q2 (grab patterns) are written; its comfort questions (Q5 age and session length, Q6
locomotion, Q8 UI sizes, Q9 classroom) are still "(pending)". So there are **no comfort conclusions to inherit**; this report
answers those questions from scratch for this project. What is taken from the sibling report (not repeated here):

- Quest 3 hand tracking: about 1.7 cm positional error, about 30 Hz by default, no haptics, and a palm pinch that is reserved
  for the system and can leave the WebXR session (sibling R5 Q1, items 2, 5, 6). Consequence here: controllers are the default
  input (Q8).
- The sibling app used smooth locomotion and smooth turning (sibling R5 Q0). This project has neither, by rule (AGENTS.md).

## Findings per question

### Q1 Vection and cybersickness when the viewer is stationary and the surroundings move

- Answer: sickness from visual motion with a still body grows with (a) how much of the view the moving pattern covers, (b)
  whether the moving pattern is seen as the BACKGROUND (the thing the brain takes as "the world"), (c) speed, up to a plateau,
  (d) CHANGES of velocity, with a worst band around 0.2-0.4 Hz, (e) motion on more than one axis, and (f) exposure time.
  Constant, single-axis, slow flow seen in front of a visibly stationary background is the mildest case in the literature.
  No measured threshold exists for "objects streaming past a seated viewer in a stationary world"; every dose-response number
  below comes from whole-scene motion (the stronger stimulus) in ADULTS.

Evidence, by property:

1. **Vection is neither necessary nor sufficient for sickness, but the two share causes.** Review (Keshavarz, Riecke,
   Hettinger, Campos 2015, Frontiers in Psychology 6:472): vection often occurs without sickness; whether sickness occurs
   without any vection is unresolved; steady vection is less provocative than vection that changes. Source:
   https://www.frontiersin.org/articles/10.3389/fpsyg.2015.00472/full (accessed 2026-12-03; first 100,000 characters read).
   Claim type: documented (review of measured studies, ADULTS).
2. **Speed: rises, then plateaus.** So, Lo and Ho 2001 (Human Factors 43(3):452-461, PMID 11866200): 96 Chinese men, 30 min
   in a head-steered HMD environment, eight fore-and-aft speeds of 3, 4, 6, 8, 10, 24, 30 and 59 m/s RMS; nausea and vection
   ratings rose with speed from 3 to 10 m/s and levelled off above 10 m/s; speed changed how soon symptoms began, not how fast
   they grew. Source: https://www.ieda.ust.hk/dfaculty/so/pdf/So-et-al-2001a-HumanFactors.pdf (PDF did not load; figures from
   the abstract via search summary and the PubMed record https://pubmed.ncbi.nlm.nih.gov/11866200/, accessed 2026-12-03).
   Claim type: measured (ADULT men; self-motion through a scene, not object flow; scene scale not stated in the abstract, so the
   m/s values cannot be converted to deg/s here). For rotation of the whole surround, Hu, Stern, Vasey and Koch 1989 (Aviat
   Space Environ Med 60) found symptoms increasing with drum speed up to 60 deg/s among 15, 30, 60 and 90 deg/s, 60 adults.
   Source: https://ntrs.nasa.gov/citations/19890051217 (abstract via search summary, accessed 2026-12-03). Measured, ADULTS.
   Fact-check 2026-12-03 (PubMed abstracts): symptoms in Hu 1989 FELL again at 90 deg/s, so 60 deg/s is the worst speed
   of whole-surround rotation, not a threshold below which motion is comfortable. Lower speeds are not symptom-free: a
   steady 30 deg/s drum gave a total SSQ of 24 after a few minutes (CL-68); with the eyes held on a fixation point,
   sickness still rose over 2, 14 and 34 deg/s (CL-66); and following a single dot at 27 deg/s with the eyes produced
   as much sickness as a full field of dots (CL-67). No read source reports a speed below which nothing happens.
3. **Changes of velocity are worse than steady flow.** Bonato, Bubka, Palmisano, Phillip and Moreno 2008 (Presence
   17(3):283-292): 5 min of optic flow that alternately expanded and contracted produced more sickness (SSQ) than flow that
   expanded steadily; the authors' conclusion is that "changing vection" makes sickness worse. Source:
   https://ro.uow.edu.au/hbspapers/1651 (abstract via search summary; repository returned 403; accessed 2026-12-03).
   Measured, ADULTS. Meta's guidance says the same as a rule: keep accelerations brief and infrequent, prefer fixed speeds
   (https://developers.meta.com/horizon/design/locomotion-comfort-usability/, updated 2025-12-17, accessed 2026-12-03;
   documented).
4. **Frequency of oscillation: worst at 0.2-0.4 Hz.** Diels and Howarth 2013 (Human Factors 55(3):595-604): 24 participants
   watched random-dot flow simulating fore-and-aft oscillation at 0.025 to 1.6 Hz; sickness peaked between 0.2 and 0.4 Hz and
   fell at lower and higher frequencies; advice: for stationary observers avoid about 0.2-0.4 Hz. Source:
   https://repository.lboro.ac.uk/articles/journal_contribution/Frequency_characteristics_of_visually_induced_motion_sickness/9346865
   (abstract via search summary; PDF returned 403; accessed 2026-12-03). Measured, ADULTS. This is the key number for the
   heartbeat surge (Q3).
5. **Field of view covered.** Lin, Duh, Parker, Abi-Rached and Furness 2002 (IEEE VR 2002, pp. 164-171): 10 participants,
   driving simulator, FOV 60, 100, 140, 180 degrees; SSQ and presence rose with FOV and approached an asymptote beyond 140
   degrees. Source: https://ieeexplore.ieee.org/abstract/document/996519 (abstract via search summary, accessed 2026-12-03).
   Measured, ADULTS, n = 10. The Quest 3S shows about 96 degrees horizontally (Q7), i.e. inside the rising part of that curve:
   every degree of moving pattern removed from the view should help.
6. **Peripheral versus central.** Brandt, Dichgans and Koenig 1973 (Exp Brain Res 16:476-491): with equal areas, a peripheral
   moving stimulus dominated circular vection and a central stimulus up to 30 degrees across was seen as object motion. Source:
   https://link.springer.com/doi/10.1007/BF00234474 (abstract via search summary, accessed 2026-12-03). Measured, ADULTS. Later
   work (Post 1988; Andersen and Braunstein 1985) induced vection with central displays as small as 13.5 degrees, so
   "central flow is safe" is NOT established; what the later work agrees on is the next point.
   Fact-check 2026-12-03: Brandt 1973 has no abstract in PubMed or OpenAlex and was not read (Unverifiable); Post 1988 and
   Andersen and Braunstein 1985 were not checked. Read instead: Howard and Heckmann 1989 (CL-69: a central display
   induces vection alone or through a window in a stationary surround) and Stern 1990 (CL-70: a view restricted to 15
   degrees greatly reduced vection and reduced symptoms). Both directions are therefore measured: a small central
   field reduces vection and sickness, but does not abolish vection.
7. **Background versus foreground decides whether flow is read as self-motion.** Ohmi, Howard and Landolt 1987 (Perception
   16:17-22): vection follows the display PERCEIVED as more distant. Brandt, Wist and Dichgans 1975 and Howard and Howard 1994
   (Perception 23(7):745-751): stationary objects seen BEYOND a moving display suppress vection; stationary objects in FRONT of
   it do not, and can even speed its onset because they add relative motion. Sources:
   https://journals.sagepub.com/doi/10.1068/i0671 and search summaries of the Perception abstracts (accessed 2026-12-03; full
   texts not opened). Measured, ADULTS, rotating displays. Consequence: a cockpit frame (foreground) alone does not make the
   flow benign; a visibly stationary artery wall BEHIND the cells does (Q2).
   Fact-check 2026-12-03: confirmed from eight PubMed abstracts listed under CL-07 and three more (Telford 1992, PMID
   1437452; Heckmann and Howard 1991, PMID 1762872; Seno 2009, PMID 19782099), including LINEAR vection (Nakamura
   2006: a static pattern behind the moving one inhibits, in front of it facilitates; Ohmi and Howard 1988: a stationary
   background suppresses forward vection, more weakly than circular vection; Seya 2014: background flow dominates).
   Brandt 1975 itself could not be read. Two limits the original text did not state: (a) every one of these studies
   measured VECTION, none measured sickness; (b) a stationary background is not a guarantee - a moving display nearer
   than a stationary textured surround still produced weak "contrast-motion" vection in the display's direction (CL-69).
8. **Direction.** Bubka, Bonato and Palmisano 2007 (Aviat Space Environ Med 78(4):383-386): 16 adults (mean age 24.4), 5 min;
   steadily EXPANDING flow (as if moving forward) gave a mean total SSQ of about 28 against about 17 for CONTRACTING flow.
   Source: https://ro.uow.edu.au/hbspapers/1951 (abstract via search summary, accessed 2026-12-03). Measured, ADULTS.
9. **Number of axes.** In the 2015 review, Bonato et al. 2009 and Keshavarz and Hecht 2011 found more sickness with rotation
   about two or three axes than about one, with vection unchanged (source as item 1). Measured, ADULTS.
10. **Contrast, density and spatial frequency.** In the 2015 review, Webb and Griffin 2003 found that denser dot fields
    increased vection but not sickness (source as item 1). Vection strength increases with luminance contrast, mean luminance
    and spatial frequency of a grating (Exp Brain Res study indexed at https://ro.uow.edu.au/test2021/3195, search summary,
    accessed 2026-12-03). A Hong Kong UST thesis reports sickness rising with scene spatial frequency up to 0.076 cycles per
    degree and then levelling off (search summary of
    https://www.ieda.ust.hk/dfaculty/so/E-thesis/CHEN-Daniel-2014-OCR.pdf, not opened). Measured, ADULTS, weak: direct
    evidence that lowering contrast lowers SICKNESS was not found. Meta recommends plain textures and less edge detail in fast
    motion (source as item 3; documented).
11. **Fixation.** Fixating a stationary point reduced sickness in several studies (Stern 1990; Flanagan 2002; Webb and Griffin
    2002, as cited in the 2015 review and in Hemmerich et al. 2020) while leaving or even raising vection. Source as item 1.
    Measured, ADULTS. A reading panel or a scan target fixed to the cockpit is such a fixation point.
12. **Duration.** Kennedy, Stanney and Dunlap 2000 (Presence 9(5):463-472): across systems and large samples, sickness rises
    about linearly with exposure duration and falls with repeated sessions. Source:
    https://dblp1.uni-trier.de/rec/journals/presence/KennedySD00.html and abstract (search summary, accessed 2026-12-03).
    Measured, ADULTS. The 2020 meta-analysis (Saredakis et al., 55 articles, 3,016 participants, mean ages 19.5-80) found total
    SSQ 23.47 for exposures under 10 min, 33.42 for 10 min or more and 27.35 for 20 min or more (difference not significant,
    p = 0.066). Source: https://www.frontiersin.org/journals/human-neuroscience/articles/10.3389/fnhum.2020.00096/full
    (accessed 2026-12-03). Measured, ADULTS. Details in Q5.

13. **No vection does not mean no sickness (added in the REFUTE pass).** Fixation lowered sickness while vection stayed the
    same (item 11), and Ji, So and Cheung 2009 (Human Factors 51(5):739-751) set out to separate the effect of the eye
    movements that follow a moving pattern (optokinetic nystagmus) from the effect of vection; the 2015 review reads that
    study as the one case of sickness without vection (item 1). Source: https://dblp.uni-trier.de/rec/journals/hf/JiSC09.html
    and the review (results section of the 2009 paper not opened). Measured, ADULTS. Consequence: a student who feels
    perfectly still can still get tired eyes, headache or queasiness from minutes of following streaming cells with the
    eyes. The stationary-background argument of Q2 removes the self-motion route, not this one; fixation targets, short
    exposure to dense flow and the calm view address it.
14. **Frequency versus velocity: sources disagree (added in the REFUTE pass).** Chen, So, Kwok and Cheung 2012 (conference
    paper, HKUST) tested fore-and-aft visual oscillation from 0 to 0.8 Hz and report that nausea "did not change with
    frequency" and that velocity, not frequency or amplitude, dominated; this contradicts a clean frequency peak (item 4).
    Source: https://www.ieda.ust.hk/dfaculty/so/pdf/Chen-et-al-2012-EHF2012.pdf (search summary, accessed 2026-12-03; PDF
    not opened). Measured, ADULTS. Read together: keep BOTH the speed and the speed changes low; do not rely on "1 Hz is
    outside the bad band" alone.
    Fact-check 2026-12-03: the Chen 2012 paper could not be opened (CL-05 Unverifiable). Two abstracts that were read
    widen the uncertainty instead of resolving it: real horizontal oscillation is most nauseating near 0.2 Hz (CL-72),
    which matches item 4, but Duh et al. 2004 found conflicting visual and vestibular cues most sickening near 0.06 Hz,
    below the range item 4 calls bad. So the low edge of the band to avoid is not established; the safe statement is
    "no periodic speed change slower than about 0.8 Hz", and RC-08 was changed to say that.

- Claim type for the answer: measured for the single properties (all ADULTS); opinion for the ranking and for the statement
  that no threshold exists for object flow (searched; not found).

### Q2 Rest frames: does a static cockpit reduce sickness, and what makes it effective

- Answer: the evidence for rest frames is **mixed and modest**. What works in measured studies is a stationary reference that
  is (1) fixed to the real world, not to the head, and (2) perceived as the background or as the world itself (a horizon, a
  grid or clouds behind the content, a room seen around a window). What does not hold up is the small head-locked object (the
  "virtual nose": the one positive peer-reviewed study failed a preregistered replication). A cockpit is a world-fixed
  FOREGROUND frame: it helps mainly by hiding moving pattern (less field of view covered) and by giving the eyes fixed things
  to look at, not by "telling the brain it is still". The cockpit must therefore not be the only stationary thing: the artery
  wall behind the cells has to be visibly still as well. Then the scene is the "river from a bridge" case.

Fact-check balance (2026-12-03; the conclusion "the cockpit alone is not the protection" was attacked from both sides):

- What SURVIVED. For the sensation of self-motion the foreground-versus-background rule is one of the better replicated
  findings in this report: eleven adult studies read as abstracts agree that vection follows what is seen as the
  background, that a stationary background suppresses it (circular and linear), and that a stationary FOREGROUND does not
  suppress it and often strengthens or hastens it (CL-07, CL-69). A window in a stationary surround does not stop it
  (CL-69). Meta's 2017 note says the same without data (CL-17). No read study contradicts this.
- What was OVERSTATED. "Helps mainly by hiding moving pattern ..., not by telling the brain it is still" and "not the
  protection" go further than the evidence. Sickness is not the same as vection (CL-09, CL-66, CL-67), and for SICKNESS
  the direct trials favour foreground structure at least as much as background structure: a world-fixed net round the
  viewer let 44 adults travel further before discomfort (CL-15); a semi-transparent rest frame reduced sickness against
  none (CL-71, n = 12); restricting the view to 15 degrees and giving a fixation target each reduced symptoms (CL-70).
  The evidence that a stationary BACKGROUND reduces sickness is thinner than the report implied: two small studies of
  an independent visual background with exposures of minutes (CL-13) and one small effect of a horizon line (CL-14).
- What is MISSING on both sides. No study compares a cockpit with and without a stationary world behind the moving
  objects; none has the camera at rest with objects streaming past; none is in adolescents; one head-fixed cue (the
  virtual nose) failed a preregistered replication (CL-16).
- Honest wording for the concept: the cockpit and the stationary vessel wall are two protections that work by different
  routes (cockpit: less moving area, something still to look at, a rest frame; wall and haze: the "world" stays still,
  so the flow reads as objects passing). Neither is proven sufficient alone; both are cheap; the staging should keep
  both. Evidence grade: measured in adults (vection: strong; sickness: modest and for camera travel), extrapolated to
  object flow and to ages 13-15.

Evidence:

1. **Independent visual background (IVB).** Prothero's rest-frame hypothesis: sickness comes from conflicting cues about what
   is stationary; an earth-fixed background that agrees with the inner ear reduces it. Prothero et al. 1999 (Aviat Space
   Environ Med) reported that a stationary grid seen behind the moving content reduced simulator sickness while vection was
   unchanged (as summarised in the 2015 review, Q1 item 1). Duh, Parker and Furness (CHI 2001, pp. 85-89): for low-frequency
   scene motion, less balance disturbance with the IVB; in a driving simulator (Presence 13(5), 2004) participants reported
   less sickness with a stationary IVB. Sources: https://research.polyu.edu.hk/en/publications/an-independent-visual-background-reduced-simulator-sickness-in-a-/
   and https://research.polyu.edu.hk/en/publications/an-independent-visual-background-reduced-balance-disturbance-evok/
   (abstracts via search summary, accessed 2026-12-03). Measured, ADULTS, small samples; effect sizes not in the abstracts.
2. **Earth-fixed horizon.** Hemmerich, Keshavarz and Hecht 2020 (Frontiers in Virtual Reality 1:582095): HTC Vive, 14-minute
   starfield flight with random camera motion, n = 22 analysed (ages 19-33; 8 more had quit with severe sickness). Only the
   earth-fixed horizon line reduced sickness (contrast t(63) = -2.905, p = 0.005); an earth-fixed fixation cross and a
   horizon that moved with the camera did not; the authors call the effect small. Source:
   https://www.frontiersin.org/articles/10.3389/frvir.2020.582095/full (accessed 2026-12-03). Measured, ADULTS.
3. **Static frames in an HMD.** Cao, Jerald and Kopper 2018 (IEEE VR, pp. 105-112): two multi-day within-subject studies, 44
   subjects in total, virtual travel with a static rest frame (a metal-net cockpit-like structure fixed around the viewer) or
   a dynamic one (opacity follows visual motion); with either, users passed more waypoints before stopping from discomfort,
   and the static frame gave better real-time comfort ratings. Source: https://dblp.uni-trier.de/rec/conf/vr/CaoJK18.html and
   abstract (search summary, accessed 2026-12-03). Measured, ADULTS; numbers not in the abstract. The same group later noted
   that such frames block much of the peripheral view, like a field-of-view restrictor
   (https://www.frontiersin.org/journals/virtual-reality/articles/10.3389/frvir.2021.604889/full, accessed 2026-12-03).
4. **Virtual nose: do not rely on it.** Wienrich et al. 2018 (VS-Games) reported less sickness with a nose. Yip, Ng, Lau and
   Saunders 2024 (Cognitive Research: Principles and Implications), preregistered, n = 32 with over 90 % power for the earlier
   effect: no difference, effect size dz = -0.02 (95 % credible interval -0.37 to 0.33). Source:
   https://link.springer.com/article/10.1186/s41235-024-00593-3 (abstract via search summary; page redirects to a login;
   accessed 2026-12-03). Measured, ADULTS.
5. **Null results exist.** A 2025 Virtual Reality paper is summarised as stating that several kinds of rest frame, including
   a cockpit-style one, did not significantly reduce sickness, and a review reports no significant difference between a
   head-fixed rest frame, field-of-view restriction and blurring. Source: https://link.springer.com/article/10.1007/s10055-025-01116-1
   (search summary only; page not opened; accessed 2026-12-03). Unverified detail: which cockpit study is meant.
   Corrected by fact-check 2026-12-03: was "a 2025 paper found that rest frames, including a cockpit-style one, did not
   reduce sickness". The abstract of that paper (OpenAlex, DOI 10.1007/s10055-025-01116-1; CL-71) says the opposite on
   the main point: changing the DENSITY and OPACITY of the rest frame made no significant difference (n = 18), but the
   chosen frame reduced sickness compared with no frame (n = 12); it does not mention a cockpit. The search summary
   was wrong. The null results that stand are the virtual nose (item 4), the fixation cross and camera-fixed horizon
   in Hemmerich 2020 (item 2), and the comparison among mitigation methods in the unread review.
6. **Where the stationary reference must be.** Vection research (Q1 item 7): stationary structure in the background suppresses
   self-motion; stationary structure in the foreground does not. Meta's own locomotion research note agrees: a static world
   "is most effective when it is in the background", and it describes the "window into the moving world" technique, in which
   moving content is seen through a window in a static surround. Source:
   https://developers.meta.com/horizon/blog/research-into-comfortable-locomotion/ (Tom Heath, 2017-10-02, accessed 2026-12-03).
   Documented (qualitative, no data). Meta's current design page recommends cabins and cockpits to "naturally obscure parts
   of the environment", opaque geometry in the periphery, and independent visual backgrounds
   (https://developers.meta.com/horizon/design/locomotion-comfort-usability/, updated 2025-12-17). Documented.
7. **How much of the view, what opacity.** No measured dose-response for cockpit coverage or opacity was found. Cao 2018
   compared opacities only as static versus motion-dependent; the granulated rest-frame paper (item 3, second link) tested 25,
   50 and 75 % density for task performance, not sickness. Not found.
   Fact-check 2026-12-03: one measurement now exists and it is a null: density and opacity of a rest frame did not change
   sickness in 18 adults (CL-71). So RC-04's "at least 25 % of the view" has no dose-response behind it; the only
   coverage figure with a measured effect is the extreme one (a view restricted to 15 degrees, CL-70).

River from a bridge, or self-motion? (opinion, resting on Q1 items 5-8 and Q2 items 1, 2, 6)

- A person on a bridge sees the water move and the banks, the bridge and the horizon stand still, and the still things include
  the most distant ones. The brain assigns the motion to the water. The well-known failures (a neighbouring train pulling out,
  staring straight down at the water from a bridge) happen when the moving pattern fills the view and nothing stationary is
  seen beyond it.
- "Cells flowing past a fixed cockpit" is the bridge case IF the student can always see stationary structure beyond or beside
  the cells. It turns into the train case if the cells become a dense wall that fills the windows and hides the vessel wall,
  or if the haze beyond the cells drifts with them.
- Design choices that push it to the benign side, in order of expected effect:
  1. The vessel is anchored to the student: the endothelial wall is stationary relative to the cockpit and stays visible in
     every view direction that also shows flow (wall texture with clear, large features; branch openings; the plaque).
  2. The haze that hides the far lumen is static (a fog colour, not a drifting particle field), so the "most distant thing"
     never moves.
  3. The cockpit frame is world-locked (it stays put when the head turns), opaque, and covers part of the periphery (floor,
     sill, pillars, canopy ribs); it never moves, tilts or vibrates with the heartbeat.
  4. Flow goes in ONE direction along one axis, with no swirl of the whole field around the viewer. The swirl at a branch is
     shown as a local feature at a distance, not as a pattern that wraps the cockpit.
  5. The densest and fastest flow (the red-cell core) is far away and partly hazed, so it covers a small solid angle with low
     contrast; near the student the flow is the sparse, slow near-wall layer (real physiology: R2).
  6. Tasks give the eyes a stationary or slow target (a panel, a scanned cell held still while it is read).
- Claim type: opinion derived from measured adult studies; to be settled by device checks DC-R4-01 and DC-R4-02.

### Q3 Flow presentation: speed, pulsation, direction, vignettes

- Answer: no standard gives a maximum angular speed for moving content around a stationary viewer (searched Meta, ISO 9241-394
  references, review papers: not found). The usable anchors are: whole-surround rotation becomes more sickening up to 60 deg/s
  (Hu 1989); sickness rises with translation speed and then plateaus (So 2001); Meta treats 1.4 m/s (walking) as the
  comfortable reference speed for optic flow; and oscillation is worst at 0.2-0.4 Hz and much weaker by 1 Hz and above (Diels
  and Howarth 2013). The lesson's flow, seen from next to the wall, is far below these: a few degrees per second (computed
  below). A heartbeat surge near 1 Hz is outside the worst band but it is still a repeated acceleration, so its depth should
  be limited near the viewer and it must never fall to the 0.2-0.4 Hz band when time is slowed further.
- Corrected by fact-check 2026-12-03 (was "the lesson's flow ... is far below these: a few degrees per second"):
  (1) the anchors are weaker than they look: 60 deg/s is the WORST drum speed, not a limit (CL-02); 1.4 m/s is Meta's
  realism reference for the user's own walking speed, not a comfort threshold for passing objects (CL-18); and adults
  report symptoms at 14-34 deg/s with fixation (CL-66), at 27 deg/s when tracking a single dot (CL-67) and at a steady
  30 deg/s drum (CL-68). (2) "A few degrees per second" is true at 10,000x slow motion only. R2 recommends about 1,000x
  for the near-wall view; then the same cells cross at 24-53 deg/s on average and 57-129 deg/s at the diastolic peak
  (Appendix C), which is inside the range of those adult studies, although theirs were whole-field or forced-tracking
  stimuli and here the background is still. The flow rules therefore decide the slow-motion factor: see decision 9.

Evidence and arithmetic:

1. **Apparent speeds in this lesson (computed).** With magnification 20,000x and time slowed 10,000x (CONCEPT.md section 2),
   apparent speed = real speed x 2. R2 gives a mean velocity of about 10-15 cm/s and a centre-line peak of about 40-60 cm/s in
   a proximal coronary artery (`docs/research/R2-haemodynamics-numbers.md`, Q2; that report is not yet fact-checked). So the
   apparent mean is 0.2-0.3 m/s and the apparent centre-line peak 0.8-1.2 m/s: at or below Meta's walking reference of 1.4 m/s.
   With a parabolic profile in a 70 m wide scaled tunnel, a point 2 m from the wall moves at 1 - (33/35)^2 = 11 % of the
   centre-line speed and a point 5 m from the wall at 27 %, i.e. about 0.05-0.3 m/s. An object passing at speed v and
   perpendicular distance d sweeps v/d radians per second: 0.1 m/s at 2 m = 2.9 deg/s; 0.3 m/s at 2 m = 8.6 deg/s; 0.3 m/s at
   1 m = 17 deg/s. Real near-wall profiles are blunter than a parabola and cells do not follow the fluid exactly, so
   hemodynamics-sim-engineer should recompute from the final flow model. Claim type: computed from unreviewed inputs.
   Fact-check 2026-12-03: the arithmetic is right for 10,000x and agrees with R2's own model (R2 Q11: near-wall speed =
   wall shear rate x distance / factor; 0.07-0.17 m/s at 2-5 m from the wall for the time-mean, 0.17-0.41 m/s at the
   diastolic peak). It is NOT right for the factor R2 recommends near the wall (about 1,000x, range 500-3,000x): all
   speeds are then ten times higher. A useful fact from that model: seen from a seat close to the wall, the angular
   speed of a cell far out is about (wall shear rate / factor) radians per second whatever its distance - 2.1 deg/s at
   10,000x and 21 deg/s at 1,000x for the mean flow, 5.2 and 52 deg/s at the diastolic peak - and cells nearer the seat
   are faster than that. Full table in Appendix C. Dependency: R2 is being fact-checked; if its shear rates change,
   these figures scale with them.
2. **Heartbeat surge.** At 10,000x time dilation one real heartbeat (about 1 s) would last almost 3 hours, so the on-screen
   "pulse" is necessarily an artistic time base, not the slowed real one (flag for biomedical-content-expert and the on-screen
   honesty label). If the pulse is shown at about 1 Hz, it sits at the weak end of the Diels and Howarth curve (tested range
   0.025-1.6 Hz, peak 0.2-0.4 Hz; Q1 item 4). If any scene slows the pulse to one surge every 2.5-5 s, it lands exactly in the
   worst band. Rhythmic acceleration is therefore a known factor, with a measured frequency dependence in ADULTS for
   full-field fore-and-aft flow; nothing was found for partial-field object flow, and one group found velocity rather than
   frequency to be what matters (Q1 item 14). Opinion: keep the surge at 0.8 Hz or faster
   (or make it so slow and shallow that velocity change is imperceptible), never reverse the flow direction, and keep the
   speed modulation of cells within a few metres of the cockpit small; the pulse can be carried by sound, by a cockpit gauge
   and by the distant core instead.
3. **Direction relative to the viewer.** Expanding flow (towards and past the viewer, as in forward travel) produced more
   sickness than contracting flow in 16 adults (Q1 item 8). Flow that crosses the view sideways (lamellar flow) is the classic
   stimulus for linear vection when it fills the periphery (Q1 item 6), but with a visible stationary background it reads as
   objects passing. No study comparing towards, away and sideways OBJECT flow for sickness was found. Opinion: seat the
   student facing across the stream or obliquely downstream, so that cells cross the view or recede; do not seat the student
   facing upstream with cells looming at the face (also a startle issue for this age group, Q11).
4. **Dynamic field-of-view restriction (vignette).** Fernandes and Feiner 2016 (IEEE 3DUI): a vignette that narrows the view
   as virtual motion increases made a locomotion demo more comfortable over multi-day sessions (30 volunteers according to
   press coverage; full text not opened). Source: https://spectrum.ieee.org/dynamic-field-of-view-restriction-makes-virtual-reality-less-barfy
   (accessed 2026-12-03). Teixeira and Palmisano 2021 (Virtual Reality 25(2):433-445): 40 participants, a commercial HMD game,
   three sessions; sickness "was significantly reduced by dynamic FOV restriction". Source: https://ro.uow.edu.au/asshpapers/106
   (abstract via search summary, accessed 2026-12-03). Measured, ADULTS. Both tested vignettes during SELF-MOTION of the
   camera. Here the camera never moves, so a motion-triggered vignette has no trigger; the equivalent tool is a
   student-controlled "calm view" that hides the flow (opaque window shutters or a darkened canopy) and is the app's response
   to "I feel unwell" (Q6). Opinion.
5. **Trackability for the tasks.** The scan-and-classify task needs cells the eye can follow. No sourced pursuit limit was
   collected in this pass (see Open questions); design to the computed values in item 1 and verify on the headset.

- Claim type for the answer: measured (ADULTS) for the anchors, computed for the lesson's speeds, opinion for the limits
  proposed in the rules table.

### Q4 Time-lapse and scale change

- Answer: evidence is thin. For scene changes, cuts and fades are the transitions that least disturb the viewer; visible
  "fast movement" transitions break continuity. For scale changes there is one line of work (growing the user into a giant)
  that reports no sickness when the change is quick and the virtual eye separation scales with the body; nothing measured was
  found on shrinking a viewer 20,000 times. For fast-forward of the surroundings (a plaque growing in a minute) no study was
  found at all. The project rule "fade, never fly" is consistent with what exists; the time-lapse needs a device check.

Evidence:

1. **Fade or cut versus visible travel.** Men et al. 2017 ("The impact of transitions on user experience in virtual
   reality", IEEE VR) are summarised as finding that less visible transitions (fade, simple cut) keep presence consistent
   while fast movement and vortex transitions break continuity. Husung and Langbehn 2019 (Mensch und Computer, DOI
   10.1145/3340764.3340779) compared cut, fade, dissolve, portal, orb and transformation for presence, continuity, usability
   and preference; portal and orb were rated highest; sickness was not reported in the abstract. Source:
   https://dl.gi.de/items/9e756fa1-5f0b-46ef-8313-42a124d802bd/full (search summary, accessed 2026-12-03). Measured, ADULTS;
   comfort itself not measured.
2. **Scaling the viewer.** Krekhov, Cmentowski, Emmerich, Masuch and Krueger 2018 (GulliVR, CHI PLAY, DOI
   10.1145/3242671.3242704; author version arXiv 2508.11304): the player becomes a giant on demand; the abstract states the
   technique "proportionally increases the modeled eye distance, preventing cybersickness". Source:
   https://arxiv.org/abs/2508.11304v1 (accessed 2026-12-03). A secondary overview adds that the authors' pretest favoured a
   transition of about half a second at a scale factor of 100: slower risked sickness, instant caused disorientation (search
   summary, not verified in the paper). Measured (the abstract), unverified (the half second); ADULTS.
3. **Why a continuous zoom is risky (inference from Q1).** A continuous scale change makes the whole scene expand or contract
   around the viewer: full-field expanding flow (Q1 items 5 and 8) with changing velocity (Q1 item 3). A fade removes the flow
   entirely. Opinion.
4. **Time-lapse.** Not found: no study of sickness or comfort when the environment changes in fast-forward around a still
   viewer (searched "time-lapse", "fast-forward", "accelerated time" with "virtual reality" and "cybersickness", 2026-12-03).
   Inference from Q1 and Q2: plaque growth is a slow LOCAL deformation of a stationary wall; as long as the wall around it and
   the cockpit stay still it is object motion. Two things could make it uncomfortable: (a) a wall that swells towards the
   student until it fills the view (looming; keep the plaque across the lumen or to the side, not on the wall the cockpit
   touches), and (b) cells speeding up in proportion to the clock (at "one year per second" true flow would be a blur: the
   flow must stay at its normal slowed rate or fade to a schematic haze while the clock runs). Opinion; device check DC-R4-03.

- Claim type: measured for transitions and giant scaling (ADULTS, comfort mostly not the measured outcome); opinion for
  time-lapse.

### Q5 Session length and breaks for ages 13-15; manufacturer and paediatric guidance

- Answer: a 27-minute seated session with a rest is inside every published limit that was found (the strictest rule of
  thumb found is 30 minutes), and the account rules allow ages 13-15 to use a Quest with their own account. The points that
  need action are (1) grade 8 can include 12-year-olds, who need a parent-managed account; (2) the Quest 3S has only three
  lens spacings, the narrowest 58 mm, and roughly a third to a half of 13-year-olds have a smaller interpupillary distance
  (IPD); (3) sickness grows with time on task, and the concept's single rest at class minute 15 leaves a 19-minute stretch
  afterwards: two calm pauses at scene boundaries divide the time better; (4) no source sets a numeric session limit
  specifically for 13-15-year-olds.

Evidence:

1. **Meta's age rules.** "A parent or guardian must create and manage a Meta account for a child between the ages of 10 and
   12"; people aged 13 or older use a standard account; children under 10 may not use the headset; ages can differ by country.
   The parent page lists parent-managed accounts as available on "Meta Quest 2 and 3" (the 3S is not named on the page that
   was readable; Meta's help article 734738691458324 did not render). Source: https://www.meta.com/ae/quest/parent-info/
   (accessed 2026-12-03). Documented. Mongolia-specific age rules: not found. School deployments: Meta's education product
   was announced for institutions with students aged 13 and up (TechCrunch report), but Meta's "Horizon Managed Solutions
   Acceptable Use Policy" is summarised as saying managed accounts may not be used by anyone under 16
   (https://www.meta.com/legal/meta-for-work/acceptable-use-policy/, search summary, accessed 2026-12-03; page not opened).
   The two statements conflict; which account type the school's headsets use decides which rule applies (owner decision;
   track R7).
   Fact-check 2026-12-03: the policy page was read (last updated 26 February 2025). It resolves the conflict itself:
   a personal Managed Meta Account "may not be used by anyone under the age of sixteen", but in shared mode with
   unidentified users "users must be at least thirteen (13) years old" (local law may set an older age). A school fleet
   in shared mode is therefore open to ages 13-15; a 12-year-old is covered by neither route on a managed device.
2. **Meta's guidance for young users.** Same page: a default daily limit of 2 hours for parent-managed accounts; "Younger
   children should take more frequent longer breaks"; stop and rest at blurry vision, pain, headaches or nausea; children
   "may react more intensely to virtual content". The Quest 3 warnings page states that about 1 in 4,000 people may have
   seizures or blackouts triggered by light flashes or patterns, more often children and young people (search summary of
   https://www.meta.com/legal/quest/health-and-safety-warnings/quest-3/, accessed 2026-12-03; the page body did not render
   through the fetch tool, and neither did the Quest 3S page https://www.meta.com/legal/quest/health-and-safety-warnings/quest-3s/).
   Documented. The often-quoted "10 to 15 minute break every 30 minutes" could NOT be confirmed in the current Quest 3S text:
   see Open questions.
3. **Paediatric bodies.** American Academy of Pediatrics Q&A (updated 2026-02-09): most makers recommend VR from age 12 or 13;
   take "substantial breaks (about 15 minutes)" between sessions; children may not notice or report discomfort, so adults
   should prompt breaks; no long-term harm is shown, long-term studies are lacking. Other session rules of thumb: the
   director of Stanford's Virtual Human Interaction Lab describes a "30-minute rule" for his lab (headset off and a break
   after half an hour; World Economic Forum article, 2023, https://www.weforum.org/stories/2023/03/metaverse-virtual-reality-ignore-the-hype/,
   search summary); Meta's developer blog calls 20-40 minutes the preferred session length for games, a satisfaction finding,
   not a health limit (https://developers.meta.com/horizon/blog/optimize-user-time-goldilocks-session-length-meta-quest/,
   search summary; both accessed 2026-12-03). Folklore / documented practice, ADULTS. AAP source:
   https://www.aap.org/en/patient-care/media-and-children/center-of-excellence-on-social-media-and-youth-mental-health/qa-portal/qa-portal-library/qa-portal-library-questions/virtual-reality-use-and-children/
   (accessed 2026-12-03). Documented. The same page reports the American Academy of Ophthalmology position that there is no
   reason to think headsets damage eye development (AAO page itself not opened). Documented, second hand.
4. **Measured studies in children (none in ages 13-15).**
   - Tychsen and Foeller 2020 (Am J Ophthalmol): 50 children aged 4-10, two 30-minute sessions of a head-steered flying game;
     no significant change in acuity, alignment or stereoacuity; 3 of 50 stopped in the first 10 minutes, two of them with
     mild motion-sickness complaints. Source: https://aao.org/eyenet/article/vr-headsets-may-be-safe-for-young-children
     (search summary, accessed 2026-12-03). Measured, ages 4-10.
   - Silva et al. 2025 (Frontiers in Virtual Reality 6:1547198; authors at Exponent, sponsored by Meta): 50 children aged
     10-12 (mean 10.8), Quest 3, SEATED, 60 minutes a day for four days with a 10-minute break after 30 minutes, stationary
     games; no significant change in acuity, stereo or SSQ; no child asked to stop early; 11 of 50 reported soreness or
     tiredness at some point; inclusion required an IPD of 57.5-70 mm. Source:
     https://www.frontiersin.org/articles/10.3389/frvir.2025.1547198/full (accessed 2026-12-03). Measured, ages 10-12,
     industry-funded, children with small IPDs excluded.
   - Bexson, Oldham and Wray 2024 (Eur J Pediatr 183:2071-2090), systematic review of children under 14: limited data suggest
     mild cybersickness, usually not severe enough to stop; evidence on harms of short exposure is limited. Source:
     https://link.springer.com/10.1007/s00431-024-05488-5 (abstract via search summary, accessed 2026-12-03). Documented.
   - Wischmann et al. 2025 (Int J Pediatr Otorhinolaryngol 200:112660): 538 pupils aged 10-16 used a VR game in classroom
     groups; the abstract says some children had cybersickness symptoms "that shall not be ignored"; the percentage is in the
     full text, which could not be read (https://doi.org/10.1016/j.ijporl.2025.112660; PDF at vbn.aau.dk is binary through the
     fetch tool; accessed 2026-12-03). The fact-checker should extract it: it is the closest classroom figure for this age.
5. **Exposure time and onset (ADULTS).** Sickness rises about linearly with time in session and falls over repeated sessions
   (Kennedy 2000, Q1 item 12). Pooled SSQ in the 2020 meta-analysis: 23.47 under 10 minutes versus 33.42 at 10 minutes or
   more; the authors note the scores for 20 minutes or more were lower than for 10 minutes or more (Q1 item 12; this
   report's guess, not the authors': long studies tend to use milder content). In So 2001 speed changed the ONSET time of nausea, not its growth rate (Q1 item
   2). A minute-by-minute onset curve for seated, camera-still content was not found.
6. **After-effects (ADULTS).** Symptom scores were back at baseline 40 minutes after leaving VR in the one study read
   that measured a later time point (Clark et al. 2021, 25 adults, 50 minutes of an active game), and women whose IPD
   fitted recovered "within 1 hour" in Stanney 2020; a minority report symptoms for hours. (Corrected by fact-check
   2026-12-03: was "most after-effects fade within about 10 to 60 minutes (postural sway returning to baseline within
   10-40 minutes in one study)". In Clark 2021 the change in postural sway was still present at 40 minutes, and only
   in the condition WITH 10-minute rest breaks; breaks did not lower symptom scores.) Stanney,
   Hale, Nahmens and Kennedy 2003 (Human Factors 45(3):504-520; exposure 15-60 minutes WITH locomotion): more than 80 % had
   some symptom, 12.9 % ended early, 1.2 % vomited, disorientation could last over 24 hours. Sources:
   https://stars.library.ucf.edu/facultybib2000/4042 and https://mdpi.com/1424-8220/21/20/6817 (search summaries, accessed
   2026-12-03). Measured, ADULTS, far more provocative content than this lesson. Classroom consequence: keep the 11 minutes
   of headset-off class time after VR (CONCEPT section 3) and do not schedule physical education straight after.
7. **IPD: the Quest 3S against adolescent eyes.** The Quest 3S has three lens positions, 58, 63 and 68 mm; Meta's help page
   assigns position 1 (58 mm) to an IPD of "61 mm or smaller" and says Quest headsets best accommodate 56-70 mm, about 95 % of
   ADULTS. Source: https://www.meta.com/help/quest/261777072346131/ (search summary, accessed 2026-12-03; page body did not
   render). Documented. Children: mean IPD 58.3 mm at age 13 and 59.8 mm at age 14, with 10th percentiles of 53.5 and 55.0 mm,
   as derived by Pochwatko 2026 from MacLachlan and Howland 2002 (Ophthalmic Physiol Opt 22(3):175-182; 1,311 subjects aged 1
   month to 19 years). Source: https://arxiv.org/html/2604.15328 (preprint, accessed 2026-12-03); the 2002 tables themselves
   were not opened, and no value for age 15 is given. Measured, second hand. Computed from those figures, assuming a normal
   distribution (SD about 3.75 mm): about half of 13-year-olds and about a third of 14-year-olds are below 58 mm, and about
   27 % of 13-year-olds and 16 % of 14-year-olds are below 56 mm. In a class of 30 that is roughly 5 to 8 students whose eyes
   sit more than 2 mm inside the narrowest lens position. Why it matters: in ADULTS, IPD outside the headset's range was the
   strongest predictor of sickness on an HTC Vive (range 60.5-74.4 mm), ahead of motion-sickness history (Stanney,
   Fidopiastis and Foster 2020, Frontiers in Robotics and AI 7:4; experiment 1 n = 30 in VR, combined n = 147; 20-minute
   virtual rollercoaster). Source: https://www.frontiersin.org/journals/robotics-and-ai/articles/10.3389/frobt.2020.00004/full
   (accessed 2026-12-03). Measured, ADULTS, strongly provocative content. IPD data for Mongolian adolescents: not found.
   Caveats found in the REFUTE pass: (a) the 2002 study measured IPD while the child fixated a target at 0.66 m, which gives
   a smaller value than distance IPD, and it could not be verified whether the preprint's "corrected" means are distance
   values; if they are near values, a child's distance IPD is about 1 mm larger (simple convergence geometry, this report's
   estimate) and the shares above become about a third below 58 mm and under a fifth below 56 mm at age 13; (b) a press specification
   says the 58 mm position serves IPDs of 56-60 mm (https://www.uploadvr.com/quest-3s-specs/); (c) no study was found of what
   a 2-5 mm mismatch does on the Quest 3S itself, and the one child study on a Quest excluded IPDs under 57.5 mm (item 4).
   So the direction of the risk is established, its size for this class is not: measure it (DC-R4-06).
   Fact-check 2026-12-03: caveat (a) is resolved and should be dropped - the abstract of MacLachlan and Howland 2002
   states that values were corrected "to infinite viewing distance", so they are distance IPDs and the shares in the
   main text stand (47 % and 32 % below 58 mm at 13 and 14; the "about a third / under a fifth" alternative does not
   apply). The abstract's regression adds what the preprint lacks: age 15 (mean 59.5 mm; about 34 % below 58 mm with the
   same SD) and the sexes (girls 57.6-58.4 mm at 13-15, boys 59.2-60.7 mm), so the students below the narrowest lens
   position are mostly girls. Meta's own help page on lens positions could not be read (CL-33).
8. **Vergence-accommodation conflict and near work.** See Q7 item 6: the headset's focus is fixed, so content that must be
   looked at for long (panels, scan targets) belongs at about 1-2 m, and nothing the student must read or inspect should come
   closer than about 0.5 m.

- Claim type: documented (Meta, AAP), measured (child studies as labelled; adult studies marked), computed (IPD shares).

### Q6 Susceptibility: how many students, who, warning signs, what to do

- Answer: no study gives the rate for 13-15-year-olds in a seated experience with a still camera. From the nearest evidence,
  plan for **0 to 2 students in a class of 30 who need to stop, and roughly 3 to 8 more with mild symptoms** such as tired
  eyes, a heavy head, a sore face or neck or slight queasiness; treat this as a planning estimate, not a measured rate, and
  measure it in the pilot. More at risk: students with a history of travel sickness, with migraine, with fainting or dizziness problems,
  with an IPD far from the lens setting, and possibly girls (the sex effect is inconsistent and partly an IPD-fit effect).
  The class must always have a non-VR way to follow the lesson.

Evidence:

1. **Bounds for the estimate.** Lower bound: seated children aged 10-12 with stationary games, 60 minutes a day, nobody asked
   to stop (0 of 50; Silva 2025). Children aged 4-10 with a head-steered flying game: 2 of 50 stopped with mild motion
   sickness (Tychsen 2020). Upper bounds that do NOT apply directly because the content had camera motion: pooled dropout
   15.6 % across 46 adult HMD experiments (Saredakis 2020), 12.9 % in 15-60 minutes with locomotion (Stanney 2003), 8 of 33 in
   a 14-minute starfield flight (Hemmerich 2020). Sources as in Q1, Q2 and Q5. The estimate above sits between the two
   groups, nearer the lower; the mild-symptom range reflects the 11 of 50 children (22 %) who reported soreness or tiredness
   at some point in Silva 2025. Claim type: opinion built on measured studies (children 4-12 and adults; none aged 13-15).
2. **Age.** Susceptibility to motion sickness begins at about 6-7 years, peaks at about 9-10 and declines through the teens
   towards about 20 (Golding, Rafiq and Keshavarz 2021, Frontiers in Virtual Reality 2:576871, introduction). So 13-15-year-olds
   are on average MORE susceptible than the adults in the studies cited in Q1-Q3. Source:
   https://www.frontiersin.org/articles/10.3389/frvir.2021.576871/full (accessed 2026-12-03). Documented (review statement).
3. **History and migraine.** Same paper (30 healthy adults, mean age 22.9): sickness after a visual stimulus correlated with
   motion-sickness history (MSSQ, r = 0.46), a migraine screen (r = 0.52) and a syncope (fainting) score (r = 0.62); a short
   questionnaire about past sickness with screens and games (VIMSSQ) alone explained about 34 % of the variance. Measured,
   ADULTS, n = 30. A larger study (440 adults) kept MSSQ, migraine, vertigo and age in the best model (search summary of
   https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10130109/, accessed 2026-12-03).
4. **Sex.** The 2020 meta-analysis found no relation between the share of women and SSQ (r = -0.172, p = 0.170). Stanney 2020
   found women sicker only when the headset did not fit their IPD (Q5 item 7). Golding 2021: women "somewhat more susceptible"
   to motion sickness in general, a much weaker effect than age. Measured, ADULTS, inconsistent.
5. **Early warning signs.** First stage before nausea: stomach awareness, feeling warm, sweating, more saliva; with visual
   stimuli also headache, eye strain and dizziness (Golding 2021, as above). Meta's list for children: blurry vision, touching
   the neck often, changed posture or movement, pain, headache, nausea (Q5 item 2). What a teacher can see from outside:
   going quiet, pallor, sweating, yawning, lifting the headset, leaning or slumping (the last four are common clinical
   descriptions; no single source collected here, so treat as opinion).
6. **What helps once symptoms start.** Symptoms usually fade when the stimulus stops (AAP, Q5 item 3). Stopping early matters
   because sickness accumulates with time (Q1 item 12). Fixating a stationary target and removing the moving pattern both
   reduce the stimulus (Q1 items 5 and 11). No study of an in-app "calm view" was found; it is a design inference. Opinion.

What the teacher and the app should do (rules in the table below):

- Before the lesson: ask who gets travel sick or has migraines; seat those students where the teacher can see them and tell
  them they may watch the cast screen instead. Set each headset's lens position (1 for nearly all students of this age) and
  check that the launch text is sharp.
- Always in the app: one button, reachable in every scene without looking for it, that switches to a calm view: flow hidden
  (opaque canopy or the cath-lab room), sound lowered, a still panel that says in Mongolian to close the eyes, breathe, and
  take the headset off if it does not pass; the lesson state is kept so the student can return.
- The pauses between scenes (RC-13) are calm views by design: nothing moves.
- A student who used the calm view twice, or who reports nausea, finishes on the cast screen. Nobody is made to continue.

- Claim type: opinion (the protocol), resting on the measured and documented items above.

### Q7 Text legibility in the Quest 3S

- Answer: the Quest 3S shows about 20 pixels per degree. Published recommendations for comfortable reading in VR cluster at a
  font size (em) of about 1.2 to 1.8 degrees; the minimum that is still read reliably on a display of this class is about
  0.8 to 1.0 degree. For Mongolian Cyrillic read by 13-15-year-olds this report proposes: **body text 1.6 degrees (never
  below 1.4), labels and units never below 1.0 degree, titles 2.4 degrees or more**, medium or semibold weight, light text on
  a dark (not black) panel with a contrast ratio of at least 7:1, panels at 1.0 to 2.0 m. At that size a 1 m wide panel at
  1.25 m holds about 40 characters per line, about half of what `UI_RULES.md` currently allows ("about 12 words per line").
  Nothing was found on Cyrillic legibility in VR; the numbers must be confirmed on the headset with Mongolian text (DC-005).

Evidence:

1. **The display.** Meta's device comparison: Quest 3S 1832 x 1920 pixels per eye, 20 pixels per degree, field of view 96
   degrees horizontal by 90 vertical, LCD, three preset IPD settings (Quest 3: 25 pixels per degree, 110 by 96 degrees).
   Source: https://developers.meta.com/horizon/essentials/compare-devices (accessed 2026-12-03). Documented. Fresnel lenses
   and about 2.5 hours of battery life: https://www.uploadvr.com/quest-3s-specs/ (accessed 2026-12-03; press). At 20 pixels
   per degree one pixel is 3 arc minutes, so normal (1 arc minute) acuity is not reached; text is pixel-limited.
2. **Size recommendations from platforms.**
   - Google (Daydream, I/O 2017 "Designing Screen Interfaces for VR") is cited as recommending 1.375 degrees, which is 24 mm
     per metre of distance (24 "dmm"). Source: Kilpelainen and Hakkinen 2023, Frontiers in Virtual Reality,
     https://www.frontiersin.org/journals/virtual-reality/articles/10.3389/frvir.2023.1243387/full (accessed 2026-12-03).
     Documented, second hand; the talk itself was not opened. Android XR today: fonts of "14dp or larger" at 0.868 dmm per dp
     (so 14 dp = 12 dmm = 0.70 degree as the floor), normal weight or heavier, primary content inside a 41 degree field,
     panels launched at 1.75 m. Source: https://developer.android.com/design/ui/xr/guides/visual-design (accessed
     2026-12-03). Documented; written for headsets with far higher pixel density than the 3S.
   - Meta: "a font size no smaller than 14px is required for minimal legibility" and 18 px or larger for comfortable reading;
     use the Strong weight for titles and labels; lighter weights need larger sizes; sans-serif with a high x-height; test on
     hardware. The page gives no viewing distance, so its px cannot be turned into degrees here. Source:
     https://developers.meta.com/horizon/design/styles_typography/ (updated 2026-04-19, accessed 2026-12-03). Documented.
   - Microsoft (HoloLens, a display of much higher angular resolution): at 2 m, minimum legible 0.35-0.4 degree (12.2-14.0
     mm), comfortably legible 0.6-0.75 degree (20.9-26.2 mm); avoid light and semilight weights. Source:
     https://learn.microsoft.com/en-us/windows/mixed-reality/text-in-unity (search summary, accessed
     2026-12-03). Documented; NOT transferable to 20 pixels per degree without scaling.
3. **Size results from studies (all ADULTS, Latin script).**
   - Dingler, Kunze and Outram 2018 (CHI EA, DOI 10.1145/3170427.3188695): comfortable reading at about 1.8 degrees
     according to one citing paper, "41 +/- 14 dmm" (2.3 degrees) according to another; participants preferred white text on
     black. Sources: the 2023 Frontiers paper above and https://arxiv.org/abs/2004.01545 context (search summary). The two
     second-hand figures disagree; the original was not opened.
   - Solum 2019 (thesis): 21-23 dmm (1.2-1.3 degrees) comfortable, 14-16 dmm (0.8-0.92 degree) minimum (as cited in the 2023
     Frontiers paper).
   - Hoffmann et al. 2019: legibility threshold 45 arc minutes and comfort limit 70.2 arc minutes for high-contrast letters
     on a 13.8 pixel-per-degree display (as cited in the 2023 Frontiers paper). Computed: those are 10.4 and 16.1 display
     pixels of letter height; on a 20 pixel-per-degree display the same pixel counts are 0.52 and 0.81 degree, IF legibility
     is limited by pixels (assumption).
   - Kochurova et al. 2015: comfortable size is about twice the legibility threshold for young adults (same citing paper).
   - Kojic et al. 2020 (QoMEX; Oculus Go and Quest): users who set their own text chose contrast ratios of at least 7:1 in
     all conditions; preferred angular size grew for shorter texts (search summary of arXiv 2004.01545, accessed 2026-12-03).
   - Kilpelainen and Hakkinen 2023: 29 adults aged 19-40; legibility thresholds differed clearly between a 13.1, a 20.6
     (Quest 2) and a 60 pixel-per-degree headset; the numeric thresholds are in a figure that could not be read.
   - Wang et al. 2026 (preprint, arXiv 2601.02829): reading performance and sickness symptoms worsen sharply when the
     effective resolution is worse than normal acuity, i.e. small or blurred text is a comfort problem, not only a
     legibility problem. Source: https://arxiv.org/abs/2601.02829 (accessed 2026-12-03). Measured, ADULTS, not peer reviewed.
4. **Which height is meant.** Sources mix font size (em), capital height and letter height without saying which. This report
   states rules as font size (em) and adds the lowercase height, because Mongolian running text is mostly lowercase. For
   sans-serif fonts such as Inter or Noto Sans the lowercase (x) height is roughly half the em and the capital height
   roughly 0.7 em; the exact ratios must be read from the bundled font (not sourced here; see Open questions).
   Fact-check 2026-12-03, resolved where the source allows: FONT SIZE (em): Android XR (dp: 14 dp = 0.70 degree em),
   Meta typography (px, no angle defined), Microsoft (its "text height" equals the point size: 34.63 pt = 12.21 mm).
   NOT stated, original not read: Google's 24 dmm (in Google's dmm workflow a font is specified by its size in dmm, so
   em is likely), Dingler 2018, Solum 2019, Hoffmann 2019; the paper that cites them uses "letter height" in its
   formula and "font size" for its thresholds without defining either. Consequence for the rules: if Hoffmann's 45 and
   70.2 arc minutes are LETTER heights, they become 10.4 and 16.1 display pixels of letter height, and this report's
   body size (1.6 degrees em = lowercase height about 17 px, capital height about 22 px at 20 pixels per degree)
   clears the comfort figure while the 1.0 degree floor (lowercase about 11 px, capitals about 14 px) sits between
   threshold and comfort: legible, not comfortable, right for units and short labels only. If they are em sizes the
   rules are more generous than needed. Either way the rules err on the safe side.
5. **Polarity and contrast.** Erickson, Kim, Bruder and Welch 2020 (IEEE VR, pp. 434-442): light text on a dark background
   gave less visual fatigue and better acuity in dim virtual environments. Source:
   https://sreal.ucf.edu/wp-content/uploads/2020/02/VR2020_DarkMode2_0.pdf (abstract via search summary, accessed
   2026-12-03). Measured, ADULTS. The artery scenes are dim, so dark panels fit both the finding and the scene. WCAG 2.2: at
   least 4.5:1 for normal text (AA) and 7:1 (AAA). Source: https://www.w3.org/TR/WCAG22/ (12 December 2024, accessed
   2026-12-03). Documented; a flat-screen standard used as a floor. Meta: LCD headsets cannot separate dark levels below
   13/255 (8-bit sRGB), and bright text in dark surroundings can look too intense. Sources:
   https://developers.meta.com/horizon/design/display/ (updated 2026-11-03) and the typography page above. Documented.
   Consequence: panel background a dark grey-blue above 13/255, text off-white rather than pure white (Fresnel lenses
   scatter light from small bright shapes on black: commonly reported, not sourced here, folklore).
6. **Distance.** Meta: objects the user fixates for long should be "at least 0.5 meters away" and "1 meter is a comfortable
   distance for menus and GUIs" (display page above). Documented. The focal distance of the Quest 3S optics was not found in
   Meta documentation; a paper hosted by the US CDC says headsets place the focal plane at 1-2 m and that 1.3 m was reported
   for Quest and Quest 2 by its lead developer (search summary of https://stacks.cdc.gov/view/cdc/259413/cdc_259413_DS1.pdf,
   accessed 2026-12-03). Documented, second hand, older models. Shibata, Kim, Hoffman and Banks 2011 (Journal of Vision
   11(8)) measured a "zone of comfort" around the focal distance in which vergence can differ from focus without discomfort;
   its dioptre limits were not retrieved (https://pmc.ncbi.nlm.nih.gov/articles/PMC3369815, search summary). Opinion from
   these: reading panels at 1.0-2.0 m (1.25 m is close to the reported focal plane), nothing to read nearer than 0.75 m.
7. **Line length and amount of text.** Android XR: "Limit line length", sentence case, avoid crowding, primary content inside
   41 degrees (source in item 2). Rzayev et al. 2021 (CHI, 18 adults): paragraphs fixed in the world or at the edge suit
   longer text when the user is not moving; one-word-at-a-time presentation suits short text. Source:
   https://epub.uni-regensburg.de/54943/ (search summary, accessed 2026-12-03). No measured optimum for line length in VR was
   found. Computed for this lesson: at 1.6 degrees, with an average character advance of about 0.55 em (assumption), one
   character takes about 0.88 degree; a 41 degree field holds about 46 characters, and a 1 m panel at 1.25 m (43.6 degrees
   wide, 5 % margins) about 44. Mongolian words are long, so that is roughly 6 to 7 words, not 12.
8. **Cyrillic.** Not found: no study of Cyrillic legibility in VR or on low-resolution head-mounted displays. Related: a 2024
   Behavior Research Methods paper gives letter-confusion matrices for Russian letters in two fonts, and a 2026 Visual
   Cognition paper compares character similarity in Cyrillic, Devanagari and Latin (search summaries of
   https://pureportal.spbu.ru/en/publications/parafoveal-letter-identification-in-russian-confusion-matrices-based-on-error-rates(459ef88c-acfd-44ed-a6d3-475e5ca689c8).html
   and https://centaur.reading.ac.uk/128544/, accessed 2026-12-03; neither opened). Opinion: lowercase Cyrillic has many
   letters built from the same vertical strokes (и н п л ц ш щ), and Mongolian adds ө and ү, which differ from о and у by a
   thin bar or a tail; at a lowercase height of 10 pixels those features are about 1 pixel. That is why this report sets the
   body size at 1.6 degrees (lowercase height about 17 display pixels) rather than at the 1.375 degree platform value.
9. **Texture sampling (computed, for quest-render-engineer).** A 1 m panel at 1.25 m covers 43.6 degrees = about 870 display
   pixels at 20 pixels per degree; at 2 m, 28.1 degrees = about 560 pixels. A 2048-pixel canvas is therefore minified 2.3 to
   3.6 times: it needs mipmaps with trilinear (and preferably anisotropic) filtering, or text will shimmer with every small
   head movement. A 1024-pixel canvas matches the 1.25 m case almost one to one.

Conversion table (computed; height = 2 x distance x tan(angle / 2); canvas = 1 m wide drawn at 2048 px, i.e. 2.048 px per mm;
"display px" is at 20 pixels per degree; lowercase height taken as 0.53 em):

| Use | Font size (em), degrees | dmm | At 1.25 m: mm | At 1.25 m: canvas px | At 2 m: mm | At 2 m: canvas px | Em in display px | Lowercase height in display px |
|---|---|---|---|---|---|---|---|---|
| Floor for any text (units, small labels) | 1.0 | 17.5 | 21.8 | 45 | 34.9 | 71 | 20 | 11 |
| Body, absolute minimum | 1.4 | 24.4 | 30.5 | 63 | 48.9 | 100 | 28 | 15 |
| Body, recommended for Mongolian Cyrillic | 1.6 | 27.9 | 34.9 | 71 | 55.9 | 114 | 32 | 17 |
| Body, generous (Dingler 2018 value) | 1.8 | 31.4 | 39.3 | 80 | 62.8 | 129 | 36 | 19 |
| Titles, button labels | 2.4 | 41.9 | 52.4 | 107 | 83.8 | 172 | 48 | 25 |
| Scene titles, the scale read-out when it changes | 3.0 | 52.4 | 65.5 | 134 | 104.7 | 215 | 60 | 32 |

The shell's launch panel (title 3.4, button 2.4, small line 1.6 degrees at 1.25 m; `UI_RULES.md`) already satisfies this table.

Fact-check 2026-12-03: the table was recomputed (Appendix C). Two cells were 72 and are 71 (71.5 before rounding: 1.0
degree at 2 m and 1.6 degrees at 1.25 m); everything else is unchanged. "Display px" assumes the panel's 20 pixels per
degree; if the browser renders the eye buffer below panel resolution (R3), the effective figure is lower and the floor
size is the first to suffer. A 1 m panel holds about 46 characters of 1.6 degree text at 1.25 m but only 29 at 2 m; a
45-character line needs a panel about 42 degrees wide at any distance (0.96 m wide at 1.25 m, 1.34 m at 1.75 m, 1.54 m
at 2 m), which is just over the 41 degree comfort field (that field holds 43 characters). So "45 characters" is a
property of the angle, not of a 1 m panel: beyond 1.3 m either the panel grows with distance or the line gets shorter.
RU-06 was reworded accordingly.

- Claim type: documented (platform figures), measured (ADULT studies, mostly second hand), computed (the table), opinion (the
  choice of 1.6 degrees for Cyrillic).

### Q8 UI placement for a seated 13-15-year-old

- Answer: put everything that must be read or clicked inside a cone of about 20 degrees left and right of straight ahead,
  with panel centres between level and 15 degrees below the eye line, at 1.0 to 2.0 m, and select by controller ray plus
  trigger. Direct touch is for the two cockpit props (dial, scanner) only, inside about 0.45 m. Hit areas of at least 3
  degrees (4 degrees for the always-present "Back to menu" and "Skip step"), at least 1 degree apart. No dwell selection.
  No published placement data for adolescents was found; all numbers are adult platform guidance or adult studies.

Evidence:

1. **Head and gaze ranges.** Android XR: primary content inside a 41 degree field "so users don't have to move their head"
   (source in Q7 item 2). Documented. A widely repeated industry figure is 30 degrees of head turn to either side as
   comfortable and 55 degrees as the limit, attributed to a Samsung talk and to M. Alger's 2015 "VR Interface Design
   Pre-Visualisation Methods"; found only second hand (https://arxiv.org/pdf/2405.07335, search summary, accessed
   2026-12-03). Folklore: no measurement was located. Meta: content in the periphery can demand "a large range of quick head
   and neck motions", and constant head movement adds discomfort over long use
   (https://developers.meta.com/horizon/design/comfort/, updated 2025-12-17, accessed 2026-12-03). Documented, no numbers.
2. **Height.** Burgess-Limerick, Mon-Williams and Coppard 2000 (Human Factors): the best place for a visual target is at
   least 15 degrees below horizontal eye level (desk monitors, ADULTS). Source: https://eprints.whiterose.ac.uk/8687/ (search
   summary, accessed 2026-12-03). Measured, ADULTS, not a headset: the weight of a 514 g headset on a flexed neck argues
   against going much lower than that (opinion). Meta: frequently used elements belong in the lower half of a panel
   (https://developers.meta.com/horizon/design/hands-ui-best-practices/, updated 2026-09-24, accessed 2026-12-03).
   Computed for the stated seated eye heights of 1.10-1.35 m: a panel centre 1.05 m above the floor at 1.25 m distance is seen
   2 degrees below the eye line by the shortest student and 13 degrees below by the tallest; a centre at 1.00 m at 2 m
   distance, 3 to 10 degrees below. The shell's launch panel (centre 1.12 m at 1.25 m) is level for the shortest and 10
   degrees below for the tallest: acceptable.
3. **Distances by interaction type.** Meta (hands UI page above): direct touch at "42 cm to 46 cm"; ray interaction
   comfortable at roughly 0.8 to 3 m; avoid panels between roughly 0.5 and 0.8 m, where users reach, miss and do not realise
   they should use the ray; place panels either within 46 cm or at 1 m or more. Documented, ADULT arm lengths. Arm reach of
   13-15-year-olds: no table retrieved (a Malaysian sample of 41 students aged 13-17 exists: Dawal et al. 2012, JOSE; not
   opened). Opinion: cockpit props within 0.40 m of the shoulder line so that smaller students need not lean.
4. **Controllers versus hands.** Sibling report R5, Q1: hand tracking is less accurate (about 1.7 cm), slower (about 30 Hz),
   has no haptics, and a palm pinch can leave the session. Meta: hand tracking "has less precision than controllers", so
   primary controls should be at least 60 dp; most users fail at ray-and-pinch scrolling unless taught
   (https://developers.meta.com/horizon/design/styles_inputs_hit_targets/, updated 2026-11-24, and the hands UI page;
   accessed 2026-12-03). Documented. No study of novices aged 13-15 was found. Opinion: controllers only for the lesson;
   hands off by default.
5. **Target size.** Meta (hands UI page): minimum collider "roughly 2.5 to 3 degrees for both direct touch and ray casting";
   minimum hit target 48 dp (about 22 mm at touch distance), 60 dp for primary controls; at least 12 mm between neighbours at
   touch distance (computed: 1.6 degrees at 0.44 m). Meta's eye-tracking guide gives 3.0 degrees, "about 5.2 cm at 1 m"
   (https://developers.meta.com/horizon/design/eyes-best-practices/, search summary, accessed 2026-12-03). Android XR: target
   56 dp recommended (computed: 48.6 dmm = 2.8 degrees), 8 dp between targets (0.4 degree). Documented, ADULTS. Opinion:
   novices of 13-15 holding a controller at arm's length warrant the upper end: 3 degrees minimum, 4 degrees for the
   always-present exits, 1 degree gaps. Computed sizes: 3 degrees = 65 mm at 1.25 m and 105 mm at 2 m; 4 degrees = 87 mm and
   140 mm; 1 degree = 22 mm and 35 mm.
6. **Dwell versus trigger.** Meta: use the trigger for controllers and the standard pinch for hands; do not use a head ray as
   the primary pointer (https://developers.meta.com/horizon/design/raycasting_bp/, updated 2026-09-14, accessed 2026-12-03).
   Documented. Studies in ADULTS: dwell selection (400 ms) was less efficient than click in a head-mounted-display Fitts' law
   study, and controller ray plus click was fastest in a 24-person text-selection study, with more errors on small targets
   (search summaries of https://www.yorku.ca/mack/etra2018.html and
   https://www.open-access.bcu.ac.uk/13495/1/ISMAR_2022_Text_Selection__Open_access_bcu_.pdf, accessed 2026-12-03). Dwell
   also conflicts with the project rule that a step completes only by a deliberate action. Feedback on hover and on click
   (visual, sound, haptic pulse) is recommended on the same Meta page.
   Corrected by fact-check 2026-12-03: was "dwell selection (400 ms) was less efficient than click". The abstract of
   that study (Hansen et al. 2018, 41 subjects, gaze and head pointing in a headset) says the dwell time was 300 ms and
   "dwell activation was faster than click activation". The efficiency argument against dwell is therefore refuted;
   the rule "no dwell" stands on the project's deliberate-action rule and Meta's trigger convention only. The Meta page
   does not mention dwell. The 24-person text-selection study was not re-checked.

- Claim type: documented (platform guidance, ADULTS), computed (angles and sizes), opinion (the choice of the upper end for
  this age group), folklore (the 30/55 degree head-turn figures).

### Q9 Seated classroom use

Only what was found documented; the delivery details (offline use, device management, QR launch) belong to track R7.

1. **Boundary.** Meta: the Stationary boundary is "for using your headset while sitting or standing in place" and creates a
   default area of 1 metre by 1 metre centred on the user; its size can be changed in settings. Source:
   https://www.meta.com/help/quest/463504908043519/ (search summary; page body did not render; accessed 2026-12-03).
   Documented. Roomscale needs "at least 2 by 2 meters" (https://forwork.meta.com/blog/how-much-space-do-you-need-for-vr/,
   search summary) and is not needed for this lesson.
2. **Space per student.** No published per-student figure for seated classroom VR was found. Computed from item 1 and from
   the lesson's own reach limit (controllers within about 0.6 m of the body): the 1 m by 1 m stationary area, i.e. chairs at
   least 1 m apart centre to centre with desks cleared or pushed away in front. Opinion; to be confirmed in the pilot.
3. **Chairs.** Meta: "Provide artificial turning, since not all chairs spin" and support seated mode
   (https://developers.meta.com/horizon/design/locomotion-comfort-usability/). Documented. For this lesson the consequence
   runs the other way: everything is inside the forward cone (Q8), so fixed classroom chairs are fine and swivel chairs
   are unnecessary (a student who spins loses the panels and can hit a neighbour). Opinion.
4. **Hygiene, shared headsets.** Meta: clean the headset before sharing; silicone facial interfaces or covers are recommended
   when a headset is shared because they "can be easily wiped clean"; silicone can be cleaned with antibacterial wipes or a
   damp cloth and mild soap; the Quest 3S breathable (fabric) interface must not be cleaned with chemical cleaners or
   alcohol; lenses are wiped dry from the centre outwards. Sources: https://www.meta.com/help/quest/835935301599524/,
   https://www.meta.com/help/quest/1004307420817740/, https://www.meta.com/help/quest/501661819146968/,
   https://www.meta.com/help/quest/467048561217367/ (search summaries, accessed 2026-12-03). Documented. The Quest safety
   guide has a "Contagious Conditions" section whose text could not be retrieved (Open questions). Consequence: for a class
   that shares headsets between groups, wipeable silicone interfaces are needed; fabric ones cannot be disinfected between
   students.
5. **Casting and supervision.** Meta: a headset can cast to a phone, a TV or a browser at oculus.com/casting; the headset
   and the receiving device must be on the same Wi-Fi network and the browser logged in to the same account; some managed
   or guest networks block the direct connection. Sources: https://www.meta.com/help/quest/192719842695017/ and
   https://www.meta.com/help/214966974548157/ (search summaries, accessed 2026-12-03). Documented. Whether casting works
   during a WebXR session in the Quest Browser, how many headsets one teacher can watch at once, and what it costs in frame
   time: not found here; R7 and a device check must settle it.
6. **Battery and cables.** About 2.5 hours of use per charge on the Quest 3S (press figure:
   https://www.uploadvr.com/quest-3s-specs/, accessed 2026-12-03). A 27-minute session per class leaves several classes per
   charge; nobody should be tethered to a charger while wearing the headset (trip and neck hazard; opinion, Meta's own
   wording on charging while worn could not be retrieved).
7. **Supervision of minors.** Meta's parent page: supervise children, keep the play area clear, "Meta Quest is not a toy"
   (Q5 item 2). AAP: use VR in shared spaces where an adult can see the child (Q5 item 3). Common Sense Media: "stay seated
   when possible" and have a second person nearby as a spotter (https://www.commonsensemedia.org/blog/what-parents-need-to-know-about-virtual-reality,
   updated 2025-07-17, accessed 2026-12-03). Documented.

- Claim type: documented (Meta, AAP, Common Sense), computed/opinion (space per student).

### Q10 Audio and narration comfort

- Answer: keep the headset's sound moderate (the WHO-ITU reference for children is 75 dB for 40 hours a week; a 27-minute
  lesson is far inside it at any sensible level, the real risks being a sudden loud event and a student who cannot hear the
  teacher). For learning, the evidence in VR does NOT support "narration instead of text": in the one direct test, reading
  beat listening; narration added to a VR science lesson did not rescue learning; what helped pupils of grade 6-7 was
  cutting the lesson into segments and asking for a summary. So: short on-panel text as the primary channel, narration as a
  concise companion that never competes with it, and pauses between segments.

Evidence:

1. **Loudness.** WHO-ITU global standard for safe listening devices (ITU-T H.870, 2018, version 2 in March 2022): reference
   exposure for adults "80 dB for 40 hours per week", for children "75 dB for 40 hours per week", tracked as a share of a
   weekly "sound allowance"; devices should offer volume limiting and parental control. Source:
   https://www.who.int/publications-detail/safe-listening-devices-and-systems-a-who-itu-standard (accessed 2026-12-03).
   Documented. The sound level the Quest 3S speakers produce at a given volume setting: not found. The ITU summary of H.870
   says both criteria rest on the equal-energy principle (https://www.itu.int/rec/T-REC-H.870, search summary), under which
   each 3 dB above the reference halves the allowed time (the arithmetic is this report's): 27 minutes a week is
   permissible even well above 75 dB, so the weekly dose is not the constraint.
2. **What the app can check.** No sudden level jumps (the rupture, the alarm in Scene 3); narration clearly above the flow
   and heartbeat beds; a master level that leaves the teacher audible through the open-ear speakers. Opinion (sound-designer
   to set numbers; no source gives a loudness target for classroom headsets).
3. **Heartbeat sound and comfort.** No study was found on rhythmic low-frequency sound and sickness or anxiety in VR for this
   age group. The "sound goes quiet" moment in Scene 3 is an emotional device: see Q11.
4. **Text versus narration in VR (ADULTS unless stated).**
   - Baceviciute, Mottelson, Terkildsen and Makransky 2020 (CHI '20): 78 participants received the same content in VR as
     overlay text, as text embedded in the scene, or as audio; "reading was superior to listening" for retention,
     self-efficacy and extraneous attention. Source:
     https://pure.itu.dk/en/publications/investigating-representation-of-text-and-audio-in-educational-vr-/ (abstract via
     search summary, accessed 2026-12-03). Measured, ADULTS. A secondary summary adds that text on an object in the scene (a
     virtual book) was less demanding than an overlay.
   - Makransky, Terkildsen and Mayer 2019 (Learning and Instruction 60): 52 university students, a science simulation on a
     desktop or in a headset, with on-screen text or text plus narration; in VR more presence (d = 1.30) but less learning
     (d = 0.80) and higher EEG cognitive load (d = 0.59), across both text versions. Source:
     https://eld.bl.uk/catalog/100101423648_0x000001 (abstract via search summary, accessed 2026-12-03). Measured, ADULTS.
     Whether narration plus text differed from text alone is not in the abstract (Open questions).
   - Liu et al. 2021 (ETR&D, DOI 10.1007/s11423-021-09991-6): the usual redundancy effect appeared in a lab setting and
     reversed in a VR classroom (search summary only). Measured; details not verified.
   - Klingenberg, Fischer, Zettler and Makransky 2023 (J Comput Assist Learn 39(1):218-230): 190 pupils of grade 6-7, a VR
     lesson on the human body; dividing the lesson into four segments, or summarising after it, improved transfer compared
     with neither; doing both added nothing; factual knowledge was unchanged. Source:
     https://researchprofiles.ku.dk/da/publications/facilitating-learning-in-immersive-virtual-reality-segmentation-s/
     (abstract via search summary, accessed 2026-12-03). Measured, ages about 12-14: the closest age match in this report.
   - Parong and Mayer 2018 (J Educ Psychol): a VR biology lesson taught less than a slideshow unless students summarised
     after each segment (abstract: generative strategies help in VR). Source:
     https://www.ovid.com/journals/jedup/pdf/10.1037/edu0000241~learning-science-in-immersive-virtual-reality (search
     summary). Measured, ADULTS.
5. **Consequences for this lesson (opinion).** One idea per panel, at most three short lines (Q7); narration says the same
   idea in the same words or stays silent while the student reads and acts; never narrate one thing while a panel shows
   another; nothing is narrated while the student must aim or scan; each scene ends with a one-sentence recap the student
   triggers (the "medic's log" already does this); the eyes-closed rest at minute 15 doubles as a segment boundary.

- Claim type: documented (WHO-ITU), measured (learning studies; ages as labelled), opinion (item 5).

### Q11 Fear and distress

- Answer: published guidance agrees on the mechanism (the same content is felt more strongly in a headset, and young people
  react more strongly than adults) and on the remedies (age-appropriate content, an adult who watches and talks afterwards,
  the freedom to stop at once), but no guideline was found that is specific to showing disease, blood or death to
  13-15-year-olds in educational VR. The lesson's own rules (schematic, no gore, Scene 3 skippable, teacher warned) match
  the guidance; the additions below make them checkable.

Evidence:

1. **Intensity.** Common Sense Media, with Stanford's Virtual Human Interaction Lab ("Virtual Reality 101"): "Everything in
   VR is more intense"; VR can provoke fear, anxiety and disorientation; stop when a child feels sad, angry or anxious as
   well as when sick; talk afterwards about what was experienced; keep sessions short at first. Source:
   https://www.commonsensemedia.org/blog/what-parents-need-to-know-about-virtual-reality (updated 2025-07-17, accessed
   2026-12-03). Documented. Meta's parent page: children "may react more intensely to virtual content" and may find it
   harder to tell it from reality; readiness includes understanding "that virtual content isn't real"; parents should ask
   about emotional responses (Q5 item 2). Documented. European Commission, Better Internet for Kids (teachers' section):
   frightening scenes "can be more impactful when experienced through a VR headset" than on a screen; experiences built to
   provoke strong emotion may affect children more. Source:
   https://better-internet-for-kids.europa.eu/en/learning-corner/teachers-and-educators/virtual-worlds-and-immersive-realities
   (no date on the page; accessed 2026-12-03). Documented. AAP: talk with the child about how VR makes them feel (Q5 item 3).
2. **Research ethics for minors in VR.** Southgate, Smith and Scevak 2017 (IEEE VR, pp. 12-18, DOI 10.1109/VR.2017.7892226)
   and the same group's "VR School" protocols (IEEE VR 2018) give ethical and safety procedures for headset use with pupils;
   the texts could not be opened, so their specific rules on distress and opt-out are NOT reported here (Open questions). A
   set of "preliminary guidelines" on XR for youth (University of Iowa project page) also could not be opened.
3. **Blood.** Blood-injection-injury fear is common at this age: in a Norwegian community cohort of 1,042 children followed
   from age 4 to 14, point prevalence peaked at about 8 % around age 10 and then levelled off, and just under 20 % met
   criteria at least once. Source: https://pubmed.ncbi.nlm.nih.gov/37850719/ (abstract via search summary, accessed
   2026-12-03). Measured, ages 4-14. Unlike other fears it can end in a vasovagal faint (drop in heart rate and blood
   pressure) at the sight of blood or injury (https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4094700/, search summary).
   Documented. So in a class of 30, about two students may react to realistic blood or injury imagery. No study was found on
   whether stylised cells at 20,000x magnification trigger it; a fainting-prone student is also the profile that correlated
   with visual motion sickness in adults (Q6 item 3). The risk points are the rupture, the red clot, the "muscle dying"
   display and the catheter entering the wrist.
4. **Bereavement and illness in the family.** No VR-specific guidance found. The lesson concept already tells the teacher
   that a student may have lost a relative to a heart attack and lets the teacher skip Scene 3 (CONCEPT section 4). General
   classroom practice (announce the topic beforehand, allow a private opt-out, offer an alternative task) is not sourced
   here. Opinion.
5. **Design consequences (opinion, from items 1-4).**
   - Announce before headsets go on what will be seen (a plaque breaks, a clot forms, a patient is in danger and is
     treated) and that anyone may stop or watch the screen instead, without giving a reason.
   - The patient is never shown suffering in first person or at life size inside the headset: the heart-muscle display stays
     a diagram on a cockpit screen; no face, no collapse, no flat-line tone held for effect. The sudden silence in Scene 3
     lasts a few seconds and is followed by the action that helps (the call, the catheter).
   - No startle: nothing moves fast towards the face, no sudden loud sound, the rupture is seen from the side at a distance
     and unfolds over seconds, with a spoken or written cue before it starts.
   - Colour and material stay schematic for the rupture and the clot (the art bible decides the palette; no wet, glossy,
     dripping red; no wound imagery for the wrist puncture: show the route on the angiography-style screen).
   - The story ends with the artery open and the patient alive, and with what the student can do (the 103 rule, the life
     choices); the "scar" message is stated as a fact, not dwelt on.
   - The calm view (Q6) is also the exit for a student who is upset; the teacher's remote skip covers Scene 3 for the class.
   - After the headset comes off: two minutes of talk ("what did you see, how did it feel") before the worksheet, as the
     AAP, Meta and Common Sense pages all recommend for this age.

- Claim type: documented (items 1 and 3), opinion (items 4 and 5).

## Proposed UI and comfort rules

Every rule is written so that an audit, a screenshot measurement or a checklist can test it. "Seat frame" = the fixed XR rig;
"default view" = looking along seat-forward from eye heights 1.10-1.35 m. Angles are visual angles from the eye. Confidence:
H = documented by a platform owner or measured in more than one study; M = one study or a direct inference from several;
L = an engineering starting value chosen by this report from adult anchors, to be tuned by the device check named. Numbers
with confidence L are proposals, not findings.

Flow, world and session

| Rule id | Rule (checkable) | Value | Rests on | Confidence | Settled by |
|---|---|---|---|---|---|
| RC-01 | The app never translates, rotates or scales the seat frame while the view is visible | 0 m/s, 0 deg/s; scale changes only under a full fade | CL-03, CL-10, CL-18, AGENTS.md | H | audit |
| RC-02 | Stationary background: artery wall, plaque base, cockpit and haze have zero velocity in the seat frame; the haze is a fog colour, not drifting particles | velocity 0 | CL-07, CL-13, CL-14, CL-17, CL-69 | M | audit + DC-R4-02 |
| RC-03 | Wherever moving cells are visible, stationary wall or cockpit is visible beyond or beside them; moving content covers at most this share of the default view | <= 40 % of view area (EXTRAPOLATION: no source gives a share) | CL-06, CL-07, CL-70 | L | DC-R4-01, DC-R4-02 |
| RC-04 | Opaque, world-locked cockpit structure covers at least this share of the default view, including the whole lower edge and both lower corners | >= 25 % of view area (EXTRAPOLATION: the one dose test found no effect of frame density or opacity, CL-71) | CL-15, CL-17, CL-70, CL-71 | L | DC-R4-01 |
| RC-05 | Angular speed of cells inside the central 30 degrees of the default view | median <= 10 deg/s, none > 20 deg/s (EXTRAPOLATION; met at 10,000x, at about 3,000x for steady mean flow, NOT at 1,000x: decision 9) | CL-20, CL-66, CL-67, CL-68 (corrected by fact-check 2026-12-03: was CL-02, CL-20; 60 deg/s is not a limit) | L | audit + DC-R4-01 |
| RC-06 | Angular speed of any un-hazed cell anywhere in view; linear speed of any cell within 5 m | <= 30 deg/s; <= 1.4 m/s (EXTRAPOLATION: 1.4 m/s is Meta's walking-speed reference for the user's own travel, CL-18, not a limit for objects; met at 10,000x, not at 1,000x) | CL-01, CL-18, CL-20, CL-67, CL-68 | L | audit + DC-R4-01 |
| RC-07 | One flow direction per scene, constant in the seat frame; no reversal; swirl at a branch is a local feature | swirl >= 5 m away and <= 20 degrees wide (the two numbers are EXTRAPOLATION) | CL-03, CL-10 | M (direction), L (numbers) | audit |
| RC-08 | Heartbeat modulation of flow speed: frequency and depth near the student (within 5 m) | steady, or >= 0.8 Hz; no periodic speed change slower than 0.8 Hz; depth <= 20 % of mean (corrected by fact-check 2026-12-03: was "never 0.1-0.6 Hz" - the low edge is not established, one study found most sickness near 0.06 Hz; the 20 % depth is EXTRAPOLATION) | CL-03, CL-04, CL-68, CL-72; CL-05 unread | L | DC-R4-04 |
| RC-09 | Seat faces across or obliquely down the stream; no cell enters a keep-out sphere round the head; none approaches the head on a collision course | seat-forward 60-120 degrees from the flow axis; keep-out radius 0.75 m (the angles and the radius are EXTRAPOLATION; only "expanding is worse than contracting" is measured, in 16 adults) | CL-08, CL-46 | M (direction), L (numbers) | audit |
| RC-10 | Scale and scene changes use a fade; a zoom is shown only on a cockpit screen, never as the whole view | fade <= 0.5 s each way (existing rule; practice - no read source measured comfort of transitions, and the 0.5 s was not found, CL-21) | CL-21, CL-22 | M | audit |
| RC-11 | During the age clock the flow does not speed up with the clock; a growing surface moves slowly and keeps its distance | flow rate unchanged; surface <= 5 deg/s; never nearer than 1.5 m (EXTRAPOLATION: no study of time-lapse surroundings exists) | CL-03, CL-07 | L | DC-R4-03 |
| RC-12 | Calm view: one press on the same control in every scene hides all moving content and lowers sound; lesson state is kept | reached in <= 1 s; 0 moving objects (design inference: no study of a calm view; the 1 s is EXTRAPOLATION) | CL-09, CL-11, CL-25, CL-27, CL-70 | M | audit + DC-R4-08 |
| RC-13 | Flow scenes are interrupted by a calm pause; total headset time is bounded | <= 15 min of flow without a pause of >= 60 s; total <= 30 min (15 min and 60 s are EXTRAPOLATION and no read source shows that short pauses reduce symptoms, CL-32; 30 min equals the stretch before the break in the one seated child study, ages 10-12, CL-29) | CL-11, CL-12, CL-27, CL-29, CL-32, CL-60, CL-63 | L | pilot (DC-R4-09) |
| RC-14 | Launch screen includes a fit check: one line of text at the floor size; the student confirms it is sharp or calls the teacher | line at 1.0 degree (design inference; Meta's parent page says only to adjust "until ... the text is clear") | CL-25, CL-34, CL-36; CL-33 unread | M | DC-R4-06 |
| RC-15 | Nothing startles: no object moves fast towards the face, no sudden loud sound; the rupture is side-on, at a distance, announced | rupture >= 3 m away; cue >= 2 s before (both numbers are EXTRAPOLATION; the direction is published guidance) | CL-25, CL-61, CL-62 | L | review + pilot |
| RC-16 | The patient's danger is shown as a diagram on a cockpit screen; no life-size or first-person suffering; Scene 3 skippable by teacher, and by the student through the calm view | checklist | CL-61, CL-62 | M | bio review |

Text and panels

| Rule id | Rule (checkable) | Value | Rests on | Confidence | Settled by |
|---|---|---|---|---|---|
| RU-01 | No text below the floor size (font size, em) | 1.0 degree (21.8 mm at 1.25 m; 34.9 mm at 2 m) | CL-38, CL-43 | M | DC-005 |
| RU-02 | Body text (instructions, explanations) | 1.6 degrees recommended, never below 1.4 (34.9 / 30.5 mm at 1.25 m; 55.9 / 48.9 mm at 2 m). The step above the 1.2-1.4 degree values of the sources, for Cyrillic and young readers, is EXTRAPOLATION | CL-38, CL-40, CL-43 | M | DC-005 |
| RU-03 | Titles and button labels | >= 2.4 degrees (52.4 mm at 1.25 m; 83.8 mm at 2 m) | CL-40, CL-43 | M | DC-005 |
| RU-04 | Weight and case: medium or heavier; no light or thin weights; sentence case | font weight >= 500 (direction is manufacturer guidance; the sources say "normal or higher" and "avoid light", so 500 is EXTRAPOLATION) | CL-40, CL-41, CL-42 | H (direction) | lint of UI styles |
| RU-05 | Contrast of text against its panel; light text on a dark panel in the artery scenes; panel not pure black | ratio >= 7:1; panel background >= 13/255 sRGB (7:1 is the WCAG AAA flat-screen value; the VR study said to support it was not read, CL-44) | CL-44, CL-45, CL-46 | M | audit (computed from colours) |
| RU-06 | Line length and amount per panel | <= 45 characters per line on a panel 42 degrees wide (43 inside the 41 degree field; a 1 m panel holds 46 at 1.25 m and only 29 at 2 m); <= 3 lines of body text. Corrected by fact-check 2026-12-03: was "<= 45 characters per line" without the panel width. The 0.55 em advance and the 3 lines are EXTRAPOLATION | CL-40, CL-48 | L | DC-005 |
| RU-07 | Reading panels: distance from the eye | 1.0-2.0 m (preferred 1.25-1.75); nothing to read nearer than 0.75 m (0.75 m is EXTRAPOLATION: Meta's figure is 0.5 m; the focal distance of the 3S is not known, CL-47 unread) | CL-40, CL-46; CL-47 unread | M | audit |
| RU-08 | No ray-operated UI in the "reach and miss" zone; touch props close | no ray UI at 0.5-0.8 m; touch props <= 0.45 m | CL-49 | M | audit |
| RU-09 | Primary panels (what must be read or clicked to continue) | centre within 20 degrees of seat-forward; no required target beyond 30 degrees (20 degrees is half of Android XR's 41 degree field; 30 degrees is EXTRAPOLATION from unverified folklore, CL-52) | CL-40, CL-52 | M | audit |
| RU-10 | Panel centre relative to the eye line for every eye height 1.10-1.35 m | 0-15 degrees below (centre 1.02-1.10 m high at 1.25 m; 0.81-1.10 m at 2 m; arithmetic checked). EXTRAPOLATION from a desk-monitor study of 12 adults to a headset | CL-51 | M | audit |
| RU-11 | Ray targets: hit area; always-present exits; gap between targets | >= 3 x 3 degrees; exits >= 4 degrees high; gap >= 1 degree (3 degrees and 1 degree are Meta guidance for adults; 4 degrees is EXTRAPOLATION) | CL-49, CL-50 | M | audit + DC-R4-07 |
| RU-12 | Selection by controller ray and trigger; hover and click give visual, sound and haptic feedback; no dwell, no head ray; hand tracking off | checklist (corrected by fact-check 2026-12-03: "dwell is less efficient" is refuted, CL-53; "no dwell" rests on the deliberate-action rule and Meta's trigger convention) | CL-53, CL-65 | H | audit |
| RU-13 | Panels are world-locked or cockpit-locked; no text on moving objects (a cell's label appears while the cell is held still) | checklist | CL-64 | M | audit |
| RU-14 | Panel textures are not minified without mipmaps | <= 1.5 canvas px per display px at the design distance, or mipmaps + trilinear on (engineering rule; the 1.5 is EXTRAPOLATION, to be confirmed by R3) | CL-38, CL-48 | M | audit |
| RU-15 | One idea per panel; narration, if any, says the panel's idea and never a different one; each scene ends with a recap the student triggers | checklist | CL-58, CL-59, CL-60 | M | script review |
| RU-16 | Sound: no abrupt onsets; the teacher's voice stays audible at the lesson volume | numbers to be set by sound-designer; not sourced | CL-57 | L | DC-R4-11 |

Conflicts with the current `docs/agent/UI_RULES.md` (for its owners; this report does not edit it): "about 12 words per line"
exceeds RU-06 at any legible size; "0.5-3 m" is wider than RU-07 and includes the zone RU-08 excludes; "35 degrees off-axis"
is wider than RU-09.

Evidence grade per rule (added by the fact-check, 2026-12-03). Grades: ADOLESCENTS = measured in adolescents; CHILDREN =
measured in children of 10-12; ADULTS = measured in adults; MAKER = manufacturer or standards guidance without published
data; EXTRAPOLATION = the author's (or this fact-check's) inference or chosen starting value. A rule can have a measured
direction and an extrapolated number; both are given. No comfort rule in this report is measured in adolescents.

| Rule | Direction of the rule | The number in the rule | Fact-check view |
|---|---|---|---|
| RC-01 seat frame never moves | ADULTS (camera motion and its changes cause sickness: CL-01, CL-03, CL-10) + MAKER | project rule | well supported |
| RC-02 stationary background | ADULTS: strong for vection (11 studies, CL-07, CL-69), modest for sickness (CL-13, CL-14); extrapolated to object flow | "velocity 0" needs no number | well supported as a direction; not proven sufficient |
| RC-03 moving content <= 40 % | ADULTS (less moving field, less sickness: CL-06, CL-70) | EXTRAPOLATION | weak: direction yes, 40 % invented |
| RC-04 cockpit >= 25 % | ADULTS (rest frame and restricted view reduce sickness in camera travel: CL-15, CL-70, CL-71) + MAKER (CL-17) | EXTRAPOLATION (the one dose test was null, CL-71) | weak: direction yes, 25 % invented |
| RC-05 central angular speed | ADULTS (sickness rises with speed from 2 to 34 deg/s even with fixation, CL-66; tracking at 27 deg/s sickens, CL-67) | EXTRAPOLATION | weak number, cautious side; decides the slow-motion factor |
| RC-06 30 deg/s, 1.4 m/s | ADULTS (speed raises sickness: CL-01, CL-02, CL-68) + MAKER (1.4 m/s is a walking-speed reference for self-motion, CL-18) | EXTRAPOLATION | weak; 1.4 m/s is borrowed from a different situation |
| RC-07 one direction, no reversal | ADULTS (direction changes and extra axes are worse: CL-03, CL-10, CL-68) | EXTRAPOLATION (5 m, 20 degrees) | direction well supported |
| RC-08 pulse frequency and depth | ADULTS, one study for the visual band (CL-04), physical motion agrees (CL-72), two sources disagree (CL-05 unread; Duh 2004) | EXTRAPOLATION (0.8 Hz margin, 20 % depth) | weak; prefer steady flow near the seat |
| RC-09 seat across the stream, keep-out | ADULTS (expanding worse than contracting, n = 16, CL-08) | EXTRAPOLATION | direction plausible, numbers invented |
| RC-10 fades for scale change | practice; the read sources did not measure comfort (CL-21, CL-22) | project rule | unsupported by measurement, harmless |
| RC-11 age clock | none (no study of time-lapse) | EXTRAPOLATION | unsupported; device check decides |
| RC-12 calm view | ADULTS for its ingredients (fixation and restricted view reduce symptoms, CL-09, CL-70; stopping the stimulus, CL-27) | EXTRAPOLATION (1 s) | reasonable design inference |
| RC-13 pauses, 30 min total | CHILDREN 10-12 for 30 min seated without problems (CL-29, industry-funded); ADULTS for "longer is worse" (CL-11, CL-12); MAKER and paediatric guidance give no number for 13-15 | EXTRAPOLATION (15 min, 60 s); no evidence that short pauses reduce symptoms (CL-32) | 30 min: moderately supported; pause pattern: unsupported, keep it for learning (CL-60) |
| RC-14 fit check | ADULTS (IPD misfit predicts sickness, CL-36) + MAKER | design choice | reasonable; lens-position facts unread (CL-33) |
| RC-15 no startle | MAKER and child-safety guidance (CL-25, CL-61) | EXTRAPOLATION (3 m, 2 s) | direction supported by guidance only |
| RC-16 patient as a diagram | guidance (CL-61); phobia prevalence measured in children to 14 (CL-62) | checklist | supported by guidance only |
| RU-01..RU-03 text sizes | ADULTS, second hand (CL-43) + MAKER (CL-40, CL-41, CL-42); display resolution confirmed (CL-38) | 1.0 / 1.6 / 2.4 degrees: within or above every cited value; the Cyrillic margin is EXTRAPOLATION | moderately supported; errs large |
| RU-04 weight | MAKER (three platforms agree) | EXTRAPOLATION (500) | well supported |
| RU-05 contrast, polarity | ADULTS for light-on-dark in dim scenes (CL-45); MAKER for 13/255 (CL-46); 7:1 from a flat-screen standard | 7:1 not measured in VR (CL-44) | moderately supported |
| RU-06 line length | MAKER ("limit line length", 41 degree field) | computed from assumptions | weak number; check with Mongolian text |
| RU-07 panel distance | MAKER (>= 0.5 m; about 1 m; 1.75 m) | EXTRAPOLATION (0.75 m); focal distance unknown | moderately supported |
| RU-08 no ray UI at 0.5-0.8 m | MAKER (CL-49), adult arms | as published | well supported for adults |
| RU-09 forward cone | MAKER (41 degree field) | EXTRAPOLATION (30 degrees) | moderately supported |
| RU-10 panel height | ADULTS at desk monitors (CL-51) | EXTRAPOLATION to a headset | weak |
| RU-11 target sizes | MAKER (2.5-3 degrees; 1 degree gap) | EXTRAPOLATION (4 degrees) | well supported for adults; novices unmeasured |
| RU-12 ray and trigger | MAKER (CL-53) + project rule | - | well supported; the efficiency argument against dwell is refuted |
| RU-13 no text on moving objects | MAKER (CL-64) | - | supported by guidance |
| RU-14 mipmaps | engineering | EXTRAPOLATION (1.5) | for R3 to confirm |
| RU-15 one idea, recap | ADOLESCENTS (grade 6-7: segmenting or summarising improves transfer, CL-60) + ADULTS (reading beats listening, CL-58) | - | the best-supported rule for this age; it is about learning, not comfort |
| RU-16 sound | MAKER / WHO for weekly dose (CL-57), not constraining | not sourced | unsupported numbers by design |

## Claims table

Every number or factual statement the recommendations depend on. The fact-checker fills in the last column (left empty here).
"SS" = taken from a search-result summary or an abstract; the page itself could not be opened from this machine.

| id | claim | source | fact-check verdict |
|---|---|---|---|
| CL-01 | So, Lo, Ho 2001: 96 men, 30 min in an HMD; nausea and vection ratings rose with fore-and-aft speed from 3 to 10 m/s RMS and levelled off up to 59 m/s | https://pubmed.ncbi.nlm.nih.gov/11866200/ (2026-12-03, SS) | Confirmed - PubMed abstract read through NCBI E-utilities (efetch, PMID 11866200, 2026-12-03): 96 Chinese men, 30 min, eight speeds 3-59 m/s RMS, nausea and vection ratings rose from 3 to 10 m/s and were stable above; speed changed onset time, not growth rate; of the SSQ scores only the oculomotor subscore was significant. Self-motion through a scene, ADULTS; scene scale not in the abstract |
| CL-02 | Hu et al. 1989: 60 adults; symptoms increased with optokinetic drum speed up to 60 deg/s (15, 30, 60, 90 deg/s tested) | https://ntrs.nasa.gov/citations/19890051217 (2026-12-03, SS) | Confirmed, with a precision - PubMed abstract (efetch, PMID 2730483, 2026-12-03): 60 subjects, 15/30/60/90 deg/s, all had vection; symptoms rose up to 60 deg/s and FELL at 90 deg/s. 60 deg/s is the WORST speed of whole-surround rotation, not a comfort limit; milder sickness is measured well below it (see CL-66, CL-67) |
| CL-03 | Bonato et al. 2008: flow that alternately expanded and contracted gave more sickness than steady expansion (5 min, SSQ) | https://ro.uow.edu.au/hbspapers/1651 (2026-12-03, SS) | Confirmed - abstract read through OpenAlex (api.openalex.org, DOI 10.1162/pres.17.3.283, 2026-12-03): steadily expanding flow gave significantly less sickness and lower SSQ subscores than alternately expanding and contracting flow after 5 min; n not in the abstract. Supported by Bubka 2006 (PMID 16909874: drum alternating 30/60 deg/s every 30 s, SSQ 41, against steady 60 deg/s 36 and steady 30 deg/s 24; n = 12) |
| CL-04 | Diels and Howarth 2013: 24 participants; fore-and-aft oscillating flow 0.025-1.6 Hz; sickness peaked at 0.2-0.4 Hz | https://repository.lboro.ac.uk/articles/journal_contribution/Frequency_characteristics_of_visually_induced_motion_sickness/9346865 (2026-12-03, SS) | Confirmed - PubMed abstract (efetch, PMID 23829033, 2026-12-03): 24 participants, simulated fore-and-aft oscillation 0.025-1.6 Hz, sickness peaked between 0.2 and 0.4 Hz. Whole-field flow, ADULTS; amplitudes and velocities not in the abstract |
| CL-05 | Chen, So, Kwok, Cheung 2012: with oscillation 0-0.8 Hz nausea did not change with frequency; velocity dominated | https://www.ieda.ust.hk/dfaculty/so/pdf/Chen-et-al-2012-EHF2012.pdf (2026-12-03, SS) | Unverifiable - the HKUST server did not answer on three attempts (2026-12-03) and OpenAlex returned no record; nothing of this paper was read. The "frequency does not matter" side of the contradiction therefore rests on a search summary. A third answer that WAS read: Duh et al. 2004 (PubMed efetch, PMID 15151161; 30 adults, rotating chair plus HMD) found conflicting cues near 0.06 Hz more sickening than higher frequencies |
| CL-06 | Lin et al. 2002: n = 10; SSQ and presence rose with field of view 60-180 degrees, levelling off beyond 140 | https://ieeexplore.ieee.org/abstract/document/996519 (2026-12-03, SS) | Confirmed - abstract read through OpenAlex (DOI 10.1109/VR.2002.996519, 2026-12-03): 10 subjects, FOV about 60/100/140/180 degrees, driving simulator; SSQ and presence rose with FOV and approached asymptotes beyond about 140 degrees |
| CL-07 | Vection follows the display perceived as more distant (Ohmi, Howard, Landolt 1987); stationary objects beyond a moving display suppress vection, in front of it they do not (Brandt 1975; Howard and Howard 1994) | https://journals.sagepub.com/doi/10.1068/i0671 and Perception abstracts (2026-12-03, SS) | Confirmed for vection (NOT for sickness), Brandt 1975 itself Unverifiable - PubMed abstracts read through efetch, 2026-12-03: Ohmi 1987 (PMID 3671036: vection is driven by the display perceived as background, even when it is physically nearer); Howard and Howard 1994 (PMID 7845766: stationary objects in the foreground shorten vection latency and can increase its magnitude, especially at low stimulus speeds); Nakamura and Shimojo 1999 (PMID 10664780: a stationary foreground FACILITATES vection); Nakamura 2006 (PMIDs 16516260, 16916166: static stimulus behind the moving pattern inhibits linear vection, in front of it facilitates, both more with size); Ohmi and Howard 1988 (PMID 3205670: a stationary background suppresses forward vection whatever its size and eccentricity, less strongly than for circular vection); Howard and Heckmann 1989 (PMID 2602091: a central moving display still induces vection when seen through a "window" in a stationary surround). The cited DOI 10.1068/i0671 is Seya et al. 2014 (PMID 25926971), not Ohmi: background flow dominates linear vection. Brandt, Wist and Dichgans 1975 has no abstract in PubMed, Crossref, OpenAlex or Semantic Scholar and Springer redirects to a login: not read. See fact-check note in Q2 for the limits (all are vection measures in adults; none measured sickness) |
| CL-08 | Bubka, Bonato, Palmisano 2007: 16 adults, 5 min; total SSQ about 28 for expanding against about 17 for contracting flow | https://ro.uow.edu.au/hbspapers/1951 (2026-12-03, SS) | Confirmed - PubMed abstract (efetch, PMID 17484340, 2026-12-03): 16 people (6 men, 10 women, mean age 24.4), 5 min; mean total SSQ 28 expanding against 17 contracting |
| CL-09 | Fixating a stationary target reduces visually induced sickness without reducing vection (Webb and Griffin 2002 and others, as reviewed); Ji 2009 is the cited case of sickness without vection | https://www.frontiersin.org/articles/10.3389/fpsyg.2015.00472/full (2026-12-03) | Confirmed - review read at the cited URL (first 100,000 characters, 2026-12-03) and PubMed abstracts (efetch): Webb and Griffin 2002 (PMID 11952055: fixation reduced sickness, did not affect vection); Ji, So, Cheung 2009 (PMID 20196298: with vection suppressed, sickness still rose with pattern speed and peaked at 60 deg/s; authors conclude sickness can occur without either vection or nystagmus). Precision: the review does not describe Stern 1990, and it calls sickness-without-vection "still a matter of debate" |
| CL-10 | Rotation about two or three axes gives more sickness than about one, vection unchanged (Bonato 2009; Keshavarz and Hecht 2011, as reviewed); steady vection is less provocative than changing vection | same review (2026-12-03) | Confirmed - same review, read 2026-12-03: Bonato 2009 (two axes) and Keshavarz and Hecht 2011 (two or three axes) gave more sickness than one axis with vection unchanged; Bonato 2008 steady against alternating flow as in CL-03 |
| CL-11 | Kennedy, Stanney, Dunlap 2000: sickness rises about linearly with exposure duration and falls with repeated exposures | https://dblp1.uni-trier.de/rec/journals/presence/KennedySD00.html (2026-12-03, SS) | Confirmed - abstract read through OpenAlex (DOI 10.1162/105474600566952, 2026-12-03): duration positively and repetition negatively related to total sickness, both "significantly linear", across systems and large samples; no coefficients in the abstract. Simulators and VE systems with self-motion, ADULTS |
| CL-12 | Saredakis et al. 2020: 55 articles, 3,016 participants, mean ages 19.5-80; pooled SSQ 28.00; dropout 15.6 % over 46 experiments; SSQ 23.47 (< 10 min), 33.42 (>= 10 min), 27.35 (>= 20 min); no sex relation (r = -0.172, p = 0.170) | https://www.frontiersin.org/journals/human-neuroscience/articles/10.3389/fnhum.2020.00096/full (2026-12-03) | Confirmed - full text read at the cited URL (first 100,000 characters, 2026-12-03): all figures match (total SSQ 28.00, 54 experiments; dropout 15.6 % over 46 experiments; duration difference p = 0.066 for total SSQ, but nausea by duration 12.88 / 23.28 / 19.75, p < 0.001). Added by fact-check: experiments in which the user stayed STATIONARY while the picture moved had the highest nausea subscore (22.61, against 16.04 with controller locomotion and 13.21 walking; p = 0.001) |
| CL-13 | An earth-fixed independent visual background reduced simulator sickness or balance disturbance (Prothero 1999; Duh, Parker, Furness 2001 and 2004) | https://research.polyu.edu.hk/en/publications/an-independent-visual-background-reduced-simulator-sickness-in-a-/ (2026-12-03, SS) | Confirmed - abstracts read 2026-12-03: Prothero 1999 (PubMed efetch, PMID 10102741: circular-vection stimulus 3-4.5 min in an HMD, see-through background against occluded; "large reduction" of sickness and ataxia in experiment 1, ataxia only in experiment 2); Duh 2001 (OpenAlex, DOI 10.1145/365024.365051: 8 subjects, less balance disturbance with the background at LOW frequency only; sickness not measured); Duh 2004 (OpenAlex, DOI 10.1162/1054746042545283: less balance disturbance and less reported sickness with the background). Small adult samples, exposures of minutes, numbers not in the abstracts |
| CL-14 | Hemmerich, Keshavarz, Hecht 2020: n = 22 analysed, 8 of 33 quit; only an earth-fixed horizon reduced sickness (p = 0.005), effect small; fixation cross and camera-fixed line did not | https://www.frontiersin.org/articles/10.3389/frvir.2020.582095/full (2026-12-03) | Confirmed - full text read at the cited URL (2026-12-03): 33 recruited, 8 quit with severe sickness (7 of them women), 3 excluded, n = 22 analysed (19-33 years); earth-fixed horizon against the other three conditions t(63) = -2.905, p = 0.005; fixation cross and moving horizon no benefit; authors: "modest benefit", peak rating only 4.64 of 20. The references were superimposed lines, not a cockpit |
| CL-15 | Cao, Jerald, Kopper 2018: 44 subjects; a static or dynamic rest frame let users pass more waypoints before stopping from discomfort | https://dblp.uni-trier.de/rec/conf/vr/CaoJK18.html (2026-12-03, SS) | Confirmed - abstract read through OpenAlex (DOI 10.1109/VR.2018.8446210, 2026-12-03): two multi-day within-subject studies, 44 subjects; with a static or a dynamic rest frame users passed more waypoints before stopping from discomfort; the static frame also gave higher real-time comfort. Virtual TRAVEL (camera moves), adults; no numbers in the abstract. This is the best direct evidence that a world-fixed FOREGROUND structure reduces discomfort |
| CL-16 | Yip et al. 2024 (preregistered, n = 32): a virtual nose did not reduce sickness, dz = -0.02 (95 % CrI -0.37 to 0.33) | https://link.springer.com/article/10.1186/s41235-024-00593-3 (2026-12-03, SS) | Confirmed - PubMed abstract (efetch, PMID 39472406, 2026-12-03): preregistered, n = 32, power above 90 % for dz = 0.6; no significant difference, dz = -0.02, 95 % credible interval -0.37 to 0.33; any benefit unlikely to exceed a 26 % reduction of the rating |
| CL-17 | Meta: a static world is most effective in the background (2017 research note); current guidance recommends cabins or cockpits, opaque periphery and independent visual backgrounds | https://developers.meta.com/horizon/blog/research-into-comfortable-locomotion/ and https://developers.meta.com/horizon/design/locomotion-comfort-usability/ (2026-12-03) | Confirmed - both pages read 2026-12-03. 2017 note (T. Heath, 2 October 2017): "most effective when it is in the background"; it adds that a static FOREGROUND tends to make users feel they move relative to it; no data, no sample. Design page (front matter 2025-12-17): cabins and cockpits "naturally obscure parts of the environment"; opaque geometry in the periphery; independent visual backgrounds "can reduce discomfort". Manufacturer guidance, no measurements |
| CL-18 | Meta: walking speed about 1.4 m/s as the reference for comfortable optic flow; keep accelerations brief and infrequent; support seated mode | https://developers.meta.com/horizon/design/locomotion-comfort-usability/ (updated 2025-12-17; 2026-12-03) | Confirmed, wording corrected - page read 2026-12-03: it gives "walking ~3 mph/1.4 m/s, running ~6 mph/2.8 m/s" as real-world rates for keeping AVATAR speed realistic so as to limit optic flow; accelerations "brief and infrequent"; seated mode supported; artificial turning because "not all chairs spin". Corrected by fact-check 2026-12-03: was "the reference for comfortable optic flow". It is a realism reference for the user's own virtual travel speed, without data; Meta states no speed limit for objects moving past a stationary user |
| CL-19 | Dynamic field-of-view restriction reduced sickness during virtual locomotion (Fernandes and Feiner 2016; Teixeira and Palmisano 2021, n = 40) | https://spectrum.ieee.org/dynamic-field-of-view-restriction-makes-virtual-reality-less-barfy and https://ro.uow.edu.au/asshpapers/106 (2026-12-03, SS) | Confirmed for Fernandes and Feiner, Unverifiable for Teixeira and Palmisano - Fernandes 2016 abstract read through OpenAlex (DOI 10.1109/3DUI.2016.7460053, 2026-12-03): seated participants travelling virtually, two-session multi-day study, 30 participants, dynamic FOV change reduced sickness without lowering presence; the Spectrum article (read) says 32 were paid. Teixeira and Palmisano 2021: Crossref, OpenAlex and Semantic Scholar carry no abstract and Springer redirects to a login; n = 40 and the result were not read. Both concern CAMERA motion, not object flow |
| CL-20 | Computed: at 20,000x and 10,000x slower, apparent speed = 2 x real; mean 0.2-0.3 m/s, centre-line peak 0.8-1.2 m/s, 0.05-0.3 m/s within 2-5 m of the wall (parabolic profile); 3-17 deg/s seen from 1-2 m | this report, from CONCEPT.md and R2 Q2 (unreviewed inputs) | Confirmed as arithmetic for 10,000x ONLY; conditional on R2 - recomputed 2026-12-03 in Appendix C from R2's own near-wall model (speed = wall shear rate x distance from the wall / slow-motion factor; R2 Q11, read 2026-12-03, itself being fact-checked): at 10,000x cells 2-5 m from the wall move at 0.07-0.17 m/s (time-mean) and 0.17-0.41 m/s (diastolic peak), 2-13 deg/s from a seat 1.2 m off the wall. At the 1,000x that R2 recommends for the near-wall view every figure is ten times larger (0.7-1.7 m/s mean, up to 4.1 m/s at the peak; 24-53 deg/s mean, 57-129 deg/s peak) and RC-05 and RC-06 fail. The claim is true only while the factor stays near 10,000x |
| CL-21 | GulliVR (Krekhov et al. 2018): scaling the user with proportional eye separation is reported as "preventing cybersickness"; about 0.5 s transition (second hand) | https://arxiv.org/abs/2508.11304v1 (2026-12-03) | Confirmed for the abstract, Unverifiable for the half second - arXiv abstract page read 2026-12-03: the technique "proportionally increases the modeled eye distance, preventing cybersickness"; the abstract reports presence and walking distance, no sickness measurement and no participant count. The 0.5 s transition was not found on the page. Scaling UP by a modest factor, adults; nothing on shrinking 20,000 times |
| CL-22 | Fade and cut transitions keep presence consistent; fast-movement transitions break continuity (Men et al. 2017); six transitions compared without sickness outcome (Husung and Langbehn 2019) | https://dl.gi.de/items/9e756fa1-5f0b-46ef-8313-42a124d802bd/full (2026-12-03, SS) | Confirmed for Husung and Langbehn, Unverifiable for Men et al. - the GI digital-library page was read 2026-12-03: six transitions (cut, fade, dissolve, portal, orb, transformation) compared for presence, continuity, usability and preference; orb and portal rated highest; sickness not measured. Men et al. 2017 is not mentioned on that page and was not read. Neither source measured comfort, so "fade is the comfortable transition" is practice, not a finding |
| CL-23 | Meta: ages 10-12 need a parent-managed account, 13+ a standard account, under 10 no use; parent-managed accounts listed for Quest 2 and 3 | https://www.meta.com/ae/quest/parent-info/ (2026-12-03) | Confirmed - page read 2026-12-03 (United Arab Emirates locale): parent-managed accounts for 10-12; 13 and over on standard accounts, "ages may vary by country"; under 10 "cannot use Meta Quest 2 and 3"; parent-managed accounts "only on Meta Quest 2 and 3". The Quest 3S is not named on this page; Mongolia-specific rules not found |
| CL-24 | Meta managed (work or education) accounts may not be used by anyone under 16; the education product was announced for students of 13 and over | https://www.meta.com/legal/meta-for-work/acceptable-use-policy/ (2026-12-03, SS) | Confirmed for the policy, with an addition; Unverifiable for the press report - policy page read 2026-12-03 ("Meta Horizon Managed Solutions Acceptable Use Policy", last updated 26 February 2025): "Managed Meta Accounts may not be used by anyone under the age of sixteen"; many managed services require 18; BUT in shared mode with unidentified users "users must be at least thirteen (13) years old" (local law may set an older age). So the 13-versus-16 conflict is resolved inside the policy: 16 for a personal managed account, 13 for a shared-mode headset. The TechCrunch report was not read |
| CL-25 | Meta parent page: default daily limit 2 h; younger children need more frequent, longer breaks; stop at blurry vision, pain, headache, nausea; children may react more intensely to virtual content | https://www.meta.com/ae/quest/parent-info/ (2026-12-03) | Confirmed - same page read 2026-12-03: default daily limit 2 hours; "Younger children should take more frequent longer breaks"; warning signs blurry vision, touching the neck, changed posture, pain, headache, nausea; "more intense reactions to virtual content". The page gives NO minutes for session length or break length |
| CL-26 | Meta Quest 3 warnings: about 1 in 4,000 people may have seizures or blackouts triggered by flashes or patterns, more often children and young people | https://www.meta.com/legal/quest/health-and-safety-warnings/quest-3/ (2026-12-03, SS) | Unverifiable - the Quest 3 and Quest 3S warning pages return only a title through the fetch tool, the safety-centre page (read) does not contain the sentence, and the Wayback Machine is blocked for this tool (2026-12-03). The break wording ("10 to 15 minutes every 30 minutes") stays unconfirmed for the same reason |
| CL-27 | AAP (updated 2026-02-09): makers recommend VR from 12 or 13; breaks of about 15 minutes between sessions; children may not report discomfort; no long-term harm shown | https://www.aap.org/en/patient-care/media-and-children/center-of-excellence-on-social-media-and-youth-mental-health/qa-portal/qa-portal-library/qa-portal-library-questions/virtual-reality-use-and-children/ (2026-12-03) | Confirmed - page read 2026-12-03 (last updated 02/09/2026): makers say VR is not suitable under 12 or 13; "substantial breaks (about 15 minutes) in between sessions"; children "might not instinctively remove the headset"; brief exposure "has not been shown to cause harm"; cybersickness "normally fades when VR use is stopped"; quotes the ophthalmology academy's position second hand. It gives no session-length limit |
| CL-28 | Tychsen and Foeller 2020: 50 children aged 4-10, two 30-min sessions; no significant change in acuity, alignment, stereoacuity; 3 stopped early, 2 with mild motion sickness | https://aao.org/eyenet/article/vr-headsets-may-be-safe-for-young-children (2026-12-03, SS) | Confirmed, wording narrowed - PubMed abstract (efetch, PMID 31377280, 2026-12-03): 50 children aged 4-10 (mean 7.2), two 30-minute sessions of a first-person flying game on a PlayStation VR; no significant change in acuity, refraction, alignment or stereoacuity; 3 stopped in the first 10 minutes (two girls aged 5 and 6 with mild motion-sickness discomfort, one bored boy); symptom scores rose by a mean of 4.7 % (motion sickness p = .01). The abstract does not say "head-steered" |
| CL-29 | Silva et al. 2025: 50 children aged 10-12, Quest 3, seated, 60 min a day for 4 days with a 10-min break after 30; no significant SSQ or acuity change; none asked to stop; 11 of 50 reported soreness or tiredness; IPD inclusion 57.5-70 mm; Meta-sponsored | https://www.frontiersin.org/articles/10.3389/frvir.2025.1547198/full (2026-12-03) | Confirmed - full text read at the cited URL (2026-12-03): 50 children (mean 10.84 years), Quest 3, seated, 60 min a day on four days with a 10-minute break after 30 minutes, ten stationary games; no significant change in acuity, stereoacuity or SSQ; nobody wished to stop; 11 of 50 reported soreness or tiredness at least once; IPD inclusion 57.5-70 mm; authors at Exponent, sponsored by Meta. Added: total postural sway rose after VR in one test condition |
| CL-30 | Bexson, Oldham, Wray 2024 (systematic review, under 14): limited data suggest mild cybersickness, rarely enough to stop | https://link.springer.com/10.1007/s00431-024-05488-5 (2026-12-03, SS) | Confirmed - PubMed abstract (efetch, PMID 38466416, 2026-12-03): 26 studies of children under 14; limited data suggest mild cybersickness, not severe enough to stop; safety reporting poor (only two studies used a validated measure) |
| CL-31 | Wischmann et al. 2025: 538 pupils aged 10-16 used a VR game in class groups; some had cybersickness symptoms (percentage not extracted) | https://doi.org/10.1016/j.ijporl.2025.112660 (2026-12-03, SS) | Confirmed as far as the abstract goes - PubMed abstract (efetch, PMID 41319455, 2026-12-03): 538 pupils aged 10-16 (26 with hearing loss), a VR game in classroom groups; "some children experienced cybersickness symptoms that should not be ignored". The percentage is not in the abstract and the full text was not read: still open |
| CL-32 | After-effects mostly fade within 10-60 min; Stanney et al. 2003 (15-60 min with locomotion): over 80 % some symptom, 12.9 % ended early, 1.2 % vomited | https://stars.library.ucf.edu/facultybib2000/4042 and https://mdpi.com/1424-8220/21/20/6817 (2026-12-03, SS) | Confirmed for Stanney 2003; the after-effects sentence is imprecise and was corrected - Stanney 2003 PubMed abstract (efetch, PMID 14702999, 2026-12-03): more than 80 % with symptoms, 12.9 % ended early, 1.2 % vomited, disorientation could last over 24 h. The MDPI paper (Clark et al. 2021, read 2026-12-03; 25 adults, 50 min of an active game) measured at ONE later time only: SSQ was back to baseline 40 min after leaving VR; the change in postural sway was still present at 40 min in the condition WITH rest breaks. It does not support "10-60 min", and it gives no evidence that breaks reduce symptoms. Stanney 2020 (read): women whose IPD fitted recovered "within 1 hour" |
| CL-33 | Quest 3S lens positions 58, 63, 68 mm; position 1 for IPD of 61 mm or less; Quest headsets best accommodate 56-70 mm, about 95 % of adults | https://www.meta.com/help/quest/261777072346131/ (2026-12-03, SS) | Unverifiable at the source, partly corroborated - Meta's help page returns only its title (default and en-gb locales tried, 2026-12-03). Read elsewhere: Meta's device comparison lists "3x preset IPD settings" for the 3S; UploadVR (press, read) lists lens steps 58, 63, 68 mm and supported ranges 56-60, 61-65, 66-70 mm; Pochwatko 2026 (read) cites Meta for "best for 56-70 mm" on the Quest 3. "61 mm or smaller = position 1" and "95 % of adults" were seen only as a search summary |
| CL-34 | Mean IPD 58.3 mm at age 13 and 59.8 mm at age 14; 10th percentiles 53.5 and 55.0 mm (derived by Pochwatko 2026 from MacLachlan and Howland 2002, n = 1,311) | https://arxiv.org/html/2604.15328 (2026-12-03) | Confirmed, and the near-or-distance question is resolved - preprint Table 1 read 2026-12-03 (ages 6-14 only; 13: mean 58.3, 10th percentile 53.5; 14: 59.8 and 55.0). MacLachlan and Howland 2002 PubMed abstract (efetch, PMID 12090630): 1,311 subjects, measured at 0.66 m and "corrected ... to infinite viewing distance", so these ARE distance values (caveat (a) in Q5 item 7 removed). The abstract's regression gives, by this fact-check's arithmetic, boys 59.2 / 60.0 / 60.7 mm and girls 57.6 / 58.0 / 58.4 mm at 13 / 14 / 15 (both sexes averaged 58.4 / 59.0 / 59.5): the preprint's age-14 mean is 0.8 mm above the regression |
| CL-35 | Computed from CL-34 (normal distribution, SD about 3.75 mm): about 47 % of 13-year-olds and 32 % of 14-year-olds below 58 mm; 27 % and 16 % below 56 mm | this report | Confirmed as arithmetic (Appendix C): SD = (58.3 - 53.5) / 1.2816 = 3.75 mm; below 58 mm: 47 % at 13, 32 % at 14; below 56 mm: 27 % and 16 %. With the regression means of CL-34 instead: 46 / 39 / 34 % below 58 mm and 26 / 21 / 17 % below 56 mm at 13 / 14 / 15. A normal distribution with one SD for both sexes is an assumption; what a 2-5 mm mismatch does on this headset is not measured anywhere |
| CL-36 | Stanney, Fidopiastis, Foster 2020: IPD outside the headset range (HTC Vive, 60.5-74.4 mm) was the strongest predictor of sickness (beta = 47.45, p = 0.009, experiment 1); 20-min rollercoaster, adults 18-30 | https://www.frontiersin.org/journals/robotics-and-ai/articles/10.3389/frobt.2020.00004/full (2026-12-03) | Confirmed - full text read at the cited URL (first 100,000 characters, 2026-12-03): HTC Vive 60.5-74.4 mm, 20-minute rollercoaster, ages 18-30; experiment 1 (30 in VR, regression on 26 with complete data) IPD non-fit beta = 47.45, p = 0.009, ahead of sickness history (p = 0.103); combined data (n = 147) IPD non-fit beta = 8.22, p = 0.022; sex not significant once IPD fit is in the model. Adults, strongly provocative content |
| CL-37 | Golding, Rafiq, Keshavarz 2021: susceptibility starts at 6-7, peaks at 9-10, declines through the teens; in 30 adults sickness correlated with MSSQ (r = 0.46), migraine screen (r = 0.52), syncope (r = 0.62); early signs are stomach awareness, warmth, sweating, salivation | https://www.frontiersin.org/articles/10.3389/frvir.2021.576871/full (2026-12-03) | Confirmed - full text read at the cited URL (2026-12-03): onset about 6-7, peak about 9-10, decline through the teens towards about 20; 30 adults (mean 22.9); r = 0.46 (MSSQ), 0.52 (migraine), 0.62 (syncope); VIMSSQ alone R2 = 0.34; early signs as listed. The age curve is a review statement about motion sickness in general, not a VR measurement in 13-15-year-olds |
| CL-38 | Meta device comparison: Quest 3S 1832 x 1920 per eye, 20 pixels per degree, 96 x 90 degrees, LCD, 3 preset IPD settings | https://developers.meta.com/horizon/essentials/compare-devices (2026-12-03) | Confirmed - page read 2026-12-03: Quest 3S 1832x1920 per eye, 20 PPD, 96 degrees horizontal, 90 vertical, LCD, "3x preset IPD settings" (Quest 3: 2064x2208, 25 PPD, 110 x 96). Check: 1832 / 96 = 19.1 and 1920 / 90 = 21.3 pixels per degree on average, consistent with 20. This is the PANEL; the resolution the browser actually renders at is R3's question and can be lower |
| CL-39 | Quest 3S uses Fresnel lenses; battery about 2.5 h; 58 mm position serves IPD 56-60 mm (press) | https://www.uploadvr.com/quest-3s-specs/ (2026-12-03) | Confirmed, with a precision - article read 2026-12-03 (D. Heaney, 15 October 2024): Fresnel lenses, 2.5 h average battery, 514 g, lens steps 58 / 63 / 68 mm and supported IPD ranges 56-60, 61-65, 66-70 mm (the article does not pair them explicitly; the pairing is the obvious reading). Press, not Meta; its resolution and field-of-view figures are estimates that differ from Meta's (CL-38 prevails) |
| CL-40 | Google: 1.375 degrees (24 dmm) suggested for VR text (I/O 2017, second hand); Android XR: fonts 14 dp or larger at 0.868 dmm per dp, primary content within 41 degrees, panels at 1.75 m, limit line length | https://www.frontiersin.org/journals/virtual-reality/articles/10.3389/frvir.2023.1243387/full and https://developer.android.com/design/ui/xr/guides/visual-design (2026-12-03) | Confirmed - both pages read 2026-12-03. Android XR: "font size of 14dp or larger", "0.868 dp-to-dmm", primary content "in a 41 degree field of view", launch at 1.75 m (1024 dp = 1556.24 mm there, which checks: 0.868 mm per dp per metre), "Limit line length". These dp are FONT SIZE (em): 14 dp = 12.2 dmm = 0.70 degree em. Google 1.375 degrees is confirmed only as cited by Kilpelainen and Hakkinen (the talk itself not read; letter dimension not stated) |
| CL-41 | Meta typography: 14 px minimum, 18 px or larger comfortable (no distance stated); Strong weight for titles and labels; lighter weights need larger sizes | https://developers.meta.com/horizon/design/styles_typography/ (updated 2026-04-19; 2026-12-03) | Confirmed - page read 2026-12-03: "no smaller than 14px is required for minimal legibility", 18 px or larger for comfortable reading, Strong weight for titles and labels, high x-height, "test ... on actual Meta VR hardware". The px are font size (em) and the page defines no distance or angle, so the figures cannot be converted to degrees |
| CL-42 | Microsoft (HoloLens): at 2 m, 0.35-0.4 degree minimum legible, 0.6-0.75 degree comfortable; avoid light weights | https://learn.microsoft.com/en-us/windows/mixed-reality/text-in-unity (2026-12-03, SS) | Confirmed, URL corrected - the figures are on https://learn.microsoft.com/en-us/windows/mixed-reality/design/typography (read 2026-12-03): at 2 m minimum legible 0.35-0.4 degree = 12.21-13.97 mm = 34.63-39.58 pt; comfortably legible 0.6-0.75 degree = 20.9-26.2 mm; avoid light and semilight weights under 42 pt. The height equals the point size under Microsoft's scaling (34.63 pt x 0.3528 mm = 12.2 mm), so these degrees are FONT SIZE (em), not x-height. HoloLens, not transferable to 20 pixels per degree |
| CL-43 | Reading-size studies as cited by Kilpelainen and Hakkinen 2023: Dingler 2018 1.8 degrees; Solum 2019 21-23 dmm comfortable, 14-16 dmm minimum; Hoffmann 2019 threshold 45 and comfort 70.2 arc minutes at 13.8 pixels per degree; Kochurova 2015 comfortable = 2 x threshold | https://www.frontiersin.org/journals/virtual-reality/articles/10.3389/frvir.2023.1243387/full (2026-12-03) | Confirmed as second-hand citations - paper read at the cited URL (first 100,000 characters, 2026-12-03): all five figures are quoted as stated (Kochurova: twice the threshold for young people with normal vision, three times for older people). None of the originals was read; the citing paper does not say which letter dimension any of them means, and its own thresholds are in a figure. Dingler 2018's abstract (OpenAlex, read) has 18 participants and no size value |
| CL-44 | Users setting their own VR text chose contrast of at least 7:1 (Kojic et al. 2020); WCAG 2.2 requires 4.5:1 (AA) and 7:1 (AAA) | https://arxiv.org/abs/2004.01545 (SS) and https://www.w3.org/TR/WCAG22/ (2026-12-03) | Confirmed for WCAG, Unverifiable for Kojic - WCAG 2.2 read 2026-12-03 (Recommendation of 12 December 2024): 1.4.3 (AA) 4.5:1, 3:1 for large text; 1.4.6 (AAA) 7:1, 4.5:1 for large text. Kojic et al. 2020: the arXiv abstract (read) reports only that angular size differed with text length (2, 21, 51 words; Oculus Go and Quest) and gives NO contrast ratio; the PDF came through as binary. "At least 7:1 in all conditions" was not read. RU-05's 7:1 therefore rests on WCAG AAA, a flat-screen standard |
| CL-45 | Erickson et al. 2020: light-on-dark gave less visual fatigue and better acuity in dim virtual environments | https://sreal.ucf.edu/wp-content/uploads/2020/02/VR2020_DarkMode2_0.pdf (2026-12-03, SS) | Confirmed - abstract read through OpenAlex (title search, 2026-12-03; the UCF server did not answer): light letters on a dark background gave a significant advantage in visual fatigue and visual acuity in DIM virtual environments; sample size and bright-environment result not in the abstract. ADULTS |
| CL-46 | Meta display guidance: fixated objects at least 0.5 m away; 1 m comfortable for menus; LCD headsets cannot separate dark levels below 13/255; discourages traditional HUDs | https://developers.meta.com/horizon/design/display/ (updated 2026-11-03; 2026-12-03) | Confirmed, wording softened - page read 2026-12-03: objects looked at for long "at least 0.5 meters away"; many developers find about 1 m comfortable for menus (a practice statement, not a measurement); LCD cannot differentiate "below 13 out of 255"; traditional HUDs discouraged. The page gives NO focal distance for the optics |
| CL-47 | Focal plane of Quest and Quest 2 reported as 1.3 m; headsets typically 1-2 m (second hand; nothing for the 3S) | https://stacks.cdc.gov/view/cdc/259413/cdc_259413_DS1.pdf (2026-12-03, SS) | Unverifiable - the PDF came through as unreadable binary (2026-12-03; metadata only: DOI 10.1177/10711813251369860, SAGE, 2025). The 1.3 m figure was not read anywhere; the focal distance of the Quest 3S is still not found. RU-07's "preferred 1.25-1.75 m" therefore rests on Meta's "about 1 m" practice statement and Android XR's 1.75 m, not on a known focal plane |
| CL-48 | Computed conversion table (Q7): e.g. 1.6 degrees = 34.9 mm = 72 canvas px at 1.25 m and 55.9 mm = 114 px at 2 m (1 m panel, 2048 px); a 1 m panel at 1.25 m spans 43.6 degrees = about 870 display px; about 44 characters per line at 1.6 degrees | this report | Confirmed as arithmetic, two rounding slips corrected (Appendix C): 1.6 degrees = 34.91 mm = 71.5 canvas px at 1.25 m (was "72") and 55.86 mm = 114.4 px at 2 m; 1.0 degree at 2 m = 34.91 mm = 71.5 px (was "72"); panel 43.60 degrees = 872 display px at 1.25 m, 28.07 degrees = 561 px at 2 m. Characters per line on a 1 m panel at 1.25 m: 45 by angle, 46.9 by length on the flat panel, so "about 45" stands; at 2 m the same panel holds only 29 characters. The 0.55 em advance and 0.53 em lowercase height are unsourced assumptions |
| CL-49 | Meta hands UI: touch at 42-46 cm; ray comfortable at about 0.8-3 m; avoid panels at 0.5-0.8 m; minimum collider about 2.5-3 degrees; 48 dp minimum, 60 dp primary; 12 mm between targets | https://developers.meta.com/horizon/design/hands-ui-best-practices/ (updated 2026-09-24) and https://developers.meta.com/horizon/design/styles_inputs_hit_targets/ (2026-12-03) | Confirmed - both pages read 2026-12-03: touch UI "between 42cm and 46cm"; indirect interaction "roughly 0.8m to 3m"; avoid "roughly 0.5m to 0.8m"; minimum angular collider "roughly 2.5 to 3 degrees"; 48 dp minimum (hands UI page), 60 dp for primary controls (hit-targets page); 12 mm between interactables; frequently used elements in the bottom half. Added: Meta's eye-tracking page (read) gives 3.0 degrees (5.2 cm at 1 m) and at least 1 degree between targets (1.7 cm at 1 m). ADULT arm lengths |
| CL-50 | Android XR: target 56 dp recommended, 8 dp between targets (computed 2.8 and 0.4 degrees) | https://developer.android.com/design/ui/xr/guides/visual-design (2026-12-03) | Confirmed - page read 2026-12-03: "Recommended target: 56dp x 56dp or larger", "minimum 8dp of space between targets". Arithmetic checked: 56 x 0.868 = 48.6 dmm = 2.78 degrees; 8 x 0.868 = 6.9 dmm = 0.40 degree |
| CL-51 | Burgess-Limerick et al. 2000: visual targets are best placed at least 15 degrees below horizontal eye level (desk monitors, adults) | https://eprints.whiterose.ac.uk/8687/ (2026-12-03, SS) | Confirmed - PubMed abstract (efetch, PMID 10917150, 2026-12-03): 12 participants, a small monitor at 0.65 m placed from 65 degrees below to 30 degrees above eye height; "optimal target location is at least 15 degrees below horizontal eye level". Desk monitor, adults, no headset on the head |
| CL-52 | Folklore: 30 degrees of head turn to each side comfortable, 55 degrees maximum (Samsung talk, Alger 2015), found second hand only | https://arxiv.org/pdf/2405.07335 (2026-12-03, SS) | Unverifiable - the arXiv abstract page of 2405.07335 (a paper on tremor reduction for ray pointing, read 2026-12-03) does not mention 30 or 55 degrees, Alger or Samsung; no primary measurement was found. It stays folklore, as the author labelled it |
| CL-53 | Meta: trigger for controllers, pinch for hands, no head ray as primary pointer; dwell (400 ms) less efficient than click in an HMD Fitts' law study | https://developers.meta.com/horizon/design/raycasting_bp/ (updated 2026-09-14) and https://www.yorku.ca/mack/etra2018.html (SS) (2026-12-03) | Meta part Confirmed; dwell part REFUTED - Meta ray-casting page read 2026-12-03: trigger for controllers, standard pinch for hands, head ray not as the primary pointer, visual, audio and haptic confirmation; the page does not mention dwell. The cited study is Hansen, Rajanna, MacKenzie and Baekgaard 2018 (abstract read through OpenAlex, DOI 10.1145/3206343.3206344; yorku.ca did not answer): 41 subjects, dwell time 300 ms (not 400), and "dwell activation was faster than click activation"; effective target width about 2 degrees. Corrected by fact-check 2026-12-03: was "dwell (400 ms) less efficient than click". RU-12's "no dwell" now rests on the project rule (deliberate action) and Meta's trigger convention, not on efficiency |
| CL-54 | Meta: the Stationary boundary is a default 1 m by 1 m area for sitting or standing in place | https://www.meta.com/help/quest/463504908043519/ (2026-12-03, SS) | Unverifiable - the help page returns only its title through the fetch tool (2026-12-03). Settle it on the headset (the boundary set-up screen shows the size) |
| CL-55 | Meta: clean before sharing; silicone interfaces are recommended for shared headsets and take antibacterial wipes; the 3S breathable interface must not be cleaned with alcohol or chemical cleaners | https://www.meta.com/help/quest/835935301599524/ , https://www.meta.com/help/quest/1004307420817740/ , https://www.meta.com/help/quest/501661819146968/ (2026-12-03, SS) | Unverifiable - the help page returns only its title (2026-12-03; 835935301599524 tried); the safety-centre page that did load says only to clean the lenses and front window with a dry microfibre cloth. The alcohol restriction on the fabric interface was not read; check the leaflet in the box before buying wipes |
| CL-56 | Meta: casting to a browser at oculus.com/casting needs the same Wi-Fi network and the same account | https://www.meta.com/help/214966974548157/ (2026-12-03, SS) | Unverifiable - the casting help page returns only its title (2026-12-03; 192719842695017 tried). Track R7 and DC-R4-10 own this |
| CL-57 | WHO-ITU safe listening standard: 80 dB for 40 h a week (adults), 75 dB for 40 h a week (children) | https://www.who.int/publications-detail/safe-listening-devices-and-systems-a-who-itu-standard (2026-12-03) | Confirmed - WHO page read 2026-12-03 (published 18 September 2019): mode 1, adults, 80 dB for 40 hours a week; mode 2, children, 75 dB for 40 hours a week; volume limiting and password-protected parental volume control. The page names neither "H.870" nor the equal-energy rule: the 3 dB halving arithmetic in Q10 is the author's and was not checked against the standard |
| CL-58 | Baceviciute et al. 2020: 78 participants; in VR, reading was superior to listening for retention, self-efficacy and extraneous attention | https://pure.itu.dk/en/publications/investigating-representation-of-text-and-audio-in-educational-vr-/ (2026-12-03, SS) | Confirmed - abstract read through OpenAlex (DOI 10.1145/3313831.3376872, 2026-12-03): 78 participants, overlay text against text in a virtual book against audio; reading better than listening for retention, self-efficacy and extraneous attention; the book less demanding than the overlay. ADULTS, one study, English |
| CL-59 | Makransky, Terkildsen, Mayer 2019: 52 students; VR gave more presence (d = 1.30), less learning (d = 0.80), higher EEG load (d = 0.59) than desktop, with text or text plus narration | https://eld.bl.uk/catalog/100101423648_0x000001 (2026-12-03, SS) | Confirmed - abstract read through Semantic Scholar (DOI 10.1016/j.learninstruc.2017.12.007, 2026-12-03): 52 university students, 2 x 2 (desktop or VR; text or text plus narration); more presence in VR (d = 1.30), less learning (d = 0.80), higher EEG load (d = 0.59). The abstract does not report whether narration plus text differed from text alone |
| CL-60 | Klingenberg et al. 2023: 190 pupils of grade 6-7; segmenting a VR lesson or summarising after it improved transfer, not factual knowledge; both together added nothing | https://researchprofiles.ku.dk/da/publications/facilitating-learning-in-immersive-virtual-reality-segmentation-s/ (2026-12-03, SS) | Confirmed - abstract read through OpenAlex (DOI 10.1111/jcal.12741, 2026-12-03): 190 sixth and seventh graders, four conditions; segmentation or summarising improved transfer, not factual knowledge; both together added nothing. The only source in this report MEASURED IN ADOLESCENTS of about the target age (a learning outcome, not comfort) |
| CL-61 | Guidance for young users: "Everything in VR is more intense" (Common Sense Media); frightening scenes are more impactful in a headset (EU Better Internet for Kids); talk afterwards about feelings (AAP, Meta) | https://www.commonsensemedia.org/blog/what-parents-need-to-know-about-virtual-reality and https://better-internet-for-kids.europa.eu/en/learning-corner/teachers-and-educators/virtual-worlds-and-immersive-realities (2026-12-03) | Confirmed - all four pages read 2026-12-03: Common Sense Media (last reviewed 17 July 2025) "Everything in VR is more intense", short sessions at first, stay seated "if possible", a spotter; the EU page says jump scares and frightening scenes "can be more impactful when experienced through a VR headset" (said of horror games; no date); AAP and Meta advise talking about feelings. Guidance, no measurement; none is specific to medical content |
| CL-62 | Blood-injection-injury phobia: point prevalence about 8 % near age 10, just under 20 % at least once between 4 and 14 (Norwegian cohort, n = 1,042); can end in a vasovagal faint | https://pubmed.ncbi.nlm.nih.gov/37850719/ and https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4094700/ (2026-12-03, SS) | Confirmed for prevalence; the fainting mechanism only partly - PubMed abstract (efetch, PMID 37850719, 2026-12-03): 1,042 children interviewed every two years from 4 to 14; just under 20 % had the phobia at least once; 3 % at age 4, peak about 8 % at age 10, then level; no sex difference. Wani et al. 2014 (PMID 25049451 = PMC4094700, abstract read): fainting is associated with this phobia (survey of 3,261 people); the word "vasovagal" and the physiology are not in that abstract. "About two students in 30" is 8 % x 30 = 2.4, a phobia rate, not a measured reaction rate to stylised cells |
| CL-63 | Session rules of thumb: a "30-minute rule" in Stanford's VR lab (2023 article); Meta calls 20-40 minutes the preferred game session length | https://www.weforum.org/stories/2023/03/metaverse-virtual-reality-ignore-the-hype/ and https://developers.meta.com/horizon/blog/optimize-user-time-goldilocks-session-length-meta-quest/ (2026-12-03, SS) | Meta part Confirmed, Stanford part Unverifiable - Meta blog read 2026-12-03 (24 July 2025): a 20-40 minute "Goldilocks" zone from internal satisfaction research, no sample or method; enjoyment does not grow after about 40 minutes. The World Economic Forum page returned HTTP 403, so the "30-minute rule" was not read. Neither is a health limit and neither concerns adolescents |
| CL-64 | Android XR: limit text attached to moving objects, "This can cause motion sickness" | https://developer.android.com/design/ui/xr/guides/visual-design (2026-12-03) | Confirmed - page read 2026-12-03: "Limit text attached to moving objects: This can cause motion sickness." Manufacturer guidance, no data |
| CL-65 | Sibling report: Quest 3 hand tracking about 1.7 cm error, about 30 Hz, no haptics, palm pinch reserved for the system | `../VRbioMicroscopeDev/docs/research/R5-vr-interaction-comfort.md` Q1 (read 2026-12-03; that report is itself a draft) | Confirmed as a quotation only - the sibling file was read 2026-12-03 (its Q1 items 6 and the verdict paragraph give 30 Hz default, 1-2 cm error, no haptics). That report is a draft resting on search results; the underlying Meta figures were not re-checked here |

Claims added by the fact-check (2026-12-03); all read as abstracts through NCBI E-utilities (efetch) or OpenAlex:

| id | claim | source | fact-check verdict |
|---|---|---|---|
| CL-66 | Ji, So, Cheung 2009: with nystagmus suppressed by fixation, sickness severity rose as the pattern speed rose over 0, 2, 14, 34 deg/s; with vection suppressed, sickness rose over 0, 30, 60, 90 deg/s and peaked at 60 deg/s; sickness can occur without vection or nystagmus | PMID 20196298 (2026-12-03) | Confirmed - abstract. ADULTS, whole-surround rotating pattern. The only read source with sickness data BELOW 15 deg/s; values per speed are not in the abstract |
| CL-67 | Webb and Griffin 2003: 16 adults in an HMD tracked either one dot or the middle of five rows of dots, all moving at 27 deg/s; both gave motion-sickness symptoms, with no difference between them, although vection was greater with five rows | PMID 12793532 (2026-12-03) | Confirmed - abstract. Following ONE object at 27 deg/s with the eyes is enough to produce symptoms in adults; exposure time not in the abstract |
| CL-68 | Bubka et al. 2006: 12 adults, drum at a steady 30 deg/s, a steady 60 deg/s, or alternating between them every 30 s; total SSQ 24, 36 and 41 | PMID 16909874 (2026-12-03) | Confirmed - abstract. Whole-surround rotation; a steady 30 deg/s is not symptom-free |
| CL-69 | Howard and Heckmann 1989: a central moving display still induced vection when seen through a "window" in a stationary surround; a moving central display NEARER than a textured stationary surround produced vection in the direction of the moving display ("contrast-motion vection") | PMID 2602091 (2026-12-03) | Confirmed - abstract. ADULTS, circular vection. A stationary frame round a window does not stop vection, and a stationary background behind moving objects does not guarantee zero vection |
| CL-70 | Stern et al. 1990: 45 adults, rotating drum; fixating a central target, or restricting the view to 15 degrees, each significantly reduced symptoms; fixation greatly reduced nystagmus, the restricted field greatly reduced vection | PMID 2400374 (2026-12-03) | Confirmed - abstract. Supports the cockpit as occluder and as a place to fixate |
| CL-71 | "Investigating the effects of density and opacity of rest frames for VR sickness reduction" (Virtual Reality 2025, DOI 10.1007/s10055-025-01116-1): density and opacity of the rest frame did not change sickness (n = 18); the chosen frame (opacity 0.4, density 0.4) reduced sickness against no frame (n = 12) | OpenAlex abstract (2026-12-03) | Confirmed - abstract. Corrects Q2 item 5, which had reported this paper as a null result for cockpit-style frames |
| CL-72 | Golding et al. 2001: with real horizontal oscillation at 0.1, 0.2 and 0.4 Hz (12 susceptible adults) nausea was fastest at 0.2 Hz (12 of 12 reached moderate nausea in a mean of 11.2 min) | PMID 11277284 (2026-12-03) | Confirmed - abstract. PHYSICAL motion; the visual band of CL-04 (0.2-0.4 Hz) overlaps it, CL-05 (unread) and Duh 2004 (worst near 0.06 Hz) do not agree with it |

## Proposed device checks

For the main session to number and queue in `docs/agent/DEVICE_CHECKS.md`. All need the headset; those marked "students" need
the pilot group. Rating scale: Fast Motion Sickness scale, one number from 0 (fine) to 20 (about to be sick), asked aloud
once a minute (Keshavarz and Hecht; used in CL-14 and CL-16).

| Id | Question | Method | Pass |
|---|---|---|---|
| DC-R4-01 | Is the planned flow comfortable for 5 minutes? | Seated in the cockpit; sparse / planned / dense cell field, 5 min each, rating every minute; owner first, then students. Added by fact-check 2026-12-03: repeat the planned density at slow-motion factors 10,000x, 3,000x and 1,000x (decision 9), steady flow, and note whether cells can still be followed and scanned | No rating above 5; no report of "I am moving" |
| DC-R4-02 | Does the stationary wall matter? | Same view with the wall and static haze visible, then with the wall hidden behind dense cells | Wall-visible version rated no worse; note any drifting sensation |
| DC-R4-03 | Is the 60-second plaque time-lapse comfortable? | Run the age clock at the planned rate; plaque across the lumen and to the side | No rating above 5; no flinch or lean-back |
| DC-R4-04 | Is the heartbeat surge comfortable? | Steady flow; 1 Hz surge at 20 % depth; 1 Hz at 50 % depth; 3 minutes each | Chosen variant rated no worse than steady |
| DC-005 (existing) | Smallest comfortable Mongolian text | A ladder of the same sentence containing ө and ү at 1.0, 1.2, 1.4, 1.6, 1.8 degrees, at 1.25 m and 2 m, light on dark and dark on light; students read aloud | Smallest size read without error and without leaning forward; adopt one step above it |
| DC-R4-06 | Does the 58 mm lens position fit the class? | Measure each pilot student's IPD with a ruler; lens position 1; ask whether the 1.0 degree line is sharp with both eyes; note eye strain after the session | Sharp for all; otherwise record at which IPD it fails |
| DC-R4-07 | Ray target size for novices | Buttons of 2, 3 and 4 degrees at 1.25 m and 2 m; 10 clicks each; count misses | Smallest size with no more than 1 miss in 10 for every student |
| DC-R4-08 | Calm view | Trigger it from each scene; time to stillness; ask whether it helps | <= 1 s; found without help by every student |
| DC-R4-09 | Whole lesson, students | The planned pilot (2-3 students): rating at the end of each scene; note stops, complaints, lens position, glasses | No student above 10; reasons for any stop recorded |
| DC-R4-10 | Casting during the WebXR session (with R7) | Cast one headset to the teacher's browser while the lesson runs; watch the frame-rate read-out | Stays at or above 72 fps |
| DC-R4-11 | Sound level in a classroom | Lesson volume set so that a teacher speaking normally 2 m away is understood | Understood by all pilot students |

## Proposed experiments

| E-id | Hypothesis in one line | Budget | URL flag |
|---|---|---|---|
| E-R4-01 | A dev scene with sliders for cell density, speed, pulse depth and wall visibility lets DC-R4-01, -02 and -04 be run in one sitting | 1 session (src/dev only) | `?dev=flowcomfort` |
| E-R4-02 | A text-ladder panel generated from the size table makes DC-005 a five-minute check | under 1 session | `?dev=textladder` |
| E-R4-03 | A target-size panel (2, 3, 4 degrees) with a miss counter settles RU-11 for novices | under 1 session | `?dev=targets` |

(Experiments are proposed only; they run after the owner chooses - D-004. Template: `experiments/_TEMPLATE.md`.)

## Proposed backlog items

| Title | Owner | P | Gate |
|---|---|---|---|
| Replace the TBD numbers in `UI_RULES.md` with RU-01..RU-14 (after fact-check) and resolve the three conflicts listed above | lesson-designer + xr-interaction-engineer | P0 | research:R4 |
| Audit assertions: seat frame never moves (RC-01); stationary wall and haze (RC-02); angular-speed limits sampled over 10 s (RC-05, RC-06); head keep-out sphere (RC-09); text size, contrast, target size and panel placement (RU-01..RU-11) | qa-verifier | P0 | research:R4 |
| Flow field parameters: recompute apparent near-wall speeds from the final model and expose density, speed and pulse depth as tunables | hemodynamics-sim-engineer | P0 | research:R2, R4 |
| Calm view with state keep and one fixed control (RC-12); mid-lesson pauses (RC-13); launch fit check (RC-14) | xr-interaction-engineer | P0 | device |
| Script budget: at most 3 lines of 45 characters per panel; one idea per panel; recap per scene (RU-06, RU-15) | lesson-designer | P0 | research:R4 |
| Teacher guide page: pre-lesson questions (travel sickness, migraine, fainting at blood), lens position, warning signs, what to do, content notice and opt-out, cleaning between groups | lesson-designer, reviewed by biomedical-content-expert | P1 | user |
| On-screen honesty label for the heartbeat time base (a 1 Hz surge is not the 10,000x slowed pulse) | biomedical-content-expert | P1 | research:R2 |
| Sound levels: ramps, no startle, teacher audible (RU-16) | sound-designer | P1 | device |
| Dev scenes for E-R4-01..03 | qa-verifier | P1 | user |

## Open questions / not found

Status after the fact-check of 2026-12-03: the list below is the author's. Of it, these were READ since (abstract or
page): So 2001, Diels and Howarth 2013, Hu 1989, Ohmi 1987, Howard and Howard 1994, Cao 2018 (abstract, no numbers), the
2025 rest-frame paper, the managed-solutions policy, MacLachlan and Howland 2002 (abstract: distance IPD), Wischmann
2025 (abstract: no percentage), Dingler 2018 (abstract: no size), Southgate 2017 (abstract: a conceptual ethics paper,
no distress protocol), Makransky 2019 (abstract: narration-versus-text contrast not reported). Still unread: see the
end of the fact-check in "Review notes". New open items from the fact-check: the slow-motion factor near the student
(decision 9); the resolution at which the browser renders the eye buffer (R3), which sets the true pixels per degree;
a smooth-pursuit or dynamic-acuity limit for the scan task (still not searched).

Sources that could not be opened (the fact-checker should open them in a browser and replace the "SS" entries):

- So, Lo and Ho 2001 full text (scene scale, so that m/s can become deg/s); Diels and Howarth 2013 full text (amplitudes);
  Chen et al. 2012 (CL-05) and how it reconciles with CL-04; Hu et al. 1989 data at 90 deg/s.
- Howard and Howard 1994, Ohmi et al. 1987, Brandt et al. 1975 full texts (CL-07 rests on abstracts of rotating-display
  studies; nothing equivalent was found for linear flow in an HMD).
- Cao, Jerald and Kopper 2018 numbers; the 2025 Virtual Reality paper reported to find no benefit of cockpit-style rest
  frames (DOI 10.1007/s10055-025-01116-1): which study, what result.
- Meta's Quest 3S health and safety text: the wording on session length and breaks (the older "10 to 15 minute break every 30
  minutes" could not be confirmed for the 3S), on "Contagious Conditions", on charging while worn, on volume; whether
  parent-managed accounts work on the Quest 3S; the lens-spacing help page; the managed-solutions policy (under 16).
- MacLachlan and Howland 2002 tables (IPD by year of age and sex, and whether near or distance IPD); any IPD data for
  Mongolian or East Asian adolescents.
- Wischmann et al. 2025: the percentage of the 538 pupils with cybersickness symptoms.
- Dingler et al. 2018 (1.8 degrees or 41 dmm?), Solum 2019, Hoffmann 2019, Kojic 2020 full texts: which letter height each
  size refers to; the Google I/O 2017 talk itself.
- Southgate et al. 2017 and the 2018 "VR School" protocols; the University of Iowa "preliminary guidelines" on XR for youth;
  the Common Sense "Virtual Reality 101" report's age section; Yamada-Rice et al. 2017 "Children and Virtual Reality".
- Makransky et al. 2019: whether narration plus text differed from text alone; Liu et al. 2021 details.

Not found at all (searched 2026-12-03):

- A measured comfort threshold (speed, density or coverage) for objects streaming past a stationary viewer in an HMD.
- A dose-response for how much of the view a cockpit must cover, or for its opacity.
- Any study of time-lapse or fast-forward surroundings and sickness; any study of shrinking the viewer by a large factor.
- Cybersickness incidence for ages 13-15 in a seated, camera-still experience; a minute-by-minute onset curve for such content.
- A numeric session limit for ages 13-15 from Meta, a paediatric body or a school authority; any Mongolian guidance on VR in
  schools.
- The focal distance of the Quest 3S; the sound level of its speakers at a given volume step.
- Cyrillic (or Mongolian) legibility in VR or at about 20 pixels per degree; average Mongolian word length (the "6 to 7
  words per line" figure assumes 6-7 letters per word); x-height and cap-height ratios of the font the project will bundle.
- Anthropometric reach and seated eye height for Mongolian 13-15-year-olds (the 1.10-1.35 m range is the project's own).
- A smooth-pursuit or dynamic-acuity limit to bound the speed of cells the student must scan (not searched in this pass).
- Guidance specific to showing disease, blood or death to adolescents in educational VR; evidence on rhythmic heartbeat sound
  and comfort.
- Whether casting works during a WebXR session and what it costs (track R7).

Contradictions between sources, left visible:

- Frequency peak at 0.2-0.4 Hz (CL-04) against "frequency does not matter, velocity does" (CL-05).
- Rest frames help (CL-13, CL-14, CL-15, CL-71) against null results (CL-16; the fixation cross and camera-fixed line in
  CL-14). Corrected by fact-check 2026-12-03: the 2025 paper is NOT a null result (CL-71).
- Dingler 2018 quoted as 1.8 degrees and as 41 dmm (2.3 degrees).
- Meta education age 13 (press) against managed accounts 16 (policy summary). Resolved by fact-check 2026-12-03: the
  policy sets 16 for personal managed accounts and 13 for shared mode (CL-24).
- Added by fact-check: R2's assumption A1 (cells are followable at about 1 m/s at 2-3 m, 20-30 deg/s, hence 1,000x near
  the wall) against RC-05 (median 10, maximum 20 deg/s). Neither is measured; decision 9 and DC-R4-01 settle it.
- Added by fact-check: where slow visual oscillation is worst - 0.2-0.4 Hz (CL-04), near 0.06 Hz (Duh 2004), or
  frequency irrelevant (CL-05, unread).
- Sex effect present (Golding 2021 introduction; Hemmerich 2020 r = 0.506) against absent (CL-12) against "it is IPD fit" (CL-36).

## Assets and licences

None. This report recommends no asset.

## Review notes (domain agent)

### Fact-check (realism-researcher, independent, REFUTE mode), 2026-12-03

Counts for CL-01..CL-65: **49 Confirmed** (8 of them with a corrected wording or number: CL-02, CL-18, CL-20, CL-28,
CL-32, CL-42, CL-46, CL-48); **8 mixed** (one part confirmed, one part not read: CL-07, CL-19, CL-21, CL-22, CL-24,
CL-44, CL-63; one part confirmed, one part REFUTED: CL-53); **8 Unverifiable** (CL-05, CL-26, CL-33, CL-47, CL-52,
CL-54, CL-55, CL-56). Seven claims were added (CL-66..CL-72), all confirmed from abstracts. "Confirmed" means the
statement was read in an abstract, a full text or the cited page through the fetch tool, which returns a model's
reading of the page, not the raw text; a human spot-check of the ten claims behind RC-02, RC-05 and RU-02 is still
worth an hour. Most confirmations are of abstracts, which confirm only what an abstract states.

Refuted or corrected statements:

1. CL-53, second half: "dwell (400 ms) was less efficient than click" - the study's abstract says 300 ms and that dwell
   was FASTER than click. RU-12 keeps "no dwell" on other grounds.
2. Q2 item 5 (not a numbered claim): the 2025 rest-frame paper was reported as a null result for cockpit-style frames;
   its abstract says the frame REDUCED sickness against no frame and that density and opacity made no difference (CL-71).
3. Summary and Q3: "computed near-wall speeds (a few deg/s) are far below the adult anchors". True only at 10,000x; at
   R2's 1,000x the speeds are 24-129 deg/s. And the anchors were misread: 60 deg/s is the worst drum speed (CL-02), not
   a limit; 1.4 m/s is a walking-speed reference for self-motion (CL-18); adults show symptoms at 14-34 deg/s (CL-66..68).
4. Q5 item 6: "postural sway returning to baseline within 10-40 minutes" - the study read shows sway still changed at 40
   minutes, in the condition with rest breaks (CL-32).
5. Q5 item 7 caveat (a): removed; the IPD data are distance values (CL-34).
6. Recommendation 1 and Q2: "the cockpit is not the protection" softened to "one of two protections" (balance in Q2).
7. Two cells of the text table (72 -> 71) and the scope of the 45-character line (RU-06).

Rule changes made by the fact-check: RC-08 ("never 0.1-0.6 Hz" -> "no periodic speed change slower than 0.8 Hz");
RU-06 (panel width added to the 45-character line); RC-05 and RC-06 (values unchanged, basis corrected, dependency on the
slow-motion factor written into the rule); RU-12 (basis). Every extrapolated number now says EXTRAPOLATION in the rules
tables, and an evidence-grade table follows them. Owner decisions: decision 9 (slow-motion factor near the student) is
NEW; decision 1 gains a fact (shared mode allows 13+ on managed devices); decision 2 loses its "near IPD" caveat;
decision 3 loses part of its basis (no evidence that short pauses reduce symptoms). Decisions 4-8 are unchanged.

Rules by strength of support (details in the evidence-grade table):

- Well supported: RC-01 (seat frame never moves), RC-02 (stationary background, as a direction), RC-07 (one direction,
  no reversal), RU-04 (weight), RU-08 (no ray UI at 0.5-0.8 m), RU-11 (3 degree targets), RU-12 (ray and trigger),
  RU-15 (one idea per panel, recap - the only rule with data from the target age group).
- Moderately supported: RU-01..RU-03 (text sizes: adult and platform figures, erring large), RU-05, RU-07, RU-09,
  RC-12 (calm view), RC-14 (fit check), and the 30-minute total in RC-13.
- Weakly supported (direction measured in adults, number invented): RC-03, RC-04, RC-05, RC-06, RC-08, RC-09, RU-06, RU-10.
- Unsupported by any measurement (practice or pure starting values): RC-10, RC-11, the pause pattern in RC-13, the
  distances in RC-15, RU-14's ratio, RU-16.

How risky is the flowing-blood view after the check? At 10,000x slow motion, with steady flow and a visible stationary
wall, it remains the mildest configuration the literature describes, and the estimate "low to moderate" stands; nothing
read contradicts it, but nothing read tests it either (no study has a resting camera with objects streaming past, and
none is in 13-15-year-olds, who are more susceptible than the adult samples). At the 1,000x that R2 proposes for the
near-wall view the picture changes: cells within 1-2 m cross at 32-45 deg/s on average, which is the range in which
adults developed symptoms within minutes when they tracked moving patterns (CL-66, CL-67), and a stationary background
does not protect against that eye-movement route. The three design choices that matter most are therefore: (1) the
slow-motion factor near the seat, together with steady rather than pulsing flow (decision 9; RC-05, RC-06, RC-08);
(2) a stationary wall and static haze that stay visible behind sparse near-seat flow in every view, with the cockpit
kept as the second protection (RC-02, RC-03, RC-04); (3) what the eyes are asked to do and for how long - a scanned
cell is held still while it is read, there is always a still panel to look at, the calm view is one press away, and
the headset time stays at 30 minutes (RC-12, RC-13, RU-13). The largest risk that is not about flow is optical: about
a third to a half of 13-15-year-olds, mostly girls, are below the narrowest lens position (CL-34, CL-35).

Sources that stayed unread (verdict Unverifiable, or the unread half of a mixed verdict): Chen et al. 2012 (server
down); Brandt, Wist and Dichgans 1975 and Brandt, Dichgans and Koenig 1973 (no abstract anywhere, Springer login);
Teixeira and Palmisano 2021; Men et al. 2017; the 0.5 s GulliVR transition; Meta's Quest 3S health and safety text,
lens-spacing, boundary, cleaning and casting help pages (title only); the TechCrunch report; Kojic 2020 full text
(7:1); the CDC-hosted paper on focal distance; the head-turn folklore; the Stanford "30-minute rule" (HTTP 403); the
Wischmann 2025 percentage. Access routes that worked: NCBI E-utilities (esearch, efetch) for PubMed abstracts; the
OpenAlex API for abstracts of IEEE, ACM, MIT Press and Wiley papers; Semantic Scholar for one Elsevier abstract;
Frontiers, MDPI, arXiv, W3C, WHO, AAP, Android, Microsoft and developers.meta.com pages directly. Routes that failed:
Europe PMC (no answer), the Wayback Machine (blocked for the tool), Springer (login redirect), meta.com help and legal
pages (title only), ieda.ust.hk, sreal.ucf.edu, yorku.ca (no answer), weforum.org and aao.org (HTTP 403).

### Domain review

Pending. Reviewers: xr-interaction-engineer (RC rules, RU-07..RU-12), lesson-designer (RU-01..RU-06, RU-15, the text budget),
quest-render-engineer (RU-14), biomedical-content-expert (Q11 consequences, the heartbeat label, the teacher guide page).

## Appendix

### A. What the author's REFUTE pass changed

| Claim attacked | Attack | Outcome | Change made |
|---|---|---|---|
| "The static cockpit is the main protection against sickness" (project wording) | Vection studies: stationary FOREGROUND does not suppress vection; rest-frame trials are mixed; the virtual nose failed replication | Weakened | Q2 rewritten around the stationary background; recommendation 1 asks to correct the concept wording |
| "No self-motion sensation means no sickness" | Fixation and eye-movement studies; the 2015 review's case of sickness without vection | Refuted as stated | Q1 item 13 added; calm view and fixation targets justified by it |
| "A 1 Hz pulse is safely outside the bad frequency band" | A second group found no frequency effect, velocity dominating | Weakened | Q1 item 14 and Q3 item 2: limit depth as well as frequency; RC-08 confidence L |
| "About half of 13-year-olds are below the 3S's 58 mm" | Derived by a preprint from a 2002 study measured at near fixation; lens tolerance unknown | Uncertain in size, direction stands | Q5 item 7 caveats; DC-R4-06 added; decision 2 made conditional on the pilot |
| "27 minutes is within all limits" | Looked for a stricter rule (20 minutes); found a 30-minute lab rule and "about 15-minute breaks" from the AAP; the concept's single rest leaves a 19-minute stretch | Stands, with a change | Q5 item 3; RC-13 and decision 3 (two pauses) |
| "Expect 0-2 students to stop and 3-6 with mild symptoms" | Teens more susceptible than the adult samples; 22 % soreness or tiredness in the only seated child study | Widened | Q6 answer: 3-8 with mild symptoms |

### B. Formulas used

- Height for a visual angle: h = 2 x d x tan(angle / 2). At 1.25 m, 1 degree = 21.8 mm; at 2 m, 34.9 mm.
- dmm = millimetres of height per metre of distance: dmm = 2000 x tan(angle / 2).
- Canvas pixels = h in mm x (canvas width in px / panel width in mm); for 2048 px on 1 m, x 2.048.
- Display pixels = angle in degrees x 20 (Quest 3S, CL-38).
- Angular speed of an object passing at speed v and perpendicular distance d: v / d radians per second (x 57.3 for deg/s).
- Apparent speed in the lesson = real speed x magnification / time dilation = real speed x 20,000 / 10,000.
- Poiseuille profile: v(r) / v(centre) = 1 - (r / R)^2, R = 35 m at 20,000x for a 3.5 mm lumen.

### C. Fact-check calculations (2026-12-03)

C1. Text sizes. h = 2 x d x tan(angle / 2); canvas px = h (mm) x 2.048 (a 1 m wide panel drawn 2048 px wide); display px =
degrees x 20 (CL-38). tan(0.5 deg) = 0.0087269, tan(0.8 deg) = 0.0139635, tan(1.2 deg) = 0.0209470.

| Font size (em) | dmm | At 1.25 m: mm | canvas px | At 2 m: mm | canvas px | Em, display px | Lowercase (0.53 em), display px | Capitals (0.70 em), display px |
|---|---|---|---|---|---|---|---|---|
| 1.0 degree | 17.45 | 21.82 | 44.7 (45) | 34.91 | 71.5 (71) | 20 | 10.6 | 14.0 |
| 1.6 degrees | 27.93 | 34.91 | 71.5 (71) | 55.85 | 114.4 (114) | 32 | 17.0 | 22.4 |
| 2.4 degrees | 41.89 | 52.37 | 107.2 (107) | 83.79 | 171.6 (172) | 48 | 25.4 | 33.6 |

The other rows of the Q7 table were recomputed the same way and agree (1.4: 30.54 / 62.6 and 48.87 / 100.1; 1.8: 39.27 /
80.4 and 62.84 / 128.7; 3.0: 65.46 / 134.1 and 104.74 / 214.5). The only differences from the author's table are the two
cells shown as 72, which are 71.5. The 0.53 and 0.70 ratios are assumptions until read from the bundled font.

C2. Panel and line length. A 1 m panel spans 2 x atan(0.5 / 1.25) = 43.60 degrees at 1.25 m (872 display px; a 2048 px
canvas is minified 2.35 times) and 2 x atan(0.5 / 2) = 28.07 degrees at 2 m (561 px; 3.65 times). At 1.6 degrees the em is
34.91 mm at 1.25 m; with an average advance of 0.55 em (assumption) one character is 19.2 mm; a 1 m panel with 5 % margins
holds 900 / 19.2 = 46.9 characters (45.0 if counted by angle, 39.6 / 0.88). At 2 m the em is 55.85 mm and the same panel
holds 900 / 30.7 = 29.3. For 45 characters at any distance d the panel must be 45 x 0.55 x 0.027927 x d / 0.9 = 0.768 d
wide (42.0 degrees): 0.96 m at 1.25 m, 1.34 m at 1.75 m, 1.54 m at 2 m. The 41 degree field (0.748 d) holds 43.8.

C3. Other sizes checked. 3 degrees = 65.5 mm at 1.25 m and 104.7 mm at 2 m; 4 degrees = 87.3 and 139.7 mm; 12 mm at 0.44 m
= 1.56 degrees; Android XR 56 dp = 48.6 dmm = 2.78 degrees, 14 dp = 12.2 dmm = 0.70 degree. Hoffmann (as cited): 45 and
70.2 arc minutes x 13.8 / 60 = 10.35 and 16.15 pixels; at 20 pixels per degree 0.52 and 0.81 degree. Panel centre 1.05 m
at 1.25 m: atan(0.05 / 1.25) = 2.3 degrees below a 1.10 m eye, atan(0.30 / 1.25) = 13.5 degrees below a 1.35 m eye.
RU-10: a centre between 1.35 - 1.25 x tan(15 deg) = 1.02 m and 1.10 m at 1.25 m; between 1.35 - 2 x tan(15 deg) = 0.81 m
and 1.10 m at 2 m. All agree with the report.

C4. IPD (CL-35). SD from the preprint's mean and 10th percentile at 13: (58.3 - 53.5) / 1.2816 = 3.75 mm (at 14:
(59.8 - 55.0) / 1.2816 = 3.75). Share below 58 mm: z = (58 - 58.3) / 3.75 = -0.08 -> 47 % at 13; z = -0.48 -> 32 % at 14.
Below 56 mm: z = -0.61 -> 27 %; z = -1.01 -> 16 %. Regression in the abstract of MacLachlan and Howland 2002 (boys 43.36 +
1.663 a - 0.034 a^2; girls 41.76 + 1.891 a - 0.052 a^2): age 13 boys 59.23, girls 57.56 (average 58.4); age 14 59.98 and
58.04 (59.0); age 15 60.66 and 58.43 (59.5). With SD 3.75: below 58 mm 46 / 39 / 34 %, below 56 mm 26 / 21 / 17 % at
13 / 14 / 15. In a class of 30 that is 10 to 14 students below 58 mm and 5 to 8 below 56 mm.

C5. Apparent speed of cells for both slow-motion factors (CL-20). Model and inputs are R2's (Q11, read 2026-12-03, under
fact-check): scene speed = wall shear rate x y x (1 - y / D) / factor, y = distance from the wall in the scene, D = 60 m
(3 mm lumen at 20,000x; magnification cancels); wall shear rate 110 per second (LAD systole), 370 (time-mean), 900
(diastolic peak). If R2's shear rates change, every number below scales in proportion.

Linear speed in m/s:

| Distance from the wall | 10,000x: systole / mean / peak | 1,000x: systole / mean / peak |
|---|---|---|
| 1 m | 0.011 / 0.036 / 0.089 | 0.11 / 0.36 / 0.89 |
| 2 m | 0.021 / 0.072 / 0.17 | 0.21 / 0.72 / 1.7 |
| 3 m | 0.031 / 0.105 / 0.26 | 0.31 / 1.05 / 2.6 |
| 5 m | 0.050 / 0.17 / 0.41 | 0.50 / 1.7 / 4.1 |
| 30 m (centre line) | 0.17 / 0.56 / 1.35 | 1.7 / 5.6 / 13.5 |

Angular speed seen from the seat, in deg/s. Assumption of this fact-check: the eye is 1.2 m from the wall and the cell
passes at closest distance d on the lumen side (y = 1.2 + d); angular speed = v / d. For large d this tends to (shear
rate / factor) radians per second: 2.1 and 5.2 deg/s (mean, peak) at 10,000x; 21 and 52 deg/s at 1,000x.

| Closest distance from the eye | 10,000x: systole / mean / peak | 1,000x: systole / mean / peak |
|---|---|---|
| 0.75 m (keep-out radius, RC-09) | 1.6 / 5.3 / 12.9 | 16 / 53 / 129 |
| 1 m | 1.3 / 4.5 / 10.9 | 13 / 45 / 109 |
| 2 m | 1.0 / 3.2 / 7.8 | 10 / 32 / 78 |
| 5 m | 0.7 / 2.4 / 5.7 | 7 / 24 / 57 |

The author's "0.05-0.3 m/s within 2-5 m of the wall, 3-17 deg/s from 1-2 m" agrees with the 10,000x columns. Which rule
bites at which factor (same assumptions):

| Rule | 10,000x | 1,000x | Slowest factor that still meets the rule |
|---|---|---|---|
| RC-05 median <= 10 deg/s in the central 30 degrees (cell at 2 m taken as typical) | met (3.2 mean, 7.8 peak) | fails (32 mean, 78 peak) | about 3,200x for steady mean flow; about 7,800x if the diastolic peak is shown |
| RC-05 none > 20 deg/s (cell at 0.75 m) | met (5.3 mean, 12.9 peak) | fails (53, 129) | about 2,700x mean; about 6,500x peak |
| RC-06 <= 30 deg/s anywhere (cell at 0.75 m) | met | fails (53, 129) | about 1,800x mean; about 4,300x peak |
| RC-06 <= 1.4 m/s within 5 m of the eye (y = 6.2 m: 0.21 m/s mean, 0.50 m/s peak at 10,000x) | met | fails (2.1, 5.0 m/s) | about 1,500x mean; about 3,600x peak |
| RC-08 no periodic change slower than 0.8 Hz | met only if flow is steady: a real beat lasts 2 h 23 min | met only if steady: a real beat lasts 14 min 17 s | at any factor that shows single cells, a visible "pulse" is symbolic (decision 8) |

Reading: the author's flow rules are consistent with about 3,000x or slower for steady mean flow and about 6,500-8,000x
if the diastolic peak speed is shown; R2's 1,000x exceeds RC-05 three to five times over. R2's own assumption (cells
followable at 20-30 deg/s) and RC-05 (10-20 deg/s) cannot both hold; neither is measured, and the adult data that exist
(symptoms within minutes at 14-34 deg/s with whole-field or tracked patterns: CL-66, CL-67, CL-68) sit between them.
