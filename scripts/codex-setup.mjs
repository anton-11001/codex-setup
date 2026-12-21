#!/usr/bin/env node

import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
let TOML;
try {
  TOML = require("@iarna/toml");
} catch {
  console.error("ERROR   Missing dependencies. Run `npm ci --ignore-scripts` in the codex-setup repository.");
  process.exit(1);
}

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PACKAGE = JSON.parse(readFileSync(join(REPO_ROOT, "package.json"), "utf8"));
const MANIFEST_NAME = ".codex-setup-manifest.json";
const MANIFEST_SCHEMA = 2;
const CONFIG_BEGIN = "# >>> codex-setup managed defaults >>>";
const CONFIG_END = "# <<< codex-setup managed defaults <<<";
const REQUIRED_AGENT_FIELDS = ["name", "description", "developer_instructions"];
const EXCLUDED_SCAN_DIRS = new Set([".git", "node_modules", ".cache", "coverage"]);
const SENSITIVE_NAMES = new Set(["auth.json", "history.jsonl", ".env", "config.local.toml"]);
const SENSITIVE_SUFFIXES = [".db", ".sqlite", ".sqlite3", ".log", ".pem", ".key"];

function hashBytes(value) {
  return createHash("sha256").update(value).digest("hex");
}

function hashFile(path) {
  return hashBytes(readFileSync(path));
}

function normalizePath(path) {
  return path.split(sep).join("/");
}

function listFiles(root) {
  if (!existsSync(root)) return [];
  const files = [];
  const visit = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) visit(path);
      else if (entry.isFile()) files.push(path);
    }
  };
  visit(root);
  return files;
}

