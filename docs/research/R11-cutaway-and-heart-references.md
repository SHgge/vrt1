# R11 Cutaway artery and beating-heart references, open heart models, Quest techniques   Status: fact-checked

Date: 2026-12-05   Agent: realism-researcher (T-007 Wave A round 1)   Fact-check: realism-researcher (same agent, REFUTE pass, Appendix A), 2026-12-05   Domain review: PENDING (biomedical-content-expert for Q1-Q2; cell-lookdev-artist and quest-render-engineer for Q3-Q5)

Write-ahead note: headings and questions saved first; sections filled one at a time. All sections are written. Several
primary pages were blocked or timed out during this run; claims that rest only on a search-engine extract say so and
are marked Unverifiable in the claims table. Nothing in this report is a headset measurement.

Questions: Q1 cutaway and ring section of a coronary artery (layers, fat, plaque, thrombus) and open reference images;
Q2 heart anatomy, coronary tree, wall motion magnitudes, anterior LAD infarct and scar; Q3 openly licensed 3D heart
models; Q4 beating-mesh and half-pipe-flow techniques on Quest 3S WebGL2; Q5 magnifier lens in WebXR.

## Summary

- The half-pipe cutaway with a matching ring is the standard illustration convention; open examples exist (NHLBI public
  domain R-01/R-02, Blausen CC BY R-03/R-05, a CC BY-SA progression series R-04 with stenosis and thrombus outcomes,
  Servier CC BY R-08). All of them draw the deposit on the inner surface and skip outward remodelling and the
  perivascular fat; our model must not copy those errors (Q1).
- Wall motion for the driver, from one 247-person normal study: longitudinal strain -21.5 %, radial thickening about
  40-47 %, circumferential -22 %, twist 20 degrees (base -7, apex +13); base moves about 12-15 mm toward a still apex.
  LAD territory = AHA segments 1, 2, 7, 8, 13, 14, 17; healed scar grey-white, firm, thin (under about 6 mm) (Q2).
- No open heart model is CC0/CC BY, accurate, coronary-separate and Quest-sized at once (Q3). Top three: Dundee CAHID
  exterior heart (CC BY-SA 4.0, 3.09 M tris, best anatomy, needs heavy decimation, SA on our adaptation); HRA Visible
  Human male heart (CC BY 4.0, 164 k tris, no coronaries in the file); neshallads "Realistic Human Heart" (CC BY 4.0,
  22.6 k tris, fits as is, coronaries not separate, anatomy unreviewed).
- Techniques: analytic vertex-shader beat with a vertex-colour territory mask and one contractility uniform per heart
  (no fetch, no upload, no new program); supply overlay in the same material; half-pipe cells as stateless instancing
  with lanes limited to the open half and S1 C.7 continuity (Q4). Magnifier: a geometric "lens chamber" drawn in the
  normal pass, because live render-to-texture and stencil both break PERF_BUDGET rows 18 and 9 (Q5).
- Confidence: licences and counts high (read from APIs and GLB headers); anatomy and motion numbers medium (several
  pages blocked, search extracts marked); costs low until E-R11-01..03 run on the headset.

## Recommendations

| # | Recommendation | Impact | Cost | Risk | Confidence | Based on |
|---|---|---|---|---|---|---|
| 1 | Heart route: hybrid. Body from H-3 (CC BY, 22.6 k, no SA) or procedural; the coronary tree (RCA, LM, LAD, diagonals, septal stubs, LCx, OM, PDA) as OUR tube geometry on the surface, traced along textbook anatomy / BodyParts3D (CC BY 4.0 current release), so the arteries are separate, switchable and free of SA. Use H-1 (Dundee) as a look-only proportion and groove reference unless the owner accepts BY-SA for the shipped mesh | H | M | M | M | Q3 H-1, H-3, H-10; CL-10..CL-16 |
| 2 | If anatomy review rejects H-3: decimate H-1 to about 25 k tris with a baked normal map, recolour the veins and arteries to life colours, ship it as a separate BY-SA file with its own licence notice and an ASSETS row | H | M | M | M | Q3 H-1; CL-10, CL-17, CL-18 |
| 3 | Beat = analytic vertex deformation: one cycle-phase uniform from the existing heartbeat clock; territory weights in vertex colour (R LAD, G LCx, B RCA, A atria); per-heart `uContract` vec4; twist with the Q2 signs; normals rotated with the twist, Jacobian correction only if look-dev needs it. No skinning; morph targets only as fallback | H | M | L | M (mechanism H) | Q4; CL-20..CL-24 |
| 4 | Drive magnitudes from FACTS rows built on Kocabay 2014 (GLS -21.5 %, radial 40-47 %, twist 20 degrees) and MAPSE 12-15 mm; LAD region from the AHA 17-segment map; akinetic = weight 0, dyskinetic = small negative; scar = pale + thinner | H | L | L | M | Q2; CL-25..CL-31 |
| 5 | Supply overlay in the heart material (mask x shortfall uniform, colour plus a stripe pattern for colour-blind safety); no transparency, no second mesh | M | L | L | M | Q4 |
| 6 | Cutaway geometry per Q1 items 1-6: layer shares F-033, perivascular fat band, eccentric plaque INSIDE the intima, outward remodelling first (F-085), thrombus head at the break and red tail downstream; ring at the far end from the same state. Boards: R-04 (states), R-01 (lengthwise + ring), R-03 (composition), R1 A-23 (look only) | H | M | L | M-H | Q1; CL-01..CL-09 |
| 7 | Half-pipe flow: existing stateless instancing; lanes limited to the open half and inside `R_L( z ) - r_cell`; narrowing by a flow-coordinate map (analytic or a 256-texel lookup rebuilt only on state change); swirl and blocked-flow by a few CPU hero cells; ends hidden under the stand clamps or by scale fade | H | M | M | M | Q4; S1 C.7; R3 rec 2, rec 7 |
| 8 | Magnifier = lens chamber (opaque cup behind a clear rim, small true-scale population inside, normal eye pass, existing programs), labelled as the true-size view at that spot. Fallback: flipbook baked before the VR button. Do not use live render-to-texture or stencil without a decision that reopens PERF_BUDGET rows 18 / 9 | M | M | M | M | Q5; CL-32..CL-35 |
| 9 | Run E-R11-01 (decimation and look of the candidates side by side), E-R11-02 (beat shader cost with two hearts on the headset), E-R11-03 (lens chamber cost and comfort) before Wave B locks the mesh | M | L | L | H | Q3-Q5 |

## Decisions needed from the owner

- **Licence of the heart mesh.** Options: (a) CC BY only (H-3, H-2, or procedural) - simplest for a public repository;
  (b) accept a CC BY-SA mesh (H-1 Dundee, best anatomy) shipped as a separate BY-SA file with its notice; (c) fully
  procedural (no licence question, most artist time). Recommended: (a) with the hybrid coronary tree, keeping (b) as the
  fallback if the biomedical review finds H-3's anatomy wrong. NC models are not recommended for a competition entry.
- **Magnifier technique.** Options: (a) lens chamber (fits all current rules; the lens shows a miniature beside the
  model, labelled); (b) live render-to-texture (a true "window", mono; needs a decision reopening PERF_BUDGET row 18
  and a headset cost check); (c) stencil portal (needs row 9 reopened). Recommended: (a).
- Biomedical (not owner): right-dominant coronary tree as on the teacher's slide 3; the magnitudes of Q2 into FACTS
  rows; how pale and how thin the scar is drawn.

## Findings per question

### Q1 How illustration shows a coronary artery cut lengthwise and across

- Answer: The standard medical-illustration convention is exactly the one U-3 asks for: a short artery segment cut in
  half along its axis (a "half-pipe", seen from slightly above so the inner surface and the cut face both show), and
  beside it, or at its end, the same artery cut across as a ring. Public-domain and CC BY examples exist (NHLBI,
  Blausen, Servier, an NIH-derived CC BY-SA progression series). They also show the typical errors this project must
  not copy: (1) the deposit drawn as a layer lying ON the inner surface, often all the way round (concentric), instead of
  an eccentric mass INSIDE the intima under an intact lining; (2) no outward remodelling (the outer diameter never
  grows); (3) the three layers in equal or arbitrary shares, the media as plain red, the adventitia missing or drawn as
  a thin skin; (4) no perivascular fat; (5) muscle striations drawn on the outer heart surface. The progression series
  (R-04 below) is the closest open reference for the plaque states, including a thrombus sitting on a broken cap.
