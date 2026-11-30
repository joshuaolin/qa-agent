class WorkDay {
  constructor({ from = '08:00', homeAfter = '18:00', lastRunAfter = null, settleMinutes = 30, days = [1, 2, 3, 4, 5], perDesk = true, arriveBetween = null, shifts = [] } = {}) {
    this.arriveBetween = arriveBetween;
    this.shifts = shifts;
    this.from = WorkDay.minutesOf(from);
    this.homeAfter = WorkDay.minutesOf(homeAfter);
    this.lastRunAfter = lastRunAfter === null ? null : WorkDay.minutesOf(lastRunAfter);
    this.settleMs = settleMinutes * 60 * 1000;
    this.days = days;
    this.perDesk = perDesk;
  }

  static minutesOf(hhmm) {
    const [hours, minutes] = String(hhmm).split(':').map(Number);
    return hours * 60 + minutes;
  }

  static sameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  static at(now, minutes) {
    const moment = new Date(now);
    moment.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
    return moment;
  }

  opensAt(now) {
    const day = WorkDay.at(now, this.from);
    if (day <= now) {
      day.setDate(day.getDate() + 1);
    }
    for (let i = 0; i < 8 && !this.days.includes(day.getDay()); i++) {
      day.setDate(day.getDate() + 1);
    }
    return day.toISOString();
  }

  static finishedAt(desk) {
    return Date.parse(desk.finishedAt || desk.startedAt) || 0;
  }

  doneAt(desk, now) {
    if (!this.perDesk || !desk.startedAt || desk.status === 'RUNNING') {
      return null;
    }
    const started = new Date(desk.startedAt);
    if (!WorkDay.sameDay(started, now)) {
      return null;
    }
    if (this.lastRunAfter !== null && started < WorkDay.at(now, this.lastRunAfter)) {
      return null;
    }
    const settledAt = WorkDay.finishedAt(desk) + this.settleMs;
    return now.getTime() >= settledAt ? new Date(settledAt).toISOString() : null;
  }

  static hash(text) {
    let value = 7;
    for (const ch of text) {
      value = (value * 31 + ch.charCodeAt(0)) >>> 0;
    }
    return value;
  }

  arrivesAt(desk, now) {
    const shift = this.shifts.find((candidate) => candidate.codes.includes(desk.code));
    const window = shift ? shift.arriveBetween : this.arriveBetween;
    if (!window) {
      return null;
    }
    const [first, last] = window.map(WorkDay.minutesOf);
    const dayKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    const minutes = first + (WorkDay.hash(`${desk.label}:${dayKey}`) % (last - first + 1));
    return WorkDay.at(now, minutes).toISOString();
  }

  markDesks(desks, now) {
    return desks.map((desk) => {
      const doneAt = this.doneAt(desk, now);
      return { ...desk, doneForToday: Boolean(doneAt), doneAt, arrivesAt: this.arrivesAt(desk, now) };
    });
  }

  read(desks, now = new Date()) {
    const minutes = now.getHours() * 60 + now.getMinutes();
    const workday = this.days.includes(now.getDay());
    const open = workday && minutes >= this.from && minutes < this.homeAfter;
    const done = open && this.perDesk && desks.length > 0 && desks.every((desk) => desk.doneForToday);
    let reason = 'working';
    if (!workday) {
      reason = 'weekend';
    } else if (minutes < this.from) {
      reason = 'early';
    } else if (!open) {
      reason = 'closed';
    } else if (done) {
      reason = 'done';
    }
    return {
      open,
      dayDone: !open || done,
      reason,
      opensAt: this.opensAt(now),
      closesAt: WorkDay.at(now, this.homeAfter).toISOString(),
      doneCount: desks.filter((desk) => desk.doneForToday).length
    };
  }
}

module.exports = WorkDay;
