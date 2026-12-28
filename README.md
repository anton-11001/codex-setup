# Codex Setup

A global Codex workflow for concise product planning, deliberate implementation, and independent review. It is optimized for web, backend, TypeScript, and Expo/React Native development.

## Copy and paste one prompt at a time

Open the target project in Codex. Replace bracketed text. Keep the same chat through each interview. You can answer in ordinary language. The main agent coordinates the other agents when you request a handoff.

### New application

**1. Start the interview**

> I want to create a new application that will have Vista net. Use $brainstorming. Ask me one question at a time, starting with what I mean by Vista net. Explore who needs it, why, the main journey, constraints and the first release. Wait for each answer. Stay in discovery.

**2. Answer naturally.** Here is one fictional conversation.

- Codex asks “What does Vista net mean here?”
- You reply “Vista Net is the name of a booking app for our shared studio.”
- Codex asks “What should a member be able to do on day one?”
- You reply “See free slots and reserve one. If two people try at once, only one gets it. Payments can wait.”

**3. Choose an approach and review the spec**

> Compare feasible approaches and recommend one. Wait for my choice, then show a concise product spec covering users, journeys, shared decisions, release scope, exclusions and observable success criteria. Flag assumptions for review.

> I choose [approach] because [reason]. Show me the draft spec.

**4. Review the backlog**

> I approve the spec. Propose ordered tickets with an ID, title, one-sentence goal and dependencies. Make each outcome independently verifiable. Stop for my review.

> I approve the backlog. Save the agreed spec at docs/spec.md and tickets in docs/backlog.md. Link them and stop after discovery.

**5. Refine one ticket**

> Read docs/spec.md and docs/backlog.md. Use $brainstorming for [T01]. Inspect relevant code and reuse agreed decisions. Ask one question at a time about unresolved behavior. Use $state-machine-thinking for failure and recovery cases. Show a short checklist of scope, exclusions, technical choices and testable acceptance criteria. Wait for approval.

**6. Hand the spec to the planner**

> I approve the [T01] checklist. Record it in the ticket. Give a separate planner the spec, ticket, checklist and relevant skills. Use $writing-plans to save a linked plan with ordered changes, files, tests and verification commands. Show me the summary and link. Stop for review.

> I approve the linked plan for [T01]. Mark it Ready and wait.

Repeat steps 5 and 6 for each selected ticket. Use the next prompt when you're ready to start coding.

**7. Start the approved batch**

> Execute only [T01, T02]. Pick the first Ready ticket whose dependencies are Done. Give one writer the approved spec, checklist and plan. Use $implement, run checks and have a separate read-only agent use $code-review on the full diff. Return confirmed findings to the writer and repeat checks and review. Mark verified tickets Done. Record blockers and continue eligible work. Return changed plans for approval. Show results and outstanding work for human review.

### Existing application feature

**1. Describe the change**

> Use $brainstorming to add [feature] to [existing app]. Inspect current behavior first. Ask one question at a time. Summarize scope, exclusions, technical choices and observable acceptance criteria for approval.

**2. Transfer the approved feature spec**

> I approve the checklist. Save it in [spec path]. Give a separate planner that file and relevant skills. Use $writing-plans and $state-machine-thinking to document affected files, ordered changes, failure recovery, tests and verification commands. Link the plan and wait for my review.

**3. Start implementation**

> I approve the plan at [path]. Start this feature. Give one writer the spec and plan. Use $implement and verify every criterion. Have a separate read-only agent use $code-review on the full diff. Repeat fixes, checks and review until blocking findings are resolved. Show the diff, evidence and risks for my review.

### Investigate a bug

**1. Diagnose**

> Use $systematic-debugging. When I [steps], I expect [result] but see [symptom]. Inspect [logs or environment], reproduce safely, compare a working case and test one hypothesis at a time. Report evidence and uncertainties. Ask before editing files. Stop after diagnosis.

**2. If reproduction fails**

> Here is more evidence [details]. Narrow down the failing step. Tell me the smallest additional observation needed if the cause remains uncertain.

**3. Plan the fix once the cause is confirmed**

> I agree with the diagnosis. Give the planner the reproduction, evidence and expected behavior. Use $writing-plans to propose the smallest root-cause fix, a failing regression case and verification commands. Show the plan and wait.

**4. Fix and verify**

> I approve the fix plan. Have one writer use $implement to demonstrate the failure first, apply the fix and repeat the reproduction and relevant tests. Have an independent read-only agent use $code-review. Resolve confirmed findings and repeat verification and review. Show before-and-after evidence and remaining risks.

### Shared prompts

**Request revisions at any review**

> Change [specific point] because [reason]. Show the revised spec, checklist or plan for approval. If this affects implemented work, rerun checks and independent review after the approved correction.

**Resume in a fresh chat or transfer to another agent**

> Read AGENTS.md and [paths to approved spec, ticket and linked plan]. Check current files and verification evidence. Summarize approved decisions, pending approvals, blockers and the next authorized step. Stop if approval is unclear.

**Finish human review**

> I accept [change or batch]. Record the outcome and any outstanding work. Summarize what passed, what was skipped and whether all agreed tickets are Done.

### Global setup on Windows

> Compare codex-setup/skills with my user folders .agents/skills and .codex/skills. Compare codex-setup/AGENTS.md with my global .codex/AGENTS.md. Show missing, duplicate and differing files and recommend one destination per skill. Stop for review.

> Apply the reviewed copy list. Back up affected files, copy complete skill folders and merge the workflow into global AGENTS.md while preserving unrelated instructions. Verify the copied files and report conflicts.

In a fresh session ask “Which workflow instructions are active? List the paths for brainstorming, writing-plans, implement, code-review and systematic-debugging and flag duplicates.”

## Workflow summary

1. Talk through the idea. Review an ordered list of ticket titles, goals and dependencies.
2. Discuss each ticket separately. Approve its short checklist and detailed plan. Approved tickets wait in Ready.
3. Start the batch when you choose. One writer takes the next ready ticket, runs checks and sends the change to an independent reviewer. Fixes go through the same checks and review before closure.
4. Review the completed batch and any blocked tickets. You can resume from the recorded ticket statuses and linked plans.

## Existing application feature

1. Answer one important question at a time. Approve a short checklist of scope, library choices, and success criteria.
2. Review the plan summary. The detailed plan carries the decisions and tests into implementation. Approve it before coding starts.
3. One helper implements and verifies the change. An independent reviewer checks the full diff. The helper fixes confirmed issues and repeats verification and review.
4. Inspect the changes, test results, and remaining risks. Give final approval.

See [AGENTS.md](AGENTS.md) for skill selection and [skills/](skills/) for the available skills.
