'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';

export default function Navbar({ onOpenDemo }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Products', href: '#products' },
    { label: 'Team', href: '#team' },
    { label: 'Events', href: '#events' },
    { label: 'Customers', href: '#customers' },
  ];

  const handleScroll = (href) => {
    setMobileMenuOpen(false);
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="w-full bg-white/95 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 h-20 flex items-center justify-between">
        
        {/* Brand Logo matching NECTO style */}
        <Link 
          href="/" 
          className="flex items-center gap-2 group cursor-pointer"
        >
          <span className="text-xl sm:text-2xl font-black tracking-tight text-[#1646E5] uppercase font-sans">
            HIREVISION
          </span>
          <span className="w-2 h-2 rounded-full bg-[#FF5412] -ml-0.5 mt-2 animate-pulse" />
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-9">
          {navLinks.map((link) => (
            <button
              key={link.label}
              onClick={() => handleScroll(link.href)}
              className="text-xs sm:text-[13px] font-semibold text-slate-700 hover:text-[#1646E5] transition-colors cursor-pointer"
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Right CTA & Login Buttons */}
        <div className="hidden md:flex items-center gap-5">
          <Link
            href="/auth/login"
            className="text-xs sm:text-[13px] font-semibold text-slate-700 hover:text-[#1646E5] transition-colors cursor-pointer"
          >
            Log In
          </Link>
          <button
            onClick={() => onOpenDemo('contact')}
            className="bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs sm:text-sm font-semibold px-6 py-2.5 rounded-lg shadow-sm hover:shadow-md transition-all active:scale-95 cursor-pointer"
          >
            Contact
          </button>
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex md:hidden items-center gap-3">
          <Link
            href="/auth/login"
            className="text-xs font-semibold text-slate-700 hover:text-[#1646E5] px-2 py-1"
          >
            Log In
          </Link>
          <button
            onClick={() => onOpenDemo('contact')}
            className="bg-[#1646E5] text-white text-xs font-semibold px-4 py-2 rounded-lg"
          >
            Contact
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-700 hover:text-[#1646E5]"
            aria-label="Toggle menu"
          >
            <Icon icon={mobileMenuOpen ? 'solar:close-square-linear' : 'solar:hamburger-menu-linear'} className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-6 py-4 space-y-3 shadow-lg">
          {navLinks.map((link) => (
            <button
              key={link.label}
              onClick={() => handleScroll(link.href)}
              className="block w-full text-left py-2 text-sm font-semibold text-slate-700 hover:text-[#1646E5]"
            >
              {link.label}
            </button>
          ))}
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            <Link
              href="/auth/login"
              className="w-full text-center py-2.5 text-sm font-semibold text-[#1646E5] bg-blue-50 rounded-lg"
            >
              Log In to Workspace
            </Link>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenDemo('contact');
              }}
              className="w-full bg-[#1646E5] text-white text-sm font-semibold py-2.5 rounded-lg text-center"
            >
              Contact Us
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
