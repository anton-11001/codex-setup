#!/usr/bin/env node
import { readFile, rm } from "node:fs/promises";
import {
  assertSafeManagedLayout,
  extractManagedBlock,
  hashPath,
  hashText,
  locations,
  parseArgs,
  pathExists,
  readJson,
  removeManagedBlock,
  restorePathAtomically,
  rollbackInstallation,
  validateManifest,
  validateRecoveryManifest,
  writeJson,
  writeTextAtomic,
} from "./setup-lib.mjs";

try {
  const options = parseArgs(process.argv.slice(2));
  if (options.installed || options.templates) throw new Error("uninstall.mjs accepts only --home");
  const loc = locations(options.home);
  await assertSafeManagedLayout(options.home);
  let manifest = await readJson(loc.manifest);
  if (!manifest) throw new Error("Installation manifest not found; nothing was removed.");

  if (manifest.state === "installing") {
    const errors = validateRecoveryManifest(manifest, loc);
    if (errors.length) throw new Error(errors.join("\n"));
    await rollbackInstallation(manifest, loc);
    if (manifest.previousManifest) {
      manifest = manifest.previousManifest;
      await writeJson(loc.manifest, manifest);
      console.log("Recovered the prior installation before uninstalling it.");
    } else {
      await rm(loc.manifest, { force: true });
      manifest = null;
      console.log("Rolled back an interrupted installation.");
    }
  }

  if (manifest) {
    const manifestErrors = validateManifest(manifest, loc);
    if (manifestErrors.length) throw new Error(manifestErrors.join("\n"));
    let preserved = 0;

    for (const entry of manifest.entries) {
      if (entry.backup && !(await pathExists(entry.backup))) throw new Error(`Missing collision backup ${entry.backup}`);
    }

    for (const entry of manifest.entries) {
      const targetExists = await pathExists(entry.target);
      if (targetExists && (await hashPath(entry.target)) !== entry.installedHash) {
        console.warn(`Preserved modified path ${entry.target}`);
        preserved += 1;
        continue;
      }
      if (targetExists) await rm(entry.target, { recursive: true, force: true });
      if (entry.backup && await pathExists(entry.backup)) {
        await restorePathAtomically(entry.backup, entry.target);
      }
    }

    if (await pathExists(loc.globalAgents)) {
      const existing = await readFile(loc.globalAgents, "utf8");
      const block = extractManagedBlock(existing);
      if (block && manifest.globalAgentsHash && hashText(block) !== manifest.globalAgentsHash) {
        console.warn("Preserved modified managed AGENTS block.");
        preserved += 1;
      } else if (block) {
        const cleaned = removeManagedBlock(existing);
        if (cleaned) await writeTextAtomic(loc.globalAgents, cleaned);
        else await rm(loc.globalAgents, { force: true });
      }
    }
    await rm(loc.manifest, { force: true });
    console.log(`Uninstalled managed setup; preserved ${preserved} modified path(s).`);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
