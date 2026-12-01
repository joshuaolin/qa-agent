const fs = require('fs');
const os = require('os');
const path = require('path');

class ChatHistory {
  static HEAD_BYTES = 256 * 1024;
  static TITLE_MAX = 70;
  static KEEP_MESSAGES = 160;
  static REMINDER = /<system-reminder>[\s\S]*?<\/system-reminder>/g;

  constructor({ cwd, projectsDir = path.join(os.homedir(), '.claude', 'projects'), limit = 30 }) {
    this.dir = path.join(projectsDir, String(cwd).replace(/[:\\/ ._]/g, '-'));
    this.limit = limit;
  }

  static textOf(content) {
    if (typeof content === 'string') {
      return content;
    }
    if (!Array.isArray(content)) {
      return '';
    }
    return content.filter((block) => block.type === 'text').map((block) => block.text).join('\n');
  }

  static clean(text) {
    return String(text || '').replace(ChatHistory.REMINDER, '').trim();
  }

  static isPrompt(entry) {
    if (entry.type !== 'user' || entry.isMeta || entry.isSidechain || !entry.message) {
      return false;
    }
    const { content } = entry.message;
    if (Array.isArray(content) && content.every((block) => block.type === 'tool_result')) {
      return false;
    }
    const text = ChatHistory.clean(ChatHistory.textOf(content));
    return Boolean(text) && !text.startsWith('<command-') && !text.startsWith('<local-command') && !text.startsWith('Caveat:');
  }

  static imagesIn(content) {
    return Array.isArray(content) ? content.filter((block) => block.type === 'image').length : 0;
  }

  static parse(line) {
    try {
      return JSON.parse(line);
    } catch (error) {
      return null;
    }
  }

  head(file) {
    let fd;
    try {
      fd = fs.openSync(file, 'r');
      const buffer = Buffer.alloc(ChatHistory.HEAD_BYTES);
      const read = fs.readSync(fd, buffer, 0, buffer.length, 0);
      return buffer.toString('utf8', 0, read);
    } catch (error) {
      return '';
    } finally {
      if (fd !== undefined) {
        fs.closeSync(fd);
      }
    }
  }

  titleOf(file) {
    for (const line of this.head(file).split('\n')) {
      const entry = ChatHistory.parse(line);
      if (entry && ChatHistory.isPrompt(entry)) {
        const text = ChatHistory.clean(ChatHistory.textOf(entry.message.content)).replace(/\s+/g, ' ');
        return text.length > ChatHistory.TITLE_MAX ? `${text.slice(0, ChatHistory.TITLE_MAX - 1)}…` : text;
      }
    }
    return null;
  }

  sessions() {
    let names;
    try {
      names = fs.readdirSync(this.dir).filter((name) => /^[0-9a-f-]{36}\.jsonl$/i.test(name));
    } catch (error) {
      return [];
    }
    return names
      .map((name) => {
        const file = path.join(this.dir, name);
        try {
          return { id: name.slice(0, 36), file, updated: fs.statSync(file).mtime };
        } catch (error) {
          return null;
        }
      })
      .filter(Boolean)
      .sort((a, b) => b.updated - a.updated)
      .slice(0, this.limit * 2)
      .map((session) => ({ id: session.id, updated: session.updated.toISOString(), title: this.titleOf(session.file) }))
      .filter((session) => session.title)
      .slice(0, this.limit);
  }

  static inputSummary(input) {
    let flat = '';
    try {
      flat = JSON.stringify(input || {});
    } catch (error) {
      return '';
    }
    if (flat === '{}') {
      return '';
    }
    return flat.length > 240 ? `${flat.slice(0, 239)}…` : flat;
  }

  static toolDetail(input) {
    input = input || {};
    const file = input.file_path || input.path || input.notebook_path;
    const text = file ? String(file).split(/[\\/]/).slice(-2).join('/') : (input.command || input.pattern || input.description || input.skill || input.query || input.url || '');
    const flat = String(text).replace(/\s+/g, ' ').trim();
    return flat.length > 90 ? `${flat.slice(0, 89)}…` : flat;
  }

  transcript(id) {
    if (!/^[0-9a-f-]{36}$/i.test(String(id || ''))) {
      return [];
    }
    let text;
    try {
      text = fs.readFileSync(path.join(this.dir, `${id}.jsonl`), 'utf8');
    } catch (error) {
      return [];
    }
    const messages = [];
    let reply = null;
    for (const line of text.split('\n')) {
      const entry = ChatHistory.parse(line);
      if (!entry || entry.isSidechain) {
        continue;
      }
      if (ChatHistory.isPrompt(entry)) {
        reply = null;
        messages.push({ role: 'user', text: ChatHistory.clean(ChatHistory.textOf(entry.message.content)), images: ChatHistory.imagesIn(entry.message.content) });
        continue;
      }
      if (entry.type !== 'assistant' || !entry.message || !Array.isArray(entry.message.content)) {
        continue;
      }
      if (!reply) {
        reply = { role: 'assistant', text: '', tools: [] };
        messages.push(reply);
      }
      for (const block of entry.message.content) {
        if (block.type === 'text' && block.text.trim()) {
          reply.text += `${reply.text ? '\n\n' : ''}${block.text.trim()}`;
        } else if (block.type === 'tool_use') {
          reply.tools.push({ name: block.name, detail: ChatHistory.toolDetail(block.input) });
        }
      }
    }
    return messages.slice(-ChatHistory.KEEP_MESSAGES);
  }
}

module.exports = ChatHistory;
