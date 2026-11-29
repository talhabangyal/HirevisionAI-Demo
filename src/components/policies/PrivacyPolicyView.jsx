'use client';

import Link from 'next/link';
import { Icon } from '@iconify/react';

export default function PrivacyPolicyView() {
  const lastUpdated = 'November 2026';

  const sections = [
    {
      id: 'information-we-collect',
      title: '1. Information We Collect',
      content: `HireVision AI Inc. ("HireVision", "we", "our", or "us") collects information necessary to deliver autonomous interview screening, candidate evaluations, and ATS routing services to enterprise employers.

We collect:
• Candidate Contact Information: Full name, email address, phone number, and location provided during application.
• Professional & Resume Data: Employment history, educational background, skill sets, certifications, and portfolio links.
• Audio & Video Telemetry: Voice recordings, spoken transcripts, and video streams recorded during scheduled interview sessions with explicit prior candidate consent.
• Proctoring & Integrity Signals: Webcam eye-gaze vectors, browser window focus states, and ambient audio levels used strictly to evaluate interview integrity.`,
    },
    {
      id: 'how-we-use-information',
      title: '2. How We Use Information',
      content: `Candidate data is processed exclusively on behalf of and according to instructions from the prospective employer (the Data Controller):
• Conducting autonomous conversational voice and video interviews.
• Generating standardized competency scorecards against objective grading rubrics.
• Delivering scorecards and interview video recordings to the employer's designated ATS (e.g. Greenhouse, Workday, Lever, Ashby).
• Detecting unauthorized proxy test-taking or fraudulent assistance during evaluation rounds.

Crucially: We NEVER use customer proprietary audio, candidate video, or proprietary resumes to train public commercial AI models or sell data to third-party data brokers.`,
    },
    {
      id: 'data-retention',
      title: '3. Data Retention & Deletion',
      content: `Interview recordings, transcripts, and evaluation scorecards are retained according to the data retention schedule configured by the employer (e.g. 30 days, 90 days, or 1 year) or until the candidate or employer requests deletion.

Upon expiration of the retention window, candidate audio/video recordings and biometric gaze telemetry are permanently purged and cryptographically overwritten across our primary and backup storage systems.`,
    },
    {
      id: 'candidate-rights',
      title: '4. Candidate Rights (GDPR & CCPA/CPRA)',
      content: `Candidates retain comprehensive rights regarding their personal data under the European Union General Data Protection Regulation (GDPR), the California Consumer Privacy Act (CCPA/CPRA), and applicable international privacy laws:
• Right of Access: You may request a complete copy of your interview transcript and scorecard.
• Right to Rectification: You may correct inaccurate or incomplete contact or resume details.
• Right to Erasure ("Right to be Forgotten"): You may request the permanent deletion of your interview records.
• Right to Human Review: Candidates have the right to request that an automated evaluation decision be reviewed and re-examined by a human recruiter.`,
    },
    {
      id: 'security-measures',
      title: '5. Security Architecture',
      content: `HireVision implements state-of-the-art administrative, technical, and physical safeguards:
• Encryption: All data in transit is encrypted using TLS 1.3 with forward secrecy. Data at rest is encrypted using AES-256.
• Certifications: Our infrastructure and operational processes undergo independent annual audits for SOC2 Type II and ISO/IEC 27001 certification.
• Access Control: Strict zero-trust least-privilege access controls with mandatory multi-factor authentication (MFA) and immutable audit logging.`,
    },
    {
      id: 'contact-dpo',
      title: '6. Contacting the Data Protection Officer',
      content: `If you have questions regarding this Privacy Policy, wish to exercise your privacy rights, or need assistance, please contact our Data Protection Office:

HireVision AI Inc. — Data Protection Office
566 Market Street, Suite 1200, San Francisco, CA 94105
Email: privacy@hirevision.ai | Phone: +1 (415) 527-5800`,
    },
  ];

  return (
    <div className="bg-white">
      
      {/* Policy Hero */}
      <section className="pt-20 pb-12 bg-gradient-to-b from-[#F4F7FC]/80 via-white to-white text-center">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/60 text-[#1646E5] text-xs font-bold uppercase tracking-wider mb-5">
            <Icon icon="solar:shield-check-bold" className="w-4 h-4" />
            <span>Legal Documentation</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Privacy Policy
          </h1>

          <p className="mt-4 text-xs sm:text-sm text-slate-500 font-medium">
            Effective Date: {lastUpdated} • Version 3.4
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
              <p className="font-bold text-slate-900 mb-0.5">Summary of our Privacy Pledge:</p>
              <span>
                HireVision AI is committed to transparency, algorithmic fairness, and ironclad data protection. We process candidate interview recordings strictly on behalf of prospective employers and never sell data or use your private conversations to train public generative models.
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
              <Link href="/policies/terms-of-service" className="text-[#1646E5] font-semibold hover:underline">
                Terms of Service →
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
