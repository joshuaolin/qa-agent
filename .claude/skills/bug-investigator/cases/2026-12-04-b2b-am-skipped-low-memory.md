---
case: b2b-am-skipped-low-memory
date: 2026-12-04
area: Playwright Framework / utilities/b2b-scheduler.js / run-b2b-sanity-checks-am
type: bug
skill: qa
---

Nangyari:  The owner asked why the 08:30 batch posted no Jira comment. The AM batch (task run-b2b-sanity-checks-am) ran at 08:30:02 and exited 1 (0x1) within 9 seconds. reports\logs\scheduler-batch-am-20261204.log: "NOT STARTING: only 627 MB free. One worker needs ~1.4GB". No test ran, so no Excel, no run folder and no Jira comment; the last record is 12/03. Nobody was told: the skip only shows in the log and in the task's last result.
Dahilan:   The scheduler's memory guard refused to start. At 09:2x free memory was 300 MB of 16 GB: Chrome ~4 GB (27 processes), a session-0 PowerShell started 2026-12-03 23:32 by svchost holding ~2.3 GB (owner not readable without elevation, not ours), VS Code ~1.3 GB, WebView2 ~1.3 GB. I also lost time first checking the wrong task (LoginJiraComment, which runs at 20:45) before opening reports\logs.
Ayos:      (1) On the owner's go ("sige run mo muna"), the AM task was started at 09:31. The new guard waited 8 min, started at 996 MB, and finished at 09:48: all PASS, Jira comment posted (<ticket> comment 3197208), report mailed. (2) the owner picked option 1: utilities\memory-guard.js + main\B2B\MemoryGuard.js + resources\B2B\memory-guard.js. Under 900 MB the wrapper checks every 60 s for up to 30 min, then writes SKIPPED with the reason. The check runs after the batch lock, releases the lock on a skip, skips the wait for dry runs, and has its own error status. reviewer-agent round 1 gave ✗ 6, all fixed. Uncommitted until the owner says commit.
Rule:      When a scheduled run "didn't happen", open reports\logs for that day first (scheduler-batch-*-YYYYMMDD.log, b2b-*.log), before reading task settings.
Promoted:  2026-12-17, bug-investigator references/investigate.md rule 9 (the owner's go: "sige go, proceed mo yung top 3", 2026-12-17)