function sourceVersion() {
  try {
    return execFileSync("git", ["-C", REPO_ROOT, "rev-parse", "--short", "HEAD"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "unversioned";
  }
}

function timestamp() {
  return new Date().toISOString().replaceAll(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function nextBackupPath(path) {
  const stamp = timestamp();
  let candidate = `${path}.bak.${stamp}`;
  let suffix = 1;
  while (existsSync(candidate)) candidate = `${path}.bak.${stamp}.${suffix++}`;
  return candidate;
}

function copyWithParents(source, destination) {
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(source, destination);
}

function backup(path, dryRun) {
  const destination = nextBackupPath(path);
  if (!dryRun) copyWithParents(path, destination);
  console.log(`${dryRun ? "WOULD BACK UP" : "BACKUP"}  ${destination}`);
  return destination;
}

function removeEmptyParents(start, stop) {
  let current = dirname(start);
  const boundary = resolve(stop);
  while (current.startsWith(`${boundary}${sep}`) && current !== boundary) {
    try {
      if (readdirSync(current).length) break;
      rmSync(current, { recursive: false });
      current = dirname(current);
    } catch {
      break;
    }
  }
}

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const options = {
    command,
    dryRun: false,
    force: false,
    sourceOnly: false,
    home: undefined,
    codexHome: undefined,
    target: undefined,
  };
  for (let index = 0; index < rest.length; index += 1) {
    const value = rest[index];
    if (value === "--dry-run") options.dryRun = true;
    else if (value === "--force") options.force = true;
    else if (value === "--source-only") options.sourceOnly = true;
    else if (["--home", "--codex-home", "--target"].includes(value)) {
      const next = rest[++index];
      if (!next) throw new Error(`${value} requires a path`);
      if (value === "--home") options.home = next;
      if (value === "--codex-home") options.codexHome = next;
      if (value === "--target") options.target = next;
    } else throw new Error(`unknown argument: ${value}`);
  }
  return options;
}

function resolvePaths(options) {
  const home = resolve(options.home ?? homedir());
  const codexHome = resolve(options.codexHome ?? process.env.CODEX_HOME ?? join(home, ".codex"));
  return { home, codexHome };
}

function sourceAssets(home, codexHome) {
  const assets = [{ key: "codex:AGENTS.md", source: join(REPO_ROOT, "AGENTS.md"), destination: join(codexHome, "AGENTS.md") }];
  for (const area of ["agents", "rules"]) {
    for (const source of listFiles(join(REPO_ROOT, area))) {
      const rel = relative(REPO_ROOT, source);
      assets.push({ key: `codex:${normalizePath(rel)}`, source, destination: join(codexHome, rel) });
    }
  }
  for (const source of listFiles(join(REPO_ROOT, "skills"))) {
    const rel = relative(join(REPO_ROOT, "skills"), source);
    assets.push({ key: `skills:${normalizePath(rel)}`, source, destination: join(home, ".agents", "skills", rel) });
  }
  return assets;
}

function emptyManifest() {
  return {
    schema_version: MANIFEST_SCHEMA,
    toolkit_version: PACKAGE.version,
    source_version: "",
    node_version: process.versions.node,
    config: null,
    files: {},
  };
}

function configBlock(text) {
  const start = text.indexOf(CONFIG_BEGIN);
  if (start < 0) return null;
  const endMarker = text.indexOf(CONFIG_END, start);
  if (endMarker < 0) throw new Error("managed config block has an opening marker but no closing marker");
  let end = endMarker + CONFIG_END.length;
  if (text.slice(end, end + 2) === "\r\n") end += 2;
  else if (text[end] === "\n") end += 1;
  return { start, end, text: text.slice(start, end) };
}

function readManifest(path, configPath) {
  if (!existsSync(path)) return emptyManifest();
  let value;
  try {
    value = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    throw new Error(`invalid manifest ${path}: ${error.message}`);
  }
  if (![1, 2].includes(value.schema_version) || typeof value.files !== "object") {
    throw new Error(`unsupported manifest schema in ${path}`);
  }
  if (value.schema_version === 1) {
    const text = existsSync(configPath) ? readFileSync(configPath, "utf8") : "";
    const block = configBlock(text);
    value = {
      schema_version: MANIFEST_SCHEMA,
      toolkit_version: "1.x",
      source_version: value.source_version ?? "",
      node_version: null,
      config: block ? { path: configPath, block_sha256: hashBytes(block.text), keys: [] } : null,
      files: value.files,
    };
  }
  return value;
}

function writeTextIfChanged(path, text, dryRun) {
  if (existsSync(path) && readFileSync(path, "utf8") === text) return false;
  if (!dryRun) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text, "utf8");
  }
  return true;
}

function tomlLiteral(value) {
  if (typeof value === "string") return JSON.stringify(value);
  if (["number", "boolean"].includes(typeof value)) return String(value);
  throw new Error(`config.shared.toml supports scalar root values only; received ${JSON.stringify(value)}`);
}

function loadSharedDefaults() {
  const path = join(REPO_ROOT, "config.shared.toml");
  const values = TOML.parse(readFileSync(path, "utf8"));
  for (const [key, value] of Object.entries(values)) {
    if (value === null || typeof value === "object") throw new Error(`config.shared.toml root key ${key} is not scalar`);
  }
  return values;
}

function renderBlock(values) {
  const lines = [CONFIG_BEGIN];
  for (const [key, value] of Object.entries(values)) lines.push(`${key} = ${tomlLiteral(value)}`);
  lines.push(CONFIG_END);
  return `${lines.join("\n")}\n`;
}

function mergeConfig(configPath, previousConfig, options) {
  let currentText = existsSync(configPath) ? readFileSync(configPath, "utf8").replace(/^\uFEFF/, "") : "";
  let block = configBlock(currentText);
  const expectedBlockHash = previousConfig?.block_sha256;
  const blockModified = block && expectedBlockHash && hashBytes(block.text) !== expectedBlockHash;
  if (blockModified && !options.force) {
    return { changed: false, conflict: true, preserved: [], record: previousConfig };
  }
  let alreadyBackedUp = false;
  if (blockModified) {
    backup(configPath, options.dryRun);
    alreadyBackedUp = true;
    currentText = `${currentText.slice(0, block.start)}${currentText.slice(block.end)}`.replace(/^\r?\n/, "");
    block = null;
  }
  let parsed;
  try {
    parsed = currentText.trim() ? TOML.parse(currentText) : {};
  } catch (error) {
    throw new Error(`cannot merge invalid TOML in ${configPath}: ${error.message}`);
  }
  const defaults = loadSharedDefaults();
  const preserved = [];
  for (const [key, value] of Object.entries(defaults)) {
    if (Object.hasOwn(parsed, key) && parsed[key] !== value) preserved.push(`${key}=${JSON.stringify(parsed[key])} (shared default ${JSON.stringify(value)})`);
  }
  const missing = Object.fromEntries(Object.entries(defaults).filter(([key]) => !Object.hasOwn(parsed, key)));
  if (!Object.keys(missing).length) {
    if (blockModified) {
      if (!options.dryRun) writeFileSync(configPath, currentText, "utf8");
      return { changed: true, conflict: false, preserved, record: null };
    }
    return {
      changed: false,
      conflict: false,
      preserved,
      record: block ? { path: configPath, block_sha256: hashBytes(block.text), keys: previousConfig?.keys ?? [] } : null,
    };
  }

  let managed = {};
  if (block) {
    managed = TOML.parse(block.text.replace(CONFIG_BEGIN, "").replace(CONFIG_END, ""));
  }
  const nextValues = { ...managed, ...missing };
  const nextBlock = renderBlock(nextValues);
  const nextText = block
    ? `${currentText.slice(0, block.start)}${nextBlock}${currentText.slice(block.end)}`
    : `${nextBlock}${currentText ? `\n${currentText}` : ""}`;
  TOML.parse(nextText);
  if (!options.dryRun) {
    mkdirSync(dirname(configPath), { recursive: true });
    if (existsSync(configPath) && !alreadyBackedUp && (!block || !previousConfig)) backup(configPath, false);
    writeFileSync(configPath, nextText, "utf8");
  }
  return {
    changed: true,
    conflict: false,
    preserved,
    record: { path: configPath, block_sha256: hashBytes(nextBlock), keys: Object.keys(nextValues) },
  };
}

export function validateFrontmatter(path) {
  const text = readFileSync(path, "utf8").replaceAll("\r\n", "\n");
  if (!text.startsWith("---\n")) throw new Error(`${path}: missing YAML front matter`);
  const end = text.indexOf("\n---\n", 4);
  if (end < 0) throw new Error(`${path}: unclosed YAML front matter`);
  const fields = {};
  for (const line of text.slice(4, end).split("\n")) {
    if (!line.trim() || /^\s/.test(line)) continue;
    const match = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (match) fields[match[1]] = match[2].replace(/^['"]|['"]$/g, "");
  }
  return fields;
}

export function discoverSkillFiles(skillsRoot) {
  const all = listFiles(skillsRoot).filter((path) => path.endsWith(`${sep}SKILL.md`));
  const direct = all.filter((path) => dirname(dirname(path)) === skillsRoot);
  return { direct, nested: all.filter((path) => !direct.includes(path)) };
}

function validateSource() {
  const errors = [];
  try {
    loadSharedDefaults();
  } catch (error) {
    errors.push(error.message);
  }
  const agentFiles = listFiles(join(REPO_ROOT, "agents")).filter((path) => path.endsWith(".toml"));
  if (!agentFiles.length) errors.push("no global agents found");
  for (const path of agentFiles) {
    try {
      const value = TOML.parse(readFileSync(path, "utf8"));
      const missing = REQUIRED_AGENT_FIELDS.filter((field) => !String(value[field] ?? "").trim());
      if (missing.length) errors.push(`${path}: missing required fields: ${missing.join(", ")}`);
      for (const unsupported of ["sandbox_mode", "approval_policy", "mcp_servers", "model_provider"]) {
        if (Object.hasOwn(value, unsupported)) errors.push(`${path}: unsupported inherited setting ${unsupported}`);
      }
    } catch (error) {
      errors.push(`${path}: ${error.message}`);
    }
  }

  const skillsRoot = join(REPO_ROOT, "skills");
  const { direct: skillFiles, nested: nestedSkillFiles } = discoverSkillFiles(skillsRoot);
  for (const path of nestedSkillFiles) {
    errors.push(`${path}: nested skill collections are not supported`);
  }
  const skillNames = new Set();
  for (const path of skillFiles) {
    try {
      const skillText = readFileSync(path, "utf8");
      const fields = validateFrontmatter(path);
      const folder = normalizePath(dirname(path)).split("/").at(-1);
      if (fields.name !== folder) errors.push(`${path}: name must match folder ${folder}`);
      if (!/^[a-z0-9-]{1,64}$/.test(fields.name ?? "")) errors.push(`${path}: invalid skill name`);
      if (skillNames.has(fields.name)) errors.push(`${path}: duplicate skill name ${fields.name}`);
      skillNames.add(fields.name);
      if (!fields.description) errors.push(`${path}: description is required`);
      for (const field of ["source_repo", "source_revision", "license"]) {
        if (!new RegExp(`^\\s+${field}:\\s+\\S+`, "m").test(skillText)) errors.push(`${path}: missing provenance field ${field}`);
      }
      for (const match of skillText.matchAll(/\]\(([^)]+)\)/g)) {
        const reference = match[1];
        if (/^(?:[a-z]+:|#)/i.test(reference)) continue;
        if (!existsSync(resolve(dirname(path), reference))) errors.push(`${path}: missing referenced file ${reference}`);
      }
      const metadataPath = join(dirname(path), "agents", "openai.yaml");
      if (!existsSync(metadataPath)) errors.push(`${path}: missing agents/openai.yaml`);
      else {
        const metadata = readFileSync(metadataPath, "utf8");
        if (!/^interface:\s*$/m.test(metadata) || !/^\s+display_name:\s+".+"\s*$/m.test(metadata) || !/^\s+short_description:\s+".{25,64}"\s*$/m.test(metadata)) {
          errors.push(`${metadataPath}: invalid interface metadata`);
        }
        const explicitOnly = ["checklist-plan", "create-plan", "write-spec", "task-breakdown", "implement-plan", "handoff"].includes(fields.name);
        const policyFalse = /^\s+allow_implicit_invocation:\s+false\s*$/m.test(metadata);
        if (explicitOnly !== policyFalse) errors.push(`${metadataPath}: invocation policy does not match ${fields.name}`);
      }
    } catch (error) {
      errors.push(error.message);
    }
  }

  for (const path of [join(REPO_ROOT, "sources.lock.json"), join(REPO_ROOT, "THIRD_PARTY_NOTICES.md"), join(REPO_ROOT, "SECURITY.md")]) {
    if (!existsSync(path)) errors.push(`missing governance file: ${path}`);
  }
  if (existsSync(join(REPO_ROOT, "sources.lock.json"))) {
    try {
      const lock = JSON.parse(readFileSync(join(REPO_ROOT, "sources.lock.json"), "utf8"));
      if (lock.schema_version !== 1 || !Array.isArray(lock.sources)) errors.push("sources.lock.json has an unsupported schema");
      for (const source of lock.sources ?? []) {
        for (const field of ["name", "repository", "revision", "usage"]) if (!source[field]) errors.push(`sources.lock.json source is missing ${field}`);
        if (!/^[0-9a-f]{40}$/.test(source.revision ?? "")) errors.push(`sources.lock.json has invalid revision for ${source.name ?? "unknown source"}`);
        if (source.license_file && !existsSync(join(REPO_ROOT, source.license_file))) errors.push(`sources.lock.json has missing license file for ${source.name}`);
      }
    } catch (error) {
      errors.push(`sources.lock.json: ${error.message}`);
    }
  }

  const workflowRoot = join(REPO_ROOT, "templates", "strict-workflow");
  for (const path of [join(workflowRoot, "AGENTS.md"), join(workflowRoot, ".codex", "config.toml")]) {
    if (!existsSync(path)) errors.push(`missing workflow template file: ${path}`);
  }
  for (const path of listFiles(workflowRoot).filter((item) => item.endsWith(".toml"))) {
    try {
      const value = TOML.parse(readFileSync(path, "utf8"));
      if (path.includes(`${sep}agents${sep}`)) {
        const missing = REQUIRED_AGENT_FIELDS.filter((field) => !String(value[field] ?? "").trim());
        if (missing.length) errors.push(`${path}: missing required fields: ${missing.join(", ")}`);
      }
    } catch (error) {
      errors.push(`${path}: ${error.message}`);
    }
  }

  const unsafeGuidance = [
    { pattern: /curl\s+[^\n|]*\|\s*(?:ba)?sh/i, label: "download-and-execute curl pipeline" },
    { pattern: /wget\s+[^\n|]*\|\s*(?:ba)?sh/i, label: "download-and-execute wget pipeline" },
    { pattern: /rm\s+-rf\s+\/(?:\s|$)/i, label: "root recursive deletion" },
    { pattern: /--dangerously-bypass/i, label: "dangerous bypass flag" },
  ];
  for (const path of listFiles(join(REPO_ROOT, "skills")).filter((item) => /\.(?:md|sh|ps1|js|mjs)$/.test(item))) {
    const text = readFileSync(path, "utf8");
    for (const check of unsafeGuidance) if (check.pattern.test(text)) errors.push(`${path}: contains ${check.label}`);
  }

  const visitForSecrets = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (EXCLUDED_SCAN_DIRS.has(entry.name)) continue;
      const path = join(directory, entry.name);
      if (entry.isDirectory()) visitForSecrets(path);
      else if (entry.isFile()) {
        const lower = entry.name.toLowerCase();
        if (SENSITIVE_NAMES.has(lower) || SENSITIVE_SUFFIXES.some((suffix) => lower.endsWith(suffix))) {
          errors.push(`sensitive or machine-local file is present: ${path}`);
        }
      }
    }
  };
  visitForSecrets(REPO_ROOT);
  return errors;
}

function findExecutable(name) {
  const command = process.platform === "win32" ? "where.exe" : "which";
  const result = spawnSync(command, [name], { encoding: "utf8" });
  return result.status === 0 ? result.stdout.trim().split(/\r?\n/)[0] : null;
}

function validateRules(codex) {
  if (!codex) return { errors: [], warnings: ["Codex CLI was not found; command rules were not runtime-validated"] };
  const rules = join(REPO_ROOT, "rules", "default.rules");
  const cases = [
    ["git", "push", "origin", "main"],
    ["git", "reset", "--hard", "HEAD~1"],
    ["git", "clean", "-fd"],
    ["gh", "pr", "merge", "42"],
    ["npm", "publish"],
    ["rm", "-rf", "build"],
  ];
  const errors = [];
  for (const command of cases) {
    const result = spawnSync(codex, ["execpolicy", "check", "--rules", rules, "--", ...command], { encoding: "utf8" });
    if (result.status !== 0) {
      errors.push(`command rules failed for ${command.join(" ")}: ${(result.stderr || result.stdout).trim()}`);
      continue;
    }
    try {
      if (JSON.parse(result.stdout).decision !== "prompt") errors.push(`expected prompt decision for ${command.join(" ")}`);
    } catch {
      errors.push(`codex execpolicy returned invalid JSON for ${command.join(" ")}`);
    }
  }
  return { errors, warnings: [] };
}

function installOrUpdate(options) {
  const errors = validateSource();
  if (errors.length) {
    for (const error of errors) console.error(`ERROR   ${error}`);
    return 1;
  }
  const { home, codexHome } = resolvePaths(options);
  const configPath = join(codexHome, "config.toml");
  const manifestPath = join(codexHome, MANIFEST_NAME);
  let manifest;
  try {
    manifest = readManifest(manifestPath, configPath);
  } catch (error) {
    console.error(`ERROR   ${error.message}`);
    return 1;
  }

  let configResult;
  try {
    configResult = mergeConfig(configPath, manifest.config, options);
  } catch (error) {
    console.error(`ERROR   ${error.message}`);
    return 1;
  }
  console.log(`${options.dryRun && configResult.changed ? "WOULD MERGE" : configResult.changed ? "MERGED" : configResult.conflict ? "CONFLICT" : "UNCHANGED"}  ${configPath}`);
  for (const item of configResult.preserved) console.log(`PRESERVE config: ${item}`);

  const oldFiles = manifest.files ?? {};
  const nextFiles = { ...oldFiles };
  const assets = sourceAssets(home, codexHome);
  const currentKeys = new Set(assets.map((asset) => asset.key));
  let conflicts = configResult.conflict ? 1 : 0;
  let changed = configResult.changed;

  for (const asset of assets) {
    const sourceHash = hashFile(asset.source);
    const destinationHash = existsSync(asset.destination) && statSync(asset.destination).isFile() ? hashFile(asset.destination) : null;
    const previous = oldFiles[asset.key];
    const record = { source: normalizePath(relative(REPO_ROOT, asset.source)), destination: asset.destination, sha256: sourceHash };
    if (destinationHash === sourceHash) {
      console.log(`UNCHANGED ${asset.destination}`);
      nextFiles[asset.key] = record;
      continue;
    }
    const unmodifiedManaged = previous && destinationHash === previous.sha256;
    if (destinationHash !== null && !unmodifiedManaged && !options.force) {
      console.log(`CONFLICT ${asset.destination}`);
      conflicts += 1;
      continue;
    }
    if (destinationHash !== null && !unmodifiedManaged) backup(asset.destination, options.dryRun);
    if (!options.dryRun) copyWithParents(asset.source, asset.destination);
    console.log(`${options.dryRun ? "WOULD COPY" : "COPIED"} ${asset.destination}`);
    nextFiles[asset.key] = record;
    changed = true;
  }

  for (const [key, record] of Object.entries(oldFiles)) {
    if (currentKeys.has(key)) continue;
    const destination = record.destination;
    if (!existsSync(destination)) {
      delete nextFiles[key];
      continue;
    }
    const unmodifiedManaged = hashFile(destination) === record.sha256;
    if (!unmodifiedManaged && !options.force) {
      console.log(`CONFLICT retired asset ${destination}`);
      conflicts += 1;
      continue;
    }
    if (!unmodifiedManaged) backup(destination, options.dryRun);
    if (!options.dryRun) {
      rmSync(destination);
      removeEmptyParents(destination, key.startsWith("skills:") ? join(home, ".agents", "skills") : codexHome);
    }
    console.log(`${options.dryRun ? "WOULD REMOVE" : "REMOVED"} ${destination}`);
    delete nextFiles[key];
    changed = true;
  }

  const nextManifest = {
    schema_version: MANIFEST_SCHEMA,
    toolkit_version: PACKAGE.version,
    source_version: sourceVersion(),
    node_version: process.versions.node,
    config: configResult.record ?? manifest.config ?? null,
    files: nextFiles,
  };
  const manifestText = `${JSON.stringify(nextManifest, null, 2)}\n`;
  if (writeTextIfChanged(manifestPath, manifestText, options.dryRun)) {
    console.log(`${options.dryRun ? "WOULD WRITE" : "WROTE"}  ${manifestPath}`);
    changed = true;
  }
  if (conflicts) {
    console.error(`Completed with ${conflicts} conflict(s); local files were preserved.`);
    return 2;
  }
  if (options.dryRun) {
    console.log("Installation preview complete.");
    return 0;
  }
  console.log(changed ? "Codex setup is up to date." : "No changes required.");
  return 0;
}

function uninstall(options) {
  const { home, codexHome } = resolvePaths(options);
  const configPath = join(codexHome, "config.toml");
  const manifestPath = join(codexHome, MANIFEST_NAME);
  if (!existsSync(manifestPath)) {
    console.error(`ERROR   installation manifest is missing: ${manifestPath}`);
    return 1;
  }
  let manifest;
  try {
    manifest = readManifest(manifestPath, configPath);
  } catch (error) {
    console.error(`ERROR   ${error.message}`);
    return 1;
  }
  let conflicts = 0;
  const remaining = {};
  for (const [key, record] of Object.entries(manifest.files)) {
    const destination = record.destination;
    if (!existsSync(destination)) continue;
    const unmodified = hashFile(destination) === record.sha256;
    if (!unmodified && !options.force) {
      console.log(`CONFLICT ${destination}`);
      remaining[key] = record;
      conflicts += 1;
      continue;
    }
    if (!unmodified) backup(destination, options.dryRun);
    if (!options.dryRun) {
      rmSync(destination);
      removeEmptyParents(destination, key.startsWith("skills:") ? join(home, ".agents", "skills") : codexHome);
    }
    console.log(`${options.dryRun ? "WOULD REMOVE" : "REMOVED"} ${destination}`);
  }

  let remainingConfig = manifest.config;
  if (manifest.config && existsSync(configPath)) {
    const text = readFileSync(configPath, "utf8");
    const block = configBlock(text);
    if (block) {
      const unmodified = hashBytes(block.text) === manifest.config.block_sha256;
      if (!unmodified && !options.force) {
        console.log(`CONFLICT ${configPath} managed block`);
        conflicts += 1;
      } else {
        backup(configPath, options.dryRun);
        const nextText = `${text.slice(0, block.start)}${text.slice(block.end)}`.replace(/^\r?\n/, "");
        if (!options.dryRun) writeFileSync(configPath, nextText, "utf8");
        console.log(`${options.dryRun ? "WOULD REMOVE" : "REMOVED"} managed defaults from ${configPath}`);
        remainingConfig = null;
      }
    } else remainingConfig = null;
  }

  if (!options.dryRun) {
    if (conflicts) {
      const next = { ...manifest, files: remaining, config: remainingConfig };
      writeFileSync(manifestPath, `${JSON.stringify(next, null, 2)}\n`, "utf8");
    } else rmSync(manifestPath);
  }
  if (conflicts) {
    console.error(`Uninstall preserved ${conflicts} conflict(s).`);
    return 2;
  }
  console.log(options.dryRun ? "Uninstall preview complete." : "Codex setup uninstalled.");
  return 0;
}

function initWorkflow(options) {
  if (!options.target) {
    console.error("ERROR   init-workflow requires --target <repository>");
    return 1;
  }
  const target = resolve(options.target);
  if (!existsSync(join(target, ".git"))) {
    console.error(`ERROR   target is not a Git repository root: ${target}`);
    return 1;
  }
  const sourceRoot = join(REPO_ROOT, "templates", "strict-workflow");
  const planned = listFiles(sourceRoot).map((source) => ({ source, destination: join(target, relative(sourceRoot, source)) }));
  const conflicts = planned.filter(({ source, destination }) => existsSync(destination) && hashFile(source) !== hashFile(destination));
  if (conflicts.length) {
    for (const item of conflicts) console.error(`CONFLICT ${item.destination}`);
    console.error("Workflow initialization made no changes.");
    return 2;
  }
  for (const item of planned) {
    if (existsSync(item.destination)) {
      console.log(`UNCHANGED ${item.destination}`);
      continue;
    }
    if (!options.dryRun) copyWithParents(item.source, item.destination);
    console.log(`${options.dryRun ? "WOULD COPY" : "COPIED"} ${item.destination}`);
  }
  console.log(options.dryRun ? "Workflow preview complete." : "Strict workflow initialized; project files are now owned by the project.");
  return 0;
}

function doctor(options) {
  const errors = validateSource();
  const warnings = [];
  const codex = findExecutable("codex");
  const ruleResult = validateRules(codex);
  errors.push(...ruleResult.errors);
  warnings.push(...ruleResult.warnings);
  if (!options.sourceOnly) {
    const { home, codexHome } = resolvePaths(options);
    const configPath = join(codexHome, "config.toml");
    const manifestPath = join(codexHome, MANIFEST_NAME);
    if (!existsSync(configPath)) warnings.push(`configuration is not installed: ${configPath}`);
    else {
      try {
        TOML.parse(readFileSync(configPath, "utf8"));
      } catch (error) {
        errors.push(`invalid installed configuration ${configPath}: ${error.message}`);
      }
    }
    if (!existsSync(manifestPath)) warnings.push(`installation manifest is missing: ${manifestPath}`);
    else {
      try {
        const manifest = readManifest(manifestPath, configPath);
        if (manifest.config && existsSync(configPath)) {
          const block = configBlock(readFileSync(configPath, "utf8"));
          if (!block) warnings.push(`managed configuration block is missing: ${configPath}`);
          else if (hashBytes(block.text) !== manifest.config.block_sha256) warnings.push(`managed configuration block has local changes: ${configPath}`);
        }
        const current = new Map(sourceAssets(home, codexHome).map((asset) => [asset.key, asset]));
        for (const [key, record] of Object.entries(manifest.files)) {
          if (!current.has(key)) warnings.push(`manifest contains retired asset: ${key}`);
          else if (!existsSync(record.destination)) warnings.push(`managed file is missing: ${record.destination}`);
          else if (hashFile(record.destination) !== record.sha256) warnings.push(`managed file has local changes: ${record.destination}`);
          else if (hashFile(current.get(key).source) !== record.sha256) warnings.push(`managed file has an update available: ${record.destination}`);
        }
      } catch (error) {
        errors.push(error.message);
      }
    }
  }
  for (const message of errors) console.log(`ERROR   ${message}`);
  for (const message of warnings) console.log(`WARNING ${message}`);
  if (errors.length) {
    console.log(`Doctor found ${errors.length} error(s) and ${warnings.length} warning(s).`);
    return 1;
  }
  if (warnings.length) {
    console.log(`Doctor found ${warnings.length} warning(s).`);
    return 2;
  }
  console.log("Doctor found no problems.");
  return 0;
}

function usage() {
  console.log(`Usage: node scripts/codex-setup.mjs <command> [options]

Commands:
  install          Install or reconcile managed global assets
  update           Alias of install for an existing installation
  uninstall        Remove only assets owned by the manifest
  doctor           Validate source and installed state
  init-workflow    Copy the strict workflow into a Git repository

Options:
  --home PATH       Override the user home used for skills
  --codex-home PATH Override CODEX_HOME
  --target PATH     Repository root for init-workflow
  --dry-run         Preview changes without writing
  --force           Back up and replace or remove local conflicts
  --source-only     Validate repository source without installed state`);
}

function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`ERROR   ${error.message}`);
    usage();
    return 1;
  }
  if (["install", "update"].includes(options.command)) return installOrUpdate(options);
  if (options.command === "uninstall") return uninstall(options);
  if (options.command === "doctor") return doctor(options);
  if (options.command === "init-workflow") return initWorkflow(options);
  usage();
  return options.command ? 1 : 0;
}

if (resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) process.exitCode = main();
