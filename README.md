# Codex workspace prompts

Open your project and copy one block at a time. Edit only the final INPUT line where present. Paste free-form context once and answer interview questions naturally. Use approval blocks only when satisfied.

## New application

### 1. Start discovery

```
I want to create a new application. Use $brainstorming to interview me one question at a time. Wait for each answer. Clarify users, goals, core journeys, constraints and first release scope. Summarize our decisions for review before planning.

INPUT — My idea, features and constraints: [paste context]
```

### 2. Decide how to build it

```
Compare viable approaches, explain trade-offs, recommend one and wait for my choice.
```

```
Use my decision below. Draft a concise product spec covering users, journeys, shared decisions, release scope, exclusions and observable success criteria. Flag assumptions and wait for review.

INPUT — My choice: [decision]
```

**4. Review the backlog**

```
I approve the spec. Propose ordered tickets with an ID, title, one-sentence goal and dependencies. Make each outcome independently verifiable. Stop for my review.
```

```
I approve the backlog. Save the agreed spec at docs/spec.md and tickets in docs/backlog.md. Link them and stop after discovery.
```

**5. Refine one ticket**

```
Read docs/spec.md and docs/backlog.md. Use $brainstorming for the ticket identified below. Inspect relevant code and reuse agreed decisions. Ask one question at a time about unresolved behavior. Use $state-machine-thinking for failure and recovery cases. Show a short checklist of scope, exclusions, technical choices and testable acceptance criteria. Wait for approval.

INPUT — Ticket ID: [ID]
```

**6. Hand the spec to the planner**

```
I approve the the current checklist. Record it in the ticket. Give a separate planner the spec, ticket, checklist and relevant skills. Use $writing-plans to save a linked plan with ordered changes, files, tests and verification commands. Show me the summary and link. Stop for review.
```

```
I approve the linked plan for this ticket. Mark it Ready and wait.
```

Repeat steps 5 and 6 for each selected ticket. Use the next prompt when you're ready to start coding.

**7. Start the approved batch**

```
Execute only the batch specified below. Pick the first Ready ticket whose dependencies are Done. Give one writer the approved spec, checklist and plan. Use $implement, run checks and have a separate read-only agent use $code-review on the full diff. Return confirmed findings to the writer and repeat checks and review. Mark verified tickets Done. Record blockers and continue eligible work. Return changed plans for approval. Show results and outstanding work for human review.

INPUT — Authorized ticket IDs: [IDs]
```

### Existing application feature

**1. Describe the change**

```
I want to add a feature to this application. Use $brainstorming. Inspect current behavior first. Ask one question at a time. Summarize scope, exclusions, technical choices and observable acceptance criteria for approval.

INPUT — Desired feature, users and constraints: [paste context]
```

**2. Transfer the approved feature spec**

```
I approve the checklist. Save it in the project docs. Give a separate planner that file and relevant skills. Use $writing-plans and $state-machine-thinking to document affected files, ordered changes, failure recovery, tests and verification commands. Link the plan and wait for my review.
```

**3. Start implementation**

```
I approve the current linked plan. Start this feature. Give one writer the spec and plan. Use $implement and verify every criterion. Have a separate read-only agent use $code-review on the full diff. Repeat fixes, checks and review until blocking findings are resolved. Show the diff, evidence and risks for my review.
```

### Investigate a bug

**1. Diagnose**

```
Use $systematic-debugging. Inspect the available evidence, reproduce safely, compare a working case and test one hypothesis at a time. Report evidence and uncertainties. Ask before editing files. Stop after diagnosis.

INPUT — Symptoms, expected behavior, steps and available logs: [paste context]
```

**2. If reproduction fails**

```
Here is more evidence below. Narrow down the failing step. Tell me the smallest additional observation needed if the cause remains uncertain.

INPUT — New evidence: [details]
```

**3. Plan the fix once the cause is confirmed**

```
I agree with the diagnosis. Give the planner the reproduction, evidence and expected behavior. Use $writing-plans to propose the smallest root-cause fix, a failing regression case and verification commands. Show the plan and wait.
```

**4. Fix and verify**

```
I approve the fix plan. Have one writer use $implement to demonstrate the failure first, apply the fix and repeat the reproduction and relevant tests. Have an independent read-only agent use $code-review. Resolve confirmed findings and repeat verification and review. Show before-and-after evidence and remaining risks.
```

### Shared prompts

**Request revisions at any review**

```
Apply my feedback below. Show the revised spec, checklist or plan for approval. If this affects implemented work, rerun checks and independent review after the approved correction.

INPUT — Requested changes and reasons: [feedback]
```

**Resume in a fresh chat or transfer to another agent**

In the original chat

```
Give me one handoff block with the goal, approved decisions, spec and plan paths, ticket status, evidence, pending approvals and next authorized step.
```

In the new chat

```
Read AGENTS.md and the files referenced in the handoff below. Check current files and verification evidence. Summarize approved decisions, pending approvals, blockers and the next authorized step. Stop if approval is unclear.

INPUT — Handoff: [paste block]
```

**Finish human review**

```
I accept the reviewed work. Record the outcome and any outstanding work. Summarize what passed, what was skipped and whether all agreed tickets are Done.
```

### Global setup on Windows

```
Compare codex-setup/skills with my user folders .agents/skills and .codex/skills. Compare codex-setup/AGENTS.md with my global .codex/AGENTS.md. Show missing, duplicate and differing files and recommend one destination per skill. Stop for review.
```

```
Apply the reviewed copy list. Back up affected files, copy complete skill folders and merge the workflow into global AGENTS.md while preserving unrelated instructions. Verify the copied files and report conflicts.
```

In a fresh session ask “Which workflow instructions are active? List the paths for brainstorming, writing-plans, implement, code-review and systematic-debugging and flag duplicates.”
