---
case: tc-writer-row-cut-at-409
date: 2026-12-01
area: Playwright Framework / qa testcase writer
type: bug
skill: qa-agent
---

Nangyari:  TC-GWSPILOT.xlsx: the Test Steps cell (H) of TC-11 and TC-12 (18 steps each) showed only 17 steps in an Excel render. Eight rows were at the 409 pt height cap. reviewer-agent flagged the cap; the render showed the cut.
Dahilan:   Proven: write_tc.py sets each row to min(409, 12 × wrapped lines). Excel cannot make a row taller than 409 pt, so text beyond that is hidden, and the writer said nothing. Its own line estimate put TC-11 at 540 pt.
Ayos:      write_tc.py now prints a WARNING naming every row and column taller than 409 pt, and tc_rows.json takes an optional "widths" (e.g. {"H": 90}) that widens a column for that workbook only. TC-GWSPILOT rebuilt with H 90: no warning, the Excel render shows all 18 steps. Regression: TC-AAV2266 rebuilt to the scratchpad has the same widths, heights and values as the Downloads copy.
Rule:      A TC workbook build that prints the 409 pt WARNING is not done: widen the column with "widths" or shorten the cell, rebuild, and look at the longest row in an Excel render.
Promoted:  testcase-doc.md ("widths" and the warning), 2026-12-01
