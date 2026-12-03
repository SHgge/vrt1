# R5 Comparable products and medical animations   Status: investigated

Date: 2026-12-03   Agent: realism-researcher (R5 investigate session)   Fact-check: pending (a different agent; the verdict column of the claims table is empty)   Domain review: pending

## Question list

- Q1 VR and XR titles that put the user inside the bloodstream or the cardiovascular system (table).
- Q2 Non-VR interactive 3D and games teaching blood, atherosclerosis or heart attack.
- Q3 High-end medical animations of atherosclerosis, plaque rupture, thrombosis and stenting; reusable look rules.
- Q4 Scientific accuracy audit: recurring errors and simplifications, who shows them, what is correct.
- Q5 Evidence on learning from VR / 3D lessons (circulatory system, immersive biology in general); design features.
- Q6 Interaction and game ideas that worked in comparable titles; what frustrated users.
- Q7 What competition juries and educators praise in educational XR (published criteria and rubrics).
- Q8 Gap analysis: 6-10 differentiators with evidence, cost and standalone-headset risk.

How each product was seen is stated per row with one of these codes:
P = the product itself was used; T = trailer, store page or maker's page; R = a third-party review; S = a paper or study about it.
No product in this report was run on a headset by this agent (the agent has no headset and no video playback): code P never applies.
No video was watched and no image was viewed. Descriptions of how a work looks come only from text: makers' pages, festival
archive entries, interviews and reviews. They are labelled accordingly and must be confirmed by someone who can watch.

## Summary

- 24 VR / XR works, 7 non-VR works and 12 animations were catalogued from store pages, makers' pages, reviews and papers.
  None was played or watched: this agent has no headset and no video playback, so every "how it looks" statement is
  second-hand and every look rule is a proposal to confirm by watching.
- A direct competitor exists on the Quest store: "Understanding Heart Attack" (XR Anatomy Ltd) - a narrated, labelled model
  of artery, plaque, clot and affected heart. Its own page mentions no cells, no flow, no time-lapse and no treatment
  (the app itself was not run; found only in the REFUTE pass).
- Not found: any standalone-Quest or WebXR lesson that puts a school student inside a coronary artery at cell scale with
  flowing blood, plaque growth, thrombosis and a stent the student places. That combination is the gap.
- The known "ride through the bloodstream" format is passive and, in the one controlled test of such a lesson, taught less
  than a slideshow until summarising pauses were added. Immersion raises interest reliably and learning unreliably;
  pre-training, short segments and generative tasks are what the evidence supports. A measured pilot is the most valuable
  thing this project can add, and it is what every published jury list asks for.
- Sixteen recurring accuracy errors are listed (sparse blood, missing platelets, plug flow, lump-in-pipe plaque, clot from
  debris, no time scale, and others). One of them - rupture as the only route to a clot - is in this project's own concept.
- Confidence: high that the works exist as described by their pages; medium on the learning evidence (abstract level only);
  low on anything visual until someone watches the references.

## Recommendations

Ranked, best first. Impact, cost and risk are H / M / L; confidence follows from the evidence.

| # | Recommendation | Impact | Cost | Risk | Confidence | Based on |
|---|---|---|---|---|---|---|
| 1 | Build the learning design in, and measure it: pre-training on the class screen, scenes as short segments, a one-line generated summary after each, predict-then-witness, and a small pre / post pilot. Report outcomes, not enjoyment | H | M | M (schedule) | M | Q5, Q7; CL-17, CL-18, CL-19, CL-20, CL-24, CL-27, CL-28; D7 |
| 2 | Adopt the accuracy checklist E1-E16 as a release gate, and have `biomedical-content-expert` rule on E8 (erosion), E9 (clot forms in place) and E13 (what a stent does and does not do) before SCRIPT is written | H | L | L | M (sources at abstract level; visual attributions unverified) | Q4; CL-10, CL-14, CL-15, CL-16 |
| 3 | Make on-screen honesty a visible feature: scale bar, time factor, density-reduction factor, and a "what we simplified" card | H | L | L | M | Q3, Q4; CL-11, CL-12, CL-32; D4 |
| 4 | Show blood correctly within budget: true count ratio, platelets at the wall, a still viewer with a visible velocity profile; far stream as speed-coded points; start in the cell-poor wall layer before the dense core | H | M | M (overdraw; vection - R3, R4) | M | Q1, Q4, Q6; CL-06, CL-24; D1, D2; L5 |
| 5 | Show plaque inside the wall with outward growth first, and make "the artery did not look blocked" the lesson's twist | H | M | L-M (needs bio review) | M | Q4; CL-14, CL-15; D3 |
| 6 | Have the owner run "Understanding Heart Attack" on the Quest (and The Body VR if a PC headset is available) and fill the audit sheet; position the entry against it explicitly | M | L | L | H that it exists; L on its details | Q1; CL-03; appendix A |
| 7 | Give look rules L1-L16 to `cell-lookdev-artist` as proposals; confirm each by watching references A1, A3 and A7 before it enters the art bible | M | L | L | L until watched | Q3; CL-09, CL-11, CL-12 |
| 8 | Keep the cockpit, controllers (not hand tracking), a "you are here" inset and a heart-in-hand opening step; no free navigation | M | L-M | L | M | Q6; CL-06, CL-08, CL-24 |
| 9 | Prepare the competition material early: one sentence on the learning gap, an explicit "why VR", measured results, teacher and student quotes, a 60-90 second capture video, a named medical reviewer | M | L | L | M (generic criteria; the real competition is unknown) | Q7; CL-27, CL-28 |
| 10 | For classes with few headsets, use explorer and navigator roles: cast screen plus a navigator card that holds information the headset wearer lacks | M | L-M | M (casting - R7) | M | Q6; CL-24; D10 |

## Decisions needed from the owner

Per D-008 the owner is not asked planning questions; defaults are stated and taken unless the owner says otherwise.

- Which competition, with which deadline and criteria? Unknown (D-008). Default: build against the generic self-check J1-J10
  in Q7; when the owner names the competition, replace Q7 with its rules.
- Run the competitor on the headset? Default: yes - "Understanding Heart Attack" is queued as a device task for the owner
  (it may cost a few dollars; the price was not readable). Without it the entry cannot honestly say how it differs.
