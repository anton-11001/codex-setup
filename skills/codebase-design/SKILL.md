---
name: codebase-design
description: Design or improve module boundaries, interfaces, seams, testability, and change locality without turning the task into a broad rewrite.
metadata:
  source_repo: mattpocock/skills
  source_revision: 6634aff3416b6cd9cc6ac825ab68349096ff35eb
  license: MIT
---

# Codebase Design

Design deep modules: substantial behavior behind a small, stable interface at a clean seam.

Inspect the existing ownership and call paths before proposing changes. Identify what callers need to know, which decisions belong behind the boundary, and where state or side effects cross it. Prefer designs that improve leverage for callers, locality for maintainers, and behavioral testability.

Compare alternatives by interface size, hidden complexity, coupling, migration cost, failure isolation, and compatibility. Use repository conventions over generic patterns. Do not introduce abstractions for hypothetical reuse or recommend a broad rewrite when a focused boundary change solves the problem.

Return the current boundary, the design pressure, the proposed interface and ownership, migration implications, tradeoffs, and how behavior will be verified.
