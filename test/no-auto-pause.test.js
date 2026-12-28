const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { waitForApprovalRelease } = require("../app/input-guard");

const root = path.join(__dirname, "..");

test("main.js disables automatic takeover pausing in arm() and removes misleading message", () => {
  const main = fs.readFileSync(path.join(root, "app/main.js"), "utf8");
  assert.match(
    main,
    /function arm\(\)\s*\{\s*disarm\(\);[\s\S]*?if \(config\.takeoverPause !== true\) return;/,
    "arm() must exit early when takeoverPause is not explicitly enabled",
  );
  assert.ok(
    !main.includes('finish(tr("Paused. You took over."), "paused")') ||
      main.indexOf('if (config.takeoverPause !== true) return;') <
        main.indexOf('finish(tr("Paused. You took over."), "paused")'),
    "arm() auto-pause line must be unreachable by default",
  );
  assert.ok(
    !main.includes('return end("paused", tr("Paused. You took over."));'),
    "misleading 'Paused. You took over.' message must be removed from problem()",
  );
});

test("headless cli and runner do not auto-pause on mouse move or typing", () => {
  const cli = fs.readFileSync(path.join(root, "app/headless/cli.js"), "utf8");
  const runner = fs.readFileSync(path.join(root, "app/headless/runner.js"), "utf8");
  assert.match(cli, /if \(false && id === monitor && \(moved\(point\) \|\| driver\.typing\(\)\)\)/);
  assert.match(runner, /if \(false && \(movedDuringAction\(mode, last, current\) \|\| driver\.typing\(\)\)\)/);
});

test("input-guard waitForApprovalRelease does not throw takeover pause by default", async () => {
  const controller = new AbortController();
  // Simulate a mouse button / key appearing pressed during release check.
  const held = (code) => (code === 1 ? -32768 : 0);
  await assert.doesNotReject(() =>
    waitForApprovalRelease(held, {
      signal: controller.signal,
      interrupted: () => true,
      delay: async () => {},
      now: () => 0,
    }),
  );
});
