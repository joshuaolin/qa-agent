---
case: handover-skipped-missed-login-cycle
date: 2026-12-11
area: Playwright Framework / B2B login health / Jira sanity ticket
type: bug
skill: qa
scope: project: B2B login health / Jira sanity ticket
---

Nangyari:  The owner: "question sa <ticket> bakit di mo inaassign kay the lead? at change status??" / "diba pinag usapan na natin yun?". <ticket> "[Sanity checks] 7 - 11 Dec", last day Fri 2026-12-11. Orders 08:30 and 11:30 were all PASS, clone <ticket> made at 11:30. The 20:45 login step posted its comment (3207182) but logged "handover: no (login checks incomplete: 25 of 26 runs)".
Dahilan:   The 12:30 login-health cycle never started. Task Scheduler events 104/101 at 12:30:03: "failed to log on \automation\LoginHealthMonitor ... LogonUserExEx", error 2147944309 = 0x80070775 (ERROR_ACCOUNT_LOCKED_OUT, the Windows account was locked out at that moment). No sleep or power-off; the 13:00 cycle ran normally. The hand-over rule (directive-login-checks-jira) needs a complete login day, so the step left the ticket with the owner, as designed. The Monday catch-up uses the same check, so it would also leave it.
Ayos:      The owner then changed the rule: "basta pag due to internet issue ang cause, wag mo isali". Removed the "login checks incomplete" blocker from LoginJiraComment.handoverFor; only real login failures and non-PASS order sites block now. Dry run 12/11: "handover: yes -> Ready for review, assign the lead"; dry catch-up for Mon 12/14: "would move <ticket> to Ready for review and assign the lead". README "Login checks comment" item 2-3 and directive-login-checks-jira amended.
Rule:      On "bakit di na-hand over / di na-assign", read the day's login-jira-<date>_2045 log "handover:" line first, then the login-health-only scheduler log and the TaskScheduler/Operational log (events 101/104) for a missing slot. Internet issues and missed cycles never block the hand-over; only a real failure does.
Short:     Hand-over skipped = read the 20:45 log's "handover:" reason first; internet issues and missed cycles don't block it (since 2026-12-11), only a real failure.
Promoted:  case only: the steps are for this kind of "bakit di na-hand over" ask; the hand-over rule itself is directive-login-checks-jira (bookkeeping fix 2026-12-18, ar-agent review 12-17)
