'use client';

import { useState } from 'react';
import { Icon } from '@iconify/react';
import DesktopAppBanner from './DesktopAppBanner';

export default function SetupInstructions({ interview, onNext }) {
  const [agreed, setAgreed] = useState(false);

  const products = interview?.products || [];
  const hasVideoAudio =
    interview?.mode === 'VIDEO_AUDIO' ||
    interview?.mode === 'HYBRID' ||
    products.includes('H_VOICE') ||
    products.includes('H-VOICE') ||
    products.includes('H_SHIELD') ||
    products.includes('H-SHIELD');

  const hasWritten =
    interview?.mode === 'WRITTEN' ||
    interview?.mode === 'HYBRID' ||
    products.includes('H_SCREEN') ||
    products.includes('H-SCREEN');

  const rules = [
    {
      icon: 'solar:maximize-square-bold',
      color: 'text-[#1646E5] bg-blue-50',
      title: 'Strict Fullscreen Lockdown',
      desc: 'Clicking "Start Interview" automatically locks your screen to fullscreen mode. Exiting fullscreen at any point immediately terminates the interview and flags your session.',
    },
    {
      icon: 'solar:card-2-bold',
      color: 'text-[#FF5412] bg-orange-50',
      title: 'Identity Card & 360° Room Scan',
      desc: 'Before starting, you must hold your official photo ID card in front of the camera and complete a 360° room scan verifying a clear workspace free of notes or secondary devices.',
    },
    {
      icon: 'solar:eye-scan-bold',
      color: 'text-purple-600 bg-purple-50',
      title: 'Live Camera & False Motion Detection',
      desc: hasVideoAudio
        ? 'Your webcam remains active in the bottom-right corner throughout the session. Continuous motion analysis detects unusual off-screen activity or false motion and auto-terminates violations.'
        : 'Camera integrity monitoring verifies continuous presence during the entire assessment.',
    },
    {
      icon: 'solar:forbidden-circle-bold',
      color: 'text-red-600 bg-red-50',
      title: 'Copy, Paste & Shortcut Blocking',
      desc: hasWritten
        ? 'For written responses, copy/paste, cut, right-click menus, drag-and-drop, DevTools, and keyboard shortcuts are strictly disabled and logged.'
        : 'Keyboard shortcuts, tab switching, right-click inspection, and clipboard operations are disabled during the active interview.',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1646E5] text-[11px] font-bold uppercase tracking-wider">
              <span>Step 1 of 4 • Interview Instructions</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              {interview.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {interview.company?.name || 'Enterprise Organization'} • Role:{' '}
              <strong className="text-slate-800">{interview.position}</strong> • Duration:{' '}
              <strong className="text-slate-800">{interview.durationMinutes} minutes</strong>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(interview.products || []).map((prod) => (
              <span
                key={prod}
                className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold tracking-wide"
              >
                {prod.replace('_', '-')}
              </span>
            ))}
          </div>
        </div>

        {/* Rules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rules.map((r) => (
            <div
              key={r.title}
              className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 flex items-start gap-4"
            >
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${r.color}`}
              >
                <Icon icon={r.icon} className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">{r.title}</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{r.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop App Banner */}
        <DesktopAppBanner
          interviewCode={interview.interviewCode}
          accessToken={interview.accessToken}
        />

        {/* Agreement & Next */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <label className="flex items-start gap-3 cursor-pointer text-xs text-slate-700">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 rounded text-[#1646E5] focus:ring-[#1646E5] cursor-pointer"
            />
            <span>
              I understand that exiting fullscreen mode, triggering false motion alerts, or attempting restricted shortcuts will automatically terminate my interview.
            </span>
          </label>

          <button
            type="button"
            disabled={!agreed}
            onClick={onNext}
            className="px-6 py-3 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] disabled:opacity-40 text-white text-xs sm:text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 active:scale-95"
          >
            <span>Proceed to Camera & Mic Check</span>
            <Icon icon="solar:arrow-right-linear" className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
