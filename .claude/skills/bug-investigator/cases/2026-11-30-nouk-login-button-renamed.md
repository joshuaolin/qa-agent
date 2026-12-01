---
case: nouk-login-button-renamed
date: 2026-11-30
area: B2B login health / <site> (resources/B2B/entities.js, both copies)
type: bug
skill: qa-agent
---

Nangyari:  The owner's counterpart got <site> FAIL 3 of 3, "Failed at login_page_loaded: locator.click: Timeout 20000ms exceeded", 24s. Our last local <site> runs (11/27, up to 20:30) all passed, with "LOG IN" on the button.
Dahilan:   Nikon redesigned MyNikonHub, which changed two text locators. (1) The login button reads "Login", so getByRole('button', { name: 'LOG IN' }) found 0 (read-only probe, 2026-11-30). (2) After sign-in, the nav's DOM text is "order", shown as "Order" by CSS, so getByText('ORDER', { exact: true }) found 0 and the check failed at "authenticated" with "ordering nav never became visible". The fields input[name=user_id/password] survived the redesign. This was not the counterpart's PC: it failed on ours too. "Failed at X" names the last step that passed, not the failing one.
Ayos:      With the owner's go ("pa fix ng live copy", "pati narin yung sa end natin"), set <site> names.loginButton to 'Login' and orderNavText to 'order' (the EntityConfig default) in login-health-only (backup in archive/2026-11-30-nouk-login-button) and in the repo. LOGIN_HEALTH_ONLY=<site> --no-deps passed in both copies (live 20261130_212704_NOUK001_PASS, 14.5s). No email sent.
Rule:      When a login check times out on a locator after the fields filled, open the page and list the accessible names and DOM text before blaming the PC or network. Prefer locators anchored on stable attributes (the form that holds input[name=password]) over visible labels a redesign can rename.
Promoted:  2026-11-30-directive-relative-xpath-b2b (the owner's go: "edi relative xpath lang gamitin natin"); repo POM uses relative XPath since 1c08fb9
