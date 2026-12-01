const INK = '#2b2233';

const PALETTE = {
  backdrop: '#161a22',
  floorOffice: '#d9dce1',
  floorOfficeLine: 'rgba(40,48,64,0.05)',
  floorCafe: '#cda67a',
  floorCafeLine: 'rgba(90,55,25,0.08)',
  floorHall: '#c3c8d0',
  runner: '#454d5e',
  runnerEdge: '#5b6477',
  wallModern: '#f0f1f4',
  wallShade: '#e2e5ea',
  wallBase: '#9aa1ad',
  wallCafeModern: '#2f4b42',
  sign: '#262b36',
  edge: '#2a2f3a',
  deskTop: '#eceff3',
  deskTopHi: '#ffffff',
  deskFront: '#c3c9d2',
  deskLeg: '#5b6372',
  monitor: INK,
  monitorHi: '#4a3f57',
  stand: '#6c6478',
  keyboard: '#e6e1ea',
  keys: '#b9b1c4',
  chair: '#363d4d',
  chairHi: '#4f5870',
  counterTop: '#efe2cf',
  counterFront: '#7a4e32',
  counterSeam: '#6a432a',
  machine: '#c0c6cf',
  machineDark: '#5a6270',
  couch: '#d9705a',
  couchHi: '#ec8a72',
  couchDark: '#a9503d',
  rug: '#7d5ba6',
  rugEdge: '#9b7cc4',
  pot: '#c46a3c',
  potDark: '#9a4f2a',
  leaf: '#4f9a5a',
  leafHi: '#6fc07a',
  whiteboard: '#fbfaf7',
  whiteboardFrame: '#a9a3b3',
  chalk: '#2f3a33',
  chalkFrame: '#8a5a38',
  chalkText: '#f2efe4',
  panel: '#3a3448',
  panelHi: '#544b66',
  neon: '#ff7ab6',
  label: '#f4efe6',
  labelBg: 'rgba(43,34,51,0.88)',
  muted: '#8a7f99',
  mug: '#f7f3ee',
  coffee: '#6b3f22',
  shadow: 'rgba(30,20,30,0.22)',
  skins: ['#f6d2a8', '#eab98a', '#d39a6a', '#a8714a', '#7a4f33'],
  hairs: ['#2c1b10', '#4b2e1c', '#161419', '#8a5326', '#d9a54a', '#5a3d6b'],
  shirts: ['#4c8bf5', '#e05d5d', '#45b37a', '#b46be0', '#f0a03c', '#3cbdd1', '#e36fa8', '#7c8a99', '#c9b037'],
  pants: ['#3a3f58', '#4a4550', '#2f4a6b', '#5b4636'],
  bot: '#c3d0e0',
  botDark: '#8796ad',
  botFace: '#26324a',
  botEye: '#6ff3ff',
  cat: '#e8964a',
  catDark: '#b86d2c'
};

const STATUS_COLOR = {
  PASS: '#3fb950',
  FAIL: '#f85149',
  RUNNING: '#e3b341',
  STALE: '#8b949e',
  IDLE: '#5b6b8c',
  NONE: '#6e7681'
};

const OUTFITS = {
  headset: { look: { shirt: '#2f9e8f' }, hat: 'headset', tag: '#2f9e8f' },
  bluecap: { look: { shirt: '#4c8bf5' }, hat: 'bluecap', tag: '#4c8bf5' },
  hoodie: { look: { shirt: '#4b5563', glasses: true }, hat: 'beanie', tag: '#45b37a' },
  cardigan: { look: { shirt: '#d9a13b', glasses: true, hair: '#7a4a21' }, hat: 'bun', tag: '#d9a13b' },
  detective: { look: { shirt: '#a07a4c', pants: '#4a4550' }, hat: 'fedora', tag: '#c08a50' },
  reviewer: { look: { shirt: '#3a3f58' }, hat: 'redcap', tag: '#e05d5d' },
  labcoat: { look: { shirt: '#eef1f4', glasses: true }, hat: null, tag: '#9fd6ff' },
  headphones: { look: { shirt: '#7c5cc4' }, hat: 'headphones', tag: '#ff7ab6' },
  beret: { look: { shirt: '#2b2233' }, hat: 'beret', tag: '#b46be0' },
  chief: { look: { shirt: '#2b3550', pants: '#22283a', glasses: false }, hat: 'tie', tag: '#e3b341' },
  ar: { look: { shirt: '#e8eef5', pants: '#3a3f58' }, hat: 'lanyard', tag: '#ff9f7a' },
  barista: { look: { shirt: '#f4efe6', pants: '#3a2e2a' }, hat: 'barista', tag: '#c08a50' },
  receptionist: { look: { shirt: '#7d5ba6', pants: '#2f2a3a' }, hat: 'receptionist', tag: '#9fd6ff' },
  janitor: { look: { shirt: '#5b7a99', pants: '#3a4152' }, hat: 'janitor', tag: '#e3b341' },
  robot: { look: {}, hat: null, tag: '#6ff3ff' }
};

const ROOM_ACCENT = '#8a94a6';

const P = 2;
const CHARACTER_SCALE = 3;
const WALK_SPEED = 110;
const BOT_STOP_MS = 1900;

const HANGOUT = {
  stayMs: [20000, 50000],
  wanderMs: [15000, 30000],
  wanderPauseMs: [2500, 6000],
  wanderWeight: 1.5,
  pairWeight: 4,
  wanderItems: [null, 'phone', 'stretch', null, 'mug'],
  pongMs: 1400,
  arriveGapMs: 900,
  maxSmallBubbles: 4
};

const AFTER_WORK = {
  modes: [['leaveNow', 0.25], ['buddies', 0.3], ['linger', 0.3], ['stay', 0.15]],
  coffeeBreakMs: [30 * 60000, 90 * 60000],
  leaveNowMs: [60000, 5 * 60000],
  batchGapMs: 25 * 60000,
  buddyWaitMs: [90000, 210000],
  gatherLeadMs: 75000,
  lingerMs: [60 * 60000, 180 * 60000],
  stayUntilCloseMs: [5 * 60000, 30 * 60000],
  tiredLeadMs: 30000,
  replyDelayMs: 900
};

const STAFF = {
  cleanStopMs: [10000, 22000],
  socialShare: 0.35
};

const ROLE_IDLE = {
  cycleMs: 50 * 60000,
  deskMs: 32 * 60000,
  roundStopMs: [15000, 30000]
};

const DIALOG = {
  lineMs: 2400,
  cooldownMs: [4000, 12000],
  chat: [
    ['ALL GREEN TODAY?', 'YEP, ALL PASSED', 'COFFEE TIME!'],
    ['ONE SITE WAS SLOW', 'TIMEOUT AGAIN?', 'PASSED ON RERUN'],
    ['LUNCH LATER?', 'AFTER 11:30', 'DEAL'],
    ['SAW THE REPORT?', 'THE EXCEL ONE?', 'YEP, SENT'],
    ['ANY NEW TICKETS?', 'JIRA IS QUIET', 'NICE'],
    ['WEEKEND PLANS?', 'SLEEP. A LOT', 'SAME']
  ],
  couch: [['THIS GAME IS FUN', 'MY TURN NEXT'], ['GOOD BOOK?', 'SO GOOD'], ['SO COMFY', 'NEVER LEAVING']],
  table: [
    ['HOW WAS THE WEEKEND?', 'WENT TO THE BEACH', 'NICE!'],
    ['SPRINT PLANNING TMRW?', 'YEP, 10 AM'],
    ['TRY THE FLAT WHITE', 'OKAY, NEXT ROUND'],
    ['DEMO WENT WELL', 'CLIENT LIKED IT?', 'THEY DID!'],
    ['ANY STANDUP NOTES?', 'ALL GREEN, NO BLOCKERS']
  ],
  console: [['GG!', 'ONE MORE ROUND'], ['NO WAY!', 'REMATCH!'], ['PASS THE CONTROLLER', 'AFTER THIS LEVEL']],
  foosball: [['GOAL!', 'NOT FAIR!'], ['SPIN IS ILLEGAL', 'SAYS WHO?'], ['BEST OF FIVE?', "YOU'RE ON"]],
  pong: [['ONE MORE!', 'YOU LOSE!'], ['NICE SHOT', 'LUCKY ONE'], ['POINT!', 'REMATCH!']],
  board: [['CHECK!', 'OH NO...'], ['YOUR MOVE', 'THINKING...']],
  counter: [['ONE LATTE PLS', 'COMING UP!'], ['BLACK COFFEE?', 'ON IT!'], ['EXTRA SHOT', 'YOU GOT IT']],
  buddies: [['DONE?', '{A} IS DONE', '{B} TOO', "LET'S GO HOME"], ['ALL SET?', 'WRAPPED UP', 'LEAVE TOGETHER?', 'SURE!']],
  tired: [['SO TIRED...', 'HEADING HOME'], ['YAWN...', 'CALLING IT A DAY']],
  overtime: [['WHY DID IT FAIL', 'CHECKING LOGS'], ['ONE MORE RERUN', 'PLEASE PASS...']],
  farewell: ['TAKE CARE!', 'SEE YOU!', 'BYE BYE!'],
  morningReply: ['MORNING!', 'HEY!', 'GOOD MORNING!'],
  welcome: { morning: 'GOOD MORNING!', later: 'WELCOME IN!' },
  seeYou: ['SEE YOU TOMORROW!', 'TAKE CARE!', 'GET HOME SAFE!'],
  cleaning: [['WET FLOOR!'], ['MIND THE BUCKET'], ['ALMOST DONE HERE'], ['SPOTLESS!']],
  rounds: [['HOW ARE WE DOING?'], ['LOOKING GOOD, TEAM'], ['ANY BLOCKERS?'], ['NICE WORK!']]
};

const NAME_MODES = ['auto', 'all', 'off'];
const VIEW_MODES = ['fit', 'wide'];
const VIEW = { floorPadding: 6, minHeight: 420, belowFloor: 76, maxScale: 2.4, switchGain: 1.04 };
const PIXEL_FONT = 'Silkscreen, "Cascadia Mono", Consolas, monospace';

const SPRITES = {
  personFront: [
    '...KKKKKK...',
    '..KHHHHHHK..',
    '.KHHHHHHHHK.',
    '.KHHSSSSHHK.',
    '.KHSSSSSSHK.',
    '.KSSESSESSK.',
    '.KSSSSSSSSK.',
    '..KSSSSSSK..',
    '..KKTTTTKK..',
    '.KTTTTTTTTK.',
    'KSTTTTTTTTSK',
    'KSKttttttKSK',
    '.K.KttttK.K.'
  ],
  glassesRow: '.KSGEGGEGSK.',
  legs: {
    stand: ['...KPPPPK...', '...KPKKPK...', '...KBKKBK...', '...KKKKKK...'],
    stepA: ['...KPPPPK...', '...KPKKPK...', '...KBKKKK...', '...KKK......'],
    stepB: ['...KPPPPK...', '...KPKKPK...', '...KKKKBK...', '......KKK...']
  },
  personBack: [
    '...KKKKKK...',
    '..KHHHHHHK..',
    '.KHHHHHHHHK.',
    '.KHHHHHHHHK.',
    '.KHHHHHHHHK.',
    '.KHHHHHHHHK.',
    '.KSHHHHHHSK.',
    '..KHHHHHHK..',
    '..KKSSSSKK..',
    '.KTTTTTTTTK.',
    'KTTTTTTTTTTK',
    'KTttttttttTK',
    'KTttttttttTK'
  ],
  robot: [
    '.....LL.....',
    '.....KK.....',
    '..KKKKKKKK..',
    '.KMMMMMMMMK.',
    '.KMDDDDDDMK.',
    '.KMDCDDCDMK.',
    '.KMDDDDDDMK.',
    '.KMMMMMMMMK.',
    '..KKKKKKKK..',
    '...KMMMMK...',
    '.KKMMMMMMKK.',
    'KMKMmLLmMKMK',
    'KK.KMMMMK.KK',
    '...KmmmmK...',
    '....KKKK....'
  ],
  cat: [
    '.K..K.......',
    'KOKKOK......',
    'KOOOOOKKKKK.',
    'KOdOdOOOOOOK',
    'KOOOOOOOOOOK',
    '.KOOOOOOOKOK',
    '..KKKKKKK.K.'
  ]
};

class Pixel {
  static cache = new Map();

