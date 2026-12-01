'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Icon } from '@iconify/react';
import SetupInstructions from './SetupInstructions';
import SetupHardwareCheck from './SetupHardwareCheck';
import SetupIdentityRoomCheck from './SetupIdentityRoomCheck';
import InterviewSessionRoom from './InterviewSessionRoom';
import InterviewCountdownLock, { getInterviewStartTimeMs } from './InterviewCountdownLock';
import DesktopAppBanner from './DesktopAppBanner';
import { apiFetch } from '@/components/common/apiFetch';
import { SkeletonBlock } from '@/components/common/Skeletons';
import DesktopPowerExitButton from '@/components/common/DesktopPowerExitButton';

export default function InterviewPortal({ initialCode = '', initialToken = '' }) {
  const router = useRouter();
  const [lookupCode, setLookupCode] = useState(initialCode);
  const [interview, setInterview] = useState(null);
  const [assignedInterviews, setAssignedInterviews] = useState([]);
  const [loading, setLoading] = useState(Boolean(initialCode || initialToken));
  const [loadingList, setLoadingList] = useState(!initialCode && !initialToken);
  const [error, setError] = useState('');

  // Setup step state: 'select' | 'desktop_required' | 'waiting' | 'instructions' | 'hardware' | 'verify' | 'active'
  const [step, setStep] = useState('select');
  const [deviceConfig, setDeviceConfig] = useState(null);
  const [isDesktopClient, setIsDesktopClient] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get('client') === 'desktop') {
        sessionStorage.setItem('hv_desktop_client', '1');
        setIsDesktopClient(true);
      } else if (sessionStorage.getItem('hv_desktop_client') === '1') {
        setIsDesktopClient(true);
      }
    }
  }, []);

  const openInterviewWithTimeCheck = useCallback(
    (item) => {
      setInterview(item);
      const desktopRunning =
        isDesktopClient ||
        item.desktopAppVerified ||
        (typeof window !== 'undefined' &&
          (new URLSearchParams(window.location.search).get('client') === 'desktop' ||
            sessionStorage.getItem('hv_desktop_client') === '1'));

      if (item.requireDesktopApp && !desktopRunning) {
        setStep('desktop_required');
        return;
      }

      const startMs = getInterviewStartTimeMs(item);
      if (startMs && Date.now() < startMs) {
        setStep('waiting');
      } else {
        setStep('instructions');
      }
    },
    [isDesktopClient]
  );

  const loadInterviewByCode = useCallback(
    async (code, token = '') => {
      setLoading(true);
      setError('');
      const qs = new URLSearchParams();
      if (code) qs.set('code', code.trim());
      if (token) qs.set('token', token.trim());

      const res = await apiFetch(`/api/interview?${qs.toString()}`, { skipAuthRedirect: true });

      if (res.status === 401) {
        router.push(
          `/auth/login?mode=interview&code=${encodeURIComponent(code || '')}&reason=auth_required`
        );
        return;
      }

      if (!res.ok || !res.data?.interview) {
        setError(res.error || 'Interview session not found.');
        setInterview(null);
        setLoading(false);
        return;
      }

      openInterviewWithTimeCheck(res.data.interview);
      setLoading(false);
    },
    [openInterviewWithTimeCheck, router]
  );

  useEffect(() => {
    if (initialCode || initialToken) {
      loadInterviewByCode(initialCode, initialToken);
      return;
    }

    let active = true;
    apiFetch('/api/interview').then((res) => {
      if (!active) return;
      if (res.ok && Array.isArray(res.data?.interviews)) {
        setAssignedInterviews(res.data.interviews);
        const pending = res.data.interviews.filter(
          (i) => i.status === 'PENDING' || i.status === 'RUNNING'
        );
        if (pending.length === 1) {
          openInterviewWithTimeCheck(pending[0]);
        }
      }
      setLoadingList(false);
    });
    return () => {
      active = false;
    };
  }, [initialCode, initialToken, loadInterviewByCode, openInterviewWithTimeCheck]);

  const handleCodeSubmit = (e) => {
    e.preventDefault();
    if (!lookupCode.trim()) return;
    loadInterviewByCode(lookupCode.trim());
  };

  const handleSignOut = async () => {
    await apiFetch('/api/auth/logout', { method: 'POST', skipAuthRedirect: true });
    router.push('/auth/login?mode=interview');
    router.refresh();
  };

  // Active locked fullscreen session takes over the entire viewport
  if (step === 'active' && interview) {
    return (
      <InterviewSessionRoom
        interview={interview}
        deviceConfig={deviceConfig}
        onFinished={() => {
          setStep('select');
          setInterview(null);
        }}
      />
    );
  }

  const activeCompany = interview?.company || assignedInterviews[0]?.company || null;
  const companyLogo = activeCompany?.logoUrl || '/logo/hirevision-logo.svg';
  const companyDesktopIcon = activeCompany?.desktopIconUrl || '/logo/hirevision-desktop-icon.svg';

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex flex-col">
      {/* Clean Top Bar */}
      <header className="w-full bg-white border-b border-slate-200/80 px-6 sm:px-8 lg:px-12 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src={companyDesktopIcon}
              alt={activeCompany?.name ? `${activeCompany.name} App Icon` : 'HireVision Desktop Icon'}
              width={32}
              height={32}
              className="w-8 h-8 rounded-lg object-contain border border-slate-200/80 bg-slate-50 p-0.5"
              priority
            />
            <Image
              src={companyLogo}
              alt={activeCompany?.name || 'HireVision AI'}
              width={150}
              height={34}
              className="h-8 w-auto object-contain"
              priority
            />
          </Link>
          <span className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
            Developed by HireVision AI
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#1646E5] text-xs font-bold border border-blue-200">
            <Icon icon="solar:shield-check-bold" className="w-4 h-4 text-[#FF5412]" />
            <span>Authenticated Candidate Session</span>
          </span>
          <button
            type="button"
            onClick={handleSignOut}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Fluid Content */}
      <main className="flex-1 w-full mx-auto px-6 sm:px-8 lg:px-12 py-8 space-y-6">
        {/* Progress Stepper once countdown is unlocked */}
        {interview && step !== 'waiting' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { id: 'instructions', label: '1. Instructions', icon: 'solar:document-text-bold' },
              { id: 'hardware', label: '2. Camera & Mic', icon: 'solar:videocamera-bold' },
              { id: 'verify', label: '3. ID & 360° Room', icon: 'solar:user-id-bold' },
              { id: 'active', label: '4. Fullscreen Exam', icon: 'solar:maximize-square-bold' },
            ].map((s, idx) => {
              const stepOrder = ['instructions', 'hardware', 'verify', 'active'];
              const currentOrder = stepOrder.indexOf(step);
              const isDone = idx < currentOrder;
              const isCurrent = idx === currentOrder;

              return (
                <div
                  key={s.id}
                  className={`px-4 py-3 rounded-2xl border flex items-center gap-2.5 text-xs font-bold transition-all ${
                    isCurrent
                      ? 'bg-[#1646E5] text-white border-[#1646E5] shadow-md'
                      : isDone
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-white text-slate-400 border-slate-200'
                  }`}
                >
                  <Icon icon={isDone ? 'solar:check-circle-bold' : s.icon} className="w-4 h-4 shrink-0" />
                  <span className="truncate">{s.label}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Step 0: Enter Interview Code or Select Assigned Interview */}
        {step === 'select' && (
          <div className="space-y-6">
            <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-6 sm:p-10 space-y-6">
              <div>
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1646E5] text-xs font-bold uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-[#FF5412] animate-pulse" />
                  <span>Candidate Assessment Launchpad</span>
                </span>
                <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-3 tracking-tight">
                  Your Scheduled AI Interviews
                </h1>
                <p className="text-sm text-slate-500 mt-2 max-w-2xl">
                  Select your assigned interview below or enter the Interview ID from your invitation email. Interviews remain locked with a live countdown timer until the scheduled date and time.
                </p>
              </div>

              <form onSubmit={handleCodeSubmit} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={lookupCode}
                  onChange={(e) => setLookupCode(e.target.value)}
                  placeholder="Enter Interview ID (e.g. int-ai4-8k2m9p)"
                  className="flex-1 px-4 py-3.5 rounded-xl border border-slate-200 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1646E5]"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="px-7 py-3.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-sm font-bold shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95"
                >
                  <Icon icon="solar:play-bold" className="w-4 h-4 text-[#FF5412]" />
                  <span>{loading ? 'Loading Session...' : 'Open Interview'}</span>
                </button>
              </form>

              {error && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                  <Icon icon="solar:danger-circle-bold" className="w-5 h-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {loadingList ? (
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <SkeletonBlock className="h-4 w-52 rounded-md" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <SkeletonBlock className="h-24 w-full rounded-2xl" />
                    <SkeletonBlock className="h-24 w-full rounded-2xl" />
                  </div>
                </div>
              ) : assignedInterviews.length > 0 && (
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <h2 className="text-sm font-bold text-slate-900">Your Assigned Company Interviews</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {assignedInterviews.map((item) => {
                      const startMs = getInterviewStartTimeMs(item);
                      const isLockedEarly = startMs && Date.now() < startMs;
                      const isEnded = item.status === 'COMPLETED' || item.status === 'TERMINATED';

                      return (
                        <div
                          key={item.id}
                          className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-between gap-4"
                        >
                          <div>
                            <p className="text-sm font-bold text-slate-900">{item.name}</p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {item.company?.name} • {item.position} • {item.durationMinutes} min
                            </p>
                            <p className="text-[11px] font-mono text-[#1646E5] font-bold mt-1">
                              {item.interviewCode} • {item.scheduledDate} at {item.scheduledTime}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={isEnded}
                            onClick={() => openInterviewWithTimeCheck(item)}
                            className="px-4 py-2 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] disabled:opacity-40 text-white text-xs font-bold cursor-pointer shrink-0"
                          >
                            {isEnded
                              ? item.status
                              : isLockedEarly
                              ? 'View Countdown'
                              : 'Start Setup'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <DesktopAppBanner />
          </div>
        )}

        {/* Desktop Lockdown App Required Gate */}
        {step === 'desktop_required' && interview && (
          <div className="space-y-6">
            <div className="rounded-3xl bg-white border-2 border-amber-300 shadow-sm p-6 sm:p-8 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-50 text-[#FF5412] border border-amber-200 flex items-center justify-center shrink-0">
                  <Icon icon="solar:shield-keyhole-bold" className="w-6 h-6" />
                </div>
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold uppercase tracking-wider mb-1">
                    Desktop App Required by Company
                  </span>
                  <h2 className="text-xl font-black text-slate-900">
                    Download &amp; Launch the HireVision Desktop Lockdown App
                  </h2>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    <strong>{interview.company?.name || 'The hiring company'}</strong> requires{' '}
                    <strong>{interview.name}</strong> ({interview.interviewCode}) to be taken inside the native C++ Desktop Lockdown Client. Web browser access is restricted until you install and open the desktop app below.
                  </p>
                </div>
              </div>

              <DesktopAppBanner
                interviewCode={interview.interviewCode}
                accessToken={interview.accessToken}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setStep('select');
                    setInterview(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  ← Back to Interviews
                </button>
                <button
                  type="button"
                  onClick={() => loadInterviewByCode(interview.interviewCode, interview.accessToken)}
                  className="px-5 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-bold cursor-pointer"
                >
                  Verify Desktop Launch &amp; Continue
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Waiting Room: Strict Scheduled Date & Time Countdown Lock */}
        {step === 'waiting' && interview && (
          <InterviewCountdownLock
            interview={interview}
            onUnlocked={() => setStep('instructions')}
          />
        )}

        {/* Step 1: Instructions */}
        {step === 'instructions' && interview && (
          <SetupInstructions
            interview={interview}
            onNext={() => setStep('hardware')}
          />
        )}

        {/* Step 2: Camera & Mic Check */}
        {step === 'hardware' && interview && (
          <SetupHardwareCheck
            onBack={() => setStep('instructions')}
            onNext={(config) => {
              setDeviceConfig(config);
              setStep('verify');
            }}
          />
        )}

        {/* Step 3: Identity Card & 360 Room Scan */}
        {step === 'verify' && interview && (
          <SetupIdentityRoomCheck
            interview={interview}
            deviceConfig={deviceConfig}
            onBack={() => setStep('hardware')}
            onStartInterview={() => setStep('active')}
          />
        )}
      </main>

      <footer className="w-full border-t border-slate-200/70 bg-white/80 px-6 sm:px-8 lg:px-12 py-3 text-center text-[11px] font-semibold text-slate-500">
        {activeCompany?.name ? `${activeCompany.name} Interview Portal • ` : ''}
        Developed by <span className="text-[#1646E5] font-bold">HireVision AI</span>
      </footer>

      <DesktopPowerExitButton />
    </div>
  );
}
