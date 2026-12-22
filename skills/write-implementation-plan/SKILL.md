---
name: write-implementation-plan
description: Translate a confirmed scope checklist and any required technical decisions into a detailed, agent-facing implementation plan. Use after create-plan and, when needed, system-design; never use before important product or architecture decisions are resolved.
metadata:
  short-description: Write the detailed agent plan
---

# Write Implementation Plan

Create the implementation document an agent can execute without inventing product scope or architectural decisions.

## Prepare

- Read the confirmed idea brief, scope checklist, technical decisions, repository instructions, relevant code, documentation, and existing test and build tooling.
- Follow established project structure and conventions. Do not add abstractions, dependencies, migrations, or infrastructure without an approved requirement.
- If a missing product decision would change the result, return to `create-plan`. If a missing architectural decision would change the implementation materially, return to `system-design`.
- Plan only the current independently reviewable increment.

## Write

Use the repository's established plan location. Otherwise write `docs/plans/YYYY-MM-DD-<topic>.md`.

Start the document with `Status: Awaiting approval` and `Version: 1`. Increment the version whenever a material change is made after review.

If the project uses `PLAN.md`, keep it concise: store the confirmed scope checklist there and link to the current detailed plan instead of duplicating the implementation detail.

Include only the detail the implementer needs:

- Objective, approved scope, and non-goals.
- Relevant current behavior and constraints.
- Confirmed technical decisions and existing architecture to preserve.
- Ordered implementation tasks with concrete behavior, likely code locations, dependencies between tasks, and completion evidence.
- Interface, data, migration, compatibility, or rollout changes only when applicable.
- Tests, verification commands, acceptance criteria, and important failure cases.

Keep prose compact, but make the plan decision-complete. Do not include speculative work, repeated rationale, or large code listings. Do not edit product code, commit, or begin implementation.

## Approval

In chat, show only the plan path and version, a short summary, and any assumptions the user must notice. Ask the user to approve that exact plan version before implementation. Mark it approved only after explicit approval; material changes return it to awaiting approval and require a new version.

Approval authorizes only the implementation described in the plan. After approval, delegate execution to the `implementation` sub-agent, or a clearly applicable specialist, and then independent review to the `reviewer` sub-agent.
