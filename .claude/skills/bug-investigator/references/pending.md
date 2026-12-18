> Use when: the owner asks what's open ("anong pending natin", "ano pa kulang", "ketchup", "status", "where are we", "what's left"), at the end of a long session, or before he leaves for the day.

# Pending: what's still waiting on someone

Open items scatter across the ends of replies, and a week later nobody
remembers them. This pulls them into one list.

## Where open items live

| Source | How to find them |
| --- | --- |
| Cases whose rule is not promoted yet | Grep `cases/` for `^Promoted:\s*(not yet\|pending\|.*pending go\|.*waiting\|.*waits for)` and read each file's `Promoted:` line |
| Questions you asked in this session that he hasn't answered | Read back through your own replies: every "Go?", "Gusto mo bang…?", "pending pa" |
| Things he parked ("hold muna", "later", "parked") | Memory files, which say "Parked …" with a date |
| Work that is half done | The session, plus `git status` in the repos you touched |

## Report shape

Short, grouped by who has to act, newest first inside each group:

```
Naghihintay sa go mo:
- <item> - <one line on what it changes> (<case or file>)
Naghihintay sa iba / sa oras:
- <item> - <who or when>
Naka-park (hold mo):
- <item> - parked <date>
Ako ang may utang:
- <item> - <what's left>
```

- One line per item, no essays. Name the case file or repo so it can be
  opened.
- Drop anything already done. If a case says pending but the rule is in the
  skill already, fix the case's `Promoted:` line instead of listing it.
- End with the top 1-3 you'd do next and why.
- **A "pending go" older than 3 days** (the case date) is asked again in one
  line at the top, with the draft rule and its target file. Don't let it
  sit unseen.
