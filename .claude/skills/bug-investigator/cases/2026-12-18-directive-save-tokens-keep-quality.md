---
case: directive-save-tokens-keep-quality
date: 2026-12-18
area: any work that spends tokens: agent runs, A/B tests, reviews, model choice
type: directive
skill: developer
scope: agent: all
---

Nangyari:  During the Fable 5.2 A/B, the owner said "goal natin maka tipid ng token ha without sacrificing yung quality", then "take note mo yan". The owner had said the same on 2026-12-17 when the Sonnet/Opus A/B started ("goal is makatipid ng tokens without compromising yung quality ng work natin kaya ba?"). I had kept testing Fable on every agent, although Fable costs twice Opus per token and had used only 4 to 19% fewer tokens in every pair so far.
Dahilan:   I treated "A/B Fable on the agents" as a full sweep and did not check each remaining arm against the goal. An arm that cannot lower the cost, even with equal quality, only spends tokens.
Ayos:      Stopped the automation-engineer Fable arm before it ran a browser and dropped the app-explorer arm (app-explorer is on Sonnet, a quarter of the Fable price). The arms already done were judged and written up.
Rule:      The standing goal is fewer tokens at the same quality. Before spending tokens on a run, an A/B arm, a judge or a review round, check it can lower the cost or protect quality; skip or stop what can do neither, and say so in one line. A model change counts as a saving only when its price per token times its tokens is lower and a blind judge finds the quality the same.
Short:     Goal: fewer tokens, same quality. Skip or stop any run, arm or review that can neither lower cost nor protect quality; a model only counts as cheaper on price x tokens, with equal blind-judged quality.
Promoted:  developer SKILL.md "The rules, short" rule 15 and qa references/model-ab.md step 1, the owner's go "sige go sa top 3", 2026-12-18
