# R13 MakeHuman base mesh: licence, download source and headless use for the Update 02 body   Status: fact-checked

Date: 2026-12-07   Agent: realism-researcher (brief: D-039 / E-004)   Fact-check: realism-researcher REFUTE pass, 2026-12-07   Domain review: not yet (cell-lookdev-artist for the build plan; main session for the ASSETS.md rows)

## Summary

- Verdict: **ALLOWED WITH CONDITIONS.** The MakeHuman "hm08" base mesh (`base.obj`) and the official targets (`*.target.gz`) are
  released under **CC0 1.0 Universal** (stated in the file header of `base.obj`, in `LICENSE.md` of both the `makehuman` and
  `mpfb2` repositories, and in the 2020 licence FAQ). A body we derive from them may be committed to a public repository and
  shipped in the web app with no attribution and no share-alike. Only the code (MakeHuman AGPL-3, MPFB GPL-3) is copyleft, and
  we need none of it.
- Conditions: (1) take only `base.obj`, targets and `macro.json` from the official `mpfb2` GitHub repository, pinned to a commit;
  (2) never use the CC-BY asset packs, user-contributed ("community") assets or the genitalia proxies; (3) do not copy any MPFB /
  MakeHuman Python code into `tools/blender/` (write our own parser); (4) do not use the MakeHuman name or logo as an endorsement
  (CC0 waives no trademark rights); (5) keep the source files, their CC0 text and SHA-256 sums with the script (D-039).
- Source: `https://raw.githubusercontent.com/makehumancommunity/mpfb2/<commit>/src/mpfb/data/...` - plain `curl`, no app, no
  add-on, no account. The 1.x asset repository `makehumancommunity/makehuman-assets` returns 404 and the community asset site is
  offline since 2026-10-21; GitHub stays online (official news).
- Headless Blender 5.3: yes, without MPFB. A ~100-line script can parse `base.obj` (text, quads), add the gzip-text targets
  (`index x y z` per line, offsets in the OBJ frame) with fixed weights, drop helper vertices (index >= 13380), remesh / smooth /
  decimate to the ART_BIBLE `Body_Shell` budget (4-6 k triangles) and export GLB.
- Size: body = 13,380 vertices of a quad mesh (helpers bring the file to 19,158 vertices). Exact body face count: not found in
  the docs (estimate about 13.3 k quads, about 26.6 k triangles); the E-004 script must print it. Genital geometry is not part
  of the body range (helper / proxy only). Confidence: high for the licence, medium for the build details.

## Recommendations

| # | Recommendation | Impact | Cost | Risk | Confidence | Based on |
|---|---|---|---|---|---|---|
| 1 | Use the hm08 `base.obj` + official macro targets from `makehumancommunity/mpfb2`, pinned to commit `3dd4b202ab5c2f1ac47e391d89302e0258ca3803` (master on 2026-12-07); licence row as in "Assets and licences" below | H | L | L | H | Q1, Q2, CL-01..CL-08 |
| 2 | Keep the inputs out of `src/`: `tools/blender/makehuman/{base.obj, *.target.gz, macro.json, LICENSE.ASSETS.md, SOURCE.md}`; only the derived `body-u02.glb` ships | M | L | L | H | Q1, D-039 |
| 3 | Write our own OBJ + target parser in `tools/blender/body.py` (Python stdlib `gzip`, `bpy.data.meshes.new` + `from_pydata`); do NOT install MPFB and do NOT copy MPFB / MakeHuman code (GPL-3 / AGPL-3) | H | L | L | H | Q3, CL-09..CL-12 |
| 4 | Neutral adult = MPFB default macros: gender 0.5, age 0.5 (25 years), muscle 0.5, weight 0.5, height 0.5, proportions 0.5, race 1/3 each -> six `<race>-<gender>-young` targets at weight 1/6 each (universal and height / proportions targets contribute nothing at these values) | H | L | M | M | Q3, CL-13, CL-14 |
| 5 | Delete all helper vertices (index >= 13380: tongue, joints, eyes, eyelashes, teeth, genital helper, tights, skirt, hair, ground), then voxel-remesh (closes eye and mouth openings, removes face detail), smooth the head, decimate to 4-6 k triangles; print vertex / face / triangle counts | H | M | M | M | Q4, CL-15..CL-18 |
| 6 | Do not use the proxy meshes (proxy741, female1605, male1591, ...): they are CC0 but only inside the 267 MB system-assets zip on a host whose community services were shut down; decimating the base body reaches the same budget | L | L | L | M | Q2, Q4, CL-19 |
| 7 | Credit voluntarily (not required) in the about / licence page: "Body shape derived from the MakeHuman hm08 base mesh (CC0 1.0)" - no logo, no endorsement wording | L | L | L | H | Q1, CL-07 |

