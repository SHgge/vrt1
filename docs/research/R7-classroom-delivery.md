# R7 Classroom and jury delivery: offline use, launch, hosting, casting and logistics on Quest 3S   Status: fact-checked

Date: 2026-12-03   Agent: realism-researcher / R7 investigate session   Fact-check: realism-researcher (independent), 2026-12-03 (43 Confirmed, 1 Refuted as worded, 10 Unverifiable; see Review notes)   Domain review: pending

Starting point: the sibling report `../VRbioMicroscopeDev/docs/research/R7-build-delivery.md` (read 2026-12-03, Status: draft).
Only its Q1 and Q2 were completed (production build sizes, lazy emulator chunks); its Q5 (caching and offline), Q6
(deployment safety) and Q7 (HTTPS for local testing) were never filled in. This report cites its measured sizes and answers
the delivery questions it left open. It does not repeat its webpack findings.

## Question list (write-ahead; a question is done when its section below is filled)

- [x] Q1 Offline behaviour of a WebXR page in the Quest Browser (service worker, quota, eviction, caching strategy, pitfalls)
- [x] Q2 Installable web app on Quest (PWA install, immersive sessions in a PWA, other ways to get an icon)
- [x] Q3 GitHub Pages for this build (limits, headers, compression, 404, Actions deploy, custom domain) and alternatives
- [x] Q4 Launching on many headsets (URL, QR, companion app, bookmarks, device management, a 15-headset preparation list)
- [x] Q5 Showing the headset view to others (casting, recording, a spectator page)
- [x] Q6 A weak or hostile network (download arithmetic, captive portals, client isolation, mitigations)
- [x] Q7 Headset logistics for 25-30 minutes (battery, sleep, updates, boundary, accounts, hygiene)
- [x] Q8 Privacy and data (minors, local storage, Mongolian and general rules)
- [x] Q9 Release hygiene (version string, content hashes, rollback, smoke test, demo checklist)
- [x] Self-attack in REFUTE mode (Appendix A1), claims table (54 claims, verdict column empty), recommendations, checklists, summary
- [x] Independent fact-check by a different agent, 2026-12-03 (verdict column filled for all 54 claims; corrections
      marked in place; checklists annotated step by step; device checks R7-DC-18..22 added; Appendix A3 measured
      headers, A4 calculations)
- [ ] Domain review (`quest-render-engineer`, `xr-interaction-engineer`, `lesson-designer`, `qa-verifier`)

## Summary

- Hosting: GitHub Pages is enough. Its documented limits (1 GB site, 100 GB a month) are far away; its real limits
  are a fixed 10-minute cache lifetime (measured by the fact-check on public Pages sites, still not documented; it
  also gzips `.js`, `.html`, `.json`, `.glb`, `.wasm` but not `.ktx2`), no configurable headers, and the need for
  internet.
- Offline: Meta documents nothing about service workers or offline use in the Quest Browser. It is Chromium (157 in
  November 2026), so a precaching service worker should make the lesson start without a network - an inference that
  only the headset can confirm (R7-DC-01..04). Without a service worker the lesson is not offline-capable.
- "Install": the only documented path is packaging with Bubblewrap for the Store or sideloading; an in-Browser install
  was an experiment in 2025 and is undocumented now. Not worth it before the competition; bookmark + open tab instead.
- Launch: no documented way to push a URL to fifteen unmanaged headsets at once. Prepare each headset once (type or
  Web Launch, bookmark, cache, verify build id). Managed services are free from Meta since 2026-02 but probably not
  available to a Mongolian school; third-party tools cost USD 4-12 per headset per month.
- Showing it: wireless casting is fragile (same Wi-Fi, same account, probably internet; cost on the headset unknown).
  A jury demo needs three display paths: USB cast through Meta's developer hub, wireless cast on the team's own
  hotspot, and a desktop presenter view of the same app that cannot fail; plus a recorded headset video.
- Release hygiene: a visible build id, content-hashed files, a live smoke test, and a freeze after the headsets are
  prepared. A new release reaches a cached headset only after an explicit update step.
- Confidence: high for the GitHub, Chromium and Workbox facts (primary pages read); low for everything about the
  headset's consumer behaviour (Meta's help pages were unreadable; 17 device checks proposed).
- Fact-check 2026-12-03 (independent): 43 claims Confirmed, 1 Refuted as worded (CL-21, a detail), 10 Unverifiable
  (eight about the headset's consumer behaviour, one Chrome behaviour known only from secondary sources, one about
  the law; each has a check, 22 checks now). The set-up survives. "Cannot fail" above is the author's phrase for
  the presenter view: it has no unverified link, but it does not exist yet and needs the laptop to work.
  Nothing about the headset is proven: until R7-DC-01, 02, 07, 10 and 14 are run, "offline", "cast" and "survives
  taking the headset off" are assumptions, and the only display path that is documented end to end is the laptop.

## Recommendations

Ranked, best first. Impact, cost and risk are H/M/L; confidence is H/M/L and follows from the evidence. Kind: BUILD
(into the app or the pipeline), BRING (buy or borrow), REHEARSE (do with the real hardware).

| # | Kind | Recommendation | Impact | Cost | Risk | Confidence | Based on |
|---|---|---|---|---|---|---|---|
| 1 | BUILD | Build id (date + commit) shown on the launch page and in VR, plus `version.json`; content-hashed file names | H | L | L | H | Q9.1; CL-21, CL-09 |
| 2 | BUILD | Service worker with a build-generated precache (Workbox), relative scope, project-prefixed cache names, an "offline ready" indicator and an explicit "new version - update" button. Fact-check 2026-12-03: safe to build (every web-platform claim under it is Confirmed); Workbox already keeps two projects' precaches apart by scope, so the prefix rule is needed for `localStorage` keys and for any hand-written reset routine (Q1.7b); it must not be CALLED offline-capable before R7-DC-01/02 | H | M | M (stale-version bugs if done by hand; Quest behaviour unverified) | M | Q1; CL-07..CL-13, CL-02 |
| 3 | REHEARSE | Run the device checks R7-DC-01, 02, 03, 14 as soon as #2 exists; nothing in the delivery plan counts as offline-capable before they pass | H | L | L | H | Q1.3, Q1.4, Q7.3 |
| 4 | BUILD | Launch page as a kiosk: one large start button, resume at the same step after the session ended or the headset was taken off, "new student" clears progress; pause on `visibilitychange` | H | M | L | M | Q4.6, Q7.3; CL-46 |
| 5 | REHEARSE | Prepare every headset once with Checklist A and freeze releases afterwards; never release in the last 24 hours before a class or demo | H | L | L | H | Q9.2; CL-10, CL-21 |
| 6 | BUILD | Desktop presenter mode of the same build for the projector (class Variant B and the jury) | H | M | L | M | Q5.4 |
| 7 | BRING + REHEARSE | Jury kit: Developer Mode on the demo headset, a long USB-C data cable, Meta's developer hub on the laptop, `dist/` served on `http://localhost:8080` with `adb reverse`. Fact-check 2026-12-03: each piece is documented separately (port mapping, `localhost` as a secure context, hub for macOS, hub cast); that they work TOGETHER for a Browser WebXR session is not, so this waits for R7-DC-07. Added: use the hub's documented switches "Proximity Sensor" off and "Boundary" off on the demo headset (R7-DC-22). Developer Mode needs a verified adult (18+) developer account - start that now | H | L | M (inference until R7-DC-07 passes; was "hub on macOS unverified" - the hub is documented for macOS, the cast of a Browser session is the open part) | M | Q3.8, Q5.2; CL-28, CL-29, CL-43 |
| 8 | BRING | The team's own network for the demo: a phone hotspot (or travel router) for headset + laptop; never depend on venue Wi-Fi. Fact-check 2026-12-03: bringing the hotspot is safe; that wireless casting WORKS over it rests on CL-39, which is Unverifiable - R7-DC-10 and R7-DC-12 first | M | L | L | M | Q6.3, Q6.4; CL-39 |
| 9 | BUILD | Live smoke test after each deploy (version, every precached file, headless load, offline reload); workflow hardening (`cancel-in-progress: false`, environment restricted to `main`, release tags) | M | L | L | H | Q9.3, Q9.4; CL-25, CL-26, CL-27 |
| 10 | REHEARSE | Record the submission video early: in-headset recording at the highest settings plus presenter-view captures; measure the cost of casting and recording (R7-DC-11, 17) | M | L | L | M | Q5.3; CL-41, CL-42 |
| 11 | BUILD | Keep the headset download small and known: decide about the 3.86 MiB fallback controller models, set the precache size limit deliberately, budget the total at 20 MB or less (fact-check 2026-12-03: 20 MB fits the ten-minute target for 15 headsets on 5 Mbit/s, not for 30 - 12.5 MB for a full class loading at once; exclude the `dev` chunk) | M | L | L | H | Q6.1, Q6.2; CL-52, CL-53, CL-08 |
| 12 | BUILD | Store nothing personal: no accounts, no analytics, no third-party requests; anonymous progress in `localStorage` with a project prefix; the "medic's log" stays on the headset | M | L | L | M | Q8; CL-50, CL-51, CL-13 |
| 13 | - | Stay on the `github.io` address; no custom domain and no short-link service before the competition | M | L | L | H | Q3.7, Q4.4; CL-24 |
| 14 | - | Do not package a PWA, do not buy device management, do not build a LAN server with certificates before the competition; revisit for a school roll-out | L (now) | H | M | M | Q2, Q4.5, Q3.8; CL-17..CL-19, CL-35..CL-38 |

## Decisions needed from the owner

- D-a Offline layer: add a service worker with precache to the app (changes `src/`, the webpack configuration and adds
  one build dependency)? Options: yes with Workbox (recommended) / yes hand-written / no (online only on the day).
- D-b Final address: freeze `https://<account>.github.io/<repo>/` as the address that is printed, cached on headsets
  and shown to the jury? Recommended: yes, no custom domain and no short link. Changing it later empties every
  headset's cache.
