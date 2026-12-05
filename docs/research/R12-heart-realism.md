# R12 What makes a 3D heart look real   Status: fact-checked

Date: 2026-12-05   Agent: realism-researcher (T-007, D-029)   Fact-check: realism-researcher, REFUTE pass (Appendix A), 2026-12-05   Domain review: PENDING (biomedical-content-expert for Q2 anatomy, fat amount, vessel colours; cell-lookdev-artist and quest-render-engineer for Q3-Q4)

Builds on R11 (heart models, licences, beat technique: not repeated here) and ART_BIBLE K.3. Inputs read: AGENTS.md
realism bar, D-022, D-028, D-029, `docs/research/experiments/E-001-blender-heart.md`, the four E-001 evidence PNGs
(Blender heart = right / "R"), `src/bio/heart-model.js` fragment shader (lines 720-870). Images on the web were viewed
through the fetch tool's cache outside the repository; nothing was downloaded into the repository.

Questions:
- Q1 Reference board: real human hearts (anterior, left lateral, posterior; fresh, surgical, fixed), high-end models, top renders; what each shows that E-001 lacks.
- Q2 Visual spec: colours, fat lobules, coronary arteries vs veins, great vessels, specular / sheen, subsurface, micro-relief, fat drape, proportions.
- Q3 Top 10 differences between the E-001 Blender heart and the references, ranked, each with its fix.
- Q4 Quest 3S WebGL2 techniques inside one ShaderMaterial and about 2 x 1024^2 textures: high-poly bake pipeline in headless bpy, subsurface approximation, wet specular lobe, detail normal, what to avoid.

## Summary

- Real adult hearts are mostly covered in FAT: in 80 hearts the fat is thickest along the anterior IV groove (9.01 mm), RV margin (7.44 mm) and posterior groove (6.78 mm). E-001's thin cream speckle strips are its biggest gap.
- The living surface is "smooth and glistening": a water film (F0 about 0.02) over lobulated relief gives many small sharp highlights. E-001 has one broad satin lobe on smooth geometry, so it reads as clay or plastic.
- Real coronary arteries are pale and partly buried in fat; darker veins run beside them. E-001 has bright orange-red tubes on top and no veins (X-28).
- At the seat each heart is about 122 x 182 px. Realism there comes from fat masses and lobules (4-22 px), the highlight pattern, cavity darkening, colour variation and silhouette. Sub-1.5 px wrinkles only shimmer.
- Technique: make the high-poly from E-001's own SDF on a finer narrow-band grid (lobule field, fat draping over vessels, Cycles bump for wrinkles). Bake object-space normal, AO/cavity, albedo and masks into 2 textures. Shade with a two-lobe wet specular with specular AA and per-channel wrap. 0 new programs.
- Blocking: E.1 is already 8,832 B over with the E-001 GLB, so two 1024^2 maps need an owner / render decision.
- Confidence: anatomy and fat medium-high; colour targets are eye estimates (opinion); shading cost medium until E-002 runs on the headset.

## Recommendations

| # | Recommendation | Impact | Cost | Risk | Confidence | Based on |
|---|---|---|---|---|---|---|
| 1 | Make fat the main surface: thick lobulated groove fat (AV ring, both IV grooves, acute margin, vessel roots) and a patchy layer over the RV free wall and apex, built as a lobule field in the SDF (low poly carries the volume, the bake carries lobules); amount chosen by the owner and bio from three variants (Decision 1) | H | M | M (bio must accept the amount) | H (anatomy) / M (amount) | Q2.1, Q2.2; CL-01..CL-04 |
| 2 | Two-lobe wet specular in `Bio_HeartModel`: film lobe F0 0.02, GGX perceptual roughness 0.10-0.20 (fat 0.08-0.15) with geometric specular AA (Filament defaults variance 0.15, threshold 0.2), plus the existing broad base lobe (F0 0.028, roughness 0.45-0.6); roughness / gloss mask from the texture | H | L | M (twinkle on the beat: device check) | M | Q2.6, Q4.3; CL-07..CL-09, CL-20 |
| 3 | Baked maps from a procedural high-poly (E-002): object-space normal (no tangents), AO + cavity, albedo, masks; packed in 2 textures; the high-poly = E-001's SDF on a finer narrow-band grid + lobule field + fat drape over the vessels + Cycles bump nodes for wrinkles | H | M | M (bake time, determinism) | M | Q4.1, Q4.2; CL-12..CL-15 |
| 4 | Coronary arteries embedded: centreline 0.3-0.6 diameters below the local fat surface where fat lies, fat ridges on both flanks, contact AO; colour moved from TINT `#D24A3C` toward a desaturated red seen through the film, still findable (Decision 2) | H | M | M (findability, K.3.10) | M | Q2.3; CL-05, CL-06 |
| 5 | Albedo variation: low-frequency mottling of the muscle, darker and purpler atria and auricles, an orange-pink blend where fat is thin over muscle, darker pinker septa between lobules, a fine capillary web on the fat; no lighting baked in | M-H | L (in the bake) | L | M | Q2.1, Q2.5 |
| 6 | Silhouette cues in the low poly (bio to confirm): flat diaphragmatic surface, sharp acute (inferior) margin, rounded obtuse (left) margin, blunt LV apex, IV groove as a shallow fat-filled furrow, broad triangular right auricle over the aortic root, tubular hooked left auricle with notched edge | M | M | M (touches the shared radius function: slice constants, territory map) | M | Q2.8; CL-10, CL-11 |
| 7 | Per-channel wrap (red wraps farther than green and blue) plus a terminator tint for muscle; a thickness-driven warm glow at thin fat edges; no LUT texture | M | L | L | M | Q4.4; CL-16, CL-17 |
| 8 | Great vessels: cream-pink adventitia with a faint vasa vasorum web and fat tags at the roots; glossy below the pericardial reflection, satin-matte above; caps show the wall as an annulus (aorta wall about 1.5-2 mm true, 4.5-6 mm on the 3x model) with the flat cap inside (no open lumen) | M | L | L | M | Q2.4; CL-18, CL-19 |
| 9 | Texture plan: T1 = albedo sRGB + A linear gloss mask; T2 = object-space normal XY + Z sign folded / AO-cavity + thickness; 1024^2 baked at 2048^2 and downsampled; mipmaps on, anisotropy 2-4, Toksvig widening from the mip-shortened normal; no detail-normal texture (a procedural one fading with `fwidth` if lean-in views need it) | M | L | L | M | Q4.5, Q4.6; CL-21..CL-24 |
| 10 | Veins (Decision 3): anterior interventricular / great cardiac vein beside the LAD and circumflex, coronary sinus at the back, a few small veins; dark plum, never blue | M-H (realism) | M | M (a second vessel next to the LAD; F-010) | M | Q2.3; CL-05, CL-06 |

## Decisions needed from the owner

