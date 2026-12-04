const { app, BrowserWindow, Menu, ipcMain, shell, session } = require("electron");
const path = require("path");
let win, autoUpdater = null;
try { autoUpdater = require("electron-updater").autoUpdater; } catch { }

// Chỉ chạy một cửa sổ app
if (!app.requestSingleInstanceLock()) app.quit();
app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

function send(state, extra = {}) { if (win && !win.isDestroyed()) win.webContents.send("update:status", { state, ...extra }); }

const FEED = { provider: "github", owner: "TrungTruong25", repo: "EngQuest" };
function friendly(e) {
  const m = String(e && e.message || e);
  if (/404|Cannot find latest|No published versions|HttpError: 4/i.test(m)) return "Chưa có bản phát hành nào trên GitHub (hoặc thiếu file latest.yml).";
  if (/ENOTFOUND|ETIMEDOUT|ECONNRESET|net::|getaddrinfo|EAI_AGAIN/i.test(m)) return "Không có kết nối mạng. Hãy thử lại sau.";
  if (/sha512|checksum/i.test(m)) return "File tải về bị lỗi, hãy thử lại.";
  return m.split("\n")[0].slice(0, 160);
}
function setupUpdater() {
  if (!autoUpdater) return;
  // Khai báo nguồn cập nhật trực tiếp → không phụ thuộc file resources/app-update.yml
  try { autoUpdater.setFeedURL(FEED); } catch (e) { }
  autoUpdater.autoDownload = false;          // hỏi người dùng trước khi tải
  autoUpdater.autoInstallOnAppQuit = true;   // tải xong mà chưa bấm cài → tự cài khi thoát app
  autoUpdater.on("checking-for-update", () => send("checking"));
  autoUpdater.on("update-available", i => send("available", { version: i.version, notes: typeof i.releaseNotes === "string" ? i.releaseNotes.replace(/<[^>]+>/g, "").slice(0, 600) : "" }));
  autoUpdater.on("update-not-available", () => send("none"));
  autoUpdater.on("download-progress", p => send("progress", { percent: Math.round(p.percent), speed: Math.round(p.bytesPerSecond / 1024) }));
  autoUpdater.on("update-downloaded", i => send("downloaded", { version: i.version }));
  autoUpdater.on("error", e => send("error", { message: friendly(e) }));
}

ipcMain.handle("app:version", () => app.getVersion());
ipcMain.handle("update:check", async () => {
  if (!autoUpdater || !app.isPackaged) { send("error", { message: "Chỉ kiểm tra được cập nhật ở bản đã cài đặt." }); return; }
  try { await autoUpdater.checkForUpdates(); } catch (e) { send("error", { message: friendly(e) }); }
});
ipcMain.handle("update:download", async () => { try { await autoUpdater.downloadUpdate(); } catch (e) { send("error", { message: friendly(e) }); } });
ipcMain.handle("update:install", () => { setImmediate(() => autoUpdater.quitAndInstall(false, true)); });
// Kiểm tra ngữ pháp/chính tả trực tuyến bằng API công khai của LanguageTool (miễn phí, không cần tài khoản)
ipcMain.handle("grammar:check", async (_e, text) => {
  try {
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 7000);
    const r = await fetch("https://api.languagetool.org/v2/check", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json" }, body: new URLSearchParams({ text: String(text).slice(0, 5000), language: "en-US" }), signal: ctl.signal });
    clearTimeout(tm);
    if (!r.ok) return null;
    const j = await r.json();
    return (j.matches || []).slice(0, 40).map(m => ({ offset: m.offset, length: m.length, msg: m.message, rep: m.replacements && m.replacements[0] ? m.replacements[0].value : "", type: m.rule && m.rule.issueType, cat: m.rule && m.rule.category && m.rule.category.id }));
  } catch (e) { return null; }
});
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
app.whenReady().then(() => {
  // Cho phép micro cho bài luyện nói (shadowing)
  session.defaultSession.setPermissionRequestHandler((_wc, perm, cb) => cb(perm === "media"));
  session.defaultSession.setPermissionCheckHandler((_wc, perm) => perm === "media");
  setupUpdater(); createWindow();
});
app.on("window-all-closed", () => app.quit());
