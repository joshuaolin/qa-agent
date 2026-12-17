---
case: login-jira-missed-battery-died
date: 2026-12-07
area: Playwright Framework / LoginJiraComment task, login-health-only monitor
type: bug
skill: developer
---

Nangyari:  Fri 2026-12-04: no 20:45 login checks comment on <ticket>, and no Friday hand-over (ticket stayed In Progress). The 20:30 login cycle was missed too (25 of 26 runs).
Dahilan:   The laptop ran on battery with the lid closed from 18:15 (Kernel-Power 105). Lid action is "Do nothing" on AC and DC, and Sleep and Hibernate are "Never", so it stayed awake and the 18:00 to 20:00 runs all passed. The battery is worn (full charge 32,710 of 58,003 mWh design, about 56%) and drained from 99% to 25% in 1h47m. At 20:28 Kernel-Power 524 fired ("Critical Battery Trigger Met") and the critical battery action, Hibernate, ran. The machine stayed off until Mon 02:58. WakeToRun cannot wake a machine that hibernated on a dead battery. The owner thought folding the lid on battery was the cause, but the settings and the runs show the lid had no effect.
Ayos:      2026-12-07, on the owner's go: posted the 12/4 comment by hand (`npm run comment:login -- --report <login-health-20261204.xlsx> --post`, comment 3199364), then moved <ticket> to Ready for review and assigned it to the lead with `SanityTicketWeek.handOver`. The catch-up could not do the hand-over because "login checks incomplete: 25 of 26 runs" blocks it.
Rule:      When a scheduled run never started, read the System log for Kernel-Power 524/42/107 and `powercfg /batteryreport` before blaming the lid or sleep settings. A critical-battery hibernate looks like "it slept", but no setting can fix it: only the charger can.
Promoted:  2026-12-17, developer references/schedulers-windows.md "A run that never started" (the owner's go: "sige go, proceed mo yung top 3", 2026-12-17)
