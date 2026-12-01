'use client';

import { Icon } from '@iconify/react';

export default function DesktopAppBanner({ interviewCode, accessToken, compact = false }) {
  const protocolUrl = interviewCode
    ? `hirevision://interview/${encodeURIComponent(interviewCode)}${accessToken ? `?token=${encodeURIComponent(accessToken)}` : ''}`
    : 'hirevision://launch';

  const platforms = [
    {
      name: 'Windows',
      arch: 'x64 (.exe)',
      icon: 'solar:monitor-bold',
      href: '/api/desktop-download?platform=windows',
    },
    {
      name: 'macOS',
      arch: 'Apple Silicon / Intel (.dmg)',
      icon: 'solar:laptop-bold',
      href: '/api/desktop-download?platform=macos',
    },
    {
      name: 'Linux',
      arch: 'AppImage / .deb',
      icon: 'solar:programming-bold',
      href: '/api/desktop-download?platform=linux',
    },
  ];

  return (
    <div
      className={`rounded-2xl border border-blue-200/80 bg-gradient-to-r from-[#F4F7FC] via-white to-blue-50/50 ${
        compact ? 'p-4' : 'p-6'
      }`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1646E5] text-white flex items-center justify-center shrink-0 shadow-sm">
            <Icon icon="solar:shield-keyhole-bold" className="w-5 h-5 text-[#FF5412]" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-black text-slate-900">
                HireVision Secure Desktop Client (C++ Lockdown App)
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-[#1646E5]">
                Windows • macOS • Linux
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              OS-level kiosk enforcement blocking Alt+Tab, virtual machines, screen recorders, and clipboard access—linked directly with this web portal via signed HMAC handshake.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {platforms.map((p) => (
            <a
              key={p.name}
              href={p.href}
              className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#1646E5] text-slate-800 hover:text-[#1646E5] text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
              title={`Download HireVision Lockdown App for ${p.name} (${p.arch})`}
            >
              <Icon icon={p.icon} className="w-4 h-4 text-[#1646E5]" />
              <span>{p.name}</span>
            </a>
          ))}

          {interviewCode && (
            <a
              href={protocolUrl}
              className="px-4 py-2 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
            >
              <Icon icon="solar:play-circle-bold" className="w-4 h-4 text-[#FF5412]" />
              <span>Launch in Desktop App</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
