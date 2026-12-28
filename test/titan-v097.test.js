const test = require("node:test");
const assert = require("node:assert/strict");
const { splitChain } = require("../app/chain");
const { diffScore, verifyAction } = require("../app/self-verify");

test("splitChain splits multi-step commands and preserves quotes", () => {
  assert.deepEqual(
    splitChain("heyy titan, open Chrome, go to YouTube, and search lo-fi"),
    ["open Chrome", "go to YouTube", "search lo-fi"],
  );
  assert.deepEqual(
    splitChain('type "hello, world" then press enter'),
    ['type "hello, world"', "press enter"],
  );
  assert.deepEqual(splitChain("open notepad; type hi"), ["open notepad", "type hi"]);
  assert.deepEqual(splitChain(""), []);
});

test("diffScore and verifyAction detect unchanged screens and retry", async () => {
  const same = Buffer.alloc(1024, 5);
  const changed = Buffer.alloc(1024, 5);
  for (let i = 0; i < 64; i++) changed[i * 16] = 9;

  assert.equal(diffScore(same, same).changed, false);
  assert.equal(diffScore(same, changed).changed, true);

  let n = 0;
  const frames = [same, same, same, changed];
  const res = await verifyAction({
    capture: async () => frames[n++] || changed,
    act: async () => {},
    retries: 2,
    minScore: 0.01,
  });
  assert.equal(res.ok, true);
  assert.equal(res.attempts, 2);
});
