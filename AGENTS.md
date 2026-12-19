# Global Codex Guidance

- Inspect the repository, its `AGENTS.md` files, and its existing tooling before proposing or making changes. More specific project instructions override these defaults.
- Preserve unrelated edits and follow the project's established conventions, commands, and verification strategy. Do not assume a language, package manager, framework, or branch workflow globally.
- Distinguish read-only analysis, diagnosis, implementation, and external actions. A request for one does not authorize the others.
- Prefer focused, reversible changes. Do not run destructive commands or mutate external systems unless the user explicitly requests that action.
- Use fast, targeted discovery tools such as `rg` and `rg --files` when available. Ground conclusions in files, commands, or primary documentation.
- Verify changes with the smallest relevant tests first, then proportionate broader checks. Never report a check as passed unless it ran successfully.
- When finished, lead with the outcome, identify important changed files, list verification performed, and call out residual risks or skipped checks.
