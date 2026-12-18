---
case: schedule-guard-etimedout
date: 2026-12-17
area: utilities/schedule-guard.js check (the PowerShell call that reads the scheduled tasks)
type: bug
skill: developer
scope: project: Playwright Framework
---

Nangyari:  Between 17:20 and 17:30, `node utilities\schedule-guard.js check` failed three times with "error: schedule guard failed: spawnSync powershell.exe ETIMEDOUT" (exit 1). The same command a minute later answered "clear" after 18 s, and once "wait: LoginHealthMonitor starts in 3 min (17:30)".
Dahilan:   Hindi ko pa alam. Likely the spawnSync timeout on the scheduled-task query is too short when the PC is busy (headed Playwright runs and probes were going), but the timeout value and the query time are not checked yet.
Ayos:      None yet. Each ETIMEDOUT was treated as not clear: no browser started on it, and the next check was retried before any launch.
Rule:      A guard error is never "clear": no browser starts on exit 1. Retry the check once; if it fails again, wait and check again, and never skip it.
Promoted:  not yet (open bug: measure the PowerShell query time and the spawnSync timeout in schedule-guard.js, then fix with reviewer-agent and the owner's go)
