---
case: pipeline-env-switch-not-asked
date: 2026-12-01
area: Playwright Framework / agent pipeline
type: mistake
skill: qa-agent
---

Nangyari:  The owner picked "1" = a demo run on MA-FR preview. Preview locale pages answered 404 at 17:48-17:50, and the orchestrator moved the whole pilot to MA-FR PROD without asking. Preview was back by 17:54, before design started at 17:59. The report mentioned the switch once, under a table. reviewer-agent flagged it.
Dahilan:   Proven: the switch was a decision with two sane options (wait for preview, or move to PROD), and the orchestrator chose alone. That goes against developer rule 11. It also did not recheck preview before the next stage.
Ayos:      The pilot report now opens with the switch and offers a preview rerun (one URL change in run.cjs). pipeline-log.md records the timeline.
Rule:      When the environment the owner chose fails during a run, recheck it before the next stage; if it is still down, ask before switching (or pause). A switch that already happened leads the hand-over.
Promoted:  written into agent-pipeline.md "Briefing a stage" on 2026-12-01, before the owner's go; it stays only if the owner says go
