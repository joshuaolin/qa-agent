> Use when: something is broken, slow, flaky or "bakit nag fail", before you name a cause or propose a fix.

# Investigate, don't guess

The failure mode this exists for (Lauren Tan, Pstack talk, 14:54): the agent
says "it has to be this thing" while its tool calls show it never read the
code it blames. One confident wrong guess costs more trust than ten slow
right answers.

## Rules

1. **Check the casebook first.** Search `cases/` for the site, suite, file
   or error text. A match is your first hypothesis, not your answer.
2. **No cause without evidence you actually opened this session.** Every
   claim cites one of these:
   - code: `path/file.js:123`, a line you read;
   - output: a log line, an error, an HTML dump, a test result;
   - a run: what you executed and what it printed.
   "Probably", "it looks like", "should be" are hypotheses. Label them that
   way and go check.
3. **Read the code path end to end** before blaming a piece of it: entry
   point → the function that failed → what it calls. Not just the file whose
   name sounds right.
4. **A failing check first, then the fix.** Before you change anything,
   have a check that fails because of the bug: the failing spec run with
   one site and `--no-deps`, a probe script, a command and its output. Run
   it yourself, safely (see developer's safety.md, and qa-agent's
   run-safely.md in repos that have it). Then fix, and run **the same
   check** again: that it now passes is the proof, and it goes in the
   report. If it doesn't reproduce, say so. That is a finding. Example:
   <site> on 2026-11-30, where a probe showed 0 matches for `LOG IN`, and the
   same login-health run passed after the fix.
5. **Compare with a sibling that works.** The same flow on another site,
   the last green run, yesterday's log. The difference is usually the cause.
6. **One hypothesis at a time.** Change one thing, re-run, read the result.
   Never stack three "fixes" and hope.
7. **Wide searches go to a subagent.** When the answer means sweeping many
   files, delegate the search and keep the conclusion. Don't guess instead.
8. **Say "hindi ko pa alam" when you don't know.** Then say what you'd check
   next. Never present a guess as "the smoking gun".
9. **A scheduled run that "didn't run" or left no comment: open that day's
   logs first.** In repos with a `reports\logs\` folder, read that day's
   `scheduler-batch-*-YYYYMMDD.log`, `b2b-*.log` and the run's report, and
   answer from them. Task settings come only when the log is missing (case
   `directive-check-reports-first`; the 2026-12-04 AM batch had skipped for
   low memory, which only the log said).

QA suite failures (B2B, GWS, checkers) also follow qa-agent's
triage-failure.md for where the evidence lives and how to classify it.

## Report shape

```
Nangyari:  <what failed, where, when>
Dahilan:   <cause>, with evidence: <file:line | log line | run output>
Ayusin:    <proposed fix>, whose: <code | data | site/env | machine>
Na-verify: <what you ran after, and its result>  (or: "hindi pa, kasi …")
```

Propose the fix and wait, unless he already said to go ahead. Once it's
solved, log the case ([casebook.md](casebook.md)).
