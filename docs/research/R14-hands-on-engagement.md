# R14 Hands-on engagement: evidence, platform facts and exemplars for a hands-on route V5   Status: fact-checked

Date: 2026-12-11 to 2026-12-12 (one session across midnight)   Agent: realism-researcher (R14 session, for T-011 / D-055)   Fact-check: the author's own REFUTE pass, 2026-12-12 (verdicts in the claims table; NO independent fact-check yet)   Domain review: pending (lesson-designer, xr-interaction-engineer, biomedical-content-expert)

Builds on, and does not repeat: `docs/research/R4-comfort-ui-adolescents.md` (comfort, text, seated use; fact-checked),
`docs/research/R5-comparable-products.md` (comparable titles, Q5 learning evidence, Q6 interaction ideas; fact-checked),
`docs/research/R7-classroom-delivery.md` (casting, launch, logistics; fact-checked) and the sibling project's
`../VRbioMicroscopeDev/docs/research/R5-vr-interaction-comfort.md` Q1-Q2 (WebXR hand tracking and grab patterns; draft,
accessed 2026-11-22). Where this report cites them it gives the claim id or the question number.

State: all nine sections are written and the author's REFUTE pass is done. Not done: an independent fact-check, the
domain reviews, and every device check (nothing in this report was tried on a headset).

## Question list

- Q1 Evidence for ages about 11-16 (controlled studies and reviews, negative results included): (a) passive versus
  interactive VR lessons; (b) embodied, gesture-congruent interaction; (c) agency and choice (CAMIL); (d) generative
  activity and enactment in VR; (e) game elements (goals, challenge, feedback, score, narrative, time pressure) for
  interest AND for learning; (f) cognitive load, seductive details, novelty wear-off. Design rules and their certainty.
- Q2 Platform facts from primary sources, with versions and access dates: Quest 3S in Meta Quest Browser - WebXR hand
  tracking; controller inputs and haptics; passthrough (immersive-ar); plane / mesh detection, anchors, depth sensing,
  body tracking; flags and permission prompts.
- Q3 Exemplars: hands-on VR / MR for children, teens, science and medicine (store titles and WebXR): verbs, onboarding,
  session length, published learning or engagement data. All second-hand.
- Q4 Comfort and safety of reach and grab for SEATED 13-15-year-olds in a classroom.
- Q5 Onboarding a first-time user to grabbing in under a minute: documented patterns and common failures.
- Q6 Inquiry and sandbox mechanics in science teaching: evidence, guidance needed, risk of new misconceptions.
- Q7 The classroom's social layer without a server: casting, pair roles, paper leaderboards, competition.
- Q8 Health games for teens about the heart or lifestyle: which mechanics changed knowledge or behaviour.
- QM Table for `docs/lesson/V5-CANDIDATE-MECHANICS.md` M-01..M-25: evidence for or against, closest precedent.

