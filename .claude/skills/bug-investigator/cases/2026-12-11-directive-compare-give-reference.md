---
case: directive-compare-give-reference
date: 2026-12-11
area: all QA deliverables with findings (exploratory, TC, bug drafts)
type: directive
skill: qa
---

Nangyari:  In the GWSPHEN findings workbook, rows said things like "the page it opens says 'See no limit.'", "the products index calls the same tiles 'Correct your vision'", "the Natural Look page says 'Less reflection'", "the footer starts with Stellest", but gave no URL, place or screenshot of that other half. The owner: "diba may namention kang napag compare-ran, dont leave us hanging give mo rin yung reference saan yung mga may katulad", then "pa take note lahat ng sinabi ko here ha para ma update certain skills".
Dahilan:   The tester's findings quoted the compared text inside `actual`, and the hand-over only had a screenshot of the problem side. Nothing asked for the reference side.
Ayos:      Added a "Compared with" column to the workbook (URL, where on the page, quote, marked screenshot of the reference; read-only captures 2026-12-11 for the ones no old screenshot showed).
Rule:      Every finding that compares with something else gives the reference: URL, where on the page, the exact quote, and a marked screenshot of it, in its own column or field. Never leave the reader to look for the other half.
Short:     A finding that compares gives the reference: URL + where + quote + marked screenshot, own column.
Promoted:  qa references/agent-pipeline.md (URL-only hand-over), .claude/agents/qa-reporter.md, .claude/agents/exploratory-tester.md Return rules (the owner's "pa take note lahat ng sinabi ko here", 2026-12-11)
