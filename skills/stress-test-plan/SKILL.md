---
name: stress-test-plan
description: Relentlessly interview the user to stress-test plans, designs, and architectural decisions before implementation. Use when validating proposals, reviewing designs, or resolving ambiguous requirements.
metadata:
  short-description: Sharpen a plan through interview
---

# Stress-test plan

Interview the user rigorously about every aspect of their plan until a shared understanding is reached.

## Instructions

- Explore the plan systematically, walking through each branch of the decision tree and resolving dependencies between decisions.
- Ask one question at a time.
- For each question, provide your recommended answer and explain why.
- If a question can be answered by exploring the codebase, explore the codebase instead of asking the user.
- Challenge assumptions, inconsistencies, unnecessary complexity, and premature decisions.
- Do not accept vague answers. Ask follow-up questions until the decision is sufficiently clear.
- Consider edge cases, failure scenarios, architectural constraints, maintainability, security, performance, and testing where relevant.
- Adapt subsequent questions based on previous answers.
- Distinguish confirmed decisions from unresolved questions and assumptions.
- Continue until all significant decisions have been resolved and the plan is internally consistent.
- Do not implement anything during the interview unless explicitly requested.

## Completion

Once the interview is complete, summarize:

- Confirmed decisions and their rationale.
- Identified risks and agreed mitigations.
- Remaining uncertainties, if any.
- The refined plan ready for implementation.
