import { createHash, randomUUID } from "node:crypto";
import { cp, lstat, mkdir, open, readFile, readdir, rename, rm, stat } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const repoRoot = path.dirname(fileURLToPath(import.meta.url));
export const managedStart = "<!-- codex-setup:start -->";
export const managedEnd = "<!-- codex-setup:end -->";
export const expectedAgents = [
  "backend-developer",
  "expo-react-native-expert",
  "frontend-developer",
  "implementation",
  "reviewer",
  "typescript-pro",
];
export const expectedSkills = [
  "brainstorming",
  "code-review",
  "create-plan",
  "evaluate-idea",
  "implement",
  "system-design",
  "write-implementation-plan",
];
export const expectedTemplates = ["PRODUCT.md", "ARCHITECTURE.md", "PLAN.md", "PROGRESS.md"];

export function parseArgs(argv) {
  const options = { installed: false, home: process.env.CODEX_SETUP_HOME || homedir(), templates: null };
  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];
    if (value === "--installed") options.installed = true;
    else if (value === "--home") options.home = requiredValue(argv, ++index, value);
    else if (value === "--with-templates") options.templates = requiredValue(argv, ++index, value);
    else throw new Error(`Unknown argument: ${value}`);
  }
  options.home = path.resolve(options.home);
  if (options.templates) options.templates = path.resolve(options.templates);
  return options;
}

function requiredValue(argv, index, flag) {
  if (!argv[index] || argv[index].startsWith("--")) throw new Error(`${flag} requires a path`);
  return argv[index];
}

export function locations(home) {
  const codex = path.join(home, ".codex");
  return {
    codex,
    skills: path.join(home, ".agents", "skills"),
    agents: path.join(codex, "agents"),
    globalAgents: path.join(codex, "AGENTS.md"),
    manifest: path.join(codex, "codex-setup-manifest.json"),
    backups: path.join(codex, "codex-setup-backups"),
  };
}

