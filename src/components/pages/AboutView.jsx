'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import DemoModal from '@/components/home/DemoModal';

export default function AboutView({ onOpenDemo }) {
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoMode, setDemoMode] = useState('demo');

  const handleOpenModal = (mode = 'demo') => {
    setDemoMode(mode);
    setDemoOpen(true);
    onOpenDemo?.(mode);
  };

  const stats = [
    { value: '6.2M+', label: 'Interviews Completed', sub: 'Autonomous voice & video sessions' },
    { value: '278', label: 'Enterprise Partners', sub: 'Fortune 500 & high-growth scaleups' },
    { value: '40+', label: 'Languages Supported', sub: 'Native accent & speech nuance recognition' },
    { value: '85%', label: 'Cycle Time Reduction', sub: 'From initial application to scorecard' },
  ];

  const pillars = [
    {
      icon: 'solar:chat-round-call-bold',
      title: 'Conversational Voice Intelligence',
      description: 'Proprietary speech-to-intent engine conducting interactive, context-aware screening in real time with sub-300ms response latency.',
    },
    {
      icon: 'solar:shield-check-bold',
      title: 'Integrity & Proctoring Shield',
      description: 'Multimodal anti-cheat verification monitoring candidate focus, secondary devices, audio anomalies, and identity authenticity.',
    },
    {
      icon: 'solar:document-text-bold',
      title: 'Bias-Free Skill Scoring',
      description: 'Transparent, objective evaluation matrices mapped to job competencies, eliminating demographic bias and subjective variance.',
    },
    {
      icon: 'solar:transfer-horizontal-bold',
      title: 'Unified ATS Synchronicity',
      description: 'Bi-directional webhooks and native connectors for Greenhouse, Workday, Lever, and Ashby, keeping your workflow frictionless.',
    },
  ];

  const values = [
    {
      title: 'Fairness by Design',
      desc: 'We believe talent evaluation should measure capability, reasoning, and real problem solving — never pedigree, demographics, or accent.',
    },
    {
      title: 'Radical Recruiter Speed',
      desc: 'Recruiting teams spend too much time scheduling and screening. We automate repetitive rounds so teams focus on high-impact closing.',
    },
    {
      title: 'Candidate-First Experience',
      desc: 'Candidates can interview at their own convenience 24/7 without anxiety, getting respectful instant feedback and clear next steps.',
    },
  ];

  return (
    <div className="bg-white w-full">
      
      {/* Hero Section */}
      <section className="relative pt-20 pb-16 sm:pt-24 sm:pb-20 overflow-hidden bg-gradient-to-b from-[#F4F7FC]/80 via-white to-white">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/60 text-[#1646E5] text-xs font-bold uppercase tracking-wider mb-6">
            <span className="w-2 h-2 rounded-full bg-[#FF5412] animate-pulse" />
            <span>About HireVision AI</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight mx-auto leading-tight">
            Building the autonomous future of <span className="text-[#1646E5]">fair, fast</span> enterprise talent hiring.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Founded by AI researchers and talent leaders, HireVision transforms first-round interview bottlenecks into instant, insightful, objective hiring decisions for global enterprises.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => handleOpenModal('about-hero')}
              className="px-6 py-3 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs sm:text-sm font-semibold shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
            >
              Book an Enterprise Demo
            </button>
            <Link
              href="/pages/contact"
              className="px-6 py-3 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              Contact Our Team
            </Link>
          </div>
        </div>
      </section>

      {/* Metrics Row */}
      <section className="py-12 bg-white border-y border-slate-100">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
            {stats.map((s, idx) => (
              <div key={idx} className="p-6 rounded-3xl bg-[#F8FAFC] border border-slate-200/70 text-center">
                <p className="text-3xl sm:text-4xl font-black text-[#1646E5] tracking-tight">{s.value}</p>
                <p className="text-xs sm:text-sm font-bold text-slate-900 mt-1">{s.label}</p>
                <p className="text-[11px] text-slate-400 font-medium mt-1">{s.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Mission & Story */}
      <section className="py-20 sm:py-24 bg-white">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-6 space-y-6">
              <span className="text-xs font-bold text-[#FF5412] uppercase tracking-wider">
                OUR MISSION & PURPOSE
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Recruiting shouldn&apos;t take weeks of calendar coordination.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Modern enterprise talent acquisition teams receive thousands of applicants per open requisition. Traditional resume keyword filters miss top talent, while manual 30-minute screening calls drain hundreds of recruiter hours each month.
              </p>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                HireVision AI was born to bridge this divide. Our autonomous conversational platform conducts interactive, real-time voice and video interviews in 40+ languages, verifies integrity with advanced proctoring, and instantly delivers standardized, actionable scorecards directly to your ATS.
              </p>

              <div className="pt-2">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#1646E5] flex items-center justify-center font-bold text-lg">
                    HV
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">HireVision AI Research Labs</p>
                    <p className="text-[11px] text-slate-400">Headquartered in San Francisco, CA</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {pillars.map((item, idx) => (
                <div key={idx} className="p-6 rounded-3xl bg-[#F8FAFC] border border-slate-200/80 space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-[#1646E5] flex items-center justify-center shadow-xs">
                    <Icon icon={item.icon} className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 bg-[#F8FAFC] border-t border-slate-100">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12 text-center">
          <span className="text-xs font-bold text-[#1646E5] uppercase tracking-wider">
            OUR GUIDING PRINCIPLES
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-2">
            The values that drive our product engineering
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mt-12 text-left">
            {values.map((v, i) => (
              <div key={i} className="bg-white p-7 rounded-3xl border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.02)] space-y-3">
                <span className="w-8 h-8 rounded-lg bg-orange-50 text-[#FF5412] text-xs font-bold flex items-center justify-center">
                  0{i + 1}
                </span>
                <h3 className="text-base font-bold text-slate-900">{v.title}</h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-20 bg-white">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12">
          <div className="rounded-3xl bg-gradient-to-r from-[#1646E5] to-[#1238BE] p-8 sm:p-12 text-white text-center relative overflow-hidden shadow-2xl">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight relative z-10">
              Ready to scale your interview pipeline?
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 max-w-xl mx-auto mt-3 relative z-10">
              Join leading global talent acquisition teams using HireVision to screen candidates 10x faster with complete fairness and zero scheduling delays.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 relative z-10">
              <button
                onClick={() => handleOpenModal('about-bottom-cta')}
                className="px-6 py-3 rounded-xl bg-white text-[#1646E5] text-xs sm:text-sm font-bold shadow-md hover:bg-blue-50 transition-colors cursor-pointer"
              >
                Book a Personalized Demo
              </button>
              <Link
                href="/pages/contact"
                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold border border-white/20 transition-colors"
              >
                Talk to Sales
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Modal Popup */}
      <DemoModal
        isOpen={demoOpen}
        mode={demoMode}
        onClose={() => setDemoOpen(false)}
      />

    </div>
  );
}
