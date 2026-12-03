# GLOSSARY (owner: biomedical-content-expert)

Status: DRAFT for GATE 1 - written 2026-12-03 from R6 (fact-checked); not approved by a human teacher or physician.
Task: T-004 step 2a. Target: grade 9 (objective Б9.2и, «Биологи IX» section 2.4.2; BACKLOG Q-29).

One approved Mongolian term per concept. Student-facing text may only use terms from the Approved column.

Rules
- Prefer the term the approved grade 8-9 biology textbooks use; record the textbook and page.
- Give the English and, where it exists, the Latin / international term.
- "Avoid" lists synonyms and loan words that must not appear in the app (to keep one term per concept).
- New term on screen: at most one per panel (docs/agent/UI_RULES.md).

How to read the table
- The glossary governs TERMS (names of structures, processes, instruments, units, interface commands). Ordinary words of a
  sentence are free, as long as a grade 9 student knows them.
- Status is exactly one of:
  - `textbook` - printed in official grade 7-9 material, spelled as there.
  - `textbook-11` - printed in the official grade 11 textbook; a "higher-grade term": usable only as a second, marked
    extension label after the grade 9 word (BACKLOG Q-32).
  - `PROVISIONAL-human` - no school source, or the sources conflict. The Approved cell holds this agent's PROPOSAL; the
    Source cell names what was seen, the alternatives and what the human reviewer decides. Such a word may be used in
    SCRIPT.md today only with the mark `[PROVISIONAL G-xxx]` next to it, so that it can be found and replaced.
  - `descriptive` - no single term exists; the Approved cell holds a short wording built from textbook words. Where one
    everyday word outside the pages read was unavoidable, the Source cell names it.
- Source abbreviations (all as recorded in docs/research/R6-curriculum-fit.md, fact-checked 2026-12-03; nothing here was
  read again by this agent): Bio IX = «Биологи IX» (3rd edition, 2019); Bio VIII = «Биологи VIII» (3rd edition, 2019);
  Bio XI = «Биологи XI» (3rd edition, 2019; grade 11); Health IX = «Эрүүл мэнд IX» (2019); AB = assessment-criteria book
  2021; PRG = national programme 2019. "Intermed" = a private hospital's patient leaflet, "ikon" = a news item citing the
  Ministry of Health (both: clinical usage, NOT an official term source; URLs in R6, Q4).
  R6b = the sibling project's research report `../VRbioMicroscopeDev/docs/research/R6-curriculum-fit.md` (status
  "reviewed", microscope terms from the grade 6-11 textbooks); it is used ONLY for the instrument words in group 9.
- A dash in "Avoid" means: no variant is known. Quoted textbook phrases are citations of single terms, never passages to copy.
- The first-use explanations (draft student-facing text) are in the section "First-use explanations" below the table.

