import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";
import * as setupLib from "../setup-lib.mjs";

const repo = path.resolve(import.meta.dirname, "..");

function run(script, args = [], home, extraEnv = {}) {
  return spawnSync(process.execPath, [path.join(repo, script), ...args], {
    cwd: repo,
    encoding: "utf8",
    env: { ...process.env, ...(home ? { CODEX_SETUP_HOME: home } : {}), ...extraEnv },
  });
}

async function exists(target) {
  try {
    await readFile(target);
    return true;
  } catch (error) {
    if (error.code === "EISDIR") return true;
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

test("source doctor validates the distributable setup", () => {
  const result = run("doctor.mjs");
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /source setup is valid/i);
});

test("install, installed doctor, and safe uninstall preserve user content", async (t) => {
  const home = await mkdtemp(path.join(tmpdir(), "codex-setup-home-"));
  t.after(() => rm(home, { recursive: true, force: true }));

  const codex = path.join(home, ".codex");
  const agents = path.join(codex, "agents");
  await mkdir(agents, { recursive: true });
  await writeFile(path.join(codex, "AGENTS.md"), "# Personal rules\n\nKeep this.\n");
  await writeFile(path.join(agents, "backend-developer.toml"), "original backend\n");

  const install = run("install.mjs", [], home);
  assert.equal(install.status, 0, install.stderr || install.stdout);
  assert.equal(await exists(path.join(home, ".agents", "skills", "evaluate-idea", "SKILL.md")), true);
  assert.equal(await exists(path.join(agents, "reviewer.toml")), true);
  assert.equal(await exists(path.join(codex, "codex-setup-manifest.json")), true);

  const globalRules = await readFile(path.join(codex, "AGENTS.md"), "utf8");
  assert.match(globalRules, /# Personal rules/);
  assert.match(globalRules, /<!-- codex-setup:start -->/);
  assert.match(globalRules, /<!-- codex-setup:end -->/);

  const doctor = run("doctor.mjs", ["--installed"], home);
  assert.equal(doctor.status, 0, doctor.stderr || doctor.stdout);
  assert.match(doctor.stdout, /installed setup is valid/i);

  const modified = path.join(agents, "frontend-developer.toml");
  await writeFile(modified, "user modified after install\n");

  const uninstall = run("uninstall.mjs", [], home);
  assert.equal(uninstall.status, 0, uninstall.stderr || uninstall.stdout);
  assert.equal(await readFile(modified, "utf8"), "user modified after install\n");
  assert.equal(await readFile(path.join(agents, "backend-developer.toml"), "utf8"), "original backend\n");
  assert.equal(await readFile(path.join(codex, "AGENTS.md"), "utf8"), "# Personal rules\n\nKeep this.\n");
  assert.equal(await exists(path.join(agents, "reviewer.toml")), false);
});

test("templates are opt-in and never overwrite project documents", async (t) => {
  const home = await mkdtemp(path.join(tmpdir(), "codex-setup-home-"));
  const project = await mkdtemp(path.join(tmpdir(), "codex-setup-project-"));
  t.after(() => rm(home, { recursive: true, force: true }));
  t.after(() => rm(project, { recursive: true, force: true }));
  await writeFile(path.join(project, "PRODUCT.md"), "existing product\n");

  const install = run("install.mjs", ["--with-templates", project], home);
  assert.equal(install.status, 0, install.stderr || install.stdout);
  assert.equal(await readFile(path.join(project, "PRODUCT.md"), "utf8"), "existing product\n");
  for (const name of ["ARCHITECTURE.md", "PLAN.md", "PROGRESS.md"]) {
    assert.equal(await exists(path.join(project, name)), true, `${name} was not created`);
  }
});

test("uninstall refuses manifest entries outside managed roots", async (t) => {
  const home = await mkdtemp(path.join(tmpdir(), "codex-setup-home-"));
  t.after(() => rm(home, { recursive: true, force: true }));
  const install = run("install.mjs", [], home);
  assert.equal(install.status, 0, install.stderr || install.stdout);

  const sentinel = path.join(home, "must-not-delete.txt");
  await writeFile(sentinel, "safe\n");
  const manifestPath = path.join(home, ".codex", "codex-setup-manifest.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  manifest.entries.unshift({ target: sentinel, backup: null, installedHash: "ignored" });
  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

  const uninstall = run("uninstall.mjs", [], home);
  assert.notEqual(uninstall.status, 0);
  assert.match(uninstall.stderr, /outside managed roots/i);
  assert.equal(await readFile(sentinel, "utf8"), "safe\n");
});

test("installed doctor rejects an incomplete manifest", async (t) => {
  const home = await mkdtemp(path.join(tmpdir(), "codex-setup-home-"));
  t.after(() => rm(home, { recursive: true, force: true }));
  const install = run("install.mjs", [], home);
  assert.equal(install.status, 0, install.stderr || install.stdout);

  const manifestPath = path.join(home, ".codex", "codex-setup-manifest.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  manifest.entries.pop();
  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

  const doctor = run("doctor.mjs", ["--installed"], home);
  assert.notEqual(doctor.status, 0);
  assert.match(doctor.stderr, /missing manifest target/i);
});

test("failed install rolls back managed files and global guidance", async (t) => {
  const home = await mkdtemp(path.join(tmpdir(), "codex-setup-home-"));
  const project = await mkdtemp(path.join(tmpdir(), "codex-setup-project-"));
  t.after(() => rm(home, { recursive: true, force: true }));
  t.after(() => rm(project, { recursive: true, force: true }));
  await mkdir(path.join(home, ".codex", "agents"), { recursive: true });
  await writeFile(path.join(home, ".codex", "AGENTS.md"), "original guidance\n");
  await writeFile(path.join(home, ".codex", "agents", "backend-developer.toml"), "original backend\n");

  const install = run("install.mjs", ["--with-templates", project], home, {
    NODE_ENV: "test",
    CODEX_SETUP_TEST_FAIL_AT: "after-managed",
  });
  assert.notEqual(install.status, 0);
  assert.match(install.stderr, /test failure after managed changes/i);
  assert.equal(await readFile(path.join(home, ".codex", "AGENTS.md"), "utf8"), "original guidance\n");
  assert.equal(await readFile(path.join(home, ".codex", "agents", "backend-developer.toml"), "utf8"), "original backend\n");
  assert.equal(await exists(path.join(home, ".codex", "agents", "reviewer.toml")), false);
  assert.equal(await exists(path.join(home, ".codex", "codex-setup-manifest.json")), false);
  assert.equal(await exists(path.join(project, "PRODUCT.md")), false);
});

test("failed upgrade restores the previous manifest and clean installation", async (t) => {
  const home = await mkdtemp(path.join(tmpdir(), "codex-setup-home-"));
  t.after(() => rm(home, { recursive: true, force: true }));
  const first = run("install.mjs", [], home);
  assert.equal(first.status, 0, first.stderr || first.stdout);
  const manifestPath = path.join(home, ".codex", "codex-setup-manifest.json");
  const previousManifest = await readFile(manifestPath, "utf8");

  const upgrade = run("install.mjs", [], home, {
    NODE_ENV: "test",
    CODEX_SETUP_TEST_FAIL_AT: "after-managed",
  });
  assert.notEqual(upgrade.status, 0);
  assert.equal(await readFile(manifestPath, "utf8"), previousManifest);
  const doctor = run("doctor.mjs", ["--installed"], home);
  assert.equal(doctor.status, 0, doctor.stderr || doctor.stdout);
});

test("rollback preflights missing backups before removing targets", async (t) => {
  const home = await mkdtemp(path.join(tmpdir(), "codex-setup-home-"));
  t.after(() => rm(home, { recursive: true, force: true }));
  const loc = setupLib.locations(home);
  const target = path.join(loc.agents, "backend-developer.toml");
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, "must survive\n");
  const recovery = {
    version: 1,
    state: "installing",
    entries: [{ target, existed: true, rollback: path.join(loc.backups, "missing") }],
    globalTouched: false,
    globalExisted: false,
    globalRollback: null,
    templates: [],
    templateRoot: null,
  };

  await assert.rejects(setupLib.rollbackInstallation(recovery, loc), /missing rollback backup/i);
  assert.equal(await readFile(target, "utf8"), "must survive\n");
});

test("atomic JSON writes replace the manifest without leaving temp files", async (t) => {
  const home = await mkdtemp(path.join(tmpdir(), "codex-setup-home-"));
  t.after(() => rm(home, { recursive: true, force: true }));
  const target = path.join(home, ".codex", "manifest.json");
  await setupLib.writeJson(target, { version: 1 });
  await setupLib.writeJson(target, { version: 2 });
  assert.deepEqual(JSON.parse(await readFile(target, "utf8")), { version: 2 });
  assert.deepEqual((await readdir(path.dirname(target))).filter((name) => name.includes(".tmp-")), []);
});

test("atomic text writes replace guidance without leaving temp files", async (t) => {
  const home = await mkdtemp(path.join(tmpdir(), "codex-setup-home-"));
  t.after(() => rm(home, { recursive: true, force: true }));
  const target = path.join(home, ".codex", "AGENTS.md");
  await setupLib.writeTextAtomic(target, "first\n");
  await setupLib.writeTextAtomic(target, "second\n");
  assert.equal(await readFile(target, "utf8"), "second\n");
  assert.deepEqual((await readdir(path.dirname(target))).filter((name) => name.includes(".tmp-")), []);
});

test("template journaling removes a partial opt-in template copy", async (t) => {
  const home = await mkdtemp(path.join(tmpdir(), "codex-setup-home-"));
  const project = await mkdtemp(path.join(tmpdir(), "codex-setup-project-"));
  t.after(() => rm(home, { recursive: true, force: true }));
  t.after(() => rm(project, { recursive: true, force: true }));
  await writeFile(path.join(project, "PRODUCT.md"), "keep existing\n");

  const install = run("install.mjs", ["--with-templates", project], home, {
    NODE_ENV: "test",
    CODEX_SETUP_TEST_FAIL_AT: "after-first-template",
  });
  assert.notEqual(install.status, 0);
  assert.match(install.stderr, /test failure after first template/i);
  assert.equal(await readFile(path.join(project, "PRODUCT.md"), "utf8"), "keep existing\n");
  for (const name of ["ARCHITECTURE.md", "PLAN.md", "PROGRESS.md"]) {
    assert.equal(await exists(path.join(project, name)), false);
  }
});

test("uninstall recovers an interrupted upgrade before removing the prior installation", async (t) => {
  const home = await mkdtemp(path.join(tmpdir(), "codex-setup-home-"));
  t.after(() => rm(home, { recursive: true, force: true }));
  const first = run("install.mjs", [], home);
  assert.equal(first.status, 0, first.stderr || first.stdout);

  const loc = setupLib.locations(home);
  const previous = JSON.parse(await readFile(loc.manifest, "utf8"));
  const target = path.join(loc.agents, "backend-developer.toml");
  const original = await readFile(target, "utf8");
  const rollback = path.join(loc.backups, "interrupted", "backend-developer.toml");
  await mkdir(path.dirname(rollback), { recursive: true });
  await writeFile(rollback, original);
  await writeFile(target, "partial upgrade\n");
  await setupLib.writeJson(loc.manifest, {
    version: 1,
    state: "installing",
    entries: [{ target, existed: true, rollback, backup: null }],
    globalTouched: false,
    globalExisted: false,
    globalRollback: null,
    previousManifest: previous,
    templateRoot: null,
    templates: [],
  });

  const uninstall = run("uninstall.mjs", [], home);
  assert.equal(uninstall.status, 0, uninstall.stderr || uninstall.stdout);
  assert.equal(await exists(loc.manifest), false);
  assert.equal(await exists(path.join(loc.agents, "reviewer.toml")), false);
  assert.equal(await exists(loc.globalAgents), false);
});

test("rerun uninstall restores a collision backup when its managed target is already missing", async (t) => {
  const home = await mkdtemp(path.join(tmpdir(), "codex-setup-home-"));
  t.after(() => rm(home, { recursive: true, force: true }));
  const target = path.join(home, ".codex", "agents", "backend-developer.toml");
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, "original backend\n");
  const install = run("install.mjs", [], home);
  assert.equal(install.status, 0, install.stderr || install.stdout);
  const manifest = JSON.parse(await readFile(path.join(home, ".codex", "codex-setup-manifest.json"), "utf8"));
  const entry = manifest.entries.find((item) => item.target === target);
  assert.ok(entry.backup);
  await rm(target, { force: true });

  const uninstall = run("uninstall.mjs", [], home);
  assert.equal(uninstall.status, 0, uninstall.stderr || uninstall.stdout);
  assert.equal(await readFile(target, "utf8"), "original backend\n");
});

test("installer rejects linked managed ancestors without touching their destination", async (t) => {
  const home = await mkdtemp(path.join(tmpdir(), "codex-setup-home-"));
  const outside = await mkdtemp(path.join(tmpdir(), "codex-setup-outside-"));
  t.after(() => rm(home, { recursive: true, force: true }));
  t.after(() => rm(outside, { recursive: true, force: true }));
  await writeFile(path.join(outside, "sentinel.txt"), "safe\n");
  await symlink(outside, path.join(home, ".codex"), process.platform === "win32" ? "junction" : "dir");

  const install = run("install.mjs", [], home);
  assert.notEqual(install.status, 0);
  assert.match(install.stderr, /linked managed path/i);
  assert.equal(await readFile(path.join(outside, "sentinel.txt"), "utf8"), "safe\n");
  assert.equal(await exists(path.join(outside, "agents")), false);
});

test("uninstall rejects a manifest without integrity hashes and preserves guidance", async (t) => {
  const home = await mkdtemp(path.join(tmpdir(), "codex-setup-home-"));
  t.after(() => rm(home, { recursive: true, force: true }));
  const install = run("install.mjs", [], home);
  assert.equal(install.status, 0, install.stderr || install.stdout);
  const loc = setupLib.locations(home);
  const manifest = JSON.parse(await readFile(loc.manifest, "utf8"));
  delete manifest.globalAgentsHash;
  delete manifest.entries[0].installedHash;
  await setupLib.writeJson(loc.manifest, manifest);
  const guidance = await readFile(loc.globalAgents, "utf8");

  const uninstall = run("uninstall.mjs", [], home);
  assert.notEqual(uninstall.status, 0);
  assert.match(uninstall.stderr, /invalid .*hash/i);
  assert.equal(await readFile(loc.globalAgents, "utf8"), guidance);
});

test("recovery validation requires consistent boolean metadata before rollback", async (t) => {
  const home = await mkdtemp(path.join(tmpdir(), "codex-setup-home-"));
  t.after(() => rm(home, { recursive: true, force: true }));
  const loc = setupLib.locations(home);
  const target = path.join(loc.agents, "backend-developer.toml");
  const invalid = {
    version: 1,
    state: "installing",
    entries: [{ target, rollback: null }],
    globalTouched: true,
    globalExisted: true,
    globalRollback: null,
    previousManifest: null,
    templateRoot: null,
    templates: [],
  };
  const errors = setupLib.validateRecoveryManifest(invalid, loc);
  assert.ok(errors.some((error) => /invalid existed flag/i.test(error)));
  assert.ok(errors.some((error) => /missing global rollback backup/i.test(error)));
});

test("uninstall preserves a user-edited managed AGENTS block", async (t) => {
  const home = await mkdtemp(path.join(tmpdir(), "codex-setup-home-"));
  t.after(() => rm(home, { recursive: true, force: true }));
  const install = run("install.mjs", [], home);
  assert.equal(install.status, 0, install.stderr || install.stdout);
  const guidancePath = path.join(home, ".codex", "AGENTS.md");
  const guidance = await readFile(guidancePath, "utf8");
  await writeFile(guidancePath, guidance.replace("# Development Principles", "# My edited development principles"));

  const uninstall = run("uninstall.mjs", [], home);
  assert.equal(uninstall.status, 0, uninstall.stderr || uninstall.stdout);
  assert.match(uninstall.stderr, /preserved modified managed AGENTS block/i);
  assert.match(await readFile(guidancePath, "utf8"), /My edited development principles/);
});

test("validators reject unclosed skill frontmatter and TOML instructions", () => {
  assert.deepEqual(setupLib.validateSkillContent("example", "---\nname: example\ndescription: broken\n# body\n"), ["example has invalid frontmatter"]);
  assert.deepEqual(setupLib.validateAgentContent("example", 'name = "example"\ndescription = "broken"\ndeveloper_instructions = """\nunclosed\n'), ["example has unclosed developer_instructions"]);
  assert.deepEqual(setupLib.validateAgentContent("example", 'name = "example"\ndescription = "broken"\nunknown = true\ndeveloper_instructions = """\nvalid\n"""\n'), ["example contains invalid TOML content: unknown = true"]);
  assert.deepEqual(setupLib.validateAgentContent("example", 'name = "example"\ndescription = "broken"\ndeveloper_instructions = """\ninvalid """ content\n"""\n'), ["example contains invalid TOML delimiter in developer_instructions"]);
});
