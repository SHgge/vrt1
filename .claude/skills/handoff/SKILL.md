---
name: handoff
description: End-of-phase or end-of-day wrap-up for VR Artery Lab, so a fresh agent on another Claude account can take over from repo files alone. Use when a phase or task is finished, before presenting results and stopping, and when the owner says they are done for now or will switch accounts - "handoff", "hand over", "wrap up", "done for today", "хүлээлгэж өг", "ажлаа хүлээлгэн өг", "өнөөдөртөө боллоо", "өнөөдөр болъё", "дуусгая", "хураангуйл", "account солино". Everything in /checkpoint plus a journal entry, backlog sync, device checks, a clean git status and a short summary.
allowed-tools: Bash(git branch --show-current:*), Bash(git status:*), Bash(date:*), Bash(true)
---

# /handoff — wrap up so anyone can take over

Main session only. Do steps 1-7 first, then one full `/checkpoint` commits everything together.

Now: !`date '+%Y-%m-%d %H:%M %z' 2>/dev/null || true` | Journal month (YYYY-MM): !`date '+%Y-%m' 2>/dev/null || true` | Branch: !`git branch --show-current 2>/dev/null || true`

Uncommitted files (nothing or "(Bash completed with no output)" = clean):

!`git status --short 2>/dev/null || true`

## Steps

1. **Finish or park the current step.** No half-edited files. If a step cannot be finished,
   write exactly what remains under the task file's "Notes for the next agent".
2. **Task files.** Tick finished steps and replace every `commit: pending` with the real hash;
   set each active task's `Status:` (in-progress / blocked / review / done).
3. **Journal.** Append ONE entry at the bottom of `docs/agent/journal/<YYYY-MM>.md` (append-only:
   never edit old entries; for a new month, start the file with the header block copied from the
   previous month's file). <=10 lines, in the format that header defines:

   ```
   ## YYYY-MM-DD HH:MM — <title> [T-xxx]

   - Done: <what was finished, with commit hashes>
   - Decisions: <D-xxx ..., or none>
   - Next: <first thing the next session does>
   ```

   Account-agnostic: no account names, e-mails or "this conversation" — refer to commits, tasks, files.
4. **Decisions.** Anything the owner (not an agent) decided this session is appended to
   `docs/agent/DECISIONS.md` as the next `D-xxx`, in that file's entry format; never edit old entries.
5. **Backlog.** Sync `docs/agent/BACKLOG.md` statuses with reality (`done <hash>` for finished
   items; newly found items get an ID and a priority). Researched is not implemented.
   Do not reprioritise on your own; record a proposed re-ordering as a proposal and say so in the summary.
6. **Device checks.** For every change only the headset can verify (frame time, stereo depth, text
   legibility, haptics, grab feel) add the next `DC-xxx` row to the Queue table in
   `docs/agent/DEVICE_CHECKS.md`: URL, what to do, what to look for, what to report, Result `pending`.
   Never delete rows or overwrite results the owner reported.
7. **Gate summary.** If a phase of `MASTER_PROMPT.md` is complete, prepare its GATE presentation: about 10 lines -
   what exists, the evidence, what is unverified (device checks), and the decisions the owner must make.
8. **Checkpoint.** Run the whole `/checkpoint` protocol: STATE.md rewritten whole with an accurate
   "Next" and "Waiting on user", plus whether the dev server is still running and which background
   agents must be re-launched (they die with the session); full `bash tools/check.sh` (not
   `--quick`); specific-file `git add`; commit on `dev` as `docs(agent): handoff <what> [T-xxx]`.
9. **Clean tree.** `git status --short` must print nothing. Leftovers: commit them if they belong
   to a task; otherwise list them for the owner — never delete them and never `git add -A` blindly.
10. **Push** — ONLY if the owner explicitly asked for it in this session: `git push origin dev`.
    Never `main`. Otherwise just report how far `dev` is ahead and that nothing was pushed.
11. **Summary to the owner**, in the language the owner writes in, <=10 lines: what was done, check
    result, decisions needed (one question at a time), pending device checks, what comes next.
    At a GATE of `MASTER_PROMPT.md`: stop here and wait.
