// Structured action log for Titan v0.9.6.
// Keeps a rolling timeline of executed actions for visibility & debugging.
class ActionLog {
  constructor(maxEntries = 500) {
    this.maxEntries = maxEntries;
    this.entries = [];
  }

  record({ action, target = "", status = "ok", durationMs = 0, note = "" }) {
    const entry = {
      id: Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6),
      time: new Date().toISOString(),
      action: String(action || "unknown"),
      target: String(target || ""),
      status,
      durationMs: Math.max(0, Math.round(durationMs)),
      note: String(note || ""),
    };
    this.entries.push(entry);
    if (this.entries.length > this.maxEntries) {
      this.entries.splice(0, this.entries.length - this.maxEntries);
    }
    return entry;
  }

  recent(limit = 50) {
    return this.entries.slice(-Math.max(1, limit)).reverse();
  }

  clear() {
    this.entries = [];
  }
}

module.exports = { ActionLog };
