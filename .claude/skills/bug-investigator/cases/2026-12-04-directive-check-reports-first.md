---
case: directive-check-reports-first
date: 2026-12-04
area: any scheduled run (B2B batches, login health, Jira comment step)
type: directive
skill: bug-investigator
---

Nangyari:  The 08:30 B2B batch posted no Jira comment. I checked the wrong scheduled task and the Windows events before opening reports\logs, where the answer was in one line ("NOT STARTING: only 627 MB free"). The owner: "tagal mo mag check", "next time tignan mo agad reports", "para di ka nag ooverthink".
Dahilan:   I started from the scheduler side instead of the run's own output.
Ayos:      Answered from reports\logs\scheduler-batch-am-20261204.log.
Rule:      "Bakit hindi nag-run / walang comment" → open that day's reports\logs (and the run's report) FIRST and answer from it; check task settings only if the log is missing.
Short:     "Bakit hindi nag-run" -> open that day's reports and logs first; check task settings only if the log is missing.
Promoted:  2026-12-17, bug-investigator references/investigate.md rule 9 (the owner's go: "sige go, proceed mo yung top 3", 2026-12-17); still loaded every session as a directive
