---
case: directive-no-approval-asks-just-never-submit
date: 2026-12-02
area: all skills / B2B order sanity and other live-site work
type: directive
skill: developer
---

Nangyari:  While Claude was taking over the flaky <site> runs, the owner: "wag mo na ako ask kung anong approval ha ang sakin wag mo lang isubmit similar to other". Earlier that day an auto-mode permission check had stopped an edit and Claude asked the owner to approve it.
Dahilan:   Directive, no mistake behind it. The owner wants fixes and test runs on the B2B sites to go ahead without a "go?" from the owner. The one hard line stays: never submit an order.
Ayos:      From 2026-12-02 Claude fixes, runs (with `--no-deps`) and verifies B2B order-sanity work on its own, and reports after.
Rule:      For fixes and test runs on the sites under test, act without asking for approval, the same way the other suites run: never submit an order or a form that reaches real people (SubmissionGuard on, `--no-deps` so no report email). Still ask before anything outside that: Jira posts, emails, commits/pushes, scheduled-task or live-copy changes, and anything a standing directive keeps for the owner.
Short:     B2B fixes and test runs: don't ask for approval, just never submit; Jira/email/commit/live changes still go to the owner.
Promoted:  developer references/safety.md "Side effects: never while testing", 2026-12-02
