---
case: login-mail-relay-outage-and-missing-folders
date: 2026-12-03
area: login-health-only / reports/LoginHealth / SMTP relays
type: bug
skill: qa
---

Nangyari:  The owner got no login health mails this morning. The 08:00, 08:30, 09:00 and 09:30 cycles ended "MONITOR BROKEN"; mails came back from 10:00. The 12-02 daily summary was never sent, and every run folder older than 12-03 08:00 is gone (retainDays is 7).
Dahilan:   Both relays (the internal mail relay) dropped every SMTP connection (ECONNRESET, "Greeting never received") from 12-02 19:13 to 12-03 09:33 PHT, per scheduler-20261202/20261203.log, so the teardown hit its 120s limit. Green mails are never spooled (AlertMailer.js:343, only kind 'fail'), so those were lost by design. The 12-02 summary was tried at 08:00 (failed, left unmarked), but the 12-02 folders were deleted between 08:01 and 08:30, so the later cycles had nothing to send. The owner deleted them personally in a manual cleanup (the owner said so the same day). Before the owner did, I had ruled out the monitor's prune, a git clean and every Claude session.
Ayos:      Relays are fine again since 10:00. The cleanup touched nothing today's runs use: the 12-03 folders, .sent markers, logs, workbooks, .env, and the B2B jira-comments.json, outbox and .auth were all intact. Only loss: the 12-02 daily summary mail; login-health-20261202.xlsx (08:01) still has that day.
Rule:      When run folders vanish and no code or session explains it, ask the owner "did you clean up?" before digging further; and a daily summary with no run folders for its day can never be sent, so check the folders exist before saying "it will retry".
Promoted:  not promoted: a one-off; the monitor already prunes after retainDays (7).
