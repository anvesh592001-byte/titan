// One-phrase routines for Titan v0.9.6.
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

const DEFAULT_PATH = path.join(os.homedir(), ".titan", "routines.json");

const DEFAULT_ROUTINES = {
  "morning setup": [
    "open chrome",
    "open vscode",
  ],
  "focus mode": [
    "dark mode",
    "mute volume",
  ],
};

class RoutineStore {
  constructor(filePath = DEFAULT_PATH) {
    this.filePath = filePath;
    this.routines = { ...DEFAULT_ROUTINES };
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const parsed = JSON.parse(fs.readFileSync(this.filePath, "utf8"));
        if (parsed && typeof parsed === "object") {
          this.routines = { ...DEFAULT_ROUTINES, ...parsed };
        }
      }
    } catch {
      this.routines = { ...DEFAULT_ROUTINES };
    }
    return this.routines;
  }

  save() {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(this.routines, null, 2), "utf8");
  }

  set(name, steps) {
    const k = String(name || "").trim().toLowerCase();
    if (!k || !Array.isArray(steps) || !steps.length) return false;
    this.routines[k] = steps.map((s) => String(s).trim()).filter(Boolean);
    this.save();
    return true;
  }

  get(name) {
    const k = String(name || "").trim().toLowerCase();
    return this.routines[k] ? [...this.routines[k]] : null;
  }

  remove(name) {
    const k = String(name || "").trim().toLowerCase();
    if (!Object.hasOwn(this.routines, k)) return false;
    delete this.routines[k];
    this.save();
    return true;
  }

  list() {
    return Object.keys(this.routines);
  }
}

module.exports = { RoutineStore, DEFAULT_ROUTINES };
