---
case: subagent-report-file-refused
date: 2026-12-01
area: Claude Code agents / QA pipeline
type: bug
skill: qa
---

Nangyari:  qa-reporter (pipeline stage 6) wrote bug-drafts.json, but its Write of report-drafts.md was refused: "Subagents should return findings as text, not write report files". It also could not find agent-pipeline.md, because its paths were repo-relative and the brief did not name the repo root.
Dahilan:   Proven from the agent's return: Claude Code refuses a subagent's Write of a report-style file; data files (explorer.json, tc_rows.json, results.json, bug-drafts.json) were written fine by other stages. The missing file was a path problem, not a missing file.
Ayos:      qa-reporter now returns the report text and the orchestrator saves report-drafts.md; its definition says paths are relative to the repo root; agent-pipeline.md says every brief names the repo root and that stage 6 returns the report as text.
Rule:      A subagent writes data files only; any human-readable report it produces comes back as text and the main session saves it. Every pipeline brief names the repo root.
Promoted:  qa-reporter.md, agent-pipeline.md, 2026-12-01
