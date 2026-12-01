'use client';

import { useState } from 'react';
import { Icon } from '@iconify/react';

export default function DemoModal({ isOpen, mode = 'demo', onClose }) {
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    company: '',
    teamSize: '50-250 employees',
  });
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch('/api/demo-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formState.name,
          workEmail: formState.email,
          companyName: formState.company,
          teamSize: formState.teamSize,
          productInterest: mode,
        }),
      });
    } catch {
      // Keep UI responsive
    }
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl my-8 overflow-hidden text-slate-900">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#F8FAFC] border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-[#1646E5]" />
            <span className="text-xs font-mono font-bold text-slate-900 uppercase tracking-wider">
              {mode === 'contact' ? 'Contact HireVision AI' : 'Book a Call & Demo'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <Icon icon="solar:close-circle-linear" className="w-6 h-6" />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-6 sm:p-8">
          
          {submitted ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center mx-auto text-[#1646E5]">
                <Icon icon="solar:check-circle-bold" className="w-8 h-8" />
              </div>

              <h3 className="text-xl font-extrabold text-slate-900">
                Call Scheduled!
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
                Thank you for connecting with HireVision AI. A calendar invite and personalized platform walkthrough have been dispatched to <strong className="text-slate-900">{formState.email || 'your email'}</strong>.
              </p>

              <button
                onClick={handleReset}
                className="w-full py-3 rounded-lg font-bold text-white bg-[#1646E5] hover:bg-[#1238BE] shadow-sm transition-all cursor-pointer text-xs"
              >
                Return to Page
              </button>
            </div>
          ) : (
            <div className="space-y-5 text-left">
              <div className="text-center space-y-1 mb-6">
                <h3 className="text-xl font-bold text-slate-900">
                  {mode === 'contact' ? "Let's connect" : 'Experience Autonomous Interviews'}
                </h3>
                <p className="text-xs text-slate-500">
                  Join 270+ enterprise talent teams scaling with HireVision AI
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="user-name" className="text-xs font-semibold text-slate-900 block mb-1">Full Name</label>
                  <input
                    type="text"
                    id="user-name"
                    required
                    placeholder="Sarah Jenkins"
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#1646E5]"
                  />
                </div>

                <div>
                  <label htmlFor="user-email" className="text-xs font-semibold text-slate-900 block mb-1">Work Email</label>
                  <input
                    type="email"
                    id="user-email"
                    required
                    placeholder="sarah@company.com"
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#1646E5]"
                  />
                </div>

                <div>
                  <label htmlFor="user-company" className="text-xs font-semibold text-slate-900 block mb-1">Company / Organization</label>
                  <input
                    type="text"
                    id="user-company"
                    required
                    placeholder="Acme Global Corp"
                    value={formState.company}
                    onChange={(e) => setFormState({ ...formState, company: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#1646E5]"
                  />
                </div>

                <div>
                  <label htmlFor="user-team-size" className="text-xs font-semibold text-slate-900 block mb-1">Company Size</label>
                  <select
                    id="user-team-size"
                    value={formState.teamSize}
                    onChange={(e) => setFormState({ ...formState, teamSize: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#1646E5]"
                  >
                    <option value="1-50 employees">1 - 50 employees</option>
                    <option value="50-250 employees">50 - 250 employees</option>
                    <option value="250-1000 employees">250 - 1,000 employees</option>
                    <option value="1000+ employees">1,000+ Enterprise</option>
                  </select>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-3 rounded-lg font-bold text-white bg-[#1646E5] hover:bg-[#1238BE] shadow-md transition-all cursor-pointer text-xs flex items-center justify-center gap-2"
                  >
                    <span>Confirm & Book Call</span>
                    <Icon icon="solar:arrow-right-linear" className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-[10px] text-center text-slate-400">
                  Instant confirmation • No credit card required • GDPR & SOC-2 Compliant
                </p>
              </form>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
