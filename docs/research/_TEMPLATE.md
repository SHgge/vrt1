<!-- Research report template. Copy to docs/research/R<n>-<slug>.md. Delete this comment block in the copy.
SOURCE RULES (non-negotiable):
1. Primary sources first (peer-reviewed reviews, textbooks, guidelines, official docs and specs, source code); blogs, forums and Wikipedia only as pointers.
2. Every claim has a URL and an access date. No uncited numbers - if a number has no source, move it to "Open questions / not found".
3. Mark every claim as measured (we or the source measured it), documented (stated by a primary source) or opinion.
4. Record the licence of every asset or reference image (texture, model, font, image) in the "Assets and licences" table before recommending it. Link reference images; do not download them unless the licence allows it and the owner agrees.
WRITE-AHEAD: create the file with all headings and the question list first and save it, then fill it in one question at a time, saving after each (sessions end without warning). Research agents never commit; the main session wip-commits drafts at its checkpoints.
LANGUAGE (D-003): reports are English. A Mongolian summary is written only when the owner asks for one.
METHOD (.claude/agents/realism-researcher.md): investigate -> fact-check in REFUTE mode -> recommend -> set Status.
-->    (hash = git log -1 --format=%h -- <that path>)
-->
# R<n> <title>   Status: draft|investigated|fact-checked|reviewed

Date: YYYY-MM-DD   Agent: <realism-researcher / session>   Fact-check: <agent, date>   Domain review: <agent, date>

## Summary

<At most 10 lines. What we now know, what to do about it, how sure we are.>

## Recommendations

Ranked, best first. Impact, cost and risk are H/M/L; confidence is H/M/L and must follow from the evidence.

| # | Recommendation | Impact | Cost | Risk | Confidence | Based on |
|---|---|---|---|---|---|---|
| 1 | | | | | | Q1, CL-01 |

## Decisions needed from the owner

- <Question, the options, and the recommended option. Write "None" if there are none.>

## Findings per question

### Q1 <question>

- Answer: <direct answer first>
- Evidence: <what the source says or what was measured>
- Source: <URL> (accessed YYYY-MM-DD)
- Claim type: measured | documented | opinion

### Q2 <question>

## Claims table

Every number or factual statement the recommendations depend on. The fact-checker fills in the last column.
Claim ids are `CL-01`, `CL-02`, ... A claim that the lesson will use becomes a row in `docs/content/FACTS.md` (owner: biomedical-content-expert).

| id | claim | source | fact-check verdict |
|---|---|---|---|
| CL-01 | | <URL> (YYYY-MM-DD) | Confirmed / Refuted / Unverifiable - note |

## Proposed experiments

| E-id | Hypothesis in one line | Budget | URL flag |
|---|---|---|---|
| E-xxx | | | |

(Experiments are proposed only; they run after the owner chooses - D-004. Template: `experiments/_TEMPLATE.md`.)

## Proposed backlog items

| Title | Owner | P | Gate |
|---|---|---|---|
| | <agent> | P0-P2 | none / user / device / research:Rn |

## Open questions / not found

- <What was searched for and not found, numbers without a source, contradictions between sources.>

## Assets and licences

| Asset | URL | Licence | Size / format | Intended use |
|---|---|---|---|---|
| | | CC0 / ... | | |

## Review notes (domain agent)

<Reviewer, date, verdict: accept / accept with changes / reject. What was changed as a result.>

## Appendix

<Long tables, raw measurements, extra links.>
