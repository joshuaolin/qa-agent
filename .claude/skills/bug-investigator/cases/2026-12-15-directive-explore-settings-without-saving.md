---
case: directive-explore-settings-without-saving
date: 2026-12-15
area: qa / exploring any app (settings, account, profile pages)
type: directive
skill: qa
scope: agent: app-explorer, exploratory-tester, qa
---

Nangyari:  In SG UAT the My Account page was never opened, because my brief said not to touch "anything that changes settings or users" (case explore-gaps-not-closed-before-design). The owner: "tama lang na di mo ginawa ang settings haha pero sana inexplore mo without saving, pa take note to next time ha". The owner also agreed with that case's rules 1-3 ("1-3 agree ako dito").
Dahilan:   "Don't change settings" was read as "don't open settings", so a screen that is safe to read was left out of the exploration and the test cases.
Ayos:      Logged as a directive. The case's rules (opening is a read; close every not-explored item before test design; a 0-control header probe is not coverage) stand, with the owner's agreement.
Rule:      Settings, account and profile pages get explored: open them, read every field, tab and button, take marked screenshots, and open read-only sub-pages. Never save, submit, toggle or type into them. Each Save or Update button and each change that would go through is listed as "not exercised (would change the account)". Every explore brief says this in so many words.
Short:     Explore settings/account pages without saving: open and read everything, never save/toggle/type; list each Save as not exercised.
Promoted:  2026-12-15, qa references/agent-pipeline.md "Briefing a stage" (the owner's go: "proceed mo yan lahat"); still loaded every session as a directive
