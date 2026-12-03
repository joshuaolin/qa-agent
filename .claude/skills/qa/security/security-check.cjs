const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const { chromium } = require(require.resolve('@playwright/test', { paths: [ROOT] }));

const SEVERITIES = ['high', 'medium', 'low', 'info'];
const EXIT = { PASS: 0, FAIL: 1, ERROR: 2 };

class JsonFile {
  static read(file) {
    const text = fs.readFileSync(file, 'utf8');
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  }
}

class Severity {
  static rank(level) {
    const index = SEVERITIES.indexOf(level);
    return index === -1 ? SEVERITIES.length : index;
  }

  static atOrAbove(level, threshold) {
    return Severity.rank(level) <= Severity.rank(threshold);
  }

  static count(findings) {
    return Object.fromEntries(SEVERITIES.map((level) => [level, findings.filter((f) => f.severity === level).length]));
  }

  static order(a, b) {
    return Severity.rank(a.severity) - Severity.rank(b.severity) || a.check.localeCompare(b.check);
  }

  static check(level, where) {
    if (!SEVERITIES.includes(level)) throw new Error(`${where}: severity must be one of ${SEVERITIES.join(', ')}`);
    return level;
  }
}

class SecurityConfig {
  constructor(file) {
    const raw = JsonFile.read(file);
    if (!Array.isArray(raw.pages) || raw.pages.length === 0) throw new Error('pages must list at least one page');
    this.file = path.resolve(file);
    this.failSeverity = Severity.check(raw.failSeverity, 'failSeverity');
    this.headless = raw.headless !== false;
    this.viewport = { width: 1440, height: 900, ...raw.viewport };
    this.navigationTimeoutMs = raw.navigationTimeoutMs || 45000;
    this.settleMs = raw.settleMs ?? 3000;
    this.maxScriptBytes = raw.maxScriptBytes || 2000000;
    this.httpsSeverity = Severity.check(raw.httpsSeverity || 'high', 'httpsSeverity');
    this.mixedContentSeverity = Severity.check(raw.mixedContentSeverity || 'medium', 'mixedContentSeverity');
    this.headers = (raw.headers || []).map((rule, i) => SecurityConfig.header(rule, i));
    this.disclosure = (raw.disclosure || []).map((rule, i) => ({ name: rule.name.toLowerCase(), pattern: new RegExp(rule.pattern || '.', 'i'), severity: Severity.check(rule.severity, `disclosure[${i}]`) }));
    this.cookies = {
      secure: Severity.check(raw.cookies?.secure || 'medium', 'cookies.secure'),
      httpOnly: Severity.check(raw.cookies?.httpOnly || 'info', 'cookies.httpOnly')
    };
    this.secrets = (raw.secrets || []).map((rule, i) => ({ name: rule.name, pattern: new RegExp(rule.pattern, 'g'), severity: Severity.check(rule.severity, `secrets[${i}]`), note: rule.note || '' }));
    this.pages = raw.pages.map((entry, index) => {
      if (!entry.url) throw new Error(`pages[${index}] has no url`);
      return { name: entry.name || entry.url, url: entry.url };
    });
  }

  static header(rule, index) {
    if (!rule.name) throw new Error(`headers[${index}] has no name`);
    return {
      name: rule.name.toLowerCase(),
      severity: Severity.check(rule.severity, `headers[${index}]`),
      expect: rule.expect ? new RegExp(rule.expect, 'i') : null,
      alternative: rule.alternative ? { header: rule.alternative.header.toLowerCase(), pattern: new RegExp(rule.alternative.pattern, 'i') } : null,
      why: rule.why || ''
    };
  }
}

class Masked {
  static of(value) {
    return `${value.slice(0, 4)}... (${value.length} chars)`;
  }
}

class HeaderChecks {
  static run(config, headers) {
    const findings = [];
    for (const rule of config.headers) {
      const value = headers[rule.name];
      const covered = rule.alternative && rule.alternative.pattern.test(headers[rule.alternative.header] || '');
      if (value === undefined && !covered) {
        findings.push({ check: 'header', severity: rule.severity, what: `missing ${rule.name}`, detail: rule.why });
      } else if (value !== undefined && rule.expect && !rule.expect.test(value)) {
        findings.push({ check: 'header', severity: rule.severity, what: `${rule.name} has an unexpected value`, detail: `"${value}" does not match ${rule.expect}` });
      }
    }
    for (const rule of config.disclosure) {
      const value = headers[rule.name];
      if (value !== undefined && rule.pattern.test(value)) {
        findings.push({ check: 'disclosure', severity: rule.severity, what: `${rule.name} discloses "${value}"`, detail: 'server or framework details help an attacker pick known weaknesses' });
      }
    }
    return findings;
  }
}

class Site {
  constructor(host) {
    this.base = host.split('.').slice(-2).join('.');
  }

