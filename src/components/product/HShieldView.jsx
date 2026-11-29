'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import DemoModal from '@/components/home/DemoModal';

export default function HShieldView({ onOpenDemo }) {
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoMode, setDemoMode] = useState('h-shield');

  const handleOpenModal = (mode = 'h-shield') => {
    setDemoMode(mode);
    setDemoOpen(true);
    onOpenDemo?.(mode);
  };

  const capabilities = [
    {
      icon: 'solar:eye-scan-bold',
      title: 'Eye Gaze & Focus Tracking',
      description: 'Continuous biometric tracking monitoring when a candidate looks off-screen at secondary notes, monitors, or unauthorized prompt devices.',
    },
    {
      icon: 'solar:devices-bold',
      title: 'Secondary Device Reflection Radar',
      description: 'Detects screen glare, smartphone reflections, and peripheral devices without requiring invasive room-scan setups or intrusive client software.',
    },
    {
      icon: 'solar:user-voice-bold',
      title: 'Audio Separation & Background Whisper Detection',
      description: 'Isolates candidate voice signatures from ambient audio, detecting third-party whispering, AI text-to-speech assistants, or remote prompters.',
    },
    {
      icon: 'solar:shield-check-bold',
      title: 'Human-in-the-Loop Audit Trails',
      description: 'Generates flagged timestamp video bookmarks for recruiters to review anomalies in 15 seconds without watching entire 45-minute interviews.',
    },
  ];

  const metrics = [
    { value: '99.8%', label: 'Impersonation Detection', sub: 'Biometric identity face match' },
    { value: '100%', label: 'Browser-Based (No Installs)', sub: 'Zero plugins or intrusive software' },
    { value: '15 sec', label: 'Recruiter Audit Time', sub: 'Instant flagged timeline review' },
    { value: '0.04%', label: 'False Positive Rate', sub: 'Calibrated across diverse lighting' },
  ];

  return (
    <div className="bg-white w-full">
      
      {/* Hero */}
      <section className="relative pt-20 pb-16 sm:pt-24 sm:pb-20 overflow-hidden bg-gradient-to-b from-[#F4F7FC]/80 via-white to-white">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12 text-center relative z-10">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/60 text-[#1646E5] text-xs font-bold uppercase tracking-wider mb-6">
            <span className="w-2 h-2 rounded-full bg-[#FF5412] animate-pulse" />
            <span>AI Anti-Cheat Proctoring & Integrity Shield</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight mx-auto leading-tight">
            H-SHIELD: Uncompromising <span className="text-[#1646E5]">Interview Integrity</span> & Anti-Cheat AI.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Protect your hiring bar against generative AI proxy interviews and unauthorized assistance. H-Shield provides real-time multimodal focus tracking, voice verification, and tamper-proof audit logs.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => handleOpenModal('h-shield-hero')}
              className="px-7 py-3.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer flex items-center gap-2"
            >
              <Icon icon="solar:shield-check-bold" className="w-4 h-4 text-[#FF5412]" />
              <span>Book an H-Shield Demo</span>
            </button>
            <Link
              href="/pages/contact"
              className="px-6 py-3.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              Request Integrity Whitepaper
            </Link>
          </div>

          {/* Interactive Proctoring Audit Timeline Mockup */}
          <div className="mt-14 max-w-3xl mx-auto rounded-3xl bg-white border border-slate-200/80 shadow-[0_20px_50px_rgba(15,23,42,0.06)] p-6 sm:p-8 text-left">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-sm">
                  <Icon icon="solar:shield-warning-bold" className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Proctoring Telemetry Review: Session #2491</h3>
                  <p className="text-[11px] text-slate-400">Integrity Trust Index: 98.2 / 100 • Clean Verification</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase tracking-wider">
                Integrity Verified
              </span>
            </div>

            <div className="py-6 space-y-3 text-xs">
              <p className="font-bold text-slate-800">Proctoring Telemetry Log</p>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="font-semibold text-slate-800">00:00 - Identity Verification</span>
                  </div>
                  <span className="text-[11px] text-emerald-600 font-bold">100% Face Match to ID</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="font-semibold text-slate-800">12:45 - Tab & Window Focus</span>
                  </div>
                  <span className="text-[11px] text-emerald-600 font-bold">No browser blur detected</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    <span className="font-semibold text-slate-900">24:18 - Brief Peripheral Gaze (4s)</span>
                  </div>
                  <span className="text-[11px] text-amber-700 font-bold">Flagged for Review • Video Bookmarked</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="font-semibold text-slate-800">38:10 - Audio Spectrum Analysis</span>
                  </div>
                  <span className="text-[11px] text-emerald-600 font-bold">Clean single-speaker signature</span>
                </div>
              </div>
            </div>

            <div className="p-3.5 bg-slate-900 text-white rounded-2xl flex items-center justify-between text-xs">
              <span className="font-mono text-[11px] text-slate-400">Candidate Privacy Protocol: TLS 1.3 • AES-256</span>
              <span className="text-emerald-400 font-bold text-[10px]">Zero Software Installed</span>
            </div>
          </div>

        </div>
      </section>

      {/* Metrics Row */}
      <section className="py-12 bg-white border-y border-slate-100">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
            {metrics.map((m, idx) => (
              <div key={idx} className="p-6 rounded-3xl bg-[#F8FAFC] border border-slate-200/70 text-center">
                <p className="text-3xl sm:text-4xl font-black text-[#1646E5] tracking-tight">{m.value}</p>
                <p className="text-xs sm:text-sm font-bold text-slate-900 mt-1">{m.label}</p>
                <p className="text-[11px] text-slate-400 font-medium mt-1">{m.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="py-20 sm:py-24 bg-white">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold text-[#FF5412] uppercase tracking-wider">
              CORE CAPABILITIES
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-2">
              Advanced proctoring that respects candidate dignity while safeguarding enterprise integrity
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {capabilities.map((cap, i) => (
              <div key={i} className="p-8 rounded-3xl bg-[#F8FAFC] border border-slate-200/80 space-y-3 hover:border-blue-200 transition-colors">
                <div className="w-11 h-11 rounded-2xl bg-white border border-slate-200 text-[#1646E5] flex items-center justify-center shadow-xs">
                  <Icon icon={cap.icon} className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{cap.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{cap.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Book a Demo Banner */}
      <section className="pb-24">
        <div className="w-full mx-auto px-6 sm:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-[#1646E5] to-[#1238BE] p-8 sm:p-12 text-white text-center shadow-2xl relative overflow-hidden">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Safeguard your hiring bar with H-Shield
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 max-w-xl mx-auto mt-3">
              See a live demonstration of our anti-cheat telemetry and gaze-tracking radar in action.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={() => handleOpenModal('h-shield-cta')}
                className="px-7 py-3.5 rounded-xl bg-white text-[#1646E5] font-bold text-xs sm:text-sm shadow-md hover:bg-blue-50 transition-colors cursor-pointer"
              >
                Book a Live H-Shield Demo
              </button>
              <Link
                href="/pages/contact"
                className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm border border-white/20 transition-colors"
              >
                Request Security Architecture Brief
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Modal */}
      <DemoModal
        isOpen={demoOpen}
        mode={demoMode}
        onClose={() => setDemoOpen(false)}
      />

    </div>
  );
}
