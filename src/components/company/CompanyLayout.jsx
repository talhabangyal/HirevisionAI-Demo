'use client';

import { useState } from 'react';
import CompanySidebar from './CompanySidebar';
import CompanyHeader from './CompanyHeader';

export default function CompanyLayout({ children, searchPlaceholder }) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex font-sans text-slate-900 selection:bg-[#1646E5]/15 selection:text-[#1646E5]">
      
      {/* Icon Sidebar */}
      <CompanySidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Area (offset by sidebar width on md+) */}
      <div className="flex-1 md:pl-20 flex flex-col min-h-screen overflow-x-hidden">
        
        {/* Top Header */}
        <CompanyHeader
          onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          searchPlaceholder={searchPlaceholder}
        />

        {/* Page Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>

      </div>

    </div>
  );
}
