'use client';

import { Icon } from '@iconify/react';

export default function DesktopAppBanner({ interviewCode, accessToken, compact = false }) {
  const protocolUrl = interviewCode
    ? `hirevision://interview/${encodeURIComponent(interviewCode)}${
        accessToken ? `?token=${encodeURIComponent(accessToken)}` : ''
      }`
    : 'hirevision://launch';

  const platforms = [
    {
      name: 'Windows',
      badge: 'x64 Installer (.exe / .ps1)',
      icon: 'solar:monitor-bold',
      href: '/api/desktop-download?platform=windows',
    },
    {
      name: 'macOS',
      badge: 'Universal (.dmg / .command)',
      icon: 'solar:laptop-bold',
      href: '/api/desktop-download?platform=macos',
    },
    {
      name: 'Linux',
      badge: 'GTK3 (.deb / .sh)',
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
      <div className="flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1646E5] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Icon icon="solar:shield-keyhole-bold" className="w-5 h-5 text-[#FF5412]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-black text-slate-900">
                  Download &amp; Install HireVision Secure Desktop App (C++)
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-[#1646E5]">
                  Installable • Windows • macOS • Linux
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Install the native C++ lockdown client for your operating system to block Alt+Tab, screen recorders, and clipboard access, then sign in with your candidate email &amp; password inside the app.
              </p>
            </div>
          </div>

          {interviewCode && (
            <a
              href={protocolUrl}
              className="px-4 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm shrink-0"
            >
              <Icon icon="solar:play-circle-bold" className="w-4 h-4 text-[#FF5412]" />
              <span>Open Installed Desktop App</span>
            </a>
          )}
        </div>

        {/* 3 Separate Platform Downloadable Installer Links */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {platforms.map((p) => (
            <a
              key={p.name}
              href={p.href}
              download
              className="p-3.5 rounded-xl bg-white border border-slate-200 hover:border-[#1646E5] hover:bg-blue-50/40 transition-all flex items-center justify-between gap-3 shadow-xs group"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#1646E5] flex items-center justify-center shrink-0">
                  <Icon icon={p.icon} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 group-hover:text-[#1646E5]">
                    Download for {p.name}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">{p.badge}</p>
                </div>
              </div>
              <Icon
                icon="solar:download-minimalistic-bold"
                className="w-4 h-4 text-slate-400 group-hover:text-[#1646E5] shrink-0"
              />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
