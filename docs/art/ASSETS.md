# ASSETS - licence rows of every bundled asset (owner of each row: the agent that bundled it)

One row per file that ships in the build and was not written by this project's code. Code-generated (procedural) content
needs no row. A file without a row here must not ship (AGENTS.md: "no unlicensed downloads"). Checksums are SHA-256 of
the file as committed; a file that is changed (subset, converted) gets a new row that names its source row.

| File | What | Source (official) | Version | Licence | Licence file in the repo | SHA-256 | Size | Added (agent, date) |
|---|---|---|---|---|---|---|---|---|
| `src/ui/fonts/Inter-Medium.woff2` | Inter, weight 500 (text of every canvas panel: BODY, STRIP, SMALL; UI-36) | https://github.com/rsms/inter/releases/download/v4.1/Inter-4.1.zip, member `web/Inter-Medium.woff2`, unmodified (zip SHA-256 `9883fdd4a49d4fb66bd8177ba6625ef9a64aa45899767dde3d36aa425756b11e`) | 4.1 (font version 4.001;git-9221beed3) | SIL Open Font License 1.1, no Reserved Font Name | `src/ui/fonts/Inter-OFL.txt` | `0ff3e94614e1493eb556314fd247ae6c4a85a7783b4cc86be539940cf83f2a48` | 114,348 B | lesson-designer, 2026-12-03 |
| `src/ui/fonts/Inter-Bold.woff2` | Inter, weight 700 (titles, button and control names, new terms; UI-36, UI-47) | same zip, member `web/Inter-Bold.woff2`, unmodified | 4.1 (4.001;git-9221beed3) | SIL Open Font License 1.1, no Reserved Font Name | `src/ui/fonts/Inter-OFL.txt` | `fa888127b6da015b65569f0351f3b5c391ad928904951f1c20e9f8462a8d95ea` | 114,840 B | lesson-designer, 2026-12-03 |
| `src/ui/fonts/Inter-OFL.txt` | Licence text shipped beside the fonts (OFL condition 2) | same zip, member `LICENSE.txt`, unmodified | 4.1 | - | itself | `262481e844521b326f5ecd053e59b98c8b2da78c8ee1bdbb6e8174305e54935a` | 4,380 B | lesson-designer, 2026-12-03 |
| `src/assets/brand/octolearn-london-school.jpeg` | School logo "OctoLearn London School" (white mark on navy), 1,182 x 1,180 JPEG; framed print in the model room (ART_BIBLE K.1.7), decoration only, no student text depends on it | The owner's own school identity; unchanged copy of `../VRbioMicroscopeDev/src/assets/octolearnlondon.jpeg` (same SHA-256, checked 2026-12-05) | - | NOT an open licence and NOT CC0: used in this project with the owner's permission (D-019); not for reuse outside this project; anyone forking the public repository must remove or replace it | none (permission recorded in `docs/agent/DECISIONS.md` D-019) | `68b5e9f62a5818048fe697577fb69736038c2732902a4aef29a51bc1aabbbae5` | 39,441 B | main session (copied), row by cell-lookdev-artist, 2026-12-05 |

Notes
- Why Inter (BACKLOG H-02, UI_RULES UI-36): of 16 OFL sans-serif families checked on 2026-12-03 that carry all 35
  Mongolian Cyrillic letters in both cases (Ө ө Ү ү included) and every character of UI-37, Inter has the tallest capitals
  (0.728 em) and the tallest lowercase (0.546 em), and its mean advance over the SCRIPT strings (0.545 em at weight 500)
  is the 0.55 that UI_RULES C.2a planned with, so no budget gets smaller. Static weights 500 and 700 are published by the
  project itself as web fonts. Measurements: the lesson-designer hand-back of T-005 step 1a.
- Size: the two files are the full Inter character set (Latin, Greek, Cyrillic). The OFL allows a subset (Inter has no
  Reserved Font Name); a subset to the UI-37 list plus basic Latin would be about a tenth of the size. Not done yet: it
  would be a new row with its own checksum.
- School logo (D-019): drawn at load into a 512 x 512 region of the generated room Atlas B (1,024 x 512; ART_BIBLE
  K.1.6, K.1.7; render plan section 3), with its brightest channel scaled to at most 240/255 (UI-127), so the file itself
  ships unchanged and costs no separate texture. Placed on the right wall (yaw +51, elevation +12, 12.2 degrees square;
  UI-127). If the texture budget ever asks for a smaller FILE, a 512 px downscale is a new row with its own checksum that
  names this row as its source. The repository is public: the README or credits page should say that the logo is not
  covered by the project's code licence (owner's choice of wording).

