const fs = require('fs');
const path = require('path');

class SchedulerPulse {
  static CYCLE_START = 'Cycle started.';
  static CYCLE_END_MARKERS = ['Cycle finished', 'MONITOR BROKEN', 'Next cycle:'];
  static TAIL_BYTES = 64 * 1024;

  constructor({ logDir, logPrefix = 'scheduler-', aliveWithinMinutes = 40, everyMinutes = 30, window = {} }) {
    this.logDir = logDir;
    this.logPrefix = logPrefix;
    this.aliveWithinMs = aliveWithinMinutes * 60 * 1000;
    this.everyMinutes = everyMinutes;
    this.fromMinutes = SchedulerPulse.minutesOf(window.from || '00:00');
    this.toMinutes = SchedulerPulse.minutesOf(window.to || '23:59');
  }

  static minutesOf(hhmm) {
    const [hours, minutes] = String(hhmm).split(':').map(Number);
    return hours * 60 + minutes;
  }

  inWindow(date) {
    const current = date.getHours() * 60 + date.getMinutes();
    return this.fromMinutes <= this.toMinutes
      ? current >= this.fromMinutes && current <= this.toMinutes
      : current >= this.fromMinutes || current <= this.toMinutes;
  }

  nextCycle(now) {
    const slot = new Date(now);
    slot.setSeconds(0, 0);
    for (let i = 0; i < 2 * 24 * 60; i++) {
      slot.setMinutes(slot.getMinutes() + 1);
      if (slot.getMinutes() % this.everyMinutes === 0 && this.inWindow(slot)) {
        return slot.toISOString();
      }
    }
    return null;
  }

  newestLog() {
    let names;
    try {
      names = fs.readdirSync(this.logDir);
    } catch (error) {
      return null;
    }
    const logs = names.filter((name) => name.startsWith(this.logPrefix) && name.endsWith('.log')).sort();
    if (logs.length === 0) {
      return null;
    }
    const file = path.join(this.logDir, logs[logs.length - 1]);
    try {
      return { file, modifiedAt: fs.statSync(file).mtime };
    } catch (error) {
      return null;
    }
  }

  tail(file) {
    let fd;
    try {
      fd = fs.openSync(file, 'r');
      const size = fs.fstatSync(fd).size;
      const length = Math.min(size, SchedulerPulse.TAIL_BYTES);
      const buffer = Buffer.alloc(length);
      fs.readSync(fd, buffer, 0, length, size - length);
      return buffer.toString('utf-8');
    } catch (error) {
      return '';
    } finally {
      if (fd !== undefined) {
        fs.closeSync(fd);
      }
    }
  }

  isCycling(text) {
    const start = text.lastIndexOf(SchedulerPulse.CYCLE_START);
    if (start < 0) {
      return false;
    }
    return SchedulerPulse.CYCLE_END_MARKERS.every((marker) => text.lastIndexOf(marker) < start);
  }

  read(now = new Date()) {
    const log = this.newestLog();
    if (!log) {
      return { state: 'offline', lastSeen: null, nextCycle: null };
    }
    const lastSeen = log.modifiedAt.toISOString();
    if (now - log.modifiedAt > this.aliveWithinMs) {
      return this.inWindow(now)
        ? { state: 'offline', lastSeen, nextCycle: null }
        : { state: 'offHours', lastSeen, nextCycle: this.nextCycle(now) };
    }
    if (this.isCycling(this.tail(log.file))) {
      return { state: 'working', lastSeen, nextCycle: null };
    }
    return {
      state: this.inWindow(now) ? 'waiting' : 'offHours',
      lastSeen,
      nextCycle: this.nextCycle(now)
    };
  }
}

module.exports = SchedulerPulse;
