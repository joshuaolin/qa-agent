# QA Office

A pixel office in the browser that shows scheduled test runs and agent roles
as people at desks. Every desk is one site or one role. The office only
**reads** the folders your checks already write, so it can't break anything.
It never writes, sends email or posts anywhere.

## Run the demo

```powershell
cd qa-office
npm run demo
npm start
```

Open http://localhost:4321. Stop it with Ctrl+C.
- Node 18 or newer, no npm dependencies, so there's no `npm install`.
- `npm run demo` writes fake runs to `qa-office/demo-data/` (git-ignored),
  always that folder, replacing what was there.
- The office follows your local clock and the hours in the config (Mon-Fri,
  about 07:30-18:00). At night or on a weekend you see a dark office with
  only the people who are still working.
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
| a room's `runsDir` | run folders named `YYYYMMDD_HHMMSS_<LABEL>_<PASS\|FAIL\|RUNNING>`, each with an optional `result.json` (`code`, `site`, `status`, `stepReached`, `remarks`, `attempt`, `finishedAt`) | your Playwright report folder |
| a room's `pulse.logDir` | the newest `scheduler-*.log`: `Cycle started.` means a cycle is running, `Cycle finished` or `Next cycle:` means it's done | your scheduler's log folder |
| a role's `watch` | file times only: the role is busy when a matching file changed in the last `busyWithinMinutes` | `.claude/projects` with `match: '\\.jsonl$', depth: 1` (a Claude session is active), `.claude/skills` with `match: '^SKILL\\.md$', depth: 1` (a skill changed) |

## What you see

- **Floor plan:** a hallway runs down the middle with rooms on both sides.
  `Layout` puts each room in the shorter wing and sizes it to its desks, so
  a new room is only a config entry. The Coffee Shop and the Game Room are
  at the end of the hallway, and the reception desk is by the entrance.
- **Run rooms** (`crew: 'perDesk'`): one checker per site. The desk screen is
  green on pass, red on fail, yellow while running, and gray when a run
  never finished. Checkers type while their site runs, stay at the desk on a
  fail, and take a break once it passes.
- **Role rooms** (`crew: 'roles'`): one person per role. A busy role types.
  An idle role reads at its desk part of the time (`whenIdle: 'desk'`) or
  walks the floor (`whenIdle: 'rounds'`).
- **Staff:** a barista and a receptionist, on duty during `staff.workday`.
  The receptionist greets people who arrive and says goodbye to people who
  leave.
- **Coffee Shop:** counter, barista, window bar, café tables for two, water
  cooler chats.
- **Game Room:** TV and console with a couch facing it, arcade cabinets (a
  cat sleeps on one), ping-pong, foosball, a board game and bean bags.
- **A day at the office:** people arrive at random times inside each room's
  `arriveBetween`. Once a site is done for the day, its checker takes a
  30-90 min break, then goes home now, waits for their batch, lingers, or
  stays until closing (randomized, fixed per day). Short English dialog
  plays wherever people are together.
- **Night:** after office hours the lights go down and only people still
  working stay. A login bot sleeps on its charging dock.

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

This registers a Task Scheduler task that runs `utilities/autostart.ps1` 30 s
after you log on, also after a shutdown. The script starts the server hidden
if nothing answers on its port, writes its output to `logs/office.log`, and
opens the page.

- `npm run autostart:now` runs it once.
- `npm run autostart:remove` removes the task.
- Options go after `--`, and remove needs the same `-TaskPath` you installed
  with:
  ```powershell
  npm run autostart:install -- -TaskPath '\my-folder\' -Port 4400 -NoBrowser
  npm run autostart:remove -- -TaskPath '\my-folder\'
  ```

## How it works

| File | Job |
| --- | --- |
| `main/RunFolderScanner.js` | Newest run folder per site and its `result.json`. A running site keeps the code of its previous run |
| `main/SchedulerPulse.js` | Reads the scheduler log tail: working, waiting, off hours, or offline (an old log inside the window) |
| `main/ActivityWatcher.js` | Role status from file times, optionally one or more folders deep |
| `main/WorkDay.js` | Office hours, arrival times, and when a site is done for the day |
| `main/OfficeServer.js` | Serves `public/` on 127.0.0.1 only and pushes a snapshot every `pushEveryMs` over server-sent events (`/events`). The raw snapshot is at `/state` |
| `public/office.js` | The canvas: layout, routing through doors, people, hangout spots, dialog, after-work plans, zoom |

The characters and furniture are drawn from text-grid sprites in code, so
there are no image assets to license.
