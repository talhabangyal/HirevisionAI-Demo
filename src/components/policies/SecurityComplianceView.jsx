'use client';

import Link from 'next/link';
import { Icon } from '@iconify/react';

export default function SecurityComplianceView() {
  const certifications = [
    {
      title: 'SOC 2 Type II Certified',
      badge: 'Audited Annually',
      desc: 'Independently audited by top-tier AICPA accredited firms verifying our Security, Availability, and Confidentiality trust service criteria.',
    },
    {
      title: 'ISO/IEC 27001',
      badge: 'Information Security',
      desc: 'Internationally recognized certification validating our systematic Information Security Management System (ISMS) and threat mitigation protocols.',
    },
    {
      title: 'GDPR & CCPA / CPRA',
      badge: 'Global Privacy Compliant',
      desc: 'Comprehensive candidate data rights, automated data subject access request (DSAR) fulfillment, and strict Data Processing Addendum (DPA) execution.',
    },
    {
      title: 'NYC Local Law 144 Compliant',
      badge: 'AI Bias Audited',
      desc: 'Annual independent bias and adverse impact ratio audits evaluating our scoring algorithms to guarantee fair demographic distribution across gender and race.',
    },
  ];

  const pillars = [
    {
      icon: 'solar:lock-keyhole-bold',
      title: 'Military-Grade Cryptography',
      desc: 'All candidate video streams, audio packets, and transcripts are encrypted in transit using TLS 1.3 with Perfect Forward Secrecy. Data at rest is encrypted using AES-256 with rotating customer-managed encryption keys (CMEK) option.',
    },
    {
      icon: 'solar:server-bold',
      title: 'Logical Multi-Tenant Isolation',
      desc: 'Enterprise customer datasets are strictly segregated with logical tenant isolation, automated schema boundary controls, and granular role-based access control (RBAC).',
    },
    {
      icon: 'solar:shield-warning-bold',
      title: 'Continuous Threat & Pen-Testing',
      desc: 'We conduct regular third-party gray-box penetration tests, continuous automated vulnerability scanning, and maintain a private HackerOne bug bounty program.',
    },
    {
      icon: 'solar:user-check-bold',
      title: 'Zero Public AI Training',
      desc: 'Customer audio, video, resume, and scorecard data is strictly segregated. We maintain an ironclad contractual commitment that your proprietary evaluation data is NEVER used to train commercial foundation models.',
    },
  ];

  return (
    <div className="bg-white">
      
      {/* Policy Hero */}
      <section className="pt-20 pb-12 bg-gradient-to-b from-[#F4F7FC]/80 via-white to-white text-center">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-5">
            <Icon icon="solar:shield-check-bold" className="w-4 h-4" />
            <span>Trust & Compliance Center</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Security & Compliance Architecture
          </h1>

          <p className="mt-4 text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
            HireVision AI is engineered from the ground up for high-security enterprise environments, Fortune 500 banks, healthcare systems, and global technology organizations.
          </p>
        </div>
      </section>

      {/* Certifications Grid */}
      <section className="pb-16 pt-4">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {certifications.map((c, i) => (
              <div key={i} className="p-6 rounded-3xl bg-[#F8FAFC] border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="w-8 h-8 rounded-xl bg-blue-50 text-[#1646E5] flex items-center justify-center font-bold text-xs">
                    ✓
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white text-slate-600 border border-slate-200 uppercase tracking-wider">
                    {c.badge}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{c.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Deep Security Pillars */}
      <section className="py-16 bg-[#F8FAFC] border-y border-slate-100">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Enterprise Defense in Depth
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Our security posture safeguards every byte of candidate voice, video, and evaluation data.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {pillars.map((p, idx) => (
              <div key={idx} className="bg-white p-8 rounded-3xl border border-slate-200/80 space-y-3 shadow-xs">
                <div className="w-11 h-11 rounded-2xl bg-blue-50 text-[#1646E5] flex items-center justify-center">
                  <Icon icon={p.icon} className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{p.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Request Compliance Package */}
      <section className="py-20 bg-white">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12 text-center space-y-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Need our SOC 2 Report or Vendor Security Assessment?
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto">
            Our security team provides complete documentation including our SOC 2 Type II report, ISO 27001 certificate, penetration test executive summaries, and standard CAIQ / SIG questionnaires under NDA.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/pages/contact"
              className="px-7 py-3 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer"
            >
              Request Compliance Packet
            </Link>
            <a
              href="mailto:security@hirevision.ai"
              className="px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs sm:text-sm transition-colors"
            >
              security@hirevision.ai
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}