## Planned rows (candidate, not downloaded)

Nothing below is in the repository or the build. Rule (D-022, 2026-12-05): the hearts are procedural (`src/bio`) first;
a bundled heart mesh is allowed ONLY under CC0, public domain or CC BY, after a biomedical anatomy review of the file,
with our own coronary tubes; NO share-alike (CC BY-SA), NC or ND file ships. A candidate becomes a real row only after
(1) the licence is read on the official page (not a mirror or a summary), (2) it passes the criteria of ART_BIBLE K.3.9,
(3) a GLB on the headset path has its own PERF_BUDGET E.1 row, and (4) the bundling agent adds file, checksum and size.
Source of every candidate: `docs/research/R11-cutaway-and-heart-references.md` Q3 (ids H-n).

| Candidate | What | Source (official) | Licence as found (NOT verified by a person) | Obligations if used | Status |
|---|---|---|---|---|---|
| R11 H-3 "Realistic Human Heart" (neshallads, 2022) - candidate C, the planned fallback | whole heart, 22,562 triangles, 1 material, 4 PBR textures; coronaries sculpted into the surface, not separate | https://sketchfab.com/3d-models/3f8072336ce94d18b3d0d055a1ece089 | CC BY 4.0 (Sketchfab API, read by realism-researcher 2026-12-05) | credit creator, title, link, licence and "modified" (decimated to about 12 k, region weights painted, textures not shipped); our own coronary tubes, fat, materials | candidate C (D-022): used only if the procedural heart fails K.3.9 criterion 1 or 3, and only after a biomedical anatomy review; not downloaded. The review needs a side-by-side sheet (front view at the seat's size, about 150 px tall; one close-up; a back view; a left view) on which the 8 items of `docs/reviews/bio-2026-12-05-U01-round2.md` part 3.5 are identifiable without labels (chirality not mirrored; RV front, LV left border and apex, LAD groove to just right of the apex; both auricles, pulmonary trunk, aorta, SVC, IVC, pulmonary veins; proportions within 10 % of 12 : 8 : 6; no baked pathology or cadaver look; sculpted coronary relief in the right grooves or removable; fat only in grooves, round the great-vessel roots and over parts of the RV; CC BY 4.0 read on the official page with the author's name). Rejected if mirrored, the LAD groove misses the apex, contradicting sculpted vessels cannot be removed, scan or cadaver look, or proportions off by more than 10 % |
| R11 H-4 "Human heart, realistic anatomical model" (TinkerLane Studio, 2024) | 20,370 triangles, clean quad topology, vessels painted in the texture, anatomy simplified | https://sketchfab.com/3d-models/adb2c91ec8194b24b7ba431aa573a906 | CC BY 4.0 (Sketchfab API) | as H-3 | second CC BY option if H-3 fails the anatomy review; not downloaded |
| R11 H-2 / H-2f HRA Visible Human heart, male / female | 164 k / 86 k triangles, untextured, 14 parts (atria, ventricles, septum, valves, papillary muscles), NO coronaries | HRA 3D reference organs (R11 Q3) | CC BY 4.0 | credit; heavy decimation | shape reference only (over budget, no coronaries); not downloaded |
| R11 H-10 BodyParts3D parts (current release) | per-part OBJ incl. LAD and circumflex | https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html | CC BY 4.0 for the current release per a search extract only (licence page not loaded); releases 3.0 and older CC BY-SA 2.1 JP | credit "BodyParts3D, The Database Center for Life Science" | only as a path reference to trace our own coronary tubes, after a person reads the licence page; never bundled |

Excluded by D-022 (look-only references; never bundled, never traced): R11 H-1 University of Dundee CAHID exterior heart
(CC BY-SA 4.0, 3.09 M triangles; the best anatomy, used for proportion and groove comparison on the side-by-side sheet);
R11 H-9 Z-Anatomy (CC BY-SA 4.0); BodyParts3D releases under CC BY-SA 2.1 JP; R11 H-7 UMCG coronary models (CC BY-NC-SA);
NIH 3D 3DPX-000900 (CC BY-NC per R11 H-12, listed in round 1 as a candidate: withdrawn); R11 H-8 Visible Heart Lab
specimen scans (CC BY, but a cadaver look the brief forbids). Round 1 listed BodyParts3D and Z-Anatomy as fallback base
meshes with the owner's OK for share-alike; D-022 removed that option.
