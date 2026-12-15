---
case: url-only-poc-explore-was-map-check
date: 2026-12-07
area: Playwright Framework / QA agent pipeline stage 1 (app-explorer), GWSPHEN POC hand-over
type: correction
skill: qa
---

Nangyari:  The owner gave only a URL (essilor.com/ph-en/) for the POC. Stage 1 ran app-explorer, which checks the feature map against the page and does not hunt for bugs; no free exploratory pass ran. The hand-over was mostly process (stages, gate rounds, tokens), not what is wrong on the site. The owner: "dapat sa explore ayun ang gagawin mo? ... results mo is bit vauge", "yung app-explorer ... seems pretty off".
Dahilan:   agent-pipeline.md has only baseline mode (map rows) and delta mode (ticket); no path for a URL-only ask, so I chose baseline without asking. The exploratory-tester was left out on purpose (guard on hold since 12/03, option A). app-explorer's wrong findings fed test design: Xperio "no H2, no builder Start" (both present, rechecks 15:11 and 15:32), "Filter" on the store locator before a search (only after one, TC-22), "Correct / Protect / Enhance" as homepage sections (menu titles, TC-33), an empty homepage area (its own stitched capture). Cause in the probes: the mouse wheel ran with the mouse off the page, so lazy sections never loaded (probe-recheck2-xperio.json, first try vs second).
Ayos:      Owned up to it in my reply; the POC findings were restated as a plain list of site problems. Fix proposed and waiting for the owner: either harden the exploratory-tester (option A) and run it on PH-EN, or add an exploratory step to the pipeline for URL-only asks; app-explorer's brief to move the mouse over the page before the wheel pass and to count only what is visible.
Rule:      A URL-only ask ("eto yung website") gets an exploratory bug hunt in stage 1, not only a map check. The hand-over leads with the site's problems in plain words (what, where, how bad), and process and cost go last.
Promoted:  2026-12-09, on the owner's "proceed ka bro sa POC natin sa essilor.com for this new workflow natin": qa references/agent-pipeline.md "URL-only mode (only a site URL)" (scope = the pages the feature map lists; the whole site only with the owner's page list), and the scroll rule in .claude/agents/app-explorer.md "How to explore". The exploratory-tester guard was hardened first (option A), and its eval is now blind (explore/evals/blind-site.cjs).
