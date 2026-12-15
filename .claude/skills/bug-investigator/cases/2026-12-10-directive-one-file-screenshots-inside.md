---
case: directive-one-file-screenshots-inside
date: 2026-12-10
area: all deliverables (Excel reports, QA hand-overs)
type: directive
skill: qa
---

Nangyari:  The GWSPHEN exploratory findings came as a Downloads folder: the xlsx plus a separate screenshots\ folder (E1.png ... E19.png). The Excel had only thumbnails, and its captions pointed at the folder. The owner: "di ko lang trip na hinihiwalay mo pa yung screenshot, di ba pwedeng nasa loob nalang din sya ng excel file? pwede pa take note to? ayoko ng approach na makalat e hirap basahin at intindihin".
Dahilan:   I kept the full-size screenshots outside the workbook so they could be zoomed. directive-tc-status-and-evidence-links already says screenshots are embedded in the workbook, one file. I applied that only to TC workbooks and not to this report.
Ayos:      Rebuilt as one file: the deliverables folder/GWSPHEN-Exploratory-Findings-2026-12-09.xlsx. The Bugs sheet has a thumbnail in each row. Each caption links to a full-size copy on a "Screenshots" sheet, and that sheet links back to the row. There is no side folder. The old folder goes to the deliverables folder/_archive once Excel closes it.
Rule:      Every deliverable is ONE file. Screenshots and evidence are embedded inside it: thumbnails in the rows, full size on a Screenshots/Evidence sheet with links both ways. Never ship a side folder of images or loose files next to it. If something truly cannot be embedded (video, a huge export), give one full path in the reply, not a folder.
Short:     One file per deliverable, screenshots embedded inside (thumbnail + full-size sheet, linked); never a side folder.
Promoted:  qa references/agent-pipeline.md (URL-only mode hand-over) and .claude/agents/qa-reporter.md Rules (the owner's go "proceed check ko uli", 2026-12-10)
