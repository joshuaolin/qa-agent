---
case: directive-scheduled-jobs-first
date: 2026-12-07
area: Playwright Framework / login-health-only / Task Scheduler \automation\ / interactive work in Claude sessions
type: directive
skill: qa
---

Nangyari:  The owner, after the NOON batch was skipped while the GWS PH-EN POC ran: "pwede ba natin gawin sa future na kapag naka sched na yung scheduler ko di sila ma dedelay if may gagawin tayong dalawa ... pa take note paano mo gagawin yung prioritization neto".
Dahilan:   Scheduled jobs and interactive work share one 16 GB laptop; the B2B memory guard waits only for itself and nothing tells interactive work to make room. See case pipeline-poc-ran-over-noon-batch.
Ayos:      Prioritization, in order. (1) Quiet windows: before any browser run (subagent stage, probe, a11y/security/perf, suite run), read NextRunTime and State of every \automation\ task; start nothing if a B2B batch starts within 15 min or a login-health cycle within 5 min, or one is running or waiting for memory; the stage waits until it ends. (2) Yield: a scheduled job that has to wait for memory writes a priority flag (planned: reports\logs\priority-wait.json from the memory guard); interactive work checks it before every step and between pipeline stages, and on the flag it stops at the next step, closes its browsers (TaskStop the subagent) and resumes from the run folder after the batch releases its lock. (3) Lean: interactive work runs one browser at a time, and only when free memory is at least 2 GB. (4) The memory guard's wait lines name the top memory users, so a hog like the session-0 PowerShell pid 10568 (2.3 GB on 12/04, 7 GB on 12/07; Task Scheduler event 129 at 2026-12-03 23:32:51 = IT task <IT task>, which deletes itself after it runs) is visible. The owner restarted at 13:41; the task ran again 13:47-13:53 and finished normally.
Rule:      Scheduled jobs always win: no interactive browser run starts inside a scheduled job's quiet window or while one waits for memory, and a running one yields at the next step.
Short:     Scheduled jobs win: no interactive browser run in a job's quiet window or while one waits for memory; a running one yields.
Promoted:  qa references/run-safely.md "Scheduled jobs always win", agent-pipeline.md "Briefing a stage", developer safety.md "Before you change anything" 4, tests/B2B/README.md _b2b-batch.cmd row (go 2026-12-07; doc-only). Code: utilities/schedule-guard.js + main/ScheduleGuard.js + main/MemoryUsers.js + resources/schedule-guard.js; MemoryGuard priority flag and top users (go 2026-12-07, committed 0fe40f4)
