'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';

export default function CompanyHeader({ onToggleMobileSidebar, searchPlaceholder = 'Search Candidate, Role, Interview ID...' }) {
  const [activeDateFilter, setActiveDateFilter] = useState('This Month');
  const [searchQuery, setSearchQuery] = useState('');

  const dateFilters = ['Today', 'This Week', 'This Month', 'Reports'];

  return (
    <header className="w-full bg-white border-b border-slate-200/80 px-4 sm:px-8 py-3.5 sticky top-0 z-30 flex items-center justify-between gap-4">
      
      {/* Left: Mobile hamburger + Brand Title */}
      <div className="flex items-center gap-3">
        {/* Mobile menu toggle */}
        <button
          onClick={onToggleMobileSidebar}
          className="p-2 -ml-2 rounded-lg text-slate-600 hover:text-[#1646E5] hover:bg-slate-100 md:hidden"
          aria-label="Toggle Navigation"
        >
          <Icon icon="solar:hamburger-menu-linear" className="w-6 h-6" />
        </button>

        {/* Company Brand Logo */}
        <Link href="/company/dashboard" className="flex items-center gap-1.5 group">
          <span className="text-lg sm:text-xl font-black tracking-tight text-[#1646E5] uppercase font-sans">
            HIREVISION
          </span>
          <span className="w-2 h-2 rounded-full bg-[#FF5412] -ml-0.5 mt-1 animate-pulse" />
          <span className="hidden sm:inline-block text-[11px] font-bold text-slate-400 border-l border-slate-200 pl-2 ml-1 uppercase tracking-wider">
            Enterprise Portal
          </span>
        </Link>
      </div>

      {/* Center: Date Filter Pills (Matching Reference Image) */}
      <div className="hidden lg:flex items-center bg-slate-50 p-1 rounded-full border border-slate-200/70">
        {dateFilters.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveDateFilter(tab)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              activeDateFilter === tab
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Center/Right: Search Input Field */}
      <div className="flex-1 max-w-xs md:max-w-sm hidden sm:block">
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
            className="w-full bg-[#F3F6FB] hover:bg-slate-100 focus:bg-white text-xs text-slate-800 placeholder-slate-400 pl-9 pr-4 py-2 rounded-full border border-slate-200/60 focus:outline-none focus:border-[#1646E5] focus:ring-2 focus:ring-[#1646E5]/10 transition-all"
          />
        </div>
      </div>

      {/* Right: Quick Action Icons & Profile Info */}
      <div className="flex items-center gap-2 sm:gap-4">
        
        {/* Notification Icons Group */}
        <div className="flex items-center gap-1 sm:gap-1.5 text-slate-500">
          <button className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center transition-colors relative">
            <Icon icon="solar:bell-bing-linear" className="w-4 h-4 text-slate-600" />
            <span className="w-2 h-2 rounded-full bg-[#FF5412] absolute top-1.5 right-1.5" />
          </button>

          <button className="w-8 h-8 rounded-full hover:bg-slate-100 hidden sm:flex items-center justify-center transition-colors">
            <Icon icon="solar:chat-round-dots-linear" className="w-4 h-4 text-slate-600" />
          </button>

          <button className="w-8 h-8 rounded-full hover:bg-slate-100 hidden sm:flex items-center justify-center transition-colors">
            <Icon icon="solar:question-circle-linear" className="w-4 h-4 text-slate-600" />
          </button>
        </div>

        {/* User Profile Pill */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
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
        </div>

      </div>

    </header>
  );
}
