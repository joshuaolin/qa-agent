const CHAT = {
  storageKey: 'qa-office-chat-session',
  maxImages: 6,
  maxImageBytes: 5 * 1024 * 1024,
  verbs: ['Cooking', 'Hatching', 'Brewing', 'Pondering', 'Tinkering', 'Simmering', 'Crafting', 'Noodling', 'Conjuring', 'Whisking', 'Percolating', 'Assembling'],
  verbEveryMs: 2800,
  reconnectMs: 2500
};

class ChatMarkdown {
  static escape(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  }

  static inline(text) {
    return ChatMarkdown.escape(text)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<u title="$2">$1</u>');
  }

  static cells(line) {
    return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());
  }

  static table(rows) {
    const body = rows.filter((row) => !/^\s*\|?\s*:?-{3,}/.test(row));
    const [head, ...rest] = body.map(ChatMarkdown.cells);
    const th = head.map((cell) => `<th>${ChatMarkdown.inline(cell)}</th>`).join('');
    const tr = rest.map((row) => `<tr>${row.map((cell) => `<td>${ChatMarkdown.inline(cell)}</td>`).join('')}</tr>`).join('');
    return `<div class="md-table"><table><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table></div>`;
  }

  static list(items, ordered) {
    const tag = ordered ? 'ol' : 'ul';
    const li = items.map(({ text, depth }) => `<li class="d${Math.min(depth, 3)}">${ChatMarkdown.inline(text)}</li>`).join('');
    return `<${tag}>${li}</${tag}>`;
  }

  static render(text) {
    const lines = String(text).replace(/\r/g, '').split('\n');
    const out = [];
    let paragraph = [];
    const flush = () => {
      if (paragraph.length) {
        out.push(`<p>${paragraph.map(ChatMarkdown.inline).join('<br>')}</p>`);
        paragraph = [];
      }
    };
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.trim().startsWith('```')) {
        flush();
        const code = [];
        for (i += 1; i < lines.length && !lines[i].trim().startsWith('```'); i++) {
          code.push(lines[i]);
        }
        out.push(`<pre>${ChatMarkdown.escape(code.join('\n'))}</pre>`);
        continue;
      }
      if (line.trim().startsWith('|')) {
        flush();
        const rows = [];
        for (; i < lines.length && lines[i].trim().startsWith('|'); i++) {
          rows.push(lines[i]);
        }
        i -= 1;
        out.push(ChatMarkdown.table(rows));
        continue;
      }
      const bullet = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(line);
      if (bullet) {
        flush();
        const ordered = /\d/.test(bullet[2]);
        const items = [];
        for (; i < lines.length; i++) {
          const item = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(lines[i]);
          if (item) {
            items.push({ depth: Math.floor(item[1].length / 2), text: item[3] });
            continue;
          }
          if (lines[i].trim() && /^\s{2,}/.test(lines[i]) && items.length) {
            items[items.length - 1].text += ` ${lines[i].trim()}`;
            continue;
          }
          break;
        }
        i -= 1;
        out.push(ChatMarkdown.list(items, ordered));
        continue;
      }
      const heading = /^#{1,4}\s+(.*)$/.exec(line);
      if (heading) {
        flush();
        out.push(`<h4>${ChatMarkdown.inline(heading[1])}</h4>`);
        continue;
      }
      if (!line.trim()) {
        flush();
        continue;
      }
      paragraph.push(line);
    }
    flush();
    return out.join('');
  }
}

class ChatApi {
  constructor(token) {
    this.token = token;
  }

  headers() {
    return { 'Content-Type': 'application/json', 'X-Office-Token': this.token };
  }

  async refreshToken() {
    try {
      const page = await (await fetch('/', { cache: 'no-store' })).text();
      const match = /name="office-token" content="([0-9a-f]+)"/.exec(page);
      if (match && match[1] !== this.token) {
        this.token = match[1];
        document.querySelector('meta[name="office-token"]').content = this.token;
        window.dispatchEvent(new CustomEvent('office-token', { detail: this.token }));
        return true;
      }
    } catch (error) {
      return false;
    }
    return false;
  }

