---
name: checkpoint
description: Quick save (under one minute) for VR Artery Lab. Use after every coherent step, before any long or risky operation, when about 20 minutes or 5 files of uncommitted work have built up, and when the owner says "checkpoint", "save", "save progress", "commit this", "хадгал", "хадгалаарай", "хадгалчих", "түр хадгал", "commit хий". Ticks the step in the active task file, rewrites docs/agent/STATE.md, runs tools/check.sh and commits on dev. Sessions end without warning, so run it often.
argument-hint: "[optional commit message]"
allowed-tools: Bash(git branch --show-current:*), Bash(git status:*), Bash(git rev-parse:*), Bash(date:*), Bash(true)
---

# /checkpoint — quick save, under one minute

Main session only (subagents never commit and never edit STATE.md — they report back instead).
If an argument was passed (shown as ARGUMENTS at the end), use it as the commit message.

Now: !`date '+%Y-%m-%d %H:%M %z' 2>/dev/null || true` | Branch: !`git branch --show-current 2>/dev/null || true` | HEAD: !`git rev-parse --short HEAD 2>/dev/null || true`

Uncommitted files (nothing or "(Bash completed with no output)" = clean):

!`git status --short 2>/dev/null || true`

## Steps

1. **Branch.** Must be `dev`. On `main`: do not commit; `git switch dev` first (changes travel along).
   If git refuses, or the branch above is empty (detached HEAD) or anything else: stop and ask the
   owner — never force (`-f`, `--discard-changes`), reset or stash.
2. **Task file** (`docs/agent/tasks/T-xxx-*.md`, the one STATE.md names):
   - tick the finished step: `- [x] N <step> — commit: pending`;
   - replace the previous step's `pending` with its hash from `git log --oneline` (never amend for it);
   - add one Evidence line (screenshot path, measurement; the check result once step 4 has run) and
     anything a cold agent must know under "Notes for the next agent";
   - if the next step is known, write its intent now (files, approach, done-when).
3. **STATE.md** — rewrite the whole file in one Write (never patch), <=60 lines. "HEAD at update" =
   the HEAD shown above (one commit before this checkpoint's own; `session-start.sh` expects that):

   ```
   # STATE (overwrite whole file; <=60 lines)

   Updated: <date time tz> | HEAD at update: <short hash> | Branch: dev

   ## Now
   Phase: <phase, pointer into docs/agent/PLAN.md>
   Active tasks: T-xxx -> docs/agent/tasks/T-xxx-<slug>.md (step N)
   Delegated/background: <running agents/workflows and their files, or none>

   ## Uncommitted work expected
   <"None after this commit", or each file + why>

   ## Next (ordered)
   1. ...

   ## Waiting on user
   <open questions/decisions, or "Nothing right now.">

   ## Do not
   - <active prohibitions: scope gate, main, push, ...>
   ```

   An optional short `## Environment notes` section may follow (dev server, tool quirks).
4. **Check.** `bash tools/check.sh` — or `bash tools/check.sh --quick` if only docs changed.
   Red: fix it. If that takes more than a few minutes, commit only the task file + STATE.md
   describing the red state, so the next agent starts informed; never commit a broken build silently.
5. **Stage specific files**: `git add <path> <path> ...` for what this step produced.
   Never `git add -A` / `git add .` blindly when unrelated untracked files exist — leave those
   untracked and list them under "Uncommitted work expected". Never stage secrets,
   `.claude/state/`, `.shots/` or `.claude/settings.local.json`.
6. **Commit on `dev`**: `type(scope): message [T-xxx]` (feat, fix, perf, refactor, docs, chore, test, wip).
   End the commit message with the Co-Authored-By trailer this session was told to use
   (do not invent one). Never commit on `main`. No push.
7. **Verify**: `git log --oneline -1` and `git status --short` (only the leftovers STATE.md lists).
   Tell the owner in one line (hash + what is saved), then keep working.