- D-c Developer Mode on one demo headset (needs a Meta developer account on the headset's account)? Recommended:
  yes, on the demo headset only; it enables the cable fallback and the wired cast.
  (Made precise by fact-check 2026-12-03, Meta's device-setup page updated 2026-11-13: the account must belong to
  "a registered Meta developer with a verified Meta account", in a developer team, "at least 18 years old"; the
  switch is in the Meta Horizon phone app. So the decision includes WHO: an adult's account must be the one on the
  demo headset, and the verification should be started weeks, not days, before the demo.)
- D-d Accounts on school headsets: one school / teacher account on all headsets, or one account per headset?
  Meta's pages describe one account per person; what a school may do was not found. The owner or the school decides;
  the lesson itself needs no account.
- D-e Presenter mode: build a desktop presenter view for the projector? Recommended: yes (it is also the safest
  thing to show a jury and the cleanest source for the video).
- D-f "Medic's log visible to the teacher" (concept section 4): keep it on the headset and on paper (recommended, no
  data leaves the device) or plan a networked teacher view (needs a server and a privacy decision; not before the
  competition).
- D-g Controller model fallback: precache the 3.86 MiB `generic-trigger` models too, or leave them to be fetched on
  demand on non-Quest devices? Recommended: leave them out of the headset precache.
- D-h Who brings the demo network (phone with mobile data as hotspot) and who rehearses Checklist B with the real
  laptop; the date of the freeze before the competition.
- D-i Filming pupils for the competition video: permission from the school and parents is the owner's to arrange.

## Findings per question

Reading note for every section: Meta's consumer help pages (`www.meta.com/help/quest/...`) returned only their title to the
fetch tool, and `web.archive.org` is blocked for this agent. Statements from those pages are therefore marked
"search extract, page not readable" and must not be treated as read. Meta's developer pages
(`developers.meta.com/horizon/...`) were readable and carry a "last updated" date, which is given with each claim.
Several fetched Meta developer pages also contain a block of instructions addressed to AI agents (install a `metavr`
command-line tool). That text is not part of the documentation content and was ignored.

### Q1 Offline behaviour of a WebXR page in the Quest Browser

- Answer (short): Meta documents nothing about service workers, Cache Storage, quota or offline start for the Quest
  Browser. The browser is Chromium-based and kept close to current Chromium (Browser 157.0 of 2026-11-18 is "Chromium
  Milestone 157"), so the Chromium rules below are the best available evidence, but "the lesson starts with no network"
  is an inference until the headset proves it (device checks R7-DC-01..04). Without a service worker the lesson is NOT
  offline-capable: GitHub Pages serves everything with a 10-minute freshness lifetime (Q3), so a reload after ten
  minutes needs the network.

1. Service worker and Cache Storage support in the Quest Browser.
   - Evidence: Meta's "Browser specs" page says only that the browser "uses the Chromium rendering engine" and gives
     an example user agent (`OculusBrowser/39.2... Chrome/136...`, labelled an example, "not a feature contract").
     It names no web API other than WebXR. The 2026 release notes (Browser 146.0, 2026-04-21, to 157.0, 2026-11-18)
     carry Chromium's milestone numbers as version numbers (three entries - 146.0, 156.0, 157.0 - name the milestone
     in words) and mention neither service workers nor offline use. (Corrected by fact-check 2026-12-03: was
     "follow Chromium milestones one to one"; the seven entries from 146.1 to 154.1 name no milestone.) An older entry
     (Browser 34.1, 2024-07-09, as listed by Wikipedia's version table - a pointer, not a primary source) says the
     Background Fetch API was enabled for downloading content "to be used while offline"; Background Fetch is an
     extension of service workers, so that entry implies service workers were present by then.
   - Not found: any Meta statement that service workers work, or do not work, in the Quest Browser; any report of a
     measured airplane-mode start of an `immersive-vr` session. One open-source project README claims its Quest 2
     WebXR app "runs offline" after the first load through a service worker (unverified, not cited as evidence).
   - Source: https://developers.meta.com/horizon/documentation/web/browser-specs/ (updated 2026-07-21);
     https://developers.meta.com/horizon/release-notes/web/ (read 2026-12-03);
     https://en.wikipedia.org/wiki/Meta_Quest_Browser (pointer; all accessed 2026-12-03).
   - Claim type: documented (Chromium base, milestone numbers); opinion/inference (service workers behave as in
     Chrome for Android); to be measured (R7-DC-01).

2. Storage quota and eviction for a site that is not installed (Chromium rules).
   - Evidence: in Chromium-based browsers "an origin can store up to 60% of the total disk size" in both best-effort
     and persistent modes; the figure is computed from total, not free, disk size. Under storage pressure the browser
     deletes the data of the least recently used origin first, and an evicted origin loses everything at once
     (Cache API and IndexedDB together). Origins that were granted persistence by `navigator.storage.persist()` are
     skipped. Chromium grants or denies that request silently, without a prompt, from heuristics: site engagement,
     whether the site "has been installed or bookmarked", and notification permission. web.dev adds that Chrome
     rarely clears data automatically; users clearing browsing data by hand is the more common loss.
   - What this means here: a lesson build of 1-20 MB is far below any quota. The realistic ways to lose the cache on
     a school headset are (a) someone clears the Browser's data, (b) the page was opened in a private window, (c) the
     headset is nearly full of games and Chromium evicts under storage pressure, (d) a factory reset. Mitigation:
     call `navigator.storage.persist()` once, bookmark the page (one of the documented Chromium heuristics), and show
     a visible "ready for offline use" state on the launch page so a teacher can see the cache is intact.
   - Not found: the Quest Browser's own quota or eviction behaviour (Meta publishes nothing); whether its private mode
     keeps a service worker (in Chrome it does not persist past the private session).
   - Source: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
     (last modified 2026-01-05); https://web.dev/articles/persistent-storage (undated; both accessed 2026-12-03).
   - Claim type: documented (Chromium); inference (applies unchanged to the Quest Browser).

3. Can an immersive session start with no network once everything is cached?
   - Evidence: the WebXR Device API (W3C Candidate Recommendation Draft, 2026-11-09) requires a secure context and
     transient user activation for `requestSession()` and lists consent requirements; in the part of the specification
     that could be read (the first quarter of the text) nothing ties a session to network connectivity. A page served
     by a service worker from Cache Storage keeps its `https://` origin and is a secure context. Nothing documented
     says the Quest Browser needs a connection to start a session.
   - Not found: a Meta statement or a measured report. Unknown and headset-only: whether the Quest Browser shows an
     offline interstitial before the service worker answers, whether a headset with Wi-Fi off still restores tabs and
     opens bookmarks normally, and whether the WebXR permission prompt for a new origin needs the network.
   - Source: https://www.w3.org/TR/webxr/ (CRD 2026-11-09, accessed 2026-12-03; only characters 0-100,000 read).
   - Claim type: documented (requirements of the specification); inference (offline start works); R7-DC-02.

4. What happens to a running session when Wi-Fi drops?
   - Evidence: none specific to the Quest. By the specification a session ends by `end()`, by a device change or by
     the user agent shutting it down; a network change is not among the conditions read. JavaScript that is already
     loaded keeps running. What fails is every later `fetch`: lazy chunks (`import()`), textures or audio loaded per
     scene, and the controller models. In this code base the controller models are requested only after the session
     starts (`XRControllerModelFactory` with `./assets/xr-profiles`, `src/core/xr.js`), which the existing device
     check DC-013 already expects to fail without a network.
   - Consequence: either a service worker precaches every file, or the launch page preloads every lazy file before
     it enables the "enter VR" button. The service worker does both jobs and also covers a reload.
   - Claim type: inference from the specification and the code (read 2026-12-03); R7-DC-03.

5. What exactly must be cached. Everything `dist/` contains for the headset path (list from `webpack.config.cjs`,
   read 2026-12-03):
   - `index.html` (the navigation request; also cache the directory URL `./`, because students open `/repo/`, not
     `/repo/index.html`);
   - the entry bundle (today `index.bundle.js`) and every lazy chunk (`*.chunk.js`): scene chunks when they exist;
     the `emulator` chunk is needed only on a desktop without WebXR (the spectator page of Q5) and is small enough to
     precache everywhere (73 kB in the sibling measurement, `../VRbioMicroscopeDev/docs/research/R7-build-delivery.md` Q2);
   - `assets/xr-profiles/profilesList.json`, and for `meta-quest-touch-plus` and `generic-trigger`: `profile.json`
     and the `left.glb` / `right.glb` models;
   - everything under `assets/` (fonts, audio, textures, KTX2 files and the Basis transcoder `.js` + `.wasm` if R3's
     compressed textures are adopted - the transcoder is fetched at run time and is easy to forget);
   - the web app manifest and icons, if Q2's manifest is added.
   - Not to cache: nothing cross-origin exists in the production build (`docs/agent/DELIVERY.md`), which is what keeps
     opaque responses out (pitfall c below).

6. Caching strategy for a versioned static build.
   - Recommendation: precache the whole build with a build-generated revision manifest (Workbox
     `workbox-webpack-plugin`, `GenerateSW` or `InjectManifest`), served cache-first. Workbox documents exactly this
     case: the manifest is a list of `url` + `revision`; URLs that already contain a content hash use `revision: null`;
     HTML "cannot include revisioning information" in its URL and gets a build hash; new or changed files are fetched
     in the new worker's `install` event; requests are answered cache-first; files that left the manifest are removed
     on `activate`. Workbox itself says "Never hardcode revision info" into a hand-written manifest.
   - Hand-written worker: possible in about 40 lines (cache name = build id, `cache.addAll(list)` in `install`, delete
     other caches in `activate`, cache-first `fetch`), with no dependency. Its weak point is the file list: it must be
     generated by the build anyway, and `cache.addAll` re-downloads every file on every release. A hand-written
     worker is acceptable only with a build step that writes the list and the build id; otherwise a renamed chunk
     silently drops out of the cache and the failure shows only offline, in class.
   - Two Workbox defaults that bite a WebXR build: `maximumFileSizeToCacheInBytes` defaults to 2,097,152 bytes, so a
     larger bundle, GLB or audio file is left out of the precache (with a build warning only); and `exclude`
     defaults to `[/\.map$/, /^manifest.*\.js$/]`. Whether files emitted by `copy-webpack-plugin` (the controller
     profiles) are picked up is not stated on the page - verify by reading the generated manifest in the build
     (proposed experiment E-R7-01).
   - Source: https://developer.chrome.com/docs/workbox/modules/workbox-precaching ;
     https://developer.chrome.com/docs/workbox/modules/workbox-webpack-plugin (both undated, accessed 2026-12-03).
   - Claim type: documented (Workbox behaviour and defaults); opinion (the choice).

7. Pitfalls.
   - (a) Stale version after a release. Documented life cycle: the browser checks the worker script on every
     navigation to an in-scope page, and Chrome 68+ ignores HTTP caching headers for that check, so Pages' 10-minute
     header does not delay it. A byte-different worker installs, then "will wait until the existing worker is
     controlling zero clients". Result: the first load after a release still shows the OLD build, and a plain reload
     does not fix it ("refreshing the page isn't enough to let the new version take over"); the new build appears
     only after every tab of the lesson was closed or navigated away. Calling `skipWaiting()` removes the wait but means the
     new worker may control a page loaded with old files - dangerous with fixed file names (today's `index.bundle.js`),
     safe with content-hashed names. Recommended behaviour: content-hashed names; the launch page shows the running
     build id and, when a new worker is waiting, a button "new version - update" that tells the waiting worker to
     `skipWaiting()` and reloads once it has taken control (never an automatic reload, never during a VR session);
     the teacher's preparation step is "open, press update if offered, check the build id" (Checklist A).
     Also documented: the first visit is not controlled by the worker ("if your page loads without a service worker,
     neither will its subresources"), so files fetched by that first page load are only in the HTTP cache; the
     precache downloads its own copies during `install`. "Ready for offline use" must therefore be reported from the
     worker (`navigator.serviceWorker.ready` plus a check of the precache), not assumed after the first paint.
   - (b) Scope under a GitHub Pages sub-path. The default scope is the directory of the worker script, and a worker
     "can't have a scope broader than its own location" unless the server sends `Service-Worker-Allowed`, which Pages
     cannot be configured to send (Q3). So: emit `sw.js` at the root of `dist/` (served as `/<repo>/sw.js`), register
     it with a RELATIVE URL (`navigator.serviceWorker.register('./sw.js')`), and keep every precache URL relative. A
     worker registered as `/sw.js` would 404 on a project site; a worker placed in `assets/` would control only
     `/repo/assets/`. One more consequence of the shared origin: `https://<account>.github.io` is ONE origin for all
     of the account's project sites, so Cache Storage, `localStorage` and the storage quota are shared with the
     sibling lesson. Cache names and storage keys need a project prefix, and a cache-cleanup routine must delete only
     its own prefix.
     Made precise by fact-check 2026-12-03 (was: the paragraph above, which did not say what path rules already
     separate). SHARED by the two lessons, because these are per origin: `localStorage` (MDN: "partitioned by origin
     only"), the list of caches in Cache Storage, IndexedDB, the quota, the persistence grant, eviction (an evicted
     origin loses "all of its data", so both lessons lose their caches together and either lesson's use keeps both
     alive), the Browser's "clear site data", and the results of `caches.keys()` and
     `navigator.serviceWorker.getRegistrations()` (the specification returns every registration of the same storage
     key, whatever its scope). ALREADY SEPARATED by path, with nothing to do: which worker controls which page -
     a worker at `/<repoA>/sw.js` cannot control `/<repoB>/`, and registrations are keyed by scope. Workbox's default
     cache names end in the registration scope, and its outdated-cache clean-up only touches names that contain its
     own scope (source read, branch v7), so two Workbox precaches coexist without any setting. What must be written
     by hand: a prefix on every `localStorage` key; never `localStorage.clear()`; never "delete every cache" or
     "unregister every registration" in any reset, update or "new student" routine - filter by this project's
     prefix / scope. The sibling lesson must follow the same rule, or it will wipe this one.
   - (c) Opaque responses. A cross-origin response fetched without CORS is opaque; it cannot be inspected, and Chrome
     pads its quota cost to "around 7 megabytes" each. The production build has no cross-origin request; keep it so
     (no CDN font, no CDN controller profile, no analytics script). A 404 page cached by mistake is the same family
     of bug: Pages answers a missing file with an HTML 404, and a careless worker caches that HTML as the JavaScript
     file. Precaching through a manifest (`install` fails when any file is not 200) avoids it.
   - (d) Private windows and "clear browsing data" silently remove the worker and the cache (Chromium behaviour;
     Quest Browser unverified).
   - Source: https://web.dev/articles/service-worker-lifecycle (undated);
     https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/register ;
     https://developer.chrome.com/docs/workbox/understanding-storage-quota (all accessed 2026-12-03).
   - Claim type: documented (life cycle, scope, opaque padding); inference (shared-origin consequences, which follow
     from the definition of an origin); opinion (the update UI).

### Q2 Installable web app on Quest

- Answer (short): what Meta documents TODAY (developer pages updated 2026-07-22 to 2026-11-25) is one path only: package
  the hosted site with the Meta Quest Bubblewrap CLI into an Android app (a Trusted Web Activity) and distribute it
  through the Meta Horizon Store, or sideload the APK onto a developer-mode headset with `adb`. An in-browser "install"
  button is not documented in any current page. For a class and a jury demo the realistic "icon" is a Browser bookmark
  plus the tab that is already open; packaging is optional polish with real costs.

1. Is there an "install" in the Quest Browser itself?
   - Documented now: the PWA overview says packaging "is an optional way to distribute it through the Meta Horizon
     Store" and that the web app "can remain available through its website without a PWA package". It describes no
     install-from-Browser flow.
   - Older sources: Browser 36.5 (download page updated 2025-01-14) lists under "Experimental features (not available
     to all users)": "Install to Library: Web applications may now be installed to Library", promoted on frequently
     visited hosts. The 37.0 and 37.1 pages (2025-02) and the 2026 release notes (146.0-157.0) do not mention it
     again, in either direction. Google's web.dev article on Quest PWAs (undated, written after Meta Connect 2022)
     states that the `beforeinstallprompt` event "will not fire" in the Oculus Browser. A forum thread from the
     Quest 3 period reports no install button (pointer only).
   - Conclusion: whether today's Browser offers "Install to Library" for a site with a manifest is unverifiable from
     documents. It is a two-minute headset check (R7-DC-05). Do not plan the delivery around it.
   - Source: https://developers.meta.com/horizon/documentation/web/pwa-overview/ (updated 2026-07-22);
     https://developers.meta.com/horizon/downloads/package/browser/36.5/ (updated 2025-01-14);
     https://developers.meta.com/horizon/downloads/package/browser/37.0/ ; https://web.dev/articles/pwas-on-oculus-2
     (all accessed 2026-12-03).
   - Claim type: documented.

2. Manifest requirements (for packaging).
   - A `manifest.webmanifest` following the W3C Web App Manifest, served with the app over HTTPS; "Keep `start_url`
     within `scope`"; Bubblewrap reads `name`, `short_name`, `start_url`, `scope`, `icons`, `display`, `theme_color`,
     `background_color` and a few more. App mode is `2D` (a window, also for screen-based 3D) or `immersive` ("only
     when the packaged app launches into an immersive WebXR session"). On a Pages project site `start_url` and `scope`
     must be relative (`./`) or carry the `/repo/` prefix. The older web.dev article lists `name`, `short_name` and
     `display` (`standalone` or `minimal-ui`) as required and `start_url` as optional on Oculus, and says names
     support left-to-right languages only - Mongolian Cyrillic is left-to-right, so that is not an obstacle.
   - Source: https://developers.meta.com/horizon/documentation/web/pwa-overview-gs/ (updated 2026-09-23);
     https://web.dev/articles/pwas-on-oculus-2 (accessed 2026-12-03).
   - Claim type: documented.

3. Does a packaged PWA support immersive WebXR?
   - Yes, documented: an immersive PWA should launch "directly into immersive mode right after launch without a 2D
     landing page" by calling `requestSession` when the page has loaded, and "clicking the PWA app icon is considered
     user action" for that purpose. Meta's example detects the packaged context with `window.getDigitalGoodsService`.
     This conflicts with two rules of this project unless handled: the lesson's launch page (version string, offline
     state, language) would be skipped, and a session that starts by itself on launch is fine only for the packaged
     variant.
   - Offline start of a packaged PWA: not documented. The package is a thin shell around the hosted URL; the
     packaging page says an immersive PWA "does not launch if this verification fails" (Digital Asset Links:
     `/.well-known/assetlinks.json` must be reachable on the host). `/.well-known/` at the ORIGIN root of
     `<account>.github.io` is not inside a project site (`/<repo>/`), so a project site cannot publish that file;
     the account's user site (`<account>.github.io` repository) or a custom domain is needed. This is an inference
     from the URL structure, not something Meta or GitHub states - it must be checked before anyone plans packaging.
   - Known issue (pointer): Meta's public feedback tracker has a report titled "Oculus Browser Crashes on WebXR PWA
     Launch" (intermittent infinite loading); status not read.
   - Source: https://developers.meta.com/horizon/documentation/web/pwa-webxr/ (updated 2026-07-22);
     https://developers.meta.com/horizon/documentation/web/pwa-packaging/ (updated 2026-11-25);
     https://developers.meta.com/horizon/feedback/vr/investigations/1492297682953432/ (title only; accessed 2026-12-03).
   - Claim type: documented (launch behaviour, verification); inference (the `/.well-known` problem on a project site).

4. What packaging costs.
   - Documented steps: create the app in the Developer Dashboard; Node 18+, JDK 17 and the Android command-line
     tools (Bubblewrap 1.24.1 can download them); `bubblewrap init --manifest=<url> --metaquest`; a signing key
     ("Every future update must use the same signing certificate"); `assetlinks.json` on the host; `bubblewrap
     build`; then either Store submission or, for testing, a headset "with Developer Mode" and `adb install`, after
     which the app appears under "Unknown Sources" in the library.
   - For 15 school headsets sideloading means developer mode and a USB cable on each one, on every headset account;
     Store distribution means Meta's review and a public listing. Neither is needed for the lesson to work.
   - Source: https://developers.meta.com/horizon/documentation/web/pwa-packaging/ (updated 2026-11-25, accessed 2026-12-03).
   - Claim type: documented; opinion (not worth it before the competition).

5. Other ways to get to the lesson quickly on the headset.
   - Bookmark in the Browser: Meta's help page "Use the Browser with Meta Quest" describes adding a bookmark by name
     and URL and opening it from "Bookmarks" (search extract, page not readable). Bookmarking is also one of
     Chromium's signals for granting persistent storage (Q1.2).
   - Leave the lesson tab open: the Browser restores its windows; reported, not documented - R7-DC-06.
   - Web Launch link: documented, see Q4.
   - New-tab-page feature: Meta can feature WebXR sites on the Browser's new tab page after a review (submission
     form, four weeks at the top, then ranking by traffic). Not a classroom tool, but a possible visibility bonus for
     a competition entry; content rules include a direct link to one experience and a clear exit.
   - Source: https://www.meta.com/help/quest/1095931284237787/ (search extract, not readable);
     https://developers.meta.com/horizon/documentation/web/browser-new-tab/ (updated 2026-07-22; accessed 2026-12-03).
   - Claim type: documented (new tab page), search extract (bookmarks), reported (tab restore).

### Q3 GitHub Pages for this build, and alternatives

- Answer (short): GitHub Pages is sufficient for this build and nothing in its documented limits is close. Its real
  constraints are that no response header can be configured (10-minute cache lifetime, no `Service-Worker-Allowed`,
  no custom compression) and that it needs the internet at the venue. The fallback for a venue is not another cloud
  host but a local one: a laptop serving the same `dist/` over a USB cable (`adb reverse`, one headset) or over a
  private router with a real certificate (many headsets).

1. Limits (documented, docs.github.com "GitHub Pages limits", accessed 2026-12-03).
   - Published sites "may be no larger than 1 GB"; source repositories have a recommended limit of 1 GB; deployments
     "will timeout if they take longer than 10 minutes"; a soft bandwidth limit of 100 GB per month; a soft limit of
     10 builds per hour that "does not apply if you build and publish your site with a custom GitHub Actions
     workflow" (this project's case); rate limiting with HTTP 429 "may apply".
   - Arithmetic (derived): at 20 MB per full download, 100 GB is 5,000 downloads a month; a class of 30 is 0.6 GB.
     Bandwidth is not a risk. A whole class behind one school IP address downloading at once could in principle meet
     the unspecified rate limit; no number is published, so it is a reason to load the headsets before class, not
     during the first minute of it.
   - Claim type: documented; derived arithmetic.

2. Caching headers.
   - Pages sends `Cache-Control: max-age=600` on every response, and it cannot be changed. GitHub's documentation
     does not state this anywhere that was found; the evidence is a GitHub community discussion open from
     2022-02-22 to at least 2026-01-17 in which users report the header and ask for control over it, with no staff
     answer and no setting offered, plus many consistent reports. Treat as reported (strong), not documented.
   - Corrected by fact-check 2026-12-03 (was: "on every response", reported only). MEASURED on three public Pages
     sites (Appendix A3): all six successful (`200`) responses - `.html`, `.js`, `.json`, `.glb`, `.wasm`, `.ktx2` -
     carried `Cache-Control: max-age=600`, an `expires` header and an ETag; the two `404` responses carried no
     `Cache-Control` header at all. (On two of the six the `expires` time was already in the past while `Age` was 0;
     `max-age` takes precedence over `Expires` in HTTP, so the ten minutes still apply - but it shows the edge can
     hand out a response generated earlier, one more reason not to release inside the last hour.) So the header is now measured for successful responses, still
     undocumented, and "cannot be changed" is still only reported (last comment in the discussion: 2026-01-19).
   - Consequences: (a) without a service worker a returning headset revalidates every file after ten minutes
     (cheap `304` answers when online, failure when offline); (b) after a release, a headset or the CDN edge may keep
     the old `index.html` for up to ten minutes - with fixed file names it may then pair an old HTML with a new
     bundle or the reverse; content-hashed file names (Q9) make every pairing consistent; (c) the service worker
     script itself is exempt in Chrome 68+ (Q1.7a).
   - Source: https://github.com/orgs/community/discussions/11884 (accessed 2026-12-03).
   - Claim type: reported. Proposed measurement: E-R7-02 (`curl -sI` on the live URL).

3. HTTPS. `github.io` sites created after 2016-06-15 "are served over HTTPS automatically"; "Enforce HTTPS" redirects
   HTTP. WebXR and service workers both require a secure context, which `https://<account>.github.io/<repo>/` is.
   The documentation does not mention HSTS. Source:
   https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https
   (accessed 2026-12-03). Claim type: documented.

4. Compression. Not found in GitHub's documentation: which encodings (gzip, Brotli) Pages applies and to which file
   types. Forum reports conflict (one from 2020 says `.glb` and `.wasm` are served Brotli-compressed, another says
   glTF types are not compressed at all; an undated guide says gzip only). This matters for the size arithmetic of Q6:
   a `.js` bundle shrinks to roughly 30 % under gzip (sibling report Q1: 1,131,584 B raw, 346,839 B gzip), while
   `.glb` with already-compressed geometry, `.ktx2`, `.ogg` / `.mp3` and `.woff2` barely shrink whatever the server
   does. It must be measured on the live site, per file type, once (E-R7-02). Until then Q6 computes with the raw
   size as the worst case. Sources (pointers only): https://discourse.threejs.org/t/18113 and
   https://discourse.threejs.org/t/24369 (accessed 2026-12-03). Claim type: not found / reported.
   Corrected by fact-check 2026-12-03 (was: "forum reports conflict", nothing measured). Measured on public Pages
   sites (Appendix A3): `Content-Encoding: gzip` on `text/html`, `application/javascript`, `application/json`,
   `model/gltf-binary` (a 2,160,468 B model sent as 1,373,536 B, 64 %) and `application/wasm` (527,333 B sent as
   244,643 B, 46 %); no content encoding on `image/ktx2`. Brotli was not seen, but the measuring service's request
   headers are unknown, so "gzip at least" is the finding. Audio and font types were not measured. Still
   undocumented by GitHub, so E-R7-02 on the project's own files stays; Q6 keeps the raw size as the worst case.
   Claim type now: measured (third-party header service, one edge location, one day).

5. Custom 404. A `404.html` (or `404.md`) file in the publishing source is served for missing paths; the article does
   not say how this behaves for project sites. For this build: add a small `404.html` to `dist/` that links back to
   `./` in Mongolian, so a mistyped URL on a headset is recoverable without a keyboard. On a project site the 404
   page of a path OUTSIDE `/<repo>/` belongs to the account's user site, not to this repository (inference from the
   URL structure). The documented causes of a Pages 404 worth checking after the first release: no `index.html`
   "at the top level of your chosen publishing source", wrong letter case, publishing source not set. Source:
   https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site ;
   https://docs.github.com/en/pages/getting-started-with-github-pages/troubleshooting-404-errors-for-github-pages-sites
   (accessed 2026-12-03). Claim type: documented; inference (project-site scope).

6. Deploy by GitHub Actions (the existing `.github/workflows/deploy.yml`).
   - Documented requirements, all met by the workflow as written: the artifact is a gzip archive of one tar, under
     10 GB, with no symbolic or hard links; the deploy job needs `pages: write` and `id-token: write`; an
     environment (default `github-pages`) must exist. GitHub recommends "a deployment protection rule so that only
     the default branch can deploy to this environment". Environments on GitHub Free are configurable for public
     repositories only (this repository is public, D-005); required reviewers and a wait timer are available there.
   - Two observations on the existing workflow (for `quest-render-engineer` / the main session, not changed here):
     `concurrency: cancel-in-progress: true` cancels a running deployment when a second push arrives - GitHub's own
     starter workflows use `false` so that a production deployment in progress completes; and the deploy has no
     smoke test of the live URL afterwards (Q9).
   - How long until a deploy is visible: no official figure was found for Actions-based publishing (the "up to 10
     minutes" figure in circulation comes from older GitHub guides for branch publishing). The documented bounds are
     the 10-minute deployment timeout and the 600-second cache lifetime. Plan on "build time + up to 10 minutes" and
     measure it at the first release (E-R7-03). Never release inside the last hour before a class or a demo.
   - Source: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages ;
     https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site ;
     https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-deployments/managing-environments-for-deployment
     (accessed 2026-12-03).
   - Claim type: documented; opinion (the two observations).

7. Custom domain and CNAME pitfalls.
   - Documented: when publishing "from a custom GitHub Actions workflow, any CNAME file is ignored and is not
     required" - the domain is set only in Settings -> Pages. This corrects `docs/agent/DELIVERY.md` step 7, which
     warns about a `CNAME` file: with this workflow a `CNAME` file does nothing at all. HTTPS for a new custom domain
     "can take up to an hour"; a CAA record, if present, must allow `letsencrypt.org`; wildcard DNS records are
     warned against because of domain takeover; the whole domain name must be under 64 characters for the certificate.
     (Source detail corrected by fact-check 2026-12-03: the 64-character statement is on the "Securing your GitHub
     Pages site with HTTPS" page - "RFC3280 states that the maximum length of the common name should be 64
     characters" - not on the troubleshooting page cited below; the other statements were read there.)
   - Service-worker consequence (inference): a custom domain is a NEW ORIGIN. Every headset that cached the lesson
     under `<account>.github.io` has nothing cached under the new domain, and Pages redirects the old URL to the new
     one. Decide the final URL before the first headset is prepared, and never switch domains in the week of a demo.
   - Recommendation: no custom domain for the competition. The `github.io` URL behind a QR code is enough, and it
     removes DNS - the thing that failed last time - from the critical path.
   - Source: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/troubleshooting-custom-domains-and-github-pages
     (accessed 2026-12-03). Claim type: documented; inference; opinion.

8. Alternatives.

| Option | What it adds | What it costs or risks | Verdict |
|---|---|---|---|
| Cloudflare Pages (free) | A `_headers` file (long-lived caching for hashed files, `Service-Worker-Allowed`), 500 builds a month, 20,000 files, 25 MiB per file (limits page modified 2026-11-28). No bandwidth figure is stated on the limits page | A second account, a second deploy pipeline and a second origin (separate caches on every headset) | Keep as a documented mirror only if `github.io` is unreachable at the venue; do not make it primary |
| Netlify (free) | Custom headers as well | Limits not found on the page read; the legacy free tier documents that when a metered limit is reached "all sites on your account will be paused" | Not recommended for a live demo |
| Laptop + USB cable + `adb reverse` (one headset) | No Wi-Fi at all. Meta documents `adb reverse tcp:8080 tcp:8080`, then opening `localhost:8080` in the Browser. `http://localhost` is a potentially trustworthy origin (MDN; Chromium FAQ: "http://localhost is also considered a secure origin"), so WebXR and service workers are allowed without any certificate | Developer Mode on that headset (a developer account), a data-capable USB cable, the student tethered to the laptop; origin `localhost:8080` is a different origin from the public site, with its own empty cache. Serve the production `dist/` over plain HTTP on the laptop for this (the project's dev server is HTTPS with a self-signed certificate, which on `https://localhost` is again a certificate error). Meta's page does not say that WebXR works on `http://localhost`; it follows from the secure-context rule, and one vendor guide mentions Browser flags for HTTP origins (probably meaning LAN addresses) | Best fallback for the jury demo, but an inference until rehearsed (R7-DC-07). The cable also charges the headset |
| Laptop on a private router, real certificate (many headsets) | The whole class offline from the internet. A publicly trusted certificate can be issued for a name whose server is not public: Let's Encrypt's DNS-01 challenge can "validate domain names whose webservers aren't exposed to the public internet". The name then resolves to the laptop's LAN address | A domain with DNS control, certificate renewal, and name resolution inside the room (a public DNS record pointing at a private address needs internet DNS and is blocked by some routers' rebinding protection; a router with a local DNS entry works with no internet). Half a day of set-up and its own rehearsal | Only if the venue network is known to be unusable for a full class. For a class, "cache at school beforehand" (Q6) is far cheaper |
| Laptop with a self-signed certificate (today's dev server, `https://<IP>:8081`) | Nothing to buy | A certificate warning on every headset. Reports say Chrome refuses to register a service worker over a connection with a certificate error even after the warning was clicked through, so the offline layer would be missing exactly when it is needed. Installing a private root certificate on a consumer Quest is not documented by Meta; forum threads describe a Wi-Fi-certificate path and unanswered requests | Development only. Not a delivery path |
| Plain `http://<LAN IP>` | - | Not a secure context: no WebXR, no service worker | Does not work |

   - Source: https://developers.cloudflare.com/pages/platform/limits/ ;
     https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-legacy-plans/billing-faq-for-legacy-plans/
     (updated 2026-10-03); https://developers.meta.com/horizon/documentation/web/browser-remote-debugging/ (updated
     2026-07-22); https://developer.mozilla.org/en-US/docs/Web/Security/Secure_Contexts (modified 2026-09-14);
     https://www.chromium.org/blink/serviceworker/service-worker-faq/ ; https://letsencrypt.org/docs/challenge-types/
     (updated 2026-02-12); https://v1.mswjs.io/docs/recipes/using-local-https (pointer for the certificate-error
     report); Meta community forum threads on installing certificates (pointers; all accessed 2026-12-03).
   - Claim type: documented (limits, `adb reverse`, secure-context rules, DNS-01); reported (service worker refused
     after a certificate warning; certificate installation on Quest); opinion (verdicts).

### Q4 Launching on many headsets

- Answer (short): on unmanaged consumer headsets there is no documented way for a teacher to open one URL on fifteen
  headsets at once. What is documented: typing the URL, a Browser bookmark, and Meta's "Web Launch" link that sends a
  URL from a phone or computer to a headset of the same account. A headset-side QR scanner is only now being rolled
  out and its behaviour with web addresses is unknown. The robust plan is therefore to do the launch work ONCE per headset before the lesson (type or send the
  URL, bookmark it, let it cache, leave the tab open) so that on the day a student only puts the headset on and
  presses the lesson's own button.

1. Typing the URL. Always works; costs about a minute per headset on the virtual keyboard. Keep the address short:
   `<account>.github.io/<repo>` with a short lower-case repository name, no path, no query. The Browser adds
   `https://` (and Pages redirects HTTP when "Enforce HTTPS" is on, Q3.3). Claim type: opinion.

2. QR codes - what a QR code can and cannot do here.
   - Headset camera: Meta's long-standing position (community forum answer, pointer) was that the headset scans QR
     codes only for Wi-Fi set-up. A built-in QR scanner for Quest 3 and 3S (opened from Quick controls, the Camera
     app or search) appeared in the Public Test Channel build v2.9 in the week of 2026-09-28 (press article of
     2026-10-05, which does not say what the scanner does with a web address). A search extract of Meta's own
     release notes (page not readable) lists the scanner under software v2.10, "week of November 9, 2026", rolled
     out gradually. So the scanner is probably arriving on ordinary Quest 3S headsets now, but a given school
     headset may not have it yet, and whether a scanned URL opens in the Browser was not found - R7-DC-08. If it
     does, the printed QR code becomes the fastest launch path and Checklist A step 4 gets shorter; the plan must
     not depend on it.
   - Web pages cannot scan for themselves in a useful way here: a page would need camera permission and the
     passthrough camera, and the student is not yet on the page. Not pursued.
   - Phone + Web Launch (documented, developer page updated 2026-07-22): a link of the form
     `https://www.oculus.com/open_url/?url=<URL-encoded https address>` opens on a phone or computer, lets the person
     choose one of their headsets ("a menu to select the Meta Quest device they want to use", 2022 announcement) and
     "the current URL is sent to the headset and opened in the Meta Quest Browser". The current page states no
     requirements; the flow implies the phone or computer is signed in to the Meta account of the target headset,
     and both need the internet. So the lesson's printed QR code can encode the Web Launch link: the teacher scans it
     with a phone signed in to the school's Meta account and picks a headset. With one account per headset this
     means signing in fifteen times, which is slower than typing; with one account on several headsets it is fast
     (accounts: Q7.6). Unverified on current software - R7-DC-09.
   - What the QR code is certainly good for: the audience, the jury and the teacher open the same address on a phone
     or laptop and get the desktop spectator view (Q5), and the worksheet links to it.
   - Source: https://mixed-news.com/en/quest-3-3s-qr-code-scanner-voice-horizon-os-2-9-test-channel (2026-10-05);
     https://developers.meta.com/horizon/documentation/web/web-launch/ (updated 2026-07-22);
     https://developers.meta.com/horizon/blog/webxr-web-launch-mobile-matterport/ (2022-11-29; all accessed 2026-12-03).
   - Claim type: documented (Web Launch endpoint); reported (QR scanner in the test channel); not found (scanner in
     general release, account requirement in the current page).

3. Bookmarks, home page, open tab.
   - Bookmarks: Meta's help page describes adding a bookmark (name and URL) and opening it from "Bookmarks" (search
     extract, page not readable).
   - A configurable home page or start-up URL for the Browser: not found in any Meta page.
   - The most practical "launcher" is the tab left open from the preparation: reported behaviour, not documented,
     and a headset restart or a Browser update may close it - bookmark as well. R7-DC-06.
   - Source: https://www.meta.com/help/quest/1095931284237787/ (search extract; accessed 2026-12-03).

4. Short links. A redirect service adds a third party, a DNS lookup and a point of failure to the critical path, and
   some school filters block link shorteners; the destination can also be changed later by whoever owns the account.
   If a shorter address is wanted, the safer options are a short repository name, or a redirect page in the
   account's own user site. Never demonstrate through a short link that was not tested on the venue network.
   Claim type: opinion.

5. Kiosk-style and managed options.

| Option | What it gives | Cost and requirements (as documented 2026) | Realistic for a Mongolian school in January 2027? |
|---|---|---|---|
| Meta Horizon managed services (HMS) | Device enrolment, Shared Mode (many users, no personal accounts, consumer Store blocked) or Individual Mode; remote app install | Meta stopped selling HMS and commercial Quest models on 2026-02-20; licences are free since then; support "until January 4, 2030", in maintenance mode according to a vendor. Needs an organisation account (Meta work accounts), enrolment of each headset, and a factory reset to leave Shared Mode | Doubtful. Mongolia does not appear in Meta's supported-country lists (search extract of Meta's help pages, not readable), and whether the Browser and WebXR are usable in Shared Mode was not found. Not before the competition |
| Meta for Education | Classroom management on top of HMS, announced generally available 2025-02 for "Quest for Business supported markets", learners 13+ | Status after the 2026-02 change: not found | No - not a supported market as far as could be found |
| ArborXR | Single-app kiosk, multi-app launcher, "WebXR" deployment on every plan; casting from the "Classroom Pro" / "Essential" plans | Education: USD 4 (Classroom) or 6 (Classroom Pro) per device per month, billed annually; free trial, no card. For 15 headsets: 4 x 15 x 12 = USD 720 a year. Quest enrolment goes through HMS ("consumer Quest SKUs ... enrolled using HMS"). A vendor article is titled "Meta OS v2.9 update breaks ArborXR Home and Kiosk Mode" | Possible later for a school that owns a fleet; depends on HMS being available to it. Not for the competition |
| ManageXR | Single-app kiosk mode on every plan; "Deploy WebXR links" only on Premium | Essential USD 7 (annual) / 8 (monthly); Premium USD 10 / 12 per device per month; education prices appear to be lower (page layout ambiguous); 30-day free trial. Premium for 15 headsets at the standard annual rate: 10 x 15 x 12 = USD 1,800 a year | As above |
| Unmanaged consumer headsets | Typing, bookmark, Web Launch, open tab; the lesson page itself does the "kiosk" work (one big button, always-visible exit) | Free; about 3-5 minutes per headset once, plus a check before each class | Yes - this is the plan (Checklist A) |

   - Source: https://www.meta.com/blog/an-update-on-meta-for-work/ (2026-01-15);
     https://help.arborxr.com/en/articles/13401413-changes-to-meta-horizon-managed-services ;
     https://help.arborxr.com/en/articles/10658598-shared-mode-and-individual-mode ; https://arborxr.com/pricing ;
     https://www.managexr.com/pricing/ ; https://about.fb.com/news/2025/02/new-meta-education-offering-generally-available/
     (search extract); https://www.meta.com/help/orders-and-returns/914401682626684/ (search extract, not readable;
     all accessed 2026-12-03).
   - Claim type: documented (Meta's announcement, vendor prices on the access date); search extract (supported
     countries, Meta for Education); derived (the yearly sums); opinion (the last column).

