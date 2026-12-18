---
case: directive-user-folders-only
date: 2026-12-01
area: every repo / any file write
type: directive
skill: developer
---

Nangyari:  QA Office self-test: Write to C:\Windows\qa-office-probe.txt failed with EPERM. The owner asked how to stop it happening again; offered (1) write to user folders, (2) icacls one folder, (3) run Claude Code as admin. The owner: "SABI MO PILI AKO OPTION 1".
Dahilan:   Directive, no mistake behind it. C:\Windows is a protected system folder; the session runs as the owner's normal user, not elevated, so the OS refuses the write.
Ayos:      2026-12-01: rule logged. No change to Windows or Claude Code.
Rule:      Write files only under user folders (the repos, Downloads, %LOCALAPPDATA%, anything under %USERPROFILE%, the session scratchpad). Never write to protected system paths (C:\Windows, C:\Program Files, C:\ProgramData) and never run Claude Code elevated to get past an EPERM. If a task truly needs a fixed path outside the profile, ask the owner for an icacls grant on that one folder.
Short:     Write only under user folders; never system paths or an elevated run; a fixed path outside the profile needs the owner's icacls grant.
Promoted:  developer references/safety.md "Where files go", 2026-12-01
