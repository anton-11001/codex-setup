---
name: implement
description: Execute an explicitly approved implementation-plan version, verify the result, and coordinate independent review. Use only after write-implementation-plan has produced a plan marked Approved.
metadata:
  short-description: Execute an approved plan
---

# Implement

Execute exactly one approved plan version without expanding its scope.

## Gate

- Read the plan from disk and require `Status: Approved` plus an explicit version matching the user's approval.
- Read applicable repository instructions and confirm the working tree state before editing.
- Record the fixed comparison point used for review.
- Stop when the plan is missing, awaiting approval, materially inconsistent with the repository, or requires an unresolved product or architectural decision.

## Route

Delegate the complete increment to exactly one implementation agent:

- Expo or React Native application work: `expo-react-native-expert`.
- Web UI work: `frontend-developer`.
- Backend or persistence work: `backend-developer`.
- Type-system-only work: `typescript-pro`.
- Cross-layer, mixed, or general work: `implementation`.

Provide the plan path and version, fixed comparison point, repository instructions, constraints, and verification commands. Do not split one coherent change across multiple writing agents.

## Verify and Review

- Require the implementation agent to run every plan verification command and return exact results, deviations, and residual risks.
- Inspect the resulting diff and rerun the smallest relevant checks before broader checks.
- Invoke `code-review`, supplying the fixed point, approved plan version, diff scope, and verification evidence.
- Send confirmed in-scope findings back to the original implementation agent, rerun verification, and repeat independent review until no blocking findings remain.
- Stop and request approval if a fix would expand scope or materially change the approved plan.

Report changed behavior, important files, exact verification results, review outcome, deviations, and residual risks. Do not commit, push, deploy, or publish without separate authorization.
