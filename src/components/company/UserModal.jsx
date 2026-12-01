'use client';

import { useState } from 'react';
import { Icon } from '@iconify/react';
import {
  generateEmployeeId,
  formatDateTime,
  EMPLOYEE_ROLES,
  EMPLOYEE_DEPARTMENTS,
} from './userUtils';

const AVATAR_OPTIONS = [
  { label: 'Admin Blue', path: '/company-profile/company-avatar-1.svg' },
  { label: 'Tech Indigo', path: '/company-profile/company-avatar-2.svg' },
  { label: 'Default Lead', path: '/company-profile/default.svg' },
];

function UserFormDialog({ editingEmployee, activeSeatsCount, maxSeats = 25, onClose, onSave }) {
  const [firstName, setFirstName] = useState(editingEmployee ? editingEmployee.firstName : '');
  const [lastName, setLastName] = useState(editingEmployee ? editingEmployee.lastName : '');
  const [email, setEmail] = useState(editingEmployee ? editingEmployee.email : '');
  const [phone, setPhone] = useState(editingEmployee ? editingEmployee.phone : '');
  const [role, setRole] = useState(
    editingEmployee ? editingEmployee.role : EMPLOYEE_ROLES[0]
  );
  const [department, setDepartment] = useState(
    editingEmployee ? editingEmployee.department : EMPLOYEE_DEPARTMENTS[0]
  );
  const [profileImage, setProfileImage] = useState(
    editingEmployee ? editingEmployee.profileImage : '/company-profile/company-avatar-1.svg'
  );
  const [password, setPassword] = useState(
    editingEmployee
      ? '••••••••••••'
      : `TeamReviewer${Math.floor(1000 + Math.random() * 9000)}#`
  );
  const [autoDisablePeriod, setAutoDisablePeriod] = useState(
    editingEmployee ? editingEmployee.autoDisablePeriod : 'Never'
  );
  const [employeeId, setEmployeeId] = useState(
    editingEmployee ? editingEmployee.id : generateEmployeeId('', '')
  );
  const [canResolveFlags, setCanResolveFlags] = useState(
    editingEmployee ? editingEmployee.canResolveFlags : true
  );
  const [canCertifyScorecards, setCanCertifyScorecards] = useState(
    editingEmployee ? editingEmployee.canCertifyScorecards : true
  );

  const handleNameChange = (first, last) => {
    setFirstName(first);
    setLastName(last);
    if (!editingEmployee) {
      setEmployeeId(generateEmployeeId(first, last));
      if (first && last && !email) {
        setEmail(`${first.toLowerCase()}.${last.toLowerCase()}@hirevision.ai`);
      }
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

    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      alert('Please fill in required fields: First Name, Last Name, and Corporate Email.');
      return;
    }

    const employeeData = {
      id: employeeId,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim() || '+1 (415) 555-0100',
      role,
      department,
      profileImage,
      autoDisablePeriod,
      canResolveFlags,
      canCertifyScorecards,
      flagsAssisted: editingEmployee ? editingEmployee.flagsAssisted : 0,
      verifiedInterviews: editingEmployee ? editingEmployee.verifiedInterviews : 0,
      createdAt: editingEmployee ? editingEmployee.createdAt : formatDateTime(new Date()),
      status: editingEmployee ? editingEmployee.status : 'active',
    };

    onSave(employeeData);
  };

  const remainingSeats = Math.max(0, maxSeats - activeSeatsCount);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 my-8 overflow-hidden animate-scale-up">
        
        {/* Header */}
        <div className="px-6 sm:px-8 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-blue-50/60 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#1646E5] text-white flex items-center justify-center shadow-md">
              <Icon icon="solar:user-hand-up-bold" className="w-5 h-5 text-[#FF5412]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900">
                {editingEmployee ? 'Edit Reviewer Employee' : 'Add Interview Reviewer & Verifier'}
              </h2>
              <p className="text-xs text-slate-500">
                Assign authorized personnel to assist with AI model flags and certify candidate interviews.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Icon icon="solar:close-circle-bold" className="w-5 h-5" />
          </button>
        </div>

        {/* Subscription Seats Consumption Notice */}
        {!editingEmployee && (
          <div className="mx-6 sm:mx-8 mt-4 p-3 rounded-2xl bg-blue-50/70 border border-blue-200/80 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Icon icon="solar:card-recive-bold" className="w-4 h-4 text-[#1646E5] shrink-0" />
              <span className="text-slate-700">
                Talent Team Admin Seats: <strong className="text-slate-900 font-bold">{activeSeatsCount}</strong> of <strong>{maxSeats}</strong> used
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
              {remainingSeats} seats available
            </span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
          
          {/* Row 1: First & Last Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                First Name <span className="text-[#FF5412]">*</span>
              </label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => handleNameChange(e.target.value, lastName)}
                placeholder="e.g. David"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1646E5] focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Last Name <span className="text-[#FF5412]">*</span>
              </label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => handleNameChange(firstName, e.target.value)}
                placeholder="e.g. Mitchell"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1646E5] focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Row 2: Auto-Generated Employee ID */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Assigned Employee ID (Auto-Generated)
              </span>
              <p className="font-mono text-sm font-black text-[#1646E5] tracking-tight">
                {employeeId}
              </p>
            </div>
            {!editingEmployee && (
              <button
                type="button"
                onClick={() => setEmployeeId(generateEmployeeId(firstName, lastName))}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#1646E5] text-[11px] font-bold transition-colors cursor-pointer self-start sm:self-auto flex items-center gap-1.5"
              >
                <Icon icon="solar:restart-bold" className="w-3.5 h-3.5" />
                <span>Regenerate ID</span>
              </button>
            )}
          </div>

          {/* Row 3: Corporate Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Corporate Email <span className="text-[#FF5412]">*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@hirevision.ai"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1646E5] focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Direct Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (415) 555-0100"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1646E5] focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Row 4: Role & Department */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Verification Role <span className="text-[#FF5412]">*</span>
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#1646E5] focus:border-transparent transition-all cursor-pointer"
              >
                {EMPLOYEE_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Department Focus <span className="text-[#FF5412]">*</span>
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#1646E5] focus:border-transparent transition-all cursor-pointer"
              >
                {EMPLOYEE_DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 5: AI Verification Permissions & Flag Assistance */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <p className="text-xs font-bold text-slate-900">
              Assigned AI Verification Responsibilities
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer hover:border-blue-200 transition-colors">
                <input
                  type="checkbox"
                  checked={canResolveFlags}
                  onChange={(e) => setCanResolveFlags(e.target.checked)}
                  className="rounded text-[#1646E5] focus:ring-[#1646E5] mt-0.5"
                />
                <div>
                  <span className="font-bold text-slate-800">Assist AI Model Flags</span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Authorized to review and resolve proctoring, audio, and confidence anomalies flagged by H-Shield.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer hover:border-blue-200 transition-colors">
                <input
                  type="checkbox"
                  checked={canCertifyScorecards}
                  onChange={(e) => setCanCertifyScorecards(e.target.checked)}
                  className="rounded text-[#1646E5] focus:ring-[#1646E5] mt-0.5"
                />
                <div>
                  <span className="font-bold text-slate-800">Certify Interview Scorecards</span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Authorized to approve final candidate rubric scores before automated ATS synchronization.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Row 6: Profile Avatar & Auto-Disable Retention */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Profile Avatar
              </label>
              <div className="flex items-center gap-3">
                {AVATAR_OPTIONS.map((av) => (
                  <button
                    key={av.path}
                    type="button"
                    onClick={() => setProfileImage(av.path)}
                    className={`p-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                      profileImage === av.path
                        ? 'border-[#1646E5] bg-blue-50 text-[#1646E5] shadow-xs'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <span className="w-3 h-3 rounded-full bg-[#1646E5]" />
                    <span>{av.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Auto-Disable Seat After Retention
              </label>
              <select
                value={autoDisablePeriod}
                onChange={(e) => setAutoDisablePeriod(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#1646E5] focus:border-transparent transition-all cursor-pointer"
              >
                <option value="Never">Never (Permanent Employee)</option>
                <option value="30 Days">30 Days (Contract Reviewer)</option>
                <option value="60 Days">60 Days (Seasonal Project)</option>
                <option value="90 Days">90 Days (Quarterly Auditor)</option>
                <option value="1 Year">1 Year</option>
              </select>
            </div>
          </div>

          {/* Row 7: Temporary Password */}
          {!editingEmployee && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Initial Access Password
                </label>
                <button
                  type="button"
                  onClick={generateNewPassword}
                  className="text-[11px] font-bold text-[#1646E5] hover:underline cursor-pointer"
                >
                  Generate New
                </button>
              </div>
              <input
                type="text"
                readOnly
                value={password}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-mono bg-slate-50 text-slate-800"
              />
            </div>
          )}

          {/* Form Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-bold shadow-md cursor-pointer transition-all active:scale-95"
            >
              {editingEmployee ? 'Save Changes' : 'Add Employee & Allocate Seat'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}

export default function UserModal({
  isOpen,
  editingEmployee,
  activeSeatsCount = 0,
  maxSeats = 25,
  onClose,
  onSave,
}) {
  if (!isOpen) return null;

  return (
    <UserFormDialog
      key={editingEmployee ? editingEmployee.id : 'new-employee'}
      editingEmployee={editingEmployee}
      activeSeatsCount={activeSeatsCount}
      maxSeats={maxSeats}
      onClose={onClose}
      onSave={onSave}
    />
  );
}
