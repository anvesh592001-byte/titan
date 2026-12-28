// Self-verifying click helper for Titan v0.9.7.
// Compares before/after screen captures using fast sampled byte differences.

function diffScore(before, after, samples = 256) {
  if (!before || !after) return { changed: false, score: 0 };
  const a = Buffer.isBuffer(before) ? before : Buffer.from(before);
  const b = Buffer.isBuffer(after) ? after : Buffer.from(after);
  if (a.length !== b.length) return { changed: true, score: 1 };
  if (a.length === 0) return { changed: false, score: 0 };

  const count = Math.min(samples, a.length);
  const stride = Math.max(1, Math.floor(a.length / count));
  let diff = 0;
  let checked = 0;
  for (let i = 0; i < a.length && checked < count; i += stride) {
    if (a[i] !== b[i]) diff++;
    checked++;
  }
  const score = checked ? diff / checked : 0;
  return { changed: score > 0, score: Number(score.toFixed(4)) };
}

async function verifyAction({ capture, act, retries = 1, minScore = 0.005 }) {
  let attempt = 0;
  let last = { changed: false, score: 0 };
  while (attempt <= retries) {
    const before = await capture();
    await act(attempt);
    const after = await capture();
    last = diffScore(before, after);
    if (last.score >= minScore) {
      return { ok: true, attempts: attempt + 1, ...last };
    }
    attempt++;
  }
  return { ok: false, attempts: attempt, ...last };
}

module.exports = { diffScore, verifyAction };
