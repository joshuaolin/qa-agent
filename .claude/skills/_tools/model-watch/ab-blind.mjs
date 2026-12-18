import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { ConfigFile, PathText } from './lib.mjs';

class ArmText {
  static RUN_LINE = /^[\s>*#_|-]*(usage|tokens|total_tokens|subagent_tokens|tool_uses|duration_ms)[*_]*\s*:/i;
  static MODEL_NAME = /(?:claude[ -])?(?:opus|sonnet|haiku|fable|mythos)(?:[ -]\d+(?:[.-]\d{1,2})?)?/gi;

  static blind(text) {
    let redacted = 0;
    const lines = text.split(/\r?\n/).filter((line) => !ArmText.RUN_LINE.test(line));
    const body = lines.join('\n').replace(ArmText.MODEL_NAME, () => { redacted += 1; return '[model]'; });
    return { body, redacted };
  }
}

class BlindArms {
  constructor(abFolder, name, arms, keyDir) {
    this.abFolder = abFolder;
    this.name = name;
    this.arms = arms;
    this.keyFile = path.join(keyDir, `${path.basename(path.resolve(abFolder))}.txt`);
  }

  static parseArm(text) {
    const at = text.indexOf('=');
    if (at < 1) throw new Error(`arm must be <label>=<file>: ${text}`);
    return { label: text.slice(0, at), file: text.slice(at + 1) };
  }

  targets() {
    return this.arms.map((arm, index) => path.join(this.abFolder, `${this.name}-arm-${index + 1}`));
  }

  check() {
    const missing = this.arms.find((arm) => !fs.existsSync(arm.file));
    if (missing) throw new Error(`arm file not found: ${missing.file}`);
    const taken = this.targets().find((dir) => fs.existsSync(dir));
    if (taken) throw new Error(`already exists, pick another name: ${taken}`);
    const extensions = new Set(this.arms.map((arm) => path.extname(arm.file)));
    if (extensions.size > 1) throw new Error('both arm files must have the same extension');
  }

  write() {
    this.check();
    const order = [...this.arms];
    if (crypto.randomInt(2) === 1) order.reverse();
    const dirs = this.targets();
    const lines = [];
    const notes = [];
    order.forEach((arm, index) => {
      const { body, redacted } = ArmText.blind(fs.readFileSync(arm.file, 'utf8'));
      fs.mkdirSync(dirs[index], { recursive: true });
      fs.writeFileSync(path.join(dirs[index], `report${path.extname(arm.file)}`), body);
      lines.push(`${this.name}-arm-${index + 1} = ${arm.label} (${arm.file})`);
      if (redacted) notes.push(`${this.name}-arm-${index + 1}: ${redacted} model name(s) replaced with [model]`);
    });
    fs.mkdirSync(path.dirname(this.keyFile), { recursive: true });
    fs.appendFileSync(this.keyFile, `${lines.join('\n')}\n`);
    return [`blind copies: ${dirs.map((dir) => path.basename(dir)).join(', ')}; key outside the AB folder: ${this.keyFile}`, ...notes].join('\n');
  }
}

class AbBlindCli {
  static USAGE = 'usage: ab-blind.mjs <abFolder> <name> <labelA>=<fileA> <labelB>=<fileB>';

  constructor(argv) {
    [this.abFolder, this.name, ...this.armArgs] = argv;
  }

  run() {
    try {
      if (!this.abFolder || !this.name || this.armArgs.length !== 2) throw new Error(AbBlindCli.USAGE);
      const keyDir = PathText.expand(new ConfigFile(ConfigFile.defaultPath()).data.abKeyDir, process.cwd());
      const arms = this.armArgs.map((arg) => BlindArms.parseArm(arg));
      console.log(new BlindArms(this.abFolder, this.name, arms, keyDir).write());
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}

new AbBlindCli(process.argv.slice(2)).run();
