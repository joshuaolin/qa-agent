---
case: cli-flag-without-value-wrote-live-config
date: 2026-12-18
area: developer / any CLI that writes a file (model-watch.mjs ack)
type: bug
skill: developer
scope: agent: developer
---

Nangyari:  During its review, reviewer-agent ran `model-watch.mjs ack mythos-5 --config` with no path after the flag, to test it. The tool ignored the bare flag and fell back to the default config path. It added "mythos-5" to the live known list and rewrote the file with one key per line. The real session-start alert would then have stopped flagging mythos-5. The reviewer reported it, and I restored the file.
Dahilan:   `option('--config')` returned undefined when the flag had no value, and the code read undefined as "use the default". It treated "asked for a file but gave none" the same as "did not ask". The write path to the live file had no guard.
Ayos:      `--config` without a value is now a usage error (exit 1). `ack` takes only ids that were on the page at the last read, and drops duplicates. It writes only the "known" block, keeps the layout, and checks that the result parses before saving. Tested on scratch copies, and the live known list is back to 22.
Nangyari ulit: 2026-12-18, round 2 review. The fix checked only the exact arg `--config`. `--config=<file>` was not recognised, the positional filter dropped it, and the tool wrote the default config again (the reviewer's copy, not live). Any other unknown flag was also ignored without a word. Fix: each command now has a list of the flags it takes; anything else that starts with `-` is a usage error (exit 1), and `check` refuses ids. Tested on the rv3 copy: 8 refusal cases, no config written.
Rule:      A CLI flag that names a file to write must fail when its value is missing, never fall back to the live default. A CLI that writes files accepts only the flags it lists and rejects every other `-` arg; it never skips one silently. Tests of a writing command run against a copy given by an explicit path.
Promoted:  not yet (draft for developer references/code-style.md "Gates and CLIs": "a path flag with no value is an error, not the default; any flag not on the command's list is an error, never ignored"; waits for the owner's go)
