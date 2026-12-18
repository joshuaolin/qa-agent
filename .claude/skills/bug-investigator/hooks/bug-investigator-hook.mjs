import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

class Casebook {
  constructor(dir) {
    this.dir = dir;
  }

  all() {
    if (!fs.existsSync(this.dir)) return [];
    return fs.readdirSync(this.dir)
      .filter((name) => name.endsWith('.md'))
      .sort()
      .reverse()
      .map((name) => this.read(name));
  }

  static slug(name) {
    return name.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '');
  }

  directives() {
    return this.all().filter((c) => c.type === 'directive');
  }

  latest(count) {
    return this.all().filter((c) => c.type !== 'directive').slice(0, count);
  }

  read(name) {
    const lines = fs.readFileSync(path.join(this.dir, name), 'utf8').split(/\r?\n/);
    const field = (prefix) => {
      const line = lines.find((l) => l.startsWith(prefix));
      return line ? line.slice(prefix.length).trim() : '';
    };
    return { name, type: field('type:'), rule: field('Rule:'), short: field('Short:') };
  }
}

class BugInvestigatorHook {
  static TRIGGERS = /\b(mali|ulit|bakit|sayang|sira|nasira|fail(ed|s|ing)?|errors?|bug|ulitin|hindi tama|iba (ang )?ibig|di mo nakuha|broken|wrong|incorrect|redo|messed up|not what i (meant|asked|wanted)|that['’]?s not (it|right|what)|does ?n[o'’]t work|did ?n[o'’]t work|not working|still (failing|broken)|why (did|does|is|isn['’]?t)|hindi yan|hindi ganyan|di yan|hindi gumana|di gumana|ayaw gumana)\b/i;
  static LATEST_COUNT = 5;
  static REFERENCE_POINTERS = [
    {
      pattern: /essilor\.com/i,
      file: '.claude/skills/qa/references/feature-maps/gws.md',
      text: 'essilor.com: read qa-agent references/feature-maps/gws.md, section "Traps", before writing or running any check on these sites.',
    },
    {
      pattern: /atlassian\.net|\bjira\b/i,
      file: '.claude/skills/qa/references/jira-api.md',
      text: 'Jira: read qa-agent references/jira-api.md first and call Jira only through main/JiraClient.js (the api.atlassian.com gateway). The site URL returns 401 for a scoped token; that is not a dead token.',
    },
  ];

  constructor(event, casebook) {
    this.event = event;
    this.casebook = casebook;
  }

  async run() {
    const input = (await this.readInput()) || {};
    const prompt = typeof input.prompt === 'string' ? input.prompt : '';
    const cwd = typeof input.cwd === 'string' ? input.cwd : process.cwd();
    const context = this.event === 'session' ? this.sessionContext() : this.promptContext(prompt, cwd);
    if (!context) return;
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: {
        hookEventName: this.event === 'session' ? 'SessionStart' : 'UserPromptSubmit',
        additionalContext: context,
      },
    }));
  }

  readInput() {
    return new Promise((resolve) => {
      let raw = '';
      process.stdin.on('data', (chunk) => { raw += chunk; });
      process.stdin.on('end', () => {
        try { resolve(JSON.parse(raw.replace(/^\uFEFF/, '').trim() || '{}')); } catch { resolve({}); }
      });
    });
  }

  sessionContext() {
    const format = (c) => `- ${Casebook.slug(c.name)}: ${c.short || c.rule}`;
    const directives = this.casebook.directives().map(format);
    const latest = this.casebook.latest(BugInvestigatorHook.LATEST_COUNT).map(format);
    const blocks = [];
    if (directives.length) blocks.push("The owner's standing directives (always apply; a long rule is shown as its Short: line, so read the case file's Rule: before working in that area; each name is the file cases/<date>-<name>.md):", ...directives);
    if (latest.length) blocks.push('bug-investigator casebook, latest rules (check before acting in the same area):', ...latest);
    return blocks.join('\n');
  }

  static AGENT_MESSAGE = /<agent-message\b|^Another Claude session sent a message/;

  promptContext(prompt, cwd) {
    if (BugInvestigatorHook.AGENT_MESSAGE.test(prompt)) return '';
    const lines = [];
    if (BugInvestigatorHook.TRIGGERS.test(prompt)) {
      lines.push('bug-investigator: this prompt looks like a bug, failure or correction. Load the bug-investigator skill: investigate with evidence, search cases/ first, and log the case with its prevention rule once solved.');
    }
    for (const pointer of BugInvestigatorHook.REFERENCE_POINTERS) {
      if (pointer.pattern.test(prompt) && fs.existsSync(path.join(cwd, pointer.file))) lines.push(pointer.text);
    }
    return lines.join('\n');
  }
}

const skillDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
await new BugInvestigatorHook(process.argv[2], new Casebook(path.join(skillDir, 'cases'))).run();
