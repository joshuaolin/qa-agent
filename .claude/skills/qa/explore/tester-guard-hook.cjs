const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = fs.realpathSync.native(path.resolve(__dirname, '..', '..', '..', '..'));

class RealPath {
  static of(file) {
    const absolute = path.resolve(ROOT, String(file || ''));
    if (/:/.test(absolute.slice(2))) throw new Error(`"${absolute}" names a file stream`);
    const rest = [];
    let current = absolute;
    while (!fs.existsSync(current)) {
      const parent = path.dirname(current);
      if (parent === current) throw new Error(`"${absolute}" has no existing folder`);
      rest.unshift(path.basename(current));
      current = parent;
    }
    if (rest.some((part) => part === '..' || /~\d/.test(part))) throw new Error(`"${absolute}" cannot be resolved`);
    return path.join(fs.realpathSync.native(current), ...rest);
  }

  static inside(file, folder) {
    const relative = path.relative(folder.toLowerCase(), file.toLowerCase());
    return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
  }
}

class Binding {
  static FILE = path.join(os.tmpdir(), 'exploratory-tester-hook-bindings.json');

  static RUN_FOLDER = [
    /^qa-reports[\\/](EXP-[^\\/]+)/i,
    /^qa-reports[\\/](TC-[^\\/]+[\\/]explore[\\/][^\\/]+)/i
  ];

  constructor(id) {
    this.id = id || 'unknown';
    this.all = fs.existsSync(Binding.FILE) ? JSON.parse(fs.readFileSync(Binding.FILE, 'utf8')) : {};
  }

  static runFolder(file) {
    const relative = path.relative(ROOT.toLowerCase(), file.toLowerCase());
    const match = Binding.RUN_FOLDER.map((re) => relative.match(re)).find(Boolean);
    return match ? path.join(ROOT, 'qa-reports', match[1]) : null;
  }

  get folder() {
    return this.all[this.id] || null;
  }

  claim(file) {
    const folder = Binding.runFolder(file);
    if (!folder) return `${file} is not in a run folder (qa-reports\\EXP-<name>\\ or qa-reports\\TC-<KEY>\\explore\\<group>\\)`;
    if (this.folder) return RealPath.inside(file, this.folder) ? null : `this tester works in ${this.folder}, not ${file}`;
    this.all[this.id] = folder;
    fs.writeFileSync(Binding.FILE, JSON.stringify(this.all), 'utf8');
    return null;
  }
}

class TesterGuard {
  static SAFE_PATH = '"([^"`$;|&<>()\\r\\n]+)"';

  static SESSION = new RegExp(`^node \\.claude[\\\\/]skills[\\\\/]qa[\\\\/]explore[\\\\/]explore-step\\.cjs --session ${TesterGuard.SAFE_PATH}( --config ${TesterGuard.SAFE_PATH})?$`);

  static GUARD = /^node utilities[\\/]schedule-guard\.js (check|wait)( --minutes \d{1,3})?$/;

  static READABLE = [
    path.join(ROOT, '.claude', 'skills', 'qa', 'references'),
    path.join(ROOT, '.claude', 'skills', 'qa', 'explore', 'README.md'),
    path.join(ROOT, '.claude', 'agents', 'exploratory-tester.md')
  ];

  constructor(input) {
    this.tool = input.tool_name;
    this.args = input.tool_input || {};
    this.binding = new Binding(input.agent_id || input.transcript_path || input.session_id);
  }

  command() {
    const command = String(this.args.command || '').trim();
    if (TesterGuard.GUARD.test(command)) return null;
    const match = command.match(TesterGuard.SESSION);
    if (!match) return 'exploratory-tester may only run "node utilities\\schedule-guard.js check|wait" and "node .claude\\skills\\qa\\explore\\explore-step.cjs --session \\"<its run folder>\\s<n>\\" [--config \\"<file>\\"]", one command, nothing else';
    const problem = this.binding.claim(RealPath.of(match[1]));
    if (problem) return problem;
    if (!match[3]) return null;
    const config = RealPath.of(match[3]);
    const configFolder = this.binding.folder && path.dirname(this.binding.folder);
    const allowed = RealPath.inside(config, this.binding.folder) || (configFolder && /[\\/]explore$/i.test(configFolder) && path.dirname(config).toLowerCase() === configFolder.toLowerCase());
    return allowed ? null : `--config must be in the run folder or the TC explore folder, not ${config}`;
  }

  write() {
    return this.binding.claim(RealPath.of(this.args.file_path));
  }

  read() {
    const file = RealPath.of(this.args.file_path);
    if (TesterGuard.READABLE.some((allowed) => RealPath.inside(file, allowed))) return null;
    if (this.binding.folder && RealPath.inside(file, this.binding.folder)) return null;
    return `exploratory-tester may read only qa references, explore\\README.md, its agent file and its own run folder, not ${file}`;
  }

  static HARNESS = new Set(['SubagentHandback']);

  decide() {
    if (TesterGuard.HARNESS.has(this.tool)) return null;
    if (this.tool === 'PowerShell' || this.tool === 'Bash') return this.command();
    if (this.tool === 'Write' || this.tool === 'Edit' || this.tool === 'NotebookEdit') return this.write();
    if (this.tool === 'Read') return this.read();
    return `exploratory-tester may not use ${this.tool}`;
  }
}

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => { raw += chunk; });
process.stdin.on('end', () => {
  let reason;
  try {
    reason = new TesterGuard(JSON.parse(raw.replace(/^\uFEFF/, ''))).decide();
  } catch (error) {
    reason = `tester guard blocked the call: ${error.message}`;
  }
  if (reason) {
    process.stderr.write(`${reason}\n`);
    process.exitCode = 2;
  }
});
