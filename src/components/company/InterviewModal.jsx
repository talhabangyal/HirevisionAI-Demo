'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import {
  INTERVIEW_POSITIONS,
  INTERVIEW_COMPLEXITIES,
  INTERVIEW_DURATIONS,
  HIREVISION_PRODUCTS,
} from './interviewUtils';
import { apiFetch } from '@/components/common/apiFetch';
import { SkeletonBlock } from '@/components/common/Skeletons';

function InterviewFormDialog({ editingInterview, onClose, onSave }) {
  const isEditing = Boolean(editingInterview);
  const [candidates, setCandidates] = useState([]);
  const [loadingCandidates, setLoadingCandidates] = useState(!isEditing);

  const [interviewName, setInterviewName] = useState(
    editingInterview?.name || 'AI Developer Autonomous Screening'
  );
  const [position, setPosition] = useState(editingInterview?.position || 'AI Developer');
  const [complexity, setComplexity] = useState(editingInterview?.complexity || 'Medium');
  const [date, setDate] = useState(
    () => editingInterview?.date || new Date().toISOString().split('T')[0]
  );
  const [time, setTime] = useState(editingInterview?.time || '10:00');
  const [duration, setDuration] = useState(editingInterview?.duration || 20);
  const [autoDisableAfterTest, setAutoDisableAfterTest] = useState(
    editingInterview ? Boolean(editingInterview.autoDisableAfterTest) : true
  );
  const [requireDesktopApp, setRequireDesktopApp] = useState(
    editingInterview ? Boolean(editingInterview.requireDesktopApp) : false
  );
  const [selectedProducts, setSelectedProducts] = useState(
    editingInterview?.products?.length
      ? editingInterview.products
      : ['H-VOICE', 'H-SCREEN', 'H-SHIELD', 'H-ROUTE']
  );
  const [selectedCandidateIds, setSelectedCandidateIds] = useState(
    editingInterview?.candidate?.id ? [editingInterview.candidate.id] : []
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isEditing) return undefined;
    let active = true;
    apiFetch('/api/company/candidates').then((res) => {
      if (!active) return;
      const list = (res.ok ? res.data?.candidates || [] : []).filter(
        (c) => c.status === 'active'
      );
      setCandidates(list);
      const matching = list.filter((c) => c.position === 'AI Developer');
      setSelectedCandidateIds(matching.map((c) => c.id));
      setLoadingCandidates(false);
    });
    return () => {
      active = false;
    };
  }, [isEditing]);

  const matchingCandidates = candidates.filter((c) => c.position === position);

  const handlePositionChange = (newPos) => {
    setPosition(newPos);
    if (!isEditing) {
      const matching = candidates.filter((c) => c.position === newPos);
      setSelectedCandidateIds(matching.map((c) => c.id));
      setInterviewName(`${newPos} Autonomous Screening`);
    }
  };

  const handleToggleCandidate = (id) => {
    setSelectedCandidateIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAllCandidates = () => {
    if (selectedCandidateIds.length === matchingCandidates.length) {
      setSelectedCandidateIds([]);
    } else {
      setSelectedCandidateIds(matchingCandidates.map((c) => c.id));
    }
  };

  const isAllProductsSelected = selectedProducts.length === HIREVISION_PRODUCTS.length;

  const handleToggleAllProducts = () => {
    if (isAllProductsSelected) {
      setSelectedProducts(['H-VOICE']);
    } else {
      setSelectedProducts(HIREVISION_PRODUCTS.map((p) => p.id));
    }
  };

  const handleToggleProduct = (prodId) => {
    setSelectedProducts((prev) => {
      if (prev.includes(prodId)) {
        if (prev.length === 1) return prev;
        return prev.filter((p) => p !== prodId);
      }
      return [...prev, prodId];
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!interviewName.trim() || (!isEditing && selectedCandidateIds.length === 0)) return;

    setSubmitting(true);
    await onSave({
      name: interviewName.trim(),
      position,
      complexity,
      date,
      time,
      duration: Number(duration),
      ...(!isEditing ? { candidateIds: selectedCandidateIds } : {}),
      products: selectedProducts,
      autoDisableAfterTest,
      requireDesktopApp,
    });
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-100 my-8 overflow-hidden">
        <div className="px-6 sm:px-8 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-blue-50/70 via-white to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#1646E5] text-white flex items-center justify-center shadow-md">
              <Icon icon="solar:videocamera-record-bold" className="w-5 h-5 text-[#FF5412]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900">
                {isEditing ? 'Edit AI Interview' : 'Create & Schedule AI Interview'}
              </h2>
              <p className="text-xs text-slate-500">
                {isEditing
                  ? 'Update session title, post, schedule, complexity, duration, and products.'
                  : 'Select post, eligible candidates, complexity, duration, and products from your portal.'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center cursor-pointer"
          >
            <Icon icon="solar:close-circle-bold" className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6 max-h-[78vh] overflow-y-auto">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">
                Interview Name <span className="text-[#FF5412]">*</span>
              </label>
              <input
                type="text"
                required
                value={interviewName}
                onChange={(e) => setInterviewName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-[#1646E5]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  Select Post <span className="text-[#FF5412]">*</span>
                </label>
                <select
                  value={position}
                  onChange={(e) => handlePositionChange(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 font-semibold bg-white cursor-pointer"
                >
                  {INTERVIEW_POSITIONS.map((pos) => (
                    <option key={pos} value={pos}>
                      {pos}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  Complexity <span className="text-[#FF5412]">*</span>
                </label>
                <select
                  value={complexity}
                  onChange={(e) => setComplexity(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 font-semibold bg-white cursor-pointer"
                >
                  {INTERVIEW_COMPLEXITIES.map((c) => (
                    <option key={c.level} value={c.level}>
                      {c.level}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Matching Candidates (Create) or Assigned Candidate (Edit) */}
          {isEditing ? (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Image
                  src={editingInterview.candidate?.profileImage || '/candidate-profile/default.svg'}
                  alt={editingInterview.candidate?.firstName || 'Candidate'}
                  width={36}
                  height={36}
                  className="w-9 h-9 rounded-full object-cover border border-slate-200"
                />
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    {editingInterview.candidate?.firstName} {editingInterview.candidate?.lastName}
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono">
                    {editingInterview.candidate?.candidateCode} • {editingInterview.interviewCode}
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-blue-50 text-[#1646E5] border border-blue-200 uppercase">
                {editingInterview.status}
              </span>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
              <span className="text-xs font-bold text-slate-900">
                Candidates for {position} ({selectedCandidateIds.length}/{matchingCandidates.length})
              </span>
              {matchingCandidates.length > 0 && (
                <button
                  type="button"
                  onClick={handleToggleSelectAllCandidates}
                  className="text-xs font-bold text-[#1646E5] hover:underline cursor-pointer"
                >
                  {selectedCandidateIds.length === matchingCandidates.length
                    ? 'Deselect All'
                    : 'Check All'}
                </button>
              )}
            </div>

            {loadingCandidates ? (
              <div className="space-y-2 py-2">
                {[0, 1, 2].map((idx) => (
                  <SkeletonBlock key={idx} className="h-12 w-full rounded-xl" />
                ))}
              </div>
            ) : matchingCandidates.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                No active candidates found for &quot;{position}&quot;. Add candidates in the Candidates page first.
              </p>
            ) : (
              <div className="max-h-44 overflow-y-auto space-y-1.5">
                {matchingCandidates.map((cand) => {
                  const checked = selectedCandidateIds.includes(cand.id);
                  return (
                    <div
                      key={cand.id}
                      onClick={() => handleToggleCandidate(cand.id)}
                      className={`p-2.5 rounded-xl flex items-center justify-between cursor-pointer ${
                        checked ? 'bg-blue-50/70 border border-blue-200' : 'bg-white border border-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleCandidate(cand.id)}
                          className="rounded text-[#1646E5]"
                        />
                        <Image
                          src={cand.profileImage || '/candidate-profile/default.svg'}
                          alt={cand.firstName}
                          width={32}
                          height={32}
                          className="w-8 h-8 rounded-full object-cover border border-slate-200"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900">
                            {cand.firstName} {cand.lastName}
                          </p>
                          <p className="text-[10px] text-slate-400 font-mono">
                            {cand.candidateCode} • {cand.email}
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
                        Pending
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
            </div>
          )}

          {/* Date, Time & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">Date *</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">Time *</label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">Duration *</label>
              <div className="grid grid-cols-4 gap-1.5">
                {INTERVIEW_DURATIONS.map((dur) => (
                  <button
                    key={dur}
                    type="button"
                    onClick={() => setDuration(dur)}
                    className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      duration === dur
                        ? 'bg-[#1646E5] text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {dur}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Toggles: Auto-Disable & Desktop App */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5 cursor-pointer text-xs">
              <input
                type="checkbox"
                checked={autoDisableAfterTest}
                onChange={(e) => setAutoDisableAfterTest(e.target.checked)}
                className="mt-0.5 rounded text-[#1646E5]"
              />
              <div>
                <span className="font-bold text-slate-900 block">Disable Profile After Test</span>
                <span className="text-[11px] text-slate-500">
                  Auto-disable candidate profile on test completion.
                </span>
              </div>
            </label>

            <label className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5 cursor-pointer text-xs">
              <input
                type="checkbox"
                checked={requireDesktopApp}
                onChange={(e) => setRequireDesktopApp(e.target.checked)}
                className="mt-0.5 rounded text-[#1646E5]"
              />
              <div>
                <span className="font-bold text-slate-900 block">Require C++ Desktop Lockdown App</span>
                <span className="text-[11px] text-slate-500">
                  Enforce native Windows/macOS/Linux kiosk app.
                </span>
              </div>
            </label>
          </div>

          {/* Products Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">
                Select Products (Single or All)
              </span>
              <button
                type="button"
                onClick={handleToggleAllProducts}
                className="text-xs font-bold text-[#1646E5] hover:underline cursor-pointer"
              >
                {isAllProductsSelected ? 'All Products Selected ✓' : 'Select All Products'}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {HIREVISION_PRODUCTS.map((prod) => {
                const isSelected = selectedProducts.includes(prod.id);
                return (
                  <div
                    key={prod.id}
                    onClick={() => handleToggleProduct(prod.id)}
                    className={`p-3.5 rounded-2xl border cursor-pointer flex items-start gap-3 ${
                      isSelected
                        ? 'border-[#1646E5] bg-blue-50/50'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleProduct(prod.id)}
                      className="mt-1 rounded text-[#1646E5]"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <Icon icon={prod.icon} className={`w-4 h-4 ${prod.color}`} />
                        <span className="text-xs font-bold text-slate-900">{prod.name}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5">{prod.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={(!isEditing && selectedCandidateIds.length === 0) || submitting}
              className="px-6 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] disabled:opacity-40 text-white text-xs font-bold shadow-md cursor-pointer"
            >
              {submitting
                ? isEditing
                  ? 'Saving Changes...'
                  : 'Creating Interviews...'
                : isEditing
                ? 'Save Changes'
                : `Create Interview (${selectedCandidateIds.length})`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function InterviewModal({ isOpen, editingInterview, onClose, onSave }) {
  if (!isOpen) return null;
  return (
    <InterviewFormDialog
      key={editingInterview ? `edit-${editingInterview.id}` : 'interview-create-modal'}
      editingInterview={editingInterview}
      onClose={onClose}
      onSave={onSave}
    />
  );
}
