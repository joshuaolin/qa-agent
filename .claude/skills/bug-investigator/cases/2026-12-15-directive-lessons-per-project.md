---
case: directive-lessons-per-project
date: 2026-12-15
area: casebook / qa lessons (where a lesson learned is kept)
type: directive
skill: bug-investigator
scope: agent: bug-investigator, qa
---

Nangyari:  The owner: "dapat each project na inaaral mo or ineexplore may single file sila nag pag sstoran mo na lesson learned", then "dapat ma distingued mo if project based ba yung lesson learned or naka agent based gets?", then "hiwalay na lessons file per project". Before this, project facts were spread over the feature maps (navigation only) and about 150 cases in one folder by date.
Dahilan:   Cases were sorted by date with loose area tags, so the lessons for one app could only be found by searching, and a project fact (an account with no catalog) sat in the same place as a rule for how an agent works.
Ayos:      Every case now carries `scope:` (`project: <name>`, `agent: <name>`, or both). Project lessons go to the qa skill's `references/lessons/<project>.md`, one file per project, read before any work on that project. Agent lessons are promoted into the agent's own file or skill reference, as before. The first file is lessons/sg-uat.md.
Rule:      Each lesson is either project-based (true only for that app: its accounts, data, blockers, quirks, selectors) or agent-based (how an agent works on any app). A project lesson goes in that project's `lessons/<project>.md` as one dated line with its case. An agent lesson goes into the agent's file or skill reference. A case that is both is split into one line in each place. Before exploring, testing or reporting on a project, read its lessons file. After the hand-over, add what was learned to it.
Short:     Lessons: project-based → qa references/lessons/<project>.md (one file per project, read first, updated after); agent-based → the agent's file/skill; every case has scope:.
Promoted:  2026-12-15 (the owner's choice "hiwalay na lessons file per project"): bug-investigator references/casebook.md (scope field + promote table), qa SKILL.md Step 1 row, qa references/lessons/
