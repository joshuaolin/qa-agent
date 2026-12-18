---
case: guard-printed-wait-run-went-on
date: 2026-12-17
area: interactive Playwright runs started from one PowerShell command (guard check + run)
type: mistake
skill: developer
scope: agent: main session (any browser launch)
---

Nangyari:  For the TC-SGUAT-02 rerun at 18:25:35 the command logged `node utilities\schedule-guard.js check --minutes 2` into run-guard.log, and the guard answered "wait: LoginHealthMonitor starts in 5 min (18:30)". The same command then started the headed Playwright run anyway. The run took 12 s (done 18:25:50), so it did not overlap the 18:30 job, but it broke directive scheduled-jobs-first.
Dahilan:   The guard call was inside a string written to the log (`"... $(node utilities\schedule-guard.js check ...)"`), and nothing after it read the exit code. The two earlier runs that day wrapped the run in `if ($LASTEXITCODE -eq 0) { ... }`; this one was written in a hurry without that wrapper.
Ayos:      Owned in the hand-over. No other launch until LoginHealthMonitor's 18:30 cycle had finished. The next launches use the gated form.
Rule:      A browser launch runs only inside the guard's gate in the same command: `node utilities\schedule-guard.js run --minutes N --max-wait 0 -- <run>` (since 2026-12-18 the browser-launch hook refuses any other form, check + if included). A guard call that only prints or logs is not a gate.
Short:     Gate every browser launch on the guard's exit code in the same command; a logged guard line is not a gate.
Promoted:  built 2026-12-18: `node utilities\schedule-guard.js run --minutes N --max-wait 0 -- <command>` (qa references/run-safely.md, tests/SGUAT/README.md), the owner's go "ubusin mo na lahat ng pending natin"
