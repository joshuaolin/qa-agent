param(
  [string]$TaskName = 'QA Office',
  [string]$TaskPath = '\automation\',
  [int]$DelaySeconds = 30,
  [int]$Port = 4321,
  [int]$WatchMinutes = 10,
  [switch]$NoBrowser,
  [switch]$NoWatchdog,
  [switch]$Remove
)

$watchdogName = "$TaskName watchdog"

if ($Remove) {
  $removed = 0
  foreach ($name in @($TaskName, $watchdogName)) {
    try {
      Unregister-ScheduledTask -TaskName $name -TaskPath $TaskPath -Confirm:$false -ErrorAction Stop
      Write-Host "Removed '$TaskPath$name'."
      $removed++
    } catch {
      Write-Host "No task '$name' in '$TaskPath'." -ForegroundColor Yellow
    }
  }
  if ($removed -eq 0) {
    Write-Host 'Pass the same -TaskPath you installed with.' -ForegroundColor Yellow
    exit 1
  }
  return
}

$launcher = Join-Path $PSScriptRoot 'hidden.vbs'
$base = "//B //Nologo `"$launcher`" -Port $Port"
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 5)
$user = "$env:USERDOMAIN\$env:USERNAME"

$logonArguments = if ($NoBrowser) { "$base -NoBrowser" } else { $base }
$logon = New-ScheduledTaskTrigger -AtLogOn -User $user
$logon.Delay = "PT${DelaySeconds}S"
Register-ScheduledTask -TaskName $TaskName -TaskPath $TaskPath -Action (New-ScheduledTaskAction -Execute 'wscript.exe' -Argument $logonArguments) -Trigger $logon -Settings $settings -Description 'Starts the QA Office server at logon and opens it in the browser.' -Force | Out-Null
Write-Host "Registered '$TaskPath$TaskName': QA Office starts $DelaySeconds s after you log on."

if ($NoWatchdog) {
  return
}
$every = New-ScheduledTaskTrigger -Once -At (Get-Date).Date -RepetitionInterval (New-TimeSpan -Minutes $WatchMinutes) -RepetitionDuration (New-TimeSpan -Days 3650)
$principal = New-ScheduledTaskPrincipal -UserId $user -LogonType Interactive
Register-ScheduledTask -TaskName $watchdogName -TaskPath $TaskPath -Action (New-ScheduledTaskAction -Execute 'wscript.exe' -Argument "$base -NoBrowser") -Trigger $every -Settings $settings -Principal $principal -Description "Every $WatchMinutes min: starts the QA Office server again if it stopped. Does nothing while it runs." -Force | Out-Null
Write-Host "Registered '$TaskPath$watchdogName': checks every $WatchMinutes min and restarts the server if it is down."
