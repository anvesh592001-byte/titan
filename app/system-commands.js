// Local-first Windows system & power commands for Titan v0.9.6.
// Runs common actions instantly without calling any AI API.
const { execFile } = require("node:child_process");
const os = require("node:os");
const path = require("node:path");
const fs = require("node:fs");

function runPs(script, timeout = 8000) {
  return new Promise((resolve, reject) => {
    if (process.platform !== "win32") {
      return resolve({ ok: false, output: "PowerShell commands require Windows." });
    }
    execFile(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-Command", script],
      { timeout, windowsHide: true },
      (err, stdout, stderr) => {
        if (err) return reject(Error((stderr || err.message || "Command failed").trim()));
        resolve({ ok: true, output: String(stdout || "").trim() });
      },
    );
  });
}

function getSystemStats() {
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;
  const gb = (b) => (b / 1024 ** 3).toFixed(1);
  return {
    platform: os.platform(),
    arch: os.arch(),
    cpus: os.cpus().length,
    uptimeMinutes: Math.round(os.uptime() / 60),
    memoryUsedGB: Number(gb(usedMem)),
    memoryTotalGB: Number(gb(totalMem)),
    memoryPercent: Math.round((usedMem / totalMem) * 100),
    summary: `RAM ${gb(usedMem)}/${gb(totalMem)} GB (${Math.round((usedMem / totalMem) * 100)}%) · ${os.cpus().length} CPU cores · Up ${Math.round(os.uptime() / 60)}m`,
  };
}

function parseSystemCommand(input) {
  const text = String(input || "")
    .trim()
    .toLowerCase()
    .replace(/[.!?]+$/, "")
    .replace(/^(?:heyy?,?\s+)?titan,?\s+/i, "")
    .replace(/\s+/g, " ");

  if (/^(?:system stats|cpu|ram|memory usage|check (?:cpu|ram|memory|system))$/.test(text)) {
    return { type: "stats" };
  }
  if (/^(?:mute|mute audio|mute volume|sound off)$/.test(text)) {
    return { type: "volume", action: "mute" };
  }
  if (/^(?:unmute|sound on)$/.test(text)) {
    return { type: "volume", action: "unmute" };
  }
  if (/^(?:volume up|increase volume|louder)$/.test(text)) {
    return { type: "volume", action: "up" };
  }
  if (/^(?:volume down|decrease volume|quieter|lower volume)$/.test(text)) {
    return { type: "volume", action: "down" };
  }
  if (/^(?:dark mode|enable dark mode|turn on dark mode)$/.test(text)) {
    return { type: "theme", mode: "dark" };
  }
  if (/^(?:light mode|enable light mode|turn on light mode)$/.test(text)) {
    return { type: "theme", mode: "light" };
  }
  if (/^(?:clear clipboard|empty clipboard)$/.test(text)) {
    return { type: "clipboard_clear" };
  }
  const kill = /^(?:kill|force close|end task|close) ([a-z0-9._ -]+)$/.exec(text);
  if (kill) {
    return { type: "kill", target: kill[1].trim() };
  }
  if (/^(?:organize|sort|move) screenshots$/.test(text)) {
    return { type: "organize_screenshots" };
  }
  return null;
}

async function executeSystemCommand(cmd) {
  if (!cmd) return null;
  switch (cmd.type) {
    case "stats":
      return getSystemStats().summary;
    case "volume": {
      const keys = { mute: 173, unmute: 173, up: 175, down: 174 };
      const count = cmd.action === "up" || cmd.action === "down" ? 5 : 1;
      const code = keys[cmd.action];
      await runPs(
        `$ws = New-Object -ComObject WScript.Shell; 1..${count} | ForEach-Object { $ws.SendKeys([char]${code}) }`,
      );
      return `Volume ${cmd.action}.`;
    }
    case "theme": {
      const val = cmd.mode === "dark" ? 0 : 1;
      await runPs(
        `Set-ItemProperty -Path 'HKCU:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize' -Name AppsUseLightTheme -Value ${val}; ` +
          `Set-ItemProperty -Path 'HKCU:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize' -Name SystemUsesLightTheme -Value ${val}`,
      );
      return `Switched to ${cmd.mode} mode.`;
    }
    case "clipboard_clear":
      await runPs("Set-Clipboard -Value $null");
      return "Clipboard cleared.";
    case "kill": {
      const name = cmd.target.replace(/\.exe$/i, "");
      await runPs(`Stop-Process -Name '${name.replace(/'/g, "''")}' -Force -ErrorAction Stop`);
      return `Closed ${name}.`;
    }
    case "organize_screenshots": {
      const desktop = path.join(os.homedir(), "Desktop");
      const target = path.join(desktop, "Screenshots");
      if (!fs.existsSync(desktop)) return "Desktop folder not found.";
      fs.mkdirSync(target, { recursive: true });
      let moved = 0;
      for (const file of fs.readdirSync(desktop)) {
        if (/screenshot.*\.(png|jpg|jpeg)$/i.test(file)) {
          fs.renameSync(path.join(desktop, file), path.join(target, file));
          moved++;
        }
      }
      return moved ? `Moved ${moved} screenshot(s) to Desktop/Screenshots.` : "No screenshots found on Desktop.";
    }
    default:
      return null;
  }
}

module.exports = {
  getSystemStats,
  parseSystemCommand,
  executeSystemCommand,
};
