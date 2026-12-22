#!/usr/bin/env node
import { parseArgs, repoRoot, validateInstalled, validateSource } from "./setup-lib.mjs";

try {
  const options = parseArgs(process.argv.slice(2));
  const errors = options.installed ? await validateInstalled(options.home) : await validateSource(repoRoot);
  if (errors.length) {
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
  } else {
    console.log(options.installed ? "Installed setup is valid." : "Source setup is valid.");
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
