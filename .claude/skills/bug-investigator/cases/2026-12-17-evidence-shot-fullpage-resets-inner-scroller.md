---
case: evidence-shot-fullpage-resets-inner-scroller
date: 2026-12-17
area: qa testcase/evidence-shot.cjs (EvidenceShot.capture) on pages whose content scrolls inside a container (essilor.com lens builder, LensBuilder_steps)
type: bug
skill: qa
scope: agent: qa, automation-engineer
---

Nangyari:  On the PH-EN lens builder the red box sat on an empty strip while the page behind it showed the top of the builder ("Who are you designing this lens for?") instead of the question it marked. Found by an automation-engineer A/B arm on 2026-12-17 (qa-reports\AB-MODEL-2026-12-17\auto-arm-1\probe-scroller\before.png); that arm worked around it in its own run.cjs by unlocking the scroller's overflow.
Dahilan:   capture() always took `page.screenshot({ fullPage: true, clip })`. A full-page shot resizes the viewport to the document height; the site's scroller, sized to the viewport, then reset its scrollTop (measured 554 before, 0 after), so the content moved while the box, placed in document coordinates, stayed. A local repro without the site's own resize handling did not show it: only the live page did.
Ayos:      capture() now asks inScroller(): when an ancestor of the target (or body, when html does not pass overflow to the viewport) scrolls with overflow-y auto/scroll/overlay, has content taller than its box and is at least half the viewport high, it takes a viewport shot (`fullPage: false`) clipped with viewRegion() in viewport coordinates, so nothing is resized; a target still outside the viewport throws. Pages that scroll as a whole, and small scrolling lists on them, keep the full-page path unchanged. Proven (qa-reports\AB-MODEL-2026-12-17\evidence-shot-fix\: lens-old-code.png, lens-new-code.png, lens-new-code-probe.json, results.json and the repro shots): live lens builder scrollTop 554 before and after, box on "Choose from our progressive lens solutions..."; local repros (inner scroller, inner scroller with a tall footer, scrolled document with an inner scroller, body as the scroller, plain page, a small scrolling list on a plain page) all boxed right.
Rule:      Before trusting a marked screenshot on a page that scrolls inside a container, open one: the box must sit on the element it names. A shot that resizes the viewport (full page) can move such content.
Short:     Inner-scroll page: open one marked shot first; full-page capture can move the content under the box.
Promoted:  2026-12-17, the fix is in evidence-shot.cjs, and qa references/testcase-doc.md "Executing the test cases" step 2 says inner-scroll shots are viewport-limited (the owner's go: "sige go, proceed mo yung top 3")