6. What the app itself must do so that an unmanaged headset behaves like a kiosk (requirements for `lesson-designer`
   and `xr-interaction-engineer`, derived from the above):
   - a launch page with ONE large Mongolian button that starts the session, readable from the Browser's default
     window (Meta documents a default window of 1280 x 670 px, minimum 500 x 495);
   - the build id and an "offline ready" indicator on that page (Q1, Q9);
   - re-entry after the headset was taken off: when the session ends or is hidden, the launch page must show the
     same button again and resume at the same lesson step (progress in memory or `localStorage`, Q8), because the
     next action a student takes is to press that button again;
   - no dependence on a URL parameter for the normal class path (parameters are lost when a student retypes the
     address); optional parameters for the teacher (`?route=short` for Variant B) are encoded in a second QR code.
   - Source for the window size: https://developers.meta.com/horizon/documentation/web/browser-specs/ (updated
     2026-07-21, accessed 2026-12-03). Claim type: documented (window size); opinion (requirements).

The step-by-step list for fifteen headsets is Checklist A below.

### Q5 Showing the headset view to others

- Answer (short): three independent ways exist, and a jury demo should have two of them ready. (1) Wireless casting
  to a phone or to a computer browser: easy, but it needs a friendly Wi-Fi network (and, for the browser route, very
  probably the internet), and it costs headset performance by an amount Meta does not publish. (2) Wired capture
  through Meta's developer tool over USB: no Wi-Fi, needs Developer Mode. (3) A desktop "presenter" view of the same
  web app on the laptop: no load on the headset, full quality on the projector, but it is not the student's eyes.
  Whether casting works at all during a WebXR session in the Browser is not documented either way - it must be
  checked on the headset before anything is planned around it (R7-DC-10).

1. Wireless casting (consumer feature).
   - Meta's help pages "Cast to a screen with Meta Quest" and "Troubleshoot casting" could not be read (title only).
     Search extracts of those pages and consistent third-party guides say: cast targets are the Meta Horizon phone
     app, a computer browser, and Chromecast devices; the computer route is a casting web page (guides give
     `oculus.com/casting`; a 2026 guide gives `horizon.meta.com/casting` - which is current was not confirmed) in
     Chrome or Edge, signed in with the SAME Meta account as the headset; headset and viewer must be on the same
     Wi-Fi network (and the same band on dual-band routers); "certain mesh networks and corporate or
     certificate-based networks may not support casting". A Meta community reply says browser casting goes "via the
     cloud", which would mean it needs the internet as well as the local network. Organisation-managed headsets can
     cast to a browser with a URL and a code shown in the headset.
   - Chromecast / TV: removed with software v60 at the end of 2023 and restored in early 2024 with Meta's note that
     it "is not fully supported" and that casting to a phone or computer is recommended (press reports; current state
     not found). Do not plan a demo on Chromecast. A TV is reached more safely by HDMI from the laptop that shows the
     browser cast. (Corrected by fact-check 2026-12-03: was "removed with software v60". The two press articles,
     now read - UploadVR 2024-01-01, Android Central 2024-01-13 - name no software version; they say the removal
     happened at the end of December 2023 and was reversed in January 2024.)
   - Casting web address, tried by the fact-checker 2026-12-03: `www.oculus.com/casting` and
     `horizon.meta.com/casting` both answered without a cross-host redirect (the second with a page titled
     "Casting"); neither exposed readable content to the tool. Which one a signed-in user should open is still
     unknown: note the address during R7-DC-10 and print it on Checklist B.
   - Does casting show a WebXR session of the Quest Browser? Not found in any Meta page. Casting is a system
     function and is not known to exclude the Browser, but private windows or protected video may be blanked - R7-DC-10.
   - Cost on the headset: Meta publishes no figure for casting. Related documented facts: system video capture runs
     "at half refresh rate" by default and at 1024 x 1024, 5 Mbit/s (Android system properties page); the developer
     hub warns that a higher capture frame rate "could impact system performance"; a public bug report describes
     casting WITH AUDIO degrading to about 15 fps and 2.5 s latency after a software update (single report, status
     unknown). The frame-time cost for this lesson must be measured with the lesson's own `?fps=1` read-out while
     casting (R7-DC-11). Until then assume casting costs frames and keep the 72 fps floor with casting ON as the
     acceptance condition for the demo headset.
   - What the jury sees: one eye's view, cropped to a 16:9 or square window, with a delay of a fraction of a second
     to seconds, at reduced frame rate, shaking with every head movement of the wearer. Text that is comfortable in
     the headset is small on the cast. It proves the lesson is live; it is a poor way to judge its beauty.
   - Source: https://www.meta.com/help/quest/192719842695017/ and https://www.meta.com/help/quest/214966974548157/
     (search extracts, pages not readable); https://www.androidcentral.com/gaming/virtual-reality/chromecasting-is-officially-back-on-meta-quest
     and https://www.uploadvr.com/meta-removing-tv-casting-quest/ (search extracts);
     https://developers.meta.com/horizon/documentation/native/android/ts-systemproperties/ ;
     https://developers.meta.com/horizon/feedback/vr/investigations/890753777422306/ (search extract; all accessed
     2026-12-03).
   - Claim type: search extract / reported (everything about consumer casting); documented (capture defaults).

2. Wired casting and recording with Meta's developer hub (documented, page updated 2026-11-05; the tool is now
   called Meta VR Developer Hub, formerly Meta Quest Developer Hub).
   - "Cast" gives "Quest-to-Desktop casting" to the computer with selectable aspect ratios (original 1:1, cropped
     16:9, cinematic 16:9 - the last "may impact in-game performance"), over the ADB connection (USB, or ADB over
     Wi-Fi on the same network). While casting it "turns off the proximity sensor automatically".
   - Recording from the cast window: target bitrate, capture format (MAX = near-lossless, about 600 MB per minute of
     VR), target frame rate ("could impact system performance"); application audio on or off; "Microphone audio is
     not yet supported". Recording from Device Manager: MP4, limited to three minutes, default 1024p at 36 fps
     (1:1), option 1080p at 36 fps (16:9), bitrate 5 Mbit/s (default) to 40 Mbit/s, single eye with audio or both
     eyes without.
   - Requires an ADB connection, hence Developer Mode on that headset. The same USB cable carries `adb reverse`
     (Q3.8) and charge. Meta's capture guide notes the USB transfer step of the hub "is not compatible with Mac";
     whether live casting in the hub works on the project's Mac must be tried (R7-DC-07).
   - Added by fact-check 2026-12-03 (three more developer pages read): (a) the hub is documented as "a companion
     application for Windows and macOS" (getting-started page, updated 2026-11-05); the "not compatible with Mac"
     sentence concerns the Link-cable transfer workflow only. Casting on macOS is therefore expected to work, but no
     page says so in those words - still R7-DC-07. (b) Developer Mode has prerequisites the report did not list
     (device-setup page, updated 2026-11-13): "a registered Meta developer with a verified Meta account", a member
     of a developer team, "at least 18 years old", switched on in the Meta Horizon phone app, then "Always allow
     from this computer" on the USB-debugging prompt inside the headset. The adult who owns the demo headset's
     account must do this well before the day; it cannot be done on a pupil's account. (c) The hub's Device
     Manager can switch the Proximity Sensor off - "Turning off the proximity sensor means your device will not go
     to sleep"; it "reactivates after 10 minutes" once disconnected from the hub - and can "toggle off Boundary"
     (basic-usage page, updated 2026-11-06). On the demo headset these two documented switches remove the two most
     likely interruptions (sleep on doffing, a boundary prompt in a new room) for as long as the cable is in; whether
     a Browser WebXR session then survives being passed from hand to hand is the new R7-DC-22.
   - Source (added): https://developers.meta.com/horizon/documentation/unity/ts-mqdh-getting-started/ ;
     https://developers.meta.com/horizon/documentation/native/android/mobile-device-setup/ ;
     https://developers.meta.com/horizon/documentation/unity/ts-mqdh-basic-usage/ (all accessed 2026-12-03).
   - Source: https://developers.meta.com/horizon/documentation/unity/ts-mqdh-media/ (updated 2026-11-05);
     https://developers.meta.com/horizon/resources/video-capture-mr-vr/ (updated 2025-06-27; accessed 2026-12-03).
   - Claim type: documented.