  static sprite(key, rows, colors) {
    if (Pixel.cache.has(key)) {
      return Pixel.cache.get(key);
    }
    const canvas = document.createElement('canvas');
    canvas.width = rows[0].length;
    canvas.height = rows.length;
    const ctx = canvas.getContext('2d');
    rows.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (ch !== '.' && colors[ch]) {
          ctx.fillStyle = colors[ch];
          ctx.fillRect(x, y, 1, 1);
        }
      });
    });
    Pixel.cache.set(key, canvas);
    return canvas;
  }

  static shade(hex, factor) {
    const value = parseInt(hex.slice(1), 16);
    const channels = [value >> 16, (value >> 8) & 255, value & 255]
      .map((c) => Math.max(0, Math.min(255, Math.round(c * factor))));
    return `#${channels.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
  }

  static hash(text) {
    let value = 7;
    for (const ch of text) {
      value = (value * 31 + ch.charCodeAt(0)) >>> 0;
    }
    return value;
  }
}

class Clock {
  static MAX_SPEED = 120;

  static fromLocation() {
    const params = new URLSearchParams(window.location.search);
    const match = /^(\d{1,2}):(\d{2})$/.exec(params.get('at') || '');
    if (!match || Number(match[1]) > 23 || Number(match[2]) > 59) {
      return null;
    }
    const start = new Date();
    start.setHours(Number(match[1]), Number(match[2]), 0, 0);
    const speed = Number(params.get('speed') || 1);
    return {
      simStart: start.getTime(),
      anchor: Date.now(),
      speed: Number.isFinite(speed) && speed > 0 ? Math.min(speed, Clock.MAX_SPEED) : 1
    };
  }

  static sim = Clock.fromLocation();

  static nowMs() {
    const sim = Clock.sim;
    return sim ? sim.simStart + (Date.now() - sim.anchor) * sim.speed : Date.now();
  }

  static date() {
    return new Date(Clock.nowMs());
  }

  static query() {
    const sim = Clock.sim;
    return sim ? `?simStart=${sim.simStart}&anchor=${sim.anchor}&speed=${sim.speed}` : '';
  }

  static label() {
    const sim = Clock.sim;
    return sim ? ` · SIM ×${sim.speed}` : '';
  }

  static sameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  static short(iso) {
    if (!iso) {
      return '—';
    }
    const date = new Date(iso);
    const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    if (Clock.sameDay(date, Clock.date())) {
      return time;
    }
    return `${date.toLocaleDateString([], { weekday: 'short' })} ${time}`;
  }
}

class Sky {
  static forcedHour = (() => {
    const value = new URLSearchParams(window.location.search).get('hour');
    return value === null ? null : Number(value);
  })();

  static hour() {
    if (Sky.forcedHour !== null && !Number.isNaN(Sky.forcedHour)) {
      return Sky.forcedHour;
    }
    const now = Clock.date();
    return now.getHours() + now.getMinutes() / 60;
  }

  static now() {
    const h = Sky.hour();
    if (h < 5 || h >= 19.5) {
      return { top: '#0f1630', bottom: '#2a3766', night: 0.42, stars: true, moon: true };
    }
    if (h < 7) {
      return { top: '#3b3f74', bottom: '#f2a47a', night: 0.22, stars: false, sun: 0.85 };
    }
    if (h < 16.5) {
      return { top: '#5fb4f0', bottom: '#c4e8ff', night: 0, stars: false, sun: 0.3 };
    }
    if (h < 18.5) {
      return { top: '#f08a5d', bottom: '#ffd59e', night: 0.1, stars: false, sun: 0.75 };
    }
    return { top: '#2c2b5a', bottom: '#b05f7a', night: 0.3, stars: true, moon: false };
  }
}

class Look {
  static for(id, outfit = null) {
    const value = Pixel.hash(id);
    const base = {
      shirt: PALETTE.shirts[value % PALETTE.shirts.length],
      skin: PALETTE.skins[(value >>> 4) % PALETTE.skins.length],
      hair: PALETTE.hairs[(value >>> 8) % PALETTE.hairs.length],
      pants: PALETTE.pants[(value >>> 12) % PALETTE.pants.length],
      glasses: (value >>> 16) % 3 === 0,
      decor: (value >>> 20) % 4
    };
    const dress = OUTFITS[outfit];
    return dress ? { ...base, ...dress.look } : base;
  }

  static colors(look) {
    return {
      K: INK,
      H: look.hair,
      S: look.skin,
      E: INK,
      G: INK,
      T: look.shirt,
      t: Pixel.shade(look.shirt, 0.78),
      P: look.pants,
      B: '#3a2e2a'
    };
  }
}

class Layout {
  static DESK = { w: 84, h: 40, cellW: 118, cellH: 120, cols: 5 };
  static MARGIN = 20;
  static WALL = 72;
  static WALL_GAP = 6;
  static HALL_W = 104;
  static WALK_LINE = 0.62;
  static DOOR_H = 44;
  static DOOR_W = 44;
  static DOOR_FEET = 16;
  static ROOM_MIN_W = 460;
  static COFFEE_MIN_H = 470;
  static GAME_MIN_H = 400;
  static ORIENTATIONS = ['vertical', 'horizontal'];
  static ROW = { maxDeskRows: 2, aisle: 56, hallH: 150, walkLine: 0.8, coffeeW: 640, gameW: 640, socialMinH: 400, streetW: 48 };

  static sizeOf(room, orientation = 'vertical') {
    const { cellW, cellH } = Layout.DESK;
    const desks = room.desks.length || 2;
    const wanted = orientation === 'horizontal' ? Math.ceil(desks / Layout.ROW.maxDeskRows) : (room.cols || Layout.DESK.cols);
    const cols = Math.max(2, Math.min(wanted, desks));
    const rows = Math.max(1, Math.ceil(room.desks.length / cols));
    const aisle = orientation === 'horizontal' ? Layout.ROW.aisle : 0;
    return { cols, aisle, w: Math.max(Layout.ROOM_MIN_W, cols * cellW + 40) + aisle, h: Layout.WALL + rows * cellH + 8 };
  }

  static inside(point, box, pad = 0) {
    return point.x >= box.x - pad && point.x <= box.x + box.w + pad && point.y >= box.y - pad && point.y <= box.y + box.h + pad;
  }

  constructor(rooms, orientation = 'vertical') {
    this.orientation = Layout.ORIENTATIONS.includes(orientation) ? orientation : 'vertical';
    this.horizontal = this.orientation === 'horizontal';
    if (this.horizontal) {
      this.buildRows(rooms);
    } else {
      this.buildWings(rooms);
    }
    this.buildDoors();
    this.buildCoffeeShop();
    this.buildGameRoom();
    this.slotById = new Map(this.slots.map((slot) => [slot.id, slot]));
    this.buildStaffPosts();
    const botRoom = this.rooms.find((room) => room.botName);
    const dockIn = botRoom ? botRoom.box : this.game;
    this.dock = this.horizontal
      ? { x: dockIn.x + 40, y: dockIn.y + dockIn.h - 22 }
      : { x: dockIn.x + dockIn.w - 40, y: dockIn.y + dockIn.h - 22 };
    const hallMid = this.horizontal
      ? { x: Math.round(this.hall.x + this.hall.w / 2), y: this.hallY }
      : { x: this.hallX, y: Math.round(this.hall.y + this.hall.h / 2) };
    this.roundStops = [
      ...this.rooms.map((room) => ({ ...room.door.inside, roomId: room.id })),
      { ...this.coffee.lobby, roomId: 'coffee' },
      { ...this.game.lobby, roomId: 'game' },
      { ...hallMid, roomId: 'hall' }
    ];
  }

  finishRoom(room, box, side, sized) {
    const deskArea = { x: box.x, y: box.y, w: box.w - sized.aisle, h: box.h };
    const monitorSpot = { x: box.x + box.w - 44, y: box.y + Layout.WALL + 58 };
    return { ...room, side, box, monitorSpot, aisleX: sized.aisle ? box.x + box.w - Math.round(sized.aisle / 2) : null, deskSpots: this.placeDesks(room, deskArea, sized.cols) };
  }

  buildWings(rooms) {
    const margin = Layout.MARGIN;
    const gap = Layout.WALL_GAP;
    const sized = rooms.map((room) => ({ room, ...Layout.sizeOf(room, 'vertical') }));
    const columns = [[], []];
    const heights = [0, 0];
    for (const entry of sized) {
      const side = heights[0] <= heights[1] ? 0 : 1;
      columns[side].push(entry);
      heights[side] += entry.h + gap;
    }
    this.leftW = Math.max(Layout.ROOM_MIN_W, ...columns[0].map((entry) => entry.w));
    this.rightW = Math.max(Layout.ROOM_MIN_W, ...columns[1].map((entry) => entry.w));
    const leftX = margin;
    const hallX0 = leftX + this.leftW + gap;
    const rightX = hallX0 + Layout.HALL_W + gap;
    this.hallX = Math.round(hallX0 + Layout.HALL_W * Layout.WALK_LINE);
    const placed = new Map();
    const stack = (entries, x, w, side) => {
      let y = margin;
      for (const entry of entries) {
        placed.set(entry.room.id, { box: { x, y, w, h: entry.h }, side, entry });
        y += entry.h + gap;
      }
      return y;
    };
    const leftBottom = stack(columns[0], leftX, this.leftW, 'left');
    const rightBottom = stack(columns[1], rightX, this.rightW, 'right');
    this.buildingBottom = Math.max(leftBottom + Layout.COFFEE_MIN_H, rightBottom + Layout.GAME_MIN_H);
    this.buildingRight = rightX + this.rightW;
    this.coffee = { id: 'coffee', side: 'left', x: leftX, y: leftBottom, w: this.leftW, h: this.buildingBottom - leftBottom };
    this.game = { id: 'game', side: 'right', x: rightX, y: rightBottom, w: this.rightW, h: this.buildingBottom - rightBottom };
    this.hall = { x: hallX0, y: margin, w: Layout.HALL_W, h: this.buildingBottom - margin };
    this.width = this.buildingRight + margin;
    this.height = this.buildingBottom + 48;
    this.rooms = rooms.map((room) => {
      const { box, side, entry } = placed.get(room.id);
      return this.finishRoom(room, box, side, entry);
    });
  }

  buildRows(rooms) {
    const margin = Layout.MARGIN;
    const gap = Layout.WALL_GAP;
    const row = Layout.ROW;
    const sized = rooms.map((room) => ({ room, ...Layout.sizeOf(room, 'horizontal') }));
    const top = [];
    const bottom = [{ social: 'coffee', w: row.coffeeW }, { social: 'game', w: row.gameW }];
    const widthOf = (list) => list.reduce((sum, entry) => sum + entry.w + gap, 0);
    for (const entry of sized) {
      (widthOf(top) <= widthOf(bottom) ? top : bottom).push(entry);
    }
    const topH = Math.max(Layout.WALL + Layout.DESK.cellH + 8, ...top.map((entry) => entry.h));
    const bottomH = Math.max(row.socialMinH, ...bottom.filter((entry) => entry.room).map((entry) => entry.h));
    const inner = Math.max(widthOf(top), widthOf(bottom)) - gap;
    const hallY0 = margin + topH + gap;
    const bottomY = hallY0 + row.hallH + gap;
    this.buildingRight = margin + inner;
    this.buildingBottom = bottomY + bottomH;
    this.hall = { x: margin, y: hallY0, w: inner, h: row.hallH };
    this.hallY = Math.round(hallY0 + row.hallH * row.walkLine);
    this.hallX = null;
    this.width = this.buildingRight + row.streetW + margin;
    this.height = this.buildingBottom + margin;
    const placed = new Map();
    const lay = (list, y, h, side) => {
      let x = margin;
      list.forEach((entry, index) => {
        const last = index === list.length - 1;
        const w = last ? this.buildingRight - x : entry.w;
        const box = { x, y, w, h };
        if (entry.social) {
          this[entry.social] = { id: entry.social, side, ...box };
        } else {
          placed.set(entry.room.id, { box, side, entry });
        }
        x += entry.w + gap;
      });
    };
    lay(top, margin, topH, 'top');
    lay(bottom, bottomY, bottomH, 'bottom');
    this.rooms = rooms.map((room) => {
      const { box, side, entry } = placed.get(room.id);
      return this.finishRoom(room, box, side, entry);
    });
  }

  doorFor(id, box, side, at) {
    const feet = Layout.DOOR_FEET;
    const spot = Math.round(at);
    if (side === 'left') {
      return { id, axis: 'v', wallX: box.x + box.w, y: spot, swing: 1, inside: { x: box.x + box.w - 24, y: spot + feet }, outside: { x: this.hallX, y: spot + feet } };
    }
    if (side === 'right') {
      return { id, axis: 'v', wallX: box.x - Layout.WALL_GAP, y: spot, swing: -1, inside: { x: box.x + 24, y: spot + feet }, outside: { x: this.hallX, y: spot + feet } };
    }
    if (side === 'top') {
      return { id, axis: 'h', edge: 'front', wallY: box.y + box.h, x: spot, inside: { x: spot, y: box.y + box.h - 20 }, outside: { x: spot, y: this.hallY } };
    }
    return { id, axis: 'h', edge: 'back', wallY: box.y, box, x: spot, inside: { x: spot, y: box.y + Layout.WALL + 16 }, outside: { x: spot, y: this.hallY } };
  }

  buildDoors() {
    for (const room of this.rooms) {
      const along = room.side === 'left' || room.side === 'right'
        ? room.box.y + Layout.WALL + (room.box.h - Layout.WALL) / 2
        : room.aisleX;
      room.door = this.doorFor(room.id, room.box, room.side, along);
    }
    const socialDoorAt = {
      coffee: this.horizontal ? this.coffee.x + this.coffee.w - 44 : this.coffee.y + Layout.WALL + 84,
      game: this.horizontal ? this.game.x + 214 : this.game.y + Layout.WALL + 84
    };
    for (const area of [this.coffee, this.game]) {
      area.door = this.doorFor(area.id, area, area.side, socialDoorAt[area.id]);
      if (area.door.axis === 'v') {
        const step = area.side === 'left' ? -46 : 46;
        area.lobby = { x: area.door.inside.x + step, y: area.door.inside.y + 10 };
      } else {
        area.lobby = { x: area.door.inside.x, y: area.door.inside.y + 30 };
      }
    }
    this.entrance = this.horizontal
      ? { axis: 'v', x: this.buildingRight, y: this.hall.y, h: this.hall.h, inside: { x: this.buildingRight - 18, y: this.hallY }, outside: { x: this.buildingRight + 30, y: this.hallY } }
      : { axis: 'h', x: this.hall.x, w: this.hall.w, inside: { x: this.hallX, y: this.buildingBottom - 18 }, outside: { x: this.hallX, y: this.buildingBottom + 30 } };
    this.exitPoint = this.entrance.outside;
    this.doors = [...this.rooms.map((room) => room.door), this.coffee.door, this.game.door];
    this.areas = [
      ...this.rooms.map((room) => ({ id: room.id, box: room.box, door: room.door, lobby: null })),
      { id: 'coffee', box: this.coffee, door: this.coffee.door, lobby: this.coffee.lobby },
      { id: 'game', box: this.game, door: this.game.door, lobby: this.game.lobby }
    ];
  }

  buildCoffeeShop() {
    const { x: x0, y: y0, w } = this.coffee;
    const floorTop = y0 + Layout.WALL;
    const at = (x, y) => ({ x: Math.round(x), y: Math.round(y) });
    const oneRow = w >= 620;
    this.counterY = floorTop + 4;
    this.counter = { x: x0 + 16, y: this.counterY, w: 250 };
    this.windowBar = { x: x0 + 300, y: floorTop + 2, w: Math.min(150, w - 360), h: 10 };
    const tableRow1 = this.counterY + 150;
    const tableRow2 = tableRow1 + 120;
    const spots = oneRow
      ? [[x0 + 96, tableRow1], [x0 + 256, tableRow1 + 8], [x0 + 416, tableRow1]]
      : [[x0 + 96, tableRow1], [x0 + 256, tableRow1 + 8], [x0 + 176, tableRow2]];
    this.cafeTables = spots.map(([x, y], i) => ({ id: `table-${i + 1}`, x, y, w: 52, h: 26, left: x - 26, top: y - 13 }));
    this.cooler = { x: x0 + w - 44, y: tableRow1 - 10, w: 22, h: 44 };
    const barSeats = [0.3, 0.75].map((share, i) => ({
      id: `bar-${i + 1}`, kind: 'bar', group: 'bar', script: 'table', point: at(this.windowBar.x + this.windowBar.w * share, floorTop + 40), pose: 'sitBack', items: [null]
    }));
    const tableSeats = this.cafeTables.flatMap((table) => [
      { id: `${table.id}-a`, kind: 'table', group: table.id, script: 'table', point: at(table.x, table.top + 4), pose: 'sitFront', items: ['mug', 'laptop', 'phone', 'mug'], partner: `${table.id}-b` },
      { id: `${table.id}-b`, kind: 'table', group: table.id, script: 'table', point: at(table.x, table.top + table.h + 24), pose: 'sitBack', items: [null], partner: `${table.id}-a` }
    ]);
    this.coffeeSlots = [
      { id: 'counter-1', kind: 'counter', group: null, point: at(x0 + 80, this.counterY + 56), pose: 'standBack', items: [null] },
      { id: 'counter-2', kind: 'counter', group: null, point: at(x0 + 168, this.counterY + 56), pose: 'standBack', items: [null] },
      ...barSeats,
      ...tableSeats,
      { id: 'chat-1', kind: 'chat', group: 'chat', script: 'chat', point: at(this.cooler.x - 46, this.cooler.y + 56), pose: 'standFront', items: ['mug', 'phone', null], partner: 'chat-2' },
      { id: 'chat-2', kind: 'chat', group: 'chat', script: 'chat', point: at(this.cooler.x - 8, this.cooler.y + 74), pose: 'standFront', items: ['mug', null], partner: 'chat-1' },
      { id: 'chat-3', kind: 'chat', group: 'chat', script: 'chat', point: at(this.cooler.x - 70, this.cooler.y + 100), pose: 'standBack', items: [null], partner: 'chat-1' }
    ];
    const bottom = this.coffee.y + this.coffee.h;
    const wanderTop = Math.min((oneRow ? tableRow1 : tableRow2) + 60, bottom - 50);
    this.coffee.wander = { x: x0 + 40, y: wanderTop, w: w - 80, h: Math.max(20, bottom - 30 - wanderTop) };
  }

  buildGameRoom() {
    const { x: g0, y: gy, w } = this.game;
    const floorTop = gy + Layout.WALL;
    const cx = Math.round(g0 + w / 2);
    const at = (x, y) => ({ x: Math.round(x), y: Math.round(y) });
    this.tv = { x: cx - 64, y: gy + 8, w: 128, h: 54 };
    this.couch = { x: cx, y: floorTop + 112 };
    this.arcades = [{ x: g0 + 26, y: floorTop + 6, w: 30, h: 52 }, { x: g0 + 64, y: floorTop + 6, w: 30, h: 52 }];
    const row = floorTop + 206;
    this.pong = { x: g0 + 70, y: row, w: 80, h: 46 };
    this.foosball = { x: cx - 34, y: row + 4, w: 68, h: 36 };
    this.board = { x: g0 + w - 130, y: row + 6, w: 46, h: 26 };
    this.beanbags = [
      { x: g0 + w - 92, y: floorTop + 70, color: '#4c8bf5' },
      { x: g0 + w - 44, y: floorTop + 98, color: '#f0a03c' }
    ];
    const pongY = this.pong.y + this.pong.h + 2;
    const foosY = this.foosball.y + this.foosball.h + 2;
    this.gameSlots = [
      ...this.arcades.map((cabinet, i) => ({ id: `arcade-${i + 1}`, kind: 'arcade', group: null, point: at(cabinet.x + cabinet.w / 2, cabinet.y + cabinet.h + 18), pose: 'standBack', items: ['arcade'] })),
      ...[-40, 0, 40].map((dx, i) => ({ id: `console-${i + 1}`, kind: 'console', group: 'console', script: 'console', point: at(cx + dx, this.couch.y), pose: 'sitBack', items: [null], partner: i === 0 ? 'console-2' : 'console-1' })),
      { id: 'pong-1', kind: 'pong', group: 'pong', script: 'pong', minCast: 2, point: at(this.pong.x - 16, pongY), pose: 'standFront', items: ['paddle'], partner: 'pong-2', side: 1 },
      { id: 'pong-2', kind: 'pong', group: 'pong', script: 'pong', minCast: 2, point: at(this.pong.x + this.pong.w + 16, pongY), pose: 'standFront', items: ['paddle'], partner: 'pong-1', side: -1 },
      { id: 'foos-1', kind: 'foosball', group: 'foosball', script: 'foosball', minCast: 2, point: at(this.foosball.x - 14, foosY), pose: 'standFront', items: [null], partner: 'foos-2' },
      { id: 'foos-2', kind: 'foosball', group: 'foosball', script: 'foosball', minCast: 2, point: at(this.foosball.x + this.foosball.w + 14, foosY), pose: 'standFront', items: [null], partner: 'foos-1' },
      { id: 'board-top', kind: 'board', group: 'board', script: 'board', minCast: 2, point: at(this.board.x + this.board.w / 2, this.board.y + 6), pose: 'sitFront', items: ['cards'], partner: 'board-bottom' },
      { id: 'board-bottom', kind: 'board', group: 'board', script: 'board', minCast: 2, point: at(this.board.x + this.board.w / 2, this.board.y + this.board.h + 22), pose: 'sitBack', items: [null], partner: 'board-top' },
      ...this.beanbags.map((bag, i) => ({ id: `beanbag-${i + 1}`, kind: 'beanbag', group: 'beanbag', script: 'couch', point: at(bag.x, bag.y), pose: 'sitFront', items: ['handheld', 'book', 'phone'] }))
    ];
    this.slots = [...this.coffeeSlots, ...this.gameSlots];
    const bottom = this.game.y + this.game.h;
    const wanderTop = Math.min(row + 90, bottom - 40);
    this.game.wander = { x: g0 + 40, y: wanderTop, w: w - 80, h: Math.max(20, bottom - 26 - wanderTop) };
  }

  buildStaffPosts() {
    const { hall, counter, counterY, buildingBottom, buildingRight } = this;
    const counterRight = counter.x + counter.w + 4;
    const counterGap = counterRight + 22;
    this.reception = this.horizontal
      ? { x: buildingRight - 260, y: hall.y + 56, w: 40, h: 28 }
      : { x: hall.x + 4, y: buildingBottom - 132, w: 40, h: 28 };
    const desk = this.reception;
    this.posts = {
      barista: { x: counter.x + 160, y: counterY + 6 },
      reception: { x: desk.x + desk.w / 2, y: desk.y - 2 }
    };
    this.backstage = [
      {
        area: { x: this.coffee.x, y: this.coffee.y + Layout.WALL, w: counterRight - this.coffee.x, h: counterY + 12 - (this.coffee.y + Layout.WALL) },
        via: [{ x: counterGap, y: counterY + 6 }, { x: counterGap, y: counterY + 50 }]
      },
      {
        area: { x: desk.x - 4, y: desk.y - 34, w: desk.w + 18, h: 34 },
        via: [{ x: desk.x + desk.w + 22, y: desk.y - 2 }, { x: desk.x + desk.w + 22, y: desk.y + desk.h + 16 }]
      }
    ];
  }

  zoneOf(point) {
    return this.backstage.find(({ area }) => Layout.inside(point, area)) || null;
  }

  isOutside(point) {
    return this.horizontal ? point.x > this.buildingRight : point.y > this.buildingBottom;
  }

  regionOf(point) {
    if (this.isOutside(point)) {
      return 'out';
    }
    if (Layout.inside(point, this.hall)) {
      return 'hall';
    }
    const area = this.areas.find((candidate) => Layout.inside(point, candidate.box, Layout.WALL_GAP / 2));
    return area ? area.id : 'hall';
  }

  areaOf(region) {
    return this.areas.find((area) => area.id === region) || null;
  }

  exitsFrom(region, from) {
    if (region === 'hall') {
      return [];
    }
    if (region === 'out') {
      return [this.entrance.inside];
    }
    const area = this.areaOf(region);
    if (!area) {
      return [];
    }
    const start = area.lobby || { x: area.door.inside.x, y: from.y };
    return [start, area.door.inside, area.door.outside];
  }

  entriesTo(region, to) {
    if (region === 'hall') {
      return [];
    }
    if (region === 'out') {
      return [this.entrance.inside];
    }
    const area = this.areaOf(region);
    if (!area) {
      return [];
    }
    const end = area.lobby || { x: area.door.inside.x, y: to.y };
    return [area.door.outside, area.door.inside, end];
  }

  plainRoute(from, to) {
    const start = this.regionOf(from);
    const end = this.regionOf(to);
    if (start === end) {
      return [{ x: to.x, y: to.y }];
    }
    return [...this.exitsFrom(start, from), ...this.entriesTo(end, to), { x: to.x, y: to.y }];
  }

  route(from, to) {
    const fromZone = this.zoneOf(from);
    const toZone = this.zoneOf(to);
    if (fromZone && fromZone === toZone) {
      return [{ x: to.x, y: to.y }];
    }
    const head = fromZone ? fromZone.via : [];
    const tail = toZone ? [...toZone.via].reverse() : [];
    const start = head.length ? head[head.length - 1] : from;
    const middle = this.plainRoute(start, tail.length ? tail[0] : to);
    return tail.length ? [...head, ...middle, ...tail.slice(1), { x: to.x, y: to.y }] : [...head, ...middle];
  }

  meetPoint(order) {
    if (this.horizontal) {
      return {
        x: this.buildingRight - 44 - Math.floor(order / 2) * 26,
        y: this.hallY + (order % 2 === 0 ? -10 : 14)
      };
    }
    return {
      x: this.hallX + (order % 2 === 0 ? -6 : 20),
      y: this.buildingBottom - 50 - Math.floor(order / 2) * 26
    };
  }

  wanderPoint() {
    const area = Math.random() < 0.5 ? this.coffee.wander : this.game.wander;
    return { x: Math.round(area.x + Math.random() * area.w), y: Math.round(area.y + Math.random() * area.h) };
  }

  placeDesks(room, box, cols) {
    const { w, h, cellH } = Layout.DESK;
    const cellW = Math.min(Layout.DESK.cellW, Math.floor((box.w - 20) / cols));
    return room.desks.map((desk, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      const inRow = Math.min(cols, room.desks.length - row * cols);
      const offset = (box.w - inRow * cellW) / 2;
      const x = Math.round(box.x + offset + col * cellW + (cellW - w) / 2);
      const y = box.y + Layout.WALL + 16 + row * cellH;
      return {
        key: `${room.id}:${desk.label}`,
        roomId: room.id,
        hasOwnWorker: room.crew !== 'roaming',
        crew: room.crew,
        labelMax: cellW - 6,
        decor: Look.for(desk.label).decor,
        desk,
        x,
        y,
        w,
        h,
        seat: { x: x + w / 2, y: y + h + 22 }
      };
    });
  }

  allDeskSpots() {
    return this.rooms.flatMap((room) => room.deskSpots);
  }

  static union(boxes) {
    const left = Math.min(...boxes.map((box) => box.x));
    const top = Math.min(...boxes.map((box) => box.y));
    const right = Math.max(...boxes.map((box) => box.x + box.w));
    const bottom = Math.max(...boxes.map((box) => box.y + box.h));
    return { x: left, y: top, w: right - left, h: bottom - top };
  }

  focusBox(id) {
    const whole = { x: 0, y: 0, w: this.width, h: this.height };
    if (!id) {
      return whole;
    }
    const target = id === 'social'
      ? Layout.union([this.coffee, this.game])
      : (this.rooms.find((room) => room.id === id) || {}).box;
    if (!target) {
      return whole;
    }
    const pad = 14;
    return { x: Math.max(0, target.x - pad), y: Math.max(0, target.y - pad), w: Math.min(this.width, target.w + pad * 2), h: Math.min(this.height, target.h + pad * 2) };
  }
}

class OfficePerson {
  constructor(id, { isBot = false, outfit = null, name = null } = {}) {
    this.id = id;
    this.isBot = isBot;
    this.outfit = isBot ? 'robot' : outfit;
    this.name = name;
    this.tag = null;
    this.alwaysTag = false;
    this.wavedBye = false;
    this.home = false;
    this.arriveAt = 0;
    this.greeting = null;
    this.greetUntil = 0;
    this.look = Look.for(id, outfit);
    this.x = null;
    this.y = null;
    this.goal = null;
    this.path = [];
    this.showTag = false;
    this.mood = 'coffee';
    this.moving = false;
    this.facing = 'front';
    this.arrivedAt = 0;
    this.seatKey = null;
    this.pose = null;
    this.item = null;
    this.slotId = null;
    this.say = null;
  }

  greet(text, now, delayMs = 0) {
    this.greeting = text;
    this.greetFrom = now + delayMs;
    this.greetUntil = this.greetFrom + 2200;
  }

  get greetingNow() {
    const now = performance.now();
    return now >= (this.greetFrom || 0) && now < this.greetUntil ? this.greeting : null;
  }

  setActivity({ pose = null, item = null, slotId = null } = {}) {
    this.pose = pose;
    this.item = item;
    this.slotId = slotId;
  }

  static router = null;

  placeAt(point) {
    this.x = point.x;
    this.y = point.y;
    this.goal = null;
    this.path = [];
  }

  goTo(point, mood, now, seatKey = null) {
    if (this.x === null) {
      this.placeAt(point);
      this.arrivedAt = now;
    }
    if (!this.goal || this.goal.x !== point.x || this.goal.y !== point.y) {
      this.goal = { x: point.x, y: point.y };
      const here = { x: this.x, y: this.y };
      this.path = OfficePerson.router ? OfficePerson.router.route(here, this.goal) : [this.goal];
    }
    this.mood = mood;
    this.seatKey = seatKey;
  }

  update(dt, now) {
    let budget = WALK_SPEED * dt;
    while (budget > 0 && this.path.length > 0) {
      const next = this.path[0];
      const dx = next.x - this.x;
      const dy = next.y - this.y;
      const distance = Math.hypot(dx, dy);
      if (distance <= budget) {
        this.x = next.x;
        this.y = next.y;
        budget -= distance;
        this.path.shift();
        continue;
      }
      this.x += (dx / distance) * budget;
      this.y += (dy / distance) * budget;
      this.moving = true;
      this.facing = dy < -Math.abs(dx) * 0.5 ? 'back' : 'front';
      return;
    }
    if (this.moving) {
      this.arrivedAt = now;
    }
    this.moving = false;
    this.facing = this.seatKey ? 'back' : 'front';
  }

  get arrived() {
    return Boolean(this.goal) && this.path.length === 0 && this.x === this.goal.x && this.y === this.goal.y;
  }

  get isSeated() {
    return Boolean(this.seatKey) && this.arrived;
  }
}

class Painter {
  constructor() {
    this.ctx = null;
    this.bubbles = [];
    this.glows = [];
  }

  use(ctx) {
    this.ctx = ctx;
    this.bubbles = [];
    this.glows = [];
    this.tags = [];
  }

  rect(x, y, w, h, color) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  outlineRect(x, y, w, h, fill, edge = INK) {
    this.rect(x, y, w, h, edge);
    this.rect(x + 2, y + 2, w - 4, h - 4, fill);
  }

  disc(x, y, r, color) {
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.arc(Math.round(x), Math.round(y), r, 0, Math.PI * 2);
    this.ctx.fill();
  }

  oval(x, y, rx, ry, color) {
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.ellipse(Math.round(x), Math.round(y), rx, ry, 0, 0, Math.PI * 2);
    this.ctx.fill();
  }

  text(value, x, y, { size = 8, color = PALETTE.label, align = 'center', weight = 400 } = {}) {
    this.ctx.font = `${weight} ${size}px ${PIXEL_FONT}`;
    this.ctx.fillStyle = color;
    this.ctx.textAlign = align;
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(value, Math.round(x), Math.round(y));
  }

  textWidth(value, size, weight = 400) {
    this.ctx.font = `${weight} ${size}px ${PIXEL_FONT}`;
    return this.ctx.measureText(value).width;
  }

  sprite(key, rows, colors, x, y, { flip = false, scale = P } = {}) {
    const image = Pixel.sprite(key, rows, colors);
    const w = image.width * scale;
    const h = image.height * scale;
    const left = Math.round(x - w / 2);
    const top = Math.round(y - h);
    if (flip) {
      this.ctx.save();
      this.ctx.translate(left + w, top);
      this.ctx.scale(-1, 1);
      this.ctx.drawImage(image, 0, 0, w, h);
      this.ctx.restore();
      return;
    }
    this.ctx.drawImage(image, left, top, w, h);
  }

  glow(x, y, radius, color, strength = 0.5) {
    this.glows.push({ x, y, radius, color, strength });
  }

  bubble(value, x, y, color) {
    this.bubbles.push({ value, x, y, color });
  }

  smoothFloor(box, base, line, { tile = 96, horizontalOnly = false } = {}) {
    this.rect(box.x, box.y, box.w, box.h, base);
    for (let y = box.y + tile; y < box.y + box.h; y += tile) {
      this.rect(box.x, y, box.w, 1, line);
    }
    if (horizontalOnly) {
      return;
    }
    for (let x = box.x + tile; x < box.x + box.w; x += tile) {
      this.rect(x, box.y, 1, box.h, line);
    }
  }

  wall(box, base, accent) {
    this.rect(box.x, box.y, box.w, Layout.WALL, base);
    this.rect(box.x, box.y + Layout.WALL - 14, box.w, 10, PALETTE.wallShade);
    this.rect(box.x, box.y + Layout.WALL - 14, box.w, 2, accent);
    this.rect(box.x, box.y + Layout.WALL - 4, box.w, 4, PALETTE.wallBase);
  }

  frameAround(box) {
    this.rect(box.x - 3, box.y - 3, box.w + 6, 3, PALETTE.edge);
    this.rect(box.x - 3, box.y + box.h, box.w + 6, 3, PALETTE.edge);
    this.rect(box.x - 3, box.y, 3, box.h, PALETTE.edge);
    this.rect(box.x + box.w, box.y, 3, box.h, PALETTE.edge);
  }

  window(x, y, w, h, sky, t) {
    this.rect(x - 2, y - 2, w + 4, h + 4, PALETTE.edge);
    const gradient = this.ctx.createLinearGradient(0, y, 0, y + h);
    gradient.addColorStop(0, sky.top);
    gradient.addColorStop(1, sky.bottom);
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(x, y, w, h);
    if (sky.stars) {
      for (let i = 0; i < 7; i++) {
        const seed = Pixel.hash(`${x}:${i}`);
        const twinkle = Math.sin(t / 500 + i) > -0.3 ? '#ffffff' : '#8a93c9';
        this.rect(x + (seed % (w - 4)) + 2, y + ((seed >>> 5) % (h - 8)) + 2, 2, 2, twinkle);
      }
    }
    if (sky.moon) {
      this.disc(x + w - 14, y + 10, 5, '#f4efd2');
      this.disc(x + w - 12, y + 8, 4, sky.top);
    } else if (sky.sun !== undefined) {
      this.disc(x + w * 0.3, y + h * sky.sun, 6, '#ffe28a');
    }
    this.rect(x + w / 2 - 1, y, 2, h, PALETTE.edge);
    this.glow(x + w / 2, y + h / 2, w * 0.8, sky.night > 0.3 ? '#3a4a8a' : '#fff2c8', sky.night > 0.3 ? 0.08 : 0.15);
  }

  plaque(title, x, y, accent = ROOM_ACCENT) {
    const w = this.textWidth(title, 16) + 24;
    this.rect(x, y, w, 24, PALETTE.sign);
    this.rect(x, y, 4, 24, accent);
    this.text(title, x + w / 2 + 2, y + 13, { size: 16, color: '#f4f6fa' });
    return w;
  }

  statusPanel(x, y, t) {
    this.outlineRect(x, y, 70, 40, PALETTE.panel);
    this.rect(x + 2, y + 2, 66, 3, PALETTE.panelHi);
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 6; col++) {
        const seed = Pixel.hash(`led${row}${col}`);
        const on = Math.sin(t / (180 + (seed % 300)) + seed) > 0;
        const color = [STATUS_COLOR.PASS, PALETTE.botEye, STATUS_COLOR.RUNNING][(seed >>> 3) % 3];
        this.rect(x + 8 + col * 10, y + 10 + row * 9, 4, 4, on ? color : '#1f1b29');
        if (on) {
          this.glow(x + 10 + col * 10, y + 12 + row * 9, 8, color, 0.25);
        }
      }
    }
  }

  whiteboard(x, y, counts) {
    this.outlineRect(x, y, 120, 46, PALETTE.whiteboard, PALETTE.whiteboardFrame);
    this.text('NOW', x + 22, y + 9, { size: 8, color: INK });
    const bars = [['PASS', counts.PASS || 0], ['FAIL', counts.FAIL || 0], ['RUNNING', counts.RUNNING || 0]];
    const max = Math.max(1, ...bars.map(([, value]) => value));
    bars.forEach(([status, value], i) => {
      const h = Math.round((value / max) * 24);
      const bx = x + 54 + i * 20;
      this.rect(bx, y + 38 - h, 12, h, STATUS_COLOR[status]);
      this.text(String(value), bx + 6, y + 38 - h - 5, { size: 8, color: INK });
    });
    this.rect(x + 48, y + 38, 64, 2, INK);
    this.rect(x + 10, y + 46, 30, 3, '#d9d4dd');
  }

  roleBoard(x, y, room) {
    this.rect(x, y, 120, 44, PALETTE.edge);
    this.rect(x + 3, y + 3, 114, 38, '#1b2130');
    const notes = room.desks.slice(0, 8);
    notes.forEach((desk, i) => {
      const nx = x + 9 + (i % 4) * 27;
      const ny = y + 9 + Math.floor(i / 4) * 16;
      const color = OUTFITS[desk.outfit] ? OUTFITS[desk.outfit].tag : '#f2c14e';
      const busy = desk.status === 'RUNNING';
      this.rect(nx, ny, 20, 10, busy ? color : '#2c3446');
      this.rect(nx, ny + 9, 20, 1, color);
      if (busy) {
        this.glow(nx + 10, ny + 5, 12, color, 0.25);
      }
    });
  }

  accessory(worker, x, top, facing) {
    const dress = OUTFITS[worker.outfit];
    const hat = dress ? dress.hat : null;
    if (hat === 'fedora') {
      this.rect(x - 21, top + 5, 42, 4, '#4a3018');
      this.outlineRect(x - 13, top - 8, 26, 15, '#7a5230');
      this.rect(x - 11, top + 1, 22, 3, '#2b1d10');
      return;
    }
    if (hat === 'redcap') {
      this.outlineRect(x - 15, top - 3, 30, 11, '#e05d5d');
      if (facing === 'front') {
        this.rect(x - 15, top + 6, 30, 4, '#a83a3a');
        this.text('X', x, top + 2, { size: 8, color: '#ffffff' });
      } else {
        this.rect(x - 4, top + 6, 8, 3, '#a83a3a');
      }
      return;
    }
    if (hat === 'bluecap') {
      this.outlineRect(x - 15, top - 3, 30, 11, '#4c8bf5');
      this.rect(x - 13, top - 1, 26, 2, '#7fb0ff');
      if (facing === 'front') {
        this.rect(x - 15, top + 6, 30, 4, '#2f5fb0');
      } else {
        this.rect(x - 4, top + 6, 8, 3, '#2f5fb0');
      }
      return;
    }
    if (hat === 'beret') {
      this.oval(x + 3, top + 2, 18, 6, INK);
      this.oval(x + 3, top + 1, 16, 5, '#b46be0');
      this.rect(x + 2, top - 6, 3, 3, INK);
      return;
    }
    if (hat === 'beanie') {
      this.outlineRect(x - 15, top - 4, 30, 12, '#45b37a');
      this.rect(x - 13, top + 4, 26, 2, '#2f7d5b');
      this.disc(x, top - 5, 4, '#7ee787');
      return;
    }
    if (hat === 'headphones') {
      this.rect(x - 16, top - 3, 32, 4, INK);
      this.rect(x - 15, top - 2, 30, 2, '#ff7ab6');
      this.outlineRect(x - 21, top + 8, 8, 12, '#ff7ab6');
      this.outlineRect(x + 13, top + 8, 8, 12, '#ff7ab6');
      return;
    }
    if (hat === 'headset') {
      this.rect(x - 16, top - 1, 32, 3, INK);
      this.outlineRect(x - 20, top + 10, 6, 9, '#3a3f58');
      if (facing === 'front') {
        this.rect(x - 15, top + 19, 9, 2, INK);
      }
      return;
    }
    if (hat === 'bun') {
      this.disc(x, top - 3, 7, INK);
      this.disc(x, top - 3, 5, worker.look.hair);
      return;
    }
    const chest = top + CHARACTER_SCALE * 9;
    if (hat === 'tie' && facing === 'front') {
      this.rect(x - 2, chest, 4, 3, '#c9302c');
      this.rect(x - 3, chest + 3, 6, 9, '#e04a3f');
      this.rect(x - 7, chest - 1, 4, 4, '#f4f6fa');
      this.rect(x + 3, chest - 1, 4, 4, '#f4f6fa');
      return;
    }
    if (hat === 'lanyard' && facing === 'front') {
      this.rect(x - 7, chest, 2, 8, '#ff9f7a');
      this.rect(x + 5, chest, 2, 8, '#ff9f7a');
      this.outlineRect(x - 5, chest + 8, 10, 8, '#ffffff', '#ff9f7a');
      return;
    }
    if (hat === 'barista') {
      this.outlineRect(x - 15, top - 2, 30, 9, '#2f4b42');
      if (facing === 'front') {
        this.rect(x - 9, chest + 2, 18, 14, '#5a3d2b');
        this.rect(x - 7, chest + 6, 14, 1, '#7a5a42');
      }
      return;
    }
    if (hat === 'janitor') {
      this.outlineRect(x - 15, top - 3, 30, 11, '#e3b341');
      this.rect(x - 13, top - 1, 26, 2, '#f2d37a');
      if (facing === 'front') {
        this.rect(x - 15, top + 6, 30, 4, '#b8892a');
        this.rect(x - 9, chest + 2, 18, 3, '#e3b341');
      }
      return;
    }
    if (hat === 'receptionist') {
      this.rect(x - 16, top - 1, 32, 3, INK);
      this.outlineRect(x - 20, top + 10, 6, 9, '#9fd6ff');
      if (facing === 'front') {
        this.rect(x - 15, top + 19, 9, 2, INK);
        this.rect(x - 9, chest - 1, 18, 3, '#9fd6ff');
      }
    }
  }

  nameTag(worker, x, top) {
    if (!worker.name || !worker.showTag) {
      return;
    }
    const dress = OUTFITS[worker.outfit];
    this.tags.push({ text: worker.tag || worker.name, x, y: top - 8, color: dress ? dress.tag : '#f4efe6' });
  }

  dressUp(worker, x, top, facing) {
    this.accessory(worker, x, top, facing);
    this.nameTag(worker, x, top);
  }

  plant(x, y, scale = 1) {
    this.oval(x, y + 2, 10 * scale, 3 * scale, PALETTE.shadow);
    this.outlineRect(x - 8 * scale, y - 12 * scale, 16 * scale, 14 * scale, PALETTE.pot);
    this.rect(x - 6 * scale, y - 4 * scale, 12 * scale, 2 * scale, PALETTE.potDark);
    this.disc(x - 6 * scale, y - 18 * scale, 7 * scale, PALETTE.leaf);
    this.disc(x + 6 * scale, y - 20 * scale, 7 * scale, PALETTE.leaf);
    this.disc(x, y - 26 * scale, 8 * scale, PALETTE.leaf);
    this.disc(x - 2 * scale, y - 28 * scale, 3 * scale, PALETTE.leafHi);
    this.disc(x + 7 * scale, y - 22 * scale, 2 * scale, PALETTE.leafHi);
  }

  room(room, sky, t) {
    const { box } = room;
    const accent = room.accent || ROOM_ACCENT;
    const floor = { x: box.x, y: box.y + Layout.WALL, w: box.w, h: box.h - Layout.WALL };
    this.smoothFloor(floor, PALETTE.floorOffice, PALETTE.floorOfficeLine);
    this.wall(box, PALETTE.wallModern, accent);
    const plaqueW = this.plaque(room.title.toUpperCase(), box.x + 14, box.y + 16, accent);
    const windowsAt = box.x + plaqueW + 48;
    this.window(windowsAt, box.y + 12, 150, 34, sky, t);
    if (room.style === 'executive') {
      this.executiveSuite(room);
    }
    const right = box.x + box.w - (room.door && room.door.edge === 'back' ? Layout.ROW.aisle : 0);
    if (room.botName) {
      this.statusPanel(right - 88, box.y + 10, t);
    } else if (room.crew === 'roles') {
      this.roleBoard(right - 136, box.y + 8, room);
    } else {
      this.whiteboard(right - 138, box.y + 6, Hud.counts(room));
    }
    this.frameAround(box);
  }

  executiveSuite(room) {
    const { box } = room;
    for (const spot of room.deskSpots) {
      this.rect(spot.x - 22, spot.y - 10, spot.w + 44, 104, 'rgba(227,179,65,0.10)');
      this.rect(spot.x - 22, spot.y + 93, spot.w + 44, 1, 'rgba(227,179,65,0.35)');
    }
    const spots = room.deskSpots;
    if (spots.length >= 2) {
      const gapX = Math.round((spots[0].x + spots[0].w + spots[1].x) / 2);
      this.rect(gapX - 2, box.y + Layout.WALL, 4, box.h - Layout.WALL - 40, 'rgba(159,214,255,0.35)');
      this.rect(gapX - 2, box.y + Layout.WALL, 1, box.h - Layout.WALL - 40, 'rgba(255,255,255,0.7)');
    }
    this.plant(box.x + 26, box.y + box.h - 12, 0.9);
  }

  screen(spot, t, occupied) {
    const { desk } = spot;
    const cx = spot.x + spot.w / 2;
    const sx = cx - 17;
    const sy = spot.y - 6;
    if (desk.status === 'IDLE' && occupied) {
      this.rect(sx, sy, 34, 22, '#e9eef6');
      this.rect(sx, sy, 34, 3, OUTFITS[desk.outfit] ? OUTFITS[desk.outfit].tag : STATUS_COLOR.IDLE);
      const scroll = Math.floor(t / 1400) % 4;
      for (let line = 0; line < 4; line++) {
        const seed = Pixel.hash(`${spot.key}doc${line + scroll}`);
        this.rect(sx + 4, sy + 6 + line * 4, 10 + (seed % 18), 1, '#8a94a6');
      }
      this.glow(cx, sy + 11, 22, '#e9eef6', 0.2);
      return;
    }
    if (desk.status === 'RUNNING') {
      this.rect(sx, sy, 34, 22, '#1f2a44');
      for (let line = 0; line < 4; line++) {
        const seed = Pixel.hash(`${spot.key}${Math.floor(t / 350) + line}`);
        this.rect(sx + 3, sy + 3 + line * 5, 6 + (seed % 22), 2, line % 2 ? STATUS_COLOR.RUNNING : '#7ee787');
      }
      this.glow(cx, sy + 11, 30, STATUS_COLOR.RUNNING, 0.35);
      return;
    }
    if (desk.status === 'FAIL') {
      const blink = Math.floor(t / 450) % 2 === 0;
      this.rect(sx, sy, 34, 22, blink ? STATUS_COLOR.FAIL : '#b62324');
      this.rect(cx - 2, sy + 4, 4, 9, '#ffffff');
      this.rect(cx - 2, sy + 15, 4, 3, '#ffffff');
      this.glow(cx, sy + 11, 34, STATUS_COLOR.FAIL, blink ? 0.5 : 0.3);
      return;
    }
    if (desk.status === 'PASS') {
      this.rect(sx, sy, 34, 22, '#238636');
      this.rect(sx, sy, 34, 3, '#2ea043');
      [[-7, 11], [-5, 13], [-3, 15], [-1, 13], [1, 11], [3, 9], [5, 7]].forEach(([dx, dy]) => this.rect(cx + dx, sy + dy, 2, 2, '#ffffff'));
      this.glow(cx, sy + 11, 28, STATUS_COLOR.PASS, 0.28);
      return;
    }
    if (desk.status === 'IDLE') {
      this.rect(sx, sy, 34, 22, '#1d2440');
      const drift = Math.floor(t / 90) % 52;
      const bx = sx + 2 + (drift < 26 ? drift : 52 - drift);
      const by = sy + 4 + Math.round(Math.abs(Math.sin(t / 900)) * 10);
      this.rect(bx, by, 6, 4, OUTFITS[desk.outfit] ? OUTFITS[desk.outfit].tag : STATUS_COLOR.IDLE);
      this.glow(cx, sy + 11, 20, '#5b6b8c', 0.2);
      return;
    }
    this.rect(sx, sy, 34, 22, '#4a4f58');
    for (let i = 0; i < 10; i++) {
      const seed = Pixel.hash(`${spot.key}${Math.floor(t / 120)}${i}`);
      this.rect(sx + (seed % 32), sy + ((seed >>> 5) % 20), 2, 2, '#8b949e');
    }
  }

  deskDecor(spot, t) {
    const x = spot.x + spot.w - 14;
    const y = spot.y + 20;
    if (spot.decor === 0) {
      this.outlineRect(x - 4, y - 8, 10, 10, PALETTE.mug);
      this.rect(x - 2, y - 6, 6, 2, PALETTE.coffee);
      if (Math.floor(t / 300) % 3 !== 0) {
        this.rect(x, y - 13 - (Math.floor(t / 300) % 3), 2, 2, 'rgba(255,255,255,0.6)');
      }
      return;
    }
    if (spot.decor === 1) {
      this.plant(x + 1, y + 2, 0.5);
    }
  }

  emptyChair(seat) {
    this.chairBack(seat);
    this.rect(seat.x - 1, seat.y - 2, 2, 4, INK);
    this.rect(seat.x - 8, seat.y + 2, 16, 2, INK);
  }

  chairBack(seat) {
    this.outlineRect(seat.x - 14, seat.y - 14, 28, 14, PALETTE.chair);
    this.rect(seat.x - 12, seat.y - 12, 24, 2, PALETTE.chairHi);
  }

  desk(spot, t, occupied) {
    const { x, y, w } = spot;
    const cx = x + w / 2;
    this.oval(cx, y + 42, w / 2 + 4, 5, PALETTE.shadow);
    this.rect(x + 4, y + 30, 4, 12, PALETTE.deskLeg);
    this.rect(x + w - 8, y + 30, 4, 12, PALETTE.deskLeg);
    this.outlineRect(x, y + 8, w, 24, PALETTE.deskTop);
    this.rect(x + 2, y + 10, w - 4, 2, PALETTE.deskTopHi);
    this.outlineRect(x, y + 28, w, 10, PALETTE.deskFront);
    this.rect(cx - 3, y + 16, 6, 6, PALETTE.stand);
    this.rect(cx - 9, y + 21, 18, 3, PALETTE.stand);
    this.rect(cx - 20, y - 9, 40, 28, PALETTE.monitor);
    this.rect(cx - 20, y - 9, 40, 2, PALETTE.monitorHi);
    this.screen(spot, t, occupied);
    this.rect(cx - 13, y + 25, 26, 5, PALETTE.keyboard);
    for (let k = 0; k < 6; k++) {
      this.rect(cx - 11 + k * 4, y + 26, 2, 1, PALETTE.keys);
    }
    if (occupied && spot.desk.status === 'RUNNING' && Math.floor(t / 110) % 2 === 0) {
      this.rect(cx - 11 + (Math.floor(t / 110) % 6) * 4, y + 26, 2, 2, '#ffffff');
    }
    this.deskDecor(spot, t);
    if (spot.desk.status === 'FAIL') {
      this.ctx.strokeStyle = STATUS_COLOR.FAIL;
      this.ctx.lineWidth = 2;
      this.ctx.setLineDash([4, 3]);
      this.ctx.strokeRect(x - 5, y - 13, w + 10, 60);
      this.ctx.setLineDash([]);
      if (!spot.hasOwnWorker) {
        this.bubble('!', x + w - 2, y - 16, STATUS_COLOR.FAIL);
      }
    }
    if (spot.hasOwnWorker && !occupied) {
      this.emptyChair(spot.seat);
    }
  }

  deskLabel(spot, hovered) {
    const { x, y, w, desk } = spot;
    const cx = x + w / 2;
    const code = desk.code;
    const size = spot.crew === 'roles' || this.textWidth(code, 16) + 12 > spot.labelMax ? 8 : 16;
    const codeW = this.textWidth(code, size) + 12;
    const labelY = y + 76;
    const stamp = Clock.short(desk.finishedAt || desk.startedAt);
    const time = spot.crew === 'roles' && desk.name && desk.name !== code ? `${desk.name} · ${stamp}` : stamp;
    const timeW = this.textWidth(time, 8) + 8;
    this.rect(cx - codeW / 2, labelY - 9, codeW, 18, PALETTE.labelBg);
    this.rect(cx - codeW / 2, labelY + 7, codeW, 2, STATUS_COLOR[desk.status] || STATUS_COLOR.NONE);
    this.text(code, cx, labelY, { size });
    this.rect(cx - timeW / 2, labelY + 11, timeW, 11, 'rgba(43,34,51,0.7)');
    this.text(time, cx, labelY + 17, { size: 8, color: '#d8cfe6' });
    if (hovered) {
      this.ctx.strokeStyle = '#ffffff';
      this.ctx.lineWidth = 2;
      this.ctx.setLineDash([6, 4]);
      this.ctx.strokeRect(x - 10, y - 18, w + 20, 116);
      this.ctx.setLineDash([]);
    }
  }

  coffeeShop(layout, sky, t) {
    const box = layout.coffee;
    const floor = { x: box.x, y: box.y + Layout.WALL, w: box.w, h: box.h - Layout.WALL };
    this.smoothFloor(floor, PALETTE.floorCafe, PALETTE.floorCafeLine, { tile: 24, horizontalOnly: true });
    this.wall(box, PALETTE.wallCafeModern, PALETTE.neon);
    this.plaque('COFFEE AREA', box.x + 14, box.y + 16, '#c08a50');
    const menuX = layout.counter.x + 150;
    this.rect(menuX, box.y + 8, 96, 44, PALETTE.edge);
    this.rect(menuX + 3, box.y + 11, 90, 38, PALETTE.chalk);
    this.text('LATTE   3', menuX + 48, box.y + 20, { size: 8, color: '#bfe3c9' });
    this.text('FLAT W  3', menuX + 48, box.y + 30, { size: 8, color: PALETTE.chalkText });
    this.text('BREW    2', menuX + 48, box.y + 40, { size: 8, color: '#f2c9a0' });
    const bar = layout.windowBar;
    this.window(bar.x, box.y + 12, bar.w, 40, sky, t);
    this.rect(bar.x - 4, bar.y, bar.w + 8, bar.h, PALETTE.edge);
    this.rect(bar.x - 3, bar.y + 1, bar.w + 6, 4, '#a57b52');
    const flicker = Math.sin(t / 90) > -0.95 ? 1 : 0.4;
    const neonX = box.door && box.door.edge === 'back' ? bar.x + bar.w + 36 : box.x + box.w - 32;
    this.ctx.globalAlpha = flicker;
    this.text('OPEN', neonX, box.y + 30, { size: 16, color: PALETTE.neon });
    this.ctx.globalAlpha = 1;
    this.glow(neonX, box.y + 30, 36, PALETTE.neon, 0.35 * flicker);
    for (const slot of layout.slots.filter((candidate) => candidate.kind === 'bar')) {
      this.stool({ x: slot.point.x, y: slot.point.y + 2 });
    }
    for (const table of layout.cafeTables) {
      this.chairBack({ x: table.x, y: table.top + 4 });
    }
    this.rect(box.x + 20, box.y + box.h - 34, 130, 26, 'rgba(120,80,40,0.18)');
    this.plant(box.x + 18, box.y + box.h - 8, 1);
    this.plant(box.x + box.w - 20, box.y + box.h - 8, 0.9);
    this.frameAround(box);
  }

  gameRoom(layout, sky, t) {
    const box = layout.game;
    const floor = { x: box.x, y: box.y + Layout.WALL, w: box.w, h: box.h - Layout.WALL };
    this.smoothFloor(floor, '#3a3550', 'rgba(255,255,255,0.03)', { tile: 48 });
    this.rect(layout.couch.x - 120, layout.couch.y - 70, 240, 96, 'rgba(255,122,182,0.07)');
    this.wall(box, '#262338', '#6ff3ff');
    this.plaque('GAMING ROOM', box.x + 14, box.y + 16, '#6ff3ff');
    this.tvScreen(layout.tv, t);
    const stand = { x: layout.tv.x + 14, y: box.y + Layout.WALL + 2, w: layout.tv.w - 28, h: 14 };
    this.rect(stand.x, stand.y, stand.w, stand.h, PALETTE.edge);
    this.rect(stand.x + 2, stand.y + 2, stand.w - 4, 3, '#4a4560');
    this.rect(stand.x + stand.w / 2 - 10, stand.y + 6, 20, 5, '#e9edf2');
    this.rect(stand.x + stand.w / 2 + 6, stand.y + 7, 2, 2, Math.floor(t / 700) % 2 ? '#7ee787' : '#2ea043');
    const posterX = box.x + box.w - 120;
    this.rect(posterX, box.y + 12, 36, 44, PALETTE.edge);
    this.rect(posterX + 3, box.y + 15, 30, 38, '#ff7ab6');
    this.disc(posterX + 18, box.y + 30, 7, '#ffec27');
    this.rect(posterX + 48, box.y + 12, 36, 44, PALETTE.edge);
    this.rect(posterX + 51, box.y + 15, 30, 38, '#4c8bf5');
    this.rect(posterX + 57, box.y + 38, 18, 8, '#6ff3ff');
    for (const bag of layout.beanbags) {
      this.beanbagBack(bag);
    }
    this.stool(layout.slotById.get('board-bottom').point);
    this.plant(box.x + box.w - 20, box.y + box.h - 8, 0.9);
    this.frameAround(box);
  }

  tvScreen(tv, t) {
    this.rect(tv.x - 3, tv.y - 3, tv.w + 6, tv.h + 6, PALETTE.edge);
    this.rect(tv.x, tv.y, tv.w, tv.h, '#14122a');
    const frame = Math.floor(t / 90);
    this.rect(tv.x, tv.y + tv.h - 12, tv.w, 12, '#2e7d4f');
    for (let i = 0; i < 5; i++) {
      const bx = tv.x + ((frame * 2 + i * 31) % tv.w);
      this.rect(bx, tv.y + tv.h - 18, 8, 6, '#8a5a38');
    }
    const runner = tv.x + 20 + Math.round(Math.abs(Math.sin(t / 1400)) * (tv.w - 40));
    const jump = Math.round(Math.abs(Math.sin(t / 260)) * 10);
    this.rect(runner, tv.y + tv.h - 24 - jump, 6, 8, '#e05d5d');
    this.rect(tv.x + tv.w - 30, tv.y + 6, 2, 2, '#ffffff');
    this.text(String(1200 + (frame % 800)).padStart(5, '0'), tv.x + 22, tv.y + 8, { size: 8, color: '#ffffff' });
    this.glow(tv.x + tv.w / 2, tv.y + tv.h / 2, 80, '#6ff3ff', 0.3);
  }

  counter(layout, t) {
    const { x, y, w } = layout.counter;
    this.oval(x + w / 2, y + 36, w / 2, 5, PALETTE.shadow);
    this.outlineRect(x, y + 8, w, 26, PALETTE.counterFront);
    for (let sx = x + 14; sx < x + w - 4; sx += 14) {
      this.rect(sx, y + 10, 2, 22, PALETTE.counterSeam);
    }
    this.outlineRect(x - 2, y, w + 4, 10, PALETTE.counterTop);
    this.outlineRect(x + 12, y - 14, 34, 16, 'rgba(220,240,255,0.55)');
    this.disc(x + 22, y - 3, 4, '#d9a05b');
    this.disc(x + 34, y - 3, 4, '#c0703a');
    const mx = x + w - 56;
    this.outlineRect(mx, y - 30, 40, 32, PALETTE.machine);
    this.rect(mx + 4, y - 26, 32, 6, PALETTE.machineDark);
    this.rect(mx + 8, y - 16, 6, 8, INK);
    this.rect(mx + 26, y - 16, 6, 8, INK);
    this.rect(mx + 30, y - 24, 3, 3, Math.floor(t / 500) % 2 ? '#e05d5d' : '#7a2a2a');
    for (let puff = 0; puff < 3; puff++) {
      const phase = ((t / 900) + puff / 3) % 1;
      this.ctx.globalAlpha = 0.6 * (1 - phase);
      this.disc(mx + 12 + Math.sin(phase * 6 + puff) * 3, y - 34 - phase * 26, 3 + phase * 3, '#ffffff');
    }
    this.ctx.globalAlpha = 1;
    for (let i = 0; i < 4; i++) {
      this.outlineRect(x + 60 + i * 14, y - 8, 10, 10, PALETTE.mug);
    }
    this.rect(x + 124, y - 10, 18, 10, PALETTE.edge);
    this.rect(x + 126, y - 8, 14, 5, '#7ee787');
  }

  cafeTable(table) {
    this.oval(table.x, table.top + table.h + 4, table.w / 2 + 2, 4, PALETTE.shadow);
    this.rect(table.x - 2, table.top + table.h - 4, 4, 10, PALETTE.edge);
    this.oval(table.x, table.top + table.h / 2, table.w / 2, table.h / 2, PALETTE.edge);
    this.oval(table.x, table.top + table.h / 2 - 1, table.w / 2 - 2, table.h / 2 - 2, '#f4f6fa');
    this.outlineRect(table.x + 10, table.top + 6, 8, 8, PALETTE.mug);
  }

  foosball(table, t, left, right) {
    const { x, y, w, h } = table;
    this.oval(x + w / 2, y + h + 3, w / 2 + 4, 5, PALETTE.shadow);
    this.rect(x + 4, y + h - 2, 4, 6, INK);
    this.rect(x + w - 8, y + h - 2, 4, 6, INK);
    this.outlineRect(x, y, w, h, '#8a5a38', PALETTE.edge);
    this.rect(x + 4, y + 4, w - 8, h - 8, '#2f9e5b');
    this.rect(x + w / 2 - 1, y + 4, 2, h - 8, '#e9f5ee');
    for (let rod = 0; rod < 4; rod++) {
      const rx = x + 10 + rod * ((w - 20) / 3);
      const shift = left && right ? Math.round(Math.sin(t / 160 + rod) * 3) : 0;
      this.rect(rx, y - 3, 2, h + 6, '#c3c9d2');
      this.rect(rx - 2, y + 9 + shift, 6, 4, rod % 2 ? '#e05d5d' : '#4c8bf5');
      this.rect(rx - 2, y + h - 13 + shift, 6, 4, rod % 2 ? '#e05d5d' : '#4c8bf5');
    }
    if (left && right) {
      const bx = x + 8 + ((t / 9) % (w - 16));
      this.disc(bx, y + h / 2, 2, '#ffffff');
    }
  }

  couchAway(couch) {
    const { x, y } = couch;
    this.oval(x, y + 6, 70, 6, PALETTE.shadow);
    this.outlineRect(x - 66, y - 16, 132, 22, PALETTE.couchDark, PALETTE.edge);
    this.rect(x - 64, y - 14, 128, 3, PALETTE.couch);
    this.outlineRect(x - 72, y - 22, 12, 28, PALETTE.couchDark, PALETTE.edge);
    this.outlineRect(x + 60, y - 22, 12, 28, PALETTE.couchDark, PALETTE.edge);
  }

  hallway(layout, sky, t) {
    if (layout.horizontal) {
      this.corridor(layout);
      return;
    }
    const { hall, hallX } = layout;
    const floorTop = hall.y + Layout.WALL;
    this.rect(hall.x, floorTop, hall.w, hall.h - Layout.WALL, PALETTE.floorHall);
    this.rect(hallX - 18, floorTop, 36, hall.h - Layout.WALL, PALETTE.runner);
    this.rect(hallX - 18, floorTop, 2, hall.h - Layout.WALL, PALETTE.runnerEdge);
    this.rect(hallX + 16, floorTop, 2, hall.h - Layout.WALL, PALETTE.runnerEdge);
    this.wall(hall, PALETTE.wallModern, ROOM_ACCENT);
    this.rect(hall.x + 12, hall.y + 16, hall.w - 24, 24, PALETTE.sign);
    this.text('QA OFFICE', hall.x + hall.w / 2, hall.y + 28, { size: 8, color: '#f4f6fa' });
    for (let ly = floorTop + 70; ly < hall.y + hall.h - 160; ly += 200) {
      this.glow(hallX, ly, 50, '#fff2c8', 0.25);
    }
    this.frameAround(hall);
  }

  corridor(layout) {
    const { hall, hallY } = layout;
    this.rect(hall.x, hall.y, hall.w, hall.h, PALETTE.floorHall);
    this.rect(hall.x, hall.y, hall.w, 3, 'rgba(40,48,64,0.18)');
    this.rect(hall.x, hallY - 18, hall.w, 36, PALETTE.runner);
    this.rect(hall.x, hallY - 18, hall.w, 2, PALETTE.runnerEdge);
    this.rect(hall.x, hallY + 16, hall.w, 2, PALETTE.runnerEdge);
    this.rect(hall.x + 20, hall.y + 14, 90, 24, PALETTE.sign);
    this.text('QA OFFICE', hall.x + 65, hall.y + 26, { size: 8, color: '#f4f6fa' });
    for (let lx = hall.x + 160; lx < hall.x + hall.w - 120; lx += 260) {
      this.glow(lx, hallY - 30, 60, '#fff2c8', 0.22);
    }
    this.frameAround(hall);
  }

  receptionDesk(layout) {
    const { x, y, w, h } = layout.reception;
    this.oval(x + w / 2, y + h + 3, w / 2 + 4, 4, PALETTE.shadow);
    this.rect(x, y, w, 8, PALETTE.edge);
    this.rect(x + 1, y + 1, w - 2, 6, '#f4f6fa');
    this.rect(x, y + 8, w, h - 8, '#7d5ba6');
    this.rect(x, y + 8, w, 2, '#9b7cc4');
    this.text('HELLO', x + w / 2, y + 18, { size: 8, color: '#f4f6fa' });
    this.rect(x + w - 12, y - 6, 8, 7, INK);
    this.rect(x + w - 11, y - 5, 6, 4, '#9fd6ff');
  }

  flatDoor(door, open) {
    const half = Layout.DOOR_W / 2;
    const left = door.x - half;
    if (door.edge === 'back') {
      const { box } = door;
      const top = box.y + 14;
      const h = Layout.WALL - 14;
      this.rect(left - 3, top - 3, Layout.DOOR_W + 6, h + 3, PALETTE.edge);
      this.rect(left, top, Layout.DOOR_W, h, open ? PALETTE.floorHall : '#9c6f4a');
      if (!open) {
        this.rect(left + 3, top + 4, Layout.DOOR_W - 6, 2, '#bb8a5f');
        this.rect(left + Layout.DOOR_W - 8, top + h / 2, 3, 4, '#f2c14e');
      }
      this.rect(left - 3, box.y - Layout.WALL_GAP, Layout.DOOR_W + 6, Layout.WALL_GAP, PALETTE.floorHall);
      return;
    }
    const y = door.wallY;
    this.rect(left - 3, y - 4, 3, Layout.WALL_GAP + 8, INK);
    this.rect(left + Layout.DOOR_W, y - 4, 3, Layout.WALL_GAP + 8, INK);
    if (open) {
      this.rect(left, y - 4, Layout.DOOR_W, Layout.WALL_GAP + 8, '#b8946a');
      this.outlineRect(left - 2, y + Layout.WALL_GAP, 6, 28, '#9c6f4a');
      return;
    }
    this.outlineRect(left, y - 4, Layout.DOOR_W, Layout.WALL_GAP + 8, '#9c6f4a');
    this.rect(left + Layout.DOOR_W / 2, y, 4, 2, '#f2c14e');
  }

  sideDoor(layout, door, open) {
    if (door.axis === 'h') {
      this.flatDoor(door, open);
      return;
    }
    const top = door.y - Layout.DOOR_H / 2;
    const x = door.wallX - 4;
    const w = Layout.WALL_GAP + 8;
    this.rect(x, top - 3, w, 3, INK);
    this.rect(x, top + Layout.DOOR_H, w, 3, INK);
    if (open) {
      this.rect(x, top, w, Layout.DOOR_H, '#b8946a');
      const leafX = door.swing > 0 ? door.wallX + Layout.WALL_GAP : door.wallX - 30;
      this.outlineRect(leafX, top - 2, 30, 6, '#9c6f4a');
      return;
    }
    this.outlineRect(x, top, w, Layout.DOOR_H, '#9c6f4a');
    this.rect(x + 2, top + 4, w - 4, 2, '#bb8a5f');
    this.rect(door.swing > 0 ? x + w - 4 : x + 2, top + Layout.DOOR_H / 2, 2, 4, '#f2c14e');
  }

  sideEntrance(layout, open) {
    const { entrance, buildingRight } = layout;
    const x = buildingRight;
    const y = entrance.y;
    const h = entrance.h;
    this.rect(x + 4, Layout.MARGIN - 4, Layout.ROW.streetW - 8, layout.height - Layout.MARGIN * 2 + 8, '#4b505c');
    this.rect(x + 4, Layout.MARGIN - 4, 2, layout.height - Layout.MARGIN * 2 + 8, '#5d6370');
    this.rect(x - 4, y - 6, 8, h + 12, INK);
    const slide = open ? 18 : 0;
    this.outlineRect(x - 3, y - slide, 7, h / 2, '#9fd6ff');
    this.outlineRect(x - 3, y + h / 2 + slide, 7, h / 2, '#9fd6ff');
    if (open) {
      this.rect(x - 1, y + h / 2 - slide + 2, 3, slide * 2 - 4, '#2a2238');
    }
    this.rect(x - 22, entrance.inside.y - 26, 14, 52, '#7d5ba6');
    this.outlineRect(x - 40, y + 4, 32, 12, '#1f3b2a');
    this.text('EXIT', x - 24, y + 10, { size: 8, color: '#7ee787' });
    this.glow(x - 24, y + 10, 22, '#7ee787', 0.35);
  }

  entrance(layout, open, t) {
    if (layout.horizontal) {
      this.sideEntrance(layout, open);
      return;
    }
    const { entrance, buildingBottom } = layout;
    const x = entrance.x;
    const w = entrance.w;
    const y = buildingBottom;
    this.rect(Layout.MARGIN - 4, y + 4, layout.width - Layout.MARGIN * 2 + 8, 40, '#4b505c');
    this.rect(Layout.MARGIN - 4, y + 4, layout.width - Layout.MARGIN * 2 + 8, 2, '#5d6370');
    this.rect(x - 6, y - 4, w + 12, 8, INK);
    const slide = open ? 18 : 0;
    this.outlineRect(x - slide, y - 3, w / 2, 7, '#9fd6ff');
    this.outlineRect(x + w / 2 + slide, y - 3, w / 2, 7, '#9fd6ff');
    if (open) {
      this.rect(x + w / 2 - slide + 2, y - 1, slide * 2 - 4, 3, '#2a2238');
    }
    this.rect(x + 8, y + 8, w - 16, 12, '#7d5ba6');
    this.text('WELCOME', x + w / 2, y + 14, { size: 8, color: '#f4efe6' });
    this.outlineRect(x + w / 2 - 16, y - 26, 32, 12, '#1f3b2a');
    this.text('EXIT', x + w / 2, y - 20, { size: 8, color: '#7ee787' });
    this.glow(x + w / 2, y - 20, 22, '#7ee787', 0.35);
  }

  cooler(unit, t) {
    const { x, y, w, h } = unit;
    this.oval(x + w / 2, y + h + 2, w / 2 + 2, 3, PALETTE.shadow);
    this.outlineRect(x, y + 18, w, h - 18, '#e9edf2');
    this.rect(x + 4, y + 24, 4, 3, '#e05d5d');
    this.rect(x + w - 8, y + 24, 4, 3, '#4c8bf5');
    this.outlineRect(x + 3, y, w - 6, 20, '#8fd3ff');
    const bubble = Math.floor(t / 700) % 3;
    this.rect(x + 8, y + 12 - bubble * 3, 2, 2, '#ffffff');
  }

  beanbagBack(bag) {
    this.oval(bag.x, bag.y + 6, 22, 6, PALETTE.shadow);
    this.oval(bag.x, bag.y - 10, 18, 14, INK);
    this.oval(bag.x, bag.y - 10, 16, 12, Pixel.shade(bag.color, 0.75));
  }

  beanbagFront(bag) {
    this.oval(bag.x, bag.y + 2, 22, 9, INK);
    this.oval(bag.x, bag.y + 1, 20, 7, bag.color);
    this.oval(bag.x - 6, bag.y - 1, 7, 2, Pixel.shade(bag.color, 1.25));
  }

  stool(point) {
    this.oval(point.x, point.y + 2, 10, 3, PALETTE.shadow);
    this.rect(point.x - 2, point.y - 6, 4, 8, INK);
    this.outlineRect(point.x - 10, point.y - 10, 20, 6, '#8a5a38');
  }

  arcade(cabinet, t, playing, withCat) {
    const { x, y, w, h } = cabinet;
    const cx = x + w / 2;
    this.oval(cx, y + h + 1, w / 2 + 2, 4, PALETTE.shadow);
    this.outlineRect(x, y, w, h, '#4b2f7a');
    this.rect(x + 2, y + 2, 4, h - 4, '#6a47a8');
    const marquee = ['#ff7ab6', '#6ff3ff', '#f2c14e'][Math.floor(t / 700) % 3];
    this.rect(x + 4, y + 4, w - 8, 6, marquee);
    this.glow(cx, y + 7, 16, marquee, 0.3);
    this.rect(x + 4, y + 12, w - 8, 16, INK);
    if (playing) {
      const frame = Math.floor(t / 120);
      this.rect(x + 6, y + 14, w - 12, 12, '#1d2b53');
      this.rect(x + 7 + (frame % 14), y + 22, 3, 3, '#ffec27');
      this.rect(x + 8 + ((frame * 3) % 12), y + 15 + (frame % 5), 2, 2, '#ff004d');
      this.rect(x + 18 - (frame % 10), y + 17, 2, 2, '#00e436');
      this.glow(cx, y + 20, 22, '#6ff3ff', 0.4);
    } else {
      this.rect(x + 6, y + 14, w - 12, 12, Math.floor(t / 900) % 2 ? '#2a1f3d' : '#1d2b53');
      this.text('PLAY', cx, y + 20, { size: 8, color: Math.floor(t / 600) % 2 ? '#f2c14e' : '#6a5a3a' });
    }
    this.rect(x + 2, y + 30, w - 4, 8, '#3a2460');
    this.rect(x + 7, y + 31, 2, 4, INK);
    this.disc(x + 8, y + 31, 2, '#e05d5d');
    this.rect(x + 16, y + 33, 3, 3, '#f2c14e');
    this.rect(x + 21, y + 33, 3, 3, '#6ff3ff');
    if (withCat) {
      const breathe = Math.floor(t / 900) % 2;
      this.sprite('cat', SPRITES.cat, { K: INK, O: PALETTE.cat, d: PALETTE.catDark }, cx, y + 2 + breathe);
      this.zzz(cx + 10, y - 14, t);
    }
  }

  pingPong(table, t, left, right) {
    const { x, y, w, h } = table;
    this.oval(x + w / 2, y + h + 3, w / 2 + 4, 5, PALETTE.shadow);
    this.rect(x + 6, y + h - 2, 4, 6, INK);
    this.rect(x + w - 10, y + h - 2, 4, 6, INK);
    this.outlineRect(x, y, w, h, '#2f7d5b');
    this.rect(x + 2, y + h / 2 - 1, w - 4, 2, '#e9f5ee');
    this.rect(x + w / 2 - 1, y - 4, 2, h + 6, '#e9f5ee');
    this.rect(x + w / 2 - 1, y - 4, 2, 4, INK);
    if (left && right) {
      const phase = (t % HANGOUT.pongMs) / HANGOUT.pongMs;
      const u = phase < 0.5 ? phase * 2 : 2 - phase * 2;
      const bx = x + 4 + u * (w - 8);
      const by = y + h / 2 - 4 - Math.abs(Math.sin(u * Math.PI * 2)) * 14;
      this.oval(bx, y + h / 2 + 2, 3, 1, PALETTE.shadow);
      this.disc(bx, by, 3, '#ffffff');
    }
  }

  boardTable(table) {
    const { x, y, w, h } = table;
    this.oval(x + w / 2, y + h + 3, w / 2 + 2, 4, PALETTE.shadow);
    this.rect(x + 4, y + h - 2, 4, 8, PALETTE.deskLeg);
    this.rect(x + w - 8, y + h - 2, 4, 8, PALETTE.deskLeg);
    this.outlineRect(x, y, w, h, PALETTE.deskTop);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        this.rect(x + 7 + c * 8, y + 3 + r * 5, 8, 5, (r + c) % 2 ? '#f4efe6' : '#5b4636');
      }
    }
    this.disc(x + 15, y + 8, 2, '#e05d5d');
    this.disc(x + 31, y + 18, 2, '#4c8bf5');
    this.disc(x + 23, y + 13, 2, '#4c8bf5');
  }

  heldItem(worker, x, bodyY, t, slot) {
    const item = worker.item;
    if (!item) {
      return;
    }
    if (item === 'mug') {
      const sip = Math.floor((t + Pixel.hash(worker.id) % 4000) / 4000) % 3 === 0 ? -6 : 0;
      const mugX = x + 14;
      const mugY = bodyY - 14 + sip;
      this.outlineRect(mugX, mugY, 10, 10, PALETTE.mug);
      this.rect(mugX + 2, mugY + 2, 6, 2, PALETTE.coffee);
      this.rect(mugX + 10, mugY + 3, 2, 4, INK);
      const rise = Math.floor(t / 220) % 4;
      this.rect(mugX + 4 + (rise % 2) * 2, mugY - 4 - rise * 2, 2, 2, 'rgba(255,255,255,0.65)');
      return;
    }
    if (item === 'mop') {
      const sweep = worker.arrived ? Math.round(Math.sin(t / 260) * 6) : 0;
      this.rect(x + 14, bodyY - 26, 2, 30, '#8a5a38');
      this.rect(x + 8 + sweep, bodyY + 2, 16, 4, '#d9d4cc');
      this.rect(x + 9 + sweep, bodyY + 6, 14, 2, '#b8b2a8');
      if (worker.arrived) {
        this.oval(x + 16, bodyY + 12, 18, 4, 'rgba(159,214,255,0.35)');
      }
      return;
    }
    if (item === 'laptop') {
      this.rect(x - 14, bodyY - 20, 28, 15, '#c3c9d2');
      this.rect(x - 12, bodyY - 18, 24, 11, '#1b2130');
      this.rect(x - 10, bodyY - 16, 8 + (Math.floor(t / 400) % 3) * 4, 1, '#7ee787');
      this.rect(x - 10, bodyY - 13, 12, 1, '#9fd6ff');
      this.rect(x - 16, bodyY - 5, 32, 3, '#8a94a6');
      this.glow(x, bodyY - 13, 14, '#9fd6ff', 0.3);
      return;
    }
    if (item === 'phone') {
      this.rect(x - 4, bodyY - 17, 8, 12, INK);
      this.rect(x - 2, bodyY - 15, 4, 7, Math.floor(t / 1500) % 2 ? '#9fd6ff' : '#ffd1e8');
      this.glow(x, bodyY - 12, 12, '#9fd6ff', 0.35);
      return;
    }
    if (item === 'handheld') {
      this.outlineRect(x - 11, bodyY - 16, 22, 11, '#6b5c94');
      const colors = ['#7ee787', '#ff7ab6', '#6ff3ff', '#f2c14e'];
      this.rect(x - 5, bodyY - 14, 10, 7, colors[Math.floor(t / 250) % colors.length]);
      this.rect(x - 9, bodyY - 12 + (Math.floor(t / 140) % 2), 2, 2, INK);
      this.rect(x + 7, bodyY - 12 + (Math.floor(t / 170) % 2), 2, 2, '#e05d5d');
      this.glow(x, bodyY - 11, 16, '#6ff3ff', 0.4);
      return;
    }
    if (item === 'book') {
      const cover = Pixel.shade(worker.look.shirt, 0.7);
      this.outlineRect(x - 13, bodyY - 18, 26, 13, cover);
      this.rect(x - 11, bodyY - 16, 10, 9, '#fbf7ee');
      this.rect(x + 1, bodyY - 16, 10, 9, Math.floor(t / 5000) % 2 ? '#fbf7ee' : '#efe6d2');
      this.rect(x - 9, bodyY - 13, 6, 1, '#b9b1c4');
      this.rect(x + 3, bodyY - 13, 6, 1, '#b9b1c4');
      this.rect(x - 9, bodyY - 10, 5, 1, '#b9b1c4');
      return;
    }
    if (item === 'cards') {
      this.outlineRect(x - 16, bodyY - 15, 8, 10, '#ffffff');
      this.rect(x - 13, bodyY - 11, 2, 2, '#e05d5d');
      this.outlineRect(x + 8, bodyY - 15, 8, 10, '#ffffff');
      this.rect(x + 11, bodyY - 11, 2, 2, INK);
      return;
    }
    if (item === 'paddle') {
      const side = slot && slot.side ? slot.side : 1;
      const swing = Math.round(Math.sin((t / HANGOUT.pongMs) * Math.PI * 2) * 4);
      const px = x + side * 16;
      this.rect(px - 1, bodyY - 10 + swing, 2, 6, '#8a5a38');
      this.disc(px, bodyY - 14 + swing, 5, '#d64545');
      return;
    }
    if (item === 'stretch') {
      const reach = Math.floor(t / 600) % 2 ? 2 : 0;
      this.rect(x - 16, bodyY - 46 - reach, 4, 16, worker.look.shirt);
      this.rect(x + 12, bodyY - 46 - reach, 4, 16, worker.look.shirt);
      this.rect(x - 16, bodyY - 50 - reach, 4, 4, worker.look.skin);
      this.rect(x + 12, bodyY - 50 - reach, 4, 4, worker.look.skin);
    }
  }

  speech(worker, x, y) {
    if (worker.say) {
      this.bubbles.push({ value: worker.say, x, y, small: true });
    }
  }

  dock(layout) {
    const { x, y } = layout.dock;
    this.oval(x, y + 2, 20, 6, INK);
    this.oval(x, y + 1, 17, 4, '#3c4a63');
  }

  zzz(x, y, t) {
    const drift = (t / 45) % 26;
    this.ctx.globalAlpha = 1 - drift / 26;
    this.text('z', x + drift / 3, y - drift, { size: 8, color: '#ffffff' });
    this.ctx.globalAlpha = 1;
  }

  person(worker, t, slot) {
    const colors = Look.colors(worker.look);
    const lookKey = `${worker.look.hair}${worker.look.skin}${worker.look.shirt}${worker.look.pants}${worker.look.glasses}`;
    const x = Math.round(worker.x);
    const y = Math.round(worker.y);
    const scale = CHARACTER_SCALE;
    const frontRows = worker.look.glasses
      ? SPRITES.personFront.map((row, i) => (i === 5 ? SPRITES.glassesRow : row))
      : SPRITES.personFront;
    const headTop = (bottom, rows) => bottom - rows.length * scale;
    if (worker.isSeated) {
      const typing = worker.mood === 'typing';
      const bob = typing && Math.floor(t / 160) % 2 === 0 ? scale - 1 : 0;
      const bottom = y - 4 + bob;
      this.sprite(`back${lookKey}`, SPRITES.personBack, colors, x, bottom, { scale });
      this.dressUp(worker, x, headTop(bottom, SPRITES.personBack), 'back');
      this.chairBack({ x, y });
      if (worker.mood === 'alert') {
        this.bubble('!', x, headTop(bottom, SPRITES.personBack) - 22, STATUS_COLOR.FAIL);
      }
      return;
    }
    const pose = worker.arrived && worker.pose ? worker.pose : 'walk';
    if (pose === 'sitFront') {
      const bounce = worker.item === 'handheld' && Math.floor(t / 400) % 2 ? 1 : 0;
      const bottom = y + 4 - bounce;
      const top = headTop(bottom, frontRows);
      this.sprite(`front${lookKey}`, frontRows, colors, x, bottom, { scale });
      this.dressUp(worker, x, top, 'front');
      this.heldItem(worker, x, bottom, t, slot);
      this.speech(worker, x, top - 18);
      return;
    }
    if (pose === 'sitBack') {
      const bottom = y - 6;
      const top = headTop(bottom, SPRITES.personBack);
      this.sprite(`back${lookKey}`, SPRITES.personBack, colors, x, bottom, { scale });
      this.dressUp(worker, x, top, 'back');
      this.speech(worker, x, top - 18);
      return;
    }
    this.oval(x, y + 1, 12, 4, PALETTE.shadow);
    const frame = worker.moving ? (Math.floor(t / 150) % 2 ? 'stepA' : 'stepB') : 'stand';
    const lift = worker.moving && frame === 'stepA' ? scale - 1 : 0;
    const bodyY = y - SPRITES.legs.stand.length * scale - lift;
    this.sprite(`legs${frame}${worker.look.pants}`, SPRITES.legs[frame], colors, x, y, { scale });
    if (pose === 'standBack' || (pose === 'walk' && worker.facing === 'back')) {
      const bob = worker.item === 'arcade' && Math.floor(t / 180) % 2 ? 1 : 0;
      const top = headTop(bodyY + bob, SPRITES.personBack);
      this.sprite(`back${lookKey}`, SPRITES.personBack, colors, x, bodyY + bob, { scale });
      this.dressUp(worker, x, top, 'back');
      if (pose === 'standBack' && worker.item === 'arcade') {
        const left = Math.floor(t / 130) % 2 ? 2 : 0;
        const right = Math.floor(t / 170) % 2 ? 2 : 0;
        this.rect(x - 13, bodyY - 18 - left, 4, 8, worker.look.shirt);
        this.rect(x + 9, bodyY - 18 - right, 4, 8, worker.look.shirt);
      }
      this.speech(worker, x, top - 18);
      return;
    }
    const top = headTop(bodyY, frontRows);
    this.sprite(`front${lookKey}`, frontRows, colors, x, bodyY, { scale });
    this.dressUp(worker, x, top, 'front');
    if (pose !== 'walk') {
      this.heldItem(worker, x, bodyY, t, slot);
    }
    this.speech(worker, x, top - 18);
  }

  robot(worker, t, spotForScan, offline) {
    const x = Math.round(worker.x);
    const sleeping = worker.mood === 'sleep';
    const hover = sleeping ? 0 : Math.round(Math.sin(t / 300) * 2);
    const y = Math.round(worker.y) - 6 + hover;
    this.oval(x, Math.round(worker.y) + 1, 8 - hover, 3, PALETTE.shadow);
    const eye = sleeping ? '#3d5a70' : PALETTE.botEye;
    const antenna = offline ? '#f85149' : (Math.floor(t / 400) % 2 ? '#7ee787' : '#2ea043');
    const facingBack = worker.isSeated || (worker.moving && worker.facing === 'back') || worker.mood === 'typing' && worker.arrived;
    const colors = { K: INK, M: PALETTE.bot, m: PALETTE.botDark, D: facingBack ? PALETTE.bot : PALETTE.botFace, C: facingBack ? PALETTE.bot : eye, L: antenna };
    this.sprite(`robot${facingBack}${eye}${antenna}`, SPRITES.robot, colors, x, y, { scale: CHARACTER_SCALE });
    this.nameTag(worker, x, y - SPRITES.robot.length * CHARACTER_SCALE);
    this.glow(x, y - 43, 12, antenna, 0.45);
    if (!facingBack && !sleeping) {
      this.glow(x, y - 30, 18, PALETTE.botEye, 0.25);
    }
    if (spotForScan && worker.arrived && !sleeping) {
      const cx = spotForScan.x + spotForScan.w / 2;
      const top = spotForScan.y - 6;
      this.ctx.globalAlpha = 0.18 + 0.1 * Math.sin(t / 120);
      this.ctx.fillStyle = PALETTE.botEye;
      this.ctx.beginPath();
      this.ctx.moveTo(x, y - 30);
      this.ctx.lineTo(cx - 17, top);
      this.ctx.lineTo(cx + 17, top);
      this.ctx.closePath();
      this.ctx.fill();
      this.ctx.globalAlpha = 1;
      const scanY = top + ((t / 12) % 22);
      this.rect(cx - 17, scanY, 34, 1, 'rgba(111,243,255,0.8)');
    }
    if (sleeping) {
      this.zzz(x + 14, y - 46, t);
    }
    if (worker.mood === 'barista' && worker.arrived) {
      const pour = Math.floor(t / 3000) % 2 === 0;
      this.outlineRect(x + 18, y - 22 + (pour ? -4 : 0), 10, 10, PALETTE.mug);
      this.rect(x + 20, y - 20 + (pour ? -4 : 0), 6, 2, PALETTE.coffee);
    }
    if (worker.say) {
      this.bubbles.push({ value: worker.say, x, y: y - 63, small: true });
    }
    if (worker.mood === 'alert' && worker.arrived) {
      this.bubble('!', x, y - 67, STATUS_COLOR.FAIL);
    }
  }

  nightAndLights(layout, sky) {
    if (sky.night > 0) {
      this.ctx.fillStyle = `rgba(18,20,52,${sky.night})`;
      this.ctx.fillRect(0, 0, layout.width, layout.height);
    }
    const boost = 0.35 + sky.night * 1.6;
    this.ctx.save();
    this.ctx.globalCompositeOperation = 'lighter';
    for (const g of this.glows) {
      const gradient = this.ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.radius);
      const alpha = Math.min(0.9, g.strength * boost);
      gradient.addColorStop(0, Painter.withAlpha(g.color, alpha));
      gradient.addColorStop(1, Painter.withAlpha(g.color, 0));
      this.ctx.fillStyle = gradient;
      this.ctx.fillRect(g.x - g.radius, g.y - g.radius, g.radius * 2, g.radius * 2);
    }
    this.ctx.restore();
  }

  static withAlpha(hex, alpha) {
    const value = parseInt(hex.slice(1), 16);
    return `rgba(${value >> 16},${(value >> 8) & 255},${value & 255},${alpha})`;
  }

  flushTags() {
    for (const tag of this.tags) {
      const w = Math.round(this.textWidth(tag.text, 8)) + 10;
      this.rect(tag.x - w / 2, tag.y - 5, w, 10, 'rgba(43,34,51,0.82)');
      this.rect(tag.x - w / 2, tag.y - 5, 2, 10, tag.color);
      this.text(tag.text, tag.x + 1, tag.y, { size: 8, color: '#f4efe6' });
    }
  }

  flushBubbles(t) {
    this.flushTags();
    let smallShown = 0;
    for (const b of this.bubbles) {
      if (b.small) {
        smallShown += 1;
        if (smallShown > HANGOUT.maxSmallBubbles) {
          continue;
        }
        const w = Math.round(this.textWidth(b.value, 8)) + 12;
        const top = b.y - 14;
        this.outlineRect(b.x - w / 2, top, w, 16, '#ffffff');
        this.rect(b.x - 2, top + 14, 4, 4, INK);
        this.rect(b.x - 1, top + 14, 2, 2, '#ffffff');
        this.text(b.value, b.x, top + 8, { size: 8, color: INK });
        continue;
      }
      const lift = Math.round(Math.sin(t / 250) * 2);
      const top = b.y - 12 + lift;
      this.outlineRect(b.x - 9, top, 18, 18, '#ffffff');
      this.rect(b.x - 2, top + 16, 4, 4, INK);
      this.rect(b.x - 1, top + 16, 2, 2, '#ffffff');
      this.text(b.value, b.x, top + 9, { size: 16, color: b.color });
    }
  }
}

class Hud {
  constructor(element) {
    this.element = element;
  }

  static escape(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  }

  static counts(room) {
    return room.desks.reduce((acc, desk) => ({ ...acc, [desk.status]: (acc[desk.status] || 0) + 1 }), {});
  }

  static latest(room) {
    return room.desks.map((desk) => desk.finishedAt || desk.startedAt).sort().pop();
  }

  statusOf(room, counts) {
    if (room.workday && room.workday.dayDone && !room.busy) {
      const label = { done: 'Done for today', weekend: 'Weekend', early: 'Not in yet', closed: 'Went home' }[room.workday.reason] || 'Away';
      const overtime = counts.FAIL ? ` · ${counts.FAIL} on overtime` : '';
      return { tone: counts.FAIL ? 'bad' : 'quiet', line: `${label} · back ${Clock.short(room.workday.opensAt)}${overtime}` };
    }
    if (room.crew === 'roles') {
      const working = room.desks.filter((desk) => desk.status === 'RUNNING').map((desk) => desk.name);
      return working.length
        ? { tone: 'busy', line: `${working.join(', ')} working` }
        : { tone: 'quiet', line: 'Quiet · reading at desks or on a coffee break' };
    }
    if (room.pulse && room.pulse.state === 'offline') {
      return { tone: 'bad', line: `Scheduler offline · last seen ${Clock.short(room.pulse.lastSeen)}` };
    }
    if (room.busy) {
      const done = room.desks.length - (counts.RUNNING || 0);
      return { tone: 'busy', line: room.pulse ? 'Cycle running' : `Batch running · ${done}/${room.desks.length} done` };
    }
    const tone = counts.FAIL ? 'bad' : (room.desks.length ? 'good' : 'quiet');
    if (room.pulse && room.pulse.state === 'offHours') {
      return { tone, line: `Off hours · next cycle ${Clock.short(room.pulse.nextCycle)}` };
    }
    if (room.pulse) {
      return { tone, line: `Waiting · next cycle ${Clock.short(room.pulse.nextCycle)}` };
    }
    const doneCount = room.workday ? room.workday.doneCount : 0;
    const homeNote = doneCount ? ` · ${doneCount} done for today` : '';
    return { tone, line: `Idle · last run ${Clock.short(Hud.latest(room))}${homeNote}` };
  }

  card(room, focus) {
    const counts = Hud.counts(room);
    const { tone, line } = this.statusOf(room, counts);
    const tally = room.crew === 'roles'
      ? `<span class="run">${counts.RUNNING || 0} working</span><span class="dim">${counts.IDLE || 0} idle</span>`
      : `<span class="pass">${counts.PASS || 0} pass</span><span class="fail">${counts.FAIL || 0} fail</span><span class="run">${counts.RUNNING || 0} running</span>`;
    return Hud.article(room.id, tone, room.title, line, tally, focus);
  }

  static article(id, tone, title, line, tally, focus) {
    const focused = focus === id ? ' focused' : '';
    const hint = focus === id ? 'click to see the whole office' : 'click to zoom in';
    return `<article class="card ${tone}${focused}" data-room="${Hud.escape(id)}" title="${hint}">
      <div class="card-head"><i class="lamp"></i><h2>${Hud.escape(title)}</h2></div>
      <p class="state">${Hud.escape(line)}</p>
      <p class="counts">${tally}</p>
    </article>`;
  }

  socialCard(social, focus) {
    const total = social.coffee + social.game;
    const line = total ? `${social.coffee} in the coffee area · ${social.game} in the gaming room` : 'Empty right now';
    return Hud.article('social', total ? 'good' : 'quiet', 'Coffee & Games', line, `<span class="dim">${total} taking a break</span>`, focus);
  }

  render(snapshot, focus = null, social = { coffee: 0, game: 0 }) {
    this.element.innerHTML = [...snapshot.rooms.map((room) => this.card(room, focus)), this.socialCard(social, focus)].join('');
  }

  static tip(spot) {
    const { desk } = spot;
    if (spot.crew === 'roles') {
      return [
        `<b>${Hud.escape(desk.name)}</b> <span class="dim">${Hud.escape(desk.site)}</span>`,
        `Status ${desk.status === 'RUNNING' ? '<span class="running">working</span>' : '<span class="dim">idle</span>'}`,
        `Last change ${Clock.short(desk.startedAt)}`,
        desk.stepReached ? `<span class="dim">${Hud.escape(desk.stepReached)}</span>` : ''
      ].filter(Boolean).join('<br>');
    }
    const rows = [
      `<b>${Hud.escape(desk.site || desk.code)}</b> <span class="dim">${Hud.escape(desk.label)}</span>`,
      `Status <span class="${desk.status.toLowerCase()}">${Hud.escape(desk.status)}</span>${desk.lastStatus ? ` <span class="dim">· before ${Hud.escape(desk.lastStatus)}</span>` : ''}`,
      desk.stepReached ? `Step ${Hud.escape(desk.stepReached)}` : '',
      desk.attempt ? `Attempt ${desk.attempt}` : '',
      `Started ${Clock.short(desk.startedAt)}${desk.finishedAt ? ` · finished ${Clock.short(desk.finishedAt)}` : ''}`,
      desk.status === 'STALE' ? 'This run never wrote a result.' : '',
      desk.remarks ? `<span class="remarks">${Hud.escape(desk.remarks)}</span>` : '',
      Hud.history(desk.history),
      `<span class="dim">${Hud.troubled(desk) ? 'click: ask Claude why · ' : ''}shift+click: open ${desk.evidence ? 'the failure screenshot' : 'the run folder'}</span>`
    ];
    return rows.filter(Boolean).join('<br>');
  }

  static troubled(desk) {
    return desk.status === 'FAIL' || desk.status === 'STALE';
  }

  static history(days = []) {
    if (!days.length) {
      return '';
    }
    const marks = days.slice(-7).map(({ day, status }) => `<i class="hist ${String(status).toLowerCase()}" title="${Hud.escape(day)} ${Hud.escape(status)}"></i>`).join('');
    return `Last ${Math.min(days.length, 7)} days ${marks}`;
  }

  static askText(spot, roomTitle) {
    const { desk } = spot;
    return [
      `Why did ${desk.code}${desk.site ? ` (${desk.site})` : ''} ${desk.status === 'STALE' ? 'hang with no result' : 'fail'} in ${roomTitle}?`,
      desk.stepReached ? `Step: ${desk.stepReached}` : '',
      desk.attempt ? `Attempt: ${desk.attempt}` : '',
      desk.remarks ? `Remarks: ${desk.remarks}` : '',
      desk.folder ? `Run folder: ${desk.folder}` : '',
      "Investigate with evidence, don't guess. Say whether it's an app, data, environment or test issue."
    ].filter(Boolean).join('\n');
  }
}

class Hangout {
  constructor() {
    this.plans = new Map();
  }

  static between([min, max]) {
    return min + Math.random() * (max - min);
  }

  static any(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  takenBy(exceptId) {
    const taken = new Set();
    for (const [id, plan] of this.plans) {
      if (id !== exceptId && plan.slotId) {
        taken.add(plan.slotId);
      }
    }
    return taken;
  }

  pick(worker, layout, now) {
    const taken = this.takenBy(worker.id);
    const options = layout.slots
      .filter((slot) => !taken.has(slot.id))
      .map((slot) => ({ slot, weight: slot.partner && taken.has(slot.partner) ? HANGOUT.pairWeight : 1 }));
    options.push({ slot: null, weight: HANGOUT.wanderWeight });
    let roll = Math.random() * options.reduce((sum, option) => sum + option.weight, 0);
    const chosen = options.find((option) => (roll -= option.weight) <= 0) || options[options.length - 1];
    const plan = chosen.slot
      ? { slotId: chosen.slot.id, kind: chosen.slot.kind, pose: chosen.slot.pose, item: Hangout.any(chosen.slot.items), until: now + Hangout.between(HANGOUT.stayMs) }
      : { slotId: null, kind: 'wander', pose: 'standFront', item: null, until: now + Hangout.between(HANGOUT.wanderMs), point: null, pauseUntil: null };
    this.plans.set(worker.id, plan);
    return plan;
  }

  release(worker) {
    this.plans.delete(worker.id);
  }

  wander(plan, worker, layout, now) {
    if (!plan.point) {
      plan.point = layout.wanderPoint();
      plan.pauseUntil = null;
      plan.item = null;
      return;
    }
    if (!worker.arrived) {
      return;
    }
    if (plan.pauseUntil === null) {
      plan.pauseUntil = now + Hangout.between(HANGOUT.wanderPauseMs);
      plan.item = Hangout.any(HANGOUT.wanderItems);
      return;
    }
    if (now > plan.pauseUntil) {
      plan.point = layout.wanderPoint();
      plan.pauseUntil = null;
      plan.item = null;
    }
  }

  steer(worker, layout, now) {
    let plan = this.plans.get(worker.id);
    if (!plan || now > plan.until || (plan.slotId && !layout.slotById.has(plan.slotId))) {
      plan = this.pick(worker, layout, now);
    }
    if (plan.kind === 'wander') {
      this.wander(plan, worker, layout, now);
      worker.goTo(plan.point, 'wander', now);
      worker.setActivity({ pose: 'standFront', item: plan.item });
      return;
    }
    worker.goTo(layout.slotById.get(plan.slotId).point, plan.kind, now);
    worker.setActivity({ pose: plan.pose, item: plan.item, slotId: plan.slotId });
  }

  static occupancy(workers) {
    const present = new Map();
    for (const worker of workers) {
      if (worker.slotId && worker.arrived) {
        present.set(worker.slotId, worker);
      }
    }
    return present;
  }

}

class Dialog {
  constructor() {
    this.talks = new Map();
  }

  static fill(text, cast) {
    const tagOf = (worker) => (worker && (worker.tag || worker.name)) || 'MINE';
    return text.replace('{A}', tagOf(cast[0])).replace('{B}', tagOf(cast[1] || cast[0]));
  }

  speak(key, cast, scripts, now, { cooldownMs = DIALOG.cooldownMs, firstDelayMs = 1500 } = {}) {
    if (cast.length === 0) {
      this.talks.delete(key);
      return;
    }
    const castKey = cast.map((worker) => worker.id).join('|');
    let talk = this.talks.get(key);
    if (!talk || talk.castKey !== castKey) {
      talk = { castKey, lines: null, startAt: now + firstDelayMs, lineStart: 0 };
      this.talks.set(key, talk);
    }
    if (!talk.lines) {
      if (now < talk.startAt) {
        return;
      }
      talk.lines = Hangout.any(scripts);
      talk.lineStart = now;
    }
    const index = Math.floor((now - talk.lineStart) / DIALOG.lineMs);
    if (index >= talk.lines.length) {
      talk.lines = null;
      talk.startAt = now + Hangout.between(cooldownMs);
      return;
    }
    if ((now - talk.lineStart) % DIALOG.lineMs > DIALOG.lineMs * 0.85) {
      return;
    }
    const speaker = cast[index % cast.length];
    speaker.say = Dialog.fill(talk.lines[index], cast);
  }

  forget(activeKeys) {
    for (const key of [...this.talks.keys()]) {
      if (!activeKeys.has(key)) {
        this.talks.delete(key);
      }
    }
  }
}

class AfterWork {
  static dayKey() {
    const today = Clock.date();
    return `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
  }

  static mix(value) {
    let h = value >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  }

  static roll(id, salt) {
    return AfterWork.mix(Pixel.hash(`${id}:${AfterWork.dayKey()}:${salt}`)) / 4294967296;
  }

  static between(id, salt, [min, max]) {
    return min + AfterWork.roll(id, salt) * (max - min);
  }

  static modeOf(id) {
    let roll = AfterWork.roll(id, 'mode');
    for (const [mode, weight] of AFTER_WORK.modes) {
      roll -= weight;
      if (roll < 0) {
        return mode;
      }
    }
    return 'stay';
  }

  static plans(room) {
    const plans = new Map();
    const closesAt = room.workday && room.workday.closesAt ? Date.parse(room.workday.closesAt) : Infinity;
    const done = room.deskSpots
      .filter((spot) => spot.desk.doneForToday && spot.desk.doneAt)
      .map((spot) => ({ spot, doneAt: Date.parse(spot.desk.doneAt), mode: AfterWork.modeOf(spot.key) }))
      .sort((a, b) => a.doneAt - b.doneAt);
    const buddies = done.filter((entry) => entry.mode === 'buddies');
    let cluster = [];
    const closeCluster = () => {
      if (cluster.length === 0) {
        return;
      }
      const id = `${room.id}:${cluster[0].spot.key}`;
      const lastDone = Math.max(...cluster.map((entry) => entry.doneAt));
      const leaveAt = Math.min(closesAt - 60000, lastDone + AfterWork.between(id, 'coffee', AFTER_WORK.coffeeBreakMs) + AfterWork.between(id, 'wait', AFTER_WORK.buddyWaitMs));
      cluster.forEach((entry, order) => plans.set(entry.spot.key, { mode: cluster.length > 1 ? 'buddies' : 'leaveNow', group: id, order, gatherAt: leaveAt - AFTER_WORK.gatherLeadMs, leaveAt }));
      cluster = [];
    };
    for (const entry of buddies) {
      if (cluster.length && entry.doneAt - cluster[cluster.length - 1].doneAt > AFTER_WORK.batchGapMs) {
        closeCluster();
      }
      cluster.push(entry);
    }
    closeCluster();
    for (const { spot, doneAt, mode } of done) {
      if (mode === 'buddies') {
        continue;
      }
      const breakEnds = doneAt + AfterWork.between(spot.key, 'coffee', AFTER_WORK.coffeeBreakMs);
      if (mode === 'leaveNow') {
        plans.set(spot.key, { mode, leaveAt: Math.min(closesAt - 60000, breakEnds + AfterWork.between(spot.key, 'now', AFTER_WORK.leaveNowMs)) });
        continue;
      }
      const leaveAt = mode === 'stay'
        ? closesAt - AfterWork.between(spot.key, mode, AFTER_WORK.stayUntilCloseMs)
        : Math.min(closesAt - 60000, breakEnds + AfterWork.between(spot.key, mode, AFTER_WORK.lingerMs));
      plans.set(spot.key, { mode, leaveAt, tiredAt: leaveAt - AFTER_WORK.tiredLeadMs });
    }
    return plans;
  }
}

