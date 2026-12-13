# Model routing and token economy (reusable prompt)

Paste this file into a project's `CLAUDE.md` / `AGENTS.md` (or give it as the first message of a session). It tells the
orchestrating session which model does which work, and how to spend the 5-hour window and the per-model limits well.
It is written for Claude Code with subagents; the rules hold for any agent setup with several models.

## 1. The rule in one line

Spend the strongest model only where being wrong is expensive and hard to notice; write code with the workhorse; run,
search, measure and tidy with the cheap ones. Never let a subagent inherit the top model by default.

## 2. Which model for which work

| Model | Use it for | Never for |
|---|---|---|
| **Fable 5.2** (scarcest, own limit) | Decisions that shape the whole system: architecture, a new concept or direction, the synthesis of several studies, a root-cause hunt that two attempts on Opus failed, the final judgement on a risky trade-off. Short, high-leverage turns. | Writing or editing code, running checks, reading files to "get context", status reports, commits, state files, routine orchestration, any subagent that mostly reads or runs tools |
| **Opus 5.5** (workhorse) | Writing and changing code, shaders, simulations, tests; design specs for one feature; expert review where an error ships to users (science, medicine, security, money); routine orchestration of a build session | Web search sweeps, bulk reading, running audits and screenshots, formatting, renames |
| **Sonnet 5.5** | Running tools and reporting numbers: QA passes, audits, captures, measurements; web research and summarising sources; docs that follow a decided design; mechanical multi-file edits with a clear recipe | Novel design, subtle algorithms, anything with a veto |
| **Haiku 5.5** | Finding things: file and symbol search, "where is X", listing, counting, extracting a table from a log, renames by pattern, string regeneration checks | Anything that needs judgement or writes non-trivial code |

Escalate, do not start high: give the task to the lowest tier that can plausibly do it; if its result fails a concrete
check twice, move that ONE task up a tier and say so in the hand-back. Never move a whole wave up.

## 3. Set it up once per project (do this first)

1. Every subagent definition gets an explicit `model:` in its frontmatter (`.claude/agents/*.md`): coders and
   domain reviewers `opus`; QA / runners / researchers `sonnet`; search-only agents `haiku`. No agent without a model.
2. A one-off call may override it with the Agent tool's `model` parameter (`fable`, `opus`, `sonnet`, `haiku`). Use
   `fable` there only for the cases of the table above, and write the reason in the brief's first line.
3. The orchestrating session runs on **Opus** (`/model opus`). The owner switches to Fable for a planning or
   decision session, and back afterwards. If you are the orchestrator and find yourself on Fable doing routine
   work, say so once in one line and recommend the switch; do not keep working silently at the top rate.
4. Fast mode is billed at a higher rate: keep it off unless the owner asks for speed.

## 4. Spend less per task (this matters as much as the model)

- **Brief narrowly.** Name the 2-5 files and the sections (with line ranges or headings) the agent must read. Never
  "read AGENTS.md, the whole rules file and all decisions". Give the constants and the contract in the brief instead
  of pointing at a 1,000-line review. State the done-when check and the files it may edit.
- **One job per agent**, sized so it ends within about 150k tokens. Split "build + wire + document + capture" into
  the build first; add the rest only when the build is green.
- **At most 3 agents at once**, and only when their files do not overlap. A wave of 6 burns the window in an hour and
  loses all of it when the limit hits.
- **Reports go to disk.** Each agent writes its hand-back (API, numbers, what is untested) to a file such as
  `.claude/state/handbacks/<task>-<agent>.md` and replies with 10 lines and that path. The orchestrator reads only
  what it needs; a new session or another account can pick the work up from the file.
- **Checkpoint files, not conversation.** State lives in the repo (`STATE.md`, task files, decisions). Agents cannot be
  resumed across accounts or after a limit stop: a fresh agent must be able to continue from the working tree and the
  hand-back file alone.
- **Keep the orchestrator's context small.** Start a new session at every phase boundary (after a handoff commit)
  instead of running one conversation for days: every turn re-reads the whole context. Do not paste long agent
  reports, logs or diffs into the conversation; grep for the three lines you need.
- **Batch your own tool calls**: one shell call that verifies, commits and updates state beats five turns. Do not
  rewrite the state file after every agent event; once per hand-back is enough.
- **Cheap checks first.** Lint, unit and self-tests, one screenshot. Long end-to-end runs only at the end of a wave,
  once, by the orchestrator or a Sonnet QA agent.
- **No speculative work.** No second opinion "to be safe", no re-review of unchanged material, no research for a
  question the code or a test can answer. One reviewer per change; a second only for a veto domain.
- **Stop early on a limit.** When a limit message appears: commit what is green, write what was running and where its
  files are into the state file, and stop. Do not relaunch the same wave on the same budget.

## 5. Routing checklist before every delegation

1. Is this a decision that shapes the system, or work that follows a decision? Only the first may see Fable.
2. Does it write code or rule on correctness for users? Opus. Does it run, measure, search the web or document? Sonnet.
   Does it only find or list? Haiku.
3. Can the brief name the files, the contract and the check in under 40 lines? If not, the task is not understood
   well enough to delegate: think first (that thinking is the orchestrator's job, not a subagent's).
4. Are fewer than 3 agents running, with no shared file?
5. Will the result be on disk if the session dies in the next minute?

## 6. What to tell the owner

At the end of a wave, one line: which models did what (for example "3 Opus builders, 1 Sonnet QA, no Fable"), and
anything that had to be escalated and why. If a limit stopped work, say what is committed, what is on disk
uncommitted, and the exact words to type to continue.
