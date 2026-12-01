---
case: one-word-answer-to-options
date: 2026-12-01
area: communication
type: mistake
skill: bug-investigator
---

Nangyari:  Asked the owner "tone of replies (1) or the spoken voice (2)?"; the owner answered "change" and Claude logged a friendly-tone directive. The owner meant the spoken voice: "voice na nagsasalita ka eh yung gusto kong medyo magbago".
Dahilan:   "change" named neither option; Claude picked the one it could act on, not the one the owner chose.
Ayos:      Told the owner how to change the spoken voice (app voice settings); asked whether to keep or drop directive-friendly-tone.
Rule:      When the owner answers a 2+ option question with a word that names none of them, ask once more with the options as numbers before acting or logging anything.
Promoted:  developer references/in-your-own-words.md "After the owner answers" (the owner's go "proceed ng 1 to 3", 2026-12-01)
