# HireVision AI — Cross-Platform C++ Desktop Lockdown Client

A native C++17 kiosk lockdown browser for **Windows**, **macOS**, and **Linux** that restricts OS-level shortcuts, audits unauthorized screen-capture/remote-control processes, clears the system clipboard, and links directly to the HireVision AI Next.js web portal via signed HMAC handshakes and the `hirevision://` custom URI protocol.

## Architecture
- `CMakeLists.txt` — Cross-platform CMake build targeting Win32/WebView2, macOS Cocoa/WKWebView, and Linux GTK3/WebKitGTK.
- `include/lockdown.h` — Unified cross-platform `LockdownManager` and `ApiClient` interface.
- `src/main.cpp` — Parses `hirevision://interview/<code>?token=<token>`, audits processes, engages lockdown, runs handshake, and launches locked WebView.
- `src/lockdown_win.cpp` — Windows `WH_KEYBOARD_LL` hook blocking `Alt+Tab`, `Win`, `Alt+F4`, `PrintScreen`, `Ctrl+C/V/X`, clipboard wipe, and Toolhelp32 process scanner.
- `src/lockdown_mac.mm` — macOS `NSApplicationPresentationOptions` kiosk mode, `NSPasteboard` wipe, `NSWorkspace` process audit, and fullscreen `WKWebView`.
- `src/lockdown_linux.cpp` — Linux GTK3/WebKitGTK borderless fullscreen kiosk, key filter, clipboard wipe, and `/proc` process audit.
- `src/api_client.cpp` — Links to `POST /api/interview/[id]` (`action: "desktop_handshake"`).

## Build Instructions

### Windows (Visual Studio / MSVC)
```powershell
cd desktop-app
cmake -B build -G "Visual Studio 17 2022" -A x64
cmake --build build --config Release
```

### macOS (Xcode / Clang)
```bash
cd desktop-app
cmake -B build
cmake --build build --config Release
# Output: build/HireVisionLockdown.app
```

### Linux (Ubuntu / Debian)
```bash
sudo apt-get install build-essential cmake libgtk-3-dev libwebkit2gtk-4.1-dev libssl-dev libcurl4-openssl-dev
cd desktop-app
cmake -B build
cmake --build build -j
```

## Protocol Launch Usage
```bash
./HireVisionLockdown "hirevision://interview/int-ai4-8k2m9p?token=<accessToken>"
```
