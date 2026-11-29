'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Icon } from '@iconify/react';

export default function Navbar({ onOpenDemo }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const navLinks = [
    { label: 'Products', href: '/#products', isAnchor: true },
    { label: 'About', href: '/pages/about', isAnchor: false },
    { label: 'Team', href: '/#team', isAnchor: true },
    { label: 'FAQ', href: '/pages/faq', isAnchor: false },
    { label: 'Contact', href: '/pages/contact', isAnchor: false },
  ];

  const handleNavClick = (link) => {
    setMobileMenuOpen(false);
    if (link.isAnchor) {
      if (pathname === '/') {
        const id = link.href.replace('/#', '');
        const elem = document.getElementById(id);
        if (elem) {
          elem.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      }
      router.push(link.href);
    } else {
      router.push(link.href);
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
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <button
              key={link.label}
              onClick={() => handleNavClick(link)}
              className={`text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer ${
                pathname === link.href
                  ? 'text-[#1646E5] font-bold'
                  : 'text-slate-700 hover:text-[#1646E5]'
              }`}
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Right CTA & Login Buttons */}
        <div className="hidden md:flex items-center gap-4">
          <Link
            href="/auth/login"
            className="text-xs sm:text-[13px] font-semibold text-slate-700 hover:text-[#1646E5] transition-colors cursor-pointer"
          >
            Log In
          </Link>
          <button
            onClick={() => (onOpenDemo ? onOpenDemo('navbar-contact') : router.push('/pages/contact'))}
            className="bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-xl shadow-sm hover:shadow-md transition-all active:scale-95 cursor-pointer"
          >
            Book a Demo
          </button>
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex md:hidden items-center gap-2">
          <Link
            href="/auth/login"
            className="text-xs font-semibold text-slate-700 hover:text-[#1646E5] px-2 py-1"
          >
            Log In
          </Link>
          <button
            onClick={() => (onOpenDemo ? onOpenDemo('navbar-contact') : router.push('/pages/contact'))}
            className="bg-[#1646E5] text-white text-xs font-semibold px-3 py-1.5 rounded-lg"
          >
            Demo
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
              onClick={() => handleNavClick(link)}
              className="block w-full text-left py-2 text-sm font-semibold text-slate-700 hover:text-[#1646E5]"
            >
              {link.label}
            </button>
          ))}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <Link
              href="/auth/login"
              className="text-sm font-semibold text-slate-700 hover:text-[#1646E5]"
            >
              Log In
            </Link>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenDemo) onOpenDemo('mobile-contact');
                else router.push('/pages/contact');
              }}
              className="bg-[#1646E5] text-white text-xs font-semibold px-4 py-2 rounded-lg"
            >
              Book a Demo
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
