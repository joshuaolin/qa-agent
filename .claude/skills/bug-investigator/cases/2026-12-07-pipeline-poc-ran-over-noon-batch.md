---
case: pipeline-poc-ran-over-noon-batch
date: 2026-12-07
area: Playwright Framework / qa-reports\TC-GWSPHEN / run-b2b-sanity-checks-pm
type: mistake
skill: qa
---

Nangyari:  The 11:30 NOON batch (za, ae, ksa, qat, elo, cgv) waited 30 min for memory and SKIPPED at 12:01 ("still only 378 MB free after waiting 31 min", scheduler-batch-noon-20261207.log). The owner had to say "pause ka muna giveway sa 11:30 run". Rerun on the owner's "yung noon pabilisan": task started 12:34, all 6 PASS at 12:48, mail and Jira comment as normal.
Dahilan:   I started the GWS PH-EN POC explorer at 11:26 (browser probes until 11:43) and a11y + security checks at 11:57-12:01, inside the 11:30 window. run-safely.md section 3 already says "Within ~15 min of 08:30 / 11:30, wait"; I read only its email and GWS lines before the POC, not section 3. A session-0 PowerShell (4.3 GB, since 12/3 23:32) also held memory, as on 12/04.
Ayos:      Stage 3 stopped (TaskStop) at 12:03; NOON rerun at 12:34. Prioritization recorded in case directive-scheduled-jobs-first.
Rule:      Before any browser run, read run-safely.md section 3 and the \automation\ tasks' next run times; never start inside a batch's window.
Promoted:  with directive-scheduled-jobs-first (run-safely.md "Scheduled jobs always win", go 2026-12-07)
