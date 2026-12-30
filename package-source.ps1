$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$out = Join-Path $root 'create-ai-source.zip'

$files = Get-ChildItem -Path $root -Recurse -File | Where-Object {
  $p = $_.FullName
  $p -notlike "$root\.git\*" -and
  $p -notlike "*\node_modules\*" -and
  $p -notlike "*\dist\*" -and
  $_.Name -notin @('.env', '.env.local') -and
  $_.Extension -ne '.zip'
}

if (Test-Path $out) { Remove-Item $out -Force }
$files | Compress-Archive -DestinationPath $out -Force
Write-Host "Created $out ($($files.Count) files, secrets and build artifacts excluded)"
