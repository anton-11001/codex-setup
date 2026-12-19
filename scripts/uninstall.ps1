[CmdletBinding()]
param(
    [string]$HomePath,
    [string]$CodexHome,
    [switch]$DryRun,
    [switch]$Force
)

$arguments = @("$PSScriptRoot/codex-setup.mjs", "uninstall")
if ($HomePath) { $arguments += @("--home", $HomePath) }
if ($CodexHome) { $arguments += @("--codex-home", $CodexHome) }
if ($DryRun) { $arguments += "--dry-run" }
if ($Force) { $arguments += "--force" }
& node @arguments
exit $LASTEXITCODE
