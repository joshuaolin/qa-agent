> Use when: a new app or website comes under test and the agent team should cover it, "may bagong app", "i-onboard mo yung site na to", "add a new app to the pipeline", "start testing <app>".

# New app onboarding

A new app is data and one map, never new agents. The same six pipeline
stages ([agent-pipeline.md](agent-pipeline.md)) work on every app once it
has these.

| Step | What | Check |
| --- | --- | --- |
| 1 | One folder per layer, named after the app: `tests/<App>/`, `pom/<App>/`, `resources/<App>/`, and `main/<App>/` only if it needs its own engine. The only shared edit is the one-line page registration in `main/PageInitialize.js` | `npx playwright test --list` loads |
| 2 | A feature map: copy [feature-maps/_template.md](feature-maps/_template.md) to `feature-maps/<app>.md`, fill the Entry info and the Sites table (environments × locales), and add the map to Step 1 of SKILL.md | the map opens from SKILL.md |
| 3 | Secrets: test accounts and passwords in `.env` only, names in `.env.example` with empty values | `git status` shows no `.env` |
| 4 | Personal data: list the selectors that show names, emails, addresses or account numbers in the map, and pass them as the evidence mask in every script that takes screenshots ([testcase-doc.md](testcase-doc.md)), before the first run; a spec that imports `main/Hooks` also calls `ReportManager.maskFrom(testInfo, mask)` in its `beforeEach`, or the Hooks failure shot stays unmasked | no personal data in the screenshots |
| 5 | Stage 1: app-explorer walks the main screens and rates risk; the map writer applies `explorer.json` | `Last verified` = today, a Risk table exists |
| 6 | Stages 2-6 in baseline mode on the high-risk rows first | a TC workbook, verdicts, report drafts |
| 7 | Accessibility and coverage: run `a11y/a11y-check.cjs` on the main pages and `coverage/gap-report.cjs` on the run folder; optional: `security/security-check.cjs` and `perf/perf-check.cjs` on the same pages (the perf result is the baseline later releases `--compare` against) | `a11y-summary.md`, `coverage-gaps.md`, `security-summary.md`, `perf-summary.md` |
| 8 | Readiness before scheduled runs: a pre-flight check when the app has a login or data that can expire | a pre-flight verdict before every scheduled run |
| 9 | Only then a schedule | the schedule is written down next to the suite |

Every app follows the same rules as the others: [test-change-guardrail.md](test-change-guardrail.md),
[app-knowledge.md](app-knowledge.md), [agent-kpis.md](agent-kpis.md).
