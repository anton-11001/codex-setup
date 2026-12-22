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

| Skill          | Responsibility                                                                             |
| -------------- | ------------------------------------------------------------------------------------------ |
| Brainstorming  | Discuss the idea and clarify important requirements.                                       |
| System design  | Discuss crucial technical decisions one by one and maintain a decision checklist.          |
| Planning       | Produce a concise, actionable implementation checklist instead of lengthy documents.       |
| Implementation | Implement approved tasks with minimal necessary changes.                                   |
| Code review    | Identify bugs, unnecessary complexity, architectural violations, and missing requirements. |

The system design skill should produce something like:

**Technical decisions**

&#x20;Database: PostgreSQL

&#x20;Repository: GitHub

&#x20;Mobile: React Native + Expo

&#x20;Authentication: undecided

&#x20;Hosting: undecided

Discuss unresolved decisions individually. No essays.

## **4. Configure agents**

| Agent                    | Responsibility                                      |
| ------------------------ | --------------------------------------------------- |
| Main agent               | Communicates with you and coordinates the workflow. |
| Implementation sub-agent | Executes approved implementation tasks.             |
| Review sub-agent         | Independently reviews code changes.                 |

Initially, let the main agent handle brainstorming, system design, and planning using the corresponding skills.

## **5. Define the development workflow**

Do not plan the entire application in exhaustive detail upfront. Work in small, independently reviewable increments.

## **6. Store project knowledge**

Maintain a few concise documents:

- `PRODUCT.md` — what you're building.
- `ARCHITECTURE.md` — approved technical decisions.
- `PLAN.md` — current implementation checklist.
- `PROGRESS.md` — completed and remaining work.

These should be the source of truth across AI sessions.

## **7. Configure hooks**

Use hooks for deterministic enforcement of your workflow:

- Block code modifications before plan approval.
- Prevent unauthorized changes to protected configuration files.
- Prevent implementation completion before independent AI review.
- Preserve important decisions before context compaction.

Unlike rules, hooks can enforce restrictions programmatically, where the framework supports them.

## **8. Configure commands**

| Command       | Action                                   |
| ------------- | ---------------------------------------- |
| `/brainstorm` | Discuss the product idea.                |
| `/design`     | Discuss crucial architectural decisions. |
| `/plan`       | Create an implementation checklist.      |
| `/implement`  | Execute approved tasks.                  |
| `/review`     | Initiate independent code review.        |
| `/develop`    | Coordinate the complete workflow.        |

## **9. Configure tools and MCP**

Give agents access to relevant capabilities:

- Official framework documentation.
- GitHub or GitLab.
- Browser automation.
- Database inspection.
- Project management systems.

Only add integrations you actually need.

**The most important principle:** the AI should optimize for delivering working functionality with the minimum necessary complexity, not for producing comprehensive plans, elaborate architecture, or large amounts of code.

This is a framework-independent setup. The exact file structure, skill invocation, agent configuration, and hook implementation depend on your AI coding tool.
