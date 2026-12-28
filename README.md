# Titan

**Hey Titan.** Control your Windows PC by voice in English, Hindi or Hinglish.

Titan is a fork of the open-source **[Jiwa](https://github.com/AryaBandhu/jiwa)**
(MIT), which itself builds on **Opensky**. It keeps the same desktop-control
engine and changes the name, the wake word and the permission policy.

## What is different from Jiwa

| | Jiwa | Titan |
| --- | --- | --- |
| Wake word | "Hey Jiwa" | **"Hey Titan"** (also "Hi Titan", "Hello Titan", "Okay Titan", "Okay") |
| Listening window | 30 seconds, then standby | **Stays listening** — no 30-second timeout |
| Approvals | Hands-free by default, but send/pay/delete/upload/run still ask | **Full auto** — no confirmation prompts |
| Emergency stop | Esc / Ctrl+Space | **Kept** — Esc / Ctrl+Space still stops everything |

### Full auto, and the one thing kept on purpose

Titan never asks "Are you sure?" before an action. A misheard phrase, a TV, or a
webpage that says the wrong thing can therefore make it act. The emergency stop
(**Esc**, **Ctrl+Space**, or the floating bar) and the action log are deliberately
kept so you can always kill it and see what it did.

## Requirements

- Windows 10/11 (the desktop actions are Windows-only).
- **Node.js 20+** (<https://nodejs.org>) to run/build from source.
- A voice-provider API key. The free **Gemini** tier works: get a key at
  <https://aistudio.google.com/api-keys> (no card needed), then in Titan go to
  **Settings → Connections → Add API key → Gemini**.
- Microphone permission, and Windows speech (en-US) for the local wake word.

## Run from source

```powershell
cd titan
npm install
npm start
```

Open **Settings → Voice**, choose your mic, and click **Test microphone**.
Enable **"Hey Titan"** and set the wake action to **"Start AI voice after wake"**.
Then just say **"Hey Titan"** and talk.

## Build the Windows installer

```powershell
npm install
npm run dist
```

The installer and ZIP are written to `dist/` (for example
`Titan-0.9.5-win-x64.exe`). `npm run pack` builds an unpacked folder for quick
testing; `npm test` runs the test suite.

## Stop it

- **Esc** — stop the current task.
- **Ctrl+Space** — toggle the floating bar / stop.
- Say **"stop"**.

## Safety notes

- Titan can run terminal commands and irreversible actions without asking.
  Only point it at your own machine.
- Screen text is treated as data by the model, but a malicious page can still
  try to steer it. Keep the stop hotkey in mind.
- Every action is logged; see the app's activity/log output.

## License

MIT. The original copyright for Jiwa and Opensky remains in `LICENSE`; this
fork is an unmodified-in-spirit rebrand plus the policy/wake changes above.
