'use client';

import { useState } from 'react';
import Navbar from '@/components/home/Navbar';
import Footer from '@/components/home/Footer';
import DemoModal from '@/components/home/DemoModal';

export default function MarketingLayout({ children }) {
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoMode, setDemoMode] = useState('demo');

  const handleOpenDemo = (mode = 'demo') => {
    setDemoMode(mode);
    setDemoOpen(true);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans text-slate-900 selection:bg-[#1646E5]/15 selection:text-[#1646E5]">
      {/* Universal Shared Navbar */}
      <Navbar onOpenDemo={handleOpenDemo} />

      {/* Main Page Body */}
      <main className="flex-1">
        {children}
      </main>

      {/* Universal Shared Footer */}
      <Footer onOpenDemo={handleOpenDemo} />

      {/* Interactive Demo / Contact Dialog */}
      <DemoModal
        isOpen={demoOpen}
        mode={demoMode}
        onClose={() => setDemoOpen(false)}
      />
    </div>
  );
}
