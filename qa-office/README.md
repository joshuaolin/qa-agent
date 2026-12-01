# QA Office

A pixel office in the browser that shows scheduled test runs and agent roles
as people at desks. Every desk is one site or one role.

- **The office view** only **reads** the folders your checks already write,
  so it can't break anything. It never writes, sends email or posts anywhere.
- **The chat panel** (off in the demo config) is different: it drives your
  local Claude Code CLI with your own login, so it can edit files and run
  commands like a Claude Code session, within what its permission mode
  allows. See "Chat with Claude in the browser" below.

## Run the demo

```powershell
cd qa-office
npm run demo
npm start
```

Open http://localhost:4321. Stop it with Ctrl+C.
- Node 18 or newer, no npm dependencies, so there's no `npm install`.
- `npm run demo` writes fake runs to `qa-office/demo-data/` (git-ignored),
  always that folder, replacing what was there: 7 days of history per site,
  one failure with a screenshot per run room, and role activity.
- The office follows your local clock and the hours in the config (Mon-Fri,
  about 07:30-18:00). At night or on a weekend you see a dark office with
  only the people who are still working, plus the night shift.
- Use another port with `$env:QA_OFFICE_PORT = '4400'; npm start`.

Check the data without the browser:

```powershell
npm run check
```

## Point it at your own runs

Edit `resources/office.js`, or keep your own config outside the repo:

```powershell
$env:QA_OFFICE_CONFIG = 'C:\path\to\my-office.js'; npm start
```

The demo config reads everything from `demo-data/`. To use real data, point
these entries at your folders:

| Config entry | Reads | Example |
| --- | --- | --- |
| a room's `runsDir` | run folders named `YYYYMMDD_HHMMSS_<LABEL>_<PASS\|FAIL\|RUNNING>`, each with an optional `result.json` (`code`, `site`, `status`, `stepReached`, `remarks`, `attempt`, `finishedAt`) and an optional `FAILURE*.png` | your Playwright report folder |
| a room's `pulse.logDir` | the newest `scheduler-*.log`: `Cycle started.` means a cycle is running, `Cycle finished` or `Next cycle:` means it's done | your scheduler's log folder |
| a role's `watch` | file times only: the role is busy when a matching file changed in the last `busyWithinMinutes`. `depth` looks folders down, `dirMatch` keeps only matching subfolders | `.claude/projects` with `match: '\\.jsonl$', depth: 1` (a Claude session is active), `.claude/skills` with `match: '^SKILL\\.md$', depth: 1` (a skill changed) |

## What you see

- **Floor plan:** a hallway with rooms on both sides. `Layout` sizes each
  room to its desks and picks a vertical or horizontal plan for your screen
  shape, so a new room is only a config entry. The Coffee Area and the
  Gaming Room are at the end of the hallway, and the reception desk is by
  the entrance.
- **Run rooms** (`crew: 'perDesk'`): one checker per site. The desk screen is
  green on pass, red on fail, yellow while running, and gray when a run
  never finished. Checkers type while their site runs and stay at the desk
  on a fail. A run that takes seconds is easy to miss, so checkers stay at
  their desks for the whole cycle and for `deskAfterRunMinutes` after it.
  The **LOGIN BOT** (`botName`) works next to them and sleeps on its
  charging dock at night.
- **Role rooms** (`crew: 'roles'`): one person per role. The desk label shows
  the role (`title`); the line under it shows the person's name and the time
  of the last change ("CODY · 10:25"). A busy role types. An idle role reads
  at its desk part of the time (`whenIdle: 'desk'`) or walks the floor
  (`whenIdle: 'rounds'`).
- **Staff in shifts:** 3 baristas, 3 receptionists and 3 janitors, one per
  shift (06:00-14:00, 14:00-22:00, 22:00-06:00). A member with a `shift`
  (`from`, `to`, `days`, overnight allowed) works that shift; one without
  follows `staff.workday`. At a shift change the next person comes in and
  the one before goes home. Janitors mop their way through every room
  ("WET FLOOR!"); the receptionist greets people who arrive and says goodbye
  to people who leave.
- **Coffee Area:** counter, barista, window bar, café tables, water cooler
  chats. **Gaming Room:** TV and console, arcade cabinets (a cat sleeps on
  one), ping-pong, foosball, a board game and bean bags.
- **A day at the office:** people arrive at random times inside each room's
  `arriveBetween`. Once a site is done for the day, its checker takes a
  break, then goes home, waits for their batch, lingers, or stays until
  closing (randomized, fixed per day). Short English dialog plays wherever
  people are together.

### Failures, alerts and history

- **Ask Claude:** click a FAIL (or STALE, no result) desk. The chat opens
  with a ready question: site, step reached, attempt, remarks and run
  folder. Edit it if you like, then press Enter. Needs the chat on.
- **Evidence:** shift+click any run desk to open its failure screenshot in
  Explorer, or its run folder when there's no screenshot. The server only
  opens a path that the current snapshot lists for that desk.
- **Alerts:** a new FAIL beeps. When the tab is in the background, it also
  shows a desktop notification (allow it once when the browser asks). The
  chat also alerts when Claude finishes or asks you something while the
  panel is closed.
- **History:** hover a desk for the last 7 days, one mark per day with that
  day's final status.

## Chat with Claude in the browser

Turn it on in `resources/office.js`:

```js
chat: { enabled: true, cwd: '<your repo>', addDirs: [], permissionMode: 'manual', userName: 'YOU' }
```

`manual` (the default) asks you before every tool that edits files or runs
commands. `auto` lets Claude Code's classifier decide and asks far less: only
switch to it on purpose, in a repo you trust.

