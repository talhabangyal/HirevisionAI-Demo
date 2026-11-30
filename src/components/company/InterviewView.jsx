'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import InterviewModal from './InterviewModal';
import {
  INITIAL_INTERVIEWS,
  INTERVIEW_POSITIONS,
  INTERVIEW_COMPLEXITIES,
  getStoredInterviews,
  saveStoredInterviews,
} from './interviewUtils';

export default function InterviewView() {
  const [interviews, setInterviews] = useState(INITIAL_INTERVIEWS);
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'running' | 'pending' | 'completed'
  const [searchQuery, setSearchQuery] = useState('');
  const [positionFilter, setPositionFilter] = useState('All');
  const [complexityFilter, setComplexityFilter] = useState('All');

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [activeSessionDetail, setActiveSessionDetail] = useState(null); // for live monitor / scorecard preview
  const [toastMessage, setToastMessage] = useState(null);

  // Load from localStorage on mount
  useEffect(() => {
    const loaded = getStoredInterviews();
    setInterviews(loaded);

    const handleUpdate = (e) => {
      if (e?.detail?.interviews) {
        setInterviews(e.detail.interviews);
      }
    };
    window.addEventListener('hv_interviews_updated', handleUpdate);
    return () => window.removeEventListener('hv_interviews_updated', handleUpdate);
  }, []);

  const updateInterviews = (next) => {
    setInterviews(next);
    saveStoredInterviews(next);
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Filter interviews
  const filteredInterviews = interviews.filter((item) => {
    // Tab filter
    if (activeTab === 'running' && item.status !== 'running') return false;
    if (activeTab === 'pending' && item.status !== 'pending') return false;
    if (activeTab === 'completed' && item.status !== 'completed') return false;

    // Position filter
    if (positionFilter !== 'All' && item.position !== positionFilter) return false;

    // Complexity filter
    if (complexityFilter !== 'All' && item.complexity !== complexityFilter) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const candName = `${item.candidate?.firstName} ${item.candidate?.lastName}`.toLowerCase();
      const candEmail = (item.candidate?.email || '').toLowerCase();
      const candId = (item.candidate?.id || '').toLowerCase();
      const intName = item.name.toLowerCase();
      const intId = item.id.toLowerCase();
      const pos = item.position.toLowerCase();

      return (
        candName.includes(q) ||
        candEmail.includes(q) ||
        candId.includes(q) ||
        intName.includes(q) ||
        intId.includes(q) ||
        pos.includes(q)
      );
    }

    return true;
  });

  const runningCount = interviews.filter((i) => i.status === 'running').length;
  const pendingCount = interviews.filter((i) => i.status === 'pending').length;
  const completedCount = interviews.filter((i) => i.status === 'completed').length;

  // Selection handlers
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(filteredInterviews.map((i) => i.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    if (confirm(`Delete all (${selectedIds.length}) selected interview sessions?`)) {
      const next = interviews.filter((i) => !selectedIds.includes(i.id));
      updateInterviews(next);
      setSelectedIds([]);
      showToast('Selected interview sessions removed.');
    }
  };

  const handleDeleteSingle = (id) => {
    if (confirm('Are you sure you want to cancel and delete this interview session?')) {
      const next = interviews.filter((i) => i.id !== id);
      updateInterviews(next);
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      showToast('Interview session deleted.');
    }
  };

  const handleCreateInterviews = (newInterviews) => {
    const next = [...newInterviews, ...interviews];
    updateInterviews(next);
    setIsCreateModalOpen(false);
    showToast(
      `Successfully scheduled ${newInterviews.length} interview${
        newInterviews.length > 1 ? 's' : ''
      }!`
    );
  };

  // Helper for complexity badge color
  const getComplexityBadge = (level) => {
    if (level === 'Easy') {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (level === 'Medium') {
      return 'bg-blue-50 text-[#1646E5] border-blue-200';
    }
    return 'bg-purple-50 text-purple-700 border-purple-200';
  };

  return (
    <div className="w-full mx-auto px-4 sm:px-8 py-8 space-y-8">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl bg-slate-900 text-white shadow-2xl flex items-center gap-3 border border-slate-700 animate-slide-up">
          <Icon icon="solar:check-circle-bold" className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs sm:text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1646E5] text-[11px] font-bold uppercase tracking-wider mb-2">
            <span className="w-2 h-2 rounded-full bg-[#1646E5] animate-pulse" />
            <span>Autonomous AI Interview Orchestration</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            AI Interview Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Monitor live running AI interviews in real time, configure automated multi-candidate voice assessments by job post, manage complexity & duration, and review certified scorecards.
          </p>
        </div>

        {/* Action Button: Create Interview */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-bold transition-all flex items-center gap-2 shadow-md shadow-blue-600/20 cursor-pointer active:scale-95"
          >
            <Icon icon="solar:videocamera-record-bold" className="w-4 h-4 text-[#FF5412]" />
            <span>Create New Interview</span>
          </button>
        </div>
      </div>

      {/* 4 Metrics Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Card 1: Running Sessions */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Live AI Sessions</span>
            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              <span>Live Now</span>
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-600">{runningCount}</span>
            <span className="text-xs text-slate-400 font-bold">Interviews In-Progress</span>
          </div>

          <p className="text-[11px] text-slate-400">
            Real-time multimodal speech & proctoring active.
          </p>
        </div>

        {/* Card 2: Pending / Scheduled */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Pending / Scheduled</span>
            <span className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Icon icon="solar:clock-circle-bold" className="w-4 h-4" />
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-amber-600">{pendingCount}</span>
            <span className="text-xs text-slate-400 font-bold">Awaiting Candidate</span>
          </div>

          <p className="text-[11px] text-slate-400">
            Invitations dispatched & calibration links active.
          </p>
        </div>

        {/* Card 3: Completed Interviews */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Completed & Certified</span>
            <span className="w-7 h-7 rounded-lg bg-blue-50 text-[#1646E5] flex items-center justify-center">
              <Icon icon="solar:diploma-verified-bold" className="w-4 h-4" />
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{completedCount}</span>
            <span className="text-xs text-[#1646E5] font-bold">Scorecards Ready</span>
          </div>

          <p className="text-[11px] text-slate-400">
            Evaluated by rubrics & synced with ATS.
          </p>
        </div>

        {/* Card 4: Product Capabilities */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">AI Product Engines</span>
            <span className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <Icon icon="solar:cpu-bolt-bold" className="w-4 h-4" />
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">4 / 4</span>
            <span className="text-xs text-slate-400 font-bold">Suites Active</span>
          </div>

          <p className="text-[11px] text-slate-400">
            H-Voice, H-Screen, H-Shield & H-Route enabled.
          </p>
        </div>

      </div>

      {/* Control Bar: Status Tabs, Search, Filters & Bulk Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        
        {/* Left: Tab Switcher (All, Running, Pending, Completed) */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <span>All Sessions</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-200 text-slate-700">
              {interviews.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('running')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'running'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            <span>Running</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-100 text-emerald-800">
              {runningCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('pending')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'pending'
                ? 'bg-white text-amber-700 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <span>Pending</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-100 text-amber-800">
              {pendingCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('completed')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'completed'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <span>Completed</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-blue-100 text-[#1646E5]">
              {completedCount}
            </span>
          </button>
        </div>

        {/* Right: Search + Filters + Bulk Delete */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Search Box */}
          <div className="relative min-w-[220px] sm:w-60">
            <Icon
              icon="solar:magnifer-linear"
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search candidate, role, ID..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1646E5]"
            />
          </div>

          {/* Position Filter */}
          <select
            value={positionFilter}
            onChange={(e) => setPositionFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#1646E5] cursor-pointer"
          >
            <option value="All">All Posts</option>
            {INTERVIEW_POSITIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          {/* Complexity Filter */}
          <select
            value={complexityFilter}
            onChange={(e) => setComplexityFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#1646E5] cursor-pointer"
          >
            <option value="All">All Complexities</option>
            {INTERVIEW_COMPLEXITIES.map((c) => (
              <option key={c.level} value={c.level}>
                {c.level}
              </option>
            ))}
          </select>

          {/* Bulk Delete */}
          {selectedIds.length > 0 && (
            <button
              onClick={handleDeleteSelected}
              className="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border border-red-200 shadow-xs"
            >
              <Icon icon="solar:trash-bin-trash-bold" className="w-3.5 h-3.5" />
              <span>Delete ({selectedIds.length})</span>
            </button>
          )}

        </div>

      </div>

      {/* Main Interviews Table: Desktop */}
      <div className="hidden md:block rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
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
                    onChange={handleSelectAll}
                    className="rounded text-[#1646E5] focus:ring-[#1646E5]"
                  />
                </th>
                <th className="px-5 py-3.5">Candidate</th>
                <th className="px-5 py-3.5">Interview Session</th>
                <th className="px-5 py-3.5">Complexity</th>
                <th className="px-5 py-3.5">Schedule & Duration</th>
                <th className="px-5 py-3.5">AI Products</th>
                <th className="px-5 py-3.5">Status & Telemetry</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
              {filteredInterviews.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    <Icon icon="solar:videocamera-record-linear" className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="font-bold text-slate-600 text-sm">No interview sessions found</p>
                    <p className="text-xs text-slate-400 mt-1">Click "Create New Interview" to schedule AI interviews for your candidates.</p>
                  </td>
                </tr>
              ) : (
                filteredInterviews.map((item) => {
                  const isChecked = selectedIds.includes(item.id);
                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-50/70 transition-colors ${
                        isChecked ? 'bg-blue-50/40' : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="px-5 py-4">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleSelectRow(item.id)}
                          className="rounded text-[#1646E5] focus:ring-[#1646E5]"
                        />
                      </td>

                      {/* Candidate */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Image
                            src={item.candidate?.profileImage || '/candidate-profile/avatar-1.svg'}
                            alt={item.candidate?.firstName || 'Candidate'}
                            width={36}
                            height={36}
                            className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate">
                              {item.candidate?.firstName} {item.candidate?.lastName}
                            </p>
                            <p className="text-[11px] text-slate-400 font-mono truncate">
                              {item.candidate?.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Interview Session */}
                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">{item.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="font-mono text-[10px] text-[#1646E5] font-bold">
                            {item.id}
                          </span>
                          <span className="text-[11px] text-slate-400">• {item.position}</span>
                        </div>
                      </td>

                      {/* Complexity */}
                      <td className="px-5 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getComplexityBadge(
                            item.complexity
                          )}`}
                        >
                          {item.complexity}
                        </span>
                      </td>

                      {/* Schedule & Duration */}
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {item.date} • {item.time}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {item.duration} minutes scheduled
                        </p>
                      </td>

                      {/* AI Products */}
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-1">
                          {item.products.map((p) => (
                            <span
                              key={p}
                              className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-100 text-slate-700"
                            >
                              {p}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Status & Live Telemetry */}
                      <td className="px-5 py-4">
                        {item.status === 'running' && (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                              <span>Live ({item.liveElapsed})</span>
                            </span>
                            <p className="text-[10px] text-slate-400 truncate max-w-[140px]">
                              {item.proctoringSummary}
                            </p>
                          </div>
                        )}

                        {item.status === 'pending' && (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                              <Icon icon="solar:clock-circle-bold" className="w-3 h-3" />
                              <span>Pending Start</span>
                            </span>
                            <p className="text-[10px] text-slate-400">
                              Auto-Disable: {item.autoDisableAfterTest ? 'Enabled' : 'Disabled'}
                            </p>
                          </div>
                        )}

                        {item.status === 'completed' && (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#1646E5] border border-blue-200">
                              <Icon icon="solar:check-circle-bold" className="w-3 h-3" />
                              <span>Completed • Score {item.score}%</span>
                            </span>
                            <p className="text-[10px] text-emerald-600 font-bold">
                              Trust Index: {item.integrityTrustScore || '99.0%'}
                            </p>
                          </div>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {item.status === 'running' && (
                            <button
                              onClick={() => setActiveSessionDetail(item)}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shadow-xs active:scale-95"
                              title="Monitor Live AI Session"
                            >
                              <Icon icon="solar:videocamera-record-bold" className="w-3.5 h-3.5" />
                              <span>Monitor</span>
                            </button>
                          )}

                          {item.status === 'completed' && (
                            <button
                              onClick={() => setActiveSessionDetail(item)}
                              className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1646E5] text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shadow-xs active:scale-95"
                              title="View Scorecard"
                            >
                              <Icon icon="solar:document-text-bold" className="w-3.5 h-3.5" />
                              <span>Scorecard</span>
                            </button>
                          )}

                          {item.status === 'pending' && (
                            <button
                              onClick={() => showToast(`Calibration reminder dispatched to ${item.candidate?.email}`)}
                              className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-[#1646E5] flex items-center justify-center transition-colors cursor-pointer"
                              title="Send Reminder Email"
                            >
                              <Icon icon="solar:letter-linear" className="w-4 h-4" />
                            </button>
                          )}

                          <button
                            onClick={() => handleDeleteSingle(item.id)}
                            className="w-8 h-8 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 flex items-center justify-center transition-colors cursor-pointer"
                            title="Cancel / Delete Session"
                          >
                            <Icon icon="solar:trash-bin-trash-linear" className="w-4 h-4" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Responsive Cards */}
      <div className="block md:hidden space-y-3">
        {filteredInterviews.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400">
            <p className="font-bold text-slate-600">No interview sessions found</p>
          </div>
        ) : (
          filteredInterviews.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Image
                    src={item.candidate?.profileImage || '/candidate-profile/avatar-1.svg'}
                    alt={item.candidate?.firstName || 'Candidate'}
                    width={36}
                    height={36}
                    className="w-9 h-9 rounded-full object-cover border border-slate-200"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      {item.candidate?.firstName} {item.candidate?.lastName}
                    </h4>
                    <p className="font-mono text-[11px] text-[#1646E5] font-bold">{item.id}</p>
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    item.status === 'running'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : item.status === 'completed'
                      ? 'bg-blue-50 text-[#1646E5] border border-blue-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  {item.status.toUpperCase()}
                </span>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-900">{item.name}</p>
                <div className="flex items-center justify-between mt-1 text-[11px] text-slate-500">
                  <span>{item.position} • {item.complexity}</span>
                  <span>{item.duration} mins</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[11px] text-slate-400">{item.date} • {item.time}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveSessionDetail(item)}
                    className="px-3 py-1 rounded-lg bg-blue-50 text-[#1646E5] font-bold text-[11px]"
                  >
                    Details
                  </button>
                  <button
                    onClick={() => handleDeleteSingle(item.id)}
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Icon icon="solar:trash-bin-trash-linear" className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pop-up Modal: Create New Interview */}
      <InterviewModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSave={handleCreateInterviews}
        existingInterviews={interviews}
      />

      {/* Pop-up Dialog: Live Monitor / Scorecard Inspector */}
      {activeSessionDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 sm:p-8 space-y-5 animate-scale-up">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-[#1646E5] flex items-center justify-center font-bold">
                  <Icon icon="solar:videocamera-record-bold" className="w-5 h-5 text-[#FF5412]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {activeSessionDetail.status === 'running'
                      ? 'Live AI Interview Monitor'
                      : 'Completed Scorecard Audit'}
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono">
                    Session ID: {activeSessionDetail.id} • {activeSessionDetail.position}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setActiveSessionDetail(null)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
              >
                <Icon icon="solar:close-circle-bold" className="w-5 h-5" />
              </button>
            </div>

            {/* Candidate & Session Info */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Image
                  src={activeSessionDetail.candidate?.profileImage || '/candidate-profile/avatar-1.svg'}
                  alt={activeSessionDetail.candidate?.firstName || 'Candidate'}
                  width={40}
                  height={40}
                  className="w-10 h-10 rounded-full object-cover border border-slate-200"
                />
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {activeSessionDetail.candidate?.firstName} {activeSessionDetail.candidate?.lastName}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {activeSessionDetail.candidate?.email} • ID: {activeSessionDetail.candidate?.id}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                  activeSessionDetail.status === 'running'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-blue-50 text-[#1646E5] border border-blue-200'
                }`}>
                  {activeSessionDetail.status.toUpperCase()}
                </span>
                <p className="text-[11px] text-slate-400 mt-1">
                  Complexity: {activeSessionDetail.complexity}
                </p>
              </div>
            </div>

            {/* Active Telemetry Simulation Box */}
            <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Multimodal Sensor Telemetry</span>
                </span>
                <span>Duration: {activeSessionDetail.duration}m</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/80 space-y-1">
                <p className="text-emerald-400 font-bold">
                  Status: {activeSessionDetail.proctoringSummary}
                </p>
                {activeSessionDetail.score && (
                  <p className="text-blue-300">
                    Final Certified Score: {activeSessionDetail.score} / 100
                  </p>
                )}
                {activeSessionDetail.liveElapsed && (
                  <p className="text-amber-300">
                    Elapsed Timer: {activeSessionDetail.liveElapsed}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                <span>Auto-Disable Candidate Profile: {activeSessionDetail.autoDisableAfterTest ? 'YES' : 'NO'}</span>
                <span>Products: {activeSessionDetail.products.join(', ')}</span>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveSessionDetail(null)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
              >
                Close Inspector
              </button>
              {activeSessionDetail.status === 'completed' && (
                <button
                  type="button"
                  onClick={() => {
                    showToast('Scorecard PDF and audio transcript downloaded.');
                    setActiveSessionDetail(null);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#1646E5] text-white text-xs font-bold hover:bg-[#1238BE] shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Icon icon="solar:download-square-bold" className="w-4 h-4" />
                  <span>Download Audit PDF</span>
                </button>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
