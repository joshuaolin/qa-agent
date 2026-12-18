import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const BOM = String.fromCharCode(0xfeff);

export const TOOL_DIR = path.dirname(fileURLToPath(import.meta.url));

export class PathText {
  static expand(text, cwd) {
    return text
      .replace(/^~(?=[\\/])/, os.homedir())
      .replace(/%([A-Z_]+)%/g, (whole, name) => process.env[name] || path.join(os.homedir(), '.claude'))
      .replace('{cwd}', cwd);
  }
}

export class JsonText {
  static parse(text) {
    return JSON.parse(text.startsWith(BOM) ? text.slice(BOM.length) : text);
  }

  static read(file) {
    return JsonText.parse(fs.readFileSync(file, 'utf8'));
  }
}

export class ModelKey {
  static PATTERN = /^[a-z]+-\d+(?:-\d{1,2})?$/;

  static from(family, major, minor) {
    return [family.toLowerCase(), major, minor].filter(Boolean).join('-');
  }

  static family(key) {
    return key.split('-')[0];
  }

  static valid(key) {
    return ModelKey.PATTERN.test(key);
  }

  static ofModelLine(value) {
    if (!value || value === 'inherit') return 'session';
    return value;
  }

  static isPinned(modelLine) {
    return modelLine.startsWith('claude-');
  }
}

export class ConfigFile {
  constructor(file) {
    this.file = file;
    this.data = JsonText.read(file);
  }

  static defaultPath() {
    return path.join(TOOL_DIR, 'model-watch.config.json');
  }

  saveKnown(known) {
    const groups = new Map();
    for (const key of known) {
      const family = ModelKey.family(key);
      if (!groups.has(family)) groups.set(family, []);
      groups.get(family).push(JSON.stringify(key));
    }
    const lines = [...groups.keys()].sort().map((family) => `    ${groups.get(family).join(', ')}`);
    const block = `"known": [\n${lines.join(',\n')}\n  ]`;
    const raw = fs.readFileSync(this.file, 'utf8');
    const next = raw.replace(/"known"\s*:\s*\[[\s\S]*?\]/, block);
    JsonText.parse(next);
    fs.writeFileSync(this.file, next);
    this.data.known = known;
  }
}
