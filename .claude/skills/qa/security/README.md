# Passive security check

Opens each page in a config with the repo's Playwright chromium, in a fresh
browser context, and reports what the page exposes without probing it. It
loads each page once, the way a visitor would. It sends no form, no extra
request, no payload, no login, and no email. A finding is a hint for the
site owner or the security team, not a pen test.

## What it checks

| Check | How | Severity (config) |
| --- | --- | --- |
| https | the page ends on plain `http://` | `httpsSeverity` |
| Security headers | each `headers` rule: the header is missing, or its value does not match `expect`. `alternative` accepts another header instead (X-Frame-Options or a CSP `frame-ancestors`) | per rule |
| Disclosure | each `disclosure` rule: a header such as `Server` or `X-Powered-By` whose value matches `pattern` (a version number, a framework name) | per rule |
| Cookies | first-party cookies only (the page's domain and its subdomains): not `Secure`, and one line listing the cookies that are not `HttpOnly`. Third-party cookies are only counted | `cookies` |
| Mixed content | on an https page: any `http://` request the page makes, and the browser's own "Mixed Content" console messages | `mixedContentSeverity` |
| Secrets | each `secrets` regex over the page HTML and the same-site scripts it loads (up to `maxScriptBytes` each). A match is masked in the report: the first 4 characters and its length | per rule |

## Run it

From the repo root, in PowerShell:

```powershell
node .claude\skills\qa\security\security-check.cjs --config .claude\skills\qa\security\security.example.json --out qa-reports\TC-<KEY>\security
```

For the web-site checker sites, use `security.web-sites.json` instead (it is
not in every copy of this repo).

No install: it uses the root `@playwright/test` chromium.

| Exit | Meaning |
| --- | --- |
| 0 | no finding at or above `failSeverity` on any page |
| 1 | at least one finding at or above `failSeverity` |
| 2 | run error: bad config, a page that did not load or answered 400+, browser failure |

## Config

| Key | Meaning | Default |
| --- | --- | --- |
| `failSeverity` | `high`, `medium`, `low` or `info`; this level and above fail the run | required |
| `pages[]` | `{ name, url }` | required |
| `headers[]` | `{ name, severity, expect?, alternative?: { header, pattern }, why }` | none |
| `disclosure[]` | `{ name, pattern, severity }` | none |
| `cookies` | `{ secure, httpOnly }` severities | medium, info |
| `secrets[]` | `{ name, pattern, severity, note? }` | none |
| `httpsSeverity`, `mixedContentSeverity` | severities | high, medium |
| `headless`, `viewport`, `navigationTimeoutMs`, `settleMs`, `maxScriptBytes` | browser and limits | true, 1440x900, 45000, 3000, 2000000 |

`security.web-sites.json` covers HelixSolution, AAV and UNOFFICIAL;
`security.example.json` is the same rules on SauceDemo. A new site is a new
`pages` entry, not a copy of the script.

## Reading the output

`<out>\security-results.json`, one object per page: `status`, `finalUrl`,
`scriptsScanned`, `firstPartyCookies`, `thirdPartyCookies`, `bySeverity`,
`findings[]` (`check`, `severity`, `what`, `detail`), `durationMs`, `error`.
`<out>\security-summary.md`: the verdict, then per page the counts and every
finding, highest severity first.

Analytics cookies (Tealium `utag_main_*`, Adobe `s_*`, Google `_ga*`) are set
by page scripts, so they are never HttpOnly and often not Secure. That is
expected for them; the same finding on a login or session cookie is not.

## What it cannot see

- **Only what one page load shows.** No login, no forms, no other pages, no
  API calls the page does not make on its own. Server-side flaws (injection,
  access control, outdated software behind the headers) are not tested.
- **Response headers of the page only.** Headers on scripts, images or API
  responses are not checked.
- **No SameSite check.** The browser cannot show whether a cookie set its
  SameSite: Playwright reports an unset one as `Lax`, and Chromium drops a
  `SameSite=None` cookie that is not `Secure`, so neither case ever reaches the
  report. Most cookies here are set by page scripts, so there is no
  `Set-Cookie` header to read either.
- **Mixed content skips the page's own redirect.** A page entry given as
  `http://` that redirects to https is not mixed content; only the requests
  the https page makes count.
- **Secrets only by known shapes.** A secret that does not match a `secrets`
  pattern is not found, and a Google API key is often public by design.
- **First-party is by domain name.** "First-party" means the page's last two
  domain labels, so a `.co.uk` style domain would count every `.co.uk`
  cookie as first-party.
- **Mixed content on an https page** has not been seen yet on a live site
  (2026-12-03: none of the four web-site pages had any). The check was run on
  a plain-http local page, where it is skipped because the https finding
  covers it.
