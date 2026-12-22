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

1. Use `brainstorming` only when the user has not chosen a concrete idea.
2. Use `evaluate-idea` to stress-test the chosen idea and establish a concise idea brief.
3. Use `create-plan` to agree on a tiny checklist for the current development increment.
4. If the increment requires unresolved architectural decisions, use `system-design`; otherwise skip it.
5. Use `write-implementation-plan` to translate the agreed checklist and technical decisions into an agent-facing plan.
6. Obtain user approval of the detailed implementation plan before editing product code.
7. Delegate implementation to the `implementation` sub-agent, or a narrower specialist when clearly applicable.
8. Delegate independent code review to the `reviewer` sub-agent.
9. Resolve in-scope review findings and repeat verification and review when necessary.
10. Present the changes for human review and finalize only after user approval.

# Planning

- Keep the user-facing checklist short, outcome-focused, and easy to review at a glance.
- Put implementation detail in the agent-facing plan, not in the planning conversation.
- Do not introduce new product scope or architectural decisions in the detailed plan.
- Plan only the current development increment in detail.
- Do not create tasks for functionality already provided by the framework.
- Keep implementation increments small and independently reviewable.
- Define clear completion criteria.

# Implementation

- Follow the approved plan and project-specific rules.
- Make only necessary changes.
- Do not silently expand the scope.
- Stop and consult the user when significant deviations are required.

# Delegation

- The main agent owns communication, decisions, and workflow coordination.
- The `implementation` sub-agent executes approved tasks when no narrower specialist is required.
- The `reviewer` sub-agent independently evaluates implementation changes and does not edit them.
- Provide sub-agents with relevant requirements, constraints, and project documentation.

# Project Knowledge

- Maintain concise records of approved architectural decisions.
- Treat project documentation as the source of truth.
- Keep implementation progress and unresolved decisions up to date.
