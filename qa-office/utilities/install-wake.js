const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class WakeInstaller {
  static FILES = [
    { name: 'vosk.js', url: 'https://cdn.jsdelivr.net/npm/vosk-browser@0.0.8/dist/vosk.js', sha256: '29504515526e974f4cb053cf08811c4de5fb2a74007c0a5a957db50eaa8d5d0c' },
    { name: 'wake-model.tar.gz', url: 'https://ccoreilly.github.io/vosk-browser/models/vosk-model-small-en-us-0.15.tar.gz', sha256: 'f0b24bb92a48ca575b6a96500d6b543f0f079c573dfe85bbe16001fc0404e1d8' }
  ];

  static hash(buffer) {
    return crypto.createHash('sha256').update(buffer).digest('hex');
  }

  constructor(root) {
    this.dir = path.join(root, 'public', 'vendor');
  }

  async fetchTo(file) {
    const target = path.join(this.dir, file.name);
    if (fs.existsSync(target) && WakeInstaller.hash(fs.readFileSync(target)) === file.sha256) {
      console.log(`${file.name}: already installed (checksum ok)`);
      return;
    }
    console.log(`${file.name}: downloading ${file.url}`);
    const res = await fetch(file.url);
    if (!res.ok) {
      throw new Error(`${file.name}: download failed (${res.status})`);
    }
    const body = Buffer.from(await res.arrayBuffer());
    const got = WakeInstaller.hash(body);
    if (got !== file.sha256) {
      throw new Error(`${file.name}: checksum mismatch (got ${got}), not saved`);
    }
    fs.writeFileSync(`${target}.part`, body);
    fs.renameSync(`${target}.part`, target);
    console.log(`${file.name}: ${(body.length / 1048576).toFixed(1)} MB saved`);
  }

  async run() {
    fs.mkdirSync(this.dir, { recursive: true });
    for (const file of WakeInstaller.FILES) {
      await this.fetchTo(file);
    }
    console.log('Wake word installed. Reload the dashboard and click "wake".');
  }
}

new WakeInstaller(path.resolve(__dirname, '..')).run().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
