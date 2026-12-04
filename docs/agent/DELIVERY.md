# DELIVERY PLAN (prepared in Phase 0; nothing here has been executed)

Goal: students open the lesson by link or QR code in the Quest Browser, on a weak school network, and it has been live and
tested at least a week before the class. VR BioLab's deployment happened the night before the lesson with no credentials on the
Mac, a 404 on Pages and a domain that needed DNS - this plan exists so that does not happen again.

## What already exists in the repository

- `.github/workflows/deploy.yml`: on a push to `main` (or a manual run) it installs with `npm ci`, runs the lint, builds with
  `npm run build:prod` and publishes `dist/` to GitHub Pages. It has never run: there is no remote yet.
- The production build makes no request outside its own folder (controller models bundled, no CDN fonts or scripts), and all
  URLs are relative, so it works under a Pages sub-path such as `/VRArteryLab/`.
- `main` does not exist locally. Agents cannot create or push it (D-001, `guard-main.sh`).
- The release gate today is lint + production build only (`deploy.yml`). A wrong string or an external request is caught by
  `tools/shot.sh` and `tools/audit.sh` on the Mac, not by the workflow: run both on the production build before every
  release branch (backlog H-04).

## Status (2026-12-03)

Steps 1 and 2 are done by the owner: `https://github.com/SHgge/vrt1`, public (D-005). `origin` is added and fetched. The
repository was created with an initial commit, so `origin/main` exists (85c90c6, `README.md` only) with no history in common
with `dev`; Pages is already on (source unknown). Steps 3 and 4 are done too: with the owner's OK ("push hii") `dev` was pushed
at afe0c10 and `git ls-remote origin` shows `refs/heads/dev` at that commit; push access from this Mac works (keychain).
`main` on GitHub is untouched (85c90c6). Next: steps 5, 6, 6b.

Because `main` already exists, step 6 changes: the agent prepares `release/0-shell` from `dev` and merges `origin/main` into
it (`--allow-unrelated-histories`, keeping this project's `README.md`), so that the owner can open a pull request
`release/0-shell` -> `main` on github.com and merge it. The agent never pushes or merges `main` itself.

## What needs the owner (credentials or decisions)

| # | Action | Who | Why an agent cannot |
|---|---|---|---|
| 1 | Decide the repository: account, name (suggested `VRArteryLab`), public or private. A public repository is needed for free GitHub Pages on a personal account. | owner | decision (BACKLOG Q-03) |
| 2 | Create the empty repository on github.com (no README, no licence file). | owner | needs the GitHub login |
| 3 | Give this Mac push access: sign in once when `git push` asks in the VS Code terminal, or install the GitHub CLI and run `gh auth login`. There are no stored GitHub credentials and no `gh` on this Mac today. | owner | credentials |
| 4 | Say "push dev" - the agent then runs `git remote add origin <url>` and `git push -u origin dev` (backup of the work; deploys nothing). | owner OK, agent runs | any push needs the owner's OK |
| 5 | On github.com: Settings -> Pages -> Source = "GitHub Actions". | owner | repository settings |
| 6 | First release: the agent prepares `release/0-shell` from `dev` and pushes it; the owner creates `main` from it (github.com: branch selector -> type `main` -> "Create branch main from release/0-shell") and sets `main` as the default branch. Later releases: the owner merges `release/*` into `main`. | agent prepares, owner merges | `main` is owner-only |
| 6b | Protect `main` on github.com: Settings -> Branches -> Add rule for `main` -> "Require a pull request before merging" and no force pushes. The local hook `guard-main.sh` only stops Claude Code; this rule stops every tool and person. | owner | repository settings |
| 7 | Optional custom domain (for example a subdomain of octolearn.mn): one CNAME DNS record pointing to `<account>.github.io`, then the domain in Settings -> Pages. With a GitHub Actions deployment a `CNAME` file in the repository is ignored and not needed (GitHub Docs, research R7 CL-24): the domain is set only in Settings -> Pages; HTTPS for a new domain can take up to an hour. Default (BACKLOG Q-36): no custom domain - changing the address later empties every headset's cache. | owner + DNS admin | DNS access |

## After the first release (agent work)

- Verify the live URL: HTTP 200, the production bundle, a headless capture with `[SHOT_READY]` and no console errors, the same
  emulated-XR press check as on the dev build. Record it in the task file.
- QR code for the URL: generated locally as an SVG / PNG (no external service), placed in `docs/lesson/` and printed in the
  teacher guide; plus a short link. If a short-link service is used, the owner creates it (it is tied to an account); the plain
  `github.io` URL with a QR code is enough for class.
- Decide offline support after research track R7: a service worker that caches the build on first visit, so a headset that
  loaded the lesson once keeps working when the network drops.
- Device checks on the live URL, not only on the dev server (the certificate, the sub-path and compression differ).

## Class-day checklist (draft, completed in Phase 4)

Headsets charged and updated; lesson URL opened once on each headset on the school network before class (caches the build);
guardian boundary set for seated play; teacher screen casting tested; a spare headset; the pilot with 2-3 students done at
least one week earlier.
