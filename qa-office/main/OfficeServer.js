const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');
const OfficeState = require('./OfficeState');
const ChatBridge = require('./ChatBridge');
const OfficeClock = require('./OfficeClock');

class OfficeServer {
  static ASSETS = {
    '/': ['index.html', 'text/html; charset=utf-8'],
    '/office.js': ['office.js', 'text/javascript; charset=utf-8'],
    '/office.css': ['office.css', 'text/css; charset=utf-8'],
    '/chat.js': ['chat.js', 'text/javascript; charset=utf-8'],
    '/wake.js': ['wake.js', 'text/javascript; charset=utf-8'],
    '/vendor/vosk.js': ['vendor/vosk.js', 'text/javascript; charset=utf-8', 'max-age=86400'],
    '/vendor/wake-model.tar.gz': ['vendor/wake-model.tar.gz', 'application/gzip', 'max-age=86400']
  };

  static TOKEN_MARK = '{{OFFICE_TOKEN}}';
  static MAX_BODY = 48 * 1024 * 1024;
  static OPENERS = { win32: 'explorer.exe', darwin: 'open' };

  constructor(config, root) {
    this.config = config;
    this.publicDir = path.join(root, 'public');
    this.state = new OfficeState(config);
    this.chat = new ChatBridge(config.chat || {});
    this.token = crypto.randomBytes(24).toString('hex');
    this.clients = new Map();
    this.latest = null;
  }

  refresh() {
    this.latest = { ...this.state.snapshot(), clock: OfficeClock.real().describe() };
    return this.latest;
  }

  snapshotFor(clock) {
    if (!clock.simulated) {
      return this.refresh();
    }
    return { ...this.state.snapshot(clock.now()), clock: clock.describe() };
  }

