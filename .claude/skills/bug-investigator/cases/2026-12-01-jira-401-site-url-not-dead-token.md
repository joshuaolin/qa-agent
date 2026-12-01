---
case: jira-401-site-url-not-dead-token
date: 2026-12-01
area: Jira access (any session: VS Code or the QA Office browser chat) / memory jira-api-token-state
type: mistake
skill: qa-agent
---

Nangyari:  In the new QA Office browser chat, the owner sent the AAV board 697 link ("visible sayo to?"). Claude (session a4578b9a) read the memory, called `luxotticaretail.atlassian.net/rest/...` directly with Basic email:token, got 401 for the board, the sprint, the issues and /myself, and told the owner "the Jira API token has stopped working".
Dahilan:   The token is fine. It is a scoped token, and those only work through the gateway `api.atlassian.com/ex/jira/<cloudId>`, the way main/JiraClient.js:35-40 calls Jira. Checked 2026-12-01: site /myself 401, gateway /myself 200 (as the owner), and gateway JQL `project = AAV` gave 31 open tickets. The token also has no agile scope, so `rest/agile/1.0/board/697` is 401 even through the gateway. qa-agent references/jira-api.md:71 already says all of this, but the session never loaded it. The memory it did read said "if you get a 401 … tell the owner to run set-jira-token.ps1", which sent it straight to the wrong conclusion. I wrote that line.
Ayos:      Rewrote memory jira-api-token-state "How to apply": always use JiraClient or the gateway, a 401 on the site URL or on rest/agile is expected, board 697 = JQL or board-check.cjs, and only a gateway /myself 401 means the token is dead. Updated the MEMORY.md index line (loaded in every session) to say the same.
Rule:      Before you say a credential is dead, retry the same call the way the repo's own client does it (here JiraClient through the gateway). A 401 from your own ad-hoc request only shows that your request is wrong until the repo's path fails too.
Short:     Jira = JiraClient or the gateway only; a 401 on the site URL or rest/agile is expected (scoped token); never say "token dead" unless the gateway /myself is 401.
Promoted:  memory jira-api-token-state + MEMORY.md index (always loaded); qa-agent references/jira-api.md already had it
