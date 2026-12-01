'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import CandidateModal from './CandidateModal';
import CandidateCsvModal from './CandidateCsvModal';
import DeleteConfirmModal from './DeleteConfirmModal';
import { formatDateTime } from './candidateUtils';
import { apiFetch } from '@/components/common/apiFetch';
import { CompanyTableSkeleton } from '@/components/common/Skeletons';

export default function CandidateView() {
  const [candidates, setCandidates] = useState([]);
  const [fairUsageLimit, setFairUsageLimit] = useState(1000);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'archived'
  const [searchQuery, setSearchQuery] = useState('');
  const [positionFilter, setPositionFilter] = useState('All');

  const [isSingleModalOpen, setIsSingleModalOpen] = useState(false);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCandidates = useCallback(async () => {
    setLoading(true);
    setError('');
    const res = await apiFetch('/api/company/candidates');
    if (res.aborted) return;
    if (!res.ok) {
      setError(res.error || 'Failed to load candidates.');
      setCandidates([]);
    } else {
      setCandidates(res.data?.candidates || []);
      if (typeof res.data?.candidateQuota?.fairUsageLimit === 'number') {
        setFairUsageLimit(res.data.candidateQuota.fairUsageLimit);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadCandidates();
  }, [loadCandidates]);

  const filteredCandidates = candidates.filter((c) => {
    if (activeTab === 'active' && c.status !== 'active') return false;
    if (activeTab === 'archived' && c.status === 'active') return false;
    if (positionFilter !== 'All' && c.position !== positionFilter) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const fullName = `${c.firstName} ${c.lastName}`.toLowerCase();
      const code = (c.candidateCode || c.id || '').toLowerCase();
      return (
        fullName.includes(q) ||
        c.email.toLowerCase().includes(q) ||
        code.includes(q) ||
        c.position.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeCount = candidates.filter((c) => c.status === 'active').length;
  const archivedCount = candidates.filter((c) => c.status !== 'active').length;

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

  const handleDeleteCandidate = (id) => {
    const candidate = candidates.find((c) => c.id === id);
    const label = candidate ? `${candidate.firstName} ${candidate.lastName}`.trim() : 'this candidate';
    setDeleteTarget({ type: 'single', id, label });
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    setDeleteTarget({ type: 'bulk', count: selectedIds.length });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      if (deleteTarget.type === 'single') {
        const res = await apiFetch(`/api/company/candidates/${deleteTarget.id}`, { method: 'DELETE' });
        if (res.ok) {
          setCandidates((prev) => prev.filter((c) => c.id !== deleteTarget.id));
          setSelectedIds((prev) => prev.filter((item) => item !== deleteTarget.id));
        } else {
          setError(res.error || 'Failed to delete candidate.');
        }
      } else {
        const res = await apiFetch('/api/company/candidates', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids: selectedIds }),
        });
        if (res.ok) {
          setCandidates((prev) => prev.filter((c) => !selectedIds.includes(c.id)));
          setSelectedIds([]);
        } else {
          setError(res.error || 'Failed to delete selected candidates.');
        }
      }
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleArchive = async (candidate) => {
    const nextStatus = candidate.status === 'active' ? 'ARCHIVED' : 'ACTIVE';
    const res = await apiFetch(`/api/company/candidates/${candidate.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok && res.data?.candidate) {
      setCandidates((prev) =>
        prev.map((c) => (c.id === candidate.id ? res.data.candidate : c))
      );
    } else {
      setError(res.error || 'Failed to update candidate status.');
    }
  };

  const handleSaveCandidate = async (candidateData) => {
    setError('');
    if (editingCandidate) {
      const res = await apiFetch(`/api/company/candidates/${editingCandidate.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(candidateData),
      });
      if (!res.ok) {
        setError(res.error || 'Failed to update candidate.');
        return;
      }
      setCandidates((prev) =>
        prev.map((c) => (c.id === editingCandidate.id ? res.data.candidate : c))
      );
      setEditingCandidate(null);
    } else {
      const res = await apiFetch('/api/company/candidates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...candidateData,
          candidateCode: candidateData.id,
        }),
      });
      if (!res.ok) {
        setError(res.error || 'Failed to create candidate.');
        return;
      }
      if (res.data?.candidate) {
        setCandidates((prev) => [res.data.candidate, ...prev]);
      }
    }
    setIsSingleModalOpen(false);
  };

  const handleBatchImport = async (newCandidates) => {
    setError('');
    const res = await apiFetch('/api/company/candidates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        candidates: newCandidates.map((c) => ({ ...c, candidateCode: c.id })),
      }),
    });
    if (!res.ok) {
      setError(res.error || 'CSV import failed.');
      return;
    }
    if (Array.isArray(res.data?.candidates)) {
      setCandidates((prev) => [...res.data.candidates, ...prev]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="text-xs sm:text-[13px] font-medium text-slate-500">
              Company-Linked Candidate Pool (PostgreSQL)
            </span>
            <Link
              href="/company/subscription"
              title={`Fair Usage Policy: up to ${fairUsageLimit.toLocaleString()} active candidates`}
              className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-50 hover:bg-emerald-100/80 text-emerald-700 text-[11px] font-bold transition-colors border border-emerald-200"
            >
              <Icon icon="solar:infinity-bold" className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                Candidate Quota: {activeCount.toLocaleString()} / Unlimited
              </span>
              <span className="text-[10px] font-semibold text-emerald-600/80 hidden sm:inline">
                (Fair Usage: {fairUsageLimit.toLocaleString()})
              </span>
            </Link>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-0.5">
            Candidates Directory
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => {
              setEditingCandidate(null);
              setIsSingleModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-semibold flex items-center gap-2 shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <Icon icon="solar:user-plus-bold" className="w-4 h-4" />
            <span>Add Single Candidate</span>
          </button>

          <button
            onClick={() => setIsCsvModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-2 shadow-xs transition-all cursor-pointer"
          >
            <Icon icon="solar:file-text-bold" className="w-4 h-4 text-[#1646E5]" />
            <span>Upload CSV</span>
          </button>

          <button
            disabled
            className="px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-400 text-xs font-semibold flex items-center gap-2 cursor-not-allowed"
            title="External ATS API sync is temporarily disabled"
          >
            <Icon icon="solar:cloud-download-bold" className="w-4 h-4" />
            <span>Fetch from API (Coming Soon)</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Icon icon="solar:danger-circle-bold" className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadCandidates}
            className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <CompanyTableSkeleton rows={6} kpiCards={0} />
      ) : (
        <>
      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('active')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'active' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
            }`}
          >
            <span>Active Candidates</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-blue-50 text-[#1646E5]">
              {activeCount}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('archived')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'archived' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
            }`}
          >
            <span>Archived / Disabled</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-200 text-slate-600">
              {archivedCount}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] sm:w-64">
            <Icon
              icon="solar:magnifer-linear"
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ID, name, email..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1646E5]"
            />
          </div>

          <select
            value={positionFilter}
            onChange={(e) => setPositionFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 bg-white cursor-pointer"
          >
            <option value="All">All Positions</option>
            <option value="AI Developer">AI Developer</option>
            <option value="ML Engineer">ML Engineer</option>
            <option value="HR">HR</option>
          </select>

          {selectedIds.length > 0 && (
            <button
              onClick={handleDeleteSelected}
              className="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold flex items-center gap-1.5 border border-red-200 cursor-pointer"
            >
              <Icon icon="solar:trash-bin-trash-bold" className="w-3.5 h-3.5" />
              <span>Delete Selected ({selectedIds.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5 w-10">
                  <input
                    type="checkbox"
                    checked={
                      filteredCandidates.length > 0 &&
                      selectedIds.length === filteredCandidates.length
                    }
                    onChange={handleSelectAll}
                    className="rounded text-[#1646E5]"
                  />
                </th>
                <th className="px-5 py-3.5">Profile</th>
                <th className="px-5 py-3.5">Candidate ID</th>
                <th className="px-5 py-3.5">Name & Email</th>
                <th className="px-5 py-3.5">Position</th>
                <th className="px-5 py-3.5">Created Date & Time</th>
                <th className="px-5 py-3.5">Retention Policy</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    Loading candidates from PostgreSQL...
                  </td>
                </tr>
              ) : filteredCandidates.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    <Icon icon="solar:users-group-rounded-linear" className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="font-bold text-slate-600 text-sm">No candidates yet</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Add a single candidate or upload a CSV to start building your company pool.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredCandidates.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(c.id)}
                        onChange={() => handleSelectRow(c.id)}
                        className="rounded text-[#1646E5]"
                      />
                    </td>
                    <td className="px-5 py-4">
                      <Image
                        src={c.profileImage || '/candidate-profile/default.svg'}
                        alt={`${c.firstName} ${c.lastName}`}
                        width={36}
                        height={36}
                        className="w-9 h-9 rounded-full object-cover border border-slate-200"
                      />
                    </td>
                    <td className="px-5 py-4 font-mono font-bold text-[#1646E5]">
                      {c.candidateCode || c.id}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-900">
                        {c.firstName} {c.lastName}
                      </p>
                      <p className="text-[11px] text-slate-400">{c.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-[#1646E5] border border-blue-200/70">
                        {c.position}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-500">
                      {formatDateTime(c.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-[11px] font-semibold text-slate-600">
                        {c.autoDisableAfterTest ? 'Auto-Disable After Test' : c.autoDisablePeriod}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setEditingCandidate(c);
                            setIsSingleModalOpen(true);
                          }}
                          className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-[#1646E5] flex items-center justify-center cursor-pointer"
                          title="Edit Candidate"
                        >
                          <Icon icon="solar:pen-new-square-linear" className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleToggleArchive(c)}
                          className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-amber-600 flex items-center justify-center cursor-pointer"
                          title={c.status === 'active' ? 'Disable / Archive' : 'Restore Active'}
                        >
                          <Icon
                            icon={c.status === 'active' ? 'solar:archive-linear' : 'solar:restart-linear'}
                            className="w-4 h-4"
                          />
                        </button>
                        <button
                          onClick={() => handleDeleteCandidate(c.id)}
                          className="w-8 h-8 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 flex items-center justify-center cursor-pointer"
                          title="Delete Candidate"
                        >
                          <Icon icon="solar:trash-bin-trash-linear" className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Responsive Table: [ID, First+Last Name, Position, Action Icons] */}
      <div className="block md:hidden space-y-3">
        {filteredCandidates.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
            {loading ? 'Loading candidates...' : 'No candidates found.'}
          </div>
        ) : (
          filteredCandidates.map((c) => (
            <div
              key={c.id}
              className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-bold text-[#1646E5]">
                  {c.candidateCode || c.id}
                </p>
                <p className="text-sm font-bold text-slate-900 truncate">
                  {c.firstName} {c.lastName}
                </p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#1646E5]">
                  {c.position}
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => {
                    setEditingCandidate(c);
                    setIsSingleModalOpen(true);
                  }}
                  className="w-8 h-8 rounded-lg bg-slate-50 text-slate-600 flex items-center justify-center"
                >
                  <Icon icon="solar:pen-new-square-linear" className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteCandidate(c.id)}
                  className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center"
                >
                  <Icon icon="solar:trash-bin-trash-linear" className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
        </>
      )}

      <CandidateModal
        isOpen={isSingleModalOpen}
        editingCandidate={editingCandidate}
        onClose={() => {
          setIsSingleModalOpen(false);
          setEditingCandidate(null);
        }}
        onSave={handleSaveCandidate}
      />

      <CandidateCsvModal
        isOpen={isCsvModalOpen}
        onClose={() => setIsCsvModalOpen(false)}
        onImport={handleBatchImport}
      />

      <DeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        title={
          deleteTarget?.type === 'bulk'
            ? `Delete ${deleteTarget.count} Selected Candidate(s)?`
            : 'Delete Candidate Profile?'
        }
        description={
          deleteTarget?.type === 'bulk'
            ? `Are you sure you want to permanently delete all ${deleteTarget.count} selected candidate profiles? This action cannot be undone.`
            : `Are you sure you want to permanently delete ${deleteTarget?.label || 'this candidate profile'}? This action cannot be undone.`
        }
        confirmLabel="Delete"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
