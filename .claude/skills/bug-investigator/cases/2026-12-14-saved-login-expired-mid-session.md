---
case: saved-login-expired-mid-session
date: 2026-12-14
area: qa / one-off TC evidence scripts that reuse a saved login (storageState)
type: mistake
skill: qa
scope: project: SG UAT (token lasts 4 h); agent: qa (check a saved login's expiry before a run)
---

Nangyari:  TC-SGUAT run 5 (home phase, 17:31) recorded TC-12, 22, 27 and 56 as FAIL. The tiles showed "?", the footer and the logo were "not found", and there were 3 shot errors. The page was not broken: the saved login (auth\sg-uat-state.json, saved 13:14) holds an authtoken JWT that is valid for only 4 hours (exp 17:14), so every signed-in page went to /auth/login. The DOM probe at 17:12 still worked, which hid the problem. In the same run, flows.cjs RowSet set `this.run = run` in its constructor, which shadowed the subclass method `run(browser)`: "(intermediate value).run is not a function".
Dahilan:   I reused a storageState without checking its token expiry. The run script read a signed-in page without checking that it was still signed in, so the login page was scored as the home page. The shadowing came from giving a field and a method the same name.
Ayos:      SgUatRun.assertSignedIn throws "saved login expired" when a signed-in page lands on /auth/login. RowSet.go calls it and RowSet.row re-throws it, so the run stops instead of scoring the login page. The rerun includes the signIn phase (one login). The method is renamed to execute(browser). results.json was restored from results.before-flows.json.
Rule:      Before a run that reuses a saved login, read the token's expiry (JWT exp in localStorage authtoken) and sign in again if it ends within the run. Every signed-in page read first checks it is not the login page, and fails the run if it is.
Short:     Saved login: check the token exp before the run; a signed-in read that lands on /auth/login fails the run.
Promoted:  2026-12-15, qa references/testcase-doc.md "Executing the test cases" step 2 (the owner's go)
