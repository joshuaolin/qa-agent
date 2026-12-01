> Use when: running the five-stage QA agent pipeline on an app area (explore → design → automate → run and report → analyse failures), "patakbuhin mo yung agent team", "run the pipeline on <area>", a pilot, or briefing app-explorer, test-designer, automation-engineer or failure-analyst.

# Agent pipeline: five stages, one run folder

Each stage hands the next one a file, never a chat message, so a run can stop
and resume, and every result traces back to its requirement.

## The run folder

`qa-reports\TC-<KEY>\` (git-ignored). `<KEY>` is the ticket (`AAV2268`) or a
pilot name (`GWSPILOT`). Evidence PNGs go to `<ARTIFACTS_DIR>\TC-<KEY>-evidence\`,
the workbook to `<ARTIFACTS_DIR>\TC-<KEY>.xlsx`.

| Stage | Who | Reads | Writes |
| --- | --- | --- | --- |
| 1 Explore | `app-explorer` subagent | feature map, the live or preview page | `explorer.json`, probe files and `explore-*.png` |
| 1b Update the map | qa-agent (the map's writer) | `explorer.json` | the feature map: `Last verified`, `Risk`, changed rows |
| 2 Design | `test-designer` subagent | map, `explorer.json` or the ticket | `tc_rows.json` |
| 3 Automate | `automation-engineer` subagent | `tc_rows.json`, map, suite | `coverage.json`, `run.cjs`, proposed patches |
| 4 Run and report | scripts only, no LLM | `run.cjs`, the suite | `results.json`, suite Excel in `reports\`, `<ARTIFACTS_DIR>\TC-<KEY>.xlsx` via `testcase/write_tc.py` |
| 5 Analyse failures | `failure-analyst` subagent | failed rows and their evidence | `verdicts.json` with a proposed `fix` per failure |
| Gate | `reviewer-agent` | everything above | pass or ✗, ledger row |

Stages 1, 2 and 3 start at autonomy L0 ([agent-kpis.md](agent-kpis.md)). The
run is continuous, like any test case run (directive
`testcase-continuous-execute`): the orchestrator checks each file before the
next stage starts (it parses, it covers the scope, it follows the TC
directives), and the owner approves at hand-over through `Final Validation
By` in the workbook and by confirming each verdict. Every edit the
orchestrator makes to a stage's file is named in the hand-over.

## Traceability

| ID | Format | Lives in |
| --- | --- | --- |
| Map row | `MAP-<APP>-<nn>` | `explorer.json` `rows[].id` |
| Requirement | `REQ-<KEY>-<nn>` (baseline mode: one per map row in scope; delta mode: one per ticket line) | the start of each `tc_rows.json` `requirement` |
| Test case | `TC-<KEY>-<seq>` | workbook column D |
| Automated check | the spec, the engine check, the report sheet | `coverage.json` |
| Run | `seq` + locale, evidence files | `results.json` |
| Failure | `trace` = the REQ id | `verdicts.json` |

So "which requirements failed" is a lookup: failed `seq` → its `REQ` in the
requirement cell → the map row it came from.

## Briefing a stage

Give each subagent: the run folder path, the app and site, the scope (map
rows or ticket), the environment URL, and the evidence folder. Never your
conclusion. Read its file before the next stage starts.

A subagent file added in the current session may not be listed as an agent
type right away (in the 2026-12-01 pilot it was listed about 10 minutes
later). Until it is, brief a `general-purpose` agent with "Act as the agent
defined in `.claude/agents/<name>.md`; read it first and follow it exactly".

When the environment the owner chose fails during a run, recheck it before
the next stage; if it is still down, ask before switching to another one, or
pause. A switch that already happened leads the hand-over (case
`pipeline-env-switch-not-asked`).

## After the run

- KPIs from [agent-kpis.md](agent-kpis.md), measured on this run: rows the
  validator accepts, `run.cjs` first-run status, confirmed verdicts, review
  findings, the time each stage took.
- A failure the analyst calls an application defect goes to people as a bug
  report draft. The pipeline never posts to Jira.
