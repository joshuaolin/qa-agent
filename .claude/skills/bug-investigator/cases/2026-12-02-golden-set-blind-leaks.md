---
case: golden-set-blind-leaks
date: 2026-12-02
area: Playwright Framework / qa analyst golden set (failure-analyst evaluation)
type: mistake
skill: qa
---

Nangyari:  The first golden-set run scored failure-analyst 5/5 (100%). Claude reported it to the owner with caveats, but called the test "blind". Reviewer round 1 showed it wasn't. The analyst had the answers in front of it: the project memory line "<site> green again (Drafts reopen, SeeCoat Drive, text-less alert)", the fixed code (openOrderFormPopup, lens.coating SeeCoat Drive), triage-failure.md's <site> tint sentence, and runs from after the fix. The rebuilt run (per-case workspace at a pre-fix commit) still leaked in two ways. A Grep inside the workspace returned lines of the worktree's flaky-tests.md (G01 and G02). The memory index names G02-G04's fixes. Reviewer round 2 caught both.
Dahilan:   Mistake. The blind rules lived only in the prompt ("do not open ..."), while every answer stayed reachable: in the repo the analyst was told to read, in the memory that the harness injects into every subagent, and in tool results that the first audit never read.
Ayos:      golden.py builds one workspace per case: code at codeAt (before every fix), scrubbed of hidden files, with today's references overlaid, and only the pinned runs up to the failure. It audits tool calls AND results. It records the memory index's hits on each case's memorySignals, so a case whose answer is in memory is never "clean". The 100% run is marked VOID, and the 83% run has a NOTE: only G01 is clean.
Rule:      An evaluation is blind only when the answer cannot be reached, not when the prompt forbids it. Before calling a score blind, list every place the answer exists (repo files, docs that cite the case, later runs, memory, tool output) and remove or audit each one. A prompt rule alone is not a control.
Short:     Blind = the answer can't be reached (repo, docs, later runs, memory, tool results), not "the prompt says don't look".
Promoted:  qa references/analyst.md "Golden set" (audit list, memory gap, keep worked examples out of references), 2026-12-02
