# GLOSSARY (owner: biomedical-content-expert)

Status: DRAFT for GATE 1 - written 2026-12-03 from R6 (fact-checked); not approved by a human teacher or physician.
R8 applied 2026-12-03: the words printed in the national heart-attack guideline (`docs/research/R8-moh-guideline-terms.md`,
fact-checked: read by eye from page images by two readers) are worked into the rows, the notes, the first-use lines and the
questions; the platelet row follows Ruling P of `docs/content/FACTS.md`. This agent did not open the page images itself.
Task: T-004 step 2a / 2a-bis. Target: grade 9 (objective Б9.2и, «Биологи IX» section 2.4.2; BACKLOG Q-29).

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
  - `official` (added 2026-12-03) - the Approved word is printed in an official Mongolian source that is not a school
    textbook: the national heart-attack guideline (MoH, below; read by eye, two readers) or, for G-152 only, the two
    official web pages of FACTS F-138. This settles what clinicians and the health service write and how it is spelled; it
    does NOT show that a 14-year-old knows the word. Such a word needs no `[PROVISIONAL]` mark in SCRIPT.md, always gets a
    plain first-use line, and its fitness for grade 9 is still a tick for the teacher / physician (section 4).
- Source abbreviations (all as recorded in docs/research/R6-curriculum-fit.md, fact-checked 2026-12-03; nothing here was
  read again by this agent): Bio IX = «Биологи IX» (3rd edition, 2019); Bio VIII = «Биологи VIII» (3rd edition, 2019);
  Bio XI = «Биологи XI» (3rd edition, 2019; grade 11); Health IX = «Эрүүл мэнд IX» (2019); AB = assessment-criteria book
  2021; PRG = national programme 2019. "Intermed" = a private hospital's patient leaflet, "ikon" = a news item citing the
  Ministry of Health (both: clinical usage, NOT an official term source; URLs in R6, Q4).
  MoH = «Зүрхний шигдээсийн оношилгоо, эмчилгээний заавар», annex to order А/238 of the Minister of Health, 12 June 2025
  (https://moh.gov.mn/uploads/files/34417ee9f0cca3469e215dcf97b0972068c40464.pdf), a scan read by eye in R8: `p0xx` = page
  image number (printed page = image number - 2); "two readers" = R8 as fact-checked: one reader read all 110 page images,
  an independent second reader re-read 60 of them and confirmed 25 of the report's 26 claims (1 unverifiable); a single
  page cited in a row may have been read by the first reader only, and "never printed" rests on one pass for the 50 pages
  not re-read. A text for physicians: it settles official clinical usage, not school usage.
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
| G-004 | blood cells (as a group) | - | «цусны эс» (plural «цусны эсүүд») - as a heading only where every item under it is a cell. A group that includes platelets is written out: «улаан эс, цагаан эс, ялтас» (FACTS Ruling P) | «дүрст элемент» (table heading on Bio IX p. 58; too technical for a label); «цусны эсүүд» as the lesson's own word for a group with platelets in it (it may be quoted as the textbook's wording, for example in the learning outcome) | Bio IX p. 55 («цусны үндсэн эсүүд», a list that includes «ялтас»); AB p. 44 | 7-9 | textbook |
| G-005 | red blood cell | erythrocytus | «улаан эс» (full form «цусны улаан эс») | «эритроцит» as the main label (grade 11 word, Bio XI p. 91); Latin-letter «RBC» | Bio IX pp. 58-59 (figure 2.4.3.1) | 7-9 | textbook |
| G-006 | white blood cell | leucocytus | «цагаан эс» (full form «цусны цагаан эс») | «лейкоцит» as the main label (grade 11 word, Bio XI pp. 91, 117); Latin-letter «WBC» | Bio IX pp. 58, 61 | 7-9 | textbook |
| G-007 | platelet | thrombocytus | «ялтас»; «тромбоцит» once, in brackets, at first use. RULING (FACTS Ruling P, F-158): in this lesson a platelet is NOT called a cell - the noun is «ялтас» alone; the first-use line says once that it is a piece of a cell without a nucleus; no question or button says «аль эс» ("which cell") where a platelet is an option or the answer - it says «юу» / «аль нь» | «тромбоцит» as the main label; «ялтас эс» (AB p. 45; MoH p090, once); «ялтаст эс» (MoH p091); «цусны бүлэгнэлтийн эс» and «бүлэгнүүлэх фактор» (Bio IX p. 55 - a platelet is a cell fragment, not a clotting factor) | Bio IX pp. 58, 62 (figure 2.4.3.6); «тромбоцитууд» p. 55. The textbook's noun is «ялтас» without «эс», and it says itself what a platelet is: «Ялтас - Бөөмгүй, эсийн жижиг хэсгүүд» (p. 58, table 2.4.3.1) and «Ялтас нь бөөмгүй, эсийн жижиг хэсгүүд бөгөөд ясны улаан чөмгөнд үүсэж, цус бүлэгнэхэд оролцдог» (p. 62) - the first-use line quotes this. The same book is loose in its group words: platelets are listed among the «цусны үндсэн эсүүд» (p. 55), the heading on p. 62 asks «... ямар эс оролцдог вэ?», and the curriculum criterion says «ялтас эсүүд» (teacher-guide note; question 21). Clinical word: «тромбоцит» (MoH, usual word, two readers) | 7-9 | textbook |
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
| G-019 | activated platelet | - | PROPOSAL: «идэвхжсэн ялтас» (verb «идэвхжих») | - | Bio IX p. 63 (figure 2.4.3.7) prints the verb as «идэвхижнэ»; the proposal is the dictionary spelling of the same verb. Side evidence: MoH spells the stem «идэвхж-» without the extra и («идэвхжүүлсэн бүлэгнэлтийн хугацаа», p083, one reader). Reviewer decides: textbook spelling or dictionary spelling (question 10) | 7-9 | PROVISIONAL-human |
| G-020 | thin projections of an activated platelet | pseudopodia, filopodia | PROPOSAL: «нарийн сэртэн» | «псевдопод», «филопод» | No school source. Alternative: «хуурамч хөл» (the school word for the false feet of an amoeba, as far as this agent knows - not checked in a textbook). Reviewer decides which (question 13) | none | PROVISIONAL-human |
| | **2. Vessels and wall** | | | | | | |
| G-021 | blood vessel | vas sanguineum | «судас» (full form «цусны судас») | - | Bio IX pp. 55, 62 | 7-9 | textbook |
| G-022 | artery | arteria | «артери» (full form «артерийн судас») | «артер» (3 times, Bio VIII only); «тараагуур судас» as a label (native synonym, Bio VIII pp. 40, 42) | Bio VIII pp. 40, 42, 43; Bio IX pp. 50, 53-55; PRG and AB (Б8.2ж) | 7-9 | textbook |
| G-023 | vein | vena | «вен» (full form «венийн судас») | «хураагуур судас» as a label (native synonym, Bio VIII p. 42) | Bio VIII p. 40; AB (Б8.2ж) | 7-9 | textbook |
| G-024 | capillary | vas capillare | «хялгасан судас» | «капилляр» | Bio VIII p. 40; AB (Б8.2ж) | 7-9 | textbook |
| G-025 | aorta | aorta | «гол судас»; «аорт» once, in brackets, at first use | «гол аорт», «гол артерийн судас» (variants on Bio VIII p. 37); «гол судсууд» for "the main / large vessels" in general (added 2026-12-07, V02 round 2: it reads as "the aortas"; write «том судсууд») | Bio IX p. 54; Bio VIII pp. 37, 40, 43 | 7-9 | textbook |
| G-026 | coronary artery | arteria coronaria | «титэм судас» (first use: «зүрхний титэм судас») | «артерийн титэм судас» (Bio IX p. 53); «коронар судас» | Bio IX pp. 52-54; AB (Б9.2и) | 7-9 | textbook |
| G-027 | left coronary artery | arteria coronaria sinistra | «зүүн титэм судас» | - | Bio IX p. 53 (right, left and left circumflex are named there) | 7-9 | textbook |
| G-028 | left anterior descending artery (the lesson's artery, Q-13) | ramus interventricularis anterior (LAD) | On screen, short form: «зүүн өмнөд уруудах салаа». First use, full form: «зүүн титэм судасны өмнөд уруудах салаа». Teacher guide: the name in the guideline's vessel list, «ховдол хоорондын уруудах салаа (ХХУС)». Where the branch need not be named: «зүүн титэм судас» (G-027) | «зүүн титэм судасны урд салаа» (the earlier proposal: not a printed form; the guideline's word for "anterior" is always «өмнөд», and every printed form keeps «уруудах»); Latin-letter «LAD»; the abbreviation «ХХУС» on screen; any transliteration | MoH prints five forms (two readers): «Ховдол хоорондын уруудах салаа (ХХУС)» (p028, p107); «ховдол хоорондын өмнөд уруудах салаа» (p075, p099); «Зүүн өмнөд уруудах салаа» (p025); «зүүн титэм судасны өмнөд уруудах салаа» (p085); «Зүүн титэм судасны ховдол хоорондын уруудах салаа» (p085). The two chosen here are the p085 form (full; it builds on the textbook's «зүүн титэм судас») and the p025 form (short; the same name without «титэм судасны»); neither contains «ховдол хоорондын», which is opaque at grade 9 (note N-6). No school source (Bio IX p. 53 does not name the branch). Caution: in everyday speech «өмнөд» also means "southern" - the first-use line says where the branch runs. Physician: one tick for the short form (question 7) | none (official clinical source) | official |
| G-029 | artery at the wrist (radial artery) | arteria radialis | «бугуйн артери» (student wording). Teacher guide: the official name is «шууны артери» ("forearm artery") | Latin name; any transliteration | Built from Bio IX p. 50 («бугуйдаа байгаа артерийн судасны цохилохыг»): the same artery where the pulse is counted. MoH prints «шууны артери» (p031, p046, p086, p092; two readers) and never «бугуйн артери»; the student wording stays because the class knows «бугуй» from pulse counting | none | descriptive |
| G-030 | vessel wall | paries vasis | «судасны хана» | - | Bio VIII p. 42; Bio IX p. 55 | 7-9 | textbook |
| G-031 | outer layer of the wall | tunica externa (adventitia) | «гадна давхраа» | «адвентици» | Bio VIII p. 42 (table) | 7-9 | textbook |
| G-032 | middle layer of the wall | tunica media | «дунд давхраа» | «меди» | Bio VIII p. 42 (table) | 7-9 | textbook |
| G-033 | inner layer of the wall | tunica intima | «дотор давхраа» | «дотоод давхарга» (figure 2.8.3 label), «дотоод давхраа» (Bio XI p. 87), «судасны дотор хана» (Health IX p. 48; note: MoH p009 uses exactly this phrase - official clinical usage, still not the grade 8 term), «интима» | Bio VIII p. 42 (table and text) | 7-9 | textbook |
| G-034 | endothelium (the single sheet of flat cells that lines the vessel) | endothelium | «дотор давхрааны эс» (the cells); the lining as a whole stays «дотор давхраа» (G-033). No international word on screen. Teacher guide: the guideline's phrase, quoted as printed, «титэм судасны эндотелийн үйл ажиллагааны алдагдал» (the lining of the coronary artery no longer works normally) | a nominative «эндотел» or «эндотели» made up from the genitive (MoH prints only «эндотелийн»; which base form is right cannot be read off it and must be written down by the physician); «эндотелийн эс» on screen | No named layer in any textbook read. Built from «дотор давхраа» (Bio VIII p. 42) + «эс»; supported by «нэг эгнээ хавтгай эсээс бүтсэн» (Bio XI p. 87, capillary wall). MoH: «эндотелийн» twice, in one phrase (p009, p024; two readers) - the international word is in official use, in the genitive only; «дотор давхраа» is not printed there. Alternative wording: «дотор давхрааны хучуур эс». Open only if a bracket is ever wanted: the base form (question 2; note N-2) | none | descriptive |
| G-035 | smooth muscle | textus muscularis levis | «гөлгөр булчин» | - | Bio VIII p. 42 | 7-9 | textbook |
| G-036 | connective tissue | textus connectivus | «холбогч эд» | - | Bio VIII p. 42 | 7-9 | textbook |
| G-037 | lumen | lumen | «люмен» | «судасны суваг» (Bio XI p. 85), «хөндий» (means the vena cava in «хөндий вен») | Bio VIII p. 42 (figure 2.8.3) | 7-9 | textbook |
| G-038 | surface (of the wall, of a wound) | - | «гадаргуу» | - | Bio IX pp. 62-63 | 7-9 | textbook |
| G-039 | branch, branch point | ramus, bifurcatio | «салаа» (verb «салаалах»; branch point: «судас салаалсан газар») | «бифуркаци» | MoH: «салаа» in every branch name and «салаанууд» (p025, p028, p085, p099; two readers). Everyday word; not on a textbook page read. The verb and the phrase for the branch point are this agent's (bulk tick, question 14) | none (official clinical source) | official |
| G-040 | valve | valva | «хавхлаг» | «хавхлага» (Bio XI pp. 87-88), «хавхалга» (AB pp. 35, 45) | Bio IX pp. 43, 44, 53, 56; Bio VIII p. 42 | 7-9 | textbook |
| | **3. Heart** | | | | | | |
| G-041 | heart | cor | «зүрх» | - | Bio IX p. 52 | 7-9 | textbook |
| G-042 | heart muscle | myocardium | «зүрхний булчин»; short form «булчин» (inflected «булчинд», «булчингийн») only after the full form has been shown on the route (declared 2026-12-03 for the QA re-check m-8; where the full form comes first on each route: SCRIPT section 25) and only where no other muscle is in view or named (never for the smooth muscle of the artery wall, G-035) | «миокард»; «булчинлаг хана» as a synonym (it means the muscular wall of a chamber, Bio IX p. 44) | Bio IX pp. 48, 55; Health IX p. 48 | 7-9 | textbook |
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
| G-061 | narrowing | stenosis | «нарийсал» (full form «титэм судасны нарийсал»; the diagnosis of Bat's grandfather, Update 01: «зүрхний титэм судасны нарийсал»; D-053 key term 1, the same form - the teacher's draft «зүрхний титэм судас нарийсал» takes the genitive «судасны» in the noun phrase) | «стеноз» | Bio IX p. 54 (figure 2.4.2.1); the teacher's slide 1 («зүрхний титэм судасны нарийсалтай гэсэн онош») | 7-9 | textbook |
| G-062 | blockage | occlusio | «бөглөрөл» (full form «титэм судасны бөглөрөл») | «окклюзи» | Bio IX p. 54; Health IX p. 48 | 7-9 | textbook |
| G-063 | the wall grows outward before the lumen narrows (expansive remodelling) | - | no term on screen; wording «хуримтлал эхлээд гадагшаа томордог» | «ремоделинг» | Built from «хуримтлал», «томрох» (Bio IX p. 55); everyday word «гадагшаа» | none | descriptive |
| | **5. Plaque and disease** | | | | | | |
| G-064 | cholesterol | cholesterolum | «холестерин» | «холестрин» (five times, all on Bio IX p. 55; also the teacher's D-053 draft); «LDL холестерин» on the headset (Latin letters; G-066) | Bio IX p. 53; Health IX p. 48; Bio XI pp. 85-86 | 7-9 | textbook |
| G-065 | fat | adeps, lipidum | «өөх тос» (short «өөх») | «липид» (not seen on any page read) | Bio IX pp. 53, 55 | 7-9 | textbook |
| G-066 | LDL particle (and oxidised LDL) | lipoproteinum densitatis humilis (LDL) | no name on screen, in any alphabet (SCRIPT ruling R-2); wording at first use «холестерин зөөвөрлөдөг жижиг хэсэг», afterwards the short form «холестерины жижиг хэсэг» (strip note: «холестерины хэсэг»); inside the wall: «ханан дотор өөрчлөгдсөн холестерин». Teacher guide only: the guideline's abbreviation «БНЛП» with the Latin letters in brackets | the Latin-letter abbreviation; «муу холестерин»; any word for "oxidised" | Built from «холестерин» (Bio IX p. 53), «зөөвөрлөх» (Bio IX pp. 57-58), «эсийн жижиг хэсгүүд» (pattern on Bio IX p. 58), «өөрчлөн» (Bio IX p. 63) | none | descriptive |
| G-067 | plaque (atherosclerotic) | plaque, atheroma | «өөхний хуримтлал» (short, after first use: «хуримтлал»). The clinicians' word follows ONCE, in brackets, at first use: «өөхний хуримтлал (товруу)»; the teacher guide uses «товруу» / «атеросклерозын товруу». The physician may strike the bracket for grade 9 (question 3). D-053 RULING (2026-12-11, `docs/reviews/bio-2026-12-11-teacher-spec.md` defect 15): the biology teacher uses «товруу» as her main word (steps 3-5, quiz Q3-Q4), which answers question 3 "yes" and goes further. ON ROUTE V (the D-053 lesson) the first use stays the pair «өөхний хуримтлал (товруу)» (step 3) and the SHORT form afterwards is «товруу», not «хуримтлал»; the route V rows that say «хуримтлал» are rewritten in the same pass so that one route uses one word. The Update 01 route keeps «хуримтлал». The teacher confirms (question 42); if she prefers «хуримтлал», the swap goes the other way | «наалдац» (Bio XI p. 85: suggests a deposit stuck ON the wall); «үрэвсэл» as the name of the lump (Bio IX p. 55 usage); «товруу» as the main label or without the plain wording beside it (an unexplained clinical word for a 14-year-old) | Bio IX p. 55 prints «өөхний хуримтлал бүхий үрэвсэл» and «өөх тос хуримтлагдаж». Other school descriptions: «холестерины бөөгнөрөл» (Health IX p. 48), «наалдац» (Bio XI p. 85). No one-word term in any school source. MoH: «товруу», «атеросклерозын товруу», about ten occurrences on three pages (p009, p024, p084; two readers) - the official clinical word; «өөхний хуримтлал» is not printed there (note N-3) | 7-9 (wording); official clinical source (bracket word) | descriptive |
| G-068 | atherosclerosis | atherosclerosis | «судасны хатуурал»; first use «судасны хатуурал (атеросклероз)». D-053 (2026-12-11): first use on route V and in the key-term list the textbook's full form «артерийн судасны хатуурал (атеросклероз)» (= the teacher's key term 2); short form «судасны хатуурал». "Hardening" is the disease's NAME: no line says the whole artery turns hard (the plaque's core is soft, FACTS F-080, F-223) | «артериосклероз»; «склероз» alone; «артерийн хатуурал» (not the printed form; one term); «атросклероз» (the spelling of the teacher's quiz slide, D-064, 2026-12-14: written «атеросклероз») | Bio IX pp. 52, 54 («артерийн судасны хатуурал-атеросклероз») | 7-9 | textbook |
| G-069 | coronary artery disease | morbus coronarius | «зүрхний титэм судас нарийсах өвчин» | «зүрхний ишеми өвчин» and other clinical names | Bio IX p. 52 (section title); PRG and AB (Б9.2и); the teacher's slides 2 and 14 («Титэм судас нарийсах өвчны шалтгааныг загварчлах»). Round 4 (2026-12-05): on the worksheet homework (table 2, F-170) this term stands for the guideline's «зүрхний ишеми» (ischaemic heart disease = coronary heart disease, NHLBI; FACTS F-170 round 4); the teacher guide names both | 7-9 | textbook |
| G-070 | inflammation | inflammatio | «үрэвсэл» - for the process only, never as the name of the plaque | «үрэвслийн эс» as a cell name (the teacher's D-053 draft, step 3: can be heard as "infected cells"; the cells are «цагаан эс», G-006) | Bio IX p. 55 | 7-9 | textbook |
| G-071 | fibrous cap | - | PROPOSAL: «холбогч эдийн бүрхүүл» (short, after first use: «бүрхүүл») | «фиброз», «капсул» | No term in a school source; Bio IX p. 55 only says the lump has a «хатуу давхарга». Built from «холбогч эд» (Bio VIII p. 42) + «бүрхүүл» (a school word as far as this agent knows - not on a page read). Alternatives: «хатуу давхарга» (textbook; "hard" misleads for a thin cap, and «давхарга» collides with the wall layers); «таг». Reviewer decides (question 8) | none | PROVISIONAL-human |
| G-072 | lipid core (necrotic core) | - | «хуримтлалын зөөлөн өөхөн хэсэг» (short label «өөхөн хэсэг») | «цөм» (also used for a cell nucleus); «липид», «некроз» | Built from «хуримтлал», «өөх» (Bio IX p. 55), «хэсэг» (Bio IX p. 56); everyday word «зөөлөн» | none | descriptive |
| G-073 | thin-capped (vulnerable) plaque | - | «нимгэн бүрхүүлтэй хуримтлал» | "vulnerable", "unstable" in any transliteration | Built from «нимгэн» (Bio VIII p. 42), G-071 and G-067; changes if those two change | none | descriptive |
| G-074 | rupture (of the cap) | ruptura | «хагарах» (noun «хагарал»). Teacher guide: clinicians say «товруу задрах» | «тэсрэх», «дэлбэрэх» (frightening and wrong) | Bio IX p. 55; Health IX p. 48. Clinical usage differs: MoH says «задрах», paired with «шархлах» (to ulcerate), for the plaque (p009, p024, p084; two readers); it prints «хагарах» too, but only for an aneurysm that may burst (p050) - "not used for the plaque", not "not used". The textbook verb stays for students | 7-9 | textbook |
| G-075 | erosion (clot on a plaque that has not ruptured; R1 rec. 12) | erosio | no term on screen; wording «гадаргуугийн гэмтэл» | «эрози» | Built from «гэмтсэн гадаргуу» (Bio IX p. 63) | none | descriptive |
| G-076 | too little blood reaches the muscle (ischaemia) | ischaemia | «цус дутагдах» | «ишеми» | Bio IX p. 55 («Зүрхний булчинд цус дутагдахад»). MoH uses «ишеми» and the native «цусан хангамжийн хомсдол» (p009, p014, p080, p091): the native phrase is a bridge for the teacher guide | 7-9 | textbook |
| G-077 | angina | angina pectoris | «бах» | «стенокарди» | Bio IX p. 55 | 7-9 | textbook |
| G-078 | chest pain | - | «цээжээр өвдөх» (noun «цээжний өвдөлт») | - | Bio IX p. 55 («цээжээр хатгуулж өвддөг», «өвдөлт») | 7-9 | textbook |
| G-079 | heart attack (myocardial infarction) | infarctus myocardii | «зүрхний шигдээс»; «инфаркт» once, in brackets, at first use on each route; short form after first use: «шигдээс». D-053 key term 3, the same form (spelling «инфаркт»; the teacher's draft "infact") | «инфаркт» as the main label; «инфакт» | Bio IX pp. 52, 54, 56; Health IX pp. 47-48 | 7-9 | textbook |
| G-080 | death of tissue | necrosis | «үхжил»; verb «үхжих» (forms in use: «үхжинэ», «үхжсэн», «үхжээгүй») | «некроз» | Bio IX pp. 54, 56; Health IX p. 48 | 7-9 | textbook |
| G-081 | scar | cicatrix | PROPOSAL: «сорви» | «фиброз» | Everyday word; not on a textbook page read. MoH prints the derived noun «сорвижилт» (scarring; p028, p049, p066; two readers): the root is in official use, the bare noun is not printed - so the row stays provisional. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-082 | heart failure | insufficientia cordis | «зүрхний дутагдал». Teacher guide: the clinical term is «зүрхний дутмагшил» | «зүрхний дутмагшил» on screen (the guideline's term, abbreviation «ЗД», throughout: p015, p059, p107; two readers; not the grade 9 form) | Bio IX pp. 52, 56. MoH prints the textbook form once, as a figure label «Зүрхний цочмог дутагдал» (p007; small print, reading confidence medium, a person should look) | 7-9 | textbook |
| G-083 | stroke | apoplexia cerebri | «цус харвалт» | «инсульт», «тархины харвалт» | Health IX pp. 47-48. MoH prints «тархины цус харвалт» (p037, p096) and «тархины харвалт» (p047) | 7-9 | textbook |
| G-084 | embolus: a piece of clot or plaque debris carried by the blood that blocks a small vessel (on screen since Update 01: the U-5 step, the teacher's step 4; FACTS F-190) | embolus | «эмбол»; first-use line «Эмбол: цусаар зөөгдөж, жижиг судсыг бөглөдөг хэлтэрхий.» (wording for review); one new term on that panel. D-053 (2026-12-11; key term 5): first-use line on route V «Эмбол: бүлэн эсвэл товруугаас салж, цусаар зөөгдөн жижиг судсыг бөглөдөг хэлтэрхий.» (clot OR plaque material, FACTS F-190); step 5c sentence «Бүлэнгээс жижиг хэлтэрхий салж, урсгалаар зөөгдөн зүрхний булчин доторх маш нарийн судсыг бөглөж болно. Үүнийг эмбол гэнэ.» - always after the blocking clot, never as THE cause of the heart attack | «тромбоэмбол» and other clinical compounds; «эмбол» for the clot AT the crack (that is «бүлэн», G-086) | Bio IX pp. 52, 55; the teacher's slides (step 4: «Бүлгэнэсэн тромбууд салж жижиг хэлтэрхий эмболыг үүсгэдэг») | 7-9 | textbook |
| G-085 | cardiovascular disease | - | «зүрх судасны өвчин» | - | Bio IX p. 56 and Health IX p. 47 («зүрх судасны өвчлөл»); Bio IX p. 54 («зүрхний титэм судасны өвчин») | 7-9 | textbook |
| | **6. Clot** | | | | | | |
| G-086 | blood clot, thrombus | thrombus | «цусны бүлэн» (short «бүлэн»); «тромб» once, in brackets, at first use (D-053 key term 4 «цусны бүлэн (тромб)»: the same form; the teacher's «бүлгэнэсэн тромбоос» is said on screen as «бүлэнгээс») | «тромбо» (figure label, Bio IX p. 55); «тромб» as the main label; «нөж» | Bio IX pp. 52, 55; Health IX p. 48. MoH: «бүлэн» throughout; «тромб» alone is never printed there. D-064 (2026-12-14, the teacher's quiz): «тромб» may stand in the naming sentence «Үүссэн бүлэнг тромб гэнэ» (Q4 option c; form of «Үүнийг эмбол гэнэ») and in the bracket «Бүлэн (тромб)» (Q5 stem); the slide's «Тромб нь ...», «Тромбууд ...» (тромб as the subject) stay off screen | 7-9 | textbook |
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
| G-096 | catheter | catheter | RULING: the student reads «уян гуурс» (first use «урт, нарийн уян гуурс») and no clinical word. No short form: every on-screen mention, the menu included, says «уян гуурс» (2026-12-03, QA review of SCRIPT). The teacher guide gives the two clinical words as printed: «сэтгүүр» (the guideline's native word; «зүрх сэтгүүрдэх лаборатори» = catheter laboratory) and the loan «катетер» | on screen: «сэтгүүр» (a specialist word, one letter away from the everyday «сэтгүүл», magazine), «катетер», «зонд»; anywhere: the spelling «катетр» (printed once, against «катетер» twice) | No school source; Bio XI p. 86 describes the stent procedure without any word for it. MoH (two readers): «сэтгүүр» p003 (twice); «зүрх сэтгүүрдэх лаборатори» p019, p032, p044, p093; «катетер» p022 (twice); «катетр» p014 (once; the е is the one letter in doubt, reading confidence medium); «уян гуурс» is never printed. «гуурс» is printed for a nasal oxygen tube (p020) and in «гуурсан хоолой» (the bronchi; p044, p077): an ordinary word, which supports the plain wording. Also seen: the Intermed leaflet's «урт уян гуурс» (clinical usage, tool-read). Fallback: «нарийн уян хоолой» («хоолой» is printed on Bio IX p. 59). Teacher: one tick that the class understands «гуурс» (question 1; note N-1) | none | descriptive |
| G-097 | guide wire | - | «чиглүүлэгч утас»: the official word «чиглүүлэгч» with the plain word «утас» (wire) added; short form after first use: «утас» (so «утас» names nothing else on screen: the stent strut is «торны саваа», a drawn protein is «шугам»). Teacher guide: clinicians say «чиглүүлэгч» alone | «нарийн утас» as the name (not printed); «чиглүүлэгч» alone on screen (it does not tell a student what kind of thing it is) | MoH: «чиглүүлэгч», four places on three pages (p047 twice, p048, p050; two readers), never with «утас». The addition «утас» is this agent's (one tick, question 9). The wire is named on screen because the student steers it (SCENES S4-03) | none (official clinical source) | official |
| G-098 | balloon (of the catheter) | - | «баллон» | «бортого» (Bio XI p. 86, grade 11: teacher guide only, as the link to that book; never printed in the guideline); «бөмбөлөг» (never printed in the guideline) | MoH: «баллон» (p045, p047, p051, p052, p061, p099; two readers), for example «титэм судсыг баллоноор тэлэх». Also the Intermed leaflet and the ikon news item (clinical usage). Caution: in everyday Mongolian the word also means a gas cylinder, as far as this agent knows - the first-use line says what the thing is (note N-5) | none (official clinical source); «бортого»: 11 | official |
| G-099 | stent | stent | «стент»; first use «стент (тэлэгч)» | «судас тэлэгч» as a gloss or a name for the stent (in the guideline it is a vasodilator DRUG: «Нитроглицерин нь хүчтэй судас тэлэгч юм», p021; the verb «судас тэлэх» for the drug on p014, p017); «стенд» (the spelling of Bio XI p. 86; in everyday Mongolian a display stand; never printed in the guideline); «тэлэгч» alone as the main label (the lesson keeps one main word, the one a family hears) | MoH (two readers): «стент» p003, p010, p045-p048, p050, p073, p099, p107; the native «тэлэгч» throughout (the guideline's dominant word); pairings «тэлэгч буюу стент» (p045), «Тэлэгч (стент)» (p046, p073). Also clinical usage: Intermed leaflet, ikon news item, sonin.mn interview of 2021-04-20 («Стент буюу тэлэгч»). Teacher guide: «Биологи XI» p. 86 prints «стенд»; the guideline mostly says «тэлэгч» (note N-4) | none (official clinical source); «стенд»: 11 | official |
| G-100 | the balloon-and-stent procedure (coronary angioplasty) | angioplastica coronaria (PCI) | «судас сэлбэх ажилбар» (higher-grade term: extension label only); plain action on screen: «стент тавих» | «ангиопластик»; the Latin-letter abbreviation; the guideline's abbreviation «ТиСДЭ» on screen | Bio XI p. 86. MoH: «стент тавих» and «тэлэгч тавих» throughout (p004, p005, p045-p047, p081, p092, p093; two readers) - the plain action is official usage; «судас сэлбэх» is never printed there. The official name, for the teacher guide: «титэм судсан дотуурх эмчилгээ (ТиСДЭ)» (p005, p045) | 11 | textbook-11 |
| G-101 | bypass operation (not planned on screen; teacher guide only) | - | «титэм судас шилжүүлэх хагалгаа» (higher-grade term) | «шунт» | Bio XI p. 86. MoH does not print this phrase; it says «титэм судасны мэс засал (ТиСМЗ)» and «судас залгах мэс засал» (p005, p085) - the teacher guide gives both | 11 | textbook-11 |
| G-102 | picture of the coronary arteries (the angiography screen of Scene 4) | angiographia coronaria | «титэм судасны зураг». Extension label and teacher guide: «ангиографи» | «судасны рентген зураг» (the earlier proposal: the guideline uses «рентген» only for the chest X-ray, p030); «ангиограф» (not printed); the abbreviation «ТиСДО» | MoH (two readers): «титэм судасны зураг авах (шинжилгээ)» p077, p085, p088 - the approved wording is the noun phrase inside it; «ангиографи» p004, p010, p023, p035, p076, p092 (spelling settled, with the final и); formal name «титэм судсан дотуурх оношилгоо (ТиСДО)» p028, described there as a picture taken with a contrast agent («тодосгогч бодис»; three spellings of that word are printed). No school source. Teacher: one tick that the plain phrase is enough (question 11) | none (official clinical source) | official |
| G-103 | clot-dissolving medicine | fibrinolyticum | «бүлэн уусгах эм» | drug names | Built from «бүлэн» (Bio IX p. 55) and «уусдаг», «уусдаггүй» (Bio IX pp. 62-63); everyday word «эм». MoH prints the same words: «бүлэн уусгах эмчилгээ (БУЭ)» throughout, «Бүлэн уусгах эм хийсэн» (p099) | none | descriptive |
| G-104 | aspirin | acidum acetylsalicylicum | RULING: not named in student text (the lesson says that the ambulance staff and the doctor give medicine; FACTS F-117, F-173). Teacher guide: «аспирин» | any dose; any instruction to take a medicine | MoH: «аспирин» throughout (p020, p021, p039-p042 and others; two readers) - spelling settled; given as part of first aid by ambulance and hospital staff (p020). No school source; Bio XI p. 86 speaks of medicines in general words only. Naming it is a teaching decision; the physician may overrule (question 12) | none (official clinical source) | official |
| G-105 | wrist | carpus | «бугуй» | - | Bio IX p. 50 | 7-9 | textbook |
| | **8. Risk factors and health** | | | | | | |
| G-106 | risk factor | - | «эрсдэлт хүчин зүйл» (plural «эрсдэлт хүчин зүйлүүд») | the second plural «хүчин зүйлс» (Health IX p. 8); «риск» | Bio IX p. 53; Health IX p. 8 | 7-9 | textbook |
| G-107 | smoking | - | «тамхи татах» (noun «тамхины хэрэглээ») | «тамхичин» for a person of the story (it labels the person) | Health IX pp. 47-48; Bio IX pp. 53, 56 | 7-9 | textbook |
| G-108 | second-hand smoke | - | «дам тамхидалт» (higher-grade term) | - | Bio XI p. 86 | 11 | textbook-11 |
| G-109 | high blood pressure | hypertensio arterialis | «цусны даралт ихсэх» | «артерийн гипертензи»; «даралттай». The Health IX form «артерийн даралт ихсэх» (p. 47) is for the teacher guide only | Bio IX p. 55 | 7-9 | textbook |
| G-110 | raised cholesterol in the blood | hypercholesterolaemia | «цусан дахь холестерин, өөх тосны хэмжээ нэмэгдэх» (short card label «цусан дахь холестерин ихсэх») | - | Bio IX p. 53 (table of risk factors) | 7-9 | textbook |
| G-111 | diabetes | diabetes mellitus | «чихрийн шижин». D-053 risk card (under "can be changed"): ONLY with the gloss «Чихрийн шижин (эмчилж, хяналтад байлгаж болно)» - type 1 cannot be prevented (FACTS F-220) | «диабет»; «чихрийн шижин өвчин» on a card (the teacher's draft: the card is short); any wording that blames a person with diabetes | Bio IX p. 75 | 7-9 | textbook |
| G-112 | obesity | obesitas | «таргалалт» | adjectives applied to a person | Bio IX p. 53 | 7-9 | textbook |
| G-113 | physical inactivity | - | «хөдөлгөөний хомсдол» (D-053 risk card and quiz Q5 key) | «хөдөлгөөний дутагдал» (the teacher's D-053 draft; one term per concept) | Bio IX p. 53 | 7-9 | textbook |
| G-114 | exercise | - | «дасгал хөдөлгөөн»; card label on a page of four cards (7 characters a line): «дасгал» | - | Bio IX pp. 50, 56 | 7-9 | textbook |
| G-115 | stress | - | «бухимдал (стресс)» | - | Bio IX p. 53 | 7-9 | textbook |
| G-116 | salt intake | - | «давсны хэрэглээ»; card label on a page of four cards: «давс»; on a page of three cards: «давсны хэрэглээ их» (much salt) | the textbook's amount on Bio IX p. 56 (a FACTS matter; not to be copied) | Bio IX p. 53 | 7-9 | textbook |
| G-117 | alcohol use | - | «архины хэрэглээ» | - | Bio IX p. 53 (printed as «архи, тамхины хэрэглээ») | 7-9 | textbook |
| G-118 | heredity, family history | - | «удамшил»; D-053 risk card «Удамшил (гэр бүлд зүрхний өвчин байх)» (heredity: heart disease in the family; the teacher's «удамшил, гэр бүлийн түүх») | «удамшлын өвчин» for coronary disease (here heredity is a risk factor, not an inherited disease) | Bio IX pp. 53, 56; AB p. 45 | 7-9 | textbook |
| G-119 | food rich in fat | - | «өөх тос ихтэй хоол» | any word that shames a food or a family's cooking | Bio IX p. 56 | 7-9 | textbook |
| G-120 | prevention | - | «урьдчилан сэргийлэх» | - | PRG and AB (Б9.2и); Bio IX p. 53 | 7-9 | textbook |
| G-121 | way of life | - | «амьдралын хэвшил» | «амьдралын буруу хэвшил» (the wording of AB p. 45; it blames) | Health IX p. 8; AB p. 45. MoH says «амьдралын хэв маяг» (p014, p032, p093, p094) and never «амьдралын хэвшил»: the textbook form stays for students, the teacher guide may give both | 7-9 | textbook |
| G-122 | noncommunicable disease (teacher guide) | - | «халдварт бус өвчин» | - | Health IX p. 8 | 7-9 | textbook |
| G-123 | age | - | «нас» (for example «65 настай», Bat's grandfather, FACTS F-183; was «52 настай» before Update 01) | - | Bio IX p. 54 (figure with ages 10 to 50) | 7-9 | textbook |
| | **9. Lesson and instrument words** | | | | | | |
| G-124 | magnification | - | «өсгөлт» | «томруулалт» (this noun is in none of the six textbooks searched for R6b); «зум» | R6b: grade 6-11 textbooks, for example grade 9 p. 20 («Өсгөлтийн зэрэг»); PRG and AB objective Б9.2а («өсгөлтийг тооцох») | 7-9 | textbook |
| G-125 | to magnify; shown enlarged | - | «томруулах»; label «томруулж үзүүлэв» | - | R6b: grade 9 p. 20 (verb forms «томруулж», «томруулан») | 7-9 | textbook |
| G-126 | actual size | - | «бодит хэмжээ» (higher-grade term, but plain words) | - | R6b: objective 11.3д of the assessment book («бодит хэмжээг») | 11 | textbook-11 |
| G-127 | scale | - | PROPOSAL: no separate word on screen; the scale line uses «өсгөлт» and «бодит» (see "Numbers and names"). If a heading is needed: «масштаб» | - | «масштаб» is a school word of geography and mathematics as far as this agent knows; not on a page read. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-128 | micrometre | micrometrum | PROPOSAL: «мкм»; in words «микрометр» | the Latin-letter symbol; «микрон» | Not seen in the pages read for R6 or R6b; objective Б9.2а asks for sizes in «мм». Reviewer (teacher) decides: «мкм» with a one-line explanation, or millimetres only (question 15) | none | PROVISIONAL-human |
| G-129 | slowed down (time scale of the flow scenes) | - | PROPOSAL: «удаашруулсан»; verb «удаашруулав»; in a sentence «... орчим дахин удаан»; strip VALUE (UI-52, four values share 36 characters) the factor, the sign and «удаан»: «{F}× удаан»; with «ойролцоогоор» or «орчим» wherever the factor is named in a sentence (FACTS F-151: "about") | «слоу моушн» | Everyday word; not on a page read. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-130 | sped up (decades in minutes; the clot replay) | - | PROPOSAL: «хурдасгасан»; strip VALUE of the replay: the factor, the sign and «хурдан» («{R}× хурдан»); in a sentence «... орчим дахин хурдан» | - | Everyday word from «хурд» (Bio VIII p. 43). Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-131 | thinned cell density (Q-08) | - | wording «N улаан эс тутмын 1-ийг үзүүлэв»; strip short form «N улаан эсээс 1»; N is computed by the build (several hundred: FACTS F-148 as amended) - the earlier example «20» is withdrawn and may stand on no label; true density: «бодит цус» | «бүх эс» ("all cells": platelets are in the group, Ruling P) | Built from «улаан эс» (Bio IX p. 58); everyday words | none | descriptive |
| G-132 | not the real colour | - | wording «бодит өнгө биш» | - | Built from «бодит» (as G-126); everyday words | none | descriptive |
| G-133 | model | - | «загвар» | - | Bio IX p. 60; PRG and AB (Б8.2з, Б9.2з: «загварчлан») | 7-9 | textbook |
| G-134 | microscope | microscopium | «микроскоп» | - | PRG and AB (Б7.2ж) | 7-9 | textbook |
| G-135 | stain; to stain (the scanner's stain mode, Q-10) | - | «будагч бодис»; verb «будах»; button «Будах», state label «Будсан» | - | R6b: grade 7 p. 78 and grade 8 p. 61 («будагч бодис»); grade 6 p. 67 («будах») | 7-9 | textbook |
| G-136 | prepared slide (link to the grade 7 lesson) | - | «байнгын бэлдмэл»; short form «бэлдмэл»; a stained one «будсан бэлдмэл» | «слайд», «препарат» | PRG and AB (Б7.2ж) | 7-9 | textbook |
| G-137 | to identify, to tell apart (the scanner task) | - | «ялган таних»; log label «Ялган таньсан зүйл» (things identified: not "cells", FACTS Ruling P) | «скан хийх» | PRG and AB (Б7.2ж, Б8.2ж) | 7-9 | textbook |
| G-138 | scanner | - | PROPOSAL: «таних багаж» | - | No source. Alternative: «сканер» (loan word; spelling not checked). Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-139 | dial (magnification dial, time dial, age dial, clock dial) | - | «өсгөлтийн тохируулга»; «цагийн тохируулга» (also the clock dial of S3-06); «насны тохируулга» (the age dial of Scene 2, added 2026-12-03); short form «тохируулга» alone where only one dial is in the control slot | «дамар», «товч» for a dial (R6b: not textbook words) | Built from «өсгөлт» (G-124) and «тохируулга» (R6b: grade 11 p. 38, «том тохируулга», «жижиг тохируулга») | none | descriptive |
| G-140 | task | - | «даалгавар» | - | Bio IX p. 52 | 7-9 | textbook |
| G-141 | experiment | - | «туршилт» | - | Bio IX p. 50 | 7-9 | textbook |
| G-142 | prediction; to predict | - | «таамаглал»; «таамаглах»; hint line of every prediction (UI-86): «Таамаглахад л болно: буруу хариулт үгүй.» | - | PRG and AB (Б9.2и: «таамаглан хэлэлцэх») | 7-9 | textbook |
| G-143 | step; skip step | - | «алхам»; full name «Алхам алгасах» (menu title, captions that teach the control); control-bar word (one word, UI_RULES C.2a budget 10: 7 characters): «Алгасах»; armed-state hint line «Алгасах уу? Дахин дараарай.» | - | MoH: «1-р алхам» to «6-р алхам» (p091-p093; two readers) - the noun is in official use for a step of a procedure. The button wording is an interface string in use in the sibling app (bulk tick, question 14) | none (official clinical source) | official |
| G-144 | menu; back to menu | - | PROPOSAL: «цэс»; full name «Цэс рүү буцах» (captions that teach the control); control-bar word (one word, UI_RULES C.2a budget 10: 4 characters): «Цэс» | «меню» | Interface words; in use in the sibling app. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-145 | pause; rest break | - | PROPOSAL: button «Түр зогсоох»; rest break «Амралт» | «пауз» | Everyday words. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-146 | score | - | «оноо» | - | MoH: «эрсдэлийн оноо» (a clinical risk score; p078, p107; two readers). Everyday word | none (official clinical source) | official |
| G-147 | start; continue; exit | - | PROPOSAL: «Эхлэх»; «Үргэлжлүүлэх»; «Гарах» (sentence case: UI_RULES RU-04 allows no string in all capitals; the shell's «ЭХЛЭХ», «ГАРАХ», «ВИРТУАЛ ОРЧИНД ОРОХ» change) | all-capital forms | Shell strings in use (first and third, in capitals today); everyday words. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-148 | virtual environment | - | PROPOSAL: «виртуал орчин» | Latin-letter abbreviations | Shell string in use; loan word. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-149 | cockpit | - | PROPOSAL: «бүхээг» | «кабин» | Everyday word. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-150 | question; answer; correct; try again | - | PROPOSAL: «асуулт»; «хариулт»; «Зөв»; «Дахин оролдоорой» | «Буруу» as the only feedback a student gets | Everyday words. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-151 | patient | - | «өвчтөн» | «үйлчлүүлэгч», «эмчлүүлэгч» (also printed in the guideline; one word per concept) | MoH: «өвчтөн» throughout (two readers). Everyday word | none (official clinical source) | official |
| | **10. Emergency** | | | | | | |
| G-152 | emergency telephone number | - | «103» (always in digits). SPOKEN (narration, D-050, bio 2026-12-10): digit by digit as dialled, «нэг тэг гурав», as a separate audio file keyed to the current string (no file for the string = no number audio); the teacher may confirm the spoken form. ONE changeable string, kept in one place in the build and never fused with a case ending or another word (FACTS F-138: confirmed as of 2026-12-03, EXPIRES - the two official pages are opened again in the week before every release) | the number written in words or split into digits; «112»; «103 эсвэл 112» ("103 or 112"); any other number (all: F-138, rule 4) | FACTS F-138: the number shown by the capital's ambulance service (https://www.103.ub.gov.mn/) and listed for "Ambulance" in the regulator's numbering plan, both read through the fetch tool by the R9 checker on 2026-12-03, not by this agent and not by a person. A government decision of 2025 moves the service numbers to 112 in phases; no page read says the switch has happened. Not printed in MoH (all 110 pages were looked at for it); not in the textbook pages read (Health IX chapter VI, first aid, p. 79 on, was not read). A person in Mongolia confirms before release (question 16) | none (official web pages) | official |
| G-153 | ambulance, emergency medical help | - | «түргэн тусламж» | «яаралтай тусламж» for the ambulance (in the guideline it means emergency care in general) | MoH: «түргэн тусламж» throughout, also «түргэн тусламжийн баг / эмч / машин / төв» (p004, p012, p019-p021, p032, p091, p093, p103; two readers) | none (official clinical source) | official |
| G-154 | to call the ambulance | - | «түргэн тусламж дуудах»; action line «Түргэн тусламж дуудаарай: {EMERGENCY_NUMBER}» - the number stands alone after the colon as the token of the one changeable string of G-152 (103 as of the FACTS F-138 check; never typed into a wording) | «яаралтай тусламж дуудах»; «түргэн тусламжид хандах» as the action line (printed on p012, but formal: "turn to") | MoH: «түргэн тусламж хэрхэн дуудах» (p021), «дуудлага өгөх» (p019, p093), «түргэн тусламжид хандана» (p012; two readers). The earlier proposal «103 руу залгах» is an everyday phrase without a source (in the guideline «залгах» occurs only for joining vessels); it stays the alternative the teacher may prefer (question 16). The imperative form «дуудаарай» is this agent's | none (official clinical source) | official |
| G-155 | first aid | - | «анхны тусламж» | - | Health IX contents page (title of section 6.1, p. 79) | 7-9 | textbook |
| G-156 | warning signs of a heart attack (the three on-screen lines of FACTS F-135) | - | PROPOSAL: «цээжээр өвдөх, эсвэл дараад, шахаад байх мэт мэдрэмж»; «өвдөлт гар, мөр, эрүү, нуруу руу дамжих»; «амьсгаадах, хүйтэн хөлс гарах, дотор муухайрах» | «цээжээр хүчтэй өвдөх» as the only chest sign (the earlier proposal: F-135 - a mild pressure counts too); any duration such as «20 минут» (F-174: a clinician's criterion; said to a bystander it reads as "wait"); a longer list than F-135 allows; any wording that makes a student diagnose a relative; chest pain "missing in women" as an exception (F-135) | The WHICH is FACTS F-135; the HOW is built from words the guideline prints (two readers): «цээжээр өвдөх, хүйтэн хөлс гарах зэрэг зовуурь» (p013, verbatim); «дараад, базаад, шахаад, тэлээд байх мэт» and «цээжний өвдөлт/таагүй мэдрэмж» (p016); «өвдөлт хүзүү, эрүү, зүүн гар луу дамжих» (p016); «амьсгаадах» (p016, p104); «дотор муухайрах» (p104). Not printed there and added from F-135: «мөр» (shoulder), «нуруу» (back), and "arm" without "left". The assembly into three lines is this agent's, so the row stays provisional. Reviewer (physician) confirms the public wording (question 17) | none (pieces: official clinical source) | PROVISIONAL-human |
| G-157 | calm view (the still, quiet state the student can call at any time) | - | PROPOSAL: «тайван горим»; control-bar word (one word, UI_RULES C.2a budget 10: 7 characters): «Тайван» | «аюулгүй горим» (suggests danger); «зогсолт» | Everyday words; «горим» is the usual word for a device mode. Not on a page read. Reviewer: bulk tick (question 14) | none | PROVISIONAL-human |
| G-158 | log (the student's record: "medic's log", "written to your log", "save to log") | - | PROPOSAL: «тэмдэглэл»; «Тэмдэглэлд бичигдлээ»; «Тэмдэглэлд хадгалах» (short «Хадгалах»); code «тэмдэглэлийн код» | «лог», «журнал»; "medic's" is not translated (the student is not called a doctor) | Everyday school word (a student's notes). Not on a page read. Reviewer: bulk tick | none | PROVISIONAL-human |
| G-159 | next; back; finish (page buttons); go on (the fit check after a second failure, UI-95; since the QA re-check of SCRIPT also the launch panel's "the earlier student goes on", SCRIPT LA.btn.1) | - | PROPOSAL: «Дараах»; «Буцах»; «Дуусгах»; «Цааш явах» | «Next», «OK» | Everyday words. Reviewer: bulk tick | none | PROVISIONAL-human |
| G-160 | new student (launch panel, teacher page) | - | PROPOSAL: «Шинэ сурагч» | - | «сурагч» is the school word. Reviewer: bulk tick | none | PROVISIONAL-human |
| G-161 | headset | - | PROPOSAL: «виртуал шил»; after first use «шил» | «хэдсет», «VR», any Latin letters | Everyday description ("virtual glasses"); no textbook or official word found. Reviewer (teacher): which word do students use? | none | PROVISIONAL-human |
| G-162 | controller; its ray | - | PROPOSAL: «удирдлага»; «цацраг» | «контроллер», «жойстик» | Everyday words. Reviewer (teacher): which word do students use? | none | PROVISIONAL-human |
| G-163 | scene (a part of the lesson) | - | PROPOSAL: «үзэгдэл»; numbered «3-р үзэгдэл» | «сцен», «хэсэг» for a scene (kept for "part of", e.g. «сүүлчийн хэсэг») | Everyday word (a scene of a play). Reviewer: bulk tick | none | PROVISIONAL-human |
| G-164 | teacher page | - | PROPOSAL: «Багшийн хуудас» | - | Everyday words. Reviewer: bulk tick | none | PROVISIONAL-human |
| G-165 | recentre (bring the view back in front of the student) | - | PROPOSAL: «Голлуулах» | - | Everyday verb from «гол» (middle). Least sure of the interface words: a teacher may prefer «Төвд тохируулах». Reviewer: bulk tick | none | PROVISIONAL-human |
| G-166 | tracer (a marked line of fluid released into the flow) | - | PROPOSAL: «тэмдэгт шугам» | «будаг» (that word is the stain of G-135), «трейсер» | Description: "marked line". Not on a page read. EXTRA steps only (S1-08, S2-09). Reviewer (teacher) | none | PROVISIONAL-human |
| G-167 | settings words: sound normal / quiet / off; with sound / silent; tap instead of hold | - | PROPOSAL: «Дуу: хэвийн»; «Дуу: намуухан»; «Дуу: унтраасан»; «дуутай»; «дуугүй»; «Барихын оронд дарах». Settings with a drawn switch (UI_RULES C.2a budget 12: 18 characters): «Цохилтын дуу» (heartbeat sound on / off: off = monitor only); «Барихгүй дарах» (tap instead of hold) | - | Everyday words. Reviewer: bulk tick | none | PROVISIONAL-human |
| G-168 | contrast agent (the liquid that makes the blood-filled arteries show on the picture of G-102) | - | PROPOSAL: «тодосгогч бодис» - TEACHER GUIDE ONLY since SCENES I.7 (2026-12-03): on screen S4-06 describes the liquid («зураг дээр харагддаг шингэн») and the button reads «Урсгалыг харуулах»; the term is not counted among the core-route terms | «будаг» (the stain of G-135), «контраст» | Description from «тодосгох» (to make clear). Believed to be the clinical word in Mongolian; NOT checked on a page of the guideline (R8 did not record it). Reviewer (physician): the word used in the catheter room | none | PROVISIONAL-human |
| G-169 | autopsy (the scope word of FACTS F-098: "in autopsy studies") | autopsia, sectio | PROPOSAL: «задлан шинжилгээ» (instrumental «задлан шинжилгээгээр»); used once, on the optional "more" page S3-07.pan.2, because FACTS says that a line which drops "autopsy" turns F-098 into an unsupported statement | «эмгэг судлалын судалгаа» for this scope (true but drops "after death"); any wording that describes the procedure | Not on a page read; believed to be the usual Mongolian word (forensic and hospital usage). Added 2026-12-03 with the QA review of SCRIPT (3.6). Reviewer (physician and teacher): is the word known and acceptable on an optional page for grade 9, given that some students have lost a relative (teacher guide)? | none | PROVISIONAL-human |
| | **11. Update 01: the teacher's lesson, the cutaway model, the two hearts (D-018; added 2026-12-05)** | | | | | | |
| G-170 | fragment (a small piece that breaks off a clot or the core) | - | «хэлтэрхий» (plural «хэлтэрхийнүүд»); with G-084: «эмбол» is the fragment once it travels with the blood | «тасархай»; «хэсэг» for this (it already means "part" and the cholesterol particle «холестерины хэсэг», G-066) | The teacher's slides, step 4 («жижиг хэлтэрхий эмболыг»). Everyday word (a shard, a splinter); not on a textbook page read. Teacher: is it the class's word for a piece of a clot (question 23) | none | PROVISIONAL-human |
| G-171 | healed crack (healed plaque rupture; FACTS F-191) | - | wording «эдгэрсэн хагарал»; sentence form «Жижиг хагарал эдгэж, бүлэн нь хуримтлалын нэг хэсэг болдог.» (wording for review) | «эдгэрсэн товруу» (a clinical-looking coinage); any word that says "safe again" | Built from «хагарал» (G-074), «бүлэн» (G-086), «хуримтлал» (G-067) and the everyday verb «эдгэрэх». No source prints a term. Teacher (question 23) | none | PROVISIONAL-human |
| G-172 | blood pushed out per beat (stroke volume; FACTS F-188, F-189) | - | gauge label «Нэг цохилтод шахах цус»; with a value «Нэг цохилтод: 70 орчим мл» (healthy heart at rest only). Teacher guide: the clinical term (not checked: physician writes it) | any clinical term on screen; «зүрхний гаргалт» (cardiac output, a different quantity) | Built from «цохилт» (G-045, Bio IX pp. 46, 50), «цус» (G-001) and the everyday verb «шахах»; whether «Биологи IX» says that the heart «шахдаг» cus was not checked on a page. Teacher (question 24) | none | PROVISIONAL-human |
| G-173 | millilitre | millilitrum | «мл» (in words «миллилитр») | the Latin-letter symbol | Believed to be the school unit (grades 6-8 science); not on a page read for R6. Needed only if the healthy heart's «70 орчим мл» is shown (F-188). Teacher: bulk tick (question 14) | none | PROVISIONAL-human |
| G-174 | lengthwise cut model (the cutaway artery of U-3); the cut across at its end | - | «уртааш зүссэн загвар» (short, after first use: «загвар»); the end face «хөндлөн зүсэлт» | «разрез»; any loan word; «загвар» alone at first use (the lesson also calls animations «загвар», G-133) | Built from «загвар» (G-133), the verb «зүсэх» (in use: SCRIPT NOTE.call.1 «Зүсэж»), «зүсэлт» (in use: SCRIPT S2-08.fbw.1 «Зүсэлтийн зураг») and the everyday words «уртааш» / «хөндлөн». Whether «Биологи VIII» prints «хөндлөн зүсэлт» for the vessel figure was not checked. Teacher (question 26) | none | PROVISIONAL-human |
| G-175 | magnifier (the round lens of U-3 that shows the cell view of one spot) | - | «томруулагч» (the lens); its action «томруулж харах» | «шил» alone (it is the headset's short form, G-161); «лупа», «линз» | Built from «томруулах» (G-125, R6b grade 9 p. 20). The grade 6 word for a hand lens (R6b) was not checked. Teacher (question 25) | none | PROVISIONAL-human |
| G-176 | effort (physical load); climbing stairs (the "stairs" control of the two hearts) | - | concept «биеийн ачаалал»; button «Шатаар өгсөх»; sentence «Шатаар өгсөхөд зүрх илүү их цус шаардана.» (round 2; wording for review) | «дасгал» for this (G-114 is the exercise habit of the life cards); «стресс тест» | Everyday words; not on a page read; the national guideline's word for exertion was not recorded in R8. Teacher (question 27) | none | PROVISIONAL-human |
| G-177 | at rest | - | «амарч байхад» | «тайван үед» («тайван» is the calm view, G-157) | Everyday words. Teacher: bulk tick (question 14) | none | PROVISIONAL-human |
| G-178 | healthy heart; the patient's heart (labels of the two hearts, U-4) | - | «Эрүүл зүрх»; «Батын өвөөгийн зүрх» (short «Өвөөгийн зүрх» only on a panel that names Bat) | «хэвийн зүрх»; «өвчтэй зүрх» (labels the person); «муу зүрх» | Built from «эрүүл» (Health IX, title word «Эрүүл мэнд») and «зүрх» (G-041) | 7-9 | descriptive |
| G-179 | blood supply (the supply overlay of the two hearts) | - | «цусан хангамж»; not enough: «цус дутагдах» (G-076) | «перфуз», «перфузи» | MoH prints «цусан хангамжийн хомсдол» (p009, p014, p080, p091; G-076 note; two readers): the noun phrase inside it | none (official clinical source) | official |
| G-180 | the "what if" simulation of Scenes 3-4 (U-1 framing; FACTS Simplification 44) | - | wording «Бүрхүүл хагарвал яах вэ?»; «Загвараар үзье»; «Загварт» (in the model); «Эмч нар үүнээс сэргийлэхийг хичээдэг.» | «таамаглал» (the student's own prediction, G-142); «ирээдүй» or any word that makes it the grandfather's future | Built from «загвар» (G-133), «сэргийлэх» (G-120) and everyday words | none | descriptive |
| G-181 | (a part of the heart wall) barely contracts; does not contract | - | «бараг агшихгүй»; the scar «агшдаггүй» | «зогссон» (stopped: heard as "the heart stopped", F-164); «үхсэн зүрх» | Built from «агшилт» (G-048, Bio IX p. 48) | 7-9 | descriptive |
| G-182 | the medicine the doctor gives; check-up | - | «эмчийн өгсөн эм»; «үзлэг» (verb phrase «үзлэгт хамрагдах», as SCRIPT S2-07.pan.2) | drug names and doses (G-104, FACTS F-117) | Everyday words; SCRIPT S2-07.pan.2 | none | descriptive |
| G-183 | pieces of the "build the model" game (U-6), matching the teacher's classroom kit | - | RULING: each piece is labelled with the STRUCTURE it stands for, in the approved terms - «Судасны хана» (G-030), «Холестерин» (G-064), «Цагаан эс» (G-006), «Ялтас» (G-007), «Улаан эс» (G-005), «Фибрин» (G-089); the kit material (red yarn, clay, foam, dried clay) is shown by its look and named only in the teacher guide | «утас» for the yarn on screen (it is the guide wire's short form, G-097); «өөхний эс» for cholesterol (correction 1 of the U01 review); «бүлэгнэлтийн эс» for platelets (G-007) | The teacher's slide 5 (materials); the terms are existing rows | none | descriptive |
| G-184 | model room (the school anatomy room of Scene 0, U-8) | - | PROPOSAL: «загварын өрөө» | «лаборатори» (the sibling project's room; not this one), loan words | Everyday words. The owner confirms the school name shown (U-8). Teacher: bulk tick (question 14) | none | PROVISIONAL-human |
| G-185 | diagonal branches and septal branches of the LAD (added 2026-12-05, round 2: the lesson-designer's question on the second legend page of S0-07.cap.3) | rami diagonales; rami septales (interventriculares septales) | TEACHER GUIDE ONLY. NOT ON SCREEN: the artery legend shows four names (RCA, left coronary, circumflex, LAD); the diagonal branches are drawn without a digit and the septal origins are not numbered. Teacher-guide PROPOSAL (physician writes the clinical form): «диагональ салаа» (diagonal), «таславчийн салаа» (septal; «таславч» = the septum, Bio IX if printed - not checked) | any of these on screen (two extra clinical terms beyond grade 9 and the one-new-term rule); the Latin-letter abbreviations | No Mongolian page read prints either name (R8 recorded none); both proposals are this agent's. Physician (question 28) | none | PROVISIONAL-human |
| G-186 | cerebrovascular disease (diseases of the brain's vessels; added 2026-12-05, round 4: worksheet homework table 2, FACTS F-170) | morbus cerebrovascularis | «тархины судасны өвчин» (WORKSHEET ONLY: the homework table; not in the headset) | «цус харвалт» for this (G-083 is stroke, one kind of it; it names the deaths row of table 1); «инсульт»; «тархины судасны эмгэг» | MoH p006 prints «тархины судасны өвчин» (R8 transcription, two readers). Built from «тархи», «судас» (G-021) and «өвчин»; a grade 9 student can read it. Teacher (question 32) | none (official clinical source) | official |
| | **12. Update 02: the body view and the ride (D-036, T-008; added 2026-12-07)** | | | | | | |
| G-187 | human body; the see-through body model of the room (D-036 (2)) | corpus humanum | «хүний бие»; the model «хүний биеийн тунгалаг загвар» (short, after first use: «биеийн загвар») | «хүн» alone for the model (a model is not a person); «шил хүн»; «цогцос» (corpse) or any word for a dead body; «Батын өвөө» or «Бат» for the model (it is nobody: FACTS F-198). D-040 (2026-12-07): the model may DISPLAY a case - «Загварт: Батын өвөөгийнх шиг нарийсал.» (SCRIPT V.note.13), «Хүний биеийн загвар: хэний ч бие биш.» (V.note.12) - but is never named, addressed or referred to as a person: no «тэр», «энэ хүн», «түүний бие», «өвчтөн» (patient) for the model; a line about the grandfather's symptom names him («өвөөгийн цээж», SCRIPT V4-06.pan.1), never «цээж нь» with the model's chest in view | Built from «хүн», «бие», «загвар» (G-133) and «тунгалаг» (clear, see-through; the word in GLOSSARY question 29). Curriculum objective Б7.2д speaks of «хүний цусны эргэлтийн эрхтэн тогтолцоо» (R6) | none | descriptive |
| G-188 | systemic and pulmonary circulation | circulatio sanguinis major / minor | «цусны их эргэлт», «цусны бага эргэлт» (together «цусны их, бага эргэлт») | «системийн эргэлт», «уушгины эргэлт» as names; «том / жижиг эргэлт» | Bio VIII section 2.9 «Цусны их, бага эргэлт» p. 44 (contents); AB criterion Б8.2з «Хүний цусны их, бага эргэлтийг загварчлан тайлбарлах» (R6) | 7-9 | textbook |
| G-189 | pulmonary artery; pulmonary vein | arteria pulmonalis; vena pulmonalis | «уушгины артери»; «уушгины вен» | «уушгины артер» (the figure's spelling; the lesson writes «артери», G-022); «уушгины тараагуур судас» as a label | Bio VIII p. 40, figure 2.8.1 labels «Уушгины артер», «Уушгины вен»; pp. 36-37 «уушгины артери» (R6) | 7-9 | textbook |
| G-190 | superior vena cava; inferior vena cava | vena cava superior / inferior | «дээд хөндий вен»; «доод хөндий вен» | «дээд / доод хөндийн вен» (variant, Bio VIII pp. 36-37); «хөндий» alone | Bio VIII p. 40, figure 2.8.1 labels «Дээд хөндий вен», «Доод хөндий вен» (R6) | 7-9 | textbook |
| G-191 | carotid artery (the vessel in the neck that brings blood to the brain) | arteria carotis communis | «гүрээний судас» (the textbook form). TEACHER GUIDE: the clinical form «гүрээний артери» (physician confirms) | «каротид»; Latin-letter names | Bio IX p. 55 «тархийг цусаар хангадаг гүрээний судас» (R6) | 7-9 | textbook |
| G-192 | renal artery; the vessels of the leg | arteria renalis; vasa membri inferioris | «бөөрний судас»; «хөлийн судас» | Latin names; «бөөрний артер» | Bio IX p. 55 «бөөрний судас», «хөлийн судсыг» (R6) | 7-9 | textbook |
| G-193 | further vessel names of the body view (TEACHER GUIDE ONLY; never on screen) | v. jugularis interna; a. subclavia; a. brachialis; a. iliaca communis; a. et v. femoralis | PROPOSALS (physician writes the clinical form): jugular vein «гүрээний вен»; subclavian artery «эгэмний доорх артери»; brachial artery «бугалганы артери»; femoral artery and vein «гуяны артери», «гуяны вен»; common iliac artery: no proposal (physician writes it) | any of these on screen (one new term per screen; FACTS F-198 keeps the body's names to «зүрх», «гол судас», «артери», «вен», «уушги»); Latin-letter names | No Mongolian page read prints any of them; built from everyday body words («гүрээ», «эгэм», «бугалга», «гуя») by this agent. Physician (question 33) | none | PROVISIONAL-human |
| G-194 | lung | pulmo | «уушги» (inflected «уушгинд», «уушгины») | «уушиг» | Bio VIII p. 41 «Уушгинд очиж хүчилтөрөгчөөр баяжсан цус» and figure labels with «Уушгины» (R6); Bio VIII section 2.6 «Амьсгал ба хийн солилцоо» | 7-9 | textbook |
| G-195 | oxygen-rich blood; oxygen-poor blood (the body view's colour legend; FACTS F-206) | - | legend «Улаан: хүчилтөрөгч ихтэй цус» / «Хүрэн улаан: хүчилтөрөгч багатай цус». TEACHER GUIDE: the textbook names the same two as «артерийн цус» / «венийн цус» | «артерийн цус» / «венийн цус» on the legend (in the body view they would sit on the lung vessels the other way round and read as "artery" / "vein"); «цэнхэр», «хөх» for any blood | Bio VIII p. 41: «...хүчилтөрөгчөөр баяжсан цус бол артерийн цус юм. Ийм цус улаан өнгөтэй байна. Венийн цус ... хүрэн улаан өнгөтэй байна.» (R6); «хүчилтөрөгч» G-011 | 7-9 | descriptive |
| G-196 | the pulse light of the body view (the pulse wave; FACTS F-204) | - | no new term: «судасны цохилт» (G-046). Strip notes (SCRIPT V.note.1a, V.note.1b, round 2): «Гэрэл нь судасны цохилтыг харуулна.» / «Зураас нь цус тасралтгүй урсахыг харуулна.» (the streaks: G-200); reserve without streaks «Цус өөрөө тасралтгүй урсдаг.» | «цусны долгион» (blood wave: says the blood travels as a wave); «цусны бөмбөлөг», «цусны хэсэг» for anything that moves along a vessel; «импульс» | Built from G-046 (Bio IX p. 50), «гэрэл», «тасралтгүй» (everyday) | 7-9 | descriptive |
| G-197 | capsule (the ride's red-cell-sized vehicle, D-036 (3)) | - | PROPOSAL: «капсул» | «улаан эс» for the capsule itself (FACTS F-208 ruling 1); «бүхээг» for this (G-149 is the cockpit, which stays still); «хөлөг», «машин» | Loan word in everyday use (medicine capsule, space capsule); not on a school page read. Alternative: «бүхээг» if the teacher prefers one vehicle word for the whole lesson. Teacher (question 34). RULING O-V10 (2026-12-07, V02 round 2): on route V the red-cell-shaped pod is the cockpit for the WHOLE lesson (UI_RULES J.16), so «капсул» is its ONE on-screen word from the first frame to the last (SCRIPT V.menu.1, V.note.3, V.note.5, V.ride.cap.1); «бүхээг» (G-149) has no student-facing row in SCRIPT and stays the docs word of the Update 01 cockpit. If the teacher prefers «бүхээг», it replaces «капсул» in those four rows and the two words are never mixed on one route | none | PROVISIONAL-human |
| G-200 | the flow streaks of the body view (moving brighter marks inside a vessel that show the blood's motion; FACTS Simplification 56) | - | «зураас» (in SCRIPT V.note.1b «Зураас нь цус тасралтгүй урсахыг харуулна.») | «бөмбөлөг», «хэсэг», «дусал» (they say blood moves as pieces); «гэрэл» for the streaks («гэрэл» is the pulse light, G-196) | Everyday word (line, stripe); not a biology term. Teacher (question 38) | none | descriptive |
| G-198 | breastbone (sternum) - only if the heart-position line names it (FACTS F-201) | sternum | PROPOSAL: «өвчүү» (genitive «өвчүүний») | «стернум» | Not on a page read for R6. The default line «Зүрх цээжний голд, хоёр уушгины дунд байрладаг.» needs no bone name. Teacher (question 35) | none | PROVISIONAL-human |
| G-199 | (a red cell) is carried by the flow; the ride moves with the blood | - | «урсгалд зөөгдөнө»; «цус улаан эсийг зөөж явна»; the ride «цустай хамт урсана» | «сэлэх» (swim), «жолоодох» (steer), «өөрөө явах», «сонгох» (choose) for any cell or the capsule (FACTS F-207) | Built from «урсгал» (G-051, Bio IX p. 55) and the everyday verb «зөөх» | 7-9 | descriptive |
| | **13. D-040: the in-body heart, the ECG-like trace, the ribs (added 2026-12-07)** | | | | | | |
| G-201 | electrocardiogram (ECG): the heart's electrical recording; the trace on the screen of the body and heart views (FACTS F-210) | electrocardiogramma | «зүрхний цахилгаан бичлэг» (after first use on a screen: «бичлэг»); the drawn trace itself: «шугам» (everyday word, SCRIPT V.note.11). ON THE u02 ROUTE (route V) this supersedes ART_BIBLE D.14's "needle, never trace": the monitor shows a trace, called «шугам» on screen and «зүрхний цахилгаан бичлэг» for what it imitates; the Update 01 route keeps the needle and its wording. The monitor itself needs no student word (if ever: «дэлгэц») | «ЭКГ», «ЗЦБ» (abbreviations: not explained on screen; teacher guide may give both beside the full form); «кардиограм(м)»; «зүрхний цохилтын шугам» (it records the electrical signal, not the beat itself); «зүрхний долгион»; the wave letters P, QRS, T and «ST сегмент» on screen (teacher guide only) | MoH guideline: «зүрхний цахилгаан бичлэг (ЗЦБ)» throughout (p005, p016, p018, p107; R8 term table, H, two readers); «ST сегмент өргөгдсөн зүрхний шигдээс» (R8 p. 614 definitions). Every word is everyday («зүрх», «цахилгаан», «бичлэг»); the pacemaker of Bio IX p. 43 gives the idea of the heart's own electrical signal (R6) | 7-9 (words); none (term) | official |
| G-202 | rib; rib cage (faint outlines in the body view; FACTS F-211) | costa; cavea thoracis | TEACHER GUIDE ONLY, never on screen (no bone is named to students; one new term per screen): PROPOSAL «хавирга» (rib), «цээжний хөндий» is NOT the cage (it is the chest cavity); breastbone «өвчүү» (G-198) | any bone name on screen; «яс» lists; «араг яс» (skeleton) for the outlines (only the rib cage is drawn) | Everyday word; not on a school page read for R6 (Bio VIII's skeleton pages were not read). Teacher (question 40) | none | PROVISIONAL-human |
| | **14. D-053: the biology teacher's lesson - step 1, risk factors, the knowledge check (added 2026-12-11)** | | | | | | |
| G-203 | the inner lining works less well (endothelial dysfunction; D-053 step 1) | - | «дотор давхраа муу ажиллах» (sentence forms «дотор давхрааны эс муу ажилладаг»; title «Алхам 1: Дотор давхраа муу ажиллана»). Teacher guide: the guideline's «эндотелийн үйл ажиллагааны алдагдал» and the teacher's «дотор ханын үйл ажиллагаа алдагдах» (FACTS F-218) | «гэмтэх», «шархлах», «урагдах» for this step (FACTS F-070: unbroken, not wounded); «сулрах» (collides with «сулралт», diastole, G-049); «судасны дотор хана» on screen (G-033) | Built from «дотор давхраа» (G-033, Bio VIII p. 42) and the everyday «муу ажиллах»; the teacher's own phrase (D-053 feedback, step 1); MoH p009, p024 («эндотелийн үйл ажиллагааны алдагдал», R8). Teacher (question 46) | 7-9 (words) | descriptive |
| G-204 | risk factor that can be changed / cannot be changed (the two headings of the teacher's list) | - | «өөрчилж болох эрсдэлт хүчин зүйл»; «өөрчилж болохгүй эрсдэлт хүчин зүйл» (short headings «Өөрчилж болох» / «Өөрчилж болохгүй») | «өөрчлөгдөх боломжгүй» (the teacher's draft: passive, "cannot change by itself"); «хувиршгүй»; any heading that says "your fault" | Built from G-106 (Bio IX p. 53) and the verb «өөрчлөх», in use in SCRIPT V7-03.fbr.4 «Удамшлыг өөрчилж болохгүй.»; the teacher's headings «өөрчилж болох хүчин зүйл» / «өөрчлөгдөх боломжгүй». FACTS F-219. Teacher (question 43) | 7-9 (words) | descriptive |
| G-205 | harmful habits (tobacco, alcohol and the like as a group) | - | PROPOSAL: «хорт зуршил» - only with its items named beside it («Тамхи, архи зэрэг хорт зуршил»); never alone on a card | «муу зуршил» (judges the person); «хорт зуршилтай» for a person | The teacher's list («тамхи болон хорт зуршил»). Believed to be the health-education word; not seen on a page read. Teacher (question 44) | none | PROVISIONAL-human |
| G-206 | overweight (body weight above the healthy range) | - | PROPOSAL: «илүүдэл жин» (risk card «Илүүдэл жин»); obesity stays «таргалалт» (G-112) | «тарган», «бүдүүн» or any word for a person; any picture of a body | Everyday words; not on a page read. WHO and AHA name "overweight and obesity" (FACTS F-130, F-219); the textbook's table names «таргалалт» (Bio IX p. 53). Sensitivity: teenagers and body image - the card names a risk, never a body. Teacher (question 45) | none | PROVISIONAL-human |
| G-207 | male sex as a risk factor (TEACHER GUIDE and worksheet key only; never on the headset) | - | «эрэгтэй хүйс» (worksheet key: «эрэгтэй хүн байх») | «эрэгтэйчүүдийн өвчин» (a men's disease: false, FACTS F-135); any headset text | Everyday words. FACTS F-132 round 4, F-219 (AHA) | none | descriptive |
| G-208 | nutrients (quiz Q2) | - | PROPOSAL: «шим бодис» (in «хүчилтөрөгч, шим бодистой цус») | «тэжээл» alone; «шим тэжээл» as a second word (one term) | The teacher's own quiz (Q2 option c «зөвхөн шим бодис хүргэх»). Believed to be the school word; not seen on a page read. Teacher (question 48) | none | PROVISIONAL-human |
| G-209 | unhealthy diet (risk card) | - | PROPOSAL: «эрүүл бус хооллолт», always with its parts named: «Эрүүл бус хооллолт (давс их, жимс, ногоо бага)» | the name of any food or dish; «буруу хооллолт» (blames); «өөх тос ихтэй хоол» on the card (G-119 may stand in the teacher guide) | The teacher's list («эрүүл бус хооллолт»); WHO "unhealthy diet" (FACTS F-130, F-133, F-193). Not on a page read. Teacher (question 48) | none | PROVISIONAL-human |
| | **15. D-054: the V4 pause panel (added 2026-12-11, SCRIPT section 45.3)** | | | | | | |
| G-210 | settings (the gear tile and page of the pause panel) | - | PROPOSAL: «Тохиргоо» (8; tile label budget 10, design spec 2.3) | «Тохируулга» (a single adjustment, cf. «Насны тохируулга», the age dial of Update 01); «Сонголт» (choice); «Цэс» for this page (G-144 is the whole menu) | Everyday word, the usual label of a settings menu in Mongolian software; not on a page read. Teacher (question 49) | none | PROVISIONAL-human |
| G-211 | restart this part (the Restart tile of the pause panel; route V4) | - | PROPOSAL: tile word «Дахин» (5; at most 8) beside a drawn restart icon; confirmation line «Энэ хэсэг эхнээсээ эхэлнэ.» (SCRIPT V.pan.2) | «Дахин эхлүүлэх» / «Дахин эхлэх» on the tile (over 8); «алхам» for a part of the lesson on route V4 («Алхам» names only the teacher's five steps, G-143) | Everyday words; game menus say «Дахин» / «Дахин тоглох». Alternative «Эхнээс» (6). Teacher (question 50) | none | PROVISIONAL-human |
| | **16. D-060: the hands beats, phase 2 (added 2026-12-12, SCRIPT section 47)** | | | | | | |
| G-212 | measuring tool with two ends that touch the two walls (the caliper of H6) | - | PROPOSAL: «хэмжигч» (in «хэмжигчийн хоёр үзүүр»); the verb is «хэмжих» | «штангенциркуль» (a workshop loan word, long, not a biology word); «шугам» (a ruler: the tool has two jaws); «калипер» | Built from «хэмжих» (everyday; the measuring words of the microscope chapters, R6b). Not on a page read as a noun for a tool. Teacher (question 51) | none | PROVISIONAL-human |
| G-213 | inner width of the artery = the diameter of the lumen (what the caliper of H6 reads); outer width | - | «судасны дотор өргөн» (read-out «Дотор өргөн»); the outside: «гадна өргөн»; a share is always "of the width": «өргөний дөрөвний нэг» | «люмен» on route V (G-037's term is not introduced there: it would be one more new term in a beat that already brings «бүрхүүл» and the disease's name); «суваг» (G-037 avoid list); «диаметр», «голч» beside «өргөн» (one word per concept); any per cent without «өргөн» (FACTS F-066) | Built from everyday words («дотор», «гадна», «өргөн»). FACTS F-244. Teacher (question 52): is «дотор өргөн» clear, or should the read-out say «дотор диаметр» (a grade 6 mathematics word)? | none | descriptive |
| | **17. D-064: the teacher's quiz (added 2026-12-14, SCRIPT section 49)** | | | | | | |
| G-214 | "all of the above" (the last option of a quiz question whose other three options are all true; W11 Q4, Q5) | - | PROPOSAL: «Дээрх гурав бүгд үнэн» (always the LAST plate; the options are never shuffled). Paper worksheet: the same words after its letter («Г. Дээрх гурав бүгд үнэн») | «A+B+C» or «А+Б+В» on the headset (no letter is drawn on a plate; Latin letters and «+» are outside UI-37); «Бүгд зөв» («зөв» is the feedback word, G-150) | The teacher's slide 11 («D. A+B+C»). Everyday words; not seen on a page read. Teacher (question 53) | none | PROVISIONAL-human |

Update 2026-12-12 (SCRIPT section 47, `docs/reviews/bio-2026-12-12-hands-phase2.md`, D-060): 213 rows = `descriptive`
37, `PROVISIONAL-human` 50 (G-212 «хэмжигч», provisional; G-213 «судасны дотор өргөн», descriptive); other counts
unchanged. Questions 51 and 52 for the teacher are stated in the two rows (section 4 gets them at its next pass).

Update 2026-12-14 (SCRIPT section 49, `docs/reviews/bio-2026-12-14-teacher-quiz.md`, D-064): 214 rows; G-214 «Дээрх
гурав бүгд үнэн» new (PROVISIONAL-human 51); dated clauses in G-068 (the slide's spelling «Атросклероз») and G-086 (the
quiz's naming sentence). Question 53 for the teacher is stated in G-214.
Usage notes (no row change): G-139 - the hand-turned age dial of H6 is «тохируулга» (never «дугуй», «дамар»); G-066 -
the droplets of H5 are «холестерин» in the prompt (the changed cholesterol inside the wall), never «өөх» from a food;
G-007 - a platelet on the tray is «ялтас», never «эс».

Row counts (after D-053, 2026-12-11, `docs/reviews/bio-2026-12-11-teacher-spec.md`; superseded by the update of 2026-12-12 above and the one of 2026-12-11 below): 209 rows = `textbook`
102, `textbook-11` 8, `descriptive` 36, `official` 16, `PROVISIONAL-human` 47 (G-203 to G-209 added: 3 descriptive, 4
provisional). Rows changed without a change of status: G-061 (key term 1), G-064 (avoid «LDL холестерин»), G-067 (D-053
ruling: short form «товруу» on route V), G-068 (first-use full form «артерийн судасны хатуурал (атеросклероз)»), G-070
(avoid «үрэвслийн эс»), G-079, G-084 (route V first-use line), G-086, G-111 (card gloss), G-113, G-118. Section 4:
questions 42 to 48 added.
Update 2026-12-11 (SCRIPT section 45, `docs/reviews/bio-2026-12-11-v4-script.md`): 211 rows = `PROVISIONAL-human` 49
(G-210 «Тохиргоо», G-211 «Дахин» added); other counts unchanged. Section 4: questions 49 and 50 added. Usage note (no
row change): G-037 - route V4 never writes «суваг» for the lumen (avoid list); it says «судас нарийсаагүй / нарийссан».

Row counts (after the D-040 re-ruling, 2026-12-07): 202 rows = `textbook` 102, `textbook-11` 8, `descriptive`
33, `official` 16, `PROVISIONAL-human` 43 (G-201 ECG term, official; G-202 rib, teacher guide only, provisional). Row
changed without a change of status: G-187 (the model may display a case; no person words for it). Section 4: questions
39 to 41 added.

Row counts (after Update 02 Wave A round 2, 2026-12-07): 200 rows = `textbook` 102, `textbook-11` 8,
`descriptive` 33, `official` 15, `PROVISIONAL-human` 42 (G-200 added, descriptive). Rows changed without a change of
status: G-025 (avoid «гол судсууд» for "the large vessels"), G-196 (the two strip notes), G-197 (ruling O-V10: one
vehicle word on route V). Section 4: question 38 added.

Row counts (after Update 02 Wave A round 1, 2026-12-07): 199 rows = `textbook` 102, `textbook-11` 8, `descriptive` 32,
`official` 15, `PROVISIONAL-human` 42 (G-187 to G-199 added: 6 textbook, 4 descriptive, 3 provisional). No existing row
changed. Section 4: questions 33 to 37 added.

Row counts (after Update 01 round 4, 2026-12-05): 186 rows = `textbook` 96, `textbook-11` 8, `descriptive` 28,
`official` 15, `PROVISIONAL-human` 39 (G-186 added, worksheet only). Rows changed without a change of status: G-069 (it
stands on the worksheet for the guideline's «зүрхний ишеми»), section 4 (question 32 added). G-083 «цус харвалт» is the
worksheet's deaths-table label (the guideline's «тархинд цус харвах өвчин»; «тархины цус харвалт» is not used).

Row counts (after Update 01 round 2, 2026-12-05): 185 rows = `textbook` 96, `textbook-11` 8, `descriptive` 28,
`official` 14, `PROVISIONAL-human` 39 (G-185 added, teacher guide only). Rows changed without a change of status: G-176
(sentence form «Шатаар өгсөхөд зүрх илүү их цус шаардана.» - the round 1 form «...цус хэрэгтэй болно» lacked the dative),
G-174 (its first-use form «уртааш зүссэн загвар» is on screen in SCRIPT S0-09.cap.1; the verb form «хөндлөн зүссэн» in S4-10.pan.1, the ventricle cross-cut), section 4 (questions 28-31 added).

Row counts (after Update 01 round 1, 2026-12-05): 184 rows = `textbook` 96, `textbook-11` 8, `descriptive` 28, `official`
14, `PROVISIONAL-human` 38 (G-170 to G-184 added: 9 provisional, 5 descriptive, 1 official). Rows changed without a change
of status: G-061, G-069 (the teacher's wording recorded), G-084 (embolus now on screen in the U-5 step, first-use line),
G-123 (example age 65); section 3 (the story people), section 4 (question 19 rewritten, questions 23-27 added), section 6
(«эмбол» no longer kept off screen).

Row counts (2026-12-03; recounted 2026-12-03 after the QA re-check of SCRIPT, by matching every table row that starts
`| G-xxx |` and ends in a status cell): 169 rows, each of 8 cells = `textbook` 96, `textbook-11` 8, `descriptive` 23,
`official` 13, `PROVISIONAL-human` 29. The QA re-check's finding M-2 is fixed: G-168's last four cells (Avoid, Source,
Grade, Status) had been pushed onto the end of the G-169 row; both rows now have their own 8 cells. Changed in the same
pass without a change of status: G-042 (short form «булчин», QA m-8) and section 3 (the withdrawn three-line strip example).
The lines below are history.
G-168 was added a little later the same day (S4-06 needs the word; no row existed): 168 rows, `PROVISIONAL-human` 28.
After the QA review of SCRIPT and SCENES I.7: 169 rows (G-169 added), `PROVISIONAL-human` 29. Rows changed the same day
without a change of status: G-079, G-080, G-096, G-097, G-114, G-116, G-129, G-130, G-136, G-137, G-139, G-142, G-143, G-144, G-154 (the
number as `{EMERGENCY_NUMBER}`), G-157, G-159, G-167, G-168 (teacher guide only); section 3 (no exception to the polite
imperative; the number as a token); question 16. The paragraphs below are history.
Rows G-157 to G-167 were added on 2026-12-03 while `docs/content/SCRIPT.md` was written (interface words that SCENES part
H.4 and UI_RULES ask for and that had no row). Four older rows changed the same day: G-066 (short form after first use),
G-129 (strip short form), G-131 (the number is computed, never 20; strip short form), G-147 (sentence case). Counts now:
167 rows = `textbook` 96, `textbook-11` 8, `descriptive` 23, `official` 13, `PROVISIONAL-human` 27.

History - row counts after R8, 2026-12-03 (156 rows then; 169 now, see "Row counts (CURRENT)" above): `textbook` 96, `textbook-11` 8, `descriptive` 23, `official` 13,
`PROVISIONAL-human` 16. Before R8: `textbook` 96, `textbook-11` 8, `descriptive` 20, `PROVISIONAL-human` 32.
- 13 rows moved from provisional to `official`: G-028, G-039, G-097, G-098, G-099, G-102, G-104, G-143, G-146, G-151 (word
  printed in the guideline) and G-152, G-153, G-154 (emergency: G-152 rests on FACTS F-138, the other two on the guideline).
- 3 rows moved from provisional to `descriptive`, because the guideline does not print the plain student wording and the
  ruling keeps it: G-034, G-067, G-096. The official clinical word of each is recorded in the row for the teacher guide
  (for G-067 also as a first-use bracket).
- 16 rows stay provisional: G-071 (fibrous cap: nothing in the guideline); G-156 (warning signs: pieces printed, assembly
  not); G-019, G-020, G-128 (spelling and unit questions for the teacher); G-081 (only the derived noun is printed) and
  the ten everyday or interface words G-127, G-129, G-130, G-138, G-144, G-145, G-147 to G-150 (one bulk tick).
- Rows changed without a change of status: G-004 and G-007 (Ruling P), G-029, G-033, G-074, G-076, G-082, G-083, G-086,
  G-100, G-101, G-103, G-121 (what the guideline prints beside the textbook word), G-019 (side evidence).
"Official" and "descriptive" do not mean "approved by a person": every student-facing wording still passes the teacher and
the physician at GATE 1 (section 4).

Coverage of the skeleton's list "Concepts that need a row" (the list stays in force): artery G-022, coronary artery G-026,
vein G-023, capillary G-024, vessel wall G-030, endothelium G-034, blood G-001, plasma G-002, red blood cell G-005,
platelet G-007, white blood cell G-006, monocyte G-016, macrophage G-017, foam cell G-018, cholesterol G-064, LDL G-066,
plaque G-067, atherosclerosis G-068, fibrous cap G-071, rupture G-074, clot / thrombus G-086, fibrin G-089, heart muscle
G-042, heart attack / myocardial infarction G-079, oxygen G-011, scar G-081, catheter G-096, guide wire G-097, balloon
G-098, stent G-099, blood pressure G-053, risk factor G-106, magnification G-124, scale G-127, heartbeat / pulse G-045 and
G-046, systole G-048, diastole G-049, emergency number G-152.

## Notes on the five missing or conflicting words (BACKLOG Q-31) - rulings after R8

History: on 2026-12-03 this agent searched for an official Mongolian source (generic topic words only) and found the
Ministry of Health guideline «Зүрхний шигдээсийн оношилгоо, эмчилгээний заавар» (order А/238 of 2025-06-12), a scan
without a text layer that its tools could not read. R8 then read all 110 page images by eye and a second reader re-read
60 of them (`docs/research/R8-moh-guideline-terms.md`, fact-checked). The guideline prints an official clinical word for
each of the five: «сэтгүүр» / «катетер», «эндотелийн» (genitive only), «товруу», «стент» = «тэлэгч», «баллон».
What an official clinical word does and does not settle: it settles the spelling and what a physician on a jury expects
to read; it does not make the word fit for a first meeting at age 14 (R8, Q6: the guideline explains none of its terms).
The pattern for all five is therefore the glossary's own: plain grade 9 wording first; the official word once in
brackets where it helps the student later in life, otherwise in the teacher guide.
Still for a person to look at before a word is locked (R8, "Still open"): p007 figure 1, p003 lines 88.55 and 88.56, and
the eight pages R8 lists under "Limits". An older guideline (https://hdc.gov.mn/post/1141 , file `a-54.pdf`) was not read.
Other clinical witnesses seen earlier (news, a hospital leaflet, an interview; not official term sources) agree with the
guideline on «стент», «тэлэгч» and «баллон». Machine-translated hospital pages and Russian-language pages were not used.

N-1 Catheter (G-096). RULING: the student reads «уян гуурс», at first use «урт, нарийн уян гуурс», and no clinical
word; the teacher guide says: "Clinicians call it «сэтгүүр» or «катетер» (national guideline; the room is the «зүрх
сэтгүүрдэх лаборатори»). The lesson says «уян гуурс» because that is what it is: a long, thin, flexible tube."
Reasons: (1) a grade 9 student understands it at once, so Scene 4 keeps its new-term budget for «стент» and «баллон»;
(2) it is true; (3) «сэтгүүр» is a specialist word that differs by one letter from the everyday «сэтгүүл» (magazine) and
would be misread on a headset; (4) the loan is printed in two spellings («катетер» twice, «катетр» once), so even the
official source is not uniform; (5) «гуурс» is an ordinary word in the same guideline (oxygen tube, bronchi) and in the
hospital leaflet's «урт уян гуурс». Weak point that remains: «гуурс» was not seen on a TEXTBOOK page (the respiration
chapter was not read); «нарийн уян хоолой» uses a word printed on Bio IX p. 59 and is the fallback (question 1).

N-2 Endothelium (G-034). RULING: the lining as a whole is «дотор давхраа» (G-033, textbook); its cells are
«дотор давхрааны эс»; no international word on screen. The guideline prints only the genitive, in one phrase
(«титэм судасны эндотелийн үйл ажиллагааны алдагдал», p009, p024): the teacher guide may quote that phrase as printed,
and nobody derives a nominative from it (it could be «эндотел» or «эндотели»; the physician writes it down if a bracket
is ever wanted).
Reasons: (1) the grade 8 and the grade 11 textbook both teach the inner layer without a name for the endothelium, so a
named layer would be a new term without school backing; (2) the lesson needs only two statements - the inner surface is
one sheet of flat cells, and these cells work less well at certain places (FACTS F-070: unbroken but malfunctioning, not
wounded) - and both can be said with the ruling. Note for the reviewers: the guideline's own plain phrase is «судасны
дотор хана» (p009), which G-033 lists under "avoid" because the grade 8 textbook term is «дотор давхраа».
Scientific caution for SCRIPT.md: the textbook's «дотор давхраа» is the whole intima (covering tissue plus connective
tissue, Bio VIII p. 42); the endothelium is only its covering sheet. Therefore: say «дотор давхрааны эс» when the cells
are meant, and place the plaque «дотор давхрааны эсийн доор, судасны ханан дотор» (under the cells of the inner layer,
inside the wall) - never "on" the wall. Stricter alternative: «дотор давхрааны хучуур эс» («хучуур» is the textbook's word
for the covering tissue, Bio VIII p. 42).

N-3 Plaque (G-067). RULING: «өөхний хуримтлал», short form «хуримтлал»; at first use once «өөхний хуримтлал (товруу)»;
the teacher guide uses the clinicians' «товруу» / «атеросклерозын товруу» (guideline p009, p024, p084).
Why the bracket is shown by default: «товруу» is the word a family hears from a cardiologist and the word a physician on
a jury looks for; shown once beside the plain wording it costs one new-term slot and plants no wrong model. The physician
may strike it for grade 9 (question 3); then it lives in the teacher guide only.
Reasons for the plain wording: (1) it is the grade 9 textbook's own phrase on the page the class studies (Bio IX p. 55); (2) it names what the
student watches in Scene 2: something that builds up over decades; (3) it does not plant a wrong model, unlike the other
three school descriptions: «үрэвсэл» (inflammation is the process, not the lump), «наалдац» (a deposit stuck onto the wall
from the blood; the plaque lies INSIDE the wall, R1 recommendation 7), «холестерины бөөгнөрөл» (cholesterol only).
Caution for SCRIPT.md: a plaque is more than fat (cells, connective tissue, later calcium); the first-use explanation
says so.

N-4 Stent (G-099). RULING: «стент», at first use «стент (тэлэгч)». NEVER «судас тэлэгч».
Reasons: (1) the guideline prints «стент» on ten or more pages and never «стенд»; (2) its own pairings are «тэлэгч буюу
стент» (p045) and «Тэлэгч (стент)» (p046, p073), so the bracket repeats official wording; (3) «стент» is the word a family
hears in hospital, «тэлэгч» is the guideline's dominant word - a student who has met both recognises either.
Correction of the first draft: its gloss «судас тэлэгч» was wrong for a stent. In the guideline that phrase is a
vasodilator DRUG («Нитроглицерин нь хүчтэй судас тэлэгч юм», p021; the verb «судас тэлэх» for the drug on p014 and p017).
A lesson that glossed the stent with it would teach a physician's ear the wrong thing. The news item that printed «стент
буюу судас тэлэгч» is not a term source.
The teacher guide says that «Биологи XI» p. 86 prints «стенд» (in everyday Mongolian a display stand), so that a teacher
who knows the grade 11 book is not surprised.

N-5 Balloon (G-098). RULING: «баллон».
Reasons: (1) the guideline prints it on six pages («титэм судсыг баллоноор тэлэх», «баллон тэлэлт») and never «бортого»
or «бөмбөлөг»; (2) «бортого» is a genuine textbook word but a grade 11 one that the class has not met; it stays in the
teacher guide as the link to grade 11.
Risk that remains: in everyday Mongolian «баллон» also means a gas cylinder (as far as this agent knows), so the
first-use line must say what the thing is. FACTS matter: Bio XI p. 86 says the balloon is filled with gas or liquid; the
draft explanation says liquid only.

N-6 Lesson artery (G-028). RULING: on screen the short form «зүүн өмнөд уруудах салаа» (guideline p025); at first use
the full form «зүүн титэм судасны өмнөд уруудах салаа» (p085); in the teacher guide the name of the guideline's vessel
list, «ховдол хоорондын уруудах салаа (ХХУС)» (p028, p107). The first draft's «зүүн титэм судасны урд салаа» is withdrawn:
it is not one of the five printed forms; the guideline's word for "anterior" is always «өмнөд» (also «өмнөд хана»,
p002), and every printed form keeps «уруудах» (descending).
Why these two of the five: the full form starts from «зүүн титэм судас», which the class knows from Bio IX p. 53; the
short form is the same name without «титэм судасны» and fits a caption; neither contains «ховдол хоорондын»
(interventricular), which is correct and opaque. The short form is printed once only (p025), so it needs the tick. Where a caption has no room, «зүүн титэм
судас» (G-027) is true and enough. One tick from the physician for the short form (question 7).

N-7 Platelet (G-007, G-004). RULING P of FACTS.md, in glossary terms: the noun is «ялтас»; «ялтас эс» and «аль эс»
("which cell") with a platelet among the answers are never written; a group with platelets in it is written out. The
first-use line is the textbook's own sentence (Bio IX pp. 58, 62: «бөөмгүй, эсийн жижиг хэсгүүд»).

## First-use explanations (draft student-facing text - every line is "wording for review")

For each term that a grade 9 student meets for the first time in this lesson. One line per term, built from textbook
words. The lines are drafts by this agent: a Mongolian teacher must read them before they reach SCRIPT.md as final text,
and every line that states a fact needs its FACTS.md row.

| ID | Mongolian draft (wording for review) | English gloss |
|---|---|---|
| G-007 | «Ялтас (тромбоцит) бол бөөмгүй, эсийн жижиг хэсэг. Ясны улаан чөмгөнд үүсдэг.» | A platelet is a small piece of a cell, without a nucleus. It is formed in the red bone marrow. (The textbook's own sentence, Bio IX p. 62, in the singular; FACTS Ruling P, F-158.) |
| G-015 | «Нейтрофил бол фагоцитын нэг төрөл бөгөөд цагаан эсийн дийлэнх нь юм.» | A neutrophil is a kind of phagocyte and makes up most of the white cells. |
| G-016 | «Моноцит бол цагаан эсийн нэг төрөл. Судасны хананд орвол макрофаг болдог.» | A monocyte is a kind of white cell. When it enters the vessel wall it becomes a macrophage. |
| G-017 | «Макрофаг бол эд дотор байдаг фагоцит. Илүүдэл бодис, үхсэн эсийг залгиж цэвэрлэдэг.» | A macrophage is a phagocyte that stays in the tissues. It swallows surplus material and dead cells and clears them away. |
| G-018 | «Холестерин хэт их залгисан макрофаг өөхөөр дүүрч, ханан дотор үлддэг.» | A macrophage that has swallowed too much cholesterol fills with fat and stays inside the wall. |
| G-020 | «Идэвхжсэн ялтас дугуйрч, нарийн сэртэн гаргадаг.» | An activated platelet rounds up and puts out thin projections. |
| G-028 | «Зүүн титэм судасны өмнөд уруудах салаа зүрхний урд талаар, хоёр ховдлын хоорондуур доош урууддаг. Энд «өмнөд» гэдэг нь «урд талын» гэсэн үг.» | The anterior descending branch of the left coronary artery runs down the front of the heart, between the two ventricles. Here «өмнөд» means "on the front side". (FACTS F-027. The earlier draft said which part of the heart the branch supplies; FACTS has no source read for that, so the line no longer says it.) |
| G-029 | «Бугуйн артери бол судасны цохилтоо тоолдог тэр судас юм.» | The wrist artery is the vessel where you count your pulse. |
| G-034 | «Судасны дотор гадаргууг нэг эгнээ хавтгай эс бүрхдэг. Үүнийг дотор давхрааны эс гэнэ.» | One row of flat cells covers the inner surface of the vessel. These are called the cells of the inner layer. |
| G-055 | «Судас салаалсан газар цусны урсгал удааширч, эргэлддэг. Хуримтлал ихэвчлэн тэнд үүсдэг.» | Where a vessel branches the blood flow slows and swirls. The build-up mostly forms there. |
| G-063 | «Хуримтлал эхлээд гадагшаа томордог тул люмен удаан хугацаанд бараг нарийсдаггүй.» | The build-up first grows outward, so for a long time the lumen hardly narrows. |
| G-066 | «Холестериныг цусанд маш жижиг хэсгүүд зөөвөрлөдөг. Энд тэдгээрийг томруулж үзүүлэв.» | Very small particles carry cholesterol in the blood. Here they are shown enlarged. |
| G-067 | «Өөхний хуримтлал (товруу) бол артерийн ханан дотор олон жил хуримтлагдсан өөх тос, холестерин, эсийн бөөгнөрөл юм.» | The fatty build-up is a mass of fat, cholesterol and cells that has collected inside the artery wall over many years. |
| G-071 | «Бүрхүүл бол хуримтлалын өөхөн хэсгийг цуснаас тусгаарладаг холбогч эдийн давхарга юм.» | The cap is a layer of connective tissue that separates the fatty part of the build-up from the blood. |
| G-072 | «Хуримтлалын гүнд зөөлөн, өөх ихтэй хэсэг байдаг.» | Deep inside the build-up there is a soft part rich in fat. |
| G-075 | «Заримдаа хуримтлал хагардаггүй. Гадаргуугийн эс нь гэмтэхэд л тэнд бүлэн үүсдэг.» | Sometimes the build-up does not break open. Damage to its surface cells is enough for a clot to form there. |
| G-081 | «Сорви бол үхсэн булчингийн оронд үүсдэг холбогч эд. Сорви бол булчин биш.» | A scar is connective tissue that forms in place of dead muscle. A scar is not muscle. (FACTS F-128. The earlier draft said "a scar cannot contract": true by inference, but not a statement of the source read, so the line now says only what F-128 says.) |
| G-091, G-092 | «Эхлээд ялтас наалдаж цайвар бүлэн үүсгэнэ. Дараа нь утаслаг торонд улаан эс орооцолдож, бүлэн улаан болно.» | First platelets stick and form a pale clot. Then red cells are caught in the mesh of threads and the clot turns red. |
| G-096 | «Уян гуурс бол эмч судсаар, ихэвчлэн бугуйн артериар зүрх хүртэл оруулдаг урт, нарийн гуурс юм.» | The flexible tube is a long, thin tube that the doctor passes through a vessel, usually the wrist artery, up to the heart. («ихэвчлэн» = "usually", as FACTS F-122 and F-173 now say; the earlier draft said "often".) |
| G-097 | «Чиглүүлэгч утас бол уян гуурс явах замыг заадаг маш нарийн утас юм.» | The guide wire is a very thin wire that shows the flexible tube its way. |
| G-098 | «Баллон бол шингэнээр дүүргэхэд тэлдэг жижиг уян сав юм. Нарийссан судсыг дотроос нь тэлдэг.» | The balloon is a small flexible container that widens when it is filled with liquid. It widens the narrowed vessel from inside. |
| G-099 | «Стент (тэлэгч) бол судсыг нээлттэй байлгадаг нарийн металл торон хоолой юм.» | A stent (literally "widener", the clinicians' other word) is a thin tube of metal mesh that keeps the vessel open. (The guideline's own phrase: «судсыг нээлттэй байлгахад», p040.) |
| G-100 | «Эмч уян гуурсаар баллон, стентийг нарийссан хэсэгт хүргэж, судсыг тэлдэг.» | Through the flexible tube the doctor brings the balloon and the stent to the narrowed part and widens the vessel. |
| G-102 | «Титэм судасны зураг дээр эмч судас хаана нарийссан, хаана бөглөрснийг хардаг.» | On the picture of the coronary arteries the doctor sees where a vessel is narrowed and where it is blocked. |
| G-103 | «Бүлэн уусгах эмийг зөвхөн эмч хэрэглэдэг.» | Only a doctor gives the clot-dissolving medicine. |
| G-128 | «1 мкм (микрометр) бол 1 мм-ийн мянганы нэг юм.» | 1 micrometre is one thousandth of 1 mm. |
| G-068 (D-053) | «Артерийн судасны хатуурал (атеросклероз): артерийн ханан дотор өөхний хуримтлал (товруу) үүсч, олон жил томордог өвчин.» | Atherosclerosis: a disease in which a fatty deposit (plaque) forms inside the artery wall and grows for many years. (FACTS F-223, F-070, F-088. Two bracket pairs: show it only where «товруу» is already known, or drop the bracket.) |
| G-084 (D-053) | «Эмбол: бүлэн эсвэл товруугаас салж, цусаар зөөгдөн жижиг судсыг бөглөдөг хэлтэрхий.» | Embolus: a piece that breaks off a clot or a plaque, is carried by the blood and blocks a small vessel. (FACTS F-190.) |
| G-203 | «Тамхи, цусны даралт ихсэх, чихрийн шижин, цусан дахь холестерин ихсэх үед дотор давхрааны эс муу ажилладаг.» | With smoking, high blood pressure, diabetes and high blood cholesterol, the lining cells work less well. (FACTS F-218: an association, not a mechanism per factor; explains an idea, not a new name.) |

Proposed lesson strings that use only glossary terms (also "wording for review"):
- Scene 3 title (Q-16, "From crack to clot"): «Хагарлаас бүлэн хүртэл» (from the rupture to the clot).
- Extension label pattern (Q-32): «цагаан эс (нэмэлт нэр: моноцит)» (white cell; additional name: monocyte).

## 1. First-use rule

- Cap: at most ONE new term per panel (UI_RULES). A panel that introduces a new term carries that term's explanation
  line (table above) and no other new name. After first use the short form is used.
- Class A - new terms. They need the explanation line at first use and count against the cap:
  G-015, G-016, G-017 (the three grade 11 cell names), G-018, G-020, G-028, G-034, G-066, G-067, G-071, G-072, G-075,
  G-081, G-096, G-097, G-098, G-099, G-102, G-128.
  The other lines of the explanation table (G-007, G-029, G-055, G-063, G-091 and G-092, G-100, G-103) explain an idea,
  not a new name; they do not count against the cap (G-007 goes with the class B pair «ялтас (тромбоцит)»).
  Two class A terms carry the clinicians' word in brackets at first use: «өөхний хуримтлал (товруу)» and «стент
  (тэлэгч)». The bracket belongs to the same term and is not a second new term, but such a panel carries nothing else
  new, and the bracket word is never used alone afterwards.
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
  After R8: SCENES S4-03 lets the student steer the wire, so «чиглүүлэгч утас» (G-097) is a ninth term if that step
  keeps its `[TERM: guide wire]`; its two words are plain, and the line of the table is its explanation. «титэм судасны
  зураг» (G-102) is a plain phrase and needs a line only where the screen first appears. The full name of the lesson
  artery (G-028) is shown once, in the orientation step; captions afterwards use the short form or «зүүн титэм судас».
- A `PROVISIONAL-human` word is written in SCRIPT.md with the mark `[PROVISIONAL G-xxx]` until the row is approved.
  An `official` or `descriptive` word carries no mark.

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

Form of address (ruling made with SCRIPT.md, 2026-12-03): the student is addressed as «чи» and every instruction is in the
friendly polite imperative «-аарай / -ээрэй / -оорой / -өөрэй» («дараарай», «олоорой»), never the bare stem. No
exception is left: the armed skip is a drawn mark (UI_RULES UI-56, C.2a budget 10), and its words go in the hint line as
«Алгасах уу? Дахин дараарай.» (SCRIPT BAR.h1.1). The teacher decides whether «та» with the
textbook form «... уу» is wanted instead (SCRIPT question T-1); that would lengthen almost every instruction.

- Numbers are digits, not words. Thousands with a non-breaking space, no decimals where a whole number is honest. Two
  exceptions, both in the label strip's value row only (SCRIPT ruling R-5): «1000×» and the thinning value «1/{N}» are
  written without the thousands space.
- Magnification: on the dial «1×», «10×», «100×», «1000×», «20 000×»; in a caption's value line «Өсгөлт 20 000×»; in a
  sentence «20 000 дахин томруулсан».
- Scale: in a caption «1 м = бодит 50 мкм» (1 m here = 50 micrometres in reality); in the label strip's value row the
  short form without spaces around the sign, «1 м=50 мкм» (SCRIPT `STRIP.fld.scale.*`, UI_RULES C.2a budget 8). The word
  «масштаб» is not needed.
- Time scale of the flow scenes: strip value «{F}× удаан»; sentence «Цаг {F} орчим дахин удаан явна» (the factor is
  computed by the build; F-151 requires «орчим» in every sentence form).
- Sped-up scenes: strip values «Секундэд {MO} сар» (Scene 2) and «{R}× хурдан» (the clot replay); the real spans are named
  in words in the captions, from their FACTS rows.
- Cell density: strip value «1/{N}»; sentence «Ойр: {N} улаан эсээс 1-ийг зурсан» (G-131; N is computed, never typed).
  Enlarged particles: «томруулж үзүүлэв» (G-125). Tints: «бодит өнгө биш» (G-132).
- The always-visible label strip is two rows (UI_RULES UI-52, C.2a budgets 8 and 9): row 1 the four values behind drawn
  icons, 36 characters together; row 2 one note line. The first draft's three-line example («Өсгөлт 20 000× (1 м = бодит
  50 мкм)» / «Цаг: 5 000 дахин удаашруулсан» / «20 улаан эс тутмын 1-ийг үзүүлэв») is WITHDRAWN (QA re-check of SCRIPT,
  2026-12-03: it contradicted budget 8, ruling R-5 and the computed N); SCRIPT section 5 holds the forms.
- Emergency number: always the three digits «103» together, as ONE string that the build keeps in one place (FACTS F-138:
  confirmed as of 2026-12-03, with an expiry rule - the two official pages are opened again in the week before every
  release and before the competition date; never «112», never «103 эсвэл 112»). Every student wording writes the token
  `{EMERGENCY_NUMBER}`, never the digits (QA review of SCRIPT, 4.1). First mention with the service:
  «Түргэн тусламж: {EMERGENCY_NUMBER}»; action line «Тэр даруй түргэн тусламж дуудаарай: {EMERGENCY_NUMBER}» (call the
  ambulance at once: the number). In both lines the number stands alone after a colon, without a case ending, so a change
  of the number changes one string and no grammar. Narration reads the same digits; a recorded voice line with the number is re-recorded with the string.
  The life message follows FACTS F-137: «Өнгөрөх болов уу гэж бүү хүлээгээрэй. Тэр даруй түргэн тусламж дуудаарай.» (do not
  wait to see if it passes; call the ambulance at once) - wording for review; no sentence about driving oneself (held
  back in F-137), and no minutes (F-174).
- Instructions to the student use the polite imperative of the textbooks («... тэмдэглэнэ үү», Bio IX p. 44; the shell
  string «ачаална уу» already does).
- The story people (Update 01, D-018, 2026-12-05; they replace the earlier patient «Дорж», «52 настай»): «Бат», a grade 9
  student («9-р ангийн сурагч», the students' peer, from the teacher's own slide 1), and his grandfather, the patient:
  «Батын өвөө», «65 настай» (FACTS F-183). Given names only: no family name, school, district or photograph; always third
  person; the first page says «Зохиомол хүмүүс» (invented people). The grandfather is named «Батын өвөө» at his first
  mention on every page or scene (genitive «Батын өвөөгийн», dative «Батын өвөөд»); afterwards on the same page or in the
  same scene «өвөө». A bare «өвөө» never comes first: a student who lives with a grandfather would hear his or her own.
  Bat's parents (abroad, in the teacher's story) are not mentioned in headset text. «Бат» is a very common name, so a
  classmate may share it: question 19.
- The artery of the lesson (Q-13): first use «зүүн титэм судасны өмнөд уруудах салаа», afterwards «зүүн өмнөд уруудах
  салаа» (G-028, both printed in the national guideline). Where a line has no room - the scale line, for example -
  «зүүн титэм судас» (G-027, textbook) is true and enough for the statement about diastole. Never «урд салаа».
- The student's role ("nano-medic" in CONCEPT.md): no approved wording; see "Concepts without a defensible wording".

## 4. Questions for the human reviewers

In priority order. T = biology teacher, P = physician. Each is answered with one word or one tick. The numbers are kept
from the first draft so that references elsewhere stay valid.

Settled by the national guideline (R8) - no longer questions, listed so that nobody asks them again:
- Stent: the spelling is «стент», not «стенд»; the gloss is «тэлэгч», and «судас тэлэгч» is a drug (was question 4).
- Balloon: «баллон»; «бортого» and «бөмбөлөг» are not clinical usage (was question 5).
- The clinicians' one word for plaque and its spelling: «товруу» (was the second half of question 3).
- The clinical words for catheter and their spelling: «сэтгүүр»; «катетер» (was the second half of question 1).
- The hospital name of the lesson artery: «ховдол хоорондын уруудах салаа (ХХУС)», with four more printed forms (was the
  second half of question 7).
- The official word for the guide wire: «чиглүүлэгч» (was question 9, first half).
- The word for the ambulance: «түргэн тусламж»; the verb: «дуудах» (was part of question 16).
- The spellings «аспирин» and «ангиографи» (were parts of questions 11 and 12).

Still open - what the guideline could not settle, because it is a text for physicians:

1. (T) Catheter, student wording: «уян гуурс» / «нарийн уян хоолой». Is «гуурс» a word the class knows: yes / no.
2. (T) Endothelium, student wording: «дотор давхрааны эс» / «дотор давхрааны хучуур эс». (P) Only if a bracket is wanted: the base form of the international word, written out: ____ (the guideline prints only «эндотелийн»).
3. (P, T) Plaque: is the bracket in «өөхний хуримтлал (товруу)» shown to grade 9 at first use: yes / no (default: yes).
4. (T) Stent: is the first-use form «стент (тэлэгч)» clear to grade 9: yes / no.
5. (T) Balloon: does «баллон» mislead (gas cylinder) even with its first-use line: yes / no.
6. (T) May the grade 11 names «нейтрофил», «моноцит», «макрофаг» be shown to grade 9 as marked additional names: yes / no.
7. (P) Lesson artery, short on-screen form: «зүүн өмнөд уруудах салаа» (guideline p025) / the longer «зүүн титэм судасны өмнөд уруудах салаа» (p085) everywhere / other printed form: ____. (T) Is the note "«өмнөд» = on the front side" needed: yes / no.
8. (P, T) Fibrous cap: «бүрхүүл» / «хатуу давхарга» / «таг». (Nothing in the guideline.)
9. (T) Guide wire: the plain addition in «чиглүүлэгч утас» is right: yes / no.
10. (T) Spelling: «идэвхжсэн ялтас» / as the textbook prints the verb. And one tick for the Q-33 defaults: «холестерин», «артери», «хавхлаг», «ялтас» with «тромбоцит» once.
11. (P, T) Angiography screen: is the plain «титэм судасны зураг» enough, with «ангиографи» as the additional name: yes / no.
12. (P) Aspirin named in student text: yes / no (default: no; the guideline has it given by staff).
13. (T) Platelet projections: «нарийн сэртэн» / «хуурамч хөл».
14. (T) Bulk tick for the everyday and interface words that are still provisional - G-081, G-127, G-129, G-130, G-138, G-144, G-145, G-147 to G-150 - and for this agent's additions to official words (the verb «салаалах» and «судас салаалсан газар» in G-039, the button «Алхам алгасах» in G-143): all fine / change: ____.
15. (T) Micrometre: «мкм» with the one-line explanation / millimetres only.
16. (P, T, and a person in Mongolia) Emergency: the number of the one string `{EMERGENCY_NUMBER}` (today 103, FACTS F-138) reaches an ambulance dispatcher from every aimag and soum, from every handset: yes / no / unknown (FACTS F-138 lists what is still unknown, including the planned move to 112). Action line: «Түргэн тусламж дуудаарай: {EMERGENCY_NUMBER}» or the everyday alternative «{EMERGENCY_NUMBER} руу залгаарай» (the second fuses a case ending to the number and would need a new string if the number changed: not used in SCRIPT).
17. (P) Warning signs as worded in G-156 (three lines, built from the guideline's words, list from FACTS F-135): tick / change: ____.
18. (T) Decimal comma and a space for thousands: yes / no. «см/с» on a gauge: yes / no.
19. (T) The story names «Бат» and «Батын өвөө» come from your own lesson (slide 1): keep / no names («нэг сурагч», «түүний өвөө»). (Until Update 01 this asked about «Дорж».)
20. (T) The 26 first-use explanations: tick each or correct it.
21. (T) Platelet (FACTS Ruling P): the lesson never writes «ялтас эс» and never asks «аль эс» where a platelet is an answer; it quotes the textbook's «бөөмгүй, эсийн жижиг хэсэг». The curriculum criterion says «ялтас эсүүд». Does the lesson's strict use clash with how the criterion is assessed: yes / no.
22. (P) Clinical words the teacher guide will give beside the student wording - «сэтгүүр» / «катетер», «товруу», «тэлэгч», «чиглүүлэгч», «шууны артери», «зүрхний дутмагшил», «товруу задрах», «титэм судсан дотуурх эмчилгээ»: all as a cardiologist would say them today: yes / change: ____.
23. (T) Update 01: «хэлтэрхий» for a piece of a clot (G-170) and «эдгэрсэн хагарал» for a healed crack (G-171): fine / change: ____.
24. (T, P) Update 01: the gauge «Нэг цохилтод шахах цус» (G-172) - clear to grade 9: yes / no; (P) the clinical term for the teacher guide: ____.
25. (T) Update 01: the magnifier «томруулагч» (G-175), or the grade 6 word for a hand lens: ____.
26. (T) Update 01: «уртааш зүссэн загвар» and «хөндлөн зүсэлт» (G-174): the words of «Биологи VIII» for a vessel cut lengthwise and across: same / ____.
27. (T) Update 01: «биеийн ачаалал» and the button «Шатаар өгсөх» (G-176): fine / change: ____.
28. (P) Update 01 round 2: the clinical Mongolian names of the LAD's diagonal and septal branches for the teacher guide (G-185; proposals «диагональ салаа», «таславчийн салаа»): ____.
29. (T) Update 01 round 2: «битүү улаан» for "opaque red" (real blood in the cutaway, SCRIPT S0-09.fbr.1): clear / ____ (e.g. «тунгалаг бус улаан»).
30. (T) Update 01 round 2: the step badges «Алхам 1: Цус, холестерин» ... «Алхам 5: Загвар, зөвлөгөө» match your step names: yes / ____; «нэг алхам зузаарна» (a step thicker, S3-12.fbr.2) is not confused with the badges: yes / no.
31. (T) Update 01 round 2: the log line «Шатнаас бусад үед нэг жигд» ("except on the stairs, one steady rate", LOG.simp.10): clear / ____.
32. (T) Update 01 round 4: the worksheet homework table 2 - «Тархины судасны өвчин» (G-186) and «Зүрхний титэм судас нарийсах өвчин» for the guideline's «зүрхний ишеми» (G-069); table 1 «Цус харвалт» (G-083): clear to grade 9 / ____.
33. (P) Update 02: clinical names for the teacher guide only (G-193): «гүрээний вен», «эгэмний доорх артери», «бугалганы артери», «гуяны артери» / «гуяны вен»: right / ____; the common iliac artery: ____; and «гүрээний артери» beside the textbook's «гүрээний судас» (G-191): yes / ____.
34. (T) Update 02: the ride's vehicle «капсул» (G-197): fine / «бүхээг» / ____.
35. (T) Update 02: «өвчүү» for the breastbone (G-198), if ever needed: right / ____.
36. (T) Update 02: the colour legend «Улаан: хүчилтөрөгч ихтэй цус» / «Хүрэн улаан: хүчилтөрөгч багатай цус» (G-195) rather than the textbook's «артерийн цус» / «венийн цус» on screen: agree / ____.
37. (T) Update 02: «хүний биеийн тунгалаг загвар» (G-187) for the see-through body: clear / ____.
38. (T) Update 02 round 2: «зураас» for the moving streaks in the body's vessels (G-200), in «Зураас нь цус тасралтгүй
    урсахыг харуулна.», and «том судсууд» for "the large vessels" (SCRIPT V.note.2; «гол судсууд» would read as the
    aorta): natural / ____.
39. (T) D-040: the ECG term «зүрхний цахилгаан бичлэг» (G-201, the national guideline's) on screen, or do your students
    know «ЭКГ» better (then the teacher guide gives both): ____; the strip lines «Шугам нь зүрхний цахилгаан бичлэгийн
    загвар.» and «Ийм бөглөрөлд бичлэг өөрчлөгдөж болно.» (SCRIPT V.note.11, V.note.14): clear / ____.
40. (T) D-040 framing lines (SCRIPT section 39): «Хүний биеийн загвар: хэний ч бие биш.»; «Загварт: Батын өвөөгийнх шиг
    нарийсал.» (or «...нарийсалтай.»); «Тиймээс өгсөхөд өвөөгийн цээж өвддөг.»; «Шигдээсийн үед зүрх ихэвчлэн цохилсоор.»:
    natural / ____; and «хавирга» for the teacher guide (G-202): right / ____.
41. (P) D-040: one simplified trace whose segment after the tall spike is raised (about 10-25 % of the spike's height) as
    the picture of an acute blockage of the LAD for grade 9, with the teacher-guide paragraph of FACTS F-210 (9): acceptable /
    change: ____; normal shape on the stairs (no effort change drawn): acceptable / ____.
42. (T) D-053: «товруу» as the short word on the new route, after «өөхний хуримтлал (товруу)» once (G-067 ruling): yes /
    keep «хуримтлал».
43. (T) D-053: the headings «Өөрчилж болох / Өөрчилж болохгүй эрсдэлт хүчин зүйл» (G-204) instead of «өөрчлөгдөх
    боломжгүй»: fine / ____.
44. (T) D-053: «хорт зуршил» with its items named («Тамхи, архи зэрэг хорт зуршил», G-205): fine / ____.
45. (T) D-053: «Илүүдэл жин» on a risk card for 14-year-olds (G-206): fine / ____ / only in your oral lesson.
46. (T) D-053: step 1 title «Алхам 1: Дотор давхраа муу ажиллана» (G-203) is natural Mongolian: yes / ____.
47. (T) D-053: the rewritten options of quiz Q1-Q4 (review part 4) still test what you wanted: yes / ____.
48. (T) D-053: «шим бодис» (G-208) and «эрүүл бус хооллолт» (G-209) are your class's words: yes / ____.
49. (T) D-054: «Тохиргоо» for "settings" on the pause panel (G-210): fine / ____.
50. (T) D-054: «Дахин» on the Restart tile and «Энэ хэсэг эхнээсээ эхэлнэ.» as its confirmation (G-211): fine / «Эхнээс» /
    ____.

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
- «судасны тромбоз» (G-095), the bypass operation (G-101), «халдварт бус өвчин» (G-122): textbook words the lesson does
  not need; teacher guide only. («эмбол», G-084, left this list in Update 01: the teacher's step 4 uses it, the U-5 step
  shows it once with its first-use line.)
- Drug names (G-104): none in student text unless the physician decides otherwise.
- «нейтрофил» (G-015): only inside the optional stain mode; the scored scanner task uses «цагаан эс».
- «чиглүүлэгч утас» (G-097): named only in the step where the student steers the wire (SCENES S4-03). If that step is
  cut or the wire is not shown, the lesson works with one tool word («уян гуурс»).
- The clinical words the national guideline prints and a grade 9 student does not need (R8, Q6): «сэтгүүр», «катетер»,
  «тэлэгч» alone, «чиглүүлэгч» alone, «товруу» alone, «эндотелийн», «ангиографи» except as a marked additional name,
  «шууны артери», «ховдол хоорондын уруудах салаа» and «ХХУС», «ишеми», «зүрхний дутмагшил», «антиагрегант»,
  «антикоагулянт», and every abbreviation of the guideline (ТиСДЭ, ТиСДО, БУЭ, STЗШ, ЗД). All of them belong in the
  teacher guide beside the student wording, spelled as printed.
- «алтан цаг» ("golden hour"; printed in the guideline, p018): not on screen. In the guideline it is a set of treatment
  targets, not sixty minutes (FACTS F-169, F-172); the lesson says "as fast as possible" and gives no minutes to wait.
- «судас тэлэгч»: never, in any student or teacher text about the stent (it is a drug; G-099, note N-4).

## 7. Concepts without a defensible wording today

- The base (nominative) form of the international word for the endothelium: the guideline prints only the genitive
  «эндотелийн»; no agent derives the base form. (The clinicians' words for catheter and plaque are no longer missing:
  «сэтгүүр» / «катетер» and «товруу», rows G-096 and G-067.)
- A Mongolian word for the fibrous cap, for the lumen as clinicians say it, and for plaque erosion: none is printed in
  the guideline (R8); the rows G-071, G-037 and G-075 keep the school word or the description.
- A student wording for "the lining works less well" (FACTS F-070; the guideline's clinical phrase is «эндотелийн үйл
  ажиллагааны алдагдал»): to be written in SCRIPT.md from ordinary words and read by the teacher; no term is created.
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
- [x] R8 applied 2026-12-03 (guideline words read by eye, two readers): 13 rows to `official`, 3 to `descriptive`, 16
      stay provisional; notes N-1 to N-7 rewritten as rulings; first-use lines G-007 (new), G-028, G-067, G-081, G-096,
      G-099, G-102 changed; section 3 (emergency strings, lesson artery), section 4 (settled list, questions 1-22),
      sections 6 and 7 updated. Ruling P of FACTS.md carried into G-004, G-007, N-7 and question 21
- [ ] Human review: the questions of section 4 that are still open (owner names the teacher and the physician at GATE 1,
      Q-31)
- [ ] A person looks at the places R8 could not settle by itself: p007 figure 1 («Зүрхний цочмог дутагдал»), p003 lines
      88.55 and 88.56, p014 («катетр» or «катетер»), and the pages R8 lists under "Limits"
- [ ] G-152: the two official pages of FACTS F-138 are opened again in the week before every release and before the
      competition date; the check date goes into F-138 and, if the number changed, into G-152 to G-154 and section 3
- [ ] Unread textbook pages that may hold missing words: Bio VIII section 2.6 (respiration; «гуурс»?), Health IX chapter VI
      (first aid; 103?), Bio IX pp. 45, 47, 49, 51, 64-66, the rest of Bio XI (list in R6, "Open questions")
- [ ] Check every first-use explanation against its FACTS row. Done on 2026-12-03 only for the lines changed by R8 and R9
      (G-007 against F-158, G-028 against F-027, G-081 against F-128, G-096 against F-122 and F-173); the other 22 lines
      are checked when SCRIPT.md is written (step 2b)
- [ ] SCRIPT.md (step 2b, not started): every string cites its G-row; `[PROVISIONAL G-xxx]` only for the 16 rows above
- [ ] UI_RULES.md owner: allow «×», «%», «=», «/» (section 2); string check H-03: enforce the Avoid column
