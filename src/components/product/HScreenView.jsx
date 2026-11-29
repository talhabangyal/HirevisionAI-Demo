'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import DemoModal from '@/components/home/DemoModal';

export default function HScreenView({ onOpenDemo }) {
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoMode, setDemoMode] = useState('h-screen');

  const handleOpenModal = (mode = 'h-screen') => {
    setDemoMode(mode);
    setDemoOpen(true);
    onOpenDemo?.(mode);
  };

  const capabilities = [
    {
      icon: 'solar:graph-bold',
      title: 'Contextual Semantic Skill Graph',
      description: 'Goes far beyond crude keyword search. H-Screen understands equivalent frameworks (e.g. PyTorch ≈ TensorFlow, React ≈ Next.js) and assesses practical depth of experience.',
    },
    {
      icon: 'solar:bolt-bold',
      title: 'Massive Batch Ingestion (10,000+ CVs/hr)',
      description: 'Parses PDFs, Word documents, LinkedIn exports, and text applications instantly without breaking format or misinterpreting multi-column layouts.',
    },
    {
      icon: 'solar:shield-check-bold',
      title: 'Demographic Blind Screening',
      description: 'Anonymizes names, photos, gender markers, age, and graduation years before skill scoring to ensure 100% merit-based objective shortlisting.',
    },
    {
      icon: 'solar:danger-triangle-bold',
      title: 'Prerequisite & Gap Analysis',
      description: 'Automatically flags missing certifications, visa restrictions, or required stack competencies, providing recruiters with an instant bulleted gap summary.',
    },
  ];

  const metrics = [
    { value: '94%', label: 'Shortlist Precision', sub: 'Validated against hiring manager approvals' },
    { value: '10,000+', label: 'CVs Parsed / Hour', sub: 'High-throughput enterprise ingestion' },
    { value: '100%', label: 'Blind Anonymization', sub: 'Demographic markers redacted before scoring' },
    { value: '92%', label: 'Time Saved on Screening', sub: 'Instant qualification rankings' },
  ];

  return (
    <div className="bg-white w-full">
      
      {/* Hero */}
      <section className="relative pt-20 pb-16 sm:pt-24 sm:pb-20 overflow-hidden bg-gradient-to-b from-[#F4F7FC]/80 via-white to-white">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12 text-center relative z-10">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/60 text-[#1646E5] text-xs font-bold uppercase tracking-wider mb-6">
            <span className="w-2 h-2 rounded-full bg-[#FF5412] animate-pulse" />
            <span>AI Resume Intelligence & Skill Matching</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight mx-auto leading-tight">
            H-SCREEN: Deep AI <span className="text-[#1646E5]">Resume Parsing</span> & Competency Mapping.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Stop sorting through resumes by hand. H-Screen semantically maps candidate profiles against your exact role requirements, eliminating keyword fraud and identifying exceptional talent instantly.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => handleOpenModal('h-screen-hero')}
              className="px-7 py-3.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer flex items-center gap-2"
            >
              <Icon icon="solar:document-text-bold" className="w-4 h-4 text-[#FF5412]" />
              <span>Book an H-Screen Demo</span>
            </button>
            <Link
              href="/pages/contact"
              className="px-6 py-3.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              Request Benchmark Report
            </Link>
          </div>

          {/* Interactive Match Card Preview */}
          <div className="mt-14 max-w-3xl mx-auto rounded-3xl bg-white border border-slate-200/80 shadow-[0_20px_50px_rgba(15,23,42,0.06)] p-6 sm:p-8 text-left">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center font-black text-lg">
                  92%
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Role Match: Lead Machine Learning Engineer</h3>
                  <p className="text-[11px] text-slate-400">Candidate ID: cdt-ml9-8k2f1p • Anonymized Assessment</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase tracking-wider">
                Strong Fit
              </span>
            </div>

            <div className="py-6 space-y-4 text-xs">
              <div>
                <p className="font-bold text-slate-800 mb-2">Core Tech Stack Alignment</p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#1646E5] font-semibold border border-blue-200">
                    PyTorch • 5 yrs (Expert)
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#1646E5] font-semibold border border-blue-200">
                    CUDA Optimization • 3 yrs
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#1646E5] font-semibold border border-blue-200">
                    LLM Fine-Tuning • 2 yrs
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                    Distributed Training (vLLM, Ray)
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-2">
                <p className="font-bold text-slate-900">Automated Semantic Match Summary:</p>
                <p className="text-slate-600 leading-relaxed">
                  "Candidate demonstrates 5+ years of practical production deployment experience with distributed neural network clusters. Previous tenure at high-scale AI laboratory directly matches requisition requirements for inference latency optimization."
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
              <span>ATS Tag: Fast-Track to H-Voice Round</span>
              <span className="text-emerald-600 font-bold">100% Blind Anonymized</span>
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
              Semantic intelligence that uncovers true competency, not just keywords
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
              Test H-Screen on your toughest job pipeline
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 max-w-xl mx-auto mt-3">
              Upload 50 sample resumes and see how accurately H-Screen identifies your top candidates in under 3 minutes.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={() => handleOpenModal('h-screen-cta')}
                className="px-7 py-3.5 rounded-xl bg-white text-[#1646E5] font-bold text-xs sm:text-sm shadow-md hover:bg-blue-50 transition-colors cursor-pointer"
              >
                Book a Live H-Screen Demo
              </button>
              <Link
                href="/pages/contact"
                className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm border border-white/20 transition-colors"
              >
                Talk to Sales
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
