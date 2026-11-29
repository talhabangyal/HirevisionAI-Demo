'use client';

import { useState } from 'react';
import { Icon } from '@iconify/react';
import { generateCandidateId, formatDateTime } from './candidateUtils';

export default function CandidateCsvModal({ isOpen, onClose, onImport }) {
  const [csvText, setCsvText] = useState('');
  const [error, setError] = useState('');
  const [parsedCandidates, setParsedCandidates] = useState([]);

  if (!isOpen) return null;

  const sampleCsv = `FirstName,LastName,Email,Phone,Position,AutoDisable
Liam,Smith,liam.smith@company.com,+14155550190,AI Developer,30 Days
Noah,Taylor,noah.taylor@techlab.io,+14155550191,ML Engineer,14 Days
Emma,Watson,emma.watson@talentgroup.org,+14155550192,HR,Never`;

  const handleDownloadSample = () => {
    const blob = new Blob([sampleCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'hirevision-candidate-template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const parseCsvContent = (content) => {
    setError('');
    const lines = content.trim().split('\n').filter(Boolean);
    if (lines.length < 2) {
      setError('CSV must contain a header and at least one candidate row.');
      return;
    }

    const results = [];
    // Skip header line
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map((p) => p.trim());
      if (parts.length >= 3) {
        const [firstName, lastName, email, phone, pos, autoDisable] = parts;
        if (firstName && lastName && email) {
          results.push({
            id: generateCandidateId(firstName, lastName, 'hirevision'),
            firstName,
            lastName,
            email,
            phone: phone || '',
            position: ['AI Developer', 'HR', 'ML Engineer'].includes(pos) ? pos : 'AI Developer',
            profileImage: `/candidate-profile/avatar-${(i % 2) + 1}.svg`,
            password: 'AutoPass' + Math.floor(1000 + Math.random() * 9000) + '!',
            autoDisablePeriod: autoDisable || '30 Days',
            status: 'active',
            createdAt: formatDateTime(new Date()),
            createdDate: new Date(),
          });
        }
      }
    }

    if (results.length === 0) {
      setError('Could not parse any valid candidates. Please check formatting.');
    } else {
      setParsedCandidates(results);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target.result;
      setCsvText(content);
      parseCsvContent(content);
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (parsedCandidates.length > 0) {
      onImport(parsedCandidates);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-xl rounded-3xl bg-white border border-slate-200 shadow-2xl my-8 overflow-hidden text-slate-900">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-[#1646E5]" />
            <h3 className="text-sm font-bold text-slate-900">
              Upload Candidates via CSV
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <Icon icon="solar:close-circle-linear" className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-7 space-y-5 text-xs">
          
          {/* Instructions & Template Download */}
          <div className="bg-[#EEF4FB] rounded-2xl p-4 border border-blue-100 flex items-center justify-between gap-4">
            <div>
              <p className="font-bold text-slate-900">
                CSV Format Requirements
              </p>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Headers: <code className="bg-white px-1 py-0.5 rounded text-blue-700 font-mono">FirstName,LastName,Email,Phone,Position,AutoDisable</code>
              </p>
            </div>
            <button
              onClick={handleDownloadSample}
              className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-blue-200 text-[#1646E5] font-semibold text-xs flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <Icon icon="solar:download-linear" className="w-4 h-4" />
              <span>Sample CSV</span>
            </button>
          </div>

          {/* File Dropzone */}
          <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:border-[#1646E5] transition-colors bg-slate-50/50">
            <Icon icon="solar:upload-track-2-bold" className="w-8 h-8 text-[#1646E5] mx-auto mb-2" />
            <p className="font-bold text-slate-800">
              Drag & Drop your CSV file here, or{' '}
              <label className="text-[#1646E5] hover:underline cursor-pointer">
                Browse Files
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              Supports standard comma-separated values (.csv)
            </p>
          </div>

          {/* Error notice */}
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 font-medium">
              {error}
            </div>
          )}

          {/* Parsed Preview */}
          {parsedCandidates.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-slate-700 font-bold">
                <span>Parsed Candidates ({parsedCandidates.length})</span>
                <span className="text-[10px] text-emerald-600 font-medium">Ready to import</span>
              </div>
              <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100">
                {parsedCandidates.map((c, i) => (
                  <div key={i} className="px-3 py-2 flex items-center justify-between text-[11px]">
                    <div>
                      <span className="font-bold text-slate-900">{c.firstName} {c.lastName}</span>
                      <span className="text-slate-400 ml-2 font-mono text-[10px]">{c.id}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-50 text-blue-700">
                      {c.position}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmImport}
              disabled={parsedCandidates.length === 0}
              className="px-6 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] disabled:bg-slate-300 text-white font-semibold shadow-sm transition-all cursor-pointer"
            >
              Import {parsedCandidates.length > 0 ? `(${parsedCandidates.length})` : ''} Candidates
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