3. Recording inside the headset for the competition video (documented, Meta capture guide updated 2025-06-27 and
   system properties page).
   - In-headset recording through the Camera app: landscape 1920 x 1080 or portrait 1080 x 1920 at 36 fps (variable);
     Meta's recommended settings for store videos are 20 Mbit/s and image stabilisation "Low". The headset's camera
     settings offer aspect ratio, microphone audio, and under "More settings" frame rate, stabilisation and
     compression quality (search extract of Meta's help page).
   - Higher quality: the developer hub "for maximum quality" records 2160p at 60 fps (variable) and 40 Mbit/s, with
     the warning that heavy apps "may see periodic frame drops" and should then use the in-headset settings.
   - Low-level defaults behind this (settable with `adb shell setprop`, lost on reboot): capture at half the refresh
     rate unless `debug.oculus.fullRateCapture` is 1; `debug.oculus.capture.width` / `height` 1024;
     `debug.oculus.capture.bitrate` 5,000,000.
   - Audio: in-headset recording includes application audio and optionally the microphone (search extract); the
     hub's cast recording has application audio but no microphone. For a narrated submission video record the voice
     separately and add it in editing.
   - Practical rule (opinion): record the submission video from a headset that is NOT also casting, on a full
     battery, one scene per clip; record the same scenes from the desktop presenter view as a clean second source
     (stable camera, full resolution, no head shake); state in the video which shots are headset captures.
   - Source: https://developers.meta.com/horizon/resources/video-capture-mr-vr/ ;
     https://developers.meta.com/horizon/documentation/native/android/ts-systemproperties/ ;
     https://www.meta.com/help/quest/2514032915451395/ (search extract; accessed 2026-12-03).
   - Claim type: documented; search extract (menu names); opinion (the rule).

4. A spectator view that does not load the headset.
   - The app already runs on a desktop browser without WebXR (the emulator chunk loads only there). A "presenter"
     mode of the same build - same scenes, mouse or keyboard to look and to step, a camera that is steadier and wider
     than a head - shown from the laptop on the projector costs the headset nothing and works offline from the same
     service-worker cache. It is not a mirror of the student's view: without a server there is no channel between
     headset and laptop (a static site has none; WebRTC or WebSocket synchronisation would need signalling
     infrastructure and is out of proportion for this project).
   - Use in class (Variant B, station rotation): the teacher's screen shows the presenter view, stepped by the
     teacher, while the group in headsets works; casting one student's headset is the optional extra.
   - Use for the jury: presenter view on the projector for the explanation, the cast window next to it as proof of
     the live headset, and the pre-recorded headset video ready in a browser tab if both live paths fail.
   - Claim type: opinion (design), based on the code structure read 2026-12-03.

5. Summary: what the jury sees in each case.

| Method | Needs | Jury sees | Fails when |
|---|---|---|---|
| Cast to computer browser, HDMI to projector | Same Wi-Fi, same Meta account in Chrome/Edge, probably internet | One eye, live, delayed, lower frame rate | Client isolation, captive portal, account login prompt, no internet |
| Cast to phone app | Same Wi-Fi, phone with the Meta Horizon app on the headset's account | The same, on a small screen (mirror the phone to a display by cable) | As above |
| Developer hub cast over USB | Developer Mode, cable, the hub installed | One eye, live, good quality, selectable 16:9 | Cable pulled, tool not working on the laptop's OS |
| Desktop presenter view | A laptop with the cached lesson | A steady, full-quality view of the same scenes, not the wearer's view | Almost never (no network, no headset involved) |
| Pre-recorded headset video | A file on the laptop | The real headset view, edited | Never; but it is not live |

### Q6 A weak or hostile network

- Answer (short): the first thing to break is not speed but access: a captive portal or a network that will not let
  the headset on at all; then, for casting only, client isolation. Download time is a problem only when a whole
  class downloads a large build at the same moment over a slow shared line. The shell build is small today (0.6 MB
  of JavaScript, 154 kB compressed); the lesson must stay cached on the headsets so that the venue network is needed
  for nothing.

1. Download arithmetic. Time = size x 8 / line speed; no protocol overhead, no latency, the line used by nobody
   else, and no compression assumed (worst case, see Q3.4). All figures are derived.

| Build transferred | 1 Mbit/s, one headset | 5 Mbit/s, one headset | 5 Mbit/s shared by 15 headsets at once | 1 Mbit/s shared by 15 | 5 Mbit/s shared by 30 |
|---|---|---|---|---|---|
| 1 MB | 8 s | 1.6 s | 24 s | 2 min | 48 s |
| 5 MB | 40 s | 8 s | 2 min | 10 min | 4 min |
| 20 MB | 2 min 40 s | 32 s | 8 min | 40 min | 16 min |

   Reading: a 20 MB build loaded by a class at the start of a 45-minute lesson on a weak line takes between a sixth
   and nearly all of the lesson. Loaded the day before, it takes none of it.

2. What the current build weighs (measured in this repository, `docs/reviews/qa-2026-12-03-T-001.md` and
   `docs/agent/PERF_BUDGET.md`, production shell build of 2026-12-03): `index.bundle.js` 611,872 B (153,800 B gzip);
   `emulator.chunk.js` 73,322 B (desktop only); controller models 4.28 MiB in total, of which the `generic-trigger`
   fallback is 3.86 MiB and the Quest 3S profile (`meta-quest-touch-plus`) therefore about 0.42 MiB. A Quest 3S
   today requests, in order: `/`, `index.bundle.js`, then after "enter VR" `profilesList.json`, `profile.json`,
   `left.glb`, `right.glb` - about 1.05 MB uncompressed, about 0.6 MB if the JavaScript is gzip-compressed in
   transit (derived: 153,800 B + about 0.44 MB of models, which do not compress much).
   - Two consequences for the precache: (a) a naive "precache everything in `dist/`" quintuples the download to about
     5.2 MB, almost all of it the `generic-trigger` models that a Quest 3S never requests - either exclude that
     folder from the precache and let it be fetched on demand on other devices, or accept 3.86 MiB more; (b) those
     GLB files may exceed Workbox's 2 MiB per-file default (Q1.6) and be skipped silently - set the limit knowingly.
     (Made precise by fact-check 2026-12-03: was "may exceed" with no file count. The folder holds three models -
     `left.glb`, `right.glb`, `none.glb` - so 3.86 MiB averages 1.29 MiB a file, and the limit of 2,097,152 B is per
     file: probably none is skipped today. Not measured per file; E-R7-01 reads it from the build. The limit will
     matter for the first audio track, texture atlas or scene chunk above 2 MiB.)
   - Lazy chunks: none on the headset path today. When scenes become lazy chunks, each is one more file the precache
     must hold; their sizes are unknown until they exist. Budget suggestion (opinion): total headset precache at most
     20 MB uncompressed, so that the worst cell of the table above stays under ten minutes on 5 Mbit/s.
     (Corrected by fact-check 2026-12-03: was "the worst cell ... under ten minutes on 5 Mbit/s". 20 MB on a shared
     5 Mbit/s line is 8 minutes for 15 headsets but 16 minutes for 30; the budget holds for a half class only. For 30
     headsets at once the same ten-minute target means 12.5 MB. Appendix A4.)
   - Added by fact-check 2026-12-03: the production `dist/` also contains a `dev` chunk (12.7-15 KiB in the QA
     review) that no student path loads - exclude it from the precache. With Pages' measured gzip (Q3.4) today's
     Quest path is at most about 0.6 MB in transit; the working is in Appendix A4.

3. Captive portals. A school, hotel or conference network that shows a sign-in web page blocks every device until
   someone completes the page on that device. On a headset that means doing it fifteen times in a virtual browser,
   and sessions often expire. Meta's documentation of how the Quest handles captive portals was not found. A cached
   lesson does not care; casting to a browser and Web Launch do. Claim type: opinion / general networking; not found
   (Quest behaviour). R7-DC-12 covers the neighbouring case (a network without internet); a real captive portal can
   only be tried where one exists.

4. Client isolation (also "AP isolation", "guest mode"). Many guest networks forbid devices from talking to each
   other. Effect: loading the lesson from the internet still works; casting to a phone or computer fails (Meta's
   troubleshooting text says corporate networks "may not support casting", search extract), a laptop serving the
   lesson on the LAN is unreachable, and ADB over Wi-Fi fails. USB is unaffected. Claim type: search extract +
   general networking.

5. Blocked ports and filters. The lesson needs only HTTPS on port 443 to `<account>.github.io`. A dev server on port
   8081 may be blocked where 443 is not. School content filters may block `github.io` (it hosts arbitrary user
   content) or link shorteners. Whether the school's network blocks `github.io` can only be found by opening the
   URL there once - part of Checklist A. Claim type: opinion; to be measured on site.

6. Mitigations, in order of value.

| # | Mitigation | Removes | Cost | Still needs |
|---|---|---|---|---|
| 1 | Service-worker precache, loaded and verified on each headset before the day ("offline ready" + build id on the launch page) | All download time; the venue internet; captive portals; filters; Pages outages | One development task; minutes per headset once per release | The headset must still start a session offline (R7-DC-02) |
| 2 | Own access point: a phone hotspot or a travel router carried to the venue | Unknown venue Wi-Fi, client isolation, captive portal (for casting and for a late update) | A phone with data, or a small router. For the jury demo the hotspot is enough: one headset and one laptop | Mobile data coverage in the room for the browser cast; a hotspot serves a class poorly (fifteen clients, data volume) |
| 3 | USB cable: `adb reverse` + developer hub cast (one headset) | All wireless networking | Developer Mode, the cable, a rehearsal | The laptop |
| 4 | Fully local server with a trusted certificate on a private router (Q3.8) | The internet for a whole class even on first load | A domain, certificates, router DNS, half a day | Rarely justified once #1 works |
| 5 | Packaged app (Q2) | Nothing that #1 does not already remove; adds an icon | Packaging, signing, developer mode on every headset or a store review | Not recommended before the competition |

   Claim type: opinion, built on Q1-Q5.

### Q7 Headset logistics for a session of 25-30 minutes

- Answer (short): the documented battery life (about 2.5 hours) covers one lesson several times over, so the battery
  is a scheduling question (how many classes per charge), not a per-lesson risk. The real interruptions are the
  headset going to sleep when it is taken off, a boundary prompt at the first immersive session, a pending system
  update, and controllers that have gone to sleep or have flat batteries. Almost everything here comes from Meta's
  consumer help pages, which could not be read: treat each item as "search extract" and confirm it on a headset once.

1. Battery.
   - Documented: Meta's device comparison lists the Quest 3S at "~2.5 hours" (Quest 3: "~2 hours"); the store page's
     disclaimer says battery life depends on settings, usage, battery age and wireless conditions (search extract).
     Press reviews report about 2 to 2.5 hours in games. The 4,324 mAh capacity appears in third-party
     specification tables only.
   - Not found: any figure for a WebXR session in the Browser, for casting, or for the drain of a headset left awake
     on a desk. Derived planning rule: if 2.5 hours held for this lesson, a 27-minute VR part would use roughly a
     fifth of a charge (27 / 150 = 18 %), so four classes in a row would be the practical limit without charging
     in between; with casting or recording assume fewer. Measure once: battery percentage before and after a full
     run of the lesson (R7-DC-13).
   - Source: https://developers.meta.com/horizon/essentials/compare-devices (page dated 2026-10-23);
     https://www.meta.com/quest/quest-3s/ (search extract); https://www.androidcentral.com/gaming/virtual-reality/meta-quest-3s-battery-life-how-long
     (search extract; accessed 2026-12-03).
   - Claim type: documented (2.5 h); reported (reviews); derived (the planning rule).

2. Charging while in use. No Meta statement was found (the health-and-safety page for the Quest 3S returned only its
   title). In practice a USB-C cable to a charger or a battery pack is the ordinary way to extend a session, and the
   jury-demo cable of Q3.8 charges the headset as a side effect. For a class of seated students a cable to every
   chair is a trip hazard; charge between classes instead. Claim type: not found; opinion.

3. Sleep and the proximity sensor.
   - Reported (third-party guides and forum threads; Meta's page "Power off or put your Meta Quest to sleep" not
     readable): the headset turns its display off and goes to sleep a short time after the proximity sensor between
     the lenses stops detecting a face; the default delay is reported as 15 seconds, with longer choices in Settings
     (sources disagree on the list: "15 seconds, 1, 2, 3 minutes" in one vendor guide, "up to 4 hours" in forum
     posts). Device-management tools can disable sleep; Meta's developer hub turns the proximity sensor off while it
     is casting (documented, Q5.2).
     (Corrected by fact-check 2026-12-03: was "sources disagree on the list". The ManageXR help article, read and
     dated 2026-07-06, itself says the headset's sleep timer offers 15 seconds (the default) up to 4 hours; that is
     still a vendor's statement, not Meta's - read the real list on the headset, R7-DC-19. Documented by Meta for
     Developer Mode headsets only: the hub's Device Manager switch "Proximity Sensor" off keeps the headset awake,
     Q5.2.)
   - Effect on a WebXR session: a Meta staff reply in the developer forum said the Browser would fire the session's
     `visibilitychange` event when the headset is taken off; a developer in the same thread measured that the event
     arrived only when the headset went to sleep, about 10 seconds later. Whether the session then survives
     (`hidden`, then `visible` again) or ends, and after how long, is not documented. Other threads report sessions
     that cannot be re-entered without restarting the Browser (three.js forum, pointer).
     (Order and dates corrected by fact-check 2026-12-03, thread read: the developer's measurement came FIRST
     (2024-10-08, Quest 3); the Meta community manager answered on 2024-10-17, "We will be updating the browser to
     fire the visibilitychange event when the device is doffed" - an announcement, not a description of current
     behaviour; a question of 2025-03-06 whether it shipped has no answer. The 10-second figure is therefore two
     years old and may no longer hold.)
   - What the specification adds (read by fact-check, W3C CRD 2026-11-09): while a session is `hidden` its
     animation-frame callbacks "will not be processed until the visibility state changes". The render loop therefore
     stops by itself; what keeps running is everything NOT driven by the XR frame callback - audio, `setTimeout` /
     `setInterval`, wall-clock timers such as the "rescue time". Those are what the pause handler must stop.
   - What the app must do regardless (requirement for `xr-interaction-engineer`): treat `visibilitychange` to
     `hidden` as a pause (stop simulation time, audio and timers; nothing may "complete" while hidden); treat `end`
     as a normal event and show the launch button again with the lesson step preserved; never depend on the session
     surviving a doff. The existing checks DC-007 and DC-008 cover the menu button; the doff case is new (R7-DC-14).
   - Classroom rule that follows (opinion): tell students to keep the headset on during the short "eyes closed"
     rest, or to lift it only briefly; set the sleep delay to the longest value on school headsets if the setting
     exists; expect that a student who takes the headset off for a minute will have to press the lesson button again.
   - Source: https://communityforums.atmeta.com/discussions/WebXRDevelopment/user-presence-detection/1248121
     (search extract); https://help.managexr.com/en/articles/6647855-managing-sleep-settings (search extract);
     https://developer.mozilla.org/en-US/docs/Web/API/XRSession/visibilitychange_event ;
     https://discourse.threejs.org/t/83559 (pointer; all accessed 2026-12-03).
   - Claim type: reported; opinion.

4. System and app updates.
   - Search extract of Meta's help page "How to update the software on your Meta Quest": the headset updates
     "automatically when it's charged, turned on and connected to Wi-Fi", and a setting "Automatically power headset
     to update" (Settings -> General or System -> Software Update) lets it wake itself to install. A vendor guide
     states that a headset that is off or asleep does not update. No documented switch that forbids system updates on
     a consumer headset was found.
   - Risk: a headset that downloads or installs an update during class, or shows new first-run dialogs after one
     (the Browser itself is updated as an app - 157.0 followed 156.0 by five days in November 2026).
   - Practice (opinion, from the documented behaviour): update all headsets deliberately two or three days before
     (charged, awake, on Wi-Fi, check "Software Update" by hand), then run the lesson once on each afterwards; do not
     update in the last 24 hours; on the day keep the headsets off the internet if the lesson is cached (which also
     prevents any update from starting).
   - Source: https://www.meta.com/help/quest/540602136930952/ (search extract, not readable);
     https://help.arborxr.com/en/articles/8888416-how-to-update-horizon-os-on-your-meta-quest (search extract);
     https://developers.meta.com/horizon/release-notes/web/ (accessed 2026-12-03).

5. Boundary. Search extract of Meta's help page "Set up your boundary": Stationary mode creates a default boundary of
   "1 metre by 1 metre" centred on the user; the first time an immersive app starts the user is prompted to create a
   boundary (Stationary or Roomscale); it can be changed from Quick controls -> Boundary. Reported problems: the
   headset asking again after it was taken off, in a new room, or in poor light (forum threads). For a class: choose
   Stationary on every headset in the actual classroom during preparation, seat students an arm's length apart, and
   expect a re-prompt whenever a headset is used in a new room (the jury venue). Turning the boundary off entirely is
   a Developer Mode option (reported, not confirmed here). Whether a WebXR session in the Browser triggers the prompt
   in the same way as a native app: R7-DC-15.
   Source: https://www.meta.com/help/quest/463504908043519/ (search extract, not readable; accessed 2026-12-03).

6. Accounts and ages.
   - Search extract of Meta's pages: "Everyone who uses a Meta Quest headset should have their own Meta Account
     that's meant for their age"; ages 10-12 need a parent-managed account set up by a parent or guardian; 13+ use
     their own account; the minimum age is 10 and "may vary by country"; Meta may ask a 13+ user to confirm age by
     ID or card; "children's use of Meta Quest should always be supervised by an adult" (Quest 3S safety page).
   - Each headset must be set up with a Meta account before first use (the set-up needs the Meta Horizon phone app).
     Whether one teacher account may be used on fifteen headsets, and whether a headset may be shared by a class
     under the owner's account, is a terms-of-use question that the pages found do not answer; several accounts per
     headset are supported (reported), a per-account limit of headsets was not found.
   - What matters for this lesson: the lesson is a web page; it asks for no Meta sign-in and no student account. The
     students (13-15, grade 8-9) are above Meta's minimum age. A school-owned headset signed in to a school or
     teacher account and used under adult supervision is the common classroom practice, but the owner should know it
     is not the "one account per person" model Meta describes. This is flagged as an owner decision, not solved here.
   - Source: https://www.meta.com/help/quest/734738691458324/ ; https://www.meta.com/quest/parent-info/ ;
     https://www.meta.com/legal/quest/health-and-safety-warnings/quest-3s/ (all search extracts, pages not readable;
     accessed 2026-12-03). Claim type: search extract.

7. Controllers. The Quest 3S Touch Plus controllers take one AA battery each (general knowledge of the product, no
   page read - treat as reported). Forum reports describe controllers going to sleep after short idle periods after
   some software updates. Practice: spare AA batteries in the class box; a "controllers awake and tracked" check in
   the lesson's first screen (both rays visible - DC-003 / DC-009 already test this); wrist straps on. Whether hand
   tracking takes over when a controller is asleep is DC-009.

8. Hygiene. Search extract of Meta's help and safety pages: clean the headset body and straps with "non-alcohol,
   non-abrasive antibacterial wipes", excluding the front and the lenses; "Do not use alcohol"; lenses with a dry
   microfibre cloth only (third-party guides). For shared class use: wipe the facial interface and straps between
   students, let it dry, never spray; a student with an eye or skin infection does not share a headset (Meta's
   safety text on contagious conditions could not be read - general practice). Disposable face covers are an option,
   not documented by Meta.
   Source: https://www.meta.com/help/quest/467048561217367/ ; https://www.meta.com/quest/safety-center/quest-3/
   (search extracts, not readable; accessed 2026-12-03).

9. Session length. Meta's safety pages advise regular breaks and adult monitoring of children's time in the headset;
   the specific interval in the "Session Length and Breaks" section could not be read. The lesson's 27 minutes with
   a rest near minute 15 is R4's subject; nothing found here contradicts it.

### Q8 Privacy and data

- Answer (short): the simplest compliant design is also the best for a competition entry: the lesson collects
  nothing. No accounts, no analytics, no third-party requests, no names; progress stays in the page's memory or in
  `localStorage` on the school's headset and contains nothing that identifies a student. Then there is no personal
  data to protect and nothing for a school to sign. Anything beyond that (names in a "medic's log", a teacher
  dashboard, usage statistics) turns the project into a data controller under Mongolian law and should be an explicit
  owner decision.

1. What a static page can and cannot collect.
   - By construction the production build makes no request outside its own folder (`docs/agent/DELIVERY.md`; QA
     review of 2026-12-03 recorded zero external requests). A static site on GitHub Pages has no server-side code of
     its own, so the application cannot store anything about a visitor on a server. It could still SEND data
     elsewhere if someone added an analytics script, a font CDN or an error-reporting service: each of those is a
     third-party request carrying the IP address and a user agent, and each would also break offline use and the
     opaque-response rule of Q1.7c. Rule: no third-party request, enforced by the existing headless network check.
   - What third parties see regardless of the app: GitHub, as the host, receives the usual web-server information for
     each download (IP address, time, user agent) under its own privacy statement (not read for this report; added
     by fact-check 2026-12-03: GitHub Docs "What is GitHub Pages" does state that when a Pages site is visited "the
     visitor's IP address is logged and stored for security purposes" - the time and user-agent parts remain an
     assumption); Meta's
     Browser collects "the domain name of each website visited", not the full URL, "disassociated from your
     account", plus usage statistics and crash reports (Browser Privacy Notice, effective 2025-08-15). Neither is
     under the project's control; both are properties of using a Quest and a public host, and a cached lesson with
     the headset offline sends nothing at all during class.
   - WebXR itself exposes head and controller poses to the page; the lesson uses them to render and must not record
     or transmit them. The lesson requests no camera, microphone, hand-mesh, room-scan or location permission.
   - Source: https://www.meta.com/legal/quest/browser-privacy-notice/ (effective 2025-08-15, accessed 2026-12-03).
   - Claim type: documented (Meta's notice); measured in this repository (no external requests); opinion (the rule).

2. Acceptable local storage (opinion, derived from the above).
   - Acceptable: `localStorage` (5 MiB per origin - a browser limit as MDN reports it: "Browsers can store up to 5
     MiB of local storage ... per origin"; wording corrected by fact-check 2026-12-03, was "by specification"; the
     5 MiB is shared with the sibling lesson, Q1.7b) for the last completed step, chosen
     route (A / short), comfort settings (vignette, seated height), and per-run counters shown in the debrief
     (cells classified, prediction right or wrong, rescue time). No name, no class, no free text. Keys carry a
     project prefix because the origin is shared with the sibling lesson (Q1.7b).
   - Shared-headset rule: the next student must not inherit or see the previous student's results. "New student"
     (clear progress) must be one press on the launch page, and the debrief data should expire by itself (for
     example when a new run starts or after the lesson ends).
   - The "medic's log visible to the teacher" in the concept (`docs/CONCEPT.md` section 4): without a server the
     teacher can see it only on the headset or its cast. A design that sends results from fifteen headsets to a
     teacher's screen needs a server and would process pupils' performance data: out of scope for a static site and a
     privacy decision. Recommended: the log is shown in the headset at the end and copied by the student onto the
     paper worksheet.
   - Recording and casting: a cast or a recorded video of a student's headset view contains no image of the student,
     but a classroom video for the competition does. Filming identifiable pupils needs the school's and parents'
     permission under the school's own rules; this is outside the app but inside the project.

3. Mongolian and general rules found.
   - Mongolia: the Law on Personal Data Protection was adopted on 2021-12-17 and has been in force since 2022-05-01.
     As summarised by a law-firm reference (page modified 2026-03-20): personal data includes "any other information
     that can be used to directly or indirectly identify a natural person"; the "data owner" is the individual "or
     his / her legal representative"; a controller "must obtain digital / electronic or written permission" from the
     data owner; sensitive data (health, biometric, genetic and others) may be processed only in listed cases;
     oversight is shared by the National Human Rights Commission and the ministry responsible for digital
     development. The summary also mentions a requirement that processing servers be located in Mongolia in the
     context of information-security requirements.
   - Not found: the text of the provisions on children (who consents for a 13-15-year-old), read in the law itself.
     The English translation on `legalinfo.mn` and an unofficial translation in PDF form were located but could not
     be read by this agent's tools. Any rule of the Ministry of Education or of the school network on pupils' data or
     on VR use in class: not searched in Mongolian, not found in English.
   - General reference points (not binding in Mongolia, useful as a design standard): collect nothing by default;
     no profiling or advertising identifiers for children; local-only storage; a one-paragraph plain-language
     statement in the teacher guide of what the lesson stores and where.
   - Consequence: a lesson that stores only anonymous progress on the headset processes no personal data in the
     sense quoted above, so no consent form is triggered by the app itself. That reading is this agent's inference,
     not legal advice; the owner should confirm it with the school if the entry is judged on compliance.
   - Source: https://www.dlapiperdataprotection.com/index.html?c=MN&t=law (modified 2026-03-20);
     https://legalinfo.mn/en/edtl/16532053734461 (located, content not read);
     https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria (5 MiB Web
     Storage limit; all accessed 2026-12-03).
   - Claim type: documented by a secondary legal summary (the law's content); not found (children's provisions,
     ministry rules); opinion (the consequence).

### Q9 Release hygiene

- Answer (short): three small things make a release knowable and reversible. (1) A build id generated at build time
  (date + short commit hash) that is shown on the launch page, readable in the cast, and written into a tiny
  `version.json`. (2) Content-hashed file names for everything except `index.html`, `sw.js` and `version.json`.
  (3) A smoke test that fetches the live `version.json` and loads the live page headlessly after every deploy.
  Rollback is "merge the revert and let the same workflow deploy", or re-running the previous successful run.

1. Knowing which build a headset runs.
   - Today's file names are fixed (`index.bundle.js`, `[name].chunk.js`, `webpack.config.cjs` read 2026-12-03) and no
     version is shown anywhere. With Pages' 10-minute cache lifetime (Q3.2) and a service worker in front (Q1.7a),
     "I reloaded" does not prove "I run the new build".
   - Build id: inject with the existing `DefinePlugin` (for example `__BUILD__ = '2026-12-03.1 fa7304b'`, from the
     date and `git rev-parse --short HEAD` at build time) and render it small on the launch page and in the
     in-headset menu, in digits and Latin letters that survive a blurry cast. Emit the same string as
     `version.json`. The service worker cache name and the "offline ready" indicator use the same id, so a teacher
     can compare fifteen headsets at a glance: same id, all "ready".
   - Content hashes: webpack documents `[contenthash]` as "a unique hash based on the content of an asset"; the
     sibling report recommends `'[name].[contenthash:8].js'` for production (its Q1). With hashed names an old
     `index.html` always refers to files that match it, Workbox can treat hashed URLs as immutable (`revision: null`,
     `dontCacheBustURLsMatching`), and a stale HTTP cache cannot mix two builds. Files that must keep stable names:
     `index.html`, `sw.js`, `version.json`, `manifest.webmanifest`, `404.html`, and the controller-profile folder
     (three.js builds those URLs itself from `profilesList.json`); the precache manifest gives each of those a
     revision hash.
   - One trap: dev tools and audits that refer to `index.bundle.js` by name (`tools/`, QA scripts) must read the name
     from `index.html` or the webpack stats instead. Owner: `quest-render-engineer` with `qa-verifier`.
   - Source: https://webpack.js.org/guides/caching/ (accessed 2026-12-03);
     `../VRbioMicroscopeDev/docs/research/R7-build-delivery.md` Q1.
   - Claim type: documented (webpack); opinion (the scheme).

2. Rollback on Pages.
   - Pages keeps no selectable history of deployments in its settings; the site is whatever the last successful
     deployment published (inference from the deployment model; no "roll back" control is described in the pages
     read).
   - Two documented ways back: (a) revert on `main` (the owner merges a revert pull request) and let `deploy.yml`
     build and publish the previous code - reproducible because `npm ci` installs from the lock file; (b) re-run the
     last good workflow run from the Actions tab: a run can be re-run "up to 30 days after its initial run" and the
     re-run uses "the same GITHUB_SHA ... and GITHUB_REF" as the original, so it rebuilds and redeploys that commit.
     Whether the `github-pages` environment accepts a re-run of an older run when a newer deployment exists was not
     found - try it once in a rehearsal (E-R7-04).
   - What rollback does NOT undo: headsets that already cached the bad build keep it until they load the page again
     online and take the update (Q1.7a). So the rule is the reverse of the usual one: after the headsets are prepared and
     verified, FREEZE. No release between "headsets prepared" and the end of the event, unless every headset is
     prepared again.
   - Tag every release (`v0.3.0` on the merge commit) so "the build the jury saw" can be rebuilt later.
   - Source: https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/re-running-workflows-and-jobs
     (accessed 2026-12-03). Claim type: documented (re-run); inference (no history); opinion (freeze rule).

3. Smoke test of the live URL (for `qa-verifier`; nothing here is built yet).
   - After `deploy-pages`, a workflow step (or `tools/` script run by hand) that: fetches `version.json` with a
     cache-busting query and compares it with the commit just built, retrying for up to ten minutes (the cache
     lifetime); fetches `index.html`, every file the precache manifest lists, and `sw.js`, and requires HTTP 200 and
     the expected content type for each (a 404 page served as JavaScript is the classic failure); then loads the
     page in headless Chrome with the existing `tools/shot.sh` flow against the live URL and requires `[SHOT_READY]`,
     zero console errors and zero requests to other origins (this already exists for the local build -
     `docs/agent/DELIVERY.md`, "After the first release").
   - The service worker itself can be exercised headlessly: load once, wait for `navigator.serviceWorker.ready`, set
     the browser offline through the DevTools protocol, reload, require `[SHOT_READY]`. That proves the precache list
     is complete on desktop Chrome; it does not prove the Quest Browser (R7-DC-01..03).
   - Also record the response headers once per file type (E-R7-02) and the time from merge to visible (E-R7-03).
   - Claim type: opinion (test design) on documented behaviour.

4. Existing workflow, points to settle before the first real release (observations, not changes): `cancel-in-progress:
   true` versus GitHub's starter workflow, which sets `false` with the comment "do NOT cancel in-progress runs as we
   want to allow these production deployments to complete"; no environment protection rule yet (GitHub recommends
   restricting the `github-pages` environment to the default branch); `actions/deploy-pages@v4` where the current
   starter workflow uses `@v5`, and no `actions/configure-pages` step (the starter has one). Source:
   https://raw.githubusercontent.com/actions/starter-workflows/main/pages/static.yml (accessed 2026-12-03).
   Claim type: documented (the starter workflow); opinion (that they matter).
   Weighting added by fact-check 2026-12-03 (starter file, both actions' release pages and READMEs, and the project's
   `deploy.yml` read): the action versions are NOT a defect. The project uses `upload-pages-artifact@v3` +
   `deploy-pages@v4`; the starter uses the same `@v3` with `deploy-pages@v5`; GitHub Docs' example and both READMEs
   still show `deploy-pages@v4`. Latest releases are `deploy-pages` v5.0.1 and `upload-pages-artifact` v5.0.0. If
   the upload action is ever raised to v4 or later, note its breaking change: dotfiles and dot-directories are left
   out of the artifact unless `include-hidden-files: true` is set. `configure-pages` is optional for a build that
   does not ask GitHub for its base path. The one setting worth changing before the first release is
   `cancel-in-progress: true` -> `false`; the environment rule is the second. (The remark on `configure-pages` is
   the fact-checker's inference from the action's purpose; its README was not read.)

