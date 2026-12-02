---
case: directive-jira-fail-once-then-pass
date: 2026-12-02
area: Playwright Framework / B2B rerun gate Jira step
type: directive
skill: qa
---

Nangyari:  The owner, after NOON 2026-12-02 put two FAIL comments on <ticket> (11:46 batch, 12:14 rerun 1): "mag sspam yung fail sa comment na jira ticket, one is enough na sana tas yung next reply sana if kapag nag PASS na para di makasyadong makalat".
Dahilan:   Directive. SanityRerunGate.publish posted the rerun report to Jira after every round, whatever its result.
Ayos:      sanity-rerun.js `jiraOnlyWhenPassed: true`; SanityRerunGate.publish skips the Jira step when no rerun site passed and logs "Jira: not posted, <sites> still FAIL after rerun N". The rerun report is still built (no email). Offline check (scratchpad rerun-publish-check.cjs): still FAIL -> not posted; PASS -> posted; one PASS + one FAIL -> posted. The batch's own comment (one per batch) is unchanged.
Rule:      One FAIL comment per batch on the ticket; a rerun comments only when a site it reran passes.
Short:     Jira: one FAIL comment per batch; reruns comment only on a PASS.
Supersedes: the rerun-comment part of directive-b2b-sanity-reruns (2026-11-27, "if may issue uli cocomment uli jira") and of directive-b2b-sanity-jira-comment (2026-11-26, "a rerun round ... gets its own comment"); both now carry a Superseded line.
Known gaps: a FAIL-only rerun no longer backs up the last-day clone (the batch step owns it); a mixed round (one PASS, one FAIL) still posts, with head "rerun N = FAILED" and the failing site's bullet (asked the owner).
Promoted:  resources/B2B/sanity-rerun.js jiraOnlyWhenPassed + tests/B2B/README.md reruns step 3 + qa references/b2b-jira-comment.md "Reruns post here only when a site passes", 2026-12-02
