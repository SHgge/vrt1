---
name: experiment
description: Scaffold and run a realism experiment for VR Artery Lab - an A/B test of one visual, rendering, simulation or interaction change, recorded as a docs/research/experiments/E-xxx-slug.md file with before/after screenshots, audit metrics, a desktop verdict and an on-headset check. Use when the owner or a research report wants to try, prototype or compare a change - "experiment", "A/B test", "before/after", "туршилт", "туршилт хий", "туршиж үз", "туршаад үз", "харьцуулж үз", "өмнө ба дараа" - for example tone mapping, haze, a cell shader or an instancing strategy. Not for ordinary bug fixes or backlog implementation.
argument-hint: "[slug or one-line idea]"
allowed-tools: Bash(ls:*), Bash(true)
---

# /experiment — one change, measured before and after

Idea from the caller (if empty, take it from the owner's request or the cited research report): $ARGUMENTS

Existing files in docs/research/experiments (nothing or "(Bash completed with no output)" = none,
or cwd is not the repo root):

!`ls docs/research/experiments 2>/dev/null || true`

**Scope gate.** Writing the proposal (steps 1-2) is documentation and always allowed.
Running it (steps 3-9; step 5 changes `src/` behaviour) needs the owner's go-ahead for this
experiment (AGENTS.md "Hard rules"; DECISIONS D-004: experiments are proposed, not run, until
chosen). No go-ahead: stop after step 2 with Status `proposed`, list it under STATE.md
"Waiting on user", and `/checkpoint`.

## Steps

1. **Scaffold.** Number = highest existing `E-<nnn>` + 1, three digits (first is `E-001`);
   slug = lowercase-kebab, <=4 words.
   `cp docs/research/experiments/_TEMPLATE.md docs/research/experiments/E-<nnn>-<slug>.md`
   Delete the template's comment block, keep its headings. Template missing? Use: Hypothesis ·
   Change · Method · Before · After · Desktop verdict · Device check · Verdict + decision.
2. **Fill in** the header line (Status `proposed`, owner agent, source report or backlog ID, date),
   Hypothesis (one falsifiable sentence with a measurable criterion and a cost budget), Change
   (exact setting, the URL flag, files touched) and Method (views, audit metrics, what counts as
   better or worse — decided before looking at results). Point a task file
   and STATE.md at it (write-ahead), then `/checkpoint`.
3. **Tools** (after the go-ahead; set Status `running`). Read the usage header of `tools/shot.sh` and
   `tools/audit.sh`
   before running it. `bash tools/dev.sh status`; start the dev server only if it is down, never
   restart a running one.
4. **Before** (flag OFF). `bash tools/shot.sh <view|set:...>` and `bash tools/audit.sh`. Record
   image paths, key numbers (draw calls, triangles, failing checks) and the commit hash in the
   E-file. `.shots/` is gitignored — publish evidence worth keeping to `docs/research/evidence/`
   (the script's `--publish` option).
5. **Change behind a URL flag** `?<flag>=<value>` (e.g. `?tone=agx`; reuse an existing parameter or
   settings module if there is one), read via `URLSearchParams`. Without the parameter the app
   must behave and render exactly as before (default OFF); dev-only code lives in `src/dev/`.
   Smallest possible diff, no unrelated refactor. The owning agent edits, `qa-verifier` and the
   domain gate review, the main session commits. `bash tools/check.sh` must be green.
6. **After** (flag ON). Same views and parameters plus the flag (`bash tools/shot.sh <view> <flag>=<value>`),
   same metrics. Re-shoot one view with the flag OFF to prove the default is unchanged.
7. **Desktop verdict.** Against the hypothesis: better / same / worse, metric deltas versus budget,
   artefacts seen. State what headless desktop cannot tell: real Quest frame time, stereo depth,
   text legibility, haptics, grab feel.
8. **Device check.** Add the next `DC-xxx` row to the Queue table in `docs/agent/DEVICE_CHECKS.md`
   (URL A without and URL B with the flag, what to do, what to look for, what to report, Result
   `pending`) and write that ID into the E-file's "Device check". Set Status `awaiting-device`;
   the verdict stays open until the owner reports from the headset.
9. **Wrap up.** `/checkpoint` (E-file, evidence, flagged code: `feat(exp): ... [T-xxx]`). Tell the
   owner the E-id, the desktop verdict, both URLs (`https://localhost:8081/` vs
   `https://localhost:8081/?<flag>=<value>`) and the device check to run. Making the change the default
   is a separate backlog decision for the owner — never flip the default inside an experiment.
