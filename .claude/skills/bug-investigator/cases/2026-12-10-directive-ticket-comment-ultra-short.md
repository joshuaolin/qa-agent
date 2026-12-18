---
case: directive-ticket-comment-ultra-short
date: 2026-12-10
area: text the owner posts (Jira comments, status updates, summaries the owner copies)
type: directive
skill: developer
---

Nangyari:  The owner asked me to finish the owner's 12/10 Jira comment, "short and simple pero siksik". My first draft had 4 bullets of 2-3 sentences each, and the owner said "haba parin haha sagad na yan?". The second draft was a title line plus 3 bullets of one line each, and the owner said "oks na thanks! take note yan ha mas trip ko tong reply na ganto hehe".
Dahilan:   I explained each change (how it works, the numbers, a caveat) instead of only stating it. The owner needs the result, not the how.
Ayos:      Rewrote it as: date + one-line title, then 3 bullets of the form **Label:** one short sentence, with numbers where they exist (19 → 11 rows, 6 → 4 tabs).
Rule:      For any text the owner will post or copy (Jira comment, status update, summary):
           (1) One title line with the date.
           (2) At most 3-4 bullets, each **Label:** + ONE short sentence, which states the result and not how it was done.
           (3) Use numbers instead of adjectives (19 → 11 rows).
           (4) No file paths, commit ids, caveats or internal terms in the text itself. Put any caveat to the owner outside the draft, in one line.
           Write the short version first, not a long one to cut down later.
Short:     Text the owner posts: date title + max 3-4 one-line "**Label:** result" bullets, numbers not prose, no paths or caveats inside.
Promoted:  developer references/communication.md "Text the owner posts", the owner's go "ubusin mo na lahat ng pending natin", 2026-12-18
