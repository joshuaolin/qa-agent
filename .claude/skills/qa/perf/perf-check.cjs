const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const { chromium } = require(require.resolve('@playwright/test', { paths: [ROOT] }));

const EXIT = { PASS: 0, FAIL: 1, ERROR: 2 };
const METRICS = [
  { key: 'lcpMs', audit: 'largest-contentful-paint', label: 'LCP', unit: 'ms', rated: true, note: 'Core Web Vital' },
  { key: 'cls', audit: 'cumulative-layout-shift', label: 'CLS', unit: '', rated: true, note: 'Core Web Vital' },
  { key: 'tbtMs', audit: 'total-blocking-time', label: 'TBT', unit: 'ms', rated: true, note: 'lab stand-in for INP' },
  { key: 'fcpMs', audit: 'first-contentful-paint', label: 'FCP', unit: 'ms', rated: false, note: '' },
  { key: 'speedIndexMs', audit: 'speed-index', label: 'Speed Index', unit: 'ms', rated: false, note: '' },
  { key: 'serverResponseMs', audit: 'server-response-time', label: 'Server response', unit: 'ms', rated: false, note: '' }
];

class JsonFile {
  static read(file) {
    const text = fs.readFileSync(file, 'utf8');
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  }
}

class PerfConfig {
  constructor(file) {
    const raw = JsonFile.read(file);
    if (!Array.isArray(raw.pages) || raw.pages.length === 0) throw new Error('pages must list at least one page');
    if (!['mobile', 'desktop'].includes(raw.formFactor)) throw new Error('formFactor must be mobile or desktop');
    this.file = path.resolve(file);
    this.formFactor = raw.formFactor;
    this.runs = Math.max(1, raw.runs || 1);
    this.saveHtml = raw.saveHtml !== false;
    this.ratings = raw.ratings || {};
    this.budgets = raw.budgets || {};
    this.maxDrop = raw.maxDrop || {};
    for (const [name, keys] of [['budgets', this.budgets], ['maxDrop', this.maxDrop]]) {
      for (const key of Object.keys(keys)) {
        if (key !== 'performanceScore' && !METRICS.some((m) => m.key === key)) throw new Error(`${name}.${key} is not a known metric`);
      }
    }
    this.pages = raw.pages.map((entry, index) => {
      if (!entry.url) throw new Error(`pages[${index}] has no url`);
      return { name: entry.name || entry.url, url: entry.url };
    });
  }
}

class Rating {
  static of(config, key, value) {
    const band = config.ratings[key];
    if (!band || value === null) return null;
    if (value <= band.good) return 'good';
    return value <= band.poor ? 'needs improvement' : 'poor';
  }
}

class Budget {
  static check(config, result) {
    const broken = [];
    for (const [key, limit] of Object.entries(config.budgets)) {
      const value = key === 'performanceScore' ? result.performanceScore : result.metrics[key];
      if (value === null || value === undefined) continue;
      if (limit.min !== undefined && value < limit.min) broken.push(`${key} ${value} < ${limit.min}`);
      if (limit.max !== undefined && value > limit.max) broken.push(`${key} ${value} > ${limit.max}`);
    }
    return broken;
  }
}

class Median {
  static of(results) {
    const sorted = [...results].sort((a, b) => a.performanceScore - b.performanceScore);
    return sorted[Math.floor((sorted.length - 1) / 2)];
  }
}

class Lighthouse {
  static async load() {
    const { default: lighthouse } = await import('lighthouse');
    const chromeLauncher = await import('chrome-launcher');
    const { default: desktopConfig } = await import('lighthouse/core/config/desktop-config.js');
    return { lighthouse, chromeLauncher, desktopConfig };
  }
}

class PageRun {
  constructor(tools, config, target, outDir) {
    this.tools = tools;
    this.config = config;
    this.target = target;
    this.outDir = outDir;
  }

