<!-- WRITE-AHEAD RULE: sessions end without warning. Fill in "Intent" BEFORE the first edit and point STATE.md at this file. -->
<!-- Tick each step IMMEDIATELY after doing it and note the commit hash; an unticked step means "assume not done, verify with git". -->
<!-- Copy this file to T-xxx-<slug>.md (next free number). Delete these three comment lines in the copy. -->
# T-xxx <title>

Status: todo|in-progress|blocked|review|done   Owner: <agent>   Priority: P0-P2   Gate: none|user|device|phase:N

## Goal / acceptance criteria

<What must be true when this is done. Backlog ID(s) if any. Each criterion must be checkable by a command, an audit number or a screenshot.>

## Intent (write BEFORE editing)

- Files to touch: <paths>
- Approach: <2-5 lines>
- Done when: <checks that must pass, e.g. `bash tools/check.sh` green, audit metric X <= Y>

## Steps

- [ ] 1 <step> — commit: <hash>
- [ ] 2 <step> — commit: <hash>

## Evidence

<Shots (`.shots/...` or `docs/research/evidence/...`), audit numbers before -> after, check results, device-check IDs (DC-xxx).>

## Notes for the next agent

<Dead ends, surprises, things that look wrong but are intentional, what to do first if this is found half done.>
