---
name: implement-plan
description: Implement an explicitly approved plan while preserving its scope, acceptance criteria, and authorization boundaries.
metadata:
  source_repo: mattpocock/skills
  source_revision: 6634aff3416b6cd9cc6ac825ab68349096ff35eb
  license: MIT
---

# Implement Plan

Use this skill only when explicitly invoked with an approved plan or specification.

Before editing, identify the approved baseline, requirements, exclusions, assumptions, repository state, and required checks. Stop if a missing decision would materially change behavior. Inspect existing implementations and reuse established abstractions.

Implement the smallest complete change. Use `$tdd` when test-first vertical slices fit the work, and use `$code-review` after implementation and tests stabilize. A material deviation returns to planning; do not silently revise the baseline.

Report changed files, executed checks and exact results, deviations, residual risks, and blockers. Implementation does not authorize creating branches, commits, pushes, issues, pull requests, releases, deployments, or other external actions.