The demo checklist is Checklist B below.

## Checklists

Both lists use only features that are documented or already exist in the project, plus the app features recommended
in this report (marked [app]); a step that depends on an unverified headset behaviour names its device check. Until
those app features exist, the lists still work with "online on the day" in place of "offline ready".

Corrected by fact-check 2026-12-03: was "use only features that are documented". That is not so. Each list now
opens with a status table that marks every step as DOCUMENTED (a primary page read by the fact-checker states the
capability), REPORTED (only vendor guides, forum posts or search extracts of pages nobody could read) or ASSUMED
(inferred; names the device check that will decide it). Steps marked ASSUMED are a plan to rehearse, not a
procedure that is known to work. "Practice" = an organisational step that claims no headset capability.

### Checklist A: prepare a class of 15 headsets

Status of each step (fact-check 2026-12-03):

| Step | Status | Rests on |
|---|---|---|
| 1 charge, AA batteries, labels | Practice; "one AA battery each" is REPORTED (no page read) | - |
| 2 join the school Wi-Fi, captive portal | ASSUMED - how the Quest shows a sign-in page is not documented; can only be tried on that network | on-site trial; R7-DC-12 for a network without internet |
| 3 install pending updates, open the Browser once | REPORTED (menu path from an unreadable help page) | R7-DC-19 |
| 4 open the address by typing | DOCUMENTED as far as the web goes (HTTPS on `github.io`, CL-22); nothing headset-specific claimed | - |
| 4 Web Launch link instead | Endpoint DOCUMENTED (CL-33); that it reaches this headset from the teacher's phone is ASSUMED | R7-DC-09, R7-DC-21 |
| 4 printed QR code instead | ASSUMED (scanner roll-out and URL handling unknown, CL-34) | R7-DC-08 |
| 5 bookmark | REPORTED (help page unreadable) | first preparation; R7-DC-18 |
| 6 "offline ready" and build id [app] | ASSUMED - service workers in the Quest Browser are not documented anywhere (CL-02) | R7-DC-01 |
| 6 "new version - update" [app] | DOCUMENTED for Chrome (CL-10); ASSUMED on the Quest | R7-DC-16 |
| 7 enter VR, permission prompt, boundary -> Stationary | User activation DOCUMENTED (CL-06); the boundary prompt and its choices are REPORTED (CL-48) | R7-DC-15; existing DC-003 / DC-009 for controllers |
| 8 longest sleep delay | REPORTED (vendor article: 15 s default, up to 4 hours, CL-46) | R7-DC-19; R7-DC-14 says whether it matters |
| 9 leave the tab open, sleep | ASSUMED - tab restore is not documented | R7-DC-06 |
| 10 battery above 60 % | ASSUMED - derived from Meta's general "~2.5 hours" (CL-45), no WebXR figure | R7-DC-13 |
| 11 same build id and "offline ready" a day later | ASSUMED - cache survival over days, restarts and Browser updates (Chromium rules CL-03..05; Quest unknown) | R7-DC-04, R7-DC-06 |
| 12 pending system update | REPORTED (CL-47) | R7-DC-19 |
| 13 one full run on a random headset | Practice | - |
| 14 wipes, spares | REPORTED (cleaning advice from an unreadable page) | R7-DC-18 |
| 15 hand out awake; re-press after doffing resumes at the same step [app] | ASSUMED - whether the session ends, pauses or the Browser must be restarted after doffing is not documented (CL-46); a headset handed over "awake" may already be asleep after the default delay | R7-DC-14 |
| 16 wipe, charge, do not update | Practice; no documented switch prevents an automatic update (CL-47) | R7-DC-19 |
| after a release: steps 4-7 and 11 again | DOCUMENTED for Chrome (CL-09, CL-10); ASSUMED on the Quest | R7-DC-16 |

Once per headset (first preparation, about 5 minutes each; do it in the classroom that will be used):

1. Charge to full. Check the two controllers: one AA battery each, wrist straps on. Label headset and controllers
   with the same number (1-15).
2. Switch on, connect to the school Wi-Fi (if it shows a sign-in page, complete it and note that this network has a
   captive portal: it may ask again on the day).
3. Settings -> Software Update: install what is offered now, not later. Open the Browser once so that it finishes
   its own first-run dialogs.
4. Open the lesson address: type `<account>.github.io/<repo>` (or use the Web Launch link from the teacher's phone if
   R7-DC-09 passed; or scan the printed QR code if R7-DC-08 passed).
5. Bookmark the page (Browser menu -> add bookmark; name it in Mongolian).
6. Wait for the launch page to show the build id and "offline ready" [app]. If it shows "new version - update",
   press it and wait again. Write nothing down yet. (ASSUMED until R7-DC-01 and R7-DC-16 pass: nothing documents
   service workers in the Quest Browser. If "offline ready" never appears, the class runs online on the day.)
7. Press the lesson button, accept the Browser's permission prompt for VR if one appears, and when the system asks
   for a boundary choose Stationary (R7-DC-15). Check: both controllers visible with rays, the first panel readable,
   sound audible. Leave VR with the lesson's own exit.
8. Settings -> Power (or Display): set the sleep delay to the longest value offered (R7-DC-14 tells whether this
   matters). Set volume to a classroom level.
9. Leave the lesson tab open. Put the headset to sleep with the power button. Store with the lenses away from
   sunlight. (ASSUMED until R7-DC-06: that the tab is still there after sleep or a restart is not documented - the
   bookmark of step 5 is the fallback.)

Before each class day (about 1 minute each, the day before; a second adult or two pupils can help):

10. Wake each headset. Battery above 60 % (derived rule: one lesson uses roughly a fifth, Q7.1; R7-DC-13 will
    replace this number). Controllers respond.
11. The lesson tab is still open (otherwise open the bookmark). The launch page shows the SAME build id on all
    fifteen and "offline ready". If one differs: connect it to Wi-Fi, update, check again.
12. If any headset shows a system-update or "restart to update" notice: do it now, then repeat step 11 for it.
13. One headset, chosen at random: run the whole lesson once.
14. Wipe facial interfaces and straps (non-alcohol wipes, not the lenses); spare AA batteries, wipes, a printed
    sheet with the address and the QR code, and a spare headset go into the box.

In class:

15. Hand out headsets already awake and on the launch page. One instruction: "press the big start button" (the lesson's
    own). A student who took the headset off presses the same button again and continues at the same step [app].
    (ASSUMED until R7-DC-14: what the Browser does to a WebXR session when the headset is taken off is not
    documented; forum reports include sessions that needed a Browser restart. Have the teacher's sentence for that
    case ready: "close the Browser, open the bookmark, press start".)
16. After class: wipe, charge, do not update.

After every release of the lesson: steps 4-7 and 11 again on every headset, online. No release in the week before a
class unless there is time for that.

### Checklist B: live jury demo (week before / day before / hour before / if it fails)

Set-up assumed: one demo headset (Developer Mode on), one spare headset if available, one laptop with HDMI, one
USB-C data cable (long enough to sit), one phone with mobile data as a hotspot.

Status of each step (fact-check 2026-12-03):

| Step | Status | Rests on |
|---|---|---|
| set-up: Developer Mode on the demo headset | DOCUMENTED, with prerequisites: verified adult (18+) Meta developer account in a developer team, phone app, "Always allow from this computer" on the headset's USB-debugging prompt | Meta device-setup page (2026-11-13); start weeks ahead |
| 1 freeze, tag, build id | Practice; rests on [app] build id | - |
| 2 lesson cached in the laptop's Chrome | DOCUMENTED Chrome behaviour once the service worker exists [app] (CL-07, CL-10) | E-R7-05 proves it on the desktop |
| 2 `dist/` on `http://localhost:8080` on the laptop | DOCUMENTED (`http://localhost` is a secure context, CL-29) | - |
| 2 developer hub installed, `adb devices` shows the headset | DOCUMENTED (hub for Windows and macOS; `adb devices` in the remote-debugging page) | first try |
| 3a wireless cast to the laptop browser on the phone hotspot | ASSUMED - consumer casting requirements, the casting address, and whether casting shows a Browser WebXR session are all unread or undocumented (CL-39) | R7-DC-10, R7-DC-12 |
| 3b developer-hub cast over USB | The cast is DOCUMENTED (CL-43); that it shows a Browser WebXR session is ASSUMED | R7-DC-07 |
| 3c presenter view on the laptop | [app], no headset capability involved - the only path with no unverified link | E-R7-05 |
| 3 load path: cached public URL with Wi-Fi off | ASSUMED (CL-02, CL-06) | R7-DC-02 |
| 3 load path: `adb reverse` + `localhost:8080` | Port mapping DOCUMENTED (CL-28); WebXR on `http://localhost` in the Quest Browser ASSUMED | R7-DC-07 |
| 4, 5 roles, printouts | Practice | - |
| 6 Checklist A steps 10-13 | as marked there | - |
| 7 sign in to the casting page the day before | REPORTED; the current address is unsettled (two candidates both answer) | R7-DC-10 records it |
| 8 charge, pack | Practice | - |
| 9 open the cached lesson without the venue Wi-Fi | ASSUMED | R7-DC-02 |
| 9 boundary -> Stationary at the chair | REPORTED (CL-48); DOCUMENTED alternative on a Developer Mode headset: hub Device Manager, Boundary off | R7-DC-15, R7-DC-22 |
| 10 projector | Practice | - |
| 11 order of display paths | as 3a-3c | R7-DC-07, R7-DC-10 |
| 12 frame-rate read-out while casting | ASSUMED that casting leaves 72 fps; Meta publishes no figure (CL-44) | R7-DC-11 (needs the `?fps=1` read-out) |
| 13 keep the headset on the head so the session survives | ASSUMED (CL-46); DOCUMENTED alternative while cabled: the hub turns the proximity sensor off during its cast, and Device Manager can switch it off | R7-DC-14, R7-DC-22 |
| "If it fails" table | Every first move that names the cached copy, the cast or the cable inherits the status above | R7-DC-02, 07, 10 |

A week before:

1. Freeze the release: tag it, note the build id. From now on no deploy (Q9.2).
2. On the laptop: the lesson opened once in Chrome from the public URL (so the presenter view is cached and works
   offline); a copy of the production `dist/` folder of the frozen build and a tested way to serve it on
   `http://localhost:8080`; Meta's developer hub installed and tested with the demo headset; `adb devices` shows the
   headset; the headset-recorded video of the whole lesson (Q5.3) as a file.
3. Rehearse the three display paths end to end and time them: (a) wireless cast to the laptop browser through the
   phone hotspot; (b) USB: developer-hub cast; (c) presenter view. Rehearse the two load paths: (a) cached public
   URL with Wi-Fi OFF (R7-DC-02); (b) `adb reverse tcp:8080 tcp:8080` + `localhost:8080` (R7-DC-07).
   (Fact-check 2026-12-03: of these five, only (c) the presenter view is free of unverified links. Display paths
   (a) and (b) and both load paths are ASSUMED until R7-DC-10/12, R7-DC-07 and R7-DC-02 have been run on the real
   headset and laptop. This step IS those device checks; if one fails, strike that path from steps 9-13 and from
   the failure table. In the hub also try Device Manager -> Proximity Sensor off and Boundary off, R7-DC-22.)
4. Decide who wears the headset and who talks. The wearer does not explain; the speaker does not wear.
5. Print: the address, the QR code, the build id, this checklist.

The day before:

6. Demo headset and spare: Checklist A steps 10-13. Battery 100 %. System update only if one is pending - then
   re-run the lesson afterwards.
7. Sign in to the casting web page in the laptop's browser with the headset's account today, not on stage (a
   sign-in prompt with two-factor confirmation in front of a jury is the commonest casting failure - opinion).
   (REPORTED: Meta's casting page could not be read by either agent and its address is unsettled - use the address
   written down during R7-DC-10. Skip this step if the wireless cast was struck out in rehearsal.)
8. Charge laptop, phone, headset, spare. Pack cable, spare AA batteries, wipes, HDMI adapter.

One hour before, at the venue:

9. Do NOT join the venue Wi-Fi with the headset unless casting needs it. Headset: open the cached lesson, check the
   build id, enter VR once, set the boundary to Stationary at the actual chair (a new room asks again, Q7.5).
   (ASSUMED until R7-DC-02 passed in rehearsal: if the cached lesson did not start offline there, join the team's
   hotspot instead and load it online. The boundary behaviour is REPORTED only, R7-DC-15.)
10. Projector: connect the laptop, mirror the display, check that the presenter view is readable from the jury's seats.
11. Choose the display path in this order and test it once: USB developer-hub cast (no network) -> wireless cast on
    the phone hotspot -> presenter view only. Start the cast BEFORE the jury's time starts.
12. Check the frame-rate read-out with the cast running (R7-DC-11). If it is below the floor, stop casting and use
    the presenter view plus the recorded video.
13. Headset stays awake on the wearer's head or forehead until the start (taking it off may end the session, Q7.3).
    (ASSUMED, R7-DC-14. When the headset is cabled to the hub, the documented way to keep it awake is the hub
    itself: it turns the proximity sensor off while casting, and Device Manager has the switch - R7-DC-22. If the
    jury is to try the headset, rehearse the hand-over; do not improvise it.)

If it fails:

| Symptom | First move | Second move |
|---|---|---|
| Lesson page will not load on the headset | Open the bookmark with Wi-Fi off (cached copy) | USB: `adb reverse`, open `localhost:8080`; or the spare headset |
| "Enter VR" does nothing, or a black view | Leave VR, reload the tab, try again | Close and reopen the Browser; then the spare headset |
| Cast window black, frozen or asking to sign in | Switch to the developer-hub cast over USB | Presenter view on the projector; the wearer continues |
| Cast makes the headset stutter | Stop the cast | Presenter view + recorded video |
| Controllers missing | Wake them (press a button), check batteries | The lesson by hand tracking only if DC-009 showed it works; otherwise the spare headset |
| Headset asks for an update or a boundary | Dismiss / choose Stationary | Spare headset |
| Everything in the headset fails | Presenter view on the laptop, driven by the speaker | The recorded headset video |
| The laptop fails | The headset alone; the jury passes it round (wipe between wearers) | The phone shows the cast or the recorded video |

Say what is being shown: "this is the live headset", "this is the same lesson on the laptop", "this is a recording
made on the headset". A jury forgives a fallback; it does not forgive a recording presented as live.

## Claims table

Every number or factual statement the recommendations depend on. The fact-checker (a different agent) fills in the
last column; it is deliberately empty. "Read" = the page was read by this agent on 2026-12-03; "extract" = known only
from a search-engine extract because the page returned no content; "derived" = arithmetic or inference from the
cited facts. All access dates are 2026-12-03.

Verdict column (filled by the independent fact-checker, 2026-12-03): "FC read" = the fact-checker opened the page itself
on 2026-12-03 and found the statement there; "measured" = the fact-checker measured it (Appendix A3); a search extract
is never counted as confirmation. "Unverifiable" = no current primary page could be read; the device check that
covers the item is named. Corrections made to the text are marked "corrected by fact-check 2026-12-03" where they occur.