  async call(path, options, retried = false) {
    const response = await fetch(path, { ...options, headers: this.headers() });
    if (response.status === 403 && !retried && await this.refreshToken()) {
      return this.call(path, options, true);
    }
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(body.error || `HTTP ${response.status}`);
    }
    return body;
  }

  get(path) {
    return this.call(path, { method: 'GET' });
  }

  async turnedOff() {
    try {
      return (await fetch('/chat/info', { headers: this.headers() })).status === 404;
    } catch (error) {
      return false;
    }
  }

  post(path, payload = {}) {
    return this.call(path, { method: 'POST', body: JSON.stringify(payload) });
  }

  events() {
    return new EventSource(`/chat/events?token=${encodeURIComponent(this.token)}`);
  }
}

class ChatComposer {
  constructor({ form, input, tray, panel }, onSubmit) {
    Object.assign(this, { form, input, tray, panel, onSubmit });
    this.images = [];
  }

  static readFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  async add(files) {
    for (const file of files) {
      if (!file.type.startsWith('image/') || this.images.length >= CHAT.maxImages || file.size > CHAT.maxImageBytes) {
        continue;
      }
      const url = await ChatComposer.readFile(file);
      this.images.push({ mediaType: file.type, data: url.split(',')[1], url });
    }
    this.renderTray();
  }

  renderTray() {
    this.tray.innerHTML = '';
    this.tray.hidden = this.images.length === 0;
    this.images.forEach((image, index) => {
      const chip = document.createElement('div');
      chip.className = 'thumb';
      chip.innerHTML = `<img alt="pasted image ${index + 1}"><button type="button" aria-label="Remove image">×</button>`;
      chip.querySelector('img').src = image.url;
      chip.querySelector('button').addEventListener('click', () => {
        this.images.splice(index, 1);
        this.renderTray();
      });
      this.tray.appendChild(chip);
    });
  }

  take() {
    const message = { text: this.input.value.trim(), images: this.images.map(({ mediaType, data }) => ({ mediaType, data })) };
    this.lastTaken = { value: this.input.value, images: this.images };
    this.input.value = '';
    this.images = [];
    this.renderTray();
    return message;
  }

  restore() {
    if (!this.lastTaken) {
      return;
    }
    if (!this.input.value.trim()) {
      this.input.value = this.lastTaken.value;
    }
    this.images = [...this.lastTaken.images, ...this.images];
    this.lastTaken = null;
    this.renderTray();
  }

  start() {
    this.form.addEventListener('submit', (event) => {
      event.preventDefault();
      this.onSubmit();
    });
    this.input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        this.onSubmit();
      }
    });
    this.input.addEventListener('paste', (event) => {
      const files = [...(event.clipboardData ? event.clipboardData.files : [])].filter((file) => file.type.startsWith('image/'));
      if (files.length) {
        event.preventDefault();
        this.add(files);
      }
    });
    this.panel.addEventListener('dragover', (event) => {
      event.preventDefault();
      this.panel.classList.add('dropping');
    });
    this.panel.addEventListener('dragleave', () => this.panel.classList.remove('dropping'));
    this.panel.addEventListener('drop', (event) => {
      event.preventDefault();
      this.panel.classList.remove('dropping');
      this.add([...event.dataTransfer.files]);
    });
  }
}

class ChatSpinner {
  constructor(element) {
    this.element = element;
    this.since = null;
    this.activity = '';
    this.timer = null;
  }

  start(since) {
    this.since = since ? Date.parse(since) : Date.now();
    this.element.hidden = false;
    if (!this.timer) {
      this.timer = setInterval(() => this.render(), 250);
    }
    this.render();
  }

