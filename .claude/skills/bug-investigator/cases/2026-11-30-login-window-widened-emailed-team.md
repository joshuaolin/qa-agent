---
case: login-window-widened-emailed-team
date: 2026-11-30
area: B2B login health live copy (login-health-only) / no emails to the team while testing
type: mistake
skill: coding-partner
---

Nangyari:  The live scheduler log `login-health-only\reports\LoginHealth\scheduler-20261130.log` shows a restart at 13:44Z with "window 08:00-20:30". A second restart at 13:45Z shows "window 08:00-23:30". After that, real cycles ran at 21:45 and 22:00 local time, each with "Alert sent … to recipients.pass: the owner, a teammate, the manager". It happened on the evening the NOUK fix was being tested. Who widened the window was never confirmed: I asked the owner on 11-30 and got no answer. The config was back to 20:30 by the next check.
Dahilan:   Someone widened the live `schedule.to` to run the full monitor after hours, probably to test the NOUK fix. The full monitor mails the team on every cycle. This broke the directive "never email the bosses or team while testing" (2026-11-27-directive-review-live-and-shared-only). The hr-agent review of 2026-12-01 found that it had only been logged as a clause inside another directive, not as its own case.
Ayos:      Recorded in 2026-11-30-directive-login-health-on-task-scheduler ("never widen schedule.to … test with LOGIN_HEALTH_ONLY plus --no-deps"). Logged here as its own case because of the HR review.
Rule:      Test login health only with `LOGIN_HEALTH_ONLY=<site>` plus `--no-deps` (no teardown, no mail), never by widening the live window or running the scheduler. A test that would mail anyone but the owner must use LOGIN_HEALTH_TEST_TO.
Short:     Never widen a live schedule window to test; LOGIN_HEALTH_ONLY + --no-deps only.
Promoted:  2026-11-30-directive-login-health-on-task-scheduler (Rule); coding-partner references/schedulers-windows.md "Never widen a live window to test" (the owner's go 2026-12-01: "proceed all")
