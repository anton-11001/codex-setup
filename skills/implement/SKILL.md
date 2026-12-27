---
name: implement
description: >
  Execute an existing, approved implementation plan step by step.
  Use when requirements are agreed upon and documented, and the
  task requires implementation, testing, verification, and
  reporting of completed and remaining work.
---

# Implement

## Objective

Transform an approved implementation plan into working, tested
code while preserving the intended scope, architecture, and
acceptance criteria.

## Rules

- Follow the approved implementation plan.
- Execute tasks in dependency order.
- Follow repository instructions and existing conventions.
- Apply YAGNI, DRY, and KISS principles.
- Keep changes focused and minimal.
- Preserve existing functionality and unrelated user changes.
- Verify each task before marking it complete.
- Never claim a check passed without executing it.
- Never silently skip tasks or verification steps.
- Do not commit or push changes unless authorized.

## Implementation Workflow

### 1. Load and validate the plan

- Read the complete implementation plan.
- Read applicable repository instructions (`AGENTS.md`).
- Identify acceptance criteria, constraints, and non-goals.
- Inspect referenced files and dependencies.
- Check the current Git working tree.
- Verify that the plan matches the current codebase.
- Identify completed, pending, and blocked tasks.

If no implementation plan exists, request one or use the
`writing-plans` skill before proceeding.

If the plan contains material inconsistencies or unresolved
requirements, resolve them before implementation.

### 2. Establish a baseline

Before modifying code:

- Identify relevant build and verification commands.
- Run applicable existing tests and checks.
- Record pre-existing failures.
- Identify environmental or dependency issues.

Distinguish existing problems from implementation regressions.

### 3. Execute tasks sequentially

For each task in the plan:

1. Read the task requirements and completion criteria.
2. Confirm prerequisite tasks are complete.
3. Inspect the affected files and their dependencies.
4. Add or update tests where applicable.
5. Implement the smallest change that satisfies the requirements.
6. Update related callers, interfaces, configuration, and documentation.
7. Run task-specific verification commands.
8. Fix failures introduced by the changes.
9. Review the resulting diff.
10. Mark the task complete only when its completion criteria are met.

Prefer test-first development where practical.

Do not proceed to dependent tasks while their prerequisites
remain incomplete.

### 4. Handle deviations and blockers

If implementation reveals that the plan is incomplete or outdated:

- Identify the discrepancy and its cause.
- Evaluate the impact on requirements and subsequent tasks.
- Update the plan for minor, scope-preserving adjustments.
- Request approval for material changes to scope, architecture,
  requirements, or public contracts.
- Document the deviation and its rationale.

If a task is blocked:

- Record the blocker.
- Identify affected dependent tasks.
- Continue independent tasks where safe.
- Do not introduce speculative workarounds or disable checks
  merely to make verification pass.

### 5. Perform final verification

After implementation, run all applicable repository checks:

- Unit tests.
- Integration tests.
- Regression tests.
- End-to-end tests.
- Type checking.
- Linting.
- Formatting checks.
- Build verification.
- Migration and compatibility checks.

Use the repository's actual tooling and commands.

Verify that:

- Every acceptance criterion is satisfied.
- All required implementation tasks are complete.
- Related callers and dependencies remain consistent.
- Error handling and edge cases are covered.
- No unintended regressions were introduced.
- Configuration and documentation are up to date.

### 6. Review the final changes

Inspect the complete Git diff for:

- Correctness.
- Missing implementation details.
- Unnecessary complexity.
- Unrelated changes.
- Security vulnerabilities.
- Performance regressions.
- Breaking changes.
- Missing tests.
- Debugging code and temporary artifacts.
- Accidentally exposed secrets.

Fix identified issues and rerun affected checks.

### 7. Update the implementation plan

Maintain the plan as the source of truth for execution progress.

- Mark verified tasks as complete.
- Leave incomplete tasks unchecked.
- Document blocked and deferred tasks.
- Record deviations from the original plan.
- Record verification results.
- Document remaining work.

Never mark incomplete or unverified work as complete.

## Final Report Format

### Status

COMPLETE | PARTIAL | BLOCKED

### Summary

[Brief description of implemented changes.]

### Completed Tasks

- [x] [Completed and verified task.]

### Changed Files

| File           | Change                 |
| -------------- | ---------------------- |
| `path/to/file` | Description of changes |

### Verification Results

| Check      | Command     | Result                |
| ---------- | ----------- | --------------------- |
| Unit tests | `<command>` | PASS / FAIL / SKIPPED |
| Type check | `<command>` | PASS / FAIL / SKIPPED |
| Build      | `<command>` | PASS / FAIL / SKIPPED |

Include reasons for failed or skipped checks.

### Deviations from Plan

[Changes to the original plan and their rationale, or "None".]

### Remaining Work

- [ ] [Incomplete, blocked, or deferred task.]

State "None" if all work is complete.

### Known Issues

[Unresolved issues, pre-existing failures, or limitations.]

## Completion Criteria

Implementation is complete only when:

- All required plan tasks are implemented.
- All acceptance criteria are satisfied.
- All required verification checks pass.
- The final diff has been reviewed.
- The implementation plan reflects the actual execution status.
- No unresolved blockers remain.

Otherwise, report the implementation as PARTIAL or BLOCKED.

## Execution Policy

- Continue autonomously through approved implementation tasks.
- Do not request confirmation for routine implementation decisions.
- Stop when a material decision requires user approval.
- Do not expand the scope without authorization.
- Do not suppress failures or weaken tests to achieve passing checks.
- Report actual results, not intended outcomes.
