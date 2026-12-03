---
case: playwright-list-overwrites-reports
date: 2026-12-03
area: Playwright Framework / playwright.config.js reporters / run-safely.md
type: bug
skill: qa
---

Nangyari:  While reviewing the cross-browser work, reviewer-agent ran a plain `npx playwright test --list` (no `--reporter`). That overwrote `reports/playwright-report.json` and `playwright-report/` at 13:47:50 with an empty run, replacing whatever the last default run had left there (likely the 11:30 B2B batch; not provable afterwards). A flag-on `--list` did the same to `reports/cross-browser/results.json`. run-safely.md said "anything with --list: nothing runs".
Dahilan:   `--list` runs no test, but Playwright still runs the config's reporters (json, html), and they write their files for the empty run. A CLI `--reporter=list` replaces the config's reporters, so `--list --reporter=list` writes nothing (checked: the cross-browser results.json mtime did not change). Nothing in main/, utilities/ or tests/ reads reports/playwright-report.json (git grep), and the batch's Excel, run folders and Jira step are separate, so only that report view was lost.
Ayos:      cross-browser.md says to list with `--list --reporter=list`. The same fix for run-safely.md (its `--list` row says "nothing runs"; its "config still loads" check uses a plain `--list`) waits for the owner's go.
Rule:      List tests with `npx playwright test --list --reporter=list`, never a plain `--list`: a plain one overwrites the last run's json and html reports.
Promoted:  pending go: qa references/run-safely.md, the `--list` row and the "config still loads" row, to say `--list --reporter=list` and why (asked 2026-12-03)
