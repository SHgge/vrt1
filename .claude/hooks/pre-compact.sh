#!/bin/bash
# PreCompact hook: stdout is used as extra instructions for the compaction summary.
cat <<'EOF' 2>/dev/null
VR Artery Lab compaction rules. Preserve VERBATIM in the summary: every active task ID (T-xxx), its file under docs/agent/tasks/ and the current step number.
Also keep: every file with uncommitted edits (and what was changed in it), and every pending user decision or unanswered question.
Also keep: the next three actions, in order.
Rules that must survive: all work happens on the dev branch (never commit on or push to main); project state lives in docs/agent/STATE.md, so re-read it and run git status right after compaction.
EOF
exit 0
