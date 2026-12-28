const test = require("node:test"),
  assert = require("node:assert/strict");
const { Listener } = require("../app/wake");
const { local } = require("../app/commands");
test("live wake accepts a named shortcut but never arms unprefixed follow-ups", () => {
  const s = new Listener();
  assert.equal(s.hear("Hey Titan, open Chrome", 1, true), "open chrome");
  assert.equal(s.hear("open calculator", 2, true), undefined);
  assert.equal(s.hear("Hey Titan", 3, true), "wake");
  assert.equal(s.hear("stop", 4, true), "stop");
});
test("standby ignores incidental commands", () => {
  const s = new Listener();
  assert.equal(s.hear("open chrome"), undefined);
  assert.equal(s.hear("hey titan don't open chrome"), undefined);
});
test("local follow-ups stay armed (no 30-second expiry)", () => {
  const s = new Listener();
  assert.equal(s.hear("Hey Titan", 0), "wake");
  assert.equal(s.hear("open calculator", 29000), "open calculator");
  assert.equal(s.hear("scroll down", 46000), "scroll down");
  assert.equal(s.hear("open chrome", 76001), "open chrome");
});
test("combined, capability question, sleep and stop", () => {
  const s = new Listener();
  assert.equal(s.hear("Hey Titan, notepad kholo"), "open notepad");
  assert.equal(s.hear("what can you do"), "help");
  assert.equal(s.hear("go to sleep"), "sleep");
  assert.equal(s.hear("open notepad"), undefined);
  assert.equal(s.hear("stop"), "stop");
});
test("only known non-destructive shortcuts accepted", () => {
  const s = new Listener();
  s.hear("hey titan");
  for (const x of [
    "open notepad",
    "open calculator",
    "open chrome",
    "scroll down",
    "scroll up",
  ])
    assert.ok(local(s.hear(x)));
  for (const x of ["click", "type yes", "press enter", "delete", "send"])
    assert.equal(s.hear(x), undefined);
});

test("Hi Titan and Hello Titan wake Titan too", () => {
  const { Listener } = require("../app/wake");
  const listener = new Listener();
  assert.equal(listener.hear("Hi Titan", 0), "wake");
  assert.equal(listener.hear("hello titan open notepad", 1), "open notepad");
});
