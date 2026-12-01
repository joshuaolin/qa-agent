const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const { chromium } = require(require.resolve('@playwright/test', { paths: [ROOT] }));
const { AxeBuilder } = require('@axe-core/playwright');

class Consent {
  constructor(config) {
    this.module = config.consentModule ? path.join(ROOT, config.consentModule) : null;
    this.selectors = config.consentSelectors || [];
    this.waitMs = config.consentWaitMs || 0;
    this.viewport = config.viewport;
  }

  async waitForBanner(page) {
    if (!this.waitMs || this.selectors.length === 0) return;
    await page.locator(this.selectors.join(', ')).first().waitFor({ state: 'visible', timeout: this.waitMs }).catch(() => null);
  }

  async dismiss(page) {
    await this.waitForBanner(page);
    if (this.module && fs.existsSync(this.module)) {
      const Preparer = require(this.module);
      return new Preparer({ viewport: this.viewport }).dismissConsent(page);
    }
    for (const selector of this.selectors) {
      const button = page.locator(selector).first();
      if (await button.isVisible().catch(() => false)) {
        await button.click().catch(() => null);
        return { clicked: selector };
      }
    }
    return { clicked: false };
  }
}

const IMPACTS = ['critical', 'serious', 'moderate', 'minor'];
const EXIT = { PASS: 0, FAIL: 1, ERROR: 2 };

class JsonFile {
  static read(file) {
    const text = fs.readFileSync(file, 'utf8');
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  }
}

class A11yConfig {
  constructor(file) {
    const raw = JsonFile.read(file);
    if (!Array.isArray(raw.tags) || raw.tags.length === 0) throw new Error('tags must list at least one axe tag');
    if (!IMPACTS.includes(raw.failImpact)) throw new Error(`failImpact must be one of ${IMPACTS.join(', ')}`);
    if (!Array.isArray(raw.pages) || raw.pages.length === 0) throw new Error('pages must list at least one page');
    this.file = path.resolve(file);
    this.tags = [...raw.tags];
    this.failImpact = raw.failImpact;
    this.headless = raw.headless !== false;
    this.viewport = { width: 1440, height: 900, ...raw.viewport };
    this.browserLocale = raw.browserLocale || 'en-US';
    this.navigationTimeoutMs = raw.navigationTimeoutMs || 45000;
    this.readyTimeoutMs = raw.readyTimeoutMs || 20000;
    this.settleMs = raw.settleMs ?? 1500;
    this.topViolations = raw.topViolations || 5;
    this.targetsPerViolation = raw.targetsPerViolation || 3;
    this.consentModule = raw.consentModule || null;
    this.consentSelectors = [...(raw.consentSelectors || [])];
    this.consentWaitMs = raw.consentWaitMs || 0;
    this.pages = raw.pages.map((entry, index) => A11yConfig.page(entry, index));
  }

  static page(entry, index) {
    if (!entry.url) throw new Error(`pages[${index}] has no url`);
    return { name: entry.name || entry.url, url: entry.url, readySelector: entry.readySelector || null };
  }
}

class ImpactScale {
  static rank(impact) {
    const index = IMPACTS.indexOf(impact);
    return index === -1 ? IMPACTS.length : index;
  }

  static atOrAbove(impact, threshold) {
    return ImpactScale.rank(impact) <= ImpactScale.rank(threshold);
  }

  static rules(violations) {
    return Object.fromEntries(IMPACTS.map((level) => [level, violations.filter((v) => v.impact === level).length]));
  }

  static nodes(violations) {
    return Object.fromEntries(IMPACTS.map((level) => [level, violations.filter((v) => v.impact === level).reduce((sum, v) => sum + v.nodes, 0)]));
  }

  static order(a, b) {
    return ImpactScale.rank(a.impact) - ImpactScale.rank(b.impact) || b.nodes - a.nodes || a.id.localeCompare(b.id);
  }
}

class Violation {
  static from(raw, targetLimit) {
    return {
      id: raw.id,
      impact: raw.impact || null,
      help: raw.help,
      helpUrl: raw.helpUrl,
      nodes: raw.nodes.length,
      targets: raw.nodes.slice(0, targetLimit).map((node) => Violation.target(node.target))
    };
  }

  static target(target) {
    return target.map((part) => (Array.isArray(part) ? part.join(' >>> ') : String(part))).join(' >> ');
  }
}

class PageAudit {
  constructor(browser, config, target) {
    this.browser = browser;
    this.config = config;
    this.target = target;
  }

  async waitReady(page) {
    if (!this.target.readySelector) return null;
    return page.locator(this.target.readySelector).first()
      .waitFor({ state: 'visible', timeout: this.config.readyTimeoutMs })
      .then(() => true)
      .catch(() => false);
  }

  async audit(page) {
    const response = await page.goto(this.target.url, { waitUntil: 'domcontentloaded', timeout: this.config.navigationTimeoutMs });
    const status = response ? response.status() : null;
    if (status !== null && status >= 400) throw new Error(`HTTP ${status} on ${this.target.url}`);
    const ready = await this.waitReady(page);
    const consent = await new Consent(this.config).dismiss(page);
    await page.waitForLoadState('networkidle', { timeout: this.config.readyTimeoutMs }).catch(() => null);
    await page.waitForTimeout(this.config.settleMs);
    const result = await new AxeBuilder({ page }).withTags(this.config.tags).analyze();
    const violations = result.violations.map((raw) => Violation.from(raw, this.config.targetsPerViolation)).sort(ImpactScale.order);
    return {
      finalUrl: page.url(),
      status,
      consentAccepted: consent.clicked,
      ready,
      axeVersion: result.testEngine ? result.testEngine.version : null,
      rulesByImpact: ImpactScale.rules(violations),
      nodesByImpact: ImpactScale.nodes(violations),
      needsReview: result.incomplete.map((raw) => Violation.from(raw, this.config.targetsPerViolation)).sort(ImpactScale.order),
      violations
    };
  }

