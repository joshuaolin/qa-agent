const path = require('path');

const DATA = process.env.QA_OFFICE_DATA || path.join(__dirname, '..', 'demo-data');
const WEEKDAYS = [1, 2, 3, 4, 5];
const roleDir = (id) => path.join(DATA, 'roles', id);

module.exports = {
  host: '127.0.0.1',
  port: 4321,
  pushEveryMs: 5000,

  staff: {
    workday: { from: '07:15', homeAfter: '18:30', days: WEEKDAYS },
    members: [
      { id: 'barista', name: 'BARISTA', post: 'barista', outfit: 'barista' },
      { id: 'receptionist', name: 'RECEPTIONIST', post: 'reception', outfit: 'receptionist' }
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
        { id: 'dev', name: 'DEVELOPER', role: 'Coding partner', outfit: 'hoodie', watch: [{ dir: roleDir('dev') }] },
        { id: 'tc', name: 'TEST ANALYST', role: 'Test case writer', outfit: 'cardigan', watch: [{ dir: roleDir('tc') }] },
        { id: 'bugs', name: 'BUG INVESTIGATOR', role: 'Bug investigator', outfit: 'detective', watch: [{ dir: roleDir('bugs') }] },
        { id: 'review', name: 'CODE REVIEWER', role: 'Reviewer', outfit: 'reviewer', watch: [{ dir: roleDir('review') }] },
        { id: 'analyst', name: 'FAILURE ANALYST', role: 'Failure analyst', outfit: 'labcoat', watch: [{ dir: roleDir('analyst') }] },
        { id: 'auto', name: 'AUTOMATION QA', role: 'Automation checks', outfit: 'headphones', watch: [{ dir: roleDir('auto') }] },
        { id: 'visual', name: 'VISUAL QA', role: 'Visual QA', outfit: 'beret', watch: [{ dir: roleDir('visual') }] }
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
        { id: 'chief', name: 'CHIEF', title: 'CHIEF OF STAFF', role: 'Chief of Staff', outfit: 'chief', whenIdle: 'rounds', alwaysTag: true, watch: [{ dir: roleDir('chief'), depth: 1 }] },
        { id: 'hr', name: 'HR', role: 'Hires and retires agents', outfit: 'hr', watch: [{ dir: roleDir('hr'), match: '^SKILL\\.md$', depth: 1 }] }
      ]
    }
  ]
};
