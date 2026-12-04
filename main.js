const { app, BrowserWindow, Menu, ipcMain, shell } = require("electron");
const path = require("path");
let win, autoUpdater = null;
try { autoUpdater = require("electron-updater").autoUpdater; } catch { }

// Chỉ chạy một cửa sổ app
if (!app.requestSingleInstanceLock()) app.quit();
app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

function send(state, extra = {}) { if (win && !win.isDestroyed()) win.webContents.send("update:status", { state, ...extra }); }

function setupUpdater() {
  if (!autoUpdater) return;
  autoUpdater.autoDownload = false;          // hỏi người dùng trước khi tải
  autoUpdater.autoInstallOnAppQuit = true;   // tải xong mà chưa bấm cài → tự cài khi thoát app
  autoUpdater.on("checking-for-update", () => send("checking"));
  autoUpdater.on("update-available", i => send("available", { version: i.version, notes: typeof i.releaseNotes === "string" ? i.releaseNotes.replace(/<[^>]+>/g, "").slice(0, 600) : "" }));
  autoUpdater.on("update-not-available", () => send("none"));
  autoUpdater.on("download-progress", p => send("progress", { percent: Math.round(p.percent), speed: Math.round(p.bytesPerSecond / 1024) }));
  autoUpdater.on("update-downloaded", i => send("downloaded", { version: i.version }));
  autoUpdater.on("error", e => send("error", { message: String(e && e.message || e).split("\n")[0].slice(0, 200) }));
}

ipcMain.handle("app:version", () => app.getVersion());
ipcMain.handle("update:check", async () => {
  if (!autoUpdater || !app.isPackaged) { send("error", { message: "Chỉ kiểm tra được cập nhật ở bản đã cài đặt." }); return; }
  try { await autoUpdater.checkForUpdates(); } catch (e) { send("error", { message: String(e.message || e).split("\n")[0] }); }
});
ipcMain.handle("update:download", async () => { try { await autoUpdater.downloadUpdate(); } catch (e) { send("error", { message: String(e.message || e).split("\n")[0] }); } });
ipcMain.handle("update:install", () => { setImmediate(() => autoUpdater.quitAndInstall(false, true)); });
ipcMain.handle("open:releases", () => shell.openExternal("https://github.com/TrungTruong25/EngQuest/releases"));

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 900, minHeight: 640,
    title: "EngQuest — Học tiếng Anh", backgroundColor: "#ffffff",
    icon: path.join(__dirname, "build", "icon.png"),
    webPreferences: { contextIsolation: true, nodeIntegration: false, preload: path.join(__dirname, "preload.js") }
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, "src", "index.html"));
  // Tự kiểm tra cập nhật âm thầm sau khi mở app 5 giây
  win.webContents.once("did-finish-load", () => {
    if (autoUpdater && app.isPackaged) setTimeout(() => autoUpdater.checkForUpdates().catch(() => { }), 5000);
  });
}
app.whenReady().then(() => { setupUpdater(); createWindow(); });
app.on("window-all-closed", () => app.quit());
