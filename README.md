I would configure your AI development environment in this order.

## **1. Create global rules**

Apply these across all your projects:

- Prefer simplicity over flexibility and extensibility.
- Prefer existing framework capabilities over custom solutions.
- Do not implement anything without an actual requirement.
- Do not introduce unnecessary abstractions, dependencies, or configuration.
- Investigate root causes instead of accumulating workarounds.
- Ask only questions that materially affect the outcome.
- Keep communication and documentation concise.
- Never make significant architectural decisions without approval.

## **2. Create project-specific rules**

Define constraints specific to each project.

For example, for Expo:

- Use the official project template.
- Preserve default framework configuration.
- Follow Expo's recommended development approach.
- Do not introduce native Android or iOS modifications without an explicit requirement.

## **3. Create skills**

| Skill                     | Responsibility                                                                             |
| ------------------------- | ------------------------------------------------------------------------------------------ |
| Brainstorming             | Optionally explore possibilities when no concrete idea has been chosen.                     |
| Evaluate idea             | Stress-test a chosen idea and establish a reliable foundation.                             |
| Create plan               | Agree on a tiny, human-readable checklist for the current increment.                        |
| System design             | Resolve crucial technical decisions only when architecture is materially affected.         |
| Write implementation plan | Translate approved decisions into a detailed, agent-facing implementation document.        |
| Implement                 | Execute the approved detailed plan through one implementation agent and independent review. |
| Code review               | Identify bugs, unnecessary complexity, architectural violations, and missing requirements. |

For a new application, the system design skill might produce something like:

**Technical decisions**

&#x20;Database: PostgreSQL

&#x20;Repository: GitHub

&#x20;Mobile: React Native + Expo

&#x20;Authentication: undecided

&#x20;Hosting: undecided

Discuss unresolved decisions individually. No essays. For an existing system, omit decisions the current increment does not affect.

## **4. Configure agents**

| Agent                    | Responsibility                                      |
| ------------------------ | --------------------------------------------------- |
| Main agent               | Communicates with you and coordinates the workflow. |
| `implementation`         | Executes approved tasks when no specialist is needed. |
| `reviewer`               | Independently reviews code changes without editing.   |

Let the main agent coordinate optional brainstorming, idea evaluation, scope planning, conditional system design, and detailed planning. Delegate implementation and review.

## **5. Define the development workflow**

Do not plan the entire application in exhaustive detail upfront. Work in small, independently reviewable increments.

`brainstorming` (optional for an unclear idea) -> `evaluate-idea` -> `create-plan` -> architecture affected?

- No: `write-implementation-plan`.
- Yes: `system-design` -> `write-implementation-plan`.

Then obtain approval and invoke `implement`, which delegates one implementation agent, verifies the result, and coordinates independent review.

## **6. Store project knowledge**

Projects may maintain a few concise documents:

- `PRODUCT.md` — what you're building.
- `ARCHITECTURE.md` — approved technical decisions.
- `PLAN.md` — current human-facing checklist and pointer to the approved detailed plan.
- `PROGRESS.md` — completed and remaining work.

Optional templates are provided under `templates/` and are copied only when explicitly requested with `--with-templates`. Store detailed agent-facing plans under the project's established planning directory, or `docs/plans/` when none exists.

These should be the source of truth across AI sessions.

## **7. Optional future enforcement**

The current setup uses instructions and explicit approval, not deterministic hooks. Add trusted, cross-platform hooks later only if hard enforcement is needed for:

- Block code modifications before plan approval.
- Prevent unauthorized changes to protected configuration files.
- Prevent implementation completion before independent AI review.
- Preserve important decisions before context compaction.

Do not assume these protections exist until hooks have been implemented, reviewed, and trusted in Codex.

## **8. Configure skill entry points**

| Skill invocation             | Action                                                     |
| ---------------------------- | ---------------------------------------------------------- |
| `$brainstorming`             | Explore possibilities before choosing an idea.             |
| `$evaluate-idea`             | Stress-test the chosen idea.                               |
| `$create-plan`               | Agree on the short user-facing checklist.                  |
| `$system-design`             | Resolve architecture only when needed.                     |
| `$write-implementation-plan` | Write the detailed plan used by the implementation agent. |
| `$implement`                 | Execute an approved plan, verify it, and coordinate review. |
| `$code-review`               | Initiate independent code review.                          |

## **9. Install and validate**

Requirements: Node.js 24 or newer. The installer does not install credentials or MCP integrations.

```powershell
node install.mjs
node install.mjs --with-templates C:\path\to\project
node doctor.mjs
node doctor.mjs --installed
node uninstall.mjs
```

Use `--home <path>` or `CODEX_SETUP_HOME` to target a different user profile. Installation copies skills to `~/.agents/skills`, agents to `~/.codex/agents`, and maintains a marked block in `~/.codex/AGENTS.md`. Collisions are backed up; uninstall preserves installed files modified by the user.

Run `node --test` and `node doctor.mjs` before distributing changes.

## **10. Configure tools and MCP**

Give agents access to relevant capabilities:

- Official framework documentation.
- GitHub or GitLab.
- Browser automation.
- Database inspection.
- Project management systems.

Only add integrations you actually need.

`config.example.toml` contains opt-in examples. Copy only the relevant entries into your own Codex config and supply credentials through the integration's supported authentication flow.

**The most important principle:** the AI should optimize for delivering working functionality with the minimum necessary complexity, not for producing comprehensive plans, elaborate architecture, or large amounts of code.

This is a framework-independent setup. The exact file structure, skill invocation, agent configuration, and hook implementation depend on your AI coding tool.
