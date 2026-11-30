param(
  [string]$TaskName = 'QA Office',
  [string]$TaskPath = '\',
  [int]$DelaySeconds = 30,
  [int]$Port = 4321,
  [switch]$NoBrowser,
  [switch]$Remove
)

if ($Remove) {
  try {
    Unregister-ScheduledTask -TaskName $TaskName -TaskPath $TaskPath -Confirm:$false -ErrorAction Stop
    Write-Host "Removed '$TaskPath$TaskName'. QA Office no longer starts at logon."
  } catch {
    Write-Host "No task '$TaskName' in '$TaskPath'. Pass the same -TaskPath you installed it with." -ForegroundColor Yellow
    exit 1
  }
  return
}

$script = Join-Path $PSScriptRoot 'autostart.ps1'
$arguments = "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$script`" -Port $Port"
if ($NoBrowser) {
  $arguments += ' -NoBrowser'
}

$action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument $arguments
$trigger = New-ScheduledTaskTrigger -AtLogOn -User "$env:USERDOMAIN\$env:USERNAME"
$trigger.Delay = "PT${DelaySeconds}S"
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 5)
Register-ScheduledTask -TaskName $TaskName -TaskPath $TaskPath -Action $action -Trigger $trigger -Settings $settings -Description 'Starts the QA Office server at logon and opens it in the browser.' -Force | Out-Null
Write-Host "Registered '$TaskName': QA Office starts $DelaySeconds s after you log on."
