<#
  Offline stand-in for Copilot CLI. It proves that the pipeline works
  (Promptfoo -> adapter -> answer -> assertions). It says nothing about the skill's quality.
#>
$prompt = $args -join ' '
$name = if ($prompt -match 'reset their password') { 'story' }
        elseif ($prompt -match 'export') { 'bug-incomplete' }
        else { 'bug' }

Get-Content -Raw -Encoding utf8 (Join-Path $PSScriptRoot "$name.md")
exit 0
