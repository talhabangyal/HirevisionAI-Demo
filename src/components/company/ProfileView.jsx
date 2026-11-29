'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@iconify/react';

const PRESET_AVATARS = [
  { label: 'Royal Blue Avatar', path: '/company-profile/default.svg' },
  { label: 'Sunset Orange Avatar', path: '/company-profile/company-avatar-1.svg' },
  { label: 'Slate Executive Avatar', path: '/company-profile/company-avatar-2.svg' },
];

export default function ProfileView() {
  const initialProfile = {
    name: 'Sarah Jenkins',
    title: 'Talent Acquisition Lead',
    email: 'sarah.jenkins@hirevision.ai',
    phone: '+1 (415) 890-4421',
    company: 'HireVision Enterprise Tech',
    department: 'Global Talent Intelligence',
    timezone: 'Pacific Time (US & Canada) • UTC-08:00',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    role: 'Enterprise Administrator',
    bio: 'Overseeing autonomous AI interviewing and candidate assessment pipelines across global enterprise talent acquisition teams.',
  };

  const [profile, setProfile] = useState(initialProfile);
  const [tempProfile, setTempProfile] = useState(initialProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccessMsg, setUploadSuccessMsg] = useState('');

  const fileInputRef = useRef(null);

  // Handle entering edit mode
  const handleStartEdit = () => {
    setTempProfile({ ...profile });
    setIsEditing(true);
  };

  // Handle canceling edit mode
  const handleCancelEdit = () => {
    setTempProfile({ ...profile });
    setIsEditing(false);
  };

  // Handle saving profile changes
  const handleSave = (e) => {
    e.preventDefault();
    setProfile({ ...tempProfile });
    setIsEditing(false);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  // Handle profile image file upload
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadSuccessMsg('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload-company-avatar', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (res.ok && data.filePath) {
        setProfile((prev) => ({ ...prev, avatar: data.filePath }));
        setTempProfile((prev) => ({ ...prev, avatar: data.filePath }));
        setUploadSuccessMsg(`Saved to public/company-profile/${data.fileName}`);
        setTimeout(() => setUploadSuccessMsg(''), 4000);
      } else {
        // Fallback to local object URL
        const localUrl = URL.createObjectURL(file);
        setProfile((prev) => ({ ...prev, avatar: localUrl }));
        setTempProfile((prev) => ({ ...prev, avatar: localUrl }));
        setUploadSuccessMsg('Avatar updated (preview mode)');
        setTimeout(() => setUploadSuccessMsg(''), 4000);
      }
    } catch (err) {
      console.error('Failed to upload image:', err);
      const localUrl = URL.createObjectURL(file);
      setProfile((prev) => ({ ...prev, avatar: localUrl }));
      setTempProfile((prev) => ({ ...prev, avatar: localUrl }));
      setUploadSuccessMsg('Avatar updated (local preview)');
      setTimeout(() => setUploadSuccessMsg(''), 4000);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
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

      {/* Success Notification Alert */}
      {isSaved && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-fade-in shadow-xs">
          <Icon icon="solar:check-circle-bold" className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>Profile changes have been successfully saved and updated across your enterprise account!</span>
        </div>
      )}

      {/* Image Upload Status Alert */}
      {uploadSuccessMsg && (
        <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <Icon icon="solar:gallery-check-bold" className="w-4 h-4 text-[#1646E5] shrink-0" />
          <span>{uploadSuccessMsg}</span>
        </div>
      )}

      {/* Main Profile Header Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
        
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          
          {/* Avatar Container with Upload Overlay */}
          <div className="relative group">
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-slate-100 shadow-md bg-slate-50">
              <Image
                src={profile.avatar}
                alt={profile.name}
                fill
                sizes="112px"
                className="object-cover"
                priority
              />
            </div>
            
            {/* Upload Button Overlay */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute inset-0 rounded-full bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white cursor-pointer"
              title="Upload new profile image (stored in public/company-profile)"
            >
              <Icon icon={uploading ? 'solar:restart-bold' : 'solar:camera-bold'} className={`w-6 h-6 ${uploading ? 'animate-spin' : ''}`} />
              <span className="text-[10px] font-semibold mt-1">Upload</span>
            </button>

            {/* Hidden File Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />

            {/* Online Indicator Badge */}
            <span className="w-4 h-4 rounded-full bg-emerald-500 border-2 border-white absolute bottom-1 right-1 shadow-xs" />
          </div>

          <div className="space-y-1.5">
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

            {/* Presets and Upload button row */}
            <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Icon icon="solar:upload-track-2-bold" className="w-3.5 h-3.5 text-[#1646E5]" />
                <span>Upload Photo</span>
              </button>

              {/* Avatar Presets (Stored in public/company-profile/) */}
              <div className="flex items-center gap-1 pl-2 border-l border-slate-200">
                <span className="text-[10px] text-slate-400 font-medium mr-1 hidden sm:inline">Presets:</span>
                {PRESET_AVATARS.map((preset) => (
                  <button
                    key={preset.path}
                    type="button"
                    onClick={() => {
                      setProfile((p) => ({ ...p, avatar: preset.path }));
                      setTempProfile((p) => ({ ...p, avatar: preset.path }));
                    }}
                    title={preset.label}
                    className={`w-7 h-7 rounded-full border-2 overflow-hidden transition-transform cursor-pointer ${
                      profile.avatar === preset.path ? 'border-[#1646E5] scale-110' : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <Image
                      src={preset.path}
                      alt={preset.label}
                      width={28}
                      height={28}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            <p className="text-[10px] text-slate-400 italic">
              Images are stored in <span className="font-mono text-slate-500">public/company-profile/</span>
            </p>
          </div>
        </div>

        {/* Edit Profile Action Button / Icon */}
        <div className="shrink-0 flex items-center">
          {!isEditing ? (
            <button
              type="button"
              onClick={handleStartEdit}
              className="px-4 py-2.5 rounded-2xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-semibold shadow-sm transition-all flex items-center gap-2 cursor-pointer group hover:scale-[1.02]"
              aria-label="Edit Profile Details"
            >
              <Icon icon="solar:pen-2-bold" className="w-4 h-4 text-white group-hover:rotate-12 transition-transform" />
              <span>Edit Profile</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Icon icon="solar:check-circle-bold" className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            </div>
          )}
        </div>

      </div>

      {/* Profile Form Details */}
      <form onSubmit={handleSave} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.03)] space-y-6 text-xs">
        
        {/* Section Header with Status Badge */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-blue-50 text-[#1646E5] flex items-center justify-center">
              <Icon icon="solar:user-id-linear" className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Personal & Organizational Details
              </h3>
              <p className="text-[11px] text-slate-400">
                {isEditing ? 'Editing enabled — make your changes below.' : 'View only mode. Click "Edit Profile" above to make changes.'}
              </p>
            </div>
          </div>

          <span className={`px-3 py-1 rounded-full text-[11px] font-bold border flex items-center gap-1.5 ${
            isEditing
              ? 'bg-amber-50 text-amber-700 border-amber-200'
              : 'bg-slate-100 text-slate-600 border-slate-200/80'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${isEditing ? 'bg-amber-500 animate-pulse' : 'bg-slate-400'}`} />
            {isEditing ? 'Editable' : 'Read-Only'}
          </span>
        </div>

        {/* Inputs Grid */}
        <div className="space-y-4">
          
          {/* Row 1: Full Name & Job Title */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Full Name
              </label>
              <input
                type="text"
                disabled={!isEditing}
                value={isEditing ? tempProfile.name : profile.name}
                onChange={(e) => setTempProfile({ ...tempProfile, name: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                  isEditing
                    ? 'border-slate-300 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900'
                    : 'border-slate-200/60 bg-slate-50/70 text-slate-700 cursor-not-allowed'
                }`}
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Job Title
              </label>
              <input
                type="text"
                disabled={!isEditing}
                value={isEditing ? tempProfile.title : profile.title}
                onChange={(e) => setTempProfile({ ...tempProfile, title: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                  isEditing
                    ? 'border-slate-300 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900'
                    : 'border-slate-200/60 bg-slate-50/70 text-slate-700 cursor-not-allowed'
                }`}
              />
            </div>
          </div>

          {/* Row 2: Work Email (Not editable - updated from Settings later) & Direct Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Email Field - Strictly Non-Editable */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-semibold text-slate-700">
                  Work Email Address
                </label>
                <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                  <Icon icon="solar:lock-keyhole-minimalistic-linear" className="w-3 h-3 text-slate-400" />
                  Locked
                </span>
              </div>
              <input
                type="email"
                disabled
                readOnly
                value={profile.email}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/80 bg-slate-100 text-slate-500 cursor-not-allowed text-xs font-medium"
              />
              <p className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1">
                <Icon icon="solar:info-circle-linear" className="w-3 h-3 text-slate-400 shrink-0" />
                <span>Email cannot be edited here. It can be modified from Settings (coming soon).</span>
              </p>
            </div>

            {/* Direct Phone */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Direct Phone Number
              </label>
              <input
                type="tel"
                disabled={!isEditing}
                value={isEditing ? tempProfile.phone : profile.phone}
                onChange={(e) => setTempProfile({ ...tempProfile, phone: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                  isEditing
                    ? 'border-slate-300 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900'
                    : 'border-slate-200/60 bg-slate-50/70 text-slate-700 cursor-not-allowed'
                }`}
              />
            </div>

          </div>

          {/* Row 3: Organization & Department */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Organization / Company
              </label>
              <input
                type="text"
                disabled={!isEditing}
                value={isEditing ? tempProfile.company : profile.company}
                onChange={(e) => setTempProfile({ ...tempProfile, company: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                  isEditing
                    ? 'border-slate-300 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900'
                    : 'border-slate-200/60 bg-slate-50/70 text-slate-700 cursor-not-allowed'
                }`}
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Department
              </label>
              <input
                type="text"
                disabled={!isEditing}
                value={isEditing ? tempProfile.department : profile.department}
                onChange={(e) => setTempProfile({ ...tempProfile, department: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                  isEditing
                    ? 'border-slate-300 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900'
                    : 'border-slate-200/60 bg-slate-50/70 text-slate-700 cursor-not-allowed'
                }`}
              />
            </div>
          </div>

          {/* Row 4: Working Timezone */}
          <div>
            <label className="font-semibold text-slate-700 block mb-1">
              Working Timezone
            </label>
            <input
              type="text"
              disabled={!isEditing}
              value={isEditing ? tempProfile.timezone : profile.timezone}
              onChange={(e) => setTempProfile({ ...tempProfile, timezone: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                isEditing
                  ? 'border-slate-300 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900'
                  : 'border-slate-200/60 bg-slate-50/70 text-slate-700 cursor-not-allowed'
              }`}
            />
          </div>

          {/* Row 5: Role Summary */}
          <div>
            <label className="font-semibold text-slate-700 block mb-1">
              Executive Bio / Talent Responsibilities
            </label>
            <textarea
              rows={3}
              disabled={!isEditing}
              value={isEditing ? tempProfile.bio : profile.bio}
              onChange={(e) => setTempProfile({ ...tempProfile, bio: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors resize-none ${
                isEditing
                  ? 'border-slate-300 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white text-slate-900'
                  : 'border-slate-200/60 bg-slate-50/70 text-slate-700 cursor-not-allowed'
              }`}
            />
          </div>

        </div>

        {/* Footer Actions (Only shown when editing) */}
        {isEditing && (
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleCancelEdit}
              className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white font-semibold text-xs shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Icon icon="solar:diskette-bold" className="w-4 h-4" />
              <span>Save Profile Changes</span>
            </button>
          </div>
        )}

      </form>

    </div>
  );
}
