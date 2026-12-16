---
case: explore-time-reported-from-one-folder
date: 2026-12-14
area: qa / exploratory reporting (how long, how much was done)
type: mistake
skill: qa
scope: agent: qa
---

Nangyari:  The owner asked how long the SG UAT site was explored. I said "18 minutes", reading only the app-explorer files (`explore-*.json`, 11:37-11:55). I missed the exploratory-tester run in `explore\portal\` (14 sessions, 12:01-12:16, 12 findings), the verify pass (12:17-12:21) and the login and catalog probes (10:56-11:36). The owner doubted it ("weh 18min mo lang inexplore?").
Dahilan:   I answered from memory of one stage instead of listing every file in the run folder by time.
Ayos:      Listed the run folder by write time and corrected the answer: about 1 h 25 min of exploring in the morning (10:56-12:21), plus probes in the evening.
Rule:      Before stating how long or how much was done, list the whole run folder by time (`Get-ChildItem -Recurse -File | Sort-Object LastWriteTime`) and count every stage: app-explorer, exploratory-tester, verify, probes.
Promoted:  2026-12-15, qa references/testcase-doc.md "Executing the test cases" step 5 Hand-over (the owner's go)
