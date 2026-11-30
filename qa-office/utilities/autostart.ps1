param(
  [int]$Port = $(if ($env:QA_OFFICE_PORT) { [int]$env:QA_OFFICE_PORT } else { 4321 }),
  [int]$WaitSeconds = 40,
  [switch]$NoBrowser
)

$root = Split-Path $PSScriptRoot -Parent
$logs = Join-Path $root 'logs'
New-Item -ItemType Directory -Force $logs | Out-Null

function Test-OfficeUp {
  try {
    (Invoke-WebRequest "http://127.0.0.1:$Port/state" -UseBasicParsing -TimeoutSec 2).StatusCode -eq 200
  } catch {
    $false
  }
}

if (-not (Test-OfficeUp)) {
  $node = (Get-Command node -ErrorAction Stop).Source
  $log = Join-Path $logs 'office.log'
  $env:QA_OFFICE_PORT = "$Port"
  $command = "/d /c `"`"$node`" server.js >> `"$log`" 2>&1`""
  Start-Process -FilePath 'cmd.exe' -ArgumentList $command -WorkingDirectory $root -WindowStyle Hidden
  for ($i = 0; $i -lt $WaitSeconds -and -not (Test-OfficeUp); $i++) {
    Start-Sleep -Seconds 1
  }
}

if (-not $NoBrowser -and (Test-OfficeUp)) {
  Start-Process "http://localhost:$Port"
}
