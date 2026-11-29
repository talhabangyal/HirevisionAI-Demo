'use client';

import { useState } from 'react';
import {
  AnnouncementBar,
  Navbar,
  HeroSection,
  ProductsSection,
  LeadershipSection,
  EventsSection,
  TrustLogos,
  MetricsSection,
  CustomerTestimonials,
  CtaBanner,
  Footer,
  DemoModal,
} from '@/components/home';

export default function Home() {
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('demo');

  const handleOpenDemo = (mode = 'demo') => {
    setModalMode(mode);
    setDemoModalOpen(true);
  };

  const handleExplorePlatform = () => {
    const el = document.getElementById('products');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative min-h-screen bg-white text-slate-900 selection:bg-[#1646E5]/15 selection:text-[#1646E5] flex flex-col font-sans">
      
      {/* 1. Top Announcement Bar */}
      <AnnouncementBar 
        onOpenDemo={() => handleOpenDemo('announcement')} 
      />

      {/* 2. Main Navigation Bar */}
      <Navbar 
        onOpenDemo={handleOpenDemo} 
      />

      {/* Main Landing Sections */}
      <main className="flex-1 flex flex-col w-full">
        
        {/* 3. Hero Section with 3D Speech Bubble Visual */}
        <HeroSection 
          onOpenDemo={handleOpenDemo} 
          onExplore={handleExplorePlatform} 
        />

        {/* 4. "Our Products" Section with 3D Fluted Backdrop & 4 Floating Cards */}
        <ProductsSection 
          onOpenDemo={handleOpenDemo} 
        />

        {/* 5. "Leadership Team" Section (Left Blue Card + 4 Member Cards) */}
        <LeadershipSection />

        {/* 6. "Let's talk or Meet Us" Section with 3D Mobius Loop + Event Cards */}
        <EventsSection 
          onOpenDemo={handleOpenDemo} 
        />

        {/* 7. "Trusted by enterprise and talent leaders" Monochrome Logos Bar */}
        <TrustLogos />

        {/* 8. 4-Box Key Metrics / Numbers Section */}
        <MetricsSection />

        {/* 9. "Happy Customers" Testimonial Slider */}
        <CustomerTestimonials />

        {/* 10. Bottom Blue CTA Banner Card */}
        <CtaBanner 
          onOpenDemo={handleOpenDemo} 
        />

      </main>

      {/* 11. 4-Column Footer with Contact Pills */}
      <Footer 
        onOpenDemo={handleOpenDemo} 
      />

      {/* 12. Interactive Call & Demo Modal */}
      <DemoModal 
        isOpen={demoModalOpen} 
        mode={modalMode} 
        onClose={() => setDemoModalOpen(false)} 
      />

    </div>
  );
}
