> Use when: changing an existing project, cleaning up, deleting, moving or renaming files, or running anything.

# Don't break it

"ingat para di mo masira" / "make sure na hindi masira yung entire file" is
the standing instruction.

## Before you change anything

1. **Baseline.** Run the project's cheapest full check first and note the
   result: a validate script, `npx playwright test --list` (test count), a
   build, or `node --check`. Run it again after. The two must match.
2. **Blast radius.** Grep who imports the file you're touching. If more
   than one site, flow or script uses it, every one of them gets re-verified,
   not a sample.
3. **Running processes.** Check that nothing scheduled is running before
   deleting outputs or restarting things:
   `Get-CimInstance Win32_Process -Filter "Name='node.exe'" | select ProcessId, CommandLine`.
4. **Scheduled jobs win.** Our interactive runs never delay a scheduled job
   (case `directive-scheduled-jobs-first`). In a repo with
   `utilities/schedule-guard.js`, start any browser or heavy run through
   `node utilities\schedule-guard.js run --minutes N --max-wait 0 -- <command>`
   and wait on exit 10 (not clear); elsewhere, read the
   next run times of the owner's scheduled tasks and keep clear of them. A
   copy of a runner in a scratch folder with no guard of its own is still a
   browser launch: start it inside the repo guard's gate, and read whether a
   refusal comes before or after the launch before counting on it (case
   `fake-root-test-launched-ungated-browser`).

## Side effects: never while testing

- **Email.** Find what sends mail before running anything: grep
  `nodemailer|smtp|sendMail|MailRelay|Mailer`, then trace which command
  reaches it (teardowns, post-hooks, "report" scripts). Run around it, e.g.
  `--no-deps` for Playwright teardowns, `--list`, or a render-only path. If
  there's no way around it, ask first.
- **Live systems.** No real orders, submissions, form posts, or production
  writes. Respect existing guards, and never weaken them to make a test pass.
- **No approval asks for site fixes and test runs.** Fixing and running the
  suites against the sites under test (guard on, `--no-deps`) goes ahead
  without a "go?": just never submit. Jira posts, emails, commits/pushes and
  scheduled or live-copy changes still go to the owner (case
  directive-no-approval-asks-just-never-submit).

## Testing next to a live copy

When a service is already running (the QA Office on 4321, a scheduled
monitor, a server he has open):

- **Test on a separate instance:** its own port, its own log file and, for
  a chat, a scratch working folder. Never drive the copy he has open
  through its API: his tab receives what you send (case
  `live-chat-test-leaked-into-his-tab`).
- **Only the live one can prove it?** Tell him first and wait for his go.
- **A test copy fails:** rule out what it shares with the live one (log
  file, port, lock, browser profile) before blaming the new piece. Run the
  bare command once to see its own error (case
  `launcher-test-blamed-wrong-cause`).
- **A deliberate failure** in a test (a denied write, an EPERM) is labelled
  as a test where he can see it.

## Where files go

Write only under user folders: the repos, Downloads, `%LOCALAPPDATA%`,
anything under `%USERPROFILE%`, the session scratchpad. Never write to
`C:\Windows`, `C:\Program Files` or `C:\ProgramData`, and never run Claude
Code elevated to get past an EPERM. If a task truly needs a fixed path
outside the profile, ask him for an `icacls` grant on that one folder
(case `directive-user-folders-only`).

## Copy, don't mutate

- Masters and templates (e.g. `TC.xlsx`) → copy first and edit the copy.
- Someone else's working setup or a handover ("papasa ko sa nag papaturo")
  → a fresh folder next to it, not edits in place.
- Excel files: check for a `~$<name>` lock before writing. If it's open,
  save as `-v2`. Read the file back from disk after saving.

## Delete and cleanup

- "Unused for a long time" = not imported, not referenced by config, scripts
  or schedulers, and untouched for weeks. Check all three before calling it dead.
- Generated output (reports, test-results, allure, caches) → delete. Except
  `reports/golden/`: pinned evidence that a golden set's answers rest on
  (qa analyst.md "Golden set"). Never clean it.
- Source, docs, evidence, one-off scripts → move to
  `<project> - archive <date>\`, especially with no git commits, where a
  delete is permanent. Tell him the path and that he can delete it later.
- Duplicates of a repo that exists elsewhere → delete, and say where the original is.
- **He names something to drop** (an account, repo, remote, folder): first
  look up what that name points to (`git remote -v`, the config that uses
  it) and remove only that one. A name can match more than he meant (case
  `over-retired-public-sync`).
- **Memory and case files** are archived to the scratchpad before they are
  deleted or retired, same as source.
- **A tool that deletes proves its root first** (repo top, branch, remote)
  and deletes only git-tracked paths. Never chain a destructive command
  after a `cd` that can fail. `Framework\.claude\skills\bug-investigator` is
  a junction into `~/.claude/skills`, which has no git: a delete there is
  permanent (cases `variant-tool-deleted-real-cases`,
  `sync-insertafter-duplicates-on-rename`).

## Commits

His repos often carry his own uncommitted work in progress next to yours.
Commit and push only when he said so, and commit only what you changed:

- **Before:** `git status --short` and note what was already modified or
  untracked before you started. That is his, not yours.
- **Stage by path**, file by file or folder by folder: `git add -- <paths>`.
  Never `git add -A`, `git add .` or `git commit -a`.
- **A file holding both his edits and yours:** don't commit it. Say which
  file and ask.
- **Check what's staged** with `git diff --cached --stat` and read the
  list before committing; it must match what you meant to ship.
- **Message:** what changed and why, what was verified (a run, a check),
  and what is still to verify. Write it to a **new, uniquely named** file
  outside the repo (the scratchpad) and use `git commit -F`. Read the file
  back, or `git log -1`, in its own step before pushing. Never chain writing
  the message, the commit and the push in one command: a stale message file
  gets committed (case `stale-commit-message-file`).
- **Push** only after the reviewer's verdict.
  No remote → say so; never add one on your own.

## Secrets

Passwords and tokens go in `.env`, and their key names go in `.env.example`
with no values. Never repeat a credential he pastes, not in a reply, a log,
a commit or a doc. Say "updated in `.env`".

## Report

What changed, the before/after check result, and anything you deliberately
didn't touch and why. If something failed or was skipped, say so plainly.
