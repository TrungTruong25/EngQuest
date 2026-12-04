# EngQuest — Học tiếng Anh qua trò chơi (Windows / Electron)

## Chạy từ mã nguồn
    npm install
    npm start

## Build bộ cài (từ Linux, không cần Wine)
    ./tools/build-win.sh      # → dist/EngQuest-Setup-<version>.exe + dist/latest.yml
Trên Windows có thể dùng thẳng: `npx electron-builder --win nsis`.

## Phát hành bản cập nhật (GitHub Releases)
App tự kiểm tra bản mới từ https://github.com/TrungTruong25/EngQuest/releases (repo phải để Public).
1. Tăng "version" trong package.json (vd. 1.0.0 → 1.1.0).
2. Chạy ./tools/build-win.sh.
3. Tạo Release mới, tag `v1.1.0`, đính kèm 2 file: `EngQuest-Setup-1.1.0.exe` và `latest.yml`.
App đã cài sẽ báo "Có phiên bản mới" khi mở (hoặc bấm Hồ sơ → Kiểm tra cập nhật), tải về và cài đè; tiến độ học giữ nguyên.

## Cấu trúc
- src/data.js — nội dung lộ trình. src/app.js — bài học, SRS, mini-game, cập nhật.
- main.js / preload.js — cửa sổ Electron + electron-updater.
- installer/engquest.nsi — bộ cài NSIS (cài cho người dùng hiện tại, không cần quyền admin).
