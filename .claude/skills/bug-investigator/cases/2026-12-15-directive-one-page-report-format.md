---
case: directive-one-page-report-format
date: 2026-12-15
area: one-page Word reports the owner presents (a run, an explore, a pilot)
type: directive
skill: qa
scope: agent: qa
---

Nangyari:  The owner edited the SG UAT one-page report personally. The owner used labels with "=", manual line breaks, and labels made bigger instead of real headings, then asked "linisin mo nalang format hehe pangit tignan e". I rebuilt it with the same content and order in a clean layout. The owner said "goods take note sa gantong format ha".
Dahilan:   My first version came from the Claude Doc export: Calibri, plain tables, no visual weight for the numbers. The owner's version had the content the owner wanted but no real styles.
Ayos:      Built a raw-XML docx: qa-reports\TC-SGUAT\report\build_clean_report.py (the deliverables folder/SG-UAT-Exploratory-Report.docx, 2026-12-15). The owner's 09:55 edit is kept next to it.
Rule:      A one-page report the owner presents uses this look, and keeps the owner's content and order when the owner has edited it:
           (1) Arial throughout. Letter page, 0.9" top and bottom, 1" sides.
           (2) Title 18pt bold dark blue 1F3864. Under it, one 9.5pt gray line (site · date) with a dark blue rule below.
           (3) Section labels are real Heading 2 (12.5pt bold dark blue, 15pt before), never enlarged text or manual line breaks.
           (4) Key figures (time, coverage) go in a borderless 2-column list: gray label on the left, bold value on the right, an optional gray note after the value, and a thin gray line between rows.
           (5) Result counts are side-by-side tiles with a big number, a small gray label, a colored top bar and a light fill: Passed green, Failed red, Blocked orange, Total blue.
           (6) Notes are a real numbered list with dark blue bold numbers.
           (7) The stage table has a dark blue header with white bold text, light zebra rows, thin gray row lines, and the duration column in bold.
           (8) Tidy the owner's wording only where it repeats or reads wrong, and list every wording change in the hand-over.
           Build it with qa docs-kit/scripts/one_page_report.py from a copy of templates/one_page_report.example.json: change only the data.
Short:     One-page report look: Arial, dark blue title + gray site/date line, real Heading 2s, label/value list, colored result tiles, numbered notes, dark-blue-header zebra table; keep the owner's content.
Promoted:  2026-12-15, qa docs-kit/scripts/one_page_report.py + templates/one_page_report.example.json (same bytes as build_clean_report.py, all 9 parts) + references/team-doc-update.md "One-page report" (the owner's go: "proceed mo yan lahat"); still loaded every session as a directive
