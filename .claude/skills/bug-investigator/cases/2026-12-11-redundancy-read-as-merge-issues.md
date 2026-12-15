---
case: redundancy-read-as-merge-issues
date: 2026-12-11
area: GWSPHEN exploratory findings workbook; qa-reporter; agent-pipeline.md hand-over
type: mistake
skill: qa
---

Nangyari:  The owner asked why the exploratory run found only 12. The Bugs sheet had 12 rows because I had merged 22 findings by kind (3 typos in one row, 5 product pages' footnotes in one row, phone icons and carousel dots in one row). The owner: "dapat ata naka 1 by 1 lahat ng issue hindi sya redundant, ang redundant na minention ko last time is yung mga tabs bro pa ayos", then "take note to ha".
Dahilan:   On 2026-12-10 the owner's complaint ("necessary ba lahat ng bugs? daming tabs? looks redundant yung iba") named both bugs and tabs. I read it as "merge same-kind issues" and wrote that into the directive and two skill files, without restating which part the owner meant before acting. Merged rows also hid the real count: the owner read 12 as "the agent found little".
Ayos:      First rebuild split only the multi-page findings (22 rows); reviewer-agent ✗ (rows still held several problems). The owner then picked "one row per problem" (option A, desktop + phone stays one row): final workbook 39 rows (a duplicated note that is also unused is one problem, one row), a "Compared with" column, 13 read-only recaptures 2026-12-11, built by explore\make_issues.py + build_issues_xlsx.py. Earlier 22-row note: Footnotes split into Varilux, Transitions, Stellest; phone names split into header and Varilux slider. Same 4 tabs. The Transitions screenshot also showed notes 5 and 6 are the same text; added to that row. Directive rule (1) corrected in the case, agent-pipeline.md and qa-reporter.md. Old workbook in the deliverables folder/_archive\GWSPHEN-Exploratory-Findings-2026-12-09-20261211-153958.xlsx; old drafts in explore\_archive\bug-drafts-explore.before-one-row-per-issue.json.
Rule:      When a complaint names several things ("bugs? tabs? redundant"), restate which one you will change before turning it into a rule; never merge issues to cut row count: one row per problem (desktop + phone = one row).
Promoted:  directive-no-redundant-deliverable rule (1), qa references/agent-pipeline.md, .claude/agents/qa-reporter.md (the owner's "take note to ha", 2026-12-11)