  async run() {
    const started = Date.now();
    const base = { name: this.target.name, url: this.target.url };
    const context = await this.browser.newContext({ viewport: this.config.viewport, locale: this.config.browserLocale });
    try {
      const outcome = await this.audit(await context.newPage());
      return { ...base, ...outcome, durationMs: Date.now() - started, error: null };
    } catch (error) {
      return { ...base, durationMs: Date.now() - started, error: String(error.message).split('\n')[0], violations: [] };
    } finally {
      await context.close().catch(() => null);
    }
  }
}

class Verdict {
  static of(config, pages) {
    if (pages.some((page) => page.error)) return 'ERROR';
    return pages.some((page) => page.violations.some((v) => ImpactScale.atOrAbove(v.impact, config.failImpact))) ? 'FAIL' : 'PASS';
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
    const consent = page.consentAccepted ? `accepted via \`${page.consentAccepted}\`` : 'no banner found';
    const ready = page.ready === null ? 'no ready selector configured' : page.ready ? 'ready selector seen' : 'ready selector NOT seen (checked what had rendered)';
    lines.push(`Cookie banner: ${consent}. ${ready}. HTTP ${page.status}.`, '');
    lines.push('| Impact | Rules | Nodes |', '| --- | --- | --- |');
    IMPACTS.forEach((level) => lines.push(`| ${level} | ${page.rulesByImpact[level]} | ${page.nodesByImpact[level]} |`));
    const review = page.needsReview.map((v) => `${v.id} (${v.nodes} node(s))`).join(', ') || 'none';
    lines.push('', `Needs manual review (axe could not decide, not counted as violations): ${review}.`, '');
    const top = page.violations.slice(0, this.config.topViolations);
    if (top.length === 0) return [...lines, 'No violations for these tags.', ''];
    lines.push(`Top ${top.length} of ${page.violations.length} violation(s):`, '');
    lines.push('| Impact | Rule | Nodes | What | First target |', '| --- | --- | --- | --- | --- |');
    top.forEach((v) => lines.push(`| ${v.impact} | [${v.id}](${v.helpUrl}) | ${v.nodes} | ${MarkdownSummary.cell(v.help)} | \`${MarkdownSummary.cell(v.targets[0])}\` |`));
    return [...lines, ''];
  }

  render() {
    const header = [
      '# Accessibility check',
      '',
      `Run ${this.run.checkedAt} with axe ${this.run.axeVersion || 'n/a'}. Tags: ${this.config.tags.join(', ')}. Fails at **${this.config.failImpact}** or above.`,
      '',
      `Verdict: **${this.run.verdict}** (exit ${EXIT[this.run.verdict]}). Only the first screen state of each page was checked, no flows.`,
      ''
    ];
    return [...header, ...this.run.pages.flatMap((page) => this.pageSection(page))].join('\n');
  }
}

class A11yCheck {
  constructor(config, outDir) {
    this.config = config;
    this.outDir = path.resolve(outDir);
  }

  async audit() {
    const browser = await chromium.launch({ headless: this.config.headless });
    try {
      const pages = [];
      for (const target of this.config.pages) pages.push(await new PageAudit(browser, this.config, target).run());
      return pages;
    } finally {
      await browser.close().catch(() => null);
    }
  }

  write(run) {
    fs.mkdirSync(this.outDir, { recursive: true });
    const json = path.join(this.outDir, 'a11y-results.json');
    const markdown = path.join(this.outDir, 'a11y-summary.md');
    fs.writeFileSync(json, `${JSON.stringify(run, null, 2)}\n`, 'utf8');
    fs.writeFileSync(markdown, new MarkdownSummary(this.config, run).render(), 'utf8');
    return { json, markdown };
  }

  static consoleLine(page) {
    if (page.error) return `ERROR ${page.name}: ${page.error}`;
    const counts = IMPACTS.map((level) => `${level} ${page.rulesByImpact[level]}`).join('  ');
    return `${page.name}: ${counts}  (rules; needs review ${page.needsReview.length})`;
  }

  async run() {
    const pages = await this.audit();
    const verdict = Verdict.of(this.config, pages);
    const axeVersion = (pages.find((page) => page.axeVersion) || {}).axeVersion || null;
    const run = { checkedAt: new Date().toISOString(), config: this.config.file, tags: this.config.tags, failImpact: this.config.failImpact, axeVersion, verdict, pages };
    const written = this.write(run);
    pages.forEach((page) => console.log(A11yCheck.consoleLine(page)));
    console.log(`A11Y ${verdict}: ${pages.length} page(s), fails at ${this.config.failImpact}+`);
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
    if (!options.config || !options.out) throw new Error('usage: node a11y-check.cjs --config <json> --out <folder>');
    return options;
  }

  static async run(argv) {
    const options = Cli.options(argv);
    return new A11yCheck(new A11yConfig(options.config), options.out).run();
  }
}

Cli.run(process.argv.slice(2)).then((code) => {
  process.exitCode = code;
}).catch((error) => {
  console.error(`a11y-check: ${error.message}`);
  process.exitCode = EXIT.ERROR;
});
