---
case: directive-scheduled-tasks-no-popup
date: 2026-12-01
area: Windows Task Scheduler / every scheduled task we create
type: directive
skill: coding-partner
---

Nangyari:  The LoginHealthMonitor cycle pops a node terminal on the owner's screen every 30 minutes. The owner: "from now on hide mo na yung terminal pag mag run para hindi biglang pop up sa visual ko hehe maybe apply mo after ng current run okay?"
Dahilan:   Directive, no mistake behind it. Interactive tasks ("Run only when user is logged on") open their console on the desktop; `powershell -WindowStyle Hidden` still flashes one before it hides.
Ayos:      2026-12-01, after the 08:30 batch: utilities\tasks-run-logged-off.ps1 (the owner runs it once, with the owner's password) moves LoginHealthMonitor, LoginJiraComment and run-b2b-sanity-checks-am/pm to "Run whether user is logged on or not". The QA Office logon and watchdog tasks must stay in the owner's session (they open the browser and Explorer), so they launch through `wscript.exe qa-office\utilities\hidden.vbs`, which runs autostart.ps1 with window style 0 and passes its exit code back.
Rule:      No scheduled task may show a window on the owner's screen. Background jobs (checks, comments, batches) use "Run whether user is logged on or not" (Password logon). A task that has to stay in the owner's session because it opens a browser or Explorer launches through a wscript VBS (`WScript.Shell.Run cmd, 0, True`). A task action of `powershell.exe -WindowStyle Hidden` still flashes; `Start-Process -WindowStyle Hidden` inside a script does not. Check every new or changed task with Get-ScheduledTask: LogonType Password, or Execute wscript.exe.
Short:     No scheduled task pops a window: background jobs = "Run whether user is logged on or not"; a task that must stay in the owner's session (browser/Explorer) runs via a wscript hidden.vbs launcher; a `powershell -WindowStyle Hidden` action alone still flashes.
Promoted:  coding-partner references/schedulers-windows.md, the "No window" rule under "Rules for every task" (the owner's go 2026-12-01: "proceed all"). Live once tasks-run-logged-off.ps1 (the owner) and install-autostart.ps1 have run.
