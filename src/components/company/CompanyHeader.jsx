'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';

export default function CompanyHeader({ onToggleMobileSidebar, searchPlaceholder = 'Search Candidate, Role, Interview ID...' }) {
  const [searchQuery, setSearchQuery] = useState('');
  
  // Dropdown states
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // 4 Notification items with icons
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'AI Interview Completed',
      description: 'Sarah Jenkins completed Senior AI Developer assessment with 94% score.',
      time: '12m ago',
      icon: 'solar:videocamera-record-bold',
      iconColor: 'bg-blue-50 text-[#1646E5]',
      isUnread: true,
    },
    {
      id: 2,
      title: 'New Candidate Registered',
      description: 'David Mitchell registered for ML Platform Lead assessment.',
      time: '1h ago',
      icon: 'solar:user-check-bold',
      iconColor: 'bg-emerald-50 text-emerald-600',
      isUnread: true,
    },
    {
      id: 3,
      title: 'Proctoring Review Flag',
      description: 'Webcam focus anomaly detected in Session #2491.',
      time: '3h ago',
      icon: 'solar:shield-warning-bold',
      iconColor: 'bg-amber-50 text-amber-600',
      isUnread: true,
    },
    {
      id: 4,
      title: 'Scorecard Generated',
      description: 'Automated candidate scorecard ready for ATS synchronization.',
      time: '5h ago',
      icon: 'solar:document-text-bold',
      iconColor: 'bg-purple-50 text-purple-600',
      isUnread: true,
    },
  ]);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Dynamic Company Logo (updated from Company Details page)
  const [companyLogo, setCompanyLogo] = useState(null);
  const [companyName, setCompanyName] = useState('HireVision');

  useEffect(() => {
    const handleCompanyUpdate = () => {
      try {
        const savedLogo = localStorage.getItem('hv_company_logo');
        const savedName = localStorage.getItem('hv_company_name');
        if (savedLogo) setCompanyLogo(savedLogo);
        if (savedName) setCompanyName(savedName);
      } catch (e) {
        // Safe localStorage access
      }
    };

    window.addEventListener('hv_company_updated', handleCompanyUpdate);
    return () => window.removeEventListener('hv_company_updated', handleCompanyUpdate);
  }, []);

  // Close dropdowns when clicking outside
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

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isUnread: false })));
  };

  const hasUnread = notifications.some((n) => n.isUnread);

  return (
    <header className="w-full bg-white border-b border-slate-200/80 px-4 sm:px-8 py-3.5 sticky top-0 z-30 flex items-center justify-between gap-4">
      
      {/* Left: Mobile hamburger + Brand Title */}
      <div className="flex items-center gap-3">
        {/* Mobile menu toggle */}
        <button
          onClick={onToggleMobileSidebar}
          className="p-2 -ml-2 rounded-lg text-slate-600 hover:text-[#1646E5] hover:bg-slate-100 md:hidden cursor-pointer"
          aria-label="Toggle Navigation"
        >
          <Icon icon="solar:hamburger-menu-linear" className="w-6 h-6" />
        </button>

        {/* Company Brand Logo */}
        <Link href="/company/dashboard" className="flex items-center gap-2 group cursor-pointer">
          {companyLogo ? (
            <div className="relative h-8 max-w-[140px] flex items-center">
              <Image
                src={companyLogo}
                alt={companyName || 'Company Logo'}
                width={120}
                height={32}
                className="max-h-8 w-auto object-contain"
                unoptimized
              />
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="text-lg sm:text-xl font-black tracking-tight text-[#1646E5] uppercase font-sans">
                {companyName || 'HIREVISION'}
              </span>
              <span className="w-2 h-2 rounded-full bg-[#FF5412] -ml-0.5 mt-1 animate-pulse" />
            </div>
          )}
          <span className="hidden sm:inline-block text-[11px] font-bold text-slate-400 border-l border-slate-200 pl-2 ml-1 uppercase tracking-wider">
            Enterprise Portal
          </span>
        </Link>
      </div>

      {/* Center/Right: Search Input Field */}
      <div className="flex-1 max-w-sm md:max-w-md hidden sm:block">
        <div className="relative">
          <Icon
            icon="solar:magnifer-linear"
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full bg-[#F3F6FB] hover:bg-slate-100 focus:bg-white text-xs text-slate-800 placeholder-slate-400 pl-9 pr-4 py-2.5 rounded-full border border-slate-200/60 focus:outline-none focus:border-[#1646E5] focus:ring-2 focus:ring-[#1646E5]/10 transition-all"
          />
        </div>
      </div>

      {/* Right: Notification Dropdown & Profile Dropdown */}
      <div className="flex items-center gap-3 sm:gap-4">
        
        {/* Notification Bell with Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => {
              setNotificationsOpen(!notificationsOpen);
              setProfileOpen(false);
            }}
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center transition-colors relative cursor-pointer"
            aria-label="Notifications"
          >
            <Icon icon="solar:bell-bing-linear" className="w-4 h-4 text-slate-700" />
            {hasUnread && (
              <span className="w-2 h-2 rounded-full bg-[#FF5412] absolute top-1.5 right-1.5 ring-2 ring-white" />
            )}
          </button>

          {/* Notifications Dropdown Card */}
          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-92 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden z-50 text-slate-900 animate-fade-in">
              
              {/* Dropdown Header */}
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-slate-900">
                    Notifications
                  </h4>
                  {hasUnread && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FF5412] text-white">
                      {notifications.filter((n) => n.isUnread).length}
                    </span>
                  )}
                </div>

                {/* Mark All Read Button */}
                <button
                  onClick={handleMarkAllRead}
                  className="text-[11px] font-semibold text-[#1646E5] hover:text-[#1238BE] hover:underline cursor-pointer"
                >
                  Mark all as read
                </button>
              </div>

              {/* 4 Notification Items (Icon Only for every notification as requested) */}
              <div className="divide-y divide-slate-100 max-h-84 overflow-y-auto">
                {notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`p-3.5 flex items-start gap-3 hover:bg-slate-50/80 transition-colors ${
                      item.isUnread ? 'bg-blue-50/30' : ''
                    }`}
                  >
                    {/* Icon Only Badge */}
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${item.iconColor} shadow-2xs`}>
                      <Icon icon={item.icon} className="w-4 h-4" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {item.title}
                        </p>
                        <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">
                          {item.time}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium leading-relaxed mt-0.5 line-clamp-2">
                        {item.description}
                      </p>
                    </div>

                    {item.isUnread && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#FF5412] mt-1.5 shrink-0" />
                    )}
                  </div>
                ))}
              </div>

              {/* Dropdown Footer: Redirects to /company/notifications */}
              <div className="p-2.5 bg-slate-50 border-t border-slate-100 text-center">
                <Link
                  href="/company/notifications"
                  onClick={() => setNotificationsOpen(false)}
                  className="block w-full py-1.5 text-xs font-bold text-[#1646E5] hover:text-[#1238BE] hover:underline cursor-pointer transition-colors"
                >
                  View all notifications →
                </Link>
              </div>

            </div>
          )}
        </div>

        {/* User Profile Pill with Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => {
              setProfileOpen(!profileOpen);
              setNotificationsOpen(false);
            }}
            className="flex items-center gap-2.5 pl-2 border-l border-slate-200 cursor-pointer hover:opacity-90 transition-opacity"
            aria-label="User Profile Menu"
          >
            <Image
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
              alt="Sarah Jenkins"
              width={36}
              height={36}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-slate-200"
            />
            <div className="hidden xl:block text-left">
              <p className="text-xs font-bold text-slate-900 leading-tight">
                Sarah Jenkins
              </p>
              <p className="text-[10px] text-slate-500 font-medium">
                Talent Acquisition Lead
              </p>
            </div>
            <Icon
              icon="solar:alt-arrow-down-linear"
              className={`w-3.5 h-3.5 text-slate-400 transition-transform ${profileOpen ? 'rotate-180 text-[#1646E5]' : ''}`}
            />
          </button>

          {/* Profile Dropdown Menu (Contains Profile Page Link Only as requested) */}
          {profileOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden z-50 text-slate-900 animate-fade-in">
              
              {/* User Bio Header */}
              <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center gap-3">
                <Image
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
                  alt="Sarah Jenkins"
                  width={40}
                  height={40}
                  className="w-10 h-10 rounded-full object-cover border border-slate-200"
                />
                <div className="min-w-0">
                  <h5 className="text-xs font-bold text-slate-900 truncate">
                    Sarah Jenkins
                  </h5>
                  <p className="text-[11px] text-slate-500 truncate">
                    sarah.jenkins@hirevision.ai
                  </p>
                </div>
              </div>

              {/* Profile & Account Links */}
              <div className="p-2 space-y-1">
                <Link
                  href="/company/profile"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800 hover:text-[#1646E5] hover:bg-blue-50/70 transition-colors cursor-pointer group"
                >
                  <Icon icon="solar:user-circle-bold" className="w-4 h-4 text-slate-400 group-hover:text-[#1646E5] transition-colors" />
                  <span>My Profile & Account</span>
                </Link>
                <Link
                  href="/company/subscription"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800 hover:text-[#1646E5] hover:bg-blue-50/70 transition-colors cursor-pointer group"
                >
                  <Icon icon="solar:card-recive-bold" className="w-4 h-4 text-slate-400 group-hover:text-[#1646E5] transition-colors" />
                  <span>Subscription & Invoices</span>
                </Link>
              </div>

            </div>
          )}
        </div>

      </div>

    </header>
  );
}