## Decisions needed from the owner

- Body type for E-004 (lesson content, needs biomedical-content-expert): (a) gender-neutral young adult (MPFB default; recommended,
  matches D-039 "neutral adult"), (b) the 65-year-old grandfather of the story (gender 1.0, age 0.8077 = 65 years by the MakeHuman
  age formula), (c) race weighting: equal mix (recommended, neutral) or `asian` 1.0. All options use only CC0 files.
- Vendor the inputs (about 2.6 MB: `base.obj` 1,749,303 B + six targets about 777 kB + text) in `tools/blender/makehuman/` as D-039
  says ("source files and their licence kept with it"), or keep only a fetch script with pinned URLs and SHA-256. Recommended: vendor
  (works offline, the asset host is unstable).

## Findings per question

### Q1 Licence of MakeHuman / MPFB exports, base mesh and bundled assets

- Answer: base mesh, targets, proxies, skins, eyes, eyebrows, eyelashes, hair, system clothes, poses and the JSON mesh data that ship
  with MakeHuman 1.x and MPFB 2 are CC0 1.0. Exports / output carry no licence from the program ("your data"). The code is AGPL-3
  (MakeHuman) and GPL-3 (MPFB). No attribution is required. Assets that are NOT CC0 and must be avoided: the asset packs listed under
  "CC-BY" on the asset-pack index (e.g. Bodyparts 02, 03, 06; Hair 02, 03; Dress 02, 03; Animal targets 02-04; System eye materials 03;
  several clothes packs), every third-party / user-contributed asset (each has its own licence), and the genitalia proxies (removed
  from the official bundle and moved to user-contributed assets).
- Evidence (quotes are exact):
  - `base.obj` header (mpfb2 and makehuman repos, same git blob): "This asset was explicitly released as CC0 in september 2020." It
    names the copyright holders at release (Data Collection AB, Joel Palmius, Jonas Hauquier) and ends `# basemesh hm08`.
  - MakeHuman `LICENSE.md` section C lists "The base mesh and proxies", "Targets and modifiers", textures, clothes, poses and states
    "These assets have been released under CC0 1.0 Universal." Section D: "It is the opinion of the MakeHuman project that no output
    from MakeHuman contains any trace of program logic." Third-party assets: "it is your own responsibility to make sure you abide by
    its specific license."
  - MPFB `LICENSE.md`: "The MPFB source (as defined per the above) is released under GPLv3."; assets include "JSON data with mesh
    information"; "These assets have been released under CC0 1.0 Universal."; output: "We regard these things as your data, which is
    yours to handle as you see fit." `LICENSE.ASSETS.md` in mpfb2 is the unmodified CC0 1.0 legal code. MPFB manifest:
    `license = ["SPDX:GPL-3.0-or-later"]`.
  - 2020 FAQ: "Targets, proxies and the base mesh are considered graphical assets, covered by CC0." and "Targets are CC0 no matter how
    you got hold of them."
  - Licence page: "All core assets are shared under Creative Commons, CC0."; no payment, copyright notice or attribution needed.
  - CC0 1.0 section 4a: "No trademark or patent rights held by Affirmer are waived, abandoned, surrendered, ..." ("MakeHuman" is
    written with a TM sign on the targets page).
- Sources: https://raw.githubusercontent.com/makehumancommunity/mpfb2/master/src/mpfb/data/3dobjs/base.obj ;
  https://raw.githubusercontent.com/makehumancommunity/makehuman/master/LICENSE.md ;
  https://raw.githubusercontent.com/makehumancommunity/mpfb2/master/LICENSE.md ;
  https://raw.githubusercontent.com/makehumancommunity/mpfb2/master/LICENSE.ASSETS.md ;
  https://raw.githubusercontent.com/makehumancommunity/mpfb2/master/src/mpfb/blender_manifest.toml ;
  https://static.makehumancommunity.org/oldsite/faq/what_changed_regarding_the_license_in_2020.html ;
  https://static.makehumancommunity.org/about/license.html ;
  https://static.makehumancommunity.org/assets/assetpacks/index.html ;
  https://static.makehumancommunity.org/oldsite/faq/what_happened_to_the_special_assets_genitalia.html ;
  https://creativecommons.org/publicdomain/zero/1.0/legalcode.en (all accessed 2026-12-07)
