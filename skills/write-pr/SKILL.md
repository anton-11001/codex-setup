---
name: write-pr
description: Draft or revise a pull request description from the actual diff, requirements, and executed verification without opening or updating the PR.
metadata:
  source_repo: mattpocock/skills
  source_revision: 6634aff3416b6cd9cc6ac825ab68349096ff35eb
  license: MIT
---

# Write Pull Request Description

Inspect the actual diff, commits, originating requirement, and verification evidence. Do not claim tests, screenshots, metrics, or behavior that were not observed.

Draft:

1. A concise outcome-oriented summary.
2. The problem and user impact.
3. The implementation approach and important tradeoffs.
4. Verification with exact executed commands and results.
5. Risk, blast radius, compatibility, migration, and rollback when relevant.
6. Screenshots or before/after evidence only when available and useful.

Match an existing PR template when present. Keep reviewer guidance proportional to the change. Drafting text does not authorize creating or updating a pull request, pushing a branch, or contacting reviewers.
