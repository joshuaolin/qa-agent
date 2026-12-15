---
case: explore-shots-unmarked-no-url
date: 2026-12-10
area: qa / exploratory findings workbook (any deliverable with screenshots)
type: mistake
skill: qa
---

Nangyari:  The GWSPHEN findings workbook embedded raw screenshots with no page URL and no mark on the problem. Some findings had no screenshot at all (E8, E11, E12, E14). The owner: "yung sa mga screenshot parang nag huhula pa ako e pwede bang iinclude mo yung URL + i highlight mo yung specific na issue? para mas madali ma gets?". The reviewer gate had also flagged both gaps.
Dahilan:   The rule already existed: directive-tc-steps-anyone-can-follow says every screenshot shows the page URL and marks the component (tool: .claude\skills\qa\testcase\evidence-shot.cjs). It was promoted only to testcase-doc.md, so I read it as a test-case rule and did not apply it to the exploratory report. absent-component-no-screenshot (a claim with no screenshot is a gap) was skipped for the same reason.
Ayos:      In build_explore_xlsx.py, every screenshot now gets the same look as evidence-shot.cjs: a "Page URL" strip on top, plus a red box with a short label on the problem, drawn on the existing shots with fixed boxes. The 4 missing shots are captured read-only on PROD with evidence-shot.cjs (qa-reports\TC-GWSPHEN\explore\capture-missing.cjs). E2 gets both pictures, the slide and the page it opens.
Rule:      Every screenshot in any deliverable, not only test cases, shows the page URL and a red box with a label on the exact problem. A finding with no screenshot is a gap: capture one (read-only) before hand-over, or say why there is none.
Short:     Every deliverable screenshot: URL strip + red box on the issue; no finding without a screenshot.
Promoted:  2026-12-10 (the owner: "go sa 1"): qa references/agent-pipeline.md URL-only hand-over section, and .claude/agents/exploratory-tester.md Return rules (problem in view + "mark" field per finding)
Nangyari ulit: 2026-12-14 TC-SGUAT. The one-off run.cjs caught every EvidenceShot.capture error and saved a plain page.screenshot in its place. The target 'header, .v-toolbar' does not exist on EssilorOrder, so 10 shots had no URL strip, no red box and no mask, and the test account name was readable. reviewer-agent caught it. Why the rule missed it: it says what a shot must look like, but it does not say "never fall back". Fixed: a capture error is recorded and fails the run (exit 1, run-meta.json shotErrors). Extra rule: an evidence script never swaps in a plain screenshot; a capture error fails the build. Promoted 2026-12-14 (the owner: "go 1-3"): qa references/testcase-doc.md, execution step 2.