  note(activity) {
    this.activity = activity;
    this.render();
  }

  stop() {
    clearInterval(this.timer);
    this.timer = null;
    this.activity = '';
    this.element.hidden = true;
  }

  render() {
    if (this.since === null) {
      return;
    }
    const seconds = Math.max(0, Math.floor((Date.now() - this.since) / 1000));
    const verb = CHAT.verbs[Math.floor(Date.now() / CHAT.verbEveryMs) % CHAT.verbs.length];
    const frames = ['✶', '✸', '✹', '✺', '✹', '✸'];
    const star = frames[Math.floor(Date.now() / 160) % frames.length];
    const time = seconds >= 60 ? `${Math.floor(seconds / 60)}m ${seconds % 60}s` : `${seconds}s`;
    this.element.textContent = `${star} ${verb}… ${time}${this.activity ? ` · ${this.activity}` : ''}`;
  }
}

class ChatAsks {
  constructor(element, api) {
    this.element = element;
    this.api = api;
    this.cards = new Map();
  }

  clear() {
    this.cards.clear();
    this.element.innerHTML = '';
    this.element.hidden = true;
  }

  remove(requestId) {
    const card = this.cards.get(requestId);
    if (card) {
      card.remove();
      this.cards.delete(requestId);
    }
    this.element.hidden = this.cards.size === 0;
  }

  async reply(requestId, behavior, answers = null) {
    try {
      await this.api.post('/chat/answer', { requestId, behavior, answers });
    } catch (error) {
      this.remove(requestId);
    }
  }

  permissionCard(ask) {
    const card = document.createElement('div');
    card.className = 'ask permission';
    card.innerHTML = `<div class="ask-title">Allow <b></b>?</div><div class="ask-detail"></div><div class="ask-detail ask-reason"></div><div class="ask-buttons"><button type="button" class="toggle deny">deny</button><button type="button" class="toggle allow">allow</button></div>`;
    card.querySelector('b').textContent = ask.tool;
    card.querySelector('.ask-detail').textContent = ask.detail || '(no details sent by Claude)';
    card.querySelector('.ask-reason').textContent = ask.reason ? `why it asks: ${ask.reason}` : '';
    card.querySelector('.allow').addEventListener('click', () => this.reply(ask.requestId, 'allow'));
    card.querySelector('.deny').addEventListener('click', () => this.reply(ask.requestId, 'deny'));
    return card;
  }

  questionCard(ask) {
    const card = document.createElement('div');
    card.className = 'ask question';
    const picks = new Map();
    for (const item of ask.questions || []) {
      const block = document.createElement('div');
      block.className = 'ask-q';
      block.innerHTML = '<div class="ask-title"></div><div class="ask-options"></div><input class="ask-other" type="text" placeholder="Other…">';
      block.querySelector('.ask-title').textContent = item.question;
      const chosen = new Set();
      picks.set(item.question, { chosen, other: block.querySelector('.ask-other') });
      for (const option of item.options || []) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'toggle option';
        button.textContent = option.label;
        button.title = option.description || '';
        button.addEventListener('click', () => {
          if (!item.multiSelect) {
            chosen.clear();
            block.querySelectorAll('.option').forEach((other) => other.classList.remove('picked'));
          }
          if (chosen.has(option.label)) {
            chosen.delete(option.label);
            button.classList.remove('picked');
          } else {
            chosen.add(option.label);
            button.classList.add('picked');
          }
        });
        block.querySelector('.ask-options').appendChild(button);
      }
      card.appendChild(block);
    }
    const buttons = document.createElement('div');
    buttons.className = 'ask-buttons';
    buttons.innerHTML = '<button type="button" class="toggle deny">skip</button><button type="button" class="toggle allow">answer</button>';
    buttons.querySelector('.deny').addEventListener('click', () => this.reply(ask.requestId, 'deny'));
    buttons.querySelector('.allow').addEventListener('click', () => {
      const answers = {};
      for (const [question, { chosen, other }] of picks) {
        const typed = other.value.trim();
        const value = [...chosen, ...(typed ? [typed] : [])].join(', ');
        if (value) {
          answers[question] = value;
        }
      }
      this.reply(ask.requestId, 'allow', answers);
    });
    card.appendChild(buttons);
    return card;
  }

  show(ask) {
    if (this.cards.has(ask.requestId)) {
      return;
    }
    const card = ask.kind === 'question' ? this.questionCard(ask) : this.permissionCard(ask);
    this.cards.set(ask.requestId, card);
    this.element.appendChild(card);
    this.element.hidden = false;
  }
}

