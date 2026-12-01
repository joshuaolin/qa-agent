> Use when: you read or write what the team knows about an app under test (its feature map), start on a new app, or a map may be out of date; "update the feature map", "is the map still right", "luma na ba yung map", "i-update mo yung feature map".

# App knowledge store

The feature maps in `references/feature-maps/` are the team's shared knowledge
of each app. Test cases, automation, FE QA and triage read them instead of
re-learning the app, so each map says where its facts came from and when they
were last true.

## Layout

| Unit | Where |
| --- | --- |
| One app | `references/feature-maps/<app>.md`, copied from [_template.md](feature-maps/_template.md) |
| Environments and locales | the map's **Sites** table: one row per environment × locale (PROD, preview; one row per locale) |
| A fact that differs per site or locale | a per-site column or note in the same map, never a second map |
| A new app | its map, plus one line in Step 1 of SKILL.md |

## Entry info (top of every map)

| Field | What goes in it |
| --- | --- |
| App | name and what it is |
| Environments | PROD, preview, staging, with their origins |
| Locales | the locales the map covers, or "one" |
| Sources | where the facts come from: code paths, baselines, live runs, Figma, CMS or API payloads, Jira bug history, specs |
| Last verified | the date of the last live check that confirmed the map (a run or a probe), **not** the last edit. "not recorded" when unknown |
| Verified by | the run, spec, probe or ticket that confirmed it |
| Writer | the one skill or agent allowed to edit the map. The others only read and report what they saw |

## Rules

1. **Every fact cites its source** (file:line, baseline, run, ticket), so a
   reader can recheck it.
2. **Stale after 30 days**, or straight away after a deploy, or after a run that
   shows the page changed. Recheck a stale map on the live page before it
   feeds test cases or a locator, then update `Last verified`.
3. **One writer.** qa-agent writes the maps today. failure-analyst,
   reviewer-agent and any future explorer read them and report differences;
   the writer applies them.
4. **Say what you could not find out.** Keep a "Could not determine" section
   listing what the sources did not show, so nobody guesses.
5. **Use more than the UI where you can.** Figma for design, CMS or API
   payloads for business rules, Jira bug history for risky areas, specs and
   Confluence pages for intent, analytics for what users actually use. Name
   the source of each fact.
6. **Risk goes in the map.** Mark a screen or step `Risk: high` when it is
   used a lot, breaks badly, changes often or has bug history. Test cases start
   from the high-risk rows.

## Freshness check

```powershell
Select-String -Path .claude\skills\qa\references\feature-maps\*.md -Pattern '^\| Last verified'
```

A date older than 30 days, or "not recorded", means recheck before use.