1. **How much fat.** (a) Lean (as now: K.3.2 "thin layer over the RV"). (b) Moderate, recommended: thick lobulated fat in the AV and IV grooves and at the vessel roots, patchy fat over the RV free wall and apex, LV lateral wall and part of the RV front showing muscle; about a third to a half of the front surface fat (opinion). (c) Real adult, as in the fresh donor hearts R-B2 / R-B3, where fat covers most of the front and muscle shows only in windows. Recommended: (b), with (c) on the sheet for comparison. Bio rules on the science (F-177 says the LAD lies in fat, partly covered).
2. **Coronary artery colour.** (a) Keep the teaching TINT `#D24A3C` on top (findable, not real). (b) Real: pale pink-tan and half hidden (real, hard to find). (c) Recommended: a desaturated red under the wet film, embedded in the fat with contact shadow, plus the cyan locator for the spot; check findability on the sheet at 122 x 182 px.
3. **Veins.** (a) Keep them omitted (X-28). (b) Add them in dark plum, never blue (F-010). Recommended: (b) as a sheet variant. Real hearts show the veins more clearly than the arteries, so a heart without veins is one of the "model" cues. Bio decides whether a vein beside the LAD confuses the lesson.
4. **Bytes (E.1).** Two 1024^2 maps cannot fit inside E.1 as it stands: 2,008,832 B with the E-001 GLB, already 8,832 B over 2,000,000. Dropping the stored normals frees about 86 kB, and the UV attribute adds about 43 kB. Options: (a) raise `headset_path_bytes` (PERF_BUDGET calls it a download-time hypothesis, and the R7 day-before precache removes the classroom cost), recommended with a measured file size; (b) 512^2 maps (about a quarter of the bytes; enough at the seat, see Q4.5); (c) bake only the normal + AO map and compute the albedo variation in the shader from vertex data. quest-render-engineer rules; the owner approves any raise.

## Findings per question

### Q1 Reference board (look-only; nothing downloaded into the repository)

- Answer: The board needs three kinds of picture. (1) Fresh or living hearts, which show the true colours, the fat masses and the wet highlights. (2) Fixed specimens and plastinates, which show proportions and auricle shapes but have false colour. (3) Renders and models, which show what other makers chose and where they are wrong. The two best open references are a CC0 autopsy heart on Wikimedia Commons (R-A1) and the Visible Heart Laboratories' fresh-donor 3D scans on Sketchfab (R-B2, R-B3; CC BY-NC, look only). The scans can be turned in the viewer to give the anterior, left lateral and posterior views.
- "Viewed" = this agent looked at the image; "read" = only the page text was read.

