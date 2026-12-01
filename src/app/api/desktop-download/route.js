import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const platform = (searchParams.get('platform') || 'windows').toLowerCase();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  // If a compiled binary installer exists in public/downloads/, serve it directly
  const binaryMap = {
    windows: { file: 'HireVision-Lockdown-Windows-Setup.exe', mime: 'application/vnd.microsoft.portable-executable' },
    macos: { file: 'HireVision-Lockdown-macOS.dmg', mime: 'application/x-apple-diskimage' },
    linux: { file: 'HireVision-Lockdown-Linux.deb', mime: 'application/vnd.debian.binary-package' },
  };

  const binInfo = binaryMap[platform];
  if (binInfo) {
    try {
      const binPath = path.join(process.cwd(), 'public', 'downloads', binInfo.file);
      const buffer = await fs.readFile(binPath);
      return new NextResponse(buffer, {
        status: 200,
        headers: {
          'Content-Type': binInfo.mime,
          'Content-Disposition': `attachment; filename="${binInfo.file}"`,
        },
      });
    } catch {
      // Fall through to native platform installer script
    }
  }

  if (platform === 'macos') {
    const macScript = [
      '#!/bin/bash',
      'set -e',
      'echo "=== HireVision AI Lockdown Client — macOS Installer ==="',
      'APP_DIR="$HOME/Applications/HireVisionLockdown"',
      'mkdir -p "$APP_DIR"',
      'if [ -d "./desktop-app" ]; then',
      '  cmake -S ./desktop-app -B ./desktop-app/build',
      '  cmake --build ./desktop-app/build --config Release',
      '  cp -R ./desktop-app/build/HireVisionLockdown.app /Applications/',
      '  echo "Installed /Applications/HireVisionLockdown.app successfully."',
      '  echo "To build a distributable .dmg run: cd desktop-app/build && cpack -G DragNDrop"',
      'else',
      `  echo "Launching HireVision Candidate Login Panel at ${appUrl}/interview/login"`,
      `  open "${appUrl}/interview/login"`,
      'fi',
    ].join('\n');

    return new NextResponse(macScript, {
      status: 200,
      headers: {
        'Content-Type': 'application/x-sh; charset=utf-8',
        'Content-Disposition': 'attachment; filename="HireVision-Lockdown-macOS-Installer.command"',
      },
    });
  }

  if (platform === 'linux') {
    const linuxScript = [
      '#!/usr/bin/env bash',
      'set -e',
      'echo "=== HireVision AI Lockdown Client — Linux Installer (.deb / GTK3) ==="',
      'if [ -d "./desktop-app" ]; then',
      '  cmake -S ./desktop-app -B ./desktop-app/build',
      '  cmake --build ./desktop-app/build -j',
      '  sudo cmake --install ./desktop-app/build',
      '  xdg-mime default hirevision-lockdown.desktop x-scheme-handler/hirevision || true',
      '  echo "Installed /usr/local/bin/HireVisionLockdown and registered hirevision:// protocol."',
      '  echo "To package a .deb installer run: cd desktop-app/build && cpack -G DEB"',
      'else',
      `  echo "Opening HireVision Candidate Login Panel at ${appUrl}/interview/login"`,
      `  xdg-open "${appUrl}/interview/login" || true`,
      'fi',
    ].join('\n');

    return new NextResponse(linuxScript, {
      status: 200,
      headers: {
        'Content-Type': 'application/x-sh; charset=utf-8',
        'Content-Disposition': 'attachment; filename="HireVision-Lockdown-Linux-Installer.sh"',
      },
    });
  }

  // Default: Windows Installer script (.ps1) that builds/installs & registers hirevision:// protocol
  const windowsScript = [
    '# HireVision AI Lockdown Client — Windows x64 Installer',
    '$ErrorActionPreference = "Stop"',
    'Write-Host "=== Installing HireVision AI Lockdown Client for Windows ===" -ForegroundColor Cyan',
    '$InstallDir = "$env:LOCALAPPDATA\\HireVisionLockdown"',
    'New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null',
    'if (Test-Path ".\\desktop-app\\CMakeLists.txt") {',
    '  cmake -S .\\desktop-app -B .\\desktop-app\\build -A x64',
    '  cmake --build .\\desktop-app\\build --config Release',
    '  Copy-Item ".\\desktop-app\\build\\Release\\HireVisionLockdown.exe" "$InstallDir\\HireVisionLockdown.exe" -Force',
    '  & "$InstallDir\\HireVisionLockdown.exe" --install-protocol',
    '  Write-Host "Installed to $InstallDir\\HireVisionLockdown.exe and registered hirevision:// protocol." -ForegroundColor Green',
    '  Write-Host "To build a standalone Windows .exe NSIS installer run: cd desktop-app\\build; cpack -G NSIS"',
    '} else {',
    `  Write-Host "Opening HireVision Candidate Interview Login (${appUrl}/interview/login)..." -ForegroundColor Yellow`,
    `  Start-Process "${appUrl}/interview/login"`,
    '}',
  ].join('\r\n');

  return new NextResponse(windowsScript, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': 'attachment; filename="HireVision-Lockdown-Windows-Installer.ps1"',
    },
  });
}
