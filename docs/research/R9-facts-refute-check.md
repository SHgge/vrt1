# R9 REFUTE check of the self-researched rows of FACTS.md   Status: fact-checked

Date: 2026-12-03   Agent: realism-researcher (independent fact-checker, REFUTE mode)   Fact-check: this report IS the fact-check of FACTS rows   Domain review: pending (biomedical-content-expert applies the corrections; physician review pending)

Rows checked so far: ALL in scope (40 rows) - F-010, F-027, F-040, F-070 to F-076, F-100, F-113 to F-123, F-128, F-130 to F-142, F-158 to F-161.

Input: `docs/content/FACTS.md` as of commit f89ccee (DRAFT, 161 rows). This report does not edit FACTS.md.

Method limit (applies to every verdict): every page was read through a fetch tool that returns a model's reading of the page,
not the raw text. "Confirmed" means "this checker asked the tool for the exact statement and numbers on the primary page and
got them back with a short quote"; it does not mean "read by a human". Where two independent readings (the expert's and this
one) agree on a number, the chance of a reading error is lower, not zero.

## Scope

Rows of FACTS.md whose Source cell carries no report claim id (`[R1 CL-xx]` / `[R2 CL-xx]` / `[R1 Qn]`), found by pattern
search on 2026-12-03, plus the rows named in the brief:

- Self-researched from external sources (IN SCOPE, 32 rows): F-010, F-027, F-040, F-070, F-071, F-072, F-073, F-074, F-100,
  F-113, F-117, F-118, F-119, F-120, F-122, F-128, F-130, F-131, F-132, F-133, F-134, F-135, F-136, F-137, F-138, F-139,
  F-140, F-141, F-142, F-158, F-159, F-160.
