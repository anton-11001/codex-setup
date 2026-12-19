---
name: task-breakdown
description: Convert an approved plan or specification into dependency-aware, independently verifiable implementation tasks.
metadata:
  source_repo: mattpocock/skills
  source_revision: 6634aff3416b6cd9cc6ac825ab68349096ff35eb
  license: MIT
---

# Task Breakdown

Use this skill only when explicitly invoked and only after the source plan or specification is stable.

Divide work into vertical slices that produce observable progress and can be verified independently. Each task must state its outcome, inputs, affected boundary, dependencies, acceptance evidence, and relevant checks. Represent blocking relationships explicitly and avoid artificial ordering between independent tasks.

Treat wide mechanical migrations as expand-migrate-contract sequences when individual slices cannot remain compatible. Separate optional improvements from requirements.

Follow an existing task-document convention; otherwise write one dependency-ordered document at `docs/tasks/<source-slug>.md`. Do not create external issues, branches, commits, or pull requests without separate authorization.
