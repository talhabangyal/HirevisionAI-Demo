'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Icon } from '@iconify/react';
import { useCompanySession } from './CompanySessionContext';

export default function CompanySidebar({
  mobileOpen,
  onCloseMobile,
  expanded = true,
  onToggleExpanded,
}) {
  const pathname = usePathname();
  const { company } = useCompanySession();
  const brandLogo = company?.logoUrl || '/logo/hirevision-logo.svg';

  const navItems = [
    {
      label: 'Dashboard',
      href: '/company/dashboard',
      icon: 'solar:widget-5-bold',
      match: pathname === '/company' || pathname === '/company/dashboard',
    },
    {
      label: 'Candidates',
      href: '/company/candidate',
      icon: 'solar:users-group-rounded-bold',
      match: pathname === '/company/candidate',
    },
    {
      label: 'Reviewers & Users',
      href: '/company/user',
      icon: 'solar:user-hand-up-bold',
      match: pathname === '/company/user',
    },
    {
      label: 'AI Interviews',
      href: '/company/interview',
      icon: 'solar:videocamera-record-bold',
      match: pathname === '/company/interview' || pathname === '/company/interviews',
    },
    {
      label: 'Assessments',
      href: '#',
      icon: 'solar:clipboard-check-bold',
      match: false,
    },
    {
      label: 'Analytics',
      href: '#',
      icon: 'solar:chart-2-bold',
      match: false,
    },
    {
      label: 'Subscription',
      href: '/company/subscription',
      icon: 'solar:card-recive-bold',
      match: pathname === '/company/subscription',
    },
    {
      label: 'Settings',
      href: '/company/settings',
      icon: 'solar:settings-bold',
      match: pathname === '/company/settings',
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Sidebar Container with dynamic width and smooth transitions */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 bg-white border-r border-slate-200/80 flex flex-col justify-between transition-all duration-300 ${
          expanded ? 'w-64 px-4 py-6' : 'w-20 px-3 py-6 items-center'
        } ${
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Top Header / Toggle Section */}
        <div className="flex flex-col gap-6 w-full">
          {expanded ? (
            /* Full View Header: Brand + Collapse Toggle Button */
            <div className="flex items-center justify-between px-1">
              <Link
                href="/"
                className="flex items-center group cursor-pointer"
                title="Return to HireVision Homepage"
              >
                <Image
                  src={brandLogo}
                  alt={company?.name || 'HireVision AI'}
                  width={140}
                  height={32}
                  className="h-8 w-auto object-contain group-hover:opacity-90 transition-opacity"
                  priority
                />
              </Link>

              {/* Sidebar Collapse Toggle Button */}
              <button
                type="button"
                onClick={onToggleExpanded}
                className="w-8 h-8 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                title="Collapse Sidebar"
                aria-label="Collapse Sidebar"
              >
                <Icon icon="solar:sidebar-minimalistic-bold" className="w-4 h-4" />
              </button>
            </div>
          ) : (
            /* Collapsed View Header: Expand Toggle Button (Replaces previous static Link) */
            <div className="flex justify-center w-full">
              <button
                type="button"
                onClick={onToggleExpanded}
                className="w-11 h-11 rounded-2xl bg-[#1646E5] flex items-center justify-center text-white shadow-md hover:bg-[#1238BE] transition-transform active:scale-95 cursor-pointer group relative"
                title="Expand Sidebar (View icon and names)"
                aria-label="Expand Sidebar"
              >
                <Icon icon="solar:sidebar-minimalistic-bold" className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#FF5412] border-2 border-white animate-pulse" />
              </button>
            </div>
          )}

          {/* Navigation Items */}
          <nav className="flex flex-col gap-1.5 w-full">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={onCloseMobile}
                className={`relative group transition-all cursor-pointer flex items-center ${
                  expanded
                    ? `w-full px-3.5 py-3 rounded-2xl gap-3 ${
                        item.match
                          ? 'bg-[#1646E5] text-white shadow-md shadow-blue-600/20 font-bold'
                          : 'text-slate-500 hover:text-[#1646E5] hover:bg-slate-50 font-medium'
                      }`
                    : `w-11 h-11 mx-auto rounded-2xl justify-center ${
                        item.match
                          ? 'bg-[#1646E5] text-white shadow-md shadow-blue-600/20'
                          : 'text-slate-400 hover:text-[#1646E5] hover:bg-slate-50'
                      }`
                }`}
                title={!expanded ? item.label : undefined}
              >
                <Icon
                  icon={item.icon}
                  className={`shrink-0 ${expanded ? 'w-5 h-5' : 'w-5 h-5'}`}
                />

                {expanded && (
                  <span className="text-xs font-semibold whitespace-nowrap">
                    {item.label}
                  </span>
                )}

                {/* Collapsed view hover tooltip */}
                {!expanded && (
                  <span className="hidden md:group-hover:block absolute left-16 px-2.5 py-1 rounded-md bg-slate-900 text-white text-[11px] font-semibold whitespace-nowrap shadow-lg z-50 pointer-events-none">
                    {item.label}
                  </span>
                )}
              </Link>
            ))}
          </nav>
        </div>

        {/* Bottom Actions: Exit Portal */}
        <div className="w-full pt-4 border-t border-slate-100 flex flex-col">
          {expanded ? (
            <Link
              href="/"
              className="w-full px-3.5 py-2.5 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 flex items-center gap-3 transition-colors text-xs font-semibold cursor-pointer"
              title="Exit to Landing Page"
            >
              <Icon icon="solar:logout-2-linear" className="w-5 h-5 shrink-0 text-slate-400" />
              <span>Exit Portal</span>
            </Link>
          ) : (
            <Link
              href="/"
              className="w-10 h-10 mx-auto rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors group relative cursor-pointer"
              title="Exit to Landing Page"
            >
              <Icon icon="solar:logout-2-linear" className="w-5 h-5" />
              <span className="hidden md:group-hover:block absolute left-16 px-2.5 py-1 rounded-md bg-slate-900 text-white text-[11px] font-semibold whitespace-nowrap shadow-lg z-50 pointer-events-none">
                Exit Portal
              </span>
            </Link>
          )}
        </div>
      </aside>
    </>
  );
}
