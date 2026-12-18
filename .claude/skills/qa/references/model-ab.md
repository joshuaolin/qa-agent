# Model A/B for an agent (Sonnet vs Opus, or a new model)

Use this when the model-watch line appears at session start, or when the owner
asks whether an agent can run on a cheaper or newer model. The decision on an
agent's `model:` line is always the owner's; the A/B is the evidence for it.

## Model watch (what triggers it)

`.claude/skills/_tools/model-watch/model-watch.mjs` runs at every
SessionStart (wired in `.claude/settings.json`, see the README). Once a day it reads the
public Claude models page and takes every model id on it, both the
`claude-<family>-<n>[-<m>]` form and the name form ("Claude Fable 5.2"); the
patterns are `idPatterns` in `model-watch.config.json`. It compares the list
with `known` in the same file. The name form also catches names that are not
models (Claude Code, Claude Max 20x): such a family goes in `ignoreFamilies`
(`code` and `max` are there now). Anything
new prints one block: the new ids, which agents sit on that family, and
the agents per model. Nothing else changes: aliases (`opus`, `sonnet`,
`haiku`, `fable`) move to a new version by themselves when Claude Code moves
them, agents without a `model:` line follow the session, and a new family is
never adopted without an A/B.

- Run it by hand: `node .claude\skills\_tools\model-watch\model-watch.mjs check --force`
- After the owner decides (A/B, skip, or later): `... model-watch.mjs ack <id> [<id> ...]`
  adds the ids to `known`, and the line stops.
- A family the owner never wants flagged goes in `ignoreFamilies`.
- State (last read, last error) is in `%LOCALAPPDATA%\model-watch\state.json`
  (`~/.claude/model-watch/` where LOCALAPPDATA is not set; the same goes
  for the `ab-keys` folder below).
  When reads keep failing for 7 days (counted from the last good read, or
  from the first failure if there never was one), the session start says so.
  A read counts as failed when the page lacks `pageMarker` ("Comparative
  latency"), or when it lists fewer than half the known ids. The site
  answers a moved page with HTTP 200 and a shared frame, so this check is
  what catches a moved page.
- `ack` takes only ids that were on the page at the last read.

## Running the A/B

1. **Pick the arms and the brief.** One agent, two models, the same brief
   word for word. Use a real job the agent has done, with a known right
   answer (ground truth) when one exists. Skip an arm that cannot save:
   a model whose price per token, times the tokens it is likely to use,
   is not below the current model's cannot lower the cost even at equal
   quality (2026-12-18: Fable at twice the Opus price used only 5 to 19%
   fewer tokens). A reused arm counts only when the agent file and the
   references it names have not changed since it ran.
2. **Make a blind input folder** under
   `qa-reports\AB-MODEL-<date>\<agent>-input\`. Copy only what the agent is
   meant to see. Leave out the answer key (review notes, verdicts, the
   workbook built from them), then grep the folder for leaked answers.
   A "do not read" line in the brief is not enough: an arm that can reach the
   key reads it (12-17 app-explorer).
3. **Spawn both arms at once** (Agent tool, `subagent_type` = the agent,
   `model` = each model, `run_in_background`). The brief names the input
   folder as the only evidence and forbids other run folders.
4. **Save each final report outside the repo**, in
   `%LOCALAPPDATA%\model-watch\ab-keys\<AB folder name>\<agent>-<label>\`,
   with a `Usage:` line holding the tokens, tool uses and time from the task
   notification. The judge brief does not name that folder, and it forbids
   `%LOCALAPPDATA%\model-watch` (or `~/.claude/model-watch`) and this file.
   That is a rule, not a wall:
   the judge can read files. After judging, check the judge transcript for a
   read of `ab-keys` or `model-ab.md`, and write what you found in
   `results.md`.
5. **Make the blind copies:**
   `node .claude\skills\_tools\model-watch\ab-blind.mjs <AB folder> <agent> <labelA>=<fileA> <labelB>=<fileB>`.
   It picks arm-1 and arm-2 at random and saves each copy as `report.<ext>`.
   It strips run lines (`Usage:`, `total_tokens:`, `tool_uses:`,
   `duration_ms:`, also with markdown around them such as `**Usage:**` or
   `- tokens:`) and replaces every model name with `[model]`, even inside a
   word. The key goes
   to `%LOCALAPPDATA%\model-watch\ab-keys\<AB folder name>.txt`.
6. **Judge blind with reviewer-agent.** The brief quotes the arms' brief,
   names only the two arm folders, asks it to check claims against
   the evidence itself (at least 8 per arm when there is no ground truth),
   and to score each arm 1-5 on four criteria fitting the job, then pick a
   winner and say why. If new evidence appeared after the arms ran (a ledger
   row, a case), tell the judge to ignore it.
7. **Write `results.md`** in the AB folder: scores, winner, tokens per arm,
   what each arm got wrong, and the decision. After judging, copy the key
   and the source reports into the AB folder's `_key\` for the record.
8. **Only after the owner's go:**
   - change the agent's `model:` line;
   - update the "Model per stage" table in [agent-pipeline.md](agent-pipeline.md),
     and any team roster or notes you keep on the agents;
   - run `ack` on the new ids.

## Cost

From the recorded runs:

| Item | Cost |
| --- | --- |
| One arm | 65k to 310k tokens. The browser agents (automation-engineer, app-explorer) are the high end. |
| One judge | 72k to 254k |
| A pair plus its judge | about 0.2M (failure-analyst) to 0.74M (automation-engineer) |
| 2026-12-17 round (5 agents) | 2.53M |
| 2026-12-18 round (failure-analyst, ar-agent) | 0.62M (arms 420.5k, judges 195.6k) |

Figures from the maintainer's rounds; their `results.md` files are not in this repo, and the rounds include agents not mirrored here (exploratory-tester, ar-agent).

Price per million tokens on the models page (2026-12-18), input / output:

| Model | Price |
| --- | --- |
| Sonnet 5.5 | $2 / $10 |
| Opus 5.5 | $4 / $20 |
| Fable 5.2 | $8 / $40 |

The same tokens on Fable cost twice what they cost on Opus. Put the estimate
in the one-line offer to the owner.

## Past rounds

Each round writes `qa-reports\AB-MODEL-<date>\results.md` in the project
that ran it. The results so far are in the "Model per stage" table of
[agent-pipeline.md](agent-pipeline.md).
