import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOM, ConfigFile, JsonText, ModelKey, PathText } from './lib.mjs';

const HOUR_MS = 3600 * 1000;
const DAY_MS = 24 * HOUR_MS;

class ModelPage {
  constructor(config) {
    this.url = config.sourceUrl;
    this.marker = config.pageMarker;
    this.timeoutMs = config.fetchTimeoutMs;
    this.patterns = config.idPatterns;
  }

  async keys(known) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error(`timeout after ${this.timeoutMs} ms`)), this.timeoutMs);
    try {
      const response = await fetch(this.url, { signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return this.checked(await response.text(), known);
    } finally {
      clearTimeout(timer);
    }
  }

  checked(text, known) {
    if (this.marker && !text.includes(this.marker)) throw new Error(`page has no "${this.marker}": it moved or changed`);
    const keys = ModelPage.parse(text, this.patterns);
    const lost = known.filter((key) => !keys.includes(key));
    if (lost.length > known.length / 2) throw new Error(`page lists only ${known.length - lost.length} of ${known.length} known models`);
    return keys;
  }

  static parse(text, patterns) {
    const keys = new Set();
    for (const pattern of patterns) {
      for (const match of text.matchAll(new RegExp(pattern, 'g'))) keys.add(ModelKey.from(match[1], match[2], match[3]));
    }
    return [...keys].sort();
  }
}

class AgentRoster {
  constructor(dirs) {
    this.dirs = dirs;
  }

  agents() {
    const byName = new Map();
    for (const dir of this.dirs) {
      if (!fs.existsSync(dir)) continue;
      for (const file of fs.readdirSync(dir).filter((name) => name.endsWith('.md'))) {
        const raw = fs.readFileSync(path.join(dir, file), 'utf8');
        const head = (raw.startsWith(BOM) ? raw.slice(BOM.length) : raw).match(/^---\r?\n([\s\S]*?)\r?\n---/);
        if (!head) continue;
        const field = (name) => (head[1].match(new RegExp(`^${name}:\\s*(.+)$`, 'm')) || [])[1]?.trim();
        const name = field('name') || file.replace(/\.md$/, '');
        if (!byName.has(name)) byName.set(name, ModelKey.ofModelLine(field('model')));
      }
    }
    return byName;
  }

  byModel() {
    const groups = new Map();
    for (const [name, model] of this.agents()) {
      if (!groups.has(model)) groups.set(model, []);
      groups.get(model).push(name);
    }
    for (const names of groups.values()) names.sort();
    return groups;
  }
}

class WatchState {
  constructor(file) {
    this.file = file;
  }

  load() {
    try { return JsonText.read(this.file); } catch { return {}; }
  }

  save(state) {
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    fs.writeFileSync(this.file, JSON.stringify(state, null, 2));
  }
}

class ModelWatch {
  constructor(configFile, cwd) {
    this.configFile = configFile;
    this.config = configFile.data;
    this.page = new ModelPage(this.config);
    this.state = new WatchState(PathText.expand(this.config.statePath, cwd));
    this.roster = new AgentRoster(this.config.agentDirs.map((dir) => PathText.expand(dir, cwd)));
  }

  async refresh(force) {
    const state = this.state.load();
    const due = !state.lastCheck || Date.now() - Date.parse(state.lastCheck) >= this.config.checkEveryHours * HOUR_MS;
    if (!force && !due) return state;
    const next = { ...state, lastCheck: new Date().toISOString() };
    try {
      next.found = await this.page.keys(this.config.known);
      next.lastOk = next.lastCheck;
      delete next.lastError;
      delete next.failingSince;
    } catch (error) {
      next.lastError = String(error.message || error);
      next.failingSince = next.failingSince || next.lastCheck;
    }
    this.state.save(next);
    return next;
  }

  unknown(found) {
    const known = new Set(this.config.known);
    const ignored = new Set(this.config.ignoreFamilies);
    return (found || []).filter((key) => !known.has(key) && !ignored.has(ModelKey.family(key)));
  }

  describe(key, groups) {
    const family = ModelKey.family(key);
    const followers = groups.get(family) || [];
    const session = groups.get('session') || [];
    const pinned = [...groups.entries()].filter(([model]) => ModelKey.isPinned(model) && model.startsWith(`claude-${family}-`));
    const parts = [`claude-${key}`];
    if (followers.length) parts.push(`${family} alias agents move to it once Claude Code points the alias there: ${followers.join(', ')}`);
    for (const [model, names] of pinned) {
      parts.push(model === `claude-${key}` ? `pinned to it already: ${names.join(', ')}` : `pinned to ${model}, does not move: ${names.join(', ')}`);
    }
    if (!followers.length && !pinned.length) parts.push(`no agent is on ${family}`);
    if (session.length) parts.push(`no model line (follow the session): ${session.join(', ')}`);
    return parts.join('; ');
  }

