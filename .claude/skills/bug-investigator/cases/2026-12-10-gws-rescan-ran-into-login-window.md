---
case: gws-rescan-ran-into-login-window
date: 2026-12-10
area: qa / GWS suite runs vs Task Scheduler LoginHealthMonitor quiet window
type: mistake
skill: qa
---

Nangyari:  The owner asked "legit ba? pa rescan uli". At 15:10 the guard said clear and I started the full PH-EN + PH-EN-PROD verify (162 flows) in the background, guessing it would end in about 10 min, before the 15:25 login-health lead. It was still running at 15:31, inside the 15:30 cycle, and I only saw it when the owner asked "kamusta?". I stopped it then (TaskStop) at about F075 of PH-EN-PROD. The 15:30 <site> retry was not caused by it: <site> had already failed all 3 attempts in the 15:00 cycle (untranslated field_* keys, no ordering nav), before the rescan started.
Dahilan:   The guard is checked only at the start. The run time was a guess from the 12:31 verify, and this afternoon's run was twice as slow (connection resets and blank loads): the owner said the PC was on mobile data then ("mobile data gamit ko kanina e"). Nothing watched the clock while it ran, so the "a running one yields at the next step" half of directive-scheduled-jobs-first was not met.
Ayos:      Stopped the run at 15:31; no leftover browsers. Results so far are kept in qa-reports\TC-GWSPHEN\suite-2026-12-10\rescan-1510.log.
Rule:      A background browser run that may not end 5 min before the next quiet window gets a watcher at start: a Monitor that runs `node utilities\schedule-guard.js check` every minute and stops the run the moment it is not clear. Never rely on an estimated duration.
Short:     Background browser run near a quiet window: start a guard watcher (Monitor + schedule-guard check), stop on not-clear; no duration guesses.
Promoted:  2026-12-17, qa references/run-safely.md "Scheduled jobs always win", Watch bullet (the owner's go: "sige go, proceed mo yung top 3")
