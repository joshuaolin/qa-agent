> Use when: building or fixing anything that runs on a schedule on his Windows laptop (cron, timers, monitors, batches).

# Schedulers on Windows

## Task Scheduler triggers, Node runs one cycle

Since 2026-11-30 every bot runs from a Windows task, not a long-running
Node process. The task does the timing; Node runs one cycle and exits.
A long-running Node scheduler (`npm run schedule:<name>`) does not survive
a restart or an update reboot, and it died that way on 2026-11-27.

Target setup, live once `utilities\tasks-run-logged-off.ps1` (Framework repo,
his password) has run; check with `Get-ScheduledTask -TaskPath '\automation\'`:

| Task (`\automation\`) | Action | When |
| --- | --- | --- |
| LoginHealthMonitor | `node utilities\login-health-scheduler.js --once` in login-health-only | 08:00 every 30 min, last cycle 20:30 |
| LoginJiraComment | `node utilities\login-jira-scheduler.js --once` | 20:45 Mon-Fri |
| run-b2b-sanity-checks-am / -pm | `node utilities\b2b-scheduler.js --once --batch AM` / `NOON` | 08:30 / 11:30 |
| NetworkNotice | `wscript.exe utilities\hidden.vbs network-notice.ps1 <notice file>` (Interactive, no window) | no trigger; NetworkGuard starts it when a wait on the mail relay begins (VPN toast) |

Rules for every task:

- **Folder:** it lives in `\automation\` (`-TaskPath '\automation\'`), never
  the root. To move one: export the XML, register the copy, check that it
  exists and is enabled, then delete the original. If the delete fails,
  disable the original so nothing runs twice.
- **No window on his screen.** Background jobs use "Run whether user is
  logged on or not" (Password logon). A task that must stay in his session
  because it opens a browser or Explorer launches through
  `wscript.exe "<folder>\hidden.vbs" ...`: the VBS calls `WScript.Shell.Run`
  with window style 0 and waits, so the exit code reaches Task Scheduler.
  Inside a script, `Start-Process -WindowStyle Hidden` is fine (the window is
  created hidden); `powershell.exe -WindowStyle Hidden` as the task action
  still flashes. Use the wscript launcher rather than `conhost.exe --headless`:
  wscript has no console at all, and conhost headless is not proven on this
  laptop. Check with
  `Get-ScheduledTask`: LogonType Password, or Execute `wscript.exe`.
- **Settings:** WakeToRun, StartWhenAvailable (a missed slot runs as soon as
  the PC is on), MultipleInstances IgnoreNew, and an execution time limit.
  Exceptions, on purpose: LoginJiraComment has StartWhenAvailable **off**,
  because a late `--once` run posts for "today", whose report doesn't exist
  yet (the catch-up covers a missed hand-over). The two order batches have no
  WakeToRun yet; they run when the PC is on.
- **One scheduler per bot.** Never also start `npm run schedule:<name>` next
  to its task, because two schedulers double every cycle and every email.
- **Never widen a live window to test**, not `schedule.to` and not the task
  trigger. A 23:30 window on 2026-11-30 ran two late cycles that emailed the
  team. Test one cycle with the bot's own test switch (login health:
  `LOGIN_HEALTH_ONLY=<site>` plus `--no-deps`).
- **Login checks end at 20:30.** That is the last cycle, never later.
- **Survive a network drop.** A job that needs the network waits for the one
  service it needs (with a deadline before the next slot and a few minutes of
  grace), retries only on network errors, queues what it can't deliver and
  sends it later marked as late, and logs the outage. Settings the owner picks for
  "AM and NOON" go into both wrappers. B2B: `NetworkGuard` + `AlertOutbox`
  (tests/B2B/README.md "When the internet drops").
- **Re-registering needs his Windows password** for Password logon. He runs
  that script himself in admin PowerShell; never ask for the password in chat.

## A run that never started

Open that day's `reports\logs\` first (bug-investigator investigate.md rule
9): the log says why most skips happened. With no log, check the task before
the code:

```powershell
Get-ScheduledTask -TaskPath '\automation\' | Get-ScheduledTaskInfo | Select TaskName, LastRunTime, LastTaskResult, NextRunTime
```

- `0x8007052E` (or events 101/104 in TaskScheduler/Operational): the stored
  password is stale. He re-enters it on the task.
