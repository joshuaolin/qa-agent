const fs = require('fs');
const path = require('path');

class ActivityWatcher {
  static IGNORED_PREFIXES = ['~$', '.'];

  constructor({ roles = [], busyWithinMinutes = 15 }) {
    this.roles = roles;
    this.busyWithinMs = busyWithinMinutes * 60 * 1000;
  }

  static isIgnored(name) {
    return ActivityWatcher.IGNORED_PREFIXES.some((prefix) => name.startsWith(prefix));
  }

  static newer(a, b) {
    if (!a) {
      return b;
    }
    if (!b) {
      return a;
    }
    return b.at > a.at ? b : a;
  }

  newestUnder(dir, pattern, depth, dirPattern = null) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch (error) {
      return null;
    }
    let newest = null;
    for (const entry of entries) {
      if (ActivityWatcher.isIgnored(entry.name)) {
        continue;
      }
      const full = path.join(dir, entry.name);
      if (depth > 0 && entry.isDirectory()) {
        if (dirPattern && !dirPattern.test(entry.name)) {
          continue;
        }
        const inner = this.newestUnder(full, pattern, depth - 1);
        newest = ActivityWatcher.newer(newest, inner && { at: inner.at, name: `${entry.name}/${inner.name}` });
        continue;
      }
      if (pattern && !pattern.test(entry.name)) {
        continue;
      }
      try {
        newest = ActivityWatcher.newer(newest, { at: fs.statSync(full).mtimeMs, name: entry.name });
      } catch (error) {
        continue;
      }
    }
    return newest;
  }

  latestIn({ dir, match, depth = 0, dirMatch = null }) {
    return this.newestUnder(dir, match ? new RegExp(match, 'i') : null, depth, dirMatch ? new RegExp(dirMatch, 'i') : null);
  }

  latestFor(role) {
    return role.watch
      .map((spec) => this.latestIn(spec))
      .filter(Boolean)
      .sort((a, b) => b.at - a.at)[0] || null;
  }

  toDesk(role, now) {
    const latest = this.latestFor(role);
    const busy = Boolean(latest) && now - latest.at <= this.busyWithinMs;
    return {
      label: role.id,
      code: role.title || role.name,
      name: role.name,
      site: role.role,
      outfit: role.outfit,
      whenIdle: role.whenIdle || 'desk',
      alwaysTag: Boolean(role.alwaysTag),
      status: busy ? 'RUNNING' : 'IDLE',
      lastStatus: null,
      stepReached: latest ? latest.name : null,
      remarks: null,
      attempt: null,
      startedAt: latest ? new Date(latest.at).toISOString() : null,
      finishedAt: null
    };
  }

  desks(now = new Date()) {
    return this.roles.map((role) => this.toDesk(role, now.getTime()));
  }
}

module.exports = ActivityWatcher;
