#!/usr/bin/env node
import { cp, mkdir, readFile, rm, stat } from "node:fs/promises";
import path from "node:path";
import {
  assertSafeManagedLayout,
  copyManaged,
  expectedAgents,
  expectedSkills,
  expectedTemplates,
  locations,
  mergeManagedBlock,
  parseArgs,
  pathExists,
  readJson,
  repoRoot,
  rollbackInstallation,
  extractManagedBlock,
  hashText,
  validateInstalled,
  validateManifest,
  validateRecoveryManifest,
  validateSource,
  writeJson,
  writeTextAtomic,
} from "./setup-lib.mjs";

let recovery = null;
let recoveryLocations = null;
let activeBackupRoot = null;

try {
  const options = parseArgs(process.argv.slice(2));
  if (options.installed) throw new Error("--installed is only valid for doctor.mjs");
  const sourceErrors = await validateSource(repoRoot);
  if (sourceErrors.length) throw new Error(`Source validation failed:\n${sourceErrors.join("\n")}`);

  const loc = locations(options.home);
  await assertSafeManagedLayout(options.home);
  recoveryLocations = loc;
  if (options.templates && await pathExists(options.templates) && !(await stat(options.templates)).isDirectory()) {
    throw new Error(`Template target is not a directory: ${options.templates}`);
  }

  let previous = await readJson(loc.manifest, null);
  if (previous?.state === "installing") {
    const recoveryErrors = validateRecoveryManifest(previous, loc);
    if (recoveryErrors.length) throw new Error(recoveryErrors.join("\n"));
    await rollbackInstallation(previous, loc);
    const recoveredPrevious = previous.previousManifest ?? null;
    if (recoveredPrevious) await writeJson(loc.manifest, recoveredPrevious);
    else await rm(loc.manifest, { force: true });
    previous = recoveredPrevious;
  }
  if (previous) {
    const previousErrors = validateManifest(previous, loc);
    if (previousErrors.length) throw new Error(previousErrors.join("\n"));
    const installedErrors = await validateInstalled(options.home);
    if (installedErrors.length) throw new Error(`Existing installation is not clean:\n${installedErrors.join("\n")}`);
  }
  previous ??= { entries: [] };
  const previousByTarget = new Map(previous.entries.map((entry) => [entry.target, entry]));
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupRoot = path.join(loc.backups, stamp);
  activeBackupRoot = backupRoot;
  const entries = [];
  recovery = {
    version: 1,
    state: "installing",
    entries: [],
    globalTouched: false,
    globalExisted: false,
    globalRollback: null,
    previousManifest: previous.entries.length ? previous : null,
    templateRoot: options.templates,
    templates: [],
  };
  await writeJson(loc.manifest, recovery);
  const prepare = async (entry) => {
    recovery.entries.push(entry);
    await writeJson(loc.manifest, recovery);
  };

  for (const name of expectedSkills) {
    const target = path.join(loc.skills, name);
    entries.push(await copyManaged(path.join(repoRoot, "skills", name), target, backupRoot, previousByTarget.get(target), prepare));
  }
  for (const name of expectedAgents) {
    const target = path.join(loc.agents, `${name}.toml`);
    entries.push(await copyManaged(path.join(repoRoot, "agents", `${name}.toml`), target, backupRoot, previousByTarget.get(target), prepare));
  }

  await mkdir(loc.codex, { recursive: true });
  const globalExisted = await pathExists(loc.globalAgents);
  const existingGuidance = globalExisted ? await readFile(loc.globalAgents, "utf8") : "";
  const globalRollback = path.join(backupRoot, "rollback", "global-AGENTS.md");
  if (globalExisted) {
    await mkdir(path.dirname(globalRollback), { recursive: true });
    await cp(loc.globalAgents, globalRollback);
  }
  recovery.globalTouched = true;
  recovery.globalExisted = globalExisted;
  recovery.globalRollback = globalExisted ? globalRollback : null;
  await writeJson(loc.manifest, recovery);
  const setupGuidance = await readFile(path.join(repoRoot, "AGENTS.md"), "utf8");
  await writeTextAtomic(loc.globalAgents, mergeManagedBlock(existingGuidance, setupGuidance));
  const installedBlock = extractManagedBlock(await readFile(loc.globalAgents, "utf8"));

  if (process.env.NODE_ENV === "test" && process.env.CODEX_SETUP_TEST_FAIL_AT === "after-managed") {
    throw new Error("Test failure after managed changes");
  }

  if (options.templates) {
    await mkdir(options.templates, { recursive: true });
    for (const name of expectedTemplates) {
      const target = path.join(options.templates, name);
      if (!(await pathExists(target))) {
        recovery.templates.push(target);
        await writeJson(loc.manifest, recovery);
        await cp(path.join(repoRoot, "templates", name), target);
        if (process.env.NODE_ENV === "test" && process.env.CODEX_SETUP_TEST_FAIL_AT === "after-first-template" && recovery.templates.length === 1) {
          throw new Error("Test failure after first template");
        }
      }
      else console.log(`Kept existing ${target}`);
    }
  }

  await writeJson(loc.manifest, { version: 1, state: "installed", installedAt: new Date().toISOString(), globalAgentsHash: hashText(installedBlock), entries });
  const installedErrors = await validateInstalled(options.home);
  if (installedErrors.length) throw new Error(`Installed validation failed:\n${installedErrors.join("\n")}`);
  await rm(path.join(backupRoot, "rollback"), { recursive: true, force: true });
  recovery = null;
  console.log(`Installed ${expectedSkills.length} skills and ${expectedAgents.length} agents.`);
} catch (error) {
  if (recovery && recoveryLocations) {
    try {
      await rollbackInstallation(recovery, recoveryLocations);
      if (recovery.previousManifest) await writeJson(recoveryLocations.manifest, recovery.previousManifest);
      else await rm(recoveryLocations.manifest, { force: true });
      if (activeBackupRoot) await rm(activeBackupRoot, { recursive: true, force: true });
    } catch (rollbackError) {
      console.error(`Rollback failed: ${rollbackError.message}`);
    }
  }
  console.error(error.message);
  process.exitCode = 1;
}
