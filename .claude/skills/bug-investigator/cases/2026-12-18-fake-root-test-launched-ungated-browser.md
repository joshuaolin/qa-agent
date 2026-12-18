---
case: fake-root-test-launched-ungated-browser
date: 2026-12-18
area: testing explore-step.cjs in a copied folder with no Framework files (public-mirror check)
type: mistake
skill: developer
scope: agent: main session (any browser launch)
---

Nangyari:  To prove the explore runner loads without main/B2B/SubmissionGuard.js and utilities/schedule-guard.js, I copied it to a scratch "fake root" and ran it from a .ps1 script with a plan that clicks "Place order" on http://127.0.0.1:9/. I expected a refusal before any browser opened. The runner's own gate found no guard in the fake root and said clear, so a headless Chromium opened at 14:33:37 for about 5 s (goto failed with ERR_UNSAFE_PORT). The Framework guard at the same minute said wait: only 1538 MB free. LoginHealthMonitor's 14:30 cycle had already finished at 14:32:42 (5 passed, exit 0), so nothing overlapped.
Dahilan:   I assumed the click refusal happens before launch; it happens at the step, after goto. The fake root has no guard by design, and the browser-launch hook does not look inside a .ps1 file I run.
Ayos:      No harm seen; no browser left running. The next checks of a copied runner start inside the Framework guard's gate.
Rule:      Any run of a script that may open a browser, including a copy in a scratch folder with no guard of its own, starts only inside the Framework guard's gate (`schedule-guard.js run ... --`; the hook refuses check + if). Read where a refusal happens (before or after launch) before counting on it.
Short:     A copied runner with no guard is still a browser launch: gate it with the Framework guard first.
Promoted:  developer references/safety.md (next line under "test runs"), 2026-12-18 under the owner's go "ubusin mo na lahat ng pending natin"
