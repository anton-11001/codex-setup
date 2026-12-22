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

1. Use the brainstorming skill to clarify product requirements.
2. Use the system-design skill to discuss and record crucial technical decisions.
3. Use the planning skill to create a concise implementation checklist.
4. Obtain user approval before implementation.
5. Delegate implementation to the implementation sub-agent.
6. Delegate independent code review to the reviewer sub-agent.
7. Resolve review findings and repeat the review when necessary.
8. Present the changes for human review.
9. Finalize only after user approval.

# Planning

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
- The implementation sub-agent executes approved tasks.
- The reviewer sub-agent independently evaluates implementation changes.
- Provide sub-agents with relevant requirements, constraints, and project documentation.

# Project Knowledge

- Maintain concise records of approved architectural decisions.
- Treat project documentation as the source of truth.
- Keep implementation progress and unresolved decisions up to date.
