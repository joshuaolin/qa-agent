const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const REPO_CONFIG = path.join(__dirname, 'explore.config.json');

class RepoExtra {
  static load(...parts) {
    const file = path.join(ROOT, ...parts);
    return fs.existsSync(file) ? require(file) : null;
  }

  static loadWhereExpected(...parts) {
    const folder = path.join(ROOT, ...parts.slice(0, -1));
    return fs.existsSync(folder) ? require(path.join(ROOT, ...parts)) : null;
  }
}

const EXIT = { OK: 0, STEP_FAILED: 1, ERROR: 2, REFUSED: 3, WAIT: 4 };

class StartUp {
  static load() {
    try {
      return {
        pw: require(require.resolve('@playwright/test', { paths: [ROOT] })),
        SubmissionGuard: RepoExtra.loadWhereExpected('main', 'B2B', 'SubmissionGuard.js') || {
          DANGEROUS_CLICK_TEXT: [],
          BLOCKED_URL_SUBSTRINGS: [],
          looksLikeSubmissionUrl: (value) => SafetyRules.URL_WORDS.some((word) => String(value || '').toLowerCase().includes(word))
        }
      };
    } catch (error) {
      console.error(`explore-step: local setup: ${String(error.message).split('\n')[0]}; nothing was started`);
      process.exit(EXIT.ERROR);
    }
  }
}

const { pw, SubmissionGuard } = StartUp.load();

class ScheduleGate {
  static SCRIPT = path.join(ROOT, 'utilities', 'schedule-guard.js');
  static CONFIG = path.join(ROOT, 'resources', 'schedule-guard.js');

  static check() {
    if (!fs.existsSync(ScheduleGate.SCRIPT)) {
      if (fs.existsSync(ScheduleGate.CONFIG)) {
        throw new RunError(`local setup: ${ScheduleGate.SCRIPT} is missing while its config ${ScheduleGate.CONFIG} exists; restore the script, nothing was started`);
      }
      return { clear: true, text: 'no schedule guard in this repo (no scheduled jobs to protect)' };
    }
    const { spawnSync } = require('child_process');
    const result = spawnSync(process.execPath, [ScheduleGate.SCRIPT, 'check'], { cwd: ROOT, encoding: 'utf8' });
    return { clear: result.status === 0, text: `${result.stdout || ''}${result.stderr || ''}`.trim() };
  }
}

class JsonFile {
  static read(file) {
    const text = fs.readFileSync(file, 'utf8');
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  }
}

class Refusal extends Error {
  constructor(message) {
    super(`refused: ${message}`);
    this.refused = true;
  }
}

class RunError extends Error {}

