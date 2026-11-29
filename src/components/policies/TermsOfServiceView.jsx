'use client';

import Link from 'next/link';
import { Icon } from '@iconify/react';

export default function TermsOfServiceView() {
  const lastUpdated = 'November 2026';

  const sections = [
    {
      id: 'acceptance',
      title: '1. Acceptance of Terms',
      content: `By accessing, subscribing to, or using the HireVision AI platform, websites, API endpoints, or autonomous interview screening services ("Services"), you agree to be legally bound by these Terms of Service ("Terms") between your organization ("Customer", "Employer", or "You") and HireVision AI Inc. ("HireVision", "Company", "we", or "us").`,
    },
    {
      id: 'subscription-licensing',
      title: '2. Enterprise Subscription & Licensing',
      content: `Subject to compliance with these Terms and payment of applicable order form fees:
• HireVision grants Customer a non-exclusive, non-transferable, worldwide enterprise license to utilize the Services for internal candidate screening, interview orchestration, and ATS routing.
• Customers may invite candidates to take self-scheduled or recruiter-initiated autonomous video and voice interview sessions up to their subscribed candidate volume tier.`,
    },
    {
      id: 'customer-obligations',
      title: '3. Customer Responsibilities & Candidate Consent',
      content: `Customer agrees that:
• Customer is the sole Data Controller of candidate resumes, audio, and video recordings generated through the Services.
• Customer represents and warrants that it has provided all legally required candidate notices and obtained explicit candidate consent for AI-assisted voice and video interviews, automated scoring, and proctoring focus monitoring in compliance with applicable employment and privacy laws (including NYC Local Law 144, Illinois AI Video Interview Act, and the EU AI Act).
• Customer shall maintain the confidentiality of all API credentials and administrative login accounts.`,
    },
    {
      id: 'service-levels',
      title: '4. Service Level Agreement (SLA)',
      content: `HireVision commits to maintaining a Monthly Uptime Percentage of at least 99.95% for enterprise production instances.
• Scheduled maintenance windows are announced at least 72 hours in advance and executed outside peak candidate interviewing hours.
• In the event of an unexcused SLA breach, Customer is entitled to proportionate service credit compensation as outlined in our Enterprise Master Services Agreement.`,
    },
    {
      id: 'acceptable-use',
      title: '5. Acceptable Use & Prohibited Conduct',
      content: `Customer and its authorized users shall not:
• Reverse-engineer, decompile, extract weights, or probe our proprietary conversational speech models or anti-cheat detection algorithms.
• Attempt to circumvent rate limits, proctoring security defenses, or access verification barriers.
• Use the Services to discriminate illegally against candidates based on race, gender, disability, age, religion, or any protected class under applicable civil rights laws.`,
    },
    {
      id: 'termination',
      title: '6. Term & Termination',
      content: `These Terms remain in effect for the duration specified in Customer's active Order Form. Either party may terminate immediately for material breach if uncured within 30 days of written notice. Upon termination, Customer may export all candidate scorecards and interview data within 30 days, after which data is securely purged in accordance with our retention policy.`,
    },
  ];

  return (
    <div className="bg-white">
      
      {/* Policy Hero */}
      <section className="pt-20 pb-12 bg-gradient-to-b from-[#F4F7FC]/80 via-white to-white text-center">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/60 text-[#1646E5] text-xs font-bold uppercase tracking-wider mb-5">
            <Icon icon="solar:document-text-bold" className="w-4 h-4" />
            <span>Master Agreement</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Terms of Service
          </h1>

          <p className="mt-4 text-xs sm:text-sm text-slate-500 font-medium">
            Effective Date: {lastUpdated} • Version 4.1
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="pb-24 pt-4">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12 max-w-5xl">
          
          <div className="p-6 rounded-3xl bg-[#F8FAFC] border border-slate-200/80 mb-10 text-xs text-slate-600 leading-relaxed flex items-start gap-4">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1646E5] flex items-center justify-center shrink-0 mt-0.5">
              <Icon icon="solar:info-circle-bold" className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-slate-900 mb-0.5">Enterprise Service Overview:</p>
              <span>
                These Terms govern the commercial use of HireVision AI by employers, talent teams, and enterprise recruiters. They establish our 99.95% SLA commitments, candidate consent duties, and strict confidentiality protections.
              </span>
            </div>
          </div>

          <div className="space-y-10 text-slate-700 leading-relaxed text-xs sm:text-sm">
            {sections.map((sec) => (
              <div key={sec.id} id={sec.id} className="scroll-mt-28 space-y-3 pb-8 border-b border-slate-100 last:border-b-0">
                <h2 className="text-base sm:text-lg font-bold text-slate-900">{sec.title}</h2>
                <div className="text-slate-600 whitespace-pre-line leading-relaxed">
                  {sec.content}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 pt-8 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs">
            <span className="text-slate-500">Related Legal Documents:</span>
            <div className="flex gap-4">
              <Link href="/policies/privacy-policy" className="text-[#1646E5] font-semibold hover:underline">
                Privacy Policy →
              </Link>
              <Link href="/policies/security-compliance" className="text-[#1646E5] font-semibold hover:underline">
                Security & Compliance →
              </Link>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}
