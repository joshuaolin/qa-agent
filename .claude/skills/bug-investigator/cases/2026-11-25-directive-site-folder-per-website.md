---
case: directive-site-folder-per-website
date: 2026-11-25
area: developer / qa-agent automation layout
type: directive
---

Nangyari:  The owner: "yung sa coding dapat if new website dapat gagawa ka ng own folder, di nakakalat para reusable yung folder na to for all project na gagawin ni QA". The SauceDemo automation was written loose: tests/login.spec.js, tests/inventory.spec.js, pom/LoginPage.js and siblings, resources/testdata.json, while B2B, GWS, AAV and HelixSolution each have their own folder.
Dahilan:   new-page-automation.md taught `tests/<feature>.spec.js`, `pom/<Name>Page.js` and one shared `resources/testdata.json`, with no site folder.
Ayos:      developer rule 14; qa-agent new-page-automation.md layers and recipe now use `<Site>/` folders. The owner then said move them too ("pati mga POM lahat lahat"): SauceDemo now lives in tests/SauceDemo/, pom/SauceDemo/, resources/SauceDemo/, PageInitialize imports updated, npm script test:saucedemo added, verified with --list counts (77/17, b2b 12), a live SauceDemo run (41 passed), a Helix 404 spec (passed) and every B2B site with --no-deps: 10/12 passed, <site> flaky (app alert, passed on retry), <site> 3/3 failed site-side (see cgv-late-catalog-error-modal).
Rule:      A new website or app under test gets its own folder in every layer, named after the site: tests/<Site>/, pom/<Site>/, resources/<Site>/, and main/<Site>/ for a site engine (as B2B, GWS, AAV, HelixSolution do), never loose files in the shared root; ActionDriver, Hooks and utilities stay site-agnostic, and the only shared edit is the one-line page registration in main/PageInitialize.js.
Short:     New site = its own folder in every layer (tests, pom, resources, main); shared code stays site-agnostic, only the PageInitialize line is shared.
Promoted:  developer SKILL.md rule 14; qa-agent references/new-page-automation.md
