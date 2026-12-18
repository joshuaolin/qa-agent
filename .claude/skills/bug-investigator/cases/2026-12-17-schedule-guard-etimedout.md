---
case: schedule-guard-etimedout
date: 2026-12-17
area: utilities/schedule-guard.js check (the PowerShell call that reads the scheduled tasks)
type: bug
skill: developer
scope: project: Playwright Framework
---

Nangyari:  Between 17:20 and 17:30, `node utilities\schedule-guard.js check` failed three times with "error: schedule guard failed: spawnSync powershell.exe ETIMEDOUT" (exit 1). The same command a minute later answered "clear" after 18 s, and once "wait: LoginHealthMonitor starts in 3 min (17:30)".
Dahilan:   Measured 2026-12-18 on an idle PC: one check took 11-15 s. It started two PowerShell processes one after the other (the scheduled tasks query alone took 6.6 s, the free-memory read, and a third for top users when memory was low), each with a 30 s spawnSync timeout. A powershell.exe start alone took 2.1 s. On 12-17 the PC was busy with headed Playwright runs and probes, so one of those reads went past its 30 s and the whole check failed.
Ayos:      2026-12-18: ScheduleGuard reads the tasks and free memory in ONE PowerShell call (timeout 45 s) and retries once on ETIMEDOUT only; a second timeout or any other error still fails the check (exit 1, never clear). A check now takes 9.6-10.9 s. Review round 1 found the combined script had made a failed tasks query read as "clear" (a non-terminating PowerShell error left `tasks: []`); the script now starts with `$ErrorActionPreference = 'Stop'` (a bogus task path gives exit 1), and a configured task missing from \automation\ is a wait reason instead of being skipped. Tested with a fake reader (11 cases) and 20 CLI cases, including the bogus task path and a missing task. B2B MemoryGuard keeps its own read, unchanged.
Rule:      A guard error is never "clear": no browser starts on exit 1. Retry the check once; if it fails again, wait and check again, and never skip it.
Promoted:  fixed in main/ScheduleGuard.js (one read, one retry on timeout); exit 1 row in qa references/run-safely.md, the owner's go "ubusin mo na lahat ng pending natin", 2026-12-18
