const RunFolderScanner = require('./RunFolderScanner');
const SchedulerPulse = require('./SchedulerPulse');
const ActivityWatcher = require('./ActivityWatcher');
const WorkDay = require('./WorkDay');

class OfficeState {
  constructor(config) {
    this.rooms = config.rooms.map((room) => ({
      room,
      source: room.roles ? new ActivityWatcher(room) : new RunFolderScanner(room),
      pulse: room.pulse ? new SchedulerPulse(room.pulse) : null,
      workday: room.workday ? new WorkDay(room.workday) : null
    }));
    this.staff = config.staff || null;
    this.staffDay = this.staff && this.staff.workday ? new WorkDay({ ...this.staff.workday, perDesk: false }) : null;
  }

  staffSnapshot(now) {
    if (!this.staff) {
      return null;
    }
    const day = this.staffDay ? this.staffDay.read([], now) : { open: true };
    return { open: day.open, opensAt: day.opensAt || null, members: this.staff.members || [] };
  }

  static dressed(room, desks) {
    if (room.roles) {
      return desks.map((desk) => ({ ...desk, tag: desk.name }));
    }
    return desks.map((desk) => ({
      ...desk,
      name: room.namePrefix ? `${room.namePrefix}${desk.code}` : desk.code,
      tag: desk.code,
      outfit: room.outfit || null
    }));
  }

  roomSnapshot({ room, source, pulse, workday }, now) {
    const dressed = OfficeState.dressed(room, source.desks(now));
    const desks = workday ? workday.markDesks(dressed, now) : dressed;
    const pulseState = pulse ? pulse.read(now) : null;
    return {
      workday: workday ? workday.read(desks, now) : null,
      id: room.id,
      title: room.title,
      crew: room.crew,
      cols: room.cols || null,
      accent: room.accent || null,
      style: room.style || null,
      botName: room.botName || null,
      desks,
      pulse: pulseState,
      busy: desks.some((desk) => desk.status === 'RUNNING') || (pulseState && pulseState.state === 'working') || false
    };
  }

  snapshot(now = new Date()) {
    return {
      generatedAt: now.toISOString(),
      staff: this.staffSnapshot(now),
      rooms: this.rooms.map((entry) => this.roomSnapshot(entry, now))
    };
  }
}

module.exports = OfficeState;
