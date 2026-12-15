---
case: directive-investigate-fully-before-report
date: 2026-12-02
area: all skills / QA findings that go to people (Jira comments, site-owner reports, messages to leads)
type: directive
skill: qa
---

Nangyari:  <site> 2026-12-02. Claude called the Lens Selection alert "a site bug" twice: first for the whole site, then for 5 coatings. The second time came after a 13-coating sweep that never set the tint field, because the probe looked for the placeholder text "Выберите тонировку" as page text and never found the field. That conclusion went into the Jira note on <ticket> and the site-owner draft. The owner asked "baka dahil di ka nga nag select ng tint???". With a tint (SunStyle Black 15F), ECC UV, HCC, SeeCoat Next Blue and SeeSun UV all went through. The owner then edited the Jira comment personally: "inedit ko din muna yung comment sa jira gusto ko next time iinvestigate talaga maigi"; "pa check maigi bago ko ireport".
Dahilan:   Mistake. Claude reported a cause while one input on the same screen (tint) had never been tried. A probe that "could not find" a field was read as "the field does not matter".
Ayos:      Tint probe built with the field's real locator (`.tintdropdown`, aria-label "Окрашивание"). Excel the deliverables folder/<site>-coating-check-2026-12-02.xlsx now has the no-tint and with-tint results with screenshots. The site-owner draft and the message to the lead now say: "these coatings now seem to need a tint, but the site shows an empty error".
Rule:      Before a finding goes to anyone (Jira, site owner, lead), vary every input on the failing screen one at a time, including optional ones like tint, and recheck the result once. A probe that cannot find a control has not tested it: fix the locator first. Say "not tested" for anything left untried, and keep "site bug" out of the wording until the inputs are exhausted.
Short:     Investigate fully before reporting: every input on the failing screen, rechecked; "can't find it" means "not tested".
Promoted:  qa references/triage-failure.md "3. Report" (before "site bug" checklist), 2026-12-02
Nangyari ulit: 2026-12-14 TC-SGUAT. 30 rows were marked Blocked ("the catalog dialog covers the page") on a click timeout alone. Some locators were wrong: getByText for the input placeholder 'Select Job Type', and the placeholder 'Search ' with a trailing space. Those clicks never reached the dialog. reviewer-agent caught it. Fixed: Blocked only when Playwright's call log has '<div class="v-overlay v-overlay--active"> intercepts pointer events'; otherwise "not run" with the reason, and the locators were fixed from a DOM probe (verify\diag*.cjs).
