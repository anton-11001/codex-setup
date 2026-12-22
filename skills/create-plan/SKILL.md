---
name: create-plan
description: Turn an evaluated product or software idea into a tiny, human-readable checklist through a focused conversation. Use when the user asks to plan what will be built; stop before technical design or a detailed agent implementation plan.
metadata:
  short-description: Agree on a short build checklist
---

# Create Plan

Agree with the user on exactly what the next development increment will deliver, using as little text as possible.

This is the human-facing plan. Technical design and the detailed agent implementation plan come only after this checklist is approved.

## Conversation

- Start from the approved `evaluate-idea` brief when one exists. Do not repeat questions it already answered.
- Inspect relevant project context before asking questions the repository can answer.
- Discuss only decisions that materially change what will be built, one at a time.
- Keep each response brief and focused on the current decision. Recommend a default and explain its main trade-off in one or two sentences.
- Stay at the product-behavior and scope level. Defer architecture, APIs, schemas, file changes, migrations, and task-level implementation details.
- Challenge scope that is unnecessary for the stated outcome, but do not silently remove requested behavior.
- Maintain a draft checklist as decisions are confirmed. Show it when useful instead of repeatedly summarizing the conversation.

Remain read-only. Do not create the detailed plan or begin implementation.

## Approval Checklist

When no important product decision remains, present only:

```markdown
# Proposed increment

Goal: <one sentence describing the user-visible outcome>

- [ ] <observable outcome or behavior>
- [ ] <observable outcome or behavior>
- [ ] <validation or completion outcome>

Not included: <one short line; omit when unnecessary>
```

- Use three to seven one-line checklist items.
- Describe results the user can recognize, not internal coding tasks.
- Include only the current independently reviewable increment.
- Put unresolved decisions back into the conversation; never hide them in the checklist.

Ask the user to approve or correct this exact checklist. After approval, invoke `system-design` to discuss the consequential technical decisions. Checklist approval authorizes technical planning only, not implementation.
