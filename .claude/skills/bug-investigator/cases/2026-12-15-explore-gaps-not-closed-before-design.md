---
case: explore-gaps-not-closed-before-design
date: 2026-12-15
area: qa / agent pipeline (explore brief, explore gaps, test design, hand-over)
type: mistake
skill: qa
scope: project: SG UAT (header items not covered); agent: qa, app-explorer, test-designer
---

Nangyari:  The owner asked whether the SG UAT header and footer were covered in full, then "anong reason bat di mo uli na cover??". Three header items were never tested: the My Account page (TC-18 says "My Account: not opened"), where the logo goes on click, and whether a notifications bell exists (`POST /portal-server/notifications` fires on refresh). None of the three was in the hand-over as not covered.
Dahilan:   My app-explorer brief said to list the user-menu items but not to click "Logout/Sign out ... or anything that changes settings or users". app-explorer read My Account as a settings page and skipped it, and it listed it under not explored (explorer.json: "My Account page, 'Start Ordering' and 'Download Guide' targets (not clicked)"). I did not close that list before test design, so test-designer carried the gap into TC-18. My brief also asked only how the logo looks, not where it leads. The probe found 0 header buttons (icons have no id or aria label), so the header controls were never listed one by one, and nobody checked what the notifications call is for.
Ayos:      Owned up to it in the reply. The three checks are offered as new read-only rows: open My Account and only read it, click the logo, look for a bell or badge.
Rule:      (1) In an explore brief, say that opening a page or menu is a read and is allowed. Only saving, submitting or changing data is forbidden, so "don't change settings" never turns into "don't open the page".
           (2) Before test design, go through app-explorer's not-explored list one item at a time. Open each one read-only, or name it in the hand-over as not covered and say why.
           (3) When a header or footer probe finds 0 controls, list them by screen position and page text before calling the header covered.
Short:     Explore brief says opening is a read; close every app-explorer not-explored item (open read-only or name it in the hand-over) before test design; a 0-control header probe is not coverage.
Promoted:  2026-12-15, qa references/agent-pipeline.md "Briefing a stage" (explore brief + stage 1 to 2 gap close) (the owner's go: "proceed mo yan lahat")
