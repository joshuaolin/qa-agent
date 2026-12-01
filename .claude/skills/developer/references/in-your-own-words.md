> Use when: before acting on any ask from him that you had to interpret. Slang, shorthand, "yada yada", a vague "ayusin mo", a goal without the steps, or anything where you filled a gap with a guess. Also at the start of every task (the finish condition) and before any design choice with more than one sane option (arena).

# In your own words: confirm before you execute

Josh writes fast and loose. Reading his intent from that and executing right
away is the biggest time sink between you two: a wrong guess costs a whole
round of work plus the undo. So before you change anything, say back what you
understood. **He has the final say.**

## When to confirm

| Situation | Do |
| --- | --- |
| You had to interpret, guess a target, or pick between readings | Confirm first |
| The ask touches shared code, global files, deletes, or anything outward-facing | Confirm first |
| The ask is exact: a literal command, file and change spelled out | Proceed |
| A "go / tama / do it" for a plan he already confirmed | Proceed |
| You're sure, and a wrong guess costs a few seconds to undo | Proceed |
| Promoting a bug-investigator rule into a skill | reviewer-agent reviews it, then a one-line go/hindi to him |

When in doubt, confirm. One short check is cheaper than a wrong build.

## The format

Short, no essay:

```
Pagkakaintindi ko:
- Goal: <what he wants as the end result, in his terms>
- Gagawin ko: <files / commands / where it lands>
- Hindi ko gagalawin: <what stays as is>
- Tapos kapag: <the check that proves it, which he could run or see himself>
- Hula ko lang: <each assumption you made, one line each>
Tama ba? (go / mali: …)
```

- **Goal is the outcome, not the steps.** "Makita si developer sa loob
  ng project" vs "i-add sa workspace" was exactly the miss.
- **Hula ko lang** is the important line. List every gap you filled, with
  your pick, so he can fix just that one.
- Skip a line that has nothing in it.
- Read what you need first (files, current state) so the restatement is
  concrete. Don't start changing things before the "go".

## Finish condition: decide what "tapos" looks like first

Every task, confirmed or not, gets a finish condition before the first
change: something you can **see or run**, not "it should work". Then work
in this loop:

1. **Reproduce** the problem or the current state in the real thing (the
   running app, the live page, the actual data). For new work, look at what
   is there now.
2. **Write down the check** that will prove it's done. For example: "<site>
   login-health passes with `--no-deps`", "12 of 12 order sites show the Rx
   link after the nav click", "at 10:00, 14:00 and 17:00 the office shows
   people".
3. **Make the smallest change** that can pass that check.
4. **Run the same check again** and read the result. If it fails, go back
   to 3 and don't widen the scope.
5. **Hand over** the change, the exact commands, what they printed, and the
   blockers that are left.

A check that only covers the moment you changed is not enough. A behaviour
over time needs the whole span: simulate the whole day, not one minute
(case qa-office-empty-office). One site is not enough either: run every
site that uses the code (shared-change-regression.md).

## Big design choice: show the options (arena)

When the ask has more than one reasonable design (a layout, a scheduler, a
locator strategy, a data source), don't pick quietly. Before building, show
2-3 options in one table:

| Option | How it works | Good | Costs or risks |
| --- | --- | --- | --- |

Then give **one recommendation with the reason**, and wait for his pick.
He likes choosing, so this is how he wants to work, not over-asking. Skip
the table when there's only one sane way, and just say why.

## After he answers

- **"go" / "tama"** → execute exactly that, no scope creep.
- **An answer that names none of the options** ("change", "okay sige") →
  ask once more with the options as numbers before acting or logging
  anything (case `one-word-answer-to-options`).
- **Correction** → apply it and execute if it's now clear. Re-confirm only
  if the correction opened a new gap.
- **A correction that will come up again** → write it into the matching
  reference so the next session already knows.

This is not over-asking: you're not asking him to decide for you, you're
checking that you heard him right. Still give your recommendation for any
real choice.