  async once(index) {
    const chrome = await this.tools.chromeLauncher.launch({ chromePath: chromium.executablePath(), chromeFlags: ['--headless=new'] });
    try {
      const options = { port: chrome.port, output: this.config.saveHtml ? ['json', 'html'] : ['json'], onlyCategories: ['performance'], logLevel: 'error' };
      const lhConfig = this.config.formFactor === 'desktop' ? this.tools.desktopConfig : undefined;
      const result = await this.tools.lighthouse(this.target.url, options, lhConfig);
      const lhr = result.lhr;
      if (lhr.runtimeError) throw new Error(`${lhr.runtimeError.code}: ${lhr.runtimeError.message}`);
      const metrics = Object.fromEntries(METRICS.map((m) => {
        const audit = lhr.audits[m.audit];
        const value = audit && typeof audit.numericValue === 'number' ? audit.numericValue : null;
        return [m.key, value === null ? null : m.unit === 'ms' ? Math.round(value) : Math.round(value * 1000) / 1000];
      }));
      const html = this.config.saveHtml ? this.saveHtml(result.report[1], index) : null;
      return { performanceScore: Math.round((lhr.categories.performance.score || 0) * 100), metrics, lighthouseVersion: lhr.lighthouseVersion, finalUrl: lhr.finalDisplayedUrl, warnings: lhr.runWarnings, html };
    } finally {
      await chrome.kill();
    }
  }

  saveHtml(html, index) {
    const slug = this.target.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const file = path.join(this.outDir, `lighthouse-${slug}-${index + 1}.html`);
    fs.mkdirSync(this.outDir, { recursive: true });
    fs.writeFileSync(file, html, 'utf8');
    return file;
  }

  async run() {
    const started = Date.now();
    const base = { name: this.target.name, url: this.target.url };
    try {
      const results = [];
      for (let i = 0; i < this.config.runs; i++) results.push(await this.once(i));
      const median = Median.of(results);
      results.filter((r) => r !== median && r.html).forEach((r) => fs.rmSync(r.html, { force: true }));
      const ratings = Object.fromEntries(METRICS.filter((m) => m.rated).map((m) => [m.key, Rating.of(this.config, m.key, median.metrics[m.key])]));
      const page = { ...base, ...median, scores: results.map((r) => r.performanceScore), ratings };
      return { ...page, budgetsBroken: Budget.check(this.config, page), durationMs: Date.now() - started, error: null };
    } catch (error) {
      return { ...base, durationMs: Date.now() - started, error: String(error.message).split('\n')[0], budgetsBroken: [] };
    }
  }
}

class Comparison {
  static delta(now, before) {
    return now === null || before === null || now === undefined || before === undefined ? null : Math.round((now - before) * 1000) / 1000;
  }

  static flagged(config, change) {
    const out = [];
    for (const [key, limit] of Object.entries(config.maxDrop)) {
      const delta = key === 'performanceScore' ? change.performanceScore : change.metrics[key];
      if (delta === null || delta === undefined) continue;
      const worse = key === 'performanceScore' ? -delta : delta;
      if (worse > limit) out.push(`${key} worse by ${Math.round(worse * 1000) / 1000} (allowed ${limit})`);
    }
    return out;
  }

  static load(file) {
    if (!file) return null;
    const data = JsonFile.read(file);
    if (!Array.isArray(data.pages)) throw new Error(`${file} is not a perf-results.json (no pages)`);
    return { file: path.resolve(file), data };
  }

  static of(config, previous, pages) {
    if (!previous) return null;
    const byName = new Map(previous.data.pages.filter((p) => !p.error).map((p) => [p.name, p]));
    return {
      previous: previous.file,
      previousRelease: previous.data.release || null,
      previousCheckedAt: previous.data.checkedAt,
      unmatched: pages.filter((p) => !p.error && !byName.has(p.name)).map((p) => p.name),
      pages: pages.filter((p) => !p.error && byName.has(p.name)).map((p) => {
        const before = byName.get(p.name);
        const change = { name: p.name, performanceScore: Comparison.delta(p.performanceScore, before.performanceScore), metrics: Object.fromEntries(METRICS.map((m) => [m.key, Comparison.delta(p.metrics[m.key], before.metrics[m.key])])) };
        return { ...change, flagged: Comparison.flagged(config, change) };
      })
    };
  }
}

