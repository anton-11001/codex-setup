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
7. Use `implement` to execute the approved plan through one implementation sub-agent and independent review.
8. Resolve in-scope review findings and repeat verification and review when necessary.
9. Present the changes for human review and finalize only after user approval.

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
- Route Expo or React Native work to `expo-react-native-expert`.
- Route web UI work to `frontend-developer`.
- Route backend or persistence work to `backend-developer`.
- Route type-system-only work to `typescript-pro`.
- Route cross-layer, mixed, or general work to `implementation`.
- Delegate one coherent increment to one writing agent; do not split it across parallel implementers.
- The `reviewer` sub-agent independently evaluates implementation changes and does not edit them.
- Provide sub-agents with relevant requirements, constraints, and project documentation.

# Project Knowledge

- Maintain concise records of approved architectural decisions.
- Treat project documentation as the source of truth.
- Keep implementation progress and unresolved decisions up to date.
