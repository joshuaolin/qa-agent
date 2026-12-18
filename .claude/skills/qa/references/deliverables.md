> Use when: handing over ANY deliverable a person reads: a TC workbook, a findings workbook, a one-page report, bug drafts, a feedback summary, a QA trends file. Read it before the first draft, not after.

# Every deliverable

These rules hold for every file a person reads, whichever agent or reference
made it. A reference that describes one kind of deliverable (testcase-doc.md,
team-doc-update.md, agent-pipeline.md URL-only hand-over, qa-reporter,
exploratory-tester) adds its own layout on top; it never relaxes these.

## One file, evidence inside

- One file per deliverable. Screenshots are embedded: a thumbnail in the row,
  full size on an Evidence/Screenshots sheet, linked both ways.
- No side folder of images or loose files next to it. Only what truly cannot
  be embedded (a video, a huge export) sits beside it, named by its full path
  in the hand-over, and checked there before you name it (case
  `handover-path-not-checked`).
- Case `directive-one-file-screenshots-inside`.

## Every screenshot shows where and what

- The page URL strip on top and a red box with a label on the exact problem.
  Never a plain screenshot as a fallback.
- A finding with no screenshot is a gap: take one (read-only) before the
  hand-over, or say why there is none.
- On a page that scrolls inside a container, open one shot and check the box
  sits on the element it names.
- Personal data (names, emails, account numbers) is masked; say which view you
  checked the mask on.
- Cases `explore-shots-unmarked-no-url`, `evidence-shot-fullpage-resets-inner-scroller`,
  `mask-verified-on-crops`.

## A comparison gives its reference

A finding that compares with something else (another page, PROD, the
ticket, Figma) gives the other half in its own column or field: URL, where
on the page, the exact quote, and a marked screenshot. Case
`directive-compare-give-reference`.

## No redundancy

1. One row per problem, never grouped by kind. One problem on several pages
   is a row each; only the same issue on desktop and phone is one row.
2. A tab only for a different reader or action; 4 or fewer (Summary, the
   items, next steps, evidence).
3. The same content never twice: the Summary gives the headline, the counts
   and the top fixes, not a copy of the item table.
4. No internal columns, codes or file paths for the reader.

Cases `directive-no-redundant-deliverable`, `redundancy-read-as-merge-issues`.

## Short text

Plain sentences a non-IT tester can follow. Text the owner posts (a Jira comment,
a status line) follows developer communication.md "Text he posts". Claims name
the view checked (qa SKILL.md rule 10).
