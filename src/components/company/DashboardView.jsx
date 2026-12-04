'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import { apiFetch } from '@/components/common/apiFetch';
import { CompanyDashboardSkeleton } from '@/components/common/Skeletons';
import { useCompanySession } from '@/components/company/CompanySessionContext';

export default function DashboardView() {
  const { company } = useCompanySession();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    const res = await apiFetch('/api/company/dashboard');
    if (res.aborted) return;
    if (!res.ok) {
      setError(res.error || 'Failed to load live analytics.');
    } else {
      setData(res.data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      const res = await apiFetch('/api/company/dashboard');
      if (cancelled || res.aborted) return;
      if (!res.ok) {
        setError(res.error || 'Failed to load live analytics.');
      } else {
        setData(res.data);
      }
      setLoading(false);
    }
    init();
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = data?.stats || {
    totalCandidates: 0,
    activeCandidates: 0,
    activeReviewers: 0,
    totalInterviews: 0,
    runningCount: 0,
    pendingCount: 0,
    completedCount: 0,
    terminatedCount: 0,
    openFlagsCount: 0,
  };

  const dist = data?.scoreDistribution || {
    strongHireCount: 0,
    technicalPassCount: 0,
    needsReviewCount: 0,
    belowThresholdCount: 0,
    totalScored: 0,
  };

  const upcomingSessions = data?.upcomingSessions || [];
  const openFlags = data?.openFlags || [];

  const totalScored = Math.max(1, dist.totalScored);
  const scoreBars = [
    {
      label: 'Strong Hire (85%+)',
      count: dist.strongHireCount,
      percent: Math.round((dist.strongHireCount / totalScored) * 100),
      color: 'bg-[#1646E5]',
    },
    {
      label: 'Technical Pass (70–84%)',
      count: dist.technicalPassCount,
      percent: Math.round((dist.technicalPassCount / totalScored) * 100),
      color: 'bg-emerald-500',
    },
    {
      label: 'Needs Reviewer Audit (50–69%)',
      count: dist.needsReviewCount,
      percent: Math.round((dist.needsReviewCount / totalScored) * 100),
      color: 'bg-[#FF5412]',
    },
    {
      label: 'Below Threshold (<50%)',
      count: dist.belowThresholdCount,
      percent: Math.round((dist.belowThresholdCount / totalScored) * 100),
      color: 'bg-red-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Live Enterprise Operations
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-0.5">
            {company?.name || 'HireVision'} Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/company/candidate"
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold"
          >
            Add Candidate
          </Link>
          <Link
            href="/company/interview"
            className="px-4 py-2 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-bold shadow-xs"
          >
            Schedule Interview
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadDashboard}
            className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 cursor-pointer shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <CompanyDashboardSkeleton />
      ) : (
        <>
      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-1">
          <p className="text-xs font-bold text-slate-500">Active Candidates</p>
          <p className="text-3xl font-black text-slate-900">
            {loading ? '—' : stats.activeCandidates}
          </p>
          <p className="text-[11px] text-slate-400">of {stats.totalCandidates} total linked</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-1">
          <p className="text-xs font-bold text-slate-500">Live Running Interviews</p>
          <p className="text-3xl font-black text-emerald-600">
            {loading ? '—' : stats.runningCount}
          </p>
          <p className="text-[11px] text-slate-400">{stats.pendingCount} pending scheduled</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-1">
          <p className="text-xs font-bold text-slate-500">Completed Scorecards</p>
          <p className="text-3xl font-black text-[#1646E5]">
            {loading ? '—' : stats.completedCount}
          </p>
          <p className="text-[11px] text-slate-400">{stats.terminatedCount} auto-terminated</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-1">
          <p className="text-xs font-bold text-slate-500">Open Proctoring Flags</p>
          <p className="text-3xl font-black text-[#FF5412]">
            {loading ? '—' : stats.openFlagsCount}
          </p>
          <p className="text-[11px] text-slate-400">{stats.activeReviewers} active reviewers</p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Middle: Score Distribution & Pipeline */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              AI Scorecard Distribution
            </h2>
            <span className="text-xs text-slate-400 font-semibold">
              {dist.totalScored} evaluated
            </span>
          </div>

          <div className="space-y-4">
            {scoreBars.map((bar) => (
              <div key={bar.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">{bar.label}</span>
                  <span className="font-mono text-slate-500">
                    {bar.count} ({bar.percent}%)
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${bar.color}`}
                    style={{ width: `${bar.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Upcoming / Live Sessions */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Active & Scheduled Sessions</h2>
            <Link href="/company/interview" className="text-xs font-bold text-[#1646E5] hover:underline">
              See All Sessions →
            </Link>
          </div>

          {upcomingSessions.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              No running or scheduled interviews yet.
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingSessions.map((s) => (
                <div
                  key={s.id}
                  className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-100 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{s.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {s.candidateName} • {s.date} {s.time} ({s.duration}m)
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-50 text-[#1646E5] shrink-0">
                    {s.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Separate Section: Proctoring Flags Requiring Review */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Proctoring Flags Requiring Review</h2>
          <Icon icon="solar:shield-warning-bold" className="w-4 h-4 text-[#FF5412]" />
        </div>

        {openFlags.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            No unresolved proctoring flags.
          </p>
        ) : (
          <div className="space-y-3">
            {openFlags.map((flag) => (
              <div
                key={flag.id}
                className="p-3.5 rounded-2xl bg-amber-50/50 border border-amber-200/80 flex items-start gap-3"
              >
                <Image
                  src={flag.candidateAvatar || '/candidate-profile/default.svg'}
                  alt={flag.candidateName}
                  width={32}
                  height={32}
                  className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900">
                    {flag.candidateName} • <span className="text-[#FF5412]">{flag.flagType}</span>
                  </p>
                  <p className="text-[11px] text-slate-600 mt-0.5">{flag.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
        </>
      )}
    </div>
  );
}
