> Use when: you change a spec, page object or engine because a test failed, a locator broke, or triage or failure-analyst proposed a fix; "fix the failing test", "make it pass", "ayusin mo yung test", "pa-pass mo yan".

# Test change guardrail: never fix a test by weakening it

The worst thing an automated QA team can do is change a test until it passes
while the defect is still there. A fix for a failing test may change **how the
test reaches the thing**, never **what it expects**.

| Allowed in a test fix | Needs an approved test case change first |
| --- | --- |
| Locators ([xpath-locators.md](xpath-locators.md)) | An expected value, text, count or URL in an assertion |
| A wait or timeout for a slow step, with the run that shows it is slow | Removing or commenting out a check, or a hard gate (`verifyStep`, `assertNoSoftFailures`) |
| Test data (account, product) that changed in the data owner's system | `test.skip`, `test.fixme`, `test.fail`, `test.only` |
| Retries for a step the analyst shows as flaky ([analyst.md](analyst.md)) | A looser threshold (pixel diff, count, percentage) |
| | Re-recording a baseline, text-compare file or screenshot snapshot |
| | An `expect` on a fixed value, or a web-first check left without `await` |

A baseline (for example `resources/GWS/lens-builder/<label>.json`), a
text-compare file or a screenshot snapshot **is** an expected result, not
test data. Re-recording one is an expected-result change.

**Approved** means the test case (TC ID) or the ticket says the expected
result changed, and the owner said go. Name both in the hand-over.

A failure that [triage-failure.md](triage-failure.md) or failure-analyst
calls an **application defect** is reported to people. It is never "fixed"
in the test.

## The check

`guard/assertion-guard.cjs` reads the git diff of `tests/`, `pom/` and `main/`
and lists every line that removes or loosens a check, plus every changed
baseline, text-compare or snapshot file (`expectedFiles`). The patterns live
in `guard/assertion-guard.json`, so a new kind of check or a new baseline
folder is a data change.

```powershell
node .claude\skills\qa\guard\assertion-guard.cjs
node .claude\skills\qa\guard\assertion-guard.cjs --staged
node .claude\skills\qa\guard\assertion-guard.cjs --base main
node .claude\skills\qa\guard\assertion-guard.cjs --diff-file <file.patch>
```

| Exit | Meaning |
| --- | --- |
| 0 | nothing removed or loosened |
| 1 | findings: file, line, kind, the line itself. Revert each one, or name its approved test case change |
| 2 | the guard could not run (bad option, git error) |

- A locator-only change inside an assertion passes: the same matcher with the
  same expected value is still there in the same hunk. Each surviving line
  covers one removed line only, so deleting two checks while fixing a third
  is still reported.
- An assertion moved to another place in the file shows up as a finding.
  Say in the hand-over that it moved.
- reviewer-agent runs the guard on every change to tests, pages or engines.