| id | Reference | Kind / view | What it shows that E-001 lacks | Licence (read where) | Link (accessed 2026-12-05) |
|---|---|---|---|---|---|
| R-A1 | "Human heart male adult autopsy" (Jebulon) | photo, adult, anterior or anterolateral (by this agent's reading; not labelled), on black; viewed | Fat covers most of the front as orange-yellow lobules (about 3-15 mm by eye); muscle shows only in grey-mauve windows; arteries appear as whitish lines, veins as dark thin lines beside them; many small sharp highlights | CC0 (Commons API) | https://commons.wikimedia.org/wiki/File:Human_heart_male_adult_autopsy.jpg |
| R-B2 | Visible Heart Laboratories, "Fresh Human Heart Organ Donation" (49-year-old donor), 500 k faces, textured scan | 3D scan, turn for any view; viewed (thumbnail) | Fresh colours: pale-to-saturated yellow lobulated fat over almost the whole front, with fine creases between lobules and red capillary threads; muscle only where fat is thin; the uploader says it shows "the natural colors of a fresh heart" (paraphrase) | CC BY-NC: LOOK ONLY (Sketchfab API) | https://sketchfab.com/3d-models/5a155b24cc79436c8996c7249e585d6f |
| R-B3 | VHL "Fresh Human Heart Donation #622" (27-year-old donor), 400 k faces | 3D scan; viewed (thumbnail, anterior-left) | Even a young heart: fat in the AV and IV grooves and over the RV; the LV lateral wall is a mauve-brown muscle window; the IV groove is a shallow fat-filled furrow, not a ditch | CC BY-NC: LOOK ONLY (API) | https://sketchfab.com/3d-models/b6e15c4e95714a44ada711db1fd0612c |
| R-B4 | VHL Sketchfab collection: perfusion-fixed hearts (598, 0603, ventricular 0580) | 3D scans; read (API list) | Shape and groove geometry of real hearts (fixed tissue colour: do not take) | CC BY-NC: LOOK ONLY | https://sketchfab.com/VisibleHeartLabs |
| R-A2 | Off-pump bypass operation photo (Dr Redoy Ranjan) | living heart in the chest; viewed | The living surface: cream-yellow fat with a dense web of fine red vessels and a very wet film with dozens of pin-point highlights. Gore: surface reference only, never shown to students | CC BY-SA 4.0: LOOK ONLY | https://commons.wikimedia.org/wiki/File:MY_1st_OPCABG_(Coronary_Artery_Bypas_Surgery).png |
| R-A3 | NIH "Coronary artery bypass surgery Image 657B-PH" | operation, distant; viewed | Living fat colour in situ (yellow-orange); too distant for surface detail | Public domain (Commons API) | https://commons.wikimedia.org/wiki/File:Coronary_artery_bypass_surgery_Image_657B-PH.jpg |
| R-C1 | Bassett Collection 119-1, "Anterior surface of heart, epicardium intact" (young woman) | stereo photo, anterior; read | Labels "fat covering coronary sulcus" and the anterior IV artery "covered by fat"; the description stresses abundant epicardial fat | CC BY-SA 4.0: LOOK ONLY (page) | https://lane.stanford.edu/biomed-resources/bassett/bassettView.html?bn=119-1 |
| R-C2 | Bassett 119-2 (anterior, epicardium removed) and 119-4 (left side: circumflex, great cardiac vein, left auricle) | stereo photos; read | How the artery and the great cardiac vein lie together in the grooves (left lateral view) | CC BY-SA 4.0: LOOK ONLY | https://lane.stanford.edu/biomed-resources/bassett/bassettView.html?bn=119-2 ; ...?bn=119-4 |
| R-C3 | Utah WebPath CV001, normal heart exterior | photo; read | Text: "smooth and glistening" epicardium, "usual" fat, LAD from the aortic root to the apex | not stated on the page: LOOK ONLY | https://webpath.med.utah.edu/CVHTML/CV001.html |
| R-C4 | University of Minnesota Atlas of Human Cardiac Anatomy, External Images (anterior, posterior, left and right margin) | photos; read | Standard four external views of real hearts | "All rights reserved": LOOK ONLY | https://www.vhlab.umn.edu/atlas/external-images/index.shtml |
| R-D1 | apatho 1805, normal heart of a 7-month-old, fixed, in a jar (anterior and posterior files) | photo; viewed | Proportions and auricle forms: a broad right auricle wrapping the aortic root, a pulmonary trunk wider than the RV outflow; fixed tissue is uniformly yellow-tan (do NOT take the colour); infant heart, little fat | CC BY-SA 4.0: LOOK ONLY | https://commons.wikimedia.org/wiki/File:Macro_C%C5%93ur_normal_55-o.apatho-1805a-coeur.jpg ; ...1805p-coeur.jpg |
| R-D2 | Anatomist90, "Coronary arteries 1" and "Heart, aorta and pulmonary artery" (embalmed cadaver) | photos; viewed | The vessel ROOTS: aorta and pulmonary trunk cut ends show a thin wall; the arteries lie in fat. Also the look to AVOID: grey cadaver tissue | CC BY-SA 3.0: LOOK ONLY | https://commons.wikimedia.org/wiki/File:Coronary_arteries_1.jpg ; https://commons.wikimedia.org/wiki/File:Heart,_aorta_and_pulmonary_artery.jpg |
| R-D3 | von Hagens Plastination, "Heart: External structure" | plastinate product page; read | Text: "Epicardial fat removed" to show the arteries. Plastinates are de-fatted, which is why they look like the lean teaching heart | commercial: LOOK ONLY | https://vonhagens-plastination.com/products/silicone-plastinates-hp/heart-external-structure |
| R-D4 | VHL plastination method | method page; read | Fat is removed because it "does not plastinate well"; arteries "typically injected with red latex", veins with blue. This explains the red/blue convention of models (it comes from the preparation, not from life) | All rights reserved: LOOK ONLY | https://www.vhlab.umn.edu/atlas/methodologies/plastination/index.shtml |
| R-E1 | University of Dundee CAHID "Exterior heart - high detail" (= R11 H-1) | 3D model; viewed (thumbnail) | Fat as a mottled layer mixed with muscle across the whole front (not just strips); veins beside every artery; a large, wrinkled right auricle. Wrong: blue veins, saturated red arteries, plastic gloss | CC BY-SA: LOOK ONLY (D-022) | https://sketchfab.com/3d-models/85e5baac304c426887128a8beeef806e |
| R-E2 | neshallads "Realistic Human Heart" (= R11 H-3) | game-style render; viewed (thumbnail) | Wet gloss with small highlights, dark cavities, red value variation, vessels as dark sunken lines. Wrong: blood-red saturation, pinkish-grey "fat" only at the base, anatomy unreviewed | CC BY 4.0 (API) | https://sketchfab.com/3d-models/3f8072336ce94d18b3d0d055a1ece089 |
| R-E3 | Siemens Healthineers, cinematic rendering of CT data | concept; read | Photoreal path-traced lighting of real anatomy; a surgeon quoted: images "look just like what you see later in the operation" | commercial: LOOK ONLY | https://www.siemens-healthineers.com/perspectives/mso-from-movies-to-medicine.html |

- Best five for the side-by-side sheet: R-A1 (CC0, anterior), R-B3 and R-B2 (fresh; turn in the viewer for left lateral and posterior), R-A2 (surface wetness, cropped to the surface when viewed), R-D1 (proportion and auricles).
- Claim type: licences documented (Commons API, Sketchfab API, pages); descriptions are this agent's reading (opinion).

### Q2 Visual spec

All colour values below are DESIGN TARGETS estimated by eye from the viewed references, not instrument
measurements. Camera white balance is unknown and no colorimetric data for living human myocardium or epicardial fat
was found (Open questions). Linear values are the sRGB transfer function applied by this agent (arithmetic).
E-002 should calibrate them by sampling 20 patches per structure from R-A1 / R-B2 / R-B3, working in a scratch folder
outside the repository.

#### Q2.1 Colour ranges (lit albedo targets)

| Structure | Now (ART K.3.3) | Target range sRGB | Linear (R, G, B) | Notes |
|---|---|---|---|---|
| Ventricular muscle under the visceral pericardium | `#8E3A2F` (0.271, 0.042, 0.028) | `#7C2F2B` .. `#9C4436` | (0.202, 0.028, 0.024) .. (0.333, 0.058, 0.037) | Living red-brown (pathology texts say red-brown / tan-brown to red, CL-31). Add low-frequency mottling of +/- 8 % in value and a slight violet shift in shadow. Fresh ex-vivo hearts look mauve-grey (R-A1, R-B3): that is post-mortem, do not take it |
| Atria and auricles | `#7E3329` | `#6A2730` .. `#7E3329` | (0.144, 0.020, 0.030) .. (0.209, 0.033, 0.022) | Thin wall: darker, more purple, more translucent than the ventricles (opinion) |
| Epicardial fat, lobule centres | Groove Fat `#E6CF96` (0.791, 0.624, 0.305) | `#D9B25E` .. `#EBCB7E` | (0.694, 0.445, 0.112) .. (0.831, 0.597, 0.209) | Today's fat has too much blue: B/R is 0.39 linear, the target is 0.16-0.25. That is why it reads as cream paint, not fat |
| Fat septa between lobules, thin fat edges over muscle | none | `#C08A5A` (septa); thin edge = mix of fat and muscle by thickness | (0.527, 0.254, 0.102) | Thin edges go orange-pink because the muscle shows through (R-A1, R-B2) |
| Capillary web on fat | none | thin red threads `#B04A3A`, 0.3-0.6 mm true | - | R-A2, R-B2 (fine red vessels on the fat). In the albedo only |
| Coronary artery (real, living) | Coronary Paint `#D24A3C` (TINT X-28) | real: `#D9B3A3` pale pink-tan; teaching variant: desaturated red under the film | (0.694, 0.451, 0.366) | R-A1: the arteries are whitish lines; ART keeps a tint for findability (Decision 2) |
| Cardiac veins (if adopted) | not drawn | `#4A2238` .. `#5E2A3E` dark plum | (0.069, 0.016, 0.040) .. | Never blue (F-010). R-A1 shows them blue-grey-purple, because thin wall + dark blood under yellow light reads bluish. Bio rules the hue limit |
| Great vessel adventitia | Great Vessel `#D6B8A4` | `#D8C2AE` with a faint pink web | (0.687, 0.540, 0.423) | Today's colour is close; it lacks variation, the web and the fat tags |
| Vessel cap | Model Cap `#BFB8AC` | unchanged inside; annulus 4.5-6 mm one step darker | - | Shows wall thickness (Q2.4) |

#### Q2.2 Epicardial fat: where, how thick, how lobulated

- Where: in the AV and IV grooves, around the coronary arteries, over the RV free wall and the apex; total fat is
  about equal over the two ventricles even though the LV is heavier (R11 Q2, CL-08 there; plus the review extract
  CL-03 here).
- How thick: across 80 human hearts measured at 51 points round the ventricles, the thickest layers lie along the
  anterior interventricular groove (9.01 +/- 0.50 mm), the posterior interventricular groove (6.78 +/- 0.50 mm) and the
  RV margin (7.44 +/- 0.57 mm). The authors write that healthy hearts "typically present with significant adipose
  tissue layers" over the ventricles (Brigham, Mattson, Iaizzo, J Cardiovasc Transl Res 2024, abstract,
  https://www.springermedicine.com/ventricular-epicardial-adipose-distribution-on-human-hearts-3-di/26986128).
  On the 3x model this is 27 mm, 20 mm and 22 mm: much thicker than E-001's fat, which barely rises off the muscle.
- Lobule size: no published size for human epicardial fat lobules was found (searched; the only 3D lobule study
  found is in mouse subcutaneous fat, CL-04). From R-A1, assuming an adult heart about 12 cm long (F-177): most lobules
  are 5-10 mm across, with 3-5 mm lobules near the vessels and up to about 15 mm on the RV front (measured by eye by this
  agent; low confidence). On the 3x model: 9-45 mm, which is 4-22 px at the seat. Shape: domed, polygonal, packed,
  separated by shallow creases (septa) about 0.5-1 mm deep true (opinion). Larger lobules over the RV front,
  smaller and tighter along the vessels and at the edges.
- Fat drape over vessels (from R-A1, R-B3, R-C1 labels; opinion on the geometry): the artery lies IN the groove fat.
  Where fat is thick, the artery is invisible or shows only as a soft ridge. Where fat is moderate, the fat rises on
  both flanks of the artery, forming a channel with the vessel half to two thirds sunk. Where fat thins out (the
  distal LAD near the apex, diagonals over the LV), the artery lies on the muscle with a small fat rim. The fat edge
  never stops along a straight line: it breaks up into isolated lobules and islands, and becomes translucent where thin.

#### Q2.3 Coronary arteries vs veins on the surface

- Arteries: pale (whitish to pink-tan) in specimens (R-A1); the LAD lies in the anterior IV groove covered by fat
  (R-C1 label "covered by fat"). Outer LAD diameter about 4.5 mm true (K.3.1).
- Veins: the anterior interventricular vein runs in the anterior groove with the LAD and continues as the great
  cardiac vein in the left AV groove beside the circumflex. The coronary sinus lies in the AV groove on the
  diaphragmatic (back) surface (VHL coronary venous tutorial, read,
  https://www.vhlab.umn.edu/atlas/coronary-system-tutorial/coronary-venous-anatomy.shtml). The same page says there are
  "at least twice as many veins as arteries" in the myocardium. Search extracts (not opened) say the vein lies
  SUPERFICIAL to the LAD in about 60-70 % of people (CL-06, Unverifiable here). The veins look dark because a thin wall
  covers dark blood (R-A1, viewed).
- Implication: in the real look, the darker, superficial veins are often more visible than the arteries. A heart that
  shows bright arteries and no veins reads as a model (Decision 3).

#### Q2.4 Great vessels

- Ascending aorta wall: median 1.46 mm (women) and 1.56 mm (men) by MRI in a population study; about 2 mm in an
  imaging review (search extracts, CL-18, Unverifiable here). Pulmonary trunk wall thickness in humans: not found
  (thinner than the aorta per general anatomy; opinion). Normal main pulmonary artery width: under about 27-29 mm.
  The pulmonary artery to aorta diameter ratio is normally under 1; above 1 suggests raised pressure (search extracts,
  CL-19).
- Look: the adventitia is cream-pink with fine vessels (R-D2 shows a web of small vessels on the pulmonary trunk).
  Fat tags and the groove fat collar sit at the roots. The proximal aorta is covered by serous pericardium up to its
  reflection (Bassett label "ascending aorta (covered by serous pericardium)", search extract, CL-26). So the
  first few cm are glossy like the heart, and above that the surface is satin-matte.
- On our capped model: show the wall as an annulus on each cap (4.5-6 mm wide on the aorta at 3x, thinner on the
  pulmonary trunk and veins). The flat cap stays (K.3.1: no open lumen).

#### Q2.5 Micro-relief

- Lobule domes and creases on fat (Q2.2): the dominant relief, mid-frequency, visible at the seat.
- Shallow undulation of the muscle under the film, and the IV groove as a soft furrow (R-B3).
- Fine wrinkles: on the auricles (thin wall, crenated or notched edge), at the AV groove where atrium meets ventricle,
  and at the vessel roots. About 0.5-2 mm true (opinion), so 1.5-6 mm on the model and about 0.7-3 px at the seat.
  Mostly sub-pixel: put them in the normal map and let the mips average them away. Never as a tiling texture
  (shimmer, Q4.6).
- No striation: the visceral pericardium hides the fibres (R11 Q2; K.3.3; the WebPath text "smooth and glistening",
  CL-07).

#### Q2.6 Specular and sheen of the visceral pericardium

- The outer surface is a thin serous layer with a fluid film: "smooth and glistening" (WebPath CV001, read, CL-07).
  The living surface in R-A2 shows dozens of pin-point highlights: a low-roughness film over a bumpy (lobulated)
  surface. The highlights are small because the relief breaks the reflection into pieces, not because the material
  is mirror-like (opinion grounded in R-A2, R-A1).
- Reflectance: water F0 = 2 % (IOR 1.33) and skin F0 = 2.8 % (IOR 1.4) (Filament material table, read, CL-08). A
  clear-coat model usually assumes F0 4 % (IOR 1.5, polyurethane) with a GGX lobe and a cheap Kelemen visibility term
  (same document, CL-09). For a wet tissue film use F0 0.02, not 0.04.
- Proposed ranges (GGX perceptual roughness; opinion, to tune on the sheet and the headset):

| Surface | Film lobe (F0 0.02) | Base lobe (F0 0.028) | Comment |
|---|---|---|---|
| Ventricular muscle | 0.12-0.20 | 0.45-0.60 | film strength 0.7-1.0 |
| Fat | 0.08-0.15 | 0.40-0.50 | domed lobules give the many-highlight look |
| Auricles / atria | 0.15-0.22 | 0.50-0.60 | wrinkles break the highlight |
| Coronary arteries / veins | as the surface around them | 0.40-0.50 | |
| Great vessels below / above the reflection | 0.15 / none | 0.45 / 0.60-0.70 | adventitia above the reflection is satin |
| Scar (K.3.3) | as muscle | 0.50 | keeps the sheen (bio A-8) |
| Caps | none | 0.80 | matte |

- Today's shader (heart-model.js line 849): `pow( max( dot( R, L ), 0 ), 22.0 )`, a Phong lobe. Using
  `power = 2 / alpha^2 - 2` for Blinn-Phong (Karis 2013, CL-20), and the usual Phong-to-Blinn factor of about 4
  (opinion), this is alpha about 0.15, perceptual roughness about 0.39. That is one broad lobe, so the surface reads
  satin.

#### Q2.7 Subsurface look

- Reduced scattering at 500 nm in the Jacques 2013 compilation: "heart wall" 14.6 /cm (Alexandrakis 2005), "heart"
  8.3 /cm (Yi and Backman 2012), mean fatty tissue 18.4 /cm, mean skin 46.0 /cm (OMLC tables, read, CL-16). So light
  travels about 0.7-1.2 mm in myocardium and about 0.5 mm in fat before its direction is randomised, against about
  0.2 mm in skin. Heart tissue is 2-5 times "softer" than skin, and the 3x model triples the distance again (arithmetic).
  Caveat: the species of the two heart rows was not checked; absorption by myoglobin, which keeps green and blue short,
  is not in these tables.
- Look consequences: a red bleed at the light-to-shadow edge of the muscle, and soft shadow edges. Thin fat edges and
  lobule rims glow warm. The thin-walled auricles are darker and translucent at their edges. At the seat, 1 mm true
  is 3 mm on the model, about 1.5 px, so the effect shows as COLOUR at the terminator, not as blur (arithmetic).

#### Q2.8 Proportions and forms that sell "real" (bio to confirm before any geometry change)

- Front (sternocostal) surface: right atrium, about two thirds right ventricle, about one third left ventricle
  (Kenhub, search extract, CL-11). The acute margin is the sharp lower border (angle under 90 degrees) and mainly the
  RV, with the acute marginal artery along it. The obtuse margin is the rounded left border formed by the LV.
  The diaphragmatic surface is flat (CL-11).
- Auricles: in humans the free part of the right appendage is "usually triangular" and the left "generally tubular"
  (VHL comparative anatomy, read, CL-10). The left appendage varies a lot: chicken-wing, cactus, windsock and
  cauliflower shapes, with prevalences that differ between studies (search extracts, CL-10b). In R-D1 the right
  auricle is a broad flap wrapping the aortic root, much larger than E-001's small round lump.
- Apex: blunt, formed by the LV (K.3.2). The IV groove is a shallow, fat-filled furrow, not a cut (R-B3).
- Asymmetry: real hearts are irregular (local bulges, asymmetric fat, a slightly twisted IV groove). A perfectly
  smooth radius function reads as "made" (opinion).

### Q3 Top 10 differences between E-001 (look_R, look_pair, look_sheet) and the references, ranked by how much each sells realism at the seat

| Rank | Difference (E-001 vs references) | Why it matters | Fix (technique) |
|---|---|---|---|
| 1 | Fat: thin, flat, cream speckle strips with ragged flecks on an otherwise all-muscle heart. References: thick (7-9 mm true), lobulated, saturated yellow masses over the grooves, the RV and the apex | Fat-vs-muscle colour masses are what the eye reads first at 122 x 182 px | Lobule field (metaball-like smooth union of 3-15 mm true ellipsoids, Poisson-placed in the fat mask) in the SDF; the low poly carries the fat volume, the bake carries the lobules; fat colour B/R from 0.39 to 0.16-0.25; amount = Decision 1 |
| 2 | Specular: one broad satin lobe on smooth geometry (clay or plastic). References: wet film, many small highlights broken by relief | "Wet" is the single strongest "living tissue" cue (R-A2) | Two-lobe specular (film F0 0.02, roughness 0.10-0.20, geometric specular AA) over the baked normal map; gloss mask |
| 3 | No surface relief: perfectly smooth muscle, fat and vessels | Without relief, highlights and AO cannot break up | Object-space normal map + AO/cavity baked from the high-poly (Q4.1-Q4.2) |
| 4 | Coronary arteries: saturated orange-red perfect tubes lying ON the muscle, equally bright everywhere, no veins | Real arteries are pale and buried; the bright tree reads as "painted model" | Sink 0.3-0.6 diameters into the fat with flanking fat ridges and contact AO; colour under the film (Decision 2); optional veins (Decision 3) |
| 5 | Flat colour: one muscle value, one fat value | Real tissue varies (mottling, thin-fat blends, darker atria, capillary web) | Albedo bake from procedural high-poly materials (noise, Voronoi, thickness blends) |
| 6 | Silhouette: smooth egg-like ventricles; no flat diaphragmatic surface, no sharp acute margin; IV groove barely there | Silhouette and big forms read before any texture | SDF changes to the radius function: flatten the bottom, sharpen the acute margin, furrow the IV groove (bio review; the shared radius function feeds the slice and territory constants, so the scene owner must re-check them) |
| 7 | Auricles: small dark round lumps sitting on the ventricle | A broad triangular right auricle over the aortic root and a hooked tubular left auricle are classic recognition cues | Re-model in the SDF; add wrinkles and a notched edge in the high-poly; darker, more purple albedo; translucent edge |
| 8 | Great vessels: smooth, uniform pale tubes; a hard "sleeve" border at the base | Pale smooth tubes read as plastic pipes | Adventitia albedo (web, fat tags), roughness change at the pericardial reflection, fat collar fillet at the roots, wall annulus on the caps |
| 9 | Hard material borders everywhere (fat edge, vessel band, vessel-to-muscle) | Real transitions are soft (thin fat goes translucent, fat drapes) | Thickness mask from the SDF: blend fat to muscle by thickness, and use it for wrap and gloss |
| 10 | Lighting response: one grey wrap 0.35 on every band, no terminator colour | Muscle looks like painted clay; fat like matte paper | Per-channel wrap (muscle about R 0.5, G 0.25, B 0.2; fat about 0.4 / 0.35 / 0.25; opinion) + terminator tint + thickness glow (Q4.4) |

- Not differences: chirality, the coronary tree course and the states (E-001 passes them); no striations (correct).

### Q4 Quest-feasible techniques (one `Bio_HeartModel` program, at most about 2 x 1024^2)

#### Q4.1 Building the high-poly procedurally in headless Blender

- Route A (recommended): extend E-001's own numpy SDF. The same field (same seed, same ventricles, same coronary
  paths) is evaluated on a finer narrow-band grid: find the surface cells on the existing 2.5 mm grid, then
  re-evaluate only those cells at 0.5-1.0 mm (model units). Add, as SDF terms:
  (1) the fat lobule field: `fat = smin_k( ellipsoid_i )` over Poisson-disk centres in the fat mask, radius 1.5-7.5 mm
  true (x3), small blend `k` so creases stay between lobules;
  (2) the drape: the artery SDF unioned under the fat with the centreline at 0.3-0.6 diameters below the fat surface,
  and a ridge term `+h * exp( -d^2 / w^2 )` on both flanks;
  (3) the thickness: store `fat_sdf - muscle_sdf` per vertex for the masks.
  Surface nets as in E-001 produce the mesh. A rough size, by arithmetic: about 0.29 m^2 of model surface
  (heart about 0.21 m^2 at 3x plus vessels) gives about 290 k quads at a 1.0 mm grid and about 1.2 M quads at 0.5 mm
  (millions of triangles, as D-029 asks). A dense 0.5 mm grid over the box would be about 263 M voxels, which is why
  the narrow band is needed.
  Why route A: low and high come from one field, so the bake cage is trivial, the territory weights and slice
  constants stay valid, and the build stays deterministic (E-001 is bit-identical across runs).
- Route B (Blender-native, if route A is too slow): E-001 mesh -> Remesh modifier in Voxel mode ("uses an OpenVDB to
  generate a new manifold mesh", manual, read) -> Multires subdivide 2-3 levels -> Displace modifiers with procedural
  textures masked by vertex groups (fat lobules from a Voronoi texture using F2-F1, which gives a dome per cell and a
  crease at the borders; low-frequency noise for undulation) -> apply. Metaballs for fat are an equivalent
  alternative (convert to mesh, voxel-remesh-union with the body). Caveats: the legacy texture types used by the
  Displace modifier, and the exact bpy signatures in Blender 5.3, were not verified (docs.blender.org returned 403 to
  this agent). Geometry Nodes (Voronoi "Distance to Edge" + Set Position) is the fallback.
- Sub-voxel detail (wrinkles on the auricles and the AV groove, the capillary web): do not model it. Put Cycles
  Bump nodes (noise / wave / Voronoi) in the HIGH-poly material. A Blender bug thread reports that bakes to the
  active object now include bumps (developer.blender.org T40101, search extract, CL-13): verify with a 10-minute
  test bake.

#### Q4.2 Baking in Cycles, background mode

- Setup (manual, read: https://projects.blender.org/blender/blender-manual/raw/branch/main/manual/render/cycles/baking.rst):
  bake types Normal, Ambient Occlusion, Diffuse (Color pass only, for albedo: Direct and Indirect off, so no
  lighting is baked into the albedo) and Emit (to bake any custom mask written into an emission shader). With
  Selected to Active, "rays are cast from the low-poly object inwards towards the high-poly". Use Extrusion /
  Max Ray Distance, or a Cage object, which must have the low-poly's topology. Normal Space Object or Tangent; Swizzle
  per channel; Margin type Extend or Adjacent Faces, size in px; the target is the active Image Texture node ("Materials
  without one get no bake", a common cause of empty bakes).
- Values (opinion, grounded in route A's bounded deviation): the high deviates from the low by the lobule and relief
  amplitude only (about +/- 3-9 mm on the model). Use cage extrusion of about 1.5 x the largest outward deviation
  (10-15 mm on the 3x model) and max ray distance of about 2 x the extrusion (20-30 mm). Keep it below the narrowest gap
  between separate parts (auricle to aorta, about 2-4 cm), or rays hit the wrong surface. Tune with the error check
  below.
- Normal space: OBJECT space is recommended. E-001's GLB is written by our script without a TANGENT attribute.
  three.js falls back to screen-space-derivative tangents, which do not match Blender's MikkTSpace and give seams
  (three.js forum and issue, search extract, CL-14). An object-space map needs no tangent. The shader rotates the
  sampled normal by the same twist it already applies to vertex normals (K.3.5): compute the twist angle per fragment
  from a rest-pose varying (one sin and one cos). The heart has unique UVs (no mirroring, no tiling), which is the case
  object-space maps need. Fallback: tangent space plus a TANGENT attribute written by the script from Blender's
  MikkTSpace (`Mesh.calc_tangents`, name not verified here), about 43 kB quantized.
- Sampling and size: bake at 2048^2, then downsample 2:1 to 1024^2 in numpy (clean anti-aliasing, better mips).
  Normal: 4-16 samples (anti-aliasing only). AO: 128-256 samples, distance about 30-60 mm on the model (grooves, not
  the whole heart; opinion). Margin about 16 px at 1024 (Adjacent Faces), and UV islands at least 16-32 px apart, so
  padding survives to mip level 3-4 (arithmetic: N px at level 0 = N / 2^k at level k).
- UVs: few islands, with seams on the back (posterior groove), under the auricles and on the cap rims; no seam across
  the front view. Smart UV Project is the quick start; marked seams + Unwrap are better (opinion).
- Determinism: CPU Cycles with a fixed seed and the same thread count is expected to repeat (not verified). E-002
  should hash two runs, as E-001 did.
- Blender 5.0 notes (search extract, CL-15): baking from multires to a non-zero level was fixed, and bakes now target
  only the selected and active image. A script must set the active Image Texture node per material.

#### Q4.3 Wet specular lobe (clearcoat-like) and specular anti-aliasing

- Film lobe: GGX D with the Kelemen visibility `1 / ( 4 * LdotH^2 )` and Schlick Fresnel with F0 0.02. This is the
  Filament clear-coat recipe with water's F0 (CL-09). Base lobe: today's broad lobe, retuned to F0 0.028. Energy:
  scale the base by `( 1 - Fc )`, as the clear-coat model does (opinion; a few ALU).
- Environment: the film reflects the room's two-colour sky/ground term. Add one analytic "window" lobe (the key
  light as a small soft area light) so the wet highlights have a shape. No environment map is needed (opinion; K.3.4
  forbids a rim light, not a reflection).
- Geometric specular AA: widen the roughness from the screen-space change of the normal. In Filament's
  implementation (Tokuyoshi and Kaplanyan 2019, I3D, search extract) `variance = sigma^2 * ( dot(dNdx,dNdx) +
  dot(dNdy,dNdy) )`, `kernel = min( 2 * variance, threshold )`, `alpha^2 = clamp( alpha^2 + kernel, 0, 1 )`, with
  defaults variance 0.15 and threshold 0.2 (Filament materials guide, read, CL-21). About 10 ALU, no texture.
- Toksvig: three.js `generateMipmap` averages the stored normals, so lower mips hold SHORTER normals. Read the length
  before normalising and widen the roughness with the Toksvig factor (Toksvig 2004/2005,
  https://developer.download.nvidia.com/whitepapers/2006/Mipmapping_Normal_Maps.pdf, read via search extract, CL-22).
  This turns mip-averaged relief into a wider highlight instead of a sparkle.

#### Q4.4 Cheap subsurface: wrap per channel, no LUT

- Wrap lighting `max( 0, ( N.L + w ) / ( 1 + w ) )` and a red "scatter" tint near the terminator built from two
  smoothsteps (Green, GPU Gems ch. 16, read, CL-17). Use a per-channel `w`, vec3 instead of today's scalar 0.35:
  muscle about (0.5, 0.25, 0.2); fat about (0.4, 0.35, 0.25); auricles a little more (opinion, tuned on the sheet;
  supported by Q2.7's longer red path).
- Pre-integrated skin (Penner and Borshukov, GPU Pro 2, 2011) needs a curvature x N.L lookup texture (secondary
  sources, CL-23). That is a third texture, so it is not recommended here. The per-channel wrap plus terminator tint
  gives most of the look at the seat size (opinion).
- Thickness glow: from the baked fat-thickness mask, `colour += albedo * tint * ( 1 - thickness ) * wrapBack`, where
  `wrapBack` is a soft back-light term. Only on fat edges and auricle rims (opinion).

#### Q4.5 Texture budget and packing (2 textures, one program)

- Texel density (arithmetic): with about 0.29 m^2 of model surface and about 70 % UV use, a 1024^2 map gives a texel
  of about 0.63 mm on the model. At 1.80 m one pixel covers 2.07 mm (K.3.1), so about 3.3 texels per pixel (mip about
  1.7). A 1024^2 map stays sharp down to about 0.55 m viewing distance; 512^2 (about 1.26 mm per texel) is enough at the
  seat and blurs inside about 1.1 m.
- Packing (opinion): T1 = sRGB albedo in RGB, with a LINEAR gloss / roughness mask in A (in an sRGB8_ALPHA8 texture
  the alpha is stored linear). T2 = linear: normal X, Y in RG, AO x cavity in B, fat thickness / SSS mask in A; normal Z
  = `sign * sqrt( 1 - x^2 - y^2 )`, with the sign packed in the low bit of B or taken from the vertex normal's side.
  Data in A must never be 0 where RGB matters (browsers may premultiply on decode); decode without colour-space
  conversion and without an ICC profile in the files.
- GPU memory (PERF_BUDGET E.4 rule: 1024^2 RGBA8 with mips = 5.33 MiB): 10.67 MiB for two maps, shared by both hearts.
  The margin on the 96 MiB ceiling is 11.2 MiB (PERF_BUDGET line 1043); a 512^2 normal map would cost 1.33 MiB. Render
  rules.
- Download (E.1): see Decision 4. File sizes are NOT known until E-002 writes them (lossy WebP or JPEG for T1;
  lossless or high-quality WebP for T2). Quest Browser "uses the Chromium rendering engine" (Meta browser specs,
  read, CL-24), so WebP decodes through the normal image path (opinion; check on the device).
- Shader cost (arithmetic): the heart covers about 122 x 182 px per eye at the seat, so about 22 k fragments x 2 hearts
  x 2 eyes = about 89 k fragments for 2 fetches and about 40-60 ALU each. That is small next to the full eye buffer.
  Headset check E-002.
- Attributes: add `uv` (unsigned short normalized, KHR_mesh_quantization): 10,697 vertices x 4 B = about 43 kB raw
  (more after UV seams split vertices).

#### Q4.6 What to avoid

- A tiling detail-normal texture: fine wrinkles at about 1 px at the seat only shimmer when the heart beats. If
  lean-in views need micro detail, use an analytic procedural normal faded out by `fwidth( uvDetail )` (0 fetches).
- A negative mip bias or `LinearFilter` without mipmaps on any map; anisotropy above 4 (the heart is rarely seen at
  grazing angles; the device maximum is unknown, CL-27).
- Medium precision for UV and normal math: a Quest 3 Browser user on r165 reported blocky texture artifacts that
  went away only with `highp` floats and samplers (three.js forum, 2025-12-08, read, CL-25). Keep `highp` in this
  program.
- Lighting baked into the albedo (Diffuse Direct / Indirect on): it breaks under the beat, the twist and the room light.
- Double occlusion: the baked AO replaces the per-vertex `aBand.y` AO in the textured path; do not multiply both.
- Highlights sharper than the AA can hold: on the beat, a film roughness under about 0.08 on 2-3 px lobules will
  crawl (opinion; device check). Specular AA first, then raise the roughness floor if the headset still twinkles.
- MSAA does not fix specular (shader) aliasing; only the roughness widening above does (opinion, standard practice).
- Seams on the front view; UV islands closer than about 16 px; tangent-space maps without matching tangents.
- Cadaver cues: grey-brown muscle, blood staining on the vessels (R-B2 shows it on the aorta), cut pericardial tatters
  (K.3.1, K.3.10).

## Claims table

Verdicts from the REFUTE pass (Appendix A). "Search extract" = only a search-engine summary was read.

| id | claim | source | fact-check verdict |
|---|---|---|---|
| CL-01 | 80 human hearts: thickest epicardial fat along the anterior IV groove 9.01 +/- 0.50 mm, posterior 6.78 +/- 0.50 mm, RV margin 7.44 +/- 0.57 mm; 51 reference points | Brigham, Mattson, Iaizzo 2024, abstract, https://www.springermedicine.com/ventricular-epicardial-adipose-distribution-on-human-hearts-3-di/26986128 (2026-12-05) | Confirmed (abstract read; full text paywalled; method of measurement not read) |
| CL-02 | Healthy human hearts "typically present with significant adipose tissue layers" over the ventricles | same | Confirmed (abstract) |
| CL-03 | Fat abounds on the RV free wall, some at the LV apex; total fat similar over both ventricles | review via search extract (Iacobellis lineage; R11 CL-08) | Unverifiable here; consistent with CL-01 and R-A1, R-B3 |
| CL-04 | No published human epicardial fat lobule size found; the 3D lobule study found is mouse subcutaneous fat (subunits under 0.04 to over 8 mm^3) | Dichamp et al., Sci Rep 2019, https://pmc.ncbi.nlm.nih.gov/articles/PMC6491608 (read) | Confirmed (species mouse) - so our 3-15 mm is an eye estimate from R-A1 (low confidence) |
| CL-05 | Anterior IV vein runs with the LAD, continues as the great cardiac vein in the left AV groove; coronary sinus in the posterior AV groove; at least twice as many veins as arteries | VHL coronary venous tutorial (read) | Confirmed |
| CL-06 | The vein is superficial to the LAD in about 60-70 % of people (deep in about 20-37 %) | search extracts (PMC10433094 figure legend, other) | Unverifiable here (page blocked); sources disagree on the split |
| CL-07 | Normal epicardium "smooth and glistening" | Utah WebPath CV001 (read) | Confirmed |
| CL-08 | F0: water 2 % (IOR 1.33), skin 2.8 % (IOR 1.4); no real material under 2 % | Filament PBR document, https://google.github.io/filament/Filament.md.html (read) | Confirmed |
| CL-09 | Clear coat: IOR 1.5 -> F0 0.04, GGX, Kelemen visibility, Schlick Fresnel | same | Confirmed; REFUTE: 0.04 is wrong for a water film -> the text uses 0.02 |
| CL-10 | Human right appendage free part "usually triangular", left "generally tubular" | VHL comparative anatomy, https://www.vhlab.umn.edu/atlas/comparative-anatomy-tutorial/atria.shtml (read) | Confirmed |
| CL-10b | LAA shapes chicken-wing / cactus / windsock / cauliflower, prevalence differs by study (e.g. 48 / 30 / 19 / 3 % in Di Biase 2012) | search extracts | Unverifiable here |
| CL-11 | Sternocostal surface = RA, about 2/3 RV, 1/3 LV; acute margin sharp lower border mainly RV; obtuse margin rounded left (LV); diaphragmatic surface | Kenhub, Wikipedia via search extract | Unverifiable here; sources disagree on where the obtuse margin sits (STS chapter) |
| CL-12 | Cycles bake: Selected to Active casts rays inwards from the low poly; cage must match low-poly topology; Max Ray Distance only without cage; margin Extend / Adjacent Faces; target = active Image Texture node | Blender manual source (rst, read) | Confirmed |
| CL-13 | Bakes to the active object include procedural bump | developer.blender.org T40101 (search extract) | Unverifiable - test bake required |
| CL-14 | three.js without tangents uses screen-space derivatives, which differ from MikkTSpace; seams with Blender-baked tangent maps | three.js forum / issue (search extract) | Unverifiable here; mechanism consistent with r165 `normal_fragment_maps` (not re-read) |
| CL-15 | Blender 5.0: multires bake fixes; bakes target only selected and active images | search extract of the 5.0 release notes (page 403) | Unverifiable |
| CL-16 | Reduced scattering at 500 nm: heart wall 14.6 /cm, heart 8.3 /cm, fatty mean 18.4 /cm, skin mean 46.0 /cm | Jacques 2013 tables, https://omlc.org/news/dec14/Jacques_PMB2013/index.html (CSV read) | Confirmed (values); species of the heart rows not checked |
| CL-17 | Wrap formula and red terminator scatter tint | Green, GPU Gems ch. 16, https://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-16-real-time-approximations-subsurface-scattering (read) | Confirmed |
| CL-18 | Ascending aortic wall median 1.46 mm (F) / 1.56 mm (M) by MRI; about 2 mm per a review | search extracts (Springer 10.1007/s00330-014-3188-8 behind login; ctisus) | Unverifiable here |
| CL-19 | Normal main pulmonary artery width under about 27-29 mm; PA:Ao ratio normally under 1 | search extracts (Radiopaedia, PMC4298979) | Unverifiable here |
| CL-20 | Blinn-Phong power = 2 / alpha^2 - 2 | Karis 2013, http://graphicrants.blogspot.com/2013/08/specular-brdf-reference.html (read) | Confirmed; the Phong-to-Blinn factor 4 is opinion |
| CL-21 | Filament specular AA defaults: variance 0.15, threshold 0.2; disabled by default | https://google.github.io/filament/main/materials.html (read) | Confirmed; the formula is from slides via search extract |
| CL-22 | Toksvig: the length of a mip-averaged normal encodes the variance and can widen the lobe | NVIDIA whitepaper (search extract; PDF not opened) | Unverifiable here; widely used |
| CL-23 | Pre-integrated skin needs a curvature x N.L lookup | secondary write-ups (search extract) | Unverifiable here |
| CL-24 | Quest Browser "uses the Chromium rendering engine" | https://developers.meta.com/horizon/documentation/web/browser-specs/ (read) | Confirmed |
| CL-25 | Quest 3 Browser: blocky texture artifacts in r165 fixed by highp float and sampler | https://discourse.threejs.org/t/texture-artifacts-only-in-meta-quest-3-browser/88506 (read) | Confirmed as one user report |
| CL-26 | Ascending aorta covered by serous pericardium up to the reflection | Bassett 118-7 label (search extract); StatPearls wording conflicts | Unverifiable here; bio to confirm |
| CL-27 | Quest 3S maximum anisotropy | not found | Unverifiable - device query (`MAX_TEXTURE_MAX_ANISOTROPY_EXT`) |
| CL-28 | Plastinated hearts are de-fatted; arteries typically injected red, veins blue | VHL plastination method (read); von Hagens product page (read) | Confirmed |
| CL-29 | E-001 + font subset puts E.1 at 2,008,832 B against 2,000,000 B | `docs/research/experiments/E-001-blender-heart.md` (read) | Confirmed (project document) |
| CL-30 | 1024^2 RGBA8 with mips = 5.33 MiB | `docs/agent/PERF_BUDGET.md` line 1026 (read) | Confirmed |
| CL-31 | Normal myocardium described as "tan-brown to red" (PathologyOutlines) and "red-brown" (UCLA grossing template) | search extracts; https://www.pathologyoutlines.com/topic/hearthistology.html returned 429 to this agent | Unverifiable here; wording consistent across several teaching sources |

## Proposed experiments

E-002 is already decided (D-029); R12 proposes its variants and checks rather than a new experiment.

| E-id | Hypothesis in one line | Budget | URL flag |
|---|---|---|---|
| E-002 (variants) | Fat amount (a / b / c of Decision 1) x coronary look (Decision 2) x veins on / off, same bake pipeline: variant (b) + embedded arteries reads as a real heart to art and bio on the sheet next to R-A1, R-B3, R-D1, at seat size and close-up | 1 bake per fat variant (Blender, minutes each); sheet captures | `?dev=u01-heart-ab&fat=a|b|c&veins=0|1` (proposal) |
| E-002 (shading toggles) | Two-lobe wet specular + spec AA + Toksvig + per-channel wrap beats the current single lobe at the seat, without twinkle on the beat | 0 new programs; shader toggles by uniform | `&film=0|1&wrap3=0|1&saa=0|1` (proposal); device check for twinkle and fps |
| E-002 (bytes) | 512^2 vs 1024^2 maps: no visible difference at the seat; 1024 visible only on lean-in | file sizes measured | `&tex=512|1024` (proposal) |

## Proposed backlog items

| Title | Owner | P | Gate |
|---|---|---|---|
| E-002 high-poly route A (narrow-band SDF, lobule field, fat drape, bump nodes) + bake + packing in `tools/blender/heart.py` | cell-lookdev-artist | P1 | user (D-029 approved) |
| `Bio_HeartModel` textured path: object-space normal with twist rotation, two-lobe specular with spec AA and Toksvig, per-channel wrap, thickness glow | cell-lookdev-artist + quest-render-engineer | P1 | research:R12; device |
| E.1 ruling for the heart maps (raise, 512^2, or albedo-in-shader) | quest-render-engineer | P1 | user |
| Bio rulings: fat amount, artery colour, veins (hue limit), proportion changes (acute margin, auricles), pericardial reflection on the aorta | biomedical-content-expert | P1 | research:R12 |
| Colour calibration: sample 20 patches per structure from R-A1 / R-B2 / R-B3 in a scratch folder; replace the eye estimates of Q2.1 | cell-lookdev-artist | P2 | none |
| Device checks: twinkle of the wet highlights on the beat at the seat; max anisotropy query; texture decode of WebP on Quest Browser | qa-verifier (queue in DEVICE_CHECKS) | P1 | device |

## Open questions / not found

- No instrument colour values (sRGB, L*a*b* or reflectance spectra) were found for living human myocardium or epicardial
  fat in the visible range (searched meat-science and tissue-optics literature; the near-infrared fat-vs-muscle
  studies do not help). Q2.1 targets are eye estimates.
- No human epicardial fat lobule size was found; 3-15 mm is this agent's estimate from one photo with an assumed scale.
- Pulmonary trunk wall thickness (human, normal): not found.
- Share of the heart surface covered by fat: not found (only thicknesses, CL-01).
- Whether the great cardiac vein lies over or under the LAD: sources differ (CL-06).
- Blender 5.3 API details (`bpy.ops.object.bake` arguments, legacy textures for Displace, `Mesh.calc_tangents`) could
  not be read (docs.blender.org 403); the E-002 script must confirm by running.
- Quest 3S maximum anisotropy and real map file sizes: unknown until measured.

## Assets and licences

No asset is proposed for download or shipping. Every reference is look-only; the one CC0 photo (R-A1) could legally be
shipped, but nothing is planned to be.

| Asset | URL | Licence | Size / format | Intended use |
|---|---|---|---|---|
| R-A1 adult autopsy heart (Jebulon) | https://commons.wikimedia.org/wiki/File:Human_heart_male_adult_autopsy.jpg | CC0 | 1988 x 2304 JPEG | look-only reference, sheet comparison |
| R-A2 OPCABG photo | https://commons.wikimedia.org/wiki/File:MY_1st_OPCABG_(Coronary_Artery_Bypas_Surgery).png | CC BY-SA 4.0 | PNG | look-only (surface wetness) |
| R-A3 NIH bypass photo 657B | https://commons.wikimedia.org/wiki/File:Coronary_artery_bypass_surgery_Image_657B-PH.jpg | Public domain | JPEG | look-only |
| R-B2 / R-B3 / R-B4 VHL scans | https://sketchfab.com/3d-models/5a155b24cc79436c8996c7249e585d6f ; .../b6e15c4e95714a44ada711db1fd0612c ; https://sketchfab.com/VisibleHeartLabs | CC BY-NC | 3D, 400-500 k faces | look-only (NC: never downloaded or shipped) |
| R-C1 / R-C2 Bassett 119-1, 119-2, 119-4 | https://lane.stanford.edu/biomed-resources/bassett/bassettView.html?bn=119-1 | CC BY-SA 4.0 | stereo photos | look-only |
| R-C3 WebPath CV001 | https://webpath.med.utah.edu/CVHTML/CV001.html | not stated | photo | look-only |
| R-C4 VHL atlas external images | https://www.vhlab.umn.edu/atlas/external-images/index.shtml | All rights reserved | photos | look-only |
| R-D1 apatho 1805a / 1805p | https://commons.wikimedia.org/wiki/File:Macro_C%C5%93ur_normal_55-o.apatho-1805a-coeur.jpg | CC BY-SA 4.0 | JPEG | look-only (proportions) |
| R-D2 Anatomist90 photos | https://commons.wikimedia.org/wiki/File:Coronary_arteries_1.jpg | CC BY-SA 3.0 | JPEG | look-only (vessel roots; avoid-look) |
| R-D3 / R-D4 plastination pages | see Q1 | commercial / all rights reserved | web pages | text only |
| R-E1 Dundee CAHID heart | https://sketchfab.com/3d-models/85e5baac304c426887128a8beeef806e | CC BY-SA | 3D | look-only (D-022) |
| R-E2 neshallads heart | https://sketchfab.com/3d-models/3f8072336ce94d18b3d0d055a1ece089 | CC BY 4.0 | 3D | look-only (R11 fallback candidate) |

## Review notes (domain agent)

None yet.

## Appendix

### A. REFUTE pass (2026-12-05)

1. "Real hearts are mostly fat." Attack: R-A1 and R-B2 might be obese or elderly outliers. Check: R-B3 is a
   27-year-old donor with no cardiac history and still shows fat in all grooves and over the RV; CL-01 / CL-02 across 80
   hearts. Verdict: the statement holds for typical adult hearts. The AMOUNT varies widely between people, which is
   why it is a decision (Decision 1). Text kept, with "varies" stated.
2. "Use a clearcoat lobe." Attack: the standard clearcoat F0 0.04 is polyurethane, not water. Corrected: F0 0.02 for
   the film (CL-08, CL-09).
3. "Fresh specimen colour = target colour." Attack: ex-vivo hearts are unperfused and deoxygenated (mauve-grey muscle
   in R-A1, R-B3), and fixed ones are yellow-tan (R-D1). Corrected: muscle targets follow the living red-brown of the
   pathology wording (CL-31: "tan-brown to red", "red-brown", search extracts) and K.3.3. Fat colour and
   distribution follow fresh specimens and the operation photo, where fat colour is similar living and fresh (R-A2 vs
   R-B2; opinion).
4. "Lobules are 5-10 mm." Attack: no source. Check: no human source found (CL-04). Marked as an eye estimate with low
   confidence.
5. "Veins are superficial to the arteries." Attack: sources disagree (60-70 % vs 61 / 37 %). Corrected to "often",
   Unverifiable (CL-06).
6. "Two 1024^2 maps fit the budget." Attack: E.1 arithmetic (CL-29). Refuted for E.1 as it stands -> Decision 4.
   For memory, it fits inside the margin only barely (CL-30), so render rules.
7. "The heart-wall scattering numbers are human." Attack: Alexandrakis 2005 worked in small animals (by title; not
   opened). Corrected to "species not checked". The conclusion (tissue scatters over a longer path than skin, so a
   stronger wrap is reasonable) rests on order of magnitude only.
8. "Object-space normal maps are fine with the beat." Attack: object-space normals are wrong under deformation.
   Check: the deformation is a twist (a rotation, exact) plus small radial and axial terms (K.3.5 already ignores them
   for vertex normals). So rotating the sampled normal by the twist matches today's vertex-normal treatment. Kept,
   confidence M.

### B. Arithmetic

- Heart surface: ellipsoid 12 x 8 x 6 cm (semi-axes 6, 4, 3 cm), Knud Thomsen approximation with p = 1.6:
  `4 pi ( ( (ab)^p + (ac)^p + (bc)^p ) / 3 )^(1/p)` = about 231 cm^2 true; x9 at 3x = 0.208 m^2; plus vessels and
  auricles about 40 % (estimate) = about 0.29 m^2.
- Texels: 1024^2 x 0.70 / 0.29 m^2 = about 2.53 M texels / m^2 -> about 0.63 mm per texel; 2.07 / 0.63 = 3.3 texels per
  pixel at 1.80 m.
- Seat size: 8 x 12 degrees (K.3.1) x 15.2 px / degree (UI_RULES measured) = about 122 x 182 px per eye.
- sRGB -> linear: `( ( c / 255 + 0.055 ) / 1.055 )^2.4` for c / 255 above 0.04045.
