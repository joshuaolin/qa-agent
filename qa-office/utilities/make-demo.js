const fs = require('fs');
const path = require('path');

const CONFIG = {
  root: path.join(__dirname, '..', 'demo-data'),
  login: [['NORTH', 'PASS'], ['SOUTH', 'PASS'], ['EAST', 'FAIL'], ['WEST', 'RUNNING']],
  orders: [
    ['ALPHA', 'PASS'], ['BRAVO', 'PASS'], ['CHARLIE', 'FAIL'], ['DELTA', 'PASS'], ['ECHO', 'RUNNING'],
    ['FOXTROT', 'PASS'], ['GOLF', 'PASS'], ['HOTEL', 'PASS'], ['INDIA', 'PASS'], ['JULIET', 'RUNNING']
  ],
  busyRoles: ['dev', 'bugs', 'chief'],
  quietRoles: ['tc', 'review', 'analyst', 'auto', 'visual', 'hr'],
  steps: { login: 'portal_rendered', orders: 'order_confirmation_reached', failed: 'credentials_submitted' },
  historyDays: 6,
  failedOnDay: { CHARLIE: 3, EAST: 5 }
};

const TINY_PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==', 'base64');

class DemoData {
  constructor(config) {
    this.config = config;
  }

  static stamp(date) {
    const pad = (value) => String(value).padStart(2, '0');
    return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
  }

  static minutesAgo(minutes) {
    return new Date(Date.now() - minutes * 60000);
  }

  folder(room, code, status, startedAt, finishedAt) {
    const dir = path.join(this.config.root, room, `${DemoData.stamp(startedAt)}_${code}001_${status}`);
    fs.mkdirSync(dir, { recursive: true });
    if (status === 'RUNNING') {
      return;
    }
    const failed = status === 'FAIL';
    const result = {
      code: code.toLowerCase(),
      site: `${code[0]}${code.slice(1).toLowerCase()} demo site`,
      status,
      stepReached: failed ? this.config.steps.failed : this.config.steps[room],
      remarks: failed ? 'Failed at "credentials_submitted": locator.click: Timeout 20000ms exceeded.' : '',
      attempt: failed ? 3 : 1,
      finishedAt: finishedAt.toISOString()
    };
    fs.writeFileSync(path.join(dir, 'result.json'), JSON.stringify(result, null, 2));
    if (failed) {
      fs.writeFileSync(path.join(dir, `FAILURE_${code}001.png`), TINY_PNG);
    }
  }

  room(room, sites) {
    sites.forEach(([code, status], index) => {
      for (let day = this.config.historyDays; day >= 1; day -= 1) {
        const dayStatus = this.config.failedOnDay[code] === day ? 'FAIL' : 'PASS';
        this.folder(room, code, dayStatus, DemoData.minutesAgo(day * 24 * 60 + index), DemoData.minutesAgo(day * 24 * 60 + index - 2));
      }
      const started = DemoData.minutesAgo(status === 'RUNNING' ? 1 : 20 + index);
      this.folder(room, code, status, started, new Date(started.getTime() + 90000));
    });
  }

  schedulerLog() {
    const day = DemoData.stamp(new Date()).slice(0, 8);
    const at = (minutes) => DemoData.minutesAgo(minutes).toISOString();
    const lines = [`[${at(31)}] Cycle started.`, `[${at(30)}] Cycle finished, monitor healthy (exit 0).`, `[${at(1)}] Cycle started.`];
    fs.writeFileSync(path.join(this.config.root, 'login', `scheduler-${day}.log`), `${lines.join('\n')}\n`);
  }

  role(id, minutesAgo) {
    const dir = path.join(this.config.root, 'roles', id);
    const nested = id === 'hr' ? path.join(dir, 'demo-skill') : dir;
    fs.mkdirSync(nested, { recursive: true });
    const file = path.join(nested, id === 'hr' ? 'SKILL.md' : `${id}-notes.md`);
    fs.writeFileSync(file, `${id} demo activity\n`);
    const when = DemoData.minutesAgo(minutesAgo);
    fs.utimesSync(file, when, when);
  }

  run() {
    fs.rmSync(this.config.root, { recursive: true, force: true });
    this.room('login', this.config.login);
    this.room('orders', this.config.orders);
    this.schedulerLog();
    this.config.busyRoles.forEach((id, index) => this.role(id, 2 + index));
    this.config.quietRoles.forEach((id, index) => this.role(id, 120 + index * 60));
    console.log(`Demo data written to ${this.config.root}. Run "npm start" and open http://localhost:4321.`);
  }
}

new DemoData(CONFIG).run();
