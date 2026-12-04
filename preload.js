const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("desktop", {
  version: () => ipcRenderer.invoke("app:version"),
  checkUpdate: () => ipcRenderer.invoke("update:check"),
  downloadUpdate: () => ipcRenderer.invoke("update:download"),
  installUpdate: () => ipcRenderer.invoke("update:install"),
  grammar: text => ipcRenderer.invoke("grammar:check", text),
  openReleases: () => ipcRenderer.invoke("open:releases"),
  onUpdate: cb => ipcRenderer.on("update:status", (_e, s) => cb(s))
});
