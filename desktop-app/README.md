# HireVision AI — Installable Cross-Platform C++ Desktop Lockdown Client

A native C++17 kiosk lockdown browser with **CPack native installers** for **Windows (`.exe`)**, **macOS (`.dmg`)**, and **Linux (`.deb`)**. It enforces OS-level shortcut/process lockdown, clears the clipboard, registers the `hirevision://` custom URI handler, and opens directly into `/interview/login` so candidates authenticate with their email & password before entering their scheduled interview.

## Building Native Installers

### Windows (`.exe` NSIS Installer)
```powershell
cd desktop-app
cmake -B build -G "Visual Studio 17 2022" -A x64
cmake --build build --config Release
cd build
cpack -G NSIS
# Place resulting installer at public/downloads/HireVision-Lockdown-Windows-Setup.exe
```

### macOS (`.dmg` DragNDrop Installer)
```bash
cd desktop-app
cmake -B build
cmake --build build --config Release
cd build
cpack -G DragNDrop
# Place resulting installer at public/downloads/HireVision-Lockdown-macOS.dmg
```

### Linux (`.deb` Package + `.desktop` Protocol Handler)
```bash
sudo apt-get install build-essential cmake libgtk-3-dev libwebkit2gtk-4.1-dev libssl-dev libcurl4-openssl-dev
cd desktop-app
cmake -B build
cmake --build build -j
cd build
cpack -G DEB
# Place resulting installer at public/downloads/HireVision-Lockdown-Linux.deb
```

## Protocol Handler Registration
- **Windows**: `HireVisionLockdown.exe --install-protocol` (automatically executed by NSIS installer)
- **macOS**: Declared in `packaging/macos/Info.plist.in` (`CFBundleURLSchemes: hirevision`)
- **Linux**: Installed via `packaging/linux/hirevision-lockdown.desktop` (`MimeType=x-scheme-handler/hirevision;`)
