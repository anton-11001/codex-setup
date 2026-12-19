---
name: write-spec
description: Synthesize an agreed conversation and verified repository context into a decision-complete local implementation specification.
metadata:
  source_repo: mattpocock/skills
  source_revision: 6634aff3416b6cd9cc6ac825ab68349096ff35eb
  license: MIT
---

# Write Specification

Use this skill only when explicitly invoked. It synthesizes decisions already reached; it does not silently invent product requirements.

Confirm the conversation and repository evidence are sufficient to state the goal, audience, scope, exclusions, current behavior, selected approach, interfaces or data flow, failure handling, compatibility, acceptance criteria, and validation. Ask only for unresolved decisions that materially change the result.

Follow an existing specification convention when the repository has one. Otherwise write `docs/specs/<descriptive-slug>.md`. Preflight the destination and preserve an existing file unless the user asked to revise it.

The output must distinguish verified facts, user decisions, and assumptions. It must not publish an issue, create a branch, commit, or contact an external system unless separately requested.
