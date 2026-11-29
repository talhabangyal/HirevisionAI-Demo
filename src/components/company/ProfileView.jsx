'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@iconify/react';

export default function ProfileView() {
  // Navigation Tabs: 'personal' | 'company'
  const [activeTab, setActiveTab] = useState('personal');

  // Personal Profile State
  const initialPersonal = {
    name: 'Sarah Jenkins',
    title: 'Talent Acquisition Lead',
    email: 'sarah.jenkins@hirevision.ai',
    phone: '+1 (415) 890-4421',
    timezone: 'Pacific Time (US & Canada) • UTC-08:00',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    role: 'Enterprise Administrator',
    bio: 'Overseeing autonomous AI interviewing and candidate assessment pipelines across global enterprise talent acquisition teams.',
  };

  const [personal, setPersonal] = useState(initialPersonal);
  const [tempPersonal, setTempPersonal] = useState(initialPersonal);
  const [isEditingPersonal, setIsEditingPersonal] = useState(false);
  const [personalSaved, setPersonalSaved] = useState(false);
  const [uploadingPersonal, setUploadingPersonal] = useState(false);
  const [personalUploadSuccess, setPersonalUploadSuccess] = useState('');

  const personalFileInputRef = useRef(null);

  // Company Profile State
  const initialCompany = {
    name: 'HireVision Enterprise',
    industry: 'Autonomous AI Recruitment & Video Screening',
    website: 'https://hirevision.ai',
    department: 'Global Talent Intelligence',
    headquarters: 'San Francisco, CA, USA',
    size: '250 - 500 Employees',
    logo: '/logo/hirevision-logo.svg',
    description: 'Empowering enterprise recruiting teams with high-precision AI conversational video & voice screening, real-time proctoring, and automated candidate scorecards.',
  };

  const [company, setCompany] = useState(initialCompany);
  const [tempCompany, setTempCompany] = useState(initialCompany);
  const [isEditingCompany, setIsEditingCompany] = useState(false);
  const [companySaved, setCompanySaved] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoUploadSuccess, setLogoUploadSuccess] = useState('');

  const logoFileInputRef = useRef(null);

  // Sync with localStorage on mount
  useEffect(() => {
    try {
      const storedLogo = localStorage.getItem('hv_company_logo');
      const storedName = localStorage.getItem('hv_company_name');
      const storedPersonal = localStorage.getItem('hv_personal_profile');
      const storedCompany = localStorage.getItem('hv_company_data');

      if (storedPersonal) {
        const parsed = JSON.parse(storedPersonal);
        setPersonal(parsed);
        setTempPersonal(parsed);
      }
      if (storedCompany) {
        const parsed = JSON.parse(storedCompany);
        setCompany(parsed);
        setTempCompany(parsed);
      } else if (storedLogo || storedName) {
        setCompany((prev) => ({
          ...prev,
          logo: storedLogo || prev.logo,
          name: storedName || prev.name,
        }));
        setTempCompany((prev) => ({
          ...prev,
          logo: storedLogo || prev.logo,
          name: storedName || prev.name,
        }));
      }
    } catch (e) {}
  }, []);

  // Personal Edit Controls
  const handleStartPersonalEdit = () => {
    setTempPersonal({ ...personal });
    setIsEditingPersonal(true);
  };

  const handleCancelPersonalEdit = () => {
    setTempPersonal({ ...personal });
    setIsEditingPersonal(false);
  };

  const handleSavePersonal = (e) => {
    e.preventDefault();
    setPersonal({ ...tempPersonal });
    setIsEditingPersonal(false);
    setPersonalSaved(true);
    try {
      localStorage.setItem('hv_personal_profile', JSON.stringify(tempPersonal));
    } catch (err) {}
    setTimeout(() => setPersonalSaved(false), 3000);
  };

  // Upload Personal Avatar (Only active when editing personal)
  const handlePersonalAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPersonal(true);
    setPersonalUploadSuccess('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload-company-avatar', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (res.ok && data.filePath) {
        setPersonal((prev) => ({ ...prev, avatar: data.filePath }));
        setTempPersonal((prev) => ({ ...prev, avatar: data.filePath }));
        setPersonalUploadSuccess('Profile image updated successfully!');
        setTimeout(() => setPersonalUploadSuccess(''), 3000);
      } else {
        const localUrl = URL.createObjectURL(file);
        setPersonal((prev) => ({ ...prev, avatar: localUrl }));
        setTempPersonal((prev) => ({ ...prev, avatar: localUrl }));
        setPersonalUploadSuccess('Profile image updated successfully!');
        setTimeout(() => setPersonalUploadSuccess(''), 3000);
      }
    } catch (err) {
      console.error('Failed to upload personal avatar:', err);
      const localUrl = URL.createObjectURL(file);
      setPersonal((prev) => ({ ...prev, avatar: localUrl }));
      setTempPersonal((prev) => ({ ...prev, avatar: localUrl }));
      setPersonalUploadSuccess('Profile image updated successfully!');
      setTimeout(() => setPersonalUploadSuccess(''), 3000);
    } finally {
      setUploadingPersonal(false);
      if (personalFileInputRef.current) {
        personalFileInputRef.current.value = '';
      }
    }
  };

  // Company Edit Controls
  const handleStartCompanyEdit = () => {
    setTempCompany({ ...company });
    setIsEditingCompany(true);
  };

  const handleCancelCompanyEdit = () => {
    setTempCompany({ ...company });
    setIsEditingCompany(false);
  };

  const handleSaveCompany = (e) => {
    e.preventDefault();
    setCompany({ ...tempCompany });
    setIsEditingCompany(false);
    setCompanySaved(true);

    try {
      localStorage.setItem('hv_company_data', JSON.stringify(tempCompany));
      localStorage.setItem('hv_company_logo', tempCompany.logo);
      localStorage.setItem('hv_company_name', tempCompany.name);
      window.dispatchEvent(new Event('hv_company_updated'));
    } catch (err) {}

    setTimeout(() => setCompanySaved(false), 3000);
  };

  // Upload Company Logo (Only active when editing company)
  // Stored in public/logo(companyname-logo) - DO NOT DISPLAY WHERE IT IS STORED
  const handleCompanyLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    setLogoUploadSuccess('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('companyName', tempCompany.name || company.name || 'company');

      const res = await fetch('/api/upload-company-logo', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (res.ok && data.filePath) {
        setCompany((prev) => ({ ...prev, logo: data.filePath }));
        setTempCompany((prev) => ({ ...prev, logo: data.filePath }));
        try {
          localStorage.setItem('hv_company_logo', data.filePath);
          localStorage.setItem('hv_company_name', tempCompany.name || company.name);
          window.dispatchEvent(new Event('hv_company_updated'));
        } catch (err) {}
        setLogoUploadSuccess('Company logo updated successfully!');
        setTimeout(() => setLogoUploadSuccess(''), 3000);
      } else {
        const localUrl = URL.createObjectURL(file);
        setCompany((prev) => ({ ...prev, logo: localUrl }));
        setTempCompany((prev) => ({ ...prev, logo: localUrl }));
        try {
          localStorage.setItem('hv_company_logo', localUrl);
          localStorage.setItem('hv_company_name', tempCompany.name || company.name);
          window.dispatchEvent(new Event('hv_company_updated'));
        } catch (err) {}
        setLogoUploadSuccess('Company logo updated successfully!');
        setTimeout(() => setLogoUploadSuccess(''), 3000);
      }
    } catch (err) {
      console.error('Failed to upload company logo:', err);
      const localUrl = URL.createObjectURL(file);
      setCompany((prev) => ({ ...prev, logo: localUrl }));
      setTempCompany((prev) => ({ ...prev, logo: localUrl }));
      setLogoUploadSuccess('Company logo updated successfully!');
      setTimeout(() => setLogoUploadSuccess(''), 3000);
    } finally {
      setUploadingLogo(false);
      if (logoFileInputRef.current) {
        logoFileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-6 mx-auto">
      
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
            Account & Profile Settings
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

      {/* Navigation Buttons for Personal Details & Company Details */}
      <div className="flex items-center gap-2 p-1.5 bg-slate-100/90 rounded-2xl w-fit border border-slate-200/80">
        <button
          type="button"
          onClick={() => setActiveTab('personal')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'personal'
              ? 'bg-[#1646E5] text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
          }`}
        >
          <Icon icon="solar:user-circle-bold" className="w-4 h-4" />
          <span>Personal Details</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('company')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'company'
              ? 'bg-[#1646E5] text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
          }`}
        >
          <Icon icon="solar:buildings-2-bold" className="w-4 h-4" />
          <span>Company Details</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: PERSONAL DETAILS                                  */}
      {/* ======================================================== */}
      {activeTab === 'personal' && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Success Alerts */}
          {personalSaved && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 shadow-xs">
              <Icon icon="solar:check-circle-bold" className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Personal details updated successfully!</span>
            </div>
          )}

          {personalUploadSuccess && (
            <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-[#1646E5] text-xs font-semibold flex items-center gap-2">
              <Icon icon="solar:gallery-check-bold" className="w-4 h-4 shrink-0" />
              <span>{personalUploadSuccess}</span>
            </div>
          )}

          {/* Personal Header Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
            
            <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
              
              {/* Profile Image - Upload only active when isEditingPersonal is true */}
              <div className="relative group">
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-slate-100 shadow-md bg-slate-50">
                  <Image
                    src={personal.avatar}
                    alt={personal.name}
                    fill
                    sizes="112px"
                    className="object-cover"
                    priority
                  />
                </div>

                {/* Upload overlay ONLY visible when editing personal profile */}
                {isEditingPersonal && (
                  <button
                    type="button"
                    onClick={() => personalFileInputRef.current?.click()}
                    disabled={uploadingPersonal}
                    className="absolute inset-0 rounded-full bg-slate-900/65 flex flex-col items-center justify-center text-white cursor-pointer transition-opacity animate-fade-in"
                    title="Change profile photo"
                  >
                    <Icon
                      icon={uploadingPersonal ? 'solar:restart-bold' : 'solar:camera-bold'}
                      className={`w-6 h-6 ${uploadingPersonal ? 'animate-spin' : ''}`}
                    />
                    <span className="text-[10px] font-semibold mt-1">
                      {uploadingPersonal ? 'Uploading...' : 'Upload'}
                    </span>
                  </button>
                )}

                {/* Hidden File Input */}
                <input
                  ref={personalFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePersonalAvatarUpload}
                  className="hidden"
                />

                <span className="w-4 h-4 rounded-full bg-emerald-500 border-2 border-white absolute bottom-1 right-1 shadow-xs" />
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                    {personal.name}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#1646E5] border border-blue-200/60 uppercase tracking-wider">
                    {personal.role}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  {personal.title} • {company.name}
                </p>
                <p className="text-xs text-slate-400 flex items-center justify-center sm:justify-start gap-1.5 pt-0.5">
                  <Icon icon="solar:letter-linear" className="w-3.5 h-3.5 text-slate-400" />
                  <span>{personal.email}</span>
                </p>

                {isEditingPersonal && (
                  <div className="pt-1.5">
                    <button
                      type="button"
                      onClick={() => personalFileInputRef.current?.click()}
                      disabled={uploadingPersonal}
                      className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1646E5] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Icon icon="solar:camera-minimalistic-bold" className="w-3.5 h-3.5" />
                      <span>{uploadingPersonal ? 'Uploading Image...' : 'Choose Profile Photo'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Edit / Action Buttons */}
            <div className="shrink-0 flex items-center">
              {!isEditingPersonal ? (
                <button
                  type="button"
                  onClick={handleStartPersonalEdit}
                  className="px-4 py-2.5 rounded-2xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-semibold shadow-sm transition-all flex items-center gap-2 cursor-pointer group hover:scale-[1.02]"
                >
                  <Icon icon="solar:pen-2-bold" className="w-4 h-4 text-white group-hover:rotate-12 transition-transform" />
                  <span>Edit Personal Details</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCancelPersonalEdit}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSavePersonal}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Icon icon="solar:check-circle-bold" className="w-4 h-4" />
                    <span>Save Changes</span>
                  </button>
                </div>
              )}
            </div>

          </div>

          {/* Personal Details Form */}
          <form onSubmit={handleSavePersonal} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.03)] space-y-5 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-blue-50 text-[#1646E5] flex items-center justify-center">
                  <Icon icon="solar:user-id-linear" className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Personal Information
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {isEditingPersonal
                      ? 'Editing enabled — update your personal info and save.'
                      : 'View-only mode. Click "Edit Personal Details" above to make changes.'}
                  </p>
                </div>
              </div>

              <span className={`px-3 py-1 rounded-full text-[11px] font-bold border flex items-center gap-1.5 ${
                isEditingPersonal
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-slate-100 text-slate-600 border-slate-200/80'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isEditingPersonal ? 'bg-amber-500 animate-pulse' : 'bg-slate-400'}`} />
                {isEditingPersonal ? 'Editing' : 'Read-Only'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Full Name</label>
                <input
                  type="text"
                  disabled={!isEditingPersonal}
                  value={isEditingPersonal ? tempPersonal.name : personal.name}
                  onChange={(e) => setTempPersonal({ ...tempPersonal, name: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                    isEditingPersonal
                      ? 'border-slate-300 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900'
                      : 'border-slate-200/60 bg-slate-50/70 text-slate-700 cursor-not-allowed'
                  }`}
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Job Title</label>
                <input
                  type="text"
                  disabled={!isEditingPersonal}
                  value={isEditingPersonal ? tempPersonal.title : personal.title}
                  onChange={(e) => setTempPersonal({ ...tempPersonal, title: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                    isEditingPersonal
                      ? 'border-slate-300 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900'
                      : 'border-slate-200/60 bg-slate-50/70 text-slate-700 cursor-not-allowed'
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Work Email (Locked - Not Editable) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">Work Email Address</label>
                  <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                    <Icon icon="solar:lock-keyhole-minimalistic-linear" className="w-3 h-3 text-slate-400" />
                    Locked
                  </span>
                </div>
                <input
                  type="email"
                  disabled
                  readOnly
                  value={personal.email}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/80 bg-slate-100 text-slate-500 cursor-not-allowed text-xs font-medium"
                />
                <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                  <Icon icon="solar:info-circle-linear" className="w-3 h-3 text-slate-400 shrink-0" />
                  <span>Email is editable from Settings which will be added later.</span>
                </p>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Direct Phone</label>
                <input
                  type="tel"
                  disabled={!isEditingPersonal}
                  value={isEditingPersonal ? tempPersonal.phone : personal.phone}
                  onChange={(e) => setTempPersonal({ ...tempPersonal, phone: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                    isEditingPersonal
                      ? 'border-slate-300 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900'
                      : 'border-slate-200/60 bg-slate-50/70 text-slate-700 cursor-not-allowed'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Working Timezone</label>
              <input
                type="text"
                disabled={!isEditingPersonal}
                value={isEditingPersonal ? tempPersonal.timezone : personal.timezone}
                onChange={(e) => setTempPersonal({ ...tempPersonal, timezone: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                  isEditingPersonal
                    ? 'border-slate-300 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900'
                    : 'border-slate-200/60 bg-slate-50/70 text-slate-700 cursor-not-allowed'
                }`}
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Talent Lead Summary / Responsibilities</label>
              <textarea
                rows={3}
                disabled={!isEditingPersonal}
                value={isEditingPersonal ? tempPersonal.bio : personal.bio}
                onChange={(e) => setTempPersonal({ ...tempPersonal, bio: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors resize-none ${
                  isEditingPersonal
                    ? 'border-slate-300 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900'
                    : 'border-slate-200/60 bg-slate-50/70 text-slate-700 cursor-not-allowed'
                }`}
              />
            </div>

            {isEditingPersonal && (
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCancelPersonalEdit}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white font-semibold text-xs shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Icon icon="solar:diskette-bold" className="w-4 h-4" />
                  <span>Save Personal Details</span>
                </button>
              </div>
            )}
          </form>

        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: COMPANY DETAILS                                   */}
      {/* ======================================================== */}
      {activeTab === 'company' && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Success Alerts */}
          {companySaved && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 shadow-xs">
              <Icon icon="solar:check-circle-bold" className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Company details and brand logo updated across your enterprise portal!</span>
            </div>
          )}

          {logoUploadSuccess && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
              <Icon icon="solar:gallery-check-bold" className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{logoUploadSuccess}</span>
            </div>
          )}

          {/* Company Brand Header Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
            
            <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
              
              {/* Company Logo Container */}
              <div className="relative group">
                <div className="relative w-28 h-20 sm:w-36 sm:h-20 rounded-2xl overflow-hidden border-2 border-slate-200 bg-slate-50 flex items-center justify-center p-2.5 shadow-sm">
                  <Image
                    src={company.logo}
                    alt={company.name}
                    width={130}
                    height={60}
                    className="max-h-full max-w-full object-contain"
                    unoptimized
                    priority
                  />
                </div>

                {/* Logo Upload Overlay (Only active when isEditingCompany is true) */}
                {isEditingCompany && (
                  <button
                    type="button"
                    onClick={() => logoFileInputRef.current?.click()}
                    disabled={uploadingLogo}
                    className="absolute inset-0 rounded-2xl bg-slate-900/65 flex flex-col items-center justify-center text-white cursor-pointer transition-opacity animate-fade-in"
                    title="Upload new company logo"
                  >
                    <Icon
                      icon={uploadingLogo ? 'solar:restart-bold' : 'solar:camera-bold'}
                      className={`w-6 h-6 ${uploadingLogo ? 'animate-spin' : ''}`}
                    />
                    <span className="text-[10px] font-semibold mt-1">
                      {uploadingLogo ? 'Uploading...' : 'Replace Logo'}
                    </span>
                  </button>
                )}

                {/* Hidden File Input for Company Logo */}
                <input
                  ref={logoFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCompanyLogoUpload}
                  className="hidden"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                    {company.name}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60 uppercase tracking-wider">
                    Verified Enterprise
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  {company.industry}
                </p>
                <p className="text-xs text-slate-400 flex items-center justify-center sm:justify-start gap-1.5 pt-0.5">
                  <Icon icon="solar:global-linear" className="w-3.5 h-3.5 text-slate-400" />
                  <span>{company.website}</span>
                  <span className="text-slate-300">•</span>
                  <span>{company.headquarters}</span>
                </p>

                {isEditingCompany && (
                  <div className="pt-1.5">
                    <button
                      type="button"
                      onClick={() => logoFileInputRef.current?.click()}
                      disabled={uploadingLogo}
                      className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1646E5] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Icon icon="solar:upload-track-2-bold" className="w-3.5 h-3.5" />
                      <span>{uploadingLogo ? 'Uploading Logo...' : 'Upload Brand Logo'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Edit / Action Buttons */}
            <div className="shrink-0 flex items-center">
              {!isEditingCompany ? (
                <button
                  type="button"
                  onClick={handleStartCompanyEdit}
                  className="px-4 py-2.5 rounded-2xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-semibold shadow-sm transition-all flex items-center gap-2 cursor-pointer group hover:scale-[1.02]"
                >
                  <Icon icon="solar:pen-2-bold" className="w-4 h-4 text-white group-hover:rotate-12 transition-transform" />
                  <span>Edit Company Details</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCancelCompanyEdit}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveCompany}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Icon icon="solar:check-circle-bold" className="w-4 h-4" />
                    <span>Save Changes</span>
                  </button>
                </div>
              )}
            </div>

          </div>

          {/* Company Details Form */}
          <form onSubmit={handleSaveCompany} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.03)] space-y-5 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-blue-50 text-[#1646E5] flex items-center justify-center">
                  <Icon icon="solar:buildings-2-bold" className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Enterprise Organization Details
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {isEditingCompany
                      ? 'Editing enabled — update company information and save.'
                      : 'View-only mode. Click "Edit Company Details" above to make changes.'}
                  </p>
                </div>
              </div>

              <span className={`px-3 py-1 rounded-full text-[11px] font-bold border flex items-center gap-1.5 ${
                isEditingCompany
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-slate-100 text-slate-600 border-slate-200/80'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isEditingCompany ? 'bg-amber-500 animate-pulse' : 'bg-slate-400'}`} />
                {isEditingCompany ? 'Editing' : 'Read-Only'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Company / Organization Name</label>
                <input
                  type="text"
                  disabled={!isEditingCompany}
                  value={isEditingCompany ? tempCompany.name : company.name}
                  onChange={(e) => setTempCompany({ ...tempCompany, name: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                    isEditingCompany
                      ? 'border-slate-300 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900'
                      : 'border-slate-200/60 bg-slate-50/70 text-slate-700 cursor-not-allowed'
                  }`}
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Industry Domain</label>
                <input
                  type="text"
                  disabled={!isEditingCompany}
                  value={isEditingCompany ? tempCompany.industry : company.industry}
                  onChange={(e) => setTempCompany({ ...tempCompany, industry: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                    isEditingCompany
                      ? 'border-slate-300 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900'
                      : 'border-slate-200/60 bg-slate-50/70 text-slate-700 cursor-not-allowed'
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Official Website</label>
                <input
                  type="url"
                  disabled={!isEditingCompany}
                  value={isEditingCompany ? tempCompany.website : company.website}
                  onChange={(e) => setTempCompany({ ...tempCompany, website: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                    isEditingCompany
                      ? 'border-slate-300 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900'
                      : 'border-slate-200/60 bg-slate-50/70 text-slate-700 cursor-not-allowed'
                  }`}
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Primary Department</label>
                <input
                  type="text"
                  disabled={!isEditingCompany}
                  value={isEditingCompany ? tempCompany.department : company.department}
                  onChange={(e) => setTempCompany({ ...tempCompany, department: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                    isEditingCompany
                      ? 'border-slate-300 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900'
                      : 'border-slate-200/60 bg-slate-50/70 text-slate-700 cursor-not-allowed'
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Headquarters Location</label>
                <input
                  type="text"
                  disabled={!isEditingCompany}
                  value={isEditingCompany ? tempCompany.headquarters : company.headquarters}
                  onChange={(e) => setTempCompany({ ...tempCompany, headquarters: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                    isEditingCompany
                      ? 'border-slate-300 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900'
                      : 'border-slate-200/60 bg-slate-50/70 text-slate-700 cursor-not-allowed'
                  }`}
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Company Scale / Size</label>
                <input
                  type="text"
                  disabled={!isEditingCompany}
                  value={isEditingCompany ? tempCompany.size : company.size}
                  onChange={(e) => setTempCompany({ ...tempCompany, size: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                    isEditingCompany
                      ? 'border-slate-300 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900'
                      : 'border-slate-200/60 bg-slate-50/70 text-slate-700 cursor-not-allowed'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Company Mission & Recruiting Focus</label>
              <textarea
                rows={3}
                disabled={!isEditingCompany}
                value={isEditingCompany ? tempCompany.description : company.description}
                onChange={(e) => setTempCompany({ ...tempCompany, description: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors resize-none ${
                  isEditingCompany
                    ? 'border-slate-300 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900'
                    : 'border-slate-200/60 bg-slate-50/70 text-slate-700 cursor-not-allowed'
                }`}
              />
            </div>

            {isEditingCompany && (
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCancelCompanyEdit}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white font-semibold text-xs shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Icon icon="solar:diskette-bold" className="w-4 h-4" />
                  <span>Save Company Details</span>
                </button>
              </div>
            )}
          </form>

        </div>
      )}

    </div>
  );
}
