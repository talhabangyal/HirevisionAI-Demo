'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import CandidateModal from './CandidateModal';
import CandidateCsvModal from './CandidateCsvModal';
import { INITIAL_CANDIDATES, getStoredCandidates, saveStoredCandidates } from './candidateUtils';

export default function CandidateView() {
  const [candidates, setCandidates] = useState(INITIAL_CANDIDATES);
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'archived'
  const [searchQuery, setSearchQuery] = useState('');
  const [positionFilter, setPositionFilter] = useState('All');

  useEffect(() => {
    setCandidates(getStoredCandidates());

    const handleUpdate = (e) => {
      if (e?.detail?.candidates) {
        setCandidates(e.detail.candidates);
      }
    };
    window.addEventListener('hv_candidates_updated', handleUpdate);
    return () => window.removeEventListener('hv_candidates_updated', handleUpdate);
  }, []);

  // Modals state
  const [isSingleModalOpen, setIsSingleModalOpen] = useState(false);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState(null);

  // Filter candidates by tab, search, and position
  const filteredCandidates = candidates.filter((c) => {
    // Tab filter
    if (activeTab === 'active' && c.status !== 'active') return false;
    if (activeTab === 'archived' && c.status !== 'archived') return false;

    // Position filter
    if (positionFilter !== 'All' && c.position !== positionFilter) return false;

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const fullName = `${c.firstName} ${c.lastName}`.toLowerCase();
      const email = c.email.toLowerCase();
      const id = c.id.toLowerCase();
      const pos = c.position.toLowerCase();
      return fullName.includes(q) || email.includes(q) || id.includes(q) || pos.includes(q);
    }

    return true;
  });

  const activeCount = candidates.filter((c) => c.status === 'active').length;
  const archivedCount = candidates.filter((c) => c.status === 'archived').length;

  // Selection handlers
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(filteredCandidates.map((c) => c.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Delete single candidate
  const handleDeleteCandidate = (id) => {
    if (confirm('Are you sure you want to delete this candidate profile?')) {
      const next = candidates.filter((c) => c.id !== id);
      setCandidates(next);
      saveStoredCandidates(next);
      setSelectedIds((prev) => prev.filter((item) => item !== id));
    }
  };

  // Delete all selected
  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    if (confirm(`Are you sure you want to delete all (${selectedIds.length}) selected candidate profiles?`)) {
      const next = candidates.filter((c) => !selectedIds.includes(c.id));
      setCandidates(next);
      saveStoredCandidates(next);
      setSelectedIds([]);
    }
  };

  // Toggle archive/active status
  const handleToggleArchive = (id) => {
    const next = candidates.map((c) =>
      c.id === id
        ? { ...c, status: c.status === 'active' ? 'archived' : 'active' }
        : c
    );
    setCandidates(next);
    saveStoredCandidates(next);
  };

  // Save new or updated candidate
  const handleSaveCandidate = (candidateData) => {
    let next;
    if (editingCandidate) {
      next = candidates.map((c) => (c.id === editingCandidate.id ? candidateData : c));
      setEditingCandidate(null);
    } else {
      next = [candidateData, ...candidates];
    }
    setCandidates(next);
    saveStoredCandidates(next);
  };

  // Batch CSV import
  const handleBatchImport = (newCandidates) => {
    const next = [...newCandidates, ...candidates];
    setCandidates(next);
    saveStoredCandidates(next);
  };

  const openEditModal = (candidate) => {
    setEditingCandidate(candidate);
    setIsSingleModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingCandidate(null);
    setIsSingleModalOpen(true);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header & Action Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs sm:text-[13px] font-medium text-slate-500">
            Candidate Management & Assessment Pool
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-0.5">
            Candidates Directory
          </h1>
        </div>

        {/* Action Buttons: Add Single, Upload CSV, and Disabled API fetch */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Add Single Candidate */}
          <button
            onClick={openCreateModal}
            className="px-4 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-semibold flex items-center gap-2 shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <Icon icon="solar:user-plus-bold" className="w-4 h-4" />
            <span>Add Single Candidate</span>
          </button>

          {/* Upload CSV */}
          <button
            onClick={() => setIsCsvModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-2 shadow-2xs transition-all cursor-pointer"
          >
            <Icon icon="solar:upload-track-2-linear" className="w-4 h-4 text-slate-500" />
            <span>Upload CSV</span>
          </button>

          {/* Fetch from API (Disabled Temporarily as requested) */}
          <button
            disabled
            title="API Synchronization is temporarily disabled for maintenance"
            className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-400 border border-slate-200/80 text-xs font-semibold flex items-center gap-2 cursor-not-allowed opacity-75"
          >
            <Icon icon="solar:cloud-download-linear" className="w-4 h-4" />
            <span>Fetch from API</span>
            <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.2 rounded font-medium ml-0.5">
              Disabled
            </span>
          </button>
        </div>
      </div>

      {/* Tabs & Search Filter Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.03)] space-y-4">
        
        {/* Row 1: Active vs Archived Tabs + Selection Delete Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          
          {/* Tabs */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setActiveTab('active');
                setSelectedIds([]);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'active'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <span>Active Candidates</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                activeTab === 'active' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {activeCount}
              </span>
            </button>

            {/* Archive Option where all disabled profiles show */}
            <button
              onClick={() => {
                setActiveTab('archived');
                setSelectedIds([]);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'archived'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <span>Archived / Disabled</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                activeTab === 'archived' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {archivedCount}
              </span>
            </button>
          </div>

          {/* Bulk Selection Delete Option */}
          {selectedIds.length > 0 && (
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500 font-semibold">
                {selectedIds.length} candidate{selectedIds.length > 1 ? 's' : ''} selected
              </span>
              <button
                onClick={handleDeleteSelected}
                className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              >
                <Icon icon="solar:trash-bin-trash-bold" className="w-3.5 h-3.5" />
                <span>Delete Selected ({selectedIds.length})</span>
              </button>
            </div>
          )}
        </div>

        {/* Row 2: Search Input & Role Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Icon
              icon="solar:magnifer-linear"
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by candidate name, email, or ID..."
              className="w-full bg-[#F3F6FB] text-xs text-slate-900 placeholder-slate-400 pl-9 pr-4 py-2.5 rounded-xl border border-slate-200/70 focus:outline-none focus:border-[#1646E5] focus:bg-white transition-all"
            />
          </div>

          {/* Position Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {['All', 'AI Developer', 'HR', 'ML Engineer'].map((pos) => (
              <button
                key={pos}
                onClick={() => setPositionFilter(pos)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  positionFilter === pos
                    ? 'bg-[#1646E5] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {pos}
              </button>
            ))}
          </div>

        </div>

        {/* Table View: Responsive Desktop & Mobile Split */}
        <div className="overflow-x-auto pt-2">
          
          {filteredCandidates.length === 0 ? (
            <div className="text-center py-12 text-slate-500 space-y-2">
              <Icon icon="solar:users-group-rounded-linear" className="w-10 h-10 mx-auto text-slate-300" />
              <p className="font-semibold text-sm">No candidates found in this view</p>
              <p className="text-xs text-slate-400">Try adjusting your search criteria or add new candidate profiles.</p>
            </div>
          ) : (
            <>
              {/* DESKTOP TABLE VIEW (Visible on md and up) */}
              <table className="hidden md:table w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-3 w-10">
                      <input
                        type="checkbox"
                        onChange={handleSelectAll}
                        checked={
                          filteredCandidates.length > 0 &&
                          selectedIds.length === filteredCandidates.length
                        }
                        className="rounded text-[#1646E5] focus:ring-[#1646E5]"
                      />
                    </th>
                    <th className="py-3 px-3">Profile</th>
                    <th className="py-3 px-3">Candidate ID</th>
                    <th className="py-3 px-3">First & Last Name</th>
                    <th className="py-3 px-3">Email Address</th>
                    <th className="py-3 px-3">Position</th>
                    <th className="py-3 px-3">Created Date & Time</th>
                    <th className="py-3 px-3">Auto-Disable</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredCandidates.map((candidate) => {
                    const isSelected = selectedIds.includes(candidate.id);
                    return (
                      <tr
                        key={candidate.id}
                        className={`hover:bg-[#F8FAFC] transition-colors ${
                          isSelected ? 'bg-blue-50/50' : ''
                        }`}
                      >
                        {/* Checkbox */}
                        <td className="py-3.5 px-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleSelectRow(candidate.id)}
                            className="rounded text-[#1646E5] focus:ring-[#1646E5]"
                          />
                        </td>

                        {/* Profile Image (stored in public/candidate-profile) */}
                        <td className="py-3.5 px-3">
                          <Image
                            src={candidate.profileImage || '/candidate-profile/default.svg'}
                            alt={candidate.firstName}
                            width={36}
                            height={36}
                            className="w-9 h-9 rounded-full object-cover border border-slate-200 bg-slate-50"
                          />
                        </td>

                        {/* Candidate ID */}
                        <td className="py-3.5 px-3 font-mono font-bold text-slate-900 text-[11px]">
                          {candidate.id}
                        </td>

                        {/* First + Last Name */}
                        <td className="py-3.5 px-3 font-bold text-slate-900 whitespace-nowrap">
                          {candidate.firstName} {candidate.lastName}
                        </td>

                        {/* Email */}
                        <td className="py-3.5 px-3 text-slate-600 font-medium whitespace-nowrap">
                          {candidate.email}
                        </td>

                        {/* Position Badge */}
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                              candidate.position === 'AI Developer'
                                ? 'bg-blue-50 text-blue-700 border border-blue-200/60'
                                : candidate.position === 'ML Engineer'
                                ? 'bg-purple-50 text-purple-700 border border-purple-200/60'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                            }`}
                          >
                            {candidate.position}
                          </span>
                        </td>

                        {/* Time & Date */}
                        <td className="py-3.5 px-3 text-slate-500 font-medium whitespace-nowrap text-[11px]">
                          {candidate.createdAt}
                        </td>

                        {/* Auto-Disable Period & Status */}
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md font-medium">
                            {candidate.status === 'archived' ? 'Disabled' : candidate.autoDisablePeriod}
                          </span>
                        </td>

                        {/* Action button icons (Edit, Delete, Archive) */}
                        <td className="py-3.5 px-3 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Edit Action */}
                            <button
                              onClick={() => openEditModal(candidate)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-[#1646E5] hover:bg-blue-50 transition-colors cursor-pointer"
                              title="Edit Candidate"
                            >
                              <Icon icon="solar:pen-linear" className="w-4 h-4" />
                            </button>

                            {/* Archive / Disable Toggle Action */}
                            <button
                              onClick={() => handleToggleArchive(candidate.id)}
                              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                candidate.status === 'archived'
                                  ? 'text-emerald-600 hover:bg-emerald-50'
                                  : 'text-amber-600 hover:bg-amber-50'
                              }`}
                              title={candidate.status === 'archived' ? 'Reactivate Profile' : 'Disable / Archive Profile'}
                            >
                              <Icon
                                icon={
                                  candidate.status === 'archived'
                                    ? 'solar:refresh-circle-linear'
                                    : 'solar:pause-circle-linear'
                                }
                                className="w-4 h-4"
                              />
                            </button>

                            {/* Delete Action */}
                            <button
                              onClick={() => handleDeleteCandidate(candidate.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              title="Delete Candidate"
                            >
                              <Icon icon="solar:trash-bin-trash-linear" className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* MOBILE TABLE VIEW: As requested by user:
                  (id, first+lastname, position, action buttons icon) */}
              <div className="block md:hidden divide-y divide-slate-100">
                {/* Mobile Table Header */}
                <div className="grid grid-cols-12 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2">
                  <div className="col-span-4">ID</div>
                  <div className="col-span-3">Name</div>
                  <div className="col-span-3">Position</div>
                  <div className="col-span-2 text-right">Actions</div>
                </div>

                {filteredCandidates.map((candidate) => (
                  <div
                    key={candidate.id}
                    className="grid grid-cols-12 items-center py-3.5 px-2 text-xs hover:bg-slate-50 transition-colors gap-2"
                  >
                    {/* ID */}
                    <div className="col-span-4 font-mono font-bold text-slate-900 text-[10px] truncate">
                      {candidate.id}
                    </div>

                    {/* First + Last Name */}
                    <div className="col-span-3 font-bold text-slate-900 truncate">
                      {candidate.firstName} {candidate.lastName}
                    </div>

                    {/* Position */}
                    <div className="col-span-3">
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 truncate block text-center">
                        {candidate.position}
                      </span>
                    </div>

                    {/* Action buttons icon */}
                    <div className="col-span-2 flex items-center justify-end gap-1">
                      <button
                        onClick={() => openEditModal(candidate)}
                        className="p-1 text-slate-600 hover:text-[#1646E5]"
                        title="Edit"
                      >
                        <Icon icon="solar:pen-linear" className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteCandidate(candidate.id)}
                        className="p-1 text-slate-400 hover:text-red-600"
                        title="Delete"
                      >
                        <Icon icon="solar:trash-bin-trash-linear" className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

        </div>

      </div>

      {/* Candidate Modal (Single Add/Edit) */}
      <CandidateModal
        isOpen={isSingleModalOpen}
        onClose={() => setIsSingleModalOpen(false)}
        onSave={handleSaveCandidate}
        editingCandidate={editingCandidate}
      />

      {/* CSV Upload Modal */}
      <CandidateCsvModal
        isOpen={isCsvModalOpen}
        onClose={() => setIsCsvModalOpen(false)}
        onImport={handleBatchImport}
      />

    </div>
  );
}
