# a11y check (WCAG, axe-core)

Opens each page in a config with the repo's Playwright chromium, runs
[axe-core](https://github.com/dequelabs/axe-core) on it, and writes one
consolidated result for all pages. Read-only: it only navigates and accepts a
cookie banner. It never clicks into a flow, fills a form or submits anything,
and it sends no email.

## What it checks

- The axe rules carrying the configured `tags` (the example uses `wcag2a`
  and `wcag2aa`: WCAG 2.0 level A and AA). Rules outside those tags, such as
  axe's `best-practice` set, are not run unless you add the tag.
- Per page, after the page has settled: a fresh browser context (no cookies
  carried over between pages), headless, at the configured viewport
  (1440x900), with the configured browser locale.

## How a page is prepared

1. `goto` the URL (`domcontentloaded`). An HTTP status of 400 or more is a run
   error, because auditing an error page says nothing about the real one.
2. Wait for `readySelector` if the page entry has one (for the lens builder:
   the hero's start button, `[class*="HeroBannerStatic_cta"] button`). Not
   seen within `readyTimeoutMs` is not an error; the summary says the check
   ran on whatever had rendered.
3. Accept a cookie banner. When `consentModule` names a file that exists
   (`main/PagePreparer.js` in this framework), its `dismissConsent()` is used,
   so the selectors stay the framework's one list; the rest of `prepare()`
   rewrites styles and would change what axe sees. Otherwise the first visible
   selector in `consentSelectors` is clicked.
4. Wait for network idle (capped at `readyTimeoutMs`), then `settleMs`.
5. Run axe with the tags.

## Run it

From the repo root, in PowerShell:

```powershell
node .claude\skills\qa\a11y\a11y-check.cjs --config .claude\skills\qa\a11y\a11y.example.json --out qa-reports\TC-<KEY>\a11y
```

First time on a machine, install the pinned axe package in this folder (the
repo root `package.json` is not touched; chromium comes from the root's
`@playwright/test`):

```powershell
cd .claude\skills\qa\a11y; npm install
```

Windows passes a trailing `\"` as a literal quote; the CLI strips quotes from
the paths, so `--out "C:\path\with spaces\"` also works.

| Exit | Meaning |
| --- | --- |
| 0 | no violation at or above `failImpact` on any page |
| 1 | at least one violation at or above `failImpact` |
| 2 | run error: bad config, a page that did not load or answered 400+, browser failure |

## Config

| Key | Meaning | Default |
| --- | --- | --- |
| `tags` | axe tags to run | required |
| `failImpact` | `critical`, `serious`, `moderate` or `minor`; this level and above fail the run | required |
| `pages[]` | `{ name, url, readySelector? }` | required |
| `headless` | browser mode | `true` |
| `viewport` | `{ width, height }` | 1440x900 |
| `browserLocale` | context locale | `en-US` |
| `navigationTimeoutMs` | `goto` timeout | 45000 |
| `readyTimeoutMs` | ready selector and network idle cap | 20000 |
| `settleMs` | last fixed wait before axe | 1500 |
| `topViolations` | violations listed per page in the summary | 5 |
| `targetsPerViolation` | targets kept per violation in the JSON | 3 |
| `consentModule` | repo-relative file whose class has `dismissConsent(page)` (here `main/PagePreparer.js`); used when the file exists | none |
| `consentSelectors` | cookie-banner buttons; clicked in order when there is no `consentModule`, and waited for (below) in both modes | `[]` |
| `consentWaitMs` | how long to wait for a late banner (one of `consentSelectors`) before accepting it; 0 skips the wait | 0 |

A new site or locale is a new `pages` entry (or its own config file), not a
copy of the script.

## Reading the output

`<out>\a11y-results.json`, one object per page:

- `rulesByImpact` / `nodesByImpact`: how many axe rules failed at each impact
  level, and how many elements they hit.
- `violations[]`: `id`, `impact`, `help`, `helpUrl` (Deque's page for the
  rule, with how to fix it), `nodes` (element count), `targets` (the first
  selectors; ` >> ` separates iframe hops, ` >>> ` shadow DOM hops).
- `needsReview[]`: axe's "incomplete" results, same shape. Axe could not
  decide these (typically `color-contrast` on text over an image or
  gradient). They are not violations and do not fail the run; a person checks
  them by eye or with a contrast picker.
- `consentAccepted` (the selector that matched, or `null`), `ready`, `status`,
  `finalUrl`, `durationMs`, `error`.

`<out>\a11y-summary.md`: the verdict, then per page the counts by impact, the
needs-review rules and the top violations, highest impact first.

## What it cannot see

- **Only the first screen state.** The page as it stands after load and the
  cookie banner. The lens builder's steps, dropdowns, tooltips, modals, error
  states and the summary page are never opened, so their markup is never
  checked. Checking them needs a flow that drives the page to each state and
  runs axe there.
- **No keyboard or screen reader behaviour.** Focus order, focus traps,
  visible focus, keyboard operability and what a screen reader announces are
  not tested by axe's static rules.
- **Automated rules only.** A clean run is not WCAG conformance. Captions,
  meaningful alt text (as opposed to present alt text), reading order, and
  contrast over images need a person.
- **One viewport.** 1440x900 only; mobile reflow (WCAG 1.4.10) is not checked.