class ChatHistoryMenu {
  constructor({ button, menu }, api, onPick) {
    Object.assign(this, { button, menu, api, onPick });
  }

  static ago(iso) {
    const minutes = Math.round((Date.now() - Date.parse(iso)) / 60000);
    if (minutes < 60) {
      return `${Math.max(1, minutes)}m ago`;
    }
    if (minutes < 48 * 60) {
      return `${Math.round(minutes / 60)}h ago`;
    }
    return `${Math.round(minutes / 1440)}d ago`;
  }

  close() {
    this.menu.hidden = true;
  }

  async open(currentId) {
    this.menu.hidden = false;
    this.menu.innerHTML = '<p class="menu-note">loading…</p>';
    try {
      const { sessions } = await this.api.get('/chat/sessions');
      this.menu.innerHTML = '';
      for (const session of sessions) {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = `menu-item${session.id === currentId ? ' current' : ''}`;
        item.innerHTML = '<span class="menu-title"></span><span class="menu-when"></span>';
        item.querySelector('.menu-title').textContent = session.title;
        item.querySelector('.menu-when').textContent = ChatHistoryMenu.ago(session.updated);
        item.addEventListener('click', () => {
          this.close();
          this.onPick(session.id);
        });
        this.menu.appendChild(item);
      }
      if (!sessions.length) {
        this.menu.innerHTML = '<p class="menu-note">no chats yet</p>';
      }
    } catch (error) {
      this.menu.innerHTML = `<p class="menu-note">${ChatMarkdown.escape(error.message)}</p>`;
    }
  }

  start(currentId) {
    this.button.addEventListener('click', (event) => {
      event.stopPropagation();
      if (this.menu.hidden) {
        this.open(currentId());
      } else {
        this.close();
      }
    });
    document.addEventListener('click', (event) => {
      if (!this.menu.hidden && !this.menu.contains(event.target)) {
        this.close();
      }
    });
  }
}

class ChatPanel {
  constructor(elements) {
    this.el = elements;
    this.api = new ChatApi(elements.token);
    this.userName = 'YOU';
    this.mode = 'manual';
    this.loading = false;
    this.backlog = [];
    this.messages = [];
    this.reply = null;
    this.busy = false;
    this.sessionId = ChatPanel.savedSession();
    this.source = null;
    this.pendingPaint = false;
    this.composer = new ChatComposer({ form: elements.form, input: elements.input, tray: elements.tray, panel: elements.panel }, () => this.submit());
    this.spinner = new ChatSpinner(elements.spinner);
    this.asks = new ChatAsks(elements.asks, this.api);
    this.historyMenu = new ChatHistoryMenu({ button: elements.history, menu: elements.menu }, this.api, (id) => this.openSession(id));
  }

  static savedSession() {
    try {
      return window.localStorage.getItem(CHAT.storageKey) || null;
    } catch (error) {
      return null;
    }
  }

  saveSession(id) {
    this.sessionId = id || null;
    try {
      if (this.sessionId) {
        window.localStorage.setItem(CHAT.storageKey, this.sessionId);
      } else {
        window.localStorage.removeItem(CHAT.storageKey);
      }
    } catch (error) {
      return false;
    }
    return true;
  }