  async message(force) {
    const state = await this.refresh(force);
    const lines = [];
    const fresh = this.unknown(state.found);
    if (fresh.length) {
      const groups = this.roster.byModel();
      const tiers = [...groups.entries()].map(([model, names]) => `${model}: ${names.join(', ')}`).join(' | ');
      lines.push(`Model watch: the Claude models page (read ${String(state.lastOk).slice(0, 10)}) lists models not in the known list. Nothing switches by itself.`);
      for (const key of fresh) lines.push(`- ${this.describe(key, groups)}`);
      lines.push(`Agents now: ${tiers}.`);
      lines.push(`Tell the owner in one line and offer an A/B per ${this.config.abProcedure}; after their decision: node "${fileURLToPath(import.meta.url)}" ack ${fresh.join(' ')}`);
    }
    const since = state.lastOk || state.failingSince;
    if (state.lastError && since && Date.now() - Date.parse(since) >= this.config.warnAfterFailedDays * DAY_MS) {
      lines.push(`Model watch could not read ${this.config.sourceUrl} (last error: ${state.lastError}; last good read: ${state.lastOk || 'never'}).`);
    }
    return lines.join('\n');
  }

  ack(keys) {
    const found = new Set(this.state.load().found || []);
    const wanted = [...new Set(keys)];
    const rejected = wanted.filter((key) => !ModelKey.valid(key) || !found.has(key));
    if (rejected.length) throw new Error(`not on the models page at the last read: ${rejected.join(', ')}`);
    const added = wanted.filter((key) => !this.config.known.includes(key));
    if (!added.length) return 'nothing to add';
    this.configFile.saveKnown([...this.config.known, ...added]);
    return `known: added ${added.join(', ')}`;
  }
}

class UsageError extends Error {}

class ModelWatchCli {
  static USAGE = 'usage: model-watch.mjs hook | check [--force] [--config <file>] | ack <id...> [--config <file>]';

  static FLAGS = { hook: [], check: ['--force', '--config'], ack: ['--config'] };

  constructor(argv) {
    this.command = argv[0] || 'check';
    this.args = argv.slice(1);
  }

  parse() {
    const allowed = ModelWatchCli.FLAGS[this.command];
    if (!allowed) throw new UsageError(`unknown command: ${this.command}`);
    const options = { force: false, config: ConfigFile.defaultPath(), keys: [] };
    for (let index = 0; index < this.args.length; index += 1) {
      const arg = this.args[index];
      if (!arg.startsWith('-')) {
        options.keys.push(arg);
        continue;
      }
      if (!allowed.includes(arg)) throw new UsageError(`${this.command} does not take ${arg}`);
      if (arg === '--force') {
        options.force = true;
        continue;
      }
      const value = this.args[index + 1];
      if (!value || value.startsWith('-')) throw new UsageError('--config needs a file');
      options.config = value;
      index += 1;
    }
    if (this.command !== 'ack' && options.keys.length) throw new UsageError(`${this.command} takes no ids: ${options.keys.join(' ')}`);
    if (this.command === 'ack' && !options.keys.length) throw new UsageError('ack needs at least one id');
    return options;
  }

  watch(cwd) {
    return new ModelWatch(new ConfigFile(this.options.config), cwd);
  }

  readStdin() {
    return new Promise((resolve) => {
      let raw = '';
      process.stdin.on('data', (chunk) => { raw += chunk; });
      process.stdin.on('end', () => {
        try { resolve(JsonText.parse(raw.trim() || '{}')); } catch { resolve({}); }
      });
    });
  }

  async hook() {
    try {
      const input = await this.readStdin();
      const cwd = typeof input.cwd === 'string' ? input.cwd : process.cwd();
      const text = await this.watch(cwd).message(false);
      if (!text) return;
      process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } }));
    } catch {
      return;
    }
  }

  async check() {
    const text = await this.watch(process.cwd()).message(this.options.force);
    console.log(text || 'model watch: nothing new');
  }

  ack() {
    console.log(this.watch(process.cwd()).ack(this.options.keys));
  }

  async run() {
    try {
      this.options = this.parse();
      if (this.command === 'hook') return await this.hook();
      if (this.command === 'check') return await this.check();
      return this.ack();
    } catch (error) {
      console.error(error instanceof UsageError ? `${error.message}\n${ModelWatchCli.USAGE}` : error.message);
      process.exitCode = 1;
    }
  }
}

await new ModelWatchCli(process.argv.slice(2)).run();
process.stdout.write('', () => process.exit());