- Named in the brief although they carry a report id (IN SCOPE, 8 rows): F-075 (R1 Q6), F-114, F-115, F-116 (R2 CL-41,
  CL-42), F-121 (R2 CL-43), F-123 and F-161 (R2 CL-51; only the textbook part), F-076 (R2 CL-33; only "cells multiply in
  the plaque", brief item g).
- No external source to attack - derived arithmetic, design rulings, or rows the expert already set to Disputed /
  Unverifiable and keeps out of student text (OUT OF SCOPE, not checked): F-025, F-059, F-066, F-068, F-092, F-097, F-112,
  F-129, F-145, F-151, F-154, F-155, F-156, F-157. Rows F-124 to F-127 carry R1 / R2 claim ids and were fact-checked there.

## Summary

- 40 rows checked: 32 Confirmed, 6 Imprecise, 2 Unverifiable, 0 Refuted. No row teaches something false; the six Imprecise
  rows have a wrong detail, a quote taken out of its context, or a student line that the cited page does not carry.
- Emergency number: 103 is what the capital's ambulance service publishes today (page with news from late November 2026) and
  what the regulator's numbering page lists. The move to a single 112 is a government decision of 5 February 2025 that was
  still "in preparation" in the latest dated items found (January and April 2026). No page read says 112 is in service or
  that 103 has closed. Use "103" as one changeable string; re-check in the week before release.
- Most important corrections for student text: (1) F-135 - "in women the chest pain can be missing" is NOT on the WHO page;
  chest pain is absent in a large minority of men too (30.7%) and in more women (42.0%); reword. (2) F-131 - "alcohol" is
  listed among harmful factors, but in the cited study regular alcohol went with LOWER risk; never pass either version to
  students. (3) F-122 - the trial percentages quoted (8.8% against 10.3%) are the endpoint that was NOT significant.
  (4) F-071 - "healthy-looking lining" should be "unbroken lining that no longer works normally".
- The medical sequence the lesson shows (LDL retention under an intact lining - foam cells - clot on a plaque - about 20
  minutes of reversible injury, then a wavefront over hours in dogs - aspirin stops clumping and does not dissolve - wire,
  balloon, stent, usually through the wrist - fibrinolysis when a catheter laboratory cannot be reached in 120 minutes -
  scar, about 1% renewal a year) held up against the primary pages.
- Not read by any route: ESC 2023 section 8 (technical aspects) and all its recommendation tables; the 2025 ACC/AHA
  guideline full text; Government Resolution No. 67; the Health Development Centre yearbook (PDF found, not parseable).

## Recommendations

| # | Recommendation | Impact | Cost | Risk | Confidence | Based on |
|---|---|---|---|---|---|---|
| 1 | Set F-138 to "103" (Confirmed from two official pages, dated check), keep it one string, and add a release-checklist item: re-open the two pages in the week before every release | H | L | M (the 112 switch can happen at any time) | M | section "The emergency number", E1, E2, E5-E9 |
| 2 | Replace the narrated line on women in F-135 and in Concept correction 24 with the wording given below | H | L | L | H | F-135 verdict; Canto 2012; WHO fact sheet |
| 3 | Apply the six replacement Claim texts (F-071, F-119, F-122, F-131, F-135, F-139) and the minor fixes | M | L | L | H | verdict table |
| 4 | Take the wording changes of "Statements a physician would object to" into SCRIPT.md before the physician sees it | M | L | L | M | that section (opinion-grade where marked) |
| 5 | Have a person open the three unread documents (ESC 2023 section 8 PDF; hdc.gov.mn yearbook PDF; legalinfo.mn resolution) - about 30 minutes with a browser | M | L | L | H | "Still unknown" |

## Decisions needed from the owner

- F-138: accept "103" on the life-message screen now (recommended), with a mandatory re-check before release, or keep the
  screen without a number until a person in Mongolia confirms. The evidence supports 103 today; it cannot rule out a switch
  before the lesson date.
- Everything else here is a correction for the biomedical-content-expert, not an owner decision.

## Verdict table

Verdicts: Confirmed = this checker read the statement on the primary page (through the fetch tool); Refuted; Imprecise (right
direction; number, scope or wording wrong - replacement text in the next section); Unverifiable (what was tried is stated).
All pages accessed 2026-12-03. "Abstract PMID n" = the PubMed abstract through NCBI E-utilities
(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=<PMID>&rettype=abstract&retmode=text`);
"PMC n" = open-access full text through `...efetch.fcgi?db=pmc&id=<n>` (first 100,000 characters unless stated).
OpenStax = Anatomy and Physiology 2e (publication date on the page: 20 April 2022), https://openstax.org/books/anatomy-and-physiology-2e/pages/<section>.
ESC 2023 = Byrne et al., Eur Heart J 2023;44:3720-3826, https://academic.oup.com/eurheartj/article/44/38/3720/7243210
(text up to section 7.2 was returned; section 8 onward and all recommendation tables were not).

### (a) Emergency number

| Row | Claim as written (short) | Source the row cites | Verdict | Page read by this checker (URL; the page's own date) | Safe for student text |
|---|---|---|---|---|---|
| F-138 | "The ambulance number in Mongolia is 103" (the row: Unverifiable) | Regulator page (HTTP 404), search extracts | Confirmed for today from two official pages; the row's status should change. The move to 112 is confirmed as a plan only; no page says 112 is in service or 103 closed. Full evidence in the section "The emergency number" | https://www.103.ub.gov.mn/ (news dated 23-25 Nov 2026); https://crc.gov.mn/en/information-communication-network-and-service (undated; footer 2026) | yes for "103", as one changeable string and with a re-check in the week before release; "112" no |

### (b) Time to irreversible injury

| Row | Claim as written (short) | Source the row cites | Verdict | Page read | Safe for student text |
|---|---|---|---|---|---|
| F-114 | Dog: still reversible at 15 min; death begins at 15-20 min in the innermost layer; wavefront for 3-6 h | Reimer 1983; Reimer 1977 (abstracts) | Confirmed. The 1983 abstract: injury still reversible at 15 minutes; the wavefront of cell death "beginning at 15 to 20 minutes", moving from the inner to the outer layer for 3 to 6 hours; open-chest anaesthetised dogs; at 40 minutes the injury (of the inner layer) is called irreversible; no salvage after 6 hours or more | Abstracts PMID 6869259 (Am J Cardiol 1983;52:72A-81A) and PMID 912839 (Circulation 1977;56:786-794) | only with the label the row already requires ("times from animal experiments; in people they vary") |
| F-115 | Dog: 38%, 57%, 71%, 85% at 40 min, 3 h, 6 h, 24 h; outer layer can be saved for 3-6 h | Reimer 1977 (abstract) | Confirmed as numbers ("transmural necrosis" 38 +/- 4, 57 +/- 7, 71 +/- 7, 85 +/- 2 %; circumflex artery; salvage for at least three and perhaps six hours). What the percentage is a share of is NOT stated in the abstract: the row's caveat is correct and must stay | Abstract PMID 912839 | no (sim only, as the row says) |
| F-116 | 1,791 patients: each 30 min of delay = relative risk 1.075 (1.008-1.15) of death within a year; fibrinolysis about 30 per 1,000 within 6 h, about 20 at 7-12 h; benefit of reopening within 12 h | De Luca 2004; FTT 1994 (abstracts); ESC 2023 | Confirmed (De Luca: 1,791 patients, relative risk 1.075, CI 1.008-1.15, p = 0.041, adjusted, 1-year mortality; FTT: nine trials, 58,600 patients, "about 30 per 1000" at 0-6 h and about 20 per 1,000 at 7-12 h; ESC 5.3.1: fibrinolysis for patients within 12 h of symptom onset). Two wording notes: "a relative 7.5%" is the row's arithmetic, not a figure in the abstract; the FTT hours are the time at which patients PRESENTED, not "treated within" (minor fix below) | Abstracts PMID 15007008, PMID 7905143; ESC 2023 sections 5.2.1, 5.3.1 | "Every half hour counts": yes. Numbers: no |

### (c) Aspirin

| Row | Claim as written (short) | Source the row cites | Verdict | Page read | Safe for student text |
|---|---|---|---|---|---|
| F-117 | Aspirin stops platelets clumping; 17,187 patients: 9.4% against 11.8% vascular deaths at 5 weeks; guideline: loading dose as soon as possible; given by medical staff or as the dispatcher instructs | OpenStax 18.5; ISIS-2 abstract; ESC 2023 6.1.1 | Confirmed. OpenStax 18.5: aspirin "is very effective at inhibiting the aggregation of platelets" (no word of dissolving). ISIS-2: 804/8,587 (9.4%) against 1,016/8,600 (11.8%); 160 mg a day for one month; patients entered up to 24 h after onset. ESC 6.1.1: a loading dose "as soon as possible" (Table 6: 150-300 mg by mouth). Who gives it: the US National Library of Medicine's first-aid page says to take aspirin only when "instructed by a physician or a 911 operator" and not to delay the call - this matches the row's wording | OpenStax 18-5-hemostasis; abstract PMID 2899772 (Lancet 1988;2:349-360); ESC 2023 section 6.1.1 and Table 6; https://medlineplus.gov/ency/article/000063.htm (reviewed 7 Oct 2024) | yes (no dose; "the ambulance team gives aspirin") |
| F-118 | "Aspirin breaks up clots" (OpenStax 19.1) - set to Disputed by the expert | OpenStax 19.1 against 18.5 | Confirmed that the row is right to reject it: OpenStax 19.1 does print "aspirin that helps to break up clots", and OpenStax 18.5 describes aspirin only as inhibiting platelet aggregation and describes clot breakdown as the work of plasmin. Keep Disputed | OpenStax 19-1-heart-anatomy; 18-5-hemostasis | no (correctly excluded) |

### (d) Primary PCI: wire, balloon, stent; wrist access

| Row | Claim as written (short) | Source the row cites | Verdict | Page read | Safe for student text |
|---|---|---|---|---|---|
| F-120 | Catheter treatment beats clot-dissolving drugs (23 trials, 7,739 patients; reinfarction 3% against 7%); ESC: primary PCI if within 120 min of the ECG diagnosis, otherwise fibrinolysis started within 10 min of diagnosis, for patients within 12 h of symptom onset | Keeley 2003 abstract; ESC 2023 5.2.1, 5.3.1, 5.3.1.1 | Confirmed. Keeley: 23 trials, 7,739 patients; non-fatal reinfarction 3% against 7%; and the numbers the expert could not read - short-term death 7% against 9%, stroke 1% against 2%. ESC 5.2.1: "within 120 min of the ECG-based diagnosis", counted from diagnosis to wire crossing; 5.3.1.1: fibrinolysis started within 10 min of the diagnosis; 5.3.1: within 12 h of symptom onset | Abstract PMID 12517460 (Lancet 2003;361:13-20); ESC 2023 | yes for "the rescue is a catheter treatment"; minute targets: teacher guide only |
| F-121 | US time goals "90 / 120 minutes from first medical contact", "drug within 30 minutes" - set to Unverifiable for students | ACC journal scan (secondary) | Unverifiable (agree with the row). The 2025 ACC/AHA guideline text could not be read (ahajournals blocked; professional.heart.org HTTP 403; the ACC press release does not give time targets). The European numbers are confirmed in F-120. A secondary review of ESC 2023 (Licordari 2024, J Clin Med 13:1885, PMC 11012418) gives 60 min at catheter centres and 90 min at other centres - secondary, not for use | tried: https://professional.heart.org/en/science-news/2025-guideline-for-the-management-of-patients-with-acute-coronary-syndromes/top-things-to-know (403); ACC press release (28 Feb 2025, no time targets) | no (as the row says) |
| F-122 | Usually through the wrist; ESC "radial artery approach as default vascular access"; MATRIX, 8,404 patients: fewer combined harms (major heart events 8.8% against 10.3%), mainly less major bleeding | ESC 2023 Table 7 / 6.5.1; MATRIX abstract | Imprecise (two points). (1) The ESC phrase is real, but it stands in Table 7 of section 6.5.1 - a list of ways to reduce bleeding written for patients who also take anticoagulants - not in the general access recommendation (section 8, which no route returned). Readable general statements: ESC 2017 STEMI guideline 5.2.1.1, "the radial approach as the default access site in ACS patients undergoing primary PCI"; the ACC press release on the 2025 US guideline, which stresses the wrist over the groin approach. (2) MATRIX: 8.8% against 10.3% is the major-heart-event endpoint, which did NOT reach the trial's significance threshold (p = 0.0307 against a pre-set alpha of 0.025). The combined measure that was significantly lower is net adverse clinical events, 9.8% against 11.7% (p = 0.0092), driven by major bleeding (1.6% against 2.3%) and death from any cause (1.6% against 2.2%). The patients had acute coronary syndrome with or without ST elevation | Abstract PMID 25791214 (Lancet 2015;385:2465-2476); ESC 2023 Table 7; ESC 2017 STEMI guideline, https://academic.oup.com/eurheartj/article/39/2/119/4095042 (Eur Heart J 2018;39:119-177), section 5.2.1.1; https://www.acc.org/About-ACC/Press-Releases/2025/02/28/17/51/ACC-AHA-Issue-New-Acute-Coronary-Syndromes-Guideline (28 Feb 2025) | "usually through the artery at the wrist": yes. Trial numbers: no |
| F-123 | Balloon presses the plaque material outward; stent (metal mesh) stays; the plaque is not removed (textbook part; device numbers are R2 CL-51) | OpenStax 19.1 | Confirmed for the textbook part: the balloon is inflated "to compress the plaque material and to open the vessel"; a mesh stent "is typically inserted". "The plaque is not removed" is the row's (correct) inference from "compress"; the page does not say it in those words. ESC 2017 5.2.1.2: stenting is the technique of choice in primary PCI. Device numbers not re-checked (R2) | OpenStax 19-1-heart-anatomy; ESC 2017 STEMI guideline section 5.2.1.2 | yes |
| F-161 | Sequence balloon, then stent on its own balloon; "typically inserted"; frequency of a separate first balloon: Unverifiable | OpenStax 19.1; manufacturers' sheets | Confirmed, and the open part can now be filled: in pooled data of 17,329 heart-attack (STEMI) patients from thrombus-aspiration trials, 68% had conventional stenting and 32% direct stenting (the abstract does not define the term; in cardiology it means placing the stent without a first balloon). So "usually a first balloon, then the stent" is supported; "always" is wrong, as the row says. Order wire first: ESC 2023 5.2.1 counts reperfusion from "wire crossing of the infarct-related artery" | Abstract PMID 29688419 (Mahmoud et al., Eur Heart J 2018;39:2472-2479); OpenStax 19-1; ESC 2023 section 5.2.1 | yes ("usually" / "often") |
| F-160 | Route: aorta (coronaries are its first branches) - arch (three branches) - subclavian - axillary - brachial - radial / ulnar | OpenStax 20.5 | Confirmed. Two caveats in the row can be lifted: the text does say that the brachiocephalic artery (first arch branch) divides into the right subclavian and right common carotid arteries; and OpenStax 20.2 names "the radial artery in the wrist" as a usual place to take the pulse, which supports "where you count your pulse". That a catheter follows this route is still anatomical inference | OpenStax 20-5-circulatory-pathways; 20-2-blood-flow-blood-pressure-and-resistance | yes |

### (e) Fibrinolysis

| Row | Claim as written (short) | Source the row cites | Verdict | Page read | Safe for student text |
|---|---|---|---|---|---|
| F-119 | Plasmin from plasminogen by tissue plasminogen activator; drugs (for example streptokinase) dissolve fibrin; 9.2% against 12.0%; 65 lives per 1,000 in the earliest group against 26-29 in later groups up to 6 h; about 4 extra strokes per 1,000 | OpenStax 18.5, 19.1; ISIS-2; FTT; Boersma 1996 | Imprecise. Confirmed: plasmin / plasminogen / tissue plasminogen activator (OpenStax 18.5); streptokinase is named in OpenStax 19.1 only; ISIS-2 791/8,592 (9.2%) against 1,029/8,595 (12.0%); FTT about 4 extra strokes per 1,000 "during days 0-1". Wrong detail: Boersma's groups are 65 per 1,000 at 0-1 h, 37 at 1-2 h, 26 at 2-3 h and 29 at 3-6 h (22 trials, 50,246 patients) - the row drops the 37 and so overstates the fall after the first hour. Outdated example: ESC 2023 5.3.1.1 prefers a fibrin-specific drug ("tenecteplase, alteplase, or reteplase"); streptokinase does not appear in the guideline text returned. Missing step: ESC 5.3.1.2 - after the drug is started the patient is transferred to a catheter hospital, with angiography 2-24 h later | OpenStax 18-5, 19-1; abstracts PMID 2899772, 7905143, 8813982 (Lancet 1996;348:771-775); ESC 2023 sections 5.3.1.1, 5.3.1.2 | yes for "a drug that dissolves the clot's fibrin threads"; numbers and drug names: teacher guide only |

### (f) Scar

| Row | Claim as written (short) | Source the row cites | Verdict | Page read | Safe for student text |
|---|---|---|---|---|---|
| F-128 | Healing in stages into a collagen scar; renewal 1% a year at 25, 0.45% at 75; fewer than half replaced in a lifetime; can lead to heart failure | Prabhu and Frangogiannis 2016; Bergmann 2009 (abstracts) | Confirmed. Bergmann: turnover falls from 1% a year at age 25 to 0.45% at age 75; fewer than 50% exchanged in a normal life span; method: carbon-14 from bomb tests in DNA. Prabhu: the loss overwhelms the "limited regenerative capacity"; inflammation, then repair cells, then a collagen-based scar that matures; link to heart failure. Neither abstract says a scar cannot contract - the row already marks that as inference | Abstracts PMID 19342590 (Science 2009;324:98-102), PMID 27340270 (Circ Res 2016;119:91-112) | yes ("is not rebuilt"; "scar tissue - tough fibres, not muscle"); the 1% figure in the teacher guide |

### (g) LDL retention, foam cells, cells multiplying

| Row | Claim as written (short) | Source the row cites | Verdict | Page read | Safe for student text |
|---|---|---|---|---|---|
| F-070 | Driven by LDL and related particles; key first step = retention in the inner layer; "probably requires" LDL; blood pressure, smoking, diabetes add | Tabas 2007; Libby 2019; Bentzon 2014 (abstracts); Boren 2020 | Confirmed. Tabas 2007 names the key initiating process as "the subendothelial retention of apolipoprotein B-containing lipoproteins"; Libby 2019: lesion development "probably requires" LDL, further risk factors hypertension, cigarette smoking, diabetes. See "Statements a physician would object to" no. 1 for the framing | Abstracts PMID 17938300 (Circulation 2007;116:1832), 31420554 (Nat Rev Dis Primers 2019;5:56), 24902970 (Circ Res 2014;114:1852) | yes |
| F-071 | LDL 18-23 nm; up to about 70 nm can cross; transcytosis in vesicles; "through a healthy-looking lining: no hole or wound is needed" | Frazier-Wood 2014 Table 1; Boren 2020 | Imprecise (last clause only). Confirmed: NMR size classes small LDL 18-21.2 nm and large LDL 21.2-23 nm (the 18-23 nm span is the union of two classes of one method, not a range the paper states); Boren 2020: particles "of up to ~70 nm in diameter"; transcytosis through a vesicular pathway involving caveolae, passive filtration challenged. NOT in the Boren text returned: that the lining is intact or healthy. The support is elsewhere and says something slightly different: early foam-cell lesions form "beneath a physically intact but dysfunctional endothelial lining" (Tabas, Garcia-Cardena, Owens 2015). "No hole or wound" is right; "healthy-looking" is not | https://www.mdpi.com/2079-7737/3/3/536/htm (Biology 2014;3:536-550); PMC 7308544 (Boren et al., Eur Heart J 2020;41:2313-2330); PMC 4395483 (J Cell Biol 2015;209:13-22) | yes with the corrected wording; the size exaggeration label stays |
| F-072 | Builds up mainly by selective retention at plaque-prone sites; oxidised (with and without enzymes); aggregates | Boren 2020 | Confirmed (accumulation "is mainly due to selective retention" at lesion-susceptible sites; binding to proteoglycans; oxidation by enzymatic and non-enzymatic mechanisms; aggregation) | PMC 7308544 | yes |
| F-073 | Changed LDL activates the lining (sticky molecules, signals), monocytes recruited, become macrophages, take up changed LDL by scavenger receptors: foam cells | Boren 2020; Moore and Tabas 2011 (abstract) | Confirmed, from Boren 2020 (oxidised LDL "activating endothelial cells to up-regulate adhesion molecules and chemokines"; uptake by scavenger receptors giving cholesterol-laden foam cells). Note: the Moore and Tabas abstract does not mention scavenger receptors or lining activation; it carries only the recruitment by lipoprotein accumulation and the macrophage origin - cite it for those | PMC 7308544; abstract PMID 21529710 (Cell 2011;145:341-355) | yes |
| F-074 | Macrophages do not clear the problem; "maladaptive, non-resolving" inflammation thickens the inner layer; some plaques form a core of dead material; macrophages can further oxidise LDL | Moore and Tabas 2011; Tabas 2007; Boren 2020 | Confirmed (the abstract: a "maladaptive, nonresolving inflammatory response" that expands the subendothelial layer by accumulation of cells, lipid and matrix; some lesions later form a necrotic core; Boren: macrophages can further promote LDL oxidation). "Do not clear the problem" is the row's paraphrase: the abstract says the inflammation does not resolve, not that macrophages cannot remove fat - see objections no. 4 | Abstract PMID 21529710; PMC 7308544 | yes with the wording of objection no. 4 |
| F-075 | Smooth-muscle cells also become fat-laden, macrophage-like cells; "foamy macrophages" | Boren 2020; Otsuka 2016 (R1 Q6) | Confirmed for the part checked (Boren: smooth-muscle cells "may take up cholesterol-rich lipoproteins to become macrophage-like cells"). Corroboration with a number for the teacher guide: about 50% of foam cells in advanced human coronary lesions carry a smooth-muscle marker, origin still uncertain (Tabas 2015). The Otsuka part was fact-checked in R1 and not repeated | PMC 7308544; PMC 4395483 | yes |
| F-076 | (only:) macrophages multiply inside the plaque - known from mice | Robbins 2013 (R2 CL-33) | Confirmed by a second source: macrophage proliferation "may be a quantitatively important process", stated for mouse models (Tabas 2015). The label "known from mice" is necessary and correct. Numbers of the row not re-checked (R2) | PMC 4395483 | only with label ("known from mice") |
| F-159 | AHA types I and II the only types in children; type III in young adults; types V and VI from around the fourth decade; no age for type IV | Stary 1994, 1995 (abstracts) | Confirmed (1994: types I and II "are generally the only lesion types found in children", type III in young adults; 1995: beginning around the fourth decade, lesions with a lipid core may also contain thick fibrous layers (V) and fissure, haematoma, thrombus (VI); no age for type IV). "From about age 30" is a fair reading of "fourth decade" | Abstracts PMID 8181179, PMID 7648691 | only with label ("Typical ages; in each person it goes faster or slower"), as the row requires |

### (h) Risk factors, symptoms, what to do

| Row | Claim as written (short) | Source the row cites | Verdict | Page read | Safe for student text |
|---|---|---|---|---|---|
| F-130 | WHO list: tobacco, unhealthy diet, inactivity, harmful alcohol; air pollution; raised blood pressure, sugar, fats, overweight; behind them poverty, stress, hereditary factors, ageing, city life | WHO fact sheet CVDs | Confirmed (all items on the page; "city life" renders "urbanization"; the page also names globalization) | https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds) (31 July 2025) | yes |
| F-131 | INTERHEART, 52 countries: nine changeable factors (..., alcohol, ...) = about 90% (men), 94% (women) of population risk | Yusuf 2004 (abstract) | Imprecise. Numbers confirmed (52 countries; 15,152 cases, 14,820 controls; 90% of the population attributable risk in men, 94% in women). But the row lists "alcohol" in a list of harmful factors: in the abstract regular alcohol consumption has an odds ratio BELOW 1 (0.91), like daily fruit and vegetables (0.70) and regular physical activity (0.86). The blood-fat factor is a raised ApoB/ApoA1 ratio; the abstract's terms are "history of hypertension" and "psychosocial factors" | Abstract PMID 15364185 (Lancet 2004;364:937-952) | the qualitative sentence of the lesson-use cell: yes. The factor list: never with alcohol in either direction |
| F-132 | Age and family history are risk factors | OpenStax 19.1; WHO | Confirmed (OpenStax: age in the list for heart attack, family history in the list for coronary artery disease; WHO: hereditary factors, population ageing) | OpenStax 19-1; WHO fact sheet | yes |
| F-133 | Sodium raises blood pressure; adults less than 5 g salt a day (just under a teaspoon); children 2-15 less, by energy needs; world average about 11 g (2021) | WHO fact sheet Sodium reduction | Confirmed (less than 2,000 mg sodium = less than 5 g salt, "just under a teaspoon"; children 2-15: the adult amount adjusted downward by energy requirements; global mean 4,278 mg sodium = 11 g salt in 2021) | https://www.who.int/news-room/fact-sheets/detail/sodium-reduction (11 May 2026) | yes |
| F-134 | Fatty streaks may regress; lowering LDL is the most effective treatment known; lifelong low LDL = much lower risk (about 90%) | Otsuka 2016 (R1); Tabas 2007 (abstract) | Confirmed for the Tabas part (lifelong low levels of apoB lipoproteins: "approximately 90% decreased risk of coronary artery disease"; LDL-lowering drugs called the most effective therapy "to date", that is, as judged in 2007). "Lowers the chance that particles enter and stay in the wall" is the row's mechanistic gloss, not a sentence of the abstract. "A plaque can be slowed at any age" (narration) has no source in the row - see objections no. 9 | Abstract PMID 17938300 | yes for "early changes can shrink again" and "can be slowed"; drop "at any age" or source it |
| F-135 | WHO symptom list; chest discomfort may feel like pain, pressure, tightness, heaviness, burning; women more likely to have shortness of breath, nausea, vomiting, back or jaw pain. Narration in the lesson-use cell: "In women the chest pain can be missing" | WHO fact sheet; ESC 2023 section 3; OpenStax 19.1 | Imprecise - the Claim cell is Confirmed word for word (WHO list and the sentence on women; ESC 3.1.1 descriptors), but the narrated line is NOT what the cited pages say. WHO does not say chest pain can be missing, in women or in anyone. ESC 3.1.1 (text returned) has no sentence on women; it lists chest-pain-equivalent symptoms (breathlessness, upper-abdominal pain, arm or neck/jaw pain) for all patients. Evidence that exists: in 1,143,513 heart-attack patients, 42.0% of women and 30.7% of men arrived WITHOUT chest pain - so it is common in men too, more common in women, and chest pain remains the most common sign in both sexes. Also do not copy OpenStax 19.1, which says the pain runs down the left arm in males "but not in female patients" - WHO lists arm pain for everyone | WHO fact sheet (31 July 2025); ESC 2023 section 3.1.1; abstract PMID 22357832 (Canto et al., JAMA 2012;307:813-822); MedlinePlus (as F-117); OpenStax 19-1 | on-screen three lines: yes. Narrated addition: only in the replacement wording |
| F-136 | "Between 22 and 64 percent" of heart attacks without symptoms | OpenStax 19.1 | Confirmed as a quotation of one textbook; primary source not traced by this check either. Agree: not for students | OpenStax 19-1 | no (as the row says) |
| F-137 | Get medical care immediately; call the emergency medical service rather than travelling by oneself | WHO fact sheet; ESC 2023 4.1.1, 4.1.4 | Confirmed (WHO: people with these symptoms "should seek medical care immediately" - WHO names no number and does not mention calling; ESC 4.1.1: contact the emergency service "rather than to self-present"; 4.1.4: the public should be taught to call it directly rather than a family doctor) | WHO fact sheet; ESC 2023 sections 4.1.1, 4.1.4 | yes; see objections no. 10 for remote areas |
| F-142 | 19.8 million deaths in 2022, about 32% of all deaths; 85% heart attack and stroke; more than three quarters in low- and middle-income countries | WHO fact sheet | Confirmed (all four figures on the page) | WHO fact sheet (31 July 2025) | yes ("about one death in three"), teacher guide for the counts |

### (i) Mongolian statistics

| Row | Claim as written (short) | Source the row cites | Verdict | Page read | Safe for student text |
|---|---|---|---|---|---|
| F-139 | Mongolia 2018: cardiovascular disease 34.4% of deaths, cancer 24.6%; noncommunicable diseases 77% "(as reported in 2020)" | WHO feature story 8 Sept 2020; WHO Mongolia news 29 June 2020 | Imprecise (the 77% only). Confirmed: 34.4% and 24.6% for 2018, "around six in ten" together (feature story; it names no source for the figures). The 77% is on the other page and is attributed there to two UN task-force missions of 2015 and 2016 - it is older than the 2018 figures and must not be read as 2018 or 2020 data. Newer national figure: a 109-page yearbook PDF exists on the Health Development Centre site but could not be parsed; a news-site advertisement of 30 Sept 2025 says "over 35%" citing the 2023 yearbook - reported, not confirmed | https://www.who.int/news-room/feature-stories/detail/mongolia-essential-country-specific-tools-to-tackle-ncds (8 Sept 2020); https://www.who.int/mongolia/news/detail/29-06-2020-mongolia-completes-its-4th-round-of-steps-survey-on-the-prevalence-of-ncd-risk-factors (29 June 2020); tried https://hdc.gov.mn/media/files/health%20indicators%2020251015.pdf (binary PDF, not readable); https://ikon.mn/n/3hxb (advertisement, 30 Sept 2025) | "about one death in three (2018)": yes, with the year. The 77%: teacher guide only, with its vintage |
| F-140 | "More than four in ten adult men" smoke daily (WHO, 2020) | WHO feature story | Confirmed - the sentence was now read whole: "more than four in ten adult men being daily smokers". The page gives no survey and no year for it. The STEPS 2019 news page (6,654 people, 21 provinces and 9 districts) carries no smoking figure | WHO feature story (8 Sept 2020); WHO Mongolia news (29 June 2020) | teacher guide only (as the row says) |
| F-141 | Mongolian diet claims and risk-factor figures - Unverifiable | none | Unverifiable (agree). Neither WHO page has a salt, blood-pressure or cholesterol figure for Mongolia. Not attempted beyond that: the STEPS 2019 report itself | the two WHO pages above | no |

### (j) F-158 to F-161 and the other self-researched textbook rows

| Row | Claim as written (short) | Source the row cites | Verdict | Page read | Safe for student text |
|---|---|---|---|---|---|
| F-158 | White cells defend, clean up, leave the blood between wall cells; neutrophils, monocytes / macrophages, lymphocytes; a platelet "is not a cell but a fragment", no nucleus, about 10 days | OpenStax 18.4 | Confirmed, with two small notes: the page's words are "is not a cell but rather a fragment of the cytoplasm" of a megakaryocyte (fix the quotation); "no nucleus" is not stated on the page in those words (it follows from "fragment of the cytoplasm" and is standard biology). See objections no. 12 on "platelet = cell" | OpenStax 18-4-leukocytes-and-platelets | yes |
| F-159 | (see block g) | | Confirmed | | |
| F-160 | (see block d) | | Confirmed | | |
| F-161 | (see block d) | | Confirmed | | |
| F-010 | Haemoglobin carries oxygen; oxygen-rich blood bright red, oxygen-poor darker red | OpenStax 18.3 | Confirmed ("bright red, oxygenated hemoglobin"; "darker red deoxyhemoglobin"). That a coronary artery carries oxygen-rich blood is standard anatomy, not on this page | OpenStax 18-3-erythrocytes | yes |
| F-027 | Left and right coronary arteries from the first part of the aorta; left supplies left atrium, left ventricle, septum and divides into circumflex and anterior interventricular artery (LAD); right supplies right atrium, parts of both ventricles, conduction system; connections very small | OpenStax 19.1 | Confirmed (every element on the page, including "The anastomoses in the heart are very small" and LAD as the other name of the anterior interventricular artery). The row's own caveat on the LAD territory stands | OpenStax 19-1-heart-anatomy | yes |
| F-040 | Normal adult resting heart rate 60-100 per minute; lesson default 70 | OpenStax 19.4 | Confirmed (60-100 bpm). The page also gives an average of "approximately 75 bpm"; 70 is a design choice inside the range, as the row says | OpenStax 19-4-cardiac-physiology | yes |
| F-100 | Three steps: vessel tightens, platelet plug, coagulation; thrombus = "an aggregation of platelets, erythrocytes, and even white blood cells trapped within a mass of fibrin strands" | OpenStax 18.5 | Confirmed, with a quotation fix: the page reads "... and even WBCs typically trapped within a mass of fibrin strands". Either quote it exactly or drop the quotation marks | OpenStax 18-5-hemostasis | yes |
| F-113 | Heart attack = death of heart-muscle cells from too little blood and oxygen; most on the ground of atherosclerosis; after decades the usual trigger is a sudden clot on a plaque; not the same as cardiac arrest | OpenStax 19.1; Libby 2019; Bentzon 2014 | Confirmed (OpenStax: lack of blood flow and oxygen "resulting in death of the cardiac muscle cells"; heart attacks may trigger cardiac arrest but the two are not synonymous; Bentzon: after decades of indolent progression, sudden coronary thrombosis, most often on a ruptured plaque). The reviewer note against copying the OpenStax "blocked by the buildup of ... plaque" sentence is right: that sentence is on the page | OpenStax 19-1; abstract PMID 24902970 | yes |

Verdict counts (40 rows): Confirmed 32 (F-010, F-027, F-040, F-070, F-072, F-073, F-074, F-075, F-076 part, F-100, F-113,
F-114, F-115, F-116, F-117, F-118 as a correctly rejected statement, F-120, F-123, F-128, F-130, F-132, F-133, F-134, F-136,
F-137, F-138, F-140, F-142, F-158, F-159, F-160, F-161); Imprecise 6 (F-071, F-119, F-122, F-131, F-135, F-139);
Unverifiable 2 (F-121, F-141); Refuted 0.

## Replacement texts (Refuted and Imprecise rows)

Ready to paste into the Claim cell (and, where said, the Source or Lesson-use cell). English working text, as in FACTS.md.

F-071 - Claim:
> An LDL particle is about 18-23 nm across (size classes measured by NMR: small LDL 18-21.2 nm, large LDL 21.2-23 nm), about 1/350 of a red-cell width. Lipoprotein particles up to about 70 nm can cross the endothelium; LDL is carried through the lining cells in small vesicles (transcytosis). The lining over an early plaque is physically intact - unbroken - although it no longer works normally there: no hole or wound is needed.

Source cell, add: Tabas, Garcia-Cardena, Owens 2015, J Cell Biol 209:13-22, PMC4395483 (full text in part). Lesson-use cell: never "healthy lining"; say "unbroken lining".

F-119 - Claim:
> The body breaks clots down with the enzyme plasmin, made from plasminogen by tissue plasminogen activator; clot-dissolving drugs use this route and dissolve the fibrin of the clot. In 17,187 patients, deaths from heart and vessel causes within 5 weeks were 9.2% with the drug streptokinase against 12.0% without. The benefit is largest in the first hours: 65 lives saved per 1,000 patients treated within the first hour after symptoms began, 37 per 1,000 at 1-2 hours, 26 at 2-3 hours and 29 at 3-6 hours (22 trials, 50,246 patients). The drugs cause about 4 extra strokes per 1,000 in the first two days. The current European guideline prefers newer drugs that act on fibrin specifically (tenecteplase, alteplase, reteplase) and has the patient moved to a hospital with a catheter laboratory as soon as the drug has been started, for an angiogram 2-24 hours later.

Source cell: the note "the hour limits of its groups were not in the text returned" can be deleted (they are 0-1, 1-2, 2-3, 3-6 h); add ESC 2023 sections 5.3.1.1 and 5.3.1.2.

F-122 - Claim:
> The catheter is usually passed in through the artery at the wrist (radial artery). European guideline (2017, heart attacks with ST elevation): "the radial approach as the default access site"; the 2023 European guideline lists "Radial artery approach as default vascular access" among measures that reduce bleeding (a table written for patients who also take anticoagulants; its general recommendation on access, section 8, was not read); the 2025 US guideline stresses the wrist over the groin approach (society press release). In a trial of 8,404 patients with acute coronary syndrome, wrist access gave fewer combined harms than groin access (net adverse clinical events 9.8% against 11.7%), through less major bleeding (1.6% against 2.3%) and fewer deaths (1.6% against 2.2%); the difference in major heart events alone (8.8% against 10.3%) did not reach the trial's threshold for significance.

Source cell: ESC 2017 STEMI guideline, Ibanez et al., Eur Heart J 2018;39:119-177, section 5.2.1.1, https://academic.oup.com/eurheartj/article/39/2/119/4095042 ; ESC 2023 Table 7 (section 6.5.1); ACC press release 28 Feb 2025; MATRIX abstract. Confidence: Confirmed (full text in part; abstract; press release) - recommendation class not read.

F-131 - Claim:
> In a study of heart attacks in 52 countries (15,152 patients and 14,820 people without a heart attack), nine measured factors together accounted for about 90% of the population's risk in men and 94% in women. Six raised the risk: abnormal blood fats (a raised ApoB/ApoA1 ratio), smoking, a history of high blood pressure, diabetes, abdominal obesity and psychosocial factors. Three went with lower risk, so that their absence counted as risk: eating fruit and vegetables daily, regular physical activity and - in this study - regular alcohol consumption. A figure for populations, not a forecast for one person.

Lesson-use cell, add: "The alcohol finding of this one study is not passed on to students in any form; for students the WHO statement applies (harmful use of alcohol is a risk factor, F-130)."

F-135 - Claim: unchanged (confirmed). Source cell, add: Canto et al. 2012, JAMA 307:813-822, https://pubmed.ncbi.nlm.nih.gov/22357832/ (abstract). Lesson-use cell, replace the narrated addition by:
> "Not everyone has all of these. Some people - more often women, older people and people with diabetes - have a heart attack without chest pain. Chest pain or pressure is still the most common sign in women and in men."

Add to the Claim cell as its evidence:
> In 1,143,513 heart-attack patients (USA, registry), 42.0% of the women and 30.7% of the men came to hospital without chest pain.

The same replacement applies to Concept correction no. 24 ("... not everyone has all of them, and in women the chest pain can be missing" becomes "... not everyone has all of them, and some people - more often women, older people and people with diabetes - have no chest pain").
(Older people and diabetes: MedlinePlus, US National Library of Medicine, reviewed 7 Oct 2024 - "Women, older adults, and people with diabetes are more likely to have subtle or unusual symptoms". If the expert wants a primary source for those two groups, drop them and keep "more often women".)

F-139 - Claim:
> In Mongolia in 2018 cardiovascular disease accounted for 34.4% of all deaths and cancer for 24.6% - together about six in ten (WHO, 2020; the source of the figures is not named on the page). Separately, WHO Mongolia stated in 2020 that 77% of all deaths are due to noncommunicable diseases, a finding of UN task-force missions in 2015 and 2016 (older than the 2018 figures).

F-138 - not Refuted, but the row's status changes; suggested text.
Claim:
> The ambulance number is 103: it is the number to call shown by the capital's ambulance service and the number listed for "Ambulance" in the regulator's numbering plan (both pages read on 2026-12-03). A government decision (Resolution No. 67 of 5 February 2025) moves 101, 102, 103 and 105 to a single number 112 in phases; no official page read says that 112 is in service or that 103 has closed, and no switch-over date was found.

Source: https://www.103.ub.gov.mn/ (Capital City Emergency Medical Service; news on the page dated 23-25 November 2026); https://crc.gov.mn/en/information-communication-network-and-service (Communications Regulatory Commission; undated, footer 2026); https://uvurkhangai.gov.mn/157/item/4915 (aimag Governor's Office, 15 September 2025); acc. 2026-12-03 [R9].
Confidence: Confirmed for 2026-12-03 (two official pages, through the fetch tool); expires - re-check in the week before each release.

Minor fixes (rows stay Confirmed)
- F-116: "save about 30 lives per 1,000 patients treated within 6 hours and about 20 per 1,000 at 7-12 hours" becomes "save about 30 lives per 1,000 patients who arrive within 6 hours of the start of symptoms and about 20 per 1,000 of those arriving at 7-12 hours". Mark "a relative 7.5%" as "(arithmetic from 1.075)".
- F-120: the note "the death percentages were not in the text returned" can be replaced by "short-term deaths 7% against 9%; strokes 1% against 2%".
- F-100: quotation as on the page - "an aggregation of platelets, erythrocytes, and even WBCs typically trapped within a mass of fibrin strands".
- F-158: quotation as on the page - "is not a cell but rather a fragment of the cytoplasm of a cell called a megakaryocyte"; mark "no nucleus" as standard biology, not on the page.
- F-160: delete the caveat "that the right arm is reached through the first of them is standard anatomy not quoted in the text returned" - the text states that the brachiocephalic artery branches into the right subclavian and right common carotid arteries; replace the caveat on the pulse by: 'the pulse is commonly taken at "the radial artery in the wrist" (OpenStax 20.2)'.
- F-161: replace "Whether a separate first balloon is used in every case ... was not read in any source" by "In pooled trial data of 17,329 patients with a heart attack, 68% had conventional stenting and 32% direct stenting, that is, the stent without a first balloon (Mahmoud et al. 2018, Eur Heart J 39:2472-2479, https://pubmed.ncbi.nlm.nih.gov/29688419/ , abstract; the abstract does not define the term). The pressure of a first balloon was not read in any source." Confidence: Confirmed (full text; abstract).
- F-073: cite Boren 2020 (not the Moore and Tabas abstract) for scavenger receptors and for the activation of the lining.
- F-134: "the most effective treatment known" becomes "called the most effective treatment to date by a 2007 review".

## The emergency number: 103 versus 112

All pages below were opened on 2026-12-03 through the fetch tool. "Official" = a page of a government body or of the service
itself. "Reported" = a news site; a news item is never confirmation.

| # | Page (publisher, kind) | Page's own date | What it says | Grade |
|---|---|---|---|---|
| E1 | Capital City Emergency Medical Service (Niisleliin Turgen Tuslamjiin Tuv), home page, https://www.103.ub.gov.mn/ - official, the service itself | news items on the page dated 23 and 23-25 November 2026 | Under the heading "Дуудлага өгөх дугаар" (number to call) the page shows 103. 112 is not mentioned anywhere on the page | Confirmed (official, first-hand, current within 10 days) |
| E2 | Communications Regulatory Commission of Mongolia, English page "Information communication network and service", https://crc.gov.mn/en/information-communication-network-and-service - official, the regulator | no article date; footer "Copyright (c) 2026" | Lists "100 - Infectious disease", "101 - Fire brigade", "102 - Police", "103 - Ambulance", "105 - Emergency response". 112 is not mentioned | Confirmed (official; undated - it proves the numbering plan, not today's status) |
| E3 | Same regulator, the page cited in F-138, https://crc.gov.mn/list/harilcaa-holboony-jlchilgee/en?show=196 | - | HTTP 404 again on 2026-12-03 | Unverifiable (dead link; replace it by E2 in the row) |
| E4 | Ministry of Digital Development, Innovation and Communications, news item "Сүлжээ үл харгалзан яаралтай тусламжийн дуудлага хийх боломжтой болно", read at the ministry's long-form URL under https://mddic.gov.mn/mn/ (search results also list it as https://mddic.gov.mn/mn/2024/12/20491/ - that short form was not opened) - official | 18 December 2024 | The numbers in use are 101, 102, 103, 105; they are to be merged into 112; when one mobile network has no coverage an emergency call will go through another operator's network; citizens would then need only 112. No resolution number, no start date, no statement that 103 closes | Confirmed as a statement of intent (official, two years old) |
| E5 | Uvurkhangai aimag Governor's Office, news item on moving emergency calls to the unified "112", https://uvurkhangai.gov.mn/157/item/4915 - official (provincial government) | 15 September 2025 | The General Police Department is organising the nationwide move of 101, 102 and 103 to 112 under Government Resolution No. 67 of 2025; the aimag decided to implement it in 2026 ("Өвөрхангай аймаг 2026 онд хэрэгжүүлэхээр тогтлоо") and pays its own software and system costs. No switch-over date; nothing on whether 103 stays | Confirmed as a plan (official) |
| E6 | Government Resolution No. 67 of 5 February 2025 "Яаралтай тусламжийн хүртээмжийг нэмэгдүүлэх талаар авах зарим арга хэмжээний тухай", https://legalinfo.mn/mn/detail?lawId=17356300125001 - the legal text | 5 February 2025 (date as given by E7-E9) | NOT READ: certificate error ("unable to verify the first certificate"). Number, date and title are the same on E5 and on three news sites; its clauses and deadlines are unknown to this check | Unverifiable (text); existence reported consistently |
| E7 | todmedee.mn, https://todmedee.mn/34852.html - news | 7 January 2026 | On 6 January 2026 the Minister of Justice and Home Affairs reviewed the police Information and Operations Command Centre and the preparation ("шилжих бэлтгэл ажил") for moving to 112 under Resolution No. 67 of 5 February 2025. Says 101, 102, 103 and 105 currently take the calls, round the clock. No switch-over date; does not say 103 will close | Reported |
| E8 | updown.mn, https://updown.mn/919249.html ; arslan.mn, https://www.arslan.mn/social/news/667030.shtml ; gogo.mn, https://gogo.mn/r/o9wxjj (headline only was returned) - news | 6-7 January 2026 | The same briefing: the move is "in phases" ("үе шаттай"); planned features of 112 (video call, location with consent, text message, four languages); no date; the old numbers are not said to close | Reported |
| E9 | assa.mn, https://www.assa.mn/a/76036 - news | 21 April 2026 | The Minister of Justice and Home Affairs visited the same centre and told it to speed up the preparation for using 112 ("112 тусгай дугаарлалтыг ашиглах бэлтгэл ажлыг эрчимжүүлэх"). Still preparation; no date | Reported (the latest dated item found on the transition) |
| E10 | hemnel.mn, http://hemnel.mn/11a ; unuudur.mn, https://www.unuudur.mn/a/271360 - news | 21 and 23 September 2024 | Draft-resolution stage: 101, 105, 102, 103 to be moved to 112 "in the near future"; the Health Minister says that merging the numbers alone does not solve how dispatch is organised. Reports that the existing short numbers fail on some handsets (some iPhone and Samsung models answer "number not in service"; some phones made in China disconnect) | Reported (background; the handset problem matters for the lesson) |
| E11 | ikon.mn, https://ikon.mn/n/3b4c - news | 19 December 2024 | The head of the regulator's working office told a parliamentary committee that Mongolia uses several "10x" numbers instead of the international 112 and that the move to 112 is needed; no date | Reported |
| E12 | UK government travel advice, Mongolia, health page, https://www.gov.uk/foreign-travel-advice/mongolia/health - foreign government | date not returned | "Call 103 and ask for an ambulance." | Confirmed (third party; corroboration only) |

What is known (as of 2026-12-03)
- 103 is the ambulance number that the capital's ambulance service itself publishes today (E1) and that the regulator's
  numbering page lists (E2). "The ambulance number in Mongolia is 103" is Confirmed from two official pages, within the
  limits below.
- A government decision to move 101, 102, 103 (and 105) to a single number 112 exists: Resolution No. 67 of 5 February 2025
  (read on an official provincial page, E5, and reported by several news sites; the resolution text itself was not readable).
- The move was still described as "preparation" and "in phases" in the latest dated items found (January and April 2026,
  E7-E9). One aimag announced that it would implement it "in 2026" (E5).

What is NOT known
- Whether 112 reaches an ambulance dispatcher today, anywhere in Mongolia. No page read says 112 is in service. No page read
  says 103 has been or will be switched off, and none gives a switch-over date.
- Whether anything changed between April 2026 (latest item found on the transition) and December 2026. Searches in Mongolian
  for a launch announcement ("112 дугаарт шилжлээ", "ашиглалтад орлоо", "туршилтаар") returned nothing newer; the absence
  of a search hit is not proof that nothing happened.
- Whether 103 works the same way in every aimag and soum (E1 is the capital's service only; E2 is the national numbering
  plan), and from every handset and network (E10 reports handset-specific failures of the short numbers in 2024 -
  reported, not confirmed).
- The Ministry of Health's own statement: no Ministry of Health page on the number was found or read.

Wording that the evidence supports (the owner decides)
- Life-message screen, as of today: "103" (one string, changeable in one place - as F-138 already requires).
- Do not print 112 and do not print "103 or 112": no source read shows that 112 reaches an ambulance today.
- Re-open E1 and E2 in the week before every release and before the competition date; if either shows 112, or a national
  announcement appears, change the string and the narration together.

## Statements a physician would object to

Wording that is defensible from the sources but would draw criticism from a cardiologist or pathologist. "Opinion" = this
checker's judgement, not a sourced finding.

1. F-070 and Concept correction 11 - "It starts with LDL ... replaces 'the endothelium is injured'". The retention sources
   (Tabas 2007) support it, but the same school of authors writes that the disease is started and sustained by the
   "interplay between apoB LP retention and endothelial dysfunction" (Tabas 2015, PMC4395483), and many physicians were
   taught the "response to injury" framing in which a malfunctioning lining comes first (standard pathology textbooks; not
   read in this check - opinion). A lesson that says the lining plays no part will be marked wrong by them. Safer: "At
   sheltered spots the lining is unbroken but works less well. There LDL particles from the blood are carried through it and
   get stuck in the wall. No wound is needed. Smoking, high blood pressure and diabetes make the lining work worse and the
   LDL stick more." (The last sentence is supported in direction by Mundi et al. 2018 abstract, PMID 29228169: risk factors
   "all increase endothelial permeability" - smoking, diabetes, obesity, dyslipidaemia; high blood pressure is not in that
   abstract.)
2. F-071 - "healthy-looking lining". See the verdict: say "unbroken". Also "18-23 nm" is one method's value (NMR); a
   lipid specialist may quote somewhat larger diameters from other methods (not read in this check - opinion). "About 20
   thousandths of a thousandth of a millimetre" or the ratio "350 times smaller than a red cell" is safe either way.
3. F-113 narration - "A heart attack happens when a clot on a plaque suddenly blocks a heart artery". True for the usual
   kind; cardiologists also count heart attacks without a clot (supply-demand mismatch, spasm). Safer: "Most heart attacks
   happen when ...".
4. F-074 narration - "they cannot get rid of the fat". Macrophages do take up and hand on cholesterol; the cited abstract
   says the inflammation does not resolve, not that the cells cannot clear fat. Safer: "The clean-up cells come to help, but
   more fat keeps arriving than they can carry away. They stay, call more cells, and the wall grows thicker."
5. F-114 narration - "For about the first 20 minutes the muscle can still recover." A listener can hear "you have 20
   minutes". Nobody knows when the artery closed, the figure is from dogs with a fully tied artery, and the same abstract
   calls the inner layer irreversibly injured at 40 minutes. Safer: "In animal experiments the muscle could still recover
   during roughly the first 20 minutes; after that cells die, from the inside of the wall outward, hour after hour. Nobody
   can feel when that clock started - so the call comes first." Keep the label.
6. F-119 - "for example streptokinase". The 2023 European guideline prefers fibrin-specific drugs and does not name
   streptokinase in the text returned; a cardiologist will call the example dated (it is the drug of the 1988 trial and of
   the OpenStax page). Which drug Mongolian hospitals use is unknown. Safer for any student or teacher text: name no drug.
   Also say that the drug is a bridge, not the end: the patient is still taken to a catheter hospital (ESC 5.3.1.2).
7. F-122 narration - "The doctor goes in through the artery at the wrist." Guidelines make the wrist the default, but groin
   access is still used (large equipment, failed wrist access, local habit); practice in Mongolian catheter laboratories was
   not checked. Safer: "usually through the artery at the wrist" (the Claim cell already says "usually"; the narration
   dropped it).
8. F-123 narration - "The stent presses the plaque against the wall and holds the artery open. The plaque is still there."
   In a heart attack the blockage is mostly fresh clot on the plaque, and the balloon and stent squash clot and plaque
   together. And the stent treats one spot, not the disease: the guideline has every stent patient on two platelet-blocking
   drugs afterwards (ESC 2023 section 6.3: recommended "irrespective of the stent type"). Safer addition: "The stent opens
   this one place. The disease in the arteries is still there, and the patient needs medicines and a changed way of life."
9. F-134 narration - "a plaque can be slowed at any age". No source in the row for "at any age"; the 90% figure is from
   people with lifelong low levels (a genetic observation). Safer: "Early changes can shrink again, and later plaques can
   be slowed." (opinion on the wording; the direction is supported by Tabas 2007.)
10. F-137 narration - "do not drive there yourself". This is the European guideline's rule for places with an ambulance
    service that arrives. For a soum far from an ambulance post the fastest route to care may differ; a Mongolian
    physician should confirm the sentence for students outside the cities (opinion; nothing was read on Mongolian
    pre-hospital practice). The core "call at once, do not wait to see if it passes" is safe everywhere.
11. F-135 - singling out women. See the verdict: no chest pain is common in men too (30.7%) and the European guideline text
    read asks clinicians to stop calling such presentations "atypical". A line that makes it a women's exception teaches
    a half-truth. Also do not use the OpenStax sentence that arm pain occurs in males "but not in female patients".
12. F-158 against the Scene 3 question "Which cell arrives first? (platelets)". The row quotes the textbook that a platelet
    "is not a cell", while the question and several rows call platelets cells. A biology teacher on a jury will notice.
    Decide once in GLOSSARY.md (opinion: "blood cells and platelets", and word the question "Which arrives first?").
13. F-131 - "about 90% of the risk can be changed". A population attributable risk from a case-control study; the nine
    factors include things an individual cannot simply change (psychosocial stress, diabetes once present). The row's
    student line "most of the risk comes from things that can be changed - by people, families and societies" is
    acceptable; "90%" on screen would not be, and the row already says so.
14. F-116 - "every 30 minutes of delay raised the risk of dying within a year by a relative 7.5%". An observational
    study of 1,791 patients (a single centre, as this checker recalls - not stated in the abstract text returned), lower
    confidence bound 1.008. Fine for the teacher guide as "one study found"; not a law. "Every half
    hour counts" is safe.
15. F-159 with F-078 - two classifications. The age clock uses the American Heart Association types of 1994-95; the stage
    list (F-078) uses the newer pathology scheme. A pathologist may ask why. The label on the clock ("Typical ages; in each
    person it goes faster or slower") covers it; the teacher guide should name both schemes once (opinion).
16. Adult-guideline numbers and children - checked: no guideline minute target, dose or mortality percentage is in a
    student-facing line of these rows (120 minutes, 10 minutes, 150-300 mg and the trial percentages are all teacher-guide
    or sim-only). Keep it that way; F-133's "less than one teaspoon of salt a day (adults)" is the only adult number on
    screen and carries its "(adults)" tag - WHO sets a lower amount for ages 2-15.

## Still unknown (a human in Mongolia must confirm)

- F-138: on the lesson date and in the students' town, does 103 reach an ambulance from a mobile phone on every network - and
  is 112 in service yet? (Ministry of Health, the aimag or capital ambulance service, or the regulator; re-check before
  every release.)
- F-138: the text of Government Resolution No. 67 of 5 February 2025 (legalinfo.mn; certificate error for the tool) - does it
  set a date, and does it keep 103 working in parallel?
- F-137: for students in soums far from an ambulance post, is "do not travel by yourself, call and wait" the advice Mongolian
  emergency doctors give?
- F-117: who gives aspirin in Mongolia before hospital - the ambulance team only, or does the 103 dispatcher instruct callers?
- F-119, F-120, F-121: the Mongolian clinical standard for heart attack with ST elevation - time goals, which clot-dissolving
  drug, and how patients outside Ulaanbaatar reach a catheter laboratory (not searched by the expert; not found here).
- F-122: is wrist access the default in Mongolian catheter laboratories?
- F-139: the latest share of deaths from diseases of the circulatory system - Health Development Centre "Health indicators"
  yearbook, PDF at https://hdc.gov.mn/media/files/health%20indicators%2020251015.pdf (109 pages; opens in a browser, the
  tool could not parse it; a search extract places the leading causes of death near page 38).
- F-140, F-141: smoking, salt intake, raised blood pressure from the STEPS 2019 report (survey of 6,654 people) - the report
  itself was not found; the WHO pages carry no such figures.
- F-122: ESC 2023 section 8 (general recommendation on access, stent type, thrombus aspiration) and the recommendation
  classes - the pages returned stop at section 7.2 and the tables are images. A person with the PDF needs ten minutes.
- F-121: the 2025 ACC/AHA guideline's time goals in its own text.
- F-115: what the percentages of Reimer 1977 are a share of (full text; the abstract does not say).
- F-070: which opening step the Mongolian grade 9 textbook and the physician reviewer's reference textbook give (injured or
  malfunctioning lining, or LDL retention), so that the lesson does not contradict the students' book without saying why.
- F-136: a primary source for the share of heart attacks without symptoms (only OpenStax found).
- F-158: whether the school textbook and GLOSSARY.md call the platelet a cell.

## Sources read (all accessed 2026-12-03)

Official and first-hand pages on the emergency number: listed as E1-E12 above.

Guidelines and public-health pages
- Byrne RA et al. 2023 ESC Guidelines for the management of acute coronary syndromes. Eur Heart J 2023;44:3720-3826.
  https://academic.oup.com/eurheartj/article/44/38/3720/7243210 (sections 2 to 7.2 returned).
- Ibanez B et al. 2017 ESC Guidelines for acute myocardial infarction with ST-segment elevation. Eur Heart J 2018;39:119-177.
  https://academic.oup.com/eurheartj/article/39/2/119/4095042 (section 5.2.1 returned).
- American College of Cardiology, press release "ACC, AHA Issue New Acute Coronary Syndromes Guideline", 28 Feb 2025.
  https://www.acc.org/About-ACC/Press-Releases/2025/02/28/17/51/ACC-AHA-Issue-New-Acute-Coronary-Syndromes-Guideline
- WHO fact sheet "Cardiovascular diseases (CVDs)", 31 July 2025. https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)
- WHO fact sheet "Sodium reduction", 11 May 2026. https://www.who.int/news-room/fact-sheets/detail/sodium-reduction
- WHO feature story "Mongolia: crafting essential country-specific tools to tackle NCDs", 8 Sept 2020 (URL in the table).
- WHO Mongolia news release on the 4th STEPS survey, 29 June 2020 (URL in the table).
- MedlinePlus Medical Encyclopedia, "Heart attack first aid", reviewed 7 Oct 2024. https://medlineplus.gov/ency/article/000063.htm

Textbook: OpenStax Anatomy and Physiology 2e, sections 18.3, 18.4, 18.5, 19.1, 19.4, 20.2, 20.5 (URLs as in the table head).

Abstracts through NCBI E-utilities (PMID): 912839, 6869259 (Reimer); 15007008 (De Luca); 7905143 (FTT); 2899772 (ISIS-2);
8813982 (Boersma); 12517460 (Keeley); 25791214 (MATRIX); 29688419 (Mahmoud, direct stenting); 19342590 (Bergmann);
27340270 (Prabhu and Frangogiannis); 15364185 (INTERHEART); 17938300 (Tabas 2007); 31420554 (Libby); 24902970 (Bentzon);
21529710 (Moore and Tabas); 8181179, 7648691 (Stary); 22357832 (Canto).

Open-access full texts through NCBI E-utilities (PMC id): 7308544 (Boren 2020, first 100,000 characters); 4395483 (Tabas,
Garcia-Cardena, Owens 2015, first 100,000 characters); 11012418 (Licordari 2024, secondary, first 100,000 characters).
Abstract only was returned for PMC 7729208 (Mundi 2018); metadata only for PMC 2924812 (Williams and Tabas 1995).
MDPI: Frazier-Wood et al. 2014, https://www.mdpi.com/2079-7737/3/3/536/htm (Table 1).

Tried and failed
- NCBI Bookshelf (StatPearls NBK556123): browser-verification page. ESC "Essential messages" PDF: HTTP 403.
  University repository copies of the ESC 2023 PDF (two hosts): no data. professional.heart.org: HTTP 403.
  legalinfo.mn: certificate error. crc.gov.mn page cited in F-138: HTTP 404. smartraveller.gov.au: no data.
  hdc.gov.mn yearbook PDF: downloaded by the tool as binary, not readable (no PDF text extractor on this machine).

## Open questions / not found

- See "Still unknown". No number in this report is given without a page that was read; where a statement rests on this
  checker's general knowledge it is marked "opinion" or "not read in this check".

## Assets and licences

None. No image or file is recommended for the repository by this report.

## Review notes (domain agent)

(pending - biomedical-content-expert)