  setOpen(open) {
    this.el.panel.hidden = !open;
    document.body.classList.toggle('chat-open', open);
    this.el.toggle.classList.toggle('on', open);
    window.dispatchEvent(new Event('resize'));
    if (open) {
      this.el.input.focus();
      this.scrollDown();
    }
  }

  setBusy(busy, since = null) {
    this.busy = busy;
    this.el.stop.hidden = !busy;
    this.el.fresh.disabled = busy;
    this.el.toggle.classList.toggle('busy', busy);
    this.el.input.placeholder = busy ? 'Add to the current task… (Enter to send)' : 'Ask like in VS Code… paste or drop screenshots (Enter to send, Shift+Enter for a new line)';
    if (busy) {
      this.spinner.start(since);
    } else {
      this.spinner.stop();
    }
  }

  status(text) {
    this.el.status.textContent = text;
  }

  scrollDown() {
    this.el.list.scrollTop = this.el.list.scrollHeight;
  }

  bubble(message) {
    const element = document.createElement('article');
    element.className = `msg ${message.role}`;
    element.innerHTML = '<div class="who"></div><div class="tools"></div><div class="body"></div><div class="meta"></div>';
    element.querySelector('.who').textContent = message.role === 'user' ? this.userName : 'CLAUDE';
    message.element = element;
    this.el.list.appendChild(element);
    this.paint(message);
    return message;
  }

  paint(message) {
    const { element } = message;
    const images = message.images ? `<div class="img-note">[${message.images} image${message.images === 1 ? '' : 's'}]</div>` : '';
    element.querySelector('.body').innerHTML = message.role === 'user'
      ? `${images}${ChatMarkdown.inline(message.text || '').replace(/\n/g, '<br>')}`
      : ChatMarkdown.render(message.text || (message.closed ? '' : '…'));
    element.querySelector('.tools').innerHTML = (message.tools || []).map((tool) => `<div class="tool">▸ <b>${ChatMarkdown.escape(tool.name)}</b> ${ChatMarkdown.escape(tool.detail || '')}</div>`).join('');
    element.querySelector('.meta').textContent = message.meta || '';
    element.classList.toggle('error', Boolean(message.error));
  }

  schedulePaint(message) {
    if (this.pendingPaint) {
      return;
    }
    this.pendingPaint = true;
    requestAnimationFrame(() => {
      this.pendingPaint = false;
      this.paint(message);
      this.scrollDown();
    });
  }

  renderAll() {
    this.el.list.innerHTML = '';
    this.reply = null;
    if (!this.messages.length) {
      const hello = document.createElement('p');
      hello.className = 'hello';
      hello.textContent = `Same Claude, skills, memory and rules as in VS Code, in ${this.mode} mode. Paste or drop screenshots, send more while it works, and answer its questions here. Try: "what's still pending?"`;
      this.el.list.appendChild(hello);
    }
    this.messages.forEach((message) => this.bubble({ ...message, closed: true }));
    this.scrollDown();
  }

  async loadTranscript(id) {
    if (!id) {
      this.messages = [];
      this.renderAll();
      return;
    }
    try {
      const { messages } = await this.api.get(`/chat/transcript?id=${encodeURIComponent(id)}`);
      this.messages = messages;
    } catch (error) {
      this.messages = [];
    }
    this.renderAll();
  }

  openReply() {
    if (!this.reply) {
      const empty = this.el.list.querySelector('.hello');
      if (empty) {
        empty.remove();
      }
      this.reply = this.bubble({ role: 'assistant', text: '', tools: [], closed: false });
    }
    return this.reply;
  }

  closeReply(meta, error = false) {
    if (this.reply) {
      Object.assign(this.reply, { closed: true, meta, error });
      this.paint(this.reply);
      this.reply = null;
      return;
    }
    const last = [...this.el.list.querySelectorAll('.msg.assistant')].pop();
    if (last && !error) {
      last.querySelector('.meta').textContent = meta;
      return;
    }
    Object.assign(this.openReply(), { closed: true, meta, error });
    this.paint(this.reply);
    this.reply = null;
  }

