---
name: handoff
description: Create a compact, redacted continuation document so a fresh agent can resume the current work without replaying the conversation.
metadata:
  source_repo: mattpocock/skills
  source_revision: 6634aff3416b6cd9cc6ac825ab68349096ff35eb
  license: MIT
---

# Handoff

Use this skill only when explicitly invoked.

Write a Markdown handoff in the operating system's temporary directory, not the repository. Start with the creation time and warn that mutable state must be rechecked.

Capture the goal, current status, decisions and rationale, constraints, relevant paths or URLs, commands and results, unresolved questions, blockers, and the next concrete actions. Reference existing plans, specifications, diffs, and commits rather than duplicating them. Include suggested skills for the next session when useful.

Redact credentials, tokens, personal data, private content, and unnecessary machine paths. Report the resulting path. Do not change repository files or external systems.
