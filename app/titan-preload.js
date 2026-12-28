const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("pilot", {
  level: (fn) => ipcRenderer.on("titan:level", (_, level) => fn(level)),
  transcript: (fn) => ipcRenderer.on("titan:transcript", (_, text) => fn(text)),
  send: (op, data) => ipcRenderer.invoke("titan:action", op, data),
  watch: (fn) => ipcRenderer.on("titan:event", (_, data) => fn(data)),
});
