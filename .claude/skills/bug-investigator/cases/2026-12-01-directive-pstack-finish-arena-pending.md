---
case: directive-pstack-finish-arena-pending
date: 2026-12-01
area: coding-partner / bug-investigator (how every task is run)
type: directive
skill: coding-partner
---

Nangyari:  The owner shared Lauren Tan's pstack (30 skills, 24 principles) and asked what we could take from it. I mapped it to our skills and proposed 4 gaps. The owner said "okay gawin natin".
Dahilan:   Directive, no mistake behind it. The gaps: no finish condition decided up front, no single list of pending items, design choices picked quietly, and "reproduce first" not stated as "failing check first". The finish-condition gap is what let qa-office-empty-office through.
Ayos:      coding-partner in-your-own-words.md: a "Tapos kapag" line, the finish-condition loop (reproduce, write the check, smallest change, same check again, hand over the commands and results), and an options table (arena) for design choices. SKILL.md rule 11 updated. bug-investigator investigate.md rule 4 = a failing check first, the same check passing after the fix. New bug-investigator pending.md ("anong pending natin" / ketchup). Ideas only, no pstack text copied.
Rule:      Before the first change, every task gets a finish condition you can run or see, and the hand-over shows that check passing. A design with 2+ sane options gets a small options table and one recommendation before building. Bug fixes start from a check that fails because of the bug. "Anong pending natin" means a grouped list built from pending cases, unanswered questions, parked items and half-done work.
Short:     Every task: a finish check up front, and the same check shown passing at hand-over; 2+ design options = options table + 1 recommendation; a bug fix starts from a failing check; "anong pending" = pending.md list.
Promoted:  coding-partner references/in-your-own-words.md, SKILL.md rule 11; bug-investigator references/investigate.md, references/pending.md, SKILL.md