  handle(event) {
    if (event.type === 'hello') {
      this.onHello(event);
      return;
    }
    if (this.loading) {
      this.backlog.push(event);
      return;
    }
    if (event.type === 'session' && event.sessionId) {
      this.saveSession(event.sessionId);
      return;
    }
    if (event.type === 'state') {
      if (event.sessionId) {
        this.saveSession(event.sessionId);
      }
      this.setBusy(event.busy, event.busySince);
      return;
    }
    if (event.type === 'user') {
      const empty = this.el.list.querySelector('.hello');
      if (empty) {
        empty.remove();
      }
      if (this.reply) {
        this.reply.closed = true;
        this.paint(this.reply);
        this.reply = null;
      }
      this.bubble({ role: 'user', text: event.text, images: event.images });
      this.scrollDown();
      return;
    }
    if (event.type === 'text') {
      const reply = this.openReply();
      reply.text += event.text;
      this.spinner.note('writing');
      this.schedulePaint(reply);
      return;
    }
    if (event.type === 'break') {
      if (this.reply && this.reply.text && !this.reply.text.endsWith('\n\n')) {
        this.reply.text += '\n\n';
      }
      return;
    }
    if (event.type === 'tool') {
      const reply = this.openReply();
      reply.tools.push({ name: event.name, detail: event.detail });
      this.spinner.note(`${event.name}${event.detail ? ` ${event.detail}` : ''}`);
      this.schedulePaint(reply);
      return;
    }
    if (event.type === 'activity') {
      this.spinner.note(event.label);
      return;
    }
    if (event.type === 'ask') {
      this.alert('ask', event.kind === 'question' ? 'Claude has a question for you' : `Claude needs your OK: ${event.tool}`, event.detail || '');
      this.asks.show(event);
      this.spinner.note(event.kind === 'question' ? 'waiting for your answer' : `waiting for your OK on ${event.tool}`);
      return;
    }
    if (event.type === 'answered') {
      this.asks.remove(event.requestId);
      this.spinner.note({ allow: 'continuing', cancelled: 'question withdrawn' }[event.behavior] || 'denied, continuing');
      return;
    }
    if (event.type === 'done') {
      if (event.sessionId) {
        this.saveSession(event.sessionId);
      }
      const meta = event.stopped ? 'stopped' : [event.turns ? `${event.turns} turn${event.turns === 1 ? '' : 's'}` : '', event.error ? `error: ${event.error}` : 'done'].filter(Boolean).join(' · ');
      if (!event.stopped) {
        const preview = this.reply && this.reply.text ? this.reply.text.replace(/\s+/g, ' ').slice(0, 120) : '';
        this.alert('done', event.error ? 'Claude hit an error' : 'Claude is done', preview);
      }
      this.closeReply(meta, Boolean(event.error));
      this.asks.clear();
      return;
    }
    if (event.type === 'stopped' || event.type === 'error') {
      this.closeReply(event.type === 'stopped' ? 'stopped' : `error: ${event.message}`, event.type === 'error');
      this.asks.clear();
    }
  }

  async onHello(info) {
    this.loading = true;
    this.backlog = [];
    try {
      this.userName = info.userName || 'YOU';
      this.mode = info.permissionMode || 'manual';
      const badge = document.querySelector('.chat-title .badge');
      if (badge) {
        badge.textContent = `${this.mode} mode`;
      }
      const folder = String(info.cwd || '').split(/[\\/]/).pop();
      this.status(`${info.permissionMode} mode · ${folder}`);
      const id = info.sessionId || this.sessionId;
      if (info.sessionId) {
        this.saveSession(info.sessionId);
      }
      await this.loadTranscript(id);
      this.asks.clear();
      for (const ask of info.pending || []) {
        this.asks.show(ask);
      }
      this.setBusy(info.busy, info.busySince);
      if (info.busy) {
        this.openReply();
      }
    } finally {
      this.loading = false;
      const queued = this.backlog;
      this.backlog = [];
      queued.forEach((event) => this.handle(event));
    }
  }

