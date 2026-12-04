---
name: resume-work
description: Cold-start resume protocol for VR Artery Lab. Use at the start of any session that has no conversation history (new Claude account, new conversation, after a quota cut-off or a compaction) and whenever the owner says "continue", "resume", "carry on", "where were we", "үргэлжлүүл", "үргэлжлүүлээрэй", "цааш нь", "цааш үргэлжлүүл", "ажлаа үргэлжлүүл", "хаана зогссон бэ". Rebuilds context from repo files and git, repairs STATE.md, resolves an interrupted step, gets the build green, reports in 5 lines, then keeps working.
allowed-tools: Bash(git branch --show-current:*), Bash(git status:*), Bash(git log:*), Bash(bash .claude/hooks/session-start.sh:*), Bash(true)
---

# /resume-work — pick the work up cold

All project state lives in repo files + git, never in a conversation. **Git is the truth.**
Main session only; a subagent reports to its caller instead of running this.

## Live facts (captured when this skill loaded)

An empty value or "(Bash completed with no output)" below means the command printed nothing.

Branch (nothing = detached HEAD, or cwd is outside the repo): !`git branch --show-current 2>/dev/null || true`

Uncommitted files (nothing = clean):

!`git status --short 2>/dev/null || true`

Last 8 commits:

!`git log --oneline -8 2>/dev/null || true`

SessionStart hook output (nothing = hook missing, or cwd is not the repo root — then run
`bash .claude/hooks/session-start.sh` by hand from the root):

!`bash .claude/hooks/session-start.sh </dev/null 2>/dev/null || true`

## Steps — in order, before any other edit

1. **Read** `docs/agent/STATE.md`, then every task file it names under `docs/agent/tasks/`
   (Intent, Steps, Evidence, Notes for the next agent). Re-read `AGENTS.md` "Hard rules" if not in context.
2. **Branch must be `dev`.** If on `main`: `git switch dev` (uncommitted changes travel along).
   If git refuses, or HEAD is detached or on any other branch, stop and ask the owner — never
   force (`-f`, `--discard-changes`), reset, clean or stash-drop. Never commit on `main`.
3. **Reconcile.** Compare STATE.md ("HEAD at update", "Uncommitted work expected", active step) and the
   task file's ticks against the live facts above. "HEAD at update" being exactly ONE commit behind
   HEAD is normal when that newest commit is the checkpoint that wrote STATE.md (the hook then says
   "STATE.md looks current"). A "STALE" line, further commits, unexpected dirty files or a committed
   but unticked step are disagreements: fix them first — tick the task file, rewrite STATE.md whole
   (one Write, <=60 lines) and tell the owner what was wrong.
4. **Interrupted marker.** If `.claude/state/interrupted` exists (the last session died mid-turn):
   - read it, then `git diff` and `git diff --staged`;
   - list snapshots with `git for-each-ref refs/wip`; view one with `git stash show -p <ref>`.
     View only — never apply or check one out blindly; the working tree normally already holds those
     changes. Untracked files are not in a snapshot (the marker lists them);
   - compare with the task file's Intent and decide for the half-done step:
     **finish** (diff is coherent: complete it, check, commit) or **park** (unclear: keep the diff,
     write exactly what is half-done into the task file's Notes; commit it as `wip(scope): ... [T-xxx]`
     only if the check is green). Never discard it without the owner's OK;
   - then delete the marker: `rm .claude/state/interrupted` (leave the `refs/wip/*` refs alone).
5. **Check.** `bash tools/check.sh`. Red = getting it green is the first job, before any new work.
   (Script missing? Source `tools/env.sh` (it puts Node on PATH) and run `npm run lint && npm run build`.)
6. **Dev server.** `bash tools/dev.sh status`; start it only if needed. Never restart one that is running.
7. **Report** to the owner in the language the owner writes in (Mongolian in Cyrillic, even when the owner
   types it in Latin letters), about 5 lines —
   where we are (phase, task, step) · what is uncommitted and why · what was reconciled or
   interrupted · check result · what you will do next.
8. **Continue without waiting.** Take the next unticked step; write its intent (files, approach,
   done-when) into the task file before editing; `/checkpoint` after each coherent step.
   Stop and ask instead only when the next step is behind a GATE of `MASTER_PROMPT.md` or the scope gate
   (AGENTS.md "Hard rules": implementing in `src/` what the owner has not chosen or approved, D-004), is listed under STATE.md
   "Waiting on user", or needs a push or a file deletion.
