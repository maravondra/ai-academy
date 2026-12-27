<#
  Adapter between Promptfoo (exec provider) and GitHub Copilot CLI.
  Promptfoo passes three arguments: prompt, provider options (JSON), test context (JSON).
  Only the final answer may go to stdout, because Promptfoo stores all of stdout as the output.
#>
param(
    [Parameter(Mandatory)] [string] $Prompt,
    [string] $OptionsJson = '{}',
    [string] $ContextJson = '{}'
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)

# Set COPILOT_COMMAND to fixtures/mock-copilot.ps1 to test the pipeline without calling a model.
$command = if ($env:COPILOT_COMMAND) { $env:COPILOT_COMMAND } else { 'copilot' }

$arguments = @(
    '-p', "Use the /jira-ticket-generator skill. $Prompt"
    '-s'
    '--no-ask-user'
    '--allow-tool=shell(python:*)'
)

$output = & $command @arguments
$exitCode = $LASTEXITCODE

if ($exitCode -ne 0) {
    [Console]::Error.WriteLine("Copilot CLI ended with exit code $exitCode.")
    exit $exitCode
}

$text = ($output -join "`n").Trim()
if (-not $text) {
    [Console]::Error.WriteLine('Copilot CLI returned an empty answer.')
    exit 1
}

[Console]::Out.Write($text)
exit 0
