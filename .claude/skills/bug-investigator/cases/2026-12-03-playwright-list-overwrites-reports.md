---
case: playwright-list-overwrites-reports
date: 2026-12-03
area: Playwright Framework / playwright.config.js reporters / run-safely.md
type: bug
skill: qa
---

Nangyari:  While reviewing the cross-browser work, reviewer-agent ran a plain `npx playwright test --list` (no `--reporter`). That overwrote `reports/playwright-report.json` and `playwright-report/` at 13:47:50 with an empty run, replacing whatever the last default run had left there (likely the 11:30 B2B batch; not provable afterwards). A flag-on `--list` did the same to `reports/cross-browser/results.json`. run-safely.md said "anything with --list: nothing runs".
Dahilan:   `--list` runs no test, but Playwright still runs the config's reporters (json, html), and they write their files for the empty run. A CLI `--reporter=list` replaces the config's reporters, so `--list --reporter=list` writes nothing (checked: the cross-browser results.json mtime did not change). Nothing in main/, utilities/ or tests/ reads reports/playwright-report.json (git grep), and the batch's Excel, run folders and Jira step are separate, so only that report view was lost.
Ayos:      cross-browser.md and run-safely.md (the `--list` row and the "config still loads" row) say to list with `--list --reporter=list`, and why.
Rule:      List tests with `npx playwright test --list --reporter=list`, never a plain `--list`: a plain one overwrites the last run's json and html reports.
Promoted:  qa references/run-safely.md, after the owner's go (2026-12-03)

Recurrence 2026-12-18: I ran a plain `--list` through a wrapper config in the scratchpad (SG UAT recording). Nothing in the repo was hit: the wrapper's relative reporter paths wrote into the scratchpad, and reports\playwright-report.json kept its 08:34 time (checked by reviewer-agent). That was luck, because the rule is already in run-safely.md. A wrapper config does not exempt a command from it.
