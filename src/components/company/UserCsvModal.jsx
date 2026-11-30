'use client';

import { useState } from 'react';
import { Icon } from '@iconify/react';
import {
  generateEmployeeId,
  formatDateTime,
  EMPLOYEE_ROLES,
  EMPLOYEE_DEPARTMENTS,
  TOTAL_SUBSCRIPTION_SEATS,
} from './userUtils';

export default function UserCsvModal({ isOpen, activeSeatsCount = 14, onClose, onImport }) {
  const [csvText, setCsvText] = useState('');
  const [error, setError] = useState('');
  const [parsedEmployees, setParsedEmployees] = useState([]);

  if (!isOpen) return null;

  const sampleCsv = `FirstName,LastName,Email,Phone,Role,Department
Marcus,Vance,marcus.vance@hirevision.ai,+14155550210,Lead Technical Interviewer,Engineering & AI
Chloe,Bennett,chloe.bennett@hirevision.ai,+14155550211,AI Ethics & Proctoring Reviewer,Compliance & Integrity
Zack,Harrington,zack.harrington@hirevision.ai,+14155550212,Senior Talent Partner & Scorecard Certifier,Technical Talent Acquisition`;

  const handleDownloadSample = () => {
    const blob = new Blob([sampleCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'hirevision-employee-reviewers-template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const parseCsvContent = (content) => {
    setError('');
    const lines = content.trim().split('\n').filter(Boolean);
    if (lines.length < 2) {
      setError('CSV must contain a header and at least one employee reviewer row.');
      return;
    }

    const results = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map((p) => p.trim());
      if (parts.length >= 3) {
        const [firstName, lastName, email, phone, role, dept] = parts;
        if (firstName && lastName && email) {
          results.push({
            id: generateEmployeeId(firstName, lastName),
            firstName,
            lastName,
            email,
            phone: phone || '+1 (415) 555-0100',
            role: EMPLOYEE_ROLES.includes(role) ? role : 'Lead Technical Interviewer',
            department: EMPLOYEE_DEPARTMENTS.includes(dept) ? dept : 'Engineering & AI',
            profileImage: `/company-profile/company-avatar-${(i % 2) + 1}.svg`,
            flagsAssisted: 0,
            verifiedInterviews: 0,
            canResolveFlags: true,
            canCertifyScorecards: true,
            autoDisablePeriod: 'Never',
            status: 'active',
            createdAt: formatDateTime(new Date()),
          });
        }
      }
    }

    if (results.length === 0) {
      setError('Could not parse any valid rows. Please check format: FirstName,LastName,Email,Phone,Role,Department');
      return;
    }

    const availableSeats = TOTAL_SUBSCRIPTION_SEATS - activeSeatsCount;
    if (results.length > availableSeats) {
      setError(`Importing ${results.length} employees exceeds your ${availableSeats} available subscription seats. Please upgrade seats on the Subscription page or import fewer employees.`);
      return;
    }

    setParsedEmployees(results);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        setCsvText(content);
        parseCsvContent(content);
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (parsedEmployees.length === 0) return;
    onImport(parsedEmployees);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 my-8 overflow-hidden animate-scale-up">
        
        {/* Header */}
        <div className="px-6 sm:px-8 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-blue-50/60 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#1646E5] text-white flex items-center justify-center shadow-md">
              <Icon icon="solar:file-text-bold" className="w-5 h-5 text-[#FF5412]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900">
                Batch Invite Verification Employees
              </h2>
              <p className="text-xs text-slate-500">
                Upload CSV to onboard multiple interview reviewers and verifiers.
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

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-5">
          
          {/* Download sample template */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-800">CSV Template</p>
              <p className="text-[11px] text-slate-500">Download the required columns and format</p>
            </div>
            <button
              onClick={handleDownloadSample}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-[#1646E5] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Icon icon="solar:download-minimalistic-bold" className="w-4 h-4" />
              <span>Download Template</span>
            </button>
          </div>

          {/* Drag & drop / file input */}
          <div className="border-2 border-dashed border-slate-200 hover:border-[#1646E5] rounded-2xl p-6 text-center transition-colors cursor-pointer relative bg-slate-50/50">
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileUpload}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 text-[#1646E5] flex items-center justify-center mb-2">
                <Icon icon="solar:upload-track-2-bold" className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-slate-800">Click to upload CSV or drag and drop</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Supports .csv files</p>
            </div>
          </div>

          {/* Or Paste CSV Text */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Or Paste CSV Data Directly
            </label>
            <textarea
              rows={4}
              value={csvText}
              onChange={(e) => {
                setCsvText(e.target.value);
                if (e.target.value.trim()) {
                  parseCsvContent(e.target.value);
                } else {
                  setParsedEmployees([]);
                  setError('');
                }
              }}
              placeholder={`FirstName,LastName,Email,Phone,Role,Department\nMarcus,Vance,marcus@hirevision.ai,+14155550210,Lead Technical Interviewer,Engineering & AI`}
              className="w-full p-3 rounded-xl border border-slate-200 text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1646E5]"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <Icon icon="solar:danger-circle-bold" className="w-4 h-4 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Preview Parsed Count */}
          {parsedEmployees.length > 0 && !error && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between">
              <span className="font-semibold">
                Successfully parsed {parsedEmployees.length} reviewer employee{parsedEmployees.length > 1 ? 's' : ''}.
              </span>
              <span className="font-mono font-bold text-[11px]">Ready to allocate seats</span>
            </div>
          )}

          {/* Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={parsedEmployees.length === 0 || !!error}
              onClick={handleConfirmImport}
              className="px-6 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] disabled:opacity-50 text-white text-xs font-bold shadow-md cursor-pointer transition-all active:scale-95"
            >
              Import {parsedEmployees.length > 0 ? `(${parsedEmployees.length}) Reviewers` : ''}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