  connect() {
    if (this.source) {
      this.source.close();
    }
    this.source = this.api.events();
    this.source.onmessage = (message) => this.handle(JSON.parse(message.data));
    this.source.onerror = async () => {
      this.source.close();
      if (await this.api.turnedOff()) {
        this.status('chat is off (chat.enabled in resources/office.js)');
        return;
      }
      this.status('reconnecting…');
      setTimeout(async () => {
        await this.api.refreshToken();
        this.connect();
      }, CHAT.reconnectMs);
    };
  }

  async submit() {
    const message = this.composer.take();
    if (!message.text && !message.images.length) {
      return;
    }
    try {
      await this.api.post('/chat/send', { ...message, sessionId: this.sessionId });
    } catch (error) {
      this.composer.restore();
      this.status(`not sent, your message is back in the box: ${error.message}`);
      return;
    }
    this.el.input.focus();
  }

  async openSession(id) {
    if (this.busy) {
      this.status('stop the current task before opening another chat');
      return;
    }
    this.saveSession(id);
    await this.loadTranscript(id);
    this.status('old chat opened · your next message continues it');
  }

  async newChat() {
    if (this.busy) {
      return;
    }
    try {
      await this.api.post('/chat/new');
    } catch (error) {
      this.status(error.message);
      return;
    }
    this.saveSession(null);
    this.messages = [];
    this.asks.clear();
    this.renderAll();
    this.el.input.focus();
  }

  start() {
    this.renderAll();
    this.composer.start();
    this.historyMenu.start(() => this.sessionId);
    this.el.toggle.addEventListener('click', () => this.setOpen(this.el.panel.hidden));
    this.el.close.addEventListener('click', () => this.setOpen(false));
    this.el.stop.addEventListener('click', () => this.api.post('/chat/stop').catch(() => this.status('could not reach the server to stop')));
    this.el.fresh.addEventListener('click', () => this.newChat());
    window.addEventListener('qa-office-ask', (event) => this.prefill(event.detail.text));
    window.addEventListener('qa-office-open', (event) => this.openEvidence(event.detail));
    this.connect();
  }

  prefill(text) {
    this.setOpen(true);
    this.el.input.value = this.el.input.value.trim() ? `${this.el.input.value.trim()}\n\n${text}` : text;
    this.el.input.focus();
    this.el.input.setSelectionRange(this.el.input.value.length, this.el.input.value.length);
    this.status('question ready · edit it if you like, then press Enter');
  }

  async openEvidence(detail) {
    try {
      const { opened } = await this.api.post('/office/open', detail);
      this.status(`opened ${opened}`);
    } catch (error) {
      this.status(`could not open it: ${error.message}`);
    }
  }

  alert(kind, title, body) {
    if (document.hidden || this.el.panel.hidden) {
      window.officeNotifier.notify(kind, title, body);
    }
  }
}

new ChatPanel({
  panel: document.getElementById('chat'),
  toggle: document.getElementById('chat-toggle'),
  list: document.getElementById('chat-list'),
  form: document.getElementById('chat-form'),
  input: document.getElementById('chat-input'),
  tray: document.getElementById('chat-tray'),
  spinner: document.getElementById('chat-spinner'),
  asks: document.getElementById('chat-asks'),
  stop: document.getElementById('chat-stop'),
  fresh: document.getElementById('chat-new'),
  history: document.getElementById('chat-history'),
  menu: document.getElementById('chat-menu'),
  close: document.getElementById('chat-close'),
  status: document.getElementById('chat-status'),
  token: document.querySelector('meta[name="office-token"]').content
}).start();