  owns(hostOrDomain) {
    const name = hostOrDomain.replace(/^\./, '');
    return name === this.base || name.endsWith(`.${this.base}`);
  }

  ownsUrl(url) {
    try {
      return this.owns(new URL(url).hostname);
    } catch {
      return false;
    }
  }
}

class CookieChecks {
  static run(config, cookies, site) {
    const own = cookies.filter((cookie) => site.owns(cookie.domain));
    const findings = [];
    for (const cookie of own) {
      if (!cookie.secure) findings.push({ check: 'cookie', severity: config.cookies.secure, what: `cookie ${cookie.name} is not Secure`, detail: `domain ${cookie.domain}` });
    }
    const readable = own.filter((cookie) => !cookie.httpOnly).map((cookie) => cookie.name);
    if (readable.length > 0) findings.push({ check: 'cookie', severity: config.cookies.httpOnly, what: `${readable.length} first-party cookie(s) are not HttpOnly`, detail: `readable by page scripts; fine for consent or analytics cookies, not for a session cookie: ${readable.join(', ')}` });
    return { findings, firstParty: own.length, thirdParty: cookies.length - own.length };
  }
}

class SecretScan {
  static run(config, sources) {
    const findings = [];
    for (const source of sources) {
      for (const rule of config.secrets) {
        const seen = new Set();
        for (const match of source.text.matchAll(rule.pattern)) {
          if (seen.has(match[0])) continue;
          seen.add(match[0]);
          findings.push({ check: 'secret', severity: rule.severity, what: `${rule.name} in ${source.label}`, detail: [Masked.of(match[0]), rule.note].filter(Boolean).join('; ') });
        }
      }
    }
    return findings;
  }
}

class PageCheck {
  constructor(browser, config, target) {
    this.browser = browser;
    this.config = config;
    this.target = target;
  }

  async inspect(context) {
    const page = await context.newPage();
    const site = new Site(new URL(this.target.url).hostname);
    const insecure = new Set();
    const mixedConsole = [];
    const scripts = [];
    page.on('request', (request) => {
      const ownNavigation = request.isNavigationRequest() && request.frame() === page.mainFrame();
      if (request.url().startsWith('http://') && !ownNavigation) insecure.add(request.url());
    });
    page.on('console', (message) => {
      if (/mixed content/i.test(message.text())) mixedConsole.push(message.text().slice(0, 300));
    });
    page.on('response', (response) => {
      if (response.request().resourceType() === 'script' && site.ownsUrl(response.url())) scripts.push(response);
    });
    const response = await page.goto(this.target.url, { waitUntil: 'domcontentloaded', timeout: this.config.navigationTimeoutMs });
    if (!response) throw new Error(`no response for ${this.target.url}`);
    const status = response.status();
    if (status >= 400) throw new Error(`HTTP ${status} on ${this.target.url}`);
    await page.waitForLoadState('networkidle', { timeout: this.config.navigationTimeoutMs }).catch(() => null);
    await page.waitForTimeout(this.config.settleMs);
    const finalUrl = page.url();
    const headers = await response.allHeaders();
    const html = await response.text().catch(() => '');
    const sources = [{ label: 'the page HTML', text: html }];
    for (const script of scripts) {
      const body = await script.body().catch(() => null);
      if (body && body.length <= this.config.maxScriptBytes) sources.push({ label: script.url().split('?')[0], text: body.toString('utf8') });
    }
    const cookies = CookieChecks.run(this.config, await context.cookies(), site);
    const secure = finalUrl.startsWith('https://');
    const mixed = secure ? [
      ...[...insecure].map((url) => ({ check: 'mixed content', severity: this.config.mixedContentSeverity, what: 'insecure http request from the page', detail: url })),
      ...mixedConsole.map((text) => ({ check: 'mixed content', severity: this.config.mixedContentSeverity, what: 'browser reported mixed content', detail: text }))
    ] : [];
    const findings = [
      ...(secure ? [] : [{ check: 'https', severity: this.config.httpsSeverity, what: 'the page ends on plain http', detail: finalUrl }]),
      ...HeaderChecks.run(this.config, headers),
      ...cookies.findings,
      ...mixed,
      ...SecretScan.run(this.config, sources)
    ].sort(Severity.order);
    return { finalUrl, status, scriptsScanned: sources.length - 1, firstPartyCookies: cookies.firstParty, thirdPartyCookies: cookies.thirdParty, bySeverity: Severity.count(findings), findings };
  }

  async run() {
    const started = Date.now();
    const base = { name: this.target.name, url: this.target.url };
    const context = await this.browser.newContext({ viewport: this.config.viewport });
    try {
      return { ...base, ...(await this.inspect(context)), durationMs: Date.now() - started, error: null };
    } catch (error) {
      return { ...base, durationMs: Date.now() - started, error: String(error.message).split('\n')[0], findings: [] };
    } finally {
      await context.close().catch(() => null);
    }
  }
}

