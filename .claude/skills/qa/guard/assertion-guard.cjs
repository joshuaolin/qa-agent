const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

class GuardConfig {
  constructor(file) {
    const raw = JSON.parse(GuardConfig.withoutBom(fs.readFileSync(file, 'utf8')));
    this.paths = raw.paths;
    this.extensions = raw.extensions;
    this.matcher = new RegExp(raw.matcher);
    this.removed = raw.removed.map((rule) => ({ kind: rule.kind, pattern: new RegExp(rule.pattern) }));
    this.added = raw.added.map((rule) => ({ kind: rule.kind, pattern: new RegExp(rule.pattern) }));
    this.expectedFiles = raw.expectedFiles.map((rule) => ({ kind: rule.kind, pattern: new RegExp(rule.pattern) }));
  }

  static withoutBom(text) {
    return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  }

  watches(file) {
    return Boolean(file) && this.paths.some((prefix) => file.startsWith(prefix)) && this.extensions.includes(path.extname(file));
  }

  expectedFile(file) {
    return file ? this.expectedFiles.find((rule) => rule.pattern.test(file)) : null;
  }
}

class Hunk {
  constructor(file, oldStart, newStart) {
    this.file = file;
    this.oldLine = oldStart;
    this.newLine = newStart;
    this.removed = [];
    this.added = [];
  }

  take(line) {
    if (line.startsWith('-')) this.removed.push({ line: this.oldLine++, text: line.slice(1) });
    else if (line.startsWith('+')) this.added.push({ line: this.newLine++, text: line.slice(1) });
  }
}

class Diff {
  constructor() {
    this.hunks = [];
    this.files = new Set();
  }
}

class DiffParser {
  static unquote(name) {
    return name.replace(/^"(.*)"$/, '$1');
  }

  static parse(text) {
    const diff = new Diff();
    let oldFile = null;
    let file = null;
    let hunk = null;
    for (const line of text.split(/\r?\n/)) {
      if (line.startsWith('diff --git ')) {
        const names = line.match(/^diff --git "?a\/(.+?)"? "?b\/(.+?)"?$/);
        if (names) diff.files.add(names[2]);
        oldFile = null;
        file = null;
        hunk = null;
        continue;
      }
      if (!hunk && line.startsWith('--- ')) {
        const name = DiffParser.unquote(line.slice(4));
        oldFile = name === '/dev/null' ? null : name.replace(/^a\//, '');
        continue;
      }
      if (!hunk && line.startsWith('+++ ')) {
        const name = DiffParser.unquote(line.slice(4));
        file = name === '/dev/null' ? oldFile : name.replace(/^b\//, '');
        if (file) diff.files.add(file);
        continue;
      }
      const at = line.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
      if (at) {
        hunk = new Hunk(file, Number(at[1]), Number(at[2]));
        diff.hunks.push(hunk);
        continue;
      }
      if (hunk && (line.startsWith('-') || line.startsWith('+'))) hunk.take(line);
    }
    return diff;
  }
}

class Finding {
  constructor(file, line, side, kind, text) {
    Object.assign(this, { file, line, side, kind, text: text.trim() });
  }
}

class Replacements {
  constructor(guard, added) {
    this.candidates = added.map((entry) => ({ line: AssertionGuard.normalize(entry.text), expectation: guard.expectation(entry.text), used: false }));
  }

  take(guard, text) {
    const line = AssertionGuard.normalize(text);
    const expectation = guard.expectation(text);
    const match = this.candidates.find((candidate) => !candidate.used && candidate.line === line)
      || (expectation && this.candidates.find((candidate) => !candidate.used && candidate.expectation === expectation));
    if (!match) return false;
    match.used = true;
    return true;
  }
}

class AssertionGuard {
  constructor(config) {
    this.config = config;
  }

  static normalize(text) {
    return text.replace(/\s+/g, '');
  }

  expectation(text) {
    const match = text.match(this.config.matcher);
    return match ? AssertionGuard.normalize(text.slice(match.index)) : null;
  }

  reviewHunk(hunk) {
    const findings = [];
    const replacements = new Replacements(this, hunk.added);
    for (const entry of hunk.removed) {
      const rule = this.config.removed.find((candidate) => candidate.pattern.test(entry.text));
      if (rule && !replacements.take(this, entry.text)) findings.push(new Finding(hunk.file, entry.line, 'removed', rule.kind, entry.text));
    }
    for (const entry of hunk.added) {
      const rule = this.config.added.find((candidate) => candidate.pattern.test(entry.text));
      if (rule) findings.push(new Finding(hunk.file, entry.line, 'added', rule.kind, entry.text));
    }
    return findings;
  }

  review(diff) {
    const findings = diff.hunks.filter((hunk) => this.config.watches(hunk.file)).flatMap((hunk) => this.reviewHunk(hunk));
    for (const file of diff.files) {
      const rule = this.config.expectedFile(file);
      if (rule) findings.push(new Finding(file, 0, 'changed', rule.kind, 'expected values in this file changed'));
    }
    return findings;
  }
}

class DiffSource {
  constructor(options) {
    this.options = options;
  }

  read() {
    if (this.options.diffFile) return GuardConfig.withoutBom(fs.readFileSync(this.options.diffFile, 'utf8'));
    const range = this.options.staged ? ['--staged'] : this.options.base ? [`${this.options.base}...HEAD`] : [];
    return execFileSync('git', ['-C', this.options.repo, 'diff', '--no-color', '--no-ext-diff', '--unified=0', ...range], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
  }
}

class Cli {
  static value(argv, index, flag) {
    const value = argv[index];
    if (value === undefined || value.startsWith('--')) throw new Error(`${flag} needs a value`);
    return value;
  }

  static options(argv) {
    const options = { repo: process.cwd(), config: path.join(__dirname, 'assertion-guard.json'), staged: false, base: null, diffFile: null };
    const valued = { '--base': 'base', '--diff-file': 'diffFile', '--repo': 'repo', '--config': 'config' };
    for (let i = 0; i < argv.length; i++) {
      const arg = argv[i];
      if (arg === '--staged') options.staged = true;
      else if (valued[arg]) options[valued[arg]] = Cli.value(argv, ++i, arg);
      else throw new Error(`unknown option ${arg}`);
    }
    return options;
  }

  static report(findings, diff, config) {
    const watched = new Set(diff.hunks.filter((hunk) => config.watches(hunk.file)).map((hunk) => hunk.file));
    if (findings.length === 0) {
      console.log(`assertion-guard: no check removed or loosened (${watched.size} test/page/engine file(s) changed)`);
      return 0;
    }
    console.log(`assertion-guard: ${findings.length} finding(s) in ${watched.size} test/page/engine file(s)`);
    for (const finding of findings) {
      console.log(`${finding.file}:${finding.line}  ${finding.side}  ${finding.kind}`);
      console.log(`  ${{ removed: '-', added: '+', changed: '~' }[finding.side]} ${finding.text}`);
    }
    console.log('Each one needs an approved test case change named in the hand-over, or revert it (references/test-change-guardrail.md).');
    return 1;
  }

  static run(argv) {
    const options = Cli.options(argv);
    const config = new GuardConfig(options.config);
    const diff = DiffParser.parse(new DiffSource(options).read());
    return Cli.report(new AssertionGuard(config).review(diff), diff, config);
  }
}

try {
  process.exitCode = Cli.run(process.argv.slice(2));
} catch (error) {
  console.error(`assertion-guard: ${error.message}`);
  process.exitCode = 2;
}
