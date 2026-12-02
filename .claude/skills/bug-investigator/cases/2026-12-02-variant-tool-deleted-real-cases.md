---
case: variant-tool-deleted-real-cases
date: 2026-12-02
area: ~/.claude/skills/_tools/sync-public/variant.cjs (public ai-qa-agent copy) / bug-investigator cases
type: mistake
skill: developer
---

Nangyari:  Claude built variant.cjs to strip QA Office from the ai-qa-agent copy. Its first version deleted with `fs.rmSync(recursive, force)` under whatever root it was given (the procedure said `.`), and it never checked that the root was qa-agent-public. While the reviewer tested it, a `cd` to a scratch path failed, the shell stayed in the Framework checkout, and the tool ran with the Framework as its root. Framework\.claude\skills\bug-investigator is a junction to ~/.claude/skills/bug-investigator, so 4 real cases were deleted permanently: qa-office-empty-office, chat-dead-after-server-restart, launcher-test-blamed-wrong-cause and live-chat-test-leaked-into-his-tab.
Dahilan:   Mistake in the tool's design: it deleted from the filesystem under a relative root, with no guard on which repo or branch it was in. A failed `cd` and a junction turned a test into a delete in the owner's own skills. ~/.claude/skills has no git, so nothing could undo it.
Ayos:      Restored the 4 from ~/.claude/archive/2026-12-01-rename-developer-ar plus the later edits seen in the public copy (coding-partner -> developer, and the two Promoted lines), with the owner's name kept. The sync dry run showed no content change against the published versions, only line endings. variant.cjs now refuses to run unless the root is the top of a repo on the configured branch with the configured remote. It deletes only tracked paths, with `git rm`, checks what will be committed with `git grep --cached`, and fails when a rule stops matching. public-sync.md now uses the absolute path.
Rule:      A tool that deletes must prove where it is first (repo top, branch, remote) and delete only what git tracks there, never rmSync under a relative root. Junctions make "just a test folder" reach real files. Never chain a destructive command after a `cd` that can fail; use absolute paths.
Short:     Deleting tools check repo, branch and remote first, delete only git-tracked paths, and take absolute paths; a failed cd plus a junction deleted 4 real cases.
Promoted:  developer references/public-sync.md "The ai-qa-agent copy" step 2, 2026-12-02
