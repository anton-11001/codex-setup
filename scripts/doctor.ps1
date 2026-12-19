[CmdletBinding()]
param(
    [string]$HomePath,
    [string]$CodexHome
)

$arguments = @("$PSScriptRoot/codex-setup.mjs", "doctor")
if ($HomePath) { $arguments += @("--home", $HomePath) }
if ($CodexHome) { $arguments += @("--codex-home", $CodexHome) }
& node @arguments
exit $LASTEXITCODE
