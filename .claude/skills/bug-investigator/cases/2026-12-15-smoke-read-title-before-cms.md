---
case: smoke-read-title-before-cms
date: 2026-12-15
area: qa / smoke engine (main/Smoke/SmokeRun.js), any page-title check in a single-page app
type: mistake
skill: developer
scope: project: SG UAT (raw-key title after sign-in); agent: developer, qa (wait for the expected title before reading it)
---

Nangyari:  The first live smoke of SG UAT (2026-12-15 11:07, run 20261215_110717) gave STOP on "Sign in lands on home". The page had landed on /sg/home, but the tab title read "© EssilorOrder | field_page_title_homepage", and all 7 later checks were skipped. A false STOP is exactly what the smoke exists to prevent.
Dahilan:   signIn read `page.title()` right after `waitForURL`. EssilorOrder sets the real title only after its CMS strings load. Yesterday's TC-11 waited 4 s first, and I did not carry that wait over from run.cjs.
Ayos:      Sign-in now passes on landing. Page checks wait up to `titleTimeoutMs` (default 15 s) for `document.title` to equal the expected title, then read it. Rerun at 11:07:41: WARN, all stop checks passing, only the two known defects as warnings.
Rule:      In a single-page app, never read the tab title (or any CMS text) right after navigation: wait for the expected value with a timeout, then read and report what is there. When a check moves from a one-off script into an engine, carry over its waits.
Short:     SPA title/CMS text: wait for the expected value (timeout) before reading; carry a script's waits over when moving it into an engine.
Promoted:  project part: qa references/lessons/sg-uat.md "Evidence and run traps"; agent part: tests/Smoke/README.md (titleTimeoutMs) and stays here
