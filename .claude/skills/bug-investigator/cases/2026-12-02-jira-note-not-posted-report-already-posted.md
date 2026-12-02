---
case: jira-note-not-posted-report-already-posted
date: 2026-12-02
area: Playwright Framework / B2B Jira step (comment:b2b)
type: mistake
skill: qa
---

Nangyari:  The owner ran both commands Claude handed over for the <site> fix comment: the plain `comment:b2b --report ... --post` (14:34, posted <ticket> comment 3192826 without notes) and then the `--note-file ... --post` version (14:37). The owner: "di nag update yung comment sa jira".
Dahilan:   Proven (reports\B2B\jira-comments.json entry for b2b-order-sanity-2026-12-02_143102.xlsx at 14:34; the 14:37 preview has the notes): a report is posted once, so the second --post only printed "already posted ... add --again". Claude's earlier hand-over gave the plain post command first, and the note option came in a later reply, so the same report was posted twice in a row, the first time without notes.
Ayos:      utilities/add-notes-to-jira-comment.js (dry run by default, --post edits the existing comment and inserts the notes as bullets under its first line; skips if the notes are already there). Used with the owner's go ("yes pa post"): comment 3192826 now has the 5 bullets (read back: paragraph, bulletList, ...). README "Jira comment after each batch" documents --note-file, the post-once rule and the edit tool.
Rule:      When a hand-over gives a Jira post command and a later reply changes what should be posted, say that the first command may already have run and give the edit path for an already-posted report, not a second --post.
Promoted:  tests/B2B/README.md "Jira comment after each batch", 2026-12-02
