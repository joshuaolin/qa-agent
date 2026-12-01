# Coverage gap report

Answers **"what are we not testing?"** for one app area. It joins the
pipeline's traceability chain (MAP → REQ → TC → run, see
`references/agent-pipeline.md`) and lists the holes, most risky first.

It reports, it does not gate: exit 0 whenever the report was written, 2 when
it could not run (missing file, heading not found, bad JSON, missing option).
It only reads its inputs and writes one file, `<run folder>\coverage-gaps.md`.

## Run it

From the repo root (PowerShell):

```powershell
node .claude\skills\qa\coverage\gap-report.cjs --map .claude\skills\qa\references\feature-maps\<app>.md --risk-heading "Risk (" --run qa-reports\TC-<KEY>
```

| Option | Value |
| --- | --- |
| `--map` | the feature map `.md` |
| `--risk-heading` | the start of the Risk heading's text, without the `#`s. It must match exactly one heading |
| `--run` | the run folder `qa-reports\TC-<KEY>\` |
| `--config` | optional, defaults to `coverage.example.json` next to the script |

## What it reads

| Input | Used for | If missing |
| --- | --- | --- |
| The map's Risk table (columns `ID`, `Row`, `Risk`, `Why`) | the rows and their risk | run error |
| `tc_rows.json` | each row's `[REQ-...]` and the first `MAP-...` id in `requirement`; `order` for the environments; `dataCommon` for why a row was not designed | run error |
| `coverage.json` | `automated` per `seq`: empty or `null` = no suite coverage, a part marker = part, else yes | suite shown as `?` |
| `results.json` | the status per `seq` + `locale`; the last entry for a pair wins | every TC is `not run` |
| `explorer.json` | map rows the explorer did not walk, and its `couldNotDetermine` list | noted under Could not determine |

## What it writes

1. The score lines, one per `scoreLines` entry. The headline (first entry,
   rule `everyTestCase`) is strict: the share of high-risk rows where every
   TC passed on every environment. The second (rule `anyTestCase`) is the
   lenient figure: at least one passing TC on every environment. Each names
   the rows that fall short.
2. A table per map row: TCs, TC ids, whether the suite covers them too
   (`yes` all TCs, `part` some or partly, `no` none), latest status per
   environment.
3. Gaps, sorted by risk and then by kind: no test case (high or medium risk),
   latest run failed, no suite coverage (only the run folder's one-time
   script), suite covers it in part (the clause with the marker is quoted),
   left out of design (low risk, with the `dataCommon` line that says why).
4. Could not determine: TCs with no REQ or MAP id, MAP ids not in the table,
   results for unknown `seq`, missing inputs, and the explorer's notes.

## Config (`coverage.example.json`)

Copy it and pass `--config` to change anything; the script holds no values.

| Key | Meaning |
| --- | --- |
| `files` | the run folder's file names and the output name |
| `headingPattern` | a Markdown heading: group 1 the `#`s, group 2 the text |
| `columns` | the Risk table's header names |
| `requirementPattern`, `mapIdPattern` | how REQ and MAP ids are found in `requirement` |
| `tcId` | the TC id shape, `TC-{ticket}-{seq}` with `seq` padded to 2 like `testcase/write_tc.py` |
| `riskOrder` | risk levels, most risky first; unknown levels sort last |
| `gapRisks` | levels where a row with no TC is a gap; other levels count as left out of design |
| `scoreRisk` | the level the score counts |
| `scoreLines` | the score lines in order, the first is the headline: `name`, `label`, and `rule` (`everyTestCase` or `anyTestCase`) |
| `passStatuses`, `failStatuses`, `notRunStatus` | result status words |
| `partMarkers` | phrases in `automated` that mean partial coverage, matched as whole words (so "Cannot read properties" is not "not read") |
| `suiteLabels` | the words in the "Also in suite" column |
| `designNoteFields` | `tc_rows.json` fields searched for a line naming the MAP id |
| `notWalkedStatuses` | explorer row statuses that count as not walked |
| `detailChars` | how much of a failed result's `details` is shown |
| `gapKinds` | gap labels, in tie-break order inside one risk level |

## What it cannot know

- **Anything not in the map.** A screen, branch or rule the map does not
  list has no row, so it never shows as a gap. Stale map, blind report:
  check `Last verified` first (`references/app-knowledge.md`).
- **Whether a TC really tests its row.** It trusts the MAP id in the
  requirement text. A TC that names the wrong row counts for that row.
- **How good the suite coverage is.** "yes" means `coverage.json` names a
  suite check with no part marker; it does not open the spec. A partial
  check written without one of the marker phrases shows as "yes".
- **Why a run failed.** A failure is listed, not judged: failure-analyst's
  `verdicts.json` says whether it is a defect or an out-of-date expectation.
- **Results older than the run folder.** "Latest" is the last entry in this
  folder's `results.json`, not the suite's history.
- **Depth inside a row.** Even the strict score only knows the TCs that
  exist. A row with one thin TC that passes scores the same as a row with
  five. The lenient line scores a row with one passing and one failing TC,
  which is why it is not the headline.
- **Rows the explorer walked on one environment only.** `explorer.json`
  records one walk; its own `couldNotDetermine` lines say what it missed.
