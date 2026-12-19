---
name: tdd
description: Build a feature or fix through behavioral red-green slices when the user requests test-first development or the workflow calls for it.
metadata:
  source_repo: mattpocock/skills
  source_revision: 6634aff3416b6cd9cc6ac825ab68349096ff35eb
  license: MIT
---

# Test-Driven Development

Choose an observable seam that represents the requested behavior. When the seam itself is a material design decision, use `$codebase-design` or confirm it before committing to the test shape.

Work in vertical slices: write one meaningful failing test, run it and confirm the intended failure, implement only enough behavior to pass, then repeat. Expected values must come from requirements, examples, or another independent source rather than recomputing the implementation.

Prefer tests through public interfaces. Avoid implementation-coupled assertions, tautologies, broad snapshots, timing dependence, and mocks that can behave unlike the real boundary. Read [references/testing.md](references/testing.md) for test placement and [references/mocking.md](references/mocking.md) when replacing a dependency.

Report the seam, red and green commands, observed results, coverage boundaries, and any refactoring deliberately left for later.