Conventions. Claim types: **measured** (a study measured it; sample and age given), **documented** (a primary source
states it), **computed** (arithmetic by this report from cited inputs), **opinion** (this report's inference).
"ADULTS" marks adult samples. "Abstract" means only the abstract or an index record was read; "summary" means only a
search-engine extract was seen. No product was played and no video was watched by this agent: every statement about
what a product feels like is second-hand.

## Summary

- The owner's verdict has experimental support: in the one randomised test, learners who WATCHED in a headset did worst
  and those who manipulated the content learned most (abstract level). But hands-on VR has also taught no more than
  watching when the controls were a burden or the movement meant nothing.
- Successes share four things: the hand action IS the idea, controls are nearly free, the activity is guided, and the
  student predicts first and produces something after. Only seven study rows in Q1 include ages 11-16.
- Platform (not tried on a headset): a web page on the Quest 3S gets both controllers with analog grip, a vibration
  pulse, hand tracking and, on press-level evidence, passthrough, without flags; bare hands need a permission.
- Do: controllers as hands, two verbs, every step completed by a hand action; first slice "heart in the hand"; seated
  reach small, low and slow. Confidence: medium on direction, low on numbers for this age; four device checks first.

## Recommendations

Ranked, best first. Impact, cost and risk are H/M/L; confidence is H/M/L and follows from the evidence. "Fit" letters
and mechanic ids refer to the QM table. Scientific truth of each mechanic is NOT judged here (biomedical-content-expert).

| # | Recommendation | Impact | Cost | Risk | Confidence | Based on |
|---|---|---|---|---|---|---|
| 1 | Make the hand action the lesson: a vocabulary of two verbs (take / put with a snap; squeeze / hold with the analog grip), each of the teacher's five steps completed by an action that IS the biology, no "next" presses inside a step. Prefer the mechanics rated A: M-02, M-03, M-11, M-13, M-15, M-19, with M-01, M-25 as the frame | H | H | M (control load; build time) | M | Q1 DR-1, DR-2, DR-3; Q3; QM; CL-01, CL-02, CL-03, CL-05 |
| 2 | First vertical slice = "heart in the hand": take the beating heart out of the glass body, feel the beat as pulses, pinch one coronary artery and watch the muscle it feeds pale, release. It uses every new capability once (grab, analog squeeze, haptics, predict-then-see) on assets that exist | H | M | M (bio ruling on what "pales" and "recovers" may show; pulse feel untested) | M | Q1 DR-2, DR-6; Q2 C2, C5; QM M-02, M-03; CL-14, CL-16 |
| 3 | Controllers first, shown as gloves; either finger button grabs; both hands allowed, one hand sufficient. Bare-hand tracking only as an optional mode after device check E-R14-01; no feature that needs a flag, a room scan or a spatial-data permission | H | L | L | M-H | Q2 A, B, E; Q3 X15; Q5; CL-14..CL-22 |
| 4 | Onboard inside the lesson in 45-60 s: glowing ball -> take -> put in the ring -> take the heart; prompts at the hand; a controller picture with the two buttons lit; the ray stays as the fallback after the third hint. The first grab also measures the student's reach | H | L-M | L | M | Q5; Q1 DR-3, DR-4; CL-10, CL-28, CL-29 |
| 5 | Turn "watching the disease grow" into small guided sandboxes: one variable, predict by an action, do, record a result for the worksheet. The twin experiment (M-06) shows many twins so that risk reads as chance, not fate | H | M | M (facts and wording need bio; misread risk) | M-H for guided inquiry; L for the twin display | Q6; Q1 DR-5, DR-6; CL-08, CL-09, CL-11, CL-12 |
| 6 | Rehearse the one real-life action by hand - recognise the signs, call 103 (M-13) - and send it home on the worksheet ("tell a parent"). This is the only kind of game effect that reached real behaviour in the trials read | M-H | L-M | L (distress rules of R4 Q11) | M | Q8; Q7 item 6; CL-33, CL-34, CL-35 |
| 7 | Adopt the seated reach envelope of Q4: targets 0.30-0.45 m in front of the chest at chest height, slow small movements, no arm-pumping or throws, toggle grip for holds over about 15 s, close study on a stand at 0.5-0.6 m, chairs 1-1.2 m apart, wrist straps. xr-interaction-engineer rewrites UI_RULES rule 8, UI-70 and UI-74 from it | H (safety) | L | L | M (direction); L (numbers: no reach data for 13-15 found) | Q4; CL-23..CL-27 |
| 8 | Game layer = a visible goal, immediate feedback on every grab (sound, light, pulse), a result card and a retry. A class total on the board instead of an in-app ranking; no countdown on learning steps; at most a gentle clock in the rescue | M | L-M | L | M (goals, feedback); L (ranking, timers) | Q1 e, DR-8; Q7; CL-06, CL-07, CL-31, CL-32 |
| 9 | Keep the generative moments and measure: prediction actions in the headset, "explain it to your partner" in the minutes after, and a pre / post question set in the pilot. Interactive VR has raised enjoyment without raising scores in a high-school sample | H | M | M (schedule) | H that liking is not learning | Q1 d, DR-6, DR-10; R5 recommendation 1; CL-04, CL-13 |
| 10 | Run four device checks before building past the slice: hands permission and palm pinch (E-R14-01), analog grip and pulse feel (E-R14-02), one passthrough session with an opaque backdrop on the 3S (E-R14-03), onboarding stopwatch with first-time users (E-R14-04) | M | L | L | H that they are needed (nothing here was run on a headset) | Q2; Q5; CL-14..CL-22 |
| 11 | Treat the mixed-reality opening (M-21) as a later experiment, not part of the first slice: it is feasible on paper, has no learning evidence, an unknown frame cost and a classroom full of neighbours behind the model | M (wow) | M | M-H | L | Q2 C; QM M-21; CL-20, CL-21 |
| 12 | Drop or shrink the ideas the evidence speaks against: arm-pumping (M-10), carrying oxygen by hand during the ride (M-12), ranking individuals (part of M-23), any free-roam sandbox | M (avoids harm) | L | L | M | Q1 b, DR-3, DR-5; Q4 item 5; CL-03, CL-25, CL-32 |

## Decisions needed from the owner

Per D-008 and the owner's standing instruction (build, do not ask), each item states the default that will be taken
unless the owner says otherwise. None of them blocks the first slice.

1. **Open the input rule.** Options: (a) two controllers as hands with grab and squeeze, ray as fallback; (b) as (a)
   plus optional bare-hand tracking after a device check; (c) keep ray-and-press and only add analog squeeze.
   Default and recommendation: (a) now, (b) later if E-R14-01 passes.
2. **First slice.** Options: (a) heart in the hand (M-02 + M-03); (b) be the white cell (M-11); (c) the rescue
   (M-13 to M-16). Default and recommendation: (a), then M-15 and M-13 in the same build if time allows.
3. **Classroom layout for arm movement.** Hands-on needs chairs about 1-1.2 m apart, desks cleared in front, wrist
   straps on, both controllers wiped between groups. Can the school provide this? Default: yes; it goes into the
   teacher guide; if not, the slice keeps all targets inside the smaller envelope of Q4 anyway.
4. **Score and competition.** Options: (a) result card plus a class total on the board; (b) individual ranking on
   paper; (c) no score. Default and recommendation: (a).
5. **Story frame.** "Save grandfather" (M-22) or a neutral adult patient. Default: a neutral patient the teacher may
   name, with the content notice of R4 Q11; the biology teacher and biomedical-content-expert word it.
6. **Mixed-reality opening.** Default: not in the first slice; decide after E-R14-03 is seen on the headset.
7. **Pilot measurement.** A short pre / post question set around the hands-on build (R5 decision, still open).
   Default: yes, with the teacher's five questions as the core.

## Findings per question

### Q1 Evidence on engagement and learning, ages about 11-16

- Answer in one paragraph: the owner's judgement ("like watching a recording") matches the one controlled experiment
  that tested exactly this: learners who WATCHED a playback inside a headset were the worst of four groups, worse than
  learners who watched the same thing on a desktop, while learners who manipulated the content in the headset learned
  and retained the most (Johnson-Glenberg et al. 2021). But "more interaction" is not a law. Controlled studies also
  show hands-on VR that taught no more, or less, than watching (Khorasani et al. 2023; Parong and Mayer 2018, 2021;
  Cellverse, R5 CL-24), more body movement that raised confidence and LOWERED learning (Queiroz et al. 2023), and free
  exploration that raised interest while a guided path gave better factual recall in adolescents (Ferguson et al. 2020).
  What the positive results share: the hand action IS the idea being taught (gesture congruency), the controls cost
  almost no thought, the activity is guided, and the learner has to produce something (a prediction, an enactment, an
  explanation). Game elements reliably add a little learning and motivation when they are goals, feedback and progress;
  narrative dressing, leaderboards and timers have mixed or negative results. Little of this was measured at ages
  11-16: seven study rows below have participants in or overlapping that range (marked AGE); the rest are
  undergraduates, other adults or mixed-age meta-analyses.
- How it was read: "abstract" = abstract or index record read through OpenAlex or ERIC on 2026-12-11/12; "page" = the
  article page was fetched; "summary" = search-engine extract only. No full-text PDF could be opened on this machine.
- Claim type: measured (per study, sample given) for the rows; opinion for the rules at the end.

**(a) Passive versus interactive VR lessons**

| Study | Learners | Design | Result | Read as |
|---|---|---|---|---|
| Johnson-Glenberg, Bartolomea and Kalina 2021, J Comput Assist Learn 37(5):1263-1284, "Platform is not destiny" | Sample size and age not in the abstract (the first author's lab uses university students: assumption) | Randomised; natural selection; platform (desktop vs VR headset) x embodiment (watching a playback vs manipulating the content with mouse or hand controller) x time (pre, post, follow-up) | Main effect of embodiment; NO main effect of platform, because the low-embodied VR group "performed significantly worse" than the other three; the high-embodied VR group retained the most; the platform effect was mediated by presence, agency and engagement; the authors suggest watchers in a headset expected control and did not get it | abstract (ERIC EJ1307118, OpenAlex); conference version reports ES 0.38 vs 1.07 (summary) |
| Jang, Vitale, Jyung and Black 2017, Computers and Education 106:150-165 | Medical students (ADULTS), n not retrieved | Yoked pairs: one student rotates a 3D inner-ear model, the partner watches the recording of exactly that | Manipulators drew the structure better at post-test; the gain was larger for low spatial ability | summary |
| Khorasani, Syiem, Nawaz, Knibbe and Velloso 2023, Computers and Education: X Reality 3:100037, "Hands-on or hands-off" | 64 adults with no experience of the task (table-saw procedure), two studies | Random assignment to four conditions differing in interaction technique and freedom to move; test in a fully interactive VR assessment | "some hands-on interactions harmed learning", while some purely observational conditions did well; the authors warn that interaction complexity is itself a load | abstract (OpenAlex) |
| Ferguson, van den Broek and van Oostendorp 2020, Computers and Education 143:103671 | 42 adolescents (AGE) | Randomised 2 x 2: active (free navigation) vs passive (guided) interaction x explicit vs implicit story, a VR serious game | Free navigation raised cognitive interest and presence; implicit story raised spatial recall; "for optimal learning of factual knowledge, guidance is beneficial" | summary of the abstract (publisher and repository pages returned 403) |
| Petersen, Petkakis and Makransky 2022, Computers and Education 179:104429 | N = 153 (age not in the abstract) | 2 x 2 between subjects: interactivity x immersion, a virtual lesson on viral diseases | Main effects of interactivity and/or immersion on cognitive load, situational interest and physical presence; the two interact on agency and embodied learning; path model consistent with CAMIL. The abstract reports NO direct learning advantage of interactivity | abstract (OpenAlex) |
| Parong and Mayer 2021, J Comput Assist Learn 37(1):226-241 (and 2018, R5 CL-17) | University students (ADULTS) | An "interactive animated journey" biology lesson in a headset vs a desktop slideshow | Headset group: worse transfer, higher arousal, more extraneous load, lower EEG engagement | abstract (OpenAlex); 2018 as in R5 |
| Cellverse (Wang et al. 2021; R5 CL-24) | 153 high-school students (AGE) | Interactive VR cell game, pre / post, no control | No significant knowledge gain although students said they learned; drawings became richer | page (read for R5) |
| Makransky and Mayer 2022 (R5 CL-21) | 102 students aged 13-16 (AGE) | A PASSIVE 360-degree field trip in a headset vs the same video on the class screen, inside a six-lesson unit | Headset better: post-test d = 0.61, delayed d = 0.70, enjoyment d = 1.10 | full text (read for R5) |
| Lin, Li, Chen and Xiong 2024, Frontiers in Psychology 14:1292110 (meta-analysis, VR science and education games) | 40 papers, 43 effects; secondary school k = 12 | Subgroups | Overall d = 0.784 with very high heterogeneity (I2 = 94%); "active" interaction d = 0.849 vs "passive" d = 0.69, difference NOT significant (p = 0.569); short interventions d = 0.846 vs long d = 0.424 (p = 0.127); secondary school d = 0.759 | page |

Reading (opinion): the headset raises the expectation of control. A passive headset experience can still beat a
classroom video when it is short and embedded in teaching (Makransky and Mayer), but inside a headset "watch" loses to
"do" (Johnson-Glenberg), and "do" only wins when doing is cheap and on-message (Khorasani, Parong and Mayer, Cellverse).

**(b) Embodied, gesture-congruent interaction**

| Source | Learners | Finding | Read as |
|---|---|---|---|
| Johnson-Glenberg 2018, Frontiers in Robotics and AI 5:81 (theory and guidelines) | - | Three constructs: size of movement (called the least important), gestural congruency ("a large overlap between the action performed and content to be learned") and immersion; a large gesture poorly matched to the content is "ill-conceived". Guidelines include: assume VR newbies, "fewer is better" for UI, reveal steps one at a time, guided exploration, minimise text reading, low-stakes errors, immediate but not constant feedback, design in reflection, a partner outside the headset. Recommended for ages 13 and up | page (first 100,000 characters) |
| Johnson-Glenberg and Megowan-Romanowicz 2017, Cogn Res Princ Implic, doi:10.1186/s41235-017-0060-9 | 166 participants (age not in the summaries; ADULTS assumed) | Electric-field lesson, four conditions from text-and-symbols to high-embodied with narrative: the embodied groups learned more than text on the keyboard test; a gesture-based test showed the gains of the embodied groups better; engagement higher in the active groups; no separate gain for the narrative version appears in the summaries seen | summary; the effect quoted in the 2018 paper is small (d = 0.22) |
| Lindgren, Tscholl, Wang and Johnson 2016, Computers and Education 95:174-187 (MEteor) | Seventh-graders (AGE), n not retrieved | Students ACT the asteroid with the whole body on a floor projection (launch, predict the path by walking) vs the same simulation on a desktop with a mouse | Whole-body group: significant gains in physics understanding, higher engagement, more positive attitudes | university press release, 30 Mar 2016 (https://news.illinois.edu/seventh-graders-learn-astrophysics-through-mixed-reality-computer-simulation/); abstract not retrievable |
| Liu, Zuo, Zhao and Lu 2025, Frontiers in Psychology 16:1658797 (meta-analysis of embodied learning, all technologies) | 46 studies, 66 effects | Overall g = 0.406 (I2 = 88%); learners moving their own body g = 0.445 (k = 58) vs watching or mouse-moving g = 0.112, not significant (k = 8); whole-body g = 0.647 vs mouse or finger g = 0.219; interventions of about one hour g = 0.218; high school g = 0.742 (k = 3 only); middle school not significant (k = 3) | page |
| Unnamed meta-analysis indexed at https://escholarship.org/uc/item/38j6k4tr | - | Reported to find a LARGE effect for low bodily engagement and NO significant effect for high bodily engagement, with a publication-bias warning - the opposite direction to Liu et al. | summary only; page empty; citation not retrieved - do not quote |
| Queiroz, Fauville, Abeles, Levett and Bailenson 2023, Sustainability 15:5814 | Visitors at 17 public venues in four countries (ages mixed; n not on the page read) | Pre-registered field study of a VR ocean-acidification experience; amount of body movement manipulated | More movement raised self-efficacy but HINDERED learning | lab page (https://vhil.stanford.edu/publications/environmental-behavior/efficacy-virtual-reality-climate-change-education-increases) |
| Ratcliffe, Ballou and Tokarchuk 2021, VRST "Actions, not gestures" | ADULTS | Controller interactions that manipulate a virtual object behave like real actions for memory (stronger memorisation than empty gestures) | summary of the abstract |
| Skulmowski and Rey 2018, Cogn Res Princ Implic, PMC5840215 (taxonomy) | - | Two axes: how much of the body is used, and whether the movement is integrated into the task or incidental; integrated movement is what helps | summary |

Reading (opinion): the evidence favours movement that MEANS something over movement as such. Two meta-analyses disagree
about whether bigger movement is better, and one large field study found that more movement cost learning. For a seated
classroom this is good news: small, meaningful hand actions are the supported kind.

**(c) Agency and choice**

| Source | Finding | Read as |
|---|---|---|
| Makransky and Petersen 2021, Educ Psychol Rev 33:937-958 (CAMIL; theory) | Presence and AGENCY are the two affordances of immersive learning; they act through interest, motivation, self-efficacy, embodiment, cognitive load and self-regulation; methods that work in other media carry over, and some use the medium better | abstract (OpenAlex) |
| Johnson-Glenberg et al. 2021 and Petersen et al. 2022 (table a) | Agency is a measured mediator in both; in neither abstract is agency alone shown to cause higher test scores | abstract |
| Patall, Cooper and Robinson 2008, Psychol Bull 134:270-300 (meta-analysis, 41 studies, children and adults) | Choice raised intrinsic motivation, effort, task performance and perceived competence; stronger for children than adults, strongest for "instructionally irrelevant" choices and for 2 to 4 successive choices | abstract (OpenAlex); pooled d not in the abstract |
| Karich, Burns and Maki 2014, Rev Educ Res 84:392-410 (meta-analysis of learner control in educational technology, 18 studies, 29 effects) | Overall effect on outcomes "nearly zero", g = 0.05 | abstract (OpenAlex) |

Reading (opinion): choice is a motivation tool, not a learning tool. A few real choices (which twin, which habit, which
hand, when to start) buy interest cheaply; handing over the order or content of the lesson buys nothing measurable.

**(d) Generative activity and enactment**

| Source | Learners | Finding | Read as |
|---|---|---|---|
| Makransky, Andreasen, Baceviciute and Mayer 2021 (R5 Q5) | 131 and 165 high-school students (AGE) | Acting the procedure out with real objects after the VR lesson helped; it did not help after video | abstract (ERIC, for R5) |
| Klingenberg et al. 2020, Br J Educ Technol 51(6):2115-2138, doi:10.1111/bjet.13029 | 89 undergraduates (ADULTS) | Teaching a peer after the lesson improved transfer (d = 1.26), retention (d = 0.60) and self-efficacy (d = 0.82) after immersive VR, not after desktop VR | abstract (OpenAlex) |
| Klingenberg et al. 2023 (R5 CL-18) | 190 pupils, grades 6-7 (AGE) | Segmenting or summarising improved transfer, not facts | abstract (for R5) |
| Parong and Mayer 2018 (R5 CL-17) | ADULTS | Summarising after each VR segment repaired the loss against slides | abstract (for R5) |
| Crouch, Fagen, Callan and Mazur 2004, Am J Phys 72:835-838 (physics lecture demonstrations, not VR) | University students (ADULTS), groups of 158-220 | Students who only watched a demonstration understood it "no better than students who do not see the demonstration at all"; predicting the outcome first raised understanding; figures from the authors' later slides: fully correct explanations 22% none, 24% observe, 30% predict, 32% predict and discuss | abstract (OpenAlex); the percentages are a summary of slides - do not quote them |
| Brod 2021, Psychon Bull Rev 28:1839-1847 (review) | - | Predicting works beyond retrieval practice because a wrong prediction produces surprise that sharpens attention to the correct answer | abstract (OpenAlex) |

**(e) Game elements: interest and learning**

| Source | Scope | Finding | Read as |
|---|---|---|---|
| Sailer and Homner 2020, Educ Psychol Rev 32:77-112 (meta-analysis of gamification) | k = 19 / 16 / 9 | Small positive effects on cognitive (g = 0.49), motivational (g = 0.36) and behavioural (g = 0.25) outcomes; only the cognitive effect held in rigorous studies; competition combined with collaboration worked best for behavioural outcomes | abstract (OpenAlex) |
| Wouters et al. 2013, J Educ Psychol 105:249-265, doi:10.1037/a0031311 (meta-analysis of serious games) | k = 77 learning, k = 31 motivation | Learning d = 0.29, retention d = 0.36; motivation d = 0.26, NOT significant; more learning when the game is supplemented by other instruction, played in several sessions, and played in groups | abstract (OpenAlex) |
| Clark et al. 2016, Rev Educ Res 86:79-122, doi:10.3102/0034654315582065 (meta-analysis, K-16) | k = 57 and k = 20 | Games vs non-game instruction g = 0.33; augmented game designs vs standard versions g = 0.34 | abstract (OpenAlex) |
| Mayer 2019, Annu Rev Psychol 70:531-549 (review of value-added experiments) | - | Five features with support: modality (spoken words), personalisation (conversational style), pretraining, coaching (explanatory feedback) and self-explanation | summary of the abstract |
| Adams, Mayer, MacNamara, Koenig and Wainess 2012, J Educ Psychol 104:235-249 | College students (ADULTS) | A narrative discovery game taught worse than a slideshow of the same content (retention d = 1.37, transfer d = 0.57); removing the detective story from a second game changed nothing significant | abstract (OpenAlex) |
| Chen, Shih and Law 2020, Educ Technol Res Dev 68:1855-1873 (meta-analysis of competition in game-based learning) | 25 articles, K-12 and college | Overall effect 0.386; competition effective in maths, science and language, in puzzle, strategy, role-play and simulation games, not in action games | abstract (ERIC EJ1266151) |
| Hanus and Fox 2015, Computers and Education 80:152-161 | 71 university students over 16 weeks (ADULTS) | A course with a leaderboard and (mandatory) badges: motivation, satisfaction and empowerment fell over time and final exam scores were lower, mediated by intrinsic motivation | summary |
| Time pressure | Fifth-graders (n = 144) and sixth-graders (n = 58), two separate studies | A 10-second limit changed cognitive load and accuracy, not anxiety; in the other study learning was best and load lowest at a MEDIUM game speed | summary only; citations incomplete - weak |
| Re-Mission, Immune Attack (R5 CL-25, CL-26) | Ages 13-29; grades 10-12 (AGE) | Games whose core mechanic is the content changed knowledge and (Re-Mission) measured behaviour | abstract / full text (for R5) |

Reading (opinion): for LEARNING, the supported game elements are a clear goal, immediate explanatory feedback, visible
progress and a second try. For INTEREST, role, story and challenge work (Ferguson: free play raised interest), but a
story theme adds no learning in a short session, and public ranking can backfire. Competition helps in science games
on average; the one long classroom study of a leaderboard is negative. Nothing read supports a ticking clock as a
learning aid; the only two studies found are small and point to "moderate pace".

**(f) Cognitive load, seductive details, novelty**

| Source | Finding | Read as |
|---|---|---|
| Seductive details: Cheng, Wu, Wang and Wang 2026, Educ Psychol Rev (multi-level meta-analysis, 177 effects from 50 studies); Sundararajan and Adesope 2020, Educ Psychol Rev 32:707-734 (58 studies) | Interesting but irrelevant additions reduce learning by a small amount: overall g = -0.16 (comprehension -0.19, recall -0.17, transfer -0.12), carried by extraneous load (2026). The 2020 analysis found the same direction, moderated by learner pacing among other factors; its often-quoted g = -0.33 was seen only in a secondary digest. Corrected in the REFUTE pass 2026-12-12: was "reported g = -0.33" as the headline figure | abstract (ERIC EJ1510171 and EJ1263249) |
| Parong and Mayer 2021; Petersen et al. 2022; Khorasani et al. 2023 (table a) | Immersion and interaction each add load and arousal; the load is what removes the learning gain | abstract |
| Cellverse (R5 Q6) | Realistic density raised load for students with low prior knowledge | page (for R5) |
| Huang et al. 2021, J Comput Assist Learn 37(3):745-758, doi:10.1111/jcal.12520 | Undergraduates, three VR sessions on the solar system: motivation, engagement and performance did not decline overall across sessions | abstract (OpenAlex); n not in the abstract |
| Miguel-Alonso, Checa, Guillen-Sanz and Bustillo 2024, Virtual Reality 28:27 | 86 first-year undergraduates: a short tutorial on the VR controls before the lesson raised satisfaction, shortened the time needed to learn the mechanics and improved understanding-level outcomes | summary of the abstract |
| Meyer, Omdahl and Makransky 2019 (R5 CL-20) | Pre-training on names and parts helped in VR (d = 0.62-0.81) and not with video | abstract (for R5) |
| Lin et al. 2024 vs Liu et al. 2025 (tables a, b) | Short interventions show larger effects than long ones in one meta-analysis (not significant) and smaller in the other: no clear novelty signal at the meta level | page |

Reading (opinion): this lesson is seen once. Novelty will carry interest whatever is built; the risk is the opposite one:
a first-time user spends attention on the device and the controls. That argues for a one-minute hands tutorial and for
names taught on the class screen before the headset (R5 recommendation 1), not against hands-on.

**Design rules that follow, and how sure they are**

| # | Rule | Rests on | Certainty |
|---|---|---|---|
| DR-1 | In the headset the student manipulates by default: each beat of the story is driven or triggered by a hand action that changes what is seen. Short watched moments are not harmful in themselves (a 10-minute passive headset trip beat video at ages 13-16); what loses is a lesson that is watched throughout. REFUTE pass 2026-12-12: was "never merely watches" | Johnson-Glenberg 2021; Crouch 2004; Jang 2017; Makransky and Mayer 2022 (R5 CL-21); R5 Q6 | Medium: one direct randomised test in VR (age and n unverified), consistent indirect evidence; not measured at 13-15 |
| DR-2 | Each hand action is the idea itself (squeeze = pump, pinch the artery = block the supply, push = advance the wire). An action that is merely "a way to press next" is not hands-on in the sense the evidence supports | Johnson-Glenberg 2018; Ratcliffe 2021; Skulmowski and Rey 2018; Immune Attack (R5) | Medium (theory plus small adult studies; one middle-school study) |
| DR-3 | Controls must be nearly free: two verbs at most in the first minutes, one new verb at a time, generous targets, no precision. Interaction that needs thought about the controller can cost more than it gives | Khorasani 2023; Petersen 2022; Parong and Mayer 2021; Queiroz 2023 | Medium-high that the risk is real (four studies, one pre-registered); the threshold is unknown |
| DR-4 | A hands tutorial before content, and names before the headset | Miguel-Alonso 2024; Meyer 2019 (R5); Johnson-Glenberg 2018 guideline 1 | Medium |
| DR-5 | Guided, not free: a fixed sequence of small sandboxes, each with one question to answer; the student chooses values and timing, not the route | Ferguson 2020 (adolescents); Alfieri 2011 and Lazonder and Harmsen 2016 (Q6) | High for the principle (two meta-analyses), medium for VR |
| DR-6 | Every sandbox starts with a prediction and ends with something produced: a stated result, an enactment, a line on the worksheet, an explanation to the partner | Crouch 2004; Brod 2021; Makransky 2021; Klingenberg 2020, 2023; Parong and Mayer 2018 | Medium-high (several randomised studies, two of them at ages 12-19) |
| DR-7 | Offer two to four small real choices early; do not expect them to raise scores | Patall 2008; Karich 2014 | Medium |
| DR-8 | Game layer = goal, immediate explanatory feedback, visible progress, retry. Story and role are for interest only. No public ranking inside the app; no countdown on learning steps | Sailer and Homner 2020; Wouters 2013; Clark 2016; Mayer 2019; Adams 2012; Hanus and Fox 2015 | Medium for goals and feedback; low for the cautions on ranking and timers (one long adult study; two small child studies) |
| DR-9 | Nothing in the scene that is fun but off-message; when in doubt, let the student control the pace | Cheng et al. 2026 and Sundararajan and Adesope 2020 (small effect, g about -0.16); Cellverse | Medium that the effect exists; it is SMALL, so this rule ranks below DR-1 to DR-6 |
| DR-10 | Judge the result by a pre / post question set, not by how much students liked it: interactive VR has raised enjoyment without raising scores in a high-school sample | Cellverse (R5 CL-24); R5 recommendation 1 | High |

### Q2 Platform facts: Quest 3S, Meta Quest Browser, WebXR, three.js r165

- Answer: everything a hands-on lesson needs is available to a web page on this headset WITHOUT a flag: two tracked
  controllers with analog trigger and grip, thumbstick and face buttons, a simple vibration pulse per controller, optical
  hand tracking with 25 joints per hand and pinch-as-select, and colour passthrough through an `immersive-ar` session.
  Room planes, anchors, hit testing, room mesh and depth-based occlusion also exist but need a room scan and/or a per-site
  permission; body tracking is behind `chrome://flags` and is therefore not usable in a class. What is NOT available or
  not documented: haptics for bare hands (none), a waveform or frequency haptics API in WebXR (not found), a published
  frame cost for passthrough or for hand tracking in the Browser (not found), switching between VR and passthrough inside
  one session other than by drawing an opaque backdrop (the session mode is fixed at creation).
- Versions on the access date (2026-12-11): Meta Quest Browser **157.0** ("Updated to Chromium Milestone 157", 18 Nov
  2026; 156.0 of 13 Nov 2026 "added WebGPU in WebXR"). Source: https://developers.meta.com/horizon/release-notes/web/
  (page lists 146.0 of 20 Apr 2026 to 157.0 only; older notes are on per-version pages). W3C: WebXR Device API, Candidate
  Recommendation Draft 4 Dec 2026 (https://www.w3.org/TR/webxr/); WebXR Hand Input Module Level 1, Working Draft 29 Oct
  2026 (https://www.w3.org/TR/webxr-hand-input-1/); WebXR Gamepads Module Level 1, Working Draft 7 Jul 2025
  (https://www.w3.org/TR/webxr-gamepads-module-1/); WebXR Augmented Reality Module Level 1, Candidate Recommendation Draft
  25 Apr 2025 (https://www.w3.org/TR/webxr-ar-module-1/). three.js **r165** source read from
  `https://raw.githubusercontent.com/mrdoob/three.js/r165/...` (the tag this project pins). All accessed 2026-12-11.
- Claim type: documented (specs, Meta pages, three.js source) unless a row says "press", "search extract" or "not found".
  NOTHING in this section was tried on a headset by this agent; every row that matters for the build needs the device
  check named in "Proposed experiments".
- Reading caveat: Meta's two WebXR pages that matter most are thin or stale. "WebXR Hands" has no date, no device list
  and no version; "Mixed Reality Support in Browser" still says passthrough is for "Meta Quest 2 and Meta Quest Pro" and
  never names Quest 3 or 3S. Support on the 3S is therefore established here only indirectly (rows P1, P6).

**A. Controllers (Touch Plus) as seen by a WebXR page**

| # | Fact | Source (accessed 2026-12-11) | Type |
|---|---|---|---|
| C1 | Profile id `meta-quest-touch-plus`, fallbacks `oculus-touch-v3`, `oculus-touch`, `generic-trigger-squeeze-thumbstick`; gamepad mapping `xr-standard`; buttons: [0] trigger, [1] squeeze (grip), [2] unused, [3] thumbstick click, [4] X (left) / A (right), [5] Y / B, [6] thumbrest, [7] menu (left only); axes [2], [3] = thumbstick x, y | WebXR input-profiles registry, https://raw.githubusercontent.com/immersive-web/webxr-input-profiles/main/packages/registry/profiles/meta/meta-quest-touch-plus.json | documented |
| C2 | `xr-standard`: buttons[0] primary trigger is required, buttons[1] primary squeeze optional; placeholders keep array positions; the module defers to the Gamepad API for `value`, `pressed`, `touched` (so trigger and grip are read as analog `value` between 0 and 1 - the range itself is the Gamepad API's, not restated in the module) | W3C WebXR Gamepads Module L1 (WD 7 Jul 2025) | documented; the analog resolution of the Quest grip and trigger in the Browser is NOT documented - device check E-R14-02 |
| C3 | Events: `selectstart` / `select` / `selectend` for the primary action (trigger); `squeezestart` / `squeeze` / `squeezeend` for the "primary squeeze action", "typically a grip or grabbing gesture". three.js r165 forwards all six to the controller objects | W3C WebXR Device API (CR Draft 4 Dec 2026), sections 10.1 and 12.6; three.js r165 `WebXRManager.js` | documented |
| C4 | three.js r165 assigns input sources to controller slots in ARRIVAL ORDER ("first available slot, not handedness"); a slot can therefore be the other hand after a reconnect. `WebXRController` reads `linearVelocity` / `angularVelocity` of the grip pose when the browser provides them (useful for a throw or a "pump your arm" measure) | three.js r165 `WebXRManager.js`, `WebXRController.js` | documented (source) |
| C5 | Haptics: `gamepad.hapticActuators[0].pulse(value, duration)`; value "generally ... between 0.0 ... and 1.0", duration in milliseconds, "Repeated calls to pulse() override the previous calls". MDN marks it Deprecated and Non-standard ("does not appear to be defined in any specification"); no maximum duration, no frequency or waveform parameter. The project already calls it (`src/core/haptics.js:45-59`) | MDN, https://developer.mozilla.org/en-US/docs/Web/API/GamepadHapticActuator/pulse (modified 2026-12-07) | documented |
| C6 | The Quest Browser implements `pulse` and it is "widely use[d] by WebXR experiences", which is why it was not removed from the Gamepad work; reports exist of haptics routed to the wrong controller in one Browser build. This project's own vibration check on the headset (DC-004 in `docs/agent/DEVICE_CHECKS.md`) is still "pending", so even the existing click pulse is unverified on the device | W3C public-webapps-github archive (Rik Cabanier, Dec 2023) and a Meta developer feedback report - both seen as search extracts only; DEVICE_CHECKS.md read 2026-12-12 | search extract |
| C7 | The WebXR Gamepads Module says nothing about haptics; `Gamepad.vibrationActuator.playEffect('dual-rumble', ...)` is the standard-track API for ordinary gamepads; whether Quest controllers expose it in WebXR was not found | W3C WebXR Gamepads Module L1; MDN GamepadHapticActuator (modified 2026-12-08) | documented / not found |

Consequences (opinion): (1) an analog squeeze mechanic (M-04 pump, M-15 balloon pressure) is inside the documented API;
its feel depends on the real analog curve of the grip, which only the headset can show. (2) A "heartbeat in the hand"
(M-02) can only be built from timed `pulse` calls of varying intensity and length: two short pulses per beat (lub, dub).
No source states the shortest pulse the Touch Plus actuator renders; treat 10-20 ms as untested. (3) Pulses for bare hands
do not exist: any mechanic whose main feedback is haptic needs controllers.

**B. Hand tracking**

| # | Fact | Source (accessed 2026-12-11) | Type |
|---|---|---|---|
| H1 | Feature descriptor `"hand-tracking"`; 25 joints per hand (wrist; thumb x4; four fingers x5, e.g. `index-finger-tip`); optional `handTracking.frequencyHint` `"default"` / `"high"` that the browser may ignore; the browser "must ask for explicit consent" at session creation; hands must carry the `generic-hand-select` profile; a pinch "may indicate both a select and squeeze event" | W3C WebXR Hand Input Module L1 (WD 29 Oct 2026) | documented |
| H2 | Quest Browser: "Hands will appear as an XRInputSource alongside controllers"; the target ray is an emulated ray matching the system's pointing ray; a regular pinch is a button press in an emulated Gamepad (so it produces `select`); palm pinch is reserved: on the LEFT hand it "is equivalent to pressing the menu button", which takes the user out of the WebXR session | Meta, "WebXR Hands", https://developers.meta.com/horizon/documentation/web/webxr-hands/ (no date on page) | documented |
| H3 | Whether a hand on Quest emits `squeeze` at all: not documented. The registry profile `generic-hand` has a trigger only; `generic-hand-select-grasp` adds a grasp button | sibling R5 Q1 item 2 (registry JSON read 2026-11-22); spec H1 | not found - assume NO squeeze for hands until tested |
| H4 | three.js r165: `renderer.xr.getHand(i)` returns a group with lazily created joints and `inputState.pinching`; it fires its own `pinchstart` when thumb tip and index tip are 1.5 cm apart or less and `pinchend` above 2.5 cm; joints get `jointRadius`; the per-frame update allocates an iterator and the browser allocates pose objects. The r165 session buttons do NOT request `hand-tracking` by default (defaults read today: `local-floor`, `bounded-floor`, `layers`); this project's own request (`src/core/xr.js:170`) has the same three, so hands are off until the feature is added | three.js r165 `WebXRController.js`, `XRButton.js`; project source | documented (source) |
| H5 | The r165 hand-model helpers load their meshes from a public CDN by default, which breaks this project's "all assets bundled locally" rule unless the path is overridden | sibling R5 Q1 item 3 (source read 2026-11-22; not re-read today) | documented, second hand |
| H6 | Hands and controllers together: Browser 31.4 (20 Feb 2024) "WebXR: Add support for simultaneous hands and controllers" | https://developers.meta.com/horizon/downloads/package/browser/31.4/ | documented |
| H7 | "WebXR Multimodal Input: if hands are enabled in WebXR, you can now get one hand and one controller ... the non-primary inputs can now be tracked in the session's trackedSources attribute" | Meta Browser release notes, seen ONLY as a search extract that gave three different version numbers (34.1, 34.4, 36.5); the 34.4 page read today does not contain it | search extract; version unverifiable |
| H8 | The WebXR core spec now defines a "tracked input source" (one that "does not support a primary action", meant "to provide pose data") and a `tracked-sources` feature; three.js r165 has no code for `trackedSources` | W3C WebXR Device API (CR Draft 4 Dec 2026) section 10.1; three.js r165 `WebXRManager.js` | documented |
| H9 | Accuracy and rate: Quest 3 hand tracking measured with a robot at 1.73 cm mean position error, 1.11 cm jitter, latency 14-221 ms (Godden et al. 2025, IEEE TVCG); default tracking rate about 30 Hz | sibling R5 Q1 items 5-6 (accessed 2026-11-22; not re-read today) | measured, second hand; no Quest 3S or child-hand measurement found |
| H10 | Documented failure conditions: hands outside the camera volume ("resting by the thighs") are lost; "If significant portions of the hand are obscured, the virtual representation of the hand will disappear"; hand-over-hand overlap; "Insufficient lighting reduces hand tracking accuracy"; fast motion; "long sleeves", large rings, nail polish and "diverse hand sizes and shapes"; advice: "using a controller can serve as a reliable fallback option" | Meta design, https://developers.meta.com/horizon/design/hands-limitations-mitigations/ (updated 2026-09-14) | documented |
| H11 | Quest 3S hardware: no depth projector; two infrared flood LEDs, reported to give "better low-light head and hand tracking" than Quest 3 | UploadVR, Quest 3S specs, 15 Oct 2024, https://www.uploadvr.com/quest-3s-specs/ | press |
| H12 | Per-site permission: the Browser lets the user "allow or block individual websites' access to your hand and body tracking or spatial data"; hand pose and estimated hand size are shared with a site that requests hand tracking | Meta help 1406582186767703, https://www.meta.com/help/quest/1406582186767703/ - page body NOT readable; text from a search extract | search extract |
| H13 | System setting: hand tracking and automatic switching between hands and controllers are headset settings; whether they are ON by default on a freshly set-up Quest 3S was not found (one old press article says auto-switch is on once hand tracking is enabled) | search extracts only (UploadVR; Meta Unity docs) | not found - teacher checklist item |

Reliability in one paragraph (opinion from H2, H9, H10, R5 CL-06): pinch-to-select on large, well separated targets is
workable; anything that needs a fingertip within a centimetre, two hands close together, hands below the desk edge or
behind the body is not. Two classroom-specific hazards are documented: the left palm pinch leaves the lesson (H2), and a
session that asks for hands shows a permission notice on first use of each headset (H1, H12). Evolver's public sessions
lost hand tracking for a visitor (R5 CL-06). No source measures hand tracking with 13-15-year-olds' hands.

**C. Passthrough (mixed reality) from a web page**

| # | Fact | Source (accessed 2026-12-11) | Type |
|---|---|---|---|
| P1 | Passthrough is an `"immersive-ar"` session: `navigator.xr.isSessionSupported('immersive-ar')`, then `requestSession('immersive-ar')`. Meta's page names Quest 2 (greyscale) and Quest Pro (colour) only | Meta, "Mixed Reality Support in Browser", https://developers.meta.com/horizon/documentation/web/webxr-mixed-reality/ (no date) | documented; Quest 3S not named on the page |
| P2 | The page cannot read camera pixels: implementations "MUST NOT expose camera images to the content"; Meta: passthrough pixels cannot be read, draw with transparent pixels and "don't clear with an opaque color" | W3C WebXR AR Module (CRD 25 Apr 2025); Meta page P1 | documented |
| P3 | Blend mode on a passthrough headset is `alpha-blend`; a base layer without an alpha channel "will result in the real-world environment being completely obscured", and the browser may then suspend real-world compositing. So ONE `immersive-ar` session can show a fully virtual scene simply by drawing opaque pixels everywhere | W3C WebXR AR Module | documented |
| P4 | Only one immersive session can exist at a time and its mode is fixed at creation; a new `requestSession` is allowed only with transient user activation (or at web-app launch). No text was found that lets a `select` inside a session count as that activation | W3C WebXR Device API sections 1.2, 13.5.1 (CR Draft 4 Dec 2026) | documented; the activation question is "not found" |
| P5 | three.js r165: `XRButton` asks for `immersive-ar` first and falls back to `immersive-vr`, with optional features `local-floor`, `bounded-floor`, `layers`; `renderer.xr.getEnvironmentBlendMode()` exposes the mode; `ARButton` also exists | three.js r165 `examples/jsm/webxr/XRButton.js`, `WebXRManager.js` | documented (source) |
| P6 | Quest 3 and 3S run WebXR mixed-reality sessions in the Browser: since Horizon Browser 40.4 WebXR hit testing uses the Depth API "on Quest 3 and Quest 3S". Supporting, from Meta: the Browser reports a Quest 3S with the same device token as a Quest 3 (`Quest 3`), and Meta's own mixed-reality web showcase asks only for a "Meta Quest headset with passthrough support" | UploadVR, 10 Oct 2025, https://uploadvr.com/quest-browser-depth-api-webxr-hit-testing-instant-placement ; Meta browser specs, https://developers.meta.com/horizon/documentation/web/browser-specs/ (updated 2026-07-21); Meta Sneaker Builder sample page (updated 2026-05-10) | press plus two indirect Meta statements; no Meta page read says "immersive-ar on Quest 3S" in those words - device check E-R14-03 |
| P7 | Quest 3S passthrough is full colour (reported 4 MP, 18 pixels per degree); the headset has an action button that toggles passthrough at system level | UploadVR, Quest 3S specs, 15 Oct 2024 | press |
| P8 | Frame cost of passthrough for a WebXR page: no figure published. Meta describes passthrough as composited by the system after the app has rendered | Meta developer blog (GDC Quest 3 talk), search extract | not found - measure (E-R14-03) |

Can one page offer both VR and passthrough? Yes, in two ways (opinion from P3-P5). (a) Two entry buttons, one per
mode: simple, but changing mode mid-lesson means ending the session, falling back to the 2D browser page and pressing
again - not acceptable inside a 12-15 minute lesson. (b) One `immersive-ar` session for the whole lesson: draw an opaque
backdrop sphere when the scene is "VR", fade its alpha to let the classroom through for a mixed-reality moment (M-21).
This is plain alpha blending and needs no API beyond P1-P3. Its unknowns are all device questions: the cost of
compositing while the backdrop is opaque, whether the renderer's clear colour and fog rules (`PERF_BUDGET.md`) survive a
transparent clear, whether the Stationary boundary is drawn differently in a passthrough session, and how a classroom full
of moving neighbours looks behind the model.

**D. Scene understanding, depth, body**

| # | Feature | Descriptor / API | State in Quest Browser | Needs | Source (accessed 2026-12-11) |
|---|---|---|---|---|---|
| S1 | Plane detection | `plane-detection`; `detectedPlanes`; `session.initiateRoomCapture()` (once per session) | Supported; planes are "always horizontal or vertical rectangles"; wait 2-3 s for the list | A room set-up stored on the headset; "The browser asks the user for access to space setup information" | Meta "Mixed Reality Support in Browser"; three.js r165 dispatches `planesdetected` |
| S2 | Anchors, persistent anchors | `createAnchor`, `requestPersistentHandle`, `restorePersistentAnchor` | Supported; "A site can currently only create 8 persistent anchors"; lost in private mode | - | Meta page as S1 |
| S3 | Hit test | `hit-test` | Supported; on Quest 3 / 3S uses depth frames since Browser 40.4, range about 5 m, no room scan | Passthrough session | UploadVR 10 Oct 2025 (press) |
| S4 | Mesh detection | `mesh-detection` | "only available on Quest 3 and Quest 3S" | Room scan; spatial-data permission | Meta help 1406582186767703 (search extract) |
| S5 | Depth sensing / occlusion | `depth-sensing` | "Depth data is only available on Meta Quest 3 and Quest 3S"; three.js r165 has `WebXRDepthSensing` and `getDepthSensingMesh()` | Spatial-data permission | Meta help (search extract); three.js r165 `WebXRManager.js` |
| S6 | Body tracking | `body-tracking` (community-group draft, `XRFrame.body`) | Experimental: reported to need the "WebXR Experiments" flag; Browser 154.0 (13 Oct 2026) "Added a high-fidelity body tracking flag in chrome://flags" | A flag set by hand on every headset | https://developers.meta.com/horizon/downloads/package/browser/154.0/ ; flag requirement from developer-forum reports (search extract) |
| S7 | Camera frames | - | Not available to an `immersive-ar` page (P2); a forum report says a camera-access request was rejected | - | search extract |

What a seated classroom lesson needs from this table (opinion): nothing. A heart or a body "standing in the classroom"
(M-21) can be placed at a fixed offset in front of the seated student in `local-floor` space, exactly as panels are
placed now; planes, meshes and anchors only matter if content must sit ON a real desk, and they bring a room scan and a
permission prompt per headset. Occlusion by real hands or desks (S5) would be the one visible gain, at the price of a
permission prompt and an untested frame cost.

**E. Flags and prompts, in one list**

- Needs a flag (do not plan on it): body tracking (S6); experimental WebGPU features (release notes 146.0-154.1).
- Needs a prompt or stored permission per headset and per site: hand tracking (H1, H12); spatial data for planes, mesh
  and depth (S1, S4, S5). The WebXR spec recommends that consent "persist until the browsing context has ended" and
  says a browser that needs consent mid-session "MUST shut down the session" first (sections 13.2.4, 13.3). Whether the
  Quest Browser remembers the answer across restarts on a shared headset: not found - device check E-R14-01.
- Needs nothing beyond what the lesson already asks: both controllers, grip and analog values, thumbstick, face buttons,
  `pulse` haptics, and (expected, press-level evidence for the 3S) an `immersive-ar` session.

### Q3 Exemplars (all second-hand)

- Answer: the hands-on titles that people praise use very few verbs - reach, grab, put (with a snap), squeeze, pull or
  push a constrained handle, press - and they let the physical act advance the story instead of a "next" button. Their
  makers say the same three things about getting novices going: strip the controls down, make objects simpler than real
  ones, and test every week with people who have never worn a headset. Published learning data are rare: of the titles
  below only the surgical trainer (adults), Prisms (school maths), Cellverse (R5), the zSpace heart lesson (R5), MEteor
  (Q1) and one sixth-grade comparison of hands and controllers report measured outcomes. Session lengths that are
  documented cluster at 10-30 minutes.
- EVERY ROW IS SECOND-HAND. This agent played nothing and watched nothing. "Seen as": T = maker's or store page,
  D = maker's developer article, R = press or review, S = study, X = search extract only (page not read). Rows from R5
  are not re-described; see R5 Q1 and Q6. Accessed 2026-12-11/12.
- Claim type: documented (per row, at the level stated); opinion for "what to take".

| # | Title (maker, year) | Platform | What the hands do (verbs) | Onboarding as documented | Session length | Published learning / engagement data | Seen as | Source |
|---|---|---|---|---|---|---|---|---|
| X1 | Job Simulator (Owlchemy Labs) | PC VR, Quest | Reach, grab, put, snap parts ("snap the tires on and off"), eat an item to exit ("Exit Burrito"); in the sequel, wave to start a conversation | Not described step by step on the pages read. Stated principles: "reducing interaction abstractions" (no button vocabulary), simplified objects that "communicate the possibilities of play", playtests "twice a week" with "users who have never tried VR before", state shown by visible and audible feedback ("if it's not clear to players, it's not accessible") | not found | none found | D | https://developers.meta.com/horizon/blog/developer-perspectives-job-simulator (22 Feb 2017); https://developers.meta.com/horizon/blog/owlchemy-labs-case-study-lessons-learned-from-job-to-vacation/ (23 Apr 2019) |
| X2 | First Hand (Meta, 2022) - the official hand-tracking demo | Quest, bare hands | Touch buttons and virtual panels directly, flip switches, pull levers, grab small, large, constrained and two-handed objects, squeeze ("crush a rock by squeezing it hard enough"), assemble gloves by placing parts in snap zones | "Creating prompts to guide the player" worked well; placing a part in a snap zone is what moves the sequence on; touch limiting stops a finger passing through a button; distance grab is a cone that "selects the best candidate item" | not stated | none | D | https://developers.meta.com/horizon/blog/introducing-first-hand/ (2 Aug 2022) |
| X3 | First Encounters (Meta) - mixed-reality introduction | Quest 3 (pre-installed) | Scan the room, then catch or shoot creatures that come through the real walls; score against a timer | The app waits for a room scan before it starts | not found | none | X | https://www.meta.com/experiences/first-encounters/6236169136472090/ ; whether it runs on the 3S was not confirmed |
| X4 | Stanford Virtual Heart (R5 Q1 row 4) | VR headset | Hold, rotate and open a heart; teleport inside | not documented | not stated | adoption only; no learning data; offered from age 13 | T, R (R5 CL-08) | R5 |
| X5 | Osso VR (surgical procedure trainer) | VR headset with tracked controllers (model not checked) | Carry out the steps of an operation on virtual instruments (one study's authors call it a "hands-on" training platform, per a search extract; exact verbs not found) | not documented | not stated | Randomised: 20 novice medical students, VR vs a passive technique guide before nailing a model tibia: steps done correctly 63% vs 25% (p < 0.002), global score 17.5 vs 7.5; the abstract does not name the product (press does). ADULTS | S | Blumstein et al. 2020, J Surg Educ 77(4):969-977, PMID 32035854 (abstract via NCBI efetch) |
| X6 | FundamentalVR "Fundamental Surgery" | Headset plus force-feedback arms | Hold real-shaped instrument handles that push back (maker's claim: full kinesthetic haptics) | not found | not found | no independent validation found in this search | X | trade press only |
| X7 | MEL VR Science Simulations (MEL Science) | Mobile VR, standalone headsets | Fly into a pencil or a diamond to atom scale; "build an atom ... with their hands and/or a guiding tool"; zoom molecules | A teacher mode guides the class | "short" lessons; minutes not found | one study with 43 undergraduates (not read) | T, X | https://melscience.com/vr/ ; launch coverage 2017 |
| X8 | Labster (virtual labs; desktop and headset) | Desktop, headset | Operate lab equipment in a scenario; hand verbs in the headset version not found | not found | not found | Same lab on a headset vs desktop: more presence, less learning (R5 CL-19, numbers unverified); enactment after VR helped high-school students (Q1 d) | S (R5) | R5 Q5 |
| X9 | Prisms VR (school mathematics and science) | VR headset (model not checked) | Not found on the pages read; the evaluator describes modules that introduce a topic inside a motivating scenario | not found | about three days of instruction between the two tests of the trial (press) | Randomised trial by WestEd (report 2023): the Prisms group outperformed business-as-usual on a researcher-developed test of exponential functions; 514 students in Ohio per press; effect size not read | S (report page), X | https://www.wested.org/resource/algebra-and-immersive-vr-prisms-project/ |
| X10 | HoloLAB Champions (Schell Games) | Room-scale VR (headset not checked) | Pour, weigh, measure and titrate against a score for accuracy and speed, in a game-show frame | not found | pilot use: median 120 minutes over several sittings | Pilots with 54 and 70 students showed feasibility and engagement; no learning results found | X | https://ies.ed.gov/use-work/awards/hololab-champions-immersive-reality-chemistry-game |
| X11 | Cellverse (R5 Q6) | PC VR plus tablet partner | Point-and-move, sample with a clipboard tool; partner navigates | - | 25 minutes | 153 high-school students: no knowledge gain; 111 of 113 felt present (R5 CL-24) | S (R5) | R5 |
| X12 | The Body VR (R5 Q1 row 1) | PC VR, Quest page | Nothing: a narrated ride | - | about 12 minutes | lesson of this kind lost to slides (R5 CL-17) | T, S (R5) | R5 |
| X13 | InMind VR / InCell VR (Nival; InCell 2015 per R5) | PC VR with a non-VR mode (InMind); Cardboard and PC (InCell, R5) | No hands: hold the gaze on highlighted neurons along a short guided route (InMind); a race along microtubules (InCell, R5; its steering input was not checked) | none needed | a few minutes; replay for a better score | none; InCell reviewed as "limited learning potential" (R5 Q6) | X, R (R5) | https://store.steampowered.com/app/343740 |
| X14 | Endovascular / PCI simulators (Mentice VIST and similar) | Desk unit with a haptic port and a screen | Insert REAL guidewires and catheters into the port, push, pull and twist them, inject contrast, inflate a balloon, deploy a stent, all while watching a simulated X-ray picture on a monitor; resistance is felt, and wrong handling is penalised | taught by an instructor | case-based | improved wire and catheter handling in novices in several studies (not read individually) | X | PubMed 15622364; PMC1856536 (search extracts) |
| X15 | Sixth-grade science simulations, hands vs controllers (Saran 2025) | Quest 3 | Pinch in mid-air (hands group) or press the trigger (controller group) to operate solar-system, circuit and force tasks | not described | 3 x 10 minutes | Randomised, 54 pupils aged 11-12: presence 108.56 vs 108.59 (p = 0.99); teacher-rated interaction performance 20.26 vs 21.30 (p = 0.20): no difference; single rater, one private school | S | PeerJ Comput Sci 11:e3168, PMC12453734 (XML via NCBI efetch, first half) |
| X16 | Project Flowerbed (Meta, 2023) - WebXR showcase | Quest Browser | Plant, water, take a photo with the trigger as shutter, grab and inspect the printed photo; controllers only (hand poses are driven by trigger and grip) | a "new-user experience" built from 3D panels; steps not described | open-ended | none; engineering facts: three.js (Meta fork with multiview), 72 fps target, instancing, KTX2, opaque foliage instead of alpha blending | D | https://developers.meta.com/horizon/blog/project-flowerbed-a-webxr-case-study/ (23 Feb 2023); https://github.com/meta-quest/ProjectFlowerbed |
| X17 | WebXR First Steps (Meta tutorial, updated 21 Oct 2026) | Quest Browser | Aim and shoot targets, score, with sound and vibration | - | - | none; it uses this project's own stack: three.js, IWER emulator, webpack, GitHub Pages | D | https://developers.meta.com/horizon/documentation/web/webxr-first-steps/ |
| X18 | Sneaker Builder (Meta WebXR showcase, page updated 10 May 2026) | Quest Browser, mixed reality | Grab and scale a shoe floating in the real room with the trigger; pick parts and colours on spatial panels with a ray | a "Customize in MR" button | - | none; shows a passthrough WebXR page with grab on three.js | D | https://developers.meta.com/horizon/documentation/web/web-sample-sneaker-builder |
| X19 | three.js r165 hand-input examples (`webxr_vr_handinput_profiles`, `webxr_vr_handinput_pointerclick`) | Any WebXR browser with hands | Show jointed hand models; point and pinch to click (other hand examples in the folder were not checked) | - | - | none; proves joints and pinch events in the library version this project pins | source (read for sibling R5 Q1 item 3; not re-read today) | https://raw.githubusercontent.com/mrdoob/three.js/r165/examples/ |
| X20 | Understanding Heart Attack (R5 Q1 row 21) | Quest, mixed reality | Rotate, zoom, select labels; "controllers or hands" per a store tracker | - | clips of 1-5 minutes | none | T (R5 CL-03) | R5 |
| X21 | Lifesaver (an "immersive, interactive game" built on a filmed cardiac arrest) | Handheld tablet in the trial | Perform simulated chest compressions "by moving their device up and down" during the filmed scenario | - | - | Randomised, 81 pupils in 3 UK schools: alone it matched face-to-face training on several CPR elements; best when combined (Q8) | S | Yeung et al. 2017, Resuscitation 120:138-145, PMID 28974344 |

What the real catheter gesture is (for M-14 and M-15; documented at the level shown, wording for students needs
biomedical-content-expert): in training simulators the operator handles real wires at the patient's skin, far from the
heart, and steers by pushing, pulling and twisting a thin wire between the fingers or with a small clamp ("torque
device") fixed on the wire, eyes on an X-ray screen (X14; a patent text describes fingertip spinning as hard to learn).
The balloon is filled through a hand-held inflation device with a pressure gauge; one review reports deployment pressures
of 14-16 atmospheres for direct stenting (search extract; not for student text until reviewed). So the true verbs are
push, twist, watch the screen, turn up the pressure and hold - small hand movements with a remote effect. A mechanic in
which the student flies a wire through the artery by pointing would misrepresent the procedure; a wire pushed and twisted
at the hand with the result seen at a distance is true to it.

What to take from the exemplars (opinion): (1) three or four verbs for the whole lesson; (2) a physical placement
completes a step; (3) objects are simplified, large and forgiving; (4) controllers can carry "hands" convincingly (X16,
X18) and at ages 11-12 worked as well as bare hands (X15); (5) prompts at the place of action, not on a side panel;
(6) test with first-time users weekly - the owner's own headset sessions with children are that test.

Not found: the onboarding sequence of Job Simulator in a primary text; any learning study of a hands-on Quest store
title for ages 13-15 on the body or the heart; session-length data for First Hand or First Encounters; an independent
validation of the haptic surgical trainers.

### Q4 Comfort and safety of reach and grab, seated, ages 13-15

- Answer: seated reach-and-grab is the SAFER form of hands-on VR (an expert review of posture puts safety, comfort and
  accessibility on the seated side, with the warning that sitting "could feel more passive"), and at ages 11-12 bare
  hands and controllers worked equally well in class. The
  limits that matter are four. (1) No readable reach table for 13-15-year-olds was found; design to a small adult's
  reach and bring objects to the hand instead of making students reach. (2) Arms tire when held up: work happens at
  chest height or lower, in short bursts, with a toggle grip for anything held long. (3) Emergency-department data say
  the typical VR injury of 6-18-year-olds is to the HAND and the face: it is hitting things, so spacing and a ban on
  fast or wide gestures matter more than in the ray-only lesson. (4) Holding an object 30-40 cm from the eyes to study
  it conflicts with the focus guidance already adopted in R4 (nothing inspected for long nearer than 0.5 m).
- Builds on R4 Q5 (age rules, lens spacing), R4 Q8 (reach and target sizes), R4 Q9 (boundary, chairs, hygiene); those
  findings are cited, not repeated.
- Claim type: documented and measured as marked; the envelope numbers at the end are opinion.

Evidence:

1. **Reach of 13-15-year-olds: not found in readable form.** Searched: Pheasant's "Bodyspace" school-age tables, the
   US children's surveys of 1975 and 1977 (Snyder et al.: the 1975 report on the NIST site ends at age 13 and lists no
   reach measure; the 1977 report to age 18 is a PDF that could not be read here), the
   European report CEN/TR 17698 (a guide to sources, no data), WHO height tables (PDF not readable here). What exists:
   a Malaysian survey that measured "arm reach forward" on 41 school students aged 13-17 (Dawal et al. 2012, Int J Occup
   Saf Ergon 18(4):461-472, doi:10.1080/10803548.2012.11076953; abstract via OpenAlex; table not readable), and a
   Mongolian national body-measurement study of schoolchildren reported in the press (63 measures; report not found).
   Nearest readable anchor, ADULTS: forward grip reach, measured from the back of the shoulder to the centre of a gripped
   rod, 5th percentile 570 mm (Japanese women) and 580 mm (Hong Kong women), 50th percentile 620-635 mm. Source:
   https://personal.cityu.edu.hk/meachan/online%20anthropometry/chapter2/Ch2-34_36.htm (accessed 2026-12-12; a course
   page that does not name its survey). A small 13-year-old is shorter than a small adult woman, so her reach is less
   than these figures by an amount this report cannot source. Claim type: documented (adults), not found (age group).
2. **What the platform owner recommends for hands (adults).** Direct touch at 42-46 cm (R4 Q8 item 3). "Avoid
   requiring hands to be held above heart level or excessive reaching"; "Extended use of hands, especially with arms
   held above the heart, can lead to user fatigue"; "Incorporate rest periods" and "Let users progress at their own
   speed"; no gestures closer than 10 cm to the headset. Source: Meta design, hands best practices,
   https://developers.meta.com/horizon/design/hands-best-practices/ (updated 2026-09-14, accessed 2026-12-12). Documented.
   Hands "resting by the thighs" leave the tracking volume (Q2 H10): for a seated student, below the desk edge is lost.
3. **Arm fatigue research.** Models exist that predict shoulder fatigue from arm pose over time (Hincapie-Ramos et al.
   2014 "Consumed Endurance", CHI; Jang et al. 2017, CHI; "NICER", ACM TOG 2024, https://arxiv.org/abs/2406.08875v1).
   Only bibliographic records and one abstract were seen; no numeric limit for adolescents was found. Claim type:
   documented that the effect is real and modelled; numbers not found.
4. **Grip fatigue.** Meta's game guidance: "consider a toggle to grip option to alleviate hand fatigue"; give players a
   relaxed, untimed place to practise picking things up; make dropped items easy to get back. Source:
   https://developers.meta.com/horizon/resources/seven-design-decisions/ (updated 2026-05-11, accessed 2026-12-12).
5. **Injuries.** US emergency-department sample (NEISS) 2013-2021: VR-related visits rose from an estimated 125 in 2017
   to 1,336 in 2021; fractures 30.3%, lacerations 18.6%, contusions 13.9%; for ages 6-18 the body parts hurt most often
   were the hand (22.3%) and the face (12.8%). Source: Cucher, Kovacs, Clark and Hu 2023, Injury 54(5):1396-1399, PMID
   36803922 (abstract via NCBI efetch, 2026-12-12). Measured; mechanisms are not in the abstract; consumer home use, not
   seated classes.
6. **Seated versus standing.** Zielasko and Riecke 2021 (Computers 10(6):73; expert assessment refined in a workshop and
   checked with a survey of 61 VR experts; https://www.mdpi.com/2073-431X/10/6/73, first 100,000 characters read
   2026-12-12): "Sitting is undoubtedly safer than standing while using VR"; sitting produces "less fatigue, discomfort,
   and leg swelling"; seated interfaces are "more accessible"; but "simply sitting down does not prevent users from
   getting sick" (the seated advantage for sickness was a trend, not significant) and "sitting could feel more passive
   than standing" - engagement comes from embodied interaction, which is exactly what a hands-on seated design adds.
   (Corrected in the REFUTE pass 2026-12-12: an earlier wording from a citing paper said "less cybersickness".)
   Documented, expert judgement, ADULTS. Meta: "Expect that approximately half of players will play sitting
   down" and offer "a quick way to recalibrate the player's height" (source as item 4). Stationary boundary 1 m by 1 m and
   chairs about 1 m apart: R4 Q9 items 1-2 (the spacing is R4's own computation, unverified in a pilot).
7. **Hands or controllers for this age.** 54 sixth-graders (11-12), Quest 3, 30 minutes of science tasks: no
   difference in presence or teacher-rated interaction between pinch and trigger (Q3 X15). The author adds that bare
   hands mean less equipment to maintain and clean. One small study; nothing at 13-15.
8. **Lighting for hand tracking.** "Insufficient lighting reduces hand tracking accuracy"; direct sunlight is a
   problem for the headset (Q2 H10). The Quest 3S has infrared flood lights and is reported to track hands better in
   low light than the Quest 3 (Q2 H11, press). Not found: any test of hand tracking with other students' hands and
   bright windows in the cameras' view.
9. **Shared devices.** Headset hygiene: R4 Q9 item 4 (wipeable silicone face interface; no alcohol on the fabric one).
   New with hands-on: BOTH controllers are handled by every student, and wrist straps are worn. No Meta cleaning text
   specific to controllers was retrieved (not found); treat controllers like the face interface: wipe between groups.
10. **Manufacturer guidance for teens.** Standard accounts from 13; the headset is "not a toy"; adults supervise, keep
    the play area "clear of furniture, pets, and other people" and prompt breaks (R4 Q5 items 1-2; Meta safety pages
    re-seen as search extracts on 2026-12-12).
11. **Focus distance.** R4 Q7 item 6 (Meta: fixate for long only on objects "at least 0.5 meters away"). A heart held in
    the hand sits at 0.3-0.4 m. No study of adolescents inspecting hand-held virtual objects was found.

Proposed envelope for the build (opinion; to be confirmed on the headset with the smallest and the largest student):

| Rule | Value | Why |
|---|---|---|
| Where grab targets appear | 0.30-0.45 m in front of the chest, within 0.25 m left or right of the midline, between desk height and chin height | Items 1, 2; inside the tracking volume; no leaning for a small 13-year-old |
| Fit step | The first grab ("take the ball") records where this student's hand comfortably reaches, and later objects are placed relative to it | Item 1: measure instead of assuming a table |
| Things to study closely | Held in the hand only briefly; "inspect" mode parks the object at 0.5-0.6 m on a stand, turned by small hand movements | Item 11 |
| Arm posture | Nothing asks for a hand above shoulder height, a straight arm, or a hold longer than about 15 s without a toggle; rests happen at the hands-down pose | Items 2-4 |
| Movement style | Slow, small, in front of the body; no swings, throws, punches or arm-pumping; nothing behind or beside the chair | Item 5; neighbours at 1 m |
| Classroom | Desk cleared or pushed forward; chairs at least 1 m apart (R4), preferably 1.2 m once both arms are used; wrist straps on; teacher can see all hands | Items 5, 6, 10 |
| Input | Controllers as the default; bare hands only as an optional mode after a device check | Q2 section B; item 7 |

### Q5 Onboarding to grabbing in under a minute

- Answer: the documented pattern is one verb, taught at the place of action, with success in the first seconds:
  show the hand, show ONE glowing object within easy reach, light it up when the hand is near, accept a squeeze of
  either finger button, attach the object to the hand with a sound and a pulse, then show one glowing place to put it
  and snap it in. No source measured "under a minute" for teenagers; the time is a design target to be checked on the
  headset (experiment E-R14-04).
- Claim type: documented (platform guidance, maker articles), measured (three tutorial studies, ADULTS or online
  players), opinion (the script).

Documented patterns:

| Pattern | Source says | Source (accessed 2026-12-12) |
|---|---|---|
| One core verb first | "aim for one core interaction so users only have to remember one"; "Users can master one motion and feel successful quickly"; gestures "must be taught and memorized"; "forgiving design and in-app gesture reminders" | Meta design, hands best practices (updated 2026-09-14) |
| Help the user find the button | "With a headset on, they can't glance down at their controllers": show a virtual controller or a diagram of the whole controller, or use passthrough | Meta, "Seven Design Decisions" (updated 2026-05-11) |
| A calm practice spot | Teach object interaction in a relaxed, untimed place; toggle grip against fatigue; dropped items return by a "suction or summon" effect | same |
| Which button grabs | Meta's convention: "the index trigger for smaller objects or the middle-finger grip button for bigger objects" | Meta design, grab usage (updated 2026-04-06) |
| Highlight on proximity | Hover feedback on the object (glow) or on the fingers; disambiguation when several objects are close | same |
| Forgiveness | "Add magnetism to make targeting simpler"; hand poses so the hand does not clip through the object; test with "various hand sizes and shapes" | Meta design, grab best practices (updated 2026-09-14) |
| Feedback replaces touch | "use distinct audio cues and visual highlights" when a target is engaged; for bare hands sound and light "compensate for the lack of physical touch" | same; hands best practices |
| Snap zones | Snap targets for drop zones; placing a part moves the sequence on | Meta, First Hand article (2 Aug 2022); sibling R5 Q2 item 3 |
| Distance grab | A cone from the hand that picks the best candidate; "DON'T: Rely only on distance grab" | First Hand article; grab best practices |
| Prompts where the action is | "Creating prompts to guide the player" worked well; avoid text locked in the periphery; add voice with subtitles | First Hand article; "Seven Design Decisions" |
| Show the gesture | Demonstrate with an animation, a video or a mirror; say "pinch", not "tap" | "Seven Design Decisions" |
| Constrained handles | Levers and sliders move on one axis only (sibling R5 Q2 item 1) | Meta design, grab usage |

Measured studies of tutorials:

| Study | Finding | Read as |
|---|---|---|
| Frommel, Fahlbusch, Brich and Weber 2017, CHI PLAY, pp. 367-375 (39 adults) | A tutorial that appears in context, when the action is needed, gave more positive emotion and motivation than an instruction screen; performance and immersion did not differ | summary of the abstract |
| Kao, Magana and Mousas 2021, Proc ACM HCI 5 (CHI PLAY), art. 234 (four studies, four VR games, adults) | Text only vs text with a controller diagram vs tooltips attached to the player's virtual controllers: which is best "depends greatly on game type"; in one shooter the attached tooltips gave better learnability of the controls than text | summary of the abstract |
| Andersen et al. 2012, CHI, pp. 59-68 (more than 45,000 online players, three games) | Tutorials raised play time by up to 29% in the most complex game and did nothing significant in the two simpler ones: mechanics that can be found by trying need no tutorial | summary of the abstract |
| Miguel-Alonso et al. 2024 (Q1 f) | A controls tutorial before a VR lesson improved satisfaction and understanding in 86 first-time users | summary of the abstract |

Common failures (documented at the level shown):

- The user cannot find the button without seeing the controller (Meta, above). In a small pilot with children and
  seniors one participant took the controller off and tried to use a bare hand, and one put a hand through the tracking
  ring (Equal Entry pilot, search extract; old ring controllers).
- Users push the controller against the object instead of pressing, and drop what they hold (adult usability study,
  arXiv 2602.10618, search extract).
- Younger children operate the trigger unreliably in rapid tasks; one children's game therefore mapped BOTH trigger and
  grip to the same action (MDPI Multimodal Technol Interact 9(9):96, 2025, search extract).
- The grabbed object hangs away from the hand at an odd angle when it is attached to the pointing ray instead of the
  grip (sibling R5 Q0, measured in that project's code).
- Bare hands: the left palm pinch leaves the lesson; hands drop out below the desk or when one covers the other;
  gestures are done differently by different users (Q2 H2, H10).
- three.js r165 hands the first-connected controller the first slot, so "left" and "right" can swap after a reconnect
  (Q2 C4).

A 45-60 second script that follows these patterns (opinion):

1. The world is calm; the student sees two gloves that follow the controllers, and a picture of the controller with the
   two finger buttons lit (5 s).
2. A softly glowing ball floats 35 cm in front of the chest. Voice and one caption line: "Take it." The ball brightens
   when a glove is within about 10 cm; a squeeze of EITHER finger button takes it; click sound and a short pulse (10-15 s).
3. A ring appears beside it: "Put it here." Releasing within the ring snaps the ball in; chime (10 s). This also records
   the student's comfortable reach (Q4).
4. The same two verbs on the first real object: the heart is taken from the glass body (the lesson has begun; no
   separate tutorial room).
5. If nothing happens for 8 s, the glove of the idle hand shows the squeeze as an animation; the third hint offers the
   ray-and-press fallback so that no student is stuck.

### Q6 Inquiry and sandbox mechanics

- Answer: letting students change a variable and watch the consequence is one of the better supported ideas in science
  teaching, on two conditions that the evidence states plainly. First, GUIDED: left alone with a sandbox, students learn
  less than from direct teaching (d = -0.38), and with guidance more (d = 0.30 to 0.50). Second, COMMITTED: a student who
  predicts the outcome first learns from the surprise; a student who only watches a striking demonstration understands it
  no better than one who never saw it. The best-known simulation project builds the guidance into the simulation itself
  (few controls, visible cause and effect, limits on what can be done) and adds short written prompts. For this lesson
  that means small sandboxes of ONE variable each, entered with a prediction and closed with a recorded result, inside
  the teacher's five-step order. The documented risk is not "new misconceptions appear" (no review was found that
  shows this) but that old ones survive and that a model is read literally; the twin experiment (M-06) carries a
  specific version of that risk: reading risk as fate.
- Claim type: measured (meta-analyses and studies, mostly outside VR), opinion (the application).

Evidence:

1. **Discovery needs help.** Alfieri et al. 2011 (J Educ Psychol 103:1-18, doi:10.1037/a0021017; 164 studies):
   unassisted discovery vs explicit instruction d = -0.38 (95% CI -0.44 to -0.31); enhanced discovery (feedback, worked
   examples, scaffolding, elicited explanations) vs other instruction d = 0.30 (0.23 to 0.36). Abstract via OpenAlex.
2. **How much guidance.** Lazonder and Harmsen 2016 (Rev Educ Res 86:681-718; 72 studies of inquiry learning): guidance
   improved learning activities (d = 0.66), performance success (d = 0.71) and learning outcomes (d = 0.50); too few
   studies to say whether the best amount differs by age. Abstract via OpenAlex.
3. **Simulations in school science.** Smetana and Bell 2012 (Int J Sci Educ 34:1337-1370; 61 studies): simulations
   improved content knowledge and process skills, and "guidance and support from the teacher were critical" (summary).
   D'Angelo et al. 2014 (SRI report for K-12 STEM): simulations with added supports (dynamic representations, feedback,
   metacognitive prompts) beat the same simulations without them, g = 0.49 over 50 effects (summary of the brief; the
   figure for simulation versus none was not retrieved). de Jong, Linn and Zacharia 2013 (Science 340:305-308): physical
   and virtual investigations each have strengths and are best combined (abstract via OpenAlex).
4. **Guidance built into the tool.** The PhET group calls it "implicit scaffolding": affordances, constraints, cueing
   and feedback instead of written directions; in interviews students explored productively "only if" guidance was
   minimal and the simulation itself was well designed; in a large class with no usage instructions students found the
   simulation useful with little or no frustration. Sources: Podolefsky, Moore and Perkins 2013,
   https://arxiv.org/abs/1306.6544v3; Moore, Herzog and Perkins 2013, Chem Educ Res Pract, doi:10.1039/C3RP20157K (summaries, accessed
   2026-12-12). Documented design practice with qualitative evidence, university and school samples.
5. **Prediction first.** Crouch et al. 2004 and Brod 2021 (Q1 d). In VR: one comparative study of a
   predict-observe-explain-evaluate sequence in an immersive environment exists (Educ Inf Technol 2024,
   doi:10.1007/s10639-024-12719-7); its result was not readable here. R5 Q5 listed this as "not found"; it is now "one
   study found, outcome unread".
6. **Misconceptions.** No review was found that documents students acquiring NEW wrong ideas from a simulation's
   simplifications (searched 2026-12-12). What is reported: substantial misconceptions remain after simulation lessons,
   and teachers are advised to state what the model leaves out (summaries). This project already lists the model
   limits to state (R5 E1-E16).
7. **Risk is not fate.** For the format of risk information the only child data found: children of 7-11 judged
   likelihoods more accurately from pie charts than from percentages or proportions (a cross-sectional study, PMC2698821,
   summary); for adults, icon arrays with scattered icons changed risk taking more than numbers. Nothing was found on
   13-15-year-olds or on the "risk factor = certainty" reading. Not found.

What follows for the lesson (opinion):

| Element | Form |
|---|---|
| Size of a sandbox | One variable, two or three settings, an outcome visible within 10-20 s |
| Entry | The student states a prediction by an action (point, choose, place a marker) before the control unlocks |
| Guidance | Built in: only the relevant control is live, the changed thing is highlighted, the result is named in one spoken line |
| Exit | The student records the result (a number or a choice) that the worksheet asks for; the partner or teacher hears the explanation |
| Model honesty | Each sandbox states what is exaggerated (time, size, certainty) on the label strip, as the lesson already does |
| Twin experiment | Show MANY twins (for example 20 small figures per habit set) and how many of them reach a narrowed artery by 65, never one twin with one fate; wording and numbers only from FACTS rows ruled by biomedical-content-expert |

### Q7 The social layer without a server

- Answer: nothing was found that tests paper leaderboards, or casting as a teaching method, in a VR class. The pieces
  with evidence are: a partner outside the headset who holds information the wearer needs (Cellverse, R5), teaching or
  explaining to a peer after the headset lesson (large effects in one adult experiment), games played in groups (more
  learning in a meta-analysis), competition combined with collaboration (best for behavioural outcomes in a
  meta-analysis), and sending children home to teach their parents (a cluster-randomised trial in which four children
  later called the emergency number for a real stroke). Individual public ranking has one long negative classroom study.
  So the server-less social layer with the best support is cooperative: pairs with real roles, a class total, and a
  take-home card.
- Claim type: measured where a study is named; the rest opinion.

Evidence:

1. **Casting.** What is known is in R7 Q5: casting to a phone or computer needs the same Wi-Fi and Meta account and
   probably the internet; whether a WebXR session casts, and what it costs in frames, is unverified (R7-DC-10, R7-DC-11);
   a desktop "presenter" view of the same build costs the headset nothing. Nothing new was found. No study was found of
   learning by watching a classmate's cast.
2. **Pair roles.** Cellverse (R5 CL-24): the pairing worked only after the navigator was given information the explorer
   lacked. Asymmetric set-ups (one student in the headset, one guiding from outside) are reported to raise task
   completion against single-user VR in a 184-participant university study, and a school study ran teams of three with
   one headset in turn (summaries only: Brunel University conference paper 2024; Lund University "Bridging the Headset";
   neither read). Johnson-Glenberg 2018 recommends a partner outside the headset (Q1 b).
3. **Explaining to a peer.** Klingenberg et al. 2020 (Q1 d): teaching a peer after immersive VR, transfer d = 1.26
   (89 undergraduates). Makransky et al. 2021 (Q1 d): acting the procedure out afterwards helped high-school students.
4. **Groups.** Wouters et al. 2013 (Q1 e): players in groups learned more than solo players (moderator in a
   meta-analysis of 77 comparisons).
5. **Competition.** Chen, Shih and Law 2020 (Q1 e): effective on average in science, K-12 included. Sailer and Homner
   2020: competition WITH collaboration best for behavioural outcomes. Hanus and Fox 2015: leaderboard and badges lowered
   motivation and exam scores over 16 weeks (71 adults; summary). No study of a single-lesson, paper leaderboard was found.
6. **Taking it home.** Williams et al. 2018 (Stroke 49:972-979; cluster-randomised, 22 schools, 3,070 pupils of grades
   4-6, a 3-hour multimedia stroke programme designed so that children teach their parents): pupils with perfect
   preparedness 57% vs 1% right after and 24% vs 2% at three months; parents who knew all four warning letters 3% ->
   20% -> 17%; four children, all in the programme group, called the emergency number for real stroke symptoms (abstract
   via NCBI efetch, PMID 29567762). Ages 9-12, not 13-15; stroke, not heart attack.

Server-less forms that fit this evidence (opinion):

- **Result card.** The lesson ends on a card with two or three numbers produced by the student's own actions (for
  example muscle saved, steps found, quiz score). The student copies them onto the worksheet.
- **Class total, not ranking.** The teacher adds the class's numbers on the board against a class goal; pairs or rows
  can compete as teams. No names in rank order inside the app.
- **Pairs with real roles** when headsets are fewer than students: the partner holds a printed navigator card with
  information the wearer lacks (the order of the five steps, the warning signs, the target pressure), then they swap.
- **Explain it** in the minutes after the headset: each student tells the partner how the clot formed, using the
  worksheet picture; then one line to take home: the signs and the number 103, to tell a parent.
- **Casting** stays an optional extra for one demonstration headset until R7-DC-10 is done.

### Q8 Health games for teens: heart and lifestyle

- Answer: games move KNOWLEDGE and risk perception reliably and behaviour a little; the behaviour effects fade, and
  they appear where the game makes the player rehearse the exact behaviour, usually over several sessions. No controlled
  study of a game about heart attack or coronary disease for teenagers was found; the nearest are a diet-and-activity
  pair for ages 10-12, a vaping-prevention VR game for ages 11-14, a stroke programme for ages 9-12, a CPR film-game in
  UK schools and a Nepalese heart-health game known only from a thesis. "See your future self" mechanics are popular
  but two large school trials of a face-ageing app found no significant effect on smoking.
- Claim type: measured (abstracts read through NCBI efetch unless marked); opinion for the reading.

| Work | Learners, design | Mechanic | Result | Read as |
|---|---|---|---|---|
| DeSmet et al. 2014, Prev Med 69:95-107 (meta-analysis, 54 studies of serious games for healthy lifestyle) | all ages | - | Behaviour g = 0.26; determinants g = 0.33, "especially for knowledge"; clinical outcomes g = 0.08; long-term effects kept for all outcomes "except for behavior" | abstract (PMID 25172024) |
| Escape from Diab and Nanoswarm (Baranowski et al. 2011, Am J Prev Med 40:33-38) | 133 children aged 10-12, randomised against knowledge games | Two video games played one after the other; measured after each and two months later (game content not described in the abstract) | Fruit and vegetables +0.67 servings a day (p < 0.018); no change in water, activity or body composition | abstract (PMID 21146765) |
| Re-Mission (Kato et al. 2008; R5 CL-26) | 375 patients aged 13-29, randomised, 34 centres | Shoot cancer cells, manage treatment inside the body | Objectively measured medicine adherence, knowledge and self-efficacy up; self-reported adherence, stress, quality of life unchanged | abstract (PMID 18676516) |
| Invite Only VR (Weser et al. 2021, Addict Behav 112:106639 and 122:107027) | 47 teenagers (mean 14.2), pre / post; then 285 pupils aged 11-14 against usual teaching, follow-up to 6 months | A VR social-story game about refusing e-cigarettes, about 1.5 hours of play | Knowledge and harm perception better than controls and kept to 6 months; no change in e-cigarette use or other behavioural measures | abstracts (PMID 32920455, 34225030) |
| Hip Hop Stroke (Williams et al. 2018; Q7 item 6) | 3,070 pupils of grades 4-6, cluster-randomised | A 3-hour "multimedia" programme (a video game is one part, per a separate study) designed so that children teach parents | Preparedness 57% vs 1%, 24% vs 2% at 3 months; four real emergency calls | abstract (PMID 29567762) |
| Stroke Hero game alone | 210 children aged 9-10, pre / post, one 15-minute play | Arcade game | Gain on one symptom only; no difference on the composite score | summary |
| Lifesaver (Yeung et al. 2017, Resuscitation 120:138-145) | 81 pupils, 3 UK schools, randomised, follow-up 6 months | Interactive film; the player decides and performs compressions by moving the device | Alone, comparable to face-to-face training for several CPR elements (compression depth worse right after); best skills when combined with face-to-face | abstract (PMID 28974344) |
| Smokerface face-ageing app (two German cluster trials, 144 and 126 schools; authors not checked) | 7,437 and 9,797 pupils | See your own face aged by smoking | No significant effect on smoking at 24 months (odds ratio 0.83, 95% CI 0.64-1.09; second trial 0.87, 0.69-1.09) | summary (Eur J Cancer 2024 and 2026; not read) |
| Fox and Bailenson 2009, Media Psychology (https://vhil.stanford.edu/publications/medical/virtual-self-modeling-effects-vicarious-reinforcement-and-identification) | ADULTS, laboratory | An avatar with the participant's face loses or gains weight as the participant exercises or stands still | More voluntary exercise afterwards than with an unchanging avatar or none | summary of the abstract |
| "Happy Heart" (HRIDAYA project, Nepal) | 345 school adolescents, non-randomised | A heart-health game on diet and activity | Knowledge improved against control; engagement moderate | thesis and trial registry (summary); not peer reviewed |
| Monster Heart Medic (Lawrence Hall of Science) | ages 9-11 | Diagnose a monster's heart problems and coach its habits | No game-specific outcome data found | maker's page (summary) |

Reading (opinion): (1) a single 12-15 minute lesson can honestly aim at knowledge, at a correct picture of risk and at
ONE rehearsed action; "it will change how they live" is not supported for any single-session game. (2) The action worth
rehearsing with the hands is the emergency response: recognising the signs and calling 103 - the same shape as the
stroke and CPR results. (3) A "future self" or twin scene is a way to make risk visible, not a proven behaviour lever;
it should be judged by whether students can explain risk afterwards. (4) Sending the message home has trial support.

### QM Candidate mechanics M-01..M-25: evidence and precedent

Source of the ideas: `docs/lesson/V5-CANDIDATE-MECHANICS.md` (raw ideas, not decisions). This table adds only what the
research found. Whether a mechanic is scientifically TRUE is for biomedical-content-expert; whether it is buildable and
comfortable is for xr-interaction-engineer; whether it fits the teacher's spine is for lesson-designer. "Fit" is this
report's opinion from the design rules DR-1..DR-10 (Q1): A = strongly supported, B = supported with a named caution,
C = weak or contradicted by evidence. Precedents are second-hand (Q3, R5).

| Id | Idea | Evidence for | Evidence against / cautions | Closest precedent | Fit |
|---|---|---|---|---|---|
| M-01 | Hands in the world (gloves, grab near, poke buttons, ray only for far) | DR-1, DR-2; at ages 11-12 hands and controllers did equally well (Q3 X15); platform ready without flags (Q2 A) | Control load can erase the gain (Khorasani 2023; Petersen 2022); "which button" failures (Q5); keep the ray as fallback (Meta: do not rely on one method) | Job Simulator, First Hand, Project Flowerbed and Sneaker Builder (WebXR, controllers as hands) | A |
| M-02 | Hold the beating heart, feel the beat as pulses, find the coronary arteries | Manipulating a 3D organ beat watching it (Jang 2017, adults); a heart lesson with grab-and-turn raised scores in grades 6 and 9 (R5 CL-23); pulse haptics exist (Q2 C5) | Close inspection under 0.5 m for long conflicts with R4 focus guidance (Q4 item 11); pulse timing fidelity of the actuator untested (E-R14-02); no learning data for the best-known precedent | Stanford Virtual Heart (hold, turn, open; from age 13); zSpace heart lesson; the Giant Heart (pulse as experience) | A |
| M-03 | Pinch a coronary artery: the muscle it feeds pales, the pulse weakens; release: it recovers | The action is the idea (DR-2); a one-variable sandbox with a visible consequence and room for a prediction (DR-5, DR-6; Q6) | A model, not how a blockage happens: needs a label and a bio ruling on what "recovers" may show; hands must stay off precision (pinch a thick, highlighted vessel) | Stanford Virtual Heart (watch blood cross a defect); Harvis (narrow a vessel, see the flow; R5 row 14) | A |
| M-04 | Be the heart: squeeze in rhythm to pump | Congruent (squeeze = contraction); analog grip is in the API (Q2 C2); rhythm compressions in Lifesaver trained pupils comparably to a class for several elements (Q8) | "Higher level learning ... is not facilitated by twitch" (Johnson-Glenberg 2018, guideline 10); repeated squeezing tires the hand (Q4 item 4); the pace must be the student's own (no timer: DR-8) | Lifesaver; MEteor (act the object, grade 7) | B |
| M-05 | Dye test with a syringe tool (fast centre, slow wall, swirl at a branch) | Predict, then observe (Crouch 2004); one variable (where to inject) | Comfort limits on flow near the seat (R4 RC-05, RC-06); facts from R2; the earlier dye scene was cut as too long (D-036) | PhET-style one-variable simulations; the project's own earlier Scene 1 | B |
| M-06 | Twin experiment: give two twins habits, run 15 -> 65, compare, change one habit, rerun | Guided inquiry d = 0.50 (Lazonder 2016); prediction; 2-4 choices raise motivation (Patall 2008); an avatar that changes with behaviour changed exercise in adults (Fox and Bailenson 2009) | "Future self" at scale: two school cluster trials of face ageing found no significant effect on smoking (Q8); games change knowledge more than behaviour and behaviour effects fade (DeSmet 2014); risk can be read as fate (Q6 item 7): show many twins, not one | PhET simulations; Sharecare YOU (set disease severity; R5 row 3); Smokerface | A for understanding risk; C as a behaviour-change claim |
| M-07 | Measure it yourself (caliper, per cent narrowing, flow meter) | Produces a number for the worksheet (DR-6) | Precision placement is where hands and novices fail (Q2 H9, Q5): needs snapping ends; no direct evidence found | HoloLAB Champions (precision weighing against a score); Harvis | B |
| M-08 | Cap test: press a thick cap and a thin cap; the thin one tears | Contrasting two cases by one's own action; analog squeeze available | Could teach "pressing from outside ruptures plaque"; R5 E12 (a tear, no explosion); bio ruling and a model label required | First Hand ("crush a rock by squeezing it hard enough") | B |
| M-09 | "Can you wipe it off?" - try to scrape the plaque; nothing comes off because it is in the wall | Attacks the documented lay model "lump in a pipe" (R5 E6, E7) by a failed prediction, the mechanism Brod 2021 describes | No precedent and no direct study found; if the visual reads as "almost came off" it could reinforce the wrong model | none found | B |
| M-10 | Do the exercise: pump your arms; the virtual person's flow speeds up; a puff of smoke makes the lining sticky | Whole-body activity helped in a floor-projection physics lesson (Lindgren 2016) | More body movement HINDERED learning in a pre-registered VR field study (Queiroz 2023); hand injuries are the typical youth VR injury (Q4 item 5) and neighbours sit 1 m away; the movement is not congruent with what changes (artery lining); causal claims need bio | exergames; MEteor | C as arm-pumping; B if reduced to a small, seated, chosen action |
| M-11 | You are the white cell: squeeze through the lining, eat cholesterol, become the foam cell that cannot leave | Mechanic = content: Immune Attack beat a control game (R5 CL-25); Re-Mission (R5 CL-26); named the lesson's best idea in R5 Q6 | Purposeful-cell language (R5 E14): the cell does not "decide"; needs bio wording; existing code (`src/sim/monocyte.js`) was cut for length (D-036) | Immune Attack; Re-Mission | A |
| M-12 | A ride with a job: tag cell types as they pass, or carry oxygen | Removes the passive ride (DR-1) | A second task during motion adds load (DR-3) and the ride is the comfort-critical part (R4); gaze-and-tag arcade play had "limited learning potential" (InCell, R5 Q6); "carrying oxygen by hand" is not what a red cell does (bio) | InMind (hold gaze on targets); Cellverse sampling | B for tagging at true count ratio; C for oxygen delivery |
| M-13 | Call for help: recognise the signs, pick up a phone, dial 103 | The only kind of game effect that reached real behaviour: rehearsed, specific action (Re-Mission; four real emergency calls after Hip Hop Stroke; Lifesaver) | Distress rules of R4 Q11 (no suffering patient at life size); poking small keys needs big targets (22 mm minimum for touch, Meta) | Lifesaver; Hip Hop Stroke; Blood Typing Game (R5) | A |
| M-14 | Guide wire by hand: push 1:1, twist the wrist to steer into the branch, cross the clot | True to the real gesture (push, twist, watch a screen; Q3 X14); procedural VR beat a passive guide in novices (Q3 X5, adults) | Fine steering is a precision task: controllers only, wide tolerance, at most 2-3 decisions (R5 D6); wrist-twist mapping needs care (sibling R5 Q2 item 2) | Mentice VIST-type simulators; in-vessel VR catheter navigation (R5 row 15); Coronary Quest (choose the strategy) | B |
| M-15 | Balloon by squeeze: bring the gauge into the green and hold; resistance as haptics; release; the stent stays | Analog value plus pulse haptics are exactly what the platform offers (Q2 C2, C5); one clear goal with immediate feedback (DR-8) | The real device is a screw-type inflator with a gauge, not a squeeze: label it; hold time short (grip fatigue) | First Hand squeeze; real inflation device (Q3) | A |
| M-16 | Score = heart muscle saved (per cent), driven by the clock; replay to beat it | Goal, feedback and retry are the supported game elements (DR-8); "the outcome should depend on what the student does" (R5 Q6) | Evidence for timers is weak and points to moderate pace; a dying-muscle countdown touches R4 Q11; individual ranking has one negative classroom study | Re-Mission; Blood Typing Game; First Encounters (score against time) | B (score yes; visible countdown only if gentle) |
| M-17 | Sort risk items by dropping them into "can change" / "cannot change" bins | Gesture as assessment (Johnson-Glenberg 2018, guideline 17); snap zones are a solved pattern (Q5); card sorting followed a VR tour in one course (R5 CL-02) | It is a quiz with hands: low congruency, so expect interest, not extra learning | Job Simulator bins; First Hand snap zones | B |
| M-18 | Build a healthy day; the twin's artery responds | Diet games with goal-setting raised fruit and vegetable intake over weeks at ages 10-12 (Q8) | One short session will not move behaviour (DeSmet 2014); effect sizes of habits must come from FACTS | Escape from Diab / Nanoswarm; Monster Heart Medic | B |
| M-19 | The quiz as actions ("touch where the coronary arteries are") | A gesture-based test showed the gains of embodied groups that a keyboard test missed (Johnson-Glenberg and Megowan-Romanowicz 2017) | The teacher's five questions stay on paper (D-053); scoring by touch needs forgiving targets | - | A |
| M-20 | Build the plaque from parts in the order of the five steps | Ordering is a generative act (DR-6); First Hand advances its story by placing parts | "Assembling a lump" can restate the lump-in-a-pipe picture (R5 E6); the earlier build kit was cut as too complicated (D-036) | First Hand glove assembly; MEL VR (build an atom) | B |
| M-21 | Mixed-reality opening: the body or heart stands in the real classroom, then the room fades into the body | Feasible in one `immersive-ar` session with an opaque backdrop (Q2 P3; unverified on the 3S); seeing the real room may calm first-time users (Meta suggests passthrough to find the controller buttons) | No learning evidence found; an attractive extra is a seductive detail unless it carries meaning (DR-9); classmates and windows appear behind the model; frame cost unknown (Q2 P8) | Understanding Heart Attack (mixed reality; R5 row 21); First Encounters; Sneaker Builder (WebXR) | B (as a 20-30 s opening after a device check) |
| M-22 | A guide with a voice and a mission ("save grandfather": emergency first, back in time for the cause, return and operate, rewrite the future) | Spoken, conversational guidance is on Mayer's list of supported features; a patient to save framed the titles that worked (R5 Q6) | A narrative theme added no learning in controlled tests (Adams 2012): keep it short; a dying grandfather can hit a bereaved student (R4 Q11): teacher notice, a neutral patient option | Re-Mission; Cellverse (diagnose a patient); Blood Typing Game | B |
| M-23 | Game feel: sound, haptics and motion on every action; goals; stars for skill; result card; paper leaderboard | Feedback on grab is platform guidance (Q5); goals and progress are the supported elements (DR-8) | Public ranking: one long negative study; nothing found on paper leaderboards (Q7): prefer a class total | Job Simulator (state shown by feedback); First Steps (sound and vibration on hits) | A for feedback and result card; C for ranking individuals |
| M-24 | Look-and-touch scanner: touch anything to hear its name; collect all N structures | Naming before explaining is the supported pre-training (R5 CL-20); a collecting goal gives progress | Label-hunting teaches names only (signalling lowered load without transfer gain, R5 Q5) | Cellverse clipboard tool; Understanding Heart Attack labels | B |
| M-25 | Less text: voice and doing; one-line captions; reading moves to the worksheet | "Minimize text reading" (Johnson-Glenberg 2018); spoken words are on Mayer's list; owner decisions D-046, D-050 | In the one direct VR test reading beat listening for retention (R4 Q10, adults): keep the one-line caption with the voice, and the key terms on the class screen before the headset | - | A |

## Claims table

Every statement the recommendations depend on. The last column is the AUTHOR'S OWN REFUTE pass of 2026-12-12 (attack,
then verdict); an independent fact-checker should redo it. "Read as": abstract = abstract or index record (OpenAlex,
ERIC, NCBI efetch); page = the page itself was fetched; source = source code or registry file; summary = search
extract only. No full-text PDF could be opened on this machine (no PDF renderer). Access dates 2026-12-11 / 12.

| id | claim | source | read as | REFUTE verdict (author, 2026-12-12) |
|---|---|---|---|---|
| CL-01 | Randomised, platform x embodiment: the group that watched a playback in VR "performed significantly worse" than the other three; the group that manipulated content in VR retained the most; no main effect of platform; mediated by presence, agency, engagement | Johnson-Glenberg, Bartolomea, Kalina 2021, J Comput Assist Learn 37(5):1263-1284; ERIC EJ1307118; OpenAlex doi:10.1111/jcal.12567 | abstract (two indexes) | Confirmed at abstract level. Unverifiable: sample size, participants' age (assumed university), effect sizes (0.38 vs 1.07 are from a search extract of a conference version). Do not quote numbers |
| CL-02 | Direct manipulation of a 3D anatomy model beat watching the same manipulation (yoked pairs), more so for low spatial ability | Jang, Vitale, Jyung, Black 2017, Computers and Education 106:150-165 | summary | Unverifiable here (no abstract in OpenAlex; PDF 404). Title and secondary accounts agree. ADULTS |
| CL-03 | (a) In a VR procedure lesson some hands-on conditions harmed learning and observation could do as well (64 adults); (b) more body movement in a VR climate experience raised self-efficacy and hindered learning (pre-registered field study) | (a) Khorasani et al. 2023, Comput Educ X Reality 3:100037, OpenAlex; (b) Queiroz et al. 2023, Sustainability 15:5814, lab page | abstract; page | Confirmed at abstract level for both. Attack on (b): the title says efficacy "increases with amount of body movement" - that is self-efficacy; the lab's summary states learning was hindered. n not on the page read |
| CL-04 | Interactive VR can raise enjoyment without raising scores: 153 high-school students, no knowledge gain (Cellverse); a VR "interactive animated journey" gave worse transfer than slides with more arousal and extraneous load | R5 CL-24; Parong and Mayer 2021, J Comput Assist Learn 37(1):226-241, OpenAlex | page (R5); abstract | Confirmed (first part by R5's fact-check; second at abstract level; n not in the abstract) |
| CL-05 | Meta-analysis of embodied learning (46 studies): overall g = 0.406; learners moving their own body g = 0.445 vs watching or mouse g = 0.112 (not significant, k = 8); about one-hour interventions g = 0.218; high school g = 0.742 on k = 3 | Liu, Zuo, Zhao, Lu 2025, Front Psychol 16:1658797 | page (first 100,000 characters) | Confirmed. Limits: I2 = 88%; tiny subgroups for school ages; a second meta-analysis seen only as a search extract reports the opposite pattern for bodily engagement - so "more movement is better" is NOT established |
| CL-06 | Gamification: g = 0.49 cognitive, 0.36 motivational, 0.25 behavioural; serious games d = 0.29 learning, motivation not significant; games vs non-game g = 0.33 | Sailer and Homner 2020; Wouters et al. 2013; Clark et al. 2016 (OpenAlex) | abstract | Confirmed at abstract level. Mostly not VR, mixed ages |
| CL-07 | A narrative discovery game taught worse than a slideshow (retention d = 1.37, transfer d = 0.57) and removing the story theme changed nothing significant; value-added research supports modality, personalisation, pretraining, coaching, self-explanation | Adams et al. 2012, J Educ Psychol 104:235-249 (OpenAlex); Mayer 2019, Annu Rev Psychol 70:531-549 | abstract; summary | Confirmed at abstract level (Adams; college students; the direction of d is "slideshow better", per the abstract's wording). Mayer's five features confirmed from a search extract of the abstract; that the review calls narrative or competition "not supported" was NOT confirmed and is not claimed |
| CL-08 | Unassisted discovery d = -0.38 against explicit instruction; enhanced discovery d = 0.30 | Alfieri et al. 2011, J Educ Psychol 103:1-18 (OpenAlex) | abstract | Confirmed |
| CL-09 | Guidance in inquiry learning: d = 0.66 activities, 0.71 performance success, 0.50 learning outcomes; age differences undetermined | Lazonder and Harmsen 2016, Rev Educ Res 86:681-718 (OpenAlex) | abstract | Confirmed |
| CL-10 | A controls tutorial before a VR lesson improved satisfaction, time to learn the mechanics and understanding (86 first-year undergraduates); pre-training helped in VR (R5 CL-20) | Miguel-Alonso et al. 2024, Virtual Reality 28:27; R5 | summary; abstract (R5) | First part "reported" only (search extract of the abstract); second confirmed by R5's fact-check |
| CL-11 | Watching a demonstration gave no better understanding than not seeing it; predicting first did | Crouch, Fagen, Callan, Mazur 2004, Am J Phys 72:835-838 (OpenAlex) | abstract | Confirmed at abstract level. The percentages (22 / 24 / 30 / 32%) come from later slides: Unverifiable, not to be quoted. University physics, not VR |
| CL-12 | 42 adolescents, VR serious game, 2 x 2: free navigation raised interest and presence; for factual knowledge "guidance is beneficial" | Ferguson, van den Broek, van Oostendorp 2020, Computers and Education 143:103671 | summary | Unverifiable from a primary page (publisher, two repositories and ERIC failed). Three secondary records agree. Treat as "reported"; it is the only interactivity study found in the age range |
| CL-13 | Enactment after a VR lesson helped high-school students (not after video); teaching a peer after immersive VR: transfer d = 1.26, retention d = 0.60 (89 undergraduates) | Makransky et al. 2021 (R5); Klingenberg et al. 2020, Br J Educ Technol 51(6):2115-2138 (OpenAlex) | abstract | Confirmed at abstract level |
| CL-14 | Quest Touch Plus in WebXR: profile `meta-quest-touch-plus`, `xr-standard` mapping, buttons [0] trigger, [1] squeeze, [3] thumbstick, [4]/[5] face buttons, axes [2]/[3]; button values are the Gamepad API's analog `value` | WebXR input-profiles registry JSON; W3C WebXR Gamepads Module (WD 7 Jul 2025) | source; page | Confirmed for the mapping. The analog range is the Gamepad API's and is not restated in the module; the real resolution of the Quest grip in the Browser is Unverifiable without the headset (E-R14-02) |
| CL-15 | `squeeze*` events exist for the grip; three.js r165 forwards them; r165 assigns controller slots by arrival order, not handedness | W3C WebXR Device API (CR Draft 4 Dec 2026); three.js r165 `WebXRManager.js` | page (parts); source | Confirmed |
| CL-16 | Haptics for a web page = `gamepad.hapticActuators[0].pulse(value, duration)`: non-standard, deprecated on MDN, no frequency or waveform, implemented by the Quest Browser | MDN (modified 2026-12-07); W3C mailing-list discussion | page; summary | Confirmed for the API shape. "Implemented by the Quest Browser" rests on a search extract plus this project's own code path; the project's device check of vibration (DC-004) is still pending: Unverified on the headset |
| CL-17 | Hand tracking: feature `hand-tracking`, 25 joints per hand, explicit consent at session creation, optional frequency hint | W3C WebXR Hand Input Module L1 (WD 29 Oct 2026) | page | Confirmed |
| CL-18 | Quest Browser: hands appear as input sources with an emulated ray; pinch = select; left palm pinch = menu button and leaves the session | Meta "WebXR Hands" (no date) | page | Confirmed as documented. The page carries no version and no device list; behaviour on the 3S today is Unverified (E-R14-01) |
| CL-19 | Hands and controllers at once since Browser 31.4 (20 Feb 2024); one hand plus one controller with `trackedSources` in a later release | Meta downloads page for 31.4; release-note text in search extracts | page; summary | First part Confirmed. Second part Unverifiable: three version numbers in extracts (34.1, 34.4, 36.5); the 34.4 page read does not contain it. The WebXR core spec does define tracked input sources |
| CL-20 | Passthrough = `immersive-ar`; the page cannot read camera pixels; opaque pixels fully hide the real world; one immersive session at a time, mode fixed at creation, new session needs user activation | W3C AR Module (CRD 25 Apr 2025); W3C WebXR Device API; Meta "Mixed Reality Support in Browser" | page | Confirmed. "A select inside a session does not count as activation" is NOT established either way (no text found) |
| CL-21 | `immersive-ar` works on the Quest 3S in the Browser; its frame cost is not published | UploadVR 10 Oct 2025; Meta browser-specs (3S reports as "Quest 3"); Meta Sneaker Builder page | press; page | Likely, not Confirmed: Meta's own mixed-reality page names only Quest 2 and Pro (stale). No number for cost was found in six searches: Not found |
| CL-22 | Flags and prompts: body tracking needs a flag; planes, mesh and depth need a room scan and/or a spatial-data permission; hand tracking is a per-site permission | Meta downloads page 154.0; Meta mixed-reality page; Meta help 1406582186767703 | page; page; summary | Confirmed for body tracking (154.0 page) and planes (Meta page). Permission wording comes from a search extract of a help page that would not load: Unverifiable in detail (E-R14-01) |
| CL-23 | No readable reach table for ages 13-15 was found; adult small-population 5th percentile forward grip reach is 570-580 mm | searches listed in the appendix; CityU online anthropometry page | page (unnamed survey) | Confirmed as a negative search result (seven attempts); the adult figures are documented on a course page without a named survey: weak. The envelope in Q4 is therefore opinion |
| CL-24 | Platform guidance: avoid hands above heart level and excessive reaching; rest periods; self-pacing; nothing within 10 cm of the headset; toggle grip against fatigue | Meta hands best practices (2026-09-14); Meta "Seven Design Decisions" (2026-05-11) | page | Confirmed (adult guidance, no measurements given) |
| CL-25 | US emergency data 2013-2021: VR injuries rose to an estimated 1,336 visits in 2021; fractures 30.3%; ages 6-18 hurt mostly the hand (22.3%) and the face (12.8%) | Cucher et al. 2023, Injury 54(5):1396-1399, PMID 36803922 | abstract | Confirmed. Limits: home use, mechanisms not in the abstract, small absolute numbers |
| CL-26 | Seated VR is safer, less tiring and more accessible; the sickness advantage is not significant; sitting "could feel more passive" | Zielasko and Riecke 2021, Computers 10(6):73 | page | Confirmed after correction (an earlier wording from a citing paper said "less cybersickness"). Expert judgement, not an experiment |
| CL-27 | 54 pupils aged 11-12, Quest 3, 30 minutes of science tasks: pinch and trigger did not differ in presence (p = 0.99) or teacher-rated interaction (p = 0.20) | Saran 2025, PeerJ Comput Sci 11:e3168, PMC12453734 | page (XML, first half) | Confirmed. Limits: one rater, one private school, no timing or error counts; adults in other studies prefer controllers for precision (sibling R5 Q1 item 9) |
| CL-28 | Documented onboarding patterns: one core interaction; show the controller buttons; calm practice place; highlight on hover; magnetism; snap zones; prompts at the action | Meta design pages (2026-04-06, 2026-05-11, 2026-09-14); First Hand article (2 Aug 2022) | page | Confirmed as guidance. None of it is measured with teenagers |
| CL-29 | Tutorials: in-context beat an instruction screen for emotion and motivation, not performance (n = 39); tooltips on the virtual controllers helped in one of four games; tutorials raised play time only in the most complex of three games (more than 45,000 players) | Frommel et al. 2017; Kao et al. 2021; Andersen et al. 2012 | summary | "Reported": all three from search extracts of abstracts; consistent with each other |
| CL-30 | Choice raises intrinsic motivation (41 studies; stronger in children; 2-4 choices best); learner control of technology has a near-zero effect on outcomes (g = 0.05) | Patall et al. 2008; Karich et al. 2014 (OpenAlex) | abstract | Confirmed at abstract level; Patall's pooled d is not in the abstract and is not quoted |
| CL-31 | Competition in game-based learning: overall effect 0.386; effective in science, K-12 included; not in action games | Chen, Shih, Law 2020 (ERIC EJ1266151) | abstract | Confirmed |
| CL-32 | A leaderboard-and-badges course lowered motivation and final exam scores over 16 weeks (71 students) | Hanus and Fox 2015, Computers and Education 80:152-161 | summary | "Reported" (no abstract in OpenAlex or ERIC). Adults, a semester, mandatory badges: weak support for a rule about a single lesson |
| CL-33 | Health games: behaviour g = 0.26, determinants (mostly knowledge) g = 0.33, clinical g = 0.08; long-term effects kept "except for behavior" | DeSmet et al. 2014, Prev Med 69:95-107, PMID 25172024 | abstract | Confirmed |
| CL-34 | Cluster-randomised stroke programme, 3,070 pupils of grades 4-6: perfect preparedness 57% vs 1% (24% vs 2% at three months); four real emergency calls by programme children | Williams et al. 2018, Stroke 49:972-979, PMID 29567762 | abstract | Confirmed. Ages 9-12, a 3-hour multimedia programme, stroke - an analogy for this lesson, not a result about it |
| CL-35 | Re-Mission raised objectively measured adherence, knowledge and self-efficacy (ages 13-29); Lifesaver alone matched face-to-face CPR teaching on several elements (81 pupils); a VR vaping game improved knowledge and harm perception to 6 months without changing use (285 pupils aged 11-14) | Kato et al. 2008 (PMID 18676516); Yeung et al. 2017 (PMID 28974344); Weser et al. 2021 (PMID 34225030) | abstract | Confirmed. Correction made during the pass: the vaping study is non-randomised (non-equivalent control groups), not a randomised trial |
| CL-36 | Two German cluster trials of a face-ageing app (144 and 126 schools) found no significant effect on smoking | Eur J Cancer 2024 (doi:10.1016/j.ejca.2024.114255) and 2026 (doi:10.1016/j.ejca.2026.116898); authors not checked | summary | "Reported": odds ratios 0.83 (0.64-1.09) and 0.87 (0.69-1.09) from search extracts; papers not read |
| CL-37 | Seductive details reduce learning by a small amount, g = -0.16 (177 effects, 50 studies) | Cheng et al. 2026, Educ Psychol Rev (ERIC EJ1510171) | abstract | Confirmed; REPLACES the draft's "g = -0.33" (Sundararajan and Adesope 2020), which was seen only in a secondary digest |
| CL-38 | VR science and education games (40 papers): active d = 0.849 vs passive d = 0.69, difference not significant; short interventions larger than long ones, not significant | Lin et al. 2024, Front Psychol 14:1292110 | page | Confirmed. I2 = 94%; mostly Chinese-language sources; coding of "active" by the authors |
| CL-39 | First Hand: direct touch, levers, switches, grab, squeeze; prompts guide the player; placing a part in a snap zone advances the sequence. Job Simulator: fewer control abstractions, simplified objects, twice-weekly tests with first-time users | Meta developer articles (2 Aug 2022; 22 Feb 2017; 23 Apr 2019) | page | Confirmed as the makers' statements. Nothing was played |
| CL-40 | Endovascular simulators take real wires and catheters that the trainee pushes, pulls and twists while watching a simulated X-ray image | PubMed 15622364; PMC1856536 | summary | "Reported". The description of the real gesture in Q3 (torque device, inflation device, 14-16 atm) is from search extracts and needs biomedical-content-expert before any student-facing use |
| CL-41 | VR procedure training beat a passive guide in 20 novice medical students (63% vs 25% of steps correct) | Blumstein et al. 2020, J Surg Educ 77(4):969-977, PMID 32035854 | abstract | Confirmed. The abstract does not name the product; adults; tiny sample |
| CL-42 | Latest Quest Browser listed: 157.0 (Chromium 157), 18 Nov 2026 | https://developers.meta.com/horizon/release-notes/web/ | page | Confirmed on 2026-12-11; the version on the school's headsets is whatever they last updated to |
| CL-43 | three.js r165 does not request `hand-tracking` by default; `XRButton` tries `immersive-ar` before `immersive-vr`; r165 has depth-sensing support and a `planesdetected` event but no code for `trackedSources`, anchors, meshes or hit test | three.js r165 source (raw GitHub, tag r165) | source | Confirmed (read through a summariser; the xr engineer should confirm against `node_modules/three`) |
| CL-44 | Interactivity and immersion each changed cognitive load, situational interest and presence in a 2 x 2 VR lesson (N = 153); the abstract reports no direct learning advantage of interactivity | Petersen, Petkakis, Makransky 2022, Computers and Education 179:104429 (OpenAlex) | abstract (paraphrased by the tool) | Confirmed at abstract level; the DIRECTION of each main effect is not in the paraphrase: Unverifiable. Used only for "interaction is not free" |

Tally of the author's pass (counted from the rows above): 44 claims; 31 confirmed - none from a full text: abstracts,
fetched pages, source files or makers' statements, each with the limit stated in its row; 6 confirmed in part (CL-10,
CL-14, CL-16, CL-18, CL-19, CL-22: the unverified half is named in the row); 6 "reported" from search extracts only
(CL-02, CL-12, CL-29, CL-32, CL-36, CL-40); 1 likely but unconfirmed (CL-21). Three statements in the text were changed
by the pass (see Review notes).

## Proposed experiments

All are short device or classroom checks. Ids are proposals; the main session assigns final ids. Nothing runs before
the owner's choice (D-004).

| E-id | Hypothesis in one line | Budget | URL flag (proposal) |
|---|---|---|---|
| E-R14-01 | On the school's Quest 3S, a session that asks for `hand-tracking` starts after at most one prompt, the answer is remembered after a browser restart, pinch fires `select`, no `squeeze` arrives from a hand, and the left palm pinch leaves the lesson | 1 h dev scene + 15 min headset | `?dev=hands` |
| E-R14-02 | The grip reports a smooth analog `value` from 0 to 1 and a two-pulse "lub-dub" built from `pulse` calls is felt as a heartbeat at 60-100 per minute; the shortest pulse that can be felt is found | 1 h + 10 min | `?dev=grip` |
| E-R14-03 | One `immersive-ar` session on the 3S can show the classroom and, with an opaque backdrop, the existing scenes inside the frame budget; the boundary and the clear colour behave | 2 h + 15 min | `?dev=mr` |
| E-R14-04 | Five first-time users reach "took the ball and put it in the ring" in under 60 s without spoken help; failures are logged by type; reach is recorded | the slice + 20 min | the slice build |
| E-R14-05 | In the slice, students who DO the pinch answer two questions about "what a blockage does to the muscle" better than students who watch the same scene play | one class or 10 + 10 volunteers, 20 min | `?slice=watch` vs default |
| E-R14-06 | Studying the heart for 60 s parked at 0.55 m is rated more comfortable than held at 0.35 m (adults first) | 15 min | `?dev=inspect` |

(Experiments are proposed only; they run after the owner chooses - D-004. Template: `experiments/_TEMPLATE.md`.)

## Proposed backlog items

| Title | Owner | P | Gate |
|---|---|---|---|
| Rule on the true behaviour for M-03 (pinch: what pales, what recovers, how fast), M-08 (cap test), M-06 (what a twin display may claim, as chance), and the wording of the catheter gestures (M-14, M-15) | biomedical-content-expert | P0 | research:R14 |
| Grab system on controllers: gloves, proximity highlight, either-button grab, grip-space attach, snap zones, one-axis handles, toggle hold; handedness-keyed input registry | xr-interaction-engineer | P0 | user (decision 1) |
| Rewrite UI_RULES rule 8, UI-70 and UI-74 from the Q4 envelope; add reach, hold-time and movement-style limits and their audits | xr-interaction-engineer | P0 | user (decision 1) |
| Haptic patterns: grab click, snap, heartbeat (lub-dub), pressure resistance; guarded so a missing actuator is silent | xr-interaction-engineer, sound-designer | P1 | device (E-R14-02) |
| V5 flow: five steps as hand actions with predict -> do -> record; in-lesson onboarding of 45-60 s; result card; worksheet lines for recorded values and "tell a parent" | lesson-designer | P0 | user (decision 2) |
| Slice "heart in the hand" (M-02 + M-03) on a dev link | lesson-designer, cell-lookdev-artist, xr-interaction-engineer | P0 | user (decision 2); bio ruling |
| Dev scenes for E-R14-01..03 (hands, grip, passthrough) | qa-verifier, xr-interaction-engineer | P1 | none |
| Cost of gloves, grabbed objects and a passthrough session against PERF_BUDGET | quest-render-engineer | P1 | device (E-R14-03) |
| Teacher guide: spacing 1-1.2 m, desks cleared, wrist straps, wipe controllers, hand-tracking setting, the content notice | lesson-designer | P1 | user (decision 3) |
| Independent fact-check of R14 (open the full texts marked "summary"; re-read the three.js r165 files locally) | realism-researcher (a different session) | P1 | none |

## Open questions / not found

- **Reach of 13-15-year-olds** (forward grip reach, seated): no readable table (Bodyspace school tables, Snyder 1977,
  CEN/TR 17698, Dawal 2012 values, the Mongolian national body survey). Measure the pilot class instead.
- **Sample and ages of Johnson-Glenberg et al. 2021**, the study recommendation 1 leans on most: not in either abstract.
- **Full texts not opened**: every row marked "summary". The most important to open: Ferguson et al. 2020 (the only
  interactivity experiment in the age range), Hanus and Fox 2015, Jang et al. 2017, the WestEd Prisms report, the two
  Smokerface trials, the predict-observe-explain VR study of 2024, Khorasani et al. 2023 (conditions in detail).
- **Meta help page on site permissions** (hand and body tracking, spatial data) would not load in three locales; the
  prompt text, when it appears and whether it is remembered are unknown.
- **Which Browser release brought `trackedSources`**, and whether a controller that is put down stays visible to the
  page while a hand is primary: not established.
- **Whether a hand produces `squeeze`** in the Quest Browser: not documented.
- **Whether a `select` inside a session counts as user activation** for starting another session: no text found.
- **Frame cost** of passthrough and of hand tracking for a WebXR page: no figure published.
- **Pulse limits** of the Touch Plus actuator through `pulse` (shortest, longest, rate): not found.
- **Default state of hand tracking and auto-switching** on a freshly set-up Quest 3S: not found.
- **First Encounters on the 3S**, the onboarding sequence of Job Simulator, session lengths of First Hand: not found.
- **Independent validation** of the haptic surgical trainers; any learning study of a hands-on Quest title for ages
  13-15 about the body: not found.
- **Paper leaderboards; learning by watching a cast**: no study found.
- **Risk shown as many twins**: no evidence found for or against at this age; only child (7-11) and adult data on
  risk formats.
- **A controlled study of any game or VR lesson about heart attack for teenagers**: still not found (as in R5).
- **Contradiction between meta-analyses** on whether larger body movement helps (Liu et al. 2025 vs an unread
  meta-analysis at escholarship.org/uc/item/38j6k4tr) and on short versus long interventions (Lin 2024 vs Liu 2025).
- **Correction to R5**: R5 Q2 mentions a heart-health game "tested with 649 adolescents in Nepal" as unverified. The
  thesis and registry seen now say 649 took part in the formative study; the game trial had 345 participants and was
  not randomised (search extract; still not peer reviewed).

## Assets and licences

No asset is recommended for download by this report. Products, papers and documentation pages are linked as references only.

## Review notes (domain agent)

### Author's REFUTE pass (realism-researcher, 2026-12-12)

Method: after the findings were written, the claims the recommendations lean on were attacked one by one - by looking
for a primary record of each number, for the opposite result, and for a reason the claim would not transfer to a seated
class of 13-15-year-olds. Verdicts are in the claims table. This is the author's own pass; it does not replace an
independent fact-check.

What the pass changed in the text:

1. **Seductive details.** The draft gave g = -0.33 (Sundararajan and Adesope 2020) from a secondary digest. The ERIC
   record of that paper carries no number; a 2026 multi-level meta-analysis (ERIC EJ1510171) gives g = -0.16. The
   table in Q1 (f) and rule DR-9 now use -0.16 and DR-9 is ranked as a small effect.
2. **DR-1.** The draft said the student "never merely watches". Counter-evidence: a passive 10-minute headset trip
   beat classroom video at ages 13-16 (R5 CL-21), and observation did well in Khorasani et al. 2023. DR-1 now says
   "manipulates by default; what loses is a lesson that is watched throughout".
3. **Seated use and sickness.** A citing paper had Zielasko and Riecke saying seated VR means less cybersickness. The
   paper itself (read) says the difference was not significant and that sitting "does not prevent" sickness. Q4 item 6
   and the Q4 answer were corrected.

What the pass stopped from entering the text:

- That Mayer 2019 calls narrative themes and competition "not supported" (not in the abstract; the narrative point
  now rests on Adams et al. 2012 only).
- That the VR vaping-prevention study was randomised (it used non-equivalent control groups).
- A figure for simulations versus no simulations from the SRI report (only the "modified simulations" figure was seen).
- Percentages from Crouch et al. 2004 as citable numbers (they are from later slides).
- Any statement that bare hands are "as good as" controllers beyond the one sixth-grade study, or that a named Browser
  version introduced `trackedSources`.

Where the recommendations are weakest (for the reader's own judgement):

- Recommendation 1 rests on one randomised VR study read as an abstract, with unknown sample and age (CL-01), plus
  adult studies; the opposite-direction evidence (CL-03, CL-04) is equally well read. The honest summary is "doing
  beats watching inside a headset only if doing is cheap and meaningful".
- Recommendation 7's numbers are engineering starting values: no reach data for this age was found (CL-23).
- Recommendation 3 and the whole of Q2 are documentation-level: no headset was used; Meta's two key WebXR pages are
  undated or stale; the project's own vibration check is still pending.
- Recommendation 8's cautions on ranking and timers rest on one adult semester study and two small child studies.
- Every "Fit" letter in the QM table is opinion.

Provenance note: several fetched pages carried text addressed to automated agents - Meta developer pages (advice to
install a command-line tool) and the OpenAlex API (a request to register an API key with the user's e-mail). None of it
was followed; nothing was installed, sent or registered, and no project or personal detail was included in any request.

### Domain review

(pending: lesson-designer on DR-1..DR-10 and the QM table; xr-interaction-engineer on Q2, Q4, Q5 and the experiments;
biomedical-content-expert on every mechanic's truth and on the catheter description in Q3.)

## Appendix

### A. Searches run on 2026-12-11 and 2026-12-12 (topic words only; no project or personal names were sent)

Platform: Quest Browser release notes; WebXR hands, mixed reality, overview, performance, browser specs; trackedSources
and multimodal input; depth sensing, mesh detection, body tracking; haptic actuators and pulse; passthrough performance
cost; site permissions for immersive web; hand-tracking settings and auto-switch; W3C WebXR, Hand Input, Gamepads and AR
modules; three.js r165 WebXRManager, WebXRController, XRButton; input-profiles registry (meta-quest-touch-plus);
Immersive Web SDK overview.

Learning: immersion and interactivity in VR learning; platform is not destiny; direct manipulation versus passive
viewing; hands-on or hands-off; interaction mode and story structure; embodied interaction in mixed reality (MEteor);
embodied learning meta-analyses; VR science-game meta-analysis; body movement and climate VR; CAMIL; choice and
intrinsic motivation; learner control; teaching and self-explanation after VR; gamification, serious-game and
digital-game meta-analyses; competition in game-based learning; leaderboards and badges; narrative games; computer games
in education (value-added research); time pressure in learning games; seductive details; novelty effect and tutorials
in VR; predict-observe-explain in VR; discovery and guided-inquiry meta-analyses; simulations in science education;
PhET implicit scaffolding; simulations and misconceptions; risk formats for children.

Exemplars: Job Simulator design and onboarding; First Hand; First Encounters; Osso VR trial; FundamentalVR
validation; MEL VR; Labster VR; Prisms VR and WestEd; HoloLAB Champions; InMind and InCell; endovascular simulators and
the real wire and balloon handling; Project Flowerbed; WebXR First Steps; Sneaker Builder; WebXR hand-tracking
showcases; hands versus controllers with children.

Comfort and classroom: forward grip reach of school-age children (five differently worded searches); Mongolian
schoolchildren anthropometry; WHO height reference; arm fatigue in mid-air interaction; VR injuries in emergency data;
seated versus standing VR; Meta safety guidance for teens; onboarding failures of first-time users; tutorials in VR
games; asymmetric pair work around one headset; VR in school classrooms (VR School study).

Health games: serious games for healthy lifestyle (meta-analysis); diet games for children; vaping-prevention VR
game; face-ageing app trials; virtual self-modelling; a heart-health game in Nepal; a CPR film game in schools; a
children's stroke programme and its game; a heart-health monster game.

### B. Pages that could not be read (title or error only)

- Meta help 1406582186767703 (site permissions for immersive web): body truncated in English, British English and German.
- W3C Gamepad Extensions draft (`w3c.github.io/gamepad/extensions`): 404.
- PDFs (binary only, no renderer on this machine): Khorasani et al. 2023 author copy; WHO height-for-age tables;
  Dawal et al. 2012 (also 403 at the publisher).
- 403 or time-out: Utrecht repository and portal pages for Ferguson et al. 2020; Lund portal page for "Bridging the
  Headset"; Ulm PDF of Drey et al. 2022; PeerJ article page (the same article was read through the PMC XML); Warwick
  repository page (the abstract was read through PubMed); NCBI Bookshelf page on coronary intervention; the iLRN
  proceedings page for the conference version of CL-01; escholarship.org item 38j6k4tr (empty page).
- ERIC had no record for Ferguson et al. 2020, Lindgren et al. 2016, Jang et al. 2017 or Hanus and Fox 2015; OpenAlex
  had no abstract for those four, for Chen et al. 2020 (read through ERIC instead), Cucher et al. 2023 (read through
  PubMed instead), Elme et al. 2022 or Sundararajan and Adesope 2020.

### C. Where this report leaves earlier reports unchanged, and where it differs

- R4: comfort limits for flow, text and session length are untouched. NEW relative to R4: both arms move, so spacing
  (R4 Q9 item 2) matters more; the 0.5 m focus guidance (R4 Q7 item 6) now collides with hand-held objects; R4
  recommendation 7 ("controllers only, ray plus trigger") is superseded in part by decision 1 here if the owner agrees:
  controllers stay, grab is added, the ray becomes the fallback.
- R5: recommendation 8 there ("controllers, not hand tracking", "a heart-in-hand opening step") stands and is
  strengthened; R5 Q6's "mechanics that are the biology" is the centre of recommendation 1 here. One R5 mention is
  corrected (the Nepal game; see Open questions).
- Sibling R5 (microscope project, draft): its Q1-Q2 platform facts were re-seen in part today (hand-input spec, Meta
  hands page, r165 controller source) and agree; its measured hand-tracking accuracy figures were not re-read.
