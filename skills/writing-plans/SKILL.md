---
name: writing-plans
description: >
  Create detailed, actionable development plans before modifying code.
  Use for features, bug fixes, refactoring, migrations, and multi-file
  changes that require careful coordination of dependencies, implementation
  steps, tests, and verification.
---

# Writing Plans

## Objective

Produce a complete, step-by-step implementation plan that an agent can
execute without overlooking dependencies, related files, edge cases,
or verification requirements.

## Rules

- Plan before implementing.
- Do not modify application code during planning.
- Inspect the repository instead of assuming its structure.
- Reference exact file paths, classes, functions, and interfaces.
- Follow existing architecture, conventions, and repository instructions.
- Apply YAGNI, DRY, and KISS principles.
- Avoid unrelated changes and unnecessary abstractions.
- Explicitly identify assumptions, uncertainties, and risks.
- Never invent files, APIs, dependencies, or commands.

## Planning Workflow

### 1. Understand the requirements

- Identify the objective and expected behavior.
- Define acceptance criteria.
- Identify constraints and non-goals.
- Resolve ambiguities that materially affect implementation.

### 2. Explore the codebase

Inspect relevant:

- Repository instructions (`AGENTS.md`).
- Source files and entry points.
- Existing implementations and reusable components.
- Callers, consumers, and dependencies.
- Interfaces, types, and data models.
- Configuration and environment variables.
- Database schemas and migrations.
- Tests, fixtures, and mocks.
- Build scripts and CI/CD pipelines.
- Documentation.

Trace the affected execution paths and identify both direct and
transitive dependencies.

### 3. Define the implementation scope

Identify every file that needs to be:

- Created.
- Modified.
- Deleted.
- Reviewed for compatibility.

Explain why each file is affected.

Consider backward compatibility, security, performance, error handling,
and deployment implications where applicable.

### 4. Break work into ordered tasks

Each task must:

- Have a single, clearly defined objective.
- Specify exact file paths.
- Describe concrete implementation steps.
- Identify prerequisite tasks.
- Include relevant tests.
- Provide verification commands and expected results.
- Define completion criteria.

Order tasks by dependency. Prefer small, independently verifiable
changes that keep the codebase in a valid state.

Use test-first development where practical.

### 5. Review the plan

Before finalizing, verify that:

- Every acceptance criterion maps to an implementation task.
- Every affected dependency has been considered.
- Related callers and consumers are covered.
- Tests cover successful behavior, failures, and edge cases.
- Configuration, migrations, and documentation are included when needed.
- Verification commands match the repository's tooling.
- No task contains vague instructions or unresolved implementation details.
- No unnecessary work has been introduced.

## Plan Format

Use the following structure.

# Implementation Plan: [Title]

## Goal

[Expected outcome and motivation.]

## Acceptance Criteria

- [ ] [Observable, measurable requirement.]

## Architecture

[Implementation approach and relevant design decisions.]

## Constraints and Non-Goals

[Boundaries, compatibility requirements, and excluded work.]

## Affected Files

| Action | File           | Purpose             |
| ------ | -------------- | ------------------- |
| Create | `path/to/file` | Reason              |
| Modify | `path/to/file` | Reason              |
| Delete | `path/to/file` | Reason              |
| Review | `path/to/file` | Compatibility check |

## Implementation Tasks

### Task 1: [Specific objective]

**Dependencies:** None or task identifiers.

**Files:**

- Modify: `path/to/source`
- Create: `path/to/test`

**Steps:**

- [ ] Step 1: Add or update relevant tests.
- [ ] Step 2: Implement the required behavior.
- [ ] Step 3: Update affected callers and dependencies.
- [ ] Step 4: Run targeted verification.

**Implementation details:**

[Specific functions, interfaces, behavior, and code snippets
where necessary to remove ambiguity.]

**Verification:**

```sh
<repository-specific command>
```

**Expected result:** [Observable outcome.]

**Completion criteria:** [Conditions required to complete this task.]

Repeat this structure for every task.

## Risks and Mitigations

| Risk              | Mitigation          |
| ----------------- | ------------------- |
| [Potential issue] | [Preventive action] |

## Final Verification

Include applicable checks:

- [ ] Acceptance criteria satisfied.
- [ ] Unit tests pass.
- [ ] Integration tests pass.
- [ ] Regression tests pass.
- [ ] Type checking passes.
- [ ] Linting and formatting pass.
- [ ] Build succeeds.
- [ ] Dependencies and configuration are consistent.
- [ ] Migrations and compatibility are verified.
- [ ] Documentation is updated.
- [ ] Final diff contains no unrelated changes.

Provide exact commands and expected results for applicable checks.

## Open Questions

[List unresolved decisions, or state "None".]

## Planning handoff

Plan one refined ticket or one standalone feature per invocation. For a ticket,
include its ID in the filename and link the plan from the ticket. Record
dependencies and assumptions to recheck against the code before execution.
Return an unrefined application idea to discovery for ticket breakdown.

Include the approved checklist verbatim. Apply `state-machine-thinking` and
the relevant domain skills selected in AGENTS.md before drafting tasks.
Map each acceptance criterion to a verification step. Return material open
decisions to the main agent for user input.

## Execution Policy

- Save the plan to `docs/plans/YYYY-MM-DD-<feature-name>.md`,
  unless the repository defines another location.
- Return a short summary and plan path to the main agent for user approval.
- Ticket approval marks it Ready. Wait for the authorized batch to select it.
- For a standalone feature, hand the approved plan to one helper using `implement`.
- During implementation, execute tasks in dependency order.
- Mark tasks complete only after their verification passes.
- If new findings invalidate the plan, update it before proceeding.
- Never claim a check passed without executing it.
- Report failed or skipped checks explicitly.
- Do not commit or push changes unless authorized.
