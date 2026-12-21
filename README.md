# codex-setup

A curated, version-controlled Codex configuration for Windows, macOS, and Linux. It installs conservative global guidance, bounded specialist agents, safety rules, eleven engineering workflows, and thirty-five reviewed utility skills without replacing the rest of `~/.codex` or committing machine-local state.

This is a source repository, not a directory to symlink wholesale over `~/.codex`. Managed files are copied, hash-tracked, conflict-safe, and removable.

## Included

```text
codex-setup/
|-- AGENTS.md
|-- config.shared.toml
|-- agents/                    # architect, debugger, reviewer
|-- rules/default.rules
|-- skills/                    # 46 curated engineering and utility skills
|-- templates/strict-workflow/ # optional project lifecycle
|-- scripts/                   # install, update, doctor, uninstall, init
|-- tests/
|-- sources.lock.json
`-- THIRD_PARTY_NOTICES.md
```

Installed global assets map to native Codex locations:

| Source | Destination |
| --- | --- |
| `AGENTS.md` | `$CODEX_HOME/AGENTS.md` |
| `agents/` | `$CODEX_HOME/agents/` |
| `rules/` | `$CODEX_HOME/rules/` |
| `skills/` | `$HOME/.agents/skills/` |
| missing shared defaults | `$CODEX_HOME/config.toml` |

`CODEX_HOME` defaults to `~/.codex`.

## Curated skills

| Skill | Purpose | Invocation |
| --- | --- | --- |
| `codebase-design` | Module boundaries, interfaces, and seams | Automatic or explicit |
| `checklist-plan` | Conversational checklist followed by an approval-gated plan | Explicit only |
| `write-spec` | Decision-complete local specifications | Explicit only |
| `task-breakdown` | Dependency-aware vertical tasks | Explicit only |
| `implement-plan` | Implement an approved baseline | Explicit only |
| `tdd` | Behavioral red-green slices | Automatic or explicit |
| `diagnosing-bugs` | Evidence-driven failure isolation | Automatic or explicit |
| `code-review` | Requirements and engineering-quality review | Automatic or explicit |
| `research` | Primary-source technical research | Automatic or explicit |
| `write-pr` | Evidence-rich PR descriptions | Automatic or explicit |
| `handoff` | Redacted continuation documents | Explicit only |

The original eleven engineering workflows remain the approval and implementation backbone. Thirty-five additional skills cover writing, research, GitHub workflows, meetings, visual assets, documents, MCP development, and other focused utilities. The collection intentionally excludes the bulk Composio/Rube automation catalog, Codex's bundled `skill-creator` and `skill-installer` duplicates, and placeholder skills.

Skills that require an external CLI or MCP server declare or document that prerequisite. They stop with setup guidance when it is unavailable; installation does not add packages, credentials, or MCP servers automatically.

Skills define repeatable workflows. The global `architect`, `debugger`, and `reviewer` agents provide isolated specialist context when delegation is useful. Ordinary implementation and exploration can use Codex's built-in agents.

Invoke the checklist workflow only when wanted:

```text
Make a checklist plan for this idea: ...
```

or explicitly with `$checklist-plan`. It keeps material decisions as stable `OPEN` or `AGREED` checkbox items. Once every item is agreed, it produces the detailed versioned plan automatically and waits for separate implementation approval. It is explicit-only and is not selected for ordinary planning or implementation requests.

## Adaptive global workflow

Global guidance routes substantial, ambiguous, or risky implementation through:

```text
DISCOVERY -> SPECIFICATION_AND_PLAN -> AWAITING_APPROVAL -> IMPLEMENTING -> VERIFYING -> REVIEWING -> COMPLETE
```

Discovery discusses the idea, inspects the repository, asks targeted questions, and challenges consequential assumptions. Codex then presents a versioned specification and implementation plan and waits for explicit approval of that exact baseline before editing. Material deviations return to planning. Implementation uses the installed engineering skills where applicable, verification checks the acceptance criteria, and review covers both specification fidelity and engineering quality.

Straightforward edits may bypass the specification and approval ceremony when the request itself is explicit and the work is unambiguous, small, local, readily reversible, and free of material product, security, schema, dependency, compatibility, migration, or public-interface decisions. Verification and review remain proportional requirements.

`AGENTS.md` owns only request routing, lifecycle gates, and authorization boundaries. The installed skills own the detailed practices for specifications, task slicing, implementation, testing, diagnosis, design, and review. This pack installs its pinned, adapted skill set directly into `$HOME/.agents/skills`; do not also install the upstream plugin for the same agent, because that would register overlapping skills.

## Requirements

- Node.js 20 or newer
- npm
- Codex CLI for runtime rule validation and normal use
- PowerShell on Windows or a POSIX shell on macOS/Linux

Install the single locked runtime dependency after cloning:

```sh
npm ci --ignore-scripts --audit=false
```

The lifecycle scripts never install system software.

## Install and update

Windows:

```powershell
./scripts/install.ps1
./scripts/update.ps1
```

macOS or Linux:

```sh
sh scripts/install.sh
sh scripts/update.sh
```

Preview with `-DryRun` in PowerShell or `--dry-run` in the POSIX/Node interface. Override destinations with `-HomePath` and `-CodexHome`, or `--home` and `--codex-home`.

The installer adds only shared root settings that are absent from `config.toml`. Existing values always win. An existing config is backed up before its first managed edit.

The schema-v2 manifest at `$CODEX_HOME/.codex-setup-manifest.json` records toolkit/runtime versions, installed paths, asset hashes, and the managed configuration-block hash. Schema-v1 manifests upgrade automatically.

During update:

- Unchanged managed files follow repository updates.
- Locally modified managed files are preserved as conflicts.
- Retired, unmodified assets are removed safely.
- `--force` or `-Force` backs up conflicts before replacement or removal.
- Credentials, sessions, logs, databases, and trust state are never managed.

## Diagnose and uninstall

```powershell
./scripts/doctor.ps1
./scripts/uninstall.ps1
```

```sh
sh scripts/doctor.sh
sh scripts/uninstall.sh
```

Doctor validates source and installed TOML, agent contracts, skill metadata and invocation policy, provenance, templates, safety rules, manifest integrity, drift, and sensitive filenames.

Uninstall removes only hash-matched managed files and the unchanged managed config block. Local modifications are preserved as conflicts. Forced removal creates adjacent timestamped backups.

Exit code `0` means success, `1` means invalid input or configuration, and `2` means warnings or preserved conflicts.

## Optional strict project workflow

The global workflow is adaptive. Initialize the strict template in a repository that needs the formal lifecycle for every implementation, plus explicit specialist handoffs and independent review gates:

```powershell
./scripts/init-workflow.ps1 -Target C:\path\to\project
```

```sh
sh scripts/init-workflow.sh --target /path/to/project
```

The command preflights every destination and makes no changes if an existing `AGENTS.md` or `.codex` file differs. Once copied, the project owns those files; global update does not rewrite them.

## Safety rules and limitations

Rules prompt before remote Git changes, destructive Git cleanup/reset operations, PR merges, releases, package publication, and common recursive deletions. Command rules evaluate argument prefixes and cannot guarantee coverage for every shell wrapper, alias, variable expansion, or PowerShell argument ordering. OS permissions, Codex sandboxing, review, and backups remain separate controls.

Hooks and MCP servers are not installed globally. They should be introduced only for a concrete workflow with understood trust, credentials, and endpoints.

## Development

```sh
npm test
npm run validate
```

GitHub Actions runs the Node 20/24 matrix on Windows and Ubuntu, lifecycle smoke tests, Codex execpolicy checks, ShellCheck, PSScriptAnalyzer, and actionlint. Dependencies and reusable actions are pinned.

## Provenance

The pack adapts selected mechanisms from the local MIT-licensed `skills`, `agentic-skills`, and `awesome-codex-subagents` clones. Exact reviewed revisions and usage are recorded in `sources.lock.json`, with retained license texts under `third_party/licenses`. The local multi-agent repository is used only as a conceptual reference because its clone declares no license. See `THIRD_PARTY_NOTICES.md`.

## Official references

- [Codex configuration](https://learn.chatgpt.com/docs/config-file/config-basic)
- [AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md)
- [Skills](https://learn.chatgpt.com/docs/build-skills)
- [Rules](https://learn.chatgpt.com/docs/agent-configuration/rules)
- [Subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents)
