# Codex Setup

A global Codex workflow for concise product planning, deliberate implementation, and independent review. It is optimized for web, backend, TypeScript, and Expo/React Native development.

The root `skills/` and `agents/` directories are distribution sources. The installer copies them to Codex's personal discovery locations; Codex does not load them directly from this repository.

## What is included

- Seven workflow skills: brainstorming, idea evaluation, scope planning, conditional system design, detailed planning, implementation, and review.
- Six routed agents: frontend, backend, Expo/React Native, TypeScript, general implementation, and reviewer.
- Global guidance in `AGENTS.md`.
- Optional project-knowledge templates.
- Cross-platform install, validation, upgrade, rollback, and uninstall tooling.
- CI validation on Windows and Ubuntu.
- Optional Codex and MCP configuration examples with no credentials.

## Requirements

- Node.js 24 or newer.
- A local Codex client that supports skills and custom agents.
- Windows, macOS, or Linux.

## Install

From this repository:

```powershell
node doctor.mjs
node install.mjs
node doctor.mjs --installed
```

Start a new Codex session after installation so discovery is refreshed.

The default installation is:

| Source | Installed location |
| --- | --- |
| `skills/<name>/` | `~/.agents/skills/<name>/` |
| `agents/<name>.toml` | `~/.codex/agents/<name>.toml` |
| `AGENTS.md` | Managed block inside `~/.codex/AGENTS.md` |

The installer also writes `~/.codex/codex-setup-manifest.json`. Existing colliding skills or agents are backed up under `~/.codex/codex-setup-backups/`.

To use a temporary or alternate user profile root:

```powershell
node install.mjs --home C:\path\to\profile
node doctor.mjs --installed --home C:\path\to\profile
```

`CODEX_SETUP_HOME` provides the same profile-root override. This package-specific setting is not the Codex `CODEX_HOME` setting.

## Optional project documents

Create only the missing knowledge files in a target project:

```powershell
node install.mjs --with-templates C:\path\to\project
```

This may add:

- `PRODUCT.md` — purpose, success criteria, and non-goals.
- `ARCHITECTURE.md` — approved durable technical decisions.
- `PLAN.md` — the current short checklist and detailed-plan pointer.
- `PROGRESS.md` — completed, active, and blocked work.

Existing files are never overwritten. Once copied, these documents belong to the project and are not removed by uninstall.

## Workflow

```text
Unclear idea -> $brainstorming -> chosen idea
Chosen idea -> $evaluate-idea -> $create-plan
                              -> architecture affected?
                                 no  -> $write-implementation-plan
                                 yes -> $system-design -> $write-implementation-plan
                              -> explicit plan approval
                              -> $implement -> verification -> $code-review
                              -> human review
```

Work proceeds in small increments. The user-facing plan stays short; implementation detail belongs in the versioned agent-facing plan. Product code is not edited until the user explicitly approves that detailed plan version.

### Skills

| Invocation | Purpose |
| --- | --- |
| `$brainstorming` | Explore possibilities only when no concrete idea has been chosen. |
| `$evaluate-idea` | Interview the user and stress-test a chosen idea. |
| `$create-plan` | Agree on a tiny, outcome-focused checklist. |
| `$system-design` | Resolve consequential architecture decisions only when needed. |
| `$write-implementation-plan` | Convert approved decisions into a detailed agent-facing plan. |
| `$implement` | Execute an explicitly approved plan, verify it, and coordinate review. |
| `$code-review` | Review changes against the approved plan and repository rules. |

These are skill invocations, not slash commands.

### Agent routing

| Work | Agent |
| --- | --- |
| Expo or React Native | `expo-react-native-expert` |
| Web UI | `frontend-developer` |
| Backend or persistence | `backend-developer` |
| Type-system-only | `typescript-pro` |
| Cross-layer or general | `implementation` |
| Independent review | `reviewer` |

One implementation agent owns a coherent increment. The reviewer inspects it afterward and is instructed not to edit.

Project-level `AGENTS.md` files remain the place for framework rules, commands, architecture constraints, and verification requirements. More specific project guidance overrides these global defaults.

## Optional Codex configuration

`config.example.toml` contains an agent concurrency setting, the official OpenAI documentation MCP server, and commented placeholders for GitHub and browser integrations.

Copy only settings you need into `~/.codex/config.toml`. The installer deliberately does not change Codex configuration, install MCP servers, or handle credentials.

## Upgrade

Pull or replace this repository, validate it, and rerun the installer:

```powershell
node doctor.mjs
node install.mjs
node doctor.mjs --installed
```

Upgrade stops if managed installed content was edited, deleted, linked, or otherwise differs from its manifest. Resolve or preserve those changes before retrying. Interrupted installs are detected and rolled back on the next install or uninstall attempt.

## Uninstall

```powershell
node uninstall.mjs
```

For an alternate profile:

```powershell
node uninstall.mjs --home C:\path\to\profile
```

Uninstall removes unchanged managed content and restores collision backups. Modified installed paths and an edited managed `AGENTS.md` block are preserved and reported instead of being deleted. Project templates and manually copied `config.toml` settings are not removed.

## Validate the package

```powershell
node doctor.mjs
node --test
```

`doctor.mjs` validates the source inventory, skill frontmatter, agent TOML, templates, routing references, and required setup files. `node --test` exercises installation, collision recovery, rollback, integrity checks, template safety, and uninstall behavior.

Use this after installation:

```powershell
node doctor.mjs --installed
```

It verifies the manifest, installed hashes, backups, and managed global-guidance block. CI runs the source doctor and test suite with Node 24 on Windows and Ubuntu.

## Safety boundaries

- Approval gates and reviewer separation are instructions, not hard enforcement. This package does not install hooks.
- Custom agents inherit the parent session's sandbox, approval mode, tools, and external permissions. The reviewer profile is not a security boundary.
- Installation does not grant permission to create branches, commit, push, open pull requests, publish, deploy, or mutate external systems.
- The installer rejects symbolic links in managed paths and refuses unsafe or incomplete manifests.
- Keep the default Codex permissions unless a trusted project requires broader access.

If hard enforcement is later required, add reviewed, cross-platform hooks for plan approval, protected files, review completion, or decision persistence. Do not assume those controls exist until they are installed and tested.

## Troubleshooting

- `Source setup is valid.` means the distribution is internally consistent; it does not mean it is installed.
- `Installation manifest not found` means the selected profile root has no managed installation.
- `Modified installed path` means a managed file changed after installation. Preserve or reconcile it before upgrading.
- `Linked managed path is not allowed` means a managed path or ancestor is a symbolic link. Use ordinary directories for this installer.
- If an installation was interrupted, rerun `node install.mjs` or `node uninstall.mjs`; recovery data in the manifest is used automatically.

## Repository layout

```text
AGENTS.md                 Global workflow guidance
agents/                   Custom-agent distribution sources
skills/                   Skill distribution sources
templates/                Optional project documents
config.example.toml       Opt-in Codex/MCP examples
install.mjs               Installer and upgrader
uninstall.mjs             Safe managed uninstall
doctor.mjs                Source or installed-state validation
setup-lib.mjs             Shared validation and recovery logic
test/setup.test.mjs       End-to-end setup tests
.github/workflows/        Cross-platform CI
```

Official references: [skills](https://learn.chatgpt.com/docs/build-skills), [custom agents](https://learn.chatgpt.com/docs/agent-configuration/subagents), [AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md), and [Codex configuration](https://learn.chatgpt.com/docs/config-file/config-basic).
