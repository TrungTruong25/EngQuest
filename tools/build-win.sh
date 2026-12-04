#!/usr/bin/env bash
# Build bộ cài Windows từ Linux (không cần Wine): electron-builder --dir → resedit → makensis → latest.yml
set -e
cd "$(dirname "$0")/.."
V=$(node -p "require('./package.json').version")
rm -rf dist
npx electron-builder --win dir --x64 --publish never -c.win.signAndEditExecutable=false
# electron-builder không tạo app-update.yml với target "dir" → tự ghi (dự phòng cho setFeedURL trong main.js)
printf "owner: TrungTruong25\nrepo: EngQuest\nprovider: github\nreleaseType: release\nupdaterCacheDirName: engquest-updater\n" > dist/win-unpacked/resources/app-update.yml
node tools/set-exe-info.mjs dist/win-unpacked/EngQuest.exe build/icon.ico "$V"
(cd installer && makensis -V2 -DVERSION="$V" engquest.nsi)
node tools/latest-yml.mjs "dist/EngQuest-Setup-$V.exe" "$V"
ls -la dist
