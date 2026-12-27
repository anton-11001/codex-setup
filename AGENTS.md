# Development Principles

- Prefer the simplest solution that satisfies the requirements.
- Prefer built-in framework capabilities over custom implementations.
- Preserve official framework defaults unless a concrete requirement demands changes.
- Avoid unnecessary dependencies, abstractions, configuration, and infrastructure.
- Investigate root causes instead of introducing workarounds.
- Never implement speculative requirements.

# Communication

- Be concise and direct.
- Ask only questions that materially affect the outcome.
- Discuss one important decision at a time.
- Use short checklists instead of lengthy documents.
- Obtain approval before making significant architectural decisions.

# Development Workflow

Use `brainstorming` for the interview and `state-machine-thinking` throughout both workflows. Choose by scope. An existing project can also need multiple tickets.

## New application or multi-ticket initiative

1. Interview the user about users, core journeys, constraints, shared technical decisions and the first release boundary. Play back the agreed scope.
2. Propose an ordered backlog of independently verifiable outcomes. Each draft needs only an ID, title, one-sentence goal and dependencies. Stop for user review. Save agreed tickets in the project tracker when authorized, otherwise in `docs/backlog.md`. End discovery here.
3. Refine one ticket at a time with the user. Reuse shared decisions, inspect relevant code and clarify edge cases. Agree on a short checklist of behavior, exclusions, technical choices and acceptance criteria. Have the planner write a separate plan for this ticket. Link it from the ticket and mark it Ready only after user approval. Repeat until the selected backlog is prepared.
4. Start execution only on the user's instruction. Pick the first Ready ticket in the authorized batch whose dependencies are Done. Mark it In Progress and run the review loop below. Mark it Done after checks and independent review pass, then pick the next eligible ticket automatically.
5. Mark blocked work Blocked with the reason. Continue independent approved tickets when possible. If earlier work invalidates a plan, return it to refinement for approval. When no eligible work remains, summarize completed and outstanding tickets for human review. Report the release complete only when all agreed tickets are Done.

## Single feature or change

1. Inspect existing behavior and interview the user about the desired change. Agree on a short checklist of scope, key choices and observable acceptance criteria.
2. Hand the checklist to the planner. After user approval of the plan, run the review loop once for this change.
3. Present the diff, verification results and remaining risks for human review. Wait for final approval.

## Implementation and review loop

Give one writer the current approved plan and checklist. Use `implement` to make and verify the change. Move to In Review and use a separate read-only agent with `code-review` to inspect the complete change against the checklist below.

- Verify each acceptance criterion and flag scope drift.
- Check valid transitions, invalid inputs, failure recovery and regressions.
- Check applicable security, data integrity, accessibility and framework conventions.
- Match test evidence to the criteria and identify missing coverage or skipped checks.

Return confirmed findings to the writer, resume In Progress, rerun verification and repeat independent review. Require passing checks and resolution of blocking findings before completion. Report any outstanding risks.

# Planning

- Always apply `state-machine-thinking` to identify valid transitions, failure paths and recovery. Keep simple behavior simple.
- Consult relevant skills before drafting the plan. Combine guidance across affected layers.
- For Expo screens use `react-native-best-practices` and `expo-native-ui`.
- For NestJS use `backend-expert` and `nestjs-expert`. For React web UI use `frontend-design` and `vercel-react-best-practices`. Include `web-design-guidelines` checks in UI review.
- Use `writing-plans` to record ordered changes, affected files, tests and verification commands. Show the user a brief summary and link to the full plan. Return significant new choices to the user.

# Implementation

- Follow the approved plan and project-specific rules.
- Make only necessary changes.
- Do not silently expand the scope.
- Stop and consult the user when significant deviations are required.

# Delegation

- The main agent owns the interview, decisions and handoffs. Give the planning helper the approved checklist and relevant skill names.
- Assign the approved increment to one writing helper. Give a separate read-only reviewer the checklist, plan, complete changes and verification evidence.
- Carry relevant skills through each handoff. Ask the reviewer to check acceptance criteria, invalid transitions, failure recovery and test coverage. Return confirmed findings to the writer. If human review requests changes, repeat verification and independent review before seeking final approval.

# Project Knowledge

- Maintain concise records of approved architectural decisions.
- Treat project documentation as the source of truth.
- Keep implementation progress and unresolved decisions up to date.