class Words {
  static normalise(text) {
    return String(text || '').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().replace(/[-_/.+=&?]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  static matcher(words) {
    const escaped = [...new Set(words.map(Words.normalise).filter(Boolean))].map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return new RegExp(`(^|[^\\p{L}\\p{N}])(${escaped.join('|')})($|[^\\p{L}\\p{N}])`, 'iu');
  }
}

class Settings {
  static SAFETY_ONLY_FROM_REPO = ['allowRequests', 'allowHosts'];

  static ADDITIVE = ['blockMethods', 'refuseClickWords', 'refuseUrlWords'];

  static load(extraFile) {
    const repo = JsonFile.read(REPO_CONFIG);
    if (!extraFile || path.resolve(extraFile) === REPO_CONFIG) return repo;
    const extra = JsonFile.read(extraFile);
    const ignored = Settings.SAFETY_ONLY_FROM_REPO.filter((key) => extra[key] !== undefined);
    if (ignored.length) throw new RunError(`${ignored.join(', ')} can only be set in ${path.relative(ROOT, REPO_CONFIG)}, not in --config`);
    const merged = { ...repo, ...extra };
    Settings.ADDITIVE.forEach((key) => { merged[key] = [...(repo[key] || []), ...(extra[key] || [])]; });
    return merged;
  }
}

class SafetyRules {
  static BLOCK_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'];

  static CLICK_WORDS = [
    'submit', 'place order', 'order now', 'buy', 'buy now', 'purchase', 'pay', 'payment', 'checkout', 'check out',
    'finish', 'confirm', 'confirm order', 'reserve', 'book', 'book now', 'book an eye test', 'book a visit', 'book an appointment', 'book appointment',
    'make an appointment', 'request appointment', 'request an appointment', 'schedule a visit', 'schedule an appointment',
    'send', 'send message', 'subscribe', 'unsubscribe', 'sign up', 'signup', 'register', 'join', 'create account',
    'contact us', 'get in touch', 'delete', 'remove account', 'delete account', 'log out', 'logout', 'sign out', 'donate',
    'complete order', 'finalize order', 'finalise order', 'finalize', 'finalise', 'pay now', 'confirm and pay'
  ];

  static URL_WORDS = [
    'logout', 'log out', 'sign out', 'signout', 'subscribe', 'unsubscribe', 'register', 'signup', 'sign up', 'newsletter',
    'appointment', 'booking', 'form response', 'post json', 'delete', 'place order', 'placeorder', 'checkout', 'submit', 'finalize', 'finalise'
  ];

  constructor(config, startUrl) {
    this.blockMethods = new Set([...SafetyRules.BLOCK_METHODS, ...(config.blockMethods || [])].map((m) => m.toUpperCase()));
    this.allowRequests = (config.allowRequests || []).map((p) => new RegExp(p, 'i'));
    this.clickWords = Words.matcher([...SafetyRules.CLICK_WORDS, ...SubmissionGuard.DANGEROUS_CLICK_TEXT, ...(config.refuseClickWords || [])]);
    this.urlWords = Words.matcher([...SafetyRules.URL_WORDS, ...SubmissionGuard.BLOCKED_URL_SUBSTRINGS, ...(config.refuseUrlWords || [])]);
    this.hosts = new Set([new URL(startUrl).host, ...(config.allowHosts || [])]);
  }

  clickHit(info) {
    const hit = Words.normalise(info.text).match(this.clickWords);
    if (hit) return hit[2];
    const attribute = (info.attributes || []).find((value) => SubmissionGuard.looksLikeSubmissionUrl(value));
    return attribute ? `"${attribute}" in an id, name or data-test` : null;
  }

  static decoded(value, strict) {
    try {
      return decodeURIComponent(value);
    } catch (error) {
      if (strict) throw new Refusal(`the address "${String(value).slice(0, 120)}" cannot be decoded`);
      return value;
    }
  }

  urlHit(url, strict) {
    let parsed;
    try {
      parsed = new URL(url);
    } catch (error) {
      if (strict) throw new Refusal(`"${String(url).slice(0, 120)}" is not an address`);
      return null;
    }
    const hit = Words.normalise(SafetyRules.decoded(`${parsed.pathname} ${parsed.search}`, strict)).match(this.urlWords);
    return hit ? hit[2] : null;
  }

  checkNavigation(url) {
    let parsed;
    try {
      parsed = new URL(url);
    } catch (error) {
      throw new Refusal(`"${String(url).slice(0, 120)}" is not an address`);
    }
    if (!/^https?:$/.test(parsed.protocol)) throw new Refusal(`only http and https addresses are opened, not ${parsed.protocol}`);
    if (!this.hosts.has(parsed.host)) throw new Refusal(`${parsed.host} is not the site under test (${[...this.hosts].join(', ')})`);
    const hit = this.urlHit(url, true);
    if (hit) throw new Refusal(`the address ${url} contains "${hit}", which looks like a submit, order, sign-up, booking, sign-out or delete address`);
  }
}

class NetworkGuard {
  constructor(rules) {
    this.rules = rules;
    this.blocked = [];
    this.blockedUrls = new Set();
    this.allowed = [];
    this.popups = [];
  }

  static PAGE_FILES = new Set(['image', 'stylesheet', 'font', 'media']);

  reason(request) {
    const allowed = this.rules.allowRequests.some((p) => p.test(request.url()));
    if (this.rules.blockMethods.has(request.method())) return allowed ? null : 'method';
    if (request.method() === 'GET' && NetworkGuard.PAGE_FILES.has(request.resourceType())) return null;
    const hit = this.rules.urlHit(request.url(), false);
    if (hit) return allowed ? null : `address word "${hit}"`;
    return null;
  }

  async attach(context, onPage) {
    await context.route('**/*', (route) => {
      const request = route.request();
      const line = `${request.method()} ${request.url().split('?')[0]}`;
      const reason = this.reason(request);
      if (!reason) {
        if (this.rules.blockMethods.has(request.method())) this.allowed.push(line);
        return route.continue();
      }
      this.blocked.push(`${line} (${reason})`);
      this.blockedUrls.add(request.url().split('?')[0]);
      return route.abort('blockedbyclient');
    });
    await context.routeWebSocket(/.*/, (ws) => {
      this.blocked.push(`WEBSOCKET ${ws.url().split('?')[0]}`);
      ws.close();
    });
    context.on('page', (page) => onPage(page));
  }

  causedBy(line) {
    return /ERR_BLOCKED_BY_CLIENT/i.test(line) || [...this.blockedUrls].some((url) => line.includes(url));
  }

  blockedImage(src) {
    return this.blockedUrls.has(String(src).split('?')[0]);
  }
}

class Target {
  static locate(page, target) {
    if (typeof target === 'string') return page.locator(target).first();
    if (target.role) return page.getByRole(target.role, target.name ? { name: target.name, exact: !!target.exact } : {}).first();
    if (target.text) return page.getByText(target.text, { exact: !!target.exact }).first();
    if (target.label) return page.getByLabel(target.label).first();
    if (target.placeholder) return page.getByPlaceholder(target.placeholder).first();
    throw new RunError(`target needs a selector string or one of role, text, label, placeholder: ${JSON.stringify(target)}`);
  }

  static check(target, i) {
    if (typeof target === 'string' && target) return;
    if (target && typeof target === 'object' && ['role', 'text', 'label', 'placeholder'].some((k) => target[k])) return;
    throw new RunError(`step ${i + 1}: target needs a selector string or one of role, text, label, placeholder: ${JSON.stringify(target)}`);
  }
}

class ControlCheck {
  static describe(el) {
    const clickable = el.closest('a, button, summary, label, [role=button], [role=link], [role=menuitem], [role=tab], [role=option], input[type=submit], input[type=button], input[type=image], input[type=reset]') || el;
    const form = el.form || clickable.form || clickable.closest('form');
    const tag = clickable.tagName.toLowerCase();
    const type = (clickable.getAttribute('type') || '').toLowerCase();
    const submits = !!form && ((tag === 'button' && (type === '' || type === 'submit')) || (tag === 'input' && (type === 'submit' || type === 'image')));
    const method = String(clickable.getAttribute('formmethod') || (form && form.getAttribute('method')) || 'get').toLowerCase();
    const action = clickable.getAttribute('formaction') || (form && form.getAttribute('action')) || '';
    const valueOf = (node) => (node.type === 'password' ? '' : node.value);
    const parts = (node) => [node.innerText, valueOf(node), node.getAttribute('aria-label'), node.getAttribute('title'), node.id, node.getAttribute('name'), node.getAttribute('data-test'), node.getAttribute('data-testid'), node.getAttribute('href')];
    const nodes = clickable === el ? [el] : [el, clickable];
    const text = nodes.flatMap(parts).filter(Boolean).join(' ').replace(/\s+/g, ' ').slice(0, 400);
    const attributes = nodes.flatMap((node) => [node.id, node.getAttribute('name'), node.getAttribute('data-test'), node.getAttribute('data-testid')]).filter(Boolean).map((v) => v.toLowerCase());
    return { text, attributes, submits, inForm: !!form, method, action, href: clickable.getAttribute('href') || '' };
  }
}

class StepRunner {
  static ACTIONS = {
    goto: ['url'], back: [], scroll: [], wait: [], press: ['key'], fill: ['target', 'value'], select: ['target', 'value'], hover: ['target'], click: ['target']
  };

  static SUBMIT_KEYS = new Set(['enter', 'numpadenter', ' ', 'space']);

  static validate(steps) {
    steps.forEach((step, i) => {
      const fields = StepRunner.ACTIONS[step && step.action];
      if (!fields) throw new RunError(`step ${i + 1}: unknown action "${step && step.action}" (known: ${Object.keys(StepRunner.ACTIONS).join(', ')})`);
      const missing = fields.filter((f) => step[f] === undefined || step[f] === null || (f !== 'value' && step[f] === ''));
      if (missing.length) throw new RunError(`step ${i + 1} (${step.action}) needs ${missing.join(', ')}`);
      if (fields.includes('target')) Target.check(step.target, i);
    });
  }

  static isSubmitKey(key) {
    const last = String(key).split('+').pop();
    return StepRunner.SUBMIT_KEYS.has((last === '' ? ' ' : last).toLowerCase());
  }

  constructor(page, rules, secrets, config) {
    this.page = page;
    this.rules = rules;
    this.secrets = secrets;
    this.timeoutMs = config.stepTimeoutMs || 15000;
    this.masked = [];
  }

  judge(info, what) {
    const hit = this.rules.clickHit(info);
    if (hit) throw new Refusal(`${what} "${info.text.slice(0, 120)}": it contains ${hit.startsWith('"') ? hit : `"${hit}"`}, which looks like a submit, order, payment, booking, sign-up, sign-out or delete control`);
    if ((info.submits || what.startsWith('pressing')) && info.inForm && info.method !== 'get') throw new Refusal(`${what} "${info.text.slice(0, 120)}" can submit a ${info.method.toUpperCase()} form`);
    if (info.inForm && info.action) {
      let action;
      try {
        action = new URL(info.action, this.page.url()).href;
      } catch (error) {
        throw new Refusal(`could not read the form address "${info.action.slice(0, 120)}", so nothing was done`);
      }
      if (this.rules.urlHit(action, true)) throw new Refusal(`${what} "${info.text.slice(0, 120)}": its form goes to ${info.action}`);
    }
    if (!info.href || info.href.startsWith('#')) return;
    if (/^javascript:/i.test(info.href)) return;
    let target;
    try {
      target = new URL(info.href, this.page.url()).href;
    } catch (error) {
      throw new Refusal(`could not read the link address "${info.href.slice(0, 120)}", so it was not used`);
    }
    if (/^(mailto|tel|sms):/i.test(target)) throw new Refusal(`${what} a ${target.split(':')[0]}: link would start a message or a call`);
    this.rules.checkNavigation(target);
  }

  async read(handle, what) {
    try {
      return await handle.evaluate(ControlCheck.describe);
    } catch (error) {
      throw new Refusal(`could not read the control before ${what} it (${String(error.message).split('\n')[0]}), so nothing was done`);
    }
  }

  async checkClick(locator) {
    await locator.waitFor({ state: 'attached', timeout: this.timeoutMs });
    this.judge(await this.read(locator, 'clicking'), 'clicking');
  }

  async checkKey(key) {
    if (!StepRunner.isSubmitKey(key)) return;
    let handle;
    try {
      handle = await this.page.evaluateHandle(() => {
        let el = document.activeElement;
        while (el && el.shadowRoot && el.shadowRoot.activeElement) el = el.shadowRoot.activeElement;
        return el && el !== document.body ? el : null;
      });
    } catch (error) {
      throw new Refusal(`could not find the focused control before pressing ${key}, so it was not pressed`);
    }
    const element = handle.asElement();
    if (!element) return;
    const tag = await element.evaluate((el) => el.tagName).catch(() => 'UNKNOWN');
    if (tag === 'IFRAME' || tag === 'FRAME' || tag === 'UNKNOWN') throw new Refusal(`pressing ${key} inside a frame (an embedded widget) cannot be checked, so it was not pressed`);
    this.judge(await this.read(element, `pressing ${key} on`), `pressing ${key} on`);
  }

  value(step) {
    if (step.value && typeof step.value === 'object') {
      if (!step.value.env) throw new RunError(`step value must be text or {"env": "NAME"}: ${JSON.stringify(step.value)}`);
      const secret = this.secrets.get(step.value.env);
      if (secret === undefined) throw new RunError(`${step.value.env} is not set in .env or the environment`);
      return { text: secret, secret: true };
    }
    return { text: String(step.value ?? ''), secret: false };
  }

  async centreMouse() {
    const size = this.page.viewportSize() || { width: 1440, height: 900 };
    await this.page.mouse.move(Math.round(size.width / 2), Math.round(size.height / 2));
  }

  async run(step) {
    const page = this.page;
    switch (step.action) {
      case 'goto':
        this.rules.checkNavigation(step.url);
        return page.goto(step.url, { waitUntil: 'domcontentloaded', timeout: this.timeoutMs });
      case 'back': return page.goBack({ waitUntil: 'domcontentloaded', timeout: this.timeoutMs });
      case 'scroll': {
        await this.centreMouse();
        const times = Math.min(Math.max(step.times || 1, 1), 40);
        for (let i = 0; i < times; i++) {
          await page.mouse.wheel(0, step.pixels || 800);
          if (times > 1) await page.waitForTimeout(150);
        }
        return null;
      }
      case 'wait': return page.waitForTimeout(Math.min(step.ms || 1000, 15000));
      case 'press':
        await this.checkKey(step.key);
        return page.keyboard.press(step.key);
      case 'fill': {
        const locator = Target.locate(page, step.target);
        const value = this.value(step);
        if (value.secret) this.masked.push(locator);
        return locator.fill(value.text, { timeout: this.timeoutMs });
      }
      case 'select': return Target.locate(page, step.target).selectOption(String(step.value), { timeout: this.timeoutMs });
      case 'hover': return Target.locate(page, step.target).hover({ timeout: this.timeoutMs });
      case 'click': {
        const locator = Target.locate(page, step.target);
        await this.checkClick(locator);
        return locator.click({ timeout: this.timeoutMs });
      }
      default: throw new RunError(`unknown action "${step.action}"`);
    }
  }
}

class Snapshot {
  static async take(page, config, masked) {
    return page.evaluate(({ maxText, maxControls, hideText }) => {
      const visible = (el) => {
        const box = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        return box.width > 0 && box.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
      };
      const valueOf = (el) => (el.type === 'password' ? '' : el.value);
      const name = (el) => (hideText ? '' : (el.getAttribute('aria-label') || el.innerText || valueOf(el) || el.getAttribute('placeholder') || el.getAttribute('alt') || el.getAttribute('title') || '').trim().replace(/\s+/g, ' ').slice(0, 80));
      const hint = (el) => {
        if (el.id) return `#${CSS.escape(el.id)}`;
        const test = el.getAttribute('data-test') || el.getAttribute('data-testid');
        if (test) return `[data-test="${test.replace(/"/g, '\\"')}"]`;
        return el.tagName.toLowerCase() + (el.getAttribute('name') ? `[name="${el.getAttribute('name').replace(/"/g, '\\"')}"]` : '');
      };
      const controls = [...document.querySelectorAll('a[href], button, input, select, textarea, [role=button], [role=link], [role=tab], [onclick]')]
        .filter(visible).slice(0, maxControls)
        .map((el) => ({ tag: el.tagName.toLowerCase(), type: el.getAttribute('type') || '', name: name(el), selector: hint(el) }));
      const images = [...document.images].filter(visible).map((img) => ({ src: img.currentSrc || img.src, alt: img.alt, broken: img.complete && img.naturalWidth === 0 }));
      return {
        title: document.title,
        headings: hideText ? [] : [...document.querySelectorAll('h1, h2, h3')].filter(visible).map((h) => h.innerText.trim()).filter(Boolean).slice(0, 30),
        text: hideText ? '(left out: mask "b2b" hides page text from the JSON; read the masked screenshot)' : (document.body ? document.body.innerText.replace(/\n{3,}/g, '\n\n').slice(0, maxText) : ''),
        controls,
        images: { total: images.length, broken: images.filter((i) => i.broken).map((i) => i.src).slice(0, 20), distinctSources: new Set(images.map((i) => i.src)).size }
      };
    }, { maxText: config.maxTextChars || 4000, maxControls: config.maxControls || 60, hideText: masked });
  }
}

class Secrets {
  constructor() {
    this.values = new Map(Object.entries(process.env));
    this.used = [];
    const file = path.join(ROOT, '.env');
    if (!fs.existsSync(file)) return;
    fs.readFileSync(file, 'utf8').split(/\r?\n/).forEach((line) => {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (match && !this.values.has(match[1])) this.values.set(match[1], match[2].replace(/^(['"])(.*)\1$/, '$2'));
    });
  }

  get(name) {
    const value = this.values.get(name);
    if (value !== undefined) this.used.push(value);
    return value;
  }

  scrub(text) {
    return this.used.filter((v) => v.length >= 3).reduce((out, v) => out.split(v).join('***').split(JSON.stringify(v).slice(1, -1)).join('***'), text);
  }
}

class Exploration {
  constructor(sessionDir, config) {
    this.sessionDir = path.resolve(sessionDir);
    this.config = config;
  }

  plan() {
    const file = path.join(this.sessionDir, 'steps.json');
    if (!fs.existsSync(file)) throw new RunError(`no steps.json in ${this.sessionDir}`);
    const plan = JsonFile.read(file);
    if (!plan.url) throw new RunError('steps.json needs a start "url"');
    if (!Array.isArray(plan.steps)) throw new RunError('steps.json needs a "steps" array (it may be empty)');
    StepRunner.validate([{ action: 'goto', url: plan.url }, ...plan.steps]);
    if (plan.device && !pw.devices[plan.device]) throw new RunError(`unknown device "${plan.device}"`);
    if (plan.storageState && !fs.existsSync(path.resolve(ROOT, plan.storageState))) throw new RunError(`storageState ${plan.storageState} not found`);
    if (plan.mask && plan.mask !== 'b2b') throw new RunError(`mask must be "b2b" or left out, not "${plan.mask}"`);
    if (plan.mask === 'b2b' && !fs.existsSync(path.join(ROOT, 'main', 'B2B', 'ScreenshotMask.js'))) throw new RunError('mask "b2b" needs main/B2B/ScreenshotMask.js, which this repo does not have; leave mask out');
    try {
      new URL(plan.url);
    } catch (error) {
      throw new RunError(`start url "${plan.url}" is not an address`);
    }
    return plan;
  }

  evidenceName(index) {
    return `step-${String(index).padStart(2, '0')}`;
  }

  checkBranch(now) {
    const text = (steps) => steps.map((s) => JSON.stringify(s));
    const mine = text(now);
    fs.readdirSync(this.sessionDir).filter((f) => /^step-\d+\.json$/.test(f)).forEach((f) => {
      const before = JsonFile.read(path.join(this.sessionDir, f)).path;
      if (!Array.isArray(before)) return;
      const theirs = text(before);
      const shorter = Math.min(theirs.length, mine.length);
      const same = theirs.slice(0, shorter).every((s, i) => s === mine[i]);
      if (!same) throw new RunError(`${f} in this session was made by a different path. A new branch needs a new session folder; the evidence already here stays as it is`);
    });
  }

  contextOptions(plan) {
    const device = plan.device ? pw.devices[plan.device] : null;
    const options = device ? { ...device } : { viewport: this.config.viewport || { width: 1440, height: 900 } };
    options.serviceWorkers = 'block';
    if (plan.storageState) options.storageState = path.resolve(ROOT, plan.storageState);
    return options;
  }

  screenshotStyle(plan) {
    const base = 'input[type=password] { -webkit-text-security: disc !important; }';
    if (plan.mask !== 'b2b') return base;
    const ScreenshotMask = RepoExtra.load('main', 'B2B', 'ScreenshotMask.js');
    if (!ScreenshotMask) throw new RunError('mask "b2b" needs main/B2B/ScreenshotMask.js, which this repo does not have; leave mask out');
    return `${base}\n${new ScreenshotMask().options().style}`;
  }

  async run() {
    const plan = this.plan();
    const all = [{ action: 'goto', url: plan.url }, ...plan.steps];
    const name = this.evidenceName(plan.steps.length);
    this.checkBranch(all);
    const gate = ScheduleGate.check();
    if (!gate.clear) {
      console.error(`explore-step: a scheduled job comes first (${gate.text || 'schedule guard did not say clear'}). Run "node utilities\\schedule-guard.js wait", then run this step again.`);
      return EXIT.WAIT;
    }
    const rules = new SafetyRules(this.config, plan.url);
    const guard = new NetworkGuard(rules);
    const secrets = new Secrets();
    const consoleErrors = [];
    const failedRequests = [];
    const watch = (page, label) => {
      page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(`${label}${m.text().slice(0, 300)}`); });
      page.on('pageerror', (e) => consoleErrors.push(`${label}page error: ${String(e.message).slice(0, 300)}`));
      page.on('response', (r) => { if (r.status() >= 400) failedRequests.push(`${label}${r.status()} ${r.request().method()} ${r.url().split('?')[0]}`); });
    };
    const browser = await pw.chromium.launch({ headless: this.config.headless !== false });
    try {
      const context = await browser.newContext(this.contextOptions(plan));
      let main = null;
      await guard.attach(context, (page) => {
        if (!main) return;
        page.waitForLoadState('domcontentloaded').catch(() => null).then(() => guard.popups.push(page.url()));
        watch(page, 'popup: ');
      });
      main = await context.newPage();
      watch(main, '');
      const runner = new StepRunner(main, rules, secrets, this.config);
      let failure = null;
      for (let at = 0; at < all.length; at++) {
        try {
          await runner.run(all[at]);
          await main.waitForLoadState('domcontentloaded').catch(() => null);
          await main.waitForTimeout(this.config.settleMs ?? 800);
        } catch (error) {
          if (error instanceof RunError) throw error;
          failure = { step: at, refused: !!error.refused, message: String(error.message).split('\n')[0] };
          break;
        }
      }
      const shot = path.join(this.sessionDir, `${name}.png`);
      await main.screenshot({ path: shot, fullPage: !!this.config.fullPage, mask: runner.masked, style: this.screenshotStyle(plan) }).catch(() => null);
      const errors = [...new Set(consoleErrors)];
      const requests = [...new Set(failedRequests)];
      const snapshot = await Snapshot.take(main, this.config, plan.mask === 'b2b').catch((e) => ({ snapshotError: String(e.message).split('\n')[0] }));
      const guardImages = snapshot.images ? snapshot.images.broken.filter((src) => guard.blockedImage(src)) : [];
      if (snapshot.images) snapshot.images.broken = snapshot.images.broken.filter((src) => !guard.blockedImage(src));
      const state = {
        step: plan.steps.length,
        stepsRun: failure ? failure.step : all.length,
        lastStep: all[all.length - 1],
        failure,
        url: main.url(),
        screenshot: path.basename(shot),
        ...snapshot,
        consoleErrors: errors.filter((l) => !guard.causedBy(l)).slice(0, 20),
        failedRequests: requests.filter((l) => !guard.causedBy(l)).slice(0, 20),
        fromTheGuard: {
          note: 'caused by the read-only guard blocking a request: not a finding about the site',
          consoleErrors: errors.filter((l) => guard.causedBy(l)).slice(0, 20),
          failedRequests: requests.filter((l) => guard.causedBy(l)).slice(0, 20),
          brokenImages: guardImages.slice(0, 20)
        },
        blockedRequests: [...new Set(guard.blocked)].slice(0, 30),
        allowedRequests: [...new Set(guard.allowed)].slice(0, 20),
        popups: [...new Set(guard.popups)].slice(0, 10),
        path: all,
        ranAt: new Date().toISOString()
      };
      const text = secrets.scrub(JSON.stringify(state, null, 2));
      fs.writeFileSync(path.join(this.sessionDir, `${name}.json`), `${text}\n`, 'utf8');
      const { path: omitted, ...printed } = JSON.parse(text);
      console.log(JSON.stringify(printed, null, 2));
      if (failure) return failure.refused ? EXIT.REFUSED : EXIT.STEP_FAILED;
      return EXIT.OK;
    } finally {
      await browser.close().catch(() => null);
    }
  }
}

class Cli {
  static options(argv) {
    const options = { session: null, config: null };
    const valued = { '--session': 'session', '--config': 'config' };
    for (let i = 0; i < argv.length; i++) {
      const key = valued[argv[i]];
      const value = argv[i + 1];
      if (!key) throw new RunError(`unknown option ${argv[i]}`);
      if (value === undefined || value.startsWith('--')) throw new RunError(`${argv[i]} needs a value`);
      options[key] = value.replace(/"/g, '');
      i++;
    }
    if (!options.session) throw new RunError('usage: node explore-step.cjs --session <folder with steps.json> [--config <json>]');
    return options;
  }

  static async run(argv) {
    const options = Cli.options(argv);
    return new Exploration(options.session, Settings.load(options.config)).run();
  }
}

Cli.run(process.argv.slice(2)).then((code) => {
  process.exitCode = code;
}).catch((error) => {
  console.error(`explore-step: ${error.message}`);
  process.exitCode = error.refused ? EXIT.REFUSED : EXIT.ERROR;
});
