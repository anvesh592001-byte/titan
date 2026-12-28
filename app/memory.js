// Persistent personal memory for Titan v0.9.6.
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

const DEFAULT_PATH = path.join(os.homedir(), ".titan", "memory.json");

class MemoryStore {
  constructor(filePath = DEFAULT_PATH) {
    this.filePath = filePath;
    this.data = {};
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.filePath)) {
        this.data = JSON.parse(fs.readFileSync(this.filePath, "utf8")) || {};
      }
    } catch {
      this.data = {};
    }
    return this.data;
  }

  save() {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), "utf8");
  }

  remember(key, value) {
    const k = String(key || "").trim().toLowerCase();
    if (!k) return false;
    this.data[k] = { value: String(value ?? "").trim(), updatedAt: new Date().toISOString() };
    this.save();
    return true;
  }

  recall(key) {
    const k = String(key || "").trim().toLowerCase();
    return this.data[k]?.value ?? null;
  }

  forget(key) {
    const k = String(key || "").trim().toLowerCase();
    if (!Object.hasOwn(this.data, k)) return false;
    delete this.data[k];
    this.save();
    return true;
  }

  all() {
    return Object.entries(this.data).map(([key, entry]) => ({
      key,
      value: entry.value,
      updatedAt: entry.updatedAt,
    }));
  }

  handleCommand(input) {
    const text = String(input || "")
      .trim()
      .replace(/[.!?]+$/, "")
      .replace(/^(?:heyy?,?\s+)?titan,?\s+/i, "");

    const rem = /^remember (?:that )?(.+?) (?:is|=) (.+)$/i.exec(text);
    if (rem) {
      this.remember(rem[1], rem[2]);
      return `Remembered: ${rem[1].trim()} = ${rem[2].trim()}`;
    }

    const ask = /^(?:what is|what's|recall) (.+)$/i.exec(text);
    if (ask) {
      const value = this.recall(ask[1]);
      return value ? `${ask[1].trim()}: ${value}` : `I don't remember anything for "${ask[1].trim()}".`;
    }

    const del = /^forget (.+)$/i.exec(text);
    if (del) {
      return this.forget(del[1])
        ? `Forgot "${del[1].trim()}".`
        : `Nothing stored for "${del[1].trim()}".`;
    }
    return null;
  }
}

module.exports = { MemoryStore };
