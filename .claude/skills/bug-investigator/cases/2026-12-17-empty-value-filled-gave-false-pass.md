---
case: empty-value-filled-gave-false-pass
date: 2026-12-17
area: qa automation, data-driven login specs (tests/SGUAT/login.spec.js attemptLogin)
type: mistake
skill: qa
scope: agent: qa, automation-engineer
---

Nangyari:  First live run of tests/SGUAT/login.spec.js: TC-SGUAT-64 (empty User ID, then Login) and TC-65 (empty password, then Login) passed. The read-only probe an hour earlier had shown the opposite: with one box left untouched, clicking Login showed no message and sent no request (qa-reports\TC-SGUAT\login-draft\probe-login.json, scenarios passwordOnly and userOnly). The spec called setText('') on the empty box, which clicks into it and blurs it, so the box's own validation fired. That is an action the TC does not have ("User ID: leave empty").
Dahilan:   The login helper was copied from the SauceDemo shape, which fills both boxes for every scenario. On SauceDemo an empty fill changes nothing; on a Vuetify form a focus and blur triggers the field rule.
Ayos:      attemptLogin fills a box only when the scenario gives it a value. Rerun (run2.log): TC-64 and TC-65 fail with "Expected: visible" on the message under the box, matching the probe. Caught before reporting, because the pass contradicted the probe.
Rule:      In test data, an empty value means "leave the box untouched": the step skips setText and click on it. When a negative test passes, compare it with a probe or a manual try before trusting it; a pass that contradicts the probe is a test bug until proven otherwise.
Promoted:  qa references/new-page-automation.md "Spec conventions", the owner's go "ubusin mo na lahat ng pending natin", 2026-12-18