- It runs the Claude Code CLI that ships with the VS Code extension
  (`~/.vscode/extensions/anthropic.claude-code-*`), or `cliPath` if you set
  it, with your own Claude login. It starts in `cwd`, so that repo's skills,
  memory, hooks and settings load. Optional: `model`, `idleMinutes` (30).
- **One live session** (`--input-format stream-json`):
  - **Send while it works:** a message sent during a task is added to that
    task.
  - **Approve or deny:** when the permission mode would ask you, an
    "Allow <tool>?" card shows above the box.
  - **Questions:** when Claude asks with options, they show as buttons plus
    an "Other…" field.
  - The process stays up between messages and closes after `idleMinutes`;
    your next message resumes it.
- **Screenshots:** paste them into the box (Ctrl+V) or drop them on the
  panel. Up to 6 images, 5 MB each (png, jpg, gif, webp).
- **While it works,** a line shows "✶ Cooking… 12s · Read file.js" with a
  rotating verb, the time so far and the current step. **Stop** interrupts
  the current task.
- **history** lists your recent Claude chats for that repo with their first
  message; open one and your next message continues it. **new** starts a
  fresh chat.
- **Safety:**
  - The server only listens on 127.0.0.1 and answers only a `localhost`
    Host, so DNS-rebinding pages get 403.
  - Every `/chat` call also needs the random token that the server puts in
    the page at start, and a request with any other Origin is refused, so
    another website can't send prompts. After a server restart the page
    fetches the new token by itself.
  - A session id is used only if it is a UUID, so a browser can't pass
    extra CLI flags.
  - One chat process at a time. A stopped or crashed server kills it.

### Talk to it

- **talk:** tap it and speak; the message sends 3 s after you stop talking,
  or tap again to send sooner. The browser asks for the microphone once.
- **FIL / EN:** the language the speech typing listens for (`fil-PH` or
  `en-PH`); switching mid-sentence restarts listening and keeps your words.
- **read aloud:** reads each finished reply aloud. It skips code blocks,
  tables, links, file paths and emoji, and stops when you talk or send.
- **voice:** cycles through the installed voices and plays a sample. Edge
  adds natural "Online" voices; Windows alone has only the desktop ones.
- **wake:** keeps the microphone open for the wake phrase
  (`chat.wakePhrase`, default "hey claude"). Say it, wait for the chime, then
  speak. The wake phrase is recognised **offline** by a small speech model,
  so nothing before it leaves your PC. Install the engine and model once
  (about 47 MB, not in git; the installer checks each file's sha256):

  ```bash
  cd qa-office
  npm run wake:install
  ```

- A meter under the status line shows the microphone level and which device
  is in use, and the status line shows what the wake model heard, so a quiet
  or wrong mic is easy to spot.
- Only one dashboard tab listens and speaks: the one you focused last.
- Speech typing (talk, and after the chime) and the natural voices use the
  browser's online speech service (Microsoft's in Edge, Google's in Chrome).

## View and zoom

- **Fit** (default) scales the whole office to the window, so the page
  never scrolls. **Wide** uses the full width.
- Click a status card or a room to zoom in. Click again or press Esc to go
  back.
- `names:` cycles between name tags on staff and the bot (`auto`), all tags,
  and none.
- `?hour=21` previews the lighting at another hour.

## Start it when you log on (Windows)

```powershell
npm run autostart:install
```

This registers two Task Scheduler tasks in the folder `\automation\`:

- **QA Office** runs `wscript.exe //B //Nologo utilities\hidden.vbs -Port 4321`
  30 s after you log on, also after a shutdown. `hidden.vbs` runs
  `utilities\autostart.ps1` with no window and hands its exit code back to
  the task. The script starts the server hidden if nothing answers on its
  port, writes its output to `logs/office.log`, and opens the page.
- **QA Office watchdog** runs the same with `-NoBrowser` every 10 min and
  starts the server again if it stopped.

Neither task opens a window. A `powershell -WindowStyle Hidden` task action
still flashes a console, so it isn't used.

- `npm run autostart:now` runs it once.
- `npm run autostart:remove` removes both tasks.
- Options go after `--`, and remove needs the same `-TaskPath` you installed
  with:
  ```powershell
  npm run autostart:install -- -TaskPath '\my-folder\' -Port 4400 -NoBrowser
  npm run autostart:remove -- -TaskPath '\my-folder\'
  ```

## How it works

| File | Job |
| --- | --- |
| `main/RunFolderScanner.js` | Newest run folder per site, its `result.json`, its `FAILURE*.png` and the final status of each of the last days. A running site keeps the code of its previous run |
| `main/SchedulerPulse.js` | Reads the scheduler log tail: working, waiting, off hours, or offline (an old log inside the window) |
| `main/ActivityWatcher.js` | Role status from file times, optionally one or more folders deep |
| `main/WorkDay.js` | Office hours, arrival times, and when a site is done for the day |
| `main/OfficeState.js` | Builds the snapshot: rooms, desks, and which staff are on shift |
| `main/OfficeServer.js` | Serves `public/` on 127.0.0.1 only and pushes a snapshot every `pushEveryMs` over server-sent events (`/events`). The raw snapshot is at `/state`. Also the `/chat` routes and `/office/open` |
| `main/ChatBridge.js` | Keeps one Claude Code CLI process per chat and turns its stream into chat events, permission cards and question cards |
| `main/ChatHistory.js` | Lists past sessions and reads a transcript for the history menu |
| `main/OfficeClock.js` | A preview clock for `?at=HH:MM&speed=N` |
| `public/office.js` | The canvas: layout, routing through doors, people, hangout spots, dialog, after-work plans, zoom, alerts |
| `public/chat.js` | The chat panel |

The characters and furniture are drawn from text-grid sprites in code, so
there are no image assets to license.