class Verdict {
  static of(pages, comparison) {
    if (pages.some((page) => page.error)) return 'ERROR';
    const dropped = comparison ? comparison.pages.some((page) => page.flagged.length > 0) : false;
    return dropped || pages.some((page) => page.budgetsBroken.length > 0) ? 'FAIL' : 'PASS';
  }
}

class MarkdownSummary {
  constructor(config, run) {
    this.config = config;
    this.run = run;
  }

  static value(metric, value) {
    return value === null || value === undefined ? 'n/a' : `${value}${metric.unit}`;
  }

  static signed(value) {
    return value === null || value === undefined ? 'n/a' : value > 0 ? `+${value}` : String(value);
  }

  pageSection(page) {
    const lines = [`## ${page.name}`, '', `URL: ${page.url}`];
    if (page.error) return [...lines, '', `Run error: ${page.error}`, ''];
    lines.push(`Performance score: **${page.performanceScore}** (runs: ${page.scores.join(', ')}; median shown). Budgets: ${page.budgetsBroken.length ? `**broken**: ${page.budgetsBroken.join('; ')}` : 'all met'}.`, '');
    lines.push('| Metric | Value | Rating |', '| --- | --- | --- |');
    METRICS.forEach((m) => lines.push(`| ${m.label}${m.note ? ` (${m.note})` : ''} | ${MarkdownSummary.value(m, page.metrics[m.key])} | ${page.ratings[m.key] || '-'} |`));
    if (page.warnings && page.warnings.length) lines.push('', `Lighthouse warnings: ${page.warnings.join(' / ')}`);
    if (page.html) lines.push('', `Full report: ${path.basename(page.html)}`);
    return [...lines, ''];
  }

  comparisonSection() {
    const comparison = this.run.comparison;
    if (!comparison) return [];
    const allowed = Object.entries(this.config.maxDrop).map(([key, limit]) => `${key} ${limit}`).join(', ') || 'none set, so no drop is flagged';
    const lines = ['## Change since the previous run', '', `Previous: ${comparison.previousRelease ? `release ${comparison.previousRelease}, ` : ''}${comparison.previousCheckedAt} (${comparison.previous}). Positive = higher now; for every metric except the score, higher is worse. Allowed drop: ${allowed}.`, ''];
    lines.push(`| Page | Score | ${METRICS.map((m) => m.label).join(' | ')} | Flagged |`, `| --- | --- | ${METRICS.map(() => '---').join(' | ')} | --- |`);
    comparison.pages.forEach((p) => lines.push(`| ${p.name} | ${MarkdownSummary.signed(p.performanceScore)} | ${METRICS.map((m) => MarkdownSummary.signed(p.metrics[m.key])).join(' | ')} | ${p.flagged.length ? `**${p.flagged.join('; ')}**` : '-'} |`));
    if (comparison.unmatched.length) lines.push('', `Not in the previous run (no comparison): ${comparison.unmatched.join(', ')}.`);
    return [...lines, ''];
  }

  render() {
    return [
      '# Performance check (Lighthouse)',
      '',
      `Run ${this.run.checkedAt}${this.run.release ? ` for release ${this.run.release}` : ''} with Lighthouse ${this.run.lighthouseVersion || 'n/a'}, ${this.config.formFactor}, ${this.config.runs} run(s) per page. Lab data from one machine, not field data from real visitors.`,
      '',
      `Verdict: **${this.run.verdict}** (exit ${EXIT[this.run.verdict]}). Fails only on a broken budget, or with --compare on a drop beyond maxDrop, both from the config.`,
      '',
      ...this.comparisonSection(),
      ...this.run.pages.flatMap((page) => this.pageSection(page))
    ].join('\n');
  }
}

class TrendFile {
  constructor(file) {
    this.file = file ? path.resolve(file) : null;
  }

  check() {
    if (!this.file) return;
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    fs.appendFileSync(this.file, '');
  }