class OfficeNotifier {
  static TONES = { fail: [660, 440], done: [523, 784], ask: [784, 784] };

  constructor() {
    this.audio = null;
    window.addEventListener('pointerdown', () => this.prepare(), { once: true });
  }

  prepare() {
    try {
      this.audio = this.audio || new (window.AudioContext || window.webkitAudioContext)();
    } catch (error) {
      this.audio = null;
    }
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => null);
    }
  }

  beep(kind) {
    if (!this.audio) {
      return;
    }
    const tones = OfficeNotifier.TONES[kind] || OfficeNotifier.TONES.done;
    tones.forEach((frequency, index) => {
      const oscillator = this.audio.createOscillator();
      const gain = this.audio.createGain();
      const start = this.audio.currentTime + index * 0.16;
      oscillator.type = 'square';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.06, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
      oscillator.connect(gain).connect(this.audio.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.15);
    });
  }

  notify(kind, title, body = '') {
    this.beep(kind);
    if (!document.hidden || !('Notification' in window) || Notification.permission !== 'granted') {
      return;
    }
    try {
      const note = new Notification(title, { body, tag: `qa-office-${kind}-${title}`, silent: true });
      note.onclick = () => {
        window.focus();
        note.close();
      };
    } catch (error) {
      return;
    }
  }
}

