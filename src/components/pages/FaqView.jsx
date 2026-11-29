'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import DemoModal from '@/components/home/DemoModal';

const FAQ_DATA = [
  {
    category: 'Voice Interviews',
    question: 'How does H-Voice conduct autonomous AI interviews?',
    answer: 'H-Voice uses our low-latency speech-to-intent engine that speaks and listens naturally in 40+ languages. It dynamically adjusts questions based on candidate responses, probes deeper into technical claims, and maintains a conversational tone with sub-300ms latency.',
  },
  {
    category: 'Voice Interviews',
    question: 'Can candidates interview in their native language and accent?',
    answer: 'Yes! HireVision natively understands over 40 global languages and hundreds of regional dialects and accents. Our acoustic models are trained on diverse phonetic datasets to ensure zero bias against non-native speakers.',
  },
  {
    category: 'Voice Interviews',
    question: 'How do candidates access and start the interview session?',
    answer: 'Candidates receive a secure interview invitation link via email or SMS. They can take the interview anytime 24/7 on desktop or mobile without downloading any apps or extensions.',
  },
  {
    category: 'Anti-Cheat & Proctoring',
    question: 'How does H-Shield detect cheating and unauthorized assistance?',
    answer: 'H-Shield uses multimodal biometric verification, monitoring webcam gaze direction, secondary screen reflections, background voices, and browser tab focus. All anomalies are flagged on a proctoring timeline with video snippets for recruiter review.',
  },
  {
    category: 'Anti-Cheat & Proctoring',
    question: 'Does HireVision disqualify candidates automatically?',
    answer: 'No. HireVision provides objective evidence, telemetry scores, and flagged timestamps, but ultimate hiring and disqualification decisions always remain under human recruiter control.',
  },
  {
    category: 'Scoring & ATS',
    question: 'How are candidate scorecards generated and sent to our ATS?',
    answer: 'Immediately upon interview completion, H-Route synthesizes candidate answers against your standardized rubric. It scores technical proficiency, communication clarity, and problem-solving, pushing the comprehensive scorecard and video recording directly to your ATS (Greenhouse, Workday, Lever, Ashby, etc.).',
  },
  {
    category: 'Scoring & ATS',
    question: 'Which ATS platforms do you integrate with?',
    answer: 'We provide certified native integrations and real-time webhooks for Greenhouse, Lever, Workday, Ashby, SmartRecruiters, and SAP SuccessFactors. Custom integrations can also be connected via our REST API.',
  },
  {
    category: 'Privacy & Compliance',
    question: 'Is HireVision AI compliant with GDPR, CCPA, and EEOC regulations?',
    answer: 'Yes, HireVision is built with Privacy-by-Design. We are SOC2 Type II and ISO 27001 certified. Candidate data is encrypted in transit and at rest using AES-256. We do not use customer proprietary interview data to train public foundation models.',
  },
  {
    category: 'Privacy & Compliance',
    question: 'How does HireVision prevent algorithmic bias in evaluation?',
    answer: 'Our scoring algorithms evaluate semantic substance, reasoning logic, and factual accuracy against predefined competency rubrics. Demographics such as age, gender, race, and accent are strictly excluded from all scoring weights.',
  },
];

const CATEGORIES = ['All', 'Voice Interviews', 'Anti-Cheat & Proctoring', 'Scoring & ATS', 'Privacy & Compliance'];

export default function FaqView({ onOpenDemo }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [openItems, setOpenItems] = useState({ 0: true, 1: true });
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoMode, setDemoMode] = useState('demo');

  const handleOpenModal = (mode = 'demo') => {
    setDemoMode(mode);
    setDemoOpen(true);
    onOpenDemo?.(mode);
  };

  const toggleItem = (idx) => {
    setOpenItems((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const filteredFaqs = FAQ_DATA.filter((item) => {
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
    const matchesSearch =
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="bg-white w-full">
      
      {/* Hero Header */}
      <section className="pt-20 pb-14 bg-gradient-to-b from-[#F4F7FC]/80 via-white to-white text-center">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/60 text-[#1646E5] text-xs font-bold uppercase tracking-wider mb-5">
            <span className="w-2 h-2 rounded-full bg-[#FF5412]" />
            <span>Frequently Asked Questions</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Everything you need to know about <span className="text-[#1646E5]">HireVision AI</span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
            Find answers regarding our autonomous voice interview technology, anti-cheat proctoring, ATS integrations, and data privacy.
          </p>

          {/* Real-time search bar */}
          <div className="mt-8 max-w-xl mx-auto relative">
            <Icon icon="solar:magnifer-linear" className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions by keyword (e.g. ATS, proctoring, languages)..."
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#1646E5] focus:ring-2 focus:ring-[#1646E5]/10"
            />
          </div>
        </div>
      </section>

      {/* Category Pills */}
      <section className="py-6 border-b border-slate-100">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12 flex items-center justify-center flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#1646E5] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* FAQ Accordion List */}
      <section className="py-16 sm:py-20">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12 space-y-4 max-w-5xl">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, idx) => {
              const isOpen = !!openItems[idx];
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-[0_4px_20px_rgba(15,23,42,0.02)] transition-colors"
                >
                  <button
                    onClick={() => toggleItem(idx)}
                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/60 transition-colors"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-[#1646E5] uppercase tracking-wider">
                        {faq.category}
                      </span>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">
                        {faq.question}
                      </h3>
                    </div>
                    <div className={`w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0 transition-transform ${isOpen ? 'rotate-180 bg-blue-50 text-[#1646E5]' : 'text-slate-500'}`}>
                      <Icon icon="solar:alt-arrow-down-linear" className="w-4 h-4" />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-6 sm:px-6 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100/70 animate-fade-in">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="text-center py-12 text-slate-400">
              <Icon icon="solar:question-circle-linear" className="w-12 h-12 mx-auto mb-2 text-slate-300" />
              <p className="text-sm font-semibold text-slate-600">No questions match your search.</p>
              <button
                onClick={() => { setSearchQuery(''); setActiveCategory('All'); }}
                className="mt-2 text-xs text-[#1646E5] font-bold underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Still Have Questions Box */}
      <section className="pb-20">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12 max-w-5xl">
          <div className="p-8 sm:p-10 rounded-3xl bg-[#F8FAFC] border border-slate-200/80 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#1646E5] flex items-center justify-center mx-auto">
              <Icon icon="solar:chat-round-dots-bold" className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Still have questions?</h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Can't find the answer you're looking for? Our talent intelligence specialists are here to guide you through your requirements.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => handleOpenModal('faq-box')}
                className="px-6 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
              >
                Book a Demo
              </button>
              <Link
                href="/pages/contact"
                className="px-6 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
              >
                Contact Support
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
