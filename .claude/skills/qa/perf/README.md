# Performance check (Lighthouse, Core Web Vitals)

Runs [Lighthouse](https://github.com/GoogleChrome/lighthouse) on each page in
a config, using the repo's Playwright chromium, and writes one consolidated
result: the performance score, the Core Web Vitals with a good / needs
improvement / poor rating, and the other timing metrics. Read-only: Lighthouse
only loads the page, like a first-time visitor. It never clicks, fills or
submits anything, and it sends no email.

## What it measures

| Metric | Core Web Vital | Rating bands (config `ratings`) |
| --- | --- | --- |
| LCP, largest contentful paint | yes | good ≤ 2500 ms, poor > 4000 ms |
| CLS, cumulative layout shift | yes | good ≤ 0.1, poor > 0.25 |
| TBT, total blocking time | lab stand-in for INP (INP needs real visitors) | good ≤ 200 ms, poor > 600 ms |
| FCP, Speed Index, server response | no | not rated |

The bands in `perf.web-sites.json` are Google's published Core Web Vitals
thresholds; TBT uses Lighthouse's own scoring bands.

Each page is run `runs` times (3 in the web-sites config). The run with the
median performance score is reported, and its full Lighthouse HTML report is
kept next to the results; the other runs' reports are removed.

## Run it

From the repo root, in PowerShell:

```powershell
node .claude\skills\qa\perf\perf-check.cjs --config .claude\skills\qa\perf\perf.example.json --out qa-reports\TC-<KEY>\perf [--compare <previous run>\perf-results.json] [--release <name>] [--trend <file.jsonl>]
```

For the web-site checker sites, use `perf.web-sites.json` instead (it is not
in every copy of this repo).

First time on a machine, install the pinned Lighthouse in this folder (the
repo root `package.json` is not touched; chromium comes from the root's
`@playwright/test`). Lighthouse 12.8.2 is pinned because 13.x needs
Node 22.19 or later and this machine has Node 20:

```powershell
cd .claude\skills\qa\perf; npm install
```

| Exit | Meaning |
| --- | --- |
| 0 | every page met every budget in `budgets`, and with `--compare` no drop beyond `maxDrop` |
| 1 | at least one budget broken, or a drop beyond `maxDrop` |
| 2 | run error: bad config, a page Lighthouse could not load, browser failure |

## Trend per release

`--release <name>` records the release (a fix version, a sprint, a date) in
the results. `--trend <file.jsonl>` appends one line per page to that file
(release, time, score, every metric, or the page's error), so the file grows
into the trend across releases. Keep it somewhere that lasts and that the
team can open, not in `qa-reports\` (git-ignored, one machine only): for
example a `QA-Perf-Trend-<site>.jsonl` in the project's shared folder,
updated after each release. The file and its folder are checked
before Lighthouse starts, and so is the `--compare` file, so a wrong path
fails in a second instead of after the runs.

`--compare` takes the `perf-results.json` of an earlier run, for example the
last release's run folder, and adds a "Change since the previous run" table:
the score and every metric, per page, as now minus before. Pages are matched
by `name`, so keep names stable across runs; a page missing from the earlier
run is listed as not compared.

A drop beyond `maxDrop` is flagged in that table and in the console (`DROP
<page>: ...`), and fails the run (exit 1). A drop is the score going down, or
any other metric going up. The web-sites values (score 15, LCP 1500 ms,
CLS 0.05, TBT 300 ms) are starting values: the score limit sits above the
13-point spread seen across 3 runs of one page on 2026-12-03, and the others
are not measured yet. Agree the real ones with the site owner. Lab numbers move between runs
(the score of one page moved 37 to 50 across 3 runs on 2026-12-03), so treat
a change of a few points as noise and compare runs made with the same
`runs`, `formFactor` and machine.

## Config

| Key | Meaning | Default |
| --- | --- | --- |
| `formFactor` | `mobile` (Lighthouse's default throttling: slow 4G, mid-range phone) or `desktop` | required |
| `pages[]` | `{ name, url }` | required |
| `runs` | runs per page; the median score is reported | 1 |
| `saveHtml` | keep the median run's Lighthouse HTML report | true |
| `ratings` | per metric key (`lcpMs`, `cls`, `tbtMs`): `{ good, poor }` | none (no rating) |
| `budgets` | per metric key or `performanceScore`: `{ min?, max? }`; a broken one fails the run | none |
| `maxDrop` | per metric key or `performanceScore`: the most it may get worse than the `--compare` run; more is flagged and fails the run | none (no drop is flagged) |

Metric keys: `lcpMs`, `cls`, `tbtMs`, `fcpMs`, `speedIndexMs`,
`serverResponseMs`. The web-sites budgets are the "poor" boundaries, so a run
fails only when LCP, CLS or TBT is rated poor. `perf.web-sites.json` covers
HelixSolution, AAV and UNOFFICIAL; `perf.example.json` is the same settings on
SauceDemo. A new site is a new `pages` entry, not a copy of the script.

## Reading the output

`<out>\perf-results.json`: `release`, `lighthouseVersion`, `formFactor`, `runs`,
`verdict`, `comparison` (with `--compare`: the previous release, `unmatched`
pages, and per page the change and `flagged`), and per page `performanceScore`,
`scores` (every run), `metrics`, `ratings`, `budgetsBroken`, `finalUrl`,
`warnings` (Lighthouse's run warnings), `html`, `durationMs`, `error`.
`<out>\perf-summary.md`: the verdict, the comparison, then per page the score,
budgets and a metric table. Open `lighthouse-<page>-<n>.html` for what to fix
(Lighthouse's opportunities and diagnostics).

## What it cannot see

- **Lab data, not field data.** One machine, simulated throttling. Real
  visitors' numbers (Chrome UX Report, the site's RUM) can be much better or
  worse. INP is not measured at all, only TBT as a stand-in.
- **The first visit only.** No cache, no cookies: the cookie banner is part
  of what is measured, and returning-visitor speed is not.
- **One page state.** The page as it loads, with no scrolling, clicks or flows.
- **This machine's network.** A slow or busy office connection moves the
  numbers. Compare runs from the same place.