class Verdict {
  static of(config, pages) {
    if (pages.some((page) => page.error)) return 'ERROR';
    return pages.some((page) => page.findings.some((f) => Severity.atOrAbove(f.severity, config.failSeverity))) ? 'FAIL' : 'PASS';
  }
}

class MarkdownSummary {
  constructor(config, run) {
    this.config = config;
    this.run = run;
  }

  static cell(text) {
    return String(text ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
  }

  pageSection(page) {
    const lines = [`## ${page.name}`, '', `URL: ${page.url}`];
    if (page.error) return [...lines, '', `Run error: ${MarkdownSummary.cell(page.error)}`, ''];
    lines.push(`HTTP ${page.status}, ended on ${page.finalUrl}. Scripts scanned: ${page.scriptsScanned}. Cookies: ${page.firstPartyCookies} first-party (checked), ${page.thirdPartyCookies} third-party (counted only).`, '');
    lines.push('| Severity | Findings |', '| --- | --- |');
    SEVERITIES.forEach((level) => lines.push(`| ${level} | ${page.bySeverity[level]} |`));
    lines.push('');
    if (page.findings.length === 0) return [...lines, 'No findings.', ''];
    lines.push('| Severity | Check | What | Detail |', '| --- | --- | --- | --- |');
    page.findings.forEach((f) => lines.push(`| ${f.severity} | ${f.check} | ${MarkdownSummary.cell(f.what)} | ${MarkdownSummary.cell(f.detail)} |`));
    return [...lines, ''];
  }

  render() {
    return [
      '# Passive security check',
      '',
      `Run ${this.run.checkedAt}. Fails at **${this.config.failSeverity}** or above. Passive only: one page load per page in a fresh browser, nothing sent beyond what the browser loads.`,
      '',
      `Verdict: **${this.run.verdict}** (exit ${EXIT[this.run.verdict]}). Found values are masked.`,
      '',
      ...this.run.pages.flatMap((page) => this.pageSection(page))
    ].join('\n');
  }
}

class SecurityCheck {
  constructor(config, outDir) {
    this.config = config;
    this.outDir = path.resolve(outDir);
  }

  async inspect() {
    const browser = await chromium.launch({ headless: this.config.headless });
    try {
      const pages = [];
      for (const target of this.config.pages) pages.push(await new PageCheck(browser, this.config, target).run());
      return pages;
    } finally {
      await browser.close().catch(() => null);
    }
  }

  write(run) {
    fs.mkdirSync(this.outDir, { recursive: true });
    const json = path.join(this.outDir, 'security-results.json');
    const markdown = path.join(this.outDir, 'security-summary.md');
    fs.writeFileSync(json, `${JSON.stringify(run, null, 2)}\n`, 'utf8');
    fs.writeFileSync(markdown, new MarkdownSummary(this.config, run).render(), 'utf8');
    return { json, markdown };
  }

  static consoleLine(page) {
    if (page.error) return `ERROR ${page.name}: ${page.error}`;
    return `${page.name}: ${SEVERITIES.map((level) => `${level} ${page.bySeverity[level]}`).join('  ')}`;
  }

  async run() {
    const pages = await this.inspect();
    const verdict = Verdict.of(this.config, pages);
    const run = { checkedAt: new Date().toISOString(), config: this.config.file, failSeverity: this.config.failSeverity, verdict, pages };
    const written = this.write(run);
    pages.forEach((page) => console.log(SecurityCheck.consoleLine(page)));
    console.log(`SECURITY ${verdict}: ${pages.length} page(s), fails at ${this.config.failSeverity}+`);
    console.log(`wrote ${written.json}`);
    console.log(`wrote ${written.markdown}`);
    return EXIT[verdict];
  }
}

class Cli {
  static options(argv) {
    const options = { config: null, out: null };
    const valued = { '--config': 'config', '--out': 'out' };
    for (let i = 0; i < argv.length; i++) {
      const key = valued[argv[i]];
      const value = argv[i + 1];
      if (!key) throw new Error(`unknown option ${argv[i]}`);
      if (value === undefined || value.startsWith('--')) throw new Error(`${argv[i]} needs a value`);
      options[key] = value.replace(/"/g, '');
      i++;
    }
    if (!options.config || !options.out) throw new Error('usage: node security-check.cjs --config <json> --out <folder>');
    return options;
  }

  static async run(argv) {
    const options = Cli.options(argv);
    return new SecurityCheck(new SecurityConfig(options.config), options.out).run();
  }
}

Cli.run(process.argv.slice(2)).then((code) => {
  process.exitCode = code;
}).catch((error) => {
  console.error(`security-check: ${error.message}`);
  process.exitCode = EXIT.ERROR;
});
