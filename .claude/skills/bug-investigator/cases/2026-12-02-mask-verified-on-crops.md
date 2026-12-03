---
case: mask-verified-on-crops
date: 2026-12-02
area: Playwright Framework / B2B screenshot masking (ScreenshotMask, CheckpointRecorder), both login-health copies
type: mistake
skill: qa
---

Nangyari:  The owner picked "mask suite screenshots". Twice Claude reported masking as working on evidence that could not show it.
- Round 1: it looked at about 6 PNGs out of about 200. The reviewer then found the Playwright mask boxes drifting on scrolled pages, with the account readable at step 08 on 6 of 12 sites.
- Round 4: Claude said "I looked at all 16 sheets", but the contact sheets cut every PNG at 900 px. The landing page's store-account names sit at about y 950-1300 and were still readable on 6 sites and in login health (<site>, <site>). The Recent Orders rule had been checked only offline, on another site's DOM with no CSS.
Between those rounds, the CSS approach also failed twice live: site rules like `#user_id {…}` won, and a CSS transition on the login input left it almost white at capture.
Dahilan:   Mistake: the verification view was narrower than the claim. A sample, or a crop, was reported as "every screenshot". Offline checks on saved HTML (no site CSS, no transitions, a different site) were read as proof for live pages.
Ayos:      The mask is CSS passed as the screenshot `style`, with strong selectors, ::selection, and transition/animation off. Added rules for the header name, the store-account selections and the Recent Orders rows. Verification now uses full-height sheets (full_sheet.py), on all 12 sites plus login health in both copies, after a `--no-deps` run.
Rule:      Check a visual change on the full image of every output it touches, live, before saying it works. Name the view you checked: "top 900 px of 16 sheets" is not "every screenshot". An offline check on saved HTML proves the selector only, not the live render. Say "offline only" until a live run shows it.
Short:     Visual checks: full height, every output, live; name what the check covered; offline HTML proves selectors, not renders.
Promoted:  qa references/triage-failure.md not needed; rule kept here and in tests/B2B/README masking section ("Not masked yet"), 2026-12-02
