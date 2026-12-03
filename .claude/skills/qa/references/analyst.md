> Use when: QA trends and history across many runs, not one failure: "flaky ba", "ilang beses nag-fail this week", "anong pinaka-unstable", "recurring failures", "coverage gaps", "QA summary report", "trend report", "weekly report"; and in English: "which test is flaky", "what failed most this week", "is it the app, the test or the environment", "QA summary". One red run → triage-failure.md instead.

# Analyst: run history, flaky tests, recurring failures

Two parts, because counting and judging are different jobs:

| Part | Does | Where |
| --- | --- | --- |
| Engine | Counts every run: pass on first try, flaky (failed then passed on retry), failed after all retries; groups failures by step + message; first guess at the cause from the message | `analyst/analyze.py` + one data file per suite (`analyst/b2b.json`) |
| failure-analyst | Reads the evidence (FAILURE html/png, step shots) of the top recurring failures and says application defect / environment / data / test instability / expectation out of date, with the file that proves it and a proposed fix | `.claude/agents/failure-analyst.md` (read-only subagent) |

## Run it

```powershell
python -B -I .claude\skills\qa\analyst\analyze.py . .claude\skills\qa\analyst\b2b.json <output folder>/QA-Trends-B2B-<date>.xlsx [since=2026-11-17] [top=5] [today=2026-12-03]
```

`today=` only sets the date the quarantine's review dates are checked
against (default: today).

1. The engine writes the workbook and `qa-reports\analyst\b2b-to-read.json`
   (the top unread recurring failures; folders: the oldest + the 2 newest each).
   A failure the quarantine holds is left out of it (see
   [flaky-tests.md](flaky-tests.md) "Quarantine").
2. Spawn **failure-analyst** with that file's path. It returns a JSON array.
3. Save that array as `qa-reports\analyst\b2b-verdicts.json`. Merge it with
   earlier verdicts; match = label + signature key (`key`). Re-run the engine: column
   "Verdict from evidence" fills in, and those items drop off the to-read list.
4. reviewer-agent before hand-over if the report goes to anyone but the owner.

Read-only end to end: it reads `reports/`, never re-runs a suite, never
changes data. A verdict that says data (an account lost access) is
reported to the owner. The fix belongs to whoever owns the data.

## Workbook

| Sheet | Shows |
| --- | --- |
| Recurring failures | site, step, failure (numbers masked so repeats group), times, days, same failure at other sites in the same batch, likely cause, next step, verdict from evidence, link to the latest FAILURE png, Quarantine (held, or why not held) |
| Sites | per site: scheduled runs, passed 1st try, flaky, failed after retries, interrupted, attempts used, first-try % of completed runs, verdict (thresholds in the suite JSON: stable ≥ 90 % first try) |
| Daily | site × day, coloured by the worst outcome that day |
| Quarantine | every entry of the suite JSON's `quarantine` list: site, step, pattern, reason, case, review date, max per day, active or review overdue, failures held in this report |

A scheduled run = one retry chain: attempts 1→3 of the same label within
`chainGapMinutes`. That is how "flaky" is told apart from "broken".

## Golden set: how far failure-analyst can be trusted

A golden set is a list of past failures whose cause is already proven, run
past failure-analyst **blind** and scored. The score is the evidence for
the "Failure analysis" KPI in [agent-kpis.md](agent-kpis.md), and for any
autonomy level the analyst gets.

The answer key is private: it holds site data (accounts, products), so
the public copy of this skill ships `golden.py` without `golden/b2b.json`.
Write your own key from your own proven cases.

