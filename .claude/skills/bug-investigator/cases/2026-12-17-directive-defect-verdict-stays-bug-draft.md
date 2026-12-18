---
case: directive-defect-verdict-stays-bug-draft
date: 2026-12-17
area: stage 6 report drafts (qa-reporter), application defect verdicts whose TC remark says "to confirm"
type: directive
skill: qa
scope: agent: qa-reporter
---

Nangyari:  In the 2026-12-17 qa-reporter A/B, nearly every defect row's Remarks said "to confirm with the content owner", while the failure analyst's verdict was `application defect`. qa-reporter.md's rule "a 'to confirm' remark goes into Next steps, not into a bug" would have pushed 8 of 10 defects out of the bug drafts. Both arms kept them as bug drafts against that rule, and the blind reviewer asked which rule wins. The owner: "bug draft na lang, ilagay yung reservation sa loob".
Dahilan:   Two rules in qa-reporter.md overlapped: one bug draft per application defect, and "to confirm" remarks go to Next steps. Nothing said which wins when both apply.
Ayos:      qa-reporter.md Rules: an application defect verdict stays a bug draft even when a remark says "to confirm"; the reservation goes inside the draft. Only a "to confirm" remark with no defect verdict goes to Next steps.
Rule:      An `application defect` verdict is always a bug draft; a "to confirm" remark or the analyst's reservation on it goes inside that draft (quoted, with who confirms), never moves it to Next steps.
Short:     Defect verdict + "to confirm" remark = bug draft, reservation inside it.
Promoted:  2026-12-17, .claude/agents/qa-reporter.md Rules and its Next steps row (the owner's decision: "bug draft na lang, ilagay yung reservation sa loob")
