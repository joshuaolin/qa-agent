---
case: launcher-test-blamed-wrong-cause
date: 2026-12-01
area: qa-office autostart / Task Scheduler launcher tests
type: mistake
skill: coding-partner
---

Nangyari:  Testing a hidden launcher for the QA Office tasks, I started a second server on port 4399 through `conhost.exe --headless`. It never came up. I told the fork that conhost headless "blocks on the first screen write and hangs", and that went into schedulers-windows.md. The same test through wscript failed the same way.
Dahilan:   My test, not the launcher. The live server's cmd.exe holds qa-office\logs\office.log open, so a second `cmd /c node server.js >> office.log` fails with "The process cannot access the file because it is being used by another process" and exits with nothing in the log. Both launchers had only been waiting out autostart.ps1's 40 s loop. A real start only happens when the server is down, so the log is free then. I named a cause without evidence (coding-partner rule 9).
Ayos:      Proved it: `node server.js` on 4399 directly answered 200; `cmd /c echo >> office.log` while the server runs gives the "being used" error. Corrected schedulers-windows.md and the no-popup case. Kept the wscript launcher (no console at all).
Rule:      When a test copy of a running service fails, rule out what it shares with the live one (log file, port, lock, profile) before blaming the new piece. Run the bare command once to see its own error, and say "hindi ko pa alam" until a run shows the cause.
Promoted:  coding-partner rule 9 already covers it; this case adds the shared-resource check (pending the owner's go: coding-partner safety.md, "Testing next to a live copy")
