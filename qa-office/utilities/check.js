const path = require('path');
const OfficeState = require('../main/OfficeState');

const configPath = path.resolve(process.env.QA_OFFICE_CONFIG || path.join(__dirname, '..', 'resources', 'office.js'));

class OfficeCheck {
  constructor(config) {
    this.state = new OfficeState(config);
  }

  run() {
    const snapshot = this.state.snapshot();
    for (const room of snapshot.rooms) {
      const pulse = room.pulse ? `  scheduler=${room.pulse.state} lastSeen=${room.pulse.lastSeen} next=${room.pulse.nextCycle}` : '';
      console.log(`\n${room.title}  busy=${room.busy}${pulse}`);
      for (const desk of room.desks) {
        console.log(`  ${desk.code.padEnd(6)} ${desk.label.padEnd(10)} ${desk.status.padEnd(8)} ${desk.startedAt}  ${desk.stepReached || ''}`);
      }
      if (room.desks.length === 0) {
        console.log('  (no run folders in the last days)');
      }
    }
  }
}

new OfficeCheck(require(configPath)).run();
