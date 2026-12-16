---
case: powershell-colon-after-variable
date: 2026-12-15
area: developer / PowerShell one-liners (any repo)
type: mistake
skill: developer
scope: agent: developer
---

Nangyari:  A background PowerShell chain (schedule-guard wait, offline checks, live smoke) failed at once with exit 1. Nothing in it ran. PowerShell refused the whole script because of `"guard exit $LASTEXITCODE: not cleared"`.
Dahilan:   In a double-quoted PowerShell string, `$name:` reads as a drive-qualified variable (`$env:`, `$function:`), so `$LASTEXITCODE:` is a parse error (InvalidVariableReferenceWithDrive). A parse error stops the whole script, not just that line.
Ayos:      Wrote `${LASTEXITCODE}` and reran.
Rule:      In a double-quoted PowerShell string, a variable followed by `:` is written `${name}`.
Short:     PowerShell "…$var:…" → "${var}:" (colon after a variable is a parse error that kills the whole script).
Promoted:  2026-12-15, developer references/code-style.md "Editing files from Windows PowerShell" (the owner's go: "proceed mo yan lahat")
