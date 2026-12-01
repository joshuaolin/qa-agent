---
case: qa-office-empty-office
date: 2026-11-30
area: qa-office / public/office.js (AFTER_WORK, QA Lab roles)
type: correction
skill: coding-partner
---

Nangyari:  The owner: "naka idle yung qa lab, wala ng tao" and "nag uuwian agad di man lang tumambay sa coffee area ... mas better yung last time or may mali sa logic".
Dahilan:   Not a code bug; the timings I chose made the office empty most of the day. A desk is done 40 min after its run (settleMinutes), then AFTER_WORK sends 25% home within 10-60 s, buddies 1.5-3.5 min after the last of their batch, and linger 5-20 min. Only 15% stay 1-3 h. So the AM batch is gone by about 09:40 and the noon batch by about 12:30, and anyone opening the page later sees nobody (leaveAt already passed). In the QA Lab a role sits only when its files changed in the last 15 min. Live /state 2026-11-30: TEST ANALYST last 11/24, FAILURE ANALYST 11/23, AUTOMATION QA 11/20, VISUAL QA never, so 4 of 7 desks are always empty.
Ayos:      With the owner's go: a 30-90 min coffee break first, leaveNow 1-5 min after it, linger 1-3 h, stay until 5-30 min before closing. Idle roles read at their desks about 32 of every 50 min (whenIdle: desk). A whole-day simulation (probe-day.js) gives 12 of 12 order checkers in at 10:00, 8 at 13:00, 4 at 15:00 and 3 at 17:00, against nearly 0 after 09:40 before. Archived first in qa-office/archive/v4.
Rule:      For a live-data visual, simulate a whole day against real data (when does each person leave, how many are visible at 10:00, 14:00, 17:00) before handing it over, not just the transition moments.
Promoted:  not promoted: specific to qa-office for now
