import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test, { after } from "node:test";
import { fileURLToPath } from "node:url";
import { discoverSkillFiles, validateFrontmatter } from "../scripts/codex-setup.mjs";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPT = join(REPO_ROOT, "scripts", "codex-setup.mjs");
const temporaryRoots = [];
const EXPECTED_SKILLS = [
  "agent-deep-links", "brand-guidelines", "canvas-design", "changelog-generator", "checklist-plan",
  "code-review", "codebase-design", "competitive-ads-extractor", "content-research-writer", "create-plan",
  "diagnosing-bugs", "domain-name-brainstormer", "email-draft-polish", "file-organizer", "gh-address-comments",
  "gh-fix-ci", "handoff", "helium-mcp", "image-enhancer", "implement-plan", "internal-comms",
  "invoice-organizer", "langsmith-fetch", "lead-research-assistant", "linear", "mcp-builder",
  "meeting-insights-analyzer", "meeting-notes-and-actions", "notion-knowledge-capture",
  "notion-meeting-intelligence", "notion-research-documentation", "notion-spec-to-implementation", "paperjsx",
  "raffle-winner-picker", "research", "slack-gif-creator", "spreadsheet-formula-helper", "support-ticket-triage",
  "tailored-resume-generator", "task-breakdown", "tdd", "theme-factory", "webapp-testing", "write-pr",
  "write-spec", "youtube-downloader",
].sort();

after(() => {
  for (const root of temporaryRoots) rmSync(root, { recursive: true, force: true });
});

function environment() {
  const root = mkdtempSync(join(tmpdir(), "codex setup tests "));
  temporaryRoots.push(root);
  const home = join(root, "home with spaces");
  const codexHome = join(home, ".codex");
  return { root, home, codexHome };
}

function run(command, state, extra = []) {
  return spawnSync(process.execPath, [SCRIPT, command, "--home", state.home, "--codex-home", state.codexHome, ...extra], {
    cwd: REPO_ROOT,
    encoding: "utf8",
  });
}

test("clean install, schema v2 manifest, and idempotency", () => {
  const state = environment();
  const first = run("install", state);
  assert.equal(first.status, 0, first.stderr);
  const config = join(state.codexHome, "config.toml");
  const agent = join(state.codexHome, "agents", "architect.toml");
  const skill = join(state.home, ".agents", "skills", "code-review", "SKILL.md");
  const checklistPlan = join(state.home, ".agents", "skills", "checklist-plan", "SKILL.md");
  const manifestPath = join(state.codexHome, ".codex-setup-manifest.json");
  for (const path of [config, agent, skill, checklistPlan, manifestPath]) assert.equal(existsSync(path), true, path);
  assert.match(readFileSync(config, "utf8"), /approval_policy = "on-request"/);
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  assert.equal(manifest.schema_version, 2);
  assert.equal(manifest.toolkit_version, "2.0.0");
  assert.ok(manifest.config.block_sha256);

  const before = new Map([config, agent, manifestPath].map((path) => [path, readFileSync(path)]));
  const second = run("install", state);
  assert.equal(second.status, 0, second.stderr);
  assert.match(second.stdout, /No changes required/);
  for (const [path, content] of before) assert.deepEqual(readFileSync(path), content);
});

test("existing nested config is preserved and backed up", () => {
  const state = environment();
  mkdirSync(state.codexHome, { recursive: true });
  const config = join(state.codexHome, "config.toml");
  writeFileSync(config, 'approval_policy = "never"\n\n[features]\nhooks = true\n');
  const result = run("install", state);
  assert.equal(result.status, 0, result.stderr);
  const text = readFileSync(config, "utf8");
  assert.match(text, /approval_policy = "never"/);
  assert.match(text, /sandbox_mode = "workspace-write"/);
  assert.match(text, /\[features\]\nhooks = true/);
  assert.equal(readdirSync(state.codexHome).filter((name) => name.startsWith("config.toml.bak.")).length, 1);
  assert.match(result.stdout, /PRESERVE config/);
});

test("modified managed file conflicts and force creates a backup", () => {
  const state = environment();
  assert.equal(run("install", state).status, 0);
  const agent = join(state.codexHome, "agents", "architect.toml");
  writeFileSync(agent, "local customization\n");
  const conflict = run("update", state);
  assert.equal(conflict.status, 2);
  assert.equal(readFileSync(agent, "utf8"), "local customization\n");
  const forced = run("update", state, ["--force"]);
  assert.equal(forced.status, 0, forced.stderr);
  assert.deepEqual(readFileSync(agent), readFileSync(join(REPO_ROOT, "agents", "architect.toml")));
  assert.equal(readdirSync(dirname(agent)).filter((name) => name.startsWith("architect.toml.bak.")).length, 1);
});

