'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import InterviewModal from './InterviewModal';
import DeleteConfirmModal from './DeleteConfirmModal';
import { INTERVIEW_POSITIONS, INTERVIEW_COMPLEXITIES } from './interviewUtils';
import { apiFetch } from '@/components/common/apiFetch';
import { CompanyTableSkeleton } from '@/components/common/Skeletons';

export default function InterviewView() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'running' | 'pending' | 'completed' | 'terminated'
  const [searchQuery, setSearchQuery] = useState('');
  const [positionFilter, setPositionFilter] = useState('All');
  const [complexityFilter, setComplexityFilter] = useState('All');

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingInterview, setEditingInterview] = useState(null);
  const [activeSessionDetail, setActiveSessionDetail] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadInterviews = useCallback(async () => {
    setLoading(true);
    setError('');
    const res = await apiFetch('/api/company/interviews');
    if (res.aborted) return;
    if (!res.ok) {
      setError(res.error || 'Failed to load company interviews.');
      setInterviews([]);
    } else {
      setInterviews(res.data?.interviews || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadInterviews();
  }, [loadInterviews]);

  const filteredInterviews = interviews.filter((item) => {
    if (activeTab !== 'all' && item.status !== activeTab) return false;
    if (positionFilter !== 'All' && item.position !== positionFilter) return false;
    if (complexityFilter !== 'All' && item.complexity !== complexityFilter) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const candName = `${item.candidate?.firstName || ''} ${item.candidate?.lastName || ''}`.toLowerCase();
      const code = (item.interviewCode || item.id).toLowerCase();
      return (
        candName.includes(q) ||
        item.name.toLowerCase().includes(q) ||
        code.includes(q) ||
        item.position.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const runningCount = interviews.filter((i) => i.status === 'running').length;
  const pendingCount = interviews.filter((i) => i.status === 'pending').length;
  const completedCount = interviews.filter((i) => i.status === 'completed').length;
  const terminatedCount = interviews.filter((i) => i.status === 'terminated').length;

  const handleSaveInterview = async (payload) => {
    setError('');
    if (editingInterview) {
      const res = await apiFetch(`/api/company/interviews/${editingInterview.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        setError(res.error || 'Failed to update interview.');
        return;
      }
      if (res.data?.interview) {
        setInterviews((prev) =>
          prev.map((item) => (item.id === editingInterview.id ? res.data.interview : item))
        );
        showToast(`Updated interview session ${res.data.interview.interviewCode}.`);
      }
      setEditingInterview(null);
      setIsCreateModalOpen(false);
      return;
    }

    const res = await apiFetch('/api/company/interviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      setError(res.error || 'Failed to schedule interviews.');
      return;
    }
    if (Array.isArray(res.data?.interviews)) {
      setInterviews((prev) => [...res.data.interviews, ...prev]);
      showToast(`Scheduled ${res.data.interviews.length} AI interview session(s).`);
    }
    setIsCreateModalOpen(false);
  };

  const handleDeleteSingle = (id) => {
    const item = interviews.find((i) => i.id === id);
    setDeleteTarget({
      type: 'single',
      id,
      label: item ? `${item.name} (${item.interviewCode})` : 'this interview session',
    });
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
        const res = await apiFetch(`/api/company/interviews/${deleteTarget.id}`, { method: 'DELETE' });
        if (res.ok) {
          setInterviews((prev) => prev.filter((i) => i.id !== deleteTarget.id));
          setSelectedIds((prev) => prev.filter((x) => x !== deleteTarget.id));
          showToast('Interview deleted.');
        } else {
          setError(res.error || 'Failed to delete interview.');
        }
      } else {
        const res = await apiFetch('/api/company/interviews', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids: selectedIds }),
        });
        if (res.ok) {
          setInterviews((prev) => prev.filter((i) => !selectedIds.includes(i.id)));
          setSelectedIds([]);
          showToast('Selected interviews deleted.');
        } else {
          setError(res.error || 'Failed to delete selected interviews.');
        }
      }
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const copyCandidateLink = (item) => {
    const url = `${window.location.origin}/auth/login?mode=interview&code=${encodeURIComponent(item.interviewCode)}&token=${encodeURIComponent(item.accessToken)}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    showToast(`Authenticated candidate login link copied for ${item.interviewCode}`);
  };

  return (
    <div className="w-full mx-auto px-4 sm:px-8 py-8 space-y-8">
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl bg-slate-900 text-white shadow-2xl flex items-center gap-3">
          <Icon icon="solar:check-circle-bold" className="w-5 h-5 text-emerald-400" />
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1646E5] text-[11px] font-bold uppercase tracking-wider mb-2">
            <span>Autonomous AI Interview Orchestration</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            AI Interview Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Schedule interviews by job post, select products, monitor live sessions, and audit proctoring telemetry.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingInterview(null);
            setIsCreateModalOpen(true);
          }}
          className="px-5 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-bold flex items-center gap-2 shadow-md cursor-pointer self-start lg:self-auto"
        >
          <Icon icon="solar:videocamera-record-bold" className="w-4 h-4 text-[#FF5412]" />
          <span>Create New Interview</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center justify-between gap-2">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadInterviews}
            className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <CompanyTableSkeleton rows={5} kpiCards={4} />
      ) : (
        <>
      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <p className="text-xs font-bold text-slate-500">Running Live</p>
          <p className="text-3xl font-black text-emerald-600 mt-2">{runningCount}</p>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <p className="text-xs font-bold text-slate-500">Pending / Scheduled</p>
          <p className="text-3xl font-black text-amber-600 mt-2">{pendingCount}</p>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <p className="text-xs font-bold text-slate-500">Completed</p>
          <p className="text-3xl font-black text-[#1646E5] mt-2">{completedCount}</p>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <p className="text-xs font-bold text-slate-500">Auto-Terminated</p>
          <p className="text-3xl font-black text-red-600 mt-2">{terminatedCount}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
          {[
            { id: 'all', label: `All (${interviews.length})` },
            { id: 'running', label: `Running (${runningCount})` },
            { id: 'pending', label: `Pending (${pendingCount})` },
            { id: 'completed', label: `Completed (${completedCount})` },
            { id: 'terminated', label: `Terminated (${terminatedCount})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                activeTab === t.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search candidate, ID, post..."
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800"
          />
          <select
            value={positionFilter}
            onChange={(e) => setPositionFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white cursor-pointer"
          >
            <option value="All">All Posts</option>
            {INTERVIEW_POSITIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <select
            value={complexityFilter}
            onChange={(e) => setComplexityFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white cursor-pointer"
          >
            <option value="All">All Complexities</option>
            {INTERVIEW_COMPLEXITIES.map((c) => (
              <option key={c.level} value={c.level}>
                {c.level}
              </option>
            ))}
          </select>
          {selectedIds.length > 0 && (
            <button
              onClick={handleDeleteSelected}
              className="px-3.5 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-bold border border-red-200 cursor-pointer"
            >
              Delete ({selectedIds.length})
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5 w-10">
                  <input
                    type="checkbox"
                    checked={
                      filteredInterviews.length > 0 &&
                      selectedIds.length === filteredInterviews.length
                    }
                    onChange={(e) =>
                      setSelectedIds(e.target.checked ? filteredInterviews.map((i) => i.id) : [])
                    }
                    className="rounded text-[#1646E5]"
                  />
                </th>
                <th className="px-5 py-3.5">Candidate</th>
                <th className="px-5 py-3.5">Session & Post</th>
                <th className="px-5 py-3.5">Complexity</th>
                <th className="px-5 py-3.5">Schedule</th>
                <th className="px-5 py-3.5">Products</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    Loading interviews from PostgreSQL...
                  </td>
                </tr>
              ) : filteredInterviews.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    <p className="font-bold text-slate-600 text-sm">No interviews scheduled yet</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Click &quot;Create New Interview&quot; to schedule an AI session for your candidates.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredInterviews.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(item.id)}
                        onChange={() =>
                          setSelectedIds((prev) =>
                            prev.includes(item.id)
                              ? prev.filter((x) => x !== item.id)
                              : [...prev, item.id]
                          )
                        }
                        className="rounded text-[#1646E5]"
                      />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Image
                          src={item.candidate?.profileImage || '/candidate-profile/default.svg'}
                          alt={item.candidate?.firstName || 'Candidate'}
                          width={34}
                          height={34}
                          className="w-8 h-8 rounded-full object-cover border border-slate-200"
                        />
                        <div>
                          <p className="font-bold text-slate-900">
                            {item.candidate?.firstName} {item.candidate?.lastName}
                          </p>
                          <p className="text-[10px] font-mono text-slate-400">
                            {item.candidate?.candidateCode}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-900">{item.name}</p>
                      <p className="text-[11px] font-mono text-[#1646E5]">
                        {item.interviewCode} • {item.position}
                      </p>
                    </td>
                    <td className="px-5 py-4">{item.complexity}</td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {item.date} • {item.time}
                      </p>
                      <p className="text-[11px] text-slate-400">{item.duration} mins</p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1">
                        {(item.products || []).map((p) => (
                          <span
                            key={p}
                            className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          item.status === 'running'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : item.status === 'completed'
                            ? 'bg-blue-50 text-[#1646E5] border border-blue-200'
                            : item.status === 'terminated'
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {item.status}
                        {typeof item.score === 'number' ? ` • ${item.score}%` : ''}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => copyCandidateLink(item)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer"
                          title="Copy Authenticated Candidate Login Link"
                        >
                          Copy Login Link
                        </button>
                        <button
                          onClick={() => {
                            setEditingInterview(item);
                            setIsCreateModalOpen(true);
                          }}
                          className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-[#1646E5] flex items-center justify-center cursor-pointer"
                          title="Edit Interview"
                          aria-label="Edit Interview"
                        >
                          <Icon icon="solar:pen-new-square-linear" className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setActiveSessionDetail(item)}
                          className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
                          title="Inspect Session"
                        >
                          <Icon icon="solar:eye-linear" className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteSingle(item.id)}
                          className="w-8 h-8 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 flex items-center justify-center cursor-pointer"
                          title="Delete"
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
        </>
      )}

      <InterviewModal
        isOpen={isCreateModalOpen}
        editingInterview={editingInterview}
        onClose={() => {
          setIsCreateModalOpen(false);
          setEditingInterview(null);
        }}
        onSave={handleSaveInterview}
      />

      {activeSessionDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">{activeSessionDetail.name}</h3>
                <p className="text-xs font-mono text-[#1646E5]">{activeSessionDetail.interviewCode}</p>
              </div>
              <button
                onClick={() => setActiveSessionDetail(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <Icon icon="solar:close-circle-bold" className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900 text-white font-mono text-xs space-y-2">
              <p>Status: {activeSessionDetail.status.toUpperCase()}</p>
              <p>Summary: {activeSessionDetail.proctoringSummary}</p>
              {activeSessionDetail.terminationReason && (
                <p className="text-red-400">Termination: {activeSessionDetail.terminationReason}</p>
              )}
              <p>Products: {(activeSessionDetail.products || []).join(', ')}</p>
              <p>Auto-Disable After Test: {activeSessionDetail.autoDisableAfterTest ? 'YES' : 'NO'}</p>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setActiveSessionDetail(null)}
                className="px-5 py-2 rounded-xl bg-[#1646E5] text-white text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      <DeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        title={
          deleteTarget?.type === 'bulk'
            ? `Delete ${deleteTarget.count} Selected Interview(s)?`
            : 'Delete Interview Session?'
        }
        description={
          deleteTarget?.type === 'bulk'
            ? `Are you sure you want to permanently delete all ${deleteTarget.count} selected interview sessions? This action cannot be undone.`
            : `Are you sure you want to permanently delete ${deleteTarget?.label || 'this interview session'}? This action cannot be undone.`
        }
        confirmLabel="Delete"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
