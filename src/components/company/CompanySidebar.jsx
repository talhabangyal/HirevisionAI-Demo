'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@iconify/react';

export default function CompanySidebar({ mobileOpen, onCloseMobile }) {
  const pathname = usePathname();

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
      label: 'AI Interviews',
      href: '#',
      icon: 'solar:videocamera-record-bold',
      match: false,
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
      label: 'Settings',
      href: '#',
      icon: 'solar:settings-bold',
      match: false,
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

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-20 md:w-22 bg-white border-r border-slate-200/80 flex flex-col items-center py-6 justify-between transition-transform duration-300 md:translate-x-0 ${
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Top Brand Logo Icon */}
        <div className="flex flex-col items-center gap-6">
          <Link
            href="/"
            className="w-11 h-11 rounded-2xl bg-[#1646E5] flex items-center justify-center text-white shadow-md hover:bg-[#1238BE] transition-transform active:scale-95 group relative"
            title="Return to HireVision AI Homepage"
          >
            <Icon icon="solar:eye-bold" className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#FF5412] border-2 border-white" />
          </Link>

          {/* Navigation Items (Icon centric matching reference) */}
          <nav className="flex flex-col items-center gap-3">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={onCloseMobile}
                className={`relative group w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                  item.match
                    ? 'bg-[#1646E5] text-white shadow-md shadow-blue-600/20'
                    : 'text-slate-400 hover:text-[#1646E5] hover:bg-slate-50'
                }`}
                title={item.label}
              >
                <Icon icon={item.icon} className="w-5 h-5" />

                {/* Desktop Tooltip */}
                <span className="hidden md:group-hover:block absolute left-16 px-2.5 py-1 rounded-md bg-slate-900 text-white text-[11px] font-semibold whitespace-nowrap shadow-lg z-50 pointer-events-none">
                  {item.label}
                </span>
              </Link>
            ))}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col items-center gap-4">
          <Link
            href="/"
            className="w-10 h-10 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors group relative"
            title="Exit to Landing Page"
          >
            <Icon icon="solar:logout-2-linear" className="w-5 h-5" />
            <span className="hidden md:group-hover:block absolute left-16 px-2.5 py-1 rounded-md bg-slate-900 text-white text-[11px] font-semibold whitespace-nowrap shadow-lg z-50 pointer-events-none">
              Exit Portal
            </span>
          </Link>
        </div>
      </aside>
    </>
  );
}
