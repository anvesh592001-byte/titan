// Multi-step voice/text command chaining for Titan v0.9.7.
// Splits natural phrases like "open chrome, go to youtube and search lofi"
// into ordered steps without breaking quoted strings or short "type ..." text.

function splitChain(input) {
  const raw = String(input || "")
    .trim()
    .replace(/^(?:heyy?,?\s+)?titan,?\s+/i, "")
    .replace(/[.!?]+$/, "")
    .trim();
  if (!raw) return [];

  const parts = [];
  let buf = "";
  let quote = null;

  const flush = () => {
    const step = buf.trim().replace(/^(?:and\s+)?then\s+/i, "").trim();
    if (step) parts.push(step);
    buf = "";
  };

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (quote) {
      buf += ch;
      if (ch === quote && raw[i - 1] !== "\\") quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      buf += ch;
      continue;
    }
    if (ch === ";" || ch === "\n") {
      flush();
      continue;
    }
    const rest = raw.slice(i);
    const sep = /^(?:,\s*(?:and\s+)?(?:then\s+)?|\s+and\s+(?:then\s+)?|\s+then\s+)/i.exec(rest);
    if (sep && buf.trim().length > 0) {
      flush();
      i += sep[0].length - 1;
      continue;
    }
    buf += ch;
  }
  flush();
  return parts;
}

module.exports = { splitChain };
