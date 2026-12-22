---
name: system-design
description: Resolve consequential architectural decisions for an already agreed development increment. Use only when the work changes important system boundaries, data ownership, trust, public interfaces, platform choices, major integrations, or deployment architecture.
metadata:
  short-description: Resolve necessary architecture decisions
---

# System Design

Resolve only the technical decisions required to implement the confirmed scope safely.

## Conversation

- Read the idea brief, confirmed scope checklist, existing architecture, and relevant code before asking questions.
- Reuse established project decisions and framework defaults unless the increment creates a concrete reason to change them.
- Identify the smallest set of unresolved architectural decisions. If none remain, skip directly to `write-implementation-plan`.
- Discuss one decision at a time. Give a recommendation and its main trade-off briefly.
- Ask the user only when the choice materially changes behavior, cost, risk, compatibility, or future constraints.
- Do not explore speculative scale, flexibility, or infrastructure unrelated to the confirmed increment.
- Keep a concise list of confirmed decisions and unresolved items; do not produce an essay.

Remain read-only and do not implement anything.

## Completion

Present a short **Technical decisions** checklist containing only decisions relevant to this increment. Once the user confirms it, invoke `write-implementation-plan` with the idea brief, scope checklist, and technical decisions.