class Office {
  constructor({ canvas, hud, tip, floor }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.buffer = document.createElement('canvas');
    this.bufferCtx = this.buffer.getContext('2d');
    this.painter = new Painter();
    this.hud = new Hud(hud);
    this.tip = tip;
    this.floor = floor;
    this.workers = new Map();
    this.botStops = new Map();
    this.hangout = new Hangout();
    this.dialog = new Dialog();
    this.afterWork = new Map();
    this.rounds = new Map();
    this.staff = null;
    this.layout = null;
    this.size = '';
    this.hovered = null;
    this.scale = 1;
    this.bufferScale = 1;
    this.lastFrame = performance.now();
    this.hoverWorkerId = null;
    this.namesMode = Office.saved('qa-office-names', NAME_MODES, 'auto');
    this.viewMode = Office.saved('qa-office-view', VIEW_MODES, 'fit');
    this.focus = null;
    this.orientation = 'vertical';
    this.camera = { x: 0, y: 0, w: 1, h: 1 };
    this.snapshot = null;
    canvas.addEventListener('mousemove', (event) => this.onHover(event));
    canvas.addEventListener('mouseleave', () => this.clearHover());
    canvas.addEventListener('click', (event) => this.onClick(event));
    hud.addEventListener('click', (event) => {
      const card = event.target.closest('[data-room]');
      if (card) {
        this.toggleFocus(card.dataset.room);
      }
    });
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.focus && !['TEXTAREA', 'INPUT'].includes(event.target.tagName)) {
        this.toggleFocus(this.focus);
      }
    });
    window.addEventListener('resize', () => this.resize(true));
    if (window.ResizeObserver) {
      new ResizeObserver(() => this.resize(false)).observe(floor);
    }
  }

  space() {
    const width = this.floor.clientWidth - VIEW.floorPadding * 2;
    const height = Math.max(VIEW.minHeight, window.innerHeight - this.floor.offsetTop - VIEW.belowFloor);
    return { width, height };
  }

  static fitScale(layout, space) {
    return Math.min(space.width / layout.width, space.height / layout.height);
  }

  bestOrientation(rooms) {
    const space = this.space();
    const scores = Layout.ORIENTATIONS.map((orientation) => ({ orientation, scale: Office.fitScale(new Layout(rooms, orientation), space) }));
    const current = scores.find((score) => score.orientation === this.orientation) || scores[0];
    const best = scores.reduce((a, b) => (b.scale > a.scale ? b : a));
    return best.scale > current.scale * VIEW.switchGain ? best.orientation : current.orientation;
  }

  relayout() {
    if (!this.snapshot) {
      return false;
    }
    const orientation = this.bestOrientation(this.snapshot.rooms);
    if (orientation === this.orientation) {
      return false;
    }
    this.orientation = orientation;
    OfficePerson.router = null;
    this.layout = new Layout(this.snapshot.rooms, this.orientation);
    OfficePerson.router = this.layout;
    for (const worker of this.workers.values()) {
      worker.x = null;
      worker.y = null;
      worker.goal = null;
      worker.path = [];
    }
    this.hangout = new Hangout();
    this.rounds.clear();
    this.botStops.clear();
    return true;
  }

  static saved(key, allowed, fallback) {
    try {
      const value = window.localStorage.getItem(key);
      return allowed.includes(value) ? value : fallback;
    } catch (error) {
      return fallback;
    }
  }

  static remember(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      return value;
    }
    return value;
  }

  cycleView() {
    this.viewMode = VIEW_MODES[(VIEW_MODES.indexOf(this.viewMode) + 1) % VIEW_MODES.length];
    Office.remember('qa-office-view', this.viewMode);
    this.resize(true);
    return this.viewMode;
  }

  toggleFocus(id) {
    this.focus = this.focus === id ? null : id;
    this.clearHover();
    if (this.snapshot) {
      this.hud.render(this.snapshot, this.focus, this.socialCounts());
    }
    this.resize(true);
  }

  socialCounts() {
    const counts = { coffee: 0, game: 0 };
    if (!this.layout) {
      return counts;
    }
    for (const worker of this.workers.values()) {
      if (!worker.home && worker.x !== null) {
        const region = this.layout.regionOf(worker);
        if (region in counts) {
          counts[region] += 1;
        }
      }
    }
    return counts;
  }

  toWorld(event) {
    return { x: this.camera.x + event.offsetX / this.scale, y: this.camera.y + event.offsetY / this.scale };
  }

  onClick(event) {
    if (!this.layout) {
      return;
    }
    const spot = this.hovered;
    if (spot && spot.crew !== 'roles') {
      const room = this.layout.rooms.find((candidate) => candidate.id === spot.roomId);
      if (event.shiftKey) {
        window.dispatchEvent(new CustomEvent('qa-office-open', { detail: { room: spot.roomId, label: spot.desk.label, what: spot.desk.evidence ? 'evidence' : 'folder' } }));
        return;
      }
      if (Hud.troubled(spot.desk)) {
        window.dispatchEvent(new CustomEvent('qa-office-ask', { detail: { text: Hud.askText(spot, room ? room.title : spot.roomId) } }));
        return;
      }
    }
    if (this.focus) {
      this.toggleFocus(this.focus);
      return;
    }
    const point = this.toWorld(event);
    const region = this.layout.regionOf(point);
    if (region === 'coffee' || region === 'game') {
      this.toggleFocus('social');
      return;
    }
    if (this.layout.rooms.some((room) => room.id === region)) {
      this.toggleFocus(region);
    }
  }

  cycleNames() {
    this.namesMode = NAME_MODES[(NAME_MODES.indexOf(this.namesMode) + 1) % NAME_MODES.length];
    return Office.remember('qa-office-names', this.namesMode);
  }

  wantsTag(worker) {
    if (worker.id === this.hoverWorkerId) {
      return true;
    }
    if (this.namesMode === 'all') {
      return true;
    }
    if (this.namesMode === 'off') {
      return false;
    }
    if (worker.isSeated) {
      return false;
    }
    return worker.alwaysTag || (worker.isBot && worker.mood !== 'sleep');
  }

  watchFailures(snapshot) {
    const seen = new Map();
    for (const room of snapshot.rooms) {
      if (room.crew === 'roles') {
        continue;
      }
      for (const desk of room.desks) {
        const key = `${room.id}:${desk.label}`;
        seen.set(key, desk.status);
        const before = this.statuses ? this.statuses.get(key) : 'FAIL';
        if (desk.status === 'FAIL' && before && before !== 'FAIL') {
          window.officeNotifier.notify('fail', `${room.title}: ${desk.code} FAILED`, desk.remarks || desk.stepReached || '');
        }
      }
    }
    this.statuses = seen;
  }

  accept(snapshot) {
    OfficePerson.router = null;
    this.staff = snapshot.staff || null;
    this.layout = new Layout(snapshot.rooms, this.orientation);
    OfficePerson.router = this.layout;
    this.snapshot = snapshot;
    if (this.relayout()) {
      this.size = '';
    }
    if (this.focus && this.focus !== 'social' && !this.layout.rooms.some((room) => room.id === this.focus)) {
      this.focus = null;
    }
    this.syncWorkers();
    this.watchFailures(snapshot);
    this.hud.render(snapshot, this.focus, this.socialCounts());
    this.resize(false);
    if (this.hovered) {
      this.hovered = this.layout.allDeskSpots().find((spot) => spot.key === this.hovered.key) || null;
    }
  }

  syncWorkers() {
    const wanted = new Set();
    for (const room of this.layout.rooms) {
      if (room.botName) {
        const id = `${room.id}:bot`;
        wanted.add(id);
        if (!this.workers.has(id)) {
          this.workers.set(id, new OfficePerson(id, { isBot: true, name: room.botName }));
        }
      }
      if (room.crew === 'roaming') {
        continue;
      }
      for (const spot of room.deskSpots) {
        wanted.add(spot.key);
        const existing = this.workers.get(spot.key);
        let worker = existing;
        if (!existing || existing.outfit !== (spot.desk.outfit || null)) {
          worker = new OfficePerson(spot.key, { outfit: spot.desk.outfit || null });
          if (existing) {
            Object.assign(worker, { x: existing.x, y: existing.y, home: existing.home });
          }
          this.workers.set(spot.key, worker);
        }
        worker.name = spot.desk.name || null;
        worker.tag = spot.desk.tag || null;
        worker.alwaysTag = Boolean(spot.desk.alwaysTag);
      }
    }
    for (const member of this.staff ? this.staff.members : []) {
      const id = `staff:${member.id}`;
      wanted.add(id);
      if (!this.workers.has(id) || this.workers.get(id).outfit !== member.outfit) {
        this.workers.set(id, new OfficePerson(id, { outfit: member.outfit, name: member.name }));
      }
      const worker = this.workers.get(id);
      worker.name = member.name;
      worker.tag = member.name;
      worker.alwaysTag = true;
      worker.post = member.post;
    }
    for (const [id, worker] of [...this.workers]) {
      if (!wanted.has(id)) {
        this.hangout.release(worker);
        this.workers.delete(id);
      }
    }
  }

  resize(force) {
    if (!this.layout) {
      return;
    }
    if (this.relayout()) {
      force = true;
    }
    const camera = this.layout.focusBox(this.focus);
    const { width: roomForWidth, height: roomForHeight } = this.space();
    const signature = `${this.layout.width}x${this.layout.height}x${roomForWidth}x${roomForHeight}x${window.devicePixelRatio}x${this.viewMode}x${this.focus}x${this.orientation}`;
    if (!force && signature === this.size) {
      return;
    }
    this.size = signature;
    this.camera = camera;
    const ratio = window.devicePixelRatio || 1;
    const byWidth = roomForWidth / camera.w;
    this.scale = Math.min(VIEW.maxScale, this.viewMode === 'fit' ? Math.min(byWidth, roomForHeight / camera.h) : byWidth);
    const cssWidth = Math.round(camera.w * this.scale);
    const cssHeight = Math.round(camera.h * this.scale);
    this.canvas.style.width = `${cssWidth}px`;
    this.canvas.style.height = `${cssHeight}px`;
    this.canvas.width = Math.round(cssWidth * ratio);
    this.canvas.height = Math.round(cssHeight * ratio);
    this.bufferScale = Math.max(1, Math.round(this.scale * ratio));
    this.buffer.width = this.layout.width * this.bufferScale;
    this.buffer.height = this.layout.height * this.bufferScale;
  }

  planRoaming(room, now) {
    const bot = this.workers.get(`${room.id}:bot`);
    const state = room.pulse ? room.pulse.state : 'waiting';
    bot.scanSpot = null;
    bot.offline = state === 'offline';
    const staffed = room.crew !== 'roaming';
    if (state === 'working' || room.busy) {
      const running = room.deskSpots.filter((spot) => spot.desk.status === 'RUNNING');
      const stops = running.length ? running : room.deskSpots;
      if (stops.length === 0) {
        bot.goTo(this.layout.dock, 'coffee', now);
        return;
      }
      let index = this.botStops.get(room.id) || 0;
      if (bot.arrived && now - bot.arrivedAt > BOT_STOP_MS) {
        index += 1;
        bot.arrivedAt = now;
      }
      this.botStops.set(room.id, index);
      const stop = stops[index % stops.length];
      bot.scanSpot = stop;
      bot.goTo(staffed ? room.monitorSpot : stop.seat, 'typing', now);
      return;
    }
    if (state === 'offline' || state === 'offHours') {
      bot.goTo(this.layout.dock, 'sleep', now);
      return;
    }
    const failing = room.deskSpots.find((spot) => spot.desk.status === 'FAIL');
    if (failing) {
      bot.goTo(staffed ? room.monitorSpot : failing.seat, 'alert', now);
      return;
    }
    bot.goTo(staffed ? room.monitorSpot : this.layout.dock, 'standby', now);
  }

  clean(worker, now) {
    let round = this.rounds.get(worker.id);
    const stops = this.layout.roundStops;
    if (!round) {
      round = { point: stops[Pixel.hash(worker.id) % stops.length], until: 0 };
      this.rounds.set(worker.id, round);
    }
    if (worker.arrived && worker.mood === 'cleaning') {
      if (!round.until) {
        round.until = now + Hangout.between(STAFF.cleanStopMs);
      } else if (now > round.until) {
        round.point = Math.random() < STAFF.socialShare ? this.layout.wanderPoint() : Hangout.any(stops);
        round.until = 0;
      }
    }
    worker.setActivity({ pose: 'standFront', item: 'mop' });
    worker.goTo(round.point, 'cleaning', now);
  }

  planStaff(now) {
    if (!this.staff) {
      return;
    }
    const wall = Clock.nowMs();
    this.staff.members.forEach((member, index) => {
      const worker = this.workers.get(`staff:${member.id}`);
      const post = this.layout.posts[member.post];
      const roams = member.post === 'janitor';
      if (!member.onDuty || (!post && !roams)) {
        this.leave(worker, now);
        return;
      }
      if (!this.arrive(worker, now, index)) {
        return;
      }
      if (roams) {
        this.clean(worker, now);
        return;
      }
      const busyHands = Math.floor((wall + Pixel.hash(member.id)) / 9000) % 3 === 0;
      const item = member.post === 'barista' ? (busyHands ? 'mug' : null) : (busyHands ? 'phone' : null);
      worker.setActivity({ pose: 'standFront', item });
      worker.goTo(post, member.post, now);
    });
  }

  onDuty(post) {
    for (const worker of this.workers.values()) {
      if (worker.post === post && !worker.home && worker.arrived && worker.mood === post) {
        return worker;
      }
    }
    return null;
  }

  static atDeskWhileIdle(key, wall) {
    const offset = Pixel.hash(key) % ROLE_IDLE.cycleMs;
    return (wall + offset) % ROLE_IDLE.cycleMs < ROLE_IDLE.deskMs;
  }

  makeRounds(worker, room, now) {
    const stops = this.layout.roundStops.filter((stop) => stop.roomId !== room.id);
    let round = this.rounds.get(worker.id);
    if (!round) {
      round = { index: Pixel.hash(worker.id) % stops.length, until: 0 };
      this.rounds.set(worker.id, round);
    }
    if (worker.arrived && worker.mood === 'rounds') {
      if (!round.until) {
        round.until = now + Hangout.between(ROLE_IDLE.roundStopMs);
      } else if (now > round.until) {
        round.index = (round.index + 1) % stops.length;
        round.until = 0;
      }
    }
    this.hangout.release(worker);
    worker.setActivity({ pose: 'standFront', item: null });
    worker.goTo(stops[round.index % stops.length], 'rounds', now);
  }

  planIdleRole(worker, spot, room, now, wall) {
    if (spot.desk.whenIdle === 'rounds') {
      this.makeRounds(worker, room, now);
      return;
    }
    this.rounds.delete(worker.id);
    if (spot.desk.whenIdle === 'desk' && Office.atDeskWhileIdle(spot.key, wall)) {
      this.hangout.release(worker);
      worker.setActivity();
      worker.goTo(spot.seat, 'reading', now, spot.key);
      return;
    }
    this.hangout.steer(worker, this.layout, now);
  }

  planPerDesk(room, now) {
    const wall = Clock.nowMs();
    const officeOpen = !room.workday || room.workday.open;
    const plans = AfterWork.plans(room);
    const cycling = Boolean(room.pulse && room.pulse.state === 'working');
    const afterRunMs = (room.deskAfterRunMinutes || 0) * 60000;
    for (const [index, spot] of room.deskSpots.entries()) {
      const worker = this.workers.get(spot.key);
      worker.tired = false;
      worker.group = null;
      const { status } = spot.desk;
      const finished = Date.parse(spot.desk.finishedAt || spot.desk.startedAt) || 0;
      const reviewing = afterRunMs > 0 && wall - finished >= 0 && wall - finished < afterRunMs;
      if (status === 'RUNNING' || status === 'FAIL' || (officeOpen && (cycling || reviewing))) {
        if (!this.arrive(worker, now, index)) {
          continue;
        }
        this.hangout.release(worker);
        worker.setActivity();
        const mood = status === 'FAIL' ? 'alert' : (status === 'RUNNING' || cycling ? 'typing' : 'reading');
        worker.goTo(spot.seat, mood, now, spot.key);
        continue;
      }
      const notInYet = spot.desk.arrivesAt && wall < Date.parse(spot.desk.arrivesAt);
      const plan = plans.get(spot.key);
      if (!officeOpen || notInYet || (plan && wall >= plan.leaveAt)) {
        this.leave(worker, now);
        continue;
      }
      if (!this.arrive(worker, now, index)) {
        continue;
      }
      if (plan && plan.mode === 'buddies' && wall >= plan.gatherAt) {
        this.hangout.release(worker);
        worker.setActivity({ pose: 'standFront' });
        worker.group = plan.group;
        worker.goTo(this.layout.meetPoint(plan.order), 'waiting', now);
        continue;
      }
      if (plan && plan.tiredAt && wall >= plan.tiredAt) {
        this.hangout.release(worker);
        worker.tired = true;
        worker.setActivity({ pose: 'standFront', item: 'stretch' });
        worker.goTo({ x: Math.round(worker.x), y: Math.round(worker.y) }, 'tired', now);
        continue;
      }
      if (room.crew === 'roles' && spot.desk.status === 'IDLE') {
        this.planIdleRole(worker, spot, room, now, wall);
        continue;
      }
      this.hangout.steer(worker, this.layout, now);
    }
  }

  nearest(worker, radius) {
    let best = null;
    for (const other of this.workers.values()) {
      if (other === worker || other.home || other.x === null) {
        continue;
      }
      const distance = Math.hypot(other.x - worker.x, other.y - worker.y);
      if (distance <= radius && (!best || distance < best.distance)) {
        best = { other, distance };
      }
    }
    return best ? best.other : null;
  }

  arrive(worker, now, order) {
    if (!worker.home) {
      return true;
    }
    if (!worker.arriveAt) {
      worker.arriveAt = now + order * HANGOUT.arriveGapMs;
    }
    if (now < worker.arriveAt) {
      return false;
    }
    worker.arriveAt = 0;
    worker.home = false;
    worker.wavedBye = false;
    worker.placeAt(this.layout.exitPoint);
    const morning = Clock.date().getHours() < 11;
    const receptionist = this.onDuty('reception');
    if (receptionist && receptionist !== worker) {
      receptionist.greet(morning ? DIALOG.welcome.morning : DIALOG.welcome.later, now);
      worker.greet(morning ? Hangout.any(DIALOG.morningReply) : 'HI!', now, AFTER_WORK.replyDelayMs);
      return true;
    }
    worker.greet(morning ? 'GOOD MORNING!' : 'HI!', now);
    return true;
  }

  leave(worker, now) {
    worker.arriveAt = 0;
    this.hangout.release(worker);
    worker.setActivity();
    if (worker.home) {
      return;
    }
    if (worker.x === null) {
      worker.goTo(this.layout.exitPoint, 'leaving', now);
      worker.home = true;
      return;
    }
    if (worker.mood !== 'leaving') {
      worker.greet('BYE!', now);
      const neighbour = this.nearest(worker, 150);
      if (neighbour && neighbour.mood !== 'leaving') {
        neighbour.greet(Hangout.any(DIALOG.farewell), now, AFTER_WORK.replyDelayMs);
      }
    }
    worker.goTo(this.layout.exitPoint, 'leaving', now);
    if (worker.arrived) {
      worker.home = true;
    }
  }

  static near(workers, points, radius) {
    return workers.some((worker) => worker.moving && points.some((point) => Math.hypot(worker.x - point.x, worker.y - point.y) < radius));
  }

  openDoors(workers) {
    const open = new Set();
    for (const door of this.layout.doors) {
      if (Office.near(workers, [door.inside, door.outside], 34)) {
        open.add(door.id);
      }
    }
    const { entrance } = this.layout;
    if (Office.near(workers, [entrance.inside, entrance.outside], 40)) {
      open.add('entrance');
    }
    return open;
  }

  plan(now) {
    this.planStaff(now);
    for (const room of this.layout.rooms) {
      if (room.botName) {
        this.planRoaming(room, now);
      }
      if (room.crew !== 'roaming') {
        this.planPerDesk(room, now);
      }
    }
  }

  talk(workers, present, now) {
    for (const worker of workers) {
      worker.say = null;
    }
    const active = new Set();
    const speak = (key, cast, scripts, options) => {
      active.add(key);
      this.dialog.speak(key, cast, scripts, now, options);
    };
    const slotGroups = new Map();
    for (const slot of this.layout.slots) {
      const sitter = slot.group ? present.get(slot.id) : null;
      if (sitter) {
        const entry = slotGroups.get(slot.group) || { slot, cast: [] };
        entry.cast.push(sitter);
        slotGroups.set(slot.group, entry);
      }
    }
    for (const [group, { slot, cast }] of slotGroups) {
      if (cast.length >= (slot.minCast || 2) && DIALOG[slot.script]) {
        speak(`slot:${group}`, cast, DIALOG[slot.script], { cooldownMs: [8000, 18000] });
      }
    }
    const barista = this.onDuty('barista');
    const receptionist = this.onDuty('reception');
    for (const worker of workers) {
      if (worker.mood === 'rounds' && worker.arrived) {
        speak(`rounds:${worker.id}`, [worker], DIALOG.rounds, { cooldownMs: [20000, 40000], firstDelayMs: 800 });
      }
      if (worker.mood === 'cleaning' && worker.arrived) {
        speak(`clean:${worker.id}`, [worker], DIALOG.cleaning, { cooldownMs: [30000, 60000], firstDelayMs: 1500 });
      }
      const nearDoor = Math.hypot(worker.x - this.layout.entrance.inside.x, worker.y - this.layout.entrance.inside.y) < 70;
      if (receptionist && worker !== receptionist && worker.mood === 'leaving' && worker.moving && nearDoor && !worker.wavedBye) {
        worker.wavedBye = true;
        receptionist.greet(Hangout.any(DIALOG.seeYou), now);
      }
    }
    for (const id of ['counter-1', 'counter-2']) {
      const customer = present.get(id);
      if (customer) {
        speak(id, barista ? [customer, barista] : [customer], DIALOG.counter, { cooldownMs: [9000, 18000] });
      }
    }
    const groups = new Map();
    for (const worker of workers) {
      if (worker.group && worker.arrived) {
        groups.set(worker.group, [...(groups.get(worker.group) || []), worker]);
      }
      if (worker.tired) {
        speak(`tired:${worker.id}`, [worker], DIALOG.tired, { cooldownMs: [60000, 90000], firstDelayMs: 300 });
      }
      if (worker.isSeated && worker.mood === 'alert') {
        speak(`overtime:${worker.id}`, [worker], DIALOG.overtime, { cooldownMs: [15000, 30000] });
      }
    }
    for (const [group, cast] of groups) {
      if (cast.length >= 2) {
        speak(`group:${group}`, cast, DIALOG.buddies, { cooldownMs: [60000, 90000], firstDelayMs: 500 });
      }
    }
    this.dialog.forget(active);
    for (const worker of workers) {
      const greeting = worker.greetingNow;
      if (greeting) {
        worker.say = greeting;
      }
    }
  }

  props(now, present) {
    const { painter, layout } = this;
    return [
      { y: layout.counterY + 34, draw: () => painter.counter(layout, now) },
      { y: layout.reception.y + layout.reception.h, draw: () => painter.receptionDesk(layout) },
      ...layout.cafeTables.map((table) => ({ y: table.top + table.h, draw: () => painter.cafeTable(table) })),
      ...layout.arcades.map((cabinet, i) => ({ y: cabinet.y + cabinet.h, draw: () => painter.arcade(cabinet, now, present.has(`arcade-${i + 1}`), i === 0) })),
      { y: layout.pong.y + layout.pong.h, draw: () => painter.pingPong(layout.pong, now, present.get('pong-1'), present.get('pong-2')) },
      { y: layout.foosball.y + layout.foosball.h, draw: () => painter.foosball(layout.foosball, now, present.get('foos-1'), present.get('foos-2')) },
      { y: layout.board.y + layout.board.h, draw: () => painter.boardTable(layout.board) },
      { y: layout.couch.y + 1, draw: () => painter.couchAway(layout.couch) },
      ...layout.beanbags.map((bag) => ({ y: bag.y + 1, draw: () => painter.beanbagFront(bag) })),
      { y: layout.cooler.y + layout.cooler.h, draw: () => painter.cooler(layout.cooler, now) }
    ];
  }

  draw(now) {
    const { painter, layout } = this;
    const ctx = this.bufferCtx;
    ctx.setTransform(this.bufferScale, 0, 0, this.bufferScale, 0, 0);
    ctx.imageSmoothingEnabled = false;
    painter.use(ctx);
    const sky = Sky.now();
    const workers = [...this.workers.values()].filter((worker) => worker.x !== null && !worker.home);
    const occupied = new Set(workers.filter((worker) => worker.isSeated).map((worker) => worker.seatKey));
    painter.rect(0, 0, layout.width, layout.height, PALETTE.backdrop);
    for (const room of layout.rooms) {
      painter.room(room, sky, now);
      for (const spot of room.deskSpots) {
        painter.desk(spot, now, occupied.has(spot.key));
      }
      if (room.deskSpots.length === 0) {
        painter.text('NO RUNS THIS WEEK', room.box.x + room.box.w / 2, room.box.y + room.box.h / 2 + 30, { size: 16, color: PALETTE.muted });
      }
    }
    painter.coffeeShop(layout, sky, now);
    painter.gameRoom(layout, sky, now);
    if (layout.rooms.some((room) => room.botName)) {
      painter.dock(layout);
    }
    painter.hallway(layout, sky, now);
    const openDoors = this.openDoors(workers);
    for (const door of layout.doors) {
      painter.sideDoor(layout, door, openDoors.has(door.id));
    }
    painter.entrance(layout, openDoors.has('entrance'), now);
    const present = Hangout.occupancy(workers);
    this.talk(workers, present, now);
    for (const worker of workers) {
      worker.showTag = this.wantsTag(worker);
    }
    const scene = [
      ...workers.map((worker) => ({
        y: worker.y,
        draw: () => (worker.isBot
          ? painter.robot(worker, now, worker.scanSpot, worker.offline)
          : painter.person(worker, now, worker.slotId ? layout.slotById.get(worker.slotId) : null))
      })),
      ...this.props(now, present)
    ];
    for (const item of scene.sort((a, b) => a.y - b.y)) {
      item.draw();
    }
    painter.nightAndLights(layout, sky);
    for (const spot of layout.allDeskSpots()) {
      painter.deskLabel(spot, this.hovered && this.hovered.key === spot.key);
    }
    painter.flushBubbles(now);
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    const bs = this.bufferScale;
    const cam = this.camera;
    this.ctx.imageSmoothingEnabled = Math.round(cam.w * bs) !== this.canvas.width;
    this.ctx.imageSmoothingQuality = 'high';
    this.ctx.drawImage(this.buffer, cam.x * bs, cam.y * bs, cam.w * bs, cam.h * bs, 0, 0, this.canvas.width, this.canvas.height);
  }

  frame(now) {
    const dt = Math.min(0.1, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    if (this.layout) {
      this.plan(now);
      for (const worker of this.workers.values()) {
        worker.update(dt, now);
      }
      this.draw(now);
    }
    requestAnimationFrame((t) => this.frame(t));
  }

  onHover(event) {
    if (!this.layout) {
      return;
    }
    const { x, y } = this.toWorld(event);
    const person = [...this.workers.values()]
      .filter((worker) => worker.x !== null && !worker.home && Math.abs(worker.x - x) <= 16 && y >= worker.y - 50 && y <= worker.y + 4)
      .sort((a, b) => b.y - a.y)[0];
    this.hoverWorkerId = person ? person.id : null;
    this.hovered = person ? null : this.layout.allDeskSpots().find((spot) => x >= spot.x - 10 && x <= spot.x + spot.w + 10 && y >= spot.y - 18 && y <= spot.y + 98) || null;
    this.canvas.style.cursor = person || this.hovered ? 'pointer' : (this.focus ? 'zoom-out' : 'zoom-in');
    if (!this.hovered) {
      this.tip.hidden = true;
      return;
    }
    this.tip.innerHTML = Hud.tip(this.hovered);
    this.tip.hidden = false;
    const left = Math.min(this.canvas.offsetLeft + event.offsetX + 16, this.floor.clientWidth - this.tip.offsetWidth - 4);
    this.tip.style.left = `${Math.max(4, left)}px`;
    this.tip.style.top = `${this.canvas.offsetTop + event.offsetY + 16}px`;
  }

  clearHover() {
    this.hovered = null;
    this.hoverWorkerId = null;
    this.tip.hidden = true;
  }

  start() {
    requestAnimationFrame((t) => this.frame(t));
  }
}

