'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import DeleteConfirmModal from './DeleteConfirmModal';
import { apiFetch } from '@/components/common/apiFetch';
import { CompanyNotificationsSkeleton } from '@/components/common/Skeletons';

export default function NotificationsView() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    const res = await apiFetch('/api/company/notifications');
    if (res.aborted) return;
    if (!res.ok) {
      setError(res.error || 'Failed to load notifications.');
      setNotifications([]);
    } else if (Array.isArray(res.data?.notifications)) {
      setNotifications(res.data.notifications);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkAllRead = async () => {
    const res = await apiFetch('/api/company/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAllRead: true }),
    });
    if (res.ok) {
      setNotifications((prev) => prev.map((n) => ({ ...n, isUnread: false })));
      window.dispatchEvent(new Event('hv_company_updated'));
    }
  };

  const handleClearAll = () => {
    setIsClearModalOpen(true);
  };

  const handleConfirmClearAll = async () => {
    setClearing(true);
    try {
      const res = await apiFetch('/api/company/notifications', { method: 'DELETE' });
      if (res.ok) {
        setNotifications([]);
        window.dispatchEvent(new Event('hv_company_updated'));
      }
      setIsClearModalOpen(false);
    } finally {
      setClearing(false);
    }
  };

  const filtered = notifications.filter((n) => {
    if (filter === 'ALL') return true;
    if (filter === 'UNREAD') return n.isUnread;
    return n.category === filter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Notifications Center
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time candidate, interview, and proctoring alerts stored in PostgreSQL.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleMarkAllRead}
            className="px-4 py-2 rounded-xl bg-blue-50 text-[#1646E5] text-xs font-bold cursor-pointer hover:bg-blue-100"
          >
            Mark all as read
          </button>
          <button
            onClick={handleClearAll}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-bold cursor-pointer hover:bg-slate-50"
          >
            Clear all
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {['ALL', 'UNREAD', 'CANDIDATES', 'AI_SESSIONS', 'PROCTORING', 'SYSTEM'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              filter === tab
                ? 'bg-[#1646E5] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.replace('_', ' ')}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center justify-between gap-2">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadNotifications}
            className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      <div className="space-y-3">
        {loading ? (
          <CompanyNotificationsSkeleton />
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-400">
            No notifications match this filter.
          </div>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              className={`p-5 rounded-2xl bg-white border flex items-start justify-between gap-4 ${
                n.isUnread ? 'border-blue-200 bg-blue-50/20' : 'border-slate-200/80'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1646E5] flex items-center justify-center shrink-0">
                  <Icon icon={n.icon || 'solar:bell-bold'} className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{n.title}</h3>
                  <p className="text-xs text-slate-600 mt-0.5">{n.description}</p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              {n.actionUrl && (
                <Link
                  href={n.actionUrl}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 shrink-0"
                >
                  Open
                </Link>
              )}
            </div>
          ))
        )}
      </div>

      <DeleteConfirmModal
        isOpen={isClearModalOpen}
        title="Clear All Notifications?"
        description="Are you sure you want to permanently clear all notifications from your company inbox? This action cannot be undone."
        confirmLabel="Clear All"
        loading={clearing}
        onCancel={() => setIsClearModalOpen(false)}
        onConfirm={handleConfirmClearAll}
      />
    </div>
  );
}
