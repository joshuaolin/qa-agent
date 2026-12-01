> Use when: someone asks how well the agents are doing per stage, whether an agent can do more on its own, "can we automate X now", "pwede na ba i-automate", "gaano na ka-trusted", or during a weekly review of the agents.

# Agent KPIs and earned autonomy

Each stage of the QA pipeline has one number that shows whether it works,
and each agent earns more autonomy only when the number and the reviewer
ledger say so.

## KPIs per stage

| Stage | KPI | Target | Where the number comes from |
| --- | --- | --- | --- |
| App knowledge | feature maps in use with `Last verified` in the last 30 days | 100 % | `Last verified` lines ([app-knowledge.md](app-knowledge.md)) |
| Test design | test cases the final validator accepted without edits | ≥ 90 % | TC workbook: `Final Validation By` filled, Remarks with no rewrite |
| Automation | first-try pass rate per site | ≥ 90 % (stable) | analyst workbook, `Sites` sheet ([analyst.md](analyst.md)) |
| Automation | test-weakening changes that reached the owner | 0 | `guard/assertion-guard.cjs` findings in reviews ([test-change-guardrail.md](test-change-guardrail.md)) |
| Run and report | scheduled runs that ended with a report | 100 % | `reports/` per run; the analyst's `interrupted` count |
| Failure analysis | failure-analyst verdicts the owner confirmed | ≥ 90 % | `<suite>-verdicts.json` and the owner's answer |
| Review | issues the owner found that the reviewer passed (misses) | 0 in 30 days | reviewer-agent `ledger.md`, `Missed` column |
| Learning | mistakes that repeat an existing rule | 0 | bug-investigator casebook |
| Whole team | time saved compared with doing it by hand | measured per pilot | baseline hours by hand vs hours with the agents, same scope |

With fewer than 3 data points, write "not enough evidence yet" instead of
a number.

## Earned autonomy

| Level | The agent may | To reach it |
| --- | --- | --- |
| L0 Draft | draft only; the owner approves every output | where every agent starts |
| L1 Routine | do the routine case of its work alone and report after (for example a locator-only fix that passes the guard, a rerun after a network error) | 10+ reviewed outputs in that area, 0 misses in the last 30 days, its KPI on target |
| L2 Area | own a whole area; the owner reads a weekly summary | 30+ reviewed outputs, 0 misses in the last 60 days, KPI on target 4 weeks in a row |
| Never alone | anything that reaches real people or changes what a test expects: posts to tickets with people tagged, emails to the team, real orders or submissions, release blocks, assertion changes | stays approved by the owner, whatever the level |

- A miss drops the agent one level in that area, the same day.
- The owner's standing go for a specific job (a directive) counts as
  approval for that job only; it does not raise the level elsewhere.
- The weekly agent review proposes level changes; the owner decides.
