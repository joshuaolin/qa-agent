const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawn, execFile, execFileSync } = require('child_process');
const ChatHistory = require('./ChatHistory');

class ChatBridge {
  static BINARY = process.platform === 'win32' ? 'claude.exe' : 'claude';
  static DETAIL_MAX = 90;
  static IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];
  static MAX_IMAGES = 6;
  static MAX_IMAGE_BYTES = 5 * 1024 * 1024;
  static STOP_GRACE_MS = 20 * 1000;
  static TURN_EVENTS = ['stream_event', 'assistant', 'control_request'];

  constructor({ enabled = false, cliPath = null, cwd = process.cwd(), addDirs = [], permissionMode = 'manual', model = null, idleMinutes = 30, userName = 'YOU', wakePhrase = 'hey claude', extensionsDir = path.join(os.homedir(), '.vscode', 'extensions') } = {}) {
    this.enabled = enabled;
    this.userName = String(userName).slice(0, 24);
    this.wakePhrase = String(wakePhrase).toLowerCase().replace(/[^a-z ]/g, '').trim().slice(0, 40) || 'hey claude';
    this.cwd = cwd;
    this.addDirs = addDirs;
    this.permissionMode = permissionMode;
    this.model = model;
    this.idleMs = idleMinutes * 60 * 1000;
    this.extensionsDir = extensionsDir;
    this.cli = enabled ? (cliPath || this.findCli()) : null;
    this.history = new ChatHistory({ cwd });
    this.listeners = new Set();
    this.child = null;
    this.sessionId = null;
    this.busy = false;
    this.busySince = null;
    this.pending = new Map();
    this.idleTimer = null;
    this.stopTimer = null;
    this.stopping = false;
    this.tasks = new Set();
  }

  static versionOf(name) {
    const match = /claude-code-(\d+)\.(\d+)\.(\d+)/.exec(name);
    return match ? match.slice(1).map(Number) : null;
  }

  static newerFirst(a, b) {
    for (let i = 0; i < 3; i++) {
      if (a.version[i] !== b.version[i]) {
        return b.version[i] - a.version[i];
      }
    }
    return 0;
  }

  findCli() {
    let entries = [];
    try {
      entries = fs.readdirSync(this.extensionsDir);
    } catch (error) {
      return ChatBridge.BINARY;
    }
    const found = entries
      .map((name) => ({ name, version: ChatBridge.versionOf(name) }))
      .filter((entry) => entry.version)
      .sort(ChatBridge.newerFirst)
      .map((entry) => path.join(this.extensionsDir, entry.name, 'resources', 'native-binary', ChatBridge.BINARY))
      .find((file) => fs.existsSync(file));
    return found || ChatBridge.BINARY;
  }

  static isSessionId(value) {
    return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
  }

  static short(text) {
    const flat = String(text || '').replace(/\s+/g, ' ').trim();
    return flat.length > ChatBridge.DETAIL_MAX ? `${flat.slice(0, ChatBridge.DETAIL_MAX - 1)}…` : flat;
  }

  info() {
    return {
      enabled: this.enabled,
      busy: this.busy,
      busySince: this.busySince,
      running: Boolean(this.child),
      sessionId: this.sessionId,
      cwd: this.cwd,
      permissionMode: this.permissionMode,
      userName: this.userName,
      wakePhrase: this.wakePhrase,
      pending: [...this.pending.values()].map((ask) => ask.event),
      cli: this.cli ? path.basename(path.dirname(path.dirname(path.dirname(this.cli)))) : null
    };
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  emit(event) {
    for (const listener of this.listeners) {
      listener(event);
    }
  }

  setBusy(busy) {
    this.busy = busy;
    this.busySince = busy ? (this.busySince || new Date().toISOString()) : null;
    this.emit({ type: 'state', busy, busySince: this.busySince, sessionId: this.sessionId });
  }

  args(resumeId) {
    return [
      '-p',
      '--input-format', 'stream-json',
      '--output-format', 'stream-json',
      '--include-partial-messages',
      '--verbose',
      '--permission-mode', this.permissionMode,
      '--permission-prompt-tool', 'stdio',
      ...this.addDirs.flatMap((dir) => ['--add-dir', dir]),
      ...(this.model ? ['--model', this.model] : []),
      ...(ChatBridge.isSessionId(resumeId) ? [`--resume=${resumeId}`] : [])
    ];
  }

  write(message) {
    if (!this.child || !this.child.stdin.writable) {
      return false;
    }
    try {
      this.child.stdin.write(`${JSON.stringify(message)}\n`);
      return true;
    } catch (error) {
      this.emit({ type: 'error', message: `Could not reach Claude: ${error.message}` });
      return false;
    }
  }

  start(resumeId) {
    const child = spawn(this.cli, this.args(resumeId), { cwd: this.cwd, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
    this.child = child;
    this.stopping = false;
    this.sessionId = ChatBridge.isSessionId(resumeId) ? resumeId : null;
    this.tasks.clear();
    let buffer = '';
    let stderr = '';
    child.stdin.on('error', (error) => {
      if (this.child === child) {
        this.emit({ type: 'error', message: `Claude stopped reading input: ${error.message}` });
      }
    });
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      buffer += chunk;
      const lines = buffer.split('\n');
      buffer = lines.pop();
      lines.forEach((line) => this.handleLine(line));
    });
    child.stderr.on('data', (chunk) => {
      stderr = `${stderr}${chunk}`.slice(-4000);
    });
    child.on('error', (error) => {
      this.emit({ type: 'error', message: `Could not start Claude: ${error.message}` });
    });
    child.on('close', (code) => {
      if (this.child !== child) {
        return;
      }
      this.handleLine(buffer);
      this.child = null;
      this.clearPending();
      this.tasks.clear();
      clearTimeout(this.stopTimer);
      const wasBusy = this.busy;
      if (wasBusy) {
        this.emit(this.stopping ? { type: 'stopped' } : { type: 'error', message: `Claude stopped unexpectedly (exit ${code}). ${ChatBridge.short(stderr)}` });
      }
      this.stopping = false;
      this.setBusy(false);
    });
  }

  handleLine(line) {
    if (!line || !line.trim()) {
      return;
    }
    let event;
    try {
      event = JSON.parse(line);
    } catch (error) {
      return;
    }
    this.translate(event);
  }

  clearPending() {
    for (const requestId of this.pending.keys()) {
      this.emit({ type: 'answered', requestId, behavior: 'cancelled' });
    }
    this.pending.clear();
  }

  trackTask(event) {
    if (!event.task_id) {
      return;
    }
    if (event.subtype === 'task_started') {
      this.tasks.add(event.task_id);
    } else if (event.status !== 'running') {
      this.tasks.delete(event.task_id);
    }
  }

  translate(event) {
    if (ChatBridge.TURN_EVENTS.includes(event.type) && !this.busy) {
      clearTimeout(this.idleTimer);
      this.setBusy(true);
    }
    if (event.type === 'control_cancel_request' && event.request_id) {
      if (this.pending.delete(event.request_id)) {
        this.emit({ type: 'answered', requestId: event.request_id, behavior: 'cancelled' });
      }
      return;
    }
    if (event.type === 'system' && event.subtype === 'init') {
      if (event.session_id && event.session_id !== this.sessionId) {
        this.sessionId = event.session_id;
        this.emit({ type: 'session', sessionId: this.sessionId });
      }
      return;
    }
    if (event.type === 'system' && (event.subtype === 'task_started' || event.subtype === 'task_notification')) {
      this.trackTask(event);
      this.emit({ type: 'activity', label: event.subtype === 'task_started' ? 'background task started' : 'background task update' });
      return;
    }
    if (event.type === 'stream_event' && event.event) {
      const inner = event.event;
      if (inner.type === 'content_block_delta' && inner.delta && inner.delta.type === 'text_delta') {
        this.emit({ type: 'text', text: inner.delta.text });
      } else if (inner.type === 'content_block_start' && inner.content_block && inner.content_block.type === 'thinking') {
        this.emit({ type: 'activity', label: 'thinking' });
      } else if (inner.type === 'message_stop') {
        this.emit({ type: 'break' });
      }
      return;
    }
    if (event.type === 'assistant' && event.message && Array.isArray(event.message.content)) {
      for (const block of event.message.content) {
        if (block.type === 'tool_use') {
          this.emit({ type: 'tool', name: block.name, detail: ChatHistory.toolDetail(block.input) });
        }
      }
      return;
    }
    if (event.type === 'control_request' && event.request) {
      this.handleControl(event);
      return;
    }
    if (event.type === 'result') {
      const stopped = event.subtype === 'error_during_execution';
      this.emit({ type: 'done', sessionId: event.session_id, stopped, isError: Boolean(event.is_error) && !stopped, turns: event.num_turns || null, error: event.is_error && !stopped ? ChatBridge.short(event.result) : null });
      if (event.session_id) {
        this.sessionId = event.session_id;
      }
      clearTimeout(this.stopTimer);
      this.clearPending();
      this.setBusy(false);
      this.armIdle();
    }
  }

  handleControl(event) {
    const { request } = event;
    if (request.subtype !== 'can_use_tool') {
      this.write({ type: 'control_response', response: { subtype: 'error', request_id: event.request_id, error: `QA Office does not handle ${request.subtype}` } });
      return;
    }
    const question = request.tool_name === 'AskUserQuestion';
    const ask = {
      type: 'ask',
      requestId: event.request_id,
      kind: question ? 'question' : 'permission',
      tool: request.display_name || request.tool_name,
      detail: ChatHistory.toolDetail(request.input) || ChatHistory.inputSummary(request.input),
      reason: ChatBridge.short(request.decision_reason || (request.blocked_path ? `outside the allowed folders: ${request.blocked_path}` : '')),
      questions: question && Array.isArray(request.input.questions) ? request.input.questions : null
    };
    this.pending.set(event.request_id, { event: ask, input: request.input || {} });
    this.emit(ask);
  }

  answer({ requestId, behavior, answers = null }) {
    const ask = this.pending.get(requestId);
    if (!ask) {
      return false;
    }
    this.pending.delete(requestId);
    let response;
    if (behavior === 'allow' && ask.event.kind === 'question') {
      const filled = {};
      for (const item of ask.event.questions || []) {
        const value = answers && answers[item.question];
        if (typeof value === 'string' && value.trim()) {
          filled[item.question] = value.trim().slice(0, 2000);
        }
      }
      response = { behavior: 'allow', updatedInput: { ...ask.input, answers: filled } };
    } else if (behavior === 'allow') {
      response = { behavior: 'allow', updatedInput: ask.input };
    } else {
      response = { behavior: 'deny', message: 'Denied in the QA Office chat.' };
    }
    this.write({ type: 'control_response', response: { subtype: 'success', request_id: requestId, response } });
    this.emit({ type: 'answered', requestId, behavior });
    return true;
  }

  static content(text, images = []) {
    const blocks = [];
    for (const image of images.slice(0, ChatBridge.MAX_IMAGES)) {
      const data = String(image.data || '');
      if (!ChatBridge.IMAGE_TYPES.includes(image.mediaType) || !/^[A-Za-z0-9+/=]+$/.test(data) || data.length * 0.75 > ChatBridge.MAX_IMAGE_BYTES) {
        continue;
      }
      blocks.push({ type: 'image', source: { type: 'base64', media_type: image.mediaType, data } });
    }
    if (text) {
      blocks.push({ type: 'text', text });
    }
    return blocks;
  }

  send({ text = '', images = [], sessionId = null }) {
    const content = ChatBridge.content(String(text).trim(), Array.isArray(images) ? images : []);
    if (!content.length) {
      return { ok: false, status: 400, error: 'Empty message.' };
    }
    const wanted = ChatBridge.isSessionId(sessionId) ? sessionId : null;
    if (this.child && wanted && this.sessionId && wanted !== this.sessionId) {
      if (this.busy) {
        return { ok: false, status: 409, error: 'Another chat is still running. Stop it first.' };
      }
      this.kill();
    }
    if (!this.child) {
      this.start(wanted);
    }
    clearTimeout(this.idleTimer);
    this.emit({ type: 'user', id: crypto.randomUUID(), text: String(text).trim(), images: content.filter((block) => block.type === 'image').length });
    this.write({ type: 'user', message: { role: 'user', content } });
    this.setBusy(true);
    return { ok: true };
  }

  interrupt() {
    if (!this.child || !this.busy) {
      return false;
    }
    this.write({ type: 'control_request', request_id: `stop-${crypto.randomUUID()}`, request: { subtype: 'interrupt' } });
    const child = this.child;
    clearTimeout(this.stopTimer);
    this.stopTimer = setTimeout(() => {
      if (this.busy && this.child === child) {
        this.kill();
        this.emit({ type: 'stopped' });
        this.setBusy(false);
      }
    }, ChatBridge.STOP_GRACE_MS);
    return true;
  }

  armIdle() {
    clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => {
      if (this.busy || this.tasks.size > 0) {
        this.armIdle();
        return;
      }
      this.kill();
    }, this.idleMs);
  }

  reset() {
    if (this.busy) {
      return false;
    }
    this.kill();
    this.sessionId = null;
    this.emit({ type: 'state', busy: false, busySince: null, sessionId: null });
    return true;
  }

  kill() {
    const child = this.child;
    if (!child) {
      return;
    }
    this.stopping = true;
    this.child = null;
    this.clearPending();
    this.tasks.clear();
    clearTimeout(this.stopTimer);
    if (process.platform === 'win32') {
      execFile('taskkill', ['/pid', String(child.pid), '/t', '/f'], () => {});
    } else {
      child.kill('SIGTERM');
    }
  }

  stopNow() {
    const child = this.child;
    if (!child) {
      return;
    }
    try {
      if (process.platform === 'win32') {
        execFileSync('taskkill', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore' });
      } else {
        child.kill('SIGKILL');
      }
    } catch (error) {
      child.kill();
    }
  }
}

module.exports = ChatBridge;
