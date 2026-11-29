'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@iconify/react';

export default function ProfileView() {
  const [profile, setProfile] = useState({
    name: 'Sarah Jenkins',
    title: 'Talent Acquisition Lead',
    email: 'sarah.jenkins@hirevision.ai',
    phone: '+1 (415) 890-4421',
    company: 'HireVision Enterprise Tech',
    department: 'Global Talent Intelligence',
    timezone: 'Pacific Time (US & Canada) • UTC-08:00',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    role: 'Enterprise Administrator',
    apiKey: 'hv_live_89f02c4b8192a7e4b9d0',
  });

  const [copiedKey, setCopiedKey] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handleCopyKey = () => {
    navigator.clipboard.writeText(profile.apiKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleSave = (e) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* Page Title & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 font-medium mb-1">
            <Link href="/company/dashboard" className="hover:text-[#1646E5] transition-colors">
              Dashboard
            </Link>
            <span>/</span>
            <span className="text-slate-700">Account Profile</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Company Profile & Account
          </h1>
        </div>

        <Link
          href="/company/dashboard"
          className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors flex items-center gap-1.5 w-fit"
        >
          <Icon icon="solar:arrow-left-linear" className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      {isSaved && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <Icon icon="solar:check-circle-bold" className="w-5 h-5 text-emerald-600" />
          <span>Profile preferences and contact information updated successfully!</span>
        </div>
      )}

      {/* Main Profile Header Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
        
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div className="relative">
            <Image
              src={profile.avatar}
              alt={profile.name}
              width={88}
              height={88}
              className="w-22 h-22 rounded-full object-cover border-4 border-slate-50 shadow-md"
            />
            <span className="w-4 h-4 rounded-full bg-emerald-500 border-2 border-white absolute bottom-1 right-1" />
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                {profile.name}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#1646E5] border border-blue-200/60 uppercase tracking-wider">
                {profile.role}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              {profile.title} • {profile.company}
            </p>
            <p className="text-xs text-slate-400 flex items-center justify-center sm:justify-start gap-1.5 pt-0.5">
              <Icon icon="solar:letter-linear" className="w-3.5 h-3.5 text-slate-400" />
              <span>{profile.email}</span>
            </p>
          </div>
        </div>

        {/* Quick Stats Pill */}
        <div className="grid grid-cols-3 gap-3 bg-[#F8FAFC] p-3.5 rounded-2xl border border-slate-100 text-center w-full sm:w-auto">
          <div className="px-3">
            <p className="text-base sm:text-lg font-bold text-[#1646E5]">342</p>
            <p className="text-[10px] text-slate-500 font-medium">Interviews</p>
          </div>
          <div className="px-3 border-l border-slate-200">
            <p className="text-base sm:text-lg font-bold text-slate-900">840</p>
            <p className="text-[10px] text-slate-500 font-medium">Screened</p>
          </div>
          <div className="px-3 border-l border-slate-200">
            <p className="text-base sm:text-lg font-bold text-[#FF5412]">12</p>
            <p className="text-[10px] text-slate-500 font-medium">Pending</p>
          </div>
        </div>

      </div>

      {/* Profile Form Details */}
      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Personal & Company Details (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.03)] space-y-5 text-xs">
          <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
            <Icon icon="solar:user-id-linear" className="w-4 h-4 text-[#1646E5]" />
            <span>Profile Information & Coordinates</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Full Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5]"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Job Title</label>
              <input
                type="text"
                value={profile.title}
                onChange={(e) => setProfile({ ...profile, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Work Email</label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5]"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Direct Phone</label>
              <input
                type="tel"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Organization</label>
              <input
                type="text"
                value={profile.company}
                onChange={(e) => setProfile({ ...profile, company: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5]"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Department</label>
              <input
                type="text"
                value={profile.department}
                onChange={(e) => setProfile({ ...profile, department: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5]"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Working Timezone</label>
            <input
              type="text"
              value={profile.timezone}
              onChange={(e) => setProfile({ ...profile, timezone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5]"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white font-semibold text-xs shadow-sm transition-all cursor-pointer"
            >
              Save Profile Changes
            </button>
          </div>
        </div>

        {/* Right Column: Security & Credentials (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Security Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.03)] space-y-4 text-xs">
            <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
              <Icon icon="solar:shield-check-linear" className="w-4 h-4 text-emerald-600" />
              <span>Security & Access</span>
            </h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div>
                  <p className="font-bold text-slate-900">Two-Factor Authentication</p>
                  <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Enabled (Authenticator App)</p>
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div>
                  <p className="font-bold text-slate-900">Session Security</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Single-Sign-On Active</p>
                </div>
                <Icon icon="solar:lock-keyhole-bold" className="w-4 h-4 text-slate-400" />
              </div>
            </div>

            {/* API Access Key */}
            <div className="pt-2">
              <label className="font-semibold text-slate-700 block mb-1">Enterprise API Key</label>
              <div className="flex items-center gap-2 bg-[#F3F6FB] p-2 rounded-xl border border-slate-200">
                <input
                  type={showKey ? 'text' : 'password'}
                  readOnly
                  value={profile.apiKey}
                  className="bg-transparent font-mono text-[11px] text-slate-700 flex-1 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="p-1 text-slate-400 hover:text-slate-600"
                  title={showKey ? 'Hide key' : 'Reveal key'}
                >
                  <Icon icon={showKey ? 'solar:eye-bold' : 'solar:eye-closed-linear'} className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleCopyKey}
                  className="p-1 text-[#1646E5] hover:text-[#1238BE]"
                  title="Copy Key"
                >
                  <Icon icon={copiedKey ? 'solar:check-circle-bold' : 'solar:copy-linear'} className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                Used to authenticate ATS webhooks and applicant routing.
              </p>
            </div>
          </div>

          {/* Connected ATS Directory */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.03)] space-y-3 text-xs">
            <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100">
              Connected ATS Platforms
            </h3>

            <div className="space-y-2">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
                <span className="font-bold text-slate-800">Greenhouse</span>
                <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Connected</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
                <span className="font-bold text-slate-800">Lever</span>
                <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Connected</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
                <span className="font-bold text-slate-800">Workday</span>
                <span className="text-[10px] font-semibold text-slate-400 bg-slate-200/60 px-2 py-0.5 rounded-full">Standby</span>
              </div>
            </div>
          </div>

        </div>

      </form>

    </div>
  );
}
