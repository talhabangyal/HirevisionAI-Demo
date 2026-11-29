'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import DemoModal from '@/components/home/DemoModal';

export default function HRouteView({ onOpenDemo }) {
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoMode, setDemoMode] = useState('h-route');

  const handleOpenModal = (mode = 'h-route') => {
    setDemoMode(mode);
    setDemoOpen(true);
    onOpenDemo?.(mode);
  };

  const capabilities = [
    {
      icon: 'solar:tuning-bold',
      title: 'Custom Evaluation Rubrics',
      description: 'Define exact scoring weights across technical competence, communication, problem-solving, and role-specific requirements tailored to every department.',
    },
    {
      icon: 'solar:routing-2-bold',
      title: 'Automated Threshold Routing',
      description: 'Auto-advance top 10% scorers directly to final hiring manager rounds while gently delivering constructive rejection feedback to disqualified applicants.',
    },
    {
      icon: 'solar:server-square-bold',
      title: 'Bi-Directional ATS Webhooks',
      description: 'Real-time synchronization with Greenhouse, Workday, Lever, and Ashby. Candidate scorecards, highlights, and recordings arrive inside candidate profiles automatically.',
    },
    {
      icon: 'solar:document-medicine-bold',
      title: 'Audit-Ready Scorecard Artifacts',
      description: 'Generates comprehensive PDF & JSON scorecards documenting every question asked, transcribed responses, confidence telemetry, and rubric grading rationales.',
    },
  ];

  const metrics = [
    { value: '100%', label: 'ATS Synchronized', sub: 'Zero manual data entry by recruiters' },
    { value: '4.8x', label: 'Offer Velocity', sub: 'Faster time to offer for top-tier candidates' },
    { value: '15+', label: 'ATS Native Connectors', sub: 'Greenhouse, Workday, Lever, Ashby, etc.' },
    { value: '0 hrs', label: 'Scorecard Write-Up Time', sub: 'Automated executive summaries' },
  ];

  return (
    <div className="bg-white w-full">
      
      {/* Hero */}
      <section className="relative pt-20 pb-16 sm:pt-24 sm:pb-20 overflow-hidden bg-gradient-to-b from-[#F4F7FC]/80 via-white to-white">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12 text-center relative z-10">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/60 text-[#1646E5] text-xs font-bold uppercase tracking-wider mb-6">
            <span className="w-2 h-2 rounded-full bg-[#FF5412] animate-pulse" />
            <span>Automated Scoring & ATS Pipeline Orchestration</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight mx-auto leading-tight">
            H-ROUTE: Instant <span className="text-[#1646E5]">Candidate Scoring</span> & Automated ATS Workflows.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Eliminate recruiter administrative lag. H-Route synthesizes candidate interview answers against your grading rubrics and instantly dispatches scorecards, video recordings, and stage updates into your ATS.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => handleOpenModal('h-route-hero')}
              className="px-7 py-3.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer flex items-center gap-2"
            >
              <Icon icon="solar:routing-2-bold" className="w-4 h-4 text-[#FF5412]" />
              <span>Book an H-Route Demo</span>
            </button>
            <Link
              href="/pages/contact"
              className="px-6 py-3.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              Explore ATS Integrations
            </Link>
          </div>

          {/* Interactive Routing Pipeline Mockup */}
          <div className="mt-14 max-w-3xl mx-auto rounded-3xl bg-white border border-slate-200/80 shadow-[0_20px_50px_rgba(15,23,42,0.06)] p-6 sm:p-8 text-left">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-sm">
                  <Icon icon="solar:routing-2-bold" className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Active Routing Pipeline: Greenhouse Enterprise</h3>
                  <p className="text-[11px] text-slate-400">Webhook sync verified • Status: 200 OK</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 uppercase tracking-wider">
                Automated Sync
              </span>
            </div>

            <div className="py-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-1 text-center">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Step 1: Evaluation</p>
                <p className="text-sm font-black text-slate-900">Score: 89 / 100</p>
                <p className="text-[11px] text-emerald-600 font-semibold">Exceeds 80% Bar</p>
              </div>

              <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-1 text-center">
                <p className="text-[10px] font-bold text-[#1646E5] uppercase tracking-wider">Step 2: Decision Rule</p>
                <p className="text-sm font-black text-[#1646E5]">Fast-Track Trigger</p>
                <p className="text-[11px] text-slate-600">Auto-moves to Stage 3</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-1 text-center">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Step 3: ATS Action</p>
                <p className="text-sm font-black text-slate-900">Scorecard Attached</p>
                <p className="text-[11px] text-slate-500">Greenhouse Synced</p>
              </div>
            </div>

            <div className="p-3.5 bg-slate-900 text-white rounded-2xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>POST https://api.greenhouse.io/v1/partner/candidates/849102/scorecards</span>
              </div>
              <span className="text-emerald-400 font-bold text-[10px]">200 OK (114ms)</span>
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
              Turn subjective opinions into calibrated, reproducible scoring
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
              Automate your ATS pipeline with H-Route
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 max-w-xl mx-auto mt-3">
              See how our bi-directional webhooks integrate seamlessly with your existing Workday, Greenhouse, or Lever instance.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={() => handleOpenModal('h-route-cta')}
                className="px-7 py-3.5 rounded-xl bg-white text-[#1646E5] font-bold text-xs sm:text-sm shadow-md hover:bg-blue-50 transition-colors cursor-pointer"
              >
                Book a Live H-Route Demo
              </button>
              <Link
                href="/pages/contact"
                className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm border border-white/20 transition-colors"
              >
                Speak with Solutions Architect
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
