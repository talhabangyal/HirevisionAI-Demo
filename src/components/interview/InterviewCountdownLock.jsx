'use client';

import { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import DesktopAppBanner from './DesktopAppBanner';

export function getInterviewStartTimeMs(interview) {
  if (!interview) return null;
  if (interview.scheduledStartAt) {
    const t = new Date(interview.scheduledStartAt).getTime();
    if (!Number.isNaN(t)) return t;
  }
  if (!interview.scheduledDate) return null;
  const dateStr = String(interview.scheduledDate).trim();
  const timeStr = interview.scheduledTime ? String(interview.scheduledTime).trim().slice(0, 5) : '00:00';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const [hh, mm] = timeStr.split(':').map(Number);
    const dt = new Date(y, m - 1, d, hh || 0, mm || 0, 0, 0);
    return Number.isNaN(dt.getTime()) ? null : dt.getTime();
  }
  const parsed = new Date(`${dateStr} ${timeStr}`).getTime();
  return Number.isNaN(parsed) ? null : parsed;
}

export default function InterviewCountdownLock({ interview, onUnlocked }) {
  const targetMs = getInterviewStartTimeMs(interview);
  const [remainingMs, setRemainingMs] = useState(() =>
    targetMs ? Math.max(0, targetMs - Date.now()) : 0
  );

  useEffect(() => {
    if (!targetMs) {
      onUnlocked?.();
      return;
    }

    const tick = () => {
      const diff = Math.max(0, targetMs - Date.now());
      setRemainingMs(diff);
      if (diff <= 0) {
        onUnlocked?.();
      }
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [targetMs, onUnlocked]);

  const totalSeconds = Math.floor(remainingMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n) => String(n).padStart(2, '0');
  const isUnlocked = remainingMs <= 0;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-6 sm:p-10 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold uppercase tracking-wider">
          <Icon icon="solar:clock-circle-bold" className="w-4 h-4 text-[#FF5412]" />
          <span>Scheduled Interview Time Lock Active</span>
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            {interview.name}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            {interview.company?.name || 'HireVision Enterprise'} • Interview ID:{' '}
            <span className="font-mono font-bold text-[#1646E5]">{interview.interviewCode}</span> •{' '}
            Scheduled: <strong className="text-slate-800">{interview.scheduledDate} at {interview.scheduledTime}</strong> ({interview.durationMinutes} min)
          </p>
        </div>

        {/* Live Countdown Boxes */}
        <div className="grid grid-cols-4 gap-3 sm:gap-5 max-w-2xl mx-auto py-2">
          {[
            { label: 'Days', value: pad(days) },
            { label: 'Hours', value: pad(hours) },
            { label: 'Minutes', value: pad(minutes) },
            { label: 'Seconds', value: pad(seconds) },
          ].map((unit) => (
            <div
              key={unit.label}
              className="rounded-2xl bg-[#0F172A] text-white p-4 sm:p-6 shadow-md border border-slate-800"
            >
              <p className="text-2xl sm:text-5xl font-mono font-black tracking-tight text-white">
                {unit.value}
              </p>
              <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-blue-300 mt-1.5">
                {unit.label}
              </p>
            </div>
          ))}
        </div>

        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
          You are restricted from starting the interview until the scheduled date and time arrives. Once this countdown reaches <strong className="font-mono text-slate-900">00:00:00:00</strong>, your interview will unlock automatically.
        </p>

        <div className="pt-2">
          <button
            type="button"
            disabled={!isUnlocked}
            onClick={() => onUnlocked?.()}
            className="px-7 py-3.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs sm:text-sm font-bold shadow-md transition-all inline-flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
          >
            <Icon
              icon={isUnlocked ? 'solar:play-bold' : 'solar:lock-keyhole-bold'}
              className="w-4 h-4"
            />
            <span>
              {isUnlocked
                ? 'Start Interview Setup Now'
                : 'Interview Locked Until Scheduled Time'}
            </span>
          </button>
        </div>
      </div>

      {/* Let candidate download & install the C++ Desktop Lockdown App while waiting */}
      <DesktopAppBanner
        interviewCode={interview.interviewCode}
        accessToken={interview.accessToken}
      />
    </div>
  );
}
