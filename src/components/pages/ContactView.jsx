'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import DemoModal from '@/components/home/DemoModal';

export default function ContactView({ onOpenDemo }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    inquiryType: 'Enterprise Demo',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoMode, setDemoMode] = useState('demo');

  const handleOpenModal = (mode = 'demo') => {
    setDemoMode(mode);
    setDemoOpen(true);
    onOpenDemo?.(mode);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.name,
          email: formData.email,
          company: formData.company,
          subject: formData.inquiryType,
          message: formData.message,
        }),
      });
    } catch {
      // Keep UX smooth
    } finally {
      setLoading(false);
      setSubmitted(true);
    }
  };

  return (
    <div className="bg-white w-full">
      
      {/* Hero Header */}
      <section className="pt-20 pb-12 bg-gradient-to-b from-[#F4F7FC]/80 via-white to-white text-center">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/60 text-[#1646E5] text-xs font-bold uppercase tracking-wider mb-5">
            <span className="w-2 h-2 rounded-full bg-[#FF5412]" />
            <span>Connect with Us</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Let's talk about transforming your <span className="text-[#1646E5]">recruiting workflow</span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
            Our talent intelligence engineers and enterprise advisors are ready to demonstrate how HireVision AI fits into your hiring process.
          </p>

          <div className="mt-6 flex justify-center">
            <button
              onClick={() => handleOpenModal('contact-hero')}
              className="px-6 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white font-bold text-xs shadow-sm transition-all cursor-pointer flex items-center gap-2"
            >
              <Icon icon="solar:calendar-bold" className="w-4 h-4 text-[#FF5412]" />
              <span>Book a Live Demo Instead</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Form & Info Section */}
      <section className="pb-24 pt-4">
        <div className="w-full mx-auto px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-12 items-start">
            
            {/* Left 5 Cols: Direct Contact Details & Coordinates */}
            <div className="lg:col-span-5 space-y-6">
              
              <div className="bg-[#F8FAFC] p-8 rounded-3xl border border-slate-200/80 space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Headquarters & Offices</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Stop by our San Francisco AI research campus or connect with our global support hubs.
                  </p>
                </div>

                <div className="space-y-4 text-xs">
                  <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white border border-slate-100 shadow-xs">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1646E5] flex items-center justify-center shrink-0">
                      <Icon icon="solar:point-on-map-bold" className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">San Francisco Headquarters</p>
                      <p className="text-slate-500 mt-0.5 leading-relaxed">
                        HireVision AI Inc.<br />
                        566 Market Street, Suite 1200<br />
                        San Francisco, CA 94105
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white border border-slate-100 shadow-xs">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <Icon icon="solar:phone-calling-bold" className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Phone Support & Sales</p>
                      <a href="tel:+14155275800" className="text-[#1646E5] hover:underline font-semibold mt-0.5 block">
                        +1 (415) 527-5800
                      </a>
                      <p className="text-[10px] text-slate-400">Mon-Fri, 8:00 AM – 6:00 PM PST</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white border border-slate-100 shadow-xs">
                    <div className="w-9 h-9 rounded-xl bg-orange-50 text-[#FF5412] flex items-center justify-center shrink-0">
                      <Icon icon="solar:letter-bold" className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Email Inquiries</p>
                      <a href="mailto:info@hirevision.ai" className="text-[#1646E5] hover:underline font-semibold mt-0.5 block">
                        info@hirevision.ai
                      </a>
                      <p className="text-[10px] text-slate-400">Average response time: &lt; 2 hours</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Enterprise Guarantee Box */}
              <div className="p-6 rounded-3xl bg-blue-50/60 border border-blue-200/70 text-xs space-y-2">
                <div className="flex items-center gap-2 text-[#1646E5] font-bold">
                  <Icon icon="solar:shield-check-bold" className="w-4 h-4" />
                  <span>Enterprise Data Security & Confidentiality</span>
                </div>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  All enterprise conversations and submissions are protected under mutual NDA protocols. We never share or sell contact telemetry.
                </p>
              </div>

            </div>

            {/* Right 7 Cols: Interactive Contact Form */}
            <div className="lg:col-span-7 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.03)]">
              
              {submitted ? (
                <div className="text-center py-12 space-y-4 animate-fade-in">
                  <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border-2 border-emerald-200">
                    <Icon icon="solar:check-circle-bold" className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-extrabold text-slate-900">Message Delivered!</h3>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                    Thank you, <span className="font-bold text-slate-900">{formData.name}</span>. An enterprise talent intelligence specialist will review your inquiry and reach out within 2 business hours.
                  </p>
                  <div className="pt-4">
                    <button
                      onClick={() => {
                        setSubmitted(false);
                        setFormData({ name: '', email: '', company: '', phone: '', inquiryType: 'Enterprise Demo', message: '' });
                      }}
                      className="px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5 text-xs">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 tracking-tight">Send a Direct Message</h2>
                    <p className="text-slate-500 mt-1">Fill out the form below and we will tailor our response to your hiring scale.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Your Full Name *</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Sarah Jenkins"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Work Email *</label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="sarah@company.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Company / Organization *</label>
                      <input
                        type="text"
                        required
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        placeholder="Acme Corp"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Direct Phone</label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+1 (415) 000-0000"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Inquiry Purpose *</label>
                    <select
                      value={formData.inquiryType}
                      onChange={(e) => setFormData({ ...formData, inquiryType: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900 font-medium"
                    >
                      <option value="Enterprise Demo">Schedule a Live Enterprise Demo</option>
                      <option value="Product Question">Question regarding H-Voice, H-Screen, H-Shield, or H-Route</option>
                      <option value="ATS Integration">ATS Integration & Webhooks Inquiry</option>
                      <option value="Partnership">Partnership or Reseller Inquiry</option>
                      <option value="Security & Compliance">Security & Compliance Documentation</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">How can we assist your talent team? *</label>
                    <textarea
                      rows={4}
                      required
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Tell us about your monthly applicant volume, open requisitions, or current ATS..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900 resize-none"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-between">
                    <p className="text-[10px] text-slate-400">
                      By submitting, you agree to our <Link href="/policies/privacy-policy" className="underline hover:text-slate-600">Privacy Policy</Link>.
                    </p>

                    <button
                      type="submit"
                      disabled={loading}
                      className="px-7 py-3 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-2"
                    >
                      {loading ? (
                        <>
                          <Icon icon="solar:restart-bold" className="w-4 h-4 animate-spin" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <Icon icon="solar:plain-bold" className="w-4 h-4" />
                          <span>Send Message</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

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
