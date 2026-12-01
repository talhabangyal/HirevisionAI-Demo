'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import { apiFetch } from '@/components/common/apiFetch';
import { CompanyProfileSkeleton } from '@/components/common/Skeletons';
import { useCompanySession } from './CompanySessionContext';

function normalizePersonal(data) {
  return {
    firstName: data?.firstName || '',
    lastName: data?.lastName || '',
    email: data?.email || '',
    phone: data?.phone || '',
    jobTitle: data?.jobTitle || '',
    bio: data?.bio || '',
    avatarUrl: data?.avatarUrl || '/company-profile/company-avatar-1.svg',
    role: data?.role || '',
  };
}

function normalizeCompany(data) {
  return {
    id: data?.id || '',
    name: data?.name || '',
    industry: data?.industry || '',
    website: data?.website || '',
    department: data?.department || '',
    headquarters: data?.headquarters || '',
    size: data?.size || '',
    logoUrl: data?.logoUrl || '/logo/hirevision-logo.svg',
    desktopIconUrl: data?.desktopIconUrl || '/logo/hirevision-desktop-icon.svg',
    description: data?.description || '',
    billingEmail: data?.billingEmail || '',
  };
}

export default function ProfileView({ initialPersonal = null, initialCompany = null }) {
  const {
    user: sessionUser,
    company: sessionCompany,
    setUser: setSessionUser,
    setCompany: setSessionCompany,
  } = useCompanySession();
  const seedPersonal = initialPersonal || sessionUser;
  const seedCompany = initialCompany || sessionCompany;

  const [activeTab, setActiveTab] = useState('personal'); // 'personal' | 'company'
  const [loading, setLoading] = useState(!seedPersonal);
  const [error, setError] = useState('');

  const [personal, setPersonal] = useState(() => normalizePersonal(seedPersonal));
  const [tempPersonal, setTempPersonal] = useState(() => normalizePersonal(seedPersonal));
  const [isEditingPersonal, setIsEditingPersonal] = useState(false);
  const [personalSaved, setPersonalSaved] = useState(false);
  const [uploadingPersonal, setUploadingPersonal] = useState(false);
  const personalFileInputRef = useRef(null);

  const [company, setCompany] = useState(() => normalizeCompany(seedCompany));
  const [tempCompany, setTempCompany] = useState(() => normalizeCompany(seedCompany));
  const [isEditingCompany, setIsEditingCompany] = useState(false);
  const [companySaved, setCompanySaved] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingDesktopIcon, setUploadingDesktopIcon] = useState(false);
  const logoFileInputRef = useRef(null);
  const desktopIconFileInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    apiFetch('/api/company/profile').then((res) => {
      if (!active || res.aborted) return;
      if (!res.ok) {
        if (!initialPersonal) {
          setError(res.error || 'Failed to load authenticated profile.');
        }
      } else {
        if (res.data?.personal) {
          const p = normalizePersonal(res.data.personal);
          setPersonal(p);
          setTempPersonal(p);
        }
        if (res.data?.company) {
          const c = normalizeCompany(res.data.company);
          setCompany(c);
          setTempCompany(c);
        }
        setError('');
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [initialPersonal]);

  const handleSavePersonal = async (e) => {
    e.preventDefault();
    setError('');
    const res = await apiFetch('/api/company/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ section: 'personal', data: tempPersonal }),
    });
    if (!res.ok) {
      setError(res.error || 'Failed to update personal details.');
      return;
    }
    const saved = normalizePersonal(res.data?.personal || tempPersonal);
    setPersonal(saved);
    setTempPersonal(saved);
    setSessionUser(res.data?.personal || saved);
    setIsEditingPersonal(false);
    setPersonalSaved(true);
    window.dispatchEvent(new Event('hv_company_updated'));
    setTimeout(() => setPersonalSaved(false), 3000);
  };

  const handlePersonalAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPersonal(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await apiFetch('/api/upload-company-avatar', {
        method: 'POST',
        body: formData,
      });
      if (res.ok && res.data?.filePath) {
        setTempPersonal((prev) => ({ ...prev, avatarUrl: res.data.filePath }));
      }
    } finally {
      setUploadingPersonal(false);
      if (personalFileInputRef.current) personalFileInputRef.current.value = '';
    }
  };

  const handleSaveCompany = async (e) => {
    e.preventDefault();
    setError('');
    const res = await apiFetch('/api/company/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ section: 'company', data: tempCompany }),
    });
    if (!res.ok) {
      setError(res.error || 'Failed to update company details.');
      return;
    }
    const saved = normalizeCompany(res.data?.company || tempCompany);
    setCompany(saved);
    setTempCompany(saved);
    setSessionCompany(res.data?.company || saved);
    setIsEditingCompany(false);
    setCompanySaved(true);
    window.dispatchEvent(new Event('hv_company_updated'));
    setTimeout(() => setCompanySaved(false), 3000);
  };

  const handleCompanyLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('companyName', tempCompany.name || company.name || 'company');
      const res = await apiFetch('/api/upload-company-logo', {
        method: 'POST',
        body: formData,
      });
      if (res.ok && res.data?.filePath) {
        setTempCompany((prev) => ({ ...prev, logoUrl: res.data.filePath }));
      }
    } finally {
      setUploadingLogo(false);
      if (logoFileInputRef.current) logoFileInputRef.current.value = '';
    }
  };

  const handleDesktopIconUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingDesktopIcon(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('companyName', tempCompany.name || company.name || 'company');
      formData.append('iconType', 'desktop-icon');
      const res = await apiFetch('/api/upload-company-logo', {
        method: 'POST',
        body: formData,
      });
      if (res.ok && res.data?.filePath) {
        setTempCompany((prev) => ({ ...prev, desktopIconUrl: res.data.filePath }));
      }
    } finally {
      setUploadingDesktopIcon(false);
      if (desktopIconFileInputRef.current) desktopIconFileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Account &amp; Profile Settings
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {company.name ? `${company.name} • ` : ''}Manage your verified personal credentials and company details.
          </p>
        </div>
        <Link
          href="/company/dashboard"
          className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 flex items-center gap-1.5 w-fit"
        >
          <Icon icon="solar:arrow-left-linear" className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-slate-100/90 rounded-2xl w-fit border border-slate-200/80">
        <button
          type="button"
          onClick={() => setActiveTab('personal')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'personal' ? 'bg-white text-[#1646E5] shadow-xs' : 'text-slate-600'
          }`}
        >
          Personal Details
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('company')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'company' ? 'bg-white text-[#1646E5] shadow-xs' : 'text-slate-600'
          }`}
        >
          Company Details
        </button>
      </div>

      {loading ? (
        <CompanyProfileSkeleton />
      ) : activeTab === 'personal' ? (
        <form
          onSubmit={handleSavePersonal}
          className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div className="flex items-center gap-4">
              <Image
                src={(isEditingPersonal ? tempPersonal.avatarUrl : personal.avatarUrl) || '/company-profile/company-avatar-1.svg'}
                alt="Profile Avatar"
                width={64}
                height={64}
                className="w-16 h-16 rounded-full object-cover border-2 border-slate-200"
              />
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {personal.firstName} {personal.lastName}
                </h2>
                <p className="text-xs text-slate-500">
                  {personal.jobTitle || personal.role} • {personal.email}
                </p>
                {isEditingPersonal && (
                  <div className="mt-2">
                    <input
                      ref={personalFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePersonalAvatarUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingPersonal}
                      onClick={() => personalFileInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg bg-blue-50 text-[#1646E5] text-xs font-bold cursor-pointer"
                    >
                      {uploadingPersonal ? 'Uploading...' : 'Upload Profile Photo'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {!isEditingPersonal ? (
              <button
                type="button"
                onClick={() => {
                  setTempPersonal({ ...personal });
                  setIsEditingPersonal(true);
                }}
                className="px-4 py-2 rounded-xl bg-[#1646E5] text-white text-xs font-bold cursor-pointer self-start sm:self-auto"
              >
                Edit Personal Details
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingPersonal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#1646E5] text-white text-xs font-bold cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            )}
          </div>

          {personalSaved && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
              Personal profile updated successfully.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">First Name</label>
              <input
                type="text"
                disabled={!isEditingPersonal}
                value={isEditingPersonal ? tempPersonal.firstName : personal.firstName}
                onChange={(e) => setTempPersonal({ ...tempPersonal, firstName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Last Name</label>
              <input
                type="text"
                disabled={!isEditingPersonal}
                value={isEditingPersonal ? tempPersonal.lastName : personal.lastName}
                onChange={(e) => setTempPersonal({ ...tempPersonal, lastName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Work Email (Editable from Settings)
              </label>
              <input
                type="email"
                disabled
                value={personal.email}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-100 text-slate-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Phone</label>
              <input
                type="text"
                disabled={!isEditingPersonal}
                value={isEditingPersonal ? tempPersonal.phone : personal.phone}
                onChange={(e) => setTempPersonal({ ...tempPersonal, phone: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs disabled:bg-slate-50"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Job Title</label>
              <input
                type="text"
                disabled={!isEditingPersonal}
                value={isEditingPersonal ? tempPersonal.jobTitle : personal.jobTitle}
                onChange={(e) => setTempPersonal({ ...tempPersonal, jobTitle: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs disabled:bg-slate-50"
              />
            </div>
          </div>
        </form>
      ) : (
        <form
          onSubmit={handleSaveCompany}
          className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div className="flex items-center gap-4">
              <div className="w-20 h-14 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center p-2">
                <Image
                  src={(isEditingCompany ? tempCompany.logoUrl : company.logoUrl) || '/logo/hirevision-logo.svg'}
                  alt={company.name || 'Company Logo'}
                  width={100}
                  height={40}
                  className="max-h-10 w-auto object-contain"
                />
              </div>
              <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center p-2" title="Desktop Application Icon">
                <Image
                  src={(isEditingCompany ? tempCompany.desktopIconUrl : company.desktopIconUrl) || '/logo/hirevision-desktop-icon.svg'}
                  alt="Desktop App Icon"
                  width={40}
                  height={40}
                  className="w-10 h-10 rounded-xl object-contain"
                />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">{company.name}</h2>
                <p className="text-xs text-slate-500">{company.billingEmail || personal.email}</p>
                {isEditingCompany && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <input
                      ref={logoFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleCompanyLogoUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingLogo}
                      onClick={() => logoFileInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg bg-blue-50 text-[#1646E5] text-xs font-bold cursor-pointer"
                    >
                      {uploadingLogo ? 'Uploading...' : 'Upload Company Logo'}
                    </button>

                    <input
                      ref={desktopIconFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleDesktopIconUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingDesktopIcon}
                      onClick={() => desktopIconFileInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                    >
                      {uploadingDesktopIcon ? 'Uploading...' : 'Upload Desktop Icon'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {!isEditingCompany ? (
              <button
                type="button"
                onClick={() => {
                  setTempCompany({ ...company });
                  setIsEditingCompany(true);
                }}
                className="px-4 py-2 rounded-xl bg-[#1646E5] text-white text-xs font-bold cursor-pointer self-start sm:self-auto"
              >
                Edit Company Details
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingCompany(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#1646E5] text-white text-xs font-bold cursor-pointer"
                >
                  Save Company
                </button>
              </div>
            )}
          </div>

          {companySaved && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
              Company details updated successfully.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Company Name</label>
              <input
                type="text"
                disabled={!isEditingCompany}
                value={isEditingCompany ? tempCompany.name : company.name}
                onChange={(e) => setTempCompany({ ...tempCompany, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Industry</label>
              <input
                type="text"
                disabled={!isEditingCompany}
                value={isEditingCompany ? tempCompany.industry : company.industry}
                onChange={(e) => setTempCompany({ ...tempCompany, industry: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Website</label>
              <input
                type="text"
                disabled={!isEditingCompany}
                value={isEditingCompany ? tempCompany.website : company.website}
                onChange={(e) => setTempCompany({ ...tempCompany, website: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Headquarters</label>
              <input
                type="text"
                disabled={!isEditingCompany}
                value={isEditingCompany ? tempCompany.headquarters : company.headquarters}
                onChange={(e) => setTempCompany({ ...tempCompany, headquarters: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs disabled:bg-slate-50"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
              <textarea
                rows={3}
                disabled={!isEditingCompany}
                value={isEditingCompany ? tempCompany.description : company.description}
                onChange={(e) => setTempCompany({ ...tempCompany, description: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs disabled:bg-slate-50"
              />
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