| ID | Concept (EN) | Latin / international | Approved Mongolian term | Avoid | Source (textbook, page) | Grade level of the source | Status |
|---|---|---|---|---|---|---|---|
| | **1. Blood and cells** | | | | | | |
| G-001 | blood | sanguis | «цус» | - | Bio IX pp. 57-58 | 7-9 | textbook |
| G-002 | plasma | plasma sanguinis | «сийвэн» (full form «цусны сийвэн») | «плазм», «плазма» | Bio IX pp. 57, 58, 62 | 7-9 | textbook |
| G-003 | cell | cellula | «эс» | - | Bio IX pp. 55, 58 | 7-9 | textbook |
| G-004 | blood cells (as a group) | - | «цусны эс» (plural «цусны эсүүд») | «дүрст элемент» (table heading on Bio IX p. 58; too technical for a label) | Bio IX p. 55 («цусны үндсэн эсүүд»); AB p. 44 | 7-9 | textbook |
| G-005 | red blood cell | erythrocytus | «улаан эс» (full form «цусны улаан эс») | «эритроцит» as the main label (grade 11 word, Bio XI p. 91); Latin-letter «RBC» | Bio IX pp. 58-59 (figure 2.4.3.1) | 7-9 | textbook |
| G-006 | white blood cell | leucocytus | «цагаан эс» (full form «цусны цагаан эс») | «лейкоцит» as the main label (grade 11 word, Bio XI pp. 91, 117); Latin-letter «WBC» | Bio IX pp. 58, 61 | 7-9 | textbook |
| G-007 | platelet | thrombocytus | «ялтас»; «тромбоцит» once, in brackets, at first use | «тромбоцит» as the main label; «ялтас эс» (AB p. 45); «цусны бүлэгнэлтийн эс» and «бүлэгнүүлэх фактор» (Bio IX p. 55 - a platelet is a cell fragment, not a clotting factor) | Bio IX pp. 58, 62 (figure 2.4.3.6); «тромбоцитууд» p. 55 | 7-9 | textbook |
| G-008 | biconcave disc (shape of the red cell) | - | «хүнхэр диск» | - | Bio IX pp. 58, 59 | 7-9 | textbook |
| G-009 | nucleus of a cell | nucleus | «бөөм» (without a nucleus: «бөөмгүй») | «цөм» for the cell nucleus | Bio IX p. 58 | 7-9 | textbook |
| G-010 | haemoglobin | haemoglobinum | «гемоглобин» | «карбоксигемоглобин» for the carbon-dioxide form (printed so in Bio IX pp. 57, 59; a FACTS matter, not to be copied) | Bio IX pp. 57-59 | 7-9 | textbook |
| G-011 | oxygen | oxygenium | «хүчилтөрөгч» | the chemical symbol in running text | Bio IX pp. 52, 57 | 7-9 | textbook |
| G-012 | phagocyte | phagocytus | «фагоцит» | «залгиур эс» as the main label (grade 11 synonym, Bio XI pp. 116-117) | Bio IX pp. 57, 61 | 7-9 | textbook |
| G-013 | phagocytosis; to engulf | phagocytosis | «фагоцитоз»; plain verb «залгих» | - | Bio IX pp. 57, 58, 61 | 7-9 | textbook |
| G-014 | lymphocyte | lymphocytus | «лимфоцит» | - | Bio IX pp. 57, 61 | 7-9 | textbook |
| G-015 | neutrophil | granulocytus neutrophilicus | «нейтрофил» (higher-grade term: extension label only) | - | Bio XI pp. 116-117 | 11 | textbook-11 |
| G-016 | monocyte | monocytus | «моноцит» (higher-grade term: extension label only) | - | Bio XI pp. 116-117 | 11 | textbook-11 |
| G-017 | macrophage | macrophagus | «макрофаг» (higher-grade term: extension label only) | - | Bio XI pp. 116-117 (figure 10.1.2) | 11 | textbook-11 |
| G-018 | foam cell | foam cell | «өөх залгисан макрофаг»; before «макрофаг» has been introduced: «өөх залгисан цагаан эс» | any one-word name (none was seen in a source; none may be coined) | Built from «өөх» (Bio IX p. 55), «залгиж» (Bio IX pp. 58, 61), «цагаан эс» (Bio IX p. 55), «макрофаг» (Bio XI p. 117) | none | descriptive |
| G-019 | activated platelet | - | PROPOSAL: «идэвхжсэн ялтас» (verb «идэвхжих») | - | Bio IX p. 63 (figure 2.4.3.7) prints the verb as «идэвхижнэ»; the proposal is the dictionary spelling of the same verb. Reviewer decides: textbook spelling or dictionary spelling (question 10) | 7-9 | PROVISIONAL-human |
| G-020 | thin projections of an activated platelet | pseudopodia, filopodia | PROPOSAL: «нарийн сэртэн» | «псевдопод», «филопод» | No school source. Alternative: «хуурамч хөл» (the school word for the false feet of an amoeba, as far as this agent knows - not checked in a textbook). Reviewer decides which (question 13) | none | PROVISIONAL-human |
| | **2. Vessels and wall** | | | | | | |
| G-021 | blood vessel | vas sanguineum | «судас» (full form «цусны судас») | - | Bio IX pp. 55, 62 | 7-9 | textbook |
| G-022 | artery | arteria | «артери» (full form «артерийн судас») | «артер» (3 times, Bio VIII only); «тараагуур судас» as a label (native synonym, Bio VIII pp. 40, 42) | Bio VIII pp. 40, 42, 43; Bio IX pp. 50, 53-55; PRG and AB (Б8.2ж) | 7-9 | textbook |
| G-023 | vein | vena | «вен» (full form «венийн судас») | «хураагуур судас» as a label (native synonym, Bio VIII p. 42) | Bio VIII p. 40; AB (Б8.2ж) | 7-9 | textbook |
| G-024 | capillary | vas capillare | «хялгасан судас» | «капилляр» | Bio VIII p. 40; AB (Б8.2ж) | 7-9 | textbook |
| G-025 | aorta | aorta | «гол судас»; «аорт» once, in brackets, at first use | «гол аорт», «гол артерийн судас» (variants on Bio VIII p. 37) | Bio IX p. 54; Bio VIII pp. 37, 40, 43 | 7-9 | textbook |
| G-026 | coronary artery | arteria coronaria | «титэм судас» (first use: «зүрхний титэм судас») | «артерийн титэм судас» (Bio IX p. 53); «коронар судас» | Bio IX pp. 52-54; AB (Б9.2и) | 7-9 | textbook |
| G-027 | left coronary artery | arteria coronaria sinistra | «зүүн титэм судас» | - | Bio IX p. 53 (right, left and left circumflex are named there) | 7-9 | textbook |
| G-028 | left anterior descending artery (the lesson's artery, Q-13) | ramus interventricularis anterior (LAD) | PROPOSAL: «зүүн титэм судасны урд салаа» | Latin-letter «LAD»; any transliteration | No school source: Bio IX p. 53 does not name this branch. The proposal follows the Latin name (anterior branch) and uses plain words. Reviewer (physician) decides: accept, or give the name used in Mongolian hospitals (question 7) | none | PROVISIONAL-human |
| G-029 | artery at the wrist (radial artery) | arteria radialis | «бугуйн артери» | Latin name; any transliteration | Built from Bio IX p. 50 («бугуйдаа байгаа артерийн судасны цохилохыг»): the same artery where the pulse is counted | none | descriptive |
| G-030 | vessel wall | paries vasis | «судасны хана» | - | Bio VIII p. 42; Bio IX p. 55 | 7-9 | textbook |
| G-031 | outer layer of the wall | tunica externa (adventitia) | «гадна давхраа» | «адвентици» | Bio VIII p. 42 (table) | 7-9 | textbook |
| G-032 | middle layer of the wall | tunica media | «дунд давхраа» | «меди» | Bio VIII p. 42 (table) | 7-9 | textbook |
| G-033 | inner layer of the wall | tunica intima | «дотор давхраа» | «дотоод давхарга» (figure 2.8.3 label), «дотоод давхраа» (Bio XI p. 87), «судасны дотор хана» (Health IX p. 48), «интима» | Bio VIII p. 42 (table and text) | 7-9 | textbook |
| G-034 | endothelium (the single sheet of flat cells that lines the vessel) | endothelium | PROPOSAL: «дотор давхрааны эс» (the cells); the lining as a whole stays «дотор давхраа» (G-033) | «эндотел», «эндотелийн эс» until a human confirms them (not seen in any opened source) | No named layer in any textbook read. Built from «дотор давхраа» (Bio VIII p. 42) + «эс»; supported by «нэг эгнээ хавтгай эсээс бүтсэн» (Bio XI p. 87, capillary wall). Alternatives: «дотор давхрааны хучуур эс»; the international word in brackets. Reviewer decides (question 2; note N-2) | none | PROVISIONAL-human |
| G-035 | smooth muscle | textus muscularis levis | «гөлгөр булчин» | - | Bio VIII p. 42 | 7-9 | textbook |
| G-036 | connective tissue | textus connectivus | «холбогч эд» | - | Bio VIII p. 42 | 7-9 | textbook |
| G-037 | lumen | lumen | «люмен» | «судасны суваг» (Bio XI p. 85), «хөндий» (means the vena cava in «хөндий вен») | Bio VIII p. 42 (figure 2.8.3) | 7-9 | textbook |
| G-038 | surface (of the wall, of a wound) | - | «гадаргуу» | - | Bio IX pp. 62-63 | 7-9 | textbook |
| G-039 | branch, branch point | ramus, bifurcatio | PROPOSAL: «салаа» (verb «салаалах»; branch point: «судас салаалсан газар») | «бифуркаци» | Everyday word; not on a textbook page read. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-040 | valve | valva | «хавхлаг» | «хавхлага» (Bio XI pp. 87-88), «хавхалга» (AB pp. 35, 45) | Bio IX pp. 43, 44, 53, 56; Bio VIII p. 42 | 7-9 | textbook |
| | **3. Heart** | | | | | | |
| G-041 | heart | cor | «зүрх» | - | Bio IX p. 52 | 7-9 | textbook |
| G-042 | heart muscle | myocardium | «зүрхний булчин» | «миокард»; «булчинлаг хана» as a synonym (it means the muscular wall of a chamber, Bio IX p. 44) | Bio IX pp. 48, 55; Health IX p. 48 | 7-9 | textbook |
| G-043 | ventricle | ventriculus cordis | «ховдол» (left: «зүүн ховдол») | - | Bio IX p. 44; Bio VIII p. 40 | 7-9 | textbook |
| G-044 | atrium | atrium cordis | «тосгуур» | - | Bio IX p. 44; Bio VIII pp. 36-37 | 7-9 | textbook |
| G-045 | heartbeat | - | «зүрхний цохилт» | - | Bio IX pp. 46, 50 | 7-9 | textbook |
| G-046 | pulse | pulsus | «судасны цохилт» | «пульс» | Bio IX p. 50; AB (Б7.2е) | 7-9 | textbook |
| G-047 | cardiac cycle | - | «зүрхний мөчлөг» | - | Bio IX pp. 43, 48 | 7-9 | textbook |
| G-048 | systole (the heart contracts) | systole | «систол»; plain word «агшилт» | - | Bio IX pp. 43, 48 (table 2.4.1.1 «агшилт-систол») | 7-9 | textbook |
| G-049 | diastole (the heart relaxes) | diastole | «диастол»; plain word «сулралт» | - | Bio IX pp. 43, 48 (table 2.4.1.1 «сулралт-диастол») | 7-9 | textbook |
| G-050 | circulation | circulatio sanguinis | «цусны эргэлт» | - | Bio VIII section 2.9 (contents); AB (Б8.2з) | 7-9 | textbook |
| | **4. Flow and physics words** | | | | | | |
| G-051 | blood flow | - | «цусны урсгал» | - | Bio IX p. 55 | 7-9 | textbook |
| G-052 | speed of flow | - | «цусны урсах хурд» (short label «урсгалын хурд») | - | Bio VIII p. 43; AB p. 36 | 7-9 | textbook |
| G-053 | blood pressure | - | «цусны даралт» | «даралт» alone as the name of the quantity | Bio VIII p. 43; Bio IX pp. 48, 55 | 7-9 | textbook |
| G-054 | fast in the middle, slow at the wall (laminar velocity profile) | fluxus laminaris | no term on screen; wording «Цус судасны голд хурдан, хананы дэргэд удаан урсдаг» | «ламинар урсгал», «парабол» | Built from «цус», «судас», «хана», «хурд» (Bio VIII p. 43; Bio IX p. 55); everyday words «голд», «удаан» | none | descriptive |
| G-055 | slow, swirling flow at a branch (low and oscillating wall shear; disturbed flow) | - | no term on screen; wording «удаан, эргэлдсэн урсгал» | any name for wall shear stress (physics beyond grade 9; none was seen in a school source) | Built from «урсгал» (Bio IX p. 55); everyday words «удаан», «эргэлдэх» | none | descriptive |
| G-056 | very fast flow through a narrowed part (high shear in a stenosis) | - | no term on screen; wording «нарийссан хэсгээр цус маш хурдан урсдаг» | as G-055 | Built from «нарийсал» (Bio IX p. 54), «хурд» (Bio VIII p. 43), «хэсэг» (Bio IX p. 56) | none | descriptive |
| G-057 | platelets a little denser near the wall (margination; Q-15) | margination | no term on screen; wording «ялтас хананы дэргэд арай олон байдаг» | «маргинаци» | Built from «ялтас», «хана»; everyday words «арай олон» | none | descriptive |
| G-058 | rolling of a white cell along the wall (only over the plaque, R2 rec. 7) | - | «хана дагаж өнхрөх» | - | Built from «хана»; everyday verb «өнхрөх» (not on a textbook page read) | none | descriptive |
| G-059 | to stick; adhesion | adhaesio | «наалдах» | «адгези» | Bio IX p. 63 («барьцалдан наалдана») | 7-9 | textbook |
| G-060 | squeezing through the wall (transmigration) | diapedesis | «хэлбэрээ өөрчлөн ханаар шахагдан гарах» | «диапедез» | Built from Bio IX p. 63 («хэлбэрээ өөрчлөн шахагдан гардаг», said there of the capillary wall) | 7-9 | descriptive |
| G-061 | narrowing | stenosis | «нарийсал» (full form «титэм судасны нарийсал») | «стеноз» | Bio IX p. 54 (figure 2.4.2.1) | 7-9 | textbook |
| G-062 | blockage | occlusio | «бөглөрөл» (full form «титэм судасны бөглөрөл») | «окклюзи» | Bio IX p. 54; Health IX p. 48 | 7-9 | textbook |
| G-063 | the wall grows outward before the lumen narrows (expansive remodelling) | - | no term on screen; wording «хуримтлал эхлээд гадагшаа томордог» | «ремоделинг» | Built from «хуримтлал», «томрох» (Bio IX p. 55); everyday word «гадагшаа» | none | descriptive |
| | **5. Plaque and disease** | | | | | | |
| G-064 | cholesterol | cholesterolum | «холестерин» | «холестрин» (five times, all on Bio IX p. 55) | Bio IX p. 53; Health IX p. 48; Bio XI pp. 85-86 | 7-9 | textbook |
| G-065 | fat | adeps, lipidum | «өөх тос» (short «өөх») | «липид» (not seen on any page read) | Bio IX pp. 53, 55 | 7-9 | textbook |
| G-066 | LDL particle (and oxidised LDL) | lipoproteinum densitatis humilis (LDL) | no name on screen; wording «холестерин зөөвөрлөдөг жижиг хэсэг»; inside the wall: «ханан дотор өөрчлөгдсөн холестерин» | the Latin-letter abbreviation; «муу холестерин»; any word for "oxidised" | Built from «холестерин» (Bio IX p. 53), «зөөвөрлөх» (Bio IX pp. 57-58), «эсийн жижиг хэсгүүд» (pattern on Bio IX p. 58), «өөрчлөн» (Bio IX p. 63) | none | descriptive |
| G-067 | plaque (atherosclerotic) | plaque, atheroma | PROPOSAL: «өөхний хуримтлал» (short, after first use: «хуримтлал») | «наалдац» (Bio XI p. 85: suggests a deposit stuck ON the wall); «үрэвсэл» as the name of the lump (Bio IX p. 55 usage); «товруу» until a human confirms it (not seen in any opened source) | Bio IX p. 55 prints «өөхний хуримтлал бүхий үрэвсэл» and «өөх тос хуримтлагдаж». Other descriptions: «холестерины бөөгнөрөл» (Health IX p. 48), «наалдац» (Bio XI p. 85). No one-word term in any school source. Reviewer decides (question 3; note N-3) | 7-9 | PROVISIONAL-human |
| G-068 | atherosclerosis | atherosclerosis | «судасны хатуурал»; first use «судасны хатуурал (атеросклероз)» | «артериосклероз»; «склероз» alone | Bio IX pp. 52, 54 («артерийн судасны хатуурал-атеросклероз») | 7-9 | textbook |
| G-069 | coronary artery disease | morbus coronarius | «зүрхний титэм судас нарийсах өвчин» | «зүрхний ишеми өвчин» and other clinical names | Bio IX p. 52 (section title); PRG and AB (Б9.2и) | 7-9 | textbook |
| G-070 | inflammation | inflammatio | «үрэвсэл» - for the process only, never as the name of the plaque | - | Bio IX p. 55 | 7-9 | textbook |
| G-071 | fibrous cap | - | PROPOSAL: «холбогч эдийн бүрхүүл» (short, after first use: «бүрхүүл») | «фиброз», «капсул» | No term in a school source; Bio IX p. 55 only says the lump has a «хатуу давхарга». Built from «холбогч эд» (Bio VIII p. 42) + «бүрхүүл» (a school word as far as this agent knows - not on a page read). Alternatives: «хатуу давхарга» (textbook; "hard" misleads for a thin cap, and «давхарга» collides with the wall layers); «таг». Reviewer decides (question 8) | none | PROVISIONAL-human |
| G-072 | lipid core (necrotic core) | - | «хуримтлалын зөөлөн өөхөн хэсэг» (short label «өөхөн хэсэг») | «цөм» (also used for a cell nucleus); «липид», «некроз» | Built from «хуримтлал», «өөх» (Bio IX p. 55), «хэсэг» (Bio IX p. 56); everyday word «зөөлөн» | none | descriptive |
| G-073 | thin-capped (vulnerable) plaque | - | «нимгэн бүрхүүлтэй хуримтлал» | "vulnerable", "unstable" in any transliteration | Built from «нимгэн» (Bio VIII p. 42), G-071 and G-067; changes if those two change | none | descriptive |
| G-074 | rupture (of the cap) | ruptura | «хагарах» (noun «хагарал») | «тэсрэх», «дэлбэрэх» (frightening and wrong) | Bio IX p. 55; Health IX p. 48 | 7-9 | textbook |
| G-075 | erosion (clot on a plaque that has not ruptured; R1 rec. 12) | erosio | no term on screen; wording «гадаргуугийн гэмтэл» | «эрози» | Built from «гэмтсэн гадаргуу» (Bio IX p. 63) | none | descriptive |
| G-076 | too little blood reaches the muscle (ischaemia) | ischaemia | «цус дутагдах» | «ишеми» | Bio IX p. 55 («Зүрхний булчинд цус дутагдахад») | 7-9 | textbook |
| G-077 | angina | angina pectoris | «бах» | «стенокарди» | Bio IX p. 55 | 7-9 | textbook |
| G-078 | chest pain | - | «цээжээр өвдөх» (noun «цээжний өвдөлт») | - | Bio IX p. 55 («цээжээр хатгуулж өвддөг», «өвдөлт») | 7-9 | textbook |
| G-079 | heart attack (myocardial infarction) | infarctus myocardii | «зүрхний шигдээс»; «инфаркт» once, in brackets, at first use | «инфаркт» as the main label | Bio IX pp. 52, 54, 56; Health IX pp. 47-48 | 7-9 | textbook |
| G-080 | death of tissue | necrosis | «үхжил» | «некроз» | Bio IX pp. 54, 56; Health IX p. 48 | 7-9 | textbook |
| G-081 | scar | cicatrix | PROPOSAL: «сорви» | «фиброз» | Everyday word; not on a textbook page read. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-082 | heart failure | insufficientia cordis | «зүрхний дутагдал» | «зүрхний дутмагшил» (the form in the titles of Ministry of Health guidelines, moh.gov.mn list read 2026-12-03; not the grade 9 form) | Bio IX pp. 52, 56 | 7-9 | textbook |
| G-083 | stroke | apoplexia cerebri | «цус харвалт» | «инсульт», «тархины харвалт» | Health IX pp. 47-48 | 7-9 | textbook |
| G-084 | embolus (not planned on screen) | embolus | «эмбол» | - | Bio IX pp. 52, 55 | 7-9 | textbook |
| G-085 | cardiovascular disease | - | «зүрх судасны өвчин» | - | Bio IX p. 56 and Health IX p. 47 («зүрх судасны өвчлөл»); Bio IX p. 54 («зүрхний титэм судасны өвчин») | 7-9 | textbook |
| | **6. Clot** | | | | | | |
| G-086 | blood clot, thrombus | thrombus | «цусны бүлэн» (short «бүлэн»); «тромб» once, in brackets, at first use | «тромбо» (figure label, Bio IX p. 55); «тромб» as the main label; «нөж» | Bio IX pp. 52, 55; Health IX p. 48 | 7-9 | textbook |
| G-087 | clotting | coagulatio | «цус бүлэгнэх» (noun «бүлэгнэлт») | «коагуляци» | Bio IX pp. 55, 62-63 | 7-9 | textbook |
| G-088 | fibrinogen | fibrinogenum | «фибриноген» | - | Bio IX pp. 57, 62-63 | 7-9 | textbook |
| G-089 | fibrin | fibrinum | «фибрин» (thread: «фибриний утаслаг») | - | Bio IX pp. 57, 62-63 | 7-9 | textbook |
| G-090 | fibrin mesh | - | «утаслаг тор» (full form «фибриний утаслагийн сүлжээ») | - | Bio IX p. 62 | 7-9 | textbook |
| G-091 | first, platelet-rich clot (white thrombus) | thrombus albus | «ялтсын цайвар бүлэн» | "white clot" as a fixed term | Built from «ялтас», «бүлэн» (Bio IX pp. 55, 62); everyday word «цайвар» (pale) | none | descriptive |
| G-092 | later clot with trapped red cells (red thrombus) | thrombus ruber | «улаан бүлэн» | - | Built from «улаан эс», «бүлэн» (Bio IX pp. 55, 62) | none | descriptive |
| G-093 | contracted clot with deformed red cells (optional step, Q-11) | - | «агшсан бүлэн»; its red cells: «шахагдаж хэлбэр нь өөрчлөгдсөн улаан эс» | any name for the many-sided red cells | Built from «агшилт» (Bio IX p. 48), «бүлэн», «хэлбэрээ өөрчлөн шахагдан» (Bio IX p. 63) | none | descriptive |
| G-094 | clotting factors (not planned on screen) | - | «цус бүлэгнүүлэх хүчин зүйлс» - never used for platelets | - | Bio IX p. 63 (figure 2.4.3.7) | 7-9 | textbook |
| G-095 | thrombosis (not planned on screen; teacher guide only) | thrombosis | «судасны тромбоз» (higher-grade term) | - | Bio XI pp. 85-86 | 11 | textbook-11 |
| | **7. Treatment** | | | | | | |
| G-096 | catheter | catheter | PROPOSAL: «уян гуурс» (first use «урт, нарийн уян гуурс») | «катетер» until a physician confirms the word and its spelling (not seen in any opened authoritative source); «зонд» | No school source. Seen: the Intermed leaflet describes it as «урт уян гуурс» (clinical usage, tool-read). Bio XI p. 86 describes the stent procedure without any word for it. Alternatives: «нарийн уян хоолой» («хоолой» is printed on Bio IX p. 59); the international word in brackets. Reviewer decides (question 1; note N-1) | none | PROVISIONAL-human |
| G-097 | guide wire | - | PROPOSAL: «чиглүүлэгч утас» | - | No source at all. Alternatives: «нарийн утас»; or one tool word only (the student steers the «уян гуурс» and the wire is not named). Reviewer (physician) decides (question 9) | none | PROVISIONAL-human |
| G-098 | balloon (of the catheter) | - | PROPOSAL: «баллон» | «бортого» as the main label (it goes into the teacher guide as the grade 11 word); «бөмбөлөг» as the term (not seen in a Mongolian-authored medical source) | Conflict. «бортого»: Bio XI p. 86 (grade 11). «баллон»: Intermed leaflet; ikon news item citing the Ministry of Health («баллоноор тэлэх»; tool-read by R6 and again by this agent on 2026-12-03). Reviewer decides (question 5; note N-5) | 11 (conflict with clinical usage) | PROVISIONAL-human |
| G-099 | stent | stent | PROPOSAL: «стент»; first use «стент (судас тэлэгч)» | «стенд» (the spelling of Bio XI p. 86; in everyday Mongolian that word is a display stand) | Conflict. «стенд»: Bio XI p. 86, three times (grade 11). «стент»: Intermed leaflet; ikon news item citing the Ministry of Health («стент буюу судас тэлэгч»); interview with a senior physician of the infarction ward of the State Third Central Hospital, sonin.mn, 2021-04-20 («Стент буюу тэлэгч»; tool-read by this agent on 2026-12-03). Reviewer decides (question 4; note N-4) | 11 (conflict with clinical usage) | PROVISIONAL-human |
| G-100 | the balloon-and-stent procedure (coronary angioplasty) | angioplastica coronaria (PCI) | «судас сэлбэх ажилбар» (higher-grade term: extension label only); plain action on screen: «стент тавих» | «ангиопластик»; the Latin-letter abbreviation | Bio XI p. 86. «стент тавих»: ikon (clinical usage); it follows the decision on G-099 | 11 | textbook-11 |
| G-101 | bypass operation (not planned on screen; teacher guide only) | - | «титэм судас шилжүүлэх хагалгаа» (higher-grade term) | «шунт» | Bio XI p. 86 | 11 | textbook-11 |
| G-102 | X-ray picture of the vessels (the angiography screen of Scene 4) | angiographia | PROPOSAL: «судасны рентген зураг» | «ангиограф», «ангиографи» until confirmed (seen only in a search summary of a news item) | No school source. Reviewer (physician) decides: accept, or give the hospital word (question 11) | none | PROVISIONAL-human |
| G-103 | clot-dissolving medicine | fibrinolyticum | «бүлэн уусгах эм» | drug names | Built from «бүлэн» (Bio IX p. 55) and «уусдаг», «уусдаггүй» (Bio IX pp. 62-63); everyday word «эм» | none | descriptive |
| G-104 | aspirin | acidum acetylsalicylicum | PROPOSAL: not named in student text (the lesson says that the doctor gives medicine); if the physician wants it named: «аспирин» | any dose; any instruction to take a medicine | No school source; the word was not seen in a source. Bio XI p. 86 speaks of medicines in general words only. Reviewer (physician) decides: name it or not (question 12) | none | PROVISIONAL-human |
| G-105 | wrist | carpus | «бугуй» | - | Bio IX p. 50 | 7-9 | textbook |
| | **8. Risk factors and health** | | | | | | |
| G-106 | risk factor | - | «эрсдэлт хүчин зүйл» (plural «эрсдэлт хүчин зүйлүүд») | the second plural «хүчин зүйлс» (Health IX p. 8); «риск» | Bio IX p. 53; Health IX p. 8 | 7-9 | textbook |
| G-107 | smoking | - | «тамхи татах» (noun «тамхины хэрэглээ») | «тамхичин» for a person of the story (it labels the person) | Health IX pp. 47-48; Bio IX pp. 53, 56 | 7-9 | textbook |
| G-108 | second-hand smoke | - | «дам тамхидалт» (higher-grade term) | - | Bio XI p. 86 | 11 | textbook-11 |
| G-109 | high blood pressure | hypertensio arterialis | «цусны даралт ихсэх» | «артерийн гипертензи»; «даралттай». The Health IX form «артерийн даралт ихсэх» (p. 47) is for the teacher guide only | Bio IX p. 55 | 7-9 | textbook |
| G-110 | raised cholesterol in the blood | hypercholesterolaemia | «цусан дахь холестерин, өөх тосны хэмжээ нэмэгдэх» (short card label «цусан дахь холестерин ихсэх») | - | Bio IX p. 53 (table of risk factors) | 7-9 | textbook |
| G-111 | diabetes | diabetes mellitus | «чихрийн шижин» | «диабет» | Bio IX p. 75 | 7-9 | textbook |
| G-112 | obesity | obesitas | «таргалалт» | adjectives applied to a person | Bio IX p. 53 | 7-9 | textbook |
| G-113 | physical inactivity | - | «хөдөлгөөний хомсдол» | - | Bio IX p. 53 | 7-9 | textbook |
| G-114 | exercise | - | «дасгал хөдөлгөөн» | - | Bio IX pp. 50, 56 | 7-9 | textbook |
| G-115 | stress | - | «бухимдал (стресс)» | - | Bio IX p. 53 | 7-9 | textbook |
| G-116 | salt intake | - | «давсны хэрэглээ» | the textbook's amount on Bio IX p. 56 (a FACTS matter; not to be copied) | Bio IX p. 53 | 7-9 | textbook |
| G-117 | alcohol use | - | «архины хэрэглээ» | - | Bio IX p. 53 (printed as «архи, тамхины хэрэглээ») | 7-9 | textbook |
| G-118 | heredity, family history | - | «удамшил» | «удамшлын өвчин» for coronary disease (here heredity is a risk factor, not an inherited disease) | Bio IX pp. 53, 56; AB p. 45 | 7-9 | textbook |
| G-119 | food rich in fat | - | «өөх тос ихтэй хоол» | any word that shames a food or a family's cooking | Bio IX p. 56 | 7-9 | textbook |
| G-120 | prevention | - | «урьдчилан сэргийлэх» | - | PRG and AB (Б9.2и); Bio IX p. 53 | 7-9 | textbook |
| G-121 | way of life | - | «амьдралын хэвшил» | «амьдралын буруу хэвшил» (the wording of AB p. 45; it blames) | Health IX p. 8; AB p. 45 | 7-9 | textbook |
| G-122 | noncommunicable disease (teacher guide) | - | «халдварт бус өвчин» | - | Health IX p. 8 | 7-9 | textbook |
| G-123 | age | - | «нас» (for example «52 настай») | - | Bio IX p. 54 (figure with ages 10 to 50) | 7-9 | textbook |
| | **9. Lesson and instrument words** | | | | | | |
| G-124 | magnification | - | «өсгөлт» | «томруулалт» (this noun is in none of the six textbooks searched for R6b); «зум» | R6b: grade 6-11 textbooks, for example grade 9 p. 20 («Өсгөлтийн зэрэг»); PRG and AB objective Б9.2а («өсгөлтийг тооцох») | 7-9 | textbook |
| G-125 | to magnify; shown enlarged | - | «томруулах»; label «томруулж үзүүлэв» | - | R6b: grade 9 p. 20 (verb forms «томруулж», «томруулан») | 7-9 | textbook |
| G-126 | actual size | - | «бодит хэмжээ» (higher-grade term, but plain words) | - | R6b: objective 11.3д of the assessment book («бодит хэмжээг») | 11 | textbook-11 |
| G-127 | scale | - | PROPOSAL: no separate word on screen; the scale line uses «өсгөлт» and «бодит» (see "Numbers and names"). If a heading is needed: «масштаб» | - | «масштаб» is a school word of geography and mathematics as far as this agent knows; not on a page read. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-128 | micrometre | micrometrum | PROPOSAL: «мкм»; in words «микрометр» | the Latin-letter symbol; «микрон» | Not seen in the pages read for R6 or R6b; objective Б9.2а asks for sizes in «мм». Reviewer (teacher) decides: «мкм» with a one-line explanation, or millimetres only (question 15) | none | PROVISIONAL-human |
| G-129 | slowed down (time scale of the flow scenes) | - | PROPOSAL: «удаашруулсан» | «слоу моушн» | Everyday word; not on a page read. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-130 | sped up (decades in minutes; the clot replay) | - | PROPOSAL: «хурдасгасан» | - | Everyday word from «хурд» (Bio VIII p. 43). Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-131 | thinned cell density (Q-08) | - | wording «20 улаан эс тутмын 1-ийг үзүүлэв» (the number comes from the build) | - | Built from «улаан эс» (Bio IX p. 58); everyday words | none | descriptive |
| G-132 | not the real colour | - | wording «бодит өнгө биш» | - | Built from «бодит» (as G-126); everyday words | none | descriptive |
| G-133 | model | - | «загвар» | - | Bio IX p. 60; PRG and AB (Б8.2з, Б9.2з: «загварчлан») | 7-9 | textbook |
| G-134 | microscope | microscopium | «микроскоп» | - | PRG and AB (Б7.2ж) | 7-9 | textbook |
| G-135 | stain; to stain (the scanner's stain mode, Q-10) | - | «будагч бодис»; verb «будах»; button «Будах», state label «Будсан» | - | R6b: grade 7 p. 78 and grade 8 p. 61 («будагч бодис»); grade 6 p. 67 («будах») | 7-9 | textbook |
| G-136 | prepared slide (link to the grade 7 lesson) | - | «байнгын бэлдмэл» | «слайд», «препарат» | PRG and AB (Б7.2ж) | 7-9 | textbook |
| G-137 | to identify, to tell apart (the scanner task) | - | «ялган таних» | «скан хийх» | PRG and AB (Б7.2ж, Б8.2ж) | 7-9 | textbook |
| G-138 | scanner | - | PROPOSAL: «таних багаж» | - | No source. Alternative: «сканер» (loan word; spelling not checked). Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-139 | dial (magnification dial, time dial) | - | «өсгөлтийн тохируулга»; «цагийн тохируулга» | «дамар», «товч» for a dial (R6b: not textbook words) | Built from «өсгөлт» (G-124) and «тохируулга» (R6b: grade 11 p. 38, «том тохируулга», «жижиг тохируулга») | none | descriptive |
| G-140 | task | - | «даалгавар» | - | Bio IX p. 52 | 7-9 | textbook |
| G-141 | experiment | - | «туршилт» | - | Bio IX p. 50 | 7-9 | textbook |
| G-142 | prediction; to predict | - | «таамаглал»; «таамаглах» | - | PRG and AB (Б9.2и: «таамаглан хэлэлцэх») | 7-9 | textbook |
| G-143 | step; skip step | - | PROPOSAL: «алхам»; button «Алхам алгасах» | - | Interface words; in use in the sibling app. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-144 | menu; back to menu | - | PROPOSAL: «цэс»; button «Цэс рүү буцах» | «меню» | Interface words; in use in the sibling app. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-145 | pause; rest break | - | PROPOSAL: button «Түр зогсоох»; rest break «Амралт» | «пауз» | Everyday words. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-146 | score | - | PROPOSAL: «оноо» | - | Everyday word. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-147 | start; continue; exit | - | PROPOSAL: «ЭХЛЭХ»; «Үргэлжлүүлэх»; «ГАРАХ» | - | Shell strings in use (first and third); everyday words. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-148 | virtual environment | - | PROPOSAL: «виртуал орчин» | Latin-letter abbreviations | Shell string in use; loan word. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-149 | cockpit | - | PROPOSAL: «бүхээг» | «кабин» | Everyday word. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-150 | question; answer; correct; try again | - | PROPOSAL: «асуулт»; «хариулт»; «Зөв»; «Дахин оролдоорой» | «Буруу» as the only feedback a student gets | Everyday words. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-151 | patient | - | PROPOSAL: «өвчтөн» | - | Everyday word. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| | **10. Emergency** | | | | | | |
| G-152 | emergency telephone number | - | PROPOSAL: «103» (always in digits) | the number written in words or split into digits; any other number | Not in the textbook pages read (Health IX chapter VI, first aid, p. 79 on, was not read). The number itself needs a FACTS row with an official source. Reviewer confirms (question 16) | none | PROVISIONAL-human |
| G-153 | ambulance, emergency medical help | - | PROPOSAL: «түргэн тусламж» | - | Everyday word; seen by this agent only in search summaries of news items (2026-12-03). Alternative: «яаралтай тусламж». Reviewer confirms (question 16) | none | PROVISIONAL-human |
| G-154 | to telephone 103 | - | PROPOSAL: «103 руу залгах» | - | Everyday phrase; not from a source. Reviewer confirms (question 16) | none | PROVISIONAL-human |
| G-155 | first aid | - | «анхны тусламж» | - | Health IX contents page (title of section 6.1, p. 79) | 7-9 | textbook |
| G-156 | warning signs of a heart attack | - | PROPOSAL: «цээжээр хүчтэй өвдөх»; «өвдөлт гар, эрүү рүү дамжих»; «хүйтэн хөлс гарах» | a longer list than the FACTS row allows; any wording that makes a student diagnose a relative | First phrase after Bio IX p. 55 («цээжээр ... өвддөг»); the other two are everyday words, not from a source. Which signs to name is a FACTS matter. Reviewer (physician) confirms the public wording (question 17) | none | PROVISIONAL-human |

Row counts (156 rows): `textbook` 96, `textbook-11` 8, `descriptive` 20, `PROVISIONAL-human` 32. Of the 32 provisional rows:
the five words of BACKLOG Q-31 (G-034, G-067, G-096, G-098, G-099); six clinical or anatomical wordings for the physician
(G-028, G-071, G-097, G-102, G-104, G-156); three spelling or unit questions for the teacher (G-019, G-020, G-128); three
emergency wordings (G-152 to G-154); fifteen everyday or interface words that need one bulk tick (G-039, G-081, G-127,
G-129, G-130, G-138, G-143 to G-151).

Coverage of the skeleton's list "Concepts that need a row" (the list stays in force): artery G-022, coronary artery G-026,
vein G-023, capillary G-024, vessel wall G-030, endothelium G-034, blood G-001, plasma G-002, red blood cell G-005,
platelet G-007, white blood cell G-006, monocyte G-016, macrophage G-017, foam cell G-018, cholesterol G-064, LDL G-066,
plaque G-067, atherosclerosis G-068, fibrous cap G-071, rupture G-074, clot / thrombus G-086, fibrin G-089, heart muscle
G-042, heart attack / myocardial infarction G-079, oxygen G-011, scar G-081, catheter G-096, guide wire G-097, balloon
G-098, stent G-099, blood pressure G-053, risk factor G-106, magnification G-124, scale G-127, heartbeat / pulse G-045 and
G-046, systole G-048, diastole G-049, emergency number G-152.

## Notes on the five missing or conflicting words (BACKLOG Q-31)

What was searched on 2026-12-03 for an official Mongolian source (generic topic words only): Ministry of Health pages,
the Center for Health Development guideline list, news items citing the Ministry, hospital pages, medical dictionaries.
Result: no page with a readable official text for catheter, endothelium or plaque was opened. Two findings help the
human reviewers:

- The Ministry of Health lists a current clinical guideline on its orders page for 2025 (https://moh.gov.mn/laws/47 , read
  through the fetch tool): «Зүрхний шигдээсийн оношилгоо, эмчилгээний заавар», order А/238 of 2025-06-12, file
  https://moh.gov.mn/uploads/files/34417ee9f0cca3469e215dcf97b0972068c40464.pdf . The file was downloaded (7.8 MB; the
  reader reports 110 pages) but it has no text layer that this agent's tools can read, so NOT ONE WORD of it was seen. A
  person who opens it can read off the official words for catheter, stent, balloon, plaque and probably endothelium in a
  few minutes. It is the best single source to close this section. An older guideline is listed at
  https://hdc.gov.mn/post/1141 (file `a-54.pdf`, over 10 MB, not readable either).
- «стент» with the gloss «тэлэгч» is also used by a senior physician of the infarction ward of the State Third Central
  Hospital in a published interview (https://www.sonin.mn/news/culture/120418 , dated 2021-04-20, tool-read): a third
  clinical witness beside the two in R6. News and interviews are clinical usage, not an official term source, so the row
  stays provisional.
- Machine-translated commercial hospital pages and Russian-language pages came up in every search and were not used.

N-1 Catheter (G-096). Proposal: «уян гуурс», at first use «урт, нарийн уян гуурс».
Reasons: (1) it is the only Mongolian-authored wording seen (the hospital leaflet's «урт уян гуурс»); (2) a grade 9
student understands it at once, so Scene 4 keeps its new-term budget for «стент» and «баллон»; (3) it is true: a catheter
is a long, thin, flexible tube. Weak point: «гуурс» was not seen on a textbook page (the respiration chapter was not read);
«нарийн уян хоолой» uses a word printed on Bio IX p. 59 and is the fallback. The international word may follow once in
brackets as an extension label, in the spelling the physician writes down.

N-2 Endothelium (G-034). Proposal: the lining as a whole is «дотор давхраа» (G-033, textbook); its cells are
«дотор давхрааны эс».
Reasons: (1) the grade 8 and the grade 11 textbook both teach the inner layer without a name for the endothelium, so a
named layer would be a new term without school backing; (2) the lesson needs only two statements - the inner surface is
one sheet of flat cells, and these cells are damaged or activated - and both can be said with the proposal.
Scientific caution for SCRIPT.md: the textbook's «дотор давхраа» is the whole intima (covering tissue plus connective
tissue, Bio VIII p. 42); the endothelium is only its covering sheet. Therefore: say «дотор давхрааны эс» when the cells
are meant, and place the plaque «дотор давхрааны эсийн доор, судасны ханан дотор» (under the cells of the inner layer,
inside the wall) - never "on" the wall. Stricter alternative: «дотор давхрааны хучуур эс» («хучуур» is the textbook's word
for the covering tissue, Bio VIII p. 42).

N-3 Plaque (G-067). Proposal: «өөхний хуримтлал», short form «хуримтлал».
Reasons: (1) it is the grade 9 textbook's own phrase on the page the class studies (Bio IX p. 55); (2) it names what the
student watches in Scene 2: something that builds up over decades; (3) it does not plant a wrong model, unlike the other
three school descriptions: «үрэвсэл» (inflammation is the process, not the lump), «наалдац» (a deposit stuck onto the wall
from the blood; the plaque lies INSIDE the wall, R1 recommendation 7), «холестерины бөөгнөрөл» (cholesterol only).
Caution for SCRIPT.md: a plaque is more than fat (cells, connective tissue, later calcium); the first-use explanation
says so. If the reviewers confirm the clinicians' one-word term and its spelling, it can be added once in brackets or
replace the proposal: one decision (question 3).

N-4 Stent (G-099). Proposal: «стент», at first use «стент (судас тэлэгч)».
Reasons: (1) all three clinical witnesses write «стент», two of them with a native gloss; (2) «стенд» in Bio XI p. 86 is
the same international word with a different last letter, and in everyday Mongolian «стенд» is a display stand, so a
student would read the wrong thing; (3) it is the word a family hears in hospital. The teacher guide must say that
«Биологи XI» p. 86 prints «стенд», so that a teacher who knows the grade 11 book is not surprised. The gloss «судас
тэлэгч» explains the function in native words.

N-5 Balloon (G-098). Proposal: «баллон».
Reasons: (1) clinical usage seen twice, once in a news item citing the Ministry of Health; (2) «бортого» is a genuine
textbook word but a grade 11 one that the class has not met; it stays in the teacher guide as the link to grade 11.
Risk the reviewers should weigh: in everyday Mongolian «баллон» also means a gas cylinder, so the first-use line must say
what the thing is. «бөмбөлөг» (the everyday word for a toy balloon, as far as this agent knows) was not seen in a
Mongolian-authored medical source; question 5 offers all three words. FACTS matter: Bio XI p. 86 says the balloon is
filled with gas or liquid; the draft explanation says liquid only.

## First-use explanations (draft student-facing text - every line is "wording for review")

For each term that a grade 9 student meets for the first time in this lesson. One line per term, built from textbook
words. The lines are drafts by this agent: a Mongolian teacher must read them before they reach SCRIPT.md as final text,
and every line that states a fact needs its FACTS.md row.

| ID | Mongolian draft (wording for review) | English gloss |
|---|---|---|
| G-015 | «Нейтрофил бол фагоцитын нэг төрөл бөгөөд цагаан эсийн дийлэнх нь юм.» | A neutrophil is a kind of phagocyte and makes up most of the white cells. |
| G-016 | «Моноцит бол цагаан эсийн нэг төрөл. Судасны хананд орвол макрофаг болдог.» | A monocyte is a kind of white cell. When it enters the vessel wall it becomes a macrophage. |
| G-017 | «Макрофаг бол эд дотор байдаг фагоцит. Илүүдэл бодис, үхсэн эсийг залгиж цэвэрлэдэг.» | A macrophage is a phagocyte that stays in the tissues. It swallows surplus material and dead cells and clears them away. |
| G-018 | «Холестерин хэт их залгисан макрофаг өөхөөр дүүрч, ханан дотор үлддэг.» | A macrophage that has swallowed too much cholesterol fills with fat and stays inside the wall. |
| G-020 | «Идэвхжсэн ялтас дугуйрч, нарийн сэртэн гаргадаг.» | An activated platelet rounds up and puts out thin projections. |
| G-028 | «Зүүн титэм судасны урд салаа зүрхний урд хэсгийг цусаар хангадаг.» | The anterior branch of the left coronary artery supplies the front part of the heart with blood. |
| G-029 | «Бугуйн артери бол судасны цохилтоо тоолдог тэр судас юм.» | The wrist artery is the vessel where you count your pulse. |
| G-034 | «Судасны дотор гадаргууг нэг эгнээ хавтгай эс бүрхдэг. Үүнийг дотор давхрааны эс гэнэ.» | One row of flat cells covers the inner surface of the vessel. These are called the cells of the inner layer. |
| G-055 | «Судас салаалсан газар цусны урсгал удааширч, эргэлддэг. Хуримтлал ихэвчлэн тэнд үүсдэг.» | Where a vessel branches the blood flow slows and swirls. The build-up mostly forms there. |
| G-063 | «Хуримтлал эхлээд гадагшаа томордог тул люмен удаан хугацаанд бараг нарийсдаггүй.» | The build-up first grows outward, so for a long time the lumen hardly narrows. |
| G-066 | «Холестериныг цусанд маш жижиг хэсгүүд зөөвөрлөдөг. Энд тэдгээрийг томруулж үзүүлэв.» | Very small particles carry cholesterol in the blood. Here they are shown enlarged. |
| G-067 | «Өөхний хуримтлал бол артерийн ханан дотор олон жил хуримтлагдсан өөх тос, холестерин, эсийн бөөгнөрөл юм.» | The fatty build-up is a mass of fat, cholesterol and cells that has collected inside the artery wall over many years. |
| G-071 | «Бүрхүүл бол хуримтлалын өөхөн хэсгийг цуснаас тусгаарладаг холбогч эдийн давхарга юм.» | The cap is a layer of connective tissue that separates the fatty part of the build-up from the blood. |
| G-072 | «Хуримтлалын гүнд зөөлөн, өөх ихтэй хэсэг байдаг.» | Deep inside the build-up there is a soft part rich in fat. |
| G-075 | «Заримдаа хуримтлал хагардаггүй. Гадаргуугийн эс нь гэмтэхэд л тэнд бүлэн үүсдэг.» | Sometimes the build-up does not break open. Damage to its surface cells is enough for a clot to form there. |
| G-081 | «Сорви бол үхсэн булчингийн оронд үүсдэг холбогч эд. Сорви агшиж чаддаггүй.» | A scar is connective tissue that forms in place of dead muscle. A scar cannot contract. |
| G-091, G-092 | «Эхлээд ялтас наалдаж цайвар бүлэн үүсгэнэ. Дараа нь утаслаг торонд улаан эс орооцолдож, бүлэн улаан болно.» | First platelets stick and form a pale clot. Then red cells are caught in the mesh of threads and the clot turns red. |
| G-096 | «Уян гуурс бол эмч судсаар, олонтаа бугуйн артериар зүрх хүртэл оруулдаг урт, нарийн гуурс юм.» | The flexible tube is a long, thin tube that the doctor passes through a vessel, often the wrist artery, up to the heart. |
| G-097 | «Чиглүүлэгч утас бол уян гуурс явах замыг заадаг маш нарийн утас юм.» | The guide wire is a very thin wire that shows the flexible tube its way. |
| G-098 | «Баллон бол шингэнээр дүүргэхэд тэлдэг жижиг уян сав юм. Нарийссан судсыг дотроос нь тэлдэг.» | The balloon is a small flexible container that widens when it is filled with liquid. It widens the narrowed vessel from inside. |
| G-099 | «Стент бол судсыг нээлттэй байлгадаг нарийн металл торон хоолой юм.» | A stent is a thin tube of metal mesh that keeps the vessel open. |
| G-100 | «Эмч уян гуурсаар баллон, стентийг нарийссан хэсэгт хүргэж, судсыг тэлдэг.» | Through the flexible tube the doctor brings the balloon and the stent to the narrowed part and widens the vessel. |
| G-102 | «Судасны рентген зураг дээр эмч судас хаана нарийссаныг хардаг.» | On the X-ray picture of the vessels the doctor sees where a vessel has narrowed. |
| G-103 | «Бүлэн уусгах эмийг зөвхөн эмч хэрэглэдэг.» | Only a doctor gives the clot-dissolving medicine. |
| G-128 | «1 мкм (микрометр) бол 1 мм-ийн мянганы нэг юм.» | 1 micrometre is one thousandth of 1 mm. |

Proposed lesson strings that use only glossary terms (also "wording for review"):
- Scene 3 title (Q-16, "From crack to clot"): «Хагарлаас бүлэн хүртэл» (from the rupture to the clot).
- Extension label pattern (Q-32): «цагаан эс (нэмэлт нэр: моноцит)» (white cell; additional name: monocyte).

## 1. First-use rule

- Cap: at most ONE new term per panel (UI_RULES). A panel that introduces a new term carries that term's explanation
  line (table above) and no other new name. After first use the short form is used.
- Class A - new terms. They need the explanation line at first use and count against the cap:
  G-015, G-016, G-017 (the three grade 11 cell names), G-018, G-020, G-028, G-034, G-066, G-067, G-071, G-072, G-075,
  G-081, G-096, G-097, G-098, G-099, G-102, G-128.
  The other lines of the explanation table (G-029, G-055, G-063, G-091 and G-092, G-100, G-103) explain an idea, not a
  new name; they do not count against the cap.
- Class B - a scientific name shown once in brackets after the known Mongolian word. It does not need a line of its own,
  but it counts as the panel's one new term, and two pairs never share a panel: «ялтас (тромбоцит)», «цусны бүлэн
  (тромб)», «судасны хатуурал (атеросклероз)», «зүрхний шигдээс (инфаркт)», «гол судас (аорт)».
- Class C - known words that are one year old (grade 8). No explanation is required; a short reminder is allowed and does
  not count as a new term: «люмен», «гөлгөр булчин», «дотор давхраа», «холбогч эд». The grade 9 words of sections 2.4.1 to
  2.4.3 («фагоцит», «фибрин», «систол», «диастол», «бах») are taught in the same weeks as this lesson: the teacher guide
  must say that the lesson assumes them, or that the lesson can introduce them.
- Grade 11 names (`textbook-11`) appear only in the pattern "grade 9 word first, name second, marked as additional"
  (Q-32), never alone, and never in a question that is scored.
- Budget for the headset part (proposal of this agent): eight class A terms on the core route - «мкм», «моноцит»,
  «макрофаг», «бүрхүүл», «уян гуурс», «баллон», «стент», «сорви». Everything else of class A is optional depth
  (stain mode, close-ups) or teacher-guide material.
- A `PROVISIONAL-human` word is written in SCRIPT.md with the mark `[PROVISIONAL G-xxx]` until the row is approved.

## 2. Abbreviations and units as they must be written in Mongolian text

"Seen" means: recorded in R6 or R6b from a page read by eye. This agent read no textbook page itself.

| Item | Write | Seen where | Remark |
|---|---|---|---|
| millimetre | «мм» | Bio IX p. 53 («3 мм орчим»); objective Б9.2а («мм-ээр»); Bio XI p. 36 (R6b) | safe |
| micrometre | «мкм» | not seen on any page read | UNKNOWN - provisional (G-128); never the Latin-letter symbol |
| centimetre, metre | «см», «м» | not seen in the biology pages read | UNKNOWN in these books; ordinary school units |
| speed | in a sentence: «секундэд 14 см»; on a gauge: «см/с» | no unit of speed was seen (the chart on Bio VIII p. 43 prints none) | UNKNOWN - the symbol form needs the teacher's tick |
| second | «секунд», written out | Bio IX p. 48 («0.1 секунд»), p. 59 («1 секундэд») | no abbreviation was seen; do not abbreviate |
| minute | «минут», written out; dative «минутад» | Bio IX p. 54 («минутад 72 удаа»), p. 56; p. 46 prints «минутанд» | two dative spellings are printed; use «минутад» |
| hour, year, age | «цаг», «жил», «нас» | Bio IX p. 59 («цагт»), p. 54 («10 нас») | written out |
| "times" as a word | «дахин» | Bio VIII p. 42 («арав дахин нарийн») | for sentences: «20 000 дахин томруулсан» |
| magnification sign | «×» (the multiplication sign U+00D7) after the number: «100×» | the textbooks print it before the number («x1000», Bio XI p. 38) and print a letter for the sign (Bio IX p. 20), both per R6b | after the number, as on a microscope objective and in the sibling app; never a Latin or Cyrillic letter in its place |
| per cent | «%»; in a sentence also «хувь» | Bio IX p. 58 («40-48 %», «6-8 хувийг»); Health IX p. 48 («25%») | spacing differs between the two books in R6's transcription: UNKNOWN. Proposal: a non-breaking space before «%» |
| ranges | hyphen without spaces: «7-8 мкм» | Bio IX p. 58 («40-48 %», «5-6л») | safe |
| decimal sign | PROPOSAL: comma («0,1 мм») | comma: Bio IX p. 56 and p. 58 («90,5»), Bio XI p. 36 («0,5 мм», R6b). Point: Bio IX p. 48, table 2.4.1.1 («0.1 секунд», «0.33 секунд») | the textbooks use BOTH, even inside one book. Prefer whole numbers on screen; question 18 |
| thousands | PROPOSAL: a non-breaking space («20 000») | Bio IX p. 54 prints a comma («100,000 удаа») | a comma would collide with the decimal comma; question 18 |
| large numbers | «сая», «тэрбум» as words | Bio IX p. 59 | safe |
| gram, litre | «грамм» written out; «л» | Bio IX p. 56; p. 58 («5-6л») | not needed on screen so far |
| unit of blood pressure | - | not found (R6: no measured blood pressure in the pages read) | NO pressure value with a unit on screen until the teacher supplies the notation |
| physics units of flow (pascal, Reynolds number and so on) | - | - | not for students |

Note for the owners of UI_RULES.md and of the string check (H-03): the fixed rule "letters, digits, plain punctuation
only" must explicitly allow «×» (U+00D7), «%», «=» and «/», or the scale line cannot be written. Not needed and to be kept
out: the micro sign, arrows, the middle dot. The check must reject a Latin or Cyrillic letter used as a multiplication sign.

## 3. Numbers and names

- Numbers are digits, not words. Thousands with a non-breaking space, no decimals where a whole number is honest.
- Magnification: on the dial «1×», «10×», «100×», «1000×», «20 000×»; on the scale line «Өсгөлт 20 000×»; in a sentence
  «20 000 дахин томруулсан».
- Scale: «1 м = бодит 50 мкм» (1 m here = 50 micrometres in reality). The word «масштаб» is not needed.
- Time scale of the flow scenes: «Цаг: 5 000 дахин удаашруулсан» (the factor is whatever the build uses; Q-14).
- Sped-up scenes (Scene 2, Scene 3): «Хурдасгасан загвар: 37 жил = 5 минут» (pattern; the numbers come from the scene).
  Scene 3 additionally names the real spans in words, from its FACTS rows.
- Cell density: «20 улаан эс тутмын 1-ийг үзүүлэв» (G-131). Enlarged particles: «томруулж үзүүлэв» (G-125). Tints:
  «бодит өнгө биш» (G-132).
- Example of the always-visible scale line, three lines of at most 45 characters (Q-26) - wording for review:
  «Өсгөлт 20 000× (1 м = бодит 50 мкм)» / «Цаг: 5 000 дахин удаашруулсан» / «20 улаан эс тутмын 1-ийг үзүүлэв».
- Emergency number: always the three digits «103» together; first mention with the service: «Түргэн тусламж: 103»;
  action line «Тэр даруй 103 руу залгаарай» (call 103 at once). All three are `[PROVISIONAL G-152..G-154]`.
- Instructions to the student use the polite imperative of the textbooks («... тэмдэглэнэ үү», Bio IX p. 44; the shell
  string «ачаална уу» already does).
- The patient (Q-04: the story keeps him): «Дорж», «52 настай». Given name only: no family name, workplace, district or
  photograph; always third person; the teacher guide says he is invented. The name is very common, so a classmate's
  relative may share it: question 19 lets the teacher choose "no name" («өвчтөн»).
- The artery of the lesson (Q-13): «зүүн титэм судасны урд салаа» `[PROVISIONAL G-028]`; until it is approved the scale
  line can say «зүүн титэм судас» (G-027, textbook), which is true and enough for the statement about diastole.
- The student's role ("nano-medic" in CONCEPT.md): no approved wording; see "Concepts without a defensible wording".

## 4. Questions for the human reviewers

In priority order. T = biology teacher, P = physician. Each is answered with one word or one tick. The fastest way to
answer 1 to 5: open the Ministry of Health guideline named in the notes above and read the words off.

1. (P, T) Catheter: «уян гуурс» / «нарийн уян хоолой» / other: ____. International word in brackets, spelled: ____.
2. (T, P) Endothelium: «дотор давхрааны эс» / «дотор давхрааны хучуур эс» / other: ____. International word in brackets, spelled: ____.
3. (P, T) Plaque: «өөхний хуримтлал» / «холестерины бөөгнөрөл» / the clinicians' one word, spelled: ____. May that one word be shown to grade 9: yes / no.
4. (P, T) Stent: «стент» / «стенд». Gloss «судас тэлэгч» correct: yes / no.
5. (P, T) Balloon: «баллон» / «бортого» / «бөмбөлөг».
6. (T) May the grade 11 names «нейтрофил», «моноцит», «макрофаг» be shown to grade 9 as marked additional names: yes / no.
7. (P) Lesson artery: «зүүн титэм судасны урд салаа» acceptable: yes / no; the hospital name: ____.
8. (P, T) Fibrous cap: «бүрхүүл» / «хатуу давхарга» / «таг».
9. (P) Guide wire: «чиглүүлэгч утас» / «нарийн утас» / do not name it.
10. (T) Spelling: «идэвхжсэн ялтас» / as the textbook prints the verb. And one tick for the Q-33 defaults: «холестерин», «артери», «хавхлаг», «ялтас» with «тромбоцит» once.
11. (P) X-ray picture of the vessels: «судасны рентген зураг» / other: ____.
12. (P) Aspirin named in student text: yes / no.
13. (T) Platelet projections: «нарийн сэртэн» / «хуурамч хөл».
14. (T) Bulk tick for the everyday and interface words G-039, G-081, G-127, G-129, G-130, G-138, G-143 to G-151: all fine / change: ____.
15. (T) Micrometre: «мкм» with the one-line explanation / millimetres only.
16. (P, T) Emergency: «Түргэн тусламж: 103» and «103 руу залгаарай» are right for the whole country: yes / no.
17. (P) Warning signs as worded in G-156: tick / change: ____.
18. (T) Decimal comma and a space for thousands: yes / no. «см/с» on a gauge: yes / no.
19. (T) The patient's name «Дорж»: keep / no name.
20. (T) The 25 first-use explanations: tick each or correct it.

## 5. Shell strings in use (`src/lesson/strings.js`, read 2026-12-03)

The skeleton listed five strings; the file now holds nine. None carries medical content. "Conforms" means: every term in
it has a row here, and it is Cyrillic only. A search of the file for a Latin letter next to a Cyrillic letter found
nothing (this catches a look-alike inside a word, not a word typed wholly in Latin letters).

| String | Key | Conforms | Remark |
|---|---|---|---|
| «Судасны дотор» | title | yes | «судас» is G-021 (textbook). Generic "vessel"; correct for a title |
| «Туршилтын хувилбар» | shellNote | yes, shell only | «туршилт» is the textbook word for "experiment" (G-141); here it means "trial version". Remove before release |
| «ЭХЛЭХ» | start | yes | G-147 (provisional interface word) |
| «Бэлэн боллоо» | ready | yes | no term |
| «Ачаалж байна» | loading | yes | no term |
| «Ачаалж чадсангүй. Хуудсыг дахин ачаална уу.» | loadFailed | yes | no term; polite imperative as in the textbooks (not in the skeleton's list) |
| «ВИРТУАЛ ОРЧИНД ОРОХ» | enterVr | yes | G-148 (provisional; not in the skeleton's list) |
| «ГАРАХ» | exitVr | yes | G-147 (provisional; not in the skeleton's list) |
| «Энэ хөтөч виртуал орчныг дэмжихгүй байна» | vrUnsupported | yes | G-148; «хөтөч» (browser) is an everyday computer word, not a glossary term (not in the skeleton's list) |

## 6. Terms this agent recommends keeping OFF the student's screen in grade 9

The idea stays where the lesson needs it; only the name goes. Each has a row or a wording above.

- The abbreviation for the cholesterol-carrying particle and the word for its oxidised form (G-066): say «холестерин».
- Wall shear stress, laminar flow, margination, remodelling, transmigration as NAMES (G-054 to G-058, G-060, G-063): the
  wordings describe what is seen.
- The clinical names behind G-072, G-073, G-075 (lipid or necrotic core, vulnerable plaque, erosion): descriptions only.
- Calcification, cholesterol crystals, new vessels inside the plaque, the glycocalyx (already dropped, Q-12), collagen and
  von Willebrand factor: no row; SCRIPT.md says «гэмтсэн гадаргуу» (Bio IX p. 63) where the platelets stick.
- A name for the deformed red cells of the contracted clot (G-093): description only, and the step stays optional (Q-11).
- «эмбол» (G-084), «судасны тромбоз» (G-095), the bypass operation (G-101), «халдварт бус өвчин» (G-122): textbook words
  the lesson does not need; teacher guide only.
- Drug names (G-104): none in student text unless the physician decides otherwise.
- «нейтрофил» (G-015): only inside the optional stain mode; the scored scanner task uses «цагаан эс».
- «чиглүүлэгч утас» (G-097): the lesson works with one tool word («уян гуурс»); name the wire only if the physician asks.

## 7. Concepts without a defensible wording today

- The clinicians' one-word names for catheter, endothelium and plaque: not seen in any readable authoritative source;
  the proposals above avoid them.
- The unit of blood pressure in Mongolian notation: not found. No pressure value on screen.
- The symbol for speed and the micrometre abbreviation: proposals only (section 2).
- The student's role name ("nano-medic"): no natural Mongolian wording is proposed. SCRIPT.md can address the student
  directly and leave the role unnamed; a coined title would be a new word that teaches nothing.
- "Mild" versus "severe" narrowing as fixed grades, and "vulnerable" as a label: no school words; SCRIPT.md describes
  («люмен бараг нарийсаагүй», «нимгэн бүрхүүлтэй»).
- Anything about the physics of flow beyond G-054 to G-057.

## Open items (kept current so another agent can continue)

- [x] Groups 1-10, G-001..G-156; row counts; coverage of the skeleton's concept list
- [x] Notes N-1..N-5; first-use explanations; sections 1-7
- [x] Check for a Latin letter next to a Cyrillic letter in this file (see the hand-back report for the result)
- [ ] Human review: the 20 questions of section 4 (owner names the teacher and the physician at GATE 1, Q-31)
- [ ] A person opens the Ministry of Health guideline (order А/238 of 2025-06-12; scanned, not machine-readable here)
      and reads off the official words for G-034, G-067, G-096, G-098, G-099, G-102
- [ ] Unread textbook pages that may hold missing words: Bio VIII section 2.6 (respiration; «гуурс»?), Health IX chapter VI
      (first aid; 103?), Bio IX pp. 45, 47, 49, 51, 64-66, the rest of Bio XI (list in R6, "Open questions")
- [ ] After FACTS.md exists: check every first-use explanation against its FACTS row (this file was written in parallel
      with FACTS.md and cites no FACTS id yet)
- [ ] UI_RULES.md owner: allow «×», «%», «=», «/» (section 2); string check H-03: enforce the Avoid column
