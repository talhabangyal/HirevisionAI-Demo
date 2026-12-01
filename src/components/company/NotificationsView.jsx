'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';

export default function NotificationsView() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/company/notifications');
      const data = await res.json();
      if (res.ok && Array.isArray(data.notifications)) {
        setNotifications(data.notifications);
      }
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkAllRead = async () => {
    await fetch('/api/company/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAllRead: true }),
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, isUnread: false })));
  };

  const handleClearAll = async () => {
    if (!confirm('Clear all notifications?')) return;
    await fetch('/api/company/notifications', { method: 'DELETE' });
    setNotifications([]);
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

      <div className="space-y-3">
        {loading ? (
          <div className="p-10 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-400">
            Loading notifications...
          </div>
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
    </div>
  );
}
