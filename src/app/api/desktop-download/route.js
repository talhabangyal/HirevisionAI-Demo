import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const platform = (searchParams.get('platform') || 'windows').toLowerCase();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  // Serve real compiled binaries directly from desktop-app/ when present
  const binaryMap = {
    windows: {
      file: 'HireVisionLockdown-Windows-x64.exe',
      mime: 'application/vnd.microsoft.portable-executable',
    },
    macos: {
      file: 'HireVisionLockdown-macOS-Universal.dmg',
      mime: 'application/x-apple-diskimage',
    },
    linux: {
      file: 'HireVisionLockdown-Linux-x86_64.deb',
      mime: 'application/vnd.debian.binary-package',
    },
  };

  const binInfo = binaryMap[platform];
  if (binInfo) {
    try {
      const binPath = path.join(process.cwd(), 'desktop-app', binInfo.file);
      const buffer = await fs.readFile(binPath);
      return new NextResponse(buffer, {
        status: 200,
        headers: {
          'Content-Type': binInfo.mime,
          'Content-Disposition': `attachment; filename="${binInfo.file}"`,
        },
      });
    } catch {
      // Fall through to native platform installer script when host OS binary is not prebuilt
    }
  }

  if (platform === 'macos') {
    const macScript = [
      '#!/bin/bash',
      'set -e',
      'echo "=== HireVision AI Lockdown Client — macOS Universal (Apple Silicon ARM64 + Intel x86_64) ==="',
      'if [ -d "./desktop-app" ]; then',
      '  cmake -S ./desktop-app -B ./desktop-app/build -DCMAKE_OSX_ARCHITECTURES="arm64;x86_64"',
      '  cmake --build ./desktop-app/build --config Release',
      '  (cd ./desktop-app/build && cpack -G DragNDrop)',
      '  cp -R ./desktop-app/build/HireVisionLockdown.app /Applications/',
      '  echo "Installed Universal /Applications/HireVisionLockdown.app (ARM64 + Intel)."',
      'else',
      `  open "${appUrl}/auth/login?mode=interview"`,
      'fi',
    ].join('\n');

    return new NextResponse(macScript, {
      status: 200,
      headers: {
        'Content-Type': 'application/x-sh; charset=utf-8',
        'Content-Disposition': 'attachment; filename="HireVisionLockdown-macOS-Universal-Installer.command"',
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
      '  (cd ./desktop-app/build && cpack -G DEB)',
      '  sudo cmake --install ./desktop-app/build',
      '  xdg-mime default hirevision-lockdown.desktop x-scheme-handler/hirevision || true',
      '  echo "Installed /usr/local/bin/HireVisionLockdown and registered hirevision:// protocol."',
      'else',
      `  xdg-open "${appUrl}/auth/login?mode=interview" || true`,
      'fi',
    ].join('\n');

    return new NextResponse(linuxScript, {
      status: 200,
      headers: {
        'Content-Type': 'application/x-sh; charset=utf-8',
        'Content-Disposition': 'attachment; filename="HireVisionLockdown-Linux-Installer.sh"',
      },
    });
  }

  return NextResponse.json({ error: 'Unsupported platform.' }, { status: 400 });
}
