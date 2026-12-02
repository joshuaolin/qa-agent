---
case: rerun-gate-missed-test-timeout
date: 2026-12-02
area: Playwright Framework / B2B rerun gate (sanity-rerun.js, SanityRerunGate)
type: bug
skill: qa
---

Nangyari:  NOON 2026-12-02: <site> failed its 3 attempts, the gate reran it once (rerun 1, 12:00-12:14, 3 more attempts), then logged "nothing left to rerun after 1 rerun(s)" although rounds is 3. The owner: "eh bat kanina sa <site>, after ng 3 retries wala ka ng ginawa?"
Dahilan:   Proven (reports\logs\b2b-NOON-20261202_113008.log [rerun] lines; reruns\20261202_NOON.json; SanityRerunGate.classify): rerun 1's last folder 20261202_120835 had the remark "page.waitForTimeout: Test timeout of 480000ms exceeded". No rerunWhen pattern matched it: 'Timeout \d+ms exceeded' needs digits right after "Timeout", and 'test time limit' only matched "Target page, context or browser has been closed". So it was "not a network or timeout error" and the gate stopped. Only 2 FAIL folders ever carried that wording (both <site> today). This time it changed nothing: the real cause was the app's text-less alert (case cgv-empty-alert-after-lens-confirm), which a rerun would not fix and which is now "its own alert", never rerun.
Ayos:      sanity-rerun.js 'test time limit' pattern also matches 'Test timeout of \d+ms exceeded' (still unlessModal). Offline check (scratchpad rerun-classify-check.cjs): both test-timeout remarks -> rerun unless a modal; "its own alert" -> never; the lens.coating miss -> not rerun.
Rule:      Every failure wording the suite can produce must land in a rerun class on purpose; when a new remark shape appears (Playwright's test-level timeout is worded differently from a locator timeout), run it through the gate's patterns before trusting "nothing left to rerun".
Promoted:  resources/B2B/sanity-rerun.js rerunWhen 'test time limit', 2026-12-02
