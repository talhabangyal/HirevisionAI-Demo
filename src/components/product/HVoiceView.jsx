'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import DemoModal from '@/components/home/DemoModal';

export default function HVoiceView({ onOpenDemo }) {
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoMode, setDemoMode] = useState('h-voice');

  const handleOpenModal = (mode = 'h-voice') => {
    setDemoMode(mode);
    setDemoOpen(true);
    onOpenDemo?.(mode);
  };

  const capabilities = [
    {
      icon: 'solar:chat-round-call-bold',
      title: 'Contextual Follow-Up Questioning',
      description: 'H-Voice listens actively to candidate responses and asks dynamic, intelligent follow-up questions to probe technical depth rather than reading a static script.',
    },
    {
      icon: 'solar:global-bold',
      title: '40+ Languages & Dialect Invariance',
      description: 'Understands global accents, regional vernacular, and bilingual speech patterns without acoustic bias, giving international candidates fair evaluation.',
    },
    {
      icon: 'solar:stopwatch-bold',
      title: 'Ultra-Low Latency (<300ms)',
      description: 'Delivers a fluid, natural conversation that feels just like talking with an expert human recruiter, eliminating awkward pauses and unnatural delays.',
    },
    {
      icon: 'solar:soundwave-bold',
      title: 'Acoustic Clarity & Emotion Scoring',
      description: 'Measures communication clarity, articulation speed, confidence indicators, and structural conciseness against standard communication rubrics.',
    },
  ];

  const metrics = [
    { value: '85%', label: 'First-Round Time Saved', sub: 'No more phone-tag scheduling' },
    { value: '40+', label: 'Global Languages', sub: 'Native multilingual fluency' },
    { value: '<300ms', label: 'Response Latency', sub: 'Human-parity conversational cadence' },
    { value: '4.9/5', label: 'Candidate Satisfaction', sub: 'Flexible 24/7 self-service scheduling' },
  ];

  return (
    <div className="bg-white w-full">
      
      {/* Product Hero */}
      <section className="relative pt-20 pb-16 sm:pt-24 sm:pb-20 overflow-hidden bg-gradient-to-b from-[#F4F7FC]/80 via-white to-white">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12 text-center relative z-10">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/60 text-[#1646E5] text-xs font-bold uppercase tracking-wider mb-6">
            <span className="w-2 h-2 rounded-full bg-[#FF5412] animate-pulse" />
            <span>Autonomous Conversational Screener</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight mx-auto leading-tight">
            H-VOICE: Autonomous AI <span className="text-[#1646E5]">Voice Interviews</span> at Enterprise Scale.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Conduct 10,000 simultaneous interactive voice interviews without scheduling bottlenecks. H-Voice asks adaptive questions, verifies experience, and generates structured scorecards in seconds.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => handleOpenModal('h-voice-hero')}
              className="px-7 py-3.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer flex items-center gap-2"
            >
              <Icon icon="solar:videocamera-record-bold" className="w-4 h-4 text-[#FF5412]" />
              <span>Book an H-Voice Demo</span>
            </button>
            <Link
              href="/pages/contact"
              className="px-6 py-3.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              Speak with a Specialist
            </Link>
          </div>

          {/* Interactive Voice Session Simulation Mockup */}
          <div className="mt-14 mx-auto rounded-3xl bg-white border border-slate-200/80 shadow-[0_20px_50px_rgba(15,23,42,0.06)] p-6 sm:p-8 text-left max-w-3xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#1646E5] text-white flex items-center justify-center font-bold text-sm shadow-xs">
                  <Icon icon="solar:soundwave-bold" className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Live AI Voice Session: Senior Backend Engineer</h3>
                  <p className="text-[11px] text-slate-400">Autonomous Interview in progress • English (US)</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                Live Audio
              </span>
            </div>

            <div className="py-6 space-y-4">
              <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 text-xs space-y-1">
                <p className="font-bold text-[#1646E5] flex items-center gap-1.5">
                  <Icon icon="solar:chat-round-call-bold" className="w-3.5 h-3.5" />
                  <span>H-Voice AI Agent:</span>
                </p>
                <p className="text-slate-700 leading-relaxed">
                  "You mentioned migrating your legacy monolithic architecture to event-driven microservices with Kafka. How did you handle schema evolution and backward compatibility during that cutover?"
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/70 text-xs space-y-1 pl-6 border-l-4 border-l-[#FF5412]">
                <p className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Icon icon="solar:user-bold" className="w-3.5 h-3.5 text-slate-400" />
                  <span>Candidate Response (Speech Recognition Active):</span>
                </p>
                <p className="text-slate-600 leading-relaxed italic">
                  "We utilized Confluent Schema Registry with Avro format, configuring strict BACKWARD_TRANSITIVE compatibility rules so consumer microservices never crashed on field additions..."
                </p>
              </div>
            </div>

            {/* Audio Waveform Bar Visual */}
            <div className="bg-slate-900 p-4 rounded-2xl flex items-center justify-between text-white text-xs">
              <div className="flex items-center gap-3">
                <button className="w-8 h-8 rounded-full bg-[#1646E5] text-white flex items-center justify-center cursor-pointer">
                  <Icon icon="solar:play-bold" className="w-4 h-4 ml-0.5" />
                </button>
                <div className="flex items-center gap-1">
                  {[4, 12, 8, 20, 16, 28, 22, 10, 18, 32, 24, 14, 8, 16, 24, 12, 6, 20, 14].map((h, i) => (
                    <span
                      key={i}
                      className="w-1 bg-[#1646E5] rounded-full"
                      style={{ height: `${h}px` }}
                    />
                  ))}
                </div>
              </div>
              <span className="font-mono text-[11px] text-slate-400">Latency: 280ms • Confidence: 98.4%</span>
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

      {/* Deep Capabilities Grid */}
      <section className="py-20 sm:py-24 bg-white">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold text-[#FF5412] uppercase tracking-wider">
              CORE CAPABILITIES
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-2">
              Conversational intelligence designed specifically for technical and professional screening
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
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12">
          <div className="rounded-3xl bg-gradient-to-r from-[#1646E5] to-[#1238BE] p-8 sm:p-12 text-white text-center shadow-2xl relative overflow-hidden">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Test H-Voice with your actual job descriptions
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 max-w-xl mx-auto mt-3">
              Experience an interactive 10-minute live demonstration. Our engineers will configure H-Voice with your custom question rubric.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={() => handleOpenModal('h-voice-cta')}
                className="px-7 py-3.5 rounded-xl bg-white text-[#1646E5] font-bold text-xs sm:text-sm shadow-md hover:bg-blue-50 transition-colors cursor-pointer"
              >
                Book a Live H-Voice Demo
              </button>
              <Link
                href="/pages/contact"
                className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm border border-white/20 transition-colors"
              >
                Contact Sales Team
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
