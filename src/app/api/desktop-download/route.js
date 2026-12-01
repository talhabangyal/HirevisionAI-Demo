import { NextResponse } from 'next/server';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const platform = (searchParams.get('platform') || 'windows').toLowerCase();

  const manifests = {
    windows: {
      filename: 'HireVision-Lockdown-Windows-x64-Setup.txt',
      title: 'HireVision AI Lockdown Client — Windows (x64)',
      buildCmd: 'cd desktop-app && cmake -B build -A x64 && cmake --build build --config Release',
      protocolReg: 'Register hirevision:// URI handler in HKCU\\Software\\Classes\\hirevision',
    },
    macos: {
      filename: 'HireVision-Lockdown-macOS-Universal-Setup.txt',
      title: 'HireVision AI Lockdown Client — macOS (Apple Silicon & Intel)',
      buildCmd: 'cd desktop-app && cmake -B build && cmake --build build --config Release',
      protocolReg: 'Info.plist CFBundleURLSchemes: hirevision',
    },
    linux: {
      filename: 'HireVision-Lockdown-Linux-x86_64-Setup.txt',
      title: 'HireVision AI Lockdown Client — Linux (GTK3 + WebKitGTK)',
      buildCmd: 'cd desktop-app && cmake -B build && cmake --build build -j',
      protocolReg: 'xdg-mime default hirevision-lockdown.desktop x-scheme-handler/hirevision',
    },
  };

  const info = manifests[platform] || manifests.windows;
  const content = [
    info.title,
    '====================================================================',
    'Cross-platform C++17 Lockdown Application linked to HireVision AI Web App.',
    '',
    'Source Directory: ./desktop-app/',
    `Build Command:    ${info.buildCmd}`,
    `URI Registration: ${info.protocolReg}`,
    '',
    'Launch Command:',
    '  HireVisionLockdown "hirevision://interview/<INTERVIEW_CODE>?token=<ACCESS_TOKEN>"',
    '',
    'Security Controls Enforced:',
    '  - Fullscreen Kiosk Mode (blocks Alt+Tab, Win/Cmd switching, Force Quit)',
    '  - Clipboard Wipe & Copy/Paste/Shortcut Interception',
    '  - Running Process Audit (blocks OBS, AnyDesk, TeamViewer, screen recorders)',
    '  - Signed HMAC-SHA256 Desktop Handshake with /api/interview/[id]',
  ].join('\n');

  return new NextResponse(content, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': `attachment; filename="${info.filename}"`,
    },
  });
}
