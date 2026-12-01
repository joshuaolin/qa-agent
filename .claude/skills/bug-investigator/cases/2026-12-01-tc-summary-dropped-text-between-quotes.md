---
case: tc-summary-dropped-text-between-quotes
date: 2026-12-01
area: Playwright Framework / qa testcase writer
type: bug
skill: qa
---

Nangyari:  TC-GWSPILOT.xlsx column K read `href reads "/ma-fr/store-locator/", "/store-locator/" (+1 more)` for TC-12: the map's expected value looked like something seen on the page, and "(+1 more)" counted a list item that did not exist. reviewer-agent flagged it; the run data was reworded around it the same day.
Dahilan:   Proven (segment_check.py, before/after): write_tc.py Summary.segment() rebuilt any segment with more than MAX_QUOTES (2) quoted values as `head + first two quotes + (+N more)`, dropping every word between and after the quotes, even when the quotes were not a list.
Ayos:      Proposed by the developer subagent (first job, in a worktree): Summary.lists() finds only real lists (quotes joined by ", " or ", #n "), and segment() shortens only those, keeping every other word. 0 of the K cells changed across all 5 tickets in qa-reports; reviewer-agent: diff correct, 2 low findings (an older URL-strip bug that can eat a closing quote, and this case). Merged on the owner's go ("go lahat") with the URL fix (`[^/\s"]+`): 0 of 74 K cells changed, TC-GWSPILOT.xlsx rebuilt.
Rule:      A summary that shortens text drops only list items it counts, never the words around them; check it with a line that mixes a seen value and an expected value.
Promoted:  write_tc.py Summary.lists()/segment(), 2026-12-01