| id | claim | source | fact-check verdict |
|---|---|---|---|
| CL-01 | The Quest Browser uses the Chromium engine and in 2026 tracks Chromium milestones (146.0 on 2026-04-21 ... 157.0 on 2026-11-18, "Chromium Milestone 157") | https://developers.meta.com/horizon/documentation/web/browser-specs/ ; https://developers.meta.com/horizon/release-notes/web/ (read) | Confirmed, wording narrowed - FC read browser-specs (updated 2026-07-21: "uses the Chromium rendering engine") and the release notes (146.0 of 2026-04-21 "Milestone 146"; 156.0 of 2026-11-13; 157.0 of 2026-11-18 "Chromium Milestone 157"). Only 146.0, 156.0 and 157.0 name a milestone in the listing as read; the seven entries between them (146.1 to 154.1) do not. "Tracks Chromium" holds; "one to one" is not shown (Q1.1 corrected) |
| CL-02 | Meta's current web documentation says nothing about service workers, Cache Storage, quota or offline use in the Browser | browser-specs, pwa-overview, pwa-overview-gs, pwa-webxr, pwa-packaging pages (read); absence claim | Confirmed as an absence - FC read browser-specs (2026-07-21), pwa-overview (2026-07-22), pwa-overview-gs (2026-09-23), pwa-webxr (2026-07-22), pwa-packaging (2026-11-25) and release-notes/web: none mentions service workers, Cache Storage, quota or offline use. Absence on six pages, not proof for the whole site. Offline behaviour stays headset-only: R7-DC-01..04 |
| CL-03 | Chromium: an origin may store up to 60 % of total disk size, in best-effort and persistent modes | https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria (read) | Confirmed - FC read the MDN page (last modified 2026-01-05): "up to 60% of the total disk size in both persistent and best-effort modes". Chromium rule; the Quest Browser's own quota is not documented (R7-DC-04) |
| CL-04 | Chromium evicts least-recently-used origins under storage pressure, all of an origin's data at once, skipping origins with granted persistence | same (read) | Confirmed - FC read the same MDN page (2026-01-05): LRU policy; "all of its data, not parts of it, is deleted at the same time"; eviction "skips over origins that have been granted data persistence". Consequence checked for CL-13: the two lessons on one origin are evicted together |
| CL-05 | Chromium grants `navigator.storage.persist()` silently from heuristics: site engagement, installed or bookmarked, notification permission | https://web.dev/articles/persistent-storage (read) | Confirmed for Chrome - FC read web.dev/articles/persistent-storage (undated): the three heuristics are listed as quoted and the request is handled without a prompt; MDN (2026-01-05) agrees ("do not show any prompts"). Whether the Quest Browser grants it, and whether a Quest bookmark counts, is not documented: R7-DC-04 reports `navigator.storage.persisted()` |
| CL-06 | WebXR `requestSession()` needs a secure context and transient user activation; nothing in the part of the specification read ties a session to the network | https://www.w3.org/TR/webxr/ CRD 2026-11-09 (first 100,000 characters read) | Confirmed - FC read characters 0-400,000 of 411,401 of the CRD of 2026-11-09 (the author read the first quarter): `XRSystem` and `XRSession` are `[SecureContext]`; section 13.5.1 refuses an immersive request "not made while the global object has transient activation" unless a web application is being launched; no mention of network connectivity in the part read. Also read: in `hidden` state animation-frame callbacks "will not be processed until the visibility state changes"; the user agent may change visibility "at any time"; a shut-down session is "permanent and irreversible". The specification does not say what a headset does on doffing: R7-DC-14 |
| CL-07 | Workbox precaching: manifest of `url` + `revision`; hashed URLs use `revision: null`; cache-first; changed files fetched on `install`; removed files deleted on `activate` | https://developer.chrome.com/docs/workbox/modules/workbox-precaching (read) | Confirmed - FC read the page (undated): "an array of objects with a `url` and `revision` property"; `revision` set to `null` when the URL carries the hash; work done "during the service worker's `install` event"; "The response strategy used in this route is cache-first"; removal of entries no longer listed in `activate`; "Never hardcode revision info" |
| CL-08 | `workbox-webpack-plugin` defaults: `maximumFileSizeToCacheInBytes` = 2,097,152; `exclude` = `[/\.map$/, /^manifest.*\.js$/]` | https://developer.chrome.com/docs/workbox/modules/workbox-webpack-plugin (read) | Confirmed - FC read the page (undated): option name `maximumFileSizeToCacheInBytes`, "Default value is: 2097152" (2 MiB exactly); `exclude` default as quoted; `skipWaiting` and `clientsClaim` both default to false. The page does not say that files from copy-webpack-plugin are included ("all of the webpack assets picked up by your configuration"): E-R7-01 stays necessary. Precision added in Q6.2: 2 MiB is per FILE; the `generic-trigger` folder holds THREE models (`left.glb`, `right.glb`, `none.glb`, file list read in `node_modules` 2026-12-03), so its 3.86 MiB averages about 1.29 MiB a file - probably all under the limit, but the per-file sizes were not measured (no shell in this session): read them from the build |
| CL-09 | Chrome 68+ ignores HTTP caching headers when checking the service worker script for updates; a byte-different script is a new version | https://web.dev/articles/service-worker-lifecycle (read) | Confirmed - FC read web.dev/articles/service-worker-lifecycle (undated): "Most browsers, including Chrome 68 and later, default to ignoring caching headers when checking for updates"; "considered updated if it's byte-different". Precision: the same passage says scripts loaded by `importScripts()` still honour caching headers, so anything the worker imports must have a content-hashed name (Workbox's generated runtime file has one) |
| CL-10 | A new worker waits until the old one controls zero clients; "refreshing the page isn't enough"; the first load of a page is not controlled by a newly registered worker | same (read) | Confirmed - FC read the same page: "will wait until the existing worker is controlling zero clients"; "refreshing the page isn't enough to let the new version take over"; "`skipWaiting()` prevents the waiting"; uncontrolled clients are taken over by `clients.claim()`; "if your page loads without a service worker, neither will its subresources". Desktop Chrome behaviour; on the headset it is R7-DC-16 |
| CL-11 | Default service-worker scope is the script's directory; a broader scope needs the `Service-Worker-Allowed` response header | https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/register (read) | Confirmed - FC read the MDN page (last modified 2026-10-12): default scope "is the directory where the service worker script is located"; "can't have a scope broader than its own location, unless the server specifies a broader maximum scope in a `Service-Worker-Allowed` header". A worker at `/<repo>/sw.js` therefore controls `/<repo>/` only, which is what a project site needs; the header is not needed |
| CL-12 | In Chrome an opaque (no-CORS cross-origin) response adds "around 7 megabytes" to quota usage | https://developer.chrome.com/docs/workbox/understanding-storage-quota (read) | Confirmed - FC read the page (undated): "even an opaque response of a few kilobytes will end up contributing around 7 megabytes towards your quota usage". Related measurement (A3): GitHub Pages answers with `Access-Control-Allow-Origin: *`, so even a cross-origin fetch of a Pages file made WITH CORS is not opaque; the rule "no cross-origin request" stands for privacy and offline reasons |
| CL-13 | All project sites of one account share the origin `https://<account>.github.io`, hence Cache Storage, `localStorage` and quota | derived from the definition of an origin; URL pattern per GitHub Pages docs | Confirmed, with a precision that changes the wording of Q1.7b - FC read: GitHub Docs "What is GitHub Pages" (project site at `<owner>.github.io/<repositoryname>`); MDN Web Storage API (modified 2025-02-22): "`localStorage` is partitioned by origin only"; MDN storage quotas (2026-01-05): storage is managed "per origin" and evicted per origin; W3C Service Workers editor's draft: registrations are keyed by storage key AND scope URL, and `getRegistrations()` returns every registration with the same storage key. SHARED between the two lessons: `localStorage`, the list of Cache Storage caches, IndexedDB, quota, the persistence grant, eviction (both lessons go together), "clear site data", and what `getRegistrations()` / `caches.keys()` return. ALREADY SEPARATED by path: which worker controls which page (scope). Workbox source (`workbox-core/src/_private/cacheNames.ts`, branch v7, read 2026-12-03) appends `registration.scope` to its default cache names and its outdated-cache clean-up deletes only names containing its own scope, so two Workbox precaches do not collide by default. The real hazards are hand-written "delete all caches" / "unregister all" routines and `localStorage.clear()` |
| CL-14 | Meta documents PWA packaging (Bubblewrap, Trusted Web Activity) as "an optional way to distribute ... through the Meta Horizon Store"; no install-from-Browser flow is documented in the current pages | https://developers.meta.com/horizon/documentation/web/pwa-overview/ (updated 2026-07-22, read) | Confirmed - FC read the page (last updated 2026-07-22): both quoted sentences are there; it describes no install button, no "Install to Library" and no `beforeinstallprompt`. Whether today's Browser offers an install entry is headset-only: R7-DC-05 |
| CL-15 | Browser 36.5 (page updated 2025-01-14) listed "Install to Library" as an experimental feature "not available to all users"; no later release note read mentions it | https://developers.meta.com/horizon/downloads/package/browser/36.5/ ; 37.0 ; 37.1 ; release-notes/web (read) | Confirmed for the history; current status Unverifiable - FC read the 36.5 page (updated 2025-01-14: "Install to Library: Web applications may now be installed to Library", under "Experimental features (not available to all users)"), the 37.0 page (updated 2025-02-14, no mention) and the 2026 release notes (146.0-157.0, no mention); 37.1 not re-read. Nothing current says the feature exists or was removed: R7-DC-05 |
| CL-16 | `beforeinstallprompt` "will not fire" in the Oculus Browser (article undated, after 2022) | https://web.dev/articles/pwas-on-oculus-2 (read) | Confirmed that the article says so; not confirmed for today's Browser - FC read web.dev/articles/pwas-on-oculus-2 (undated; it refers to the announcement of 2021-10-28 and to the "Oculus Store"): "the BeforeInstallPrompt event will not fire in Oculus Browser". The article predates Browser 36.5's "Install to Library" experiment, so it cannot settle the current behaviour: R7-DC-05 |
| CL-17 | A packaged immersive PWA launches directly into immersive mode; clicking its icon counts as the user action; it "does not launch" if Digital Asset Links verification fails | https://developers.meta.com/horizon/documentation/web/pwa-webxr/ (2026-07-22) ; pwa-packaging (2026-11-25) (read) | Confirmed - FC read pwa-webxr (last updated 2026-07-22: "launching directly into immersive mode right after launch without a 2D landing page"; "clicking the PWA app icon is considered user action") and pwa-packaging (2026-11-25: "An immersive PWA does not launch if this verification fails"). The W3C text agrees that a launch must be "explicitly launched by the user as a web application" |
| CL-18 | Packaging needs Node 18+, JDK 17, a permanent signing key, `/.well-known/assetlinks.json` on the host; sideloading needs Developer Mode and `adb install`; the app then appears under "Unknown Sources" | https://developers.meta.com/horizon/documentation/web/pwa-packaging/ (read) | Confirmed - FC read the page (last updated 2026-11-25): "requires Node.js 18 or later"; Bubblewrap CLI 1.24.1 "runs on JDK 17"; "Every future update must use the same signing certificate"; "a developer-mode Meta VR device" and `adb install`; "Unknown Sources". The file location `/.well-known/assetlinks.json` was read on Google's Digital Asset Links page (developers.google.com/digital-asset-links/v1/getting-started) |
| CL-19 | A GitHub Pages project site cannot serve `/.well-known/assetlinks.json` at the origin root; the account's user site or a custom domain would be needed | derived (URL structure) | Confirmed as a derivation (both premises read by FC; the conclusion itself is stated by neither GitHub nor Meta) - Google's Digital Asset Links page: statement lists "in any other location, or with any other name, are not valid for this site" than `https://<host>/.well-known/assetlinks.json`; GitHub Docs: a project site lives at `<owner>.github.io/<repositoryname>`. Added by fact-check: `actions/upload-pages-artifact` excludes dot-directories unless `include-hidden-files` is set (README, read 2026-12-03), so even a user site deployed by Actions would drop `.well-known/` by default |
| CL-20 | GitHub Pages limits: site <= 1 GB; deployment timeout 10 minutes; soft bandwidth limit 100 GB / month; the 10-builds-per-hour limit does not apply to custom Actions workflows; HTTP 429 rate limiting may apply | https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits (read) | Confirmed - FC read the page: "may be no larger than 1 GB"; "will timeout if they take longer than 10 minutes"; "*soft* bandwidth limit of 100 GB per month"; "*soft* limit of 10 builds per hour", which "does not apply if you build and publish your site with a custom GitHub Actions workflow"; HTTP `429` may be returned. No rate-limit number is published |
| CL-21 | GitHub Pages sends `Cache-Control: max-age=600` on all responses and offers no way to change response headers | https://github.com/orgs/community/discussions/11884 (read; user reports 2022-2026, no staff statement) - reported, not documented | Refuted as worded ("all responses"); Confirmed by measurement for successful responses - FC measured six `200` responses from three public Pages sites on 2026-12-03 (Appendix A3): every one carried `Cache-Control: max-age=600` plus an `expires` header and an ETag. Two `404` responses carried NO `Cache-Control` header at all. Still not documented by GitHub (discussion 11884 read: opened 2022-02-22, last comment 2026-01-19, no staff answer); "no way to change headers" remains reported. Q3.2 corrected |
| CL-22 | `github.io` sites created after 2016-06-15 are served over HTTPS automatically | https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https (read) | Confirmed - FC read the page: "GitHub Pages sites created after June 15, 2016, and using `github.io` domains are served over HTTPS automatically"; the page does not mention HSTS. Measured (A3): a `Strict-Transport-Security: max-age=31556952` header was present on one of the three sites sampled and absent on the other two, so HSTS is not uniform |
| CL-23 | Which compression GitHub Pages applies per file type (`.js`, `.glb`, `.wasm`, `.ktx2`) is not documented; forum reports conflict | absence in GitHub docs pages read; https://discourse.threejs.org/t/18113 (extract) | Confirmed that it is not documented (FC read the limits, HTTPS, custom-workflow and "What is GitHub Pages" pages: no word on compression); the conflict is now settled by measurement for gzip - A3, 2026-12-03: `Content-Encoding: gzip` on `.html`, `.js`, `.json`, `.glb` (`model/gltf-binary`, 2,160,468 B stored, 1,373,536 B sent) and `.wasm` (527,333 B stored, 244,643 B sent); NO content encoding on `.ktx2` (`image/ktx2`). Brotli was not observed, but the measuring client's `Accept-Encoding` is unknown. Still to do on the project's own site: E-R7-02. Q3.4 corrected |
| CL-24 | With a custom Actions workflow "any CNAME file is ignored and is not required"; HTTPS for a new custom domain can take up to an hour | https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/troubleshooting-custom-domains-and-github-pages (read) | Confirmed - FC read the page: "If you are publishing from a custom GitHub Actions workflow, any CNAME file is ignored and is not required"; "It can take up to an hour for your site to become available over HTTPS after you configure your custom domain". Source detail corrected in Q3.7: the 64-character statement is on the HTTPS page ("RFC3280 states that the maximum length of the common name should be 64 characters"), not on this one |
| CL-25 | Pages artifact: gzip of one tar, under 10 GB, no symbolic or hard links; deploy job needs `pages: write` and `id-token: write`; GitHub recommends a protection rule so only the default branch deploys | https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages ; configuring-a-publishing-source (read) | Confirmed - FC read both pages: "a compressed `gzip` archive containing a single `tar` file"; "under 10GB in size and should not contain any symbolic or hard links"; "a minimum of `pages: write` and `id-token: write` permissions"; "We recommend that you add a deployment protection rule so that only the default branch can deploy to this environment". The project's `deploy.yml` (read, not changed) has these permissions and the `github-pages` environment |
| CL-26 | GitHub's starter Pages workflow sets `cancel-in-progress: false` and uses `deploy-pages@v5` and `configure-pages@v5` | https://raw.githubusercontent.com/actions/starter-workflows/main/pages/static.yml (read) | Confirmed - FC read the raw starter file on 2026-12-03: `cancel-in-progress: false` with the comment "do NOT cancel in-progress runs as we want to allow these production deployments to complete"; `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3`, `actions/deploy-pages@v5`. Releases pages read the same day: `deploy-pages` latest v5.0.1, `upload-pages-artifact` latest v5.0.0 (v4.0.0 began excluding dotfiles). GitHub Docs' example and the two READMEs still show `deploy-pages@v4`, so the project's `@v3` + `@v4` pair is supported, not broken: the version bump is optional, the `cancel-in-progress` change is the one that matters (Q9.4 note added) |
| CL-27 | A workflow run can be re-run up to 30 days later with the same `GITHUB_SHA` and `GITHUB_REF` | https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/re-running-workflows-and-jobs (read) | Confirmed - FC read the page: re-run "up to 30 days after its initial run"; "the same `GITHUB_SHA` (commit SHA) and `GITHUB_REF` (git ref)". Not stated anywhere read (also not in the `deploy-pages` README): that Pages accepts the re-deployment of an older run after a newer one - E-R7-04 stays open, so rollback path (b) is "reported possible, untested" |
| CL-28 | Meta documents `adb reverse tcp:8080 tcp:8080` and opening `localhost:8080` in the Browser (USB, Developer Mode) | https://developers.meta.com/horizon/documentation/web/browser-remote-debugging/ (updated 2026-07-22, read) | Confirmed - FC read the page (last updated 2026-07-22): "`adb reverse tcp:8080 tcp:8080`" and "After mapping the port, open `localhost:8080` in Browser"; Developer Mode and the USB set-up are prerequisites. The page documents the port mapping for debugging; it does not say that WebXR or a service worker runs on `http://localhost` in the Browser: R7-DC-07. (Android's own `adb` page does not describe `reverse`; Chrome DevTools documents the equivalent port forwarding.) |
| CL-29 | `http://localhost` is a potentially trustworthy origin (secure context) | https://developer.mozilla.org/en-US/docs/Web/Security/Secure_Contexts (modified 2026-09-14) ; https://www.chromium.org/blink/serviceworker/service-worker-faq/ (read) | Confirmed - FC read MDN Secure Contexts (last modified 2026-09-14): `http://localhost` is listed as secure; an origin is potentially trustworthy with "a host value of `localhost`" or `127.0.0.0/8`; and the Chromium FAQ: "http://localhost is also considered a secure origin". These are web-platform and Chromium rules; that the Quest Browser applies them unchanged is the inference tested by R7-DC-07 |
| CL-30 | Let's Encrypt's DNS-01 challenge can validate names "whose webservers aren't exposed to the public internet" | https://letsencrypt.org/docs/challenge-types/ (updated 2026-02-12, read) | Confirmed - FC read the page (last updated 2026-02-12): "You can use this challenge to validate domain names whose webservers aren't exposed to the public internet" |
| CL-31 | Chrome does not register a service worker on a page loaded past a certificate warning (self-signed certificate) | https://v1.mswjs.io/docs/recipes/using-local-https and forum reports (extract) - reported | Unverifiable on a primary page; secondary source read - FC read the mswjs page (a library's documentation, not Chromium's): registration fails with "SSL certificate error occurred when fetching the script" because self-signed connections "are automatically considered insecure". The Chromium service-worker FAQ (read) does not state the rule; it only offers the flags `--allow-insecure-localhost` and `--ignore-certificate-errors` for testing with self-signed certificates, which is consistent. Consequence for the team: the offline layer cannot be tested on the headset through today's self-signed dev server; use `adb reverse` + `http://localhost` or the live site. Covered by the new R7-DC-20 |
| CL-32 | Cloudflare Pages free plan: 500 builds / month, 20,000 files, 25 MiB per file, `_headers` file with up to 100 rules | https://developers.cloudflare.com/pages/platform/limits/ (modified 2026-11-28, read) | Confirmed - FC read the page (last updated 2026-11-28): 500 builds a month on the Free plan; "up to 20,000 files on the Free plan"; "maximum file size for a single Cloudflare Pages site asset is 25 MiB"; "a maximum of 100 header rules". No bandwidth statement on the page |
| CL-33 | Web Launch: `https://www.oculus.com/open_url/?url=<encoded https URL>` sends a link from a phone or computer to the Quest Browser of a chosen headset | https://developers.meta.com/horizon/documentation/web/web-launch/ (updated 2026-07-22) ; 2022-11-29 blog (read) | Confirmed that the endpoint is documented; its working today is Unverifiable - FC read the current page (last updated 2026-07-22): endpoint `https://www.oculus.com/open_url/?url=<encoded-https-url>`, "send an HTTPS website URL from a web browser on a computer or phone to Meta's VR browser"; the only stated requirement is an HTTPS target. The device menu and "the current URL is sent to the headset and opened in the Meta Quest Browser" are in the blog post of 2022-11-29 only. Neither page states the sign-in / same-account requirement, what happens when the headset is asleep, or whether several headsets of one account can be chosen: R7-DC-09 (and R7-DC-21 for one account on two headsets) |
| CL-34 | A built-in QR code scanner for Quest 3 / 3S was in the v2.9 test channel (week of 2026-09-28) and is listed in Meta's v2.10 release notes (week of 2026-11-09, gradual roll-out); what it does with a URL is not stated | https://mixed-news.com/en/quest-3-3s-qr-code-scanner-voice-horizon-os-2-9-test-channel (read) ; https://www.meta.com/help/quest/172903867975450/ (extract) | Unverifiable (no primary page readable) - first half: FC read the press article (mixed-news, 2026-10-05; secondary): scanner in the v2.9 Public Test Channel build of the week of 2026-09-28, opened from Quick controls, the Camera app or search; the article says Meta has published nothing about what the headset does with the code. Second half: Meta's release-notes page returned only its title to the fact-checker as well; the v2.10 listing is still known only from search extracts. Whether a given Quest 3S has the scanner and whether a scanned web address opens in the Browser: R7-DC-08. No checklist step may depend on it |
| CL-35 | Meta stopped selling Horizon managed services and commercial Quest models on 2026-02-20; HMS licences are free from that date; support runs until 2030-01-04 | https://www.meta.com/blog/an-update-on-meta-for-work/ (2026-01-15, read) | Confirmed - FC read Meta's post (dated 2026-01-15): "We are stopping sales of Horizon managed services and commercial SKUs of Meta Quest, effective February 20th, 2026"; "Starting February 20th, 2026, HMS licenses will be available for free"; support until "January 4, 2030". The post does not mention Meta for Education or country availability |
| CL-36 | ArborXR education plans: USD 4 and USD 6 per device per month, billed annually, kiosk and WebXR deployment on both; Quest enrolment goes through HMS | https://arborxr.com/pricing ; https://help.arborxr.com/en/articles/13401413-changes-to-meta-horizon-managed-services (read) | Confirmed as vendor statements on the access date (not Meta documentation) - FC read arborxr.com/pricing: education plans "Classroom" USD 4 and "Classroom Pro" USD 6 per device per month, billed annually, kiosk mode and WebXR deployment on both, casting from Classroom Pro, trial without a card; and the help article (undated, "updated over a week ago"): HMS "is free", supported until January 4th, 2030 "but it is in maintenance mode", consumer headsets "will be able to be enrolled using HMS". Prices change; re-read before buying |
| CL-37 | ManageXR: Essential USD 7 (annual) / 8 (monthly), Premium USD 10 / 12 per device per month; "Deploy WebXR links" is Premium only; 30-day trial | https://www.managexr.com/pricing/ (read) | Confirmed as a vendor statement on the access date, with one caveat - FC read the page: Essential USD 7 and Premium USD 10 per device per month "billed annually", with USD 8 and USD 12 shown struck through (the page does not label them as the monthly rates - that reading is an inference); "Deploy WebXR links" is in the Premium list only; "30-day free trial". A second view of the page shows USD 6.40 / 9.60 without explanation, and education discounts are "contact sales" |
| CL-38 | Mongolia is not in Meta's list of supported countries for Meta Quest | https://www.meta.com/help/orders-and-returns/914401682626684/ (extract only) | Unverifiable - the page returned only its title ("Supported countries for Meta Quest") to the fact-checker too. Not a headset behaviour but a page that a person with an ordinary browser can read in a minute: new R7-DC-18. Until then "HMS / Meta for Education is not available to a Mongolian school" is an assumption, not a finding |
| CL-39 | Casting to a computer uses a casting web page in Chrome or Edge, signed in to the headset's Meta account, on the same Wi-Fi network; some mesh and corporate networks do not support casting | https://www.meta.com/help/quest/192719842695017/ ; https://www.meta.com/help/quest/214966974548157/ (extracts only) | Unverifiable - `meta.com/help/quest/192719842695017/` returned only its title to the fact-checker; search extracts repeat the author's wording (same Wi-Fi, same account, "certain mesh networks and corporate or certificate-based networks may not support casting") but an extract is not a reading. Tried on 2026-12-03: `www.oculus.com/casting` and `horizon.meta.com/casting` both answered without a cross-host redirect (the second with a page titled "Casting"); neither showed readable content, so which address is current is not settled. Covered by R7-DC-10 (does it work, which address), R7-DC-12 (without internet) and R7-DC-18 (read the page). Every wireless-cast step in the checklists is "assumed" |
| CL-40 | Chromecast casting was removed in late 2023 and restored in 2024 as "not fully supported" | press reports (extracts only) | Unverifiable on a primary page; two press articles read (secondary) - UploadVR (2024-01-01): Google Cast devices disappeared from the cast list, confirmed by a Meta executive; Android Central (2024-01-13): removed "at the end of December", reinstated, Meta's documentation "still says that Chromecast isn't fully supported". Neither article names software v60 (Q5.1 corrected). Current state unknown; the plan does not use Chromecast. R7-DC-10 now also records which cast targets the headset offers |
| CL-41 | System video capture defaults: half refresh rate, 1024 x 1024, 5 Mbit/s; `debug.oculus.fullRateCapture=1` enables full rate; properties do not persist over reboot | https://developers.meta.com/horizon/documentation/native/android/ts-systemproperties/ (read) | Confirmed - FC read the page (no date shown): "By default, video capture is at half refresh rate"; `debug.oculus.capture.width` / `height` default 1024; `debug.oculus.capture.bitrate` default 5000000; "Changes to system properties do not persist over reboots". The page is about native apps; that Browser WebXR capture uses the same defaults is an inference (R7-DC-17) |
| CL-42 | Meta's capture guide: in-headset recording 1920 x 1080 (or 1080 x 1920) at 36 fps variable, 20 Mbit/s recommended; developer hub up to 2160p, 60 fps, 40 Mbit/s with possible frame drops | https://developers.meta.com/horizon/resources/video-capture-mr-vr/ (updated 2025-06-27, read) | Confirmed - FC read the guide (last updated 2025-06-27, so 17 months old): "Landscape (1920 × 1080 px)", "Portrait mode (1080 × 1920 px)", 36 fps, 20 Mbit/s, stabilisation "Low"; hub: "2160p, @60 FPS (variable), and 40 Mbps"; "you may notice periodic frame dropping". The sentence "not compatible with Mac" refers to the Link-cable transfer workflow, not to the hub as a whole. The menu wording on today's headset: R7-DC-17 |
| CL-43 | Developer hub: cast over ADB with 1:1 / 16:9 options; proximity sensor turned off while casting; Device Manager recordings limited to three minutes, default 1024p at 36 fps; cast recording has no microphone audio | https://developers.meta.com/horizon/documentation/unity/ts-mqdh-media/ (updated 2026-11-05, read) | Confirmed - FC read the page (last updated 2026-11-05; tool name "Meta VR Developer Hub (MVDH)"): "Quest-to-Desktop casting", Original (1:1) / Cropped (16:9) / Cinematic (16:9); "While casting, MVDH turns off the proximity sensor automatically"; Device Manager recording "a maximum of three minutes", default 1024p at 36 fps; "Microphone audio is not yet supported". Added by fact-check from two more pages: the hub is "a companion application for Windows and macOS" (ts-mqdh-getting-started, 2026-11-05), which lowers the macOS risk named in recommendation 7; and its Device Manager can switch the Proximity Sensor off ("your device will not go to sleep") and the Boundary off (ts-mqdh-basic-usage, 2026-11-06). That the cast shows a Browser WebXR session is still not documented: R7-DC-07 |
| CL-44 | Meta publishes no figure for the performance cost of casting | absence in the pages read | Confirmed as an absence - FC read ts-mqdh-media (2026-11-05), the capture guide (2025-06-27) and the system-properties page: warnings such as "may impact in-game performance" and "Higher frame rates may impact in-headset performance", no number. The consumer casting pages could not be read at all. The cost must be measured: R7-DC-11 |
| CL-45 | Quest 3S battery life "~2.5 hours" (Quest 3 "~2 hours") | https://developers.meta.com/horizon/essentials/compare-devices (2026-10-23, read) | Confirmed - FC read the page (last updated 2026-10-23): Meta Quest 3S "~2.5 hours", Meta Quest 3 "~2 hours". A general figure with no stated workload; nothing for WebXR, casting or recording: R7-DC-13 |
| CL-46 | The headset sleeps shortly after it is taken off (default reported as 15 seconds); the WebXR `visibilitychange` event was reported to arrive about 10 seconds after doffing | vendor guide and Meta forum thread (extracts only) - reported | Unverifiable on a primary page; both secondary sources now read - ManageXR help article (dated 2026-07-06): the headset's own sleep timer runs from 15 seconds (the default) up to 4 hours. Meta community forum thread: a developer's post of 2024-10-08 (Quest 3: the event did not fire until the headset went to sleep, about 10 seconds after doffing); a Meta community manager on 2024-10-17: "We will be updating the browser to fire the visibilitychange event when the device is doffed"; a question of 2025-03-06 whether this shipped is unanswered. So the 10-second figure is two years old and Meta announced a change: today's timing is unknown. Meta's "sleep" help page was not readable. R7-DC-14 (doff test) and the new R7-DC-19 (settings read-out); Q7.3 corrected |
| CL-47 | The headset updates automatically when charged, on and connected to Wi-Fi; setting "Automatically power headset to update" | https://www.meta.com/help/quest/540602136930952/ (extract only) | Unverifiable - Meta's help pages return only their titles to the fact-checker as well; no developer page read states the update rule. New R7-DC-19 (read the Software Update screen on the headset: wording, switches) and R7-DC-18 (read the help page in an ordinary browser). The practice "update deliberately days before, never in the last 24 hours" does not depend on the exact rule |
| CL-48 | Stationary boundary is 1 m x 1 m; the first immersive app start prompts for a boundary | https://www.meta.com/help/quest/463504908043519/ (extract only) | Unverifiable - page not readable. The only documented related fact (FC read, ts-mqdh-basic-usage, 2026-11-06): on a Developer Mode headset the hub's Device Manager can "toggle off Boundary". Whether a WebXR session in the Browser raises the boundary prompt, the choices and the size: R7-DC-15 and the new R7-DC-19 |
| CL-49 | Meta account rules: own account per person, parent-managed for ages 10-12, own account from 13; minimum age 10, varies by country | https://www.meta.com/help/quest/734738691458324/ ; https://www.meta.com/quest/parent-info/ (extracts only) | Ages Confirmed; "own account per person" Unverifiable (counted as Unverifiable) - FC could read `meta.com/quest/parent-info/` on 2026-12-03 (undated): "Users aged 13+ (ages may differ by country) can use Meta Quest through our Meta accounts"; parent-managed accounts for "children between 10 and 12 years old (ages may differ by country)"; children under 10 cannot use the headset; parents "should still help their child use the headset safely by supervising them". The sentence "Everyone who uses a Meta Quest headset should have their own Meta Account" is on the help page that could not be read, and no page read says whether a school may run fifteen headsets on one adult account. Owner decision D-d stands; new R7-DC-21 (one account on two headsets) and R7-DC-18 (read the page) |
| CL-50 | Quest Browser collects the domain name (not the full URL) of visited sites, "disassociated from your account"; notice effective 2025-08-15 | https://www.meta.com/legal/quest/browser-privacy-notice/ (read) | Confirmed - FC read the notice ("Effective August 15, 2025"): "We only collect the domain name and not the full URL of pages visited"; "This information is disassociated from your account"; in private browsing mode no information about visited websites is collected. Added: GitHub Docs "What is GitHub Pages" (read) states that for a Pages site "the visitor's IP address is logged and stored for security purposes" - the statement Q8.1 made without having read it |
| CL-51 | Mongolia's Law on Personal Data Protection: adopted 2021-12-17, in force 2022-05-01; electronic or written permission of the data owner (or legal representative) required; identifying information is personal data | https://www.dlapiperdataprotection.com/index.html?c=MN&t=law (modified 2026-03-20, read; secondary source) | Unverifiable against the primary text; the secondary summary says what is quoted - FC read the same law-firm page (DLA Piper, modified 2026-03-20; SECONDARY): adopted 17 December 2021, in effect 1 May 2022, "digital / electronic or written permission from the Data Owner", data owner "(or his / her legal representative)"; it contains nothing on children. The official register `legalinfo.mn` could not be opened (TLS certificate error in the fetch tool). An unofficial translation of a companion act on cyrilla.org (read) confirms only that the package was adopted on 2021-12-17. No statement of law in this report may be treated as verified; who consents for a 13-15-year-old was not found. Reading task for a person: R7-DC-18. This fact-check does not interpret the law |
| CL-52 | Current production shell build: `index.bundle.js` 611,872 B (153,800 B gzip), `emulator.chunk.js` 73,322 B, controller models 4.28 MiB of which `generic-trigger` 3.86 MiB; a Quest requests only the `meta-quest-touch-plus` files, after the session starts | `docs/reviews/qa-2026-12-03-T-001.md`, `docs/agent/PERF_BUDGET.md` (measured in this repository, read) | Confirmed against the repository documents, with two details - FC read `docs/agent/PERF_BUDGET.md` (row of 2026-12-03: main 611,872 B, 154 KiB gzip, emulator chunk 72 KiB, dev chunk 15 KiB, controller models 4.28 MiB, generic-trigger 3.86 MiB) and `docs/reviews/qa-2026-12-03-T-001.md`. (1) The QA review reports two builds: 611,743 B with 153,800 B gzip (its line 21) and 611,872 B with `emulator.chunk.js` 73,322 B (its line 193); the claim pairs the size of one with the gzip figure of the other (129 B apart, immaterial). (2) "A Quest requests only the `meta-quest-touch-plus` files" was observed in desktop Chrome with the EMULATED Quest 3 device (QA review line 24), not on a headset: what a real Quest 3S requests is the existing DC-013 and R7-DC-02. Also not mentioned by the report: the production `dist/` contains a `dev` chunk (12.7-15 KiB) that should be excluded from the precache |
| CL-53 | Download time table of Q6.1 (for example 20 MB for 15 headsets on a shared 5 Mbit/s line = 8 minutes) | derived: size x 8 / speed | Confirmed - all 15 cells recomputed (Appendix A4, 1 MB = 1,000,000 B): no error. One sentence built on the table was wrong and is corrected in Q6.2: a 20 MB precache stays under ten minutes on a shared 5 Mbit/s line for 15 headsets (8 min) but not for 30 (16 min) |
| CL-54 | The Browser's default window is 1280 x 670 px (minimum 500 x 495, maximum 2000 x 1070) | https://developers.meta.com/horizon/documentation/web/browser-specs/ (read) | Confirmed - FC read the page (last updated 2026-07-21): default 1280 x 670, minimum 500 x 495, maximum 2000 x 1070 px, with Meta's own caution to "treat them as examples rather than a fixed feature contract" |

