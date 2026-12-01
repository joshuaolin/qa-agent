---
case: directive-login-health-on-task-scheduler
date: 2026-11-30
area: B2B login health (login-health-only live copy) / Windows Task Scheduler
type: directive
skill: developer
---

Nangyari:  The owner asked whether the login checks run on cron and whether the scheduler is slower, then: "delete yung luma tas gamitin natin si loginheaht monitor take note sa mga oras ha at yung mga auto comment natin para moving forward pag open ng pc ko mag run agad sila". The Node scheduler had been down since Fri 2026-11-27 21:30 (its process ended and nothing restarted it).
Dahilan:   Directive. It replaces the 2026-11-25 choice "login health on the node scheduler" for login health. A Windows task survives restarts, wakes the laptop and runs a missed slot when the PC is back on.
Ayos:      2026-11-30 22:4x: backed up both task XMLs to login-health-only\archive\2026-11-30-tasks, enabled LoginHealthMonitor. Deleting the old `login-checks` was refused (Access is denied, it was created elevated). It stays Disabled until the owner deletes it from an admin shell.
Rule:      Login health runs only from the Windows task LoginHealthMonitor: `node utilities\login-health-scheduler.js --once` in login-health-only, daily 08:00 every 30 min until 20:31, WakeToRun, StartWhenAvailable (a missed slot runs as soon as the PC is on), IgnoreNew, 28 min limit. Never also start `npm run schedule:login-health`, because two schedulers double every cycle, alert and summary. The owner, 2026-11-30: "take note yung login checks natin until 8:30 pm lang ha". The last cycle is 20:30. Never widen `schedule.to` or the task trigger past 20:30, not even for a test: a 23:30 window that night ran 21:45 and 22:00 cycles that emailed the team. A catch-up after 20:30 is skipped by `inWindow`. Test with `LOGIN_HEALTH_ONLY` plus `--no-deps`, never with the scheduler. The order checks stay on their own tasks (08:30, 11:30, StartWhenAvailable), and their Jira comments ride those tasks.
Nangyari ulit (2026-12-01): the owner wanted the auto comments to run on their own too ("yung mga auto comment natin para moving forward pag open ng pc ko mag run agad sila"). The login checks Jira comment moved from the Node scheduler `schedule:login-jira` to the task `\automation\LoginJiraComment`: `node utilities\login-jira-scheduler.js --once` in the repo, Mon-Fri 20:45, WakeToRun, IgnoreNew, 50 min limit. StartWhenAvailable is OFF until a catch-up posts the missed day instead of "today", because today's report doesn't exist the next morning. Never also run `schedule:login-jira`.
Short:     Login health = Windows task LoginHealthMonitor only, 08:00 to 20:30 every 30 min, last cycle 20:30, never later (wake + run-when-available); never also run schedule:login-health. Order checks + their Jira comments stay on run-b2b-sanity-checks-am/pm.
Promoted:  memory login-health-two-copies; developer references/schedulers-windows.md "Task Scheduler triggers, Node runs one cycle" (the owner's go 2026-12-01: "proceed all")