test("dry run writes nothing", () => {
  const state = environment();
  const result = run("install", state, ["--dry-run"]);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(existsSync(state.home), false);
  assert.match(result.stdout, /WOULD/);
});

test("unmanaged global guidance and rules are preserved as conflicts", () => {
  const state = environment();
  const rulesDirectory = join(state.codexHome, "rules");
  mkdirSync(rulesDirectory, { recursive: true });
  const guidance = join(state.codexHome, "AGENTS.md");
  const rules = join(rulesDirectory, "default.rules");
  writeFileSync(guidance, "");
  writeFileSync(rules, "local rules\n");

  const result = run("install", state);

  assert.equal(result.status, 2);
  assert.equal(readFileSync(guidance, "utf8"), "");
  assert.equal(readFileSync(rules, "utf8"), "local rules\n");
  assert.match(result.stdout, /CONFLICT .*AGENTS\.md/);
  assert.match(result.stdout, /CONFLICT .*default\.rules/);
});

test("doctor rejects invalid installed TOML", () => {
  const state = environment();
  assert.equal(run("install", state).status, 0);
  writeFileSync(join(state.codexHome, "config.toml"), "[invalid\n");
  const result = run("doctor", state);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /invalid installed configuration/);
});

test("safe uninstall removes managed assets and config block", () => {
  const state = environment();
  assert.equal(run("install", state).status, 0);
  const result = run("uninstall", state);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(existsSync(join(state.codexHome, "AGENTS.md")), false);
  assert.equal(existsSync(join(state.home, ".agents", "skills", "code-review", "SKILL.md")), false);
  assert.equal(existsSync(join(state.codexHome, ".codex-setup-manifest.json")), false);
  assert.doesNotMatch(readFileSync(join(state.codexHome, "config.toml"), "utf8"), /codex-setup managed defaults/);
});

test("uninstall preserves local modifications until forced", () => {
  const state = environment();
  assert.equal(run("install", state).status, 0);
  const agent = join(state.codexHome, "agents", "reviewer.toml");
  writeFileSync(agent, "local reviewer\n");
  const conflict = run("uninstall", state);
  assert.equal(conflict.status, 2);
  assert.equal(readFileSync(agent, "utf8"), "local reviewer\n");
  const forced = run("uninstall", state, ["--force"]);
  assert.equal(forced.status, 0, forced.stderr);
  assert.equal(existsSync(agent), false);
  assert.equal(readdirSync(dirname(agent)).some((name) => name.startsWith("reviewer.toml.bak.")), true);
});

test("schema v1 manifest upgrades without replacing unchanged assets", () => {
  const state = environment();
  assert.equal(run("install", state).status, 0);
  const manifestPath = join(state.codexHome, ".codex-setup-manifest.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  writeFileSync(manifestPath, `${JSON.stringify({ schema_version: 1, source_version: manifest.source_version, files: manifest.files }, null, 2)}\n`);
  const result = run("update", state);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(readFileSync(manifestPath, "utf8")).schema_version, 2);
});

test("update removes an unmodified retired asset", () => {
  const state = environment();
  assert.equal(run("install", state).status, 0);
  const retired = join(state.codexHome, "agents", "retired.toml");
  const content = "retired asset\n";
  writeFileSync(retired, content);
  const manifestPath = join(state.codexHome, ".codex-setup-manifest.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  manifest.files["codex:agents/retired.toml"] = {
    source: "agents/retired.toml",
    destination: retired,
    sha256: createHash("sha256").update(content).digest("hex"),
  };
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  const result = run("update", state);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(existsSync(retired), false);
  assert.doesNotMatch(readFileSync(manifestPath, "utf8"), /retired\.toml/);
});

test("uninstall preserves a modified managed config block", () => {
  const state = environment();
  assert.equal(run("install", state).status, 0);
  const config = join(state.codexHome, "config.toml");
  writeFileSync(config, readFileSync(config, "utf8").replace('sandbox_mode = "workspace-write"', 'sandbox_mode = "danger-full-access"'));
  const result = run("uninstall", state);
  assert.equal(result.status, 2);
  assert.match(readFileSync(config, "utf8"), /danger-full-access/);
  assert.equal(existsSync(join(state.codexHome, ".codex-setup-manifest.json")), true);
});

test("update does not adopt a modified managed config block", () => {
  const state = environment();
  assert.equal(run("install", state).status, 0);
  const config = join(state.codexHome, "config.toml");
  writeFileSync(config, readFileSync(config, "utf8").replace('sandbox_mode = "workspace-write"', 'sandbox_mode = "danger-full-access"'));
  const update = run("update", state);
  assert.equal(update.status, 2);
  assert.match(readFileSync(config, "utf8"), /danger-full-access/);
  const doctor = run("doctor", state);
  assert.equal(doctor.status, 2);
  assert.match(doctor.stdout, /managed configuration block has local changes/);
});

