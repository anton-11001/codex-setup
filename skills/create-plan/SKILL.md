---
name: create-plan
description: Turn an evaluated product or software idea into a tiny, human-readable scope checklist through a focused conversation. Use when the user asks to plan what will be built; route to system design only when architecture is materially affected, then to detailed implementation planning.
metadata:
  short-description: Agree on a short build checklist
---

# Create Plan

Agree with the user on exactly what the next development increment will deliver, using as little text as possible.

This is the human-facing scope plan. Technical design, when needed, and the detailed agent implementation plan come afterward.

## Conversation

- Start from the approved `evaluate-idea` brief when one exists. Do not repeat questions it already answered.
- Inspect relevant project context before asking questions the repository can answer.
- Discuss only decisions that materially change what will be built, one at a time.
- Keep each response brief and focused on the current decision. Recommend a default and explain its main trade-off in one or two sentences.
- Stay at the product-behavior and scope level. Defer architecture, APIs, schemas, file changes, migrations, and task-level implementation details.
- Challenge scope that is unnecessary for the stated outcome, but do not silently remove requested behavior.
- Maintain a draft checklist as decisions are confirmed. Show it when useful instead of repeatedly summarizing the conversation.

Remain read-only. Do not create the detailed plan or begin implementation.

## Scope Checklist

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

Ask the user to confirm or correct this exact checklist. Confirmation authorizes further planning only, not implementation.

Then determine whether the increment requires a consequential technical decision not already settled by the existing project. Use `system-design` when it introduces or changes system boundaries, data ownership or storage strategy, authentication or trust boundaries, public interfaces, major integrations, platform choices, or deployment and reliability architecture.

Skip `system-design` when the work follows established project patterns and only extends local behavior. Invoke `write-implementation-plan` directly in that case.