  append(run) {
    if (!this.file) return null;
    const lines = run.pages.map((page) => JSON.stringify({
      checkedAt: run.checkedAt,
      release: run.release,
      formFactor: run.formFactor,
      runs: run.runs,
      lighthouseVersion: run.lighthouseVersion,
      name: page.name,
      url: page.url,
      performanceScore: page.error ? null : page.performanceScore,
      metrics: page.error ? null : page.metrics,
      error: page.error
    }));
    fs.appendFileSync(this.file, `${lines.join('\n')}\n`, 'utf8');
    return this.file;
  }
}

class PerfCheck {
  constructor(config, outDir, previous, release, trend) {
    this.config = config;
    this.outDir = path.resolve(outDir);
    this.previous = previous;
    this.release = release;
    this.trend = trend;
  }

  write(run) {
    fs.mkdirSync(this.outDir, { recursive: true });
    const json = path.join(this.outDir, 'perf-results.json');
    const markdown = path.join(this.outDir, 'perf-summary.md');
    fs.writeFileSync(json, `${JSON.stringify(run, null, 2)}\n`, 'utf8');
    fs.writeFileSync(markdown, new MarkdownSummary(this.config, run).render(), 'utf8');
    return { json, markdown, trend: this.trend.append(run) };
  }

  static consoleLine(page) {
    if (page.error) return `ERROR ${page.name}: ${page.error}`;
    return `${page.name}: score ${page.performanceScore}  LCP ${page.metrics.lcpMs}ms  CLS ${page.metrics.cls}  TBT ${page.metrics.tbtMs}ms${page.budgetsBroken.length ? `  BUDGET: ${page.budgetsBroken.join('; ')}` : ''}`;
  }

  async run() {
    const tools = await Lighthouse.load();
    const pages = [];
    for (const target of this.config.pages) pages.push(await new PageRun(tools, this.config, target, this.outDir).run());
    const comparison = Comparison.of(this.config, this.previous, pages);
    const verdict = Verdict.of(pages, comparison);
    const lighthouseVersion = (pages.find((page) => page.lighthouseVersion) || {}).lighthouseVersion || null;
    const run = { checkedAt: new Date().toISOString(), release: this.release, config: this.config.file, formFactor: this.config.formFactor, runs: this.config.runs, lighthouseVersion, verdict, comparison, pages };
    const written = this.write(run);
    if (written.trend) console.log(`appended ${pages.length} line(s) to ${written.trend}`);
    pages.forEach((page) => console.log(PerfCheck.consoleLine(page)));
    (comparison ? comparison.pages : []).filter((page) => page.flagged.length).forEach((page) => console.log(`DROP ${page.name}: ${page.flagged.join('; ')}`));
    console.log(`PERF ${verdict}: ${pages.length} page(s), ${this.config.formFactor}`);
    console.log(`wrote ${written.json}`);
    console.log(`wrote ${written.markdown}`);
    return EXIT[verdict];
  }
}

class Cli {
  static options(argv) {
    const options = { config: null, out: null, compare: null, release: null, trend: null };
    const valued = { '--config': 'config', '--out': 'out', '--compare': 'compare', '--release': 'release', '--trend': 'trend' };
    for (let i = 0; i < argv.length; i++) {
      const key = valued[argv[i]];
      const value = argv[i + 1];
      if (!key) throw new Error(`unknown option ${argv[i]}`);
      if (value === undefined || value.startsWith('--')) throw new Error(`${argv[i]} needs a value`);
      options[key] = value.replace(/"/g, '');
      i++;
    }
    if (!options.config || !options.out) throw new Error('usage: node perf-check.cjs --config <json> --out <folder> [--compare <previous perf-results.json>] [--release <name>] [--trend <file.jsonl>]');
    return options;
  }

  static async run(argv) {
    const options = Cli.options(argv);
    const config = new PerfConfig(options.config);
    const previous = Comparison.load(options.compare);
    const trend = new TrendFile(options.trend);
    trend.check();
    return new PerfCheck(config, options.out, previous, options.release, trend).run();
  }
}

Cli.run(process.argv.slice(2)).then((code) => {
  process.exitCode = code;
}).catch((error) => {
  console.error(`perf-check: ${error.message}`);
  process.exitCode = EXIT.ERROR;
});
