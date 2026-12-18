---
case: directive-relative-xpath-b2b
date: 2026-11-30
area: B2B page objects (pom/B2B, repo and login-health-only) / all POM locators
type: directive
skill: qa-agent
---

Nangyari:  After <site>'s redesign broke two text locators (case 2026-11-30-nouk-login-button-renamed), the owner: "edi relative xpath lang gamitin natin take note mo to haa." The owner wants locators that depend on page structure and attributes, not on visible text that a redesign renames.
Dahilan:   qa-agent xpath-locators.md has required relative XPath in pom/ since 2026-11-20. The B2B page objects (EssilorProLoginPage, EssilorProPortalPage) still used getByRole and getByText with per-site label text from entities.js, so a relabel broke them.
Ayos:      Move the B2B locators to relative XPath anchored on stable attributes (name, id, the form that holds input[@name='password']), probed across all sites before committing.
Rule:      relative XPath only, anchored on stable attributes or a stable neighbour; never absolute or positional XPath; text only when nothing structural is unique, and then case-insensitive. Applies to every POM, B2B included, in both copies.
Short:     Relative XPath on stable attributes or neighbours only; never absolute or positional; text last and case-insensitive; every POM, both copies.
Promoted:  qa-agent references/xpath-locators.md "Allowed patterns" (ancestor then descendant, exact text any case) (the owner's go 2026-12-01: "proceed all"). Open work, not a promotion: the rest of pom/B2B is still text or CSS (about 30 locators in 6 files), and the live copy pom/ is not ported (the owner is testing first).
