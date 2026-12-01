---
case: tc-writer-overwrote-output-on-failure
date: 2026-12-01
area: Playwright Framework / qa testcase writer
type: bug
skill: qa
---

Nangyari:  A rebuild of TC-GWSPILOT.xlsx stopped with "4 screenshots on one line; the Evidence sheet has 3 screenshot columns". The good workbook had already been moved to the archive, and the deliverables folder/TC-GWSPILOT.xlsx was left as a bare copy of the template (no "Test Cases" sheet, template Dashboard text).
Dahilan:   Proven: write_tc.py run() archived the previous output and copied the template over it before building, so any error during the build left a broken deliverable in Downloads.
Ayos:      run() now builds into `<name>.building.xlsx` next to the output, deletes it on any error, and only then archives the previous copy and moves the new one into place. Tested: a failing build left the Downloads file byte-identical (same hash) and no temp file behind. The good copy was restored from the archive (TC-GWSPILOT-20261201-191843.xlsx).
Rule:      A writer that replaces a deliverable builds into a temporary file first and swaps it in only after the build succeeded; a failed build never touches the previous file.
Promoted:  write_tc.py (the code itself), 2026-12-01
