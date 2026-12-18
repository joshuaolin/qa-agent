---
case: handover-path-not-checked
date: 2026-12-18
area: any deliverable handed over by path (SG UAT login report for the 12-19 presentation)
type: bug
skill: developer
scope: agent: all
---

Nangyari:  The SG UAT hand-over and its memory said three files were in Downloads: SG-UAT-Login-Automation-Report-v5.docx, SG-UAT-Login-Run-Recording.mp4 and TC-SGUAT-login-v3.xlsx. On 2026-12-18, while preparing the commit, a listing of Downloads showed none of the three. v5 and the video were only in qa-reports\TC-SGUAT\login-run\report, and the workbook only in login-run\out. The video was in Downloads, but as automation-recording.mp4 (same hash), a name the docx link does not find. The owner presents on 2026-12-19.
Dahilan:   The docx was built in the report folder, and the hand-over named the Downloads path it should have been copied to. Nobody listed Downloads before the hand-over, so the missing copy step went unseen.
Ayos:      Copied the three files to Downloads under the handed-over names (none existed there, so nothing was overwritten). The docx video link is relative (SG-UAT-Login-Run-Recording.mp4), so it opens again with both files side by side.
Rule:      Before a hand-over names a file path, list that exact path and read its size and time; a path that was not listed is not handed over. A docx that links a file is handed over only after its link target has been checked next to it.
Promoted:  developer references/communication.md "Deliverables are files", the owner's go "ubusin mo na lahat ng pending natin", 2026-12-18