- What a correct cutaway shows (each line names the evidence; numbers are this project's FACTS rows, which already
  carry their sources and reviews, or the source named):
  1. Layers, inside out: lining (endothelium; a hairline at any model scale, `[F-144]`), intima (in adult human coronary
     arteries a real layer that thickens from childhood, `[F-034]`), internal elastic lamina (a wavy line), media (smooth
     muscle running ROUND the vessel), external elastic lamina, adventitia (collagen, small vessels) `[F-032]`. Shares of
     the wall thickness in old, non-narrowed arteries: adventitia 0.40, media 0.36, intima 0.27 `[F-033]`; whole wall
     about 0.75 mm `[F-031]`. ART_BIBLE D.6 already carries these and the no-dye-colour rule `[F-096]`.
  2. Perivascular fat: the epicardial coronary arteries run in the grooves of the heart embedded in epicardial fat;
     reviews split it into pericoronary fat "around the coronary adventitia" (paraphrase) and fat over the muscle
     (Iacobellis, Nat Rev Cardiol 2022, doi 10.1038/s41569-022-00679-9, search extract; Bodenstab, Varghese and
     Iacobellis, Biomolecules 2024, 14:1465, search extract; neither full text opened). On the cut face this is a
     pale-yellow lobulated band outside the adventitia, thickest on the side away from the muscle. No thickness figure
     was found for the LAD (open question).
  3. Plaque inside the wall: lipid-rich (necrotic) core in the deep intima, a fibrous cap between core and lumen, the
     lining over the cap; eccentric, on one side of the ring. Best coronary pathology board: Otsuka et al. 2016 `[R1 A-23]`
     (look only, CC BY-NC-ND); component boards `[R1 A-21, A-22]` (CC BY 4.0, intracranial caveat).
  4. Positive (outward) remodelling: Glagov et al. 1987 (N Engl J Med 316:1371-1375; 136 left main sections at autopsy)
     concluded that functionally important narrowing "may be delayed" until the lesion occupies about 40 % of the area
     inside the internal elastic lamina; the lumen stays near normal while the outer contour bulges outward (abstract via
     search extract; https://pubmed.ncbi.nlm.nih.gov/3574413/ blocked this agent). Already in FACTS as `[F-085]`
     (cross-section map, D.6 (b)). On the cutaway the deposit should first push the outer wall OUT, and only later bulge
     into the channel.
  5. Thrombus at a ruptured cap: the cap breaks (thin-cap stage `[F-086]`), the core is exposed, a pale platelet-rich
     head sits AT the break and a red, fibrin-and-red-cell tail extends downstream (ART_BIBLE D.11; `[R1 A-23]`).
     The progression series R-04 draws this ("superimposed thrombus": a red mass on top of a ruptured cap).
  6. The matching ring: the same eccentric plaque at the same stage, the channel round or crescent-shaped, the outer
     contour bulged on the plaque side (R-01 shows the ring next to the lengthwise cut; R-01 gets the eccentric plaque
     right and the remodelling wrong).
- Open reference images (licence read on Wikimedia Commons through its API, `extmetadata.LicenseShortName`, or on the
  provider's page; images viewed by this agent; nothing downloaded into the repository):

| id | Image | What it shows (and what it gets wrong) | Licence | Source |
|---|---|---|---|---|
| R-01 | NHLBI "Atherosclerosis diagram" (450 x 451) | Lengthwise half-cut artery, normal and narrowed, each with its matching cross-section ring; eccentric plaque; flow arrows. Wrong: plaque drawn on the inner surface with no layers; no remodelling; no fat | Public domain (NHLBI, US government) | https://commons.wikimedia.org/wiki/File:Atherosclerosis_diagram.png |
| R-02 | NHLBI "Heart attack-NIH.gif" (400 x 331) | Heart (front view) with a dark "dead heart muscle" area of the front wall and apex below a coronary branch; inset of the branch cut lengthwise with plaque and a clot blocking it. Wrong: muscle striations on the surface | Public domain (NHLBI) | https://commons.wikimedia.org/wiki/File:Heart_attack-NIH.gif |
| R-03 | Blausen 0257 "CoronaryArtery Plaque" (940 x 661) | Heart with a circled LAD segment and a large half-pipe cutaway of it: the exact U-3 composition. Wrong: "fatty deposits" as concentric layers lining the whole lumen; striations on the heart surface; epicardial fat as yellow blobs | CC BY 3.0 (BruceBlaus / Blausen Medical) | https://commons.wikimedia.org/wiki/File:Blausen_0257_CoronaryArtery_Plaque.png |
| R-04 | "Late complications of atherosclerosis" (2052 x 1464), adapted from a US-government public-domain image | A row of half-pipe cutaways: normal, fatty streak, fibrofatty plaque, advanced/vulnerable plaque; then three outcomes: critical stenosis, superimposed thrombus (red clot on a broken cap), aneurysm and rupture. Layers and a fat/adventitia band drawn; plaque inside the wall under the lining. Best open match for the model states. Wrong or caveat: "Aneurism" spelling; outer contour does not remodel; aneurysm is not a coronary-lesson outcome | CC BY-SA 4.0 (Npatchett) | https://commons.wikimedia.org/wiki/File:Late_complications_of_atherosclerosis.PNG |
| R-05 | Blausen 0463 "HeartAttack" (768 x 1024) | Front of the heart, LAD with an occlusion near a diagonal, a darkened (purple) anterior-apical territory labelled "muscle damage"; inset of the blocked branch | CC BY 3.0 (Blausen Medical) | https://commons.wikimedia.org/wiki/File:Blausen_0463_HeartAttack.png |
| R-06 | "Endo dysfunction Athero.PNG" (2500 x 2425) | Stages of endothelial dysfunction and plaque formation (not viewed in full) | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Endo_dysfunction_Athero.PNG |
| R-07 | "Coronary arteries.svg" (1047 x 673) | Labelled coronary tree on the heart outline (anterior) | CC BY-SA 3.0 (P. J. Lynch; derivatives by Fred the Oyster, M. Haggstrom) | https://commons.wikimedia.org/wiki/File:Coronary_arteries.svg |
| R-08 | Servier Medical Art, "Atheroma sagittal", "Atheroma mid sagittal", "Atheroma overview mid sagittal", "Atheroma cross section" (series "Arteries - Atherothrombosis"; PNG, and the whole series as PPTX) | Lengthwise and cross-sectional atheroma drawings (page has no description; titles and file names `vaisseau_08.png`, `Artere_simple_ouverte.png` read; images not viewed) | CC BY 4.0 ("This license requires that reusers give credit to the creator") | https://smart.servier.com/smart_image/atheroma-overview-mid-sagittal ; https://smart.servier.com/smart_image/atheroma-cross-section |
| R-09 | OpenStax Anatomy and Physiology, "Coronary Blood Vessels" (anterior and posterior views) | Coronary tree on the heart, labelled | CC BY (OpenStax; CC BY 4.0 for 2e per OpenStax policy, licence line of the figure not read) | https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy ; copy https://anatomytool.org/node/58933 |
| R-10 | Masson trichrome RCA section with thick intima | Whole-wall ring with layers (stain colours) | CC BY-SA 3.0 | `[R1 A-20]` |

- Non-reusable professional references (look only; do not copy, trace or embed): Otsuka et al. 2016 coronary
  pathology plates `[R1 A-23]` (CC BY-NC-ND); the Virmani lesion classification as drawn there; the teacher's slides
  (stock images, MASTER_PROMPT_UPDATE_01 licence warning); BioDigital Human condition library (commercial;
  https://www.biodigital.com/product/the-biodigital-human); the University of Auckland dynamic ventricle model of
  heart attack (news report: https://medicalxpress.com/news/2017-09-hearts.pdf, not opened); Blausen and NHLBI images are
  reusable but are the "textbook look", not the realism bar.
- Claim type: licences documented (Commons API, Servier page); descriptions are this agent's reading of the images
  (opinion); anatomy lines documented by the named FACTS rows and sources.

### Q2 Heart anatomy, coronary tree, wall motion, anterior infarct and scar

- Answer: The anatomy a realistic model needs is textbook-stable and summarised below with sources. The wall-motion
  magnitudes a deformation driver needs are available from one well-sized normal study (Kocabay et al. 2014, 247
  healthy adults, 2D speckle tracking): longitudinal shortening about 21 % (global longitudinal strain -21.5 %), radial
  thickening about 40-47 % (global radial strain), circumferential shortening about 22 %, net twist about 20 degrees
  (base -7, apex +13). The base (mitral ring) moves toward the apex by about 12-15 mm while the apex stays almost still.
  An anterior LAD infarct shows as reduced (hypokinetic) or absent (akinetic) inward motion and thickening of the
  front wall, the front of the septum and the apex (the LAD territory of the AHA 17-segment model); a healed transmural
  scar is grey-white, firm and thin (an end-diastolic wall under about 6 mm makes recovery very unlikely), and it may
  bulge outward in systole (aneurysm), usually at the front, after LAD occlusion.
- Anatomy for the model (documented):

| Item | What the model must show | Source (accessed 2026-12-05) |
|---|---|---|
| Left main | From the left aortic sinus; after about 1-2 cm it divides into LAD and circumflex between the left atrial appendage and the pulmonary trunk; sometimes a third branch (intermediate) | StatPearls coronary-anatomy entries, https://statpearls.com/sp/al/48/32357/ and https://ncbi.nlm.nih.gov/books/NBK482375 (search extracts; titles not opened) |
| LAD | Runs in the anterior interventricular groove from the base to the apex (often wraps round it); gives diagonal branches over the left ventricle's front wall and septal branches into the front two-thirds of the septum; "approximately 50% to 60%" of the left ventricle depends on it | same StatPearls entries (search extract); University of Minnesota Visible Heart Lab atlas, LAD page https://www.vhlab.umn.edu/atlas/coronary-arteries/lad-left-anterior-descending-artery/index.shtml (search extract; page timed out) |
| Circumflex | Runs in the left atrioventricular groove; gives obtuse marginal branches to the lateral wall; in left-dominant hearts it gives the posterior descending artery | StatPearls (search extract) |
| RCA | From the right aortic sinus; runs in the right atrioventricular groove; gives the acute marginal; in right dominance it gives the posterior descending (PDA) and posterolateral branches | StatPearls (search extract) |
| Dominance | PDA from the RCA in about 60-70 % (sources differ), from the circumflex in about 5-10 %, from both about 20 %. The teacher's slide 3 shows a right-dominant tree (right posterolateral + PDA): draw right dominance | StatPearls NBK537207 (search extract); slide 3 index in `.claude/state/teacher-ppt/` |
| Chambers and great vessels | Front view: the right ventricle forms most of the front surface, the left ventricle a strip on the left and the apex; right atrium on the right with its appendage; left appendage at the upper left; pulmonary trunk leaves the right ventricle in front and to the left of the ascending aorta, which arches over the pulmonary bifurcation; superior vena cava on the right | OpenStax A&P "Heart anatomy" (R-09); HRA heart parts (Q3 H-2) |
| Epicardial fat | Mostly in the atrioventricular and interventricular grooves, around the coronary arteries; also over the right ventricle's free wall and the apex of the left ventricle; amount varies widely between people | Iacobellis 2022; Bodenstab et al. 2024 (search extracts, Q1 item 2) |
| Wet look | The outer surface is the visceral pericardium (a smooth serous layer with a fluid film), so the living heart is glossy with sharp, small highlights; the muscle fibres are NOT visible through it; fat looks yellow and lobulated under the same gloss | Opinion grounded in anatomy texts; no imaging source checked (open question for the artist: compare with surgical photographs, look only) |

- Normal wall motion over the cycle (documented unless marked):

| Motion | Rough magnitude (healthy adult) | Use in the driver | Source |
|---|---|---|---|
| Longitudinal shortening | GLS -21.5 % (SD 2.0); lower limit -16.9 % (men), -18.5 % (women). Mitral annular plane systolic excursion about 12-15 mm (14.8 +/- 2.4 mm at 20-39 years, 12.8 +/- 2.2 mm at 40 years and over); the base moves toward a nearly fixed apex | Base-to-apex compression of about 15-20 % of the ventricle's length, applied mostly near the base (MAPSE / LV length; arithmetic, LV length not sourced here) | Kocabay et al., Rev Esp Cardiol 2014;67(8):651-658, https://www.revespcardiol.org/en-normal-left-ventricular-mechanics-by-articulo-S1885585714000711 ; MAPSE ranges via search extract (Radiopaedia, PMC3305022) |
| Radial thickening | Global radial strain 40.1 % (abstract) or 46.9 % (results) - the paper is internally inconsistent; lower limit 24.6 %. Radial strain is wall thickening | Wall thickens about 40 % in systole; the inner surface moves in much more than the outer | Kocabay 2014 |
| Circumferential shortening | GCS -22.2 % (SD 3.4) | Outer circumference shrinks only a little (most change is inside) - opinion | Kocabay 2014 |
| Twist | Basal rotation -6.9 degrees (clockwise seen from the apex), apical +13.0 degrees (counter-clockwise), net twist 20.0 (SD 7.3) degrees; untwists in early diastole | Rotation about the long axis, 0 at the base ring rising to +13 at the apex, minus a small basal counter-rotation | Kocabay 2014; sign convention also in the twist review via search extract (PMC4372979) |
| Timing | Not read here: the cycle split (systole about one third of the period at 70 per minute) is a FACTS item for the biomedical expert | - | open question |
| Ejection fraction, stroke volume | Not read from a primary source in this report (the 2015 ASE/EACVI chamber quantification document, Lang et al., J Am Soc Echocardiogr 2015;28:1-39, did not load). FACTS rows from the biomedical expert (healthy output range) govern the gauge | - | https://www.asecho.org/wp-content/uploads/2015/01/ChamberQuantification2015.pdf (not readable to this agent) |

- Anterior LAD infarct, and the healed scar (documented):
  1. Territory: the AHA 17-segment model (Cerqueira et al., Circulation 2002;105:539-542) assigns segments 1, 2, 7, 8,
     13, 14 and 17 (basal and mid anterior and anteroseptal, apical anterior and septal, and the apex) to the LAD;
     anatomy varies between people and segments 12 and 16 overlap with the circumflex (review via search extract,
     https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7860735/). The model's region mask should follow this map, with a
     soft border.
  2. Motion: the infarcted segments become hypokinetic (less inward motion and thickening) or akinetic (none), and a
     transmural scar can become dyskinetic (bulges outward in systole). Wall-motion scoring uses these grades
     (textbook chapter via search extract, https://rd.springer.com/chapter/10.1007/978-3-319-34124-8_5; the 2015
     guideline wording was not read). In the model: weight 0 for akinetic, a small negative value for dyskinetic.
  3. Healed scar look: pathology teaching sources describe the infarct turning into "a white, fibrous scar" over about
     2-8 weeks, with grey-white firm scar after about 2-3 months and white at about 4 months or more (timings differ
     between sources); explanted hearts show "grey white patches of scar tissue" in the septum and anterior and lateral
     walls (Columbia pathology lab, https://pathologylab.ctl.columbia.edu/lab01/acute-myocardial-infarction/). A healed
     transmural infarct can leave the wall as a thin band of collagen forming an aneurysm, usually anterior after LAD
     occlusion (University of Utah WebPath and related teaching pages, via search extract,
     https://webpath.med.utah.edu/CVHTML/CV118.html). Thin-wall threshold used clinically: end-diastolic wall thickness
     under 6 mm (Cwajg et al.) or 5.5 mm (cardiac MRI study) marks likely scar (search extract,
     https://reliasmedia.com/articles/58422-echo-wall-thickness-and-myocardial-viability ; NEJM Journal Watch
     https://clinician.nejm.org/does-myocardial-thinning-mean-myocardial-scarring-JC201304100000004).
     Under the glossy epicardium the scar would read as a paler, slightly sunken patch; the brief's "thin, pale scar"
     is consistent with these sources. The cross-cut EXTRA should show a wall about half as thick as the healthy wall
     next to it (opinion from the 6 mm threshold against the normal wall, whose thickness is a FACTS item).
  4. Timeline for the model's states (acute akinetic front wall -> healed pale thin scar) is FN-33 of FACTS; this
     report only supplies the look.
- Claim type: documented as cited; where only a search extract was read, the claims table marks it.

### Q3 Openly licensed 3D heart models

- Answer: No openly licensed heart model was found that is at once (1) under CC0 or CC BY, (2) anatomically
  trustworthy, (3) carrying the coronary tree as separate parts, and (4) inside a Quest budget of tens of thousands of
  triangles. Every candidate gives up at least one of the four. The three worth testing are, in order: (A) the
  University of Dundee CAHID "Exterior heart" (CC BY-SA 4.0, about 3.09 M triangles, BodyParts3D-based, coronaries and
  veins drawn as separate vessels with epicardial fat), used as the anatomical source, decimated and re-textured;
  (B) the Human Reference Atlas (HRA) Visible Human male heart (CC BY 4.0, 164 k triangles, 14 named parts, NO coronaries
  in the heart file); (C) the Sketchfab "Realistic Human Heart" by neshallads (CC BY 4.0, 22.6 k triangles, 4 textures,
  wet look, coronaries sculpted into the surface, not separate). The procedural option (U-4 (a)) stays open, and a
  hybrid (procedural or (C) for the body, the coronary tree as our own tube geometry traced over (A) or BodyParts3D) is
  the lowest-risk route to separate, switchable arteries.
- Evidence and per-candidate table (accessed 2026-12-05; "tris" = triangles; Sketchfab counts are the `faceCount` field
  of the public API `https://api.sketchfab.com/v3/models/<uid>`, which is triangles; HRA counts are the sum of the index
  accessor counts in the GLB's JSON chunk divided by 3, read by this agent):

| id | Model | Licence | Tris | Format | Coronaries separate? | Look | Fit for Quest (budget: tens of k per heart, two hearts) | Source |
|---|---|---|---|---|---|---|---|---|
| H-1 | University of Dundee CAHID, "Exterior heart - high detail" (also "medium" and "low", same or larger counts in the API: a labelling anomaly) | CC BY-SA 4.0; credits "BodyParts3D, (c) The Database Center for Life Science licensed under CC Attribution-Share Alike 2.1 Japan" | 3,093,700 | Sketchfab download (glTF / source); 3 materials, 18 textures | Visually yes: red arteries and blue veins run as raised vessels over a fat-textured surface (thumbnail viewed). Whether they are separate meshes is NOT verified (3 materials suggest vessels, muscle, fat) | Textbook colour code (blue veins, saturated red arteries); fat in the grooves and over the right ventricle; glossy | Needs about 98-99 % decimation to 30-50 k and a normal-map bake; recolour the veins (they are not blue in life); SA applies to our adapted mesh | https://sketchfab.com/3d-models/85e5baac304c426887128a8beeef806e ; API `/v3/models/85e5baac304c426887128a8beeef806e` |
| H-2 | HRA 3D reference organ "Heart, Male" v1.2 / v1.3 (`VH_M_Heart.glb`, Visible Human Male) | CC BY 4.0 ("All CCF 3D reference objects are released under Attribution 4.0 International") | 164,119 total; 127,178 for the five outer parts (two atria, two ventricles, septum); 36,941 for valves and papillary muscles | GLB, 4,071,500 bytes, one untextured material `heart_mat` | NO. The 14 meshes are 4 valves, 5 papillary muscles, 2 atria, 2 ventricles, septum. The HRA crosswalk CSV lists coronary nodes (left coronary, LAD, diagonal, left marginal, RCA, right marginal, right posterior descending) under the heart, but they are not in this GLB; probably in the 18 MB blood-vasculature GLB (not opened: over the fetch limit) | Segmentation of a cadaver data set; untextured; surface quality not seen | 127 k for the outer shell is about 3-4 x over budget per heart; decimation needed; no grooves-and-fat surface promised | https://hubmapconsortium.github.io/ccf/pages/ccf-3d-reference-library.html ; https://raw.githubusercontent.com/hubmapconsortium/ccf-releases/main/v1.2/models/VH_M_Heart.glb ; crosswalk https://raw.githubusercontent.com/hubmapconsortium/ccf-releases/main/v1.2/models/ASCT-B_3D_Models_Mapping.csv |
| H-2f | HRA "Heart, Female" (`VH_F_Heart.glb`) | CC BY 4.0 | 85,914 total; 61,153 outer parts | GLB, 1,745,284 bytes, one material | NO (same 14-part layout) | as H-2 | Closer to budget than H-2; same caveats | same release folder |
| H-3 | Sketchfab "Realistic Human Heart", neshallads, 2022-09-30 | CC BY 4.0 | 22,562 | 1 material, 4 textures (PBR set) | NO: coronaries are sculpted relief and paint (thumbnail viewed) | Photoreal wet look, fat at the base, glossy epicardium | Fits as is (two hearts about 45 k); region masks must be painted by us; anatomy unreviewed | https://sketchfab.com/3d-models/3f8072336ce94d18b3d0d055a1ece089 |
| H-4 | Sketchfab "Human heart, realistic anatomical model", TinkerLane Studio, 2024-06-28 | CC BY 4.0 (the same model is sold on Fab / CGTrader / BlendSwap by the same author) | 20,370 | 1 material, 4 textures | NO: vessels painted in the texture | Clean quad topology (wireframe thumbnail), stylised sculpt | Best topology for deformation; anatomy simplified | https://sketchfab.com/3d-models/adb2c91ec8194b24b7ba431aa573a906 |
| H-5 | Sketchfab "Human heart", Freddan755 (student work, Malardalen University), 2021 | CC BY 4.0 | 54,452 | 10 materials, 13 textures | Unknown (10 materials) | Stylised, pale, vessels faint | Over budget by about 2 x; look weaker than H-3 | https://sketchfab.com/3d-models/3342c8c438904ee2b3b6b68fedf30531 |
| H-6 | Sketchfab "heart coronary arteries - DACS", jaimebusquet3, 2024 | CC BY 4.0 | 56,506 | - | Painted; shows "two cross-sections of the coronary arteries" | Plastic classroom-model look (yellow fat, blue veins) | Not realistic enough for D-002 | https://sketchfab.com/3d-models/9320b664c67440fe8c50e32ff66bd42a |
| H-7 | UMCG e-learning "Anatomical heart - codominance" / "Right dominance" | CC BY-NC-SA 4.0 | 186,065 / 157,045 | Sketchfab download | Built for coronary teaching ("loosely based on the Bodyparts3D model") | not viewed | NC + SA; 5-6 x over budget | https://sketchfab.com/3d-models/42d07ac1517748ea82bb05b0a362b298 ; .../89ad76f1e61847e6b4b0af215bb237dc |
| H-8 | Visible Heart Laboratories (University of Minnesota) specimen scans, e.g. "CAD Calcification: HH0594" | CC BY 4.0 | 772,778 (others 160 k - 4.4 M; coronary-only scans e.g. HH0437-RCA 63,304) | Sketchfab | No (surface scans of fixed specimens) | Real, perfusion-fixed specimens: a cadaver look the brief forbids for the model | Geometry reference only | https://sketchfab.com/3d-models/0ab5ef7ec05e4d5dba475f2e4b677422 (search API, license=by) |
| H-9 | Z-Anatomy (Blender atlas, BodyParts3D-derived) | CC BY-SA 4.0; asks for the credits "Z-Anatomy - The libre 3D atlas of anatomy - CC-BY-SA 4.0" and "BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan" | not stated | .blend (template zip); an FBX export exists in a Unity repo | Probably yes (BodyParts3D has the LAD as part FJ2631 and the circumflex as FJ2649), not opened | not viewed | Whole-body atlas; extraction and decimation needed; SA | https://github.com/Z-Anatomy/The-blend ; https://github.com/Z-Anatomy/Models-of-human-anatomy ; https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/partof_parts_list_e.txt (search extract) |
| H-10 | BodyParts3D (DBCLS) raw parts | Current: CC BY 4.0 (licence page updated 2025-02-27, per search extract; the page did not load, 3 attempts); releases 3.0 and earlier: CC BY-SA 2.1 Japan | per part; not read | OBJ per FMA part | Yes, per FMA part (see H-9) | untextured | Good source for an accurate coronary path to trace our own tubes along | https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html (not loaded; search extract only) |
| H-11 | NIH 3D 3DPX-022787 "Human Heart 3d Model" (Sourav Pan, "Biology Notes Online") | CC0 1.0 | not stated | GLB in, STL/WRL/X3D out | not stated | not viewed | Provenance unclear for a CC0 claim (an education website's upload); use only after the source is traced | https://3d.nih.gov/entries/3DPX-022787 |
| H-12 | NIH 3D others: 3DPX-001549 (CC0, a 3D-print left-heart model), 3DPX-011751 (RCA tree, CC BY-SA), 3DPX-012589 (coronary phantoms, CC BY-NC-SA), 3DPX-000900 (Heart CT, CC BY-NC) | as listed | - | - | - | - | Not suitable as the heart body | https://3d.nih.gov/entries/3DPX-001549 ; search extracts for the others |
| - | Smithsonian 3D | no human-heart 3D model found under CC0 | - | - | - | - | - | https://3d.si.edu/cc0 (search) |

- Share-alike implications for the public repository (documented; not legal advice):
  1. CC BY 4.0 (H-2, H-3, H-4, H-8): ship the model (modified or not) with an attribution row: creator, title, link,
     licence link, and "modified" if we decimate, re-texture or paint masks (BY 4.0 section 3(a)). No effect on our code.
  2. CC BY-SA 4.0 (H-1, H-9, and BodyParts3D releases under 2.1 JP): our decimated, re-textured, region-painted mesh is
     "Adapted Material" ("derived from or based upon the Licensed Material") and must be shared under BY-SA 4.0 or a
     compatible licence, with the licence text or link (BY-SA 4.0 section 3(b)). Shipping it inside the app alongside our
     code is a collection: the CC wiki says a ShareAlike element used as a separate element "does not require" the
     rest of the larger work to be ShareAlike unless the larger work is itself an adaptation. In practice: keep the
     heart GLB as a separate file with its own licence notice (for example `assets/heart/LICENSE.txt`), mark it BY-SA in
     `docs/art/ASSETS.md`, and do not paste its vertices into a JS source file. Our textures painted onto the SA mesh's
     UVs are safest treated as part of the adaptation (BY-SA too).
  3. NC (H-7, 3DPX-000900, 3DPX-012589): the lesson is free and non-commercial, but it is a competition entry; NC is a
     risk the owner should not take on when CC BY options exist.
  4. A trace is not a copy of the mesh, but tracing our own coronary tubes along a BY-SA model's vessels is still
     "based upon" it in the ordinary reading; trace along BodyParts3D under its current CC BY 4.0, or along textbook
     anatomy, to keep our tubes free of SA.
- Sources: CC BY-SA 4.0 legal code https://creativecommons.org/licenses/by-sa/4.0/legalcode.en ; CC wiki "ShareAlike
  interpretation" https://wiki.creativecommons.org/wiki/ShareAlike_interpretation (search extract) ; Z-Anatomy and HRA
  pages above. All accessed 2026-12-05.
- Claim type: licence, counts and formats documented (read from the API, the GLB headers and the licence pages);
  look and fit are opinion (thumbnails viewed by this agent, no model downloaded).

### Q4 Beating mesh and flowing cells in a half-pipe on Quest 3S

- Answer: Drive both hearts with ONE analytic vertex-shader deformation (an `onBeforeCompile` patch or a `ShaderMaterial`
  of the existing family), fed by one cycle-phase uniform from the shared heartbeat clock and a per-vertex territory
  mask stored in the vertex-colour attribute. Each heart is a separate `Mesh` sharing one geometry and one program and
  differing only in a `vec4` uniform of territory contractility (healthy `(1,1,1,1)`; patient after the blockage
  `(0,1,1,1)` for the LAD channel; scar adds a thinning term). This costs no texture fetch, no per-frame upload and no
  extra program. Morph targets are the second choice (cheap in r165, but linear and authored in a DCC tool); skinning is
  the worst fit (16 texture fetches per vertex for 4 influences, and a bone-texture upload every frame per heart).
- Evidence (documented from r165 source unless marked):

| Technique | Per-vertex GPU cost | Per-frame CPU / upload | Per-region control | Notes |
|---|---|---|---|---|
| A. Analytic deformation in the vertex shader (recommended) | Tens of ALU ops; no fetch. Position maths runs in the binning pass and again per tile (Meta, R3 CL on "at least twice per-frame") | 2-3 uniform writes per heart | Yes: `w = dot( territoryMask, uContractility )` per vertex | Matches R3 rec 2 and rec 10 (stateless, analytic). Fully procedural, deterministic, seekable for shots (U-3/U-4 "every state seekable") |
| B. Morph targets | One `getMorph( gl_VertexID, i, 0 )` per active target for position, one more for normals (`morphtarget_vertex.glsl.js`: loop over `MORPHTARGETS_COUNT`, skipped when the influence is 0) | None: the morph `DataArrayTexture` (FloatType, `vertexDataCount * 4` floats per vertex per target) is built once per geometry and cached (`WebGLMorphtargets.js` lines 22-107) | Yes, by authoring one target per territory (for example "LAD region contracted" + "rest contracted"); influences are per mesh, so two hearts can differ | Linear blend only (twist becomes a chord, slight shrink); targets come from Blender, i.e. an asset pipeline; memory for 25 k vertices x 3 targets x position+normal = 25,000 x 3 x 2 x 16 B = 2.4 MB (arithmetic) |
| C. Skinning | 4 `texelFetch` per bone (`getBoneMatrix`), 4 bones per vertex = 16 fetches, plus matrix blending (`skinning_pars_vertex.glsl.js`) | `Skeleton.update()` sets `boneTexture.needsUpdate = true` every frame (Skeleton.js about lines 147-149): one texture upload per heart per frame, against the project rule "no per-frame texture uploads" | Only through bone weights painted in a DCC tool | Wrong tool for a smooth muscle squeeze |
| D. CPU vertex rewrite | none extra | Full vertex buffer upload each frame | any | Rejected (project rule; R3 option B scale) |

- Recipe for A (design inference; every magnitude is a placeholder for a FACTS row):
  1. Inputs per vertex: `color.rgba` = territory weights (R = LAD incl. diagonals and septals, G = circumflex,
     B = RCA, A = atria). Paint once at build time from the AHA 17-segment map (Q2), with soft borders. Everything else
     is computed in the shader from uniforms: the left-ventricle long axis (base point, unit axis, length) gives the
     axial coordinate `s` (0 base, 1 apex) and the radial direction.
  2. Cycle: `uPhase` (0..1) from the heartbeat clock that already drives sound and monitor; a small curve (analytic or a
     16-value uniform array) turns phase into ventricular contraction `cV` and atrial contraction `cA` (atria contract
     just before the ventricles). No texture.
  3. Displacement (ventricles): `w = dot( mask.rgb, uContract.rgb )`; inward radial move of the inner surface weighted
     toward the endocardium cannot be shown on a closed outer shell, so apply: radial shrink of a few per cent of the
     outer radius, axial pull of the base toward the apex (MAPSE about 12-15 mm on a real heart, Q2) scaled to the
     model, and a twist angle `theta( s ) = cV * w * ( -7 deg * (1 - s) + 13 deg * s )` (Q2 magnitudes; sign seen from the
     apex). Atria: small isotropic squeeze with `cA * mask.a`.
  4. Akinetic / dyskinetic territory: `uContract.r = 0` (akinetic) or a small negative value (bulges out in systole,
     dyskinetic); scar thinning as a constant inward offset of the outer surface in the scar region plus a pale
     material term.
  5. Normals: rotate the normal with the same twist rotation (exact for that part); the radial and axial terms are
     small, smooth and nearly uniform, so their normal error is second order. If look-dev sees swimming highlights,
     correct with the Jacobian method: "The Jacobian matrix of the deformation allows us to deform normals inside the
     vertex program" (d'Eon, GPU Gems ch. 42, https://developer.nvidia.com/gpugems/gpugems/part-vi-beyond-triangles/chapter-42-deformers),
     or with two extra evaluations of the deformation along the tangent and bitangent (finite differences; about 3 x the
     deformation ALU).
  6. Bounding sphere: set by hand, enlarged by the maximum displacement (R3 Q2 trap).
- Supply overlay (design inference): in the same material, `overlay = uOverlayOn * dot( mask.rgb, uShortfall.rgb )`; mix
  the albedo toward a declared overlay colour and add a pattern so it does not rely on hue alone (ART_BIBLE C.4
  colour-blind rule), for example slow world-space stripes `step( 0.5, fract( dot( pos, dir ) * k ) )`. No transparency,
  no second mesh, no second program. "Stairs": `uShortfall.r` rises with the rate on the patient heart only.
  Precedent for the convention: perfusion images are read by the same 17 territories (Cerqueira 2002; Q2).
- Budget fit (arithmetic against `docs/agent/PERF_BUDGET.md`): two hearts at 25 k triangles = 50 k per eye / 100 k per
  frame, 2 meshes = 4 draw submissions per frame, 0 new programs if the heart material joins an existing family. The
  room has no blood population, so this sits far below the P100 ceiling of 600 k per frame that DC-020 measured
  as holding. If H-1 is used, the decimated mesh plus a baked normal map replaces geometric detail, as Meta advises
  (R3 Q2 2c: "use normal maps instead of geometric detail").
- Flowing enlarged cells in the open half-pipe (design inference built on R3 rec 2 and S1 C.7):
  1. Same stateless instancing as the scenes: one `InstancedMesh` per cell type, static per-instance lane data, motion
     from a travel uniform. Lanes restricted to the open half: lane angle in [0, pi] measured from the cut plane, lane
     radius `r <= R_L( z ) - r_cell` so no enlarged cell crosses the cut face or the wall.
  2. Narrowing: S1 C.7 already gives the kinematics (continuity `Q = pi R_L(s)^2 V(s)`; speed x 4 at half the
     diameter). For stateless motion use a "flow coordinate" `xi` that advances uniformly, mapped to the position `z` by
     a monotone function with `dz / dxi` proportional to `R_0^2 / R_L( z )^2`: analytic for a smooth bump, or a
     256-texel 1D lookup rebuilt only when the plaque state changes (the age dial). Lane radii scale with
     `R_L( z ) / R_0`.
  3. Swirl just beyond the narrowing and stopped flow beyond a blockage: a few CPU-moved hero instances on scripted
     loops (R3 rec 7), not the whole population. Blocked state: travel uniform for lanes beyond the clot held at 0.
  4. Wrap-around: cells enter and leave at the two cut ends of the segment; at model scale there is no fog to hide
     the pop, so fade by scale (shrink to 0 over the last few millimetres) or hide the ends under the stand's clamps.
  5. "True size" toggle: swap to a fine-grained red fluid (a scrolling procedural noise on the lumen surface material
     driven by the same travel uniform), one material uniform, no new population.
- Claim type: costs documented from r165 source; recipes are design inferences to be confirmed by E-R11-01 and E-R11-02.

### Q5 Magnifier lens in WebXR

- Answer: Of the two classic options, both conflict with standing project decisions: a live render-to-texture inset
  breaks PERF_BUDGET part C row 18 ("0 render-target switches inside a frame. Everything rendered to a texture is made
  before the VR button is enabled") and a stencil portal breaks row 9 (stencil buffer false; `src/render/renderer.js`
  creates the context with `stencil: false` and its header says "no stencil ... ever"). A third option fits
  both rules and is stereo-correct: a geometric "lens chamber", a short opaque cup behind a clear rim, in which a small
  true-scale cell population is drawn in the normal eye pass; the cup's walls hide everything outside the opening, so
  no mask is needed. Recommended: the lens chamber; fallback: a pre-rendered looping flipbook on a disc (no per-frame
  render target).
- Evidence:

| Option | How | Per-frame cost on a tile GPU | Stereo | Conflicts | Source |
|---|---|---|---|---|---|
| A. Live render-to-texture inset | Before the eye passes, `renderer.xr.enabled = false`, `setRenderTarget( rt )`, render the micro scene with its own camera into e.g. 512 x 512, restore, show `rt.texture` on a disc | One extra render pass and resolve (a render-target switch, the pattern Meta lists as costly on tilers, R3 Q9); 0.26 M pixels against 5.9 M eye pixels per frame (arithmetic: 512^2 = 262,144 vs 1680 x 1760 x 2 = 5,913,600) = about 4.4 % extra fill, plus the micro scene's draws once | Mono (flat picture in the lens; no depth) | PERF_BUDGET C row 18 | three.js `GPUComputationRenderer` pattern (R3 Q3, lines 389-406); forum report: portals by render target on desktop were "the biggest single performance bottleneck" in one engine (M1 MacBook, 144 -> 70 fps with one small portal; not a Quest measurement), https://discourse.threejs.org/t/advice-on-optimizing-portals/41589 |
| B. Stencil portal | Lens disc writes stencil; micro scene drawn with a stencil test in the same eye pass | No extra pass; micro scene drawn per eye (draws x 2) | Correct | Requires `stencil: true`, which turns the projection layer's depth into `DEPTH24_STENCIL8` (r165 `WebXRManager.js` about lines 316-320); PERF_BUDGET C.9-11; translucent objects in front of a stencil portal draw wrongly (forum) | r165 `WebXRManager.js`; r165 `WebGLRenderer.js` default `stencil = false` (line 69); forum above |
| C. Lens chamber (recommended) | An opaque cup (back and sides) behind a clear rim at the lens position; a small instanced cell population (tens to a few hundred, existing programs) moves inside the cup; `renderOrder` cup first | No extra pass, no resolve, no texture; triangles of the cup plus the micro population, per eye | Correct, with real parallax ("looking into a sample chamber") | None. The content is a miniature beside the model, not a projection of the pointed spot: the lens must say what it shows (label "true size at this spot") | Design inference; occluder variant with `colorWrite: false`, `depthWrite: true` and a lower `renderOrder` is a common three.js pattern (community guide https://salivity.github.io/three.js/article/create-invisible-occlusion-volumes-in-three-js ; a forum report of it failing with one glTF model https://discourse.threejs.org/t/writecolor-false-doesnt-work-with-some-gltf-models/43078) |
| D. Pre-rendered flipbook | Render N frames of the micro view at boot, before the VR button is enabled (row 18), into a texture array; play on a disc | One texture fetch per lens pixel; no pass | Mono | Memory: 24 frames of 256 x 256 RGBA8 = 6.0 MiB, 512 x 512 = 24 MiB (arithmetic, no mips); must fit PERF_BUDGET part E; one loop cannot show every model state (one flipbook per state multiplies memory) | PERF_BUDGET C row 18; R3 rec 5 |

- Comfort: magnified moving content in a lens is "fast content"; it must obey RC-05 / RC-06 (slow, sparse) and stop with
  Calm view. The lens chamber's parallax is a real 3D object and adds no vection beyond its own small area (opinion;
  device check).
- Claim type: rules and source lines documented; per-frame costs are arithmetic or opinion (no Quest measurement exists
  for any option); E-R11-03 measures C (and A only if the owner reopens rule C.18).

## Claims table

Verdicts from this agent's REFUTE pass (Appendix A). "Search extract" = only a search-engine summary of the page was
read; such claims cannot be Confirmed here.

| id | claim | source | fact-check verdict |
|---|---|---|---|
| CL-01 | NHLBI "Atherosclerosis diagram" is public domain and shows a lengthwise cut with matching rings | Commons API + image viewed, https://commons.wikimedia.org/wiki/File:Atherosclerosis_diagram.png (2026-12-05) | Confirmed |
| CL-02 | "Heart attack-NIH.gif" is public domain; shows a dead front-wall/apex area and a blocked branch with plaque and clot | Commons API + image viewed (2026-12-05) | Confirmed |
| CL-03 | Blausen 0257 is CC BY 3.0 and shows a half-pipe LAD cutaway with concentric "fatty deposits" | Commons API + image viewed (2026-12-05) | Confirmed |
| CL-04 | "Late complications of atherosclerosis" is CC BY-SA 4.0 (Npatchett), adapted from a US-government PD image, and shows stages and a superimposed thrombus | Commons API + image viewed (2026-12-05) | Confirmed |
| CL-05 | Servier Medical Art atheroma images are CC BY 4.0 | https://smart.servier.com/smart_image/atheroma-overview-mid-sagittal (2026-12-05) | Confirmed (licence line read); image content Unverifiable (not viewed) |
| CL-06 | Coronary layer shares 0.40 / 0.36 / 0.27, wall about 0.75 mm | FACTS F-033, F-031 (reviewed rows) | Confirmed as FACTS rows (not re-derived here) |
| CL-07 | Lumen preserved until the lesion fills about 40 % of the IEL area (Glagov 1987, 136 left main sections) | search extract of the abstract; PubMed blocked | Unverifiable here; consistent with FACTS F-085 |
| CL-08 | Epicardial fat lies mostly in the AV and interventricular grooves, around the coronaries, also over the RV free wall and LV apex | Iacobellis 2022; Bodenstab et al. 2024 (search extracts) | Unverifiable here (full texts blocked) |
| CL-09 | Thrombus at rupture: platelet head at the break, red tail downstream | ART_BIBLE D.11; R1 A-23 | Confirmed as project sources (not re-derived) |
| CL-10 | Dundee CAHID "Exterior heart - high detail" is CC BY-SA 4.0, 3,093,700 faces, 3 materials, 18 textures, partly BodyParts3D | Sketchfab API `/v3/models/85e5baac304c426887128a8beeef806e` (2026-12-05) | Confirmed |
| CL-11 | HRA `VH_M_Heart.glb` = 14 meshes, 164,119 triangles, 4,071,500 bytes, no coronary meshes; v1.2, v1.3 and the CDN v1.3 asset identical in counts | GLB JSON read from https://raw.githubusercontent.com/hubmapconsortium/ccf-releases/main/v1.2/models/VH_M_Heart.glb and https://cdn.humanatlas.io/digital-objects/ref-organ/heart-male/v1.3/assets/3d-vh-m-heart.glb ; GitHub contents API (2026-12-05) | Confirmed |
| CL-12 | HRA reference objects are CC BY 4.0 | https://hubmapconsortium.github.io/ccf/pages/ccf-3d-reference-library.html ; NIH 3D HRA entries (2026-12-05) | Confirmed |
| CL-13 | HRA `VH_F_Heart.glb` = 85,914 triangles, 1,745,284 bytes, no coronaries | GLB JSON (2026-12-05) | Confirmed |
| CL-14 | neshallads "Realistic Human Heart" is CC BY 4.0, 22,562 faces, 1 material, 4 textures, downloadable | Sketchfab API `/v3/models/3f8072336ce94d18b3d0d055a1ece089` (2026-12-05) | Confirmed; "coronaries not separate" is Unverifiable until downloaded (thumbnail suggests sculpted relief) |
| CL-15 | TinkerLane heart is CC BY 4.0, 20,370 faces | Sketchfab API (2026-12-05) | Confirmed |
| CL-16 | Z-Anatomy is CC BY-SA 4.0, BodyParts3D-derived, asks for the two credit lines quoted | https://github.com/Z-Anatomy/The-blend (2026-12-05) | Confirmed |
| CL-17 | BodyParts3D's current licence is CC BY 4.0 (updated 2025-02-27); older releases CC BY-SA 2.1 Japan | search extract of https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html (page did not load, 3 attempts) | Unverifiable here - read the page before relying on it |
| CL-18 | An adapted BY-SA mesh must be shared under BY-SA; a collection is not an adaptation | BY-SA 4.0 legal code (read); CC wiki (search extract) | Confirmed (legal code); wiki part Unverifiable here; not legal advice |
| CL-19 | No CC0 human heart on Sketchfab (search API, downloadable, license=cc0, q="human heart") and none on Smithsonian 3D | Sketchfab search API (empty result, 2026-12-05); Smithsonian search extract | Confirmed for that exact query only; Smithsonian Unverifiable |
| CL-20 | r165 skinning fetches 4 texels per bone matrix | r165 `skinning_pars_vertex.glsl.js` (2026-12-05) | Confirmed |
| CL-21 | r165 `Skeleton.update()` flags the bone texture for upload every frame | r165 `Skeleton.js` about lines 147-149 | Confirmed |
| CL-22 | r165 morph targets: one `getMorph` per non-zero target per vertex; morph texture built once per geometry and cached | r165 `morphtarget_vertex.glsl.js`, `WebGLMorphtargets.js` lines 22-107 | Confirmed |
| CL-23 | Normals of a deformation can be corrected with the Jacobian's inverse transpose in the vertex program | d'Eon, GPU Gems ch. 42 | Confirmed |
| CL-24 | Two hearts at 25 k triangles = 100 k per frame, far under the P100 600 k per-frame ceiling | arithmetic; PERF_BUDGET part A | Confirmed (arithmetic); headset cost Unverifiable until E-R11-02 |
| CL-25 | Healthy adults: GLS -21.5 %, GCS -22.2 %, radial 40.1 % (abstract) / 46.9 % (results), basal rotation -6.9, apical +13.0, twist 20.0 degrees (n = 247) | Kocabay et al. 2014, https://www.revespcardiol.org/en-normal-left-ventricular-mechanics-by-articulo-S1885585714000711 (2026-12-05) | Confirmed (page read; the radial-strain inconsistency is the paper's own) |
| CL-26 | MAPSE about 12-15 mm normal; 14.8 +/- 2.4 mm (20-39 y), 12.8 +/- 2.2 mm (40 y and over) | search extracts (Radiopaedia, PMC3305022, PMC10531139) | Unverifiable here (pages blocked) |
| CL-27 | LAD territory = AHA segments 1, 2, 7, 8, 13, 14, 17; 12 and 16 overlap with the LCx | review via search extract (PMC7860735 and others); Cerqueira 2002 not opened | Unverifiable here; widely repeated |
| CL-28 | LAD supplies about 50-60 % of the left ventricle; right dominance 60-70 % | StatPearls (search extracts) | Unverifiable here; sources differ on dominance |
| CL-29 | Healed infarct becomes a white / grey-white fibrous scar over weeks to months; explants show grey-white patches in septum and anterior wall | Columbia pathology lab page (read, quote confirmed); timing from search extracts | Confirmed (look); timing Unverifiable here and owned by FACTS FN-33 |
| CL-30 | Healed transmural anterior infarct can thin to a collagen band and form an aneurysm, usually after LAD occlusion | WebPath CV118 and related (search extract) | Unverifiable here |
| CL-31 | End-diastolic wall thickness under 6 mm (echo) or 5.5 mm (MRI) marks likely non-recovery / scar | search extracts (Relias, NEJM Journal Watch) | Unverifiable here |
| CL-32 | r165 `WebGLRenderer` defaults to `stencil = false`; with stencil the projection layer uses `DEPTH24_STENCIL8` | r165 `WebGLRenderer.js` line 69; `WebXRManager.js` about lines 316-320 | Confirmed |
| CL-33 | PERF_BUDGET forbids render-target switches inside a frame and stencil | `docs/agent/PERF_BUDGET.md` part C rows 9, 18; `src/render/renderer.js` header | Confirmed |
| CL-34 | A 512 x 512 inset adds about 4.4 % of the per-frame eye-buffer pixels | arithmetic | Confirmed (corrected from 9 %, Appendix A) |
| CL-35 | Render-target portals were the biggest bottleneck in one desktop engine (144 -> 70 fps, one portal) | three.js forum | Confirmed as a report; not a Quest measurement |

## Proposed experiments

| E-id | Hypothesis in one line | Budget | URL flag |
|---|---|---|---|
| E-R11-01 | Side by side at stand distance (seated eye height), H-3 as is, H-1 decimated to 25 k + normal bake, and a procedural body read as the same organ to the biomedical expert, and H-3 or the procedural body wins on cost | 1 day artist (offline Blender/gltf-transform; models in a gitignored folder until a licence row exists) | `?dev=heartlook` |
| E-R11-02 | Two hearts with the analytic beat shader (25 k each, territory mask, overlay on) cost under 0.5 ms GPU on the headset at 90 Hz | half a day + one headset run | `?dev=heartbeat&n=2` |
| E-R11-03 | The lens chamber (cup + 200 instanced cells) costs under 0.3 ms and is comfortable; mono render-to-texture measured only if the owner reopens row 18 | half a day + one headset run | `?dev=lens&mode=chamber|rtt` |

(Experiments are proposed only; they run after the owner chooses - D-004.)

## Proposed backlog items

| Title | Owner | P | Gate |
|---|---|---|---|
| Heart licence decision (CC BY only / accept BY-SA / procedural) | main session | P0 | user |
| Coronary tree as own tube geometry on the heart body (RCA, LM, LAD + diagonals + septal stubs, LCx + OM, PDA; right dominance) | cell-lookdev-artist | P0 | research:R11, bio |
| Cardiac-cycle driver uniform + territory-mask beat shader + overlay | hemodynamics-sim-engineer (driver), cell-lookdev-artist (material) | P0 | research:R11 |
| FACTS rows for Q2 magnitudes (GLS, radial, twist, MAPSE, LAD territory, scar look and thickness) | biomedical-content-expert | P0 | none |
| Lens chamber magnifier | xr-interaction-engineer + cell-lookdev-artist | P1 | device |

## Open questions / not found

- No thickness figure for the pericoronary fat around a mid LAD (searched: epicardial adipose tissue reviews; only
  distribution found).
- Normal ejection fraction and stroke volume were not read from a primary source (the ASE/EACVI 2015 PDF and the
  EHJ-CVI copy did not load); the biomedical expert's FACTS rows govern.
- Systole/diastole split of the cycle at 70 per minute: not researched here.
- Whether the HRA coronaries are in `3d-vh-m-blood-vasculature.glb` (18,047,792 bytes, over the fetch limit): not read.
- Whether H-1's vessels and H-3's coronaries are separate meshes: only downloading the files answers it (E-R11-01).
- Provenance of the CC0 NIH 3D entry 3DPX-022787 ("Biology Notes Online"): not traced.
- Blocked or timed out during this run (retry in a browser): PMC, PubMed, Europe PMC, Springer, the BodyParts3D
  licence and README pages, University of Minnesota atlas, MDPI, Radiopaedia, the ASE PDF.

## Assets and licences

| Asset | URL | Licence | Size / format | Intended use |
|---|---|---|---|---|
| H-3 Realistic Human Heart (neshallads) | https://sketchfab.com/3d-models/3f8072336ce94d18b3d0d055a1ece089 | CC BY 4.0 | 22,562 tris, 1 material, 4 textures | Candidate heart body (after bio review) |
| H-4 Human heart, realistic anatomical model (TinkerLane Studio) | https://sketchfab.com/3d-models/adb2c91ec8194b24b7ba431aa573a906 | CC BY 4.0 | 20,370 tris | Alternative body (clean topology) |
| H-1 Exterior heart - high detail (University of Dundee CAHID) | https://sketchfab.com/3d-models/85e5baac304c426887128a8beeef806e | CC BY-SA 4.0 (+ BodyParts3D credit) | 3,093,700 tris, 3 materials, 18 textures | Anatomy reference; shipped only if the owner accepts BY-SA |
| H-2 HRA Heart, Male (Visible Human) | https://raw.githubusercontent.com/hubmapconsortium/ccf-releases/main/v1.2/models/VH_M_Heart.glb | CC BY 4.0 | GLB 4.07 MB, 164,119 tris, untextured | Chamber proportions reference |
| H-10 BodyParts3D | https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html | CC BY 4.0 current (to re-read); older CC BY-SA 2.1 JP | OBJ per part | Coronary path reference for our own tubes |
| R-01 Atherosclerosis diagram (NHLBI) | https://commons.wikimedia.org/wiki/File:Atherosclerosis_diagram.png | Public domain | PNG 450 x 451 | Board: lengthwise + ring |
| R-02 Heart attack-NIH.gif | https://commons.wikimedia.org/wiki/File:Heart_attack-NIH.gif | Public domain | GIF 400 x 331 | Board: anterior infarct + blocked branch |
| R-03 Blausen 0257 CoronaryArtery Plaque | https://commons.wikimedia.org/wiki/File:Blausen_0257_CoronaryArtery_Plaque.png | CC BY 3.0 | PNG 940 x 661 | Board: composition (heart + half-pipe) |
| R-04 Late complications of atherosclerosis | https://commons.wikimedia.org/wiki/File:Late_complications_of_atherosclerosis.PNG | CC BY-SA 4.0 | PNG 2052 x 1464 | Board: model states incl. thrombus |
| R-05 Blausen 0463 HeartAttack | https://commons.wikimedia.org/wiki/File:Blausen_0463_HeartAttack.png | CC BY 3.0 | PNG 768 x 1024 | Board: LAD occlusion and anterior territory |
| R-06 Endo dysfunction Athero | https://commons.wikimedia.org/wiki/File:Endo_dysfunction_Athero.PNG | CC BY-SA 3.0 | PNG 2500 x 2425 | Board candidate (not viewed) |
| R-07 Coronary arteries.svg | https://commons.wikimedia.org/wiki/File:Coronary_arteries.svg | CC BY-SA 3.0 | SVG | Board: labelled tree |
| R-08 Servier atheroma series | https://smart.servier.com/smart_image/atheroma-overview-mid-sagittal | CC BY 4.0 | PNG / PPTX | Board candidates (not viewed) |
| R-09 OpenStax Coronary Blood Vessels | https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy | CC BY (figure line not read) | web figure | Board: labelled tree, front and back |

Links only; nothing was downloaded into the repository. Thumbnails and GLB headers were fetched into the tool cache
outside the repository to read counts and look.

## Review notes (domain agent)

None yet. Needed: biomedical-content-expert (Q1, Q2 and the anatomy of H-1/H-3), cell-lookdev-artist (Q3 choice, Q4
recipe), quest-render-engineer (Q4 budget, Q5).

## Appendix

### A. REFUTE pass (same agent, 2026-12-05)

Top claims attacked, with result:
1. "HRA heart has no coronaries" - tried to refute with the newer organ version on the HRA CDN (v1.3 asset): same 14
   meshes, same 164,119 triangles. Confirmed. The crosswalk CSV naming coronary nodes under the heart is a mapping, not
   geometry in this file.
2. "Dundee H-1 is BY-SA, 3.09 M" - re-read from the API: confirmed. The "low detail" variant reports MORE faces
   (4.69 M) than "high detail": recorded as an anomaly, not explained.
3. "neshallads H-3 is CC BY and 22.6 k" - confirmed from the API; downgraded "coronaries not separate" to
   Unverifiable (thumbnail only).
4. "Twist 20 degrees, GLS -21.5 %" - opened the Kocabay page: confirmed; found the paper's own radial-strain
   inconsistency (40.1 vs 46.9 %) and now report both.
5. "Lens inset adds about 9 % fill" - REFUTED by recomputation: 262,144 / 5,913,600 = 4.4 %. Text corrected (Q5 row A,
   CL-34).
6. "StatPearls NBK534790" - REFUTED: that id was never seen in any result; replaced by the two URLs actually returned
   (Q2 anatomy table).
7. "Flipbook can be baked at a covered fade" - REFUTED by PERF_BUDGET C row 18 ("made before the VR button is
   enabled"); text corrected.
8. "BodyParts3D is CC BY 4.0 now" - could not be confirmed (page unreachable three times); kept as Unverifiable and
   recommendation 1 says to re-read it before tracing.
9. Glagov 40 % - abstract not opened; kept as Unverifiable here and pointed at the reviewed FACTS row F-085.