| File | Holds |
| --- | --- |
| `analyst/golden/b2b.json` | the answer key. Per case: `rootCause`, the run `folders`, the proven `truth`, its `proof` and `proofKind` (case, fix, owner, or pending owner), the labels that score `accept` (1 point) and `partial` (½), and `mustMention` term groups the answer must hit for full points. Per case also `memorySignals`. Set-wide: `codeAt` (a commit from before every case's fix), `pinned`, `memoryIndex`, `liveReferences`, and the `blind` rules |
| `analyst/golden.py` | `pin`, `brief`, `score`, `clean` (below) |
| `reports/golden/<suite>/<id>/` | pinned evidence: the case folders plus the runs up to the failure (same label that day, all sites within `contextBatchMinutes` before it, the last earlier PASS) and `manifest.json`. **Never clean it** (developer safety.md) |
| `qa-reports/analyst/golden/<suite>-<stamp>/` | one evaluation: `run.json` (answer-key hash, workspace, keys), `verdicts.json`, `transcripts.json`, `score.json`, `score.md` |
| `qa-reports/analyst/golden/scores.md` | one row per evaluation; a re-score replaces its row |

```powershell
python -B -I .claude\skills\qa\analyst\golden.py pin . .claude\skills\qa\analyst\golden\b2b.json
python -B -I .claude\skills\qa\analyst\golden.py brief . .claude\skills\qa\analyst\golden\b2b.json
python -B -I .claude\skills\qa\analyst\golden.py score qa-reports\analyst\golden\<suite>-<stamp>
python -B -I .claude\skills\qa\analyst\golden.py clean qa-reports\analyst\golden\<suite>-<stamp>
```

1. `pin` copies each case's evidence out of `reports/B2B` once, so the key
   survives report cleanup. Run it again after adding a case.
2. `brief` builds a workspace in `%LOCALAPPDATA%\qa-golden\<suite>-<stamp>\`.
   `code\` is a git worktree at `codeAt`, so the fixes are not there yet.
   It is scrubbed of `blind.forbiddenPaths` (the flaky list), then
   overlaid with today's `liveReferences` (triage-failure.md, analyst.md,
   failure-analyst.md), because those are what is being graded.
   `<id>\reports\B2B\` holds only that case's pinned runs, so no later run
   shows the answer. `brief` also checks the memory index (`memoryIndex`)
   for each case's `memorySignals` and records any hit in `run.json`. It
   writes one brief per case and prints the blind rules. It refuses a key
   with a bad label or folder name, a case whose folders carry different
   failures, and a `mustMention` term the brief already shows.
3. Spawn one **failure-analyst** per case, in parallel, with its brief, the
   workspace paths and the printed blind rules, pasted as they are.
4. Join their arrays into `verdicts.json`. Write `transcripts.json` mapping
   each case id to its subagent transcript
   (`~\.claude\projects\<project>\<session>\subagents\agent-<id>.jsonl`).
   Then run `score`. It refuses if the key changed since `brief`.
5. `clean` removes the workspace and its worktree. The scores stay.

The audit reads every tool call in the transcripts, and the results they
returned. Any of these marks the case **not clean**, and then the run does
not count for the KPI:
- a path outside the workspace;
- a Grep or Glob with no path;
- a relative, `~` or `$env:` path in a shell command;
- git;
- a hidden file (`blind.forbiddenPaths`) in a call;
- lines of a hidden file in a result;
- a memory signal found by `brief`.

The project's memory index is loaded into every subagent and can't be
switched off from inside this session. A case whose answer is named
there is therefore never clean while that memory line exists. A clean
run of such a case needs a session started from another folder, so its
project has no memory. Keep memory lines short, and favour cases whose
memory line does not name the cause.

Grades: **correct** = label in `accept` and every `mustMention` group hit
(in the verdict, evidence or fix); **partial** = label in `accept` with a
mention missing, or label in `partial`; **wrong** = any other label;
**missing** = no answer. A wrong label with high confidence is a
**confident miss**, the worst kind.

The score is per **root cause**: cases that share one are averaged first,
so one cause seen twice cannot move the score twice. Two numbers are
reported: all counted root causes, and those where the engine's own guess
(the brief's `cause`) was wrong or vague. That second number shows what the
analyst adds. Cases with `proofKind` "pending owner" are graded but not
counted.

Growing it: add a case only when the cause is proven by a bug-investigator
case, by a fix that turned the site green, or by the owner's word, and the
run folders still hold the evidence. Write the proof next to it, then `pin`.
A guess never goes in, because the set is only as good as its answers. Pick
`mustMention` terms only the evidence shows, and `memorySignals` (words
that would give the answer away if the memory index held them). Move
`codeAt` only to a commit older than every case's fix. Re-run the set after
failure-analyst's definition or triage-failure.md changes; the overlay
grades today's text. A reference that names a case's answer (a "for
example, <site> ...") makes that case a test of reading, so keep worked
examples in the casebook, not in the references.

## Keeping it right

- **Unclassified > 0** in the engine output means a new failure kind: read
  it (triage-failure.md), then add a `causes` pattern to the suite's JSON,
  not code.
- "Same failure at other sites" counts only sites with the **same step and
  message** (the signature key) in the same batch. A data failure next to
  a timeout, or two different timeouts, is not shared.
- Verdicts are matched on label + signature key, never on the step alone,
  so a verdict can't spill onto a different failure at the same step.
- A chain that stops before its retries (a FAIL at attempt 1 of 3 with no
  attempt 2) is **interrupted**, not "failed after all retries". It is left
  out of the first-try %.
- New suite: a new `<suite>.json` once its
  runs write a per-run result file; the engine stays the same.