- Claim type: documented

### Q2 Official, stable download source for the base mesh only

- Answer: the `mpfb2` GitHub repository, actively maintained (last push 2026-12-05), holds `base.obj` and all targets as plain files.
  Each file downloads with `curl` from raw.githubusercontent.com; no app, add-on, login or LFS. Pin a commit, not `master`.
- Evidence (GitHub API, measured 2026-12-07):
  - `src/mpfb/data/3dobjs/base.obj`: 1,749,303 B, git blob `d26635e9326e3cca30778fd7b9c00062b03cce09`; the same blob and size sit
    at `makehuman/data/3dobjs/base.obj` of the 1.x repository, so the two copies are identical. Last change to the mpfb2 copy:
    commit `f60b86a`, 2021-03-25.
  - `src/mpfb/data/targets/macrodetails/`: `<race>-<gender>-<age>.target.gz` (24 files, 112-154 kB each), `universal-*` (a few bytes
    to about 100 kB), `macro.json` 4,356 B, subfolders `height/` and `proportions/`. The six files for a neutral young adult:
    `african-female-young` 123,654 B; `african-male-young` 132,860 B; `asian-female-young` 135,687 B; `asian-male-young` 130,005 B;
    `caucasian-female-young` 127,369 B; `caucasian-male-young` 127,922 B (sum 777,497 B).
  - `src/mpfb/data/mesh_metadata/hm08_config.json` (3,600 B): vertex index ranges of body and helpers.
  - `LICENSE.ASSETS.md` 6,962 B at the repository root (CC0 text to ship beside the files).
  - Pin: master = `3dd4b202ab5c2f1ac47e391d89302e0258ca3803` (2026-12-05). URL form:
    `https://raw.githubusercontent.com/makehumancommunity/mpfb2/3dd4b202ab5c2f1ac47e391d89302e0258ca3803/src/mpfb/data/3dobjs/base.obj`
  - Full `git clone` is about 89 MB (API `size` 89,406 KB) - not needed; GitHub reports the repo licence as "NOASSERTION" because it
    mixes GPL code and CC0 data (the LICENSE files are authoritative).
  - Not usable: `makehumancommunity/makehuman-assets` (the 1.x `download_assets_git.py` target) returns HTTP 404. Official news
    2026-10-21: the forum and legacy asset repository were taken offline; static site, asset packs and GitHub repositories stay online.
    News 2026-11-08: community moves to Discord; no replacement asset repository yet.
  - Alternative (not recommended): `makehuman_system_assets_cc0.zip`, 267 MB, mirrors files.makehumancommunity.org and
    files2.makehumancommunity.org; contains proxies, skins, eyes, hair, clothes, not needed for the body.
  - MPFB release: v2.0.18 (2026-10-10), `blender_version_min = "4.2.0"`, no max stated.
- Sources: https://api.github.com/repos/makehumancommunity/mpfb2/contents/src/mpfb/data/3dobjs ;
  https://api.github.com/repos/makehumancommunity/makehuman/contents/makehuman/data/3dobjs/base.obj ;
  https://api.github.com/repos/makehumancommunity/mpfb2/contents/src/mpfb/data/targets/macrodetails ;
  https://api.github.com/repos/makehumancommunity/mpfb2/commits?path=src/mpfb/data/3dobjs/base.obj ;
  https://api.github.com/repos/makehumancommunity/mpfb2 ;
  https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/download_assets_git.py ;
  https://static.makehumancommunity.org/news/2026-10-21-community-site-shut-down.html ;
  https://static.makehumancommunity.org/ (news list) ;
  https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html ;
  https://static.makehumancommunity.org/mpfb/downloads.html (all accessed 2026-12-07)
- Claim type: measured (API listings) and documented

### Q3 Headless use in Blender 5.3 without the add-on