- `267011`: the task has never run yet.
- After a reboot or "no runs today", also check System event 1074 (who
  restarted the PC) and whether a Node process is alive:
  `Get-CimInstance Win32_Process -Filter "Name='node.exe'"`.
- On a laptop, before blaming the lid or sleep settings, read the System log
  for Kernel-Power 524, 42 and 107 and run `powercfg /batteryreport`. A
  critical-battery hibernate looks like "it slept", but no setting fixes it:
  only the charger does (case `login-jira-missed-battery-died`).

## The cycle code

The engine is still a scheduler class (`main/<Site>/<Name>Scheduler.js`);
`--once` calls its `tick()` and exits with the cycle's code, so Task
Scheduler's Last Result shows a failure.

- Don't fire from `node-cron` timers. node-cron 4 drops a slot when its timer
  fires a few seconds late. When a scheduler must poll, use `setInterval`
  every 15 s and run a due slot once, catching up a late slot and logging
  how late it was.
- Config shape: `atMinutes: [1, 30]` beats `everyMinutes: 30` when the
  minutes matter. Keep only one of them.
- One run at a time: skip a tick while the previous run is going. The B2B
  batches also take a lock file (`main/B2B/BatchLock.js`) so 08:30 and 11:30
  never overlap.
- Keep the laptop awake only while a cycle runs (`SetThreadExecutionState`
  from a helper process, released when the cycle ends).
- The time zone is the **laptop's local time** unless the config names one.
  Teammates in **IST** running the same folder fire on their own clock. Say so
  whenever a schedule is shared, and set `timezone` when it must be fixed.
- Always state the **next trigger time** after any change.

## Building a new bot (monitor, health check, report)

| Part | Where | Job |
| --- | --- | --- |
| Engine | `main/<Site>/<Name>Scheduler.js` | Reads `config.schedule`, skips outside the window or while a run is going, keeps the laptop awake during a cycle, logs to `reports/<Name>/scheduler-<date>.log` |
| Config | `resources/<Site>/<name>.js` | `schedule: { from: 'HH:MM', to: 'HH:MM', atMinutes: [...] }` plus what the bot checks |
| Entry | `utilities/<name>-scheduler.js` | `--once` runs one cycle and exits with its code; this is what the task calls |
| One cycle | npm script `test:<name>` | Runs once, for manual checks |
| Task | `\automation\<Name>` | The trigger, with the settings above |

- A flag meant for an npm script is read from argv **or**
  `process.env.npm_config_<flag>`, because npm swallows unknown flags placed
  before `--`. The hand-over shows each flag in the exact form he will type.
- Never hardcode the sender address. Sender and recipients come from `.env`
  keys named after the bot (`<NAME>_SENDER`, `<NAME>_RECIPIENTS`), listed
  blank in `.env.example`.

Before writing it, **always ask** (one message, all parts):
- the time range (`from`–`to`, and which days if not daily);
- the interval in minutes (or the exact minutes);
- if it sends mail: whose account sends it. Never reuse an address from
  another bot's config, and never guess one.

Hand-over, every time:

```
Folder:      <repo root>
Install:     npm ci   (and npx playwright install if it uses Playwright)
Run once:    npm run test:<name>
Task:        \automation\<Name>, <from>-<to> every <n> min, laptop local time
Sender:      <address>, from .env <NAME>_SENDER, not in code
Next run:    <HH:MM>
Logs:        reports\<Name>\scheduler-<yyyymmdd>.log
Change it:   resources\<Site>\<name>.js → schedule, and the task trigger
```

## It must run whatever state the laptop is in

"dapat mag run parin kahit naka sleep / naka lid close / Win+L". WakeToRun
plus wake timers cover sleep. After a Windows update these power settings
can revert, so re-check them when he reports "di nagana nung idle":

```powershell
powercfg /change standby-timeout-ac 0
powercfg /change hibernate-timeout-ac 0
powercfg /setacvalueindex SCHEME_CURRENT SUB_BUTTONS LIDACTION 0
powercfg /setactive SCHEME_CURRENT
powercfg /requests
```

Win+L (lock) does not stop a task. Sleep with wake timers off and a full
shutdown do.

## Delayed or duplicate emails

- A run fires on time but the email lands ~20 min late: check the relay or
  VPN path and the message `Received:` headers before touching the
  scheduler.
- A double send: two schedulers (a task plus a `schedule:` process), or a
  retry that re-sends after a timeout that actually succeeded. Check
  processes first.
