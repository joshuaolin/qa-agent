const http = require('http');
const fs = require('fs');
const path = require('path');
const OfficeState = require('./OfficeState');

class OfficeServer {
  static ASSETS = {
    '/': ['index.html', 'text/html; charset=utf-8'],
    '/office.js': ['office.js', 'text/javascript; charset=utf-8'],
    '/office.css': ['office.css', 'text/css; charset=utf-8']
  };

  constructor(config, root) {
    this.config = config;
    this.publicDir = path.join(root, 'public');
    this.state = new OfficeState(config);
    this.clients = new Set();
    this.latest = null;
  }

  refresh() {
    this.latest = this.state.snapshot();
    return this.latest;
  }

  sendJson(res, body) {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(body, null, 2));
  }

  sendAsset(res, [file, type]) {
    fs.readFile(path.join(this.publicDir, file), (error, body) => {
      if (error) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(error.message);
        return;
      }
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
      res.end(body);
    });
  }

  push(res, snapshot) {
    res.write(`data: ${JSON.stringify(snapshot)}\n\n`);
  }

  subscribe(req, res) {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-store',
      Connection: 'keep-alive'
    });
    this.clients.add(res);
    this.push(res, this.latest || this.refresh());
    req.on('close', () => this.clients.delete(res));
  }

  broadcast() {
    if (this.clients.size === 0) {
      return;
    }
    const snapshot = this.refresh();
    for (const client of this.clients) {
      this.push(client, snapshot);
    }
  }

  handle(req, res) {
    const { pathname } = new URL(req.url, 'http://localhost');
    if (req.method !== 'GET') {
      res.writeHead(405);
      res.end();
      return;
    }
    if (pathname === '/events') {
      this.subscribe(req, res);
      return;
    }
    if (pathname === '/state') {
      this.sendJson(res, this.refresh());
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
    server.listen(port, host, () => {
      console.log(`QA Office is open at http://${host === '127.0.0.1' ? 'localhost' : host}:${port}  (Ctrl+C to stop)`);
    });
    return server;
  }
}

module.exports = OfficeServer;
