---
case: worktree-isolation-refused
date: 2026-12-01
area: Claude Code agents / developer subagent
type: bug
skill: developer
---

Nangyari:  The first spawn of the developer subagent with `isolation: "worktree"` was refused: "Refusing to use c:\<repo>\.claude\worktrees\agent-<id> as an isolation worktree: git resolves its working tree to C:/<repo>/.claude/worktrees/agent-<id>". The worktree itself was created and is healthy.
Dahilan:   Not proven. Checked: core.worktree is empty, core.bare false, the worktree's .git points to .git/worktrees/agent-<id>, and `git rev-parse --show-toplevel` inside it is the worktree itself. The two paths in the message differ only in drive-letter case and slashes (the VS Code session's working folder starts with lowercase "c:"), so the harness's path comparison is the likely cause.
Ayos:      Workaround: spawn the developer subagent without `isolation` and brief it with the worktree's path ("work ONLY here; cd into it for every write and git command"). Its first job ran that way: diff in the worktree, main checkout untouched (git status the same as before).
Rule:      If worktree isolation is refused with a path mismatch, don't retry the same spawn: use the worktree the harness already created (or `git worktree add`) and name it in the brief; check the main checkout's git status before and after.
Promoted:  developer SKILL.md "The developer subagent", 2026-12-01
