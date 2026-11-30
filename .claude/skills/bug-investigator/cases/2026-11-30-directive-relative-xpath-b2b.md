---
case: directive-relative-xpath-b2b
date: 2026-11-30
area: B2B page objects (pom/B2B, repo and login-health-only) / all POM locators
type: directive
---

Nangyari:  After NOUK's redesign broke two text locators (case 2026-11-30-nouk-login-button-renamed), the owner: "edi relative xpath lang gamitin natin take note mo to haa." The owner wants locators that depend on page structure and attributes, not on visible text that a redesign renames.
Dahilan:   qa-agent xpath-locators.md has required relative XPath in pom/ since 2026-11-20. The B2B page objects (EssilorProLoginPage, EssilorProPortalPage) still used getByRole and getByText with per-site label text from entities.js, so a relabel broke them.
Ayos:      Move the B2B locators to relative XPath anchored on stable attributes (name, id, the form that holds input[@name='password']), probed across all sites before committing.
Rule:      Short: relative XPath only, anchored on stable attributes or a stable neighbour; never absolute or positional XPath; text only when nothing structural is unique, and then case-insensitive. Applies to every POM, B2B included, in both copies.
Promoted:  pending the owner's go. qa-agent references/xpath-locators.md already says relative XPath only, but its pattern table lacks the two shapes the B2B fix needed: ancestor then descendant (`//input[@name='password']/ancestor::form[1]//button`) and exact case-insensitive text (`translate(normalize-space(.),…)=…`). Done in repo pom/B2B for the login path only (login fields, login button, order nav). Still text or CSS: rxOrderingLink, chooseOrderType, dismissPromoDialog, the retry button, and about 30 more in 6 other pom/B2B files. Live copy pom/ not yet ported (the owner is testing it first).
