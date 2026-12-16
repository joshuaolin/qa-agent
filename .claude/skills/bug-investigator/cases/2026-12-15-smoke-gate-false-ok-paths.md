---
case: smoke-gate-false-ok-paths
date: 2026-12-15
area: qa / smoke engine (main/Smoke/), any OK/WARN/STOP gate
type: mistake
skill: developer
scope: agent: developer, qa (how a gate decides); project: SG UAT (catalog call, title)
---

Nangyari:  reviewer-agent gave ✗9 on the new smoke engine before hand-over. It found paths that give a false OK and a false STOP. A crash or a half-written latest.json exited 1 (= WARN = go). `--force` without `--` was eaten by npm, so the gate reused an old result. The catalog stop check passed when no `product/customer` call was seen at all. The tab title, a cosmetic thing, was part of a stop check. A STOP from this PC's own network would have been blamed on the site. The image probe had no timeout. The guard window (5 min) was shorter than the worst case.
Dahilan:   Three of them repeat cases already promoted: npm-swallowed-script-flag, cgv-late-catalog-error-modal, and login-alert-late-pass-masks-offline / login-jira-false-fail-mobile-data. I did not search the casebook for "gate", "npm flag", "network" before writing the gate. The rest come from treating "no bad sign seen" as a pass.
Ayos:      main() wraps decide() and returns 5 on any error. Flags are read from argv or `npm_config_<flag>`. The `call` check needs at least one answer under 500 and no 5xx or `requestfailed`, and re-reads the flag just before. The title is its own warn row. On STOP, SmokeNetwork runs the login-health internet check plus the PC network log, and the advice changes for `PC network`. The image probe has a 10 s limit. `guardMinutes` is passed as the Playwright timeout. Round 2 (✗9) found that the fix was still partial in these places:
- a crash while modules loaded still exited 1;
- `--fresh 30` without `--` lost the number;
- the dialog was still read once, and 4xx counted as OK;
- setup STOPs were blamed on the site;
- an unread network log was reported as "no drop";
- a failing extra added a second page row.

All of these are fixed now. utilities/smoke.js catches load errors and exits 5. LoginConnection and NetworkEvents load lazily. `call` watches for the full waitMs and accepts status < 400 only. `local setup` and `not checked` are separate causes. NetworkEvents gained `readError`. `guarded()` gives one row per check. The offline script (scratchpad smoke_offline_checks.cjs) printed "all 34 offline checks passed". The live run at 11:45 (20261215_114521) gave WARN in 1.3 min, catalog 3 of 3 status 200.
Rule:      A gate passes only on a positive sign (a call that answered, a page that showed), never on the absence of a bad one. Every exit code has one meaning (crash = its own code, never the "go" code). A STOP names whose fault it is (local setup, PC network or site), and "not checked" when the check could not run, before it is reported. Test each flag in the exact form the owner types, and state counts from the script's own output. Before writing a gate or CLI, search the casebook for its flags, its network handling and its waits.
Short:     Gate = positive sign only; one meaning per exit code (crash ≠ go); STOP names PC network vs site; search cases for flags/network/waits before writing a gate.
Promoted:  agent part: tests/Smoke/README.md (exit table, catalog rule, cause line), qa run-safely.md 0b and agent-pipeline.md "Smoke before the app is opened"; general part: 2026-12-15 developer references/code-style.md "Gates and CLIs" (the owner's go: "proceed mo yan lahat")