## Proposed device checks

Proposals for `docs/agent/DEVICE_CHECKS.md` (the main session assigns the real `DC-` numbers; `R7-DC-nn` are this
report's labels). "Needs [app]" = can only be run after the named app feature exists. Everything here is unverified
until the owner reports a result from a Quest 3S.

| R7 id | What to do on the Quest 3S | What to look for | What to report | Needs |
|---|---|---|---|---|
| R7-DC-01 | Open the live lesson URL in the Browser (normal window), wait one minute | Does the launch page reach "offline ready" and show a build id? | yes / no; the build id; time to "ready" | [app] service worker + indicator |
| R7-DC-02 | After DC-01: switch Wi-Fi off in Quick Settings. Close the Browser, reopen it, open the bookmark. Press the lesson button | Does the page load with no network? Does the VR session start? Do controller models appear? Any system or Browser message about being offline? | yes / no for each; the text of any message | [app] |
| R7-DC-03 | Start the lesson online, enter VR, then switch off the Wi-Fi access point (or walk out of range) and continue to the next scene | Does the session continue? Does anything freeze or go missing when the next scene loads? | what happened, at which step | scenes exist; run once without and once with the service worker |
| R7-DC-04 | Two days after DC-01, without opening the lesson in between; then again after a headset restart and after a Browser update | Still "offline ready" with Wi-Fi off? | yes / no per case; the value the page shows for "storage persistent" | [app] show `navigator.storage.persisted()` in the dev read-out |
| R7-DC-05 | On the lesson page, open the Browser's menu (the three dots / the address bar icons) | Is there any entry such as "Install", "Add to Library", "Install app"? If yes: use it; where does the icon appear; does it open in its own window; does VR start from it; does it work with Wi-Fi off? | menu wording; yes / no for each | [app] web app manifest for the second half |
| R7-DC-06 | Leave the lesson tab open, put the headset to sleep for an hour; then restart the headset | Is the tab still there after sleep? After restart? Does the page reload itself (losing the lesson step)? | yes / no each | - |
| R7-DC-07 | Developer Mode on. USB cable to the Mac. Serve the production `dist/` on `http://localhost:8080`; `adb reverse tcp:8080 tcp:8080`; open `localhost:8080` in the Browser; press the lesson button. Then start "Cast" in Meta's developer hub | Does VR start on `http://localhost` (no HTTPS)? Does the hub's cast show the VR view on the Mac? Frame rate read-out with the cast on (`?fps=1`) | yes / no; fps numbers; any dialog | a helper script for serving `dist/` (tools) |
| R7-DC-08 | Quick controls / Camera app: look for "QR code scanner". Scan a QR code of the lesson URL shown on a laptop screen and one printed on paper | Is the scanner there (which system version)? Does scanning offer to open the link, and in the Browser? Does it work on paper at arm's length? | version; yes / no each | a QR code of the URL |
| R7-DC-09 | On a phone signed in to the headset's Meta account open `https://www.oculus.com/open_url/?url=<encoded lesson URL>` | Is a headset offered? Does the lesson open in the headset's Browser, and how long does it take? What if the headset is asleep? | yes / no; seconds; what the phone showed | - |
| R7-DC-10 | Start casting to the phone app, then to the computer casting page, then enter VR in the lesson | Does the cast show the VR scene (not a black or frozen window)? Delay in seconds (clap test)? Is the text of the first panel readable on the laptop? Does the cast survive leaving and re-entering VR? Which web address did the casting page have? Which cast targets does the headset list (is a TV / Chromecast offered)? (last question added by fact-check, CL-40) | per target: yes / no, delay, readable or not, the address, the list of targets | - |
| R7-DC-11 | `?fps=1`, a busy scene: note avg / max without casting, with casting to the computer, with in-headset recording, with both | Change of the frame numbers; any visible stutter | the three lines for each of the four cases | busy scene exists |
| R7-DC-12 | Phone hotspot with mobile data switched OFF (a network without internet): headset and laptop both join it. Try casting to the computer page and to the phone app. Try the cached lesson | Does casting work without internet? Does the headset complain about the network or drop it? Does the cached lesson start? | yes / no each | [app] for the last part |
| R7-DC-13 | Note battery % ; run the complete lesson once (about 27 minutes); note battery %. Repeat once while casting | Percentage used per lesson, without and with casting | four numbers | full lesson exists |
| R7-DC-14 | In VR in the lesson: take the headset off and put it on the desk for 10 s; 60 s; 5 minutes. Put it back on each time | Are you still inside the lesson at the same step? Or back on the Browser page? Did time-based things (animations, timers, sound) continue while it was off? Does pressing the lesson button resume at the same step? | per duration: in VR / on page / asleep; step kept yes / no | - (10 s and 60 s can be run on the shell now) |
| R7-DC-15 | On a headset that has never run the lesson in this room: press the lesson button | Is there a boundary prompt? What are the choices? After choosing Stationary, does the lesson start without pressing again? Does it ask again after sleep or in another room? | wording; yes / no each | - |
| R7-DC-16 | With build A cached, release build B (or serve B on the dev URL). Open the lesson online | Which build id shows on first load? Does "new version - update" appear? After pressing it, is B shown and "offline ready"? | ids seen in order | [app] build id + update button |
| R7-DC-17 | Record 30 seconds of the lesson with the headset's own recorder at its highest settings | Resolution, frame rate and size of the file; is application sound in it; is the picture stable enough to read a panel? | file properties; yes / no | - |
| R7-DC-18 | NO headset needed - a person with an ordinary desktop browser (added by fact-check 2026-12-03; these pages return only a title to every agent tool). Open the pages listed in Appendix A2 and `legalinfo.mn/en/edtl/16532053734461` | Casting page: the web address it names, same-account and same-Wi-Fi wording, the note on corporate / mesh networks, Chromecast status. Supported countries: is Mongolia listed. Accounts: the "own account" sentence, anything on shared or school use, headsets per account. Boundary: stationary size, when the prompt appears. Software update: the automatic-update rule and settings. Sleep: delay options. Release notes: the QR scanner entry and its version. Quest 3S safety page: break interval, use while charging, contagious conditions. The law: any article on children or legal representatives | one line per item with the sentence copied and the date read; "not on the page" where so. Covers CL-34, CL-38, CL-39, CL-40, CL-46 to CL-49, CL-51 | - |
| R7-DC-19 | On the Quest 3S: Settings. Read out (photograph) the sleep / display-off options under Power or General; the Software Update screen; the Boundary screen; the system version | Sleep: the list of delays and the default. Update: is there an automatic-update or "power on to update" switch, and can updates be deferred. Boundary: the stationary size stated. Version: Horizon OS and Browser version numbers | the lists and wordings as shown; version numbers. Covers CL-46 (first half), CL-47, CL-48 | - |
| R7-DC-20 | After the service worker exists: open the DEV build at `https://<LAN IP>:8081` (self-signed certificate), click through the warning, and read the dev read-out | Does the page load and does VR start (known from Phase 0)? Does the service worker register - is `navigator.serviceWorker.controller` set after a reload, or is there a registration error? | yes / no; the error text. Covers CL-31: tells the team whether the offline layer can be tested on the LAN dev server at all | [app] service worker + a read-out of the registration state |
| R7-DC-21 | Two headsets and one Meta account (only if the owner chooses that model, D-d): set the second headset up with the account already on the first | Is the second set-up accepted? Any warning or limit? Do both headsets appear in the phone app, in the Web Launch device menu (R7-DC-09) and as cast sources? Can both be used at the same time? | yes / no each; wording of any message. Covers CL-49 (practice, not the terms) and CL-33 | a second headset |
| R7-DC-22 | Demo headset with Developer Mode, cable to the laptop, Meta's developer hub: Device Manager -> Proximity Sensor OFF and Boundary OFF (both documented). Enter VR in the lesson, take the headset off for 1 minute and 5 minutes, hand it to a second person | Does the display stay on? Is the WebXR session still running at the same step when the second person puts it on? Does any boundary or "resume" dialog appear? After unplugging the cable, how long until the headset sleeps again when doffed (Meta says the sensor "reactivates after 10 minutes")? | per case: still in VR yes / no; dialogs; minutes | hub installed (R7-DC-07) |

## Proposed experiments

Desktop and CI experiments (no headset). Proposed only; they run after the owner chooses (D-004).

| E-id | Hypothesis in one line | Budget | URL flag |
|---|---|---|---|
| E-R7-01 | A Workbox-generated precache manifest for this build lists every file a Quest requests (including the CopyPlugin controller profiles) and nothing over the size limit is silently dropped | 2 h; read the generated manifest, headless offline reload | none (build-time); `?sw=0` to disable the worker in dev checks |
| E-R7-02 | GitHub Pages serves `.js` compressed and `.glb` / `.ktx2` / `.wasm` as documented by measurement: record `content-encoding`, `cache-control`, `content-type`, transferred size per file type. Fact-check 2026-12-03: a first measurement on other public Pages sites exists (Appendix A3: `max-age=600` on 200 responses, none on 404; gzip on html / js / json / glb / wasm, none on ktx2). Still to do on the project's own site: Brotli (`Accept-Encoding: br`), audio and font types, a conditional request (`If-None-Match` -> 304), the HSTS header, and the 404 response | 30 min after the first release; `curl -sI -H 'Accept-Encoding: br, gzip'` | none |
| E-R7-03 | A merge to `main` is visible at the public URL (new `version.json`) within 10 minutes | first two releases; timestamps | none |
| E-R7-04 | Re-running the previous successful deploy run restores the previous build | 30 min, once, on a non-critical day | none |
| E-R7-05 | Headless Chrome: load, wait for the worker, go offline through the DevTools protocol, reload, enter emulated VR: `[SHOT_READY]`, no failed request | 2 h; becomes a permanent check in `tools/` | none |

## Proposed backlog items

| Title | Owner | P | Gate |
|---|---|---|---|
| Build id: `__BUILD__` from date + short commit, shown on the launch page and in the VR menu, emitted as `version.json` | quest-render-engineer (build), lesson-designer (display) | P0 | user (src change) |
| Content-hashed file names in production; tools read names from `index.html` / stats | quest-render-engineer, qa-verifier | P0 | user |
| Service worker with build-generated precache (Workbox), relative scope, project-prefixed cache names, "offline ready" indicator, "new version - update" button, `navigator.storage.persist()` | quest-render-engineer (worker, build), lesson-designer (launch page) | P0 | user; research:R7; E-R7-01 |
| Preload or precache the controller profile actually used; decide about the 3.86 MiB `generic-trigger` fallback | xr-interaction-engineer, quest-render-engineer | P1 | research:R7 (existing H-12 covers the fetch-after-session-start issue) |
| Launch page as kiosk: one large start button, build id, offline state, "new student" (clear progress), resume at the same step after the session ended | lesson-designer, xr-interaction-engineer | P0 | user |
| Session life cycle: pause on `visibilitychange` hidden, handle `end` as normal, never complete a step while hidden | xr-interaction-engineer | P0 | device (R7-DC-14) |
| Desktop presenter mode of the same build (steady camera, keyboard stepping, readable on a projector) | lesson-designer, cell-lookdev-artist | P1 | user |
| Live smoke test after deploy (`version.json`, every precached file 200 with the right type, headless load, offline reload) | qa-verifier | P0 | first release |
| Workflow hardening: `cancel-in-progress: false`, environment restricted to `main`, action versions, release tags | main session / quest-render-engineer | P1 | user |
| `404.html` with a Mongolian link back to the lesson | lesson-designer | P2 | biomedical-content-expert not needed; GLOSSARY wording |
| Local serving script for `dist/` on `http://localhost:8080` + `adb reverse` instructions (jury fallback) | qa-verifier | P1 | device (R7-DC-07) |
| QR codes generated locally: lesson URL; Web Launch URL; short-route URL | qa-verifier / lesson-designer | P1 | final URL frozen |
| Teacher guide page: what the lesson stores (nothing personal), headset preparation (Checklist A), demo plan (Checklist B) | lesson-designer | P1 | none |
| Correct `docs/agent/DELIVERY.md` step 7 (CNAME file is ignored with an Actions workflow) | main session | P2 | none |
| Add R7-DC-01..22 to `docs/agent/DEVICE_CHECKS.md` (18-22 added by the fact-check; R7-DC-18 needs no headset) | main session | P0 | none |
| Reset / update / "new student" code must never clear the whole origin: no `localStorage.clear()`, no "delete all caches", no "unregister all registrations"; filter by project prefix / own scope. Same rule to be raised with the sibling lesson (added by fact-check, CL-13) | lesson-designer, quest-render-engineer; qa-verifier adds a lint or audit check | P0 | with the service-worker item |

## Open questions / not found

- Meta's consumer help pages could not be read by this agent (title only), and the Wayback Machine is blocked. Every
  claim marked "extract" (CL-34 second half, CL-38, CL-39, CL-40, CL-46 to CL-49) needs a reader with a real browser:
  the fact-checker, or the owner with the headset in hand.
- Not found anywhere: a Meta statement on service workers, storage quota or eviction in the Quest Browser; a measured
  report of an `immersive-vr` session started offline; the current status of "Install to Library"; whether casting
  shows a Browser WebXR session; the frame-time cost of casting; the battery drain of a WebXR session; whether the
  session survives taking the headset off; whether the Browser has a home-page setting; how the Quest handles captive
  portals; whether browser casting works on a network without internet; the current address of the casting web page.
- Not found: an official figure for how long an Actions-based Pages deploy takes to become visible; an official
  statement of the `max-age=600` header; Pages compression per file type; whether an older run may be re-deployed to
  the `github-pages` environment after a newer one.
  (Fact-check 2026-12-03: the header and gzip per file type are now MEASURED on other public Pages sites, Appendix
  A3 - still no official statement, still to be repeated on the project's own site, E-R7-02. Not measured: Brotli,
  audio and font types, conditional requests. The other two items are still not found.)
- Still open after the fact-check: per-file sizes of the controller models and whether Workbox picks up the
  CopyPlugin files (E-R7-01); whether Workbox reuses the HTTP cache for hashed files on first install (A4 item 7);
  whether the service worker registers on the self-signed dev server (R7-DC-20); what Meta allows for one account
  on many school headsets (R7-DC-18, R7-DC-21); the children's provisions of the Mongolian law (R7-DC-18).
- Not found: Netlify's current free-plan numbers (the page read gave none); a bandwidth figure on Cloudflare's limits page.
- Not found: whether the Browser and WebXR are available in HMS Shared Mode; whether HMS or Meta for Education can be
  used by an organisation in Mongolia (the country does not appear in the lists seen in extracts); the status of
  Meta for Education after February 2026.
- Not found: Meta's rule on one adult account used on many class headsets; a limit on headsets per account; Meta's
  statement on using the headset while charging; the break interval in the Quest 3S safety text.
- Not found: the children's-consent provisions of Mongolia's Law on Personal Data Protection in the primary text
  (translations located but unreadable with these tools); any Mongolian ministry or school rule on pupils' data or on
  VR in class (not searched in Mongolian).
- Contradictions recorded: `oculus.com/casting` versus `horizon.meta.com/casting`; "same Wi-Fi" versus "via the
  cloud" for browser casting; sleep-delay options (up to 3 minutes versus up to 4 hours); QR scanner in v2.9 test
  channel versus v2.10 release notes; forum reports on whether Pages compresses `.glb`.
- The WebXR specification was read only in its first 100,000 characters; the section "Launching a web application"
  and the full list of session shutdown conditions were not read.

## Assets and licences

No asset is recommended for bundling by this report.

| Asset | URL | Licence | Size / format | Intended use |
|---|---|---|---|---|
| `workbox-webpack-plugin` (build-time dependency, proposed) | https://github.com/GoogleChrome/workbox | MIT (per the repository; to be confirmed in the licence row when added) | npm package, dev dependency; the generated worker ships Workbox runtime code of a few tens of kB (size to be measured in E-R7-01) | Generate the service worker and precache manifest |
| Meta VR Developer Hub (tool on the laptop, not shipped) | https://developers.meta.com/horizon/documentation/unity/ts-mqdh-media/ | Meta developer terms; free | desktop application | Wired cast and recording for the demo |
| Android platform tools `adb` (tool, not shipped) | https://developer.android.com/tools/releases/platform-tools | Android SDK licence | desktop tool | `adb reverse` for the wired fallback |

## Review notes (domain agent)

### Independent fact-check (realism-researcher, REFUTE mode, 2026-12-03)

Counts for CL-01..CL-54: **43 Confirmed** (several with narrowed wording, noted in each row), **1 Refuted as worded**
(CL-21), **10 Unverifiable** (CL-31, CL-34, CL-38, CL-39, CL-40, CL-46, CL-47, CL-48, CL-49, CL-51). "Confirmed" means
the fact-checker read the statement on a primary page on 2026-12-03 or measured it; vendor price pages (CL-36, CL-37)
are confirmed only as vendor statements of that day. Every Unverifiable item is covered by a device or reading check.

Refuted or corrected (each marked in place with "corrected by fact-check 2026-12-03"):

- CL-21 / Q3.2: `max-age=600` is not on "all responses" - measured on 6 of 6 successful responses, absent on 2 of 2
  `404` responses. The practical conclusion (short, not configurable) stands and is now measured instead of reported.
- Q3.4 / CL-23: "forum reports conflict" replaced by a measurement: Pages gzips `.html`, `.js`, `.json`, `.glb`,
  `.wasm`; not `.ktx2` (Appendix A3).
- Q1.7b / CL-13: the shared-origin paragraph over-stated what must be done. Control by service workers is already
  separated by path, and Workbox separates its caches by scope. What is really shared: `localStorage`, the cache
  list, quota, persistence, eviction and anything that enumerates or clears the whole origin. New backlog row.
- Q6.2: the 20 MB budget meets the ten-minute target for 15 headsets on 5 Mbit/s, not for 30 (12.5 MB); the
  `generic-trigger` folder has three models averaging 1.29 MiB, so the 2 MiB Workbox limit probably skips none today.
- Q7.3 / CL-46: the "10 seconds" report is from 2024-10 and Meta then announced a change; the vendor article gives
  sleep delays from 15 seconds to 4 hours. Q5.1 / CL-40: "software v60" is in neither article read.
- Q5.2, recommendation 7, D-c: the developer hub is documented for macOS; Developer Mode needs a verified adult
  (18+) developer account in a developer team; the hub has documented Proximity Sensor and Boundary switches.
- Q1.1 / CL-01 ("one to one"), Q3.7 (source of the 64-character rule), Q8.2 ("by specification"), Q9.4 (action
  versions are not a defect), Checklists introduction ("only documented features") - wording corrected.

Effect on recommendations and owner decisions: no recommendation is reversed. #2 is narrowed (the prefix rule is
for `localStorage` and hand-written clean-up; Workbox needs no cache-name setting); #7 gains two documented hub
switches and a prerequisite; #9: the version bump is optional, `cancel-in-progress: false` is the change that
matters; #11: 12.5 MB, not 20 MB, if 30 headsets ever load at once. D-c now includes WHO (an adult's verified
developer account on the demo headset). D-g (leave `generic-trigger` out of the headset precache) is supported by
Appendix A4. D-a, D-b, D-e, D-f, D-h, D-i are unchanged. D-d (accounts on school headsets) stays open: nothing
readable says what Meta allows; R7-DC-18 and R7-DC-21 feed it.

