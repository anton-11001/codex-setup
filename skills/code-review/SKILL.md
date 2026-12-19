---
name: code-review
description: Review a diff, commit, or branch for specification fidelity, correctness, security, compatibility, maintainability, and meaningful test gaps.
metadata:
  source_repo: mattpocock/skills
  source_revision: 6634aff3416b6cd9cc6ac825ab68349096ff35eb
  license: MIT
---

# Code Review

Establish the comparison target. Use a user-supplied ref when given; otherwise review current staged, unstaged, and untracked changes. If the worktree is clean and the branch is ahead, use the merge-base with the repository's default branch.

Review along two distinct axes:

- **Requirements and correctness:** missing, partial, incorrect, unsafe, or unrequested behavior relative to the available specification or request.
- **Engineering quality:** concrete security, compatibility, data-integrity, concurrency, error-handling, maintainability, and regression-test risks introduced by the change.

Read surrounding code and repository standards. Do not report tooling-enforced style, generic cleanup, or pre-existing issues unless the change makes them materially worse.

Return findings first, ordered by severity. Each finding needs a file and line, failure scenario, impact, evidence, and smallest credible correction. Keep the two axes labeled, state the reviewed scope and verification gaps, and explicitly say when no actionable finding is found. Do not implement fixes unless separately requested.
