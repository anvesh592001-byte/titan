const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { getSystemStats, parseSystemCommand } = require("../app/system-commands");
const { MemoryStore } = require("../app/memory");
const { RoutineStore } = require("../app/routines");
const { ActionLog } = require("../app/action-log");

test("system-commands parses local power commands cleanly", () => {
  assert.deepEqual(parseSystemCommand("heyy titan, system stats"), { type: "stats" });
  assert.deepEqual(parseSystemCommand("titan mute volume"), { type: "volume", action: "mute" });
  assert.deepEqual(parseSystemCommand("volume up"), { type: "volume", action: "up" });
  assert.deepEqual(parseSystemCommand("dark mode"), { type: "theme", mode: "dark" });
  assert.deepEqual(parseSystemCommand("clear clipboard"), { type: "clipboard_clear" });
  assert.deepEqual(parseSystemCommand("kill notepad"), { type: "kill", target: "notepad" });
  assert.deepEqual(parseSystemCommand("organize screenshots"), { type: "organize_screenshots" });
  assert.equal(parseSystemCommand("tell me a joke"), null);
  const stats = getSystemStats();
  assert.ok(stats.memoryTotalGB > 0);
  assert.ok(stats.summary.includes("RAM"));
});

test("MemoryStore persists remember / recall / forget", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "titan-mem-"));
  const file = path.join(dir, "memory.json");
  try {
    const mem = new MemoryStore(file);
    assert.match(mem.handleCommand("remember my project folder is D:\\Work"), /Remembered/);
    assert.equal(mem.recall("my project folder"), "D:\\Work");
    const mem2 = new MemoryStore(file);
    assert.match(mem2.handleCommand("what is my project folder"), /D:\\Work/);
    assert.match(mem2.handleCommand("forget my project folder"), /Forgot/);
    assert.equal(mem2.recall("my project folder"), null);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("RoutineStore includes defaults and saves custom routines", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "titan-rt-"));
  const file = path.join(dir, "routines.json");
  try {
    const rt = new RoutineStore(file);
    assert.ok(rt.list().includes("morning setup"));
    assert.equal(rt.set("gaming", ["mute volume", "dark mode"]), true);
    const rt2 = new RoutineStore(file);
    assert.deepEqual(rt2.get("gaming"), ["mute volume", "dark mode"]);
    assert.equal(rt2.remove("gaming"), true);
    assert.equal(rt2.get("gaming"), null);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("ActionLog records rolling entries newest-first", () => {
  const log = new ActionLog(3);
  log.record({ action: "move", target: "100,200" });
  log.record({ action: "click", target: "Submit", durationMs: 18 });
  log.record({ action: "type", target: "hello" });
  log.record({ action: "scroll", target: "down" });
  const recent = log.recent(10);
  assert.equal(recent.length, 3);
  assert.equal(recent[0].action, "scroll");
  log.clear();
  assert.equal(log.recent().length, 0);
});
