---
case: write-tc-blocked-shown-passed
date: 2026-12-07
area: Playwright Framework / .claude/skills/qa/testcase/write_tc.py
type: bug
skill: qa
---

Nangyari:  In the GWS PH-EN POC workbook, TC-GWSPHEN-46 showed Status "Passed" although results.json had it as `"status": "blocked"` (Facebook answered HTTP 400 to the script).
Dahilan:   Outcome.verdict() (write_tc.py:161-182) only looked for "fail" and "na" rows; a "blocked" row fell through to the else branch and was called Passed. Blocked was only handled as a seq 99 entry or a review.json status. Checked the other run folders (<ticket>, TC-GWSPILOT, <ticket>, <ticket>, TC-DEMOLOGIN). Only <ticket> had a blocked row (seq 8), and its review.json already set seq 8 to Blocked, so its workbook was right; a rebuild with the fix came out identical. No delivered workbook was wrong.
Ayos:      A per-row "blocked" result now gives Status Blocked, "blocked on <locale>" (after a fail, which still wins). Workbook rebuilt: 31 Passed, 14 Failed, 1 Blocked, matching results.json.
Rule:      After write_tc.py, count the Status column by value and compare it with results.json's status counts before handing the workbook over.
Promoted:  not promoted: the code fix removes the cause; the count check is in this case for the orchestrator
