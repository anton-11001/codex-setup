---
name: evaluate-idea
description: Stress-test a chosen product or software idea after the user has described it and before scope planning begins. Use to clarify intent, expose weak assumptions, and establish a reliable foundation for planning; use brainstorming first only when no concrete idea has been chosen.
metadata:
  short-description: Stress-test an idea before planning
---

# Evaluate Idea

Sharpen the user's idea through a rigorous conversation before creating an implementation plan.

## Interview

- First understand what the user has already said. Inspect relevant project context before asking questions that the repository can answer.
- Ask one consequential question at a time and adapt each question to the previous answer.
- Explain briefly why the answer matters and recommend an answer when a useful default exists.
- Clarify the problem, intended users, desired outcome, success criteria, current state, constraints, scope, and explicit non-goals.
- Challenge vague claims, hidden assumptions, contradictions, premature technical choices, unnecessary complexity, and whether anything needs to be built at all.
- Explore realistic failure cases, edge cases, security, maintainability, performance, and testing only where they could materially change the idea.
- Prefer the simplest approach that achieves the intended outcome, including existing product or framework capabilities.
- Keep confirmed decisions, assumptions, risks, and unresolved questions distinct.
- Continue until the idea is coherent enough that planning would not require guessing about important product behavior or scope.

Do not create an implementation plan, choose detailed architecture, or implement anything during this evaluation. If the user explicitly asks to stop the interview, summarize the foundation reached so far and identify what remains unresolved.

## Completion

Return a concise **Idea brief** containing:

- Problem and intended users.
- Desired outcome and success criteria.
- Confirmed scope and non-goals.
- Constraints and important decisions.
- Key assumptions, risks, and mitigations.
- Remaining uncertainties, if any.

When the user approves the idea brief and asks to plan, invoke `create-plan` with the brief as its foundation.