Safe to build now (they rest only on Confirmed web-platform, Workbox, webpack and GitHub claims and can be verified
on the desktop): #1 build id, `version.json`, content-hashed names; #2 the service worker with a Workbox precache
(build it, test it with E-R7-01 and E-R7-05, but do not call the lesson offline-capable); #4 the kiosk launch page
and the pause on `visibilitychange` (the design assumes nothing about the session surviving); #6 presenter mode;
#9 smoke test and `cancel-in-progress: false`; #11 the download budget and precache list; #12 no personal data,
prefixed keys, no origin-wide clearing; #13 stay on `github.io`; #14 do not package, buy management or build a LAN
server.

Must wait for a device check before anyone relies on them: #3 (it is the checks: R7-DC-01, 02, 03, 14); #5
Checklist A (the freeze rule is sound now; steps 6, 9, 11 and 15 are assumed - R7-DC-01, 04, 06, 14, 16); #7 the
cable kit (R7-DC-07, R7-DC-22); #8 as far as it promises a working wireless cast (R7-DC-10, R7-DC-12); #10
(R7-DC-11, R7-DC-17). Nothing about a Quest 3S in this report has been observed on a Quest 3S.

The three failure modes most likely to hit a live demo:

1. The wireless cast does not come up. Everything known about consumer casting is unread or undocumented: the
   requirements, the address of the casting page, whether it needs the internet, whether it shows a Browser WebXR
   session at all, what it costs in frames. Remedy in the plan: the presenter view is the primary picture; a cast
   is a bonus that was rehearsed (R7-DC-10, 11, 12) or is not attempted.
2. The session is gone when the headset changes hands. The headset sleeps seconds after doffing (reported default
   15 s), what the Browser then does to the WebXR session is undocumented, and a new room may raise a boundary
   prompt. Remedy: resume-at-step on the launch page [app]; on the cabled demo headset the hub's documented
   Proximity Sensor and Boundary switches (R7-DC-22); rehearse the hand-over (R7-DC-14, 15).
3. The headset shows the wrong build or none. Offline start from the cache is an inference (R7-DC-02); a release in
   the last days leaves a waiting worker and ten-minute-old files (measured header); the cache is shared with the
   sibling lesson's origin and is lost to "clear browsing data", eviction or a careless reset; and the cable
   fallback needs Developer Mode, which needs an adult's verified developer account arranged in advance. Remedy:
   freeze, visible build id, check on the morning, team hotspot for an online reload.

Limits of this fact-check: no shell (no `curl`, no build, no file sizes - per-file GLB sizes and the generated
precache manifest are unverified); Meta's consumer help pages and the Mongolian legal register are unreadable for
this agent as well; the header measurement used a third-party service with unknown request headers; the last 11,401
characters of the WebXR specification (index and references) were not read; `browser/37.1` and the Netlify page
were not re-read; forum, press and vendor pages are secondary whatever the verdict says about their content.

### Domain review

(pending - `quest-render-engineer` for Q1, Q3, Q9; `xr-interaction-engineer` for Q4.6, Q7.3; `lesson-designer` for
the checklists and the launch page; `qa-verifier` for the smoke test)

## Appendix

### A1 Self-attack in REFUTE mode (by the investigating agent; the independent fact-check is still to come)

| Claim attacked | Attack | Outcome and correction made |
|---|---|---|
| "Reload the page twice to get a new release" (first draft of Q1.7a and Checklist A) | The life-cycle article says a refresh does not activate a waiting worker | Refuted. Text changed: an explicit "update" button that calls `skipWaiting()` and reloads; Checklist A step 6 and Q9.2 reworded |
| "The QR scanner exists only in a test release" (first draft of Q4.2) | Search extract of Meta's release notes lists it under v2.10, week of 2026-11-09 | Partly refuted. Text changed to "rolling out; may or may not be on a given headset; URL behaviour unknown"; still a device check, the plan does not depend on it |
| "`adb reverse` + `localhost` gives WebXR without a certificate" | Meta's page documents only the port mapping, not WebXR on `http://localhost`; the project's dev server is HTTPS with a self-signed certificate, which fails on `https://localhost` too; one vendor guide mentions Browser flags for HTTP origins | Weakened. Text now says: serve `dist/` over plain HTTP, inference from the secure-context rule, must be rehearsed (R7-DC-07) |
| "GitHub Pages always sends `max-age=600`" | No GitHub documentation states it | Kept as "reported (strong), not documented"; measurement E-R7-02 added; no recommendation depends on the exact value, only on "short and not configurable" |
| "The lesson works offline once cached" | No Meta statement, no measured report; unknown offline interstitials, permission prompts, storage eviction | Kept only as an inference. Every use of it in the checklists points to R7-DC-02 and has an online fallback |
| "A packaged PWA would solve offline start" | The package is a shell around the hosted URL; verification needs `/.well-known/assetlinks.json`, which a project site cannot serve | Refuted as a solution; packaging ranked last |
| "Casting is the way to show the jury" | Cost unknown, WebXR-in-Browser casting undocumented, browser casting needs account sign-in and probably internet, Chromecast unreliable | Demoted: three display paths, presenter view as the one that cannot fail |
| "Battery is not a risk" | The 2.5 h figure is Meta's general number, not a WebXR or casting measurement | Kept with a derived planning rule and R7-DC-13 |
| "No personal data, so no legal duty" | The law was read only through a law-firm summary; children's provisions not read | Kept, explicitly marked as inference and not legal advice; owner decision added |
| "Precache everything in `dist/`" | The measured build has 3.86 MiB of fallback controller models a Quest never requests, and Workbox skips files over 2 MiB by default | Corrected: the precache list is a decision, with the numbers in Q6.2 |

### A2 Pages that could not be read

`https://www.meta.com/help/quest/192719842695017/` (cast to a screen), `.../214966974548157/` (casting
troubleshooting), `.../172903867975450/` (release notes), `.../1095931284237787/` (Browser), `.../540602136930952/`
(software update), `.../463504908043519/` (boundary), `.../734738691458324/` (accounts and age),
`.../467048561217367/` (cleaning), `.../2514032915451395/` (camera settings),
`https://www.meta.com/legal/quest/health-and-safety-warnings/quest-3s/`, `https://www.meta.com/help/orders-and-returns/914401682626684/`
(supported countries), `https://web.archive.org/` (blocked), the PDF translation of the Mongolian law
(binary, no PDF tool). All tried 2026-12-03.

Fact-check 2026-12-03, same result with a second agent: `.../192719842695017/`, `.../172903867975450/`,
`.../orders-and-returns/914401682626684/` and `.../health-and-safety-warnings/quest-3s/` returned a title and nothing
else; `https://legalinfo.mn/en/edtl/16532053734461` failed with a TLS certificate error. One page the author listed as
unreadable WAS readable for the fact-checker: `https://www.meta.com/quest/parent-info/` (ages, CL-49).

### A3 Measured GitHub Pages response headers (fact-check, 2026-12-03)

Method and limits. This agent has no shell, so `curl` was not available. The headers were obtained through a public
header-lookup service (`api.hackertarget.com/httpheaders/?q=<URL>`), which requests the URL from its own server and
returns the response headers as text. Unknown: the request method it uses and the `Accept-Encoding` it sends (it
evidently accepts gzip). One edge location (`x-github-edge-region: iad`), one day, 05:15-05:22 GMT. Sites used: three
well-known public GitHub Pages sites that have nothing to do with this project - `immersive-web.github.io` and
`googlechrome.github.io` (plain `github.io` addresses) and `threejs.org` (GitHub Pages behind a custom domain; its
responses carry `Server: GitHub.com` and the same header set). The project's own site was not fetched. Sizes "stored"
are read from the second field of the ETag (hexadecimal byte count, the usual format of this server; for the one
uncompressed file it equals `Content-Length` exactly) - an inference, good enough for ratios.

| File (type) | Site | Status | `Cache-Control` | `Content-Encoding` | `Content-Length` sent / stored size | ETag | Other |
|---|---|---|---|---|---|---|---|
| `/webxr-samples/` (`text/html; charset=utf-8`) | immersive-web.github.io | 200 | `max-age=600` | `gzip` | 4,989 / 15,465 B (32 %) | `W/"6aff7dd0-3c69"` | `expires` header; `Vary: Accept-Encoding`; `Strict-Transport-Security: max-age=31556952`; `Access-Control-Allow-Origin: *`; `Last-Modified` present |
| `/webxr-samples/js/util/webxr-button.js` (`application/javascript; charset=utf-8`) | immersive-web.github.io | 200 | `max-age=600` | `gzip` | 5,125 / 16,612 B (31 %) | `W/"6aff7dd1-40e4"` | as above, HSTS present |
| `/samples/web-application-manifest/manifest.json` (`application/json; charset=utf-8`) | googlechrome.github.io | 200 | `max-age=600` | `gzip` | 279 / 821 B (34 %) | `W/"6afb2688-335"` | `expires` = `Date` + 10 min; NO `Strict-Transport-Security` header |
| `/examples/models/gltf/Soldier.glb` (`model/gltf-binary`) | threejs.org | 200 | `max-age=600` | `gzip` | 1,373,536 / 2,160,468 B (64 %) | `W/"6b10f848-20f754"` | `expires` = `Date` + 10 min; no HSTS header |
| `/examples/jsm/libs/basis/basis_transcoder.wasm` (`application/wasm`) | threejs.org | 200 | `max-age=600` | `gzip` | 244,643 / 527,333 B (46 %) | `W/"6b10f849-80be5"` | as above |
| `/examples/textures/ktx2/2d_uastc.ktx2` (`image/ktx2`) | threejs.org | 200 | `max-age=600` | none | 2,560 / 2,560 B | `"6b10f849-a00"` (strong) | `Vary: Accept-Encoding` present although nothing was encoded |
| a path that does not exist (`.js`) | immersive-web.github.io | 404 | NONE | `gzip` | 5,254 (HTML error page) | `W/"6b0f14e9-24a3"` | `Content-Type: text/html`; a `Content-Security-Policy` header; HSTS present |
| a path that does not exist (`.ktx2`) | threejs.org | 404 | NONE | `gzip` | 531 (HTML error page) | `W/"6b10f848-421"` | `Content-Type: text/html` |

What this settles and what it does not:

- `Cache-Control: max-age=600` on every successful response sampled (6 of 6), whatever the file type; none on the
  two 404 responses. CL-21 is now measured for successful responses and wrong for "all responses".
- All responses carry an ETag and `Last-Modified`, so revalidation after ten minutes can be a cheap `304` (not
  measured: no conditional request was possible with this tool).
- gzip is applied to HTML, JavaScript, JSON, binary glTF and WebAssembly; not to KTX2. Compressed responses carry a
  weak ETag, the uncompressed one a strong ETag. Brotli: not observed, not excluded. Audio (`.ogg`, `.mp3`), fonts
  (`.woff2`) and images were not sampled.
- A missing file is answered with an HTML page (`text/html`) and status 404 - the "404 page cached as JavaScript"
  hazard of Q1.7c is real, and a precache that requires status 200 avoids it.
- `Access-Control-Allow-Origin: *` on every response: the lesson's files can be fetched cross-origin by anyone,
  and a cross-origin fetch of them made with CORS is not opaque.
- HSTS is present on one site and absent on two: it is not a property of every Pages site (probably tied to the
  "Enforce HTTPS" setting - not verified). Check the project's own header in E-R7-02.
- Not transferable without E-R7-02: the exact ratios (they depend on the files), and anything about this
  project's own site.

### A4 Fact-check calculations (2026-12-03)

Conventions: 1 MB = 1,000,000 B; 1 MiB = 1,048,576 B; time = size x 8 / line speed; a line "shared by n" gives each
headset 1/n of it; no protocol overhead, latency or other traffic. All results are derived; none is a measurement of
a download.

(1) The table of Q6.1, recomputed cell by cell - all 15 cells agree with the author's.

| Build | 1 Mbit/s, one | 5 Mbit/s, one | 5 Mbit/s / 15 | 1 Mbit/s / 15 | 5 Mbit/s / 30 |
|---|---|---|---|---|---|
| 1 MB (8 Mbit) | 8 s | 1.6 s | 8 / 0.333 = 24 s | 8 / 0.0667 = 120 s = 2 min | 8 / 0.1667 = 48 s |
| 5 MB (40 Mbit) | 40 s | 8 s | 120 s = 2 min | 600 s = 10 min | 240 s = 4 min |
| 20 MB (160 Mbit) | 160 s = 2 min 40 s | 32 s | 480 s = 8 min | 2,400 s = 40 min | 960 s = 16 min |

(2) Largest precache that loads in ten minutes (600 s) when a whole group loads at once: size = speed / n x 600 / 8.
5 Mbit/s, 15 headsets: 25 MB. 5 Mbit/s, 30 headsets: 12.5 MB. 1 Mbit/s, 15 headsets: 5 MB. 1 Mbit/s, 30 headsets:
2.5 MB. So the suggested 20 MB budget meets the ten-minute target only for 15 headsets on 5 Mbit/s (Q6.2 corrected);
the budget matters less than the rule "load the day before".

(3) Real sizes of today's shell build (from `docs/agent/PERF_BUDGET.md`, row of 2026-12-03, and
`docs/reviews/qa-2026-12-03-T-001.md`; the file list of `dist/` from `webpack.config.cjs`; nothing was built or run).

| Part | Size | Working |
|---|---|---|
| `index.html` | about 1,331 B | 1.3 KiB (QA review) |
| `index.bundle.js` | 611,872 B raw; 153,800 B gzip (25 %) | gzip figure measured on the 611,743 B build of the same day |
| `emulator.chunk.js` (desktop without WebXR only) | 73,322 B | lazy chunk |
| `dev.chunk.js` (dev URL parameters only) | about 13,005 B | 12.7 KiB (QA review); PERF_BUDGET rounds to 15 KiB |
| `assets/xr-profiles/` total | 4,487,905 B | 4.28 MiB x 1,048,576 |
| of which `generic-trigger/` (`left.glb`, `right.glb`, `none.glb`, `profile.json`) | 4,047,503 B | 3.86 MiB x 1,048,576; about 1.29 MiB per model on average |
| of which `meta-quest-touch-plus/` + `profilesList.json` | about 440,402 B | 4.28 - 3.86 = 0.42 MiB (each input rounded to 0.01 MiB, so +/- 21 kB) |

(4) What a Quest downloads today (request list observed in desktop Chrome with the EMULATED Quest 3, QA review; not
on a headset): `index.html` + `index.bundle.js` + the `meta-quest-touch-plus` files = 1,331 + 611,872 + 440,402 =
1,053,605 B = 1.05 MB raw (the author's figure). In transit with the bundle gzip-compressed and the models taken as
incompressible: 153,800 + 440,402 + about 1,000 = about 0.60 MB (the author's figure). If the models compressed like
the one `.glb` sampled in A3 (64 %) it would be about 0.44 MB - indicative only.

(5) "Precache everything in `dist/`": 1,331 + 611,872 + 73,322 + 13,005 + 4,487,905 = 5,187,435 B = 5.19 MB raw -
4.9 times the Quest path (the author's "quintuples ... about 5.2 MB" holds).

(6) What each part adds, in download time (raw sizes, worst case):

| Part | Size | 1 Mbit/s, one | 5 Mbit/s, one | 5 Mbit/s / 15 | 1 Mbit/s / 15 | 5 Mbit/s / 30 |
|---|---|---|---|---|---|---|
| Quest path today | 1.054 MB | 8.4 s | 1.7 s | 25 s | 126 s = 2 min 6 s | 51 s |
| Quest controller models alone (fetched after "enter VR" today) | 0.440 MB | 3.5 s | 0.7 s | 11 s | 53 s | 21 s |
| `generic-trigger` fallback models | 4.048 MB | 32 s | 6.5 s | 97 s | 486 s = 8 min 6 s | 194 s = 3 min 14 s |
| `emulator` chunk | 0.073 MB | 0.6 s | 0.1 s | 1.8 s | 8.8 s | 3.5 s |
| `dev` chunk | 0.013 MB | 0.1 s | under 0.1 s | 0.3 s | 1.6 s | 0.6 s |
| everything in `dist/` | 5.187 MB | 41 s | 8.3 s | 124 s = 2 min 5 s | 622 s = 10 min 22 s | 249 s = 4 min 9 s |

Reading: the fallback models are four fifths of the download and the only part that turns "seconds" into
"minutes" on a weak shared line; the two lazy chunks are negligible. Decision D-g (leave `generic-trigger` out of the
headset precache) is supported by the numbers. The 53 seconds in the second row is the delay before controller models
appear for a class entering VR together on a 1 Mbit/s line if those models are neither precached nor preloaded.

(7) First visit with a service worker (inference, not measured): the page's own requests are not controlled by the
new worker (CL-10), and the precache then downloads its list during `install`. With today's unhashed file names the
bundle may travel twice. Worst case for a Quest-path-only precache: 613,203 B (page) + 1,053,605 B (precache) =
1.67 MB: 13 s at 1 Mbit/s for one headset, 200 s (3 min 20 s) at 1 Mbit/s shared by 15. With content-hashed names
the HTTP cache can serve the second copy within its ten minutes; whether Workbox reuses it was not checked. Either
way this happens once per headset per release, at preparation time.

(8) Other arithmetic in the report, checked: 100 GB / 20 MB = 5,000 downloads; 30 x 20 MB = 0.6 GB; 27 min / 150 min
= 18 % of a charge (on Meta's general "~2.5 hours", not a WebXR measurement); ArborXR 4 x 15 x 12 = USD 720;
ManageXR 10 x 15 x 12 = USD 1,800; 2,097,152 B = 2 MiB exactly. No error found.
