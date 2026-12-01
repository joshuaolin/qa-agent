const fs = require('fs');
const path = require('path');

class RunFolderScanner {
  static PATTERN = /^(\d{8})_(\d{6})_(.+)_(PASS|FAIL|RUNNING)$/;
  static BOM = String.fromCharCode(0xfeff);
  static DAY_MS = 24 * 60 * 60 * 1000;

  constructor({ runsDir, recentDays = 7, staleRunningMinutes = 30 }) {
    this.runsDir = runsDir;
    this.recentDays = recentDays;
    this.staleRunningMs = staleRunningMinutes * 60 * 1000;
  }

  static startedAt(day, time) {
    return new Date(
      Number(day.slice(0, 4)), Number(day.slice(4, 6)) - 1, Number(day.slice(6, 8)),
      Number(time.slice(0, 2)), Number(time.slice(2, 4)), Number(time.slice(4, 6))
    );
  }

  static parse(name) {
    const match = RunFolderScanner.PATTERN.exec(name);
    if (!match) {
      return null;
    }
    const [, day, time, label, folderStatus] = match;
    return { name, label, folderStatus, startedAt: RunFolderScanner.startedAt(day, time) };
  }

  listRecent(now) {
    let entries;
    try {
      entries = fs.readdirSync(this.runsDir, { withFileTypes: true });
    } catch (error) {
      return [];
    }
    const since = now.getTime() - this.recentDays * RunFolderScanner.DAY_MS;
    return entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => RunFolderScanner.parse(entry.name))
      .filter((folder) => folder && folder.startedAt.getTime() >= since);
  }

  readResult(name) {
    try {
      const text = fs.readFileSync(path.join(this.runsDir, name, 'result.json'), 'utf-8');
      return JSON.parse(text.startsWith(RunFolderScanner.BOM) ? text.slice(1) : text);
    } catch (error) {
      return null;
    }
  }

  statusOf(folder, result, now) {
    if (result && result.status) {
      return String(result.status).toUpperCase();
    }
    if (folder.folderStatus !== 'RUNNING') {
      return folder.folderStatus;
    }
    return now - folder.startedAt <= this.staleRunningMs ? 'RUNNING' : 'STALE';
  }

  static dayOf(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  static history(runs) {
    const byDay = new Map();
    for (const run of runs) {
      const day = RunFolderScanner.dayOf(run.startedAt);
      if (!byDay.has(day) && run.folderStatus !== 'RUNNING') {
        byDay.set(day, run.folderStatus);
      }
    }
    return [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([day, status]) => ({ day, status }));
  }

  evidenceOf(name) {
    const folder = path.join(this.runsDir, name);
    try {
      const failure = fs.readdirSync(folder).find((file) => /^FAILURE.*\.png$/i.test(file));
      return failure ? path.join(folder, failure) : null;
    } catch (error) {
      return null;
    }
  }

  toDesk(runs, now) {
    const newest = runs[0];
    const result = this.readResult(newest.name) || {};
    const previous = runs.slice(1).find((run) => run.folderStatus !== 'RUNNING');
    const identity = result.code ? result : (previous && this.readResult(previous.name)) || {};
    return {
      folder: path.join(this.runsDir, newest.name),
      evidence: this.evidenceOf(newest.name),
      history: RunFolderScanner.history(runs),
      label: newest.label,
      code: String(identity.code || newest.label.replace(/\d+$/, '')).toUpperCase(),
      site: identity.site || null,
      status: this.statusOf(newest, result.status ? result : null, now),
      lastStatus: previous ? previous.folderStatus : null,
      stepReached: result.stepReached || null,
      remarks: result.remarks || null,
      attempt: result.attempt || null,
      startedAt: newest.startedAt.toISOString(),
      finishedAt: result.finishedAt || null
    };
  }

  desks(now = new Date()) {
    const byLabel = new Map();
    const newestFirst = this.listRecent(now).sort((a, b) => b.name.localeCompare(a.name));
    for (const folder of newestFirst) {
      if (!byLabel.has(folder.label)) {
        byLabel.set(folder.label, []);
      }
      byLabel.get(folder.label).push(folder);
    }
    return [...byLabel.values()]
      .map((runs) => this.toDesk(runs, now))
      .sort((a, b) => a.label.localeCompare(b.label));
  }
}

module.exports = RunFolderScanner;