- Add a sentence on plaque erosion and keep stent claims limited to the acute case? Default: yes, wording by
  `biomedical-content-expert` (this is a content decision under that agent's veto, not an owner decision).
- Pilot with pre / post questions? Default: yes, two classes or as many as are available, at least one week before the
  lesson; this is the single item most likely to matter to a jury and it needs the owner or a teacher to run it.
- English toggle for an international jury? Default: no for the lesson build (student-facing text is Mongolian by rule);
  provide English in the capture video subtitles and the entry sheet instead. Revisit when the competition is known.

## Findings per question

### Q1 VR and XR titles inside the bloodstream or cardiovascular system

- Answer: there are many "inside the body" VR tours and many anatomy atlases, and there IS a standalone Quest title on this
  exact topic: "Understanding Heart Attack" by XR Anatomy Ltd (row 21) walks through artery wall layers, stable versus
  vulnerable plaque, clot and the affected heart muscle as a narrated, labelled 3D model in mixed reality. (This row was
  found only in the REFUTE pass; the first draft of this answer wrongly said nothing of the kind existed on Quest.)
  What was NOT found is a title that combines all of: (a) standalone Quest or WebXR, (b) the viewer inside the lumen at cell
  scale with flowing blood, red cells, platelets and white cells, (c) plaque growth over time, rupture and thrombosis as
  processes, (d) catheter and stent treatment performed by the user, (e) designed as a school lesson for ages 13-15.
  Row 21 has (a) and part of (c) as a labelled model; its page mentions neither cells nor flow nor stent. The other close
  works are a 2016 passive PC-VR bloodstream tour (The Body VR), pharma outreach on Cardboard (Random42 for Shire), a 2008
  motion-simulator pod (Artery Explorer), an iPad AR game (Coronary Quest), an art piece on Quest shown only in venues
  (Evolver) and university science-festival demos (Glasgow). "Not found" is a search result, not proof of absence: the
  Meta store cannot be searched exhaustively from here and its pages render only partly to this agent.
- Claim type: documented (per row); "the combination was not found" is a negative search result (searches in appendix B), not a proof.

Seen-as codes: T = trailer / store page / maker's page, R = third-party review or news article, S = paper or study.
Nothing was used on a headset by this agent.

| # | Title | Maker, year | Platform | Price / availability | What the user does | Length | Age target | Seen as | Source (all accessed 2026-12-03) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | The Body VR: Journey Inside a Cell | The Body VR LLC, 2016-10-03 | PC VR (SteamVR); a Meta store listing also exists - which headsets it supports was not readable | Free on Steam; "Very Positive", 92% of 276 reviews | Rides through the bloodstream among red cells, then into a cell; narrated; almost no agency ("purely observational" per a university review quoted in search results) | about 12 min (Bennett and Saunders 2019) | Store age rating 3+; used with undergraduates in studies | T, R, S | https://store.steampowered.com/app/451980/The_Body_VR_Journey_Inside_a_Cell ; https://www.meta.com/experiences/the-body-vr/869485659814410/ ; https://pmc.ncbi.nlm.nih.gov/articles/PMC6656432 |
| 2 | InCell VR | Luden.io / Nival, 2015 | Cardboard (iOS/Android), Steam | Free; Steam reviews "mixed" (about 286) | Arcade racing along microtubules inside a cell towards the nucleus (not the bloodstream, listed as the genre's best-known game) | open-ended rounds | Common Sense Media 10+ | T, R | https://store.steampowered.com/app/396030 ; https://www.commonsensemedia.org/app-reviews/incell-vr-cardboard |
| 3 | Sharecare VR (2017) / Sharecare YOU VR | Sharecare Reality Lab, 2017 onwards | PC VR (Rift, Steam) | Sharecare YOU VR is no longer on Steam (per its own listing); price not found | Explore a whole-body model, dissect organs, set disease severity and see treatment; a coronary plaque module is NOT confirmed by any source found | free exploration | General public / patients | T, R | https://www.meta.com/experiences/pcvr/sharecare-vr-2017/1656800021020362/ ; https://hitconsultant.net/2017/09/28/sharecare-3d-virtual-human-body-platform/ |
| 4 | Stanford Virtual Heart | Lighthaus Inc. with Stanford Children's Health, 2017 | PC VR (Oculus Rift), distributed to cardiac centres | Not a store product; pilot at about 20 centres | Hold, rotate and open a heart with congenital defects; teleport inside and watch blood cross the defect | not stated | Medical trainees, families | T, R | https://www.stanfordchildrens.org/en/research-innovation/virtual-reality/stanford-virtual-heart.html ; https://www.statnews.com/2017/04/13/virtual-reality-stanford/ |
| 5 | Von Willebrand Disease VR | Random42 for Shire, year not stated | Google Cardboard; 22,500 viewers produced | Free outreach campaign | Look around inside a damaged vessel; compare clot formation with and without von Willebrand factor | not stated | "young teenagers" (maker's page) | T | https://random42.com/virtual-reality/von-willebrand-disease |
| 6 | Intercellular (Random42 VR app) | Random42, year not stated | Mobile VR app (App Store, Google Play), also a flat video | Price not stated | Cinematic passive journey through "3D film sets" inside the body; processes not listed on the page | not stated | General / pharma audiences | T | https://random42.com/?p=6743 |
| 7 | Virtuali-Tee | Curiscope, 2016 | Phone AR T-shirt plus 360-degree "dive into the bloodstream" video for Cardboard | App free with the shirt | AR view of organs on the wearer's chest; passive narrated 360 video inside a vessel | short clips | Children, families | T, R | https://apps.apple.com/us/app/id1135840956 ; https://uploadvr.com/curioscope-mixed-reality-educational-kickstarter |
| 8 | Fantastic Voyage VR | Scientific Animations, 2017 | iPhone / iPad (Cardboard), listed for Vision Pro | Free | "Roller-coaster" 360 animation through a beating heart and a vein among red cells; no interaction | not stated | Store rating 4+ | T | https://apps.apple.com/us/app/id1200771398 |
| 9 | Artery Explorer | AstraZeneca campaign "Us Against Athero"; pod by Pulseworks, animation by Radical Departures, 2008-2009 | Truck-mounted motion-simulator pod with a film (pre-headset "VR ride") | Free at tour stops; ended | Ride through a "plaque-encrusted artery", meet a clot | about 5 min | Adults at risk | R | https://news.temple.edu/news/going-flow ; https://www.pulseworks.com/?p=472 (both read through search-result summaries only; the pages did not load) |
| 10 | Body Wars | Disney, Epcot "Wonders of Life", 1989-2007 | 40-seat motion simulators with a film | Closed | Miniaturised ship rides the bloodstream; the template for "be shrunk and ride the blood" | a few minutes | Families | R (Wikipedia used as pointer only) | https://en.wikipedia.org/wiki/Body_Wars |
| 11 | "Immersive school bus" heart journey | NYU Grossman School of Medicine, 2020 | Web (Mozilla Hubs: desktop, phone, headset) | Internal course material; Mozilla ended Hubs on 2024-05-31, so availability is doubtful | Students walk through heart chambers among moving blood cells, follow clues and a resource guide together | not stated | Medical students | R (maker's blog article) | https://blog.mozilla.org/en/products/hubs-nyu-school-of-medicine/ ; https://support.mozilla.org/en-US/kb/end-support-mozilla-hubs |
| 12 | VR Tour of the Cardiovascular System: Treating Blocked Arteries | University of Glasgow researchers, 2022 and 2026 science-festival events | Headset not stated | Free, booked sessions | Guided tour of vessels, heart and stent treatment, with 3D-printed coronaries and stents on the table | part of a 2-hour event | 16+ | R (event page via search summary) | https://www.gla.ac.uk/events/sciencefestival/gsf2026/cheers/gsf26programme/allevents/arcsound/headline_1244998_en.html |
| 13 | Coronary Quest | University of Minnesota Visible Heart Laboratories, 2024-2025 | iPad / iPhone AR | Free (App Store page returned 404 on 2026-12-03, so current availability is unverified) | Travel through the left main coronary artery, meet blood flow and plaques, be introduced to interventional treatment | not stated | Students, public | S (conference paper, via search summary) | https://experts.umn.edu/en/publications/innovative-augmented-reality-applications-for-cardiac-physiology-/ |
| 14 | Harvis | Duke University (Randles lab), 2020 | zSpace and HTC Vive, research tool | Not a product | Modify a patient-specific vessel (place a stent or conduit, widen or narrow it) and view simulated flow; user study n = 26 | task-based | Clinicians, researchers | S, R | https://scholars.duke.edu/publication/1442301 ; https://www.sciencedaily.com/releases/2020/05/200513135519.htm |
| 15 | In-vessel VR catheter navigation | UW Medicine / Pyrus Medical, 2019 | Headset plus electromagnetically tracked catheter | Research prototype | Steer a real catheter while standing "inside" the 3D vessel model; phantom tests about 40 s faster than X-ray guidance | task-based | Interventional radiologists | R | https://newsroom.uw.edu/blog/swimming-corpuscles-vr-puts-radiologist-inside-vessels |
| 16 | zSpace cardiac lesson | zSpace (stereo display with stylus), studied 2019-2022 | Semi-immersive desktop 3D, not a headset | School licence | Grab, rotate and dissect a beating heart with a haptic stylus; follow blood through the chambers | one lesson | Grades 6 and 9 in the study | S | Hite et al. 2022, J Computer Assisted Learning - see Q5 |
| 17 | Human Anatomy VR family (atlases) | Virtual Medicine; DigitalSolutionsVR; others | Quest standalone | About USD 6-20 per third-party tracker and store snippets (may be stale) | Atlas: select, hide, rotate organs; a cardiovascular layer with vessels; no cell scale, no disease story | free exploration | Medical and nursing students | T | https://www.meta.com/experiences/human-anatomy-vr-complete-edition/1432333916895911/ ; https://www.meta.com/experiences/human-anatomy/7211617352230732/ |
| 18 | Body Cell VR; The VR Cell | Small studios | Quest standalone | Listed on the Meta store; Body Cell VR 3.3 from 12 reviews | Guided tours of a cell and organelles (not blood) | short | School | T (search summary of store pages) | https://www.meta.com/experiences/body-cell-vr/4607372665981487/ ; https://www.meta.com/experiences/the-vr-cell/24816110157981581/ |
| 19 | Angioplasty VR Simulator | Hobby project on itch.io | PC VR | Free | Perform an angioplasty in VR; fidelity unknown | short | none stated | T (search summary) | https://akshaysharmadev.itch.io/angioplasty-vr-simulator |
| 20 | HoloLens statin education app | Dutch university hospitals, 2021 | HoloLens (mixed reality) | Research prototype | Patients after a heart attack watch how statins act; 22 patients completed the study | short | Adult patients | S | https://research.tudelft.nl/files/149577195/ztab053.pdf |
| 21 | Understanding Heart Attack (Quest); XR Heart Attack (iPhone / iPad AR, free) | XR Anatomy Ltd (UK); year not stated | Quest standalone, mixed reality; phone AR companion | On the Meta store; price not readable | Five narrated steps: inside a healthy artery (three wall layers, select labels) -> stable versus vulnerable plaque (core and covering, narrowing) -> damaged plaque surface and clot (turn the artery to see the obstruction) -> the heart muscle supplied by the blocked artery -> ECG vectors beside a 3D heart. Rotate, zoom, select labels. The maker's page mentions no individual cells, no flow, no rupture event, no stent, and says site content is made "with AI assistance"; no medical reviewer is named | capture clips of 1-5 min each; total not stated | Not stated ("an educational experience") | T | https://xranatomy.com/understanding-heart-attack ; https://www.meta.com/experiences/understanding-heart-attack/8818707444807945/ |
| 22 | Understanding Heart Attack in Women - Sit and Learn | Listed on the Meta store (maker not readable; presumably the same publisher - unverified) | Quest standalone, seated | Price not readable | Seated module on heart structure, symptoms, prevention and treatment | not stated | 13+ (search summary of the listing) | T (summary) | https://www.meta.com/experiences/understanding-heart-attack-in-women-sit-and-learn/3549375225189016/ |
| 23 | Evolver | Marshmallow Laser Feast with Fraunhofer MEVIS and others, 2022 | Location-based VR; the Tribeca version ran on standalone Quest; no home release found | Ticketed venues (for example Marina Bay Sands, 21 Mar - 16 Aug 2026) | Free-roaming, 4-6 visitors together; follow a breath from the lungs through the heart and blood to a single cell; narrated by Cate Blanchett; blood shown as a particle flow built from measured flow data | 24-25 min (two venues) | General public | R (interview, maker's page) | https://marshmallowlaserfeast.com/project/evolver ; https://voicesofvr.com/1104-tribeca-xr-evolver-is-an-awe-inspiring-fluid-dynamics-simulation-of-human-blood-flow-giving-an-embodied-experience-of-interbeing/ |
| 24 | Inner Voyage VR; Awake Heart | EuphoriaXR (client work); Awake Heart on the Meta store | Quest 3 standalone | Client deployment; store listing | Heart model with guided scenes on pressure, rhythm, hypertension and lifestyle (Inner Voyage); heart anatomy and physiology (Awake Heart). Neither page mentions plaque, clot or stent | not stated | Medical students; one store reviewer of Awake Heart suggests middle / high school | T | https://euphoriaxr.com/work/vr-heart-simulation-medical-training/ ; https://www.meta.com/en-gb/experiences/awake-heart/4616603668383139/ |

Observations (opinion, from the table):
- Standalone-Quest content about blood and the heart is an atlas (17), a cell tour (18), a heart model (24) or a labelled
  disease model (21). The bloodstream rides (1, 7, 8, 9, 10) are passive films; the interactive pieces (4, 14, 15) are for
  clinicians and run on a PC.
- Row 21 is the direct competitor on topic and device. On the evidence of its own page it is a model-and-labels explainer:
  the user rotates, zooms and turns the artery and selects labels; the page names no cell, no flow and no treatment. Its
  first step is headed "inside the artery" and one store summary says "inside a diseased human heart", so whether the user
  is ever placed inside the lumen is NOT clear from text. It should be run by the owner before the competition entry is
  written (see Open questions).
- The only school-age pieces about clotting or plaque with a "you are inside the vessel" view were made as marketing or
  outreach for drug companies (5, 9).
- WebXR: one web-based example was found (11) and its platform has been shut down. No public WebXR artery lesson was found.
- Every "ride" in the list moves the viewer along the vessel. None was found that keeps the viewer still in a fixed frame while
  the blood moves past, which is the approach this project's comfort rules require.

### Q2 Non-VR interactive 3D and games

- Answer: the non-VR works worth learning from are (a) two evaluated "inside the body" games, Immune Attack and Re-Mission,
  which show that a first-person role inside the body can teach and change behaviour when the game mechanic IS the biology;
  (b) the Blood Typing Game, which shows that a small web game with a patient to save reaches very large numbers of teenagers;
  (c) research visualisations that are the honest reference for what blood really looks like at cell scale (HemoCell,
  Nanoscape); (d) walk-through museum pieces. No web game or interactive 3D piece specifically about plaque growth and
  rupture with a published evaluation was found.
- Claim type: documented per row. Access date for all rows: 2026-12-03. WebFetch failed for most full texts on this date;
  rows marked (summary) were read through search-engine result summaries and must be re-opened by the fact-checker.

| Work | Maker, year | Form | What the player does | Evidence of effect | What to learn from it | Seen as | Source |
|---|---|---|---|---|---|---|---|
| Immune Attack | Federation of American Scientists with Brown University, USC and Escape Hatch Entertainment, 2008 | Free PC 3D game, grades 7-12 | Pilots a nanobot through blood vessels and connective tissue; trains immune cells to fight an infection | Controlled classroom comparison against a control game: about 12 versus about 8 correct of 27 questions, n about 180 versus 160, and higher confidence (Stegman 2014, Faraday Discussions; numbers read from the author's slides and search summaries, full text not opened) | The mechanic maps onto the science (the player triggers the real steps of leukocyte recruitment), and the "nanobot pilot" framing is accepted by 12-18-year-olds. The same framing as this project's "nano-medic" | S (summary) | https://pubs.rsc.org/en/content/getauthorversionpdf/C4FD00014E ; https://pmc.ncbi.nlm.nih.gov/articles/PMC4489431 |
| Re-Mission | HopeLab, 2006 | PC third-person shooter inside the body of a cancer patient | Destroys cancer cells, manages side effects | Randomised trial at 34 centres: better drug adherence (measured objectively), self-efficacy and knowledge than a control game; self-reported adherence, stress and quality of life did not change (Kato et al. 2008, Pediatrics 122:e305) | A health message delivered through play can move real behaviour, but only on the measures the gameplay rehearsed. The project's "call 103" and "risk factor" messages need a rehearsed action, not a closing slide | S (summary) | https://clinicaltrials.gov/study/NCT00425139 ; https://cdgr.ucsb.edu/node/844 |
| The Blood Typing Game | Nobelprize.org, 2012 (rebuilt 2021) | Free 2D web game, ages 14-17 | Types a patient's blood and gives the right transfusion | No controlled study found; "Best Game" of the Swedish Learning Awards 2012; about 200,000 visits between February 2012 and the award press release (maker's own figure) | One patient, one decision, immediate consequence; very short; runs in any browser. Scene 4 ("save Dorj") has the same shape | T | https://educationalgames.nobelprize.org/educational/medicine/bloodtypinggame/ ; https://www.mynewsdesk.com/us/nobelprize.org/pressreleases/educational-game-on-blood-typing-wins-2012-best-game-category-747142 |
| Nanoscape | UNSW / University of Queensland team (Kadir et al.), 2021 | Real-time interactive 3D cell-surface environment, described in eLife | Free exploration of a tumour microenvironment at molecular scale | No learning study; the paper documents where the artists kept measured sizes and densities and where they deliberately reduced them for legibility and frame rate | A published precedent for stating in writing which densities are true and which are reduced - the "honest exaggeration" label this project plans | S (summary) | https://elifesciences.org/articles/64047 |
| HemoCell | University of Amsterdam, 2017 onwards | Open-source cell-resolved blood-flow simulation (not a teaching product) | none | Validated mechanical models of red cells and platelets; reproduces margination and the cell-free layer | Its published snapshots show what a vessel at realistic haematocrit looks like: red cells packed and deformed, platelets as small particles near the wall. The honest reference against which every animation in Q3 can be judged | S (summary) | https://pmc.ncbi.nlm.nih.gov/articles/PMC5539232 ; https://pdf.arxiv.org/pdf/2305.02752 |
| The Giant Heart | Franklin Institute, 1954, rebuilt in "Body Odyssey" 2024 | Walk-through physical model | Walks the route of a blood cell to a heartbeat soundtrack; can sync the heart to the visitor's own pulse | No study found; it has stayed open for 70 years | Sound (the heartbeat) and the visitor's own pulse carry much of the experience. Cheap in VR | R | https://www.fi.edu/en/exhibits-and-experiences/giant-heart ; https://whyy.org/articles/franklin-institute-body-odyssey-giant-heart/ |
| Voka 3D atherosclerosis models | Voka, current | Interactive 3D pathology models in an app | Rotate and section an artery with plaque stages | none found | Sectioned-wall view (cutaway through intima and media) is the standard way to show that plaque is in the wall; worth copying as a cockpit screen | T (summary) | https://voka.io/3d-models-diseases-and-disorders/vascular-diseases/atherosclerosis/ |

Found but not verified well enough to describe: "HeartAttack 3D" and "Happy Heart" (a cardiovascular-health game tested with
649 adolescents in Nepal) appeared in search summaries only; they teach risk factors, not the mechanism.
Not found: an HHMI, PhET or BioDigital interactive specifically on plaque rupture; a search on BioDigital returned nothing usable.

### Q3 High-end medical animations and look rules

- Answer: twelve works are listed. For each, the table separates what a source documents about how it was made from this
  agent's reading of why it works. IMPORTANT LIMIT: this agent cannot play video. Nothing below was watched during this
  session. "Documented" cells come from makers' pages, festival archives and interviews. "Look rule" cells are opinion:
  they combine those documented facts with the published design principles of Jantzen, McGill and Jenkinson (2024) and with
  the agent's general prior familiarity with the genre. Before any rule enters `docs/art/ART_BIBLE.md`, `cell-lookdev-artist`
  (or the owner) must watch the linked piece and confirm it.
- All works are copyrighted. They are linked as references only; nothing is to be downloaded or traced (see Assets table).
- Access date for all rows: 2026-12-03.

| # | Work | Maker, year, recognition | Documented facts about the making and the picture | Reusable look rule (opinion) | Source |
|---|---|---|---|---|---|
| A1 | "Atherosclerosis" | Nucleus Medical Art (dir. Thomas Brown), 2009; accepted to the SIGGRAPH 2009 Computer Animation Festival (acceptance, not a prize) | Told "from the point of view of a cell"; the viewer is inside the artery, not looking at a cross-section; hand-held-style camera; the scene and camera pulse when blood rushes past; red cells are a particle system; smooth-muscle cells use soft-body dynamics for a "squishy" look; macrophage pseudopods built from hair geometry; depth of field pushed at the clot to give scale; 5 animators, about one month | Being inside the lumen is the genre's strongest device and is exactly this project's cockpit. Take: (1) the whole scene breathes with the pulse (wall radius, cell speed, light level, sound), (2) soft, slightly wobbling cells instead of rigid props, (3) one "hero" moment with exaggerated depth separation. Do NOT take the hand-held camera: in VR the camera is the student's head | https://history.siggraph.org/?p=49628 ; https://www.renderosity.com/article/14657/georgia-based-nucleus-medical-art-dives-deep-into-cinema-4d-to-create-an-up-close-and-personal-perspective-on-a-widespread-disease |
| A2 | "Heart Attack Due to Atherosclerosis" (update of A1) | Nucleus Medical Media, 2014 update announced on the 2009 video; YouTube id wbShOXhO6p8 per a search summary | Starts with endothelial damage; a white cell enters the wall and becomes a macrophage that takes up cholesterol; ends with clot and infarct (third-party description; the original page returned 404) | The story order (damage -> LDL in -> monocyte in -> foam cell -> cap -> rupture -> clot) is the same as CONCEPT section 2; it is the mainstream script and the baseline a jury will have seen | https://www.hcplive.com/view/animation-heart-attack-due-to-atherosclerosis (404 on 2026-12-03; content known from search summary only) |
| A3 | "The Inner Life of the Cell" | XVIVO for Harvard MCB, 2006; premiered at the SIGGRAPH 2006 Computer Animation Festival; shown at MoMA and other museums (maker's page) | 8.5 minutes; 14 months of production; opens with a white cell rolling along the vessel wall and squeezing through it; the makers state that they spaced objects out and removed clutter compared with a real cell so that the viewer can follow the focus | The reference for leukocyte rolling and transmigration (Scene 2). Take: one protagonist cell followed through a whole process; slow, continuous motion; music instead of constant narration. Do not take the emptiness - see Q4 E1 | https://xvivo.com/?p=9747 ; https://en.wikipedia.org/wiki/The_Inner_Life_of_the_Cell (pointer) |
| A4 | "Protein Packing" | XVIVO for Harvard, 2013 | Made as a sequel that shows a crowded molecular environment and Brownian motion (maker's page) | A studio correcting its own famous simplification is a precedent a jury understands: show the tidy view, then switch on "real density" | https://xvivo.com/?p=9747 |
| A5 | "Doptelet Mechanism of Action" | iso-form, 2024; SIGGRAPH 2024 Electronic Theater | Platelet production by megakaryocytes and release into the bloodstream; the team names the move from organism scale to molecular scale as the constant difficulty and says there are no "real spaces in the human body" | The current top tier for platelets. Take: scale transitions are designed as events with a clear anchor (this project's dial with a fade is the same idea); environments are full, never an empty tube | https://history.siggraph.org/?p=163414 ; https://blog.siggraph.org/?p=18471 |
| A6 | "What happens during a heart attack?" | TED-Ed, educator Krishna Sudhir, director and animator Chadwick Whitehead, 2017; about 9.2 million views counted on the lesson page | About 5 minutes, 2D stylised; plaque, rupture or crack, clot "in minutes", symptoms and treatment in one arc (search summary of the transcript) | Proof that a flat, stylised, non-photoreal treatment can carry this exact story to millions; pacing: one idea per 20-30 seconds. Use for the classroom-screen intro, not as a VR look | https://ed.ted.com/lessons/what-happens-during-a-heart-attack-krishna-sudhir |
| A7 | "Evolver" (VR) and "The Beauty of Blood Flow" (film) | Marshmallow Laser Feast with Fraunhofer MEVIS, 2022 / 2017-2024; Tribeca 2022, Cannes Immersive Competition 2024; Raw Science Film Festival industry awards | Blood flow driven by measured flow data from Fraunhofer MEVIS; rendered as a particle fluid; particle size, colour and "how velocity affects colour" were tuned on a timeline; the body is about 100 feet tall and the skin is invisible; the Tribeca version ran on a standalone Quest; free-roaming, 4-6 visitors at a time; runtime given as 24-25 minutes by two venues | The only work found that is both high-art and standalone-Quest. Take: flow itself is the subject - millions of small light points whose colour encodes speed read as "fast centre, slow wall" without a single label; darkness around the flow hides the lack of geometry. This is a cheap, GPU-particle look for the far lumen in Scene 1 | https://marshmallowlaserfeast.com/project/evolver ; https://voicesofvr.com/1104-tribeca-xr-evolver-is-an-awe-inspiring-fluid-dynamics-simulation-of-human-blood-flow-giving-an-embodied-experience-of-interbeing/ ; https://mevis.fraunhofer.de/en/press-and-scicom/institute-news/2024/industry-award-for-best-animation-at-raw-science-film-festival-2024.html |
| A8 | Malaria lifecycle (2016) and other WEHI.TV films | Drew Berry, Walter and Eliza Hall Institute; an Emmy for the series his DNA animation was made for | The institute states that all features are to scale, including blood vessels and human cells, and that blood-flow patterns were modelled; Berry: "accurate to scale, accurate to speed", then adjusted to be watchable | The accuracy benchmark in the field and a usable formula for the on-screen honesty label: true scale first, then slow it down and say so | https://www.wehi.edu.au/wehitv ; https://www.eurekalert.org/news-releases/924792 |
| A9 | "Blood clotting" health video | A.D.A.M. on MedlinePlus (US National Library of Medicine), reviewed 2026-04-11 | Cut in a small artery; platelets gather, release signals, form a plug; clotting factors produce fibrin strands; days later the clot dissolves | The standard patient-education telling and the simplest correct order of events for Scene 3: platelets first, fibrin second, red cells trapped third | https://medlineplus.gov/ency/anatomyvideos/000011.htm |
| A10 | "Platelet ultrastructure"; "Carotid artery stenting" | VOKA, current portfolio; several marketing-industry awards for other pieces | Platelet shown with internal structure, cytoskeleton and membrane proteins; stenting piece sold on "technical precision"; expert review of storyboards claimed | Device shots are won by precise mechanical motion (crimped -> expanded strut pattern), not by tissue detail | https://voka.io/3d-medical-animation-services/angiology/ |
| A11 | Coronary stent placement animation | Mayo Clinic News Network | Collapsed stent on a balloon is guided to the blockage; the balloon inflates; the stent expands and locks in place | The minimal correct beat list for Scene 4 (wire -> balloon -> stent expands -> balloon out -> stent stays) | https://newsnetwork.mayoclinic.org/discussion/learn-about-coronary-angioplasty-and-stents/ (page returned 403 to this agent; content from search summary) |
| A12 | Four platelet-biology videos (single-cell signalling up to thrombus formation in flow) | University of Wuerzburg, Chair of Bioinformatics | Research visualisations across scales (search summary; the page did not load) | Possible simulation-based reference for thrombus growth under flow; must be opened and checked | https://www.biozentrum.uni-wuerzburg.de/bioinfo/computing/np/ |

Studios searched for a specific atherosclerosis or thrombosis piece without finding one that could be verified: Random42 (only
the von Willebrand VR piece and the studio's general claim to be a "multi-award winner"), Hybrid Medical Animation (nothing
returned), Nature Reviews Cardiology video page (login redirect), Association of Medical Illustrators Salon (award lists
found for 2018-2025, none on plaque or clotting identified).

Published design principles that can be cited for look decisions (documented):
- Jantzen, McGill and Jenkinson, "Design principles for molecular animation", Frontiers in Bioinformatics 2024: twelve
  principles; the ones that transfer to cell scale are "many instances exist", "not all instances change state",
  "unproductive collisions occur more often than productive ones", "landscapes are crowded and diverse", and that light
  effects such as caustics and god rays do not exist at molecular scale. They also recommend saturated colour for the focus
  and less saturated colour for context, arrows / glows / labels to steer attention, and an on-screen timescale.
  https://www.frontiersin.org/journals/bioinformatics/articles/10.3389/fbinf.2024.1353807/full (accessed 2026-12-03)
- Jenkinson and McGill, CBE-Life Sciences Education 2012;11:103-110: of four variants of a receptor-binding animation, the most
  complex one (with crowding and random motion) gave the best understanding (abstract-level reading, via search summary).
  https://pmc.ncbi.nlm.nih.gov/articles/PMC3292069/ (not opened; verify)
- Goodsell and Johnson, "Filling in the gaps: artistic license in education and outreach", PLoS Biology 2007;5:e308: artistic
  licence is unavoidable and must be applied consciously. https://pmc.ncbi.nlm.nih.gov/articles/PMC2121112/ (not opened; verify)

### Q4 Scientific accuracy audit

- Answer: sixteen recurring errors or simplifications are listed (E1-E16). For each: what is shown, who shows it and how
  that attribution is known, and what is correct with a source.
- LIMIT that must not be hidden: this agent could not watch any video or run any app. The "who shows it" column therefore
  uses three evidence levels and only the first two are evidence:
  [text] = the work's own description or narration, as documented by a cited page, says it;
  [maker] = the maker states the simplification;
  [expected] = typical for the genre in the agent's prior knowledge, NOT checked today - a hypothesis for the fact-checker
  or the owner to confirm by watching. An audit sheet for that check is in the appendix.
- "Correct" facts are pointed to sibling reports by question number where those reports already answer them
  (R1 = `docs/research/R1-blood-and-wall-appearance.md`, R2 = `docs/research/R2-haemodynamics-numbers.md`; both were
  `Status: draft` on 2026-12-03, R2 Q9-Q12 still empty). A number repeated here from R1 or R2 is theirs to defend.
- Claim type: documented for the "correct" column where a source is given; opinion for every [expected] attribution.

| id | What is shown | Who shows it | What is correct | Source for the correct version |
|---|---|---|---|---|
| E1 | Cell density far too low: a wide clean tube with a few dozen red cells drifting in clear fluid | [maker] The Inner Life of the Cell - the studio says it spaced objects out and removed clutter (at molecular scale); [expected] The Body VR, Fantastic Voyage VR, Virtuali-Tee 360 clip, most stock "blood flow" animation | Whole blood is about 45% red cells by volume, about 5 million per microlitre; R2 Q5 computes about 35 million red cells in a 1 mm length of a 3 mm artery. At true density the far wall cannot be seen through the blood | R2 Q5; R1 Q3; XVIVO statement https://xvivo.com/?p=9747 (2026-12-03); cell-resolved simulation pictures: HemoCell https://pmc.ncbi.nlm.nih.gov/articles/PMC5539232 |
| E2 | Platelets missing, or as large as red cells, or shown as balls or as small red cells; equal numbers of each cell type | [expected] most bloodstream rides and stock animation | Platelets are 2-3 micrometre smooth discs; R1 Q3 gives per microlitre about 5 million red cells, 150,000-400,000 platelets and 4,500-11,000 white cells, and derives about 20 red cells per platelet (range 11-36) and 1 white cell per 450-1,200 red cells; platelets concentrate near the wall | R1 Q2, R1 Q3; R2 Q7 |
| E3 | Red cells as rigid, glossy, saturated-red "doughnuts", all face-on to the camera, never touching or deforming | [expected] almost universal; A1 is a partial exception by design intent (soft-body dynamics were used for smooth-muscle cells; red cells were particles) | Biconcave disc that deforms, tumbles and is seen at every angle; surface matte and featureless; R1 Q1 reports that a single red cell seen alone is pale yellow-orange and that the red colour comes from many cells in depth | R1 Q1; R1 Q8 |
| E4 | Uniform plug flow: every cell at the same speed, no pulse, no slower layer at the wall | [text] The Body VR and the 360 rides describe "travel through the bloodstream", i.e. the viewer rides with the cells, which removes any visible velocity profile; [maker] A1 does make the scene pulse | Laminar, pulsatile, near-parabolic profile; a thin cell-free plasma layer at the wall | R2 Q3, R2 Q2, R2 Q6 |
| E5 | Blue ("venous") and red ("arterial") cells or vessels presented as the real colours | [expected] school diagrams and atlas apps, where red arteries and blue veins are the usual drawing convention (not checked in the apps of Q1 row 17); blood misconceptions in future teachers are documented (Pelaez et al. 2005; a separate study reports the belief that blood is blue) | Deoxygenated blood is dark red; a coronary ARTERY carries oxygenated blood, so nothing in this lesson is blue | R1 Q8; Pelaez et al., Adv Physiol Educ 2005;29:172-181 (existence confirmed, text not opened) https://pubmed.ncbi.nlm.nih.gov/?term=Pelaez+blood+circulation+misconceptions (pointer) |
| E6 | Plaque drawn as a yellow lump sitting on the inner surface, inside the lumen, like scale in a pipe | [text] patient pages word it both ways: Harvard Health has plaque "on the inner walls" on one page and "inside artery walls" on another; the American Heart Association says the wall thickens; [expected] many animations | Plaque grows inside the intima, under the endothelium. The artery first enlarges outwards and the lumen stays nearly normal until the lesion fills about 40% of the area inside the internal elastic lamina (Glagov et al. 1987, 136 hearts) | R1 Q6; Glagov et al., N Engl J Med 1987;316:1371-1375, doi:10.1056/NEJM198705283162204 (via search summary 2026-12-03); https://www.health.harvard.edu/heart-health/our-evolving-understanding-of-the-problem-with-plaque |
| E7 | "Cholesterol clogs the pipe": the artery narrows steadily until it closes, and that closing is the heart attack | [text] documented as the dominant lay model since the 1950s (Rothberg 2018) | An inflammatory disease of the wall; infarction often arises "at a site of insignificant stenosis"; a plaque with about 30% narrowing can rupture and occlude the vessel through thrombosis | Rothberg MB, Cleve Clin J Med 2018;85:105-121 https://www.ccjm.org/content/85/2/105 (2026-12-03); R2 Q10 (empty on 2026-12-03) |
| E8 | Rupture is the only route to a clot | [text] A1 (SIGGRAPH description: the cap "eventually ruptures"), A6, BHF patient text ("if a plaque cracks"); also `docs/CONCEPT.md` section 2 | Superficial erosion (no tear) causes a substantial minority of coronary thromboses: pooled autopsy prevalence about 31% (Partida et al. 2018); an OCT series found erosion in 29.8% of STEMI and 47.9% of NSTE-ACS | Partida, Libby et al., Eur Heart J 2018 https://pmc.ncbi.nlm.nih.gov/articles/PMC5991215 ; Libby, Pasterkamp, Crea, Jang, Circ Res 2019;124:150-160 https://pmc.ncbi.nlm.nih.gov/articles/PMC6447371 (both via search summary 2026-12-03) |
| E9 | The clot is made of plaque debris that breaks off and lodges downstream | [text] A1: the festival description says plaque fragments "can lodge downstream and form a clot" | The occluding thrombus forms in place on the ruptured or eroded surface (platelets, then fibrin, then trapped red cells); downstream embolisation of fragments happens but is not the main mechanism | R1 Q7; SIGGRAPH archive text https://history.siggraph.org/?p=49628 (2026-12-03) |
| E10 | Clot shown as a solid dark-red blob of red cells, or as a yellow fatty plug | [expected] common | R1 Q7 reports that aspirated coronary thrombi are mostly fibrin, with a platelet-rich "white" part at the plaque and a red-cell-rich "red" part where flow has stopped; fibrin fibres are about 0.1 micrometre thick, far thinner than usually drawn | R1 Q7 |
| E11 | Plaque grows in seconds with no clock; the viewer cannot tell decades from minutes | [expected] most animations compress without a visible time scale; none of the works in Q3 documents an on-screen time scale | Decades for the plaque, minutes for the thrombus. Jantzen et al. recommend showing a timescale; Berry's formula is true speed first, then slowed and said so | R1 Q6; https://www.frontiersin.org/journals/bioinformatics/articles/10.3389/fbinf.2024.1353807/full |
| E12 | Rupture as an explosion or eruption with flying debris | [expected] dramatic animations | A tear in a thin cap, usually at the plaque shoulder, that exposes the core to blood | R1 Q7 |
| E13 | Stent: wires as thin as a cell, or the stent "scrapes" or removes the plaque; stents presented as preventing future heart attacks in general | [expected] patient animations; [text] A11's wording is correct (expands and stays) | R1 Q9 covers strut size against cells (struts are many red-cell diameters thick). The balloon and stent push the plaque outwards into the wall; nothing is removed. In stable disease, stenting on top of medicines did not reduce death or infarction (COURAGE and 61 pooled trials, as summarised by Rothberg 2018); the lesson's stent is used in an acute infarction, which is a different situation, and the debrief should not generalise | R1 Q9; Rothberg 2018 https://www.ccjm.org/content/85/2/105 |
| E14 | Purposeful cells: platelets "rush to" the wound, white cells "hunt", LDL "attacks" | [text] A9 wording ("platelets gather", chemicals "attract" more) is mild; game framings (Immune Attack, Re-Mission) are purposeful by design | Cells are carried by the flow; contact is by collision and margination; most contacts do not stick. The animation principles "unproductive collisions occur more often than productive ones" and "not all instances change state" apply | R2 Q7, R2 Q8; Jantzen et al. 2024 (as above) |
| E15 | LDL particles shown as visible balls comparable to cells with no scale note | [text] A1: cholesterol particles are cloned objects that "infiltrate" the wall in the same shot as cells | LDL particles are about 18-28 nm across depending on subclass and method, i.e. roughly 300-400 times smaller than a red cell (ratio computed here from R1's 7.8 micrometre red cell). They can only be shown by a labelled exaggeration or a further scale step | Lipids Health Dis 2021 review https://link.springer.com/article/10.1186/s12944-021-01501-0 (via search summary); R1 Q1 |
| E16 | Scanning-electron-microscope false colour or stain colour presented as the living colour; underwater light shafts and caustics | [expected] widespread; principle 8 of Jantzen et al. names caustics and god rays as wrong at molecular scale | SEM has no colour; histology colours are stains. At cell scale (micrometres) ordinary light scattering does apply, so translucency and haze are legitimate; below the wavelength of light (LDL, fibrin fibre thickness) "shiny solid" looks are a convention and should be labelled | R1 Q8; Jantzen et al. 2024 |

What this means for the build (opinion):
- The errors a jury member with medical training will notice first are E6/E7 (lump in the pipe), E1 (empty tube) and E2
  (no platelets). The lesson concept already avoids E6/E7 in words ("LDL particles slip into the wall"); the picture must
  also show the plaque under an intact endothelium with the vessel bulging outwards before the lumen narrows.
- E8 is an error in the project's own concept, not only in other people's work: Scene 3 shows rupture only. One sentence in
  the debrief ("about a third of clots form on a plaque whose surface is worn away rather than torn") would fix it, after
  `biomedical-content-expert` checks the number.
- E1 cannot be shown literally on a standalone headset (35 million cells per millimetre). The honest solution used by
  Nanoscape and admitted by XVIVO is to reduce density and say so; this project's always-on label is the place.

### Q5 Evidence on learning

- Answer in one paragraph: headsets reliably raise presence, interest and enjoyment; they do not reliably raise test scores,
  and in several well-controlled experiments a plain slideshow, desktop version or video taught the same or more. Pooled
  effects of immersive VR on learning are small to moderate and vary a lot between studies. What separates the VR lessons
  that taught from those that did not is instructional design added around the immersion: pre-training on names and parts
  before the headset goes on, breaking the experience into short segments, making the learner produce something (a summary,
  an enactment, a prediction) between segments, and steering attention with signals. The most directly relevant experiment
  used a bloodstream-and-cell tour (the same kind of product as row 1 of Q1) and found that students who watched it in a
  headset scored lower than students who read slides - until summarising pauses were added.
- Honesty about this section: all numbers below were read from abstracts or from search-engine summaries of abstracts on
  2026-12-03; no full text was opened (fetching failed or was paywalled). Effect sizes that could not be retrieved are
  written "not retrieved", never guessed. Every row must be re-opened by the fact-checker.
- Claim type: documented (abstract level).

Studies of body, blood and circulation content

| Study | Learners, n | Design | Content and device | Result | Quality note | Source |
|---|---|---|---|---|---|---|
| Parong and Mayer 2018, J Educ Psychol 110:785-797 | University students; n not retrieved | Two randomised experiments | A biology lesson on "how the human body works" - a headset tour of the bloodstream and a cell - versus a self-paced desktop slideshow; Exp. 2 added summarising after segments | Slideshow group scored higher on the post-test; headset group reported more motivation, interest and engagement; adding a generative summarising step to the VR lesson improved learning. Effect sizes not retrieved (a later paper took d = 1.12 from this study for a power analysis; which contrast is not known) | Randomised, strong lab, adults, immediate test only | https://www.ovid.com/journals/jedup/pdf/10.1037/edu0000241~learning-science-in-immersive-virtual-reality (doi:10.1037/edu0000241) |
| "Facilitating learning in immersive virtual reality: Segmentation, summarizing, both or none?", J Comput Assist Learn 2023;39:218-230, doi:10.1111/jcal.12741 (listed on a University of Copenhagen research profile; author names not retrieved) | 190 students, grades 6-7 | Randomised, four conditions | An immersive VR lesson on the human body | Segmentation or summarising each improved transfer versus control, not factual knowledge; combining both added nothing. Effect sizes not retrieved | Randomised, the right age group, classroom setting; the closest published analogue to this project | https://researchprofiles.ku.dk/da/publications/facilitating-learning-in-immersive-virtual-reality-segmentation-s/ |
| Bennett and Saunders 2019, J Microbiol Biol Educ 20(2) | 62 undergraduates | One group, survey after the session; opt-out to a video allowed | The Body VR: Journey Inside a Cell, about 12 min, on HTC Vive, followed by a timed team card-sorting task | Engagement results reported; learning-gain numbers not retrieved | Weak: no control group, self-report | https://pmc.ncbi.nlm.nih.gov/articles/PMC6656432 |
| Hite, Jones, Childers and colleagues 2022, J Comput Assist Learn | Grade 6 (n = 75) and grade 9 (n = 76) | Pre / post, no control group | One lesson on the heart with a stereo 3D display and haptic stylus (zSpace), not a headset | Both grades gained on heart anatomy and on blood flow through the chambers; only grade 9 gained on pulmonary circulation | Medium-weak: no control; useful because grade 9 is this project's age | https://repository.lib.ncsu.edu/server/api/core/bitstreams/8000f3bc-bd8a-4100-bd05-f10bdf4e034d/content (not opened) |
| Yesiltas and Tas 2021, Rev Sci Math ICT Educ 15(2):31-60 | Grade 6; the first author's thesis on the same topic reports 108 students in three groups of 36 (not confirmed for the article) | Quasi-experimental, VR versus animation versus control | Circulatory system unit with VR software | VR group: higher achievement and "cognitive level", lower reported cognitive load | Weak-medium: quasi-experimental, single site, device and software not retrieved | https://pasithee.library.upatras.gr/review/article/view/3816 |
| Stegman 2014, Faraday Discussions (Immune Attack) | Grades 7-12; about 180 versus 160 | Control-game comparison in classrooms | Desktop 3D game inside blood vessels (not VR) | About 12 versus 8 correct of 27; more confidence | Medium: assignment procedure unclear in the summaries | https://pubs.rsc.org/en/content/getauthorversionpdf/C4FD00014E |

Studies of immersive science lessons in general

| Study | Learners, n | Finding | Source |
|---|---|---|---|
| Makransky, Terkildsen and Mayer 2019, Learning and Instruction 60:225-236 | 52 university students | Same lab simulation on a headset versus desktop: more presence (d = 1.30), LESS learning (d = 0.80), higher EEG-measured cognitive load (d = 0.59) | https://imotions.com/blog/adding-immersive-virtual-reality-to-a-science-lab-simulation-causes-more-presence-but-less-learning (abstract quoted in search summary) |
| Meyer, Omdahl and Makransky 2019, Computers and Education 140:103603 | 118 participants | A lesson on cells in VR or video, with or without pre-training: in VR pre-training improved knowledge (d = 0.81), transfer (d = 0.62) and self-efficacy (d = 0.64); no effect of pre-training in the video condition | https://researchr.org/publication/MeyerOM19 ; doi:10.1016/j.compedu.2019.103603 |
| Makransky, Andreasen, Baceviciute and Mayer 2021, J Educ Psychol 113:719-735 | Sample not retrieved | Students liked VR more and felt more presence but did not learn more than from video; acting the procedure out with real objects afterwards helped after VR and not after video | https://uploads-ssl.webflow.com/5f8eb6bc5f4fd21c400db907/5fa80a3f2e00ffdc6ceda12d_ImmersiveVRandGLSinImmersiveVirtualReality_accepted_version_DOI_C.pdf (not opened) |
| Makransky and Mayer 2022, Educ Psychol Rev 34:1771-1798 | 102 middle-school students | A virtual field trip by headset versus the same content as 2D video, inside a six-lesson unit: the headset group understood more and enjoyed more (effect sizes not retrieved) - a case where VR won, with a lesson embedded in classroom teaching | https://link.springer.com/article/10.1007/s10648-022-09675-4 ; https://pmc.ncbi.nlm.nih.gov/articles/PMC9023331 |
| Albus and Seufert 2022, Frontiers in Education 7:916105 | 96 participants | Signals (annotations) in a 360-degree desktop environment lowered extraneous load; transfer did not differ; recall result not retrieved | https://www.frontiersin.org/articles/10.3389/feduc.2022.916105/full |
| Wu, Yu and Gu 2020, Br J Educ Technol (meta-analysis) | Headset studies | Pooled effect of headset VR versus non-immersive teaching: small, ES = 0.24; moderated by how the lesson is implemented | doi:10.1111/bjet.13023 https://zendy.io/title/10.1111/bjet.13023 |
| Coban, Bolat and Goksu 2022, Educ Res Rev (meta-analysis) | 48 experimental studies 2016-2020; 3,179 students, 847 of them K-12 | Overall g = 0.38; K-12 g = 0.61, higher education g = 0.31 | https://www.sciencedirect.com/science/article/abs/pii/S1747938X22000215 (via search summary) |
| Villena-Taranilla and colleagues 2022, Educ Res Rev 35:100434 (meta-analysis, K-6) | Primary school | Positive effect; value not retrieved (a later review gives 0.24-0.57 for three meta-analyses together) | doi:10.1016/j.edurev.2022.100434 |
| Makransky and Petersen 2021, Educ Psychol Rev 33:937-958 (theory, CAMIL) | - | Learning in VR runs through presence and agency; these act on interest, motivation, self-efficacy, embodiment, cognitive load and self-regulation (factor list from a secondary source) | https://link.springer.com/article/10.1007/s10648-020-09586-2 |

Design features and how well each is supported (documented where a row above is named, otherwise opinion)

| Feature | Evidence | Strength | Where this lesson uses it |
|---|---|---|---|
| Pre-training (names and parts before the headset) | Meyer et al. 2019: d = 0.62-0.81 in VR only | One randomised study, adults | The 5-minute class introduction (CONCEPT section 3) should name red cell, platelet, white cell, plaque, clot, stent with pictures before headsets go on |
| Segmentation | The 2023 segmentation study (grades 6-7, human body): better transfer | One randomised study in the target age range | Scenes 0-4 are already segments of 4-7 minutes; keep them short, never merge |
| Generative activity between segments (summarise, enact, explain) | Parong and Mayer 2018; Makransky et al. 2021; the 2023 segmentation study | Three randomised studies, consistent direction | The "medic's log" and the debrief questions; a spoken or clicked one-line summary after each scene |
| Predict before observing | No VR-specific controlled study of predict-observe-explain was found in this search | Not found (the method is established in science teaching generally; no source retrieved here) | CONCEPT already plans "predict, then witness" in every scene; treat as plausible, not proven |
| Signalling | Albus and Seufert 2022: lower extraneous load, no transfer gain | One study, desktop 360, adults | Callouts and highlight glows; do not expect them alone to raise scores |
| Avoiding overload and seductive detail | Makransky et al. 2019: VR raised cognitive load and lowered learning; no VR-specific seductive-detail experiment retrieved | Indirect | Every decorative element that is not a learning target competes for attention; the realism bar must not become clutter |
| Embedding the VR in a classroom sequence | Makransky and Mayer 2022 (VR won inside a six-lesson unit) | One randomised study, middle school | The 11 minutes of class work after the headsets come off are part of the product, not an extra |

Not found: any published controlled study of a VR or 3D lesson on atherosclerosis, thrombosis or heart attack for school
students. Not found: delayed-retention data for any body-tour VR lesson.

### Q6 Interaction and game ideas; what frustrated users

- Answer: the best-documented source is MIT's Cellverse (four years of classroom studies of a VR cell game for high-school
  students). Its lessons, together with the smaller evidence from the other titles, are in the two tables. User-review text
  from the Steam and Meta stores could not be read (reviews load dynamically), so store-review complaints are NOT covered;
  what is listed comes from studies, an interview and one editorial review.
- Claim type: documented (source named per row); the "use here" column is opinion. Access date 2026-12-03.

What worked

| Idea | Where it is documented | Evidence | Use here (opinion) |
|---|---|---|---|
| Shrink to "nanobot" scale as an explicit step, with a held reference tool (clipboard) that names what you point at and stores samples | Cellverse | 47 of 113 interviewed students said the game let them interact directly with the material; 111 of 113 felt present | The magnification dial and the scanner are the same two devices. Keep the scanner's readout short: Cellverse gave the headset wearer less text on purpose |
| Start in a sparse region, then move to the dense one | Cellverse | Design decision reported after students with little prior knowledge struggled with density | Scene 1 should begin in the cell-free layer at the wall and only then turn to the packed core. This is also what the physics gives for free |
| Two roles that need each other: explorer in the headset, navigator on a tablet with the reference view | Cellverse | An early version failed because navigators "did not need the Explorer"; fixed by reducing the navigator's information; pairs with low prior knowledge looked less overloaded than solo players (observational) | A ready pattern for Variant B (few headsets): the cast screen plus a paper or tablet "navigator card" for the partner, holding information the headset wearer lacks |
| Diagnose a patient as the frame for the whole session | Cellverse (cystic fibrosis), Blood Typing Game (transfusion), Re-Mission | Re-Mission's randomised trial moved measured adherence | "Save Dorj" is in line with what worked; the outcome (muscle saved) should depend on what the student actually does |
| Take the organ in your hands, open it, then teleport inside | Stanford Virtual Heart | Adopted by about 20 cardiac centres (news reports); no learning data found | The outside-to-inside step (heart in hand -> coronary artery -> cell scale) answers "where am I?" before the student is inside the artery |
| Mechanics that are the biology | Immune Attack (player triggers the steps of immune-cell recruitment), G4C "Best Gameplay" criterion asks for mechanics that "amplify the intended impact" | 12 versus 8 of 27 correct against a control game | The macrophage mini-game (eat LDL -> become a slow foam cell) is the lesson's best instance: the penalty IS the pathology |
| Flow as light: particle colour and size driven by measured velocity | Evolver | Ran on standalone Quest at Tribeca; widely praised (one interviewer's favourite piece of the festival) | The dye task in Scene 1 can use the same encoding; no label needed to see "fast centre, slow wall" |
| The whole scene pulses with the heartbeat; heartbeat soundtrack | Nucleus "Atherosclerosis"; the Giant Heart | Production notes; 70 years of visitors | Pulse in wall motion, cell speed, light and audio together; silence when flow stops in Scene 3 (already in the concept) |
| Session length of about 25 minutes | Cellverse (25 minutes in VR per study session), Evolver (24-25 minutes) | Used with high-school students and with festival visitors | The planned 27 minutes is at the upper edge of what comparable works use. No comparable work reported sickness data, so this is not evidence of comfort - see R4 |
| An opt-out with a flat video of the same journey | Bennett and Saunders 2019 | Students could choose a video instead of the headset | The teacher cast and a recorded run-through serve students who cannot or will not wear a headset |

What frustrated users

| Problem | Where | Detail | Consequence here (opinion) |
|---|---|---|---|
| Feeling lost | Cellverse | 29 students described spatial unawareness; headset wearers more than tablet users; one called pointing-based movement "a little weird" | A fixed cockpit removes navigation altogether; add a small always-visible "you are here" inset (heart -> artery -> this spot) |
| Believing you learned when you did not | Cellverse 2019 (153 students: no significant gain on the knowledge test although students credited the game with better understanding); Parong and Mayer 2018; Makransky 2019 | The standard failure of immersive lessons | Measure with a real pre / post question set in the pilot; do not report satisfaction as learning |
| Inconsistent colours between views | Cellverse | The same organelle coloured differently on headset and tablet confused partners | One palette across the VR scene, the cockpit screens, the teacher cast and the worksheet |
| Too much reading and no built-in explanation | InCell VR (Common Sense Media review) | "limited learning potential"; working out what to do needs a lot of reading; racing gets repetitive | Voice plus a short line of text; no mini-game repeated more than twice |
| Pure observation | The Body VR | A university review calls the tour "purely observational" (seen only in a search summary); a body-tour VR lesson of this kind lost to a slideshow in Parong and Mayer 2018 (whether it was this exact product is not confirmed) | Every scene needs a deliberate student action (already a hard rule in AGENTS.md) |
| Tracking and start-up glitches in group sessions | Evolver at Tribeca | Hand tracking dropped; the first five minutes of visuals failed for one visitor; other visitors moved unpredictably | Controllers rather than hand tracking; a start screen that proves the scene is rendering before the lesson begins |
| Realism raises cognitive load | Cellverse | Low-knowledge students found the dense scene harder; the authors advise tying the level of realism to the learning goal | The realism bar needs a companion rule: a "focus" mode that dims everything except the current learning target |
| Audio hardware | The Body VR (Meta listing) | Audio "not compatible with Bluetooth headphones" | Narration must work on the headset's own speakers in a noisy classroom; subtitles always on |

Not found: any report of motion sickness rates for the comparable titles; any comparable title with a time-control (age
slider) mechanic; any comparable title where a teacher can skip or pause a student's scene remotely.

### Q7 Jury and educator criteria

- IMPORTANT: the specific competition this project will enter is NOT known to this agent (decision D-008 says only that it is
  a competition entry). Nothing below is that competition's rubric. These are published criteria of well-known awards and
  one academic rubric, collected so that the build can be checked against what juries in this field usually ask. When the
  owner names the competition, its own rules replace this list.
- Claim type: documented. Access date 2026-12-03.

| Award or rubric | Category | Published criteria (paraphrased closely) | Source |
|---|---|---|---|
| Games for Change Awards 2026 | Best in Learning (audience up to K-12, ages 5-18) | Clearly defined learning objectives balanced with engagement; use of learning modalities or learning research; players can track their progress; entrants must share documentation of learning objectives, audience and assessment results | https://festival.gamesforchange.org/2026-awards-categories |
| Games for Change Awards 2026 | Best in XR and Emerging Media | Inspires change on a specific issue; uses the medium's strengths - "immersion, embodiment, presence, spatial interaction"; creative and technical ambition; video documentation recommended | same |
| Games for Change Awards 2026 | Best in Health and Wellbeing; Best Gameplay; Best in Impact | Defined health objectives balanced with engaging play and progress tracking; mechanics that "seamlessly amplify the intended impact"; evidence of real-world impact (data, research, testimonials) and collaboration with stakeholders and subject experts | same |
| ETIH Innovation Awards 2026 | Best AR/VR Learning Solution | (1) the learning gap the experience solves; (2) how AR/VR improves understanding, retention or engagement; (3) usability and accessibility; (4) evidence of impact; (5) scalability across institutions and subjects; (6) feedback from educators and students; plus a justification of why immersion is needed rather than novelty | https://www.edtechinnovationhub.com/news/etih-innovation-awards-2026-spotlight-on-best-arvr-learning-solution |
| AIXR XR Awards | XR Education and Training of the Year | Improves learning; innovative; shows "measurable educational outcomes"; addresses an educational need or gap (the detailed scoring sheet is not public on the page) | https://xrawards.aixr.org/categories/xr-education-training-of-the-year/ |
| QS Reimagine Education Awards | all categories, includes an immersive experiential learning category | Weighted criteria; for early-stage projects Innovation 40% and Impact or potential impact 30% (remaining weights not retrieved; the terms page returned 403); early-stage entries are judged on initial research and feasibility instead of engagement | https://www.qs.com/terms-and-conditions/reimagine-education-awards-terms-and-conditions (via search summary) |
| Serious Games Showcase and Challenge (I/ITSEC) | all | A clearly identified problem or challenge; clearly defined, measurable learning objectives; feedback to the user on progress; judged by a panel from government, academia and industry (the current scoring sheet was not found) | https://en.wikipedia.org/wiki/Serious_Games_Showcase_and_Challenge (pointer) ; https://www.td.org/insights/serious-games-challenge-announces-2015-winners |
| Fegely and Cherner 2021, "A comprehensive rubric for evaluating EduVR", J Inf Technol Educ Res 20:137-171 | academic rubric for educational VR apps | Four domains: positioning of the EduVR, avatar level, virtual environment, virtual experience; criterion-referenced scales; extends the Lee and Cherner 2015 rubric for instructional apps (the individual dimensions could not be read - the PDF did not parse) | https://www.jite.org/documents/Vol20/JITE-Rv20p137-171Fegely7021.pdf ; doi:10.28945/4737 |
| Educators Pick Best of STEM 2024 | K-12 products, judged by teachers | Innovation, cross-disciplinary approach, real-world challenges for students | https://www.eschoolnews.com/newsline/2024/09/16/avantis-educations-classvr-wins-educators-pick-best-of-stem-2024-award/ |

What recurs across these lists, turned into a self-check for this project (opinion)

| # | Jury question | What the project can show today | Gap |
|---|---|---|---|
| J1 | What learning gap does it close, for whom? | Grade 8-9 circulation and health outcomes (R6); heart attack as a leading cause of death | State the gap in one sentence with the curriculum code |
| J2 | Why does this need VR? | Scale (cells you cannot see), being inside the flow, hands on the catheter | Must be argued explicitly: Q5 shows juries who know the literature will ask why a slideshow would not do |
| J3 | Is there evidence that students learn? | Nothing yet | A pilot with pre / post questions (even 2 classes) is the single largest gap. Every list above asks for measured outcomes |
| J4 | Are objectives defined and can the learner see progress? | Medic's log, per-scene tasks | Write 4-6 measurable objectives; show progress in the cockpit |
| J5 | Does the mechanic carry the message? | Macrophage game, predict-then-witness, rescue time saves muscle | Keep; cut any task that is only a click-through |
| J6 | Usability, accessibility, comfort | Seated cockpit, skip and back always visible, Mongolian text | Subtitles, left-handed mode, no-headset path via cast; comfort results from device checks |
| J7 | Is the content accurate, with experts involved? | FACTS.md with sources, biomedical review, R1 / R2 | Name a human medical reviewer (open question for the owner); show the "what we simplified" list |
| J8 | Can it scale? | A web link or QR code, no install, free, runs on a standalone headset | Offline behaviour (R7); a teacher guide; an English language switch would widen any international jury's access |
| J9 | Feedback from teachers and students | None yet | Collect quotes and a short survey in the pilot |
| J10 | Creative and technical ambition | Procedural cells and flow in a browser on a mobile chip | A 60-90 second capture video; G4C recommends video documentation for XR entries |

### Q8 Gap analysis and differentiators

- Answer: ten differentiators, D1-D10, in the "Differentiators" section below (kept in one place so other agents can link to
  it). The gap in one sentence: existing works either put the viewer inside the blood as a passive ride with sparse, wrong
  blood (rows 1, 7, 8, 9), or teach the plaque story as a labelled model or a film to look at (row 21 by its page text; the
  animations A1, A2, A6), or let a clinician do a procedure on a PC (rows 14, 15); none found does all three for a school
  student on a standalone headset, and none found states its own simplifications on screen.
- The strongest single differentiator is not visual. Q5 shows that the product most like this one lost to a slideshow, and
  Q7 shows that every published jury list asks for measured outcomes. A small measured pilot built on the design features
  in Q5 is what no comparable school-level title was found to have.
- Claim type: opinion, each row tied to the findings named in its "evidence" column.

## Products table (one page)

The full tables are in Q1 (24 rows), Q2 (7 rows) and Q3 (12 rows). This page ranks the works that matter most for the build.
"Seen as": T = trailer / store / maker's page, R = review or news, S = study. None was run or watched by this agent.

| Rank | Work | Why it matters | Take | Avoid | Seen as |
|---|---|---|---|---|---|
| 1 | Understanding Heart Attack, XR Anatomy Ltd, Quest standalone (Q1 row 21) | The only title found on the same topic and device; what a jury member may already have tried | Clear five-step order ending at the affected heart muscle and the ECG; label selection with narration | By its page: a turn-and-label model with no cells, no flow, no time-lapse and no treatment mentioned; no named medical reviewer (all to be confirmed by running it) | T |
| 2 | Cellverse, MIT (Q6) | The best-studied VR biology game for high-school students; 25-minute sessions; honest about what failed | Authentic density from a numbers database; sparse-then-dense start; nanobot scale step; explorer and navigator roles; a diagnosis as the frame | Free navigation that left 29 students lost; assuming that enjoyment means learning (no knowledge gain in 153 students) | S |
| 3 | The Body VR: Journey Inside a Cell (Q1 row 1) with the experiments on body-tour VR lessons (Q5) | The archetype "ride the bloodstream"; a lesson of this kind lost to a slideshow, then improved with summarising pauses | Narration quality (praised in reviews); about 12 minutes per tour is enough | Passive ride; viewer travels with the cells; no agency | T, R, S |
| 4 | "Atherosclerosis" and "Heart Attack Due to Atherosclerosis", Nucleus (Q3 A1, A2) | The mainstream animated telling that most viewers have seen | Inside-the-lumen viewpoint; scene pulses with the heartbeat; soft cells; one hero depth moment | "Plaque fragments lodge downstream" as the clot mechanism (E9); visible LDL balls without a scale note (E15) | T |
| 5 | Evolver, Marshmallow Laser Feast (Q1 row 23, Q3 A7) | Proof that a celebrated, festival-level blood-flow piece runs on a standalone Quest for 24-25 minutes | Flow as particles with colour driven by speed; darkness; sound-led pacing | Hand tracking (dropped); free-roam with strangers; poetry instead of mechanism | R |
| 6 | The Inner Life of the Cell and Protein Packing, XVIVO (Q3 A3, A4) | The reference for leukocyte rolling and squeezing through the wall; the studio documents its own decluttering | One protagonist cell through a whole process; a "tidy view" then a "true density" view | Empty space presented without a note | T |
| 7 | Immune Attack and Re-Mission (Q2) | Evaluated "pilot inside the body" games for teenagers | Mechanics that are the biology; a role with a mission | Purposeful-cell language (E14) | S |
| 8 | Stanford Virtual Heart (Q1 row 4) | Hand-held organ, then teleport inside | The outside-to-inside orientation step | PC-only, clinician audience | T, R |
| 9 | Artery Explorer, AstraZeneca (Q1 row 9) | The 2008 ancestor of "ride through a plaque-encrusted artery" | A 5-minute format that toured 16 cities | Motion platform; "encrusted pipe" picture (E6, E7) | R |
| 10 | Coronary Quest, University of Minnesota (Q1 row 13) | The only game found that travels a coronary artery and introduces intervention | Real coronary anatomy from a heart library | Tablet AR, not immersive; details unverified | S (summary) |

## Look rules for the art bible

Status of every rule: proposal for `cell-lookdev-artist`; opinion unless a source is named; none was checked by watching the
reference (this agent cannot play video). VR column says whether the rule survives on a standalone headset.

| # | Rule | From | In VR on Quest 3S |
|---|---|---|---|
| L1 | The viewer is inside the lumen at wall level; the wall is the ground plane and the stream is the sky | A1 ("total immersion", not a cross-section) | Yes - this is the cockpit position already planned |
| L2 | Everything breathes with the pulse: wall radius, cell speed, light level and sound move together once per beat | A1 (scene and camera pulse when blood rushes past); the Giant Heart soundtrack | Yes; drive from one shared uniform. Keep wall motion small and slow: large moving surfaces are a comfort risk (R4) |
| L3 | Cells are soft: a small per-instance wobble and bend, never rigid spinning props | A1 (soft-body "squishy" cells); E3 | Yes, in the vertex shader; no per-cell CPU work |
| L4 | Depth is given by haze, not by lens blur: the far stream fades into a warm dark fog, near cells are crisp | A1 used depth of field for scale at the clot; lens blur is a full-screen pass and does not match stereo focus | Replace depth of field with distance fog (cheap, per-fragment); see R3 for cost |
| L5 | Far blood is light, not geometry: a field of small points whose colour and size follow speed (fast centre brighter, slow wall dimmer; brightness only, no blue - see L10) | A7 (particle size, colour and velocity-to-colour tuned on a timeline; ran on standalone Quest) | Yes - GPU points are the cheapest way to imply millions of cells; honest only with the density label (L11) |
| L6 | One saturated focus, desaturated context: the current learning target keeps full colour, everything else drops in saturation and brightness | Jantzen et al. 2024 (saturated for focus, less saturated for context) | Yes, one uniform per material class; doubles as the "focus mode" that Cellverse's cognitive-load finding calls for |
| L7 | Attention is steered with glows, arrows and labels attached to objects, never with camera moves | Jantzen et al. 2024 (arrows, glows, labels); project rule that the camera never moves by itself | Yes; callouts already attach to named objects |
| L8 | Many, and not all the same: show many platelets and LDL particles of which only some stick, enter or activate; most contacts bounce off | Jantzen principles 5, 6, 7 | Yes; it is a simulation rule more than a render cost |
| L9 | No underwater clichés: no god rays, no caustics, no bubbles, no lens flares | Jantzen principle 8; E16 | Yes - and it saves frame time |
| L10 | No colour that implies a false fact: no blue cells; stain and SEM colours appear only on the scanner screen with the word for "stained" or "electron microscope" | E5, E16; R1 Q8 | Yes |
| L11 | The honesty strip is part of the picture: magnification, scale bar, time factor and "density reduced N times" stay on screen in every scene; a "what we simplified" card is one click away | A8 (true scale and speed, then adjusted and said so); A3 / A4 (studio's own admission and correction); Nanoscape; E1, E11 | Yes; text size per UI_RULES |
| L12 | Scale changes are events with an anchor: the object you were looking at stays centred through the fade and reappears larger | A5 (scale transition named as the constant difficulty); Stanford Virtual Heart (hold, then go inside) | Yes with a fade; no flight |
| L13 | One protagonist per process: follow a single monocyte from rolling to foam cell, a single platelet from disc to spiky to stuck | A3 | Yes; a highlight ring on one instance |
| L14 | Device shots are about precise mechanism: the stent opens ring by ring from crimped to expanded, struts at true thickness against the cells | A10, A11; R1 Q9 (struts 60-90 micrometres, about 8-12 red-cell diameters) | Yes; one skinned or morph-target mesh |
| L15 | Sound carries state: heartbeat as the clock, a rising flow sound with speed, near silence when the clot closes the vessel | The Giant Heart; Evolver's sound-led design; `docs/CONCEPT.md` Scene 3 | Yes; negligible cost |
| L16 | One palette everywhere: the same colour for the same structure in the scene, on cockpit screens, on the teacher cast and on the worksheet | Cellverse (different colours in different views confused partners) | Yes |

## Accuracy errors to avoid (checklist)

Short form of Q4 for `qa-verifier` and `biomedical-content-expert`. Each line is a yes / no check on a screenshot or a
scene audit. Source details are in the Q4 table.

- [ ] E1 Density: the scene never looks like a clear tube with a few cells; the reduction factor is on the label.
- [ ] E2 Platelets: present, about 1 per 20 red cells (R1 Q3: 1 per 11-36), smaller than red cells, disc-shaped, more of them near the wall.
- [ ] E3 Red cells: deform and tumble; every orientation is visible; not glossy; single cells pale, mass colour from depth (R1 Q1).
- [ ] E4 Flow: faster in the centre than at the wall; pulsatile; a cell-poor layer at the wall (R2 Q3, Q6).
- [ ] E5 Colour: nothing blue; no "venous" cells in a coronary artery.
- [ ] E6 Plaque position: inside the wall under an intact endothelium; the vessel bulges outwards before the lumen narrows (Glagov 1987; R1 Q6).
- [ ] E7 Message: no "clogged pipe" wording in any string; the culprit plaque is shown as one that did not narrow the artery much.
- [ ] E8 Erosion: the debrief states that not every clot starts with a tear (number after bio review).
- [ ] E9 Clot origin: the thrombus grows in place on the damaged surface; debris does not form the clot.
- [ ] E10 Clot make-up and order: platelets first, fibrin second, red cells trapped third; not a plain red blob (R1 Q7).
- [ ] E11 Time: every time-lapse shows its clock (years for plaque, seconds to minutes for the clot).
- [ ] E12 Rupture: a tear at the edge of the cap, no explosion, no flying fragments.
- [ ] E13 Stent: struts many cell-diameters thick; plaque is pushed outwards, not removed; no claim that stents prevent heart attacks in general.
- [ ] E14 Agency: no cell "decides", "hunts" or "rushes"; contacts are collisions and most do not stick. Narration verbs checked in SCRIPT.md.
- [ ] E15 LDL: shown only with an "enlarged N times" label or after a further scale step.
- [ ] E16 Light: no god rays or caustics; stain and electron-microscope colours only inside a labelled scanner view.

## Differentiators

Cost and risk are H / M / L. "Risk" is the risk on a standalone Quest 3S in a browser unless stated otherwise.

| # | Differentiator | Evidence that it is a gap | Cost | Risk and mitigation |
|---|---|---|---|---|
| D1 | Blood that is right: red cells, platelets and white cells in the true count ratio, platelets visibly gathered at the wall, and a stated density-reduction factor | E1, E2; row 21 names no cells; rides show sparse blood; Cellverse students drew denser, more complex cells after an authentically dense game | M | M: thousands of instances plus overdraw. Opaque cells, haze, point sprites for the far stream (L5); the reduction factor is found by experiment (R1 E-xxx R1-b) |
| D2 | The viewer stands still and the blood moves: velocity profile, pulse and cell-free layer can be seen and measured with the dye tool | E4; every bloodstream ride found carries the viewer with the cells | M | M-H for comfort, not performance: a large moving field around a still viewer can itself cause vection. Cockpit frame, slowed time, fast flow kept far and dim (R4 must confirm) |
| D3 | Plaque where it really is: inside the wall, growing outwards first; the "this artery looked almost normal" twist | E6, E7 (Glagov 1987; Rothberg 2018); row 21's page describes narrowing of the space inside the artery | M | L technical; M content: needs biomedical review and one clear cutaway view |
| D4 | On-screen honesty: scale bar, time factor, density factor, and a "what we simplified" card | E11, E15; XVIVO needed a sequel to correct its emptiness; no comparable work found documents an on-screen scale or time label | L | L: text legibility in the headset (device check) |
| D5 | Thrombosis as a process in the right order, in place: platelets stick and change shape, fibrin forms, red cells are trapped, flow stops | E8, E9, E10, E14; A1's festival description has debris forming the clot | H | M-H: fibrin strand count and transparency. Stage it, cap the instance count, exaggerate thickness with a label (R1 E-xxx R1-d) |
| D6 | The student performs the rescue: wire, balloon, stent at true strut scale beside the cells, and sees flow return | No Quest PCI experience for lay users found; row 21 has no treatment; E13 | H | M: grab and steer feel can only be judged on the device; keep the interaction to 2-3 choices as planned |
| D7 | Built on the learning evidence and measured: pre-training on the class screen, short segments, a generated summary after each, predict-then-witness, and a pre / post pilot | Q5 (body-tour VR lost to slides until summarising was added; pre-training d = 0.62-0.81 in VR; segmentation helped grades 6-7); J3; no school-level comparable with outcome data found | M | L technical; M schedule: the pilot needs students about a week before the lesson |
| D8 | A web link in the students' own language: no install, no account, free, Mongolian Cyrillic, runs on a standalone headset | No WebXR artery lesson found; the one web-based body journey ran on a platform that has shut down; juries ask for scalability and accessibility (ETIH, G4C) | L (it is the chosen stack) | M: browser WebXR has less headroom than a native app; offline behaviour (R7). An English toggle would cost M and helps any international jury |
| D9 | Mechanics that are the biology: play the macrophage and become the foam cell; rescue time decides muscle saved | Immune Attack; G4C "mechanics amplify the impact"; Re-Mission changed measured behaviour | M | L |
| D10 | A classroom design, not a solo app: teacher cast, skip and back always present, navigator card for the partner without a headset, opt-out video | Cellverse roles; Bennett and Saunders opt-out; no comparable title found with teacher controls | L-M | M: casting cost and reliability on school networks (R7) |

## Claims table

Every factual statement the recommendations depend on. The fact-check verdict column is left empty on purpose: a different
agent fills it. "Read as" tells the fact-checker how thin the evidence is: page = the cited page was fetched and read by
the fetch tool's summariser; summary = only a search-engine result summary was seen; none of the videos or apps was viewed.
All access dates are 2026-12-03.

| id | claim | source | read as | fact-check verdict |
|---|---|---|---|---|
| CL-01 | The Body VR: Journey Inside a Cell was released on Steam on 2016-10-03 by The Body VR LLC, is free, VR-only, and has 92% positive of 276 reviews; its description says the user travels through the bloodstream and then enters a cell | https://store.steampowered.com/app/451980/The_Body_VR_Journey_Inside_a_Cell | page | |
| CL-02 | The Body VR's cell tour lasts about 12 minutes and was used on HTC Vive with 62 undergraduates who could opt out to a video (Bennett and Saunders 2019, J Microbiol Biol Educ 20(2)) | https://pmc.ncbi.nlm.nih.gov/articles/PMC6656432 | summary | |
| CL-03 | A Quest title "Understanding Heart Attack" by XR Anatomy Ltd presents, in mixed reality with narration and selectable labels, artery wall layers, stable versus vulnerable plaque, clot, the affected heart muscle and ECG vectors; its page mentions no cells, flow or stent and names no medical reviewer | https://xranatomy.com/understanding-heart-attack | page | |
| CL-04 | Random42 made a von Willebrand disease VR experience for Shire on Google Cardboard for young teenagers, with 22,500 viewers produced, showing clot formation inside a damaged vessel | https://random42.com/virtual-reality/von-willebrand-disease | page | |
| CL-05 | AstraZeneca's Artery Explorer (2008-2009) was a truck-mounted motion-simulator pod by Pulseworks with an animated voyage of about five minutes through a plaque-laden artery, and toured 16 US cities in 2009 | https://news.temple.edu/news/going-flow ; https://www.pulseworks.com/?p=472 ; https://www.biospace.com/astrazeneca-plc-and-the-artery-explorer-take-california-residents-on-virtual-journey-through-the-arteries | summary | |
| CL-06 | Evolver (Marshmallow Laser Feast, 2022) renders blood flow from Fraunhofer MEVIS flow data as particles whose colour depends on velocity; its Tribeca version ran on standalone Quest for groups of 4-6; venues list a run time of 24-25 minutes; no home release was found | https://voicesofvr.com/1104-tribeca-xr-evolver-is-an-awe-inspiring-fluid-dynamics-simulation-of-human-blood-flow-giving-an-embodied-experience-of-interbeing/ ; https://marshmallowlaserfeast.com/project/evolver | page (interview summary); run time: summary | |
| CL-07 | Mozilla ended support for Hubs on 2024-05-31; an NYU medical-school heart journey had been built on it in 2020 | https://support.mozilla.org/en-US/kb/end-support-mozilla-hubs ; https://blog.mozilla.org/en/products/hubs-nyu-school-of-medicine/ | summary; page | |
| CL-08 | Stanford Virtual Heart (Lighthaus with Stanford Children's Health, 2017, Oculus Rift) lets users open a heart with congenital defects and teleport inside to watch blood cross the defect | https://www.statnews.com/2017/04/13/virtual-reality-stanford/ ; https://www.stanfordchildrens.org/en/research-innovation/virtual-reality/stanford-virtual-heart.html | summary | |
| CL-09 | Nucleus Medical Art's "Atherosclerosis" (2009) was accepted to the SIGGRAPH 2009 Computer Animation Festival; it is told from inside the artery with a hand-held-style camera, a scene that pulses with the blood, particle red cells and soft-body smooth-muscle cells; depth of field was pushed in the clot scene | https://history.siggraph.org/?p=49628 ; https://www.renderosity.com/article/14657/georgia-based-nucleus-medical-art-dives-deep-into-cinema-4d-to-create-an-up-close-and-personal-perspective-on-a-widespread-disease | page | |
| CL-10 | The SIGGRAPH archive description of that animation says that after the cap ruptures, plaque fragments can lodge downstream and form a clot | https://history.siggraph.org/?p=49628 | page | |
| CL-11 | XVIVO states that for The Inner Life of the Cell (2006, 8.5 minutes, 14 months) it spaced objects out and removed clutter compared with a real cell, and later made "Protein Packing" (2013) to show crowding | https://xvivo.com/?p=9747 ; https://en.wikipedia.org/wiki/The_Inner_Life_of_the_Cell (pointer) | page | |
| CL-12 | Jantzen, McGill and Jenkinson (Frontiers in Bioinformatics 2024) give twelve design principles for molecular animation, including that unproductive collisions outnumber productive ones, that landscapes are crowded, that not all instances change state, and that caustics and god rays do not exist at molecular scale | https://www.frontiersin.org/journals/bioinformatics/articles/10.3389/fbinf.2024.1353807/full | page | |
| CL-13 | Jenkinson and McGill (CBE Life Sci Educ 2012;11:103-110) found that the most complex of four animation variants produced the best understanding | https://ebusca.uv.mx/Record/pubmed-3292069 (record found by search; PMC id to be confirmed) | summary | |
| CL-14 | Glagov et al. 1987 (136 left main coronary arteries at autopsy): lumen area was preserved until the lesion occupied about 40% of the area within the internal elastic lamina | doi:10.1056/NEJM198705283162204 https://insight.jci.org/references/scholar/6633/B1 | summary | |
| CL-15 | Rothberg 2018 (Cleve Clin J Med 85:105-121): the "clogged pipe" model has been used since the 1950s and does not convey current pathophysiology; infarction often arises at a site of insignificant stenosis; in stable disease PCI did not reduce death or infarction in COURAGE or in a review of 61 trials | https://www.ccjm.org/content/85/2/105 | page | |
| CL-16 | Pooled autopsy data put superficial erosion at about 31% of coronary thromboses; an OCT series of 1,241 patients found erosion in 29.8% of STEMI and 47.9% of NSTE-ACS | https://pmc.ncbi.nlm.nih.gov/articles/PMC5991215 | summary | |
| CL-17 | Parong and Mayer 2018 (J Educ Psychol 110:785-797): college students who took a biology lesson on the human body by slideshow outscored those who took it in immersive VR, while the VR group reported more motivation and interest; adding summarising after segments improved learning from the VR lesson | doi:10.1037/edu0000241 https://www.ovid.com/journals/jedup/pdf/10.1037/edu0000241~learning-science-in-immersive-virtual-reality | summary | |
| CL-18 | "Facilitating learning in immersive virtual reality: Segmentation, summarizing, both or none?" (J Comput Assist Learn 2023;39:218-230; doi:10.1111/jcal.12741): 190 students in grades 6-7, VR lesson on the human body; segmentation or summarising improved transfer but not factual knowledge; combining them added nothing | https://researchprofiles.ku.dk/da/publications/facilitating-learning-in-immersive-virtual-reality-segmentation-s/ | summary | |
| CL-19 | Makransky, Terkildsen and Mayer 2019: n = 52; VR versus desktop gave more presence (d = 1.30), less learning (d = 0.80) and higher EEG cognitive load (d = 0.59) | Learning and Instruction 60:225-236 https://imotions.com/blog/adding-immersive-virtual-reality-to-a-science-lab-simulation-causes-more-presence-but-less-learning | summary | |
| CL-20 | Meyer, Omdahl and Makransky 2019: n = 118; pre-training improved knowledge (d = 0.81), transfer (d = 0.62) and self-efficacy (d = 0.64) in VR and had no effect with video | doi:10.1016/j.compedu.2019.103603 https://researchr.org/publication/MeyerOM19 | summary | |
| CL-21 | Makransky and Mayer 2022: 102 middle-school students; a headset field trip inside a six-lesson unit led to better understanding and enjoyment than the same content as 2D video | https://link.springer.com/article/10.1007/s10648-022-09675-4 | summary | |
| CL-22 | Meta-analyses: Wu, Yu and Gu 2020 pooled ES = 0.24 for headset VR; Coban et al. 2022 g = 0.38 overall, g = 0.61 for K-12 and g = 0.31 for higher education, from 48 studies and 3,179 students | doi:10.1111/bjet.13023 ; https://www.sciencedirect.com/science/article/abs/pii/S1747938X22000215 | summary | |
| CL-23 | Hite et al. 2022: grade 6 (n = 75) and grade 9 (n = 76) both gained on heart anatomy and blood flow after one zSpace lesson; only grade 9 gained on pulmonary circulation; no control group | J Comput Assist Learn; https://repository.lib.ncsu.edu/server/api/core/bitstreams/8000f3bc-bd8a-4100-bd05-f10bdf4e034d/content | summary | |
| CL-24 | Cellverse (MIT): 25-minute VR sessions; 153 high-school students showed no significant pre / post gain on a cell knowledge test in 2019; 111 of 113 interviewed students felt present; 47 of 113 said they interacted directly with the material; 29 described feeling lost; post-game drawings showed more and denser organelles | https://www.frontiersin.org/articles/10.3389/frvir.2021.734083/full | page (first two thirds of the article) | |
| CL-25 | Immune Attack (FAS, 2008): players averaged about 12 and control-game players about 8 correct of 27, with about 180 and 160 students | https://pubs.rsc.org/en/content/getauthorversionpdf/C4FD00014E | summary (author's slides) | |
| CL-26 | Re-Mission randomised trial (Kato et al., Pediatrics 2008;122:e305): 34 centres; better objectively measured adherence, self-efficacy and knowledge than a control game; no change in self-reported adherence, stress or quality of life | https://clinicaltrials.gov/study/NCT00425139 ; https://cdgr.ucsb.edu/node/844 | summary | |
| CL-27 | Games for Change Awards 2026: "Best in Learning" requires defined learning objectives balanced with engagement, use of learning research, progress tracking, and documentation of objectives, audience and assessment results; "Best in XR and Emerging Media" judges use of immersion, embodiment, presence and spatial interaction | https://festival.gamesforchange.org/2026-awards-categories | page | |
| CL-28 | ETIH Innovation Awards 2026, Best AR/VR Learning Solution: six criteria - learning gap, how AR/VR improves learning, usability and accessibility, evidence of impact, scalability, feedback from educators and learners | https://www.edtechinnovationhub.com/news/etih-innovation-awards-2026-spotlight-on-best-arvr-learning-solution | page | |
| CL-29 | Fegely and Cherner 2021 publish a rubric for educational VR with four domains: positioning, avatar level, virtual environment, virtual experience | doi:10.28945/4737 https://www.jite.org/documents/Vol20/JITE-Rv20p137-171Fegely7021.pdf | summary | |
| CL-30 | No WebXR lesson set inside an artery, and no standalone-Quest title combining cell-scale flowing blood, plaque growth, thrombosis and user-performed stenting for school students, was found in the searches listed in the appendix | searches in appendix | negative result | |
| CL-31 | TED-Ed "What happens during a heart attack?" (Krishna Sudhir, animation Chadwick Whitehead, 2017) shows 9,222,357 views on its lesson page | https://ed.ted.com/lessons/what-happens-during-a-heart-attack-krishna-sudhir | page | |
| CL-32 | WEHI states that in its 2016 malaria animation all features, including blood vessels and human cells, are to scale and blood-flow patterns were modelled | https://www.eurekalert.org/news-releases/924792 | summary | |

## Proposed experiments

| E-id | Hypothesis in one line | Budget | URL flag |
|---|---|---|---|
| E-xxx (R5-a) | A far-stream layer of GPU points with brightness driven by local speed (look rule L5) reads as "fast centre, slow wall" to a student without any label, at a cost that fits PERF_BUDGET | 1 session desktop + 1 device check | `?exp=flow-points` |
| E-xxx (R5-b) | "Focus mode" (L6: desaturate and dim everything except the current target class) lets a first-time viewer find the one white cell among red cells faster than without it | 1 session + pilot with 2-3 students | `?exp=focus` |
| E-xxx (R5-c) | A "tidy view / true density" switch (A3 -> A4 precedent) is understood by students as "the real blood is much fuller" - check with one debrief question | pilot with 2-3 students | `?exp=density-toggle` |
| E-xxx (R5-d) | A plaque that first bulges the wall outwards and only later narrows the lumen is noticed by students (ask: "did the tunnel get narrower at age 35?") | 1 session + pilot | `?exp=remodel` |
| E-xxx (R5-e) | A 4-question pre / post set (cells at the wall, where plaque is, what blocks the artery, what to do) shows a gain after the lesson; compare one class with and one without the 5-minute pre-training | pilot, 2 classes | none (paper or cast screen) |

(Experiments are proposed only; they run after the owner chooses - D-004. Template: `experiments/_TEMPLATE.md`.)

## Proposed backlog items

| Title | Owner | P | Gate |
|---|---|---|---|
| Add look rules L1-L16 to ART_BIBLE as proposals; watch references A1, A3, A7 and confirm or strike each rule | cell-lookdev-artist | P1 | research:R5 |
| Add accuracy checklist E1-E16 to the scene audit and to the bio review template | qa-verifier with biomedical-content-expert | P0 | research:R5 |
| Review E8 (erosion), E9 (clot origin) and E13 (stent claims) against CONCEPT section 2 and SCRIPT; decide wording | biomedical-content-expert | P0 | research:R5, research:R1 |
| "Honesty strip" and "what we simplified" card as a UI component (L11, D4) | lesson-designer | P1 | user (GATE 1) |
| Pre-training slide set for the class screen and a generated one-line summary after each scene (D7) | lesson-designer | P1 | user (GATE 1) |
| Pre / post question set and a pilot protocol; collect teacher and student quotes (J3, J9) | lesson-designer with biomedical-content-expert | P1 | user |
| "You are here" inset (heart -> artery -> spot) and a heart-in-hand opening step | lesson-designer, xr-interaction-engineer | P2 | user (GATE 1) |
| Navigator card for the partner without a headset (Variant B) | lesson-designer | P2 | user |
| 60-90 second capture video and a one-page "why VR, what is new, what we measured" sheet for the competition entry (J2, J10) | main session | P1 | user |
| Owner runs "Understanding Heart Attack" on the Quest and fills the audit sheet in the appendix | owner | P1 | device |

## Open questions / not found

- The competition: name, deadline, categories and judging criteria are unknown (D-008). Q7 is a generic stand-in.
- Nothing was watched or played. Every statement about how a work looks, and every [expected] attribution in Q4, needs a
  human or an agent with video access to confirm it. The audit sheet in the appendix is the tool for that.
- "Understanding Heart Attack" (Quest): price, release date, length, rating, age rating, languages and whether it shows
  cells or flow could not be read from the Meta store page. It is the closest competitor and should be run by the owner.
- The Body VR: which headsets the Meta store listing supports (Quest standalone or Rift / Go only) was not readable.
- Whether the VR lesson in Parong and Mayer 2018 and in the grades 6-7 segmentation study was The Body VR itself: likely
  (same content: bloodstream and cell tour) but not confirmed from a source read today. The authors of the segmentation
  study were not retrieved.
- Effect sizes not retrieved: Parong and Mayer 2018 (both experiments), the segmentation study, Makransky and Mayer 2022,
  Villena-Taranilla 2022, Yesiltas and Tas 2021; sample size of Makransky et al. 2021.
- Not found: a controlled study of any VR or 3D lesson on atherosclerosis, thrombosis or heart attack for school students;
  delayed-retention data for a body-tour VR lesson; sickness rates for any comparable title; a VR-specific controlled test
  of predict-observe-explain; a VR-specific seductive-details experiment.
- Not found or not verifiable: an atherosclerosis or thrombosis animation by Random42 or Hybrid Medical Animation; an
  Association of Medical Illustrators Salon winner on plaque or clotting; the contents of the Nature Reviews Cardiology
  video page (login wall); the current scoring sheet of the Serious Games Showcase and Challenge; the dimensions inside the
  Fegely and Cherner rubric; the remaining weights of the QS Reimagine criteria.
- Pages that failed to load on 2026-12-03 and were read only through search summaries: Glasgow science-festival page,
  Temple University and Pulseworks pages on Artery Explorer, Fraunhofer MEVIS pages, the Wuerzburg platelet videos page,
  the Mayo Clinic stent animation page (403), the hcplive page for the Nucleus animation (404), the Coronary Quest App
  Store page (404), PMC full texts (bot check).
- Store-review text (Steam, Meta) could not be read, so "what frustrated users" has no store-review evidence.
- The Blood Typing Game visit count (200,000 since February 2012) comes from the maker's own 2012 press release.
- Contradiction between sources: Evolver's length is 24 or 25 minutes at venues and "45 minutes" in one press description.
- LDL particle size is method-dependent (about 18-23 nm by NMR, 22-28.5 nm by gel electrophoresis in the reviews found);
  the lesson number belongs to R1 / FACTS, not to this report.

## Assets and licences

No asset is recommended for download or reuse. Every work below is a reference to look at, not material to copy.

| Asset | URL | Licence | Size / format | Intended use |
|---|---|---|---|---|
| "Atherosclerosis" (Nucleus Medical Art / Nucleus Medical Media, 2009; 2014 update) | https://history.siggraph.org/?p=49628 | Copyright Nucleus Medical Media; all rights reserved (licensed commercially) | video | View only: reference for L1-L4 |
| "The Inner Life of the Cell", "Protein Packing" (XVIVO / Harvard) | https://xvivo.com/?p=9747 | Copyright President and Fellows of Harvard College / XVIVO | video | View only: leukocyte rolling reference, L13 |
| "Doptelet Mechanism of Action" (iso-form) | https://history.siggraph.org/?p=163414 | Copyright of the studio and client | video | View only |
| "What happens during a heart attack?" (TED-Ed) | https://ed.ted.com/lessons/what-happens-during-a-heart-attack-krishna-sudhir | Licence NOT verified today (TED content is commonly released as CC BY-NC-ND; confirm on the lesson page before any use) | video | Could be shown on the class screen only if the licence is confirmed; no derivative use |
| Evolver; The Beauty of Blood Flow (Marshmallow Laser Feast, Fraunhofer MEVIS) | https://marshmallowlaserfeast.com/project/evolver | Copyright of the makers | VR installation, film | View only: L5 |
| WEHI.TV animations (Drew Berry) | https://www.wehi.edu.au/wehitv | Copyright WEHI; terms on the site not read today | video | View only |
| "Blood clotting" (A.D.A.M. on MedlinePlus) | https://medlineplus.gov/ency/anatomyvideos/000011.htm | Copyright A.D.A.M. / Ebix; the page forbids copying | video | View only: event order for Scene 3 |
| Understanding Heart Attack (XR Anatomy Ltd) | https://xranatomy.com/understanding-heart-attack | Commercial app | Quest app | Owner runs it as a competitor check |
| The Body VR: Journey Inside a Cell | https://store.steampowered.com/app/451980/The_Body_VR_Journey_Inside_a_Cell | Free to use; proprietary | PC VR app | Competitor check if a PC VR set-up is available |

## Review notes (domain agent)

Pending.

## Appendix

### A. Watch-and-tick audit sheet (for the fact-checker or the owner)

This agent could not play video or run apps. To turn the [expected] attributions of Q4 into evidence, watch each work once
and mark each error as shown (Y), not shown (N) or not applicable (-). Six works are enough to support or strike the
"recurring error" claims.

| Work | E1 sparse | E2 platelets | E3 rigid red cells | E4 plug flow | E5 blue | E6 lump in lumen | E7 clogged pipe | E9 debris clot | E10 clot blob | E11 no clock | E12 explosion | E13 stent | E14 agency | E15 LDL scale |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| The Body VR (bloodstream part) | | | | | | - | - | - | - | | - | - | | - |
| Understanding Heart Attack (Quest) | | | | | | | | | | | | - | | |
| Nucleus, Heart Attack Due to Atherosclerosis | | | | | | | | | | | | - | | |
| TED-Ed, What happens during a heart attack? | | | | | | | | | | | | | | |
| A.D.A.M. Blood clotting | | | | | | - | - | - | | | - | - | | - |
| The Inner Life of the Cell (first minute: rolling leukocyte) | | | | | | - | - | - | - | | - | - | | - |

Also note for each: is a scale bar, a magnification or a time factor ever on screen (D4)?

### B. Searches run on 2026-12-03 (topic words only)

VR bloodstream / red blood cells Quest education; The Body VR; Sharecare VR atherosclerosis; VR atherosclerosis patient
education inside artery; InCell VR; Stanford Virtual Heart; WebXR blood vessel demo; Random42 VR blood vessel; Curiscope
Virtuali-Tee bloodstream; Labster cardiovascular; ClassVR / Inspirit / VictoryXR circulatory; Duke Harvis; Hite zSpace
cardiac; VR angioplasty stent simulator Quest; museum VR artery heart attack; Glasgow VR cardiovascular tour; Coronary
Quest; Artery Explorer; Quest Human Anatomy VR / 3D Organon; Body Wars Epcot; UNSW McGhee stroke VR; Nanoscape; Mozilla
Hubs end of support; Immune Attack evaluation; serious game atherosclerosis; BioDigital atherosclerosis; Blood Typing
Game; Re-Mission trial; Giant Heart; HemoCell visualisation; Nucleus atherosclerosis animation; Random42 atherosclerosis
animation; AMI Salon animation; Inner Life of the Cell; Hybrid Medical Animation; Nature video atherosclerosis; TED-Ed
heart attack; iso-form Doptelet SIGGRAPH; BHF animation; Fraunhofer MEVIS Raw Science; Evolver; coronary stent animation;
Drew Berry WEHI; clogged-pipe model Rothberg; Jenkinson and McGill; Glagov 1987; Goodsell and Johnson; Pelaez
misconceptions; plaque erosion proportion; LDL particle diameter; Parong and Mayer 2018 (three variants); Makransky 2019;
Makransky 2021; Meyer 2019 pre-training; Makransky and Mayer 2022; signalling in VR; segmentation and summarising in VR;
VR meta-analyses (Wu, Coban, Villena-Taranilla); Yesiltas and Tas; CAMIL; Fegely and Cherner rubric; Cellverse; The Body
VR complaints; cybersickness in school VR lessons; educational XR award criteria; Serious Games Showcase and Games for
Change criteria; Meta Quest app atherosclerosis / heart attack (REFUTE search, extended mode).

### C. REFUTE pass by the investigating agent (self-attack; the independent fact-check is still to come)

| Claim attacked | Attack | Outcome | Text corrected |
|---|---|---|---|
| "No standalone-Quest title teaches plaque and heart attack" (first draft of Q1) | Extended search for Quest apps on atherosclerosis and heart attack | REFUTED: "Understanding Heart Attack" (XR Anatomy Ltd) exists; three more heart titles found | Q1 answer rewritten; rows 21-24 added; gap restated as a combination of features (CL-30) |
| "The Body VR was the lesson that lost to a slideshow in Parong and Mayer 2018" | Two searches for the product name together with the paper | NOT CONFIRMED: sources describe the lesson only as a body / bloodstream / cell tour | Wording weakened everywhere to "a lesson of this kind"; listed under Open questions |
| "The segmentation study is by Klingenberg and colleagues" | Search for the author list | NOT CONFIRMED | Author names removed; cited by title, journal and DOI |
| "Evolver proves a high-end blood-flow piece runs on standalone Quest" | Looked for the hardware statement and for a home release | Partly confirmed: the interview says the Tribeca version ran on standalone Quest; no public release exists, so nobody outside the venue can check frame rate or resolution | Stated as "the Tribeca version"; no performance claim made |
| "Blood Typing Game had 200,000 visits in its first weeks" | Re-read the search summary | Imprecise: the press release says 200,000 visits since February 2012 | Corrected |
| "Animations show sparse blood, no platelets, lump plaques" (Q4) | Asked what evidence exists | Only two attributions rest on text (E9, E15 for A1) and one on a maker's statement (E1 for A3); the rest are expectations | Evidence levels [text] / [maker] / [expected] introduced; audit sheet A added |
| "Headset VR improves learning for K-12 (g = 0.61)" | Looked for contrary controlled studies | Mixed: two meta-analyses are positive, three well-controlled single experiments show equal or worse learning than slides, desktop or video | Q5 answer leads with the mixed picture, not the pooled number |
| Look rule L5 suggested bluish highlights for fast flow | Checked against L10 and E5 (nothing blue) | Self-contradiction | L5 now uses brightness only |
