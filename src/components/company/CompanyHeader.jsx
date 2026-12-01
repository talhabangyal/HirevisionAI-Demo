'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Icon } from '@iconify/react';

export default function CompanyHeader({
  onToggleMobileSidebar,
  searchPlaceholder = 'Search Candidate, Role, Interview ID...',
}) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [user, setUser] = useState(null);
  const [company, setCompany] = useState(null);
  const [notifications, setNotifications] = useState([]);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const loadHeaderData = () => {
    fetch('/api/auth/me', { credentials: 'include', cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) setUser(data.user);
        if (data?.company) setCompany(data.company);
      })
      .catch(() => {});

    fetch('/api/company/notifications', { credentials: 'include', cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { notifications: [] }))
      .then((data) => {
        if (Array.isArray(data.notifications)) {
          setNotifications(data.notifications.slice(0, 4));
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadHeaderData();
    const handleRefresh = () => loadHeaderData();
    window.addEventListener('hv_company_updated', handleRefresh);
    return () => window.removeEventListener('hv_company_updated', handleRefresh);
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await fetch('/api/company/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAllRead: true }),
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, isUnread: false })));
    } catch {}
  };

  const handleSignOut = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setProfileOpen(false);
    router.push('/auth/login');
    router.refresh();
  };

  const hasUnread = notifications.some((n) => n.isUnread);
  const displayName = user ? `${user.firstName} ${user.lastName}` : 'Loading...';
  const displayRole = user ? user.jobTitle || company?.name || user.role : '';
  const displayEmail = user?.email || '';
  const avatarSrc = user?.avatarUrl || '/company-profile/company-avatar-1.svg';
  const companyLogo = company?.logoUrl || '/logo/hirevision-logo.svg';

  return (
    <header className="w-full bg-white border-b border-slate-200/80 px-4 sm:px-8 py-3.5 sticky top-0 z-30 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileSidebar}
          className="md:hidden w-9 h-9 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
          aria-label="Toggle Menu"
        >
          <Icon icon="solar:hamburger-menu-linear" className="w-5 h-5" />
        </button>

        <Link href="/company/dashboard" className="flex items-center gap-2">
          <Image
            src={companyLogo}
            alt={company?.name || 'HireVision AI'}
            width={132}
            height={30}
            className="h-7 w-auto object-contain"
          />
        </Link>
      </div>

      {/* Search */}
      <div className="hidden md:flex flex-1 max-w-md relative">
        <Icon
          icon="solar:magnifer-linear"
          className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full pl-9 pr-4 py-2 rounded-full bg-slate-50 border border-slate-200/80 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1646E5]"
        />
      </div>

      {/* Right Icons */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotificationsOpen((o) => !o)}
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center relative cursor-pointer"
            aria-label="Notifications"
          >
            <Icon icon="solar:bell-linear" className="w-5 h-5 text-slate-600" />
            {hasUnread && (
              <span className="w-2 h-2 rounded-full bg-[#FF5412] absolute top-2 right-2" />
            )}
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">Notifications</span>
                {hasUnread && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-[11px] font-bold text-[#1646E5] hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="p-6 text-center text-xs text-slate-400">
                    No notifications yet.
                  </p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-3.5 flex items-start gap-3 ${n.isUnread ? 'bg-blue-50/40' : ''}`}
                    >
                      <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#1646E5] flex items-center justify-center shrink-0">
                        <Icon icon={n.icon || 'solar:bell-bold'} className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{n.title}</p>
                        <p className="text-[11px] text-slate-500 line-clamp-2">{n.description}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="p-2.5 border-t border-slate-100 bg-slate-50 text-center">
                <Link
                  href="/company/notifications"
                  onClick={() => setNotificationsOpen(false)}
                  className="text-xs font-bold text-[#1646E5] hover:underline"
                >
                  View all notifications
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen((o) => !o)}
            className="flex items-center gap-2.5 pl-1 pr-2.5 py-1 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Image
              src={avatarSrc}
              alt={displayName}
              width={36}
              height={36}
              className="w-8 h-8 rounded-full object-cover border border-slate-200"
            />
            <div className="hidden xl:block text-left">
              <p className="text-xs font-bold text-slate-900 leading-tight">{displayName}</p>
              <p className="text-[10px] text-slate-500 font-medium">{displayRole}</p>
            </div>
            <Icon
              icon="solar:alt-arrow-down-linear"
              className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                profileOpen ? 'rotate-180 text-[#1646E5]' : ''
              }`}
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden z-50">
              <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center gap-3">
                <Image
                  src={avatarSrc}
                  alt={displayName}
                  width={40}
                  height={40}
                  className="w-10 h-10 rounded-full object-cover border border-slate-200"
                />
                <div className="min-w-0">
                  <h5 className="text-xs font-bold text-slate-900 truncate">{displayName}</h5>
                  <p className="text-[11px] text-slate-500 truncate">{displayEmail}</p>
                </div>
              </div>

              <div className="p-2 space-y-1">
                <Link
                  href="/company/profile"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800 hover:text-[#1646E5] hover:bg-blue-50/70"
                >
                  <Icon icon="solar:user-circle-bold" className="w-4 h-4 text-slate-400" />
                  <span>My Profile & Account</span>
                </Link>
                <Link
                  href="/company/subscription"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800 hover:text-[#1646E5] hover:bg-blue-50/70"
                >
                  <Icon icon="solar:card-recive-bold" className="w-4 h-4 text-slate-400" />
                  <span>Subscription & Invoices</span>
                </Link>
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Icon icon="solar:logout-2-linear" className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