- Answer: yes. Neither MakeHuman nor MPFB is needed; the data formats are simple text. MPFB itself loads `base.obj` with Blender's
  built-in OBJ importer (`bpy.ops.wm.obj_import(..., use_split_objects=False, use_split_groups=False)`) and relies on unchanged vertex
  indices. For robustness against importer changes in 5.x (not verified: the Blender 5 API page returned 403), parse the OBJ ourselves
  (`v`, `vt`, `f` lines; faces are `v/vt` quads) so vertex index i in the file is vertex i in Blender.
- Target format (from MPFB `targetservice.py`, described, not copied): gzip-compressed UTF-8 text; skip empty lines and lines starting
  with `#` or `"`; each data line is `index x y z` with offsets in the OBJ (Y-up) frame. MPFB converts to Blender Z-up as
  `x, -z, y`, the same conversion it gets for the OBJ. Units: decimetres; MPFB's `create_human` default `scale: float = 0.1` gives
  metres. A target with weight w adds w x offset to listed vertices only.
- Macro weights (from CC0 `macro.json` and MPFB `targetservice.py`): each macro is split into parts; between a part's `lowest` and
  `highest`, weight(high) = (value - lowest)/(highest - lowest), weight(low) = 1 - that; a value outside a part gives nothing; a target's
  weight is the product of its components; weights at or below 0.01 are dropped. Defaults: all macros 0.5, race 0.33 each (MPFB;
  MakeHuman 1.x `setDefaultValues` sets age, gender, muscle, weight, height, bodyProportions to 0.5).
  - Gender part: lowest -0.01, highest 1.01 (female -> male): at 0.5 both 0.5.
  - Age parts: baby/child to 0.1874998, child/young 0.1874999-0.49998, young/old 0.49999-1.01: at 0.5, young about 1.0.
  - Height: minheight below 0.49, maxheight above 0.51: at 0.5 no height target. Proportions: uncommon below 0.4999, ideal from 0.50
    (exactly on the boundary gives nothing in MPFB's rule): at 0.5 none.
  - Universal targets at average muscle / average weight are 74-78 B files (practically empty).
  - Result for the neutral adult: base + sum over 3 races and 2 genders of (1/3 x 1/2) x `<race>-<gender>-young` (MPFB uses 0.33 not
    1/3; the difference is 1 %).
  - Age in years (MakeHuman 1.x `human.py`): MIN 1, MID 25, MAX 90; above 25 years, value = (years - 25)/((90 - 25) x 2) + 0.5, so
    65 years = 0.8077.
- Licences of the needed files: `base.obj`, the six targets and `macro.json` are CC0 (Q1: "Targets and modifiers", "JSON data with mesh
  information"). The algorithm description above is a fact about the data; reimplementing it in our own words is not copying GPL code.
- Project evidence: headless Blender 5.3 scripts already build GLBs here (`tools/blender/heart.py`, E-001/E-003, run with
  `-b --factory-startup -P`). Python `gzip` is in Blender's bundled standard library (documented Python stdlib).
- Not recommended: installing MPFB headless (extension install by command line, Blender >= 4.2) - adds GPL code to the toolchain,
  fails under `--factory-startup` unless installed each run, and gives nothing the parser does not.
- Sources: https://raw.githubusercontent.com/makehumancommunity/mpfb2/master/src/mpfb/services/objectservice.py ;
  https://raw.githubusercontent.com/makehumancommunity/mpfb2/master/src/mpfb/services/targetservice.py ;
  https://raw.githubusercontent.com/makehumancommunity/mpfb2/master/src/mpfb/services/humanservice.py ;
  https://raw.githubusercontent.com/makehumancommunity/mpfb2/master/src/mpfb/data/targets/macrodetails/macro.json ;
  https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/apps/human.py ;
  https://static.makehumancommunity.org/assets/creatingassets/maketarget/targets.html (all accessed 2026-12-07)
- Claim type: documented (source code and data read); the Blender 5.3 importer behaviour is unverified

### Q4 Polygon counts and what a neutral, face-less frosted-glass body needs

- Answer: the visible body is vertices 0-13379 (13,380 vertices) of an all-quad mesh; the file holds 19,158 vertices with helpers. The
  only documented face count, 14,766 ("Homunculus 08", older topology page), has an unclear scope (body or body + helpers); estimate
  for the body alone by Euler's formula for a quad mesh with a few openings: about 13.3 k quads, about 26.6 k triangles (opinion,
  to be measured by the script). The ART_BIBLE / ASSETS.md candidate `Body_Shell` budget is about 4-6 k triangles, so decimate by
  about 5x.
- What to do for "neutral adult, no genitals, no face detail":
  - Delete every vertex with index >= 13380. Ranges (official): helper-tongue 13380-13605, joints 13606-14597, eyes 14598-14741,
    eyelashes 14742-14991, teeth 14992-15127, helper-genital 15128-15327, helper-tights 15328-18001, helper-skirt 18002-18721,
    helper-hair 18722-19149, ground 19150-19157.
  - Genitals: the official FAQ says genitalia proxies were removed from the bundle and the code "does not do anything unless a
    genitalia proxy is enabled"; the genital helper lies outside the body range, and the `targets/genitals/` files are only
    penis-* targets (174-559 B) that we do not load. The shape of the default groin is not documented (unverified): check it on the
    E-004 capture and smooth it if needed.
  - Face: the body includes eyelids, mouth and ears. A voxel remesh (closes eye and mouth openings) followed by a smooth of the head
    region and decimation gives a closed, detail-free shell that suits a frosted / fresnel material; the fingers may merge at a coarse
    voxel size - choose the voxel size on the capture (opinion).
  - Faces of `base.obj` are quads with UVs (`f v/vt ...`); UVs are not needed for an untextured glass shell.
- Sources: https://static.makehumancommunity.org/about/concepts/basemesh.html ;
  https://raw.githubusercontent.com/makehumancommunity/mpfb2/master/src/mpfb/data/mesh_metadata/hm08_config.json ;
  https://static.makehumancommunity.org/makehuman/docs/professional_mesh_topology.html ;
  https://static.makehumancommunity.org/mpfb/docs/assets/basemesh_and_helpers.html ;
  https://api.github.com/repos/makehumancommunity/mpfb2/contents/src/mpfb/data/targets/genitals ;
  base.obj chunks at offsets 900000 and 1400000 (quad face lines, `g body`, `g helper-tights`) (all accessed 2026-12-07);
  docs/art/ASSETS.md "Update 02 candidates" (Body_Shell 4-6 k triangles)
- Claim type: documented (ranges, quads); opinion (face-count estimate, remesh plan)

### Q5 Verdict and licence row

- Verdict: **allowed with conditions** (the five conditions in the Summary). The derived body GLB is project-made from CC0 inputs and
  carries the project's own licence; CC0 imposes no obligation. The licence rows are in "Assets and licences" below.

## Claims table

| id | claim | source | fact-check verdict |
|---|---|---|---|
| CL-01 | `base.obj` (hm08) is CC0 1.0 since September 2020 | base.obj header; makehuman and mpfb2 LICENSE.md; 2020 FAQ (2026-12-07) | Confirmed - three independent official statements agree; no contrary statement found |
| CL-02 | Targets and modifiers (incl. macrodetails) are CC0 | mpfb2 LICENSE.md sec. C; 2020 FAQ (2026-12-07) | Confirmed |
| CL-03 | Output / exports carry no licence from the program | makehuman and mpfb2 LICENSE.md sec. D (2026-12-07) | Confirmed; moot for us because all inputs are CC0 anyway |
| CL-04 | Code is AGPL-3 (MakeHuman) and GPL-3 (MPFB) | about/license.html; blender_manifest.toml (2026-12-07) | Confirmed |
| CL-05 | Some asset packs are CC-BY; third-party assets carry their own licences; genitalia proxies are user-contributed | assetpacks/index.html; LICENSE.md sec. D; genitalia FAQ (2026-12-07) | Confirmed (the index itself has inconsistencies, e.g. Suits 04 vs 05; irrelevant, we use no pack) |
| CL-06 | Pre-2020 advice ("base mesh is AGPL", "only GUI exports are CC0") | Unity forum, OSI list 2017 (search results, 2026-12-07) | Refuted as current: superseded by the 2020 change (CL-01) |
| CL-07 | No attribution required; CC0 waives no trademark rights | about/license.html; CC0 legal code 4a (2026-12-07) | Confirmed |
| CL-08 | mpfb2 and makehuman `base.obj` are the same file, 1,749,303 B | GitHub API, both blobs `d26635e9...` (2026-12-07) | Confirmed (measured) |
| CL-09 | `makehuman-assets` GitHub repo is gone; community asset repo offline since 2026-10-21; GitHub stays online | API 404; news 2026-10-21 (2026-12-07) | Confirmed |
| CL-10 | MPFB loads base.obj with `bpy.ops.wm.obj_import(use_split_objects=False, use_split_groups=False)` and depends on stable indices | objectservice.py (2026-12-07) | Confirmed for MPFB; unverifiable for Blender 5.3 here (docs 403) - hence our own parser |
| CL-11 | Target lines are `index x y z`, gzip text, OBJ frame; MPFB maps to Blender as (x, -z, y) | targetservice.py (2026-12-07) | Confirmed (source read via a summarising fetch; recheck with the first file the script parses) |
| CL-12 | OBJ units are decimetres (MPFB scale 0.1 = metres) | humanservice.py, `scale: float = 0.1` and unit thresholds (2026-12-07) | Confirmed indirectly; the script must print the body height to check |
| CL-13 | Default macros 0.5, race 0.33 each; part boundaries as in macro.json | targetservice.py; macro.json; human.py (2026-12-07) | Confirmed |
| CL-14 | Age 65 years = 0.8077 | human.py MIN 1 / MID 25 / MAX 90 (2026-12-07) | Confirmed (arithmetic) |
| CL-15 | Body = vertices 0-13379; helpers to 19157 | basemesh.html; hm08_config.json (2026-12-07) | Confirmed (two sources) |
| CL-16 | Mesh is quads only | topology page "Quads only"; base.obj face lines (2026-12-07) | Confirmed for hm08 (MakeHuman 2's own base mesh is triangular - a different product, not used) |
| CL-17 | 14,766 faces | professional_mesh_topology.html (2026-12-07) | Unverifiable - scope unclear; body estimate about 13.3 k quads is an opinion |
| CL-18 | No genital geometry in the body range by default | genitalia FAQ; basemesh.html ranges (2026-12-07) | Confirmed for geometry; groin shape unverified (capture check) |
| CL-19 | System assets zip is 267 MB and holds the proxies | makehuman_system_assets.html (2026-12-07) | Confirmed |

## Proposed experiments

| E-id | Hypothesis in one line | Budget | URL flag |
|---|---|---|---|
| E-004 (already decided, D-039) | hm08 + six young targets, helpers removed, remeshed and decimated to 4-6 k triangles reads as a real human body (not a mannequin) behind frosted glass, side by side with the procedural V.2 body | 1 session; inputs about 2.6 MB in `tools/blender/makehuman/`; output GLB 120-220 kB (ASSETS.md estimate) | none |

## Proposed backlog items

| Title | Owner | P | Gate |
|---|---|---|---|
| Fetch the pinned CC0 inputs into `tools/blender/makehuman/` with SOURCE.md (URLs, commit, SHA-256) and LICENSE.ASSETS.md | cell-lookdev-artist | P0 | research:R13 |
| `tools/blender/body.py`: own OBJ + target parser, fixed macro weights, helper deletion, remesh / smooth / decimate, prints counts and height | cell-lookdev-artist | P0 | research:R13 |
| Licence rows in docs/art/ASSETS.md (text below) | main session | P0 | research:R13 |
| Body type choice (neutral young adult vs 65-year-old grandfather) | biomedical-content-expert + owner | P1 | user |

## Open questions / not found

- Exact body face count of hm08 (only "14766 faces" with unclear scope was found).
- Blender 5.3 `bpy.ops.wm.obj_import` parameters and vertex-order guarantee: the Blender API and manual pages returned HTTP 403. Our own
  parser removes the dependency.
- Shape of the default groin and the eye / mouth openings: not documented; judge on the E-004 capture.
- Whether files.makehumancommunity.org (asset-pack mirror) is still reachable after the 2026-10-21 shutdown: not checked (not needed).
- SHA-256 of the files: not computed (nothing downloaded under this brief); the fetching agent records them.

## Assets and licences

Rows proposed for `docs/art/ASSETS.md` (columns: File | What | Source (official) | Version | Licence | Licence file in the repo | SHA-256 |
Size | Added). The SHA-256 is filled in by the agent that downloads; `<commit>` = `3dd4b202ab5c2f1ac47e391d89302e0258ca3803`.

| File | What | Source (official) | Version | Licence | Licence file in the repo | SHA-256 | Size | Added (agent, date) |
|---|---|---|---|---|---|---|---|---|
| `tools/blender/makehuman/base.obj` | MakeHuman hm08 base mesh (Wavefront OBJ, quads, decimetres, Y-up; body = vertices 0-13379, helpers 13380-19157). Build input for `tools/blender/body.py`; never bundled in the app | https://raw.githubusercontent.com/makehumancommunity/mpfb2/<commit>/src/mpfb/data/3dobjs/base.obj , unmodified (same git blob `d26635e9326e3cca30778fd7b9c00062b03cce09` as makehuman/data/3dobjs/base.obj) | hm08; mpfb2 commit 3dd4b202 (file last changed in f60b86a, 2021-03-25) | CC0 1.0 Universal (file header: "This asset was explicitly released as CC0 in september 2020."); no attribution required | `tools/blender/makehuman/LICENSE.ASSETS.md` | (fill) | 1,749,303 B | (agent, date) |
| `tools/blender/makehuman/targets/{african,asian,caucasian}-{female,male}-young.target.gz` (6 files) | MakeHuman macro targets (gzip text, `index x y z` offsets) blended at weight 1/6 each for a neutral 25-year-old adult | https://raw.githubusercontent.com/makehumancommunity/mpfb2/<commit>/src/mpfb/data/targets/macrodetails/<name> , unmodified | mpfb2 commit 3dd4b202 | CC0 1.0 Universal (mpfb2 LICENSE.md sec. C "Targets and modifiers") | same | (fill, one per file) | 123,654 / 132,860 / 135,687 / 130,005 / 127,369 / 127,922 B | (agent, date) |
| `tools/blender/makehuman/macro.json` | Macro part boundaries (reference for the fixed weights) | https://raw.githubusercontent.com/makehumancommunity/mpfb2/<commit>/src/mpfb/data/targets/macrodetails/macro.json , unmodified | mpfb2 commit 3dd4b202 | CC0 1.0 Universal | same | (fill) | 4,356 B | (agent, date) |
| `tools/blender/makehuman/LICENSE.ASSETS.md` | CC0 1.0 legal code as shipped by MPFB | https://raw.githubusercontent.com/makehumancommunity/mpfb2/<commit>/LICENSE.ASSETS.md , unmodified | mpfb2 commit 3dd4b202 | - | itself | (fill) | 6,962 B | (agent, date) |
| `src/assets/models/body-u02.glb` (mesh `Body_Shell`) | Transparent body shell, helpers removed, remeshed, smoothed head, decimated to 4-6 k triangles | PROJECT-MADE: `tools/blender/body.py` from the CC0 MakeHuman hm08 base mesh and macro targets above (no MakeHuman / MPFB code used) | (script date) | the project's own licence; inputs CC0 1.0 (no conditions). Voluntary credit: "Body shape derived from the MakeHuman hm08 base mesh (CC0 1.0)". No MakeHuman logo or endorsement | `tools/blender/makehuman/LICENSE.ASSETS.md` (inputs) | (fill) | (fill) | (agent, date) |

Never use (not CC0 or not ours to clear): CC-BY asset packs on static.makehumancommunity.org/assets/assetpacks (e.g. Bodyparts 02/03/06,
Hair 02/03, Animal 02-04, System eye materials 03, Dress / Shirts / Pants / Shoes / Suits / Underwear "02"/"03" packs); any
user-contributed / third-party asset; genitalia proxies; MakeHuman / MPFB Python code (AGPL-3 / GPL-3).

## Review notes (domain agent)

Not reviewed yet.

## Appendix

REFUTE pass (2026-12-07). Attacked: (1) "the base mesh is CC0" - searched for contrary statements; found only pre-2020 material
(OSI license-discuss 2017, Unity forum) and an old fork README calling mesh data AGPL-3; the current official LICENSE files and the
file header itself say CC0 -> kept. (2) "exports are CC0" - the current text does not say "CC0 exports"; it says output is "your data"
-> wording corrected to "no licence from the program". (3) "14 k quads" - no official body face count -> marked unverifiable.
(4) "download via makehuman-assets" - the repo 404s -> replaced by mpfb2. (5) "Blender importer keeps order" - true for MPFB's use,
unverified for 5.3 -> own parser recommended.