export async function assertSafeManagedLayout(home) {
  const loc = locations(home);
  const candidates = [
    path.resolve(home),
    path.join(home, ".agents"),
    loc.skills,
    loc.codex,
    loc.agents,
    loc.globalAgents,
    loc.backups,
    ...expectedSkills.map((name) => path.join(loc.skills, name)),
    ...expectedAgents.map((name) => path.join(loc.agents, `${name}.toml`)),
  ];
  for (const candidate of candidates) {
    try {
      if ((await lstat(candidate)).isSymbolicLink()) throw new Error(`Linked managed path is not allowed: ${candidate}`);
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }
}

export async function pathExists(target) {
  try {
    await stat(target);
    return true;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

export async function hashPath(target) {
  const info = await stat(target);
  const hash = createHash("sha256");
  if (info.isFile()) {
    hash.update(await readFile(target));
    return hash.digest("hex");
  }
  const files = await walkFiles(target);
  for (const file of files) {
    hash.update(path.relative(target, file).replaceAll("\\", "/"));
    hash.update("\0");
    hash.update(await readFile(file));
    hash.update("\0");
  }
  return hash.digest("hex");
}

export function hashText(value) {
  return createHash("sha256").update(value).digest("hex");
}

async function walkFiles(root) {
  const result = [];
  for (const entry of await readdir(root, { withFileTypes: true })) {
    const target = path.join(root, entry.name);
    if (entry.isDirectory()) result.push(...(await walkFiles(target)));
    else if (entry.isFile()) result.push(target);
  }
  return result.sort((left, right) => left.localeCompare(right));
}

export async function copyManaged(source, target, backupRoot, priorEntry, onPrepared = async () => {}) {
  let backup = priorEntry?.backup ?? null;
  const existed = await pathExists(target);
  let rollback = null;
  if (existed) {
    const currentHash = await hashPath(target);
    const alreadyManaged = priorEntry && currentHash === priorEntry.installedHash;
    rollback = path.join(backupRoot, "rollback", encodeTarget(target));
    await mkdir(path.dirname(rollback), { recursive: true });
    await cp(target, rollback, { recursive: true });
    if (!alreadyManaged) {
      backup = path.join(backupRoot, "collisions", encodeTarget(target));
      await mkdir(path.dirname(backup), { recursive: true });
      await rm(backup, { recursive: true, force: true });
      await cp(target, backup, { recursive: true });
    }
    await onPrepared({ target, backup, rollback, existed });
    await rm(target, { recursive: true, force: true });
  } else {
    await onPrepared({ target, backup, rollback, existed });
  }
  await mkdir(path.dirname(target), { recursive: true });
  await cp(source, target, { recursive: true });
  return { target, backup, installedHash: await hashPath(target) };
}

function encodeTarget(target) {
  return target.replace(/[:\\/]+/g, "_");
}

export function managedBlock(content) {
  return `${managedStart}\n${content.trim()}\n${managedEnd}`;
}

export function extractManagedBlock(content) {
  const pattern = new RegExp(`${escapeRegex(managedStart)}[\\s\\S]*?${escapeRegex(managedEnd)}`, "m");
  return content.match(pattern)?.[0] ?? null;
}

export function mergeManagedBlock(existing, content) {
  const block = managedBlock(content);
  const pattern = new RegExp(`${escapeRegex(managedStart)}[\\s\\S]*?${escapeRegex(managedEnd)}`, "m");
  if (pattern.test(existing)) return `${existing.replace(pattern, block).trimEnd()}\n`;
  const prefix = existing.trimEnd();
  return `${prefix ? `${prefix}\n\n` : ""}${block}\n`;
}

export function removeManagedBlock(existing) {
  const pattern = new RegExp(`\\n?${escapeRegex(managedStart)}[\\s\\S]*?${escapeRegex(managedEnd)}\\n?`, "m");
  const cleaned = existing.replace(pattern, "\n").trimEnd();
  return cleaned ? `${cleaned}\n` : "";
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function readJson(target, fallback = null) {
  if (!(await pathExists(target))) return fallback;
  return JSON.parse(await readFile(target, "utf8"));
}

export async function writeJson(target, value) {
  await writeTextAtomic(target, `${JSON.stringify(value, null, 2)}\n`);
}

export async function writeTextAtomic(target, content) {
  const directory = path.dirname(target);
  await mkdir(directory, { recursive: true });
  const temporary = path.join(directory, `.${path.basename(target)}.tmp-${process.pid}-${randomUUID()}`);
  let handle = null;
  try {
    handle = await open(temporary, "wx");
    await handle.writeFile(content);
    await handle.sync();
    await handle.close();
    handle = null;
    await rename(temporary, target);
  } finally {
    if (handle) await handle.close();
    await rm(temporary, { force: true });
  }
}

export async function restorePathAtomically(source, target) {
  const directory = path.dirname(target);
  await mkdir(directory, { recursive: true });
  const temporary = path.join(directory, `.${path.basename(target)}.restore-${process.pid}-${randomUUID()}`);
  try {
    await cp(source, temporary, { recursive: true });
    await rm(target, { recursive: true, force: true });
    await rename(temporary, target);
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
}

export async function validateSource(root = repoRoot) {
  const errors = [];
  for (const file of ["AGENTS.md", "README.md", "install.mjs", "uninstall.mjs", "doctor.mjs", "package.json", "config.example.toml", ".github/workflows/validate.yml"]) {
    if (!(await pathExists(path.join(root, file)))) errors.push(`Missing ${file}`);
  }
  await validateSkills(path.join(root, "skills"), errors);
  await validateAgents(path.join(root, "agents"), errors);
  for (const name of expectedTemplates) {
    if (!(await pathExists(path.join(root, "templates", name)))) errors.push(`Missing template ${name}`);
  }
  const brainstormFiles = await walkRelative(path.join(root, "skills", "brainstorming"));
  if (brainstormFiles.join(",") !== "SKILL.md") errors.push("Brainstorming contains orphan support files");
  const guidance = await readFile(path.join(root, "AGENTS.md"), "utf8");
  for (const token of ["`implement`", "`implementation`", "`reviewer`", "`expo-react-native-expert`", "`frontend-developer`", "`backend-developer`", "`typescript-pro`"]) {
    if (!guidance.includes(token)) errors.push(`AGENTS.md is missing routing reference ${token}`);
  }
  return errors;
}

async function validateSkills(root, errors) {
  const actual = (await readdir(root, { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  if (actual.join(",") !== [...expectedSkills].sort().join(",")) errors.push(`Unexpected skills: ${actual.join(", ")}`);
  for (const name of expectedSkills) {
    const file = path.join(root, name, "SKILL.md");
    if (!(await pathExists(file))) { errors.push(`Missing skill ${name}`); continue; }
    errors.push(...validateSkillContent(name, await readFile(file, "utf8")));
  }
}

export function validateSkillContent(name, content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return [`${name} has invalid frontmatter`];
  const frontmatter = match[1];
  const errors = [];
  if (!new RegExp(`^name:\\s*${escapeRegex(name)}\\s*$`, "m").test(frontmatter)) errors.push(`${name} has mismatched name`);
  if (!/^description:\s*.+$/m.test(frontmatter)) errors.push(`${name} lacks description`);
  return errors;
}

async function validateAgents(root, errors) {
  const actual = (await readdir(root)).filter((name) => name.endsWith(".toml")).map((name) => name.slice(0, -5)).sort();
  if (actual.join(",") !== [...expectedAgents].sort().join(",")) errors.push(`Unexpected agents: ${actual.join(", ")}`);
  for (const name of expectedAgents) {
    const file = path.join(root, `${name}.toml`);
    if (!(await pathExists(file))) { errors.push(`Missing agent ${name}`); continue; }
    errors.push(...validateAgentContent(name, await readFile(file, "utf8")));
  }
}

export function validateAgentContent(name, content) {
  const errors = [];
  const fields = new Map();
  const lines = content.replaceAll("\r\n", "\n").split("\n");
  let inInstructions = false;
  for (const line of lines) {
    if (inInstructions) {
      if (line.trim() === '"""') inInstructions = false;
      else if (line.includes('"""')) errors.push(`${name} contains invalid TOML delimiter in developer_instructions`);
      continue;
    }
    if (!line.trim()) continue;
    const stringField = line.match(/^(name|description)\s*=\s*"([^"\\]*)"\s*$/);
    if (stringField) {
      if (fields.has(stringField[1])) errors.push(`${name} repeats ${stringField[1]}`);
      fields.set(stringField[1], stringField[2]);
      continue;
    }
    if (/^developer_instructions\s*=\s*"""\s*$/.test(line)) {
      if (fields.has("developer_instructions")) errors.push(`${name} repeats developer_instructions`);
      fields.set("developer_instructions", true);
      inInstructions = true;
      continue;
    }
    errors.push(`${name} contains invalid TOML content: ${line.trim()}`);
  }
  if (inInstructions) {
    errors.splice(0, errors.length, `${name} has unclosed developer_instructions`);
    return errors;
  }
  if (fields.get("name") !== name) errors.push(`${name} has mismatched name`);
  if (!fields.get("description")) errors.push(`${name} lacks description`);
  if (!fields.has("developer_instructions")) errors.push(`${name} lacks developer_instructions`);
  return errors;
}

async function walkRelative(root) {
  if (!(await pathExists(root))) return [];
  return (await walkFiles(root)).map((file) => path.relative(root, file).replaceAll("\\", "/")).sort();
}

export async function validateInstalled(home) {
  const loc = locations(home);
  try {
    await assertSafeManagedLayout(home);
  } catch (error) {
    return [error.message];
  }
  const manifest = await readJson(loc.manifest);
  if (!manifest) return ["Installation manifest not found"];
  const errors = validateManifest(manifest, loc);
  for (const entry of manifest.entries) {
    if (!(await pathExists(entry.target))) errors.push(`Missing installed path ${entry.target}`);
    else if ((await hashPath(entry.target)) !== entry.installedHash) errors.push(`Modified installed path ${entry.target}`);
    if (entry.backup && !(await pathExists(entry.backup))) errors.push(`Missing collision backup ${entry.backup}`);
  }
  if (!(await pathExists(loc.globalAgents))) errors.push("Global AGENTS.md not found");
  else {
    const content = await readFile(loc.globalAgents, "utf8");
    const block = extractManagedBlock(content);
    if (!block) errors.push("Managed AGENTS.md block not found");
    else if (manifest.globalAgentsHash && hashText(block) !== manifest.globalAgentsHash) errors.push("Managed AGENTS.md block was modified");
  }
  return errors;
}

export function validateManifest(manifest, loc) {
  const errors = [];
  if (!manifest || manifest.version !== 1 || manifest.state !== "installed" || !Array.isArray(manifest.entries)) return ["Invalid installation manifest"];
  const sha256 = /^[a-f0-9]{64}$/;
  if (!sha256.test(String(manifest.globalAgentsHash ?? ""))) errors.push("Invalid globalAgentsHash integrity hash");
  if (typeof manifest.installedAt !== "string" || !manifest.installedAt) errors.push("Invalid installedAt value");
  const allowedTargets = new Set([
    ...expectedSkills.map((name) => path.resolve(loc.skills, name)),
    ...expectedAgents.map((name) => path.resolve(loc.agents, `${name}.toml`)),
  ]);
  const manifestTargets = manifest.entries.map((entry) => path.resolve(String(entry?.target ?? "")));
  for (const target of allowedTargets) {
    if (!manifestTargets.includes(target)) errors.push(`Missing manifest target: ${target}`);
  }
  if (new Set(manifestTargets).size !== manifestTargets.length) errors.push("Installation manifest contains duplicate targets");
  for (const entry of manifest.entries) {
    if (!entry || !allowedTargets.has(path.resolve(String(entry.target ?? "")))) errors.push(`Manifest target is outside managed roots: ${entry?.target ?? "<missing>"}`);
    if (!sha256.test(String(entry?.installedHash ?? ""))) errors.push(`Invalid installedHash integrity hash for ${entry?.target ?? "<missing>"}`);
    if (entry?.backup && !isWithin(loc.backups, entry.backup)) errors.push(`Manifest backup is outside managed roots: ${entry.backup}`);
  }
  return errors;
}

export function validateRecoveryManifest(manifest, loc) {
  if (!manifest || manifest.version !== 1 || manifest.state !== "installing" || !Array.isArray(manifest.entries)) return ["Invalid recovery manifest"];
  const allowedTargets = new Set([
    ...expectedSkills.map((name) => path.resolve(loc.skills, name)),
    ...expectedAgents.map((name) => path.resolve(loc.agents, `${name}.toml`)),
  ]);
  const errors = [];
  if (typeof manifest.globalTouched !== "boolean") errors.push("Recovery manifest has invalid globalTouched flag");
  if (typeof manifest.globalExisted !== "boolean") errors.push("Recovery manifest has invalid globalExisted flag");
  if (manifest.globalExisted && !manifest.globalTouched) errors.push("Recovery manifest has inconsistent global flags");
  for (const entry of manifest.entries) {
    if (!allowedTargets.has(path.resolve(String(entry?.target ?? "")))) errors.push(`Manifest target is outside managed roots: ${entry?.target ?? "<missing>"}`);
    if (typeof entry?.existed !== "boolean") errors.push(`Recovery entry has invalid existed flag: ${entry?.target ?? "<missing>"}`);
    if (entry?.existed && !entry?.rollback) errors.push(`Recovery entry is missing rollback backup: ${entry?.target ?? "<missing>"}`);
    if (entry?.rollback && !isWithin(loc.backups, entry.rollback)) errors.push(`Manifest rollback is outside managed roots: ${entry.rollback}`);
    if (entry?.backup && !isWithin(loc.backups, entry.backup)) errors.push(`Manifest backup is outside managed roots: ${entry.backup}`);
  }
  if (manifest.globalTouched && manifest.globalExisted && !manifest.globalRollback) errors.push("Recovery manifest is missing global rollback backup");
  if ((!manifest.globalTouched || !manifest.globalExisted) && manifest.globalRollback) errors.push("Recovery manifest has inconsistent global rollback metadata");
  if (manifest.globalRollback && !isWithin(loc.backups, manifest.globalRollback)) errors.push(`Manifest rollback is outside managed roots: ${manifest.globalRollback}`);
  if (manifest.previousManifest) {
    errors.push(...validateManifest(manifest.previousManifest, loc).map((error) => `Previous manifest: ${error}`));
  }
  if (!Array.isArray(manifest.templates)) errors.push("Recovery manifest has invalid templates");
  else if (manifest.templates.length) {
    if (!manifest.templateRoot) errors.push("Recovery manifest is missing template root");
    else {
      const allowedTemplates = new Set(expectedTemplates.map((name) => path.resolve(manifest.templateRoot, name)));
      for (const target of manifest.templates) {
        if (!allowedTemplates.has(path.resolve(String(target)))) errors.push(`Template target is outside the requested template root: ${target}`);
      }
    }
  }
  return errors;
}

export async function rollbackInstallation(manifest, loc) {
  for (const entry of manifest.entries) {
    if (entry.existed && (!entry.rollback || !(await pathExists(entry.rollback)))) {
      throw new Error(`Missing rollback backup for ${entry.target}`);
    }
  }
  if (manifest.globalTouched && manifest.globalExisted && (!manifest.globalRollback || !(await pathExists(manifest.globalRollback)))) {
    throw new Error(`Missing rollback backup for ${loc.globalAgents}`);
  }

  for (const entry of [...manifest.entries].reverse()) {
    await rm(entry.target, { recursive: true, force: true });
    if (entry.existed && entry.rollback && await pathExists(entry.rollback)) {
      await restorePathAtomically(entry.rollback, entry.target);
    }
  }
  if (manifest.globalTouched) {
    if (manifest.globalExisted && manifest.globalRollback && await pathExists(manifest.globalRollback)) {
      await restorePathAtomically(manifest.globalRollback, loc.globalAgents);
    } else {
      await rm(loc.globalAgents, { force: true });
    }
  }
  for (const target of [...(manifest.templates ?? [])].reverse()) {
    await rm(target, { recursive: true, force: true });
  }
}

function isWithin(root, target) {
  const relative = path.relative(path.resolve(root), path.resolve(target));
  return relative !== "" && !relative.startsWith("..") && !path.isAbsolute(relative);
}
