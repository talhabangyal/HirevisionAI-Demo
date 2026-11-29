'use client';

import { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import { generateCandidateId, formatDateTime } from './candidateUtils';

export default function CandidateModal({ isOpen, onClose, onSave, editingCandidate = null }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [position, setPosition] = useState('AI Developer');
  const [profileImage, setProfileImage] = useState('/candidate-profile/avatar-1.svg');
  const [password, setPassword] = useState('');
  const [autoDisablePeriod, setAutoDisablePeriod] = useState('30 Days');
  const [candidateId, setCandidateId] = useState('');

  const avatarOptions = [
    { label: 'Amber Avatar', path: '/candidate-profile/avatar-1.svg' },
    { label: 'Sky Avatar', path: '/candidate-profile/avatar-2.svg' },
    { label: 'Indigo Avatar', path: '/candidate-profile/default.svg' },
  ];

  // Populate data when editing or create new ID
  useEffect(() => {
    if (editingCandidate) {
      setFirstName(editingCandidate.firstName || '');
      setLastName(editingCandidate.lastName || '');
      setEmail(editingCandidate.email || '');
      setPhone(editingCandidate.phone || '');
      setPosition(editingCandidate.position || 'AI Developer');
      setProfileImage(editingCandidate.profileImage || '/candidate-profile/avatar-1.svg');
      setPassword(editingCandidate.password || 'TemporaryPass99#');
      setAutoDisablePeriod(editingCandidate.autoDisablePeriod || '30 Days');
      setCandidateId(editingCandidate.id || '');
    } else {
      setFirstName('');
      setLastName('');
      setEmail('');
      setPhone('');
      setPosition('AI Developer');
      setProfileImage('/candidate-profile/avatar-1.svg');
      setPassword('CandidatePass' + Math.floor(1000 + Math.random() * 9000) + '!');
      setAutoDisablePeriod('30 Days');
      setCandidateId(generateCandidateId('', '', 'hirevision'));
    }
  }, [editingCandidate, isOpen]);

  // Dynamically recalculate candidate ID when names change in create mode
  const handleNameChange = (first, last) => {
    setFirstName(first);
    setLastName(last);
    if (!editingCandidate) {
      setCandidateId(generateCandidateId(first, last, 'hirevision'));
    }
  };

  const generateNewPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
    let pass = '';
    for (let i = 0; i < 12; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(pass);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !email.trim()) return;

    const candidateData = {
      id: candidateId || generateCandidateId(firstName, lastName, 'hirevision'),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      position,
      profileImage,
      password,
      autoDisablePeriod,
      status: editingCandidate ? editingCandidate.status : 'active',
      createdAt: editingCandidate ? editingCandidate.createdAt : formatDateTime(new Date()),
      createdDate: editingCandidate ? editingCandidate.createdDate : new Date(),
    };

    onSave(candidateData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-xl rounded-3xl bg-white border border-slate-200 shadow-2xl my-8 overflow-hidden text-slate-900">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-[#1646E5]" />
            <h3 className="text-sm font-bold text-slate-900">
              {editingCandidate ? 'Edit Candidate Profile' : 'Add Single Candidate'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <Icon icon="solar:close-circle-linear" className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-4 text-xs">
          
          {/* Generated ID Badge */}
          <div className="bg-[#EEF4FB] rounded-xl p-3 border border-blue-100 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-[#1646E5] uppercase tracking-wider">
                Automated Candidate ID
              </p>
              <p className="font-mono text-xs font-bold text-slate-900 mt-0.5">
                {candidateId}
              </p>
            </div>
            <span className="text-[10px] text-slate-500 font-medium bg-white px-2.5 py-1 rounded-md border border-blue-100">
              company_initials-h-xxxxxx
            </span>
          </div>

          {/* First & Last Name Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">First Name *</label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => handleNameChange(e.target.value, lastName)}
                placeholder="Sarah"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5]"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Last Name *</label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => handleNameChange(firstName, e.target.value)}
                placeholder="Jenkins"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5]"
              />
            </div>
          </div>

          {/* Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sarah.jenkins@company.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5]"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (415) 555-0123"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5]"
              />
            </div>
          </div>

          {/* Position Selection */}
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Interview Position *</label>
            <select
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white font-medium"
            >
              <option value="AI Developer">AI Developer</option>
              <option value="HR">HR</option>
              <option value="ML Engineer">ML Engineer</option>
            </select>
          </div>

          {/* Profile Image (stored in public/candidate-profile) */}
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Profile Image (Stored in public/candidate-profile/)</label>
            <div className="flex items-center gap-4">
              <div className="flex gap-2">
                {avatarOptions.map((opt) => (
                  <button
                    key={opt.path}
                    type="button"
                    onClick={() => setProfileImage(opt.path)}
                    className={`p-1 rounded-xl border-2 transition-all cursor-pointer ${
                      profileImage === opt.path
                        ? 'border-[#1646E5] scale-105 shadow-xs'
                        : 'border-slate-200 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={opt.path} alt={opt.label} className="w-9 h-9 rounded-full object-cover" />
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={profileImage}
                onChange={(e) => setProfileImage(e.target.value)}
                placeholder="/candidate-profile/avatar-1.svg"
                className="flex-1 px-3 py-2 rounded-lg border border-slate-200 font-mono text-[11px] text-slate-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-slate-700">Interview Access Password *</label>
              <button
                type="button"
                onClick={generateNewPassword}
                className="text-[11px] font-semibold text-[#1646E5] hover:underline"
              >
                Generate Random
              </button>
            </div>
            <input
              type="text"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Temporary secure password"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5]"
            />
          </div>

          {/* Auto-Disable Profile Option */}
          <div className="pt-1">
            <label className="font-semibold text-slate-700 block mb-1">
              Auto-Disable Profile After Period (Retention & Security)
            </label>
            <select
              value={autoDisablePeriod}
              onChange={(e) => setAutoDisablePeriod(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1646E5] focus:outline-none focus:ring-1 focus:ring-[#1646E5] bg-white font-medium"
            >
              <option value="Never">Never (Keep Active)</option>
              <option value="24 Hours">24 Hours (Immediate Assessment)</option>
              <option value="7 Days">7 Days</option>
              <option value="14 Days">14 Days</option>
              <option value="30 Days">30 Days</option>
              <option value="90 Days">90 Days</option>
            </select>
            <p className="text-[10px] text-slate-400 mt-1">
              Profiles set to auto-disable will automatically transition to the Archived Profiles tab when expired.
            </p>
          </div>

          {/* Actions */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white font-semibold shadow-sm transition-all cursor-pointer"
            >
              {editingCandidate ? 'Save Changes' : 'Create Candidate Profile'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