  sendJson(res, body, status = 200) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(body, null, 2));
  }

  sendAsset(res, [file, type, cache = 'no-store']) {
    fs.readFile(path.join(this.publicDir, file), (error, body) => {
      if (error) {
        res.writeHead(error.code === 'ENOENT' ? 404 : 500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(error.code === 'ENOENT' ? 'Not installed.' : error.message);
        return;
      }
      const content = file === 'index.html' ? body.toString('utf8').replace(OfficeServer.TOKEN_MARK, this.token) : body;
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': cache });
      res.end(content);
    });
  }

  push(res, snapshot) {
    res.write(`data: ${JSON.stringify(snapshot)}\n\n`);
  }

  subscribe(req, res, url) {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-store',
      Connection: 'keep-alive'
    });
    const clock = OfficeClock.fromQuery(url.searchParams);
    this.clients.set(res, clock);
    this.push(res, clock.simulated ? this.snapshotFor(clock) : (this.latest || this.refresh()));
    req.on('close', () => this.clients.delete(res));
  }

  broadcast() {
    if (this.clients.size === 0) {
      return;
    }
    let real = null;
    for (const [client, clock] of this.clients) {
      if (clock.simulated) {
        this.push(client, this.snapshotFor(clock));
        continue;
      }
      real = real || this.refresh();
      this.push(client, real);
    }
  }

  allowedHosts() {
    const port = this.config.port;
    return [`localhost:${port}`, `127.0.0.1:${port}`];
  }

  tokenMatches(given) {
    const a = Buffer.from(String(given || ''), 'utf8');
    const b = Buffer.from(this.token, 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }

  trusted(req, url) {
    const hosts = this.allowedHosts();
    if (!hosts.includes(req.headers.host)) {
      return false;
    }
    const origin = req.headers.origin;
    if (origin && !hosts.some((host) => origin === `http://${host}`)) {
      return false;
    }
    const given = req.headers['x-office-token'] || (url.pathname === '/chat/events' ? url.searchParams.get('token') : '');
    return this.tokenMatches(given);
  }

  readBody(req) {
    return new Promise((resolve, reject) => {
      let size = 0;
      const chunks = [];
      req.on('data', (chunk) => {
        size += chunk.length;
        if (size > OfficeServer.MAX_BODY) {
          reject(new Error('Message too long.'));
          req.destroy();
          return;
        }
        chunks.push(chunk);
      });
      req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
      req.on('error', reject);
    });
  }

  async readJson(req) {
    return JSON.parse((await this.readBody(req)) || '{}');
  }

  chatEvents(req, res) {
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    const send = (event) => {
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify(event)}\n\n`);
      }
    };
    send({ type: 'hello', ...this.chat.info() });
    const unsubscribe = this.chat.subscribe(send);
    const ping = setInterval(() => res.write(': ping\n\n'), 25000);
    req.on('close', () => {
      clearInterval(ping);
      unsubscribe();
    });
  }

  async chatPost(req, res, pathname) {
    const body = await this.readJson(req);
    if (pathname === '/chat/send') {
      const result = this.chat.send({ text: body.text, images: body.images, sessionId: body.sessionId });
      this.sendJson(res, result, result.ok ? 200 : result.status);
      return;
    }
    if (pathname === '/chat/answer') {
      const ok = this.chat.answer({ requestId: String(body.requestId || ''), behavior: body.behavior === 'allow' ? 'allow' : 'deny', answers: body.answers && typeof body.answers === 'object' ? body.answers : null });
      this.sendJson(res, { ok }, ok ? 200 : 404);
      return;
    }
    if (pathname === '/chat/stop') {
      this.sendJson(res, { stopped: this.chat.interrupt() });
      return;
    }
    if (pathname === '/chat/new') {
      const ok = this.chat.reset();
      this.sendJson(res, { ok }, ok ? 200 : 409);
      return;
    }
    this.sendJson(res, { error: 'Unknown chat action.' }, 404);
  }

  handleChat(req, res, url) {
    const { pathname } = url;
    if (!this.chat.enabled) {
      this.sendJson(res, { error: 'Chat is turned off in the config.' }, 404);
      return;
    }
    if (!this.trusted(req, url)) {
      this.sendJson(res, { error: 'Not allowed.' }, 403);
      return;
    }
    if (req.method === 'GET') {
      if (pathname === '/chat/info') {
        this.sendJson(res, this.chat.info());
      } else if (pathname === '/chat/events') {
        this.chatEvents(req, res);
      } else if (pathname === '/chat/sessions') {
        this.sendJson(res, { sessions: this.chat.history.sessions() });
      } else if (pathname === '/chat/transcript') {
        this.sendJson(res, { messages: this.chat.history.transcript(url.searchParams.get('id')) });
      } else {
        this.sendJson(res, { error: 'Unknown chat page.' }, 404);
      }
      return;
    }
    if (req.method !== 'POST') {
      res.writeHead(405);
      res.end();
      return;
    }
    this.chatPost(req, res, pathname).catch((error) => {
      if (!res.headersSent) {
        this.sendJson(res, { error: error.message }, 400);
      }
    });
  }
  findDesk(roomId, label) {
    const snapshot = this.latest || this.refresh();
    const room = snapshot.rooms.find((candidate) => candidate.id === roomId);
    return room ? room.desks.find((desk) => desk.label === label) || null : null;
  }

  async openEvidence(req, res, url) {
    if (req.method !== 'POST' || !this.trusted(req, url)) {
      this.sendJson(res, { error: 'Not allowed.' }, 403);
      return;
    }
    let body;
    try {
      body = await this.readJson(req);
    } catch (error) {
      this.sendJson(res, { error: error.message }, 400);
      return;
    }
    const desk = this.findDesk(String(body.room || ''), String(body.label || ''));
    const target = desk && (body.what === 'evidence' && desk.evidence ? desk.evidence : desk.folder);
    if (!target || !fs.existsSync(target)) {
      this.sendJson(res, { error: 'Nothing to open for that desk.' }, 404);
      return;
    }
    const opener = OfficeServer.OPENERS[process.platform] || 'xdg-open';
    const child = spawn(opener, [target], { detached: true, stdio: 'ignore' });
    child.on('error', () => {});
    child.unref();
    this.sendJson(res, { opened: path.basename(target) });
  }

  handle(req, res) {
    if (!this.allowedHosts().includes(req.headers.host)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not allowed.');
      return;
    }
    const url = new URL(req.url, 'http://localhost');
    const { pathname } = url;
    if (pathname.startsWith('/chat/')) {
      this.handleChat(req, res, url);
      return;
    }
    if (pathname === '/office/open') {
      this.openEvidence(req, res, url);
      return;
    }
    if (req.method !== 'GET') {
      res.writeHead(405);
      res.end();
      return;
    }
    if (pathname === '/events') {
      this.subscribe(req, res, url);
      return;
    }
    if (pathname === '/state') {
      this.sendJson(res, this.snapshotFor(OfficeClock.fromQuery(url.searchParams)));
      return;
    }
    const asset = OfficeServer.ASSETS[pathname];
    if (!asset) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    this.sendAsset(res, asset);
  }

  start() {
    const { host, port, pushEveryMs } = this.config;
    const server = http.createServer((req, res) => this.handle(req, res));
    setInterval(() => this.broadcast(), pushEveryMs);
    process.on('exit', () => this.chat.stopNow());
    for (const signal of ['SIGINT', 'SIGTERM', 'SIGBREAK']) {
      process.on(signal, () => {
        this.chat.stopNow();
        process.exit(0);
      });
    }
    server.listen(port, host, () => {
      const chat = this.chat.enabled ? `, chat on (${this.chat.permissionMode} mode, ${this.chat.cwd})` : '';
      console.log(`QA Office is open at http://${host === '127.0.0.1' ? 'localhost' : host}:${port}${chat}  (Ctrl+C to stop)`);
    });
    return server;
  }
}

module.exports = OfficeServer;
