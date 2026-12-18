> Use when: running the QA agent pipeline on an app area (explore → design → automate → run and report → analyse failures → report drafts), "patakbuhin mo yung agent team", "run the pipeline on <area>", a pilot, or briefing app-explorer, test-designer, automation-engineer, failure-analyst, qa-reporter or the developer subagent.

# Agent pipeline: six stages, one run folder

Each stage hands the next one a file, never a chat message, so a run can stop
and resume, and every result traces back to its requirement.

## The run folder

`qa-reports\TC-<KEY>\` (git-ignored). `<KEY>` is the ticket (`<ticket>`) or a
pilot name (`GWSPILOT`). Evidence PNGs go to `<ARTIFACTS_DIR>\TC-<KEY>-evidence\`,
the workbook to `<ARTIFACTS_DIR>\TC-<KEY>.xlsx`.

| Stage | Who | Reads | Writes |
| --- | --- | --- | --- |
| 1 Explore | `app-explorer` subagent | feature map, the live or preview page | `explorer.json`, probe files and `explore-*.png` |
| 1b Update the map | the qa skill in the main session (the map's writer) | `explorer.json` | the feature map: `Last verified`, `Risk`, changed rows |
| 2 Design | `test-designer` subagent | map, `explorer.json` or the ticket | `tc_rows.json` |
| 3 Automate | `automation-engineer` subagent | `tc_rows.json`, map, suite | `coverage.json`, `run.cjs`, proposed patches |
| 4 Run and report | scripts only, no LLM | `run.cjs`, the suite | `results.json`, suite Excel in `reports\`, `<ARTIFACTS_DIR>\TC-<KEY>.xlsx` via `testcase/write_tc.py`, `a11y\a11y-summary.md` via `a11y/a11y-check.cjs`, `coverage-gaps.md` via `coverage/gap-report.cjs`; optional: `security\security-summary.md` via `security/security-check.cjs`, `perf\perf-summary.md` via `perf/perf-check.cjs` |
| 5 Analyse failures | `failure-analyst` subagent | failed rows and their evidence | `verdicts-raw.json` (as returned) with a proposed `fix` per failure; `verdicts.json` if condensed |
| 6 Report drafts | `qa-reporter` subagent | results, verdicts, the TC rows | `bug-drafts.json`; it returns the text of `report-drafts.md` (outcome, bug report drafts, next steps, environment notes, feedback summary) and the orchestrator saves it, because a subagent may not write a report file; a person sends them |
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

## Model per stage (cost)

| Stage | Model | Why |
| --- | --- | --- |
| 1 app-explorer | `sonnet` | walks pages and records what it sees; most of the work is browsing; A/B 2026-12-17: Sonnet 18/25 vs Opus 19/25 (the Opus arm read the answer key first, so not blind), no material difference |
| 1 exploratory-tester (URL-only runs) | `opus` | finds bugs with no script; A/B 2026-12-17: Opus found 4/4 planted bugs vs Sonnet 2/4 |
| 2 test-designer | `opus` | the quality of the test cases decides everything after it; A/B 2026-12-17: Sonnet 15/25 vs Opus 22/25 |
| 3 automation-engineer | `opus` | writes and fixes code; A/B 2026-12-17: Sonnet 16/25 vs Opus 23/25 |
| 5 failure-analyst | `opus` | judges cause from evidence; a wrong verdict is costly; A/B 2026-12-18: same verdicts, Opus 16/20 vs Sonnet 14/20 (Sonnet gave prose without the label/key JSON stage 6 matches on, and called passed rows fine without opening their shots) |
| 6 qa-reporter | `opus` | its drafts go to dev and owners; A/B 2026-12-17: Sonnet 18/25 vs Opus 22/25 (Sonnet missed a reference shot, wrote a draft that cannot stand alone), and a gate round to fix that costs more than Sonnet saves |
| Gate reviewer-agent | `opus` | independent check; pinned 2026-12-18 with developer and ar-agent (ar-agent A/B 2026-12-18: Opus 18/20 vs Sonnet 12/20; Sonnet put a case under the wrong skill and pointed two proposals at sections that do not exist) |

Set in each agent file's `model:` line. Change it there, not in a brief. If
a cheaper stage's KPI drops ([agent-kpis.md](agent-kpis.md)), move it to
`opus`. The scores in the Why column come from a Sonnet-vs-Opus
A/B on 2026-12-17, same brief and inputs per pair. reviewer-agent judged the
test-designer, automation-engineer, qa-reporter and app-explorer pairs blind,
except the Opus app-explorer arm, which read the answer key first. The
Opus stages are pinned with `model: opus` so they stay on Opus when a
session runs on a cheaper model.
The exploratory-tester pair was scored against planted bugs instead (its
row). The maintainer's full results (2026-12-17, and the 2026-12-18
failure-analyst and ar-agent pairs, both judged blind) are not in this repo. A new model on the models page
shows up at session start (model watch); how to run the next A/B:
[model-ab.md](model-ab.md).

## Run budget per agent

Each agent file has a `maxTurns:` line, about twice the most turns that
agent used in a real run before 2026-12-03 (counted from the subagent
transcripts).

| Agent | maxTurns | Most turns seen |
| --- | --- | --- |
| app-explorer | 60 | 30 (GWS pilot stage 1) |
| exploratory-tester | 80 | 80 (blind eval 2026-12-09: hit the limit, resumed once; a guard check plus a run took 2 turns a step then, the runner now checks the schedule itself) |
| test-designer | 40 | 10 |
| automation-engineer | 150 | 94 |
| failure-analyst | 60 | 30 |
| qa-reporter | 25 | 6 |
| reviewer-agent | 120 | 77 |
| developer | 100 | 28 |
| ar-agent | 50 | 23 |

When an agent reaches its limit, Claude Code stops it and returns its output
with a note: "this agent stopped at its N-turn limit before finishing. The
text below is PARTIAL output". Seen on Claude Code 2.1.335 on 2026-12-03,
with a throwaway `.md` agent set to `maxTurns: 2`. The orchestrator then:

1. Reads what came back and checks the stage's file, as for any stage.
2. Resumes it once (SendMessage to the same agent) when the rest of the
   work is clear and small.
3. A second limit hit stops the stage: say so in the hand-over, with what
   was done and what is left. Never raise `maxTurns` mid-run; change it in
   the agent file after the owner's go.

The budget caps turns, not tokens or money. The subagent frontmatter
reference (https://code.claude.com/docs/en/sub-agents.md, read 2026-12-03)
lists `maxTurns` and no token or cost field.

## Who edits repo code

A repo change that a pipeline stage proposed is applied only by the main
session or the `developer` subagent (in its own git worktree,
`isolation: "worktree"`), after the owner's go. The pipeline agents never edit
`tests/`, `pom/`, `main/` or `resources/`: automation-engineer proposes a
change as a patch in the run folder (stage 3); failure-analyst proposes
fixes in words (stage 5). The guard and reviewer-agent check the diff before
it reaches the main checkout.

## Who runs a test case ticket

A ticket's test cases go through the same stages in delta mode: test-designer
writes `tc_rows.json` from the ticket (stage 2), automation-engineer scripts
and runs it (3, 4), failure-analyst reads the failures (5), qa-reporter
drafts the feedback (6). The main session reads the ticket, orchestrates,
builds the workbook with `write_tc.py`, and talks to the owner. A one- or two-row
ask may be done by the main session itself, with the same files and the same
[testcase-doc.md](testcase-doc.md) rules.

## URL-only mode (only a site URL)

When the ask is a site URL with no ticket and no area ("eto yung website"),
stage 1 has two parts, one after the other (one browser at a time,
[run-safely.md](run-safely.md) "Lean"; each launch through
`schedule-guard.js run`):

- **1 Explore the map**: `app-explorer` checks the map (or writes a first
  one) for the pages in scope, as in baseline mode.
- **1e Explore for bugs**: the `exploratory-tester` subagent, one page group
  at a time (for example homepage and navigation, the main tool, search,
  product pages, mobile), each with a goal and its own folder
  `qa-reports\TC-<KEY>\explore\<group>\`. It returns `findings.json` drafts.

Scope: the pages the site's feature map lists (homepage, header and footer,
each tool and product page in it). The whole site only with a page list from
the owner. The hand-over names the pages covered.

Before the hand-over, the orchestrator reruns the steps of every exploratory
finding once. A finding that reproduces goes to stage 6 with the scripted
failures and becomes a bug report draft (marked "found by exploratory
testing"); one that does not is listed as not reproduced. A finding a
scripted test case already covers is merged into that case's result.

The hand-over leads with the site's problems in plain words: what is wrong,
where, how bad, and whether a test case or the exploration found it. Then
the questions for the owner. Process, gate rounds and cost go last (case
`url-only-poc-explore-was-map-check`).

The rules for every deliverable are in [deliverables.md](deliverables.md);
the lines below are the URL-only workbook's own layout on top of them.

A hand-over file for people is ONE workbook, with every screenshot inside
it. Put a thumbnail in each row and the full-size copy on a Screenshots
sheet, linked both ways. Never ship a side folder of images (case
`directive-one-file-screenshots-inside`).

Every screenshot in it shows the page URL in a strip on top and a red box
with a short label on the exact problem, the same look as
`testcase/evidence-shot.cjs`. A finding with no screenshot is a gap:
capture one read-only before the hand-over, or say why there is none (case
`explore-shots-unmarked-no-url`).

Before sending it, run a redundancy check (case
`directive-no-redundant-deliverable`):
- One row per problem, never grouped by kind (typos, legal notes,
  accessibility each get their own row). A finding with several problems,
  or one problem on several pages, gets a row each. Only the same issue
  seen on desktop and on the phone is one row (the owner, 2026-12-11: "go sa A,
  okay lang isang row pag desktop at phone"). The redundancy check is for
  tabs, tables and columns, not for issues (the owner: "ang redundant na
  minention ko last time is yung mga tabs").
- A row that compares with something ("the page it opens says…", "the index
  calls it…", "note 5 says…") gives the reference in its own column: the URL,
  where on the page, the exact quote, and a marked screenshot of it. Never
  leave the reader to find the other half (case
  `directive-compare-give-reference`).
- Use 4 tabs or fewer: Summary, the items, Next steps (owner questions and
  manual checks together), Screenshots.
- The Summary gives the headline and the counts, never a copy of the item
  table.
- Leave out internal columns, codes and file paths.
- Ask of every tab, table and column: can it be merged or dropped?

## Smoke before the app is opened

A site with a smoke entry (`resources/smoke-sites.js`) gets
`npm run smoke -- <site>` before stage 1 (explore) and again before stage 4
(run). The gate reruns it only when the last good smoke is more than an hour
old, and `--force` reruns it after a deploy or a failure that looks like the
environment. Exit 2 (STOP) or 5 (the smoke could not run) means no stage
opens the app: the hand-over leads with the problem and its evidence, not with
test results, and blames the site only when the `cause:` line says "site", not
"PC network". Exit 1
(WARN) goes ahead, and its warnings go in the hand-over. A site with no smoke
entry yet gets one when it is first explored ([tests/Smoke/README.md](../../../../tests/Smoke/README.md) "Add a site").

## Briefing a stage

Give each subagent: the repo root (its paths are repo-relative), the run folder path, the app and site, the scope (map
rows or ticket), the environment URL, and the evidence folder. Never your
conclusion. Read its file before the next stage starts.

The test-designer brief gives the run key bare: `ticket: GWSPHEN`, never
`GWSPHEN (baseline POC, no ticket)`. `write_tc.py` and `gap-report.cjs` build
the evidence folder and every `TC-<KEY>-<seq>` id from it, so a note there
breaks them. Say "baseline, no ticket" in the scope line instead.

Every explore brief (app-explorer, exploratory-tester) says in so many words
that opening a page or menu is a read and is allowed; only saving,
submitting, toggling or typing is forbidden. "Don't change settings" must
never turn into "don't open the page". Settings, account and profile pages
get opened and read: every field, tab and button, a marked screenshot, and
the read-only sub-pages. Each Save or Update button, and each change that
would go through, is listed as "not exercised (would change the account)"
(cases `directive-explore-settings-without-saving`,
`explore-gaps-not-closed-before-design`).

Between stage 1 and stage 2, go through app-explorer's not-explored list one
item at a time. Open each one read-only, or name it in the hand-over as not
covered and say why; test-designer never inherits an open gap. A header or
footer probe that finds 0 controls is not coverage: list the controls by
screen position and page text first.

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
- The cost of the run, in the hand-over: one line per stage with the tokens,
  tool uses and time from that agent's usage line (each finished agent
  reports them), the run's total, and any stage that hit its `maxTurns`.
- A failure the analyst calls an application defect goes to people as a bug
  report draft. The pipeline never posts to Jira.
