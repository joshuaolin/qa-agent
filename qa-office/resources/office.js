const path = require('path');

const DATA = process.env.QA_OFFICE_DATA || path.join(__dirname, '..', 'demo-data');
const REPO = path.join(__dirname, '..', '..');
const WEEKDAYS = [1, 2, 3, 4, 5];
const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
const roleDir = (id) => path.join(DATA, 'roles', id);
const SHIFTS = [['06:00', '14:00'], ['14:00', '22:00'], ['22:00', '06:00']];
const crew = (post, outfit, title, names) => names.map((name, index) => ({
  id: `${post}-${index + 1}`,
  name,
  role: `${title}, ${SHIFTS[index][0]}-${SHIFTS[index][1]}`,
  post,
  outfit,
  shift: { from: SHIFTS[index][0], to: SHIFTS[index][1], days: EVERY_DAY }
}));

module.exports = {
  host: '127.0.0.1',
  port: 4321,
  pushEveryMs: 5000,

  chat: {
    enabled: false,
    cwd: REPO,
    addDirs: [],
    permissionMode: 'manual',
    userName: 'YOU',
    wakePhrase: 'hey claude'
  },

  staff: {
    workday: { from: '07:15', homeAfter: '18:30', days: WEEKDAYS },
    members: [
      ...crew('barista', 'barista', 'Barista', ['MILO', 'KIRA', 'AXEL']),
      ...crew('reception', 'receptionist', 'Receptionist', ['RINA', 'JADE', 'NOAH']),
      ...crew('janitor', 'janitor', 'Janitor', ['BRUNO', 'LEO', 'DEX'])
    ]
  },

  rooms: [
    {
      id: 'login',
      title: 'Login Health',
      accent: '#4c8bf5',
      runsDir: path.join(DATA, 'login'),
      recentDays: 7,
      staleRunningMinutes: 15,
      crew: 'perDesk',
      botName: 'LOGIN BOT',
      deskAfterRunMinutes: 3,
      namePrefix: 'LOGIN CHECKER ',
      outfit: 'bluecap',
      workday: { from: '07:30', homeAfter: '21:15', lastRunAfter: '20:30', settleMinutes: 3, days: WEEKDAYS, arriveBetween: ['07:30', '07:58'] },
      pulse: {
        logDir: path.join(DATA, 'login'),
        logPrefix: 'scheduler-',
        aliveWithinMinutes: 40,
        everyMinutes: 30,
        window: { from: '08:00', to: '20:30' }
      }
    },
    {
      id: 'orders',
      title: 'Order Sanity',
      accent: '#2f9e8f',
      runsDir: path.join(DATA, 'orders'),
      recentDays: 7,
      staleRunningMinutes: 30,
      crew: 'perDesk',
      deskAfterRunMinutes: 3,
      namePrefix: 'ORDER CHECKER ',
      outfit: 'headset',
      workday: {
        from: '07:30',
        settleMinutes: 40,
        homeAfter: '18:00',
        days: WEEKDAYS,
        arriveBetween: ['07:35', '08:25'],
        shifts: [{ codes: ['FOXTROT', 'GOLF', 'HOTEL', 'INDIA', 'JULIET'], arriveBetween: ['09:00', '11:10'] }]
      }
    },
    {
      id: 'lab',
      title: 'QA Lab',
      accent: '#b46be0',
      crew: 'roles',
      cols: 4,
      busyWithinMinutes: 15,
      workday: { from: '07:30', homeAfter: '18:00', days: WEEKDAYS, perDesk: false, arriveBetween: ['08:00', '09:30'] },
      roles: [
        { id: 'dev', name: 'CODY', title: 'DEVELOPER', role: 'Developer', outfit: 'hoodie', watch: [{ dir: roleDir('dev') }] },
        { id: 'tc', name: 'TESS', title: 'TEST ANALYST', role: 'Tester: test analyst (test case writing and execution)', outfit: 'cardigan', watch: [{ dir: roleDir('tc') }] },
        { id: 'bugs', name: 'BEN', title: 'BUG INVESTIGATOR', role: 'Bug investigator', outfit: 'detective', watch: [{ dir: roleDir('bugs') }] },
        { id: 'review', name: 'XANDER', title: 'CODE REVIEWER', role: 'Reviewer agent (code reviewer)', outfit: 'reviewer', watch: [{ dir: roleDir('review') }] },
        { id: 'analyst', name: 'ANA', title: 'FAILURE ANALYST', role: 'Failure analyst agent', outfit: 'labcoat', watch: [{ dir: roleDir('analyst') }] },
        { id: 'auto', name: 'GWEN', title: 'AUTOMATION QA', role: 'Tester: automation QA (any Playwright run)', outfit: 'headphones', watch: [{ dir: roleDir('auto') }] },
        { id: 'visual', name: 'VINCE', title: 'VISUAL QA', role: 'Tester: visual QA (UI work, Figma checks, visual compare)', outfit: 'beret', watch: [{ dir: roleDir('visual') }] }
      ]
    },
    {
      id: 'mgmt',
      title: 'Management',
      accent: '#e3b341',
      style: 'executive',
      crew: 'roles',
      cols: 2,
      busyWithinMinutes: 15,
      workday: { from: '07:30', homeAfter: '18:00', days: WEEKDAYS, perDesk: false, arriveBetween: ['07:45', '08:15'] },
      roles: [
        { id: 'chief', name: 'CASEY', title: 'CHIEF OF STAFF', role: 'Chief of Staff (busy while a Claude session is active)', outfit: 'chief', whenIdle: 'rounds', alwaysTag: true, watch: [{ dir: roleDir('chief'), depth: 1 }] },
        { id: 'hr', name: 'HANNA', title: 'AR', role: 'AR agent (AI resources): hires and retires agents (busy while a skill or agent changes)', outfit: 'ar', watch: [{ dir: roleDir('hr'), match: '^SKILL\\.md$', depth: 1 }] }
      ]
    }
  ]
};
