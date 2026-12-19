[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$Target,
    [switch]$DryRun
)

$arguments = @("$PSScriptRoot/codex-setup.mjs", "init-workflow", "--target", $Target)
if ($DryRun) { $arguments += "--dry-run" }
& node @arguments
exit $LASTEXITCODE
