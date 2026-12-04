; Bộ cài EngQuest (NSIS) — biên dịch bằng makensis, không cần Wine.
; Hỗ trợ cập nhật tự động của electron-updater: chạy với  --updated /S --force-run
Unicode true
!include "MUI2.nsh"
!include "FileFunc.nsh"
!include "LogicLib.nsh"

!ifndef VERSION
  !define VERSION "1.0.0"
!endif
!ifndef SRCDIR
  !define SRCDIR "..\dist\win-unpacked"
!endif
!ifndef OUTFILE
  !define OUTFILE "..\dist\EngQuest-Setup-${VERSION}.exe"
!endif
!define APPNAME "EngQuest"
!define APPEXE "EngQuest.exe"
!define UNINSTKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}"

Name "${APPNAME} ${VERSION}"
Caption "Cài đặt ${APPNAME} — Học tiếng Anh"
OutFile "${OUTFILE}"
InstallDir "$LOCALAPPDATA\Programs\${APPNAME}"
InstallDirRegKey HKCU "Software\${APPNAME}" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "EngQuest ${VERSION}"
VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=1033 "ProductName" "${APPNAME}"
VIAddVersionKey /LANG=1033 "FileDescription" "EngQuest Setup"
VIAddVersionKey /LANG=1033 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1033 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=1033 "CompanyName" "Trung"
VIAddVersionKey /LANG=1033 "LegalCopyright" "Trung"

!define MUI_ICON "..\build\icon.ico"
!define MUI_UNICON "..\build\icon.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "Chào mừng đến với EngQuest"
!define MUI_WELCOMEPAGE_TEXT "Trình cài đặt sẽ cài EngQuest — app học tiếng Anh qua trò chơi — vào máy tính của bạn.$\r$\n$\r$\nKhông cần quyền quản trị. Tiến độ học được giữ nguyên khi cập nhật hoặc cài lại.$\r$\n$\r$\nBấm Tiếp để tiếp tục."
!define MUI_FINISHPAGE_RUN "$INSTDIR\${APPEXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Mở EngQuest ngay"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Vietnamese"

Var IsUpdate
Var ForceRun

Function .onInit
  StrCpy $IsUpdate "0"
  StrCpy $ForceRun "0"
  ${GetParameters} $R0
  ClearErrors
  ${GetOptions} $R0 "--updated" $R1
  IfErrors +2
    StrCpy $IsUpdate "1"
  ClearErrors
  ${GetOptions} $R0 "--force-run" $R1
  IfErrors +2
    StrCpy $ForceRun "1"
FunctionEnd

Section "EngQuest" SecMain
  ; Đóng app nếu đang chạy
  nsExec::Exec 'taskkill /F /IM "${APPEXE}"'
  Sleep 800
  SetOutPath "$INSTDIR"
  ; Xóa bản cũ (trừ dữ liệu học — nằm ở %APPDATA%, không ở đây)
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  File /r "${SRCDIR}\*.*"
  File "/oname=icon.ico" "..\build\icon.ico"

  WriteUninstaller "$INSTDIR\Uninstall EngQuest.exe"
  WriteRegStr HKCU "Software\${APPNAME}" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayName" "EngQuest - Học tiếng Anh"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNINSTKEY}" "Publisher" "Trung"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "${UNINSTKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTKEY}" "UninstallString" '"$INSTDIR\Uninstall EngQuest.exe"'
  WriteRegStr HKCU "${UNINSTKEY}" "QuietUninstallString" '"$INSTDIR\Uninstall EngQuest.exe" /S'
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKCU "${UNINSTKEY}" "EstimatedSize" "$0"

  ; Lối tắt (khi cập nhật thì chỉ làm mới, không tạo thêm)
  CreateDirectory "$SMPROGRAMS\EngQuest"
  CreateShortcut "$SMPROGRAMS\EngQuest\EngQuest.lnk" "$INSTDIR\${APPEXE}" "" "$INSTDIR\icon.ico"
  CreateShortcut "$SMPROGRAMS\EngQuest\Gỡ cài đặt EngQuest.lnk" "$INSTDIR\Uninstall EngQuest.exe"
  ${If} $IsUpdate == "0"
    CreateShortcut "$DESKTOP\EngQuest.lnk" "$INSTDIR\${APPEXE}" "" "$INSTDIR\icon.ico"
  ${ElseIf} ${FileExists} "$DESKTOP\EngQuest.lnk"
    CreateShortcut "$DESKTOP\EngQuest.lnk" "$INSTDIR\${APPEXE}" "" "$INSTDIR\icon.ico"
  ${EndIf}
SectionEnd

Function .onInstSuccess
  ; Cập nhật tự động: mở lại app sau khi cài xong
  ${If} $ForceRun == "1"
    Exec '"$INSTDIR\${APPEXE}"'
  ${EndIf}
FunctionEnd

Section "Uninstall"
  nsExec::Exec 'taskkill /F /IM "${APPEXE}"'
  Sleep 800
  RMDir /r "$INSTDIR"
  Delete "$DESKTOP\EngQuest.lnk"
  RMDir /r "$SMPROGRAMS\EngQuest"
  DeleteRegKey HKCU "${UNINSTKEY}"
  DeleteRegKey HKCU "Software\${APPNAME}"
  ; Tiến độ học ở %APPDATA%\engquest được giữ lại để cài lại không mất dữ liệu
SectionEnd
