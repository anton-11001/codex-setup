---
name: checklist-plan
description: Build an agreed requirements checklist through conversation, then turn it into an approval-gated implementation plan. Use only when the user explicitly invokes $checklist-plan or requests "make a checklist plan" for a task.
metadata:
  source_repo: codex-setup
  source_revision: local
  license: MIT
---

# Checklist Plan

This is an explicit planning workflow. Do not implement, edit files, or mutate external systems while using it. Read-only repository inspection is allowed when it helps resolve a checklist item. Keep the checklist and plan in chat unless the user requests a persistent artifact.

## Build the checklist

Translate every material product, scope, behavior, interface, compatibility, risk, and verification decision into one concise checklist item. Give items stable identifiers in discovery order and exactly one status:

- `[ ]` means `OPEN` and still needs a decision.
- `[x]` means `AGREED` and is locked.

Use this shape:

```markdown
- [ ] C1 — Decide whether existing sessions remain valid. — OPEN
- [x] C2 — Preserve the current public API. — AGREED
```

Inspect relevant repository evidence, ask focused questions, and challenge assumptions that materially affect the result. Distinguish verified facts from recommendations and assumptions.

Never renumber an item or silently change an `AGREED` item. Reopen one only when the user explicitly asks or verified evidence creates a material conflict. Give newly discovered decisions new identifiers. When feedback targets one item, update only that item; ask one focused question if the target is ambiguous.

After each answer, show changed or new items followed by a compact summary such as `Agreed: C1, C3 | Open: C2`. Show the complete checklist when first established, when the user asks, and before producing the final plan. Do not reveal a detailed implementation plan while any item remains `OPEN`.

## Produce the plan

When every checklist item is `AGREED`, automatically produce a versioned implementation plan. Do not require another invocation phrase.

The plan must include:

1. Goal, user value, scope, exclusions, constraints, and assumptions.
2. The complete agreed checklist.
3. Verified codebase findings with relevant file references.
4. The recommended approach and meaningful alternatives or trade-offs.
5. Ordered, independently verifiable implementation tasks.
6. Acceptance criteria and validation mapped back to checklist identifiers.
7. Relevant risks, compatibility, migration, rollout, and rollback considerations.

Build strictly from the agreed checklist. If detailed planning exposes a missing decision or material conflict, stop, create or reopen an `OPEN` item, and return to checklist discussion.

End by stating that implementation must wait for explicit approval of that exact plan version. Approval of checklist items is not implementation approval. After approval, leave this skill and follow the global implementation workflow with `$implement-plan`.
