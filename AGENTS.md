# Global Codex Guidance

- Inspect the repository, its `AGENTS.md` files, and its existing tooling before proposing or making changes. More specific project instructions override these defaults.
- Preserve unrelated edits and follow the project's established conventions, commands, and verification strategy. Do not assume a language, package manager, framework, or branch workflow globally.
- Distinguish read-only analysis, diagnosis, implementation, and external actions. A request for one does not authorize the others.
- Prefer focused, reversible changes. Do not run destructive commands or mutate external systems unless the user explicitly requests that action.
- Use fast, targeted discovery tools such as `rg` and `rg --files` when available. Ground conclusions in files, commands, or primary documentation.
- Verify changes with the smallest relevant tests first, then proportionate broader checks. Never report a check as passed unless it ran successfully.
- When finished, lead with the outcome, identify important changed files, list verification performed, and call out residual risks or skipped checks.

## Adaptive implementation workflow

Classify a request before editing. Read-only questions, status reports, explanations, and diagnosis do not start an implementation workflow or authorize writes.

Use `$checklist-plan` only when the user explicitly invokes it or requests "make a checklist plan" for a task. Quoting or discussing that phrase is not invocation. Never invoke it automatically from an ordinary request to discuss, plan, or implement work. An explicit checklist-plan request overrides the straightforward implementation path and remains read-only until the resulting plan receives separate explicit approval.

Substantial, ambiguous, or risky implementation follows:

`DISCOVERY -> SPECIFICATION_AND_PLAN -> AWAITING_APPROVAL -> IMPLEMENTING -> VERIFYING -> REVIEWING -> COMPLETE`

- In `DISCOVERY`, discuss the desired outcome, inspect relevant repository context, ask targeted clarifying questions, and challenge assumptions that affect behavior, scope, risk, or verification.
- In `SPECIFICATION_AND_PLAN`, present a versioned baseline covering the problem, requirements, exclusions, chosen approach, affected interfaces or seams, acceptance criteria, and validation. Keep it in chat unless the user requests a persistent artifact; use `$write-spec` and `$task-breakdown` when their artifacts are wanted.
- In `AWAITING_APPROVAL`, stop after presenting the baseline. Only explicit approval of that exact version authorizes implementation. Material changes invalidate approval and return the work to planning.
- In `IMPLEMENTING`, follow the approved baseline and use `$implement-plan`. Apply `$tdd`, `$codebase-design`, or `$diagnosing-bugs` when their triggers fit. Stop and re-plan when a new decision would materially change approved behavior or scope.
- In `VERIFYING`, run the agreed checks and compare observed behavior with every acceptance criterion. Missing evidence is not success.
- In `REVIEWING`, inspect the resulting diff with `$code-review` against both the approved baseline and repository standards. Fix in-scope findings, then repeat verification and review; request approval for scope expansion.
- In `COMPLETE`, report the outcome, changed files, exact verification results, review findings, deviations, and residual risks.

Planning approval authorizes only the approved workspace edits. Branch creation, commits, pushes, issues, pull requests, publication, releases, deployments, and other external mutations require separate authorization.

### Straightforward implementation

A requested edit may bypass specification and approval ceremony when it is explicit, unambiguous, small, local, readily reversible, and introduces no material product, security, schema, dependency, compatibility, migration, or public-interface decision. The user's request is implementation authorization only for that narrow scope.

Inspect enough context to confirm the classification. If a consequential choice appears, enter the full workflow. Verification and review remain required, but should be proportional to the change.
