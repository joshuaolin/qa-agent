---
case: directive-no-redundant-deliverable
date: 2026-12-10
area: all deliverables (Excel reports, bug drafts, QA hand-overs)
type: directive
skill: qa
---

Nangyari:  The GWSPHEN findings workbook had 19 bug rows and 6 tabs. Some rows were the same kind of problem split up: 5 typo rows, 3 footnote rows, 3 accessibility rows. Owner questions and phone checks had separate tabs, although both are "still to do". The Summary repeated the bug table. The owner: "necessary ba lahat ng bugs? daming tabs? looks redundant yung iba pa check bro", then "pa take note neto ha ayokong na tong maulit".
Dahilan:   I kept one row per finding, as the tester and the drafts had them, and one tab per section of the markdown hand-over. I never asked whether the reader needs it split that way. Before shipping, I checked accuracy but not redundancy.
Ayos:      Rebuilt with 10 rows (same-kind findings grouped into one row with a list) and 4 tabs (Summary, Bugs, Next steps, Screenshots). The Summary is short and does not repeat the bug table. Internal columns are dropped.
Rule:      Before handing over any deliverable, run a redundancy check:
           (1) One row per problem, never grouped by kind. A finding with several problems, or one problem on several pages, gets a row each. Only the same issue seen on desktop and on the phone is one row (the owner 2026-12-11: "go sa A, okay lang isang row pag desktop at phone"). (Amended 2026-12-11, the owner: "dapat ata naka 1 by 1 lahat ng issue hindi sya redundant, ang redundant na minention ko last time is yung mga tabs". The old rule (1) grouped same-kind findings into one row: wrong.)
           (2) Make a tab only for a different reader or action. Aim for 4 or fewer: Summary, the items, next steps (questions + checks together), evidence.
           (3) Never show the same content twice: the Summary gives the headline, the counts and the top fixes, not a copy of the item table.
           (4) No internal columns, codes or file paths for the reader.
           Ask "can this be merged or dropped?" for every tab, table and column before sending, never for an issue.
Short:     One row per problem (never grouped by kind; desktop + phone = one row); redundancy check is for tabs: 4 or fewer, no repeated tables, no internal columns.
Promoted:  qa references/agent-pipeline.md (URL-only mode hand-over) and .claude/agents/qa-reporter.md Rules (the owner's go "proceed check ko uli", 2026-12-10; rule (1) corrected in both 2026-12-11 on the owner's "take note to ha")
