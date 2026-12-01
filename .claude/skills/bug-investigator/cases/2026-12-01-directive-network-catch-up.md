---
case: directive-network-catch-up
date: 2026-12-01
area: B2B order sanity batches / anything scheduled that needs the network
type: directive
skill: developer
---

Nangyari:  The owner asked what happens to failures when the owner's pocket wifi drops while the owner drives. The answer was: AM reruns cover only 30 min, NOON had no rerun at all (B2B_RERUN was only in the AM wrapper, though the owner's 11/27 choice was "AM and NOON"), and a Jira comment or report email that fails offline is never retried. The owner: "yung mga wala pa dapat meron yan ... di pwedeng wala paayos bro".
Dahilan:   Directive, plus a gap: the 11/27 rerun go was applied to AM only.
Ayos:      2026-12-01: NetworkGuard (portal / Jira / mail relay probes, waits with a per-batch deadline, outage log) before the batch, before each rerun round and around the Jira comment; the report email goes to the existing AlertOutbox and is sent later as [DELAYED]; B2B_RERUN=1 in the NOON wrapper; batch lock stale after 200 min. Tested with a fake offline, a server that comes back, a stub relay and the batch runner on `validate`; no orders placed.
Rule:      Anything scheduled that needs the network must survive a drop: wait for the service it needs (with a deadline before the next slot), retry only on network errors, queue what can't be delivered and send it later marked as late, and log the outage. A choice the owner makes for "AM and NOON" is applied to both wrappers and checked in both.
Short:     Scheduled jobs survive a network drop: wait (with a deadline), retry on network errors only, queue and send late, log the outage; AM and NOON get the same settings.
Promoted:  developer references/schedulers-windows.md, "Survive a network drop" under "Rules for every task"; tests/B2B/README.md "When the internet drops"
