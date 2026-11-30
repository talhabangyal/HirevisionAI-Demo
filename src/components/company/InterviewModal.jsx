'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import {
  generateInterviewId,
  INTERVIEW_POSITIONS,
  INTERVIEW_COMPLEXITIES,
  INTERVIEW_DURATIONS,
  HIREVISION_PRODUCTS,
} from './interviewUtils';
import { getStoredCandidates, updateCandidatesAutoDisableAfterTest } from './candidateUtils';

function InterviewFormDialog({ onClose, onSave, existingInterviews = [] }) {
  const [candidates] = useState(() => getStoredCandidates());

  const [interviewName, setInterviewName] = useState('Autonomous AI Technical Voice & Video Screening');
  const [position, setPosition] = useState('AI Developer');
  const [complexity, setComplexity] = useState('Medium');
  const [date, setDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [time, setTime] = useState('10:00');
  const [duration, setDuration] = useState(20);
  const [autoDisableAfterTest, setAutoDisableAfterTest] = useState(true);

  // Products selection
  const [selectedProducts, setSelectedProducts] = useState([
    'H-VOICE',
    'H-SCREEN',
    'H-SHIELD',
    'H-ROUTE',
  ]);

  // Candidates for selected position whose interview is not already done/running
  const matchingCandidates = candidates.filter(
    (c) => c.status === 'active' && c.position === position
  );

  // By default, select all matching candidates
  const [selectedCandidateIds, setSelectedCandidateIds] = useState(() =>
    matchingCandidates.map((c) => c.id)
  );

  // Handle position change -> reset selected candidates to those matching the new post
  const handlePositionChange = (newPos) => {
    setPosition(newPos);
    const newMatching = candidates.filter(
      (c) => c.status === 'active' && c.position === newPos
    );
    setSelectedCandidateIds(newMatching.map((c) => c.id));
    setInterviewName(`${newPos} Autonomous AI Technical Screening`);
  };

  // Toggle single candidate selection
  const handleToggleCandidate = (id) => {
    setSelectedCandidateIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Select/Deselect All candidates
  const handleToggleSelectAllCandidates = () => {
    if (selectedCandidateIds.length === matchingCandidates.length) {
      setSelectedCandidateIds([]);
    } else {
      setSelectedCandidateIds(matchingCandidates.map((c) => c.id));
    }
  };

  // Toggle All Products
  const isAllProductsSelected =
    selectedProducts.length === HIREVISION_PRODUCTS.length;

  const handleToggleAllProducts = () => {
    if (isAllProductsSelected) {
      // Keep at least H-VOICE as primary
      setSelectedProducts(['H-VOICE']);
    } else {
      setSelectedProducts(HIREVISION_PRODUCTS.map((p) => p.id));
    }
  };

  const handleToggleProduct = (prodId) => {
    setSelectedProducts((prev) => {
      if (prev.includes(prodId)) {
        if (prev.length === 1) return prev; // Keep at least one
        return prev.filter((p) => p !== prodId);
      } else {
        return [...prev, prodId];
      }
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!interviewName.trim()) {
      alert('Please enter an interview title / name.');
      return;
    }

    if (selectedCandidateIds.length === 0) {
      alert('Please select at least one candidate for this interview session.');
      return;
    }

    if (selectedProducts.length === 0) {
      alert('Please select at least one HireVision AI product module.');
      return;
    }

    // Format human-readable date & time
    const [year, month, day] = date.split('-');
    const formattedDate = new Date(year, month - 1, day).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    // Create interview objects for each selected candidate
    const chosenCandidates = matchingCandidates.filter((c) =>
      selectedCandidateIds.includes(c.id)
    );

    const newInterviews = chosenCandidates.map((cand) => ({
      id: generateInterviewId(position),
      name: interviewName.trim(),
      position,
      complexity,
      date: formattedDate,
      time,
      duration: Number(duration),
      status: 'pending', // Starts as pending / scheduled
      liveElapsed: null,
      candidate: {
        id: cand.id,
        firstName: cand.firstName,
        lastName: cand.lastName,
        email: cand.email,
        position: cand.position,
        profileImage: cand.profileImage || '/candidate-profile/avatar-1.svg',
      },
      products: selectedProducts,
      autoDisableAfterTest,
      proctoringSummary: 'Scheduled • Autonomous AI Invitation Dispatched',
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }) + ' • Just now',
    }));

    // If auto-disable profile after test is selected, update candidate profiles in localStorage
    if (autoDisableAfterTest) {
      updateCandidatesAutoDisableAfterTest(selectedCandidateIds);
    }

    onSave(newInterviews);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-100 my-8 overflow-hidden animate-scale-up">
        
        {/* Modal Header */}
        <div className="px-6 sm:px-8 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-blue-50/70 via-white to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#1646E5] text-white flex items-center justify-center shadow-md">
              <Icon icon="solar:videocamera-record-bold" className="w-5 h-5 text-[#FF5412]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900">
                Create & Schedule AI Interview
              </h2>
              <p className="text-xs text-slate-500">
                Configure position post, select candidates, set complexity, duration, and AI product modules.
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6 max-h-[78vh] overflow-y-auto">
          
          {/* Section 1: Interview Title & Post Selection */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">
                Interview Title / Session Name <span className="text-[#FF5412]">*</span>
              </label>
              <input
                type="text"
                required
                value={interviewName}
                onChange={(e) => setInterviewName(e.target.value)}
                placeholder="e.g. AI Developer Technical Voice Screening - Round 1"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-[#1646E5] focus:border-transparent transition-all"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  Select Post / Job Position <span className="text-[#FF5412]">*</span>
                </label>
                <select
                  value={position}
                  onChange={(e) => handlePositionChange(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#1646E5] cursor-pointer"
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
                  Interview Complexity Level <span className="text-[#FF5412]">*</span>
                </label>
                <select
                  value={complexity}
                  onChange={(e) => setComplexity(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#1646E5] cursor-pointer"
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

          {/* Section 2: Dynamic Candidates of that Post */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
              <div className="flex items-center gap-2">
                <Icon icon="solar:users-group-rounded-bold" className="w-4 h-4 text-[#1646E5]" />
                <span className="text-xs font-bold text-slate-900">
                  Select Candidates for Post: <span className="text-[#1646E5]">{position}</span>
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-[#1646E5]">
                  {selectedCandidateIds.length} of {matchingCandidates.length} Selected
                </span>
              </div>

              {matchingCandidates.length > 0 && (
                <button
                  type="button"
                  onClick={handleToggleSelectAllCandidates}
                  className="text-xs font-bold text-[#1646E5] hover:underline cursor-pointer flex items-center gap-1"
                >
                  <Icon
                    icon={
                      selectedCandidateIds.length === matchingCandidates.length
                        ? 'solar:check-square-bold'
                        : 'solar:square-linear'
                    }
                    className="w-4 h-4"
                  />
                  <span>
                    {selectedCandidateIds.length === matchingCandidates.length
                      ? 'Deselect All'
                      : 'Check All Pending Candidates'}
                  </span>
                </button>
              )}
            </div>

            {matchingCandidates.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                <p className="font-semibold text-slate-600">
                  No active candidates found for post "{position}".
                </p>
                <p className="text-[11px] mt-1">
                  You can add candidates under this position on the Candidates directory page.
                </p>
              </div>
            ) : (
              <div className="max-h-44 overflow-y-auto divide-y divide-slate-100 pr-1 space-y-1">
                {matchingCandidates.map((cand) => {
                  const isChecked = selectedCandidateIds.includes(cand.id);
                  return (
                    <div
                      key={cand.id}
                      onClick={() => handleToggleCandidate(cand.id)}
                      className={`p-2.5 rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
                        isChecked ? 'bg-blue-50/70 border border-blue-200/80' : 'hover:bg-white bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleCandidate(cand.id)}
                          className="rounded text-[#1646E5] focus:ring-[#1646E5] cursor-pointer"
                        />
                        <Image
                          src={cand.profileImage || '/candidate-profile/avatar-1.svg'}
                          alt={cand.firstName}
                          width={32}
                          height={32}
                          className="w-8 h-8 rounded-full object-cover border border-slate-200"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900 leading-tight">
                            {cand.firstName} {cand.lastName}
                          </p>
                          <p className="text-[10px] text-slate-400 font-mono">
                            {cand.id} • {cand.email}
                          </p>
                        </div>
                      </div>

                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
                        Interview Not Done
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section 3: Schedule Date, Time & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">
                Interview Date <span className="text-[#FF5412]">*</span>
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#1646E5]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">
                Interview Time <span className="text-[#FF5412]">*</span>
              </label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#1646E5]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">
                Session Duration <span className="text-[#FF5412]">*</span>
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {INTERVIEW_DURATIONS.map((dur) => (
                  <button
                    key={dur}
                    type="button"
                    onClick={() => setDuration(dur)}
                    className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      duration === dur
                        ? 'bg-[#1646E5] text-white shadow-xs'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {dur}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 4: Auto-Disable Candidate Profile After Test */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <input
              type="checkbox"
              id="autoDisableToggle"
              checked={autoDisableAfterTest}
              onChange={(e) => setAutoDisableAfterTest(e.target.checked)}
              className="rounded text-[#1646E5] focus:ring-[#1646E5] mt-0.5 cursor-pointer"
            />
            <label htmlFor="autoDisableToggle" className="cursor-pointer text-xs">
              <span className="font-bold text-slate-900 block">
                Auto-Disable Candidate Profile After Test Completion
              </span>
              <span className="text-[11px] text-slate-500 block mt-0.5 leading-relaxed">
                Automatically archive and disable candidate profile records upon test completion to maintain enterprise data retention and privacy compliance.
              </span>
            </label>
          </div>

          {/* Section 5: Products Selection (Single or All from Main Page) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-xs font-bold text-slate-900">
                  Select AI Products to Deploy in Interview
                </label>
                <p className="text-[11px] text-slate-500">
                  Choose individual products or toggle the full autonomous suite.
                </p>
              </div>

              <button
                type="button"
                onClick={handleToggleAllProducts}
                className="text-xs font-bold text-[#1646E5] hover:underline cursor-pointer flex items-center gap-1"
              >
                <Icon
                  icon={isAllProductsSelected ? 'solar:check-circle-bold' : 'solar:circle-linear'}
                  className="w-4 h-4 text-[#FF5412]"
                />
                <span>{isAllProductsSelected ? 'All Products Enabled' : 'Select All Products'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {HIREVISION_PRODUCTS.map((prod) => {
                const isSelected = selectedProducts.includes(prod.id);
                return (
                  <div
                    key={prod.id}
                    onClick={() => handleToggleProduct(prod.id)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                      isSelected
                        ? 'border-[#1646E5] bg-blue-50/50 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleProduct(prod.id)}
                      className="rounded text-[#1646E5] focus:ring-[#1646E5] mt-1 cursor-pointer"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Icon icon={prod.icon} className={`w-4 h-4 ${prod.color}`} />
                        <span className="text-xs font-bold text-slate-900">{prod.name}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">
                        {prod.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Modal Actions */}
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
              disabled={selectedCandidateIds.length === 0}
              className="px-6 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] disabled:opacity-50 text-white text-xs font-bold shadow-md cursor-pointer transition-all active:scale-95 flex items-center gap-2"
            >
              <Icon icon="solar:check-circle-bold" className="w-4 h-4 text-[#FF5412]" />
              <span>
                Schedule Interview ({selectedCandidateIds.length} Candidate{selectedCandidateIds.length > 1 ? 's' : ''})
              </span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}

export default function InterviewModal({ isOpen, onClose, onSave, existingInterviews }) {
  if (!isOpen) return null;

  return (
    <InterviewFormDialog
      key="new-interview-dialog"
      onClose={onClose}
      onSave={onSave}
      existingInterviews={existingInterviews}
    />
  );
}
