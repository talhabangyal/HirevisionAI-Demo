'use client';

import { useState } from 'react';
import CompanySidebar from './CompanySidebar';
import CompanyHeader from './CompanyHeader';

export default function CompanyLayout({ children, searchPlaceholder }) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  // Default to full view (true) on page load and refresh as requested
  const [sidebarExpanded, setSidebarExpanded] = useState(true);

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex font-sans text-slate-900 selection:bg-[#1646E5]/15 selection:text-[#1646E5]">
      
      {/* Collapsible Sidebar */}
      <CompanySidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        expanded={sidebarExpanded}
        onToggleExpanded={() => setSidebarExpanded((prev) => !prev)}
      />

      {/* Main Content Area: dynamically adjusts width with respect to sidebar being open or closed */}
      <div
        className={`flex-1 flex flex-col min-h-screen overflow-x-hidden transition-all duration-300 ${
          sidebarExpanded ? 'md:pl-64' : 'md:pl-20'
        }`}
      >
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