class Feed {
  constructor(office, linkElement) {
    this.office = office;
    this.link = linkElement;
  }

  setLink(text, tone) {
    this.link.textContent = text;
    this.link.className = `link ${tone}`;
  }

  start() {
    const source = new EventSource(`/events${Clock.query()}`);
    source.onopen = () => this.setLink('live', 'live');
    source.onerror = () => this.setLink('reconnecting… is npm start still running?', 'down');
    source.onmessage = (event) => {
      this.office.accept(JSON.parse(event.data));
      this.setLink(`live · ${Clock.short(Clock.date().toISOString())}${Clock.label()}`, 'live');
    };
  }
}

class NamesToggle {
  constructor(office, button) {
    this.office = office;
    this.button = button;
  }

  render() {
    this.button.textContent = `names: ${this.office.namesMode}`;
  }

  start() {
    this.render();
    this.button.addEventListener('click', () => {
      this.office.cycleNames();
      this.render();
    });
  }
}

class ViewToggle {
  constructor(office, button) {
    this.office = office;
    this.button = button;
  }

  render() {
    this.button.textContent = `view: ${this.office.viewMode}`;
  }

  start() {
    this.render();
    this.button.addEventListener('click', () => {
      this.office.cycleView();
      this.render();
    });
  }
}

class WallClock {
  constructor(element) {
    this.element = element;
  }

  start() {
    const tick = () => {
      this.element.textContent = `${Clock.date().toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}${Clock.label()}`;
    };
    tick();
    setInterval(tick, 1000);
  }
}

window.officeNotifier = new OfficeNotifier();
const office = new Office({
  canvas: document.getElementById('office'),
  hud: document.getElementById('hud'),
  tip: document.getElementById('tip'),
  floor: document.getElementById('floor')
});
office.start();
new Feed(office, document.getElementById('link')).start();
new WallClock(document.getElementById('clock')).start();
new NamesToggle(office, document.getElementById('names')).start();
new ViewToggle(office, document.getElementById('view')).start();