test("strict workflow initializes atomically and rejects conflicts", () => {
  const state = environment();
  const target = join(state.root, "project");
  mkdirSync(join(target, ".git"), { recursive: true });
  const preview = spawnSync(process.execPath, [SCRIPT, "init-workflow", "--target", target, "--dry-run"], { cwd: REPO_ROOT, encoding: "utf8" });
  assert.equal(preview.status, 0, preview.stderr);
  assert.equal(existsSync(join(target, "AGENTS.md")), false);
  const installed = spawnSync(process.execPath, [SCRIPT, "init-workflow", "--target", target], { cwd: REPO_ROOT, encoding: "utf8" });
  assert.equal(installed.status, 0, installed.stderr);
  assert.equal(existsSync(join(target, ".codex", "agents", "tester.toml")), true);

  const conflictTarget = join(state.root, "conflict-project");
  mkdirSync(join(conflictTarget, ".git"), { recursive: true });
  writeFileSync(join(conflictTarget, "AGENTS.md"), "existing\n");
  const conflict = spawnSync(process.execPath, [SCRIPT, "init-workflow", "--target", conflictTarget], { cwd: REPO_ROOT, encoding: "utf8" });
  assert.equal(conflict.status, 2);
  assert.equal(existsSync(join(conflictTarget, ".codex")), false);
});

test("source validation confirms the curated skill inventory and metadata", () => {
  const actualSkills = readdirSync(join(REPO_ROOT, "skills"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(REPO_ROOT, "skills", entry.name, "SKILL.md")))
    .map((entry) => entry.name)
    .sort();
  assert.deepEqual(actualSkills, EXPECTED_SKILLS);

  const result = spawnSync(process.execPath, [SCRIPT, "doctor", "--source-only"], { cwd: REPO_ROOT, encoding: "utf8" });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  assert.match(result.stdout, /Doctor found no problems/);
});

test("front matter validation accepts Windows CRLF files", () => {
  const state = environment();
  const skill = join(state.root, "crlf-skill", "SKILL.md");
  mkdirSync(dirname(skill), { recursive: true });
  writeFileSync(skill, "---\r\nname: crlf-skill\r\ndescription: Cross-platform front matter\r\n---\r\n", "utf8");

  assert.deepEqual(validateFrontmatter(skill), {
    name: "crlf-skill",
    description: "Cross-platform front matter",
  });
});

test("skill discovery separates direct skills from nested collections", () => {
  const state = environment();
  const skillsRoot = join(state.root, "skills");
  const direct = join(skillsRoot, "direct", "SKILL.md");
  const nested = join(skillsRoot, "collection", "nested", "SKILL.md");
  mkdirSync(dirname(direct), { recursive: true });
  mkdirSync(dirname(nested), { recursive: true });
  writeFileSync(direct, "", "utf8");
  writeFileSync(nested, "", "utf8");

  const discovered = discoverSkillFiles(skillsRoot);
  assert.deepEqual(discovered.direct, [direct]);
  assert.deepEqual(discovered.nested, [nested]);
});

test("global guidance defines the adaptive approval workflow", () => {
  const guidance = readFileSync(join(REPO_ROOT, "AGENTS.md"), "utf8");

  assert.match(guidance, /DISCOVERY -> SPECIFICATION_AND_PLAN -> AWAITING_APPROVAL -> IMPLEMENTING -> VERIFYING -> REVIEWING -> COMPLETE/);
  assert.match(guidance, /Only explicit approval of that exact version authorizes implementation/);
  assert.match(guidance, /Material changes invalidate approval/);
  assert.match(guidance, /Straightforward implementation/);
  assert.match(guidance, /security, schema, dependency, compatibility, migration, or public-interface decision/);
  assert.match(guidance, /Verification and review remain required/);
  assert.match(guidance, /\$implement-plan/);
  assert.match(guidance, /\$code-review/);
});

test("checklist plan is an explicit-only global workflow", () => {
  const guidance = readFileSync(join(REPO_ROOT, "AGENTS.md"), "utf8");
  const skill = readFileSync(join(REPO_ROOT, "skills", "checklist-plan", "SKILL.md"), "utf8");
  const metadata = readFileSync(join(REPO_ROOT, "skills", "checklist-plan", "agents", "openai.yaml"), "utf8");

  assert.match(guidance, /make a checklist plan/);
  assert.match(guidance, /\$checklist-plan/);
  assert.match(guidance, /Never invoke it automatically/);
  assert.match(skill, /- \[ \] C1/);
  assert.match(skill, /- \[x\] C\d+/);
  assert.match(skill, /explicit approval of that exact plan version/);
  assert.match(metadata, /allow_implicit_invocation:\s+false/);
});
