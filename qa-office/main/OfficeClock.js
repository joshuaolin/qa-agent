class OfficeClock {
  static MAX_SPEED = 120;
  static MAX_SHIFT_MS = 8 * 24 * 60 * 60 * 1000;

  constructor({ simStart = null, anchor = null, speed = 1 } = {}) {
    this.simStart = simStart;
    this.anchor = anchor;
    this.speed = speed;
  }

  static real() {
    return new OfficeClock();
  }

  static speedOf(value) {
    const speed = Number(value || 1);
    return Number.isFinite(speed) && speed > 0 ? Math.min(speed, OfficeClock.MAX_SPEED) : 1;
  }

  static todayAt(hhmm, base = new Date()) {
    const match = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ''));
    if (!match || Number(match[1]) > 23 || Number(match[2]) > 59) {
      return null;
    }
    const moment = new Date(base);
    moment.setHours(Number(match[1]), Number(match[2]), 0, 0);
    return moment.getTime();
  }

  static fromQuery(params) {
    const wall = Date.now();
    const speed = OfficeClock.speedOf(params.get('speed'));
    let simStart = Number(params.get('simStart'));
    let anchor = Number(params.get('anchor'));
    if (!params.get('simStart') && params.get('at')) {
      simStart = OfficeClock.todayAt(params.get('at'));
      anchor = wall;
    }
    const valid = Number.isFinite(simStart) && Number.isFinite(anchor) && simStart > 0 && anchor > 0
      && Math.abs(simStart - wall) < OfficeClock.MAX_SHIFT_MS && Math.abs(anchor - wall) < OfficeClock.MAX_SHIFT_MS;
    return valid ? new OfficeClock({ simStart, anchor, speed }) : OfficeClock.real();
  }

  get simulated() {
    return this.simStart !== null;
  }

  now() {
    if (!this.simulated) {
      return new Date();
    }
    return new Date(this.simStart + (Date.now() - this.anchor) * this.speed);
  }

  describe() {
    return this.simulated ? { simulated: true, speed: this.speed } : { simulated: false };
  }
}

module.exports = OfficeClock;
