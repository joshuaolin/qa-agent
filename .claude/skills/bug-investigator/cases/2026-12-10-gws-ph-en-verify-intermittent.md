---
case: gws-ph-en-verify-intermittent
date: 2026-12-10
area: qa / GWS lens builder suite, PH-EN and PH-EN-PROD (new site)
type: bug
skill: qa
scope: project: GWS
---

Nangyari:  PH-EN was added to resources/GWS/lens-builder.js and both baselines were recorded clean (12:01 preview and 12:07 PROD, 81/81 each). The verify run at 12:31 then failed: PH-EN-PROD had 15 issues and PH-EN had 1. On PROD, F075 and F076 (light intelligent, "their eyes") showed product cards with no logo, subtitle or benefits label, and F079's Stellest logo did not load. On preview, the landing flow timed out waiting for the hero "Start" on both of its attempts (ph-en.json landing `attempts: 2`), and F002, F004, F041, F049 and F064 needed a second attempt. Their ERROR shots are blank white pages (5851 bytes), the same as F012, F060 and F061 in the 12:01 record run. Evidence: reports\GWS\runs\2026-12-10_123124\*.json; qa-reports\TC-GWSPHEN\suite-2026-12-10\verify-run.log.
Dahilan:   Not a content change. A rerun at 12:43 with GWS_FLOWS=F075,F076,F079 on PH-EN-PROD and F001 on PH-EN passed with 0 issues (recheck-prod.log, recheck-preview.log). The PROD cards were likely empty because their CMS lookups (/api/getLensBuilderData) had not come back yet (the "Late content" trap in feature-maps/gws.md): the rerun passed, and F075/F076 took 41.8 s and 49.8 s against about 12 s at 12:07. Not proven beyond that. The preview host served blank first loads in 2 of 2 full preview walks (12:01 and 12:31). The landing is retried once, right away (LensBuilderChecker.js:264-272), while a flow waits retryDelayMs × attempt before its retry (:316-318), so the landing met the same blank moment twice. Why the loads were blank is not proven.
Ayos:      Nothing changed in the code. The new site keeps its baselines. Every flow passed against the baseline at least once (verify plus targeted rechecks); no full verify run has passed yet. Option for the owner's go (shared main/ code): give walkLandingWithRetries the same retryDelayMs wait the flows have.
Rule:      Before you call a GWS verify failure a defect, rerun just the failed flows with GWS_FLOWS. An empty product card (no logo, no subtitle) or a blank ERROR shot that passes on the rerun is late content or a slow load, not a CMS change. Say so and count it as flaky.
Short:     GWS verify fail: rerun failed flows (GWS_FLOWS) first; empty cards / blank shots that pass on rerun = late load, not a change.
Promoted:  2026-12-17, tests/GWS/README.md "Running it" (re-run failed flows first) (the owner's go: "sige go, proceed mo yung top 3", 2026-12-17)
