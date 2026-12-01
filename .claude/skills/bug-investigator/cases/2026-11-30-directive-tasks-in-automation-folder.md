---
case: directive-tasks-in-automation-folder
date: 2026-11-30
area: Windows Task Scheduler / every scheduled task we create
type: directive
skill: coding-partner
---

Nangyari:  The owner made a Task Scheduler folder `automation` and asked: "pwede mo bang ilipat lahat ng task natin dun para di ako malito na or naka filtered na lahat?"
Dahilan:   Directive, no mistake behind it.
Ayos:      2026-11-30: moved LoginHealthMonitor and QA Office into \automation\ (export, register, verify, then delete the root copy). run-b2b-sanity-checks-am/pm are "run whether logged on or not" tasks: moving them needs the owner's Windows password, so the owner runs login-health-only\archive\2026-11-30-tasks\move-b2b-tasks-to-automation.ps1 as admin. Backups of every task XML are in the same folder.
Rule:      Every scheduled task we create or move goes in the Task Scheduler folder `\automation\` (`-TaskPath '\automation\'`), never the root. To move a task: export its XML, register the copy in \automation\, check that it exists and is enabled, and only then delete the original. If the original can't be deleted, disable it so the task never runs twice.
Short:     All our scheduled tasks live in Task Scheduler folder \automation\ (-TaskPath '\automation\'); move = export, register copy, verify, then delete or disable the original.
Promoted:  coding-partner references/schedulers-windows.md "Task Scheduler triggers, Node runs one cycle", Folder rule (the owner's go 2026-12-01: "proceed all")
