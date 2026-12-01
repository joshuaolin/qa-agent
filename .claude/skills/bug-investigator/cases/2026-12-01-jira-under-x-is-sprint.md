---
case: jira-under-x-is-sprint
date: 2026-12-01
area: Jira status asks / qa-agent references/jira-api.md / PowerShell -> node args
type: mistake
skill: qa-agent
---

Nangyari:  The owner asked "status of my ticket in <project> under <sprint name>". Claude text-searched DIG for "<sprint name>", found nothing of the owner's, and first said "none of those are assigned to you", then answered with DIG-759's login checks without saying how it got there. The owner: "mali naka assigned yan sakin e". The owner then sent a screenshot of the DIG backlog showing the group.
Dahilan:   "<sprint name>" is the name of a DIG sprint (not started, holds DIG-759 + the second ticket, both the owner's). Claude treated it as ticket text and never tried sprint, epic or board-group names. Also, JQL passed to node as a PowerShell 5.1 native argument loses its inner double quotes (proven: `summary ~ "login*"` reached Jira as `summary ~ login*` -> 400), so the first text searches were unreliable too.
Ayos:      `sprint = "<sprint name>"` via JiraClient (JQL with \" escapes) -> 21 tickets, open ones DIG-759 In Progress and the second ticket PM approved, both the owner's. Reported both.
Rule:      When the owner says "under <name>" for Jira, try it as a sprint first (`sprint = "<name>"`), then as an epic/parent, and only then as text; and never hand JQL with quotes to node as a PowerShell argument without \" escapes (or keep it inside the script).
Short:     Jira "under <name>" = sprint first (`sprint = "<name>"`), then epic, then text; escape JQL quotes as \" when passing through PowerShell.
Promoted:  2026-12-01 (the owner: "pa add bro lahat") -> qa-agent references/jira-api.md "the owner's ticket status asks" (sprint-first lookup, <sprint name> sprint, where login status lives, PowerShell quote escaping) + memory jira-api-token-state index line
