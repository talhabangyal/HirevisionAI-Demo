'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { apiFetch } from '@/components/common/apiFetch';
import { CompanyProfileSkeleton } from '@/components/common/Skeletons';
import { useCompanySession } from './CompanySessionContext';

export default function SettingsView() {
  const { user, company, setUser, setCompany } = useCompanySession();
  const [loading, setLoading] = useState(!user);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Security form state
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingSecurity, setSavingSecurity] = useState(false);

  // Organization & billing state
  const [billingEmail, setBillingEmail] = useState(company?.billingEmail || '');
  const [taxId, setTaxId] = useState(company?.taxId || '');
  const [billingAddress, setBillingAddress] = useState(company?.billingAddress || '');
  const [department, setDepartment] = useState(company?.department || '');
  const [companySize, setCompanySize] = useState(company?.size || '');
  const [savingOrg, setSavingOrg] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch('/api/company/settings').then((res) => {
      if (!active || res.aborted) return;
      if (res.ok && res.data) {
        if (res.data.user) {
          setEmail(res.data.user.email || '');
          setUser(res.data.user);
        }
        if (res.data.company) {
          setBillingEmail(res.data.company.billingEmail || '');
          setTaxId(res.data.company.taxId || '');
          setBillingAddress(res.data.company.billingAddress || '');
          setDepartment(res.data.company.department || '');
          setCompanySize(res.data.company.size || '');
          setCompany(res.data.company);
        }
      } else if (!user) {
        setError(res.error || 'Failed to load settings.');
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [setCompany, setUser, user]);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3500);
  };

  const handleSaveSecurity = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (newPassword && newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSavingSecurity(true);
    const res = await apiFetch('/api/company/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        section: 'security',
        data: {
          newEmail: email,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        },
      }),
    });
    setSavingSecurity(false);

    if (!res.ok) {
      setError(res.error || 'Failed to update security settings.');
      return;
    }

    if (res.data?.user) setUser(res.data.user);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    window.dispatchEvent(new Event('hv_company_updated'));
    showSuccess(res.data?.message || 'Security settings updated.');
  };

  const handleSaveOrganization = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSavingOrg(true);

    const res = await apiFetch('/api/company/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        section: 'organization',
        data: {
          billingEmail,
          taxId,
          billingAddress,
          department,
          size: companySize,
        },
      }),
    });
    setSavingOrg(false);

    if (!res.ok) {
      setError(res.error || 'Failed to save organization settings.');
      return;
    }

    if (res.data?.company) setCompany(res.data.company);
    window.dispatchEvent(new Event('hv_company_updated'));
    showSuccess(res.data?.message || 'Organization & billing settings saved.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Workspace &amp; Security Settings
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {company?.name ? `${company.name} • ` : ''}Manage login credentials, password security, billing metadata, and proctoring policies.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/company/profile"
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
          >
            Edit Profile
          </Link>
          <Link
            href="/company/dashboard"
            className="px-4 py-2 rounded-xl bg-[#1646E5] text-white text-xs font-bold hover:bg-[#1238BE]"
          >
            Dashboard
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
          <Icon icon="solar:danger-circle-bold" className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2">
          <Icon icon="solar:check-circle-bold" className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {loading ? (
        <CompanyProfileSkeleton />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Account & Password Security */}
          <form
            onSubmit={handleSaveSecurity}
            className="xl:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1646E5] flex items-center justify-center">
                <Icon icon="solar:lock-password-bold" className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Account &amp; Password Security</h2>
                <p className="text-xs text-slate-500">
                  Update your work email address or rotate your account password.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Work Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1646E5]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Current Password (required when changing password)
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1646E5]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1646E5]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1646E5]"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={savingSecurity}
                className="px-5 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
              >
                {savingSecurity ? 'Updating...' : 'Save Security Settings'}
              </button>
            </div>
          </form>

          {/* Organization & Billing Preferences */}
          <form
            onSubmit={handleSaveOrganization}
            className="xl:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#FF5412] flex items-center justify-center">
                <Icon icon="solar:buildings-2-bold" className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Organization &amp; Billing Settings
                </h2>
                <p className="text-xs text-slate-500">
                  Configure billing contacts, tax registration, and department defaults.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Billing Email</label>
                <input
                  type="email"
                  value={billingEmail}
                  onChange={(e) => setBillingEmail(e.target.value)}
                  placeholder="billing@company.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1646E5]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Tax ID / VAT</label>
                <input
                  type="text"
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value)}
                  placeholder="US-EIN-00-0000000"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1646E5]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Primary Department</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Talent Acquisition"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1646E5]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Company Size</label>
                <input
                  type="text"
                  value={companySize}
                  onChange={(e) => setCompanySize(e.target.value)}
                  placeholder="250-1000 employees"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1646E5]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Billing Address</label>
              <textarea
                rows={2}
                value={billingAddress}
                onChange={(e) => setBillingAddress(e.target.value)}
                placeholder="Street, City, State/Country, Postal Code"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1646E5]"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={savingOrg}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
              >
                {savingOrg ? 'Saving...' : 'Save Organization Settings'}
              </button>
            </div>
          </form>

          {/* Proctoring Lockdown Policy Summary */}
          <div className="xl:col-span-12 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <Icon icon="solar:shield-check-bold" className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Active H-Shield Lockdown &amp; Keystroke Enforcement
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  All interviews enforce fullscreen lock, 3-strike false-activity termination, strict alphanumeric/Enter/Space/Shift/CapsLock keyboard allowlist, and optional C++ Desktop App verification.
                </p>
              </div>
            </div>
            <Link
              href="/company/interview"
              className="px-4 py-2.5 rounded-xl bg-blue-50 text-[#1646E5] hover:bg-blue-100 text-xs font-bold shrink-0 w-fit"
            >
              Configure Interview Sessions →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
