'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';

export const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    title: 'AI Interview Completed',
    description: 'Sarah Jenkins completed Senior AI Developer assessment with 94% technical score and 100% focus integrity.',
    time: '12m ago',
    date: 'Nov 29, 2026',
    icon: 'solar:videocamera-record-bold',
    iconColor: 'bg-blue-50 text-[#1646E5]',
    isUnread: true,
    category: 'interview',
  },
  {
    id: 2,
    title: 'New Candidate Registered',
    description: 'David Mitchell registered for the ML Platform Lead assessment via Greenhouse webhook.',
    time: '1h ago',
    date: 'Nov 29, 2026',
    icon: 'solar:user-check-bold',
    iconColor: 'bg-emerald-50 text-emerald-600',
    isUnread: true,
    category: 'candidate',
  },
  {
    id: 3,
    title: 'Proctoring Focus Alert',
    description: 'Secondary display anomaly detected during Interview Session #2491. Auto-flagged for recruiter review.',
    time: '3h ago',
    date: 'Nov 29, 2026',
    icon: 'solar:shield-warning-bold',
    iconColor: 'bg-amber-50 text-amber-600',
    isUnread: true,
    category: 'security',
  },
  {
    id: 4,
    title: 'Candidate Scorecard Generated',
    description: 'Automated candidate scorecard for Alex Kumar is verified and ready for ATS synchronization.',
    time: '5h ago',
    date: 'Nov 29, 2026',
    icon: 'solar:document-text-bold',
    iconColor: 'bg-purple-50 text-purple-600',
    isUnread: true,
    category: 'scorecard',
  },
  {
    id: 5,
    title: 'Profile Auto-Disable Notice',
    description: 'Candidate profile for Thomas Wright reached its 24-hour limit and was moved to Archived Profiles.',
    time: '1d ago',
    date: 'Nov 28, 2026',
    icon: 'solar:clock-circle-bold',
    iconColor: 'bg-slate-100 text-slate-600',
    isUnread: false,
    category: 'system',
  },
  {
    id: 6,
    title: 'Weekly Interview Report Ready',
    description: 'Weekly talent analytics summary: 84 candidates screened with 42% average reduction in time-to-hire.',
    time: '2d ago',
    date: 'Nov 27, 2026',
    icon: 'solar:chart-2-bold',
    iconColor: 'bg-blue-50 text-[#1646E5]',
    isUnread: false,
    category: 'report',
  },
];

export default function NotificationsView() {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [filter, setFilter] = useState('all'); // 'all' | 'unread'

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isUnread: false })));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const filtered = notifications.filter((n) => {
    if (filter === 'unread') return n.isUnread;
    return true;
  });

  const unreadCount = notifications.filter((n) => n.isUnread).length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 font-medium mb-1">
            <Link href="/company/dashboard" className="hover:text-[#1646E5] transition-colors">
              Dashboard
            </Link>
            <span>/</span>
            <span className="text-slate-700">Notifications</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Notification Center
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-[#1646E5] text-xs font-semibold hover:bg-slate-50 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Icon icon="solar:check-read-linear" className="w-4 h-4" />
              <span>Mark all as read</span>
            </button>
          )}

          {notifications.length > 0 && (
            <button
              onClick={clearAll}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-semibold hover:text-red-600 hover:bg-red-50 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Icon icon="solar:trash-bin-trash-linear" className="w-4 h-4" />
              <span>Clear all</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 pb-3">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            filter === 'all'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          All Notifications ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            filter === 'unread'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          <span>Unread Only</span>
          {unreadCount > 0 && (
            <span className="w-2 h-2 rounded-full bg-[#FF5412]" />
          )}
        </button>
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.03)] divide-y divide-slate-100 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-500 space-y-2">
            <Icon icon="solar:bell-bing-linear" className="w-10 h-10 mx-auto text-slate-300" />
            <p className="font-semibold text-sm">No notifications found</p>
            <p className="text-xs text-slate-400">You are all caught up with candidate and interview events!</p>
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className={`p-5 flex items-start justify-between gap-4 transition-colors ${
                item.isUnread ? 'bg-blue-50/20' : 'hover:bg-slate-50/60'
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Icon Only as specified */}
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${item.iconColor} shadow-2xs`}>
                  <Icon icon={item.icon} className="w-5 h-5" />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                      {item.title}
                    </h4>
                    {item.isUnread && (
                      <span className="w-2 h-2 rounded-full bg-[#FF5412]" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed max-w-xl">
                    {item.description}
                  </p>
                  <p className="text-[11px] text-slate-400 font-medium pt-1">
                    {item.time} • {item.date}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-slate-400">
                <Icon icon="solar:alt-arrow-right-linear" className="w-4 h-4" />
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
