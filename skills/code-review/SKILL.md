---
name: code-review
description: Independently review implemented changes against an approved plan and repository standards. Use after implementation or when the user explicitly asks to review a branch or working tree.
metadata:
  short-description: Review changes against the plan
---

# Code Review

Delegate one independent review to the `reviewer` sub-agent. The implementer must not review its own work.

## Prepare

- Resolve a fixed comparison point: use the implementation record when available, otherwise the user-supplied ref or the merge base with the default branch.
- Include committed, uncommitted, and untracked implementation changes in the review scope.
- Provide the reviewer with the approved implementation plan and version, applicable repository instructions, diff commands, acceptance criteria, and verification evidence.
- If no approved plan exists, state that limitation and use the user's request as the specification.

## Review

Ask the `reviewer` to find correctness defects, missing requirements, scope creep, security or compatibility regressions, unnecessary complexity, and missing tests. Findings must cite concrete files and explain user impact. Style-only preferences are not findings.

The reviewer remains read-only. The main agent assesses each finding, sends confirmed in-scope fixes back to the original implementation agent, reruns the affected verification, and requests another independent review. Scope-expanding fixes require user approval.

## Completion

Report findings first by severity. When no findings remain, state the reviewed range, plan version, verification evidence, and residual risks. Review completion does not authorize commits, pushes, deployment, or publication.
