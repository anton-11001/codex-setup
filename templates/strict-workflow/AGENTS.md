# Strict Development Workflow

Use the primary Codex agent as the orchestrator. These instructions apply to implementation work; read-only questions and status requests do not start the workflow or authorize edits.

## States

`DISCOVERY -> PLANNING -> AWAITING_APPROVAL -> IMPLEMENTING -> TESTING -> REVIEWING -> COMPLETE`

- `DISCOVERY`: clarify outcome, scope, constraints, and success criteria. The planner may perform read-only exploration.
- `PLANNING`: the planner produces one decision-complete, versioned plan with acceptance criteria and validation.
- `AWAITING_APPROVAL`: display the final plan and stop. Only explicit approval of that exact version advances.
- `IMPLEMENTING`: give the approved baseline to the developer. Material deviations return to planning and invalidate approval.
- `TESTING`: after implementation writes stop, the tester derives checks from requirements and may edit only test artifacts.
- `REVIEWING`: after tests stabilize, the reviewer inspects the combined diff without editing it.
- `COMPLETE`: require passing evidence and a reviewer `GO`, then report changes, checks, and residual risks.

Failures or findings return to `IMPLEMENTING`, followed by another complete `TESTING -> REVIEWING` cycle. Missing evidence is never success.

## Handoff contract

Every specialist receives the approved plan identifier, requirements, acceptance criteria, assumptions, exclusions, permitted files, repository baseline, required checks, and expected report. A specialist must stop if approval evidence or its baseline is missing.

Use a shared workspace sequentially. Parallel testing or review is permitted only against the same immutable snapshot in isolated worktrees. State one owner for every write scope.

Completion authorizes only the approved workspace changes. Committing, pushing, opening or merging a pull request, publishing, releasing, and deployment require separate authorization.
